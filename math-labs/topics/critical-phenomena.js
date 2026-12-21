'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  // L.fmt, with a power of ten written as TeX so that it can sit inside \( ... \)
  const SUPS = '⁻⁰¹²³⁴⁵⁶⁷⁸⁹';
  const fmt = (x, d = 3) => L.fmt(x, d).replace(/×10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/, (_, e) => '\\times10^{' + [...e].map((c) => (c === '⁻' ? '-' : String(SUPS.indexOf(c) - 1))).join('') + '}');

  /* ---------------- models (no DOM) ----------------
   * Landau: mode 0, f = t m^2/2 + m^4/4 - h m; mode 1, f = t m^2/2 - m^4/4 + m^6/6 - h m (a = |b| = c = 1).
   * Ising on an L x L periodic square lattice, J = kB = 1; Wolff single-cluster updates with p_add = 1 - exp(-2/T).
   * Onsager-Yang M(T) = (1 - sinh(2/T)^-4)^(1/8) below Tc = 2/ln(1 + sqrt 2). Finite-size scaling at Tc:
   * <|m|> ~ L^(-beta/nu), chi = L^2 <m^2>/T ~ L^(gamma/nu). Block spins: 3 x 3 majority. Migdal-Kadanoff (b = 2):
   * K' = ln cosh(4K)/2; one-dimensional decimation K' = ln cosh(2K)/2.
   */
  const TC = 2 / Math.log(1 + Math.SQRT2);
  const f = (m, t, h = 0, mode = 0) => (mode ? 0.5 * t * m * m - 0.25 * m ** 4 + m ** 6 / 6 : 0.5 * t * m * m + 0.25 * m ** 4) - h * m;
  const f1 = (m, t, h = 0, mode = 0) => (mode ? t * m - m ** 3 + m ** 5 : t * m + m ** 3) - h;
  const f2 = (m, t, h = 0, mode = 0) => (mode ? t - 3 * m * m + 5 * m ** 4 : t + 3 * m * m);
  function minima(t, h = 0, mode = 0) {
    const out = [], N = 800, a = -2.2, b = 2.2, step = (b - a) / N;
    let prev = f(a, t, h, mode), cur = f(a + step, t, h, mode);
    for (let i = 1; i < N; i++) {
      const next = f(a + (i + 1) * step, t, h, mode);
      if (cur <= prev && cur < next) {
        let m = a + i * step;
        for (let k = 0; k < 40; k++) { const d2 = f2(m, t, h, mode); if (d2 <= 0) break; const dm = f1(m, t, h, mode) / d2; m -= dm; if (Math.abs(dm) < 1e-14) break; }
        out.push({ m, f: f(m, t, h, mode), curv: f2(m, t, h, mode) });
      }
      prev = cur; cur = next;
    }
    let gi = 0; out.forEach((q, i) => { if (q.f < out[gi].f - 1e-12 || (Math.abs(q.f - out[gi].f) <= 1e-12 && q.m > out[gi].m)) gi = i; });
    out.forEach((q, i) => (q.global = i === gi));
    return out;
  }
  const eq = (t, h = 0, mode = 0) => minima(t, h, mode).find((q) => q.global);
  const onsager = (Tk) => (Tk >= TC ? 0 : Math.pow(1 - Math.pow(Math.sinh(2 / Tk), -4), 0.125));

  function rng(seed) {
    let s = (seed * 2654435761) >>> 0;
    return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  // one Wolff cluster flip; returns the cluster size times the old spin, so the magnetization changes by -2 times it
  function wolff(S, Ln, p, R, stack) {
    const N = Ln * Ln, i0 = Math.floor(R() * N), s0 = S[i0];
    let top = 0, n = 0; stack[top++] = i0; S[i0] = -s0; n = 1;
    while (top) {
      const i = stack[--top], x = i % Ln, y = (i - x) / Ln;
      const nb = [y * Ln + ((x + 1) % Ln), y * Ln + ((x + Ln - 1) % Ln), ((y + 1) % Ln) * Ln + x, ((y + Ln - 1) % Ln) * Ln + x];
      for (let k = 0; k < 4; k++) { const j = nb[k]; if (S[j] === s0 && R() < p) { S[j] = -s0; stack[top++] = j; n++; } }
    }
    return s0 * n;
  }
  const magn = (S) => { let s = 0; for (let i = 0; i < S.length; i++) s += S[i]; return s / S.length; };
  // a lattice equilibrated at temperature Tk by Wolff updates flipping `sweeps` lattices' worth of spins
  function lattice(Ln, Tk, seed, sweeps = 30) {
    const R = rng(seed), S = new Int8Array(Ln * Ln), p = 1 - Math.exp(-2 / Tk), stack = new Int32Array(Ln * Ln);
    for (let i = 0; i < S.length; i++) S[i] = Tk < TC ? 1 : R() < 0.5 ? 1 : -1;
    let done = 0; while (done < sweeps * S.length) done += Math.abs(wolff(S, Ln, p, R, stack));
    let sum = 0; for (let i = 0; i < S.length; i++) sum += S[i];
    return { S, Ln, Tk, p, R, stack, sum };
  }
  // run more updates on a lattice, measuring |m| and m^2 after each cluster flip
  function measure(lat, sweeps) {
    let done = 0, n = 0, ma = 0, m2 = 0; const N = lat.S.length;
    while (done < sweeps * N) { const c = wolff(lat.S, lat.Ln, lat.p, lat.R, lat.stack); done += Math.abs(c); lat.sum -= 2 * c; const m = lat.sum / N; ma += Math.abs(m); m2 += m * m; n++; }
    return { mabs: ma / n, m2: m2 / n, steps: n };
  }
  const LS = [8, 12, 16, 24, 32, 48, 64];
  function linfit(X, Y) { const n = X.length, mx = X.reduce((a, b) => a + b) / n, my = Y.reduce((a, b) => a + b) / n; let sxy = 0, sxx = 0; for (let i = 0; i < n; i++) { sxy += (X[i] - mx) * (Y[i] - my); sxx += (X[i] - mx) ** 2; } const k = sxy / sxx; return { k, c: my - k * mx }; }
  function fss(seed, sweeps = 300) {
    const rows = LS.map((Ln, i) => { const lat = lattice(Ln, TC, seed * 31 + i, 15); const q = measure(lat, sweeps); return { L: Ln, mabs: q.mabs, chi: (Ln * Ln * q.m2) / TC }; });
    const lx = rows.map((r) => Math.log(r.L)), fm = linfit(lx, rows.map((r) => Math.log(r.mabs))), fc = linfit(lx, rows.map((r) => Math.log(r.chi)));
    return { rows, betaNu: -fm.k, gammaNu: fc.k, fm, fc };
  }
  function block(S, Ln, b = 3) {
    const n = Ln / b, B = new Int8Array(n * n);
    for (let Y = 0; Y < n; Y++) for (let X = 0; X < n; X++) { let s = 0; for (let j = 0; j < b; j++) for (let i = 0; i < b; i++) s += S[(Y * b + j) * Ln + X * b + i]; B[Y * n + X] = s > 0 ? 1 : -1; }
    return B;
  }
  function nnCorr(S, Ln) { let s = 0; for (let y = 0; y < Ln; y++) for (let x = 0; x < Ln; x++) { const v = S[y * Ln + x]; s += v * S[y * Ln + ((x + 1) % Ln)] + v * S[((y + 1) % Ln) * Ln + x]; } return s / (2 * Ln * Ln); }
  function flow(Tk, seed) {
    const lat = lattice(243, Tk, seed, 25), levels = [{ S: lat.S, Ln: 243 }];
    for (let k = 0; k < 3; k++) { const q = levels[k]; levels.push({ S: block(q.S, q.Ln), Ln: q.Ln / 3 }); }
    return levels.map((q) => ({ ...q, G: nnCorr(q.S, q.Ln), m: Math.abs(magn(q.S)) }));
  }
  const mk = (K) => 0.5 * Math.log(Math.cosh(4 * K)), mk1 = (K) => 0.5 * Math.log(Math.cosh(2 * K));
  function mkFixed() { let a = 0.1, b = 1; for (let i = 0; i < 80; i++) { const c = (a + b) / 2; if (mk(c) - c > 0) b = c; else a = c; } const K = (a + b) / 2, lam = 2 * Math.tanh(4 * K); return { K, lam, nu: Math.log(2) / Math.log(lam) }; }
  const M = { TC, f, f1, f2, minima, eq, onsager, rng, wolff, magn, lattice, measure, LS, linfit, fss, block, nnCorr, flow, mk, mk1, mkFixed };
  (window.LabModels = window.LabModels || {})['critical-phenomena'] = M;

  /* ================= 1. the Landau free energy surface (3D) ================= */
  const MX = 1.5, SX = 1.4, SY = 1.6, SZ = 0.55, ZMIN = -0.6, ZMAX = 1.6;
  const P3 = (m, t, z) => [m * SX, t * SY, clamp(z * SZ, ZMIN, ZMAX)];
  // a curve clipped to the plot's y range: split into runs inside it
  function clipRuns(pts, y0, y1) { const runs = []; let cur = []; for (const p of pts) { if (p[1] >= y0 && p[1] <= y1) cur.push(p); else { if (cur.length > 1) runs.push(cur); cur = []; } } if (cur.length > 1) runs.push(cur); return runs; }
  function landauPanels(st, v) {
    const mode = Math.round(v.mode), t = v.t, h = v.h, mins = minima(t, h, mode);
    st.g2.replaceChildren(); st.g3.replaceChildren();
    const fs = L.sample(-MX, MX, 301, (m) => [m, f(m, t, h, mode)]), fmin = Math.min(...fs.map((p) => p[1])), y0 = fmin - 0.08, y1 = y0 + 1.0;
    const g = L.fig(st.g2, { x: [-MX, MX], y: [y0, y1], aspect: 0.6, maxH: 230, xlabel: tx`\(m\)`, ylabel: tx`\(f(m)\)` });
    g.hline(0, { c: 'muted', w: 1 });
    clipRuns(fs, y0, y1).forEach((r) => g.line(r, { c: 'c1', w: 2.6 }));
    for (const q of mins) g.dot(q.m, q.f, q.global ? { c: 'hl', r: 6 } : { c: 'c3', r: 5, hollow: true });
    const tt = Array.from({ length: 401 }, (_, i) => -1 + i / 200), track = tt.map((x) => [x, eq(x, h, mode).m]);
    const runs = []; let cur = [track[0]]; for (let i = 1; i < track.length; i++) { if (Math.abs(track[i][1] - track[i - 1][1]) > 0.08) { runs.push(cur); cur = []; } cur.push(track[i]); } runs.push(cur);
    const o = L.fig(st.g3, { x: [-1, 1], y: [-1.45, 1.45], aspect: 0.55, maxH: 220, xlabel: tx`\(t\)`, ylabel: tx`\(m_{\rm eq}\)` });
    o.hline(0, { c: 'muted', w: 1 }); o.vline(0, { c: 'muted', w: 1, dash: '3 4' });
    if (mode === 1 && Math.abs(h) < 1e-9) { o.vline(3 / 16, { c: 'c2', w: 1.2, dash: '4 4' }); o.text(3 / 16, -1.25, tx`\(t_1=\tfrac{3}{16}\)`, { small: true, anchor: 'start', dx: 4, layer: 'main' }); }
    for (const r of runs) { o.line(r, { c: 'c1', w: 2.4 }); if (Math.abs(h) < 1e-9) o.line(r.map(([x, y]) => [x, -y]), { c: 'c1', w: 2.4 }); }
    for (let i = 0; i <= 80; i++) { const x = -1 + i / 40; for (const q of minima(x, h, mode)) if (!q.global && !(Math.abs(h) < 1e-9 && Math.abs(q.f - eq(x, h, mode).f) < 1e-9)) o.dot(x, q.m, { c: 'c3', r: 1.6 }); }
    const E = mins.find((q) => q.global); o.dot(t, E.m, { c: 'hl', r: 6 });
    if (Math.abs(h) < 1e-9 && Math.abs(E.m) > 1e-6) o.dot(t, -E.m, { c: 'hl', r: 6, hollow: true });
    return { mins, E };
  }
  D['cp-landau'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.v = v;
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
      const mode = Math.round(v.mode);
      L.setText(st.cap1, T(tx`The free energy \(f(m,t)\) as a surface over the order parameter \(m\) (across) and the reduced temperature \(t\) (into the picture), colored by height. Gold beads trace the equilibrium state at each temperature, teal ones metastable minima; the dark curve is the slice at the present \(t\). Drag the gold knob on the rail to change \(t\).`, tx`自由エネルギー \(f(m,t)\) を、秩序変数 \(m\)（横方向）と換算温度 \(t\)（奥行き方向）の上の曲面として描き、高さで色分けしています。金色の粒は各温度での平衡状態、青緑の粒は準安定な極小をたどります。濃い曲線は、いまの \(t\) での切り口です。レールの上の金色のつまみをドラッグすると \(t\) が変わります。`));
      L.setText(st.cap2, T(tx`The slice \(f(m)\) at the present temperature: the gold dot is the global minimum, hollow dots are other local minima.`, tx`いまの温度での切り口 \(f(m)\) です。金色の点が全体の最小、白抜きの点がほかの極小です。`));
      L.setText(st.cap3, mode ? T(tx`The equilibrium order parameter against \(t\): it jumps at \(t_1=\tfrac3{16}\). Faint dots are metastable minima, which make hysteresis possible.`, tx`平衡での秩序変数を \(t\) に対して描いています。\(t_1=\tfrac3{16}\) で跳びます。薄い点は準安定な極小で、これが履歴を可能にします。`) : T(tx`The equilibrium order parameter against \(t\): a pitchfork, \(m_{\rm eq}=\pm\sqrt{-t}\) below \(T_c\) in zero field, smoothed into a single branch by a field.`, tx`平衡での秩序変数を \(t\) に対して描いています。外場がなければ \(T_c\) より下で \(m_{\rm eq}=\pm\sqrt{-t}\) となる熊手形の分岐で、外場があると 1 本の枝になめらかにつながります。`));
      const R = landauPanels(st, v), E = R.E;
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c1', label: T(tx`\(f(m)\) and \(m_{\rm eq}(t)\)`, tx`\(f(m)\) と \(m_{\rm eq}(t)\)`) }, { c: 'hl', label: T('equilibrium state', '平衡状態'), kind: 'dot' }, { c: 'c3', label: T('metastable minimum', '準安定な極小'), kind: 'dot' }]);
      const chi = 1 / E.curv;
      const note = mode === 0 && Math.abs(v.h) < 1e-9
        ? (v.t < 0 ? T(tx`Below \(T_c\): \(m_0/\sqrt{-t}=${fmt(Math.abs(E.m) / Math.sqrt(-v.t), 4)}\) and \(\chi\cdot2|t|=${fmt(chi * 2 * Math.abs(v.t), 4)}\), so \(\beta=\tfrac12\) and \(\gamma=1\) with the amplitude ratio 2.`, tx`\(T_c\) より下です。\(m_0/\sqrt{-t}=${fmt(Math.abs(E.m) / Math.sqrt(-v.t), 4)}\)、\(\chi\cdot2|t|=${fmt(chi * 2 * Math.abs(v.t), 4)}\) なので、\(\beta=\tfrac12\)、\(\gamma=1\) で、振幅の比は 2 です。`)
          : v.t > 0 ? T(tx`Above \(T_c\): one minimum at \(m=0\), with \(\chi=1/t\).`, tx`\(T_c\) より上です。極小は \(m=0\) の 1 つで、\(\chi=1/t\) です。`) : T(tx`At \(T_c\) the curvature vanishes: \(f\approx m^4/4\) and \(\chi\) is infinite.`, tx`\(T_c\) では曲率が 0 になります。\(f\approx m^4/4\) で、\(\chi\) は無限大です。`))
        : mode === 1 ? T(tx`First order: the ordered minima exist for \(t<\tfrac14\), win below \(t_1=\tfrac3{16}\), and \(m=0\) stays locally stable down to \(t=0\).`, tx`1 次転移です。秩序のある極小は \(t<\tfrac14\) で存在し、\(t_1=\tfrac3{16}\) より下で勝ち、\(m=0\) は \(t=0\) まで局所的に安定なままです。`)
          : T(tx`In a field there is no transition: the minimum moves smoothly and \(\chi\) stays finite.`, tx`外場があると転移は起こりません。極小はなめらかに動き、\(\chi\) は有限のままです。`);
      ctx.readout([
        { k: T(tx`equilibrium \(m_0\)`, tx`平衡の \(m_0\)`), v: tx`\(${fmt(E.m, 4)}\)`, tone: 'key' },
        { k: tx`\(f(m_0)\)`, v: tx`\(${fmt(E.f, 4)}\)` },
        { k: T(tx`susceptibility \(\chi=1/f''(m_0)\)`, tx`感受率 \(\chi=1/f''(m_0)\)`), v: Number.isFinite(chi) && chi < 1e6 ? tx`\(${fmt(chi, 4)}\)` : tx`\(\infty\)` },
        { k: T('minima at this temperature', 'この温度での極小の数'), v: String(R.mins.length) },
      ], note);
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.95 : 0.78, maxH: 500, camera: [4.4, -5.6, 3.9], target: [0.2, 0.1, 0.1], fov: 34,
        label: T('3D surface of the Landau free energy over the order parameter and the temperature. Drag the gold knob to move the temperature slice.', '秩序変数と温度の上のランダウ自由エネルギーの 3D 曲面です。金色のつまみをドラッグすると温度の切り口が動きます。'),
        init(S) {
          st.flat = false;
          const fz = (u, w) => { const vv = st.v; return P3(u, w, f(u, w, vv.h, Math.round(vv.mode))); };
          const col = (u, w, p) => S.cmap.seq(clamp((p[2] - ZMIN) / (ZMAX - ZMIN), 0, 1) ** 0.7);
          st.surf = S.surface(fz, { u: [-MX, MX], v: [-1, 1], nu: 120, nv: 90, colour: col, rough: 0.45, opacity: 0.92, wire: true, wireEvery: 10 });
          st.fz = fz; st.col = col;
          st.track = S.points([], { c: 'hl', r: 0.03, max: 500, colours: [] });
          st.slice = S.tube([[0, 0, 0], [0.1, 0, 0]], { c: 'ink', r: 0.016 });
          st.minDots = S.points([], { c: 'hl', r: 0.06, max: 4 });
          S.lines([[[-MX * SX, -SY, ZMIN], [MX * SX, -SY, ZMIN]], [[MX * SX + 0.35, -SY, ZMIN], [MX * SX + 0.35, SY, ZMIN]]], { c: 'muted', opacity: 0.8 });
          S.label(tx`\(m\)`, [MX * SX, -SY - 0.15, ZMIN], { small: true });
          S.label(tx`\(t\)`, [MX * SX + 0.45, SY, ZMIN], { small: true });
          S.label(tx`\(T_c\)`, [MX * SX + 0.45, 0, ZMIN], { small: true, c: 'muted' });
          S.lines([[[MX * SX + 0.25, 0, ZMIN], [MX * SX + 0.45, 0, ZMIN]]], { c: 'ink', opacity: 0.8 });
          st.h = S.handle([MX * SX + 0.35, v.t * SY, ZMIN], { c: 'hl', r: 0.08, plane: [[0, 0, 1], [0, 0, ZMIN]], label: tx`\(t\)`, onDrag: (p) => { const t = clamp(Math.round((p.y / SY) * 100) / 100, -1, 1); ctx.set('t', t); return [MX * SX + 0.35, t * SY, ZMIN]; } });
          S.settle?.(3000);
        },
        update(S) {
          const vv = st.v, mode2 = Math.round(vv.mode);
          st.surf.update(st.fz);
          const pts = [], cols = [], gold = S.colour('hl'), teal = S.colour('c3');
          for (let i = 0; i <= 160; i++) { const t = -1 + i / 80; for (const q of minima(t, vv.h, mode2)) { pts.push(P3(q.m, t, q.f + 0.02)); cols.push(q.global || (Math.abs(vv.h) < 1e-9 && Math.abs(q.f - eq(t, vv.h, mode2).f) < 1e-9) ? gold : teal); } }
          st.track.update(pts.slice(0, 500), cols.slice(0, 500));
          st.slice.update(L.sample(-MX, MX, 160, (m) => P3(m, vv.t, f(m, vv.t, vv.h, mode2) + 0.01)));
          st.minDots.update(minima(vv.t, vv.h, mode2).map((q) => P3(q.m, vv.t, q.f + 0.03)));
          st.h.at([MX * SX + 0.35, vv.t * SY, ZMIN]);
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const g = L.fig(st.v3, { x: [-MX, MX], y: [-1, 1], aspect: 0.75, maxH: 380, xlabel: tx`\(m\)`, ylabel: tx`\(t\)` });
          const vv = v, mode2 = Math.round(vv.mode);
          g.raster((m, t) => clamp((f(m, t, vv.h, mode2) - ZMIN / SZ) / ((ZMAX - ZMIN) / SZ), 0, 1), { cmap: 'seq', res: 4 });
          for (let i = 0; i <= 80; i++) { const t = -1 + i / 40; const e0 = eq(t, vv.h, mode2); for (const q of minima(t, vv.h, mode2)) g.dot(q.m, t, { c: Math.abs(q.f - e0.f) < 1e-9 ? 'hl' : 'c3', r: 2.2 }); }
          g.hline(vv.t, { c: 'ink', w: 1.6 });
          g.handle(MX * 0.92, vv.t, { c: 'hl', axis: 'y', bounds: [MX * 0.92, MX * 0.92, -1, 1], onDrag: (x, y) => ctx.set('t', clamp(Math.round(y * 100) / 100, -1, 1)) });
        },
      });
    },
  };

  /* ================= 2. critical exponents by finite-size scaling ================= */
  function drawSpins(host, S, Ln, maxH = 340) {
    host.replaceChildren();
    const g = L.fig(host, { x: [0, Ln], y: [0, Ln], equal: true, axes: false, grid: false, maxH });
    g.raster((x, y) => -S[Math.min(Ln - 1, Math.floor(y)) * Ln + Math.min(Ln - 1, Math.floor(x))] * 0.78, { cmap: 'div', pixel: true, res: 1 });
    return g;
  }
  const FSS_CACHE = {};
  D['cp-exponents'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const seed = Math.round(v.seed), Tk = v.T;
      const F = FSS_CACHE[seed] || (FSS_CACHE[seed] = fss(seed));
      const key = `${Tk}|${seed}`;
      if (st.key !== key) { st.key = key; st.lat = lattice(128, Tk, seed, 30); st.meas = measure(st.lat, 8); }
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1);
      L.setText(cap1, T(tx`A \(128\times128\) Ising lattice at \(k_BT/J=${fmt(Tk, 3)}\) (\(T_c=2.269\)), up spins blue and down spins red, after Wolff cluster updates. Play keeps flipping clusters.`, tx`\(k_BT/J=${fmt(Tk, 3)}\)（\(T_c=2.269\)）での \(128\times128\) のイジング格子で、ウォルフのクラスター更新のあとの状態です。上向きのスピンが青、下向きが赤です。再生するとクラスターの反転が続きます。`));
      const latHost = L.h('div', '', c1);
      drawSpins(latHost, st.lat.S, 128);
      const capM = L.h('p', 'lab-cap', c1);
      L.setText(capM, T(tx`Onsager and Yang's spontaneous magnetization \(M(T)\) (blue) and this lattice's \(\langle|m|\rangle\) at the present temperature (gold). Above \(T_c\) a finite lattice keeps a small residual.`, tx`オンサーガーとヤンの自発磁化 \(M(T)\)（青）と、いまの温度でのこの格子の \(\langle|m|\rangle\)（金色）です。\(T_c\) より上でも、有限の格子には小さな残りがあります。`));
      const gm = L.fig(c1, { x: [1.5, 3.5], y: [0, 1.05], aspect: 0.45, maxH: 190, xlabel: tx`\(k_BT/J\)`, ylabel: tx`\(M\)` });
      gm.line(L.sample(1.5, 3.5, 400, (x) => [x, onsager(x)]), { c: 'c1', w: 2.4 });
      gm.vline(TC, { c: 'muted', w: 1, dash: '4 4' }); gm.text(TC, 0.95, tx`\(T_c\)`, { small: true, dx: 5, anchor: 'start', layer: 'main' });
      gm.dot(Tk, st.meas.mabs, { c: 'hl', r: 6 });
      const lx = F.rows.map((r) => Math.log10(r.L)), xr = [Math.log10(6.5), Math.log10(80)];
      const cap2 = L.h('p', 'lab-cap', c2);
      L.setText(cap2, T(tx`At \(T_c\), \(\langle|m|\rangle\) against the box size \(L\) on log scales. The slope of the fit (teal) is \(-\beta/\nu\); the dashed line has Onsager's slope \(-\tfrac18\), the dotted one the mean-field \(-\tfrac12\).`, tx`\(T_c\) での \(\langle|m|\rangle\) を箱の大きさ \(L\) に対して両対数で描いています。当てはめ（青緑）の傾きが \(-\beta/\nu\) です。破線はオンサーガーの傾き \(-\tfrac18\)、点線は平均場の \(-\tfrac12\) です。`));
      const lm = F.rows.map((r) => Math.log10(r.mabs)), my = (lm[0] + lm[lm.length - 1]) / 2, mx = (lx[0] + lx[lx.length - 1]) / 2;
      const ticksL = [8, 16, 32, 64].map((n) => [Math.log10(n), String(n)]);
      const g1 = L.fig(c2, { x: xr, y: [my - 0.32, my + 0.22], aspect: 0.5, maxH: 200, xlabel: tx`\(L\)`, ylabel: tx`\(\log_{10}\langle|m|\rangle\)`, ticksX: ticksL });
      g1.line(xr.map((x) => [x, my - 0.5 * (x - mx)]), { c: 'muted', w: 1.2, dash: '2 3' });
      g1.line(xr.map((x) => [x, my - 0.125 * (x - mx)]), { c: 'c2', w: 1.4, dash: '6 4' });
      g1.line(xr.map((x) => [x, (F.fm.c + F.fm.k * x * Math.LN10) / Math.LN10]), { c: 'c3', w: 2 });
      F.rows.forEach((r, i) => g1.dot(lx[i], lm[i], { c: 'c1', r: 4.5 }));
      const cap3 = L.h('p', 'lab-cap', c2);
      L.setText(cap3, T(tx`The susceptibility \(\chi=L^2\langle m^2\rangle/T\) at \(T_c\): the slope is \(\gamma/\nu\), against Onsager's \(\tfrac74\) (dashed) and mean field's \(2\) (dotted).`, tx`\(T_c\) での感受率 \(\chi=L^2\langle m^2\rangle/T\) です。傾きが \(\gamma/\nu\) で、オンサーガーの \(\tfrac74\)（破線）と平均場の \(2\)（点線）と比べます。`));
      const lc = F.rows.map((r) => Math.log10(r.chi)), cy = (lc[0] + lc[lc.length - 1]) / 2;
      const g2 = L.fig(c2, { x: xr, y: [cy - 1.25, cy + 1.25], aspect: 0.5, maxH: 200, xlabel: tx`\(L\)`, ylabel: tx`\(\log_{10}\chi\)`, ticksX: ticksL });
      g2.line(xr.map((x) => [x, cy + 2 * (x - mx)]), { c: 'muted', w: 1.2, dash: '2 3' });
      g2.line(xr.map((x) => [x, cy + 1.75 * (x - mx)]), { c: 'c2', w: 1.4, dash: '6 4' });
      g2.line(xr.map((x) => [x, (F.fc.c + F.fc.k * x * Math.LN10) / Math.LN10]), { c: 'c3', w: 2 });
      F.rows.forEach((r, i) => g2.dot(lx[i], lc[i], { c: 'c1', r: 4.5 }));
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`simulation at \(T_c\)`, tx`\(T_c\) でのシミュレーション`), kind: 'dot' }, { c: 'c3', label: T('least-squares fit', '最小二乗の当てはめ') }, { c: 'c2', label: T('exact two-dimensional slope', '2 次元の厳密な傾き'), dash: true }, { c: 'muted', label: T('mean field', '平均場'), dash: '2 3' }]);
      const M0 = onsager(Tk);
      ctx.readout([
        { k: T(tx`fitted \(\beta/\nu\)`, tx`当てはめた \(\beta/\nu\)`), v: tx`\(${fmt(F.betaNu, 3)}\)`, tone: 'key' },
        { k: T(tx`fitted \(\gamma/\nu\)`, tx`当てはめた \(\gamma/\nu\)`), v: tx`\(${fmt(F.gammaNu, 3)}\)`, tone: 'key' },
        { k: T(tx`exact \(\beta/\nu,\ \gamma/\nu\)`, tx`厳密な \(\beta/\nu,\ \gamma/\nu\)`), v: tx`\(0.125,\ 1.75\)` },
        { k: T(tx`lattice \(\langle|m|\rangle\) at \(T\)`, tx`\(T\) での格子の \(\langle|m|\rangle\)`), v: tx`\(${fmt(st.meas.mabs, 3)}\)` },
        { k: T(tx`Onsager \(M(T)\)`, tx`オンサーガーの \(M(T)\)`), v: tx`\(${fmt(M0, 3)}\)` },
      ], Tk < TC - 0.05
        ? T(tx`Below \(T_c\) the finite lattice agrees with Onsager's spontaneous magnetization; the remaining difference is the finite size and the sampling.`, tx`\(T_c\) より下では、有限の格子はオンサーガーの自発磁化と一致します。残る差は有限の大きさと標本のばらつきによるものです。`)
        : Tk > TC + 0.05 ? T(tx`Above \(T_c\) the infinite system has \(M=0\); a finite box keeps a small \(\langle|m|\rangle\sim L^{-1}\) from uncorrelated domains.`, tx`\(T_c\) より上では無限の系は \(M=0\) です。有限の箱では、無相関な領域から \(L^{-1}\) 程度の小さな \(\langle|m|\rangle\) が残ります。`)
          : T(tx`Near \(T_c\) the clusters are fractal, with dimension \(\tfrac{15}{8}\): domains of every size nest inside each other.`, tx`\(T_c\) の近くではクラスターはフラクタルで、次元は \(\tfrac{15}{8}\) です。あらゆる大きさの領域が入れ子になっています。`));
      const DUR = 10;
      st.anim = L.animator(ctx.host, (dt, t) => {
        if (t >= DUR) return false;
        let done = 0; const N = st.lat.S.length; while (done < 0.25 * N) { const c = wolff(st.lat.S, 128, st.lat.p, st.lat.R, st.lat.stack); done += Math.abs(c); st.lat.sum -= 2 * c; }
        drawSpins(latHost, st.lat.S, 128); return true;
      }, { autoplay: false, once: true, initialT: DUR, duration: DUR, playLabel: T('Flip clusters', 'クラスターを反転') });
    },
  };

  /* ================= 3. block spins and the RG flow ================= */
  const FLOW_REF = {};
  const REF_T = [[2.0, 'c1'], [TC, 'c3'], [2.6, 'c2']];
  D['cp-block-spin'] = {
    render(ctx, v) {
      const st = ctx.state, seed = Math.round(v.seed), Tk = v.T, key = `${Tk}|${seed}`;
      if (st.key !== key) { st.key = key; st.flow = flow(Tk, seed); }
      const refs = FLOW_REF[seed] || (FLOW_REF[seed] = REF_T.map(([t]) => flow(t, seed + 100)));
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1);
      L.setText(cap1, T(tx`A \(243\times243\) configuration at \(k_BT/J=${fmt(Tk, 3)}\) and three rounds of \(3\times3\) majority blocking, down to \(9\times9\). Each panel is drawn at the same size, so a block spin of the next panel covers nine of the previous one.`, tx`\(k_BT/J=${fmt(Tk, 3)}\) での \(243\times243\) の配置と、\(3\times3\) の多数決によるブロック化を 3 回行って \(9\times9\) まで縮めたものです。どのパネルも同じ大きさで描いているので、次のパネルの 1 つのブロックスピンは前のパネルの 9 個を覆います。`));
      for (let r = 0; r < 2; r++) {
        const rr = L.h('div', 'lab-row', c1);
        for (let k = 2 * r; k < 2 * r + 2; k++) {
          const col = L.h('div', 'lab-col', rr), q = st.flow[k];
          const cp = L.h('p', 'lab-cap', col); L.setText(cp, T(tx`\(${q.Ln}\times${q.Ln}\), \(\langle s s'\rangle=${fmt(q.G, 3)}\)`, tx`\(${q.Ln}\times${q.Ln}\)、\(\langle s s'\rangle=${fmt(q.G, 3)}\)`));
          drawSpins(L.h('div', '', col), q.S, q.Ln, 230);
        }
      }
      const cap2 = L.h('p', 'lab-cap', c2);
      L.setText(cap2, T(tx`Correlation of neighboring block spins at each blocking step. Below \(T_c\) it climbs to 1 (perfect order), above it falls to 0 (no correlation), and at \(T_c\) it holds: the critical fixed point. Gold is the present temperature.`, tx`各ブロック化の段階での、隣り合うブロックスピンの相関です。\(T_c\) より下では 1（完全な秩序）へ上がり、上では 0（無相関）へ下がり、\(T_c\) では一定に保たれます。これが臨界固定点です。金色がいまの温度です。`));
      const g = L.fig(c2, { x: [-0.2, 3.2], y: [0, 1.05], aspect: 0.55, maxH: 230, xlabel: T('blocking step', 'ブロック化の段階'), ylabel: tx`\(\langle s s'\rangle\)`, ticksX: [[0, '0'], [1, '1'], [2, '2'], [3, '3']] });
      refs.forEach((fl, i) => { g.line(fl.map((q, k) => [k, q.G]), { c: REF_T[i][1], w: 1.8, op: 0.75 }); fl.forEach((q, k) => g.dot(k, q.G, { c: REF_T[i][1], r: 3 })); });
      g.line(st.flow.map((q, k) => [k, q.G]), { c: 'hl', w: 3 }); st.flow.forEach((q, k) => g.dot(k, q.G, { c: 'hl', r: 5 }));
      // Migdal-Kadanoff cobweb
      const cap3 = L.h('p', 'lab-cap', c2);
      L.setText(cap3, T(tx`The Migdal–Kadanoff recursion \(K'=\tfrac12\ln\cosh4K\) (violet) iterated from \(K_0=J/k_BT\) as a cobweb against the diagonal. It has an unstable fixed point at \(K^*=0.305\); the dashed line is the exact \(K_c=0.441\), and the faint curve is the one-dimensional \(K'=\tfrac12\ln\cosh2K\), which never crosses. Drag the gold start.`, tx`ミグダル・カダノフの漸化式 \(K'=\tfrac12\ln\cosh4K\)（紫）を \(K_0=J/k_BT\) から反復し、対角線とのくもの巣図にしたものです。\(K^*=0.305\) に不安定な固定点があります。破線は厳密な \(K_c=0.441\) で、薄い曲線は決して交わらない 1 次元の \(K'=\tfrac12\ln\cosh2K\) です。金色の出発点をドラッグしてください。`));
      const KM = 0.75, c = L.fig(c2, { x: [0, KM], y: [0, KM], equal: true, maxH: 300, xlabel: tx`\(K\)`, ylabel: tx`\(K'\)` });
      c.line([[0, 0], [KM, KM]], { c: 'muted', w: 1.2 });
      c.line(L.sample(0, KM, 200, (K) => [K, mk1(K)]), { c: 'c4', w: 1.4, op: 0.4 });
      c.line(L.sample(0, 0.545, 220, (K) => [K, mk(K)]).filter((p) => p[1] <= KM), { c: 'c4', w: 2.4 });
      const FX = mkFixed(); c.dot(FX.K, FX.K, { c: 'ink', r: 4.5 }); c.text(FX.K, FX.K, tx`\(K^*\)`, { small: true, dx: 8, dy: 12, anchor: 'start', layer: 'main' });
      c.vline(1 / TC, { c: 'c3', w: 1.2, dash: '5 4' }); c.text(1 / TC, 0.04, tx`\(K_c\)`, { small: true, dx: 5, anchor: 'start', layer: 'main' });
      const K0 = 1 / Tk, web = [[K0, 0]]; let K = K0;
      for (let i = 0; i < 8; i++) { const K2 = mk(K); if (K2 > KM) { web.push([K, KM]); break; } web.push([K, K2], [K2, K2]); K = K2; }
      c.line(web, { c: 'hl', w: 1.8 });
      c.handle(K0, 0, { c: 'hl', axis: 'x', bounds: [1 / 3.5, 1 / 1.5, 0, 0], label: tx`\(K_0\)`, onDrag: (x) => ctx.set('T', clamp(Math.round((1 / x) * 100) / 100, 1.5, 3.5)) });
      L.legend(ctx.host, [{ c: 'c1', label: tx`\(T=2.0\)` }, { c: 'c3', label: tx`\(T=T_c\)` }, { c: 'c2', label: tx`\(T=2.6\)` }, { c: 'hl', label: T('present temperature', 'いまの温度') }, { c: 'c4', label: T('Migdal–Kadanoff recursion', 'ミグダル・カダノフの漸化式') }]);
      const Ks = [K0]; for (let i = 0; i < 3; i++) Ks.push(mk(Ks[i]));
      ctx.readout([
        { k: tx`\(K_0=J/k_BT\)`, v: tx`\(${fmt(K0, 4)}\)` },
        { k: tx`\(K_1,\ K_2,\ K_3\)`, v: tx`\(${Ks.slice(1).map((x) => fmt(x, 4)).join(',\ ')}\)` },
        { k: T(tx`fixed point \(K^*\), \(\lambda=2\tanh4K^*\)`, tx`固定点 \(K^*\)、\(\lambda=2\tanh4K^*\)`), v: tx`\(${fmt(FX.K, 4)},\ ${fmt(FX.lam, 3)}\)` },
        { k: T(tx`\(\nu=\ln2/\ln\lambda\) (exact 1)`, tx`\(\nu=\ln2/\ln\lambda\)（厳密には 1）`), v: tx`\(${fmt(FX.nu, 3)}\)`, tone: 'key' },
        { k: T('block correlation, step 0 to 3', 'ブロックの相関、段階 0 から 3'), v: tx`\(${st.flow.map((q) => fmt(q.G, 2)).join(',\ ')}\)` },
      ], Tk < TC - 0.03 ? T(tx`The lattice is ordered: blocking removes the small minority droplets and the flow runs to \(T=0\).`, tx`格子は秩序相にあります。ブロック化で小さな少数派の滴が消え、流れは \(T=0\) へ向かいます。`)
        : Tk > TC + 0.03 ? T(tx`The lattice is disordered: on scales beyond the correlation length the blocks are independent, and the flow runs to \(T=\infty\).`, tx`格子は無秩序相にあります。相関長より大きなスケールではブロックは独立で、流れは \(T=\infty\) へ向かいます。`)
          : T(tx`Close to \(T_c\) every blocking step looks like the last: the configuration is statistically self-similar.`, tx`\(T_c\) の近くでは、どのブロック化の段階も前の段階と同じように見えます。配置は統計的に自己相似です。`));
    },
  };
})();
