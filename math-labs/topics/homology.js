'use strict';
(() => {
  const L = window.Lab, T = L.T, clamp = L.clamp, tx = String.raw;
  const D = (window.LabDefs = window.LabDefs || {});
  const PI = Math.PI, TAU = 2 * PI;

  /* ================= integer linear algebra: Smith normal form ================= */
  // returns the nonzero invariant factors d_1 | d_2 | ... of an integer matrix (rows x cols, array of arrays)
  function smith(A0) {
    const A = A0.map((r) => r.slice()), m = A.length, n = m ? A[0].length : 0, d = [];
    let t = 0;
    while (t < m && t < n) {
      // pivot: the smallest nonzero |entry| in the lower-right block
      let pi = -1, pj = -1, best = Infinity;
      for (let i = t; i < m; i++) { const r = A[i]; for (let j = t; j < n; j++) { const a = Math.abs(r[j]); if (a && a < best) { best = a; pi = i; pj = j; if (a === 1) break; } } if (best === 1) break; }
      if (pi < 0) break;
      [A[t], A[pi]] = [A[pi], A[t]];
      if (pj !== t) for (const r of A) { const x = r[t]; r[t] = r[pj]; r[pj] = x; }
      let again = true;
      while (again) {
        again = false;
        const p = A[t][t];
        for (let i = t + 1; i < m; i++) {
          const q = Math.trunc(A[i][t] / p);
          if (q) { const ri = A[i], rt = A[t]; for (let j = t; j < n; j++) ri[j] -= q * rt[j]; }
          if (A[i][t]) { [A[t], A[i]] = [A[i], A[t]]; again = true; break; }
        }
        if (again) continue;
        const p2 = A[t][t];
        for (let j = t + 1; j < n; j++) {
          const q = Math.trunc(A[t][j] / p2);
          if (q) for (let i = t; i < m; i++) A[i][j] -= q * A[i][t];
          if (A[t][j]) { for (const r of A) { const x = r[t]; r[t] = r[j]; r[j] = x; } again = true; break; }
        }
        if (again) continue;
        // divisibility: the pivot must divide every remaining entry
        const p3 = A[t][t];
        outer: for (let i = t + 1; i < m; i++) for (let j = t + 1; j < n; j++) if (A[i][j] % p3) { for (let k = t; k < n; k++) A[t][k] += A[i][k]; again = true; break outer; }
      }
      d.push(Math.abs(A[t][t]));
      t++;
    }
    return d;
  }
  const rankOf = (A) => smith(A).length;

  /* ================= surfaces from a triangulated square with identified edges ================= */
  // kind 0 torus, 1 Klein bottle, 2 projective plane, 3 Moebius band; the n x n grid on [0,n]^2, each square split by its diagonal
  const KINDS = ['torus', 'klein', 'rp2', 'mobius'];
  // the identification of a boundary point (x, y): the list of maps that apply, each [x, y] -> [x', y']
  function sideMaps(kind, n, x, y) {
    const out = [];
    if (kind === 0) { if (x === 0) out.push([n, y]); if (x === n) out.push([0, y]); if (y === 0) out.push([x, n]); if (y === n) out.push([x, 0]); }
    else if (kind === 1) { if (x === 0) out.push([n, n - y]); if (x === n) out.push([0, n - y]); if (y === 0) out.push([x, n]); if (y === n) out.push([x, 0]); }
    else if (kind === 2) { if (x === 0 || x === n || y === 0 || y === n) out.push([n - x, n - y]); }
    else { if (x === 0) out.push([n, n - y]); if (x === n) out.push([0, n - y]); }
    return out;
  }
  // the image of a grid edge A-B lying on one side of the square under that side's identification, or null
  function edgePartner(kind, n, A, B) {
    const side = (P) => [P[0] === 0 && 'l', P[0] === n && 'r', P[1] === 0 && 'b', P[1] === n && 't'].filter(Boolean);
    const sa = side(A), sb = side(B), common = sa.filter((s) => sb.includes(s));
    if (!common.length) return null;
    const s = common[0];
    const f = (P) => {
      const [x, y] = P;
      if (kind === 2) return [n - x, n - y];
      if (s === 'l') return kind === 0 ? [n, y] : [n, n - y];
      if (s === 'r') return kind === 0 ? [0, y] : [0, n - y];
      if (kind === 3) return null;
      if (s === 'b') return [x, n];
      return [x, 0];
    };
    const A2 = f(A), B2 = f(B);
    return A2 && B2 ? [A2, B2] : null;
  }
  const pkey = (P) => P[0] + ',' + P[1];
  const std = (A, B) => (A[0] < B[0] || (A[0] === B[0] && A[1] < B[1]) ? [A, B, 1] : [B, A, -1]);
  function squareComplex(kind, n) {
    // vertices: union-find over grid points
    const N1 = n + 1, par = Array.from({ length: N1 * N1 }, (_, i) => i), id = (x, y) => x * N1 + y;
    const find = (i) => { while (par[i] !== i) { par[i] = par[par[i]]; i = par[i]; } return i; };
    for (let x = 0; x <= n; x++) for (let y = 0; y <= n; y++) for (const [u, v] of sideMaps(kind, n, x, y)) { const a = find(id(x, y)), b = find(id(u, v)); if (a !== b) par[Math.max(a, b)] = Math.min(a, b); }
    const vIndex = new Map(), vRep = [];
    for (let x = 0; x <= n; x++) for (let y = 0; y <= n; y++) { const r = find(id(x, y)); if (!vIndex.has(r)) { vIndex.set(r, vRep.length); vRep.push([x, y]); } }
    const vOf = (P) => vIndex.get(find(id(P[0], P[1])));
    // edges: every grid edge in standard orientation, identified with its partner
    const eIndex = new Map(), edges = [];
    const edgeOf = (A, B) => {
      // the canonical edge of the directed grid edge A -> B, with the sign of A -> B relative to it
      const [P, Q, s0] = std(A, B), k = pkey(P) + '|' + pkey(Q);
      let canon = k, sign = s0, rep = [P, Q];
      const pr = edgePartner(kind, n, P, Q);
      if (pr) { const [P2, Q2, s1] = std(pr[0], pr[1]), k2 = pkey(P2) + '|' + pkey(Q2); if (k2 < k) { canon = k2; sign = s0 * s1; rep = [P2, Q2]; } }
      if (!eIndex.has(canon)) { eIndex.set(canon, edges.length); edges.push({ a: vOf(rep[0]), b: vOf(rep[1]), P: rep[0], Q: rep[1] }); }
      return [eIndex.get(canon), sign];
    };
    const faces = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const p00 = [i, j], p10 = [i + 1, j], p11 = [i + 1, j + 1], p01 = [i, j + 1];
      for (const tri of [[p00, p10, p11], [p00, p11, p01]]) faces.push({ pts: tri, bd: [edgeOf(tri[0], tri[1]), edgeOf(tri[1], tri[2]), edgeOf(tri[2], tri[0])] });
    }
    // make sure every grid edge is registered (all are faces' edges already)
    const V = vRep.length, E = edges.length, F = faces.length;
    const d1 = Array.from({ length: V }, () => new Array(E).fill(0)), d2 = Array.from({ length: E }, () => new Array(F).fill(0));
    edges.forEach((e, k) => { d1[e.b][k] += 1; d1[e.a][k] -= 1; });
    faces.forEach((f, k) => { for (const [e, s] of f.bd) d2[e][k] += s; });
    return { kind, n, V, E, F, vRep, edges, faces, d1, d2, edgeOf, vOf };
  }
  // integer homology of a chain complex C2 -> C1 -> C0 given by d1 (V x E) and d2 (E x F)
  function homologyZ(cx) {
    const s1 = smith(cx.d1), s2 = smith(cx.d2), r1 = s1.length, r2 = s2.length;
    return { b0: cx.V - r1, b1: cx.E - r1 - r2, b2: cx.F - r2, tors1: s2.filter((d) => d > 1), tors0: s1.filter((d) => d > 1), r1, r2, s1, s2 };
  }
  // a 1-chain along a path of grid points
  function chainOf(cx, paths) {
    const c = new Array(cx.E).fill(0);
    for (const path of paths) for (let i = 0; i + 1 < path.length; i++) { const [e, s] = cx.edgeOf(path[i], path[i + 1]); c[e] += s; }
    return c;
  }
  const matVec = (A, x) => A.map((r) => r.reduce((s, a, j) => s + a * x[j], 0));
  // generator loops drawn on each surface, as grid paths: [path, role]
  function generators(kind, n) {
    const bottom = Array.from({ length: n + 1 }, (_, i) => [i, 0]), left = Array.from({ length: n + 1 }, (_, j) => [0, j]);
    const right = Array.from({ length: n + 1 }, (_, j) => [n, j]), top = Array.from({ length: n + 1 }, (_, i) => [i, n]);
    if (kind === 0) return [{ paths: [bottom], role: 'free', name: 'a' }, { paths: [left], role: 'free', name: 'b' }];
    if (kind === 1) return [{ paths: [bottom], role: 'free', name: 'a' }, { paths: [right], role: 'torsion', name: 'b' }];
    if (kind === 2) return [{ paths: [[...bottom, ...right.slice(1)]], role: 'torsion', name: 'c' }];
    return [{ paths: [bottom, left.slice().reverse()], role: 'free', name: 'c' }, { paths: [bottom, top], role: 'boundary', name: '\\partial M' }];
  }
  // sum of all triangles (each oriented counterclockwise in the square): its boundary
  const fundamentalBoundary = (cx) => matVec(cx.d2, new Array(cx.F).fill(1));

  /* the surfaces in space: (s, t) in [0, 1]^2 */
  function boy(wr, wi) {
    // Bryant-Kusner parametrization of Boy's surface from the closed unit disc (w and -w on |w| = 1 meet)
    const C = (a, b) => [a, b], mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
    const div = (a, b) => { const q = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / q, (a[1] * b[0] - a[0] * b[1]) / q]; };
    const w = C(wr, wi), w2 = mul(w, w), w3 = mul(w2, w), w4 = mul(w2, w2), w6 = mul(w3, w3), s5 = Math.sqrt(5);
    const den = [w6[0] + s5 * w3[0] - 1, w6[1] + s5 * w3[1]];
    const g1 = -1.5 * div(mul(w, [1 - w4[0], -w4[1]]), den)[1];
    const g2 = -1.5 * div(mul(w, [1 + w4[0], w4[1]]), den)[0];
    const g3 = div([1 + w6[0], w6[1]], den)[1] - 0.5;
    const g = g1 * g1 + g2 * g2 + g3 * g3;
    return [g1 / g, g2 / g, g3 / g];
  }
  function squareToDisc(s, t) {
    const a = 2 * s - 1, b = 2 * t - 1, r = Math.max(Math.abs(a), Math.abs(b)), h = Math.hypot(a, b);
    return h < 1e-12 ? [0, 0] : [(a * r) / h, (b * r) / h];
  }
  function embed(kind, s, t) {
    const u = TAU * s, v = TAU * t;
    if (kind === 0) { const R = 1.5, r = 0.62; return [(R + r * Math.cos(v)) * Math.cos(u), (R + r * Math.cos(v)) * Math.sin(u), r * Math.sin(v)]; }
    if (kind === 1) {
      // the figure-eight immersion: (u, v) and (u + 2 pi, -v) are the same point
      const R = 1.55, k = 0.62, q = Math.cos(u / 2) * Math.sin(v) - Math.sin(u / 2) * Math.sin(2 * v);
      return [(R + k * q) * Math.cos(u), (R + k * q) * Math.sin(u), k * (Math.sin(u / 2) * Math.sin(v) + Math.cos(u / 2) * Math.sin(2 * v))];
    }
    if (kind === 2) { const [a, b] = squareToDisc(s, t), p = boy(a, b), k = 1.3; return [k * p[0], k * p[1], k * p[2] + 1.02]; }
    const R = 1.5, w = 0.62 * (2 * t - 1);
    return [(R + w * Math.cos(u / 2)) * Math.cos(u), (R + w * Math.cos(u / 2)) * Math.sin(u), w * Math.sin(u / 2)];
  }

  /* ================= the long exact sequence of a pair: an annulus ================= */
  const R_IN = 1, R_OUT = 2, R_MID = 1.5, APTS = [90, 210, 330];
  // a triangulated annulus with nr rings and nt sectors, and its subcomplexes
  function annulusComplex(nr = 3, nt = 12) {
    const verts = [], vid = (i, j) => i * nt + (((j % nt) + nt) % nt);
    for (let i = 0; i <= nr; i++) for (let j = 0; j < nt; j++) { const r = R_IN + ((R_OUT - R_IN) * i) / nr, a = (TAU * j) / nt; verts.push([r * Math.cos(a), r * Math.sin(a)]); }
    const eMap = new Map(), edges = [], faces = [];
    const eid = (a, b) => { const k = a < b ? a + ',' + b : b + ',' + a; if (!eMap.has(k)) { eMap.set(k, edges.length); edges.push(a < b ? [a, b] : [b, a]); } return eMap.get(k); };
    for (let i = 0; i <= nr; i++) for (let j = 0; j < nt; j++) eid(vid(i, j), vid(i, j + 1));
    for (let i = 0; i < nr; i++) for (let j = 0; j < nt; j++) {
      const a = vid(i, j), b = vid(i, j + 1), c = vid(i + 1, j + 1), d = vid(i + 1, j);
      eid(a, d); eid(a, c);
      faces.push([a, b, c], [a, c, d]);
    }
    return { verts, edges, faces, eid, vid, nr, nt };
  }
  // boundary matrices of the chains not in the subcomplex (relative chains) or of the subcomplex alone
  function boundaryMats(cx, keepV, keepE, keepF) {
    const vI = new Map(), eI = new Map();
    keepV.forEach((v, i) => vI.set(v, i)); keepE.forEach((e, i) => eI.set(e, i));
    const d1 = keepV.map(() => new Array(keepE.length).fill(0)), d2 = keepE.map(() => new Array(keepF.length).fill(0));
    keepE.forEach((e, k) => { const [a, b] = cx.edges[e]; if (vI.has(b)) d1[vI.get(b)][k] += 1; if (vI.has(a)) d1[vI.get(a)][k] -= 1; });
    keepF.forEach((f, k) => {
      const [a, b, c] = cx.faces[f];
      for (const [p, q] of [[a, b], [b, c], [c, a]]) { const e = cx.eid(p, q), s = cx.edges[e][0] === p ? 1 : -1; if (eI.has(e)) d2[eI.get(e)][k] += s; }
    });
    return { V: keepV.length, E: keepE.length, F: keepF.length, d1, d2 };
  }
  // mode 0: A = both boundary circles; mode 1: A = three points on the middle circle (the complex uses nr = 2 so that ring 1 is the middle)
  function pairHomology(mode, nr = 2, nt = 12) {
    const cx = annulusComplex(nr, nt), allV = cx.verts.map((_, i) => i), allE = cx.edges.map((_, i) => i), allF = cx.faces.map((_, i) => i);
    let AV, AE;
    if (mode === 0) { AV = allV.filter((v) => Math.floor(v / nt) === 0 || Math.floor(v / nt) === nr); AE = allE.filter((e) => AV.includes(cx.edges[e][0]) && AV.includes(cx.edges[e][1]) && Math.floor(cx.edges[e][0] / nt) === Math.floor(cx.edges[e][1] / nt)); }
    else { AV = APTS.map((d) => cx.vid(1, Math.round((d / 360) * nt))); AE = []; }
    const X = homologyZ(boundaryMats(cx, allV, allE, allF));
    const A = homologyZ(boundaryMats(cx, AV, AE, []));
    const rel = homologyZ(boundaryMats(cx, allV.filter((v) => !AV.includes(v)), allE.filter((e) => !AE.includes(e)), allF));
    return { X, A, rel, cx, AV, AE };
  }
  // the class of a path c from p to q (both in A) in H1(X, A), and its boundary in H0(A)
  const wrapDeg = (a) => ((((a + 180) % 360) + 360) % 360) - 180;
  const unwrapA = (d) => (d > 270 ? d - 360 : d); // the reference arcs live in (-90, 270) degrees
  function relClass(mode, pa, qa, w, pOn, qOn) {
    // pa, qa: polar angles in degrees; w: extra turns; pOn/qOn: which part of A each endpoint is on (mode 0: 0 inner, 1 outer; mode 1: point index), or -1
    const dTheta = wrapDeg(qa - pa) + 360 * w;
    if (pOn < 0 || qOn < 0) return { rel: false, dTheta };
    if (mode === 0) {
      const k = qOn - pOn; // coefficient of the radial arc from the inner to the outer circle
      return { rel: true, dTheta, cls: [k], bdA: [(qOn === 0 ? 1 : 0) - (pOn === 0 ? 1 : 0), (qOn === 1 ? 1 : 0) - (pOn === 1 ? 1 : 0)], lift: k === 0 ? Math.round(dTheta / 360) : null };
    }
    const i = pOn, j = qOn, ref = unwrapA(APTS[j]) - unwrapA(APTS[i]), m = Math.round((dTheta - ref) / 360);
    const cls = [m, (j === 1 ? 1 : 0) - (i === 1 ? 1 : 0), (j === 2 ? 1 : 0) - (i === 2 ? 1 : 0)];
    const bdA = [0, 1, 2].map((k) => (k === j ? 1 : 0) - (k === i ? 1 : 0));
    return { rel: true, dTheta, cls, bdA, lift: i === j ? m : null };
  }
  const GROUPS = [
    { names: ['H_2(X)', 'H_2(X,A)', 'H_1(A)', 'H_1(X)', 'H_1(X,A)', 'H_0(A)', 'H_0(X)', 'H_0(X,A)'], ranks: [0, 1, 2, 1, 1, 2, 1, 0] },
    { names: ['H_2(X)', 'H_2(X,A)', 'H_1(A)', 'H_1(X)', 'H_1(X,A)', 'H_0(A)', 'H_0(X)', 'H_0(X,A)'], ranks: [0, 0, 0, 1, 3, 3, 1, 0] },
  ];

  /* ================= Mayer-Vietoris on surfaces in space (marching tetrahedra) ================= */
  const MVS = [
    { name: 'sphere', box: [[-1.5, 1.5], [-1.5, 1.5], [-1.5, 1.5]], h: 0.075, F: (x, y, z) => Math.hypot(x, y, z) - 1.25, betti: [1, 0, 1], top: 1.25 },
    { name: 'torus', box: [[-2.3, 2.3], [-2.3, 2.3], [-0.8, 0.8]], h: 0.07, F: (x, y, z) => Math.hypot(Math.hypot(x, y) - 1.55, z) - 0.6, betti: [1, 2, 1], top: 0.6 },
    { name: 'genus2', box: [[-3, 3], [-1.75, 1.75], [-0.6, 0.6]], h: 0.06, F: (x, y, z) => {
      const f1 = Math.hypot(Math.hypot(x + 1.18, y) - 1.18, z) - 0.42, f2 = Math.hypot(Math.hypot(x - 1.18, y) - 1.18, z) - 0.42, k = 9;
      const m = Math.min(f1, f2); return m - Math.log(Math.exp(-k * (f1 - m)) + Math.exp(-k * (f2 - m))) / k;
    }, betti: [1, 4, 1], top: 0.42 },
  ];
  // marching tetrahedra: vertices on grid edges are shared, so the result is a closed triangulated surface
  function polygonize(k) {
    const S = MVS[k], [[x0, x1], [y0, y1], [z0, z1]] = S.box, h = S.h;
    const nx = Math.round((x1 - x0) / h), ny = Math.round((y1 - y0) / h), nz = Math.round((z1 - z0) / h);
    const NX = nx + 1, NY = ny + 1, NZ = nz + 1, val = new Float64Array(NX * NY * NZ), gid = (i, j, l) => (i * NY + j) * NZ + l;
    for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) for (let l = 0; l < NZ; l++) val[gid(i, j, l)] = S.F(x0 + i * h, y0 + j * h, z0 + l * h);
    const pos = [], vmap = new Map(), tris = [];
    const P = (g) => { const l = g % NZ, j = ((g - l) / NZ) % NY, i = Math.floor(g / (NY * NZ)); return [x0 + i * h, y0 + j * h, z0 + l * h]; };
    const vert = (a, b) => {
      const key = a < b ? a * 1e7 + b : b * 1e7 + a;
      let v = vmap.get(key);
      if (v === undefined) { const fa = val[a], fb = val[b], s = fa / (fa - fb), A = P(a), B = P(b); v = pos.length / 3; pos.push(A[0] + s * (B[0] - A[0]), A[1] + s * (B[1] - A[1]), A[2] + s * (B[2] - A[2])); vmap.set(key, v); }
      return v;
    };
    const CO = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]];
    const TETS = [[0, 5, 1, 6], [0, 1, 2, 6], [0, 2, 3, 6], [0, 3, 7, 6], [0, 7, 4, 6], [0, 4, 5, 6]];
    const c = new Array(8);
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) for (let l = 0; l < nz; l++) {
      let neg = 0;
      for (let q = 0; q < 8; q++) { c[q] = gid(i + CO[q][0], j + CO[q][1], l + CO[q][2]); if (val[c[q]] < 0) neg++; }
      if (neg === 0 || neg === 8) continue;
      for (const tt of TETS) {
        const g = tt.map((q) => c[q]), ins = g.filter((x) => val[x] < 0), out = g.filter((x) => val[x] >= 0);
        if (ins.length === 1 || ins.length === 3) { const [a, o] = ins.length === 1 ? [ins[0], out] : [out[0], ins]; tris.push([vert(a, o[0]), vert(a, o[1]), vert(a, o[2])]); }
        else if (ins.length === 2) { const [a, b] = ins, [p, q] = out, v1 = vert(a, p), v2 = vert(a, q), v3 = vert(b, q), v4 = vert(b, p); tris.push([v1, v2, v3], [v1, v3, v4]); }
      }
    }
    // orient every triangle with its normal along grad F (outward), and the vertex normals from grad F
    const nrm = new Float64Array(pos.length), e = 1e-4;
    for (let v = 0; v < pos.length / 3; v++) {
      const x = pos[3 * v], y = pos[3 * v + 1], z = pos[3 * v + 2];
      let gx = S.F(x + e, y, z) - S.F(x - e, y, z), gy = S.F(x, y + e, z) - S.F(x, y - e, z), gz = S.F(x, y, z + e) - S.F(x, y, z - e);
      const g = Math.hypot(gx, gy, gz) || 1; nrm[3 * v] = gx / g; nrm[3 * v + 1] = gy / g; nrm[3 * v + 2] = gz / g;
    }
    const clean = [];
    for (const t of tris) {
      if (t[0] === t[1] || t[1] === t[2] || t[0] === t[2]) continue;
      const A = t.map((v) => [pos[3 * v], pos[3 * v + 1], pos[3 * v + 2]]), u = [A[1][0] - A[0][0], A[1][1] - A[0][1], A[1][2] - A[0][2]], w = [A[2][0] - A[0][0], A[2][1] - A[0][1], A[2][2] - A[0][2]];
      const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      const g = [0, 1, 2].map((q) => nrm[3 * t[0] + q] + nrm[3 * t[1] + q] + nrm[3 * t[2] + q]);
      clean.push(n[0] * g[0] + n[1] * g[1] + n[2] * g[2] >= 0 ? t : [t[0], t[2], t[1]]);
    }
    return { pos, nrm, tris: clean, nv: pos.length / 3 };
  }
  const meshCache = {};
  // the mesh with its edge table and triangle centroids, built once per surface
  function mesh(k) {
    if (meshCache[k]) return meshCache[k];
    const M = polygonize(k), nF = M.tris.length, triE = new Int32Array(3 * nF), eMap = new Map(), eA = [], eB = [], cxs = new Float64Array(nF);
    M.tris.forEach((t, i) => {
      cxs[i] = (M.pos[3 * t[0]] + M.pos[3 * t[1]] + M.pos[3 * t[2]]) / 3;
      for (let q = 0; q < 3; q++) {
        const a = t[q], b = t[(q + 1) % 3], key = a < b ? a * 4194304 + b : b * 4194304 + a;
        let e = eMap.get(key);
        if (e === undefined) { e = eA.length; eMap.set(key, e); eA.push(a); eB.push(b); }
        triE[3 * i + q] = e;
      }
    });
    M.triE = triE; M.eA = Int32Array.from(eA); M.eB = Int32Array.from(eB); M.nE = eA.length; M.cx = cxs;
    M.full = pieceBetti(M, new Uint8Array(nF).fill(1));
    return (meshCache[k] = M);
  }
  // Betti numbers of a set of triangles (a mask) of an orientable surface: b0 components, b2 closed components,
  // b1 = b0 + b2 - chi. Also returns the union-find over vertices, to name components.
  function pieceBetti(M, mask) {
    const nv = M.nv, par = new Int32Array(nv).fill(-1), ecount = new Uint8Array(M.nE);
    const find = (i) => { while (par[i] !== i) { par[i] = par[par[i]]; i = par[i]; } return i; };
    let V = 0, E = 0, F = 0;
    for (let i = 0; i < M.tris.length; i++) {
      if (!mask[i]) continue;
      F++;
      const t = M.tris[i];
      for (let q = 0; q < 3; q++) { const v = t[q]; if (par[v] < 0) { par[v] = v; V++; } }
      for (let q = 0; q < 3; q++) {
        const e = M.triE[3 * i + q]; if (!ecount[e]) E++; ecount[e]++;
        const ra = find(t[q]), rb = find(t[(q + 1) % 3]); if (ra !== rb) par[ra] = rb;
      }
    }
    if (!F) return { b: [0, 0, 0], chi: 0, V: 0, E: 0, F: 0, root: () => -1 };
    let b0 = 0; for (let v = 0; v < nv; v++) if (par[v] === v) b0++;
    const open = new Set();
    for (let e = 0; e < M.nE; e++) if (ecount[e] === 1) open.add(find(M.eA[e]));
    const b2 = b0 - open.size, chi = V - E + F;
    return { b: [b0, b0 + b2 - chi, b2], chi, V, E, F, root: (v) => (par[v] < 0 ? -1 : find(v)) };
  }
  // the admissible range of cut positions for each surface (both pieces proper)
  const CUT = [[-0.95, 0.95], [-1.85, 1.85], [-2.45, 2.45]], DEL = 0.16;
  // cut at x = c with a collar of half-width del: U = {x < c + del}, V = {x > c - del}, U n V the collar
  function mayerVietoris(k, c, del = DEL) {
    const M = mesh(k), nF = M.tris.length, mU = new Uint8Array(nF), mV = new Uint8Array(nF), mW = new Uint8Array(nF);
    for (let i = 0; i < nF; i++) { const x = M.cx[i]; mU[i] = x < c + del ? 1 : 0; mV[i] = x > c - del ? 1 : 0; mW[i] = mU[i] & mV[i]; }
    const bX = M.full, bU = pieceBetti(M, mU), bV = pieceBetti(M, mV), bW = pieceBetti(M, mW);
    // the matrix of H0(U n V) -> H0(U) + H0(V): one column per component of the collar, +1 in its U row and -1 in its V row
    const wReps = new Map();
    for (let i = 0; i < nF; i++) if (mW[i]) { const v = M.tris[i][0], r = bW.root(v); if (!wReps.has(r)) wReps.set(r, v); }
    const uIds = new Map(), vIds = new Map(), cols = [];
    for (const [, v] of wReps) { const a = bU.root(v), b = bV.root(v); if (!uIds.has(a)) uIds.set(a, uIds.size); if (!vIds.has(b)) vIds.set(b, vIds.size); cols.push([uIds.get(a), vIds.get(b)]); }
    const nU = Math.max(bU.b[0], uIds.size), nV = Math.max(bV.b[0], vIds.size), A = Array.from({ length: nU + nV }, () => new Array(cols.length).fill(0));
    cols.forEach(([a, b], j) => { A[a][j] = 1; A[nU + b][j] = -1; });
    const rphi0 = cols.length ? rankOf(A) : 0;
    // the remaining ranks follow from exactness, read from the right
    const r_psi0 = bX.b[0], r_d1 = bW.b[0] - rphi0, r_psi1 = bX.b[1] - r_d1, r_phi1 = bU.b[1] + bV.b[1] - r_psi1, r_d2 = bW.b[1] - r_phi1;
    const r_psi2 = bU.b[2] + bV.b[2] - bW.b[2], r_d2b = bX.b[2] - r_psi2; // the same connecting map, its rank read from the left
    // the cut curve: where the surface meets the plane x = c
    const segs = [];
    for (let i = 0; i < nF; i++) {
      if (!mW[i]) continue;
      const t = M.tris[i], cr = [];
      for (let q = 0; q < 3; q++) {
        const a = t[q], b = t[(q + 1) % 3], fa = M.pos[3 * a] - c, fb = M.pos[3 * b] - c;
        if ((fa < 0) !== (fb < 0)) { const s = fa / (fa - fb); cr.push([0, 1, 2].map((j) => M.pos[3 * a + j] + s * (M.pos[3 * b + j] - M.pos[3 * a + j]))); }
      }
      if (cr.length === 2) segs.push(cr);
    }
    return { X: bX, U: bU, V: bV, W: bW, mU, mV, mW, ranks: { phi0: rphi0, psi0: r_psi0, d1: r_d1, psi1: r_psi1, phi1: r_phi1, d2: r_d2, d2b: r_d2b, psi2: r_psi2 }, segs };
  }

  const M = { smith, rankOf, squareComplex, homologyZ, chainOf, matVec, generators, fundamentalBoundary, embed, boy, squareToDisc, KINDS,
    annulusComplex, boundaryMats, pairHomology, relClass, GROUPS, APTS, R_IN, R_OUT, R_MID, MVS, CUT, DEL, polygonize, mesh, pieceBetti, mayerVietoris };
  (window.LabModels = window.LabModels || {}).homology = M;

  /* ================= shared drawing helpers ================= */
  const ZZ = (r, tors = []) => {
    const parts = [];
    if (r === 1) parts.push(tx`\mathbb Z`); else if (r > 1) parts.push(tx`\mathbb Z^{${r}}`);
    for (const d of tors) parts.push(tx`\mathbb Z/${d}`);
    return parts.length ? parts.join(tx`\oplus `) : '0';
  };
  const vecTeX = (v) => (v.length === 1 ? String(v[0]) : tx`(${v.join(',')})`);
  const SURF = [['torus', 'トーラス'], ['Klein bottle', 'クラインの壺'], ['projective plane', '射影平面'], ['Möbius band', 'メビウスの帯']];
  const PORCELAIN = '#e3ddd1';

  /* ================= 1. simplicial homology over Z and the Smith normal form (3D) ================= */
  D['hm-smith'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, kind = clamp(Math.round(v.surf), 0, 3), n = clamp(Math.round(v.n), 3, 6);
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        const row2 = L.h('div', 'lab-row', st.frame);
        const d1 = L.h('div', 'lab-col', row2), d2 = L.h('div', 'lab-col', row2);
        st.cap3 = L.h('p', 'lab-cap', d1); st.g3 = L.h('div', '', d1);
        st.cap4 = L.h('p', 'lab-cap', d2); st.g4 = L.h('div', '', d2);
        st.leg = L.h('div', '', st.frame);
      }
      const key = kind + ',' + n;
      if (st.key !== key) { st.key = key; st.cx = squareComplex(kind, n); st.H = homologyZ(st.cx); }
      const cx = st.cx, H = st.H, gens = generators(kind, n);
      st.cur = { kind, n, gens };
      const tors = H.tors1, H1 = ZZ(H.b1, tors);
      L.setText(st.cap1, T(tx`The ${SURF[kind][0]} built from the triangulated square on the right${kind === 1 ? ', drawn as the figure-eight immersion (a Klein bottle cannot sit in space without crossing itself)' : kind === 2 ? ", drawn as Boy's surface, translucent so that the loop inside shows (it too must cross itself in space)" : ''}. Thin lines: the \(${cx.E}\) edges after gluing. Colored loops: the cycles that generate \(H_1\). Drag to turn it.`,
        tx`右の三角形分割した正方形から作った${SURF[kind][1]}です${kind === 1 ? '（クラインの壺は自分と交わらずに空間に置けないので、8 の字型のはめ込みで描いています）' : kind === 2 ? '（これも空間では自分と交わるので、ボーイ曲面として描いています。内側のループが見えるように半透明にしています）' : ''}。細い線は貼り合わせた後の \(${cx.E}\) 本の辺、色のついたループは \(H_1\) を生成するサイクルです。ドラッグで回せます。`));
      L.setText(st.cap2, T(tx`The square with its sides glued as the arrows say (sides with matching arrows are one edge), cut into \(${n}\times${n}\) squares and \(${cx.F}\) triangles, each oriented counterclockwise. Gluing leaves \(V=${cx.V}\) vertices and \(E=${cx.E}\) edges.`,
        tx`矢印のとおりに辺を貼り合わせた正方形です（同じ矢印の辺は 1 本の辺になります）。\(${n}\times${n}\) の正方形と、それぞれ反時計回りに向きをつけた \(${cx.F}\) 個の三角形に分けています。貼り合わせると頂点は \(V=${cx.V}\) 個、辺は \(E=${cx.E}\) 本になります。`));
      L.setText(st.cap3, T(tx`The boundary matrix \(\partial_2\): one column per triangle, one row per edge, entries \(\pm1\) (blue \(+1\), violet \(-1\)), and \(\pm2\) where a triangle meets the same glued edge twice. Rows and columns in the order of the grid.`,
        tx`境界行列 \(\partial_2\) です。列が三角形、行が辺で、成分は \(\pm1\)（青が \(+1\)、紫が \(-1\)）です。三角形が貼り合わせた同じ辺に 2 回出会うところは \(\pm2\) になります。行と列は格子の順に並べています。`));
      L.setText(st.cap4, T(tx`Its Smith normal form \(P\,\partial_2\,Q=\operatorname{diag}(d_1,\dots,d_r,0,\dots)\) with \(P,Q\) invertible over \(\mathbb Z\) and \(d_1\mid d_2\mid\cdots\). Blue: \(d_i=1\). Orange: \(d_i>1\), the torsion of \(H_1\). Columns past \(r=${H.r2}\) are the 2-cycles.`,
        tx`そのスミス標準形 \(P\,\partial_2\,Q=\operatorname{diag}(d_1,\dots,d_r,0,\dots)\) です。\(P,Q\) は \(\mathbb Z\) 上で可逆で、\(d_1\mid d_2\mid\cdots\) です。青は \(d_i=1\)、オレンジは \(d_i>1\) で、\(H_1\) のねじれ部分です。\(r=${H.r2}\) より右の列は 2 サイクルです。`));

      // the glued square
      const drawSquare = (host) => {
        host.replaceChildren();
        const f = L.fig(host, { x: [-0.16, 1.16], y: [-0.16, 1.16], equal: true, axes: false, grid: false, maxH: 400 });
        f.rect(0, 0, 1, 1, { c: 'c4', fill: 'c4', fo: 0.07, w: 0, nostroke: true, layer: 'under' });
        for (let i = 0; i <= n; i++) { f.seg([i / n, 0], [i / n, 1], { c: 'muted', w: 1, op: 0.5 }); f.seg([0, i / n], [1, i / n], { c: 'muted', w: 1, op: 0.5 }); }
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) f.seg([i / n, j / n], [(i + 1) / n, (j + 1) / n], { c: 'muted', w: 0.8, op: 0.4 });
        // side arrows: [side, direction +1 along increasing coordinate, count]
        const SIDES = [
          [['b', 1, 1], ['t', 1, 1], ['l', 1, 2], ['r', 1, 2]],
          [['b', 1, 1], ['t', 1, 1], ['l', -1, 2], ['r', 1, 2]],
          [['b', 1, 1], ['t', -1, 1], ['l', -1, 2], ['r', 1, 2]],
          [['l', -1, 2], ['r', 1, 2]],
        ][kind];
        if (kind === 3) { f.seg([0, 0], [1, 0], { c: 'c3', w: 2.6 }); f.seg([0, 1], [1, 1], { c: 'c3', w: 2.6 }); }
        for (const [s, dir, cnt] of SIDES) {
          const horiz = s === 'b' || s === 't', at = s === 'b' || s === 'l' ? 0 : 1;
          f.seg(horiz ? [0, at] : [at, 0], horiz ? [1, at] : [at, 1], { c: 'ink', w: 2.4 });
          for (let q = 0; q < cnt; q++) {
            const m = 0.5 + (q - (cnt - 1) / 2) * 0.07, a = m - 0.04 * dir, b = m + 0.04 * dir;
            f.arrow(horiz ? [a, at] : [at, a], horiz ? [b, at] : [at, b], { c: 'ink', w: 2.4 });
          }
        }
        const GC = { free: 'c2', torsion: 'hl', boundary: 'c3' };
        for (const g of gens) for (const path of g.paths) f.line(path.map(([x, y]) => [x / n, y / n]), { c: GC[g.role], w: g.role === 'boundary' ? 3.4 : 4.2, op: 0.9 });
        for (const g of gens) {
          const p = g.paths[0], mid = p[Math.floor(p.length / 2)], horiz = p[0][1] === p[p.length - 1][1] && p[0][1] === mid[1];
          const off = g.role === 'boundary' ? [0, 0.08] : horiz ? [0, -0.075] : [mid[0] === 0 ? -0.075 : 0.075, 0];
          if (g.role !== 'boundary') f.text(mid[0] / n + off[0], mid[1] / n + off[1], tx`\(${g.name}\)`, { anchor: 'middle', dy: 5, c: GC[g.role], layer: 'main' });
        }
        for (let x = 0; x <= n; x++) for (let y = 0; y <= n; y++) f.dot(x / n, y / n, { c: 'ink', r: 2.2, layer: 'main' });
      };
      drawSquare(st.g2);

      // the boundary matrix d2 and its Smith form, as pixel pictures
      const col = L.colours(), mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
      const bg = mix(col.plate, col.muted, 0.08);
      const drawMat = (host, rows, cols, cell) => {
        host.replaceChildren();
        const f = L.fig(host, { x: [0, cols], y: [0, rows], aspect: rows / cols, axes: false, grid: false, maxH: 300 });
        f.raster((x, y) => cell(Math.floor(rows - y), Math.floor(x)), { res: 1, pixel: true });
        f.rect(0, 0, cols, rows, { c: 'muted', w: 1, fo: 0 });
        return f;
      };
      drawMat(st.g3, cx.E, cx.F, (i, j) => { const a = cx.d2[clamp(i, 0, cx.E - 1)][clamp(j, 0, cx.F - 1)]; return a > 0 ? mix(bg, col.c1, a > 1 ? 1 : 0.8) : a < 0 ? mix(bg, col.c4, a < -1 ? 1 : 0.8) : bg; });
      const sf = H.s2;
      const fs = drawMat(st.g4, cx.E, cx.F, (i, j) => (i === j && i < sf.length ? (sf[i] > 1 ? col.c2 : mix(bg, col.c1, 0.8)) : bg));
      const ti = sf.findIndex((d) => d > 1);
      if (ti >= 0) fs.text(ti + 0.5, cx.E - ti - 0.5, tx`\(d_{${ti + 1}}=${tors[0]}\)`, { anchor: 'end', dx: -12, dy: 26, c: 'c2', layer: 'main' });
      fs.vline(H.r2, { c: 'muted', w: 1, dash: '4 3' });

      const legItems = [];
      for (const g of gens) legItems.push({ c: { free: 'c2', torsion: 'hl', boundary: 'c3' }[g.role], label: g.role === 'free' ? T(tx`\(${g.name}\): a free generator of \(H_1\)`, tx`\(${g.name}\)：\(H_1\) の自由な生成元`) : g.role === 'torsion' ? T(tx`\(${g.name}\): torsion, \(2${g.name}=\partial(\text{all triangles})\)`, tx`\(${g.name}\)：ねじれ、\(2${g.name}=\partial(\text{全三角形})\)`) : T(tx`the boundary circle \(\partial M\), homologous to \(2c\)`, tx`境界の円 \(\partial M\)、\(2c\) とホモローグ`) });
      st.leg.replaceChildren(); L.legend(st.leg, legItems);
      const chi = cx.V - cx.E + cx.F;
      ctx.readout([
        { k: tx`\(V,\ E,\ F\)`, v: tx`\(${cx.V},\ ${cx.E},\ ${cx.F}\)` },
        { k: T(tx`Euler characteristic \(\chi=V-E+F\)`, tx`オイラー標数 \(\chi=V-E+F\)`), v: tx`\(${chi}\)` },
        { k: tx`\(\operatorname{rank}\partial_1,\ \operatorname{rank}\partial_2\)`, v: tx`\(${H.r1},\ ${H.r2}\)` },
        { k: T(tx`invariant factors \(d_i>1\) of \(\partial_2\)`, tx`\(\partial_2\) の不変因子 \(d_i>1\)`), v: tors.length ? tx`\(${tors.join(',')}\)` : T('none', 'なし'), tone: tors.length ? 'warn' : undefined },
        { k: tx`\(H_0,\ H_1,\ H_2\)`, v: tx`\(${ZZ(H.b0)},\ ${H1},\ ${ZZ(H.b2)}\)`, tone: 'key' },
        { k: tx`\(\beta_0-\beta_1+\beta_2\)`, v: tx`\(${H.b0 - H.b1 + H.b2}\)`, tone: H.b0 - H.b1 + H.b2 === chi ? 'good' : 'warn' },
      ], kind === 0
        ? T(tx`On the torus every triangle's boundary cancels against its neighbors, so the sum of all triangles is a 2-cycle: \(H_2=\mathbb Z\). Refining the grid changes \(V,E,F\) but never the homology.`, tx`トーラスでは各三角形の境界が隣の三角形と打ち消し合うので、全三角形の和は 2 サイクルで、\(H_2=\mathbb Z\) です。格子を細かくすると \(V,E,F\) は変わりますが、ホモロジーは変わりません。`)
        : kind === 1
          ? T(tx`The sum of all triangles has boundary \(2b\), not \(0\): no 2-cycle, \(H_2=0\), and \(b\) is a cycle that is not a boundary while \(2b\) is. Over \(\mathbb Z/2\) the \(2\) vanishes and \(H_2\) would be \(\mathbb Z/2\); that is how torsion hides from mod 2 counting.`, tx`全三角形の和の境界は \(0\) ではなく \(2b\) です。2 サイクルはなく \(H_2=0\) で、\(b\) は境界でないサイクルですが \(2b\) は境界です。\(\mathbb Z/2\) 係数では \(2\) が消えて \(H_2\) は \(\mathbb Z/2\) になります。ねじれは mod 2 の数え方からはこうして隠れます。`)
          : kind === 2
            ? T(tx`Here \(H_1=\mathbb Z/2\): the loop \(c\) along half the boundary is not a boundary, but twice it bounds the whole square. \(\chi=1\) for every grid size.`, tx`ここでは \(H_1=\mathbb Z/2\) です。境界の半分に沿ったループ \(c\) は境界ではありませんが、その 2 倍は正方形全体の境界です。どの格子でも \(\chi=1\) です。`)
            : T(tx`The Möbius band has \(H_1=\mathbb Z\), generated by the core \(c\), and no torsion: its boundary circle is homologous to \(2c\), not to \(\pm c\), the algebraic trace of the half twist.`, tx`メビウスの帯は \(H_1=\mathbb Z\) で、芯 \(c\) が生成し、ねじれはありません。境界の円は \(\pm c\) ではなく \(2c\) とホモローグで、これが半ひねりの代数的な痕跡です。`));

      // 3D: the surface, the glued edges and the generators
      const lift = (s, t, e = 0.018) => {
        const p = embed(kind, s, t), d = 1e-4;
        const a = embed(kind, Math.min(1, s + d), t), b = embed(kind, Math.max(0, s - d), t), c = embed(kind, s, Math.min(1, t + d)), q = embed(kind, s, Math.max(0, t - d));
        const u = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], w = [c[0] - q[0], c[1] - q[1], c[2] - q[2]];
        const nn = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...nn) || 1;
        return [p[0] + (e * nn[0]) / l, p[1] + (e * nn[1]) / l, p[2] + (e * nn[2]) / l];
      };
      const sampleEdge = (A, B, k = 8) => Array.from({ length: k + 1 }, (_, i) => [(A[0] + ((B[0] - A[0]) * i) / k) / n, (A[1] + ((B[1] - A[1]) * i) / k) / n]);
      const apply = () => {
        const Sc = st.S3; if (!Sc || st.flat) return;
        const c = st.cur;
        st.surfs.forEach((m, i) => { m.visible = i === c.kind; });
        if (st.camK !== c.kind) { const first = st.camK == null; st.camK = c.kind; if (!first) Sc.look(c.kind === 2 ? [4.7, -6.4, 3.4] : [4.4, -5.9, 3.9], [0, 0, 0], true); }
        const segs = [], NN = c.n;
        for (let i = 0; i <= NN; i++) for (let j = 0; j <= NN; j++) {
          const nb = [];
          if (i < NN) nb.push([i + 1, j]); if (j < NN) nb.push([i, j + 1]); if (i < NN && j < NN) nb.push([i + 1, j + 1]);
          for (const B of nb) { const P = sampleEdge([i, j], B).map(([s, t]) => lift(s, t, c.kind === 2 ? 0.014 : 0.02)); for (let k = 0; k + 1 < P.length; k++) segs.push([P[k], P[k + 1]]); }
        }
        st.edges.update(segs);
        for (const role in st.genT) st.genT[role].forEach((t) => { t.visible = false; });
        const used = { free: 0, torsion: 0, boundary: 0 };
        for (const g of c.gens) for (const path of g.paths) {
          const P = [];
          for (let k = 0; k + 1 < path.length; k++) { const s = sampleEdge(path[k], path[k + 1], 10); P.push(...(k ? s.slice(1) : s)); }
          const tube = st.genT[g.role][used[g.role]++]; if (!tube) continue;
          tube.update(P.map(([s, t]) => lift(s, t, 0.03)));
        }
        Sc.invalidate();
      };
      const drawFallback = () => { drawSquare(st.v3); L.setText(st.cap1, T('The same square, drawn flat (no 3D view is available here).', '同じ正方形を平面に描いたものです（ここでは 3D 表示が使えません）。')); };
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.82, maxH: 520, camera: kind === 2 ? [4.7, -6.4, 3.4] : [4.4, -5.9, 3.9], target: [0, 0, 0], fov: 32,
        label: T('A surface glued from a triangulated square, with its edges and the cycles that generate its first homology. Drag to rotate.', '三角形分割した正方形から貼り合わせた曲面と、その辺と、1 次ホモロジーを生成するサイクルの 3D 図。ドラッグで回転します。'),
        init(Sc) {
          st.flat = false; st.S3 = Sc; st.camK = null;
          st.surfs = [0, 1, 2, 3].map((kk) => Sc.surface((s, t) => embed(kk, s, t), { u: [0, 1], v: [0, 1], nu: kk === 2 ? 160 : 140, nv: kk === 3 ? 30 : kk === 2 ? 160 : 70, c: PORCELAIN, rough: 0.46, coat: 0.35, ...(kk === 2 ? { opacity: 0.6 } : {}) }));
          st.edges = Sc.lines([], { c: 'ink', opacity: 0.85, w: 2.2 });
          const mk = (c) => Sc.tube([[0, 0, 0], [0, 0, 0.01]], { c, r: 0.032, glow: 0.15 });
          st.genT = { free: [mk('c2'), mk('c2'), mk('c2')], torsion: [mk('hl')], boundary: [mk('c3'), mk('c3')] };
          apply(); Sc.fitStage?.();
        },
        update() { apply(); },
        fallback() { st.flat = true; setTimeout(() => drawFallback(), 0); },
      });
      if (st.flat) drawFallback();
    },
  };

  /* ================= 2. the long exact sequence of a pair: a diagram chase ================= */
  const rad = (d) => (d * PI) / 180;
  const onA = (mode, a, r) => {
    if (mode === 0) return Math.abs(r - R_IN) < 0.06 ? 0 : Math.abs(r - R_OUT) < 0.06 ? 1 : -1;
    for (let i = 0; i < 3; i++) { const b = rad(APTS[i]); if (Math.hypot(r * Math.cos(rad(a)) - R_MID * Math.cos(b), r * Math.sin(rad(a)) - R_MID * Math.sin(b)) < 0.08) return i; }
    return -1;
  };
  D['hm-pair'] = {
    render(ctx, v) {
      const st = ctx.state, mode = clamp(Math.round(v.mode), 0, 1), w = clamp(Math.round(v.w), -2, 2);
      const pa = v.pa, pr = clamp(v.pr, R_IN, R_OUT), qa = v.qa, qr = clamp(v.qr, R_IN, R_OUT);
      const pOn = onA(mode, pa, pr), qOn = onA(mode, qa, qr), C = relClass(mode, pa, qa, w, pOn, qOn), G = GROUPS[mode];
      st.anim?.stop();
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1), g1 = L.h('div', '', c1), cap2 = L.h('p', 'lab-cap', c2), g2 = L.h('div', '', c2), ah = L.h('div', '', ctx.host), leg = L.h('div', '', ctx.host);
      L.setText(cap1, mode === 0
        ? T(tx`The annulus \(X\) and the subcomplex \(A\) (orange): its two boundary circles. A 1-chain \(c\) from \(p\) to \(q\) is a relative cycle when \(\partial c=q-p\) lies in \(A\). Drag \(p\) and \(q\); they snap onto \(A\).`, tx`円環 \(X\) と部分複体 \(A\)（オレンジ）、つまり 2 つの境界の円です。\(p\) から \(q\) への 1 鎖 \(c\) は、\(\partial c=q-p\) が \(A\) に入るとき相対サイクルです。\(p\) と \(q\) をドラッグしてください。\(A\) に近づくと吸い付きます。`)
        : T(tx`The annulus \(X\) and \(A\) = three points \(a_1,a_2,a_3\) (orange). A path \(c\) from \(p\) to \(q\) is a relative cycle when both ends are among the \(a_i\). Drag \(p\) and \(q\); they snap onto the points.`, tx`円環 \(X\) と、3 点 \(a_1,a_2,a_3\)（オレンジ）からなる \(A\) です。\(p\) から \(q\) への道 \(c\) は、両端が \(a_i\) のどれかであるとき相対サイクルです。\(p\) と \(q\) をドラッグしてください。点に近づくと吸い付きます。`));
      L.setText(cap2, T(tx`The long exact sequence of the pair \((X,A)\), each group with its rank. Play chases \([c]\): first \(\partial\) sends it to \(H_0(A)\), then \(i_*\) sends that to \(0\) in \(H_0(X)\), and if \(\partial[c]=0\), exactness at \(H_1(X,A)\) says \([c]\) comes from \(H_1(X)\).`,
        tx`対 \((X,A)\) の長完全系列で、各群に階数を添えています。再生すると \([c]\) を追跡します。まず \(\partial\) が \(H_0(A)\) へ送り、次に \(i_*\) がそれを \(H_0(X)\) の \(0\) へ送ります。\(\partial[c]=0\) なら、\(H_1(X,A)\) での完全性により \([c]\) は \(H_1(X)\) から来ています。`));

      // the annulus
      const f = L.fig(g1, { x: [-2.35, 2.35], y: [-2.35, 2.35], equal: true, axes: false, grid: false, maxH: 420 });
      f.poly([...L.sample(0, TAU, 160, (t) => [R_OUT * Math.cos(t), R_OUT * Math.sin(t)]), ...L.sample(TAU, 0, 160, (t) => [R_IN * Math.cos(t), R_IN * Math.sin(t)])], { c: 'c4', fill: 'c4', fo: 0.1, w: 0, layer: 'under' });
      for (const r of [R_IN, R_OUT]) f.line(L.sample(0, TAU, 160, (t) => [r * Math.cos(t), r * Math.sin(t)]), mode === 0 ? { c: 'c2', w: 4 } : { c: 'muted', w: 1.2 });
      if (mode === 1) APTS.forEach((d, i) => { const x = R_MID * Math.cos(rad(d)), y = R_MID * Math.sin(rad(d)); f.dot(x, y, { c: 'c2', r: 7, layer: 'main' }); f.text(x, y, tx`\(a_{${i + 1}}\)`, { anchor: 'middle', dy: -12, c: 'c2', layer: 'main' }); });
      f.text(0, 0, tx`\(X\)`, { anchor: 'middle', dy: 5, c: 'muted', layer: 'main' });
      const dT = C.dTheta, P = L.sample(0, 1, 240, (s) => { const a = rad(pa + dT * s), r = pr + (qr - pr) * s; return [r * Math.cos(a), r * Math.sin(a)]; });
      f.line(P, { c: 'c1', w: 3 });
      const mi = 150; f.arrow(P[mi - 6], P[mi], { c: 'c1', w: 3 });
      const Pp = [pr * Math.cos(rad(pa)), pr * Math.sin(rad(pa))], Qp = [qr * Math.cos(rad(qa)), qr * Math.sin(rad(qa))];
      const snap = (X, Y) => {
        let r = clamp(Math.hypot(X, Y), R_IN, R_OUT), a = (Math.atan2(Y, X) * 180) / PI;
        if (mode === 0) { if (r < R_IN + 0.14) r = R_IN; else if (r > R_OUT - 0.14) r = R_OUT; }
        else for (const d of APTS) { const b = rad(d); if (Math.hypot(X - R_MID * Math.cos(b), Y - R_MID * Math.sin(b)) < 0.25) { r = R_MID; a = d; } }
        return [Math.round(((a % 360) + 360) % 360), Math.round(r * 100) / 100];
      };
      f.handle(Pp[0], Pp[1], { c: 'hl', label: T('the start p of the chain', '鎖の始点 p'), onDrag: (X, Y) => { const [a, r] = snap(X, Y); ctx.set('pa', a, true); ctx.set('pr', r); } });
      f.handle(Qp[0], Qp[1], { c: 'hl', label: T('the end q of the chain', '鎖の終点 q'), onDrag: (X, Y) => { const [a, r] = snap(X, Y); ctx.set('qa', a, true); ctx.set('qr', r); } });
      f.text(Pp[0], Pp[1], tx`\(p\)`, { anchor: 'middle', dy: 22, c: 'hl', layer: 'main' });
      f.text(Qp[0], Qp[1], tx`\(q\)`, { anchor: 'middle', dy: -12, c: 'hl', layer: 'main' });
      f.text(P[mi][0], P[mi][1], tx`\(c\)`, { anchor: 'start', dx: 8, dy: -6, c: 'c1', layer: 'main' });

      // the long exact sequence as a diagram
      const els = {};
      if (C.rel) {
        els[4] = mode === 0 ? (C.cls[0] === 0 ? '0' : C.cls[0] === 1 ? 'g' : C.cls[0] === -1 ? '-g' : `${C.cls[0]}g`) : tx`(${C.cls.join(',')})`;
        els[5] = vecTeX(C.bdA);
        els[6] = '0';
        if (C.lift !== null) els[3] = String(C.lift);
      }
      const fd = L.fig(g2, { x: [0, 4.2], y: [0, 2.4], aspect: 0.62, axes: false, grid: false, maxH: 380 });
      const boxAt = (k) => (k < 4 ? [0.15 + k * 1.02, 1.3] : [0.15 + (k - 4) * 1.02, 0.15]);
      const drawLES = (stage) => {
        fd.clear('over');
        const lit = [4, 5, 6, C.lift !== null ? 3 : -1].slice(0, stage + 1);
        for (let k = 0; k < 8; k++) {
          const [x, y] = boxAt(k), on = C.rel && lit.includes(k);
          fd.rect(x, y, 0.84, 0.92, { c: on ? 'hl' : 'muted', w: on ? 2.4 : 1, fill: on ? 'hl' : 'plate', fo: on ? 0.16 : 0.5, layer: 'over' });
          fd.text(x + 0.42, y + 0.68, tx`\(${G.names[k]}\)`, { anchor: 'middle', dy: 5, small: true, layer: 'over' });
          fd.text(x + 0.42, y + 0.4, tx`\(${ZZ(G.ranks[k])}\)`, { anchor: 'middle', dy: 5, c: 'muted', layer: 'over' });
          if (on && els[k] !== undefined) fd.text(x + 0.42, y + 0.14, tx`\(${els[k]}\)`, { anchor: 'middle', dy: 5, small: true, c: k === 3 ? 'c3' : 'ink', layer: 'over' });
        }
        for (let k = 0; k < 7; k++) {
          if (k === 3) continue;
          const [x, y] = boxAt(k), conn = k === 1 || k === 4;
          fd.arrow([x + 0.86, y + 0.46], [x + 1.0, y + 0.46], { c: conn ? 'c2' : 'muted', w: conn ? 2.2 : 1.4, layer: 'over' });
          if (conn) fd.text(x + 0.93, y + 0.46, tx`\(\partial\)`, { anchor: 'middle', dy: -8, small: true, c: 'c2', layer: 'over' });
        }
        fd.arrow([3.36, 1.28], [1.0, 1.09], { c: 'muted', w: 1.4, layer: 'over' });
        fd.text(3.42, 1.19, tx`\(j_*\)`, { anchor: 'start', dy: 5, small: true, c: 'muted', layer: 'over' });
        fd.text(4.12, 0.61, tx`\(\to0\)`, { anchor: 'middle', dy: 5, small: true, c: 'muted', layer: 'over' });
      };
      drawLES(3);
      st.anim = L.animator(ah, (dt, t, lab) => {
        const s = Math.min(3, Math.floor(t / 1.1)); drawLES(s);
        lab.textContent = [T('the class [c]', '類 [c]'), T('apply the connecting map', '連結写像を施す'), T('then i*: the image is 0', '次に i*：像は 0'), T('exactness: lift to H1(X)', '完全性：H1(X) へ持ち上げる')][s];
        return t < 4.4;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Chase the diagram', '図式を追跡する') });

      L.legend(leg, [{ c: 'c1', label: T(tx`the chain \(c\)`, tx`鎖 \(c\)`) }, { c: 'c2', label: T(tx`the subcomplex \(A\), and the connecting maps \(\partial\)`, tx`部分複体 \(A\) と連結写像 \(\partial\)`) }, { c: 'hl', kind: 'dot', label: T('the chased element', '追跡している元') }]);
      const sumBd = C.rel ? C.bdA.reduce((a, b) => a + b, 0) : null;
      ctx.readout([
        { k: T(tx`\(\partial c=q-p\) in \(C_0(A)\)?`, tx`\(\partial c=q-p\) は \(C_0(A)\) に入るか`), v: C.rel ? T('yes: a relative cycle', 'はい：相対サイクル') : T('no: not a relative cycle', 'いいえ：相対サイクルではない'), tone: C.rel ? 'good' : 'warn' },
        { k: T(tx`turning of \(c\) about the hole`, tx`\(c\) が穴のまわりを回る角`), v: tx`\(${Math.round(dT)}^\circ\)` },
        { k: T(tx`class \([c]\in H_1(X,A)\)`, tx`類 \([c]\in H_1(X,A)\)`), v: C.rel ? tx`\(${els[4]}\)` : '–', tone: 'key' },
        { k: tx`\(\partial[c]\in H_0(A)\)`, v: C.rel ? tx`\(${els[5]}\)` : '–' },
        { k: tx`\(i_*\partial[c]\in H_0(X)\)`, v: C.rel ? tx`\(${sumBd}\)` : '–', tone: C.rel ? 'good' : undefined },
        { k: T(tx`preimage in \(H_1(X)\) (winding number)`, tx`\(H_1(X)\) での逆像（回転数）`), v: C.rel ? (C.lift !== null ? tx`\(${C.lift}\)` : T(tx`none: \(\partial[c]\ne0\)`, tx`なし：\(\partial[c]\ne0\)`)) : '–' },
      ], mode === 0
        ? T(tx`Here \(H_1(X,A)\cong\mathbb Z\), generated by a radial arc \(g\) from the inner to the outer circle, and \(\partial\) is injective: \([c]\) is read off from where its ends lie, and how often \(c\) winds is absorbed by \(A\). The ranks \(0,1,2,1,1,2,1,0\) alternate to zero, as they must in any exact sequence of free groups.`, tx`ここでは \(H_1(X,A)\cong\mathbb Z\) で、内側の円から外側の円への動径の弧 \(g\) が生成し、\(\partial\) は単射です。\([c]\) は両端の位置で決まり、\(c\) が何回まわるかは \(A\) に吸収されます。階数 \(0,1,2,1,1,2,1,0\) の交代和は、自由群の完全系列では必ずそうなるように 0 です。`)
        : T(tx`Here \(H_1(X,A)\cong\mathbb Z^3\) with basis \(\ell,\gamma_{12},\gamma_{13}\): the loop round the hole and two reference arcs from \(a_1\). A closed loop (\(p=q\)) has \(\partial[c]=0\), and exactness makes it the image of its winding number in \(H_1(X)\).`, tx`ここでは \(H_1(X,A)\cong\mathbb Z^3\) で、基底は \(\ell,\gamma_{12},\gamma_{13}\)、つまり穴を一周するループと \(a_1\) から出る 2 本の基準の弧です。閉じたループ（\(p=q\)）は \(\partial[c]=0\) で、完全性によりその回転数の \(H_1(X)\) での像になります。`));
    },
  };

  /* ================= 3. Mayer-Vietoris: cut a surface in two (3D) ================= */
  const MVN = [['the sphere', '球面'], ['the torus', 'トーラス'], ['the double torus (genus 2)', '種数 2 の曲面']];
  D['hm-mayer-vietoris'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, k = clamp(Math.round(v.surf), 0, 2), c = clamp(v.c, CUT[k][0], CUT[k][1]);
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const R = mayerVietoris(k, c), rk = R.ranks, b = (P) => P.b;
      st.cur = { k, c, R };
      L.setText(st.cap1, T(tx`${MVN[k][0][0].toUpperCase() + MVN[k][0].slice(1)}, cut by the plane \(x=${c.toFixed(2)}\) into \(U\) (blue, \(x<c+\delta\)) and \(V\) (orange, \(x>c-\delta\)), which overlap in the gold collar \(U\cap V\). Drag the gold handle to move the cut; drag elsewhere to turn the view.`,
        tx`${MVN[k][1]}を平面 \(x=${c.toFixed(2)}\) で \(U\)（青、\(x<c+\delta\)）と \(V\)（オレンジ、\(x>c-\delta\)）に分けます。2 つは金色の帯 \(U\cap V\) で重なります。金色のハンドルをドラッグすると切り口が動き、それ以外の場所をドラッグすると視点が回ります。`));
      L.setText(st.cap2, T(tx`The Mayer–Vietoris sequence, one row per degree, with each group and the rank of each map. The diagonal arrows are the connecting maps \(\partial_*\): a cycle of \(X\) is cut into a chain in \(U\) plus a chain in \(V\), and \(\partial_*\) sends it to their common boundary in \(U\cap V\).`,
        tx`マイヤー–ヴィートリス完全系列を次数ごとに 1 行ずつ並べ、各群と各写像の階数を示しています。斜めの矢印が連結写像 \(\partial_*\) です。\(X\) のサイクルを \(U\) の鎖と \(V\) の鎖に切り分けると、\(\partial_*\) はその共通の境界を \(U\cap V\) へ送ります。`));

      const drawMV = (host) => {
        host.replaceChildren();
        const f = L.fig(host, { x: [0, 3.45], y: [-0.25, 3.15], aspect: 1.0, axes: false, grid: false, maxH: 460 });
        const cols = [[tx`U\cap V`, b(R.W)], [tx`U\oplus V`, [0, 1, 2].map((i) => R.U.b[i] + R.V.b[i])], [tx`X`, b(R.X)]];
        const mapR = { 2: [R.W.b[2], rk.psi2], 1: [rk.phi1, rk.psi1], 0: [rk.phi0, rk.psi0] };
        const dR = { 2: rk.d2, 1: rk.d1 };
        f.text(0.47, 3.0, tx`\(U\cap V\)`, { anchor: 'middle', dy: 5, c: 'hl', small: true, layer: 'main' });
        f.text(1.65, 3.0, tx`\(U\oplus V\)`, { anchor: 'middle', dy: 5, small: true, layer: 'main' });
        f.text(2.83, 3.0, tx`\(X\)`, { anchor: 'middle', dy: 5, small: true, layer: 'main' });
        for (const deg of [2, 1, 0]) {
          const y = 0.25 + deg * 0.95;
          f.text(-0.02, y + 0.3, tx`\(H_{${deg}}\)`, { anchor: 'start', dy: 5, c: 'muted', small: true, layer: 'main' });
          cols.forEach(([, bb], i) => {
            const x = 0.2 + i * 1.18, r = bb[deg], tone = i === 0 ? 'hl' : i === 1 ? 'c1' : 'ink';
            f.rect(x, y, 0.56, 0.6, { c: tone, w: 1.4, fill: tone, fo: 0.1 });
            f.text(x + 0.28, y + 0.3, tx`\(${ZZ(r)}\)`, { anchor: 'middle', dy: 5, layer: 'main' });
          });
          const [r1, r2] = mapR[deg];
          f.arrow([0.78, y + 0.3], [1.36, y + 0.3], { c: 'muted', w: 1.4 }); f.text(1.07, y + 0.3, tx`\(${r1}\)`, { anchor: 'middle', dy: -7, small: true, c: 'muted', layer: 'main' });
          f.arrow([1.96, y + 0.3], [2.54, y + 0.3], { c: 'muted', w: 1.4 }); f.text(2.25, y + 0.3, tx`\(${r2}\)`, { anchor: 'middle', dy: -7, small: true, c: 'muted', layer: 'main' });
          if (deg > 0) { f.arrow([2.82, y - 0.02], [0.62, y - 0.33], { c: 'c2', w: dR[deg] ? 2.4 : 1.2, dash: dR[deg] ? false : '4 3' }); f.text(1.72, y - 0.17, tx`\(\partial_*:\ ${dR[deg]}\)`, { anchor: 'middle', dy: -5, small: true, c: 'c2', layer: 'main' }); }
        }
        f.text(3.3, 0.55, tx`\(\to0\)`, { anchor: 'middle', dy: 5, small: true, c: 'muted', layer: 'main' });
      };
      drawMV(st.g2);
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', kind: 'fill', label: tx`\(U\)` }, { c: 'c2', kind: 'fill', label: tx`\(V\)` }, { c: 'hl', kind: 'fill', label: T(tx`the overlap \(U\cap V\)`, tx`重なり \(U\cap V\)`) }, { c: 'ink', label: T(tx`the cut \(x=c\)`, tx`切り口 \(x=c\)`) }]);
      const chiOK = R.X.chi === R.U.chi + R.V.chi - R.W.chi;
      ctx.readout([
        { k: T(tx`Betti numbers of \(U\cap V\)`, tx`\(U\cap V\) のベッチ数`), v: tx`\((${b(R.W).join(',')})\)` },
        { k: T(tx`of \(U\), of \(V\)`, tx`\(U\)、\(V\) のベッチ数`), v: tx`\((${b(R.U).join(',')}),\ (${b(R.V).join(',')})\)` },
        { k: T(tx`of \(X\)`, tx`\(X\) のベッチ数`), v: tx`\((${b(R.X).join(',')})\)`, tone: 'key' },
        { k: tx`\(\chi(X)=\chi(U)+\chi(V)-\chi(U\cap V)\)`, v: tx`\(${R.X.chi}=${R.U.chi}+(${R.V.chi})-(${R.W.chi})\)`, tone: chiOK ? 'good' : 'warn' },
        { k: T(tx`rank of \(\partial_*:H_2(X)\to H_1(U\cap V)\), read from both ends`, tx`\(\partial_*:H_2(X)\to H_1(U\cap V)\) の階数（両端から読む）`), v: tx`\(${rk.d2},\ ${rk.d2b}\)`, tone: rk.d2 === rk.d2b ? 'good' : 'warn' },
        { k: T('triangles in the mesh', 'メッシュの三角形'), v: tx`\(${R.X.F}\)` },
      ], k === 0
        ? T(tx`Each piece is a disc and the collar is an annulus, so \(H_1(U\cap V)=\mathbb Z\) maps to \(0\). Exactness forces \(\partial_*:H_2(S^2)\to H_1(U\cap V)\) to be an isomorphism: the sphere's fundamental class is cut into two discs whose common boundary is the collar's circle.`, tx`各部分は円板、帯は円環なので、\(H_1(U\cap V)=\mathbb Z\) は \(0\) へ送られます。完全性により \(\partial_*:H_2(S^2)\to H_1(U\cap V)\) は同型になります。球面の基本類は 2 枚の円板に切り分けられ、その共通の境界が帯の円です。`)
        : k === 1
          ? T(tx`With the cut through the hole (\(|c|<0.95\)) the collar is two circles and the pieces are two cylinders; with it through one side of the tube the collar is one circle bounding a disc. Either way exactness returns \(H_1(T^2)=\mathbb Z^2\) and \(H_2(T^2)=\mathbb Z\), from different pieces.`, tx`切り口が穴を通るとき（\(|c|<0.95\)）は帯は 2 つの円で、各部分は 2 つの円柱です。チューブの片側だけを切るときは、帯は円板を囲む 1 つの円です。どちらでも完全性から \(H_1(T^2)=\mathbb Z^2\)、\(H_2(T^2)=\mathbb Z\) が得られますが、材料は異なります。`)
          : T(tx`Cut at the waist, the double torus splits into two once-punctured tori that meet in one circle. That circle is a product of commutators in each piece, so it dies in \(H_1(U)\oplus H_1(V)\) and is the image of the fundamental class: \(H_1=\mathbb Z^2\oplus\mathbb Z^2=\mathbb Z^4\), \(H_2=\mathbb Z\).`, tx`くびれで切ると、種数 2 の曲面は穴が 1 つあいた 2 つのトーラスに分かれ、1 つの円で出会います。その円は各部分で交換子の積なので \(H_1(U)\oplus H_1(V)\) で消え、基本類の像になります。よって \(H_1=\mathbb Z^2\oplus\mathbb Z^2=\mathbb Z^4\)、\(H_2=\mathbb Z\) です。`));

      const apply = () => {
        const Sc = st.S3; if (!Sc || st.flat) return;
        const cu = st.cur, THREE = Sc.THREE;
        if (st.mk !== cu.k) {
          st.mk = cu.k;
          if (st.mesh) { st.mesh.geometry.dispose(); st.mesh.removeFromParent(); }
          const Mh = mesh(cu.k), geo = new THREE.BufferGeometry();
          geo.setAttribute('position', new THREE.Float32BufferAttribute(Float32Array.from(Mh.pos), 3));
          geo.setAttribute('normal', new THREE.Float32BufferAttribute(Float32Array.from(Mh.nrm), 3));
          geo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(Mh.pos.length), 3));
          const idx = new Uint32Array(Mh.tris.length * 3); Mh.tris.forEach((t, i) => { idx[3 * i] = t[0]; idx[3 * i + 1] = t[1]; idx[3 * i + 2] = t[2]; });
          geo.setIndex(new THREE.BufferAttribute(idx, 1)); geo.computeBoundingSphere();
          st.mesh = new THREE.Mesh(geo, Sc.mat('c1', { vertexColors: true, rough: 0.42, coat: 0.4 })); st.mesh.castShadow = true; st.mesh.receiveShadow = true;
          Sc.add(st.mesh);
          const bx = MVS[cu.k].box; st.ph = [0, MVS[cu.k].top + 0.3]; st.hdl.setPlane([0, 0, 1], [0, 0, st.ph[1]]);
          st.plane.update((u, w) => [0, bx[1][0] * 0.95 + (bx[1][1] - bx[1][0]) * 0.95 * u, -MVS[cu.k].top - 0.3 + (2 * MVS[cu.k].top + 0.6) * w]);
          Sc.look(cu.k === 0 ? [3.0, -4.4, 2.7] : cu.k === 1 ? [3.6, -5.6, 3.6] : [3.4, -6.6, 4.2], [0, 0, 0], true);
        }
        const Mh = mesh(cu.k), colA = st.mesh.geometry.attributes.color, cU = Sc.colour('c1'), cV = Sc.colour('c2'), cW = Sc.colour('hl');
        for (let i = 0; i < Mh.nv; i++) { const x = Mh.pos[3 * i], q = Math.abs(x - cu.c) < DEL ? cW : x < cu.c ? cU : cV; colA.setXYZ(i, q.r, q.g, q.b); }
        colA.needsUpdate = true;
        st.plane.position.x = cu.c;
        st.cut.update(cu.R.segs);
        st.hdl.at([cu.c, st.ph[0], st.ph[1]]);
        Sc.invalidate();
      };
      const drawFallback = () => {
        st.v3.replaceChildren();
        const Mh = mesh(st.cur.k), bx = MVS[st.cur.k].box;
        const f = L.fig(st.v3, { x: bx[0], y: bx[1], equal: true, axes: false, grid: false, maxH: 420 });
        for (let i = 0; i < Mh.tris.length; i += 2) { const t = Mh.tris[i]; if (Mh.nrm[3 * t[0] + 2] < 0.3) continue; const x = Mh.cx[i]; f.dot(x, Mh.pos[3 * t[0] + 1], { c: Math.abs(x - st.cur.c) < DEL ? 'hl' : x < st.cur.c ? 'c1' : 'c2', r: 1.8, layer: 'under' }); }
        f.vline(st.cur.c, { c: 'ink', w: 2 });
        L.setText(st.cap1, T('The surface seen from above, colored by piece (no 3D view is available here).', '上から見た曲面を部分ごとに色分けしたものです（ここでは 3D 表示が使えません）。'));
      };
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.8, maxH: 520, camera: k === 0 ? [3.0, -4.4, 2.7] : k === 1 ? [3.6, -5.6, 3.6] : [3.4, -6.6, 4.2], target: [0, 0, 0], fov: 32,
        label: T('A surface cut into two overlapping pieces for the Mayer–Vietoris sequence. Drag the gold handle to move the cut; drag elsewhere to rotate.', 'マイヤー–ヴィートリス完全系列のために、重なり合う 2 つの部分に切り分けた曲面の 3D 図。金色のハンドルで切り口を動かし、それ以外のドラッグで回転します。'),
        init(Sc) {
          st.flat = false; st.S3 = Sc; st.mk = null; st.mesh = null;
          st.plane = Sc.surface(() => [0, 0, 0], { u: [0, 1], v: [0, 1], nu: 2, nv: 2, c: 'muted', opacity: 0.14, rough: 0.3 });
          st.cut = Sc.lines([], { c: 'ink', opacity: 0.95, w: 3 });
          st.hdl = Sc.handle([0, 0, 0], { c: 'hl', r: 0.09, plane: [[0, 0, 1], [0, 0, 0]], onDrag: (q) => {
            const cu = st.cur, cc = clamp(Math.round(q.x * 20) / 20, CUT[cu.k][0], CUT[cu.k][1]);
            if (Math.abs(cc - cu.c) > 1e-9) ctx.set('c', cc);
            return [cc, st.ph[0], st.ph[1]];
          } });
          st.hdl.castShadow = false;
          apply(); Sc.fitStage?.();
        },
        update() { apply(); },
        fallback() { st.flat = true; setTimeout(() => drawFallback(), 0); },
      });
      if (st.flat) drawFallback();
    },
  };
})();
