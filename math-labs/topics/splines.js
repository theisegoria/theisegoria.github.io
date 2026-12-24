'use strict';
(() => {
  const L = window.Lab, PI = Math.PI;
  /* ---------- models (pure, checked by verify.cjs) ---------- */
  const lerp = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
  const dist = (a, b) => Math.hypot(...a.map((x, i) => x - b[i]));

  /* 1. Bezier curves. The triangle of averages: row 0 holds the control points, row n the point of the curve. */
  const casteljau = (P, t) => { const rows = [P]; while (rows.at(-1).length > 1) { const r = rows.at(-1); rows.push(r.slice(1).map((q, i) => lerp(r[i], q, t))); } return rows; };
  const bezier = (P, t) => casteljau(P, t).at(-1)[0];
  const binom = (n, k) => { let c = 1; for (let i = 0; i < k; i++) c = c * (n - i) / (i + 1); return c; };
  const bernstein = (n, i, t) => binom(n, i) * Math.pow(t, i) * Math.pow(1 - t, n - i);
  const velocity = (P, t) => { const n = P.length - 1; return bezier(P.slice(1).map((q, i) => q.map((x, k) => n * (x - P[i][k]))), t); };
  const split = (P, t) => { const R = casteljau(P, t); return [R.map((r) => r[0]), R.slice().reverse().map((r) => r.at(-1))]; };
  const halve = (P, k) => { let out = [P]; for (let i = 0; i < k; i++) out = out.flatMap((Q) => split(Q, 0.5)); return out; };
  // largest distance from the curve to the control polygon after k halvings (each piece against its own polygon)
  const segDist = (p, a, b) => { const d = b.map((x, i) => x - a[i]), l = d.reduce((s, x) => s + x * x, 0), t = l ? Math.min(1, Math.max(0, d.reduce((s, x, i) => s + x * (p[i] - a[i]), 0) / l)) : 0; return dist(p, a.map((x, i) => x + t * d[i])); };
  const polyGap = (P, k) => { let m = 0; for (const Q of halve(P, k)) for (let i = 1; i < 16; i++) { const p = bezier(Q, i / 16); let d = Infinity; for (let j = 1; j < Q.length; j++) d = Math.min(d, segDist(p, Q[j - 1], Q[j])); m = Math.max(m, d); } return m; };
  const curveLen = (P, N = 400) => { let s = 0, a = P[0]; for (let i = 1; i <= N; i++) { const b = bezier(P, i / N); s += dist(a, b); a = b; } return s; };
  const PRESET = {
    2: [[-2.1, -0.9, 0.7], [0.2, 0.9, 3.4], [2.1, -0.5, 0.8]],
    3: [[-2.1, -0.9, 0.6], [-1.3, 0.9, 2.9], [1.0, -1.1, 3.0], [2.1, 0.7, 0.7]],
    4: [[-2.1, -0.7, 0.6], [-1.7, 0.9, 2.6], [0.1, -1.1, 3.1], [1.6, 0.9, 2.2], [1.9, -0.8, 0.6]],
    5: [[-2.1, -0.8, 0.6], [-1.9, 0.9, 2.2], [-1.1, 0.8, 3.2], [1.1, -1.1, 3.0], [1.9, -0.9, 1.9], [2.1, 0.8, 0.6]],
  };

  /* 2. Nine knots at 0, 1, ..., 8. The draftsman's strip is the natural cubic spline through the ducks:
     its second derivative M is a polygon with M0 = M8 = 0. */
  const NK = 9;
  function natural(y) {
    const n = y.length, M = new Array(n).fill(0), c = new Array(n).fill(0), d = new Array(n).fill(0);
    for (let i = 1; i < n - 1; i++) { const r = 6 * (y[i - 1] - 2 * y[i] + y[i + 1]), w = 4 - c[i - 1]; c[i] = 1 / w; d[i] = (r - d[i - 1]) / w; }
    for (let i = n - 2; i > 0; i--) M[i] = d[i] - c[i] * M[i + 1];
    const seg = (x) => Math.min(n - 2, Math.max(0, Math.floor(x)));
    const f = (x) => { if (x < 0) return y[0] + x * df(0); if (x > n - 1) return y[n - 1] + (x - n + 1) * df(n - 1); const i = seg(x), b = x - i, a = 1 - b; return a * y[i] + b * y[i + 1] + ((a * a * a - a) * M[i] + (b * b * b - b) * M[i + 1]) / 6; };
    const df = (x) => { x = Math.min(n - 1, Math.max(0, x)); const i = seg(x), b = x - i, a = 1 - b; return y[i + 1] - y[i] + ((1 - 3 * a * a) * M[i] + (3 * b * b - 1) * M[i + 1]) / 6; };
    const d2 = (x) => { if (x < 0 || x > n - 1) return 0; const i = seg(x), b = x - i; return (1 - b) * M[i] + b * M[i + 1]; };
    let energy = 0; for (let i = 0; i + 1 < n; i++) energy += (M[i] * M[i] + M[i] * M[i + 1] + M[i + 1] * M[i + 1]) / 3;
    return { M, f, df, d2, energy };
  }
  const cardinal = (i, n = NK) => natural(Array.from({ length: n }, (_, k) => (k === i ? 1 : 0)));
  /* The cubic B-spline on the same interval. The knots 3 and 5 slide toward 4 as pinch goes from 0 to 1. */
  const knotsOf = (pinch) => [0, 0, 0, 0, 1, 2, 3 + pinch, 4, 5 - pinch, 6, 7, 8, 8, 8, 8];
  function basis(U, i, p, x) {        // Cox and de Boor, with 0/0 read as 0, continuous from the left at the right end
    if (p === 0) return (x >= U[i] && x < U[i + 1]) || (x === U[U.length - 1] && U[i] < U[i + 1] && U[i + 1] === x) ? 1 : 0;
    const a = U[i + p] - U[i], b = U[i + p + 1] - U[i + 1];
    return (a > 1e-12 ? (x - U[i]) / a * basis(U, i, p - 1, x) : 0) + (b > 1e-12 ? (U[i + p + 1] - x) / b * basis(U, i + 1, p - 1, x) : 0);
  }
  const NB = 11;
  const greville = (U) => Array.from({ length: NB }, (_, i) => (U[i + 1] + U[i + 2] + U[i + 3]) / 3);
  // evaluate by repeated averaging of the four control values that matter (de Boor)
  function deBoor(U, c, x) {
    let k = 3; while (k < NB - 1 && x >= U[k + 1]) k++;
    const d = [0, 1, 2, 3].map((j) => c[k - 3 + j]);
    for (let r = 1; r <= 3; r++) for (let j = 3; j >= r; j--) { const lo = U[k - 3 + j], w = U[k + 1 + j - r] - lo, a = w > 1e-12 ? (x - lo) / w : 0; d[j] = (1 - a) * d[j - 1] + a * d[j]; }
    return d[3];
  }
  function bspline(c, pinch) {
    const U = knotsOf(pinch), dif = (v, V, p) => v.slice(1).map((x, i) => { const w = V[i + p + 1] - V[i + 1]; return w > 1e-12 ? p * (x - v[i]) / w : 0; });
    const c1 = dif(c, U, 3), U1 = U.slice(1, -1), c2 = dif(c1, U1, 2), U2 = U1.slice(1, -1);
    const f = (x) => deBoor(U, c, Math.min(8, Math.max(0, x))), d2 = (x) => c2.reduce((s, a, i) => s + a * basis(U2, i, 1, Math.min(8 - 1e-9, Math.max(0, x))), 0);
    const df = (x) => c1.reduce((s, a, i) => s + a * basis(U1, i, 2, Math.min(8 - 1e-9, Math.max(0, x))), 0);
    return { U, f, df, d2, xi: greville(U) };
  }
  // spans (between distinct knots) that basis function i touches
  const support = (U, i) => [U[i], U[i + 4]];
  const YD = [-0.35, 0.35, 0.75, 0.3, -0.45, -0.75, -0.3, 0.4, 0.6], YB = [-0.3, 0.1, 0.6, 1.0, 0.2, -0.7, -1.0, -0.6, 0.2, 0.6, 0.65];
  // the ducks: heavy weights whose hooks hold the strip, set by turns on its two sides
  const DUCK = { gap: 0.2, len: 1.0, hw: 0.2, h: 0.4 };
  const duckDir = (s, i) => { const side = i % 2 ? 1 : -1, d = [-0.42 * s.df(i) * side, side], n = Math.hypot(...d); return d.map((x) => x / n); };

  /* 3. Catmull-Clark subdivision. A mesh is { v: points, f: quads }. */
  function topology(f, nv) {
    const E = new Map(), edges = [], vf = Array.from({ length: nv }, () => []), ve = Array.from({ length: nv }, () => []);
    f.forEach((q, i) => q.forEach((a, k) => { vf[a].push(i); const b = q[(k + 1) % 4], key = a < b ? a * 1e6 + b : b * 1e6 + a; let e = E.get(key); if (e === undefined) { e = edges.length; E.set(key, e); edges.push([Math.min(a, b), Math.max(a, b), []]); ve[a].push(e); ve[b].push(e); } edges[e][2].push(i); }));
    const eOf = (a, b) => E.get(a < b ? a * 1e6 + b : b * 1e6 + a), F = [];
    f.forEach((q, i) => q.forEach((a, k) => F.push([a, nv + eOf(a, q[(k + 1) % 4]), nv + edges.length + i, nv + eOf(q[(k + 3) % 4], a)])));
    return { f, nv, edges, vf, ve, next: F, nextN: nv + edges.length + f.length };
  }
  function refine(T, V) {            // face points, edge points, then the moved old points
    const { f, edges, vf, ve, nv } = T, out = new Array(T.nextN), av = (P) => { const s = [0, 0, 0]; for (const p of P) { s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; } return s.map((x) => x / P.length); };
    const fo = nv + edges.length; f.forEach((q, i) => { out[fo + i] = av(q.map((a) => V[a])); });
    edges.forEach(([a, b, fs], i) => { out[nv + i] = av([V[a], V[b], out[fo + fs[0]], out[fo + fs[1]]]); });
    for (let i = 0; i < nv; i++) { const n = ve[i].length, F = av(vf[i].map((k) => out[fo + k])), R = av(ve[i].map((e) => av([V[edges[e][0]], V[edges[e][1]]]))); out[i] = [0, 1, 2].map((k) => (F[k] + 2 * R[k] + (n - 3) * V[i][k]) / n); }
    return out;
  }
  // where a vertex ends up after infinitely many rounds
  const limitPoint = (T, V, i) => { const n = T.ve[i].length, s = [0, 0, 0], a = V[i]; T.ve[i].forEach((e) => { const o = T.edges[e][0] === i ? T.edges[e][1] : T.edges[e][0]; for (let k = 0; k < 3; k++) s[k] += 4 * V[o][k]; }); T.vf[i].forEach((k) => { const q = T.f[k], o = q[(q.indexOf(i) + 2) % 4]; for (let j = 0; j < 3; j++) s[j] += V[o][j]; }); return s.map((x, k) => (n * n * a[k] + x) / (n * (n + 5))); };
  const extrude = (m, fi, off, scale = 1, steps = 1, turn) => {
    for (let s = 0; s < steps; s++) {
      const q = m.f[fi], c = [0, 1, 2].map((k) => q.reduce((t, a) => t + m.v[a][k], 0) / 4), o = m.v.length;
      q.forEach((a) => { let d = m.v[a].map((x, k) => (x - c[k]) * (Array.isArray(scale) ? scale[k] : scale)); if (turn) d = turn(d); m.v.push(d.map((x, k) => x + c[k] + off[k])); });
      m.f[fi] = [o, o + 1, o + 2, o + 3]; for (let k = 0; k < 4; k++) m.f.push([q[k], q[(k + 1) % 4], o + (k + 1) % 4, o + k]);
    }
    return m;
  };
  function cubeCage() { const a = 1.25; return { v: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [i & 1 ? a : -a, i & 2 ? a : -a, i & 4 ? a : -a]), f: [[0, 2, 3, 1], [4, 5, 7, 6], [0, 1, 5, 4], [2, 6, 7, 3], [0, 4, 6, 2], [1, 3, 7, 5]] }; }
  function ringCage() { const v = [], f = [], N = 6; for (let i = 0; i < N; i++) { const a = 2 * PI * i / N; [[1.85, -0.62], [1.85, 0.62], [0.72, 0.62], [0.72, -0.62]].forEach(([r, z]) => v.push([r * Math.cos(a), r * Math.sin(a), z])); } for (let i = 0; i < N; i++) for (let k = 0; k < 4; k++) { const j = (i + 1) % N, l = (k + 1) % 4; f.push([4 * i + k, 4 * j + k, 4 * j + l, 4 * i + l]); } return { v, f }; }
  function handCage() {               // a palm of 4 by 2 blocks; fingers, thumb and wrist are pulled out of its faces
    const m = { v: [], f: [] }, X = [-0.92, -0.46, 0, 0.46, 0.92], Y = [-0.75, 0, 0.7], id = (i, j, k) => k * 15 + j * 5 + i;
    for (const z of [-0.24, 0.24]) for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) m.v.push([X[i], Y[j] + (j === 2 ? [-0.1, 0, 0.05, 0.02, -0.12][i] : 0), z * (j === 0 ? 0.95 : 1)]);
    for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) { m.f.push([id(i, j, 1), id(i + 1, j, 1), id(i + 1, j + 1, 1), id(i, j + 1, 1)]); m.f.push([id(i, j, 0), id(i, j + 1, 0), id(i + 1, j + 1, 0), id(i + 1, j, 0)]); }
    const top = [], bot = []; for (let i = 0; i < 4; i++) { top.push(m.f.length); m.f.push([id(i, 2, 0), id(i, 2, 1), id(i + 1, 2, 1), id(i + 1, 2, 0)]); bot.push(m.f.length); m.f.push([id(i, 0, 0), id(i + 1, 0, 0), id(i + 1, 0, 1), id(i, 0, 1)]); }
    const left = [], right = []; for (let j = 0; j < 2; j++) { left.push(m.f.length); m.f.push([id(0, j, 0), id(0, j, 1), id(0, j + 1, 1), id(0, j + 1, 0)]); right.push(m.f.length); m.f.push([id(4, j, 0), id(4, j + 1, 0), id(4, j + 1, 1), id(4, j, 1)]); }
    const tips = [];
    const finger = (fi, dir, len, w) => { extrude(m, fi, [dir * 0.05, 0.16, 0], [w, 0.4, 0.84]); for (const k of [0.42, 0.34, 0.24]) extrude(m, fi, [dir * k * len, k * len * 1.12, 0.02 * k], [0.95, 1, 0.94]); tips.push(m.f[fi].slice()); };
    finger(top[0], -0.2, 1.0, 0.8); finger(top[1], -0.06, 1.16, 0.8); finger(top[2], 0.07, 1.06, 0.8); finger(top[3], 0.24, 0.82, 0.78);
    const th = left[0], c = Math.cos(0.55), s = Math.sin(0.55), turn = (d) => [c * d[0] + s * d[1], -s * d[0] + c * d[1], d[2]];
    extrude(m, th, [-0.26, 0.2, 0.08], [1, 0.72, 0.9], 1, turn); extrude(m, th, [-0.3, 0.36, 0.05], [1, 0.9, 0.92]); extrude(m, th, [-0.2, 0.34, 0], [0.9, 0.9, 0.9]); tips.push(m.f[th].slice());
    // the wrist: the four bottom faces go down together
    const ring = [0, 1, 2, 3, 4].flatMap((i) => [id(i, 0, 0), id(i, 0, 1)]); let prev = ring;
    [[-0.42, 0.84, 0.98], [-0.62, 0.8, 1.02]].forEach(([dy, sx, sz]) => { const o = m.v.length; prev.forEach((a) => { const p = m.v[a]; m.v.push([p[0] * sx, p[1] + dy, p[2] * sz]); }); const nx = prev.map((_, i) => o + i); for (let i = 0; i < 4; i++) { m.f.push([prev[2 * i], prev[2 * i + 2], nx[2 * i + 2], nx[2 * i]]); m.f.push([prev[2 * i + 1], nx[2 * i + 1], nx[2 * i + 3], prev[2 * i + 3]]); } m.f.push([prev[0], nx[0], nx[1], prev[1]]); m.f.push([prev[8], prev[9], nx[9], nx[8]]); prev = nx; });
    bot.forEach((fi, i) => { m.f[fi] = [prev[2 * i], prev[2 * i + 2], prev[2 * i + 3], prev[2 * i + 1]]; });
    m.tips = tips; return m;
  }
  const CAGES = [cubeCage(), ringCage(), handCage()];
  // what a drag on the cage moves: lists of [vertex, share]
  const ringBefore = (m, tip) => { const out = []; m.f.forEach((q) => { const a = q.filter((x) => tip.includes(x)), b = q.filter((x) => !tip.includes(x)); if (a.length === 2 && b.length === 2) out.push(...b); }); return [...new Set(out)]; };
  const GROUPS = [CAGES[0].v.map((_, i) => [[i, 1]]), [0, 1, 2, 3, 4, 5].map((i) => [[4 * i + 1, 1]]), CAGES[2].tips.map((t) => [...t.map((i) => [i, 1]), ...ringBefore(CAGES[2], t).map((i) => [i, 0.5])])];
  const TOPO = [[], [], []];
  const topo = (c, k) => { for (let j = TOPO[c].length; j <= k; j++) { const p = TOPO[c][j - 1]; TOPO[c].push(j ? topology(p.next, p.nextN) : topology(CAGES[c].f, CAGES[c].v.length)); } return TOPO[c][k]; };
  const valences = (T) => T.ve.map((e) => e.length);
  const maxGap = (c, V, k) => { let W = V; for (let j = 0; j < k; j++) W = refine(topo(c, j), W); const T = topo(c, k); let m = 0; for (let i = 0; i < W.length; i++) m = Math.max(m, dist(W[i], limitPoint(T, W, i))); return m; };

  (window.LabModels = window.LabModels || {}).splines = { casteljau, bezier, bernstein, binom, velocity, split, halve, polyGap, curveLen, segDist, PRESET, NK, natural, cardinal, knotsOf, basis, NB, greville, deBoor, bspline, support, YD, YB, DUCK, duckDir, topology, refine, limitPoint, CAGES, GROUPS, topo, valences, maxGap, dist, lerp };
})();

