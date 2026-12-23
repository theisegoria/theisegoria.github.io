'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = window.LabDefs = window.LabDefs || {};
  const PI = Math.PI, DEG = 180 / PI, tx = String.raw;
  const tn = (x, d) => String(fmt(x, d)).replace(/−/g, '-');   // a number inside TeX

  /* ---------- model (pure, checked by checks/hyperbolic-geometry.cjs) ---------- */
  // complex numbers as [re, im]
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const conj = (a) => [a[0], -a[1]];
  const div = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
  const abs = (a) => Math.hypot(a[0], a[1]);
  const scale = (a, s) => [a[0] * s, a[1] * s];
  const unit = (a) => { const n = abs(a) || 1; return [a[0] / n, a[1] / n]; };
  const ONE = [1, 0];
  // the disc isometry that sends a to 0, and its inverse (sends 0 to a)
  const toOrigin = (a, z) => div(sub(z, a), sub(ONE, mul(conj(a), z)));
  const fromOrigin = (a, z) => div(add(z, a), add(ONE, mul(conj(a), z)));
  const dist = (z, w) => 2 * Math.atanh(Math.min(abs(toOrigin(z, w)), 1 - 1e-16));
  const distFormula = (z, w) => { const d = sub(z, w); return Math.acosh(1 + 2 * (d[0] * d[0] + d[1] * d[1]) / ((1 - z[0] * z[0] - z[1] * z[1]) * (1 - w[0] * w[0] - w[1] * w[1]))); };
  // the point at signed hyperbolic distance s from P, on the geodesic towards Q
  const along = (P, Q, s) => fromOrigin(P, scale(unit(toOrigin(P, Q)), Math.tanh(s / 2)));
  // Euclidean polyline of the geodesic leaving P in direction u (unit), parameter t in the P-centred picture
  const chord = (P, u, t0, t1, n = 120) => L.seq(n + 1, (i) => fromOrigin(P, scale(u, t0 + (t1 - t0) * i / n)));
  const segment = (P, Q, n = 90) => { const w = toOrigin(P, Q); return chord(P, unit(w), 0, abs(w), n); };
  const idealEnds = (P, Q) => { const u = unit(toOrigin(P, Q)); return [fromOrigin(P, u), fromOrigin(P, scale(u, -1))]; };
  // the model is conformal and the isometry to the origin has a positive real derivative, so directions at A are read at 0
  const dirAt = (A, B) => unit(toOrigin(A, B));
  const angleAt = (A, B, C) => { const u = dirAt(A, B), v = dirAt(A, C); return Math.acos(L.clamp(u[0] * v[0] + u[1] * v[1], -1, 1)); };
  // perpendicular from R to the line PQ, and the two limiting parallels through R
  function parallels(P, Q, R) {
    const [e1, e2] = idealEnds(P, Q);
    const f1 = unit(toOrigin(R, e1)), f2 = unit(toOrigin(R, e2)), s = add(f1, f2);
    if (abs(s) < 1e-9) return { e1, e2, f1, f2, m: [-f1[1], f1[0]], phi: PI / 2, d: 0, foot: R };
    const m = unit(s), phi = Math.acos(L.clamp(f1[0] * m[0] + f1[1] * m[1], -1, 1));
    const r0 = (1 - Math.sin(phi)) / Math.cos(phi);
    return { e1, e2, f1, f2, m, phi, d: 2 * Math.atanh(r0), foot: fromOrigin(R, scale(m, r0)) };
  }
  const lobachevsky = (d) => 2 * Math.atan(Math.exp(-d));
  // circle orthogonal to the unit circle through P and Q (null when P, Q and 0 are collinear)
  function geoCircle(P, Q) {
    const det = P[0] * Q[1] - Q[0] * P[1];
    if (Math.abs(det) < 1e-12) return null;
    const r1 = (1 + P[0] * P[0] + P[1] * P[1]) / 2, r2 = (1 + Q[0] * Q[0] + Q[1] * Q[1]) / 2;
    const c = [(r1 * Q[1] - r2 * P[1]) / det, (P[0] * r2 - Q[0] * r1) / det];
    return { c, rho: Math.sqrt(c[0] * c[0] + c[1] * c[1] - 1) };
  }
  // area of triangle ABC from the area element 4 dx dy / (1 - r^2)^2, after moving A to 0 (an isometry)
  function areaByIntegration(A, B, C, n = 8000) {
    const b = toOrigin(A, B), c = toOrigin(A, C), g = geoCircle(b, c);
    if (!g) return 0;
    const t0 = Math.atan2(b[1], b[0]); let dt = Math.atan2(c[1], c[0]) - t0;
    while (dt > PI) dt -= 2 * PI; while (dt < -PI) dt += 2 * PI;
    // theta = t0 + dt (u - sin(2 pi u) / 2 pi) clusters samples at the two ends, where the integrand is steep
    let s = 0;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n, th = t0 + dt * (u - Math.sin(2 * PI * u) / (2 * PI)), ce = g.c[0] * Math.cos(th) + g.c[1] * Math.sin(th);
      const R = ce - Math.sqrt(Math.max(0, ce * ce - 1));
      s += 2 * R * R / (1 - R * R) * (1 - Math.cos(2 * PI * u));
    }
    return s * Math.abs(dt) / n;
  }
  // regular tiling {p, q}: fundamental triangle with angles pi/p at 0, pi/2 at the edge midpoint, pi/q at a vertex
  function tiling(p, q) {
    if ((p - 2) * (q - 2) <= 4) return { hyper: false, p, q, flat: (p - 2) * (q - 2) === 4 };
    const xm = Math.tanh(Math.acosh(Math.cos(PI / q) / Math.sin(PI / p)) / 2);
    const rv = Math.tanh(Math.acosh(1 / (Math.tan(PI / p) * Math.tan(PI / q))) / 2);
    return { hyper: true, p, q, xm, rv, c: (xm + 1 / xm) / 2, rho: (1 / xm - xm) / 2, vertex: [rv * Math.cos(PI / p), rv * Math.sin(PI / p)], area: (p - 2) * PI - 2 * PI * p / q };
  }
  // reflect z into the fundamental triangle; par = parity of the number of reflections
  function fold(z, G, maxIter = 90) {
    let x = z[0], y = z[1], par = 0, k = 0;
    const c2 = Math.cos(2 * PI / G.p), s2 = Math.sin(2 * PI / G.p), cp = Math.cos(PI / G.p), sp = Math.sin(PI / G.p), rr = G.rho * G.rho;
    for (; k < maxIter; k++) {
      let moved = false;
      if (y < 0) { y = -y; par ^= 1; moved = true; }
      if (sp * x - cp * y < 0) { const nx = c2 * x + s2 * y, ny = s2 * x - c2 * y; x = nx; y = ny; par ^= 1; moved = true; }
      const dx = x - G.c, d2 = dx * dx + y * y;
      if (d2 < rr) { const f = rr / d2; x = G.c + dx * f; y *= f; par ^= 1; moved = true; }
      if (!moved) break;
    }
    return { x, y, par, k };
  }
  // polygon area by integration from the center: p wedges bounded by the edge circles
  function tileAreaByIntegration(G, n = 4000) {
    let s = 0;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n, th = -PI / G.p + 2 * PI / G.p * (u - Math.sin(2 * PI * u) / (2 * PI)), ce = G.c * Math.cos(th);
      const R = ce - Math.sqrt(Math.max(0, ce * ce - 1));
      s += 2 * R * R / (1 - R * R) * (1 - Math.cos(2 * PI * u));
    }
    return G.p * s * (2 * PI / G.p) / n;
  }
  (window.LabModels = window.LabModels || {})['hyperbolic-geometry'] = { add, sub, mul, div, abs, toOrigin, fromOrigin, dist, distFormula, along, segment, idealEnds, dirAt, angleAt, parallels, lobachevsky, geoCircle, areaByIntegration, tiling, fold, tileAreaByIntegration };

  /* ---------- drawing helpers ---------- */
  const inDisc = (x, y, r = 0.92) => { const n = Math.hypot(x, y); return n > r ? [x * r / n, y * r / n] : [x, y]; };
  function disc(f) {
    f.circle(0, 0, 1, { c: 'c1', fill: true, fo: 0.05, w: 0, layer: 'under' });
    f.circle(0, 0, 1, { c: 'ink', w: 1.6, op: 0.8, layer: 'under' });
  }
  const fullLine = (P, u, n = 160) => chord(P, u, -1, 1, n);
  function angleArc(f, A, u, v, r, o) {
    let a0 = Math.atan2(u[1], u[0]), da = Math.atan2(v[1], v[0]) - a0;
    while (da > PI) da -= 2 * PI; while (da < -PI) da += 2 * PI;
    f.line(L.seq(25, (i) => { const a = a0 + da * i / 24; return [A[0] + r * Math.cos(a), A[1] + r * Math.sin(a)]; }), o);
    const am = a0 + da / 2; return [A[0] + (r + 0.07) * Math.cos(am), A[1] + (r + 0.07) * Math.sin(am)];
  }
  function dragPoint(ctx, f, P, kx, ky, c, label) {
    f.handle(P[0], P[1], { c, label, bounds: [-0.95, 0.95, -0.95, 0.95], onDrag: (x, y) => { const [nx, ny] = inDisc(x, y); ctx.set(kx, nx, true); ctx.set(ky, ny, true); ctx.redraw(); } });
  }

  /* ---------- 1. distance, lines and the many parallels ---------- */
  D['poincare-distance'] = {
    render(ctx, v) {
      const P = inDisc(v.px, v.py), Q = inDisc(v.qx, v.qy), R = inDisc(v.rx, v.ry);
      const same = abs(sub(P, Q)) < 1e-6;
      const Qs = same ? add(P, [0.05, 0]) : Q;
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`The Poincaré disk. Drag \(P\) and \(Q\) to set a line, and \(R\) to stand off it. Dots mark steps of 0.5 in hyperbolic length.`, tx`ポアンカレ円板。\(P\) と \(Q\) をドラッグして直線を決め、\(R\) をその外に置いてください。点は双曲的な長さ 0.5 ごとの目盛りです。`));
      const f = L.fig(c1, { x: [-1.08, 1.08], y: [-1.08, 1.08], equal: true, axes: false, grid: false, maxH: 470 });
      disc(f);
      const par = parallels(P, Qs, R), u = dirAt(P, Qs);
      // lines through R that never meet PQ: directions strictly between the limiting ones, on the far side
      const a1 = Math.atan2(par.f1[1], par.f1[0]), a2 = Math.atan2(par.f2[1], par.f2[0]);
      let gap = a2 - a1; while (gap > PI) gap -= 2 * PI; while (gap < -PI) gap += 2 * PI;
      const start = a1 + gap, span = (PI - Math.abs(gap)) * Math.sign(gap || 1);
      for (let k = 1; k <= 5; k++) { const a = start + span * k / 6; f.line(fullLine(R, [Math.cos(a), Math.sin(a)]), { c: 'c4', w: 1.7, op: 1 }); }
      f.line(fullLine(R, par.f1), { c: 'c2', w: 2.4 });
      f.line(fullLine(R, par.f2), { c: 'c2', w: 2.4 });
      if (par.d > 1e-6) f.line(segment(R, par.foot), { c: 'ink', w: 1.3, dash: '4 3' });
      f.line(fullLine(P, u), { c: 'c1', w: 2.2, op: 0.55 });
      f.line(segment(P, Qs), { c: 'c1', w: 4 });
      for (let k = -24; k <= 24; k++) { if (!k) continue; const X = along(P, Qs, 0.5 * k); if (abs(X) < 0.995) f.dot(X[0], X[1], { c: 'c1', r: Math.max(1.2, 3.2 * (1 - abs(X) * abs(X)) + 0.8), op: 0.85 }); }
      par.e1 && [par.e1, par.e2].forEach((e) => f.dot(e[0], e[1], { c: 'c1', r: 4, hollow: true }));
      if (par.d > 0.02) { const lab = angleArc(f, R, par.m, par.f1, 0.13, { c: 'c2', w: 1.6, layer: 'over' }); const lm = sub(lab, R), ll = abs(lm) || 1; f.text(R[0] + lm[0] / ll * 0.24, R[1] + lm[1] / ll * 0.24, tx`\(\Pi\)`, { small: true, c: 'c2', dy: 4 }); }
      dragPoint(ctx, f, P, 'px', 'py', 'c1', T('Point P', '点 P'));
      dragPoint(ctx, f, Q, 'qx', 'qy', 'c1', T('Point Q', '点 Q'));
      dragPoint(ctx, f, R, 'rx', 'ry', 'hl', T('Point R off the line', '直線外の点 R'));
      f.text(P[0], P[1], tx`\(P\)`, { dx: -14, dy: -12 });
      f.text(Q[0], Q[1], tx`\(Q\)`, { dx: 14, dy: -12 });
      // put the R label on the side away from the line, clear of the dot, the arc and the Π label
      const away = par.d > 1e-6 ? sub(R, par.foot) : [0, 1], al = abs(away) || 1;
      f.text(R[0] + away[0] / al * 0.09, R[1] + away[1] / al * 0.09, tx`\(R\)`, { dy: 5 });
      // right: angle of parallelism against distance
      L.h('p', 'lab-cap', c2, T(tx`Angle of parallelism \(\Pi\) against the distance \(d\) from \(R\) to the line`, tx`平行角 \(\Pi\) と、\(R\) から直線までの距離 \(d\)`));
      const g = L.fig(c2, { x: [0, 4], y: [0, 100], aspect: 0.8, maxH: 360, xlabel: T(tx`distance \(d\)`, tx`距離 \(d\)`), ticksY: [[0, '0°'], [30, '30°'], [60, '60°'], [90, '90°']], ticksX: [0, 1, 2, 3, 4].map((k) => [k, String(k)]) });
      g.hline(90, { c: 'muted', dash: '4 4' });
      g.text(3.95, 90, T('Euclid: always 90°', 'ユークリッド：常に 90°'), { anchor: 'end', small: true, c: 'muted', dy: -8 });
      g.line(L.sample(0, 4, 200, (d) => lobachevsky(d) * DEG), { c: 'c2', w: 2.6 });
      const dd = Math.min(par.d, 4);
      g.vline(dd, { c: 'hl', w: 1.2, dash: '3 3' });
      g.dot(dd, par.phi * DEG, { c: 'hl', r: 6.5 });
      g.text(2.1, lobachevsky(2.1) * DEG + 16, tx`\(\Pi(d)=2\arctan e^{-d}\)`, { anchor: 'start', small: true, c: 'c2' });
      g.hover((x) => (x < 0 || x > 4 ? null : { x, y: lobachevsky(x) * DEG, text: `d = ${fmt(x, 2)}  Π = ${fmt(lobachevsky(x) * DEG, 1)}°` }));
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`the line \(PQ\), with its ideal end points`, tx`直線 \(PQ\) と、その理想端点`) }, { c: 'c2', label: T(tx`the two limiting parallels through \(R\)`, tx`\(R\) を通る二本の極限平行線`) }, { c: 'c4', label: T(tx`more lines through \(R\) that never meet \(PQ\)`, tx`\(R\) を通り \(PQ\) と交わらない他の直線`) }, { c: 'ink', dash: true, label: T(tx`the perpendicular from \(R\)`, tx`\(R\) からの垂線`) }]);
      const dh = dist(P, Qs), de = abs(sub(P, Qs));
      ctx.readout([{ k: T(tx`hyperbolic \(d(P,Q)\)`, tx`双曲距離 \(d(P,Q)\)`), v: fmt(dh, 3), tone: 'key' }, { k: T(tx`Euclidean \(\lvert P-Q\rvert\)`, tx`ユークリッド距離 \(\lvert P-Q\rvert\)`), v: fmt(de, 3) }, { k: T('ratio', '比'), v: fmt(dh / de, 2) }, { k: T(tx`\(d\) from \(R\) to the line`, tx`\(R\) から直線までの \(d\)`), v: fmt(par.d, 3) }, { k: T(tx`\(\Pi\) measured`, tx`\(\Pi\) の実測`), v: `${fmt(par.phi * DEG, 2)}°` }, { k: tx`\(2\arctan e^{-d}\)`, v: `${fmt(lobachevsky(par.d) * DEG, 2)}°`, tone: 'good' }],
        par.d < 0.02 ? T(tx`\(R\) is on the line, so there is nothing to be parallel to.`, tx`\(R\) が直線上にあるので、平行線を考える対象がありません。`) : T(tx`Every line through \(R\) that leaves between the two orange lines, on the side away from \(PQ\), misses \(PQ\) entirely. Move \(R\) away from the line: \(\Pi\) shrinks and the fan of non-meeting lines opens.`, tx`橙の二本の間を \(PQ\) と反対側へ出ていく \(R\) を通る直線は、どれも \(PQ\) と交わりません。\(R\) を直線から遠ざけると \(\Pi\) が小さくなり、交わらない直線の扇が開きます。`));
    },
  };

  /* ---------- 2. triangles: angle sum = pi - area ---------- */
  // the hyperboloid model: the disc point z lifts to (2z, 1 + |z|^2)/(1 - |z|^2); geodesic triangles are flat in the Klein model k = 2z/(1 + |z|^2)
  const lift = (z) => { const q = 1 - z[0] * z[0] - z[1] * z[1]; return [2 * z[0] / q, 2 * z[1] / q, (2 - q) / q]; };
  const toKlein = (z) => { const q = 1 + z[0] * z[0] + z[1] * z[1]; return [2 * z[0] / q, 2 * z[1] / q]; };
  const fromKlein = (k) => { const s2 = Math.sqrt(Math.max(0, 1 - k[0] * k[0] - k[1] * k[1])); return [k[0] / (1 + s2), k[1] / (1 + s2)]; };
  const kleinLift = (k) => { const s2 = Math.sqrt(Math.max(1e-12, 1 - k[0] * k[0] - k[1] * k[1])); return [k[0] / s2, k[1] / s2, 1 / s2]; };
  // shared parts of the 3D models. Glass shows only opaque things behind it, so everything else is solid
  const paleOf = (S, c, t) => S.colour(c).clone().lerp(S.cols.plate, t);
  // the sheet as blown glass, ruled at steps of 0.5 in distance from the lowest point
  const glassMat = (S) => ({ c: 'c1', rough: 0.04, coat: 0.5, glass: true, thickness: 0.03, ior: 1.1, wire: true, wireEvery: 10, wireEveryV: 10, wireOpacity: S.dark ? 0.3 : 0.34, wireWidth: 1.2 });
  const glassSheet = (S, rhoMax) => S.surface((rho, a) => [Math.sinh(rho) * Math.cos(a), Math.sinh(rho) * Math.sin(a), Math.cosh(rho)], { ...glassMat(S), u: [0, rhoMax], v: [0, 2 * PI], nu: Math.round(rhoMax * 20), nv: 120 });
  // a round plate with its top face at height z, and a rod along the t-axis
  const plate = (S, z, r, c, th = 0.035) => { const m = new S.THREE.Mesh(new S.THREE.CylinderGeometry(1, 1, th, 96), S.mat(c, { rough: 0.55, coat: 0.25 })); m.rotation.x = PI / 2; m.castShadow = m.receiveShadow = true; m.fit = (z1, r1) => { m.scale.set(r1, 1, r1); m.position.z = z1 - th / 2; return m; }; m.fit(z, r); S.add(m); return m; };
  const rod = (S, r, z0, z1, mat) => { const m = new S.THREE.Mesh(new S.THREE.CylinderGeometry(r, r, 1, 48), mat); m.rotation.x = PI / 2; m.castShadow = m.receiveShadow = true; m.span = (a, b) => { m.scale.set(1, b - a, 1); m.position.z = (a + b) / 2; return m; }; m.span(z0, z1); S.add(m); return m; };
  D['hyperbolic-triangle'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      st.anim?.stop(); st.anim = null;
      const V = [inDisc(v.ax, v.ay), inDisc(v.bx, v.by), inDisc(v.cx, v.cy)];
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.discHost = L.h('div', '', st.c1);
        st.cap3 = L.h('p', 'lab-cap', st.c2, T(tx`The same triangle on the hyperboloid \(t^2-x^2-y^2=1\). Projecting from \((0,0,-1)\) onto the plane \(t=0\) gives the disk; each side is where the sheet meets a plane through the origin. Drag to turn.`, tx`同じ三角形を双曲面 \(t^2-x^2-y^2=1\) の上に描いたものです。\((0,0,-1)\) から平面 \(t=0\) へ射影すると円板になり、各辺は原点を通る平面と双曲面の交わりです。ドラッグで回転できます。`));
        st.v3 = L.h('div', '', st.c2);
        st.barHost = L.h('div', '', st.frame);
        st.animHost = L.h('div', '', st.frame);
        st.leg = L.h('div', '', st.frame);
      }
      // without WebGL the angle bars take the 3D view's place beside the disc
      const goFlat = () => { st.flat = true; st.draw3d = null; st.c2.replaceChildren(st.barHost); };
      if (!st.flat && (/[?&]flat\b/.test(location.search) || st.__v3fallback)) goFlat();
      st.discHost.replaceChildren(); st.barHost.replaceChildren(); st.animHost.replaceChildren(); st.leg.replaceChildren();
      L.h('p', 'lab-cap', st.discHost, T('Drag the three vertices. The sides are geodesics; the dashed triangle joins the same points with straight chords.', '三つの頂点をドラッグしてください。辺は測地線です。点線の三角形は同じ点を直線の弦で結んだものです。'));
      const f = L.fig(st.discHost, { x: [-1.08, 1.08], y: [-1.08, 1.08], equal: true, axes: false, grid: false, maxH: 470 });
      disc(f);
      [['ax', 'ay'], ['bx', 'by'], ['cx', 'cy']].forEach(([kx, ky], i) => dragPoint(ctx, f, V[i], kx, ky, 'ink', T(`Vertex ${'ABC'[i]}`, `頂点 ${'ABC'[i]}`)));
      L.h('p', 'lab-cap', st.barHost, T(tx`The three angles laid end to end against a straight angle \(\pi\)`, tx`三つの角を並べて、平角 \(\pi\) と比べたもの`));
      const g = L.fig(st.barHost, { x: [0, PI], y: [0, 2.35], aspect: st.flat ? 0.6 : 0.32, maxH: st.flat ? 270 : 210, grid: false, ticksY: [], ticksX: [[0, '0'], [PI / 4, 'π/4'], [PI / 2, 'π/2'], [3 * PI / 4, '3π/4'], [PI, 'π']] });
      const cols = ['c1', 'c3', 'c4'];
      // the scene scale: the sheet is drawn up to a height that holds the triangle, and everything is shrunk to fit the frame
      const tMax = Math.max(3.2, 1.12 * Math.max(...V.map((z) => lift(z)[2])));
      st.k3 = 3.2 / tMax; st.tMax = tMax;
      const draw = (k) => {
        f.clear('main'); f.clear('over'); g.clear('main'); g.clear('over');
        const W = V.map((z) => { const r = abs(z); return r < 1e-9 ? z : scale(z, Math.tanh(k * Math.atanh(r)) / r); });
        const sides = [segment(W[0], W[1]), segment(W[1], W[2]), segment(W[2], W[0])];
        f.poly([...sides[0], ...sides[1], ...sides[2]], { c: 'hl', fo: 0.28, w: 0 });
        sides.forEach((sd) => f.line(sd, { c: 'ink', w: 2.6 }));
        f.poly(W, { c: 'muted', fill: false, fo: 0, w: 1.2, dash: '4 3', op: 0.8 });
        const ang = W.map((z, i) => angleAt(z, W[(i + 1) % 3], W[(i + 2) % 3]));
        W.forEach((z, i) => {
          const r = 0.1 + 0.12 * (1 - abs(z) * abs(z)), u1 = dirAt(z, W[(i + 1) % 3]), u2 = dirAt(z, W[(i + 2) % 3]);
          let a0 = Math.atan2(u1[1], u1[0]), da = Math.atan2(u2[1], u2[0]) - a0; while (da > PI) da -= 2 * PI; while (da < -PI) da += 2 * PI;
          f.poly([z, ...L.seq(25, (m) => { const a = a0 + da * m / 24; return [z[0] + r * Math.cos(a), z[1] + r * Math.sin(a)]; })], { c: cols[i], fo: 0.55, w: 1.2, layer: 'over' });
          const out = scale(unit(z.map((x, j) => x - (W[0][j] + W[1][j] + W[2][j]) / 3)), 0.09);
          f.text(z[0] + out[0], z[1] + out[1], tx`\(${'ABC'[i]}\)`, { dy: 5 });
        });
        const sum = ang[0] + ang[1] + ang[2], defect = PI - sum;
        const bare = (t2) => { const s = t2?.querySelector?.('.lab-svgtex-in'); if (s) s.style.textShadow = 'none'; };   // no paper halo on a filled bar
        let x = 0; ang.forEach((a, i) => { g.rect(x, 0.25, a, 0.6, { c: cols[i], fo: 0.55, w: 0.8 }); if (a > 0.22) bare(g.text(x + a / 2, 0.55, tx`\(${[tx`\alpha`, tx`\beta`, tx`\gamma`][i]}\)`, { dy: 7 })); x += a; });
        g.rect(x, 0.25, Math.max(0, defect), 0.6, { c: 'hl', fo: 0.45, w: 1.2, dash: '3 2' });
        if (defect > 0.5) g.text(x + defect / 2, 0.55, T('area', '面積'), { small: true, dy: 4 }).style.stroke = 'none';
        g.rect(0, 1.35, PI, 0.6, { c: 'muted', fo: 0.3, w: 0.8 });
        g.text(0, 2.1, T(tx`any flat triangle: \(\alpha+\beta+\gamma=\pi\)`, tx`平面の三角形：\(\alpha+\beta+\gamma=\pi\)`), { small: true, anchor: 'start', dy: 4 });
        g.text(0, 1.1, T('this hyperbolic triangle', 'この双曲三角形'), { small: true, anchor: 'start', dy: 4 });
        st.draw3d?.(W);
        const areaInt = areaByIntegration(W[0], W[1], W[2]);
        const H = W.map(lift), mink = (a, b) => a[2] * b[2] - a[0] * b[0] - a[1] * b[1];
        ctx.readout([{ k: tx`\(\alpha+\beta+\gamma\)`, v: `${fmt(sum * DEG, 2)}°`, tone: 'key' }, { k: T(tx`defect \(\pi-(\alpha+\beta+\gamma)\)`, tx`欠損 \(\pi-(\alpha+\beta+\gamma)\)`), v: fmt(defect, 4) }, { k: T('area by integration', '積分で求めた面積'), v: fmt(areaInt, 4), tone: Math.abs(areaInt - defect) < 1e-3 ? 'good' : 'warn' }, { k: T(tx`sides \(a,b,c\), from \(\cosh d=t_1t_2-x_1x_2-y_1y_2\)`, tx`辺 \(a,b,c\)（\(\cosh d=t_1t_2-x_1x_2-y_1y_2\) から）`), v: [[1, 2], [2, 0], [0, 1]].map(([i, j]) => fmt(Math.acosh(Math.max(1, mink(H[i], H[j]))), 3)).join(', ') }, { k: T('largest possible area', '面積の上限'), v: tx`\(\pi\)` }],
          k < 0.999 ? T('Growing from a tiny triangle: while it is small it is almost Euclidean and the angles fill the whole bar.', '小さな三角形から成長させています。小さいうちはほぼユークリッド的で、角が帯全体を埋めます。') : sum < 0.3 ? T(tx`With the vertices near the rim the angles all but vanish and the area approaches \(\pi\), the area of an ideal triangle.`, tx`頂点が縁に近いと角はほとんど消え、面積は理想三角形の面積 \(\pi\) に近づきます。`) : T('The shortfall of the angle sum is exactly the area: two independent computations, one from angles and one from integrating the metric, agree.', '角の和の不足分はちょうど面積に等しくなります。角から求めた値と、計量を積分して求めた値という独立な二つの計算が一致します。'));
      };
      st.draw = draw;
      const legend = () => { st.leg.replaceChildren(); L.legend(st.leg, [{ kind: 'fill', c: 'hl', label: T('geodesic triangle', '測地三角形') }, { c: 'muted', dash: true, label: T('straight chords (not geodesics)', '直線の弦（測地線ではない）') }, { kind: 'fill', c: 'c1', label: tx`\(\alpha\)` }, { kind: 'fill', c: 'c3', label: tx`\(\beta\)` }, { kind: 'fill', c: 'c4', label: tx`\(\gamma\)` }].concat(st.flat ? [] : [{ c: 'muted', label: T(tx`projection lines through \((0,0,-1)\)`, tx`\((0,0,-1)\) を通る射影線`) }])); };
      legend();
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.92, maxH: 470, camera: [1.18, -8.4, 7.95], target: [-0.06, 0.42, 1.52], fov: 36,   // into the bowl, with the disk below it in view
        init(S) {
          st.flat = false;
          const steel = S.mat('#c3c8ce', { metal: 0.95, rough: 0.24 }), base = S.mat('#33363b', { metal: 0.6, rough: 0.42 });
          const sheetAt = (u, w) => { const rho = u * Math.acosh(st.tMax), k = st.k3; return [k * Math.sinh(rho) * Math.cos(w), k * Math.sinh(rho) * Math.sin(w), k * Math.cosh(rho)]; };
          st.sheetAt = sheetAt;
          st.sheet = S.surface(sheetAt, { ...glassMat(S), u: [0, 1], v: [0, 2 * PI], nu: 40, nv: 120 });
          st.lip = S.tube([], { c: paleOf(S, 'c1', 0.4), r: 0.02, closed: true, rough: 0.15 });
          st.discM = plate(S, -0.012, 1, paleOf(S, 'c1', S.dark ? 0.55 : 0.66));
          st.axis = rod(S, 0.016, -1, 1, steel); st.foot = rod(S, 0.4, -1.09, -1.03, base);
          const skin = { u: [0, 1], v: [0, 1], c: 'hl', rough: 0.6, coat: 0.15 };
          st.patch = S.surface((u, w) => sheetAt(0.2 + 0.1 * u, w), { ...skin, nu: 28, nv: 28 });
          st.patchD = S.surface((u, w) => [u, w, 0], { ...skin, nu: 24, nv: 24 });
          st.sides = L.seq(3, () => S.tube([], { c: 'ink', r: 0.022 }));
          st.sidesD = L.seq(3, () => S.tube([], { c: 'ink', r: 0.012 }));
          st.rays = L.seq(3, () => S.tube([], { c: 'muted', r: 0.007 }));
          st.south = S.sphere([0, 0, 0], 0.045, { c: 'ink' });
          st.vtx = L.seq(3, () => S.sphere([0, 0, 0], 0.06, { c: 'ink' }));
          st.vtxD = L.seq(3, () => S.sphere([0, 0, 0], 0.032, { c: 'ink' }));
          st.lab = L.seq(3, (i) => S.label(tx`\(${'ABC'[i]}\)`, [0, 0, 0], {}));
          st.lSouth = S.label(tx`\((0,0,-1)\)`, [0, 0, 0], { small: true, c: 'muted', to: [0, 0, -1] });
          st.lSheet = S.label(tx`\(t^2-x^2-y^2=1\)`, [0, 0, 0], { small: true, c: 'muted', align: 'middle', to: [0, 0, 0] });
          st.lDisc = S.label(T(tx`Poincaré disk, \(t=0\)`, tx`ポアンカレ円板、\(t=0\)`), [0, 0, 0], { small: true, c: 'muted', align: 'end', to: [0, 0, 0] });
          st.sheetT = null;
          st.draw3d = (W) => {
            const k3 = st.k3, sc = (p) => [p[0] * k3, p[1] * k3, p[2] * k3];
            if (st.sheetT !== st.tMax) {
              st.sheetT = st.tMax;
              st.sheet.update(st.sheetAt); st.lip.update(L.seq(120, (i) => st.sheetAt(1, 2 * PI * i / 120)));
              st.discM.fit(-0.012, k3); st.axis.span(-k3 - 0.05, 0.998 * k3); st.foot.span(-k3 - 0.11, -k3 - 0.05); S._floorZ = -k3 - 0.112; S.fitStage();
              st.south.at([0, 0, -k3]); st.lSouth.set([0.75, -0.3, -k3 + 0.05]); st.lSouth.point([0, 0, -k3]);
              const far = st.sheetAt(1, 2.35); st.lSheet.set([far[0] + 0.1, far[1], far[2] + 0.5]); st.lSheet.point(far);
              const e = [-k3 * 0.8, -k3 * 0.56, -0.03]; st.lDisc.set([e[0] - 0.75, e[1], e[2] - 0.3]); st.lDisc.point(e);
            }
            const lift3 = (p, h) => { const n = Math.hypot(...p) || 1; return [p[0] - h * p[0] / n, p[1] - h * p[1] / n, p[2] + h * p[2] / n]; };
            const Kv = W.map(toKlein), bary = (u, w) => { const a = 1 - u, b = u * (1 - w), c = u * w; return [a * Kv[0][0] + b * Kv[1][0] + c * Kv[2][0], a * Kv[0][1] + b * Kv[1][1] + c * Kv[2][1]]; };
            st.patch.update((u, w) => lift3(sc(kleinLift(bary(u, w))), 0.01));
            st.patchD.update((u, w) => { const z = fromKlein(bary(u, w)); return [k3 * z[0], k3 * z[1], -0.006]; });
            [[0, 1], [1, 2], [2, 0]].forEach(([i, j], m) => {
              const seg = L.seq(41, (n2) => { const t = n2 / 40; return [Kv[i][0] + (Kv[j][0] - Kv[i][0]) * t, Kv[i][1] + (Kv[j][1] - Kv[i][1]) * t]; });
              st.sides[m].update(seg.map((kk) => lift3(sc(kleinLift(kk)), 0.022)));
              st.sidesD[m].update(seg.map((kk) => { const z = fromKlein(kk); return [k3 * z[0], k3 * z[1], 0.001]; }));
            });
            const Hs = W.map((z) => sc(lift(z)));
            W.forEach((z, i) => st.rays[i].update([[0, 0, -k3], Hs[i]]));
            W.forEach((z, i) => { st.vtx[i].at(Hs[i]); st.vtxD[i].at([k3 * z[0], k3 * z[1], 0]); st.lab[i].set([Hs[i][0], Hs[i][1], Hs[i][2] + 0.12]); });
            S.invalidate();
          };
        },
        update() { st.draw(st.anim ? Math.min(1, 0.04 + (st.anim.t ?? 3) / 3) : 1); },
        fallback() { if (!st.flat) { goFlat(); setTimeout(() => ctx.redraw(), 0); } },
      });
      st.anim = L.animator(st.animHost, (dt, t) => { const k = Math.min(1, 0.04 + t / 3); draw(k); if (k >= 1) return false; }, { autoplay: false, once: true, initialT: 3, playLabel: T('Grow the triangle from a point', '点から三角形を成長させる') });
    },
  };

  /* ---------- 3. regular tilings {p, q} and moving them by an isometry ---------- */
  D['hyperbolic-tiling'] = {
    render(ctx, v) {
      const p = Math.round(v.p), q = Math.round(v.q), a = inDisc(v.ax, v.ay, 0.9);
      const G = tiling(p, q);
      L.h('p', 'lab-cap', ctx.host, T(tx`Every tile is the same regular polygon, and \(q\) of them meet at every corner. Drag the gold center: the whole tiling moves by an isometry of the disk and every tile stays congruent.`, tx`どのタイルも同じ正多角形で、各頂点に \(q\) 枚が集まります。金色の中心をドラッグすると、タイリング全体が円板の等長変換で動き、どのタイルも合同なままです。`));
      const f = L.fig(ctx.host, { x: [-1.04, 1.04], y: [-1.04, 1.04], equal: true, axes: false, grid: false, maxH: 540 });
      const col = L.colours(), mix = (x, y, t) => [0, 1, 2].map((i) => x[i] + (y[i] - x[i]) * t);
      if (!G.hyper) {
        disc(f);
        f.text(0, 0.08, G.flat ? T(tx`\(\{${p},${q}\}\) tiles the flat plane`, tx`\(\{${p},${q}\}\) は平面を敷き詰めます`) : T(tx`\(\{${p},${q}\}\) tiles the sphere`, tx`\(\{${p},${q}\}\) は球面を敷き詰めます`), { c: 'ink' });
        f.text(0, -0.08, T(tx`the disk needs \(1/p+1/q<1/2\)`, tx`円板には \(1/p+1/q<1/2\) が必要です`), { small: true, c: 'muted' });
        ctx.readout([{ k: tx`\(1/p+1/q\)`, v: fmt(1 / p + 1 / q, 3), tone: 'warn' }, { k: T('needed', '必要な条件'), v: '< 0.5' }], T(tx`Raise \(p\) or \(q\). At exactly \(1/2\) the polygons fit the Euclidean plane; above it they close up into a polyhedron.`, tx`\(p\) か \(q\) を大きくしてください。ちょうど \(1/2\) ならユークリッド平面に収まり、それより大きいと多面体として閉じます。`));
        return;
      }
      const res = 2, px = 2.08 / Math.abs(f.X(1.04) - f.X(-1.04)) * res;
      const tA = mix(col.plate, col.c1, 0.12), tB = mix(col.plate, col.c1, 0.4), edge = mix(col.plate, col.ink, 0.88), mid = mix(tA, tB, 0.5), mirror = mix(col.plate, col.c1, 0.62);
      const cp = Math.cos(PI / p), sp = Math.sin(PI / p);
      f.raster((x, y) => {
        const r2 = x * x + y * y;
        if (r2 >= 1) return col.plate;
        const z = toOrigin(a, [x, y]), F = fold(z, G), fr = 1 - F.x * F.x - F.y * F.y;
        const ph = px * 2 / (1 - r2), sc = 2 / fr;
        const eh = (Math.hypot(F.x - G.c, F.y) - G.rho) * sc, mh = Math.min(F.y, Math.abs(sp * F.x - cp * F.y)) * sc;
        let c = F.par ? tA : tB;
        const lw = Math.max(0.012, 0.45 * ph);
        c = mix(c, mirror, 0.35 * L.clamp(1 - mh / Math.max(ph, 1e-3), 0, 1));
        c = mix(c, edge, L.clamp(1 - (eh - lw) / Math.max(ph, 1e-3), 0, 1));
        return mix(c, mid, L.clamp((ph - 0.15) / 0.6, 0, 1));
      }, { res });
      f.circle(0, 0, 1, { c: 'ink', w: 1.6, op: 0.8 });
      // outline of the tile that started at the center, carried by the isometry z -> (z + a)/(1 + conj(a) z)
      const verts = L.seq(p, (k) => fromOrigin(a, [G.rv * Math.cos((2 * k + 1) * PI / p), G.rv * Math.sin((2 * k + 1) * PI / p)]));
      f.poly(verts.flatMap((z, k) => segment(z, verts[(k + 1) % p], 40)), { c: 'hl', fill: false, fo: 0, w: 3 });
      f.handle(a[0], a[1], { c: 'hl', label: T('Center of the highlighted tile', '強調したタイルの中心'), bounds: [-0.9, 0.9, -0.9, 0.9], onDrag: (x, y) => { const [nx, ny] = inDisc(x, y, 0.9); ctx.set('ax', nx, true); ctx.set('ay', ny, true); ctx.redraw(); } });
      L.legend(ctx.host, [{ kind: 'fill', c: 'c1', label: T('the two tones: mirror images of one triangle', '二つの濃淡：一つの三角形の鏡像') }, { c: 'hl', label: T('the tile that started at the center', '中心にあったタイル') }]);
      const eu = (p - 2) * 180 / p;
      ctx.readout([{ k: T(tx`corner angle \(2\pi/q\)`, tx`頂点の角 \(2\pi/q\)`), v: `${fmt(360 / q, 1)}°`, tone: 'key' }, { k: T('flat regular polygon', '平面の正多角形'), v: `${fmt(eu, 1)}°` }, { k: T(tx`tile area \((p-2)\pi-2\pi p/q\)`, tx`タイルの面積 \((p-2)\pi-2\pi p/q\)`), v: fmt(G.area, 4) }, { k: T('center to corner', '中心から頂点まで'), v: fmt(2 * Math.atanh(G.rv), 3) }, { k: T(tx`shift \(d(0,a)\)`, tx`移動量 \(d(0,a)\)`), v: fmt(dist([0, 0], a), 3) }],
        T(`A flat regular ${p}-gon has ${fmt(eu, 1)}° corners, too wide for ${q} to fit round a point. In the hyperbolic plane a larger polygon has smaller angles, so it can be grown until its corners are exactly \\(360^\\circ/${q}\\). Tiles near the rim look tiny only because the picture shrinks distances there.`, `平面の正 ${p} 角形の角は ${fmt(eu, 1)}° で、${q} 枚を一点のまわりに収めるには広すぎます。双曲平面では多角形を大きくするほど角が小さくなるので、角がちょうど \\(360^\\circ/${q}\\) になるまで大きくできます。縁の近くのタイルが小さく見えるのは、この図がそこで距離を縮めて描いているからにすぎません。`));
    },
  };

  /* ---------- 4. the upper half-plane and its isometries ---------- */
  const mm2 = (A, B) => [[A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]], [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]]];
  const mob = (M, z) => div([M[0][0] * z[0] + M[0][1], M[0][0] * z[1]], [M[1][0] * z[0] + M[1][1], M[1][0] * z[1]]);
  // one-parameter groups in SL(2, R): 0 turns about m + ir, 1 fixes the boundary point m, 2 slides along the line from m - r to m + r
  function flowM(kind, m, r, t) {
    const c = Math.cos(t / 2), s = Math.sin(t / 2), ch = Math.cosh(t / 2), sh = Math.sinh(t / 2), q = Math.sqrt(r);
    const B = kind === 0 ? [[c, s], [-s, c]] : kind === 1 ? [[1, 0], [t, 1]] : [[ch, sh], [sh, ch]];
    return mm2([[q, m / q], [0, 1 / q]], mm2(B, [[1 / q, -m / q], [0, q]]));
  }
  const distH = (z, w) => Math.acosh(1 + ((z[0] - w[0]) ** 2 + (z[1] - w[1]) ** 2) / (2 * z[1] * w[1]));
  const cayley = (z) => div([z[0], z[1] - 1], [z[0], z[1] + 1]);                   // half-plane to disk, i to 0
  const uncayley = (w) => { const q = div(add(ONE, w), sub(ONE, w)); return [-q[1], q[0]]; };   // i (1 + w) / (1 - w)
  // a small flag without mirror symmetry, its sides geodesic, standing at the point q of the half-plane
  const FLAG = [[0, 0], [0.34, 0], [0.27, 0.19], [0.18, 0.032], [0, 0.032]];
  const flagAt = (q) => FLAG.flatMap((a, i) => segment(a, FLAG[(i + 1) % FLAG.length], 6).slice(0, -1)).map((w) => { const z = uncayley(w); return [q[1] * z[0] + q[0], q[1] * z[1]]; });
  const KIND = () => [T('elliptic', '楕円型'), T('parabolic', '放物型'), T('hyperbolic', '双曲型')];
  D['hyp-half-plane'] = {
    render(ctx, v) {
      const st = ctx.state, kind = Math.round(v.kind), m = v.m, r = v.r, t = v.t;
      st.q ??= [1.4, 1.3];
      const M = flowM(kind, m, r, t), q = st.q, XR = 4.2, YR = 4.4;
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const what = [T('fixed point', '不動点'), T('boundary point', '境界の点'), T('top of the axis', '軸の頂点')][kind];
      L.h('p', 'lab-cap', c1, T(tx`The upper half-plane \(y>0\): a flag (gold) and its images under the powers of \(M\). Thin curves are the paths of the flow. Drag the flag and the ${what}.`, tx`上半平面 \(y>0\) と、旗（金）およびそれを \(M\) のべきで写した像です。細い曲線は流れの軌道です。旗と${what}をドラッグできます。`));
      const f = L.fig(c1, { x: [-XR, XR], y: [0, YR], equal: true, maxH: 440, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
      L.h('p', 'lab-cap', c2, T(tx`The same picture in the disk, \(w=\frac{z-i}{z+i}\)`, tx`円板に写した同じ図、\(w=\frac{z-i}{z+i}\)`));
      const g = L.fig(c2, { x: [-1.06, 1.06], y: [-1.06, 1.06], equal: true, axes: false, grid: false, maxH: 400 });
      disc(g);
      const both = (pts, o) => { f.line(pts, o); g.line(pts.map(cayley), o); };
      f.seg([-XR, 0], [XR, 0], { c: 'ink', w: 2.4 });
      // orbits of the flow
      const N = (z) => [r * z[0] + m, r * z[1]], thin = { c: 'muted', w: 1, op: 0.55, layer: 'under' };
      if (kind === 0) [0.35, 0.7, 1.05, 1.4, 1.75, 2.1].forEach((rho) => both(L.seq(97, (i) => N(mob(flowM(0, 0, 1, 2 * PI * i / 96), [0, Math.exp(rho)]))), thin));
      else if (kind === 1) [-1.6, -1.1, -0.6, -0.1, 0.4, 0.9, 1.4].forEach((e) => { const k = Math.exp(e); both(L.seq(121, (i) => { const a = -PI / 2 + 2 * PI * (0.004 + 0.992 * i / 120); return N([k / 2 * Math.cos(a), k / 2 + k / 2 * Math.sin(a)]); }), thin); });
      else [-1.5, -1, -0.5, 0.5, 1, 1.5].forEach((e) => both(L.seq(201, (i) => { const u = i / 100 - 1; return N(mob(flowM(2, 0, 1, 9 * (0.3 * u + 0.7 * u ** 3)), [0, Math.exp(e)])); }), thin));
      const mark = (z, hollow) => { const w = cayley(z); g.dot(w[0], w[1], { c: 'c4', r: 5, hollow, layer: 'main' }); };
      if (kind === 2) { both(L.seq(121, (i) => { const a = PI * (0.002 + 0.996 * i / 120); return [m + r * Math.cos(a), r * Math.sin(a)]; }), { c: 'c4', w: 2.4 }); [m - r, m + r].forEach((x) => { f.dot(x, 0, { c: 'c4', r: 5, hollow: true, layer: 'main' }); mark([x, 0], true); }); }
      else mark(kind === 0 ? [m, r] : [m, 0], kind === 1);
      // images of the flag under the powers of M
      const F = flagAt(q), img = (A) => F.map((z) => mob(A, z)), fill = (pts, o) => { f.poly(pts, o); g.poly(pts.map(cayley), o); };
      if (Math.abs(t) > 0.02) {
        for (let k = 7; k >= 2; k--) for (const sg of [1, -1]) fill(img(flowM(kind, m, r, sg * k * t)), { c: 'c1', fo: 0.42 - 0.045 * k, w: 0.8, op: 0.75, layer: 'main' });
        fill(img(flowM(kind, m, r, -t)), { c: 'c1', fo: 0.4, w: 1, layer: 'main' });
      }
      fill(F, { c: 'hl', fo: 0.85, w: 1.2, layer: 'main' });
      const show = (s) => { f.clear('over'); g.clear('over'); fill(img(flowM(kind, m, r, s)), { c: 'c2', fo: 0.8, w: 1.2, layer: 'over' }); };
      st.anim?.stop();
      const bar = L.h('div', '', ctx.host), DUR = 2.4;
      st.anim = L.animator(bar, (dt, s) => { show(t * Math.min(1, s / DUR)); return s < DUR; }, { autoplay: false, once: true, duration: DUR, initialT: DUR, playLabel: T('Flow from the identity', '恒等変換から流す') });
      if (kind === 1) f.handle(m, 0, { c: 'c4', axis: 'x', label: what, bounds: [-3, 3, 0, 0], onDrag: (x) => ctx.set('m', x) });
      else f.handle(m, r, { c: 'c4', label: what, bounds: [-3, 3, 0.3, 3], onDrag: (x, y) => { ctx.set('m', x, true); ctx.set('r', y, true); ctx.redraw(); } });
      f.handle(q[0], q[1], { c: 'hl', label: T('the flag', '旗'), bounds: [-3.9, 3.9, 0.15, 3.4], onDrag: (x, y) => { st.q = [x, y]; ctx.redraw(); } });
      L.legend(ctx.host, [{ kind: 'fill', c: 'hl', label: T('the flag', '旗') }, { kind: 'fill', c: 'c2', label: T(tx`its image under \(M\)`, tx`\(M\) による像`) }, { kind: 'fill', c: 'c1', label: T(tx`images under \(M^{-1}\) and further powers`, tx`\(M^{-1}\) とほかのべきによる像`) }, { c: 'c4', kind: kind === 2 ? 'line' : 'dot', label: kind === 2 ? T('the axis, the only line carried to itself', '軸（自分自身に移る唯一の直線）') : kind === 0 ? T('the fixed point', '不動点') : T('the fixed point on the boundary', '境界上の不動点') }]);
      const at = Math.abs(M[0][0] + M[1][1]), idn = Math.abs(t) < 1e-9;
      ctx.readout([
        { k: T('type', '型'), v: idn ? T('identity', '恒等変換') : KIND()[kind], tone: 'key' },
        { k: tx`\(\lvert\operatorname{tr}M\rvert\)`, v: `${fmt(at, 3)}${idn ? '' : [' < 2', ' = 2', ' > 2'][kind]}`, tone: 'key' },
        { k: tx`\(M\)`, v: tx`\(\begin{pmatrix}${tn(M[0][0], 2)}&${tn(M[0][1], 2)}\\${tn(M[1][0], 2)}&${tn(M[1][1], 2)}\end{pmatrix}\)` },
        { k: T(tx`the flag moves by \(d(z,Mz)\)`, tx`旗の移動距離 \(d(z,Mz)\)`), v: fmt(distH(q, mob(M, q)), 3) },
        ...(kind === 2 ? [{ k: T('distance moved along the axis', '軸に沿った移動距離'), v: fmt(Math.abs(t), 3), tone: 'good' }] : []),
      ], kind === 0 ? T(tx`Elliptic: a turn about one point by the angle \(t=${tn(t, 2)}\), with \(\operatorname{tr}M=2\cos(t/2)\). Every flag is congruent to the gold one; those near the axis \(y=0\) only look small.`, tx`楕円型：一点のまわりの角 \(t=${tn(t, 2)}\) の回転で、\(\operatorname{tr}M=2\cos(t/2)\) です。どの旗も金色の旗と合同で、\(y=0\) の近くのものは小さく見えるだけです。`)
        : kind === 1 ? T('Parabolic: the fixed point sits on the boundary, and points move along horocycles, the circles tangent to the boundary there. On smaller horocycles the step is shorter, and there is no shortest one.', '放物型：不動点は境界にあり、点はそこで境界に接する円、つまりホロサイクルに沿って動きます。小さなホロサイクルほど一歩は短く、最短の一歩はありません。')
          : T(tx`Hyperbolic: a slide by \(t\) along the axis, with \(\operatorname{tr}M=2\cosh(t/2)\). Points off the axis move farther, along curves at constant distance from it.`, tx`双曲型：軸に沿った \(t\) の平行移動で、\(\operatorname{tr}M=2\cosh(t/2)\) です。軸から離れた点は、軸から一定の距離にある曲線に沿ってより遠くへ動きます。`));
    },
  };

  /* ---------- 5. one line on the hyperboloid, seen in the Klein and Poincare disks ---------- */
  const lineOnSheet = (phi, delta) => { const F = [Math.cos(phi) * Math.sinh(delta), Math.sin(phi) * Math.sinh(delta), Math.cosh(delta)], E = [-Math.sin(phi), Math.cos(phi), 0], N = [Math.cos(phi) * Math.cosh(delta), Math.sin(phi) * Math.cosh(delta), Math.sinh(delta)]; return { F, E, N, at: (s) => F.map((x, k) => x * Math.cosh(s) + E[k] * Math.sinh(s)) }; };
  const minkowski = (a, b) => a[0] * b[0] + a[1] * b[1] - a[2] * b[2];
  const klein = (X) => [X[0] / X[2], X[1] / X[2]], poincare = (X) => [X[0] / (1 + X[2]), X[1] / (1 + X[2])];
  const RHO = 1.9, OFF = 0.022;
  D['hyp-hyperboloid'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, G = st.G = lineOnSheet(v.phi * PI / 180, v.delta);
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1, ''); st.v3 = L.h('div', '', st.c1);
        L.h('p', 'lab-cap', st.c2, T('The two flat pictures laid on top of each other. The dots are equally spaced along the line, 0.5 apart. Drag the line.', '2つの平らな図を重ねたものです。点は直線上に 0.5 の等間隔で並んでいます。直線をドラッグできます。'));
        st.g2 = L.h('div', '', st.c2); st.bar = L.h('div', '', st.frame); st.leg = L.h('div', '', st.frame);
        L.legend(st.leg, [{ c: 'hl', label: T('the line on the sheet', '曲面上の直線') }, { c: 'c1', label: T(tx`Klein disk: seen from \(O\), a straight chord`, tx`クライン円板：\(O\) から見た像、まっすぐな弦`) }, { c: 'c3', label: T(tx`Poincaré disk: seen from \(S\), a circular arc`, tx`ポアンカレ円板：\(S\) から見た像、円弧`) }]);
      }
      st.g2.replaceChildren();
      const g = L.fig(st.g2, { x: [-1.08, 1.08], y: [-1.08, 1.08], equal: true, axes: false, grid: false, maxH: 400 });
      disc(g);
      const ss = L.seq(121, (i) => 7 * Math.tan(1.4 * (i / 60 - 1)) / Math.tan(1.4)), ends = [-1, 1].map((e) => klein(G.at(12 * e)));
      g.line([ends[0], ...ss.map((s) => klein(G.at(s))), ends[1]], { c: 'c1', w: 2.6 });
      g.line([ends[0], ...ss.map((s) => poincare(G.at(s))), ends[1]], { c: 'c3', w: 2.6 });
      for (let k = -9; k <= 9; k++) { const X = G.at(k / 2), a = klein(X), b = poincare(X), z = Math.max(1.3, 4 / (1 + 0.45 * Math.abs(k))); g.dot(a[0], a[1], { c: 'c1', r: z, layer: 'main' }); g.dot(b[0], b[1], { c: 'c3', r: z, layer: 'main' }); }
      ends.forEach((e) => g.dot(e[0], e[1], { c: 'ink', r: 4, hollow: true, layer: 'main' }));
      const kf = klein(G.F);
      g.handle(kf[0], kf[1], { c: 'c1', label: T('the foot of the line', '直線の足'), bounds: [-0.84, 0.84, -0.84, 0.84], onDrag: (x, y) => { const h = Math.min(Math.hypot(x, y), Math.tanh(1.2)); let a = Math.atan2(y, x) * 180 / PI; if (a < 0) a += 360; ctx.set('phi', Math.round(a), true); ctx.set('delta', Math.round(Math.atanh(h) * 50) / 50, true); ctx.redraw(); } });
      const place = (s) => {
        const X = G.at(s), a = klein(X), b = poincare(X), rho = Math.acosh(Math.max(1, X[2]));
        g.clear('over'); if (Math.hypot(...a) > 1e-3) g.seg([0, 0], a, { c: 'muted', w: 1, dash: '3 3', layer: 'over' }); g.dot(a[0], a[1], { c: 'hl', r: 5.5, layer: 'over' }); g.dot(b[0], b[1], { c: 'hl', r: 5.5, layer: 'over' });
        if (!st.flat) st.move?.(X);
        ctx.readout([
          { k: tx`\(X=(x,y,t)\)`, v: tx`\((${tn(X[0], 2)},\ ${tn(X[1], 2)},\ ${tn(X[2], 2)})\)` },
          { k: tx`\(x^2+y^2-t^2\)`, v: fmt(minkowski(X, X), 6), tone: 'good' },
          { k: T(tx`distance \(\rho\) from the lowest point`, tx`最下点からの距離 \(\rho\)`), v: fmt(rho, 3), tone: 'key' },
          { k: T(tx`Klein radius \(\tanh\rho\)`, tx`クラインの半径 \(\tanh\rho\)`), v: fmt(Math.hypot(...a), 4) },
          { k: T(tx`Poincaré radius \(\tanh\tfrac\rho2\)`, tx`ポアンカレの半径 \(\tanh\tfrac\rho2\)`), v: fmt(Math.hypot(...b), 4) },
        ], v.delta < 0.02 ? T(tx`A line through the lowest point: the plane through \(O\) is vertical, and the chord and the arc are the same diameter.`, tx`最下点を通る直線です。\(O\) を通る平面は垂直で、弦と円弧は同じ直径になります。`)
          : T('The chord and the arc share their two ends on the rim, but the arc bulges toward the center. Klein keeps lines straight and distorts angles; Poincaré keeps angles and bends lines.', '弦と円弧は縁の上の両端を共有しますが、円弧は中心の側へふくらみます。クラインは直線をまっすぐに保って角度をゆがめ、ポアンカレは角度を保って直線を曲げます。'));
      };
      st.anim?.stop(); st.bar.replaceChildren();
      st.anim = L.animator(st.bar, (dt, t) => { const s = -1.1 + 2.2 * Math.min(1, t / 4); place(s); return t < 4; }, { autoplay: false, once: true, duration: 4, initialT: 4 * (v.s + 1.1) / 2.2, playLabel: T('Run along the line', '直線に沿って進む') });
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.86, maxH: 480, camera: [-0.9, -10.32, 4.65], target: [0.01, 0.1, 1.25], fov: 35,
        init(S) {
          st.flat = false;
          L.setText(st.cap1, T(tx`The sheet \(t^2-x^2-y^2=1\), blown in glass. Rays from \(O\) cut the plate at \(t=1\) (Klein); rays from \(S\) cut the plate at \(t=0\) (Poincaré). Drag the gold bead along its line.`, tx`ガラスで作った曲面 \(t^2-x^2-y^2=1\)。\(O\) からの光線は \(t=1\) の板（クライン）を、\(S\) からの光線は \(t=0\) の板（ポアンカレ）を通ります。金色の玉を直線に沿ってドラッグできます。`));
          const steel = S.mat('#c3c8ce', { metal: 0.95, rough: 0.24 }), dark = S.mat('#33363b', { metal: 0.6, rough: 0.42 });
          glassSheet(S, RHO);
          S.tube(L.seq(120, (i) => { const a = 2 * PI * i / 120; return [Math.sinh(RHO) * Math.cos(a), Math.sinh(RHO) * Math.sin(a), Math.cosh(RHO)]; }), { c: paleOf(S, 'c1', 0.4), r: 0.02, closed: true, rough: 0.15 });
          plate(S, 0.998, 1, paleOf(S, 'c1', S.dark ? 0.55 : 0.66)); plate(S, -0.04, 1, paleOf(S, 'c3', S.dark ? 0.55 : 0.66));
          rod(S, 0.018, -1.08, 0.998, steel); rod(S, 0.42, -1.14, -1.08, dark); S._floorZ = -1.141;
          S.sphere([0, 0, 0], 0.04, { c: 'ink' }); S.sphere([0, 0, -1], 0.04, { c: 'ink' });
          S.label(tx`\(O\)`, [-0.9, -0.9, 0.34], { align: 'end', to: [0, 0, 0] }); S.label(tx`\(S\)`, [-0.55, -0.55, -0.72], { align: 'end', to: [0, 0, -1] });
          S.label(T(tx`Klein, \(t=1\)`, tx`クライン \(t=1\)`), [1.75, -1.1, 0.8], { small: true, c: 'c1', to: [0.86, -0.5, 1] });
          S.label(T(tx`Poincaré, \(t=0\)`, tx`ポアンカレ \(t=0\)`), [1.75, -1.1, -0.42], { small: true, c: 'c3', to: [0.86, -0.5, -0.05] });
          st.curve = S.tube([], { c: 'hl', r: OFF }); st.kl = S.tube([], { c: 'c1', r: 0.017 }); st.po = S.tube([], { c: 'c3', r: 0.017 });
          st.fanK = S.lines([], { c: paleOf(S, 'c1', 0.55), opacity: 1, w: 1.2 }); st.fanP = S.lines([], { c: paleOf(S, 'c3', 0.55), opacity: 1, w: 1.2 });
          st.beads = S.points([], { c: 'hl', r: 0.042, max: 12 });
          st.rK = S.tube([], { c: 'c1', r: 0.011 }); st.rP = S.tube([], { c: 'c3', r: 0.011 });
          st.bK = S.sphere([0, 0, 0], 0.042, { c: 'c1' }); st.bP = S.sphere([0, 0, 0], 0.042, { c: 'c3' });
          st.xL = S.label(tx`\(X\)`, [0, 0, 0], { c: 'hl' });
          st.hd = S.handle([0, 0, 0], {
            c: 'hl', r: 0.075, facing: true,
            onDrag: (p) => { let best = 0, bd = Infinity; for (let i = -55; i <= 55; i++) { const X = st.G.at(i / 50), d = (X[0] - p.x) ** 2 + (X[1] - p.y) ** 2 + (X[2] - p.z) ** 2; if (d < bd) { bd = d; best = i / 50; } } ctx.set('s', best); return st.G.at(best); },
          });
          st.move = (X) => {
            const a = klein(X), b = poincare(X);
            st.hd.at(X); st.bK.at([a[0], a[1], 1.03]); st.bP.at([b[0], b[1], 0]);
            st.rK.update([[0, 0, 0], X]); st.rP.update([[0, 0, -1], X]); st.xL.set([X[0], X[1], X[2] + 0.12]);
          };
        },
        update() {
          const W = st.G, up = (X, h) => { const n = Math.hypot(...X); return [X[0] - h * X[0] / n, X[1] - h * X[1] / n, X[2] + h * X[2] / n]; };
          const sm = Math.acosh(Math.cosh(RHO) / Math.cosh(v.delta));
          st.curve.update(L.seq(121, (i) => up(W.at(sm * (i / 60 - 1)), OFF)));
          st.kl.update(ss.map((s) => { const a = klein(W.at(s)); return [0.985 * a[0], 0.985 * a[1], 1.016]; }));
          st.po.update(ss.map((s) => { const a = poincare(W.at(s)); return [0.985 * a[0], 0.985 * a[1], -0.023]; }));
          const ks = L.seq(13, (i) => (i - 6) / 2).filter((s) => Math.abs(s) < sm).map((s) => W.at(s));
          st.beads.update(ks.map((X) => up(X, OFF))); st.fanK.update(ks.map((X) => [[0, 0, 0], X])); st.fanP.update(ks.map((X) => [[0, 0, -1], X]));
          place(v.s);
        },
        fallback() {
          st.flat = true;
          L.setText(st.cap1, T(tx`A side view in the plane of \(X\) and the \(t\)-axis: the ray from \(O\) meets \(t=1\) at the Klein radius, and the ray from \(S\) meets \(t=0\) at the Poincaré radius.`, tx`\(X\) と \(t\) 軸を含む平面で切った側面図。\(O\) からの光線は \(t=1\) とクラインの半径で、\(S\) からの光線は \(t=0\) とポアンカレの半径で交わります。`));
          st.v3.replaceChildren();
          const X = st.G.at(v.s), R = Math.hypot(X[0], X[1]), e = L.fig(st.v3, { x: [-3.2, 3.2], y: [-1.3, 3.5], equal: true, maxH: 400, xlabel: tx`\(r\)`, ylabel: tx`\(t\)` });
          e.line(L.sample(-3.2, 3.2, 160, (x) => Math.sqrt(1 + x * x)), { c: 'muted', w: 2.4 });
          e.seg([-1, 1], [1, 1], { c: 'c1', w: 4 }); e.seg([-1, 0], [1, 0], { c: 'c3', w: 4 });
          e.seg([0, 0], [R, X[2]], { c: 'c1', w: 1.8 }); e.seg([0, -1], [R, X[2]], { c: 'c3', w: 1.8 });
          e.dot(R / X[2], 1, { c: 'c1', r: 5 }); e.dot(R / (1 + X[2]), 0, { c: 'c3', r: 5 }); e.dot(R, X[2], { c: 'hl', r: 7 }); e.dot(0, 0, { c: 'ink', r: 4 }); e.dot(0, -1, { c: 'ink', r: 4 });
          e.text(0, 0, tx`\(O\)`, { dx: -12, dy: 16 }); e.text(0, -1, tx`\(S\)`, { dx: -14, dy: 4 }); e.text(R, X[2], tx`\(X\)`, { dx: 12, dy: 16 });
          place(v.s);
        },
      });
      if (!st.__v3 && !st.flat) place(v.s);
    },
  };

  /* ---------- 6. horocycles, area and the pseudosphere ---------- */
  // the tractrix: the horocycle at height y >= 1 becomes a circle of radius 1/y, at height acosh y - sqrt(1 - 1/y^2)
  const tractrix = (y) => [1 / y, Math.acosh(Math.max(1, y)) - Math.sqrt(Math.max(0, 1 - 1 / (y * y)))];
  // the point of the horn over (x, y), moved a distance h along the outward normal
  const onHorn = (x, y, h = 0) => { const [r, z] = tractrix(y), q = Math.sqrt(Math.max(0, 1 - r * r)), rr = r + h * q; return [rr * Math.cos(x), rr * Math.sin(x), z + h * r]; };
  // unit-speed geodesic with its top at (x0, R): x = x0 + R tanh s, y = R / cosh s
  const geoH = (x0, R, s) => [x0 + R * Math.tanh(s), R / Math.cosh(s)];
  const YTOP = 14;
  D['hyp-horocycle'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, h = v.h, R = v.top, X0 = -PI / 2, sMax = Math.acosh(R);
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1, ''); st.v3 = L.h('div', '', st.c1);
        L.h('p', 'lab-cap', st.c2, T(tx`The strip of the half-plane, \(2\pi\) wide, that wraps once around the horn. Drag the horocycle and the top of the line.`, tx`ホルンにちょうど一周巻きつく、幅 \(2\pi\) の半平面の帯です。ホロサイクルと直線の頂点をドラッグできます。`));
        st.g2 = L.h('div', '', st.c2); st.bar = L.h('div', '', st.frame); st.leg = L.h('div', '', st.frame);
        L.legend(st.leg, [{ c: 'c4', label: T(tx`horocycle \(y=h\)`, tx`ホロサイクル \(y=h\)`) }, { kind: 'fill', c: 'hl', label: T('the area beyond it', 'その先の面積') }, { c: 'c2', label: T('a geodesic', '測地線') }]);
      }
      st.g2.replaceChildren();
      const g = L.fig(st.g2, { x: [-PI - 0.06, PI + 0.06], y: [0, 5.6], aspect: 1.0, maxH: 440, xlabel: tx`\(x\)`, ylabel: tx`\(y\)`, ticksX: [[-PI, '−π'], [-PI / 2, '−π/2'], [0, '0'], [PI / 2, 'π/2'], [PI, 'π']] });
      g.rect(-PI, h, 2 * PI, 5.6 - h, { c: 'hl', fo: 0.24, nostroke: true, layer: 'under' });
      g.rect(-PI, 0, 2 * PI, 1, { c: 'muted', fo: 0.12, nostroke: true, layer: 'under' });
      g.seg([-PI, 1], [PI, 1], { c: 'ink', w: 2, layer: 'main' }); g.text(PI - 0.1, 1, T('rim of the horn', 'ホルンの縁'), { anchor: 'end', dy: 16, small: true, c: 'muted', layer: 'main' });
      const pts = L.seq(161, (i) => geoH(X0, R, sMax * (i / 80 - 1)));
      for (let k = -2; k <= 2; k++) { const q = pts.map(([x, y]) => [x + 2 * PI * k, y]); if (q[0][0] < PI && q[160][0] > -PI) g.line(q, { c: 'c2', w: 2.4 }); }
      g.line([[-PI, h], [PI, h]], { c: 'c4', w: 3 });
      g.handle(X0, R, { c: 'c2', axis: 'y', label: T('top of the geodesic', '測地線の頂点'), bounds: [X0, X0, 1.05, 5], onDrag: (x, y) => ctx.set('top', y) });
      g.handle(2.4, h, { c: 'c4', axis: 'y', label: T('height of the horocycle', 'ホロサイクルの高さ'), bounds: [2.4, 2.4, 1, 5], onDrag: (x, y) => ctx.set('h', y) });
      const turns = Math.sqrt(R * R - 1) / PI;
      ctx.readout([
        { k: T(tx`horocycle \(y=h\): length \(2\pi/h\)`, tx`ホロサイクル \(y=h\) の長さ \(2\pi/h\)`), v: fmt(2 * PI / h, 4), tone: 'key' },
        { k: T('area beyond it', 'その先の面積'), v: fmt(2 * PI / h, 4), tone: 'key' },
        { k: T(tx`distance from the rim, \(\ln h\)`, tx`縁からの距離 \(\ln h\)`), v: fmt(Math.log(h), 3) },
        { k: T('the geodesic winds', '測地線の巻き数'), v: T(`${fmt(turns, 2)} turns`, `${fmt(turns, 2)} 周`) },
      ], turns > 1 ? T(tx`The geodesic climbs to \(y=${tn(R, 2)}\), circles the horn more than once on the way, crosses itself, and comes back down. On a cylinder a winding geodesic is a helix, which never turns back.`, tx`測地線は \(y=${tn(R, 2)}\) まで登り、途中でホルンを一周以上して自分自身と交わり、また下りてきます。円柱の上で巻きつく測地線はらせんで、引き返すことはありません。`)
        : T(tx`Length and area agree for every \(h\): going up the horn by a distance \(d\) multiplies both by \(e^{-d}\). The horn never ends, yet its whole surface has area \(2\pi\).`, tx`どの \(h\) でも長さと面積は一致します。ホルンを距離 \(d\) だけ登ると、どちらも \(e^{-d}\) 倍になります。ホルンには終わりがありませんが、全体の面積は \(2\pi\) です。`));
      const place = (s, on) => {
        const p = geoH(X0, R, s); g.clear('over'); if (on) { let x = p[0]; while (x > PI) x -= 2 * PI; while (x < -PI) x += 2 * PI; g.dot(x, p[1], { c: 'c2', r: 6.5, layer: 'over' }); }
        if (st.bead) { st.bead.at(onHorn(p[0], p[1], 0.03)); st.bead.visible = !!on; }
      };
      st.anim?.stop(); st.bar.replaceChildren();
      const DUR = 1.2 + 1.5 * sMax;
      st.anim = L.animator(st.bar, (dt, t) => { const u = Math.min(1, t / DUR); place(sMax * (2 * u - 1), t > 0 && u < 1); return u < 1; }, { autoplay: false, once: true, duration: DUR, initialT: 0, playLabel: T('Send a point along the geodesic', '測地線に沿って点を走らせる') });
      L.view3d(ctx, v, {
        host: st.v3, aspect: 1.02, maxH: 520, camera: [1.7, -4.7, 2.75], target: [0, 0, 1.0], fov: 32,
        init(S) {
          st.flat = false;
          S.backdrop();                                        // opaque paper behind the scene: a moving shadow leaves no trail
          L.setText(st.cap1, T(tx`The pseudosphere: a horn of curvature \(-1\) at every point, standing on its rim. It narrows upward without end; the model is cut at \(y=${YTOP}\). The strip of the half-plane wraps around it without stretching. Drag the purple ring.`, tx`擬球面。どの点でも曲率が \(-1\) のホルンで、縁を下にして立っています。上へは細くなりながら限りなく続き、模型は \(y=${YTOP}\) で切ってあります。半平面の帯は伸び縮みなしにこの面へ巻きつきます。紫の輪をドラッグできます。`));
          const mat = { rough: 0.4, coat: 0.5, nv: 128, v: [0, 2 * PI], u: [0, 1] }, lo = paleOf(S, 'c1', S.dark ? 0.35 : 0.5), hi = paleOf(S, 'hl', S.dark ? 0.05 : 0.08);
          st.part = (a, b) => (u, w) => onHorn(w, Math.exp(a + (b - a) * u));
          st.low = S.surface(st.part(0, Math.max(1e-3, Math.log(h))), { ...mat, nu: 48, c: lo });
          st.high = S.surface(st.part(Math.log(h), Math.log(YTOP)), { ...mat, nu: 64, c: hi });
          // a rolled lip at the rim, and the ruling: horocycles 0.25 apart and sixteen geodesics up the horn
          S.tube(L.seq(128, (i) => [1.004 * Math.cos(2 * PI * i / 128), 1.004 * Math.sin(2 * PI * i / 128), 0.012]), { c: lo, r: 0.012, closed: true }); S._floorZ = -0.002;
          const segs = [], run = (f, n) => { let p = null; for (let i = 0; i <= n; i++) { const q = f(i / n); if (p) segs.push([p, q]); p = q; } };
          for (let k = 1; k * 0.25 < Math.log(YTOP); k++) run((t) => onHorn(2 * PI * t, Math.exp(k * 0.25), 0.0025), 96);
          for (let k = 0; k < 16; k++) run((t) => onHorn(2 * PI * k / 16, Math.exp(Math.log(YTOP) * t), 0.0025), 40);
          S.lines(segs, { c: 'ink', opacity: S.dark ? 0.3 : 0.26, w: 1.1 });
          st.ring = S.tube([], { c: 'c4', r: 0.017, closed: true });
          st.geo = S.tube([], { c: 'c2', r: 0.013 });
          st.bead = S.sphere([0, 0, 0], 0.032, { c: 'c2' }); st.bead.visible = false;
          st.lenL = S.label('', [0, 0, 0], { small: true, c: 'c4' }); st.areaL = S.label('', [0, 0, 0], { small: true, c: 'hl' });
          st.TH0 = -0.85;
          st.hd = S.handle([1, 0, 0], {
            c: 'c4', r: 0.042, facing: true,
            onDrag: (p) => { let a = 1, b = 5; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (tractrix(m)[1] < p.z) a = m; else b = m; } const y = Math.round(L.clamp((a + b) / 2, 1, 5) * 50) / 50; ctx.set('h', y); return onHorn(st.TH0, y, 0.017); },
          });
        },
        update() {
          st.low.update(st.part(0, Math.max(1e-3, Math.log(h)))); st.high.update(st.part(Math.log(h), Math.log(YTOP)));
          st.ring.update(L.seq(128, (i) => onHorn(2 * PI * i / 128, h, 0.017)));
          st.geo.update(L.seq(241, (i) => { const p = geoH(X0, R, sMax * (i / 120 - 1)); return onHorn(p[0], p[1], 0.013); }));
          const a = onHorn(st.TH0, h, 0.017), num = tn(2 * PI / h, 3); st.hd.at(a);
          st.lenL.set([a[0] + 0.5, a[1] - 0.12, a[2] + 0.26], T(tx`length \(${num}\)`, tx`長さ \(${num}\)`)); st.lenL.point(a);
          const b = onHorn(st.TH0, Math.min(YTOP * 0.8, h * 1.6), 0); st.areaL.set([b[0] + 0.42, b[1] - 0.1, b[2] + 0.3], T(tx`area \(${num}\)`, tx`面積 \(${num}\)`)); st.areaL.point(b);
          place(0, false);
        },
        fallback() {
          st.flat = true;
          L.setText(st.cap1, T(tx`The profile of the pseudosphere, a tractrix: at height \(y\) of the strip the horn has radius \(1/y\), so the circle there has length \(2\pi/y\).`, tx`擬球面の断面（トラクトリックス）。帯の高さ \(y\) でのホルンの半径は \(1/y\) なので、そこの円の長さは \(2\pi/y\) です。`));
          st.v3.replaceChildren();
          const e = L.fig(st.v3, { x: [-1.25, 1.25], y: [-0.08, 2.05], equal: true, axes: false, grid: false, maxH: 420 });
          const side = (a, b, sg) => L.seq(81, (i) => { const [r, z] = tractrix(Math.exp(a + (b - a) * i / 80)); return [sg * r, z]; }), lh = Math.log(h), lt = Math.log(YTOP);
          e.poly([...side(0, lh, 1), ...side(0, lh, -1).reverse()], { c: 'c1', fo: 0.2, w: 0 }); e.poly([...side(lh, lt, 1), ...side(lh, lt, -1).reverse()], { c: 'hl', fo: 0.4, w: 0 });
          [1, -1].forEach((sg) => e.line(side(0, lt, sg), { c: 'ink', w: 2 })); e.seg([-1, 0], [1, 0], { c: 'ink', w: 2 });
          const [r, z] = tractrix(h); e.seg([-r, z], [r, z], { c: 'c4', w: 3 }); e.text(r, z, tx`\(r=1/h=${tn(1 / h, 3)}\)`, { dx: 10, dy: 4, anchor: 'start', small: true, c: 'c4' });
          place(0, false);
        },
      });
    },
  };
  Object.assign(window.LabModels['hyperbolic-geometry'], { mob, flowM, distH, cayley, uncayley, flagAt, lineOnSheet, minkowski, klein, poincare, tractrix, onHorn, geoH, lift });
})();
