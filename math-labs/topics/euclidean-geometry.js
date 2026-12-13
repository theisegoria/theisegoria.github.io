'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const DEG = Math.PI / 180;

  /* ---------------- models (no DOM) ----------------
   * 1. Triangle centers from coordinates: centroid G, circumcenter O (perpendicular bisectors), orthocenter
   *    H = A + B + C - 2O (Sylvester's relation, with O as origin H = A + B + C), incenter and excenters as
   *    side-weighted averages, R = abc/4K, r = K/s, r_a = K/(s - a). The nine-point center N is the midpoint of OH
   *    and the nine-point circle has radius R/2. Feuerbach: |NI| = R/2 - r and |N I_a| = R/2 + r_a, so the tangency
   *    points lie on the rays from N through I and through each excenter, at distance R/2.
   * 2. Inversion in the circle of center c and radius k: P -> c + k^2 (P - c)/|P - c|^2. Exact images of circles and
   *    lines (a circle through c goes to a line and back). The angle between two curves at a crossing is the angle
   *    between their normals; it is computed on both sides independently, so its preservation is a test, not an
   *    assumption. Steiner chains: n circles in the annulus a < |z| < 1 with sin(pi/n) = (1 - a)/(1 + a), inverted
   *    in a circle centered at (e a, 0) inside the inner circle, then scaled so the outer image is the unit circle.
   * 3. Plane isometries as x -> Ax + b with A orthogonal. The reflection in the line x . n = d is
   *    x -> x - 2(x . n - d) n. Compositions are classified by det A and the fixed-point equation.
   */
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const mul = (a, s) => [a[0] * s, a[1] * s];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
  const crs = (a, b) => a[0] * b[1] - a[1] * b[0];
  const len = (a) => Math.hypot(a[0], a[1]);
  const dist = (a, b) => len(sub(a, b));
  const unit = (a) => { const l = len(a); return l ? [a[0] / l, a[1] / l] : [0, 0]; };
  const foot = (P, X, Y) => { const d = sub(Y, X), t = dot(sub(P, X), d) / dot(d, d); return add(X, mul(d, t)); };
  const wavg = (P, w) => { const s = w[0] + w[1] + w[2]; return [(w[0] * P[0][0] + w[1] * P[1][0] + w[2] * P[2][0]) / s, (w[0] * P[0][1] + w[1] * P[1][1] + w[2] * P[2][1]) / s]; };

  function centers(A, B, C) {
    const a = dist(B, C), b = dist(C, A), c = dist(A, B), s = (a + b + c) / 2;
    const K = Math.abs(crs(sub(B, A), sub(C, A))) / 2;
    if (!(K > 1e-6 * Math.max(1, a * a + b * b + c * c))) return null;
    const Dd = 2 * (A[0] * (B[1] - C[1]) + B[0] * (C[1] - A[1]) + C[0] * (A[1] - B[1]));
    const A2 = dot(A, A), B2 = dot(B, B), C2 = dot(C, C);
    const O = [(A2 * (B[1] - C[1]) + B2 * (C[1] - A[1]) + C2 * (A[1] - B[1])) / Dd, (A2 * (C[0] - B[0]) + B2 * (A[0] - C[0]) + C2 * (B[0] - A[0])) / Dd];
    const V = [A, B, C], G = wavg(V, [1, 1, 1]), H = sub(add(add(A, B), C), mul(O, 2));
    const I = wavg(V, [a, b, c]);
    const ex = [wavg(V, [-a, b, c]), wavg(V, [a, -b, c]), wavg(V, [a, b, -c])];
    const exr = [K / (s - a), K / (s - b), K / (s - c)];
    const R = (a * b * c) / (4 * K), r = K / s, N = mul(add(O, H), 0.5);
    const mids = [mul(add(B, C), 0.5), mul(add(C, A), 0.5), mul(add(A, B), 0.5)];
    const feet = [foot(A, B, C), foot(B, C, A), foot(C, A, B)];
    const eul = V.map((P) => mul(add(P, H), 0.5));
    const cosA = (b * b + c * c - a * a) / (2 * b * c), cosB = (c * c + a * a - b * b) / (2 * c * a), cosC = (a * a + b * b - c * c) / (2 * a * b);
    const ang = [cosA, cosB, cosC].map((x) => Math.acos(clamp(x, -1, 1)));
    const NI = dist(N, I);
    const feuer = NI > 1e-9 ? add(N, mul(unit(sub(I, N)), R / 2)) : null;
    const feuerEx = ex.map((E) => add(N, mul(unit(sub(E, N)), R / 2)));
    return { A, B, C, V, a, b, c, s, K, O, G, H, I, N, R, r, ex, exr, mids, feet, eul, ang, NI, feuer, feuerEx, OH: dist(O, H), OI: dist(O, I) };
  }

  /* inversion: circles {kind:'circle', c, r} and lines {kind:'line', n, d} meaning x . n = d with |n| = 1 */
  const invPt = (P, c, k) => { const d = sub(P, c), q = dot(d, d); return add(c, mul(d, (k * k) / q)); };
  function invCircle(p, rho, c, k) {
    const d = sub(p, c), q = dot(d, d) - rho * rho;
    if (Math.abs(q) < 1e-9 * Math.max(1, rho * rho)) { const u = unit(d); return { kind: 'line', n: u, d: dot(c, u) + (k * k) / (2 * rho) }; }
    return { kind: 'circle', c: add(c, mul(d, (k * k) / q)), r: (k * k * rho) / Math.abs(q) };
  }
  function invLine(n, d0, c, k) {
    const d = d0 - dot(c, n);
    if (Math.abs(d) < 1e-9) return { kind: 'line', n, d: d0 };
    return { kind: 'circle', c: add(c, mul(n, (k * k) / (2 * d))), r: (k * k) / (2 * Math.abs(d)) };
  }
  const invObj = (o, c, k) => (o.kind === 'circle' ? invCircle(o.c, o.r, c, k) : invLine(o.n, o.d, c, k));
  function meet(o1, o2) {
    // intersection points of two curves (circle or line)
    if (o1.kind === 'line' && o2.kind === 'circle') return meet(o2, o1);
    if (o1.kind === 'circle' && o2.kind === 'line') {
      const del = dot(o1.c, o2.n) - o2.d, h2 = o1.r * o1.r - del * del;
      if (h2 < 0) return [];
      const base = sub(o1.c, mul(o2.n, del)), t = [-o2.n[1], o2.n[0]], h = Math.sqrt(h2);
      return h < 1e-12 ? [base] : [add(base, mul(t, h)), sub(base, mul(t, h))];
    }
    if (o1.kind === 'circle') {
      const dv = sub(o2.c, o1.c), dd = len(dv);
      if (dd < 1e-12 || dd > o1.r + o2.r || dd < Math.abs(o1.r - o2.r)) return [];
      const x = (dd * dd + o1.r * o1.r - o2.r * o2.r) / (2 * dd), h = Math.sqrt(Math.max(0, o1.r * o1.r - x * x)), u = mul(dv, 1 / dd), t = [-u[1], u[0]];
      const base = add(o1.c, mul(u, x));
      return [add(base, mul(t, h)), sub(base, mul(t, h))];
    }
    const det = crs(o1.n, o2.n);
    if (Math.abs(det) < 1e-12) return [];
    return [[(o1.d * o2.n[1] - o2.d * o1.n[1]) / det, (o1.n[0] * o2.d - o2.n[0] * o1.d) / det]];
  }
  const normalAt = (o, X) => (o.kind === 'circle' ? unit(sub(X, o.c)) : o.n);
  const crossAngle = (o1, o2, X) => Math.acos(clamp(Math.abs(dot(normalAt(o1, X), normalAt(o2, X))), 0, 1));
  const onCurve = (o, X) => (o.kind === 'circle' ? Math.abs(dist(X, o.c) - o.r) : Math.abs(dot(X, o.n) - o.d));

  function steiner(n, e, th) {
    const s = Math.sin(Math.PI / n), a = (1 - s) / (1 + s), m = (1 + a) / 2, rho = (1 - a) / 2, c = [e * a, 0], k = 1;
    const big = invCircle([0, 0], a, c, k), small = invCircle([0, 0], 1, c, k);
    const Cb = big.c, Rb = big.r, Tn = (z) => mul(sub(z, Cb), 1 / Rb), Ti = (q) => add(mul(q, Rb), Cb);
    const chainAt = (t) => L_seq(n, (j) => {
      const phi = t + (2 * Math.PI * j) / n, im = invCircle([m * Math.cos(phi), m * Math.sin(phi)], rho, c, k);
      return { c: Tn(im.c), r: im.r / Rb, ring: { c: [m * Math.cos(phi), m * Math.sin(phi)], r: rho } };
    });
    const tr = invCircle([0, 0], m, c, k);
    const inner = { c: Tn(small.c), r: small.r / Rb };
    return {
      n, a, m, rho, c, chain: chainAt(th), chainAt, outer: { c: [0, 0], r: 1 }, inner, track: { c: Tn(tr.c), r: tr.r / Rb },
      handle: (t) => Tn(invPt([m * Math.cos(t), m * Math.sin(t)], c, k)),
      angleOf: (q) => { const w = invPt(Ti(q), c, k); return Math.atan2(w[1], w[0]); },
      steinerLHS: (1 - inner.r) ** 2 - dot(inner.c, inner.c), steinerRHS: 4 * inner.r * Math.tan(Math.PI / n) ** 2,
    };
  }
  const L_seq = (n, f) => Array.from({ length: n }, (_, i) => f(i));

  /* isometries x -> A x + b */
  const reflection = (aDeg, d) => { const n = [Math.cos(aDeg * DEG), Math.sin(aDeg * DEG)]; return { A: [[1 - 2 * n[0] * n[0], -2 * n[0] * n[1]], [-2 * n[0] * n[1], 1 - 2 * n[1] * n[1]]], b: [2 * d * n[0], 2 * d * n[1]], n, d }; };
  const applyIso = (F, x) => [F.A[0][0] * x[0] + F.A[0][1] * x[1] + F.b[0], F.A[1][0] * x[0] + F.A[1][1] * x[1] + F.b[1]];
  const composeIso = (G, F) => ({ // G after F
    A: [[G.A[0][0] * F.A[0][0] + G.A[0][1] * F.A[1][0], G.A[0][0] * F.A[0][1] + G.A[0][1] * F.A[1][1]], [G.A[1][0] * F.A[0][0] + G.A[1][1] * F.A[1][0], G.A[1][0] * F.A[0][1] + G.A[1][1] * F.A[1][1]]],
    b: add(applyIso({ A: G.A, b: [0, 0] }, F.b), G.b),
  });
  const ID = { A: [[1, 0], [0, 1]], b: [0, 0] };
  function classify(F, eps = 1e-7) {
    const det = F.A[0][0] * F.A[1][1] - F.A[0][1] * F.A[1][0];
    if (det > 0) {
      const theta = Math.atan2(F.A[1][0], F.A[0][0]);
      if (Math.abs(theta) < eps) return len(F.b) < eps ? { type: 'identity', det, theta: 0 } : { type: 'translation', det, theta: 0, vec: F.b.slice() };
      const m00 = 1 - F.A[0][0], m01 = -F.A[0][1], m10 = -F.A[1][0], m11 = 1 - F.A[1][1], dm = m00 * m11 - m01 * m10;
      const center = [(m11 * F.b[0] - m01 * F.b[1]) / dm, (-m10 * F.b[0] + m00 * F.b[1]) / dm];
      return { type: 'rotation', det, theta, center };
    }
    const al = Math.atan2(F.A[1][0], F.A[0][0]) / 2, u = [Math.cos(al), Math.sin(al)], n = [-u[1], u[0]];
    const g = dot(F.b, u), axis = { n, d: dot(F.b, n) / 2, u };
    return Math.abs(g) < eps ? { type: 'reflection', det, axis, glide: 0 } : { type: 'glide', det, axis, glide: g, vec: mul(u, g) };
  }
  function composeMirrors(lines) {
    let F = ID; const steps = [];
    for (const [a, d] of lines) { F = composeIso(reflection(a, d), F); steps.push(F); }
    return { F, steps, kind: classify(F) };
  }

  const M = { centers, invPt, invCircle, invLine, invObj, meet, crossAngle, onCurve, steiner, reflection, applyIso, composeIso, classify, composeMirrors, ID };
  (window.LabModels = window.LabModels || {})['euclidean-geometry'] = M;

  /* ---------------- shared drawing helpers ---------------- */
  const nf = (x, d = 2) => {
    if (!Number.isFinite(x)) return '\\infty';
    let s = x.toFixed(d);
    if (s.includes('.')) s = s.replace(/0+$/, '').replace(/\.$/, '');
    return s === '-0' ? '0' : s;
  };
  const ptx = (P, d = 2) => `(${nf(P[0], d)},\\,${nf(P[1], d)})`;
  const inBox = (P, f, m = 0.12) => P[0] > f.x[0] + m && P[0] < f.x[1] - m && P[1] > f.y[0] + m && P[1] < f.y[1] - m;
  const fullLine = (f, P, dir, o) => { const u = unit(dir); f.line([add(P, mul(u, -60)), add(P, mul(u, 60))], o); };
  const drawCurve = (f, o, sty) => {
    if (o.kind === 'circle') f.circle(o.c[0], o.c[1], o.r, sty);
    else fullLine(f, mul(o.n, o.d), [-o.n[1], o.n[0]], sty);
  };
  const lineEq = (nv, d) => {
    const term = (c, v) => { const s = nf(c, 3); return s === '0' ? '' : s === '1' ? v : s === '-1' ? '-' + v : s + v; };
    const lhs = [term(nv[0], 'x'), term(nv[1], 'y')].filter(Boolean).join('+').replace(/\+-/g, '-');
    return `${lhs || '0'}=${nf(d, 3)}`;
  };
  const lbl = (f, P, s, o = {}) => { if (inBox(P, f, 0.05)) f.text(P[0], P[1], s, Object.assign({ dx: 9, dy: -7, anchor: 'start', layer: 'over' }, o)); };

  /* ================= 1. triangle centers ================= */
  const VKEYS = [['ax', 'ay'], ['bx', 'by'], ['cx', 'cy']], VN = ['A', 'B', 'C'];
  const altSeg = (V, Ft, H) => {
    const d = sub(Ft, V), tH = dot(sub(H, V), d) / dot(d, d), lo = Math.min(0, tH), hi = Math.max(1, tH);
    return [add(V, mul(d, lo)), add(V, mul(d, hi))];
  };
  D['eg-triangle-centers'] = {
    render(ctx, v) {
      const mode = clamp(Math.round(v.mode), 0, 2);
      const A = [v.ax, v.ay], B = [v.bx, v.by], C = [v.cx, v.cy], V = [A, B, C];
      const Z = centers(A, B, C);
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1);
      L.setText(cap1, [
        T(tx`The medians (blue, dashed) meet at the centroid \(G\), the altitudes (teal) at the orthocenter \(H\), and the perpendicular bisectors at the center \(O\) of the violet circumcircle. The gold line through \(O\), \(G\) and \(H\) is the Euler line. Drag \(A\), \(B\), \(C\).`, tx`中線（青の破線）は重心 \(G\) で、垂線（ティール）は垂心 \(H\) で、垂直二等分線は外心 \(O\)（紫の円の中心）で交わります。\(O\)、\(G\)、\(H\) を通る金色の直線がオイラー線です。\(A\)、\(B\)、\(C\) をドラッグしてください。`),
        T(tx`The orange circle passes through nine points: the midpoints of the sides (blue), the feet of the altitudes (teal) and the midpoints of \(AH\), \(BH\), \(CH\) (violet rings). Its center \(N\) is the midpoint of \(OH\) and its radius is \(R/2\).`, tx`オレンジの円は 9 個の点を通ります。辺の中点（青）、垂線の足（ティール）、\(AH\)、\(BH\)、\(CH\) の中点（紫の輪）です。中心 \(N\) は \(OH\) の中点で、半径は \(R/2\) です。`),
        T(tx`The incircle (teal) and the three excircles (blue) each touch the nine-point circle (orange). The gold points are where they touch: Feuerbach's theorem.`, tx`内接円（ティール）と三つの傍接円（青）は、どれも九点円（オレンジ）に接します。金色の点が接点です。これがフォイエルバッハの定理です。`),
      ][mode]);
      const f = L.fig(L.h('div', '', c1), { x: [-5.2, 5.2], y: [-4.5, 4.3], equal: true, axes: false, maxH: 520 });
      f.poly(V, { c: 'ink', w: 2, fill: 'c1', fo: 0.06, layer: 'main' });
      if (Z) {
        const { O, G, H, I, N, R, r } = Z;
        const hasLine = Z.OH > 1e-6;
        if (mode === 0) {
          f.circle(O[0], O[1], R, { c: 'c4', w: 1.5, op: 0.85, layer: 'under' });
          V.forEach((P, i) => {
            f.seg(P, Z.mids[i], { c: 'c1', w: 1.2, dash: '5 4', layer: 'under' });
            const [p0, p1] = altSeg(P, Z.feet[i], H); f.seg(p0, p1, { c: 'c3', w: 1.2, layer: 'under' });
          });
          if (hasLine) fullLine(f, O, sub(H, O), { c: 'hl', w: 2.8, layer: 'under' });
          [[O, 'c4', 'O'], [G, 'c1', 'G'], [H, 'c3', 'H']].forEach(([P, c, s]) => { if (inBox(P, f, 0)) { f.dot(P[0], P[1], { c, r: 5, layer: 'main' }); lbl(f, P, tx`\(${s}\)`); } });
        } else if (mode === 1) {
          f.circle(O[0], O[1], R, { c: 'c4', w: 1.2, op: 0.5, dash: '4 4', layer: 'under' });
          f.circle(N[0], N[1], R / 2, { c: 'c2', w: 2.6, layer: 'under' });
          if (hasLine) fullLine(f, O, sub(H, O), { c: 'hl', w: 1.8, op: 0.8, layer: 'under' });
          V.forEach((P, i) => {
            const [p0, p1] = altSeg(P, Z.feet[i], H); f.seg(p0, p1, { c: 'c3', w: 1, op: 0.7, layer: 'under' });
            f.dot(Z.mids[i][0], Z.mids[i][1], { c: 'c1', r: 4.5, layer: 'main' });
            f.dot(Z.feet[i][0], Z.feet[i][1], { c: 'c3', r: 4.5, layer: 'main' });
            f.dot(Z.eul[i][0], Z.eul[i][1], { c: 'c4', r: 4.5, hollow: true, layer: 'main' });
          });
          [[O, 'c4', 'O'], [N, 'c2', 'N'], [H, 'c3', 'H']].forEach(([P, c, s]) => { if (inBox(P, f, 0)) { f.dot(P[0], P[1], { c, r: 5, layer: 'main' }); lbl(f, P, tx`\(${s}\)`); } });
        } else {
          [[A, B], [B, C], [C, A]].forEach(([P, Q]) => fullLine(f, P, sub(Q, P), { c: 'muted', w: 0.9, op: 0.55, layer: 'under' }));
          Z.ex.forEach((E, i) => { f.circle(E[0], E[1], Z.exr[i], { c: 'c1', w: 1.4, op: 0.8, layer: 'under' }); if (inBox(E, f, 0)) f.dot(E[0], E[1], { c: 'c1', r: 3.5, layer: 'main' }); });
          f.circle(I[0], I[1], r, { c: 'c3', w: 2.2, layer: 'under' });
          f.circle(N[0], N[1], R / 2, { c: 'c2', w: 2.6, layer: 'under' });
          [Z.feuer, ...Z.feuerEx].forEach((P) => { if (P && inBox(P, f, 0)) f.dot(P[0], P[1], { c: 'hl', r: 5.5, layer: 'main' }); });
          [[I, 'c3', 'I'], [N, 'c2', 'N']].forEach(([P, c, s]) => { if (inBox(P, f, 0)) { f.dot(P[0], P[1], { c, r: 4.5, layer: 'main' }); lbl(f, P, tx`\(${s}\)`); } });
        }
      }
      const Gc = Z ? Z.G : wavg(V, [1, 1, 1]);
      V.forEach((P, i) => {
        const out = len(sub(P, Gc)) > 1e-9 ? unit(sub(P, Gc)) : [0, 1], q = add(P, mul(out, 0.42));
        if (inBox(q, f, 0)) f.text(q[0], q[1], tx`\(${VN[i]}\)`, { dy: 6, layer: 'over' });
        f.handle(P[0], P[1], { c: 'ink', r: 7, label: T(`vertex ${VN[i]}`, `頂点 ${VN[i]}`), bounds: [-4, 4, -4, 4], onDrag: (x, y) => { ctx.set(VKEYS[i][0], x, true); ctx.set(VKEYS[i][1], y, true); ctx.redraw(); } });
      });

      const cap2 = L.h('p', 'lab-cap', c2);
      const equi = !Z || Z.OH < 1e-3 * Z.R, hh = equi ? 1.55 : clamp((Z.R / Z.OH) * 1.1, 1.3, 4), ww = hh * 1.3;
      const g = L.fig(L.h('div', '', c2), { x: [0.5 - ww, 0.5 + ww], y: [-hh, hh], equal: true, axes: false, maxH: 380 });
      if (Z && !equi) {
        const { O, H, R, r } = Z, u = unit(sub(H, O)), s = Z.OH;
        const fr = (P) => { const w = sub(P, O); return [dot(w, u) / s, crs(u, w) / s]; };
        L.setText(cap2, T(tx`The same triangle in coordinates fixed to its Euler line, with \(O\) at 0 and \(H\) at 1 (scale \(|OH|=${nf(s)}\)). Whatever the triangle, \(G\) stays at \(\tfrac13\) and \(N\) at \(\tfrac12\): only the vertices${mode === 2 ? ' and the incircle' : ''} move.`, tx`同じ三角形を、オイラー線に固定した座標で描いています。\(O\) が 0、\(H\) が 1 の位置です（縮尺 \(|OH|=${nf(s)}\)）。三角形をどう変えても \(G\) は \(\tfrac13\)、\(N\) は \(\tfrac12\) から動かず、動くのは頂点${mode === 2 ? 'と内接円' : ''}だけです。`));
        g.line([[0.5 - ww, 0], [0.5 + ww, 0]], { c: 'hl', w: 2.6, layer: 'under' });
        g.circle(0, 0, R / s, { c: 'c4', w: 1.4, op: 0.8, layer: 'under' });
        g.circle(0.5, 0, R / (2 * s), { c: 'c2', w: mode ? 2.2 : 1.4, op: mode ? 1 : 0.7, layer: 'under' });
        if (mode === 2) { const Ip = fr(Z.I); g.circle(Ip[0], Ip[1], r / s, { c: 'c3', w: 1.8, layer: 'under' }); }
        g.poly(V.map(fr), { c: 'ink', w: 1.3, fill: 'c1', fo: 0.05, layer: 'main' });
        V.forEach((P, i) => { const q = fr(P); if (inBox(q, g, 0)) { g.dot(q[0], q[1], { c: 'ink', r: 3.5, layer: 'main' }); lbl(g, q, tx`\(${VN[i]}\)`, { small: true }); } });
        if (mode === 2) { const Ip = fr(Z.I); if (inBox(Ip, g, 0)) { g.dot(Ip[0], Ip[1], { c: 'c3', r: 4, layer: 'main' }); lbl(g, Ip, tx`\(I\)`, { small: true, dy: 16 }); } }
        [[0, 'O', 'c4', '0', 0], [1 / 3, 'G', 'c1', tx`\tfrac13`, -5], [0.5, 'N', 'c2', tx`\tfrac12`, 5], [1, 'H', 'c3', '1', 0]].forEach(([x, s0, c, fx, ddx]) => {
          g.dot(x, 0, { c, r: 5.5, layer: 'main' });
          g.text(x, 0, tx`\(${s0}\)`, { dy: -12, dx: ddx, layer: 'over' });
          g.text(x, 0, tx`\(${fx}\)`, { dy: 24, dx: ddx, small: true, layer: 'over' });
        });
      } else {
        L.setText(cap2, Z ? T(tx`For an equilateral triangle \(O=G=H=I=N\): there is no Euler line to draw.`, tx`正三角形では \(O=G=H=I=N\) となり、描くべきオイラー線がありません。`) : T('The three vertices lie on one line, so there is no triangle and none of its centers.', '3 頂点が一直線上にあるので三角形ができず、その中心もありません。'));
        g.text(0.5, 0, Z ? T('all centers coincide', 'すべての中心が一致') : T('degenerate triangle', '退化した三角形'), { layer: 'over' });
      }
      L.legend(L.h('div', '', ctx.host), [
        [{ c: 'c1', kind: 'dot', label: T(tx`centroid \(G\), medians`, tx`重心 \(G\) と中線`) }, { c: 'c3', kind: 'dot', label: T(tx`orthocenter \(H\), altitudes`, tx`垂心 \(H\) と垂線`) }, { c: 'c4', label: T(tx`circumcircle, center \(O\)`, tx`外接円と外心 \(O\)`) }, { c: 'hl', label: T('Euler line', 'オイラー線') }],
        [{ c: 'c2', label: T(tx`nine-point circle, center \(N\)`, tx`九点円と中心 \(N\)`) }, { c: 'c1', kind: 'dot', label: T('midpoints of the sides', '辺の中点') }, { c: 'c3', kind: 'dot', label: T('feet of the altitudes', '垂線の足') }, { c: 'c4', kind: 'dot', label: T(tx`midpoints of \(AH,BH,CH\)`, tx`\(AH,BH,CH\) の中点`) }],
        [{ c: 'c3', label: T(tx`incircle, center \(I\)`, tx`内接円と内心 \(I\)`) }, { c: 'c1', label: T('excircles', '傍接円') }, { c: 'c2', label: T(tx`nine-point circle`, tx`九点円`) }, { c: 'hl', kind: 'dot', label: T('Feuerbach points of tangency', 'フォイエルバッハの接点') }],
      ][mode]);
      if (!Z) { ctx.readout([{ k: T('area', '面積'), v: '0', tone: 'warn' }], T('The three vertices are collinear, so there is no triangle and no circumcircle.', '3 頂点が一直線上にあるので三角形ができず、外接円もありません。')); return; }
      const angD = Z.ang.map((x) => x / DEG), big = Math.max(...angD);
      const kind = Math.abs(big - 90) < 0.05 ? T('right', '直角') : big > 90 ? T('obtuse', '鈍角') : T('acute', '鋭角');
      const nine = [...Z.mids, ...Z.feet, ...Z.eul].filter((P) => Math.abs(dist(P, Z.N) - Z.R / 2) < 1e-9 * Math.max(1, Z.R)).length;
      const items = [
        { k: tx`\(\alpha,\beta,\gamma\)`, v: tx`\(${angD.map((x) => nf(x, 1) + '^\\circ').join(',\\ ')}\)` + T(` (${kind})`, `（${kind}三角形）`) },
        { k: tx`\(R,\ r\)`, v: tx`\(${nf(Z.R, 3)},\ ${nf(Z.r, 3)}\)` },
      ];
      if (mode === 0) items.push(
        { k: tx`\(|OG|:|GH|\)`, v: tx`\(${nf(dist(Z.O, Z.G), 3)}:${nf(dist(Z.G, Z.H), 3)}=1:${nf(dist(Z.G, Z.H) / Math.max(1e-12, dist(Z.O, Z.G)), 4)}\)`, tone: 'key' },
        { k: tx`\(H-O\)`, v: tx`\(${ptx(sub(Z.H, Z.O))}=\vec{OA}+\vec{OB}+\vec{OC}\)` },
      );
      if (mode === 1) items.push(
        { k: tx`\(|ON|=|NH|\)`, v: tx`\(${nf(dist(Z.O, Z.N), 3)}=${nf(dist(Z.N, Z.H), 3)}\)` },
        { k: T(tx`points on the circle of radius \(R/2\)`, tx`半径 \(R/2\) の円上の点`), v: T(`${nine} of 9`, `9 個中 ${nine} 個`), tone: nine === 9 ? 'good' : 'warn' },
      );
      if (mode === 2) items.push(
        { k: tx`\(|NI|\)`, v: tx`\(${nf(Z.NI, 4)}\)` + T(tx`, and \(\tfrac R2-r=${nf(Z.R / 2 - Z.r, 4)}\)`, tx`、\(\tfrac R2-r=${nf(Z.R / 2 - Z.r, 4)}\)`), tone: 'key' },
        { k: tx`\(|OI|^2\)`, v: tx`\(${nf(Z.OI ** 2, 4)}\)` + T(tx`, and \(R(R-2r)=${nf(Z.R * (Z.R - 2 * Z.r), 4)}\)`, tx`、\(R(R-2r)=${nf(Z.R * (Z.R - 2 * Z.r), 4)}\)`) },
      );
      ctx.readout(items, [
        big > 90.05
          ? T(tx`The triangle is obtuse, so \(H\) and \(O\) lie outside it, on opposite sides of the obtuse corner; \(G\) stays inside and still divides \(OH\) in the ratio \(1:2\).`, tx`鈍角三角形なので、\(H\) と \(O\) は三角形の外、鈍角の頂点をはさんだ両側にあります。\(G\) は内部にあり、やはり \(OH\) を \(1:2\) に分けます。`)
          : T(tx`\(G\) divides \(OH\) in the ratio \(1:2\) because the homothety with center \(G\) and ratio \(-\tfrac12\) maps each vertex to the midpoint of the opposite side, so it maps altitudes to perpendicular bisectors and \(H\) to \(O\).`, tx`\(G\) を中心とする比 \(-\tfrac12\) の相似拡大は各頂点を対辺の中点へ送るので、垂線を垂直二等分線へ、\(H\) を \(O\) へ送ります。だから \(G\) は \(OH\) を \(1:2\) に分けます。`),
        T(tx`The nine-point circle is the image of the circumcircle under the homothety with center \(H\) and ratio \(\tfrac12\), which explains its radius \(R/2\) and its center at the midpoint of \(OH\).`, tx`九点円は、\(H\) を中心とする比 \(\tfrac12\) の相似拡大による外接円の像です。だから半径は \(R/2\) で、中心は \(OH\) の中点です。`),
        T(tx`Euler's formula \(|OI|^2=R(R-2r)\) shows \(R\ge2r\), with equality only for the equilateral triangle. The gap \(\tfrac R2-r\) is exactly the distance \(|NI|\), so the two circles touch.`, tx`オイラーの公式 \(|OI|^2=R(R-2r)\) から \(R\ge2r\) がわかり、等号は正三角形のときだけです。差 \(\tfrac R2-r\) はちょうど距離 \(|NI|\) に等しいので、二つの円は接します。`),
      ][mode]);
    },
  };

  /* line handles: a translate handle at the foot of an anchor point, and a turn handle 1.5 further along the line */
  function lineHandles(f, ctx, keys, aDeg, d, anchor, col, label, bounds) {
    const n = [Math.cos(aDeg * DEG), Math.sin(aDeg * DEG)], t = [-n[1], n[0]];
    const P = add(anchor, mul(n, d - dot(anchor, n))), sgn = len(add(P, mul(t, 1.5))) <= len(sub(P, mul(t, 1.5))) ? 1 : -1, Q = add(P, mul(t, 1.5 * sgn));
    const [x0, x1, y0, y1] = bounds;
    const Qc = [clamp(Q[0], x0, x1), clamp(Q[1], y0, y1)];
    f.handle(P[0], P[1], { c: col, r: 7, label: T(`move ${label}`, `${label}を平行に動かす`), bounds, onDrag: (x, y) => { ctx.set(keys[1], dot([x, y], n)); } });
    f.handle(Qc[0], Qc[1], { c: col, r: 5, label: T(`turn ${label}`, `${label}を回す`), bounds, onDrag: (x, y) => {
      const u = sub([x, y], P); if (len(u) < 0.2) return;
      // the normal n = (u_y, -u_x) makes the line direction t = (-n_y, n_x) point along u, towards the cursor
      let a = Math.round(Math.atan2(-u[0], u[1]) / DEG); a = (((a + (sgn < 0 ? 180 : 0)) % 360) + 360) % 360;
      const nn = [Math.cos(a * DEG), Math.sin(a * DEG)];
      ctx.set(keys[0], a, true); ctx.set(keys[1], dot(P, nn), true); ctx.redraw();
    } });
    return { P, Q: Qc, n, t };
  }

  /* ================= 2. inversion ================= */
  D['eg-inversion'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const k = v.k, Cobj = { kind: 'circle', c: [v.ox, v.oy], r: v.rr }, phi = v.phi, Lobj = { kind: 'line', n: [Math.cos(phi * DEG), Math.sin(phi * DEG)], d: v.d };
      const O = [0, 0], Ci = invObj(Cobj, O, k), Li = invObj(Lobj, O, k);
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Inversion in the dashed circle of radius \(k\) about \(O\). Solid curves are the objects, dashed curves of the same color their images; the gold point \(X\) where they cross goes to the ring \(X'\) on the same ray, with \(|OX|\,|OX'|=k^2\). Drag the circle's center or rim and the line's two handles.`, tx`\(O\) を中心とする半径 \(k\) の破線の円に関する反転です。実線が図形、同じ色の破線がその像です。交点 \(X\)（金色）は同じ半直線上の輪 \(X'\) へ移り、\(|OX|\,|OX'|=k^2\) です。円の中心と周、直線の二つのハンドルをドラッグしてください。`));
      const B = 3.4, f = L.fig(L.h('div', '', c1), { x: [-B, B], y: [-B, B], equal: true, axes: false, maxH: 470 });
      f.circle(0, 0, k, { c: 'muted', fill: 'muted', fo: 0.07, w: 0, layer: 'under' });
      f.circle(0, 0, k, { c: 'ink', w: 1.5, dash: '5 4', layer: 'under' });
      drawCurve(f, Cobj, { c: 'c1', w: 2.4, layer: 'main' });
      drawCurve(f, Ci, { c: 'c1', w: 2.4, dash: '8 5', layer: 'main' });
      drawCurve(f, Lobj, { c: 'c3', w: 2.4, layer: 'main' });
      drawCurve(f, Li, { c: 'c3', w: 2.4, dash: '8 5', layer: 'main' });
      const Xall = meet(Cobj, Lobj), Xs = Xall.filter((X) => len(X) > 1e-6);
      Xs.forEach((X) => {
        const Xp = invPt(X, O, k), far = len(X) > len(Xp) ? X : Xp;
        f.seg(O, mul(far, 1.08), { c: 'muted', w: 1, dash: '2 3', layer: 'under' });
        f.dot(X[0], X[1], { c: 'hl', r: 5.5, layer: 'main' });
        if (inBox(Xp, f, 0)) f.dot(Xp[0], Xp[1], { c: 'hl', r: 5.5, hollow: true, layer: 'main' });
      });
      if (Xs.length) { lbl(f, Xs[0], tx`\(X\)`); lbl(f, invPt(Xs[0], O, k), tx`\(X'\)`); }
      f.dot(0, 0, { c: 'ink', r: 3.5, layer: 'main' }); f.text(0, 0, tx`\(O\)`, { dx: -8, dy: 16, layer: 'over' });
      const bd = [-B + 0.15, B - 0.15, -B + 0.15, B - 0.15];
      f.handle(v.ox, v.oy, { c: 'c1', r: 7, label: T('center of the circle', '円の中心'), bounds: [-3, 3, -3, 3], onDrag: (x, y) => { ctx.set('ox', x, true); ctx.set('oy', y, true); ctx.redraw(); } });
      const rim = add(Cobj.c, mul([Math.cos(-0.7), Math.sin(-0.7)], v.rr));
      f.handle(clamp(rim[0], bd[0], bd[1]), clamp(rim[1], bd[2], bd[3]), { c: 'c1', r: 5, label: T('rim of the circle', '円周'), bounds: bd, onDrag: (x, y) => { ctx.set('rr', dist([x, y], Cobj.c)); } });
      lineHandles(f, ctx, ['phi', 'd'], phi, v.d, [-1.6, -2.2], 'c3', T('the line', '直線'), bd);

      /* Steiner chain */
      const n = clamp(Math.round(v.n), 3, 12), e = v.e, th = v.th * DEG, Sx = steiner(n, e, th);
      L.setText(L.h('p', 'lab-cap', c2), T(tx`A Steiner chain: ${n} circles, each touching its neighbors and both gray circles. Inversion in a circle centered inside the small gray circle turns this picture into ${n} equal circles in a ring between two concentric circles, where turning the ring is obvious. So the chain can start anywhere: drag the gold handle along its dashed track, or roll it all the way round.`, tx`シュタイナーの円鎖です。${n} 個の円がそれぞれ両隣と二つの灰色の円に接しています。小さい灰色の円の内部に中心をもつ円で反転すると、この図は同心円にはさまれた ${n} 個の等しい円の輪になり、そこでは輪を回せることが明らかです。だから鎖はどこから始めてもかまいません。金色のハンドルを破線の軌道に沿ってドラッグするか、一周転がしてみてください。`));
      const g = L.fig(L.h('div', '', c2), { x: [-1.1, 1.1], y: [-1.1, 1.1], equal: true, axes: false, maxH: 400 });
      g.circle(0, 0, 1, { c: 'ink', w: 2, fill: 'muted', fo: 0.06, layer: 'under' });
      g.circle(Sx.inner.c[0], Sx.inner.c[1], Sx.inner.r, { c: 'ink', w: 2, fill: 'muted', fo: 0.12, layer: 'under' });
      g.circle(Sx.track.c[0], Sx.track.c[1], Sx.track.r, { c: 'muted', w: 1, dash: '3 4', layer: 'under' });
      const drawChain = (t) => {
        g.clear('main');
        Sx.chainAt(t).forEach((C, j) => g.circle(C.c[0], C.c[1], C.r, { c: j ? 'c1' : 'hl', w: j ? 1.6 : 2.4, fill: j ? 'c1' : 'hl', fo: j ? 0.2 : 0.35, layer: 'main' }));
      };
      drawChain(th);
      const hp = Sx.handle(th);
      g.handle(hp[0], hp[1], { c: 'hl', r: 7, label: T('first circle of the chain', '鎖の最初の円'), onDrag: (x, y) => { const a = Sx.angleOf([x, y]) / DEG; ctx.set('th', Math.round(((a % 360) + 360) % 360) % 360); } });
      const ah = L.h('div', '', c2);
      st.anim = L.animator(ah, (dt, t, lab) => {
        const dur = 10, u = Math.min(1, t / dur);
        drawChain(th + u * 2 * Math.PI);
        lab.textContent = u < 1 ? T(`turned ${Math.round(u * 360)}° of 360°`, `360° のうち ${Math.round(u * 360)}° 回転`) : T('once round: every position closes up', '一周しました。どの位置でも鎖は閉じています');
        return u < 1;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Roll the chain', '鎖を転がす') });

      L.legend(L.h('div', '', ctx.host), [
        { c: 'ink', dash: true, label: T(tx`circle of inversion, radius \(k\)`, tx`反転の円（半径 \(k\)）`) },
        { c: 'c1', label: T('a circle (solid) and its image (dashed)', '円（実線）とその像（破線）') },
        { c: 'c3', label: T('a line (solid) and its image (dashed)', '直線（実線）とその像（破線）') },
        { c: 'hl', kind: 'dot', label: T(tx`a crossing \(X\) and its image \(X'\)`, tx`交点 \(X\) とその像 \(X'\)`) },
      ]);
      const desc = (o) => (o.kind === 'circle' ? T(tx`circle, center \(${ptx(o.c)}\), radius \(${nf(o.r, 3)}\)`, tx`円、中心 \(${ptx(o.c)}\)、半径 \(${nf(o.r, 3)}\)`) : T(tx`line \(${lineEq(o.n, o.d)}\)`, tx`直線 \(${lineEq(o.n, o.d)}\)`));
      const items = [
        { k: T('image of the circle', '円の像'), v: desc(Ci) },
        { k: T('image of the line', '直線の像'), v: desc(Li) },
      ];
      if (Xs.length) {
        const X = Xs[0], Xp = invPt(X, O, k), a0 = crossAngle(Cobj, Lobj, X) / DEG, a1 = crossAngle(Ci, Li, Xp) / DEG;
        items.push({ k: tx`\(|OX|\,|OX'|\)`, v: tx`\(${nf(len(X), 3)}\times${nf(len(Xp), 3)}=${nf(len(X) * len(Xp), 3)}=k^2\)` });
        items.push({ k: T(tx`angle at \(X\), at \(X'\)`, tx`\(X\) での角、\(X'\) での角`), v: tx`\(${nf(a0, 2)}^\circ,\ ${nf(a1, 2)}^\circ\)`, tone: Math.abs(a0 - a1) < 1e-6 ? 'good' : 'warn' });
      } else items.push({ k: T('angle', '角'), v: Xall.length ? T(tx`they meet only at \(O\), which goes to infinity`, tx`\(O\) でだけ交わり、\(O\) は無限遠へ移ります`) : T('the circle and the line do not cross', '円と直線は交わりません') });
      items.push({ k: T(tx`Steiner: \((R-r)^2-d^2\)`, tx`シュタイナー：\((R-r)^2-d^2\)`), v: tx`\(${nf(Sx.steinerLHS, 5)}\)` + T(tx`, and \(4Rr\tan^2\tfrac{\pi}{${n}}=${nf(Sx.steinerRHS, 5)}\)`, tx`、\(4Rr\tan^2\tfrac{\pi}{${n}}=${nf(Sx.steinerRHS, 5)}\)`), tone: 'key' });
      ctx.readout(items, T(tx`A circle through \(O\) goes to a line and a line through \(O\) to itself, because \(O\) and the point at infinity trade places. Angles survive: both crossings make the same angle, measured separately on each side. In the chain, \(R=1\), \(r=${nf(Sx.inner.r, 3)}\) and \(d=${nf(len(Sx.inner.c), 3)}\) are the radii and center distance of the two gray circles.`, tx`\(O\) と無限遠点が入れ替わるので、\(O\) を通る円は直線へ、\(O\) を通る直線は自分自身へ移ります。角は保たれます。二つの交点での角は、それぞれの側で別々に測っても同じです。円鎖では \(R=1\)、\(r=${nf(Sx.inner.r, 3)}\)、\(d=${nf(len(Sx.inner.c), 3)}\) が二つの灰色の円の半径と中心間距離です。`));
    },
  };

  /* ================= 3. composing reflections ================= */
  const FLAG = [[0, 0], [0, 1.5], [1, 1.5], [1, 1.18], [0.34, 1.18], [0.34, 0.9], [0.78, 0.9], [0.78, 0.6], [0.34, 0.6], [0.34, 0]].map((p) => [p[0] - 3.7, p[1] + 0.35]);
  const ANCH = [[-1.2, 2.4], [1.6, 2.4], [2.6, -2.3]];
  const KIND = {
    identity: ['the identity', '恒等変換'], rotation: ['a rotation', '回転'], translation: ['a translation', '平行移動'], reflection: ['a reflection', '鏡映'], glide: ['a glide reflection', '映進'],
  };
  const flip = (P, a, d, u) => { // partway through the reflection: the normal component scaled by cos(pi u), as a half turn about the line seen from above
    const n = [Math.cos(a * DEG), Math.sin(a * DEG)], s = dot(P, n) - d;
    return sub(P, mul(n, (1 - Math.cos(Math.PI * u)) * s));
  };
  const cen = (pts) => mul(pts.reduce((s, p) => add(s, p), [0, 0]), 1 / pts.length);
  D['eg-reflections'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const m = clamp(Math.round(v.m), 1, 3), lines = [[v.a1, v.d1], [v.a2, v.d2], [v.a3, v.d3]].slice(0, m);
      const C = composeMirrors(lines), K = C.kind;
      const imgs = [FLAG]; C.steps.forEach((F) => imgs.push(FLAG.map((p) => applyIso(F, p))));
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The flag \(F\) is reflected in \(\ell_1\)${m > 1 ? tx`, then in \(\ell_2\)` : ''}${m > 2 ? tx`, then in \(\ell_3\)` : ''}. Faint flags are the stages, the orange flag is the result, and gold marks what the composite is: ${m === 1 ? 'the mirror itself' : 'its center and angle, its translation vector, or its axis'}. Each mirror has a large handle to slide it and a small one to turn it.`, tx`旗 \(F\) を \(\ell_1\)${m > 1 ? tx`、続いて \(\ell_2\)` : ''}${m > 2 ? tx`、さらに \(\ell_3\)` : ''} で折り返します。薄い旗は途中の段階、オレンジの旗が結果で、金色は合成写像の正体${m === 1 ? '（鏡そのもの）' : '（回転の中心と角、平行移動のベクトル、または軸）'}を示します。各鏡には、平行に動かす大きいハンドルと回す小さいハンドルがあります。`));
      const BX = 4.6, BY = 3.2, f = L.fig(L.h('div', '', c1), { x: [-BX, BX], y: [-BY, BY], equal: true, axes: false, maxH: 470 });
      const bd = [-BX + 0.15, BX - 0.15, -BY + 0.15, BY - 0.15];
      lines.forEach(([a, d], i) => {
        const n = [Math.cos(a * DEG), Math.sin(a * DEG)];
        fullLine(f, mul(n, d), [-n[1], n[0]], { c: 'c3', w: 2, layer: 'under' });
      });
      const drawFlags = (upto, moving) => {
        f.clear('main'); f.clear('over');
        for (let i = 0; i <= upto; i++) {
          const fin = i === m, P = imgs[i];
          f.poly(P, { c: i === 0 ? 'c1' : fin ? 'c2' : 'c1', w: fin || i === 0 ? 2 : 1.2, fill: i === 0 ? 'c1' : fin ? 'c2' : 'c1', fo: i === 0 ? 0.45 : fin ? 0.5 : 0.12, dash: !fin && i > 0 ? '4 3' : false, layer: 'main' });
          const q = cen(P);
          if (inBox(q, f, 0.2)) f.text(q[0], q[1], i ? tx`\(F_{${i}}\)` : tx`\(F\)`, { dy: 5, small: true, layer: 'over' });
        }
        if (moving) f.poly(moving, { c: 'hl', w: 2.2, fill: 'hl', fo: 0.25, layer: 'main' });
      };
      const drawResult = () => {
        if (K.type === 'rotation') {
          const c = K.center, P0 = FLAG[2], P1 = applyIso(C.F, P0), r0 = dist(P0, c), a0 = Math.atan2(P0[1] - c[1], P0[0] - c[0]);
          f.line(L.sample(0, 1, 60, (s) => add(c, mul([Math.cos(a0 + s * K.theta), Math.sin(a0 + s * K.theta)], r0))), { c: 'hl', w: 2, dash: '5 4', arrow: true, layer: 'main' });
          f.seg(c, P0, { c: 'hl', w: 1, op: 0.7, layer: 'main' }); f.seg(c, P1, { c: 'hl', w: 1, op: 0.7, layer: 'main' });
          if (inBox(c, f, 0)) { f.dot(c[0], c[1], { c: 'hl', r: 6, layer: 'main' }); lbl(f, c, tx`\(${nf(K.theta / DEG, 1)}^\circ\)`, { dx: 10, dy: 16 }); }
        } else if (K.type === 'translation') {
          const P0 = cen(FLAG); f.arrow(P0, add(P0, K.vec), { c: 'hl', w: 2.6, layer: 'main' });
        } else if (K.type === 'reflection' || K.type === 'glide') {
          fullLine(f, mul(K.axis.n, K.axis.d), K.axis.u, { c: 'hl', w: 2.4, dash: K.type === 'glide' ? '9 5' : false, layer: 'main' });
          if (K.type === 'glide') {
            const P0 = cen(FLAG), base = sub(P0, mul(K.axis.n, dot(P0, K.axis.n) - K.axis.d));
            f.arrow(base, add(base, K.vec), { c: 'hl', w: 2.6, layer: 'main' });
          }
        }
      };
      drawFlags(m, null); drawResult();
      lines.forEach(([a, d], i) => {
        const H = lineHandles(f, ctx, [`a${i + 1}`, `d${i + 1}`], a, d, ANCH[i], 'c3', T(`mirror ${i + 1}`, `鏡 ${i + 1}`), bd);
        const q = add(H.Q, mul(H.n, 0.32));
        if (inBox(q, f, 0.1)) f.text(q[0], q[1], tx`\(\ell_{${i + 1}}\)`, { dy: 5, c: 'c3', layer: 'under' });
      });
      const ah = L.h('div', '', c1), per = 1.5, flipT = 1.15;
      st.anim = L.animator(ah, (dt, t, lab) => {
        const j = Math.floor(t / per), u = Math.min(1, (t - j * per) / flipT);
        if (j >= m) { drawFlags(m, null); drawResult(); lab.textContent = T(`result: ${KIND[K.type][0]}`, `結果：${KIND[K.type][1]}`); return false; }
        const [a, d] = lines[j];
        drawFlags(j, imgs[j].map((p) => flip(p, a, d, u)));
        lab.textContent = T(`reflecting in mirror ${j + 1}`, `鏡 ${j + 1} で折り返し中`);
        return true;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Fold the flag over each mirror', '旗を鏡ごとに折り返す') });

      /* the classification table */
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Every isometry of the plane is one of these four (the identity counts as a rotation by \(0^\circ\)). The rows split by orientation, the sign of \(\det A\); the columns by fixed points. An even number of reflections lands in the top row, an odd number in the bottom row.`, tx`平面の等長変換はすべてこの四つのどれかです（恒等変換は \(0^\circ\) の回転に数えます）。行は向き、つまり \(\det A\) の符号で、列は不動点の有無で分かれます。偶数回の鏡映は上の行に、奇数回は下の行に入ります。`));
      const sg = L.stage(L.h('div', '', c2), { w: 108, h: 84, maxH: 360 });
      const cellOf = { identity: 0, rotation: 0, translation: 1, reflection: 2, glide: 3 }, cur = cellOf[K.type];
      const CELLS = [
        [T('rotation', '回転'), T('one fixed point', '不動点が 1 つ'), T('2 reflections', '鏡映 2 回')],
        [T('translation', '平行移動'), T('no fixed point', '不動点なし'), T('2 reflections', '鏡映 2 回')],
        [T('reflection', '鏡映'), T('a line of fixed points', '不動点の直線'), T('1 reflection', '鏡映 1 回')],
        [T('glide reflection', '映進'), T('no fixed point', '不動点なし'), T('3 reflections', '鏡映 3 回')],
      ];
      sg.text(40, 80, T('fixed point', '不動点あり'), { small: true, c: 'muted' });
      sg.text(84, 80, T('no fixed point', '不動点なし'), { small: true, c: 'muted' });
      sg.text(1, 59, tx`\(\det A=1\)`, { small: true, c: 'muted', anchor: 'start' });
      sg.text(1, 21, tx`\(\det A=-1\)`, { small: true, c: 'muted', anchor: 'start' });
      CELLS.forEach((cl, i) => {
        const x0 = 21 + (i % 2) * 44, y0 = i < 2 ? 40 : 2, on = i === cur, cx = x0 + 15;
        sg.rect(x0, y0 + 0.5, 38, 35, { c: on ? 'hl' : 'muted', fill: on ? 'hl' : 'muted', fo: on ? 0.2 : 0.05, w: on ? 2.4 : 1, rx: 6 });
        const ic = [cx + 4, y0 + 24], col = on ? 'ink' : 'muted';
        if (i === 0) { sg.line(L.sample(0.3, 2 * Math.PI - 0.6, 40, (s) => [ic[0] + 6 * Math.cos(s), ic[1] + 6 * Math.sin(s)]), { c: col, w: 1.6, arrow: true }); sg.dot(ic[0], ic[1], { c: on ? 'hl' : 'muted', r: 3.5 }); }
        if (i === 1) sg.arrow([ic[0] - 9, ic[1]], [ic[0] + 9, ic[1]], { c: col, w: 1.8 });
        if (i === 2) { sg.seg([ic[0], ic[1] - 7], [ic[0], ic[1] + 7], { c: on ? 'hl' : 'muted', w: 2.2 }); sg.poly([[ic[0] - 3, ic[1] - 3], [ic[0] - 9, ic[1]], [ic[0] - 3, ic[1] + 3]], { c: col, w: 1, fo: 0.3 }); sg.poly([[ic[0] + 3, ic[1] - 3], [ic[0] + 9, ic[1]], [ic[0] + 3, ic[1] + 3]], { c: col, w: 1, fo: 0.3 }); }
        if (i === 3) { sg.seg([ic[0] - 12, ic[1]], [ic[0] + 12, ic[1]], { c: on ? 'hl' : 'muted', w: 1.6, dash: '4 3' }); sg.poly([[ic[0] - 10, ic[1] + 2], [ic[0] - 4, ic[1] + 2], [ic[0] - 7, ic[1] + 7]], { c: col, w: 1, fo: 0.3 }); sg.poly([[ic[0] + 4, ic[1] - 2], [ic[0] + 10, ic[1] - 2], [ic[0] + 7, ic[1] - 7]], { c: col, w: 1, fo: 0.3 }); }
        sg.text(cx + 4, y0 + 12, cl[0], { c: on ? 'ink' : 'muted' });
        sg.text(cx + 4, y0 + 5.5, cl[2], { small: true, c: 'muted' });
      });
      L.legend(L.h('div', '', ctx.host), [
        { c: 'c1', kind: 'fill', label: T(tx`the flag \(F\) and the stages`, tx`旗 \(F\) と途中の段階`) },
        { c: 'c2', kind: 'fill', label: T('the result', '結果') },
        { c: 'c3', label: T('mirrors', '鏡') },
        { c: 'hl', label: T('center, vector or axis of the composite', '合成写像の中心・ベクトル・軸') },
      ]);
      const items = [{ k: T('composite', '合成写像'), v: T(KIND[K.type][0], KIND[K.type][1]), tone: 'key' }, { k: tx`\(\det A\)`, v: tx`\(${nf(K.det, 0)}\)` }];
      let note;
      if (K.type === 'rotation') {
        items.push({ k: T('center', '中心'), v: tx`\(${ptx(K.center)}\)` }, { k: T('angle', '角'), v: tx`\(${nf(K.theta / DEG, 1)}^\circ\)` });
        const alpha = ((lines[1][0] - lines[0][0]) % 180 + 180) % 180;
        items.push({ k: T(tx`angle from \(\ell_1\) to \(\ell_2\)`, tx`\(\ell_1\) から \(\ell_2\) への角`), v: tx`\(\alpha=${nf(alpha, 0)}^\circ,\ 2\alpha=${nf(2 * alpha, 0)}^\circ\)` });
        note = T(tx`Two mirrors that meet at \(P\) with angle \(\alpha\) give the rotation about \(P\) by \(2\alpha\) (here \(2\alpha\) is taken modulo \(360^\circ\), so a rotation by \(${nf(2 * alpha, 0)}^\circ\) is shown as \(${nf(K.theta / DEG, 1)}^\circ\)). Only the angle between the mirrors matters: turn both together about \(P\) and the composite does not change.`, tx`点 \(P\) で角 \(\alpha\) をなして交わる二つの鏡は、\(P\) のまわりの \(2\alpha\) の回転を与えます（\(2\alpha\) は \(360^\circ\) を法として考えるので、\(${nf(2 * alpha, 0)}^\circ\) の回転は \(${nf(K.theta / DEG, 1)}^\circ\) と表示されます）。効くのは鏡のなす角だけです。二つを一緒に \(P\) のまわりに回しても、合成は変わりません。`);
      } else if (K.type === 'translation') {
        const n1 = [Math.cos(lines[0][0] * DEG), Math.sin(lines[0][0] * DEG)], n2 = [Math.cos(lines[1][0] * DEG), Math.sin(lines[1][0] * DEG)];
        const delta = dot(n1, n2) > 0 ? lines[1][1] - lines[0][1] : -lines[1][1] - lines[0][1];
        items.push({ k: T('vector', 'ベクトル'), v: tx`\(${ptx(K.vec)}\)` }, { k: T('length', '長さ'), v: tx`\(${nf(len(K.vec), 3)}=2\times${nf(Math.abs(delta), 3)}\)` });
        note = T(tx`Parallel mirrors a distance \(\delta=${nf(Math.abs(delta), 3)}\) apart give a translation by \(2\delta\), at right angles to the mirrors, from \(\ell_1\) towards \(\ell_2\).`, tx`距離 \(\delta=${nf(Math.abs(delta), 3)}\) だけ離れた平行な鏡は、鏡に垂直に \(\ell_1\) から \(\ell_2\) の向きへ \(2\delta\) の平行移動を与えます。`);
      } else if (K.type === 'identity') {
        note = T('The two mirrors coincide, so the second reflection undoes the first.', '二つの鏡が一致しているので、2 回目の鏡映が 1 回目を打ち消します。');
      } else {
        items.push({ k: T('axis', '軸'), v: tx`\(${lineEq(K.axis.n, K.axis.d)}\)` });
        if (K.type === 'glide') items.push({ k: T('glide length', '映進の長さ'), v: tx`\(${nf(Math.abs(K.glide), 3)}\)` });
        note = m === 1 ? T('One reflection: its fixed points are exactly the mirror, and it reverses orientation.', '1 回の鏡映です。不動点はちょうど鏡の上の点で、向きを反転します。')
          : K.type === 'reflection' ? T(tx`Three mirrors that pass through one point, or are all parallel, compose to a single reflection. Otherwise the result is a glide reflection.`, tx`三つの鏡が 1 点を通るか、すべて平行なら、合成は一つの鏡映になります。そうでなければ映進になります。`)
            : T(tx`A glide reflection: reflect in the gold axis, then translate along it by \(${nf(Math.abs(K.glide), 3)}\). It has no fixed point, but it maps the axis to itself, and its square is the translation by \(${nf(2 * Math.abs(K.glide), 3)}\).`, tx`映進です。金色の軸で折り返し、軸に沿って \(${nf(Math.abs(K.glide), 3)}\) だけ平行移動します。不動点はありませんが、軸を自分自身に移し、2 回繰り返すと \(${nf(2 * Math.abs(K.glide), 3)}\) の平行移動になります。`);
      }
      ctx.readout(items, note);
    },
  };
})();
