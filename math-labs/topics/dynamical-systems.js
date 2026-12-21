'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = window.LabDefs = window.LabDefs || {};
  const PI = Math.PI, tx = String.raw;
  const nm = (x, d = 3) => fmt(x, d).replace(/−/g, '-');   // a number to put inside \( \)

  /* ================= models (pure mathematics, no DOM) ================= */
  const logi = (r, x) => r * x * (1 - x);
  function lyap(r, x = 0.3141, burn = 300, n = 600) {
    let s = 0;
    for (let i = 0; i < burn; i++) x = logi(r, x);
    for (let i = 0; i < n; i++) { x = logi(r, x); s += Math.log(Math.max(1e-12, Math.abs(r * (1 - 2 * x)))); }
    return s / n;
  }
  function period(r, x0) {
    let x = x0;
    for (let i = 0; i < 3000; i++) x = logi(r, x);
    const ref = x;
    for (let p = 1; p <= 64; p++) { x = logi(r, x); if (Math.abs(x - ref) < 1e-7) return p; }
    return 0;
  }
  // superstable parameter of the 2^n cycle: f^(2^n)(1/2) = 1/2, by Newton's method from a guess
  function superstable(n, guess) {
    let r = guess;
    for (let it = 0; it < 60; it++) {
      let x = 0.5, dx = 0;
      for (let k = 0; k < 2 ** n; k++) { dx = x * (1 - x) + r * (1 - 2 * x) * dx; x = r * x * (1 - x); }
      const g = x - 0.5, step = g / dx;
      r -= step;
      if (Math.abs(step) < 1e-15) break;
    }
    return r;
  }
  // R_0, R_1, ... and the ratios (R_{n-1} - R_{n-2}) / (R_n - R_{n-1}) that tend to Feigenbaum's delta
  function feigenbaum(N = 8) {
    const R = [2, 1 + Math.sqrt(5)];
    for (let n = 2; n <= N; n++) { const d = (R[n - 1] - R[n - 2]) / 4.669; R.push(superstable(n, R[n - 1] + d)); }
    const ratios = []; for (let n = 2; n <= N; n++) ratios.push((R[n - 1] - R[n - 2]) / (R[n] - R[n - 1]));
    return { R, ratios, delta: ratios[ratios.length - 1] };
  }
  // linear classification from trace and determinant
  function classify(tau, det, eps = 1e-9) {
    if (det < -eps) return 'saddle';
    if (Math.abs(det) <= eps) return 'degenerate';
    if (Math.abs(tau) <= eps) return 'center';
    const disc = tau * tau / 4 - det;
    if (disc < -eps) return tau < 0 ? 'stable spiral' : 'unstable spiral';
    if (disc > eps) return tau < 0 ? 'stable node' : 'unstable node';
    return tau < 0 ? 'stable star or degenerate node' : 'unstable star or degenerate node';
  }
  const linEig = (tau, det) => { const disc = tau * tau / 4 - det; return disc >= 0 ? { re: [tau / 2 + Math.sqrt(disc), tau / 2 - Math.sqrt(disc)], im: 0 } : { re: [tau / 2, tau / 2], im: Math.sqrt(-disc) }; };
  // the matrix with this trace and determinant used by the experiment: A = [[tau/2, 1], [k, tau/2]], k = tau^2/4 - det
  const linA = (tau, det) => [[tau / 2, 1], [tau * tau / 4 - det, tau / 2]];
  const linField = (tau, det, eps) => { const A = linA(tau, det); return (x, y) => { const r2 = x * x + y * y; return [A[0][0] * x + A[0][1] * y - eps * r2 * x, A[1][0] * x + A[1][1] * y - eps * r2 * y]; }; };
  // RK4 in any dimension
  function rk4(f, y, h) {
    const k1 = f(y), a = y.map((v, i) => v + h / 2 * k1[i]), k2 = f(a), b = y.map((v, i) => v + h / 2 * k2[i]), k3 = f(b), c = y.map((v, i) => v + h * k3[i]), k4 = f(c);
    return y.map((v, i) => v + h / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
  }
  // van der Pol
  const vdpF = (mu) => ([x, y]) => [y, mu * (1 - x * x) * y - x];
  function vdpOrbit(mu, p0, Tmax, h = 0.01) {
    const f = vdpF(mu), pts = [p0.slice()]; let p = p0.slice();
    for (let t = 0; t < Tmax; t += h) { p = rk4(f, p, h); if (!p.every(Number.isFinite) || Math.hypot(p[0], p[1]) > 60) break; pts.push(p); }
    return pts;
  }
  // limit cycle of van der Pol (mu > 0): settle, then measure the period between upward crossings of y = 0 at x > 0... use x = 0, y > 0
  function vdpCycle(mu, h = 0.002) {
    if (mu <= 0) return null;
    const f = vdpF(mu);
    let p = [2, 0], t = 0;
    const settle = 40 + 12 * mu;
    while (t < settle) { p = rk4(f, p, h); t += h; }
    const cross = [];
    let amp = 0, ymax = 0;
    const pts = [];
    while (cross.length < 3 && t < settle + 60 + 20 * mu) {
      const q = rk4(f, p, h);
      if (p[0] < 0 && q[0] >= 0) cross.push(t + h * (-p[0]) / (q[0] - p[0]));
      if (cross.length >= 1 && cross.length < 2) { pts.push(q); amp = Math.max(amp, Math.abs(q[0])); ymax = Math.max(ymax, Math.abs(q[1])); }
      p = q; t += h;
    }
    return { period: cross[2] - cross[1], amp, ymax, pts };
  }
  const vdpPeriodSmall = (mu) => 2 * PI * (1 + mu * mu / 16);
  const vdpPeriodLarge = (mu) => (3 - 2 * Math.log(2)) * mu + 3 * 2.338107 * Math.pow(mu, -1 / 3);
  // Lorenz
  const SIG = 10, BB = 8 / 3;
  const lorenzF = (r, s = SIG, b = BB) => ([x, y, z]) => [s * (y - x), x * (r - z) - y, x * y - b * z];
  const lorenzFixed = (r, b = BB) => r <= 1 ? [[0, 0, 0]] : [[0, 0, 0], [Math.sqrt(b * (r - 1)), Math.sqrt(b * (r - 1)), r - 1], [-Math.sqrt(b * (r - 1)), -Math.sqrt(b * (r - 1)), r - 1]];
  const hopfR = (s = SIG, b = BB) => s * (s + b + 3) / (s - b - 1);
  // eigenvalues of the Jacobian at C+-: lambda^3 + (s+b+1) lambda^2 + b(s+r) lambda + 2 s b (r-1) = 0
  function lorenzEig(r, s = SIG, b = BB) {
    const a2 = s + b + 1, a1 = b * (s + r), a0 = 2 * s * b * (r - 1);
    const P = (l) => ((l + a2) * l + a1) * l + a0;
    let lo = -a2 - 50, hi = 0;
    for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (P(m) > 0) hi = m; else lo = m; }
    const l1 = (lo + hi) / 2, B = a2 + l1, C = a1 + B * l1;   // l^2 + B l + C after deflation
    const disc = B * B / 4 - C;
    return disc < 0 ? { real: l1, re: -B / 2, im: Math.sqrt(-disc) } : { real: l1, re: -B / 2 + Math.sqrt(disc), im: 0, re2: -B / 2 - Math.sqrt(disc) };
  }
  function lorenzOrbit(r, p0, n, h = 0.005) {
    const f = lorenzF(r), pts = [p0.slice()]; let p = p0.slice();
    for (let i = 0; i < n; i++) { p = rk4(f, p, h); pts.push(p); }
    return pts;
  }
  // successive local maxima of z along an orbit
  function zMaxima(pts) { const out = []; for (let i = 1; i + 1 < pts.length; i++) if (pts[i][2] > pts[i - 1][2] && pts[i][2] >= pts[i + 1][2]) out.push(pts[i][2]); return out; }

  window.LabModels = window.LabModels || {};
  window.LabModels['dynamical-systems'] = { logi, lyap, period, superstable, feigenbaum, classify, linEig, linA, linField, rk4, vdpF, vdpOrbit, vdpCycle, vdpPeriodSmall, vdpPeriodLarge, lorenzF, lorenzFixed, hopfR, lorenzEig, lorenzOrbit, zMaxima };
  if (!L) return;   // loaded for the checks only

  const KIND = {
    saddle: ['saddle', '鞍点'], degenerate: ['degenerate: a line of equilibria', '退化：平衡点の直線'], center: ['center', '中心'],
    'stable spiral': ['stable spiral', '安定渦状点'], 'unstable spiral': ['unstable spiral', '不安定渦状点'],
    'stable node': ['stable node', '安定結節点'], 'unstable node': ['unstable node', '不安定結節点'],
    'stable star or degenerate node': ['stable degenerate node', '安定退化結節点'], 'unstable star or degenerate node': ['unstable degenerate node', '不安定退化結節点'],
  };
  const kindT = (k) => T(...KIND[k]);

  /* ---------- 1. linear spiral ---------- */
  D.phase = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const a = v.a, x0 = v.x, y0 = v.y;
      const r0 = Math.hypot(x0, y0);
      const z = (t) => { const s = Math.exp(a * t), c = Math.cos(t), n = Math.sin(t); return [s * (x0 * c - y0 * n), s * (x0 * n + y0 * c)]; };
      let Tm = 4 * PI;
      if (a > 0 && r0 > 0) Tm = Math.min(Tm, Math.log(2.6 / r0) / a);
      Tm = Math.max(Tm, 0.5);
      const R = Math.min(3, Math.max(1.5, 1.15 * r0 * Math.exp(Math.max(0, a * Tm))));
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Phase plane. Drag the gold point to choose \(z(0)\).`, tx`相平面。金色の点をドラッグして \(z(0)\) を選びます。`));
      L.h('p', 'lab-cap', c2, T(tx`The same solution in time, inside its envelope \(\pm|z(0)|e^{at}\).`, tx`同じ解を時間に沿って描き、包絡線 \(\pm|z(0)|e^{at}\) と比べます。`));
      const f = L.fig(c1, { x: [-R, R], y: [-R, R], equal: true, maxH: 400, xlabel: 'x', ylabel: 'y' });
      f.field((x, y) => [a * x - y, x + a * y], { n: f.small ? 11 : 13, c: 'muted' });
      const path = L.sample(0, Tm, 700, z);
      f.line(path, { c: 'c1', w: 1.4, op: 0.35 });
      f.dot(0, 0, { c: 'ink', r: 4, hollow: a > 1e-9 });
      const g = L.fig(c2, { x: [0, 4 * PI], y: [-R, R], aspect: 0.8, maxH: 400, xlabel: 't', ticksX: [[0, '0'], [PI, 'π'], [2 * PI, '2π'], [3 * PI, '3π'], [4 * PI, '4π']] });
      const env = (t) => r0 * Math.exp(a * t);
      g.line(L.sample(0, 4 * PI, 300, env), { c: 'muted', w: 1.3, dash: '5 4' });
      g.line(L.sample(0, 4 * PI, 300, (t) => -env(t)), { c: 'muted', w: 1.3, dash: '5 4' });
      g.line(L.sample(0, Tm, 600, (t) => z(t)[0]), { c: 'c1', w: 2.2 });
      g.line(L.sample(0, Tm, 600, (t) => z(t)[1]), { c: 'c3', w: 2.2 });
      f.handle(x0, y0, { c: 'hl', snap: 0.1, bounds: [-2, 2, -2, 2], label: T('Initial point', '初期点'), onDrag: (x, y) => { ctx.set('x', x, true); ctx.set('y', y); } });
      const D0 = 1.5;
      ctx.state.anim = L.animator(ctx.host, (dt, t) => {
        const tt = Math.min(t % (Tm + D0), Tm);
        f.clear('over'); g.clear('over');
        const k = Math.max(2, Math.round(700 * tt / Tm));
        f.line(path.slice(0, k), { c: 'c1', w: 2.6, layer: 'over' });
        const p = z(tt), vel = [a * p[0] - p[1], p[0] + a * p[1]], sp = Math.hypot(...vel);
        if (sp > 1e-9) {
          let len = R * L.clamp(0.12 + 0.1 * sp, 0.15, 0.3);
          const ux = vel[0] / sp, uy = vel[1] / sp, lim = 0.96 * R;
          if (ux > 0) len = Math.min(len, (lim - p[0]) / ux); if (ux < 0) len = Math.min(len, (-lim - p[0]) / ux);
          if (uy > 0) len = Math.min(len, (lim - p[1]) / uy); if (uy < 0) len = Math.min(len, (-lim - p[1]) / uy);
          len = Math.max(len, 0.08 * R);
          f.arrow(p, [p[0] + vel[0] / sp * len, p[1] + vel[1] / sp * len], { c: 'c2', w: 2.4, layer: 'over' });
        }
        f.dot(p[0], p[1], { c: 'c1', r: 5.5 });
        g.vline(tt, { c: 'hl', w: 1.2, dash: '2 3', layer: 'over' });
        g.dot(tt, p[0], { c: 'c1', r: 4.5 }); g.dot(tt, p[1], { c: 'c3', r: 4.5 });
      }, { autoplay: false, initialT: Tm, playLabel: T('Play the motion', '運動を再生') });
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`trajectory, and \(x(t)\)`, tx`軌道と \(x(t)\)`) }, { c: 'c3', label: tx`\(y(t)\)` }, { c: 'c2', label: T(tx`velocity direction \((\dot x,\dot y)\) at the current point, length not to scale`, tx`現在の点での速度 \((\dot x,\dot y)\) の向き、長さは縮尺なし`) }, { c: 'muted', dash: true, label: T(tx`envelope \(\pm|z(0)|e^{at}\)`, tx`包絡線 \(\pm|z(0)|e^{at}\)`) }]);
      const kind = Math.abs(a) < 1e-9 ? T('center: closed circles', '中心：閉じた円') : a < 0 ? T('stable spiral', '安定渦状点') : T('unstable spiral', '不安定渦状点');
      ctx.readout([
        { k: T('eigenvalues', '固有値'), v: tx`\(\lambda=${nm(a, 2)}\pm i\)`, tone: 'key' },
        { k: T('type', '種類'), v: kind, tone: Math.abs(a) < 1e-9 ? undefined : a < 0 ? 'good' : 'warn' },
        { k: T(tx`radius factor per turn \(e^{2\pi a}\)`, tx`1周での半径の倍率 \(e^{2\pi a}\)`), v: fmt(Math.exp(2 * PI * a), 4) },
        { k: T('period of rotation', '回転の周期'), v: tx`\(2\pi\)` },
      ], T(tx`The imaginary part \(1\) sets the rotation; the real part \(a\) alone decides whether the radius shrinks or grows.`, tx`虚部 \(1\) が回転を決め、実部 \(a\) だけが半径の縮小か増大かを決めます。`));
    },
  };

  /* ---------- 2. saddle-node ---------- */
  D.bifurcation = {
    render(ctx, v) {
      const mu = v.mu, s = mu > 0 ? Math.sqrt(mu) : 0;
      const eq = mu > 1e-9 ? [-s, s] : Math.abs(mu) <= 1e-9 ? [0] : [];
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`The graph of \(\dot x=\mu-x^2\) and the phase line on the \(x\)-axis.`, tx`\(\dot x=\mu-x^2\) のグラフと、\(x\) 軸上の相直線。`));
      L.h('p', 'lab-cap', c2, T(tx`Bifurcation diagram: equilibria against \(\mu\). Drag the gold handle.`, tx`分岐図：\(\mu\) に対する平衡点。金色のハンドルをドラッグできます。`));
      const f = L.fig(c1, { x: [-2.2, 2.2], y: [-3, 2.4], aspect: 0.85, maxH: 360, xlabel: 'x', ylabel: tx`\(\dot x\)` });
      f.area(L.sample(-2.2, 2.2, 300, (x) => mu - x * x), { c: 'c3', fo: 0.1 });
      f.line(L.sample(-2.2, 2.2, 300, (x) => mu - x * x), { c: 'c1', w: 2.4 });
      const pxu = f.X(1) - f.X(0), pyu = f.Y(0) - f.Y(1);
      const hw = 11 / pxu, hh = 6.5 / pyu;
      const bold = (xa, xb) => {
        const dir = Math.sign(xb - xa), tip = xb, base = xb - dir * hw;
        f.seg([xa, 0], [base, 0], { c: 'c2', w: 3.2, layer: 'over' });
        f.poly([[tip, 0], [base, hh], [base, -hh]], { c: 'c2', fill: true, fo: 1, w: 1, layer: 'over' });
      };
      const cuts = [-2.2, ...eq, 2.2];
      for (let i = 0; i + 1 < cuts.length; i++) {
        const lo = cuts[i], hi = cuts[i + 1], m = (lo + hi) / 2, dir = Math.sign(mu - m * m);
        if (hi - lo < 0.25) continue;
        const gap = Math.min(0.12, (hi - lo) * 0.08), span = hi - lo - 2 * gap;
        const k = Math.max(1, Math.min(4, Math.floor(span / 0.5)));
        const cell = span / k, len = Math.min(0.42, cell * 0.72);
        for (let j = 0; j < k; j++) { const c = lo + gap + cell * (j + 0.5); bold(c - dir * len / 2, c + dir * len / 2); }
      }
      eq.forEach((x) => {
        const stable = x > 1e-9, semi = Math.abs(x) <= 1e-9;
        f.dot(x, 0, { c: semi ? 'hl' : stable ? 'c3' : 'c2', r: 7, hollow: !stable && !semi });
        f.text(x, 0, semi ? T('semi-stable', '半安定') : stable ? T('stable', '安定') : T('unstable', '不安定'), { dy: 22, small: true });
      });
      if (!eq.length) f.text(0, mu, T(tx`no equilibrium: every \(x\) drifts left`, tx`平衡点なし：すべての \(x\) が左へ流れる`), { dy: -10, small: true });
      const b = L.fig(c2, { x: [-1, 2], y: [-2, 2], aspect: 0.85, maxH: 360, xlabel: tx`\(\mu\)`, ylabel: tx`\(x^*\)` });
      b.field((m, x) => [0, m - x * x], { n: b.small ? 9 : 11, c: 'muted' });
      b.line(L.sample(0, 2, 200, (m) => Math.sqrt(m)), { c: 'c3', w: 2.8 });
      b.line(L.sample(0, 2, 200, (m) => -Math.sqrt(m)), { c: 'c2', w: 2.8, dash: '6 4' });
      b.dot(0, 0, { c: 'ink', r: 3.5 });
      b.text(0, 0, T('fold', '折り返し'), { anchor: 'end', dx: -8, dy: 4, small: true });
      b.vline(mu, { c: 'hl', w: 1.6, dash: '3 3' });
      eq.forEach((x) => b.dot(mu, x, { c: Math.abs(x) < 1e-9 ? 'hl' : x > 0 ? 'c3' : 'c2', r: 6.5, hollow: x < -1e-9 }));
      b.handle(mu, -1.75, { c: 'hl', axis: 'x', bounds: [-1, 2, -2, 2], label: T('Parameter mu', 'パラメータ μ'), onDrag: (m) => ctx.set('mu', m) });
      L.legend(ctx.host, [{ c: 'c1', label: tx`\(\dot x=\mu-x^2\)` }, { c: 'c2', label: T('flow direction on the line', '直線上の流れの向き') }, { kind: 'dot', c: 'c3', label: T(tx`stable \(x^*=\sqrt\mu\)`, tx`安定 \(x^*=\sqrt\mu\)`) }, { c: 'c2', dash: true, label: T(tx`unstable \(x^*=-\sqrt\mu\)`, tx`不安定 \(x^*=-\sqrt\mu\)`) }]);
      ctx.readout([
        { k: tx`\(\mu\)`, v: fmt(mu, 2) },
        { k: T('equilibria', '平衡点'), v: eq.length ? eq.map((x) => fmt(x, 3)).join(', ') : T('none', 'なし'), tone: 'key' },
        { k: tx`\(f'(x^*)=-2x^*\)`, v: eq.length ? eq.map((x) => fmt(-2 * x, 3)).join(', ') : '·' },
      ], Math.abs(mu) <= 1e-9 ? T(tx`At \(\mu=0\) the single equilibrium attracts from the right and repels to the left, with \(f'(0)=0\).`, tx`\(\mu=0\) では唯一の平衡点が右側から吸引し、左側へは反発します。\(f'(0)=0\) です。`)
        : mu > 0 ? T(tx`\(f'<0\) at \(\sqrt\mu\) (attracting) and \(f'>0\) at \(-\sqrt\mu\) (repelling). As \(\mu\) falls to \(0\) the two collide and vanish.`, tx`\(\sqrt\mu\) で \(f'<0\)（吸引）、\(-\sqrt\mu\) で \(f'>0\)（反発）です。\(\mu\) が \(0\) に下がると2つは衝突して消えます。`)
          : T(tx`\(\mu-x^2<0\) everywhere, so every solution decreases without bound.`, tx`どこでも \(\mu-x^2<0\) なので、すべての解は際限なく減少します。`));
    },
  };

  /* ---------- 3. logistic map ---------- */
  // period-doubling points r_1..r_4 and the accumulation point r_inf (published values)
  const DOUBLINGS = [3, 1 + Math.sqrt(6), 3.5440903596, 3.5644072661], RINF = 3.5699456718;
  D.chaos = {
    render(ctx, v) {
      const r = v.r, x0 = v.x, st = ctx.state, N = 50, eps = 1e-6;
      const A = [x0], B = [x0 + eps];
      for (let n = 0; n < N; n++) { A.push(logi(r, A[n])); B.push(logi(r, B[n])); }
      const split = A.findIndex((a, i) => Math.abs(a - B[i]) > 0.1);
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Cobweb: go up to the parabola, across to the diagonal, repeat. Drag \(x_0\).`, tx`クモの巣図：放物線まで上がり、対角線まで横に移る操作を繰り返します。\(x_0\) をドラッグできます。`));
      L.h('p', 'lab-cap', c2, T(tx`Two orbits starting \(10^{-6}\) apart.`, tx`\(10^{-6}\) だけ離れて出発する2つの軌道。`));
      const cw = L.fig(c1, { x: [0, 1], y: [0, 1], equal: true, maxH: 330, xlabel: tx`\(x_n\)`, ylabel: tx`\(x_{n+1}\)` });
      cw.line([[0, 0], [1, 1]], { c: 'muted', w: 1.2 });
      cw.line(L.sample(0, 1, 200, (x) => logi(r, x)), { c: 'c1', w: 2.4 });
      const web = [[x0, 0]];
      for (let n = 0; n < 40; n++) { web.push([A[n], A[n + 1]]); web.push([A[n + 1], A[n + 1]]); }
      cw.line(web.slice(0, 12), { c: 'c2', w: 1.6, op: 0.95 });
      cw.line(web.slice(11), { c: 'c2', w: 1, op: 0.45 });
      const fp = 1 - 1 / r;
      cw.dot(fp, fp, { c: 'ink', r: 4, hollow: true });
      cw.handle(x0, 0.02, { c: 'hl', axis: 'x', bounds: [0.05, 0.9, 0, 1], label: T('Initial value', '初期値'), onDrag: (x) => ctx.set('x', x) });
      const ts = L.fig(c2, { x: [0, N], y: [0, 1.14], ticksY: [[0, '0'], [0.25, '0.25'], [0.5, '0.5'], [0.75, '0.75'], [1, '1']], aspect: 0.8, maxH: 330, xlabel: 'n', ylabel: tx`\(x_n\)` });
      if (split > 0) { ts.rect(split, 0, N - split, 1.14, { c: 'c2', fo: 0.07, nostroke: true, layer: 'under' }); ts.vline(split, { c: 'c2', w: 1.2 }); ts.text(split, 1.14, T(`apart from n = ${split}`, `n = ${split} から分離`), { anchor: split > N * 0.6 ? 'end' : 'start', dx: split > N * 0.6 ? -5 : 5, dy: 14, small: true, c: 'c2' }); }
      ts.line(A.map((y, n) => [n, y]), { c: 'c1', w: 1.8 });
      ts.line(B.map((y, n) => [n, y]), { c: 'c4', w: 1.8, dash: '5 3' });
      A.forEach((y, n) => ts.dot(n, y, { c: 'c1', r: 2.4 }));
      ts.hover((x) => { const n = Math.round(x); if (n < 0 || n > N) return null; return { x: n, text: `n = ${n}: ${fmt(A[n], 5)} · ${fmt(B[n], 5)}` }; });

      L.h('p', 'lab-cap', ctx.host, T(tx`Long-run values of \(x_n\) for every \(r\) (orbit diagram), with the period-doubling points \(r_1,\dots,r_4\) and their limit \(r_\infty\) marked, and the Lyapunov exponent \(\lambda(r)\) below it. Drag the gold handle to set \(r\).`, tx`各 \(r\) での \(x_n\) の長期的な値（軌道図）。周期倍分岐点 \(r_1,\dots,r_4\) とその極限 \(r_\infty\) を示し、下にリャプノフ指数 \(\lambda(r)\) を描きます。金色のハンドルで \(r\) を設定します。`));
      const bd = L.fig(ctx.host, { x: [2, 4], y: [0, 1], aspect: 0.4, maxH: 300, ylabel: 'x' });
      const res = 2, cwid = Math.max(1, Math.round(bd.pw / res)), chh = Math.max(1, Math.round(bd.ph / res));
      const key = `${cwid}x${chh}`;
      if (st.bdKey !== key) {
        const H = new Float32Array(cwid * chh);
        for (let i = 0; i < cwid; i++) {
          const rr = 2 + 2 * (i + 0.5) / cwid; let x = 0.2;
          for (let k = 0; k < 400; k++) x = logi(rr, x);
          for (let k = 0; k < 1500; k++) { x = logi(rr, x); const j = Math.min(chh - 1, Math.max(0, Math.floor((1 - x) * chh))); H[j * cwid + i] += 1; }
        }
        const M = new Float32Array(cwid);
        for (let i = 0; i < cwid; i++) { let m = 0; for (let j = 0; j < chh; j++) m = Math.max(m, H[j * cwid + i]); M[i] = m; }
        st.bd = H; st.bdMax = M; st.bdKey = key;
      }
      const H = st.bd, M = st.bdMax;
      const pl = L.colours().plate, dark = 0.299 * pl[0] + 0.587 * pl[1] + 0.114 * pl[2] < 128;
      bd.raster((x, y) => {
        const i = Math.min(cwid - 1, Math.floor((x - 2) / 2 * cwid)), j = Math.min(chh - 1, Math.floor((1 - y) * chh)); const c = H[j * cwid + i];
        if (!c) return 0;
        const rel = Math.log(1 + c) / Math.log(1 + Math.max(2, M[i]));
        return dark ? 0.12 + 0.88 * rel * rel : 0.3 + 0.7 * rel;
      }, { cmap: 'seq', res });
      DOUBLINGS.forEach((rr, i) => { bd.vline(rr, { c: 'c3', w: 1, dash: '2 3', op: 0.8 }); if (i < 2) bd.text(rr, 1, tx`\(r_${i + 1}\)`, { dy: 14, dx: -3, anchor: 'end', small: true, c: 'c3' }); });
      bd.vline(RINF, { c: 'c3', w: 1.2, op: 0.9 });
      bd.text(RINF, 1, tx`\(r_\infty\)`, { dy: 14, dx: 4, anchor: 'start', small: true, c: 'c3' });
      bd.vline(r, { c: 'hl', w: 1.8, dash: false, op: 0.9 });
      bd.handle(r, 0.06, { c: 'hl', axis: 'x', bounds: [2, 4, 0, 1], label: T('Parameter r', 'パラメータ r'), onDrag: (x) => ctx.set('r', x) });
      if (!st.ly) st.ly = L.seq(401, (i) => [2 + 2 * i / 400, lyap(2 + 2 * i / 400)]);
      const ly = L.fig(ctx.host, { x: [2, 4], y: [-1.5, 0.9], aspect: 0.2, minH: 140, maxH: 170, xlabel: 'r', ylabel: tx`\(\lambda\)`, ticksY: [[-1, '−1'], [0, '0'], [0.5, '0.5']] });
      ly.area(st.ly.map(([x, y]) => [x, Math.max(0, y)]), { c: 'c2', fo: 0.35 });
      ly.line(st.ly.map(([x, y]) => [x, Math.max(-1.5, y)]), { c: 'c1', w: 1.4 });
      const lam = lyap(r);
      ly.vline(r, { c: 'hl', w: 1.8, dash: false, op: 0.9 });
      ly.dot(r, Math.max(-1.5, lam), { c: 'hl', r: 5 });
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`map, orbit \(x_n\), \(\lambda(r)\)`, tx`写像・軌道 \(x_n\)・\(\lambda(r)\)`) }, { c: 'c4', dash: true, label: T(tx`orbit from \(x_0+10^{-6}\)`, tx`\(x_0+10^{-6}\) からの軌道`) }, { c: 'c2', label: T('cobweb', 'クモの巣') }, { c: 'c3', dash: true, label: T('period-doubling points', '周期倍分岐点') }, { kind: 'fill', c: 'c2', label: T(tx`\(\lambda>0\): sensitive dependence`, tx`\(\lambda>0\)：鋭敏な依存`) }]);
      const p = period(r, x0);
      ctx.readout([
        { k: tx`\(r\)`, v: fmt(r, 2) },
        { k: T(tx`Lyapunov exponent \(\lambda\)`, tx`リャプノフ指数 \(\lambda\)`), v: lam < -12 ? T(tx`\(-\infty\) (superstable)`, tx`\(-\infty\)（超安定）`) : fmt(lam, 3), tone: lam > 0.005 ? 'warn' : 'good' },
        { k: T('long-run behavior', '長期的な振る舞い'), v: p ? (p === 1 ? T(`fixed point ${fmt(1 - 1 / r, 4)}`, `不動点 ${fmt(1 - 1 / r, 4)}`) : T(`period ${p}`, `周期 ${p}`)) : T('no period up to 64 found', '64 以下の周期なし'), tone: 'key' },
        { k: T('orbits differ by 0.1 at', '差が 0.1 を超える n'), v: split > 0 ? `n = ${split}` : T(`not within ${N}`, `${N} 以内ではなし`) },
        { k: T(tx`Feigenbaum ratio \(\frac{r_3-r_2}{r_4-r_3}\)`, tx`ファイゲンバウム比 \(\frac{r_3-r_2}{r_4-r_3}\)`), v: fmt((DOUBLINGS[2] - DOUBLINGS[1]) / (DOUBLINGS[3] - DOUBLINGS[2]), 3) },
      ], T(tx`\(\lambda>0\) means nearby orbits separate like \(e^{\lambda n}\); periodic windows (\(\lambda<0\)) are scattered through the chaotic range. The gaps between doublings shrink by \(\delta\approx4.669\) each time.`, tx`\(\lambda>0\) は近い軌道が \(e^{\lambda n}\) のように離れることを意味します。カオス的な範囲にも周期窓（\(\lambda<0\)）が散らばっています。周期倍分岐の間隔は毎回 \(\delta\approx4.669\) 分の1に縮みます。`));
    },
  };

  /* ---------- 4. linearization: the trace-determinant plane and Hartman-Grobman ---------- */
  D['ds-linearize'] = {
    render(ctx, v) {
      const tau = v.tau, det = v.det, eps = v.eps, st = ctx.state;
      st.p0 ||= [1.3, 0.9];
      const kind = classify(tau, det), ev = linEig(tau, det), F = linField(tau, det, eps);
      const hyper = Math.abs(det) > 1e-9 && !(kind === 'center');
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`The trace and determinant of the Jacobian \(A\) at the equilibrium decide its type. Drag the gold point.`, tx`平衡点でのヤコビ行列 \(A\) の跡と行列式が型を決めます。金色の点をドラッグしてください。`));
      L.h('p', 'lab-cap', c2, T(tx`The flow of \(\dot{\mathbf x}=A\mathbf x-\varepsilon|\mathbf x|^2\mathbf x\) near the equilibrium. Drag the blue point to start a trajectory.`, tx`平衡点の近くでの \(\dot{\mathbf x}=A\mathbf x-\varepsilon|\mathbf x|^2\mathbf x\) の流れ。青い点をドラッグすると軌道の出発点が変わります。`));
      const f = L.fig(c1, { x: [-3, 3], y: [-2, 3], aspect: 0.86, maxH: 380, xlabel: tx`\(\tau=\operatorname{tr}A\)`, ylabel: tx`\(\Delta=\det A\)` });
      f.rect(-3, -2, 6, 2, { c: 'c2', fo: 0.07, nostroke: true, layer: 'under' });
      f.area(L.sample(-3, 3, 200, (t) => Math.min(3, t * t / 4)), { c: 'c3', fo: 0.08, base: 0 });
      f.line(L.sample(-3, 3, 200, (t) => t * t / 4), { c: 'c3', w: 2, dash: '6 4' });
      f.seg([0, 0], [0, 3], { c: 'c4', w: 3 });
      f.hline(0, { c: 'ink', w: 1.2 });
      const lab = (x, y, s, o = {}) => f.text(x, y, s, { small: true, c: 'muted', layer: 'main', ...o });
      lab(0, -1.15, T('saddles', '鞍点'));
      lab(-1.15, 2.55, T('stable spirals', '安定渦状点'));
      lab(1.15, 2.55, T('unstable spirals', '不安定渦状点'));
      lab(-2.45, 0.45, T('stable nodes', '安定結節点'));
      lab(2.45, 0.45, T('unstable nodes', '不安定結節点'));
      lab(0, 3, T('centers', '中心'), { dy: 12, c: 'c4' });
      lab(2.2, 1.21, tx`\(\Delta=\tau^2/4\)`, { anchor: 'end', dx: -6, dy: -4, c: 'c3' });
      f.dot(tau, det, { c: 'hl', r: 5 });
      f.handle(tau, det, { c: 'hl', snap: 0.1, bounds: [-3, 3, -2, 3], label: T('Trace and determinant', '跡と行列式'), onDrag: (x, y) => { ctx.set('tau', x, true); ctx.set('det', y); } });
      // the phase portrait
      const R = 2;
      const g = L.fig(c2, { x: [-R, R], y: [-R, R], equal: true, maxH: 380, xlabel: 'x', ylabel: 'y' });
      const seeds = L.seq(12, (i) => [1.9 * Math.cos(i * PI / 6 + 0.26), 1.9 * Math.sin(i * PI / 6 + 0.26)]).concat(L.seq(6, (i) => [0.7 * Math.cos(i * PI / 3), 0.7 * Math.sin(i * PI / 3)]));
      g.stream(F, seeds, { c: 'muted', w: 1.1, op: 0.75, h: 0.02, steps: 500 });
      const k = tau * tau / 4 - det;
      if (k > 1e-9 && Math.abs(det) > 1e-9) {
        const s = Math.sqrt(k);
        [[s, 'c3', ev.re[0]], [-s, 'c4', ev.re[1]]].forEach(([m, c, l]) => {
          const u = 1 / Math.hypot(1, m);
          g.line([[-2.2 * u, -2.2 * u * m], [2.2 * u, 2.2 * u * m]], { c, w: 2, dash: '7 4' });
          const ex = 1.62 * u, ey = 1.62 * u * m;
          g.text(ex, ey, tx`\(\lambda=${nm(l, 2)}\)`, { small: true, c, anchor: 'start', dx: 6, dy: ey > 0 ? -4 : 14 });
        });
      }
      // a trajectory of the nonlinear system from the blue point, and of its linearization when they differ
      const traj = (FF) => { let p = st.p0.slice(); const pts = [p]; for (let i = 0; i < 3000; i++) { p = rk4(([x, y]) => FF(x, y), p, 0.01); if (!p.every(Number.isFinite) || Math.hypot(...p) > 3.2) break; pts.push(p); } return pts; };
      if (Math.abs(eps) > 1e-9) g.line(traj(linField(tau, det, 0)), { c: 'c2', w: 1.6, dash: '4 3' });
      g.line(traj(F), { c: 'c1', w: 2.6 });
      g.dot(0, 0, { c: 'ink', r: 4.5, hollow: !(ev.re[0] < 0 && ev.re[1] < 0) });
      g.handle(st.p0[0], st.p0[1], { c: 'c1', snap: 0.05, bounds: [-1.9, 1.9, -1.9, 1.9], label: T('Start of the trajectory', '軌道の出発点'), onDrag: (x, y) => { st.p0 = [x, y]; ctx.redraw(); } });
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`trajectory of the full system (\(\varepsilon\) term included)`, tx`全体の系の軌道（\(\varepsilon\) の項を含む）`) }].concat(Math.abs(eps) > 1e-9 ? [{ c: 'c2', dash: true, label: T(tx`trajectory of the linearization \(\dot{\mathbf x}=A\mathbf x\)`, tx`線形化 \(\dot{\mathbf x}=A\mathbf x\) の軌道`) }] : []).concat([{ c: 'c3', dash: true, label: T('eigenvector lines (real eigenvalues)', '固有ベクトルの直線（実固有値）') }, { c: 'c4', label: T(tx`centers: \(\tau=0,\ \Delta>0\)`, tx`中心：\(\tau=0,\ \Delta>0\)`) }]));
      const eigS = ev.im > 1e-9 ? tx`\(${nm(ev.re[0], 2)}\pm${nm(ev.im, 2)}i\)` : tx`\(${nm(ev.re[0], 2)},\ ${nm(ev.re[1], 2)}\)`;
      let note;
      if (Math.abs(det) <= 1e-9) note = T(tx`With \(\Delta=0\) an eigenvalue is zero: a whole line is fixed for the linear system and the cubic term decides what really happens.`, tx`\(\Delta=0\) では固有値の1つが \(0\) で、線形系では直線全体が平衡点になり、実際に何が起こるかは3次の項が決めます。`);
      else if (kind === 'center') note = Math.abs(eps) < 1e-9 ? T(tx`A linear center: closed ellipses. It is not hyperbolic, so Hartman–Grobman says nothing; set \(\varepsilon\neq0\) to see the nonlinear term decide.`, tx`線形の中心で、軌道は閉じた楕円です。双曲型ではないのでハートマン・グロブマンの定理は何も言いません。\(\varepsilon\neq0\) にすると非線形項が決める様子が見られます。`)
        : eps > 0 ? T(tx`Not hyperbolic. \(V=\Delta x^2+y^2\) has \(\dot V=-2\varepsilon|\mathbf x|^2V<0\): a Lyapunov function, so the origin is a weakly attracting spiral although the linearization is a center.`, tx`双曲型ではありません。\(V=\Delta x^2+y^2\) は \(\dot V=-2\varepsilon|\mathbf x|^2V<0\) を満たすリャプノフ関数なので、線形化は中心でも原点はゆっくり吸引する渦状点です。`)
          : T(tx`Not hyperbolic. \(V=\Delta x^2+y^2\) now grows, \(\dot V=-2\varepsilon|\mathbf x|^2V>0\): the origin is weakly repelling although the linearization is a center.`, tx`双曲型ではありません。今度は \(V=\Delta x^2+y^2\) が増え、\(\dot V=-2\varepsilon|\mathbf x|^2V>0\) です。線形化は中心でも原点はゆっくり反発します。`);
      else note = T(tx`Hyperbolic (no eigenvalue on the imaginary axis): by Hartman–Grobman the flow near \(0\) is a continuous deformation of the linear flow, whatever \(\varepsilon\) is.`, tx`双曲型（虚軸上に固有値がない）です。ハートマン・グロブマンの定理により、\(\varepsilon\) が何であっても \(0\) の近くの流れは線形の流れを連続的に変形したものです。`);
      ctx.readout([
        { k: T('eigenvalues', '固有値'), v: eigS, tone: 'key' },
        { k: T('type of the linearization', '線形化の型'), v: kindT(kind) },
        { k: T('hyperbolic', '双曲型'), v: hyper ? T('yes', 'はい') : T('no', 'いいえ'), tone: hyper ? 'good' : 'warn' },
        { k: tx`\(\tau^2-4\Delta\)`, v: fmt(tau * tau - 4 * det, 3) },
      ], note);
    },
  };

  /* ---------- 5. van der Pol: Lyapunov functions, limit cycles, Poincare-Bendixson ---------- */
  D['ds-vdp'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const mu = v.mu, st = ctx.state, p0 = [v.x, v.y];
      if (st.cycMu !== mu) { st.cyc = vdpCycle(mu); st.cycMu = mu; }
      const cyc = st.cyc;
      const WX = Math.max(3, cyc ? 1.22 * cyc.amp : 0, Math.abs(p0[0]) + 0.4), WY = Math.max(3, cyc ? 1.12 * cyc.ymax : 0, Math.abs(p0[1]) + 0.4);
      const Tm = 24 + 5 * Math.max(0, mu);
      const orb = vdpOrbit(mu, p0, Tm, 0.01).filter((q) => Math.abs(q[0]) < 3 * WX && Math.abs(q[1]) < 3 * WY);
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Phase plane of \(\ddot x-\mu(1-x^2)\dot x+x=0\), with \(y=\dot x\). Drag the gold point to start elsewhere.`, tx`\(\ddot x-\mu(1-x^2)\dot x+x=0\) の相平面（\(y=\dot x\)）。金色の点をドラッグすると出発点が変わります。`));
      L.h('p', 'lab-cap', c2, T(tx`The same solution \(x(t)\) against time.`, tx`同じ解 \(x(t)\) を時間に対して描きます。`));
      const f = L.fig(c1, { x: [-WX, WX], y: [-WY, WY], aspect: 0.86, maxH: 400, xlabel: 'x', ylabel: tx`\(y=\dot x\)` });
      const seeds = L.seq(10, (i) => [WX * (-0.9 + 1.8 * i / 9), WY * 0.92]).concat(L.seq(10, (i) => [WX * (0.9 - 1.8 * i / 9), -WY * 0.92]));
      f.stream((x, y) => [y, mu * (1 - x * x) * y - x], seeds, { c: 'muted', w: 1, op: 0.55, h: WX / 160, steps: 400, both: false });
      // the unit disc: inside it V = (x^2 + y^2)/2 changes monotonically, since dV/dt = mu (1 - x^2) y^2
      f.circle(0, 0, 1, { c: 'c3', w: 1.6, dash: '5 4', fill: true, fo: 0.1 });
      f.text(0, 1, Math.abs(mu) < 1e-9 ? T(tx`\(\dot V=0\)`, tx`\(\dot V=0\)`) : mu > 0 ? T(tx`\(\dot V\ge0\): flow leaves`, tx`\(\dot V\ge0\)：流れは外へ`) : T(tx`\(\dot V\le0\): flow stays`, tx`\(\dot V\le0\)：流れは中へ`), { small: true, c: 'c3', dy: -6, layer: 'main' });
      if (cyc) f.line(cyc.pts.concat([cyc.pts[0]]), { c: 'c2', w: 6, op: 0.45 });
      f.line(orb, { c: 'c1', w: 1.4, op: 0.35 });
      f.dot(0, 0, { c: 'ink', r: 4, hollow: mu > 0, layer: 'main' });
      const g = L.fig(c2, { x: [0, Tm], y: [-WX, WX], aspect: 0.86, maxH: 400, xlabel: 't', ylabel: 'x' });
      if (cyc) { g.hline(cyc.amp, { c: 'c2', w: 1.2, dash: '5 4' }); g.hline(-cyc.amp, { c: 'c2', w: 1.2, dash: '5 4' }); }
      const xt = orb.map((q, i) => [i * 0.01, q[0]]);
      g.line(xt, { c: 'c1', w: 1.4, op: 0.35 });
      f.handle(p0[0], p0[1], { c: 'hl', snap: 0.1, bounds: [-3, 3, -3, 3], label: T('Initial point', '初期点'), onDrag: (x, y) => { ctx.set('x', x, true); ctx.set('y', y); } });
      const DUR = 6;
      st.anim = L.animator(ctx.host, (dt, t) => {
        const u = Math.min(1, t / DUR), k = Math.max(2, Math.round(u * (orb.length - 1)));
        f.clear('over'); g.clear('over');
        f.line(orb.slice(0, k), { c: 'c1', w: 2.4, layer: 'over' });
        g.line(xt.slice(0, k), { c: 'c1', w: 2.2, layer: 'over' });
        const q = orb[k - 1];
        f.dot(q[0], q[1], { c: 'hl', r: 5.5 }); g.dot(xt[k - 1][0], q[0], { c: 'hl', r: 4.5 });
        return t < DUR;
      }, { autoplay: false, once: true, duration: DUR, initialT: DUR, playLabel: T('Play the motion', '運動を再生') });
      L.legend(ctx.host, [{ c: 'c1', label: T('trajectory from the gold point', '金色の点からの軌道') }].concat(cyc ? [{ c: 'c2', label: T('limit cycle, and its amplitude', 'リミットサイクルとその振幅') }] : []).concat([{ kind: 'fill', c: 'c3', label: T(tx`unit disc, where \(V=\tfrac12(x^2+y^2)\) is monotone`, tx`\(V=\tfrac12(x^2+y^2)\) が単調に変わる単位円板`) }]));
      const disc = mu * mu / 4 - 1;
      const orig = Math.abs(mu) < 1e-9 ? T('center', '中心') : disc >= 0 ? (mu > 0 ? T('unstable node', '不安定結節点') : T('stable node', '安定結節点')) : (mu > 0 ? T('unstable spiral', '不安定渦状点') : T('stable spiral', '安定渦状点'));
      const items = [
        { k: T(tx`origin: \(\lambda=\tfrac\mu2\pm\sqrt{\tfrac{\mu^2}4-1}\)`, tx`原点：\(\lambda=\tfrac\mu2\pm\sqrt{\tfrac{\mu^2}4-1}\)`), v: orig, tone: mu > 0 ? 'warn' : 'good' },
      ];
      if (cyc) {
        items.push({ k: T('cycle amplitude', 'サイクルの振幅'), v: fmt(cyc.amp, 3), tone: 'key' });
        items.push({ k: T(tx`period \(T\)`, tx`周期 \(T\)`), v: fmt(cyc.period, 3), tone: 'key' });
        items.push(mu <= 1 ? { k: T(tx`small \(\mu\): \(2\pi(1+\mu^2/16)\)`, tx`小さい \(\mu\)：\(2\pi(1+\mu^2/16)\)`), v: fmt(vdpPeriodSmall(mu), 3) } : { k: T(tx`large \(\mu\): \((3-2\ln2)\mu+7.01\mu^{-1/3}\)`, tx`大きい \(\mu\)：\((3-2\ln2)\mu+7.01\mu^{-1/3}\)`), v: fmt(vdpPeriodLarge(mu), 3) });
      }
      ctx.readout(items, mu > 0 ? T(tx`The origin repels and every trajectory is bounded, so by Poincaré–Bendixson each one winds onto a periodic orbit: the unique limit cycle, of amplitude close to \(2\).`, tx`原点は反発し、すべての軌道は有界なので、ポアンカレ・ベンディクソンの定理により各軌道は周期軌道、つまり振幅がほぼ \(2\) のただ1つのリミットサイクルに巻きつきます。`)
        : mu < 0 ? T(tx`With \(\mu<0\), \(\dot V=\mu(1-x^2)y^2\le0\) on the unit disc: \(V\) is a Lyapunov function there and every trajectory starting in it decays to the origin.`, tx`\(\mu<0\) では単位円板上で \(\dot V=\mu(1-x^2)y^2\le0\) です。そこで \(V\) はリャプノフ関数で、円板から出発する軌道はすべて原点へ減衰します。`)
          : T(tx`At \(\mu=0\) the equation is the harmonic oscillator: every circle is a periodic orbit and none is isolated.`, tx`\(\mu=0\) では方程式は調和振動子で、どの円も周期軌道ですが、孤立したものはありません。`));
    },
  };

  /* ---------- 6. the Lorenz system: Hopf bifurcation and the strange attractor (3D) ---------- */
  const LZ = (p) => [p[0] / 10, p[1] / 10, (p[2] - 25) / 10];          // Lorenz coordinates to scene coordinates
  const LZinv = (q) => [q[0] * 10, q[1] * 10, q[2] * 10 + 25];
  const RH = hopfR();
  function lorenzSetup(st, r) {
    const p0 = st.p0, n = 7000, h = 0.005;
    const a = lorenzOrbit(r, p0, n, h), b = lorenzOrbit(r, [p0[0] + 1e-5, p0[1], p0[2]], n, h);
    let sep = -1; for (let i = 0; i <= n; i++) if (Math.hypot(a[i][0] - b[i][0], a[i][1] - b[i][1], a[i][2] - b[i][2]) > 1) { sep = i * h; break; }
    if (st.mapR !== r) {   // the Lorenz map from a long orbit on the attractor
      const long = lorenzOrbit(r, [1, 1, 20], 32000, 0.01).slice(3000);
      const zm = zMaxima(long); st.zm = []; for (let i = 0; i + 1 < zm.length; i++) st.zm.push([zm[i], zm[i + 1]]);
      st.mapR = r;
    }
    return { a, b, sep, h, n, eig: r > 1 ? lorenzEig(r) : null, fixed: lorenzFixed(r) };
  }
  function lorenzPanels(host, st, r) {
    host.replaceChildren();
    L.h('p', 'lab-cap', host, T(tx`Lorenz map: each maximum \(z_{n+1}\) of \(z(t)\) against the previous one, \(z_n\).`, tx`ローレンツ写像：\(z(t)\) の極大値 \(z_{n+1}\) を1つ前の極大値 \(z_n\) に対して描きます。`));
    const zm = st.zm;
    const lo = zm.length > 4 ? Math.min(...zm.map((q) => q[0])) - 2 : 25, hi = zm.length > 4 ? Math.max(...zm.map((q) => q[0])) + 2 : 50;
    const m = L.fig(host, { x: [lo, hi], y: [lo, hi], equal: true, maxH: 230, xlabel: tx`\(z_n\)`, ylabel: tx`\(z_{n+1}\)` });
    m.line([[lo, lo], [hi, hi]], { c: 'muted', w: 1 });
    if (zm.length > 4) zm.forEach((q) => m.dot(q[0], q[1], { c: 'c1', r: 1.8, layer: 'main' }));
    else m.text((lo + hi) / 2, (lo + hi) / 2, T('no repeated maxima', '極大値の繰り返しなし'), { small: true, dy: -12 });
    L.h('p', 'lab-cap', host, T(tx`Real part of the complex eigenvalues at \(C_\pm\) against \(r\): it crosses zero at the Hopf point \(r_H\).`, tx`\(C_\pm\) での複素固有値の実部を \(r\) に対して描きます。ホップ点 \(r_H\) で \(0\) を横切ります。`));
    const e = L.fig(host, { x: [1, 40], y: [-1.5, 1.2], aspect: 0.42, maxH: 170, xlabel: tx`\(r\)`, ylabel: tx`\(\operatorname{Re}\lambda\)` });
    e.hline(0, { c: 'ink', w: 1 });
    const crv = L.sample(1.4, 40, 240, (rr) => { const q = lorenzEig(rr); return [rr, q.im > 0 ? q.re : NaN]; });
    e.line(crv, { c: 'c2', w: 2.2 });
    e.vline(RH, { c: 'c3', w: 1.2, dash: '4 3' });
    e.text(RH, 1.2, tx`\(r_H\)`, { small: true, c: 'c3', dy: 14, dx: 4, anchor: 'start' });
    e.vline(r, { c: 'hl', w: 1.6 });
    if (r > 1.4) { const q = lorenzEig(r); if (q.im > 0) e.dot(r, q.re, { c: 'hl', r: 5 }); }
  }
  D['ds-lorenz'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, r = v.r;
      st.p0 ||= [1, 1, 1];
      if (!st.frame || !st.frame.isConnected) {
        st.anim?.stop(); st.anim = null;
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1, T(tx`Two solutions of the Lorenz equations (\(\sigma=10,\ b=8/3\)) that start \(10^{-5}\) apart, with the equilibria \(O\) and \(C_\pm\). Drag the gold point to move the start; orbit the view to see the two wings.`, tx`\(10^{-5}\) だけ離れて出発するローレンツ方程式（\(\sigma=10,\ b=8/3\)）の2つの解と、平衡点 \(O\) と \(C_\pm\)。金色の点をドラッグすると出発点が動きます。視点を回すと2枚の翼が見えます。`));
        st.v3 = L.h('div', '', st.c1);
        st.g2 = L.h('div', '', st.c2);
        st.bar = L.h('div', '', st.frame);
        st.leg = L.h('div', '', st.frame);
        L.legend(st.leg, [{ c: 'c1', label: T('solution from the gold point', '金色の点からの解') }, { c: 'c2', label: T(tx`solution from a point \(10^{-5}\) away`, tx`\(10^{-5}\) 離れた点からの解`) }, { kind: 'dot', c: 'c3', label: T(tx`equilibria \(C_\pm\)`, tx`平衡点 \(C_\pm\)`) }, { kind: 'dot', c: 'ink', label: T(tx`origin \(O\)`, tx`原点 \(O\)`) }]);
      }
      const m = lorenzSetup(st, r);
      st.m = m;
      lorenzPanels(st.g2, st, r);
      const regime = r < 1 ? T('every solution decays to the origin', 'すべての解が原点へ減衰') : r < 13.926 ? T(tx`\(C_\pm\) attract; solutions spiral in`, tx`\(C_\pm\) が吸引し、解はらせんを描いて近づく`) : r < 24.06 ? T(tx`\(C_\pm\) attract after long transient chaos`, tx`長い過渡的カオスの後で \(C_\pm\) が吸引`) : r < RH ? T(tx`chaotic attractor coexists with stable \(C_\pm\)`, tx`カオス的アトラクタと安定な \(C_\pm\) が共存`) : T('strange attractor: no stable equilibrium', 'ストレンジアトラクタ：安定な平衡点なし');
      const eig = m.eig;
      ctx.readout([
        { k: tx`\(C_\pm\)`, v: r > 1 ? tx`\((\pm${nm(m.fixed[1][0], 2)},\ \pm${nm(m.fixed[1][1], 2)},\ ${nm(r - 1, 2)})\)` : T('none', 'なし') },
        { k: T(tx`eigenvalues at \(C_\pm\)`, tx`\(C_\pm\) での固有値`), v: eig ? (eig.im > 0 ? tx`\(${nm(eig.real, 2)},\ ${nm(eig.re, 3)}\pm${nm(eig.im, 2)}i\)` : tx`\(${nm(eig.real, 2)},\ ${nm(eig.re, 2)},\ ${nm(eig.re2, 2)}\)`) : '·', tone: eig && eig.re > 0 ? 'warn' : 'good' },
        { k: T(tx`Hopf point \(r_H=\frac{\sigma(\sigma+b+3)}{\sigma-b-1}\)`, tx`ホップ点 \(r_H=\frac{\sigma(\sigma+b+3)}{\sigma-b-1}\)`), v: fmt(RH, 4) },
        { k: T('regime', '状態'), v: regime, tone: 'key' },
        { k: T('the two solutions differ by 1 at', '2つの解の差が 1 を超える時刻'), v: m.sep > 0 ? `t = ${fmt(m.sep, 2)}` : T('never, up to t = 35', 't = 35 まではなし') },
      ], T(tx`At \(r_H\approx24.74\) the complex pair at \(C_\pm\) crosses the imaginary axis (a subcritical Hopf bifurcation); beyond it the solutions wander forever between the two wings, and nearby ones separate exponentially.`, tx`\(r_H\approx24.74\) で \(C_\pm\) の複素固有値の対が虚軸を横切ります（亜臨界ホップ分岐）。それより先では解は2枚の翼の間を永遠にさまよい、近い解どうしは指数関数的に離れます。`));
      const DUR = 8;
      const drawAt = (u) => {
        const mm = st.m, k = Math.max(2, Math.round(L.clamp(u, 0, 1) * mm.n));
        if (st.S && !st.flat) {
          st.l1.update(mm.a.slice(0, k + 1).filter((_, i) => i % 2 === 0 || i === k).map(LZ));
          st.l2.update(mm.b.slice(0, k + 1).filter((_, i) => i % 2 === 0 || i === k).map(LZ));
          st.bead1.at(LZ(mm.a[k])); st.bead2.at(LZ(mm.b[k]));
          st.S.invalidate();
        } else if (st.flatFig) {
          const f = st.flatFig; f.clear('over');
          f.line(mm.a.slice(0, k + 1).map((p) => [p[0], p[2]]), { c: 'c1', w: 1.2, op: 0.8, layer: 'over' });
          f.line(mm.b.slice(0, k + 1).map((p) => [p[0], p[2]]), { c: 'c2', w: 1.2, op: 0.6, layer: 'over' });
          f.dot(mm.a[k][0], mm.a[k][2], { c: 'hl', r: 5 });
        }
      };
      if (!st.anim) st.anim = L.animator(st.bar, (dt, t, lab) => { const u = Math.min(1, t / DUR); drawAt(u); lab.textContent = u < 1 ? `t = ${fmt(u * st.m.n * st.m.h, 1)}` : ''; return t < DUR; }, { autoplay: false, once: true, duration: DUR, initialT: DUR, playLabel: T('Play the solutions', '解を再生') });
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.86, maxH: 480, camera: [5.2, -6.4, 2.6], target: [0, 0, -0.1], fov: 34,
        init(S) {
          st.flat = false; st.S = S;
          S.floor({ size: 2.6, n: 13, z: -2.75 });
          st.l1 = S.polyline([[0, 0, 0], [0, 0, 0.01]], { c: 'c1', opacity: 0.9, w: 1.6 });
          st.l2 = S.polyline([[0, 0, 0], [0, 0, 0.01]], { c: 'c2', opacity: 0.75, w: 1.3 });
          st.O = S.sphere(LZ([0, 0, 0]), 0.07, { c: 'ink' });
          st.Cp = S.sphere([0, 0, 0], 0.08, { c: 'c3' }); st.Cm = S.sphere([0, 0, 0], 0.08, { c: 'c3' });
          st.lO = S.label(tx`\(O\)`, LZ([0, 0, 0]), { small: true });
          st.lCp = S.label(tx`\(C_+\)`, [0, 0, 0], { small: true }); st.lCm = S.label(tx`\(C_-\)`, [0, 0, 0], { small: true, align: 'end' });
          st.bead1 = S.sphere([0, 0, 0], 0.06, { c: 'hl', glow: 0.5 }); st.bead2 = S.sphere([0, 0, 0], 0.05, { c: 'c2', glow: 0.4 });
          st.ho = S.handle(LZ(st.p0), { facing: true, r: 0.09, bounds: [-2, 2, -2, 2, -2.4, 2.4], onDrag: (q) => { st.p0 = LZinv([q.x, q.y, q.z]).map((x) => Math.round(x * 10) / 10); ctx.redraw(); return LZ(st.p0); } });
        },
        update(S) {
          const mm = st.m, C = mm.fixed;
          const on = C.length > 1;
          st.Cp.visible = st.Cm.visible = on; st.lCp.show(on); st.lCm.show(on);
          if (on) { st.Cp.at(LZ(C[1])); st.Cm.at(LZ(C[2])); st.lCp.set(LZ(C[1])); st.lCm.set(LZ(C[2])); }
          st.ho.at(LZ(st.p0));
          st.anim?.redraw();
          S.invalidate();
        },
        fallback(c2, vv) {
          st.flat = true; st.v3.replaceChildren();
          L.setText(st.cap1, T(tx`The solutions projected on the \((x,z)\) plane: the butterfly.`, tx`\((x,z)\) 平面へ射影した解：蝶の形です。`));
          const f = L.fig(st.v3, { x: [-25, 25], y: [0, 55], aspect: 0.9, maxH: 420, xlabel: 'x', ylabel: 'z' });
          st.m.fixed.forEach((p, i) => f.dot(p[0], p[2], { c: i ? 'c3' : 'ink', r: 5, layer: 'main' }));
          st.flatFig = f;
          void vv;
          st.anim?.redraw();
        },
      });
      st.anim?.redraw();
    },
  };
})();
