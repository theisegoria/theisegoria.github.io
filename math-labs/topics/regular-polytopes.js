'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;

  /* ---------- model (pure, checked by checks/regular-polytopes.cjs) ---------- */
  const PHI = (1 + Math.sqrt(5)) / 2;
  const dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
  const add = (a, b, k = 1) => a.map((x, i) => x + k * b[i]);
  const mul = (a, k) => a.map((x) => x * k);
  const len = (a) => Math.sqrt(dot(a, a));
  const unit = (a) => mul(a, 1 / (len(a) || 1));
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const det3 = (a, b, c) => dot(a, cross(b, c));
  const clamp1 = (x) => Math.max(-1, Math.min(1, x));

  /* 1. q regular p-gons round a corner */
  const corner = (p, q) => {
    const alpha = PI * (p - 2) / p, sum = q * alpha, k = 4 - (p - 2) * (q - 2), type = k > 0 ? 1 : k === 0 ? 0 : -1;
    const o = { p, q, alpha, sum, gap: TAU - sum, type };
    if (k > 0) { o.V = 4 * p / k; o.E = 2 * p * q / k; o.F = 4 * q / k; o.dih = 2 * Math.asin(clamp1(Math.cos(PI / q) / Math.sin(PI / p))); }
    return o;
  };
  // faces of the solid {p, q}: vertices on a sphere, faces as outward-oriented cycles, by folding round corners
  // a face folded out of its parent: shared edge a->b of the parent (counterclockwise from outside), turned down by rho
  const childFace = (P, k, rho) => {
    const p = P.pts.length, a = P.pts[k], b = P.pts[(k + 1) % p], e = unit(add(b, a, -1)), out = cross(e, P.n), c = Math.cos(rho), s = Math.sin(rho);
    const d = add(mul(out, c), P.n, -s), n = add(mul(P.n, c), out, s), L1 = len(add(b, a, -1)), pts = [];
    // the child runs b -> a along the shared edge
    const R = L1 / (2 * Math.sin(PI / p)), ap = L1 / (2 * Math.tan(PI / p)), ctr = add(mul(add(a, b), 0.5), d, ap);
    const x = unit(add(b, ctr, -1)), y = cross(n, x);
    for (let i = 0; i < p; i++) { const t = TAU * i / p; pts.push(add(ctr, add(mul(x, R * Math.cos(t)), y, R * Math.sin(t)))); }
    return { pts, n, ctr };
  };
  /* A net of {p, q}: face 0..q-1 stand round the marked corner (vertex 0 of each), the rest hang from them.
     tree[i] = [parent, edge of the parent]; the child's edge 0 is the shared one. */
  const NETS = {
    '3,3': [null, [0, 0], [1, 1], [2, 2]], '4,3': [null, [0, 0], [1, 1], [0, 1], [1, 2], [2, 2]], '3,4': [null, [0, 0], [1, 1], [2, 1], [0, 1], [1, 2], [2, 2], [3, 2]],
    '5,3': [null, [0, 0], [1, 1], [0, 1], [0, 2], [3, 3], [1, 2], [1, 3], [6, 3], [2, 2], [2, 3], [9, 3]],
    '3,5': [null, [0, 0], [1, 1], [2, 1], [3, 1], [0, 1], [5, 1], [6, 2], [1, 2], [8, 1], [9, 2], [2, 2], [11, 1], [12, 2], [3, 2], [14, 1], [15, 2], [4, 2], [17, 1], [18, 2]],
  };
  // the flat or part-folded net with every hinge turned by rho; returns faces with the marked corner at the origin, its axis along z
  const foldNet = (p, q, rho, tree, all = true) => {
    const R = 1 / (2 * Math.sin(PI / p)), ap = 1 / (2 * Math.tan(PI / p));
    const f0 = { pts: [], n: [0, 0, 1], ctr: [0, 0, 0] };
    for (let i = 0; i < p; i++) { const t = TAU * i / p; f0.pts.push([R * Math.cos(t), R * Math.sin(t), 0]); }
    const F = [f0];
    for (let i = 1; i < (all ? tree.length : q); i++) F.push(childFace(F[tree[i][0]], tree[i][1], rho));
    return F;
  };
  // edge directions u_0..u_q at the corner of the fan of q faces when every hinge is turned by rho: a cone about z
  const coneFan = (p, q, rho) => {
    const al = PI * (p - 2) / p, ch = Math.cos(al) ** 2 - Math.sin(al) ** 2 * Math.cos(rho);         // angle between u0 and u2: interior dihedral PI - rho
    const g2 = Math.acos(clamp1(ch));                                                                // cone: chord1 = 2 sin(al/2) = 2 sin th sin(D/2), chord2 = 2 sin(g2/2) = 2 sin th sin D
    const cD = clamp1(Math.sin(g2 / 2) / (2 * Math.sin(al / 2))), D = 2 * Math.acos(cD), sth = Math.min(1, Math.sin(al / 2) / Math.sin(D / 2));
    const straight = rho < 1e-9, step = straight ? al : D, th = straight ? PI / 2 : Math.asin(sth);
    return { step, th, u: Array.from({ length: q + 1 }, (_, i) => { const f = (i - q / 2) * step; return [-Math.sin(th) * Math.sin(f), Math.sin(th) * Math.cos(f), -Math.cos(th)]; }) };
  };
  // the wedge still open between the first and last edge of the fan
  const openGap = (p, q, rho) => { const { step, th } = coneFan(p, q, rho), rest = TAU - q * step; return Math.sign(rest) * Math.acos(clamp1(Math.cos(th) ** 2 + Math.sin(th) ** 2 * Math.cos(Math.min(PI, Math.abs(rest))))); };
  /* q rigid faces with more than 360 degrees between them. No cone holds them, so the ring of edges has to wave above and below:
     lat_i = A cos(2 pi m i / q + phase), with A solved so that the ring closes after exactly one turn. t rocks the phase. */
  const RUFFLE = { '4,5': [2, 40], '5,4': [2, 40], '6,4': [2, 32], '4,6': [3, 40], '5,5': [2, 7], '5,6': [3, 32], '6,6': [3, 24] };
  const ruffle = (p, q, t) => {
    const al = PI * (p - 2) / p;
    if (p === 6 && q === 5) return { ...ruffle(6, 6, t), u: ruffle(6, 6, t).u.slice(0, 6), open: true };          // five hexagons do not close up without collisions: five of a ring of six
    const [m, w] = RUFFLE[p + ',' + q], ph = (2 * t - 1) * w * PI / 180, lat = (A, i) => A * Math.cos(TAU * m * i / q + ph);
    const turn = (A) => { const out = [0]; for (let i = 0; i < q; i++) { const a = lat(A, i), b = lat(A, i + 1); out.push(out[i] + Math.acos(clamp1((Math.cos(al) - Math.sin(a) * Math.sin(b)) / (Math.cos(a) * Math.cos(b))))); } return out; };
    let lo = 0, hi = 0.01; while (turn(hi)[q] > TAU && hi < 1.5) { lo = hi; hi += 0.01; }
    for (let k = 0; k < 60; k++) { const c = (lo + hi) / 2; if (turn(c)[q] > TAU) lo = c; else hi = c; }
    const A = (lo + hi) / 2;
    return { A, u: turn(A).map((g, i) => { const a = lat(A, i); return [Math.cos(a) * Math.sin(g), -Math.cos(a) * Math.cos(g), Math.sin(a)]; }) };
  };
  // a regular p-gon of side 1 whose corner sits at the origin between the unit edge directions u and v
  const wedgeFace = (p, u, v) => {
    const n = unit(cross(u, v)), m = unit(add(u, v)), R = 1 / (2 * Math.sin(PI / p)), ctr = mul(m, R), x = mul(m, -1), y = cross(n, x);
    return { n, ctr, pts: Array.from({ length: p }, (_, i) => { const f = TAU * i / p; return add(ctr, add(mul(x, R * Math.cos(f)), y, R * Math.sin(f))); }) };
  };

  /* 2. the six regular polytopes of four dimensions, circumradius 1, with an outward normal for every cell */
  const NAMES = ['5', '8', '16', '24', '120', '600'];
  const SYMBOL = [[3, 3, 3], [4, 3, 3], [3, 3, 4], [3, 4, 3], [5, 3, 3], [3, 3, 5]];
  const COUNTS = [[5, 10, 10, 5], [16, 32, 24, 8], [8, 24, 32, 16], [24, 96, 96, 24], [600, 1200, 720, 120], [120, 720, 1200, 600]];
  const qmul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
  const signs = (v) => { let out = [[]]; for (const x of v) out = out.flatMap((r) => (Math.abs(x) < 1e-12 ? [[...r, 0]] : [[...r, x], [...r, -x]])); return out; };
  const evenPerms = [[0, 1, 2, 3], [0, 2, 3, 1], [0, 3, 1, 2], [1, 0, 3, 2], [1, 2, 0, 3], [1, 3, 2, 0], [2, 0, 1, 3], [2, 1, 3, 0], [2, 3, 0, 1], [3, 0, 2, 1], [3, 1, 0, 2], [3, 2, 1, 0]];
  const icosians = () => [...[0, 1, 2, 3].flatMap((i) => [1, -1].map((s) => [0, 1, 2, 3].map((j) => (i === j ? s : 0)))), ...signs([0.5, 0.5, 0.5, 0.5]), ...signs([PHI / 2, 0.5, 1 / (2 * PHI), 0]).flatMap((v) => evenPerms.map((s) => s.map((i) => v[i])))];
  const cache = [];
  const polytope = (k) => {
    if (cache[k]) return cache[k];
    let V, N;
    if (k === 0) { V = [[0, 0, 0, 1], ...[[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map((v) => [...v.map((x) => x * Math.sqrt(5) / 4), -0.25])]; N = V.map((v) => mul(v, -1)); }
    const E8 = [0, 1, 2, 3].flatMap((i) => [1, -1].map((s) => [0, 1, 2, 3].map((j) => (i === j ? s : 0)))), H16 = signs([0.5, 0.5, 0.5, 0.5]);
    if (k === 1) { V = H16; N = E8; }
    if (k === 2) { V = E8; N = H16; }
    if (k === 3) { V = [...E8, ...H16]; N = []; for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) for (const a of [1, -1]) for (const b of [1, -1]) N.push([0, 1, 2, 3].map((x) => (x === i ? a : x === j ? b : 0) / Math.SQRT2)); }
    if (k >= 4) {
      const Q = icosians(), near = Q.map((a) => Q.map((b, j) => j).filter((j) => { const d = dot(a, Q[j]); return d > 0.8 && d < 0.82; })), cells = [];
      for (let a = 0; a < 120; a++) for (const b of near[a]) if (b > a) for (const c of near[b]) if (c > b && near[a].includes(c)) for (const d of near[c]) if (d > c && near[a].includes(d) && near[b].includes(d)) cells.push([a, b, c, d]);
      const T600 = cells.map((c) => unit(c.reduce((s, i) => add(s, Q[i]), [0, 0, 0, 0])));
      if (k === 5) { V = Q; N = T600; } else { V = T600; N = Q; }
    }
    // cells: the vertices on each supporting hyperplane; faces: what two neighboring cells share; edges: what the faces share
    const h = Math.max(...V.map((v) => dot(v, N[0]))), C = N.map((n) => V.map((v, i) => i).filter((i) => dot(V[i], n) > h - 1e-9));
    let cn = -1; for (let j = 1; j < N.length; j++) cn = Math.max(cn, dot(N[0], N[j]));
    const inC = C.map((c) => new Set(c)), F = [], FC = [], CF = C.map(() => []), E = new Map();
    for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) {
      if (dot(N[i], N[j]) < cn - 1e-9) continue;
      const f = C[i].filter((v) => inC[j].has(v)); if (f.length < 3) continue;
      const c = mul(f.reduce((s, v) => add(s, V[v]), [0, 0, 0, 0]), 1 / f.length), x = unit(add(V[f[0]], c, -1)); let y = add(V[f[1]], c, -1); y = unit(add(y, x, -dot(x, y)));
      f.sort((a, b) => { const g = (v) => { const d = add(V[v], c, -1); return Math.atan2(dot(d, y), dot(d, x)); }; return g(a) - g(b); });
      CF[i].push(F.length); CF[j].push(F.length); F.push(f); FC.push([i, j]);
      f.forEach((a, m) => { const b = f[(m + 1) % f.length]; E.set(Math.min(a, b) * 1000 + Math.max(a, b), [Math.min(a, b), Math.max(a, b)]); });
    }
    const edges = [...E.values()], edge = len(add(V[edges[0][0]], V[edges[0][1]], -1));
    // edges of each cell, for slicing
    const CE = C.map((c, i) => { const m = new Map(); CF[i].forEach((g) => F[g].forEach((a, z) => { const b = F[g][(z + 1) % F[g].length]; m.set(Math.min(a, b) * 1000 + Math.max(a, b), [Math.min(a, b), Math.max(a, b)]); })); return [...m.values()]; });
    return (cache[k] = { k, V, N, C, F, FC, CF, E: edges, CE, h, edge });
  };
  // the rotation that carries the unit vector d to the w axis: multiply by the conjugate quaternion on the right
  const toW = (d) => { const c = [-d[0], -d[1], -d[2], d[3]]; return (v) => qmul(v, c); };
  // turn the 3D part so that a points along +z and b lies in the xz half-plane
  const upright = (a, b) => { const z = unit(a), x = unit(add(b, z, -dot(b, z))), y = cross(z, x); return (v) => [dot(x, v), dot(y, v), dot(z, v), v[3]]; };
  /* polytope k set down with a cell (dir 1) or a corner (dir 0) at the top of the w axis; the painted cell of the
     projection is cell `top`, whose normal is +w when dir is 1 */
  const placed = (() => {
    const memo = new Map();
    return (k, dir) => {
      const key = k + ',' + dir; if (memo.has(key)) return memo.get(key);
      const P = polytope(k), top = dir ? P.N.reduce((m, n, i) => (n[3] > P.N[m][3] + 1e-9 ? i : m), 0) : 0, G = toW(dir ? P.N[top] : P.V[0]);
      let V = P.V.map(G), N = P.N.map(G), a, b;
      if (dir) { const f = P.F[P.CF[top][0]], c = f.reduce((s, i) => add(s, V[i]), [0, 0, 0, 0]); a = c.slice(0, 3); b = V[f[0]].slice(0, 3); if (len(a) < 1e-9) a = [0, 0, 1]; }
      else { const e = P.E.filter((q) => q.includes(0)).map((q) => V[q[0] === 0 ? q[1] : q[0]].slice(0, 3)); a = e[0]; b = e.find((x) => Math.abs(dot(unit(x), unit(a))) < 0.95); }
      const U = upright(a, b); V = V.map(U); N = N.map(U);
      const out = { ...P, V, N, top, wMax: Math.max(...V.map((v) => v[3])), wMin: Math.min(...V.map((v) => v[3])) };
      memo.set(key, out); return out;
    };
  })();
  // two independent turns: alpha in the zw plane, beta in the xy plane; then the shadow cast from a lamp at distance d on the w axis
  const turn4 = (v, a, b) => { const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b); return [v[0] * cb - v[1] * sb, v[0] * sb + v[1] * cb, v[2] * ca - v[3] * sa, v[2] * sa + v[3] * ca]; };
  const shadow = (v, d) => { const s = d / (d - v[3]); return [v[0] * s, v[1] * s, v[2] * s]; };
  // signed volume enclosed by the shadows of the faces of cell c, divided by the true volume of the cell
  const cellFaces = (P, c) => P.CF[c].map((g) => { const f = P.F[g], a = f.map((i) => P.V[i]), n = P.N[c], ctr = mul(P.C[c].reduce((s, i) => add(s, P.V[i]), [0, 0, 0, 0]), 1 / P.C[c].length); const u = add(a[1], a[0], -1), w = add(a[2], a[1], -1), o = add(a[0], ctr, -1);
    // orientation inside the cell's own 3-space, whose fourth axis is n: positive 4 x 4 determinant is outward
    const M = [o, u, w, n], det4 = (m) => m[0].reduce((s, x, j) => s + (j % 2 ? -1 : 1) * x * det3(...[1, 2, 3].map((r) => m[r].filter((_, z) => z !== j))), 0); return det4(M) > 0 ? f : [...f].reverse(); });
  const loopVol = (loops, pts) => loops.reduce((s, f) => { for (let i = 1; i + 1 < f.length; i++) s += det3(pts[f[0]], pts[f[i]], pts[f[i + 1]]) / 6; return s; }, 0);
  const cellVol = (() => { const memo = []; return (k) => memo[k] ??= (() => { const P = placed(k, 1), pts = P.V.map((v) => v.slice(0, 3)); return Math.abs(loopVol(cellFaces(P, P.top), pts)); })(); })();
  const shadowRatio = (k, a, d) => { const P = placed(k, 1), pts = {}; P.C[P.top].forEach((i) => { pts[i] = shadow(turn4(P.V[i], a, 0), d); }); return loopVol(P._loops ||= cellFaces(P, P.top), pts) / cellVol(k); };

  /* 3. the section of a placed polytope by the space w = h: one polygon per cell it meets, one edge per face */
  const slice = (P, h) => {
    for (const v of P.V) if (Math.abs(v[3] - h) < 1e-9) { h += h > 0 ? -1e-7 : 1e-7; break; }
    const cut = (a, b) => { const A = P.V[a], B = P.V[b], t = (h - A[3]) / (B[3] - A[3]); return [A[0] + t * (B[0] - A[0]), A[1] + t * (B[1] - A[1]), A[2] + t * (B[2] - A[2])]; }, across = ([a, b]) => (P.V[a][3] - h) * (P.V[b][3] - h) < 0;
    const faces = [], segs = []; let vol = 0;
    P.CE.forEach((E, c) => {
      const pts = E.filter(across).map(([a, b]) => cut(a, b)); if (pts.length < 3) return;
      const N = P.N[c], m = Math.hypot(N[0], N[1], N[2]), n = [N[0] / m, N[1] / m, N[2] / m], o = mul(pts.reduce((s, p) => add(s, p), [0, 0, 0]), 1 / pts.length), x = unit(add(pts[0], o, -1)), y = cross(n, x);
      const ang = (p) => { const d = add(p, o, -1); return Math.atan2(dot(d, y), dot(d, x)); }; pts.sort((a, b) => ang(a) - ang(b));
      let A = 0; for (let i = 1; i + 1 < pts.length; i++) A += dot(n, cross(add(pts[i], pts[0], -1), add(pts[i + 1], pts[0], -1))) / 2;
      vol += A * dot(n, o) / 3; faces.push({ c, n, pts, w: N[3], area: A });
    });
    P.F.forEach((f) => { const e = f.map((a, i) => [a, f[(i + 1) % f.length]]).filter(across); if (e.length === 2) segs.push([cut(...e[0]), cut(...e[1])]); });
    const corners = P.E.filter(across).length;
    return { h, faces, segs, corners, vol };
  };
  // section volume against depth in units of the edge, and the 4-volume under it
  const profile = (() => {
    const memo = new Map();
    return (k, dir, n = 160) => { const key = k + ',' + dir + ',' + n; if (!memo.has(key)) { const P = placed(k, dir), e = P.edge; const pts = Array.from({ length: n + 1 }, (_, i) => { const s = i / n, h = P.wMax + (P.wMin - P.wMax) * s; return [s, i === 0 || i === n ? slice(P, h).vol / e ** 3 : slice(P, h).vol / e ** 3]; });
      memo.set(key, { pts, depth: (P.wMax - P.wMin) / e, layers: [...P.V.reduce((m, v) => { const z = Math.round((P.wMax - v[3]) / (P.wMax - P.wMin) * 1e6) / 1e6; return m.set(z, (m.get(z) || 0) + 1); }, new Map())].sort((a, b) => a[0] - b[0]) }); } return memo.get(key); };
  })();
  // hypervolume with edge 1
  const HYPER = [Math.sqrt(5) / 96, 1, 1 / 6, 2, 15 * (105 + 47 * Math.sqrt(5)) / 4, 25 * (2 + Math.sqrt(5)) / 4];
  // the same trip one dimension down: a Platonic solid through a plane, corner first or face first
  const SOLID = [[3, 3], [4, 3], [3, 4], null, [5, 3], [3, 5]];
  const solid3 = (() => {
    const memo = new Map();
    return (k, dir) => {
      if (!SOLID[k]) return null; const key = k + ',' + dir; if (memo.has(key)) return memo.get(key);
      const I = [0, 1, 2], S3 = signs([1, 1, 1]), cyc = (v) => [[v[0], v[1], v[2]], [v[1], v[2], v[0]], [v[2], v[0], v[1]]];
      let V = k === 0 ? [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]] : k === 1 ? S3 : k === 2 ? I.flatMap((i) => [1, -1].map((s) => I.map((j) => (i === j ? s : 0)))) : k === 4 ? [...S3, ...signs([0, 1 / PHI, PHI]).flatMap(cyc)] : signs([0, 1, PHI]).flatMap(cyc);
      V = V.map(unit); let m = 9; for (let i = 1; i < V.length; i++) m = Math.min(m, len(add(V[0], V[i], -1)));
      const E = []; for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) if (Math.abs(len(add(V[i], V[j], -1)) - m) < 1e-6) E.push([i, j]);
      let z = V[0]; if (dir) { const p = SOLID[k][0], nb = E.filter((e) => e[0] === 0).map((e) => e[1]); if (p === 3) { const c = E.find((e) => nb.includes(e[0]) && nb.includes(e[1])); z = unit(add(add(V[0], V[c[0]]), V[c[1]])); } else z = unit(cross(add(V[nb[0]], V[0], -1), add(V[nb[1]], V[0], -1))); if (dot(z, V[0]) < 0) z = mul(z, -1); }
      const b = V.find((v) => len(cross(v, z)) > 0.3), U = upright(z, b); V = V.map((v) => U([...v, 0]).slice(0, 3));
      const o = { V, E, edge: m, zMax: Math.max(...V.map((v) => v[2])), zMin: Math.min(...V.map((v) => v[2])) }; memo.set(key, o); return o;
    };
  })();
  const slice3 = (B, h) => { for (const v of B.V) if (Math.abs(v[2] - h) < 1e-9) { h += h > 0 ? -1e-7 : 1e-7; break; } const pts = B.E.filter(([a, b]) => (B.V[a][2] - h) * (B.V[b][2] - h) < 0).map(([a, b]) => { const A = B.V[a], C = B.V[b], t = (h - A[2]) / (C[2] - A[2]); return [A[0] + t * (C[0] - A[0]), A[1] + t * (C[1] - A[1])]; }); return pts.sort((p, q) => Math.atan2(p[1], p[0]) - Math.atan2(q[1], q[0])); };
  (window.LabModels = window.LabModels || {})['regular-polytopes'] = { PHI, corner, coneFan, openGap, foldNet, NETS, ruffle, wedgeFace, polytope, placed, COUNTS, SYMBOL, HYPER, turn4, shadow, shadowRatio, cellVol, slice, profile, solid3, slice3, dot, add, len, unit, cross };

  /* ---------- shared pieces of the figures ---------- */
  // two columns: the 3D scene on the left; on the right, figures that each carry their own caption
  function frame(ctx, cap, side) {
    const st = ctx.state;
    if (st.frame && st.frame.isConnected) return st;
    ctx.host.replaceChildren();
    st.frame = L.h('div', '', ctx.host);
    const row = L.h('div', 'lab-row is-wide', st.frame);
    st.colA = L.h('div', 'lab-col', row); st.colB = L.h('div', 'lab-col', row);
    st.cap = L.h('p', 'lab-cap', st.colA); L.setText(st.cap, cap); st.v3 = L.h('div', '', st.colA);
    st.g = side.map((c) => { const d = L.h('div', '', st.colB), p = L.h('p', 'lab-cap', d); L.setText(p, c); const g = L.h('div', '', d); g.capEl = p; return g; });
    st.bar = L.h('div', '', st.frame); st.leg = L.h('div', '', st.frame);
    return st;
  }
  // tapered rods between moving points, one mesh: update([[a, b, ra, rb, colorA, colorB], ...])
  function rods(S, max, o = {}) {
    const TH = S.THREE, K = o.sides ?? 10, pos = new Float32Array(max * 2 * K * 3), nor = new Float32Array(pos.length), col = new Float32Array(pos.length), idx = [];
    for (let i = 0; i < max; i++) for (let j = 0; j < K; j++) { const a = i * 2 * K + j, b = i * 2 * K + ((j + 1) % K); idx.push(a, b, a + K, b, b + K, a + K); }
    const geo = new TH.BufferGeometry(); geo.setIndex(idx);
    geo.setAttribute('position', new TH.BufferAttribute(pos, 3)); geo.setAttribute('normal', new TH.BufferAttribute(nor, 3)); geo.setAttribute('color', new TH.BufferAttribute(col, 3));
    const m = new TH.Mesh(geo, S.mat('#ffffff', { vertexColors: true, metal: o.metal ?? 0, rough: o.rough ?? 0.34, coat: o.coat ?? 0.5, side: TH.FrontSide })); m.frustumCulled = false; m.castShadow = o.shadow !== false;
    const cs = L.seq(K, (j) => [Math.cos(TAU * j / K), Math.sin(TAU * j / K)]);
    m.set = (list) => {
      const n = Math.min(max, list.length); let q = 0;
      for (let i = 0; i < n; i++) {
        const [a, b, ra, rb, ca, cb] = list[i]; let dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2]; const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l;
        let ux, uy, uz; if (Math.abs(dz) < 0.9) { ux = -dy; uy = dx; uz = 0; } else { ux = 0; uy = -dz; uz = dy; } const ul = Math.hypot(ux, uy, uz); ux /= ul; uy /= ul; uz /= ul;
        const wx = dy * uz - dz * uy, wy = dz * ux - dx * uz, wz = dx * uy - dy * ux;
        for (let e = 0; e < 2; e++) { const P = e ? b : a, r = e ? rb : ra, C = e ? (cb || ca) : ca; for (let j = 0; j < K; j++) { const c = cs[j][0], s = cs[j][1], nx = c * ux + s * wx, ny = c * uy + s * wy, nz = c * uz + s * wz; pos[q] = P[0] + r * nx; pos[q + 1] = P[1] + r * ny; pos[q + 2] = P[2] + r * nz; nor[q] = nx; nor[q + 1] = ny; nor[q + 2] = nz; col[q] = C.r; col[q + 1] = C.g; col[q + 2] = C.b; q += 3; } }
      }
      geo.setDrawRange(0, n * 6 * K); geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = geo.attributes.color.needsUpdate = true;
      geo.boundingBox = null; geo.boundingSphere = null; S.invalidate(); return m;
    };
    (o.parent ?? S.scene).add(m); return m;
  }
  // balls at moving points, one mesh: set(points, radii, colors)
  function balls(S, max, o = {}) {
    const TH = S.THREE, im = new TH.InstancedMesh(new TH.SphereGeometry(1, o.seg ?? 16, o.rings ?? 10), S.mat('#ffffff', { metal: o.metal ?? 0, rough: o.rough ?? 0.3, coat: 0.6 }), max), M = new TH.Matrix4();
    im.frustumCulled = false; im.castShadow = o.shadow !== false;
    im.set = (pts, radii, cols) => { im.count = Math.min(max, pts.length); for (let i = 0; i < im.count; i++) { const r = radii.length ? radii[i] : radii, p = pts[i]; M.makeScale(r, r, r); M.setPosition(p[0], p[1], p[2]); im.setMatrixAt(i, M); im.setColorAt(i, cols.isColor ? cols : cols[i]); } im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; S.invalidate(); return im; };
    (o.parent ?? S.scene).add(im); return im;
  }
  // flat-shaded polygons with changing shape: set([{pts, color}, ...]); pts run counterclockwise seen from the front
  function plates(S, maxTri, o = {}) {
    const TH = S.THREE, pos = new Float32Array(maxTri * 9), nor = new Float32Array(maxTri * 9), col = new Float32Array(maxTri * 9), geo = new TH.BufferGeometry();
    geo.setAttribute('position', new TH.BufferAttribute(pos, 3)); geo.setAttribute('normal', new TH.BufferAttribute(nor, 3)); geo.setAttribute('color', new TH.BufferAttribute(col, 3));
    const m = new TH.Mesh(geo, S.mat('#ffffff', { vertexColors: true, rough: o.rough ?? 0.4, coat: o.coat ?? 0.5, side: o.side ?? TH.DoubleSide })); m.frustumCulled = false; m.castShadow = o.shadow !== false; m.receiveShadow = true;
    m.set = (tris) => {
      const n = Math.min(maxTri, tris.length); let q = 0;
      for (let i = 0; i < n; i++) { const [a, b, c, C, nn] = tris[i], N = nn || unit(cross(add(b, a, -1), add(c, a, -1))); for (const p of [a, b, c]) { pos[q] = p[0]; pos[q + 1] = p[1]; pos[q + 2] = p[2]; nor[q] = N[0]; nor[q + 1] = N[1]; nor[q + 2] = N[2]; col[q] = C.r; col[q + 1] = C.g; col[q + 2] = C.b; q += 3; } }
      geo.setDrawRange(0, n * 3); geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = geo.attributes.color.needsUpdate = true; geo.boundingBox = null; geo.boundingSphere = null; S.invalidate(); return m;
    };
    (o.parent ?? S.scene).add(m); return m;
  }
  // orthographic camera for the flat figures; dragging turns it
  const camera = (st, a0, e0) => { st.view ||= { a: a0, e: e0 }; const { a, e } = st.view, R = [-Math.sin(a), Math.cos(a), 0], U = [-Math.cos(a) * Math.sin(e), -Math.sin(a) * Math.sin(e), Math.cos(e)], N = [Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e)]; return { P: (p) => [dot(p, R), dot(p, U)], z: (p) => dot(p, N), N }; };
  const orbit = (f, ctx) => {
    f.svg.style.cursor = 'grab'; f.svg.style.touchAction = 'pan-y';
    f.svg.addEventListener('pointerdown', (ev) => {
      const x0 = ev.clientX, y0 = ev.clientY, v0 = { ...ctx.state.view };
      const move = (m) => { ctx.state.view = { a: v0.a - (m.clientX - x0) * 0.01, e: L.clamp(v0.e + (m.clientY - y0) * 0.01, -1.4, 1.4) }; ctx.redraw(); };
      const end = () => { document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', end); document.removeEventListener('pointercancel', end); };
      document.addEventListener('pointermove', move); document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
    });
  };
  // a figure that stays between renders keeps its handle and only moves it
  const moveHandle = (f, g, [x, y]) => { for (const c of g.children) { c.setAttribute('cx', f.X(x)); c.setAttribute('cy', f.Y(y)); } g.setAttribute('aria-valuetext', `(${fmt(x, 2)}, ${fmt(y, 2)})`); };
  // a soft fill from the reader's side, without a shadow, so that faces turned to the camera keep their color
  const fill = (S, p, k) => { const l = new S.THREE.DirectionalLight(0xffffff, S.dark ? k * 0.7 : k); l.position.set(...p); S.scene.add(l); };
  const phone = (ctx) => ctx.host.clientWidth < 520;

  /* ---------- 1. q regular p-gons round a corner ---------- */
  const SOLIDS = { '3,3': ['tetrahedron', '正四面体'], '4,3': ['cube', '立方体'], '3,4': ['octahedron', '正八面体'], '5,3': ['dodecahedron', '正十二面体'], '3,5': ['icosahedron', '正二十面体'] };
  const GONS = { 3: ['triangles', '正三角形'], 4: ['squares', '正方形'], 5: ['pentagons', '正五角形'], 6: ['hexagons', '正六角形'] };
  const typeColor = (t) => (t > 0 ? 'hl' : t === 0 ? 'c3' : 'c2');
  // the whole figure at a given fold: faces, hinges, the open edge pair, all in one frame with the corner's axis along z
  function cornerGeom(p, q, t, whole) {
    const G = corner(p, q), full = G.type > 0 && whole, out = { G, faces: [], hinges: [], cuts: [], rho: 0 };
    let u;
    if (G.type >= 0) {
      out.rho = G.type > 0 ? t * (PI - G.dih) : 0; u = coneFan(p, q, out.rho).u;
      const core = L.seq(q, (i) => wedgeFace(p, u[i], u[i + 1]));                                   // seen from above, counterclockwise
      if (full) {
        const net = foldNet(p, q, out.rho, NETS[p + ',' + q]), A = net[0], B = core[q - 1];             // the net runs clockwise round the corner
        // carry the net's own frame to the fan's: face 0 onto face 0
        const o = A.pts[0], ex = unit(add(A.pts[1], o, -1)), ey = cross(A.n, ex), fx = unit(add(B.pts[1], B.pts[0], -1)), fy = cross(B.n, fx);
        const mv = (w) => { const a = dot(w, ex), b = dot(w, ey), c = dot(w, A.n); return add(add(mul(fx, a), fy, b), B.n, c); };
        out.faces = net.map((f, i) => ({ pts: f.pts.map((x) => mv(add(x, o, -1))), n: mv(f.n), ctr: mv(add(f.ctr, o, -1)), core: i < q }));
      } else out.faces = core.map((f) => ({ ...f, core: true }));
    } else { const R = ruffle(p, q, t); u = R.u; out.open = !!R.open; out.faces = L.seq(q, (i) => ({ ...wedgeFace(p, u[i], u[i + 1]), core: true })); }
    out.u = u;
    // hinges join two faces of the net; every other edge is cut, and the pairs meet only when the solid closes
    const used = new Set();
    if (full) NETS[p + ',' + q].forEach((e, i) => { if (!e) return; const a = out.faces[e[0]].pts[e[1]], b = out.faces[e[0]].pts[(e[1] + 1) % p]; used.add(e[0] + ':' + e[1]); used.add(i + ':0'); out.hinges.push([a, b, i < q]); });
    else for (let i = G.type >= 0 || out.open ? 1 : 0; i < q; i++) out.hinges.push([[0, 0, 0], u[i], true]);
    if (full) {
      const closed = foldNet(p, q, PI - G.dih, NETS[p + ',' + q]), mid = (f, k) => mul(add(f.pts[k], f.pts[(k + 1) % p]), 0.5), seen = [];
      out.faces.forEach((f, i) => { for (let k = 0; k < p; k++) if (!used.has(i + ':' + k)) { const m = mid(closed[i], k); if (!seen.some((x) => len(add(x, m, -1)) < 1e-6)) { seen.push(m); out.cuts.push([f.pts[k], f.pts[(k + 1) % p]]); } } });
    } else if (G.type >= 0 || out.open) out.cuts.push([[0, 0, 0], u[0]], ...(G.type === 0 ? [] : [[[0, 0, 0], u[q]]]));
    return out;
  }
  function cornerSide(ctx, st, v, G) {
    const g1 = st.g[0], g2 = st.g[1], cur = v.p + ',' + v.q; g1.replaceChildren(); g2.replaceChildren();
    // the map of all pairs, with the parabola-like border (p-2)(q-2) = 4
    const f = L.fig(g1, { x: [2.5, 6.5], y: [2.3, 6.5], aspect: 0.62, maxH: 260, xlabel: tx`\(p\)`, ylabel: tx`\(q\)`, ticksX: [3, 4, 5, 6].map((x) => [x, String(x)]), ticksY: [3, 4, 5, 6].map((x) => [x, String(x)]), grid: false });
    const bd = L.sample(3.142, 6.5, 80, (x) => 2 + 4 / (x - 2)).filter((q) => q[1] <= 6.5);
    f.poly([[2.5, 2.3], [6.5, 2.3], [6.5, 2 + 4 / 4.5], ...[...bd].reverse(), [2.889, 6.5], [2.5, 6.5]], { c: 'hl', fo: 0.12, w: 0, nostroke: true });
    f.line([[2.8889, 6.5], ...bd], { c: 'c3', w: 2, dash: '5 4' });
    for (let p = 3; p <= 6; p++) for (let q = 3; q <= 6; q++) {
      const c = corner(p, q), here = p === v.p && q === v.q, d = Math.round(c.gap / DEG);
      f.dot(p, q, { c: typeColor(c.type), r: here ? 0.1 : 6, hollow: c.type < 0 });
      f.text(p, q, (d > 0 ? '+' : d < 0 ? '−' : '') + Math.abs(d) + '°', { small: true, c: here ? 'ink' : 'muted', dy: 21 });
    }
    f.handle(v.p, v.q, { c: typeColor(G.type), snap: 1, bounds: [3, 6, 3, 6], label: T('pair p, q', '組 p, q'), onDrag: (x, y) => { const p = Math.round(x), q = Math.round(y); if (p !== v.p || q !== v.q) { ctx.set('p', p, true); ctx.set('q', q); } } });
    // the wedge against the hinge angle
    if (G.type > 0) {
      const qs = [3, 4, 5].filter((q) => corner(v.p, q).type > 0), rm = Math.max(...qs.map((q) => PI - corner(v.p, q).dih)) / DEG, ym = corner(v.p, 3).gap / DEG;
      const h = L.fig(g2, { x: [0, rm * 1.08], y: [0, ym * 1.24], aspect: 0.56, maxH: 250, xlabel: T('fold at every hinge (°)', '各ちょうつがいの折り角（°）'), ylabel: T('open wedge (°)', '開いたくさび（°）') });
      qs.forEach((q) => { const c = corner(v.p, q), r = PI - c.dih; h.line(L.sample(0, r / DEG, 120, (x) => openGap(v.p, q, Math.min(x * DEG, r)) / DEG), { c: q === v.q ? 'hl' : 'muted', w: q === v.q ? 3.2 : 1.6, op: q === v.q ? 1 : 0.55 }); h.text(0.5 * r / DEG, openGap(v.p, q, 0.5 * r) / DEG, tx`\(q=${q}\)`, { small: true, anchor: 'start', dx: 9, dy: -8, c: q === v.q ? 'hl' : 'muted' }); });
      const r = PI - G.dih, x = r * v.fold / 100;
      h.dot(r / DEG, 0, { c: 'hl', r: 5, hollow: true });
      h.dot(x / DEG, openGap(v.p, v.q, x) / DEG, { c: 'hl', r: 7 });
      h.hover((X) => { if (X < 0 || X > r / DEG) return null; const y = openGap(v.p, v.q, X * DEG) / DEG; return { x: X, y, text: T(`fold ${fmt(X, 0)}°, wedge ${fmt(y, 1)}°`, `折り角 ${fmt(X, 0)}°、くさび ${fmt(y, 1)}°`) }; });
      L.setText(g2.capEl, T(tx`The wedge still open at the corner, for each \(q\) that \(p=${v.p}\) allows. It closes at the hollow point, where the hinge has turned by \(180^\circ\) minus the solid's face angle.`, tx`\(p=${v.p}\) で許される各 \(q\) について、頂点に残るくさびの角。白抜きの点で閉じ、そのとき折り角は \(180^\circ\) から立体の二面角を引いた値です。`));
    } else {
      // the ledger of angles round the point, against one full turn
      const w = G.sum / DEG, h = L.fig(g2, { x: [0, Math.max(400, w * 1.06)], y: [0, 1], aspect: 0.3, maxH: 140, axes: false });
      for (let i = 0; i < v.q; i++) h.rect(i * G.alpha / DEG, 0.34, G.alpha / DEG, 0.34, { c: G.type === 0 ? 'c3' : 'c2', fo: i % 2 ? 0.35 : 0.6, w: 1 });
      h.vline(360, { c: 'ink', w: 1.6, dash: '4 3' });
      h.text(360, 0.86, '360°', { small: true, dx: -6, anchor: 'end' });
      h.text(0, 0.12, tx`\(${v.q}\times${fmt(G.alpha / DEG, 0)}^\circ=${fmt(w, 0)}^\circ\)`, { anchor: 'start', dx: 4, c: G.type === 0 ? 'c3' : 'c2' });
      L.setText(g2.capEl, G.type === 0 ? T(tx`The face angles fill the full turn exactly: no wedge, no fold, a tiling of the plane.`, tx`面の角がちょうど一周を埋めます。くさびも折り目もなく、平面のタイル張りになります。`) : T(tx`The face angles overrun one full turn, so the corner can only ruffle.`, tx`面の角が一周を超えるので、頂点は波打つしかありません。`));
    }
  }
  function cornerReadout(ctx, v, G, rho) {
    const name = SOLIDS[v.p + ',' + v.q], items = [{ k: T('face angle', '面の角'), v: `${fmt(G.alpha / DEG, 1)}°` }, { k: T(tx`missing angle \(\delta\)`, tx`足りない角 \(\delta\)`), v: tx`\(${fmt(G.gap / DEG, 0).replace('−', '-')}^\circ\)`, tone: 'key' }];
    if (G.type > 0) items.push({ k: T(tx`corners \(720^\circ/\delta\)`, tx`頂点の数 \(720^\circ/\delta\)`), v: String(G.V), tone: 'good' }, { k: tx`\(V-E+F\)`, v: tx`\(${G.V}-${G.E}+${G.F}=2\)` }, { k: T('fold now, closed at', '折り角（閉じる値）'), v: `${fmt(rho / DEG, 1)}° (${fmt(180 - G.dih / DEG, 1)}°)` });
    ctx.readout(items, G.type > 0 ? T(`${v.q} ${GONS[v.p][0]} round a corner leave a wedge, and closing it lifts the corner off the table. The same corner repeated ${G.V} times is the ${name[0]}.`, `${GONS[v.p][1]}を頂点のまわりに ${v.q} 枚置くとくさびが残り、それを閉じると頂点が机から持ち上がります。同じ頂点を ${G.V} 個そろえたものが${name[1]}です。`)
      : G.type === 0 ? T('No angle is missing, so there is nothing to close: the faces stay on the table and tile it for ever.', '足りない角がないので、閉じるものがありません。面は机の上にとどまり、どこまでも敷き詰められます。')
        : (v.p === 6 && v.q === 5 ? T('There is far too much angle for one turn. These five hexagons are drawn as a chain with its ends left unjoined, because stiff hexagons get in one another\'s way. The pattern itself tiles the hyperbolic plane.', '角が一周分よりはるかに多くあります。かたい六角形どうしがぶつかるため、5 枚は両端をつながない鎖として描いています。この並び自体は双曲平面のタイル張りです。') : T('There is too much angle for one turn. The faces join only by waving up and down, and the fold slider just rocks the wave. Repeated, this corner builds a tiling of the hyperbolic plane, not a solid.', '角が一周分より多くあります。面は上下に波打つことでしかつながらず、折りのスライダーは波を揺らすだけです。この頂点を繰り返すと、立体ではなく双曲平面のタイル張りになります。')));
  }
  // one face as a mitred plate: a chamfered top at height 0, walls sloping in to a smaller underside
  function plateGeometry(S, p, dih) {
    const TH = S.THREE, ap = 1 / (2 * Math.tan(PI / p)), g = 0.017, b = 0.012, th = dih ? 0.06 : 0.026, slope = dih ? (th - b) / Math.tan(dih / 2) : 0;
    const R = (h) => (ap - h) / Math.cos(PI / p), ring = (h, z) => L.seq(p, (i) => { const f = TAU * i / p; return [R(h) * Math.cos(f), R(h) * Math.sin(f), z]; });
    const top = ring(g + b, 0.004), mid = ring(g, 0.004 - b), low = ring(Math.min(ap * 0.75, g + slope), 0.004 - th), pos = [], quad = (A, B) => { for (let i = 0; i < p; i++) { const j = (i + 1) % p; pos.push(...A[i], ...B[i], ...B[j], ...A[i], ...B[j], ...A[j]); } };
    quad(top, mid); quad(mid, low); for (let i = 1; i + 1 < p; i++) { pos.push(...top[0], ...top[i], ...top[i + 1]); pos.push(...low[0], ...low[i + 1], ...low[i]); }
    const geo = new TH.BufferGeometry(); geo.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals(); return geo;
  }
  function cornerFlat(st, v, geo) {
    st.v3.replaceChildren();
    const { G } = geo, f = L.fig(st.v3, { x: [-2.1, 2.1], y: [-1.9, 1.9], equal: true, axes: false, maxH: 420 }), n = Math.min(v.q, 7);
    for (let i = 0; i < n; i++) { const a = (i - v.q / 2) * G.alpha + PI / 2, W = wedgeFace(v.p, [Math.cos(a), Math.sin(a), 0], [Math.cos(a + G.alpha), Math.sin(a + G.alpha), 0]); f.poly(W.pts.map((x) => [x[0], x[1]]), { c: G.type < 0 ? 'c2' : 'c1', fo: 0.4, w: 1.6 }); }
    if (G.gap > 0.01) { const a0 = v.q / 2 * G.alpha + PI / 2; f.poly([[0, 0], ...L.seq(30, (i) => { const a = a0 + G.gap * i / 29; return [0.6 * Math.cos(a), 0.6 * Math.sin(a)]; })], { c: 'hl', fo: 0.5, w: 1.5 }); f.text(0.85 * Math.cos(a0 + G.gap / 2), 0.85 * Math.sin(a0 + G.gap / 2), `${fmt(G.gap / DEG, 0)}°`, { c: 'hl' }); }
    f.dot(0, 0, { c: 'hl', r: 7 });
  }
  D['rp-schlafli'] = {
    three: true,
    render(ctx, v) {
      const capOn = T(tx`\(q\) hinged regular \(p\)-gons round the gold corner. Drag the gold tip, or press Play, to close the wedge. The view is rescaled as it folds, so that the net and the solid both fill the frame.`, tx`金色の頂点のまわりに \(q\) 枚の正 \(p\) 角形をつなぎました。金色の先端をドラッグするか再生を押すと、くさびが閉じます。展開図も立体も画面いっぱいに見えるよう、折るにつれて縮尺を変えています。`);
      const st = frame(ctx, capOn, [T(tx`The angle left over at the corner for every pair. Gold pairs close into a solid, teal pairs tile the plane, orange pairs overflow; the dashed curve is \((p-2)(q-2)=4\). Drag the marker.`, tx`各組について頂点で余る角。金色は立体に閉じ、青緑は平面を埋め、橙はあふれます。破線は \((p-2)(q-2)=4\) です。印をドラッグできます。`), '']);
      const G = corner(v.p, v.q); st.v = v; st.anim?.stop(); st.bar.replaceChildren();
      const show = (fold) => { const geo = cornerGeom(v.p, v.q, fold / 100, v.show === 1); st.geo = geo; st.paint?.(geo, st.v); return geo; };
      cornerSide(ctx, st, v, G);
      const geo = show(v.fold); cornerReadout(ctx, v, G, geo.rho);
      st.leg.replaceChildren();
      L.legend(st.leg, [{ kind: 'fill', c: G.type < 0 ? 'c2' : G.type === 0 ? 'c3' : 'c1', label: T('faces at the marked corner', '印をつけた頂点の面') }, ...(G.type > 0 && v.show === 1 ? [{ kind: 'fill', c: 'c3', label: T('the rest of the net', '展開図の残りの面') }] : []), ...(G.type > 0 ? [{ c: 'hl', label: T('the open wedge', '開いたくさび') }] : [])]);
      if (G.type !== 0) {
        st.anim = L.animator(st.bar, (dt, t) => { const k = Math.min(1, t / 4), e = k * k * (3 - 2 * k); ctx.set('fold', Math.round(e * 100), true); const w = { ...v, fold: e * 100 }; st.v = w; const g = show(e * 100); cornerSide(ctx, st, w, G); cornerReadout(ctx, w, G, g.rho); return t < 4; }, { autoplay: false, once: true, duration: 4, initialT: 4 * (0.5 - Math.sin(Math.asin(1 - 2 * v.fold / 100) / 3)), playLabel: G.type > 0 ? T('Fold it up', '折り上げる') : T('Rock the ruffle', '波を揺らす') });
      }
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone(ctx) ? 0.98 : 0.8, maxH: 540, camera: [0.5, -5.1, 4.3], target: [0, -0.06, 0.6], fov: 32,
        init(S) {
          st.flat = false; S.backdrop(); S._floorZ = 0; fill(S, [0.6, -4, 2], 0.9);
          const TH = S.THREE, root = st.root = new TH.Group(), M = new TH.Matrix4(), X = new TH.Vector3(), Y = new TH.Vector3(), Z = new TH.Vector3();
          st.brass = S.colour('hl').clone(); st.steel = new TH.Color('#aeb6bf');
          const face = S.mat('#ffffff', { rough: 0.55, coat: 0.22, side: TH.FrontSide });
          st.im = {};
          const mesh = (p, dih) => { const k = p + ':' + (dih || 0).toFixed(3); if (!st.im[k]) { const m = new TH.InstancedMesh(plateGeometry(S, p, dih), face, 20); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; root.add(m); st.im[k] = m; } return st.im[k]; };
          st.hr = rods(S, 24, { parent: root, metal: 0.85, rough: 0.28 }); st.cr = rods(S, 40, { parent: root, metal: 0.9, rough: 0.26 });
          st.kn = balls(S, 80, { parent: root, metal: 0.88, rough: 0.27 });
          st.arc = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'hl', r: 0.014, add: false, glow: 0.25 }); root.add(st.arc);
          st.apex = S.sphere([0, 0, 0], 0.05, { c: 'hl', metal: 0.7, rough: 0.25, add: false }); root.add(st.apex);
          st.wl = S.label('', [0, 0, 0], { c: 'hl', align: 'middle' });
          S.add(root);
          const tint = (c, k) => S.colour(c).clone().lerp(new TH.Color(1, 1, 1), k);
          st.pose = (geo) => {
            // stand on the table, centered, at a size that keeps the net and the solid filling the frame
            const all = geo.faces.flatMap((f) => f.pts), lo = [0, 1, 2].map((i) => Math.min(...all.map((x) => x[i]))), hi = [0, 1, 2].map((i) => Math.max(...all.map((x) => x[i]))), c = [0, 1, 2].map((i) => (lo[i] + hi[i]) / 2);
            const R = Math.max(...all.map((x) => Math.hypot(x[0] - c[0], x[1] - c[1]))), s = Math.min(1.95 / R, 1.95 / Math.max(0.3, hi[2] - lo[2]));
            return { s, at: (x) => [(x[0] - c[0]) * s, (x[1] - c[1]) * s, (x[2] - lo[2]) * s + 0.07 * s], o: [-c[0] * s, -c[1] * s, (-lo[2] + 0.07) * s] };
          };
          st.paint = (geo, w) => {
            const { G: g } = geo, m = mesh(w.p, g.type > 0 ? g.dih : 0), P = st.pose(geo), n = geo.faces.length;
            Object.values(st.im).forEach((k) => { k.visible = k === m; });
            root.scale.setScalar(P.s); root.position.set(...P.o);
            m.count = n;
            geo.faces.forEach((f, i) => { X.set(...unit(add(f.pts[0], f.ctr, -1))); Z.set(...f.n); Y.crossVectors(Z, X); M.makeBasis(X, Y, Z); M.setPosition(...f.ctr); m.setMatrixAt(i, M); m.setColorAt(i, g.type < 0 ? tint('c2', i % 2 ? 0.34 : 0.14) : g.type === 0 ? tint('c3', i % 2 ? 0.36 : 0.16) : f.core ? tint('c1', i % 2 ? 0.2 : 0.04) : tint('c3', 0.26)); });
            m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true;
            const hr = 0.0125, br = st.brass, sl = st.steel;
            st.hr.set(geo.hinges.map(([a, b, core]) => [a, b, hr, hr, core ? br : sl])); st.cr.set(geo.cuts.map(([a, b]) => [a, b, hr, hr, sl]));
            const ends = [...geo.hinges, ...geo.cuts].flatMap(([a, b]) => [a, b]); st.kn.set(ends, 0.0175, sl);
            const open = g.type > 0 ? openGap(w.p, w.q, geo.rho) : 0, a = geo.u[w.q], b = geo.u[0];
            if (open > 0.04) {
              // the arc runs across the opening at the front, from the last free edge to the first
              const th = Math.acos(clamp1(-a[2])), f0 = w.q / 2 * coneFan(w.p, w.q, geo.rho).step, rr = 0.5, arc = L.seq(41, (i) => { const f = f0 + (TAU - 2 * f0) * i / 40; return [-rr * Math.sin(th) * Math.sin(f), rr * Math.sin(th) * Math.cos(f), -rr * Math.cos(th)]; });
              st.arc.visible = true; st.arc.update(arc); st.wl.set(P.at(add(arc[20], [0, 0, 0.62])), `${fmt(open / DEG, 0)}°`); st.wl.point(P.at(arc[20])); st.wl.show(true);
            } else { st.arc.visible = false; st.wl.show(false); }
            st.tip.enable(g.type > 0); if (g.type > 0) st.tip.at(P.at(geo.u[w.q]));
            S.invalidate();
          };
          st.tip = S.handle([0, 0, 0], { r: 0.062, facing: true, onDrag: (q) => {
            const w = st.v, key = w.p + ',' + w.q + ',' + w.show; if (st.tk !== key) { st.tk = key; st.tp = L.seq(51, (i) => { const g = cornerGeom(w.p, w.q, i / 50, w.show === 1); return st.pose(g).at(g.u[w.q]); }); }
            const cam = S.camera, sc = (p) => { const x = S.V(p).clone().project(cam); return [x.x * cam.aspect, x.y]; }, m = sc([q.x, q.y, q.z]); let best = 0, bd = 9;
            st.tp.forEach((p, i) => { const s = sc(p), d = Math.hypot(s[0] - m[0], s[1] - m[1]); if (d < bd) { bd = d; best = i; } });
            st.anim?.stop(); ctx.set('fold', best * 2); return st.pose(st.geo).at(st.geo.u[st.v.q]);
          } });
        },
        update() { st.paint(st.geo, st.v); },
        fallback(c, w) { st.flat = true; L.setText(st.cap, T(tx`\(q\) regular \(p\)-gons laid round a point, with the angle left over in gold.`, tx`1 点のまわりに並べた \(q\) 枚の正 \(p\) 角形と、余った角（金色）。`)); st.bar.style.display = 'none'; cornerFlat(st, st.v, st.geo); },
      });
    },
  };

  /* ---------- 2. the shadow of a turning 4-polytope ---------- */
  const POLY = [['5-cell', '正五胞体'], ['tesseract', '正八胞体'], ['16-cell', '正十六胞体'], ['24-cell', '正二十四胞体'], ['120-cell', '正百二十胞体'], ['600-cell', '正六百胞体']];
  const CELL = [['tetrahedron', '正四面体'], ['cube', '立方体'], ['tetrahedron', '正四面体'], ['octahedron', '正八面体'], ['dodecahedron', '正十二面体'], ['tetrahedron', '正四面体']];
  const ROD = [0.026, 0.024, 0.024, 0.02, 0.0065, 0.0085];
  // one window-frame panel per face of the painted cell: triangles of a flat ring, outward side first
  const ringTris = (pts, C, C2, k0 = 0.93, k1 = 0.62) => {
    const c = mul(pts.reduce((s, p) => add(s, p), [0, 0, 0]), 1 / pts.length), at = (p, k) => add(c, add(p, c, -1), k), out = [], n = pts.length;
    for (let i = 0; i < n; i++) { const a = at(pts[i], k0), b = at(pts[(i + 1) % n], k0), d = at(pts[(i + 1) % n], k1), e = at(pts[i], k1); out.push([a, b, d, C], [a, d, e, C]); }
    return out;
  };
  function turnGeom(v) {
    const P = placed(v.poly, 1), a = v.a * DEG, b = v.b * DEG, W = P.V.map((x) => turn4(x, a, b)), sc = Math.sqrt(v.d * v.d - 1) / v.d;             // every shadow of the unit 3-sphere fits a ball of radius 1/sc
    return { P, W, S: W.map((x) => mul(shadow(x, v.d), sc)), k: W.map((x) => sc * v.d / (v.d - x[3])), loops: (P._loops ||= cellFaces(P, P.top)) };
  }
  // a wheel: the vertices seen square-on in one plane, turning rigidly
  function wheels(ctx, st, v) {
    const key = v.poly + ':' + ctx.host.clientWidth, host = st.g[0];
    if (st.wk !== key || !st.wf || !st.wf.svg.isConnected) {
      host.replaceChildren(); st.wk = key;
      const f = st.wf = L.fig(host, { x: [-2.62, 2.62], y: [-1.45, 1.45], equal: true, axes: false, maxH: 260 }), P = placed(v.poly, 1);
      st.wg = [[-1.32, 2, 3, 'c1'], [1.32, 0, 1, 'c3']].map(([x0, i, j, c]) => {
        f.circle(x0, 0, 1, { c: 'muted', w: 1, op: 0.5 }); f.line([[x0 - 1.12, 0], [x0 + 1.12, 0]], { c: 'grid', w: 1 }); f.line([[x0, -1.12], [x0, 1.12]], { c: 'grid', w: 1 });
        const seen = new Map(), pt = (q) => { const k = Math.round(q[i] * 1e3) + ',' + Math.round(q[j] * 1e3); seen.set(k, [q[i], q[j]]); return k; }; P.V.forEach(pt);
        const segs = new Set(), g = f.group('main'), NS = 'http://www.w3.org/2000/svg'; let dd = '';
        P.E.forEach(([a, b]) => { const A = pt(P.V[a]), B = pt(P.V[b]); if (A === B) return; const s = A < B ? A + '|' + B : B + '|' + A; if (segs.has(s)) return; segs.add(s); const u = seen.get(A), w = seen.get(B); dd += `M${f.X(x0 + u[0]).toFixed(1)} ${f.Y(u[1]).toFixed(1)}L${f.X(x0 + w[0]).toFixed(1)} ${f.Y(w[1]).toFixed(1)}`; });
        const mk = (d, w, op, fill) => { const e = document.createElementNS(NS, 'path'); e.setAttribute('d', d); e.style.stroke = fill ? 'none' : `var(--lab-${c})`; e.style.fill = fill ? `var(--lab-${c})` : 'none'; e.setAttribute('stroke-width', w); e.setAttribute('opacity', op); g.append(e); };
        mk(dd, segs.size > 200 ? 0.5 : 1, segs.size > 200 ? 0.35 : 0.5); const r = seen.size > 60 ? 1.6 : 3;
        mk([...seen.values()].map((q) => `M${(f.X(x0 + q[0]) - r).toFixed(1)} ${f.Y(q[1]).toFixed(1)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`).join(''), 0, 0.95, true);
        return { g, x0, cx: f.X(x0), cy: f.Y(0), i };
      });
      f.text(-1.32 + 1.12, 0, tx`\(z\)`, { small: true, dx: 7, dy: 4, layer: 'main' }); f.text(-1.32, 1.12, tx`\(w\)`, { small: true, dy: -4, layer: 'main' });
      f.text(1.32 + 1.12, 0, tx`\(x\)`, { small: true, dx: 7, dy: 4, layer: 'main' }); f.text(1.32, 1.12, tx`\(y\)`, { small: true, dy: -4, layer: 'main' });
      const at = (x0, deg) => [x0 + Math.cos(deg), Math.sin(deg)], hd = (x0, key2, c, lab) => f.handle(...at(x0, v[key2] * DEG), { c, label: lab, onDrag: (x, y) => { st.anim?.stop(); const g = ((Math.atan2(y, x - x0) / DEG) % 360 + 360) % 360; ctx.set(key2, Math.round(g)); } });
      st.hh = [hd(-1.32, 'a', 'c1', T('turn in the zw plane', 'zw 平面の回転')), hd(1.32, 'b', 'c3', T('turn in the xy plane', 'xy 平面の回転'))];
      st.at = at;
    }
    const f = st.wf; f.clear('over');
    st.wg.forEach((w, i) => { const g = (i ? v.b : v.a); w.g.setAttribute('transform', `rotate(${-g} ${w.cx} ${w.cy})`); });
    st.hh.forEach((h, i) => moveHandle(f, h, st.at(i ? 1.32 : -1.32, (i ? v.b : v.a) * DEG)));
    f.text(-1.32, -1.34, tx`\(\alpha=${fmt(v.a, 0)}^\circ\)`, { c: 'c1' }); f.text(1.32, -1.34, tx`\(\beta=${fmt(v.b, 0)}^\circ\)`, { c: 'c3' });
  }
  function volumeGraph(ctx, st, v) {
    const g = st.g[1], key = v.poly + ':' + v.d + ':' + ctx.host.clientWidth;
    if (st.vk !== key || !st.vf || !st.vf.svg.isConnected) {
      g.replaceChildren(); st.vk = key; const h = placed(v.poly, 1).h, hi = (v.d / (v.d - h)) ** 3, lo = -((v.d / (v.d + h)) ** 3), a0 = Math.acos(h / v.d) / DEG;
      // a cube-root scale keeps the small far value and the large near value on one picture
      const Y = (x) => Math.cbrt(x), pts = L.sample(0, 360, 180, (x) => Y(shadowRatio(v.poly, x * DEG, v.d))), f = st.vf = L.fig(g, { x: [0, 366], y: [Math.min(...pts.map((q) => q[1])) * 1.18, Y(hi) * 1.42], aspect: 0.5, maxH: 230, xlabel: tx`\(\alpha\) (°)`, ylabel: T('shadow volume / true volume', '影の体積 / 本当の体積'), ticksX: [0, 90, 180, 270, 360].map((x) => [x, String(x)]), ticksY: [lo, 0, 1, hi].filter((x, i) => i !== 2 || hi > 1.7).map((x) => [Y(x), fmt(x, Math.abs(x) < 1 && x !== 0 ? 2 : x === 0 || x === 1 ? 0 : 1)]) });
      f.area(pts.filter((q) => q[0] <= a0), { base: 0, c: 'c2', fo: 0.2 }); f.area(pts.filter((q) => q[0] >= a0 && q[0] <= 360 - a0), { base: 0, c: 'c4', fo: 0.25 }); f.area(pts.filter((q) => q[0] >= 360 - a0), { base: 0, c: 'c2', fo: 0.2 });
      f.hline(0, { c: 'ink', w: 1.2, op: 0.6 }); f.line(pts, { c: 'ink', w: 2.2 });
      for (const x of [a0, 360 - a0]) f.dot(x, 0, { c: 'ink', r: 4.5, hollow: true, layer: 'main' });
      f.text(180, 0, T('inside out', '裏返し'), { small: true, c: 'c4', dy: -9, layer: 'main' });
      f.hover((x) => (x < 0 || x > 360 ? null : { x, y: Y(shadowRatio(v.poly, x * DEG, v.d)), text: `α = ${fmt(x, 0)}°, ${fmt(shadowRatio(v.poly, x * DEG, v.d), 2)}` }));
    }
    const r = shadowRatio(v.poly, v.a * DEG, v.d); st.vf.clear('over'); st.vf.dot(v.a, Math.cbrt(r), { c: 'hl', r: 7 }); return r;
  }
  function turnReadout(ctx, v, r) {
    const P = placed(v.poly, 1), c = COUNTS[v.poly], w = P.h * Math.cos(v.a * DEG), flat = Math.abs(r) < 0.02;
    ctx.readout([{ k: T('vertices, edges, faces, cells', '頂点・辺・面・胞'), v: c.join(', ') }, { k: tx`\(V-E+F-C\)`, v: '0', tone: 'good' }, { k: T('painted cell: height on the lamp axis', '塗った胞：ランプの軸に沿った高さ'), v: tx`\(w=${fmt(w, 2).replace('−', '-')}\)` }, { k: T('its shadow volume / true volume', '影の体積 / 本当の体積'), v: fmt(r, 2), tone: 'key' }],
      flat ? T('The lamp now lies in the painted cell\'s own 3-space, so the cell casts a flat shadow: this is the moment between right side out and inside out.', 'ランプがいま、塗った胞の属する 3 次元空間の中にあり、胞の影は平らになっています。表向きと裏返しの境目です。')
        : r > 0 ? T(`The lamp sees the outside of the painted ${CELL[v.poly][0]}. Its shadow is right side out, orange outward.`, `ランプは塗った${CELL[v.poly][1]}の外側を照らしています。影は表向きで、橙色が外を向きます。`)
          : T(`The lamp now shines through the painted ${CELL[v.poly][0]} from within the solid. Its shadow is a mirror image, violet outward, although nothing was bent or torn.`, `ランプは立体の内側から塗った${CELL[v.poly][1]}を照らしています。影は鏡像で、紫色が外を向きます。何も曲げたり破ったりしていません。`));
  }
  function turnFlat(ctx, st, v) {
    const G = turnGeom(v); st.v3.replaceChildren(); const f = L.fig(st.v3, { x: [-1.1, 1.1], y: [-1.05, 1.05], equal: true, axes: false, maxH: 440 }); orbit(f, ctx);
    const cam = camera(st, -1.1, 0.3), pts = G.S.map(cam.P), big = G.P.E.length > 200, set = new Set(G.P.C[G.P.top]);
    G.P.E.forEach(([a, b]) => { const own = set.has(a) && set.has(b); f.line([pts[a], pts[b]], { c: own ? 'c2' : 'c1', w: own ? 3 : big ? 0.6 : 1.8, op: own ? 1 : big ? 0.4 : 0.35 + 0.4 * (G.W[a][3] + G.W[b][3] + 2) / 4 }); });
    G.loops.forEach((l) => f.poly(l.map((i) => pts[i]), { c: 'c2', fo: 0.12, w: 0, nostroke: true }));
  }
  D['rp-rotate4d'] = {
    three: true,
    render(ctx, v) {
      const st = frame(ctx, T(tx`The shadow that a lamp on the \(w\) axis casts into our space. One cell is painted: orange outside, violet inside. Rods are thicker and bluer where the solid is nearer the lamp. Drag to walk round the shadow.`, tx`\(w\) 軸上のランプが私たちの空間に落とす影。1 つの胞だけを、外は橙、内は紫で塗りました。ランプに近い部分ほど棒は太く、青くなります。ドラッグすると影のまわりを回れます。`),
        [T(tx`The same solid seen square-on in two planes that share no direction. Each view just turns like a wheel. Drag either rim.`, tx`方向を共有しない 2 つの平面で、同じ立体を正面から見た図。どちらも車輪のように回るだけです。縁をドラッグできます。`), T(tx`Signed volume of the painted cell's shadow, on a cube-root scale. It passes through zero at \(\cos\alpha=h/d\).`, tx`塗った胞の影の符号つき体積（縦軸は立方根の目盛）。\(\cos\alpha=h/d\) で 0 を通ります。`)]);
      st.anim?.stop(); st.bar.replaceChildren(); st.v = v;
      const draw = (w) => { st.v = w; wheels(ctx, st, w); turnReadout(ctx, w, volumeGraph(ctx, st, w)); if (st.flat) turnFlat(ctx, st, w); else st.paint?.(w); };
      draw(v);
      st.leg.replaceChildren();
      L.legend(st.leg, [{ kind: 'fill', c: 'c2', label: T('painted cell, outside', '塗った胞の外側') }, { kind: 'fill', c: 'c4', label: T('painted cell, inside', '塗った胞の内側') }, { c: 'c1', label: T('edges near the lamp', 'ランプに近い辺') }, { c: 'muted', label: T('edges far from it', '遠い辺') }]);
      const a0 = v.a, b0 = v.b; let q = { ...v };
      st.anim = L.animator(st.bar, (dt, t) => { q = { ...v, a: (a0 + 24 * t) % 360, b: (b0 + 15 * t) % 360 }; if (dt > 0) { ctx.set('a', Math.round(q.a), true); ctx.set('b', Math.round(q.b), true); draw(q); } return true; }, { autoplay: false, initialT: 0, playLabel: T('Turn in both planes', '2 つの平面で回す') });
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone(ctx) ? 0.98 : 0.86, maxH: 540, camera: [1.35, -3.3, 1.15], target: [0, 0, -0.02], fov: 34,
        init(S) {
          st.flat = false; S.backdrop(); S._floorZ = -1.12; fill(S, [1.2, -3, 1.4], 1.0);
          st.rod = rods(S, 1200, { sides: 9, rough: 0.3, coat: 0.6 }); st.ball = balls(S, 600, { seg: 12, rings: 8 });
          st.own = rods(S, 40, { sides: 14, rough: 0.28 }); st.ownB = balls(S, 24, {});
          st.pf = plates(S, 160, { side: S.THREE.FrontSide }); st.pb = plates(S, 160, { side: S.THREE.BackSide });
          const near = S.colour('c1').clone(), far = S.colour('muted').clone().lerp(S.colour('plate'), S.dark ? 0.35 : 0.5), c2 = S.colour('c2').clone(), c4 = S.colour('c4').clone(), edge = c2.clone().lerp(new S.THREE.Color(1, 1, 1), 0.12);
          st.paint = (w) => {
            const G = turnGeom(w), r0 = ROD[w.poly], cols = G.W.map((x) => far.clone().lerp(near, Math.pow((x[3] + 1) / 2, 1.2))), set = new Set(G.P.C[G.P.top]), rad = G.k.map((k) => r0 * k);
            const ownE = G.P.CE[G.P.top], isOwn = new Set(ownE.map(([a, b]) => a + ',' + b));
            st.rod.set(G.P.E.filter(([a, b]) => !isOwn.has(a + ',' + b)).map(([a, b]) => [G.S[a], G.S[b], rad[a], rad[b], cols[a], cols[b]]));
            const oth = G.S.map((x, i) => i).filter((i) => !set.has(i)); st.ball.set(oth.map((i) => G.S[i]), oth.map((i) => rad[i] * 1.65), oth.map((i) => cols[i]));
            const ow = Math.max(1.12, 0.012 / r0); st.own.set(ownE.map(([a, b]) => [G.S[a], G.S[b], rad[a] * ow, rad[b] * ow, edge, edge]));
            const ob = [...set]; st.ownB.set(ob.map((i) => G.S[i]), ob.map((i) => rad[i] * ow * 1.6), edge);
            const tri = (C) => G.loops.flatMap((l) => ringTris(l.map((i) => G.S[i]), C)); st.pf.set(tri(c2)); st.pb.set(tri(c4));
            S.invalidate();
          };
        },
        update() { st.paint(st.v); },
        fallback() { st.flat = true; L.setText(st.cap, T(tx`The shadow that a lamp on the \(w\) axis casts into our space, drawn flat. The edges of one cell are orange. Drag to walk round it.`, tx`\(w\) 軸上のランプが私たちの空間に落とす影を平面に描いたもの。1 つの胞の辺を橙で示します。ドラッグすると回れます。`)); turnFlat(ctx, st, st.v); },
      });
    },
  };

  /* ---------- 3. a 4-polytope passing through our space ---------- */
  function tidy(S, edge) {
    const pts = []; S.faces.forEach((f) => f.pts.forEach((p) => { if (!pts.some((q) => len(add(p, q, -1)) < 2e-5)) pts.push(p); }));
    const kinds = new Map(); let F = 0;
    S.faces.forEach((f) => { if (f.area < 1e-5) return; F++; const c = []; f.pts.forEach((p) => { if (!c.some((q) => len(add(p, q, -1)) < 2e-5)) c.push(p); }); let n = 0; c.forEach((p, i) => { const a = c[(i + c.length - 1) % c.length], b = c[(i + 1) % c.length]; if (len(cross(unit(add(p, a, -1)), unit(add(b, p, -1)))) > 1e-3) n++; }); kinds.set(n, (kinds.get(n) || 0) + 1); });
    return { V: pts.length, F, kinds: [...kinds.entries()].sort((a, b) => a[0] - b[0]) };
  }
  const depthOf = (P, s) => P.wMax + (P.wMin - P.wMax) * s;
  const GON = (n, k) => (T({ 3: k > 1 ? 'triangles' : 'triangle', 4: k > 1 ? 'quadrilaterals' : 'quadrilateral', 5: k > 1 ? 'pentagons' : 'pentagon', 6: k > 1 ? 'hexagons' : 'hexagon' }[n] || (k > 1 ? n + '-gons' : n + '-gon'), { 3: '三角形', 4: '四角形', 5: '五角形', 6: '六角形' }[n] || n + ' 角形'));
  function sliceSide(ctx, st, v) {
    const P = placed(v.poly, v.dir), R = profile(v.poly, v.dir), s = v.s / 100, e = P.edge, key = v.poly + ',' + v.dir + ':' + ctx.host.clientWidth;
    if (st.pk !== key || !st.pf2 || !st.pf2.svg.isConnected) {
      st.pk = key; st.g[0].replaceChildren(); const ym = Math.max(...R.pts.map((p) => p[1])), X = (q) => q * R.depth;
      const f = st.pf2 = L.fig(st.g[0], { x: [0, R.depth], y: [0, ym * 1.16], aspect: 0.6, maxH: 290, xlabel: T('depth below first contact (edges)', '最初に触れてからの深さ（辺の長さ）'), ylabel: T('section volume', '断面の体積') });
      const pts = R.pts.map((p) => [X(p[0]), p[1]]); f.area(pts, { base: 0, c: 'c1', fo: 0.16 }); f.line(pts, { c: 'c1', w: 2.8 });
      if (R.layers.length <= 9) R.layers.forEach(([q, n]) => { f.vline(X(q), { c: 'muted', w: 1, dash: '2 4' }); f.text(X(q), 0, String(n), { small: true, c: 'muted', anchor: q < 0.01 ? 'start' : q > 0.99 ? 'end' : 'middle', dx: q < 0.01 ? 4 : q > 0.99 ? -4 : 0, dy: -5, layer: 'main' }); });
      const yAt = (x) => { const u = L.clamp(x / R.depth, 0, 1) * (R.pts.length - 1), i = Math.min(R.pts.length - 2, Math.floor(u)); return R.pts[i][1] + (u - i) * (R.pts[i + 1][1] - R.pts[i][1]); };
      st.yAt = yAt; st.sh = f.handle(X(s), yAt(X(s)), { c: 'hl', label: T('depth', '深さ'), onDrag: (x) => { st.anim?.stop(); ctx.set('s', L.clamp(x / R.depth, 0, 1) * 100); } });
    }
    const x = s * R.depth, y = st.yAt(x); st.pf2.clear('over'); moveHandle(st.pf2, st.sh, [x, y]);
    // one dimension down
    const g = st.g[1], B = solid3(v.poly, v.dir); g.replaceChildren(); g.parentElement.style.display = B ? '' : 'none';
    if (B) {
      const h = B.zMax + (B.zMin - B.zMax) * s, pts = slice3(B, h), f = L.fig(g, { x: [-2.75, 2.6], y: [-1.12, 1.12], equal: true, axes: false, maxH: 210 }), cam = { P: (p) => [p[0] * Math.cos(0.5) - p[1] * Math.sin(0.5), p[2] * Math.cos(0.42) + (p[0] * Math.sin(0.5) + p[1] * Math.cos(0.5)) * Math.sin(0.42)] }, put = (p, x0) => { const q = cam.P(p); return [x0 + q[0], q[1]]; };
      // left: the solid sinking through a fixed plane; right: what the plane sees
      const lift = -h * 0.62, Z = (p) => put([p[0] * 0.62, p[1] * 0.62, p[2] * 0.62 + lift], -1.45), plane = [[-0.95, -0.66], [0.95, -0.66], [0.95, 0.66], [-0.95, 0.66]].map((p) => put([p[0], p[1], 0], -1.45));
      const seg = (up) => B.E.forEach(([a, b]) => { let A = B.V[a], C = B.V[b]; const da = A[2] - h, db = C[2] - h; if (up ? da <= 0 && db <= 0 : da >= 0 && db >= 0) return; if (da * db < 0) { const t = da / (da - db), M = add(A, add(C, A, -1), t); if (up ? da > 0 : da < 0) C = M; else A = M; } f.line([Z(A), Z(C)], { c: up ? 'ink' : 'muted', w: up ? 1.8 : 1.2, op: up ? 0.9 : 0.6 }); });
      seg(false); f.poly(plane, { c: 'c3', fo: 0.22, w: 1 }); if (pts.length > 2) f.poly(pts.map((p) => put([p[0] * 0.62, p[1] * 0.62, 0], -1.45)), { c: 'hl', fo: 0.75, w: 1.5 }); seg(true);
      f.arrow([-0.12, 0], [0.42, 0], { c: 'muted', w: 1.6 }); f.circle(1.45, 0, 1, { c: 'c3', w: 1, op: 0.35 }); if (pts.length > 2) f.poly(pts.map((p) => [1.45 + p[0], p[1]]), { c: 'hl', fo: 0.55, w: 2 });
    }
  }
  function sliceFlat(ctx, st, v) {
    const P = placed(v.poly, v.dir), S = slice(P, depthOf(P, v.s / 100)); st.v3.replaceChildren(); const f = L.fig(st.v3, { x: [-1.05, 1.05], y: [-1.02, 1.02], equal: true, axes: false, maxH: 440 }); orbit(f, ctx); const cam = camera(st, -1.05, 0.35);
    if (P.E.length < 200) P.E.forEach(([a, b]) => f.line([cam.P(P.V[a]), cam.P(P.V[b])], { c: 'muted', w: 1, op: 0.45, layer: 'under' }));
    S.faces.filter((q) => dot(q.n, cam.N) > 0).forEach((q) => f.poly(q.pts.map(cam.P), { c: q.w > 0.05 ? 'hl' : q.w < -0.05 ? 'c1' : 'c3', fo: 0.35 + 0.5 * dot(q.n, cam.N), w: 1.4 }));
  }
  D['rp-slices'] = {
    three: true,
    render(ctx, v) {
      const st = frame(ctx, T(tx`The solid is everything of the polytope that lies in our space at this moment. The thin cage is the shadow of the whole polytope, dropped straight along \(w\): the section's corners slide along its bars.`, tx`立体は、この瞬間に私たちの空間にある正多胞体のすべてです。細い籠は、正多胞体全体を \(w\) 方向にまっすぐ落とした影で、断面の頂点はその棒に沿って滑ります。`),
        [T('Volume of the section as the polytope sinks. The area under the curve is its 4-dimensional volume. Dotted lines mark the layers of corners, with their numbers. Drag the gold point.', '正多胞体が沈むにつれて変わる断面の体積。曲線の下の面積が 4 次元の体積です。点線は頂点の層、数字はその層の頂点の数です。金色の点をドラッグできます。'), T('The same trip one dimension down: a solid sinks through a plane (left), and this is all that the plane ever sees (right).', '次元を 1 つ下げた同じ旅。立体が平面を通り抜け（左）、平面から見えるのはこれだけです（右）。')]);
      st.anim?.stop(); st.bar.replaceChildren(); const P = placed(v.poly, v.dir), H = HYPER[v.poly];
      const draw = (w) => {
        st.v = w; const S0 = slice(P, depthOf(P, w.s / 100)), t = tidy(S0, P.edge); st.sec = S0; sliceSide(ctx, st, w);
        ctx.readout([{ k: T('section volume (edge 1)', '断面の体積（辺の長さ 1）'), v: fmt(S0.vol / P.edge ** 3, 3), tone: 'key' }, { k: T('faces, one per cell crossed', '面の数（横切る胞ごとに 1 つ）'), v: String(t.F) }, { k: T('4-volume under the curve', '曲線の下の 4 次元体積'), v: fmt(H, H > 100 ? 1 : 3), tone: 'good' }],
          t.F < 4 ? T('Only a corner or a cell is touching: the section is just opening or has just gone.', '頂点か胞が触れているだけで、断面は開きはじめか、消えた直後です。') : T(`This section has ${t.V} corners and ${t.kinds.map(([n, k]) => k + ' ' + GON(n, k)).join(', ')}.`, `この断面には頂点が ${t.V} 個、面は${t.kinds.map(([n, k]) => GON(n, k) + ' ' + k + ' 枚').join('、')}あります。`));
        if (st.flat) sliceFlat(ctx, st, w); else st.paint?.(w);
      };
      draw(v);
      st.leg.replaceChildren(); L.legend(st.leg, [{ kind: 'fill', c: 'hl', label: T('cells that face the way in (first to arrive)', '先に入ってくる側の胞') }, { kind: 'fill', c: 'c3', label: T('cells at the waist', '腰まわりの胞') }, { kind: 'fill', c: 'c1', label: T('cells on the far side', '反対側の胞') }]);
      let s0 = v.s >= 99.5 ? 0 : v.s;
      st.anim = L.animator(st.bar, (dt, t) => { if (dt <= 0) return true; const s = Math.min(100, s0 + t * 12); ctx.set('s', s, true); draw({ ...v, s }); return s < 100; }, { autoplay: false, once: true, initialT: 0, onRestart: () => { s0 = 0; }, playLabel: T('Let it sink through', '沈めて通す') });
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone(ctx) ? 0.98 : 0.86, maxH: 540, camera: [-1.25, -3.2, 1.75], target: [0, 0, 0], fov: 34,
        init(S) {
          st.flat = false; S.backdrop(); S._floorZ = -1.14; fill(S, [-1.4, -3, 1.2], 1.1);
          st.face = plates(S, 4000, { rough: 0.62, coat: 0.12 }); st.rod = rods(S, 1200, { sides: 8, metal: 0.85, rough: 0.3 }); st.ball = balls(S, 400, { seg: 10, rings: 7, metal: 0.85, rough: 0.3 });
          st.cage = S.lines([], { c: 'ink', opacity: 1, w: 1.5 }); const tn = (c, k) => S.colour(c).clone().lerp(new S.THREE.Color(1, 1, 1), k), A = tn('hl', 0.02).multiplyScalar(S.dark ? 0.9 : 1), B = tn('c3', S.dark ? 0 : 0.16), C = tn('c1', S.dark ? 0 : 0.14), sl = new S.THREE.Color(S.dark ? '#c9d0d8' : '#8b949e');
          const col = (w) => (w >= 0 ? B.clone().lerp(A, Math.min(1, w * 1.25)) : B.clone().lerp(C, Math.min(1, -w * 1.25)));
          st.paint = (w) => {
            const key = w.poly + ',' + w.dir;
            if (st.ck !== key) {
              st.ck = key; const seen = new Set(), segs = [], k = (p) => p.slice(0, 3).map((x) => Math.round(x * 1e3)).join(); P.E.forEach(([a, b]) => { const u = k(P.V[a]), q = k(P.V[b]); if (u === q) return; const s = u < q ? u + '|' + q : q + '|' + u; if (seen.has(s)) return; seen.add(s); segs.push([P.V[a].slice(0, 3), P.V[b].slice(0, 3)]); });
              st.cage.update(segs); st.cage.material.color.copy(S.colour('ink').clone().lerp(S.colour('plate'), segs.length > 200 ? 0.72 : 0.42));
            }
            const X = st.sec, r = w.poly > 3 ? 0.0055 : 0.0115; st.face.set(X.faces.flatMap((f) => { const c = col(f.w), out = []; for (let i = 1; i + 1 < f.pts.length; i++) out.push([f.pts[0], f.pts[i], f.pts[i + 1], c, f.n]); return out; }));
            st.rod.set(X.segs.map(([a, b]) => [a, b, r, r, sl])); st.ball.set(X.segs.length > 200 ? [] : X.segs.flat(), r * 1.5, sl);
          };
        },
        update() { st.paint(st.v); },
        fallback() { st.flat = true; sliceFlat(ctx, st, st.v); },
      });
    },
  };
})();
