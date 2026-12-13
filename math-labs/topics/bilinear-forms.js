'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const fmt = (x, d = 3) => (L.fmt ? L.fmt(x, d) : String(x));

  /* ---------------- models (no DOM) ----------------
   * A symmetric bilinear form on R^n is B(x, y) = x^T A y with A symmetric; its quadratic form is q(x) = B(x, x).
   * 1. Quadrics q(x) = c in principal axes, q = l1 x^2 + l2 y^2 + l3 z^2. The level set is classified by the signs of
   *    the l_i (after multiplying through by -1 so that c >= 0) and parametrized patch by patch over [0,1]^2, each patch
   *    ending exactly on the sphere |x| = R, so every surface is the part of the quadric inside one ball.
   * 2. Conics l1 x^2 + l2 y^2 = d in the plane, sampled and cut to the disc |x| <= R; rotated by the eigenvector angle
   *    for a general 2 x 2 form. The conjugate direction of u is the line A-orthogonal to it, w = J A u; a basis
   *    {u, w} diagonalizes the form, P^T A P = diag(q(u), q(w)), and q(u) q(w) = det A det[u w]^2.
   * 3. Gram-Schmidt for B: e1 = v1/sqrt|q(v1)|, w2 = v2 - eps1 B(v2, e1) e1, e2 = w2/sqrt|q(w2)|, with eps = sign q.
   *    It fails exactly when a vector it must divide by is null. The result factors the Gram matrix,
   *    G = R^T diag(eps) R, and |det[e1 e2]| = 1/sqrt|det A| (Apollonius for conjugate semi-diameters).
   */
  const TOL = 1e-9, RB = 2.6;
  const sgn = (t, tol = TOL) => (t > tol ? 1 : t < -tol ? -1 : 0);
  const signature = (ls, tol = TOL) => [ls.filter((t) => t > tol).length, ls.filter((t) => t < -tol).length, ls.filter((t) => Math.abs(t) <= tol).length];
  // 2 x 2 symmetric [[a, b], [b, c]]: eigenvalues l1 >= l2 and the angle al of the l1 eigenvector
  function eig2(a, b, c) {
    const m = (a + c) / 2, r = Math.hypot((a - c) / 2, b), al = r < 1e-15 ? 0 : 0.5 * Math.atan2(2 * b, a - c);
    return { l1: m + r, l2: m - r, al };
  }
  const q2 = (A, x) => A[0] * x[0] * x[0] + 2 * A[1] * x[0] * x[1] + A[2] * x[1] * x[1];
  const B2 = (A, x, y) => A[0] * x[0] * y[0] + A[1] * (x[0] * y[1] + x[1] * y[0]) + A[2] * x[1] * y[1];
  const det2 = (u, w) => u[0] * w[1] - u[1] * w[0];
  const rot = (p, al) => { const c = Math.cos(al), s = Math.sin(al); return [c * p[0] - s * p[1], s * p[0] + c * p[1]]; };
  // P^T A P for P = [p1 p2] (columns), returned as [a', b', c']
  const congruence = (A, p1, p2) => [q2(A, p1), B2(A, p1, p2), q2(A, p2)];

  // cut a polyline into the runs that lie in the disc |p| <= R
  function clipR(pts, R) {
    const out = []; let run = [];
    for (const p of pts) {
      if (Math.hypot(p[0], p[1]) <= R * (1 + 1e-9)) run.push(p);
      else { if (run.length > 1) out.push(run); run = []; }
    }
    if (run.length > 1) out.push(run);
    return out;
  }
  /* the conic l1 x^2 + l2 y^2 = d in the disc of radius R */
  function conic2(l1, l2, d, R = RB, n = 240) {
    let Lm = [l1, l2], Dd = d;
    const pos = (t) => t > TOL, neg = (t) => t < -TOL;
    if (Dd < -1e-12 || (Math.abs(Dd) <= 1e-12 && Lm.filter(neg).length > Lm.filter(pos).length)) { Lm = Lm.map((t) => -t); Dd = -Dd; }
    if (Math.abs(Dd) <= 1e-12) Dd = 0;
    const P = [0, 1].filter((i) => pos(Lm[i])), N = [0, 1].filter((i) => neg(Lm[i])), Z = [0, 1].filter((i) => !pos(Lm[i]) && !neg(Lm[i]));
    const put = (i, xi, xj) => (i === 0 ? [xi, xj] : [xj, xi]);
    const curves = [];
    let kind;
    if (Dd > 0) {
      if (P.length === 2) {
        kind = 'ellipse';
        const a = Math.sqrt(Dd / Lm[0]), b = Math.sqrt(Dd / Lm[1]);
        const pts = Array.from({ length: n + 1 }, (_, k) => { const t = (2 * Math.PI * k) / n; return [a * Math.cos(t), b * Math.sin(t)]; });
        const cut = clipR(pts, R);
        if (cut.length === 1 && cut[0].length === pts.length) curves.push(pts);
        else {
          // rotate the start to a point outside so the arcs come out whole
          const k0 = pts.findIndex((p) => Math.hypot(p[0], p[1]) > R);
          if (k0 >= 0) curves.push(...clipR([...pts.slice(k0, n), ...pts.slice(0, k0 + 1)], R));
        }
      } else if (P.length === 1 && N.length === 1) {
        kind = 'hyperbola';
        const i = P[0], ai = Math.sqrt(Dd / Lm[i]), aj = Math.sqrt(-Dd / Lm[1 - i]), Tm = Math.asinh(R / aj) + 0.05;
        for (const s of [1, -1]) curves.push(...clipR(Array.from({ length: n + 1 }, (_, k) => { const t = -Tm + (2 * Tm * k) / n; return put(i, s * ai * Math.cosh(t), aj * Math.sinh(t)); }), R));
      } else if (P.length === 1 && Z.length === 1) {
        kind = 'lines-parallel';
        const i = P[0], ai = Math.sqrt(Dd / Lm[i]);
        for (const s of [1, -1]) curves.push(...clipR(Array.from({ length: n + 1 }, (_, k) => put(i, s * ai, -R + (2 * R * k) / n)), R));
      } else kind = 'empty';
    } else {
      if (P.length === 2) kind = 'point';
      else if (P.length === 1 && N.length === 1) {
        kind = 'lines-crossing';
        const i = P[0], ai = 1 / Math.sqrt(Lm[i]), aj = 1 / Math.sqrt(-Lm[1 - i]), h = Math.hypot(ai, aj);
        for (const s of [1, -1]) { const dv = put(i, ai / h, (s * aj) / h); curves.push([[-R * dv[0], -R * dv[1]], [R * dv[0], R * dv[1]]]); }
      } else if (P.length === 1) {
        kind = 'line-double';
        const i = P[0]; curves.push([put(i, 0, -R), put(i, 0, R)]);
      } else kind = 'all';
    }
    return { kind, curves, d: Dd };
  }
  // the level set q(x) = d of the 2 x 2 form [a, b, c], in the disc of radius R
  function conicA(A, d, R = RB, n = 240) {
    const E = eig2(A[0], A[1], A[2]), C = conic2(E.l1, E.l2, d, R, n);
    return { ...C, curves: C.curves.map((cv) => cv.map((p) => rot(p, E.al))), eig: E };
  }
  // null directions of an indefinite 2 x 2 form: unit vectors with q = 0
  function nullDirs(A) {
    const E = eig2(A[0], A[1], A[2]);
    if (!(E.l1 > TOL && E.l2 < -TOL)) return [];
    const t = Math.atan(Math.sqrt(E.l1 / -E.l2));
    return [rot([Math.cos(t), Math.sin(t)], E.al), rot([Math.cos(t), -Math.sin(t)], E.al)];
  }
  // the unit vector A-orthogonal to u, oriented so that det[u w] >= 0
  function conjDir(A, u) {
    const Au = [A[0] * u[0] + A[1] * u[1], A[1] * u[0] + A[2] * u[1]], m = Math.hypot(Au[0], Au[1]);
    let w = m < 1e-12 ? [-u[1], u[0]] : [-Au[1] / m, Au[0] / m];
    if (det2(u, w) < 0) w = [-w[0], -w[1]];
    const l = Math.hypot(w[0], w[1]);
    return [w[0] / l, w[1] / l];
  }
  // as the direction of u turns, the diagonal entries q(u) and q(w) for unit u and its unit conjugate w
  function sweep(A, n = 360) {
    return Array.from({ length: n + 1 }, (_, k) => {
      const th = (360 * k) / n, r = (th * Math.PI) / 180, u = [Math.cos(r), Math.sin(r)], w = conjDir(A, u);
      const Au = Math.hypot(A[0] * u[0] + A[1] * u[1], A[1] * u[0] + A[2] * u[1]);
      return { th, d1: q2(A, u), d2: q2(A, w), det: det2(u, w), ker: Au < 1e-9 };
    });
  }
  // Gram-Schmidt for the form A (2 x 2), normalizing to q = +1 or -1
  function gramSchmidt(A, v1, v2, tol = 1e-6) {
    const q1 = q2(A, v1), dep = Math.abs(det2(v1, v2)) < tol;
    if (Math.abs(q1) < tol) return { fail: 1, q1, dep };
    const e1 = [v1[0] / Math.sqrt(Math.abs(q1)), v1[1] / Math.sqrt(Math.abs(q1))], eps1 = Math.sign(q1);
    const coef = eps1 * B2(A, v2, e1), proj = [coef * e1[0], coef * e1[1]], w2 = [v2[0] - proj[0], v2[1] - proj[1]], q2w = q2(A, w2);
    if (Math.abs(q2w) < tol || dep) return { fail: 2, q1, e1, eps1, coef, proj, w2, q2: q2w, dep };
    const r22 = Math.sqrt(Math.abs(q2w)), e2 = [w2[0] / r22, w2[1] / r22], eps2 = Math.sign(q2w);
    return { fail: 0, q1, e1, eps1, coef, proj, w2, q2: q2w, e2, eps2, dep, R: [[Math.sqrt(Math.abs(q1)), coef], [0, r22]] };
  }

  /* quadric surfaces: l . x^2 = c inside the ball |x| <= R */
  const QNAME = {
    ellipsoid: ['ellipsoid', '楕円面'], hyp1: ['hyperboloid of one sheet', '一葉双曲面'], hyp2: ['hyperboloid of two sheets', '二葉双曲面'],
    cone: ['elliptic cone', '楕円錐面'], ecyl: ['elliptic cylinder', '楕円柱面'], hcyl: ['hyperbolic cylinder', '双曲柱面'],
    planes2: ['two parallel planes', '平行な 2 平面'], planesX: ['two planes crossing in a line', '直線で交わる 2 平面'], plane: ['one plane, counted twice', '1 枚の平面（重複）'],
    line: ['a line', '1 本の直線'], point: ['the origin alone', '原点だけ'], empty: ['empty: no real points', '空集合（実の点がない）'], all: ['all of space', '空間全体'],
  };
  const CNAME = {
    ellipse: ['an ellipse', '楕円'], hyperbola: ['a hyperbola', '双曲線'], 'lines-parallel': ['two parallel lines', '平行な 2 直線'], point: ['the origin alone', '原点だけ'],
    'lines-crossing': ['two crossing lines', '交わる 2 直線'], 'line-double': ['one line, counted twice', '1 本の直線（重複）'], empty: ['empty', '空集合'], all: ['the whole plane', '平面全体'],
  };
  function quadric(l, c, R = RB) {
    let Lm = l.slice(), C = c;
    if (C < -1e-12) { Lm = Lm.map((t) => -t); C = -C; }
    else if (Math.abs(C) <= 1e-12) { C = 0; const s = signature(Lm); if (s[1] > s[0]) Lm = Lm.map((t) => -t); }
    const P = [], N = [], Z = [];
    Lm.forEach((t, i) => (t > TOL ? P : t < -TOL ? N : Z).push(i));
    const a = Lm.map((t) => (Math.abs(t) > TOL ? Math.sqrt((C > 0 ? C : 1) / Math.abs(t)) : Infinity));
    const put = (idx, vals) => { const o = [0, 0, 0]; idx.forEach((ix, m) => { o[ix] = vals[m]; }); return o; };
    const sq = (x) => Math.sqrt(Math.max(0, x)), TAU = 2 * Math.PI;
    const Aphi = (i, j, ph) => a[i] * a[i] * Math.cos(ph) ** 2 + a[j] * a[j] * Math.sin(ph) ** 2;
    const R2 = R * R, patches = [];
    let key, axis = null;
    const [p, n] = [P.length, N.length];
    if (C > 0) {
      if (p === 3) {
        key = 'ellipsoid'; const [i, j, k] = P;
        patches.push((u, v) => { const ph = TAU * u, th = Math.PI * v; return put([i, j, k], [a[i] * Math.sin(th) * Math.cos(ph), a[j] * Math.sin(th) * Math.sin(ph), a[k] * Math.cos(th)]); });
      } else if (p === 2 && n === 1) {
        key = 'hyp1'; const [i, j] = P, k = N[0];
        patches.push((u, v) => { const ph = TAU * u, A0 = Aphi(i, j, ph), sm = sq((R2 - A0) / (A0 + a[k] * a[k])), s = (2 * v - 1) * sm, r = Math.sqrt(1 + s * s); return put([i, j, k], [a[i] * r * Math.cos(ph), a[j] * r * Math.sin(ph), a[k] * s]); });
      } else if (p === 1 && n === 2) {
        key = 'hyp2'; const k = P[0], [i, j] = N;
        for (const sg of [1, -1]) patches.push((u, v) => { const ph = TAU * u, A0 = Aphi(i, j, ph), sm = sq((R2 - a[k] * a[k]) / (A0 + a[k] * a[k])), s = v * sm; return put([i, j, k], [a[i] * s * Math.cos(ph), a[j] * s * Math.sin(ph), sg * a[k] * Math.sqrt(1 + s * s)]); });
      } else if (p === 2) {
        key = 'ecyl'; const [i, j] = P, k = Z[0];
        patches.push((u, v) => { const ph = TAU * u, A0 = Aphi(i, j, ph); return put([i, j, k], [a[i] * Math.cos(ph), a[j] * Math.sin(ph), (2 * v - 1) * sq(R2 - A0)]); });
      } else if (p === 1 && n === 1) {
        key = 'hcyl'; const i = P[0], j = N[0], k = Z[0], tm = Math.acosh(Math.sqrt((R2 + a[j] * a[j]) / (a[i] * a[i] + a[j] * a[j])));
        for (const sg of [1, -1]) patches.push((u, v) => { const t = (2 * u - 1) * tm, xi = sg * a[i] * Math.cosh(t), xj = a[j] * Math.sinh(t); return put([i, j, k], [xi, xj, (2 * v - 1) * sq(R2 - xi * xi - xj * xj)]); });
      } else if (p === 1) {
        key = 'planes2'; const i = P[0], [j, k] = Z, rho = sq(R2 - a[i] * a[i]);
        for (const sg of [1, -1]) patches.push((u, v) => { const ph = TAU * u, r = v * rho; return put([i, j, k], [sg * a[i], r * Math.cos(ph), r * Math.sin(ph)]); });
      } else key = 'empty';
    } else {
      if (p === 3) key = 'point';
      else if (p === 2 && n === 1) {
        key = 'cone'; const [i, j] = P, k = N[0];
        patches.push((u, v) => { const ph = TAU * u, A0 = Aphi(i, j, ph), s = ((2 * v - 1) * R) / Math.sqrt(A0 + a[k] * a[k]); return put([i, j, k], [a[i] * s * Math.cos(ph), a[j] * s * Math.sin(ph), a[k] * s]); });
      } else if (p === 2) { key = 'line'; axis = Z[0]; }
      else if (p === 1 && n === 1) {
        key = 'planesX'; const i = P[0], j = N[0], k = Z[0], h = Math.hypot(a[i], a[j]);
        for (const sg of [1, -1]) patches.push((u, v) => { const ph = TAU * u, r = v * R, d0 = a[i] / h, d1 = (sg * a[j]) / h; return put([i, j, k], [r * Math.cos(ph) * d0, r * Math.cos(ph) * d1, r * Math.sin(ph)]); });
      } else if (p === 1) {
        key = 'plane'; const i = P[0], [j, k] = Z;
        patches.push((u, v) => { const ph = TAU * u, r = v * R; return put([i, j, k], [0, r * Math.cos(ph), r * Math.sin(ph)]); });
      } else key = 'all';
    }
    return { key, name: QNAME[key], sig: signature(l), patches, axis, semi: a };
  }
  // the null cone q = 0 of an indefinite form with no zero eigenvalue (drawn behind the level sets), or null
  const nullCone = (l, R = RB) => { const s = signature(l); return s[2] === 0 && s[0] && s[1] ? quadric(l, 0, R) : null; };

  /* 3 x 3: symmetric elimination (Lagrange's completing of squares) and Jacobi eigenvalues, for Sylvester's law */
  function lagrange3(A) {
    // pivots of A = L D L^T, with a symmetric pair swap or a 2 x 2 block split when a pivot vanishes
    let M = A.map((r) => r.slice()), n = M.length; const piv = [];
    let idx = [...Array(n).keys()];
    while (idx.length) {
      let k = idx.find((i) => Math.abs(M[i][i]) > 1e-12);
      if (k === undefined) {
        // all diagonal entries vanish: if some off-diagonal M[i][j] != 0, replace x_i by x_i + x_j (a congruence)
        let found = null;
        for (const i of idx) for (const j of idx) if (i !== j && Math.abs(M[i][j]) > 1e-12 && !found) found = [i, j];
        if (!found) { idx.forEach(() => piv.push(0)); break; }
        const [i, j] = found;
        for (let r = 0; r < n; r++) M[r][i] += M[r][j];
        for (let c2 = 0; c2 < n; c2++) M[i][c2] += M[j][c2];
        k = i;
      }
      const p = M[k][k]; piv.push(p);
      const rest = idx.filter((i) => i !== k);
      for (const i of rest) for (const j of rest) M[i][j] -= (M[i][k] * M[k][j]) / p;
      idx = rest;
    }
    return piv;
  }
  function jacobiEig(A, sweeps = 60) {
    const n = A.length, M = A.map((r) => r.slice());
    for (let s = 0; s < sweeps; s++) {
      let off = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += M[i][j] * M[i][j];
      if (off < 1e-26) break;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
        if (Math.abs(M[p][q]) < 1e-300) continue;
        const th = (M[q][q] - M[p][p]) / (2 * M[p][q]), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s2 = t * c;
        for (let k = 0; k < n; k++) { const a = M[k][p], b = M[k][q]; M[k][p] = c * a - s2 * b; M[k][q] = s2 * a + c * b; }
        for (let k = 0; k < n; k++) { const a = M[p][k], b = M[q][k]; M[p][k] = c * a - s2 * b; M[q][k] = s2 * a + c * b; }
      }
    }
    return M.map((r, i) => r[i]).sort((x, y) => y - x);
  }
  const matMul = (A, B) => A.map((r) => B[0].map((_, j) => r.reduce((s, x, k) => s + x * B[k][j], 0)));
  const transpose = (A) => A[0].map((_, j) => A.map((r) => r[j]));

  const M = {
    RB, TOL, sgn, signature, eig2, q2, B2, det2, rot, congruence, clipR, conic2, conicA, nullDirs, conjDir, sweep, gramSchmidt,
    QNAME, CNAME, quadric, nullCone, lagrange3, jacobiEig, matMul, transpose,
  };
  (window.LabModels = window.LabModels || {})['bilinear-forms'] = M;

  /* ================= 1. quadric surfaces by signature (3D) ================= */
  const LEVELS = [-1, 0, 1];
  const sigTex = (s) => tx`(${s[0]},${s[1]},${s[2]})`;
  const formTex = (l) => {
    const term = (x, v, first) => {
      if (Math.abs(x) < 1e-12) return '';
      const sgnS = x < 0 ? '-' : first ? '' : '+', m = Math.abs(x);
      return `${sgnS}${Math.abs(m - 1) < 1e-12 ? '' : fmt(m, 3)}${v}^2`;
    };
    let s = '', first = true;
    [['x', l[0]], ['y', l[1]], ['z', l[2]]].forEach(([v, x]) => { const t = term(x, v, first); if (t) { s += t; first = false; } });
    return s || '0';
  };
  // the slice z = h drawn as a plane picture
  function drawSlice(host, cur) {
    host.replaceChildren();
    const { l, c, h, S2, Rh } = cur;
    const f = L.fig(host, { x: [-RB, RB], y: [-RB, RB], equal: true, xlabel: 'x', ylabel: 'y', maxH: 430 });
    f.raster((x, y) => (x * x + y * y > Rh * Rh ? 0 : 0.55 * Math.tanh(1.3 * (l[0] * x * x + l[1] * y * y + l[2] * h * h - c))), { cmap: 'div', res: 4 });
    f.circle(0, 0, Rh, { c: 'muted', w: 1.1, dash: '4 3' });
    if (S2.kind === 'all') f.circle(0, 0, Rh, { c: 'hl', fill: 'hl', fo: 0.25, w: 2.4 });
    for (const cv of S2.curves) f.line(cv, { c: 'hl', w: 3.2 });
    if (S2.kind === 'point') f.dot(0, 0, { c: 'hl', r: 6 });
    return f;
  }
  // the 2D fallback: the section y = 0 of the quadric, with the slicing height as a handle
  function drawProfile(ctx, st) {
    const { l, c, h, Rh } = st.cur;
    st.v3.replaceChildren();
    const f = L.fig(st.v3, { x: [-RB - 0.2, RB + 0.2], y: [-RB - 0.2, RB + 0.2], equal: true, xlabel: 'x', ylabel: 'z', maxH: 460 });
    f.raster((x, z) => (x * x + z * z > RB * RB ? 0 : 0.55 * Math.tanh(1.3 * (l[0] * x * x + l[2] * z * z - c))), { cmap: 'div', res: 4 });
    f.circle(0, 0, RB, { c: 'muted', w: 1.1, dash: '4 3' });
    const P = conic2(l[0], l[2], c, RB);
    if (P.kind === 'all') f.circle(0, 0, RB, { c: 'c1', fill: 'c1', fo: 0.2, w: 2 });
    for (const cv of P.curves) f.line(cv, { c: 'c1', w: 3 });
    if (P.kind === 'point') f.dot(0, 0, { c: 'c1', r: 5 });
    f.seg([-Rh, h], [Rh, h], { c: 'hl', w: 2.4 });
    f.handle(-RB, h, { c: 'hl', axis: 'y', bounds: [-RB, -RB, -2, 2], label: T('slicing height h', '切断の高さ h'), onDrag: (x, y) => ctx.set('h', clamp(Math.round(y / 0.05) * 0.05, -2, 2)) });
    L.setText(st.cap1, T(tx`The section \(y=0\) of the surface (the 3D view is not available here): blue is \(q=c\) in the plane \(y=0\), warm where \(q>c\) and cool where \(q<c\). Drag the gold handle to move the slicing plane \(z=h\).`, tx`曲面の \(y=0\) での断面です（ここでは 3D 表示が使えません）。青は平面 \(y=0\) の中の \(q=c\) で、\(q>c\) の側を暖色、\(q<c\) の側を寒色で塗っています。金色のハンドルをドラッグすると切断面 \(z=h\) が動きます。`));
  }

  D['bf-quadrics'] = {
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
      const l = [v.l1, v.l2, v.l3], c = LEVELS[clamp(Math.round(v.lev), 0, 2)], h = clamp(v.h, -2, 2);
      const Q = quadric(l, c), d = c - l[2] * h * h, Rh = Math.sqrt(RB * RB - h * h), S2 = conic2(l[0], l[1], d, Rh), cone = c !== 0 ? nullCone(l) : null;
      st.cur = { l, c, h, Q, S2, d, Rh, cone };
      const sg = Q.sig, nm = Q.name, cn = CNAME[S2.kind];

      L.setText(st.cap1, T(tx`The surface \(q(x)=${c}\) for \(q=${formTex(l)}\), cut off by the ball \(|x|\le${RB}\). Its shape depends only on the signs of the three eigenvalues and of \(c\). Here: ${nm[0]}.${cone ? ' The faint surface is the null cone \\(q=0\\).' : ''} Drag the gold handle up and down to move the slicing plane \(z=h\); drag elsewhere to turn the view.`, tx`\(q=${formTex(l)}\) に対する曲面 \(q(x)=${c}\) を、球 \(|x|\le${RB}\) で切り取って描いています。形を決めるのは三つの固有値と \(c\) の符号だけで、ここでは${nm[1]}です。${cone ? '薄い曲面は零錐 \\(q=0\\) です。' : ''}金色のハンドルを上下にドラッグすると切断面 \(z=h\) が動きます。それ以外の場所をドラッグすると視点が回ります。`));
      L.setText(st.cap2, T(tx`The slice \(z=${fmt(h, 2)}\): the curve \(${formTex([l[0], l[1], 0])}=c-\lambda_3h^2=${fmt(d, 3)}\) is ${cn[0]}${S2.curves.length === 0 && !['point', 'empty', 'all'].includes(S2.kind) ? ', all of it outside the ball at this height' : ''}. Warm where \(q>c\), cool where \(q<c\); the dashed circle is the edge of the ball.`, tx`切断面 \(z=${fmt(h, 2)}\) です。曲線 \(${formTex([l[0], l[1], 0])}=c-\lambda_3h^2=${fmt(d, 3)}\) は${cn[1]}になります${S2.curves.length === 0 && !['point', 'empty', 'all'].includes(S2.kind) ? '（この高さではすべて球の外側にあります）' : ''}。\(q>c\) の側を暖色、\(q<c\) の側を寒色で塗り、破線の円は球の縁です。`));
      drawSlice(st.g2, st.cur);
      st.leg.replaceChildren();
      L.legend(st.leg, [
        { c: 'c1', kind: 'fill', label: T(tx`the level set \(q=c\)`, tx`等位集合 \(q=c\)`) },
        { c: 'hl', label: T(tx`its slice by the plane \(z=h\)`, tx`平面 \(z=h\) による切り口`) },
        { c: 'pos', kind: 'fill', label: T(tx`\(q>c\)`, tx`\(q>c\)`) }, { c: 'neg', kind: 'fill', label: T(tx`\(q<c\)`, tx`\(q<c\)`) },
        ...(cone ? [{ c: 'muted', kind: 'fill', label: T(tx`null cone \(q=0\)`, tx`零錐 \(q=0\)`) }] : []),
      ]);
      const axesTxt = [0, 1, 2].filter((i) => Math.abs(l[i]) > TOL && Math.sign(l[i]) === Math.sign(c)).map((i) => `${'xyz'[i]}=\\pm${fmt(Math.sqrt(c / l[i]), 3)}`);
      ctx.readout([
        { k: T('form', '形式'), v: tx`\(A=\mathrm{diag}(${fmt(l[0], 3)},${fmt(l[1], 3)},${fmt(l[2], 3)})\)` },
        { k: T(tx`signature \((n_+,n_-,n_0)\)`, tx`符号数 \((n_+,n_-,n_0)\)`), v: tx`\(${sigTex(sg)}\)`, tone: 'key' },
        { k: T('level', '等位'), v: tx`\(c=${c}\)` },
        { k: T('surface', '曲面'), v: T(nm[0], nm[1]), tone: Q.key === 'empty' ? 'warn' : 'good' },
        { k: T('meets the axes at', '座標軸と交わる点'), v: c === 0 ? T('the origin', '原点') + ([0, 1, 2].some((i) => Math.abs(l[i]) <= TOL) ? T(tx`, and contains the \(${[0, 1, 2].filter((i) => Math.abs(l[i]) <= TOL).map((i) => 'xyz'[i]).join(',')}\)-axis`, tx`。\(${[0, 1, 2].filter((i) => Math.abs(l[i]) <= TOL).map((i) => 'xyz'[i]).join(',')}\) 軸を含みます`) : '') : axesTxt.length ? tx`\(${axesTxt.join(',\ ')}\)` : T('nowhere', 'なし') },
        { k: T(tx`slice \(z=h\)`, tx`切り口 \(z=h\)`), v: T(cn[0], cn[1]) },
      ], T(tx`Flip the sign of one eigenvalue and the surface changes type; multiply an eigenvalue by a positive number and it only stretches. Changing the sign of \(c\) is the same as changing the sign of every eigenvalue.`, tx`固有値の一つの符号を変えると曲面の種類が変わり、正の数を掛けるだけなら伸び縮みするだけです。\(c\) の符号を変えることは、すべての固有値の符号を変えることと同じです。`));

      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.86, maxH: 540, camera: [7.4, -8.6, 5.2], target: [0, 0, -0.1], fov: 30,
        label: T('A quadric surface in 3D. Drag to turn the view; drag the gold handle to move the slicing plane.', '3D の二次曲面。ドラッグで視点が回り、金色のハンドルをドラッグすると切断面が動きます。'),
        init(S) {
          st.flat = false; st.S = S;
          S._floorZ = -RB - 0.1;
          st.surf = [0, 1].map(() => S.surface(() => [0, 0, 0], { u: [0, 1], v: [0, 1], nu: 144, nv: 72, c: 'c1', wire: true, wireEvery: 12, wireEveryV: 9, rough: 0.34 }));
          st.coneS = [0, 1].map(() => S.surface(() => [0, 0, 0], { u: [0, 1], v: [0, 1], nu: 96, nv: 24, c: 'muted', opacity: 0.2 }));
          st.plate = S.box([2 * RB, 2 * RB, 0.01], [0, 0, 0], { c: 'hl', opacity: 0.13 });
          st.ring = [0, 1].map(() => S.tube([], { r: 0.03, c: 'hl', glow: 0.4 }));
          st.dot = S.sphere([0, 0, 0], 0.08, { c: 'hl', glow: 0.4 });
          st.lineT = S.tube([[0, 0, -RB], [0, 0, RB]], { r: 0.045, c: 'c1' });
          st.ball = S.sphere([0, 0, 0], RB, { c: 'c1', opacity: 0.12 });
          S.axes({ len: RB + 0.3, names: ['x', 'y', 'z'] });
          const HX = RB * 0.98, HY = -RB * 0.98;
          st.hdl = S.handle([HX, HY, 0], { c: 'hl', r: 0.11, facing: true, onDrag: (q) => {
            const z = clamp(Math.round(q.z / 0.05) * 0.05, -2, 2);
            if (Math.abs(z - st.cur.h) > 1e-9) ctx.set('h', z);
            return [HX, HY, z];
          } });
          st.hlab = S.label(tx`\(z=h\)`, [HX, HY, 0], { math: true, dy: -16 });
          S.fitStage();
        },
        update(S) {
          const cur = st.cur, { Q, h } = cur;
          st.surf.forEach((m, i) => { const fn = Q.patches[i]; m.visible = !!fn; if (fn) m.update(fn); });
          st.coneS.forEach((m, i) => { const fn = cur.cone && cur.cone.patches[i]; m.visible = !!fn; if (fn) m.update(fn); });
          st.dot.visible = Q.key === 'point' || cur.S2.kind === 'point';
          st.dot.at([0, 0, Q.key === 'point' ? 0 : h]);
          st.lineT.visible = Q.key === 'line';
          if (Q.key === 'line') { const a = Q.axis, p0 = [0, 0, 0], p1 = [0, 0, 0]; p0[a] = -RB; p1[a] = RB; st.lineT.update([p0, p1]); }
          st.ball.visible = Q.key === 'all';
          st.plate.position.z = h;
          const cvs = cur.S2.kind === 'all' ? [] : cur.S2.curves;
          st.ring.forEach((t, i) => t.update(cvs[i] ? cvs[i].map((p) => [p[0], p[1], h]) : []));
          st.hdl.at([RB * 0.98, -RB * 0.98, h]); st.hlab.set([RB * 0.98, -RB * 0.98, h]);
          S.invalidate();
        },
        fallback() { st.flat = true; drawProfile(ctx, st); },
      });
      if (st.flat) drawProfile(ctx, st);
    },
  };

  /* shared 2D pieces */
  const W2 = 2.6;
  const matTex = (A) => tx`\begin{pmatrix}${fmt(A[0], 3)}&${fmt(A[1], 3)}\\${fmt(A[1], 3)}&${fmt(A[2], 3)}\end{pmatrix}`;
  const kindOf = (A) => {
    const E = eig2(A[0], A[1], A[2]), s = signature([E.l1, E.l2]);
    if (s[0] === 2) return ['positive definite', '正定値'];
    if (s[1] === 2) return ['negative definite', '負定値'];
    if (s[0] === 1 && s[1] === 1) return ['indefinite', '不定値'];
    if (s[2] === 2) return ['zero', '零'];
    return [s[0] ? 'positive semidefinite, degenerate' : 'negative semidefinite, degenerate', s[0] ? '半正定値（退化）' : '半負定値（退化）'];
  };
  // the sign picture of a 2 x 2 form: q > 0 warm, q < 0 cool, the level curves q = +1 and q = -1, and the null lines
  function formPicture(f, A, o = {}) {
    f.raster((x, y) => 0.5 * Math.tanh(1.1 * q2(A, [x, y])), { cmap: 'div', res: 4 });
    for (const cv of conicA(A, 1, W2 * 1.45).curves) f.line(cv, { c: o.plus ?? 'pos', w: o.w ?? 2.2 });
    for (const cv of conicA(A, -1, W2 * 1.45).curves) f.line(cv, { c: o.minus ?? 'neg', w: o.w ?? 2.2, dash: o.dashMinus ? '6 4' : undefined });
    for (const nd of nullDirs(A)) { const k = W2 / Math.max(Math.abs(nd[0]), Math.abs(nd[1])); f.seg([-k * nd[0], -k * nd[1]], [k * nd[0], k * nd[1]], { c: 'ink', w: 1.2, dash: '5 4', op: 0.65 }); }
  }
  // the part of the line p + t d inside the square [-W2, W2]^2 (Liang-Barsky)
  const lineThrough = (f, p, d, o) => {
    let t0 = -1e9, t1 = 1e9;
    for (let i = 0; i < 2; i++) {
      if (Math.abs(d[i]) < 1e-12) { if (Math.abs(p[i]) > W2) return; continue; }
      const a = (-W2 - p[i]) / d[i], b = (W2 - p[i]) / d[i]; t0 = Math.max(t0, Math.min(a, b)); t1 = Math.min(t1, Math.max(a, b));
    }
    if (t1 > t0) f.seg([p[0] + t0 * d[0], p[1] + t0 * d[1]], [p[0] + t1 * d[0], p[1] + t1 * d[1]], o);
  };
  // a label beside the middle of the arrow to p, on the side away from q
  const sideLabel = (f, p, q, s) => { const l = Math.hypot(p[0], p[1]) || 1; let nx = -p[1] / l, ny = p[0] / l; if (nx * q[0] + ny * q[1] > 0) { nx = -nx; ny = -ny; } f.text(0.55 * p[0] + 0.2 * nx, 0.55 * p[1] + 0.2 * ny, s, { anchor: 'middle', dy: 5, layer: 'over' }); };
  const tipLabel = (f, p, s, o = {}) => { const r = Math.hypot(p[0], p[1]) || 1; f.text(p[0] + (0.22 * p[0]) / r, p[1] + (0.22 * p[1]) / r, s, { anchor: 'middle', dy: 5, ...o }); };

  /* ================= 2. Sylvester's law of inertia ================= */
  D['bf-inertia'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const A = [v.a, v.b, v.c], E = eig2(v.a, v.b, v.c), th0 = v.th, s1 = v.s1, s2 = v.s2, dA = v.a * v.c - v.b * v.b;
      const basisAt = (thd) => { const r = (thd * Math.PI) / 180, u = [Math.cos(r), Math.sin(r)], w = conjDir(A, u); return { u, w, p1: [s1 * u[0], s1 * u[1]], p2: [s2 * w[0], s2 * w[1]] }; };
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1), g1 = L.h('div', '', c1), cap2 = L.h('p', 'lab-cap', c2), g2 = L.h('div', '', c2), ah = L.h('div', '', c2), leg = L.h('div', '', ctx.host);

      const f = L.fig(g1, { x: [-W2, W2], y: [-W2, W2], equal: true, xlabel: 'x', ylabel: 'y', maxH: 460 });
      formPicture(f, A);
      const sw = sweep(A, 360), M0 = Math.max(Math.abs(E.l1), Math.abs(E.l2), 0.4) * 1.18;
      const f2 = L.fig(g2, { x: [0, 360], y: [-M0, M0], aspect: 0.78, maxH: 400, ticksX: [[0, '0°'], [90, '90°'], [180, '180°'], [270, '270°']], xlabel: T(tx`direction \(\theta\) of \(p_1\)`, tx`\(p_1\) の向き \(\theta\)`) });
      f2.hline(0, { c: 'muted', w: 1 });
      const nd = nullDirs(A).map((d) => ((((Math.atan2(d[1], d[0]) * 180) / Math.PI) % 180) + 180) % 180);
      for (const t of nd) for (const t2 of [t, t + 180]) f2.seg([t2, -M0], [t2, M0], { c: 'ink', w: 1, dash: '5 4', op: 0.6 });
      f2.line(sw.map((s) => [s.th, s.d1]), { c: 'c4', w: 2.4 });
      // in a kernel direction every w is conjugate to u; leave that sample out rather than draw a spike
      { let run = []; for (const s of sw) { if (s.ker) { if (run.length > 1) f2.line(run, { c: 'c3', w: 2.4 }); run = []; } else run.push([s.th, s.d2]); } if (run.length > 1) f2.line(run, { c: 'c3', w: 2.4 }); }

      const drawB = (thd) => {
        const B = basisAt(thd), w = B.w, k = W2 / Math.max(Math.abs(w[0]), Math.abs(w[1]));
        f.clear('over');
        f.seg([-k * w[0], -k * w[1]], [k * w[0], k * w[1]], { c: 'c3', w: 1.3, dash: '7 4', layer: 'over' });
        const far = [B.p1[0] + B.p2[0], B.p1[1] + B.p2[1]];
        if (Math.max(Math.abs(far[0]), Math.abs(far[1])) <= W2) f.poly([[0, 0], B.p1, far, B.p2], { c: 'ink', fill: 'ink', fo: 0.07, w: 0.8, op: 0.5, layer: 'over' });
        f.arrow([0, 0], B.p1, { c: 'c4', w: 2.8, layer: 'over' });
        if (Math.abs(s2) > 1e-9) f.arrow([0, 0], B.p2, { c: 'c3', w: 2.8, layer: 'over' });
        tipLabel(f, B.p1, tx`\(p_1\)`, { layer: 'over' });
        if (Math.abs(s2) > 1e-9) tipLabel(f, B.p2, tx`\(p_2\)`, { layer: 'over' });
        return B;
      };
      const drawM = (thd) => {
        const t = ((thd % 360) + 360) % 360, B = basisAt(t);
        f2.clear('over');
        f2.seg([t, -M0], [t, M0], { c: 'hl', w: 1.8, layer: 'over' });
        f2.dot(t, q2(A, B.u), { c: 'c4', r: 5.5, layer: 'over' });
        f2.dot(t, q2(A, B.w), { c: 'c3', r: 5.5, layer: 'over' });
      };
      const B0 = drawB(th0); drawM(th0);
      f.handle(B0.p1[0], B0.p1[1], { c: 'c4', label: T('first basis vector p1', '第 1 基底ベクトル p1'), onDrag: (x, y) => {
        const th = ((Math.round((Math.atan2(y, x) * 180) / Math.PI) % 360) + 360) % 360, r = clamp(Math.round(Math.hypot(x, y) / 0.05) * 0.05, 0.2, 2.2);
        ctx.set('th', th, true); ctx.set('s1', r);
      } });
      f.handle(B0.p2[0], B0.p2[1], { c: 'c3', label: T('second basis vector p2, on the conjugate line', '共役な直線上の第 2 基底ベクトル p2'), onDrag: (x, y) => {
        ctx.set('s2', clamp(Math.round((x * B0.w[0] + y * B0.w[1]) / 0.05) * 0.05, -2, 2));
      } });

      const dur = 7;
      st.anim = L.animator(ah, (dt, t, lab) => {
        const s = Math.min(1, t / dur), thd = th0 + 360 * s;
        drawB(thd); drawM(thd);
        L.setText(lab, tx`\(\theta=${Math.round(((thd % 360) + 360) % 360)}^\circ\)`);
        return s < 1;
      }, { autoplay: false, once: true, initialT: dur, duration: dur, playLabel: T('Turn the basis once around', '基底を一周回す') });

      const D1 = q2(A, B0.p1), D2 = q2(A, B0.p2), off = B2(A, B0.p1, B0.p2), detP = det2(B0.p1, B0.p2);
      const singular = Math.abs(detP) < 1e-6, sE = signature([E.l1, E.l2], 1e-9), sD = signature([D1, D2], 1e-9), match = sE.join() === sD.join();
      L.setText(cap1, T(tx`The form \(q(x)=x^{\mathsf T}Ax\): warm where \(q>0\), cool where \(q<0\), the curves \(q=\pm1\), and dashed the null lines \(q=0\). Drag \(p_1\) anywhere; \(p_2\) slides along the dashed teal line of vectors \(B\)-orthogonal to \(p_1\), so \(P^{\mathsf T}AP\) is always diagonal.`, tx`形式 \(q(x)=x^{\mathsf T}Ax\) です。\(q>0\) を暖色、\(q<0\) を寒色で塗り、曲線 \(q=\pm1\) と、破線で零直線 \(q=0\) を描いています。\(p_1\) は自由に、\(p_2\) は \(p_1\) と \(B\) 直交するベクトルの青緑の破線に沿ってドラッグできるので、\(P^{\mathsf T}AP\) はいつも対角行列です。`));
      L.setText(cap2, T(tx`The two diagonal entries \(q(u)\) and \(q(w)\) for a unit \(u\) at angle \(\theta\) and its unit conjugate \(w\). Their sizes change all the time; how many are positive and how many negative never does, except at a null direction (dashed), where the basis collapses. Their product is \(\det A\,\det[u\ w]^2\).`, tx`角度 \(\theta\) の単位ベクトル \(u\) と、それに共役な単位ベクトル \(w\) に対する二つの対角成分 \(q(u)\)、\(q(w)\) です。大きさは絶えず変わりますが、正のものと負のものの個数は変わりません。例外は零方向（破線）で、そこでは基底がつぶれます。積は \(\det A\,\det[u\ w]^2\) です。`));
      L.legend(leg, [
        { c: 'c4', label: T(tx`\(p_1\) and \(q(u)\)`, tx`\(p_1\) と \(q(u)\)`) }, { c: 'c3', label: T(tx`\(p_2\) and \(q(w)\)`, tx`\(p_2\) と \(q(w)\)`) },
        { c: 'pos', label: T(tx`\(q=1\)`, tx`\(q=1\)`) }, { c: 'neg', label: T(tx`\(q=-1\)`, tx`\(q=-1\)`) }, { c: 'ink', dash: true, label: T(tx`null lines \(q=0\)`, tx`零直線 \(q=0\)`) },
      ]);
      ctx.readout([
        { k: T('form', '形式'), v: tx`\(A=${matTex(A)}\)` },
        { k: T('eigenvalues of A', 'A の固有値'), v: tx`\(${fmt(E.l1, 3)},\ ${fmt(E.l2, 3)}\)` },
        { k: tx`\(P^{\mathsf T}AP\)`, v: singular ? T('not a basis', '基底ではない') : tx`\(\mathrm{diag}(${fmt(D1, 3)},\ ${fmt(D2, 3)})\)`, tone: singular ? 'warn' : 'key' },
        { k: T(tx`signature \((n_+,n_-,n_0)\)`, tx`符号数 \((n_+,n_-,n_0)\)`), v: tx`\(${sigTex(sE)}\)`, tone: singular ? undefined : match ? 'good' : 'warn' },
        { k: T('off-diagonal', '非対角成分'), v: tx`\(B(p_1,p_2)=${fmt(Math.abs(off) < 1e-12 ? 0 : off, 3)}\)` },
        { k: tx`\(D_1D_2=\det A\,(\det P)^2\)`, v: tx`\(${fmt(D1 * D2, 4)}=${fmt(dA, 3)}\times${fmt(detP * detP, 4)}\)` },
      ], singular
        ? (Math.abs(s2) < 1e-9 ? T(tx`With \(p_2=0\) there is no basis. Move \(p_2\) off the origin.`, tx`\(p_2=0\) では基底になりません。\(p_2\) を原点から離してください。`) : T(tx`\(p_1\) is a null vector: the only vectors \(B\)-orthogonal to it lie on its own line, so no basis containing \(p_1\) diagonalizes the form.`, tx`\(p_1\) は零ベクトル（\(q=0\) となる 0 でないベクトル）です。\(p_1\) と \(B\) 直交するベクトルは \(p_1\) と同じ直線上にしかないので、\(p_1\) を含む基底では形式を対角化できません。`))
        : T(tx`In this basis the form is \(${fmt(D1, 3)}X^2${D2 < 0 ? '-' : '+'}${fmt(Math.abs(D2), 3)}Y^2\). Rescaling \(p_1\) or \(p_2\) by \(t\) multiplies its entry by \(t^2\), which changes its size but never its sign.`, tx`この基底では形式は \(${fmt(D1, 3)}X^2${D2 < 0 ? '-' : '+'}${fmt(Math.abs(D2), 3)}Y^2\) です。\(p_1\) や \(p_2\) を \(t\) 倍すると対角成分は \(t^2\) 倍になり、大きさは変わっても符号は変わりません。`));
    },
  };

  /* ================= 3. Gram-Schmidt for a non-standard form ================= */
  D['bf-gram-schmidt'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const A = [v.a, v.b, v.c], v1 = [v.v1x, v.v1y], v2 = [v.v2x, v.v2y], G = gramSchmidt(A, v1, v2), dA = v.a * v.c - v.b * v.b, kd = kindOf(A);
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1), g1 = L.h('div', '', c1), ah = L.h('div', '', c1), cap2 = L.h('p', 'lab-cap', c2), g2 = L.h('div', '', c2), leg = L.h('div', '', ctx.host);
      const f = L.fig(g1, { x: [-W2, W2], y: [-W2, W2], equal: true, xlabel: 'x', ylabel: 'y', maxH: 470 });
      f.circle(0, 0, 1, { c: 'muted', w: 1, dash: '2 3', op: 0.8 });
      formPicture(f, A, { plus: 'c4', minus: 'c4', dashMinus: true, w: 2.4 });
      f.arrow([0, 0], v1, { c: 'ink', w: 1.6, op: 0.85 }); f.arrow([0, 0], v2, { c: 'ink', w: 1.6, op: 0.85 });
      tipLabel(f, v1, tx`\(v_1\)`); tipLabel(f, v2, tx`\(v_2\)`);
      const mix = (p, q, s) => [p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s];
      const step = (t) => {
        f.clear('over');
        if (G.fail === 1) { f.arrow([0, 0], v1, { c: 'c2', w: 3, layer: 'over' }); return; }
        const s1 = clamp(t, 0, 1), s2 = clamp(t - 1.1, 0, 1), s3 = clamp(t - 2.2, 0, 1), done = t >= 3.2 && !G.fail;
        if (done) {
          const { e1, e2 } = G, cr = [[e1[0] + e2[0], e1[1] + e2[1]], [-e1[0] + e2[0], -e1[1] + e2[1]], [-e1[0] - e2[0], -e1[1] - e2[1]], [e1[0] - e2[0], e1[1] - e2[1]]];
          f.poly(cr, { c: 'c4', fill: false, w: 1, dash: '3 3', op: 0.9, layer: 'over' });
          f.poly([[0, 0], e1, [e1[0] + e2[0], e1[1] + e2[1]], e2], { c: 'hl', fill: 'hl', fo: 0.16, w: 0.6, layer: 'over' });
        }
        // step 2: v2 slides along e1 by its projection, leaving w2
        if (t > 1.1) {
          const P = mix(v2, G.w2, s2);
          f.seg(v2, G.proj, { c: 'c2', w: 1.4, dash: '5 4', layer: 'over' });
          f.seg(v2, P, { c: 'c2', w: 1.6, dash: '2 3', layer: 'over' });
          f.dot(G.proj[0], G.proj[1], { c: 'c2', r: 3.5, layer: 'over' });
          if (G.fail === 2) { f.arrow([0, 0], G.w2, { c: 'c2', w: 3, layer: 'over' }); }
          else if (t < 2.2 || s3 < 1) f.arrow([0, 0], mix(P, G.e2, s3), { c: 'c3', w: 2.8, layer: 'over' });
          if (!done && t <= 2.2) tipLabel(f, P, tx`\(w_2\)`, { layer: 'over' });
        }
        // step 1: v1 rescaled to the curve
        f.arrow([0, 0], mix(v1, G.e1, s1), { c: 'hl', w: 3, layer: 'over' });
        if (done) {
          lineThrough(f, G.e1, G.e2, { c: 'c3', w: 1, dash: '1 3', layer: 'over' });
          f.arrow([0, 0], G.e2, { c: 'c3', w: 3, layer: 'over' });
          sideLabel(f, G.e1, G.e2, tx`\(e_1\)`); sideLabel(f, G.e2, G.e1, tx`\(e_2\)`);
        }
      };
      const handle = (p, keys, label) => f.handle(p[0], p[1], { c: 'c1', label, onDrag: (x, y) => {
        ctx.set(keys[0], clamp(Math.round(x / 0.05) * 0.05, -2.4, 2.4), true); ctx.set(keys[1], clamp(Math.round(y / 0.05) * 0.05, -2.4, 2.4));
      } });
      handle(v1, ['v1x', 'v1y'], T('first vector v1', '第 1 ベクトル v1')); handle(v2, ['v2x', 'v2y'], T('second vector v2', '第 2 ベクトル v2'));
      const dur = 3.2;
      st.anim = L.animator(ah, (dt, t, lab) => {
        step(t);
        const stage = G.fail === 1 ? 1 : t < 1.1 ? 1 : t < 2.2 ? 2 : 3;
        L.setText(lab, [T(tx`step 1: \(e_1=v_1/\sqrt{|q(v_1)|}\)`, tx`手順 1：\(e_1=v_1/\sqrt{|q(v_1)|}\)`), T(tx`step 2: \(w_2=v_2-\varepsilon_1B(v_2,e_1)\,e_1\)`, tx`手順 2：\(w_2=v_2-\varepsilon_1B(v_2,e_1)\,e_1\)`), T(tx`step 3: \(e_2=w_2/\sqrt{|q(w_2)|}\)`, tx`手順 3：\(e_2=w_2/\sqrt{|q(w_2)|}\)`)][stage - 1]);
        return t < dur;
      }, { autoplay: false, once: true, initialT: dur, duration: dur, playLabel: T('Run Gram–Schmidt', 'グラム・シュミットを実行') });

      // the same picture in the coordinates of the new basis
      if (!G.fail) {
        const [[r11, r12], [, r22]] = G.R, eps = [G.eps1, G.eps2], Rm = Math.max(1.4, Math.abs(r11), Math.abs(r12), Math.abs(r22)) * 1.22;
        const h2 = L.fig(g2, { x: [-Rm, Rm], y: [-Rm, Rm], equal: true, xlabel: tx`\(\xi\)`, ylabel: tx`\(\eta\)`, maxH: 470 });
        h2.raster((x, y) => 0.5 * Math.tanh(1.1 * (eps[0] * x * x + eps[1] * y * y)), { cmap: 'div', res: 4 });
        for (const cv of conic2(eps[0], eps[1], 1, Rm * 1.45).curves) h2.line(cv, { c: 'c4', w: 2.4 });
        for (const cv of conic2(eps[0], eps[1], -1, Rm * 1.45).curves) h2.line(cv, { c: 'c4', w: 2.4, dash: '6 4' });
        if (eps[0] !== eps[1]) for (const s of [1, -1]) h2.seg([-Rm, -s * Rm], [Rm, s * Rm], { c: 'ink', w: 1.2, dash: '5 4', op: 0.65 });
        h2.poly([[0, 0], [1, 0], [1, 1], [0, 1]], { c: 'hl', fill: 'hl', fo: 0.16, w: 0.6 });
        h2.arrow([0, 0], [r11, 0], { c: 'ink', w: 1.6, op: 0.85 }); h2.arrow([0, 0], [r12, r22], { c: 'ink', w: 1.6, op: 0.85 });
        h2.arrow([0, 0], [1, 0], { c: 'hl', w: 3 }); h2.arrow([0, 0], [0, 1], { c: 'c3', w: 3 });
        tipLabel(h2, [r11, 0.0001], tx`\(v_1\)`); tipLabel(h2, [r12, r22], tx`\(v_2\)`);
        h2.text(0.5, -0.32, tx`\(e_1\)`, { anchor: 'middle' }); h2.text(-0.3, 0.5, tx`\(e_2\)`, { anchor: 'middle' });
      } else {
        const h2 = L.stage(g2, { w: 100, h: 70, maxH: 300 });
        h2.text(50, 38, G.fail === 1 ? T(tx`\(q(v_1)=0\): no \(e_1\)`, tx`\(q(v_1)=0\)：\(e_1\) がない`) : T(tx`\(q(w_2)=0\): no \(e_2\)`, tx`\(q(w_2)=0\)：\(e_2\) がない`), { anchor: 'middle', c: 'c2' });
      }
            L.setText(cap1, T(tx`The form \(B(x,y)=x^{\mathsf T}Ay\) is ${kd[0]}. Violet is its "unit circle" \(q=1\)${dA < 0 ? tx`, dashed violet \(q=-1\), dashed black the null lines` : ''}; the dotted circle is the ordinary unit circle. Drag \(v_1\) and \(v_2\). The result \(e_1,e_2\) ends on the violet curves, \(e_2\) is parallel to the tangent at \(e_1\), and the dashed parallelogram of tangents has corners \(\pm e_1\pm e_2\).`, tx`形式 \(B(x,y)=x^{\mathsf T}Ay\) は${kd[1]}です。紫はその「単位円」\(q=1\)${dA < 0 ? tx`、紫の破線は \(q=-1\)、黒の破線は零直線` : ''}で、点線の円は普通の単位円です。\(v_1\) と \(v_2\) をドラッグしてください。結果の \(e_1,e_2\) は紫の曲線の上で終わり、\(e_2\) は \(e_1\) での接線と平行で、接線がつくる破線の平行四辺形の頂点は \(\pm e_1\pm e_2\) です。`));
      L.setText(cap2, G.fail ? T('Gram–Schmidt stopped: it has to divide by the square root of a value of q that is zero.', 'グラム・シュミットは止まりました。値が 0 の q の平方根で割る必要があるからです。')
        : T(tx`The same vectors in the coordinates \((\xi,\eta)\) of the basis \(e_1,e_2\). There the form is \(${G.eps1 > 0 ? '' : '-'}\xi^2${G.eps2 > 0 ? '+' : '-'}\eta^2\), the violet curve is the standard one, \(v_1\) lies on the first axis and \(v_2=(${fmt(G.R[0][1], 3)},${fmt(G.R[1][1], 3)})\): the columns of the triangular \(R\).`, tx`同じベクトルを基底 \(e_1,e_2\) の座標 \((\xi,\eta)\) で描いています。そこでは形式は \(${G.eps1 > 0 ? '' : '-'}\xi^2${G.eps2 > 0 ? '+' : '-'}\eta^2\) になり、紫の曲線は標準的なものに、\(v_1\) は第 1 軸上に、\(v_2=(${fmt(G.R[0][1], 3)},${fmt(G.R[1][1], 3)})\) になります。これが三角行列 \(R\) の列です。`));
      L.legend(leg, [
        { c: 'c4', label: T(tx`\(q=1\) (dashed: \(q=-1\))`, tx`\(q=1\)（破線は \(q=-1\)）`) }, { c: 'hl', label: tx`\(e_1\)` }, { c: 'c3', label: tx`\(e_2\)` },
        { c: 'c2', dash: true, label: T(tx`the projection \(\varepsilon_1B(v_2,e_1)e_1\)`, tx`射影 \(\varepsilon_1B(v_2,e_1)e_1\)`) },
      ]);
      const Gm = [q2(A, v1), B2(A, v1, v2), q2(A, v2)];
      const items = [
        { k: T('form', '形式'), v: tx`\(A=${matTex(A)}\)` },
        { k: T('Gram matrix', 'グラム行列'), v: tx`\(\bigl(B(v_i,v_j)\bigr)=${matTex(Gm)}\)` },
      ];
      if (!G.fail) {
        const e11 = q2(A, G.e1), e12 = B2(A, G.e1, G.e2), e22 = q2(A, G.e2), ar = Math.abs(det2(G.e1, G.e2));
        items.push(
          { k: T(tx`\(B(e_i,e_j)\)`, tx`\(B(e_i,e_j)\)`), v: tx`\(${matTex([e11, Math.abs(e12) < 1e-12 ? 0 : e12, e22])}\)`, tone: 'good' },
          { k: tx`\(R\)`, v: tx`\(\begin{pmatrix}${fmt(G.R[0][0], 3)}&${fmt(G.R[0][1], 3)}\\0&${fmt(G.R[1][1], 3)}\end{pmatrix}\)`, tone: 'key' },
          { k: T(tx`area \(|\det[e_1\ e_2]|\)`, tx`面積 \(|\det[e_1\ e_2]|\)`), v: tx`\(${fmt(ar, 4)}=1/\sqrt{|\det A|}\)` },
        );
      } else items.push({ k: T('stopped at', '停止'), v: T(`step ${G.fail === 1 ? 1 : 3}`, `手順 ${G.fail === 1 ? 1 : 3}`), tone: 'warn' });
      ctx.readout(items, G.fail === 1 ? T(tx`\(v_1\) is a null vector, \(q(v_1)=0\): no multiple of it has \(q=\pm1\). Only an indefinite or degenerate form has such vectors.`, tx`\(v_1\) は零ベクトルで \(q(v_1)=0\) なので、何倍しても \(q=\pm1\) になりません。このようなベクトルをもつのは不定値か退化した形式だけです。`)
        : G.fail === 2 ? (G.dep ? T(tx`\(v_1\) and \(v_2\) are dependent, so \(w_2=0\).`, tx`\(v_1\) と \(v_2\) が一次従属なので \(w_2=0\) です。`) : T(tx`\(w_2\) is a null vector: the part of \(v_2\) orthogonal to \(e_1\) has \(q=0\), so it cannot be normalized.`, tx`\(w_2\) は零ベクトルです。\(v_2\) の \(e_1\) に直交する部分が \(q=0\) なので、正規化できません。`))
        : T(tx`The Gram matrix factors as \(R^{\mathsf T}\,\mathrm{diag}(${G.eps1 > 0 ? 1 : -1},${G.eps2 > 0 ? 1 : -1})\,R\). For an inner product this is the Cholesky factorization, and the area of the parallelogram of \(e_1,e_2\) is the same for every starting pair.`, tx`グラム行列は \(R^{\mathsf T}\,\mathrm{diag}(${G.eps1 > 0 ? 1 : -1},${G.eps2 > 0 ? 1 : -1})\,R\) と分解されます。内積ならこれはコレスキー分解で、\(e_1,e_2\) の平行四辺形の面積はどの出発点の組でも同じです。`));
    },
  };
})();
