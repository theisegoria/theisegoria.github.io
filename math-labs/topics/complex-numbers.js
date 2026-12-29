'use strict';
(() => {
  const L = window.Lab, T = L.T, clamp = L.clamp, tx = String.raw;
  const D = (window.LabDefs = window.LabDefs || {});
  const PI = Math.PI, TAU = 2 * PI, rad = (d) => (d * PI) / 180, deg = (r) => (r * 180) / PI;
  const nt = (x, d = 3) => (Math.abs(x) < 0.5 * 10 ** -d ? (0).toFixed(d) : x.toFixed(d));

  /* ================= models ================= */
  const mul = (z, w) => [z[0] * w[0] - z[1] * w[1], z[0] * w[1] + z[1] * w[0]];
  const conj = (z) => [z[0], -z[1]];
  const abs = (z) => Math.hypot(z[0], z[1]);
  const arg = (z) => Math.atan2(z[1], z[0]);
  const div = (z, w) => { const q = mul(z, conj(w)), m = w[0] * w[0] + w[1] * w[1]; return [q[0] / m, q[1] / m]; };
  const polar = (r, t) => [r * Math.cos(t), r * Math.sin(t)];
  const cexp = (z) => polar(Math.exp(z[0]), z[1]);
  const cpow = (z, n) => { let p = [1, 0]; for (let i = 0; i < n; i++) p = mul(p, z); return p; };
  // the chain (1 + x/n)^k, k = 0 .. n, for the complex number x
  const steps = (x, n) => { const f = [1 + x[0] / n, x[1] / n], out = [[1, 0]]; for (let i = 0; i < n; i++) out.push(mul(out[i], f)); return out; };
  const roots = (a, n) => { const r = abs(a) ** (1 / n), t = arg(a); return Array.from({ length: n }, (_, k) => polar(r, (t + TAU * k) / n)); };
  const miss = (z, a, n) => { const p = cpow(z, n); return Math.hypot(p[0] - a[0], p[1] - a[1]); };
  (window.LabModels = window.LabModels || {})['complex-numbers'] = { mul, conj, abs, arg, div, polar, cexp, cpow, steps, roots, miss };

  /* ================= shared drawing ================= */
  const isFlat = () => /[?&]flat\b/.test(location.search);
  const cx = (z, d = 2) => { const a = nt(z[0], d), b = nt(Math.abs(z[1]), d); return `${a} ${z[1] < 0 && Number(b) ? '-' : '+'} ${b}\\,i`; };
  const dg = (t) => { const d = deg(t); return nt(d, 1); };
  function frame(ctx) {
    const st = ctx.state; if (st.frame && st.frame.isConnected) return;
    ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host);
    st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame); st.ah = L.h('div', '', st.frame);
    const row = L.h('div', 'lab-row', st.frame), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
    st.cap2 = L.h('p', 'lab-cap', c1); st.g2 = L.h('div', '', c1); st.cap3 = L.h('p', 'lab-cap', c2); st.g3 = L.h('div', '', c2);
    st.leg = L.h('div', '', st.frame);
  }

  /* ================= 1. multiplying (2D) ================= */
  const HOUSE = [[0, 0], [0.6, 0], [0.6, 0.45], [0.3, 0.75], [0, 0.45]], DOOR = [[0.12, 0], [0.12, 0.28], [0.28, 0.28], [0.28, 0]];
  D['cn-multiply'] = {
    render(ctx, v) {
      const z = [v.a, v.b], w = [v.c, v.d], q = mul(z, w), R = 3.1;
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Drag \(z\) and \(w\). The shaded triangle on \(0,w,zw\) is the one on \(0,1,z\), turned and scaled by \(w\).`, tx`\(z\) と \(w\) をドラッグできます。\(0,w,zw\) を頂点とする三角形は、\(0,1,z\) の三角形を \(w\) で回して拡大したものです。`));
      const f = L.fig(c1, { x: [-R, R], y: [-R, R], equal: true, maxH: 470, xlabel: T('real part', '実部'), ylabel: T('imaginary part', '虚部') });
      f.circle(0, 0, 1, { c: 'muted', w: 1.1, dash: '3 4', layer: 'under' });
      f.poly([[0, 0], [1, 0], z], { c: 'c1', fill: 'c1', fo: 0.16, w: 1 }); f.poly([[0, 0], w, q], { c: 'hl', fill: 'hl', fo: 0.18, w: 1 });
      const arc = (r, t0, t1, c, wd = 2) => f.line(L.sample(t0, t1, 40, (t) => polar(r, t)), { c, w: wd });
      const tz = arg(z), tw = arg(w);
      if (abs(z) > 0.05) arc(0.42, 0, tz, 'c1'); if (abs(w) > 0.05) { arc(0.56, 0, tw, 'c2'); arc(0.7, tw, tw + tz, 'c1'); }
      f.arrow([0, 0], z, { c: 'c1', w: 2.6 }); f.arrow([0, 0], w, { c: 'c2', w: 2.6 }); f.arrow([0, 0], q, { c: 'hl', w: 3.2 });
      f.dot(1, 0, { c: 'ink', r: 4, layer: 'main' }); f.text(1, 0, tx`\(1\)`, { dy: 18, small: true, layer: 'main' }); f.dot(0, 1, { c: 'ink', r: 4, layer: 'main' }); f.text(0, 1, tx`\(i\)`, { dx: -10, dy: 2, small: true, layer: 'main' });
      const lab = (p, s, c) => { const m = abs(p) || 1; f.text(clamp(p[0] + (0.3 * p[0]) / m, -R + 0.25, R - 0.3), clamp(p[1] + (0.3 * p[1]) / m, -R + 0.2, R - 0.25), s, { c, dy: 5 }); };
      lab(z, tx`\(z\)`, 'c1'); lab(w, tx`\(w\)`, 'c2'); if (Math.max(Math.abs(q[0]), Math.abs(q[1])) < R) lab(q, tx`\(zw\)`, 'hl');
      f.handle(z[0], z[1], { c: 'c1', r: 8, label: 'z', bounds: [-2, 2, -2, 2], onDrag: (x, y) => { ctx.set('a', x, true); ctx.set('b', y); } });
      f.handle(w[0], w[1], { c: 'c2', r: 8, label: 'w', bounds: [-2, 2, -2, 2], onDrag: (x, y) => { ctx.set('c', x, true); ctx.set('d', y); } });

      L.setText(L.h('p', 'lab-cap', c2), T(tx`The whole plane multiplied by \(z\). The gray grid and house are where they were before. No square becomes slanted: it is turned by \(${dg(tz)}^\circ\) and scaled by \(${nt(abs(z), 2)}\).`, tx`平面全体に \(z\) を掛けた図です。灰色のます目と家は掛ける前のものです。正方形はゆがまず、\(${dg(tz)}^\circ\) 回って \(${nt(abs(z), 2)}\) 倍になります。`));
      const g = L.fig(c2, { x: [-R, R], y: [-R, R], equal: true, maxH: 470, grid: false, xlabel: T('real part', '実部'), ylabel: T('imaginary part', '虚部') });
      for (let k = -2; k <= 2; k++) { g.seg([k, -2], [k, 2], { c: 'muted', w: 1, op: 0.4 }); g.seg([-2, k], [2, k], { c: 'muted', w: 1, op: 0.4 }); }
      for (let k = -2; k <= 2; k++) { g.seg(mul(z, [k, -2]), mul(z, [k, 2]), { c: 'c1', w: k ? 1.1 : 2, op: 0.75 }); g.seg(mul(z, [-2, k]), mul(z, [2, k]), { c: 'c1', w: k ? 1.1 : 2, op: 0.75 }); }
      const at = (P, m) => P.map((p) => { const s = [p[0] + 1, p[1] + 1]; return m ? mul(z, s) : s; });
      g.poly(at(HOUSE), { c: 'muted', fill: 'muted', fo: 0.22, w: 1.4 }); g.poly(at(DOOR), { c: 'muted', fill: 'plate', fo: 1, w: 1 }); g.poly(at(HOUSE, 1), { c: 'hl', fill: 'hl', fo: 0.35, w: 2 }); g.poly(at(DOOR, 1), { c: 'hl', fill: 'plate', fo: 1, w: 1.4 });
      g.dot(z[0], z[1], { c: 'c1', r: 5 }); g.text(z[0], z[1], tx`\(z\cdot1\)`, { dx: 8, dy: -8, anchor: 'start', small: true, c: 'c1' });
      const zi = mul(z, [0, 1]); g.dot(zi[0], zi[1], { c: 'c1', r: 5 }); g.text(zi[0], zi[1], tx`\(z\cdot i\)`, { dx: -8, dy: -8, anchor: 'end', small: true, c: 'c1' });
      L.legend(ctx.host, [{ c: 'c1', label: tx`\(z\)` }, { c: 'c2', label: tx`\(w\)` }, { c: 'hl', label: T(tx`the product \(zw\)`, tx`積 \(zw\)`) }, { c: 'muted', dash: true, label: T(tx`the circle of length \(1\)`, tx`長さ \(1\) の円`) }]);
      let sum = tz + tw, turns = 0; if (sum > PI + 1e-9) turns = -1; if (sum <= -PI - 1e-9) turns = 1;
      const zero = abs(z) < 1e-9 || abs(w) < 1e-9;
      ctx.readout([
        { k: tx`\(zw\)`, v: `\\(${cx(q, 4)}\\)`, tone: 'key' },
        { k: tx`\(|z|\,|w|=|zw|\)`, v: `\\(${nt(abs(z), 3)}\\times${nt(abs(w), 3)}=${nt(abs(q), 3)}\\)` },
        { k: tx`\(\arg z+\arg w\)`, v: zero ? T('no angle', '角なし') : `\\(${dg(tz)}^\\circ+(${dg(tw)}^\\circ)=${dg(sum)}^\\circ\\)` },
        { k: T(tx`dividing, \(z/w\)`, tx`割り算 \(z/w\)`), v: abs(w) < 1e-9 ? T('not defined', '定義されません') : `\\(${cx(div(z, w), 3)}\\)` },
      ], zero ? T('Zero has no direction, and multiplying by it sends the whole plane to one point.', '0 には向きがなく、0 を掛けると平面全体が 1 点に集まります。')
        : turns ? T(tx`The angles add to more than half a turn, so the same direction is usually written as \(${dg(sum + turns * TAU)}^\circ\).`, tx`角の和が半回転を超えたので、同じ向きを普通は \(${dg(sum + turns * TAU)}^\circ\) と書きます。`)
          : T('The two angles add and the two lengths multiply.', '2 つの角は足され、2 つの長さは掛けられます。'));
    },
  };

  /* ================= 2. Euler's formula (3D) ================= */
  const TT = 2 * TAU;                                                         // two turns
  D['cn-euler'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, s = clamp(v.s, -0.3, 0.05), n = Math.round(clamp(v.n, 1, 40));
      frame(ctx); st.t = clamp(v.t, 0, 12.56); st.p2 = { s, n };
      const phone = (ctx.host.clientWidth || 900) < 560, big = Math.max(1, Math.exp(s * TT)), K = 0.92 / big;
      const Z = (t) => cexp([s * t, t]), X = (t) => (t - TT / 2) * 0.36, P = (t) => { const z = Z(t); return [X(t), K * z[0], K * z[1]]; };
      const FL = -1.12, BK = 1.12;
      (st.capA = () => { const flat = st.flat || isFlat(); L.setText(st.cap1, T(tx`The point \(e^{(\sigma+i)t}\) drawn along a time axis: a coil of wire. ${flat ? '' : 'Drag the gold bead. '}Its shadow on the floor is the real part, \(e^{\sigma t}\cos t\), and its shadow on the back wall is the imaginary part, \(e^{\sigma t}\sin t\).${big > 1.001 ? ' The coil is drawn smaller here so that it fits.' : ''}`,
        tx`点 \(e^{(\sigma+i)t}\) を時間の軸に沿って描いた、針金のコイルです。${flat ? '' : '金色の玉をドラッグできます。'}床に落ちる影は実部 \(e^{\sigma t}\cos t\)、奥の壁に落ちる影は虚部 \(e^{\sigma t}\sin t\) です。${big > 1.001 ? '枠に収まるように、コイルを縮めて描いています。' : ''}`)); })();
      L.setText(st.cap2, T(tx`The same motion seen end on, in the plane. The teal arrow is the velocity: for \(\sigma=0\) it is \(i\) times the gold arrow. The orange chain is the product of \(${n}\) equal factors \(1+(\sigma+i)t/${n}\).`, tx`同じ動きを軸の方向から見た、平面の図です。緑の矢印は速度で、\(\sigma=0\) なら金色の矢印の \(i\) 倍です。オレンジの折れ線は、\(${n}\) 個の等しい因子 \(1+(\sigma+i)t/${n}\) の積です。`));
      L.setText(st.cap3, T('The two shadows as graphs against time.', '2 つの影を時間に対するグラフにしたものです。'));
      const drawPlane = () => {
        const t = st.t, z = Z(t), ch = steps([s * t, t], n), R = 1.95; st.g2.replaceChildren();
        const f = L.fig(st.g2, { x: [-R, R], y: [-R, R], equal: true, maxH: 380, xlabel: T('real part', '実部'), ylabel: T('imaginary part', '虚部') });
        f.circle(0, 0, 1, { c: 'muted', w: 1.1, dash: '3 4' }); f.line(L.sample(0, TT, 400, Z), { c: 'c1', w: 1.2, op: 0.45 }); f.line(L.sample(0, Math.max(t, 1e-3), 300, Z), { c: 'c1', w: 2.8 });
        if (n <= 14) for (const p of ch) f.seg([0, 0], p, { c: 'c2', w: 0.9, op: 0.45 }); f.line(ch, { c: 'c2', w: 2 }); if (n <= 24) for (const p of ch) f.dot(p[0], p[1], { c: 'c2', r: 2.8, layer: 'main' });
        const vel = mul([s, 1], z); f.arrow([0, 0], z, { c: 'hl', w: 3 }); f.arrow(z, [z[0] + 0.62 * vel[0], z[1] + 0.62 * vel[1]], { c: 'c3', w: 2.4 }); f.dot(z[0], z[1], { c: 'hl', r: 6 });
      };
      const drawGraph = () => {
        const t = st.t; st.g3.replaceChildren(); const m = Math.max(1.15, big * 1.08), f = L.fig(st.g3, { x: [0, TT], y: [-m, m], aspect: 0.95, maxH: 380, ticksX: [[0, '0'], [PI, 'π'], [TAU, '2π'], [3 * PI, '3π'], [TT, '4π']], xlabel: tx`\(t\)` });
        if (Math.abs(s) > 1e-9) for (const g of [1, -1]) f.line(L.sample(0, TT, 120, (u) => g * Math.exp(s * u)), { c: 'muted', w: 1.2, dash: '5 4' });
        f.line(L.sample(0, TT, 300, (u) => Z(u)[0]), { c: 'c4', w: 2.4 }); f.line(L.sample(0, TT, 300, (u) => Z(u)[1]), { c: 'c3', w: 2.4 }); f.vline(t, { c: 'hl', w: 1.4, dash: '3 3' }); const z = Z(t); f.dot(t, z[0], { c: 'c4', r: 5.5 }); f.dot(t, z[1], { c: 'c3', r: 5.5 });
      };
      const read = () => {
        const t = st.t, z = Z(t), ch = steps([s * t, t], n).at(-1);
        ctx.readout([
          { k: Math.abs(s) < 1e-9 ? tx`\(e^{it}\)` : tx`\(e^{(\sigma+i)t}\)`, v: `\\(${cx(z, 4)}\\)`, tone: 'key' },
          { k: T('length', '長さ'), v: `\\(${nt(abs(z), 4)}\\)` },
          { k: T('angle', '角'), v: `\\(${nt(deg(t), 1)}^\\circ\\)` },
          { k: T(tx`product of \(${n}\) factors`, tx`\(${n}\) 個の因子の積`), v: `\\(${cx(ch, 4)}\\)` },
          { k: T('it misses by', 'ずれ'), v: `\\(${nt(Math.hypot(ch[0] - z[0], ch[1] - z[1]), 4)}\\)`, tone: 'warn' },
        ], Math.abs(s) < 1e-9 ? T('The length stays 1: the motion is always sideways to the arrow.', '長さはずっと 1 です。動きがいつも矢印に対して横向きだからです。') : s < 0 ? T(tx`The swing dies away: it loses the factor \(e^{2\pi\sigma}=${nt(Math.exp(TAU * s), 3)}\) in each turn.`, tx`振れはしだいに小さくなり、1 回転ごとに \(e^{2\pi\sigma}=${nt(Math.exp(TAU * s), 3)}\) 倍になります。`) : T(tx`The swing grows: it gains the factor \(e^{2\pi\sigma}=${nt(Math.exp(TAU * s), 3)}\) in each turn.`, tx`振れはしだいに大きくなり、1 回転ごとに \(e^{2\pi\sigma}=${nt(Math.exp(TAU * s), 3)}\) 倍になります。`));
      };
      const apply = () => {
        const S = st.S3; if (!S || st.flat) return; const t = st.t, p = P(t);
        st.coil.update(L.seq(361, (i) => P((TT * i) / 360))); st.shF.update(L.seq(241, (i) => { const q = P((TT * i) / 240); return [q[0], q[1], FL + 0.012]; })); st.shB.update(L.seq(241, (i) => { const q = P((TT * i) / 240); return [q[0], BK - 0.012, q[2]]; }));
        st.bead.setPlane([0, -1, 0.0], [0, 0, 0]); st.bead.at(p); st.arm.set([X(t), 0, 0], [0, p[1], p[2]]); st.vel.set(p, [0.36 * 0.62, ...mul([s, 1], Z(t)).map((q) => 0.62 * K * q)]);
        st.dF.at([p[0], p[1], FL + 0.02]); st.dB.at([p[0], BK - 0.02, p[2]]); st.drop.update([[p, [p[0], p[1], FL + 0.02]], [p, [p[0], BK - 0.02, p[2]]]]); st.plane.position.x = X(t); st.ringU.update(L.seq(73, (i) => [X(t), K * Math.cos((TAU * i) / 72), K * Math.sin((TAU * i) / 72)]));
        S._floorZ = FL - 0.05; S.fitStage?.(); S.invalidate();
      };
      const drawFlat = () => { st.v3.replaceChildren(); const f = L.fig(st.v3, { x: [-3.2, 3.4], y: [-1.9, 2.1], equal: true, axes: false, grid: false, maxH: 420 }), q3 = (p) => [p[0] * 0.95 + p[1] * 0.42, p[2] + p[1] * 0.34]; const c = (F) => L.seq(241, (i) => q3(F(P((TT * i) / 240)))); f.poly([[-2.4, -BK, FL], [2.4, -BK, FL], [2.4, BK, FL], [-2.4, BK, FL]].map(q3), { c: 'muted', fill: 'muted', fo: 0.08 }); f.poly([[-2.4, BK, FL], [2.4, BK, FL], [2.4, BK, 1.2], [-2.4, BK, 1.2]].map(q3), { c: 'muted', fill: 'muted', fo: 0.05 }); f.line(c((p) => [p[0], p[1], FL]), { c: 'c4', w: 1.8 }); f.line(c((p) => [p[0], BK, p[2]]), { c: 'c3', w: 1.8 }); f.seg(q3([-2.5, 0, 0]), q3([2.6, 0, 0]), { c: 'muted', w: 1.4, arrow: true }); f.line(c((p) => p), { c: 'c1', w: 3.2 }); const p = P(st.t); f.seg(q3([p[0], 0, 0]), q3(p), { c: 'hl', w: 2.6 }); for (const [q, k] of [[[p[0], p[1], FL], 'c4'], [[p[0], BK, p[2]], 'c3']]) { f.seg(q3(p), q3(q), { c: 'muted', w: 1, dash: '3 3' }); f.dot(...q3(q), { c: k, r: 4.5 }); } f.dot(...q3(p), { c: 'hl', r: 7 }); };
      const show = () => { drawPlane(); drawGraph(); read(); if (st.flat) drawFlat(); else apply(); };
      st.anim?.stop(); st.ah.replaceChildren();
      st.anim = L.animator(st.ah, (dt, t, lab) => { if (dt > 0 || t > 0) { st.t = Math.min(12.56, t * 1.4); ctx.set('t', st.t, true); show(); } lab.textContent = `t = ${st.t.toFixed(2)}`; return t * 1.4 < 12.56; }, { autoplay: false, once: true, duration: 9, playLabel: T('Let time run', '時間を進める') });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: tx`\(e^{(\sigma+i)t}\)` }, { c: 'c4', label: T('real part, the shadow on the floor', '実部（床の影）') }, { c: 'c3', label: T('imaginary part, the shadow on the wall', '虚部（壁の影）') }, { c: 'c2', label: T(tx`\(${n}\) small steps`, tx`\(${n}\) 個の小さな歩み`) }]);
      drawPlane(); drawGraph(); read();
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.86 : 0.56, maxH: 520, camera: phone ? [4.4, -9.4, 4.4] : [2.9, -6.9, 3.0], target: [0.1, 0, -0.12], fov: 32,
        label: T('3D coil of wire along a time axis, with its shadows on the floor and the back wall. Drag to rotate; drag the gold bead.', '時間の軸に沿った針金のコイルと、床と壁に落ちたその影の 3D 図。ドラッグで回転、金色の玉もドラッグできます。'),
        init(S) {
          st.flat = false; st.S3 = S; const TH = S.THREE, slab = (sz, p) => { const m = new TH.Mesh(new TH.BoxGeometry(...sz), S.mat(S.dark ? '#4b4842' : '#d8d3c8', { rough: 0.95, coat: 0 })); m.position.set(...p); m.receiveShadow = true; S.add(m); return m; };
          slab([4.9, 2.36, 0.05], [0, 0, FL - 0.03]); slab([4.9, 0.05, 2.36], [0, BK + 0.03, 0.03]);
          const g = []; for (let k = 0; k <= 8; k++) { const x = X((TT * k) / 8); g.push([[x, -1.16, FL], [x, BK, FL]], [[x, BK, FL], [x, BK, 1.2]]); } g.push([[-2.4, 0, FL], [2.4, 0, FL]], [[-2.4, BK, 0], [2.4, BK, 0]]); S.lines(g, { c: 'muted', opacity: 0.45, w: 1.1 });
          S.arrow([-2.55, 0, 0], [5.25, 0, 0], { c: 'muted', r: 0.012, metal: 0.7 }); S.label(tx`\(t\)`, [2.78, 0, 0.02]);
          st.coil = S.tube([[0, 0, 0], [1, 0, 0]], { c: 'c1', r: 0.032, segments: 720, radial: 12 }); st.shF = S.tube([[0, 0, 0], [1, 0, 0]], { c: 'c4', r: 0.014, segments: 480, radial: 6 }); st.shB = S.tube([[0, 0, 0], [1, 0, 0]], { c: 'c3', r: 0.014, segments: 480, radial: 6 });
          st.plane = S.disc([0, 0, 0], [1, 0, 0], 1.0, { c: 'c1', opacity: 0.1 }); st.ringU = S.polyline([[0, 0, 0], [1, 0, 0]], { c: 'muted', opacity: 0.8, w: 1.4 });
          st.arm = S.arrow([0, 0, 0], [0, 1, 0], { c: 'hl', r: 0.022 }); st.vel = S.arrow([0, 0, 0], [0, 1, 0], { c: 'c3', r: 0.016 }); st.drop = S.lines([], { c: 'muted', opacity: 0.9, w: 1.2 }); st.dF = S.sphere([0, 0, 0], 0.045, { c: 'c4' }); st.dB = S.sphere([0, 0, 0], 0.045, { c: 'c3' });
          st.bead = S.handle([0, 0, 0], { c: 'hl', r: 0.075, plane: [[0, -1, 0], [0, 0, 0]], onDrag: (q) => { st.anim?.stop(); const t = clamp(q.x / 0.36 + TT / 2, 0, 12.56); ctx.set('t', t); return st.at(t); } });
          S.label(T('real part', '実部'), [-2.4, -0.75, FL], { small: true, c: 'c4' }); S.label(T('imaginary part', '虚部'), [-2.4, BK, 0.95], { small: true, c: 'c3' });
        },
        update() { st.at = P; apply(); },
        fallback() { st.flat = true; st.capA(); drawFlat(); },
      });
    },
  };

  /* ================= 3. the landscape of |z^n - a| (3D) ================= */
  const squeeze = (h) => 1.15 * (h / (h + 0.8));                              // keeps order and zeros, bounded by 1.15
  // a marble of radius b let go at a root rests where it first touches the walls of the hollow: height of its center
  const restAt = (q, H, b) => { let c = b; for (let i = 1; i <= 8; i++) for (let j = 0; j < 12; j++) { const d = (b * i) / 8, t = (TAU * j) / 12; c = Math.max(c, H(q[0] + d * Math.cos(t), q[1] + d * Math.sin(t)) + Math.sqrt(Math.max(0, b * b - d * d))); } return c; };
  D['cn-roots'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, n = Math.round(clamp(v.n, 2, 8)), r = clamp(v.r, 0.1, 2), g = clamp(v.g, -180, 360), a = polar(r, rad(g));
      frame(ctx); st.ah.replaceChildren();
      const phone = (ctx.host.clientWidth || 900) < 560, rr = r ** (1 / n), RZ = L.seq(n, (k) => polar(rr, (rad(g) + TAU * k) / n)), RM = 1.5;
      (st.capA = () => { const flat = st.flat || isFlat(); L.setText(st.cap1, flat ? T(tx`The plane of \(z\), shaded by the size of \(z^{${n}}-a\): the stronger the color, the larger it is. The ${n} dots are the roots.`, tx`\(z\) の平面を \(z^{${n}}-a\) の大きさで塗り分けた図です。色が濃くはっきりしているところほど大きくなります。${n} 個の点が根です。`)
        : T(tx`The height above \(z\) is \(|z^{${n}}-a|\), squeezed so that it fits. Marbles rest at the ${n} low points, which touch zero. The color shows the angle of \(z^{${n}}-a\), and all colors meet at each root.`, tx`\(z\) での高さは \(|z^{${n}}-a|\) で、枠に収まるように縮めてあります。\(0\) に触れる ${n} 個の低いところにビー玉が止まっています。色は \(z^{${n}}-a\) の角で、どの根にもすべての色が集まります。`)); })();
      L.setText(st.cap2, T(tx`The roots seen from above. The gold root is the one with \(k=0\).`, tx`真上から見た根です。金色の根が \(k=0\) の根です。`));
      L.setText(st.cap3, T(tx`The number \(a\). Drag it. Each root moves with \(1/${n}\) of its angle.`, tx`数 \(a\) です。ドラッグできます。根の角は、\(a\) の角の \(1/${n}\) だけ動きます。`));
      st.g2.replaceChildren(); st.g3.replaceChildren();
      { const f = L.fig(st.g2, { x: [-1.6, 1.6], y: [-1.6, 1.6], equal: true, maxH: 340, xlabel: T('real part', '実部'), ylabel: T('imaginary part', '虚部') });
        f.circle(0, 0, rr, { c: 'muted', w: 1.3, dash: '4 4' }); if (n > 2) f.poly(RZ, { c: 'c1', fill: 'c1', fo: 0.1, w: 1.6 }); else f.seg(RZ[0], RZ[1], { c: 'c1', w: 1.6 });
        RZ.forEach((q, k) => { f.seg([0, 0], q, { c: k ? 'c1' : 'hl', w: k ? 1.1 : 2.4, op: k ? 0.6 : 1 }); f.dot(q[0], q[1], { c: k ? 'c1' : 'hl', r: k ? 5 : 7 }); f.text(q[0] * (1 + 0.24 / rr), q[1] * (1 + 0.24 / rr), `\\(z_{${k}}\\)`, { dy: 5, small: true, c: k ? 'c1' : 'hl' }); }); }
      { const f = L.fig(st.g3, { x: [-2.2, 2.2], y: [-2.2, 2.2], equal: true, maxH: 340, xlabel: T('real part', '実部'), ylabel: T('imaginary part', '虚部') });
        f.circle(0, 0, r, { c: 'muted', w: 1.3, dash: '4 4' }); const t0 = rad(g); f.line(L.sample(0, t0, 80, (t) => polar(Math.min(0.5, r * 0.6), t)), { c: 'c2', w: 2.2 }); f.arrow([0, 0], a, { c: 'c2', w: 2.6 });
        f.handle(a[0], a[1], { c: 'c2', r: 8, label: 'a', onDrag: (x, y) => { let d = deg(Math.atan2(y, x)); const m = Math.hypot(x, y); while (d < g - 180) d += 360; while (d > g + 180) d -= 360; if (d > 360) d -= 360; if (d < -180) d += 360; ctx.set('r', clamp(m, 0.1, 2), true); ctx.set('g', Math.round(d)); } });
        f.text(a[0], a[1], tx`\(a\)`, { dx: 14, dy: -8, c: 'c2' }); }
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'hl', kind: 'dot', label: T(tx`the root \(z_0\)`, tx`根 \(z_0\)`) }, { c: 'c1', kind: 'dot', label: T('the other roots', 'ほかの根') }, { c: 'c2', label: T(tx`the number \(a\)`, tx`数 \(a\)`) }]);
      ctx.readout([
        { k: tx`\(z_0\)`, v: `\\(${cx(RZ[0], 4)}\\)`, tone: 'key' },
        { k: T('length of every root', 'どの根も長さは'), v: `\\(\\sqrt[${n}]{${nt(r, 2)}}=${nt(rr, 4)}\\)` },
        { k: T('angle between neighbors', '隣どうしの角'), v: `\\(360^\\circ/${n}=${nt(360 / n, 2)}^\\circ\\)` },
        { k: T('sum of the roots', '根の和'), v: `\\(${nt(abs(RZ.reduce((p, q) => [p[0] + q[0], p[1] + q[1]], [0, 0])), 4)}\\)`, tone: 'good' },
        { k: tx`\(z_0^{${n}}\)`, v: `\\(${cx(cpow(RZ[0], n), 3)}\\)` },
      ], g >= 360 || (g < 0 && g <= -180) ? T(tx`The number \(a\) is back where it started or half way round, but \(z_0\) has moved on by only \(1/${n}\) of that angle.`, tx`\(a\) は 1 周、または半周しましたが、\(z_0\) はその \(1/${n}\) の角しか進んでいません。`) : T(tx`Every other root is \(z_0\) turned by a multiple of \(${nt(360 / n, 1)}^\circ\).`, tx`ほかの根は、\(z_0\) を \(${nt(360 / n, 1)}^\circ\) の倍数だけ回したものです。`));
      const H = (x, y) => squeeze(miss([x, y], a, n)), Z0 = -0.55;
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.95 : 0.6, maxH: 540, camera: phone ? [1.9, -4.6, 5.9] : [1.35, -3.5, 4.0], target: [0, 0, -0.2], fov: 32,
        label: T('3D landscape whose low points are the roots, with a marble in each. Drag to rotate.', '根が低いところになっている地形の 3D 図。それぞれにビー玉があります。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; st.S3 = S;
          st.land = S.surface(() => [0, 0, 0], { nu: 128, nv: 180, colour: () => S.cmap.phase(0), rough: 0.5, coat: 0.35 }); st.rimT = S.tube([[1, 0, 0], [0, 1, 0], [-1, 0, 0]], { c: 'muted', r: 0.012, closed: true, segments: 360 });
          st.iso = S.lines([], { c: 'ink', opacity: 0.28, w: 1.1 }); st.m = L.seq(8, (k) => S.sphere([0, 0, -9], 0.062, { c: k ? 'c1' : 'hl', rough: 0.08, coat: 1 }));
        },
        update(S) {
          const P = (x, y) => [x, y, H(x, y) + Z0], pa = (s) => s * RM;
          st.land.update((u, w) => { const q = polar(pa(u), TAU * w); return P(q[0], q[1]); }, (u, w) => { const q = polar(pa(u), TAU * w), p = cpow(q, n), d = [p[0] - a[0], p[1] - a[1]]; return S.cmap.phase(arg(d), 1).lerp(new S.THREE.Color(1, 1, 1), 0.12); });
          const seg = []; for (let k = 1; k <= 8; k++) for (let j = 0; j < 180; j++) { const A = polar((RM * k) / 8, (TAU * j) / 180), B = polar((RM * k) / 8, (TAU * (j + 1)) / 180), p = P(...A), q = P(...B); p[2] += 0.006; q[2] += 0.006; seg.push([p, q]); } st.iso.update(seg);
          st.rimT.update(L.seq(180, (j) => P(...polar(RM, (TAU * j) / 180))));
          st.m.forEach((m, k) => { m.visible = k < n; if (k < n) m.at([RZ[k][0], RZ[k][1], Z0 + restAt(RZ[k], H, 0.062)]); }); S._floorZ = Z0 - 0.12; S.fitStage?.(); S.invalidate();
        },
        fallback() { st.flat = true; st.capA(); st.v3.replaceChildren(); const f = L.fig(st.v3, { x: [-RM, RM], y: [-RM, RM], equal: true, maxH: 420, grid: false }); f.raster((x, y) => H(x, y) / 1.15, { cmap: 'seq' }); RZ.forEach((q, k) => f.dot(q[0], q[1], { c: k ? 'c2' : 'hl', r: 6 })); },
      });
    },
  };
})();
