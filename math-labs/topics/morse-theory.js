'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  // numbers for TeX: fixed decimals, no exponent, no negative zero
  const fmt = (x, d = 3) => { if (!Number.isFinite(x)) return '\\infty'; const a = Number(x.toFixed(d)); return a === 0 ? '0' : (a < 0 ? '-' : '') + String(Math.abs(a)); };

  /* ---------------- models (no DOM) ----------------
   * 1. A torus of radii R > r, turned by the angle beta about the x axis, and its height function
   *      f(u, v) = (R + r cos v) sin u sin beta + r sin v cos beta.
   *    For sin beta > 0 it has exactly four critical points, u = +-pi/2 and (cos v, sin v) = e (s sin beta, cos beta),
   *    with values s R sin beta + e r (s, e = +-1) and index (s > 0) + (e > 0). At beta = 0 the critical set is two
   *    circles and f is not Morse. Sublevel sets are measured on a triangulated grid by the lower-star filtration:
   *    a vertex enters at its value, an edge or triangle when all its vertices are in; chi = V - E + F, b0 by union-find.
   * 2. A landscape on the plane: f = k |p|^2 + sum a_i exp(-|p - c_i|^2 / 2 s^2). The bowl makes grad f point outward on
   *    the circle |p| = R, so on the disc D the counts satisfy #min - #saddle + #max = chi(D) = 1 (Poincare-Hopf), and
   *    chi(D n {f <= c}) = sum over critical points below c of (-1)^index. Critical points by Newton's method.
   * 3. A Morse function on the flat torus R^2 / Z^2: f = cos 2 pi x + a cos 2 pi y + h exp(kappa (cos 2 pi (x - x0) +
   *    cos 2 pi (y - y0) - 2)). The gradient flow lines leaving each saddle are integrated (RK4, unit speed); counting
   *    them mod 2 gives the boundary maps d2: C2 -> C1 and d1: C1 -> C0 of the Morse complex, whose homology is that of
   *    the torus, (1, 2, 1), however many critical points there are.
   */

  /* ---- marching squares on a grid g[i * nj + j], periodic in i and/or j; polylines in grid coordinates ---- */
  function contour(g, ni, nj, c, wrapI, wrapJ) {
    const ci = wrapI ? ni : ni - 1, cj = wrapJ ? nj : nj - 1;
    const G = (i, j) => g[(i % ni) * nj + (j % nj)];
    const hId = (i, j) => 2 * ((i % ni) * nj + (j % nj)), vId = (i, j) => hId(i, j) + 1;
    const pt = (i0, j0, i1, j1) => { const a = G(i0, j0) - c, b = G(i1, j1) - c, t = a / (a - b); return [i0 + (i1 - i0) * t, j0 + (j1 - j0) * t]; };
    const segs = [];
    for (let i = 0; i < ci; i++) for (let j = 0; j < cj; j++) {
      const v0 = G(i, j) - c, v1 = G(i + 1, j) - c, v2 = G(i + 1, j + 1) - c, v3 = G(i, j + 1) - c;
      const k = (v0 > 0 ? 1 : 0) | (v1 > 0 ? 2 : 0) | (v2 > 0 ? 4 : 0) | (v3 > 0 ? 8 : 0);
      if (k === 0 || k === 15) continue;
      const E = (e) => (e === 0 ? [hId(i, j), pt(i, j, i + 1, j)] : e === 1 ? [vId(i + 1, j), pt(i + 1, j, i + 1, j + 1)] : e === 2 ? [hId(i, j + 1), pt(i, j + 1, i + 1, j + 1)] : [vId(i, j), pt(i, j, i, j + 1)]);
      const add = (a, b) => { const A = E(a), B = E(b); segs.push([A[0], A[1], B[0], B[1]]); };
      const mid = (v0 + v1 + v2 + v3) / 4 > 0;
      switch (k) {
        case 1: case 14: add(3, 0); break;
        case 2: case 13: add(0, 1); break;
        case 3: case 12: add(3, 1); break;
        case 4: case 11: add(1, 2); break;
        case 6: case 9: add(0, 2); break;
        case 7: case 8: add(3, 2); break;
        case 5: if (mid) { add(0, 1); add(2, 3); } else { add(3, 0); add(1, 2); } break;
        case 10: if (mid) { add(3, 0); add(1, 2); } else { add(0, 1); add(2, 3); } break;
        default: break;
      }
    }
    // chain the segments into polylines through shared edge ids
    const at = new Map(), used = new Uint8Array(segs.length);
    segs.forEach((s, n) => { for (const id of [s[0], s[2]]) { const l = at.get(id); if (l) l.push(n); else at.set(id, [n]); } });
    const lines = [];
    const next = (id, from) => { const l = at.get(id) || []; for (const n of l) if (!used[n] && n !== from) return n; return -1; };
    for (let n0 = 0; n0 < segs.length; n0++) {
      if (used[n0]) continue;
      used[n0] = 1;
      const s0 = segs[n0], pts = [s0[1], s0[3]];
      let id = s0[2], n;
      while ((n = next(id, -1)) >= 0) { used[n] = 1; const s = segs[n]; if (s[0] === id) { pts.push(s[3]); id = s[2]; } else { pts.push(s[1]); id = s[0]; } }
      id = s0[0];
      while ((n = next(id, -1)) >= 0) { used[n] = 1; const s = segs[n]; if (s[0] === id) { pts.unshift(s[3]); id = s[2]; } else { pts.unshift(s[1]); id = s[0]; } }
      lines.push(pts);
    }
    return lines;
  }

  /* ---- union-find ---- */
  const makeUF = (N) => { const par = new Int32Array(N); for (let k = 0; k < N; k++) par[k] = k; const find = (x) => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; }; return { par, find }; };

  /* ---- lower-star filtration of a triangulated periodic grid (a torus): squares split along (i,j)-(i+1,j+1) ---- */
  function filtrationTorusGrid(val, ni, nj) {
    const N = ni * nj, order = Array.from({ length: N }, (_, k) => k).sort((a, b) => val[a] - val[b] || a - b);
    const rank = new Int32Array(N); order.forEach((k, t) => { rank[k] = t; });
    const { par, find } = makeUF(N), id = (i, j) => (((i % ni) + ni) % ni) * nj + (((j % nj) + nj) % nj);
    const NB = [[1, 0], [1, 1], [0, 1], [-1, 0], [-1, -1], [0, -1]];
    const TRI = [[1, 0, 1, 1], [1, 1, 0, 1], [-1, 0, 0, 1], [-1, -1, 0, -1], [-1, -1, -1, 0], [0, -1, 1, 0]];
    const lv = new Float64Array(N), b0 = new Int32Array(N), E = new Int32Array(N), F = new Int32Array(N);
    let comps = 0, e = 0, f = 0;
    for (let t = 0; t < N; t++) {
      const k = order[t], i = (k / nj) | 0, j = k % nj;
      comps++;
      for (const [di, dj] of NB) { const m = id(i + di, j + dj); if (rank[m] < t) { e++; const a = find(k), b = find(m); if (a !== b) { par[a] = b; comps--; } } }
      for (const q of TRI) if (rank[id(i + q[0], j + q[1])] < t && rank[id(i + q[2], j + q[3])] < t) f++;
      lv[t] = val[k]; b0[t] = comps; E[t] = e; F[t] = f;
    }
    return { lv, b0, E, F, N, total: N, closed: true };
  }
  /* ---- lower-star filtration of the square grid restricted to a disc (a cubical complex) ---- */
  function filtrationDiscGrid(val, inside, n) {
    const N = n * n, idx = []; for (let k = 0; k < N; k++) if (inside[k]) idx.push(k);
    idx.sort((a, b) => val[a] - val[b] || a - b);
    const BIG = 1 << 30, rank = new Int32Array(N).fill(BIG); idx.forEach((k, t) => { rank[k] = t; });
    const { par, find } = makeUF(N), M = idx.length;
    const lv = new Float64Array(M), b0 = new Int32Array(M), E = new Int32Array(M), F = new Int32Array(M);
    const rk = (i, j) => (i < 0 || j < 0 || i >= n || j >= n ? BIG : rank[i * n + j]);
    let comps = 0, e = 0, f = 0;
    for (let t = 0; t < M; t++) {
      const k = idx[t], i = (k / n) | 0, j = k % n;
      comps++;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (rk(i + di, j + dj) < t) { e++; const a = find(k), b = find((i + di) * n + j + dj); if (a !== b) { par[a] = b; comps--; } }
      for (const [di, dj] of [[0, 0], [-1, 0], [0, -1], [-1, -1]]) {
        const a = i + di, b = j + dj;
        if (rk(a, b) <= t && rk(a + 1, b) <= t && rk(a, b + 1) <= t && rk(a + 1, b + 1) <= t) f++;
      }
      lv[t] = val[k]; b0[t] = comps; E[t] = e; F[t] = f;
    }
    return { lv, b0, E, F, N: M, total: M, closed: false };
  }
  /* the complex {f <= c}: counts, Euler characteristic and Betti numbers */
  function filtAt(Fl, c) {
    let lo = 0, hi = Fl.N; while (lo < hi) { const m = (lo + hi) >> 1; if (Fl.lv[m] <= c) lo = m + 1; else hi = m; }
    const n = lo;
    if (n === 0) return { V: 0, E: 0, F: 0, chi: 0, b0: 0, b1: 0, b2: 0 };
    const V = n, E = Fl.E[n - 1], F = Fl.F[n - 1], chi = V - E + F, b0 = Fl.b0[n - 1], b2 = Fl.closed && n === Fl.total ? 1 : 0;
    return { V, E, F, chi, b0, b1: b0 + b2 - chi, b2 };
  }

  /* ---- 1. the torus and its height function ---- */
  const TR = 2;
  function torusPt(u, v, r, beta) {
    const w = TR + r * Math.cos(v), xp = w * Math.cos(u), yp = w * Math.sin(u), zp = r * Math.sin(v), sb = Math.sin(beta), cb = Math.cos(beta);
    return [xp, yp * cb - zp * sb, yp * sb + zp * cb];
  }
  function torusNormal(u, v, beta) {
    const xp = Math.cos(v) * Math.cos(u), yp = Math.cos(v) * Math.sin(u), zp = Math.sin(v), sb = Math.sin(beta), cb = Math.cos(beta);
    return [xp, yp * cb - zp * sb, yp * sb + zp * cb];
  }
  const torusF = (u, v, r, beta) => (TR + r * Math.cos(v)) * Math.sin(u) * Math.sin(beta) + r * Math.sin(v) * Math.cos(beta);
  const torusGrad = (u, v, r, beta) => [(TR + r * Math.cos(v)) * Math.cos(u) * Math.sin(beta), -r * Math.sin(v) * Math.sin(u) * Math.sin(beta) + r * Math.cos(v) * Math.cos(beta)];
  // Hessian in the coordinates (u, v): [f_uu, f_uv, f_vv]
  const torusHess = (u, v, r, beta) => {
    const sb = Math.sin(beta), cb = Math.cos(beta);
    return [-(TR + r * Math.cos(v)) * Math.sin(u) * sb, -r * Math.sin(v) * Math.cos(u) * sb, -r * Math.cos(v) * Math.sin(u) * sb - r * Math.sin(v) * cb];
  };
  function torusCrit(r, beta) {
    const sb = Math.sin(beta), cb = Math.cos(beta);
    if (sb < 1e-9) return { morse: false, pts: [], circles: [{ v: -PI / 2, value: -r, index: 0 }, { v: PI / 2, value: r, index: 2 }] };
    const pts = [];
    for (const s of [1, -1]) for (const e of [1, -1]) {
      const u = s * PI / 2, v = Math.atan2(e * cb, e * s * sb);
      pts.push({ u, v, value: s * TR * sb + e * r, index: (s > 0 ? 1 : 0) + (e > 0 ? 1 : 0), p: torusPt(u, v, r, beta) });
    }
    pts.sort((a, b) => a.value - b.value || a.index - b.index);
    return { morse: true, pts, circles: [] };
  }
  // the Betti numbers that Morse theory predicts for {f <= c}: attach one cell per critical point passed
  function torusPredicted(r, beta, c) {
    const C = torusCrit(r, beta);
    if (!C.morse) return c < -r ? [0, 0, 0] : c < r ? [1, 1, 0] : [1, 2, 1];
    const k = C.pts.filter((p) => p.value <= c).length;
    return [[0, 0, 0], [1, 0, 0], [1, 1, 0], [1, 2, 0], [1, 2, 1]][k];
  }
  function torusGridValues(r, beta, ni, nj) {
    const val = new Float64Array(ni * nj);
    for (let i = 0; i < ni; i++) for (let j = 0; j < nj; j++) val[i * nj + j] = torusF((TAU * i) / ni, (TAU * j) / nj, r, beta);
    return val;
  }
  const torusFiltration = (r, beta, ni = 168, nj = 64) => filtrationTorusGrid(torusGridValues(r, beta, ni, nj), ni, nj);

  /* ---- 2. a landscape on the plane ---- */
  const LS = { k: 0.14, s: 0.75, R: 4, B: 2.4 };
  const PRESETS = [
    { feats: [[-1.7, 0.4, 1.3], [1.0, 1.5, 1.1], [-0.9, -1.8, -1.3], [1.8, -0.9, -1.2]] },
    { feats: [[0, 0, 1.3], [1.6, 0, 1.0], [0, 1.6, 1.0], [-1.6, 0, 1.0], [0, -1.6, 1.0]] },
    { feats: [[0, 0.15, 1.3], [-1.7, -0.2, -1.2], [1.7, -0.1, -1.0]] },
  ];
  function landF(feats, x, y) {
    let s = LS.k * (x * x + y * y); const w = 2 * LS.s * LS.s;
    for (const [cx, cy, a] of feats) s += a * Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / w);
    return s;
  }
  function landGrad(feats, x, y) {
    let gx = 2 * LS.k * x, gy = 2 * LS.k * y; const s2 = LS.s * LS.s, w = 2 * s2;
    for (const [cx, cy, a] of feats) { const e = a * Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / w); gx -= (e * (x - cx)) / s2; gy -= (e * (y - cy)) / s2; }
    return [gx, gy];
  }
  function landHess(feats, x, y) {
    let xx = 2 * LS.k, xy = 0, yy = 2 * LS.k; const s2 = LS.s * LS.s, s4 = s2 * s2, w = 2 * s2;
    for (const [cx, cy, a] of feats) {
      const dx = x - cx, dy = y - cy, e = a * Math.exp(-(dx * dx + dy * dy) / w);
      xx += e * (dx * dx / s4 - 1 / s2); xy += e * dx * dy / s4; yy += e * (dy * dy / s4 - 1 / s2);
    }
    return [xx, xy, yy];
  }
  const classify = (H) => { const det = H[0] * H[2] - H[1] * H[1], tr = H[0] + H[2]; return { det, index: det < 0 ? 1 : tr > 0 ? 0 : 2 }; };
  // Newton's method from a grid of seeds; wrap = true for the unit torus (coordinates mod 1)
  function newtonCrit(grad, hess, val, seeds, accept, wrap) {
    const out = [];
    for (const [x0, y0] of seeds) {
      let x = x0, y = y0, okk = false;
      for (let it = 0; it < 60; it++) {
        const g = grad(x, y), H = hess(x, y), det = H[0] * H[2] - H[1] * H[1];
        if (Math.abs(det) < 1e-14) break;
        let dx = (H[2] * g[0] - H[1] * g[1]) / det, dy = (-H[1] * g[0] + H[0] * g[1]) / det;
        const s = Math.hypot(dx, dy), cap = wrap ? 0.08 : 0.5;
        if (s > cap) { dx *= cap / s; dy *= cap / s; }
        x -= dx; y -= dy;
        if (!wrap && x * x + y * y > 40) break;
        if (s < 1e-13) { okk = true; break; }
      }
      if (wrap) { x -= Math.floor(x); y -= Math.floor(y); }
      const g = grad(x, y);
      if (!(okk || Math.hypot(g[0], g[1]) < 1e-10) || !accept(x, y)) continue;
      const dist = (p) => (wrap ? Math.hypot(p.x - x - Math.round(p.x - x), p.y - y - Math.round(p.y - y)) : Math.hypot(p.x - x, p.y - y));
      if (out.some((p) => dist(p) < 1e-5)) continue;
      const H = hess(x, y), cl = classify(H);
      out.push({ x, y, value: val(x, y), det: cl.det, index: cl.index, H });
    }
    return out.sort((p, q) => p.value - q.value || p.x - q.x);
  }
  function landCrit(feats, n = 34) {
    const R = LS.R, seeds = [];
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { const x = -R + (2 * R * (a + 0.5)) / n, y = -R + (2 * R * (b + 0.5)) / n; if (x * x + y * y <= R * R) seeds.push([x, y]); }
    for (const [cx, cy] of feats) seeds.push([cx, cy]);
    return newtonCrit((x, y) => landGrad(feats, x, y), (x, y) => landHess(feats, x, y), (x, y) => landF(feats, x, y), seeds, (x, y) => x * x + y * y < R * R, false);
  }
  function landFiltration(feats, n = 121) {
    const R = LS.R, val = new Float64Array(n * n), inside = new Uint8Array(n * n);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = -R + (2 * R * i) / (n - 1), y = -R + (2 * R * j) / (n - 1); val[i * n + j] = landF(feats, x, y); inside[i * n + j] = x * x + y * y <= R * R * (1 + 1e-9) ? 1 : 0; }
    return { ...filtrationDiscGrid(val, inside, n), val, n };
  }
  // sum of (-1)^index over the critical points with value <= c
  const morseSum = (crit, c) => crit.reduce((s, p) => s + (p.value <= c ? (p.index === 1 ? -1 : 1) : 0), 0);
  const counts = (crit) => [0, 1, 2].map((k) => crit.filter((p) => p.index === k).length);
  // the birth-death normal form x^3 - t x + y^2: two critical points for t > 0, a degenerate one at t = 0, none for t < 0
  function cuspCrit(t) {
    if (t > 0) { const x = Math.sqrt(t / 3); return [{ x, y: 0, index: 0, value: x * x * x - t * x }, { x: -x, y: 0, index: 1, value: -x * x * x + t * x }]; }
    if (t === 0) return [{ x: 0, y: 0, index: null, value: 0, degenerate: true }];
    return [];
  }

  /* ---- 3. the flat torus and the Morse complex ---- */
  const KAP = 4;
  function ftF(P, x, y) { return Math.cos(TAU * x) + P.a * Math.cos(TAU * y) + P.h * Math.exp(KAP * (Math.cos(TAU * (x - P.bx)) + Math.cos(TAU * (y - P.by)) - 2)); }
  function ftGrad(P, x, y) {
    const B = P.h * Math.exp(KAP * (Math.cos(TAU * (x - P.bx)) + Math.cos(TAU * (y - P.by)) - 2));
    return [-TAU * Math.sin(TAU * x) - B * KAP * TAU * Math.sin(TAU * (x - P.bx)), -P.a * TAU * Math.sin(TAU * y) - B * KAP * TAU * Math.sin(TAU * (y - P.by))];
  }
  function ftHess(P, x, y) {
    const B = P.h * Math.exp(KAP * (Math.cos(TAU * (x - P.bx)) + Math.cos(TAU * (y - P.by)) - 2));
    const sx = KAP * TAU * Math.sin(TAU * (x - P.bx)), sy = KAP * TAU * Math.sin(TAU * (y - P.by)), T2 = TAU * TAU;
    return [-T2 * Math.cos(TAU * x) + B * (sx * sx - KAP * T2 * Math.cos(TAU * (x - P.bx))), B * sx * sy, -P.a * T2 * Math.cos(TAU * y) + B * (sy * sy - KAP * T2 * Math.cos(TAU * (y - P.by)))];
  }
  function ftCrit(P, n = 30) {
    const seeds = [];
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) seeds.push([(a + 0.5) / n, (b + 0.5) / n]);
    for (const q of [[0, 0], [0.5, 0.5], [0, 0.5], [0.5, 0], [P.bx, P.by]]) seeds.push(q);
    const crit = newtonCrit((x, y) => ftGrad(P, x, y), (x, y) => ftHess(P, x, y), (x, y) => ftF(P, x, y), seeds, () => true, true);
    // names: maxima p1, p2, ... from the top, saddles q1, ... and minima m1, ... from the bottom
    const by = (k) => crit.filter((c) => c.index === k);
    by(2).sort((a, b) => b.value - a.value).forEach((c, i) => { c.name = `p_{${i + 1}}`; c.k = i; });
    by(1).sort((a, b) => a.value - b.value).forEach((c, i) => { c.name = `q_{${i + 1}}`; c.k = i; });
    by(0).sort((a, b) => a.value - b.value).forEach((c, i) => { c.name = `m_{${i + 1}}`; c.k = i; });
    return crit;
  }
  const pdist = (x, y, c) => Math.hypot(x - c.x - Math.round(x - c.x), y - c.y - Math.round(y - c.y));
  // eigen-decomposition of a symmetric 2x2 [a, b, d]: [lambda_small, v_small, lambda_big, v_big]
  function eig2(H) {
    const [a, b, d] = H, m = (a + d) / 2, r = Math.hypot((a - d) / 2, b), l1 = m - r, l2 = m + r;
    const vec = (l) => { const p = [b, l - a], q = [l - d, b], u = Math.hypot(...p) >= Math.hypot(...q) ? p : q, n = Math.hypot(...u); return n < 1e-14 ? (Math.abs(a - l) < Math.abs(d - l) ? [1, 0] : [0, 1]) : [u[0] / n, u[1] / n]; };
    return [l1, vec(l1), l2, vec(l2)];
  }
  // the flow lines out of every saddle: two descending (to minima) and two ascending (to maxima)
  function ftFlows(P, crit, h = 0.0025) {
    const flows = [], saddles = crit.filter((c) => c.index === 1);
    const unit = (x, y, s) => { const g = ftGrad(P, x, y), n = Math.hypot(g[0], g[1]) || 1; return [(s * g[0]) / n, (s * g[1]) / n]; };
    for (const q of saddles) {
      const [, vDown, , vUp] = eig2(q.H);
      for (const [dir, s, target] of [[vDown, -1, 0], [vUp, 1, 2]]) for (const side of [1, -1]) {
        let x = q.x + side * 0.006 * dir[0], y = q.y + side * 0.006 * dir[1];
        const pts = [[x, y]]; let end = null, near = false;
        for (let k = 0; k < 4000 && !end; k++) {
          const k1 = unit(x, y, s), k2 = unit(x + (h / 2) * k1[0], y + (h / 2) * k1[1], s), k3 = unit(x + (h / 2) * k2[0], y + (h / 2) * k2[1], s), k4 = unit(x + h * k3[0], y + h * k3[1], s);
          x += (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); y += (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
          pts.push([x, y]);
          for (const c of crit) {
            const dd = pdist(x, y, c);
            if (c.index === target && dd < 0.012) { end = c; break; }
            if (c.index === 1 && c !== q && dd < 0.006) near = true;
          }
        }
        if (end) pts.push([x + (end.x - x - Math.round(end.x - x)), y + (end.y - y - Math.round(end.y - y))]);
        flows.push({ from: q, to: end, kind: s < 0 ? 'down' : 'up', pts, near });
      }
    }
    return flows;
  }
  function rankZ2(rows) {
    const A = rows.map((r) => r.map((x) => ((x % 2) + 2) % 2)); let rank = 0; const m = A.length, n = m ? A[0].length : 0;
    for (let c = 0; c < n && rank < m; c++) {
      let p = -1; for (let i = rank; i < m; i++) if (A[i][c]) { p = i; break; }
      if (p < 0) continue;
      [A[rank], A[p]] = [A[p], A[rank]];
      for (let i = 0; i < m; i++) if (i !== rank && A[i][c]) for (let j = c; j < n; j++) A[i][j] ^= A[rank][j];
      rank++;
    }
    return rank;
  }
  function morseComplex(P) {
    const crit = ftCrit(P), flows = ftFlows(P, crit);
    const C = [0, 1, 2].map((k) => crit.filter((c) => c.index === k).sort((a, b) => a.k - b.k));
    const d2 = C[1].map(() => C[2].map(() => 0)), d1 = C[0].map(() => C[1].map(() => 0));
    let complete = true, near = false;
    for (const fl of flows) {
      if (!fl.to) { complete = false; continue; }
      if (fl.near) near = true;
      if (fl.kind === 'up') d2[fl.from.k][fl.to.k]++; else d1[fl.to.k][fl.from.k]++;
    }
    const n = C.map((c) => c.length), rk2 = n[1] && n[2] ? rankZ2(d2) : 0, rk1 = n[0] && n[1] ? rankZ2(d1) : 0;
    const betti = [n[0] - rk1, n[1] - rk1 - rk2, n[2] - rk2];
    return { crit, flows, C, n, d2, d1, rk1, rk2, betti, complete, near };
  }

  const M = { contour, filtrationTorusGrid, filtrationDiscGrid, filtAt, TR, torusPt, torusNormal, torusF, torusGrad, torusHess, torusCrit, torusPredicted, torusGridValues, torusFiltration,
    LS, PRESETS, landF, landGrad, landHess, landCrit, landFiltration, morseSum, counts, cuspCrit, classify,
    KAP, ftF, ftGrad, ftHess, ftCrit, eig2, ftFlows, rankZ2, morseComplex };
  (window.LabModels = window.LabModels || {})['morse-theory'] = M;

  /* ================= 1. the torus: the sublevel set changes only at critical points (3D) ================= */
  const NU = 168, NV = 64, ZM = 3.6, XP = TR + 1.4 + 0.8, WR = XP + 0.45;
  const lin = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
  const snap2 = (x) => { const r = Math.round(x * 100) / 100; return Math.abs(r) < 1e-9 ? 0 : r; };
  const IDX = [['minimum', '極小点'], ['saddle', '鞍点'], ['maximum', '極大点']];
  const SUB = [['empty', '空集合'], ['a disc', '円板'], ['an annulus (a cylinder)', '円環（円柱面）'], ['a torus with one disc removed', '円板を一つ取り除いたトーラス'], ['the whole torus', 'トーラス全体']];
  const sublevelKind = (Cr, c, r) => (Cr.morse ? Cr.pts.filter((p) => p.value <= c).length : c < -r ? 0 : c < r ? 2 : 4);
  const torusUV = (r, beta, ii, jj, lift) => {
    const u = (TAU * ii) / NU, w = (TAU * jj) / NV, p = torusPt(u, w, r, beta);
    if (!lift) return p;
    const n = torusNormal(u, w, beta); return [p[0] + lift * n[0], p[1] + lift * n[1], p[2] + lift * n[2]];
  };
  // a staircase polyline for a step function sampled at the levels cs, drawn with x = value + dx and y = level
  const stair = (cs, vals, dx) => {
    const pts = [[vals[0] + dx, cs[0]]];
    for (let k = 1; k < cs.length; k++) { if (vals[k] !== vals[k - 1]) { pts.push([vals[k - 1] + dx, cs[k]], [vals[k] + dx, cs[k]]); } }
    pts.push([vals[vals.length - 1] + dx, cs[cs.length - 1]]);
    return pts;
  };
  D['morse-torus-sublevel'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        // a scene still loading into the old container (the theme switch wipes it) would never land: start afresh
        st.__v3loading = false;
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const r = v.rr, beta = v.tilt * DEG, c = snap2(v.c), key = r + ':' + v.tilt;
      if (st.fkey !== key) { st.fkey = key; st.val = torusGridValues(r, beta, NU, NV); st.filt = filtrationTorusGrid(st.val, NU, NV); }
      const Cr = torusCrit(r, beta), at = filtAt(st.filt, c), pred = torusPredicted(r, beta, c), kind = sublevelKind(Cr, c, r);
      st.cur = { r, beta, c, Cr };
      const tie = Cr.morse && Math.abs(TR * Math.sin(beta) - r) < 0.006;
      L.setText(st.cap1, T(tx`A torus with radii \(R=2\) and \(r=${fmt(r, 2)}\), its axis at the angle \(\beta=${fmt(v.tilt, 0)}^\circ\) to the vertical. The height \(f=z\) is the Morse function. Everything below the water level \(c\) is shaded blue: that is the sublevel set \(M^c=\{f\le c\}\). The dark curve is the waterline \(f=c\), and the gold points are the critical points with their index \(\lambda\). Drag the gold handle on the pole to move the water; drag elsewhere to turn the torus.`, tx`半径 \(R=2\)、\(r=${fmt(r, 2)}\) のトーラスで、軸は鉛直方向と角 \(\beta=${fmt(v.tilt, 0)}^\circ\) をなしています。高さ \(f=z\) がモース関数です。水位 \(c\) より下の部分を青く塗ってあり、これが劣位集合 \(M^c=\{f\le c\}\) です。濃い曲線は水際 \(f=c\)、金色の点は臨界点で、指数 \(\lambda\) を添えています。ポールの金色のハンドルをドラッグすると水位が動き、それ以外の場所をドラッグするとトーラスが回ります。`));
      L.setText(st.cap2, T(tx`The topology of \(M^c\) against the level \(c\), counted on a triangulation of the torus with ${NU * NV} vertices: the Betti numbers \(b_0\) (pieces), \(b_1\) (independent loops), \(b_2\) (closed surfaces) and \(\chi=V-E+F=b_0-b_1+b_2\). Nothing changes between the dashed critical levels. Drag the gold handle here too.`, tx`水位 \(c\) に対する \(M^c\) の位相です。頂点 ${NU * NV} 個のトーラスの三角形分割の上で数えています。ベッチ数 \(b_0\)（連結成分の数）、\(b_1\)（独立なループの数）、\(b_2\)（閉曲面の数）と \(\chi=V-E+F=b_0-b_1+b_2\) です。破線の臨界レベルのあいだでは何も変わりません。ここでも金色のハンドルをドラッグできます。`));

      // ---- side panel: Betti numbers against the level ----
      st.g2.replaceChildren();
      const f2 = L.fig(st.g2, { x: [-1.6, 3.6], y: [-ZM, ZM], aspect: 1.22, maxH: 540, xlabel: T('Betti numbers and χ', 'ベッチ数と χ'), ylabel: T(tx`level \(c\)`, tx`水位 \(c\)`), ticksX: [[-1, '−1'], [0, '0'], [1, '1'], [2, '2'], [3, '3']] });
      const cs = lin(-ZM, ZM, 600), A = cs.map((cc) => filtAt(st.filt, cc));
      const lvls = Cr.morse ? Cr.pts.map((p) => [p.value, p.index]) : Cr.circles.map((q) => [q.value, q.index]);
      let prevY = -99, side = 0;
      for (const [y, k] of lvls) {
        f2.hline(y, { c: 'muted', w: 1, dash: '4 4' });
        side = Math.abs(y - prevY) < 0.32 ? 1 - side : 0; prevY = y;
        f2.text(side ? 3.55 : -1.55, y, tx`\(\lambda=${k}\)`, { anchor: side ? 'end' : 'start', dy: -5, small: true, c: 'muted' });
      }
      f2.line(stair(cs, A.map((a) => a.chi), 0), { c: 'ink', w: 1.5, dash: '5 4' });
      f2.line(stair(cs, A.map((a) => a.b2), 0.1), { c: 'c2', w: 2.4 });
      f2.line(stair(cs, A.map((a) => a.b1), 0), { c: 'c4', w: 2.4 });
      f2.line(stair(cs, A.map((a) => a.b0), -0.1), { c: 'c3', w: 2.4 });
      f2.hline(c, { c: 'hl', w: 2.2 });
      for (const [x, cc] of [[at.b0 - 0.1, 'c3'], [at.b1, 'c4'], [at.b2 + 0.1, 'c2']]) f2.dot(x, c, { c: cc, r: 4.5 });
      f2.handle(3.05, c, { c: 'hl', axis: 'y', label: T('water level c', '水位 c'), bounds: [-1.6, 3.6, -ZM, ZM], onDrag: (x, y) => ctx.set('c', clamp(snap2(y), -ZM, ZM)) });

      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c1', kind: 'fill', label: T(tx`sublevel set \(M^c\)`, tx`劣位集合 \(M^c\)`) }, { c: 'ink', label: T(tx`waterline \(f=c\)`, tx`水際 \(f=c\)`) }, { c: 'hl', kind: 'dot', label: T('critical point', '臨界点') }, { c: 'c3', label: tx`\(b_0\)` }, { c: 'c4', label: tx`\(b_1\)` }, { c: 'c2', label: tx`\(b_2\)` }, { c: 'ink', dash: true, label: tx`\(\chi\)` }]);

      // ---- readout ----
      const passed = Cr.morse ? Cr.pts.filter((p) => p.value <= c) : [];
      const sum = passed.reduce((s, p) => s + (p.index === 1 ? -1 : 1), 0);
      const critText = Cr.morse ? Cr.pts.map((p) => tx`\(${fmt(p.value, 2)}\)`).join(', ') : T(tx`two circles, at \(\mp${fmt(r, 2)}\)`, tx`2 本の円周、\(\mp${fmt(r, 2)}\)`);
      let note;
      if (!Cr.morse) note = T(tx`At \(\beta=0\) the torus lies flat and the height has two whole circles of critical points, at \(z=\pm r\). The Hessian is degenerate along them, so \(f\) is not a Morse function, and the water jumps from nothing straight to an annulus at \(c=-r\). Tilt the torus by any angle and the circles break into four nondegenerate points.`, tx`\(\beta=0\) ではトーラスは寝ていて、高さには \(z=\pm r\) に臨界点の円周がまるごと 2 本あります。その上でヘッセ行列は退化しているので、\(f\) はモース関数ではありません。水位が \(c=-r\) を越えると、何もない状態からいきなり円環になります。トーラスを少しでも傾けると、円周は非退化な 4 点に分かれます。`);
      else if (kind === 0) note = T(tx`Below the lowest point the sublevel set is empty. Raise the water: nothing happens until \(c\) reaches the minimum at \(${fmt(Cr.pts[0].value, 2)}\).`, tx`最も低い点より下では、劣位集合は空です。水位を上げてください。\(c\) が \(${fmt(Cr.pts[0].value, 2)}\) の極小点に達するまでは何も起こりません。`);
      else if (kind === 1) note = T(tx`The minimum (index 0) was passed: a 0-handle \(D^0\times D^2\), a disc, was born. Between critical levels the gradient flow pushes \(M^{c'}\) down onto \(M^c\), so the disc only grows by a collar.`, tx`極小点（指数 0）を越えました。0 ハンドル \(D^0\times D^2\)、つまり円板が生まれました。臨界レベルのあいだでは勾配流が \(M^{c'}\) を \(M^c\) へ押し戻すので、円板は縁が広がるだけです。`);
      else if (kind === 2 && tie) note = T(tx`Both saddles sit at the same height, because \(R\sin\beta=r\). The function is still Morse, but two 1-handles are attached at the same moment, and \(b_1\) jumps from 0 to 2.`, tx`\(R\sin\beta=r\) なので、二つの鞍点がちょうど同じ高さにあります。関数はモースのままですが、1 ハンドルが二つ同時に付き、\(b_1\) は 0 から 2 へ跳びます。`);
      else if (kind === 2) note = T(tx`Passing a saddle (index 1) attached a 1-handle \(D^1\times D^1\), a strip glued to the boundary along its two ends: the disc became an annulus, and \(b_1\) went from 0 to 1.`, tx`鞍点（指数 1）を越えると、1 ハンドル \(D^1\times D^1\)、つまり両端で境界に貼り付く帯が付きました。円板は円環になり、\(b_1\) は 0 から 1 になりました。`);
      else if (kind === 3) note = T(tx`The second saddle attached another strip, now joining the two boundary circles of the annulus: the result is a torus with one disc removed, \(b_1=2\), with a single boundary circle left.`, tx`二つ目の鞍点でもう一本の帯が、今度は円環の二つの境界円をつなぐように付きました。結果は円板を一つ取り除いたトーラスで、\(b_1=2\)、残る境界円は一つです。`);
      else note = T(tx`The maximum (index 2) capped the last boundary circle with a 2-handle \(D^2\times D^0\): the torus is complete. One handle of each index 0, 1, 1, 2 gives \(\chi=1-2+1=0\).`, tx`極大点（指数 2）が 2 ハンドル \(D^2\times D^0\) で最後の境界円にふたをしました。トーラスの完成です。指数 0, 1, 1, 2 のハンドルが一つずつで、\(\chi=1-2+1=0\) です。`);
      ctx.readout([
        { k: T(tx`level \(c\)`, tx`水位 \(c\)`), v: tx`\(${fmt(c, 2)}\)` },
        { k: T(tx`\(M^c\) is`, tx`\(M^c\) は`), v: T(...SUB[kind]), tone: 'key' },
        { k: tx`\((b_0,b_1,b_2)\)`, v: tx`\((${pred.join(',')})\)` },
        { k: T('on the mesh', 'メッシュ上'), v: tx`\(\chi=${at.V}-${at.E}+${at.F}=${at.chi}\)`, tone: at.chi === pred[0] - pred[1] + pred[2] ? 'good' : 'warn' },
        ...(Cr.morse ? [{ k: tx`\(\sum_{f(p)\le c}(-1)^{\lambda(p)}\)`, v: tx`\(${sum}\)` }] : []),
        { k: T('critical values', '臨界値'), v: critText },
      ], note);

      const drawFlat = () => {
        st.v3.replaceChildren();
        const ff = L.fig(st.v3, { x: [0, TAU], y: [0, TAU], equal: true, maxH: 480, xlabel: tx`\(u\)`, ylabel: tx`\(v\)`, ticksX: [[0, '0'], [PI, 'π'], [TAU, '2π']], ticksY: [[0, '0'], [PI, 'π'], [TAU, '2π']] });
        ff.raster((uu, ww) => clamp((torusF(uu, ww, r, beta) - c) / 2.4, -1, 1) * 0.85, { cmap: 'div' });
        for (const ln of contour(st.val, NU, NV, c, true, true)) {
          let seg = [];
          for (const [ii, jj] of ln) { const q = [(TAU * ii) / NU, (TAU * jj) / NV]; if (seg.length && Math.hypot(q[0] - seg[seg.length - 1][0], q[1] - seg[seg.length - 1][1]) > 1) { ff.line(seg, { c: 'ink', w: 2.4 }); seg = []; } seg.push(q); }
          if (seg.length > 1) ff.line(seg, { c: 'ink', w: 2.4 });
        }
        const wrap = (a) => ((a % TAU) + TAU) % TAU;
        if (Cr.morse) for (const p of Cr.pts) { ff.dot(wrap(p.u), wrap(p.v), { c: 'hl', r: 6, layer: 'main' }); ff.text(wrap(p.u), wrap(p.v), tx`\(\lambda=${p.index}\)`, { dy: -12, small: true, layer: 'main' }); }
        else for (const q of Cr.circles) ff.line([[0, wrap(q.v)], [TAU, wrap(q.v)]], { c: 'hl', w: 3 });
        L.setText(st.cap1, T(tx`The torus cut open into the square \(0\le u,v<2\pi\) (opposite sides are glued). The colour is \(f-c\): cool below the water, warm above. The dark curve is the waterline \(f=c\), the gold points are the critical points.`, tx`トーラスを切り開いた正方形 \(0\le u,v<2\pi\) です（向かい合う辺は貼り合わされています）。色は \(f-c\) で、水面より下は寒色、上は暖色です。濃い曲線は水際 \(f=c\)、金色の点は臨界点です。`));
      };

      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.96, maxH: 600, camera: [4.0, -14.2, 3.3], target: [0.75, 0, 0], fov: 32,
        label: T('3D torus with a water level. Drag to rotate, drag the gold handle on the pole to move the water.', '水位のある 3D のトーラス。ドラッグで回転、ポールの金色のハンドルをドラッグすると水位が動きます。'),
        init(S) {
          st.flat = false; st.S = S;
          st.colBelow = S.colour('c1').clone(); st.colAbove = S.colour('plate').clone().lerp(S.colour('ink'), 0.13);
          const cur = st.cur;
          st.colourFn = (uu, ww, p) => (p[2] <= st.cur.c ? st.colBelow : st.colAbove);
          st.torus = S.surface((uu, ww) => torusPt(uu, ww, cur.r, cur.beta), { u: [0, TAU], v: [0, TAU], nu: NU, nv: NV, c: 'c1', rough: 0.34, coat: 0.5, coatRough: 0.2, colour: st.colourFn });
          st.water = S.disc([0, 0, cur.c], [0, 0, 1], WR, { c: 'c1', opacity: 0.16, rough: 0.08, coat: 0 });
          st.waterRim = S.lines([], { c: 'c1', opacity: 0.75, w: 1.6 });
          st.wtubes = [0, 1, 2, 3, 4, 5].map(() => S.tube([[0, 0, -60], [0, 0.01, -60]], { r: 0.026, c: 'ink', rough: 0.4 }));
          st.cpts = S.points([[0, 0, -60], [0, 0, -60], [0, 0, -60], [0, 0, -60]], { c: 'hl', r: 0.11, max: 4, glow: 0.3 });
          st.ticks = S.points([[0, 0, -60], [0, 0, -60], [0, 0, -60], [0, 0, -60]], { c: 'hl', r: 0.055, max: 4, glow: 0.2 });
          st.circ = [0, 1].map(() => S.tube([[0, 0, -60], [0, 0.01, -60]], { r: 0.05, c: 'hl', glow: 0.3 }));
          st.labs = [0, 1, 2, 3].map(() => S.label('', [0, 0, -60], { small: true }));
          for (const lb of st.labs) Object.assign(lb.el.style, { background: 'color-mix(in srgb, var(--lab-plate, #fff) 80%, transparent)', padding: '0 4px', borderRadius: '3px' });
          st.pole = S.tube([[XP, 0, -ZM], [XP, 0, ZM]], { r: 0.022, c: 'muted' });
          st.hdl = S.handle([XP, 0, cur.c], { c: 'hl', r: 0.13, facing: true, label: tx`\(c\)`, onDrag: (q) => { const cc = clamp(snap2(q.z), -ZM, ZM); ctx.set('c', cc); return [XP, 0, cc]; } });
          st.first3d = true;
        },
        update(S) {
          const cur = st.cur, far = [0, 0, -60];
          st.torus.update((uu, ww) => torusPt(uu, ww, cur.r, cur.beta), st.colourFn);
          st.water.position.z = cur.c;
          st.waterRim.update(lin(0, TAU, 96).slice(1).map((a) => { const b = a - TAU / 96; return [[WR * Math.cos(b), WR * Math.sin(b), cur.c], [WR * Math.cos(a), WR * Math.sin(a), cur.c]]; }));
          const loops = contour(st.val, NU, NV, cur.c, true, true).filter((ln) => ln.length > 2);
          st.wtubes.forEach((tb, i) => { const ln = loops[i]; if (ln) tb.update(ln.map(([ii, jj]) => torusUV(cur.r, cur.beta, ii, jj, 0.012))); else { tb.update([]); } });
          const C = cur.Cr;
          if (C.morse) {
            st.cpts.update(C.pts.map((p) => p.p)); st.ticks.update(C.pts.map((p) => [XP, 0, p.value]));
            st.circ.forEach((t) => { t.visible = false; });
            C.pts.forEach((p, i) => st.labs[i].set(p.p, T(tx`${IDX[p.index][0]}, \(\lambda=${p.index}\)`, tx`${IDX[p.index][1]}、\(\lambda=${p.index}\)`)).show(true));
          } else {
            st.cpts.update([far, far, far, far]); st.ticks.update(C.circles.map((q) => [XP, 0, q.value]));
            C.circles.forEach((q, i) => { st.circ[i].update(lin(0, TAU, 120).map((uu) => torusPt(uu, q.v, cur.r, 0))); st.circ[i].visible = true; });
            C.circles.forEach((q, i) => st.labs[i].set(torusPt(-PI / 2, q.v, cur.r, 0), (q.index === 0 ? T('circle of minima (degenerate)', '極小点の円周（退化）') : T('circle of maxima (degenerate)', '極大点の円周（退化）'))).show(true));
            st.labs[2].show(false); st.labs[3].show(false);
          }
          st.hdl.at([XP, 0, cur.c]);
          if (st.first3d) { st.first3d = false; S.fitStage(); }
          S.invalidate();
        },
        fallback() { st.flat = true; drawFlat(); },
      });
      if (st.flat) drawFlat();
    },
  };

  /* ================= 2. critical points of a landscape on the plane ================= */
  const IDX_COL = ['c3', 'c2', 'c4'];
  const gridVals = (fs, n) => { const R = LS.R, val = new Float64Array(n * n); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) val[i * n + j] = landF(fs, -R + (2 * R * i) / (n - 1), -R + (2 * R * j) / (n - 1)); return val; };
  // a step function of c sampled at cs, drawn with x = c and y = value + dy
  const stairX = (cs, vals, dy) => {
    const pts = [[cs[0], vals[0] + dy]];
    for (let k = 1; k < cs.length; k++) if (vals[k] !== vals[k - 1]) pts.push([cs[k], vals[k - 1] + dy], [cs[k], vals[k] + dy]);
    pts.push([cs[cs.length - 1], vals[vals.length - 1] + dy]);
    return pts;
  };
  D['morse-landscape'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const pi = clamp(Math.round(v.preset), 0, 2);
      if (st.preset !== pi || !st.feats) { st.preset = pi; st.feats = PRESETS[pi].feats.map((q) => q.slice()); }
      const featsAt = (amp) => st.feats.map((q, i) => (i ? q : [q[0], q[1], amp]));
      const feats = featsAt(v.amp), lev = snap2(v.lev), R = LS.R, W = 4.15;
      const crit = landCrit(feats), cnt = counts(crit), Fl = landFiltration(feats, 121), at = filtAt(Fl, lev), ms = morseSum(crit, lev);
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The landscape \(f=k\,|p|^2+\sum_i a_i\,e^{-|p-c_i|^2/2s^2}\) on the disc \(D\) of radius 4 (dashed), coloured by \(f-c\): cool below the level \(c\), warm above. Thin lines are contours, the dark line is the level \(f=c\), and the dashed orange curves are the levels through the saddles, where a contour pinches into a figure eight. Drag the gold handles to move the hills and pits.`, tx`地形 \(f=k\,|p|^2+\sum_i a_i\,e^{-|p-c_i|^2/2s^2}\) を半径 4 の円板 \(D\)（破線）の上に描き、\(f-c\) で色を付けています。水位 \(c\) より下は寒色、上は暖色です。細い線は等高線、濃い線は等位線 \(f=c\)、オレンジの破線は鞍点を通る等位線で、そこでは等高線がくびれて 8 の字になります。金色のハンドルをドラッグすると山や窪地が動きます。`));
      const g1 = L.h('div', '', c1), ah = L.h('div', '', c1);
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The topology of \(\{f\le c\}\cap D\) against \(c\), counted on a grid: pieces \(b_0\), holes \(b_1\) and \(\chi=b_0-b_1\). The dashed staircase adds \(+1\) at each minimum and maximum and \(-1\) at each saddle (the ticks along the bottom), and it lies on \(\chi\) all the way. Drag the gold handle to move the level.`, tx`\(c\) に対する \(\{f\le c\}\cap D\) の位相を格子の上で数えたものです。連結成分の数 \(b_0\)、穴の数 \(b_1\)、そして \(\chi=b_0-b_1\) です。破線の階段は極小点と極大点で \(+1\)、鞍点で \(-1\) ずつ変わり（下端の目盛り）、ずっと \(\chi\) に重なっています。金色のハンドルをドラッグすると水位が動きます。`));
      const g2 = L.h('div', '', c2), leg = L.h('div', '', ctx.host);

      const f = L.fig(g1, { x: [-W, W], y: [-W, W], equal: true, maxH: 470, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
      const paint = (fs, lv, res) => f.raster((x, y) => { const s = landF(fs, x, y) - lv; return s < 0 ? -Math.min(1, Math.sqrt(-s / 1.2)) * 0.85 : Math.min(1, Math.sqrt(s / 2.4)) * 0.42; }, { cmap: 'div', res });
      const n = Fl.n, toXY = ([i, j]) => [-R + (2 * R * i) / (n - 1), -R + (2 * R * j) / (n - 1)];
      const drawContours = (fs, val, nn, cr, lv) => {
        const xy = ([i, j]) => [-R + (2 * R * i) / (nn - 1), -R + (2 * R * j) / (nn - 1)];
        let lo = Infinity, hi = -Infinity; for (const z of val) { if (z < lo) lo = z; if (z > hi) hi = z; }
        for (let c = Math.ceil(lo / 0.25) * 0.25; c < hi; c += 0.25) for (const ln of contour(val, nn, nn, c, false, false)) f.line(ln.map(xy), { c: 'muted', w: 0.8, op: 0.55, layer: 'under' });
        for (const p of cr.filter((q) => q.index === 1)) for (const ln of contour(val, nn, nn, p.value, false, false)) f.line(ln.map(xy), { c: 'c2', w: 1.4, dash: '5 4', layer: 'under' });
        for (const ln of contour(val, nn, nn, lv, false, false)) f.line(ln.map(xy), { c: 'ink', w: 2.4, layer: 'under' });
      };
      const drawMarks = (cr) => { f.clear('over'); for (const p of cr) f.dot(p.x, p.y, { c: IDX_COL[p.index], r: 5.5, layer: 'over' }); };
      paint(feats, lev);
      drawContours(feats, Fl.val, n, crit, lev);
      f.circle(0, 0, R, { c: 'muted', w: 1.3, dash: '3 4' });
      drawMarks(crit);
      st.feats.forEach((q, i) => f.handle(q[0], q[1], { c: 'hl', r: 6, label: T(`hill or pit ${i + 1}`, `山または窪地 ${i + 1}`), bounds: [-LS.B, LS.B, -LS.B, LS.B], onDrag: (x, y) => {
        const m = Math.hypot(x, y), s = m > LS.B ? LS.B / m : 1;
        st.feats[i][0] = Math.round(x * s * 20) / 20; st.feats[i][1] = Math.round(y * s * 20) / 20; ctx.redraw();
      } }));

      // the sweep: the height of the first hill runs from -1.5 to 1.5, and critical points are born and die in pairs
      st.anim = L.animator(ah, (dt, t, lab) => {
        const fr = Math.min(1, t / 9);
        if (fr >= 1) { paint(feats, lev); f.clear('under'); drawContours(feats, Fl.val, n, crit, lev); drawMarks(crit); lab.textContent = T(`a₁ = ${fmt(v.amp, 2)}`, `a₁ = ${fmt(v.amp, 2)}`); return false; }
        const amp = -1.5 + 3 * fr, fs = featsAt(amp), cr = landCrit(fs, 26), k = counts(cr);
        paint(fs, lev, 5); f.clear('under');
        const gv = gridVals(fs, 61); for (const ln of contour(gv, 61, 61, lev, false, false)) f.line(ln.map(([i, j]) => [-R + (2 * R * i) / 60, -R + (2 * R * j) / 60]), { c: 'ink', w: 2.2, layer: 'under' });
        drawMarks(cr);
        lab.textContent = T(`a₁ = ${amp.toFixed(2)}: ${k[0]} min − ${k[1]} saddle + ${k[2]} max = ${k[0] - k[1] + k[2]}`, `a₁ = ${amp.toFixed(2)}：極小 ${k[0]} − 鞍点 ${k[1]} + 極大 ${k[2]} = ${k[0] - k[1] + k[2]}`);
        return true;
      }, { autoplay: false, once: true, initialT: 99, playLabel: T('Sweep the height a₁', '高さ a₁ を動かす') });

      // the topology of the sublevel sets
      const cLo = Fl.lv[0] - 0.15, cHi = Fl.lv[Fl.N - 1] + 0.1, cs = lin(cLo, cHi, 520), A = cs.map((cc) => filtAt(Fl, cc));
      const yHi = Math.max(2, ...A.map((a) => Math.max(a.b0, a.b1))) + 0.8, yLo = Math.min(-1, ...A.map((a) => a.chi)) - 0.8;
      const fp = L.fig(g2, { x: [cLo, cHi], y: [yLo, yHi], aspect: 0.92, maxH: 470, xlabel: T(tx`level \(c\)`, tx`水位 \(c\)`), ylabel: T('count', '個数') });
      for (const p of crit) fp.seg([p.value, yLo], [p.value, yLo + 0.45], { c: IDX_COL[p.index], w: 2.4 });
      fp.line(stairX(cs, A.map((a) => a.b0), 0.07), { c: 'c3', w: 2.2 });
      fp.line(stairX(cs, A.map((a) => a.b1), -0.07), { c: 'c4', w: 2.2 });
      fp.line(stairX(cs, A.map((a) => a.chi), 0), { c: 'c1', w: 3 });
      fp.line(stairX(cs, cs.map((cc) => morseSum(crit, cc)), 0), { c: 'c2', w: 1.8, dash: '5 4' });
      fp.vline(lev, { c: 'hl', w: 2 });
      fp.handle(clamp(lev, cLo, cHi), yHi - 0.4, { c: 'hl', axis: 'x', label: T('level c', '水位 c'), bounds: [cLo, cHi, yLo, yHi], onDrag: (x) => ctx.set('lev', clamp(snap2(x), -1.6, 2.6)) });

      L.legend(leg, [{ c: 'c3', kind: 'dot', label: T('minimum (index 0)', '極小点（指数 0）') }, { c: 'c2', kind: 'dot', label: T('saddle (index 1)', '鞍点（指数 1）') }, { c: 'c4', kind: 'dot', label: T('maximum (index 2)', '極大点（指数 2）') }, { c: 'ink', label: T(tx`level \(f=c\)`, tx`等位線 \(f=c\)`) }, { c: 'c3', label: tx`\(b_0\)` }, { c: 'c4', label: tx`\(b_1\)` }, { c: 'c1', label: tx`\(\chi=b_0-b_1\)` }, { c: 'c2', dash: true, label: tx`\(\sum_{f(p)\le c}(-1)^{\lambda(p)}\)` }]);
      const minDet = crit.length ? Math.min(...crit.map((p) => Math.abs(p.det))) : 1;
      const note = minDet < 0.06
        ? T(tx`Two critical points are about to meet: the Hessian determinant \(\det H=${fmt(minDet, 3)}\) is almost zero. When it reaches zero they merge into one degenerate point, the cusp \(x^3+y^2\), and then both vanish. Pairs are born and die this way, a saddle with an extremum, so the alternating count never changes.`, tx`二つの臨界点がまさに出会おうとしています。ヘッセ行列式 \(\det H=${fmt(minDet, 3)}\) がほぼ 0 です。0 になると二つは一つの退化した点、尖点 \(x^3+y^2\) に合体し、その後どちらも消えます。臨界点はこのように鞍点と極値の対で生まれ、消えるので、交代和は決して変わりません。`)
        : T(tx`Each minimum starts a new piece of \(\{f\le c\}\), each saddle either joins two pieces or closes a loop around a hill, and each maximum fills in a hole. So \(\chi=b_0-b_1\) goes up by 1 at minima and maxima and down by 1 at saddles, and at the top it is \(\chi(D)=1\).`, tx`極小点ごとに \(\{f\le c\}\) の新しい成分が生まれ、鞍点ごとに二つの成分がつながるか、丘を囲むループが閉じ、極大点ごとに穴が一つふさがります。したがって \(\chi=b_0-b_1\) は極小点と極大点で 1 増え、鞍点で 1 減り、いちばん上では \(\chi(D)=1\) になります。`);
      ctx.readout([
        { k: T('minima, saddles, maxima', '極小点、鞍点、極大点'), v: tx`\(${cnt[0]},\ ${cnt[1]},\ ${cnt[2]}\)` },
        { k: T('alternating count', '交代和'), v: tx`\(${cnt[0]}-${cnt[1]}+${cnt[2]}=${cnt[0] - cnt[1] + cnt[2]}=\chi(D)\)`, tone: cnt[0] - cnt[1] + cnt[2] === 1 ? 'good' : 'warn' },
        { k: T(tx`\(\{f\le ${fmt(lev, 2)}\}\cap D\)`, tx`\(\{f\le ${fmt(lev, 2)}\}\cap D\)`), v: tx`\(b_0=${at.b0},\ b_1=${at.b1},\ \chi=${at.chi}\)`, tone: 'key' },
        { k: tx`\(\sum_{f(p)\le c}(-1)^{\lambda(p)}\)`, v: tx`\(${ms}\)` },
        { k: T(tx`smallest \(|\det H|\)`, tx`最小の \(|\det H|\)`), v: tx`\(${fmt(minDet, 3)}\)`, tone: minDet < 0.06 ? 'warn' : undefined },
      ], note);
    },
  };

  /* ================= 3. gradient flow and the Morse complex on the flat torus ================= */
  const r2 = (x) => Math.round(x * 100) / 100;
  // split a path on the unit torus where it crosses an edge, so it can be drawn inside the square
  const wrapSplit = (pts) => {
    const out = []; let cur = [];
    for (const [x, y] of pts) {
      const q = [x - Math.floor(x), y - Math.floor(y)];
      if (cur.length) { const p = cur[cur.length - 1]; if (Math.abs(q[0] - p[0]) > 0.5 || Math.abs(q[1] - p[1]) > 0.5) { out.push(cur); cur = []; } }
      cur.push(q);
    }
    if (cur.length > 1) out.push(cur);
    return out;
  };
  const copies = (x, y) => { const out = []; for (const dx of [-1, 0, 1]) for (const dy of [-1, 0, 1]) { const a = x + dx, b = y + dy; if (a > -0.012 && a < 1.012 && b > -0.012 && b < 1.012) out.push([a, b]); } return out; };
  D['morse-complex'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const P = { a: v.a, h: v.h, bx: v.bx, by: v.by }, mc = morseComplex(P), crit = mc.crit;
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`\(f=\cos 2\pi x+a\cos 2\pi y+h\,e^{\kappa(\cos 2\pi(x-x_0)+\cos 2\pi(y-y_0)-2)}\) on the torus: the square with opposite sides glued (arrows). From every saddle two flow lines run down to minima (teal) and two run up to maxima (violet); the arrows point downhill, the direction of the flow of \(-\nabla f\). Drag the gold handle to move the bump at \((x_0,y_0)\).`, tx`トーラス上の \(f=\cos 2\pi x+a\cos 2\pi y+h\,e^{\kappa(\cos 2\pi(x-x_0)+\cos 2\pi(y-y_0)-2)}\) です。トーラスは向かい合う辺を貼り合わせた正方形（矢印）です。各鞍点から 2 本の流線が極小点へ下り（青緑）、2 本が極大点へ上ります（紫）。矢印は下り坂の向き、つまり \(-\nabla f\) の流れの向きです。金色のハンドルをドラッグすると \((x_0,y_0)\) のこぶが動きます。`));
      const g1 = L.h('div', '', c1), ah = L.h('div', '', c1);
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The Morse complex. Each critical point of index \(k\) is a generator of \(C_k\). An edge carries the number of flow lines between two critical points; mod 2 an even number is \(0\) (dashed) and an odd number is \(1\) (solid). These numbers are the boundary maps \(\partial_2\) and \(\partial_1\).`, tx`モース複体です。指数 \(k\) の臨界点が一つずつ \(C_k\) の生成元になります。辺には二つの臨界点を結ぶ流線の本数を書いてあります。mod 2 では偶数は \(0\)（破線）、奇数は \(1\)（実線）です。この数が境界写像 \(\partial_2\) と \(\partial_1\) です。`));
      const g2 = L.h('div', '', c2), leg = L.h('div', '', ctx.host);

      const vals = crit.map((c) => c.value), vmin = Math.min(...vals), vmax = Math.max(...vals);
      const f = L.fig(g1, { x: [0, 1], y: [0, 1], equal: true, maxH: 470, xlabel: tx`\(x\)`, ylabel: tx`\(y\)`, ticksX: [[0, '0'], [0.5, '1/2'], [1, '1']], ticksY: [[0, '0'], [0.5, '1/2'], [1, '1']] });
      f.raster((x, y) => clamp((ftF(P, x, y) - vmin) / (vmax - vmin), 0, 1) * 0.92 + 0.04, { cmap: 'seq' });
      const NG = 100, gv = new Float64Array(NG * NG);
      for (let i = 0; i < NG; i++) for (let j = 0; j < NG; j++) gv[i * NG + j] = ftF(P, i / NG, j / NG);
      for (let k = 1; k < 12; k++) for (const ln of contour(gv, NG, NG, vmin + ((vmax - vmin) * k) / 12, true, true)) for (const seg of wrapSplit(ln.map(([i, j]) => [i / NG, j / NG]))) f.line(seg, { c: 'muted', w: 0.8, op: 0.5, layer: 'under' });
      // glued edges
      for (const y of [0, 1]) f.arrow([0.45, y], [0.55, y], { c: 'ink', w: 1.6 });
      for (const x of [0, 1]) { f.arrow([x, 0.4], [x, 0.48], { c: 'ink', w: 1.6 }); f.arrow([x, 0.47], [x, 0.55], { c: 'ink', w: 1.6 }); }
      const drawFlows = (fr) => {
        f.clear('main');
        for (const fl of mc.flows) {
          const m = Math.max(2, Math.round(fl.pts.length * fr)), pts = fl.pts.slice(0, m), col = fl.kind === 'up' ? 'c4' : 'c3';
          for (const seg of wrapSplit(pts)) f.line(seg, { c: col, w: 2.2 });
          if (fr >= 1 && fl.pts.length > 30) {
            const k = Math.floor(fl.pts.length * 0.5), a = fl.pts[k], b = fl.pts[k + (fl.kind === 'up' ? -6 : 6)];
            const s = Math.floor(Math.min(a[0], b[0])), t = Math.floor(Math.min(a[1], b[1]));
            if (Math.floor(Math.max(a[0], b[0])) === s && Math.floor(Math.max(a[1], b[1])) === t) f.arrow([a[0] - s, a[1] - t], [b[0] - s, b[1] - t], { c: col, w: 2.2 });
          }
        }
      };
      drawFlows(1);
      for (const c of crit) for (const [x, y] of copies(c.x, c.y)) {
        f.dot(x, y, { c: IDX_COL[c.index], r: 6 });
      }
      for (const c of crit) { const x = c.x, y = c.y; f.text(x, y, tx`\(${c.name}\)`, { anchor: x > 0.86 ? 'end' : 'start', dx: x > 0.86 ? -9 : 9, dy: y > 0.9 ? 18 : -9, small: true }); }
      f.handle(P.bx, P.by, { c: 'hl', label: T('centre of the bump', 'こぶの中心'), bounds: [0, 1, 0, 1], onDrag: (x, y) => { ctx.set('bx', r2(x), true); ctx.set('by', r2(y)); } });
      st.anim = L.animator(ah, (dt, t, lab) => {
        const fr = Math.min(1, t / 4);
        drawFlows(fr);
        if (fr >= 1) { lab.textContent = T(`${mc.flows.length} flow lines`, `流線 ${mc.flows.length} 本`); return false; }
        lab.textContent = T('flowing out of the saddles', '鞍点から流れ出しています');
        return true;
      }, { autoplay: false, once: true, initialT: 99, playLabel: T('Run the flow', '流れを走らせる') });

      // the complex as a diagram
      const fd = L.fig(g2, { x: [0, 1], y: [0, 1], aspect: 0.92, maxH: 470, axes: false, grid: false });
      const rowY = [0.12, 0.5, 0.88], pos = new Map();
      for (let k = 0; k < 3; k++) {
        const list = mc.C[k], nk = list.length;
        list.forEach((c, i) => pos.set(c, [0.3 + (0.62 * (i + 0.5)) / Math.max(1, nk), rowY[k]]));
        fd.text(0.02, rowY[k], nk === 1 ? tx`\(C_${k}\cong\mathbb Z_2\)` : nk ? tx`\(C_${k}\cong\mathbb Z_2^{${nk}}\)` : tx`\(C_${k}=0\)`, { anchor: 'start', dy: 5 });
      }
      const edge = (a, b, cnt) => {
        const A = pos.get(a), B = pos.get(b), odd = cnt % 2 === 1;
        fd.seg(A, B, { c: odd ? 'ink' : 'muted', w: odd ? 2.4 : 1.6, dash: odd ? false : '5 4' });
        const t = 0.42, mx = A[0] + (B[0] - A[0]) * t, my = A[1] + (B[1] - A[1]) * t;
        fd.circle(mx, my, 0.032, { c: odd ? 'ink' : 'muted', w: 1.2, fill: 'plate', fo: 1, layer: 'over' });
        fd.text(mx, my, String(cnt), { dy: 5, small: true, layer: 'over' });
      };
      mc.C[1].forEach((q, i) => mc.C[2].forEach((p, j) => { if (mc.d2[i][j]) edge(p, q, mc.d2[i][j]); }));
      mc.C[0].forEach((m, i) => mc.C[1].forEach((q, j) => { if (mc.d1[i][j]) edge(q, m, mc.d1[i][j]); }));
      for (const [c, [x, y]] of pos) { fd.dot(x, y, { c: IDX_COL[c.index], r: 9 }); fd.text(x, y, tx`\(${c.name}\)`, { dy: c.index === 0 ? 26 : -15 }); }

      L.legend(leg, [{ c: 'c3', kind: 'dot', label: T('minimum', '極小点') }, { c: 'c2', kind: 'dot', label: T('saddle', '鞍点') }, { c: 'c4', kind: 'dot', label: T('maximum', '極大点') }, { c: 'c3', label: T('flow line from a saddle down to a minimum', '鞍点から極小点へ下る流線') }, { c: 'c4', label: T('flow line from a maximum down to a saddle', '極大点から鞍点へ下る流線') }, { c: 'ink', label: T('odd count: coefficient 1', '本数が奇数：係数 1') }, { c: 'muted', dash: true, label: T('even count: coefficient 0', '本数が偶数：係数 0') }]);
      const [n0, n1, n2] = mc.n, [b0, b1, b2] = mc.betti;
      const matTeX = (A) => (A.length && A[0].length ? tx`\begin{pmatrix}${A.map((r) => r.map((x) => x % 2).join('&')).join('\\\\')}\end{pmatrix}` : '0');
      const ok = mc.complete && b0 === 1 && b1 === 2 && b2 === 1;
      ctx.readout([
        { k: tx`\((n_0,n_1,n_2)\)`, v: tx`\((${n0},${n1},${n2})\)` },
        { k: tx`\(\partial_2\ \text{mod}\ 2\)`, v: tx`\(${matTeX(mc.d2)}\)` },
        { k: tx`\(\partial_1\ \text{mod}\ 2\)`, v: tx`\(${matTeX(mc.d1)}\)` },
        { k: T('ranks', '階数'), v: tx`\(\operatorname{rk}\partial_2=${mc.rk2},\ \operatorname{rk}\partial_1=${mc.rk1}\)` },
        { k: tx`\((b_0,b_1,b_2)\)`, v: tx`\((${b0},${b1},${b2})\)`, tone: ok ? 'good' : 'warn' },
        { k: T('Morse inequalities', 'モースの不等式'), v: tx`\(n_k\ge b_k,\ \ n_1-n_0\ge b_1-b_0,\ \ ${n0}-${n1}+${n2}=${b0 - b1 + b2}\)` },
      ], !mc.complete ? T('A flow line did not reach a critical point: move the bump slightly.', '流線が臨界点に届きませんでした。こぶを少し動かしてください。')
        : mc.near ? T('A flow line passes very close to another saddle: the function is nearly not Morse–Smale, and a small move of the bump can change which counts are odd. The homology does not change.', '流線が別の鞍点のすぐ近くを通っています。関数はモース・スメールでなくなる寸前で、こぶを少し動かすとどの本数が奇数かが変わり得ます。ホモロジーは変わりません。')
          : n1 > 2 ? T(tx`There are ${n0 + n1 + n2} critical points, more than the \(1+2+1\) the torus needs. The extra ones come in a pair joined by exactly one flow line, so \(\partial\) pairs them off, and the homology is still that of the torus.`, tx`臨界点は ${n0 + n1 + n2} 個あり、トーラスに必要な \(1+2+1\) 個より多くなっています。余分な点は流線がちょうど 1 本だけ結ぶ対になっていて、\(\partial\) がそれらを打ち消し合わせるので、ホモロジーはやはりトーラスのものです。`)
            : T(tx`The minimum number of critical points: one minimum, two saddles, one maximum. Every count is 2, so both boundary maps vanish mod 2 and \(H_*=C_*\): \((1,2,1)\), the homology of the torus.`, tx`臨界点の数が最小の場合です。極小点 1、鞍点 2、極大点 1 です。本数はどれも 2 なので、二つの境界写像は mod 2 でどちらも 0 になり、\(H_*=C_*\)、つまりトーラスのホモロジー \((1,2,1)\) です。`));
    },
  };
})();
