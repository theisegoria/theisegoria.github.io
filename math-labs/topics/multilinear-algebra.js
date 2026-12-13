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
   * 1. The exterior algebra of R^3. With the basis e12, e13, e23 of Lambda^2, u ^ v has the components
   *    b_ij = u_i v_j - u_j v_i, which are the signed areas of the shadows of the parallelogram on the three coordinate
   *    planes. The Hodge star sends e23, e13, e12 to e1, -e2, e3, so star(u ^ v) = u x v, and |u ^ v|^2 = |u|^2|v|^2 - (u.v)^2
   *    (Lagrange). u ^ v ^ w = det[u v w] e123, and expanding (u ^ v) ^ w gives b12 w3 - b13 w2 + b23 w1 (Laplace).
   *    In general the k-vector v1 ^ ... ^ vk in R^n has the k x k minors of the n x k matrix [v1 ... vk] as components.
   * 2. A linear map A induces Lambda^k A, (Lambda^k A)(v1 ^ ... ^ vk) = Av1 ^ ... ^ Avk, whose matrix is the k-th compound
   *    matrix (the k x k minors of A). On the top power Lambda^n it is multiplication by det A, so every parallelogram is
   *    scaled by det A, and functoriality Lambda^k(BA) = Lambda^k B Lambda^k A gives det(BA) = det B det A (Cauchy-Binet).
   *    Along the segment A_t = (1-t) I + t A, det A_t = 1 + (tr A - 2) t + (1 - tr A + det A) t^2.
   * 3. Rank of tensors. A matrix is a sum of rank(M) simple tensors u (x) v, and the singular value decomposition gives
   *    the best such sums (Eckart-Young): ||M - M_k||_F^2 = sum_{i>k} sigma_i^2. For 2 x 2 x 2 tensors the rank can exceed
   *    the border rank: W = e112 + e121 + e211 has rank 3, yet T_eps = ((e1 + eps e2)^(x3) - e1^(x3))/eps has rank 2 and
   *    ||T_eps - W|| = eps sqrt(3 + eps^2). Cayley's hyperdeterminant is eps^2 for T_eps and 0 for W.
   */
  const add = (a, b) => a.map((x, i) => x + b[i]);
  const sub = (a, b) => a.map((x, i) => x - b[i]);
  const mul = (a, s) => a.map((x) => x * s);
  const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = (a) => Math.sqrt(dot(a, a));
  const unit = (a) => { const l = norm(a) || 1; return mul(a, 1 / l); };

  const PAIRS = [[0, 1], [0, 2], [1, 2]];
  const wedge2 = (u, v) => PAIRS.map(([i, j]) => u[i] * v[j] - u[j] * v[i]);
  const hodge2 = (b) => [b[2], -b[1], b[0]];
  const det3 = (u, v, w) => dot(u, cross(v, w));
  const laplaceTerms = (b, w) => [b[0] * w[2], -b[1] * w[1], b[2] * w[0]];
  const shoelace = (pts) => { let s = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; s += p[0] * q[1] - p[1] * q[0]; } return s / 2; };
  const shadow = (u, v, [i, j]) => shoelace([[0, 0], [u[i], u[j]], [u[i] + v[i], u[j] + v[j]], [v[i], v[j]]]);
  const lagrange = (u, v) => Math.sqrt(Math.max(0, dot(u, u) * dot(v, v) - dot(u, v) ** 2));
  const subsets = (n, k) => {
    const out = [], cur = [];
    const rec = (s) => { if (cur.length === k) { out.push(cur.slice()); return; } for (let i = s; i < n; i++) { cur.push(i); rec(i + 1); cur.pop(); } };
    rec(0); return out;
  };
  const binom = (n, k) => { if (k < 0 || k > n) return 0; let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return Math.round(r); };
  // determinant by Gaussian elimination with partial pivoting
  const detN = (M0) => {
    const n = M0.length; if (!n) return 1;
    const M = M0.map((r) => r.slice()); let d = 1;
    for (let c = 0; c < n; c++) {
      let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      if (Math.abs(M[p][c]) < 1e-300) return 0;
      if (p !== c) { [M[p], M[c]] = [M[c], M[p]]; d = -d; }
      d *= M[c][c];
      for (let r = c + 1; r < n; r++) { const f = M[r][c] / M[c][c]; for (let k = c; k < n; k++) M[r][k] -= f * M[c][k]; }
    }
    return d;
  };
  // Pluecker coordinates of v1 ^ ... ^ vk in R^n: the k x k minors, subsets in lexicographic order
  const wedgeK = (vecs) => { const n = vecs[0].length, k = vecs.length; return subsets(n, k).map((S) => detN(S.map((i) => vecs.map((v) => v[i])))); };

  // 2. maps
  const matmul = (A, B) => A.map((r) => B[0].map((_, j) => r.reduce((s, x, k) => s + x * B[k][j], 0)));
  const apply = (A, x) => A.map((r) => dot(r, x));
  const det2 = (A) => A[0][0] * A[1][1] - A[0][1] * A[1][0];
  const lerpI = (A, t) => A.map((r, i) => r.map((x, j) => (1 - t) * (i === j ? 1 : 0) + t * x));
  const pathCoef = (A) => { const tr = A[0][0] + A[1][1], d = det2(A); return [1, tr - 2, 1 - tr + d]; };
  const pathDet = (A, t) => { const c = pathCoef(A); return c[0] + c[1] * t + c[2] * t * t; };
  const pathZeros = (A) => {
    const [c0, c1, c2] = pathCoef(A), out = [];
    if (Math.abs(c2) < 1e-12) { if (Math.abs(c1) > 1e-12) out.push(-c0 / c1); }
    else { const disc = c1 * c1 - 4 * c2 * c0; if (disc >= 0) { const s = Math.sqrt(disc), q = -0.5 * (c1 + (c1 >= 0 ? s : -s)); out.push(q / c2); if (Math.abs(q) > 1e-300) out.push(c0 / q); } }
    return out.filter((t) => t > -1e-12 && t < 1 + 1e-12).sort((a, b) => a - b);
  };
  const compound = (A, k) => { const n = A.length, S = subsets(n, k); return S.map((R) => S.map((C) => detN(R.map((i) => C.map((j) => A[i][j]))))); };
  const rot = (th) => [[Math.cos(th), -Math.sin(th)], [Math.sin(th), Math.cos(th)]];

  // 3. tensor rank: one-sided Jacobi SVD (columns of U orthogonalized), sorted
  function svd(M0) {
    const m = M0.length, n = M0[0].length;
    const U = Array.from({ length: n }, (_, j) => M0.map((r) => r[j]));            // columns
    const V = Array.from({ length: n }, (_, j) => Array.from({ length: n }, (_, i) => (i === j ? 1 : 0)));
    for (let sweep = 0; sweep < 60; sweep++) {
      let off = 0;
      for (let i = 0; i < n - 1; i++) for (let j = i + 1; j < n; j++) {
        const a = dot(U[i], U[i]), b = dot(U[j], U[j]), g = dot(U[i], U[j]);
        if (Math.abs(g) <= 1e-15 * Math.sqrt(a * b) || Math.abs(g) < 1e-300) continue;
        off = Math.max(off, Math.abs(g) / Math.sqrt(a * b));
        const z = (b - a) / (2 * g), t = (z >= 0 ? 1 : -1) / (Math.abs(z) + Math.sqrt(1 + z * z)), c = 1 / Math.sqrt(1 + t * t), s = c * t;
        for (const X of [U, V]) { const xi = X[i], xj = X[j]; for (let k = 0; k < xi.length; k++) { const p = xi[k], q = xj[k]; xi[k] = c * p - s * q; xj[k] = s * p + c * q; } }
      }
      if (off < 1e-14) break;
    }
    const comps = U.map((col, j) => { const s = norm(col); return { s, u: s > 1e-300 ? mul(col, 1 / s) : col.map(() => 0), v: V[j] }; }).sort((x, y) => y.s - x.s);
    void m;
    return { s: comps.map((c) => c.s), u: comps.map((c) => c.u), v: comps.map((c) => c.v) };
  }
  const outer = (u, v, s = 1) => u.map((a) => v.map((b) => s * a * b));
  const truncate = (sv, k) => { const n = sv.u[0].length, m = sv.v[0].length, M = Array.from({ length: n }, () => new Array(m).fill(0)); for (let r = 0; r < k && r < sv.s.length; r++) { const { s } = { s: sv.s[r] }; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) M[i][j] += s * sv.u[r][i] * sv.v[r][j]; } return M; };
  const frob = (M) => Math.sqrt(M.reduce((s, r) => s + r.reduce((t, x) => t + x * x, 0), 0));
  const msub = (A, B) => A.map((r, i) => r.map((x, j) => x - B[i][j]));
  const numRank = (sv, tol = 1e-9) => sv.s.filter((s) => s > tol * sv.s[0]).length;
  const NG = 24, gx = (i) => -1 + (2 * i + 1) / NG;
  const MATS = [
    (x, y) => Math.exp(-((x - 0.2) ** 2) / 0.18 - ((y + 0.1) ** 2) / 0.5),
    (x, y) => (Math.abs(x + 0.15) < 0.25 || Math.abs(y - 0.1) < 0.25 ? 1 : 0),
    (x, y) => 1 / (2.3 + x + y),
    (x, y) => (x * x + y * y < 0.49 ? 1 : 0),
  ];
  // entry (i, j): row i is the vertical position from the top, column j the horizontal position
  const sampleMatrix = (k) => Array.from({ length: NG }, (_, i) => Array.from({ length: NG }, (_, j) => MATS[k](gx(j), -gx(i))));
  const svdCache = new Map();
  const matrixSVD = (k) => { if (!svdCache.has(k)) { const M = sampleMatrix(k); svdCache.set(k, { M, sv: svd(M) }); } return svdCache.get(k); };
  const tailError = (s, k) => Math.sqrt(s.slice(k).reduce((a, x) => a + x * x, 0));
  // 2 x 2 x 2 tensors as nested arrays t[i][j][k]
  const outer3 = (a, b, c, s = 1) => a.map((x) => b.map((y) => c.map((z) => s * x * y * z)));
  const tadd = (A, B, s = 1) => A.map((P, i) => P.map((r, j) => r.map((x, k) => x + s * B[i][j][k])));
  const tnorm = (A) => Math.sqrt(A.flat(2).reduce((s, x) => s + x * x, 0));
  const W3 = [[[0, 1], [1, 0]], [[1, 0], [0, 0]]];
  const Teps = (e) => tadd(outer3([1, e], [1, e], [1, e], 1 / e), outer3([1, 0], [1, 0], [1, 0]), -1 / e);
  const hyperdet = (t) => {
    const a = (i, j, k) => t[i][j][k];
    return a(0, 0, 0) ** 2 * a(1, 1, 1) ** 2 + a(0, 0, 1) ** 2 * a(1, 1, 0) ** 2 + a(0, 1, 0) ** 2 * a(1, 0, 1) ** 2 + a(1, 0, 0) ** 2 * a(0, 1, 1) ** 2
      - 2 * (a(0, 0, 0) * a(0, 0, 1) * a(1, 1, 0) * a(1, 1, 1) + a(0, 0, 0) * a(0, 1, 0) * a(1, 0, 1) * a(1, 1, 1) + a(0, 0, 0) * a(1, 0, 0) * a(0, 1, 1) * a(1, 1, 1)
        + a(0, 0, 1) * a(0, 1, 0) * a(1, 0, 1) * a(1, 1, 0) + a(0, 0, 1) * a(1, 0, 0) * a(0, 1, 1) * a(1, 1, 0) + a(0, 1, 0) * a(1, 0, 0) * a(0, 1, 1) * a(1, 0, 1))
      + 4 * (a(0, 0, 0) * a(0, 1, 1) * a(1, 0, 1) * a(1, 1, 0) + a(0, 0, 1) * a(0, 1, 0) * a(1, 0, 0) * a(1, 1, 1));
  };
  // a 2 x 2 x 2 tensor of rank <= 1 has every 2 x 2 flattening minor zero; rank <= 2 tensors need not
  const flattenings = (t) => [0, 1, 2].map((m) => [0, 1].map((a) => [0, 1, 0, 1].map((_, q) => { const b = q >> 1, c = q & 1; const idx = m === 0 ? [a, b, c] : m === 1 ? [b, a, c] : [b, c, a]; return t[idx[0]][idx[1]][idx[2]]; })));
  const flatRank = (F) => { const sv = svd(F); return numRank(sv, 1e-10); };

  const M = {
    add, sub, mul, dot, cross, norm, wedge2, hodge2, det3, laplaceTerms, shoelace, shadow, lagrange, subsets, binom, detN, wedgeK,
    matmul, apply, det2, lerpI, pathCoef, pathDet, pathZeros, compound, rot,
    svd, outer, truncate, frob, msub, numRank, sampleMatrix, matrixSVD, tailError, NG, MATS,
    outer3, tadd, tnorm, W3, Teps, hyperdet, flattenings, flatRank,
  };
  (window.LabModels = window.LabModels || {})['multilinear-algebra'] = M;

  /* ================= 1. the wedge product as oriented area and volume (3D) ================= */
  const WD = 3.2, VMAX = 1.5, HALF = 3.1, GAP = 7.2;
  const KEYS = [['ux', 'uy', 'uz'], ['vx', 'vy', 'vz'], ['wx', 'wy', 'wz']];
  const VCOL = ['c1', 'c2', 'c3'], VNAME = ['u', 'v', 'w'];
  const vecOf = (v, i) => KEYS[i].map((k) => clamp(Number.isFinite(+v[k]) ? +v[k] : 0, -VMAX, VMAX));
  const PAN = [
    { pair: [0, 1], o: [0, GAP], name: tx`e_1\wedge e_2`, ax: [tx`\(x_1\)`, tx`\(x_2\)`] },
    { pair: [0, 2], o: [GAP, GAP], name: tx`e_1\wedge e_3`, ax: [tx`\(x_1\)`, tx`\(x_3\)`] },
    { pair: [1, 2], o: [0, 0], name: tx`e_2\wedge e_3`, ax: [tx`\(x_2\)`, tx`\(x_3\)`] },
  ];
  function wedgeState(v) {
    const u = vecOf(v, 0), w2 = vecOf(v, 1), w = vecOf(v, 2), b = wedge2(u, w2), vol = det3(u, w2, w);
    return { mode: Math.round(clamp(v.view ?? 0, 0, 1)), u, v: w2, w, b, area: norm(b), cr: cross(u, w2), vol, terms: laplaceTerms(b, w) };
  }
  // an arc of k points round c in the plane of (e1, e2), from angle a0 to a1
  const arcPts = (c, e1, e2, r, a0, a1, k = 40) => Array.from({ length: k + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / k; return add(c, add(mul(e1, r * Math.cos(a)), mul(e2, r * Math.sin(a)))); });

  function drawShadows(ctx, st) {
    const c = st.cur;
    st.g2.replaceChildren();
    L.setText(L.h('p', 'lab-cap', st.g2), c.mode === 0
      ? T(tx`The shadows of the parallelogram on the three coordinate planes, each seen from the side the camera looks from. Their signed areas are the components \(b_{ij}\) of \(u\wedge v\). Drag the tips of \(u\) and \(v\) in any panel.`, tx`平行四辺形の三つの座標平面への影を、カメラのある側から見たものです。影の符号付き面積が \(u\wedge v\) の成分 \(b_{ij}\) です。どの図でも \(u\) と \(v\) の先端をドラッグできます。`)
      : T(tx`The same shadows. Each one, multiplied by the component of \(w\) along the remaining axis, gives one term of \(u\wedge v\wedge w\); the bars add up to \(\det[u\ v\ w]\).`, tx`同じ影です。それぞれに残りの軸方向の \(w\) の成分を掛けると \(u\wedge v\wedge w\) の項が一つ得られ、棒の和が \(\det[u\ v\ w]\) になります。`));
    const f = L.fig(L.h('div', '', st.g2), { x: [-HALF - 0.1, GAP + HALF + 0.1], y: [-HALF - 0.1, GAP + HALF + 0.1], equal: true, axes: false, maxH: 470 });
    PAN.forEach((P, k) => {
      const [i, j] = P.pair, [ox, oy] = P.o, b = c.b[k], tok = b >= 0 ? 'pos' : 'neg';
      const pr = (p) => [ox + p[i], oy + p[j]];
      f.rect(ox - HALF, oy - HALF, 2 * HALF, 2 * HALF, { c: 'muted', fo: 0.03, w: 0.8, op: 0.8 });
      f.seg([ox - HALF, oy], [ox + HALF, oy], { c: 'muted', w: 0.8, op: 0.5 });
      f.seg([ox, oy - HALF], [ox, oy + HALF], { c: 'muted', w: 0.8, op: 0.5 });
      f.text(ox + HALF - 0.15, oy - 0.45, P.ax[0], { small: true, anchor: 'end', c: 'muted' });
      f.text(ox + 0.2, oy + HALF - 0.45, P.ax[1], { small: true, anchor: 'start', c: 'muted' });
      const quad = [[0, 0, 0], c.u, add(c.u, c.v), c.v].map(pr);
      f.poly(quad, { c: tok, fill: tok, fo: 0.3, w: 1.3 });
      // orientation: a circular arrow at the centre, counterclockwise when the signed area is positive
      if (Math.abs(b) > 0.02) {
        const ctr = pr(mul(add(c.u, c.v), 0.5)), r = clamp(0.32 * Math.sqrt(Math.abs(b)), 0.18, 0.55), s = Math.sign(b);
        f.line(L.sample(0, 1, 30, (t) => { const a = s * (0.3 + 1.45 * Math.PI * t); return [ctr[0] + r * Math.cos(a), ctr[1] + r * Math.sin(a)]; }), { c: 'ink', w: 1.3, arrow: true });
      }
      f.arrow(pr([0, 0, 0]), pr(c.u), { c: 'c1', w: 2.4 });
      f.arrow(pr([0, 0, 0]), pr(c.v), { c: 'c2', w: 2.4 });
      f.text(ox - HALF + 0.2, oy + HALF - 0.55, tx`\(${P.name}\)`, { small: true, anchor: 'start' });
      f.text(ox + HALF - 0.2, oy + HALF - 0.55, tx`\(${nt(b, 2)}\)`, { small: true, anchor: 'end', c: tok });
      [c.u, c.v].forEach((vec, n) => {
        f.handle(...pr(vec), { c: VCOL[n], r: 6, label: T(`tip of ${VNAME[n]}`, `${VNAME[n]} の先端`), bounds: [ox - VMAX, ox + VMAX, oy - VMAX, oy + VMAX], onDrag: (x, y) => {
          ctx.set(KEYS[n][i], Math.round((x - ox) * 10) / 10, true); ctx.set(KEYS[n][j], Math.round((y - oy) * 10) / 10);
        } });
      });
    });
    // the fourth panel: the Hodge star, or the Laplace expansion of the volume
    const ox = GAP, oy = 0, xs = [ox - 2.2, ox - 0.75, ox + 0.75, ox + 2.2];
    f.rect(ox - HALF, oy - HALF, 2 * HALF, 2 * HALF, { c: 'muted', fo: 0.03, w: 0.8, op: 0.8 });
    const vals = c.mode === 0 ? c.b : [...c.terms, c.vol];
    const sMax = Math.max(1, ...vals.map(Math.abs)), hsc = 1.65 / sMax, y0 = oy + 0.05;
    f.seg([ox - HALF + 0.3, y0], [ox + HALF - 0.3, y0], { c: 'muted', w: 1 });
    if (c.mode === 0) {
      f.text(ox, oy + HALF - 0.6, tx`\(\star(u\wedge v)=u\times v\)`, { small: true });
      const cr = c.cr, lab = [tx`\(b_{12}\)`, tx`\(b_{13}\)`, tx`\(b_{23}\)`], crk = [cr[2], cr[1], cr[0]];
      c.b.forEach((b, k) => {
        const x = xs[k] + 0.35, tok = b >= 0 ? 'pos' : 'neg';
        f.rect(x - 0.42, y0, 0.84, b * hsc, { c: tok, fo: 0.55, w: 1 });
        f.dot(x, y0 + crk[k] * hsc, { c: 'c4', r: 4.5, hollow: true });
        f.text(x, oy - HALF + 0.3, lab[k], { small: true });
      });
    } else {
      f.text(ox, oy + HALF - 0.6, tx`\(u\wedge v\wedge w=\det[u\ v\ w]\,e_{123}\)`, { small: true });
      const lab = [tx`\(b_{12}w_3\)`, tx`\(-b_{13}w_2\)`, tx`\(b_{23}w_1\)`, tx`\(\Sigma\)`];
      vals.forEach((x0, k) => {
        const tok = k === 3 ? 'hl' : x0 >= 0 ? 'pos' : 'neg';
        f.rect(xs[k] - 0.42, y0, 0.84, x0 * hsc, { c: tok, fo: k === 3 ? 0.8 : 0.55, w: 1 });
        f.text(xs[k], oy - HALF + (k % 2 ? 0.95 : 0.3), lab[k], { small: true });
      });
    }
  }

  // the 2D fallback: an orthographic view of the vectors, the parallelogram and the box
  const viewer = (az, el) => {
    const d = [Math.cos(el) * Math.cos(az), Math.cos(el) * Math.sin(az), Math.sin(el)], right = [-Math.sin(az), Math.cos(az), 0], up = cross(d, right);
    return { d, P: (p) => [dot(p, right), dot(p, up)] };
  };
  function drawWedgeFlat(st) {
    const c = st.cur, V = viewer(-0.85, 0.42);
    st.v3.replaceChildren();
    const f = L.fig(st.v3, { x: [-4, 4], y: [-3.2, 3.2], equal: true, axes: false, maxH: 460 });
    [[1, 0, 0], [0, 1, 0], [0, 0, 1]].forEach((e, k) => { f.arrow(V.P(mul(e, -2.6)), V.P(mul(e, 2.6)), { c: 'muted', w: 1 }); f.text(...V.P(mul(e, 2.9)), tx`\(x_${k + 1}\)`, { small: true, c: 'muted' }); });
    const zero = [0, 0, 0];
    if (c.mode === 1) {
      const E = [[zero, c.u], [zero, c.v], [zero, c.w], [c.u, add(c.u, c.v)], [c.u, add(c.u, c.w)], [c.v, add(c.v, c.u)], [c.v, add(c.v, c.w)], [c.w, add(c.w, c.u)], [c.w, add(c.w, c.v)], [add(c.u, c.v), add(add(c.u, c.v), c.w)], [add(c.u, c.w), add(add(c.u, c.v), c.w)], [add(c.v, c.w), add(add(c.u, c.v), c.w)]];
      E.forEach(([a, b]) => f.seg(V.P(a), V.P(b), { c: c.vol >= 0 ? 'pos' : 'neg', w: 1.2, op: 0.8 }));
    }
    f.poly([zero, c.u, add(c.u, c.v), c.v].map(V.P), { c: 'pos', fill: 'pos', fo: 0.3, w: 1.2 });
    (c.mode === 1 ? [0, 1, 2] : [0, 1]).forEach((k) => { const vec = [c.u, c.v, c.w][k]; f.arrow(V.P(zero), V.P(vec), { c: VCOL[k], w: 2.6 }); f.text(...V.P(mul(vec, 1.12)), tx`\(${VNAME[k]}\)`, { small: true }); });
    L.setText(st.cap1, T(tx`An orthographic view of \(u\), \(v\) and the parallelogram they span (the 3D view is not available here). Use the panels on the right or the sliders to change the vectors.`, tx`\(u\)、\(v\) と、それらが張る平行四辺形を正射影で見た図です（ここでは 3D 表示が使えません）。右の図かスライダーでベクトルを変えてください。`));
  }

  D['mla-wedge-3d'] = {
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
      const c = (st.cur = wedgeState(v));
      L.setText(st.cap1, c.mode === 0
        ? T(tx`The bivector \(u\wedge v\): the parallelogram with its orientation, the turn from \(u\) toward \(v\) (curved arrow). The face seen from the side where this turn is counterclockwise is warm, the other cool. Its shadows on the floor and the two walls carry the same colors. Drag the tips of the vectors; drag elsewhere to turn the view.`, tx`二重ベクトル \(u\wedge v\) です。平行四辺形に向き、つまり \(u\) から \(v\) への回転（曲がった矢印）がついています。この回転が反時計回りに見える側の面は暖色、反対側は寒色です。床と二つの壁に落ちた影も同じ規則で色分けしています。ベクトルの先端をドラッグしてください。それ以外の場所をドラッグすると視点が回ります。`)
        : T(tx`The trivector \(u\wedge v\wedge w\): the parallelepiped, warm when \((u,v,w)\) is right-handed (\(\det>0\)) and cool when it is left-handed. Drag \(w\) through the plane of \(u\) and \(v\) and the sign flips.`, tx`三重ベクトル \(u\wedge v\wedge w\) です。平行六面体は \((u,v,w)\) が右手系（\(\det>0\)）のとき暖色、左手系のとき寒色です。\(w\) を \(u\) と \(v\) の平面の反対側へドラッグすると符号が変わります。`));
      drawShadows(ctx, st);
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c1', label: tx`\(u\)` }, { c: 'c2', label: tx`\(v\)` }, ...(c.mode ? [{ c: 'c3', label: tx`\(w\)` }] : [{ c: 'c4', kind: 'dot', label: T(tx`\((u\times v)_3,\ (u\times v)_2,\ (u\times v)_1\)`, tx`\((u\times v)_3,\ (u\times v)_2,\ (u\times v)_1\)`) }]), { c: 'pos', kind: 'fill', label: T('positive orientation', '正の向き') }, { c: 'neg', kind: 'fill', label: T('negative orientation', '負の向き') }]);
      const bt = tx`${nt(c.b[0], 2)}\,e_{12}${c.b[1] < 0 ? '' : '+'}${nt(c.b[1], 2)}\,e_{13}${c.b[2] < 0 ? '' : '+'}${nt(c.b[2], 2)}\,e_{23}`;
      ctx.readout(c.mode === 0 ? [
        { k: tx`\(u\wedge v\)`, v: tx`\(${bt}\)`, tone: 'key' },
        { k: T(tx`area \(|u\wedge v|\)`, tx`面積 \(|u\wedge v|\)`), v: tx`\(${nt(c.area, 3)}\)`, tone: 'key' },
        { k: tx`\(\sqrt{|u|^2|v|^2-(u\cdot v)^2}\)`, v: tx`\(${nt(lagrange(c.u, c.v), 3)}\)`, tone: 'good' },
        { k: tx`\(u\times v\)`, v: tx`\((${nt(c.cr[0], 2)},\ ${nt(c.cr[1], 2)},\ ${nt(c.cr[2], 2)})\)` },
        { k: tx`\(v\wedge u\)`, v: tx`\(-\,u\wedge v\)` },
      ] : [
        { k: tx`\(u\wedge v\wedge w\)`, v: tx`\(${nt(c.vol, 3)}\,e_{123}\)`, tone: 'key' },
        { k: T('volume', '体積'), v: tx`\(|\det[u\ v\ w]|=${nt(Math.abs(c.vol), 3)}\)` },
        { k: tx`\(b_{12}w_3-b_{13}w_2+b_{23}w_1\)`, v: tx`\(${nt(c.terms[0], 2)}${c.terms[1] < 0 ? '' : '+'}${nt(c.terms[1], 2)}${c.terms[2] < 0 ? '' : '+'}${nt(c.terms[2], 2)}\)`, tone: 'good' },
        { k: T('handedness', '向き'), v: Math.abs(c.vol) < 1e-9 ? T('degenerate: the vectors are dependent', '退化：一次従属') : c.vol > 0 ? T('right-handed', '右手系') : T('left-handed', '左手系'), tone: c.vol < 0 ? 'warn' : undefined },
      ], c.mode === 0
        ? (c.area < 1e-9 ? T(tx`\(u\) and \(v\) are parallel, so \(u\wedge v=0\): the parallelogram has collapsed and every shadow has zero area.`, tx`\(u\) と \(v\) が平行なので \(u\wedge v=0\) です。平行四辺形はつぶれ、どの影の面積も 0 です。`)
          : T(tx`The three shadow areas are the coordinates of \(u\wedge v\) in the basis \(e_{12},e_{13},e_{23}\), and the true area is their Pythagorean sum. Rearranged and with one sign changed they are the components of \(u\times v\).`, tx`三つの影の面積が、基底 \(e_{12},e_{13},e_{23}\) での \(u\wedge v\) の座標で、本当の面積はその二乗和の平方根です。並べ替えて符号を一つ変えると \(u\times v\) の成分になります。`))
        : T(tx`Only the part of \(w\) perpendicular to the plane of \(u\) and \(v\) counts: \(u\wedge v\wedge w=(u\wedge v)\wedge w_\perp\), area times height.`, tx`\(u\) と \(v\) の平面に垂直な \(w\) の成分だけが効きます。\(u\wedge v\wedge w=(u\wedge v)\wedge w_\perp\)、つまり底面積かける高さです。`));

      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.86, maxH: 540, shadows: false, camera: [7.0, -8.0, 5.2], target: [-0.2, 0.2, -0.5], fov: 30,
        label: T('The vectors u, v, w, the parallelogram u∧v and its shadows on three coordinate planes. Drag the tips of the vectors.', 'ベクトル u、v、w と平行四辺形 u∧v、その三つの座標平面への影。ベクトルの先端をドラッグできます。'),
        init(S) {
          st.flat = false; const THREE = S.THREE;
          S.floor({ size: WD, n: 8, z: -WD });
          const wall = [];
          for (let i = 0; i <= 8; i++) { const t = -WD + (2 * WD * i) / 8; wall.push([[t, WD, -WD], [t, WD, WD]], [[-WD, WD, t], [WD, WD, t]], [[-WD, t, -WD], [-WD, t, WD]], [[-WD, -WD, t], [-WD, WD, t]]); }
          S.lines(wall, { c: 'grid', opacity: 0.8, w: 1 });
          S.axes({ len: 2.3, names: [tx`\(x_1\)`, tx`\(x_2\)`, tx`\(x_3\)`] });
          const pa = (s, t) => add(mul(st.cur.u, s), mul(st.cur.v, t));
          st.front = S.surface(pa, { nu: 1, nv: 1, c: 'pos', opacity: 0.8, side: THREE.FrontSide, rough: 0.3 });
          st.back = S.surface(pa, { nu: 1, nv: 1, c: 'neg', opacity: 0.8, side: THREE.BackSide, rough: 0.3 });
          const wallMap = [(p) => [p[0], p[1], -WD + 0.012], (p) => [p[0], WD - 0.012, p[2]], (p) => [-WD + 0.012, p[1], p[2]]];
          st.sh = wallMap.map((m) => S.surface((s, t) => m(pa(s, t)), { nu: 1, nv: 1, c: 'pos', opacity: 0.72, colour: () => S.colour('pos') }));
          st.wallMap = wallMap;
          st.shEdge = S.lines([], { c: 'ink', opacity: 0.55, w: 1.2 });
          st.drop = S.lines([], { c: 'muted', opacity: 0.35, w: 1 });
          st.box = [0, 1, 2, 3, 4, 5].map(() => S.surface(pa, { nu: 1, nv: 1, c: 'pos', opacity: 0.26, colour: () => S.colour('pos') }));
          st.boxEdge = S.lines([], { c: 'ink', opacity: 0.6, w: 1.3 });
          st.arcT = S.tube([[0, 0, 0], [0, 0, 0.01]], { r: 0.014, c: 'ink' });
          st.arcH = S.arrow([0, 0, 0], [0, 0, 0.1], { c: 'ink', r: 0.014 });
          st.ar = [0, 1, 2].map((k) => S.arrow([0, 0, 0], [1, 0, 0], { c: VCOL[k], r: 0.034 }));
          st.hd = [0, 1, 2].map((k) => S.handle([1, 0, 0], { c: VCOL[k], r: 0.085, facing: true, label: tx`\(${VNAME[k]}\)`, onDrag: (q) => {
            const p = [q.x, q.y, q.z].map((x) => clamp(Math.round(x * 10) / 10, -VMAX, VMAX));
            const cur = [st.cur.u, st.cur.v, st.cur.w][k];
            if (p.some((x, i) => Math.abs(x - cur[i]) > 1e-9)) { ctx.set(KEYS[k][0], p[0], true); ctx.set(KEYS[k][1], p[1], true); ctx.set(KEYS[k][2], p[2]); }
            return p;
          } }));
          S.fitStage();
        },
        update(S) {
          const c = st.cur, zero = [0, 0, 0], pa = (s, t) => add(mul(c.u, s), mul(c.v, t));
          st.front.update(pa); st.back.update(pa);
          const corners = [zero, c.u, add(c.u, c.v), c.v], E = [];
          st.sh.forEach((m, k) => {
            const tok = c.b[k] >= 0 ? 'pos' : 'neg', wm = st.wallMap[k];
            m.update((s, t) => wm(pa(s, t)), () => S.colour(tok));
            for (let i = 0; i < 4; i++) E.push([wm(corners[i]), wm(corners[(i + 1) % 4])]);
          });
          st.shEdge.update(E);
          st.drop.update(c.mode === 0 ? corners.slice(1).flatMap((p) => st.wallMap.map((wm) => [p, wm(p)])) : []);
          // the orientation arrow: an arc in the plane of u and v, turning from u toward v
          const e1 = unit(c.u), vp = sub(c.v, mul(e1, dot(c.v, e1))), ok = c.area > 0.03 && norm(vp) > 1e-6;
          st.arcT.visible = ok; st.arcH.visible = ok;
          if (ok) {
            const e2 = unit(vp), ctr = mul(add(c.u, c.v), 0.5), r = clamp(0.26 * Math.sqrt(c.area), 0.12, 0.42), a1 = 0.35 + 1.4 * Math.PI;
            st.arcT.update(arcPts(ctr, e1, e2, r, 0.35, a1 - 0.25, 36));
            const pA = arcPts(ctr, e1, e2, r, a1 - 0.3, a1, 1);
            st.arcH.set(pA[0], sub(pA[1], pA[0]));
          }
          const vecs = [c.u, c.v, c.w];
          vecs.forEach((vec, k) => { const on = k < 2 || c.mode === 1; st.ar[k].visible = on && norm(vec) > 1e-9; if (on) st.ar[k].set(zero, vec); st.hd[k].enable(on); if (on) st.hd[k].at(vec); });
          const faces = [[zero, c.u, c.v], [c.w, c.u, c.v], [zero, c.u, c.w], [c.v, c.u, c.w], [zero, c.v, c.w], [c.u, c.v, c.w]];
          const btok = c.vol >= 0 ? 'pos' : 'neg';
          st.box.forEach((m, k) => { m.visible = c.mode === 1; if (c.mode === 1) { const [o, a, b] = faces[k]; m.update((s, t) => add(o, add(mul(a, s), mul(b, t))), () => S.colour(btok)); } });
          const uv = add(c.u, c.v), uw = add(c.u, c.w), vw = add(c.v, c.w), all = add(uv, c.w);
          st.boxEdge.update(c.mode === 1 ? [[zero, c.w], [c.u, uw], [c.v, vw], [uv, all], [c.w, uw], [c.w, vw], [uw, all], [vw, all], [c.u, uv], [c.v, uv]] : []);
          S.invalidate();
        },
        fallback() { st.flat = true; drawWedgeFlat(st); },
      });
      if (st.flat) drawWedgeFlat(st);
    },
  };

  /* ================= 2. the determinant as the top exterior power ================= */
  const B2 = 3.6;
  function detState(v, st) {
    const A = [[clamp(v.a11, -2.5, 2.5), clamp(v.a12, -2.5, 2.5)], [clamp(v.a21, -2.5, 2.5), clamp(v.a22, -2.5, 2.5)]];
    const B = matmul(rot(v.bth * DEG), [[clamp(v.bk, -2, 2), 0], [0, 1]]);
    st.p ??= [-1.6, -0.6]; st.q ??= [-0.6, -1.9];
    const comp = Math.round(clamp(v.comp ?? 0, 0, 1));
    return { A, B, comp, dA: det2(A), dB: det2(B), BA: matmul(B, A), p: st.p, q: st.q, pq: st.p[0] * st.q[1] - st.p[1] * st.q[0], zeros: pathZeros(A) };
  }
  const par = (o, a, b) => [o, add(o, a), add(add(o, a), b), add(o, b)];
  const tokOf = (x) => (x >= 0 ? 'pos' : 'neg');

  function drawDomain(ctx, st) {
    const c = st.cur;
    st.gd.replaceChildren();
    L.setText(L.h('p', 'lab-cap', st.gd), c.comp === 0
      ? T(tx`Before: the unit square \(e_1\wedge e_2\) and a second parallelogram \(p\wedge q\) (teal). Drag \(p\) and \(q\).`, tx`写す前：単位正方形 \(e_1\wedge e_2\) と、もう一つの平行四辺形 \(p\wedge q\)（青緑）です。\(p\) と \(q\) をドラッグできます。`)
      : T(tx`Before: the unit square \(e_1\wedge e_2\), of area 1.`, tx`写す前：面積 1 の単位正方形 \(e_1\wedge e_2\) です。`));
    const f = L.fig(L.h('div', '', st.gd), { x: [-B2, B2], y: [-B2, B2], equal: true, maxH: 340, xlabel: tx`\(x_1\)`, ylabel: tx`\(x_2\)` });
    f.poly(par([0, 0], [1, 0], [0, 1]), { c: 'muted', fill: 'muted', fo: 0.22, w: 1.4 });
    f.arrow([0, 0], [1, 0], { c: 'ink', w: 2 }); f.arrow([0, 0], [0, 1], { c: 'ink', w: 2 });
    f.text(1.05, -0.35, tx`\(e_1\)`, { small: true }); f.text(-0.35, 1.05, tx`\(e_2\)`, { small: true });
    if (c.comp === 0) {
      const base = [0, 0];
      f.poly(par(base, c.p, c.q), { c: 'c3', fill: tokOf(c.pq), fo: 0.26, w: 1.8 });
      f.arrow(base, c.p, { c: 'c3', w: 2.2 }); f.arrow(base, c.q, { c: 'c3', w: 2.2, dash: '6 3' });
      f.text(c.p[0], c.p[1], tx`\(p\)`, { dx: -10, dy: -8, small: true, anchor: 'end' }); f.text(c.q[0], c.q[1], tx`\(q\)`, { dx: 10, dy: 14, small: true, anchor: 'start' });
      ['p', 'q'].forEach((nm) => f.handle(st[nm][0], st[nm][1], { c: 'c3', r: 6, label: T(`the vector ${nm}`, `ベクトル ${nm}`), bounds: [-B2 + 0.2, B2 - 0.2, -B2 + 0.2, B2 - 0.2], onDrag: (x, y) => { st[nm] = [Math.round(x * 20) / 20, Math.round(y * 20) / 20]; ctx.redraw(); } }));
    }
  }
  function drawImage(ctx, st, t) {
    const c = st.cur, At = lerpI(c.A, t), dt = det2(At);
    const f = st.fi; f.clear('over');
    const a1 = [At[0][0], At[1][0]], a2 = [At[0][1], At[1][1]];
    f.poly(par([0, 0], a1, a2), { c: 'c1', fill: tokOf(dt), fo: 0.3, w: 1.8, layer: 'over' });
    f.arrow([0, 0], a1, { c: 'c1', w: 2.4, layer: 'over' }); f.arrow([0, 0], a2, { c: 'c1', w: 2.4, dash: '6 3', layer: 'over' });
    if (c.comp === 0) {
      const ap = apply(At, c.p), aq = apply(At, c.q);
      f.poly(par([0, 0], ap, aq), { c: 'c3', fill: tokOf(dt * c.pq), fo: 0.22, w: 1.6, layer: 'over' });
      f.arrow([0, 0], ap, { c: 'c3', w: 1.8, layer: 'over' }); f.arrow([0, 0], aq, { c: 'c3', w: 1.8, dash: '6 3', layer: 'over' });
    } else {
      const BA = matmul(c.B, At), b1 = [BA[0][0], BA[1][0]], b2 = [BA[0][1], BA[1][1]];
      f.poly(par([0, 0], b1, b2), { c: 'c2', fill: tokOf(det2(BA)), fo: 0.22, w: 1.8, layer: 'over' });
      f.arrow([0, 0], b1, { c: 'c2', w: 2, layer: 'over' }); f.arrow([0, 0], b2, { c: 'c2', w: 2, dash: '6 3', layer: 'over' });
    }
    const g = st.fg; g.clear('over');
    g.vline(t, { c: 'hl', w: 1.2, dash: '3 3', layer: 'over' });
    g.dot(t, dt, { c: 'hl', r: 6, layer: 'over' });
    if (c.comp === 1) g.dot(t, c.dB * dt, { c: 'c2', r: 5, layer: 'over' });
  }
  function drawImageStatic(ctx, st) {
    const c = st.cur;
    st.gi.replaceChildren();
    L.setText(L.h('p', 'lab-cap', st.gi), c.comp === 0
      ? T(tx`After \(A\): the square becomes the parallelogram on the columns \(Ae_1, Ae_2\) (blue, drag their tips); \(p\wedge q\) becomes \(Ap\wedge Aq\). Warm fill: orientation kept; cool: reversed.`, tx`\(A\) で写した後：正方形は列ベクトル \(Ae_1, Ae_2\) の張る平行四辺形（青、先端をドラッグできます）に、\(p\wedge q\) は \(Ap\wedge Aq\) になります。暖色は向きが保たれ、寒色は反転したことを表します。`)
      : T(tx`After \(A\) (blue, drag the column tips) and then \(B\), a rotation by \(\theta\) after a stretch by \(k\) along \(x_1\) (orange). Areas multiply: \(\det(BA)=\det B\,\det A\).`, tx`\(A\) で写した後（青、列ベクトルの先端をドラッグできます）と、さらに \(B\)（\(x_1\) 方向に \(k\) 倍してから \(\theta\) 回転）で写した後（オレンジ）です。面積の倍率は掛け合わされ、\(\det(BA)=\det B\,\det A\) です。`));
    const pts = (X) => { const a = [X[0][0], X[1][0]], b = [X[0][1], X[1][1]]; return [a, b, add(a, b)]; };
    const imgs = [...pts(c.A), ...(c.comp ? pts(c.BA) : [apply(c.A, c.p), apply(c.A, c.q), apply(c.A, add(c.p, c.q))])];
    const lim = Math.max(B2, ...imgs.flatMap((q) => q.map((x) => Math.abs(x) + 0.35)));
    const R = Math.min(lim, 8);
    const f = (st.fi = L.fig(L.h('div', '', st.gi), { x: [-R, R], y: [-R, R], equal: true, maxH: 340, xlabel: tx`\(x_1\)`, ylabel: tx`\(x_2\)` }));
    f.poly(par([0, 0], [1, 0], [0, 1]), { c: 'muted', fill: 'muted', fo: 0.12, w: 1, dash: '4 3' });
    [[0, 'c1'], [1, 'c1']].forEach(([j]) => f.handle(c.A[0][j], c.A[1][j], { c: 'c1', r: 6, label: T(`the column Ae${j + 1}`, `列 Ae${j + 1}`), bounds: [-2.5, 2.5, -2.5, 2.5], onDrag: (x, y) => {
      ctx.set(j ? 'a12' : 'a11', Math.round(x * 10) / 10, true); ctx.set(j ? 'a22' : 'a21', Math.round(y * 10) / 10);
    } }));
    f.text(c.A[0][0], c.A[1][0], tx`\(Ae_1\)`, { dx: 10, dy: -10, small: true, anchor: 'start' });
    f.text(c.A[0][1], c.A[1][1], tx`\(Ae_2\)`, { dx: 10, dy: -10, small: true, anchor: 'start' });
  }
  function drawPath(ctx, st) {
    const c = st.cur;
    st.gp.replaceChildren();
    L.setText(L.h('p', 'lab-cap', st.gp), T(tx`The straight path \(A_t=(1-t)I+tA\) from the identity to \(A\), and the signed area \(\det A_t\) of the image of the square along it. Press Play to run the path. When \(\det A<0\) the curve must cross 0: orientation cannot be reversed without flattening the square.`, tx`単位行列から \(A\) への直線の道 \(A_t=(1-t)I+tA\) と、その途中での正方形の像の符号付き面積 \(\det A_t\) です。再生を押すと道をたどります。\(\det A<0\) なら曲線は必ず 0 を横切ります。正方形をつぶさずに向きを反転することはできません。`));
    const ys = L.sample(0, 1, 120, (t) => pathDet(c.A, t)), ys2 = c.comp ? ys.map(([t, y]) => [t, c.dB * y]) : [];
    const all = [...ys, ...ys2].map((p) => p[1]).concat([0, 1]);
    let lo = Math.min(...all), hi = Math.max(...all); const pad = 0.12 * (hi - lo || 1); lo -= pad; hi += pad;
    const g = (st.fg = L.fig(L.h('div', '', st.gp), { x: [0, 1], y: [lo, hi], aspect: 0.32, maxH: 220, xlabel: tx`\(t\)`, ylabel: tx`\(\det A_t\)` }));
    g.hline(0, { c: 'ink', w: 1, dash: false, op: 0.6 });
    g.line(ys, { c: 'c1', w: 2.4 });
    if (c.comp) g.line(ys2, { c: 'c2', w: 2, dash: '6 4' });
    c.zeros.forEach((z) => g.dot(z, 0, { c: 'ink', r: 4, hollow: true, layer: 'main' }));
    g.hover((x) => (x >= 0 && x <= 1 ? { x, y: pathDet(c.A, x), text: tx`\(t=${nt(x, 2)}\): \(\det A_t=${nt(pathDet(c.A, x), 3)}\)` } : null));
    const leg = [{ c: 'c1', label: tx`\(\det A_t\)` }];
    if (c.comp) leg.push({ c: 'c2', dash: true, label: tx`\(\det(BA_t)=\det B\,\det A_t\)` });
    leg.push({ c: 'hl', kind: 'dot', label: T('the current point of the path', '道の現在の点') });
    L.legend(st.gp, leg);
  }

  D['mla-determinant'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      ctx.host.replaceChildren();
      const c = (st.cur = detState(v, st));
      const row = L.h('div', 'lab-row', ctx.host);
      st.gd = L.h('div', 'lab-col', row); st.gi = L.h('div', 'lab-col', row);
      st.gp = L.h('div', '', ctx.host);
      drawDomain(ctx, st); drawImageStatic(ctx, st); drawPath(ctx, st);
      drawImage(ctx, st, 1);
      const ah = L.h('div', '', ctx.host);
      st.anim = L.animator(ah, (dt, t, lab) => {
        const s = Math.min(1, t / 4);
        drawImage(ctx, st, s);
        L.setText(lab, tx`\(t=${s.toFixed(2)}\), \(\det A_t=${nt(pathDet(c.A, s), 3)}\)`);
        return s < 1;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Run the path from I to A', 'I から A への道をたどる') });
      const ratio = Math.abs(c.pq) > 1e-9 ? det2([apply(c.A, c.p), apply(c.A, c.q)].map((x, i, a) => [a[0][i], a[1][i]])) / c.pq : NaN;
      const zs = c.zeros.filter((z) => z > 1e-9);
      ctx.readout(c.comp === 0 ? [
        { k: tx`\(\det A=a_{11}a_{22}-a_{12}a_{21}\)`, v: tx`\(${nt(c.dA, 3)}\)`, tone: 'key' },
        { k: tx`\(p\wedge q\)`, v: tx`\(${nt(c.pq, 3)}\,e_{12}\)` },
        { k: tx`\(Ap\wedge Aq\)`, v: tx`\(${nt(c.dA * c.pq, 3)}\,e_{12}\)` },
        { k: tx`\(\dfrac{Ap\wedge Aq}{p\wedge q}\)`, v: Number.isFinite(ratio) ? tx`\(${nt(ratio, 3)}\)` : T(tx`undefined: \(p\wedge q=0\)`, tx`定義されません：\(p\wedge q=0\)`), tone: 'good' },
        { k: T(tx`zeros of \(\det A_t\) in \((0,1]\)`, tx`\((0,1]\) での \(\det A_t\) の零点`), v: zs.length ? tx`\(t=${zs.map((z) => nt(z, 3)).join(',\ ')}\)` : T('none', 'なし') },
      ] : [
        { k: tx`\(\det A\)`, v: tx`\(${nt(c.dA, 3)}\)`, tone: 'key' },
        { k: tx`\(\det B=k\)`, v: tx`\(${nt(c.dB, 3)}\)`, tone: 'key' },
        { k: tx`\(\det(BA)\)`, v: tx`\(${nt(det2(c.BA), 3)}\)`, tone: 'good' },
        { k: tx`\(\det B\cdot\det A\)`, v: tx`\(${nt(c.dB * c.dA, 3)}\)`, tone: 'good' },
      ], c.comp === 0
        ? T(tx`\(\Lambda^2\mathbb R^2\) is one-dimensional, so \(\Lambda^2A\) can only multiply every bivector by one number: whatever \(p\) and \(q\) are, the ratio is \(\det A\).`, tx`\(\Lambda^2\mathbb R^2\) は 1 次元なので、\(\Lambda^2A\) はすべての二重ベクトルを同じ数倍することしかできません。\(p\) と \(q\) が何であっても比は \(\det A\) です。`)
        : T(tx`\(\Lambda^2(BA)=\Lambda^2B\circ\Lambda^2A\), and on a one-dimensional space composition is multiplication of the two scale factors.`, tx`\(\Lambda^2(BA)=\Lambda^2B\circ\Lambda^2A\) で、1 次元の空間では合成は二つの倍率の積です。`));
    },
  };

  /* ================= 3. tensor rank: sums of simple tensors ================= */
  const MNAME = [T('a Gaussian bump', 'ガウス型の山'), T('a plus sign', '十字'), T(tx`the kernel \(1/(2.3+x+y)\)`, tx`核 \(1/(2.3+x+y)\)`), T('a disc', '円板')];
  function rankState(v) {
    const mode = Math.round(clamp(v.mode ?? 0, 0, 1)), mat = Math.round(clamp(v.mat ?? 0, 0, 3)), k = Math.round(clamp(v.k ?? 1, 1, NG)), eps = clamp(v.eps ?? 0.3, 0.02, 1);
    return { mode, mat, k, eps };
  }
  // a matrix as coloured cells: row i at the top, entries scaled by s
  function heat(f, A, s, x0 = 0, y0 = 0) {
    const n = A.length, m = A[0].length;
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
      const a = A[i][j] / s; if (Math.abs(a) < 0.006) continue;
      const tok = a >= 0 ? 'pos' : 'neg';
      f.rect(x0 + j, y0 + (n - 1 - i), 1, 1, { c: tok, fill: tok, fo: Math.min(1, Math.abs(a)) * 0.92, nostroke: true });
    }
    f.rect(x0, y0, m, n, { c: 'muted', fill: false, w: 1 });
  }
  function drawTarget(st) {
    const c = st.cur, { M } = matrixSVD(c.mat), s = Math.max(...M.flat().map(Math.abs));
    st.ga.replaceChildren();
    L.setText(L.h('p', 'lab-cap', st.ga), T(tx`The matrix \(M\): ${MNAME[c.mat]} sampled on a \(24\times24\) grid (warm positive, cool negative).`, tx`行列 \(M\)：${MNAME[c.mat]}を \(24\times24\) の格子で標本化したものです（暖色が正、寒色が負）。`));
    const f = L.fig(L.h('div', '', st.ga), { x: [-2.9, NG + 2.4], y: [-2.3, NG + 2.9], equal: true, axes: false, maxH: 330 });
    heat(f, M, s);
    st.scale = s;
  }
  function drawSum(st, k) {
    const c = st.cur, { sv } = matrixSVD(c.mat), Mk = truncate(sv, k), s = st.scale;
    st.gb.replaceChildren();
    L.setText(L.h('p', 'lab-cap', st.gb), T(tx`The sum \(M_k=\sum_{i\le k}\sigma_i\,u_i\otimes v_i\) of the first \(k=${k}\) simple tensors. The strips are the newest term's factors \(u_k\) (left) and \(v_k\) (top): that term is their product, cell by cell.`, tx`最初の \(k=${k}\) 個の単純テンソルの和 \(M_k=\sum_{i\le k}\sigma_i\,u_i\otimes v_i\) です。帯は最後に加えた項の因子 \(u_k\)（左）と \(v_k\)（上）で、その項は両者のセルごとの積です。`));
    const f = L.fig(L.h('div', '', st.gb), { x: [-2.9, NG + 2.4], y: [-2.3, NG + 2.9], equal: true, axes: false, maxH: 330 });
    heat(f, Mk, s);
    const u = sv.u[k - 1], vv = sv.v[k - 1], su = Math.max(1e-12, ...u.map(Math.abs)), svm = Math.max(1e-12, ...vv.map(Math.abs));
    if (sv.s[k - 1] > 1e-9 * sv.s[0]) {
      heat(f, u.map((x) => [x]), su, -2.2, 0);
      heat(f, [vv], svm, 0, NG + 1.2);
      f.text(-1.6, -1.5, tx`\(u_k\)`, { small: true }); f.text(NG + 0.4, NG + 1.4, tx`\(v_k\)`, { small: true, anchor: 'start' });
    } else f.text(NG / 2, NG + 1.5, T(tx`\(\sigma_k<10^{-9}\sigma_1\): the newest term is negligible`, tx`\(\sigma_k<10^{-9}\sigma_1\)：最後の項は無視できる大きさです`), { small: true });
  }
  const LOGF = -12;
  function drawSpectrum(ctx, st, k) {
    const c = st.cur, { sv } = matrixSVD(c.mat), s1 = sv.s[0], tot = Math.sqrt(sv.s.reduce((a, x) => a + x * x, 0));
    st.gc.replaceChildren();
    L.setText(L.h('p', 'lab-cap', st.gc), T(tx`Singular values \(\sigma_i\) (bars, kept ones blue) and the relative error \(\|M-M_k\|_F/\|M\|_F\) (orange), on a log scale; values below \(10^{-12}\) are zero up to rounding and sit on the floor. Drag the gold point on the error curve to choose \(k\).`, tx`特異値 \(\sigma_i\)（棒、残すものは青）と相対誤差 \(\|M-M_k\|_F/\|M\|_F\)（オレンジ）を対数目盛で示します。\(10^{-12}\) より小さい値は丸め誤差を除けば 0 で、床に置いています。誤差の曲線上の金色の点をドラッグして \(k\) を選べます。`));
    const lg = (x) => Math.max(LOGF, Math.log10(Math.max(1e-300, x)));
    const f = L.fig(L.h('div', '', st.gc), { x: [0.3, NG + 0.7], y: [LOGF - 0.4, 1.8], aspect: 0.95, maxH: 330, xlabel: tx`\(i\)`, ylabel: tx`\(\log_{10}\)`, ticksX: [[1, '1'], [6, '6'], [12, '12'], [18, '18'], [24, '24']], ticksY: [[0, '0'], [-4, '−4'], [-8, '−8'], [-12, '−12']] });
    sv.s.forEach((x, i) => { const y = lg(x / s1); f.rect(i + 1 - 0.36, LOGF - 0.4, 0.72, y - LOGF + 0.4, { c: i < k ? 'c1' : 'muted', fill: i < k ? 'c1' : 'muted', fo: i < k ? 0.7 : 0.35, w: 0.6 }); });
    const err = L.seq(NG + 1, (j) => [j, lg(tailError(sv.s, j) / tot)]).filter((p) => p[0] >= 1);
    f.line(err, { c: 'c2', w: 2 });
    const ek = lg(tailError(sv.s, k) / tot);
    f.handle(k, ek, { c: 'hl', r: 7, axis: 'x', label: T('the number of terms k', '項の数 k'), bounds: [1, NG, LOGF - 0.4, 1.8], onDrag: (x) => { const kk = clamp(Math.round(x), 1, NG); if (kk !== st.cur.k) ctx.set('k', kk); } });
    L.legend(st.gc, [{ c: 'c1', kind: 'fill', label: T(tx`\(\sigma_i/\sigma_1\), kept`, tx`\(\sigma_i/\sigma_1\)（残す項）`) }, { c: 'muted', kind: 'fill', label: T('dropped', '捨てる項') }, { c: 'c2', label: T('relative error', '相対誤差') }]);
  }
  // a 2 x 2 x 2 array drawn as a cube: first index down, second across, third into the page
  const CV = (i, j, k) => [3.5 * j + 1.9 * k, -3.4 * i + 1.6 * k];
  function cube(host, t, title, s) {
    L.setText(L.h('p', 'lab-cap', host), title);
    const f = L.fig(L.h('div', '', host), { x: [-1.4, 6.9], y: [-4.9, 2.9], equal: true, axes: false, maxH: 300 });
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) {
      if (i === 0) f.seg(CV(0, j, k), CV(1, j, k), { c: 'muted', w: 1, op: k ? 0.45 : 0.8, dash: k ? '4 3' : false });
      if (j === 0) f.seg(CV(i, 0, k), CV(i, 1, k), { c: 'muted', w: 1, op: k ? 0.45 : 0.8, dash: k ? '4 3' : false });
      if (k === 0) f.seg(CV(i, j, 0), CV(i, j, 1), { c: 'muted', w: 1, op: 0.6 });
    }
    // back layer first, so the front corners sit on top
    for (const k of [1, 0]) for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      const a = t[i][j][k], p = CV(i, j, k), r = 0.18 + 0.72 * Math.sqrt(Math.min(1, Math.abs(a) / s)), tok = a >= 0 ? 'pos' : 'neg';
      if (Math.abs(a) > 1e-12) f.circle(p[0], p[1], r, { c: tok, fill: tok, fo: 0.5, w: 1.2 });
      else f.dot(p[0], p[1], { c: 'muted', r: 3 });
      f.text(p[0], p[1], tx`\(${nt(a, 2)}\)`, { dy: -(r * 26 + 6), small: true });
    }
    return f;
  }
  function drawTensor(ctx, st, eps) {
    const Te = Teps(eps);
    st.ga.replaceChildren(); st.gb.replaceChildren();
    cube(st.ga, Te, T(tx`\(T_\varepsilon=\tfrac1\varepsilon(e_1+\varepsilon e_2)^{\otimes3}-\tfrac1\varepsilon e_1^{\otimes3}\) at \(\varepsilon=${nt(eps, 3)}\): a sum of two simple tensors. Front face \(t_{ij1}\), back face \(t_{ij2}\).`, tx`\(\varepsilon=${nt(eps, 3)}\) での \(T_\varepsilon=\tfrac1\varepsilon(e_1+\varepsilon e_2)^{\otimes3}-\tfrac1\varepsilon e_1^{\otimes3}\)：二つの単純テンソルの和です。手前の面が \(t_{ij1}\)、奥の面が \(t_{ij2}\) です。`), 1);
    cube(st.gb, W3, T(tx`The limit \(W=e_{112}+e_{121}+e_{211}\): rank 3, so it is not a sum of two simple tensors, yet it is a limit of such sums.`, tx`極限 \(W=e_{112}+e_{121}+e_{211}\)：階数 3 なので二つの単純テンソルの和ではありませんが、そのような和の極限になっています。`), 1);
    const g = st.fe; if (!g) return;
    g.clear('over');
    const lx = Math.log10(eps);
    g.dot(lx, Math.log10(eps * Math.sqrt(3 + eps * eps)), { c: 'c1', r: 5, layer: 'over' });
    g.dot(lx, Math.log10((1 + eps * eps) ** 1.5 / eps), { c: 'c2', r: 5, layer: 'over' });
  }
  function drawBorder(ctx, st) {
    const c = st.cur;
    st.gc.replaceChildren();
    L.setText(L.h('p', 'lab-cap', st.gc), T(tx`As \(\varepsilon\to0\) the error \(\|T_\varepsilon-W\|=\varepsilon\sqrt{3+\varepsilon^2}\) (blue) goes to 0 while the size of the two terms, \((1+\varepsilon^2)^{3/2}/\varepsilon\) and \(1/\varepsilon\) (orange: the larger), blows up: they cancel ever more exactly. Drag the gold handle along \(\varepsilon\).`, tx`\(\varepsilon\to0\) のとき誤差 \(\|T_\varepsilon-W\|=\varepsilon\sqrt{3+\varepsilon^2}\)（青）は 0 に近づき、二つの項の大きさ \((1+\varepsilon^2)^{3/2}/\varepsilon\) と \(1/\varepsilon\)（オレンジは大きい方）は発散します。項どうしがますます精密に打ち消し合うのです。金色のハンドルで \(\varepsilon\) を動かせます。`));
    const x0 = Math.log10(0.02);
    const g = (st.fe = L.fig(L.h('div', '', st.gc), { x: [x0 - 0.05, 0.05], y: [-2.3, 2.3], aspect: 0.95, maxH: 330, xlabel: tx`\(\varepsilon\)`, ylabel: tx`\(\log_{10}\)`, ticksX: [[x0, '0.02'], [-1, '0.1'], [Math.log10(0.3), '0.3'], [0, '1']], ticksY: [[-2, '−2'], [-1, '−1'], [0, '0'], [1, '1'], [2, '2']] }));
    g.line(L.sample(x0, 0, 120, (x) => { const e = 10 ** x; return [x, Math.log10(e * Math.sqrt(3 + e * e))]; }), { c: 'c1', w: 2.4 });
    g.line(L.sample(x0, 0, 120, (x) => { const e = 10 ** x; return [x, Math.log10((1 + e * e) ** 1.5 / e)]; }), { c: 'c2', w: 2.2 });
    const lx = Math.log10(c.eps), ly = Math.log10(c.eps * Math.sqrt(3 + c.eps * c.eps));
    g.handle(lx, ly, { c: 'hl', r: 7, axis: 'x', label: T('the parameter epsilon', 'パラメータ ε'), bounds: [x0, 0, -2.3, 2.3], onDrag: (x) => { const e = Math.round(clamp(10 ** x, 0.02, 1) * 100) / 100; if (Math.abs(e - st.cur.eps) > 1e-9) ctx.set('eps', e); return [Math.log10(e), Math.log10(e * Math.sqrt(3 + e * e))]; } });
    L.legend(st.gc, [{ c: 'c1', label: tx`\(\|T_\varepsilon-W\|\)` }, { c: 'c2', label: T('size of the larger term', '大きい方の項の大きさ') }]);
  }

  D['mla-tensor-rank'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      ctx.host.replaceChildren(); st.fe = null;
      const c = (st.cur = rankState(v));
      const row = L.h('div', 'lab-row', ctx.host);
      st.ga = L.h('div', 'lab-col', row); st.gb = L.h('div', 'lab-col', row); st.gc = L.h('div', 'lab-col', row);
      const ah = L.h('div', '', ctx.host);
      if (c.mode === 0) {
        const { sv } = matrixSVD(c.mat), rk = numRank(sv), tot = Math.sqrt(sv.s.reduce((a, x) => a + x * x, 0));
        drawTarget(st); drawSum(st, c.k); drawSpectrum(ctx, st, c.k);
        let shown = c.k;
        st.anim = L.animator(ah, (dt, t, lab) => {
          const kk = Math.min(c.k, 1 + Math.floor(t / 0.45));
          if (kk !== shown) { shown = kk; drawSum(st, kk); }
          L.setText(lab, T(tx`\(k=${kk}\) of ${c.k} terms`, tx`\(${c.k}\) 項のうち \(k=${kk}\)`));
          return kk < c.k;
        }, { autoplay: false, once: true, initialT: 999, playLabel: T('Add the terms one by one', '項を一つずつ加える') });
        const { M } = matrixSVD(c.mat), direct = frob(msub(M, truncate(sv, c.k)));
        ctx.readout([
          { k: T(tx`rank of \(M\) (\(\sigma_i>10^{-9}\sigma_1\))`, tx`\(M\) の階数（\(\sigma_i>10^{-9}\sigma_1\)）`), v: c.mat === 2 ? T(tx`\(${rk}\) numerically, 24 exactly`, tx`数値的には \(${rk}\)、厳密には 24`) : tx`\(${rk}\)`, tone: 'key' },
          { k: tx`\(k\)`, v: tx`\(${c.k}\)` },
          { k: tx`\(\sigma_k,\ \sigma_{k+1}\)`, v: tx`\(${nt(sv.s[c.k - 1], 4)},\ ${c.k < NG ? nt(sv.s[c.k], 4) : '0'}\)` },
          { k: tx`\(\|M-M_k\|_F\)`, v: tx`\(${nt(direct, 4)}\)`, tone: 'key' },
          { k: tx`\(\sqrt{\sum_{i>k}\sigma_i^2}\)`, v: tx`\(${nt(tailError(sv.s, c.k), 4)}\)`, tone: 'good' },
          { k: T('relative error', '相対誤差'), v: tx`\(${nt(direct / tot, 4)}\)` },
        ], c.mat === 2
          ? T(tx`A Cauchy matrix \(1/(a_i+b_j)\) with distinct \(a_i\) and distinct \(b_j\) is invertible, so this \(M\) has rank 24, yet its singular values fall by about a factor 10 per term: a handful of simple tensors reproduce it to many digits.`, tx`\(a_i\) がすべて異なり \(b_j\) もすべて異なるコーシー行列 \(1/(a_i+b_j)\) は正則なので、この \(M\) の階数は 24 です。しかし特異値は 1 項ごとにおよそ 10 分の 1 になり、わずかな個数の単純テンソルで何桁も再現できます。`)
          : c.k >= rk
          ? T(tx`With \(k\ge\operatorname{rank}M=${rk}\) the sum is exact: \(M\) is a sum of ${rk} simple tensors and of no fewer.`, tx`\(k\ge\operatorname{rank}M=${rk}\) では和は厳密に \(M\) になります。\(M\) は ${rk} 個の単純テンソルの和で、それより少ない個数では書けません。`)
          : T(tx`No matrix of rank \(\le ${c.k}\) is closer to \(M\) than \(M_k\) (Eckart and Young); the error is exactly the tail of the singular values.`, tx`階数 \(${c.k}\) 以下の行列で \(M_k\) より \(M\) に近いものはありません（エッカート・ヤングの定理）。誤差は特異値の残りの部分にちょうど等しくなります。`));
      } else {
        drawBorder(ctx, st); drawTensor(ctx, st, c.eps);
        st.anim = L.animator(ah, (dt, t, lab) => {
          const s = Math.min(1, t / 3), e = 10 ** (Math.log10(c.eps) * s);
          drawTensor(ctx, st, e);
          L.setText(lab, tx`\(\varepsilon=${nt(e, 3)}\)`);
          return s < 1;
        }, { autoplay: false, once: true, initialT: 999, playLabel: T('Let epsilon shrink', 'ε を小さくする') });
        const Te = Teps(c.eps);
        ctx.readout([
          { k: tx`\(\varepsilon\)`, v: tx`\(${nt(c.eps, 3)}\)` },
          { k: tx`\(\|T_\varepsilon-W\|\)`, v: tx`\(${nt(tnorm(tadd(Te, W3, -1)), 4)}=\varepsilon\sqrt{3+\varepsilon^2}\)`, tone: 'key' },
          { k: T('coefficients', '係数'), v: tx`\(\pm1/\varepsilon=\pm${nt(1 / c.eps, 3)}\)` },
          { k: T(tx`hyperdeterminant of \(T_\varepsilon\)`, tx`\(T_\varepsilon\) の超行列式`), v: tx`\(${nt(hyperdet(Te), 4)}=\varepsilon^2\)` },
          { k: T(tx`hyperdeterminant of \(W\)`, tx`\(W\) の超行列式`), v: tx`\(${nt(hyperdet(W3), 3)}\)` },
          { k: T('ranks', '階数'), v: T(tx`\(\operatorname{rank}T_\varepsilon=2,\ \operatorname{rank}W=3,\ \underline{\operatorname{rank}}\,W=2\)`, tx`\(\operatorname{rank}T_\varepsilon=2,\ \operatorname{rank}W=3,\ \underline{\operatorname{rank}}\,W=2\)`), tone: 'good' },
        ], T(tx`For matrices the rank can only drop in a limit, so the set of rank \(\le r\) is closed. For tensors it is not: \(W\) has border rank 2 but rank 3, which is why a best rank-2 approximation of \(W\) does not exist.`, tx`行列では極限で階数は下がることしかないので、階数 \(r\) 以下の集合は閉じています。テンソルではそうではありません。\(W\) の境界階数は 2 ですが階数は 3 で、そのため \(W\) の最良の階数 2 近似は存在しません。`));
      }
    },
  };
})();
