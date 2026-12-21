'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = window.LabDefs = window.LabDefs || {};
  const fig = (host, o) => L.fig(host, o);
  const tx = String.raw;
  const nm = (x, d = 3) => fmt(x, d).replace(/−/g, '-');
  const PI = Math.PI, TAU = 2 * PI;
  const simpson = (fn, a, b, n = 600) => { const h = (b - a) / n; let s = fn(a) + fn(b); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * fn(a + i * h); return s * h / 3; };

  // ---------- 1. line integrals of three 1-forms ----------
  const FIELDS = [
    { F: (x, y) => [y, x], name: [tx`\(\omega=d(xy)=y\,dx+x\,dy\)`, tx`\(\omega=d(xy)=y\,dx+x\,dy\)`], kind: ['exact', '完全形式'] },
    { F: (x, y) => [-y, x], name: [tx`\(\omega=-y\,dx+x\,dy\)`, tx`\(\omega=-y\,dx+x\,dy\)`], kind: [tx`\(d\omega=2\,dx\wedge dy\)`, tx`\(d\omega=2\,dx\wedge dy\)`] },
    { F: (x, y) => { const r2 = x * x + y * y; return [-y / r2, x / r2]; }, name: [tx`\(\omega=d\theta=\frac{-y\,dx+x\,dy}{x^2+y^2}\)`, tx`\(\omega=d\theta=\frac{-y\,dx+x\,dy}{x^2+y^2}\)`], kind: ['closed, not exact', '閉形式だが完全でない'] },
  ];
  D['line-integral'] = {
    render(ctx, v) {
      const st = ctx.state, fi = Math.round(v.field ?? 2), FD = FIELDS[fi], r = v.radius, turns = v.turns;
      st.c ||= [0.35, 0.2];
      const c = st.c, th1 = TAU * turns;
      const g = (t) => [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)], gd = (t) => [-r * Math.sin(t), r * Math.cos(t)];
      const integrand = (t) => { const p = g(t), F = FD.F(p[0], p[1]), d = gd(t); return F[0] * d[0] + F[1] * d[1]; };
      const dist0 = Math.abs(Math.hypot(c[0], c[1]) - r), sing = fi === 2 && dist0 < 0.04;
      const W = sing ? NaN : simpson(integrand, 0, th1, 1200);
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(`${FD.name[0]} (${FD.kind[0]}). Drag the center of the path, or its starting point to change the radius.`, `${FD.name[1]}（${FD.kind[1]}）。経路の中心や出発点をドラッグできます。`));
      const f = fig(c1, { x: [-2, 2], y: [-2, 2], equal: true, maxH: 400, grid: false });
      f.field((x, y) => { const F = FD.F(x, y); const m = Math.hypot(...F); return m > 4 ? [F[0] / m * 4, F[1] / m * 4] : F; }, { n: f.small ? 13 : 17, c: 'muted' });
      if (fi === 2) { f.circle(0, 0, 0.07, { c: 'ink', w: 1.6, fill: 'plate', fo: 1 }); f.text(0, 0, T('hole', '穴'), { small: true, dy: -12 }); }
      // path coloured by the sign of F·T
      const n = Math.max(60, Math.round(160 * turns));
      const vals = L.seq(n + 1, (i) => integrand(th1 * i / n) / r);
      const vmax = Math.max(1e-9, ...vals.map(Math.abs));
      for (let i = 0; i < n; i++) {
        const a = g(th1 * i / n), b = g(th1 * (i + 1) / n), val = 0.5 * (vals[i] + vals[i + 1]);
        const lap = Math.floor(th1 * i / n / TAU), off = lap * 0.045;
        const sc = (p) => [c[0] + (p[0] - c[0]) * (1 + off / r), c[1] + (p[1] - c[1]) * (1 + off / r)];
        f.line([sc(a), sc(b)], { c: Math.abs(val) < 1e-6 ? 'muted' : val > 0 ? 'pos' : 'neg', w: 2 + 3.5 * Math.min(1, Math.abs(val) / vmax) });
      }
      for (let k = 1; k <= 3 * Math.ceil(turns); k++) { const t = th1 * k / (3 * Math.ceil(turns) + 1), p = g(t), d = gd(t), l = Math.hypot(...d); f.arrow([p[0] - d[0] / l * 0.08, p[1] - d[1] / l * 0.08], [p[0] + d[0] / l * 0.1, p[1] + d[1] / l * 0.1], { c: 'ink', w: 2 }); }
      const e = g(th1);
      f.dot(e[0], e[1], { c: 'ink', r: 5 });
      f.handle(c[0], c[1], { c: 'c1', label: T('Center of the path', '経路の中心'), bounds: [-1.6, 1.6, -1.6, 1.6], onDrag: (x, y) => { st.c = [x, y]; ctx.redraw(); } });
      const s0 = g(0);
      f.handle(s0[0], s0[1], { c: 'hl', label: T('Start of the path (sets the radius)', '経路の出発点（半径を決める）'), onDrag: (x, y) => ctx.set('radius', Math.hypot(x - c[0], y - c[1])) });
      // right: running integral
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The running integral \(\int\omega\) as the path is traced.`, tx`経路をたどるにつれて積み上がる積分 \(\int\omega\)。`));
      const run = [[0, 0]]; let acc = 0; const m = 400;
      if (!sing) for (let i = 1; i <= m; i++) { acc += simpson(integrand, th1 * (i - 1) / m, th1 * i / m, 4); run.push([turns * i / m, acc]); }
      const ys = run.map((p) => p[1]), ylo = Math.min(0, ...ys), yhi = Math.max(0, ...ys), pad = Math.max(0.3, (yhi - ylo) * 0.12);
      const G = fig(c2, { x: [0, turns], y: [ylo - pad, yhi + pad], aspect: 0.85, maxH: 400, xlabel: T('turns traced', 'たどった回転数'), ylabel: tx`\(\int\omega\)` });
      if (fi === 2) for (let k = -4; k <= 4; k++) if (k * TAU > ylo - pad && k * TAU < yhi + pad) { G.hline(k * TAU, { c: 'muted', w: 1, dash: '3 4' }); if (k) G.text(turns * 0.3, k * TAU, tx`\(${2 * k}\pi\)`, { anchor: 'middle', dy: k > 0 ? -5 : 14, small: true, c: 'muted' }); }
      if (!sing) { G.line(run, { c: 'c4', w: 2.6 }); G.dot(turns, W, { c: 'hl', r: 6.5 }); }
      L.legend(ctx.host, [{ c: 'pos', label: T(tx`\(\omega(\dot\gamma)>0\): path goes with the field`, tx`\(\omega(\dot\gamma)>0\)：場に沿って進む`) }, { c: 'neg', label: T(tx`\(\omega(\dot\gamma)<0\): against the field`, tx`\(\omega(\dot\gamma)<0\)：場に逆らう`) }, { c: 'c4', label: T('running integral', '積み上がる積分') }, { kind: 'dot', c: 'c1', label: T('drag: center', 'ドラッグ：中心') }, { kind: 'dot', c: 'hl', label: T('drag: radius', 'ドラッグ：半径') }]);
      const encl = Math.hypot(c[0], c[1]) < r;
      const note = sing ? T(tx`The path runs through the hole, where \(d\theta\) is not defined.`, tx`経路が \(d\theta\) の定義されない穴を通っています。`)
        : fi === 0 ? T(tx`\(\omega=d(xy)\) is exact, so the integral is \(xy\) at the end minus \(xy\) at the start: ${fmt(e[0] * e[1] - s0[0] * s0[1], 4)}. Every whole turn contributes 0.`, tx`\(\omega=d(xy)\) は完全形式なので、積分は終点の \(xy\) から始点の \(xy\) を引いたもの ${fmt(e[0] * e[1] - s0[0] * s0[1], 4)} です。1周するごとの寄与は 0 です。`)
        : fi === 1 ? T(tx`\(d\omega=2\,dx\wedge dy\), so each whole turn gives twice the enclosed area, \(2\pi r^2=${nm(TAU * r * r, 4)}\).`, tx`\(d\omega=2\,dx\wedge dy\) なので、1周ごとに囲む面積の2倍 \(2\pi r^2=${nm(TAU * r * r, 4)}\) が加わります。`)
          : encl ? T(tx`\(d\theta\) is closed (\(d\omega=0\) away from the origin), yet each turn around the hole adds \(2\pi\): no function \(\theta\) is defined on the whole punctured plane.`, tx`\(d\theta\) は閉形式（原点以外で \(d\omega=0\)）ですが、穴を1周するごとに \(2\pi\) 増えます。穴のあいた平面全体で定義された関数 \(\theta\) は存在しません。`) : T('The path does not wind around the hole, so each whole turn contributes 0, as for an exact form.', '経路が穴のまわりを回らないので、完全形式と同じく1周ごとの寄与は 0 です。');
      ctx.readout([
        { k: T(tx`\(\int_\gamma\omega\)`, tx`\(\int_\gamma\omega\)`), v: sing ? T('undefined', '定義されない') : fmt(W, 4), tone: sing ? 'warn' : 'key' },
        { k: fi === 2 ? tx`\(\int\omega/2\pi\)` : T('turns', '回転数'), v: fi === 2 && !sing ? fmt(W / TAU, 3) : fmt(turns, 2) },
        { k: T('winds around the origin', '原点を回る'), v: encl ? T('yes', 'はい') : T('no', 'いいえ') },
      ], note);
    },
  };

  // ---------- 2. Stokes' theorem on a disk ----------
  const P = (x, y) => -0.5 * y + y * y * y / 3, Q = (x, y) => 0.5 * x - x * x * x / 3 + 0.4 * x * x;
  const curl = (x, y) => 1 - x * x - y * y + 0.8 * x;
  const circ = (c, r) => simpson((t) => { const x = c[0] + r * Math.cos(t), y = c[1] + r * Math.sin(t); return P(x, y) * (-r * Math.sin(t)) + Q(x, y) * (r * Math.cos(t)); }, 0, TAU, 240);
  const flux = (c, r) => simpson((rho) => rho * simpson((t) => curl(c[0] + rho * Math.cos(t), c[1] + rho * Math.sin(t)), 0, TAU, 48), 0, r, 40);
  // flux of curl F = (0, 0, dω) up through the spherical cap of height h over the circle (c, r), computed on the cap itself
  function capFlux(c, r, h) {
    if (h < 0.02) return flux(c, r);
    const z0 = (h * h - r * r) / (2 * h), Rs = (r * r + h * h) / (2 * h), pm = Math.acos(L.clamp(-z0 / Rs, -1, 1));
    return simpson((ph) => Rs * Rs * Math.sin(ph) * Math.cos(ph) * simpson((t) => curl(c[0] + Rs * Math.sin(ph) * Math.cos(t), c[1] + Rs * Math.sin(ph) * Math.sin(t)), 0, TAU, 48), 0, pm, 60);
  }
  const capPoint = (c, r, h) => {
    if (h < 0.02) return (s, t) => [c[0] + r * s * Math.cos(t), c[1] + r * s * Math.sin(t), 0.012];
    const z0 = (h * h - r * r) / (2 * h), Rs = (r * r + h * h) / (2 * h), pm = Math.acos(L.clamp(-z0 / Rs, -1, 1));
    return (s, t) => { const ph = pm * s; return [c[0] + Rs * Math.sin(ph) * Math.cos(t), c[1] + Rs * Math.sin(ph) * Math.sin(t), z0 + Rs * Math.cos(ph)]; };
  };
  function stokesFlat(ctx, st, host, v) {
    const r = v.radius, o = v.orientation >= 0 ? 1 : -1, c = st.c;
    host.replaceChildren();
    L.setText(L.h('p', 'lab-cap', host), T(tx`Color shows \(d\omega=(1-x^2-y^2+0.8x)\,dx\wedge dy\); arrows show \(\omega\). Drag the disk.`, tx`色は \(d\omega=(1-x^2-y^2+0.8x)\,dx\wedge dy\)、矢印は \(\omega\) を表します。円板はドラッグできます。`));
    const f = fig(host, { x: [-2, 2], y: [-2, 2], equal: true, maxH: 400, grid: false });
    f.raster((x, y) => curl(x, y) / 2.2, { cmap: 'div', res: 3 });
    f.field((x, y) => [P(x, y), Q(x, y)], { n: f.small ? 11 : 15, c: 'ink' });
    f.line(L.sample(0, TAU, 160, (t) => [0.4 + Math.sqrt(1.16) * Math.cos(t), Math.sqrt(1.16) * Math.sin(t)]), { c: 'ink', w: 1, dash: '2 4', op: 0.6 });
    f.circle(c[0], c[1], r, { c: 'c4', fill: true, fo: 0.12, w: 2.8 });
    for (let k = 0; k < 6; k++) { const t = TAU * (k + 0.5) / 6, p = [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)], d = [-Math.sin(t) * o, Math.cos(t) * o]; f.arrow([p[0] - d[0] * 0.1, p[1] - d[1] * 0.1], [p[0] + d[0] * 0.12, p[1] + d[1] * 0.12], { c: 'c4', w: 2.6 }); }
    f.handle(c[0], c[1], { c: 'c4', label: T('Center of the disk', '円板の中心'), bounds: [-1.4, 1.4, -1.4, 1.4], onDrag: (x, y) => { st.c = [x, y]; ctx.redraw(); } });
    f.handle(c[0] + r, c[1], { c: 'hl', label: T('Edge of the disk (sets the radius)', '円板の縁（半径を決める）'), onDrag: (x, y) => ctx.set('radius', Math.hypot(x - c[0], y - c[1])) });
  }
  D.stokes = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      st.c ||= [0, 0];
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        L.setText(L.h('p', 'lab-cap', st.c1), T(tx`The floor is colored by \(d\omega\), with \(\omega\) as arrows; the loop \(\partial S\) bounds the flat disk \(S\) and the raised cap \(S'\). Vertical arrows are \(\nabla\times\mathbf F\). Drag the violet center or the gold edge; drag elsewhere to turn the view.`, tx`床は \(d\omega\) で色分けし、\(\omega\) を矢印で示しています。輪 \(\partial S\) は平らな円板 \(S\) と持ち上げた球冠 \(S'\) の縁です。鉛直な矢印が \(\nabla\times\mathbf F\) です。紫の中心や金色の縁をドラッグでき、それ以外をドラッグすると視点が回ります。`));
        st.v3 = L.h('div', '', st.c1);
        st.leg = L.h('div', '', st.frame);
      }
      const side = (vv) => {
        const r = vv.radius, o = vv.orientation >= 0 ? 1 : -1, h = vv.cap ?? 0, c = st.c;
        st.c2.replaceChildren(); st.leg.replaceChildren();
        L.h('p', 'lab-cap', st.c2, T('Both sides of Stokes’ theorem for loops of every radius about this center.', 'この中心をもつあらゆる半径の輪についての、ストークスの定理の両辺。'));
        const rs = L.seq(31, (i) => 0.05 * i), lin = rs.map((x) => [x, o * circ(c, x)]), are = rs.map((x) => [x, o * flux(c, x)]);
        const all = lin.map((q) => q[1]), lo = Math.min(0, ...all), hi = Math.max(0, ...all), pad = Math.max(0.2, (hi - lo) * 0.1);
        const g = fig(st.c2, { x: [0, 1.5], y: [lo - pad, hi + pad], aspect: 0.85, maxH: 400, xlabel: T('radius', '半径'), ylabel: T('integral', '積分') });
        g.line(lin, { c: 'c4', w: 2.6 });
        are.forEach(([x, y], i) => { if (i % 2 === 0) g.dot(x, y, { c: 'c3', r: 4.5 }); });
        const L1 = o * circ(c, r), A1 = o * flux(c, r), C1 = o * capFlux(c, r, h);
        g.vline(r, { c: 'hl', w: 1.2 });
        g.dot(r, L1, { c: 'hl', r: 7 });
        L.legend(st.leg, [{ kind: 'fill', c: 'pos', label: tx`\(d\omega>0\)` }, { kind: 'fill', c: 'neg', label: tx`\(d\omega<0\)` }, { c: 'ink', dash: true, label: tx`\(d\omega=0\)` }, { c: 'c4', label: T(tx`\(\oint\omega\) over the loop \(\partial S\)`, tx`輪 \(\partial S\) 上の \(\oint\omega\)`) }, { kind: 'dot', c: 'c3', label: T(tx`\(\iint d\omega\) over the disk \(S\)`, tx`円板 \(S\) 上の \(\iint d\omega\)`) }].concat(st.flat ? [] : [{ c: 'pos', label: T(tx`\(\nabla\times\mathbf F=(0,0,d\omega)\): up where \(d\omega>0\), down where \(d\omega<0\)`, tx`\(\nabla\times\mathbf F=(0,0,d\omega)\)：\(d\omega>0\) で上向き、\(d\omega<0\) で下向き`) }]));
        ctx.readout([
          { k: T(tx`\(\oint_{\partial S}\omega\)`, tx`\(\oint_{\partial S}\omega\)`), v: fmt(L1, 5), tone: 'key' },
          { k: T(tx`\(\iint_S d\omega\) over the disk`, tx`円板上の \(\iint_S d\omega\)`), v: fmt(A1, 5), tone: 'key' },
          { k: T(tx`flux of \(\nabla\times\mathbf F\) through the cap \(S'\) (height ${nm(h, 2)})`, tx`球冠 \(S'\)（高さ ${nm(h, 2)}）を通る \(\nabla\times\mathbf F\) の流束`), v: fmt(C1, 5), tone: 'key' },
          { k: T('largest difference', '最大の差'), v: fmt(Math.max(Math.abs(L1 - A1), Math.abs(L1 - C1)), 2), tone: 'good' },
          { k: T('orientation', '向き'), v: o > 0 ? T('counterclockwise, normal up', '反時計回り、法線は上向き') : T('clockwise, normal down', '時計回り、法線は下向き') },
        ], T(tx`\(\omega=(-\tfrac y2+\tfrac{y^3}3)\,dx+(\tfrac x2-\tfrac{x^3}3+0.4x^2)\,dy\), or \(\mathbf F=(P,Q,0)\) in space. The three numbers are computed independently: along the loop, over the flat disk, and over the curved cap with its own normal. They agree because \(\nabla\cdot(\nabla\times\mathbf F)=0\): whatever flows up through the disk must flow out through any cap on the same loop.`, tx`\(\omega=(-\tfrac y2+\tfrac{y^3}3)\,dx+(\tfrac x2-\tfrac{x^3}3+0.4x^2)\,dy\)、空間では \(\mathbf F=(P,Q,0)\) です。三つの数は独立に計算しています。輪に沿って、平らな円板の上で、そして自分の法線をもつ曲がった球冠の上でです。\(\nabla\cdot(\nabla\times\mathbf F)=0\) なので、円板を上へ通り抜けたものは、同じ輪を縁とするどの球冠からも出ていかなければならず、三つは一致します。`));
      };
      L.view3d(ctx, v, {
        host: st.v3, aspect: ctx.host.clientWidth && ctx.host.clientWidth < 520 ? 1.05 : 0.8, maxH: 470, camera: [2.75, -3.85, 2.85], target: [0, 0.1, 0.3], fov: 36,
        init(S) {
          st.flat = false;
          S.graph(() => 0, { x: [-2, 2], y: [-2, 2], nu: 100, nv: 100, colour: (x, y) => S.cmap.div(curl(x, y) / 2.2), rough: 0.85, coat: 0 });
          S.polyline(L.sample(0, TAU, 160, (t) => [0.4 + Math.sqrt(1.16) * Math.cos(t), Math.sqrt(1.16) * Math.sin(t), 0.006]), { c: 'ink', opacity: 0.7 });
          const G = L.seq(9, (i) => -1.8 + 3.6 * i / 8);
          G.forEach((x) => G.forEach((y) => { const F = [P(x, y), Q(x, y)], m = Math.hypot(...F), sc = Math.min(0.36, 0.22 * m) / (m || 1); S.arrow([x - F[0] * sc / 2, y - F[1] * sc / 2, 0.01], [F[0] * sc, F[1] * sc, 0], { c: 'ink', r: 0.008 }); }));
          st.loop = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'c4', r: 0.028, closed: true, glow: 0.15 });
          st.dirs = L.seq(5, () => S.arrow([0, 0, 0], [0.1, 0, 0], { c: 'c4', r: 0.02 }));
          st.cap = S.surface(() => [0, 0, 0], { u: [0, 1], v: [0, TAU], nu: 36, nv: 72, c: 'c4', opacity: 0.42, rough: 0.35, coat: 0.6, wire: true, wireEvery: 6, wireEveryV: 12, wireColour: 'c4', wireOpacity: 0.35 });
          st.capN = S.arrow([0, 0, 0], [0, 0, 0.4], { c: 'ink', r: 0.014 });
          st.curlUp = L.seq(7, () => S.arrow([0, 0, 0], [0, 0, 0.1], { c: 'pos', r: 0.02 }));
          st.curlDn = L.seq(7, () => S.arrow([0, 0, 0], [0, 0, -0.1], { c: 'neg', r: 0.02 }));
          st.hC = S.handle([0, 0, 0], { c: 'c4', r: 0.085, plane: [[0, 0, 1], [0, 0, 0]], bounds: [-1.4, 1.4, -1.4, 1.4], onDrag: (q) => { st.c = [q.x, q.y]; ctx.redraw(); return [q.x, q.y, 0.03]; } });
          st.hE = S.handle([0, 0, 0], { c: 'hl', r: 0.075, plane: [[0, 0, 1], [0, 0, 0]], onDrag: (q) => { const c = st.c, d = Math.hypot(q.x - c[0], q.y - c[1]) || 1; ctx.set('radius', d); const rr = st.r ?? d; return [c[0] + (q.x - c[0]) / d * rr, c[1] + (q.y - c[1]) / d * rr, 0.03]; } });
          st.lLoop = S.label(tx`\(\partial S\)`, [0, 0, 0], { small: true });
          st.lCap = S.label(tx`\(S'\)`, [0, 0, 0], { small: true, align: 'end' });
          st.lCurl = S.label(tx`\(\nabla\times\mathbf F\)`, [0, 0, 0], { small: true });
          S.label(tx`\(d\omega=0\)`, [0.4 - Math.sqrt(1.16) * 0.71, -Math.sqrt(1.16) * 0.71, 0.02], { small: true, c: 'muted', align: 'end' });
        },
        update(S, vv) {
          const r = vv.radius, o = vv.orientation >= 0 ? 1 : -1, h = vv.cap ?? 0, c = st.c;
          st.r = r;
          st.loop.update(L.seq(120, (i) => { const t = TAU * i / 120; return [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t), 0.02]; }));
          st.dirs.forEach((a, k) => { const t = TAU * (k + 0.25) / 5, p = [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)], d = [-Math.sin(t) * o, Math.cos(t) * o]; a.set([p[0] - d[0] * 0.1, p[1] - d[1] * 0.1, 0.02], [d[0] * 0.22, d[1] * 0.22, 0]); });
          const X = capPoint(c, r, h);
          st.cap.update(X, (s, t, p) => S.cmap.div(curl(p[0], p[1]) / 2.2).lerp(S.colour('c4'), 0.35));
          const top = X(0, 0), nrm = h < 0.02 ? [0, 0, 1] : [0, 0, 1];
          st.capN.set(top, [nrm[0] * 0.45 * o, nrm[1] * 0.45 * o, nrm[2] * 0.45 * o]);
          const pts = [[0, 0]].concat(L.seq(6, (k) => [0.62 * Math.cos(TAU * k / 6 + 0.3), 0.62 * Math.sin(TAU * k / 6 + 0.3)]));
          pts.forEach(([a, b], i) => {
            const x = c[0] + r * a, y = c[1] + r * b, cv = curl(x, y), L0 = 0.42 * cv;
            st.curlUp[i].visible = cv > 0.02; st.curlDn[i].visible = cv < -0.02;
            if (cv > 0.02) st.curlUp[i].set([x, y, 0.02], [0, 0, L0]); else if (cv < -0.02) st.curlDn[i].set([x, y, 0.02], [0, 0, L0]);
          });
                    st.hC.at([c[0], c[1], 0.03]); st.hE.at([c[0] + r, c[1], 0.03]);
          st.lLoop.set([c[0] + r * Math.cos(-1.1), c[1] + r * Math.sin(-1.1), 0.05]);
          const side3 = X(0.55, 2.6); st.lCap.set([side3[0], side3[1], side3[2] + 0.04]);
          const lp = pts[4], lx = c[0] + r * lp[0], ly = c[1] + r * lp[1], lc = curl(lx, ly); st.lCurl.set([lx + 0.04, ly, 0.42 * lc + (lc >= 0 ? 0.08 : -0.02)]);
          st.lCurl.el.style.opacity = Math.abs(lc) > 0.02 ? '' : '0';
          S.invalidate();
          side(vv);
        },
        fallback(cx, vv) { st.flat = true; stokesFlat(ctx, st, st.c1, vv); side(vv); },
      });
      if (!st.__v3 && !st.flat) side(v);
    },
  };

  // ---------- 3. pullback of the area form ----------
  D.pullback = {
    render(ctx, v) {
      const st = ctx.state, s = v.scale, k = v.shear, cb = v.bend ?? 0.4, R = 1.2, hc = 0.3;
      st.p ||= [0.4, 0.3];
      const phi = (u, w) => [s * u + k * w, w + cb * u * u];
      const det = (u) => s - 2 * cb * k * u;
      const [u0, w0] = st.p;
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The \((u,v)\) square, colored by \(\det D\phi\). Drag the small cell.`, tx`\((u,v)\) 正方形を \(\det D\phi\) で色分けしたもの。小さなセルをドラッグできます。`));
      const f = fig(c1, { x: [-R - 0.1, R + 0.1], y: [-R - 0.1, R + 0.1], equal: true, maxH: 360, xlabel: tx`\(u\)`, ylabel: tx`\(v\)`, grid: false });
      const dmax = Math.max(Math.abs(det(-R)), Math.abs(det(R)), 0.2);
      f.raster((u, w) => (Math.abs(u) <= R && Math.abs(w) <= R ? det(u) / dmax * 0.8 : 0), { cmap: 'div', res: 4 });
      const lines = L.seq(9, (i) => -R + 2 * R * i / 8);
      lines.forEach((a) => { f.line([[a, -R], [a, R]], { c: 'ink', w: 0.8, op: 0.35 }); f.line([[-R, a], [R, a]], { c: 'ink', w: 0.8, op: 0.35 }); });
      const cell = [[u0 - hc / 2, w0 - hc / 2], [u0 + hc / 2, w0 - hc / 2], [u0 + hc / 2, w0 + hc / 2], [u0 - hc / 2, w0 + hc / 2]];
      f.poly(cell, { c: 'hl', fo: 0.4, w: 2 });
      f.arrow(cell[0], cell[1], { c: 'c1', w: 2.6 }); f.arrow(cell[0], cell[3], { c: 'c3', w: 2.6 });
      f.handle(u0, w0, { c: 'hl', label: T('Cell', 'セル'), bounds: [-R + hc / 2, R - hc / 2, -R + hc / 2, R - hc / 2], onDrag: (x, y) => { st.p = [x, y]; ctx.redraw(); } });
      // image
      const border = [];
      const edge = (a, b, n = 40) => L.seq(n + 1, (i) => phi(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n));
      [[[-R, -R], [R, -R]], [[R, -R], [R, R]], [[R, R], [-R, R]], [[-R, R], [-R, -R]]].forEach(([a, b]) => border.push(...edge(a, b)));
      const xs = border.map((p) => p[0]), ys = border.map((p) => p[1]);
      const bx = [Math.min(...xs), Math.max(...xs)], by = [Math.min(...ys), Math.max(...ys)], m = 0.12 * Math.max(bx[1] - bx[0], by[1] - by[0]);
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Its image under \(\phi\). The dashed parallelogram is \(D\phi\) applied to the cell.`, tx`\(\phi\) による像。破線の平行四辺形はセルに \(D\phi\) を施したものです。`));
      const g = fig(c2, { x: [bx[0] - m, bx[1] + m], y: [by[0] - m, by[1] + m], equal: true, maxH: 360, xlabel: tx`\(x\)`, ylabel: tx`\(y\)`, grid: false });
      g.poly(border, { c: 'muted', fo: 0.05, w: 1.2 });
      lines.forEach((a) => { g.line(edge([a, -R], [a, R]), { c: 'c3', w: 0.9, op: 0.5 }); g.line(edge([-R, a], [R, a]), { c: 'c1', w: 0.9, op: 0.5 }); });
      const img = [].concat(edge(cell[0], cell[1], 12), edge(cell[1], cell[2], 12), edge(cell[2], cell[3], 12), edge(cell[3], cell[0], 12));
      const dt0 = det(u0);
      g.poly(img, { c: 'hl', fo: 0.45, w: 2 });
      const J = [[s, k], [2 * cb * u0, 1]], b0 = phi(...cell[0]);
      const Jv = (d) => [J[0][0] * d[0] + J[0][1] * d[1], J[1][0] * d[0] + J[1][1] * d[1]];
      const e1 = Jv([hc, 0]), e2 = Jv([0, hc]);
      g.poly([b0, [b0[0] + e1[0], b0[1] + e1[1]], [b0[0] + e1[0] + e2[0], b0[1] + e1[1] + e2[1]], [b0[0] + e2[0], b0[1] + e2[1]]], { c: 'ink', fo: 0, w: 1.4, dash: '4 3' });
      g.arrow(b0, [b0[0] + e1[0], b0[1] + e1[1]], { c: 'c1', w: 2.6 }); g.arrow(b0, [b0[0] + e2[0], b0[1] + e2[1]], { c: 'c3', w: 2.6 });
      if (Math.abs(s) > 1e-9 && Math.abs(cb * k) > 1e-9) { const uf = s / (2 * cb * k); if (Math.abs(uf) < R) { f.line([[uf, -R], [uf, R]], { c: 'ink', w: 2, dash: '6 4' }); g.line(edge([uf, -R], [uf, R]), { c: 'ink', w: 2, dash: '6 4' }); } }
      const shoe = (pts) => pts.reduce((a, p, i) => { const q = pts[(i + 1) % pts.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
      const ratio = shoe(img) / (hc * hc);
      const total = simpson((u) => 2 * R * det(u), -R, R, 40);
      L.legend(ctx.host, [{ kind: 'fill', c: 'pos', label: T(tx`\(\det D\phi>0\): orientation kept`, tx`\(\det D\phi>0\)：向きを保つ`) }, { kind: 'fill', c: 'neg', label: T(tx`\(\det D\phi<0\): orientation reversed`, tx`\(\det D\phi<0\)：向きが反転`) }, { c: 'c1', label: T(tx`\(u\) direction and its image`, tx`\(u\) 方向とその像`) }, { c: 'c3', label: T(tx`\(v\) direction and its image`, tx`\(v\) 方向とその像`) }, { c: 'ink', dash: true, label: T(tx`fold line \(\det D\phi=0\)`, tx`折り目 \(\det D\phi=0\)`) }]);
      ctx.readout([
        { k: tx`\(\det D\phi=s-2cku\)`, v: fmt(dt0, 4), tone: 'key' },
        { k: T('signed area ratio of the cell', 'セルの符号付き面積比'), v: fmt(ratio, 4) },
        { k: tx`\(\iint\phi^*(dx\wedge dy)\)`, v: fmt(total, 4) },
        { k: T('orientation', '向き'), v: dt0 > 0 ? T('kept', '保存') : dt0 < 0 ? T('reversed', '反転') : T('degenerate', '退化') , tone: dt0 < 0 ? 'warn' : 'good' },
      ], T(tx`\(\phi(u,v)=(su+kv,\ v+cu^2)\) with \(s=${nm(s, 2)}\), \(k=${nm(k, 2)}\), \(c=${nm(cb, 2)}\). The small cell's image has signed area close to \(\det D\phi\) times its area; with \(f=1\), \(\phi^*(dx\wedge dy)=\det D\phi\,du\wedge dv\), and its integral is the signed area of the image, counted with multiplicity.`, tx`\(\phi(u,v)=(su+kv,\ v+cu^2)\)、\(s=${nm(s, 2)}\)、\(k=${nm(k, 2)}\)、\(c=${nm(cb, 2)}\) です。小さなセルの像の符号付き面積はセルの面積の \(\det D\phi\) 倍に近くなります。\(f=1\) のとき \(\phi^*(dx\wedge dy)=\det D\phi\,du\wedge dv\) で、その積分は重複度を込めた像の符号付き面積です。`));
    },
  };

  /* ---------- models for the new experiments (pure, no DOM) ---------- */
  // 4. three 0-forms f with their exact partial derivatives; omega = df + k (x dy - y dx)/2 has d omega = k dx^dy
  const POT = [
    { f: (x, y) => x * x * y - y * y * y / 3, fx: (x, y) => 2 * x * y, fy: (x, y) => x * x - y * y, tex: tx`f=x^2y-\tfrac{y^3}3` },
    { f: (x, y) => Math.sin(1.5 * x) * Math.cos(1.2 * y), fx: (x, y) => 1.5 * Math.cos(1.5 * x) * Math.cos(1.2 * y), fy: (x, y) => -1.2 * Math.sin(1.5 * x) * Math.sin(1.2 * y), tex: tx`f=\sin1.5x\,\cos1.2y` },
    { f: (x, y) => Math.exp(x / 2) * Math.cos(y), fx: (x, y) => 0.5 * Math.exp(x / 2) * Math.cos(y), fy: (x, y) => -Math.exp(x / 2) * Math.sin(y), tex: tx`f=e^{x/2}\cos y` },
  ];
  const omegaD = (fi, k) => (x, y) => [POT[fi].fx(x, y) - k * y / 2, POT[fi].fy(x, y) + k * x / 2];
  // line integral of a 1-form W(x, y) -> [P, Q] along the segment a -> b
  const segInt = (W, a, b, n = 200) => simpson((t) => { const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, F = W(x, y); return F[0] * (b[0] - a[0]) + F[1] * (b[1] - a[1]); }, 0, 1, n);
  // the square of side h centered at c, traversed counterclockwise: corners A B C D and the four edge integrals
  function squareEdges(W, c, h) {
    const A = [c[0] - h / 2, c[1] - h / 2], B = [c[0] + h / 2, c[1] - h / 2], C = [c[0] + h / 2, c[1] + h / 2], Dd = [c[0] - h / 2, c[1] + h / 2];
    const corners = [A, B, C, Dd], edges = corners.map((p, i) => segInt(W, p, corners[(i + 1) % 4]));
    return { corners, edges, total: edges.reduce((s, e) => s + e, 0) };
  }
  // mixed partials of f by central differences: d(df) = (f_yx - f_xy) dx^dy
  // returns [d/dy of f_x, d/dx of f_y], each differentiated from the exact first partials
  const mixed = (fi, x, y, e = 1e-5) => { const p = POT[fi]; return [(p.fx(x, y + e) - p.fx(x, y - e)) / (2 * e), (p.fy(x + e, y) - p.fy(x - e, y)) / (2 * e)]; };
  const dOmega = (fi, k, x, y, e = 1e-5) => { const W = omegaD(fi, k); return (W(x + e, y)[1] - W(x - e, y)[1]) / (2 * e) - (W(x, y + e)[0] - W(x, y - e)[0]) / (2 * e); };

  // 5. closed loops through control points (closed Catmull-Rom), the winding form and a branch of the angle
  function loopPts(ctrl, per = 40) {
    const n = ctrl.length, out = [];
    for (let i = 0; i < n; i++) {
      const p0 = ctrl[(i - 1 + n) % n], p1 = ctrl[i], p2 = ctrl[(i + 1) % n], p3 = ctrl[(i + 2) % n];
      for (let j = 0; j < per; j++) { const t = j / per, t2 = t * t, t3 = t2 * t; out.push([0, 1].map((k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3))); }
    }
    out.push(out[0].slice());
    return out;
  }
  const wrapPi = (a) => a - 2 * PI * Math.round(a / (2 * PI));
  // integral of d theta along a polyline: the sum of the small angle steps, each in (-pi, pi]
  const windInt = (pts) => { let s = 0; for (let i = 1; i < pts.length; i++) s += wrapPi(Math.atan2(pts[i][1], pts[i][0]) - Math.atan2(pts[i - 1][1], pts[i - 1][0])); return s; };
  // the branch of theta with values in [alpha, alpha + 2 pi): a genuine function on the plane slit along the ray at angle alpha
  const branch = (x, y, al) => { let t = Math.atan2(y, x) - al; t -= TAU * Math.floor(t / TAU); return al + t; };
  // signed crossings of the cut: +1 when the loop crosses it counterclockwise
  function cutCrossings(pts, al) {
    const out = [];
    for (let i = 1; i < pts.length; i++) {
      const a = branch(pts[i - 1][0], pts[i - 1][1], al), b = branch(pts[i][0], pts[i][1], al);
      if (Math.abs(b - a) > PI) out.push({ p: pts[i], s: b < a ? 1 : -1 });
    }
    return out;
  }
  const PRESETS = [
    L.seq(6, (i) => [1.25 * Math.cos(TAU * i / 6 + 0.3) + 0.25, 1.05 * Math.sin(TAU * i / 6 + 0.3) + 0.1]),
    L.seq(6, (i) => { const r = i < 3 ? 1.45 : 0.75; return [r * Math.cos(TAU * i / 3 + 0.4), r * Math.sin(TAU * i / 3 + 0.4)]; }),
    L.seq(6, (i) => [0.6 * Math.cos(TAU * i / 6) + 1.05, 0.55 * Math.sin(TAU * i / 6) + 0.75]),
    [[1.9, 0], [1.2, 0.7], [-0.1, -0.6], [-0.9, 0], [-0.1, 0.6], [1.2, -0.7]],
  ];

  // 6. flux through the paraboloid caps z = h (1 - rho^2 / R^2) over the disk of radius R
  // field 0: F = curl A with A = (1 + z)(-y, x, 0)/2, so F = (-x/2, -y/2, 1 + z) and div F = 0
  // field 1: F = (x/2, y/2, 1 + z), div F = 2
  const FIELD3 = [(x, y, z) => [-x / 2, -y / 2, 1 + z], (x, y, z) => [x / 2, y / 2, 1 + z]];
  const divF3 = [0, 2];
  const domePt = (R, h) => (rho, t) => [rho * Math.cos(t), rho * Math.sin(t), h * (1 - rho * rho / (R * R))];
  function domeFlux(fi, R, h) {
    const F = FIELD3[fi];
    return simpson((rho) => simpson((t) => { const c = Math.cos(t), s = Math.sin(t), z = h * (1 - rho * rho / (R * R)), N = [2 * h * rho * rho * c / (R * R), 2 * h * rho * rho * s / (R * R), rho], v = F(rho * c, rho * s, z); return v[0] * N[0] + v[1] * N[1] + v[2] * N[2]; }, 0, TAU, 64), 0, R, 60);
  }
  const circA = (R) => simpson((t) => { const x = R * Math.cos(t), y = R * Math.sin(t); return (-y / 2) * (-R * Math.sin(t)) + (x / 2) * (R * Math.cos(t)); }, 0, TAU, 120);
  const capVolume = (R, h) => PI * R * R * h / 2;
  window.LabModels = window.LabModels || {};
  window.LabModels['differential-forms'] = { simpson, FIELDS, circ, flux, capFlux, curl, POT, omegaD, segInt, squareEdges, mixed, dOmega, loopPts, windInt, branch, cutCrossings, PRESETS, FIELD3, divF3, domePt, domeFlux, circA, capVolume };

  /* ---------- 4. the exterior derivative and d^2 = 0 ---------- */
  D['df-exterior-d'] = {
    render(ctx, v) {
      const st = ctx.state, fi = Math.round(v.pot ?? 0), k = v.mix, h = v.size, Pt = POT[fi], W = omegaD(fi, k);
      st.c ||= [0.3, 0.2];
      const c = st.c, sq = squareEdges(W, c, h), lim = 2 - h / 2 - 0.02;
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Color is \(${Pt.tex}\); arrows are \(\omega=df+\tfrac k2(x\,dy-y\,dx)\). Drag the square, or its corner to resize it.`, tx`色は \(${Pt.tex}\)、矢印は \(\omega=df+\tfrac k2(x\,dy-y\,dx)\) です。正方形をドラッグでき、角をドラッグすると大きさが変わります。`));
      const f = fig(c1, { x: [-2, 2], y: [-2, 2], equal: true, maxH: 400, grid: false });
      let fm = 0; for (let i = 0; i <= 20; i++) for (let j = 0; j <= 20; j++) fm = Math.max(fm, Math.abs(Pt.f(-2 + i / 5, -2 + j / 5)));
      f.raster((x, y) => 0.85 * Pt.f(x, y) / fm, { cmap: 'div', res: 3 });
      f.field((x, y) => { const F = W(x, y), m = Math.hypot(...F); return m > 3 ? [F[0] / m * 3, F[1] / m * 3] : F; }, { n: f.small ? 11 : 15, c: 'ink' });
      const [A, B, C, Dd] = sq.corners, cs = [A, B, C, Dd];
      f.poly(cs, { c: 'hl', fo: 0.12, w: 0 });
      cs.forEach((p, i) => { const q = cs[(i + 1) % 4], e = sq.edges[i]; f.arrow(p, q, { c: e >= 0 ? 'c2' : 'c1', w: 3 }); });
      cs.forEach((p, i) => { f.dot(p[0], p[1], { c: 'ink', r: 4 }); f.text(p[0], p[1], tx`\(f=${nm(Pt.f(p[0], p[1]), 2)}\)`, { small: true, dx: i === 0 || i === 3 ? -8 : i === 2 ? 16 : 8, anchor: i === 0 || i === 3 ? 'end' : 'start', dy: i < 2 ? 18 : -10, layer: 'main' }); });
      f.handle(c[0], c[1], { c: 'hl', label: T('Center of the square', '正方形の中心'), bounds: [-lim, lim, -lim, lim], onDrag: (x, y) => { st.c = [x, y]; ctx.redraw(); } });
      f.handle(C[0], C[1], { c: 'c4', label: T('Corner (sets the size)', '角（大きさを決める）'), onDrag: (x, y) => ctx.set('size', L.clamp(2 * Math.max(Math.abs(x - c[0]), Math.abs(y - c[1])), 0.2, 1.6)) });
      // right: the four edge integrals and their sum
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The integral of \(\omega\) along each edge, and the circulation \(\oint_{\partial Q}\omega\). For \(k=0\) each edge gives \(f(\text{end})-f(\text{start})\) and the corners cancel.`, tx`各辺に沿った \(\omega\) の積分と循環 \(\oint_{\partial Q}\omega\)。\(k=0\) では各辺が \(f(\text{終点})-f(\text{始点})\) を与え、角の値が打ち消し合います。`));
      const vals = sq.edges.concat([sq.total]), lo = Math.min(0, ...vals), hi = Math.max(0, ...vals), pad = Math.max(0.15, (hi - lo) * 0.15);
      const g = fig(c2, { x: [0.3, 5.7], y: [lo - pad, hi + pad], aspect: 0.85, maxH: 400, ylabel: T('integral', '積分'), ticksX: [[1, 'AB'], [2, 'BC'], [3, 'CD'], [4, 'DA'], [5, T('sum', '和')]] });
      g.hline(0, { c: 'ink', w: 1 });
      vals.forEach((e, i) => { g.rect(i + 1 - 0.32, Math.min(0, e), 0.64, Math.abs(e), { c: i === 4 ? 'hl' : e >= 0 ? 'c2' : 'c1', fo: i === 4 ? 0.6 : 0.4, w: 1.4 }); g.text(i + 1, e, fmt(e, 3), { dy: e >= 0 ? -6 : 16, small: true }); });
      g.seg([5 - 0.32, sq.total], [5 + 0.32, sq.total], { c: 'hl', w: 4 });
      if (Math.abs(k) > 1e-9) g.hline(k * h * h, { c: 'c4', dash: '5 4', w: 1.6 });
      ['A', 'B', 'C', 'D'].forEach((s, i) => f.text(cs[i][0], cs[i][1], s, { small: true, c: 'muted', dx: i === 0 || i === 3 ? 8 : -8, anchor: i === 0 || i === 3 ? 'start' : 'end', dy: i < 2 ? -6 : 14, layer: 'main' }));
      L.legend(ctx.host, [{ c: 'c2', label: T('edge integral > 0', '辺の積分 > 0') }, { c: 'c1', label: T('edge integral < 0', '辺の積分 < 0') }, { kind: 'fill', c: 'hl', label: tx`\(\oint_{\partial Q}\omega\)` }].concat(Math.abs(k) > 1e-9 ? [{ c: 'c4', dash: true, label: T(tx`\(\iint_Q d\omega=k\,h^2\)`, tx`\(\iint_Q d\omega=k\,h^2\)`) }] : []));
      const [m1, m2] = mixed(fi, c[0], c[1]);
      ctx.readout([
        { k: tx`\(\oint_{\partial Q}\omega\)`, v: fmt(sq.total, 6), tone: 'key' },
        { k: T(tx`\(\iint_Q d\omega=k\,h^2\)`, tx`\(\iint_Q d\omega=k\,h^2\)`), v: fmt(k * h * h, 6), tone: 'key' },
        { k: T(tx`\(\partial_y\partial_xf,\ \partial_x\partial_yf\) at the center`, tx`中心での \(\partial_y\partial_xf,\ \partial_x\partial_yf\)`), v: `${fmt(m1, 4)}, ${fmt(m2, 4)}` },
        { k: tx`\(d\omega\)`, v: tx`\(${nm(dOmega(fi, k, c[0], c[1]), 4)}\,dx\wedge dy\)` },
      ], Math.abs(k) < 1e-9 ? T(tx`\(\omega=df\) is exact, so \(d\omega=d(df)=(\partial_x\partial_yf-\partial_y\partial_xf)\,dx\wedge dy=0\): equal mixed partials make the circulation vanish around every square.`, tx`\(\omega=df\) は完全形式なので \(d\omega=d(df)=(\partial_x\partial_yf-\partial_y\partial_xf)\,dx\wedge dy=0\) です。混合偏導関数が等しいので、どの正方形のまわりでも循環は 0 になります。`) : T(tx`The extra part \(\tfrac k2(x\,dy-y\,dx)\) has \(d\omega=k\,dx\wedge dy\), so the circulation is \(k\) times the area \(h^2\), wherever the square sits.`, tx`追加した部分 \(\tfrac k2(x\,dy-y\,dx)\) は \(d\omega=k\,dx\wedge dy\) なので、正方形がどこにあっても循環は面積 \(h^2\) の \(k\) 倍です。`));
    },
  };

  /* ---------- 5. closed against exact: the winding form ---------- */
  D['df-winding'] = {
    render(ctx, v) {
      const st = ctx.state, pr = Math.round(v.loop ?? 0), al = (v.cut ?? 230) * PI / 180, lam = v.lam ?? 0;
      if (st.preset !== pr || !st.ctrl) { st.preset = pr; st.ctrl = PRESETS[pr].map((p) => p.slice()); }
      const pts = loopPts(st.ctrl), dmin = Math.min(...pts.map((p) => Math.hypot(p[0], p[1]))), sing = dmin < 0.03;
      const I = sing ? NaN : windInt(pts), w = Math.round(I / TAU), cr = sing ? [] : cutCrossings(pts, al);
      let ex = 0; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; ex += lam * (((a[1] + b[1]) / 2) * (b[0] - a[0]) + ((a[0] + b[0]) / 2) * (b[1] - a[1])); }
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Color is the angle \(\theta\), taking values in \([\alpha,\alpha+2\pi)\): a genuine function once the plane is cut along the dashed ray. Drag the six points to reshape the loop.`, tx`色は角度 \(\theta\) で、値は \([\alpha,\alpha+2\pi)\) にあります。破線の半直線に沿って平面を切れば、本物の関数になります。6つの点をドラッグして輪の形を変えられます。`));
      const f = fig(c1, { x: [-2, 2], y: [-2, 2], equal: true, maxH: 400, grid: false });
      f.raster((x, y) => 0.08 + 0.84 * (branch(x, y, al) - al) / TAU, { cmap: 'seq', res: 3 });
      f.line([[0, 0], [3 * Math.cos(al), 3 * Math.sin(al)]], { c: 'ink', w: 2, dash: '6 4' });
      f.text(1.55 * Math.cos(al), 1.55 * Math.sin(al), T('cut', '切れ目'), { small: true, dy: -7, layer: 'main' });
      f.line(pts, { c: 'c4', w: 3 });
      for (let k = 0; k < 6; k++) { const i = Math.floor((k + 0.5) * (pts.length - 1) / 6), a = pts[i], b = pts[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; f.arrow([a[0] - (b[0] - a[0]) / l * 0.1, a[1] - (b[1] - a[1]) / l * 0.1], [a[0] + (b[0] - a[0]) / l * 0.12, a[1] + (b[1] - a[1]) / l * 0.12], { c: 'c4', w: 2.6 }); }
      cr.forEach((q) => { f.dot(q.p[0], q.p[1], { c: q.s > 0 ? 'c2' : 'c1', r: 6, layer: 'main' }); f.text(q.p[0], q.p[1], q.s > 0 ? '+' : '−', { dx: 10, dy: -6, c: q.s > 0 ? 'c2' : 'c1', layer: 'main' }); });
      f.circle(0, 0, 0.07, { c: 'ink', w: 1.6, fill: 'plate', fo: 1 });
      st.ctrl.forEach((p, j) => f.handle(p[0], p[1], { c: 'hl', r: 6.5, label: T(`Control point ${j + 1}`, `制御点 ${j + 1}`), bounds: [-1.9, 1.9, -1.9, 1.9], onDrag: (x, y) => { st.ctrl[j] = [x, y]; ctx.redraw(); } }));
      // right: the running integral of d theta against the branch value of theta along the loop
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Along the loop: the running integral \(\theta_0+\int d\theta\) (violet) and the branch value \(\theta(\gamma(s))\) (teal). They agree until the loop crosses the cut, where the branch jumps by \(2\pi\).`, tx`輪に沿って：積み上がる積分 \(\theta_0+\int d\theta\)（紫）と枝の値 \(\theta(\gamma(s))\)（青緑）。輪が切れ目を横切るまでは一致し、横切ると枝の値が \(2\pi\) 跳びます。`));
      const N = pts.length - 1, th0 = branch(pts[0][0], pts[0][1], al), run = [[0, th0]], bv = [];
      let acc = th0;
      for (let i = 1; i <= N; i++) { acc += wrapPi(Math.atan2(pts[i][1], pts[i][0]) - Math.atan2(pts[i - 1][1], pts[i - 1][0])); run.push([i / N, acc]); }
      // the branch as separate pieces between jumps
      let piece = [[0, th0]];
      for (let i = 1; i <= N; i++) { const b = branch(pts[i][0], pts[i][1], al); if (Math.abs(b - piece[piece.length - 1][1]) > PI) { bv.push(piece); piece = []; } piece.push([i / N, b]); }
      bv.push(piece);
      const ys = sing ? [al, al + TAU] : run.map((p) => p[1]).concat([al, al + TAU]), lo = Math.min(...ys) - 0.5, hi = Math.max(...ys) + 0.5;
      const tk = []; for (let m = Math.ceil(lo / PI); m <= Math.floor(hi / PI); m++) tk.push([m * PI, m === 0 ? '0' : `${m === 1 ? '' : m === -1 ? '−' : String(m).replace('-', '−')}π`]);
      const g = fig(c2, { x: [0, 1], y: [lo, hi], aspect: 0.85, maxH: 400, xlabel: T(tx`position along the loop \(s\)`, tx`輪に沿った位置 \(s\)`), ticksY: tk });
      g.area([[0, al], [1, al]], { base: al + TAU, c: 'c3', fo: 0.08 });
      if (!sing) { bv.forEach((pc) => g.line(pc, { c: 'c3', w: 3.2 })); g.line(run, { c: 'c4', w: 2.2, dash: '7 4' }); g.seg([1, run[N][1]], [1, th0], { c: 'hl', w: 3 }); g.text(1, (run[N][1] + th0) / 2, tx`\(\oint d\theta\)`, { anchor: 'end', dx: -8, dy: 4, small: true }); }
      L.legend(ctx.host, [{ c: 'c4', dash: true, label: T(tx`running integral \(\theta_0+\int_0^s d\theta\)`, tx`積み上がる積分 \(\theta_0+\int_0^s d\theta\)`) }, { c: 'c3', label: T(tx`branch \(\theta\in[\alpha,\alpha+2\pi)\)`, tx`枝 \(\theta\in[\alpha,\alpha+2\pi)\)`) }, { kind: 'dot', c: 'c2', label: T('counterclockwise crossing of the cut', '切れ目を反時計回りに横切る') }, { kind: 'dot', c: 'c1', label: T('clockwise crossing', '時計回りに横切る') }]);
      const net = cr.reduce((s, q) => s + q.s, 0);
      ctx.readout([
        { k: tx`\(\oint d\theta\)`, v: sing ? T('undefined', '定義されない') : tx`\(${nm(I, 4)}=${w}\times2\pi\)`, tone: sing ? 'warn' : 'key' },
        { k: T('winding number', '回転数'), v: sing ? '–' : tx`\(${w}\)`, tone: 'key' },
        { k: T('signed crossings of the cut', '切れ目を横切る符号付き回数'), v: sing ? '–' : `${cr.length ? cr.map((q) => (q.s > 0 ? '+1' : '−1')).join(' ') : '0'} = ${String(net).replace('-', '−')}` },
        { k: T(tx`\(\oint\big(d\theta+\lambda\,d(xy)\big)\), \(\lambda=${nm(lam, 1)}\)`, tx`\(\oint\big(d\theta+\lambda\,d(xy)\big)\)、\(\lambda=${nm(lam, 1)}\)`), v: sing ? '–' : fmt(I + ex, 4) },
      ], sing ? T(tx`The loop runs through the origin, where \(d\theta\) is not defined.`, tx`輪が \(d\theta\) の定義されない原点を通っています。`) : T(tx`\(d\theta\) is closed, and on the cut plane it is the differential of the branch \(\theta\); so the integral only changes where the loop crosses the cut, by \(2\pi\) each time. Adding an exact form \(\lambda\,d(xy)\) changes nothing: the de Rham class of a closed form on the punctured plane is the single number \(\frac1{2\pi}\oint\omega\).`, tx`\(d\theta\) は閉形式で、切った平面上では枝 \(\theta\) の微分です。したがって積分が変わるのは輪が切れ目を横切るところだけで、そのたびに \(2\pi\) です。完全形式 \(\lambda\,d(xy)\) を加えても何も変わりません。穴のあいた平面上の閉形式のド・ラームのコホモロジー類は、ただ1つの数 \(\frac1{2\pi}\oint\omega\) で決まります。`));
    },
  };

  /* ---------- 6. the general Stokes theorem in space (3D) ---------- */
  D['df-stokes-3d'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1);
        st.v3 = L.h('div', '', st.c1);
        st.leg = L.h('div', '', st.frame);
      }
      const side = (vv) => {
        const fi = Math.round(vv.field3 ?? 0), R = vv.R, h = vv.h, Fl = domeFlux(fi, R, h), F0 = domeFlux(fi, R, 0), Vh = capVolume(R, h), cA = circA(R);
        L.setText(st.cap1, st.flat
          ? T(tx`Side view of the cap \(S_h\) over the disk \(S_0\), with the field \(\mathbf F\). Drag the top of the cap.`, tx`円板 \(S_0\) 上の球冠状の曲面 \(S_h\) と場 \(\mathbf F\) の側面図。曲面の頂点をドラッグできます。`)
          : T(tx`The loop \(C\) bounds the flat disk \(S_0\) and the curved cap \(S_h\), colored by the flux density \(\mathbf F\cdot\mathbf n\). Drag the gold top to raise or lower the cap, the violet point to change the loop; drag elsewhere to turn the view.`, tx`輪 \(C\) は平らな円板 \(S_0\) と曲がった曲面 \(S_h\) の縁です。曲面は流束密度 \(\mathbf F\cdot\mathbf n\) で色分けしています。金色の頂点をドラッグすると曲面が上下し、紫の点で輪が変わります。それ以外をドラッグすると視点が回ります。`));
        st.c2.replaceChildren(); st.leg.replaceChildren();
        L.setText(L.h('p', 'lab-cap', st.c2), T(tx`Flux through \(S_h\) against the height \(h\), for both fields and this loop.`, tx`この輪について、2つの場の \(S_h\) を通る流束を高さ \(h\) に対して示します。`));
        const hs = L.seq(26, (i) => -1 + 2.5 * i / 25), A0 = PI * R * R;
        const ys = [A0, A0 * (1 - 1), A0 * (1 + 1.5)], lo = Math.min(0, ...ys) - 0.3, hi = Math.max(...ys) + 0.4;
        const g = fig(st.c2, { x: [-1, 1.5], y: [lo, hi], aspect: 0.85, maxH: 400, xlabel: T(tx`cap height \(h\)`, tx`曲面の高さ \(h\)`), ylabel: T('flux', '流束') });
        g.line(hs.map((x) => [x, A0]), { c: 'c4', w: 2.6 });
        g.line(hs.map((x) => [x, A0 * (1 + x)]), { c: 'c2', w: 2.2, dash: '7 4' });
        g.vline(h, { c: 'hl', w: 1.2 });
        g.dot(h, Fl, { c: 'hl', r: 7 });
        g.seg([h, A0], [h, A0 * (1 + h)], { c: fi ? 'c2' : 'muted', w: fi ? 3 : 1, dash: fi ? false : '2 3' });
        if (fi) g.text(h, A0 * (1 + h / 2), tx`\(\iiint_V\nabla\cdot\mathbf F\,dV\)`, { anchor: h > 0.6 ? 'end' : 'start', dx: h > 0.6 ? -8 : 8, dy: 4, small: true });
        g.text(-1, A0, tx`\(\oint_C\mathbf A\cdot d\mathbf r=\pi R^2\)`, { anchor: 'start', dx: 6, dy: -8, small: true, c: 'c4' });
        L.legend(st.leg, [{ c: 'c4', label: T(tx`\(\mathbf F=\nabla\times\mathbf A\): flux \(=\oint_C\mathbf A\cdot d\mathbf r\) for every cap`, tx`\(\mathbf F=\nabla\times\mathbf A\)：どの曲面でも流束 \(=\oint_C\mathbf A\cdot d\mathbf r\)`) }, { c: 'c2', dash: true, label: T(tx`\(\nabla\cdot\mathbf F=2\): flux grows with the volume \(V\) under the cap`, tx`\(\nabla\cdot\mathbf F=2\)：流束は曲面の下の体積 \(V\) とともに増えます`) }, { kind: 'fill', c: 'pos', label: tx`\(\mathbf F\cdot\mathbf n>0\)` }, { kind: 'fill', c: 'neg', label: tx`\(\mathbf F\cdot\mathbf n<0\)` }]);
        ctx.readout([
          { k: T(tx`flux through \(S_h\), computed on the cap`, tx`曲面上で計算した \(S_h\) を通る流束`), v: fmt(Fl, 5), tone: 'key' },
          { k: T(tx`flux through the disk \(S_0\)`, tx`円板 \(S_0\) を通る流束`), v: fmt(F0, 5) },
          { k: T(tx`\(\iiint_V\nabla\cdot\mathbf F\,dV\), signed volume \(\pi R^2h/2=${nm(Vh, 3)}\)`, tx`\(\iiint_V\nabla\cdot\mathbf F\,dV\)（符号付き体積 \(\pi R^2h/2=${nm(Vh, 3)}\)）`), v: fmt(divF3[fi] * Vh, 5) },
          { k: tx`\(\oint_C\mathbf A\cdot d\mathbf r\)`, v: fmt(cA, 5) },
          { k: T('difference: cap minus disk minus volume term', '差：曲面 − 円板 − 体積項'), v: fmt(Fl - F0 - divF3[fi] * Vh, 2), tone: 'good' },
        ], fi === 0 ? T(tx`\(\mathbf F=(-\tfrac x2,-\tfrac y2,1+z)\) is \(\nabla\times\mathbf A\) for \(\mathbf A=\tfrac{1+z}2(-y,x,0)\). As a 2-form it is \(d\eta\), so its flux through any surface with boundary \(C\) is \(\oint_C\eta\): the cap can be pushed anywhere.`, tx`\(\mathbf F=(-\tfrac x2,-\tfrac y2,1+z)\) は \(\mathbf A=\tfrac{1+z}2(-y,x,0)\) に対する \(\nabla\times\mathbf A\) です。2形式としては \(d\eta\) なので、縁が \(C\) のどの曲面を通る流束も \(\oint_C\eta\) に等しく、曲面をどこへ押しても変わりません。`) : T(tx`\(\mathbf F=(\tfrac x2,\tfrac y2,1+z)\) has \(\nabla\cdot\mathbf F=2\), so \(d\beta\ne0\). The cap and the disk bound the region \(V\) between them, and Stokes for the 3-form says their fluxes differ by \(\iiint_V d\beta=2\,\mathrm{vol}(V)\).`, tx`\(\mathbf F=(\tfrac x2,\tfrac y2,1+z)\) は \(\nabla\cdot\mathbf F=2\) なので \(d\beta\ne0\) です。曲面と円板はその間の領域 \(V\) の境界になり、3形式についてのストークスの定理から、2つの流束の差は \(\iiint_V d\beta=2\,\mathrm{vol}(V)\) です。`));
      };
      const fluxCol = (S, fi, R, h) => (rho, t) => { const c = Math.cos(t), s = Math.sin(t), z = h * (1 - rho * rho / (R * R)), N = [2 * h * rho * c / (R * R), 2 * h * rho * s / (R * R), 1], m = Math.hypot(...N), F = FIELD3[fi](rho * c, rho * s, z); return S.cmap.div(0.6 * (F[0] * N[0] + F[1] * N[1] + F[2] * N[2]) / m); };
      L.view3d(ctx, v, {
        host: st.v3, aspect: ctx.host.clientWidth && ctx.host.clientWidth < 520 ? 1.05 : 0.8, maxH: 470, camera: [3.3, -4.1, 2.6], target: [0, 0, 0.25], fov: 36,
        init(S) {
          st.flat = false;
          S.floor({ size: 4, n: 8, z: -1.05 });
          st.disk = S.surface(() => [0, 0, 0], { u: [0, 1], v: [0, TAU], nu: 12, nv: 60, c: 'c1', opacity: 0.28, rough: 0.6, coat: 0 });
          st.cap = S.surface(() => [0, 0, 0], { u: [0, 1], v: [0, TAU], nu: 40, nv: 80, opacity: 0.82, rough: 0.35, coat: 0.5, wire: true, wireEvery: 8, wireOpacity: 0.3 });
          st.loop = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'c4', r: 0.03, closed: true, glow: 0.15 });
          st.dirs = L.seq(4, () => S.arrow([0, 0, 0], [0.1, 0, 0], { c: 'c4', r: 0.022 }));
          const G = [-1.5, -0.5, 0.5, 1.5], Z = [-0.8, 0.9];
          st.fArrows = []; G.forEach((x) => G.forEach((y) => Z.forEach((z) => st.fArrows.push({ p: [x, y, z], a: S.arrow([x, y, z], [0, 0, 0.1], { c: 'ink', r: 0.012, opacity: 0.7 }) }))));
          st.nrm = S.arrow([0, 0, 0], [0, 0, 0.4], { c: 'hl', r: 0.02 });
          st.hTop = S.handle([0, 0, 0], { c: 'hl', r: 0.08, plane: [[1, 0, 0], [0, 0, 0]], onDrag: (q) => { const hh = L.clamp(Math.round(q.z * 20) / 20, -1, 1.5); ctx.set('h', hh); return [0, 0, hh]; } });
          st.hR = S.handle([0, 0, 0], { c: 'c4', r: 0.07, plane: [[0, 0, 1], [0, 0, 0]], onDrag: (q) => { const rr = L.clamp(Math.round(Math.hypot(q.x, q.y) * 20) / 20, 0.5, 1.5); ctx.set('R', rr); return [rr * Math.cos(-0.6), rr * Math.sin(-0.6), 0]; } });
          st.lC = S.label(tx`\(C\)`, [0, 0, 0], {}); st.lS = S.label(tx`\(S_h\)`, [0, 0, 0], { small: true }); st.l0 = S.label(tx`\(S_0\)`, [0, 0, 0], { small: true, c: 'muted' });
        },
        update(S, vv) {
          const fi = Math.round(vv.field3 ?? 0), R = vv.R, h = vv.h;
          st.disk.update((s, t) => [R * s * Math.cos(t), R * s * Math.sin(t), -0.004]);
          st.cap.update((s, t) => domePt(R, h)(R * s, t), (s, t) => fluxCol(S, fi, R, h)(R * s, t));
          st.loop.update(L.seq(120, (i) => { const t = TAU * i / 120; return [R * Math.cos(t), R * Math.sin(t), 0]; }));
          st.dirs.forEach((a, k) => { const t = TAU * (k + 0.15) / 4, p = [R * Math.cos(t), R * Math.sin(t), 0], d = [-Math.sin(t), Math.cos(t)]; a.set([p[0] - d[0] * 0.1, p[1] - d[1] * 0.1, 0], [d[0] * 0.24, d[1] * 0.24, 0]); });
          st.fArrows.forEach(({ p, a }) => { const F = FIELD3[fi](...p), m = Math.hypot(...F), sc = Math.min(0.42, 0.2 * m) / (m || 1); a.set([p[0] - F[0] * sc / 2, p[1] - F[1] * sc / 2, p[2] - F[2] * sc / 2], [F[0] * sc, F[1] * sc, F[2] * sc]); });
          st.nrm.set([0, 0, h], [0, 0, 0.4]);
          st.hTop.at([0, 0, h]); st.hR.at([R * Math.cos(-0.6), R * Math.sin(-0.6), 0]);
          st.lC.set([R * Math.cos(-2.2) * 1.08, R * Math.sin(-2.2) * 1.08, 0.04]);
          const sp = domePt(R, h)(0.72 * R, 0.35); st.lS.set([sp[0] + 0.05, sp[1], sp[2] + 0.08]);
          st.l0.set([0.5 * R * Math.cos(-1.4), 0.5 * R * Math.sin(-1.4), -0.05]);
          S.invalidate();
          side(vv);
        },
        fallback(cx, vv) {
          st.flat = true;
          st.v3.replaceChildren();
          const fi = Math.round(vv.field3 ?? 0), R = vv.R, h = vv.h;
          const f = fig(st.v3, { x: [-2, 2], y: [-1.2, 1.8], equal: true, maxH: 400, grid: false, xlabel: tx`\(x\)`, ylabel: tx`\(z\)` });
          f.field((x, z) => { const F = FIELD3[fi](x, 0, z); return [F[0], F[2]]; }, { n: 13, c: 'muted' });
          f.area(L.sample(-R, R, 80, (x) => [x, h * (1 - x * x / (R * R))]), { base: 0, c: 'c2', fo: 0.15 });
          f.line(L.sample(-R, R, 80, (x) => [x, h * (1 - x * x / (R * R))]), { c: 'c2', w: 3 });
          f.seg([-R, 0], [R, 0], { c: 'c1', w: 2.4 });
          f.dot(-R, 0, { c: 'c4', r: 6 }); f.dot(R, 0, { c: 'c4', r: 6 });
          f.text(0, h, tx`\(S_h\)`, { dy: h >= 0 ? -10 : 18, layer: 'main' }); f.text(0.55 * R, 0, tx`\(S_0\)`, { dy: h >= 0 ? 16 : -8, layer: 'main' });
          f.handle(0, h, { c: 'hl', label: T('Top of the cap', '曲面の頂点'), axis: 'y', bounds: [0, 0, -1, 1.5], onDrag: (x, y) => ctx.set('h', y) });
          side(vv);
        },
      });
      if (!st.__v3 && !st.flat) side(v);
    },
  };
})();
