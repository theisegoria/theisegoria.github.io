'use strict';
/* Lattices and the geometry of numbers.
 *  1. Minkowski's convex body theorem. The half body K/2 is folded into one fundamental cell P by reducing modulo the
 *     lattice; the pieces have total area area(K)/4, so once area(K) > 4 det L two of them overlap. A point c in the
 *     overlap gives p = c - l1 and q = c - l2 in K/2 with p - q = l2 - l1 a nonzero lattice point, and p - q is the
 *     midpoint of 2p and -2q, both in K, so it lies in K. The pieces overlap exactly when K contains a nonzero lattice
 *     point (K/2 - K/2 = K). Applied to L = {(a, b): b = u a mod p}, u^2 = -1 mod p, and the disc a^2 + b^2 < 2p it
 *     writes every prime p = 1 mod 4 as a sum of two squares.
 *  2. Lagrange-Gauss reduction: swap so |b1| <= |b2|, subtract the nearest integer multiple m = round(b1.b2/|b1|^2) of b1
 *     from b2, repeat while b2 got shorter. The output satisfies |b1| <= |b2| and |b1.b2| <= |b1|^2/2, so b1 is a shortest
 *     vector and tau = b2/b1 lies in the fundamental domain |Re tau| <= 1/2, |tau| >= 1 of SL2(Z).
 *  3. Sphere packings from lattices (simple cubic, BCC, FCC) and the non-lattice HCP, built from layers. Density is the
 *     ball volume over the volume per sphere, which is also the volume of the Voronoi cell, computed here by intersecting
 *     the half spaces x.q <= |q|^2/2 of the neighbours q.
 */
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, clamp = L.clamp, D = window.LabDefs = window.LabDefs || {};
  const tx = String.raw, TAU = 2 * Math.PI, DEG = Math.PI / 180, S3 = Math.sqrt(3);

  /* ---------------- plane lattices ---------------- */
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
  const cross = (a, b) => a[0] * b[1] - a[1] * b[0];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const mul = (k, a) => [k * a[0], k * a[1]];
  const len = (a) => Math.hypot(a[0], a[1]);
  const comb = (i, j, b1, b2) => [i * b1[0] + j * b2[0], i * b1[1] + j * b2[1]];
  // lattice coordinates (s, t) of x in the basis b1, b2
  const coords = (x, b1, b2) => { const d = cross(b1, b2); return [cross(x, b2) / d, cross(b1, x) / d]; };
  function polyArea(P) { let s = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; s += p[0] * q[1] - q[0] * p[1]; } return s / 2; }
  function centroid(P) { let x = 0, y = 0; for (const p of P) { x += p[0]; y += p[1]; } return [x / P.length, y / P.length]; }
  // Sutherland-Hodgman: clip a polygon by a convex polygon listed counter-clockwise
  function clipPoly(subject, clipper) {
    let out = subject;
    for (let i = 0; i < clipper.length && out.length; i++) {
      const A = clipper[i], B = clipper[(i + 1) % clipper.length], ex = B[0] - A[0], ey = B[1] - A[1];
      const side = (p) => ex * (p[1] - A[1]) - ey * (p[0] - A[0]);
      const inp = out; out = [];
      for (let j = 0; j < inp.length; j++) {
        const P = inp[j], Q = inp[(j + 1) % inp.length], dp = side(P), dq = side(Q);
        if (dp >= -1e-12) out.push(P);
        if ((dp >= -1e-12) !== (dq >= -1e-12)) { const t = dp / (dp - dq); out.push([P[0] + t * (Q[0] - P[0]), P[1] + t * (Q[1] - P[1])]); }
      }
    }
    return out;
  }
  const inPoly = (P, x, eps = 1e-9) => { for (let i = 0; i < P.length; i++) { const A = P[i], B = P[(i + 1) % P.length]; if ((B[0] - A[0]) * (x[1] - A[1]) - (B[1] - A[1]) * (x[0] - A[0]) < eps) return false; } return true; };
  // the centrally symmetric ellipse with semi-axes a, b, the a axis at angle ang
  const ellipsePoly = (a, b, ang, n = 360) => L.seq(n, (i) => { const w = TAU * i / n, c = Math.cos(ang), s = Math.sin(ang), x = a * Math.cos(w), y = b * Math.sin(w); return [c * x - s * y, s * x + c * y]; });
  const ellipseVal = (a, b, ang, p) => { const c = Math.cos(ang), s = Math.sin(ang), u = c * p[0] + s * p[1], v = -s * p[0] + c * p[1]; return (u / a) ** 2 + (v / b) ** 2; };
  // every lattice point in the box |x|, |y| <= W (at most about 160 per coordinate)
  function latticePts(b1, b2, W, Wy = W) {
    const d = Math.abs(cross(b1, b2)); if (!(d > 1e-9)) return [];
    const si = Math.min(160, Math.ceil((W * Math.abs(b2[1]) + Wy * Math.abs(b2[0])) / d) + 1), ti = Math.min(160, Math.ceil((W * Math.abs(b1[1]) + Wy * Math.abs(b1[0])) / d) + 1), out = [];
    for (let i = -si; i <= si; i++) for (let j = -ti; j <= ti; j++) { const p = comb(i, j, b1, b2); if (Math.abs(p[0]) <= W + 1e-9 && Math.abs(p[1]) <= Wy + 1e-9) out.push({ i, j, p }); }
    return out;
  }
  // fundamental parallelogram at the origin, counter-clockwise
  const cellOf = (b1, b2) => (cross(b1, b2) > 0 ? [[0, 0], b1, add(b1, b2), b2] : [[0, 0], b2, add(b1, b2), b1]);

  /* Minkowski: fold K/2 into the cell spanned by c1, c2 (any basis of the same lattice) */
  function fold(c1, c2, Kpoly) {
    const det = cross(c1, c2); if (Math.abs(det) < 1e-6) return null;
    const half = Kpoly.map((p) => [p[0] / 2, p[1] / 2]), cell = cellOf(c1, c2);
    let s0 = 1e9, s1 = -1e9, t0 = 1e9, t1 = -1e9;
    for (const p of half) { const [s, t] = coords(p, c1, c2); s0 = Math.min(s0, s); s1 = Math.max(s1, s); t0 = Math.min(t0, t); t1 = Math.max(t1, t); }
    const i0 = Math.ceil(-s1 - 1e-9), i1 = Math.floor(1 - s0 + 1e-9), j0 = Math.ceil(-t1 - 1e-9), j1 = Math.floor(1 - t0 + 1e-9);
    if ((i1 - i0 + 1) * (j1 - j0 + 1) > 1600) return null;
    const pieces = [];
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const l = comb(i, j, c1, c2), poly = clipPoly(half.map((p) => add(p, l)), cell), A = poly.length > 2 ? polyArea(poly) : 0;
      if (A > 1e-10) pieces.push({ i, j, l, poly, area: A });
    }
    const overlaps = [];
    for (let a = 0; a < pieces.length; a++) for (let b = a + 1; b < pieces.length; b++) {
      const poly = clipPoly(pieces[a].poly, pieces[b].poly), A = poly.length > 2 ? polyArea(poly) : 0;
      if (A > 1e-9) overlaps.push({ a, b, poly, area: A });
    }
    let witness = null;
    if (overlaps.length) {
      const o = overlaps.reduce((m, x) => (x.area > m.area ? x : m)), c = centroid(o.poly), la = pieces[o.a].l, lb = pieces[o.b].l;
      witness = { c, p: sub(c, la), q: sub(c, lb), lp: sub(lb, la) };
    }
    return { det, cell, half, pieces, overlaps, witness, total: pieces.reduce((s, x) => s + x.area, 0), overlapArea: overlaps.reduce((s, x) => s + x.area, 0) };
  }
  function minkowski(b1, b2, a, b, ang, n = 360) {
    const det = cross(b1, b2), K = ellipsePoly(a, b, ang, n), area = Math.PI * a * b;
    const W = Math.max(a, b) + 0.01, inside = latticePts(b1, b2, W).filter((q) => (q.i || q.j) && ellipseVal(a, b, ang, q.p) < 1 - 1e-9);
    return { det, area, ratio: area / (4 * Math.abs(det)), K, inside, F: fold(b1, b2, K) };
  }

  /* Lagrange-Gauss reduction, every step recorded */
  function gauss(b1, b2, maxIt = 200) {
    b1 = [...b1]; b2 = [...b2];
    const states = [{ b1: [...b1], b2: [...b2], op: 'start' }];
    if (dot(b1, b1) > dot(b2, b2) + 1e-12) { [b1, b2] = [b2, b1]; states.push({ b1: [...b1], b2: [...b2], op: 'swap' }); }
    for (let it = 0; it < maxIt; it++) {
      const n1 = dot(b1, b1); if (!(n1 > 1e-12)) break;
      const m = Math.round(dot(b1, b2) / n1 + 1e-12);
      if (m !== 0) { b2 = [b2[0] - m * b1[0], b2[1] - m * b1[1]]; states.push({ b1: [...b1], b2: [...b2], op: 'sub', m }); }
      if (dot(b2, b2) < n1 - 1e-12) { [b1, b2] = [b2, b1]; states.push({ b1: [...b1], b2: [...b2], op: 'swap' }); } else break;
    }
    return { states, b1, b2 };
  }
  const tauOf = (b1, b2) => { const n = dot(b1, b1); return [dot(b1, b2) / n, Math.abs(cross(b1, b2)) / n]; };
  const defect = (b1, b2) => (len(b1) * len(b2)) / Math.abs(cross(b1, b2));
  // brute force: the shortest nonzero vector, by enumeration within radius R
  function shortest(b1, b2, R) {
    let best = null;
    for (const q of latticePts(b1, b2, R)) if ((q.i || q.j) && (!best || dot(q.p, q.p) < dot(best.p, best.p) - 1e-12)) best = q;
    return best;
  }
  // sums of two squares: u^2 = -1 mod p, the lattice b = u a mod p, and its reduced basis
  function sqrtMinus1(p) { for (let u = 2; u < p; u++) if ((u * u + 1) % p === 0) return u; return null; }
  function twoSquares(p) {
    const u = sqrtMinus1(p); if (u === null) return null;
    const g = gauss([1, u], [0, p]), a = Math.abs(g.b1[0]), b = Math.abs(g.b1[1]);
    return { p, u, b1: [1, u], b2: [0, p], red: [g.b1, g.b2], a: Math.min(a, b), b: Math.max(a, b), steps: g.states.length - 1 };
  }
  const PRIMES = [5, 13, 17, 29, 37, 41];

  /* ---------------- sphere packings ---------------- */
  const mod = (k, n) => ((k % n) + n) % n;
  const PK = [
    { key: 'sc', a1: [1, 0], a2: [0, 1], dz: 1, off: () => [0, 0], letter: () => 0, lattice: true },
    { key: 'bcc', a1: [2 / S3, 0], a2: [0, 2 / S3], dz: 1 / S3, off: (k) => (mod(k, 2) ? [1 / S3, 1 / S3] : [0, 0]), letter: (k) => mod(k, 2), lattice: true },
    { key: 'fcc', a1: [1, 0], a2: [0.5, S3 / 2], dz: Math.sqrt(2 / 3), off: (k) => [[0, 0], [0.5, S3 / 6], [1, S3 / 3]][mod(k, 3)], letter: (k) => mod(k, 3), lattice: true },
    { key: 'hcp', a1: [1, 0], a2: [0.5, S3 / 2], dz: Math.sqrt(2 / 3), off: (k) => (mod(k, 2) ? [0.5, S3 / 6] : [0, 0]), letter: (k) => mod(k, 2), lattice: false },
  ];
  // the sites of layer k within horizontal distance R of (cx, cy); unit sphere diameter, so the closest distance is 1
  function layerSites(P, k, cx, cy, R) {
    const o = P.off(k), out = [], n = Math.ceil(R / 0.8) + 3;
    for (let i = -n - 4; i <= n + 4; i++) for (let j = -n - 4; j <= n + 4; j++) {
      const x = o[0] + i * P.a1[0] + j * P.a2[0], y = o[1] + i * P.a1[1] + j * P.a2[1];
      if (Math.hypot(x - cx, y - cy) <= R + 1e-9) out.push([x, y, k * P.dz]);
    }
    return out;
  }
  const volPerSite = (P) => Math.abs(cross(P.a1, P.a2)) * P.dz;
  const density = (P) => (Math.PI / 6) / volPerSite(P);
  // neighbours of the site of layer k nearest the layer origin, as vectors from it, within distance R
  function neighbours(P, k, R) {
    const o = P.off(k), c = [o[0], o[1], k * P.dz], out = [];
    for (let kk = k - Math.ceil(R / P.dz) - 1; kk <= k + Math.ceil(R / P.dz) + 1; kk++)
      for (const s of layerSites(P, kk, c[0], c[1], R)) { const q = [s[0] - c[0], s[1] - c[1], s[2] - c[2]], r = Math.hypot(...q); if (r > 1e-9 && r <= R + 1e-9) out.push(q); }
    return { c, q: out };
  }
  function kissing(P, k = 0) {
    const nb = neighbours(P, k, 1.6).q, d = Math.min(...nb.map((q) => Math.hypot(...q)));
    return { d, n: nb.filter((q) => Math.hypot(...q) < d + 1e-9).length, contacts: nb.filter((q) => Math.hypot(...q) < d + 1e-9) };
  }
  const v3 = { dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]] };
  const det3 = (a, b, c) => v3.dot(a, v3.cross(b, c));
  // Voronoi cell of a site: the intersection of the half spaces x.q <= |q|^2 / 2
  const vorCache = {};
  function voronoi(P, k = 0) {
    const key = P.key + ':' + P.letter(k); if (vorCache[key]) return vorCache[key];
    const Q = neighbours(P, k, 1.8).q, H = Q.map((q) => v3.dot(q, q) / 2), verts = [];
    for (let i = 0; i < Q.length; i++) for (let j = i + 1; j < Q.length; j++) for (let l = j + 1; l < Q.length; l++) {
      const d = det3(Q[i], Q[j], Q[l]); if (Math.abs(d) < 1e-9) continue;
      // Cramer: x = (h_i (q_j x q_l) + h_j (q_l x q_i) + h_l (q_i x q_j)) / d
      const a = v3.cross(Q[j], Q[l]), b = v3.cross(Q[l], Q[i]), c = v3.cross(Q[i], Q[j]);
      const x = [0, 1, 2].map((m) => (H[i] * a[m] + H[j] * b[m] + H[l] * c[m]) / d);
      let okv = true; for (let m = 0; m < Q.length; m++) if (v3.dot(Q[m], x) > H[m] + 1e-9) { okv = false; break; }
      if (okv && !verts.some((v) => Math.hypot(v[0] - x[0], v[1] - x[1], v[2] - x[2]) < 1e-7)) verts.push(x);
    }
    const faces = [], edges = new Map(); let volume = 0;
    Q.forEach((q, i) => {
      const on = verts.map((v, vi) => [v, vi]).filter(([v]) => Math.abs(v3.dot(q, v) - H[i]) < 1e-7);
      if (on.length < 3) return;
      const qn = Math.hypot(...q), n = q.map((x) => x / qn), g = [0, 1, 2].map((m) => on.reduce((s, [v]) => s + v[m], 0) / on.length);
      const ref = Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0], u0 = v3.cross(n, ref), un = Math.hypot(...u0), u = u0.map((x) => x / un), w = v3.cross(n, u);
      on.sort((A, B) => { const da = [0, 1, 2].map((m) => A[0][m] - g[m]), db = [0, 1, 2].map((m) => B[0][m] - g[m]); return Math.atan2(v3.dot(da, w), v3.dot(da, u)) - Math.atan2(v3.dot(db, w), v3.dot(db, u)); });
      const idx = on.map(([, vi]) => vi);
      let A = 0; for (let m = 0; m < idx.length; m++) { const p0 = verts[idx[m]], p1 = verts[idx[(m + 1) % idx.length]]; A += v3.dot(v3.cross(p0, p1), n) / 2; }
      volume += Math.abs(A) * (H[i] / qn) / 3;
      faces.push({ idx, n, area: Math.abs(A), dist: H[i] / qn, q });
      for (let m = 0; m < idx.length; m++) { const a = idx[m], b = idx[(m + 1) % idx.length], kk = Math.min(a, b) + ':' + Math.max(a, b); edges.set(kk, [a, b]); }
    });
    return (vorCache[key] = { verts, faces, edges: [...edges.values()], volume });
  }

  const M = { dot, cross, polyArea, clipPoly, inPoly, ellipsePoly, ellipseVal, latticePts, cellOf, fold, minkowski, gauss, tauOf, defect, shortest, sqrtMinus1, twoSquares, PRIMES, PK, layerSites, volPerSite, density, neighbours, kissing, voronoi };
  (window.LabModels = window.LabModels || {})['geometry-of-numbers'] = M;

  const sgn2 = (x) => (x < 0 ? '-' : '') + fmt(Math.abs(x), 2);
  const vecTex = (p, d = 2) => tx`(${fmt(p[0], d)},\,${fmt(p[1], d)})`;
  const r2 = (x) => Math.round(x * 100) / 100;

  /* ================= 1. Minkowski's convex body theorem ================= */
  D['geonum-minkowski'] = {
    render(ctx, v) {
      const st = ctx.state;
      ctx.host.replaceChildren();
      const sq = Math.round(v.mode) === 1;
      let b1, b2, a, b, ang, ts = null;
      if (sq) {
        ts = twoSquares(PRIMES[clamp(Math.round(v.pk), 0, PRIMES.length - 1)]);
        b1 = ts.b1; b2 = ts.b2; a = b = Math.sqrt(2 * ts.p); ang = 0;
      } else { b1 = [v.b1x, v.b1y]; b2 = [v.b2x, v.b2y]; a = v.ea; b = v.eb; ang = v.eang * DEG; }
      const det = cross(b1, b2), degenerate = Math.abs(det) < 0.12;
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1), g1 = L.h('div', '', c1), cap2 = L.h('p', 'lab-cap', c2), g2 = L.h('div', '', c2), leg = L.h('div', '', ctx.host);
      if (sq) L.setText(cap1, T(tx`The lattice \(L=\{(x,y)\in\mathbb Z^2: y\equiv ${ts.u}x \pmod{${ts.p}}\}\), where \(${ts.u}^2\equiv-1\pmod{${ts.p}}\). It has determinant \(${ts.p}\), and every point of it has \(x^2+y^2\equiv0\pmod{${ts.p}}\). The disc \(x^2+y^2<${2 * ts.p}\) (blue) has area \(${2 * ts.p}\pi>4\cdot${ts.p}\), so it must hold a nonzero lattice point, and that point has \(x^2+y^2=${ts.p}\) (gold, on the dashed circle).`, tx`格子 \(L=\{(x,y)\in\mathbb Z^2: y\equiv ${ts.u}x \pmod{${ts.p}}\}\) です。ここで \(${ts.u}^2\equiv-1\pmod{${ts.p}}\) です。行列式は \(${ts.p}\) で、どの点でも \(x^2+y^2\equiv0\pmod{${ts.p}}\) です。円板 \(x^2+y^2<${2 * ts.p}\)（青）の面積は \(${2 * ts.p}\pi>4\cdot${ts.p}\) なので、0 でない格子点を必ず含み、その点では \(x^2+y^2=${ts.p}\) です（金色、破線の円の上）。`));
      else L.setText(cap1, T(tx`A lattice with basis \(b_1,b_2\) (orange) and a centrally symmetric convex body \(K\) (blue ellipse); the dashed ellipse is \(\tfrac12K\). Gold points are nonzero lattice points inside \(K\). Drag the arrow tips to change the lattice and the two blue handles to stretch and turn \(K\).`, tx`基底 \(b_1,b_2\)（オレンジ）の格子と、中心対称な凸体 \(K\)（青い楕円）です。破線の楕円は \(\tfrac12K\) です。金色の点は \(K\) の内部にある 0 でない格子点です。矢印の先端をドラッグすると格子が変わり、青い二つのハンドルで \(K\) を伸ばしたり回したりできます。`));
      L.setText(cap2, T(tx`The proof. Cut \(\tfrac12K\) along the lattice of cells and slide every piece into the one cell at the origin (outlined). The pieces have total area \(\operatorname{area}(K)/4\). If that exceeds the cell's area \(\det L\), two pieces must overlap (orange)${sq ? ', here drawn in the square cell of the reduced basis' : ''}.`, tx`証明です。\(\tfrac12K\) を格子の網目で切り、各片を原点の網目（枠で囲んだもの）に平行移動して集めます。片の面積の合計は \(\operatorname{area}(K)/4\) です。これが網目の面積 \(\det L\) を超えれば、二つの片は必ず重なります（オレンジ）${sq ? '。ここでは簡約基底の正方形の網目に描いています' : ''}。`));

      const W = sq ? 1.13 * a : 4.4;
      const f = L.fig(g1, { x: [-W, W], y: [-W, W], equal: true, maxH: 470, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
      const K = ellipsePoly(a, b, ang, 240);
      f.poly(K, { c: 'c1', fill: 'c1', fo: 0.13, w: 2.4 });
      f.line([...K, K[0]].map((p) => [p[0] / 2, p[1] / 2]), { c: 'c1', w: 1.3, dash: '5 4' });
      if (sq) f.line(L.sample(0, TAU, 160, (w) => [Math.sqrt(ts.p) * Math.cos(w), Math.sqrt(ts.p) * Math.sin(w)]), { c: 'muted', w: 1.3, dash: '3 4' });
      const cellBasis = sq ? ts.red : [b1, b2];
      if (!degenerate) f.poly(cellOf(...cellBasis), { c: 'muted', fill: 'muted', fo: 0.12, w: 1.2 });
      const pts = degenerate ? [] : latticePts(b1, b2, W);
      const inside = [];
      for (const q of pts) {
        const isIn = (q.i || q.j) && ellipseVal(a, b, ang, q.p) < 1 - 1e-9;
        if (isIn) inside.push(q); else f.dot(q.p[0], q.p[1], { c: 'ink', r: sq ? 3 : 3.2, op: 0.75 });
      }
      for (const q of inside) f.dot(q.p[0], q.p[1], { c: 'hl', r: 6.2, layer: 'main' });
      f.dot(0, 0, { c: 'ink', r: 4.5, layer: 'main' });
      const F = degenerate ? null : fold(cellBasis[0], cellBasis[1], ellipsePoly(a, b, ang, 360));
      const wit = F && F.witness;
      if (wit) {
        const P2 = mul(2, wit.p), Q2 = mul(-2, wit.q);
        f.seg(P2, Q2, { c: 'c3', w: 1.6, dash: '4 3' });
        f.dot(P2[0], P2[1], { c: 'c3', r: 4.5, hollow: true, layer: 'main' }); f.dot(Q2[0], Q2[1], { c: 'c3', r: 4.5, hollow: true, layer: 'main' });
        f.dot(wit.p[0], wit.p[1], { c: 'c3', r: 4, layer: 'main' }); f.dot(wit.q[0], wit.q[1], { c: 'c3', r: 4, layer: 'main' });
        f.dot(wit.lp[0], wit.lp[1], { c: 'c3', r: 9, hollow: true, layer: 'main' });
      }
      if (!sq) {
        f.arrow([0, 0], b1, { c: 'c2', w: 2.6 }); f.arrow([0, 0], b2, { c: 'c2', w: 2.6 });
        f.text(b1[0], b1[1], tx`\(b_1\)`, { dx: 16, dy: 14, layer: 'main' }); f.text(b2[0], b2[1], tx`\(b_2\)`, { dx: -16, dy: -12, layer: 'main' });
        const snap = (x) => clamp(Math.round(x * 20) / 20, -3, 3);
        f.handle(b1[0], b1[1], { c: 'c2', label: T('basis vector b1', '基底ベクトル b1'), bounds: [-3, 3, -3, 3], onDrag: (x, y) => { ctx.set('b1x', snap(x), true); ctx.set('b1y', snap(y)); } });
        f.handle(b2[0], b2[1], { c: 'c2', label: T('basis vector b2', '基底ベクトル b2'), bounds: [-3, 3, -3, 3], onDrag: (x, y) => { ctx.set('b2x', snap(x), true); ctx.set('b2y', snap(y)); } });
        const ca = Math.cos(ang), sa = Math.sin(ang);
        f.handle(a * ca, a * sa, { c: 'c1', label: T('long axis of K', 'K の長軸'), bounds: [-4.2, 4.2, -4.2, 4.2], onDrag: (x, y) => {
          let th = Math.atan2(y, x) / DEG; if (th < 0) th += 180; if (th >= 180) th -= 180;
          ctx.set('ea', clamp(Math.round(Math.hypot(x, y) * 20) / 20, 0.3, 4), true); ctx.set('eang', clamp(Math.round(th), 0, 179));
        } });
        f.handle(-b * sa, b * ca, { c: 'c1', label: T('short axis of K', 'K の短軸'), bounds: [-4.2, 4.2, -4.2, 4.2], onDrag: (x, y) => ctx.set('eb', clamp(Math.round(Math.abs(-x * sa + y * ca) * 20) / 20, 0.3, 4)) });
      }

      // the folded half body
      if (F) {
        const cl = F.cell, xs = cl.map((p) => p[0]), ys = cl.map((p) => p[1]);
        const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), m = 0.08 * Math.max(x1 - x0, y1 - y0);
        const f2 = L.fig(g2, { x: [x0 - m, x1 + m], y: [y0 - m, y1 + m], equal: true, maxH: 470, axes: false, grid: false });
        f2.poly(cl, { c: 'plate', fill: 'plate', fo: 1, nostroke: true, layer: 'under' });
        for (const pc of F.pieces) f2.poly(pc.poly, { c: 'c1', fill: 'c1', fo: 0.26, w: 1.1 });
        for (const o of F.overlaps) f2.poly(o.poly, { c: 'c2', fill: 'c2', fo: 0.8, w: 1.2 });
        f2.line([...cl, cl[0]], { c: 'ink', w: 2 });
        if (wit) { f2.dot(wit.c[0], wit.c[1], { c: 'c3', r: 5.5, layer: 'over' }); f2.text(wit.c[0], wit.c[1], tx`\(c\)`, { dx: 10, dy: -8, small: true, layer: 'over' }); }
        f2.text(0, 0, tx`\(0\)`, { dx: -10, dy: 14, small: true, layer: 'over' });
      } else L.setText(L.h('p', 'lab-cap', g2), T('The basis vectors are almost parallel, so the cells are too thin to draw. Move them apart.', '基底ベクトルがほとんど平行なので、網目が細すぎて描けません。離してください。'));

      L.legend(leg, [{ c: 'c1', kind: 'fill', label: T(tx`the body \(K\), and \(\tfrac12K\) dashed`, tx`凸体 \(K\) と、破線の \(\tfrac12K\)`) }, { c: 'hl', kind: 'dot', label: T(tx`nonzero lattice point in \(K\)`, tx`\(K\) の中の 0 でない格子点`) },
        { c: 'c2', kind: 'fill', label: T('overlap of two folded pieces', '集めた片どうしの重なり') }, { c: 'c3', kind: 'dot', label: T(tx`\(p,q\in\tfrac12K\) from the overlap; rings: \(2p\), \(-2q\) and their midpoint \(p-q\)`, tx`重なりから得た \(p,q\in\tfrac12K\)。輪は \(2p\)、\(-2q\) とその中点 \(p-q\)`) }]);

      const area = Math.PI * a * b, ratio = area / (4 * Math.abs(det));
      const items = [
        { k: T(tx`\(\det L\)`, tx`\(\det L\)`), v: degenerate ? T('nearly 0', 'ほぼ 0') : tx`\(${fmt(Math.abs(det), 3)}\)` },
        { k: T(tx`\(\operatorname{area}(K)=\pi ab\)`, tx`\(\operatorname{area}(K)=\pi ab\)`), v: tx`\(${fmt(area, 3)}\)` },
        { k: T(tx`\(\operatorname{area}(K)/4\det L\)`, tx`\(\operatorname{area}(K)/4\det L\)`), v: degenerate ? '' : tx`\(${fmt(ratio, 3)}\)`, tone: ratio > 1 ? 'warn' : 'good' },
        { k: T('overlap area in the cell', '網目の中の重なりの面積'), v: F ? tx`\(${fmt(F.overlapArea, 3)}\)` : '' },
        { k: T(tx`nonzero lattice points in \(K\)`, tx`\(K\) の中の 0 でない格子点`), v: String(inside.length), tone: 'key' },
      ];
      if (wit) items.push({ k: T(tx`forced point \(p-q\)`, tx`見つかった点 \(p-q\)`), v: tx`\(${vecTex(wit.lp)}\)` });
      if (sq) items.push({ k: T('sum of two squares', '二つの平方の和'), v: tx`\(${ts.p}=${ts.a}^2+${ts.b}^2\)`, tone: 'good' });
      const note = degenerate ? T('The basis is nearly degenerate: the parallelogram it spans has almost no area.', '基底がほとんど退化していて、張る平行四辺形の面積がほとんどありません。')
        : sq ? T(tx`The gold points satisfy \(x^2+y^2\equiv0\pmod{${ts.p}}\) and \(0<x^2+y^2<${2 * ts.p}\), so \(x^2+y^2=${ts.p}\). Lagrange-Gauss reduction of the basis \((1,${ts.u}),(0,${ts.p})\) finds the same point: \((${ts.a},${ts.b})\) up to sign and order.`, tx`金色の点は \(x^2+y^2\equiv0\pmod{${ts.p}}\) かつ \(0<x^2+y^2<${2 * ts.p}\) を満たすので、\(x^2+y^2=${ts.p}\) です。基底 \((1,${ts.u}),(0,${ts.p})\) をラグランジュ・ガウスの方法で簡約しても、符号と順序を除いて同じ点 \((${ts.a},${ts.b})\) が見つかります。`)
          : ratio > 1 ? T(tx`The area exceeds \(4\det L\), so the theorem forces a nonzero lattice point into \(K\). The pieces of \(\tfrac12K\) overlap at \(c\); with \(p,q\in\tfrac12K\) the two preimages of \(c\), \(p-q\) is a lattice vector and the midpoint of \(2p\) and \(-2q\), which lie in \(K\).`, tx`面積が \(4\det L\) を超えたので、定理により 0 でない格子点が \(K\) に入ります。\(\tfrac12K\) の片は \(c\) で重なります。\(c\) の二つの元の点を \(p,q\in\tfrac12K\) とすると、\(p-q\) は格子ベクトルで、\(K\) に入る \(2p\) と \(-2q\) の中点です。`)
            : inside.length ? T(tx`The area is below \(4\det L\), so nothing is forced, yet \(K\) holds lattice points anyway: the theorem gives a sufficient condition, not a necessary one. The pieces overlap exactly when \(K\) holds a nonzero lattice point, because \(\tfrac12K-\tfrac12K=K\).`, tx`面積は \(4\det L\) 未満なので何も強制されませんが、それでも \(K\) は格子点を含んでいます。定理は十分条件で、必要条件ではありません。\(\tfrac12K-\tfrac12K=K\) なので、片が重なるのは、ちょうど \(K\) が 0 でない格子点を含むときです。`)
              : T(tx`The area is below \(4\det L\) and \(K\) misses every nonzero lattice point; the folded pieces fit into the cell without overlapping. Make \(K\) larger than \(4\det L\) and they cannot.`, tx`面積は \(4\det L\) 未満で、\(K\) は 0 でない格子点を一つも含みません。集めた片は重ならずに網目に収まります。\(K\) を \(4\det L\) より大きくすると、そうはいきません。`);
      ctx.readout(items, note);
    },
  };

  /* ================= 2. Lagrange-Gauss reduction ================= */
  const stepTex = (s, i, n) => {
    if (s.op === 'start') return T(tx`start: the basis you chose`, tx`開始：選んだ基底`);
    if (s.op === 'swap') return T(tx`step ${i} of ${n}: swap, so that \(|b_1|\le|b_2|\)`, tx`手順 ${i}/${n}：入れかえて \(|b_1|\le|b_2|\) にします`);
    const m = s.m, mt = m === 1 ? '' : m === -1 ? '-' : String(m);
    return T(tx`step ${i} of ${n}: \(b_2\leftarrow b_2-${m < 0 ? `(${m})` : mt}\,b_1\), with \(${m}=\lfloor\mu\rceil\)`, tx`手順 ${i}/${n}：\(b_2\leftarrow b_2-${m < 0 ? `(${m})` : mt}\,b_1\)（\(${m}=\lfloor\mu\rceil\)）`);
  };
  D['geonum-reduction'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      ctx.host.replaceChildren();
      const B1 = [v.b1x, v.b1y], B2 = [v.b2x, v.b2y], det = cross(B1, B2), bad = Math.abs(det) < 0.25;
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1), g1 = L.h('div', '', c1), ah = L.h('div', '', c1), cap2 = L.h('p', 'lab-cap', c2), g2 = L.h('div', '', c2), leg = L.h('div', '', ctx.host);
      L.setText(cap1, T(tx`One lattice and two of its bases. The dashed arrows are the basis you drag; the solid arrows are the basis after Lagrange-Gauss reduction, which ends with \(b_1\) a shortest vector (on the gold circle) and \(b_2\) as close to perpendicular as the lattice allows. The shaded cell always has area \(\det L\). Press Play to watch each step.`, tx`一つの格子と、その二つの基底です。破線の矢印はドラッグする基底、実線の矢印はラグランジュ・ガウスの簡約を終えた基底です。簡約が終わると \(b_1\) は最短ベクトル（金色の円の上）になり、\(b_2\) は格子が許す範囲でもっとも直角に近くなります。影をつけた網目の面積はいつも \(\det L\) です。再生を押すと各手順が見られます。`));
      L.setText(cap2, T(tx`The shape of the basis as one complex number \(\tau=b_2/b_1\) in the upper half plane. Subtracting \(m\,b_1\) moves \(\tau\) to \(\tau-m\); a swap sends it to \(1/\bar\tau\). The algorithm stops inside the shaded region \(|\operatorname{Re}\tau|\le\tfrac12,\ |\tau|\ge1\), the fundamental domain of \(\mathrm{SL}_2(\mathbb Z)\); the gray lines bound its translates and their images under the swap.`, tx`基底の形を上半平面の一つの複素数 \(\tau=b_2/b_1\) で表します。\(m\,b_1\) を引くと \(\tau\) は \(\tau-m\) に、入れかえると \(1/\bar\tau\) に移ります。アルゴリズムは影をつけた領域 \(|\operatorname{Re}\tau|\le\tfrac12,\ |\tau|\ge1\) の中で止まります。これは \(\mathrm{SL}_2(\mathbb Z)\) の基本領域で、灰色の線はその平行移動と、入れかえによる像の境界です。`));

      const f = L.fig(g1, { x: [-5, 5], y: [-3.4, 3.4], equal: true, maxH: 440, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
      const snap = (x, lo, hi) => clamp(Math.round(x * 10) / 10, lo, hi);
      const handles = () => {
        f.handle(B1[0], B1[1], { c: 'c1', label: T('first basis vector', '一つ目の基底ベクトル'), bounds: [-4.5, 4.5, -3, 3], onDrag: (x, y) => { ctx.set('b1x', snap(x, -4.5, 4.5), true); ctx.set('b1y', snap(y, -3, 3)); } });
        f.handle(B2[0], B2[1], { c: 'c2', label: T('second basis vector', '二つ目の基底ベクトル'), bounds: [-4.5, 4.5, -3, 3], onDrag: (x, y) => { ctx.set('b2x', snap(x, -4.5, 4.5), true); ctx.set('b2y', snap(y, -3, 3)); } });
      };
      if (bad) {
        f.arrow([0, 0], B1, { c: 'c1', w: 2.4, dash: '6 4' }); f.arrow([0, 0], B2, { c: 'c2', w: 2.4, dash: '6 4' }); handles();
        ctx.readout([{ k: tx`\(|\det L|\)`, v: tx`\(${fmt(Math.abs(det), 3)}\)`, tone: 'warn' }], T('The two vectors are nearly parallel, so they span a lattice too fine to draw, or none at all. Drag them apart.', '二つのベクトルがほとんど平行なので、描けないほど細かい格子しか張らないか、格子を張りません。離してください。'));
        return;
      }
      const G = gauss(B1, B2), S = G.states, n = S.length - 1, R1 = G.b1, R2 = G.b2, lam1 = len(R1);
      if (lam1 < 0.3) {
        f.arrow([0, 0], B1, { c: 'c1', w: 2.4, dash: '6 4' }); f.arrow([0, 0], B2, { c: 'c2', w: 2.4, dash: '6 4' }); f.arrow([0, 0], R1, { c: 'c1', w: 3 }); handles();
        ctx.readout([{ k: tx`\(|\det L|\)`, v: tx`\(${fmt(Math.abs(det), 3)}\)` }, { k: tx`\(\lambda_1\)`, v: tx`\(${fmt(lam1, 3)}\)`, tone: 'warn' }, { k: T('steps', '手順の数'), v: String(n) }], T(tx`Reduction finds a lattice vector of length only \(${fmt(lam1, 3)}\) (solid arrow): the lattice is a stack of closely spaced rows, too fine to draw point by point. Drag the vectors to a less elongated lattice.`, tx`簡約すると長さわずか \(${fmt(lam1, 3)}\) の格子ベクトル（実線の矢印）が見つかります。格子は間隔の狭い列が積み重なったもので、点ごとに描くには細かすぎます。もっと細長くない格子になるようにベクトルをドラッグしてください。`));
        return;
      }
      for (const q of latticePts(R1, R2, 5.2, 3.6)) f.dot(q.p[0], q.p[1], { c: 'ink', r: 3.2, op: 0.75, layer: 'main' });
      f.line(L.sample(0, TAU, 120, (w) => [lam1 * Math.cos(w), lam1 * Math.sin(w)]), { c: 'hl', w: 1.4, dash: '4 3' });
      f.arrow([0, 0], B1, { c: 'c1', w: 1.8, dash: '6 4', op: 0.8 }); f.arrow([0, 0], B2, { c: 'c2', w: 1.8, dash: '6 4', op: 0.8 });
      f.dot(0, 0, { c: 'ink', r: 4.5, layer: 'main' });

      // the tau plane
      const f2 = L.fig(g2, { x: [-3.2, 3.2], y: [0, 3.2], equal: true, maxH: 440, xlabel: tx`\(\operatorname{Re}\tau\)`, ylabel: tx`\(\operatorname{Im}\tau\)` });
      const arc = (x0, x1) => L.sample(Math.acos(Math.min(1, x1)), Math.acos(Math.max(-1, x0)), 60, (w) => [Math.cos(w), Math.sin(w)]);
      f2.poly([[-0.5, 3.2], [0.5, 3.2], ...arc(-0.5, 0.5)], { c: 'c3', fill: 'c3', fo: 0.2, nostroke: true, layer: 'under' });
      for (let k = -4; k <= 4; k++) {
        f2.line(L.sample(0, Math.PI, 80, (w) => [k + Math.cos(w), Math.sin(w)]), { c: 'muted', w: 1, op: 0.7 });
        if (k < 4) f2.seg([k + 0.5, Math.sqrt(0.75)], [k + 0.5, 3.2], { c: 'muted', w: 1, op: 0.7 });
      }
      for (const x of [-0.5, 0.5]) f2.seg([x, Math.sqrt(0.75)], [x, 3.2], { c: 'c3', w: 1.6 });
      f2.line(arc(-0.5, 0.5), { c: 'c3', w: 1.6 });
      const taus = S.map((s) => tauOf(s.b1, s.b2)), clipT = (p) => [clamp(p[0], -3.15, 3.15), Math.min(p[1], 3.15)];
      for (let i = 0; i + 1 < taus.length; i++) f2.seg(clipT(taus[i]), clipT(taus[i + 1]), { c: 'c4', w: 1.3, dash: '4 3' });
      taus.forEach((p, i) => f2.dot(...clipT(p), { c: 'c4', r: i === 0 ? 4.5 : 3.2, hollow: i === 0, layer: 'main' }));
      f2.text(...clipT(taus[0]), T('start', '開始'), { dy: -12, small: true, layer: 'main' });

      const lab0 = { cur: -1 };
      const drawState = (k, frac, lab) => {
        f.clear('over'); f2.clear('over');
        const s = S[k];
        let b2 = s.b2;
        if (frac < 1 && s.op === 'sub') { const prev = S[k - 1].b2, hops = Math.abs(s.m), j = Math.min(hops, Math.floor(frac * (hops + 1))); b2 = sub(prev, mul(Math.sign(s.m) * j, s.b1)); }
        const b1 = s.b1;
        f.poly([[0, 0], b1, add(b1, b2), b2], { c: 'c3', fill: 'c3', fo: 0.2, w: 1.2, layer: 'over' });
        f.arrow([0, 0], b1, { c: 'c1', w: 3, layer: 'over' }); f.arrow([0, 0], b2, { c: 'c2', w: 3, layer: 'over' });
        f.text(b1[0], b1[1], tx`\(b_1\)`, { dx: 11, dy: 3, layer: 'over' }); f.text(b2[0], b2[1], tx`\(b_2\)`, { dx: 11, dy: 3, layer: 'over' });
        const tt = tauOf(b1, b2);
        f2.dot(...clipT(tt), { c: 'hl', r: 6.5, layer: 'over' });
        f2.text(...clipT(tt), tx`\(\tau\)`, { dx: 11, dy: tt[1] > 2.9 ? 14 : -6, layer: 'over' });
        if (lab && lab0.cur !== k) { lab0.cur = k; L.setText(lab, k === n ? T(tx`done after ${n} steps: \(|\mu|\le\tfrac12\) and \(|b_1|\le|b_2|\)`, tx`${n} 手順で終了：\(|\mu|\le\tfrac12\) かつ \(|b_1|\le|b_2|\)`) : stepTex(s, k, n)); }
      };
      const DT = 1.25;
      st.anim = L.animator(ah, (dt, t, lab) => {
        const k = Math.min(n, Math.floor(t / DT)), frac = t / DT - k;
        if (t >= (n + 1) * DT) { drawState(n, 1, lab); return false; }
        drawState(k, frac * 1.6, lab);
        return true;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Play the reduction', '簡約を再生') });
      handles();

      L.legend(leg, [{ c: 'c1', label: tx`\(b_1\)` }, { c: 'c2', label: tx`\(b_2\)` }, { c: 'c3', kind: 'fill', label: T(tx`a fundamental cell, area \(\det L\); in the right panel, the fundamental domain`, tx`基本網目（面積 \(\det L\)）、右の図では基本領域`) },
        { c: 'hl', kind: 'line', dash: true, label: T(tx`circle of radius \(\lambda_1\)`, tx`半径 \(\lambda_1\) の円`) }, { c: 'c4', kind: 'dot', label: T(tx`path of \(\tau\)`, tx`\(\tau\) の道すじ`) }]);
      const ang = Math.acos(Math.abs(dot(R1, R2)) / (len(R1) * len(R2))) / DEG, tf = tauOf(R1, R2), dens = Math.PI * lam1 * lam1 / (4 * Math.abs(det));
      ctx.readout([
        { k: tx`\(\det L\)`, v: tx`\(${fmt(Math.abs(det), 3)}\)` },
        { k: T('steps (swaps and subtractions)', '手順の数（入れかえと引き算）'), v: String(n) },
        { k: T(tx`reduced \(|b_1|=\lambda_1,\ |b_2|=\lambda_2\)`, tx`簡約後の \(|b_1|=\lambda_1,\ |b_2|=\lambda_2\)`), v: tx`\(${fmt(lam1, 3)},\ ${fmt(len(R2), 3)}\)`, tone: 'key' },
        { k: T(tx`orthogonality defect \(|b_1||b_2|/\det L\)`, tx`直交性の欠損 \(|b_1||b_2|/\det L\)`), v: tx`\(${fmt(defect(B1, B2), 3)}\to${fmt(defect(R1, R2), 3)}\le 2/\sqrt3\)` },
        { k: T(tx`angle, and \(\tau\)`, tx`角度と \(\tau\)`), v: tx`\(${fmt(ang, 1)}^\circ,\ \tau=${fmt(tf[0], 3)}+${fmt(tf[1], 3)}i\)` },
        { k: T(tx`circle packing density \(\pi\lambda_1^2/4\det L\)`, tx`円充塡の密度 \(\pi\lambda_1^2/4\det L\)`), v: tx`\(${fmt(dens, 4)}\le\pi/\sqrt{12}\approx0.9069\)` },
      ], T(tx`The reduced basis has \(|b_1|\le|b_2|\) and \(|b_1\cdot b_2|\le\tfrac12|b_1|^2\), so the angle between them is between \(60^\circ\) and \(120^\circ\) and no lattice vector is shorter than \(b_1\). Its \(\tau\) lies in the fundamental domain, and \(\operatorname{Im}\tau\ge\sqrt3/2\) gives \(\lambda_1^2\le\tfrac{2}{\sqrt3}\det L\), Hermite's bound in the plane.`, tx`簡約された基底では \(|b_1|\le|b_2|\) かつ \(|b_1\cdot b_2|\le\tfrac12|b_1|^2\) なので、二つのなす角は \(60^\circ\) から \(120^\circ\) の間にあり、\(b_1\) より短い格子ベクトルはありません。\(\tau\) は基本領域に入り、\(\operatorname{Im}\tau\ge\sqrt3/2\) から \(\lambda_1^2\le\tfrac{2}{\sqrt3}\det L\) が得られます。平面でのエルミートの限界です。`));
    },
  };

  /* The nearest camera that looks along -dir and keeps every point of pts inside a box of the frame, in normalized
     device coordinates [left, right, bottom, top]; it becomes the Reset view too. With `live` the reader's own
     direction is kept (and nothing moves once the reader has zoomed). */
  const frame = (S, pts, dir, box = [-0.86, 0.86, -0.78, 0.82], live = false) => {
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); };
    const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], cam = S.camera, C = S.controls;
    const cur = [0, 1, 2].map((i) => cam.position.getComponent(i) - C.target.getComponent(i)), zoomed = S._fitD && Math.abs(Math.hypot(...cur) / S._fitD - 1) > 0.01;
    const ty = Math.tan((cam.fov * Math.PI) / 360), tw = (ty * (S.canvas.clientWidth || 5)) / (S.canvas.clientHeight || 4);
    if (S.canvas.clientHeight) { cam.aspect = S.canvas.clientWidth / S.canvas.clientHeight; cam.updateProjectionMatrix(); }
    const fit = (d, keep) => {
      const f = nrm(d.map((x) => -x)), r = nrm(crs(f, [0, 0, 1])), u = crs(r, f), q = pts.map((p) => [dot(p, r), dot(p, u), dot(p, f)]);
      const side = (k, lo, hi, t) => { let A = -Infinity, B = Infinity; for (const p of q) { A = Math.max(A, p[k] - hi * t * p[2]); B = Math.min(B, p[k] - lo * t * p[2]); } return { cz: (B - A) / ((hi - lo) * t), at: (z) => (A + hi * t * z + B + lo * t * z) / 2 }; };
      const X = side(0, box[0], box[1], tw), Y = side(1, box[2], box[3], ty), cz = Math.min(X.cz, Y.cz), cx = X.at(cz), cy = Y.at(cz), zs = q.map((p) => p[2]);
      const mid = (Math.min(...zs) + Math.max(...zs)) / 2, D = mid - cz, at = (z) => [0, 1, 2].map((i) => cx * r[i] + cy * u[i] + z * f[i]);
      C.minDistance = D * 0.35; C.maxDistance = D * 2.4; S._fitD = D; S.look(at(cz), at(mid), keep); cam.updateMatrixWorld();
    };
    const own = live && S._fitD, pos = cam.position.clone(), tgt = C.target.clone();
    fit(dir, true);
    if (own) { if (zoomed) S.look(pos, tgt); else fit(cur, false); }
    for (const t of [400, 1500, 4000]) setTimeout(() => S.invalidate(), t);      // labels are placed before each drawing: draw again once the view has settled
  };
  // the point level with the subject that appears at (nx, ny) of the present view: where a label can stand clear of the figure
  const spot = (S, nx, ny) => {
    const cam = S.camera, t = S.controls.target; cam.updateMatrixWorld(); const d = t.clone().project(cam).z, p = new S.THREE.Vector3(nx, ny, d).unproject(cam); return [p.x, p.y, p.z];
  };

  /* ================= 3. Sphere packings in space (3D) ================= */
  const PKNAME = [['simple cubic (SC)', '単純立方格子（SC）'], ['body-centered cubic (BCC)', '体心立方格子（BCC）'], ['face-centered cubic (FCC)', '面心立方格子（FCC）'], ['hexagonal close packing (HCP)', '六方最密充塡（HCP）']];
  const PKSHORT = ['SC', 'BCC', 'FCC', 'HCP'];
  const CELLNAME = [['cube', '立方体'], ['truncated octahedron', '切頂八面体'], ['rhombic dodecahedron', '菱形十二面体'], ['trapezo-rhombic dodecahedron', '台形菱形十二面体']];
  const DENS_TEX = [tx`\pi/6`, tx`\pi\sqrt3/8`, tx`\pi/\sqrt{18}`, tx`\pi/\sqrt{18}`];
  const VOL_TEX = [tx`d^3`, tx`\tfrac{4}{3\sqrt3}\,d^3`, tx`d^3/\sqrt2`, tx`d^3/\sqrt2`];
  const STACK = [['A A A', 'A A A'], ['A B A B', 'A B A B'], ['A B C A B C', 'A B C A B C'], ['A B A B', 'A B A B']];
  const LETTER_C = ['c1', 'c2', 'c3'], RXY = 2.3;
  function packScene(lat, nL) {
    const P = PK[lat], kc = nL - 1, oc = P.off(kc), balls = [];
    for (let k = 0; k < nL; k++) for (const s of layerSites(P, k, oc[0], oc[1], RXY)) {
      const p = [s[0] - oc[0], s[1] - oc[1], s[2]];
      if (k === kc && Math.hypot(p[0], p[1]) < 1e-9) continue;
      balls.push({ p, k, letter: P.letter(k) });
    }
    return { P, kc, centre: [0, 0, kc * P.dz], balls };
  }
  D['geonum-packing'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2); st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const lat = clamp(Math.round(v.lat), 0, 3), nL = clamp(Math.round(v.layers), 1, 4), rf = clamp(v.rf, 0.3, 1), cellMode = Math.round(v.show) === 1;
      const sc = packScene(lat, nL), P = sc.P, kis = kissing(P, sc.kc), vor = voronoi(P, sc.kc), dens = density(P);
      const nbr = neighbours(P, sc.kc, 1.8).q.map((q) => ({ p: [q[0], q[1], sc.centre[2] + q[2]], letter: P.letter(sc.kc + Math.round(q[2] / P.dz)), near: Math.hypot(...q) < 1 + 1e-9 }));
      st.cur = { lat, nL, rf, cellMode, sc, kis, vor, nbr };
      L.setText(st.cap1, cellMode
        ? T(tx`The Voronoi cell of the steel sphere: every point of space closer to its center than to any other center. The centers that cut its faces are drawn as small beads, the larger ones touching it. The cell's volume is the volume each sphere owns, so the density is the ball's volume over the cell's. Drag the gold handle on top of the sphere to change its radius; drag elsewhere to rotate.`, tx`鋼の球のボロノイ胞です。ほかのどの中心よりもこの球の中心に近い空間の点の全体です。面を切り出す中心を小さな玉で描き、接する中心は少し大きくしています。胞の体積は球一つあたりの体積なので、密度は球の体積を胞の体積で割ったものです。球の上の金色のハンドルをドラッグすると半径が変わり、それ以外の場所をドラッグすると回転します。`)
        : T(tx`The packing built layer by layer from spheres of diameter \(d\), drawn at true size. Each color is one layer position; the steel sphere sits in the top layer, and the gold beads on it mark where its ${kis.n} neighbors touch it, including those of the next layer. Drag the gold handle on top of the sphere to shrink the spheres; drag elsewhere to rotate.`, tx`直径 \(d\) の球を一層ずつ積み上げた充塡で、実寸で描いています。色は層の位置を表します。鋼の球はいちばん上の層にあり、その上の金色の小玉は、次の層も含めて ${kis.n} 個の隣の球が接する点です。球の上の金色のハンドルをドラッグすると球が縮み、それ以外の場所をドラッグすると回転します。`));
      L.setText(st.cap2, lat >= 2
        ? T(tx`Seen from above. The second layer (orange) sits in half of the hollows of the first (blue). The third layer can go over the first again (HCP, \(ABAB\dots\)) or over the hollows left open (teal, FCC, \(ABCABC\dots\)): both give density \(\pi/\sqrt{18}\).`, tx`真上から見た図です。2 層目（オレンジ）は 1 層目（青）のくぼみの半分に入ります。3 層目は 1 層目の真上に戻るか（HCP、\(ABAB\dots\)）、残ったくぼみの上に乗るか（青緑、FCC、\(ABCABC\dots\)）のどちらかで、どちらも密度は \(\pi/\sqrt{18}\) です。`)
        : lat === 1 ? T(tx`Seen from above. Square layers of side \(2d/\sqrt3\); each layer sits over the centers of the squares of the one below, \(ABAB\dots\), so each sphere touches 4 above and 4 below and none in its own layer.`, tx`真上から見た図です。一辺 \(2d/\sqrt3\) の正方形の層で、各層は下の層の正方形の中心の上に乗ります（\(ABAB\dots\)）。各球は上の 4 個、下の 4 個と接し、同じ層の球とは接しません。`)
          : T(tx`Seen from above. Square layers of side \(d\) stacked straight on top of each other, \(AAA\dots\): every sphere rests on one sphere, not in a hollow, which wastes space.`, tx`真上から見た図です。一辺 \(d\) の正方形の層をまっすぐ積み重ねます（\(AAA\dots\)）。どの球もくぼみではなく一つの球の真上に乗るので、すき間が多くなります。`));
      L.setText(st.cap3, T(tx`Density of each packing; the dashed line is \(\pi/\sqrt{18}\), the most any packing of equal spheres can reach (Kepler's conjecture, proved by Hales).`, tx`各充塡の密度です。破線は \(\pi/\sqrt{18}\) で、等しい球のどんな充塡もこれを超えられません（ケプラー予想、ヘイルズが証明）。`));

      const drawTop = (host) => {
        host.replaceChildren();
        const W = RXY + 0.62, f = L.fig(host, { x: [-W, W], y: [-W, W], equal: true, maxH: 360, axes: false, grid: false });
        for (let k = 0; k < nL; k++) for (const bl of sc.balls) if (bl.k === k) f.circle(bl.p[0], bl.p[1], rf / 2, { c: LETTER_C[bl.letter], fill: LETTER_C[bl.letter], fo: 0.9, w: 1.1 });
        f.circle(0, 0, rf / 2, { c: 'ink', fill: 'muted', fo: 0.95, w: 2.4 });
        if (nL < 4 && lat >= 2) {
          // where the next layer would sit: over the A positions (HCP) or the C hollows (FCC)
          const o = P.off(nL), oc = P.off(sc.kc);
          for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const x = o[0] - oc[0] + i * P.a1[0] + j * P.a2[0], y = o[1] - oc[1] + i * P.a1[1] + j * P.a2[1]; if (Math.hypot(x, y) < 1.3) f.dot(x, y, { c: 'ink', r: 2.6, layer: 'over' }); }
        }
      };
      drawTop(st.g2);
      st.g3.replaceChildren();
      const fb = L.fig(st.g3, { x: [0, 1], y: [0.4, 4.6], aspect: 0.42, maxH: 200, xlabel: T('density', '密度'), ticksY: PKSHORT.map((s, i) => [4 - i, s]), ticksX: [[0, '0'], [0.25, '0.25'], [0.5, '0.5'], [0.75, '0.75'], [1, '1']] });
      PK.forEach((Q, i) => { const d0 = density(Q); fb.rect(0, 4 - i - 0.3, d0 * (i === lat ? rf ** 3 : 1), 0.6, { c: i === lat ? 'hl' : 'c1', fill: i === lat ? 'hl' : 'c1', fo: i === lat ? 0.85 : 0.35, w: 1 }); const dv = d0 * (i === lat ? rf ** 3 : 1); fb.text(dv < 0.735 && dv > 0.6 ? 0.755 : dv + 0.015, 4 - i, fmt(d0 * (i === lat ? rf ** 3 : 1), 4), { anchor: 'start', small: true, dy: 4 }); });
      fb.vline(Math.PI / Math.sqrt(18), { c: 'ink', w: 1.2, dash: '4 3' });

      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c1', kind: 'fill', label: T('layer position A', '層の位置 A') }, ...(lat ? [{ c: 'c2', kind: 'fill', label: T('layer position B', '層の位置 B') }] : []), ...(lat === 2 ? [{ c: 'c3', kind: 'fill', label: T('layer position C', '層の位置 C') }] : []),
        { c: 'muted', kind: 'dot', label: T('the steel sphere', '鋼の球') }, { c: 'hl', kind: 'dot', label: T('its contact points, and the radius handle', 'その接点と、半径のハンドル') }, ...(cellMode ? [{ c: 'c4', kind: 'fill', label: T('its Voronoi cell', 'そのボロノイ胞') }] : [])]);
      const filled = dens * rf ** 3;
      ctx.readout([
        { k: T('packing, stacking', '充塡、積み方'), v: T(...PKNAME[lat]) + T(', ', '、') + T(...STACK[lat]) },
        { k: T('kissing number', '接触数'), v: String(kis.n), tone: 'key' },
        { k: T('volume per sphere = Voronoi cell', '球一つあたりの体積 = ボロノイ胞'), v: tx`\(${VOL_TEX[lat]}=${fmt(volPerSite(P), 4)}\,d^3\)` },
        { k: T('Voronoi cell', 'ボロノイ胞'), v: T(...CELLNAME[lat]) + T(`, ${vor.faces.length} faces, ${vor.verts.length} vertices`, `、${vor.faces.length} 面、頂点 ${vor.verts.length} 個`) },
        { k: T(tx`density \(\Delta=\tfrac{\pi}{6}d^3/V\)`, tx`密度 \(\Delta=\tfrac{\pi}{6}d^3/V\)`), v: tx`\(${DENS_TEX[lat]}=${fmt(dens, 5)}\)`, tone: 'good' },
        ...(rf < 0.999 ? [{ k: T(tx`filled at radius \(${fmt(rf, 2)}\cdot\tfrac d2\)`, tx`半径 \(${fmt(rf, 2)}\cdot\tfrac d2\) で埋まる割合`), v: tx`\(${fmt(rf, 2)}^3\Delta=${fmt(filled, 4)}\)` }] : []),
      ], [T(tx`The lattice \(\mathbb Z^3\) scaled by \(d\): determinant \(d^3\), minimal vector \(d\). Six neighbors, and only 52% of space filled.`, tx`\(\mathbb Z^3\) を \(d\) 倍した格子で、行列式は \(d^3\)、最小ベクトルは \(d\) です。隣は 6 個で、空間の 52% しか埋まりません。`),
        T(tx`A lattice with basis \(\tfrac{d}{\sqrt3}(1,1,-1),\ \tfrac{d}{\sqrt3}(1,-1,1),\ \tfrac{d}{\sqrt3}(-1,1,1)\): determinant \(\tfrac{4}{3\sqrt3}d^3\) and minimal vector \(d\), so \(\Delta=\tfrac{\pi}{6}d^3\big/\tfrac{4}{3\sqrt3}d^3=\pi\sqrt3/8\). The 6 next neighbors at \(2d/\sqrt3\) cut the 6 square faces of the cell.`, tx`基底 \(\tfrac{d}{\sqrt3}(1,1,-1),\ \tfrac{d}{\sqrt3}(1,-1,1),\ \tfrac{d}{\sqrt3}(-1,1,1)\) の格子で、行列式は \(\tfrac{4}{3\sqrt3}d^3\)、最小ベクトルは \(d\) なので、\(\Delta=\tfrac{\pi}{6}d^3\big/\tfrac{4}{3\sqrt3}d^3=\pi\sqrt3/8\) です。距離 \(2d/\sqrt3\) にある 6 個の次の隣が、胞の 6 枚の正方形の面を切り出します。`),
        T(tx`The lattice \(D_3=\{x\in\mathbb Z^3: x_1+x_2+x_3\ \text{even}\}\) scaled by \(d/\sqrt2\): determinant \(d^3/\sqrt2\), minimal vector \(d\), density \(\pi/\sqrt{18}\approx0.7405\). Its hexagonal layers are perpendicular to a body diagonal of the cube. The ball touches all 12 faces of its cell.`, tx`格子 \(D_3=\{x\in\mathbb Z^3: x_1+x_2+x_3\ \text{が偶数}\}\) を \(d/\sqrt2\) 倍したもので、行列式は \(d^3/\sqrt2\)、最小ベクトルは \(d\)、密度は \(\pi/\sqrt{18}\approx0.7405\) です。六角形の層は立方体の体対角線に垂直です。球は胞の 12 枚の面すべてに接します。`),
        T(tx`Not a lattice: the move from an \(A\) sphere to a \(B\) sphere, done twice, lands on a hollow, not a sphere. It is a union of two translates of one lattice, with the same volume per sphere and the same density as FCC, and its cell has a horizontal mirror plane, which the FCC cell, seen along the same axis, lacks.`, tx`これは格子ではありません。\(A\) の球から \(B\) の球への平行移動を 2 回行うと、球ではなくくぼみに着くからです。一つの格子の二つの平行移動の和集合で、球一つあたりの体積も密度も FCC と同じです。胞には水平な鏡映面があります。同じ軸から見た FCC の胞にはこれがありません。`)][lat]);

      const drawFlat = () => { st.v3.replaceChildren(); drawTop(st.v3); };
      const bead = 0.11;
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.86, maxH: 560, camera: [5.4, -8.2, 6.6], target: [0, 0, 0.8], fov: 32,
        label: T('3D sphere packing. Drag to rotate, drag the gold handle to change the radius.', '3D の球充塡。ドラッグで回転、金色のハンドルをドラッグすると半径が変わります。'),
        init(S) {
          st.flat = false; st.S = S; st.key = null;
          const THREE = S.THREE;
          st.balls = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 48, 32), S.mat(new THREE.Color(1, 1, 1), { rough: 0.26, coat: 0.85, coatRough: 0.12 }), 200);
          st.balls.count = 0; st.balls.castShadow = true; st.balls.receiveShadow = true; st.balls.frustumCulled = false; S.add(st.balls);
          st.centre = S.sphere([0, 0, 0], 0.5, { c: '#c9ced4', metal: 0.95, rough: 0.16, coat: 0.4 });
          st.cell = new THREE.Mesh(new THREE.BufferGeometry(), S.mat('c4', { opacity: 0.2, rough: 0.35, coat: 0.3, side: THREE.DoubleSide }));
          st.cell.userData.noOcclude = true; S.add(st.cell);
          st.edges = S.lines([], { c: 'c4', w: 2.2, opacity: 0.95 });
          st.contacts = S.points([[0, 0, -50]], { c: 'hl', r: 0.045, max: 14, glow: 0.3, metal: 0.6, rough: 0.2 });
          st.labels = [0, 1, 2, 3].map(() => S.label('', [0, 0, 0], { to: [0, 0, 0], dx: 0, dy: 10 }));
          st.rl = S.label(tx`\(r\)`, [0, 0, 0], { align: 'middle', to: [0, 0, 0] });
          st.hdl = S.handle([0, 0, 1], { c: 'hl', r: 0.085, facing: true, onDrag: (q) => {
            const c = st.cur, cz = c.sc.centre[2], r = clamp(Math.round(2 * (q.z - cz - 0.1) * 100) / 100, 0.3, 1);
            ctx.set('rf', r); return [0, 0, cz + r / 2 + 0.1];
          } });
          st.hdl.castShadow = false;
        },
        update(S) {
          const c = st.cur, THREE = S.THREE, P0 = c.sc.P, cz = c.sc.centre[2];
          const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), Sc = new THREE.Vector3(), V = new THREE.Vector3(), cols = LETTER_C.map((t) => S.colour(t));
          const list = c.cellMode ? c.nbr : c.sc.balls;
          list.slice(0, 200).forEach((b, i) => { const rb = c.cellMode ? (b.near ? bead * 1.35 : bead) : c.rf / 2; M4.compose(V.set(...b.p), Q, Sc.set(rb, rb, rb)); st.balls.setMatrixAt(i, M4); st.balls.setColorAt(i, cols[b.letter]); });
          st.balls.count = Math.min(200, list.length); st.balls.instanceMatrix.needsUpdate = true; if (st.balls.instanceColor) st.balls.instanceColor.needsUpdate = true;
          st.centre.position.set(0, 0, cz); st.centre.scale.setScalar(c.rf / 2);
          // the Voronoi cell, translated to the gold sphere
          const pos = [];
          for (const fc of c.vor.faces) for (let m = 1; m + 1 < fc.idx.length; m++) for (const vi of [fc.idx[0], fc.idx[m], fc.idx[m + 1]]) { const p = c.vor.verts[vi]; pos.push(p[0], p[1], p[2] + cz); }
          const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
          st.cell.geometry.dispose(); st.cell.geometry = g; st.cell.visible = c.cellMode;
          st.edges.update(c.cellMode ? c.vor.edges.map(([a, b]) => [[c.vor.verts[a][0], c.vor.verts[a][1], c.vor.verts[a][2] + cz], [c.vor.verts[b][0], c.vor.verts[b][1], c.vor.verts[b][2] + cz]]) : []);
          const showC = c.rf > 0.995 || c.cellMode;
          st.contacts.update(showC ? c.kis.contacts.map((q) => [q[0] * (c.cellMode ? c.rf : 1) / 2, q[1] * (c.cellMode ? c.rf : 1) / 2, cz + q[2] * (c.cellMode ? c.rf : 1) / 2]) : [[0, 0, -50]]);
          st.contacts.visible = showC;
          st.hdl.at([0, 0, cz + c.rf / 2 + 0.1]); st.rl.set([0, 0, cz + c.rf / 2 + 0.62]).point([0, 0, cz + c.rf / 2 + 0.1]);
          const key = c.lat + ':' + c.nL + ':' + c.cellMode;
          if (st.key !== key) {
            st.key = key; S.fitStage();
            const P = []; for (const q of c.cellMode ? [...c.vor.verts.map((w) => [w[0], w[1], w[2] + cz]), ...c.nbr.filter((n) => n.near).map((n) => n.p)] : c.sc.balls.map((b) => b.p)) { const h = c.cellMode ? 0.12 : 0.5; P.push([q[0] + h, q[1], q[2]], [q[0] - h, q[1], q[2]], [q[0], q[1] + h, q[2]], [q[0], q[1] - h, q[2]], [q[0], q[1], q[2] + h], [q[0], q[1], q[2] - h]); }
            P.push([0, 0, cz + 1.05]);
            const dir = c.cellMode ? [3.7, -4.9, 2.7] : [5.0, -8.2, 5.6]; frame(S, P, dir, c.cellMode ? [-0.88, 0.88, -0.8, 0.84] : [-0.92, 0.82, -0.8, 0.76]);
            // each layer's letter stands to the right of its outermost sphere
            const rl = Math.hypot(dir[0], dir[1]), rt = [-dir[1] / rl, dir[0] / rl], side = (b) => b.p[0] * rt[0] + b.p[1] * rt[1];
            for (let k = 0; k < 4; k++) {
              const on = k < c.nL && !c.cellMode; st.labels[k].show(on); if (!on) continue;
              const score = (q) => side(q) + (k < c.nL - 1 ? 0.8 : 0) * (q.p[0] * dir[0] + q.p[1] * dir[1]) / rl, b = c.sc.balls.filter((q) => q.k === k).reduce((a, q) => (score(q) > score(a) ? q : a));   // the lower layers show only in front
              const w = side(b), top = Math.max(...c.sc.balls.map(side)) + 0.95; st.labels[k].set([b.p[0] + rt[0] * (top - w), b.p[1] + rt[1] * (top - w), b.p[2]], tx`\(${'ABC'[P0.letter(k)]}\)`).point([b.p[0] + rt[0] * 0.42, b.p[1] + rt[1] * 0.42, b.p[2]]);
            }
          }
          S.invalidate();
        },
        fallback() { st.flat = true; drawFlat(); },
      });
      if (st.flat) drawFlat();
    },
  };
})();
