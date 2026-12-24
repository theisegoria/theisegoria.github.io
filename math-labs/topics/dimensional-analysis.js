'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;

  /* ---------------- models (no DOM) ----------------
   * 1. The pendulum. T = sqrt(L/g) Phi(theta0) with Phi = 4 K(sin(theta0/2)), K the complete elliptic integral of the first
   *    kind computed by the arithmetic-geometric mean, K(k) = pi / (2 AGM(1, sqrt(1 - k^2))). The motion itself is integrated
   *    in the dimensionless time tau = t sqrt(g/L), theta'' = -sin theta, by RK4.
   * 2. Buckingham pi. The dimension matrix D (rows M, L, T; one column per variable), its rank by Gaussian elimination, a
   *    rational basis of its null space, and the exponent vector a B1 + b B2 of a chosen product of the basis groups.
   * 3. Ship models. Froude and Reynolds numbers, Froude scaling U_m = U_s / sqrt(lambda), the ITTC-1957 friction line
   *    C_F = 0.075 / (log10 Re - 2)^2, the Wigley hull y = (B/2)(1 - (2x/L)^2)(1 - (z/T)^2), and the crest lines of the Kelvin
   *    pattern from stationary phase: x = n lambda0 cos t (1 + sin^2 t), y = n lambda0 sin t cos^2 t, lambda0 = 2 pi U^2 / g.
   */
  const agm = (a, b) => { for (let i = 0; i < 60 && Math.abs(a - b) > 1e-15 * Math.abs(a); i++) { const m = (a + b) / 2; b = Math.sqrt(a * b); a = m; } return (a + b) / 2; };
  const ellipK = (k) => PI / (2 * agm(1, Math.sqrt(1 - k * k)));
  const Phi = (th0) => 4 * ellipK(Math.sin(Math.abs(th0) / 2));
  const PhiSeries = (th0) => TAU * (1 + (th0 * th0) / 16 + (11 * th0 ** 4) / 3072);
  const period = (len, g, th0) => Math.sqrt(len / g) * Phi(th0);
  const rk4 = (th, w, h) => {
    const f = (a) => -Math.sin(a);
    const k1t = w, k1w = f(th), k2t = w + (h / 2) * k1w, k2w = f(th + (h / 2) * k1t), k3t = w + (h / 2) * k2w, k3w = f(th + (h / 2) * k2t), k4t = w + h * k3w, k4w = f(th + h * k3t);
    return [th + (h / 6) * (k1t + 2 * k2t + 2 * k3t + k4t), w + (h / 6) * (k1w + 2 * k2w + 2 * k3w + k4w)];
  };
  // theta(tau) from rest at th0, sampled at n + 1 points on [0, tauEnd]; each sample takes `sub` RK4 steps
  const swing = (th0, tauEnd, n, sub = 8) => {
    const h = tauEnd / (n * sub); let s = [th0, 0]; const out = [[0, th0, 0]];
    for (let i = 1; i <= n; i++) { for (let j = 0; j < sub; j++) s = rk4(s[0], s[1], h); out.push([i * h * sub, s[0], s[1]]); }
    return out;
  };
  // four times the first time theta reaches 0 (theta is nearly linear there, so the interpolation is accurate)
  const periodRK = (th0, h = 1e-3) => { let s = [th0, 0], t = 0; for (let i = 0; i < 1e7; i++) { const nx = rk4(s[0], s[1], h); if (nx[0] <= 0) return 4 * (t + (h * s[0]) / (s[0] - nx[0])); s = nx; t += h; } return NaN; };
  const energy = (th, w) => (w * w) / 2 - Math.cos(th);
  const WORLDS = [{ en: 'Earth', ja: '地球', g: 9.81 }, { en: 'Moon', ja: '月', g: 1.62 }, { en: 'Mars', ja: '火星', g: 3.71 }, { en: 'Jupiter', ja: '木星', g: 24.79 }];
  const BRASS = 8500;
  const bobRadius = (m) => Math.cbrt((3 * m) / (4 * PI * BRASS));

  // 2. dimension matrices
  const PROBS = [
    { vars: [['T', [0, 0, 1]], ['L', [0, 1, 0]], ['g', [0, 1, -2]], ['m', [1, 0, 0]], [tx`\theta_0`, [0, 0, 0]]], basis: [[2, -1, 1, 0, 0], [0, 0, 0, 0, 1]],
      law: [tx`T=\sqrt{L/g}\;\Phi(\theta_0)`], name: ['the pendulum', '振り子'] },
    { vars: [['F', [1, 1, -2]], [tx`\rho`, [1, -3, 0]], ['U', [0, 1, -1]], ['D', [0, 1, 0]], [tx`\mu`, [1, -1, -1]]], basis: [[1, -1, -2, -2, 0], [0, 1, 1, 1, -1]],
      law: [tx`F=\rho U^2D^2\,f(\mathrm{Re}),\ \ \mathrm{Re}=\rho UD/\mu`], name: ['drag on a sphere', '球の抗力'] },
    { vars: [['R', [0, 1, 0]], ['E', [1, 2, -2]], [tx`\rho`, [1, -3, 0]], ['t', [0, 0, 1]]], basis: [[5, -1, 1, -2]],
      law: [tx`R=C\,(Et^2/\rho)^{1/5}`], name: ['the blast wave', '爆風'] },
    { vars: [['c', [0, 1, -1]], ['g', [0, 1, -2]], [tx`\lambda`, [0, 1, 0]], ['h', [0, 1, 0]]], basis: [[2, -1, -1, 0], [0, 0, -1, 1]],
      law: [tx`c^2=g\lambda\,f(h/\lambda),\ \ f=\tfrac{1}{2\pi}\tanh\tfrac{2\pi h}{\lambda}`], name: ['water waves', '水の波'] },
  ];
  const dimMatrix = (P) => [0, 1, 2].map((i) => P.vars.map((v) => v[1][i]));
  const matVec = (A, x) => A.map((row) => row.reduce((s, a, j) => s + a * x[j], 0));
  // reduced row echelon form; returns {R, pivots}
  const rref = (A) => {
    const R = A.map((r) => r.slice()), m = R.length, n = R[0].length, piv = [];
    let row = 0;
    for (let c = 0; c < n && row < m; c++) {
      let p = row; for (let r = row + 1; r < m; r++) if (Math.abs(R[r][c]) > Math.abs(R[p][c])) p = r;
      if (Math.abs(R[p][c]) < 1e-12) continue;
      [R[row], R[p]] = [R[p], R[row]];
      const d = R[row][c]; for (let k = 0; k < n; k++) R[row][k] /= d;
      for (let r = 0; r < m; r++) if (r !== row && Math.abs(R[r][c]) > 0) { const f = R[r][c]; for (let k = 0; k < n; k++) R[r][k] -= f * R[row][k]; }
      piv.push(c); row++;
    }
    return { R, piv };
  };
  const rank = (A) => rref(A).piv.length;
  const nullBasis = (A) => {
    const { R, piv } = rref(A), n = A[0].length, free = [];
    for (let c = 0; c < n; c++) if (!piv.includes(c)) free.push(c);
    return free.map((f) => { const x = Array(n).fill(0); x[f] = 1; piv.forEach((c, i) => { x[c] = -R[i][f]; }); return x; });
  };
  const combo = (P, a, b) => P.vars.map((_, j) => a * P.basis[0][j] + (P.basis[1] ? b * P.basis[1][j] : 0));
  const powTeX = (s, e) => (e === 1 ? s : `${s}^{${e}}`);
  const groupTeX = (P, x) => {
    const num = [], den = [];
    x.forEach((e, j) => { if (e > 0) num.push(powTeX(P.vars[j][0], e)); if (e < 0) den.push(powTeX(P.vars[j][0], -e)); });
    if (!num.length && !den.length) return '1';
    if (!den.length) return num.join('\\,');
    return `\\dfrac{${num.length ? num.join('\\,') : '1'}}{${den.join('\\,')}}`;
  };

  // 3. ships
  const G0 = 9.81, NU_SEA = 1.1892e-6, NU_FRESH = 1.1386e-6, KNOT = 1852 / 3600;
  const froude = (U, len, g = G0) => U / Math.sqrt(g * len);
  const reynolds = (U, len, nu) => (U * len) / nu;
  const ittc = (Re) => 0.075 / (Math.log10(Re) - 2) ** 2;
  const froudeSpeed = (Us, lam) => Us / Math.sqrt(lam);
  const nuNeeded = (nuS, lam) => nuS * lam ** -1.5;
  const lambda0 = (U, g = G0) => (TAU * U * U) / g;
  const crest = (n, lam0, t) => [n * lam0 * Math.cos(t) * (1 + Math.sin(t) ** 2), n * lam0 * Math.sin(t) * Math.cos(t) ** 2];
  // phase of the stationary wave of direction t at the point (x, y) behind the source, and its t-derivative
  const kelvinPhase = (x, y, t, U, g = G0) => (g / (U * U)) * (x / Math.cos(t) - (y * Math.sin(t)) / Math.cos(t) ** 2);
  const WEDGE = Math.asin(1 / 3);
  const wigley = (x, z, Lh, B, Td) => (B / 2) * (1 - (2 * x / Lh) ** 2) * (1 - (Math.min(z, 0) / Td) ** 2);

  const M = { agm, ellipK, Phi, PhiSeries, period, rk4, swing, periodRK, energy, WORLDS, bobRadius, PROBS, dimMatrix, matVec, rref, rank, nullBasis, combo, groupTeX,
    G0, NU_SEA, NU_FRESH, KNOT, froude, reynolds, ittc, froudeSpeed, nuNeeded, lambda0, crest, kelvinPhase, WEDGE, wigley };
  (window.LabModels = window.LabModels || {})['dimensional-analysis'] = M;

  const fm = (x, d = 4) => L.fmt(x, d);
  const sciTeX = (x, d = 3) => { if (!Number.isFinite(x) || x === 0) return '0'; const e = Math.floor(Math.log10(Math.abs(x))), m = x / 10 ** e; return `${m.toFixed(d - 1)}\\times10^{${e}}`; };

  /* ================= 1. the pendulum (3D) ================= */
  const HP = 2.3, STEEL = '#b9bec5', BRASSC = '#c8a04c', LENS = [0.5, 1, 2], LDASH = ['2 3', false, '7 4'], WCOL = ['c1', 'c2', 'c3', 'c4'];
  const DUR_SPAN = 2; // periods shown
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
  const PDIR = [0.42, -1, 0.2], PASP = 0.95;
  const pendPts = (len, th0) => { const top = HP + Math.max(0.12, -len * Math.cos(th0) + 0.2), wd = Math.max(0.3, len * (th0 >= PI / 2 ? 1 : Math.sin(th0)) + 0.14), low = len < 0.7 ? HP - 2.6 * len - 0.48 : -0.04; return [[-wd, 0, HP - len * 0.5], [wd, 0, HP - len * 0.5], [0, 0, top], [0, 0, HP - len - 0.2], ...(low < 0 ? [[-0.42, -0.27, low], [0.42, -0.27, low], [0.42, 0.27, 0]] : [[0, 0, low]])]; };
  D['da-pendulum'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      if (!st.side) st.side = 1;
      const len = clamp(v.len, 0.25, 2), wi = clamp(Math.round(v.planet), 0, 3), g = WORLDS[wi].g, th0 = clamp(v.th0, 5, 170) * DEG, mass = clamp(v.mass, 0.2, 5), view = Math.round(v.view);
      const sc = Math.sqrt(len / g), Ph = Phi(th0), Tp = sc * Ph, T0 = sc * TAU, rb = bobRadius(mass);
      const tauEnd = DUR_SPAN * Ph, NS = 480, sw = swing(th0, tauEnd, NS), tEnd = tauEnd * sc;
      const thetaAt = (t) => { const s = clamp(t / tEnd, 0, 1) * NS, i = Math.min(NS - 1, Math.floor(s)), f = s - i; return sw[i][1] * (1 - f) + sw[i + 1][1] * f; };
      st.cur = { len, th0, rb };

      /* --- right column: theta(t) and the collapse --- */
      st.g2.replaceChildren();
      L.setText(L.h('p', 'lab-cap', st.g2), T(tx`The swing \(\theta(t)\) over two periods: the exact motion (blue, RK4) against the small-angle motion \(\theta_0\cos\big(t\sqrt{g/L}\big)\) (orange, dashed). Large swings are slower, so the two drift apart. Play runs it in real time on ${WORLDS[wi].en === 'Moon' ? 'the Moon' : WORLDS[wi].en}.`,
        tx`2 周期分の振れ \(\theta(t)\) です。正確な運動（青、RK4）と、小さな振れの運動 \(\theta_0\cos\big(t\sqrt{g/L}\big)\)（オレンジの破線）を比べています。大きな振れは遅いので、2 つはずれていきます。再生すると${WORLDS[wi].ja}での実時間で動きます。`));
      const A = th0 / DEG, fa = L.fig(L.h('div', '', st.g2), { x: [0, tEnd], y: [-1.22 * A, 1.22 * A], aspect: 0.46, maxH: 230, xlabel: tx`\(t\) (s)`, ylabel: tx`\(\theta\) (°)` });
      fa.hline(0, { c: 'muted', w: 1, layer: 'under' });
      fa.line(L.sample(0, tEnd, 400, (t) => [t, A * Math.cos(t / sc)]), { c: 'c2', w: 1.8, dash: '6 4' });
      fa.line(sw.map(([tau, th]) => [tau * sc, th / DEG]), { c: 'c1', w: 2.4 });
      for (let k = 1; k <= DUR_SPAN; k++) fa.vline(k * Tp, { c: 'c1', w: 1, dash: '2 3', op: 0.6, layer: 'under' });

      L.setText(L.h('p', 'lab-cap', st.g2), view === 0
        ? T(tx`Raw periods \(T\) of twelve pendulums (lengths \(0.5\), \(1\), \(2\) m on four worlds, log scale) against the amplitude \(\theta_0\). Switch to scaled periods to see them collapse.`, tx`12 個の振り子（長さ \(0.5\)、\(1\)、\(2\) m、4 つの天体）の周期 \(T\) そのものを、振幅 \(\theta_0\) に対して対数目盛で描いています。無次元化した周期に切り替えると重なります。`)
        : T(tx`The same twelve pendulums, each period divided by \(\sqrt{L/g}\): every point falls on the one curve \(\Phi(\theta_0)=4K(\sin\tfrac{\theta_0}{2})\) (ink). Dashed: \(2\pi\); dotted: the series to \(\theta_0^4\).`, tx`同じ 12 個の振り子の周期を \(\sqrt{L/g}\) で割ったものです。すべての点が 1 本の曲線 \(\Phi(\theta_0)=4K(\sin\tfrac{\theta_0}{2})\)（黒）に乗ります。破線は \(2\pi\)、点線は \(\theta_0^4\) までの級数です。`));
      const pend = []; LENS.forEach((l, li) => WORLDS.forEach((w, wj) => pend.push({ l, g: w.g, li, wj, i: pend.length })));
      if (view === 0) {
        const fb = L.fig(L.h('div', '', st.g2), { x: [0, 175], y: [Math.log10(0.7), Math.log10(25)], aspect: 0.62, maxH: 300, xlabel: tx`\(\theta_0\) (°)`, ylabel: tx`\(T\) (s)`,
          ticksX: [[0, '0'], [45, '45'], [90, '90'], [135, '135'], [170, '170']], ticksY: [0.7, 1, 2, 5, 10, 20].map((y) => [Math.log10(y), String(y)]) });
        pend.forEach((p) => {
          fb.line(L.sample(1, 172, 90, (a) => [a, Math.log10(period(p.l, p.g, a * DEG))]), { c: WCOL[p.wj], w: 1.7, dash: LDASH[p.li] });
          for (let k = 0; k < 3; k++) { const a = 9 + 4.4 * (p.i + 12 * k); if (a < 170) fb.dot(a, Math.log10(period(p.l, p.g, a * DEG)), { c: WCOL[p.wj], r: 3, layer: 'main' }); }
        });
        fb.dot(A, Math.log10(Tp), { c: 'hl', r: 6.5, layer: 'main' });
      } else {
        const fb = L.fig(L.h('div', '', st.g2), { x: [0, 175], y: [5.6, 16.4], aspect: 0.62, maxH: 300, xlabel: tx`\(\theta_0\) (°)`, ylabel: tx`\(T\sqrt{g/L}\)`,
          ticksX: [[0, '0'], [45, '45'], [90, '90'], [135, '135'], [170, '170']] });
        fb.hline(TAU, { c: 'muted', w: 1.4, dash: '6 4', layer: 'under' });
        fb.line(L.sample(1, 172, 200, (a) => [a, PhiSeries(a * DEG)]).filter((p) => p[1] < 16.4), { c: 'muted', w: 1.4, dash: '1.5 3' });
        fb.line(L.sample(0.5, 172, 300, (a) => [a, Phi(a * DEG)]), { c: 'ink', w: 2.4 });
        pend.forEach((p) => { for (let k = 0; k < 3; k++) { const a = 9 + 4.4 * (p.i + 12 * k); if (a < 170) fb.dot(a, period(p.l, p.g, a * DEG) / Math.sqrt(p.l / p.g), { c: WCOL[p.wj], r: 3.4, layer: 'main' }); } });
        fb.dot(A, Ph, { c: 'hl', r: 6.5, layer: 'main' });
        fb.text(4, TAU, tx`\(2\pi\)`, { anchor: 'start', dy: -8, small: true, layer: 'main' });
      }
      L.legend(st.leg, [
        ...WORLDS.map((w, i) => ({ c: WCOL[i], label: T(tx`${w.en}, \(g=${w.g}\ \mathrm{m/s^2}\)`, tx`${w.ja}、\(g=${w.g}\ \mathrm{m/s^2}\)`) })),
        { c: 'hl', kind: 'dot', label: T('this pendulum', 'この振り子') },
      ]);

      // the animator: the bob swings in real time; the static frame is the finished run
      st.anim = L.animator(st.g2, (dt, t, lab) => {
        const tt = Math.min(t, tEnd), th = thetaAt(tt);
        fa.clear('over');
        fa.vline(tt, { c: 'hl', w: 1.2, op: 0.6, layer: 'over' });
        fa.dot(tt, th / DEG, { c: 'hl', r: 6, layer: 'over' });
        st.setAngle?.(st.side * th);
        L.setText(lab, T(tx`\(t=${fm(tt, 3)}\) s, \(\theta=${fm(th / DEG, 3)}^\circ\)`, tx`\(t=${fm(tt, 3)}\) 秒、\(\theta=${fm(th / DEG, 3)}^\circ\)`));
        return t < tEnd;
      }, { autoplay: false, once: true, initialT: 1e6, duration: tEnd, playLabel: T('Play: swing', '再生：振る') });

      ctx.readout([
        { k: T('world', '天体'), v: T(tx`${WORLDS[wi].en}, \(g=${g}\ \mathrm{m/s^2}\)`, tx`${WORLDS[wi].ja}、\(g=${g}\ \mathrm{m/s^2}\)`) },
        { k: tx`\(\sqrt{L/g}\)`, v: `${fm(sc, 4)} s` },
        { k: tx`\(\Phi(\theta_0)=4K(\sin\tfrac{\theta_0}{2})\)`, v: fm(Ph, 5), tone: 'key' },
        { k: tx`\(T=\sqrt{L/g}\,\Phi\)`, v: `${fm(Tp, 4)} s`, tone: 'key' },
        { k: tx`\(2\pi\sqrt{L/g}\)`, v: `${fm(T0, 4)} s` },
        { k: tx`\(T/T_0\)`, v: fm(Ph / TAU, 4), tone: Ph / TAU > 1.05 ? 'warn' : 'good' },
        { k: tx`\(m\)`, v: `${fm(mass, 2)} kg` },
      ], T(tx`Change the mass: the bob grows (solid brass, radius \(${fm(rb * 100, 2)}\) cm) but the period does not move, because \(m\) is the only variable carrying \(\mathsf M\). Change the world or the length: \(T\) changes but \(\Phi\) does not.`,
        tx`質量を変えてみてください。おもりは大きくなります（中身の詰まった真鍮、半径 \(${fm(rb * 100, 2)}\) cm）が、周期は動きません。\(\mathsf M\) をもつ変数が \(m\) だけだからです。天体や長さを変えると \(T\) は変わりますが、\(\Phi\) は変わりません。`));

      /* --- left column: the pendulum on its stand --- */
      const cap1 = () => L.setText(st.cap1, st.flat
        ? T(tx`Side view. Drag the gold knob below the bob to set the amplitude \(\theta_0\).`, tx`横から見た図です。おもりの下の金色のつまみをドラッグして振幅 \(\theta_0\) を決めてください。`)
        : T(tx`A pendulum on a ${HP} m laboratory stand, drawn to scale in meters: a steel pivot, a thin rod of length \(L\), a solid brass bob of mass \(m\). The gold arc is the amplitude \(\theta_0\). Drag the gold knob below the bob to pull it aside; Play releases it.`,
          tx`高さ ${HP} m の実験用スタンドに吊るした振り子を、メートル単位の実寸で描いています。鋼のピボット、長さ \(L\) の細い棒、質量 \(m\) の中身の詰まった真鍮のおもりです。金色の弧が振幅 \(\theta_0\) です。おもりの下の金色のつまみをドラッグして引き寄せ、再生で放してください。`));
      cap1();
      const setTh = (deg, side) => { st.side = side; ctx.set('th0', clamp(Math.round(deg), 5, 170)); };
      const drawFlat = () => {
        st.v3.replaceChildren();
        const c = st.cur, f = L.fig(st.v3, { x: [-2.2, 2.2], y: [-0.1, HP + 0.15], equal: true, maxH: 420, axes: false, grid: false });
        const bx = st.side * c.len * Math.sin(c.th0), bz = HP - c.len * Math.cos(c.th0);
        f.seg([-0.45, 0], [0.45, 0], { c: 'ink', w: 3 }); f.seg([0, 0], [0, HP], { c: 'muted', w: 2 });
        f.line(L.sample(-c.th0, c.th0, 80, (a) => [c.len * Math.sin(a), HP - c.len * Math.cos(a)]), { c: 'muted', w: 1, dash: '3 3' });
        f.seg([0, HP], [0, HP - c.len], { c: 'muted', w: 1, dash: '4 4' });
        f.seg([0, HP], [bx, bz], { c: 'ink', w: 1.6 });
        f.circle(bx, bz, Math.max(c.rb, 0.035), { c: 'c2', fill: 'c2', fo: 0.7 });
        f.text(0.3 * st.side * Math.sin(c.th0 / 2), HP - 0.3 * Math.cos(c.th0 / 2), tx`\(\theta_0\)`, { anchor: 'middle', small: true });
        f.handle(bx * 1.08, HP - c.len * Math.cos(c.th0) * 1.08, { c: 'hl', label: T('amplitude', '振幅'), onDrag: (x, y) => { const a = Math.atan2(x, HP - y) / DEG; setTh(Math.abs(a), a < 0 ? -1 : 1); } });
      };
      L.view3d(ctx, v, {
        host: st.v3, aspect: PASP, maxH: 540, ...fitView(pendPts(len, th0), PDIR, 27, PASP, 0.88), fov: 27,
        label: T('3D pendulum on a laboratory stand. Drag to rotate; drag the gold knob to set the amplitude.', '実験用スタンドの振り子の 3D 図。ドラッグで回転、金色のつまみで振幅を決められます。'),
        init(S) {
          st.flat = false; cap1(); S.backdrop(); st.fitKey = undefined; st.refit = () => st.apply?.();
          const steel = { metal: 0.9, rough: 0.28, coat: 0.25 };
          S.box([0.8, 0.5, 0.04], [0, 0, 0.02], { c: '#3d4148', metal: 0.5, rough: 0.45, opacity: 1 });
          [-0.18, 0.18].forEach((y) => { S.tube([[0, y, 0.04], [0, y, HP + 0.02]], { r: 0.012, radial: 24, c: STEEL, ...steel }); const nut = new S.THREE.Mesh(new S.THREE.CylinderGeometry(0.026, 0.026, 0.024, 6).rotateX(PI / 2), S.mat('#2c2f34', { metal: 0.6, rough: 0.4 })); nut.position.set(0, y, 0.052); nut.castShadow = true; S.add(nut); });
          S.tube([[0, -0.2, HP], [0, 0.2, HP]], { r: 0.014, radial: 24, c: STEEL, ...steel });
          S.sphere([0, 0, HP], 0.022, { c: '#8c9199', metal: 0.95, rough: 0.2 });
          st.rod = S.tube([[0, 0, HP], [0, 0, HP - 1]], { r: 0.0045, c: '#aeb4bb', ...steel });
          st.bob = S.sphere([0, 0, HP - 1], 1, { c: BRASSC, metal: 0.92, rough: 0.27, coat: 0.3 });
          const pale = S.colour('muted').clone().lerp(S.colour('plate'), S.dark ? 0.25 : 0.4);
          st.vert = S.lines([[[0, 0, HP], [0, 0, HP - 1]]], { c: pale, opacity: 1, w: 1.5 });
          st.path = S.polyline([[0, 0, 0], [0, 0, 0]], { c: pale, opacity: 1, w: 1.6 });
          st.arc = S.tube([[0, 0, HP], [0, 0, HP - 0.1]], { r: 0.006, c: 'hl', glow: 0.25 });
          st.thLab = S.label(tx`\(\theta_0\)`, [0, 0, HP], { small: true, align: 'middle', dy: 8, to: [0, 0, HP] });
          st.Llab = S.label(tx`\(L\)`, [0, 0, HP], { small: true, align: 'middle', dy: 8, to: [0, 0, HP] });
          st.knob = S.handle([0, -0.03, HP - 1], { c: 'hl', r: 0.03, plane: [[0, 1, 0], [0, -0.03, 0]], onDrag: (q) => {
            const a = Math.atan2(q.x, HP - q.z) / DEG; setTh(Math.abs(a), a < 0 ? -1 : 1);
            const c = st.cur, r = c.len + c.rb + 0.05; return [st.side * r * Math.sin(c.th0), -0.03, HP - r * Math.cos(c.th0)];
          } });
          st.knob.castShadow = false;
          st.setAngle = (th) => {
            const c = st.cur, bx = c.len * Math.sin(th), bz = HP - c.len * Math.cos(th), r = c.len + c.rb + 0.05;
            st.rod.update([[0, 0, HP], [bx, 0, bz]]);
            st.bob.scale.setScalar(c.rb); st.bob.at([bx, 0, bz]);
            st.knob.at([r * Math.sin(th), -0.03, HP - r * Math.cos(th)]);
            S.invalidate();
          };
          st.apply = () => {
            const c = st.cur, s = st.side, wide = c.th0 >= PI / 2 ? Math.round(c.th0 / DEG / 10) : Math.round(c.th0 / DEG / 15);
            keepFramed(S, st, `${c.len}|${wide}`, pendPts(c.len, c.th0), PDIR, 27, PASP, 0.88);
            st.vert.update([[[0, 0, HP], [0, 0, HP - c.len - 0.08]]]);
            st.path.update(L.seq(81, (i) => { const a = -c.th0 + (2 * c.th0 * i) / 80; return [c.len * Math.sin(a), 0.002, HP - c.len * Math.cos(a)]; }));
            const ra = Math.min(0.3, 0.55 * c.len);
            st.arc.update(L.seq(41, (i) => { const a = (s * c.th0 * i) / 40; return [ra * Math.sin(a), -0.01, HP - ra * Math.cos(a)]; }));
            const lo = ra + 0.05 + 0.05 * Math.max(1, c.len); const am = [s * ra * Math.sin(c.th0 / 2), -0.01, HP - ra * Math.cos(c.th0 / 2)];
            if (c.th0 < 0.45) st.thLab.point(am).set([-s * (0.08 + 0.14 * c.len), 0, HP - ra * 0.75]); else st.thLab.point(null).set([s * lo * Math.sin(c.th0 / 2), 0, HP - lo * Math.cos(c.th0 / 2)]);
            { const u = 0.62 * c.len, o = 0.09 + 0.05 * c.len, m = [s * u * Math.sin(c.th0), 0, HP - u * Math.cos(c.th0)]; st.Llab.point(m).set([m[0] + s * o * Math.cos(c.th0), 0, m[2] + o * Math.sin(c.th0)]); }
            st.setAngle(s * c.th0);
          };
          st.apply();
          S.fitStage?.();
        },
        update() { st.apply?.(); },
        fallback() { st.flat = true; setTimeout(() => { cap1(); drawFlat(); }, 0); },
      });
      if (st.flat) drawFlat();
    },
  };

  /* ================= 2. Buckingham pi as a null space ================= */
  const VCOL = ['c1', 'c2', 'c3', 'c4', 'muted'], DNAME = ['M', 'L', 'T'];
  const tnum = (x) => (x < 0 ? `\\(-${-x}\\)` : `\\(${x}\\)`);
  D['da-nullspace'] = {
    render(ctx, v) {
      const pi = clamp(Math.round(v.prob), 0, 3), P = PROBS[pi], n = P.vars.length, two = P.basis.length > 1;
      const a = clamp(Math.round(v.a), -3, 3), b = two ? clamp(Math.round(v.b), -3, 3) : 0;
      const Dm = dimMatrix(P), r = rank(Dm), x = combo(P, a, b), Dx = matVec(Dm, x);
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);

      // the dimension matrix, the exponent vector and Dx
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The dimension matrix \(D\) of ${P.name[0]}: one column per variable, one row per base dimension. The gold row is the exponent vector \(x\) of the chosen group, and the last column is \(Dx\), always \(0\). Rank \(r=${r}\), so \(${n}-${r}=${n - r}\) independent group${n - r > 1 ? 's' : ''}.`,
        tx`${P.name[1]}の次元行列 \(D\) です。変数ごとに 1 列、基本次元ごとに 1 行です。金色の行は選んだ無次元数の指数ベクトル \(x\) で、最後の列は \(Dx\)、つねに \(0\) です。階数は \(r=${r}\) なので、独立な無次元数は \(${n}-${r}=${n - r}\) 個です。`));
      const W = n + 2.4, ft = L.fig(L.h('div', '', c1), { x: [0, W], y: [0, 5], aspect: 0.62, maxH: 320, axes: false, grid: false });
      const X = (j) => 1.3 + j, YR = [3.45, 2.65, 1.85], YX = 0.85, YH = 4.35;
      ft.rect(0.75, YX - 0.36, n + 0.1, 0.72, { c: 'hl', fill: 'hl', fo: 0.16, nostroke: true, layer: 'under' });
      ft.seg([0.75, 1.35], [W - 0.1, 1.35], { c: 'muted', w: 1 }); ft.seg([0.75, 3.95], [W - 0.1, 3.95], { c: 'muted', w: 1 });
      ft.seg([n + 0.95, 0.4], [n + 0.95, 4.7], { c: 'muted', w: 1, dash: '3 3' });
      P.vars.forEach(([s], j) => ft.text(X(j), YH, `\\(${s}\\)`, { anchor: 'middle', c: VCOL[j], layer: 'main' }));
      ft.text(n + 1.6, YH, tx`\(Dx\)`, { anchor: 'middle', layer: 'main' });
      DNAME.forEach((d, i) => {
        ft.text(0.4, YR[i], `\\(\\mathsf{${d}}\\)`, { anchor: 'middle', dy: 10, c: 'muted', layer: 'main' });
        P.vars.forEach((vv, j) => { const e = Dm[i][j]; if (e) ft.rect(X(j) - 0.38, YR[i] - 0.3, 0.76, 0.6, { c: 'c1', fill: 'c1', fo: 0.08, nostroke: true, layer: 'under' }); ft.text(X(j), YR[i], tnum(e), { anchor: 'middle', dy: 10, c: e ? 'ink' : 'muted', layer: 'main' }); });
        ft.text(n + 1.6, YR[i], tnum(Dx[i]), { anchor: 'middle', dy: 10, c: 'c3', layer: 'main' });
      });
      ft.text(0.4, YX, tx`\(x\)`, { anchor: 'middle', dy: 10, c: 'hl', layer: 'main' });
      x.forEach((e, j) => ft.text(X(j), YX, tnum(e), { anchor: 'middle', dy: 10, layer: 'main' }));
      const g1 = groupTeX(P, P.basis[0]), g2 = two ? groupTeX(P, P.basis[1]) : null, gx = groupTeX(P, x);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Basis: \(\Pi_1=${g1}\)${two ? tx`, \(\Pi_2=${g2}\)` : ''}. The theorem turns the unknown law into ${P.law[0].includes('C\\,') ? 'one with a single constant' : 'one with a function of fewer variables'}: \(${P.law[0]}\).`,
        tx`基底は \(\Pi_1=${g1}\)${two ? tx`、\(\Pi_2=${g2}\)` : ''} です。定理によって、未知の法則は${P.law[0].includes('C\\,') ? '定数ひとつだけを含む式' : 'より少ない変数の関数を含む式'}になります：\(${P.law[0]}\)。`));

      // the lattice of groups
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The lattice of dimensionless groups \(\Pi_1^a${two ? tx`\Pi_2^b` : ''}\). Drag the gold point. The chosen group is \(\Pi=${gx}\).`,
        tx`無次元数の格子 \(\Pi_1^a${two ? tx`\Pi_2^b` : ''}\) です。金色の点をドラッグしてください。選んだ無次元数は \(\Pi=${gx}\) です。`));
      const fl = L.fig(L.h('div', '', c2), two ? { x: [-3.6, 3.6], y: [-3.6, 3.6], equal: true, maxH: 300, xlabel: tx`\(a\)`, ylabel: tx`\(b\)`, ticksX: [-3, -2, -1, 0, 1, 2, 3].map((k) => [k, String(k)]), ticksY: [-3, -2, -1, 0, 1, 2, 3].map((k) => [k, String(k)]) }
        : { x: [-3.6, 3.6], y: [-1, 1], aspect: 0.22, maxH: 120, xlabel: tx`\(a\)`, ticksX: [-3, -2, -1, 0, 1, 2, 3].map((k) => [k, String(k)]), ticksY: [[0, '0']] });
      for (let i = -3; i <= 3; i++) for (let j = two ? -3 : 0; j <= (two ? 3 : 0); j++) fl.dot(i, j, { c: 'muted', r: 3.2, layer: 'under' });
      fl.arrow([0, 0], [1, 0], { c: 'c1', w: 2.4 }); fl.text(1, 0, tx`\(\Pi_1\)`, { anchor: 'start', dx: 6, dy: 14, c: 'c1', small: true, layer: 'main' });
      if (two) { fl.arrow([0, 0], [0, 1], { c: 'c3', w: 2.4 }); fl.text(0, 1, tx`\(\Pi_2\)`, { anchor: 'start', dx: 6, dy: -4, c: 'c3', small: true, layer: 'main' }); }
      if (a || b) fl.seg([0, 0], [a, b], { c: 'hl', w: 1.4, dash: '4 3', layer: 'under' });
      fl.handle(a, b, { c: 'hl', label: T('exponents a and b', '指数 a と b'), bounds: [-3, 3, two ? -3 : 0, two ? 3 : 0], ...(two ? {} : { axis: 'x' }), onDrag: (px, py) => {
        const na = clamp(Math.round(px), -3, 3), nb = two ? clamp(Math.round(py), -3, 3) : 0;
        if (na !== a) ctx.set('a', na, two && nb !== b); if (two && nb !== b) ctx.set('b', nb);
      } });

      // the balance: for each base dimension, the positive and negative powers cancel
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The balance. For each base dimension the upper bar stacks the positive contributions \(x_jD_{ij}\) and the lower bar the negative ones; equal lengths mean that dimension cancels.`,
        tx`釣り合いの図です。基本次元ごとに、上の棒は正の寄与 \(x_jD_{ij}\) を、下の棒は負の寄与を積み上げています。長さが等しければ、その次元は打ち消し合っています。`));
      const contrib = [0, 1, 2].map((i) => P.vars.map((_, j) => x[j] * Dm[i][j]));
      const smax = Math.max(4, ...contrib.map((cs) => cs.filter((c) => c > 0).reduce((s, c) => s + c, 0)));
      const fbz = L.fig(L.h('div', '', c2), { x: [-0.9, smax + 0.5], y: [0.35, 3.65], aspect: 0.42, maxH: 200, grid: false, ticksY: [[3, 'M'], [2, 'L'], [1, 'T']], ticksX: L.seq(Math.floor(smax) + 1, (k) => [k, String(k)]) });
      contrib.forEach((cs, i) => {
        const y = 3 - i; let p = 0, q = 0;
        cs.forEach((c, j) => {
          if (c > 0) { fbz.rect(p, y + 0.04, c, 0.3, { c: VCOL[j], fill: VCOL[j], fo: 0.5, w: 1 }); if (c >= 0.8) fbz.text(p + c / 2, y + 0.19, `\\(${P.vars[j][0]}\\)`, { anchor: 'middle', dy: 9, small: true, layer: 'main' }); p += c; }
          if (c < 0) { fbz.rect(q, y - 0.34, -c, 0.3, { c: VCOL[j], fill: VCOL[j], fo: 0.35, w: 1 }); if (-c >= 0.8) fbz.text(q - c / 2, y - 0.19, `\\(${P.vars[j][0]}\\)`, { anchor: 'middle', dy: 9, small: true, layer: 'main' }); q -= c; }
        });
        fbz.text(-0.45, y + 0.19, tx`\(+\)`, { anchor: 'middle', dy: 9, c: 'muted', small: true }); fbz.text(-0.45, y - 0.19, tx`\(-\)`, { anchor: 'middle', dy: 9, c: 'muted', small: true });
      });
      L.legend(ctx.host, P.vars.map(([s], j) => ({ c: VCOL[j], kind: 'fill', label: `\\(${s}\\)` })));
      const nb = nullBasis(Dm);
      ctx.readout([
        { k: T('variables', '変数の数'), v: tx`\(n=${n}\)` },
        { k: tx`\(\operatorname{rank}D\)`, v: tx`\(r=${r}\)` },
        { k: T('groups', '無次元数の数'), v: tx`\(n-r=${n - r}\)`, tone: nb.length === P.basis.length ? 'good' : 'warn' },
        { k: tx`\(\Pi_1^{${a}}${two ? tx`\Pi_2^{${b}}` : ''}\)`, v: `\\(${gx}\\)`, tone: 'key' },
        { k: tx`\(Dx\)`, v: `\\((${Dx.join(',')})\\)`, tone: Dx.every((d) => d === 0) ? 'good' : 'warn' },
      ], a === 0 && b === 0 ? T('The zero vector gives the trivial group 1. Every other lattice point is a genuine dimensionless group, and any two that are independent span the same lattice up to rational multiples.', '零ベクトルは自明な無次元数 1 を与えます。ほかの格子点はどれも本物の無次元数で、独立な 2 つを選べば有理数倍を除いて同じ格子を張ります。')
        : T(tx`Multiplying groups adds exponent vectors, and \(D(x+y)=Dx+Dy=0\): the groups are closed under products and powers, which is why there is freedom in the choice of basis.`, tx`無次元数を掛けると指数ベクトルが足され、\(D(x+y)=Dx+Dy=0\) です。無次元数は積とべきについて閉じていて、基底の選び方に自由があるのはこのためです。`));
    },
  };

  /* ================= 3. the towing tank (3D) ================= */
  const HL = 2, HB = HL / 10, HT = HL / 16, FB = 0.07, TW = 2, X0W = -6.2, X1W = 2;
  const WAX = '#e2d2a3', WATER = '#2c6a7e', CONC = '#9a9ea3', CARR = '#c3c8ce';
  const halfBeam = (x, z) => wigley(x, z, HL, HB, HT);
  const crestSegs = (Fr, xb) => {
    // every crest that fits in the tank, or every m-th one when they crowd closer than the eye can part them
    const l0 = TAU * Fr * Fr * HL, N = Math.max(1, Math.floor((xb - X0W) / l0)), m = Math.max(1, Math.ceil(N / 42)), segs = [];
    for (let n = m; n <= N; n += m) {
      let prev = null;
      for (let i = 0; i <= 120; i++) {
        const t = -PI / 2 + 0.004 + ((PI - 0.008) * i) / 120, [dx, dy] = crest(n, l0, t), X = xb - dx, Y = dy;
        const p = Math.abs(Y) < TW - 0.03 && X > X0W + 0.02 ? [X, Y, 0.004] : null;
        if (p && prev) segs.push([prev, p]);
        prev = p;
      }
    }
    return { segs, l0, N, m };
  };
  D['da-ship'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const Ls = clamp(v.Ls, 50, 350), Us = clamp(v.Vk, 5, 30) * KNOT, lam = clamp(v.lam, 10, 60), Um = clamp(v.Um, 0.2, 5), Lm = Ls / lam;
      const FrS = froude(Us, Ls), FrM = froude(Um, Lm), ReS = reynolds(Us, Ls, NU_SEA), ReM = reynolds(Um, Lm, NU_FRESH), Uf = froudeSpeed(Us, lam);
      const ReF = reynolds(Uf, Lm, NU_FRESH), CFm = ittc(ReM), CFs = ittc(ReS);
      st.cur = { FrM }; const skip = crestSegs(FrM, HL / 2).m;

      /* --- the charts --- */
      st.g2.replaceChildren();
      L.setText(L.h('p', 'lab-cap', st.g2), T(tx`Ship (orange) and model (gold) in the \((\mathrm{Re},\mathrm{Fr})\) plane. As the towing speed varies, the model moves along the blue curve; it can reach the ship's Froude number (dashed) but at a Reynolds number about \(${Math.round(ReS / ReF)}\) times smaller. Drag the gold point.`,
        tx`\((\mathrm{Re},\mathrm{Fr})\) 平面上の船（オレンジ）と模型（金色）です。曳航速度を変えると、模型は青い曲線に沿って動きます。船のフルード数（破線）には届きますが、そのときのレイノルズ数はおよそ \(${Math.round(ReS / ReF)}\) 分の 1 です。金色の点をドラッグしてください。`));
      const XR = [5, 10], YR = [0, 0.8];
      const f1 = L.fig(L.h('div', '', st.g2), { x: XR, y: YR, aspect: 0.62, maxH: 300, xlabel: tx`\(\mathrm{Re}\)`, ylabel: tx`\(\mathrm{Fr}\)`, pad: { l: 40, r: 22, t: 14, b: 46 }, ticksX: [5, 6, 7, 8, 9, 10].map((e) => [e, '']) });
      const curve = L.sample(Math.log10(0.2), Math.log10(5), 200, (lu) => { const u = 10 ** lu; return [Math.log10(reynolds(u, Lm, NU_FRESH)), froude(u, Lm)]; }).filter((p) => p[1] <= YR[1] && p[0] >= XR[0] && p[0] <= XR[1]);
      const powers = (f) => { for (let e = 5; e <= 10; e++) f.text(e, f.y[0], tx`\(10^{${e}}\)`, { small: true, c: 'muted', dy: 24 }); };
      powers(f1); f1.hline(FrS, { c: 'c2', w: 1.4, dash: '6 4', layer: 'under' });
      f1.line(curve, { c: 'c1', w: 2.4 });
      const xF = Math.log10(ReF), xS = Math.log10(ReS);
      if (FrS <= YR[1] && xF >= XR[0]) { f1.dot(xF, FrS, { c: 'c1', r: 4.5, hollow: true, layer: 'main' }); f1.seg([xF, FrS], [Math.min(xS, XR[1]), FrS], { c: 'c2', w: 3, op: 0.35, layer: 'under' }); f1.text((xF + Math.min(xS, XR[1])) / 2, FrS, tx`\(\times${Math.round(ReS / ReF)}\)`, { anchor: 'middle', dy: -9, small: true, c: 'c2', layer: 'main' }); }
      if (xS <= XR[1] && FrS <= YR[1]) { f1.dot(xS, FrS, { c: 'c2', r: 7, layer: 'main' }); f1.text(xS, FrS, T('ship', '船'), { anchor: 'end', dx: -10, dy: 16, small: true, layer: 'main' }); }
      const xM = Math.log10(ReM);
      f1.handle(clamp(xM, XR[0], XR[1]), clamp(FrM, YR[0], YR[1]), { c: 'hl', axis: 'x', bounds: [XR[0], XR[1], YR[0], YR[1]], label: T('model towing speed', '模型の曳航速度'), onDrag: (x) => { const u = (10 ** x * NU_FRESH) / Lm; ctx.set('Um', Math.round(clamp(u, 0.2, 5) * 100) / 100); } });

      L.setText(L.h('p', 'lab-cap', st.g2), T(tx`The ITTC-1957 friction line \(C_F=0.075/(\log_{10}\mathrm{Re}-2)^2\). Froude's method measures the model's total resistance, subtracts \(C_F\) at the model's Reynolds number and adds it back at the ship's: the drop \(\Delta C_F\) (gold) is the correction.`,
        tx`ITTC-1957 の摩擦の式 \(C_F=0.075/(\log_{10}\mathrm{Re}-2)^2\) です。フルードの方法では模型の全抵抗を測り、模型のレイノルズ数での \(C_F\) を引き、船のレイノルズ数での値を足し戻します。その差 \(\Delta C_F\)（金色）が補正です。`));
      const f2 = L.fig(L.h('div', '', st.g2), { x: XR, y: [0, 10], aspect: 0.47, maxH: 230, xlabel: tx`\(\mathrm{Re}\)`, ylabel: tx`\(10^3\,C_F\)`, pad: { l: 40, r: 22, t: 14, b: 46 }, ticksX: [5, 6, 7, 8, 9, 10].map((e) => [e, '']), ticksY: [0, 2, 4, 6, 8].map((k) => [k, String(k)]) });
      powers(f2); f2.line(L.sample(5, 10, 200, (x) => [x, 1e3 * ittc(10 ** x)]), { c: 'c3', w: 2.4 });
      const xm2 = clamp(xM, XR[0], XR[1]), xs2 = clamp(xS, XR[0], XR[1]);
      f2.seg([xm2, 1e3 * CFm], [xs2, 1e3 * CFm], { c: 'muted', w: 1, dash: '3 3' });
      f2.seg([xs2, 1e3 * CFm], [xs2, 1e3 * CFs], { c: 'hl', w: 3 });
      f2.text(xs2, 500 * (CFm + CFs), tx`\(\Delta C_F\)`, { anchor: 'end', dx: -6, small: true, layer: 'main' });
      f2.dot(xm2, 1e3 * CFm, { c: 'hl', r: 6, layer: 'main' }); f2.dot(xs2, 1e3 * CFs, { c: 'c2', r: 6, layer: 'main' });

      L.legend(st.leg, [
        { c: 'c2', kind: 'dot', label: T('full-scale ship', '実船') }, { c: 'hl', kind: 'dot', label: T('model', '模型') },
        { c: 'c1', label: T('model at every towing speed', 'あらゆる曳航速度での模型') }, { c: 'c3', label: T('ITTC friction line', 'ITTC 摩擦の式') },
      ]);
      const match = Math.abs(FrM - FrS) / FrS < 0.01;
      ctx.readout([
        { k: tx`\(\mathrm{Fr}_s\)`, v: fm(FrS, 4) }, { k: tx`\(\mathrm{Fr}_m\)`, v: fm(FrM, 4), tone: match ? 'good' : 'warn' },
        { k: T(tx`Froude speed \(U_s/\sqrt\lambda\)`, tx`フルード相似の速さ \(U_s/\sqrt\lambda\)`), v: `${fm(Uf, 4)} m/s`, tone: 'key' },
        { k: tx`\(\mathrm{Re}_s\)`, v: `\\(${sciTeX(ReS)}\\)` }, { k: tx`\(\mathrm{Re}_m\)`, v: `\\(${sciTeX(ReM)}\\)` },
        { k: T(tx`\(C_F\), model and ship`, tx`\(C_F\)（模型、船）`), v: `${CFm.toFixed(5)}, ${CFs.toFixed(5)}` },
        { k: T(tx`\(\nu\) to match both`, tx`両方を合わせる \(\nu\)`), v: `\\(${sciTeX(nuNeeded(NU_SEA, lam))}\\ \\mathrm{m^2/s}\\)`, tone: 'warn' },
      ], T(tx`Model \(${fm(Lm, 3)}\) m long at \(${fm(Um, 3)}\) m/s in fresh water. ${match ? 'Froude numbers match, so the wave pattern is the ship\'s to scale; only the friction must be corrected.' : tx`Froude numbers differ, so the wave pattern (\(\lambda_0/L=2\pi\mathrm{Fr}^2=${fm(TAU * FrM * FrM, 3)}\)) is not the ship's (\(${fm(TAU * FrS * FrS, 3)}\)).`}`,
        tx`模型は長さ \(${fm(Lm, 3)}\) m、淡水中を \(${fm(Um, 3)}\) m/s で進みます。${match ? 'フルード数が一致しているので、波の模様は船のものの縮尺どおりで、補正が必要なのは摩擦だけです。' : tx`フルード数が違うので、波の模様（\(\lambda_0/L=2\pi\mathrm{Fr}^2=${fm(TAU * FrM * FrM, 3)}\)）は船のもの（\(${fm(TAU * FrS * FrS, 3)}\)）と一致しません。`}`));

      /* --- the tank --- */
      const cap1 = () => L.setText(st.cap1, st.flat
        ? T(tx`Top view of the bow's Kelvin crests behind the model (outline) at \(\mathrm{Fr}_m=${fm(FrM, 3)}\).`, tx`\(\mathrm{Fr}_m=${fm(FrM, 3)}\) での、模型（輪郭）の後ろにできる船首のケルビン波の波頂線を上から見た図です。`)
        : T(tx`A towing tank two model lengths wide. A Wigley hull hangs from the carriage through a dynamometer; the white curves are the crest lines of its bow's Kelvin pattern at \(\mathrm{Fr}_m=${fm(FrM, 3)}\), the gold lines the \(19.47^\circ\) wedge.${skip > 1 ? ` Only one crest in ${skip} is drawn, because they lie so close.` : ''} Drawn in units of the model length, so the picture depends only on \(\mathrm{Fr}_m\).`,
          tx`幅が模型 2 隻分の曳航水槽です。ウィグレー船型が検力計を介して台車から吊られています。白い曲線は \(\mathrm{Fr}_m=${fm(FrM, 3)}\) での船首のケルビン波の波頂線、金色の線は \(19.47^\circ\) のくさびです。${skip > 1 ? `間隔が狭いので、波頂線は ${skip} 本に 1 本だけ描いています。` : ''}模型の長さを単位に描いているので、図は \(\mathrm{Fr}_m\) だけで決まります。`));
      cap1();
      const drawFlat = () => {
        st.v3.replaceChildren();
        const f = L.fig(st.v3, { x: [X0W, X1W], y: [-TW, TW], equal: true, maxH: 360, axes: false, grid: false });
        f.rect(X0W, -TW, X1W - X0W, 2 * TW, { c: 'c1', fill: 'c1', fo: 0.08, nostroke: true, layer: 'under' });
        for (const [a, b] of crestSegs(st.cur.FrM, HL / 2).segs) f.seg(a, b, { c: 'c1', w: 1.1 });
        const tw = Math.tan(WEDGE), L0 = Math.min(HL / 2 - X0W, (TW - 0.03) / tw); f.seg([HL / 2, 0], [HL / 2 - L0, L0 * tw], { c: 'hl', w: 1.2, dash: '5 4' }); f.seg([HL / 2, 0], [HL / 2 - L0, -L0 * tw], { c: 'hl', w: 1.2, dash: '5 4' });
        f.poly(L.sample(-HL / 2, HL / 2, 60, (x) => [x, halfBeam(x, 0)]).concat(L.sample(HL / 2, -HL / 2, 60, (x) => [x, -halfBeam(x, 0)])), { c: 'c2', fill: 'c2', fo: 0.6 });
      };
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.72, maxH: 520, ...fitView([X0W - 0.16, X1W + 0.16].flatMap((x) => [-1, 1].flatMap((sg) => [[x, sg * (TW + 0.16), -0.64], [x, sg * (TW + 0.16), 0.36]])), [0.62, -1, 0.95], 27, 0.72, 0.95), fov: 27,
        label: T('3D towing tank with a model hull and its Kelvin wave crests. Drag to rotate.', '模型船とそのケルビン波の波頂線がある曳航水槽の 3D 図。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; cap1();
          const steel = { metal: 0.85, rough: 0.3, coat: 0.2 };
          const side = (sg) => S.surface((u, w) => { const x = (u * HL) / 2; return [x, sg * halfBeam(x, w), w]; }, { u: [-1, 1], v: [-HT, FB], nu: 80, nv: 16, c: WAX, rough: 0.5, coat: 0.25 });
          side(1); side(-1);
          S.surface((u, s) => { const x = (u * HL) / 2; return [x, s * halfBeam(x, 0), FB]; }, { u: [-1, 1], v: [-1, 1], nu: 60, nv: 4, c: '#b89c6a', rough: 0.6, coat: 0.1 });
          S.box([X1W - X0W, 2 * TW, 0.04], [(X0W + X1W) / 2, 0, -0.62], { c: '#6f757b', rough: 0.8, opacity: 1 });
          S.surface((u, w) => [u, w, 0], { u: [X0W, X1W], v: [-TW, TW], nu: 2, nv: 2, c: WATER, rough: 0.1, coat: 0.9 });
          [-1, 1].forEach((sg) => {
            S.box([X1W - X0W, 0.16, 1.0], [(X0W + X1W) / 2, sg * (TW + 0.08), -0.15], { c: CONC, rough: 0.85, metal: 0, coat: 0.05, opacity: 1 });
            S.tube([[X0W, sg * (TW + 0.08), 0.37], [X1W, sg * (TW + 0.08), 0.37]], { r: 0.025, c: STEEL, ...steel });
          });
          for (const x of [X0W - 0.08, X1W + 0.08]) S.box([0.16, 2 * TW + 0.32, 1.0], [x, 0, -0.15], { c: CONC, rough: 0.85, metal: 0, coat: 0.05, opacity: 1 });
          [-0.3, 0.3].forEach((x) => {
            S.box([0.06, 2 * TW + 0.44, 0.09], [x, 0, 0.86], { c: CARR, ...steel, opacity: 1 });
            [-1, 1].forEach((sg) => S.box([0.07, 0.08, 0.44], [x, sg * (TW + 0.08), 0.6], { c: CARR, ...steel, opacity: 1 }));
          });
          S.box([0.66, 0.08, 0.08], [0, 0, 0.79], { c: CARR, ...steel, opacity: 1 });
          S.tube([[0, 0, 0.74], [0, 0, 0.5]], { r: 0.022, c: STEEL, ...steel });
          S.box([0.17, 0.1, 0.12], [0, 0, 0.43], { c: '#3b5f8a', metal: 0.4, rough: 0.35, opacity: 1 });
          S.tube([[0, 0, 0.36], [0, 0, FB]], { r: 0.016, c: STEEL, ...steel });
          st.crests = S.lines([], { c: '#dcebf0', opacity: 1, w: 1.3 });
          const tw = Math.tan(WEDGE), L0 = Math.min(HL / 2 - X0W, (TW - 0.03) / tw);
          S.lines([[[HL / 2, 0, 0.006], [HL / 2 - L0, L0 * tw, 0.006]], [[HL / 2, 0, 0.006], [HL / 2 - L0, -L0 * tw, 0.006]]], { c: '#e7b53c', opacity: 1, w: 2.2 });
          // the half-angle at the bow, and one wavelength measured along the track behind the stern
          const ra = 4.1, arc = L.seq(33, (i) => [HL / 2 - ra * Math.cos((WEDGE * i) / 32), -ra * Math.sin((WEDGE * i) / 32), 0.008]);
          S.lines([...L.seq(30, (i) => [[-1.02 - i * 0.17, 0, 0.007], [-1.02 - i * 0.17 - 0.1, 0, 0.007]]).filter((s) => s[1][0] > X0W), ...L.seq(32, (i) => [arc[i], arc[i + 1]])], { c: '#e7b53c', opacity: 1, w: 1.6 });
          S.label(tx`\(19.47^\circ\)`, [HL / 2 - ra - 0.5, -TW - 0.55, 0.1], { small: true, align: 'middle', to: arc[17] });
          st.dim = S.lines([], { c: '#ffffff', opacity: 1, w: 2.4 });
          st.lLab = S.label(tx`\(\lambda_0\)`, [0, 0, 0.02], { small: true, align: 'middle', to: [0, 0, 0] });
          st.apply = () => {
            const { segs, l0 } = crestSegs(st.cur.FrM, HL / 2);
            st.crests.update(segs);
            const n0 = Math.ceil((HL + 0.15) / l0), xa = HL / 2 - n0 * l0, xc = xa - l0, on = l0 > 0.16 && xc > X0W + 0.1;
            st.lLab.show(on); st.dim.update(on ? [[[xa, 0, 0.012], [xc, 0, 0.012]], ...[xa, xc].map((x) => [[x, -0.12, 0.012], [x, 0.12, 0.012]])] : []);
            st.lLab.point([(xa + xc) / 2, 0, 0.012]).set([(xa + xc) / 2 - 0.2, 0.3, 0.75]);
            S.invalidate();
          };
          st.apply();
          S.fitStage?.();
        },
        update() { st.apply?.(); },
        fallback() { st.flat = true; setTimeout(() => { cap1(); drawFlat(); }, 0); },
      });
      if (st.flat) drawFlat();
    },
  };
})();
