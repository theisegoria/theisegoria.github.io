'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM), units m = hbar0 = omega = 1 ----------------
   * 1. Free particle from x = 0 at t = 0 to xb at t = 1 along two-leg paths through (1/2, y):
   *    S(y) = y^2 + (xb - y)^2, stationary at y = xb/2; the y-integral of exp(iS/h) is sqrt(pi i h/2) exp(i S_cl/h).
   * 2. Harmonic oscillator: N short-time kernels with the trapezoid potential, composed exactly as Gaussians
   *    K(x', x) = c exp(i(alpha x'^2 + beta x' x + gamma x^2)), against Mehler's propagator.
   * 3. Paths with two intermediate points at T/3 and 2T/3 (T = 1, from 0 to 1), free or in uniform gravity g:
   *    S(y1, y2) = sum (dx)^2/(2 eps) - eps g (x_j + x_{j+1})/2, a quadratic form whose stationary point is the classical path.
   */
  const S1 = (y, xb) => y * y + (xb - y) ** 2;
  function spiral(h, xb, n = 1200, Y = 3.2) {          // cumulative integral of exp(i (S - S_cl)/h) dy from -Y to y (trapezoid)
    const yc = xb / 2, Scl = (xb * xb) / 2, pts = [[0, 0]], ys = [-Y + yc];
    let re = 0, im = 0, dy = (2 * Y) / n, prev = null;
    for (let k = 0; k <= n; k++) {
      const y = -Y + yc + k * dy, ph = (S1(y, xb) - Scl) / h, c = [Math.cos(ph), Math.sin(ph)];
      if (prev) { re += 0.5 * dy * (prev[0] + c[0]); im += 0.5 * dy * (prev[1] + c[1]); pts.push([re, im]); ys.push(y); }
      prev = c;
    }
    return { pts, ys, total: [re, im], exact: Math.sqrt((PI * h) / 2), yc, Scl };
  }
  // Gaussian kernels: { a, b, g, m, p } = exp(i(a x'^2 + b x' x + g x^2)) times m e^{i p}
  const shortK = (e) => ({ a: 1 / (2 * e) - e / 4, b: -1 / e, g: 1 / (2 * e) - e / 4, m: 1 / Math.sqrt(TAU * e), p: -PI / 4 });
  function compose(K2, K1) {                            // K1 acts first (x -> y), then K2 (y -> x')
    const A = K1.a + K2.g;
    return { a: K2.a - (K2.b * K2.b) / (4 * A), b: -(K1.b * K2.b) / (2 * A), g: K1.g - (K1.b * K1.b) / (4 * A), m: K1.m * K2.m * Math.sqrt(PI / Math.abs(A)), p: K1.p + K2.p + (Math.sign(A) * PI) / 4 };
  }
  function discrete(Tt, N) { const e = Tt / N, k = shortK(e); let K = k; for (let i = 1; i < N; i++) K = compose(k, K); return K; }
  const mehler = (Tt) => ({ a: Math.cos(Tt) / (2 * Math.sin(Tt)), b: -1 / Math.sin(Tt), g: Math.cos(Tt) / (2 * Math.sin(Tt)), m: 1 / Math.sqrt(TAU * Math.abs(Math.sin(Tt))), p: -PI / 4 });
  const evalK = (K, xb, xa) => { const ph = K.p + K.a * xb * xb + K.b * xb * xa + K.g * xa * xa; return [K.m * Math.cos(ph), K.m * Math.sin(ph)]; };
  function kerr(Tt, N, xa, X = 3) { const A = discrete(Tt, N), B = mehler(Tt); let e = 0; for (let i = 0; i <= 120; i++) { const x = -X + (2 * X * i) / 120, u = evalK(A, x, xa), v = evalK(B, x, xa); e = Math.max(e, Math.hypot(u[0] - v[0], u[1] - v[1])); } return e / B.m; }
  const xcl = (Tt, xa, xb, t) => (xa * Math.sin(Tt - t) + xb * Math.sin(t)) / Math.sin(Tt);
  const G = 6, EPS3 = 1 / 3;
  function S3(y1, y2, grav) {
    const x = [0, y1, y2, 1], g = grav ? G : 0; let s = 0;
    for (let j = 0; j < 3; j++) s += (x[j + 1] - x[j]) ** 2 / (2 * EPS3) - (EPS3 * g * (x[j] + x[j + 1])) / 2;
    return s;
  }
  function stat3(grav) {                                // solve dS/dy1 = dS/dy2 = 0
    const g = grav ? G : 0, e = EPS3;                   // (2y1 - 0 - y2)/e = e g, (2y2 - y1 - 1)/e = e g
    const r1 = e * e * g, r2 = 1 + e * e * g, y2 = (2 * r2 + r1) / 3, y1 = (r1 + y2) / 2;
    return [y1, y2];
  }
  const classical3 = (grav, t) => (grav ? t + (G / 2) * t * (1 - t) : t);   // x(t) from 0 to 1 in time 1, force -g
  function patch(y1, y2, h, grav, d = 0.25, n = 16) {  // |mean of exp(i S/h)| over a d x d patch
    let re = 0, im = 0;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const ph = S3(y1 + d * ((i + 0.5) / n - 0.5), y2 + d * ((j + 0.5) / n - 0.5), grav) / h; re += Math.cos(ph); im += Math.sin(ph); }
    return Math.hypot(re, im) / (n * n);
  }
  const M = { S1, spiral, shortK, compose, discrete, mehler, evalK, kerr, xcl, S3, stat3, classical3, patch, G };
  (window.LabModels = window.LabModels || {})['path-integrals'] = M;

  /* ================= 1. summing over paths for a free particle ================= */
  D['pi-free-sum'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const h = v.h, xb = v.xb, y = v.y, SP = spiral(h, xb), yc = SP.yc, dS = S1(y, xb) - SP.Scl, zone = Math.sqrt((PI * h) / 4);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Paths from \(x=0\) to \(x_b\) with one kink at \(t=\tfrac12\), shaded by the real part of their contribution \(\cos[(S-S_{\rm cl})/\hbar]\): warm positive, cool negative, faint near zero. The straight classical path is dark. Drag the gold kink to pick a path.`, tx`\(x=0\) から \(x_b\) へ、\(t=\tfrac12\) で 1 回折れる経路を、寄与の実部 \(\cos[(S-S_{\rm cl})/\hbar]\) で色分けしています。暖色が正、寒色が負、0 に近いものは淡く描いています。まっすぐな古典的な経路は濃い色です。金色の折れ目をドラッグして経路を選んでください。`));
      const f = L.fig(c1, { x: [0, 1], y: [-3.4, 3.4], aspect: 0.95, maxH: 380, xlabel: tx`\(t\)`, ylabel: tx`\(x\)` });
      for (let k = -24; k <= 24; k++) {
        const yy = yc + k * 0.13, c = Math.cos((S1(yy, xb) - SP.Scl) / h);
        if (Math.abs(yy) > 3.4) continue;
        f.line([[0, 0], [0.5, yy], [1, xb]], { c: c >= 0 ? 'pos' : 'neg', w: 1.3, op: 0.12 + 0.75 * Math.abs(c), layer: 'under' });
      }
      f.line([[0, 0], [1, xb]], { c: 'ink', w: 2.6 });
      f.line([[0, 0], [0.5, y], [1, xb]], { c: 'hl', w: 2.4 });
      f.seg([0.5, yc - zone], [0.5, yc + zone], { c: 'hl', w: 6, op: 0.35 });
      f.dot(0, 0, { c: 'ink', r: 4.5 }); f.dot(1, xb, { c: 'ink', r: 4.5 });
      f.handle(0.5, y, { c: 'hl', axis: 'y', bounds: [0, 1, -3, 3], label: T('kink of the path', '経路の折れ目'), onDrag: (x, yy) => ctx.set('y', clamp(Math.round(yy * 100) / 100, -3, 3)) });
      L.h('p', 'lab-cap', c2, T(tx`The arrows \(e^{i(S-S_{\rm cl})/\hbar}\,dy\) laid head to tail in order of \(y\): a Cornu spiral. The orange arrow from start to finish is the sum; the gold point is the chosen path. The coils at both ends are paths whose contributions cancel.`, tx`矢印 \(e^{i(S-S_{\rm cl})/\hbar}\,dy\) を \(y\) の順に頭と尾をつないで並べると、コルニュらせんになります。始点から終点へのオレンジの矢印が和で、金色の点が選んだ経路です。両端の渦は、寄与が打ち消し合う経路です。`));
      const R = Math.max(0.5, SP.exact * 1.35);
      const g = L.fig(c2, { x: [-0.25 * R, 1.15 * R], y: [-0.25 * R, 1.15 * R], equal: true, maxH: 380, xlabel: T('real part', '実部'), ylabel: T('imaginary part', '虚部') });
      g.line(SP.pts, { c: 'c1', w: 1.2, op: 0.35, layer: 'under' });
      g.arrow([0, 0], SP.total, { c: 'c2', w: 2.6, layer: 'main' });
      const idx = (yy) => clamp(Math.round(((yy - SP.ys[0]) / (SP.ys[SP.ys.length - 1] - SP.ys[0])) * (SP.pts.length - 1)), 0, SP.pts.length - 1);
      const ip = idx(y), sel = SP.pts[ip];
      g.dot(sel[0], sel[1], { c: 'hl', r: 6, layer: 'main' });
      L.h('p', 'lab-cap', ctx.host, T(tx`The real part of each contribution against the kink height. Only inside the gold band, \(|y-y_{\rm cl}|<\sqrt{\pi\hbar/4}\), do the phases stay within a quarter turn of the classical one.`, tx`折れ目の高さに対する各寄与の実部です。位相が古典的な経路の位相から 4 分の 1 回転以内にとどまるのは、金色の帯 \(|y-y_{\rm cl}|<\sqrt{\pi\hbar/4}\) の中だけです。`));
      const hf = L.fig(ctx.host, { x: [-3.4, 3.4], y: [-1.15, 1.15], aspect: 0.28, maxH: 200, xlabel: tx`\(y\)`, ylabel: tx`\(\cos\)` });
      hf.rect(yc - zone, -1.15, 2 * zone, 2.3, { c: 'hl', fill: 'hl', fo: 0.14, nostroke: true, layer: 'under' });
      hf.line(L.sample(-3.4, 3.4, 900, (yy) => [yy, Math.cos((S1(yy, xb) - SP.Scl) / h)]), { c: 'c1', w: 1.5 });
      hf.vline(y, { c: 'hl', w: 1.4, dash: '3 3' }); hf.dot(y, Math.cos(dS / h), { c: 'hl', r: 5 });
      L.legend(ctx.host, [{ c: 'ink', label: T('classical path', '古典的な経路') }, { c: 'hl', label: T('chosen path; quarter-turn band', '選んだ経路、4 分の 1 回転の帯') }, { c: 'c2', label: T('sum of all arrows', 'すべての矢印の和') }, { c: 'c1', label: T('contribution', '寄与') }]);
      const tot = Math.hypot(...SP.total), ph = Math.atan2(SP.total[1], SP.total[0]);
      ctx.readout([
        { k: T(tx`action \(S\), classical \(S_{\rm cl}\)`, tx`作用 \(S\)、古典的な \(S_{\rm cl}\)`), v: tx`\(${fmt(S1(y, xb), 3)},\ ${fmt(SP.Scl, 3)}\)` },
        { k: T(tx`phase \((S-S_{\rm cl})/\hbar\)`, tx`位相 \((S-S_{\rm cl})/\hbar\)`), v: tx`\(${fmt(dS / h, 2)}\ \mathrm{rad}=${fmt(dS / h / TAU, 2)}\) ` + T('turns', '回転'), tone: dS / h < PI / 2 ? 'good' : undefined },
        { k: T(tx`quarter-turn half-width \(\sqrt{\pi\hbar/4}\)`, tx`4 分の 1 回転の半幅 \(\sqrt{\pi\hbar/4}\)`), v: fmt(zone, 3) },
        { k: T('sum of drawn paths: size, phase', '描いた経路の和：大きさ、位相'), v: tx`\(${fmt(tot, 3)},\ ${fmt(ph / PI, 3)}\pi\)`, tone: 'key' },
        { k: T(tx`all paths: \(\sqrt{\pi\hbar/2}\), \(\pi/4\)`, tx`すべての経路：\(\sqrt{\pi\hbar/2}\)、\(\pi/4\)`), v: tx`\(${fmt(SP.exact, 3)},\ 0.25\pi\)` },
      ], Math.abs(y - yc) < zone
        ? T('This path is inside the band around the classical one: its arrow points nearly the same way as the classical arrow and adds to the sum.', 'この経路は古典的な経路の周りの帯の中にあります。その矢印は古典的な経路の矢印とほぼ同じ向きを指し、和に加わります。')
        : T(tx`This path is ${fmt(dS / h / TAU, 1)} turns out of step with the classical one, and its neighbors differ from it by more still: together they curl up in a coil of the spiral and contribute almost nothing.`, tx`この経路は古典的な経路から ${fmt(dS / h / TAU, 1)} 回転ずれていて、その隣の経路はさらに大きくずれています。それらはまとまってらせんの渦に巻き込まれ、ほとんど何も寄与しません。`));
      const n = SP.pts.length - 1;
      ctx.state.anim = L.animator(ctx.host, (dt, t, lab) => {
        const k = Math.min(n, Math.floor(t * 300)); g.clear('over');
        g.line(SP.pts.slice(0, k + 1), { c: 'c1', w: 2.2, layer: 'over' });
        lab.textContent = T('adding paths one by one', '経路を 1 本ずつ足しています');
        return k < n;
      }, { initialT: 100, once: true, autoplay: false });
    },
  };

  /* ================= 2. the oscillator from short time steps ================= */
  const cplx = (z) => tx`${fmt(z[0], 3)}${z[1] < 0 ? '-' : '+'}${fmt(Math.abs(z[1]), 3)}i`;
  D['pi-oscillator'] = {
    render(ctx, v) {
      const Tt = v.T, N = Math.round(v.N), xa = v.xa, xb = v.xb, KN = discrete(Tt, N), KE = mehler(Tt), err = kerr(Tt, N, xa);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Time cut into \(N=${N}\) slices. Each zigzag (faint) is one of the paths summed over, straight within a slice and free to jump between slices; the classical oscillator path (blue) runs between the two gold end points, which can be dragged.`, tx`時間を \(N=${N}\) 個の刻みに分けています。淡いジグザグはそれぞれ和をとる経路の 1 つで、刻みの中では直線で、刻みの間では自由に跳べます。古典的な振動子の経路（青）が、ドラッグできる 2 つの金色の端点の間を走ります。`));
      const f = L.fig(c1, { x: [0, Tt], y: [-3.2, 3.2], aspect: 0.9, maxH: 360, xlabel: tx`\(\omega t\)`, ylabel: tx`\(x\)` });
      for (let j = 0; j <= N; j++) f.vline((Tt * j) / N, { c: 'muted', w: 0.8, op: 0.6, layer: 'under' });
      let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
      for (let p = 0; p < 7; p++) f.line(L.seq(N + 1, (j) => { const t = (Tt * j) / N, edge = j === 0 || j === N; return [t, edge ? (j === 0 ? xa : xb) : clamp(xcl(Tt, xa, xb, t) + 1.1 * rnd(), -3.1, 3.1)]; }), { c: 'c4', w: 1, op: 0.45, layer: 'under' });
      f.line(L.sample(0, Tt, 120, (t) => [t, xcl(Tt, xa, xb, t)]), { c: 'c1', w: 2.6 });
      f.handle(0, xa, { c: 'hl', axis: 'y', bounds: [0, Tt, -2, 2], label: T('start', '始点'), onDrag: (x, y) => ctx.set('xa', clamp(Math.round(y * 10) / 10, -2, 2)) });
      f.handle(Tt, xb, { c: 'hl', axis: 'y', bounds: [0, Tt, -3, 3], label: T('end', '終点'), onDrag: (x, y) => ctx.set('xb', clamp(Math.round(y * 10) / 10, -3, 3)) });
      L.h('p', 'lab-cap', c2, T(tx`Real part of the propagator \(K(x_b,T;x_a,0)\) as the end point moves: exact (dashed) against ${N} slices (solid). The gray lines are \(\pm|K|\), which for a quadratic action is the same for every end point.`, tx`終点を動かしたときの伝播関数 \(K(x_b,T;x_a,0)\) の実部です。厳密解（破線）と ${N} 個の刻み（実線）を比べています。灰色の線は \(\pm|K|\) で、作用が 2 次式なら、どの終点でも同じです。`));
      const km = KE.m * 1.25, g = L.fig(c2, { x: [-3, 3], y: [-km, km], aspect: 0.55, maxH: 240, xlabel: tx`\(x_b\)`, ylabel: tx`\(\mathrm{Re}\,K\)` });
      g.hline(KE.m, { c: 'muted', dash: '4 4', w: 1 }); g.hline(-KE.m, { c: 'muted', dash: '4 4', w: 1 }); g.hline(0, { c: 'muted', w: 0.8 });
      g.line(L.sample(-3, 3, 300, (x) => [x, evalK(KN, x, xa)[0]]), { c: 'c2', w: 2.4 });
      g.line(L.sample(-3, 3, 300, (x) => [x, evalK(KE, x, xa)[0]]), { c: 'c1', w: 2, dash: '6 4' });
      g.vline(xb, { c: 'hl', dash: '3 3', w: 1.2 }); g.dot(xb, evalK(KN, xb, xa)[0], { c: 'hl', r: 5.5 });
      L.h('p', 'lab-cap', c2, T(tx`Largest error over \(-3\le x_b\le3\), relative to \(|K|\), against the number of slices: a line of slope \(-2\) on logarithmic scales.`, tx`\(-3\le x_b\le3\) での \(|K|\) に対する最大の誤差を、刻みの数に対して描いています。両対数目盛で傾き \(-2\) の直線です。`));
      const Ns = [1, 2, 3, 4, 6, 8, 12, 16, 24, 32, 48, 64], es = Ns.map((n) => Math.log10(Math.max(1e-9, kerr(Tt, n, xa))));
      const h = L.fig(c2, { x: [0, Math.log10(64)], y: [Math.min(...es) - 0.3, Math.max(0.2, Math.max(...es) + 0.3)], aspect: 0.5, maxH: 220, xlabel: T(tx`slices \(N\)`, tx`刻み \(N\)`), ylabel: T('relative error', '相対誤差'), ticksX: [1, 2, 4, 8, 16, 32, 64].map((n) => [Math.log10(n), String(n)]), ticksY: [-5, -4, -3, -2, -1, 0].filter((k) => k >= Math.min(...es) - 0.3).map((k) => [k, k === 0 ? '1' : `1e${k}`]) });
      h.line(Ns.map((n, i) => [Math.log10(n), es[i]]), { c: 'c3', w: 2.2 }); Ns.forEach((n, i) => h.dot(Math.log10(n), es[i], { c: 'c3', r: 3 }));
      h.dot(Math.log10(N), Math.log10(Math.max(1e-9, err)), { c: 'hl', r: 6.5 });
      L.legend(ctx.host, [{ c: 'c1', dash: true, label: T('exact (Mehler); classical path', '厳密解（メーラー）、古典的な経路') }, { c: 'c2', label: T(tx`\(N\) slices`, tx`\(N\) 個の刻み`) }, { c: 'c4', label: T('sample zigzag paths', 'ジグザグ経路の例') }, { c: 'c3', label: T('error', '誤差') }]);
      const ze = evalK(KE, xb, xa), zn = evalK(KN, xb, xa);
      ctx.readout([
        { k: T(tx`exact \(K(x_b)\)`, tx`厳密な \(K(x_b)\)`), v: tx`\(${cplx(ze)}\)` },
        { k: T(tx`with \(N=${N}\) slices`, tx`\(N=${N}\) 個の刻み`), v: tx`\(${cplx(zn)}\)`, tone: 'key' },
        { k: T('largest relative error', '最大の相対誤差'), v: tx`\(${err < 1e-3 ? fmt(err, 6) : fmt(err, 4)}\)`, tone: err < 0.01 ? 'good' : undefined },
        { k: T(tx`\(|K|=(2\pi|\sin T|)^{-1/2}\)`, tx`\(|K|=(2\pi|\sin T|)^{-1/2}\)`), v: fmt(KE.m, 4) },
        { k: T(tx`coefficient of \(x_b^2\): slices, exact`, tx`\(x_b^2\) の係数：刻み、厳密`), v: tx`\(${fmt(KN.a, 5)},\ ${fmt(KE.a, 5)}\)` },
      ], Tt > PI / 2
        ? T(tx`Past a quarter period the coefficient \(\cot T/2\) turns negative: the paths from \(x_a\) are heading back towards focus, which they reach at \(T=\pi\), where the propagator collapses onto the mirror point \(-x_a\).`, tx`4 分の 1 周期を過ぎると係数 \(\cot T/2\) は負になります。\(x_a\) からの経路は再び焦点を結ぶ方へ向かっていて、\(T=\pi\) でそこに達し、伝播関数は鏡像点 \(-x_a\) に集中します。`)
        : T(tx`Each extra slice adds one Gaussian integral, done exactly. The slices are exact for a free particle; the error comes only from treating the potential as constant across each slice, and it shrinks as \(1/N^2\).`, tx`刻みを 1 つ増やすごとに、ガウス積分が 1 つ加わり、厳密に計算されます。刻みは自由粒子については厳密で、誤差はポテンシャルを各刻みの中で一定とみなすことからだけ生じ、\(1/N^2\) のように小さくなります。`));
    },
  };

  /* ================= 3. the classical limit (3D) ================= */
  const Y0 = -1, Y1 = 2.6, ZS = 0.05;
  function sidePanels3(st, v) {
    const grav = Math.round(v.grav) === 1, h = v.h, sc = stat3(grav), Scl = S3(sc[0], sc[1], grav);
    st.g2.replaceChildren(); st.g3.replaceChildren(); st.g4.replaceChildren();
    const f = L.fig(st.g2, { x: [Y0, Y1], y: [Y0, Y1], equal: true, maxH: 330, xlabel: tx`\(y_1\)`, ylabel: tx`\(y_2\)` });
    f.raster((a, b) => Math.cos((S3(a, b, grav) - Scl) / h), { cmap: 'div', res: 3 });
    f.dot(sc[0], sc[1], { c: 'ink', r: 5, layer: 'main' });
    f.handle(v.p1, v.p2, { c: 'hl', bounds: [Y0, Y1, Y0, Y1], label: T('chosen path', '選んだ経路'), onDrag: (a, b) => { st.ctx.set('p1', clamp(Math.round(a * 100) / 100, Y0, Y1), true); st.ctx.set('p2', clamp(Math.round(b * 100) / 100, Y0, Y1)); } });
    const g = L.fig(st.g3, { x: [0, 1], y: [Y0, Y1], aspect: 0.75, maxH: 220, xlabel: tx`\(t\)`, ylabel: tx`\(x\)` });
    g.vline(1 / 3, { c: 'muted', w: 0.8 }); g.vline(2 / 3, { c: 'muted', w: 0.8 });
    g.line(L.sample(0, 1, 60, (t) => [t, classical3(grav, t)]), { c: 'c1', w: 1.4, dash: '4 3' });
    g.line([[0, 0], [1 / 3, sc[0]], [2 / 3, sc[1]], [1, 1]], { c: 'ink', w: 2.2 });
    g.line([[0, 0], [1 / 3, v.p1], [2 / 3, v.p2], [1, 1]], { c: 'hl', w: 2.4 });
    const d0 = Math.hypot(v.p1 - sc[0], v.p2 - sc[1]), ux = d0 > 1e-6 ? (v.p1 - sc[0]) / d0 : 1, uy = d0 > 1e-6 ? (v.p2 - sc[1]) / d0 : 0;
    const wcurve = (hh) => L.sample(0, 2, 60, (r) => [r, patch(sc[0] + r * ux, sc[1] + r * uy, hh, grav)]);
    const k = L.fig(st.g4, { x: [0, 2], y: [0, 1.05], aspect: 0.5, maxH: 200, xlabel: T('distance from the classical corners', '古典的な角からの距離'), ylabel: tx`\(w\)` });
    k.line(wcurve(Math.min(2, 4 * h)), { c: 'c3', w: 1.6, dash: '5 4' }); k.line(wcurve(h), { c: 'c4', w: 2.4 });
    const w = patch(v.p1, v.p2, h, grav); k.vline(d0, { c: 'hl', dash: '3 3', w: 1.2 }); if (d0 <= 2) k.dot(d0, w, { c: 'hl', r: 6 });
    return { grav, sc, Scl, w, d0 };
  }
  D['pi-classical-limit'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap2 = L.h('p', 'lab-cap', st.c1); st.g2 = L.h('div', '', st.c1);
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2); st.cap4 = L.h('p', 'lab-cap', st.c2); st.g4 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      L.setText(st.cap1, T(tx`The action of every path with two free corners, as a surface over the corners' heights \((y_1,y_2)\), drawn to scale and colored by \(\cos(S/\hbar)\) relative to the classical path. The dark marker at the bottom of the bowl is the classical path. Drag the gold point over the surface to pick a path.`, tx`2 つの自由な角をもつすべての経路の作用を、角の高さ \((y_1,y_2)\) の上の曲面として縮尺どおりに描き、古典的な経路を基準にした \(\cos(S/\hbar)\) で色付けしています。お椀の底の濃い印が古典的な経路です。金色の点を曲面の上でドラッグして経路を選んでください。`));
      L.setText(st.cap2, T(tx`The same coloring seen from above. Warm and cool bands are paths whose contributions point opposite ways; they cancel wherever the bands are narrow.`, tx`同じ色付けを上から見たものです。暖色と寒色の帯は、寄与が逆向きを指す経路で、帯が細いところではどこでも打ち消し合います。`));
      L.setText(st.cap3, T(tx`The chosen path (gold), the stationary two-corner path (dark) and the true classical trajectory (dashed): the corners land on it.`, tx`選んだ経路（金色）、停留する 2 つの角の経路（濃い色）、本当の古典的な軌道（破線）です。角はその上にのります。`));
      L.setText(st.cap4, T(tx`Weight \(w\) of a small patch of paths, \(|\langle e^{iS/\hbar}\rangle|\) over a square of side 0.25, along the line from the classical corners through the chosen path: for this \(\hbar\) (solid) and four times it (dashed).`, tx`一辺 0.25 の正方形の上での \(|\langle e^{iS/\hbar}\rangle|\)、つまり経路の小さな領域の重み \(w\) を、古典的な角から選んだ経路を通る線に沿って描いています。この \(\hbar\)（実線）と、その 4 倍（破線）の場合です。`));
      const R = sidePanels3(st, v), dS = S3(v.p1, v.p2, R.grav) - R.Scl;
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'hl', label: T('chosen path', '選んだ経路') }, { c: 'ink', label: T('stationary path', '停留する経路') }, { c: 'c1', dash: true, label: T('classical trajectory', '古典的な軌道') }, { c: 'c4', label: T(tx`weight at this \(\hbar\)`, tx`この \(\hbar\) での重み`) }, { c: 'c3', dash: true, label: T(tx`at \(4\hbar\)`, tx`\(4\hbar\) のとき`) }]);
      ctx.readout([
        { k: T(tx`action \(S\), classical \(S_{\rm cl}\)`, tx`作用 \(S\)、古典的な \(S_{\rm cl}\)`), v: tx`\(${fmt(dS + R.Scl, 3)},\ ${fmt(R.Scl, 3)}\)` },
        { k: T(tx`phase difference \((S-S_{\rm cl})/\hbar\)`, tx`位相差 \((S-S_{\rm cl})/\hbar\)`), v: tx`\(${fmt(dS / v.h, 2)}\ \mathrm{rad}\)` },
        { k: T(tx`patch weight \(w\) here`, tx`ここでの領域の重み \(w\)`), v: fmt(R.w, 3), tone: R.w > 0.5 ? 'good' : 'key' },
        { k: T('classical corners', '古典的な角'), v: tx`\((${fmt(R.sc[0], 3)},\ ${fmt(R.sc[1], 3)})\)` },
      ], R.w > 0.5
        ? T('This patch of paths adds up coherently: it lies in the flat bottom of the bowl, close enough to the classical path that the phases agree.', 'この経路の領域は位相がそろって足し合わされます。お椀の平らな底にあり、古典的な経路に十分近いので、位相が一致するのです。')
        : T(tx`Neighboring paths here differ in phase by several radians across the patch, so the patch contributes only ${fmt(R.w, 3)} of a coherent one. Make \(\hbar\) smaller and the surviving region around the classical path shrinks like \(\sqrt{\hbar}\).`, tx`ここでは、隣り合う経路の位相が領域の中で何ラジアンも違うので、この領域の寄与は、位相がそろった場合の ${fmt(R.w, 3)} にすぎません。\(\hbar\) を小さくすると、古典的な経路の周りで生き残る領域は \(\sqrt{\hbar}\) のように縮みます。`));
      const surfF = (a, b) => ZS * (S3(a, b, R.grav) - R.Scl), colF = (S) => (u, w) => S.cmap.div(Math.cos((S3(u, w, R.grav) - R.Scl) / v.h));
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.85 : 0.5, maxH: 520, camera: (ctx.host.clientWidth || 900) < 560 ? [3.9, -5.4, 7.2] : [3.0, -3.9, 5.4], target: [0.8, 0.8, 0.25], fov: 34,
        label: T('3D surface of the action over a two-parameter family of paths, colored by the phase of each contribution. Drag to rotate; drag the gold point to pick a path.', '2 つのパラメータをもつ経路の族の上の作用の 3D 曲面で、各寄与の位相で色付けしています。ドラッグで回転でき、金色の点をドラッグすると経路を選べます。'),
        init(S) {
          st.flat = false;
          st.surf = S.graph(surfF, { x: [Y0, Y1], y: [Y0, Y1], nu: 180, nv: 180, colour: colF(S), rough: 0.45, coat: 0.3 });
          st.bottom = S.sphere([0, 0, 0], 0.06, { c: 'ink' });
          st.post = S.tube([[0, 0, 0], [0, 0, 1]], { r: 0.012, c: 'hl' });
          S.label(tx`\(y_1\)`, [Y1 + 0.25, Y0, 0], { math: true }); S.label(tx`\(y_2\)`, [Y1, Y1 + 0.2, 0], { math: true });
          st.lab = S.label(T('classical path', '古典的な経路'), [0, 0, 0], { small: true });
          st.h = S.handle([v.p1, v.p2, 0], { c: 'hl', r: 0.08, plane: [[0, 0, 1], [0, 0, 0]], label: T('path', '経路'), onDrag: (q) => {
            const a = clamp(Math.round(q.x * 100) / 100, Y0, Y1), b = clamp(Math.round(q.y * 100) / 100, Y0, Y1);
            st.ctx.set('p1', a, true); st.ctx.set('p2', b); return [a, b, st.zOf(a, b) + 0.04];
          } });
          S.settle(3000);
        },
        update(S) {
          st.zOf = surfF;
          const key = `${R.grav}|${v.h}`;
          if (st.key !== key) { st.surf.update(surfF, colF(S)); st.key = key; }
          st.bottom.at([R.sc[0], R.sc[1], 0.02]); st.lab.set([R.sc[0], R.sc[1], 0.35]);
          const z = surfF(v.p1, v.p2); st.post.update([[v.p1, v.p2, 0], [v.p1, v.p2, z]]); st.h.at([v.p1, v.p2, z + 0.04]);
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const f2 = L.fig(st.v3, { x: [Y0, Y1], y: [Y0, Y1], equal: true, maxH: 320, xlabel: tx`\(y_1\)`, ylabel: tx`\(y_2\)` });
          f2.raster((a, b) => Math.cos((S3(a, b, R.grav) - R.Scl) / v.h), { cmap: 'div', res: 3 });
          f2.dot(R.sc[0], R.sc[1], { c: 'ink', r: 5 }); f2.dot(v.p1, v.p2, { c: 'hl', r: 6 });
        },
      });
    },
  };
})();
