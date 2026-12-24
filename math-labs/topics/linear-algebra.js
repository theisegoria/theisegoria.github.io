'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = window.LabDefs = window.LabDefs || {};
  const tx = String.raw, rad = (d) => d * Math.PI / 180;

  /* ---------- model (pure, checked by checks/linear-algebra.cjs) ---------- */
  // 3-vectors are [x, y, z]; a 3 x 3 matrix is its list of columns
  const dot = (u, w) => u[0] * w[0] + u[1] * w[1] + u[2] * w[2];
  const cross = (u, w) => [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const sub3 = (u, w) => [u[0] - w[0], u[1] - w[1], u[2] - w[2]];
  const add3 = (u, w, k = 1) => [u[0] + k * w[0], u[1] + k * w[1], u[2] + k * w[2]];
  const scale3 = (u, k) => [u[0] * k, u[1] * k, u[2] * k];
  const unit3 = (u) => { const l = Math.hypot(...u) || 1; return u.map((x) => x / l); };
  const mulV = (C, x) => add3(add3(scale3(C[0], x[0]), C[1], x[1]), C[2], x[2]);
  const mulM = (A, B) => B.map((c) => mulV(A, c));
  const det3 = ([u, w, z]) => dot(u, cross(w, z));
  const inv3 = (C) => { const d = det3(C), r = [cross(C[1], C[2]), cross(C[2], C[0]), cross(C[0], C[1])]; return [0, 1, 2].map((j) => [0, 1, 2].map((i) => r[i][j] / d)); };
  const I3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  // reduced row echelon form of a matrix given by columns: rows of the result and the pivot columns
  function rref(cols, eps = 1e-9) {
    const m = cols[0].length, n = cols.length, M = Array.from({ length: m }, (_, i) => cols.map((c) => c[i])), piv = [];
    let r = 0;
    for (let c = 0; c < n && r < m; c++) {
      let p = r; for (let i = r; i < m; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i;
      if (Math.abs(M[p][c]) < eps) continue;
      [M[r], M[p]] = [M[p], M[r]];
      const k = M[r][c]; for (let j = 0; j < n; j++) M[r][j] /= k;
      for (let i = 0; i < m; i++) if (i !== r) { const f = M[i][c]; for (let j = 0; j < n; j++) M[i][j] -= f * M[r][j]; }
      piv.push(c); r++;
    }
    return { M, piv };
  }
  const rank3 = (cols) => rref(cols).piv.length;
  // one kernel vector per free column
  function kernel(cols, eps = 1e-9) {
    const n = cols.length, { M, piv } = rref(cols, eps), free = Array.from({ length: n }, (_, j) => j).filter((j) => !piv.includes(j));
    return free.map((f) => { const x = Array(n).fill(0); x[f] = 1; piv.forEach((c, r) => { x[c] = -M[r][f] || 0; }); return x; });
  }
  // the lab's matrix A = [[a, c, p], [0, d, q], [0, 0, k]] by columns, at fraction s of the way from the identity
  const detCols = (v, s = 1) => {
    const m = (x, y) => x + (y - x) * s;
    return [[m(1, v.a), 0, 0], [m(0, v.c), m(1, v.d), 0], [m(0, v.p ?? 0), m(0, v.q ?? 0), m(1, v.k ?? 1)]];
  };
  // distinct eigenvalues of an upper triangular matrix with a basis of each eigenspace
  function eigenTri(C) {
    const lams = [];
    for (const l of [C[0][0], C[1][1], C[2][2]]) if (!lams.some((m) => Math.abs(m.l - l) < 1e-9)) lams.push({ l, alg: 0 });
    lams.forEach((m) => { m.alg = [C[0][0], C[1][1], C[2][2]].filter((x) => Math.abs(x - m.l) < 1e-9).length; m.basis = kernel(C.map((c, j) => c.map((x, i) => (i === j ? x - m.l : x)))).map(unit3); });
    return lams;
  }
  // least squares fit y = x0 + x1 t to (0, b1), (1, b2), (2, b3): A = [1 0; 1 1; 1 2], A^T A = [3 3; 3 5]
  function lsq(b) {
    const s0 = b[0] + b[1] + b[2], s1 = b[1] + 2 * b[2], x0 = (5 * s0 - 3 * s1) / 6, x1 = (s1 - s0) / 2;
    const p = [x0, x0 + x1, x0 + 2 * x1], e = b.map((y, i) => y - p[i]);
    return { x0, x1, p, e, atb: [s0, s1], e2: e.reduce((s, y) => s + y * y, 0) };
  }
  // 2 x 2 matrices are [m11, m12, m21, m22]
  const apply = (M, [x, y]) => [M[0] * x + M[1] * y, M[2] * x + M[3] * y];
  const mul2 = (A, B) => [A[0] * B[0] + A[1] * B[2], A[0] * B[1] + A[1] * B[3], A[2] * B[0] + A[3] * B[2], A[2] * B[1] + A[3] * B[3]];
  const det2 = (M) => M[0] * M[3] - M[1] * M[2];
  const inv2 = (M) => { const d = det2(M); return [M[3] / d, -M[1] / d, -M[2] / d, M[0] / d]; };
  const rot2 = (t) => [Math.cos(t), -Math.sin(t), Math.sin(t), Math.cos(t)];
  const symMat = (l1, l2, t) => mul2(mul2(rot2(t), [l1, 0, 0, l2]), rot2(-t));
  const svdMat = (s1, s2, al, be) => mul2(mul2(rot2(al), [s1, 0, 0, s2]), rot2(-be));
  // the maps of the change-of-basis lab, with their real eigenvectors where they exist
  const MAPS = [
    { M: [1.25, 0.75, 0.75, 1.25], name: ['stretch', '伸縮'], eig: [[2, [1, 1]], [0.5, [-1, 1]]] },
    { M: [0, 1, 0.5, 0.5], name: ['averaging', '平均'], eig: [[1, [1, 1]], [-0.5, [-2, 1]]] },
    { M: [1, 1, 0, 1], name: ['shear', 'せん断'], eig: [[1, [1, 0]]] },
    { M: [0, -1, 1, 0], name: ['quarter turn', '90度回転'], eig: [] },
  ];
  const inBasis = (M, P) => mul2(mul2(inv2(P), M), P);
  // rank-nullity: columns a1, a2, a3 with one or two of them dependent on the others, lifted out by delta
  const RN1 = [1.05, 0.05, 0.4], RN2 = [-0.3, 1.0, 0.25], RNW = scale3(unit3(cross(RN1, RN2)), 1.05);
  function rankMatrix(dep, al, be, de) {
    if (dep === 0) return [RN1, RN2, add3(add3(scale3(RN1, al), RN2, be), RNW, de)];
    return [RN1, add3(scale3(RN1, al), RN2, de), scale3(RN1, be)];
  }
  // Cayley-Hamilton: A = S M S^-1 with a fixed skew frame S; M has three real eigenvalues, a spiral, or a Jordan block
  const CHS = [unit3([1, 0.15, 0.25]), unit3([-0.35, 1, 0.2]), unit3([0.25, -0.3, 1])];
  function chMatrix(kind, l1, l2, l3) {
    const M = kind === 0 ? [[l1, 0, 0], [0, l2, 0], [0, 0, l3]] : kind === 1 ? [[l1, l2, 0], [-l2, l1, 0], [0, 0, l3]] : [[l1, 0, 0], [0.8, l1, 0], [0, 0, l3]];
    return mulM(mulM(CHS, M), inv3(CHS));
  }
  const trace3 = (A) => A[0][0] + A[1][1] + A[2][2];
  const minors3 = (A) => (trace3(A) ** 2 - trace3(mulM(A, A))) / 2;                     // sum of the principal 2 x 2 minors
  const charPoly = (A) => ({ t: trace3(A), s: minors3(A), d: det3(A) });                 // p(x) = x^3 - t x^2 + s x - d
  const adj3 = (A) => { const r = [cross(A[1], A[2]), cross(A[2], A[0]), cross(A[0], A[1])]; return [0, 1, 2].map((j) => [0, 1, 2].map((i) => r[i][j])); };
  (window.LabModels = window.LabModels || {})['linear-algebra'] = { dot, cross, mulV, mulM, det3, inv3, rref, rank3, kernel, detCols, eigenTri, lsq, apply, mul2, det2, inv2, symMat, svdMat, MAPS, inBasis, rankMatrix, chMatrix, charPoly, adj3, trace3 };
  if (!L.fig) return; // model-only load (checks)

  /* ---------- shared drawing ---------- */
  const circle = (n = 180) => L.seq(n + 1, (i) => [Math.cos(L.TAU * i / n), Math.sin(L.TAU * i / n)]);
  const matT = (M, d = 2) => `\\begin{pmatrix}${fmt(M[0], d)}&${fmt(M[1], d)}\\\\${fmt(M[2], d)}&${fmt(M[3], d)}\\end{pmatrix}`;
  const z0 = (x) => (Math.abs(x) < 5e-10 ? 0 : x);
  // The image of the integer grid under a 2x2 matrix, behind everything.
  // Dark plates need a brighter grid: thin blue lines at 0.28 vanish on near-black.
  const isDark = () => { const p = L.colours().plate; return 0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2] < 128; };
  function grid(f, M, range = 4, o = {}) {
    const dk = isDark(), k = o.k ?? 1, opMinor = (dk ? 0.5 : 0.28) * k, opAxis = (dk ? 0.8 : 0.55) * k, wMinor = dk ? 1.1 : 0.9;
    for (let i = -range; i <= range; i++) {
      f.line([apply(M, [-range, i]), apply(M, [range, i])], { c: o.c || 'c1', w: i === 0 ? 1.4 : wMinor, op: i === 0 ? opAxis : opMinor, layer: 'under' });
      f.line([apply(M, [i, -range]), apply(M, [i, range])], { c: o.c || 'c1', w: i === 0 ? 1.4 : wMinor, op: i === 0 ? opAxis : opMinor, layer: 'under' });
    }
  }
  // containers built once per lab: 3D or main figure on the left, a panel on the right, then a play bar and the legend
  function frame(ctx, cap1, cap2, wide = true) {
    const st = ctx.state;
    if (!st.frame || !st.frame.isConnected) {
      st.anim?.stop(); st.anim = null; ctx.host.replaceChildren();
      st.frame = L.h('div', '', ctx.host);
      const row = L.h('div', 'lab-row' + (wide ? ' is-wide' : ''), st.frame);
      st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
      st.cap1 = L.h('p', 'lab-cap', st.c1, cap1); st.v3 = L.h('div', '', st.c1);
      st.cap2 = L.h('p', 'lab-cap', st.c2, cap2); st.g2 = L.h('div', '', st.c2);
      st.bar = L.h('div', '', st.frame); st.leg = L.h('div', '', st.frame);
    }
    return st;
  }
  // orthographic view of 3D points for the no-3D fallbacks: camera position (looking at target), z up
  function ortho(cam, target) {
    const F = unit3(sub3(target, cam)), R = unit3(cross(F, [0, 0, 1])), U = cross(R, F);
    return { P: (q) => [dot(q, R), dot(q, U)], depth: (q) => dot(q, F) };
  }
  function orthoFig(host, pts, O, maxH = 400) {
    const xs = pts.map((q) => O.P(q)[0]), ys = pts.map((q) => O.P(q)[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), m = 0.12 * Math.max(x1 - x0, y1 - y0);
    return L.fig(host, { axes: false, grid: false, equal: true, x: [x0 - m, x1 + m], y: [y0 - m, y1 + m], maxH });
  }
  // the camera steps back when the figure outgrows its frame, follows its middle and returns when it shrinks; the reader's angle is kept
  function fitCamera(S, st, k, mid) {
    const c = S.controls, t = c.target;
    if (!st.fit) {
      st.fit = { k: 1, home: t.toArray(), max: c.maxDistance };
      S.wrap.querySelector('.lab3d-reset')?.addEventListener('click', () => { const { k: k0, mid: m0 } = st.fit; st.fit.k = 1; fitCamera(S, st, k0, m0); });
    }
    const f = k / st.fit.k, to = mid || st.fit.home; st.fit.k = k; st.fit.mid = to;
    if (Math.abs(f - 1) < 1e-4 && Math.hypot(...sub3(to, t.toArray())) < 1e-4) return;
    c.maxDistance = st.fit.max * Math.max(1, k);
    S.camera.position.sub(t).multiplyScalar(f); t.set(...to); S.camera.position.add(t); c.update(); S.invalidate();
  }
  const easeIO = (s) => (s < 0.5 ? 2 * s * s : 1 - 2 * (1 - s) ** 2);
  const CUBE_FACES = [[0, 2, 3, 1], [4, 5, 7, 6], [0, 1, 5, 4], [2, 6, 7, 3], [0, 4, 6, 2], [1, 3, 7, 5]];
  const CUBE_EDGES = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const corners = ([u, w, z]) => L.seq(8, (n) => { const i = n & 1, j = (n >> 1) & 1, l = (n >> 2) & 1; return [0, 1, 2].map((r) => i * u[r] + j * w[r] + l * z[r]); });
  // the image of the unit cube as a solid: translucent faces, drawn edges; .shape(cols, origin) moves it
  function cubeMesh(S, c, o = {}) {
    const THREE = S.THREE, geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(108), 3));
    const mat = S.mat(c, { opacity: o.opacity ?? 0.36, rough: 0.35, coat: 0.5 }), mesh = new THREE.Mesh(geo, mat); S.add(mesh);
    const edges = CUBE_EDGES.map(() => S.tube([[0, 0, 0], [0, 0, 0.01]], { c: o.edge || c, r: o.r ?? 0.011, radial: 8 })), knobs = S.points(L.seq(8, () => [0, 0, 0]), { max: 8, r: o.r ?? 0.011, c: o.edge || c });
    edges.forEach((e) => { e.castShadow = true; });
    return { mesh, mat, edges, knobs, tone(k) { mat.color.copy(S.colour(k)); edges.forEach((e) => e.material.color.copy(S.colour(k))); knobs.material.color.copy(S.colour(k)); },
      shape(C, org = [0, 0, 0]) {
        const P = corners(C).map((p) => add3(p, org)), pos = geo.attributes.position.array; let i = 0;
        CUBE_FACES.forEach((q) => [q[0], q[1], q[2], q[0], q[2], q[3]].forEach((n) => { pos[i++] = P[n][0]; pos[i++] = P[n][1]; pos[i++] = P[n][2]; }));
        geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere(); geo.computeBoundingBox();
        CUBE_EDGES.forEach(([a, b], n) => { const on = Math.hypot(...sub3(P[a], P[b])) > 1e-4; edges[n].visible = on; if (on) edges[n].update([P[a], P[b]]); });
        knobs.update(P); return P;
      } };
  }

  /* ---------- 1. basis and coordinates ---------- */
  D.basis = {
    render(ctx, v) {
      const { a, b, c, d } = v, det = a * d - b * c, singular = Math.abs(det) < 1e-9;
      const f = L.fig(ctx.host, { x: [-2.6, 2.6], y: [-2.2, 2.4], equal: true, maxH: 480 });
      grid(f, [a, c, b, d], 5);
      if (!singular) {
        const al = (d - c) / det, be = (a - b) / det, p1 = [al * a, al * b];   // the coordinate path: al b1, then be b2
        f.line([[0, 0], p1], { c: 'c2', w: 2, dash: '5 4' });
        f.line([p1, [1, 1]], { c: 'c3', w: 2, dash: '5 4' });
        // each count stands beside the middle of the part of its step that lies inside the frame
        const mid = (p, q) => { let t0 = 0, t1 = 1; [[p[0], q[0], -2.4, 2.4], [p[1], q[1], -1.95, 2.15]].forEach(([u, w, lo, hi]) => { if (Math.abs(w - u) < 1e-9) return; const g = (lo - u) / (w - u), h = (hi - u) / (w - u); t0 = Math.max(t0, Math.min(g, h)); t1 = Math.min(t1, Math.max(g, h)); }); const t = (t0 + t1) / 2; return t1 - t0 > 0.02 ? [p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])] : null; };
        const beside = (p, q, away, text, c) => { const m = mid(p, q); if (!m) return; let n = [-(q[1] - p[1]), q[0] - p[0]]; const l = Math.hypot(...n) || 1, k = (m[0] - away[0]) * n[0] + (m[1] - away[1]) * n[1] < 0 ? -1 : 1; n = n.map((x) => k * x / l); f.text(m[0], m[1], text, { c, dx: 13 * n[0], dy: 5 - 15 * n[1], anchor: n[0] > 0.45 ? 'start' : n[0] < -0.45 ? 'end' : 'middle', small: true }); };
        if (Math.abs(al) > 0.02) beside([0, 0], p1, [1, 1], tx`\(${fmt(al, 2)}\,b_1\)`, 'c2');
        if (Math.abs(be) > 0.02) beside(p1, [1, 1], [0, 0], tx`\(${fmt(be, 2)}\,b_2\)`, 'c3');
      }
      f.arrow([0, 0], [a, b], { c: 'c2', w: 3 });
      f.arrow([0, 0], [c, d], { c: 'c3', w: 3 });
      f.arrow([0, 0], [1, 1], { c: 'hl', w: 3 });
      f.text(1, 1, tx`\(v\)`, { dx: 12, dy: -6 });
      f.handle(a, b, { c: 'c2', label: T('First basis vector', '第1基底ベクトル'), snap: 0.1, bounds: [-2, 2, -2, 2], onDrag: (x, y) => { ctx.set('a', x, true); ctx.set('b', y); } });
      f.handle(c, d, { c: 'c3', label: T('Second basis vector', '第2基底ベクトル'), snap: 0.1, bounds: [-2, 2, -2, 2], onDrag: (x, y) => { ctx.set('c', x, true); ctx.set('d', y); } });
      // the names stand past the tips, along the vectors
      [[a, b, tx`\(b_1\)`, 'c2'], [c, d, tx`\(b_2\)`, 'c3']].forEach(([x, y, t, k]) => { const l = Math.hypot(x, y), u = l > 1e-9 ? [x / l, y / l] : [0.7, 0.7]; f.text(x, y, t, { c: k, dx: 21 * u[0], dy: 5 - 21 * u[1] }); });
      L.legend(ctx.host, [{ c: 'c1', label: T('grid of the new basis', '新しい基底の格子') }, { c: 'hl', label: T(tx`the fixed vector \(v=(1,1)\)`, tx`固定したベクトル \(v=(1,1)\)`) }, { c: 'c2', dash: true, label: T(tx`steps along \(b_1\)`, tx`\(b_1\) に沿った移動`) }, { c: 'c3', dash: true, label: T(tx`steps along \(b_2\)`, tx`\(b_2\) に沿った移動`) }]);
      ctx.readout(singular
        ? [{ k: tx`\(\det B\)`, v: '0', tone: 'warn' }, { k: T('coordinates', '座標'), v: T('not unique, or none', '一意でないか存在しない'), tone: 'warn' }]
        : [{ k: tx`\([v]_B\)`, v: `(${fmt(z0((d - c) / det), 3)}, ${fmt(z0((a - b) / det), 3)})`, tone: 'key' }, { k: tx`\(\det B\)`, v: fmt(det) }],
      singular ? T(tx`\(b_1\) and \(b_2\) lie on one line, so their combinations fill only that line and most vectors have no coordinates at all.`, tx`\(b_1\) と \(b_2\) が1本の直線上にあるので、その組み合わせはその直線しか埋めず、ほとんどのベクトルには座標がありません。`)
        : T(tx`The arrow \(v\) never moves; only its description changes. Lengthening \(b_1\) shortens the first coordinate, because fewer steps are needed.`, tx`矢印 \(v\) は動きません。変わるのはその表し方だけです。\(b_1\) を長くすると、必要な歩数が減るので第1座標は小さくなります。`));
    },
  };

  /* ---------- 2. determinant as signed volume, and the eigen-directions of the same map ---------- */
  const EIG_C = ['c2', 'c3', 'c4'];
  // one entry per independent eigen-direction, in the order a, d, k
  const eigDirs = (C) => eigenTri(C).flatMap((m) => m.basis.map((u) => ({ l: m.l, u: u[2] < -1e-9 || (Math.abs(u[2]) < 1e-9 && u[1] < 0) ? scale3(u, -1) : u })));
  D.det = {
    three: true,
    render(ctx, v) {
      const DUR = 1.8, eig = Math.round(v.show ?? 0) === 1;
      const st = frame(ctx, '', T(tx`The floor face from above. The \(2\times2\) block sends the unit square to the parallelogram spanned by \(Ae_1\) and \(Ae_2\), of area \(|ad|\).`, tx`上から見た底面です。\(2\times2\) の区画が単位正方形を \(Ae_1\) と \(Ae_2\) の張る平行四辺形に移し、その面積は \(|ad|\) です。`));
      L.setText(st.cap1, eig ? T(tx`The same map, seen along its eigen-directions. Each colored line is carried into itself: the thin arrow is a unit vector \(u\) on it, the thick one its image \(Au=\lambda u\).`, tx`同じ写像を固有方向に沿って見た図です。色の付いた直線はどれもそれ自身に移ります。細い矢印は直線上の単位ベクトル \(u\)、太い矢印はその像 \(Au=\lambda u\) です。`)
        : T(tx`The unit cube (gray) and its image, the solid spanned by the columns \(Ae_1,Ae_2,Ae_3\). Drag the three tips; drag elsewhere to turn the view.`, tx`単位立方体（灰色）とその像、列 \(Ae_1,Ae_2,Ae_3\) の張る立体です。3つの先端をドラッグでき、それ以外の場所をドラッグすると視点が回ります。`));
      st.anim?.stop();
      st.g2.replaceChildren(); st.bar.replaceChildren(); st.leg.replaceChildren();
      const cols = detCols(v), det = det3(cols), base = v.a * v.d, rank = rank3(cols), dirs = eigDirs(cols);
      // 2D: the floor face
      const f = L.fig(st.g2, { x: [-2.8, 2.8], y: [-2.3, 2.3], equal: true, maxH: 400 });
      L.seq(9, (i) => i - 4).forEach((i) => {
        f.line([[-4, i], [4, i]], { c: 'muted', w: 0.8, op: 0.22, layer: 'under' });
        f.line([[i, -4], [i, 4]], { c: 'muted', w: 0.8, op: 0.22, layer: 'under' });
      });
      f.poly([[0, 0], [1, 0], [1, 1], [0, 1]], { c: 'muted', fo: 0.04, dash: '4 4', w: 1.1, layer: 'under' });
      const draw2d = (s) => {
        f.clear('main');
        const Ms = [1 + (v.a - 1) * s, v.c * s, 0, 1 + (v.d - 1) * s], dt = Ms[0] * Ms[3];
        L.seq(11, (i) => i - 5).forEach((i) => { f.line([apply(Ms, [-5, i]), apply(Ms, [5, i])], { c: 'c1', w: 0.9, op: isDark() ? 0.45 : 0.26 }); f.line([apply(Ms, [i, -5]), apply(Ms, [i, 5])], { c: 'c1', w: 0.9, op: isDark() ? 0.45 : 0.26 }); });
        if (eig) dirs.forEach((e, i) => { if (Math.abs(e.u[2]) < 1e-9) { f.line([scale3(e.u, -5), scale3(e.u, 5)].map((q) => [q[0], q[1]]), { c: EIG_C[i], w: 1.8, dash: '7 5' }); } });
        f.poly([[0, 0], [1, 0], [1, 1], [0, 1]].map((p) => apply(Ms, p)), { c: dt < -1e-9 ? 'c2' : 'c1', fo: 0.26, w: 2 });
        f.arrow([0, 0], apply(Ms, [1, 0]), { c: eig ? 'ink' : 'c2', w: 2.8 });
        f.arrow([0, 0], apply(Ms, [0, 1]), { c: eig ? 'ink' : 'c3', w: 2.8 });
        const cen = apply(Ms, [0.5, 0.5]);
        if (Math.abs(dt) > 0.2) f.text(cen[0], cen[1], `${T('area', '面積')} ${fmt(Math.abs(dt), 2)}`, { dy: 4, layer: 'main', small: true });
      };
      f.handle(v.a, 0, { c: 'c2', axis: 'x', snap: 0.1, bounds: [-2, 2, 0, 0], label: T('Tip of the first column', '第1列の先端'), onDrag: (x) => ctx.set('a', x) });
      f.handle(v.c, v.d, { c: 'c3', snap: 0.1, bounds: [-2, 2, -2, 2], label: T('Tip of the second column', '第2列の先端'), onDrag: (x, y) => { ctx.set('c', x, true); ctx.set('d', y); } });
      const frameAt = (s) => { draw2d(s); st.e = s; st.shape3d?.(s); };
      st.anim = L.animator(st.bar, (dt, t, label) => {
        const s = Math.min(1, t / DUR), e = easeIO(s);
        frameAt(e);
        L.setText(label, e < 1 ? T(tx`from \(I\) to \(A\), ${Math.round(e * 100)}%`, tx`\(I\) から \(A\) へ ${Math.round(e * 100)}%`) : '');
        return s < 1;
      }, { autoplay: false, once: true, duration: DUR, initialT: DUR, playLabel: T('Turn the cube into its image', '立方体を像に変える') });
      const neg = det < -1e-9, ev = [v.a, v.d, v.k];
      L.legend(st.leg, eig
        ? [...dirs.map((e, i) => ({ c: EIG_C[i], label: tx`\(\lambda=${fmt(e.l, 2)}\)` })), { kind: 'fill', c: neg ? 'c2' : 'c1', label: T('image of the unit cube', '単位立方体の像') }]
        : [{ kind: 'fill', c: neg ? 'c2' : 'c1', label: neg ? T('image of the unit cube, orientation reversed', '単位立方体の像（向きが反転）') : T('image of the unit cube', '単位立方体の像') }, { c: 'c2', label: tx`\(Ae_1\)` }, { c: 'c3', label: tx`\(Ae_2\)` }, { c: 'c4', label: T(tx`\(Ae_3\), at height \(k\) above the floor`, tx`\(Ae_3\)（床からの高さ \(k\)）`) }]);
      ctx.readout(eig ? [
        { k: tx`\(\det A=\lambda_1\lambda_2\lambda_3\)`, v: fmt(z0(det)), tone: 'key' }, { k: T('eigenvalues', '固有値'), v: ev.map((x) => fmt(x, 2)).join(', ') },
        { k: tx`\(\operatorname{tr}A=\lambda_1+\lambda_2+\lambda_3\)`, v: fmt(ev[0] + ev[1] + ev[2]) }, { k: T('independent eigen-directions', '独立な固有方向の数'), v: String(dirs.length), tone: dirs.length < 3 ? 'warn' : 'good' },
      ] : [
        { k: tx`\(\det A=adk\)`, v: fmt(z0(det)), tone: 'key' }, { k: T(tx`base area \(|ad|\)`, tx`底面積 \(|ad|\)`), v: fmt(Math.abs(base)) }, { k: T(tx`height \(|k|\)`, tx`高さ \(|k|\)`), v: fmt(Math.abs(v.k)) },
        { k: T('rank', '階数'), v: String(rank), tone: rank < 3 ? 'warn' : undefined }, { k: T('orientation', '向き'), v: neg ? T('reversed', '反転') : det > 1e-9 ? T('kept', '保存') : T('collapsed', '潰れる') },
      ], eig ? (dirs.length < 3 ? T('Two equal diagonal entries have merged their eigen-directions: there are not enough of them for a basis, and the matrix cannot be diagonalized.', '等しい対角成分の固有方向が重なりました。基底を作るには足りず、この行列は対角化できません。')
        : T(tx`Along its three eigen-directions the map only stretches, by \(\lambda_1\), \(\lambda_2\) and \(\lambda_3\), so volumes are multiplied by their product: that is \(\det A\) again.`, tx`3つの固有方向に沿っては、写像は \(\lambda_1\)、\(\lambda_2\)、\(\lambda_3\) 倍に伸縮するだけです。したがって体積はその積の倍になり、これは \(\det A\) です。`))
        : rank < 3 ? T('A zero factor flattens the solid: the volume is zero and the columns span only a plane or a line.', '因子が1つでも 0 だと立体は潰れます。体積は 0 で、列は平面か直線しか張りません。')
          : T(tx`Moving the top vector sideways (\(p\) and \(q\)) shears the solid without changing its volume: base and height stay the same.`, tx`上のベクトルを横に動かす（\(p\) と \(q\)）と立体はせん断されますが、底面と高さが変わらないので体積も変わりません。`));
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.82, maxH: 460, camera: [4.05, -3.95, 2.75], target: [0.6, 0.35, 0.5], fov: 31,
        init(S) {
          st.flat = false;
          S.floor({ size: 2.5, n: 10, z: -0.014 });          // just under the plane z = 0, so the axes that lie in it stay whole
          S.axes({ len: 1.85, negFrac: 0.2, r: 0.008 });
          const P = corners(I3); S.lines(CUBE_EDGES.map(([i, j]) => [P[i], P[j]]), { c: 'muted', opacity: 0.85, w: 1.5 });
          st.cube = cubeMesh(S, 'c1', { opacity: 0.28 });
          st.drop = S.lines([[[0, 0, 0], [0, 0, 0]]], { c: 'c4', opacity: 0.8 });
          st.ar = ['c2', 'c3', 'c4'].map((c) => S.arrow([0, 0, 0], [1, 0, 0], { c, r: 0.03 }));
          const snap = (x, lo, hi) => L.clamp(Math.round(x * 10) / 10, lo, hi);
          st.h = [
            S.handle([1, 0, 0], { c: 'c2', r: 0.075, plane: [[0, 0, 1], [0, 0, 0]], onDrag: (q) => { const a = snap(q.x, -2, 2); ctx.set('a', a); return [a, 0, 0]; } }),
            S.handle([0, 1, 0], { c: 'c3', r: 0.075, plane: [[0, 0, 1], [0, 0, 0]], onDrag: (q) => { const c = snap(q.x, -2, 2), d = snap(q.y, -2, 2); ctx.set('c', c, true); ctx.set('d', d); return [c, d, 0]; } }),
            S.handle([0, 0, 1], { c: 'c4', r: 0.075, plane: [[0, 0, 1], [0, 0, 1]], onDrag: (q) => { const p = snap(q.x, -1.5, 1.5), qq = snap(q.y, -1.5, 1.5); ctx.set('p', p, true); ctx.set('q', qq); return [p, qq, st.v.k]; } }),
          ];
          st.names = EIG_C.map((c, i) => S.label(tx`\(Ae_${i + 1}\)`, [0, 0, 0], { c, to: [0, 0, 0] }));
          st.kLab = S.label(tx`\(k\)`, [0, 0, 0.5], { c: 'c4' });
          st.volLab = S.label('', [0.5, 0.5, 0.5], { align: 'middle', to: [0.5, 0.5, 0.5] });
          // eigen-directions: a rod, a thin unit vector and its thick image
          st.rods = EIG_C.map((c) => { const m = S.tube([[0, 0, 0], [0, 0, 0.01]], { c, r: 0.0095 }); m.castShadow = false; return m; });
          st.unit = EIG_C.map(() => S.arrow([0, 0, 0], [1, 0, 0], { c: 'ink', r: 0.014 }));
          st.img = EIG_C.map((c) => S.arrow([0, 0, 0], [1, 0, 0], { c, r: 0.032 }));
          st.shape3d = (s) => {
            const w = st.v, on = Math.round(w.show ?? 0) === 1, C = detCols(w, s), dt = det3(C);
            const Pc = st.cube.shape(C); st.cube.tone(dt < -1e-9 ? 'c2' : 'c1');
            C.forEach((c, i) => { const vis = !on && Math.hypot(...c) > 1e-6; st.ar[i].visible = vis; if (vis) st.ar[i].set([0, 0, 0], c); st.h[i].enable(!on); st.h[i].at(c); st.names[i].show(!on); st.names[i].set(add3(c, i === 2 ? [0.1, 0, 0.22] : i === 1 ? [0.05, 0.2, 0.1] : [0.16, -0.1, 0.02])).point(c); });
            st.h[2].setPlane([0, 0, 1], [0, 0, C[2][2]]);
            st.drop.update(on ? [] : [[C[2], [C[2][0], C[2][1], 0]]]);
            st.kLab.show(!on && Math.abs(C[2][2]) > 0.25); st.kLab.set([C[2][0] + 0.06, C[2][1], C[2][2] / 2]);
            const E = on ? eigDirs(detCols(w)) : [];
            st.rods.forEach((m, i) => {
              const e = E[i], lam = e ? 1 + (e.l - 1) * s : 0; m.visible = !!e; st.unit[i].visible = !!e; st.img[i].visible = !!e && Math.abs(lam) > 0.03;
              if (!e) return;
              m.update([scale3(e.u, -1.45), scale3(e.u, 2.05)]); st.unit[i].set([0, 0, 0], e.u); if (st.img[i].visible) st.img[i].set([0, 0, 0], scale3(e.u, lam));
            });
            if (on) E.forEach((e, i) => { st.names[i].show(true); const g = dot(e.u, S.camera.position.toArray()) >= 0 ? 1.9 : -1.32; st.names[i].set(add3(scale3(e.u, g), [0.16, 0.05, g > 0 ? 0.14 : 0.2]), tx`\(\lambda=${fmt(e.l, 2)}\)`).point(scale3(e.u, g)); });
            else st.names.forEach((n, i) => n.set(undefined, tx`\(Ae_${i + 1}\)`));
            const cen = Pc.reduce((acc, q) => acc.map((x, i) => x + q[i] / 8), [0, 0, 0]);
            // the volume is named above the solid, clear of its edges, with a leader to its middle
            const top = Math.max(...Pc.map((q) => q[2]), 0.25), hi = Pc.filter((q) => q[2] > top - 0.02), over = hi.length ? hi.reduce((acc, q) => acc.map((x, i) => x + q[i] / hi.length), [0, 0, 0]) : cen;
            st.volLab.show(!on); st.volLab.set([over[0], over[1], top + 0.3], tx`\(\det=${fmt(z0(dt), 2)}\)`).point(cen);
            const box = [0, 1, 2].map((i) => [Math.min(...Pc.map((q) => q[i]), 0), Math.max(...Pc.map((q) => q[i]), 1)]), mid = box.map(([lo, hi]) => (lo + hi) / 2);
            fitCamera(S, st, L.clamp(Math.hypot(...box.map(([lo, hi]) => (hi - lo) / 2)) / 1.3, 0.9, 3), mid);
            S.invalidate();
          };
        },
        update(S, vv) { st.v = vv; st.shape3d(st.e ?? 1); },
        fallback() {
          st.flat = true; st.shape3d = null; st.v3.replaceChildren();
          L.setText(st.cap1, eig ? T(tx`The image of the unit cube and the eigen-directions of \(A\), in a fixed oblique view.`, tx`単位立方体の像と \(A\) の固有方向を、固定した斜めの視点から描いています。`) : T(tx`The unit cube (gray, dashed) and its image, the solid spanned by \(Ae_1,Ae_2,Ae_3\), in a fixed oblique view.`, tx`単位立方体（灰色の破線）とその像、\(Ae_1,Ae_2,Ae_3\) の張る立体を、固定した斜めの視点から描いています。`));
          const O = ortho([4.0, -4.3, 3.0], [0.3, 0.25, 0.42]), C = detCols(v), Pc = corners(C), U = corners(I3), ax = [[2.2, 0, 0], [0, 2.2, 0], [0, 0, 2.2]];
          const g = orthoFig(st.v3, [...Pc, ...U, ...ax, [-0.6, 0, 0], [0, -0.6, 0]], O);
          ax.forEach((a, i) => { g.arrow(O.P(a.map((x) => -0.3 * x)), O.P(a), { c: 'muted', w: 1, op: 0.7 }); g.text(...O.P(a), `\\(${'xyz'[i]}\\)`, { c: 'muted', dx: 9, small: true }); });
          CUBE_EDGES.forEach(([i, j]) => g.line([O.P(U[i]), O.P(U[j])], { c: 'muted', w: 1, dash: '3 3', op: 0.8 }));
          CUBE_FACES.map((fc) => ({ fc, d: fc.reduce((acc, k) => acc + O.depth(Pc[k]), 0) })).sort((p1, p2) => p2.d - p1.d).forEach(({ fc }) => g.poly(fc.map((k) => O.P(Pc[k])), { c: neg ? 'c2' : 'c1', fo: 0.16, w: 1.1 }));
          if (eig) dirs.forEach((e, i) => { g.line([O.P(scale3(e.u, -1.7)), O.P(scale3(e.u, 1.9))], { c: EIG_C[i], w: 1.4, dash: '6 4' }); g.arrow(O.P([0, 0, 0]), O.P(scale3(e.u, e.l)), { c: EIG_C[i], w: 3 }); g.text(...O.P(scale3(e.u, 1.9)), tx`\(\lambda=${fmt(e.l, 2)}\)`, { c: EIG_C[i], small: true, dx: 6, dy: -6, anchor: 'start' }); });
          else {
            g.line([O.P(C[2]), O.P([C[2][0], C[2][1], 0])], { c: 'c4', w: 1.2, dash: '4 3' });
            EIG_C.forEach((c, i) => { if (Math.hypot(...C[i]) > 1e-6) { g.arrow(O.P([0, 0, 0]), O.P(C[i]), { c, w: 2.6 }); g.text(...O.P(C[i]), tx`\(Ae_${i + 1}\)`, { c, dx: 8, dy: -8, small: true, anchor: 'start' }); } });
          }
        },
      });
      st.v = v;
    },
  };

  /* ---------- 3. eigenvectors and iteration (symmetric 2 x 2) ---------- */
  D.eigen = {
    render(ctx, v) {
      const q = rad(v.angle), co = Math.cos(q), si = Math.sin(q), n = Math.round(v.n), M = symMat(v.l1, v.l2, q), A = (p) => apply(M, p);
      const pts = []; let p = [-0.35, 1];
      for (let i = 0; i <= n; i++) { pts.push(p); p = A(p); }
      const ext = Math.max(1.42, 1.18 * Math.abs(v.l1), 1.18 * Math.abs(v.l2), ...pts.map(([x, y]) => 1.12 * Math.max(Math.abs(x), Math.abs(y) / 0.8)));
      const f = L.fig(ctx.host, { x: [-ext, ext], y: [-ext * 0.8, ext * 0.8], equal: true });
      f.line([[-ext * 3 * co, -ext * 3 * si], [ext * 3 * co, ext * 3 * si]], { c: 'c2', w: 1.5, dash: '6 5', op: 0.85 });
      f.line([[ext * 3 * si, -ext * 3 * co], [-ext * 3 * si, ext * 3 * co]], { c: 'c3', w: 1.5, dash: '6 5', op: 0.85 });
      const ring = circle();
      f.line(ring, { c: 'muted', w: 1, dash: '3 4', op: 0.6 });
      f.poly(ring.map(A), { c: 'c1', fo: 0.08, w: 1.6 });
      // each arrow stops at the rim of the next dot, so its head stays visible; very short steps keep only the line
      const px = (i) => [f.X(pts[i][0]), f.Y(pts[i][1])];
      for (let i = 0; i < pts.length - 1; i++) {
        const A0 = px(i), B0 = px(i + 1), l = Math.hypot(B0[0] - A0[0], B0[1] - A0[1]), op = 0.5 + 0.5 * (i + 1) / pts.length;
        if (l < 17) { f.seg(pts[i], pts[i + 1], { c: 'hl', w: 1.8, op }); continue; }
        const at = (d) => { const t = d / l; return [pts[i][0] + t * (pts[i + 1][0] - pts[i][0]), pts[i][1] + t * (pts[i + 1][1] - pts[i][1])]; };
        f.arrow(at(5), at(l - 6), { c: 'hl', w: 1.9, op });
      }
      // label v and the last point always; intermediate points only when they sit clear of the previous label
      const name = (i) => (i === 0 ? tx`\(v\)` : i === 1 ? tx`\(Av\)` : tx`\(A^{${i}}v\)`);
      let lastLab = null;
      pts.forEach((pp, i) => {
        f.dot(pp[0], pp[1], { c: 'hl', r: i === 0 ? 5 : 4 });
        const q0 = px(i), far = !lastLab || Math.hypot(q0[0] - lastLab[0], q0[1] - lastLab[1]) > 34;
        if (i === 0 || i === pts.length - 1 || far) {
          const flip = i === pts.length - 1 && i > 0 && !far;
          f.text(pp[0], pp[1], name(i), { dx: flip ? -11 : 11, dy: flip ? 17 : -9, anchor: flip ? 'end' : 'start', small: true });
          lastLab = q0;
        }
      });
      // a name stands beside its line, square to it, on the upper side unless that runs out of the frame
      const tag = (x, y, s, c) => { const l = Math.hypot(x, y) || 1; let u = [-y / l, x / l]; if (u[1] < 0 || (u[1] < 1e-9 && u[0] < 0)) u = [-u[0], -u[1]]; if (u[0] * x > 0 && Math.abs(x) > 0.62 * ext) u = [-u[0], -u[1]]; f.text(x, y, s, { c, dx: 12 * u[0], dy: 5 - 14 * u[1], anchor: u[0] > 0.3 ? 'start' : u[0] < -0.3 ? 'end' : 'middle' }); };
      const lim = Math.min(0.8 / Math.max(1e-6, Math.abs(si)), 1 / Math.max(1e-6, Math.abs(co))) * ext * 0.86, lim2 = Math.min(0.8 / Math.max(1e-6, Math.abs(co)), 1 / Math.max(1e-6, Math.abs(si))) * ext * 0.86;
      const room = (x, y) => Math.min(...pts.map((_, i) => { const q0 = px(i); return Math.hypot(q0[0] - f.X(x), q0[1] - f.Y(y)); }));
      const pick = (first, x, y) => (room(first * x, first * y) < 70 && room(-first * x, -first * y) > room(first * x, first * y) ? -first : first);
      const e1 = pick(si >= 0 ? 1 : -1, lim * co, lim * si), e2 = pick(co >= 0 ? -1 : 1, lim2 * si, -lim2 * co);
      tag(e1 * lim * co, e1 * lim * si, tx`\(\lambda_1=${fmt(v.l1, 2)}\)`, 'c2');
      tag(e2 * lim2 * si, -e2 * lim2 * co, tx`\(\lambda_2=${fmt(v.l2, 2)}\)`, 'c3');
      L.legend(ctx.host, [{ c: 'c2', dash: true, label: T('eigendirection 1', '固有方向 1') }, { c: 'c3', dash: true, label: T('eigendirection 2', '固有方向 2') }, { kind: 'fill', c: 'c1', label: T('image of the unit circle', '単位円の像') }, { kind: 'dot', c: 'hl', label: T(tx`the orbit \(v,Av,A^2v,\dots\)`, tx`軌道 \(v,Av,A^2v,\dots\)`) }]);
      const last = pts[n], c1 = last[0] * co + last[1] * si, c2 = -last[0] * si + last[1] * co, tie = Math.abs(Math.abs(v.l1) - Math.abs(v.l2)) < 1e-9, d1 = Math.abs(v.l1) > Math.abs(v.l2);
      ctx.readout([{ k: name(n), v: `(${fmt(last[0], 3)}, ${fmt(last[1], 3)})`, tone: 'key' }, { k: T('components along the two eigendirections', '2つの固有方向の成分'), v: `${fmt(c1, 3)}, ${fmt(c2, 3)}` }, { k: T('dominant eigenvalue', '支配的な固有値'), v: tie ? T('none, equal sizes', 'なし（大きさが等しい）') : d1 ? tx`\(\lambda_1\)` : tx`\(\lambda_2\)` }, { k: tx`\(\det A\)`, v: fmt(z0(v.l1 * v.l2)) }],
        Math.max(Math.abs(v.l1), Math.abs(v.l2)) < 1 ? T('Both eigenvalues are smaller than 1 in size, so every orbit shrinks to the origin.', '両方の固有値の大きさが 1 未満なので、どの軌道も原点に縮みます。')
          : tie ? T('The two eigenvalues have the same size, so neither direction wins and the orbit does not settle on a line.', '2つの固有値の大きさが同じなので、どちらの方向も勝たず、軌道は1本の直線に落ち着きません。')
            : T('Each step multiplies the two components separately, so the direction of the larger eigenvalue takes over: this is the power method.', '各ステップで2つの成分が別々に掛け算されるので、大きい方の固有値の方向が支配的になります。これがべき乗法です。'));
    },
  };

  /* ---------- 4. least squares as projection onto the column space ---------- */
  D.projection = {
    three: true,
    render(ctx, v) {
      const b = [v.b1, v.b2, v.b3], F = lsq(b);
      const st = frame(ctx, T(tx`\(\mathbb R^3\), one axis per data point. The blue sheet is every vector \(Ax\), the column space of \(A\), and \(p\) is the foot of the perpendicular from \(b\). Drag \(b\).`, tx`データ点ごとに1つの軸をとった \(\mathbb R^3\) です。青い面は \(Ax\) の全体、つまり \(A\) の列空間で、\(p\) は \(b\) から下ろした垂線の足です。\(b\) をドラッグしてください。`),
        T(tx`The same fit as data. Drag the three points; the orange misses are the three components of \(e\).`, tx`同じ当てはめをデータとして見た図です。3つの点をドラッグできます。オレンジのずれが \(e\) の3つの成分です。`));
      st.g2.replaceChildren(); st.leg.replaceChildren();
      const g = L.fig(st.g2, { x: [-0.5, 2.5], y: [-0.6, 3.6], aspect: 1.05, maxH: 420, xlabel: tx`\(t\)`, ylabel: tx`\(y\)`, ticksX: [[0, '0'], [1, '1'], [2, '2']] });
      g.line([[-0.5, F.x0 - 0.5 * F.x1], [2.5, F.x0 + 2.5 * F.x1]], { c: 'c1', w: 2.4 });
      [0, 1, 2].forEach((t) => {
        if (Math.abs(F.e[t]) > 1e-3) g.line([[t, F.p[t]], [t, b[t]]], { c: 'c2', w: 2.8 });
        g.dot(t, F.p[t], { c: 'hl', r: 5 });
        if (Math.abs(F.e[t]) > 0.15) g.text(t, (F.p[t] + b[t]) / 2, tx`\(e_${t + 1}\)`, { c: 'c2', dx: 9, dy: 4, anchor: 'start', small: true });
        g.handle(t, b[t], { c: 'ink', axis: 'y', snap: 0.1, bounds: [t, t, 0, 3], label: T(`Data point ${t + 1}`, `データ点 ${t + 1}`), onDrag: (x, y) => ctx.set('b' + (t + 1), y) });
        g.text(t, b[t], tx`\(b_${t + 1}\)`, { dx: -11, dy: F.e[t] >= 0 ? -9 : 19, anchor: 'end', small: true });
      });
      L.legend(st.leg, [
        { c: 'ink', kind: 'dot', label: T(tx`the data \(b\)`, tx`データ \(b\)`) },
        { c: 'hl', kind: 'dot', label: T(tx`the projection \(p=A\hat x\), the fitted values`, tx`射影 \(p=A\hat x\)、当てはめた値`) },
        { c: 'c2', label: T(tx`the residual \(e=b-p\), perpendicular to the sheet`, tx`残差 \(e=b-p\)（面に垂直）`) },
        { c: 'c1', label: T(tx`the column space, and the line \(y=\hat x_0+\hat x_1t\)`, tx`列空間と直線 \(y=\hat x_0+\hat x_1t\)`) },
      ]);
      const ate = [F.e[0] + F.e[1] + F.e[2], F.e[1] + 2 * F.e[2]].map(z0);
      ctx.readout([
        { k: T(tx`\(\hat x\) (intercept, slope)`, tx`\(\hat x\)（切片、傾き）`), v: `(${fmt(z0(F.x0), 3)}, ${fmt(z0(F.x1), 3)})`, tone: 'key' },
        { k: tx`\(p=A\hat x\)`, v: `(${F.p.map((x) => fmt(z0(x), 3)).join(', ')})` }, { k: tx`\(\|e\|^2\)`, v: fmt(z0(F.e2), 4) },
        { k: tx`\(A^{\mathsf T}e\)`, v: `(${fmt(ate[0], 3)}, ${fmt(ate[1], 3)})`, tone: 'good' },
      ], F.e2 < 1e-9 ? T(tx`The three points are collinear, so \(b\) already lies in the column space: \(p=b\) and the residual vanishes.`, tx`3点が一直線上にあり、\(b\) ははじめから列空間にあります。\(p=b\) で残差は \(0\) です。`)
        : T(tx`\(A^{\mathsf T}e=0\) says that the residual is perpendicular to both columns, and so to the whole sheet. Written out, it is the normal equation \(A^{\mathsf T}A\hat x=A^{\mathsf T}b\).`, tx`\(A^{\mathsf T}e=0\) は、残差が両方の列に、したがって面全体に垂直であることを表します。書き下すと正規方程式 \(A^{\mathsf T}A\hat x=A^{\mathsf T}b\) です。`));
      const q1 = unit3([1, 1, 1]), q2 = unit3([-1, 0, 1]), c0 = [1.3, 1.3, 1.3], sheet = (al, be) => add3(add3(c0, q1, al), q2, be);   // the no-3D figure
      // the column space inside the box of possible data, 0 <= b <= 3: every fitted vector is (x, (x + z)/2, z), so it is ruled by x and z
      const onSheet = (x, z) => [x, (x + z) / 2, z];
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.82, maxH: 460, camera: [-7.1, 5.5, 4.75], target: [1.5, 1.5, 1.28], fov: 31, shadows: false,
        init(S) {
          st.flat = false;
          const none = [[0, 0, 0], [0, 0, 0.01]], still = (m) => { m.castShadow = false; return m; };
          // the floor b3 = 0 of the box, one square per unit of data; the sheet stands on it
          S.lines(L.seq(4, (i) => i).flatMap((i) => [[[i, 0, -0.012], [i, 3, -0.012]], [[0, i, -0.012], [3, i, -0.012]]]), { c: 'muted', opacity: S.dark ? 0.35 : 0.3, w: 1.1 }); S._floorZ = -0.02;
          st.sheet = still(S.surface((x, z) => onSheet(3 * x, 3 * z), { u: [0, 1], v: [0, 1], nu: 2, nv: 2, c: 'c1', opacity: S.dark ? 0.3 : 0.24, rough: 0.5, coat: 0.35 }));
          st.rules = S.lines([none], { c: 'c1', opacity: 0.45, w: 1.4 });
          st.rim = L.seq(4, () => S.tube(none, { c: 'c1', r: 0.013 }));
          S.axes({ len: 3.4, negFrac: 0.06, r: 0.011, names: ['', '', ''] });
          S.label(tx`\(b_1\)`, [3.4, 0, 0], { c: 'muted', dx: 7, dy: -3 }); S.label(tx`\(b_2\)`, [0, 3.4, 0], { c: 'muted', align: 'middle', dx: -4, dy: -10 }); S.label(tx`\(b_3\)`, [0, 0, 3.0], { c: 'muted', dx: 9, dy: 8 });
          S.arrow([0, 0, 0], [1, 1, 1], { c: 'c1', r: 0.024 }); S.arrow([0, 0, 0], [0, 1, 2], { c: 'c1', r: 0.024 });
          S.label(tx`\((1,1,1)\)`, [1.25, 1.3, 0.62], { small: true, c: 'c1', align: 'end', to: [0.96, 0.96, 0.96] });
          S.label(tx`\((0,1,2)\)`, [-0.1, 0.55, 2.3], { small: true, c: 'c1', to: [0, 0.97, 1.94] });
          st.bArrow = S.arrow([0, 0, 0], [1, 1, 1], { c: 'ink', r: 0.028 });
          st.pArrow = S.arrow([0, 0, 0], [1, 1, 1], { c: 'hl', r: 0.034, glow: 0.2 });
          st.eTube = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'c2', r: 0.026 });
          st.corner = [0, 1].map(() => S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'ink', r: 0.008 }));
          st.pDot = S.sphere([0, 0, 0], 0.055, { c: 'hl' });
          st.pLab = S.label(tx`\(p\)`, [0, 0, 0], { c: 'hl', dx: 10, dy: 2 }); st.eLab = S.label(tx`\(e\)`, [0, 0, 0], { c: 'c2', align: 'end', dx: -8, dy: 2 });
          st.bh = S.handle([0, 0, 0], { c: 'ink', r: 0.075, facing: true, label: tx`\(b\)`, onDrag: (q) => { const s = (x) => L.clamp(Math.round(x * 10) / 10, 0, 3), nb = [s(q.x), s(q.y), s(q.z)]; ctx.set('b1', nb[0], true); ctx.set('b2', nb[1], true); ctx.set('b3', nb[2]); return nb; } });
        },
        update(S, vv) {
          const bb = [vv.b1, vv.b2, vv.b3], G = lsq(bb), el = Math.sqrt(G.e2);
          // the patch reaches past the box when the fitted point does
          const lo = (x) => (x < 0.02 ? Math.min(0, x - 0.3) : 0), hi = (x) => (x > 2.98 ? Math.max(3, x + 0.3) : 3), X0 = lo(G.p[0]), X1 = hi(G.p[0]), Z0 = lo(G.p[2]), Z1 = hi(G.p[2]), K = [[X0, Z0], [X1, Z0], [X1, Z1], [X0, Z1]].map(([x, z]) => onSheet(x, z));
          st.sheet.update((x, z) => onSheet(X0 + (X1 - X0) * x, Z0 + (Z1 - Z0) * z)); st.rim.forEach((m, i) => m.update([K[i], K[(i + 1) % 4]]));
          fitCamera(S, st, Math.max(X1 - X0, Z1 - Z0, 3) / 3, scale3(add3([X0 + X1, (X0 + X1 + Z0 + Z1) / 2, Z0 + Z1], [0, 0, -0.44]), 0.5));
          st.rules.update(L.seq(7, (i) => i / 2).flatMap((i) => [[onSheet(i, Z0), onSheet(i, Z1)], [onSheet(X0, i), onSheet(X1, i)]]));
          st.bArrow.set([0, 0, 0], bb); st.bh.at(bb);
          st.pArrow.visible = Math.hypot(...G.p) > 1e-6; if (st.pArrow.visible) st.pArrow.set([0, 0, 0], G.p);
          st.pDot.at(G.p);
          st.eTube.visible = el > 1e-3; if (el > 1e-3) st.eTube.update([G.p, bb]);
          const on = el > 0.12 && Math.hypot(...G.p) > 0.3; st.corner.forEach((m) => { m.visible = on; });
          if (on) { const s = Math.min(0.15, 0.5 * el), ue = unit3(G.e), ud = unit3(G.p.map((x) => -x)), k = add3(add3(G.p, ue, s), ud, s); st.corner[0].update([add3(G.p, ue, s), k]); st.corner[1].update([k, add3(G.p, ud, s)]); }
          st.pLab.set(G.p); st.eLab.set(add3(G.p, G.e, 0.5)); st.eLab.show(el > 0.25);
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          L.setText(st.cap1, T(tx`\(\mathbb R^3\), one axis per data point, in a fixed oblique view. The blue sheet is the column space of \(A\), and \(e\) is perpendicular to it.`, tx`データ点ごとに1つの軸をとった \(\mathbb R^3\) を、固定した斜めの視点から描いています。青い面は \(A\) の列空間で、\(e\) はそれに垂直です。`));
          const O = ortho([-1.7, -4.7, 4.4], [1.15, 1.1, 1.05]), corn = [sheet(-2.3, -1.4), sheet(2.3, -1.4), sheet(2.3, 1.4), sheet(-2.3, 1.4)], ax = [[3.2, 0, 0], [0, 3.2, 0], [0, 0, 3.2]];
          const f = orthoFig(st.v3, [...corn, ...ax, b], O);
          ax.forEach((a, i) => { f.arrow(O.P([0, 0, 0]), O.P(a), { c: 'muted', w: 1, op: 0.7 }); f.text(...O.P(a), tx`\(b_${i + 1}\)`, { c: 'muted', small: true, dx: 10 }); });
          f.poly(corn.map(O.P), { c: 'c1', fo: 0.14, w: 1 });
          [[1, 1, 1], [0, 1, 2]].forEach((a) => { f.arrow(O.P([0, 0, 0]), O.P(a), { c: 'c1', w: 1.8 }); });
          f.arrow(O.P([0, 0, 0]), O.P(b), { c: 'ink', w: 2.2 }); f.arrow(O.P([0, 0, 0]), O.P(F.p), { c: 'hl', w: 2.6 });
          f.line([O.P(F.p), O.P(b)], { c: 'c2', w: 2.6 });
          f.text(...O.P(b), tx`\(b\)`, { dx: 9, dy: -8, anchor: 'start' }); f.text(...O.P(F.p), tx`\(p\)`, { c: 'hl', dx: 9, dy: 16, anchor: 'start' });
        },
      });
    },
  };

  /* ---------- 5. singular values and rank ---------- */
  D.svd = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const a = rad(v.angle), b = rad(v.input), s2 = v.rank === 1 ? 0 : v.s2;
      const f = L.fig(ctx.host, { x: [-3.3, 3.3], y: [-2.5, 2.5], equal: true, maxH: 470 });
      // stages 0 to 3: V^T (rotate by -b), then Sigma, then U (rotate by a)
      const map = (p, st) => {
        const t1 = L.clamp(st, 0, 1), t2 = L.clamp(st - 1, 0, 1), t3 = L.clamp(st - 2, 0, 1);
        const q = apply(rot2(-b * easeIO(t1)), p);
        return apply(rot2(a * easeIO(t3)), [q[0] * (1 + (v.s1 - 1) * easeIO(t2)), q[1] * (1 + (s2 - 1) * easeIO(t2))]);
      };
      const ring = circle(), samples = L.seq(8, (i) => [Math.cos(L.TAU * i / 8), Math.sin(L.TAU * i / 8)]);
      f.line(ring, { c: 'muted', w: 1.1, dash: '3 4', op: 0.7, layer: 'under' });
      // right singular vectors, the columns of V: V^T sends v1 to e1 and v2 to e2, so their images are s1 u1 and s2 u2
      const v1 = [Math.cos(b), Math.sin(b)], v2 = [-Math.sin(b), Math.cos(b)], u1 = [Math.cos(a), Math.sin(a)], full = v.rank === 2 && v.s2 > 1e-9;
      if (full) f.line([[-v.s1 * u1[0], -v.s1 * u1[1]], [v.s1 * u1[0], v.s1 * u1[1]]], { c: 'c2', w: 2, dash: '7 5', op: 0.55, layer: 'under' });
      const names = [T('the input', '入力'), T(tx`after \(V^{\mathsf T}\): rotated`, tx`\(V^{\mathsf T}\) の後：回転`), T(tx`after \(\Sigma\): stretched`, tx`\(\Sigma\) の後：伸縮`), T(tx`after \(U\): rotated`, tx`\(U\) の後：回転`)];
      const draw = (st) => {
        f.clear('main'); f.clear('over');
        f.poly(ring.map((p) => map(p, st)), { c: 'c1', fo: 0.12, w: 2.2 });
        const e1 = map(v1, st), e2 = map(v2, st);
        f.arrow([0, 0], e1, { c: 'c2', w: 2.8 });
        if (Math.hypot(...e2) > 1e-3) f.arrow([0, 0], e2, { c: 'c3', w: 2.8 });
        samples.forEach((p, i) => { const q = map(p, st), l = Math.hypot(...q) || 1; f.dot(q[0], q[1], { c: 'hl', r: 4 }); 
          // on a flat image two points can coincide, so the upper half of the circle is numbered above the segment and the lower half below
          const flat = 1 - (1 - s2) * L.clamp(st - 1, 0, 1) < 0.16, up = [-Math.sin(a * easeIO(L.clamp(st - 2, 0, 1))), Math.cos(a * easeIO(L.clamp(st - 2, 0, 1)))], sg = -p[0] * Math.sin(b) + p[1] * Math.cos(b) >= -1e-9 ? 1 : -1, w = flat ? [sg * up[0], sg * up[1]] : [q[0] / l, q[1] / l];
          f.text(q[0], q[1], String(i), { small: true, dx: 13 * w[0], dy: 4 - 13 * w[1] });
        });
      };
      const DUR = 4.2;
      ctx.state.anim = L.animator(ctx.host, (dt, t, label) => {
        const st = Math.min(3, t / DUR * 3.3);
        draw(st); L.setText(label, names[Math.min(3, Math.ceil(st - 1e-6))] || names[0]);
        return t < DUR;
      }, { autoplay: false, once: true, duration: DUR, initialT: DUR, playLabel: T('Rotate, stretch, rotate', '回転、伸縮、回転') });
      const legend = [{ c: 'muted', dash: true, label: T('unit circle', '単位円') }, { kind: 'fill', c: 'c1', label: v.rank === 1 ? T(tx`its image under \(A_1\), of rank one`, tx`階数1の \(A_1\) による像`) : T(tx`its image under \(A\)`, tx`\(A\) による像`) }];
      if (full) legend.push({ c: 'c2', dash: true, label: T(tx`image of \(A_1\), the segment \(\pm\sigma_1u_1\)`, tx`\(A_1\) の像、線分 \(\pm\sigma_1u_1\)`) });
      legend.push({ c: 'c2', label: tx`\(v_1\mapsto\sigma_1u_1\)` }); if (s2 > 1e-9) legend.push({ c: 'c3', label: tx`\(v_2\mapsto\sigma_2u_2\)` });
      legend.push({ kind: 'dot', c: 'hl', label: T('numbered sample points', '番号付きの標本点') });
      L.legend(ctx.host, legend);
      ctx.readout([{ k: tx`\(\sigma_1=\|A\|_2\)`, v: fmt(v.s1) }, { k: tx`\(\sigma_2\)`, v: fmt(v.s2) }, { k: T('rank shown', '表示中の階数'), v: String(s2 > 1e-9 ? 2 : 1) }, { k: tx`\(\|A-A_1\|_2\)`, v: fmt(v.s2), tone: 'key' }, { k: tx`\(|\det A|=\sigma_1\sigma_2\)`, v: fmt(v.s1 * v.s2, 3) }],
        v.rank === 1 ? T(tx`The figure shows \(A_1=\sigma_1u_1v_1^{\mathsf T}\), whose image is a segment. The dropped stretch \(\sigma_2\) is exactly the error \(\|A-A_1\|_2\).`, tx`図は \(A_1=\sigma_1u_1v_1^{\mathsf T}\) で、その像は線分です。除いた伸縮 \(\sigma_2\) がちょうど誤差 \(\|A-A_1\|_2\) です。`)
          : T(tx`The perpendicular pair \(v_1,v_2\) goes to the perpendicular axes \(\sigma_1u_1,\sigma_2u_2\) of the ellipse. Every matrix has such a pair.`, tx`直交する組 \(v_1,v_2\) は、楕円の直交する軸 \(\sigma_1u_1,\sigma_2u_2\) に移ります。どの行列にもこのような組があります。`));
    },
  };

  /* ---------- 6. rank and nullity ---------- */
  const RN_X = [0.75, 0.35, 0.6];
  // the longest piece of the line {p + s u} inside the box |coordinates - c| <= h
  function boxLine(p, u, c, h) {
    let t0 = -1e9, t1 = 1e9;
    for (let i = 0; i < 3; i++) { if (Math.abs(u[i]) < 1e-9) { if (Math.abs(p[i] - c[i]) > h + 1e-6) return null; continue; } const a = (c[i] - h - p[i]) / u[i], b = (c[i] + h - p[i]) / u[i]; t0 = Math.max(t0, Math.min(a, b)); t1 = Math.min(t1, Math.max(a, b)); }
    return t1 - t0 > 0.05 ? [add3(p, u, t0), add3(p, u, t1)] : null;
  }
  function rankData(v, st) {
    const dep = Math.round(v.dep), C = rankMatrix(dep, v.al, v.be, v.de), { piv } = rref(C, 1e-7), K = kernel(C, 1e-7), x0 = st.x0 || RN_X;
    const u = K.length ? unit3(K[0]) : null, x = u ? add3(x0, u, v.s) : x0;
    return { dep, C, piv, K, u, x0, x, Ax: mulV(C, x), rank: piv.length, nul: K.length };
  }
  function rankSide(ctx, v, d, st) {
    st.g2.replaceChildren(); st.leg.replaceChildren();
    const { rank, nul } = d, f = L.fig(st.g2, { x: [0, 10], y: [0, 9.4], axes: false, grid: false, aspect: 0.94, maxH: 430 });
    // left: a basis of R^3 that starts with a basis of the kernel; right: where A sends it
    const ys = [7.2, 5.1, 3.0];
    f.rect(0.5, 1.9, 3.4, 6.5, { c: 'muted', fill: true, fo: 0.06, w: 1.1 }); f.rect(6.1, 1.9, 3.4, 6.5, { c: 'muted', fill: true, fo: 0.06, w: 1.1 });
    f.text(2.2, 8.75, T(tx`a basis of \(\mathbb R^3\)`, tx`\(\mathbb R^3\) の基底`), { small: true }); f.text(7.8, 8.75, T(tx`the images \(Au_i\)`, tx`その像 \(Au_i\)`), { small: true });
    ys.forEach((y, i) => {
      const ker = i < nul, c = ker ? 'c4' : 'hl';
      f.dot(2.2, y, { c, r: 9 }); f.text(2.2, y, tx`\(u_${i + 1}\)`, { dx: -15, dy: 5, anchor: 'end' });
      if (ker) f.arrow([2.75, y], [7.3, 2.62], { c, w: 1.8, dash: '6 4' });
      else { f.arrow([2.75, y], [7.25, y], { c, w: 2.4 }); f.dot(7.8, y, { c, r: 9 }); f.text(7.8, y, tx`\(Au_${i + 1}\)`, { dx: 15, dy: 5, anchor: 'start' }); }
    });
    if (nul) { f.dot(7.8, 2.42, { c: 'c4', r: 5 }); f.text(7.8, 2.42, tx`\(0\)`, { dx: 11, dy: 5, anchor: 'start', c: 'c4' }); }
    f.text(2.2, 1.25, tx`\(3\)`, {}); f.text(5, 1.25, tx`\(=\)`, {}); f.text(7.1, 1.25, tx`\(${rank}\)`, { c: 'hl' }); f.text(7.8, 1.25, tx`\(+\)`, {}); f.text(8.5, 1.25, tx`\(${nul}\)`, { c: 'c4' });
    f.text(2.2, 0.45, T('dimension', '次元'), { small: true, c: 'muted' }); f.text(7.0, 0.45, T('rank', '階数'), { small: true, c: 'hl' }); f.text(8.7, 0.45, T('nullity', '退化次数'), { small: true, c: 'c4' });
    L.legend(st.leg, [{ kind: 'dot', c: 'hl', label: T(tx`\(x\), and its image \(Ax\)`, tx`\(x\) とその像 \(Ax\)`) }, ...(nul ? [{ c: 'c4', label: T(tx`the kernel, and the points that share the image of \(x\)`, tx`核と、\(x\) と同じ像をもつ点`) }] : []), { kind: 'fill', c: 'c1', label: T('the unit cube and its image', '単位立方体とその像') }, { kind: 'fill', c: 'c3', label: rank === 3 ? T('the image is all of space', '像は空間全体') : T('the image, or column space', '像（列空間）') }]);
    const c3 = (p) => `(${p.map((t) => fmt(z0(t), 2)).join(', ')})`;
    ctx.readout([{ k: T('rank', '階数'), v: String(rank), tone: 'key' }, { k: T('nullity', '退化次数'), v: String(nul), tone: 'key' }, { k: T('kernel spanned by', '核を張るベクトル'), v: nul ? d.K.map((k) => c3(scale3(k, -1))).join(T(' and ', ' と ')) : tx`\(\{0\}\)` }, { k: tx`\(x\)`, v: c3(d.x) }, { k: tx`\(Ax\)`, v: c3(d.Ax) }],
      nul === 0 ? T(tx`The columns are independent. Only \(0\) is sent to \(0\), the cube keeps some volume, and \(Ax=b\) has exactly one solution for every \(b\).`, tx`列は独立です。\(0\) に移るのは \(0\) だけで、立方体は体積を保ち、\(Ax=b\) はどの \(b\) に対してもちょうど1つの解をもちます。`)
        : nul === 1 ? T(tx`Slide \(x\) along the violet line: \(Ax\) does not move. The map collapses each line parallel to the kernel to a point, so one dimension is lost and a plane is left.`, tx`\(x\) を紫の直線に沿って滑らせても \(Ax\) は動きません。写像は核に平行な直線をそれぞれ1点に潰すので、1次元が失われて平面が残ります。`)
          : T(tx`Every plane parallel to the violet one is collapsed to a point, so two dimensions are lost and only a line is left.`, tx`紫の平面に平行な平面はどれも1点に潰れるので、2次元が失われて直線だけが残ります。`));
  }
  D['la-rank-nullity'] = {
    three: true,
    render(ctx, v) {
      const tall = (ctx.host.clientWidth || 900) < 560, st0 = ctx.state;
      const cap = tall ? T(tx`Above, the space that \(A\) acts on; below, the space it maps into. Violet lines parallel to the kernel are sent to single points. Drag \(x\).`, tx`上は \(A\) が作用する空間、下は移る先の空間です。核に平行な紫の直線はそれぞれ1点に移ります。\(x\) をドラッグしてください。`)
        : T(tx`Left, the space that \(A\) acts on; right, the space it maps into. Violet lines parallel to the kernel are sent to single points. Drag \(x\).`, tx`左は \(A\) が作用する空間、右は移る先の空間です。核に平行な紫の直線はそれぞれ1点に移ります。\(x\) をドラッグしてください。`);
      const st = frame(ctx, cap, T(tx`The proof in one picture: take a basis that begins with a basis of the kernel. Those vectors go to \(0\), and the images of the others form a basis of the image.`, tx`1枚の図による証明：核の基底から始まる基底をとります。それらは \(0\) に移り、残りのベクトルの像が像の基底になります。`));
      const d0 = rankData(v, st0);
      L.view3d(ctx, v, {
        host: st.v3, aspect: tall ? 1.45 : 0.62, maxH: tall ? 620 : 460, camera: tall ? [2.6, -8.9, 4.0] : [-2.7, -6.1, 3.1], target: tall ? [0.2, 0, 0.05] : [0, 0, 0.42], fov: tall ? 33 : 31, shadows: false,
        init(S) {
          st.flat = false; st.tall = tall;
          // everything is built round the two origins O1 and O2 = O1 + gap, so the pair can be recentred as the image grows
          const O1 = st.O1 = tall ? [-0.35, 0, 1.0] : [0, 0, 0]; st.O2 = tall ? [-0.35, 0, -1.75] : [0, 0, 0];
          const axes = (O) => I3.map((e) => S.arrow(add3(O, e, -0.35), scale3(e, 1.95), { c: 'muted', r: 0.0095, metal: 0.75, noShadow: true }));
          st.axes1 = axes(O1); st.axes2 = axes(st.O2);
          st.cube1 = cubeMesh(S, 'c1', { opacity: 0.3 }); st.cube1.shape(I3, O1); st.cube2 = cubeMesh(S, 'c1', { opacity: 0.34 });
          const flat = (c, op) => { const m = S.surface(() => [0, 0, 0], { u: [-1, 1], v: [-1, 1], nu: 1, nv: 1, c, opacity: op, rough: 0.5, coat: 0.4 }); m.castShadow = false; return m; };
          st.image = flat('c3', 0.3); st.imEdge = L.seq(4, () => S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'c3', r: 0.01 }));
          st.imLine = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'c3', r: 0.016 });
          st.kLine = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'c4', r: 0.02 }); st.fibre = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'c4', r: 0.013 });
          st.more = L.seq(8, () => S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'c4', r: 0.006 }));
          st.kPlane = flat('c4', 0.34); st.fPlane = flat('c4', 0.2);
          st.kEdge = [0.014, 0.008].map((r) => L.seq(4, () => { const m = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'c4', r }); m.castShadow = false; return m; }));
          st.cols = [0, 1, 2].map(() => S.arrow([0, 0, 0], [1, 0, 0], { c: 'ink', r: 0.019 })); st.es = I3.map((e) => S.arrow(O1, e, { c: 'ink', r: 0.019 }));
          st.eLab = I3.map((e, i) => S.label(tx`\(e_${i + 1}\)`, O1, { small: true, align: i === 2 ? 'end' : undefined }));
          st.placeE = () => I3.forEach((e, i) => { st.es[i].set(st.O1, e); st.eLab[i].set(add3(add3(st.O1, e, 1.0), [[0.02, -0.1, -0.12], [0.04, 0.06, 0.06], [-0.05, 0, 0.16]][i])); });
          st.placeE();
          st.aLab = [0, 1, 2].map((i) => S.label(tx`\(a_${i + 1}\)`, [0, 0, 0], { small: true, to: [0, 0, 0] }));
          st.kLab = S.label(tx`\(\ker A\)`, [0, 0, 0], { c: 'c4', to: [0, 0, 0] }); st.iLab = S.label(tx`\(\operatorname{im}A\)`, [0, 0, 0], { c: 'c3', to: [0, 0, 0] });
          // the map itself: one arrow from the left space to the right one
          st.mapArrow = S.arrow(tall ? [-1.55, 0, 0.75] : [0, 0, 0.5], tall ? [0, 0, -1.5] : [0.8, 0, 0], { c: 'muted', r: 0.026, head: 0.2 });
          st.mapLab = S.label(tx`\(A\)`, tall ? [-1.78, 0, 0.0] : [0, 0, 0.6], { align: 'middle' });
          st.imgDot = S.sphere([0, 0, 0], 0.075, { c: 'hl' }); st.imgLab = S.label(tx`\(Ax\)`, [0, 0, 0], { c: 'hl', dx: 10, dy: 24 });
          st.hx = S.handle([0, 0, 0], { c: 'hl', r: 0.075, facing: true, label: tx`\(x\)`, onDrag: (q) => {
            const O1 = st.O1, p = sub3([q.x, q.y, q.z], O1).map((t) => L.clamp(t, -0.3, 1.5)), cur = rankData(st.v, st); st.x0 = cur.u ? add3(p, cur.u, -st.v.s) : p; ctx.redraw(); return add3(p, O1);
          } });
        },
        update(S, vv) {
          st.v = vv;
          const d = rankData(vv, st);
          if (!st.tall) {
            // side by side along the picture plane of the first view: the cube with its fibres, the arrow of the map, the image; centered together
            const R = unit3([6.1, -2.7, 0]), im = corners(d.C).map((p) => dot(p, R)), pad = d.rank < 3 ? 0.3 : 0.12, m0 = Math.min(...im, -0.4) - pad, m1 = Math.max(...im, 0.9) + pad, w1 = 2.25, gap = 1.15, W = (w1 + gap + m1 - m0) / 2;
            st.O1 = scale3(R, -W + 0.5); st.O2 = scale3(R, -W + w1 + gap - m0);
            const move = (set, O) => set.forEach((a, i) => a.set(add3(O, I3[i], -0.35), scale3(I3[i], 1.95)));
            move(st.axes1, st.O1); move(st.axes2, st.O2); st.cube1.shape(I3, st.O1); st.placeE();
            const s0 = -W + w1 + 0.1; st.mapArrow.set([...scale3(R, s0).slice(0, 2), 0.55], scale3(R, gap - 0.4)); st.mapLab.set([...scale3(R, s0 + gap / 2 - 0.2).slice(0, 2), 0.66]);
            const up = Math.max(1.5, ...corners(d.C).map((p) => Math.abs(p[2] - 0.42))); fitCamera(S, st, L.clamp(Math.max(W / 2.62, up / 1.42), 0.9, 2.2));
          } else {
            // one above the other: the arrow of the map runs down the left side, clear of both, and the picture is centered on the pair
            const xs = corners(d.C).map((p) => p[0] + st.O2[0]), pad = d.rank < 3 ? 0.25 : 0.05, ax = Math.min(-1.55, Math.min(...xs) - pad - 0.3), hi = Math.max(1.35, Math.max(...xs) + pad), lo = ax - 0.3;
            st.mapArrow.set([ax, 0, 0.75], [0, 0, -1.5]); st.mapLab.set([ax - 0.22, 0, 0]);
            fitCamera(S, st, L.clamp((hi - lo) / 3.35, 1, 2), [(lo + hi) / 2 + 0.1, 0, 0.0]);
          }
          const { O1, O2 } = st, H = 0.95, c = [0.5, 0.5, 0.5], at1 = (p) => add3(p, O1), at2 = (p) => add3(p, O2);
          st.hx.at(at1(d.x)); st.imgDot.at(at2(d.Ax)); st.imgLab.set(at2(d.Ax));
          st.cube2.shape(d.C, O2);
          d.C.forEach((a, i) => { const on = Math.hypot(...a) > 1e-3; st.cols[i].visible = on; if (on) st.cols[i].set(O2, a); st.aLab[i].show(on); st.aLab[i].set(at2(add3(scale3(a, 1.02), [[0.04, 0, 0.24], [0.02, 0.1, 0.24], [0.12, -0.1, -0.2]][i]))).point(at2(scale3(a, 0.98))); });
          // the image: a plane patch with a border, or a line
          const plane2 = d.rank === 2, B = d.piv.map((j) => d.C[j]);
          st.image.visible = plane2; st.imEdge.forEach((m) => { m.visible = plane2; }); st.imLine.visible = d.rank === 1;
          if (plane2) {
            const e1 = unit3(B[0]), e2 = unit3(sub3(B[1], scale3(e1, dot(B[1], e1)))), K8 = corners(d.C), sp = (e) => { const t = K8.map((p) => dot(p, e)), m = 0.24; return [Math.min(...t) - m, Math.max(...t) + m]; }, [u0, u1] = sp(e1), [w0, w1] = sp(e2), P = (a, b) => at2(add3(scale3(e1, u0 + (u1 - u0) * (a + 1) / 2), e2, w0 + (w1 - w0) * (b + 1) / 2));
            st.image.update(P); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b], i, K) => st.imEdge[i].update([P(a, b), P(...K[(i + 1) % 4])]));
            st.iLab.set(add3(P(1, 1), [0.12, 0, 0.2])).point(P(0.97, 0.9));
          } else if (d.rank === 1) { const e = unit3(B[0]); st.imLine.update([at2(scale3(e, -1.1)), at2(scale3(e, 2.0))]); st.iLab.set(add3(at2(scale3(e, 1.9)), [0.1, 0, 0.28])).point(at2(scale3(e, 1.8))); }
          st.iLab.show(d.rank < 3); st.kLab.show(d.nul > 0);
          // the kernel through 0, and the set of points with the same image as x
          const line1 = d.nul === 1, two = d.nul === 2;
          [st.kLine, st.fibre, ...st.more].forEach((m) => { m.visible = line1; }); st.kPlane.visible = st.fPlane.visible = two; st.kEdge.flat().forEach((m) => { m.visible = two; });
          if (line1) {
            const seg = boxLine([0, 0, 0], d.u, c, H + 0.12), fs = boxLine(d.x, d.u, c, H + 0.12);
            if (seg) { st.kLine.update(seg.map(at1)); const e = seg[0][2] < seg[1][2] ? seg[0] : seg[1]; st.kLab.set(at1(add3(e, [0.2, -0.1, -0.02]))).point(at1(scale3(e, 0.93))); }
            st.fibre.visible = !!fs; if (fs) st.fibre.update(fs.map(at1));
            corners(I3).forEach((p, i) => { const s = i ? boxLine(p, d.u, c, H) : null; st.more[i].visible = !!s; if (s) st.more[i].update(s.map(at1)); });
          }
          if (two) {
            const e1 = unit3(d.K[0]), e2 = unit3(sub3(d.K[1], scale3(e1, dot(d.K[1], e1)))), Q = (o) => (a, b) => at1(add3(add3(o, e1, 1.0 * a), e2, 1.0 * b)), n = cross(e1, e2), off = scale3(n, dot(n, d.x));
            st.kPlane.update(Q([0, 0, 0])); st.fPlane.update(Q(off));
            [[0, 0, 0], off].forEach((o, k) => { const q = Q(o), R4 = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => q(a, b)); R4.forEach((p, i) => st.kEdge[k][i].update([p, R4[(i + 1) % 4]])); }); const e = Q([0, 0, 0])(-0.9, -0.9), e3 = Q([0, 0, 0])(0.9, 0.9), hi = e[2] > e3[2] ? e : e3; st.kLab.set(add3(hi, [-0.1, 0, 0.24])).point(hi);
          }
          S.invalidate(); rankSide(ctx, vv, d, st);
        },
        fallback(cx, vv) {
          st.flat = true; st.v3.replaceChildren();
          L.setText(st.cap1, T(tx`Left, the unit cube with the kernel and the points that share the image of \(x\); right, its image. Fixed oblique views.`, tx`左は単位立方体と核、そして \(x\) と同じ像をもつ点、右はその像です。固定した斜めの視点です。`));
          const d = rankData(vv, st), O = ortho([1.5, -6.6, 3.3], [0, 0, 0.3]), L1 = [-2.1, 0, 0], L2 = [1.5, 0, 0], at1 = (p) => add3(p, L1), at2 = (p) => add3(p, L2);
          const P1 = corners(I3).map(at1), P2 = corners(d.C).map(at2), g = orthoFig(st.v3, [...P1, ...P2, at1([-0.4, -0.4, -0.4]), at1([1.4, 1.4, 1.4]), at2([-0.4, 0, -0.4])], O, 380);
          [L1, L2].forEach((o) => I3.forEach((e) => g.arrow(O.P(o), O.P(add3(o, e, 1.5)), { c: 'muted', w: 1, op: 0.7 })));
          [P1, P2].forEach((P) => CUBE_FACES.forEach((q) => g.poly(q.map((k) => O.P(P[k])), { c: 'c1', fo: 0.1, w: 1.1 })));
          if (d.nul === 1) [[[0, 0, 0], 3], [d.x, 2]].forEach(([p, w]) => { const s = boxLine(p, d.u, [0.5, 0.5, 0.5], 1); if (s) g.line(s.map((q) => O.P(at1(q))), { c: 'c4', w }); });
          if (d.nul === 2) { const e1 = unit3(d.K[0]), e2 = unit3(sub3(d.K[1], scale3(e1, dot(d.K[1], e1)))); g.poly([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => O.P(at1(add3(scale3(e1, a), e2, b)))), { c: 'c4', fo: 0.22, w: 1.2 }); }
          g.dot(...O.P(at1(d.x)), { c: 'hl', r: 6.5, layer: 'over' }); g.dot(...O.P(at2(d.Ax)), { c: 'hl', r: 6.5, layer: 'over' });
          g.text(...O.P(at1(d.x)), tx`\(x\)`, { dx: 11, dy: -6, anchor: 'start' }); g.text(...O.P(at2(d.Ax)), tx`\(Ax\)`, { dx: 11, dy: -6, anchor: 'start' });
          rankSide(cx, vv, d, st);
        },
      });
      if (!st.__v3 && !st.flat) rankSide(ctx, v, d0, st);
    },
  };

  /* ---------- 7. change of basis ---------- */
  // an F in the unit square: with a tile it shows how a map or a change of basis turns, stretches and flips
  const F_GLYPH = [[0.28, 0.16], [0.28, 0.84], [0.74, 0.84], [0.74, 0.7], [0.42, 0.7], [0.42, 0.56], [0.64, 0.56], [0.64, 0.42], [0.42, 0.42], [0.42, 0.16]];
  const TILE = [[0, 0], [1, 0], [1, 1], [0, 1]];
  D['la-change-of-basis'] = {
    render(ctx, v) {
      const m = MAPS[L.clamp(Math.round(v.map), 0, 3)], A = m.M, P = [v.u1, v.w1, v.u2, v.w2], dt = det2(P), bad = Math.abs(dt) < 1e-6, B = bad ? null : inBasis(A, P), x = [v.x, v.y], Ax = apply(A, x);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Standard coordinates. The violet tile is spanned by \(b_1,b_2\) and the gold one is its image under \(A\). Drag \(b_1\), \(b_2\) and \(v\)${m.eig.length ? '; the dashed lines are the eigen-directions' : ''}.`, tx`標準座標です。紫のタイルは \(b_1,b_2\) が張り、金色はその \(A\) による像です。\(b_1\)、\(b_2\)、\(v\) をドラッグしてください${m.eig.length ? '。破線は固有方向です' : ''}。`));
      const f = L.fig(c1, { x: [-3.2, 3.2], y: [-3, 3], equal: true, maxH: 430 });
      m.eig.forEach(([, e]) => f.line([[-4 * e[0], -4 * e[1]], [4 * e[0], 4 * e[1]]], { c: 'muted', w: 1.5, dash: '7 5', op: 0.9 }));
      if (!bad) grid(f, P, 6, { c: 'c4', k: 0.75 });
      const tile = (fig, M, c, fo) => { fig.poly(TILE.map((q) => apply(M, q)), { c, fo, w: 1.8 }); fig.poly(F_GLYPH.map((q) => apply(M, q)), { c, fo: 0.75, w: 0.8 }); };
      const AP = mul2(A, P);
      tile(f, AP, 'hl', 0.16); tile(f, P, 'c4', 0.16);
      f.arrow([0, 0], [v.u1, v.u2], { c: 'c4', w: 2.6 }); f.arrow([0, 0], [v.w1, v.w2], { c: 'c4', w: 2.6 });
      f.arrow([0, 0], Ax, { c: 'c2', w: 2.6 }); f.arrow([0, 0], x, { c: 'ink', w: 2.6 });
      const drag = (a, b) => (p, q) => { ctx.set(a, p, true); ctx.set(b, q); }, hb = [-2, 2, -2, 2];
      f.handle(v.u1, v.u2, { c: 'c4', label: T('First basis vector', '第1基底ベクトル'), snap: 0.1, bounds: hb, onDrag: drag('u1', 'u2') });
      f.handle(v.w1, v.w2, { c: 'c4', label: T('Second basis vector', '第2基底ベクトル'), snap: 0.1, bounds: hb, onDrag: drag('w1', 'w2') });
      f.handle(x[0], x[1], { c: 'ink', label: T('The vector v', 'ベクトル v'), snap: 0.1, bounds: hb, onDrag: drag('x', 'y') });
      const side = (p) => ({ dx: p[0] >= 0 ? 12 : -12, dy: p[1] >= 0 ? -9 : 20, anchor: p[0] >= 0 ? 'start' : 'end' });
      f.text(v.u1, v.u2, tx`\(b_1\)`, { ...side([v.u1, v.u2]), c: 'c4' }); f.text(v.w1, v.w2, tx`\(b_2\)`, { ...side([v.w1, v.w2]), c: 'c4' });
      f.text(...x, tx`\(v\)`, side(x)); if (Math.hypot(...Ax) > 0.05) f.text(...Ax, tx`\(Av\)`, { ...side(Ax), c: 'c2' });
      // right: the same vectors, plotted by their coordinates in the basis b1, b2
      L.h('p', 'lab-cap', c2, T(tx`The same vectors plotted by their coordinates in the basis \(b_1,b_2\). Here the violet tile is the unit square, and the map is \(P^{-1}AP\).`, tx`同じベクトルを、基底 \(b_1,b_2\) での座標で描いた図です。ここでは紫のタイルが単位正方形で、写像は \(P^{-1}AP\) です。`));
      const need = bad ? 0 : Math.max(...[apply(inv2(P), x), apply(inv2(P), Ax), ...TILE.map((q) => apply(B, q))].map((q) => Math.max(Math.abs(q[0]), Math.abs(q[1]) * 3.2 / 3))), R = L.clamp(1.14 * need, 3.2, 24);
      const g = L.fig(c2, { x: [-R, R], y: [-R * 3 / 3.2, R * 3 / 3.2], equal: true, maxH: 430, xlabel: T(tx`\(b_1\) coordinate`, tx`\(b_1\) 座標`), ylabel: T(tx`\(b_2\) coordinate`, tx`\(b_2\) 座標`) });
      if (!bad) {
        const Pi = inv2(P), y = apply(Pi, x), Ay = apply(Pi, Ax);
        m.eig.forEach(([, e]) => { const q = apply(Pi, e), l = Math.hypot(...q); g.line([[-2 * R * q[0] / l, -2 * R * q[1] / l], [2 * R * q[0] / l, 2 * R * q[1] / l]], { c: 'muted', w: 1.5, dash: '7 5', op: 0.9 }); });
        tile(g, B, 'hl', 0.16); tile(g, [1, 0, 0, 1], 'c4', 0.16);
        g.arrow([0, 0], [1, 0], { c: 'c4', w: 2.6 }); g.arrow([0, 0], [0, 1], { c: 'c4', w: 2.6 });
        g.arrow([0, 0], Ay, { c: 'c2', w: 2.6 }); g.arrow([0, 0], y, { c: 'ink', w: 2.6 });
        // names stand past the tips, or inside them near the edge of the plot
        const tag = (p, s, c) => { const o = side(p); if (Math.abs(p[0]) > 0.72 * R) { o.dx = -o.dx * 0.6; o.anchor = p[0] >= 0 ? 'end' : 'start'; o.dy = p[1] >= 0 ? -12 : 23; } if (Math.abs(p[0]) <= 1.02 * R && Math.abs(p[1]) <= R) g.text(...p, s, { ...o, c }); };
        tag(y, tx`\([v]_B\)`); if (Math.hypot(...Ay) > 0.05) tag(Ay, tx`\([Av]_B\)`, 'c2');
      } else g.text(0, 0.3, T('no basis: the two vectors are parallel', '基底ではありません：2つのベクトルが平行です'), { small: true, c: 'c2' });
      L.legend(ctx.host, [{ kind: 'fill', c: 'c4', label: T(tx`the tile of the basis \(b_1,b_2\)`, tx`基底 \(b_1,b_2\) のタイル`) }, { kind: 'fill', c: 'hl', label: T('its image under the map', '写像によるその像') }, { c: 'ink', label: tx`\(v\)` }, { c: 'c2', label: tx`\(Av\)` }, ...(m.eig.length ? [{ c: 'muted', dash: true, label: T('eigen-directions', '固有方向') }] : [])]);
      const off = B ? Math.max(Math.abs(B[1]), Math.abs(B[2])) : 1, diag = B && off < 1e-6;
      ctx.readout([{ k: tx`\(A\)`, v: tx`\(${matT(A)}\)` }, { k: tx`\(P^{-1}AP\)`, v: B ? tx`\(${matT(B.map(z0))}\)` : T('undefined', '定義されない'), tone: diag ? 'good' : 'key' }, { k: T('trace of both', '両方のトレース'), v: fmt(A[0] + A[3]) }, { k: T('determinant of both', '両方の行列式'), v: fmt(det2(A)) }],
        bad ? T(tx`\(b_1\) and \(b_2\) are parallel, so \(P\) has no inverse and there are no coordinates to change to.`, tx`\(b_1\) と \(b_2\) が平行なので \(P\) は逆行列をもたず、移るべき座標がありません。`)
          : diag ? T('Both basis vectors are eigenvectors: in this basis the map only stretches each axis, and the matrix is diagonal.', '2つの基底ベクトルがどちらも固有ベクトルです。この基底では写像は各軸を伸縮するだけで、行列は対角になります。')
            : m.eig.length === 2 ? T(tx`The entries change with the basis, the trace and the determinant do not. Put \(b_1\) and \(b_2\) on the two dashed lines.`, tx`成分は基底によって変わりますが、トレースと行列式は変わりません。\(b_1\) と \(b_2\) を2本の破線の上に置いてみてください。`)
              : m.eig.length === 1 ? T('A shear has only one eigen-direction, so no basis makes its matrix diagonal. The best that can be done is a triangular one.', 'せん断の固有方向は1つだけなので、どの基底でも行列は対角になりません。できるのは三角行列にすることまでです。')
                : T('A quarter turn moves every direction, so it has no real eigenvector and no real basis makes its matrix diagonal.', '90度回転はどの方向も動かすので実固有ベクトルをもたず、実数の基底では対角になりません。'));
    },
  };

  /* ---------- 8. Cayley-Hamilton: the third power is forced ---------- */
  const CH_V0 = [[0.65, 0.4, 1.1], [1.1, -0.15, 0.8], [0.1, 1.3, -0.45]];   // a starting vector per kind whose images separate well in the first view
  function chData(v, st) {
    const kind = Math.round(v.kind), A = chMatrix(kind, v.l1, v.l2, v.l3), p = charPoly(A), x = st.x || CH_V0[kind], v1 = mulV(A, x), v2 = mulV(A, v1), v3 = mulV(A, v2);
    const q1 = scale3(x, p.d), q2 = add3(q1, v1, -p.s), q3 = add3(q2, v2, p.t);      // d x, then -s A x, then t A^2 x
    const ext = Math.max(0.5, ...[x, v1, v2, v3, q1, q2, q3].map((w) => Math.hypot(...w)));
    return { kind, A, p, x, v1, v2, v3, q1, q2, q3, k: Math.min(2.4, 1.68 / ext), miss: Math.hypot(...sub3(q3, v3)) };
  }
  const signT = (x, s) => { const m = fmt(Math.abs(x), 2); return m === '0' ? '' : `${x < 0 ? '-' : '+'}${s && m === '1' ? '' : m}${s}`; };
  function chSide(ctx, v, d, st) {
    st.g2.replaceChildren(); st.leg.replaceChildren();
    const { t, s, d: dd } = d.p, p = (x) => x ** 3 - t * x * x + s * x - dd;
    const g = L.fig(st.g2, { x: [-1.7, 1.7], y: [-3.4, 3.4], aspect: 0.9, maxH: 400, xlabel: tx`\(\lambda\)`, ylabel: tx`\(p(\lambda)\)` });
    g.line(L.sample(-1.7, 1.7, 240, p), { c: 'c1', w: 2.8 });
    const real = d.kind === 0 ? [['l1', v.l1], ['l2', v.l2], ['l3', v.l3]] : d.kind === 1 ? [['l3', v.l3]] : [['l1', v.l1], ['l3', v.l3]];
    real.forEach(([key, x]) => g.handle(x, 0, { c: 'hl', axis: 'x', snap: 0.05, bounds: [-1.5, 1.5, 0, 0], label: T('Eigenvalue', '固有値'), onDrag: (q) => ctx.set(key, Math.round(q * 20) / 20) }));
    // the curve lies above the axis to the right of its last root, so the lower right corner is free, except between a double root and a larger simple one
    const low = d.kind === 2 && v.l3 > v.l1 + 1.2, note = { small: true, c: 'muted', anchor: low ? 'start' : 'end' }, nx = low ? -1.6 : 1.6, ny = low ? 2.3 : -2.95;
    if (d.kind === 1) g.text(nx, ny, T(tx`the other two roots are \(${fmt(v.l1, 2)}\pm${fmt(Math.abs(v.l2), 2)}\,i\)`, tx`ほかの2つの根は \(${fmt(v.l1, 2)}\pm${fmt(Math.abs(v.l2), 2)}\,i\)`), note);
    if (d.kind === 2) g.text(nx, ny, T(tx`double root \(\lambda_1\), with a single eigenvector`, tx`重根 \(\lambda_1\)、固有ベクトルは1本だけ`), note);
    L.legend(st.leg, [{ c: 'ink', label: tx`\(v\)` }, { c: 'c1', label: tx`\(Av\)` }, { c: 'c3', label: tx`\(A^2v\)` }, { c: 'hl', label: tx`\(A^3v\)` }, { c: 'c4', label: T(tx`the path \(dv\), then \(-sAv\), then \(tA^2v\)`, tx`経路 \(dv\)、次に \(-sAv\)、次に \(tA^2v\)`) }]);
    ctx.readout([{ k: tx`\(p(\lambda)\)`, v: tx`\(\lambda^3${signT(-t, '\\lambda^2')}${signT(s, '\\lambda')}${signT(-dd, '')}\)`, tone: 'key' }, { k: T(tx`\(t=\operatorname{tr}A\)`, tx`\(t=\operatorname{tr}A\)`), v: fmt(z0(t), 3) }, { k: tx`\(s\)`, v: fmt(z0(s), 3) }, { k: tx`\(d=\det A\)`, v: fmt(z0(dd), 3) }, { k: tx`\(|p(A)v|\)`, v: fmt(d.miss < 1e-9 ? 0 : d.miss, 3), tone: 'good' }],
      d.kind === 2 ? T('This matrix cannot be diagonalized, so an argument with a basis of eigenvectors is not available, and the path still ends at the tip: the theorem needs no such basis.', 'この行列は対角化できないので、固有ベクトルの基底による議論は使えません。それでも経路は先端で終わります。定理にはそのような基底は要りません。')
        : T(tx`The violet path uses only \(v\), \(Av\) and \(A^2v\), weighted by the coefficients of \(p\), and it always ends at the tip of \(A^3v\). Drag \(v\) or the roots.`, tx`紫の経路は \(v\)、\(Av\)、\(A^2v\) だけを \(p\) の係数の重みで使い、いつも \(A^3v\) の先端で終わります。\(v\) や根をドラッグしてください。`));
  }
  // Labels in the screen: each stands off its tip, away from the origin, and the angles between them are opened until no two crowd.
  // It runs on every drawn frame, so the labels keep their places while the view turns.
  function nearLabels(S, items, off, gap, ring = 0) {
    const w = S.canvas.clientWidth, h = S.canvas.clientHeight, cam = S.camera, V3 = S.THREE.Vector3; cam.updateMatrixWorld();
    const px = (p) => { const q = new V3(p[0], p[1], p[2]).project(cam); return [((q.x + 1) / 2) * w, ((1 - q.y) / 2) * h]; }, z0 = new V3(0, 0, 0).project(cam).z, o = px([0, 0, 0]);
    const ls = items.map(({ lab, tip }) => { const q = px(tip), x = q[0] - o[0], y = q[1] - o[1]; return { lab, r: Math.hypot(x, y), a: Math.atan2(y, x) }; }).sort((a, b) => a.a - b.a), n = ls.length, g = Math.min(gap, (1.9 * Math.PI) / n);
    if (n > 1) for (let k = 0; k < 80; k++) for (let i = 0; i < n; i++) { const A = ls[i], B = ls[(i + 1) % n], d = B.a - A.a + (i === n - 1 ? 2 * Math.PI : 0); if (d < g) { A.a -= (g - d) / 2; B.a += (g - d) / 2; } }
    for (const l of ls) { const r = Math.max(l.r + off, ring * h), x = Math.min(w - 22, Math.max(22, o[0] + r * Math.cos(l.a))), y = Math.min(h - 40, Math.max(x > w - 130 ? 58 : 18, o[1] + r * Math.sin(l.a))); l.lab.p = new V3((x / w) * 2 - 1, 1 - (y / h) * 2, z0).unproject(cam); }
  }
  D['la-cayley-hamilton'] = {
    three: true,
    render(ctx, v) {
      const st = frame(ctx, T(tx`A vector \(v\) and its images under \(A\), \(A^2\) and \(A^3\), drawn to a common scale. The violet path adds multiples of the first three and arrives at the fourth. Drag \(v\).`, tx`ベクトル \(v\) と、\(A\)、\(A^2\)、\(A^3\) によるその像を共通の縮尺で描いています。紫の経路は最初の3つの定数倍を足して4つ目に着きます。\(v\) をドラッグしてください。`),
        T(tx`The characteristic polynomial \(p\). Its roots are the eigenvalues, and its coefficients are the weights of the path. Drag the roots.`, tx`特性多項式 \(p\) です。根が固有値で、係数が経路の重みです。根をドラッグしてください。`));
      const d0 = chData(v, st);
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.86, maxH: 480, camera: [2.5, -5.0, 2.4], target: [0, 0, 0], fov: 33, shadows: false,
        init(S) {
          st.flat = false;
          S.axes({ len: 1.5, negFrac: 1, r: 0.0065, names: ['', '', ''] });
          st.ball = S.sphere([0, 0, 0], 0.05, { c: 'ink' });
          st.vec = [['ink', 0.02], ['c1', 0.024], ['c3', 0.024], ['hl', 0.034]].map(([c, r]) => S.arrow([0, 0, 0], [1, 0, 0], { c, r }));
          st.path = [0.03, 0.018, 0.018].map((r) => S.arrow([0, 0, 0], [1, 0, 0], { c: 'c4', r, head: 0.12 }));   // the first piece is a sleeve on v
          st.joints = S.points([[0, 0, 0], [0, 0, 0]], { max: 2, r: 0.036, c: 'c4' });
          st.vl = [[tx`\(v\)`, 'ink'], [tx`\(Av\)`, 'c1'], [tx`\(A^2v\)`, 'c3'], [tx`\(A^3v\)`, 'hl']].map(([s, c]) => S.label(s, [0, 0, 0], { c, align: 'middle', dy: 8, to: [0, 0, 0] }));
          st.pl = [tx`\(d\,v\)`, tx`\(-s\,Av\)`, tx`\(t\,A^2v\)`].map((s) => S.label(s, [0, 0, 0], { c: 'c4', small: true, align: 'middle', dy: 8, to: [0, 0, 0] })); st.seen = [];
          S.animate(() => { nearLabels(S, st.seen, 34, 0.5, 0.27); return false; });
          st.hv = S.handle([1, 0, 0], { c: 'ink', r: 0.07, facing: true, onDrag: (q) => { const k = st.k, p = scale3([q.x, q.y, q.z], 1 / k), l = Math.hypot(...p) || 1, m = L.clamp(l, 0.4, 1.6); st.x = scale3(p, m / l); ctx.redraw(); return scale3(st.x, st.k); } });
        },
        update(S, vv) {
          const d = chData(vv, st), k = d.k; st.k = k;
          const vs = [d.x, d.v1, d.v2, d.v3].map((w) => scale3(w, k)), qs = [[0, 0, 0], d.q1, d.q2, d.q3].map((w) => scale3(w, k));
          st.hv.at(vs[0]); st.seen = [];
          vs.forEach((w, i) => { const l = Math.hypot(...w), on = l > 0.05; st.vec[i].visible = on; st.vl[i].show(on); if (on) { st.vec[i].set([0, 0, 0], w); st.vl[i].point(w); st.seen.push({ lab: st.vl[i], tip: w }); } });
          st.path.forEach((a, i) => { const w = sub3(qs[i + 1], qs[i]), on = Math.hypot(...w) > 0.04; a.visible = on; const far = on && Math.hypot(...w) > 0.16; st.pl[i].show(far); if (on) { a.set(qs[i], w); if (far) { const m = add3(qs[i], w, 0.5); st.pl[i].point(m); st.seen.push({ lab: st.pl[i], tip: m }); } } });
          st.joints.update([qs[1], qs[2]]);
          S.invalidate(); chSide(ctx, vv, d, st);
        },
        fallback(cx, vv) {
          st.flat = true; st.v3.replaceChildren();
          L.setText(st.cap1, T(tx`A vector \(v\) and its images under \(A\), \(A^2\) and \(A^3\), in a fixed oblique view. The violet path adds multiples of the first three and arrives at the fourth.`, tx`ベクトル \(v\) と、\(A\)、\(A^2\)、\(A^3\) によるその像を、固定した斜めの視点から描いています。紫の経路は最初の3つの定数倍を足して4つ目に着きます。`));
          const d = chData(vv, st), O = ortho([3.4, -4.3, 2.6], [0, 0, 0]), vs = [d.x, d.v1, d.v2, d.v3].map((w) => scale3(w, d.k)), qs = [[0, 0, 0], d.q1, d.q2, d.q3].map((w) => scale3(w, d.k)), ax = I3.flatMap((e) => [scale3(e, 1.9), scale3(e, -1.9)]);
          const f = orthoFig(st.v3, [...ax, ...vs, ...qs], O);
          I3.forEach((e) => f.line([O.P(scale3(e, -1.9)), O.P(scale3(e, 1.9))], { c: 'muted', w: 1, op: 0.6 }));
          vs.forEach((w, i) => { if (Math.hypot(...w) < 0.05) return; const q = O.P(w), c = ['ink', 'c1', 'c3', 'hl'][i]; f.arrow([0, 0], q, { c, w: i === 3 ? 3.4 : 2.4 }); f.text(...q, [tx`\(v\)`, tx`\(Av\)`, tx`\(A^2v\)`, tx`\(A^3v\)`][i], { c, dx: q[0] >= 0 ? 9 : -9, dy: q[1] >= 0 ? -8 : 18, anchor: q[0] >= 0 ? 'start' : 'end' }); });
          [0, 1, 2].forEach((i) => { if (Math.hypot(...sub3(qs[i + 1], qs[i])) > 0.04) f.arrow(O.P(qs[i]), O.P(qs[i + 1]), { c: 'c4', w: 2, dash: '6 3' }); });
          chSide(cx, vv, d, st);
        },
      });
      if (!st.__v3 && !st.flat) chSide(ctx, v, d0, st);
    },
  };
})();
