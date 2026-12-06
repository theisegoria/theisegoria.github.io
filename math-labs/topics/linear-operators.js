'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  // numbers for TeX: fixed decimals, no exponent, no negative zero
  const fmt = (x, d = 3) => { if (!Number.isFinite(x)) return '\\infty'; const a = Number(x.toFixed(d)); return a === 0 ? '0' : (a < 0 ? '-' : '') + String(Math.abs(a)); };

  /* ---------------- models (no DOM) ----------------
   * 1. Gram-Schmidt on the columns a_1, a_2, a_3 of A: u_j = a_j - sum_{i<j} (q_i . a_j) q_i, q_j = u_j / |u_j|. The
   *    coefficients r_ij = q_i . a_j (i < j) and r_jj = |u_j| form the upper triangular R with A = QR, and
   *    |det A| = r_11 r_22 r_33 is the volume of the parallelepiped on the columns.
   * 2. The spectral theorem. A = S + gK with S symmetric (the six entries) and K a fixed antisymmetric matrix, so the
   *    symmetric part of A is always S. S is diagonalised by Jacobi rotations: S = Q diag(mu) Q^T with Q orthogonal.
   *    The quadric x^T A x = x^T S x = 1 is the radial graph r(w) = 1/sqrt(w^T S w) over the directions w with
   *    w^T S w > 0, so one mesh of the unit sphere draws ellipsoids, both hyperboloids and cylinders alike; its normal
   *    is S x. The eigenvalues of A come from its characteristic cubic, and real eigenvectors from cross products of
   *    rows of A - lambda I. The numerical range W(A) = {x* A x : |x| = 1} is traced through its support lines: for
   *    each angle theta the top eigenvector of the Hermitian part of e^{-i theta} A gives a boundary point. The
   *    smallest singular value of A - zI, which defines the pseudospectra, is the square root of the smallest root of
   *    the characteristic cubic of (A - zI)*(A - zI), whose coefficients are |A - zI|_F^2, the sum of the squared
   *    moduli of the 2x2 minors (Cauchy-Binet) and |det(A - zI)|^2.
   * 3. A = [[lambda, c], [0, lambda + delta]]. e^{tA} = e^{lambda t} [[1, c (e^{delta t} - 1)/delta], [0, e^{delta t}]];
   *    as delta -> 0 the divided difference becomes t and e^{tA} -> e^{lambda t} [[1, c t], [0, 1]]: the Jordan block.
   */
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const scl = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const nrm = (a) => Math.hypot(a[0], a[1], a[2]);
  const unit = (a) => { const n = nrm(a); return n > 0 ? scl(a, 1 / n) : [0, 0, 0]; };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const matVec = (A, x) => A.map((row) => row[0] * x[0] + row[1] * x[1] + row[2] * x[2]);
  const transpose = (A) => A[0].map((_, j) => A.map((row) => row[j]));
  const matMul = (A, B) => A.map((row) => B[0].map((_, j) => row.reduce((s, x, k) => s + x * B[k][j], 0)));
  // determinant of the matrix whose COLUMNS are a, b, c
  const det3 = (a, b, c) => dot(a, cross(b, c));
  const detM = (A) => A[0][0] * (A[1][1] * A[2][2] - A[1][2] * A[2][1]) - A[0][1] * (A[1][0] * A[2][2] - A[1][2] * A[2][0]) + A[0][2] * (A[1][0] * A[2][1] - A[1][1] * A[2][0]);

  /* 1. Gram-Schmidt (classical), with the projections kept for the picture */
  function gramSchmidt(cols, tol = 1e-9) {
    const Q = [], U = [], P = [], R = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    let rank = 0;
    for (let j = 0; j < 3; j++) {
      const a = cols[j]; let p = [0, 0, 0];
      for (let i = 0; i < j; i++) { if (!Q[i]) continue; R[i][j] = dot(Q[i], a); p = add(p, scl(Q[i], R[i][j])); }
      const u = sub(a, p), r = nrm(u);
      U.push(u); P.push(p); R[j][j] = r;
      const scale = Math.max(1, nrm(a));
      if (r > tol * scale) { Q.push(scl(u, 1 / r)); rank++; } else { Q.push(null); R[j][j] = 0; }
    }
    return { Q, U, P, R, rank };
  }
  const orthErr = (Q) => { let e = 0; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (Q[i] && Q[j]) e = Math.max(e, Math.abs(dot(Q[i], Q[j]) - (i === j ? 1 : 0))); return e; };

  /* 2. symmetric eigenproblems by cyclic Jacobi; vecs[k] is the eigenvector for vals[k], sorted descending */
  function jacobi(M0, sweeps = 60) {
    const n = M0.length, M = M0.map((r) => r.slice()), V = M0.map((_, i) => M0.map((__, j) => (i === j ? 1 : 0)));
    for (let s = 0; s < sweeps; s++) {
      let off = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += M[i][j] * M[i][j];
      if (off < 1e-30) break;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
        if (Math.abs(M[p][q]) < 1e-300) continue;
        const th = (M[q][q] - M[p][p]) / (2 * M[p][q]), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), sn = t * c;
        for (let k = 0; k < n; k++) { const a = M[k][p], b = M[k][q]; M[k][p] = c * a - sn * b; M[k][q] = sn * a + c * b; }
        for (let k = 0; k < n; k++) { const a = M[p][k], b = M[q][k]; M[p][k] = c * a - sn * b; M[q][k] = sn * a + c * b; }
        for (let k = 0; k < n; k++) { const a = V[k][p], b = V[k][q]; V[k][p] = c * a - sn * b; V[k][q] = sn * a + c * b; }
      }
    }
    const idx = M.map((_, i) => i).sort((a, b) => M[b][b] - M[a][a]);
    return { vals: idx.map((i) => M[i][i]), vecs: idx.map((i) => V.map((row) => row[i])) };
  }
  const symPart = (A) => A.map((row, i) => row.map((x, j) => (x + A[j][i]) / 2));
  const skewPart = (A) => A.map((row, i) => row.map((x, j) => (x - A[j][i]) / 2));
  const KSKEW = [[0, 1, 0], [-1, 0, 1], [0, -1, 0]];
  const specMatrices = (v) => {
    const S = [[v.a11, v.a12, v.a13], [v.a12, v.a22, v.a23], [v.a13, v.a23, v.a33]];
    const A = S.map((row, i) => row.map((x, j) => x + v.g * KSKEW[i][j]));
    return { S, A };
  };
  // roots of x^3 + a x^2 + b x + c as [re, im], real ones first (descending), then the complex pair
  function cubicRoots(a, b, c) {
    const p = b - a * a / 3, q = 2 * a * a * a / 27 - a * b / 3 + c, sh = -a / 3;
    const polish = (x) => { for (let k = 0; k < 3; k++) { const f = ((x + a) * x + b) * x + c, d = (3 * x + 2 * a) * x + b; if (Math.abs(d) < 1e-14) break; x -= f / d; } return x; };
    const disc = (q / 2) * (q / 2) + (p / 3) * (p / 3) * (p / 3);
    if (disc <= 0 || Math.abs(p) < 1e-14) {
      if (Math.abs(p) < 1e-14) { const t = Math.cbrt(-q); return [[polish(t + sh), 0], [sh - t / 2, 0], [sh - t / 2, 0]].sort((x, y) => y[0] - x[0]); }
      const m = 2 * Math.sqrt(-p / 3), th = Math.acos(clamp((3 * q / (2 * p)) * Math.sqrt(-3 / p), -1, 1)) / 3;
      return [0, 1, 2].map((k) => [m * Math.cos(th - TAU * k / 3) + sh, 0]).sort((x, y) => y[0] - x[0]);
    }
    const sd = Math.sqrt(disc), r = polish(Math.cbrt(-q / 2 + sd) + Math.cbrt(-q / 2 - sd) + sh);
    // deflate: x^2 + (a + r) x + (b + r (a + r))
    const B = a + r, C = b + r * B, dd = B * B / 4 - C;
    if (dd >= 0) { const s = Math.sqrt(dd); return [[r, 0], [-B / 2 + s, 0], [-B / 2 - s, 0]].sort((x, y) => y[0] - x[0]); }
    return [[r, 0], [-B / 2, Math.sqrt(-dd)], [-B / 2, -Math.sqrt(-dd)]];
  }
  const charPoly = (A) => {
    const tr = A[0][0] + A[1][1] + A[2][2];
    const m2 = A[0][0] * A[1][1] - A[0][1] * A[1][0] + A[0][0] * A[2][2] - A[0][2] * A[2][0] + A[1][1] * A[2][2] - A[1][2] * A[2][1];
    return { tr, m2, det: detM(A) };
  };
  // a unit vector in the kernel of a (nearly) singular 3x3 matrix, or null when the kernel is not a line
  function nullVector(M) {
    const c = [cross(M[0], M[1]), cross(M[0], M[2]), cross(M[1], M[2])];
    let best = c[0]; for (const x of c) if (nrm(x) > nrm(best)) best = x;
    const scale = Math.max(1e-12, ...M.map((r) => nrm(r) ** 2));
    return nrm(best) > 1e-9 * scale ? unit(best) : null;
  }
  function eig3(A) {
    const { tr, m2, det } = charPoly(A), rts = cubicRoots(-tr, m2, -det);
    return rts.map(([re, im]) => ({ re, im, vec: Math.abs(im) > 1e-9 ? null : nullVector(A.map((row, i) => row.map((x, j) => x - (i === j ? re : 0)))) }));
  }
  // smallest singular value of A - zI, z = x + iy
  function sigmaMin(A, x, y) {
    const R = A.map((row, i) => row.map((v, j) => v - (i === j ? x : 0))), I = A.map((row, i) => row.map((_, j) => (i === j ? -y : 0)));
    let c2 = 0; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) c2 += R[i][j] * R[i][j] + I[i][j] * I[i][j];
    let c1 = 0;
    for (const [r, s] of [[0, 1], [0, 2], [1, 2]]) for (const [p, q] of [[0, 1], [0, 2], [1, 2]]) {
      const re = R[r][p] * R[s][q] - I[r][p] * I[s][q] - (R[r][q] * R[s][p] - I[r][q] * I[s][p]);
      const im = R[r][p] * I[s][q] + I[r][p] * R[s][q] - (R[r][q] * I[s][p] + I[r][q] * R[s][p]);
      c1 += re * re + im * im;
    }
    // det of a complex 3x3 by cofactors along the first row
    const cm = (ar, ai, br, bi) => [ar * br - ai * bi, ar * bi + ai * br];
    const minor = (r, s, p, q) => { const a = cm(R[r][p], I[r][p], R[s][q], I[s][q]), b = cm(R[r][q], I[r][q], R[s][p], I[s][p]); return [a[0] - b[0], a[1] - b[1]]; };
    const m0 = minor(1, 2, 1, 2), m1 = minor(1, 2, 0, 2), m3 = minor(1, 2, 0, 1);
    const t0 = cm(R[0][0], I[0][0], ...m0), t1 = cm(R[0][1], I[0][1], ...m1), t2 = cm(R[0][2], I[0][2], ...m3);
    const dr = t0[0] - t1[0] + t2[0], di = t0[1] - t1[1] + t2[1], c0 = dr * dr + di * di;
    // largest root of l^3 - c2 l^2 + c1 l - c0 by the trigonometric formula, then the other two from sum and product
    const a = -c2, b = c1, p = b - a * a / 3, q = 2 * a * a * a / 27 - a * b / 3 - c0;
    let lmax;
    if (p > -1e-14 * (1 + a * a)) lmax = -a / 3;
    else lmax = 2 * Math.sqrt(-p / 3) * Math.cos(Math.acos(clamp((3 * q / (2 * p)) * Math.sqrt(-3 / p), -1, 1)) / 3) - a / 3;
    if (!(lmax > 0)) return 0;
    const s = c2 - lmax, P = c0 / lmax, big = (s + Math.sqrt(Math.max(0, s * s - 4 * P))) / 2;
    const small = big > 0 ? P / big : 0;
    return Math.sqrt(Math.max(0, small));
  }
  // boundary of the numerical range, n support directions
  function numRange(A, n = 120) {
    const Sy = symPart(A), K = skewPart(A), out = [];
    for (let k = 0; k < n; k++) {
      const th = TAU * k / n, c = Math.cos(th), s = Math.sin(th);
      const Re = Sy.map((row) => row.map((x) => c * x)), Im = K.map((row) => row.map((x) => -s * x));
      const E = [0, 1, 2, 3, 4, 5].map((i) => [0, 1, 2, 3, 4, 5].map((j) => (i < 3 ? (j < 3 ? Re[i][j] : -Im[i][j - 3]) : (j < 3 ? Im[i - 3][j] : Re[i - 3][j - 3]))));
      const x = jacobi(E).vecs[0], u = x.slice(0, 3), w = x.slice(3), Au = matVec(A, u), Aw = matVec(A, w), d = dot(u, u) + dot(w, w);
      out.push([(dot(u, Au) + dot(w, Aw)) / d, (dot(u, Aw) - dot(w, Au)) / d]);
    }
    return out;
  }
  const departure = (A) => { const At = transpose(A), X = matMul(A, At), Y = matMul(At, A); let s = 0; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) s += (X[i][j] - Y[i][j]) ** 2; return Math.sqrt(s); };

  // a subdivided icosahedron, cached by level
  const icoCache = {};
  function icosphere(level) {
    if (icoCache[level]) return icoCache[level];
    const t = (1 + Math.sqrt(5)) / 2;
    let V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(unit);
    let F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
    for (let l = 0; l < level; l++) {
      const mid = new Map(), NF = [];
      const m = (a, b) => { const key = a < b ? a + ',' + b : b + ',' + a; if (!mid.has(key)) { mid.set(key, V.length); V.push(unit(add(V[a], V[b]))); } return mid.get(key); };
      for (const [a, b, c] of F) { const ab = m(a, b), bc = m(b, c), ca = m(c, a); NF.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]); }
      F = NF;
    }
    return (icoCache[level] = { V, F });
  }
  // the quadric x^T S x = 1 inside the ball |x| <= Rb, as a triangle soup with exact normals S x / |S x|
  function quadricMesh(S, Rb, level = 4) {
    const { V, F } = icosphere(level), qmin = 1 / (Rb * Rb), Q = V.map((w) => dot(w, matVec(S, w)));
    const pos = [], nor = [];
    const vert = (w) => { const ww = unit(w), q = Math.max(qmin, dot(ww, matVec(S, ww))), p = scl(ww, 1 / Math.sqrt(q)), g = unit(matVec(S, p)); return { p, g }; };
    const emit = (ws) => {
      const vs = ws.map(vert);
      for (let k = 1; k + 1 < vs.length; k++) {
        let tri = [vs[0], vs[k], vs[k + 1]];
        const n = cross(sub(tri[1].p, tri[0].p), sub(tri[2].p, tri[0].p));
        if (dot(n, add(add(tri[0].g, tri[1].g), tri[2].g)) < 0) tri = [tri[0], tri[2], tri[1]];
        for (const t of tri) { pos.push(...t.p); nor.push(...t.g); }
      }
    };
    for (const f of F) {
      const qs = f.map((i) => Q[i]), inside = qs.map((q) => q >= qmin);
      if (inside.every(Boolean)) { emit(f.map((i) => V[i])); continue; }
      if (!inside.some(Boolean)) continue;
      // clip the triangle to q >= qmin, interpolating q linearly along each edge
      const poly = [];
      for (let k = 0; k < 3; k++) {
        const i = f[k], j = f[(k + 1) % 3], qi = Q[i], qj = Q[j];
        if (qi >= qmin) poly.push(V[i]);
        if ((qi >= qmin) !== (qj >= qmin)) { const s = (qmin - qi) / (qj - qi); poly.push(add(scl(V[i], 1 - s), scl(V[j], s))); }
      }
      if (poly.length >= 3) emit(poly);
    }
    return { pos: new Float32Array(pos), nrm: new Float32Array(nor) };
  }
  // marching squares: segments of {fn = level} on an nx by ny grid over [x0, x1] x [y0, y1]
  function contour(fn, x0, x1, y0, y1, nx, ny, level) {
    const G = [], segs = [];
    for (let j = 0; j <= ny; j++) { const row = []; for (let i = 0; i <= nx; i++) row.push(fn(x0 + (x1 - x0) * i / nx, y0 + (y1 - y0) * j / ny) - level); G.push(row); }
    const X = (i) => x0 + (x1 - x0) * i / nx, Y = (j) => y0 + (y1 - y0) * j / ny;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const a = G[j][i], b = G[j][i + 1], c = G[j + 1][i + 1], d = G[j + 1][i], pts = [];
      const e = (p, q, P, Qp) => { if ((p < 0) !== (q < 0)) { const s = p / (p - q); pts.push([P[0] + (Qp[0] - P[0]) * s, P[1] + (Qp[1] - P[1]) * s]); } };
      e(a, b, [X(i), Y(j)], [X(i + 1), Y(j)]); e(b, c, [X(i + 1), Y(j)], [X(i + 1), Y(j + 1)]); e(c, d, [X(i + 1), Y(j + 1)], [X(i), Y(j + 1)]); e(d, a, [X(i), Y(j + 1)], [X(i), Y(j)]);
      if (pts.length === 2) segs.push(pts); else if (pts.length === 4) segs.push([pts[0], pts[1]], [pts[2], pts[3]]);
    }
    return segs;
  }
  // join segments that share endpoints into polylines (fewer SVG elements)
  function joinSegs(segs, eps = 1e-9) {
    const key = (p) => Math.round(p[0] / 1e-6) + ',' + Math.round(p[1] / 1e-6), ends = new Map(), used = new Array(segs.length).fill(false), out = [];
    segs.forEach((s, i) => { for (const p of s) { const k = key(p); if (!ends.has(k)) ends.set(k, []); ends.get(k).push(i); } });
    const next = (p, skip) => (ends.get(key(p)) || []).find((i) => !used[i] && i !== skip);
    for (let i = 0; i < segs.length; i++) {
      if (used[i]) continue; used[i] = true; const line = [segs[i][0], segs[i][1]];
      for (let dir = 0; dir < 2; dir++) {
        for (;;) { const end = dir ? line[0] : line[line.length - 1], k = next(end, -1); if (k === undefined) break; used[k] = true; const s = segs[k], o = key(s[0]) === key(end) ? s[1] : s[0]; if (dir) line.unshift(o); else line.push(o); }
      }
      out.push(line);
    }
    return out;
  }

  /* 3. the 2x2 family [[lambda, c], [0, lambda + delta]] */
  const phi = (del, t) => (Math.abs(del) < 1e-12 ? t : Math.expm1(del * t) / del);
  const expm2 = (lam, del, c, t) => { const e = Math.exp(lam * t); return [[e, e * c * phi(del, t)], [0, e * Math.exp(del * t)]]; };
  const norm2x2 = (M) => { const F = M[0][0] ** 2 + M[0][1] ** 2 + M[1][0] ** 2 + M[1][1] ** 2, d = M[0][0] * M[1][1] - M[0][1] * M[1][0]; return Math.sqrt((F + Math.sqrt(Math.max(0, F * F - 4 * d * d))) / 2); };
  const flow2 = (lam, del, c, x, t) => { const E = expm2(lam, del, c, t); return [E[0][0] * x[0] + E[0][1] * x[1], E[1][0] * x[0] + E[1][1] * x[1]]; };
  // exact trajectory through x0, sampled in t, cut where it leaves the box |x|,|y| <= B
  // the time step grows with t, so slow decay along an eigenvector is followed all the way in without many points
  function trajectory(lam, del, c, x0, B, tmax = 80, dt = 0.02) {
    const fwd = [], bwd = [];
    for (const [arr, sg] of [[fwd, 1], [bwd, -1]]) {
      for (let t = 0; t <= tmax; t += dt + 0.015 * t) { const p = flow2(lam, del, c, x0, sg * t); arr.push(p); if (Math.abs(p[0]) > B || Math.abs(p[1]) > B || (Math.abs(p[0]) + Math.abs(p[1]) < 2e-3)) break; }
    }
    return [...bwd.reverse(), ...fwd.slice(1)];
  }
  // eigen data of the 2x2 family: eigenvectors, angle between them, condition number cot(theta/2)
  function jordanInfo(lam, del, c) {
    const v1 = [1, 0];
    if (Math.abs(del) < 1e-12) {
      if (Math.abs(c) < 1e-12) return { lam1: lam, lam2: lam, v1, v2: null, scalar: true, defective: false, angle: 90, cond: 1 };
      return { lam1: lam, lam2: lam, v1, v2: null, w: [0, 1 / c], defective: true, angle: 0, cond: Infinity };
    }
    const n = Math.hypot(c, del), v2 = [c / n, del / n], angle = Math.atan2(Math.abs(del), c) / DEG;
    return { lam1: lam, lam2: lam + del, v1, v2, defective: false, angle, cond: 1 / Math.tan(angle * DEG / 2) };
  }

  const M = { dot, cross, nrm, unit, matVec, matMul, transpose, det3, detM, gramSchmidt, orthErr, jacobi, symPart, skewPart, KSKEW, specMatrices, cubicRoots, charPoly, nullVector, eig3, sigmaMin, numRange, departure, icosphere, quadricMesh, contour, joinSegs, phi, expm2, norm2x2, flow2, trajectory, jordanInfo };
  (window.LabModels = window.LabModels || {})['linear-operators'] = M;

  /* ---------------- shared drawing helpers ---------------- */
  const sub2 = ['1', '2', '3'];
  // an orthographic view of 3D points, for the flat fallbacks
  const flatView = (az = -52, el = 24) => {
    const a = az * DEG, e = el * DEG, r = [-Math.sin(a), Math.cos(a), 0], u = [-Math.sin(e) * Math.cos(a), -Math.sin(e) * Math.sin(a), Math.cos(e)];
    return (p) => [dot(p, r), dot(p, u)];
  };

  /* ================= 1. Gram-Schmidt and A = QR (3D) ================= */
  const GS_KEYS = [['a1x', 'a1y', 'a1z'], ['a2x', 'a2y', 'a2z'], ['a3x', 'a3y', 'a3z']];
  const STEP_TEXT = [
    ['Start: the three columns of \\(A\\). Choose a step to run Gram-Schmidt.', '出発点：\\(A\\) の三つの列です。手順を選ぶとグラム・シュミットの直交化が進みます。'],
    ['Step 1: \\(q_1=a_1/|a_1|\\). Nothing has to be subtracted yet; the first vector is only rescaled.', '手順 1：\\(q_1=a_1/|a_1|\\) です。まだ何も引く必要はなく、最初のベクトルは長さをそろえるだけです。'],
    ['Step 2: subtract from \\(a_2\\) its projection \\(r_{12}q_1\\) onto \\(q_1\\) (orange). What is left is perpendicular to \\(q_1\\); scaled to length 1 it is \\(q_2\\).', '手順 2：\\(a_2\\) から \\(q_1\\) への射影 \\(r_{12}q_1\\)（オレンジ）を引きます。残りは \\(q_1\\) に垂直で、長さを 1 にしたものが \\(q_2\\) です。'],
    ['Step 3: subtract from \\(a_3\\) its projection \\(r_{13}q_1+r_{23}q_2\\) onto the grey plane spanned by \\(q_1,q_2\\). The orange drop line is the remainder, normal to the plane; it gives \\(q_3\\).', '手順 3：\\(a_3\\) から、\\(q_1,q_2\\) が張る灰色の平面への射影 \\(r_{13}q_1+r_{23}q_2\\) を引きます。オレンジの垂線が残りで、平面に垂直です。これから \\(q_3\\) が得られます。'],
  ];
  function drawR(host, gs, k, ja) {
    const f = L.fig(host, { x: [-0.75, 3.1], y: [-1.15, 3.55], equal: true, axes: false, grid: false, maxH: 400 });
    const R = gs.R, mx = Math.max(1e-9, ...R.flat().map(Math.abs));
    for (let j = 0; j < 3; j++) f.text(j + 0.5, 3.22, tx`\(a_${sub2[j]}\)`, { c: 'c1' });
    for (let i = 0; i < 3; i++) f.text(-0.32, 2 - i + 0.5, tx`\(q_${sub2[i]}\)`, { c: 'c3' });
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      const x = j, y = 2 - i, shown = j < k && i <= j;
      f.rect(x + 0.04, y + 0.04, 0.92, 0.92, { c: 'muted', w: 1, fill: i > j ? 'plate' : i === j ? 'c3' : 'c2', fo: shown ? 0.12 + 0.5 * Math.abs(R[i][j]) / mx : 0.04, op: 0.5 });
      f.text(x + 0.5, y + 0.5, i > j ? '0' : shown ? tx`\(${fmt(R[i][j], 2)}\)` : '?', { c: i > j || !shown ? 'muted' : 'ink' });
    }
    const prod = R[0][0] * R[1][1] * R[2][2];
    f.text(1.5, -0.42, k >= 3 ? tx`\(r_{11}r_{22}r_{33}=${fmt(prod, 3)}=|\det A|\)` : (ja ? '対角成分の積が体積になります' : 'the diagonal multiplies to the volume'), { c: k >= 3 ? 'ink' : 'muted', small: k < 3 });
  }
  D['linop-gram-schmidt'] = {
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
      const cols = GS_KEYS.map((ks) => ks.map((key) => v[key])), k = clamp(Math.round(v.step), 0, 3), gs = gramSchmidt(cols);
      const detA = det3(...cols);
      st.cur = { cols, k, gs };
      L.setText(st.cap1, T(tx`The columns \(a_1,a_2,a_3\) of \(A\) (blue) and the orthonormal vectors \(q_1,q_2,q_3\) (teal) that Gram-Schmidt makes from them. Drag the blue end points; drag elsewhere to turn the view.`, tx`\(A\) の列 \(a_1,a_2,a_3\)（青）と、グラム・シュミットの直交化でそこから作られる正規直交ベクトル \(q_1,q_2,q_3\)（青緑）です。青い先端をドラッグしてください。ほかの場所をドラッグすると視点が回ります。`) + ' ' + T(...STEP_TEXT[k]));
      L.setText(st.cap2, T(tx`The record of the process is the upper triangular matrix \(R\) in \(A=QR\): column \(j\) holds the projection coefficients \(r_{ij}=q_i\cdot a_j\) that were subtracted (orange) and the length \(r_{jj}\) of what was left (teal). Below the diagonal \(R\) is zero because \(a_j\) only involves \(q_1,\dots,q_j\).`, tx`この過程の記録が \(A=QR\) の上三角行列 \(R\) です。第 \(j\) 列には、引いた射影の係数 \(r_{ij}=q_i\cdot a_j\)（オレンジ）と、残った部分の長さ \(r_{jj}\)（青緑）が入ります。\(a_j\) は \(q_1,\dots,q_j\) だけで表せるので、\(R\) の対角より下は 0 です。`));
      st.g2.replaceChildren();
      drawR(st.g2, gs, k, ctx.ja);
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c1', label: T(tx`columns \(a_j\) of \(A\)`, tx`\(A\) の列 \(a_j\)`) }, { c: 'c2', label: T(tx`projections \(r_{ij}q_i\) that are subtracted`, tx`引かれる射影 \(r_{ij}q_i\)`) }, { c: 'c3', label: T(tx`orthonormal \(q_j\), the columns of \(Q\)`, tx`正規直交な \(q_j\)（\(Q\) の列）`) }, { c: 'muted', kind: 'fill', label: T(tx`the plane spanned by \(q_1,q_2\)`, tx`\(q_1,q_2\) が張る平面`) }]);
      const R = gs.R, dep = gs.rank < 3;
      const minR = Math.min(R[0][0], R[1][1], R[2][2]) / Math.max(1e-9, nrm(cols[0]), nrm(cols[1]), nrm(cols[2]));
      ctx.readout([
        { k: T(tx`\(r_{11},r_{22},r_{33}\)`, tx`\(r_{11},r_{22},r_{33}\)`), v: tx`\(${fmt(R[0][0], 3)},\ ${fmt(R[1][1], 3)},\ ${fmt(R[2][2], 3)}\)`, tone: 'key' },
        { k: T(tx`\(r_{12},r_{13},r_{23}\)`, tx`\(r_{12},r_{13},r_{23}\)`), v: tx`\(${fmt(R[0][1], 3)},\ ${fmt(R[0][2], 3)},\ ${fmt(R[1][2], 3)}\)` },
        { k: T(tx`\(\det A\)`, tx`\(\det A\)`), v: tx`\(${fmt(detA, 3)}\)`, tone: dep ? 'warn' : undefined },
        { k: T(tx`\(\max_{i,j}|q_i\cdot q_j-\delta_{ij}|\)`, tx`\(\max_{i,j}|q_i\cdot q_j-\delta_{ij}|\)`), v: tx`\(${orthErr(gs.Q) < 1e-13 ? '<10^{-13}' : orthErr(gs.Q).toExponential(1).replace('e', '\\times10^{') + '}'}\)`, tone: 'good' },
      ], dep ? T(tx`The columns are dependent: at step ${gs.Q.findIndex((q) => !q) + 1} nothing is left after the projection is subtracted, so there is no new direction, \(\det A=0\), and \(A\) has rank ${gs.rank}.`, tx`列が一次従属です。手順 ${gs.Q.findIndex((q) => !q) + 1} で射影を引くと何も残らないので新しい方向はなく、\(\det A=0\) で、\(A\) の階数は ${gs.rank} です。`)
        : minR < 0.08 ? T(tx`Nearly dependent: \(r_{jj}\) is small compared with the columns, so \(q_j\) is the direction of a short difference of long vectors, and rounding errors in it are amplified. Modified Gram-Schmidt or Householder reflections are used in practice for this reason.`, tx`ほぼ一次従属です。\(r_{jj}\) が列の長さに比べて小さいので、\(q_j\) は長いベクトルどうしの短い差の向きになり、丸め誤差が拡大されます。実用では修正グラム・シュミット法やハウスホルダー鏡映が使われるのはこのためです。`)
          : T(tx`The volume of the box on \(a_1,a_2,a_3\) is \(|\det A|=r_{11}r_{22}r_{33}=${fmt(Math.abs(R[0][0] * R[1][1] * R[2][2]), 3)}\): base area \(r_{11}r_{22}\) times height \(r_{33}\), the length of the part of \(a_3\) normal to the base.`, tx`\(a_1,a_2,a_3\) が張る平行六面体の体積は \(|\det A|=r_{11}r_{22}r_{33}=${fmt(Math.abs(R[0][0] * R[1][1] * R[2][2]), 3)}\) です。底面積 \(r_{11}r_{22}\) に、底面に垂直な \(a_3\) の成分の長さである高さ \(r_{33}\) を掛けたものです。`));

      const drawFlat = () => {
        st.v3.replaceChildren();
        const P = flatView(), ff = L.fig(st.v3, { x: [-3.6, 4.6], y: [-3.4, 4.4], equal: true, axes: false, grid: false, maxH: 460 });
        for (const e of [[3, 0, 0], [0, 3, 0], [0, 0, 3]]) ff.seg(P([0, 0, 0]), P(e), { c: 'muted', w: 1, op: 0.7 });
        if (k >= 3 && gs.Q[0] && gs.Q[1]) { const ring = L.sample(0, TAU, 72, (w) => P(add(scl(gs.Q[0], 2.7 * Math.cos(w)), scl(gs.Q[1], 2.7 * Math.sin(w))))); ff.poly(ring, { c: 'muted', fill: 'muted', fo: 0.12, w: 0.8 }); }
        cols.forEach((a, j) => { ff.arrow(P([0, 0, 0]), P(a), { c: 'c1', w: 2.6 }); ff.text(...P(a), tx`\(a_${sub2[j]}\)`, { c: 'c1', dx: 10, dy: -6 }); });
        for (let j = 1; j < 3; j++) if (k > j && gs.Q[j]) { ff.arrow(P([0, 0, 0]), P(gs.P[j]), { c: 'c2', w: 2 }); ff.seg(P(gs.P[j]), P(cols[j]), { c: 'c2', w: 1.6, dash: true }); }
        for (let j = 0; j < 3; j++) if (k > j && gs.Q[j]) { ff.arrow(P([0, 0, 0]), P(gs.Q[j]), { c: 'c3', w: 3.2 }); ff.text(...P(gs.Q[j]), tx`\(q_${sub2[j]}\)`, { c: 'c3', dx: 8, dy: 14 }); }
        L.setText(st.cap1, T(tx`A fixed orthographic view of \(a_1,a_2,a_3\) (blue), the projections that are subtracted (orange) and \(q_1,q_2,q_3\) (teal). Use the sliders to move the vectors.`, tx`\(a_1,a_2,a_3\)（青）、引かれる射影（オレンジ）、\(q_1,q_2,q_3\)（青緑）を、固定した正射影の視点から見た図です。スライダーでベクトルを動かしてください。`) + ' ' + T(...STEP_TEXT[k]));
      };

      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.9, maxH: 560, camera: [6.9, -8.0, 5.4], target: [0.3, 0.3, 0.5], fov: 34,
        label: T('3D Gram-Schmidt process. Drag the blue end points to move the columns; drag elsewhere to rotate.', '3D のグラム・シュミットの直交化。青い先端をドラッグすると列が動き、それ以外の場所をドラッグすると回転します。'),
        init(S) {
          st.flat = false; st.S = S;
          S.axes({ len: 3.3, r: 0.01 });
          st.disc = S.disc([0, 0, 0], [0, 0, 1], 2.7, { c: 'muted', opacity: 0.17, rough: 0.6, coat: 0, side: S.THREE.DoubleSide });
          st.disc.castShadow = false;
          st.aArr = [0, 1, 2].map(() => S.arrow([0, 0, 0], [1, 0, 0], { c: 'c1', r: 0.04 }));
          st.pArr = [0, 1, 2].map(() => S.arrow([0, 0, 0], [1, 0, 0], { c: 'c2', r: 0.03 }));
          st.qArr = [0, 1, 2].map(() => S.arrow([0, 0, 0], [1, 0, 0], { c: 'c3', r: 0.055, glow: 0.12 }));
          st.drop = S.lines([], { c: 'c2', opacity: 1, w: 2.6 });
          st.path = S.lines([], { c: 'c2', opacity: 0.55, w: 1.6 });
          st.aLab = [0, 1, 2].map((j) => S.label(tx`\(a_${sub2[j]}\)`, [0, 0, 0], { math: true, c: 'c1' }));
          st.qLab = [0, 1, 2].map((j) => S.label(tx`\(q_${sub2[j]}\)`, [0, 0, 0], { math: true, c: 'c3', dy: 14 }));
          st.hdl = [0, 1, 2].map((j) => S.handle(st.cur.cols[j], { c: 'c1', r: 0.12, facing: true, onDrag: (q) => {
            const p = [q.x, q.y, q.z].map((x) => clamp(Math.round(x * 10) / 10, -3, 3));
            ctx.set(GS_KEYS[j][0], p[0], true); ctx.set(GS_KEYS[j][1], p[1], true); ctx.set(GS_KEYS[j][2], p[2]);
            return p;
          } }));
          st.hdl.forEach((h) => { h.castShadow = false; });
          S.fitStage();
        },
        update(S) {
          const c = st.cur, g = c.gs, kk = c.k;
          c.cols.forEach((a, j) => { st.aArr[j].set([0, 0, 0], a); st.aLab[j].set(scl(a, 1.06)); st.hdl[j].at(a); });
          for (let j = 0; j < 3; j++) {
            const on = kk > j && !!g.Q[j];
            st.qArr[j].visible = on; if (on) st.qArr[j].set([0, 0, 0], g.Q[j]);
            st.qLab[j].show(on); if (on) st.qLab[j].set(scl(g.Q[j], 1.12));
            const pOn = on && j > 0 && nrm(g.P[j]) > 1e-6;
            st.pArr[j].visible = pOn; if (pOn) st.pArr[j].set([0, 0, 0], g.P[j]);
          }
          const drop = [], path = [];
          for (let j = 1; j < 3; j++) if (kk > j && g.Q[j]) {
            drop.push([g.P[j], c.cols[j]]);
            // a small right-angle mark at the foot of the drop line
            const u = unit(g.U[j]), w = nrm(g.P[j]) > 1e-6 ? scl(unit(g.P[j]), -0.22) : null;
            if (w) { const a = add(g.P[j], w), b = add(a, scl(u, 0.22)), cc = add(g.P[j], scl(u, 0.22)); drop.push([a, b], [b, cc]); }
          }
          if (kk >= 3 && g.Q[0] && g.Q[1]) { const m = scl(g.Q[0], g.R[0][2]); path.push([[0, 0, 0], m], [m, g.P[2]]); }
          st.drop.update(drop); st.path.update(path);
          const planeOn = kk >= 3 && g.Q[0] && g.Q[1];
          st.disc.visible = !!planeOn;
          if (planeOn) { const n = cross(g.Q[0], g.Q[1]); st.disc.lookAt(n[0], n[1], n[2]); }
          S.invalidate();
        },
        fallback() { st.flat = true; drawFlat(); },
      });
      if (st.flat) drawFlat();
    },
  };

  /* ================= 2. the spectral theorem, and what fails without it (3D) ================= */
  const RQ = 3, RH = 1.75, EPS_LEVELS = [-1, -0.5, 0];
  const quadricName = (mu) => {
    const z = (x) => Math.abs(x) < 1e-9, pos = mu.filter((x) => x > 1e-9).length, neg = mu.filter((x) => x < -1e-9).length, zer = mu.filter(z).length;
    if (!pos) return null;
    if (zer === 0) return pos === 3 ? ['an ellipsoid', '楕円面'] : pos === 2 ? ['a hyperboloid of one sheet', '一葉双曲面'] : ['a hyperboloid of two sheets', '二葉双曲面'];
    if (zer === 1) return pos === 2 ? ['an elliptic cylinder', '楕円柱面'] : ['a hyperbolic cylinder', '双曲柱面'];
    return neg ? ['a hyperbolic cylinder', '双曲柱面'] : ['two parallel planes', '平行な 2 平面'];
  };
  const eigTeX = (e) => (Math.abs(e.im) < 1e-9 ? fmt(e.re, 3) : `${fmt(e.re, 3)}${e.im < 0 ? '-' : '+'}${fmt(Math.abs(e.im), 3)}i`);
  D['linop-spectral'] = {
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
      if (!st.x) st.x = unit([0.55, -0.7, 0.45]);
      const { S, A } = specMatrices(v), g = v.g, js = jacobi(S), mu = js.vals, ev = eig3(A), normal = g === 0;
      const At = transpose(A), n2 = Math.sqrt(Math.max(1e-18, jacobi(matMul(At, A)).vals[0]));
      const realV = ev.filter((e) => e.vec);
      let maxDot = 0; for (let i = 0; i < realV.length; i++) for (let j = i + 1; j < realV.length; j++) maxDot = Math.max(maxDot, Math.abs(dot(realV[i].vec, realV[j].vec)));
      if (normal) maxDot = Math.max(Math.abs(dot(js.vecs[0], js.vecs[1])), Math.abs(dot(js.vecs[0], js.vecs[2])), Math.abs(dot(js.vecs[1], js.vecs[2])));
      const W = numRange(A, 120), dep = departure(A), qn = quadricName(mu) || ['', ''];
      st.cur = { S, A, mu, js, ev, normal, n2, key: S.flat().join(',') };
      L.setText(st.cap1, (qn[0] ? T(tx`The quadric \(x^{\mathsf T}Ax=1\), here ${qn[0]}, cut off at radius ${RQ}.`, tx`2 次曲面 \(x^{\mathsf T}Ax=1\) で、いまは${qn[1]}です。半径 ${RQ} で切ってあります。`) : T(tx`The quadric \(x^{\mathsf T}Ax=1\) has no real points here: no eigenvalue of \(S\) is positive, so \(x^{\mathsf T}Sx\le0\) everywhere.`, tx`いまは 2 次曲面 \(x^{\mathsf T}Ax=1\) に実点がありません。\(S\) の固有値に正のものがないので、至るところ \(x^{\mathsf T}Sx\le0\) です。`)) + ' ' + T(tx`Its principal axes, the lines with dots where they meet the surface, are the eigenvectors of the symmetric part \(S=\tfrac12(A+A^{\mathsf T})\), and they are always perpendicular. Violet lines are the real eigenvectors of \(A\) itself. Drag the gold point on the sphere: the gold arrow is \(x\), the orange one points along \(Ax\).`, tx`主軸（曲面と交わる点に丸をつけた線）は対称部分 \(S=\tfrac12(A+A^{\mathsf T})\) の固有ベクトルで、いつも直交しています。紫の線は \(A\) 自身の実固有ベクトルです。球面上の金色の点をドラッグしてください。金色の矢印が \(x\)、オレンジの矢印が \(Ax\) の向きです。`));
      L.setText(st.cap2, T(tx`The complex plane. Violet dots: eigenvalues of \(A\); short vertical ticks: eigenvalues of \(S\). The teal region is the numerical range \(W(A)=\{x^*Ax:\ |x|=1\}\); blue curves bound the pseudospectra \(\{z:\ \sigma_{\min}(A-zI)<\varepsilon\}\) for \(\varepsilon=0.1,\ 0.32,\ 1\), and the shading darkens as \(\sigma_{\min}\) falls.`, tx`複素平面です。紫の点は \(A\) の固有値、短い縦の目盛りは \(S\) の固有値です。青緑の領域は数域 \(W(A)=\{x^*Ax:\ |x|=1\}\)、青い曲線は \(\varepsilon=0.1,\ 0.32,\ 1\) に対する擬スペクトル \(\{z:\ \sigma_{\min}(A-zI)<\varepsilon\}\) の境界で、\(\sigma_{\min}\) が小さいほど濃く塗っています。`));

      // the complex plane
      const res = ev.map((e) => e.re).concat(mu), ims = ev.map((e) => Math.abs(e.im)).concat(W.map((p) => Math.abs(p[1])));
      const x0 = Math.min(...res, ...W.map((p) => p[0])) - 1.25, x1 = Math.max(...res, ...W.map((p) => p[0])) + 1.25;
      const hy = Math.max(Math.max(...ims) + 1.0, (x1 - x0) * 0.34);
      st.g2.replaceChildren();
      const f = L.fig(st.g2, { x: [x0, x1], y: [-hy, hy], equal: true, maxH: 440, xlabel: tx`\(\operatorname{Re}z\)`, ylabel: tx`\(\operatorname{Im}z\)` });
      f.raster((x, y) => clamp(1 - (Math.log10(Math.max(1e-6, sigmaMin(A, x, y))) + 2.2) / 2.6, 0, 1) * 0.8, { cmap: 'seq', res: 4 });
      const nx = 110, ny = Math.max(30, Math.round(nx * 2 * hy / (x1 - x0)));
      for (const lev of EPS_LEVELS) for (const ln of joinSegs(contour((x, y) => Math.log10(Math.max(1e-12, sigmaMin(A, x, y))), x0, x1, -hy, hy, nx, ny, lev))) f.line(ln, { c: 'c1', w: lev === -1 ? 1.9 : 1.3, op: lev === -1 ? 1 : 0.75 });
      const wspan = Math.max(...W.map((p) => Math.abs(p[1])));
      if (wspan > 1e-6) f.poly(W, { c: 'c3', fill: 'c3', fo: 0.2, w: 2 });
      else f.seg([mu[2], 0], [mu[0], 0], { c: 'c3', w: 5, op: 0.7 });
      for (const m of mu) f.seg([m, -hy * 0.06], [m, hy * 0.06], { c: 'ink', w: 2.2 });
      for (const e of ev) f.dot(e.re, e.im, { c: 'c4', r: 5.5, layer: 'main' });
      st.f2 = f;
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c1', kind: 'fill', label: T(tx`quadric \(x^{\mathsf T}Ax=1\)`, tx`2 次曲面 \(x^{\mathsf T}Ax=1\)`) }, { c: 'ink', label: T(tx`axes and eigenvalues of \(S\)`, tx`\(S\) の主軸と固有値`) }, { c: 'c2', label: T(tx`direction of \(Ax\)`, tx`\(Ax\) の向き`) }, { c: 'c4', label: T(tx`eigenvectors and eigenvalues of \(A\)`, tx`\(A\) の固有ベクトルと固有値`) }, { c: 'c3', kind: 'fill', label: T(tx`numerical range \(W(A)\)`, tx`数域 \(W(A)\)`) }, { c: 'hl', kind: 'dot', label: T(tx`Rayleigh quotient \(x^{\mathsf T}Ax\)`, tx`レイリー商 \(x^{\mathsf T}Ax\)`) }]);

      const rayleigh = () => {
        const x = st.x, Ax = matVec(A, x), rq = dot(x, Ax), ang = Math.acos(clamp(dot(x, Ax) / Math.max(1e-12, nrm(Ax)), -1, 1)) / DEG;
        st.f2.clear('over'); st.f2.dot(rq, 0, { c: 'hl', r: 6, layer: 'over' });
        if (st.S3 && !st.flat) { st.xArr.set([0, 0, 0], scl(x, RH)); st.axArr.set([0, 0, 0], scl(Ax, RH / n2)); st.hdl.at(scl(x, RH)); }
        ctx.readout([
          { k: T(tx`eigenvalues of \(A\)`, tx`\(A\) の固有値`), v: tx`\(${ev.map(eigTeX).join(',\ ')}\)`, tone: 'key' },
          { k: T(tx`eigenvalues of \(S\)`, tx`\(S\) の固有値`), v: tx`\(${mu.map((m) => fmt(m, 3)).join(',\ ')}\)` },
          { k: T(tx`\(\max|v_i\cdot v_j|\), unit eigenvectors`, tx`\(\max|v_i\cdot v_j|\)（単位固有ベクトル）`), v: realV.length < 2 && !normal ? T('one real eigenvector', '実固有ベクトルは 1 本') : tx`\(${maxDot < 5e-10 ? '0' : fmt(maxDot, 3)}\)`, tone: normal ? 'good' : 'warn' },
          { k: T(tx`\(\|AA^{\mathsf T}-A^{\mathsf T}A\|_F\)`, tx`\(\|AA^{\mathsf T}-A^{\mathsf T}A\|_F\)`), v: tx`\(${fmt(dep, 3)}\)` },
          { k: T(tx`\(x^{\mathsf T}Ax\), angle of \(Ax\) to \(x\)`, tx`\(x^{\mathsf T}Ax\)、\(Ax\) と \(x\) の角`), v: tx`\(${fmt(rq, 3)},\ ${fmt(ang, 1)}^\circ\)` },
        ], normal ? T(tx`\(A\) is symmetric, so the spectral theorem applies: \(A=Q\Lambda Q^{\mathsf T}\) with \(Q\) orthogonal. The eigenvalues are real, the eigenvectors are the perpendicular axes of the quadric, \(W(A)\) is the segment \([\lambda_{\min},\lambda_{\max}]\), and each pseudospectrum is a union of discs of radius \(\varepsilon\). The Rayleigh quotient is stationary exactly at the axes.`, tx`\(A\) は対称なのでスペクトル定理が使えます。\(Q\) を直交行列として \(A=Q\Lambda Q^{\mathsf T}\) です。固有値は実数で、固有ベクトルは 2 次曲面の直交する軸になり、\(W(A)\) は線分 \([\lambda_{\min},\lambda_{\max}]\) で、擬スペクトルは半径 \(\varepsilon\) の円板の和集合です。レイリー商は軸の上でちょうど停留します。`)
          : T(tx`\(A=S+gK\) is not normal: \(AA^{\mathsf T}\ne A^{\mathsf T}A\). The quadric has not changed, since \(x^{\mathsf T}Kx=0\) for every real \(x\), but the eigenvectors of \(A\) have left its axes and are no longer perpendicular. \(W(A)\) has grown off the real axis beyond the eigenvalues, and the pseudospectra are larger than discs: a perturbation of size \(\varepsilon\) can move an eigenvalue further than \(\varepsilon\).`, tx`\(A=S+gK\) は正規ではありません。\(AA^{\mathsf T}\ne A^{\mathsf T}A\) です。実ベクトル \(x\) ではいつも \(x^{\mathsf T}Kx=0\) なので 2 次曲面は変わりませんが、\(A\) の固有ベクトルは軸から離れ、もう直交していません。\(W(A)\) は固有値を越えて実軸の外へ広がり、擬スペクトルは円板より大きくなります。大きさ \(\varepsilon\) の摂動で、固有値が \(\varepsilon\) より遠くへ動きうるということです。`));
      };

      const drawFlat = () => {
        st.v3.replaceChildren();
        const ff = L.fig(st.v3, { x: [-RQ, RQ], y: [-RQ, RQ], equal: true, maxH: 460, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
        for (const ln of joinSegs(contour((x, y) => S[0][0] * x * x + 2 * S[0][1] * x * y + S[1][1] * y * y, -RQ, RQ, -RQ, RQ, 120, 120, 1))) ff.line(ln, { c: 'c1', w: 2.6 });
        const j2 = jacobi([[S[0][0], S[0][1]], [S[0][1], S[1][1]]]);
        j2.vecs.forEach((w, i) => { const a = j2.vals[i] > 1 / (RQ * RQ) ? 1 / Math.sqrt(j2.vals[i]) : RQ; ff.seg([-a * w[0], -a * w[1]], [a * w[0], a * w[1]], { c: 'ink', w: 2.2 }); });
        L.setText(st.cap1, T(tx`The section of \(x^{\mathsf T}Ax=1\) by the plane \(z=0\), the conic of the upper left \(2\times2\) block of \(S\), and its perpendicular axes.`, tx`\(x^{\mathsf T}Ax=1\) を平面 \(z=0\) で切った切り口で、\(S\) の左上の \(2\times2\) ブロックの 2 次曲線です。直線は直交する主軸です。`));
      };

      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.95, maxH: 560, camera: [7.4, -8.6, 5.6], target: [0, 0, 0], fov: 34,
        label: T('3D quadric of a symmetric matrix with its principal axes. Drag to rotate; drag the gold point to move the test vector.', '対称行列の 3D の 2 次曲面とその主軸。ドラッグで回転、金色の点をドラッグすると試すベクトルが動きます。'),
        init(S3) {
          st.flat = false; st.S3 = S3; st.meshKey = null; clearTimeout(st.fine);
          const THREE = S3.THREE, geo = new THREE.BufferGeometry();
          // translucent, so the axes, the eigenvectors and the test vector inside stay visible
          st.front = new THREE.Mesh(geo, S3.mat('c1', { side: THREE.FrontSide, rough: 0.4, coat: 0.5, coatRough: 0.2, opacity: 0.5 }));
          st.back = new THREE.Mesh(geo, S3.mat('c3', { side: THREE.BackSide, rough: 0.4, coat: 0.5, coatRough: 0.2, opacity: 0.42 }));
          st.front.material.depthWrite = st.back.material.depthWrite = false; st.front.renderOrder = 2; st.back.renderOrder = 1;
          st.front.castShadow = st.back.castShadow = false; st.front.frustumCulled = st.back.frustumCulled = false;
          S3.add(st.front); S3.add(st.back);
          S3.axes({ len: RQ + 0.3, r: 0.01 });
          st.axT = [0, 1, 2].map(() => S3.tube([[0, 0, 0], [0, 0, 1]], { r: 0.035, c: 'ink' }));
          st.evT = [0, 1, 2].map(() => S3.tube([[0, 0, 0], [0, 0, 1]], { r: 0.024, c: 'c4' }));
          st.tips = S3.points([[0, 0, 0]], { c: 'ink', r: 0.075, max: 6 });
          st.axLab = [0, 1, 2].map((i) => S3.label(tx`\(q_${sub2[i]}\)`, [0, 0, 0], { math: true, c: 'ink' }));
          st.xArr = S3.arrow([0, 0, 0], [0, 0, 1], { c: 'hl', r: 0.04, glow: 0.2 });
          st.axArr = S3.arrow([0, 0, 0], [0, 0, 1], { c: 'c2', r: 0.032 });
          st.hdl = S3.handle(scl(st.x, RH), { c: 'hl', r: 0.11, sphere: [[0, 0, 0], RH], onDrag: (q) => { st.x = unit([q.x, q.y, q.z]); rayleigh(); return scl(st.x, RH); } });
          st.hdl.castShadow = false;
        },
        update(S3) {
          const c = st.cur, THREE = S3.THREE;
          const build = (lev) => {
            const m = quadricMesh(c.S, RQ, lev), gg = new THREE.BufferGeometry();
            gg.setAttribute('position', new THREE.BufferAttribute(m.pos, 3)); gg.setAttribute('normal', new THREE.BufferAttribute(m.nrm, 3));
            gg.computeBoundingBox(); gg.computeBoundingSphere();
            st.front.geometry.dispose(); st.front.geometry = gg; st.back.geometry = gg; st.front.visible = st.back.visible = m.pos.length > 0; S3.invalidate();
          };
          if (st.meshKey !== c.key) {
            const first = st.meshKey === null; st.meshKey = c.key; clearTimeout(st.fine);
            build(first ? 5 : 4);
            if (first) S3.fitStage(); else st.fine = setTimeout(() => { if (st.S3 === S3 && st.meshKey === c.key) build(5); }, 170);
          }
          const tips = [];
          c.js.vecs.forEach((w, i) => {
            const m = c.mu[i], hit = m > 1 / (RQ * RQ), a = hit ? 1 / Math.sqrt(m) : RQ * 0.98;
            st.axT[i].update([scl(w, -a), scl(w, a)]);
            if (hit) tips.push(scl(w, a), scl(w, -a));
            st.axLab[i].set(scl(w, a + 0.22));
          });
          st.tips.update(tips.length ? tips : [[0, 0, -40]]); st.tips.visible = tips.length > 0;
          c.ev.forEach((e, i) => { const on = !c.normal && !!e.vec; st.evT[i].visible = on; if (on) st.evT[i].update([scl(e.vec, -2.9), scl(e.vec, 2.9)]); });
          rayleigh();
          S3.invalidate();
        },
        fallback() { st.flat = true; drawFlat(); },
      });
      if (st.flat) drawFlat();
      rayleigh();
    },
  };

  /* ================= 3. Jordan blocks and the matrix exponential ================= */
  const BOX = 3, TMAX = 8;
  const SEEDS = L.seq(12, (i) => { const a = TAU * (i + 0.5) / 12; return [2.85 * Math.cos(a), 2.85 * Math.sin(a)]; });
  // cut a polyline where it leaves y in [lo, hi]
  const clipY = (pts, lo, hi) => { const out = []; for (const p of pts) { if (p[1] > hi || p[1] < lo || !Number.isFinite(p[1])) break; out.push(p); } return out; };
  D['linop-jordan'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const lam = v.lam, del = Math.abs(v.del) < 1e-9 ? 0 : v.del, c = v.c, tt = v.tt, info = jordanInfo(lam, del, c);
      if (!st.x0) st.x0 = [-1.6, 2.2];
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1), g1 = L.h('div', '', c1), ah = L.h('div', '', c1);
      const cap2 = L.h('p', 'lab-cap', c2), g2 = L.h('div', '', c2), leg = L.h('div', '', ctx.host);
      L.setText(cap1, T(tx`Solutions of \(x'=Ax\), drawn exactly as \(x(t)=e^{tA}x(0)\). Orange lines are eigenvector directions; as \(\delta\to0\) the second one swings onto the first. Drag the gold starting point; the small dot is \(x(t)\) at the time marked on the graph of \(e^{tA}\).`, tx`\(x'=Ax\) の解で、\(x(t)=e^{tA}x(0)\) として厳密に描いています。オレンジの直線は固有ベクトルの方向で、\(\delta\to0\) のとき 2 本目が 1 本目に重なっていきます。金色の出発点をドラッグしてください。小さな点は、\(e^{tA}\) のグラフで示した時刻での \(x(t)\) です。`));
      L.setText(cap2, T(tx`The corner entry of \(e^{tA}\) is \(c\,(e^{(\lambda+\delta)t}-e^{\lambda t})/\delta\), a divided difference of \(e^{\mu t}\). At \(\delta=0\) it becomes the derivative \(c\,t\,e^{\lambda t}\) (dashed): the factor \(t\) that a Jordan block adds. Drag the gold point to move the time.`, tx`\(e^{tA}\) の右上の成分は \(c\,(e^{(\lambda+\delta)t}-e^{\lambda t})/\delta\) で、\(e^{\mu t}\) の差分商です。\(\delta=0\) では微分 \(c\,t\,e^{\lambda t}\)（破線）になります。これがジョルダン細胞のつけ加える因子 \(t\) です。金色の点をドラッグすると時刻が動きます。`));

      // phase plane
      const f = L.fig(g1, { x: [-BOX, BOX], y: [-BOX, BOX], equal: true, maxH: 460, xlabel: tx`\(x_1\)`, ylabel: tx`\(x_2\)` });
      for (const s of SEEDS) f.line(trajectory(lam, del, c, s, BOX + 0.3), { c: 'c1', w: 1.3, op: 0.55 });
      const eline = (w, o) => f.seg([-BOX * 1.5 * w[0], -BOX * 1.5 * w[1]], [BOX * 1.5 * w[0], BOX * 1.5 * w[1]], o);
      if (info.scalar) f.text(0, BOX * 0.82, T('every vector is an eigenvector', 'すべてのベクトルが固有ベクトル'), { c: 'c2', small: true, layer: 'main' });
      else {
        eline(info.v1, { c: 'c2', w: 2.4 });
        if (info.v2) eline(info.v2, { c: 'c2', w: 2.4, dash: '7 5' });
        if (info.defective) {
          // w = (0, 1/c) drawn at a length that fits; the image (A - lambda I) w = v_1 scales with it
          const w = info.w, s = Math.min(2.6, Math.hypot(...w)) / Math.hypot(...w), wd = [w[0] * s, w[1] * s];
          f.arrow([0, 0], wd, { c: 'c4', w: 3 });
          f.text(wd[0], wd[1], tx`\(w\)`, { c: 'c4', anchor: 'end', dx: -9, dy: 4, layer: 'main' });
          f.arrow(wd, [wd[0] + s, wd[1]], { c: 'c4', w: 1.8, dash: '4 3' });
          f.text(wd[0] + s / 2, wd[1], tx`\((A-\lambda I)w=v_1\)`, { c: 'c4', anchor: 'start', dx: 4, dy: -14, small: true, layer: 'main' });
        }
      }
      const tr = trajectory(lam, del, c, st.x0, BOX + 0.3);
      f.line(tr, { c: 'hl', w: 3 });
      const xt = flow2(lam, del, c, st.x0, tt);
      if (Math.abs(xt[0]) <= BOX && Math.abs(xt[1]) <= BOX) f.dot(xt[0], xt[1], { c: 'ink', r: 5, layer: 'main' });
      f.handle(st.x0[0], st.x0[1], { c: 'hl', label: T('starting point', '出発点'), bounds: [-BOX, BOX, -BOX, BOX], onDrag: (x, y) => { st.x0 = [x, y]; ctx.redraw(); } });

      // the corner entry against t
      const e12 = (t) => c * Math.exp(lam * t) * phi(del, t), lim = (t) => c * t * Math.exp(lam * t), nrmE = (t) => norm2x2(expm2(lam, del, c, t));
      const samp = (fn) => L.sample(0, TMAX, 240, (t) => [t, fn(t)]);
      const curves = [samp(e12), samp(lim), samp(nrmE), samp((t) => Math.exp(lam * t)), samp((t) => Math.exp((lam + del) * t))];
      const peak = Math.max(...curves.slice(0, 3).flat().map((p) => p[1]).filter(Number.isFinite));
      const ymax = clamp(1.12 * peak, 1.3, 7);
      const fg = L.fig(g2, { x: [0, TMAX * 1.03], y: [0, ymax], aspect: 0.86, maxH: 460, xlabel: tx`\(t\)`, ylabel: T('size', '大きさ') });
      fg.line(clipY(curves[3], -1, ymax), { c: 'muted', w: 1.3, dash: '2 3' });
      if (del !== 0) fg.line(clipY(curves[4], -1, ymax), { c: 'muted', w: 1.3, dash: '2 3' });
      fg.line(clipY(curves[2], -1, ymax), { c: 'c3', w: 2.2 });
      fg.line(clipY(curves[1], -1, ymax), { c: 'c2', w: 2, dash: '6 4' });
      fg.line(clipY(curves[0], -1, ymax), { c: 'c1', w: 2.8 });
      const yt = e12(tt);
      fg.vline(tt, { c: 'muted', w: 1, dash: '3 3' });
      if (yt <= ymax) fg.handle(tt, yt, { c: 'hl', axis: 'x', label: T('time t', '時刻 t'), bounds: [0, TMAX, 0, ymax], onDrag: (x) => ctx.set('tt', clamp(Math.round(x * 10) / 10, 0, TMAX)) });
      else fg.handle(tt, ymax * 0.96, { c: 'hl', axis: 'x', label: T('time t', '時刻 t'), bounds: [0, TMAX, 0, ymax], onDrag: (x) => ctx.set('tt', clamp(Math.round(x * 10) / 10, 0, TMAX)) });

      // animation: the flow carries a ring of points along the exact solutions
      st.anim = L.animator(ah, (dt, t, lab) => {
        const fr = Math.min(1, t / 6); f.clear('over'); fg.clear('over');
        if (fr >= 1) { lab.textContent = T(`t = ${fmt(tt, 1)}`, `t = ${fmt(tt, 1)}`); return false; }
        const tau = fr * TMAX;
        for (const s of SEEDS) { const p = flow2(lam, del, c, s, tau); if (Math.abs(p[0]) <= BOX && Math.abs(p[1]) <= BOX) f.dot(p[0], p[1], { c: 'c1', r: 4.2, layer: 'over' }); }
        const p0 = flow2(lam, del, c, st.x0, tau); if (Math.abs(p0[0]) <= BOX && Math.abs(p0[1]) <= BOX) f.dot(p0[0], p0[1], { c: 'hl', r: 5.5, layer: 'over' });
        fg.vline(tau, { c: 'hl', w: 1.6, layer: 'over' });
        lab.textContent = `t = ${fmt(tau, 2)}`;
        return true;
      }, { autoplay: false, once: true, initialT: 99, playLabel: T('Run the flow', '流れを動かす') });

      L.legend(leg, [{ c: 'c1', label: T(tx`solutions; the corner entry \((e^{tA})_{12}\)`, tx`解の軌道、右上の成分 \((e^{tA})_{12}\)`) }, { c: 'c2', label: T(tx`eigenvectors; the Jordan limit \(c\,t\,e^{\lambda t}\)`, tx`固有ベクトル、ジョルダンの極限 \(c\,t\,e^{\lambda t}\)`) }, { c: 'c3', label: T(tx`\(\|e^{tA}\|_2\)`, tx`\(\|e^{tA}\|_2\)`) }, { c: 'muted', dash: '2 3', label: T(tx`\(e^{\lambda t}\) and \(e^{(\lambda+\delta)t}\)`, tx`\(e^{\lambda t}\) と \(e^{(\lambda+\delta)t}\)`) }, ...(info.defective ? [{ c: 'c4', label: T(tx`generalised eigenvector \(w\)`, tx`一般化固有ベクトル \(w\)`) }] : [])]);
      const E = expm2(lam, del, c, tt);
      ctx.readout([
        { k: T('eigenvalues', '固有値'), v: tx`\(${fmt(info.lam1, 2)},\ ${fmt(info.lam2, 2)}\)` },
        { k: T(tx`angle between eigenvectors, \(\kappa(V)=\cot\tfrac{\theta}{2}\)`, tx`固有ベクトルのなす角、\(\kappa(V)=\cot\tfrac{\theta}{2}\)`), v: info.scalar ? T('any basis', '任意の基底') : info.defective ? T(tx`one eigenvector: \(\kappa=\infty\)`, tx`固有ベクトルは 1 本：\(\kappa=\infty\)`) : tx`\(${fmt(info.angle, 1)}^\circ,\ ${fmt(info.cond, 2)}\)`, tone: info.defective ? 'warn' : 'key' },
        { k: T(tx`\(e^{tA}\) at \(t=${fmt(tt, 1)}\)`, tx`\(t=${fmt(tt, 1)}\) での \(e^{tA}\)`), v: tx`\(\begin{pmatrix}${fmt(E[0][0], 3)}&${fmt(E[0][1], 3)}\\0&${fmt(E[1][1], 3)}\end{pmatrix}\)` },
        { k: T(tx`\(\|e^{tA}\|_2\)`, tx`\(\|e^{tA}\|_2\)`), v: tx`\(${fmt(norm2x2(E), 3)}\)`, tone: 'key' },
      ], info.defective ? T(tx`Defective: \(\lambda=${fmt(lam, 2)}\) is a double root but \(A-\lambda I\) has rank 1, so there is only the eigenvector \(v_1\). The generalised eigenvector \(w\) satisfies \((A-\lambda I)w=v_1\) and \((A-\lambda I)^2w=0\): a chain of length 2, and \(e^{tA}w=e^{\lambda t}(w+t\,v_1)\).`, tx`欠陥的です。\(\lambda=${fmt(lam, 2)}\) は重根ですが \(A-\lambda I\) の階数が 1 なので、固有ベクトルは \(v_1\) だけです。一般化固有ベクトル \(w\) は \((A-\lambda I)w=v_1\)、\((A-\lambda I)^2w=0\) を満たします。長さ 2 の鎖で、\(e^{tA}w=e^{\lambda t}(w+t\,v_1)\) です。`)
        : info.scalar ? T(tx`\(A=\lambda I\): the eigenvalues coincide but nothing is defective. Every direction is an eigenvector and \(e^{tA}=e^{\lambda t}I\). A coincidence of eigenvalues makes a Jordan block only when \(c\ne0\).`, tx`\(A=\lambda I\) です。固有値は重なっていますが欠陥はありません。すべての方向が固有ベクトルで、\(e^{tA}=e^{\lambda t}I\) です。固有値が重なってジョルダン細胞ができるのは \(c\ne0\) のときだけです。`)
          : T(tx`Diagonalisable, \(A=V\Lambda V^{-1}\), but the eigenvectors are only \(${fmt(info.angle, 1)}^\circ\) apart. ${lam + Math.max(0, del) < 0 && norm2x2(E) > 1 ? 'Both eigenvalues are negative, yet \\(\\|e^{tA}\\|_2\\) first grows: the eigenvector components cancel at \\(t=0\\) and decay at different rates.' : 'The closer they are, the larger the coefficients in the eigenvector expansion, and the closer \\(e^{tA}\\) comes to the Jordan form.'}`, tx`対角化可能で \(A=V\Lambda V^{-1}\) ですが、固有ベクトルは \(${fmt(info.angle, 1)}^\circ\) しか離れていません。${lam + Math.max(0, del) < 0 && norm2x2(E) > 1 ? '固有値はどちらも負なのに、\\(\\|e^{tA}\\|_2\\) は最初に増えます。\\(t=0\\) で打ち消し合っていた固有ベクトル成分が、異なる速さで減衰するからです。' : '近いほど固有ベクトル展開の係数が大きくなり、\\(e^{tA}\\) はジョルダン標準形に近づきます。'}`));
    },
  };
})();
