'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const seqA = (n, f) => { const a = new Array(n); for (let i = 0; i < n; i++) a[i] = f(i); return a; };

  /* ---------------- models (no DOM) ----------------
   * l^p norms on R^n: ||x||_p = (sum |x_i|^p)^(1/p), ||x||_inf = max |x_i|. For p >= 1 these are norms (Minkowski);
   * for 0 < p < 1 the unit ball is not convex and the triangle inequality fails.
   * Unit-ball sizes: area in R^2 = (2 G(1+1/p))^2 / G(1+2/p), volume in R^3 = (2 G(1+1/p))^3 / G(1+3/p).
   * Banach: a map with Lipschitz constant q < 1 on a complete space has one fixed point x*, and
   * d(x_n, x*) <= q^n d(x_0, x*) and d(x_n, x*) <= q^n d(x_0, x_1) / (1 - q).
   * Rationals are exact pairs of BigInts [num, den] with den > 0 and gcd 1; |x|_3 = 3^(-v_3(x)).
   */
  function pnorm(x, p) {
    let m = 0; for (const t of x) m = Math.max(m, Math.abs(t));
    if (m === 0 || p === Infinity) return m;
    let s = 0; for (const t of x) s += (Math.abs(t) / m) ** p;
    return m * s ** (1 / p);
  }
  const pdist = (x, y, p) => pnorm(x.map((t, i) => t - y[i]), p);
  // boundary of the planar unit ball, sampled radially (angles include the axes, so the spikes for p < 1 are hit)
  const ballCurve = (p, n = 720) => seqA(n + 1, (i) => { const t = (TAU * i) / n, u = [Math.cos(t), Math.sin(t)], r = 1 / pnorm(u, p); return [u[0] * r, u[1] * r]; });
  // a point of the unit sphere of l^p in R^3 in the direction with longitude u and latitude w
  const ballPoint = (u, w, p) => { const d = [Math.cos(w) * Math.cos(u), Math.cos(w) * Math.sin(u), Math.sin(w)], r = 1 / pnorm(d, p); return [d[0] * r, d[1] * r, d[2] * r]; };
  // Euclidean radius range of the l^p unit sphere in R^n: between 1 and n^(1/2 - 1/p)
  const radiusRange = (p, n) => { const c = n ** (0.5 - 1 / p); return [Math.min(1, c), Math.max(1, c)]; };
  // Lanczos gamma (g = 7, n = 9), accurate to about 1e-15 for positive arguments
  const LG = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  function gamma(z) {
    if (z < 0.5) return PI / (Math.sin(PI * z) * gamma(1 - z));
    z -= 1; let a = LG[0]; const t = z + 7.5;
    for (let i = 1; i < 9; i++) a += LG[i] / (z + i);
    return Math.sqrt(TAU) * t ** (z + 0.5) * Math.exp(-t) * a;
  }
  const area2 = (p) => (p === Infinity ? 4 : (2 * gamma(1 + 1 / p)) ** 2 / gamma(1 + 2 / p));
  const vol3 = (p) => (p === Infinity ? 8 : (2 * gamma(1 + 1 / p)) ** 3 / gamma(1 + 3 / p));

  /* contraction maps of the plane */
  const C0 = [0.35, -0.25];
  function makeMap(kind, q, th) {
    if (kind === 0) {
      const c = Math.cos(th), s = Math.sin(th);
      return { lip: q, f: ([x, y]) => { const dx = x - C0[0], dy = y - C0[1]; return [C0[0] + q * (c * dx - s * dy), C0[1] + q * (s * dx + c * dy)]; }, J: () => [[q * c, -q * s], [q * s, q * c]] };
    }
    // f(x, y) = (0.5 + q cos y, -0.3 + q sin x): Jacobian [[0, -q sin y], [q cos x, 0]], operator norm max(q|sin y|, q|cos x|) <= q
    return { lip: q, f: ([x, y]) => [0.5 + q * Math.cos(y), -0.3 + q * Math.sin(x)], J: ([x, y]) => [[0, -q * Math.sin(y)], [q * Math.cos(x), 0]] };
  }
  const orbit = (m, x0, n) => { const o = [x0.slice()]; for (let i = 0; i < n; i++) o.push(m.f(o[i])); return o; };
  // fixed point: damped Newton on g(x) = f(x) - x from a few starts; returns null if none is found
  function fixedPoint(m) {
    for (const s of [[0.5, -0.3], [0, 0], [1, 1], [-1, -1], [1.5, -1], [-1.5, 1]]) {
      let x = s.slice();
      for (let it = 0; it < 80; it++) {
        const fx = m.f(x), g = [fx[0] - x[0], fx[1] - x[1]], J = m.J(x);
        const a = J[0][0] - 1, b = J[0][1], c = J[1][0], d = J[1][1] - 1, det = a * d - b * c;
        if (Math.hypot(g[0], g[1]) < 1e-15) break;
        if (Math.abs(det) < 1e-12) break;
        let dx = (d * g[0] - b * g[1]) / det, dy = (-c * g[0] + a * g[1]) / det;
        const st = Math.hypot(dx, dy); if (st > 0.5) { dx *= 0.5 / st; dy *= 0.5 / st; }
        x = [x[0] - dx, x[1] - dy];
      }
      const fx = m.f(x); if (Math.hypot(fx[0] - x[0], fx[1] - x[1]) < 1e-12) return x;
    }
    return null;
  }
  // steps the a priori estimate needs to guarantee d(x_n, x*) <= eps
  const aprioriSteps = (q, d01, eps) => (q >= 1 ? Infinity : d01 <= eps * (1 - q) ? 0 : Math.ceil(Math.log((eps * (1 - q)) / d01) / Math.log(q)));
  // the largest stretch ratio |f(a)-f(b)|/|a-b| over random pairs in a box (a lower estimate of the Lipschitz constant)
  function lipEstimate(m, pairs = 4000, box = 2.2) {
    let s = 7, best = 0; const r = () => { s = (s * 16807) % 2147483647; return (s / 2147483647) * 2 * box - box; };
    for (let i = 0; i < pairs; i++) { const a = [r(), r()], h = 1e-3 * (1 + 10 * Math.abs(r())), t = r(), b = [a[0] + h * Math.cos(t), a[1] + h * Math.sin(t)]; const fa = m.f(a), fb = m.f(b); best = Math.max(best, Math.hypot(fa[0] - fb[0], fa[1] - fb[1]) / Math.hypot(a[0] - b[0], a[1] - b[1])); }
    return best;
  }

  /* exact rationals */
  const babs = (a) => (a < 0n ? -a : a);
  const gcd = (a, b) => { a = babs(a); b = babs(b); while (b) [a, b] = [b, a % b]; return a; };
  const rat = (n, d = 1n) => { if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d) || 1n; return [n / g, d / g]; };
  const rsub = (a, b) => rat(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
  const radd = (a, b) => rat(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
  const v3 = (n) => { if (n === 0n) return Infinity; n = babs(n); let k = 0; while (n % 3n === 0n) { n /= 3n; k++; } return k; };
  const toNum = (a) => { const s = Math.max(0, Math.max(a[0].toString().length, a[1].toString().length) - 300); const k = 10n ** BigInt(s); return Number(a[0] / k) / Number(a[1] / k); };
  const absR = (a) => Math.abs(toNum(a));
  const abs3 = (a) => (a[0] === 0n ? 0 : 3 ** (v3(a[1]) - v3(a[0])));
  const isqrt = (n) => { if (n < 2n) return n; let x = 1n << BigInt(Math.ceil(n.toString(2).length / 2)), y = (x + n / x) / 2n; while (y < x) { x = y; y = (x + n / x) / 2n; } return x; };
  const sqrt2trunc = (k) => rat(isqrt(2n * 10n ** BigInt(2 * k)), 10n ** BigInt(k));
  // continued-fraction convergents of sqrt 2: 1, 3/2, 7/5, 17/12, ... with p' = p + 2q, q' = p + q
  const pell = (k) => { let p = 1n, q = 1n; for (let i = 0; i < k; i++) [p, q] = [p + 2n * q, p + q]; return rat(p, q); };
  const SEQS = [
    (N) => seqA(N, (n) => pell(n)),
    (N) => { const out = []; let s = rat(0n); for (let k = 0; k < N; k++) { s = radd(s, rat(k % 2 ? -4n : 4n, BigInt(2 * k + 1))); out.push(s); } return out; },
    (N) => { const out = []; let s = 0n, p = 1n; for (let k = 0; k < N; k++) { s += p; p *= 3n; out.push(rat(s)); } return out; },
    (N) => seqA(N, (n) => pell(Math.min(n, 4))),
  ];
  const terms = (kind, N) => SEQS[kind](N);
  const METRICS = [
    (a, b) => absR(rsub(a, b)),
    (a, b) => abs3(rsub(a, b)),
    (a, b) => (a[0] === b[0] && a[1] === b[1] ? 0 : 1),
  ];
  const distMatrix = (A, mi) => A.map((a) => A.map((b) => METRICS[mi](a, b)));
  // tail diameter delta_k = max over k <= m, n < N of d(a_m, a_n)
  const tailDiam = (Dm) => { const N = Dm.length, out = new Array(N).fill(0); let cur = 0; for (let k = N - 1; k >= 0; k--) { for (let j = k; j < N; j++) cur = Math.max(cur, Dm[k][j]); out[k] = cur; } return out; };
  // the first index N whose tail (of at least minTail shown terms) has diameter below eps, or null
  const nEps = (td, eps, minTail = 4) => { const last = td.length - minTail; let k = last + 1; while (k > 0 && td[k - 1] < eps) k--; return k <= last ? k : null; };
  const ratTeX = (a) => (a[1] === 1n ? a[0].toString() : `${a[0] < 0n ? '-' : ''}\\tfrac{${babs(a[0])}}{${a[1]}}`);

  const M = { pell, sqrt2trunc, pnorm, pdist, ballCurve, ballPoint, radiusRange, gamma, area2, vol3, C0, makeMap, orbit, fixedPoint, aprioriSteps, lipEstimate, rat, rsub, radd, v3, absR, abs3, isqrt, terms, METRICS, distMatrix, tailDiam, nEps };
  (window.LabModels = window.LabModels || {})['metric-spaces'] = M;

  const r2 = (x) => Math.round(x * 100) / 100;
  const pTeX = (p) => fmt(p, p < 1 ? 2 : 1);

  /* ================= 1. unit balls of the l^p norms, in the plane and in space (3D) ================= */
  const cube = () => { const s = []; for (const a of [-1, 1]) for (const b of [-1, 1]) { s.push([[a, b, -1], [a, b, 1]], [[a, -1, b], [a, 1, b]], [[-1, a, b], [1, a, b]]); } return s; };
  const octa = () => { const V = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], s = []; for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) if (Math.abs(V[i][0] + V[j][0]) + Math.abs(V[i][1] + V[j][1]) + Math.abs(V[i][2] + V[j][2]) > 0.5) s.push([V[i], V[j]]); return s; };
  const RH = 2.05;   // radius of the sphere the direction handle lives on (outside the cube's corners at sqrt 3)
  const norm3 = (q) => { const r = Math.hypot(q[0], q[1], q[2]) || 1; return [q[0] / r, q[1] / r, q[2] / r]; };
  D['ms-balls'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const p = v.p, a = [v.ax, v.ay], b = [v.bx, v.by], s = [a[0] + b[0], a[1] + b[1]];
      if (!st.dir) st.dir = norm3([0.55, -0.62, 0.56]);
      const u = st.dir, ru = 1 / pnorm(u, p), [rmin, rmax] = radiusRange(p, 3);
      st.cur = { p, rmin, rmax };
      const na = pnorm(a, p), nb = pnorm(b, p), ns = pnorm(s, p), R = na + nb, okT = ns <= R + 1e-12;
      L.setText(st.cap1, T(tx`The unit ball \(\{x\in\mathbb R^3:\lVert x\rVert_p\le1\}\) of \(\lVert x\rVert_p=(|x_1|^p+|x_2|^p+|x_3|^p)^{1/p}\), inside the cube of \(\ell^\infty\) and around the octahedron of \(\ell^1\) (grey edges). Colour is Euclidean distance from the centre. Drag the gold handle to choose a direction \(u\): the orange point is where the ray meets the sphere, at Euclidean distance \(1/\lVert u\rVert_p\).`, tx`\(\lVert x\rVert_p=(|x_1|^p+|x_2|^p+|x_3|^p)^{1/p}\) の単位球 \(\{x\in\mathbb R^3:\lVert x\rVert_p\le1\}\) です。灰色の辺は \(\ell^\infty\) の立方体と \(\ell^1\) の正八面体で、単位球はその間にあります。色は中心からのユークリッド距離です。金色のハンドルをドラッグして方向 \(u\) を選ぶと、オレンジの点が半直線と球面の交点を示します。その点までのユークリッド距離は \(1/\lVert u\rVert_p\) です。`));
      L.setText(st.cap2, T(tx`The slice \(x_3=0\): the unit ball of \(\ell^p\) in the plane (blue), with the \(\ell^1\), \(\ell^2\) and \(\ell^\infty\) balls dashed. Drag \(a\) and \(b\). The triangle inequality \(\lVert a+b\rVert_p\le\lVert a\rVert_p+\lVert b\rVert_p\) says the orange point \(a+b\) stays inside the dashed orange ball of radius \(\lVert a\rVert_p+\lVert b\rVert_p\).`, tx`断面 \(x_3=0\) です。平面での \(\ell^p\) の単位球（青）と、\(\ell^1\)、\(\ell^2\)、\(\ell^\infty\) の球（破線）を描いています。\(a\) と \(b\) をドラッグしてください。三角不等式 \(\lVert a+b\rVert_p\le\lVert a\rVert_p+\lVert b\rVert_p\) は、オレンジの点 \(a+b\) が半径 \(\lVert a\rVert_p+\lVert b\rVert_p\) のオレンジの破線の球の中にとどまることを意味します。`));
      st.g2.replaceChildren();
      const f = L.fig(st.g2, { x: [-2.4, 2.4], y: [-2.4, 2.4], equal: true, maxH: 440, xlabel: tx`\(x_1\)`, ylabel: tx`\(x_2\)` });
      const BC = ballCurve(p);
      f.line(ballCurve(1, 8), { c: 'muted', dash: '4 3', w: 1.2 });
      f.line(ballCurve(2, 180), { c: 'muted', dash: '4 3', w: 1.2 });
      f.line([[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]], { c: 'muted', dash: '4 3', w: 1.2 });
      f.poly(BC, { c: 'c1', fill: true, fo: 0.2, w: 2.4 });
      f.line(BC.map(([x, y]) => [x * R, y * R]), { c: 'c2', dash: '6 4', w: 1.6 });
      f.arrow([0, 0], a, { c: 'ink', w: 1.8 });
      f.arrow(a, s, { c: 'ink', w: 1.4, dash: '4 3' });
      f.arrow([0, 0], s, { c: 'c2', w: 2.2 });
      f.dot(s[0], s[1], { c: okT ? 'c2' : 'neg', r: 6 });
      f.text(s[0], s[1], tx`\(a+b\)`, { c: 'c2', dx: 9, dy: -8 });
      const drag = (kx, ky) => (x, y) => { ctx.set(kx, clamp(r2(x), -1.2, 1.2), true); ctx.set(ky, clamp(r2(y), -1.2, 1.2)); };
      f.text(a[0], a[1], tx`\(a\)`, { c: 'ink', dx: -14, dy: -10 });
      f.text(b[0], b[1], tx`\(b\)`, { c: 'ink', dx: -14, dy: -10 });
      f.handle(a[0], a[1], { c: 'hl', label: T('point a', '点 a'), bounds: [-1.2, 1.2, -1.2, 1.2], onDrag: drag('ax', 'ay') });
      f.handle(b[0], b[1], { c: 'hl', label: T('point b', '点 b'), bounds: [-1.2, 1.2, -1.2, 1.2], onDrag: drag('bx', 'by') });
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c1', kind: 'fill', label: T(tx`unit ball of \(\ell^p\)`, tx`\(\ell^p\) の単位球`) }, { c: 'muted', dash: true, label: T(tx`\(\ell^1\), \(\ell^2\), \(\ell^\infty\) balls`, tx`\(\ell^1\)、\(\ell^2\)、\(\ell^\infty\) の球`) }, { c: 'c2', dash: true, label: T(tx`ball of radius \(\lVert a\rVert_p+\lVert b\rVert_p\)`, tx`半径 \(\lVert a\rVert_p+\lVert b\rVert_p\) の球`) }, { c: 'hl', kind: 'dot', label: T('handles', 'ハンドル') }]);
      ctx.readout([
        { k: tx`\(p\)`, v: pTeX(p), tone: 'key' },
        { k: tx`\(\lVert a\rVert_p,\ \lVert b\rVert_p\)`, v: tx`\(${fmt(na, 3)},\ ${fmt(nb, 3)}\)` },
        { k: T(tx`triangle: \(\lVert a+b\rVert_p\) vs \(\lVert a\rVert_p+\lVert b\rVert_p\)`, tx`三角不等式：\(\lVert a+b\rVert_p\) と \(\lVert a\rVert_p+\lVert b\rVert_p\)`), v: tx`\(${fmt(ns, 3)}\ ${okT ? '\\le' : '>'}\ ${fmt(R, 3)}\)`, tone: okT ? 'good' : 'warn' },
        { k: T(tx`area of the planar ball \(\frac{4\Gamma(1+1/p)^2}{\Gamma(1+2/p)}\)`, tx`平面の球の面積 \(\frac{4\Gamma(1+1/p)^2}{\Gamma(1+2/p)}\)`), v: fmt(area2(p), 4) },
        { k: T(tx`volume in \(\mathbb R^3\), \(\frac{8\Gamma(1+1/p)^3}{\Gamma(1+3/p)}\)`, tx`\(\mathbb R^3\) での体積 \(\frac{8\Gamma(1+1/p)^3}{\Gamma(1+3/p)}\)`), v: fmt(vol3(p), 4) },
        { k: T(tx`radius along \(u\), \(1/\lVert u\rVert_p\)`, tx`\(u\) 方向の半径 \(1/\lVert u\rVert_p\)`), v: fmt(ru, 4) },
      ], p < 1
        ? T(tx`For \(p<1\) the ball is not convex, and that is exactly when the triangle inequality can fail: take \(a=(1,0)\), \(b=(0,1)\), then \(\lVert a+b\rVert_p=2^{1/p}>2\). The formula still gives a distance-like number, but not a metric.`, tx`\(p<1\) では球が凸でなくなり、まさにそのとき三角不等式が破れえます。\(a=(1,0)\)、\(b=(0,1)\) とすると \(\lVert a+b\rVert_p=2^{1/p}>2\) です。式は距離のような数を与えますが、距離関数にはなりません。`)
        : T(tx`For \(p\ge1\) the ball is convex and the triangle inequality always holds (Minkowski). The balls are nested, \(B_1\subset B_p\subset B_\infty\), which is why all these norms give the same convergent sequences.`, tx`\(p\ge1\) では球は凸で、三角不等式はいつも成り立ちます（ミンコフスキーの不等式）。球は \(B_1\subset B_p\subset B_\infty\) と入れ子になっていて、そのため、どのノルムでも収束する点列は同じになります。`));
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.95 : 0.86, maxH: 520, camera: [4.3, -5.4, 3.6], target: [0, 0, 0], fov: 33,
        label: T('3D unit ball of an l-p norm. Drag to rotate; drag the gold handle to choose a direction.', 'ℓp ノルムの 3D 単位球。ドラッグで回転し、金色のハンドルで方向を選べます。'),
        init(S) {
          st.flat = false; st.S = S; st.pKey = null;
          const colour = (uu, w, pt) => { const c = st.cur, r = Math.hypot(pt[0], pt[1], pt[2]); return S.cmap.seq(c.rmax - c.rmin < 1e-6 ? 0.5 : (r - c.rmin) / (c.rmax - c.rmin)); };
          st.colourFn = colour;
          st.surf = S.surface((uu, w) => ballPoint(uu, w, st.cur.p), { u: [-PI, PI], v: [-PI / 2, PI / 2], nu: 144, nv: 72, colour, rough: 0.34, coat: 0.5 });
          S.lines(cube(), { c: 'muted', opacity: 0.75, w: 1.4 });
          S.lines(octa(), { c: 'muted', opacity: 0.6, w: 1.2 });
          st.equator = S.lines([], { c: 'ink', opacity: 0.9, w: 2.2 });
          st.ray = S.lines([], { c: 'ink', opacity: 0.8, w: 1.4 });
          st.hit = S.sphere([0, 0, 0], 0.065, { c: 'c2' });
          st.hdl = S.handle(st.dir.map((x) => x * RH), { c: 'hl', r: 0.085, sphere: [[0, 0, 0], RH], label: tx`\(u\)`, onDrag: (q) => { st.dir = norm3([q.x, q.y, q.z]); ctx.redraw(); return st.dir.map((x) => x * RH); } });
          st.hdl.castShadow = false;
          S.fitStage?.();
        },
        update(S) {
          const c = st.cur;
          if (st.pKey !== c.p) {
            st.pKey = c.p;
            st.surf.update((uu, w) => ballPoint(uu, w, c.p), st.colourFn);
            const eq = ballCurve(c.p, 360).map(([x, y]) => [x, y, 0]), segs = [];
            for (let i = 0; i + 1 < eq.length; i++) segs.push([eq[i], eq[i + 1]]);
            st.equator.update(segs);
          }
          const d = st.dir, rr = 1 / pnorm(d, c.p), hp = d.map((x) => x * RH);
          st.ray.update([[[0, 0, 0], hp]]); st.hit.at(d.map((x) => x * rr)); st.hdl.at(hp);
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const cap = L.h('p', 'lab-cap', st.v3); L.setText(cap, T(tx`Seen from above: the level curves of the ball at heights \(|x_3|=0,0.25,\dots,0.75\), each a copy of the planar ball scaled by \((1-|x_3|^p)^{1/p}\).`, tx`上から見た図です。高さ \(|x_3|=0,0.25,\dots,0.75\) での球の等高線で、それぞれ平面の球を \((1-|x_3|^p)^{1/p}\) 倍した形です。`));
          const g = L.fig(st.v3, { x: [-1.3, 1.3], y: [-1.3, 1.3], equal: true, maxH: 400, xlabel: tx`\(x_1\)`, ylabel: tx`\(x_2\)` });
          g.line([[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]], { c: 'muted', dash: '4 3', w: 1.2 });
          for (const z of [0, 0.25, 0.5, 0.75]) { const k = (1 - z ** p) ** (1 / p); g.line(BC.map(([x, y]) => [x * k, y * k]), { c: 'c1', w: 2 - 1.6 * z, op: 1 - 0.6 * z }); }
        },
      });
    },
  };

  /* ================= 2. Banach's fixed-point theorem ================= */
  const LOGLO = -8, LOGHI = 2;
  const lg = (d) => (d > 0 ? Math.log10(d) : -Infinity);
  D['ms-contraction'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const kind = Math.round(v.map), q = v.q, th = (v.theta * PI) / 180, n = Math.round(v.n), x0 = [v.x0, v.y0];
      const m = makeMap(kind, q, th), O = orbit(m, x0, n), xs = fixedPoint(m);
      const d01 = Math.hypot(O[1][0] - O[0][0], O[1][1] - O[0][1]);
      const dist = O.map((x) => (xs ? Math.hypot(x[0] - xs[0], x[1] - xs[1]) : NaN));
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, kind === 0
        ? T(tx`The map \(f(x)=c+qR_\theta(x-c)\) turns the plane by \(\theta\) about \(c\) and shrinks every distance by the factor \(q\). The teal squares are the images \(f^k(Q)\) of the square \(Q=[-2,2]^2\). Drag the gold start \(x_0\): its orbit \(x_{k+1}=f(x_k)\) always ends at the same point.`, tx`写像 \(f(x)=c+qR_\theta(x-c)\) は平面を \(c\) のまわりに \(\theta\) だけ回し、すべての距離を \(q\) 倍に縮めます。緑の四角形は正方形 \(Q=[-2,2]^2\) の像 \(f^k(Q)\) です。金色の出発点 \(x_0\) をドラッグしてください。軌道 \(x_{k+1}=f(x_k)\) は、いつも同じ点に行き着きます。`)
        : T(tx`The map \(f(x,y)=(0.5+q\cos y,\,-0.3+q\sin x)\) is not linear, but its Jacobian has operator norm at most \(q\), so it shrinks distances by at least that factor. The teal curves are the images \(f^k(Q)\) of the square \(Q=[-2,2]^2\). Drag the gold start \(x_0\).`, tx`写像 \(f(x,y)=(0.5+q\cos y,\,-0.3+q\sin x)\) は線形ではありませんが、ヤコビ行列の作用素ノルムが \(q\) 以下なので、距離を少なくともその割合で縮めます。緑の曲線は正方形 \(Q=[-2,2]^2\) の像 \(f^k(Q)\) です。金色の出発点 \(x_0\) をドラッグしてください。`));
      const f = L.fig(c1, { x: [-2.3, 2.3], y: [-2.3, 2.3], equal: true, maxH: 430, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
      const sq = []; for (let i = 0; i <= 200; i++) { const t = (i / 200) * 4, e = Math.floor(Math.min(t, 3.9999)), w = t - e; sq.push(e === 0 ? [-2 + 4 * w, -2] : e === 1 ? [2, -2 + 4 * w] : e === 2 ? [2 - 4 * w, 2] : [-2, 2 - 4 * w]); }
      let img = sq; for (let k = 0; k <= 5; k++) { f.line(img, { c: 'c3', w: k === 0 ? 1.4 : 1.6, op: k === 0 ? 0.55 : 0.95 - 0.1 * k, dash: k === 0 ? '4 3' : undefined, layer: 'under' }); img = img.map(m.f); }
      if (xs) { f.circle(xs[0], xs[1], 0.09, { c: 'c2', w: 2.2 }); f.text(xs[0], xs[1], tx`\(x^*\)`, { c: 'c2', dx: 14, dy: 24, layer: 'main' }); }
      L.h('p', 'lab-cap', c2, T(tx`The distance \(d(x_k,x^*)\) on a logarithmic scale. A contraction pulls it down at least as fast as the line \(q^k d(x_0,x^*)\); the dashed orange line is the bound \(\frac{q^k}{1-q}d(x_0,x_1)\), which can be computed before \(x^*\) is known.`, tx`距離 \(d(x_k,x^*)\) を対数目盛で描いています。縮小写像はこれを少なくとも直線 \(q^k d(x_0,x^*)\) と同じ速さで引き下げます。オレンジの破線は上界 \(\frac{q^k}{1-q}d(x_0,x_1)\) で、\(x^*\) を知る前に計算できます。`));
      const ticksY = []; for (let e = LOGLO; e <= LOGHI; e += 2) ticksY.push([e, e === 0 ? '1' : e === 2 ? '100' : `10${String(e).replace('-', '⁻').replace(/\d/g, (c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c])}`]);
      const g = L.fig(c2, { x: [-0.5, n + 0.5], y: [LOGLO, LOGHI], aspect: 0.8, maxH: 400, xlabel: T(tx`step \(k\)`, tx`ステップ \(k\)`), ylabel: tx`\(d(x_k,x^*)\)`, ticksY });
      const cl = (y) => clamp(y, LOGLO, LOGHI);
      if (q < 1 && d01 > 0) g.line(seqA(n + 1, (k) => [k, cl(lg((q ** k * d01) / (1 - q)))]), { c: 'c2', dash: '6 4', w: 1.8 });
      if (xs && dist[0] > 0) g.line(seqA(n + 1, (k) => [k, cl(lg(q ** k * dist[0]))]), { c: 'c3', dash: '3 3', w: 1.6 });
      if (xs) dist.forEach((d, k) => { const y = lg(d); g.dot(k, cl(y), { c: 'c1', r: 3.6, hollow: !(y > LOGLO && y < LOGHI), layer: 'main' }); });
      const rate = Math.max(4, n / 3.2), dur = n / rate;
      const draw = (kk) => {
        f.clear('over'); g.clear('over');
        for (let i = 0; i < kk; i++) f.seg(O[i], O[i + 1], { c: 'c1', w: 1.5, layer: 'over' });
        for (let i = 1; i <= kk; i++) f.dot(O[i][0], O[i][1], { c: 'c1', r: 3, layer: 'over' });
        f.dot(O[kk][0], O[kk][1], { c: 'hl', r: 5.5, layer: 'over' });
        if (xs) g.dot(kk, cl(lg(dist[kk])), { c: 'hl', r: 5.5, layer: 'over' });
      };
      f.text(x0[0], x0[1], tx`\(x_0\)`, { c: 'ink', dx: -18, dy: -10, layer: 'main' });
      f.handle(x0[0], x0[1], { c: 'hl', label: T('start point', '出発点'), bounds: [-2.2, 2.2, -2.2, 2.2], onDrag: (x, y) => { ctx.set('x0', clamp(r2(x), -2.2, 2.2), true); ctx.set('y0', clamp(r2(y), -2.2, 2.2)); } });
      ctx.state.anim = L.animator(c1, (dt, t, lb) => {
        const kk = clamp(Math.floor(t * rate), 0, n); draw(kk);
        L.setText(lb, T(tx`\(k=${kk}\)`, tx`\(k=${kk}\)`));
        return t < dur;
      }, { autoplay: false, once: true, initialT: dur + 1, duration: dur, playLabel: T('Iterate', '反復する') });
      L.legend(ctx.host, [{ c: 'c1', kind: 'dot', label: T(tx`orbit \(x_k\) and \(d(x_k,x^*)\)`, tx`軌道 \(x_k\) と \(d(x_k,x^*)\)`) }, { c: 'c3', label: T(tx`images \(f^k(Q)\); line \(q^kd(x_0,x^*)\)`, tx`像 \(f^k(Q)\)、直線 \(q^kd(x_0,x^*)\)`) }, { c: 'c2', dash: true, label: T(tx`fixed point \(x^*\); bound \(\frac{q^k}{1-q}d(x_0,x_1)\)`, tx`不動点 \(x^*\)、上界 \(\frac{q^k}{1-q}d(x_0,x_1)\)`) }]);
      const need = aprioriSteps(q, d01, 1e-6), dn = dist[n];
      ctx.readout([
        { k: T(tx`Lipschitz constant \(q\)`, tx`リプシッツ定数 \(q\)`), v: fmt(q, 2), tone: q < 1 ? 'key' : 'warn' },
        { k: T(tx`fixed point \(x^*\)`, tx`不動点 \(x^*\)`), v: xs ? tx`\((${fmt(xs[0], 4)},\ ${fmt(xs[1], 4)})\)` : T('none found', '見つかりません') },
        { k: tx`\(d(x_0,x_1)\)`, v: fmt(d01, 4) },
        { k: T(tx`\(d(x_n,x^*)\) after \(n=${n}\) steps`, tx`\(n=${n}\) ステップ後の \(d(x_n,x^*)\)`), v: xs ? fmt(dn, 3) : '?', tone: xs && dn < 1e-3 ? 'good' : undefined },
        { k: T(tx`bound \(\frac{q^n}{1-q}d(x_0,x_1)\)`, tx`上界 \(\frac{q^n}{1-q}d(x_0,x_1)\)`), v: q < 1 ? fmt((q ** n * d01) / (1 - q), 3) : '∞' },
        { k: T(tx`steps that guarantee error \(\le10^{-6}\)`, tx`誤差 \(\le10^{-6}\) を保証するステップ数`), v: Number.isFinite(need) ? String(need) : '∞' },
      ], q >= 1
        ? T(tx`With \(q\ge1\) the map is not a contraction and the theorem promises nothing. ${kind === 0 ? (q === 1 ? 'At \\(q=1\\) the orbit circles \\(c\\) for ever.' : 'For \\(q>1\\) the orbit spirals away from \\(c\\).') : 'This particular map may still settle down, but no step count can be promised in advance.'}`, tx`\(q\ge1\) では写像は縮小写像でなく、定理は何も保証しません。${kind === 0 ? (q === 1 ? '\\(q=1\\) では軌道は \\(c\\) のまわりを回り続けます。' : '\\(q>1\\) では軌道は \\(c\\) から渦を巻いて離れていきます。') : 'この写像は落ち着くこともありますが、必要なステップ数を前もって保証することはできません。'}`)
        : T(tx`Every start gives the same limit, and the error shrinks at least by the factor \(q\) at each step. The proof is the estimate on the right: the orbit is a Cauchy sequence, and completeness of \(\mathbb R^2\) supplies its limit.`, tx`どの出発点からも同じ極限に行き着き、誤差は各ステップで少なくとも \(q\) 倍に縮みます。証明は右の評価そのものです。軌道はコーシー列になり、\(\mathbb R^2\) の完備性がその極限を与えます。`));
    },
  };

  /* ================= 3. completeness: one sequence of rationals, three metrics ================= */
  const SEQINFO = [
    { a: [tx`a_0=1,\ a_{n+1}=\frac{p_n+2q_n}{p_n+q_n}\text{ for }a_n=\frac{p_n}{q_n}`, tx`a_0=1,\ a_n=\frac{p_n}{q_n}\text{ に対して }a_{n+1}=\frac{p_n+2q_n}{p_n+q_n}`], lim: [tx`\(\sqrt2\notin\mathbb Q\)`, 'none', 'none'] },
    { a: [tx`a_n=4\sum_{k=0}^{n}\frac{(-1)^k}{2k+1}`, tx`a_n=4\sum_{k=0}^{n}\frac{(-1)^k}{2k+1}`], lim: [tx`\(\pi\notin\mathbb Q\)`, 'none', 'none'] },
    { a: [tx`a_n=\sum_{k=0}^{n}3^k`, tx`a_n=\sum_{k=0}^{n}3^k`], lim: ['diverges', tx`\(-\tfrac12\in\mathbb Q\)`, 'none'] },
    { a: [tx`a_n=c_{\min(n,4)}\text{, the convergents of }\sqrt2\text{ stopped at }c_4=\tfrac{41}{29}`, tx`a_n=c_{\min(n,4)}\text{（}\sqrt2\text{ の近似分数を }c_4=\tfrac{41}{29}\text{ で止めた列）}`], lim: [tx`\(\tfrac{41}{29}\)`, tx`\(\tfrac{41}{29}\)`, tx`\(\tfrac{41}{29}\)`] },
  ];
  const limText = (s) => (s === 'none' ? T('not Cauchy', 'コーシー列でない') : s === 'diverges' ? T(tx`not Cauchy (\(a_n\to\infty\))`, tx`コーシー列でない（\(a_n\to\infty\)）`) : s);
  const TLO = -9, THI = 3;
  const cache = {};
  function seqData(kind, N) {
    const key = kind + ':' + N; if (cache[key]) return cache[key];
    const A = terms(kind, N), Dm = [0, 1, 2].map((mi) => distMatrix(A, mi)), td = Dm.map(tailDiam);
    return (cache[key] = { A, Dm, td });
  }
  D['ms-completeness'] = {
    render(ctx, v) {
      const kind = Math.round(v.seq), N = Math.round(v.n), e = v.e, eps = 10 ** e, info = SEQINFO[kind];
      const { A, Dm, td } = seqData(kind, N), Ns = td.map((t) => nEps(t, eps));
      const names = [
        [T(tx`usual distance \(|a_m-a_n|\)`, tx`通常の距離 \(|a_m-a_n|\)`), 'c1'],
        [T(tx`3-adic distance \(|a_m-a_n|_3\)`, tx`3 進距離 \(|a_m-a_n|_3\)`), 'c3'],
        [T(tx`discrete distance \(d(a_m,a_n)\in\{0,1\}\)`, tx`離散距離 \(d(a_m,a_n)\in\{0,1\}\)`), 'c4'],
      ];
      L.h('p', 'lab-cap', ctx.host, T(tx`The sequence \(${info.a[0]}\), every term a rational number. Each square shows the distance between term \(m\) (across) and term \(n\) (up): the stronger the blue, the larger the distance, and cells closer than \(\varepsilon\) take the background colour. A sequence is Cauchy when, for every \(\varepsilon\), the whole upper-right corner beyond some \(N\) fades to the background; the gold square marks that corner for the current \(\varepsilon\).`, tx`数列 \(${info.a[1]}\) で、どの項も有理数です。各正方形は、第 \(m\) 項（横）と第 \(n\) 項（縦）の距離を表します。青が濃いほど距離が大きく、\(\varepsilon\) より近い組のセルは背景の色になります。どんな \(\varepsilon\) に対しても、ある \(N\) より先の右上の角全体が背景の色に消えるとき、数列はコーシー列です。金色の正方形は、現在の \(\varepsilon\) に対するその角を示します。`));
      const row = L.h('div', 'lab-row', ctx.host);
      [0, 1, 2].forEach((mi) => {
        const col = L.h('div', 'lab-col', row); const cap = L.h('p', 'lab-cap', col); L.setText(cap, names[mi][0]);
        const f = L.fig(col, { x: [-0.5, N - 0.5], y: [-0.5, N - 0.5], equal: true, grid: false, maxH: 250, xlabel: tx`\(m\)`, ylabel: tx`\(n\)` });
        const M2 = Dm[mi];
        f.raster((x, y) => { const i = clamp(Math.round(x), 0, N - 1), j = clamp(Math.round(y), 0, N - 1), d = M2[i][j]; return d < eps ? 0 : 0.28 + 0.72 * clamp((lg(d) - e) / 9, 0, 1); }, { cmap: 'seq', pixel: true });
        const K = Ns[mi]; if (K !== null) f.rect(K - 0.5, K - 0.5, N - K, N - K, { c: 'hl', w: 2.6, fill: false });
      });
      L.h('p', 'lab-cap', ctx.host, T(tx`The tail diameter \(\delta_k=\max_{k\le m,n<${N}}d(a_m,a_n)\) for the three metrics, on a logarithmic scale; it must tend to 0 for a Cauchy sequence. Drag the gold line to change \(\varepsilon\). Hollow points are off the scale (a value of 0 sits on the bottom edge).`, tx`3 つの距離について、尾部の直径 \(\delta_k=\max_{k\le m,n<${N}}d(a_m,a_n)\) を対数目盛で描いています。コーシー列ならこれは 0 に近づかなければなりません。金色の線をドラッグすると \(\varepsilon\) が変わります。白抜きの点は目盛の外の値です（値 0 は下端に置いています）。`));
      const ticksY = []; for (let t = TLO; t <= THI; t += 3) ticksY.push([t, t === 0 ? '1' : `10${String(t).replace('-', '⁻').replace(/\d/g, (c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c])}`]);
      const ticksX = []; for (let k = 0; k <= N - 2; k += N <= 12 ? 1 : 2) ticksX.push([k, String(k)]);
      const g = L.fig(ctx.host, { x: [-0.5, N - 1.5], y: [TLO, THI], aspect: 0.36, maxH: 260, xlabel: tx`\(k\)`, ylabel: tx`\(\delta_k\)`, ticksX, ticksY });
      [0, 1, 2].forEach((mi) => {
        const tdm = td[mi].slice(0, N - 1), pts = tdm.map((d, k) => [k, clamp(lg(d), TLO, THI)]);
        g.line(pts, { c: names[mi][1], w: 1.8, op: 0.85 });
        tdm.forEach((d, k) => { const y = lg(d); g.dot(k, clamp(y, TLO, THI), { c: names[mi][1], r: 3.2, hollow: !(y > TLO && y < THI) }); });
      });
      g.hline(e, { c: 'hl', w: 2 });
      g.text(N - 1.5, e, tx`\(\varepsilon\)`, { c: 'hl', anchor: 'end', dx: -4, dy: -6 });
      g.handle(N * 0.12, e, { c: 'hl', axis: 'y', bounds: [N * 0.12, N * 0.12, -6, 0], label: T('tolerance', '許容誤差'), onDrag: (x, y) => ctx.set('e', clamp(Math.round(y * 2) / 2, -6, 0)) });
      L.legend(ctx.host, [{ c: 'c1', label: T('usual', '通常') }, { c: 'c3', label: T('3-adic', '3 進') }, { c: 'c4', label: T('discrete', '離散') }, { c: 'hl', label: tx`\(\varepsilon\)` }]);
      const first = A.slice(0, 4).map(ratTeX).join(',\\ ');
      const nTxt = (K) => (K === null ? T(tx`no \(N\) among the shown terms`, tx`表示した項の中に \(N\) なし`) : tx`\(N=${K}\)`);
      ctx.readout([
        { k: tx`\(\varepsilon\)`, v: tx`\(10^{${fmt(e, 1)}}\)`, tone: 'key' },
        { k: T('first terms', '最初の項'), v: tx`\(${first},\ \dots\)` },
        ...[0, 1, 2].map((mi) => ({ k: T([tx`usual: \(N\) for \(\varepsilon\); limit`, tx`3-adic: \(N\) for \(\varepsilon\); limit`, tx`discrete: \(N\) for \(\varepsilon\); limit`][mi], [tx`通常：\(\varepsilon\) に対する \(N\)、極限`, tx`3 進：\(\varepsilon\) に対する \(N\)、極限`, tx`離散：\(\varepsilon\) に対する \(N\)、極限`][mi]), v: `${nTxt(Ns[mi])}; ${limText(info.lim[mi])}`, tone: Ns[mi] !== null ? 'good' : 'warn' })),
      ], [
        T(tx`In the usual metric the convergents of \(\sqrt2\) are Cauchy, since \(|a_n-a_{n+1}|=1/(q_nq_{n+1})\), yet no rational number is their limit: that is the hole in \(\mathbb Q\) the real numbers fill. In the 3-adic metric the same gap \(1/(q_nq_{n+1})\) has size at least 1, so the terms are not Cauchy at all; in the discrete metric only eventually constant sequences are.`, tx`通常の距離では \(|a_n-a_{n+1}|=1/(q_nq_{n+1})\) なので、\(\sqrt2\) の近似分数の列はコーシー列ですが、その極限になる有理数はありません。これが \(\mathbb Q\) の穴で、実数がそれを埋めます。3 進距離では同じ差 \(1/(q_nq_{n+1})\) の大きさが 1 以上なので、項はそもそもコーシー列でありません。離散距離でコーシー列になるのは、いずれ一定になる列だけです。`),
        T(tx`The Leibniz sums converge to \(\pi\) in \(\mathbb R\), slowly: the error after \(n\) terms is about \(1/n\). In the 3-adic metric every denominator divisible by 3 makes a term large, so the sums never settle.`, tx`ライプニッツの和は \(\mathbb R\) で \(\pi\) にゆっくり収束し、\(n\) 項後の誤差はおよそ \(1/n\) です。3 進距離では、3 で割り切れる分母が出るたびに項が大きくなるので、和は落ち着きません。`),
        T(tx`The sums \(1+3+9+\cdots\) run off to infinity on the real line, but 3-adically \(|a_n-(-\tfrac12)|_3=3^{-(n+1)}\to0\): the same rationals converge to \(-\tfrac12\). Whether a sequence is Cauchy depends on the metric, not on the numbers.`, tx`和 \(1+3+9+\cdots\) は実数直線では無限大へ発散しますが、3 進的には \(|a_n-(-\tfrac12)|_3=3^{-(n+1)}\to0\) で、同じ有理数が \(-\tfrac12\) に収束します。コーシー列かどうかは数そのものではなく、距離で決まります。`),
        T(tx`An eventually constant sequence is Cauchy in every metric, and it is the only kind that is Cauchy in the discrete metric. That is why every discrete space is complete.`, tx`いずれ一定になる数列は、どの距離でもコーシー列です。離散距離でコーシー列になるのはこの種類だけなので、離散空間はつねに完備です。`),
      ][kind]);
    },
  };
})();
