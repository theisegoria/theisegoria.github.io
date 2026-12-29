'use strict';
(() => {
  const L = window.Lab, T = L.T, clamp = L.clamp, tx = String.raw;
  const D = (window.LabDefs = window.LabDefs || {});
  const nt = (x, d = 3) => (Math.abs(x) < 0.5 * 10 ** -d ? (0).toFixed(d) : x.toFixed(d));
  const isFlat = () => /[?&]flat\b/.test(location.search);
  const sum = (a) => a.reduce((s, x) => s + x, 0), mean = (a) => sum(a) / a.length;

  /* ================= models ================= */
  const nd = (x, m = 0, s = 1) => Math.exp(-0.5 * ((x - m) / s) ** 2) / (s * Math.sqrt(2 * Math.PI));
  const G1 = 1.8, G2 = 4.2, GS = 0.6; // the two groups
  const up = (x) => 1 / (1 + Math.exp(-((x - G1) ** 2 - (x - G2) ** 2) / (2 * GS * GS))); // chance of the upper group, given x
  // three joint densities on 0 < x, y < 6. lo, hi: where the slice at x lives; zs: height scale of the drawing.
  const SHAPES = [
    { zs: 6.6, f: (x, y, r) => { const a = x - 3, b = y - 3, k = 1 - r * r; return Math.exp(-(a * a - 2 * r * a * b + b * b) / (2 * k)) / (2 * Math.PI * Math.sqrt(k)); },
      fX: (x) => nd(x, 3), fY: (y) => nd(y, 3), cond: (y, x, r) => nd(y, 3 + r * (x - 3), Math.sqrt(1 - r * r)), m: (x, r) => 3 + r * (x - 3), s: (x, r) => Math.sqrt(1 - r * r), sY: 1, corr: (r) => r, lo: () => 0, hi: () => 6 },
    { zs: 15, f: (x, y) => (y > 0 && y < x && x < 6 ? 1 / 18 : 0), fX: (x) => (x > 0 && x < 6 ? x / 18 : 0), fY: (y) => (y > 0 && y < 6 ? (6 - y) / 18 : 0), cond: (y, x) => (y > 0 && y < x ? 1 / x : 0), m: (x) => x / 2, s: (x) => x / Math.sqrt(12), sY: Math.sqrt(2), corr: () => 0.5, lo: () => 0, hi: (x) => x },
    { zs: 6.6, f: (x, y) => 0.5 * (nd(x, G1, GS) * nd(y, G1, GS) + nd(x, G2, GS) * nd(y, G2, GS)), fX: (x) => 0.5 * (nd(x, G1, GS) + nd(x, G2, GS)), fY: (y) => 0.5 * (nd(y, G1, GS) + nd(y, G2, GS)), cond: (y, x) => (1 - up(x)) * nd(y, G1, GS) + up(x) * nd(y, G2, GS),
      m: (x) => G1 + (G2 - G1) * up(x), s: (x) => { const w = up(x); return Math.sqrt(GS * GS + w * (1 - w) * (G2 - G1) ** 2); }, sY: Math.sqrt(GS * GS + 1.44), corr: () => 1.44 / (GS * GS + 1.44), lo: () => 0, hi: () => 6 },
  ];
  // 24 points. x is symmetric about 0; e has mean 0, size 1 and is exactly uncorrelated with x.
  const N = 24, XS = (() => { const h = [0.05, 0.16, 0.27, 0.38, 0.49, 0.61, 0.74, 0.89, 1.07, 1.28, 1.56, 2.02], a = [...h.map((x) => -x).reverse(), ...h], s = Math.sqrt(mean(a.map((x) => x * x))); return a.map((x) => x / s); })();
  const std = (a) => { const m = mean(a), s = Math.sqrt(mean(a.map((x) => (x - m) ** 2))); return a.map((x) => (x - m) / s); };
  const EPS = (() => { const e = std(L.seq(N, (i) => XS[(i * 7 + 5) % N])), k = mean(e.map((x, i) => x * XS[i])); return std(e.map((x, i) => x - k * XS[i])); })();
  const cloud = (kind, r) => (kind === 0 ? XS.map((x, i) => [x, r * x + Math.sqrt(1 - r * r) * EPS[i]]) : kind === 1 ? std(XS.map((x, i) => x * x + 0.3 * EPS[i])).map((y, i) => [XS[i], 0.8 * y]) : L.seq(N, (i) => { const t = (2 * Math.PI * (i + 0.5)) / N, q = i % 2 ? 1.5 : 1.32; return [q * Math.cos(t), q * Math.sin(t)]; }));
  const stats = (P) => { const mx = mean(P.map((p) => p[0])), my = mean(P.map((p) => p[1])), A = P.map((p) => (p[0] - mx) * (p[1] - my)), vx = mean(P.map((p) => (p[0] - mx) ** 2)), vy = mean(P.map((p) => (p[1] - my) ** 2)); const pos = sum(A.filter((a) => a > 0)) / P.length, neg = sum(A.filter((a) => a < 0)) / P.length, cov = pos + neg; return { mx, my, vx, vy, pos, neg, cov, rho: cov / Math.sqrt(vx * vy) }; };
  // two dice: i first, j second
  const YS = [(i, j) => i + j, (i, j) => Math.max(i, j), (i, j) => i * j], GR = [(i) => i, (i) => 2 - (i % 2), (i, j) => Math.min(i, j)], NG = [6, 2, 6];
  function dice(y, g) {
    const Q = Array.from({ length: NG[g] }, () => []); for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) Q[GR[g](i, j) - 1].push(YS[y](i, j));
    const m = Q.map(mean), va = Q.map((q, k) => mean(q.map((x) => (x - m[k]) ** 2))), p = Q.map((q) => q.length / 36), E = sum(m.map((x, k) => x * p[k])), within = sum(va.map((x, k) => x * p[k])), between = sum(m.map((x, k) => p[k] * (x - E) ** 2));
    return { Q, m, va, p, E, within, between, total: within + between };
  }
  // height of column (i, j) while the piles are shared out: t 0 as rolled, 1 level inside each group, 2 level everywhere
  const height = (R, y, g, i, j, t) => { const a = YS[y](i, j), m = R.m[GR[g](i, j) - 1]; return t <= 1 ? a + (m - a) * t : m + (R.E - m) * (t - 1); };
  (window.LabModels = window.LabModels || {})['joint-distributions'] = { SHAPES, up, nd, XS, EPS, cloud, stats, dice, height, YS, GR };

  /* ================= shared pieces ================= */
  function frame(ctx) {
    const st = ctx.state; if (st.frame && st.frame.isConnected) return;
    ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host);
    st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame); st.ah = L.h('div', '', st.frame);
    const row = L.h('div', 'lab-row', st.frame), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
    st.cap2 = L.h('p', 'lab-cap', c1); st.g2 = L.h('div', '', c1); st.cap3 = L.h('p', 'lab-cap', c2); st.g3 = L.h('div', '', c2);
    st.leg = L.h('div', '', st.frame);
  }
  const TK = L.seq(7, (i) => [i, String(i)]);

  /* ================= 1. the joint density (3D) ================= */
  const K = 0.62, W0 = 3.45, WZ = 3.1, at = (x, y, z = 0) => [K * (x - 3), K * (y - 3), z];
  D['jd-surface'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, sh = clamp(Math.round(v.shape), 0, 2), r = clamp(v.r, -0.8, 0.8), M = SHAPES[sh], phone = (ctx.host.clientWidth || 900) < 560;
      frame(ctx); st.x = clamp(v.x, 0.2, 5.8);
      (st.capA = () => { const flat = st.flat || isFlat(); L.setText(st.cap1, T(tx`The joint density as a hill over the plane, cut open at \(X=x\). ${flat ? '' : 'Drag the gold ball to move the cut. '}The curves on the two walls are the densities of \(X\) alone and of \(Y\) alone, on a height scale of their own.`, tx`同時密度を平面の上の山として描き、\(X=x\) で切り開いた図です。${flat ? '' : '金色の玉をドラッグすると切り口が動きます。'}2 つの壁の曲線は \(X\) だけの密度と \(Y\) だけの密度で、高さの目盛りは山とは別です。`)); })();
      L.setText(st.cap3, T(tx`The same hill from above. The green dot is the mean of \(Y\) for this \(x\), and the bar reaches one standard deviation to each side. Drag the line.`, tx`同じ山を真上から見た図です。緑の点はこの \(x\) での \(Y\) の平均、棒はその両側に標準偏差 1 つ分です。線をドラッグできます。`));
      const side = () => {
        const cutoff = sh === 1 && st.x < 1; L.setText(st.cap2, T(tx`The cut face on its own (gold), and the same curve divided by its area (green): the density of \(Y\) once \(X\) is known.${cutoff ? tx` Here the green curve reaches up to \(${nt(1 / st.x, 2)}\), above the frame.` : ''}`, tx`切り口だけを取り出した曲線（金色）と、それを面積で割った曲線（緑）です。緑は \(X\) がわかった後の \(Y\) の密度です。${cutoff ? tx`ここでは緑の曲線は枠を超えて \(${nt(1 / st.x, 2)}\) まで達しています。` : ''}`));
        const x = st.x, a = M.fX(x), m = M.m(x, r), s = M.s(x, r); st.g2.replaceChildren(); st.g3.replaceChildren();
        const top = sh === 0 ? 0.72 : sh === 1 ? 1 : 0.76, f = L.fig(st.g2, { x: [0, 6], y: [0, top], aspect: 0.72, maxH: 320, xlabel: tx`\(y\)`, ylabel: T('density', '密度'), ticksX: TK });
        const step = (g, hi) => (sh === 1 ? [[0, 0], ...L.sample(0.0001, hi - 0.0001, 60, g), [hi, 0]] : L.sample(0, 6, 240, g));
        f.line(step(M.fY, 6), { c: 'c2', w: 2, dash: '6 4' }); const sl = step((y) => M.f(x, y, r), x); f.poly([[0, 0], ...sl, [sl.at(-1)[0], 0]], { c: 'hl', fill: 'hl', fo: 0.55, w: 2 }); f.line(step((y) => M.cond(y, x, r), x).map(([p, q]) => [p, Math.min(q, top)]), { c: 'c3', w: 3 });
        const g = L.fig(st.g3, { x: [0, 6], y: [0, 6], aspect: 0.72, maxH: 320, xlabel: tx`\(x\)`, ylabel: tx`\(y\)`, ticksX: TK, ticksY: TK }), pk = sh === 1 ? 1 / 9 : M.f(3, 3, r); const pm = sh === 2 ? M.f(G1, G1) : pk; g.raster((p, q) => M.f(p, q, r) / pm, { cmap: 'seq' });
        g.vline(x, { c: 'hl', w: 2.6, dash: false }); g.seg([x, m - s], [x, m + s], { c: 'c3', w: 5 }); g.dot(x, m, { c: 'c3', r: 6 }); g.handle(x, 0.35, { c: 'hl', axis: 'x', r: 8, bounds: [0.2, 5.8, 0, 6], label: 'x', onDrag: (u) => ctx.set('x', u) });
        const ind = sh === 0 && Math.abs(r) < 1e-9;
        ctx.readout([
          { k: T(tx`area of the cut face, \(f_X(x)\)`, tx`切り口の面積 \(f_X(x)\)`), v: `\\(${nt(a, 4)}\\)`, tone: 'key' },
          { k: tx`\(E[Y\mid X=x]\)`, v: `\\(${nt(m, 3)}\\)`, tone: 'key' },
          { k: T(tx`spread of \(Y\) for this \(x\)`, tx`この \(x\) での \(Y\) の標準偏差`), v: `\\(${nt(s, 3)}\\)` },
          { k: T(tx`spread of \(Y\) before`, tx`知る前の \(Y\) の標準偏差`), v: `\\(${nt(M.sY, 3)}\\)` },
          { k: T('correlation', '相関係数'), v: `\\(${nt(M.corr(r), 2)}\\)` },
        ], ind ? T('Every cut has the same shape, so knowing X tells you nothing about Y: they are independent.', 'どこで切っても同じ形なので、X を知っても Y については何もわかりません。独立です。')
          : sh === 0 ? T('The cut slides sideways with x but keeps its width: knowing X moves the forecast for Y and narrows it.', '切り口は x とともに横へずれますが、幅は変わりません。X を知ると、Y の予想は動き、幅が狭くなります。')
          : sh === 1 ? T('The smaller number lies anywhere below the larger one, all places equally likely.', '小さいほうの数は、大きいほうの数より下のどこにでも同じ起こりやすさであります。')
          : Math.abs(up(x) - 0.5) < 0.48 ? T('This X does not say which group the pair comes from, so the green curve has two humps.', 'この X からはどちらの集団かが決まらないので、緑の曲線には山が 2 つあります。')
            : T('This X all but settles which group the pair comes from, so the green curve has one hump. Move the cut to the middle.', 'この X からどちらの集団かがほぼ決まるので、緑の曲線の山は 1 つです。切り口を中央へ動かしてみてください。'));
      };
      // a sheet over x in [a, b]; its rims drop to the floor so that it reads as a solid
      const lid = (a, b) => (u, w) => { const nu = 72, nv = 72, i = Math.round(u * nu), j = Math.round(w * nv), x = a + (b - a) * clamp((i - 1) / (nu - 2), 0, 1), h = Math.max(M.hi(x), 1e-4), y = h * clamp((j - 1) / (nv - 2), 0, 1); const rim = i === 0 || j === 0 || i === nu || j === nv, e = 1e-5; return at(x, y, rim ? 0 : M.zs * M.f(clamp(x, e, 6 - e), clamp(y, e, h - e), r)); };
      const face = (x) => (u, w) => { const h = Math.max(M.hi(x), 1e-4), y = h * u; return at(x + 0.004, y, w * M.zs * M.f(x, clamp(y, 1e-5, h - 1e-5), r)); };
      const curve = (g) => L.sample(0.001, 5.999, 90, (t) => [t, WZ * g(t)]);
      const Q3 = (p) => [p[0] * 0.86 + p[1] * 0.5, p[2] * 0.95 + p[1] * 0.46 - p[0] * 0.2];
      const drawFlat = () => {
        st.v3.replaceChildren(); const x = st.x, f = L.fig(st.v3, { x: [-3.1, 3.1], y: [-1.75, 3], equal: true, axes: false, grid: false, maxH: 460 }), wall = (P) => f.poly(P.map(Q3), { c: 'muted', fill: 'muted', fo: 0.1, w: 1 }), B = K * W0, A = -B;
        wall([[A, A, 0], [B, A, 0], [B, B, 0], [A, B, 0]]); wall([[A, B, 0], [B, B, 0], [B, B, 1.5], [A, B, 1.5]]); wall([[A, A, 0], [A, B, 0], [A, B, 1.5], [A, A, 1.5]]);
        f.line(curve(M.fX).map(([t, z]) => Q3([K * (t - 3), B, z])), { c: 'c4', w: 2.4 }); f.line(curve(M.fY).map(([t, z]) => Q3([A, K * (t - 3), z])), { c: 'c2', w: 2.4 });
        for (let q = 0; q <= 24; q++) { const X = (6 * q) / 24, h = M.hi(X); if (h < 1e-6) continue; const on = X <= x; const P = L.sample(0, h, 60, (y) => [y, M.zs * M.f(clamp(X, 1e-5, 6 - 1e-5), clamp(y, 1e-5, h - 1e-5), r)]).map(([y, z]) => Q3(at(X, y, z))); f.line([Q3(at(X, 0)), ...P, Q3(at(X, h))], { c: 'c1', w: on ? 1.6 : 1, op: on ? 0.9 : 0.3 }); }
        const h = M.hi(x), P = L.sample(0, h, 90, (y) => [y, M.zs * M.f(x, clamp(y, 1e-5, h - 1e-5), r)]).map(([y, z]) => Q3(at(x, y, z))); f.poly([Q3(at(x, 0)), ...P, Q3(at(x, h))], { c: 'hl', fill: 'hl', fo: 0.7, w: 2 }); f.dot(...Q3([K * (x - 3), B, WZ * M.fX(x)]), { c: 'hl', r: 6 });
      };
      const apply = () => {
        const S = st.S3; if (!S || st.flat) return; const x = st.x, X = K * (x - 3), B = K * W0, hx = WZ * M.fX(x);
        st.solid.update(lid(0, x)); st.ghost.update(lid(x, 6)); st.cut.update(face(x));
        st.rim.update(L.sample(0, 1, 90, (u) => [u, 0]).map(([u]) => face(x)(u, 1)));
        if (st.key !== `${sh}|${r}`) { st.key = `${sh}|${r}`; st.wx.update(curve(M.fX).map(([t, z]) => [K * (t - 3), B - 0.02, z + 0.01])); st.wy.update(curve(M.fY).map(([t, z]) => [-B + 0.02, K * (t - 3), z + 0.01])); st.ax.update((u, w) => [K * (6 * u - 3), B - 0.01, w * WZ * M.fX(clamp(6 * u, 0.001, 5.999))]); st.ay.update((u, w) => [-B + 0.01, K * (6 * u - 3), w * WZ * M.fY(clamp(6 * u, 0.001, 5.999))]); }
        st.dot.at([X, B - 0.03, hx]); st.link.update([[[X, K * (M.hi(x) - 3), 0.012], [X, B - 0.02, 0.012]], [[X, B - 0.02, 0.012], [X, B - 0.02, hx]]]); st.hd.at([X, -B - 0.02, 0.05]); S.invalidate();
      };
      const show = () => { side(); if (st.flat) drawFlat(); else apply(); };
      st.anim?.stop(); st.ah.replaceChildren();
      st.anim = L.animator(st.ah, (dt, t, lab) => { if (dt > 0 || t > 0) { st.x = Math.min(5.6, 0.4 + 0.87 * t); ctx.set('x', st.x, true); show(); } lab.textContent = `x = ${st.x.toFixed(1)}`; return st.x < 5.6; }, { autoplay: false, once: true, duration: 6, playLabel: T('Sweep the cut', '切り口を動かす') });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'hl', kind: 'fill', label: T(tx`the cut at \(X=x\)`, tx`\(X=x\) の切り口`) }, { c: 'c3', label: T(tx`density of \(Y\) given \(x\)`, tx`\(x\) を知ったときの \(Y\) の密度`) }, { c: 'c2', label: T(tx`density of \(Y\) alone`, tx`\(Y\) だけの密度`) }, { c: 'c4', label: T(tx`density of \(X\) alone`, tx`\(X\) だけの密度`) }]);
      side();
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.98 : 0.62, maxH: 560, camera: phone ? [6.6, -10.6, 7.0] : [4.9, -7.9, 5.4], target: [0.05, 0.1, 0.36], fov: 30,
        label: T('A hill over a square floor, cut open by a gold face, with two curves on the back walls. Drag to rotate; drag the gold ball to move the cut.', '四角い床の上の山を金色の面で切り開いた 3D 図。奥の 2 つの壁に曲線があります。ドラッグで回転、金色の玉で切り口が動きます。'),
        init(S) {
          st.flat = false; st.S3 = S; st.key = ''; const TH = S.THREE, B = K * W0, pale = () => S.mat(S.dark ? '#4a4843' : '#e9e5da', { rough: 0.85, coat: 0.05 }), slab = (a, b, c, p) => { const m = new TH.Mesh(new TH.BoxGeometry(a, b, c), pale()); m.position.set(...p); m.receiveShadow = true; S.add(m); };
          slab(2 * B, 2 * B, 0.06, [0, 0, -0.035]); slab(2 * B + 0.06, 0.06, 1.62, [-0.03, B + 0.03, 0.745]); slab(0.06, 2 * B, 1.62, [-B - 0.03, 0, 0.745]);
          const g = []; for (let i = 0; i <= 6; i++) { g.push([at(i, 0, 0.004), at(i, 6, 0.004)], [at(0, i, 0.004), at(6, i, 0.004)]); } S.lines(g, { c: 'muted', opacity: 0.5, w: 1 });
          const o = { nu: 72, nv: 72, side: TH.DoubleSide };
          st.solid = S.surface(lid(0, 3), { ...o, c: 'c1', rough: 0.5, coat: 0.3, wire: true, wireEvery: 6, wireEveryV: 6 }); st.ghost = S.surface(lid(3, 6), { ...o, c: 'c1', opacity: 0.3, rough: 0.5, coat: 0.1 });
          st.cut = S.surface(face(3), { nu: 80, nv: 2, c: 'hl', rough: 0.45, coat: 0.25, side: TH.DoubleSide }); st.rim = S.tube([[0, 0, 0], [0, 1, 0]], { r: 0.013, c: 'hl' });
          st.wx = S.tube([[0, 0, 0], [1, 0, 0]], { r: 0.02, c: 'c4' }); st.wy = S.tube([[0, 0, 0], [0, 1, 0]], { r: 0.02, c: 'c2' }); const wa = { nu: 90, nv: 2, opacity: 0.35, rough: 0.8, coat: 0, side: TH.DoubleSide }; st.ax = S.surface((u, w) => [u, B, w], { ...wa, c: 'c4' }); st.ay = S.surface((u, w) => [-B, u, w], { ...wa, c: 'c2' });
          st.dot = S.sphere([0, 0, 0], 0.055, { c: 'hl', glow: 0.3 }); st.link = S.lines([], { c: 'hl', opacity: 0.95, w: 2 });
          st.hd = S.handle([0, 0, 0], { c: 'hl', r: 0.085, plane: [[0, 0, 1], [0, 0, 0.05]], onDrag: (w) => { const x = clamp(Math.round((w.x / K + 3) * 10) / 10, 0.2, 5.8); ctx.set('x', x); return [K * (x - 3), -B - 0.02, 0.05]; } });
          S.label(tx`\(x\)`, [B + 0.12, -B, 0.02]); S.label(tx`\(y\)`, [B + 0.12, B, 0.02]); S.label(tx`\(f_X\)`, [B - 0.25, B, 1.42], { c: 'c4' }); S.label(tx`\(f_Y\)`, [-B, -B + 0.2, 1.42], { c: 'c2' });
        },
        update(S) { apply(); S.fitStage?.(); }, fallback() { st.flat = true; st.capA(); drawFlat(); },
      });
    },
  };

  /* ================= 2. covariance as rectangles (2D) ================= */
  D['jd-rectangles'] = {
    render(ctx, v) {
      const st = ctx.state, kind = clamp(Math.round(v.kind), 0, 2), r = clamp(v.r, -1, 1), c = clamp(v.c, 0.5, 1.5), key = `${kind}|${r}`; if (st.key !== key) { st.key = key; st.mv = null; }
      const P = cloud(kind, r).map(([x, y]) => [x, c * y]), I = 22; if (st.mv) P[I] = [st.mv[0], st.mv[1] * c]; const s = stats(P);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T('Each point and the center of all points span a rectangle. Reddish ones count as plus, bluish ones as minus. Drag the gold point.', '各点と全体の中心が長方形を張ります。赤みの色は正、青みの色は負として数えます。金色の点をドラッグできます。'));
      const f = L.fig(c1, { x: [-3, 3], y: [-3.7, 3.7], aspect: 1, maxH: 440, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
      P.forEach(([x, y], i) => { const a = (x - s.mx) * (y - s.my), on = i === I; f.rect(Math.min(x, s.mx), Math.min(y, s.my), Math.abs(x - s.mx), Math.abs(y - s.my), { c: a >= 0 ? 'pos' : 'neg', fill: a >= 0 ? 'pos' : 'neg', fo: on ? 0.3 : 0.085, w: on ? 1.8 : 0.5, layer: 'under' }); });
      f.vline(s.mx, { c: 'ink', w: 1.4 }); f.hline(s.my, { c: 'ink', w: 1.4 }); P.forEach(([x, y], i) => { if (i !== I) f.dot(x, y, { c: (x - s.mx) * (y - s.my) >= 0 ? 'pos' : 'neg', r: 4.2 }); });
      f.handle(P[I][0], P[I][1], { c: 'hl', r: 8, bounds: [-2.9, 2.9, -3.5, 3.5], label: T('One of the points', '点の 1 つ'), onDrag: (x, y) => { st.mv = [clamp(x, -2.9, 2.9), clamp(y, -3.5, 3.5) / c]; ctx.redraw(); } });
      L.setText(L.h('p', 'lab-cap', c2), T('The signed areas added up and divided by the number of points. What is left over is the covariance.', '符号つきの面積をたし合わせ、点の個数で割ったものです。差し引きの残りが共分散です。'));
      const g = L.fig(c2, { x: [0, 3], y: [-1.75, 1.75], aspect: 0.68, maxH: 300, ticksX: [], ylabel: T('area per point', '1 点あたりの面積') }); g.hline(0, { c: 'muted', w: 1.2, dash: false });
      [[s.pos, 'pos', T('plus', '正')], [s.neg, 'neg', T('minus', '負')], [s.cov, 'hl', T('covariance', '共分散')]].forEach(([h, col, name], i) => { const q = clamp(h, -1.7, 1.7); g.rect(i + 0.24, Math.min(0, q), 0.52, Math.abs(q), { c: col, fill: col, fo: 0.6, w: 1.5 }); g.text(i + 0.5, clamp(q, -1.4, 1.4), `\\(${nt(h, 2)}\\)`, { dy: q >= 0 ? -8 : 18, small: true }); g.text(i + 0.5, q >= 0 ? 0 : 0, name, { dy: q >= 0 ? 18 : -8, small: true, c: 'muted' }); });
      L.setText(L.h('p', 'lab-cap', c2), T('The correlation, on its fixed scale from −1 to 1.', '相関係数を、−1 から 1 までの決まった目盛りで表したものです。'));
      const q = L.fig(c2, { x: [-1.12, 1.12], y: [-1, 1], aspect: 0.2, maxH: 90, ticksX: [[-1, '−1'], [-0.5, '−0.5'], [0, '0'], [0.5, '0.5'], [1, '1']], ticksY: [], grid: false }); q.seg([-1, 0], [1, 0], { c: 'muted', w: 3 }); q.seg([0, 0], [s.rho, 0], { c: 'hl', w: 8 }); q.seg([0, -0.5], [0, 0.5], { c: 'muted', w: 1.5 }); q.dot(s.rho, 0, { c: 'hl', r: 8 });
      L.legend(ctx.host, [{ c: 'pos', kind: 'fill', label: T('both above or both below the mean', '両方が平均より上、または両方が下') }, { c: 'neg', kind: 'fill', label: T('one above, one below', '一方が上、もう一方が下') }]);
      ctx.readout([
        { k: T('covariance', '共分散'), v: `\\(${nt(s.cov, 3)}\\)`, tone: 'key' }, { k: tx`\(\sigma_X\)`, v: `\\(${nt(Math.sqrt(s.vx), 3)}\\)` }, { k: tx`\(\sigma_Y\)`, v: `\\(${nt(Math.sqrt(s.vy), 3)}\\)` }, { k: T(tx`correlation \(\rho\)`, tx`相関係数 \(\rho\)`), v: `\\(${nt(s.rho, 3)}\\)`, tone: 'key' },
      ], st.mv ? T('One point far from the center has a large rectangle, so it can pull the covariance on its own.', '中心から遠い 1 点は大きな長方形をもつので、1 点だけで共分散を大きく動かせます。')
        : kind ? T('Plus and minus cancel exactly, so the correlation is zero. Yet knowing x tells you a lot about y.', '正と負がちょうど打ち消し合い、相関係数は 0 です。それでも x を知れば y について多くのことがわかります。')
          : Math.abs(r) > 0.999 ? T('All the points lie on one line, so the correlation is as large as it can be.', 'すべての点が 1 本の直線にのっているので、相関係数の大きさは最大です。') : T('Stretching y changes the covariance by the same factor. The correlation does not move.', 'y を引き伸ばすと、共分散は同じ倍率で変わります。相関係数は動きません。'));
    },
  };

  /* ================= 3. conditional expectation with two dice (3D) ================= */
  const PT = 0.5, SD = 0.42, UZ = [0.17, 0.31, 0.062], YN = [[tx`the total`, '目の和'], ['the larger die', '大きいほうの目'], ['the product', '目の積']], pos = (i) => (i - 3.5) * PT;
  const FACES = { 1: [2, 3], 2: [6, 3], 3: [2, 6], 4: [2, 1], 5: [1, 3], 6: [5, 3] }; // [front, right] for each top face
  const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]], 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]] };
  function roundBox(TH, a, rad) { const g = new TH.BoxGeometry(a, a, a, 10, 10, 10), p = g.attributes.position, n = g.attributes.normal, h = a / 2 - rad; for (let i = 0; i < p.count; i++) { const q = [p.getX(i), p.getY(i), p.getZ(i)], c = q.map((x) => clamp(x, -h, h)), d = q.map((x, k) => x - c[k]), l = Math.hypot(...d) || 1; p.setXYZ(i, ...c.map((x, k) => x + (rad * d[k]) / l)); n.setXYZ(i, ...d.map((x) => x / l)); } return g; }
  function grain(TH) { const w = 64, h = 64, a = new Uint8Array(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = x / w, s = 0.5 + 0.5 * Math.sin(2 * Math.PI * (6 * u + 0.35 * Math.sin(2 * Math.PI * (y / h)))), k = 0.86 + 0.1 * s + 0.04 * (((x * 73 + (y >> 3) * 31) % 17) / 17), i = 4 * (y * w + x); a[i] = a[i + 1] = a[i + 2] = Math.min(255, 255 * k); a[i + 3] = 255; } const t = new TH.DataTexture(a, w, h, TH.RGBAFormat); t.wrapS = t.wrapT = TH.RepeatWrapping; t.colorSpace = TH.SRGBColorSpace; t.magFilter = TH.LinearFilter; t.minFilter = TH.LinearFilter; t.needsUpdate = true; return t; }
  D['jd-dice'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, y = clamp(Math.round(v.y), 0, 2), g = clamp(Math.round(v.g), 0, 2), x = clamp(Math.round(v.x), 1, 6), G = g === 1 ? 2 - (x % 2) : x, R = dice(y, g), phone = (ctx.host.clientWidth || 900) < 560;
      frame(ctx); st.t = clamp(v.t, 0, 2); const told = [T(tx`the first die shows \(${x}\)`, tx`1 つ目のサイコロは \(${x}\)`), x % 2 ? T('the first die is odd', '1 つ目のサイコロは奇数') : T('the first die is even', '1 つ目のサイコロは偶数'), T(tx`the smaller number is \(${x}\)`, tx`小さいほうの目は \(${x}\)`)][g];
      (st.capA = () => L.setText(st.cap1, T(tx`The 36 equally likely rolls of two dice. The height of each block is \(Y\), ${YN[y][0]}. In gold: the rolls in which ${told}. ${st.flat || isFlat() ? 'The first die runs left to right, the second from front to back.' : 'The orange dice in front show the first roll, the white ones the second.'}`, tx`2 つのサイコロの、同じ確率で起こる 36 通りの目です。角材の高さは \(Y\)（${YN[y][1]}）です。金色は「${told}」となる目の出方です。${st.flat || isFlat() ? '1 つ目は左から右へ、2 つ目は手前から奥へ並んでいます。' : '手前の橙色のサイコロが 1 つ目、白いサイコロが 2 つ目です。'}`)))();
      L.setText(st.cap2, T(tx`The mean of \(Y\) in each group, with one standard deviation to each side. The dashed line is the mean over all 36 rolls.`, tx`各グループでの \(Y\) の平均と、両側に標準偏差 1 つ分です。破線は 36 通り全体の平均です。`));
      L.setText(st.cap3, T(tx`The variance of \(Y\) in two parts: the scatter inside the groups, and the scatter of the group means.`, tx`\(Y\) の分散を 2 つに分けた図です。グループの中の散らばりと、グループの平均どうしの散らばりです。`));
      const now = () => (st.t <= 1 ? R.within * (1 - st.t) ** 2 + R.between : R.between * (2 - st.t) ** 2);
      const side = () => {
        st.g2.replaceChildren(); st.g3.replaceChildren(); const n = R.m.length, hi = [13, 6.9, 37][y], f = L.fig(st.g2, { x: [0.4, n + 0.6], y: [0, hi], aspect: 0.74, maxH: 320, xlabel: [T('first die', '1 つ目の目'), T('first die', '1 つ目の目'), T('smaller number', '小さいほうの目')][g], ylabel: tx`\(Y\)`, ticksX: g === 1 ? [[1, T('odd', '奇数')], [2, T('even', '偶数')]] : L.seq(6, (i) => [i + 1, String(i + 1)]) });
        f.hline(R.E, { c: 'c2', w: 2, dash: '6 4' }); R.m.forEach((m, k) => { const s = Math.sqrt(R.va[k]), on = k + 1 === G, c = on ? 'hl' : 'c1'; f.rect(k + 1 - 0.07, m - s, 0.14, 2 * s, { c, fill: c, fo: 0.55, nostroke: true }); f.dot(k + 1, m, { c, r: on ? 8 : 6 }); });
        const top = R.total * 1.3, h = L.fig(st.g3, { x: [0, 3], y: [0, top], aspect: 0.74, maxH: 320, ticksX: [], ylabel: T('variance', '分散') }), bar = (i, a, b, c, lab) => { if (b - a > 1e-9) { h.rect(i + 0.55, a, 0.6, b - a, { c, fill: c, fo: 0.6, w: 1.5 }); if (b - a > top * 0.09) h.text(i + 0.85, (a + b) / 2, lab ?? `\\(${nt(b - a, 2)}\\)`, { dy: 5, small: true }); } };
        bar(0, 0, R.between, 'c1'); bar(0, R.between, R.total, 'c2'); const a = st.t <= 1 ? R.between : now(); bar(1.5, 0, a, 'c1'); bar(1.5, a, now(), 'c2'); h.text(0.85, R.total, T('as rolled', '元のまま'), { dy: -8, small: true, c: 'muted' }); h.text(2.35, now(), T('blocks now', 'いまの角材'), { dy: -8, small: true, c: 'muted' });
        ctx.readout([
          { k: T('mean in the gold group', '金色のグループの平均'), v: `\\(${nt(R.m[G - 1], 3)}\\)`, tone: 'key' }, { k: T('variance in the gold group', '金色のグループの分散'), v: `\\(${nt(R.va[G - 1], 3)}\\)` }, { k: tx`\(E[Y]\)`, v: `\\(${nt(R.E, 3)}\\)`, tone: 'key' },
          { k: tx`\(\operatorname{Var}Y\)`, v: `\\(${nt(R.total, 3)}=${nt(R.within, 3)}+${nt(R.between, 3)}\\)` },
        ], st.t < 0.02 ? T('The blocks stand as rolled. Share the wood out to level them.', '角材は目のとおりの高さです。木を分け合って平らにしてみてください。') : Math.abs(st.t - 1) < 0.02 ? T('Level inside every group: each block now shows the conditional mean for its group.', 'どのグループの中も平らになりました。角材の高さは、そのグループでの条件付き期待値です。') : st.t > 1.98 ? T('Level everywhere: averaging the group means gives the mean of all 36 rolls.', '全体が平らになりました。グループの平均を平均すると、36 通り全体の平均になります。') : T('Wood moves from tall blocks to short ones. The total amount never changes.', '高い角材から低い角材へ木が移ります。全体の量は変わりません。'));
      };
      const Q3 = (p) => [p[0] * 0.9 + p[1] * 0.46, p[2] * 0.95 + p[1] * 0.5 - p[0] * 0.1];
      const drawFlat = () => {
        st.v3.replaceChildren(); const f = L.fig(st.v3, { x: [-2.6, 2.6], y: [-1.5, 3], equal: true, axes: false, grid: false, maxH: 460 }), h = SD / 2;
        for (let j = 6; j >= 1; j--) for (let i = 1; i <= 6; i++) { const X = pos(i), Y = pos(j), z = UZ[y] * height(R, y, g, i, j, st.t), k = GR[g](i, j), c = k === G ? 'hl' : 'muted', e = k === G || k % 2 ? 1 : 0.45; for (const [q, o] of [[[[-h, -h, 0], [h, -h, 0], [h, -h, z], [-h, -h, z]], 0.45], [[[-h, -h, z], [h, -h, z], [h, h, z], [-h, h, z]], 0.25]]) { const pts = q.map((p) => Q3([X + p[0], Y + p[1], p[2]])); f.poly(pts, { c: 'plate', fill: 'plate', fo: 1, w: 0.5 }); f.poly(pts, { c, fill: c, fo: o * e, w: 1 }); } }
        L.seq(6, (i) => { f.text(...Q3([pos(i + 1), pos(1) - 0.42, 0]), String(i + 1), { small: true, dy: 6 }); f.text(...Q3([pos(6) + 0.44, pos(i + 1), 0]), String(i + 1), { small: true, dy: 4 }); });
      };
      const apply = () => {
        const S = st.S3; if (!S || st.flat) return; const TH = S.THREE, M = new TH.Matrix4(), q = new TH.Quaternion(), p = new TH.Vector3(), s = new TH.Vector3(), col = [new TH.Color('#d8ae78'), new TH.Color('#9a6a42'), S.colour('hl')]; let n = 0;
        for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) { const z = UZ[y] * height(R, y, g, i, j, st.t), k = GR[g](i, j); M.compose(p.set(pos(i), pos(j), z / 2), q, s.set(SD, SD, z)); st.im.setMatrixAt(n, M); st.im.setColorAt(n, k === G ? col[2] : col[k % 2]); n++; }
        st.im.instanceMatrix.needsUpdate = true; st.im.instanceColor.needsUpdate = true; st.im.computeBoundingSphere?.(); S.invalidate();
      };
      const show = () => { side(); if (st.flat) drawFlat(); else apply(); };
      st.anim?.stop(); st.ah.replaceChildren();
      st.anim = L.animator(st.ah, (dt, t, lab) => { if (dt > 0 || t > 0) { const u = Math.min(2, Math.max(0, t / 2.2)), k = Math.floor(u), w = u - k, e = Math.min(1, w / 0.75); st.t = Math.min(2, k + 0.5 - 0.5 * Math.cos(Math.PI * e)); ctx.set('t', st.t, true); show(); } lab.textContent = st.t <= 1 ? T('leveling inside each group', 'グループの中を平らに') : T('leveling everything', '全体を平らに'); return t < 4.4; }, { autoplay: false, once: true, duration: 4.4, playLabel: T('Share out the wood', '木を分け合う') });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'hl', kind: 'fill', label: T('the group you are told about', '知らされたグループ') }, { c: 'c2', kind: 'fill', label: T('variance inside the groups', 'グループの中の分散') }, { c: 'c1', kind: 'fill', label: T('variance of the group means', 'グループの平均の分散') }]);
      side();
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 1 : 0.64, maxH: 560, camera: phone ? [5.6, -10.2, 7.4] : [4.3, -7.7, 5.7], target: [0.12, -0.1, 0.55], fov: 30,
        label: T('A six by six array of wooden blocks on a tray, with dice along two edges. Drag to rotate.', '盆の上に 6 行 6 列に並んだ角材と、2 つの辺に置かれたサイコロの 3D 図。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; st.S3 = S; const TH = S.THREE, box = new TH.BoxGeometry(1, 1, 1); st.im = new TH.InstancedMesh(box, S.mat('#ffffff', { map: grain(TH), rough: 0.55, coat: 0.2, coatRough: 0.4 }), 36); st.im.castShadow = st.im.receiveShadow = true; st.im.frustumCulled = false; for (let i = 0; i < 36; i++) st.im.setColorAt(i, new TH.Color('#fff')); S.add(st.im);
          const tray = new TH.Mesh(new TH.BoxGeometry(6 * PT + 0.16, 6 * PT + 0.16, 0.08), S.mat('#5b4030', { rough: 0.6, coat: 0.3 })); tray.position.z = -0.042; tray.receiveShadow = true; S.add(tray);
          const a = 0.3, geo = roundBox(TH, a, 0.05), pip = [[], []], h = a / 2 - 0.042, z0 = -0.082 + a / 2, u = a * 0.25;
          [0, 1].forEach((w) => { const mat = S.mat(w ? '#f1eee6' : '#d9692b', { rough: 0.25, coat: 0.7 }); for (let k = 1; k <= 6; k++) { const c = w ? [6 * PT / 2 + 0.36, pos(k), z0] : [pos(k), -6 * PT / 2 - 0.36, z0], m = new TH.Mesh(geo, mat); m.position.set(...c); m.castShadow = m.receiveShadow = true; S.add(m); const [fr, ri] = FACES[k]; for (const [p, q] of PIPS[k]) pip[w].push([c[0] + p * u, c[1] + q * u, c[2] + h]); for (const [p, q] of PIPS[fr]) pip[w].push([c[0] + p * u, c[1] - h, c[2] + q * u]); for (const [p, q] of PIPS[ri]) pip[w].push([c[0] + h, c[1] + p * u, c[2] + q * u]); } });
          S.points(pip[0], { r: 0.05, max: pip[0].length, colours: pip[0].map(() => new TH.Color('#fbf7ee')) }); S.points(pip[1], { r: 0.05, max: pip[1].length, colours: pip[1].map(() => new TH.Color('#26241f')) });
        },
        update(S) { apply(); S._floorZ = -0.084; S.fitStage?.(); }, fallback() { st.flat = true; st.capA(); drawFlat(); },
      });
    },
  };
})();
