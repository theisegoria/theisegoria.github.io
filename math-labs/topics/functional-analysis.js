'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = window.LabDefs = window.LabDefs || {};
  const PI = Math.PI, TAU = 2 * Math.PI;
  const tx = String.raw;
  const nm = (x, d = 3) => fmt(x, d).replace(/−/g, '-');
  const pn = (x, p) => (Math.abs(x[0]) ** p + Math.abs(x[1]) ** p) ** (1 / p);
  const inf = (x) => Math.max(Math.abs(x[0]), Math.abs(x[1]));
  const ball = (nf, n = 360) => L.seq(n + 1, (i) => { const t = TAU * i / n, u = [Math.cos(t), Math.sin(t)], m = nf(u); return [u[0] / m, u[1] / m]; });

  /* ---------- 1. unit balls ---------- */
  const pn3 = (x, p) => x.reduce((s, t) => s + Math.abs(t) ** p, 0) ** (1 / p);
  const inf3 = (x) => Math.max(...x.map(Math.abs));
  // the boundary of {‖x‖ₚ ≤ 1} along the direction with azimuth u and polar angle w (every ray meets it once)
  const ballPt = (p, sc = 1) => (u, w) => { const d = [Math.sin(w) * Math.cos(u), Math.sin(w) * Math.sin(u), Math.cos(w)], m = pn3(d, p); return [sc * d[0] / m, sc * d[1] / m, sc * d[2] / m]; };
  function normsGraph(host, x, p, ctx) {
    const np = pn3(x, p), n05 = pn3(x, 0.5), ymax = Math.max(0.5, n05 * 1.2);
    const g = L.fig(host, { x: [0.5, 8], y: [0, ymax], aspect: 0.8, maxH: 380, xlabel: tx`\(p\)`, ylabel: tx`\(\|x\|_p\)`, ticksX: [0.5, 1, 2, 4, 6, 8].map((k) => [k, String(k)]) });
    g.rect(0.5, 0, 0.5, ymax, { c: 'muted', fo: 0.1, nostroke: true, layer: 'under' });
    g.text(0.53, ymax * 0.03, T('not a norm', 'ノルムでない'), { anchor: 'start', dy: -4, small: true, c: 'muted' });
    g.hline(inf3(x), { c: 'c4', w: 1.4, dash: '5 4' });
    g.text(8, inf3(x), tx`\(\|x\|_\infty\)`, { anchor: 'end', dy: -6, small: true, c: 'c4' });
    g.line(L.sample(0.5, 8, 300, (q) => pn3(x, q)), { c: 'c2', w: 2.4 });
    g.dot(1, pn3(x, 1), { c: 'c1', r: 4.5 }); g.dot(2, pn3(x, 2), { c: 'c3', r: 4.5 });
    g.vline(p, { c: 'hl', w: 1.2, dash: '2 3' });
    g.dot(p, np, { c: 'hl', r: 6 });
    g.handle(p, 0, { c: 'hl', axis: 'x', r: 7, bounds: [0.5, 8, 0, ymax], label: T(tx`Exponent \(p\)`, tx`指数 \(p\)`), onDrag: (q) => ctx.set('order', q) });
  }
  function normsFlat(host, x, p, ctx, st) {
    const f = L.fig(host, { x: [-1.7, 1.7], y: [-1.7, 1.7], equal: true, maxH: 380, xlabel: tx`\(x_1\)`, ylabel: tx`\(x_2\)` });
    const ball = (nf, n = 360) => L.seq(n + 1, (i) => { const t = TAU * i / n, u = [Math.cos(t), Math.sin(t)], m = nf(u); return [u[0] / m, u[1] / m]; });
    f.line(ball((u) => pn3(u, 1)), { c: 'c1', w: 1.3, dash: '5 4', op: 0.8 });
    f.line(ball((u) => pn3(u, 2)), { c: 'c3', w: 1.3, dash: '5 4', op: 0.8 });
    f.line(ball(inf3), { c: 'c4', w: 1.3, dash: '5 4', op: 0.8 });
    f.poly(ball((u) => pn3(u, p)), { c: 'c2', fo: 0.18, w: 2.6 });
    const np = pn3(x, p), s = [x[0] / np, x[1] / np];
    f.arrow([0, 0], x, { c: 'hl', w: 2.6 });
    f.seg([0, 0], s, { c: 'c2', w: 1.4, dash: '2 3', layer: 'over' });
    f.dot(s[0], s[1], { c: 'c2', r: 5.5 });
    f.text(s[0], s[1], tx`\(x/\|x\|_p\)`, { dx: s[0] < 0 ? 10 : -10, dy: 18, anchor: s[0] < 0 ? 'start' : 'end', small: true, c: 'c2' });
    f.handle(x[0], x[1], { c: 'hl', snap: 0.05, bounds: [-1.6, 1.6, -1.6, 1.6], label: T(tx`Vector \(x\)`, tx`ベクトル \(x\)`), onDrag: (a, b) => { st.x = [a, b, 0]; ctx.redraw(); } });
  }
  const OCTA = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  const OCTA_E = []; for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) if (Math.abs(OCTA[i].reduce((s, t, k) => s + t * OCTA[j][k], 0)) < 0.5) OCTA_E.push([OCTA[i], OCTA[j]]);
  const CUBE_E = []; for (const a of [-1, 1]) for (const b of [-1, 1]) { CUBE_E.push([[-1, a, b], [1, a, b]], [[a, -1, b], [a, 1, b]], [[a, b, -1], [a, b, 1]]); }
  const cageSegs = (p, sc) => {
    const out = [], f = ballPt(p, sc), N = 72;
    for (const w of [PI / 6, PI / 3, PI / 2, 2 * PI / 3, 5 * PI / 6]) for (let i = 0; i < N; i++) out.push([f(TAU * i / N, w), f(TAU * (i + 1) / N, w)]);
    for (let k = 0; k < 8; k++) for (let i = 0; i < N / 2; i++) out.push([f(k * PI / 4, PI * i / (N / 2)), f(k * PI / 4, PI * (i + 1) / (N / 2))]);
    return out;
  };

  D.norms = {
    three: true,
    render(ctx, v) {
      const p = v.order, st = ctx.state;
      if (!st.x || st.x.length < 3) st.x = [0.3, -1.3, 0.7];
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        L.h('p', 'lab-cap', st.c1, T(tx`The unit ball \(\{\|x\|_p\le1\}\) in three dimensions, with the \(p=1\) octahedron and the \(p=\infty\) cube. Drag the gold tip of \(x\); drag elsewhere to turn the view.`, tx`3次元の単位球 \(\{\|x\|_p\le1\}\) と、\(p=1\) の正八面体、\(p=\infty\) の立方体です。\(x\) の金色の先端をドラッグでき、それ以外の場所をドラッグすると視点が回ります。`));
        st.v3 = L.h('div', '', st.c1);
        st.leg = L.h('div', '', st.frame);
      }
      const draw2d = () => {
        const x = st.flat ? [st.x[0], st.x[1], 0] : st.x, np = pn3(x, p);
        st.c2.replaceChildren(); st.leg.replaceChildren();
        if (st.flat) {
          st.c1.replaceChildren();
          L.h('p', 'lab-cap', st.c1, T(tx`Unit balls \(\{\|x\|_p\le1\}\) in the plane. Drag the gold vector \(x\).`, tx`平面の単位球 \(\{\|x\|_p\le1\}\)。金色のベクトル \(x\) をドラッグできます。`));
          normsFlat(st.c1, x, p, ctx, st);
        }
        L.h('p', 'lab-cap', st.c2, T(tx`\(\|x\|_p\) as a function of \(p\) for the same \(x\): it decreases toward \(\|x\|_\infty\).`, tx`同じ \(x\) に対する \(p\) の関数としての \(\|x\|_p\)：\(\|x\|_\infty\) に向かって減少します。`));
        normsGraph(st.c2, x, p, ctx);
        const leg = st.flat
          ? [{ c: 'c2', label: T(tx`unit ball for \(p=${nm(p, 1)}\)`, tx`\(p=${nm(p, 1)}\) の単位球`) }, { c: 'c1', dash: true, label: tx`\(p=1\)` }, { c: 'c3', dash: true, label: tx`\(p=2\)` }, { c: 'c4', dash: true, label: tx`\(p=\infty\)` }]
          : [{ kind: 'fill', c: 'c2', label: T(tx`unit ball for \(p=${nm(p, 1)}\); solid curve: its slice \(x_3=0\)`, tx`\(p=${nm(p, 1)}\) の単位球。実線はその断面 \(x_3=0\)`) }, { c: 'c1', label: T(tx`\(p=1\) octahedron`, tx`\(p=1\) の正八面体`) }, { c: 'c4', label: T(tx`\(p=\infty\) cube`, tx`\(p=\infty\) の立方体`) }, { c: 'c2', label: T(tx`faint cage: the ball scaled by \(\|x\|_p\), through \(x\) (hidden when it leaves the view)`, tx`淡いかご：\(\|x\|_p\) 倍に拡大して \(x\) を通る球（視野からはみ出すときは隠します）`) }];
        L.legend(st.leg, leg);
        ctx.readout([
          { k: tx`\(\|x\|_1\)`, v: fmt(pn3(x, 1), 3) }, { k: tx`\(\|x\|_2\)`, v: fmt(pn3(x, 2), 3) }, { k: tx`\(\|x\|_\infty\)`, v: fmt(inf3(x), 3) },
          { k: tx`\(\|x\|_p\), \(p=${nm(p, 1)}\)`, v: fmt(np, 3), tone: p < 1 ? 'warn' : 'key' },
        ], p < 1 ? T(tx`For \(p<1\) the ball caves in and is not convex: the triangle inequality fails, so \(\|\cdot\|_p\) is not a norm.`, tx`\(p<1\) では球がへこんで凸でなくなり、三角不等式が成り立たないため、\(\|\cdot\|_p\) はノルムではありません。`) : st.flat ? T(tx`Every ball contains the \(p=1\) diamond and sits inside the \(p=\infty\) square; larger \(p\) means a larger ball and a smaller \(\|x\|_p\).`, tx`どの球も \(p=1\) のひし形を含み、\(p=\infty\) の正方形の内側にあります。\(p\) が大きいほど球は大きく、\(\|x\|_p\) は小さくなります。`) : T(tx`Every ball contains the \(p=1\) octahedron and sits inside the \(p=\infty\) cube; larger \(p\) means a larger ball and a smaller \(\|x\|_p\).`, tx`どの球も \(p=1\) の正八面体を含み、\(p=\infty\) の立方体の内側にあります。\(p\) が大きいほど球は大きく、\(\|x\|_p\) は小さくなります。`));
      };
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.86, maxH: 440, camera: [3.9, -4.7, 3.0], target: [0, 0, -0.05], fov: 30,
        init(S) {
          st.flat = false; st.p3 = null;
          S.axes({ len: 1.75, names: [tx`\(x_1\)`, tx`\(x_2\)`, tx`\(x_3\)`] });
          st.ball = S.surface(ballPt(p), { u: [0, TAU], v: [0, PI], nu: 112, nv: 56, c: 'c2', opacity: 0.5, rough: 0.55, coat: 0.3 });
          st.ball.userData.noOcclude = true;
          S.lines(OCTA_E, { c: 'c1', opacity: 0.85 });
          S.lines(CUBE_E, { c: 'c4', opacity: 0.7 });
          st.eq = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'c2', r: 0.016, closed: true });
          st.cage = S.lines([], { c: 'c2', opacity: 0.32 });
          st.drop = S.lines([], { c: 'muted', opacity: 0.7 });
          st.arrow = S.arrow([0, 0, 0], st.x, { c: 'hl', r: 0.022 });
          st.foot = S.sphere([0, 0, 0], 0.05, { c: 'c2' });
          st.h = S.handle(st.x, { r: 0.075, facing: true, bounds: [-1.6, 1.6, -1.6, 1.6, -1.6, 1.6], onDrag: (q) => { const y = [q.x, q.y, q.z]; if (Math.hypot(...y) < 0.08) return st.x; st.x = y; ctx.redraw(); return y; } });
          st.lx = S.label(tx`\(x\)`, st.x, {});
          st.ls = S.label(tx`\(x/\|x\|_p\)`, [0, 0, 0], { small: true, c: 'c2' });
          S.label(tx`\(p=1\)`, [0.5, -0.5, 0], { small: true, c: 'c1', align: 'end' });
          S.label(tx`\(p=\infty\)`, [-1, -1, 1], { small: true, c: 'c4', align: 'end' });
        },
        update(S, vv) {
          const q = vv.order, x = st.x, np = pn3(x, q), sp = [x[0] / np, x[1] / np, x[2] / np];
          if (st.p3 !== q) {
            st.p3 = q;
            st.ball.update(ballPt(q));
            st.eq.update(L.seq(240, (i) => ballPt(q)(TAU * i / 240, PI / 2)));
          }
          st.cage.update(np <= 2.1 ? cageSegs(q, np) : []);
          st.drop.update([[x, [x[0], x[1], 0]], [[0, 0, 0], [x[0], x[1], 0]]]);
          st.arrow.set([0, 0, 0], x);
          st.foot.at(sp);
          st.h.at(x);
          st.lx.set([x[0] * 1.06, x[1] * 1.06, x[2] * 1.06 + 0.06]);
          st.ls.set(sp);
          draw2d();
        },
        fallback() { st.flat = true; draw2d(); },
      });
      if (!st.__v3 && !st.flat) draw2d();
    },
  };

  /* ---------- 2. projection in a weighted inner product ---------- */
  D['projection-hilbert'] = {
    render(ctx, v) {
      const w = v.w ?? 1, th = v.angle * PI / 180, u = [Math.cos(th), Math.sin(th)], vec = [v.x, v.y];
      const ip = (a, b) => a[0] * b[0] + w * a[1] * b[1];
      const c = ip(vec, u) / ip(u, u), p = [c * u[0], c * u[1]], r = [vec[0] - p[0], vec[1] - p[1]];
      const d = Math.sqrt(ip(r, r));
      const e = vec[0] * u[0] + vec[1] * u[1], pe = [e * u[0], e * u[1]];
      const f = L.fig(ctx.host, { x: [-2.6, 2.6], y: [-2.2, 2.2], equal: true, maxH: 440 });
      f.line([[-4 * u[0], -4 * u[1]], [4 * u[0], 4 * u[1]]], { c: 'c1', w: 2.2 });
      // unit ball of the inner product, and the smallest ball around v that touches the line
      f.line(L.seq(121, (i) => { const t = TAU * i / 120; return [Math.cos(t), Math.sin(t) / Math.sqrt(w)]; }), { c: 'muted', w: 1.2, dash: '4 4' });
      f.poly(L.seq(121, (i) => { const t = TAU * i / 120; return [vec[0] + d * Math.cos(t), vec[1] + d * Math.sin(t) / Math.sqrt(w)]; }), { c: 'c3', fo: 0.1, w: 1.8 });
      f.arrow([0, 0], vec, { c: 'hl', w: 2.8 });
      f.arrow([0, 0], p, { c: 'c1', w: 3.4 });
      f.seg(p, vec, { c: 'c2', w: 2.2, dash: '5 4' });
      if (Math.abs(w - 1) > 1e-6) { f.dot(pe[0], pe[1], { c: 'ink', r: 4, hollow: true }); f.seg(pe, vec, { c: 'ink', w: 1, dash: '2 3', op: 0.6 }); }
      f.dot(p[0], p[1], { c: 'c1', r: 5 });
      f.text(p[0], p[1], tx`\(Pv\)`, { dx: 10, dy: 16, anchor: 'start', small: true, c: 'c1' });
      f.text(vec[0], vec[1], tx`\(v\)`, { dx: 12, dy: -8 });
      const tip = [1.9 * u[0], 1.9 * u[1]];
      f.handle(vec[0], vec[1], { c: 'hl', snap: 0.1, bounds: [-2, 2, -2, 2], label: T(tx`Vector \(v\)`, tx`ベクトル \(v\)`), onDrag: (a, b) => { ctx.set('x', a, true); ctx.set('y', b); } });
      f.handle(tip[0], tip[1], { c: 'c1', label: T('Direction of the subspace', '部分空間の向き'), onDrag: (a, b) => { let dg = Math.atan2(b, a) * 180 / PI; if (dg < 0) dg += 180; if (dg > 180) dg -= 180; ctx.set('angle', dg); } });
      const leg = [{ c: 'c1', label: T(tx`subspace \(\operatorname{span}\{u\}\) and \(Pv=\operatorname{proj}_uv\)`, tx`部分空間 \(\operatorname{span}\{u\}\) と \(Pv=\operatorname{proj}_uv\)`) }, { c: 'c2', dash: true, label: T(tx`residual \(v-Pv\)`, tx`残差 \(v-Pv\)`) }, { c: 'c3', label: T(tx`smallest ball \(\|z-v\|\le d\) touching the line`, tx`直線に接する最小の球 \(\|z-v\|\le d\)`) }, { c: 'muted', dash: true, label: T(tx`unit ball of \(\langle\cdot,\cdot\rangle\)`, tx`\(\langle\cdot,\cdot\rangle\) の単位球`) }];
      if (Math.abs(w - 1) > 1e-6) leg.push({ kind: 'dot', c: 'ink', label: T('Euclidean foot, for comparison', '比較用のユークリッドの垂線の足') });
      L.legend(ctx.host, leg);
      const ang = Math.acos(L.clamp(Math.abs(r[0] * u[0] + r[1] * u[1]) / (Math.hypot(...r) || 1), 0, 1)) * 180 / PI;
      ctx.readout([
        { k: tx`\(\langle v-Pv,u\rangle\)`, v: fmt(ip(r, u), 3), tone: 'good' },
        { k: T(tx`distance \(\|v-Pv\|\)`, tx`距離 \(\|v-Pv\|\)`), v: fmt(d, 3), tone: 'key' },
        { k: T('residual-to-line angle on screen', '図の上での残差と直線の角度'), v: Math.hypot(...r) < 1e-9 ? '·' : `${fmt(ang, 1)}°` },
      ], Math.abs(w - 1) < 1e-6 ? T(tx`With \(w=1\) this is the ordinary dot product and the residual looks perpendicular. Raise \(w\) to change the inner product.`, tx`\(w=1\) では通常の内積で、残差は見た目にも垂直です。\(w\) を上げて内積を変えてみてください。`) : T(tx`The residual is orthogonal in \(\langle\cdot,\cdot\rangle\) but not on screen: the projection is where the smallest ball of this inner product around \(v\) touches the line.`, tx`残差は \(\langle\cdot,\cdot\rangle\) では直交しますが、図の上では直角ではありません。射影は、\(v\) を中心とするこの内積の最小の球が直線に接する点です。`));
    },
  };

  /* ---------- 3. spectrum of a 2 x 2 operator ---------- */
  const SUP = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸'];
  const E1 = [1, 0], E2 = [Math.cos(PI / 3), Math.sin(PI / 3)];
  D['operator-spectrum'] = {
    render(ctx, v) {
      const l1 = v.lambda1, l2 = v.lambda2, n = Math.round(v.steps), st = ctx.state; st.x ||= [1.1, 1.4];
      // A = P diag(l1, l2) P^-1 with columns of P = E1, E2
      const det = E1[0] * E2[1] - E2[0] * E1[1];
      const Pinv = [E2[1] / det, -E2[0] / det, -E1[1] / det, E1[0] / det];
      const coords = (x) => [Pinv[0] * x[0] + Pinv[1] * x[1], Pinv[2] * x[0] + Pinv[3] * x[1]];
      const Ak = (x, k) => { const [a, b] = coords(x), s = l1 ** k * a, t = l2 ** k * b; return [s * E1[0] + t * E2[0], s * E1[1] + t * E2[1]]; };
      const A = [Ak([1, 0], 1), Ak([0, 1], 1)]; // columns
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Iterates \(x,Ax,\dots,A^{${n}}x\). Drag \(x\). The eigenvectors are \(60^\circ\) apart.`, tx`反復 \(x,Ax,\dots,A^{${n}}x\)。\(x\) をドラッグできます。固有ベクトルは \(60^\circ\) 離れています。`));
      L.h('p', 'lab-cap', c2, T(tx`Smallest singular value of \(A-\lambda I\). It is 0 exactly on the spectrum.`, tx`\(A-\lambda I\) の最小特異値。スペクトル上でちょうど0になります。`));
      const R = 2.4, f = L.fig(c1, { x: [-R, R], y: [-R, R], equal: true, maxH: 380 });
      f.line([[-5 * E1[0], -5 * E1[1]], [5 * E1[0], 5 * E1[1]]], { c: 'c1', w: 1.6, op: 0.7 });
      f.line([[-5 * E2[0], -5 * E2[1]], [5 * E2[0], 5 * E2[1]]], { c: 'c3', w: 1.6, op: 0.7 });
      f.text(R - 0.1, 0, tx`\(\lambda_1=${nm(l1, 1)}\)`, { anchor: 'end', dy: -8, small: true, c: 'c1' });
      f.text(1.3, 2.25, tx`\(\lambda_2=${nm(l2, 1)}\)`, { anchor: 'end', dx: -8, small: true, c: 'c3' });
      f.circle(0, 0, 1, { c: 'muted', w: 1, dash: '3 4' });
      f.poly(L.seq(121, (i) => Ak([Math.cos(TAU * i / 120), Math.sin(TAU * i / 120)], n)), { c: 'c4', fo: 0.08, w: 1.2, op: 0.8 });
      const pts = L.seq(n + 1, (k) => Ak(st.x, k));
      f.line(pts, { c: 'hl', w: 1.4, dash: '4 3', op: 0.8 });
      pts.forEach((q, k) => { if (Math.abs(q[0]) < R && Math.abs(q[1]) < R) { f.dot(q[0], q[1], { c: 'hl', r: k === n ? 6 : 4 }); if (k <= 1 || k === n) f.text(q[0], q[1], k === 0 ? tx`\(x\)` : k === 1 ? tx`\(Ax\)` : tx`\(A^{${k}}x\)`, { dx: 8, dy: -6, anchor: 'start', small: true }); } });
      const last = pts[n], m = Math.hypot(...last);
      if (m > 1e-12) f.arrow([0, 0], [last[0] / m, last[1] / m], { c: 'c2', w: 2.6 });
      f.handle(st.x[0], st.x[1], { c: 'hl', snap: 0.05, bounds: [-2, 2, -2, 2], label: T(tx`Starting vector \(x\)`, tx`初期ベクトル \(x\)`), onDrag: (a, b) => { st.x = [a, b]; ctx.redraw(); } });
      const g = L.fig(c2, { x: [-2.6, 2.6], y: [0, 3.2], aspect: 0.8, maxH: 380, xlabel: tx`\(\lambda\)` });
      g.text(2.5, 3.2, tx`\(\sigma_{\min}(A-\lambda I)\)`, { anchor: 'end', dy: 14, small: true, c: 'c2' });
      const smin = (lam) => { const a = A[0][0] - lam, c = A[0][1], b = A[1][0], d = A[1][1] - lam; const F = a * a + b * b + c * c + d * d, dt = a * d - b * c; return Math.sqrt(Math.max(0, (F - Math.sqrt(Math.max(0, F * F - 4 * dt * dt))) / 2)); };
      g.line(L.sample(-2.6, 2.6, 500, smin), { c: 'c2', w: 2.4 });
      g.vline(0, { c: 'ink', w: 1, dash: '3 3', op: 0.6 });
      [[l1, 'c1', tx`\(\lambda_1\)`], [l2, 'c3', tx`\(\lambda_2\)`]].forEach(([lam, c, name], i) => { g.dot(lam, 0, { c, r: 6.5 }); g.text(lam, 0, name, { dy: -12, dx: i && Math.abs(l1 - l2) < 0.3 ? 14 : 0, c, small: true }); });
      g.hover((lam) => ({ x: lam, y: smin(lam), text: T(`smallest singular value ${fmt(smin(lam), 3)}`, `最小特異値 ${fmt(smin(lam), 3)}`) }));
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`eigenline of \(\lambda_1\)`, tx`\(\lambda_1\) の固有直線`) }, { c: 'c3', label: T(tx`eigenline of \(\lambda_2\)`, tx`\(\lambda_2\) の固有直線`) }, { kind: 'dot', c: 'hl', label: T(tx`iterates \(A^kx\)`, tx`反復 \(A^kx\)`) }, { kind: 'fill', c: 'c4', label: T(tx`image of the unit circle under \(A^n\)`, tx`単位円の \(A^n\) による像`) }, { c: 'c2', label: T(tx`direction of \(A^nx\); \(\sigma_{\min}(A-\lambda I)\)`, tx`\(A^nx\) の向き、\(\sigma_{\min}(A-\lambda I)\)`) }]);
      const prev = Math.hypot(...pts[Math.max(0, n - 1)]);
      const dom = Math.max(Math.abs(l1), Math.abs(l2));
      ctx.readout([
        { k: tx`\(\|A^nx\|\)`, v: fmt(m, 3) },
        { k: tx`\(\|A^nx\|/\|A^{n-1}x\|\)`, v: n > 0 && prev > 1e-12 ? fmt(m / prev, 3) : '·' },
        { k: T('spectral radius', 'スペクトル半径'), v: fmt(dom, 2), tone: 'key' },
        { k: tx`\(\det A=\lambda_1\lambda_2\)`, v: fmt(l1 * l2, 3), tone: Math.abs(l1 * l2) < 1e-9 ? 'warn' : undefined },
      ], Math.abs(l1 * l2) < 1e-9 ? T(tx`An eigenvalue is 0: \(A-0\cdot I=A\) is not invertible, so \(0\in\sigma(A)\) and \(A\) flattens the plane onto a line.`, tx`固有値が0です。\(A-0\cdot I=A\) は可逆でないため \(0\in\sigma(A)\) で、\(A\) は平面を直線に潰します。`) : T(tx`The growth ratio tends to the spectral radius and the direction of \(A^nx\) turns toward the dominant eigenline, when one eigenvalue is strictly larger in size.`, tx`一方の固有値の絶対値が真に大きいとき、増加率はスペクトル半径に近づき、\(A^nx\) の向きは支配的な固有直線へ向かいます。`));
    },
  };
  /* ---------- shared helpers for experiments 4 to 6 ---------- */
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------- 4. Arzela-Ascoli and the diagonal argument ---------- */
  const NG = 801, XG = Float64Array.from({ length: NG }, (_, i) => i / (NG - 1));
  // dyadic points 1/2, 1/4, 3/4, 1/8, ... as grid indices
  const DYAD = []; for (let d = 2; DYAD.length < 12; d *= 2) for (let k = 1; k < d; k += 2) DYAD.push(Math.round((k / d) * (NG - 1)));
  // the three families on the grid: random L-Lipschitz functions bounded by 1, powers x^n, fast sines
  function family(fam, Lb) {
    if (fam === 0) {
      const r = rng(4242 + Math.round(Lb * 10)), K = 400, S = 32;
      return L.seq(K, () => {
        const nd = new Float64Array(S + 1); nd[0] = 2 * r() - 1;
        for (let i = 1; i <= S; i++) nd[i] = clamp(nd[i - 1] + Lb * (2 * r() - 1) / S, -1, 1);
        return Float64Array.from(XG, (x) => { const s = x * S, i = Math.min(S - 1, Math.floor(s)), a = s - i; return nd[i] * (1 - a) + nd[i + 1] * a; });
      });
    }
    if (fam === 1) { const r = rng(1890); return L.seq(400, (j) => { const c = 0.04 + 0.92 * r(); return Float64Array.from(XG, (x) => Math.tanh((j + 1) * (x - c))); }); }
    return L.seq(40, (j) => Float64Array.from(XG, (x) => Math.sin(2 * Math.PI * (j + 1) * x)));
  }
  // diagonal argument: at each dyadic point keep the half of the survivors whose values there are closest together
  function diagonal(F, depth) {
    let idx = F.map((_, j) => j);
    for (let k = 0; k < depth && idx.length > 1; k++) {
      const g = DYAD[k], srt = idx.slice().sort((a, b) => F[a][g] - F[b][g]), h = Math.ceil(srt.length / 2);
      let best = 0, bw = Infinity;
      for (let s = 0; s + h <= srt.length; s++) { const w = F[srt[s + h - 1]][g] - F[srt[s]][g]; if (w < bw) { bw = w; best = s; } }
      idx = srt.slice(best, best + h).sort((a, b) => a - b);
    }
    return idx;
  }
  // largest uniform distance between any two of the chosen functions
  const spread = (F, idx) => { let m = 0; for (let i = 0; i < NG; i++) { let lo = Infinity, hi = -Infinity; for (const j of idx) { const y = F[j][i]; if (y < lo) lo = y; if (y > hi) hi = y; } if (hi - lo > m) m = hi - lo; } return m; };
  // modulus of continuity of the whole family: sliding-window oscillation of width delta
  function modulus(F, delta) {
    const h = Math.max(1, Math.round(delta * (NG - 1))), qx = new Int32Array(NG), qn = new Int32Array(NG); let m = 0;
    for (const f of F) {
      let hx = 0, ex = 0, hn = 0, en = 0;
      for (let i = 0; i < NG; i++) {
        while (ex > hx && f[qx[ex - 1]] <= f[i]) ex--; qx[ex++] = i;
        while (en > hn && f[qn[en - 1]] >= f[i]) en--; qn[en++] = i;
        while (qx[hx] < i - h) hx++; while (qn[hn] < i - h) hn++;
        const o = f[qx[hx]] - f[qn[hn]]; if (o > m) m = o;
      }
    }
    return m;
  }
  D['fa-ascoli'] = {
    render(ctx, v) {
      const st = ctx.state, fam = Math.round(v.fam), Lb = v.L, depth = Math.round(v.depth);
      const key = `${fam}|${fam === 0 ? Lb : 0}`;
      if (st.key !== key) { st.key = key; st.F = family(fam, Lb); st.om = L.seq(26, (i) => { const d = i / 50; return [d, i === 0 ? 0 : modulus(st.F, d)]; /* d = 0, 0.02, ..., 0.5; index 5 is 0.1 */ }); }
      const F = st.F, sel = diagonal(F, depth), sp = spread(F, sel);
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const famTeX = fam === 0 ? tx`random functions with slopes at most \(L=${nm(Lb, 1)}\)` : fam === 1 ? tx`steep steps \(\tanh(n(x-c_n))\) with random centers, \(n\le400\)` : tx`the sines \(\sin2\pi nx\), \(n\le40\)`;
      const famJa = fam === 0 ? tx`傾きが \(L=${nm(Lb, 1)}\) 以下のランダムな関数` : fam === 1 ? tx`中心がランダムな急な段差 \(\tanh(n(x-c_n))\)（\(n\le400\)）` : tx`正弦波 \(\sin2\pi nx\)（\(n\le40\)）`;
      L.h('p', 'lab-cap', c1, T(tx`The family of ${famTeX}, and the ${sel.length} survivors of ${depth} diagonal stages`, tx`${famJa}の族と、対角線論法 ${depth} 段の生き残り ${sel.length} 個`));
      const f = L.fig(c1, { x: [0, 1], y: [-1.15, 1.15], aspect: 0.78, maxH: 380, xlabel: tx`\(x\)` });
      const stride = 2, thin = (arr) => L.seq((NG - 1) / stride + 1, (i) => [XG[i * stride], arr[i * stride]]);
      const nFaint = Math.min(F.length, 50);
      for (let j = 0; j < nFaint; j++) f.line(thin(F[Math.floor(j * F.length / nFaint)]), { c: 'muted', w: 1, op: 0.28, layer: 'under' });
      for (let k = 0; k < depth; k++) f.vline(XG[DYAD[k]], { c: 'ink', w: 1, dash: '2 4', op: 0.5, layer: 'under' });
      const show = sel.length <= 14 ? sel : L.seq(14, (i) => sel[Math.floor(i * sel.length / 14)]);
      show.forEach((j) => f.line(thin(F[j]), { c: 'c2', w: 2 }));
      for (let k = 0; k < depth; k++) show.forEach((j) => f.dot(XG[DYAD[k]], F[j][DYAD[k]], { c: 'hl', r: 3 }));
      L.h('p', 'lab-cap', c2, T(tx`Modulus of continuity \(\omega(\delta)\) of the whole family`, tx`族全体の連続度 \(\omega(\delta)\)`));
      const g = L.fig(c2, { x: [0, 0.5], y: [0, 2.15], aspect: 0.78, maxH: 380, xlabel: tx`\(\delta\)`, ylabel: tx`\(\omega(\delta)\)` });
      if (fam === 0) g.line([[0, 0], [Math.min(0.5, 2.1 / Lb), Math.min(2.1, 0.5 * Lb)]], { c: 'muted', w: 1.4, dash: '6 4' });
      g.line(st.om, { c: 'c1', w: 2.6 });
      g.dot(0.1, st.om[5][1], { c: 'hl', r: 5.5 });
      L.legend(ctx.host, [{ c: 'muted', label: T('members of the family', '族の元') }, { c: 'c2', label: T('survivors of the diagonal argument', '対角線論法の生き残り') }, { kind: 'dot', c: 'hl', label: T('values at the dyadic points used', '使った2進点での値') }, { c: 'c1', label: T(tx`modulus of continuity \(\omega(\delta)\)`, tx`連続度 \(\omega(\delta)\)`) }].concat(fam === 0 ? [{ c: 'muted', dash: true, label: T(tx`Lipschitz bound \(L\delta\)`, tx`リプシッツ評価 \(L\delta\)`) }] : []));
      ctx.readout([
        { k: T('survivors', '生き残り'), v: `${sel.length} / ${F.length}` },
        { k: T(tx`their uniform spread \(\max\|f_i-f_j\|_\infty\)`, tx`一様距離の最大 \(\max\|f_i-f_j\|_\infty\)`), v: nm(sp, 3), tone: 'key' },
        { k: tx`\(\omega(0.1)\)`, v: nm(st.om[5][1], 3) },
      ], fam === 0 ? T('Equicontinuous: agreeing at more and more points forces the survivors together everywhere.', '同程度連続です。一致する点が増えるほど、生き残りはいたる所で近づかざるをえません。')
        : T('Not equicontinuous: the survivors agree at the chosen points but stay far apart in between, so no subsequence is uniformly Cauchy.', '同程度連続ではありません。生き残りは選んだ点では一致しても、その間では離れたままで、一様コーシー列になる部分列はありません。'));
    },
  };

  /* ---------- 5. Riesz-Markov: functionals on C[0,1] are measures ---------- */
  const CANT = (() => { const pts = []; const rec = (a, w, d) => { if (d === 0) { pts.push(a + w / 2); return; } rec(a, w / 3, d - 1); rec(a + 2 * w / 3, w / 3, d - 1); }; rec(0, 1, 12); return Float64Array.from(pts); })();
  const cantorF = (t) => { if (t <= 0) return 0; if (t >= 1) return 1; let s = 0, sc = 0.5, x = t; for (let i = 0; i < 40; i++) { x *= 3; const d = Math.floor(x); x -= d; if (d === 1) return s + sc; if (d === 2) s += sc; sc /= 2; } return s; };
  const ramp = (t, e) => (x) => (x <= t ? 1 : x >= t + e ? 0 : (t + e - x) / e);
  const simpson = (f, a, b, N = 2000) => { const h = (b - a) / N; let s = f(a) + f(b); for (let i = 1; i < N; i++) s += (i % 2 ? 4 : 2) * f(a + i * h); return s * h / 3; };
  const C0 = 0.6, C1 = 0.7;
  const MEAS = [
    { ell: (g) => g(C0), F: (t) => (t >= C0 ? 1 : 0) },
    { ell: (g) => simpson((x) => g(x) * 6 * x * (1 - x), 0, 1), F: (t) => { const s = clamp(t, 0, 1); return 3 * s * s - 2 * s ** 3; } },
    { ell: (g) => { let s = 0; for (const x of CANT) s += g(x); return s / CANT.length; }, F: cantorF },
    { ell: (g) => 0.5 * simpson(g, 0, 1) + 0.5 * g(C1), F: (t) => 0.5 * clamp(t, 0, 1) + (t >= C1 ? 0.5 : 0) },
  ];
  const MNAME = [[tx`evaluation at \(0.6\), the point mass \(\delta_{0.6}\)`, tx`\(0.6\) での値、点質量 \(\delta_{0.6}\)`], [tx`the density \(6x(1-x)\)`, tx`密度 \(6x(1-x)\)`], ['the Cantor measure', 'カントール測度'], [tx`\(\tfrac12\) Lebesgue measure \(+\ \tfrac12\delta_{0.7}\)`, tx`\(\tfrac12\) ルベーグ測度 \(+\ \tfrac12\delta_{0.7}\)`]];
  D['fa-riesz'] = {
    render(ctx, v) {
      const mi = Math.round(v.mu), t = v.t, e = v.eps, M = MEAS[mi], val = M.ell(ramp(t, e));
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`The measure for ${MNAME[mi][0]}, and the ramp \(\varphi_{t,\varepsilon}\); drag the corner of the ramp`, tx`${MNAME[mi][1]}の測度と傾斜関数 \(\varphi_{t,\varepsilon}\)。傾斜の角をドラッグしてください`));
      const f = L.fig(c1, { x: [0, 1], y: [0, 1.65], aspect: 0.78, maxH: 380, xlabel: tx`\(x\)` });
      if (mi === 0 || mi === 3) { const c = mi ? C1 : C0, m = mi ? 0.5 : 1; f.arrow([c, 0], [c, m], { c: 'c1', w: 3 }); f.text(c, m, mi ? tx`\(\tfrac12\delta_{0.7}\)` : tx`\(\delta_{0.6}\)`, { dy: -8, small: true, c: 'c1', layer: 'main' }); }
      if (mi === 1) { const pts = L.sample(0, 1, 200, (x) => 6 * x * (1 - x)); f.area(pts, { c: 'c1', fo: 0.22 }); f.line(pts, { c: 'c1', w: 2 }); }
      if (mi === 3) { f.rect(0, 0, 1, 0.5, { c: 'c1', fo: 0.18, w: 1.4 }); }
      if (mi === 2) { const lev = 5, w = 3 ** -lev; for (let i = 0; i < 2 ** lev; i++) { let a = 0, b = i; for (let k = lev - 1; k >= 0; k--) { a += ((b >> k) & 1) * 2 * 3 ** -(lev - k); } f.rect(a, 0, w, 0.35, { c: 'c1', fo: 0.55, nostroke: true }); } }
      const R = ramp(t, e);
      f.line(L.sample(0, 1, 400, (x) => R(x)), { c: 'c2', w: 2.6 });
      f.handle(t, 1, { c: 'hl', axis: 'x', bounds: [0, 1, 0, 1.6], label: T('Cut point t', '切れ目の点 t'), onDrag: (x) => ctx.set('t', x) });
      f.text(Math.min(t + e, 1), 0, tx`\(t+\varepsilon\)`, { dy: -8, dx: 4, anchor: 'start', small: true, c: 'c2', layer: 'main' });
      L.h('p', 'lab-cap', c2, T(tx`Recovered \(t\mapsto\ell(\varphi_{t,\varepsilon})\) against the distribution function \(F(t)=\mu([0,t])\)`, tx`復元した \(t\mapsto\ell(\varphi_{t,\varepsilon})\) と分布関数 \(F(t)=\mu([0,t])\)`));
      const g = L.fig(c2, { x: [0, 1], y: [-0.04, 1.08], aspect: 0.78, maxH: 380, xlabel: tx`\(t\)` });
      const NS = mi === 2 ? 160 : 240, rec = L.seq(NS + 1, (i) => { const s = i / NS; return [s, M.ell(ramp(s, e))]; });
      const tru = mi === 0 ? [[0, 0], [C0, 0], [C0, 1], [1, 1]] : mi === 3 ? [[0, 0], [C1, 0.35], [C1, 0.85], [1, 1]] : L.sample(0, 1, 600, M.F);
      g.line(tru, { c: 'c1', w: 2.6 });
      g.line(rec, { c: 'c2', w: 2.2, dash: '6 4' });
      g.vline(t, { c: 'hl', w: 1.2, dash: '2 3' });
      g.dot(t, val, { c: 'hl', r: 6 });
      const gap = Math.max(...rec.map(([s, y]) => Math.abs(y - M.F(s))));
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`measure \(\mu\); its distribution function \(F\) (right)`, tx`測度 \(\mu\)、その分布関数 \(F\)（右）`) }].concat(mi === 2 ? [{ kind: 'fill', c: 'c1', label: T('the Cantor set, at stage 5 of its construction', 'カントール集合（構成の第5段階）') }] : []).concat([{ c: 'c2', label: T(tx`ramp \(\varphi_{t,\varepsilon}\) (left) and \(\ell(\varphi_{t,\varepsilon})\) (right, dashed)`, tx`傾斜関数 \(\varphi_{t,\varepsilon}\)（左）と \(\ell(\varphi_{t,\varepsilon})\)（右、破線）`) }]));
      ctx.readout([
        { k: tx`\(\ell(\varphi_{t,\varepsilon})\)`, v: nm(val, 4), tone: 'key' },
        { k: tx`\(F(t)\)`, v: nm(M.F(t), 4) }, { k: tx`\(F(t+\varepsilon)\)`, v: nm(M.F(Math.min(1, t + e)), 4) },
        { k: tx`\(\|\ell\|=\ell(1)\)`, v: nm(M.ell(() => 1), 4) },
        { k: T(tx`largest gap \(\sup_t|\ell(\varphi_{t,\varepsilon})-F(t)|\)`, tx`最大のずれ \(\sup_t|\ell(\varphi_{t,\varepsilon})-F(t)|\)`), v: nm(gap, 3) },
      ], mi === 2 ? T('The Cantor measure gives no mass to any point and none to the open middle thirds, yet integrating against it is a bounded positive functional.', 'カントール測度はどの点にも、取り除いた中央の3分の1の区間にも質量を置きませんが、それによる積分は有界で正の汎関数です。')
        : mi === 0 || mi === 3 ? T('At an atom the ramp values sit at the top of the jump, because the ramp equals 1 on all of [0, t].', '原子の所では、傾斜関数が [0, t] 全体で1なので、値は跳びの上側にきます。')
          : T('Shrink the ramp width and the dashed curve closes onto F.', '傾斜の幅を小さくすると、破線の曲線は F に重なっていきます。'));
    },
  };

  /* ---------- 6. compactness: the unit ball of l^2 against the Hilbert cube (3D) ---------- */
  const NCO = 30, HKN = 2000;
  const HSEQ = (() => { const r = rng(1906); return L.seq(HKN, () => Float64Array.from({ length: NCO }, (_, n) => (2 * r() - 1) / (n + 1))); })();
  const ebasis = (k) => Float64Array.from({ length: NCO }, (_, n) => (n === k - 1 ? 1 : 0));
  // the same halving diagonal argument, now on the coordinates 1, 2, 3, 1, 2, 3, ... of the cube sequence
  const HSEL = (() => { let idx = HSEQ.map((_, j) => j); for (let k = 0; k < 8; k++) { const c = k % 4, srt = idx.slice().sort((a, b) => HSEQ[a][c] - HSEQ[b][c]), h = Math.ceil(srt.length / 2); let best = 0, bw = Infinity; for (let s = 0; s + h <= srt.length; s++) { const w = HSEQ[srt[s + h - 1]][c] - HSEQ[srt[s]][c]; if (w < bw) { bw = w; best = s; } } idx = srt.slice(best, best + h).sort((a, b) => a - b); } return idx; })();
  const l2 = (x) => Math.sqrt(x.reduce((s, y) => s + y * y, 0));
  const dist = (x, y) => Math.sqrt(x.reduce((s, a, i) => s + (a - y[i]) ** 2, 0));
  const tailB = (x, N) => { let s = 0; for (let n = N; n < x.length; n++) s += x[n] * x[n]; return s; };
  // worst tail of the Hilbert cube beyond N, sum over n > N of 1/n^2 (exact to 1e-9 with the Euler-Maclaurin remainder)
  const cubeTail = (N) => { let s = 0; const M = 20000; for (let n = N + 1; n <= M; n++) s += 1 / (n * n); return s + 1 / M - 1 / (2 * M * M); };
  D['fa-compact'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, set = Math.round(v.set), k = Math.round(v.k), N = Math.round(v.N);
      const term = (j) => (set ? HSEQ[j - 1] : ebasis(j)), xk = term(k), sh = [xk[0], xk[1], xk[2]];
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1, ''); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2, ''); st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      L.setText(st.cap1, set ? T(tx`The Hilbert cube \(|x_n|\le1/n\), seen in its first three coordinates; the gold point is term \(k=${k}\)`, tx`ヒルベルト立方体 \(|x_n|\le1/n\) を最初の3座標で見た図。金色の点が第 \(k=${k}\) 項です`) : T(tx`The unit sphere of \(\ell^2\), seen in its first three coordinates; the gold point is \(e_{${k}}\)`, tx`\(\ell^2\) の単位球面を最初の3座標で見た図。金色の点が \(e_{${k}}\) です`));
      L.setText(st.cap2, T(tx`Worst tail \(\sup_x\sum_{n>N}x_n^2\) against \(N\)`, tx`最悪の裾 \(\sup_x\sum_{n>N}x_n^2\) と \(N\)`));
      st.g2.replaceChildren();
      const g = L.fig(st.g2, { x: [0, 21], y: [0, 1.12], aspect: 0.8, maxH: 360, xlabel: tx`\(N\)` });
      const NN = L.seq(20, (i) => i + 1), cube = NN.map((n) => [n, cubeTail(n)]), ball = NN.map((n) => [n, 1]);
      g.line(ball, { c: set ? 'muted' : 'c2', w: set ? 1.4 : 2.6, dash: set ? '6 4' : false });
      g.line(cube, { c: set ? 'c3' : 'muted', w: set ? 2.6 : 1.4, dash: set ? false : '6 4' });
      g.dot(N, set ? cubeTail(N) : 1, { c: 'hl', r: 6 });
      g.text(20, 1, T('unit ball', '単位球'), { anchor: 'end', dy: -8, small: true, c: set ? 'muted' : 'c2' });
      g.text(20, cubeTail(20), T('Hilbert cube', 'ヒルベルト立方体'), { anchor: 'end', dy: -8, small: true, c: set ? 'c3' : 'muted' });
      st.leg.replaceChildren();
      L.legend(st.leg, set ? [{ kind: 'dot', c: 'c1', label: T('first 30 terms of a random sequence in the cube', '立方体の中のランダムな数列の最初の30項') }, { kind: 'dot', c: 'c2', label: T('a convergent subsequence from the diagonal argument', '対角線論法による収束する部分列') }, { kind: 'dot', c: 'hl', label: T(tx`term \(x^{(k)}\)`, tx`第 \(k\) 項 \(x^{(k)}\)`) }, { c: 'c3', label: T('worst tail of the cube (right)', '立方体の最悪の裾（右）') }]
        : [{ kind: 'dot', c: 'c1', label: T(tx`\(e_1,e_2,e_3\)`, tx`\(e_1,e_2,e_3\)`) }, { kind: 'dot', c: 'hl', label: T(tx`\(e_k\): at the origin of the picture once \(k>3\)`, tx`\(e_k\)：\(k>3\) では図の原点に来ます`) }, { c: 'c2', label: T('worst tail of the unit ball (right)', '単位球の最悪の裾（右）') }]);
      const prev = k > 1 ? term(k - 1) : null;
      ctx.readout([
        { k: T(tx`norm \(\|x^{(k)}\|\)`, tx`ノルム \(\|x^{(k)}\|\)`), v: nm(l2(xk), 3) },
        { k: T('norm of its 3D shadow', '3次元の影のノルム'), v: nm(l2(sh), 3), tone: 'key' },
        { k: T(tx`its tail beyond \(N=${N}\)`, tx`\(N=${N}\) より先の裾`), v: nm(tailB(xk, N), 4) },
        { k: T(tx`distance to the previous term`, tx`前の項との距離`), v: prev ? nm(dist(xk, prev), 3) : '·' },
      ].concat(set ? [{ k: T('diagonal subsequence: spread', '対角部分列の広がり'), v: nm(Math.max(...HSEL.flatMap((a) => HSEL.map((b) => dist(HSEQ[a], HSEQ[b])))), 3), tone: 'good' }] : []),
      set ? T('Uniformly small tails make the cube compact: the diagonal subsequence settles down in every coordinate at once.', '裾が一様に小さいので立方体はコンパクトです。対角部分列はすべての座標で同時に落ち着きます。')
        : k > 3 ? T(tx`\(e_{${k}}\) still has norm 1, but all of it lies beyond the third coordinate: its shadow is 0. Every pair of terms is \(\sqrt2\) apart.`, tx`\(e_{${k}}\) のノルムは1のままですが、そのすべてが第3座標より先にあり、影は0です。どの2項も \(\sqrt2\) 離れています。`)
          : T(tx`The terms \(e_1,e_2,e_3\) sit on the axes, \(\sqrt2\) apart. Increase \(k\) and watch the next ones vanish from the picture.`, tx`項 \(e_1,e_2,e_3\) は軸の上にあり、\(\sqrt2\) ずつ離れています。\(k\) を大きくして、次の項が図から消える様子を見てください。`));
      const first = L.seq(30, (j) => { const x = term(j + 1); return [x[0], x[1], x[2]]; });
      const subs = HSEL.map((j) => [HSEQ[j][0], HSEQ[j][1], HSEQ[j][2]]);
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.86, maxH: 460, camera: [3.0, -3.6, 2.4], target: [0, 0, 0], fov: 34,
        init(S) {
          st.flat = false; st.set3 = -1;
          S.axes({ len: 1.45, names: [tx`\(x_1\)`, tx`\(x_2\)`, tx`\(x_3\)`] });
          st.sph = S.sphere([0, 0, 0], 1, { c: 'c3', opacity: 0.16, rough: 0.5 });
          st.box = S.box([2, 1, 2 / 3], [0, 0, 0], { c: 'c3', opacity: 0.16 });
          const B = [1, 0.5, 1 / 3], E = []; for (const a of [-1, 1]) for (const b of [-1, 1]) { E.push([[-B[0], a * B[1], b * B[2]], [B[0], a * B[1], b * B[2]]], [[a * B[0], -B[1], b * B[2]], [a * B[0], B[1], b * B[2]]], [[a * B[0], b * B[1], -B[2]], [a * B[0], b * B[1], B[2]]]); }
          st.edges = S.lines(E, { c: 'c3', opacity: 0.8 });
          st.pts = S.points(first, { r: 0.03, max: 30, c: 'c1' });
          st.sub = S.points(subs, { r: 0.035, max: 64, c: 'c2' });
          st.cur = S.sphere([0, 0, 0], 0.06, { c: 'hl' });
          st.lab = S.label('', [0, 0, 0], { small: true });
        },
        update(S) {
          if (st.set3 !== set) { st.set3 = set; st.sph.visible = !set; st.box.visible = !!set; st.edges.visible = !!set; st.sub.visible = !!set; st.pts.update(first); }
          st.cur.at(sh);
          st.lab.set([sh[0] + 0.12, sh[1] + 0.12, sh[2] + 0.14], set ? tx`\(x^{(${k})}\)` : tx`\(e_{${k}}\)`);
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const f2 = L.fig(st.v3, { x: [-1.6, 1.6], y: [-1.4, 1.4], equal: true, maxH: 380, axes: false });
          const pr = (p) => [p[0] * 0.86 - p[1] * 0.5, p[2] * 0.95 + (p[0] * 0.5 + p[1] * 0.86) * 0.3];
          [[1, 0, 0], [0, 1, 0], [0, 0, 1]].forEach((d) => f2.line([pr(d.map((c) => -1.3 * c)), pr(d.map((c) => 1.3 * c))], { c: 'muted', w: 1 }));
          if (!set) f2.line(L.seq(121, (i) => pr([Math.cos(i * TAU / 120), Math.sin(i * TAU / 120), 0])), { c: 'c3', w: 1.4, dash: '4 4' });
          first.forEach((p) => { const q = pr(p); f2.dot(q[0], q[1], { c: 'c1', r: 3 }); });
          if (set) subs.forEach((p) => { const q = pr(p); f2.dot(q[0], q[1], { c: 'c2', r: 3.5 }); });
          const q = pr(sh); f2.dot(q[0], q[1], { c: 'hl', r: 6 });
        },
      });
    },
  };

  window.LabModels = window.LabModels || {};
  window.LabModels['functional-analysis'] = { pn3, inf3, family, diagonal, spread, modulus, DYAD, XG, cantorF, ramp, MEAS, C0, C1, HSEQ, HSEL, ebasis, l2, dist, tailB, cubeTail };
})();
