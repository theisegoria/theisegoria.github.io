'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * 1. Polar duality.  K_s is the unit ball of the l_p norm with p = 1/s (s = 0 is the cube, s = 1/2 the ball, s = 1 the
   *    octahedron).  Its polar K° = { y : <x,y> <= 1 for all x in K } is the unit ball of the conjugate norm l_q,
   *    1/p + 1/q = 1, which is K_{1-s}.  The support function of K is the norm of the polar, h_K(y) = |y|_q.
   *    vol K_s = 8 Gamma(1+s)^3 / Gamma(1+3s), so the Mahler product vol(K) vol(K°) = M(s) runs from 32/3 (cube, octahedron)
   *    up to (4 pi / 3)^2 (the ball), the Blaschke-Santalo maximum.
   * 2. Minkowski sums.  h_{A+B} = h_A + h_B, area(A + tD) = area(A) + t perimeter(A) + pi t^2 (Steiner), and
   *    sqrt area(A+B) >= sqrt area(A) + sqrt area(B) (Brunn-Minkowski), with equality exactly for homothetic A and B.
   * 3. Hulls and separation.  The convex hull of a finite set is a polytope; two disjoint polytopes are separated by the
   *    plane through the midpoint of their closest points, and max over unit n of [min_B <n,x> - max_A <n,x>] equals the distance.
   */
  const gammaFn = (x) => {
    if (x < 0.5) return PI / (Math.sin(PI * x) * gammaFn(1 - x));
    x -= 1;
    const c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    let a = c[0]; const t = x + 7.5;
    for (let i = 1; i < 9; i++) a += c[i] / (x + i);
    return Math.sqrt(TAU) * Math.pow(t, x + 0.5) * Math.exp(-t) * a;
  };
  const expP = (s) => (s <= 0 ? Infinity : 1 / s);                 // exponent of K_s
  const expQ = (s) => (s >= 1 ? Infinity : 1 / (1 - s));           // exponent of its polar
  const normP = (y, p) => {
    const a = Math.abs(y[0]), b = Math.abs(y[1]), c = Math.abs(y[2]);
    if (p === Infinity) return Math.max(a, b, c);
    if (p === 1) return a + b + c;
    const m = Math.max(a, b, c); if (m === 0) return 0;
    return m * Math.pow(Math.pow(a / m, p) + Math.pow(b / m, p) + Math.pow(c / m, p), 1 / p);
  };
  const volLp = (s) => (8 * Math.pow(gammaFn(1 + s), 3)) / gammaFn(1 + 3 * s);
  const mahler = (s) => volLp(s) * volLp(1 - s);
  const MAHLER_MIN = 32 / 3, MAHLER_MAX = Math.pow((4 * PI) / 3, 2);
  const dirOf = (az, pol) => [Math.sin(pol) * Math.cos(az), Math.sin(pol) * Math.sin(az), Math.cos(pol)];
  const radialLp = (d, e) => 1 / normP(d, e);                         // distance to the boundary of the e-ball along d
  const polarPoint = (s, az, pol) => { const d = dirOf(az, pol), r = radialLp(d, expQ(s)); return [d[0] * r, d[1] * r, d[2] * r]; };
  const supportPoint = (y, s) => {                                    // the point of K_s where <x, y> is greatest
    const p = expP(s), q = expQ(s), sg = Math.sign;
    if (p === Infinity) return [sg(y[0]), sg(y[1]), sg(y[2])];
    if (q === Infinity) {
      const a = y.map(Math.abs), i = a[0] >= a[1] && a[0] >= a[2] ? 0 : a[1] >= a[2] ? 1 : 2, x = [0, 0, 0]; x[i] = sg(y[i]); return x;
    }
    const n = normP(y, q);
    return y.map((t) => sg(t) * Math.pow(Math.abs(t) / n, q - 1));
  };
  const hK = (y, s) => normP(y, expQ(s));
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const mul3 = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len3 = (a) => Math.hypot(a[0], a[1], a[2]);
  const unit3 = (a) => { const n = len3(a) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };
  const polarState = (s, az, pol) => {
    const y = polarPoint(s, az, pol), x = supportPoint(y, s), ny = len3(y);
    return { y, x, ny, dist: 1 / ny, foot: mul3(y, 1 / (ny * ny)), h: hK(y, s), pair: dot3(x, y), nx: normP(x, expP(s)) };
  };

  /* ---------------- planar convex bodies ---------------- */
  const cross2 = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const hull2 = (pts) => {                                            // Andrew's monotone chain, counter-clockwise, no collinear vertices
    const p = pts.map((q) => [q[0], q[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const u = p.filter((q, i) => i === 0 || Math.abs(q[0] - p[i - 1][0]) > 1e-12 || Math.abs(q[1] - p[i - 1][1]) > 1e-12);
    if (u.length < 3) return u;
    const lo = [], up = [];
    for (const q of u) { while (lo.length >= 2 && cross2(lo[lo.length - 2], lo[lo.length - 1], q) <= 1e-12) lo.pop(); lo.push(q); }
    for (let i = u.length - 1; i >= 0; i--) { const q = u[i]; while (up.length >= 2 && cross2(up[up.length - 2], up[up.length - 1], q) <= 1e-12) up.pop(); up.push(q); }
    lo.pop(); up.pop();
    const h = lo.concat(up);
    return h.length === 2 && Math.hypot(h[0][0] - h[1][0], h[0][1] - h[1][1]) < 1e-12 ? [h[0]] : h;
  };
  const polyArea = (P) => { let a = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
  const polyPerim = (P) => { let a = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; a += Math.hypot(q[0] - p[0], q[1] - p[1]); } return P.length < 2 ? 0 : a; };
  const hSupport = (P, th) => { const c = Math.cos(th), s = Math.sin(th); let m = -Infinity; for (const p of P) m = Math.max(m, p[0] * c + p[1] * s); return m; };
  const supportPt2 = (P, th) => { const c = Math.cos(th), s = Math.sin(th); let m = -Infinity, k = 0; P.forEach((p, i) => { const v = p[0] * c + p[1] * s; if (v > m + 1e-12) { m = v; k = i; } }); return P[k]; };
  const minkowski = (A, B) => { const out = []; for (const a of A) for (const b of B) out.push([a[0] + b[0], a[1] + b[1]]); return hull2(out); };
  const scaleP = (P, k) => P.map((p) => [p[0] * k, p[1] * k]);
  const rotP = (P, a) => { const c = Math.cos(a), s = Math.sin(a); return P.map((p) => [p[0] * c - p[1] * s, p[0] * s + p[1] * c]); };
  const shiftP = (P, v) => P.map((p) => [p[0] + v[0], p[1] + v[1]]);
  const regularP = (n, R, rot = 0) => L.seq(n, (i) => [R * Math.cos(rot + (TAU * i) / n), R * Math.sin(rot + (TAU * i) / n)]);
  const DISC_N = 180;
  // shapes for the body A (centred on the origin) and the body B
  const shapeA = (k, a) => scaleP([
    [[-1, -1], [1, -1], [1, 1], [-1, 1]],
    regularP(3, 1, PI / 2),
    regularP(6, 1, 0),
    [[-1.4, -0.7], [1.4, -0.7], [1.4, 0.7], [-1.4, 0.7]],
  ][k], a);
  const shapeB = (k, t, rot) => rotP(scaleP([
    regularP(DISC_N, 1, 0),
    [[-1, 0], [1, 0]],
    regularP(3, 1, PI / 2),
    [[-1, -1], [1, -1], [1, 1], [-1, 1]],
  ][k], t), rot);
  const mixedArea = (A, B) => (polyArea(minkowski(A, B)) - polyArea(A) - polyArea(B)) / 2;   // V(A,B) in 2D
  const steiner = (A, t) => polyArea(A) + polyPerim(A) * t + PI * t * t;                       // area of A + tD for a disc D of radius 1
  const minkState = (v) => {
    const A = shapeA(v.ka, v.a), B = shapeB(v.kb, v.t, v.rot * DEG), S = minkowski(A, B), th = v.th * DEG;
    const aA = polyArea(A), aB = polyArea(B), aS = polyArea(S);
    return { A, B, S, th, aA, aB, aS, pA: polyPerim(A), pB: polyPerim(B), pS: polyPerim(S), V: (aS - aA - aB) / 2, hA: hSupport(A, th), hB: hSupport(B, th), hS: hSupport(S, th), bm: Math.sqrt(aS) / (Math.sqrt(aA) + Math.sqrt(aB)) };
  };

  /* ---------------- polytopes in space ---------------- */
  const hull3 = (P, eps = 1e-9) => {
    const n = P.length, planes = [];
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
      const c = cross3(sub3(P[j], P[i]), sub3(P[k], P[i])), l = len3(c); if (l < 1e-12) continue;
      let nn = [c[0] / l, c[1] / l, c[2] / l], d = dot3(nn, P[i]), pos = false, neg = false;
      for (let m = 0; m < n; m++) { const s = dot3(nn, P[m]) - d; if (s > eps) pos = true; else if (s < -eps) neg = true; if (pos && neg) break; }
      if ((pos && neg) || (!pos && !neg)) continue;
      if (pos) { nn = [-nn[0], -nn[1], -nn[2]]; d = -d; }
      if (planes.some((q) => dot3(q.n, nn) > 1 - 1e-9 && Math.abs(q.d - d) < 1e-7)) continue;
      const idx = []; for (let m = 0; m < n; m++) if (Math.abs(dot3(nn, P[m]) - d) <= eps * 10) idx.push(m);
      planes.push({ n: nn, d, idx });
    }
    const faces = planes.map((pl) => {
      const c = [0, 0, 0]; pl.idx.forEach((m) => { c[0] += P[m][0]; c[1] += P[m][1]; c[2] += P[m][2]; });
      const k = 1 / pl.idx.length, ctr = [c[0] * k, c[1] * k, c[2] * k], e1 = unit3(sub3(P[pl.idx[0]], ctr)), e2 = cross3(pl.n, e1);
      const idx = pl.idx.slice().sort((a, b) => Math.atan2(dot3(sub3(P[a], ctr), e2), dot3(sub3(P[a], ctr), e1)) - Math.atan2(dot3(sub3(P[b], ctr), e2), dot3(sub3(P[b], ctr), e1)));
      return { n: pl.n, d: pl.d, idx };
    });
    const vset = new Set(); faces.forEach((f) => f.idx.forEach((m) => vset.add(m)));
    const ekey = new Map();
    faces.forEach((f) => f.idx.forEach((a, i) => { const b = f.idx[(i + 1) % f.idx.length], key = a < b ? a + ',' + b : b + ',' + a; if (!ekey.has(key)) ekey.set(key, [Math.min(a, b), Math.max(a, b)]); }));
    const tris = []; faces.forEach((f) => { for (let i = 1; i + 1 < f.idx.length; i++) tris.push([f.idx[0], f.idx[i], f.idx[i + 1]]); });
    const vs = [...vset].sort((a, b) => a - b), es = [...ekey.values()];
    let cen = [0, 0, 0]; vs.forEach((m) => { cen = add3(cen, P[m]); }); cen = mul3(cen, 1 / vs.length);
    return { P, faces, tris, V: vs, E: es, nV: vs.length, nE: es.length, nF: faces.length, centre: cen };
  };
  const hullVolume = (H) => { let v = 0; for (const t of H.tris) v += dot3(H.P[t[0]], cross3(H.P[t[1]], H.P[t[2]])) / 6; return v; };
  const insideHull = (H, p, eps = 1e-9) => H.faces.every((f) => dot3(f.n, p) - f.d < -eps);
  const closestOnTri = (p, a, b, c) => {
    const ab = sub3(b, a), ac = sub3(c, a), ap = sub3(p, a), d1 = dot3(ab, ap), d2 = dot3(ac, ap);
    if (d1 <= 0 && d2 <= 0) return a;
    const bp = sub3(p, b), d3 = dot3(ab, bp), d4 = dot3(ac, bp);
    if (d3 >= 0 && d4 <= d3) return b;
    const vc = d1 * d4 - d3 * d2;
    if (vc <= 0 && d1 >= 0 && d3 <= 0) return add3(a, mul3(ab, d1 / (d1 - d3)));
    const cp = sub3(p, c), d5 = dot3(ab, cp), d6 = dot3(ac, cp);
    if (d6 >= 0 && d5 <= d6) return c;
    const vb = d5 * d2 - d1 * d6;
    if (vb <= 0 && d2 >= 0 && d6 <= 0) return add3(a, mul3(ac, d2 / (d2 - d6)));
    const va = d3 * d6 - d5 * d4;
    if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) return add3(b, mul3(sub3(c, b), (d4 - d3) / (d4 - d3 + d5 - d6)));
    const den = 1 / (va + vb + vc);
    return add3(a, add3(mul3(ab, vb * den), mul3(ac, vc * den)));
  };
  const closestSegSeg = (p1, q1, p2, q2) => {
    const d1 = sub3(q1, p1), d2 = sub3(q2, p2), r = sub3(p1, p2), a = dot3(d1, d1), e = dot3(d2, d2), f = dot3(d2, r), EPS = 1e-12;
    let s, t;
    if (a <= EPS && e <= EPS) { s = 0; t = 0; }
    else if (a <= EPS) { s = 0; t = clamp(f / e, 0, 1); }
    else {
      const c = dot3(d1, r);
      if (e <= EPS) { t = 0; s = clamp(-c / a, 0, 1); }
      else {
        const b = dot3(d1, d2), den = a * e - b * b;
        s = den > EPS ? clamp((b * f - c * e) / den, 0, 1) : 0;
        t = (b * s + f) / e;
        if (t < 0) { t = 0; s = clamp(-c / a, 0, 1); } else if (t > 1) { t = 1; s = clamp((b - c) / a, 0, 1); }
      }
    }
    return [add3(p1, mul3(d1, s)), add3(p2, mul3(d2, t))];
  };
  const segHitsTri = (p, q, a, b, c) => {                              // Moller-Trumbore, segment p->q
    const d = sub3(q, p), e1 = sub3(b, a), e2 = sub3(c, a), h = cross3(d, e2), det = dot3(e1, h);
    if (Math.abs(det) < 1e-14) return false;
    const f = 1 / det, s = sub3(p, a), u = f * dot3(s, h); if (u < -1e-12 || u > 1 + 1e-12) return false;
    const qv = cross3(s, e1), v = f * dot3(d, qv); if (v < -1e-12 || u + v > 1 + 1e-12) return false;
    const t = f * dot3(e2, qv); return t >= -1e-12 && t <= 1 + 1e-12;
  };
  const hullsOverlap = (A, B) => {
    const inA = B.V.some((m) => insideHull(A, B.P[m], 0)), inB = A.V.some((m) => insideHull(B, A.P[m], 0));
    if (inA || inB) return true;
    for (const [i, j] of A.E) for (const t of B.tris) if (segHitsTri(A.P[i], A.P[j], B.P[t[0]], B.P[t[1]], B.P[t[2]])) return true;
    for (const [i, j] of B.E) for (const t of A.tris) if (segHitsTri(B.P[i], B.P[j], A.P[t[0]], A.P[t[1]], A.P[t[2]])) return true;
    return false;
  };
  const hullDistance = (A, B) => {                                    // exact distance between two convex polytopes
    if (hullsOverlap(A, B)) return { d: 0, overlap: true, pa: A.centre, pb: B.centre };
    let best = { d: Infinity, pa: null, pb: null };
    const take = (pa, pb) => { const d = len3(sub3(pa, pb)); if (d < best.d) best = { d, pa, pb }; };
    for (const m of A.V) for (const t of B.tris) take(A.P[m], closestOnTri(A.P[m], B.P[t[0]], B.P[t[1]], B.P[t[2]]));
    for (const m of B.V) for (const t of A.tris) take(closestOnTri(B.P[m], A.P[t[0]], A.P[t[1]], A.P[t[2]]), B.P[m]);
    for (const [i, j] of A.E) for (const [k, l] of B.E) { const [pa, pb] = closestSegSeg(A.P[i], A.P[j], B.P[k], B.P[l]); take(pa, pb); }
    return { d: best.d, overlap: false, pa: best.pa, pb: best.pb };
  };
  const extent = (H, n) => { let lo = Infinity, hi = -Infinity; for (const m of H.V) { const t = dot3(n, H.P[m]); lo = Math.min(lo, t); hi = Math.max(hi, t); } return [lo, hi]; };
  const gapAlong = (A, B, n) => extent(B, n)[0] - extent(A, n)[1];     // positive: the planes <n,x> = c separate A from B
  const rotZ = (P, a) => { const c = Math.cos(a), s = Math.sin(a); return P.map((p) => [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]]); };
  const SOLIDS = [
    ['cube', [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]]],
    ['octahedron', [[1.4, 0, 0], [-1.4, 0, 0], [0, 1.4, 0], [0, -1.4, 0], [0, 0, 1.4], [0, 0, -1.4]]],
    ['tetrahedron', [[0.9, 0.9, 0.9], [0.9, -0.9, -0.9], [-0.9, 0.9, -0.9], [-0.9, -0.9, 0.9]]],
    ['prism', [0, 1, 2].flatMap((i) => [-0.9, 0.9].map((z) => [1.2 * Math.cos(PI / 2 + (TAU * i) / 3), 1.2 * Math.sin(PI / 2 + (TAU * i) / 3), z]))],
    ['cloud', [[1.25, 0.1, 0.1], [-0.55, 1.1, 0.3], [-0.65, -1.0, 0.15], [0.05, 0.0, 1.35], [0.2, 0.15, -1.2], [0.7, 0.75, 0.55], [-0.2, -0.1, 0.35], [0.3, -0.35, -0.2], [0.1, 0.2, 0.05], [0.75, -0.75, -0.35], [-1.0, 0.25, -0.5], [-0.1, 0.75, -0.75]]],
  ];
  const solidPoints = (k) => SOLIDS[k][1].map((p) => p.slice());
  const poseSolid = (k, rz, off) => rotZ(solidPoints(k), rz).map((p) => add3(p, off));
  const sepState = (v) => {
    const A = hull3(solidPoints(v.ka)), B = hull3(poseSolid(v.kb, v.rz * DEG, [v.bx, v.by, v.bz])), r = hullDistance(A, B);
    let n0 = r.overlap ? unit3(sub3(B.centre, A.centre)) : unit3(sub3(r.pb, r.pa));
    if (len3(sub3(B.centre, A.centre)) < 1e-9 && r.overlap) n0 = [1, 0, 0];
    let ax = cross3(n0, [0, 0, 1]); ax = len3(ax) < 1e-6 ? [0, 1, 0] : unit3(ax);
    const perp = cross3(ax, n0), dirAt = (psi) => add3(mul3(n0, Math.cos(psi)), mul3(perp, Math.sin(psi)));
    const psi = v.psi * DEG, n = dirAt(psi), gA = extent(A, n), gB = extent(B, n);
    return { A, B, r, n0, ax, dirAt, psi, n, gA, gB, gap: gB[0] - gA[1] };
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

  /* ================= 1. polar duality of the l_p balls (3D) ================= */
  const CK = [-1.95, 0, 0], CP = [1.95, 0, 0];
  const planeQuad = (S, centre, nrm, half) => {                       // a flat square of half-width `half`, perpendicular to nrm
    const THREE = S.THREE, n = unit3(nrm), a = Math.abs(n[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], e1 = unit3(cross3(n, a)), e2 = cross3(n, e1);
    const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => add3(centre, add3(mul3(e1, half * i), mul3(e2, half * j))));
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([...c[0], ...c[1], ...c[2], ...c[0], ...c[2], ...c[3]]), 3));
    g.computeVertexNormals(); return g;
  };
  D['convex-polar'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx; st.v = v;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const s = v.s, p = expP(s), q = expQ(s), az = v.az * DEG, pol = v.pol * DEG, E = polarState(s, az, pol);
      const V1 = volLp(s), V2 = volLp(1 - s), M = mahler(s), pt = (e) => (e === Infinity ? tx`\infty` : fmt(e, 3));
      L.setText(st.cap1, T(tx`Left: the unit ball \(K\) of the \(\ell_p\) norm, with \(p=1/s\). Right: its polar \(K^\circ\), all the \(y\) with \(\langle x,y\rangle\le1\) for every \(x\) in \(K\). It is the \(\ell_q\) ball with \(1/p+1/q=1\), so the cube and the octahedron swap, and the sphere is its own polar. Drag the gold point on \(K^\circ\): the gold plane \(\langle x,y\rangle=1\) is the tangent plane of \(K\) that it stands for, touching \(K\) at the gold dot \(x^*\).`, tx`左：\(\ell_p\) ノルムの単位球 \(K\) で、\(p=1/s\) です。右：その極 \(K^\circ\) で、\(K\) のすべての \(x\) について \(\langle x,y\rangle\le1\) となる \(y\) の全体です。これは \(1/p+1/q=1\) を満たす \(\ell_q\) 球なので、立方体と正八面体が入れ替わり、球は自分自身の極になります。\(K^\circ\) 上の金色の点をドラッグしてください。金色の平面 \(\langle x,y\rangle=1\) はその点が表す \(K\) の接平面で、金色の点 \(x^*\) で \(K\) に接します。`));
      L.setText(st.cap2, T(tx`Volumes of \(K\) and \(K^\circ\) and their product as \(s\) runs from the cube (\(s=0\)) through the ball (\(s=\tfrac12\)) to the octahedron (\(s=1\)). Scaling \(K\) by \(c\) scales \(K^\circ\) by \(1/c\), so the product does not change: it measures shape alone. Drag the gold point along the product.`, tx`\(s\) を立方体（\(s=0\)）から球（\(s=\tfrac12\)）、正八面体（\(s=1\)）まで動かしたときの、\(K\) と \(K^\circ\) の体積とその積です。\(K\) を \(c\) 倍すると \(K^\circ\) は \(1/c\) 倍になるので積は変わらず、形だけを測る量になります。金色の点を積の曲線に沿ってドラッグしてください。`));
      // ---- the plot
      st.g2.replaceChildren(); st.leg.replaceChildren();
      const f = L.fig(st.g2, { x: [0, 1], y: [0, 19.9], aspect: 0.74, maxH: 400, xlabel: T(tx`\(s=1/p\) (cube, ball, octahedron)`, tx`\(s=1/p\)（立方体、球、正八面体）`), ylabel: T('volume', '体積'), ticksX: [[0, '0'], [0.25, '¼'], [0.5, '½'], [0.75, '¾'], [1, '1']] });
      f.hline(MAHLER_MIN, { c: 'c3', dash: '5 4', w: 1.4 }); f.hline(MAHLER_MAX, { c: 'c4', dash: '5 4', w: 1.4 });
      f.text(0.5, MAHLER_MIN, T(tx`\(32/3\): cube and octahedron`, tx`\(32/3\)：立方体と正八面体`), { small: true, c: 'c3', anchor: 'middle', dy: 15 });
      f.text(0.985, MAHLER_MAX, T(tx`\((4\pi/3)^2\): the ball`, tx`\((4\pi/3)^2\)：球`), { small: true, c: 'c4', anchor: 'end', dy: -7 });
      f.line(L.sample(0, 1, 201, (x) => [x, volLp(x)]), { c: 'c1', w: 2.2 });
      f.line(L.sample(0, 1, 201, (x) => [x, volLp(1 - x)]), { c: 'c2', w: 2.2 });
      f.line(L.sample(0, 1, 201, (x) => [x, mahler(x)]), { c: 'ink', w: 3 });
      f.text(0.12, volLp(0.12) + 0.75, tx`\(\operatorname{vol}K\)`, { small: true, c: 'c1', anchor: 'middle' });
      f.text(0.88, volLp(0.12) + 0.75, tx`\(\operatorname{vol}K^\circ\)`, { small: true, c: 'c2', anchor: 'middle' });
      f.text(0.17, mahler(0.17) - 1.7, T('product', '積'), { small: true, anchor: 'start' });
      f.handle(s, M, { c: 'hl', axis: 'x', bounds: [0, 1, 0, 19.5], snap: 0.01, label: T('shape', '形'), onDrag: (x) => ctx.set('s', Math.round(clamp(x, 0, 1) * 100) / 100) });
      f.hover((x) => { if (x < 0 || x > 1) return null; return { x, y: mahler(x), text: `s = ${fmt(x, 3)} · ${fmt(volLp(x), 3)} × ${fmt(volLp(1 - x), 3)} = ${fmt(mahler(x), 4)}` }; });
      L.legend(st.leg, [{ c: 'c1', label: tx`\(\operatorname{vol}K\)` }, { c: 'c2', label: T(tx`\(\operatorname{vol}K^\circ\) (polar)`, tx`\(\operatorname{vol}K^\circ\)（極）`) }, { c: 'ink', label: T(tx`product \(\operatorname{vol}K\cdot\operatorname{vol}K^\circ\)`, tx`積 \(\operatorname{vol}K\cdot\operatorname{vol}K^\circ\)`) }, { c: 'c3', dash: true, label: T(tx`smallest: \(32/3\)`, tx`最小値：\(32/3\)`) }, { c: 'c4', dash: true, label: T(tx`largest: \((4\pi/3)^2\)`, tx`最大値：\((4\pi/3)^2\)`) }, { kind: 'dot', c: 'hl', label: T('tangent plane and its dual point', '接平面とその双対の点') }]);
      const frac = (M - MAHLER_MIN) / (MAHLER_MAX - MAHLER_MIN);
      ctx.readout([
        { k: T(tx`\(K\) is the \(\ell_p\) ball, \(K^\circ\) the \(\ell_q\) ball`, tx`\(K\) は \(\ell_p\) 球、\(K^\circ\) は \(\ell_q\) 球`), v: tx`\(p=${pt(p)},\ q=${pt(q)}\)`, tone: 'key' },
        { k: T(tx`\(\operatorname{vol}K\), \(\operatorname{vol}K^\circ\), product`, tx`\(\operatorname{vol}K\)、\(\operatorname{vol}K^\circ\)、積`), v: `${fmt(V1, 4)},  ${fmt(V2, 4)},  ${fmt(M, 4)}` },
        { k: T(tx`where the product sits between \(32/3\) and \((4\pi/3)^2\)`, tx`積が \(32/3\) と \((4\pi/3)^2\) の間のどこにあるか`), v: `${fmt(frac * 100, 3)}%` },
        { k: T(tx`point \(y\) on \(K^\circ\), where \(\|y\|_q=1\)`, tx`\(K^\circ\) 上の点 \(y\)（\(\|y\|_q=1\)）`), v: `(${fmt(E.y[0], 3)}, ${fmt(E.y[1], 3)}, ${fmt(E.y[2], 3)})` },
        { k: T(tx`touching point \(x^*\) on \(K\), where \(\|x^*\|_p=1\)`, tx`\(K\) 上の接点 \(x^*\)（\(\|x^*\|_p=1\)）`), v: `(${fmt(E.x[0], 3)}, ${fmt(E.x[1], 3)}, ${fmt(E.x[2], 3)})` },
        { k: T(tx`distance of the plane from the center, \(1/|y|\)`, tx`平面と中心の距離 \(1/|y|\)`), v: fmt(E.dist, 4) },
      ], T(tx`The support function of \(K\) in the direction \(y\) is the norm of \(y\) in the polar, \(h_K(y)=\|y\|_q\), which equals 1 exactly on the surface of \(K^\circ\): this is why points of \(K^\circ\) are the tangent planes of \(K\). As \(y\) moves, the touching point \(x^*\) glides over a rounded body; on the cube and the octahedron, where whole faces and edges share a plane, it jumps.`, tx`\(K\) の \(y\) 方向の支持関数は極のノルム \(h_K(y)=\|y\|_q\) に等しく、\(K^\circ\) の表面ではちょうど 1 になります。\(K^\circ\) の点が \(K\) の接平面になるのはそのためです。\(y\) を動かすと、丸みのある物体では接点 \(x^*\) が滑らかに動きますが、面や辺の全体が一枚の平面に接する立方体と正八面体では飛びます。`));
      const key = String(s);
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.7, maxH: 500, camera: [-2.2, -9.2, 3.9], target: [0, 0, 0.1], fov: 34,
        label: T('3D view of a convex body and its polar side by side. Drag to rotate; drag the gold point on the right-hand body to choose a tangent plane of the left-hand body.', '凸体とその極を並べた 3D 図。ドラッグで回転、右の物体の金色の点をドラッグすると、左の物体の接平面を選べます。'),
        init(S) {
          st.flat = false; st.S = S; st.key = null; st.fk = null;
          st.planeMat = S.mat('hl', { opacity: 0.3, rough: 0.3, coat: 0.2 });
          st.rim = S.lines([], { c: 'hl', w: 1.8, opacity: 0.95 });
          st.arrK = S.arrow(CK, [0.5, 0, 0], { c: 'hl', r: 0.022 });
          st.contact = S.sphere(CK, 0.075, { c: 'hl' });
          st.hdl = S.handle(add3(CP, E.y), { c: 'hl', r: 0.1, facing: true, onDrag: (qv) => {
            const d = unit3(sub3([qv.x, qv.y, qv.z], CP)), pol2 = clamp(Math.acos(clamp(d[2], -1, 1)) / DEG, 5, 175), az2 = (((Math.atan2(d[1], d[0]) / DEG) % 360) + 360) % 360;
            st.ctx.set('az', Math.round(az2), true); st.ctx.set('pol', Math.round(pol2));
            return add3(CP, polarPoint(st.v.s, Math.round(az2) * DEG, Math.round(pol2) * DEG));
          } });
          st.lab = [S.label(tx`\(K\)`, [0, 0, 0], { align: 'middle', dy: 8 }), S.label(tx`\(K^\circ\)`, [0, 0, 0], { align: 'middle', dy: 8 }), S.label(tx`\(x^*\)`, [0, 0, 0], { align: 'middle', dy: 8, to: [0, 0, 0] }), S.label(tx`\(y\)`, [0, 0, 0], { align: 'middle', dy: 8, to: [0, 0, 0] })];
        },
        update(S) {
          if (st.key !== key) {
            st.key = key;
            const fK = (u, w) => { const d = [Math.sin(w) * Math.cos(u), Math.sin(w) * Math.sin(u), Math.cos(w)], r = radialLp(d, p); return [CK[0] + d[0] * r, CK[1] + d[1] * r, CK[2] + d[2] * r]; };
            const fP = (u, w) => { const d = [Math.sin(w) * Math.cos(u), Math.sin(w) * Math.sin(u), Math.cos(w)], r = radialLp(d, q); return [CP[0] + d[0] * r, CP[1] + d[1] * r, CP[2] + d[2] * r]; };
            st.sK?.removeFromParent(); st.sP?.removeFromParent();
            st.sK = S.surface(fK, { u: [0, TAU], v: [0, PI], nu: 192, nv: 96, c: 'c1', rough: 0.3, coat: 0.7 });
            st.sP = S.surface(fP, { u: [0, TAU], v: [0, PI], nu: 192, nv: 96, c: 'c2', rough: 0.3, coat: 0.7 });
          }
          const e = polarState(s, az, pol), yv = add3(CP, e.y), xc = add3(CK, e.x);
          st.hdl.at(yv);
          st.contact.at(xc);
          st.plane?.removeFromParent(); st.plane?.geometry.dispose();
          const nr = unit3(e.y); st.arrK.set(xc, mul3(nr, 0.55));                                     // the normal of the plane, parallel to y
          st.plane = new S.THREE.Mesh(planeQuad(S, add3(xc, mul3(nr, 0.004)), e.y, 0.95), st.planeMat); S.add(st.plane);
          const gp = st.plane.geometry.attributes.position, cr = [0, 1, 2, 5].map((i) => [gp.getX(i), gp.getY(i), gp.getZ(i)]); st.rim.update(cr.map((c, i) => [c, cr[(i + 1) % 4]]));
          if (!st.fk) {
            st.fk = 1; const P = []; for (const c of [CK, CP]) for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) P.push([c[0] + 1.12 * x, 1.0 * y, 1.08 * z]);
            frame(S, P, [-2.6, -9.4, 3.7], [-0.95, 0.95, -0.76, 0.7]);
            const at = (q) => new S.THREE.Vector3(...q).project(S.camera).x; st.lab[0].set(spot(S, at(CK), 0.86)); st.lab[1].set(spot(S, at(CP), 0.86));
          }
          S.camera.updateMatrixWorld();
          const beside = (it, q, dx, dy) => { const n = new S.THREE.Vector3(...q).project(S.camera); it.set(spot(S, n.x + dx, n.y + dy)).point(q); };
          beside(st.lab[2], xc, -0.02, 0.26); beside(st.lab[3], yv, 0.14, 0.26);
          S.fitStage?.(); S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const g = L.fig(st.v3, { x: [-2.2, 2.2], y: [-2.2, 2.2], equal: true, maxH: 440, axes: false, grid: false });
          const ring = (e) => L.sample(0, TAU, 240, (a) => { const r = radialLp([Math.cos(a), Math.sin(a), 0], e); return [r * Math.cos(a), r * Math.sin(a)]; });
          g.poly(ring(p), { c: 'c1', fo: 0.3, w: 2.4 }); g.poly(ring(q), { c: 'c2', fo: 0.12, w: 2.4 });
          const d = [Math.cos(az), Math.sin(az), 0], r = radialLp(d, q), y2 = [d[0] * r, d[1] * r, 0], x2 = supportPoint(y2, s), n2 = Math.hypot(y2[0], y2[1]);
          const u = [-y2[1] / n2, y2[0] / n2], c0 = [y2[0] / (n2 * n2), y2[1] / (n2 * n2)];
          g.seg([c0[0] - 3 * u[0], c0[1] - 3 * u[1]], [c0[0] + 3 * u[0], c0[1] + 3 * u[1]], { c: 'hl', w: 2 });
          g.dot(x2[0], x2[1], { c: 'hl', r: 5 });
          g.handle(y2[0], y2[1], { c: 'hl', label: T('y', 'y'), onDrag: (x, y) => ctx.set('az', Math.round((((Math.atan2(y, x) / DEG) % 360) + 360) % 360)) });
          g.text(0, -2.05, T('2D slice z = 0: K filled, K° outlined; the line is the tangent plane of K dual to y', '2D の断面 z = 0：K は塗り、K° は輪郭。直線は y に双対な K の接線です'), { small: true, c: 'muted' });
        },
      });
    },
  };

  /* ================= 2. Minkowski sums and support functions (2D) ================= */
  // where the name of a support line stands: beside the line, inside the frame
  const supLab = (h, u, w, W, out = 0) => { const s = -0.62 * W, p = [u[0] * h + w[0] * s, u[1] * h + w[1] * s], k = out ? 0.09 * W : -0.09 * W; return [clamp(p[0] + u[0] * k, -0.92 * W, 0.92 * W), clamp(p[1] + u[1] * k, -0.92 * W, 0.92 * W)]; };
  D['convex-minkowski'] = {
    render(ctx, v) {
      const E = minkState(v), { A, B, S } = E, th = E.th, u = [Math.cos(th), Math.sin(th)], w = [-u[1], u[0]];
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const isDisc = v.kb === 0;
      L.h('p', 'lab-cap', c1, isDisc
        ? T(tx`The Minkowski sum \(A+tB\) is every \(a+b\) with \(a\) in \(A\) and \(b\) in the disc \(tB\). Here it is built from three pieces: \(A\) itself (blue), a strip of width \(t\) along every edge (violet), and a circular wedge at every corner (teal). With \(P(A)\) the perimeter, their areas add to \(|A|+t\,P(A)+\pi t^2\), Steiner's formula. Drag the direction handle: the support line of \(A+tB\) sits exactly \(h_{tB}(\theta)\) beyond the support line of \(A\).`, tx`ミンコフスキー和 \(A+tB\) は、\(A\) の点 \(a\) と円板 \(tB\) の点 \(b\) を足した \(a+b\) の全体です。ここでは三つの部分からできています。\(A\) 自身（青）、各辺に沿った幅 \(t\) の帯（紫）、各頂点の扇形（青緑）です。周長を \(P(A)\) とすると、面積の合計は \(|A|+t\,P(A)+\pi t^2\)（シュタイナーの公式）になります。方向のハンドルをドラッグしてください。\(A+tB\) の支持線は、\(A\) の支持線からちょうど \(h_{tB}(\theta)\) だけ外にあります。`)
        : T(tx`The Minkowski sum \(A+tB\) is every \(a+b\) with \(a\) in \(A\) and \(b\) in \(tB\). Equivalently, slide a copy of \(tB\) (teal) around the edge of \(A\): the region it sweeps, together with \(A\), is \(A+tB\). Drag the direction handle: the support line of \(A+tB\) sits exactly \(h_{tB}(\theta)\) beyond the support line of \(A\).`, tx`ミンコフスキー和 \(A+tB\) は、\(A\) の点 \(a\) と \(tB\) の点 \(b\) を足した \(a+b\) の全体です。言いかえると、\(tB\) のコピー（青緑）を \(A\) の縁に沿って滑らせたときに掃く領域と \(A\) を合わせたものが \(A+tB\) です。方向のハンドルをドラッグしてください。\(A+tB\) の支持線は、\(A\) の支持線からちょうど \(h_{tB}(\theta)\) だけ外にあります。`));
      // sized to the bodies, in steps, so that dragging the sliders does not make the picture breathe
      const ext = Math.max(...S.map((p) => Math.hypot(p[0], p[1]))), W = Math.max(2.4, Math.ceil((ext + 0.75) * 2.5) / 2.5), hx = W * 0.9;
      const f = L.fig(c1, { x: [-W, W], y: [-W, W], equal: true, maxH: 440, axes: false, grid: false });
      f.hline(0, { c: 'muted', w: 1, op: 0.35 }); f.vline(0, { c: 'muted', w: 1, op: 0.35, dash: false });
      f.poly(S, { c: 'c2', fo: isDisc ? 0.04 : 0.1, w: 2.4, layer: 'under' });
      if (isDisc && v.t > 1e-9) {
        const n = A.length;
        for (let i = 0; i < n; i++) {
          const p = A[i], q = A[(i + 1) % n], r0 = A[(i + n - 1) % n], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), nr = [dy / l, -dx / l];
          f.poly([p, q, [q[0] + nr[0] * v.t, q[1] + nr[1] * v.t], [p[0] + nr[0] * v.t, p[1] + nr[1] * v.t]], { c: 'c4', fo: 0.34, w: 1, layer: 'under' });
          const dx0 = p[0] - r0[0], dy0 = p[1] - r0[1], l0 = Math.hypot(dx0, dy0), n0 = [dy0 / l0, -dx0 / l0];
          let a0 = Math.atan2(n0[1], n0[0]), a1 = Math.atan2(nr[1], nr[0]); while (a1 < a0) a1 += TAU;
          f.poly([p, ...L.sample(a0, a1, 18, (a) => [p[0] + v.t * Math.cos(a), p[1] + v.t * Math.sin(a)])], { c: 'c3', fo: 0.4, w: 1, layer: 'under' });
        }
      } else if (v.t > 1e-9) {
        A.forEach((p) => f.poly(shiftP(B, p), { c: 'c3', fill: false, w: 1.2, op: 0.55, dash: '4 3' }));
      }
      f.poly(A, { c: 'c1', fo: 0.45, w: 2.6 });
      // the direction, and the support lines of A and of A + tB
      const aS = supportPt2(A, th), sS = supportPt2(S, th), bS = supportPt2(B, th);
      const line = (h, c, dash, wd) => f.seg([u[0] * h - w[0] * 6, u[1] * h - w[1] * 6], [u[0] * h + w[0] * 6, u[1] * h + w[1] * 6], { c, w: wd, dash });
      line(E.hA, 'c1', '6 4', 1.6); line(E.hS, 'c2', false, 2);
      f.dot(aS[0], aS[1], { c: 'c1', r: 4.5 }); f.dot(sS[0], sS[1], { c: 'c2', r: 4.5 });
      f.line([[u[0] * 0.3 * W, u[1] * 0.3 * W], [u[0] * hx, u[1] * hx]], { c: 'hl', w: 1.2, dash: '2 4', op: 0.7 });
      f.arrow([0, 0], [u[0] * 0.3 * W, u[1] * 0.3 * W], { c: 'hl', w: 2.2 });
      if (E.hA > 0.35) f.text(...supLab(E.hA, u, w, W), tx`\(h_A\)`, { small: true, c: 'c1' });
      f.text(...supLab(E.hS, u, w, W, 1), tx`\(h_{A+tB}\)`, { small: true, c: 'c2' });
      if (E.hB > 0.06) f.arrow([u[0] * E.hA + w[0] * 0.18 * W, u[1] * E.hA + w[1] * 0.18 * W], [u[0] * E.hS + w[0] * 0.18 * W, u[1] * E.hS + w[1] * 0.18 * W], { c: 'c3', w: 2.4 });
      f.handle(hx * u[0], hx * u[1], { c: 'hl', bounds: [-W, W, -W, W], label: T('direction θ', '方向 θ'), onDrag: (x, y) => ctx.set('th', Math.round((((Math.atan2(y, x) / DEG) % 360) + 360) % 360)) });
      // ---- support functions
      L.h('p', 'lab-cap', c2, T(tx`The support function \(h(\theta)\) is how far the body reaches in direction \(\theta\). For Minkowski sums it simply adds: the orange curve is the blue curve plus the teal one, at every angle. Drag the gold point.`, tx`支持関数 \(h(\theta)\) は、物体が方向 \(\theta\) にどこまで届くかを表します。ミンコフスキー和では単純に足し算になり、オレンジの曲線は、どの角度でも青の曲線と青緑の曲線の和です。金色の点をドラッグしてください。`));
      const hS = (x) => hSupport(S, x * DEG), hA = (x) => hSupport(A, x * DEG), hB = (x) => hSupport(B, x * DEG);
      const ymax = Math.max(1, ...L.seq(73, (i) => hS(i * 5))) * 1.18;
      const g = L.fig(c2, { x: [0, 360], y: [0, ymax], aspect: 0.7, maxH: 400, xlabel: T(tx`direction \(\theta\) (degrees)`, tx`方向 \(\theta\)（度）`), ylabel: tx`\(h(\theta)\)`, ticksX: [[0, '0°'], [90, '90°'], [180, '180°'], [270, '270°'], [360, '360°']] });
      g.line(L.sample(0, 360, 361, (x) => [x, hA(x)]), { c: 'c1', w: 2.2 });
      g.line(L.sample(0, 360, 361, (x) => [x, hB(x)]), { c: 'c3', w: 2.2 });
      g.line(L.sample(0, 360, 361, (x) => [x, hS(x)]), { c: 'c2', w: 3 });
      g.vline(v.th, { c: 'hl', dash: '3 3', w: 1.2 });
      g.dot(v.th, E.hA, { c: 'c1', r: 3.5 }); g.dot(v.th, E.hB, { c: 'c3', r: 3.5 });
      g.handle(v.th, E.hS, { c: 'hl', axis: 'x', snap: 1, bounds: [0, 360, 0, ymax], label: T('θ', 'θ'), onDrag: (x) => ctx.set('th', Math.round(clamp(x, 0, 360))) });
      g.hover((x) => (x < 0 || x > 360 ? null : { x, y: hS(x), text: `θ = ${fmt(x, 3)}° · ${fmt(hA(x), 3)} + ${fmt(hB(x), 3)} = ${fmt(hS(x), 3)}` }));
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`\(A\) and \(h_A\)`, tx`\(A\) と \(h_A\)`) }, { c: 'c3', label: T(tx`\(tB\) and \(h_{tB}\)`, tx`\(tB\) と \(h_{tB}\)`) }, { c: 'c2', label: T(tx`\(A+tB\) and \(h_{A+tB}=h_A+h_{tB}\)`, tx`\(A+tB\) と \(h_{A+tB}=h_A+h_{tB}\)`) }, { kind: 'dot', c: 'hl', label: T(tx`direction \(\theta\)`, tx`方向 \(\theta\)`) }]);
      const stn = isDisc ? steiner(A, v.t) : null;
      ctx.readout([
        { k: tx`\(h_A(\theta)+h_{tB}(\theta)=h_{A+tB}(\theta)\)`, v: `${fmt(E.hA, 4)} + ${fmt(E.hB, 4)} = ${fmt(E.hS, 4)}`, tone: 'key' },
        { k: T(tx`areas \(|A|\), \(|tB|\), \(|A+tB|\)`, tx`面積 \(|A|\)、\(|tB|\)、\(|A+tB|\)`), v: `${fmt(E.aA, 4)},  ${fmt(E.aB, 4)},  ${fmt(E.aS, 4)}` },
        { k: T(tx`\(|A|+2V(A,tB)+|tB|\), with \(V\) the mixed area`, tx`\(|A|+2V(A,tB)+|tB|\)（\(V\) は混合面積）`), v: `${fmt(E.aA, 4)} + 2·${fmt(E.V, 4)} + ${fmt(E.aB, 4)} = ${fmt(E.aA + 2 * E.V + E.aB, 4)}` },
        { k: isDisc ? T(tx`Steiner: \(|A|+t\,P(A)+\pi t^2\)`, tx`シュタイナー：\(|A|+t\,P(A)+\pi t^2\)`) : T(tx`perimeters add: \(P(A)+P(tB)=P(A+tB)\)`, tx`周長は足し算になります：\(P(A)+P(tB)=P(A+tB)\)`), v: isDisc ? `${fmt(E.aA, 4)} + ${fmt(E.pA * v.t, 4)} + ${fmt(PI * v.t * v.t, 4)} = ${fmt(stn, 4)}` : `${fmt(E.pA, 4)} + ${fmt(E.pB, 4)} = ${fmt(E.pS, 4)}` },
        { k: T(tx`Brunn–Minkowski ratio \(\sqrt{|A+tB|}\big/\bigl(\sqrt{|A|}+\sqrt{|tB|}\bigr)\ge1\)`, tx`ブルン・ミンコフスキー比 \(\sqrt{|A+tB|}\big/\bigl(\sqrt{|A|}+\sqrt{|tB|}\bigr)\ge1\)`), v: fmt(E.bm, 5), tone: Math.abs(E.bm - 1) < 2e-3 ? 'good' : undefined },
      ], T(tx`The ratio is 1 only when \(A\) and \(tB\) are homothetic: the same shape, the same way up, differing by scale. Try a square for \(A\) and a square for \(B\) with no rotation, or a triangle with a triangle. Any other pair has a ratio above 1: mixing two different shapes always produces more area than their square roots alone would suggest.`, tx`比が 1 になるのは、\(A\) と \(tB\) が相似の位置にあるとき、つまり同じ形で同じ向き、大きさだけが違うときに限ります。\(A\) も \(B\) も正方形で回転なし、または三角形どうしで試してください。それ以外の組み合わせでは比は 1 より大きくなり、異なる形を混ぜると、面積の平方根の和から予想されるより常に大きな面積になります。`));
    },
  };

  /* ================= 3. hulls and separating planes (3D) ================= */
  const SEP_X = [-5.2, 5.2], SJ = ['立方体', '正八面体', '正四面体', '三角柱', '点群'];
  D['convex-separation'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx; st.v = v;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const E = sepState(v), { A, B, r } = E, d = r.d;
      L.setText(st.cap1, T(tx`Two convex bodies, each the hull of a few points (the cloud also has points inside, which its hull swallows). Drag the gold ball to move \(B\). The two planes are perpendicular to the direction \(\mathbf n\) and just touch \(A\) and \(B\); the arrow between them is the gap. When the bodies are apart, \(\mathbf n\) can be tilted until the planes separate them best: that happens exactly along the shortest segment, in gold.`, tx`二つの凸体で、どちらも少数の点の凸包です（点群には、凸包に飲み込まれる内部の点もあります）。金色の球をドラッグすると \(B\) が動きます。二枚の平面は方向 \(\mathbf n\) に垂直で、\(A\) と \(B\) にちょうど接し、間の矢印が隙間です。物体が離れているときは、\(\mathbf n\) を傾けて平面が最もよく二つを隔てる向きを探せます。それは金色の最短の線分の向きとちょうど一致します。`));
      L.setText(st.cap2, T(tx`The gap along the direction \(\mathbf n(\psi)\), as \(\mathbf n\) tilts away from the shortest segment by \(\psi\). It never exceeds the distance \(d\) between the bodies, and reaches it only at \(\psi=0\). Drag the gold point.`, tx`最短の線分の向きから \(\psi\) だけ傾けた方向 \(\mathbf n(\psi)\) に沿った隙間です。二つの物体の距離 \(d\) を超えることはなく、\(\psi=0\) のときだけ \(d\) に達します。金色の点をドラッグしてください。`));
      L.setText(st.cap3, T(tx`The two bodies projected onto a line along \(\mathbf n\): each casts a shadow, an interval. If the gap is positive, a plane fits between the bodies; if it is negative, the shadows overlap.`, tx`二つの物体を \(\mathbf n\) に沿った直線へ射影したものです。それぞれの影は区間になります。隙間が正なら間に平面が入り、負なら影が重なっています。`));
      // ---- gap against tilt
      st.g2.replaceChildren(); st.g3.replaceChildren(); st.leg.replaceChildren();
      const gs = L.sample(-90, 90, 181, (x) => [x, gapAlong(A, B, E.dirAt(x * DEG))]);
      const gmax = Math.max(d, ...gs.map((q) => q[1])), gmin = Math.min(0, ...gs.map((q) => q[1])), top = Math.max(gmax * 1.6, 0.7), bot = gmin < 0 ? gmin * 1.15 : -0.12 * top;
      const f = L.fig(st.g2, { x: [-90, 90], y: [bot, top], aspect: 0.5, maxH: 250, xlabel: T(tx`tilt \(\psi\) of the direction (degrees)`, tx`方向の傾き \(\psi\)（度）`), ylabel: T('gap', '隙間'), ticksX: [[-90, '-90°'], [-45, '-45°'], [0, '0°'], [45, '45°'], [90, '90°']] });
      f.hline(0, { c: 'muted', w: 1 });
      if (!r.overlap) { f.hline(d, { c: 'c3', dash: '5 4', w: 1.4 }); f.text(88, d, T(tx`distance \(d\)`, tx`距離 \(d\)`), { small: true, c: 'c3', anchor: 'end', dy: -7 }); }
      f.line(gs, { c: 'ink', w: 2.8 });
      f.handle(v.psi, E.gap, { c: 'hl', axis: 'x', snap: 1, bounds: [-90, 90, bot, top], label: T('ψ', 'ψ'), onDrag: (x) => ctx.set('psi', Math.round(clamp(x, -90, 90))) });
      f.hover((x) => (x < -90 || x > 90 ? null : { x, y: gapAlong(A, B, E.dirAt(x * DEG)), text: `ψ = ${fmt(x, 3)}° · ${fmt(gapAlong(A, B, E.dirAt(x * DEG)), 4)}` }));
      // ---- shadows on the line through n
      const lo = Math.min(E.gA[0], E.gB[0]), hi = Math.max(E.gA[1], E.gB[1]), pad = (hi - lo) * 0.08 + 0.2;
      const h = L.fig(st.g3, { x: [lo - pad, hi + pad], y: [-0.9, 1.9], aspect: 0.2, maxH: 160, grid: false, xlabel: T(tx`position along \(\mathbf n\)`, tx`\(\mathbf n\) に沿った位置`), ticksY: [] });
      h.rect(E.gA[0], 0.55, E.gA[1] - E.gA[0], 0.7, { fill: 'c1', fo: 0.55, w: 1.6, c: 'c1' });
      h.rect(E.gB[0], -0.25, E.gB[1] - E.gB[0], 0.7, { fill: 'c2', fo: 0.55, w: 1.6, c: 'c2' });
      h.text((E.gA[0] + E.gA[1]) / 2, 0.9, 'A', { math: true, c: 'ink' }); h.text((E.gB[0] + E.gB[1]) / 2, 0.1, 'B', { math: true, c: 'ink' });
      if (E.gap > 1e-9) { h.arrow([E.gA[1], 0.45], [E.gB[0], 0.45], { c: 'hl', w: 2.4 }); h.text((E.gA[1] + E.gB[0]) / 2, 0.45, `${fmt(E.gap, 3)}`, { small: true, c: 'hl', dy: -9 }); }
      else h.rect(Math.max(E.gA[0], E.gB[0]), -0.25, Math.max(0, Math.min(E.gA[1], E.gB[1]) - Math.max(E.gA[0], E.gB[0])), 1.5, { fill: 'neg', fo: 0.3, nostroke: true });
      L.legend(st.leg, [{ kind: 'fill', c: 'c1', label: T(tx`body \(A\)`, tx`物体 \(A\)`) }, { kind: 'fill', c: 'c2', label: T(tx`body \(B\)`, tx`物体 \(B\)`) }, { c: 'hl', label: T('shortest segment', '最短の線分') }, { c: 'ink', label: T(tx`direction \(\mathbf n\) and the gap along it`, tx`方向 \(\mathbf n\) とその方向の隙間`) }, { c: 'c3', dash: true, label: T(tx`distance \(d\), the best gap`, tx`距離 \(d\)（最良の隙間）`) }]);
      const nm = SOLIDS[v.ka][0], nb = SOLIDS[v.kb][0];
      const info = (H) => `${H.nV}, ${H.nE}, ${H.nF}`;
      ctx.readout([
        { k: T(tx`vertices, edges, faces of \(A\) and \(B\)`, tx`\(A\) と \(B\) の頂点、辺、面の数`), v: T(`${nm} ${info(A)}; ${nb} ${info(B)}`, `${SJ[v.ka]} ${info(A)}、${SJ[v.kb]} ${info(B)}`), tone: A.nV - A.nE + A.nF === 2 && B.nV - B.nE + B.nF === 2 ? 'good' : undefined },
        { k: T(tx`distance \(d\) between the bodies`, tx`二つの物体の距離 \(d\)`), v: r.overlap ? T('0: they overlap', '0：重なっています') : fmt(d, 5), tone: 'key' },
        { k: T(tx`closest points, \(p\) in \(A\) and \(q\) in \(B\)`, tx`最近点（\(A\) の \(p\)、\(B\) の \(q\)）`), v: r.overlap ? T('none', 'なし') : `(${r.pa.map((x) => fmt(x, 3)).join(', ')})  (${r.pb.map((x) => fmt(x, 3)).join(', ')})` },
        { k: T(tx`direction \(\mathbf n(\psi)\), and the gap along it`, tx`方向 \(\mathbf n(\psi)\) とその方向の隙間`), v: `(${E.n.map((x) => fmt(x, 3)).join(', ')});  ${fmt(E.gap, 5)}`, tone: !r.overlap && Math.abs(E.gap - d) < 1e-6 ? 'good' : undefined },
        { k: T(tx`best separating plane, through the midpoint with margin \(d/2\) on each side`, tx`最良の分離平面（中点を通り、両側の余白は \(d/2\)）`), v: r.overlap ? T('none', 'なし') : tx`\(\langle\mathbf n,x\rangle=${fmt((dot3(E.n0, r.pa) + dot3(E.n0, r.pb)) / 2, 4).replace(/−/g, '-')}\)` },
      ], T('The distance between two disjoint convex bodies equals the largest gap any direction can achieve: the shortest distance and the widest separating slab are the same number, seen from two sides. This is the geometry behind the maximum-margin classifier.', '交わらない二つの凸体の距離は、どの方向でも達成できる隙間のうち最大のものに等しくなります。最短距離と最も幅の広い分離帯は同じ数を二つの側から見たものです。これが最大マージン分類器の背後にある幾何学です。'));
      const key = `${v.ka}|${v.kb}|${v.bx}|${v.by}|${v.bz}|${v.rz}`;
      const tri = (S, H, mat) => {
        const THREE = S.THREE, pos = new Float32Array(H.tris.length * 9);
        H.tris.forEach((t, i) => t.forEach((m, j) => { pos.set(H.P[m], i * 9 + j * 3); }));
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.computeVertexNormals();
        const mesh = new THREE.Mesh(g, mat); mesh.castShadow = true; return mesh;
      };
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.8, maxH: 520, camera: [2.6, -10.4, 5.0], target: [1.6, 0, 0.2], fov: 32,
        label: T('3D view of two convex bodies, the shortest segment between them and two parallel planes perpendicular to n. Drag to rotate; drag the gold ball to move body B.', '二つの凸体、その間の最短の線分、n に垂直な二枚の平行な平面の 3D 図。ドラッグで回転、金色の球をドラッグすると物体 B を動かせます。'),
        init(S) {
          st.flat = false; st.S = S; st.key = null; st.parts = []; st.fk = null;
          st.seg = S.tube([[0, 0, 0], [1, 0, 0]], { r: 0.04, c: 'hl', rough: 0.25, radial: 16 });
          st.pa = S.sphere([0, 0, 0], 0.08, { c: 'hl' }); st.pb = S.sphere([0, 0, 0], 0.08, { c: 'hl' });
          st.arrN = S.arrow([0, 0, 0], [1, 0, 0], { c: 'ink', r: 0.03, noShadow: true });
          st.rims = S.lines([], { c: 'ink', opacity: 0.4, w: 1.4 });
          st.matA = S.mat('c1', { opacity: 0.16, rough: 0.3 }); st.matB = S.mat('c2', { opacity: 0.16, rough: 0.3 });
          S.canvas.addEventListener('pointerup', () => setTimeout(() => { if (st.S === S && st.refit) st.ctx.redraw(); }, 0));   // refit the view once a drag ends
          st.solA = S.mat('c1', { rough: 0.28, coat: 0.7 }); st.solB = S.mat('c2', { rough: 0.28, coat: 0.7 });
          st.edges = S.lines([], { c: 'ink', opacity: 0.55 });
          st.hdl = S.handle([v.bx, v.by, v.bz], { c: 'hl', r: 0.13, plane: [[0, 0, 1], [0, 0, v.bz]], onDrag: (qv) => {   // stands on top of B
            const x = clamp(Math.round(qv.x * 10) / 10, -5, 5), y = clamp(Math.round(qv.y * 10) / 10, -5, 5);
            st.ctx.set('bx', x, true); st.ctx.set('by', y); return [x, y, st.v.bz + st.topB];
          } });
          st.lab = [S.label(tx`\(A\)`, [0, 0, 0], { align: 'middle' }), S.label(tx`\(B\)`, [0, 0, 0], { dx: 14 }), S.label(tx`\(\mathbf n\)`, [0, 0, 0], { align: 'middle', dy: -8 })];
          st.hollow = S.points([], { c: 'ink', r: 0.07, max: 12 });
        },
        update(S) {
          st.parts.forEach((m) => { m.removeFromParent(); m.geometry?.dispose(); }); st.parts = [];
          const add = (m) => { S.add(m); st.parts.push(m); return m; };
          add(tri(S, A, st.solA)); add(tri(S, B, st.solB));
          const edges = (H) => H.E.map(([i, j]) => [H.P[i], H.P[j]]);
          st.edges.update(edges(A).concat(edges(B)));
          // points swallowed by the hull are drawn hollow
          const inner = [A, B].flatMap((H) => H.P.filter((_, m) => !H.V.includes(m)));
          st.hollow.update(inner);
          if (!r.overlap) {
            st.seg.update([r.pa, r.pb]); st.seg.visible = true; st.pa.at(r.pa); st.pb.at(r.pb); st.pa.visible = st.pb.visible = true;
          } else { st.seg.visible = false; st.pa.visible = st.pb.visible = false; }
          const mid = mul3(add3(A.centre, B.centre), 0.5), n = E.n;
          const HW = 1.9, corners = [];
          const pl = (h, mat) => { const c0 = add3(mid, mul3(n, h - dot3(mid, n))), g = planeQuad(S, c0, n, HW), a = g.attributes.position, m = new S.THREE.Mesh(g, mat); corners.push([0, 1, 2, 5].map((i) => [a.getX(i), a.getY(i), a.getZ(i)])); return add(m); };
          pl(E.gA[1], st.matA); pl(E.gB[0], st.matB);
          st.rims.update(corners.flatMap((c) => c.map((q, i) => [q, c[(i + 1) % 4]])));
          // the gap, measured between the two planes along their upper edge; a short plain arrow when they cross
          const up = (c) => mul3(add3(...[...c].sort((a, b) => b[2] - a[2]).slice(0, 2)), 0.5), ua = up(corners[0]), al = E.gap > 0.35 ? E.gap : 0.8;
          st.arrN.set(ua, mul3(n, al)); st.lab[2].set(add3(ua, mul3(n, al / 2)));
          const zt = (H) => Math.max(...H.V.map((m) => H.P[m][2])); st.topB = zt(B) - v.bz + 0.28;
          st.hdl.at([v.bx, v.by, v.bz + st.topB]); st.hdl.setPlane?.([0, 0, 1], [v.bx, v.by, v.bz + st.topB]);
          st.lab[0].set([A.centre[0], A.centre[1], zt(A) + 0.1]); st.lab[1].set([v.bx, v.by, v.bz + st.topB]);
          const drag = S.wrap.classList.contains('is-dragging');
          if (st.fk !== key && !drag) { frame(S, [...A.P, ...B.P, ...corners.flat(), [v.bx, v.by, v.bz + st.topB + 0.2]], [2.2, -10.4, 4.4], [-0.9, 0.9, -0.76, 0.8], st.fk !== null); st.fk = key; }
          st.refit = drag;
          S.fitStage?.(); S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const g = L.fig(st.v3, { x: SEP_X, y: [-4.4, 4.4], equal: true, maxH: 440, axes: false, grid: false });
          const outline = (H) => hull2(H.V.map((m) => [H.P[m][0], H.P[m][1]]));
          g.poly(outline(A), { c: 'c1', fo: 0.4, w: 2.4 }); g.poly(outline(B), { c: 'c2', fo: 0.4, w: 2.4 });
          if (!r.overlap) g.seg([r.pa[0], r.pa[1]], [r.pb[0], r.pb[1]], { c: 'hl', w: 2.6 });
          g.handle(v.bx, v.by, { c: 'hl', bounds: [-5, 5, -4.4, 4.4], label: T('B', 'B'), onDrag: (x, y) => { ctx.set('bx', Math.round(x * 10) / 10, true); ctx.set('by', Math.round(y * 10) / 10); } });
          g.text(0, -4.2, T('top view (the xy projection of both bodies)', '上から見た図（両方の物体の xy 平面への射影）'), { small: true, c: 'muted' });
        },
      });
    },
  };

  window.LabModels = window.LabModels || {};
  window.LabModels['convex-geometry'] = {
    gammaFn, volLp, mahler, MAHLER_MIN, MAHLER_MAX, normP, expP, expQ, radialLp, dirOf, polarPoint, supportPoint, hK, polarState,
    hull2, polyArea, polyPerim, hSupport, supportPt2, minkowski, shapeA, shapeB, mixedArea, steiner, minkState, regularP, scaleP, rotP, shiftP,
    hull3, hullVolume, insideHull, closestOnTri, closestSegSeg, hullsOverlap, hullDistance, extent, gapAlong, solidPoints, poseSolid, sepState, SOLIDS,
  };
})();
