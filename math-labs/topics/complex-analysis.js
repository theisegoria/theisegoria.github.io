'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = window.LabDefs = window.LabDefs || {};
  const PI = Math.PI, TAU = 2 * Math.PI, tx = String.raw;
  const nm = (x, d = 3) => fmt(x, d).replace(/−/g, '-');

  /* ================= models (pure mathematics, no DOM) ================= */
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const div = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
  const pw = (z, k) => { let r = [1, 0]; for (let i = 0; i < k; i++) r = mul(r, z); return r; };
  const cexp = (z) => { const m = Math.exp(z[0]); return [m * Math.cos(z[1]), m * Math.sin(z[1])]; };
  const csin = (z) => [Math.sin(z[0]) * Math.cosh(z[1]), Math.cos(z[0]) * Math.sinh(z[1])];
  const ccos = (z) => [Math.cos(z[0]) * Math.cosh(z[1]), -Math.sin(z[0]) * Math.sinh(z[1])];
  const arg = (z) => Math.atan2(z[1], z[0]);
  const cabs = (z) => Math.hypot(z[0], z[1]);
  const scl = (z, s) => [z[0] * s, z[1] * s];
  // integral of g over the circle |z - c| = r, counterclockwise, by the trapezoid rule (spectrally accurate for smooth periodic integrands)
  function circleIntegral(g, c, r, M = 720) {
    let I = [0, 0];
    for (let j = 0; j < M; j++) { const t = TAU * j / M, e = [Math.cos(t), Math.sin(t)], z = add(c, scl(e, r)); I = add(I, mul(g(z), scl([-e[1], e[0]], r * TAU / M))); }
    return I;
  }
  // the entire functions of the Cauchy experiment, with their derivatives of order 0, 1, 2
  const ENTIRE = [
    { f: cexp, d: [cexp, cexp, cexp], name: 'e^z' },
    { f: (z) => add(sub(pw(z, 3), z), [1, 0]), d: [(z) => add(sub(pw(z, 3), z), [1, 0]), (z) => sub(scl(mul(z, z), 3), [1, 0]), (z) => scl(z, 6)], name: 'z^3-z+1' },
    { f: csin, d: [csin, ccos, (z) => scl(csin(z), -1)], name: '\\sin z' },
  ];
  const FACT = [1, 1, 2];
  // n!/(2 pi i) times the integral of f/(z - z0)^(n+1) round |z| = R: Cauchy's integral formula for f^(n)(z0)
  function cauchy(k, R, z0, n) {
    const F = ENTIRE[k].f, I = circleIntegral((z) => div(F(z), pw(sub(z, z0), n + 1)), [0, 0], R, 1440);
    return scl(div(I, [0, TAU]), FACT[n]);
  }
  const maxMod = (k, R, M = 360) => { let m = 0; for (let j = 0; j < M; j++) { const t = TAU * j / M; m = Math.max(m, cabs(ENTIRE[k].f([R * Math.cos(t), R * Math.sin(t)]))); } return m; };
  // the meromorphic function of the argument-principle experiment: zeros zs, poles ps
  const ratF = (zs, ps) => (z) => { let w = [1, 0]; for (const a of zs) w = mul(w, sub(z, a)); for (const p of ps) w = div(w, sub(z, p)); return w; };
  // winding number of f(gamma) round 0 for gamma the circle |z| = R
  function winding(f, R, M = 2000) {
    let tot = 0, prev = arg(f([R, 0]));
    for (let j = 1; j <= M; j++) { const t = TAU * j / M, a = arg(f([R * Math.cos(t), R * Math.sin(t)])); let d = a - prev; d -= TAU * Math.round(d / TAU); tot += d; prev = a; }
    return tot / TAU;
  }
  // Rouche: max over |z| = R of |f - g| / |g| for g = z^k
  function rouche(f, k, R, M = 720) { let m = 0; for (let j = 0; j < M; j++) { const t = TAU * j / M, z = [R * Math.cos(t), R * Math.sin(t)], g = pw(z, k); m = Math.max(m, cabs(sub(f(z), g)) / cabs(g)); } return m; }
  // real integrals by the upper semicircle: integrands, exact values and residues in the upper half plane
  const R4 = [Math.SQRT1_2, Math.SQRT1_2], R4b = [-Math.SQRT1_2, Math.SQRT1_2];
  const REAL = [
    { f: () => (z) => div([1, 0], add([1, 0], mul(z, z))), exact: () => PI, poles: () => [[0, 1]] },
    { f: () => (z) => div([1, 0], add([1, 0], pw(z, 4))), exact: () => PI / Math.SQRT2, poles: () => [R4, R4b] },
    { f: (k) => (z) => div(cexp(mul([0, k], z)), add([1, 0], mul(z, z))), exact: (k) => PI * Math.exp(-k), poles: () => [[0, 1]] },
    { f: () => (z) => div([1, 0], pw(add([1, 0], mul(z, z)), 2)), exact: () => PI / 2, poles: () => [[0, 1]] },
  ];
  // residues by a small circle round each pole
  const residueAt = (f, p) => div(circleIntegral(f, p, 1e-3, 256), [0, TAU]);
  function semicircle(kind, R, k = 1, M = 2400) {
    const f = REAL[kind].f(k);
    let seg = [0, 0];   // Simpson on [-R, R]
    for (let j = 0; j <= M; j++) { const x = -R + 2 * R * j / M, w = j === 0 || j === M ? 1 : j % 2 ? 4 : 2; seg = add(seg, scl(f([x, 0]), w * 2 * R / M / 3)); }
    let arc = [0, 0], ml = 0;
    for (let j = 0; j < M; j++) { const t = PI * (j + 0.5) / M, e = [Math.cos(t), Math.sin(t)], z = scl(e, R); const fz = f(z); ml = Math.max(ml, cabs(fz)); arc = add(arc, mul(fz, scl([-e[1], e[0]], R * PI / M))); }
    const res = REAL[kind].poles(k).map((p) => residueAt(f, p));
    const sumRes = res.reduce((s, r) => add(s, r), [0, 0]);
    return { seg, arc, total: add(seg, arc), twoPiI: mul([0, TAU], sumRes), res, ml: ml * PI * R, exact: REAL[kind].exact(k) };
  }
  // conformal: the angle between the images of two directions at z0 under z^k
  function angleOut(k, z0, th1, th2) {
    const F = (z) => pw(z, k), w0 = F(z0), eps = 1e-5;
    const dirOut = (th) => { const q = F(add(z0, [eps * Math.cos(th), eps * Math.sin(th)])); return arg(sub(q, w0)); };
    let out = dirOut(th2) - dirOut(th1); out = ((out % TAU) + TAU) % TAU; return out;
  }

  /* ---------- 3. harmonic conjugates: model ---------- */
  const FUNCS = [
    { g: (z) => mul(z, z), d: (z) => [2 * z[0], 2 * z[1]], name: 'z^2', step: 1, cap: 9, k: 0.32 },
    { g: (z) => pw(z, 3), d: (z) => mul([3, 0], mul(z, z)), name: 'z^3', step: 2.5, cap: 25, k: 0.075 },
    { g: cexp, d: cexp, name: 'e^z', step: 1, cap: 8, k: 0.17 },
    { g: (z) => div([1, 0], z), d: (z) => div([-1, 0], mul(z, z)), name: '\\frac1z', step: 0.5, cap: 5, k: 0.55 },
  ];
  const HRING = 0.35, HB = 2.3, HC = 1.3;
  function harmonicSetup(v) {
    const Fn = FUNCS[Math.round(v.fn ?? 0)] || FUNCS[0], ph = v.phase * PI / 180, rot = [Math.cos(ph), Math.sin(ph)];
    const F = (z) => mul(rot, Fn.g(z)), dF = (z) => mul(rot, Fn.d(z));
    const p = [v.px ?? 0.9, v.py ?? 0.6], d = dF(p), m = Math.hypot(...d);
    const gu = [d[0], -d[1]], gv = [d[1], d[0]];
    let mean = 0; const NR = 720;
    for (let i = 0; i < NR; i++) { const t = TAU * i / NR; mean += F([p[0] + HRING * Math.cos(t), p[1] + HRING * Math.sin(t)])[0] / NR; }
    return { Fn, F, dF, p, d, m, gu, gv, w: F(p), mean, encl: Fn === FUNCS[3] && Math.hypot(...p) < HRING };
  }
  // residue experiment: f(z) = 1/(z - a) + 2/(z - b), a = pole on the real axis, b = 0.9 + 0.9i; contour |z - c| = r anticlockwise
  const RB = [0.9, 0.9];
  function residueModel(v) {
    const c = [v.cx ?? 0, v.cy ?? 0], r = v.radius, A = [v.pole, 0];
    const poles = [{ p: A, res: 1, name: 'a' }, { p: RB, res: 2, name: 'b' }];
    const f = (z) => { const u = div([1, 0], [z[0] - A[0], z[1] - A[1]]), w = div([2, 0], [z[0] - RB[0], z[1] - RB[1]]); return [u[0] + w[0], u[1] + w[1]]; };
    const M = 2400, path = [[0, 0]];
    let I = [0, 0], prev = null;
    for (let j = 0; j <= M; j++) {
      const t = TAU * j / M, e = [Math.cos(t), Math.sin(t)];
      const g = mul(f([c[0] + r * e[0], c[1] + r * e[1]]), [-r * e[1], r * e[0]]);
      if (prev) { I = [I[0] + (prev[0] + g[0]) / 2 * TAU / M, I[1] + (prev[1] + g[1]) / 2 * TAU / M]; path.push(I.slice()); }
      prev = g;
    }
    const dist = poles.map((P) => Math.hypot(P.p[0] - c[0], P.p[1] - c[1]) - r);
    const near = dist.some((d) => Math.abs(d) < 0.04);
    const inside = poles.filter((P, i) => dist[i] < 0);
    const sum = inside.reduce((s, P) => s + P.res, 0);
    return { c, r, A, poles, f, path, I, M, dist, near, inside, sum };
  }

  window.LabModels = window.LabModels || {};
  window.LabModels['complex-analysis'] = { add, sub, mul, div, pw, cexp, csin, ccos, cabs, circleIntegral, ENTIRE, cauchy, maxMod, ratF, winding, rouche, REAL, semicircle, residueAt, angleOut, harmonicSetup, residueModel, FUNCS, HRING };

  const deg = (r) => r * 180 / PI;
  const cstr = (z, d = 3) => tx`\(${nm(z[0], d)}${z[1] < 0 ? '-' : '+'}${nm(Math.abs(z[1]), d)}i\)`;
  const arcPts = (c, r, a0, a1, n = 24) => L.seq(n + 1, (i) => { const t = a0 + (a1 - a0) * i / n; return [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)]; });
  const RE = tx`\(\operatorname{Re}z\)`, IM = tx`\(\operatorname{Im}z\)`;

  /* ---------- 1. conformal maps z -> z^k ---------- */
  D.conformal = {
    render(ctx, v) {
      const k = Math.round(v.power), ang = v.angle * PI / 180, st = ctx.state;
      st.z0 ||= [0.8, 0.5];
      const z0 = st.z0, F = (z) => pw(z, k), w0 = F(z0);
      const R = 1.5, W = Math.min(7, Math.max(1.6, Math.pow(1.55, k)));
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`The \(z\)-plane: a grid and two short curves through \(z_0\). Drag \(z_0\).`, tx`\(z\) 平面：格子と \(z_0\) を通る2本の短い曲線。\(z_0\) をドラッグできます。`));
      L.h('p', 'lab-cap', c2, T(tx`The \(w\)-plane: their images under \(w=z^{${k}}\).`, tx`\(w\) 平面：\(w=z^{${k}}\) による像。`));
      const a = L.fig(c1, { x: [-R, R], y: [-R, R], equal: true, maxH: 380, xlabel: RE, ylabel: IM });
      const b = L.fig(c2, { x: [-W, W], y: [-W, W], equal: true, maxH: 380, xlabel: tx`\(\operatorname{Re}w\)`, ylabel: tx`\(\operatorname{Im}w\)` });
      for (let i = -6; i <= 6; i++) {
        const s = i * 0.25;
        const vert = L.sample(-R, R, 160, (y) => [s, y]), hor = L.sample(-R, R, 160, (x) => [x, s]);
        const o = { w: i === 0 ? 1.4 : 0.9, op: i === 0 ? 0.7 : 0.4, layer: 'under' };
        a.line(vert, Object.assign({ c: 'c1' }, o)); a.line(hor, Object.assign({ c: 'c3' }, o));
        b.line(vert.map(F), Object.assign({ c: 'c1' }, o)); b.line(hor.map(F), Object.assign({ c: 'c3' }, o));
      }
      const th1 = 0.35, th2 = th1 + ang, len = 0.42;
      const probe = (th) => L.sample(-len, len, 60, (t) => [z0[0] + t * Math.cos(th) + 0.25 * t * t * Math.sin(th), z0[1] + t * Math.sin(th) - 0.25 * t * t * Math.cos(th)]);
      const p1 = probe(th1), p2 = probe(th2);
      a.line(p1, { c: 'c2', w: 3 }); a.line(p2, { c: 'c4', w: 3 });
      b.line(p1.map(F), { c: 'c2', w: 3 }); b.line(p2.map(F), { c: 'c4', w: 3 });
      const eps = 1e-4, dirOut = (th) => { const q = F([z0[0] + eps * Math.cos(th), z0[1] + eps * Math.sin(th)]); return arg([q[0] - w0[0], q[1] - w0[1]]); };
      let out = dirOut(th2) - dirOut(th1); out = ((out % TAU) + TAU) % TAU;
      a.line(arcPts(z0, 0.16, th1, th2), { c: 'hl', w: 2.2 });
      const r0 = Math.hypot(...z0), d1 = dirOut(th1);
      b.line(arcPts(w0, 0.1 * W, d1, d1 + out), { c: 'hl', w: 2.2 });
      a.text(z0[0], z0[1], `${fmt(v.angle, 0)}°`, { dx: 14, dy: -14, anchor: 'start', small: true });
      b.dot(w0[0], w0[1], { c: 'hl', r: 5 });
      b.text(w0[0], w0[1], `${fmt(deg(out), 1)}°`, { dx: 12, dy: -12, anchor: 'start', small: true });
      a.handle(z0[0], z0[1], { c: 'hl', snap: 0.05, bounds: [-1.3, 1.3, -1.3, 1.3], label: T('Base point', '基点'), onDrag: (x, y) => { st.z0 = [x, y]; ctx.redraw(); } });
      const dF = k === 1 ? [1, 0] : mul([k, 0], pw(z0, k - 1));
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`lines \(\operatorname{Re}z=\) const`, tx`\(\operatorname{Re}z\) が一定の直線`) }, { c: 'c3', label: T(tx`lines \(\operatorname{Im}z=\) const`, tx`\(\operatorname{Im}z\) が一定の直線`) }, { c: 'c2', label: T('curve 1', '曲線 1') }, { c: 'c4', label: T('curve 2', '曲線 2') }]);
      const crit = r0 < 1e-9 && k > 1;
      ctx.readout([
        { k: tx`\(f'(z_0)=kz_0^{k-1}\)`, v: cstr(dF, 3) },
        { k: T(tx`local scale \(|f'(z_0)|\)`, tx`局所的な拡大率 \(|f'(z_0)|\)`), v: fmt(Math.hypot(...dF), 3) },
        { k: T(tx`rotation \(\arg f'(z_0)\)`, tx`回転 \(\arg f'(z_0)\)`), v: crit ? '·' : `${fmt(deg(arg(dF)), 1)}°` },
        { k: T('angle in, angle out', '入力の角度、出力の角度'), v: `${fmt(v.angle, 0)}°, ${fmt(deg(out), 1)}°`, tone: crit ? 'warn' : 'good' },
      ], crit ? T(tx`At \(z_0=0\) the derivative vanishes and every angle is multiplied by \(${k}\).`, tx`\(z_0=0\) では導関数が \(0\) になり、すべての角度が \(${k}\) 倍されます。`) : T(tx`Both curves turn by the same \(\arg f'(z_0)\) and stretch by \(|f'(z_0)|\), so the angle between them survives. Drag \(z_0\) to \(0\) to break it.`, tx`2本の曲線は同じ \(\arg f'(z_0)\) だけ回転し、\(|f'(z_0)|\) 倍に伸びるので、間の角度は保たれます。\(z_0\) を \(0\) へ動かすと崩れます。`));
    },
  };

  /* ---------- 2. residues ---------- */
  const RZ = (lg) => (lg >= 0 ? 0.75 * 2.2 * Math.tanh(lg / 2.2) : 0.75 * 1.1 * Math.tanh(lg / 1.1));
  const RBOX = 2.2;
  function residuePhase2D(host, m, ctx) {
    const { c, r, poles, f, dist } = m;
    const a = L.fig(host, { x: [-RBOX, RBOX], y: [-RBOX, RBOX], equal: true, maxH: 380, xlabel: RE, ylabel: IM });
    const col = L.colours();
    a.raster((x, y) => { const w = f([x, y]), p = L.cmaps.phase(arg(w), Math.hypot(...w)); return [p[0] * 0.55 + col.plate[0] * 0.45, p[1] * 0.55 + col.plate[1] * 0.45, p[2] * 0.55 + col.plate[2] * 0.45]; }, { res: 3 });
    a.circle(c[0], c[1], r, { c: 'ink', w: 2.8 });
    for (let q = 0; q < 4; q++) { const t = q * PI / 2 + PI / 4, p = [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)], d = [-Math.sin(t), Math.cos(t)]; a.arrow([p[0] - d[0] * 0.02, p[1] - d[1] * 0.02], [p[0] + d[0] * 0.2, p[1] + d[1] * 0.2], { c: 'ink', w: 2.2 }); }
    poles.forEach((P, i) => {
      a.dot(P.p[0], P.p[1], { c: dist[i] < 0 ? 'hl' : 'ink', r: 6.5 });
      if (i === 0) { const right = P.p[0] >= c[0] ? P.p[0] < 1.4 : P.p[0] < -1.4; a.text(P.p[0], P.p[1], T(`Res ${P.res}`, `留数 ${P.res}`), right ? { dx: 10, dy: 4, anchor: 'start', small: true } : { dx: -10, dy: 4, anchor: 'end', small: true }); }
      else a.text(P.p[0], P.p[1], T(`Res ${P.res}`, `留数 ${P.res}`), { dy: -12, small: true });
    });
    a.handle(c[0], c[1], { c: 'c2', r: 7, bounds: [-1.8, 1.8, -1.8, 1.8], snap: 0.05, label: T('Center of the contour', '経路の中心'), onDrag: (x, y) => { ctx.set('cx', x, true); ctx.set('cy', y); } });
    return a;
  }
  D.residue = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      if (!st.frame || !st.frame.isConnected) {
        st.anim?.stop(); st.anim = null;
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1, T(tx`\(\log|f|\) as a surface over the \(z\)-plane, colored by the phase of \(f\). The poles rise as towers, the zero of \(f\) sinks as a pit (heights compressed near the poles). The contour \(\gamma\) runs on the surface; drag the orange point at its center. Enclosed poles are labeled in gold.`, tx`\(z\) 平面の上の曲面 \(\log|f|\)。色は \(f\) の偏角です。極は塔のようにそびえ、\(f\) の零点は穴のように沈みます（極の近くでは高さを圧縮しています）。経路 \(\gamma\) は曲面の上に描かれ、中心の橙色の点をドラッグできます。囲まれた極は金色で示します。`));
        st.v3 = L.h('div', '', st.c1);
        L.h('p', 'lab-cap', st.c2, T(tx`The running integral \(\int f\,dz\) as you travel once round the circle.`, tx`円を1周する間の途中までの積分 \(\int f\,dz\)。`));
        st.g2 = L.h('div', '', st.c2);
        st.bar = L.h('div', '', st.frame);
        st.leg = L.h('div', '', st.frame);
        L.legend(st.leg, [{ c: 'ink', label: T(tx`contour \(\gamma\), counterclockwise`, tx`経路 \(\gamma\)（反時計回り）`) }, { kind: 'dot', c: 'hl', label: T('enclosed pole; final value of the integral', '囲まれた極・積分の最終値') }, { c: 'c1', label: T('running integral', '途中までの積分') }, { kind: 'dot', c: 'c2', label: T('center of the contour (drag)', '経路の中心（ドラッグ）') }]);
      }
      const m = residueModel(v);
      st.m = m;
      st.g2.replaceChildren();
      const b = L.fig(st.g2, { x: [-11, 11], y: [-4, 22], equal: true, maxH: 380, xlabel: 'Re', ylabel: 'Im' });
      [0, 1, 2, 3].forEach((k) => { b.hline(TAU * k, { c: 'muted', w: 1, dash: '3 4' }); b.text(11, TAU * k, k ? tx`\(${2 * k}\pi i\)` : '0', { anchor: 'end', dx: -4, dy: -5, small: true, c: 'muted' }); });
      b.line(m.path, { c: 'c1', w: 1.4, op: 0.3 });
      b.dot(0, 0, { c: 'ink', r: 4 });
      st.b = b;
      ctx.readout([
        { k: T('poles inside', '内部の極'), v: m.inside.length ? m.inside.map((P) => tx`\(${P.name}\)`).join(', ') : T('none', 'なし') },
        { k: T(tx`\(2\pi i\sum\operatorname{Res}\)`, tx`\(2\pi i\sum\operatorname{Res}\)`), v: m.sum ? tx`\(${2 * m.sum}\pi i\)` : '0', tone: 'key' },
        { k: T(tx`numerical \(\oint f\,dz\)`, tx`数値計算の \(\oint f\,dz\)`), v: m.near ? T(tx`pole on \(\gamma\)`, tx`極が \(\gamma\) 上`) : cstr(m.I, 3), tone: m.near ? 'warn' : 'good' },
      ], m.near ? T('A pole sits on the contour, so the integral is undefined; move the circle off it.', '極が経路上にあるため積分は定義されません。円を極からずらしてください。') : T(tx`\(f(z)=\frac1{z-a}+\frac2{z-b}\). With no pole inside, the running integral wanders and comes back to \(0\); otherwise it ends exactly at \(2\pi i\sum\operatorname{Res}\).`, tx`\(f(z)=\frac1{z-a}+\frac2{z-b}\)。内部に極がなければ途中までの積分はさまよった後に \(0\) へ戻り、極があればちょうど \(2\pi i\sum\operatorname{Res}\) で終わります。`));
      const height = (x, y) => { const w = st.m.f([x, y]); return RZ(Math.log(Math.hypot(w[0], w[1]))); };
      const drawAt = (u) => {
        const mm = st.m, k = Math.round(L.clamp(u, 0, 1) * mm.M);
        st.b.clear('over');
        st.b.line(mm.path.slice(0, k + 1), { c: 'c1', w: 2.4, layer: 'over' });
        const P = mm.path[k];
        st.b.dot(P[0], P[1], { c: k === mm.M ? 'hl' : 'c2', r: 6.5, layer: 'over' });
        if (st.S && !st.flat) {
          const t = TAU * k / mm.M, x = mm.c[0] + mm.r * Math.cos(t), y = mm.c[1] + mm.r * Math.sin(t);
          st.walker.at([x, y, height(x, y) + 0.06]);
          st.walker.visible = k < mm.M;
          st.S.invalidate();
        }
      };
      const DUR = 4;
      if (!st.anim) st.anim = L.animator(st.bar, (dt, t, lab) => { const u = Math.min(1, t / DUR); drawAt(u); lab.textContent = u < 1 ? T(`${Math.round(u * 360)}° round the contour`, `経路を ${Math.round(u * 360)}° 進んだところ`) : ''; return t < DUR; }, { autoplay: false, once: true, duration: DUR, initialT: DUR, playLabel: T('Walk the contour', '経路を一周する') });
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.86, maxH: 470, camera: [4.6, -7.6, 5.3], target: [0, 0, 0.05], fov: 33,
        init(S) {
          st.flat = false; st.S = S;
          st.surf = S.graph((x, y) => height(x, y), { x: [-RBOX, RBOX], y: [-RBOX, RBOX], nu: 150, nv: 150, rough: 0.5, coat: 0.35, wire: true, wireEvery: 15, wireEveryV: 15, wireOpacity: 0.12, colour: (x, y) => { const w = st.m.f([x, y]); return S.cmap.phase(arg(w), Math.hypot(w[0], w[1])); } });
          st.ring = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'ink', r: 0.026, closed: true });
          st.poleLabs = [S.label(T('Res 1', '留数 1'), [0, 0, 1.75], { small: true, align: 'middle' }), S.label(T('Res 2', '留数 2'), [RB[0], RB[1], 1.75], { small: true, align: 'middle' })];
          st.walker = S.sphere([0, 0, 0], 0.07, { c: 'hl', glow: 0.5 });
          st.walker.visible = false;
          st.ho = { plane: [[0, 0, 1], [0, 0, 0]], bounds: [-1.8, 1.8, -1.8, 1.8], r: 0.075, c: 'c2', onDrag: (q) => { const x = Math.round(q.x * 20) / 20, y = Math.round(q.y * 20) / 20; ctx.set('cx', x, true); ctx.set('cy', y); return [x, y, height(x, y) + 0.05]; } };
          st.ctr = S.handle([0, 0, 0], st.ho);
          st.pole = null;
        },
        update(S, vv) {
          const mm = st.m;
          if (st.pole !== vv.pole) { st.pole = vv.pole; st.surf.update((x, y) => height(x, y)); }
          const circ = (zf) => L.seq(181, (i) => { const t = TAU * i / 180, x = mm.c[0] + mm.r * Math.cos(t), y = mm.c[1] + mm.r * Math.sin(t); return [x, y, zf(x, y)]; });
          st.ring.update(circ((x, y) => height(x, y) + 0.03));
          const zc = height(mm.c[0], mm.c[1]);
          st.ho.plane[1] = [0, 0, zc];
          st.ctr.at([mm.c[0], mm.c[1], zc + 0.05]);
          mm.poles.forEach((P, i) => {
            st.poleLabs[i].el.style.color = mm.dist[i] < 0 ? S.colour('hl').getStyle() : '';
            st.poleLabs[i].el.style.fontWeight = mm.dist[i] < 0 ? '700' : '';
            st.poleLabs[i].set([P.p[0], P.p[1], height(P.p[0] + 0.02, P.p[1] + 0.02) + 0.08]);
          });
          st.anim?.redraw();
        },
        fallback(c2, vv) {
          st.flat = true; st.v3.replaceChildren();
          L.setText(st.cap1, T(tx`Phase of \(f\) (color) with its two poles. Drag the center of the circle.`, tx`\(f\) の偏角（色）と2つの極。円の中心をドラッグできます。`));
          residuePhase2D(st.v3, residueModel(vv), ctx);
          st.anim?.redraw();
        },
      });
      st.anim?.redraw();
    },
  };

  /* ---------- 3. harmonic conjugates ---------- */
  function contours(fn, x0, x1, y0, y1, nx, ny, levels, cap) {
    const g = new Float64Array((nx + 1) * (ny + 1));
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) g[j * (nx + 1) + i] = fn(x0 + (x1 - x0) * i / nx, y0 + (y1 - y0) * j / ny);
    const out = [], dx = (x1 - x0) / nx, dy = (y1 - y0) / ny;
    for (const c of levels) {
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const vv = [g[j * (nx + 1) + i], g[j * (nx + 1) + i + 1], g[(j + 1) * (nx + 1) + i + 1], g[(j + 1) * (nx + 1) + i]];
        if (vv.some((q) => !Number.isFinite(q) || Math.abs(q) > cap)) continue;
        const X = x0 + i * dx, Y = y0 + j * dy;
        const P = [[X, Y], [X + dx, Y], [X + dx, Y + dy], [X, Y + dy]];
        const pts = [];
        for (let e = 0; e < 4; e++) {
          const p = vv[e] - c, q = vv[(e + 1) % 4] - c;
          if ((p < 0) !== (q < 0)) { const t = p / (p - q); pts.push([P[e][0] + t * (P[(e + 1) % 4][0] - P[e][0]), P[e][1] + t * (P[(e + 1) % 4][1] - P[e][1])]); }
        }
        if (pts.length >= 2) { out.push(pts[0], pts[1], null); if (pts.length === 4) out.push(pts[2], pts[3], null); }
      }
    }
    return out;
  }
  function harmonicMap(host, ctx, h) {
    const { Fn, F, p, m, gu, gv } = h, R = 2;
    const f = L.fig(host, { x: [-R, R], y: [-R, R], equal: true, maxH: 400, xlabel: 'x' });
    { const t = f.text(R, R, 'y', { anchor: 'end', dx: -6, dy: 15, layer: 'over' }); t.setAttribute('class', 'lab-axlabel'); }
    f.raster((x, y) => 0.45 * Math.tanh(F([x, y])[0] / (2 * Fn.step)), { cmap: 'div', res: 3 });
    const levels = L.seq(Math.round(2 * Fn.cap / Fn.step) + 1, (i) => -Fn.cap + i * Fn.step + Fn.step / 2);
    const n = f.small ? 90 : 130;
    f.line(contours((x, y) => F([x, y])[0], -R, R, -R, R, n, n, levels, Fn.cap * 1.5), { c: 'c1', w: 1.5, op: 0.9 });
    f.line(contours((x, y) => F([x, y])[1], -R, R, -R, R, n, n, levels, Fn.cap * 1.5), { c: 'c2', w: 1.5, op: 0.9 });
    if (m > 1e-6) {
      const s = 0.55 / m;
      f.arrow(p, [p[0] + gu[0] * s, p[1] + gu[1] * s], { c: 'c1', w: 3.2, layer: 'over' });
      f.arrow(p, [p[0] + gv[0] * s, p[1] + gv[1] * s], { c: 'c2', w: 3.2, layer: 'over' });
      const q = 0.12, e1 = [gu[0] / m * q, gu[1] / m * q], e2 = [gv[0] / m * q, gv[1] / m * q];
      f.line([[p[0] + e1[0], p[1] + e1[1]], [p[0] + e1[0] + e2[0], p[1] + e1[1] + e2[1]], [p[0] + e2[0], p[1] + e2[1]]], { c: 'ink', w: 1.4, layer: 'over' });
      f.text(p[0] + gu[0] * s, p[1] + gu[1] * s, tx`\(\nabla u\)`, { dx: 8 * Math.sign(gu[0] || 1), dy: -6, c: 'c1', anchor: gu[0] >= 0 ? 'start' : 'end' });
      f.text(p[0] + gv[0] * s, p[1] + gv[1] * s, tx`\(\nabla v\)`, { dx: 8 * Math.sign(gv[0] || 1), dy: -6, c: 'c2', anchor: gv[0] >= 0 ? 'start' : 'end' });
    }
    f.circle(p[0], p[1], HRING, { c: 'hl', w: 1.6, dash: '4 3' });
    f.handle(p[0], p[1], { c: 'hl', snap: 0.05, bounds: [-1.9, 1.9, -1.9, 1.9], label: T('Probe point', '調べる点'), onDrag: (x, y) => { ctx.set('px', x, true); ctx.set('py', y); } });
    return f;
  }
  function harmonicAlong(host, h) {
    const { Fn, F, p, m, gu } = h;
    const e = m > 1e-6 ? [gu[0] / m, gu[1] / m] : [1, 0], S = 0.6;
    const along = (s) => F([p[0] + s * e[0], p[1] + s * e[1]]);
    const uS = L.sample(-S, S, 121, (s) => [s, along(s)[0]]), vS = L.sample(-S, S, 121, (s) => [s, along(s)[1]]);
    const vals = uS.concat(vS).map((q) => q[1]).filter(Number.isFinite);
    let lo = Math.min(...vals), hi = Math.max(...vals);
    const cap = Fn.cap * 1.5; lo = Math.max(lo, -cap); hi = Math.min(hi, cap);
    const padY = Math.max(0.15 * (hi - lo), 0.2); lo -= padY; hi += padY;
    const g = L.fig(host, { x: [-S, S], y: [lo, hi], aspect: 0.9, maxH: 400, xlabel: T(tx`distance \(s\) along \(\nabla u\)`, tx`\(\nabla u\) 方向の距離 \(s\)`) });
    const clipY = (pts) => pts.map((q) => Number.isFinite(q[1]) && Math.abs(q[1]) < cap ? q : [q[0], NaN]);
    g.line(clipY(uS), { c: 'c1', w: 2.6 });
    g.line(clipY(vS), { c: 'c2', w: 2.6 });
    const w0 = F(p), tl = 0.32;
    if (m > 1e-6) {
      g.line([[-tl, w0[0] - tl * m], [tl, w0[0] + tl * m]], { c: 'c1', w: 1.2, dash: '4 3', op: 0.8 });
      g.line([[-tl, w0[1]], [tl, w0[1]]], { c: 'c2', w: 1.2, dash: '4 3', op: 0.8 });
    }
    g.vline(0, { c: 'hl', dash: '2 3', w: 1.2 });
    g.dot(0, w0[0], { c: 'c1', r: 5 }); g.dot(0, w0[1], { c: 'c2', r: 5 });
    const upU = w0[0] >= w0[1];
    g.text(0, w0[0], T(tx`\(u\): slope \(|f'|\)`, tx`\(u\)：傾き \(|f'|\)`), { dx: 8, dy: upU ? -8 : 16, anchor: 'start', small: true, c: 'c1' });
    g.text(0, w0[1], T(tx`\(v\): slope \(0\)`, tx`\(v\)：傾き \(0\)`), { dx: 8, dy: upU ? 16 : -8, anchor: 'start', small: true, c: 'c2' });
  }
  D.harmonic = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1, T(tx`The graph of \(u=\operatorname{Re}f\) (height compressed where \(|u|\) is large), with level curves of \(u\) and \(v\) drawn on it. \(\nabla u\) points straight uphill and \(\nabla v\) runs level along the surface. Drag the gold probe.`, tx`\(u=\operatorname{Re}f\) のグラフ（\(|u|\) が大きいところでは高さを圧縮）と、その上に描いた \(u\) と \(v\) の等高線。\(\nabla u\) は真上り坂を向き、\(\nabla v\) は曲面に沿って水平に進みます。金色の点をドラッグできます。`));
        st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2, T(tx`Level curves of \(u\) and \(v\) from above, with both gradients and the averaging ring at the probe.`, tx`上から見た \(u\) と \(v\) の等高線と、調べる点での2つの勾配と平均をとる輪。`));
        st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const h = harmonicSetup(v);
      st.h = h;
      const draw2d = () => {
        st.g2.replaceChildren(); st.leg.replaceChildren();
        if (st.flat) {
          st.v3.replaceChildren();
          L.setText(st.cap1, T(tx`Level curves of \(u\) and \(v\), with both gradients at the probe`, tx`\(u\) と \(v\) の等高線と、調べる点での2つの勾配`));
          L.setText(st.cap2, T(tx`\(u\) and \(v\) along the line through the probe in the direction of \(\nabla u\)`, tx`調べる点を通り \(\nabla u\) の方向に進む直線上の \(u\) と \(v\)`));
          harmonicMap(st.v3, ctx, h);
          harmonicAlong(st.g2, h);
        } else harmonicMap(st.g2, ctx, h);
        const nmf = h.Fn.name;
        L.legend(st.leg, [{ c: 'c1', label: T(tx`level curves of \(u=\operatorname{Re}(e^{i\varphi}${nmf})\)`, tx`\(u=\operatorname{Re}(e^{i\varphi}${nmf})\) の等高線`) }, { c: 'c2', label: T(tx`level curves of \(v=\operatorname{Im}(e^{i\varphi}${nmf})\)`, tx`\(v=\operatorname{Im}(e^{i\varphi}${nmf})\) の等高線`) }, { kind: 'fill', c: 'pos', label: tx`\(u>0\)` }, { kind: 'fill', c: 'neg', label: tx`\(u<0\)` }, { c: 'hl', label: T(tx`ring of radius \(${HRING}\) round the probe`, tx`調べる点を囲む半径 \(${HRING}\) の輪`) }].concat(st.flat ? [{ c: 'muted', dash: true, label: T(tx`right: tangents at the probe, slopes \(|f'|\) and \(0\)`, tx`右：調べる点での接線（傾き \(|f'|\) と \(0\)）`) }] : []));
        ctx.readout([
          { k: tx`\(u,\ v\)`, v: `${fmt(h.w[0], 3)}, ${fmt(h.w[1], 3)}` },
          { k: tx`\(|\nabla u|=|\nabla v|=|f'|\)`, v: fmt(h.m, 3), tone: 'key' },
          { k: tx`\(\nabla u\cdot\nabla v\)`, v: fmt(h.gu[0] * h.gv[0] + h.gu[1] * h.gv[1], 3), tone: 'good' },
          { k: T(tx`mean of \(u\) on the ring`, tx`輪の上の \(u\) の平均`), v: fmt(h.mean, 4), tone: h.encl ? 'warn' : 'good' },
        ], h.encl ? T(tx`The ring encloses the pole of \(1/z\), where \(u\) is not harmonic, so its average no longer equals \(u\) at the center.`, tx`輪が \(1/z\) の極を囲んでいます。そこで \(u\) は調和ではないので、輪の上の平均はもはや中心での \(u\) に等しくありません。`)
          : h.m < 1e-3 ? T(tx`Here \(f'=0\): both gradients vanish and the level curves cross at other angles. The average on the ring still equals \(u\) at the center.`, tx`ここでは \(f'=0\) で、両方の勾配が \(0\) になり、等高線は別の角度で交わります。輪の上の平均は今も中心での \(u\) に等しいままです。`)
            : T(tx`Cauchy–Riemann: \(\nabla v\) is \(\nabla u\) turned by \(90^\circ\), with the same length. Mean value: the average of \(u\) on the ring equals \(u\) at its center.`, tx`コーシー・リーマン方程式：\(\nabla v\) は \(\nabla u\) を \(90^\circ\) 回したもので、長さも同じです。平均値の性質：輪の上の \(u\) の平均は中心での \(u\) に等しくなります。`));
      };
      const Hs = (u) => HC * Math.tanh(st.h.Fn.k * u / HC);
      const zAt = (x, y) => Hs(st.h.F([x, y])[0]);
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.86, maxH: 470, camera: [2.9, -7.1, 8.4], target: [0, 0.1, -0.2], fov: 33,
        init(S) {
          st.flat = false;
          st.surf = S.graph((x, y) => zAt(x, y), { x: [-HB, HB], y: [-HB, HB], nu: 130, nv: 130, rough: 0.5, coat: 0.4, colour: (x, y) => S.cmap.div(0.9 * Math.tanh(st.h.F([x, y])[0] / (2 * st.h.Fn.step))) });
          st.lu = S.lines([[[0, 0, 0], [0, 0, 0]]], { c: 'c1', opacity: 0.95 });
          st.lv = S.lines([[[0, 0, 0], [0, 0, 0]]], { c: 'c2', opacity: 0.95 });
          st.ring = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'hl', r: 0.03, closed: true, glow: 0.3 });
          st.au = S.arrow([0, 0, 0], [0, 0, 0.1], { c: 'c1', r: 0.03 });
          st.av = S.arrow([0, 0, 0], [0, 0, 0.1], { c: 'c2', r: 0.03 });
          st.lau = S.label(tx`\(\nabla u\)`, [0, 0, 0], { c: 'c1', occlude: true });
          st.lav = S.label(tx`\(\nabla v\)`, [0, 0, 0], { c: 'c2', occlude: true });
          st.ho = { plane: [[0, 0, 1], [0, 0, 0]], bounds: [-1.9, 1.9, -1.9, 1.9], r: 0.075, onDrag: (q) => { const x = Math.round(q.x * 20) / 20, y = Math.round(q.y * 20) / 20; ctx.set('px', x, true); ctx.set('py', y); return [x, y, zAt(x, y) + 0.02]; } };
          st.handle = S.handle([0, 0, 0], st.ho);
          st.key = null;
        },
        update(S, vv) {
          const hh = st.h, key = `${vv.fn}|${vv.phase}`;
          if (st.key !== key) {
            st.key = key;
            st.surf.update((x, y) => zAt(x, y));
            const levels = L.seq(Math.round(2 * hh.Fn.cap / hh.Fn.step) + 1, (i) => -hh.Fn.cap + i * hh.Fn.step + hh.Fn.step / 2);
            const segs = (k) => { const pts = contours((x, y) => hh.F([x, y])[k], -HB, HB, -HB, HB, 120, 120, levels, hh.Fn.cap * 1.5), out = []; for (let i = 0; i + 1 < pts.length; i += 3) { const a = pts[i], b = pts[i + 1]; if (a && b) out.push([[a[0], a[1], zAt(a[0], a[1]) + 0.012], [b[0], b[1], zAt(b[0], b[1]) + 0.012]]); } return out; };
            st.lu.update(segs(0)); st.lv.update(segs(1));
          }
          const [px, py] = hh.p, z0 = zAt(px, py);
          st.ho.plane[1] = [0, 0, z0];
          st.handle.at([px, py, z0 + 0.02]);
          st.ring.update(L.seq(121, (i) => { const t = TAU * i / 120, x = px + HRING * Math.cos(t), y = py + HRING * Math.sin(t); return [x, y, zAt(x, y) + 0.02]; }));
          if (hh.m > 1e-6) {
            const eu = [hh.gu[0] / hh.m, hh.gu[1] / hh.m], ev = [-eu[1], eu[0]], uu = hh.w[0], k = hh.Fn.k;
            const slope = k * (1 - Math.tanh(k * uu / HC) ** 2) * hh.m;
            const len = 0.8, nu = Math.hypot(1, slope);
            const vu = [eu[0] * len / nu, eu[1] * len / nu, slope * len / nu], vvv = [ev[0] * len, ev[1] * len, 0];
            const base = [px, py, z0 + 0.03];
            st.au.set(base, vu); st.av.set(base, vvv);
            st.lau.set([base[0] + vu[0] * 1.12, base[1] + vu[1] * 1.12, base[2] + vu[2] * 1.12]);
            st.lav.set([base[0] + vvv[0] * 1.12, base[1] + vvv[1] * 1.12, base[2] + 0.04]);
            st.au.visible = st.av.visible = true; st.lau.el.style.display = st.lav.el.style.display = '';
          } else { st.au.visible = st.av.visible = false; st.lau.el.style.display = st.lav.el.style.display = 'none'; }
          S.invalidate();
          draw2d();
        },
        fallback() { st.flat = true; draw2d(); },
      });
      if (!st.__v3 && !st.flat) draw2d();
    },
  };

  /* shared: a domain-colored picture of f, softened toward the plate so curves on top stay legible */
  function phaseRaster(fig, f, res = 3) {
    const col = L.colours();
    fig.raster((x, y) => { const w = f([x, y]); if (!Number.isFinite(w[0]) || !Number.isFinite(w[1])) return col.plate; const p = L.cmaps.phase(arg(w), Math.hypot(...w)); return [p[0] * 0.55 + col.plate[0] * 0.45, p[1] * 0.55 + col.plate[1] * 0.45, p[2] * 0.55 + col.plate[2] * 0.45]; }, { res });
  }
  const contourArrows = (fig, c, r, k = 4) => { for (let q = 0; q < k; q++) { const t = q * TAU / k + PI / 4, p = [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)], d = [-Math.sin(t), Math.cos(t)]; fig.arrow([p[0] - d[0] * 0.02, p[1] - d[1] * 0.02], [p[0] + d[0] * 0.2, p[1] + d[1] * 0.2], { c: 'ink', w: 2.2 }); } };
  const ENAME = [tx`e^z`, tx`z^3-z+1`, tx`\sin z`], DNAME = ['f', "f'", "f''"];

  /* ---------- 4. Cauchy's integral formula, the Cauchy estimates and Liouville ---------- */
  D['ca-cauchy'] = {
    render(ctx, v) {
      const k = Math.round(v.fn), n = Math.round(v.order), R = v.radius, z0 = [v.zx, v.zy], st = ctx.state;
      const E = ENTIRE[k], inside = cabs(z0) < R - 1e-9, onC = Math.abs(cabs(z0) - R) < 0.03;
      const I = onC ? null : cauchy(k, R, z0, n), truth = inside ? E.d[n](z0) : [0, 0];
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Phase of \(f(z)=${ENAME[k]}\) (color), the circle \(|z|=R\) and the point \(z_0\). Drag \(z_0\), or the gold point on the circle to change \(R\).`, tx`\(f(z)=${ENAME[k]}\) の偏角（色）、円 \(|z|=R\) と点 \(z_0\)。\(z_0\) をドラッグするか、円の上の金色の点をドラッグして \(R\) を変えてください。`));
      const a = L.fig(c1, { x: [-2, 2], y: [-2, 2], equal: true, maxH: 380, xlabel: RE, ylabel: IM });
      phaseRaster(a, E.f);
      a.circle(0, 0, R, { c: 'ink', w: 2.6 });
      contourArrows(a, [0, 0], R);
      a.dot(z0[0], z0[1], { c: inside ? 'hl' : 'ink', r: 5 });
      a.text(z0[0], z0[1], tx`\(z_0\)`, { dx: 10, dy: -8, anchor: 'start' });
      a.handle(z0[0], z0[1], { c: 'c1', snap: 0.05, bounds: [-1.8, 1.8, -1.8, 1.8], label: T('Point z0', '点 z0'), onDrag: (x, y) => { ctx.set('zx', x, true); ctx.set('zy', y); } });
      a.handle(R, 0, { c: 'hl', axis: 'x', snap: 0.05, bounds: [0.4, 1.8, -2, 2], label: T('Radius', '半径'), onDrag: (x) => ctx.set('radius', x) });
      // the Cauchy estimate as a function of R, against the true value at 0
      L.h('p', 'lab-cap', c2, T(tx`Cauchy estimate \(|f^{(n)}(0)|\le n!\,M(R)/R^n\), with \(M(R)=\max_{|z|=R}|f|\), against the true \(|f^{(n)}(0)|\) (log scale).`, tx`コーシーの評価 \(|f^{(n)}(0)|\le n!\,M(R)/R^n\)（\(M(R)=\max_{|z|=R}|f|\)）と、本当の \(|f^{(n)}(0)|\) の比較（対数目盛）。`));
      const key = `${k}|${n}`;
      if (st.key !== key) { st.key = key; st.bound = L.sample(0.2, 4, 120, (r) => [r, Math.log10(FACT[n] * maxMod(k, r, 180) / r ** n)]); }
      const g = L.fig(c2, { x: [0, 4], y: [-1.2, 2.4], aspect: 0.8, maxH: 380, xlabel: tx`\(R\)`, ticksY: [[-1, '0.1'], [0, '1'], [1, '10'], [2, '100']] });
      g.line(st.bound, { c: 'c2', w: 2.4 });
      const t0 = cabs(E.d[n]([0, 0]));
      if (t0 > 1e-12) { g.hline(Math.log10(t0), { c: 'c1', w: 1.8, dash: '6 4' }); g.text(4, Math.log10(t0), tx`\(|${DNAME[n]}(0)|=${nm(t0, 3)}\)`, { anchor: 'end', dx: -4, dy: 14, small: true, c: 'c1' }); }
      else g.text(0.25, -1.05, tx`\(${DNAME[n]}(0)=0\)`, { anchor: 'start', small: true, c: 'c1' });
      const bR = FACT[n] * maxMod(k, R) / R ** n;
      g.vline(R, { c: 'hl', w: 1.4, dash: '3 3' }); g.dot(R, Math.log10(bR), { c: 'hl', r: 5 });
      const best = st.bound.reduce((m, q) => (q[1] < m[1] ? q : m), st.bound[0]);
      if (n > 0) { g.dot(best[0], best[1], { c: 'c2', r: 4, hollow: true }); g.text(best[0], best[1], T('best R', '最良の R'), { dy: 18, small: true, c: 'c2' }); }
      L.legend(ctx.host, [{ c: 'ink', label: T(tx`contour \(|z|=R\), counterclockwise`, tx`経路 \(|z|=R\)（反時計回り）`) }, { c: 'c2', label: T(tx`bound \(n!\,M(R)/R^n\)`, tx`上界 \(n!\,M(R)/R^n\)`) }, { c: 'c1', dash: true, label: T(tx`true \(|f^{(n)}(0)|\)`, tx`本当の \(|f^{(n)}(0)|\)`) }]);
      ctx.readout([
        { k: T(tx`\(\frac{${FACT[n]}}{2\pi i}\oint\frac{f(z)}{(z-z_0)^{${n + 1}}}dz\)`, tx`\(\frac{${FACT[n]}}{2\pi i}\oint\frac{f(z)}{(z-z_0)^{${n + 1}}}dz\)`), v: onC ? T(tx`\(z_0\) on the contour`, tx`\(z_0\) が経路上`) : cstr(I, 5), tone: 'key' },
        { k: inside ? tx`\(${DNAME[n]}(z_0)\)` : T(tx`\(z_0\) outside: expected`, tx`\(z_0\) は外側：期待値`), v: cstr(truth, 5) },
        { k: T('difference', '差'), v: onC ? '·' : fmt(cabs(sub(I, truth)), 2), tone: onC ? 'warn' : 'good' },
        { k: T(tx`bound at this \(R\)`, tx`この \(R\) での上界`), v: fmt(bR, 4) },
      ], inside ? T(tx`Every value of \(f\) inside the circle, and of each derivative, is fixed by the values on the circle alone.`, tx`円の内側での \(f\) の値も各導関数の値も、円の上の値だけで決まります。`) : T(tx`With \(z_0\) outside, the integrand is holomorphic inside the circle and Cauchy's theorem makes the integral \(0\).`, tx`\(z_0\) が外側にあると被積分関数は円の内側で正則なので、コーシーの定理により積分は \(0\) になります。`));
    },
  };

  /* ---------- 5. the argument principle and Rouche, on the modulus surface (3D) ---------- */
  const AZ = (lg) => (lg >= 0 ? 0.8 * 2 * Math.tanh(lg / 2) : 0.8 * 1.2 * Math.tanh(lg / 1.2));
  const ABOX = 2.2;
  function argSetup(st, v) {
    const zs = st.zs, ps = Math.round(v.poles) ? st.ps : [], f = ratF(zs, ps), R = v.R;
    const N = zs.filter((a) => cabs(a) < R).length, P = ps.filter((a) => cabs(a) < R).length;
    const nearC = zs.concat(ps).some((a) => Math.abs(cabs(a) - R) < 0.04);
    const wind = nearC ? NaN : winding(f, R);
    const kk = zs.length - ps.length, rr = nearC ? NaN : rouche(f, kk, R);
    // unwrapped argument along the circle
    const M = 400, path = []; let prev = arg(f([R, 0])), acc = prev;
    for (let j = 0; j <= M; j++) { const t = TAU * j / M, a = arg(f([R * Math.cos(t), R * Math.sin(t)])); let d = a - prev; d -= TAU * Math.round(d / TAU); acc += d; prev = a; path.push([t, acc / TAU]); }
    const base = path[0][1]; path.forEach((q) => { q[1] -= base; });
    return { f, R, N, P, nearC, wind, kk, rr, path, ps };
  }
  D['ca-argument'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      st.zs ||= [[0.8, 0.6], [-0.95, 0.35], [0.25, -1.05]];
      st.ps ||= [[-0.35, -0.35]];
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1, T(tx`The modulus surface \(|f(z)|\) over the plane (log height, compressed), colored by the phase of \(f\): zeros are pits, the pole a tower. The circle \(|z|=R\) runs on the surface; drag the gold bead to resize it.`, tx`平面の上の絶対値の曲面 \(|f(z)|\)（高さは対数で圧縮）。色は \(f\) の偏角です。零点は穴、極は塔になります。円 \(|z|=R\) は曲面の上を走り、金色の玉をドラッグすると大きさが変わります。`));
        st.v3 = L.h('div', '', st.c1);
        st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
        L.legend(st.leg, [{ kind: 'dot', c: 'c3', label: T('zero (drag)', '零点（ドラッグ）') }, { kind: 'dot', c: 'c2', label: T('pole (drag)', '極（ドラッグ）') }, { c: 'ink', label: T(tx`contour \(|z|=R\)`, tx`経路 \(|z|=R\)`) }, { c: 'c1', label: T(tx`\(\arg f\) along the contour, in turns`, tx`経路に沿った \(\arg f\)（回転数）`) }]);
      }
      const m = argSetup(st, v);
      st.m = m;
      const draw2d = () => {
        st.g2.replaceChildren();
        const host = st.flat ? st.v3 : st.g2;
        if (st.flat) st.v3.replaceChildren();
        L.h('p', 'lab-cap', host, T('Zeros and the pole from above; drag them.', '上から見た零点と極。ドラッグできます。'));
        const a = L.fig(host, { x: [-2, 2], y: [-2, 2], equal: true, maxH: st.flat ? 380 : 250, xlabel: RE, ylabel: IM });
        phaseRaster(a, m.f, 4);
        a.circle(0, 0, m.R, { c: 'ink', w: 2.4 });
        st.zs.forEach((z, i) => a.handle(z[0], z[1], { c: 'c3', snap: 0.05, bounds: [-1.9, 1.9, -1.9, 1.9], label: T(`Zero ${i + 1}`, `零点 ${i + 1}`), onDrag: (x, y) => { st.zs[i] = [x, y]; ctx.redraw(); } }));
        m.ps.forEach((z, i) => a.handle(z[0], z[1], { c: 'c2', snap: 0.05, bounds: [-1.9, 1.9, -1.9, 1.9], label: T('Pole', '極'), onDrag: (x, y) => { st.ps[i] = [x, y]; ctx.redraw(); } }));
        L.h('p', 'lab-cap', st.g2, T(tx`The argument of \(f(Re^{it})\), unwrapped, as \(t\) goes once round: it rises by \(N-P\) whole turns.`, tx`\(t\) が1周する間の \(f(Re^{it})\) の偏角（連続につないだもの）。\(N-P\) 回転ぶんだけ増えます。`));
        const lo = Math.min(-0.5, ...m.path.map((q) => q[1])) - 0.3, hi = Math.max(0.5, ...m.path.map((q) => q[1])) + 0.3;
        const ticks = []; for (let i = Math.ceil(lo); i <= Math.floor(hi); i++) ticks.push([i, String(i)]);
        const g = L.fig(st.g2, { x: [0, TAU], y: [lo, hi], aspect: st.flat ? 0.7 : 0.55, maxH: 230, xlabel: tx`\(t\)`, ylabel: T('turns', '回転数'), ticksX: [[0, '0'], [PI, 'π'], [TAU, '2π']], ticksY: ticks });
        ticks.forEach(([y]) => g.hline(y, { c: 'muted', w: 0.8, dash: '2 4' }));
        if (!m.nearC) g.line(m.path, { c: 'c1', w: 2.6 });
        g.dot(TAU, m.path[m.path.length - 1][1], { c: 'hl', r: 5 });
      };
      draw2d();
      ctx.readout([
        { k: T(tx`zeros inside \(N\)`, tx`内部の零点 \(N\)`), v: String(m.N) },
        { k: T(tx`poles inside \(P\)`, tx`内部の極 \(P\)`), v: String(m.P) },
        { k: T(tx`winding of \(f(\gamma)\) round \(0\)`, tx`\(f(\gamma)\) が \(0\) のまわりを回る回数`), v: m.nearC ? T('a zero or pole is on the contour', '零点か極が経路上') : fmt(m.wind, 3), tone: m.nearC ? 'warn' : 'key' },
        { k: T(tx`Rouché with \(g=z^{${m.kk}}\): \(\max_\gamma|f-g|/|g|\)`, tx`\(g=z^{${m.kk}}\) でのルーシェ：\(\max_\gamma|f-g|/|g|\)`), v: m.nearC ? '·' : fmt(m.rr, 3), tone: m.rr < 1 ? 'good' : undefined },
      ], m.nearC ? T('The argument principle needs a contour that avoids zeros and poles.', '偏角の原理には、零点や極を避ける経路が必要です。') : m.rr < 1 ? T(tx`On this circle \(|f-g|<|g|\), so by Rouché \(f\) and \(g=z^{${m.kk}}\) have the same \(N-P=${m.kk}\) inside, without locating a single zero.`, tx`この円の上では \(|f-g|<|g|\) なので、ルーシェの定理により \(f\) と \(g=z^{${m.kk}}\) の内部の \(N-P\) は同じ \(${m.kk}\) です。零点を1つも求めずにわかります。`) : T(tx`The winding number of \(f(\gamma)\) equals \(N-P=${m.N - m.P}\): each zero inside adds a turn, each pole takes one away.`, tx`\(f(\gamma)\) の回転数は \(N-P=${m.N - m.P}\) に等しくなります。内部の零点は1回転ずつ加え、極は1回転ずつ減らします。`));
      const height = (x, y) => { const w = st.m.f([x, y]); return AZ(Math.log(Math.max(1e-12, Math.hypot(w[0], w[1])))); };
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.86, maxH: 470, camera: [4.4, -7.4, 5.6], target: [0, 0, 0], fov: 33,
        init(S) {
          st.flat = false; st.S = S;
          st.surf = S.graph((x, y) => height(x, y), { x: [-ABOX, ABOX], y: [-ABOX, ABOX], nu: 150, nv: 150, rough: 0.5, coat: 0.35, wire: true, wireEvery: 15, wireEveryV: 15, wireOpacity: 0.12, colour: (x, y) => { const w = st.m.f([x, y]); return S.cmap.phase(arg(w), Math.hypot(w[0], w[1])); } });
          st.ring = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'ink', r: 0.026, closed: true });
          st.zl = [0, 1, 2].map(() => S.label(T('zero', '零点'), [0, 0, 0], { small: true, align: 'middle', c: 'c3' }));
          st.pl = S.label(T('pole', '極'), [0, 0, 0], { small: true, align: 'middle', c: 'c2' });
          st.bead = S.handle([1, 0, 0], { r: 0.08, plane: [[0, 0, 1], [0, 0, 0]], bounds: [-2.2, 2.2, -2.2, 2.2], onDrag: (q) => { const R = Math.round(L.clamp(Math.hypot(q.x, q.y), 0.2, 2.2) * 20) / 20; ctx.set('R', R); return [R, 0, height(R, 0) + 0.06]; } });
          st.sig = null;
        },
        update(S, vv) {
          const mm = st.m, sig = JSON.stringify([st.zs, mm.ps]);
          if (st.sig !== sig) { st.sig = sig; st.surf.update((x, y) => height(x, y)); }
          st.ring.update(L.seq(181, (i) => { const t = TAU * i / 180, x = mm.R * Math.cos(t), y = mm.R * Math.sin(t); return [x, y, height(x, y) + 0.03]; }));
          st.zs.forEach((z, i) => st.zl[i].set([z[0], z[1], -1.05]));
          st.pl.show(mm.ps.length > 0);
          if (mm.ps.length) st.pl.set([mm.ps[0][0], mm.ps[0][1], 1.75]);
          const hb = height(mm.R, 0) + 0.06;
          st.bead.setPlane([0, 0, 1], [0, 0, hb]);
          st.bead.at([mm.R, 0, hb]);
          void vv;
          S.invalidate();
        },
        fallback() {
          st.flat = true;
          L.setText(st.cap1, T(tx`Phase of \(f\) (color) with its zeros and pole, and the circle \(|z|=R\).`, tx`\(f\) の偏角（色）と零点・極、円 \(|z|=R\)。`));
          draw2d();
        },
      });
    },
  };

  /* ---------- 6. real integrals by contour integration ---------- */
  const RNAME = [tx`\frac1{1+x^2}`, tx`\frac1{1+x^4}`, tx`\frac{\cos kx}{1+x^2}`, tx`\frac1{(1+x^2)^2}`];
  const RVAL = [tx`\pi`, tx`\pi/\sqrt2`, tx`\pi e^{-k}`, tx`\pi/2`];
  D['ca-real'] = {
    render(ctx, v) {
      const kind = Math.round(v.fn), R = v.R, kk = v.k, st = ctx.state;
      const s = semicircle(kind, R, kk, 1600), f = REAL[kind].f(kk), poles = REAL[kind].poles(kk);
      const allPoles = poles.concat(poles.map((p) => [p[0], -p[1]]));
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Phase of the integrand ${kind === 2 ? tx`\(e^{ikz}/(1+z^2)\)` : tx`\(${RNAME[kind].replace(/x/g, 'z')}\)`} and the closed contour: the segment \([-R,R]\) and the upper semicircle. Drag the gold point to change \(R\).`, tx`被積分関数 ${kind === 2 ? tx`\(e^{ikz}/(1+z^2)\)` : tx`\(${RNAME[kind].replace(/x/g, 'z')}\)`} の偏角と閉じた経路：線分 \([-R,R]\) と上半円。金色の点をドラッグすると \(R\) が変わります。`));
      const V = Math.max(2.2, R * 1.12);
      const a = L.fig(c1, { x: [-V, V], y: [-0.42 * V, V], aspect: 0.7, equal: true, maxH: 360, xlabel: RE, ylabel: IM });
      phaseRaster(a, f, 4);
      a.line([[-R, 0], [R, 0]], { c: 'ink', w: 2.6 });
      a.line(L.sample(0, PI, 120, (t) => [R * Math.cos(t), R * Math.sin(t)]), { c: 'c2', w: 2.6 });
      a.arrow([0.3 * R - 0.15 * V, 0], [0.3 * R + 0.05 * V, 0], { c: 'ink', w: 2.2 });
      { const t = PI / 4, p = [R * Math.cos(t), R * Math.sin(t)], d = [-Math.sin(t), Math.cos(t)]; a.arrow(p, [p[0] + d[0] * 0.15 * V, p[1] + d[1] * 0.15 * V], { c: 'c2', w: 2.2 }); }
      allPoles.forEach((p) => { const up = p[1] > 0; a.dot(p[0], p[1], { c: up ? 'hl' : 'ink', r: 5.5, hollow: !up, layer: 'main' }); });
      a.handle(0, R, { c: 'hl', axis: 'y', snap: 0.1, bounds: [-V, V, 1.2, 10], label: T('Radius', '半径'), onDrag: (x, y) => ctx.set('R', y) });
      L.h('p', 'lab-cap', c2, T(tx`Real parts against \(R\): the segment integral, the arc integral and their sum, which equals \(2\pi i\sum\operatorname{Res}\) for every \(R\) past the poles.`, tx`\(R\) に対する実部：線分の積分、円弧の積分、その和。極を越えたどの \(R\) でも和は \(2\pi i\sum\operatorname{Res}\) に等しくなります。`));
      const key = `${kind}|${kk}`;
      if (st.key !== key) { st.key = key; st.curve = L.sample(1.2, 10, 70, (r) => { const q = semicircle(kind, r, kk, 500); return [r, q.seg[0], q.arc[0]]; }); }
      const ys = st.curve.flatMap((q) => [q[1], q[2], q[1] + q[2]]).concat([s.exact, 0]);
      const lo = Math.min(...ys) - 0.25, hi = Math.max(...ys) + 0.25;
      const g = L.fig(c2, { x: [1.2, 10], y: [lo, hi], aspect: 0.8, maxH: 360, xlabel: tx`\(R\)` });
      g.hline(0, { c: 'muted', w: 1 });
      g.hline(s.exact, { c: 'hl', w: 1.6, dash: '6 4' });
      g.text(10, s.exact, tx`\(${RVAL[kind]}\)`, { anchor: 'end', dx: -4, dy: -6, small: true });
      g.line(st.curve.map((q) => [q[0], q[1]]), { c: 'c1', w: 2.4 });
      g.line(st.curve.map((q) => [q[0], q[2]]), { c: 'c2', w: 2.4 });
      g.line(st.curve.map((q) => [q[0], q[1] + q[2]]), { c: 'ink', w: 1.4, dash: '2 3' });
      g.vline(R, { c: 'hl', w: 1.2, dash: '3 3' });
      g.dot(R, s.seg[0], { c: 'c1', r: 5 }); g.dot(R, s.arc[0], { c: 'c2', r: 5 });
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`\(\int_{-R}^{R}f(x)\,dx\)`, tx`\(\int_{-R}^{R}f(x)\,dx\)`) }, { c: 'c2', label: T(tx`\(\int_{\text{arc}}f(z)\,dz\)`, tx`\(\int_{\text{円弧}}f(z)\,dz\)`) }, { c: 'ink', dash: true, label: T('sum of the two', '2つの和') }, { c: 'hl', dash: true, label: T(tx`exact value \(${RVAL[kind]}\)`, tx`厳密値 \(${RVAL[kind]}\)`) }, { kind: 'dot', c: 'hl', label: T('pole in the upper half plane', '上半平面の極') }]);
      ctx.readout([
        { k: T(tx`residues in the upper half plane`, tx`上半平面の留数`), v: s.res.map((r) => cstr(r, 4)).join(', ') },
        { k: tx`\(2\pi i\sum\operatorname{Res}\)`, v: cstr(s.twoPiI, 5), tone: 'key' },
        { k: T('segment, arc', '線分、円弧'), v: `${fmt(s.seg[0], 5)}, ${cstr(s.arc, 4)}` },
        { k: T(tx`arc bound \(\pi R\max_{\text{arc}}|f|\)`, tx`円弧の上界 \(\pi R\max_{\text{円弧}}|f|\)`), v: fmt(s.ml, 4), tone: s.ml < 0.05 ? 'good' : undefined },
      ], kind === 2 ? T(tx`Here the arc integral vanishes as \(R\to\infty\) even though the bound \(\pi R/(R^2-1)\) is only of order \(1/R\): \(|e^{ikz}|=e^{-k\operatorname{Im}z}\le1\) in the upper half plane, and Jordan's lemma does the rest.`, tx`ここでは上界 \(\pi R/(R^2-1)\) は \(1/R\) の程度にすぎませんが、上半平面では \(|e^{ikz}|=e^{-k\operatorname{Im}z}\le1\) で、ジョルダンの補題により \(R\to\infty\) で円弧の積分は \(0\) になります。`)
        : T(tx`The arc contributes at most \(\pi R\max|f|\to0\), so the real integral is the limit of the segment integral, \(2\pi i\sum\operatorname{Res}=${RVAL[kind]}\).`, tx`円弧の寄与は多くても \(\pi R\max|f|\to0\) なので、実積分は線分の積分の極限で、\(2\pi i\sum\operatorname{Res}=${RVAL[kind]}\) です。`));
    },
  };
})();
