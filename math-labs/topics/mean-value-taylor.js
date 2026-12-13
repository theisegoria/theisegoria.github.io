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
   * 1. Mean value theorem. For f continuous on [a, b] and differentiable on (a, b) there is c in (a, b) with
   *    f'(c) = m = (f(b) - f(a))/(b - a). The proof shears the graph: g_s(x) = f(x) - f(a) - s m (x - a); g_1 vanishes
   *    at a and b, so Rolle's theorem gives an extremum c of g_1, where g_1'(c) = f'(c) - m = 0. mvtPoints finds every
   *    zero of f' - m in (a, b) by a sign scan and bisection, never across a corner, cusp or jump, and reports which
   *    hypothesis fails. For the sawtooth f' - m is constant, so either every point qualifies or none does.
   * 2. Taylor's theorem. P_n(x) = sum_{k<=n} f^(k)(a)/k! (x - a)^k and, with the Lagrange form of the remainder,
   *    f(x) - P_n(x) = f^(n+1)(xi)/(n+1)! (x - a)^(n+1) for some xi between a and x; hence the bound
   *    |R_n(x)| <= max_{t in [a, x]} |f^(n+1)(t)| |x - a|^(n+1)/(n+1)!. Exact derivatives of all orders:
   *    e^t; sin(t + k pi/2); ln(1+t): (-1)^(k-1)(k-1)!/(1+t)^k; 1/(1+t^2) = Im 1/(t - i):
   *    (-1)^k k! sin((k+1) th)/(1+t^2)^((k+1)/2) with th = atan2(1, t); e^(-1/t^2): P_k(1/t) e^(-1/t^2) with
   *    P_0 = 1, P_(k+1)(u) = 2u^3 P_k(u) - u^2 P_k'(u), and every derivative 0 at t = 0. The radius of convergence is
   *    the distance from a to the nearest complex singularity: -1 for ln(1+x), +-i for 1/(1+x^2), 0 for e^(-1/x^2).
   * 3. Cauchy's mean value theorem: if f, g are continuous on [a, x], differentiable on (a, x) and g' != 0, then
   *    (f(x) - f(a))/(g(x) - g(a)) = f'(c)/g'(c) for some c in (a, x): the chord of the curve t -> (g(t), f(t)) is
   *    parallel to a tangent. With f(a) = g(a) = 0 the chord slope is f(x)/g(x), and as x -> a, c is squeezed to a,
   *    which is L'Hopital's rule. Small-t series avoid cancellation in 1 - cos t, t - sin t, tan t - t, e^t - 1 - t.
   */

  /* ---- 1. the mean value theorem and Rolle ---- */
  const FM = [
    { f: (x) => x ** 4 / 4 - x * x + 0.3 * x, d: (x) => x ** 3 - 2 * x + 0.3, dom: [-2.3, 2.3], y: [-1.75, 2.75], sing: () => [] },
    { f: (x) => Math.sin(2 * x) + x / 4, d: (x) => 2 * Math.cos(2 * x) + 0.25, dom: [-3, 3], y: [-1.95, 1.95], sing: () => [] },
    { f: (x) => Math.cbrt(x * x), d: (x) => (x === 0 ? NaN : (2 / 3) / Math.cbrt(x)), dom: [-2.5, 2.5], y: [-0.3, 2.1], sing: () => [0], cusp: true },
    { f: (x) => x - Math.floor(x), d: () => 1, dom: [-2.5, 2.5], y: [-0.25, 1.3], sing: (a, b) => { const o = []; for (let k = Math.ceil(a); k <= b; k++) o.push(k); return o; }, saw: true },
    { f: (x) => Math.sqrt(Math.max(0, 4 - x * x)), d: (x) => -x / Math.sqrt(4 - x * x), dom: [-2, 2], y: [-0.3, 2.35], sing: () => [], semi: true },
  ];
  // which hypotheses hold on [a, b] (a < b)
  function hypotheses(fi, a, b) {
    const F = FM[fi];
    if (F.saw) return { cont: !(Math.floor(b) > a), diff: !(Math.ceil(b) - 1 > a) };
    if (F.cusp) return { cont: true, diff: !(a < 0 && b > 0) };
    return { cont: true, diff: true };
  }
  // every c in (a, b) with f'(c) = (f(b) - f(a))/(b - a)
  function mvtPoints(fi, a, b) {
    if (a > b) [a, b] = [b, a];
    const F = FM[fi], m = (F.f(b) - F.f(a)) / (b - a), H = hypotheses(fi, a, b);
    if (F.saw) return { m, cs: [], all: Math.abs(1 - m) < 1e-9 && H.cont && H.diff, H };
    const g = (c) => F.d(c) - m, out = [], N = 1600, S = F.sing(a, b);
    const across = (u, w) => S.some((s) => s >= u - 1e-12 && s <= w + 1e-12);
    let u = a + (b - a) / N, gu = g(u);
    for (let i = 2; i < N; i++) {
      const w = a + ((b - a) * i) / N, gw = g(w);
      if (gu === 0 && !across(u, u)) out.push(u);
      else if (gu * gw < 0 && !across(u, w)) {
        let p = u, q = w, gp = gu;
        for (let k = 0; k < 64; k++) { const r = (p + q) / 2, gr = g(r); if (gr * gp <= 0) q = r; else { p = r; gp = gr; } }
        out.push((p + q) / 2);
      }
      u = w; gu = gw;
    }
    return { m, cs: out, all: false, H };
  }
  // the sheared function g_s(x) = f(x) - f(a) - s m (x - a)
  const shear = (fi, a, m, s, x) => FM[fi].f(x) - FM[fi].f(a) - s * m * (x - a);

  /* ---- 2. Taylor polynomials and the Lagrange remainder ---- */
  const KMAX = 24;
  const FLATP = [[1]]; // P_k as coefficient arrays in u = 1/t
  for (let k = 0; k < KMAX + 1; k++) {
    const P = FLATP[k], Q = new Array(P.length + 3).fill(0);
    for (let j = 0; j < P.length; j++) { Q[j + 3] += 2 * P[j]; if (j > 0) Q[j + 1] -= j * P[j]; }
    FLATP.push(Q);
  }
  const fact = (k) => { let r = 1; for (let j = 2; j <= k; j++) r *= j; return r; };
  const FT = [
    { f: Math.exp, x: [-4, 3.6], y: [-2.5, 12], R: () => Infinity, sing: [] },
    { f: Math.sin, x: [-8, 8], y: [-2.4, 2.4], R: () => Infinity, sing: [] },
    { f: (x) => (x > -1 ? Math.log1p(x) : NaN), x: [-1.4, 4.6], y: [-3.4, 2.4], R: (a) => 1 + a, sing: [[-1, 0]], amin: -0.8 },
    { f: (x) => 1 / (1 + x * x), x: [-4, 4], y: [-0.75, 1.6], R: (a) => Math.hypot(1, a), sing: [[0, 1], [0, -1]] },
    { f: (x) => (x === 0 ? 0 : Math.exp(-1 / (x * x))), x: [-4, 4], y: [-0.5, 1.4], R: (a) => (Math.abs(a) < 1e-12 ? Infinity : Math.abs(a)), sing: [[0, 0]], flat: true },
  ];
  // the k-th derivative at t, exactly
  function deriv(fi, k, t) {
    switch (fi) {
      case 0: return Math.exp(t);
      case 1: return Math.sin(t + (k % 4) * Math.PI / 2);
      case 2: if (t <= -1) return NaN; return k === 0 ? Math.log1p(t) : ((k % 2 ? 1 : -1) * fact(k - 1)) / (1 + t) ** k;
      case 3: { const th = Math.atan2(1, t); return ((k % 2 ? -1 : 1) * fact(k) * Math.sin((k + 1) * th)) / (1 + t * t) ** ((k + 1) / 2); }
      default: {
        if (t === 0) return 0;
        const u = 1 / t; if (Math.abs(u) > 34) return 0; // u^(3k) e^(-u^2) is below 1e-300 here
        const P = FLATP[k]; let s = 0; for (let j = P.length - 1; j >= 0; j--) s = s * u + P[j];
        return s * Math.exp(-u * u);
      }
    }
  }
  function taylorCoeffs(fi, a, n) { const c = []; for (let k = 0; k <= n; k++) c.push(deriv(fi, k, a) / fact(k)); return c; }
  const horner = (c, h) => { let s = 0; for (let k = c.length - 1; k >= 0; k--) s = s * h + c[k]; return s; };
  // the largest |f^(n+1)| between a and x, on a fine grid plus both ends
  function maxDeriv(fi, n, a, x, N = 240) {
    let M = 0;
    for (let i = 0; i <= N; i++) { const t = a + ((x - a) * i) / N, v = Math.abs(deriv(fi, n + 1, t)); if (v > M) M = v; }
    return M;
  }
  const lagrangeBound = (fi, n, a, x) => (maxDeriv(fi, n, a, x) * Math.abs(x - a) ** (n + 1)) / fact(n + 1);
  // a point xi between a and x with f^(n+1)(xi) (x - a)^(n+1)/(n+1)! = f(x) - P_n(x), or null
  function lagrangeXi(fi, n, a, x) {
    if (Math.abs(x - a) < 1e-9) return null;
    const c = taylorCoeffs(fi, a, n), Rn = FT[fi].f(x) - horner(c, x - a), target = (Rn * fact(n + 1)) / (x - a) ** (n + 1);
    if (!Number.isFinite(target)) return null;
    const g = (t) => deriv(fi, n + 1, t) - target, N = 400;
    let u = a, gu = g(u);
    for (let i = 1; i <= N; i++) {
      const w = a + ((x - a) * i) / N, gw = g(w);
      if (gu === 0) return { xi: u, target };
      if (gu * gw < 0) { let p = u, q = w, gp = gu; for (let k = 0; k < 64; k++) { const r = (p + q) / 2, gr = g(r); if (gr * gp <= 0) q = r; else { p = r; gp = gr; } } return { xi: (p + q) / 2, target }; }
      u = w; gu = gw;
    }
    return gu === 0 ? { xi: u, target } : null;
  }

  /* ---- 3. Cauchy's mean value theorem and L'Hopital's rule ---- */
  const small = 0.1;
  const omc = (t) => 2 * Math.sin(t / 2) ** 2;                                         // 1 - cos t
  const tms = (t) => (Math.abs(t) < small ? t ** 3 / 6 - t ** 5 / 120 + t ** 7 / 5040 - t ** 9 / 362880 : t - Math.sin(t)); // t - sin t
  const tmt = (t) => (Math.abs(t) < small ? t ** 3 / 3 + (2 * t ** 5) / 15 + (17 * t ** 7) / 315 + (62 * t ** 9) / 2835 : Math.tan(t) - t); // tan t - t
  const emx = (t) => (Math.abs(t) < small ? t * t / 2 + t ** 3 / 6 + t ** 4 / 24 + t ** 5 / 120 + t ** 6 / 720 + t ** 7 / 5040 : Math.expm1(t) - t); // e^t - 1 - t
  const PAIRS = [
    { f: omc, g: (t) => t * t, df: Math.sin, dg: (t) => 2 * t, L: 0.5, X: 3 },
    { f: tms, g: (t) => t ** 3, df: omc, dg: (t) => 3 * t * t, L: 1 / 6, X: 3 },
    { f: tmt, g: tms, df: (t) => Math.tan(t) ** 2, dg: omc, L: 2, X: 1.3 },
    { f: emx, g: omc, df: Math.expm1, dg: Math.sin, L: 1, X: 2.5 },
    { f: (t) => (t === 0 ? 0 : t * t * Math.sin(1 / t)), g: Math.sin, df: (t) => (t === 0 ? NaN : 2 * t * Math.sin(1 / t) - Math.cos(1 / t)), dg: Math.cos, L: 0, X: 0.8, wild: true },
  ];
  // every c in (0, x) with f'(c) g(x) - g'(c) f(x) = 0, on a grid fine enough for the oscillation of pair 4
  function cauchyPoints(pi, x, cap = 60) {
    const P = PAIRS[pi], fx = P.f(x), gx = P.g(x), phi = (t) => P.df(t) * gx - P.dg(t) * fx, out = [];
    const t0 = P.wild ? Math.min(0.004, x / 4) : x * 1e-4, N = P.wild ? 6000 : 1500, q = (x / t0) ** (1 / N);
    let u = x, pu = phi(u * (1 - 1e-9));
    for (let i = 1; i <= N && out.length < cap; i++) {
      const w = x / q ** i, pw = phi(w);
      if (pu * pw < 0) { let p = w, r = u, pp = pw; for (let k = 0; k < 64; k++) { const mid = (p + r) / 2, pm = phi(mid); if (pm * pp <= 0) r = mid; else { p = mid; pp = pm; } } out.push((p + r) / 2); }
      u = w; pu = pw;
    }
    return { slope: fx / gx, cs: out, truncated: P.wild };
  }

  const M = { FM, hypotheses, mvtPoints, shear, FT, FLATP, deriv, taylorCoeffs, horner, maxDeriv, lagrangeBound, lagrangeXi, fact, PAIRS, cauchyPoints, omc, tms, tmt, emx };
  (window.LabModels = window.LabModels || {})['mean-value-taylor'] = M;
  if (!L.fig) return; // model-only load (checks)

  const r2 = (x) => Math.round(x * 100) / 100;
  const empty = (G) => { while (G.firstChild) G.removeChild(G.firstChild); };
  const put = (G, el) => { if (el) G.appendChild(el); return el; };

  /* ================= 1. Rolle's theorem and the mean value theorem ================= */
  const FM_TEX = [tx`f(x)=\tfrac14x^4-x^2+0.3x`, tx`f(x)=\sin2x+\tfrac x4`, tx`f(x)=|x|^{2/3}`, tx`f(x)=x-\lfloor x\rfloor`, tx`f(x)=\sqrt{4-x^2}`];
  const FM_D = [tx`f'(x)=x^3-2x+0.3`, tx`f'(x)=2\cos2x+\tfrac14`, tx`f'(x)=\tfrac23x^{-1/3}`, tx`f'(x)=1`, tx`f'(x)=-\frac{x}{\sqrt{4-x^2}}`];
  // graph points of f_s on the domain, broken at the jumps of the sawtooth
  function curveM(fi, val, N = 700) {
    const F = FM[fi], [lo, hi] = F.dom, out = [];
    let prevK = null;
    for (let i = 0; i <= N; i++) {
      const x = lo + ((hi - lo) * i) / N;
      if (F.saw) {
        const k = Math.floor(x);
        if (prevK !== null && k !== prevK) { out.push([k - 1e-9, val(k - 1e-9)], null); }
        prevK = k;
      }
      out.push([x, val(x)]);
    }
    return out;
  }
  const runs = (pts) => { const o = [[]]; for (const p of pts) { if (p) o[o.length - 1].push(p); else o.push([]); } return o.filter((r) => r.length > 1); };

  D['mvt-rolle'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop(); ctx.host.replaceChildren();
      const fi = v.fn, F = FM[fi], [lo, hi] = F.dom;
      let a = clamp(v.a, lo, hi), b = clamp(v.b, lo, hi);
      if (Math.abs(b - a) < 0.05) b = a + 0.05 <= hi ? a + 0.05 : a - 0.05;
      const p = Math.min(a, b), q = Math.max(a, b), R = mvtPoints(fi, p, q), m = R.m, H = R.H, cs = R.cs;
      const rolle = Math.abs(F.f(b) - F.f(a)) < 1e-9;
      L.setText(L.h('p', 'lab-cap', ctx.host), T(
        tx`The mean value theorem for \(${FM_TEX[fi]}\). Drag the orange endpoints \(A\) and \(B\). Every violet point \(c\) has a tangent parallel to the chord \(AB\), so \(f'(c)\) equals the average slope \(m\). In the second figure the graph is tilted until the chord is level, \(g(x)=f(x)-f(a)-m(x-a)\): the points \(c\) become the peaks and troughs of \(g\), which is Rolle's theorem.`,
        tx`\(${FM_TEX[fi]}\) の平均値の定理です。オレンジの端点 \(A\) と \(B\) をドラッグしてください。紫の点 \(c\) ではどれも接線が弦 \(AB\) に平行で、\(f'(c)\) が平均の傾き \(m\) に等しくなります。二つ目の図では弦が水平になるまでグラフを傾けて \(g(x)=f(x)-f(a)-m(x-a)\) としています。点 \(c\) は \(g\) の山と谷になり、これがロルの定理です。`));
      const row = L.h('div', 'lab-row', ctx.host), cA = L.h('div', 'lab-col', row), cB = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', cA), T(tx`The graph, the chord of slope \(m=${fmt(m, 4)}\) and the tangents parallel to it.`, tx`グラフと、傾き \(m=${fmt(m, 4)}\) の弦、そしてそれに平行な接線です。`));
      const xr = [lo - 0.25, hi + 0.25], y1 = F.y[1], y0 = F.y[0] - 0.1 * (F.y[1] - F.y[0]), ys = y1 - y0;
      const f = L.fig(cA, { x: xr, y: [y0, y1], aspect: 0.8, maxH: 430, xlabel: tx`\(x\)`, ylabel: tx`\(f(x)\)` });
      f.rect(p, y0, q - p, ys, { c: 'c3', fill: 'c3', fo: 0.08, nostroke: true, layer: 'under' });
      const fa = F.f(a), fb = F.f(b), far = xr[1] - xr[0];
      f.line([[p - far, F.f(p) - m * far], [q + far, F.f(q) + m * far]], { c: 'c2', w: 1.2, dash: '5 4', op: 0.55 });
      for (const s of runs(curveM(fi, F.f))) f.line(s, { c: 'ink', w: 2.4 });
      if (F.saw) for (let k = Math.ceil(lo); k <= hi; k++) { f.dot(k, 0, { c: 'ink', r: 3.6 }); f.dot(k, 1, { c: 'ink', r: 3.6, hollow: true }); }
      f.seg([a, fa], [b, fb], { c: 'c2', w: 2.6 });
      const tlen = far * 0.075;
      const showC = cs.slice(0, 5);
      showC.forEach((c, i) => {
        const yc = F.f(c), w = tlen / Math.sqrt(1 + (m * far / ys * 0.8) ** 2);
        f.seg([c - w, yc - w * m], [c + w, yc + w * m], { c: 'c4', w: 3 });
        f.dot(c, yc, { c: 'c4', r: 4.2 });
        f.seg([c, yc], [c, y0], { c: 'c4', w: 1, dash: '2 3', op: 0.75 });
        f.text(c, y0, showC.length > 1 ? tx`\(c_${i + 1}\)` : tx`\(c\)`, { dy: -7, small: true, c: 'c4' });
      });
      f.text(a, fa, tx`\(A\)`, { dx: a < b ? -12 : 12, dy: -10, small: true, c: 'c2' });
      f.text(b, fb, tx`\(B\)`, { dx: a < b ? 12 : -12, dy: -10, small: true, c: 'c2' });
      f.handle(a, fa, { c: 'c2', axis: 'x', bounds: [lo, hi, y0, y1], label: T('Endpoint A', '端点 A'), onDrag: (x) => ctx.set('a', r2(x)) });
      f.handle(b, fb, { c: 'c2', axis: 'x', bounds: [lo, hi, y0, y1], label: T('Endpoint B', '端点 B'), onDrag: (x) => ctx.set('b', r2(x)) });

      // the tilted graph g_s(x) = f(x) - f(a) - s m (x - a), from s = 0 (f itself, moved down) to s = 1 (Rolle)
      L.setText(L.h('p', 'lab-cap', cB), T(tx`Tilted by \(s\,m\,(x-a)\). At full tilt \(g(a)=g(b)=0\) and the tangents at the points \(c\) are level: \(g'(c)=f'(c)-m=0\).`, tx`\(s\,m\,(x-a)\) だけ傾けたグラフです。完全に傾けると \(g(a)=g(b)=0\) となり、点 \(c\) での接線は水平です。\(g'(c)=f'(c)-m=0\) です。`));
      let g0 = Infinity, g1 = -Infinity;
      for (const s of [0, 1]) for (const pt of curveM(fi, (x) => shear(fi, a, m, s, x), 300)) if (pt && Number.isFinite(pt[1])) { g0 = Math.min(g0, pt[1]); g1 = Math.max(g1, pt[1]); }
      const gp = Math.max(0.12 * (g1 - g0), 0.15);
      const g = L.fig(cB, { x: xr, y: [g0 - gp * 1.6, g1 + gp], aspect: 0.8, maxH: 430, xlabel: tx`\(x\)`, ylabel: tx`\(g(x)\)` });
      const gb = g0 - gp * 1.6;
      g.rect(p, gb, q - p, g1 + gp - gb, { c: 'c3', fill: 'c3', fo: 0.08, nostroke: true, layer: 'under' });
      g.hline(0, { c: 'muted', w: 1.1 });
      showC.forEach((c, i) => { g.seg([c, gb], [c, g1 + gp], { c: 'c4', w: 1, dash: '2 3', op: 0.6 }); g.text(c, gb, showC.length > 1 ? tx`\(c_${i + 1}\)` : tx`\(c\)`, { dy: -7, small: true, c: 'c4' }); });
      const G = g.group('main'), GO = g.group('over');
      const frame = (s) => {
        empty(G); empty(GO);
        for (const r of runs(curveM(fi, (x) => shear(fi, a, m, s, x), 500))) put(G, g.line(r, { c: 'ink', w: 2.4 }));
        const ms = (1 - s) * m;
        put(G, g.seg([a, 0], [b, shear(fi, a, m, s, b)], { c: 'c2', w: 2.4 }));
        showC.forEach((c) => {
          const yc = shear(fi, a, m, s, c), w = tlen / Math.sqrt(1 + (ms * far / (g1 - g0 + 2.6 * gp) * 0.8) ** 2);
          put(G, g.seg([c - w, yc - w * ms], [c + w, yc + w * ms], { c: 'c4', w: 3 }));
          put(GO, g.dot(c, yc, { c: 'c4', r: 4.2 }));
        });
        put(GO, g.dot(a, 0, { c: 'c2', r: 5 })); put(GO, g.dot(b, shear(fi, a, m, s, b), { c: 'c2', r: 5 }));
      };
      frame(1);
      const animHost = L.h('div', '', ctx.host);
      st.anim = L.animator(animHost, (dt, t, lb) => {
        const s = Math.min(1, t / 2.4); frame(s * s * (3 - 2 * s));
        lb.textContent = T(`tilt ${Math.round(s * 100)}%`, `傾き ${Math.round(s * 100)}%`);
        return s < 1;
      }, { autoplay: false, once: true, initialT: 999, duration: 2.6, playLabel: T('Play: tilt the chord level', '再生：弦が水平になるまで傾ける') });

      L.legend(ctx.host, [{ c: 'ink', label: T(tx`\(f\), and the tilted \(g\)`, tx`\(f\) と傾けた \(g\)`) }, { c: 'c2', label: T(tx`chord \(AB\) of slope \(m\)`, tx`傾き \(m\) の弦 \(AB\)`) }, { c: 'c4', label: T(tx`tangent at \(c\), parallel to the chord`, tx`弦に平行な \(c\) での接線`) }, { c: 'c3', kind: 'fill', label: T(tx`the interval \([a,b]\)`, tx`区間 \([a,b]\)`) }]);

      const items = [
        { k: tx`\(a,\ b\)`, v: tx`\(${fmt(a, 2)},\ ${fmt(b, 2)}\)` },
        { k: tx`\(f(a),\ f(b)\)`, v: tx`\(${fmt(fa, 4)},\ ${fmt(fb, 4)}\)` },
        { k: tx`\(m=\frac{f(b)-f(a)}{b-a}\)`, v: tx`\(${fmt(m, 4)}\)`, tone: 'key' },
        { k: T(tx`points \(c\)`, tx`点 \(c\)`), v: R.all ? T('every point', 'すべての点') : cs.length ? tx`\(${cs.slice(0, 5).map((c) => fmt(c, 4)).join(',\ ')}${cs.length > 5 ? ',\\ \\dots' : ''}\)` : T('none', 'なし'), tone: R.all || cs.length ? 'good' : 'warn' },
        { k: T(tx`continuous on \([a,b]\)`, tx`\([a,b]\) で連続`), v: H.cont ? T('yes', 'はい') : T('no', 'いいえ'), tone: H.cont ? undefined : 'warn' },
        { k: T(tx`differentiable on \((a,b)\)`, tx`\((a,b)\) で微分可能`), v: H.diff ? T('yes', 'はい') : T('no', 'いいえ'), tone: H.diff ? undefined : 'warn' },
      ];
      let note;
      if (F.saw && !H.cont && H.diff) note = T(tx`The jump sits at the endpoint \(b=${fmt(q, 2)}\): \(f\) is differentiable on \((a,b)\) with \(f'=1\) everywhere, but it is not continuous on \([a,b]\), the value \(f(b)\) is not the limit from the left, and the chord slope \(${fmt(m, 3)}\) is never taken. Continuity at the ends is a real hypothesis.`, tx`跳びは端点 \(b=${fmt(q, 2)}\) にあります。\(f\) は \((a,b)\) で微分可能で、いたるところ \(f'=1\) ですが、\([a,b]\) では連続ではありません。値 \(f(b)\) は左からの極限ではなく、弦の傾き \(${fmt(m, 3)}\) は一度もとられません。端での連続性も本物の仮定です。`);
      else if (F.saw && !H.diff) note = T(tx`A jump lies inside the interval, so \(f\) is neither continuous nor differentiable there. The slope of \(f\) is \(1\) wherever it exists, but the chord slope is \(${fmt(m, 3)}\): the drop at the jump pulls the average down, and no point \(c\) exists.`, tx`区間の内部に跳びがあるので、\(f\) はそこで連続でも微分可能でもありません。\(f\) の傾きは存在するところではいつも \(1\) ですが、弦の傾きは \(${fmt(m, 3)}\) です。跳びでの落差が平均を引き下げ、点 \(c\) は存在しません。`);
      else if (F.saw) note = T(tx`No jump lies in \((a,b]\), so \(f\) is a straight line of slope \(1\) on \([a,b]\): the chord lies on the graph and every point is a mean value point.`, tx`\((a,b]\) に跳びがないので、\([a,b]\) 上の \(f\) は傾き \(1\) の直線です。弦はグラフに重なり、すべての点が平均値の点です。`);
      else if (!H.diff && !cs.length) note = T(tx`The cusp at \(0\) lies inside \((a,b)\). \(f'\) is negative on the left, positive on the right and unbounded at \(0\), and it skips the value \(m=${fmt(m, 3)}\): no point \(c\) exists. Without differentiability on the open interval the theorem says nothing.`, tx`\(0\) の尖点が \((a,b)\) の内部にあります。\(f'\) は左で負、右で正、\(0\) で非有界で、値 \(m=${fmt(m, 3)}\) をとびこえてしまうので、点 \(c\) は存在しません。開区間での微分可能性がなければ、定理は何も言いません。`);
      else if (!H.diff) note = T(tx`The cusp at \(0\) breaks the hypothesis, yet a point \(c\) exists anyway. The hypotheses are sufficient, not necessary: when they fail, \(c\) may or may not exist.`, tx`\(0\) の尖点が仮定を破っていますが、それでも点 \(c\) は存在します。仮定は十分条件であって必要条件ではありません。仮定が崩れると、\(c\) はあることもないこともあります。`);
      else if (F.semi && (Math.abs(p + 2) < 1e-9 || Math.abs(q - 2) < 1e-9)) note = T(tx`The tangent is vertical at \(x=\pm2\), so \(f\) is not differentiable at an endpoint. The theorem only asks for continuity on \([a,b]\) and differentiability on the open interval \((a,b)\), so it still applies, and \(c=${cs.map((c) => fmt(c, 4)).join(',\ ')}\).`, tx`\(x=\pm2\) では接線が垂直なので、\(f\) は端点で微分可能ではありません。定理が求めるのは \([a,b]\) での連続性と開区間 \((a,b)\) での微分可能性だけなので、それでも成り立ち、\(c=${cs.map((c) => fmt(c, 4)).join(',\ ')}\) です。`);
      else if (rolle) note = T(tx`\(f(a)=f(b)\), so the chord is already level and this is Rolle's theorem itself: \(f\) has a peak or a trough strictly between \(a\) and \(b\), and there \(f'(c)=0\).`, tx`\(f(a)=f(b)\) なので弦はもともと水平で、これはロルの定理そのものです。\(f\) は \(a\) と \(b\) の間に山か谷をもち、そこで \(f'(c)=0\) です。`);
      else note = T(tx`The theorem promises at least one \(c\); here there ${cs.length === 1 ? 'is one' : `are ${cs.length}`}, each a peak or trough of the tilted \(g\). It also explains the inequalities used every day: if \(f'\) lies between \(k\) and \(K\) on \((a,b)\), then \(k(b-a)\le f(b)-f(a)\le K(b-a)\).`, tx`定理が約束するのは少なくとも一つの \(c\) で、ここでは ${cs.length} 個あり、どれも傾けた \(g\) の山か谷です。この定理は、よく使う不等式の根拠でもあります。\((a,b)\) で \(f'\) が \(k\) と \(K\) の間にあれば、\(k(b-a)\le f(b)-f(a)\le K(b-a)\) です。`);
      ctx.readout(items, note);
    },
  };

  /* ================= 2. Taylor polynomials, the Lagrange remainder and the radius of convergence ================= */
  const FT_TEX = [tx`f(x)=e^x`, tx`f(x)=\sin x`, tx`f(x)=\ln(1+x)`, tx`f(x)=\frac{1}{1+x^2}`, tx`f(x)=e^{-1/x^2}`];
  const SING_TEX = ['', '', tx`x=-1`, tx`x=\pm i`, tx`x=0`];
  D['mvt-taylor'] = {
    render(ctx, v) {
      ctx.host.replaceChildren();
      const fi = v.fn, F = FT[fi], n = v.n, [x0, x1] = F.x, [y0, y1] = F.y, ys = y1 - y0;
      const a = clamp(v.a, F.amin ?? -3, 3), x = clamp(v.x, Math.max(x0, fi === 2 ? -0.98 : x0), x1);
      const c = taylorCoeffs(fi, a, n), P = (t) => horner(c, t - a), Rad = F.R(a), flat0 = F.flat && Math.abs(a) < 1e-12;
      const fx = F.f(x), px = P(x), rx = fx - px, nf = fact(n + 1);
      // the rounding level of f(t) - P_n(t) in double precision: below it the computed error is noise
      const ca = c.map(Math.abs), floorAt = (t, y) => 8e-16 * (Math.abs(y) + horner(ca, Math.abs(t - a)));
      const lost = Math.abs(rx) < floorAt(x, fx);
      // one grid for the curves, the band and the error plot; running maxima of |f^(n+1)| outward from a
      const N = 720, xs = [], dv = [], B = new Array(N + 1).fill(NaN);
      for (let i = 0; i <= N; i++) { const t = x0 + ((x1 - x0) * i) / N; xs.push(t); dv.push(fi === 2 && t <= -1 ? NaN : Math.abs(deriv(fi, n + 1, t))); }
      const ia = clamp(Math.round(((a - x0) / (x1 - x0)) * N), 0, N), da = Math.abs(deriv(fi, n + 1, a));
      for (const dir of [1, -1]) {
        let Mx = da;
        for (let i = ia; i >= 0 && i <= N; i += dir) {
          if (!Number.isFinite(dv[i])) break;
          if ((xs[i] - a) * dir >= 0) { Mx = Math.max(Mx, dv[i]); B[i] = (Mx * Math.abs(xs[i] - a) ** (n + 1)) / nf; }
        }
      }
      const bx = lagrangeBound(fi, n, a, x), XI = lost ? null : lagrangeXi(fi, n, a, x);
      const Y = (y) => clamp(y, y0 - 3 * ys, y1 + 3 * ys);
      L.setText(L.h('p', 'lab-cap', ctx.host), T(
        tx`Taylor polynomials of \(${FT_TEX[fi]}\) about \(a\). The blue curve is \(P_n\), the orange band is \(P_n\pm\) the Lagrange bound on the remainder, and the gold segment at the probe \(x\) is the true error \(R_n(x)=f(x)-P_n(x)\), which always stays inside the band. Drag the blue handle to move the center \(a\) and the gold handle to move \(x\). The teal strip is the interval where the Taylor series converges.`,
        tx`\(${FT_TEX[fi]}\) の \(a\) のまわりのテイラー多項式です。青い曲線が \(P_n\)、オレンジの帯が \(P_n\pm\)（剰余のラグランジュ評価）、点 \(x\) での金色の線分が本当の誤差 \(R_n(x)=f(x)-P_n(x)\) で、いつも帯の中に収まります。青いハンドルで中心 \(a\) を、金色のハンドルで \(x\) を動かしてください。青緑の帯は、テイラー級数が収束する区間です。`));
      const f = L.fig(ctx.host, { x: [x0, x1], y: [y0, y1], aspect: (ctx.host.clientWidth || 800) < 560 ? 0.78 : 0.46, maxH: 440, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
      if (!flat0) { const l = Math.max(x0, a - Rad), r = Math.min(x1, a + Rad); if (r > l) f.rect(l, y0, r - l, ys * 0.022, { c: 'c3', fill: 'c3', fo: 0.55, nostroke: true, layer: 'under' }); }
      if (fi === 2) f.vline(-1, { c: 'c2', w: 1, dash: '3 3', op: 0.7 });
      const up = [], dn = [];
      for (let i = 0; i <= N; i++) if (Number.isFinite(B[i])) { const pv = P(xs[i]); up.push([xs[i], Y(pv + B[i])]); dn.push([xs[i], Y(pv - B[i])]); }
      if (up.length > 1) f.poly([...up, ...dn.reverse()], { c: 'c2', fill: 'c2', fo: 0.16, w: 0.8, op: 0.8, layer: 'under' });
      const fpts = []; for (let i = 0; i <= N; i++) { const y = F.f(xs[i]); if (Number.isFinite(y)) fpts.push([xs[i], Y(y)]); }
      f.line(fpts, { c: 'ink', w: 2.5 });
      const ppts = []; for (let i = 0; i <= N; i++) if (!(fi === 2 && xs[i] <= -1)) ppts.push([xs[i], Y(P(xs[i]))]);
      f.line(ppts, { c: 'c1', w: 2.3 });
      if (XI && Math.abs(x - a) > 0.05 * (x1 - x0)) { const yx = F.f(XI.xi); if (Number.isFinite(yx)) { f.dot(XI.xi, clamp(yx, y0, y1), { c: 'c4', r: 4 }); f.text(XI.xi, clamp(yx, y0, y1), tx`\(\xi\)`, { dy: -9, small: true, c: 'c4' }); } }
      const inY = (y) => y > y0 && y < y1;
      f.seg([x, clamp(px, y0, y1)], [x, clamp(fx, y0, y1)], { c: 'hl', w: 3.4, layer: 'over' });
      if (inY(px)) f.dot(x, px, { c: 'c1', r: 4.2, layer: 'over' });
      f.text(a, y0, tx`\(a\)`, { dx: 12, dy: -12, small: true, c: 'c1' });
      f.handle(a, clamp(F.f(a), y0, y1), { c: 'c1', axis: 'x', bounds: [F.amin ?? -3, 3, y0, y1], label: T('Center a', '中心 a'), onDrag: (t) => ctx.set('a', Math.round(t * 20) / 20) });
      f.handle(x, clamp(fx, y0, y1), { c: 'hl', axis: 'x', bounds: [fi === 2 ? -0.98 : x0, x1, y0, y1], label: T('Probe x', '調べる点 x'), onDrag: (t) => ctx.set('x', r2(t)) });

      const row = L.h('div', 'lab-row', ctx.host), cA = L.h('div', 'lab-col', row), cB = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', cA), T(tx`The size of the error on a logarithmic scale: \(\log_{10}|R_n(x)|\) (blue) under the Lagrange bound (orange, dashed). Near \(a\) the error falls like \(|x-a|^{n+1}\); where it drops below double-precision rounding the blue curve stops.`, tx`誤差の大きさを対数目盛りで描きます。\(\log_{10}|R_n(x)|\)（青）はラグランジュ評価（オレンジの破線）の下にあります。\(a\) の近くでは誤差は \(|x-a|^{n+1}\) のように小さくなり、倍精度の丸め誤差より小さくなるところで青い曲線は途切れます。`));
      const e = L.fig(cA, { x: [x0, x1], y: [-16, 4], aspect: 0.72, maxH: 330, xlabel: tx`\(x\)`, ylabel: tx`\(\log_{10}|R_n|\)`, ticksY: [-16, -12, -8, -4, 0, 4].map((k) => [k, String(k)]) });
      const lg = (z) => (z > 0 ? clamp(Math.log10(z), -17, 6) : -17);
      if (!flat0) for (const s of [-1, 1]) { const xr = a + s * Rad; if (xr > x0 && xr < x1) e.vline(xr, { c: 'c3', w: 1.4, dash: '5 4' }); }
      const ep = [], bp = [];
      for (let i = 0; i <= N; i++) {
        const t = xs[i], y = F.f(t); if (!Number.isFinite(y)) continue;
        if (Math.abs(t - a) > 1e-9) { const er = Math.abs(y - P(t)); ep.push(er < floorAt(t, y) ? null : [t, lg(er)]); }
        if (Number.isFinite(B[i]) && Math.abs(t - a) > 1e-9) bp.push([t, lg(B[i])]);
      }
      e.line(bp, { c: 'c2', w: 2, dash: '6 4' });
      { let run = []; for (const pt of [...ep, null]) { if (pt) run.push(pt); else { if (run.length > 1) e.line(run, { c: 'c1', w: 2.1 }); run = []; } } }
      e.vline(x, { c: 'hl', w: 1.2, dash: '3 3' });
      if (!lost) e.dot(x, lg(Math.abs(rx)), { c: 'hl', r: 4.5, layer: 'over' });

      L.setText(L.h('p', 'lab-cap', cB), T(Number.isFinite(Rad) ? tx`The complex plane. The series about \(a\) converges in the disc reaching the nearest singularity of \(f\), at \(${SING_TEX[fi]}\): radius \(R=${fmt(Rad, 3)}\). Its trace on the real line is the teal strip above.` : flat0 ? tx`The complex plane. Every derivative of \(e^{-1/x^2}\) at \(0\) is \(0\), so the Taylor series at \(0\) is the zero series: it converges everywhere, to the wrong function.` : tx`The complex plane. \(${FT_TEX[fi].replace('f(x)=', '')}\) has no singularity anywhere, so its Taylor series converges for every \(x\).`,
        Number.isFinite(Rad) ? tx`複素平面です。\(a\) のまわりの級数は、\(f\) の最も近い特異点 \(${SING_TEX[fi]}\) まで届く円板で収束し、半径は \(R=${fmt(Rad, 3)}\) です。それを実軸に写したものが上の青緑の帯です。` : flat0 ? tx`複素平面です。\(e^{-1/x^2}\) の \(0\) での導関数はすべて \(0\) なので、\(0\) でのテイラー級数はゼロ級数です。いたるところで収束しますが、収束先は違う関数です。` : tx`複素平面です。\(${FT_TEX[fi].replace('f(x)=', '')}\) にはどこにも特異点がないので、テイラー級数はすべての \(x\) で収束します。`));
      const hy = (x1 - x0) * 0.36;
      const z = L.fig(cB, { x: [x0, x1], y: [-hy, hy], equal: true, maxH: 330, xlabel: tx`\(\operatorname{Re}z\)`, ylabel: tx`\(\operatorname{Im}z\)` });
      if (Number.isFinite(Rad) && !flat0) { z.circle(a, 0, Rad, { c: 'c3', fill: 'c3', fo: 0.14, w: 1.8 }); z.seg([Math.max(x0, a - Rad), 0], [Math.min(x1, a + Rad), 0], { c: 'c3', w: 4, op: 0.8 }); }
      else if (!flat0) z.rect(x0, -hy, x1 - x0, 2 * hy, { c: 'c3', fill: 'c3', fo: 0.1, nostroke: true, layer: 'under' });
      for (const [sx, sy] of F.sing) { const k = (x1 - x0) * 0.018; z.seg([sx - k, sy - k], [sx + k, sy + k], { c: 'c2', w: 2.6 }); z.seg([sx - k, sy + k], [sx + k, sy - k], { c: 'c2', w: 2.6 }); }
      if (Number.isFinite(Rad) && !flat0 && F.sing.length) { const [sx, sy] = F.sing[0]; z.seg([a, 0], [sx, sy], { c: 'c3', w: 1.4, dash: '4 3' }); z.text((a + sx) / 2, sy / 2, tx`\(R\)`, { dx: 9, dy: -6, small: true, c: 'c3' }); }
      z.dot(a, 0, { c: 'c1', r: 5 }); z.dot(x, 0, { c: 'hl', r: 4.5 });

      L.legend(ctx.host, [{ c: 'ink', label: T(tx`\(f\)`, tx`\(f\)`) }, { c: 'c1', label: T(tx`\(P_n\), and \(|R_n|\)`, tx`\(P_n\) と \(|R_n|\)`) }, { c: 'c2', kind: 'fill', label: T('Lagrange bound, and singularities', 'ラグランジュ評価と特異点') }, { c: 'hl', label: T(tx`error \(R_n(x)\) at the probe`, tx`調べる点での誤差 \(R_n(x)\)`) }, { c: 'c3', kind: 'fill', label: T('where the series converges', '級数が収束する範囲') }]);

      const inside = !flat0 && Math.abs(x - a) < Rad;
      const items = [
        { k: tx`\(a,\ n\)`, v: tx`\(${fmt(a, 2)},\ ${n}\)` },
        { k: tx`\(f(x)\)`, v: tx`\(${sci(fx, 6)}\)` },
        { k: tx`\(P_n(x)\)`, v: tx`\(${sci(px, 6)}\)` },
        { k: tx`\(R_n(x)\)`, v: lost ? T(tx`below rounding, \(|R_n|<${sci(floorAt(x, fx), 2)}\)`, tx`丸め誤差以下、\(|R_n|<${sci(floorAt(x, fx), 2)}\)`) : tx`\(${sci(rx, 3)}\)`, tone: 'key' },
        { k: T('Lagrange bound', 'ラグランジュ評価'), v: tx`\(${sci(bx, 3)}\)` },
        { k: tx`\(\xi\)`, v: XI ? tx`\(${fmt(XI.xi, 4)}\)` : T('none', 'なし') },
        { k: tx`\(R\)`, v: flat0 ? tx`\(\infty\)` : tx`\(${Number.isFinite(Rad) ? fmt(Rad, 3) : '\\infty'}\)`, tone: inside ? 'good' : 'warn' },
      ];
      let note;
      if (flat0) note = T(tx`Every derivative of \(e^{-1/x^2}\) at \(0\) is \(0\), so \(P_n=0\) for every \(n\) and \(R_n(x)=e^{-1/x^2}\) never shrinks. The Lagrange bound is still true, but the \((n+1)\)th derivatives grow so fast near \(0\) that it does not go to \(0\). A smooth function need not equal its Taylor series.`, tx`\(e^{-1/x^2}\) の \(0\) での導関数はすべて \(0\) なので、どの \(n\) でも \(P_n=0\) で、\(R_n(x)=e^{-1/x^2}\) は小さくなりません。ラグランジュ評価はそれでも正しいのですが、\(0\) の近くで \(n+1\) 階導関数があまりに急速に大きくなるので、評価は \(0\) に近づきません。滑らかな関数がテイラー級数に等しいとは限りません。`);
      else if (!Number.isFinite(Rad)) note = T(tx`Here \(|f^{(n+1)}|\le ${fi === 0 ? tx`e^{\max(a,x)}` : '1'}\), and \(\frac{|x-a|^{n+1}}{(n+1)!}\to0\) for every fixed \(x\) because the factorial wins, so \(R_n(x)\to0\) everywhere. Raise \(n\) and watch the band close around the graph from the center outward.`, tx`ここでは \(|f^{(n+1)}|\le ${fi === 0 ? tx`e^{\max(a,x)}` : '1'}\) で、どの \(x\) でも階乗が勝つので \(\frac{|x-a|^{n+1}}{(n+1)!}\to0\) です。したがって、いたるところで \(R_n(x)\to0\) です。\(n\) を上げると、帯が中心から外へ向かってグラフを包んでいきます。`);
      else if (inside) note = T(tx`\(x\) is inside the interval of convergence, \(|x-a|=${fmt(Math.abs(x - a), 3)}<R\): raising \(n\) shrinks the error geometrically, roughly like \((|x-a|/R)^{n}\). ${fi === 3 ? tx`Nothing on the real line is singular; the limit is set by the poles at \(\pm i\), at distance \(\sqrt{1+a^2}\).` : ''}`, tx`\(x\) は収束区間の内部にあり、\(|x-a|=${fmt(Math.abs(x - a), 3)}<R\) です。\(n\) を上げると誤差はおよそ \((|x-a|/R)^{n}\) のように等比的に小さくなります。${fi === 3 ? tx`実軸上には特異な点はなく、限界を決めているのは距離 \(\sqrt{1+a^2}\) にある極 \(\pm i\) です。` : ''}`);
      else note = T(tx`\(x\) is outside the interval of convergence, \(|x-a|=${fmt(Math.abs(x - a), 3)}\ge R=${fmt(Rad, 3)}\): the terms of the series do not shrink, and raising \(n\) makes \(P_n(x)\) worse, not better. ${fi === 3 ? tx`The function is perfectly smooth on the whole real line; the obstruction is the pair of complex poles \(\pm i\).` : fi === 4 ? tx`The obstruction is the essential singularity of \(e^{-1/z^2}\) at \(0\).` : tx`The obstruction is the singularity at \(x=-1\).`}`, tx`\(x\) は収束区間の外にあり、\(|x-a|=${fmt(Math.abs(x - a), 3)}\ge R=${fmt(Rad, 3)}\) です。級数の項は小さくならず、\(n\) を上げると \(P_n(x)\) は良くなるどころか悪くなります。${fi === 3 ? tx`関数は実軸全体で完全に滑らかで、妨げているのは複素数の極 \(\pm i\) の組です。` : fi === 4 ? tx`妨げているのは \(e^{-1/z^2}\) の \(0\) での真性特異点です。` : tx`妨げているのは \(x=-1\) の特異点です。`}`);
      ctx.readout(items, note);
    },
  };

  /* ================= 3. Cauchy's mean value theorem and L'Hopital's rule ================= */
  const PT = [[tx`1-\cos t`, tx`t^2`], [tx`t-\sin t`, tx`t^3`], [tx`\tan t-t`, tx`t-\sin t`], [tx`e^t-1-t`, tx`1-\cos t`], [tx`t^2\sin\frac1t`, tx`\sin t`]];
  const PD = [tx`\frac{\sin t}{2t}`, tx`\frac{1-\cos t}{3t^2}`, tx`\frac{\tan^2t}{1-\cos t}`, tx`\frac{e^t-1}{\sin t}`, tx`\frac{2t\sin\frac1t-\cos\frac1t}{\cos t}`];
  const PL = [tx`\tfrac12`, tx`\tfrac16`, tx`2`, tx`1`, tx`0`];
  // parameter values for drawing: geometric near 0 so the start of the curve is resolved
  function tGrid(pi, N = 900) {
    const P = PAIRS[pi], t0 = P.wild ? 0.0025 : P.X * 1e-3, out = [];
    for (let i = 0; i <= N; i++) out.push(P.wild ? t0 * (P.X / t0) ** (i / N) : t0 + ((P.X - t0) * i) / N);
    return out;
  }
  D['mvt-lhopital'] = {
    render(ctx, v) {
      ctx.host.replaceChildren();
      const pi = v.fn, P = PAIRS[pi], x = clamp(v.x, 0.02, P.X), C = cauchyPoints(pi, x), k = C.slope;
      const fx = P.f(x), gx = P.g(x), dr = P.df(x) / P.dg(x), ts = tGrid(pi);
      L.setText(L.h('p', 'lab-cap', ctx.host), T(
        tx`Cauchy's mean value theorem for \(f(t)=${PT[pi][0]}\) and \(g(t)=${PT[pi][1]}\), both \(0\) at \(t=0\). The first figure shows the curve \(t\mapsto(g(t),f(t))\), starting at the origin \(O\). The chord \(OQ\) to the point at \(t=x\) has slope \(\frac{f(x)}{g(x)}\), and somewhere on the arc between them a tangent, of slope \(\frac{f'(c)}{g'(c)}\), is parallel to it (violet). Drag \(Q\) toward \(O\): \(c\) is squeezed between \(0\) and \(x\), so the two ratios share their limit. That is L'Hôpital's rule.`,
        tx`\(f(t)=${PT[pi][0]}\) と \(g(t)=${PT[pi][1]}\) に対するコーシーの平均値の定理です。どちらも \(t=0\) で \(0\) です。一つ目の図は曲線 \(t\mapsto(g(t),f(t))\) で、原点 \(O\) から出発します。\(t=x\) の点への弦 \(OQ\) の傾きは \(\frac{f(x)}{g(x)}\) で、その間の弧のどこかに、傾き \(\frac{f'(c)}{g'(c)}\) の接線が弦に平行に引けます（紫）。\(Q\) を \(O\) に近づけてください。\(c\) は \(0\) と \(x\) の間にはさまれるので、二つの比は同じ極限をもちます。これがロピタルの定理です。`));
      const row = L.h('div', 'lab-row', ctx.host), cA = L.h('div', 'lab-col', row), cB = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', cA), T(tx`The curve \((g(t),f(t))\) for \(0<t\le${fmt(P.X, 2)}\), the chord \(OQ\) and the tangent of the same slope at \(t=c\). The dashed blue line is the tangent at \(O\), of slope \(${PL[pi]}\). The axes have different scales; parallel lines stay parallel.`, tx`\(0<t\le${fmt(P.X, 2)}\) での曲線 \((g(t),f(t))\)、弦 \(OQ\)、そして \(t=c\) での同じ傾きの接線です。青の破線は \(O\) での接線で、傾きは \(${PL[pi]}\) です。縦横の目盛りは異なりますが、平行な直線は平行のままです。`));
      let gl = 0, gh = 0, fl = 0, fh = 0;
      const cpts = [[0, 0]];
      for (const t of ts) { const g = P.g(t), y = P.f(t); cpts.push([g, y]); gl = Math.min(gl, g); gh = Math.max(gh, g); fl = Math.min(fl, y); fh = Math.max(fh, y); }
      const gpad = 0.08 * (gh - gl), fpad = 0.1 * (fh - fl);
      const X0 = gl - gpad, X1 = gh + gpad, Y0 = fl - fpad * (P.wild ? 1 : 2.2), Y1 = fh + fpad, gs = X1 - X0, fs = Y1 - Y0;
      const f = L.fig(cA, { x: [X0, X1], y: [Y0, Y1], aspect: 0.82, maxH: 430, xlabel: tx`\(g(t)\)`, ylabel: tx`\(f(t)\)` });
      f.line([[0, 0], [X1, P.L * X1]], { c: 'c1', w: 1.6, dash: '6 4' });
      f.line([[0, 0], [X1 * 3, k * X1 * 3]], { c: 'c2', w: 1.1, dash: '4 4', op: 0.55 });
      f.line(cpts, { c: 'ink', w: 2.4 });
      f.seg([0, 0], [gx, fx], { c: 'c2', w: 2.6 });
      const show = C.cs.slice(0, P.wild ? 60 : 4);
      show.forEach((c, i) => {
        const cg = P.g(c), cf = P.f(c);
        if (!P.wild || i < 3) { const w = (0.09 * gs) / Math.sqrt(1 + ((k * gs) / fs * 0.82) ** 2); f.seg([cg - w, cf - w * k], [cg + w, cf + w * k], { c: 'c4', w: 2.8 }); }
        f.dot(cg, cf, { c: 'c4', r: P.wild && i >= 3 ? 2.4 : 4.2 });
      });
      f.dot(0, 0, { c: 'ink', r: 4 });
      f.text(0, 0, tx`\(O\)`, { dx: -10, dy: 16, small: true, c: 'ink' });
      f.text(gx, fx, tx`\(Q\)`, { dx: 12, dy: 16, small: true, c: 'hl' });
      const near = (X, Y) => { let best = x, bd = Infinity; for (const t of ts) { if (t < 0.02) continue; const d = ((P.g(t) - X) / gs) ** 2 + ((P.f(t) - Y) / fs) ** 2; if (d < bd) { bd = d; best = t; } } return best; };
      f.handle(gx, fx, { c: 'hl', bounds: [X0, X1, Y0, Y1], label: T('Point Q on the curve', '曲線上の点 Q'), onDrag: (X, Y) => ctx.set('x', r2(near(X, Y))) });

      // the two ratios against t
      L.setText(L.h('p', 'lab-cap', cB), T(tx`The ratio \(\frac{f(t)}{g(t)}\) (orange) and the ratio of derivatives \(\frac{f'(t)}{g'(t)}=${PD[pi]}\) (blue). The level of the chord slope at \(t=x\) meets the blue curve at the points \(c\in(0,x)\).`, tx`比 \(\frac{f(t)}{g(t)}\)（オレンジ）と導関数の比 \(\frac{f'(t)}{g'(t)}=${PD[pi]}\)（青）です。\(t=x\) での弦の傾きの高さが、青い曲線と点 \(c\in(0,x)\) で交わります。`));
      const r1 = [], r2p = [];
      let lo = Math.min(P.L, k), hi = Math.max(P.L, k);
      for (const t of ts) {
        const q1 = P.f(t) / P.g(t), q2 = P.df(t) / P.dg(t);
        r1.push([t, q1]); r2p.push([t, q2]);
        if (!P.wild && t > P.X * 0.01) { lo = Math.min(lo, q1, q2); hi = Math.max(hi, q1, q2); }
      }
      if (P.wild) { lo = -1.75; hi = 1.75; }
      const pad = Math.max(0.1 * (hi - lo), 0.08), RY = [lo - pad * 1.5, hi + pad * 1.8];
      const q = L.fig(cB, { x: [0, P.X], y: RY, aspect: 0.82, maxH: 430, xlabel: tx`\(t\)`, ylabel: T('ratio', '比') });
      const cl = (pts) => pts.map(([t, y]) => [t, clamp(y, RY[0] - 1, RY[1] + 1)]);
      q.hline(P.L, { c: 'muted', w: 1.2, dash: '2 3' });
      q.text(P.X, P.L, tx`\(${PL[pi]}\)`, { anchor: 'end', dx: -6, dy: P.L > k ? -7 : 15, small: true, c: 'muted' });
      q.line(cl(r2p), { c: 'c1', w: P.wild ? 1.2 : 2.3 });
      if (P.wild) q.rect(0, -1, 0.0025, 2, { c: 'c1', fill: 'c1', fo: 0.5, nostroke: true });
      q.line(cl(r1), { c: 'c2', w: 2.4 });
      q.seg([0, k], [x, k], { c: 'c2', w: 1.3, dash: '5 4' });
      q.vline(x, { c: 'hl', w: 1.1, dash: '3 3' });
      show.forEach((c, i) => q.dot(c, k, { c: 'c4', r: P.wild && i >= 3 ? 2.4 : 4.4, layer: 'over' }));
      if (!P.wild) q.dot(0, P.L, { c: 'ink', r: 4.5, hollow: true, layer: 'over' });
      q.handle(x, clamp(k, RY[0], RY[1]), { c: 'hl', axis: 'x', bounds: [0.02, P.X, RY[0], RY[1]], label: T('Parameter x', 'パラメータ x'), onDrag: (t) => ctx.set('x', r2(t)) });

      L.legend(ctx.host, [{ c: 'ink', label: T(tx`curve \((g(t),f(t))\)`, tx`曲線 \((g(t),f(t))\)`) }, { c: 'c2', label: T(tx`chord \(OQ\), and \(\frac fg\)`, tx`弦 \(OQ\) と \(\frac fg\)`) }, { c: 'c1', label: T(tx`tangent at \(O\), and \(\frac{f'}{g'}\)`, tx`\(O\) での接線と \(\frac{f'}{g'}\)`) }, { c: 'c4', kind: 'dot', label: T(tx`Cauchy points \(c\)`, tx`コーシーの点 \(c\)`) }]);

      const items = [
        { k: tx`\(x\)`, v: tx`\(${fmt(x, 2)}\)` },
        { k: tx`\(\frac{f(x)}{g(x)}\)`, v: tx`\(${fmt(k, 5)}\)`, tone: 'key' },
        { k: tx`\(c\)`, v: show.length ? (P.wild ? T(tx`\(${fmt(show[0], 4)}\) and ${show.length >= 60 ? 'infinitely many' : show.length - 1} more`, tx`\(${fmt(show[0], 4)}\) ほか${show.length >= 60 ? '無限個' : ` ${show.length - 1} 個`}`) : tx`\(${show.map((c) => fmt(c, 4)).join(',\ ')}\)`) : T('none', 'なし'), tone: show.length ? 'good' : 'warn' },
        { k: tx`\(\frac{f'(x)}{g'(x)}\)`, v: tx`\(${fmt(dr, 5)}\)` },
        { k: T('limit', '極限'), v: tx`\(${PL[pi]}\)` },
        { k: tx`\(\frac{f(x)}{g(x)}-L\)`, v: tx`\(${sci(k - P.L, 3)}\)` },
      ];
      let note;
      if (pi === 0) note = T(tx`Here \(\frac{f'}{g'}=\frac{\sin t}{2t}\) is itself of the form \(\frac00\); the rule applies again and gives \(\frac{\cos t}{2}\to\frac12\). Since \(1-\cos t\approx\frac{t^2}{2}\), the chord slope tends to \(\frac12\), the slope of the curve at \(O\).`, tx`ここで \(\frac{f'}{g'}=\frac{\sin t}{2t}\) もまた \(\frac00\) の形です。もう一度定理を使うと \(\frac{\cos t}{2}\to\frac12\) となります。\(1-\cos t\approx\frac{t^2}{2}\) なので、弦の傾きは \(O\) での曲線の傾き \(\frac12\) に近づきます。`);
      else if (pi === 1) note = T(tx`Three applications are needed: \(\frac{t-\sin t}{t^3}\to\frac{1-\cos t}{3t^2}\to\frac{\sin t}{6t}\to\frac{\cos t}{6}\to\frac16\). The Taylor expansion \(\sin t=t-\frac{t^3}{6}+\dots\) gives the same answer in one line.`, tx`三回の適用が必要です。\(\frac{t-\sin t}{t^3}\to\frac{1-\cos t}{3t^2}\to\frac{\sin t}{6t}\to\frac{\cos t}{6}\to\frac16\) です。テイラー展開 \(\sin t=t-\frac{t^3}{6}+\dots\) を使えば、同じ答えが一行で出ます。`);
      else if (pi === 2) note = T(tx`Both functions start like \(t^3\): \(\tan t-t\approx\frac{t^3}{3}\) and \(t-\sin t\approx\frac{t^3}{6}\), so the limit is \(2\). Note that \(\frac{f'}{g'}=\frac{\tan^2t}{1-\cos t}\) stays closer to \(2\) than \(\frac fg\) does: \(c\) is always nearer to \(0\) than \(x\).`, tx`どちらの関数も \(t^3\) のように始まります。\(\tan t-t\approx\frac{t^3}{3}\)、\(t-\sin t\approx\frac{t^3}{6}\) なので、極限は \(2\) です。\(\frac{f'}{g'}=\frac{\tan^2t}{1-\cos t}\) の方が \(\frac fg\) より \(2\) に近いことに注意してください。\(c\) はいつも \(x\) より \(0\) に近いのです。`);
      else if (pi === 3) note = T(tx`\(e^t-1-t\approx\frac{t^2}{2}\) and \(1-\cos t\approx\frac{t^2}{2}\) agree to second order, so the limit is \(1\). The rule needs \(g'\ne0\) on \((0,x)\): \(\sin t>0\) on \((0,\pi)\), which is why the range stops at \(t=${fmt(P.X, 1)}\).`, tx`\(e^t-1-t\approx\frac{t^2}{2}\) と \(1-\cos t\approx\frac{t^2}{2}\) は二次まで一致するので、極限は \(1\) です。定理には \((0,x)\) で \(g'\ne0\) が必要です。\((0,\pi)\) では \(\sin t>0\) なので、範囲を \(t=${fmt(P.X, 1)}\) までにしています。`);
      else note = T(tx`The converse fails. \(\frac{f}{g}=\frac{t}{\sin t}\cdot t\sin\frac1t\to0\), so the chord slopes converge, but \(\frac{f'}{g'}\) contains \(-\frac{\cos(1/t)}{\cos t}\), which swings between about \(-1\) and \(1\) forever. The Cauchy points \(c\) still exist, infinitely many of them, but they sit wherever the oscillating blue curve crosses the level. L'Hôpital's rule says: if \(\frac{f'}{g'}\) has a limit, so does \(\frac fg\); not the other way round.`, tx`逆は成り立ちません。\(\frac{f}{g}=\frac{t}{\sin t}\cdot t\sin\frac1t\to0\) なので弦の傾きは収束しますが、\(\frac{f'}{g'}\) は \(-\frac{\cos(1/t)}{\cos t}\) を含み、およそ \(-1\) と \(1\) の間をいつまでも振れます。コーシーの点 \(c\) はそれでも無限個存在しますが、振動する青い曲線がその高さを横切るところに散らばっています。ロピタルの定理が述べるのは「\(\frac{f'}{g'}\) が極限をもてば \(\frac fg\) ももつ」ということで、その逆ではありません。`);
      ctx.readout(items, note);
    },
  };
})();