/* ---------- the three experiments ---------- */
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = window.LabDefs = window.LabDefs || {};
  const PI = Math.PI, TAU = 2 * PI, tx = String.raw, M = window.LabModels.splines;
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], sc = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const n = Math.hypot(...a) || 1; return sc(a, 1 / n); };

  function frame3(ctx, cap1, cap2, cap3) {
    const st = ctx.state;
    if (!st.frame || !st.frame.isConnected) {
      ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host);
      const row = L.h('div', 'lab-row is-wide', st.frame); st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
      st.cap1 = L.h('p', 'lab-cap', st.c1, cap1); st.v3 = L.h('div', '', st.c1); st.bar = L.h('div', '', st.c1);
      st.cap2 = L.h('p', 'lab-cap', st.c2, cap2); st.g2 = L.h('div', '', st.c2);
      st.cap3 = L.h('p', 'lab-cap', st.c2, cap3); st.g3 = L.h('div', '', st.c2); st.leg = L.h('div', '', st.frame);
    } else { L.setText(st.cap1, cap1); L.setText(st.cap2, cap2); L.setText(st.cap3, cap3); }
    return st;
  }
  // many straight round rods in one draw call; update(list of [a, b, radius?])
  function rods(S, mat, max, r) {
    const TH = S.THREE, im = new TH.InstancedMesh(new TH.CylinderGeometry(1, 1, 1, 14), mat, max), up = new TH.Vector3(0, 1, 0), q = new TH.Quaternion(), m = new TH.Matrix4(), s = new TH.Vector3(), d = new TH.Vector3();
    im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; im.count = 0; S.add(im);
    im.update = (list) => { let k = 0; for (const [a, b, rr] of list) { if (k >= max) break; d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const l = d.length(); if (l < 1e-6) continue; q.setFromUnitVectors(up, d.multiplyScalar(1 / l)); m.compose(new TH.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), q, s.set(rr ?? r, l, rr ?? r)); im.setMatrixAt(k++, m); } im.count = k; im.instanceMatrix.needsUpdate = true; S.invalidate(); };
    return im;
  }
  // a tube of n stations whose vertices are rewritten in place
  function tube(S, mat, n, r, k = 16) {
    const TH = S.THREE, g = new TH.BufferGeometry(), idx = [], P = new Float32Array((n + 1) * k * 3), N = new Float32Array(P.length);
    for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = i * k + j, b = i * k + (j + 1) % k; idx.push(a, b, b + k, a, b + k, a + k); }
    for (let i = 0; i <= n; i++) for (let j = 0; j < k; j++) P[(i * k + j) * 3 + j % 3] = 0.001 * i;
    g.setAttribute('position', new TH.BufferAttribute(P, 3)); g.setAttribute('normal', new TH.BufferAttribute(N, 3)); g.setIndex(idx);
    const m = new TH.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; S.add(m);
    m.update = (pts, r2 = r) => {
      let nn = null; for (let i = 0; i <= n; i++) { const t = unit(sub(pts[Math.min(n, i + 1)], pts[Math.max(0, i - 1)])); if (!nn) nn = unit(cross(Math.abs(t[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], t)); nn = unit(sub(nn, sc(t, dot(nn, t)))); const b = cross(t, nn); for (let j = 0; j < k; j++) { const c = Math.cos(TAU * j / k), s = Math.sin(TAU * j / k), o = (i * k + j) * 3; for (let q = 0; q < 3; q++) { const v = c * nn[q] + s * b[q]; N[o + q] = v; P[o + q] = pts[i][q] + r2 * v; } } }
      g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; g.computeBoundingSphere(); S.invalidate();
    };
    return m;
  }
  const woodTex = (S, base, amp) => S.canvasTexture(512, 512, (a, b) => { const n = S.noise.fbm3(a * 1.6, b * 7, 3.1, 4), r = 0.5 + 0.5 * Math.sin((b * 6 + 2.4 * n) * TAU), f = S.noise.noise3(a * 9, b * 150, 7), t = 0.7 * r + 0.3 * f; return base.map((x, i) => x - amp[i] * t); });

  /* ---------- 1. repeated averaging ---------- */
  const LV = ['c1', 'c3', 'c4', 'muted'], KMAX = 5;
  const ptsOf = (st, n) => { st.P ||= {}; return (st.P[n] ||= M.PRESET[n].map((p) => p.slice())); };
  function castSide(ctx, st, v) {
    const n = v.n, P = ptsOf(st, n), t = v.t, key = JSON.stringify(P);
    if (st.gk !== key) { st.gk = key; st.gaps = L.seq(KMAX + 1, (k) => M.polyGap(P, k)); st.len = M.curveLen(P); }
    st.g2.replaceChildren(); st.g3.replaceChildren();
    const f = L.fig(st.g2, { x: [0, 1], y: [0, 1.08], aspect: 0.6, maxH: 270, xlabel: tx`\(t\)` });
    for (let i = 0; i <= n; i++) { f.line(L.sample(0, 1, 90, (x) => M.bernstein(n, i, x)), { c: 'c1', w: 1.8, op: 0.75 }); const pk = i / n, y = M.bernstein(n, i, pk); f.text(L.clamp(pk, 0.045, 0.955), y, String(i), { small: true, c: 'c1', dy: i === 0 || i === n ? 16 : -7 }); }
    f.vline(t, { c: 'c2', w: 1.6, dash: '4 3' });
    for (let i = 0; i <= n; i++) f.dot(t, M.bernstein(n, i, t), { c: 'hl', r: 5 });
    f.hover((x) => (x < 0 || x > 1 ? null : { x, text: `t = ${fmt(x, 2)}: ${P.map((_, i) => fmt(M.bernstein(n, i, x), 2)).join(', ')}` }));
    const lg = (y) => Math.log10(Math.max(y, 1e-6)), lo = Math.floor(lg(st.gaps[KMAX])), hi = Math.ceil(lg(st.gaps[0]) + 0.05);
    const g = L.fig(st.g3, { x: [-0.3, KMAX + 0.3], y: [lo, hi], aspect: 0.5, maxH: 230, xlabel: T(tx`halvings \(k\)`, tx`半分に切った回数 \(k\)`), ticksX: L.seq(KMAX + 1, (k) => [k, String(k)]), ticksY: L.seq(hi - lo + 1, (i) => [lo + i, lo + i >= 0 ? String(10 ** (lo + i)) : `10⁻${'⁰¹²³⁴⁵⁶'[-lo - i]}`]) });
    g.line(L.seq(KMAX + 1, (k) => [k, lg(st.gaps[KMAX] * 4 ** (KMAX - k))]).filter((q) => q[1] <= hi), { c: 'muted', w: 1.4, dash: '5 4' });
    g.line(st.gaps.map((y, k) => [k, lg(y)]), { c: 'c3', w: 2.4 }); st.gaps.forEach((y, k) => g.dot(k, lg(y), { c: k === v.k && v.view === 1 ? 'hl' : 'c3', r: k === v.k && v.view === 1 ? 7 : 4.5 }));
    st.leg.replaceChildren();
    L.legend(st.leg, v.view === 0 ? [{ c: 'ink', label: T('control polygon', '制御多角形') }, ...L.seq(n - 1, (i) => ({ c: LV[i], label: i === n - 2 ? T('last averages: the tangent', '最後の平均：接線') : T(`averages, round ${i + 1}`, `${i + 1}回目の平均`) })), { c: 'c2', label: T(tx`curve \(C(t)\)`, tx`曲線 \(C(t)\)`) }] : [{ c: 'c1', label: T('polygons of alternate pieces', '一つおきの切れ端の多角形') }, { c: 'c3', label: T('the pieces between them', 'その間の切れ端') }, { c: 'c2', label: T('the curve', '曲線') }, { c: 'muted', dash: true, label: T('four times smaller each time', '毎回4分の1') }]);
    const C = M.bezier(P, t), sp = Math.hypot(...M.velocity(P, t));
    ctx.readout(v.view === 0 ? [{ k: tx`\(C(t)\)`, v: `(${C.map((x) => fmt(x, 2)).join(', ')})`, tone: 'key' }, { k: T('shares of the control points', '各制御点の割合'), v: P.map((_, i) => fmt(M.bernstein(n, i, t), 2)).join(' + ') + ' = 1' }, { k: T('speed', '速さ'), v: fmt(sp, 2) }, { k: T('length', '長さ'), v: fmt(st.len, 2) }]
      : [{ k: T('pieces', '切れ端の数'), v: String(2 ** v.k) }, { k: T('largest gap to the curve', '曲線からの最大のずれ'), v: fmt(st.gaps[v.k], 4), tone: 'key' }, ...(v.k ? [{ k: T('times smaller than before', '前回との比'), v: fmt(st.gaps[v.k - 1] / st.gaps[v.k], 2) }] : [])],
      v.view === 0 ? T('Every point is a weighted average of the control points, with positive weights that add to one. The balls swell with their share.', '曲線上のどの点も、制御点の重み付き平均です。重みは正で、足すと1になります。球の大きさは割合を表しています。') : T('Each half is a curve of the same kind with its own control polygon, and the polygons close in on the curve.', '半分に切ったそれぞれも同じ種類の曲線で、自分の制御多角形をもちます。多角形は曲線に迫っていきます。'));
  }
  const castRows = (P, v) => (v.view === 0 ? M.casteljau(P, v.t) : null);
  function castFlat(st, v) {
    const P = ptsOf(st, v.n), Q = (p) => [0.82 * p[0] - 0.57 * p[1], 0.94 * p[2] + 0.2 * p[0] + 0.28 * p[1]]; st.v3.replaceChildren();
    const f = L.fig(st.v3, { x: [-2.9, 2.9], y: [-0.6, 3.6], equal: true, axes: false, maxH: 420 });
    if (v.view === 0) castRows(P, v).forEach((r, i) => { if (r.length > 1) f.line(r.map(Q), { c: i ? LV[i - 1] : 'ink', w: i ? 2 : 1.6 }); if (i) r.forEach((p) => f.dot(...Q(p), { c: i === v.n ? 'c2' : LV[i - 1], r: i === v.n ? 7 : 4 })); });
    else M.halve(P, v.k).forEach((H, i) => f.line(H.map(Q), { c: i % 2 ? 'c3' : 'c1', w: 2 }));
    f.line(L.seq(121, (i) => Q(M.bezier(P, i / 120))), { c: 'c2', w: 3 }); P.forEach((p, i) => { f.dot(...Q(p), { c: 'hl', r: 6 }); f.text(...Q(p), `P${'₀₁₂₃₄₅'[i]}`, { small: true, dy: -11 }); });
  }
  D['sp-casteljau'] = {
    three: true,
    render(ctx, v) {
      const st = frame3(ctx, v.view === 0 ? T('Brass balls on posts are the control points: drag any of them. Drag the orange bead along the curve, or press Play. The balls swell with their share in the average.', '柱の上の真鍮の球が制御点で、どれもドラッグできます。橙の玉は曲線に沿ってドラッグでき、再生でも動きます。球は平均に占める割合に応じて大きくなります。') : T('The curve cut in half again and again, each piece with its own control polygon.', '曲線を何度も半分に切り、それぞれの切れ端に自分の制御多角形を描いたもの。'), T(tx`The share of each control point as \(t\) runs from 0 to 1`, tx`\(t\) が0から1まで動くときの各制御点の割合`), T('Largest distance from the curve to its polygons (log scale)', '曲線と多角形の最大の距離（対数目盛）'));
      st.anim?.stop(); st.bar.replaceChildren(); st.v = v; let dir = 1;
      st.anim = L.animator(st.bar, (dt) => {
        if (dt <= 0) return true; let t = st.v.t + dir * dt * 0.22; if (t >= 1) { t = 1; dir = -1; } if (t <= 0) { t = 0; dir = 1; }
        st.v = { ...st.v, t }; ctx.set('t', t, true); if (st.flat) castFlat(st, st.v); else st.pose?.(st.v); castSide(ctx, st, st.v); return true;
      }, { autoplay: false });
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.86, maxH: 540, camera: [3.6, -7.3, 3.9], target: [0, 0, 1.62], fov: 34,
        init(S) {
          st.flat = false; S.backdrop();
          const steel = S.mat('#bfc5cb', { metal: 0.95, rough: 0.26 }), walnut = woodTex(S, [122, 82, 54], [44, 32, 22]);
          const top = S.box([5.4, 3.1, 0.14], [0, 0, -0.07], { c: '#ffffff', map: walnut, rough: 0.5, coat: 0.35 }); top.receiveShadow = true;
          st.posts = rods(S, steel, 8, 0.02); st.feet = rods(S, steel, 8, 0.075);
          st.r0 = rods(S, S.mat('ink', { rough: 0.4 }), 6, 0.017); st.rl = LV.map((c) => rods(S, S.mat(c, { rough: 0.35, coat: 0.5 }), 200, 0.021)); st.bl = LV.map((c) => S.points([], { c, r: 0.052, max: 200, coat: 0.6 }));
          st.curve = tube(S, S.mat('c2', { rough: 0.3, coat: 0.7 }), 200, 0.036);
          st.balls = L.seq(6, (i) => S.handle([0, 0, 0], { r: 1, facing: true, c: '#d9a53a', onDrag: (q) => { const p = [L.clamp(q.x, -2.4, 2.4), L.clamp(q.y, -1.35, 1.35), L.clamp(q.z, 0.25, 3.5)]; ptsOf(st, st.v.n)[i] = p; st.pose(st.v); castSide(ctx, st, st.v); return p; } }));
          st.names = L.seq(6, (i) => S.label(tx`\(P_${i}\)`, [0, 0, 0], { align: 'middle', dy: -12 }));
          st.bead = S.handle([0, 0, 0], { r: 0.095, facing: true, c: 'c2', onDrag: (q) => { const P = ptsOf(st, st.v.n), z = [q.x, q.y, q.z]; let b = 0, d = Infinity; for (let i = 0; i <= 200; i++) { const e = M.dist(M.bezier(P, i / 200), z); if (e < d) { d = e; b = i / 200; } } const t = Math.round(b * 100) / 100; ctx.set('t', t); return M.bezier(P, t); } });
          st.pose = (w) => {
            const P = ptsOf(st, w.n), av = w.view === 0; st.posts.update(P.map((p) => [[p[0], p[1], 0], [p[0], p[1], p[2]]])); st.feet.update(P.map((p) => [[p[0], p[1], 0], [p[0], p[1], 0.05]]));
            st.curve.update(L.seq(201, (i) => M.bezier(P, i / 200)), av ? 0.036 : 0.02);
            st.r0.update(P.slice(1).map((p, i) => [P[i], p])); const R = av ? M.casteljau(P, w.t) : null, H = av ? null : M.halve(P, w.k);
            LV.forEach((_, i) => { if (av) { const r = i + 1 < w.n ? R[i + 1] : []; st.rl[i].update(r.slice(1).map((p, j) => [r[j], p])); st.bl[i].update(r); } else { const mine = i < 2 && w.k ? H.filter((_, j) => j % 2 === i) : [], rr = Math.max(0.013, 0.031 - 0.004 * w.k); st.rl[i].update(mine.flatMap((Q) => Q.slice(1).map((p, j) => [Q[j], p, rr]))); st.bl[i].update(mine.flat(), null, mine.flat().map(() => 2 * rr)); } });
            st.balls.forEach((b, i) => { b.enable(i <= w.n); st.names[i].show(i <= w.n); if (i <= w.n) { b.at(P[i]); b.scale.setScalar(av ? 0.075 + 0.085 * Math.cbrt(M.bernstein(w.n, i, w.t)) : 0.1); st.names[i].set(P[i]); } });
            st.bead.enable(av); st.bead.at(M.bezier(P, w.t)); S.invalidate();
          };
        },
        update(S, vv) { st.v = vv; st.pose(vv); castSide(ctx, st, vv); },
        fallback(c, vv) { st.flat = true; st.v = vv; L.setText(st.cap1, T('A space curve seen from one side, with its control polygon and the averages between them.', '空間曲線を横から見た図。制御多角形と、その間の平均を描いています。')); castFlat(st, vv); castSide(c, st, vv); },
      });
      if (!st.__v3 && !st.flat) castSide(ctx, st, v);
    },
  };

  /* ---------- 2. the draftsman's strip and the B-spline ---------- */
  const BC = [4, 0], SW = 0.045, SH0 = 0.05, SH1 = 0.17;
  // heights of the ducks or of the control points: the chosen one takes the slider's value
  function lofted(st, v) {
    st.yd ||= M.YD.slice(); st.yb ||= M.YB.slice(); const duck = v.mode === 0, y = duck ? st.yd : st.yb, i = Math.min(v.sel - 1, y.length - 1), base = (duck ? M.YD : M.YB)[i];
    if (st.lastSel !== `${v.mode}|${i}`) { st.lastSel = `${v.mode}|${i}`; }
    y[i] = L.clamp(base + v.lift, -1.35, 1.35);
    const s = duck ? M.natural(y) : M.bspline(y, v.pinch), c = duck ? M.cardinal(i) : { f: (x) => (x < 0 || x > 8 ? 0 : M.basis(s.U, i, 3, x)) };
    return { duck, y, i, s, c, knots: duck ? L.seq(9, (k) => k) : [0, 1, 2, 3 + v.pinch, 4, 5 - v.pinch, 6, 7, 8] };
  }
  function bsSide(ctx, st, v) {
    const G = lofted(st, v), { duck, i, s, c, knots } = G; st.g2.replaceChildren(); st.g3.replaceChildren();
    const lo = duck ? -0.32 : -0.06, f = L.fig(st.g2, { x: [-0.15, 8.15], y: [lo, 1.1], aspect: 0.56, maxH: 260, xlabel: tx`\(x\)`, ticksX: L.seq(9, (k) => [k, String(k)]) });
    const xs = L.seq(401, (k) => k / 50), others = duck ? L.seq(9, (k) => M.cardinal(k)) : L.seq(M.NB, (k) => ({ f: (x) => M.basis(s.U, k, 3, x) }));
    others.forEach((o, k) => { if (k !== i) f.line(xs.map((x) => [x, o.f(x)]), { c: 'muted', w: 1.1, op: duck ? 0.35 : 0.65 }); });
    f.poly([[0, 0], ...xs.map((x) => [x, c.f(x)]), [8, 0]], { c: 'c2', fill: 'c2', fo: 0.16, w: 0, layer: 'under' }); f.line(xs.map((x) => [x, c.f(x)]), { c: 'c2', w: 3 });
    knots.forEach((k) => f.dot(k, 0, { c: 'ink', r: 3.6 }));
    if (!duck) f.handle(knots[3], 0, { c: 'hl', r: 7, axis: 'x', bounds: [3, 4, 0, 0], label: T('knot', '節点'), onDrag: (x) => ctx.set('pinch', x - 3) });
    const d2 = xs.map((x) => s.d2(x)), hi = Math.max(1, ...d2.map(Math.abs)) * 1.12, g = L.fig(st.g3, { x: [-0.15, 8.15], y: [-hi, hi], aspect: 0.42, maxH: 210, xlabel: tx`\(x\)`, ticksX: L.seq(9, (k) => [k, String(k)]) });
    g.hline(0, { c: 'muted', w: 1 }); let run = []; const U = [...new Set(knots.map((k) => Math.round(k * 1e6) / 1e6))];
    for (let k = 0; k + 1 < U.length; k++) { const a = U[k] + 1e-7, b = U[k + 1] - 1e-7, p = [[U[k], s.d2(a)], [U[k + 1], s.d2(b)]]; if (run.length && Math.abs(run.at(-1)[1] - p[0][1]) > 0.02) { g.line(run, { c: 'c3', w: 2.6 }); run = []; } run.push(...p); } g.line(run, { c: 'c3', w: 2.6 });
    U.forEach((k) => g.dot(k, s.d2(Math.min(8 - 1e-7, k + 1e-7)), { c: 'ink', r: 3.2 }));
    st.leg.replaceChildren();
    L.legend(st.leg, [{ c: 'c2', label: duck ? T('reach of the chosen duck', '選んだおもりの影響') : T('reach of the chosen control point', '選んだ制御点の影響') }, { c: 'muted', label: duck ? T('the other ducks', 'ほかのおもり') : T('the other basis functions', 'ほかの基底関数') }, { c: 'ink', kind: 'dot', label: T('knots', '節点') }, { c: 'c3', label: T(tx`second derivative \(s''\)`, tx`2階導関数 \(s''\)`) }]);
    let e = duck ? s.energy : 0; if (!duck) for (let k = 0; k < 1600; k++) e += s.d2(8 * (k + 0.5) / 1600) ** 2 / 200;
    const [a, b] = duck ? [0, 8] : M.support(s.U, i), spans = U.slice(1).filter((k, j) => U[j] >= a - 1e-9 && k <= b + 1e-9).length, r = duck && i < 6 && i > 0 ? c.df(i + 2) / c.df(i + 1) : duck ? c.df(i - 2 < 0 ? i + 2 : i - 2) / c.df(i - 1 < 0 ? i + 1 : i - 1) : null;
    ctx.readout([{ k: T('spans that move', '動く区間'), v: `${spans} / ${U.length - 1}`, tone: 'key' }, ...(duck ? [{ k: T('fades per duck by', 'おもり一つごとの減り方'), v: fmt(r, 3) }] : [{ k: T('interval that moves', '動く範囲'), v: `${fmt(a, 2)} – ${fmt(b, 2)}` }]), { k: tx`\(\int s''^2\,dx\)`, v: fmt(e, 2) }, { k: T('chosen height', '選んだ高さ'), v: fmt(G.y[i], 2) }],
      duck ? T('Pulling one duck moves the whole strip, but the effect changes sign and shrinks to about a quarter at each duck it passes.', 'おもりを一つ引くと帯全体が動きます。ただし影響は、おもりを一つ越えるごとに符号を変えて約4分の1に減ります。') : v.pinch > 0.985 ? T('Three knots have met: the curve goes through the control point there and turns a corner.', '三つの節点が重なりました。曲線はそこで制御点を通り、角ができます。') : T('A control point reaches four spans and not a hair further. The curve does not pass through it.', '制御点の影響が届くのは四つの区間だけで、その外はまったく動きません。曲線は制御点を通りません。'));
  }
  function bsFlat(st, v) {
    const G = lofted(st, v); st.v3.replaceChildren(); const f = L.fig(st.v3, { x: [-0.8, 8.8], y: [-1.9, 1.9], equal: true, axes: false, maxH: 340 });
    f.line(L.seq(401, (k) => { const x = k / 50; return [x, G.s.f(x)]; }), { c: 'ink', w: 3 });
    if (!G.duck) { const xi = G.s.xi; f.line(G.y.map((y, k) => [xi[k], y]), { c: 'muted', w: 1.4, dash: '4 3' }); G.y.forEach((y, k) => f.dot(xi[k], y, { c: k === G.i ? 'c2' : 'hl', r: 6 })); } else G.y.forEach((y, k) => f.dot(k, y, { c: k === G.i ? 'c2' : 'hl', r: 6 }));
  }
  D['sp-bspline'] = {
    three: true,
    render(ctx, v) {
      const st = frame3(ctx, v.mode === 0 ? T("A draftsman's strip held by lead weights, called ducks, whose hooks grip it. Drag a gold knob. The strip is colored where it moves, more strongly where it moves more.", '製図で使うしなやかな帯を、鉤のついた鉛のおもりで押さえたもの。金色のつまみをドラッグしてください。帯は動いたところほど濃い橙色になります。') : T('The same strip steered by control points on pins. A thread joins them; the strip follows it without touching. White marks on the strip are the knots. Drag any pin head.', '同じ帯を、ピンの上の制御点で操るもの。糸が制御点を結び、帯は糸に触れずについていきます。帯の白い印が節点です。ピンの頭をドラッグしてください。'), v.mode === 0 ? T('How far the strip moves when one duck is lifted by 1', 'おもりを一つだけ1動かしたときの帯の動き') : T('The basis functions: how far the curve moves when one control point is lifted by 1. Drag the gold knot.', '基底関数：制御点を一つだけ1動かしたときの曲線の動き。金色の節点をドラッグできます。'), T('The second derivative is made of straight pieces that join at the knots', '2階導関数は、節点でつながるまっすぐな線分からできています'));
      st.anim?.stop?.(); st.v = v;
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.64, maxH: 460, camera: ctx.host.clientWidth < 520 ? [4.15, -8.5, 11.8] : [4.15, -6.7, 9.3], target: [4, -0.12, 0], fov: 32.5,
        init(S) {
          st.flat = false; S.backdrop();
          const TH = S.THREE, birch = woodTex(S, [226, 196, 150], [30, 32, 34]);
          S.box([10.6, 5.8, 0.22], [4, 0, -0.135], { c: '#ffffff', map: birch, rough: 0.55, coat: 0.25 }).receiveShadow = true;
          const sheet = S.box([10.1, 5.2, 0.016], [4, 0, -0.016], { c: '#f6f4ec', rough: 0.9, coat: 0 }); sheet.receiveShadow = true; sheet.castShadow = false;
          const gr = [], gm = []; for (let i = -1; i <= 9; i++) gm.push([[i, -2.5, 0.001], [i, 2.5, 0.001]]); for (let j = -2; j <= 2; j++) gm.push([[-1, j, 0.001], [9, j, 0.001]]); for (let i = -4; i < 36; i++) if (i % 4) gr.push([[i / 4, -2.5, 0.001], [i / 4, 2.5, 0.001]]); for (let j = -10; j <= 10; j++) if (j % 4) gr.push([[-1, j / 4, 0.001], [9, j / 4, 0.001]]);
          S.lines(gr, { c: '#dbe6ea', opacity: 1, w: 0.9 }); S.lines(gm, { c: '#a9cbdb', opacity: 1, w: 1.3 });
          // the strip: a thin batten standing on edge, colored where the chosen point moves it
          const N = 480, FA = 4, pos = new Float32Array((N + 1) * FA * 2 * 3), nor = new Float32Array(pos.length), col = new Float32Array(pos.length), idx = []; for (let i = 0; i < N; i++) for (let q = 0; q < FA; q++) { const a = (i * FA + q) * 2, b = ((i + 1) * FA + q) * 2; idx.push(a, b, b + 1, a, b + 1, a + 1); }
          for (let i = 0; i < pos.length; i++) pos[i] = (i % 7) * 0.01;
          const geo = new TH.BufferGeometry(); geo.setAttribute('position', new TH.BufferAttribute(pos, 3)); geo.setAttribute('normal', new TH.BufferAttribute(nor, 3)); geo.setAttribute('color', new TH.BufferAttribute(col, 3)); geo.setIndex(idx);
          const strip = new TH.Mesh(geo, S.mat('#ffffff', { vertexColors: true, rough: 0.42, coat: 0.4 })); strip.castShadow = true; strip.receiveShadow = true; strip.frustumCulled = false; S.add(strip);
          const dark = new TH.Color('#2a2c30'), hot = S.colour('c2'), tmp = new TH.Color();
          st.strip = (G) => {
            const x0 = G.duck ? -0.55 : 0, x1 = G.duck ? 8.55 : 8, ext = (x) => G.s.f(x), pk = Math.max(...L.seq(81, (k) => Math.abs(G.c.f(k / 10))));
            for (let i = 0; i <= N; i++) {
              const x = x0 + (x1 - x0) * i / N, y = ext(x), xa = Math.max(x0, x - 1e-3), xb = Math.min(x1, x + 1e-3), sl = (ext(xb) - ext(xa)) / (xb - xa), w = Math.hypot(1, sl), t = [1 / w, sl / w], n = [-t[1], t[0]];
              const inf = Math.abs(G.c.f(x)) / pk; tmp.copy(dark).lerp(hot, inf < 1e-4 ? 0 : Math.pow(inf, 0.45));
              const A = [x - n[0] * SW / 2, y - n[1] * SW / 2], B = [x + n[0] * SW / 2, y + n[1] * SW / 2], faces = [[[...A, SH0], [...A, SH1], [-n[0], -n[1], 0]], [[...A, SH1], [...B, SH1], [0, 0, 1]], [[...B, SH1], [...B, SH0], [n[0], n[1], 0]], [[...B, SH0], [...A, SH0], [0, 0, -1]]];
              faces.forEach(([p, q, m], k) => { const o = (i * FA + k) * 6; pos.set(p, o); pos.set(q, o + 3); nor.set(m, o); nor.set(m, o + 3); tmp.toArray(col, o); tmp.toArray(col, o + 3); });
            }
            for (const k of ['position', 'normal', 'color']) geo.attributes[k].needsUpdate = true; geo.computeBoundingSphere();
          };
          // a duck: a cast lead body like a small whale, a felt sole, and a wire hook that drops onto the strip
          const { gap, len, hw, h } = M.DUCK, lead = S.mat('#7f858b', { metal: 0.72, rough: 0.5, coat: 0.12 }), wire = S.mat('#c9a14a', { metal: 0.92, rough: 0.25 }), felt = S.mat('#35503f', { rough: 0.95, coat: 0 });
          const bodyGeo = (() => { const nu = 36, nv = 22, p = [], id = []; for (let i = 0; i <= nu; i++) { const u = i / nu, end = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(2 * u - 1), 5))), w = hw * end * (1 - 0.35 * u * u), z = h * end * (1 - 0.55 * Math.pow(u, 1.6)); for (let j = 0; j <= nv; j++) { const a = PI * j / nv, c = Math.cos(a), s = Math.sin(a); p.push(gap + 0.02 + (len - 0.04) * u, Math.sign(c) * Math.pow(Math.abs(c), 0.7) * w, 0.03 + Math.pow(s, 0.75) * z); } } for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; id.push(a, b, b + 1, a, b + 1, a + 1); } const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(p, 3)); g.setIndex(id); g.computeVertexNormals(); return g; })();
          const soleGeo = (() => { const s = new TH.Shape(), n = 40, e = (u) => hw * 0.97 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(2 * u - 1), 5))) * (1 - 0.35 * u * u); for (let i = 0; i <= n; i++) { const u = i / n; i ? s.lineTo(gap + 0.02 + (len - 0.04) * u, e(u)) : s.moveTo(gap + 0.02, e(0)); } for (let i = n; i >= 0; i--) { const u = i / n; s.lineTo(gap + 0.02 + (len - 0.04) * u, -e(u)); } return new TH.ExtrudeGeometry(s, { depth: 0.028, bevelEnabled: false }); })();
          const hookGeo = new TH.TubeGeometry(new TH.CatmullRomCurve3([[gap + 0.14, 0, 0.3], [gap + 0.02, 0, 0.35], [0.1, 0, 0.36], [0.02, 0, 0.32], [0, 0, 0.25], [0, 0, SH1 - 0.02]].map((p) => new TH.Vector3(...p))), 40, 0.017, 10, false);
          st.ducks = L.seq(9, () => { const g = new TH.Group(); for (const [ge, m] of [[bodyGeo, lead], [soleGeo, felt], [hookGeo, wire]]) { const o = new TH.Mesh(ge, m); o.castShadow = true; o.receiveShadow = true; g.add(o); } S.add(g); return g; });
          // pins and thread for the control points, white bands for the knots
          st.pins = rods(S, S.mat('#c5cad0', { metal: 0.95, rough: 0.25 }), 11, 0.022); st.thread = rods(S, S.mat('#7a4b9a', { rough: 0.8, coat: 0 }), 10, 0.011); st.marks = rods(S, S.mat('#f7f5ee', { rough: 0.6 }), 9, SW * 0.72);
          st.knobs = L.seq(11, (k) => S.handle([0, 0, 0], { r: 0.105, plane: [[0, 0, 1], [0, 0, 0.5]], onDrag: (q) => {
            const duck = st.v.mode === 0, base = (duck ? M.YD : M.YB)[k], G0 = lofted(st, st.v), off = duck ? M.duckDir(G0.s, k)[1] * 0.56 : 0, y = L.clamp(q.y - off, -1.35, 1.35), lift = L.clamp(Math.round((y - base) * 20) / 20, -1, 1);
            ctx.set('sel', k + 1, true); ctx.set('lift', lift); return st.knobAt?.[k];
          } }));
          st.pose = (w) => {
            const G = lofted(st, w); st.strip(G); st.knobAt = [];
            st.ducks.forEach((g, k) => { g.visible = G.duck; if (!G.duck) return; const d = M.duckDir(G.s, k); g.position.set(k, G.y[k], 0); g.rotation.z = Math.atan2(d[1], d[0]); st.knobAt[k] = [k + d[0] * 0.56, G.y[k] + d[1] * 0.56, h + 0.1]; });
            const xi = G.duck ? null : G.s.xi, ZP = 0.42; if (!G.duck) G.y.forEach((y, k) => { st.knobAt[k] = [xi[k], y, ZP]; });
            st.pins.update(G.duck ? [] : G.y.map((y, k) => [[xi[k], y, 0], [xi[k], y, ZP]])); st.thread.update(G.duck ? [] : G.y.slice(1).map((y, k) => [[xi[k], G.y[k], ZP - 0.13], [xi[k + 1], y, ZP - 0.13]]));
            st.marks.update(G.duck ? [] : G.knots.map((x) => [[x, G.s.f(x), SH0 - 0.004], [x, G.s.f(x), SH1 + 0.006]]));
            st.knobs.forEach((b, k) => { const on = k < G.y.length; b.enable(on); if (on) { b.at(st.knobAt[k]); b.setPlane([0, 0, 1], st.knobAt[k]); b.setColour(k === G.i ? 'c2' : 'hl'); } }); S.invalidate();
          };
        },
        update(S, vv) { st.v = vv; st.pose(vv); bsSide(ctx, st, vv); },
        fallback(c, vv) { st.flat = true; st.v = vv; L.setText(st.cap1, vv.mode === 0 ? T('A flexible strip held at nine points, seen from above. The chosen point is orange.', '9点で押さえたしなやかな帯を上から見た図。選んだ点は橙色です。') : T('A B-spline curve and its control polygon, seen from above. The chosen point is orange.', 'Bスプライン曲線と制御多角形を上から見た図。選んだ点は橙色です。')); bsFlat(st, vv); bsSide(c, st, vv); },
      });
      if (!st.__v3 && !st.flat) bsSide(ctx, st, v);
    },
  };

  /* ---------- 3. from a cage to a smooth surface ---------- */
  const ORI = [(p) => p, (p) => p, (p) => [p[0] + 0.3, -p[2], p[1] - 0.2]];   // the hand is shown upright
  const VIEW = [{ eye: [4.4, -6.2, 3.7], at: [0, 0, 0] }, { eye: [3.7, -5.9, 5.0], at: [0, 0, 0] }, { eye: [2.2, -8.6, 2.0], at: [0, 0, 0] }];
  function cageData(st, v) {
    const c = v.cage; st.off ||= M.GROUPS.map((g) => g.map(() => [0, 0, 0])); const V0 = M.CAGES[c].v.map((p) => p.slice()); M.GROUPS[c].forEach((g, i) => g.forEach(([a, w]) => { V0[a] = add(V0[a], sc(st.off[c][i], w)); }));
    const key = `${c}|${JSON.stringify(st.off[c])}`; if (st.ck !== key) { st.ck = key; st.lv = [V0]; st.gp = []; }
    const need = Math.max(v.rounds, 3); while (st.lv.length <= need) st.lv.push(M.refine(M.topo(c, st.lv.length - 1), st.lv.at(-1)));
    for (let k = st.gp.length; k <= 3; k++) { const Tp = M.topo(c, k), W = st.lv[k]; let m = 0; for (let i = 0; i < W.length; i++) m = Math.max(m, M.dist(W[i], M.limitPoint(Tp, W, i))); st.gp.push(m); }
    return { T: M.topo(c, v.rounds), V: st.lv[v.rounds], V0, gaps: st.gp };
  }
  function subSide(ctx, st, v) {
    const { T: Tp, gaps } = cageData(st, v), val = M.valences(Tp), E = Tp.edges.length, F = Tp.f.length, irr = val.filter((n) => n !== 4), chi = Tp.nv - E + F; st.g2.replaceChildren(); st.g3.replaceChildren();
    const n = [3, 4, 5][v.cage], f = L.fig(st.g2, { x: [-1.75, 1.75], y: [-1.35, 1.35], equal: true, axes: false, maxH: 250 }), P = (r, a) => [r * Math.cos(a), r * Math.sin(a)], a0 = PI / 2;
    const e = L.seq(n, (i) => P(0.86, a0 + TAU * i / n)), q = L.seq(n, (i) => P(1.12, a0 + TAU * (i + 0.5) / n)), fr = { 3: ['5/12', '1/6', '1/36'], 4: ['9/16', '3/32', '1/64'], 5: ['13/20', '3/50', '1/100'] }[n];
    e.forEach((p, i) => { f.poly([[0, 0], p, q[i], e[(i + 1) % n]], { c: 'c1', fill: 'c1', fo: 0.07, w: 1.4, op: 0.8 }); });
    f.dot(0, 0, { c: 'hl', r: 9 }); e.forEach((p) => f.dot(...p, { c: 'c1', r: 6 })); q.forEach((p) => f.dot(...p, { c: 'c3', r: 5 }));
    f.text(0, 0, fr[0], { anchor: 'start', dx: 13, dy: -6, c: 'hl' }); e.forEach((p) => f.text(...P(1.02, Math.atan2(p[1], p[0])), fr[1], { small: true, c: 'c1', dy: 4, dx: p[0] > 0.1 ? 14 : p[0] < -0.1 ? -14 : 0 })); q.forEach((p) => f.text(...P(1.3, Math.atan2(p[1], p[0])), fr[2], { small: true, c: 'c3', dy: 4, dx: p[0] > 0.1 ? 10 : p[0] < -0.1 ? -10 : 0 }));
    const lg = gaps.map((x) => Math.log10(x)), lo = Math.floor(Math.min(...lg)), hi = Math.ceil(Math.max(...lg) + 0.02), g = L.fig(st.g3, { x: [-0.25, 3.25], y: [lo, hi], aspect: 0.46, maxH: 210, xlabel: T('rounds', '回数'), ticksX: L.seq(4, (k) => [k, String(k)]), ticksY: L.seq(hi - lo + 1, (i) => [lo + i, lo + i >= 0 ? String(10 ** (lo + i)) : `10⁻${'⁰¹²³⁴⁵⁶'[-lo - i]}`]) });
    g.line(L.seq(4, (k) => [k, lg[3] + (3 - k) * Math.log10(4)]).filter((p) => p[1] <= hi), { c: 'muted', w: 1.4, dash: '5 4' }); g.line(lg.map((y, k) => [k, y]), { c: 'c2', w: 2.4 }); lg.forEach((y, k) => g.dot(k, y, { c: k === v.rounds ? 'hl' : 'c2', r: k === v.rounds ? 7 : 4.5 }));
    st.leg.replaceChildren();
    L.legend(st.leg, [{ c: 'hl', kind: 'dot', label: st.flat ? T('cage, and the point in the diagram', '骨組み、図の中央の点') : T('cage points you can drag', 'ドラッグできる骨組みの点') }, { c: 'c2', kind: 'dot', label: T('irregular: 3 edges meet', '不規則：辺が3本') }, { c: 'c4', kind: 'dot', label: T('irregular: 5 or 6 edges meet', '不規則：辺が5本か6本') }, { c: 'muted', dash: true, label: T('four times smaller each round', '毎回4分の1') }]);
    ctx.readout([{ k: T('faces', '面'), v: String(F), tone: 'key' }, { k: tx`\(V-E+F\)`, v: `${Tp.nv} − ${E} + ${F} = ${chi}` }, { k: T('irregular points', '不規則な点'), v: String(irr.length), tone: 'good' }, { k: tx`\(\sum(4-n)\)`, v: `${fmt(irr.reduce((s, x) => s + 4 - x, 0))} = 4 × ${chi}` }, { k: T('distance still to go', '残りの距離'), v: fmt(v.rounds < 4 ? gaps[v.rounds] : gaps[3] / 4, 4) }],
      v.cage === 1 ? T('On a ring every vertex can have four edges, so nothing irregular is needed.', '輪の表面では、どの頂点でも辺を4本にできるので、不規則な点はいりません。') : T('Each round multiplies the faces by four and adds no irregular point. They cannot all be removed: on a closed surface without holes the sum is always 8.', '1回ごとに面は4倍になりますが、不規則な点は増えません。なくすこともできません。穴のない閉じた曲面では、この和はいつも8です。'));
  }
  function subFlat(st, v) {
    const { T: Tp, V, V0 } = cageData(st, { ...v, rounds: Math.min(3, v.rounds) }), T0 = M.topo(v.cage, 0), eye = unit(VIEW[v.cage].eye), r = unit(cross([0, 0, 1], eye)), u = cross(eye, r), P = (p) => { const q = ORI[v.cage](p); return [dot(q, r), dot(q, u)]; }, dp = (p) => dot(ORI[v.cage](p), eye); st.v3.replaceChildren();
    const Tq = M.topo(v.cage, Math.min(3, v.rounds)), f = L.fig(st.v3, { x: [-2.5, 2.5], y: [-2.4, 2.4], equal: true, axes: false, maxH: 460 });
    Tq.f.map((q) => ({ q, z: q.reduce((s, a) => s + dp(V[a]), 0) })).filter(({ q }) => { const [a, b, c] = q.map((i) => P(V[i])); return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0; }).sort((a, b) => a.z - b.z).forEach(({ q }) => f.poly(q.map((i) => P(V[i])), { c: 'c1', fill: 'plate', fo: 1, w: v.rounds > 2 ? 0.4 : 0.9 }));
    T0.edges.forEach(([a, b]) => f.seg(P(V0[a]), P(V0[b]), { c: 'hl', w: 1.1, op: 0.7 }));
  }
  D['sp-subdivision'] = {
    three: true,
    render(ctx, v) {
      const st = frame3(ctx, T('A coarse cage of brass wire and the mesh grown inside it. Drag a gold ball to reshape both. Colored beads mark the irregular points, where the number of edges is not four.', '真鍮線の粗い骨組みと、その中に育つ網。金色の球をドラッグすると両方の形が変わります。色の付いた玉は、集まる辺が4本でない不規則な点です。'), T(tx`How an old point moves: it becomes this weighted average of itself and its neighbors. Shown for \(${[3, 4, 5][v.cage]}\) edges.`, tx`もとの点の動き方：自分と隣の点の、この重みでの平均に移ります。辺が \(${[3, 4, 5][v.cage]}\) 本の場合です。`), T('Largest distance from the mesh to the finished surface (log scale)', '網と完成した曲面の最大の距離（対数目盛）'));
      st.v = v;
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.96, maxH: 560, camera: VIEW[v.cage].eye, target: VIEW[v.cage].at, fov: 34,
        init(S) {
          st.flat = false; S.backdrop(); const TH = S.THREE;
          const smooth = [S.mat('c1', { rough: 0.3, coat: 0.7 }), S.mat('c3', { rough: 0.3, coat: 0.7 }), S.mat('#d9a585', { rough: 0.5, coat: 0.18, coatRough: 0.4, sheen: 0.3, sheenColour: '#c0603c' })], flat = [S.mat('c1', { rough: 0.4, flat: true }), S.mat('c3', { rough: 0.4, flat: true }), S.mat('#d9a585', { rough: 0.55, coat: 0.15, flat: true })];
          st.cageR = rods(S, S.mat('#c9a14a', { metal: 0.92, rough: 0.26 }), 260, 0.014); st.cageP = S.points([], { c: '#b98f3a', metal: 0.9, r: 0.03, max: 130 });
          st.ev3 = S.points([], { c: 'c2', r: 0.055, max: 40, coat: 0.6 }); st.ev5 = S.points([], { c: 'c4', r: 0.055, max: 40, coat: 0.6 }); st.net = S.lines([[[0, 0, 0], [0, 0, 0.001]]], { c: '#8a5138', opacity: 1, w: 1.1 }); const NETC = [S.colour('c1'), S.colour('c3'), new S.THREE.Color('#d9a585')].map((c) => c.clone().multiplyScalar(0.45));
          st.meshes = {}; st.knobs = L.seq(8, (i) => S.handle([0, 0, 0], { r: 0.085, facing: true, onDrag: (q) => {
            const c = st.v.cage, g = M.GROUPS[c][i], p0 = ORI[c](sc(g.filter((x) => x[1] === 1).map(([a]) => M.CAGES[c].v[a]).reduce(add, [0, 0, 0]), 1 / g.filter((x) => x[1] === 1).length)), d = sub([q.x, q.y, q.z], p0), l = Math.hypot(...d), k = l > 1.1 ? 1.1 / l : 1, dd = sc(d, k);
            st.off[c][i] = c === 2 ? [dd[0], dd[2], -dd[1]] : dd; st.pose(st.v); subSide(ctx, st, st.v); return add(p0, dd);
          } }));
          st.pose = (w) => {
            const { T: Tp, V, V0 } = cageData(st, w), O = ORI[w.cage], id = `${w.cage}|${w.rounds}`; let m = st.meshes[id];
            if (!m) { const g = new TH.BufferGeometry(), idx = []; Tp.f.forEach(([a, b, c, d]) => idx.push(a, b, c, a, c, d)); g.setAttribute('position', new TH.Float32BufferAttribute(V.flatMap(O), 3)); g.setIndex(idx); g.computeVertexNormals(); m = st.meshes[id] = new TH.Mesh(g, (w.rounds < 2 ? flat : smooth)[w.cage]); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; S.add(m); }
            else { const A = m.geometry.attributes.position; V.forEach((p, i) => { const q = O(p); A.setXYZ(i, q[0], q[1], q[2]); }); A.needsUpdate = true; m.geometry.computeVertexNormals(); m.geometry.attributes.normal.needsUpdate = true; m.geometry.computeBoundingSphere(); }
            Object.entries(st.meshes).forEach(([k, o]) => { o.visible = k === id; });
            const T0 = M.topo(w.cage, 0); st.cageR.update(T0.edges.map(([a, b]) => [O(V0[a]), O(V0[b]), w.cage === 2 ? 0.009 : 0.015])); st.cageP.update(V0.map(O), null, V0.map(() => (w.cage === 2 ? 0.02 : 0.034)));
            const val = M.valences(Tp), r = w.cage === 2 ? 0.036 : 0.06, a3 = [], a5 = []; val.forEach((n, i) => { if (n === 3) a3.push(O(V[i])); else if (n > 4) a5.push(O(V[i])); }); st.ev3.update(a3, null, a3.map(() => r)); st.ev5.update(a5, null, a5.map(() => r));
            st.net.material.color.copy(NETC[w.cage]); st.net.update(w.rounds > 3 ? [[[0, 0, 0], [0, 0, 0.001]]] : Tp.edges.map(([a, b]) => [O(V[a]), O(V[b])]));
            st.knobs.forEach((h, i) => { const g = M.GROUPS[w.cage][i]; h.enable(!!g); if (g) { const t = g.filter((x) => x[1] === 1); h.at(O(sc(t.map(([a]) => V0[a]).reduce(add, [0, 0, 0]), 1 / t.length))); } });
            S.invalidate();
          };
        },
        update(S, vv) { if (st.seen !== undefined && st.seen !== vv.cage) S.look(VIEW[vv.cage].eye, VIEW[vv.cage].at, true); st.seen = vv.cage; st.v = vv; st.pose(vv); subSide(ctx, st, vv); },
        fallback(c, vv) { st.flat = true; L.setText(st.cap1, T('A coarse cage (gold) and the mesh grown inside it.', '粗い骨組み（金色）と、その中に育つ網。')); subFlat(st, vv); subSide(c, st, vv); },
      });
      if (!st.__v3 && !st.flat) subSide(ctx, st, v);
    },
  };
})();
