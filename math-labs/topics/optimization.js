'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = window.LabDefs = window.LabDefs || {}, tx = String.raw;
  const circ = (cx, cy, r, n = 120) => L.seq(n + 1, (i) => [cx + r * Math.cos(L.TAU * i / n), cy + r * Math.sin(L.TAU * i / n)]);
  const SUP = (y) => `10${y < 0 ? '⁻' : ''}${String(Math.abs(y)).split('').map((d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('')}`;
  // a polyline as tube control points: each straight segment is sampled densely so the spline stays straight
  const straight = (pts) => { const out = []; for (let i = 0; i + 1 < pts.length; i++) { const a = pts[i], b = pts[i + 1]; for (const t of [0, 0.04, 0.5, 0.96]) out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]); } if (pts.length) out.push(pts[pts.length - 1]); return out; };

  /* ---------- 1. gradient descent on f = (x^2 + kappa y^2)/2 ---------- */
  const GX = 3.2, GY = 2.2, LEVELS = [0.1, 0.4, 1, 2, 3.5, 5.5, 8, 11, 15, 20];
  const fq = (k) => (x, y) => 0.5 * (x * x + k * y * y);
  const zScale = (k) => 2.1 / fq(k)(GX, GY);
  function descentModel(k, eta, start, N = 40) {
    const [x0, y0] = start, mx = 1 - eta, my = 1 - eta * k, rho = Math.max(Math.abs(mx), Math.abs(my));
    const pts = L.seq(N + 1, (n) => [x0 * mx ** n, y0 * my ** n]);
    return { k, eta, N, mx, my, rho, pts, vals: pts.map(([x, y]) => fq(k)(x, y)) };
  }
  function descentFrame(ctx) {
    const st = ctx.state;
    if (st.frame && st.frame.isConnected) return st;
    st.anim?.stop(); st.anim = null;
    ctx.host.replaceChildren();
    st.frame = L.h('div', '', ctx.host);
    const row = L.h('div', 'lab-row is-wide', st.frame);
    st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
    st.cap1 = L.h('p', 'lab-cap', st.c1, T(tx`The graph of \(f\) in 3D with the iterates, each lifted to its height. Heights are scaled to fit. Drag the orange start point; drag elsewhere to turn the view.`, tx`3D で見た \(f\) のグラフと反復点。各点はその高さに置いています（高さは枠に収まるよう縮尺しています）。橙の始点をドラッグでき、それ以外の場所をドラッグすると回転します。`));
    st.v3 = L.h('div', '', st.c1);
    st.p2 = L.h('div', '', st.c2);
    st.row2 = L.h('div', '', st.frame);
    st.bar = L.h('div', '', st.frame);
    st.leg = L.h('div', '', st.frame);
    return st;
  }
  function contourFig(host, m, start, ctx, st) {
    const k = m.k, f2 = fq(k), [x0, y0] = start;
    L.h('p', 'lab-cap', host, T(tx`Contours of \(f\) and the gradient steps; drag the start`, tx`\(f\) の等高線と勾配ステップ。始点をドラッグできます`));
    const f = L.fig(host, { x: [-GX, GX], y: [-GY, GY], equal: true, maxH: 380 });
    f.raster((x, y) => 0.3 * (1 - Math.exp(-f2(x, y) / 3)), { cmap: 'seq' });
    LEVELS.slice(0, 7).forEach((c) => f.line(L.seq(121, (i) => [Math.sqrt(2 * c) * Math.cos(L.TAU * i / 120), Math.sqrt(2 * c / k) * Math.sin(L.TAU * i / 120)]), { c: 'c1', w: 1, op: 0.5, layer: 'under' }));
    f.arrow([x0, y0], [0, 0], { c: 'c3', w: 1.8, dash: '6 4', layer: 'under' });
    f.text(x0 / 2, y0 / 2, T('Newton', 'ニュートン'), { c: 'c3', small: true, dy: -8, dx: -6, anchor: 'end', layer: 'under' });
    f.dot(0, 0, { c: 'ink', r: 3.5 });
    f.handle(x0, y0, { c: 'c2', label: T('Starting point', '始点'), bounds: [-3, 3, -2, 2], onDrag: (x, y) => { st.start = [Math.abs(x) < 0.05 ? 0.05 : x, y]; ctx.redraw(); } });
    return f;
  }
  function logFig(host, m, flat) {
    L.h('p', 'lab-cap', host, T(tx`\(f(x_n)\) on a log scale`, tx`\(f(x_n)\)（対数目盛）`));
    const lv = m.vals.map((x) => Math.log10(Math.max(x, 1e-12)));
    const top = Math.min(8, Math.max(2, Math.ceil(Math.max(...lv)) + 1)), stp = top > 2 ? 4 : 2;
    const g = L.fig(host, { x: [0, m.N], y: [-10, top], aspect: flat ? 0.72 : 0.3, maxH: flat ? 380 : 240, xlabel: T(tx`iteration \(n\)`, tx`反復 \(n\)`), ylabel: tx`\(\log_{10}f\)`, ticksY: L.seq(Math.floor((top + 10) / stp) + 1, (i) => -10 + stp * i).map((y) => [y, SUP(y)]) });
    g.hline(-6, { c: 'muted', dash: '3 4' });
    g.text(m.N, -6, tx`\(10^{-6}\)`, { anchor: 'end', dy: -5, small: true, c: 'muted' });
    if (m.rho > 0) g.line([[0, lv[0]], [m.N, lv[0] + 2 * m.N * Math.log10(m.rho)]], { c: 'c2', w: 1.6, dash: '6 4' });
    g.line(lv.map((y, n) => [n, y]), { c: 'c1', w: 1.6, op: 0.6 });
    lv.forEach((y, n) => g.dot(n, y, { c: 'c1', r: 2.6, layer: 'main' }));
    return { g, lv };
  }
  function descent2d(ctx, v, st) {
    const m = descentModel(v.k, v.eta, st.start);
    st.m = m;
    st.anim?.stop(); st.bar.replaceChildren(); st.leg.replaceChildren(); st.p2.replaceChildren(); st.row2.replaceChildren();
    let f, G;
    if (st.flat) {
      st.c1.replaceChildren(); st.c2.replaceChildren(); st.c1.parentNode.classList.remove('is-wide');
      f = contourFig(st.c1, m, st.start, ctx, st); G = logFig(st.c2, m, true);
    } else {
      f = contourFig(st.p2, m, st.start, ctx, st); G = logFig(st.row2, m, false);
    }
    const { g, lv } = G;
    const draw = (n) => {
      f.clear('main'); f.clear('over'); g.clear('over');
      let vis = m.pts.slice(0, n + 1); const out = vis.findIndex(([x, y]) => Math.abs(x) > 8 || Math.abs(y) > 8); if (out > 0) vis = vis.slice(0, out + 1);
      f.line(vis, { c: 'hl', w: 2.2 });
      vis.forEach(([x, y], i) => f.dot(x, y, { c: 'hl', r: i === n ? 5 : 3, layer: 'main' }));
      g.dot(n, lv[n], { c: 'hl', r: 5.5 });
      st.shown = n; st.path3d?.(n);
    };
    let last = -1;
    st.anim = L.animator(st.bar, (dt, t, label) => {
      const n = Math.min(m.N, Math.floor(t / 0.22));
      if (n !== last) { last = n; draw(n); }
      L.setText(label, n < m.N ? tx`\(n=${n}\)` : '');
      return n < m.N;
    }, { autoplay: false, once: true, initialT: 1e6, playLabel: T('Play the iterations', '反復を再生') });
    L.legend(st.leg, [{ c: 'hl', label: T('gradient descent iterates', '勾配降下の反復') }, { c: 'c3', dash: true, label: T('one Newton step', 'ニュートン法の1ステップ') }, { c: 'c2', dash: true, label: T(tx`rate \(\rho^{2n}\), \(\rho=\max(|1-\eta|,|1-\eta\kappa|)\)`, tx`速さ \(\rho^{2n}\)、\(\rho=\max(|1-\eta|,|1-\eta\kappa|)\)`) }]);
    const hit = m.vals.findIndex((x) => x < 1e-6), opt = 2 / (1 + m.k);
    ctx.readout([{ k: T(tx`multipliers \(1-\eta,\ 1-\eta\kappa\)`, tx`倍率 \(1-\eta,\ 1-\eta\kappa\)`), v: `${fmt(m.mx, 3)}, ${fmt(m.my, 3)}` }, { k: tx`\(\rho\)`, v: fmt(m.rho, 3), tone: m.rho >= 1 ? 'warn' : 'key' }, { k: T(tx`stable if \(\eta<2/\kappa=\)`, tx`安定条件 \(\eta<2/\kappa=\)`), v: fmt(2 / m.k, 3) }, { k: T(tx`best fixed \(\eta=2/(1+\kappa)\)`, tx`最良の \(\eta=2/(1+\kappa)\)`), v: fmt(opt, 3) }, { k: T(tx`steps to \(f<10^{-6}\)`, tx`\(f<10^{-6}\) までの回数`), v: hit >= 0 ? String(hit) : T(`more than ${m.N}`, `${m.N} 回超`) }],
      m.rho >= 1 ? T(tx`Here \(|1-\eta\kappa|\ge1\), so the \(y\)-coordinate is not damped and the iterates fail to converge.`, tx`ここでは \(|1-\eta\kappa|\ge1\) なので \(y\) 座標が減衰せず、反復は収束しません。`) : m.my < 0 ? T(tx`\(1-\eta\kappa\) is negative, so the \(y\)-coordinate flips sign each step: the zigzag across the valley.`, tx`\(1-\eta\kappa\) が負なので \(y\) 座標が毎回符号を変え、谷を横切るジグザグになります。`) : '');
  }
  D.descent = {
    three: true,
    render(ctx, v) {
      const st = descentFrame(ctx);
      st.start ||= [2.6, 1.3];
      const lift = (k, s, x, y, d = 0) => [x, y, Math.min(fq(k)(x, y) * s, 3.2) + d];
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.68, maxH: 420, camera: [4.3, -8.1, 11.0], target: [0, 0, 0.25], fov: 30,
        init(S) {
          st.flat = false; st.k3 = null;
          st.surf = S.graph(() => 0, { x: [-GX, GX], y: [-GY, GY], nu: 128, nv: 88, rough: 0.55, coat: 0.3 });
          st.lev = S.lines([], { c: 'ink', opacity: S.dark ? 0.45 : 0.35 });
          st.newton = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'c3', r: 0.022 });
          st.path = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'hl', r: 0.03, glow: 0.25 });
          st.dots = S.points([], { c: 'hl', r: 0.05, max: 41, glow: 0.2 });
          st.cur = S.sphere([0, 0, 0], 0.085, { c: 'hl', glow: 0.35 });
          S.sphere([0, 0, 0.02], 0.06, { c: 'ink' });
          S.label(T('minimum', '最小点'), [0, 0, 0.05], { small: true, dy: 22, align: 'end', dx: -4 });
          st.nLab = S.label(T('Newton', 'ニュートン'), [0, 0, 0], { small: true, c: 'c3', align: 'end' });
          st.h = S.handle([0, 0, 0], { c: 'c2', r: 0.13, plane: [[0, 0, 1], [0, 0, 0]], onDrag: (q) => { const x = L.clamp(q.x, -3, 3), y = L.clamp(q.y, -2, 2); st.start = [Math.abs(x) < 0.05 ? 0.05 : x, y]; ctx.redraw(); return lift(st.k3, st.s3, st.start[0], st.start[1], 0.05); } });
          st.path3d = (n) => {
            const m = st.m; if (!m || st.k3 !== m.k) return;
            let vis = m.pts.slice(0, n + 1); const out = vis.findIndex(([x, y]) => Math.abs(x) > GX * 1.15 || Math.abs(y) > GY * 1.15); if (out > 0) vis = vis.slice(0, out + 1);
            const P = vis.map(([x, y]) => lift(m.k, st.s3, x, y, 0.035));
            st.path.update(P.length > 1 ? straight(P) : [P[0], P[0].map((c, i) => c + (i === 2 ? 0.001 : 0))]);
            st.dots.update(P.slice(0, -1));
            st.cur.at(P[P.length - 1]);
          };
        },
        update(S, vv) {
          descent2d(ctx, vv, st);
          const k = vv.k, s = zScale(k), m = st.m;
          if (st.k3 !== k) {
            st.k3 = k; st.s3 = s;
            const zmax = fq(k)(GX, GY) * s;
            const lo = S.colour('c1').clone().lerp(S.colour('plate'), 0.35), hi = S.colour('c3').clone().lerp(S.colour('plate'), 0.1);
            st.surf.update((x, y) => fq(k)(x, y) * s, (x, y, p) => lo.clone().lerp(hi, Math.sqrt(Math.min(1, p[2] / zmax))));
            const segs = [];
            for (const c of LEVELS) {
              const a = Math.sqrt(2 * c), b = Math.sqrt(2 * c / k), z = c * s + 0.012; let prev = null;
              for (let i = 0; i <= 160; i++) { const t = L.TAU * i / 160, p = [a * Math.cos(t), b * Math.sin(t), z], inside = Math.abs(p[0]) <= GX && Math.abs(p[1]) <= GY; if (prev && inside) segs.push([prev, p]); prev = inside ? p : null; }
            }
            st.lev.update(segs);
          }
          const [x0, y0] = st.start;
          st.h.at(lift(k, s, x0, y0, 0.05));
          st.h.userData.handle.plane = [[0, 0, 1], [0, 0, lift(k, s, x0, y0)[2]]];
          st.newton.update(L.seq(41, (i) => lift(k, s, x0 * (1 - i / 40), y0 * (1 - i / 40), 0.03)));
          st.nLab.set(lift(k, s, x0 * 0.5, y0 * 0.5, 0.06));
          st.path3d(st.shown ?? m.N);
        },
        fallback(c, vv) { st.flat = true; st.path3d = null; descent2d(c, vv, st); },
      });
      if (!st.__v3 && !st.flat) descent2d(ctx, v, st);
    },
  };

  /* ---------- 2. constrained minimum of x^2 + y^2 on x + y = b ---------- */
  const CR = 3.0, CS = 0.28, CU = [Math.SQRT1_2, -Math.SQRT1_2];
  function constraintFrame(ctx) {
    const st = ctx.state;
    if (st.frame && st.frame.isConnected) return st;
    ctx.host.replaceChildren();
    st.frame = L.h('div', '', ctx.host);
    const row = L.h('div', 'lab-row is-wide', st.frame);
    st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
    st.cap1 = L.h('p', 'lab-cap', st.c1, T(tx`The bowl \(f=x^2+y^2\) cut by the vertical plane \(x+y=b\) (heights scaled). The cut is a parabola; its lowest point is the constrained minimum. Drag the blue handle to slide the plane and the orange one along the cut.`, tx`平面 \(x+y=b\) で切った鉢 \(f=x^2+y^2\)（高さは縮尺しています）。切り口は放物線で、その最低点が制約つき最小点です。青のハンドルで平面を、橙のハンドルで切り口に沿って動かせます。`));
    st.v3 = L.h('div', '', st.c1);
    st.p2 = L.h('div', '', st.c2);
    st.row2 = L.h('div', '', st.frame);
    st.leg = L.h('div', '', st.frame);
    return st;
  }
  function constraint2d(ctx, v, st) {
    const b = v.b, ineq = Math.round(v.kind ?? 0) === 1, active = !ineq || b > 0;
    const opt = active ? [b / 2, b / 2] : [0, 0], fstar = active ? b * b / 2 : 0, lam = active ? b : 0;
    const s = st.s, u = CU;
    const Qp = [b / 2 + s * u[0], b / 2 + s * u[1]], fQ = Qp[0] ** 2 + Qp[1] ** 2;
    st.p2.replaceChildren(); st.row2.replaceChildren(); st.leg.replaceChildren();
    let host1 = st.p2, host2 = st.row2;
    if (st.flat) { st.c1.replaceChildren(); st.c2.replaceChildren(); st.c1.parentNode.classList.remove('is-wide'); host1 = st.c1; host2 = st.c2; }
    L.h('p', 'lab-cap', host1, T(tx`Contours of \(x^2+y^2\) and the constraint line`, tx`\(x^2+y^2\) の等高線と制約の直線`));
    const f = L.fig(host1, { x: [-3.5, 3.5], y: [-3.5, 3.5], equal: true, maxH: 400 });
    if (ineq) f.poly([[-10, b + 10], [10, b - 10], [10, 10], [-10, 10]].map(([x, y]) => [x, Math.max(y, b - x)]), { c: 'c3', fo: 0.12, w: 0, layer: 'under' });
    [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4].forEach((r) => f.line(circ(0, 0, r), { c: 'muted', w: 1, op: 0.45, layer: 'under' }));
    f.line([[-5, b + 5], [5, b - 5]], { c: 'c1', w: 2.6 });
    const rs = Math.hypot(...opt);
    if (rs > 1e-3) f.line(circ(0, 0, rs), { c: 'hl', w: 2.4 });
    f.line(circ(0, 0, Math.sqrt(fQ)), { c: 'c2', w: 1.6, dash: '5 4' });
    if (active && Math.abs(b) > 0.2) {
      f.arrow(opt, [opt[0] + b * 0.45, opt[1] + b * 0.45], { c: 'ink', w: 2.2 });
      f.text(opt[0] + b * 0.45, opt[1] + b * 0.45, tx`\(\nabla f\)`, { dx: 12, dy: 4, anchor: 'start' });
    }
    f.dot(opt[0], opt[1], { c: 'hl', r: 6 });
    f.text(opt[0], opt[1], tx`\((${fmt(opt[0], 2)},\ ${fmt(opt[1], 2)})\)`, { dx: -10, dy: 18, anchor: 'end', small: true });
    const hb = [b / 2 - 2.1 * u[0], b / 2 - 2.1 * u[1]];
    f.handle(hb[0], hb[1], { c: 'c1', label: T('Move the constraint line', '制約の直線を動かす'), onDrag: (x, y) => ctx.set('b', x + y) });
    f.handle(Qp[0], Qp[1], { c: 'c2', label: T('Trial point on the line', '直線上の試験点'), onDrag: (x, y) => { st.s = L.clamp((x - b / 2) * u[0] + (y - b / 2) * u[1], -3, 3); ctx.redraw(); } });
    f.text(hb[0], hb[1], tx`\(x+y${ineq ? '\\ge' : '='}${fmt(b, 2)}\)`, { dx: 14, dy: -10, anchor: 'start', c: 'c1', small: true });
    L.h('p', 'lab-cap', host2, st.flat ? T(tx`The objective along the line, at signed position \(s\)`, tx`直線に沿った目的関数（位置 \(s\)）`) : T(tx`The objective along the line, at signed position \(s\): the same parabola as the cut in the 3D view`, tx`直線に沿った目的関数（位置 \(s\)）。3D 図の切り口と同じ放物線です`));
    const g = L.fig(host2, { x: [-3, 3], y: [0, 14], aspect: st.flat ? 0.9 : 0.34, maxH: st.flat ? 400 : 230, xlabel: T(tx`position along the line \(s\)`, tx`直線上の位置 \(s\)`), ylabel: tx`\(f\)` });
    g.line(L.sample(-3, 3, 200, (x) => b * b / 2 + x * x), { c: 'c1', w: 2.6 });
    g.hline(fstar, { c: 'hl', dash: '6 4', w: 1.6 });
    g.dot(0, b * b / 2, { c: active ? 'hl' : 'muted', r: 5.5 });
    g.dot(s, b * b / 2 + s * s, { c: 'c2', r: 5.5 });
    g.text(s, b * b / 2 + s * s, tx`\(f=${fmt(fQ, 2)}\)`, { dx: s > 0 ? -10 : 10, anchor: s > 0 ? 'end' : 'start', dy: -6, small: true });
    if (!active) g.text(0, fstar, T(tx`unconstrained minimum \(0\) is feasible`, tx`制約なしの最小値 \(0\) が実行可能`), { dy: -8, small: true });
    L.legend(st.leg, [{ c: 'c1', label: ineq ? T(tx`boundary \(x+y=b\)`, tx`境界 \(x+y=b\)`) : T(tx`constraint \(x+y=b\)`, tx`制約 \(x+y=b\)`) }, { c: 'hl', label: T('smallest reachable contour', '到達できる最小の等高線') }, { c: 'c2', dash: true, label: T('contour through the trial point', '試験点を通る等高線') }].concat(ineq ? [{ kind: 'fill', c: 'c3', label: T('feasible region', '実行可能領域') }] : []));
    ctx.readout([{ k: tx`\((x_*,y_*)\)`, v: `(${fmt(opt[0], 3)}, ${fmt(opt[1], 3)})` }, { k: tx`\(f_*\)`, v: fmt(fstar, 3), tone: 'key' }, { k: tx`\(\lambda_*\)`, v: fmt(lam, 3) }, { k: T(tx`trial \(f\)`, tx`試験点の \(f\)`), v: fmt(fQ, 3) }],
      !active ? T(tx`With \(x+y\ge b\) and \(b\le0\), the origin is feasible: the constraint is inactive and its multiplier is \(0\).`, tx`\(x+y\ge b\) で \(b\le0\) なら原点が実行可能です。制約は効いておらず、乗数は \(0\) です。`) : T(tx`At the optimum the gold contour just touches the line, so \(\nabla f=\lambda\nabla(x+y)\) is perpendicular to it. In 3D, the gold ring is that contour lifted to the height \(f_*\).`, tx`最適点では金色の等高線が直線にちょうど接するので、\(\nabla f=\lambda\nabla(x+y)\) は直線に垂直です。3D では、金色の輪はその等高線を高さ \(f_*\) まで持ち上げたものです。`));
    return { opt, fstar, fQ, Qp, active, ineq };
  }
  D.constraint = {
    three: true,
    render(ctx, v) {
      const st = constraintFrame(ctx);
      st.s ??= 1.3;
      const Z = (x, y) => CS * (x * x + y * y);
      const ring = (r, z, n = 120) => L.seq(n + 1, (i) => [r * Math.cos(L.TAU * i / n), r * Math.sin(L.TAU * i / n), z]);
      const TOP = CS * CR * CR + 0.15;
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.72, maxH: 430, camera: [-6.0, -8.6, 9.4], target: [0.2, 0.2, 1.0], fov: 29,
        init(S) {
          st.flat = false; st.key3 = null;
          st.bowl = S.surface((a, r) => [r * Math.cos(a), r * Math.sin(a), CS * r * r], { u: [0, L.TAU], v: [0, CR], nu: 120, nv: 48, rough: 0.5, coat: 0.3, wire: true, wireEvery: 10, wireEveryV: 8 });
          st.plane = S.surface(() => [0, 0, 0], { u: [-1, 1], v: [0, 1], nu: 64, nv: 2, c: 'c1', opacity: 0.3, rough: 0.9, coat: 0 });
          st.plane.userData.noOcclude = true;
          st.edge = S.lines([], { c: 'c1', opacity: 0.55 });
          st.cut = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'c1', r: 0.042 });
          st.ringH = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'hl', r: 0.034, closed: true, glow: 0.2 });
          st.ringQ = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'c2', r: 0.02, closed: true });
          st.opt = S.sphere([0, 0, 0], 0.12, { c: 'hl', glow: 0.3 });
          st.drop = S.lines([], { c: 'hl', opacity: 0.8 });
          st.hq = S.handle([0, 0, 0], { c: 'c2', r: 0.12, plane: [[Math.SQRT1_2, Math.SQRT1_2, 0], [0, 0, 0]], onDrag: (q) => { const bb = st.b3; st.s = L.clamp((q.x - bb / 2) * CU[0] + (q.y - bb / 2) * CU[1], -3, 3); ctx.redraw(); const x = bb / 2 + st.s * CU[0], y = bb / 2 + st.s * CU[1]; return [x, y, Z(x, y) + 0.03]; } });
          st.hb = S.handle([0, 0, TOP], { c: 'c1', r: 0.1, plane: [[0, 0, 1], [0, 0, TOP]], onDrag: (q) => { ctx.set('b', L.clamp(Math.round((q.x + q.y) * 10) / 10, -3, 3)); } });
          st.lb = S.label('', [0, 0, TOP], { small: true, c: 'c1', dy: -14 });
          st.lopt = S.label('', [0, 0, 0], { small: true, align: 'end', dx: -10 });
        },
        update(S, vv) {
          const r2 = constraint2d(ctx, vv, st), b = vv.b, ineq = r2.ineq;
          st.b3 = b;
          const key = `${b}|${ineq}`;
          if (st.key3 !== key) {
            st.key3 = key;
            const zmax = CS * CR * CR, dim = S.colour('muted'), lo = S.colour('c1').clone().lerp(S.colour('plate'), 0.35), hi = S.colour('c3').clone().lerp(S.colour('plate'), 0.1);
            st.bowl.update((a, r) => [r * Math.cos(a), r * Math.sin(a), CS * r * r], (a, r, p) => { const c = lo.clone().lerp(hi, Math.sqrt(p[2] / zmax)); return ineq && p[0] + p[1] < b ? c.clone().lerp(dim, 0.45).lerp(S.colour('plate'), 0.5) : c; });
            const base = [b / 2, b / 2], half = Math.sqrt(Math.max(0, CR * CR - b * b / 2));
            const P = (t, h) => [base[0] + t * CU[0], base[1] + t * CU[1], h];
            st.plane.update((t, h) => { const q = P(t * half, 0), z0 = Z(q[0], q[1]); return P(t * half, z0 + h * (TOP - z0)); });
            st.edge.update([[P(-half, TOP), P(half, TOP)]]);
            st.cut.update(L.seq(81, (i) => { const t = -half + 2 * half * i / 80, x = base[0] + t * CU[0], y = base[1] + t * CU[1]; return [x, y, Z(x, y) + 0.02]; }));
            const rs = Math.hypot(...r2.opt);
            st.ringH.visible = rs > 0.02; if (rs > 0.02) st.ringH.update(ring(rs, CS * rs * rs + 0.015));
            st.opt.at([r2.opt[0], r2.opt[1], CS * rs * rs + 0.03]);
            st.drop.update([[[r2.opt[0], r2.opt[1], 0], [r2.opt[0], r2.opt[1], CS * rs * rs]]]);
            const hpt = P(-half, TOP);
            st.hb.at(hpt); st.lb.set(hpt, tx`\(x+y${ineq ? '\\ge' : '='}${fmt(b, 2)}\)`);
            st.lopt.set([r2.opt[0], r2.opt[1], CS * rs * rs + 0.05], tx`\(f_*=${fmt(r2.fstar, 2)}\)`);
          }
          st.hq.userData.handle.plane = [[Math.SQRT1_2, Math.SQRT1_2, 0], [b / 2, b / 2, 0]];
          st.hq.at([r2.Qp[0], r2.Qp[1], Z(r2.Qp[0], r2.Qp[1]) + 0.03]);
          const rq = Math.sqrt(r2.fQ);
          st.ringQ.visible = rq <= CR + 0.01 && rq > 0.02; if (st.ringQ.visible) st.ringQ.update(ring(rq, CS * r2.fQ + 0.012));
          S.invalidate();
        },
        fallback(c, vv) { st.flat = true; constraint2d(c, vv, st); },
      });
      if (!st.__v3 && !st.flat) constraint2d(ctx, v, st);
    },
  };

  D.duality = {
    render(ctx, v) {
      const b = v.b, lam = v.lambda, fs = b * b / 2, gl = lam * b - lam * lam / 2, gap = fs - gl;
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Optimal value \(f_*(b)\); its slope is the multiplier`, tx`最適値 \(f_*(b)\)。その傾きが乗数です`));
      const f = L.fig(c1, { x: [-3.2, 3.2], y: [-1, 5.5], aspect: 0.85, maxH: 380, xlabel: tx`\(b\)`, ylabel: tx`\(f_*(b)\)` });
      f.line(L.sample(-3.2, 3.2, 200, (x) => x * x / 2), { c: 'c1', w: 2.6 });
      f.line([[b - 1.6, fs - 1.6 * b], [b + 1.6, fs + 1.6 * b]], { c: 'c2', w: 2, dash: '6 4' });
      f.text(b + 1.2, fs + 1.2 * b, T(tx`slope \(\lambda_*=${fmt(b, 2)}\)`, tx`傾き \(\lambda_*=${fmt(b, 2)}\)`), { anchor: b > 0 ? 'end' : 'start', dx: b > 0 ? -8 : 8, dy: b > 0 ? -4 : 16, small: true, c: 'c2' });
      f.handle(b, fs, { c: 'c1', axis: 'x', bounds: [-3, 3, -1, 5.5], label: T('Constraint value b', '制約値 b'), onDrag: (x) => ctx.set('b', x) });
      L.h('p', 'lab-cap', c2, T(tx`Dual function \(g(\lambda)\) never exceeds \(f_*\); drag \(\lambda\)`, tx`双対関数 \(g(\lambda)\) は \(f_*\) を超えません。\(\lambda\) をドラッグできます`));
      const g = L.fig(c2, { x: [-4.2, 4.2], y: [-6, 5.5], aspect: 0.85, maxH: 380, xlabel: tx`\(\lambda\)`, ylabel: tx`\(g(\lambda)\)` });
      g.line(L.sample(-4.2, 4.2, 200, (x) => x * b - x * x / 2), { c: 'c4', w: 2.6 });
      g.hline(fs, { c: 'c1', dash: '6 4', w: 1.8 });
      g.text(4.1, fs, tx`\(f_*=${fmt(fs, 3)}\)`, { anchor: 'end', dy: -7, small: true, c: 'c1' });
      g.dot(b, fs, { c: 'c1', r: 4 });
      const sl = b - lam;
      if (gap > 0.05) {
        g.seg([lam, gl], [lam, fs], { c: 'c2', w: 2.4 });
        // The tangent of g at λ rises on the side where b − λ points, so the label goes to the other side,
        // and it stays a line-height below the dashed f* line.
        const left = lam > 2.6 ? true : lam < -2.6 ? false : sl > 0;
        const rises = left ? sl < 0 : sl > 0; // near the frame edge the tangent may rise on the chosen side
        const ppu = (g.Y(0) - g.Y(1)); // pixels per unit of g
        const yl = Math.max(Math.min((gl + fs) / 2, fs - 16 / ppu), gl + 4 / ppu);
        const lbl = `${T('gap', 'ギャップ')} ${fmt(gap, 3)}`;
        if (rises) g.text(lam, gl, lbl, { dx: left ? -12 : 12, dy: 22, anchor: left ? 'end' : 'start', small: true, c: 'c2' });
        else g.text(lam, yl, lbl, { dx: left ? -10 : 10, dy: 4, anchor: left ? 'end' : 'start', small: true, c: 'c2' });
      }
      g.line([[lam - 1.2, gl - 1.2 * sl], [lam + 1.2, gl + 1.2 * sl]], { c: 'ink', w: 1.4, op: 0.7 });
      g.handle(lam, gl, { c: 'hl', axis: 'x', bounds: [-4, 4, -6, 5.5], label: T('Trial multiplier', '試す乗数'), onDrag: (x) => ctx.set('lambda', x) });
      L.legend(ctx.host, [{ c: 'c1', label: tx`\(f_*(b)=b^2/2\)` }, { c: 'c2', dash: true, label: T(tx`tangent, slope \(\lambda_*=b\)`, tx`接線、傾き \(\lambda_*=b\)`) }, { c: 'c4', label: tx`\(g(\lambda)=\lambda b-\lambda^2/2\)` }, { c: 'ink', label: T(tx`slope of \(g\): \(b-\lambda\), the constraint violation`, tx`\(g\) の傾き \(b-\lambda\)（制約の違反量）`) }]);
      ctx.readout([{ k: tx`\(g(\lambda)\)`, v: fmt(gl, 3) }, { k: tx`\(f_*\)`, v: fmt(fs, 3) }, { k: T(tx`gap \(f_*-g(\lambda)=(b-\lambda)^2/2\)`, tx`ギャップ \(f_*-g(\lambda)=(b-\lambda)^2/2\)`), v: fmt(gap, 3), tone: gap < 1e-9 ? 'good' : 'key' }, { k: T(tx`minimizer of \(\mathcal L\)`, tx`\(\mathcal L\) の最小点`), v: `(${fmt(lam / 2, 2)}, ${fmt(lam / 2, 2)})` }, { k: tx`\(b-x-y\)`, v: fmt(sl, 3) }],
        T(tx`For a trial \(\lambda\), minimizing \(\mathcal L\) gives \(x=y=\lambda/2\), which misses the constraint by \(b-\lambda\). Raising \(\lambda\) toward \(b\) closes the gap.`, tx`試す \(\lambda\) で \(\mathcal L\) を最小化すると \(x=y=\lambda/2\) となり、制約を \(b-\lambda\) だけ外します。\(\lambda\) を \(b\) に近づけるとギャップが閉じます。`));
    },
  };
  /* ---------- shared linear algebra ---------- */
  function solveLin(A, b) {
    const n = b.length, M = A.map((r, i) => [...r, b[i]]);
    for (let c = 0; c < n; c++) {
      let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      if (Math.abs(M[p][c]) < 1e-12) return null;
      [M[c], M[p]] = [M[p], M[c]];
      for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
    }
    return M.map((r, i) => r[n] / r[i]);
  }

  /* ---------- 4. KKT on a polygon: minimize (x-a)^2 + gamma (y-b)^2 subject to A_i . x <= c_i ---------- */
  const KA = [[-1, 0], [0, -1], [1, 2], [2, 1]], KC = [0, 0, 4, 4.5];
  const KNAME = [tx`x\ge0`, tx`y\ge0`, tx`x+2y\le4`, tx`2x+y\le4.5`];
  const KGAM = [1, 3, -1];
  const kktF = (a, b, gam) => (x, y) => (x - a) ** 2 + gam * (y - b) ** 2;
  function kktPoints(a, b, gam) {
    const H = [2, 2 * gam], out = [];
    const subsets = [[]]; for (let i = 0; i < 4; i++) subsets.push([i]); for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) subsets.push([i, j]);
    for (const S of subsets) {
      const m = S.length, N = 2 + m, A = L.seq(N, () => L.seq(N, () => 0)), rhs = L.seq(N, () => 0);
      A[0][0] = H[0]; A[1][1] = H[1]; rhs[0] = H[0] * a; rhs[1] = H[1] * b;
      S.forEach((i, k) => { A[0][2 + k] = KA[i][0]; A[1][2 + k] = KA[i][1]; A[2 + k][0] = KA[i][0]; A[2 + k][1] = KA[i][1]; rhs[2 + k] = KC[i]; });
      const sol = solveLin(A, rhs); if (!sol) continue;
      const x = sol[0], y = sol[1], mu = [0, 0, 0, 0]; S.forEach((i, k) => { mu[i] = sol[2 + k]; });
      const feas = KA.every((r, i) => r[0] * x + r[1] * y <= KC[i] + 1e-9), dual = mu.every((u) => u >= -1e-9);
      if (feas && dual && !out.some((q) => Math.hypot(q.x - x, q.y - y) < 1e-7)) out.push({ x, y, mu, f: kktF(a, b, gam)(x, y) });
    }
    out.sort((p, q) => p.f - q.f);
    return out;
  }
  const KPOLY = [[0, 0], [2.25, 0], [5 / 3, 7 / 6], [0, 2]];
  function levelCurves(a, b, gam, c) {
    if (gam > 0) { if (c <= 0) return []; return [L.seq(161, (i) => { const t = L.TAU * i / 160; return [a + Math.sqrt(c) * Math.cos(t), b + Math.sqrt(c / gam) * Math.sin(t)]; })]; }
    const g = -gam, T = (fn) => L.seq(121, (i) => fn(-2.6 + 5.2 * i / 120));
    if (Math.abs(c) < 1e-9) return [[[a - 6, b - 6 / Math.sqrt(g)], [a + 6, b + 6 / Math.sqrt(g)]], [[a - 6, b + 6 / Math.sqrt(g)], [a + 6, b - 6 / Math.sqrt(g)]]];
    if (c > 0) return [1, -1].map((s) => T((t) => [a + s * Math.sqrt(c) * Math.cosh(t), b + Math.sqrt(c / g) * Math.sinh(t)]));
    return [1, -1].map((s) => T((t) => [a + Math.sqrt(-c) * Math.sinh(t), b + s * Math.sqrt(-c / g) * Math.cosh(t)]));
  }
  D['opt-kkt'] = {
    render(ctx, v) {
      const a = v.ax, b = v.ay, shape = Math.round(v.shape ?? 0), gam = KGAM[shape], F = kktF(a, b, gam);
      const pts = kktPoints(a, b, gam), best = pts[0], act = [0, 1, 2, 3].filter((i) => Math.abs(KA[i][0] * best.x + KA[i][1] * best.y - KC[i]) < 1e-7);
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Level curves of \(f\) over the feasible polygon. Drag the orange center \((a,b)\) of \(f\), inside or outside the polygon.`, tx`実行可能な多角形の上の \(f\) の等高線。\(f\) の橙の中心 \((a,b)\) を、多角形の内でも外でもドラッグできます。`));
      const fg = L.fig(c1, { x: [-0.8, 3.4], y: [-0.8, 2.8], equal: true, maxH: 420, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
      const fs = pts.map((p) => p.f), span = Math.max(4, Math.abs(F(3.4, 2.8)), Math.abs(F(-0.8, -0.8)));
      fg.raster((x, y) => 0.32 * (1 - Math.exp(-Math.max(0, F(x, y) - best.f) / 2.5)), { cmap: 'seq' });
      [0.25, 0.75, 1.5, 2.5, 4, 6].forEach((d) => levelCurves(a, b, gam, best.f + d).concat(gam < 0 ? levelCurves(a, b, gam, best.f - d) : []).forEach((ln) => fg.line(ln, { c: 'muted', w: 1, op: 0.55, layer: 'under' })));
      fg.poly(KPOLY, { c: 'c3', fo: 0.16, w: 1.6, layer: 'under' });
      KPOLY.forEach((p, i) => { const q = KPOLY[(i + 1) % 4]; const ci = [1, 3, 2, 0][i]; if (act.includes(ci)) fg.seg(p, q, { c: 'c1', w: 3.4 }); });
      levelCurves(a, b, gam, best.f).forEach((ln) => fg.line(ln, { c: 'hl', w: 2.2 }));
      // the KKT balance at the optimum: -grad f = sum mu_i grad g_i, and the cone of active normals
      const gx = 2 * (best.x - a), gy = 2 * gam * (best.y - b), sc = 0.28;
      if (act.length === 2) { const [i, j] = act; fg.poly([[best.x, best.y], [best.x + 0.9 * KA[i][0] / Math.hypot(...KA[i]), best.y + 0.9 * KA[i][1] / Math.hypot(...KA[i])], [best.x + 0.9 * KA[j][0] / Math.hypot(...KA[j]), best.y + 0.9 * KA[j][1] / Math.hypot(...KA[j])]], { c: 'c1', fo: 0.18, w: 0 }); }
      act.forEach((i) => { if (best.mu[i] > 1e-6) fg.arrow([best.x, best.y], [best.x + sc * best.mu[i] * KA[i][0], best.y + sc * best.mu[i] * KA[i][1]], { c: 'c1', w: 2 }); });
      if (Math.hypot(gx, gy) > 1e-6) fg.arrow([best.x, best.y], [best.x - sc * gx, best.y - sc * gy], { c: 'c2', w: 2.4 });
      pts.slice(1).forEach((p) => fg.dot(p.x, p.y, { c: 'ink', r: 5, hollow: true }));
      fg.dot(best.x, best.y, { c: 'hl', r: 6.5 });
      fg.text(best.x, best.y, tx`\(x_*\)`, { dx: -9, dy: 16, anchor: 'end' });
      fg.handle(a, b, { c: 'c2', label: T('Center (a, b) of f', 'f の中心 (a, b)'), bounds: [-0.75, 3.35, -0.75, 2.75], onDrag: (x, y) => { ctx.set('ax', x, true); ctx.set('ay', y); } });
      // right: the multipliers and complementary slackness
      L.h('p', 'lab-cap', c2, T(tx`Multipliers \(\mu_i\ge0\) and slacks \(s_i=c_i-A_i x_*\ge0\): in every row at least one of the pair is zero.`, tx`乗数 \(\mu_i\ge0\) と余裕 \(s_i=c_i-A_i x_*\ge0\)。どの行でも少なくとも一方は \(0\) です。`));
      const mx = Math.max(1, ...best.mu, ...KA.map((r, i) => KC[i] - r[0] * best.x - r[1] * best.y));
      const bf = L.fig(c2, { x: [-mx * 1.15, mx * 1.15], y: [0, 4], aspect: 0.75, maxH: 330, grid: false, xlabel: T(tx`\(\leftarrow\) slack \(s_i\)   multiplier \(\mu_i\) \(\rightarrow\)`, tx`\(\leftarrow\) 余裕 \(s_i\)   乗数 \(\mu_i\) \(\rightarrow\)`), ticksY: KNAME.map((nm, i) => [3.5 - i, String(i + 1)]) });
      bf.vline(0, { c: 'ink', w: 1.2 });
      KA.forEach((r, i) => { const s = KC[i] - r[0] * best.x - r[1] * best.y, y = 3.5 - i; if (s > 1e-9) bf.rect(-s, y - 0.28, s, 0.56, { c: 'c3', fill: 'c3', fo: 0.7, nostroke: true }); if (best.mu[i] > 1e-9) bf.rect(0, y - 0.28, best.mu[i], 0.56, { c: 'c1', fill: 'c1', fo: 0.8, nostroke: true }); bf.text(mx * 1.12, y, tx`\(${KNAME[i]}\)`, { anchor: 'end', dy: -14, small: true, c: act.includes(i) ? 'c1' : 'muted' }); });
      L.legend(ctx.host, [{ kind: 'fill', c: 'c3', label: T('Feasible set; slack', '実行可能集合、余裕') }, { c: 'c1', label: T(tx`Active constraints and \(\mu_i\nabla g_i\)`, tx`効いている制約と \(\mu_i\nabla g_i\)`) }, { c: 'c2', label: tx`\(-\nabla f(x_*)\)` }, { c: 'hl', label: T('Level curve through the optimum', '最適点を通る等高線') }].concat(pts.length > 1 ? [{ kind: 'dot', c: 'ink', label: T('Other KKT points', '他の KKT 点') }] : []));
      ctx.readout([
        { k: tx`\(x_*\)`, v: `(${fmt(best.x, 3)}, ${fmt(best.y, 3)})`, tone: 'key' },
        { k: tx`\(f(x_*)\)`, v: fmt(best.f, 4) },
        { k: T('active', '効いている制約'), v: act.length ? act.map((i) => String(i + 1)).join(', ') : T('none', 'なし') },
        { k: tx`\(\mu\)`, v: best.mu.map((u) => fmt(Math.abs(u) < 1e-12 ? 0 : u, 3)).join(', ') },
        { k: T('KKT points', 'KKT 点の数'), v: String(pts.length), tone: pts.length > 1 ? 'warn' : 'good' },
      ], gam > 0 ? T(tx`\(f\) is convex, so the KKT conditions are sufficient as well as necessary: this one KKT point is the global minimum.`, tx`\(f\) は凸なので、KKT 条件は必要かつ十分です。このただ1つの KKT 点が大域的な最小点です。`)
        : T(tx`With \(\gamma<0\), \(f\) is a saddle and not convex. Several points satisfy the KKT conditions; only comparing them finds the global minimum.`, tx`\(\gamma<0\) では \(f\) は鞍形で凸ではありません。KKT 条件を満たす点が複数あり、比べて初めて大域的な最小点が分かります。`));
    },
  };

  /* ---------- 5. Newton's method on f = e^{x+3y-0.1} + e^{x-3y-0.1} + e^{-x-0.1} ---------- */
  const NX = [-1.6, 0.9], NY = [-0.5, 0.5], PSTAR = 2 * Math.SQRT2 * Math.exp(-0.1), XSTAR = [-Math.log(2) / 2, 0];
  const nf = (x, y) => Math.exp(x + 3 * y - 0.1) + Math.exp(x - 3 * y - 0.1) + Math.exp(-x - 0.1);
  const ngrad = (x, y) => { const e1 = Math.exp(x + 3 * y - 0.1), e2 = Math.exp(x - 3 * y - 0.1), e3 = Math.exp(-x - 0.1); return [e1 + e2 - e3, 3 * (e1 - e2)]; };
  const nhess = (x, y) => { const e1 = Math.exp(x + 3 * y - 0.1), e2 = Math.exp(x - 3 * y - 0.1), e3 = Math.exp(-x - 0.1); return [[e1 + e2 + e3, 3 * (e1 - e2)], [3 * (e1 - e2), 9 * (e1 + e2)]]; };
  const newtonStep = (x, y) => { const g = ngrad(x, y), H = nhess(x, y), det = H[0][0] * H[1][1] - H[0][1] * H[1][0]; const dx = -(H[1][1] * g[0] - H[0][1] * g[1]) / det, dy = -(-H[1][0] * g[0] + H[0][0] * g[1]) / det; return { d: [dx, dy], lam2: -(g[0] * dx + g[1] * dy), g, H }; };
  // method 0: gradient descent with backtracking; 1: damped Newton (backtracking); 2: Newton with the Hessian frozen at the start
  // (backtracking); 3: pure Newton, full steps. Backtracking uses alpha = 0.1, beta = 0.7.
  function newtonRun(x0, y0, method, N = 40) {
    const pts = [[x0, y0]], ts = [], H0 = nhess(x0, y0), d0 = H0[0][0] * H0[1][1] - H0[0][1] * H0[1][0];
    let x = x0, y = y0;
    for (let k = 0; k < N; k++) {
      const fx = nf(x, y); if (fx - PSTAR < 1e-15) break;
      const S = newtonStep(x, y); let t = 1;
      const d = method === 0 ? [-S.g[0], -S.g[1]] : method === 2 ? [-(H0[1][1] * S.g[0] - H0[0][1] * S.g[1]) / d0, -(-H0[1][0] * S.g[0] + H0[0][0] * S.g[1]) / d0] : S.d;
      const slope = S.g[0] * d[0] + S.g[1] * d[1];
      if (method !== 3) for (let i = 0; i < 80 && nf(x + t * d[0], y + t * d[1]) > fx + 0.1 * t * slope; i++) t *= 0.7;
      x += t * d[0]; y += t * d[1]; ts.push(t); pts.push([x, y]);
      if (!Number.isFinite(x) || Math.abs(x) > 50) break;
    }
    return { pts, ts, err: pts.map(([p, q]) => nf(p, q) - PSTAR) };
  }
  const NMC = ['c1', 'c4', 'c2'];
  function newtonPanels(ctx, v, st) {
    const method = Math.round(v.method ?? 1), runs = [0, 1, 2].map((m) => newtonRun(v.sx, v.sy, m)), run = runs[method];
    const k = Math.min(Math.round(v.step), run.pts.length - 1), [xk, yk] = run.pts[k], S = newtonStep(xk, yk);
    st.run = run; st.k = k; st.S = S; st.method = method;
    let h1 = st.p2, h2 = st.row2;
    h1.replaceChildren(); h2.replaceChildren(); st.leg.replaceChildren();
    if (st.flat) { st.c1.replaceChildren(); st.c2.replaceChildren(); st.c1.parentNode.classList.remove('is-wide'); h1 = st.c1; h2 = st.c2; }
    L.h('p', 'lab-cap', h1, T(tx`Contours of \(f\), the iterates and the Newton step from \(x_k\). Drag the orange start.`, tx`\(f\) の等高線、反復点、\(x_k\) からのニュートンステップ。橙の始点をドラッグできます。`));
    const f = L.fig(h1, { x: NX, y: NY, equal: true, maxH: 300, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
    f.raster((x, y) => Math.min(1, Math.log(nf(x, y) / PSTAR) / 1.6), { cmap: 'seq' });
    [2.7, 3, 3.5, 4.2, 5.2, 6.5, 8.5].forEach((lv) => {
      const segs = []; const nx = 64, ny = 28;
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
        const x0 = NX[0] + (NX[1] - NX[0]) * i / nx, x1 = NX[0] + (NX[1] - NX[0]) * (i + 1) / nx, y0 = NY[0] + (NY[1] - NY[0]) * j / ny, y1 = NY[0] + (NY[1] - NY[0]) * (j + 1) / ny;
        const c = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], vv = c.map(([p, q]) => nf(p, q) - lv), cut = [];
        for (let e = 0; e < 4; e++) { const a = vv[e], b = vv[(e + 1) % 4]; if ((a < 0) !== (b < 0)) { const t = a / (a - b), P = c[e], Q = c[(e + 1) % 4]; cut.push([P[0] + t * (Q[0] - P[0]), P[1] + t * (Q[1] - P[1])]); } }
        if (cut.length >= 2) segs.push(cut.slice(0, 2));
      }
      segs.forEach((sg) => f.seg(sg[0], sg[1], { c: 'muted', w: 0.9, op: 0.6, layer: 'under' }));
    });
    const vis = run.pts.filter(([p, q]) => p > NX[0] - 0.3 && p < NX[1] + 0.3 && Math.abs(q) < 0.8);
    f.line(vis, { c: NMC[method], w: 2 });
    vis.forEach(([p, q], i) => f.dot(p, q, { c: NMC[method], r: i === k ? 0 : 3, layer: 'main' }));
    f.arrow([xk, yk], [xk + S.d[0], yk + S.d[1]], { c: 'c2', w: 2, dash: '5 3' });
    f.dot(xk, yk, { c: 'hl', r: 6 });
    f.dot(XSTAR[0], XSTAR[1], { c: 'ink', r: 3.5 });
    f.handle(v.sx, v.sy, { c: 'c2', label: T('Starting point', '始点'), bounds: [-1.5, 0.8, -0.45, 0.45], onDrag: (x, y) => { ctx.set('sx', x, true); ctx.set('sy', y); } });
    L.h('p', 'lab-cap', h2, T(tx`Error \(f(x_k)-p^*\) on a log scale for the three methods. Newton's error roughly squares each step, doubling the correct digits.`, tx`3つの方法の誤差 \(f(x_k)-p^*\)（対数目盛）。ニュートン法の誤差は毎回ほぼ2乗になり、正しい桁数が倍になります。`));
    const g = L.fig(h2, { x: [0, 20], y: [-16, 2.5], aspect: st.flat ? 0.75 : 0.32, maxH: st.flat ? 300 : 230, xlabel: T(tx`iteration \(k\)`, tx`反復 \(k\)`), ylabel: tx`\(\log_{10}(f-p^*)\)` });
    runs.forEach((R, m) => { const pts = R.err.map((e, i) => [i, Math.log10(Math.max(e, 1e-16))]).filter(([i]) => i <= 20); g.line(pts, { c: NMC[m], w: m === method ? 2.6 : 1.4, op: m === method ? 1 : 0.6 }); pts.forEach(([i, y]) => g.dot(i, y, { c: NMC[m], r: m === method ? 3 : 2, layer: 'main' })); });
    g.dot(k, Math.log10(Math.max(run.err[k], 1e-16)), { c: 'hl', r: 6 });
    L.legend(st.leg, [{ c: 'c1', label: T('Gradient descent, backtracking', '勾配降下法（バックトラック）') }, { c: 'c4', label: T('Newton with backtracking', 'バックトラック付きニュートン法') }, { c: 'c2', label: T('Newton with the Hessian frozen at the start', '始点でヘッセ行列を固定したニュートン法') }].concat(st.flat ? [] : [{ kind: 'fill', c: 'c2', label: T(tx`Quadratic model at \(x_k\)`, tx`\(x_k\) での2次モデル`) }]));
    const hit = (R) => { const i = R.err.findIndex((e) => e < 1e-12); return i >= 0 ? String(i) : '> 40'; };
    ctx.readout([
      { k: tx`\(k,\ x_k\)`, v: `${k}, (${fmt(xk, 4)}, ${fmt(yk, 4)})` },
      { k: tx`\(f(x_k)-p^*\)`, v: fmt(run.err[k], 3), tone: 'key' },
      { k: T(tx`Newton decrement \(\lambda^2/2\)`, tx`ニュートン減少量 \(\lambda^2/2\)`), v: fmt(S.lam2 / 2, 3) },
      { k: T(tx`steps to \(10^{-12}\): gradient, Newton, frozen`, tx`\(10^{-12}\) までの回数：勾配、ニュートン、固定`), v: runs.map(hit).join(', ') },
    ], T(tx`Near the minimum the Newton decrement \(\lambda^2/2\) estimates \(f-p^*\), and each Newton step roughly squares the error: \(\|x_{k+1}-x^*\|\le\frac{L}{2m}\|x_k-x^*\|^2\).`, tx`最小点の近くではニュートン減少量 \(\lambda^2/2\) が \(f-p^*\) を見積もり、ニュートンステップのたびに誤差はほぼ2乗になります：\(\|x_{k+1}-x^*\|\le\frac{L}{2m}\|x_k-x^*\|^2\)。`));
    return { xk, yk, S, run };
  }
  const NZ = 0.24;
  D['opt-newton'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        L.h('p', 'lab-cap', st.c1, T(tx`The graph of \(f\) (heights \(0.24(f-p^*)\)) with the quadratic model at \(x_k\) in orange. Its lowest point is the Newton step; drag to turn the view.`, tx`\(f\) のグラフ（高さ \(0.24(f-p^*)\)）と、橙で示す \(x_k\) での2次モデル。その最低点がニュートンステップです。ドラッグで回転します。`));
        st.v3 = L.h('div', '', st.c1);
        st.p2 = L.h('div', '', st.c2);
        st.row2 = L.h('div', '', st.frame);
        st.leg = L.h('div', '', st.frame);
      }
      const Z = (x, y) => NZ * (nf(x, y) - PSTAR);
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.66, maxH: 400, camera: [1.7, -4.7, 2.7], target: [-0.3, 0, 0.3], fov: 34,
        init(S) {
          st.flat = false;
          const lo = S.colour('c1').clone().lerp(S.colour('plate'), 0.35), hi = S.colour('c3').clone().lerp(S.colour('plate'), 0.1);
          S.graph((x, y) => Z(x, y), { x: NX, y: NY, nu: 120, nv: 60, rough: 0.55, coat: 0.3, colour: (x, y, p) => lo.clone().lerp(hi, Math.min(1, Math.sqrt(p[2] / 2.6))) });
          st.model = S.surface(() => [0, 0, 0], { u: [-1, 1], v: [-1, 1], nu: 40, nv: 40, c: 'c2', opacity: 0.45, rough: 0.6, coat: 0 });
          st.model.userData.noOcclude = true;
          st.paths = NMC.map((c) => S.tube([[0, 0, 0], [0, 0, 0.01]], { c, r: 0.012 }));
          st.dots = NMC.map((c) => S.points([], { c, r: 0.025, max: 41 }));
          st.cur = S.sphere([0, 0, 0], 0.045, { c: 'hl', glow: 0.3 });
          st.np = S.sphere([0, 0, 0], 0.04, { c: 'c2' });
          st.drop = S.lines([], { c: 'c2', opacity: 0.8 });
          S.sphere([XSTAR[0], 0, 0.01], 0.03, { c: 'ink' });
          st.lab = S.label(T('Newton step', 'ニュートンステップ'), [0, 0, 0], { small: true, c: 'c2', align: 'end' });
        },
        update(S, vv) {
          const r = newtonPanels(ctx, vv, st), { xk, yk } = r, Sx = r.S, H = Sx.H, g = Sx.g, fk = nf(xk, yk);
          const wx = 0.55, wy = 0.3, cx = (u) => L.clamp(xk + wx * u, NX[0], NX[1]), cy = (w) => L.clamp(yk + wy * w, NY[0], NY[1]);
          st.model.update((u, w) => { const x = cx(u), y = cy(w), dx = x - xk, dy = y - yk; const m = fk + g[0] * dx + g[1] * dy + 0.5 * (H[0][0] * dx * dx + 2 * H[0][1] * dx * dy + H[1][1] * dy * dy); return [x, y, NZ * (m - PSTAR)]; });
          const P = r.run.pts.filter(([p, q]) => p >= NX[0] && p <= NX[1] && Math.abs(q) <= NY[1]).map(([p, q]) => [p, q, Z(p, q) + 0.015]);
          st.paths.forEach((tb, m) => { tb.visible = m === st.method; });
          st.dots.forEach((d, m) => { d.visible = m === st.method; });
          st.paths[st.method].update(P.length > 1 ? P : [P[0] || [0, 0, 0], (P[0] || [0, 0, 0]).map((c, i) => c + (i === 2 ? 0.001 : 0))]);
          st.dots[st.method].update(P);
          st.cur.at([xk, yk, Z(xk, yk) + 0.02]);
          const nx = xk + Sx.d[0], ny = yk + Sx.d[1], mz = NZ * (fk - Sx.lam2 / 2 - PSTAR);
          const inside = nx >= NX[0] && nx <= NX[1] && Math.abs(ny) <= NY[1];
          st.np.visible = inside; st.lab.show(inside);
          if (inside) { st.np.at([nx, ny, mz]); st.drop.update([[[nx, ny, mz], [nx, ny, Z(nx, ny)]]]); st.lab.set([nx, ny, mz], T('Newton step', 'ニュートンステップ')); } else st.drop.update([]);
          S.invalidate();
        },
        fallback(c, vv) { st.flat = true; newtonPanels(c, vv, st); },
      });
      if (!st.__v3 && !st.flat) newtonPanels(ctx, v, st);
    },
  };

  /* ---------- 6. heavy-ball momentum on f = (x^2 + kappa y^2)/2 ---------- */
  // per eigenvalue l, the heavy-ball error obeys e_{k+1} = (1 + beta - alpha l) e_k - beta e_{k-1}; its rate is the larger root modulus
  const hbRoot = (alpha, beta, l) => { const p = 1 + beta - alpha * l, disc = p * p - 4 * beta; return disc >= 0 ? Math.max(Math.abs((p + Math.sqrt(disc)) / 2), Math.abs((p - Math.sqrt(disc)) / 2)) : Math.sqrt(beta); };
  const hbRate = (kappa, alpha, beta) => Math.max(hbRoot(alpha, beta, 1), hbRoot(alpha, beta, kappa));
  const hbAlpha = (kappa) => 4 / (1 + Math.sqrt(kappa)) ** 2, hbBeta = (kappa) => ((Math.sqrt(kappa) - 1) / (Math.sqrt(kappa) + 1)) ** 2;
  function hbRun(kappa, alpha, beta, start, N) {
    const pts = [start.slice()]; let prev = start.slice(), cur = start.slice();
    for (let k = 0; k < N; k++) { const nx = cur[0] - alpha * cur[0] + beta * (cur[0] - prev[0]), ny = cur[1] - alpha * kappa * cur[1] + beta * (cur[1] - prev[1]); prev = cur; cur = [nx, ny]; pts.push(cur); }
    return { pts, vals: pts.map(([x, y]) => 0.5 * (x * x + kappa * y * y)) };
  }
  D['opt-momentum'] = {
    render(ctx, v) {
      const st = ctx.state, kappa = v.kappa, beta = v.beta, N = 120;
      st.start ||= [3, 0.35];
      const aGD = 2 / (1 + kappa), aHB = hbAlpha(kappa);
      const gd = hbRun(kappa, aGD, 0, st.start, N), hb = hbRun(kappa, aHB, beta, st.start, N);
      const rGD = (kappa - 1) / (kappa + 1), rHB = hbRate(kappa, aHB, beta), bStar = hbBeta(kappa);
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`The first 25 steps on the contours of \(f=\tfrac12(x^2+\kappa y^2)\); the \(y\) axis is stretched for visibility. Drag the orange start.`, tx`\(f=\tfrac12(x^2+\kappa y^2)\) の等高線上の最初の25ステップ（\(y\) 軸は見やすさのため引き伸ばしています）。橙の始点をドラッグできます。`));
      const f = L.fig(c1, { x: [-3.4, 3.4], y: [-1.1, 1.1], aspect: 0.62, maxH: 360, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
      [0.05, 0.3, 1, 2.5, 5, 9, 15].forEach((c) => f.line(L.seq(161, (i) => [Math.sqrt(2 * c) * Math.cos(L.TAU * i / 160), Math.sqrt(2 * c / kappa) * Math.sin(L.TAU * i / 160)]), { c: 'muted', w: 1, op: 0.5, layer: 'under' }));
      const clip = (P) => P.slice(0, 26).map(([x, y]) => [L.clamp(x, -3.6, 3.6), L.clamp(y, -1.3, 1.3)]);
      f.line(clip(gd.pts), { c: 'c1', w: 1.8 }); clip(gd.pts).forEach(([x, y]) => f.dot(x, y, { c: 'c1', r: 2.6, layer: 'main' }));
      f.line(clip(hb.pts), { c: 'c2', w: 2.2 }); clip(hb.pts).forEach(([x, y]) => f.dot(x, y, { c: 'c2', r: 2.8, layer: 'main' }));
      f.dot(0, 0, { c: 'ink', r: 3.5 });
      f.handle(st.start[0], st.start[1], { c: 'c2', label: T('Starting point', '始点'), bounds: [-3.2, 3.2, -1, 1], onDrag: (x, y) => { st.start = [x, y]; ctx.redraw(); } });
      L.h('p', 'lab-cap', c2, T(tx`\(f(x_k)\) on a log scale, with the predicted rates \(\rho^{2k}\) dashed.`, tx`\(f(x_k)\)（対数目盛）と、予測される速さ \(\rho^{2k}\)（破線）。`));
      const g = L.fig(c2, { x: [0, N], y: [-16, 3.5], aspect: 0.8, maxH: 360, xlabel: T(tx`iteration \(k\)`, tx`反復 \(k\)`), ylabel: tx`\(\log_{10}f\)` });
      const lg = (vals) => vals.map((x, i) => [i, Math.log10(Math.max(x, 1e-17))]);
      const l0 = Math.log10(gd.vals[0]);
      g.line([[0, l0], [N, l0 + 2 * N * Math.log10(rGD)]], { c: 'c1', w: 1.2, dash: '6 4', op: 0.8 });
      if (rHB < 1) g.line([[0, l0], [N, l0 + 2 * N * Math.log10(rHB)]], { c: 'c2', w: 1.2, dash: '6 4', op: 0.8 });
      g.line(lg(gd.vals), { c: 'c1', w: 2.2 });
      g.line(lg(hb.vals).map(([i, y]) => [i, Math.min(y, 2)]), { c: 'c2', w: 2.2 });
      g.hline(-6, { c: 'muted', dash: '3 4' });
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`Gradient descent, \(\eta=2/(1+\kappa)\)`, tx`勾配降下法、\(\eta=2/(1+\kappa)\)`) }, { c: 'c2', label: T(tx`Heavy ball, \(\alpha=4/(1+\sqrt\kappa)^2\), momentum \(\beta\)`, tx`重い球の方法、\(\alpha=4/(1+\sqrt\kappa)^2\)、慣性 \(\beta\)`) }, { c: 'muted', dash: true, label: T('Predicted rates', '予測される速さ') }]);
      const hit = (vals) => { const i = vals.findIndex((x) => x < 1e-6); return i >= 0 ? String(i) : `> ${N}`; };
      ctx.readout([
        { k: T(tx`rate \(\rho\), gradient descent`, tx`速さ \(\rho\)（勾配降下法）`), v: fmt(rGD, 4) },
        { k: T(tx`rate \(\rho\), heavy ball`, tx`速さ \(\rho\)（重い球）`), v: fmt(rHB, 4), tone: rHB >= 1 ? 'warn' : 'key' },
        { k: T(tx`best \(\beta^*=\big(\tfrac{\sqrt\kappa-1}{\sqrt\kappa+1}\big)^2\)`, tx`最良の \(\beta^*=\big(\tfrac{\sqrt\kappa-1}{\sqrt\kappa+1}\big)^2\)`), v: fmt(bStar, 3) },
        { k: T(tx`steps to \(f<10^{-6}\)`, tx`\(f<10^{-6}\) までの回数`), v: `${hit(gd.vals)}, ${hit(hb.vals)}` },
      ], rHB >= 1 ? T('With this much momentum the step is too long for the heavy ball: it no longer converges.', 'この慣性の大きさでは重い球のステップが長すぎ、もはや収束しません。')
        : beta < bStar - 1e-9 ? T(tx`Below \(\beta^*\) the slow direction still limits the heavy ball; raising \(\beta\) toward \(\beta^*\) speeds it up.`, tx`\(\beta^*\) より小さいと、遅い方向がまだ重い球を制限しています。\(\beta\) を \(\beta^*\) に近づけると速くなります。`)
          : T(tx`At or above \(\beta^*\) every mode spirals at the rate \(\sqrt\beta\): about \(\sqrt\kappa\) times fewer steps than gradient descent needs at \(\beta=\beta^*\).`, tx`\(\beta^*\) 以上では、どのモードも速さ \(\sqrt\beta\) で渦を巻いて縮みます。\(\beta=\beta^*\) では、勾配降下法のおよそ \(\sqrt\kappa\) 分の1の回数で済みます。`));
    },
  };
  window.LabModels = window.LabModels || {};
  window.LabModels.optimization = { descentModel, kktPoints, KA, KC, KGAM, kktF, solveLin, nf, ngrad, nhess, newtonStep, newtonRun, PSTAR, XSTAR, hbRoot, hbRate, hbAlpha, hbBeta, hbRun };
})();
