'use strict';
(() => {
  const W = typeof window !== 'undefined' ? window : globalThis;
  const L = W.Lab, T = L ? L.T : (a) => a, fmt = L ? L.fmt : String, D = (W.LabDefs = W.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * Predator and prey, scaled so the interaction coefficients are 1:
   *   x' = alpha x - x y            (Lotka-Volterra)      x' = alpha x (1 - x/K) - x y   (logistic prey)
   *   y' = x y - gamma y
   * Lotka-Volterra conserves H = x - gamma ln x + y - alpha ln y; with logistic prey
   * V = (x - x* ln x) + (y - y* ln y) is a Lyapunov function, dV/dt = -(alpha/K)(x - x*)^2.
   * SIR with vaccination (fractions): S' = -beta S I, I' = beta S I - I/D, R0 = beta D; the vaccinated fraction p starts in R.
   * Turing: the Schnakenberg system u_t = g(a - u + u^2 v) + lap u, v_t = g(b - u^2 v) + d lap v on the unit torus,
   * a = 0.1, b = 0.9, solved by splitting: a pointwise semi-implicit reaction step and an exact diffusion step in Fourier space.
   */
  const rk4 = (f, s, h) => {
    const k1 = f(s), s2 = s.map((q, i) => q + 0.5 * h * k1[i]), k2 = f(s2), s3 = s.map((q, i) => q + 0.5 * h * k2[i]), k3 = f(s3);
    const s4 = s.map((q, i) => q + h * k3[i]), k4 = f(s4);
    return s.map((q, i) => q + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
  };
  const ppRHS = (o) => (s) => {
    const [x, y] = s, cap = o.model === 1 ? 1 - x / o.K : 1;
    return [o.alpha * x * cap - x * y, x * y - o.gamma * y];
  };
  function ppOrbit(o, x0, y0, Tend = 40, h = 0.01) {
    const f = ppRHS(o), out = [[0, x0, y0]]; let s = [x0, y0];
    const n = Math.round(Tend / h);
    for (let i = 1; i <= n; i++) { s = rk4(f, s, h); out.push([i * h, s[0], s[1]]); }
    return out;
  }
  const ppEq = (o) => (o.model === 1 ? [o.gamma, o.alpha * (1 - o.gamma / o.K)] : [o.gamma, o.alpha]);
  const ppH = (o, x, y) => x - o.gamma * Math.log(x) + y - o.alpha * Math.log(y);
  // the conserved quantity (LV) or Lyapunov function (logistic), measured from its minimum at the equilibrium
  function ppLevel(o, x, y) {
    const [xs, ys] = ppEq(o);
    if (ys <= 0) return NaN;
    const g = (q, qs) => q - qs * Math.log(q) - (qs - qs * Math.log(qs));
    return g(x, xs) + g(y, ys);
  }
  function ppLinear(o) {
    const [xs, ys] = ppEq(o);
    const tr = o.model === 1 ? (-o.alpha * xs) / o.K : 0, det = xs * ys;
    const disc = tr * tr - 4 * det;
    return { tr, det, re: disc < 0 ? tr / 2 : (tr + Math.sqrt(disc)) / 2, im: disc < 0 ? Math.sqrt(-disc) / 2 : 0, disc };
  }
  // peaks of the prey curve, for the measured period
  function ppPeriod(orb) {
    const pk = [];
    for (let i = 1; i < orb.length - 1; i++) if (orb[i][1] > orb[i - 1][1] && orb[i][1] >= orb[i + 1][1]) pk.push(orb[i][0]);
    return pk.length >= 2 ? (pk[pk.length - 1] - pk[0]) / (pk.length - 1) : NaN;
  }

  /* SIR */
  function sir(R0, Dd, p, i0 = 1e-4, Tend = 200, h = 0.05) {
    const beta = R0 / Dd, gam = 1 / Dd;
    let s = [Math.max(0, 1 - p - i0), i0, p];
    const f = (q) => [-beta * q[0] * q[1], beta * q[0] * q[1] - gam * q[1], gam * q[1]];
    const out = [[0, ...s]], n = Math.round(Tend / h);
    for (let i = 1; i <= n; i++) { s = rk4(f, s, h); out.push([i * h, ...s]); }
    return out;
  }
  // fraction of the whole population infected in the epidemic, as the initial seed tends to 0: z = (1 - p)(1 - e^{-R0 z})
  function finalSize(R0, p = 0) {
    const s0 = 1 - p;
    if (R0 * s0 <= 1) return 0;
    let z = s0;
    for (let i = 0; i < 200; i++) {
      const F = z - s0 * (1 - Math.exp(-R0 * z)), dF = 1 - s0 * R0 * Math.exp(-R0 * z);
      const zn = z - F / dF; if (Math.abs(zn - z) < 1e-15) { z = zn; break; } z = zn;
    }
    return z;
  }
  // peak prevalence from the invariant S + I - ln(S)/R0
  const sirPeak = (R0, S0, I0) => (R0 * S0 <= 1 ? I0 : S0 + I0 - 1 / R0 - Math.log(R0 * S0) / R0);
  const herd = (R0) => Math.max(0, 1 - 1 / R0);

  /* Turing: Schnakenberg kinetics */
  const SA = 0.1, SB = 0.9, US = SA + SB, VS = SB / (US * US);
  const JAC = { fu: -1 + 2 * US * VS, fv: US * US, gu: -2 * US * VS, gv: -US * US };
  // largest real part of the growth rate of the mode with wavenumber k
  function growth(k, d, g) {
    const q = k * k, a11 = g * JAC.fu - q, a12 = g * JAC.fv, a21 = g * JAC.gu, a22 = g * JAC.gv - d * q;
    const tr = a11 + a22, det = a11 * a22 - a12 * a21, disc = tr * tr - 4 * det;
    return disc >= 0 ? (tr + Math.sqrt(disc)) / 2 : tr / 2;
  }
  const dCrit = () => { const { fu, fv, gu, gv } = JAC, det = fu * gv - fv * gu; const s = (2 * Math.sqrt(det) + Math.sqrt(4 * det - 4 * fu * gv)) / (2 * fu); return s * s; };
  function band(d, g) {   // unstable wavenumbers k1 < k < k2 (k^2 between the roots of det = 0)
    const { fu, fv, gu, gv } = JAC, det = fu * gv - fv * gu, B = d * fu + gv, disc = B * B - 4 * d * det;
    if (B <= 0 || disc <= 0) return null;
    return [Math.sqrt((g * (B - Math.sqrt(disc))) / (2 * d)), Math.sqrt((g * (B + Math.sqrt(disc))) / (2 * d))];
  }
  function kMax(d, g) {
    let lo = 0.01, hi = Math.sqrt(g) * 3;
    for (let i = 0; i < 120; i++) { const m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3; if (growth(m1, d, g) < growth(m2, d, g)) lo = m1; else hi = m2; }
    const k = (lo + hi) / 2; return { k, rate: growth(k, d, g) };
  }
  // in-place radix-2 FFT of (re, im) with stride, length n
  function fft1(re, im, off, stride, n, inv) {
    for (let i = 1, j = 0; i < n; i++) {
      let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit;
      if (i < j) { const a = off + i * stride, b = off + j * stride; let t = re[a]; re[a] = re[b]; re[b] = t; t = im[a]; im[a] = im[b]; im[b] = t; }
    }
    for (let len = 2; len <= n; len <<= 1) {
      const ang = ((inv ? 2 : -2) * PI) / len, wr = Math.cos(ang), wi = Math.sin(ang);
      for (let i = 0; i < n; i += len) {
        let cr = 1, ci = 0;
        for (let j = 0; j < len / 2; j++) {
          const a = off + (i + j) * stride, b = off + (i + j + len / 2) * stride;
          const xr = re[b] * cr - im[b] * ci, xi = re[b] * ci + im[b] * cr;
          re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
          const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
        }
      }
    }
  }
  function fft2(re, im, N, inv) {
    for (let r = 0; r < N; r++) fft1(re, im, r * N, 1, N, inv);
    for (let c = 0; c < N; c++) fft1(re, im, c, N, N, inv);
    if (inv) { const s = 1 / (N * N); for (let i = 0; i < N * N; i++) { re[i] *= s; im[i] *= s; } }
  }
  const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  // radially averaged power spectrum of a field on the unit torus; index r is wavenumber 2 pi r
  function spectrum(u, N) {
    const re = Float64Array.from(u), im = new Float64Array(N * N); let mean = 0;
    for (let i = 0; i < N * N; i++) mean += u[i]; mean /= N * N; for (let i = 0; i < N * N; i++) re[i] -= mean;
    fft2(re, im, N, false);
    const P = new Float64Array(N), C = new Float64Array(N);
    for (let m = 0; m < N; m++) for (let n = 0; n < N; n++) {
      const a = m <= N / 2 ? m : m - N, b = n <= N / 2 ? n : n - N, r = Math.round(Math.hypot(a, b));
      if (r > 0 && r < N / 2) { P[r] += re[m * N + n] ** 2 + im[m * N + n] ** 2; C[r]++; }
    }
    let best = 1; for (let r = 1; r < N / 2; r++) { if (C[r]) P[r] /= C[r]; if (P[r] > P[best]) best = r; }
    // refine the peak by the power-weighted mean radius over its neighbors
    let sw = 0, sr = 0; for (let r = Math.max(1, best - 1); r <= Math.min(N / 2 - 1, best + 1); r++) { sw += P[r]; sr += P[r] * r; }
    return { P: Array.from(P.slice(0, N / 2)), peak: sr / sw };
  }
  const simCache = new Map();
  function turing(d, g, seed = 1, N = 64, o = {}) {
    const key = [d, g, seed, N, o.tau ?? 0, o.dtg ?? 0, o.sub ?? 0].join(',');
    if (simCache.has(key)) return simCache.get(key);
    const R = rng(seed * 7919 + 17), n2 = N * N;
    const u = new Float64Array(n2), v = new Float64Array(n2);
    for (let i = 0; i < n2; i++) { u[i] = US * (1 + 0.02 * (R() - 0.5)); v[i] = VS * (1 + 0.02 * (R() - 0.5)); }
    // splitting step dtg in the reaction time tau = g t; the kinetics take SUB semi-implicit substeps within it
    const dtg = o.dtg ?? 0.25, SUB = o.sub ?? 5, h = dtg / SUB, dt = dtg / g, tauEnd = o.tau ?? 80, steps = Math.round(tauEnd / dtg);
    const decU = new Float64Array(n2), decV = new Float64Array(n2), mirror = new Int32Array(n2);
    for (let m = 0; m < N; m++) for (let n = 0; n < N; n++) {
      const a = m <= N / 2 ? m : m - N, b = n <= N / 2 ? n : n - N, q = 4 * PI * PI * (a * a + b * b);
      decU[m * N + n] = Math.exp(-q * dt); decV[m * N + n] = Math.exp(-d * q * dt);
      mirror[m * N + n] = ((N - m) % N) * N + ((N - n) % N);
    }
    // u and v are real, so one complex transform of u + iv carries both spectra
    const zr = new Float64Array(n2), zi = new Float64Array(n2), wr = new Float64Array(n2), wi = new Float64Array(n2);
    const snaps = [], every = Math.max(1, Math.round(steps / 48));
    snaps.push({ tau: 0, u: Float32Array.from(u) });
    // Strang splitting: half a reaction step, then alternate diffusion over dt and reaction over dt, ending with half a step
    const react = (sub, hh) => { for (let i = 0; i < n2; i++) { let uu = u[i], vv = v[i]; for (let k = 0; k < sub; k++) { uu = (uu + hh * (SA + uu * uu * vv)) / (1 + hh); vv = (vv + hh * SB) / (1 + hh * uu * uu); } u[i] = uu; v[i] = vv; } };
    react(Math.ceil(SUB / 2), dtg / 2 / Math.ceil(SUB / 2));
    for (let s = 0; s < steps; s++) {
      for (let i = 0; i < n2; i++) { zr[i] = u[i]; zi[i] = v[i]; }
      fft2(zr, zi, N, false);
      for (let i = 0; i < n2; i++) {
        const j = mirror[i];
        const Ur = 0.5 * (zr[i] + zr[j]), Ui = 0.5 * (zi[i] - zi[j]), Vr = 0.5 * (zi[i] + zi[j]), Vi = -0.5 * (zr[i] - zr[j]);
        const cu = decU[i], cv = decV[i];
        wr[i] = Ur * cu - Vi * cv; wi[i] = Ui * cu + Vr * cv;
      }
      fft2(wr, wi, N, true);
      for (let i = 0; i < n2; i++) { u[i] = wr[i]; v[i] = wi[i]; }
      if (s < steps - 1) react(SUB, h); else react(Math.ceil(SUB / 2), dtg / 2 / Math.ceil(SUB / 2));
      if ((s + 1) % every === 0 || s === steps - 1) snaps.push({ tau: (s + 1) * dtg, u: Float32Array.from(u) });
    }
    let lo = Infinity, hi = -Infinity; for (let i = 0; i < n2; i++) { lo = Math.min(lo, u[i]); hi = Math.max(hi, u[i]); }
    const res = { N, u: Float32Array.from(u), v: Float32Array.from(v), snaps, lo, hi, spec: spectrum(u, N), dt };
    if (simCache.size > 24) simCache.delete(simCache.keys().next().value);
    simCache.set(key, res);
    return res;
  }
  const M = { rk4, ppRHS, ppOrbit, ppEq, ppH, ppLevel, ppLinear, ppPeriod, sir, finalSize, sirPeak, herd, JAC, SA, SB, growth, dCrit, band, kMax, fft2, spectrum, turing };
  (W.LabModels = W.LabModels || {})['mathematical-biology'] = M;
  if (!L) return;

  /* ================= 1. predator and prey: the level surface (3D) and the phase plane ================= */
  const XM = 4.5, ZS = 0.6, CAP = 6, TEND = 40;
  const ppOpts = (v) => ({ model: v.model, alpha: v.alpha, gamma: v.gamma, K: v.K });
  D['mbio-predator-prey'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx;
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
      const o = ppOpts(v), [xs, ys] = ppEq(o), lin = ppLinear(o);
      const orb = ppOrbit(o, v.x0, v.y0, TEND, 0.01), lv = o.model === 0;
      const lvl = (x, y) => ppLevel(o, x, y);
      const l0 = lvl(v.x0, v.y0), l1 = lvl(orb.at(-1)[1], orb.at(-1)[2]);
      let big = 0; for (const q of orb) big = Math.max(big, q[1], q[2]);
      const XMd = clamp(1.08 * big, XM, 14), sc = XM / XMd;
      L.setText(st.cap1, lv
        ? T(tx`The height above each state \((x,y)\) is \(H-H_*\), with \(H=x-\gamma\ln x+y-\alpha\ln y\). Lotka–Volterra conserves \(H\), so the orbit is a level loop round the bowl. Drag the gold bead to change the starting state.`, tx`各状態 \((x,y)\) の上の高さは \(H-H_*\) で、\(H=x-\gamma\ln x+y-\alpha\ln y\) です。ロトカ・ヴォルテラ系は \(H\) を保存するので、軌道はお椀を一周する等高線になります。金色の玉をドラッグすると出発点が変わります。`)
        : T(tx`With logistic prey the height is the Lyapunov function \(V\), which falls at the rate \((\alpha/K)(x-x_*)^2\): the orbit spirals down the bowl to the equilibrium. Drag the gold bead to change the starting state.`, tx`被食者がロジスティック増殖するとき、高さはリャプノフ関数 \(V\) で、\((\alpha/K)(x-x_*)^2\) の速さで下がります。軌道はお椀をらせん状に下って平衡点へ向かいます。金色の玉をドラッグすると出発点が変わります。`));
      L.setText(st.cap2, T(tx`The phase plane: nullclines (dashed) cross at the equilibrium \((x_*,y_*)\); the arrows are the vector field. Drag the gold point.`, tx`相平面です。ヌルクライン（破線）は平衡点 \((x_*,y_*)\) で交わり、矢印はベクトル場です。金色の点をドラッグしてください。`));
      L.setText(st.cap3, T(tx`Prey \(x(t)\) and predators \(y(t)\): the predator peak lags the prey peak by about a quarter of a cycle.`, tx`被食者 \(x(t)\) と捕食者 \(y(t)\) です。捕食者の山は被食者の山より約 4 分の 1 周期遅れます。`));
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const f = L.fig(st.g2, { x: [0, XMd], y: [0, XMd], equal: true, maxH: 300, xlabel: T(tx`prey \(x\)`, tx`被食者 \(x\)`), ylabel: T(tx`predators \(y\)`, tx`捕食者 \(y\)`) });
      const rhs = ppRHS(o);
      f.field((x, y) => { const [a, b] = rhs([Math.max(1e-3, x), Math.max(1e-3, y)]), m = Math.hypot(a, b) || 1; return [(0.22 * a) / Math.sqrt(m), (0.22 * b) / Math.sqrt(m)]; }, { n: 11, c: 'muted' });
      f.vline(xs, { c: 'c2', dash: '5 4' });
      if (lv) f.hline(o.alpha, { c: 'c1', dash: '5 4' }); else f.line([[0, o.alpha], [Math.min(XMd, o.K), o.alpha * (1 - Math.min(XMd, o.K) / o.K)]], { c: 'c1', dash: '5 4' });
      f.line(orb.filter((_, i) => i % 4 === 0).map((q) => [q[1], q[2]]), { c: 'c4', w: 2.4 });
      f.dot(xs, ys, { c: 'ink', r: 4 });
      f.handle(v.x0, v.y0, { c: 'hl', bounds: [0.1, 4, 0.1, 4], label: T('start', '出発点'), onDrag: (x, y) => { ctx.set('x0', Math.round(clamp(x, 0.1, 4) * 20) / 20, true); ctx.set('y0', Math.round(clamp(y, 0.1, 4) * 20) / 20); } });
      const ymax = big * 1.05;
      const g = L.fig(st.g3, { x: [0, TEND], y: [0, ymax], aspect: 0.42, maxH: 200, xlabel: T(tx`time \(t\)`, tx`時刻 \(t\)`) });
      g.line(orb.filter((_, i) => i % 5 === 0).map((q) => [q[0], q[1]]), { c: 'c1', w: 2.2 });
      g.line(orb.filter((_, i) => i % 5 === 0).map((q) => [q[0], q[2]]), { c: 'c2', w: 2.2 });
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c1', label: T(tx`prey \(x\); prey nullcline`, tx`被食者 \(x\)、被食者のヌルクライン`) }, { c: 'c2', label: T(tx`predators \(y\); predator nullcline \(x=\gamma\)`, tx`捕食者 \(y\)、捕食者のヌルクライン \(x=\gamma\)`) }, { c: 'c4', label: T('orbit', '軌道') }]);
      const per = ppPeriod(orb), T0 = TAU / Math.sqrt(o.alpha * o.gamma);
      ctx.readout([
        { k: T(tx`equilibrium \((x_*,y_*)\)`, tx`平衡点 \((x_*,y_*)\)`), v: tx`\((${fmt(xs, 3)},\ ${fmt(ys, 3)})\)` },
        { k: T(tx`eigenvalues at \((x_*,y_*)\)`, tx`\((x_*,y_*)\) での固有値`), v: lin.im > 0 ? tx`\(${fmt(lin.re, 3)}\pm${fmt(lin.im, 3)}i\)` : tx`\(${fmt(lin.re, 3)}\)`, tone: 'key' },
        { k: T(tx`period: measured, and \(2\pi/\sqrt{\alpha\gamma}\)`, tx`周期：実測と \(2\pi/\sqrt{\alpha\gamma}\)`), v: tx`\(${Number.isFinite(per) ? fmt(per, 3) : tx`\cdots`},\ ${fmt(T0, 3)}\)` },
        lv ? { k: T(tx`change in \(H\) over \(t\le40\)`, tx`\(t\le40\) での \(H\) の変化`), v: tx`\(${fmt(l1 - l0, 2)}\)`, tone: 'good' }
          : { k: T(tx`\(V\) at the start and at \(t=40\)`, tx`出発時と \(t=40\) での \(V\)`), v: tx`\(${fmt(l0, 3)}\to${fmt(l1, 3)}\)`, tone: 'good' },
      ], lv ? T('Every orbit is closed: the cycle never grows or decays, and its size is set only by where it started. Small orbits have period 2π/√(αγ); large ones take longer.', 'すべての軌道は閉じています。周期運動は大きくも小さくもならず、その大きさは出発点だけで決まります。小さな軌道の周期は 2π/√(αγ) で、大きな軌道ほど長くかかります。').replace('2π/√(αγ)', tx`\(2\pi/\sqrt{\alpha\gamma}\)`)
        : T('Limiting the prey turns the center into a stable spiral: every orbit winds into the same equilibrium, whatever the start.', '被食者の増殖に上限を設けると、中心は安定ならせん点に変わります。どこから出発しても、軌道は同じ平衡点に巻き込まれます。'));
      const zOf = (X, Y) => ZS * Math.min(CAP, lvl(X / sc, Y / sc));
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.8 : 0.85, maxH: 520, camera: [5.2, -5.6, 9.6], target: [2.1, 2.3, 0.9], fov: 34,
        label: T('3D surface of the conserved quantity with the orbit on it. Drag to rotate.', '保存量の 3D 曲面と、その上の軌道。ドラッグで回転できます。'),
        init(S) {
          st.flat = false;
          st.surf = S.graph(() => 0, { x: [0.15, XM], y: [0.15, XM], nu: 90, nv: 90, c: 'c1', opacity: 0.88, rough: 0.5, coat: 0.25, wire: true, wireEvery: 9, wireEveryV: 9 });
          st.surf.castShadow = false;
          st.orbit = S.tube([[0, 0, 0], [0.01, 0, 0]], { r: 0.035, c: 'c4', n: 900 });
          st.eq = S.sphere([0, 0, 0], 0.07, { c: 'ink' });
          st.bead = S.sphere([0, 0, 0], 0.075, { c: 'c2' });
          st.xLab = S.label(T(tx`prey \(x\)`, tx`被食者 \(x\)`), [0, 0, 0], { small: true });
          st.yLab = S.label(T(tx`predators \(y\)`, tx`捕食者 \(y\)`), [0, 0, 0], { small: true });
          st.eqLab = S.label(tx`\((x_*,y_*)\)`, [0, 0, 0], { small: true });
          st.hdl = S.handle([0, 0, 0], { r: 0.1, c: 'hl', onDrag: (q) => {
            const k = st.sc || 1, x = Math.round(clamp(q.x / k, 0.1, 4) * 20) / 20, y = Math.round(clamp(q.y / k, 0.1, 4) * 20) / 20;
            ctx.set('x0', x, true); ctx.set('y0', y);
            return [x * k, y * k, (st.zOf ? st.zOf(x * k, y * k) : 0) + 0.02];
          } });
          st.k = 0;
          S.animate((dt) => {
            if (S.reduced() || !st.path) return false;
            st.k = (st.k + Math.max(1, Math.round(dt * 60))) % st.path.length; st.bead.at(st.path[st.k]); return true;
          });
        },
        update(S) {
          st.zOf = zOf; st.sc = sc;
          const levelMax = ZS * CAP;
          st.surf.update((x, y) => zOf(x, y), (u, w, p) => S.cmap.seq(0.15 + 0.8 * (p[2] / levelMax)));
          const pts = orb.filter((_, i) => i % 3 === 0).map((q) => [q[1] * sc, q[2] * sc, zOf(q[1] * sc, q[2] * sc) + 0.03]);
          st.orbit.update(pts); st.path = pts;
          st.xLab.set([XM * 0.62, 0.1, zOf(XM * 0.62, 0.15) + 0.25]); st.yLab.set([0.1, XM * 0.62, zOf(0.15, XM * 0.62) + 0.25]);
          st.eq.at([xs * sc, ys * sc, zOf(xs * sc, ys * sc)]); st.eqLab.set([xs * sc + 0.15, ys * sc - 0.2, zOf(xs * sc, ys * sc) + 0.05]);
          const hz = zOf(v.x0 * sc, v.y0 * sc) + 0.02;
          st.hdl.at([v.x0 * sc, v.y0 * sc, hz]); st.hdl.setPlane([0, 0, 1], [0, 0, hz]);
          if (S.reduced()) st.bead.at(pts.at(-1)); else st.bead.at(pts[Math.min(st.k, pts.length - 1)]);
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const h = L.fig(st.v3, { x: [0, XMd], y: [0, XMd], equal: true, maxH: 380, xlabel: T(tx`prey \(x\)`, tx`被食者 \(x\)`), ylabel: T(tx`predators \(y\)`, tx`捕食者 \(y\)`) });
          h.raster((x, y) => Math.min(1, lvl(Math.max(0.02, x), Math.max(0.02, y)) / CAP), { cmap: 'seq', res: 4 });
          h.line(orb.filter((_, i) => i % 4 === 0).map((q) => [q[1], q[2]]), { c: 'c4', w: 2.4 });
          h.dot(xs, ys, { c: 'ink', r: 4 });
        },
      });
    },
  };

  /* ================= 2. SIR: R0, final size, herd immunity ================= */
  const I0 = 1e-4;
  function sirRun(R0, Dd, p) {
    const run = sir(R0, Dd, p, I0, 365, 0.05);
    let ip = 0, tp = 0, tEnd = 365;
    for (const q of run) if (q[2] > ip) { ip = q[2]; tp = q[0]; }
    for (const q of run) if (q[0] > tp && q[2] < 2e-5) { tEnd = q[0]; break; }
    return { run, ip, tp, Tend: clamp(Math.ceil((tEnd * 1.05) / 20) * 20, 60, 365) };
  }
  D['mbio-sir'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const R0 = v.R0, Dd = v.D, p = v.p, Reff = R0 * (1 - p);
      const { run, ip, tp, Tend } = sirRun(R0, Dd, p);
      const z = finalSize(R0, p), zSim = run.at(-1)[3] - p, pk = sirPeak(R0, 1 - p - I0, I0), pc = herd(R0);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Fractions susceptible \(S\), infectious \(I\) and removed \(R\) (vaccinated people start in \(R\)). Infections peak exactly when \(S\) falls to \(1/R_0\), and the epidemic burns out before everyone is infected.`, tx`感受性者 \(S\)、感染者 \(I\)、除去者 \(R\) の割合です（ワクチン接種者ははじめから \(R\) に入ります）。感染者は \(S\) が \(1/R_0\) まで下がったちょうどそのときに最大になり、全員が感染する前に流行は燃え尽きます。`));
      const f = L.fig(c1, { x: [0, Tend], y: [0, 1.08], aspect: 0.72, maxH: 320, xlabel: T('days', '日数'), ylabel: T('fraction of the population', '人口に対する割合') });
      if (R0 > 1) { f.hline(1 / R0, { c: 'muted', dash: '4 4' }); f.text(Tend * 0.99, 1 / R0, tx`\(S=1/R_0\)`, { small: true, anchor: 'end', dy: -6, layer: 'main' }); }
      if (p > 0) f.rect(0, 0, Tend, p, { c: 'c3', fill: true, fo: 0.08, nostroke: true, layer: 'under' });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Final size \(z\) against \(R_0\), with no vaccination and with the current coverage \(p\), and the herd-immunity threshold \(p_c=1-1/R_0\). Drag the gold point to change \(R_0\).`, tx`\(R_0\) に対する最終規模 \(z\)（ワクチンなしと、現在の接種率 \(p\) の場合）と、集団免疫の閾値 \(p_c=1-1/R_0\) です。金色の点をドラッグして \(R_0\) を変えてください。`));
      const g = L.fig(c2, { x: [0.5, 6], y: [0, 1.08], aspect: 0.72, maxH: 320, xlabel: tx`\(R_0\)`, ylabel: T('fraction', '割合') });
      g.line(L.sample(0.5, 6, 160, (r) => [r, finalSize(r, 0)]), { c: 'muted', w: 1.8 });
      g.line(L.sample(1, 6, 120, (r) => [r, herd(r)]), { c: 'c3', w: 2.2 });
      if (p > 0) { g.line(L.sample(0.5, 6, 200, (r) => [r, finalSize(r, p)]), { c: 'c2', w: 2.6 }); g.hline(p, { c: 'c3', dash: '4 4' }); }
      if (1 / (1 - p) < 6) g.vline(1 / (1 - p), { c: 'ink', dash: '3 4' });
      g.handle(R0, z, { c: 'hl', axis: 'x', bounds: [0.5, 6, 0, 1], label: T('final size', '最終規模'), onDrag: (x) => ctx.set('R0', Math.round(clamp(x, 0.5, 6) * 20) / 20) });
      L.legend(ctx.host, [{ c: 'c1', label: tx`\(S\)` }, { c: 'c2', label: T(tx`\(I\); final size with coverage \(p\)`, tx`\(I\)、接種率 \(p\) での最終規模`) }, { c: 'c3', label: T(tx`\(R\); herd-immunity threshold \(p_c\)`, tx`\(R\)、集団免疫の閾値 \(p_c\)`) }, { c: 'muted', label: T('final size, no vaccination', '最終規模（ワクチンなし）') }]);
      const sub = run.filter((q, i) => i % 4 === 0 && q[0] <= Tend);
      const DUR = 5;
      const draw = (u) => {
        f.clear('over');
        const tt = u * Tend, part = sub.filter((q) => q[0] <= tt);
        if (part.length < 2) return;
        f.line(part.map((q) => [q[0], q[1]]), { c: 'c1', w: 2.4, layer: 'over' });
        f.line(part.map((q) => [q[0], q[2]]), { c: 'c2', w: 2.6, layer: 'over' });
        f.line(part.map((q) => [q[0], q[3]]), { c: 'c3', w: 2.4, layer: 'over' });
        if (tt >= tp && R0 * (1 - p) > 1) f.dot(tp, ip, { c: 'hl', r: 5 });
      };
      ctx.state.anim = L.animator(ctx.host, (dt, t, lab) => { const u = Math.min(1, t / DUR); draw(u); lab.textContent = u < 1 ? T(`day ${Math.round(u * Tend)}`, `${Math.round(u * Tend)} 日目`) : ''; return t < DUR; }, { autoplay: false, once: true, duration: DUR, initialT: DUR });
      ctx.readout([
        { k: T(tx`effective reproduction number \(R_0(1-p)\)`, tx`実効再生産数 \(R_0(1-p)\)`), v: fmt(Reff, 3), tone: Reff > 1 ? 'warn' : 'good' },
        { k: T(tx`herd-immunity threshold \(p_c=1-1/R_0\)`, tx`集団免疫の閾値 \(p_c=1-1/R_0\)`), v: tx`\(${fmt(100 * pc, 3)}\%\)` },
        { k: T(tx`final size \(z\): equation, simulation`, tx`最終規模 \(z\)：方程式、シミュレーション`), v: tx`\(${fmt(z, 4)},\ ${fmt(Math.max(0, zSim), 4)}\)`, tone: 'key' },
        { k: T('peak prevalence: formula, simulation; day', '最大有病率：公式、シミュレーション、日'), v: Reff > 1 ? tx`\(${fmt(pk, 4)},\ ${fmt(ip, 4)};\ ${Math.round(tp)}\)` : tx`\(${fmt(I0, 2)}\)` },
      ], Reff > 1 ? T('Above the threshold the epidemic grows until enough people are immune, then overshoots: more are infected in total than the herd-immunity level alone requires.', '閾値を超えると、流行は十分な人が免疫をもつまで拡大し、その後も行き過ぎます。最終的な感染者の総数は、集団免疫に必要な水準を上回ります。')
        : T('Below the threshold each case causes fewer than one new case, and the outbreak dies out at once.', '閾値より下では、1 人の感染者が生む新たな感染者は 1 人未満で、流行はすぐに消えます。'));
    },
  };

  /* ================= 3. Turing patterns: reaction-diffusion and the unstable band ================= */
  D['mbio-turing'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const d = v.d, g = v.gam, bnd = band(d, g), km = kMax(d, g), dc = dCrit();
      const tau = km.rate > 0 ? clamp(10 / (km.rate / g), 50, 150) : 50;
      const sim = turing(d, g, v.seed, 64, { tau, dtg: 0.2, sub: 4 });
      const N = sim.N, patterned = sim.hi - sim.lo > 0.05;
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1);
      L.setText(cap1, T(tx`Activator \(u\) on the unit square (periodic edges), grown from a 1% random disturbance of the uniform state \(u_*=1\), \(v_*=0.9\). The bar is the predicted wavelength \(2\pi/k_{\max}\). Play replays the growth.`, tx`周期境界の単位正方形上の活性化因子 \(u\) です。一様状態 \(u_*=1\)、\(v_*=0.9\) に 1% のランダムなゆらぎを加えて成長させました。棒は予測される波長 \(2\pi/k_{\max}\) です。再生すると成長の様子を再現します。`));
      const f = L.fig(c1, { x: [0, 1], y: [0, 1], equal: true, axes: false, grid: false, maxH: 330 });
      const lo = sim.lo, span = Math.max(1e-9, sim.hi - sim.lo);
      const paint = (arr) => f.raster((x, y) => { const i = Math.min(N - 1, Math.floor(y * N)), j = Math.min(N - 1, Math.floor(x * N)); return patterned ? clamp((arr[i * N + j] - lo) / span, 0, 1) : 0.5; }, { cmap: 'warm', pixel: true, res: 4 });
      const wl = TAU / km.k;
      if (km.rate > 0 && wl < 0.9) { f.seg([0.05, 0.04], [0.05 + wl, 0.04], { c: 'ink', w: 4, layer: 'main' }); f.text(0.05 + wl / 2, 0.04, tx`\(2\pi/k_{\max}\)`, { small: true, dy: -9, layer: 'main' }); }
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Growth rate \(\sigma(k)\) of a disturbance with wavenumber \(k\), in units of \(\gamma\). Diffusion destabilizes a band of wavenumbers when \(d>d_c\); the bars are the power spectrum of the pattern on the left.`, tx`波数 \(k\) のゆらぎの成長率 \(\sigma(k)\) を \(\gamma\) を単位として表しています。\(d>d_c\) のとき、拡散はある帯域の波数を不安定にします。棒は左の模様のパワースペクトルです。`));
      const kTop = Math.max(bnd ? bnd[1] * 1.35 : 0, Math.sqrt(g) * 1.1), sTop = Math.max(0.08, (km.rate / g) * 1.25);
      const h = L.fig(c2, { x: [0, kTop], y: [-0.25, sTop], aspect: 0.8, maxH: 330, xlabel: T(tx`wavenumber \(k\)`, tx`波数 \(k\)`), ylabel: tx`\(\sigma/\gamma\)` });
      h.hline(0, { c: 'ink', w: 1 });
      if (bnd) h.rect(bnd[0], -0.25, bnd[1] - bnd[0], sTop + 0.25, { c: 'c3', fill: true, fo: 0.1, nostroke: true, layer: 'under' });
      if (patterned) {
        const P = sim.spec.P, pm = Math.max(...P.slice(1)), w = TAU * 0.35;
        P.forEach((q, r) => { if (r > 0 && TAU * r < kTop) h.rect(TAU * r - w / 2, 0, w, (q / pm) * sTop * 0.6, { c: 'c3', fill: true, fo: 0.55, nostroke: true }); });
        h.vline(TAU * sim.spec.peak, { c: 'c3', dash: '4 3' });
      }
      { let run = []; const flush = () => { if (run.length > 1) h.line(run, { c: 'c1', w: 2.6 }); run = []; };
        for (const [k, s2] of L.sample(0, kTop, 400, (k) => [k, growth(k, d, g) / g])) { if (s2 >= -0.25) run.push([k, s2]); else { if (run.length) run.push([k, -0.25]); flush(); } }
        flush(); }
      if (km.rate > 0) h.dot(km.k, km.rate / g, { c: 'hl', r: 5 });
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`growth rate \(\sigma(k)/\gamma\)`, tx`成長率 \(\sigma(k)/\gamma\)`) }, { c: 'c3', kind: 'fill', label: T('unstable band; spectrum of the pattern', '不安定な帯域、模様のスペクトル') }, { c: 'hl', kind: 'dot', label: T(tx`fastest-growing \(k_{\max}\)`, tx`最も速く成長する \(k_{\max}\)`) }]);
      const DUR = 4, snaps = sim.snaps;
      ctx.state.anim = L.animator(ctx.host, (dt, t, lab) => {
        const u = Math.min(1, t / DUR), s = snaps[Math.min(snaps.length - 1, Math.round(u * (snaps.length - 1)))];
        paint(s.u); lab.textContent = u < 1 ? T(`reaction time ${Math.round(s.tau)}`, `反応時間 ${Math.round(s.tau)}`) : ''; return t < DUR;
      }, { autoplay: false, once: true, duration: DUR, initialT: DUR });
      ctx.readout([
        { k: T(tx`diffusion ratio \(d\) and threshold \(d_c\)`, tx`拡散係数の比 \(d\) と閾値 \(d_c\)`), v: tx`\(${fmt(d, 3)},\ ${fmt(dc, 4)}\)`, tone: d > dc ? 'good' : 'warn' },
        { k: T(tx`unstable band \(k_1<k<k_2\)`, tx`不安定な帯域 \(k_1<k<k_2\)`), v: bnd ? tx`\(${fmt(bnd[0], 3)}<k<${fmt(bnd[1], 3)}\)` : T('none', 'なし') },
        { k: T(tx`wavelength: predicted \(2\pi/k_{\max}\), measured`, tx`波長：予測 \(2\pi/k_{\max}\)、実測`), v: patterned ? tx`\(${fmt(wl, 3)},\ ${fmt(1 / sim.spec.peak, 3)}\)` : tx`\(${km.rate > 0 ? fmt(wl, 3) : tx`\cdots`}\)`, tone: 'key' },
        { k: T(tx`range of \(u\)`, tx`\(u\) の範囲`), v: tx`\([${fmt(sim.lo, 3)},\ ${fmt(sim.hi, 3)}]\)` },
      ], d > dc ? T('The spacing of the spots is set by the band of unstable wavenumbers, not by the size of the square or the starting noise: change the seed and the spots move, but their spacing stays.', '斑点の間隔を決めるのは不安定な波数の帯域で、正方形の大きさや最初のゆらぎではありません。シードを変えると斑点の位置は変わりますが、間隔は変わりません。')
        : T('Below the threshold diffusion only smooths: every disturbance decays and the tissue stays uniform.', '閾値より下では拡散はならすだけで、どのゆらぎも減衰し、組織は一様なままです。'));
    },
  };
})();
