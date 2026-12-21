'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, clamp = L.clamp, tx = String.raw;
  const D = (window.LabDefs = window.LabDefs || {});
  const PI = Math.PI, TAU = 2 * PI;
  const nt = (x, d = 3) => (Math.abs(x) < 0.5 * 10 ** -d ? (0).toFixed(d) : x.toFixed(d));
  const wrap = (a) => ((((a + PI) % TAU) + TAU) % TAU) - PI;

  /* ================= the model (pure mathematics, no DOM) ================= */
  function rk4(f, y, t, h) {
    const n = y.length, k1 = f(t, y), y2 = new Array(n), y3 = new Array(n), y4 = new Array(n), out = new Array(n);
    for (let i = 0; i < n; i++) y2[i] = y[i] + 0.5 * h * k1[i];
    const k2 = f(t + 0.5 * h, y2); for (let i = 0; i < n; i++) y3[i] = y[i] + 0.5 * h * k2[i];
    const k3 = f(t + 0.5 * h, y3); for (let i = 0; i < n; i++) y4[i] = y[i] + h * k3[i];
    const k4 = f(t + h, y4); for (let i = 0; i < n; i++) out[i] = y[i] + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]);
    return out;
  }

  // Duffing: x'' + d x' + a x + b x^3 = g cos(w t), with a = 1
  const duffF = (b, d, g, w) => (t, y) => [y[1], -d * y[1] - y[0] - b * y[0] ** 3 + g * Math.cos(w * t)];
  // harmonic balance x = A cos(w t - phi): A^2 [ (1 - w^2 + 3/4 b A^2)^2 + (d w)^2 ] = g^2, a cubic in s = A^2
  function hbAmps(b, d, g, w) {
    const k = 1 - w * w, c3 = (0.75 * b) ** 2, c2 = 1.5 * b * k, c1 = k * k + (d * w) ** 2, c0 = -g * g;
    const P = (s) => ((c3 * s + c2) * s + c1) * s + c0, dP = (s) => (3 * c3 * s + 2 * c2) * s + c1;
    if (c3 < 1e-14) return [Math.sqrt(g * g / c1)];
    // the roots of a cubic with c3 > 0, by bracketing between the critical points
    const disc = 4 * c2 * c2 - 12 * c3 * c1, roots = [], newton = (s) => { for (let i = 0; i < 60; i++) { const ds = P(s) / dP(s); s -= ds; if (Math.abs(ds) < 1e-14) break; } return s; };
    const bis = (lo, hi) => { let a = lo, z = hi; for (let i = 0; i < 100; i++) { const m = (a + z) / 2; if ((P(a) < 0) === (P(m) < 0)) a = m; else z = m; } return (a + z) / 2; };
    const s2c = disc > 0 ? (-2 * c2 + Math.sqrt(disc)) / (6 * c3) : 0;
    let hi = Math.max(1, 2 * s2c); while (P(hi) < 0) hi *= 2;
    if (disc <= 0) roots.push(bis(0, hi));
    else {
      const s1 = (-2 * c2 - Math.sqrt(disc)) / (6 * c3), s2 = s2c, pts = [0, Math.max(0, s1), Math.max(0, s2), hi];
      for (let i = 0; i < 3; i++) { const a = pts[i], z = pts[i + 1]; if (z > a && (P(a) < 0) !== (P(z) < 0)) roots.push(bis(a, z)); }
    }
    return roots.map((s) => Math.sqrt(newton(s))).sort((x, y) => x - y);
  }
  // integrate whole periods and return the state and the largest |x| over the last two periods
  function duffRun(b, d, g, w, y0, periods, steps = 100) {
    const f = duffF(b, d, g, w), Tp = TAU / w, h = Tp / steps; let y = y0.slice(), amp = 0;
    for (let p = 0; p < periods; p++) for (let s = 0; s < steps; s++) { y = rk4(f, y, (p * steps + s) * h, h); if (p >= periods - 2) amp = Math.max(amp, Math.abs(y[0])); }
    return { y, amp };
  }
  // a slow sweep of the drive frequency, each step starting from the last state
  function duffSweep(b, d, g, ws, periods = 40) {
    let y = [0, 0]; return ws.map((w) => { const r = duffRun(b, d, g, w, y, periods); y = r.y; return [w, r.amp]; });
  }
  // one steady-state orbit in the phase plane (two periods), after a transient
  function duffOrbit(b, d, g, w, y0, periods = 80, steps = 100) {
    const f = duffF(b, d, g, w), h = TAU / w / steps; let y = y0.slice(); const pts = [];
    for (let p = 0; p < periods + 2; p++) for (let s = 0; s < steps; s++) { y = rk4(f, y, (p * steps + s) * h, h); if (p >= periods) pts.push([y[0], y[1]]); }
    return pts;
  }

  // driven damped pendulum: theta'' + theta'/q + sin theta = F cos(wd t), Baker and Gollub's q = 2, wd = 2/3
  const QD = 2, WD = 2 / 3, TD = TAU / WD;
  const pendF = (F) => (t, y) => [y[1], -y[1] / QD - Math.sin(y[0]) + F * Math.cos(WD * t)];
  // advance n drive periods (time restarts at each period, the drive being periodic), recording the strobe states
  function strobe(F, y0, n, steps = 120) {
    const f = pendF(F), h = TD / steps; let y = y0.slice(); const out = [];
    for (let k = 0; k < n; k++) { for (let s = 0; s < steps; s++) y = rk4(f, y, s * h, h); out.push([wrap(y[0]), y[1]]); }
    return { y, pts: out };
  }
  // the bifurcation diagram: strobe values of the angular velocity against F, by slow continuation in F
  function bifurcation(F0, F1, nF, trans = 100, keep = 64) {
    let y = [0.2, 0]; const cols = [];
    for (let i = 0; i < nF; i++) { const F = F0 + ((F1 - F0) * i) / (nF - 1); y = strobe(F, y, trans).y; const r = strobe(F, y, keep); y = r.y; cols.push({ F, w: r.pts.map((p) => p[1]) }); }
    return cols;
  }
  // number of distinct strobe states (1, 2, 4, ...), or Infinity when they do not repeat
  function periodOf(pts, tol = 2e-3, maxP = 16) {
    const n = pts.length;
    for (let p = 1; p <= maxP; p++) { let okp = true; for (let i = 0; i + p < n && okp; i++) okp = Math.abs(wrap(pts[i][0] - pts[i + p][0])) < tol && Math.abs(pts[i][1] - pts[i + p][1]) < tol; if (okp) return p; }
    return Infinity;
  }
  // the largest Lyapunov exponent per unit time, by renormalised separation of a neighbouring trajectory
  function lyapunov(F, y0, periods = 300, steps = 120, d0 = 1e-8) {
    const f = pendF(F), h = TD / steps; let a = y0.slice(), b = [y0[0] + d0, y0[1]], s = 0;
    for (let k = 0; k < periods; k++) {
      for (let j = 0; j < steps; j++) { a = rk4(f, a, j * h, h); b = rk4(f, b, j * h, h); }
      const dx = b[0] - a[0], dv = b[1] - a[1], dd = Math.hypot(dx, dv); s += Math.log(dd / d0); b = [a[0] + (dx * d0) / dd, a[1] + (dv * d0) / dd];
    }
    return s / (periods * TD);
  }
  // energy of the free pendulum (no drive, no damping), for a conservation check
  const pendEnergy = (y) => 0.5 * y[1] * y[1] + 1 - Math.cos(y[0]);
  function freePendulum(y0, t, h = 0.002) { const f = (tt, y) => [y[1], -Math.sin(y[0])]; let y = y0.slice(); for (let i = 0, n = Math.round(t / h); i < n; i++) y = rk4(f, y, 0, h); return y; }

  // the Chirikov standard map: p' = p + K sin theta, theta' = theta + p'
  const stdMap = (K, th, p) => { const p1 = p + K * Math.sin(th); return [th + p1, p1]; };
  function stdOrbit(K, th, p, n) { const out = [[th, p]]; for (let i = 0; i < n; i++) { [th, p] = stdMap(K, th, p); out.push([th, p]); } return out; }
  const K_C = 0.971635; // Greene's threshold: the last rotational KAM circle (golden mean) breaks

  const M = { rk4, duffF, hbAmps, duffRun, duffSweep, duffOrbit, QD, WD, TD, pendF, strobe, bifurcation, periodOf, lyapunov, pendEnergy, freePendulum, stdMap, stdOrbit, K_C, wrap };
  (window.LabModels = window.LabModels || {})['nonlinear-oscillators-chaos'] = M;

  /* ================= 1. the Duffing oscillator: a bent resonance, hysteresis and jumps ================= */
  const W0 = 0.5, W1 = 2.5;
  D['noc-duffing'] = {
    render(ctx, v) {
      const st = ctx.state, w = clamp(v.w, W0, W1), g = clamp(v.g, 0.05, 0.5), b = clamp(v.b, 0, 1), d = clamp(v.d, 0.05, 0.3);
      const key = `${g},${b},${d}`;
      if (st.key !== key) {
        st.key = key;
        const ws = L.seq(41, (i) => W0 + ((W1 - W0) * i) / 40);
        st.up = duffSweep(b, d, g, ws); st.dn = duffSweep(b, d, g, ws.slice().reverse());
        st.curve = L.seq(601, (i) => W0 + ((W1 - W0) * i) / 600).map((x) => [x, hbAmps(b, d, g, x)]);
      }
      const roots = hbAmps(b, d, g, w), hiA = roots[roots.length - 1];
      const orbA = duffOrbit(b, d, g, w, [0, 0]), orbB = duffOrbit(b, d, g, w, [hiA, 0]);
      const ampOf = (o) => Math.max(...o.map((p) => Math.abs(p[0])));
      const aA = ampOf(orbA), aB = ampOf(orbB), two = Math.abs(aA - aB) > 0.05;
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Amplitude of the steady response of \(\ddot x+\delta\dot x+x+\beta x^3=\gamma\cos\omega t\) against the drive frequency. Line: harmonic balance, with the unstable middle branch dashed. Dots: amplitudes measured by integrating while \(\omega\) is swept slowly up (orange) and down (teal). Drag the gold point along the axis to choose \(\omega\).`,
        tx`\(\ddot x+\delta\dot x+x+\beta x^3=\gamma\cos\omega t\) の定常応答の振幅を、駆動の振動数に対して描いています。線は調和平衡の結果で、不安定な中央の枝を破線で示しています。点は、\(\omega\) をゆっくり上げたとき（オレンジ）と下げたとき（青緑）に積分して測った振幅です。金色の点を軸に沿ってドラッグして \(\omega\) を選んでください。`));
      const g1 = L.h('div', '', c1);
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The steady orbits in the phase plane \((x,\dot x)\) at \(\omega=${nt(w, 2)}\), started from rest (blue) and from the top of the resonance (orange). ${two ? 'They settle on different attractors: the same drive, two different answers.' : 'Both settle on the same orbit: here the response is unique.'}`,
        tx`\(\omega=${nt(w, 2)}\) での相平面 \((x,\dot x)\) の定常軌道です。静止から始めたもの（青）と、共鳴の頂上から始めたもの（オレンジ）です。${two ? '別々のアトラクタに落ち着きます。同じ駆動に 2 つの答えがあるのです。' : 'どちらも同じ軌道に落ち着きます。ここでは応答はただ 1 つです。'}`));
      const g2 = L.h('div', '', c2), leg = L.h('div', '', ctx.host);

      let Amax = 0.5; for (const [, rs] of st.curve) for (const a of rs) Amax = Math.max(Amax, a); for (const p of st.up) Amax = Math.max(Amax, p[1]);
      const ytop = Amax * 1.12, f = L.fig(g1, { x: [W0, W1], y: [0, ytop], aspect: 0.72, maxH: 380, xlabel: tx`\(\omega\)`, ylabel: T(tx`amplitude \(A\)`, tx`振幅 \(A\)`) });
      // the backbone: the free oscillation frequency at amplitude A, sqrt(1 + 3/4 beta A^2)
      f.line(L.sample(0, ytop, 120, (a) => [Math.sqrt(1 + 0.75 * b * a * a), a]).filter((p) => p[0] <= W1), { c: 'muted', w: 1.2, dash: '2 4' });
      const ser = { lo: [], mid: [], hi: [] }, brk = (k) => { const last = ser[k][ser[k].length - 1]; if (last && !Number.isNaN(last[0])) ser[k].push([NaN, NaN]); };
      let prevN = 0;
      for (const [x, rs] of st.curve) {
        if (prevN && rs.length !== prevN) {
          // keep the stable branch that continues across a fold, break the one that would jump
          const prev = st.curve[st.curve.findIndex((c) => c[0] === x) - 1][1];
          if (rs.length === 3) { if (Math.abs(rs[0] - prev[0]) > Math.abs(rs[2] - prev[0])) brk('lo'); else brk('hi'); }
          else { if (Math.abs(rs[0] - prev[0]) < Math.abs(rs[0] - prev[2])) brk('hi'); else brk('lo'); }
        }
        prevN = rs.length;
        if (rs.length === 3) { ser.lo.push([x, rs[0]]); ser.mid.push([x, rs[1]]); ser.hi.push([x, rs[2]]); }
        else { ser.lo.push([x, rs[0]]); ser.hi.push([x, rs[0]]); brk('mid'); }
      }
      f.line(ser.lo, { c: 'c1', w: 2.2 }); f.line(ser.hi, { c: 'c1', w: 2.2 }); f.line(ser.mid, { c: 'c1', w: 1.6, dash: '5 4' });
      for (const [x, a] of st.up) f.dot(x, a, { c: 'c2', r: 3.2, layer: 'main' });
      for (const [x, a] of st.dn) f.dot(x, a, { c: 'c3', r: 3.2, hollow: true, layer: 'main' });
      const jump = (arr, dir) => { for (let i = 1; i < arr.length; i++) if (Math.abs(arr[i][1] - arr[i - 1][1]) > 0.25 * Amax) return { w: (arr[i][0] + arr[i - 1][0]) / 2, from: arr[i - 1][1], to: arr[i][1], dir }; return null; };
      const jU = jump(st.up, 1), jD = jump(st.dn, -1);
      if (jU) f.arrow([jU.w, jU.from], [jU.w, jU.to + 0.04 * Amax], { c: 'c2', w: 2 });
      if (jD) f.arrow([jD.w, jD.from], [jD.w, jD.to - 0.04 * Amax], { c: 'c3', w: 2 });
      f.vline(w, { c: 'hl', w: 1.2, dash: '3 3' });
      for (const a of roots) f.dot(w, a, { c: 'hl', r: 5, layer: 'main' });
      f.handle(w, 0, { c: 'hl', r: 7, axis: 'x', bounds: [W0, W1, 0, 0], label: T('drive frequency', '駆動の振動数'), onDrag: (x) => ctx.set('w', Math.round(clamp(x, W0, W1) * 100) / 100) });

      const R = Math.max(aA, aB, 0.2) * 1.15, VR = Math.max(...orbA.concat(orbB).map((p) => Math.abs(p[1])), 0.2) * 1.15;
      const ph = L.fig(g2, { x: [-R, R], y: [-VR, VR], aspect: 0.9, maxH: 360, xlabel: tx`\(x\)`, ylabel: tx`\(\dot x\)` });
      ph.line(orbB, { c: 'c2', w: 2.6 }); ph.line(orbA, { c: 'c1', w: 1.8 });
      ph.dot(orbA[0][0], orbA[0][1], { c: 'c1', r: 4, layer: 'main' }); ph.dot(orbB[0][0], orbB[0][1], { c: 'c2', r: 4, layer: 'main' });
      L.legend(leg, [{ c: 'c1', label: T('harmonic balance; orbit from rest', '調和平衡、静止からの軌道') }, { c: 'c2', kind: 'dot', label: T(tx`sweeping \(\omega\) up; orbit from the top`, tx`\(\omega\) を上げる掃引、頂上からの軌道`) }, { c: 'c3', kind: 'dot', label: T(tx`sweeping \(\omega\) down`, tx`\(\omega\) を下げる掃引`) }, { c: 'muted', dash: true, label: T(tx`backbone \(\omega=\sqrt{1+\tfrac34\beta A^2}\)`, tx`背骨曲線 \(\omega=\sqrt{1+\tfrac34\beta A^2}\)`) }]);
      ctx.readout([
        { k: T(tx`harmonic-balance amplitudes at \(\omega\)`, tx`\(\omega\) での調和平衡の振幅`), v: tx`\(${roots.map((a) => nt(a, 3)).join(',\\ ')}\)`, tone: 'key' },
        { k: T('measured: from rest / from the top', '測定値：静止から／頂上から'), v: tx`\(${nt(aA, 3)}\) / \(${nt(aB, 3)}\)` },
        { k: T('jump down, sweeping up', '上げる掃引での跳び下がり'), v: jU ? tx`\(\omega\approx${nt(jU.w, 2)}\)` : T('none', 'なし') },
        { k: T('jump up, sweeping down', '下げる掃引での跳び上がり'), v: jD ? tx`\(\omega\approx${nt(jD.w, 2)}\)` : T('none', 'なし') },
      ], T(tx`A hardening spring (\(\beta>0\)) stiffens with amplitude, so the larger the swing the higher its natural frequency: the resonance peak leans along the backbone to the right, folds over, and between the two jumps three amplitudes solve the same balance.`, tx`硬くなるばね（\(\beta>0\)）は振幅とともに硬くなるので、振れが大きいほど固有振動数が高くなります。共鳴の山は背骨曲線に沿って右へ傾いて折れ重なり、2 つの跳びの間では 3 つの振幅が同じ釣り合いを満たします。`));
    },
  };

  /* ================= 2. the driven damped pendulum: Poincaré section and period doubling (3D) ================= */
  const FB0 = 0.85, FB1 = 1.55, NFB = 141, PZ = 1.25, LR = 1.0, SPD = 3;
  let BIF = null;
  const bifData = () => {
    if (BIF) return BIF;
    let y = [0.2, 0]; const cols = [];
    for (let i = 0; i < NFB; i++) { const F = FB0 + ((FB1 - FB0) * i) / (NFB - 1); y = strobe(F, y, 100).y; const r = strobe(F, y, 64); y = r.y; cols.push({ F, w: r.pts.map((p) => p[1]), y: y.slice() }); }
    return (BIF = cols);
  };
  // scatter points onto a figure's raster canvas
  function scatter(f, X, Y, sets) {
    const col = L.colours(), cv = f.raster(() => col.plate, { res: 1, refine: false }), cw = cv.width, chh = cv.height, g2 = cv.getContext('2d');
    for (const s of sets) {
      g2.fillStyle = `rgb(${col[s.c].join(',')})`; g2.globalAlpha = s.a ?? 0.8; const r = s.r ?? 1.4;
      for (const p of s.pts) { const px = ((p[0] - X[0]) / (X[1] - X[0])) * cw, py = ((Y[1] - p[1]) / (Y[1] - Y[0])) * chh; g2.fillRect(px - r / 2, py - r / 2, r, r); }
    }
    g2.globalAlpha = 1; return cv;
  }
  D['noc-pendulum'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, F = Math.round(clamp(v.F, FB0, FB1) * 1000) / 1000;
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
      const B = bifData(), ci = Math.round(((F - FB0) / (FB1 - FB0)) * (NFB - 1)), col0 = B[clamp(ci, 0, NFB - 1)];
      if (st.fkey !== F) {
        st.fkey = F;
        const warm = strobe(F, col0.y, 40), sec = strobe(F, warm.y, 1500);
        st.sec = sec.pts; st.per = periodOf(sec.pts.slice(0, 64)); st.lam = lyapunov(F, warm.y, 200);
        st.start = warm.y;
      }
      const per = st.per, lam = st.lam;
      st.cur = { F };
      L.setText(st.cap1, T(tx`A pendulum (rod length 1, \(\omega_0=1\)) with damping \(\dot\theta/q\), \(q=2\), driven by a motor that applies the torque \(F\cos\omega_Dt\) at the axle, \(\omega_D=2/3\): the set-up of Baker and Gollub. The orange arc shows the torque now; the gold dots mark where the bob was at the start of each drive period, a Poincaré section in the flesh. Drag the bob to restart it from another angle.`,
        tx`ダンピング \(\dot\theta/q\)（\(q=2\)）のある振り子（棒の長さ 1、\(\omega_0=1\)）を、軸にトルク \(F\cos\omega_Dt\)（\(\omega_D=2/3\)）をかけるモーターで駆動しています。ベイカーとゴラブの設定です。オレンジの弧はいまのトルク、金色の点は駆動の各周期の始めにおもりがあった位置で、目に見えるポアンカレ断面です。おもりをドラッグすると別の角度から再出発します。`));
      L.setText(st.cap2, T(tx`Bifurcation diagram: the angular velocity \(\dot\theta\) sampled once per drive period, for each drive strength \(F\), after the transients have died. One dot means period 1, two dots period 2, a smear chaos. Drag the gold point to choose \(F\).`, tx`分岐図です。各駆動の強さ \(F\) について、過渡が消えた後で駆動の 1 周期に 1 回取り出した角速度 \(\dot\theta\) を描いています。点が 1 つなら周期 1、2 つなら周期 2、広がっていればカオスです。金色の点をドラッグして \(F\) を選んでください。`));
      L.setText(st.cap3, T(tx`The Poincaré section at \(F=${nt(F, 3)}\): the state \((\theta,\dot\theta)\) at the start of 1500 successive drive periods.`, tx`\(F=${nt(F, 3)}\) でのポアンカレ断面です。連続する 1500 回の駆動周期の始めの状態 \((\theta,\dot\theta)\) です。`));

      // 2D: bifurcation diagram and Poincaré section
      st.g2.replaceChildren();
      const BY = [-0.8, 2.8], fb = L.fig(st.g2, { x: [FB0, FB1], y: BY, aspect: 0.52, maxH: 240, xlabel: tx`\(F\)`, ylabel: T(tx`\(\dot\theta\) at strobe`, tx`ストロボでの \(\dot\theta\)`) });
      scatter(fb, [FB0, FB1], BY, [{ c: 'c1', pts: B.flatMap((c) => c.w.map((w) => [c.F, w])), a: 0.75, r: 1.6 }]);
      fb.vline(F, { c: 'hl', w: 1.3, dash: '3 3' });
      fb.handle(F, BY[1] - 0.25, { c: 'hl', r: 7, axis: 'x', bounds: [FB0, FB1, 0, 0], label: T('drive strength F', '駆動の強さ F'), onDrag: (x) => ctx.set('F', Math.round(clamp(x, FB0, FB1) * 200) / 200) });
      st.g3.replaceChildren();
      const PY = [-3, 3], fp = L.fig(st.g3, { x: [-PI, PI], y: PY, aspect: 0.62, maxH: 260, xlabel: tx`\(\theta\)`, ylabel: tx`\(\dot\theta\)`, piX: true });
      scatter(fp, [-PI, PI], PY, [{ c: 'c4', pts: st.sec, a: 0.85, r: Number.isFinite(per) ? 6 : 1.8 }]);
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c1', kind: 'dot', label: T('bifurcation diagram', '分岐図') }, { c: 'c4', kind: 'dot', label: T('Poincaré section', 'ポアンカレ断面') }, { c: 'hl', kind: 'dot', label: T('the bob at each drive period', '各駆動周期のおもりの位置') }, { c: 'c2', label: T(tx`drive torque \(F\cos\omega_Dt\)`, tx`駆動トルク \(F\cos\omega_Dt\)`) }]);
      ctx.readout([
        { k: T(tx`drive \(F\)`, tx`駆動 \(F\)`), v: tx`\(${nt(F, 3)}\)` },
        { k: T('response', '応答'), v: Number.isFinite(per) ? T(`period ${per}`, `周期 ${per}`) : T('chaotic', 'カオス'), tone: Number.isFinite(per) ? 'good' : 'warn' },
        { k: T(tx`largest Lyapunov exponent \(\lambda\)`, tx`最大リアプノフ指数 \(\lambda\)`), v: tx`\(${nt(lam, 3)}\)`, tone: lam > 0.01 ? 'warn' : 'good' },
        { k: T(tx`error growth per drive period \(e^{\lambda T_D}\)`, tx`駆動 1 周期あたりの誤差の増え方 \(e^{\lambda T_D}\)`), v: tx`\(${nt(Math.exp(lam * TD), 2)}\)` },
      ], T(tx`As \(F\) rises from 1.35 the rotating motion doubles its period near \(F\approx1.424\), again near 1.460 and 1.476, at ever shorter intervals, and is chaotic by about 1.48: a Feigenbaum cascade, whose intervals shrink toward the universal ratio 4.669.`, tx`\(F\) を 1.35 から上げると、回転運動の周期は \(F\approx1.424\) 付近で 2 倍になり、1.460 付近と 1.476 付近でさらに 2 倍になって間隔はどんどん縮み、約 1.48 でカオスになります。ファイゲンバウムのカスケードで、間隔の比は普遍的な値 4.669 に近づきます。`));

      const bobAt = (th) => [LR * Math.sin(th), 0, PZ - LR * Math.cos(th)];
      const apply = () => {
        const Sc = st.S3; if (!Sc || st.flat) return;
        if (!st.sim) st.sim = { y: st.start.slice(), t: 0, ghosts: [] };
        st.place?.();
        Sc.invalidate();
      };
      const drawFallback = () => {
        st.v3.replaceChildren();
        const f = L.fig(st.v3, { x: [-1.4, 1.4], y: [0, 2.5], equal: true, axes: false, grid: false, maxH: 420 });
        f.circle(0, PZ, LR, { c: 'muted', w: 1, dash: '3 4' });
        const th = st.sec[0][0], b = bobAt(th);
        f.seg([0, PZ], [b[0], b[2]], { c: 'ink', w: 2.4 }); f.circle(b[0], b[2], 0.11, { c: 'ink', w: 1, fill: 'hl', fo: 1 });
        for (const p of st.sec.slice(0, 200)) { const q = bobAt(p[0]); f.dot(q[0], q[2], { c: 'hl', r: 2, layer: 'main' }); }
        f.dot(0, PZ, { c: 'ink', r: 4, layer: 'main' });
        L.setText(st.cap1, T(tx`The driven pendulum, with the positions of the bob at the start of successive drive periods (gold): \(F=${nt(F, 3)}\).`, tx`駆動される振り子と、連続する駆動周期の始めのおもりの位置（金色）です。\(F=${nt(F, 3)}\)。`));
      };
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.86, maxH: 540, camera: [1.9, -3.9, 2.0], target: [0, 0.1, 0.9], fov: 34,
        label: T('A driven pendulum with its drive torque and the bob positions sampled once per drive period. Drag to rotate; drag the bob to restart it.', '駆動される振り子と、駆動トルク、駆動の 1 周期ごとに取り出したおもりの位置の 3D 図。ドラッグで回転し、おもりをドラッグすると再出発します。'),
        init(Sc) {
          st.flat = false; st.S3 = Sc;
          const TH = Sc.THREE;
          const steel = Sc.mat('#4a5058', { metal: 0.8, rough: 0.4 }), alu = Sc.mat('#c9ced4', { metal: 0.95, rough: 0.22 }), brass = Sc.mat('#c8a04a', { metal: 1, rough: 0.25 }), black = Sc.mat('#1f2226', { metal: 0.3, rough: 0.5, coat: 0.6 });
          const add = (geo, mat, pos, rot) => { const m = new TH.Mesh(geo, mat); m.position.set(...pos); if (rot) m.rotation.set(...rot); m.castShadow = m.receiveShadow = true; Sc.add(m); return m; };
          add(new TH.BoxGeometry(1.9, 1.0, 0.06), steel, [0, 0.25, 0.03]);
          add(new TH.BoxGeometry(0.1, 0.1, PZ + 0.05), alu, [0, 0.42, (PZ + 0.05) / 2 + 0.06]);
          add(new TH.BoxGeometry(0.16, 0.16, 0.16), steel, [0, 0.42, PZ]);
          add(new TH.CylinderGeometry(0.11, 0.11, 0.22, 40), black, [0, 0.61, PZ]);
          add(new TH.CylinderGeometry(0.115, 0.115, 0.02, 40), alu, [0, 0.72, PZ]);
          add(new TH.CylinderGeometry(0.018, 0.018, 0.42, 20), alu, [0, 0.2, PZ]);
          const g = new TH.Group(); g.position.set(0, 0, PZ); Sc.add(g); st.pend = g;
          const hub = new TH.Mesh(new TH.CylinderGeometry(0.045, 0.045, 0.06, 32), alu); g.add(hub);
          const rod = new TH.Mesh(new TH.CylinderGeometry(0.016, 0.016, LR, 20).rotateX(PI / 2), alu); rod.position.z = -LR / 2; rod.castShadow = true; g.add(rod);
          const bob = new TH.Mesh(new TH.CylinderGeometry(0.11, 0.11, 0.05, 48), brass); bob.position.z = -LR; bob.castShadow = true; g.add(bob);
          st.arc = Sc.tube([[0, -0.08, PZ + 0.18], [0.01, -0.08, PZ + 0.18]], { c: 'c2', r: 0.014 });
          st.arrH = Sc.arrow([0, -0.08, PZ + 0.18], [0.05, 0, 0], { c: 'c2', r: 0.018 });
          st.ghost = Sc.points([[0, 0, 0]], { c: 'hl', r: 0.028, max: 80 });
          Sc.lines(L.seq(96, (i) => (TAU * i) / 96).map((a, i) => { const b2 = a + TAU / 96; return [[LR * Math.sin(a), -0.03, PZ - LR * Math.cos(a)], [LR * Math.sin(b2), -0.03, PZ - LR * Math.cos(b2)]]; }), { c: 'muted', opacity: 0.45 });
          st.place = () => {
            const s = st.sim, th = s.y[0], tq = st.cur.F * Math.cos(WD * s.t);
            g.rotation.y = -th;
            const span = clamp(tq / 1.55, -1, 1) * 1.6 * PI * 0.5, a0 = -PI / 2, R0 = 0.2;
            const arcPts = L.sample(0, 1, 30, (u) => { const a = a0 + span * u; return [R0 * Math.cos(a), -0.08, PZ + R0 * Math.sin(a)]; });
            if (Math.abs(span) > 0.05) {
              st.arc.visible = st.arrH.visible = true; st.arc.update(arcPts);
              const ae = a0 + span, dir = Math.sign(span);
              st.arrH.set([R0 * Math.cos(ae), -0.08, PZ + R0 * Math.sin(ae)], [-Math.sin(ae) * 0.07 * dir, 0, Math.cos(ae) * 0.07 * dir]);
            } else st.arc.visible = st.arrH.visible = false;
            st.ghost.update(s.ghosts.length ? s.ghosts : [[0, 0, -9]]);
            st.hdl?.at(bobAt(th).map((c, i) => (i === 1 ? -0.05 : c)));
          };
          st.hdl = Sc.handle(bobAt(0), { c: 'hl', r: 0.07, plane: [[0, 1, 0], [0, -0.05, 0]], onDrag: (q) => {
            const th = Math.atan2(q.x, PZ - q.z); st.sim = { y: [th, 0], t: 0, ghosts: [] }; st.hold = performance.now() + 200; st.place(); return [LR * Math.sin(th), -0.05, PZ - LR * Math.cos(th)];
          } });
          st.sim = { y: st.start.slice(), t: 0, ghosts: [] };
          for (const p of st.sec.slice(0, 60)) st.sim.ghosts.push(bobAt(p[0]).map((c, i) => (i === 1 ? -0.07 : c)));
          st.place();
          Sc.animate((dt) => {
            if (Sc.reduced()) { st.place(); return false; }
            if (st.hold && performance.now() < st.hold) return true;
            const s = st.sim, f = pendF(st.cur.F), n = Math.max(1, Math.ceil((dt * SPD) / 0.02)), h = Math.min(dt, 0.1) * SPD / n;
            for (let i = 0; i < n; i++) {
              const k0 = Math.floor(s.t / TD);
              s.y = rk4(f, s.y, s.t, h); s.t += h;
              if (Math.floor(s.t / TD) > k0) { s.ghosts.push(bobAt(s.y[0]).map((c, j) => (j === 1 ? -0.07 : c))); if (s.ghosts.length > 80) s.ghosts.shift(); }
            }
            st.place(); return true;
          });
          apply(); Sc.fitStage?.();
        },
        update() { apply(); },
        fallback() { st.flat = true; setTimeout(() => drawFallback(), 0); },
      });
      if (st.flat) drawFallback();
    },
  };

  /* ================= 3. the standard map: KAM circles breaking up ================= */
  const NSEED = 40, NBG = 450;
  const mod = (x) => ((x % TAU) + TAU) % TAU;
  D['noc-standard-map'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const st = ctx.state, K = clamp(v.K, 0, 2.5), th0 = clamp(v.th0, 0, TAU), p0 = clamp(v.p0, 0, TAU), N = Math.round(clamp(v.n, 200, 6000));
      if (st.kK !== K) {
        st.kK = K; const bg = [];
        for (let i = 0; i < NSEED; i++) { const s = i < 28 ? [PI, (TAU * (i + 0.5)) / 28] : [0.15 + 0.5 * (i - 28), 1.9 + 0.23 * (i - 28)]; for (const q of stdOrbit(K, s[0], s[1], NBG)) bg.push([mod(q[0]), mod(q[1])]); }
        st.bg = bg;
      }
      const gold = stdOrbit(K, th0, p0, N), ps = gold.map((q) => q[1]), span = (Math.max(...ps) - Math.min(...ps)) / TAU, rho = (gold[N][0] - gold[0][0]) / (TAU * N);
      ctx.host.replaceChildren();
      L.setText(L.h('p', 'lab-cap', ctx.host), T(tx`The standard map \(p'=p+K\sin\theta\), \(\theta'=\theta+p'\) on the torus \(0\le\theta,p<2\pi\), at \(K=${nt(K, 3)}\). Each blue curve or cloud is one orbit of 450 iterations. Smooth curves running across are KAM circles: invariant tori of the kicked rotor that survive the perturbation and act as barriers to \(p\). The gold orbit starts at the gold point; drag it anywhere, and press Play to watch it iterate.`,
        tx`トーラス \(0\le\theta,p<2\pi\) の上の標準写像 \(p'=p+K\sin\theta\)、\(\theta'=\theta+p'\) を \(K=${nt(K, 3)}\) で描いています。青い曲線や雲はそれぞれ 450 回反復した 1 つの軌道です。横切る滑らかな曲線が KAM 円で、摂動を生き延びた蹴られる回転子の不変トーラスであり、\(p\) の障壁になります。金色の軌道は金色の点から始まります。好きな場所へドラッグし、再生を押すと反復の様子が見られます。`));
      const gh = L.h('div', '', ctx.host), ah = L.h('div', '', ctx.host), leg = L.h('div', '', ctx.host);
      const X = [0, TAU], Y = [0, TAU], f = L.fig(gh, { x: X, y: Y, equal: true, maxH: 470, xlabel: tx`\(\theta\)`, ylabel: tx`\(p\)`, piX: true });
      const col = L.colours(), cv = f.raster(() => col.plate, { res: 1, refine: false }), cw = cv.width, chh = cv.height, g2 = cv.getContext('2d');
      const put = (pts, c, a, r) => { g2.fillStyle = `rgb(${col[c].join(',')})`; g2.globalAlpha = a; for (const q of pts) { const px = (q[0] / TAU) * cw, py = (1 - q[1] / TAU) * chh; g2.fillRect(px - r / 2, py - r / 2, r, r); } g2.globalAlpha = 1; };
      const goldM = gold.map((q) => [mod(q[0]), mod(q[1])]);
      const draw = (k) => {
        g2.fillStyle = `rgb(${col.plate.join(',')})`; g2.fillRect(0, 0, cw, chh);
        put(st.bg, 'c1', 0.55, 1.3);
        put(goldM.slice(0, k + 1), 'hl', 0.95, 2.2);
        f.clear('over');
        if (k < N) { const q = goldM[k]; f.dot(q[0], q[1], { c: 'c2', r: 5, layer: 'over' }); }
      };
      st.anim = L.animator(ah, (dt, t, lab) => { const k = Math.min(N, Math.floor((t / 6) ** 1.6 * N)); draw(k); lab.textContent = T(`iteration ${k} of ${N}`, `${N} 回中 ${k} 回目の反復`); return k < N; }, { once: true, initialT: 7, autoplay: false });
      f.handle(th0, p0, { c: 'hl', r: 7, bounds: [0, TAU, 0, TAU], label: T('starting point of the gold orbit', '金色の軌道の出発点'), onDrag: (x, y) => { ctx.set('th0', Math.round(clamp(x, 0, TAU) * 100) / 100, true); ctx.set('p0', Math.round(clamp(y, 0, TAU) * 100) / 100); } });
      L.legend(leg, [{ c: 'c1', kind: 'dot', label: T('40 background orbits', '背景の 40 本の軌道') }, { c: 'hl', kind: 'dot', label: T('the gold orbit', '金色の軌道') }]);
      const trapped = span < 0.999;
      ctx.readout([
        { k: T(tx`kick strength \(K\) against \(K_c=0.9716\)`, tx`蹴りの強さ \(K\) と \(K_c=0.9716\)`), v: tx`\(${nt(K, 3)}\ ${K < K_C ? '<' : '>'}\ K_c\)`, tone: K < K_C ? 'good' : 'warn' },
        { k: T(tx`range of \(p\) explored, in units of \(2\pi\)`, tx`たどった \(p\) の範囲（\(2\pi\) 単位）`), v: tx`\(${nt(span, 2)}\)`, tone: trapped ? 'good' : 'warn' },
        { k: T(tx`mean rotation \(\langle\Delta\theta\rangle/2\pi\)`, tx`平均の回転 \(\langle\Delta\theta\rangle/2\pi\)`), v: tx`\(${nt(rho, 4)}\)`, tone: 'key' },
      ], K < K_C
        ? T(tx`Below \(K_c\) some rotational KAM circles still span the torus, and no orbit can cross them: momentum stays bounded. The last to break is the circle with the golden mean rotation number, \(\rho=(3-\sqrt5)/2\), at \(K_c=0.971635\) (Greene).`, tx`\(K_c\) より下では、トーラスを横切る回転的な KAM 円がまだ残っていて、どの軌道もそれを越えられません。運動量は有界のままです。最後に壊れるのは回転数が黄金比 \(\rho=(3-\sqrt5)/2\) の円で、\(K_c=0.971635\) です（グリーン）。`)
        : T(tx`Above \(K_c\) no rotational KAM circle is left, and a chaotic orbit can wander to any \(p\): over many kicks its momentum diffuses, and the kicked rotor heats up without limit.`, tx`\(K_c\) より上では回転的な KAM 円は残っておらず、カオス的な軌道はどんな \(p\) へもさまよえます。多くの蹴りの間に運動量は拡散し、蹴られる回転子は際限なく熱くなります。`));
    },
  };
})();
