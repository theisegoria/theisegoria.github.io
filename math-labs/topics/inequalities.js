'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const TAU = 2 * Math.PI, DEG = Math.PI / 180;
  // a number for TeX: plain decimals, scientific notation as \times10^{k}
  const nt = (x, d = 3) => {
    if (!Number.isFinite(x)) return '\\infty';
    const a = Math.abs(x);
    if (a < 1e-12) return '0';
    if (a >= 1e5 || a < 1e-3) { const e = Math.floor(Math.log10(a)); return `${(x / 10 ** e).toFixed(2)}\\times10^{${e}}`; }
    const r = +x.toFixed(d); return String(Object.is(r, -0) ? 0 : r);
  };

  /* ---------------- models (no DOM) ----------------
   * 1. Jensen: for weights w_i >= 0 with sum 1 and a convex f, f(sum w_i x_i) <= sum w_i f(x_i). The weighted mean of the
   *    points (x_i, f(x_i)) lies in their convex hull, which lies above the graph; averaging the tangent-line bound
   *    f(x) >= f(xbar) + f'(xbar)(x - xbar) proves it. For f = x^2 the gap is the weighted variance.
   * 2. Hoelder: <x,y> <= ||x||_p ||y||_q with 1/p + 1/q = 1. On the unit ball of l^p the linear function <x,y> is largest at
   *    x*_i = sgn(y_i) (|y_i|/||y||_q)^(q-1), where the plane with normal y supports the ball, and the largest value is
   *    ||y||_q (the dual norm). Coordinatewise it is Young's inequality ab <= a^p/p + b^q/q, with equality iff b = a^(p-1).
   *    p = 2 is Cauchy-Schwarz, and then x* = y/|y|.
   * 3. Power means M_p = (sum w_i x_i^p)^(1/p), with M_0 the geometric mean, increase with p from min to max. The pinwheel
   *    of four a-by-b rectangles in the square of side a+b gives (a+b)^2 = 4ab + (a-b)^2, which is AM >= GM.
   */
  const FN = [
    { f: (x) => x * x, d: (x) => 2 * x, d2: () => 2, lo: 0, y: [-0.9, 11.4], kind: 1 },
    { f: Math.exp, d: Math.exp, d2: Math.exp, lo: 0, y: [-2, 27.5], kind: 1 },
    { f: (x) => -Math.log(x), d: (x) => -1 / x, d2: (x) => 1 / (x * x), lo: 0.08, y: [-1.6, 2.8], kind: 1 },
    { f: Math.sqrt, d: (x) => 0.5 / Math.sqrt(x), d2: (x) => -0.25 * x ** -1.5, lo: 0, y: [-0.2, 2.05], kind: -1 },
    { f: (x) => Math.sin(2 * x), d: (x) => 2 * Math.cos(2 * x), d2: (x) => -4 * Math.sin(2 * x), lo: 0, y: [-1.45, 1.45], kind: 0 },
  ];
  const normW = (ws) => { const s = ws.reduce((a, b) => a + Math.max(0, b), 0); return s > 0 ? ws.map((w) => Math.max(0, w) / s) : ws.map(() => 1 / ws.length); };
  function jensen(mode, xs, ws) {
    const F = FN[mode], w = normW(ws);
    const xbar = xs.reduce((s, x, i) => s + w[i] * x, 0);
    const meanF = xs.reduce((s, x, i) => s + w[i] * F.f(x), 0);
    const fbar = F.f(xbar);
    const variance = xs.reduce((s, x, i) => s + w[i] * (x - xbar) ** 2, 0);
    return { w, xbar, meanF, fbar, gap: meanF - fbar, slope: F.d(xbar), variance };
  }
  const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
  const add = (a, b) => a.map((x, i) => x + b[i]);
  const sub = (a, b) => a.map((x, i) => x - b[i]);
  const mul = (a, k) => a.map((x) => x * k);
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm2 = (a) => Math.hypot(...a);
  const unit = (a) => { const n = norm2(a) || 1; return a.map((x) => x / n); };
  const lpNorm = (v, p) => {
    const m = Math.max(...v.map(Math.abs));
    if (!(m > 0)) return 0;
    if (p === Infinity) return m;
    return m * v.reduce((s, x) => s + (Math.abs(x) / m) ** p, 0) ** (1 / p);
  };
  const conj = (p) => (p === Infinity ? 1 : p <= 1 ? Infinity : p / (p - 1));
  const ballPoint = (d, p) => { const n = lpNorm(d, p); return d.map((x) => x / n); };
  // the point of the unit ball of l^p where <x, y> is largest (the equality case of Hoelder)
  function holderMax(y, p) {
    const q = conj(p);
    if (q === Infinity) { let k = 0; y.forEach((x, i) => { if (Math.abs(x) > Math.abs(y[k]) + 1e-12) k = i; }); return y.map((x, i) => (i === k ? Math.sign(x) || 1 : 0)); }
    const nq = lpNorm(y, q);
    return y.map((x) => Math.sign(x) * (Math.abs(x) / nq) ** (q - 1));
  }
  const youngCurve = (a, p) => (p <= 1 ? 1 : a ** (p - 1));
  function youngGap(a, b, p) {
    const q = conj(p);
    if (q === Infinity) return b <= 1 + 1e-12 ? a - a * b : Infinity;
    return a ** p / p + b ** q / q - a * b;
  }
  const dir = (az, el) => [Math.cos(el) * Math.cos(az), Math.cos(el) * Math.sin(az), Math.sin(el)];
  function powerMean(xs, p, ws) {
    const w = ws ? normW(ws) : xs.map(() => 1 / xs.length);
    if (p === Infinity) return Math.max(...xs);
    if (p === -Infinity) return Math.min(...xs);
    if (Math.abs(p) < 1e-12) return Math.exp(xs.reduce((s, x, i) => s + w[i] * Math.log(x), 0));
    const m = p > 0 ? Math.max(...xs) : Math.min(...xs);
    return m * xs.reduce((s, x, i) => s + w[i] * (x / m) ** p, 0) ** (1 / p);
  }
  // four copies of the a-by-b rectangle, copy k turned by k * 90 degrees * u about the center of the square of side a+b
  function pinwheel(a, b, u = 1) {
    const s = a + b, c = s / 2, base = [[0, 0], [a, 0], [a, b], [0, b]];
    return [0, 1, 2, 3].map((k) => {
      const th = k * (Math.PI / 2) * u, C = Math.cos(th), S = Math.sin(th);
      return base.map(([x, y]) => [c + C * (x - c) - S * (y - c), c + S * (x - c) + C * (y - c)]);
    });
  }
  const hole = (a, b) => { const lo = Math.min(a, b), hi = Math.max(a, b); return [[lo, lo], [hi, lo], [hi, hi], [lo, hi]]; };
  const inPoly = (pt, poly) => {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  };
  // barycentric coordinates of the point of triangle ABC nearest to P (P itself when it is inside)
  function baryClosest(P, A, B, C) {
    const det = (B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1]);
    const scale = Math.max(1e-12, norm2(sub(B, A)) * norm2(sub(C, A)));
    if (Math.abs(det) > 1e-9 * scale) {
      const l2 = ((P[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (P[1] - A[1])) / det;
      const l3 = ((B[0] - A[0]) * (P[1] - A[1]) - (P[0] - A[0]) * (B[1] - A[1])) / det;
      const l1 = 1 - l2 - l3;
      if (l1 >= 0 && l2 >= 0 && l3 >= 0) return [l1, l2, l3];
    }
    const V = [A, B, C]; let best = [1, 0, 0], bd = Infinity;
    for (const [i, j] of [[0, 1], [1, 2], [2, 0]]) {
      const U = V[i], W = V[j], dx = W[0] - U[0], dy = W[1] - U[1], L2 = dx * dx + dy * dy;
      const t = L2 > 0 ? clamp(((P[0] - U[0]) * dx + (P[1] - U[1]) * dy) / L2, 0, 1) : 0;
      const d = (U[0] + t * dx - P[0]) ** 2 + (U[1] + t * dy - P[1]) ** 2;
      if (d < bd) { bd = d; best = [0, 0, 0]; best[i] = 1 - t; best[j] += t; }
    }
    return best;
  }
  // the part of the line y = m x + c inside the box X x Y
  function clipLine(m, c, X, Y) {
    let x0 = X[0], x1 = X[1];
    if (Math.abs(m) > 1e-12) { const xa = (Y[0] - c) / m, xb = (Y[1] - c) / m; x0 = Math.max(x0, Math.min(xa, xb)); x1 = Math.min(x1, Math.max(xa, xb)); }
    else if (c < Y[0] || c > Y[1]) return null;
    return x1 > x0 ? [[x0, m * x0 + c], [x1, m * x1 + c]] : null;
  }

  const M = { FN, normW, jensen, dot, cross, unit, lpNorm, conj, ballPoint, holderMax, youngCurve, youngGap, dir, powerMean, pinwheel, hole, inPoly, baryClosest, clipLine };
  (window.LabModels = window.LabModels || {})['inequalities'] = M;

  /* ================= 1. Jensen's inequality: the chord above the graph ================= */
  const FTEX = [tx`f(x)=x^2`, tx`f(x)=e^x`, tx`f(x)=-\ln x`, tx`f(x)=\sqrt x`, tx`f(x)=\sin 2x`];
  D['ineq-jensen'] = {
    render(ctx, v) {
      const mode = clamp(Math.round(v.fn), 0, FN.length - 1), F = FN[mode];
      const xs = [v.x1, v.x2, v.x3].map((x) => clamp(x, 0.1, 3.2)), J = jensen(mode, xs, [v.w1, v.w2, v.w3]);
      const P = xs.map((x) => [x, F.f(x)]), B = [J.xbar, J.meanF];
      const cap = L.h('p', 'lab-cap', ctx.host);
      L.setText(cap, T(tx`The graph of \(${FTEX[mode]}\) with three weighted points \(P_i=(x_i,f(x_i))\) on it. Their weighted mean \(\sum w_iP_i=\bigl(\bar x,\ \sum w_if(x_i)\bigr)\) (gold) lies in the shaded triangle they span; the orange segment joins it to \(\bigl(\bar x,f(\bar x)\bigr)\) on the graph. Drag the teal points along the graph, and drag the gold point around the triangle to change the weights.`,
        tx`\(${FTEX[mode]}\) のグラフ上に、重みのついた 3 点 \(P_i=(x_i,f(x_i))\) をとります。重みつき平均 \(\sum w_iP_i=\bigl(\bar x,\ \sum w_if(x_i)\bigr)\)（金色）は、3 点が張る網かけの三角形の中にあります。オレンジの線分はそれとグラフ上の点 \(\bigl(\bar x,f(\bar x)\bigr)\) を結びます。青緑の点はグラフに沿って、金色の点は三角形の中でドラッグでき、金色の点を動かすと重みが変わります。`));
      const X = [0, 3.3], Y = F.y;
      const f = L.fig(ctx.host, { x: X, y: Y, aspect: 0.6, maxH: 500, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
      const tl = clipLine(J.slope, J.fbar - J.slope * J.xbar, X, Y);
      if (tl) f.line(tl, { c: 'muted', w: 1.4, dash: '6 4' });
      f.line(L.sample(Math.max(F.lo, 0.001), 3.25, 320, (x) => [x, F.f(x)]).filter((q) => q[1] >= Y[0] && q[1] <= Y[1]), { c: 'c1', w: 2.6 });
      f.poly(P, { c: 'c3', fill: 'c3', fo: 0.14, w: 1.4 });
      f.seg([J.xbar, Y[0]], [J.xbar, Math.min(J.fbar, B[1])], { c: 'muted', w: 1, dash: '3 3' });
      f.text(J.xbar, Y[0], tx`\(\bar x\)`, { dx: 6, dy: -8, small: true, anchor: 'start' });
      if (Math.abs(B[1] - J.fbar) > 1e-9) f.seg([J.xbar, J.fbar], B, { c: 'c2', w: 3.2 });
      f.dot(J.xbar, J.fbar, { c: 'c2', r: 5.5 });
      const below = F.kind >= 0;
      P.forEach(([x, y], i) => {
        const same = P.slice(0, i).some((q) => Math.abs(q[0] - x) < 0.2);
        if (!same) {
          const grp = P.map((q, j) => j).filter((j) => Math.abs(P[j][0] - x) < 0.2), wsum = grp.reduce((z, j) => z + J.w[j], 0);
          const lbl = grp.length > 1 ? tx`\(${grp.map((j) => `w_${j + 1}`).join('+')}=${wsum.toFixed(2)}\)` : tx`\(w_${i + 1}=${J.w[i].toFixed(2)}\)`;
          const left = x > 2.6 || (i === 0 && x > 0.45);
          f.text(x, y, lbl, { dx: left ? -10 : 10, dy: below ? 20 : -14, small: true, anchor: left ? 'end' : 'start' });
        }
        f.handle(x, y, { c: 'c3', label: T(`point ${i + 1}`, `点 ${i + 1}`), onDrag: (xx) => ctx.set('x' + (i + 1), clamp(Math.round(xx / 0.05) * 0.05, 0.1, 3.2)) });
      });
      const gapTxt = T('Jensen gap', 'イェンセンの差');
      if (Math.abs(B[1] - J.fbar) > 0.04 * (Y[1] - Y[0])) f.text(J.xbar, (J.fbar + B[1]) / 2, gapTxt, { dx: -9, small: true, anchor: 'end', c: 'c2' });
      f.handle(B[0], B[1], { c: 'hl', label: T('the weighted mean of the points', '点の重みつき平均'), onDrag: (x, y) => {
        const px = (q) => [f.X(q[0]), f.Y(q[1])];
        const lam = baryClosest(px([x, y]), px(P[0]), px(P[1]), px(P[2])).map((l) => Math.round(l * 100) / 100);
        ctx.set('w1', lam[0], true); ctx.set('w2', lam[1], true); ctx.set('w3', lam[2]);
      } });
      L.legend(ctx.host, [
        { c: 'c1', label: T(tx`the graph of \(f\)`, tx`\(f\) のグラフ`) },
        { c: 'c3', kind: 'fill', label: T('the convex hull of the three points', '3 点の凸包') },
        { c: 'hl', kind: 'dot', label: T(tx`\(\sum w_iP_i\)`, tx`\(\sum w_iP_i\)`) },
        { c: 'c2', kind: 'dot', label: T(tx`\(\bigl(\bar x,f(\bar x)\bigr)\)`, tx`\(\bigl(\bar x,f(\bar x)\bigr)\)`) },
        { c: 'muted', dash: true, label: T(tx`tangent at \(\bar x\)`, tx`\(\bar x\) での接線`) },
      ]);
      const items = [
        { k: tx`\(\bar x=\sum w_ix_i\)`, v: tx`\(${nt(J.xbar, 3)}\)` },
        { k: tx`\(f(\bar x)\)`, v: tx`\(${nt(J.fbar, 4)}\)`, tone: 'key' },
        { k: tx`\(\sum w_if(x_i)\)`, v: tx`\(${nt(J.meanF, 4)}\)`, tone: 'key' },
        { k: tx`\(\sum w_if(x_i)-f(\bar x)\)`, v: tx`\(${nt(J.gap, 4)}\)`, tone: F.kind === 1 ? 'good' : F.kind === -1 ? 'warn' : undefined },
      ];
      if (mode === 0) items.push({ k: T(tx`weighted variance \(\sum w_i(x_i-\bar x)^2\)`, tx`重みつき分散 \(\sum w_i(x_i-\bar x)^2\)`), v: tx`\(${nt(J.variance, 4)}\)` });
      const flat = Math.abs(J.gap) < 1e-9;
      let note;
      if (flat) note = T('The gap is zero: all the weight sits on points with the same \\(x\\), so the hull has shrunk to one point of the graph. For a strictly convex or concave function this is the only equality case.', '差は 0 です。重みがすべて同じ \\(x\\) の点にのっているので、凸包はグラフ上の 1 点に縮んでいます。狭義凸または狭義凹の関数では、等号が成り立つのはこの場合だけです。');
      else if (F.kind === 1) note = T(tx`\(f''>0\), so the chords lie above the graph and so does the whole triangle: \(f(\bar x)\le\sum w_if(x_i)\). The dashed tangent line \(y=f(\bar x)+f'(\bar x)(x-\bar x)\) lies below the graph; averaging that bound over the points proves the inequality in one line.${mode === 0 ? ' For \\(x^2\\) the gap is exactly the weighted variance.' : mode === 2 ? ' For \\(-\\ln x\\) it is the logarithm of the ratio of the arithmetic to the geometric mean.' : ''}`,
        tx`\(f''>0\) なので弦はグラフの上にあり、三角形全体もグラフの上にあります。したがって \(f(\bar x)\le\sum w_if(x_i)\) です。破線の接線 \(y=f(\bar x)+f'(\bar x)(x-\bar x)\) はグラフの下にあり、この評価を点について平均すると、不等式が一行で証明できます。${mode === 0 ? '\\(x^2\\) では、差はちょうど重みつき分散です。' : mode === 2 ? '\\(-\\ln x\\) では、差は相加平均と相乗平均の比の対数です。' : ''}`);
      else if (F.kind === -1) note = T(tx`\(\sqrt x\) is concave, so everything turns over: the triangle lies below the graph, the tangent above it, and \(f(\bar x)\ge\sum w_if(x_i)\).`, tx`\(\sqrt x\) は凹関数なので、すべてが逆になります。三角形はグラフの下に、接線はグラフの上にあり、\(f(\bar x)\ge\sum w_if(x_i)\) です。`);
      else note = T(tx`\(\sin 2x\) is neither convex nor concave on this interval, so the gap can have either sign: move the points across \(x=\pi/2\), where \(f''\) changes sign, and watch it flip.`, tx`\(\sin 2x\) はこの区間で凸でも凹でもないので、差はどちらの符号もとり得ます。点を \(f''\) の符号が変わる \(x=\pi/2\) の向こう側へ動かすと、符号が反転します。`);
      ctx.readout(items, note);
    },
  };

  /* ================= 2. Cauchy-Schwarz and Hoelder: supporting planes of the l^p ball (3D) ================= */
  const YL = 1.8; // Euclidean length of y as drawn and as used in the readouts
  const COORD = ['c1', 'c3', 'c4'];
  function holderState(v) {
    const p = clamp(v.p, 1, 8), q = conj(p);
    const y = mul(dir(v.yaz * DEG, clamp(v.yel, -89, 89) * DEG), YL);
    const x = ballPoint(dir(v.xaz * DEG, clamp(v.xel, -89, 89) * DEG), p);
    const xs = holderMax(y, p), ny = lpNorm(y, q), ip = dot(x, y);
    const a = x.map(Math.abs), b = y.map((t) => Math.abs(t) / ny);
    const gaps = a.map((ai, i) => youngGap(ai, b[i], p));
    return { p, q, y, x, xs, ny, ip, a, b, gaps, sumAB: a.reduce((s, ai, i) => s + ai * b[i], 0), n: unit(y) };
  }
  const qTex = (q) => (q === Infinity ? '\\infty' : nt(q, 3));
  function drawYoung(ctx, st) {
    const c = st.cur, p = c.p, q = c.q;
    st.g2.replaceChildren();
    const k = c.a.indexOf(Math.max(...c.a));
    L.setText(L.h('p', 'lab-cap', st.g2), T(tx`Young's inequality \(ab\le\frac{a^p}{p}+\frac{b^q}{q}\), one coordinate at a time, with \(a_i=|x_i|/\|x\|_p\) and \(b_i=|y_i|/\|y\|_q\). The two shaded areas, \(a^p/p\) under the curve \(b=a^{p-1}\) and \(b^q/q\) beside it, cover the rectangle \(a_${k + 1}\times b_${k + 1}\). Equality holds exactly when the dot lies on the curve.`,
      tx`座標ごとのヤング不等式 \(ab\le\frac{a^p}{p}+\frac{b^q}{q}\) です。\(a_i=|x_i|/\|x\|_p\)、\(b_i=|y_i|/\|y\|_q\) とします。曲線 \(b=a^{p-1}\) の下の面積 \(a^p/p\) と、その横の面積 \(b^q/q\) の二つの網かけが、長方形 \(a_${k + 1}\times b_${k + 1}\) を覆います。等号は点が曲線上にあるときに限り成り立ちます。`));
    const f = L.fig(L.h('div', '', st.g2), { x: [0, 1.05], y: [0, 1.05], equal: true, maxH: 330, xlabel: tx`\(a\)`, ylabel: tx`\(b\)` });
    const ak = c.a[k], bk = c.b[k];
    f.poly([[0, 0], ...L.sample(0, ak, 90, (s) => [s, youngCurve(s, p)]), [ak, 0]], { c: 'c1', fill: 'c1', fo: 0.2, w: 0 });
    if (q !== Infinity) f.poly([[0, 0], ...L.sample(0, bk, 90, (s) => [s ** (q - 1), s]), [0, bk]], { c: 'c2', fill: 'c2', fo: 0.2, w: 0 });
    f.rect(0, 0, ak, bk, { c: 'ink', w: 1.2, dash: '4 3' });
    f.line(L.sample(0, 1, 200, (s) => [s, youngCurve(s, p)]), { c: 'ink', w: 2.2 });
    f.text(0.98, Math.min(1, youngCurve(0.98, p)), tx`\(b=a^{p-1}\)`, { dx: -4, dy: p > 1.6 ? 4 : -10, small: true, anchor: 'end' });
    c.a.forEach((ai, i) => {
      f.dot(ai, c.b[i], { c: COORD[i], r: 5.5 });
      f.text(ai, c.b[i], tx`\(${i + 1}\)`, { dx: 8, dy: -7, small: true, anchor: 'start', c: COORD[i] });
    });
  }
  function drawHolderFlat(ctx, st) {
    const c = st.cur, p = c.p, v = st.v;
    st.v3.replaceChildren();
    const y2 = [YL * Math.cos(v.yaz * DEG), YL * Math.sin(v.yaz * DEG)], x2 = ballPoint([Math.cos(v.xaz * DEG), Math.sin(v.xaz * DEG)], p), xs2 = holderMax(y2, p);
    const f = L.fig(st.v3, { x: [-2.1, 2.1], y: [-2.1, 2.1], equal: true, maxH: 460, xlabel: tx`\(x_1\)`, ylabel: tx`\(x_2\)` });
    f.poly(L.sample(0, TAU, 360, (t) => ballPoint([Math.cos(t), Math.sin(t)], p)), { c: 'c1', fill: 'c1', fo: 0.14, w: 2.2 });
    const n = unit(y2), t = [-n[1], n[0]], h = dot(xs2, n);
    f.line([add(mul(n, h), mul(t, -2.6)), add(mul(n, h), mul(t, 2.6))], { c: 'c2', w: 1.6, dash: '6 4' });
    f.line([mul(n, -2.6), mul(n, 2.6)], { c: 'muted', w: 0.8 });
    f.arrow([0, 0], y2, { c: 'c2', w: 2.6 });
    const foot = mul(n, dot(x2, n));
    f.seg(x2, foot, { c: 'c3', w: 1.4, dash: '3 3' });
    f.dot(...xs2, { c: 'hl', r: 6 });
    f.text(...xs2, tx`\(x^*\)`, { dx: 9, dy: -8, small: true, anchor: 'start' });
    f.handle(...y2, { c: 'c2', label: T('the vector y', 'ベクトル y'), onDrag: (xx, yy) => ctx.set('yaz', ((Math.round(Math.atan2(yy, xx) / DEG) % 360) + 360) % 360) });
    f.handle(...x2, { c: 'c3', label: T('the point x', '点 x'), onDrag: (xx, yy) => ctx.set('xaz', ((Math.round(Math.atan2(yy, xx) / DEG) % 360) + 360) % 360) });
    L.setText(st.cap1, T(tx`The same picture in the plane (the 3D view is not available here; this panel uses only the angles in the \(x_1x_2\)-plane, while the readouts refer to the vectors in space). Blue is the unit ball of \(\ell^p\), the dashed line the supporting line with normal \(y\), gold the point \(x^*\) where it touches.`,
      tx`同じ図を平面で描いたものです（ここでは 3D 表示が使えないため、この図は \(x_1x_2\) 平面内の角度だけを使い、数値は空間内のベクトルについてのものです）。青が \(\ell^p\) の単位球、破線が法線 \(y\) の支持直線、金色がそれの接する点 \(x^*\) です。`));
  }
  const planeBasis = (n) => { const e1 = unit(Math.abs(n[2]) < 0.9 ? cross(n, [0, 0, 1]) : cross(n, [1, 0, 0])); return [e1, cross(n, e1)]; };
  const ballFn = (p) => (u, w) => ballPoint(dir(u, w), p);
  D['ineq-holder'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      st.v = v;
      const c = (st.cur = holderState(v));
      L.setText(st.cap1, T(tx`The unit ball \(\{\|x\|_p\le1\}\) of \(\ell^p\) in \(\mathbb R^3\) (blue). The plane with normal \(y\) (orange) is pushed out until it touches the ball, at the gold point \(x^*\): on that plane \(\langle x,y\rangle=\|y\|_q\), and every other point of the ball lies behind it. The teal dashed segment drops \(x\) onto the line of \(y\). Drag the orange handle to turn \(y\), the teal one to move \(x\) over the ball; drag elsewhere to turn the view.`,
        tx`\(\mathbb R^3\) での \(\ell^p\) の単位球 \(\{\|x\|_p\le1\}\)（青）です。法線 \(y\) の平面（オレンジ）を球に接するまで押し出すと、金色の点 \(x^*\) で接します。その平面上では \(\langle x,y\rangle=\|y\|_q\) で、球のほかの点はすべて平面の手前にあります。青緑の破線は \(x\) を \(y\) の直線に下ろしたものです。オレンジのハンドルで \(y\) を回し、青緑のハンドルで \(x\) を球面上で動かせます。それ以外の場所をドラッグすると視点が回ります。`));
      drawYoung(ctx, st);
      st.leg.replaceChildren();
      L.legend(st.leg, [
        { c: 'c1', kind: 'fill', label: T(tx`unit ball of \(\ell^p\)`, tx`\(\ell^p\) の単位球`) },
        { c: 'c2', label: T(tx`\(y\) and the supporting plane`, tx`\(y\) と支持平面`) },
        { c: 'c3', kind: 'dot', label: T(tx`a point \(x\) with \(\|x\|_p=1\)`, tx`\(\|x\|_p=1\) の点 \(x\)`) },
        { c: 'hl', kind: 'dot', label: T(tx`the equality point \(x^*\)`, tx`等号の点 \(x^*\)`) },
      ]);
      const eq = c.ny - c.ip < 1e-6 * c.ny;
      ctx.readout([
        { k: tx`\(p,\ q=\frac{p}{p-1}\)`, v: tx`\(${nt(c.p, 2)},\ ${qTex(c.q)}\)` },
        { k: tx`\(\langle x,y\rangle\)`, v: tx`\(${nt(c.ip, 4)}\)`, tone: 'key' },
        { k: tx`\(\|x\|_p\|y\|_q=\|y\|_q\)`, v: tx`\(${nt(c.ny, 4)}\)`, tone: 'key' },
        { k: tx`\(\langle x,y\rangle/\|y\|_q\)`, v: tx`\(${nt(c.ip / c.ny, 4)}\)`, tone: eq ? 'good' : undefined },
        { k: tx`\(x^*\)`, v: tx`\((${c.xs.map((t) => nt(t, 3)).join(',\\ ')})\)` },
        { k: tx`\(\sum a_ib_i\)`, v: tx`\(${nt(c.sumAB, 4)}\le\tfrac1p+\tfrac1q=1\)` },
        { k: tx`\(\|y\|_2\,\|x\|_2\)`, v: tx`\(${nt(YL * norm2(c.x), 4)}\)` },
      ], Math.abs(c.p - 2) < 1e-9
        ? T(tx`At \(p=q=2\) this is the Cauchy–Schwarz inequality: the ball is round, \(x^*=y/|y|\), and \(\langle x,y\rangle=|y|\,(\text{the length of the projection of }x\text{ on }y)\le|x||y|\).`, tx`\(p=q=2\) ではコーシー＝シュワルツの不等式です。球は丸く、\(x^*=y/|y|\) で、\(\langle x,y\rangle=|y|\,(x\text{ の }y\text{ への射影の長さ})\le|x||y|\) です。`)
        : c.p < 1 + 1e-9
          ? T(tx`At \(p=1\) the ball is an octahedron and \(q=\infty\): a plane first touches it at a vertex, the one on the axis where \(|y_i|\) is largest, so \(\max\langle x,y\rangle=\max_i|y_i|\).`, tx`\(p=1\) では球は正八面体で、\(q=\infty\) です。平面は最初に頂点、つまり \(|y_i|\) が最大の軸上の頂点で接するので、\(\max\langle x,y\rangle=\max_i|y_i|\) です。`)
          : T(tx`The largest value of \(\langle x,y\rangle\) on the ball is \(\|y\|_q\), the dual norm, reached only at \(x^*_i=\operatorname{sgn}(y_i)\,(|y_i|/\|y\|_q)^{q-1}\). On the right every dot of \(x^*\) lands on the curve. As \(p\) grows the ball fills out toward the cube and \(q\) falls toward 1.`, tx`球上での \(\langle x,y\rangle\) の最大値は双対ノルム \(\|y\|_q\) で、\(x^*_i=\operatorname{sgn}(y_i)\,(|y_i|/\|y\|_q)^{q-1}\) でのみ達成されます。\(x^*\) では右図の点がすべて曲線にのります。\(p\) が大きくなると球は立方体に近づき、\(q\) は 1 に近づきます。`));

      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.82, maxH: 520, camera: [4.3, -5.4, 3.1], target: [0, 0, -0.05], fov: 30,
        label: T('The unit ball of l^p with a supporting plane. Drag the orange handle to turn y and the teal handle to move x.', 'l^p の単位球と支持平面。オレンジのハンドルで y を、青緑のハンドルで x を動かせます。'),
        init(S) {
          st.flat = false;
          st.pDrawn = st.cur.p;
          st.ball = S.surface(ballFn(st.pDrawn), { u: [0, TAU], v: [-Math.PI / 2, Math.PI / 2], nu: 150, nv: 100, c: 'c1', opacity: 0.62, rough: 0.3, wire: true, wireEvery: 10, wireEveryV: 10 });
          const ax = [];
          for (const e of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) ax.push([mul(e, -1.75), mul(e, 1.75)]);
          S.lines(ax, { c: 'muted', opacity: 0.55, w: 1 });
          S.label(tx`\(x_1\)`, [1.9, 0, 0], { math: true, small: true }); S.label(tx`\(x_2\)`, [0, 1.9, 0], { math: true, small: true }); S.label(tx`\(x_3\)`, [0, 0, 1.9], { math: true, small: true });
          st.yline = S.lines([], { c: 'c2', opacity: 0.45, w: 1 });
          st.yarrow = S.arrow([0, 0, 0], [0, 0, 1], { c: 'c2', r: 0.022 });
          st.plane = S.surface((u, w) => [u, w, 0], { u: [-1, 1], v: [-1, 1], nu: 2, nv: 2, c: 'c2', opacity: 0.32, rough: 0.2 });
          st.drop = S.lines([], { c: 'c3', opacity: 0.95, w: 2 });
          st.foot = S.sphere([0, 0, 0], 0.035, { c: 'c3' });
          st.star = S.sphere([0, 0, 0], 0.06, { c: 'hl', glow: 0.4 });
          st.lstar = S.label(tx`\(x^*\)`, [0, 0, 0], { math: true });
          st.lplane = S.label(tx`\(\langle x,y\rangle=\|y\|_q\)`, [0, 0, 0], { math: true, small: true, c: 'c2' });
          st.hy = S.handle(st.cur.y, { c: 'c2', r: 0.07, sphere: [[0, 0, 0], YL], label: tx`\(y\)`, onDrag: (qv) => {
            const u = unit([qv.x, qv.y, qv.z]), el = Math.round(Math.asin(clamp(u[2], -1, 1)) / DEG), az = ((Math.round(Math.atan2(u[1], u[0]) / DEG) % 360) + 360) % 360;
            ctx.set('yel', clamp(el, -89, 89), true); ctx.set('yaz', az);
            return st.cur.y;
          } });
          st.hx = S.handle(st.cur.x, { c: 'c3', r: 0.06, facing: true, label: tx`\(x\)`, onDrag: (qv) => {
            const u = unit([qv.x, qv.y, qv.z]), el = Math.round(Math.asin(clamp(u[2], -1, 1)) / DEG), az = ((Math.round(Math.atan2(u[1], u[0]) / DEG) % 360) + 360) % 360;
            ctx.set('xel', clamp(el, -89, 89), true); ctx.set('xaz', az);
            return st.cur.x;
          } });
          S.fitStage();
        },
        update(S) {
          const c = st.cur;
          if (c.p !== st.pDrawn) { st.pDrawn = c.p; st.ball.update(ballFn(c.p)); }
          st.yline.update([[mul(c.n, -2.2), mul(c.n, 2.2)]]);
          st.yarrow.set([0, 0, 0], c.y);
          const [e1, e2] = planeBasis(c.n), H = 0.8;
          st.plane.update((u, w) => add(c.xs, add(mul(e1, u * H), mul(e2, w * H))));
          const foot = mul(c.n, dot(c.x, c.n));
          st.drop.update([[c.x, foot]]); st.foot.at(foot);
          st.star.at(c.xs); st.lstar.set(add(c.xs, mul(c.n, 0.16)));
          st.lplane.set(add(c.xs, add(mul(e1, H * 0.95), mul(e2, H * 0.95))));
          st.hy.at(c.y); st.hx.at(c.x);
          S.invalidate();
        },
        fallback() { st.flat = true; setTimeout(() => drawHolderFlat(ctx, st), 0); },
      });
      if (st.flat) drawHolderFlat(ctx, st);
    },
  };

  /* ================= 3. AM-GM by the pinwheel, and the ladder of power means ================= */
  const smooth = (s) => { const t = clamp(s, 0, 1); return t * t * (3 - 2 * t); };
  const MEANS = [[-1, 'H'], [0, 'G'], [1, 'A'], [2, 'Q']];
  D['ineq-power-means'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const st = ctx.state;
      const a = clamp(v.a, 0.2, 3), b = clamp(v.b, 0.2, 3), p = clamp(v.p, -8, 8), s = a + b;
      const AM = (a + b) / 2, GM = Math.sqrt(a * b), HM = (2 * a * b) / (a + b), QM = Math.sqrt((a * a + b * b) / 2), Mp = powerMean([a, b], p);
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Four copies of the \(a\times b\) rectangle, turned by quarter turns about the center, fill the square of side \(a+b\) except for a square hole of side \(|a-b|\). Comparing areas, \((a+b)^2=4ab+(a-b)^2\ge4ab\). Drag the gold corner to change \(a\) and \(b\).`,
        tx`\(a\times b\) の長方形を中心のまわりに 4 分の 1 回転ずつ回した 4 枚が、一辺 \(a+b\) の正方形を、一辺 \(|a-b|\) の正方形の穴を残して埋めます。面積を比べると \((a+b)^2=4ab+(a-b)^2\ge4ab\) です。金色の角をドラッグすると \(a\) と \(b\) が変わります。`));
      const f = L.fig(L.h('div', '', c1), { x: [-0.35, 6.25], y: [-0.35, 6.25], equal: true, maxH: 400, axes: false });
      f.rect(0, 0, s, s, { c: 'ink', w: 1.6 });
      f.text(s / 2, s, tx`\(a+b\)`, { dy: -9, small: true, layer: 'main' });
      const hl = hole(a, b), hs = Math.abs(a - b);
      const ah = L.h('div', '', c1);
      st.anim = L.animator(ah, (dt, t, lab) => {
        const u = smooth(t / 2.6);
        f.clear('over');
        const R = pinwheel(a, b, u);
        R.forEach((poly, k) => {
          f.poly(poly, { c: 'c1', fill: 'c1', fo: k === 0 ? 0.34 : 0.2, w: 1.6, layer: 'over' });
          const cx = poly.reduce((z, q) => z + q[0], 0) / 4, cy = poly.reduce((z, q) => z + q[1], 0) / 4;
          if (Math.min(a, b) > 0.45) f.text(cx, cy, tx`\(ab\)`, { small: true, layer: 'over' });
        });
        if (u > 0.999 && hs > 1e-9) {
          f.poly(hl, { c: 'c2', fill: 'c2', fo: 0.45, w: 1.4, layer: 'over' });
          if (hs > 0.55) f.text((hl[0][0] + hl[1][0]) / 2, (hl[0][1] + hl[2][1]) / 2, tx`\((a-b)^2\)`, { small: true, layer: 'over' });
        }
        f.text(a / 2, 0, tx`\(a\)`, { dy: 17, small: true, layer: 'over' });
        f.text(0, b / 2, tx`\(b\)`, { dx: -9, small: true, anchor: 'end', layer: 'over' });
        L.setText(lab, u < 1 ? T('Turning three copies into place', '3 枚を所定の位置へ回しています') : T(tx`Assembled: \((a+b)^2=4ab+(a-b)^2\)`, tx`完成：\((a+b)^2=4ab+(a-b)^2\)`));
        return u < 1;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Assemble the square', '正方形を組み立てる') });
      f.handle(a, b, { c: 'hl', label: T('the corner (a, b)', '角 (a, b)'), bounds: [0.2, 3, 0.2, 3], onDrag: (x, y) => {
        ctx.set('a', clamp(Math.round(x / 0.05) * 0.05, 0.2, 3), true); ctx.set('b', clamp(Math.round(y / 0.05) * 0.05, 0.2, 3));
      } });

      L.setText(L.h('p', 'lab-cap', c2), T(tx`The power mean \(M_p(a,b)=\bigl(\tfrac{a^p+b^p}{2}\bigr)^{1/p}\) as a function of \(p\), with \(M_0=\sqrt{ab}\). It rises from \(\min(a,b)\) to \(\max(a,b)\) and passes the harmonic (H), geometric (G), arithmetic (A) and quadratic (Q) means in that order. Drag the gold point along the curve.`,
        tx`べき平均 \(M_p(a,b)=\bigl(\tfrac{a^p+b^p}{2}\bigr)^{1/p}\) を \(p\) の関数として描いたもので、\(M_0=\sqrt{ab}\) です。\(\min(a,b)\) から \(\max(a,b)\) まで増加し、調和平均 (H)、相乗平均 (G)、相加平均 (A)、二乗平均 (Q) をこの順に通ります。金色の点を曲線に沿ってドラッグできます。`));
      const lo = Math.min(a, b), hi = Math.max(a, b), pad = Math.max(0.08, 0.12 * (hi - lo));
      const g = L.fig(L.h('div', '', c2), { x: [-8, 8], y: [Math.max(0, lo - pad), hi + pad], aspect: 0.78, maxH: 400, xlabel: tx`\(p\)`, ylabel: tx`\(M_p\)` });
      g.hline(lo, { c: 'muted', w: 1, dash: '4 3' }); g.hline(hi, { c: 'muted', w: 1, dash: '4 3' });
      if (hi - lo > 1e-9) {
        const wide = hi - lo > 0.3;
        g.text(-7.8, hi, tx`\(\max(a,b)\)`, { dy: wide ? 16 : -7, small: true, anchor: 'start' });
        g.text(7.8, lo, tx`\(\min(a,b)\)`, { dy: wide ? -8 : 16, small: true, anchor: 'end' });
      } else g.text(-7.8, hi, tx`\(\min(a,b)=\max(a,b)\)`, { dy: -8, small: true, anchor: 'start' });
      g.line(L.sample(-8, 8, 401, (t) => [t, powerMean([a, b], t)]), { c: 'c1', w: 2.6 });
      MEANS.forEach(([pp, nm]) => {
        const m = powerMean([a, b], pp);
        g.dot(pp, m, { c: 'c3', r: 4.5 });
        g.text(pp, m, tx`\(${nm}\)`, { dx: -7, dy: -8, small: true, anchor: 'end', c: 'c3' });
      });
      g.handle(p, Mp, { c: 'hl', label: T('the power p', '指数 p'), axis: 'x', onDrag: (x) => ctx.set('p', clamp(Math.round(x * 10) / 10, -8, 8)) });
      L.legend(ctx.host, [
        { c: 'c1', kind: 'fill', label: T(tx`four rectangles of area \(ab\)`, tx`面積 \(ab\) の長方形 4 枚`) },
        { c: 'c2', kind: 'fill', label: T(tx`the hole, area \((a-b)^2\)`, tx`穴（面積 \((a-b)^2\)）`) },
        { c: 'c1', label: T(tx`\(M_p\) against \(p\)`, tx`\(p\) に対する \(M_p\)`) },
        { c: 'c3', kind: 'dot', label: T('H, G, A, Q', 'H, G, A, Q') },
      ]);
      ctx.readout([
        { k: T(tx`harmonic \(\frac{2ab}{a+b}\)`, tx`調和平均 \(\frac{2ab}{a+b}\)`), v: tx`\(${nt(HM, 4)}\)` },
        { k: T(tx`geometric \(\sqrt{ab}\)`, tx`相乗平均 \(\sqrt{ab}\)`), v: tx`\(${nt(GM, 4)}\)`, tone: 'key' },
        { k: T(tx`arithmetic \(\frac{a+b}2\)`, tx`相加平均 \(\frac{a+b}2\)`), v: tx`\(${nt(AM, 4)}\)`, tone: 'key' },
        { k: T(tx`quadratic \(\sqrt{\frac{a^2+b^2}2}\)`, tx`二乗平均 \(\sqrt{\frac{a^2+b^2}2}\)`), v: tx`\(${nt(QM, 4)}\)` },
        { k: tx`\(M_{${nt(p, 1)}}\)`, v: tx`\(${nt(Mp, 4)}\)`, tone: 'good' },
        { k: tx`\(\bigl(\frac{a+b}2\bigr)^2-ab=\bigl(\frac{a-b}2\bigr)^2\)`, v: tx`\(${nt(AM * AM - a * b, 4)}\)` },
      ], Math.abs(a - b) < 1e-9
        ? T('With \\(a=b\\) the hole closes, the four rectangles are squares, and every power mean equals \\(a\\): the curve is flat. This is the only equality case.', '\\(a=b\\) では穴が閉じ、4 枚の長方形は正方形になり、すべてのべき平均が \\(a\\) に等しくなって曲線は平らになります。等号が成り立つのはこの場合だけです。')
        : T(tx`The square of side \(a+b\) has area \(4\cdot\text{AM}^2\) and the rectangles have \(4\cdot\text{GM}^2\); the orange hole is the difference. The hole shrinks as \(a\) and \(b\) approach each other, and so does the spread of the whole ladder \(\min\le H\le G\le A\le Q\le\max\).`, tx`一辺 \(a+b\) の正方形の面積は \(4\cdot\text{AM}^2\)、長方形の面積の合計は \(4\cdot\text{GM}^2\) で、オレンジの穴がその差です。\(a\) と \(b\) が近づくと穴は縮み、\(\min\le H\le G\le A\le Q\le\max\) の全体の幅も縮みます。`));
    },
  };
})();
