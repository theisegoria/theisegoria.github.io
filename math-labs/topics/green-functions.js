'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const PI = Math.PI, TAU = 2 * PI;

  /* ---------------- models (no DOM) ----------------
   * 1. -u'' = f on [0, 1], u(0) = 0 and u(1) = 0 (bc 0) or u'(1) = 0 (bc 1). G(x, s) = x(1 - s), s(1 - x) (bc 0), min(x, s)
   *    (bc 1). Loads of unit total: one weight, uniform, (pi/2) sin(pi x), the triangle 4 min(x, 1 - x). The exact sag is the
   *    integral of G f by Simpson split at the kinks; the N-weight approximation puts f(s_i)/N at the midpoints s_i.
   * 2. x'' + 2 zeta w0 x' + w0^2 x = f(t): causal G(t) for under, critical and over damping; responses by Simpson convolution
   *    and by RK4 for the kick (x'(t0+) = 1), the step, a pulse one damped period long, and a sine switched on at t0.
   * 3. The heat kernel K_t(x) = exp(-|x|^2/4t)/(4 pi t) on the half-plane x2 > 0 with an image of opposite sign (cold wall)
   *    or the same sign (insulated wall); the Green's function of the Laplacian (1/2pi) ln(|x - s*|/|x - s|) with the image
   *    s* = (s1, -s2), regularized inside a pin of radius APIN; the Poisson kernel s2/(pi((x1 - s1)^2 + s2^2)).
   */
  const simpson = (g, a, b, n) => { if (!(b > a)) return 0; n = Math.max(2, n + (n % 2)); const h = (b - a) / n; let s = g(a) + g(b); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * g(a + i * h); return (s * h) / 3; };
  const integrate = (g, a, b, breaks = [], n = 400) => { const pts = [a, ...breaks.filter((x) => x > a && x < b).sort((p, q) => p - q), b]; let s = 0; for (let i = 0; i + 1 < pts.length; i++) s += simpson(g, pts[i], pts[i + 1], Math.max(8, Math.ceil((n * (pts[i + 1] - pts[i])) / (b - a)))); return s; };
  const erf = (x) => { const sg = Math.sign(x); x = Math.abs(x); if (x < 3) { let t = x, sum = x; for (let n = 1; n < 90; n++) { t *= (-x * x) / n; sum += t / (2 * n + 1); } return (sg * 2 * sum) / Math.sqrt(PI); } let f = 0; for (let n = 60; n >= 1; n--) f = n / 2 / (x + f); return sg * (1 - Math.exp(-x * x) / Math.sqrt(PI) / (x + f)); };

  /* ---- 1. the string ---- */
  const G1 = (x, s, bc = 0) => (bc === 0 ? (x <= s ? x * (1 - s) : s * (1 - x)) : Math.min(x, s));
  const LOADF = [null, () => 1, (x) => (PI / 2) * Math.sin(PI * x), (x) => 4 * Math.min(x, 1 - x)];
  const sagExact = (x, load, bc = 0, s0 = 0.3) => (load === 0 ? G1(x, s0, bc) : integrate((s) => G1(x, s, bc) * LOADF[load](s), 0, 1, [x, 0.5], 400));
  const mids = (N) => Array.from({ length: N }, (_, i) => (i + 0.5) / N);
  const sagN = (x, load, N, bc = 0, s0 = 0.3) => (load === 0 ? G1(x, s0, bc) : mids(N).reduce((u, s) => u + (LOADF[load](s) / N) * G1(x, s, bc), 0));

  /* ---- 2. the oscillator ---- */
  const W0 = TAU, T0F = 0.25, TMAX = 6;
  const wdOf = (z, w0 = W0) => w0 * Math.sqrt(Math.max(0, 1 - z * z));
  const greenOsc = (t, z, w0 = W0) => {
    if (t < 0) return 0;
    if (z < 1 - 1e-9) { const wd = wdOf(z, w0); return (Math.exp(-z * w0 * t) * Math.sin(wd * t)) / wd; }
    if (z <= 1 + 1e-9) return t * Math.exp(-w0 * t);
    const q = w0 * Math.sqrt(z * z - 1), r1 = -z * w0 + q, r2 = -z * w0 - q; return (Math.exp(r1 * t) - Math.exp(r2 * t)) / (r1 - r2);
  };
  const pulseLen = (z, w0 = W0) => (z < 1 ? TAU / wdOf(z, w0) : 1);
  // the force (kick handled separately as an impulse at T0F)
  const force = (k, t, z, Wr, w0 = W0) => { const u = t - T0F; if (u < 0) return 0; if (k === 1) return 1; if (k === 2) return u < pulseLen(z, w0) ? 1 : 0; if (k === 3) return Math.sin(Wr * w0 * u); return 0; };
  const respConv = (k, t, z, Wr, w0 = W0) => {
    if (t <= T0F) return 0;
    if (k === 0) return greenOsc(t - T0F, z, w0);
    const br = k === 2 ? [T0F + pulseLen(z, w0)] : [];
    return integrate((tau) => greenOsc(t - tau, z, w0) * force(k, tau, z, Wr, w0), T0F, t, br, 1600);
  };
  // RK4 of the equation itself, sampled every h on [0, tEnd]
  const respRK = (k, z, Wr, tEnd = TMAX, h = 0.002, w0 = W0) => {
    let x = 0, v = 0, t = 0; const out = [[0, 0]];
    const acc = (tt, xx, vv) => force(k, tt, z, Wr, w0) - 2 * z * w0 * vv - w0 * w0 * xx;
    const n = Math.round(tEnd / h);
    for (let i = 1; i <= n; i++) {
      if (k === 0 && Math.abs(t - T0F) < h / 2) v += 1;
      const a1 = acc(t, x, v), b1 = v, a2 = acc(t + h / 2, x + (h / 2) * b1, v + (h / 2) * a1), b2 = v + (h / 2) * a1;
      const a3 = acc(t + h / 2, x + (h / 2) * b2, v + (h / 2) * a2), b3 = v + (h / 2) * a2, a4 = acc(t + h, x + h * b3, v + h * a3), b4 = v + h * a3;
      x += (h / 6) * (b1 + 2 * b2 + 2 * b3 + b4); v += (h / 6) * (a1 + 2 * a2 + 2 * a3 + a4); t += h; out.push([t, x]);
    }
    return out;
  };
  const stepClosed = (u, z, w0 = W0) => { if (u <= 0) return 0; const wd = wdOf(z, w0); return (1 - Math.exp(-z * w0 * u) * (Math.cos(wd * u) + ((z * w0) / wd) * Math.sin(wd * u))) / (w0 * w0); };
  const steadyAmp = (z, Wr, w0 = W0) => { const W = Wr * w0; return 1 / Math.hypot(w0 * w0 - W * W, 2 * z * w0 * W); };

  /* ---- 3. kernels and images ---- */
  const APIN = 0.035;
  const heatK = (dx, dy, t) => Math.exp(-(dx * dx + dy * dy) / (4 * t)) / (4 * PI * t);
  const logPin = (r) => (r >= APIN ? -Math.log(r) / TAU : -(Math.log(APIN) - 0.5 * (1 - (r * r) / (APIN * APIN))) / TAU);
  const field = (mode, x, y, sx, sy, t) => {
    if (mode === 0) return heatK(x - sx, y - sy, t) - heatK(x - sx, y + sy, t);
    if (mode === 1) return heatK(x - sx, y - sy, t) + heatK(x - sx, y + sy, t);
    return logPin(Math.hypot(x - sx, y - sy)) - logPin(Math.hypot(x - sx, y + sy));
  };
  const heatLeft = (mode, sy, t) => (mode === 0 ? erf(sy / (2 * Math.sqrt(t))) : 1);
  const poisson = (x1, sx, sy) => sy / (PI * ((x1 - sx) ** 2 + sy * sy));

  const M = { simpson, integrate, erf, G1, LOADF, sagExact, sagN, mids, W0, T0F, wdOf, greenOsc, pulseLen, force, respConv, respRK, stepClosed, steadyAmp, APIN, heatK, field, heatLeft, poisson, logPin };
  (window.LabModels = window.LabModels || {})['green-functions'] = M;

  const fm = (x, d = 4) => L.fmt(x, d);

  /* ================= 1. the string ================= */
  const LNAME = [['one point weight', '点の重り 1 つ'], ['the uniform load', '一様な荷重'], [tx`the load \(\tfrac{\pi}{2}\sin\pi x\)`, tx`荷重 \(\tfrac{\pi}{2}\sin\pi x\)`], [tx`the triangular load \(4\min(x,1-x)\)`, tx`三角形の荷重 \(4\min(x,1-x)\)`]];
  D['green-string'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const load = clamp(Math.round(v.load), 0, 3), s0 = clamp(v.s, 0.02, 0.98), N = clamp(Math.round(v.N), 1, 40), bc = clamp(Math.round(v.bc), 0, 1);
      const pts = load === 0 ? [[s0, 1]] : mids(N).map((s) => [s, LOADF[load](s) / N]);
      const xs = L.seq(241, (i) => i / 240), exact = xs.map((x) => [x, -sagExact(x, load, bc, s0)]);
      const umax = Math.max(0.05, ...exact.map((p) => -p[1]), ...xs.map((x) => pts.reduce((u, [s, w]) => u + w * G1(x, s, bc), 0)));
      ctx.host.replaceChildren();
      L.setText(L.h('p', 'lab-cap', ctx.host), load === 0
        ? T(tx`A unit weight hangs at \(s=${fm(s0, 2)}\) on a string of unit tension, ${bc === 0 ? 'fixed at both ends' : 'fixed at the left and free to slide at the right'}. The string is straight on either side and kinks under the weight: that tent is \(G(x,s)\). Drag the gold weight.`,
          tx`張力 1 の弦（${bc === 0 ? '両端固定' : '左端固定、右端は自由にすべる'}）の \(s=${fm(s0, 2)}\) に単位の重りを吊るしています。弦は両側でまっすぐで、重りの下で折れ曲がります。このテント形が \(G(x,s)\) です。金色の重りをドラッグしてください。`)
        : T(tx`${LNAME[load][0]} (shaded, above) replaced by \(N=${N}\) point weights \(f(s_i)/N\) (arrows). Each weight makes a faint tent; their sum (blue) is a polygon that approaches the exact sag (dashed). Play adds the tents one by one.`,
          tx`${LNAME[load][1]}（上の網かけ）を \(N=${N}\) 個の点の重り \(f(s_i)/N\)（矢印）で置き換えています。重りはそれぞれ薄いテントをつくり、その和（青）は折れ線で、厳密なたわみ（破線）に近づいていきます。再生するとテントを 1 つずつ足していきます。`));
      const top = 0.55 * umax, f = L.fig(L.h('div', '', ctx.host), { x: [-0.03, 1.03], y: [-1.18 * umax, top], aspect: 0.42, maxH: 300, xlabel: tx`\(x\)`, ticksY: [[0, '0'], [-umax, fm(-umax, 3)]] });
      f.hline(0, { c: 'muted', w: 1, dash: '3 3', layer: 'under' });
      f.rect(-0.03, -0.06 * umax, 0.03, 0.12 * umax, { c: 'ink', fill: 'ink', fo: 0.5, nostroke: true });
      if (bc === 0) f.rect(1, -0.06 * umax, 0.03, 0.12 * umax, { c: 'ink', fill: 'ink', fo: 0.5, nostroke: true });
      else { f.seg([1.012, -1.15 * umax], [1.012, top * 0.9], { c: 'muted', w: 3 }); }
      if (load > 0) {
        const fmax = Math.max(...xs.map((x) => LOADF[load](x))), sc = (0.42 * top) / fmax;
        f.area(xs.map((x) => [x, 0.12 * top + sc * LOADF[load](x)]), { base: 0.12 * top, c: 'c2', fo: 0.18 });
        const wmax = Math.max(...pts.map((p) => p[1]));
        pts.forEach(([s, w]) => f.arrow([s, 0.1 * top + 0.0001], [s, 0.1 * top - (0.08 + 0.3 * (w / wmax)) * umax * 0.5], { c: 'c2', w: 1.6 }));
        pts.forEach(([s, w]) => f.line(xs.map((x) => [x, -w * G1(x, s, bc)]), { c: 'c4', w: 1, op: 0.45, layer: 'under' }));
        f.line(exact, { c: 'ink', w: 1.6, dash: '6 4' });
      }
      // the sum of tents (static, all N)
      const sumAt = (x, k) => { let u = 0; for (let i = 0; i < k; i++) u += pts[i][1] * G1(x, pts[i][0], bc); return u; };
      const nodes = [0, ...pts.map((p) => p[0]), 1];
      const poly = (k) => nodes.map((x) => [x, -sumAt(x, k)]);
      if (load === 0) {
        f.line(poly(1), { c: 'c1', w: 3 });
        const us = G1(s0, s0, bc);
        f.seg([s0, -us], [s0, -us - 0.16 * umax], { c: 'ink', w: 1.2 });
        f.rect(s0 - 0.018, -us - 0.26 * umax, 0.036, 0.1 * umax, { c: 'c2', fill: 'c2', fo: 0.9 });
        f.text(s0, -us - 0.26 * umax, tx`\(\delta_s\)`, { anchor: 'start', dx: 12, dy: 10, small: true, layer: 'main' });
        f.handle(s0, -us, { c: 'hl', axis: 'x', bounds: [0.02, 0.98, -2, 2], label: T('position of the weight', '重りの位置'), onDrag: (x) => ctx.set('s', Math.round(clamp(x, 0.02, 0.98) * 100) / 100) });
      } else {
        st.anim = L.animator(ctx.host, (dt, t, lab) => {
          const k = Math.min(N, Math.floor(t / 0.35) + 1);
          f.clear('over');
          f.line(poly(k), { c: 'c1', w: 3, layer: 'over' });
          if (k <= N) f.line(xs.map((x) => [x, -pts[k - 1][1] * G1(x, pts[k - 1][0], bc)]), { c: 'hl', w: 1.8, layer: 'over' });
          L.setText(lab, T(tx`\(${k}\) of \(${N}\) tents added`, tx`\(${N}\) 個中 \(${k}\) 個のテントを足しました`));
          return k < N || t < N * 0.35;
        }, { autoplay: false, once: true, initialT: 1e6, duration: N * 0.35, playLabel: T('Play: add tents', '再生：テントを足す') });
      }

      // G(x, s) on the unit square
      L.setText(L.h('p', 'lab-cap', ctx.host), T(tx`The Green's function \(G(x,s)\) on the unit square, its strongest blue at the largest values. The gold line is the slice at the weight; the picture is symmetric about the dashed diagonal, \(G(x,s)=G(s,x)\).`,
        tx`単位正方形上のグリーン関数 \(G(x,s)\) です。値が大きいほど青が強くなります。金色の線は重りの位置での切り口です。図は破線の対角線について対称で、\(G(x,s)=G(s,x)\) です。`));
      const gmax = bc === 0 ? 0.25 : 1, g = L.fig(L.h('div', '', ctx.host), { x: [0, 1], y: [0, 1], equal: true, maxH: 260, xlabel: tx`\(x\)`, ylabel: tx`\(s\)`, ticksX: [[0, '0'], [0.5, '0.5'], [1, '1']], ticksY: [[0, '0'], [0.5, '0.5'], [1, '1']] });
      g.raster((x, y) => G1(x, y, bc) / gmax, { cmap: 'seq', res: 4 });
      g.seg([0, 0], [1, 1], { c: 'ink', w: 1, dash: '4 4', op: 0.6 });
      g.hline(load === 0 ? s0 : pts[Math.min(N - 1, Math.floor(N * 0.3))][0], { c: 'hl', w: 2 });
      L.legend(ctx.host, [
        { c: 'c1', label: T(tx`\(\sum_i \tfrac{f(s_i)}{N}G(x,s_i)\)`, tx`\(\sum_i \tfrac{f(s_i)}{N}G(x,s_i)\)`) },
        ...(load ? [{ c: 'ink', dash: true, label: T(tx`exact \(\int G f\,ds\)`, tx`厳密解 \(\int G f\,ds\)`) }, { c: 'c4', label: T('single tents', '個々のテント') }, { c: 'c2', kind: 'fill', label: T(tx`load \(f\)`, tx`荷重 \(f\)`) }] : []),
      ]);
      if (load === 0) {
        const us = G1(s0, s0, bc);
        ctx.readout([
          { k: tx`\(G(s,s)\)`, v: fm(us, 4), tone: 'key' },
          { k: tx`\(u'(s^-)\)`, v: fm(bc === 0 ? 1 - s0 : 1, 3) }, { k: tx`\(u'(s^+)\)`, v: fm(bc === 0 ? -s0 : 0, 3) },
          { k: T('slope jump', '傾きの跳び'), v: tx`\(-1\)`, tone: 'good' },
          { k: T('Green\'s function', 'グリーン関数'), v: bc === 0 ? tx`\(x(1-s),\ s(1-x)\)` : tx`\(\min(x,s)\)` },
        ], T(tx`The sag \(u=G(x,s)\) is drawn downward. Its slope is \(u'(s^-)\) before the weight and \(u'(s^+)\) after it; the jump \(u'(s^+)-u'(s^-)=-1\) is the weight, balanced by the vertical components of the tension.`, tx`たわみ \(u=G(x,s)\) は下向きに描いています。傾きは重りの前で \(u'(s^-)\)、後で \(u'(s^+)\) です。跳び \(u'(s^+)-u'(s^-)=-1\) が重りで、張力の鉛直成分と釣り合っています。`));
      } else {
        let err = 0; for (const x of L.seq(101, (i) => i / 100)) err = Math.max(err, Math.abs(sagN(x, load, N, bc) - sagExact(x, load, bc)));
        const xm = bc === 0 ? 0.5 : 1;
        ctx.readout([
          { k: tx`\(N\)`, v: String(N) },
          { k: T(tx`exact \(u(${xm})\)`, tx`厳密な \(u(${xm})\)`), v: fm(sagExact(xm, load, bc), 5) },
          { k: T(tx`sum \(u_N(${xm})\)`, tx`和 \(u_N(${xm})\)`), v: fm(sagN(xm, load, N, bc), 5) },
          { k: tx`\(\max|u_N-u|\)`, v: fm(err, 3), tone: err < 1e-3 ? 'good' : 'warn' },
          { k: tx`\(N^2\max|u_N-u|\)`, v: fm(N * N * err, 3), tone: 'key' },
        ], T(tx`The error falls like \(1/N^2\): \(N^2\max|u_N-u|\) settles to a constant as \(N\) grows. ${bc === 0 && load !== 0 ? 'At the midpoint of a symmetric load the sum is exact for even N, because the kink of the tent there falls between the weights.' : ''}`,
          tx`誤差は \(1/N^2\) のように減ります。\(N\) を増やすと \(N^2\max|u_N-u|\) は一定値に落ち着きます。${bc === 0 && load !== 0 ? '対称な荷重の中点では、N が偶数なら和は正確です。そこでのテントの折れ目が重りと重りの間に来るからです。' : ''}`));
      }
    },
  };

  /* ================= 2. the damped oscillator ================= */
  const FNAME = [['a kick at', '打撃'], ['a step at', '階段状の力'], ['a pulse one damped period long from', '減衰振動 1 周期分のパルス'], ['a sine switched on at', '正弦波の力']];
  D['green-oscillator'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const k = clamp(Math.round(v.force), 0, 3), z = clamp(v.zeta, 0.02, 1.5), Wr = clamp(v.W, 0.2, 2), tSet = clamp(v.t, 0, TMAX);
      const rk = respRK(k, z, Wr), xAt = (t) => { const i = clamp(Math.round(t / 0.002), 0, rk.length - 1); return rk[i][1]; };
      const ys = rk.map((p) => p[1]), xr = Math.max(1e-3, ...ys.map(Math.abs));
      let Gmax = 1e-9; for (let i = 0; i <= 600; i++) Gmax = Math.max(Gmax, Math.abs(greenOsc((TMAX * i) / 600, z)));
      const fmaxAbs = k === 0 ? 1 : 1, gs = fmaxAbs / Gmax;
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The force \(f(\tau)\) (orange), ${FNAME[k][0]} \(\tau=${T0F}\) s, and the kernel \(G(t-\tau)\) (blue, scaled) at the gold time \(t\): flipped, slid, and zero for \(\tau>t\). The shaded product integrates to \(x(t)\). Drag the gold marker.`,
        tx`力 \(f(\tau)\)（オレンジ、${FNAME[k][1]}、\(\tau=${T0F}\) 秒から）と、金色の時刻 \(t\) での核 \(G(t-\tau)\)（青、縮尺あり）です。核は裏返されてずらされ、\(\tau>t\) では 0 です。網かけの積を積分すると \(x(t)\) になります。金色の印をドラッグしてください。`));
      const ft = L.fig(L.h('div', '', c1), { x: [0, TMAX], y: [-1.25, 1.25], aspect: 0.55, maxH: 290, xlabel: tx`\(\tau\) (s)`, ticksY: [[-1, '-1'], [0, '0'], [1, '1']] });
      ft.hline(0, { c: 'muted', w: 1, layer: 'under' });
      if (k === 0) ft.arrow([T0F, 0], [T0F, 1.05], { c: 'c2', w: 2.6 });
      else ft.line(L.sample(0, TMAX, 1200, (t) => [t, force(k, t, z, Wr)]), { c: 'c2', w: 2.2 });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The response \(x(t)\): the Runge–Kutta solution of the equation (teal) and, at the gold time, the convolution \(\int G(t-\tau)f(\tau)\,d\tau\) (gold dot). Play slides \(t\) from \(0\).`,
        tx`応答 \(x(t)\) です。方程式のルンゲ・クッタ法による解（青緑）と、金色の時刻でのたたみ込み \(\int G(t-\tau)f(\tau)\,d\tau\)（金色の点）です。再生すると \(t\) が \(0\) から進みます。`));
      const fr = L.fig(L.h('div', '', c2), { x: [0, TMAX], y: [-1.2 * xr, 1.2 * xr], aspect: 0.55, maxH: 290, xlabel: tx`\(t\) (s)`, ylabel: tx`\(10^3x\)`, ticksY: [[-xr, fm(-1e3 * xr, 2)], [0, '0'], [xr, fm(1e3 * xr, 2)]] });
      fr.hline(0, { c: 'muted', w: 1, layer: 'under' });
      if (k === 1 && z < 1) fr.hline(1 / (W0 * W0), { c: 'c2', w: 1.2, dash: '5 4', layer: 'under' });
      if (k === 3) { const A = steadyAmp(z, Wr); if (A < 1.2 * xr) { fr.hline(A, { c: 'c2', w: 1.2, dash: '5 4', layer: 'under' }); fr.hline(-A, { c: 'c2', w: 1.2, dash: '5 4', layer: 'under' }); } }
      fr.line(rk.filter((p, i) => i % 3 === 0), { c: 'c3', w: 1.4, op: 0.35, layer: 'under' });
      const drawAt = (t) => {
        ft.clear('over'); fr.clear('over');
        const ker = L.sample(0, t, Math.max(2, Math.ceil(t * 160)), (tau) => [tau, gs * greenOsc(t - tau, z)]);
        if (k > 0) { const prod = L.sample(T0F, Math.max(T0F, t), Math.max(2, Math.ceil(t * 160)), (tau) => [tau, gs * greenOsc(t - tau, z) * force(k, tau, z, Wr)]); ft.area(prod, { c: 'pos', fo: 0.35, layer: 'over' }); }
        else if (t > T0F) ft.dot(T0F, gs * greenOsc(t - T0F, z), { c: 'c1', r: 5, layer: 'over' });
        ft.line(ker, { c: 'c1', w: 2.2, layer: 'over' });
        ft.vline(t, { c: 'hl', w: 1.6, layer: 'over' });
        fr.line(rk.filter((p) => p[0] <= t), { c: 'c3', w: 2.4, layer: 'over' });
        fr.dot(t, respConv(k, t, z, Wr), { c: 'hl', r: 6, layer: 'over' });
      };
      ft.handle(tSet, -1.12, { c: 'hl', axis: 'x', bounds: [0, TMAX, -1.2, 1.2], label: T('time t', '時刻 t'), onDrag: (x) => ctx.set('t', Math.round(clamp(x, 0, TMAX) * 100) / 100) });
      st.anim = L.animator(ctx.host, (dt, t, lab) => {
        const tt = Math.min(t, tSet); drawAt(tt);
        L.setText(lab, T(tx`\(t=${fm(tt, 2)}\) s, \(x=${fm(xAt(tt), 4)}\)`, tx`\(t=${fm(tt, 2)}\) 秒、\(x=${fm(xAt(tt), 4)}\)`));
        return t < tSet;
      }, { autoplay: false, once: true, initialT: 1e6, duration: Math.max(0.5, tSet), playLabel: T('Play: slide t', '再生：t を進める') });
      L.legend(ctx.host, [
        { c: 'c2', label: T(tx`force \(f\)`, tx`力 \(f\)`) }, { c: 'c1', label: T(tx`kernel \(G(t-\tau)\)`, tx`核 \(G(t-\tau)\)`) },
        { c: 'pos', kind: 'fill', label: tx`\(G(t-\tau)f(\tau)\)` }, { c: 'c3', label: T(tx`response \(x(t)\)`, tx`応答 \(x(t)\)`) },
      ]);
      const xc = respConv(k, tSet, z, Wr), xk = xAt(tSet), wd = wdOf(z);
      const items = [
        { k: tx`\(\zeta\)`, v: fm(z, 2) }, { k: tx`\(\omega_d\)`, v: z < 1 ? `${fm(wd, 4)} rad/s` : T('none (no oscillation)', 'なし（振動しない）') },
        { k: tx`\(x(t)=\int G f\)`, v: fm(xc, 5), tone: 'key' }, { k: T('Runge–Kutta', 'ルンゲ・クッタ'), v: fm(xk, 5), tone: Math.abs(xc - xk) < 2e-3 * xr + 1e-6 ? 'good' : 'warn' },
      ];
      if (k === 1 && z < 1) items.push({ k: T('overshoot', '行き過ぎ'), v: fm(Math.exp((-PI * z) / Math.sqrt(1 - z * z)), 3) });
      if (k === 3) items.push({ k: T('steady amplitude', '定常振幅'), v: fm(steadyAmp(z, Wr), 4) });
      ctx.readout(items, T(tx`\(\omega_0=2\pi\) rad/s. The convolution and the direct solution agree, because the equation is linear, time invariant and starts at rest.${z >= 1 ? ' At and above critical damping the kernel no longer oscillates.' : ''}`,
        tx`\(\omega_0=2\pi\) rad/s です。方程式が線形で時間不変であり、静止から始まるので、たたみ込みと直接の解は一致します。${z >= 1 ? '臨界減衰以上では核はもう振動しません。' : ''}`));
    },
  };

  /* ================= 3. heat and charge near a wall (3D) ================= */
  const XL = 1.5, YL = 1.6, HZ = 0.9;
  const MNAME = [['heat, cold wall', '熱・冷たい壁'], ['heat, insulated wall', '熱・断熱壁'], ['charge, grounded wall', '電荷・接地した壁']];
  // heat remaining in the half-plane by quadrature across the wall direction (the x1 integral of a Gaussian is exact)
  const heatNumeric = (mode, sy, t) => { const g = (y) => Math.exp(-(y * y) / (4 * t)) / Math.sqrt(4 * PI * t); return simpson((y) => g(y - sy) + (mode === 0 ? -1 : 1) * g(y + sy), 0, sy + 14 * Math.sqrt(t), 2000); };
  M.heatNumeric = heatNumeric;
  const peakOf = (c) => { let m = 1e-12; for (let i = 0; i <= 60; i++) for (let j = 0; j <= 32; j++) m = Math.max(m, field(c.mode, -XL + (2 * XL * i) / 60, (YL * j) / 32, c.sx, c.sy, c.t)); return Math.max(m, field(c.mode, c.sx, c.sy, c.sx, c.sy, c.t)); };
  /* The nearest camera that looks along -dir and keeps every point of pts inside a box of the frame, in normalized
     device coordinates [left, right, bottom, top]; it becomes the Reset view too. With `live` the reader's own
     direction is kept (and nothing moves once the reader has zoomed). */
  const frame = (S, pts, dir, box = [-0.86, 0.86, -0.78, 0.82], live = false) => {
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); };
    const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], cam = S.camera, C = S.controls;
    const cur = [0, 1, 2].map((i) => cam.position.getComponent(i) - C.target.getComponent(i)), zoomed = S._fitD && Math.abs(Math.hypot(...cur) / S._fitD - 1) > 0.01;
    const ty = Math.tan((cam.fov * Math.PI) / 360), tw = (ty * (S.canvas.clientWidth || 5)) / (S.canvas.clientHeight || 4);
    if (S.canvas.clientHeight) { cam.aspect = S.canvas.clientWidth / S.canvas.clientHeight; cam.updateProjectionMatrix(); }
    const fit = (d, keep) => {
      const f = nrm(d.map((x) => -x)), r = nrm(crs(f, [0, 0, 1])), u = crs(r, f), q = pts.map((p) => [dot(p, r), dot(p, u), dot(p, f)]);
      const side = (k, lo, hi, t) => { let A = -Infinity, B = Infinity; for (const p of q) { A = Math.max(A, p[k] - hi * t * p[2]); B = Math.min(B, p[k] - lo * t * p[2]); } return { cz: (B - A) / ((hi - lo) * t), at: (z) => (A + hi * t * z + B + lo * t * z) / 2 }; };
      const X = side(0, box[0], box[1], tw), Y = side(1, box[2], box[3], ty), cz = Math.min(X.cz, Y.cz), cx = X.at(cz), cy = Y.at(cz), zs = q.map((p) => p[2]);
      const mid = (Math.min(...zs) + Math.max(...zs)) / 2, D = mid - cz, at = (z) => [0, 1, 2].map((i) => cx * r[i] + cy * u[i] + z * f[i]);
      C.minDistance = D * 0.35; C.maxDistance = D * 2.4; S._fitD = D; S.look(at(cz), at(mid), keep); cam.updateMatrixWorld();
    };
    const own = live && S._fitD, pos = cam.position.clone(), tgt = C.target.clone();
    fit(dir, true);
    if (own) { if (zoomed) S.look(pos, tgt); else fit(cur, false); }
    for (const t of [400, 1500, 4000]) setTimeout(() => S.invalidate(), t);      // labels are placed before each drawing: draw again once the view has settled
  };
  // the point level with the subject that appears at (nx, ny) of the present view: where a label can stand clear of the figure
  const spot = (S, nx, ny) => {
    const cam = S.camera, t = S.controls.target; cam.updateMatrixWorld(); const d = t.clone().project(cam).z, p = new S.THREE.Vector3(nx, ny, d).unproject(cam); return [p.x, p.y, p.z];
  };

  D['green-images'] = {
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
      const mode = clamp(Math.round(v.mode), 0, 2), t = clamp(v.t, 0.01, 0.6), sx = clamp(v.sx, -1, 1), sy = clamp(v.sy, 0.1, 1.2);
      const cur = (st.cur = { mode, t, sx, sy }); cur.peak = peakOf(cur);
      const u = (x, y) => field(st.cur.mode, x, y, st.cur.sx, st.cur.sy, st.cur.t);
      const moveSrc = (x, y) => { const nx = Math.round(clamp(x, -1, 1) * 100) / 100, ny = Math.round(clamp(y, 0.1, 1.2) * 100) / 100; if (nx !== st.cur.sx || ny !== st.cur.sy) { ctx.set('sx', nx, true); ctx.set('sy', ny); } };
      const imgSign = mode === 1 ? 1 : -1;

      /* --- right column: top view and the chart --- */
      st.g2.replaceChildren();
      L.setText(L.h('p', 'lab-cap', st.g2), T(tx`Top view of the upper half-plane (warmer is larger) with the wall along \(x_2=0\). The ${imgSign < 0 ? 'violet' : 'orange'} ring below the wall is the image \(s^*=(s_1,-s_2)\), of ${imgSign < 0 ? 'opposite' : 'the same'} sign. Drag the gold source.`,
        tx`上半平面を上から見た図です（暖色ほど大きい）。壁は \(x_2=0\) に沿っています。壁の下の${imgSign < 0 ? '紫' : 'オレンジ'}の輪が鏡像 \(s^*=(s_1,-s_2)\) で、符号は${imgSign < 0 ? '逆' : '同じ'}です。金色の源をドラッグしてください。`));
      const f = L.fig(L.h('div', '', st.g2), { x: [-XL, XL], y: [-1.3, YL], equal: true, maxH: 330, axes: false, grid: false });
      f.raster((x, y) => (y >= 0 ? 0.95 * clamp(u(x, y) / cur.peak, 0, 1) : 0), { cmap: 'div', res: 3 });
      f.rect(-XL, -1.3, 2 * XL, 1.3, { c: 'muted', fill: 'muted', fo: 0.22, nostroke: true, layer: 'under' });
      f.seg([-XL, 0], [XL, 0], { c: 'ink', w: 3 });
      f.seg([sx, sy], [sx, -sy], { c: imgSign < 0 ? 'c4' : 'c2', w: 1, dash: '3 4', op: 0.8 });
      f.dot(sx, -sy, { c: imgSign < 0 ? 'c4' : 'c2', r: 7, hollow: true, layer: 'main' });
      f.text(sx, -sy, `\\(${imgSign < 0 ? '-' : '+'}\\ s^*\\)`, { anchor: 'start', dx: 11, dy: 4, small: true, layer: 'main' });
      f.text(XL, 0, T('wall', '壁'), { anchor: 'end', dx: -4, dy: -6, small: true, layer: 'main' });
      f.handle(sx, sy, { c: 'hl', label: T('source', '源'), bounds: [-1, 1, 0.1, 1.2], onDrag: (x, y) => moveSrc(x, y) });
      if (mode < 2) {
        L.setText(L.h('p', 'lab-cap', st.g2), T(tx`Heat remaining in the half-plane against time: \(\operatorname{erf}(s_2/2\sqrt t)\) for the cold wall, \(1\) for the insulated wall.`, tx`半平面に残る熱を時刻に対して描いています。冷たい壁では \(\operatorname{erf}(s_2/2\sqrt t)\)、断熱壁では \(1\) です。`));
        const g = L.fig(L.h('div', '', st.g2), { x: [0, 0.6], y: [0, 1.1], aspect: 0.45, maxH: 200, xlabel: tx`\(t\)`, ylabel: T('heat', '熱') });
        g.line(L.sample(0.002, 0.6, 200, (tt) => [tt, heatLeft(0, sy, tt)]), { c: 'c1', w: mode === 0 ? 2.4 : 1.4, op: mode === 0 ? 1 : 0.5 });
        g.line([[0, 1], [0.6, 1]], { c: 'c2', w: mode === 1 ? 2.4 : 1.4, op: mode === 1 ? 1 : 0.5 });
        g.dot(t, heatLeft(mode, sy, t), { c: 'hl', r: 6, layer: 'main' });
      } else {
        L.setText(L.h('p', 'lab-cap', st.g2), T(tx`The charge induced on the wall, the Poisson kernel \(P(x_1)\). Its total is exactly one unit; half of it lies within \(|x_1-s_1|<s_2\) (shaded).`, tx`壁に誘導される電荷、つまりポアソン核 \(P(x_1)\) です。総量はちょうど 1 単位で、その半分は \(|x_1-s_1|<s_2\)（網かけ）の中にあります。`));
        const pm = 1 / (PI * sy), g = L.fig(L.h('div', '', st.g2), { x: [-XL, XL], y: [0, 1.15 * pm], aspect: 0.45, maxH: 200, xlabel: tx`\(x_1\)`, ylabel: tx`\(P\)` });
        g.area(L.sample(sx - sy, sx + sy, 80, (x) => [x, poisson(x, sx, sy)]), { c: 'c2', fo: 0.25 });
        g.line(L.sample(-XL, XL, 300, (x) => [x, poisson(x, sx, sy)]), { c: 'c2', w: 2.4 });
      }
      L.legend(st.leg, [
        { c: 'hl', kind: 'dot', label: T(tx`source \(s\)`, tx`源 \(s\)`) },
        { c: imgSign < 0 ? 'c4' : 'c2', kind: 'dot', label: T(tx`image \(s^*\), ${imgSign < 0 ? 'opposite sign' : 'same sign'}`, tx`鏡像 \(s^*\)、${imgSign < 0 ? '逆符号' : '同符号'}`) },
        ...(mode === 2 ? [{ c: 'c2', label: T(tx`induced charge \(P(x_1)\)`, tx`誘導電荷 \(P(x_1)\)`) }] : []),
      ]);
      const items = [{ k: T('problem', '問題'), v: T(...MNAME[mode]) }];
      if (mode < 2) {
        const hn = heatNumeric(mode, sy, t);
        items.push({ k: T('true peak', '本当の山'), v: fm(cur.peak, 4) }, { k: T(tx`heat left \(\iint u\)`, tx`残る熱 \(\iint u\)`), v: fm(hn, 5), tone: 'key' },
          { k: mode === 0 ? tx`\(\operatorname{erf}(s_2/2\sqrt t)\)` : T('conserved', '保存量'), v: fm(heatLeft(mode, sy, t), 5), tone: Math.abs(hn - heatLeft(mode, sy, t)) < 1e-6 ? 'good' : 'warn' },
          { k: mode === 0 ? T(tx`\(u\) on the wall`, tx`壁の上の \(u\)`) : T(tx`\(\partial_{x_2}u\) on the wall`, tx`壁の上の \(\partial_{x_2}u\)`), v: '0', tone: 'good' });
      } else {
        items.push({ k: tx`\(P(s_1)=1/\pi s_2\)`, v: fm(1 / (PI * sy), 4), tone: 'key' }, { k: tx`\(\int P\,dx_1\)`, v: '1', tone: 'good' }, { k: T(tx`\(G\) on the wall`, tx`壁の上の \(G\)`), v: '0', tone: 'good' });
      }
      ctx.readout(items, mode === 0 ? T(tx`The wall absorbs heat: what remains is the probability that a Gaussian of standard deviation \(\sqrt{2t}=${fm(Math.sqrt(2 * t), 3)}\) centered at height \(s_2\) has not crossed it.`, tx`壁は熱を吸い取ります。残る熱は、高さ \(s_2\) を中心とする標準偏差 \(\sqrt{2t}=${fm(Math.sqrt(2 * t), 3)}\) のガウス分布が壁を越えていない確率です。`)
        : mode === 1 ? T('The insulated wall reflects: the image of the same sign supplies exactly the heat that would have crossed.', '断熱壁は熱を跳ね返します。同じ符号の鏡像が、越えていったはずの熱をちょうど補います。')
          : T(tx`The grounded wall carries the image charge: \(-\partial_{x_2}G\) at the wall is the Poisson kernel, the recipe for every boundary value problem in the half-plane.`, tx`接地された壁が鏡像の電荷を担います。壁での \(-\partial_{x_2}G\) がポアソン核で、半平面のあらゆる境界値問題の処方です。`));

      /* --- left column: the surface over the half-plane --- */
      const cap1 = () => L.setText(st.cap1, st.flat
        ? T(tx`Section of the solution along \(x_1=s_1\), through the source and its image.`, tx`源と鏡像を通る \(x_1=s_1\) に沿った解の断面です。`)
        : T(tx`The solution as a surface over the upper half-plane, ${MNAME[mode][0]}. The glass plate is the wall; the ${imgSign < 0 ? 'violet' : 'orange'} sphere behind it is the image source.${mode === 2 ? tx` The orange curve on the plate is the induced charge \(P(x_1)\).` : ''} Heights are scaled to the peak. Drag the gold knob to move the source.`,
          tx`上半平面上の解を曲面として描いています（${MNAME[mode][1]}）。ガラス板が壁で、その向こうの${imgSign < 0 ? '紫' : 'オレンジ'}の球が鏡像の源です。${mode === 2 ? tx`板の上のオレンジの曲線は誘導電荷 \(P(x_1)\) です。` : ''}高さは山に合わせて縮尺しています。金色のつまみをドラッグして源を動かしてください。`));
      cap1();
      const drawFlat = () => {
        st.v3.replaceChildren();
        const c = st.cur, sec = L.sample(0, YL, 400, (y) => [y, field(c.mode, c.sx, y, c.sx, c.sy, c.t)]);
        const hi = Math.max(...sec.map((p) => p[1]), 1e-9);
        const g = L.fig(st.v3, { x: [0, YL], y: [0, 1.12 * hi], aspect: 0.62, maxH: 360, xlabel: tx`\(x_2\)`, ylabel: tx`\(u(s_1,x_2)\)` });
        g.line(sec, { c: 'c1', w: 2.4 });
        g.vline(c.sy, { c: 'hl', w: 1.2, dash: '4 4' });
      };
      const narrow = ctx.host.clientWidth < 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: narrow ? 0.85 : 0.72, maxH: 500, camera: [2.6, 4.2, 2.6], target: [0, 0.45, 0.15], fov: 30,
        label: T('3D surface of the solution over the half-plane, with the wall and the image source. Drag to rotate; drag the gold knob to move the source.', '半平面上の解の 3D 曲面と、壁と鏡像の源。ドラッグで回転、金色のつまみで源を動かせます。'),
        init(S) {
          st.flat = false; cap1();
          const R = (a, b) => [a, b, (HZ * u(a, b)) / st.cur.peak];
          const col = (a, b, p) => S.cmap.div(clamp(p[2] / HZ, 0, 1));
          st.surf = S.surface(R, { u: [-XL, XL], v: [0, YL], nu: 150, nv: 80, colour: col, rough: 0.5, coat: 0.15 });
          S.light?.(1.15);
          S.box([2 * XL + 0.1, 1.8 * YL, 0.03], [0, 0.6 * YL - 0.75, -0.035], { c: '#8a8f96', rough: 0.7, metal: 0.2, opacity: 1 });
          st.plates = [S.box([2 * XL + 0.1, 0.03, 0.55], [0, -0.02, 0.2], { c: 'c1', glass: true, thickness: 0.03 }), S.box([2 * XL + 0.1, 0.03, 0.55], [0, -0.02, 0.2], { c: 'c2', glass: true, thickness: 0.03 }),
            S.box([2 * XL + 0.1, 0.03, 0.55], [0, -0.02, 0.2], { c: '#c7ccd2', glass: true, thickness: 0.03 })];
          st.img = [S.sphere([0, 0, 0], 0.09, { c: 'c4' }), S.sphere([0, 0, 0], 0.09, { c: 'c2' })];
          st.rod = S.lines([[[0, 0, 0], [0, 0, 0]]], { c: 'muted', opacity: 0.7 });
          st.pk = S.tube([[0, 0, 0], [0.1, 0, 0]], { r: 0.012, c: 'c2', glow: 0.2 });
          st.sLab = S.label(tx`\(s\)`, [0, 0, 0], { dx: 14, dy: 8 });
          st.iLab = S.label(tx`\(s^*\)`, [0, 0, 0], { align: 'middle', to: [0, 0, 0] });
          st.wLab = S.label(T('wall', '壁'), [0, 0, 0], { small: true, align: 'middle', to: [XL - 0.15, 0, 0.47] });
          const y0 = 0.6 * YL - 0.75 - 0.9 * YL, y1 = 0.6 * YL - 0.75 + 0.9 * YL, P = []; for (const x of [-XL - 0.05, XL + 0.05]) for (const y of [y0, y1]) P.push([x, y, -0.05]);
          for (const x of [-XL, XL]) P.push([x, 0, 0.48]); for (const x of [-1, 0, 1]) P.push([x, 1.2, HZ + 0.12], [x, 0.4, HZ + 0.12]);
          frame(S, P, narrow ? [2.3, 3.9, 2.7] : [2.5, 3.7, 2.5], [-0.93, 0.93, -0.84, 0.84]);
          st.wLab.set([XL - 0.15, 0, 0.72]);
          st.knob = S.handle([0, 0, 0], { c: 'hl', r: 0.055, plane: [[0, 0, 1], [0, 0, HZ + 0.07]], onDrag: (q) => { moveSrc(q.x, q.y); return [st.cur.sx, st.cur.sy, HZ + 0.07]; } });
          st.knob.castShadow = false;
          st.apply = () => {
            const c = st.cur, ig = c.mode === 1 ? 1 : 0;
            st.surf.update(R, col);
            st.plates.forEach((p, i) => { p.visible = i === c.mode; });
            st.img.forEach((s, i) => { s.visible = i === ig; s.at([c.sx, -c.sy, 0.12]); });
            const top = (HZ * u(c.sx, c.sy)) / c.peak;
            st.rod.update([[[c.sx, c.sy, top + 0.02], [c.sx, c.sy, HZ + 0.07]], [[c.sx, c.sy, 0.002], [c.sx, -c.sy, 0.002]]]);
            const pm = 1 / (PI * c.sy);
            st.pk.update(c.mode === 2 ? L.sample(-XL, XL, 160, (x) => [x, 0.006, 0.02 + (0.42 * poisson(x, c.sx, c.sy)) / pm]) : [[0, 0, -1], [0.01, 0, -1]]);
            st.pk.visible = c.mode === 2;
            st.knob.at([c.sx, c.sy, HZ + 0.07]);
            st.sLab.set([c.sx, c.sy, HZ + 0.07]); st.iLab.set([c.sx, -c.sy, 0.62]).point([c.sx, -c.sy, 0.2]);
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
