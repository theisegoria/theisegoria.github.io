'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = window.LabDefs = window.LabDefs || {};
  const tx = String.raw;
  const nm = (x, d = 3) => fmt(x, d).replace(/−/g, '-');

  // A Play bar that sweeps the time slider from its current value to tmax, drawing each frame.
  function sweep(ctx, host, v, tmax, rate, draw) {
    ctx.state.anim = L.animator(host, (dt, t, lab) => {
      const tt = Math.min(tmax, t * rate);
      draw(tt);
      lab.textContent = `t = ${tt.toFixed(1)}`;
      if (dt > 0) ctx.set('time', tt, true);
      return tt < tmax;
    }, { autoplay: false, once: true, initialT: v.time / rate, playLabel: T('Play', '再生') });
  }

  /* ---------------- 1. Heat equation by finite differences ---------------- */
  const LEN = 10, NX = 101, DX = LEN / (NX - 1), TMAX = 40, NS = 400;
  const hotSpot = (x) => Math.exp(-((x - 3) ** 2) / (2 * 0.35 ** 2)) + 0.45 * Math.exp(-((x - 7.2) ** 2) / (2 * 0.6 ** 2));
  function heat(kappa, fixed) {
    const dt = 0.4 * DX * DX / kappa, r = kappa * dt / (DX * DX);
    let u = Float64Array.from({ length: NX }, (_, i) => hotSpot(i * DX)), w = new Float64Array(NX);
    if (fixed) { u[0] = 0; u[NX - 1] = 0; }
    const snaps = [Float64Array.from(u)];
    let t = 0;
    for (let s = 1; s <= NS; s++) {
      const target = s * TMAX / NS;
      while (t < target - 1e-12) {
        const h = Math.min(dt, target - t), rr = kappa * h / (DX * DX);
        for (let i = 1; i < NX - 1; i++) w[i] = u[i] + rr * (u[i - 1] - 2 * u[i] + u[i + 1]);
        if (fixed) { w[0] = 0; w[NX - 1] = 0; } else { w[0] = u[0] + 2 * rr * (u[1] - u[0]); w[NX - 1] = u[NX - 1] + 2 * rr * (u[NX - 2] - u[NX - 1]); }
        [u, w] = [w, u]; t += h;
      }
      snaps.push(Float64Array.from(u));
    }
    return { snaps, r };
  }
  const total = (u) => { let s = 0; for (let i = 0; i < NX; i++) s += (i === 0 || i === NX - 1 ? 0.5 : 1) * u[i] * DX; return s; };
  function heatFrame(ctx) {
    const st = ctx.state;
    if (st.frame && st.frame.isConnected) return st;
    st.anim?.stop(); st.anim = null; st.prof = null; st.hkey = null;
    ctx.host.replaceChildren();
    st.frame = L.h('div', '', ctx.host);
    const row = L.h('div', 'lab-row is-wide', st.frame);
    st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
    st.cap1 = L.h('p', 'lab-cap', st.c1, '');
    L.setText(st.cap1, T(tx`The whole history as a surface: height is the temperature \(u(x,t)\), position \(x\) runs across, time \(t\) runs away from you. The blue curve is the rod now. Drag to turn it.`, tx`全経過を曲面で表します。高さが温度 \(u(x,t)\)、横方向が位置 \(x\)、奥へ向かう方向が時間 \(t\) です。青い曲線が現在の棒です。ドラッグで回転できます。`));
    st.v3 = L.h('div', '', st.c1);
    st.cap2 = L.h('p', 'lab-cap', st.c2, '');
    L.setText(st.cap2, T(tx`Temperature along the rod at time \(t\)`, tx`時刻 \(t\) での棒に沿った温度`));
    st.g2 = L.h('div', '', st.c2);
    st.bar = L.h('div', '', st.frame);
    st.leg = L.h('div', '', st.frame);
    return st;
  }
  // scene coordinates for the space-time surface
  const HX = (x) => (x - LEN / 2) * 0.42, HY = (t) => (t - TMAX / 2) * 0.105, HZ = (u) => u * 1.55;
  D.heat = {
    three: true,
    render(ctx, v) {
      const st = heatFrame(ctx);
      const fixed = v.bc > 0.5, key = `${v.kappa}|${fixed}`;
      if (st.hkey !== key) { st.H = heat(v.kappa, fixed); st.hkey = key; st.prof = null; st.rast = null; st.surfKey = null; }
      const H = st.H, snap = (t) => H.snaps[Math.round(L.clamp(t, 0, TMAX) / TMAX * NS)];
      const Q0 = total(H.snaps[0]);
      const xs = (u) => Array.from(u, (y, i) => [i * DX, y]);
      if (!st.prof || !st.prof.svg.isConnected) {
        st.g2.replaceChildren();
        const f = st.prof = L.fig(st.g2, { x: [0, LEN], y: [0, 1.1], aspect: 0.62, maxH: 340, xlabel: T(tx`position \(x\)`, tx`位置 \(x\)`), ylabel: tx`\(u\)` });
        f.line(xs(H.snaps[0]), { c: 'muted', w: 1.4, dash: '4 4' });
        if (!fixed) f.hline(Q0 / LEN, { c: 'c3', w: 1.4, dash: '6 4' });
        f.layers.dyn = f.group('main');
      }
      // the flat fallback: the space-time picture as a raster, as before
      const drawRaster = () => {
        if (st.rast && st.rast.svg.isConnected) return;
        st.v3.replaceChildren();
        L.setText(st.cap1, T('Space–time picture: each row is the rod at one moment, time running downward. Each row is scaled to its own peak, so the spreading shape stays visible after the rod has cooled.', '時空図：各行がある時刻の棒で、時間は下向きに進みます。各行はその時刻の最高温度で正規化しているので、冷えた後も広がりの形が見えます。'));
        const g = st.rast = L.fig(st.v3, { x: [0, LEN], y: [-TMAX, 0], aspect: 0.62, maxH: 360, grid: false, xlabel: T(tx`position \(x\)`, tx`位置 \(x\)`), ylabel: T('time (down)', '時間（下向き）'), ticksY: [0, 10, 20, 30, 40].map((t) => [-t, String(t)]) });
        const rowMax = H.snaps.map((u) => { let m = 0; for (let i = 0; i < NX; i++) if (u[i] > m) m = u[i]; return m || 1; });
        g.raster((x, y) => { const si = Math.round(L.clamp(-y, 0, TMAX) / TMAX * NS), u = H.snaps[si], i = Math.min(NX - 2, Math.floor(x / DX)), a = x / DX - i; return Math.pow(L.clamp((u[i] * (1 - a) + u[i + 1] * a) / rowMax[si], 0, 1), 0.8); }, { cmap: 'warm', res: 3 });
      };
      const draw = (t) => {
        const u = snap(t), f = st.prof;
        f.clear('dyn');
        f.area(xs(u), { c: 'c1', fo: 0.14, layer: 'dyn' });
        f.line(xs(u), { c: 'c1', w: 2.8, layer: 'dyn' });
        let im = 0; for (let i = 0; i < NX; i++) if (u[i] > u[im]) im = i;
        f.dot(im * DX, u[im], { c: 'hl', r: 5.5, layer: 'dyn' });
        if (st.flat) { drawRaster(); st.rast.clear('over'); st.rast.hline(-t, { c: 'c1', w: 2, dash: false, layer: 'over' }); }
        else st.draw3d?.(t, u, im);
        ctx.readout([{ k: T('peak temperature', '最高温度'), v: fmt(u[im], 3), tone: 'key' }, { k: T(tx`total heat \(\int u\,dx\)`, tx`総熱量 \(\int u\,dx\)`), v: fmt(total(u), 3), tone: fixed ? 'warn' : 'good' }, { k: T(tx`at \(t=0\)`, tx`\(t=0\) で`), v: fmt(Q0, 3) }, { k: T(tx`largest \(u\) on \([0,t]\)`, tx`\([0,t]\) での \(u\) の最大値`), v: fmt(Math.max(...H.snaps[0]), 3) }, { k: tx`\(r=\kappa\Delta t/\Delta x^2\)`, v: fmt(H.r, 2) }],
          fixed ? T('Ends held at 0 act as sinks: heat leaks out through them and the total falls toward zero.', '0 に保たれた端は熱の吸い込み口として働き、熱が逃げて総量は 0 に向かいます。')
            : T(`Insulated ends: no heat escapes, so the total stays at ${fmt(Q0, 3)} and the rod settles to the mean temperature ${fmt(Q0 / LEN, 3)}.`, `断熱端：熱は逃げないので総量は ${fmt(Q0, 3)} のまま保たれ、棒は平均温度 ${fmt(Q0 / LEN, 3)} に落ち着きます。`));
      };
      st.anim?.stop(); st.bar.replaceChildren();
      const rate = 6;
      st.anim = L.animator(st.bar, (dt, t, lab) => {
        const tt = Math.min(TMAX, t * rate);
        draw(tt);
        lab.textContent = `t = ${tt.toFixed(1)}`;
        if (dt > 0) ctx.set('time', Math.round(tt), true);
        return tt < TMAX;
      }, { autoplay: false, once: true, initialT: v.time / rate, playLabel: T('Play', '再生') });
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c1', label: T('the rod at the current time', '現在時刻の棒') }, { kind: 'dot', c: 'hl', label: T('hottest point', '最も熱い点') }, { c: 'muted', dash: true, label: T('initial state', '初期状態') }].concat(fixed ? [] : [{ c: 'c3', dash: true, label: T('final uniform temperature', '最終的な一様温度') }]));
      const narrow = ctx.host.clientWidth < 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: narrow ? 0.92 : 0.74, maxH: 460, camera: narrow ? [3.7, -8.6, 5.6] : [3.3, -7.6, 4.9], target: [0, 0.1, 0.25], fov: 34,
        init(S) {
          st.flat = false;
          const NT = 80;
          st.surf = S.surface(() => [0, 0, 0], { u: [0, NX - 1], v: [0, NT], nu: NX - 1, nv: NT, colour: () => S.colour('c2'), rough: 0.5, coat: 0.25, wire: true, wireEvery: 10, wireEveryV: 8 });
          st.setSurf = () => {
            const Hs = st.H.snaps, si = (j) => Math.round(j / NT * NS);
            st.surf.update((i, j) => { const ii = Math.round(i), jj = Math.round(j); return [HX(ii * DX), HY(jj / NT * TMAX), HZ(Hs[si(jj)][ii])]; },
              (i, j, p) => S.cmap.warm(Math.pow(L.clamp(p[2] / HZ(1), 0, 1), 0.7)));
            st.surfKey = st.hkey;
          };
          S.lines([[[HX(0), HY(0), 0], [HX(LEN), HY(0), 0]], [[HX(LEN), HY(0), 0], [HX(LEN), HY(TMAX), 0]], [[HX(LEN), HY(TMAX), 0], [HX(0), HY(TMAX), 0]], [[HX(0), HY(TMAX), 0], [HX(0), HY(0), 0]]], { c: 'muted', opacity: 0.5 });
          S.arrow([HX(0) - 0.25, HY(0), 0], [0, HY(TMAX) - HY(0) + 0.3, 0], { c: 'muted', r: 0.012 });
          S.arrow([HX(0), HY(0) - 0.3, 0], [HX(LEN) - HX(0) + 0.3, 0, 0], { c: 'muted', r: 0.012 });
          S.label(T(tx`time \(t\), \(0\) to \(40\)`, tx`時間 \(t\)（\(0\) から \(40\)）`), [HX(0) - 0.25, HY(TMAX) + 0.35, 0], { small: true, c: 'muted', align: 'middle' });
          S.label(T(tx`position \(x\)`, tx`位置 \(x\)`), [HX(LEN) + 0.3, HY(0) - 0.3, 0], { small: true, c: 'muted' });
          st.slice = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'c1', r: 0.026, glow: 0.25 });
          st.shadow = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'c1', r: 0.012, opacity: 0.45 });
          st.peak = S.sphere([0, 0, 0], 0.07, { c: 'hl', glow: 0.35 });
          st.nowLab = S.label('', [0, 0, 0], { small: true });
          st.draw3d = (t, u, im) => {
            if (st.surfKey !== st.hkey) st.setSurf();
            const y = HY(t);
            st.slice.update(Array.from(u, (z, i) => [HX(i * DX), y, HZ(z) + 0.02]));
            st.shadow.update([[HX(0), y, 0.005], [HX(LEN), y, 0.005]]);
            st.peak.at([HX(im * DX), y, HZ(u[im]) + 0.03]);
            st.nowLab.set([HX(LEN) + 0.08, y, HZ(u[NX - 1]) + 0.05], tx`\(t=${Math.round(t)}\)`);
          };
          st.setSurf();
        },
        update() { st.anim?.redraw(); },
        fallback() { st.flat = true; st.draw3d = null; st.anim?.redraw(); },
      });
      st.anim.redraw();
    },
  };

  /* ---------------- 2. Wave equation: d'Alembert with reflections ---------------- */
  D.wave = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const c = v.c, free = v.ends > 0.5, TM = 30;
      const F0 = (x) => Math.exp(-((x - 3) ** 2) / (2 * 0.45 ** 2));
      // extend the initial shape to the whole line: odd about each fixed end, even about each free end
      const F = (x) => { let y = ((x % (2 * LEN)) + 2 * LEN) % (2 * LEN); if (y > LEN) y -= 2 * LEN; return y >= 0 ? F0(y) : (free ? F0(-y) : -F0(-y)); };
      const right = (x, t) => 0.5 * F(x - c * t), left = (x, t) => 0.5 * F(x + c * t);
      L.setText(L.h('p', 'lab-cap', ctx.host), T(tx`The string at time \(t\) and the two travelling halves that add up to it`, tx`時刻 \(t\) の弦と、足し合わせると弦になる2つの進行波`));
      const f = L.fig(ctx.host, { x: [0, LEN], y: [-1.1, 1.1], aspect: 0.34, maxH: 270, xlabel: T(tx`position \(x\)`, tx`位置 \(x\)`), ylabel: tx`\(u\)` });
      f.layers.dyn = f.group('main');
      const endMark = (x) => { if (free) f.seg([x, -0.25], [x, 0.25], { c: 'muted', w: 1.4, dash: '2 3' }); else f.rect(x - (x > 0 ? 0 : 0.12), -0.3, 0.12, 0.6, { c: 'ink', fo: 0.8, nostroke: true, layer: 'over' }); };
      L.setText(L.h('p', 'lab-cap', ctx.host), T(tx`Space–time picture: the pulses travel along the characteristics \(x\pm ct=\text{const}\) and bounce between the ends`, tx`時空図：パルスは特性線 \(x\pm ct=\text{一定}\) に沿って進み、両端の間で跳ね返ります`));
      const g = L.fig(ctx.host, { x: [0, LEN], y: [-TM, 0], aspect: 0.42, maxH: 300, grid: false, xlabel: T(tx`position \(x\)`, tx`位置 \(x\)`), ylabel: T('time (down)', '時間（下向き）'), ticksY: [0, 10, 20, 30].map((t) => [-t, String(t)]) });
      g.raster((x, y) => (right(x, -y) + left(x, -y)) * 0.95, { cmap: 'div', res: 3 });
      const draw = (t) => {
        f.clear('dyn'); f.clear('over'); g.clear('over');
        endMark(0); endMark(LEN);
        f.line(L.sample(0, LEN, 400, (x) => right(x, t) + left(x, t)), { c: 'c2', w: 3.2, op: 0.8, layer: 'dyn' });
        f.line(L.sample(0, LEN, 300, (x) => right(x, t)), { c: 'c1', w: 1.3, dash: '5 4', layer: 'over' });
        f.line(L.sample(0, LEN, 300, (x) => left(x, t)), { c: 'c4', w: 1.3, dash: '5 4', layer: 'over' });
        g.hline(-t, { c: 'hl', w: 2, dash: false, layer: 'over' });
      };
      sweep(ctx, ctx.host, v, TM, 3, draw);
      L.legend(ctx.host, [{ c: 'c2', label: T(tx`string \(u=\tfrac12F(x-ct)+\tfrac12F(x+ct)\)`, tx`弦 \(u=\tfrac12F(x-ct)+\tfrac12F(x+ct)\)`) }, { c: 'c1', dash: true, label: T('right-moving half', '右向きの半分') }, { c: 'c4', dash: true, label: T('left-moving half', '左向きの半分') }, { kind: 'fill', c: 'pos', label: tx`\(u>0\)` }, { kind: 'fill', c: 'neg', label: tx`\(u<0\)` }]);
      // the energy (1/2) integral of u_t^2 + c^2 u_x^2 at the current time: the same for every t
      const en = (t) => { const h = 1e-4, N = 2000; let s = 0; for (let i = 0; i <= N; i++) { const x = i * LEN / N, ut = ((right(x, t + h) + left(x, t + h)) - (right(x, t - h) + left(x, t - h))) / (2 * h), ux = ((right(x + h, t) + left(x + h, t)) - (right(x - h, t) + left(x - h, t))) / (2 * h); s += (i === 0 || i === N ? 0.5 : 1) * 0.5 * (ut * ut + c * c * ux * ux) * LEN / N; } return s; };
      ctx.readout([{ k: T(tx`wave speed \(c\)`, tx`波速 \(c\)`), v: fmt(c, 2), tone: 'key' }, { k: T(tx`time to cross the string \(L/c\)`, tx`弦を渡る時間 \(L/c\)`), v: fmt(LEN / c, 3) }, { k: T(tx`period of the motion \(2L/c\)`, tx`運動の周期 \(2L/c\)`), v: fmt(2 * LEN / c, 3) }, { k: T(tx`energy \(\tfrac12\int(u_t^2+c^2u_x^2)\,dx\) at \(t=${nm(v.time, 1)}\)`, tx`\(t=${nm(v.time, 1)}\) でのエネルギー \(\tfrac12\int(u_t^2+c^2u_x^2)\,dx\)`), v: fmt(en(v.time), 4) }],
        free ? T('A free end reflects a pulse with the same sign.', '自由端ではパルスは同じ符号で反射します。') : T('A fixed end reflects a pulse upside down: the incoming wave meets its own inverted mirror image, so the end never moves.', '固定端ではパルスは上下反転して反射します。入ってくる波が反転した鏡像と重なるので、端は動きません。'));
    },
  };

  /* ---------------- 3. Laplace's equation by relaxation ---------------- */
  const GX = 81, GY = 61, XR = [-2, 2], YR = [-1.5, 1.5], HG = (XR[1] - XR[0]) / (GX - 1), RE = 0.18;
  function solve(el, prev) {
    const V = prev ? Float64Array.from(prev) : new Float64Array(GX * GY), fixed = new Int8Array(GX * GY);
    for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) {
      const k = j * GX + i, x = XR[0] + i * HG, y = YR[0] + j * HG;
      if (i === 0 || j === 0 || i === GX - 1 || j === GY - 1) { fixed[k] = 1; V[k] = 0; continue; }
      for (const e of el) if (Math.hypot(x - e.p[0], y - e.p[1]) <= RE) { fixed[k] = 1; V[k] = e.V; }
    }
    const w = 1.9; let it = 0, change = 1;
    for (; it < 2000 && change > 1e-6; it++) {
      change = 0;
      for (let j = 1; j < GY - 1; j++) for (let i = 1; i < GX - 1; i++) {
        const k = j * GX + i; if (fixed[k]) continue;
        const nv = V[k] + w * ((V[k - 1] + V[k + 1] + V[k - GX] + V[k + GX]) / 4 - V[k]);
        change = Math.max(change, Math.abs(nv - V[k])); V[k] = nv;
      }
    }
    return { V, fixed, it };
  }
  // everything the figures need, computed once per render
  function lapModel(st, v) {
    st.pos ||= [[-0.8, 0], [0.8, 0]];
    const el = [{ p: st.pos[0], V: v.left }, { p: st.pos[1], V: v.right }];
    const S = solve(el, st.V); st.V = S.V;
    const Vg = S.V;
    const at = (x, y) => { const fx = L.clamp((x - XR[0]) / HG, 0, GX - 1.001), fy = L.clamp((y - YR[0]) / HG, 0, GY - 1.001), i = Math.floor(fx), j = Math.floor(fy), a = fx - i, b = fy - j, k = j * GX + i; return Vg[k] * (1 - a) * (1 - b) + Vg[k + 1] * a * (1 - b) + Vg[k + GX] * (1 - a) * b + Vg[k + GX + 1] * a * b; };
    const E = (x, y) => { const e = HG * 0.5; return [-(at(x + e, y) - at(x - e, y)) / (2 * e), -(at(x, y + e) - at(x, y - e)) / (2 * e)]; };
    st.sweeps = (st.sweeps || 0) + S.it;
    // strongest field in the free region
    let best = 0, bp = [0, 0];
    for (let j = 2; j < GY - 2; j++) for (let i = 2; i < GX - 2; i++) { const k = j * GX + i; if (S.fixed[k] || S.fixed[k + 1] || S.fixed[k - 1] || S.fixed[k + GX] || S.fixed[k - GX]) continue; const ex = (Vg[k + 1] - Vg[k - 1]) / (2 * HG), ey = (Vg[k + GX] - Vg[k - GX]) / (2 * HG), m = Math.hypot(ex, ey); if (m > best) { best = m; bp = [XR[0] + i * HG, YR[0] + j * HG]; } }
    // probe line through A and B, clipped to the box
    const A = st.pos[0], B = st.pos[1], dAB = Math.hypot(B[0] - A[0], B[1] - A[1]);
    const dir = dAB > 1e-6 ? [(B[0] - A[0]) / dAB, (B[1] - A[1]) / dAB] : [1, 0];
    let s0 = -Infinity, s1 = Infinity;
    [[XR, 0], [YR, 1]].forEach(([R, k]) => { if (Math.abs(dir[k]) > 1e-9) { const a = (R[0] - A[k]) / dir[k], b = (R[1] - A[k]) / dir[k]; s0 = Math.max(s0, Math.min(a, b)); s1 = Math.min(s1, Math.max(a, b)); } });
    const P = (sv) => [A[0] + sv * dir[0], A[1] + sv * dir[1]];
    // neighbour-mean check at an off-axis free grid point (the nearest free point to (0.6, 0.6))
    const gi = Math.round((0.6 - XR[0]) / HG), gj = Math.round((0.6 - YR[0]) / HG);
    let k0 = -1;
    for (let rad = 0; rad < 20 && k0 < 0; rad++) for (let dj = -rad; dj <= rad && k0 < 0; dj++) for (let di = -rad; di <= rad && k0 < 0; di++) { const i = gi + di, j = gj + dj; if (i < 2 || j < 2 || i > GX - 3 || j > GY - 3) continue; const k = j * GX + i; if (!S.fixed[k] && !S.fixed[k - 1] && !S.fixed[k + 1] && !S.fixed[k - GX] && !S.fixed[k + GX]) k0 = k; }
    if (k0 < 0) k0 = Math.round((0 - YR[0]) / HG) * GX + Math.round((0 - XR[0]) / HG);
    const px = XR[0] + (k0 % GX) * HG, py = YR[0] + Math.floor(k0 / GX) * HG;
    const mean = (Vg[k0 - 1] + Vg[k0 + 1] + Vg[k0 - GX] + Vg[k0 + GX]) / 4;
    // equipotential segments by marching squares, one list per level
    const levels = L.seq(19, (i) => -0.9 + 0.1 * i).filter((l) => Math.abs(l) > 1e-9);
    const contours = levels.map((lv) => {
      const segs = [];
      for (let j = 0; j < GY - 1; j++) for (let i = 0; i < GX - 1; i++) {
        const k = j * GX + i, q = [Vg[k], Vg[k + 1], Vg[k + GX + 1], Vg[k + GX]], c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]];
        const cross = [];
        for (let e = 0; e < 4; e++) { const a = q[e] - lv, b = q[(e + 1) % 4] - lv; if ((a < 0) !== (b < 0)) { const t = a / (a - b), p0 = c[e], p1 = c[(e + 1) % 4]; cross.push([XR[0] + (p0[0] + t * (p1[0] - p0[0])) * HG, YR[0] + (p0[1] + t * (p1[1] - p0[1])) * HG]); } }
        if (cross.length >= 2) segs.push([cross[0], cross[1]]);
        if (cross.length === 4) segs.push([cross[2], cross[3]]);
      }
      return { lv, segs };
    });
    const inEl = (p, skip) => el.some((e, i) => i !== skip && e.V !== 0 && Math.hypot(p[0] - e.p[0], p[1] - e.p[1]) < RE);
    const seedsOf = (e) => L.seq(14, (k) => { const a = (k + 0.5) / 14 * L.TAU; return [e.p[0] + (RE + 0.02) * Math.cos(a), e.p[1] + (RE + 0.02) * Math.sin(a)]; });
    const stopAt = (idx) => (p) => inEl(p, idx) || Math.abs(p[0]) > 1.98 || Math.abs(p[1]) > 1.48;
    return { el, S, Vg, at, E, best, bp, A, B, dAB, dir, s0, s1, P, k0, px, py, mean, contours, seedsOf, stopAt };
  }
  // field lines for the 3D sheet: RK4 along the unit field, as the 2D figure's stream does
  function fieldLines(M) {
    const out = [], h = 0.02;
    const unit = (p, s) => { const q = M.E(p[0], p[1]), m = Math.hypot(q[0], q[1]); return m > 1e-9 ? [s * q[0] / m, s * q[1] / m] : null; };
    M.el.forEach((e, idx) => {
      if (Math.abs(e.V) < 1e-9) return;
      const s = Math.sign(e.V), stop = M.stopAt(idx);
      for (const seed of M.seedsOf(e)) {
        let p = seed.slice(); const pts = [p];
        for (let k = 0; k < 420; k++) {
          const k1 = unit(p, s); if (!k1) break;
          const k2 = unit([p[0] + h * k1[0] / 2, p[1] + h * k1[1] / 2], s); if (!k2) break;
          const k3 = unit([p[0] + h * k2[0] / 2, p[1] + h * k2[1] / 2], s); if (!k3) break;
          const k4 = unit([p[0] + h * k3[0], p[1] + h * k3[1]], s); if (!k4) break;
          p = [p[0] + h * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]) / 6, p[1] + h * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]) / 6];
          pts.push(p);
          if (stop(p)) break;
        }
        out.push(pts);
      }
    });
    return out;
  }
  function lapFrame(ctx) {
    const st = ctx.state;
    if (st.frame && st.frame.isConnected) return st;
    ctx.host.replaceChildren();
    st.frame = L.h('div', '', ctx.host);
    const row = L.h('div', 'lab-row is-wide', st.frame);
    st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
    st.cap1 = L.h('p', 'lab-cap', st.c1, '');
    L.setText(st.cap1, T(tx`The potential \(V\) as a height over the box: a sheet pinned to \(0\) at the walls and pushed up or down at the electrodes. Field lines run straight downhill. Drag the electrodes, or drag elsewhere to turn the view.`, tx`箱の上に電位 \(V\) を高さとして描いたものです。壁で \(0\) に留められ、電極で押し上げられたり押し下げられたりした膜になります。電気力線はまっすぐ坂を下ります。電極をドラッグして動かし、それ以外の場所のドラッグで視点を回せます。`));
    st.v3 = L.h('div', '', st.c1);
    st.cap2 = L.h('p', 'lab-cap', st.c2, '');
    L.setText(st.cap2, T(tx`\(V\) along the probe line, distance \(s\) measured from electrode \(A\)`, tx`測定線に沿った \(V\)（距離 \(s\) は電極 \(A\) から測ります）`));
    st.g2 = L.h('div', '', st.c2);
    st.leg = L.h('div', '', st.frame);
    return st;
  }
  const ZS = 0.8;
  D.laplace = {
    three: true,
    render(ctx, v) {
      const st = lapFrame(ctx);
      const M = lapModel(st, v);
      const { el, Vg, at, E, best, bp, s0, s1, P, k0, px, py, mean } = M;
      const draw2d = () => {
        st.v3.replaceChildren();
        L.setText(st.cap1, T(tx`Potential \(V\) in the box, with the probe line through both electrodes`, tx`箱の中の電位 \(V\) と、両電極を通る測定線`));
        const f = L.fig(st.v3, { x: XR, y: YR, equal: true, maxH: 460, grid: false });
        f.raster((x, y) => at(x, y) * 0.85, { cmap: 'div' });
        for (const c of M.contours) if (c.segs.length) f.line(c.segs.flatMap((s) => [s[0], s[1], null]), { c: 'ink', w: 0.9, op: 0.45, layer: 'under' });
        el.forEach((e, idx) => {
          if (Math.abs(e.V) < 1e-9) return;
          const s = Math.sign(e.V);
          f.stream((x, y) => { const q = E(x, y); return [s * q[0], s * q[1]]; }, M.seedsOf(e), { both: false, c: 'c3', w: 1.4, op: 0.85, h: 0.012, steps: 700, stop: M.stopAt(idx) });
        });
        f.rect(XR[0], YR[0], XR[1] - XR[0], YR[1] - YR[0], { c: 'ink', fill: false, w: 3 });
        el.forEach((e, i) => {
          f.circle(e.p[0], e.p[1], RE, { c: 'ink', fill: e.V > 0 ? 'pos' : e.V < 0 ? 'neg' : 'muted', fo: 1, w: 1.5 });
          f.handle(e.p[0], e.p[1], { c: e.V > 0 ? 'pos' : e.V < 0 ? 'neg' : 'muted', r: 7, label: T(`Electrode ${'AB'[i]}`, `電極 ${'AB'[i]}`), bounds: [-1.7, 1.7, -1.2, 1.2], onDrag: (x, y) => { st.pos[i] = [x, y]; ctx.redraw(); } });
          f.rect(e.p[0] - 0.27, e.p[1] - RE - 0.27, 0.54, 0.22, { c: 'plate', fill: 'plate', fo: 0.9, w: 0, rx: 4, layer: 'over' });
          f.text(e.p[0], e.p[1] - RE - 0.16, `${'AB'[i]}: ${fmt(e.V, 1)}`, { dy: 4, small: true, layer: 'over' }).style.stroke = 'none';
        });
        f.line([P(s0), P(s1)], { c: 'hl', w: 1.4, dash: '6 4', op: 0.9, layer: 'over' });
        f.text(XR[1], YR[0], T(tx`walls at \(V=0\)`, tx`壁は \(V=0\)`), { anchor: 'end', dx: -8, dy: -8, small: true, c: 'muted' });
        f.hover((x, y) => { const q = E(x, y); return { text: `V = ${fmt(at(x, y), 3)}   |E| = ${fmt(Math.hypot(...q), 3)}` }; });
        if (best > 0) f.dot(bp[0], bp[1], { c: 'hl', r: 5.5 });
        f.dot(px, py, { c: 'ink', r: 4, hollow: true });
        f.text(px, py, tx`\(P\)`, { dx: 7, dy: -5, anchor: 'start', small: true });
      };
      const side = () => {
        st.g2.replaceChildren();
        const g = L.fig(st.g2, { x: [s0, s1], y: [-1.25, 1.25], aspect: 0.75, maxH: 420, xlabel: T(tx`distance \(s\) along the line`, tx`線に沿った距離 \(s\)`), ylabel: tx`\(V\)` });
        g.hline(0, { c: 'muted', w: 1, layer: 'under' });
        [[0, el[0]], [M.dAB, el[1]]].forEach(([sv, e], i) => {
          g.rect(sv - RE, -1.25, 2 * RE, 2.5, { c: e.V > 0 ? 'pos' : e.V < 0 ? 'neg' : 'muted', fo: 0.18, nostroke: true, layer: 'under' });
          g.text(sv, 1.25, 'AB'[i], { dy: 13, small: true });
        });
        g.line(L.sample(s0, s1, 300, (sv) => { const q = P(sv); return at(q[0], q[1]); }), { c: 'c1', w: 2.4 });
        g.hover((sv) => { const q = P(sv); return { x: sv, y: at(q[0], q[1]), text: `s = ${fmt(sv, 2)}: V = ${fmt(at(q[0], q[1]), 3)}` }; });
        st.leg.replaceChildren();
        L.legend(st.leg, [{ kind: 'fill', c: 'pos', label: tx`\(V>0\)` }, { kind: 'fill', c: 'neg', label: tx`\(V<0\)` }, { c: 'ink', label: T(tx`equipotentials, every \(0.1\)`, tx`等電位線（\(0.1\) ごと）`) }, { c: 'c3', label: T(tx`field lines of \(\mathbf E=-\nabla V\)`, tx`電気力線 \(\mathbf E=-\nabla V\)`) }, { kind: 'dot', c: 'hl', label: T('strongest field', '最も強い電場') }, { c: 'hl', dash: true, label: T('probe line', '測定線') }, { kind: 'dot', c: 'ink', label: T(tx`\(P\): neighbor-mean check`, tx`\(P\)：隣接平均の確認点`) }]);
        const r4 = (x) => Math.round(x * 1e4) / 1e4;
        ctx.readout([{ k: T(tx`\(V\) at \(P=(${nm(px, 2)},${nm(py, 2)})\)`, tx`\(P=(${nm(px, 2)},${nm(py, 2)})\) での \(V\)`), v: fmt(r4(Vg[k0]), 4), tone: 'key' }, { k: T('mean of its 4 neighbors', '隣接4点の平均'), v: fmt(r4(mean), 4) }, { k: T(tx`largest \(|\mathbf E|\)`, tx`最大の \(|\mathbf E|\)`), v: fmt(best, 3) }, { k: T('relaxation sweeps so far', 'これまでの緩和の反復回数'), v: String(st.sweeps) }],
          T(tx`Drag the electrodes. Each value is the average of its neighbors, so \(V\) has no peaks or pits away from the electrodes and walls (the maximum principle), and the field is strongest where the equipotentials crowd together.`, tx`電極をドラッグできます。各点の値は隣接点の平均なので、電極と壁から離れた所に \(V\) の山や谷はなく（最大値原理）、電場は等電位線が密集する所で最も強くなります。`));
      };
      side();
      st.M = M;
      const narrow = ctx.host.clientWidth < 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: narrow ? 0.9 : 0.76, maxH: 470, camera: narrow ? [3.1, -5.6, 4.6] : [2.7, -4.8, 3.9], target: [0, 0, -0.05], fov: 34,
        init(S) {
          st.flat = false;
          const lift = (x, y, d = 0.012) => [x, y, st.M.at(x, y) * ZS + d];
          st.sheet = S.surface(() => [0, 0, 0], { u: [0, GX - 1], v: [0, GY - 1], nu: GX - 1, nv: GY - 1, colour: () => S.colour('muted'), rough: 0.55, coat: 0.2 });
          st.sheet.userData.noOcclude = true;
          st.iso = S.lines([], { c: 'ink', opacity: S.dark ? 0.4 : 0.32 });
          st.fl = S.lines([], { c: 'c3', opacity: 0.95 });
          st.probe = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'hl', r: 0.011, glow: 0.3 });
          S.lines([[[XR[0], YR[0], 0], [XR[1], YR[0], 0]], [[XR[1], YR[0], 0], [XR[1], YR[1], 0]], [[XR[1], YR[1], 0], [XR[0], YR[1], 0]], [[XR[0], YR[1], 0], [XR[0], YR[0], 0]]], { c: 'ink', opacity: 0.8 });
          S.label(T(tx`walls at \(V=0\)`, tx`壁は \(V=0\)`), [XR[1], YR[1], 0], { small: true, c: 'muted', align: 'end' });
          st.strong = S.sphere([0, 0, 0], 0.05, { c: 'hl', glow: 0.35 });
          st.pP = S.sphere([0, 0, 0], 0.04, { c: 'ink' });
          st.pLab = S.label(tx`\(P\)`, [0, 0, 0], { math: true, small: true, occlude: true });
          st.hs = [0, 1].map((i) => S.handle(lift(...st.pos[i], 0), {
            r: 0.1, c: 'c1', label: 'AB'[i], plane: [[0, 0, 1], [0, 0, 0]], bounds: [-1.7, 1.7, -1.2, 1.2],
            onDrag: (q) => { st.pos[i] = [q.x, q.y]; ctx.redraw(); return [q.x, q.y, st.M.el[i].V * ZS + 0.02]; },
          }));
          st.draw3d = () => {
            const Mm = st.M, G = Mm.Vg;
            st.sheet.update((i, j) => { const ii = Math.round(i), jj = Math.round(j); return [XR[0] + ii * HG, YR[0] + jj * HG, G[jj * GX + ii] * ZS]; },
              (i, j, p) => { const w = p[2] / ZS; return S.cmap.div(Math.sign(w) * Math.pow(Math.min(1, Math.abs(w)), 0.55) * 0.95); });
            st.iso.update(Mm.contours.flatMap((c) => c.segs.map(([a, b]) => [[a[0], a[1], c.lv * ZS + 0.01], [b[0], b[1], c.lv * ZS + 0.01]])));
            const segs = [];
            for (const pts of fieldLines(Mm)) for (let k = 0; k + 1 < pts.length; k++) segs.push([lift(...pts[k], 0.018), lift(...pts[k + 1], 0.018)]);
            st.fl.update(segs);
            st.probe.update(L.sample(Mm.s0, Mm.s1, 160, (sv) => lift(...Mm.P(sv), 0.022)));
            st.strong.visible = Mm.best > 0; st.strong.at(lift(...Mm.bp, 0.03));
            st.pP.at(lift(Mm.px, Mm.py, 0.02)); st.pLab.set(lift(Mm.px, Mm.py, 0.05));
            Mm.el.forEach((e, i) => {
              const h = st.hs[i], z = e.V * ZS + 0.02;
              h.userData.handle.plane = [[0, 0, 1], [0, 0, z]];
              const hc = S.colour(e.V > 0 ? 'pos' : e.V < 0 ? 'neg' : 'muted'); h.material.color.copy(hc); h.children[0]?.material?.color?.copy(hc);
              h.at([e.p[0], e.p[1], z]);
            });
            S.invalidate();
          };
        },
        update() { st.draw3d?.(); },
        fallback() { st.flat = true; draw2d(); },
      });
    },
  };

  /* ================= models for experiments 4 to 6 (pure mathematics, no DOM) ================= */
  // 4. u_tt + B u_tx + C u_xx = 0: characteristic speeds solve lambda^2 - B lambda + C = 0
  const bump = (x) => Math.exp(-2 * x * x), dbump = (x) => -4 * x * Math.exp(-2 * x * x);
  const HK = 3, HEPS = 0.01;   // Hadamard's data eps cos(kx) in the elliptic case
  const classify = (B, C) => {
    const disc = B * B - 4 * C;
    if (Math.abs(disc) < 1e-6) return { type: 1, disc: 0, lam: [B / 2] };
    if (disc > 0) { const s = Math.sqrt(disc); return { type: 0, disc, lam: [(B + s) / 2, (B - s) / 2] }; }
    return { type: 2, disc, alpha: B / 2, beta: Math.sqrt(-disc) / 2, lam: [] };
  };
  // the solution with u(x,0) = f, u_t(x,0) = 0 (f a bump, or eps cos kx in the elliptic case)
  const charSol = (B, C) => {
    const K = classify(B, C);
    if (K.type === 0) { const [lp, lm] = K.lam, d = lp - lm; return (x, t) => (-lm * bump(x - lp * t) + lp * bump(x - lm * t)) / d; }
    if (K.type === 1) { const l = K.lam[0]; return (x, t) => bump(x - l * t) + l * t * dbump(x - l * t); }
    const { alpha: a, beta: b } = K;
    // Re[(l+ e^{ik(x - l- t)} - l- e^{ik(x - l+ t)}) / (l+ - l-)] with l+- = a +- i b, times eps
    return (x, t) => {
      const ph = HK * (x - a * t), g = Math.exp(HK * b * t), h = Math.exp(-HK * b * t);
      // l+ e^{i ph} e^{-k b t}  -  l- e^{i ph} e^{k b t}, divided by 2ib
      const re = a * Math.cos(ph) * (h - g) - b * Math.sin(ph) * (h + g), im = a * Math.sin(ph) * (h - g) + b * Math.cos(ph) * (h + g);
      return HEPS * (im / (2 * b));   // (re + i im) / (2 i b) has real part im / (2b)
    };
  };
  // 5. heat on [0, pi] with u = 0 at both ends: sine coefficients of three initial profiles
  const SHAPES = [
    { f: (x) => (x >= Math.PI / 4 && x <= 3 * Math.PI / 4 ? 1 : 0), b: (n) => (2 / (n * Math.PI)) * (Math.cos(n * Math.PI / 4) - Math.cos(3 * n * Math.PI / 4)), E0: Math.PI / 2 },
    { f: (x) => 1 - Math.abs(2 * x / Math.PI - 1), b: (n) => (8 / (Math.PI * Math.PI * n * n)) * Math.sin(n * Math.PI / 2), E0: Math.PI / 3 },
    { f: (x) => 4 * x * (Math.PI - x) / (Math.PI * Math.PI), b: (n) => (n % 2 ? 32 / (Math.PI ** 3 * n ** 3) : 0), E0: 8 * Math.PI / 15 },
  ];
  const fourierU = (sh, N, t, x) => { let s = 0; for (let n = 1; n <= N; n++) s += SHAPES[sh].b(n) * Math.exp(-n * n * t) * Math.sin(n * x); return s; };
  const fourierE = (sh, N, t) => { let s = 0; for (let n = 1; n <= N; n++) s += SHAPES[sh].b(n) ** 2 * Math.exp(-2 * n * n * t); return Math.PI / 2 * s; };
  // 6. Bessel functions from the integral J_m(x) = (1/pi) int_0^pi cos(m tau - x sin tau) dtau, and their zeros
  const besselJ = (m, x) => { const N = 240, h = Math.PI / N; let s = 0; for (let i = 0; i <= N; i++) { const tau = i * h; s += (i === 0 || i === N ? 1 : i % 2 ? 4 : 2) * Math.cos(m * tau - x * Math.sin(tau)); } return s * h / 3 / Math.PI; };
  const zeroCache = {};
  const besselZero = (m, n) => {
    const key = `${m},${n}`; if (zeroCache[key]) return zeroCache[key];
    let x = 0.5, f0 = besselJ(m, x), found = 0;
    while (x < 60) {
      const x1 = x + 0.05, f1 = besselJ(m, x1);
      if (f0 * f1 < 0) { let a = x, b = x1, fa = f0; for (let i = 0; i < 60; i++) { const c = (a + b) / 2, fc = besselJ(m, c); if (fa * fc <= 0) b = c; else { a = c; fa = fc; } } if (++found === n) return (zeroCache[key] = (a + b) / 2); }
      x = x1; f0 = f1;
    }
    return NaN;
  };

  window.LabModels = window.LabModels || {};
  window.LabModels['partial-differential-equations'] = { heat, total, hotSpot, LEN, NX, DX, classify, charSol, bump, dbump, HK, HEPS, SHAPES, fourierU, fourierE, besselJ, besselZero };

  /* ---------------- 4. characteristics and the type of a second-order equation ---------------- */
  const TYPENAME = [['hyperbolic', '双曲型'], ['parabolic', '放物型'], ['elliptic', '楕円型']];
  D['pde-characteristics'] = {
    render(ctx, v) {
      const B = Math.round(v.B * 10) / 10, C = Math.round(v.C * 10) / 10, K = classify(B, C), u = charSol(B, C), TM = 3, XL = 6;
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), K.type === 2
        ? T(tx`No real characteristics. Hadamard's data \(u=${HEPS}\cos ${HK}x\), \(u_t=0\) at \(t=0\): each row is scaled to its own size, which grows like \(e^{${HK}\beta t}\).`, tx`実の特性線はありません。アダマールのデータ \(t=0\) で \(u=${HEPS}\cos ${HK}x\)、\(u_t=0\)：各行はその大きさで規格化しており、大きさは \(e^{${HK}\beta t}\) のように増えます。`)
        : T(tx`The solution \(u(x,t)\) for a bump released from rest, time running up, with the characteristics \(x-\lambda t=\text{const}\)`, tx`静かに放した山の解 \(u(x,t)\)（時間は上向き）と特性線 \(x-\lambda t=\text{一定}\)`));
      let big = 0;
      const f = L.fig(c1, { x: [-XL, XL], y: [0, TM], aspect: 0.78, maxH: 380, grid: false, xlabel: tx`\(x\)`, ylabel: tx`\(t\)` });
      if (K.type === 2) {
        const amp = (t) => { let M = 1e-300; for (let i = 0; i <= 240; i++) M = Math.max(M, Math.abs(u(-Math.PI / HK + (2 * Math.PI / HK) * i / 240, t))); return M; };
        const ampRow = L.seq(61, (j) => amp(TM * j / 60));
        f.raster((x, t) => L.clamp(u(x, t) / ampRow[Math.round(L.clamp(t / TM, 0, 1) * 60)], -1, 1) * 0.9, { cmap: 'div', res: 3 });
        big = ampRow[60];
      } else {
        let M = 0; for (let i = 0; i <= 60; i++) for (let j = 0; j <= 30; j++) M = Math.max(M, Math.abs(u(-XL + 2 * XL * i / 60, TM * j / 30)));
        f.raster((x, t) => u(x, t) / M * 0.95, { cmap: 'div', res: 3 });
        K.lam.forEach((l, fam) => {
          for (let x0 = -XL; x0 <= XL; x0 += 1) f.line([[x0, 0], [x0 + l * TM, TM]], { c: x0 === 0 ? 'hl' : fam ? 'c4' : 'c1', w: x0 === 0 ? 2.4 : 1.1, op: x0 === 0 ? 1 : 0.75 });
          const xe = L.clamp(l * TM, -XL + 0.6, XL - 0.6);
          f.text(xe, TM, tx`\(\lambda_{${K.type === 1 ? '' : fam ? '-' : '+'}}=${nm(l, 2)}\)`, { dy: 16, dx: fam ? -6 : 6, anchor: fam ? 'end' : 'start', small: true, c: fam ? 'c4' : 'c1', layer: 'main' });
        });
      }
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The \((B,C)\) plane: the parabola \(C=B^2/4\) separates hyperbolic from elliptic. Drag the point.`, tx`\((B,C)\) 平面：放物線 \(C=B^2/4\) が双曲型と楕円型を分けます。点をドラッグしてください。`));
      const g = L.fig(c2, { x: [-3, 3], y: [-4, 3], aspect: 0.78, maxH: 380, xlabel: tx`\(B\)`, ylabel: tx`\(C\)` });
      const par = L.sample(-3, 3, 120, (b) => b * b / 4);
      g.poly([...par, [3, 3], [-3, 3]], { c: 'c3', fo: 0.16, w: 0 });
      g.poly([...par, [3, -4], [-3, -4]], { c: 'c1', fo: 0.1, w: 0 });
      g.line(par, { c: 'ink', w: 2 });
      g.text(0, 2.4, T('elliptic', '楕円型'), { small: true, c: 'c3', layer: 'main' });
      g.text(-1.9, -2.6, T('hyperbolic', '双曲型'), { small: true, c: 'c1', layer: 'main' });
      g.text(2.25, 1.27, T('parabolic', '放物型'), { small: true, anchor: 'end', dx: -10, layer: 'main' });
      [[0, -1, T('wave', '波動')], [0, 1, T('Laplace', 'ラプラス')], [2, 1, '']].forEach(([b, c, s]) => { g.dot(b, c, { c: 'ink', r: 3.4, hollow: true }); if (s) g.text(b, c, s, { dx: 8, anchor: 'start', dy: 4, small: true, c: 'muted', layer: 'main' }); });
      g.handle(B, C, { c: 'hl', bounds: [-3, 3, -4, 3], label: T('(B, C)', '(B, C)'), onDrag: (x, y) => { ctx.set('B', x, true); ctx.set('C', y); } });
      L.legend(ctx.host, K.type === 2 ? [{ kind: 'fill', c: 'pos', label: tx`\(u>0\)` }, { kind: 'fill', c: 'neg', label: tx`\(u<0\)` }] : [{ kind: 'fill', c: 'pos', label: tx`\(u>0\)` }, { kind: 'fill', c: 'neg', label: tx`\(u<0\)` }, { c: 'c1', label: T(tx`characteristics \(x-\lambda_+t=\text{const}\)`, tx`特性線 \(x-\lambda_+t=\text{一定}\)`) }].concat(K.type === 0 ? [{ c: 'c4', label: T(tx`characteristics \(x-\lambda_-t=\text{const}\)`, tx`特性線 \(x-\lambda_-t=\text{一定}\)`) }] : []).concat([{ c: 'hl', label: T('characteristics through the center of the bump', '山の中心を通る特性線') }]));
      const items = [{ k: T('type', '型'), v: T(...TYPENAME[K.type]), tone: 'key' }, { k: tx`\(\Delta=B^2-4C\)`, v: fmt(B * B - 4 * C, 3) }];
      if (K.type === 0) items.push({ k: tx`\(\lambda_\pm\)`, v: `${fmt(K.lam[0], 3)}, ${fmt(K.lam[1], 3)}` }, { k: T('weights of the two pieces', '2つの部分の重み'), v: `${fmt(-K.lam[1] / (K.lam[0] - K.lam[1]), 3)}, ${fmt(K.lam[0] / (K.lam[0] - K.lam[1]), 3)}` });
      else if (K.type === 1) items.push({ k: tx`\(\lambda\)`, v: fmt(K.lam[0], 3) });
      else items.push({ k: tx`\(\lambda=\alpha\pm i\beta\)`, v: `${fmt(K.alpha, 3)} ± ${fmt(K.beta, 3)}i` }, { k: T(tx`largest \(|u|\) at \(t=${TM}\)`, tx`\(t=${TM}\) での \(|u|\) の最大値`), v: fmt(big, 4) }, { k: T(tx`growth factor per unit time \(e^{${HK}\beta}\)`, tx`単位時間あたりの増大率 \(e^{${HK}\beta}\)`), v: fmt(Math.exp(HK * K.beta), 4), tone: 'warn' });
      ctx.readout(items, [T(tx`Two real speeds: the operator factors as \((\partial_t+\lambda_+\partial_x)(\partial_t+\lambda_-\partial_x)\), and each factor is a transport equation with its own characteristics.`, tx`実の速さが2つあります。作用素は \((\partial_t+\lambda_+\partial_x)(\partial_t+\lambda_-\partial_x)\) と因数分解され、各因子はそれぞれの特性線をもつ輸送方程式です。`), T(tx`One speed: the operator is a perfect square \((\partial_t+\lambda\partial_x)^2\), and the bump drifts while a term \(\lambda t f'\) grows linearly.`, tx`速さは1つです。作用素は完全平方 \((\partial_t+\lambda\partial_x)^2\) で、山は流されながら、項 \(\lambda t f'\) が線形に増えます。`), T(tx`No real speeds: data of frequency \(k\) are amplified by \(e^{k\beta t}\), so the higher the frequency, the faster the blow-up.`, tx`実の速さはありません。振動数 \(k\) のデータは \(e^{k\beta t}\) 倍に増幅されるので、振動数が高いほど速く発散します。`)][K.type]);
    },
  };

  /* ---------------- 5. separation of variables: a Fourier sine series that cools ---------------- */
  D['pde-fourier'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const sh = Math.round(v.shape), N = Math.round(v.N), S0 = SHAPES[sh];
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1), cap2 = L.h('p', 'lab-cap', c2);
      const f = L.fig(c1, { x: [0, Math.PI], y: [-0.25, 1.3], aspect: 0.78, maxH: 380, xlabel: tx`\(x\)`, ylabel: tx`\(u\)`, piX: true });
      f.hline(0, { c: 'ink', w: 1, op: 0.5, layer: 'under' });
      f.line(L.sample(0, Math.PI, 400, S0.f), { c: 'muted', w: 1.6, dash: '5 4', layer: 'under' });
      f.layers.dyn = f.group('main');
      const bmax = Math.max(...L.seq(N, (i) => Math.abs(S0.b(i + 1)))) * 1.15 || 1;
      const g = L.fig(c2, { x: [0.3, N + 0.7], y: [-bmax * 0.5, bmax], aspect: 0.78, maxH: 380, xlabel: T(tx`mode \(n\)`, tx`モード \(n\)`), ylabel: tx`\(b_ne^{-n^2t}\)`, ticksX: L.seq(N, (i) => [i + 1, N > 20 && (i % 5) !== 4 && i ? '' : String(i + 1)]) });
      g.hline(0, { c: 'ink', w: 1, op: 0.5, layer: 'under' });
      L.seq(N, (i) => { const b = S0.b(i + 1); if (Math.abs(b) > 1e-12) g.rect(i + 1 - 0.36, Math.min(0, b), 0.72, Math.abs(b), { c: 'muted', fo: 0, w: 1, dash: '3 3', layer: 'under' }); });
      g.layers.dyn = g.group('main');
      let last = null;
      const draw = (t) => {
        f.clear('dyn'); g.clear('dyn');
        const pts = L.sample(0, Math.PI, 500, (x) => fourierU(sh, N, t, x));
        f.area(pts, { c: 'c1', fo: 0.14, layer: 'dyn' });
        f.line(pts, { c: 'c1', w: 2.8, layer: 'dyn' });
        let im = 0; pts.forEach((p, i) => { if (p[1] > pts[im][1]) im = i; });
        f.dot(pts[im][0], pts[im][1], { c: 'hl', r: 5.5, layer: 'dyn' });
        L.seq(N, (i) => { const n = i + 1, b = S0.b(n) * Math.exp(-n * n * t); if (Math.abs(b) > 1e-12) g.rect(n - 0.3, Math.min(0, b), 0.6, Math.abs(b), { c: 'c1', fo: 0.45, w: 1, layer: 'dyn' }); });
        last = { t, max: pts[im][1] };
        const E = fourierE(sh, N, t), E0 = fourierE(sh, N, 0);
        ctx.readout([
          { k: tx`\(\max u\)`, v: fmt(last.max, 4), tone: last.max <= 1 + 1e-9 ? 'good' : 'warn' },
          { k: tx`\(\max f\)`, v: '1' },
          { k: tx`\(E(t)=\int_0^\pi u^2\,dx\)`, v: fmt(E, 4), tone: 'key' },
          { k: T(tx`\(E(0)\) captured by \(${N}\) modes`, tx`\(${N}\) 個のモードがとらえる \(E(0)\)`), v: `${fmt(100 * E0 / S0.E0, 3)}%` },
        ], t < 0.005 && sh === 0 && N > 3 ? T(tx`At \(t=0\) the partial sum overshoots the jump: the Gibbs phenomenon. The overshoot never shrinks as \(N\) grows; it only narrows.`, tx`\(t=0\) では部分和が跳びを行き過ぎます。ギブズ現象です。行き過ぎは \(N\) を増やしても小さくならず、幅が狭くなるだけです。`)
          : T(tx`The energy only decreases, \(E'=-2\int u_x^2\,dx\le0\), and \(\max u\) stays below its initial value: the maximum principle.`, tx`エネルギーは減る一方で \(E'=-2\int u_x^2\,dx\le0\) です。\(\max u\) は初期値を超えません。最大値原理です。`));
        L.setText(cap1, T(tx`Sum of the first \(${N}\) modes at \(t=${nm(t, 2)}\), over the initial temperature (dashed)`, tx`\(t=${nm(t, 2)}\) での最初の \(${N}\) 個のモードの和と初期温度（破線）`));
      };
      L.setText(cap2, T(tx`Each coefficient \(b_n\) (dashed outline) and what survives at time \(t\), \(b_ne^{-n^2t}\)`, tx`各係数 \(b_n\)（破線の枠）と時刻 \(t\) で残っている部分 \(b_ne^{-n^2t}\)`));
      const rate = 0.12, TMX = 1;
      ctx.state.anim = L.animator(ctx.host, (dt, t, lab) => {
        const tt = Math.min(TMX, t * rate);
        draw(tt);
        lab.textContent = `t = ${tt.toFixed(2)}`;
        if (dt > 0) ctx.set('time', Math.round(tt * 100) / 100, true);
        return tt < TMX;
      }, { autoplay: false, once: true, initialT: v.time / rate, playLabel: T('Play the cooling', '冷却を再生') });
      L.legend(ctx.host, [{ c: 'muted', dash: true, label: T(tx`initial temperature \(f\)`, tx`初期温度 \(f\)`) }, { c: 'c1', label: T(tx`partial sum \(\sum_{n\le N}b_ne^{-n^2t}\sin nx\)`, tx`部分和 \(\sum_{n\le N}b_ne^{-n^2t}\sin nx\)`) }, { kind: 'dot', c: 'hl', label: T('hottest point', '最も熱い点') }]);
    },
  };

  /* ---------------- 6. a vibrating drum (3D): Bessel modes of a clamped circular membrane ---------------- */
  const DA = 1.4, DAMP = 0.3, NR = 40, NT = 96;
  const drumMode = (m, n) => { const j = besselZero(m, n), R = L.seq(NR + 1, (i) => besselJ(m, j * i / NR)); const Rmax = Math.max(...R.map(Math.abs)); return { m, n, j, R, Rmax, at: (rr) => { const f = L.clamp(rr, 0, 1) * NR, i = Math.min(NR - 1, Math.floor(f)), a = f - i; return R[i] * (1 - a) + R[i + 1] * a; } }; };
  function drumSide(host, md, pr) {
    host.replaceChildren();
    const j01 = besselZero(0, 1);
    L.setText(L.h('p', 'lab-cap', host), T(tx`Radial profile \(J_${md.m}(j_{${md.m}${md.n}}r/a)\); dots mark the nodal circles, the gold line the probe`, tx`動径方向の形 \(J_${md.m}(j_{${md.m}${md.n}}r/a)\)。点は節円、金色の線は探針の位置です`));
    const f = L.fig(host, { x: [0, 1], y: [-0.7, 1.05], aspect: 0.5, maxH: 220, xlabel: tx`\(r/a\)` });
    f.hline(0, { c: 'ink', w: 1, op: 0.5, layer: 'under' });
    f.line(L.sample(0, 1, 200, (r) => besselJ(md.m, md.j * r)), { c: 'c1', w: 2.6 });
    for (let k = 1; k <= md.n; k++) f.dot(besselZero(md.m, k) / md.j, 0, { c: k === md.n ? 'ink' : 'c2', r: 4.5 });
    f.vline(pr, { c: 'hl', w: 2 });
    L.setText(L.h('p', 'lab-cap', host), T(tx`Frequencies \(f_{mn}/f_{01}\) of the first modes, against a string's whole-number overtones`, tx`最初のいくつかのモードの振動数 \(f_{mn}/f_{01}\) と、弦の整数倍の倍音`));
    const g = L.fig(host, { x: [0.6, 7.2], y: [-1.6, 4.6], aspect: 0.5, maxH: 220, xlabel: tx`\(f/f_{01}\)`, ticksY: [[-1, ''], [0, 'm=0'], [1, 'm=1'], [2, 'm=2'], [3, 'm=3'], [4, 'm=4']] });
    g.text(7.1, -1, T('string', '弦'), { anchor: 'end', dy: -8, small: true, c: 'muted', layer: 'main' });
    for (let k = 1; k <= 7; k++) { g.vline(k, { c: 'muted', w: 1, dash: '3 4', layer: 'under' }); g.dot(k, -1, { c: 'muted', r: 3.5 }); }
    for (let m = 0; m <= 4; m++) for (let n = 1; n <= 3; n++) { const r = besselZero(m, n) / j01; if (r < 7.2) g.dot(r, m, { c: m === md.m && n === md.n ? 'hl' : 'c1', r: m === md.m && n === md.n ? 6.5 : 3.8 }); }
  }
  D['pde-drum'] = {
    three: true,
    render(ctx, v) {
      ctx.state.anim?.stop();
      const st = ctx.state, m = Math.round(v.m), n = Math.round(v.n), md = drumMode(m, n), j01 = besselZero(0, 1);
      if (!st.probe) st.probe = [0.55 * DA, 0.25 * DA];
      const pr = Math.hypot(...st.probe) / DA, pth = Math.atan2(st.probe[1], st.probe[0]), pamp = md.at(pr) * Math.cos(m * pth);
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1, '');
        st.v3 = L.h('div', '', st.c1);
        st.g2 = L.h('div', '', st.c2);
        st.animHost = L.h('div', '', st.frame);
        st.leg = L.h('div', '', st.frame);
      }
      L.setText(st.cap1, T(tx`Mode \((${m},${n})\): ${m} nodal diameter${m === 1 ? '' : 's'} and ${n - 1} nodal circle${n === 2 ? '' : 's'} (dark lines), displacement exaggerated. Drag the gold probe over the drumhead.`, tx`モード \((${m},${n})\)：節直径 ${m} 本と節円 ${n - 1} 個（濃い線）。変位は誇張しています。金色の探針を皮の上でドラッグしてください。`));
      drumSide(st.g2, md, pr);
      st.leg.replaceChildren();
      L.legend(st.leg, [{ kind: 'fill', c: 'pos', label: T('membrane above rest', '静止位置より上') }, { kind: 'fill', c: 'neg', label: T('membrane below rest', '静止位置より下') }, { c: 'ink', label: T('nodal lines', '節線') }, { kind: 'dot', c: 'hl', label: T('probe and current mode', '探針と現在のモード') }]);
      ctx.readout([
        { k: tx`\(j_{${m}${n}}\)`, v: fmt(md.j, 5), tone: 'key' },
        { k: tx`\(f_{${m}${n}}/f_{01}\)`, v: fmt(md.j / j01, 4) },
        { k: T('nodal diameters, circles', '節直径、節円'), v: `${m}, ${n - 1}` },
        { k: T(tx`probe at \(r/a=${nm(pr, 2)}\): amplitude`, tx`\(r/a=${nm(pr, 2)}\) の探針：振幅`), v: fmt(pamp, 3) },
      ], Math.abs(pamp) < 0.02 ? T('The probe sits on a nodal line: this point barely moves in this mode.', '探針は節線の上にあり、このモードではこの点はほとんど動きません。') : T(tx`The probe's amplitude is \(J_m(j_{mn}r/a)\cos m\theta\), in units of the drum's overall amplitude; points of opposite sign move in opposite directions.`, tx`探針の振幅は \(J_m(j_{mn}r/a)\cos m\theta\) で、太鼓全体の振幅を単位としています。符号が逆の点は逆向きに動きます。`));
      const disp = (rr, th, ph) => DAMP * md.at(rr) / md.Rmax * Math.cos(m * th) * ph;
      const nodal = () => { const segs = []; for (let k = 1; k < n; k++) { const rk = besselZero(m, k) / md.j * DA; for (let i = 0; i < 96; i++) { const a = i / 96 * L.TAU, b = (i + 1) / 96 * L.TAU; segs.push([[rk * Math.cos(a), rk * Math.sin(a), 0.006], [rk * Math.cos(b), rk * Math.sin(b), 0.006]]); } } for (let k = 0; k < m; k++) { const a = (2 * k + 1) * Math.PI / (2 * m); segs.push([[-DA * Math.cos(a), -DA * Math.sin(a), 0.006], [DA * Math.cos(a), DA * Math.sin(a), 0.006]]); } return segs; };
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.8, maxH: 480, camera: [2.6, -3.4, 2.6], target: [0, 0, -0.3], fov: 36,
        init(S) {
          st.flat = false; st.S = S;
          const THREE = S.THREE;
          const shellMat = S.mat('#8a2b25', { rough: 0.3, coat: 0.8 }), chrome = S.mat('#d6dadf', { metal: 0.95, rough: 0.18 });
          const shell = new THREE.Mesh(new THREE.CylinderGeometry(DA, DA, 0.9, 120, 1, true), shellMat); shell.rotation.x = Math.PI / 2; shell.position.z = -0.47; S.add(shell);
          [0.015, -0.93].forEach((z) => { const h = new THREE.Mesh(new THREE.TorusGeometry(DA + 0.02, 0.035, 16, 120), chrome); h.position.z = z; S.add(h); });
          for (let k = 0; k < 8; k++) {
            const a = k / 8 * L.TAU + Math.PI / 8, c = Math.cos(a), s = Math.sin(a);
            const lug = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.2), chrome); lug.position.set((DA + 0.035) * c, (DA + 0.035) * s, -0.42); lug.rotation.z = a; S.add(lug);
            const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.36, 10), chrome); rod.rotation.x = Math.PI / 2; rod.position.set((DA + 0.05) * c, (DA + 0.05) * s, -0.15); S.add(rod);
          }
          st.mem = S.surface((rr, th) => [DA * rr * Math.cos(th), DA * rr * Math.sin(th), 0], { u: [0, 1], v: [0, L.TAU], nu: NR, nv: NT, colour: () => S.colour('plate'), rough: 0.6, coat: 0.15 });
          st.nod = S.lines([], { c: 'ink', opacity: 0.85, w: 2 });
          st.ph = 1;
          st.setMem = (ph) => { st.ph = ph; st.mem.update((rr, th) => [DA * rr * Math.cos(th), DA * rr * Math.sin(th), disp(rr, th, ph)], (rr, th, p) => S.cmap.div(Math.sign(p[2]) * Math.pow(Math.abs(p[2]) / DAMP, 0.6))); S.invalidate(); };
          st.hp = S.handle([st.probe[0], st.probe[1], 0.05], { c: 'hl', r: 0.06, plane: [[0, 0, 1], [0, 0, 0.05]], onDrag: (q) => { const r = Math.hypot(q.x, q.y), k = r > 0.95 * DA ? 0.95 * DA / r : 1; st.probe = [q.x * k, q.y * k]; ctx.redraw(); return [q.x * k, q.y * k, 0.05]; } });
        },
        update(S) {
          st.setMem(1);
          st.nod.update(nodal());
          const z = disp(pr, pth, 1);
          st.hp.at([st.probe[0], st.probe[1], z + 0.05]); st.hp.userData.handle.plane = [[0, 0, 1], [0, 0, z + 0.05]];
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const f = L.fig(st.v3, { x: [-DA, DA], y: [-DA, DA], equal: true, maxH: 420, axes: false });
          f.raster((x, y) => { const r = Math.hypot(x, y) / DA; return r > 1 ? 0 : md.at(r) * Math.cos(m * Math.atan2(y, x)); }, { cmap: 'div' });
          f.circle(0, 0, DA, { c: 'ink', w: 2.4 });
          for (const [a, b] of nodal()) f.seg([a[0], a[1]], [b[0], b[1]], { c: 'ink', w: 1.6 });
          f.handle(st.probe[0], st.probe[1], { c: 'hl', bounds: [-DA, DA, -DA, DA], onDrag: (x, y) => { const r = Math.hypot(x, y), k = r > 0.95 * DA ? 0.95 * DA / r : 1; st.probe = [x * k, y * k]; setTimeout(() => ctx.redraw(), 0); } });
        },
      });
      // Play: a few cycles of the vibration at a slowed-down frequency proportional to j_mn, ending at the rest frame shown
      st.animHost.replaceChildren();
      const w = 2 * Math.PI * 0.6 * md.j / j01, TP = 6;
      st.anim = L.animator(st.animHost, (dt, t) => {
        if (!st.S || st.flat || !st.setMem) return false;
        const done = t >= TP; st.setMem(done ? 1 : Math.cos(w * t));
        return !done;
      }, { autoplay: false, once: true, initialT: 1e6, playLabel: T('Strike the drum', '太鼓をたたく') });
    },
  };
})();
