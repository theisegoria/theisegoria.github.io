'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = window.LabDefs = window.LabDefs || {};
  const PI = Math.PI, TAU = 2 * PI, tx = String.raw;

  /* ---------- models (pure, checked by verify.cjs) ---------- */
  const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = (a) => Math.hypot(a[0], a[1], a[2]);
  const unit = (a) => { const n = norm(a) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const sc = (a, s) => [a[0] * s, a[1] * s, a[2] * s];

  /* 1. Buffon. Boards of width 1, seams on the lines x = integer. A shape is a polyline of total length 1, centered. */
  const polyLen = (P) => { let s = 0; for (let i = 1; i < P.length; i++) s += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return s; };
  const normalize = (P) => {       // length 1, center of mass of the wire at the origin
    const len = polyLen(P); let cx = 0, cy = 0;
    for (let i = 1; i < P.length; i++) { const w = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) / len; cx += w * (P[i][0] + P[i - 1][0]) / 2; cy += w * (P[i][1] + P[i - 1][1]) / 2; }
    return P.map((p) => [(p[0] - cx) / len, (p[1] - cy) / len]);
  };
  const SHAPES = [
    normalize([[-0.5, 0], [0.5, 0]]),
    normalize([[0.5 * Math.cos(0.62), 0.5 * Math.sin(0.62)], [0, 0], [0.5 * Math.cos(0.62), -0.5 * Math.sin(0.62)]]),
    (() => { const P = [[0, 0]], N = 40; let x = 0, y = 0; for (let i = 0; i < N; i++) { const s = (i + 0.5) / N, a = 1.75 * Math.sin(TAU * 1.5 * s + 0.35) * (1 - 0.25 * s); x += Math.cos(a) / N; y += Math.sin(a) / N; P.push([x, y]); } return normalize(P); })(),
    normalize(Array.from({ length: 49 }, (_, i) => [Math.cos(TAU * i / 48), Math.sin(TAU * i / 48)])),
  ];
  // points where the shape, enlarged to length l, turned by th and centered at (x, y), crosses a seam
  function crossings(shape, l, x, y, th) {
    const out = [];
    if (shape === 3) {             // the ring exactly: each seam closer than its radius is met twice
      const r = l / TAU;
      for (let k = Math.ceil(x - r); k < x + r; k++) { const h = Math.sqrt(Math.max(0, r * r - (k - x) ** 2)); if (h > 0) out.push([k, y - h], [k, y + h]); }
      return out;
    }
    const P = SHAPES[shape], c = Math.cos(th) * l, s = Math.sin(th) * l;
    let px = x + c * P[0][0] - s * P[0][1], py = y + s * P[0][0] + c * P[0][1];
    for (let i = 1; i < P.length; i++) {
      const qx = x + c * P[i][0] - s * P[i][1], qy = y + s * P[i][0] + c * P[i][1], lo = Math.min(px, qx), hi = Math.max(px, qx);
      for (let k = Math.floor(lo) + 1; k <= hi; k++) out.push([k, py + (qy - py) * (k - px) / (qx - px)]);
      px = qx; py = qy;
    }
    return out;
  }
  const PER = 40, BX = 2.5, BY = [-1.25, 1.85];
  const throwOf = (k) => { const r = rng(0x51ed + 7919 * k); return Array.from({ length: PER }, () => [BX * (2 * r() - 1), BY[0] + (BY[1] - BY[0]) * r(), TAU * r(), r(), r()]); };
  const buffonMean = (l) => 2 * l / PI;
  function buffonRun(shape, l, K) {   // K handfuls of PER drops: counts, running mean, histogram
    const counts = new Uint8Array(K * PER), run = new Float64Array(K * PER); let s = 0, s2 = 0;
    for (let k = 0; k < K; k++) throwOf(k + 1).forEach((d, i) => { const c = crossings(shape, l, d[0], d[1], d[2]).length, j = k * PER + i; counts[j] = c; s += c; s2 += c * c; run[j] = s / (j + 1); });
    const n = K * PER, hist = []; counts.forEach((c) => { hist[c] = (hist[c] || 0) + 1; });
    return { n, sum: s, mean: s / n, sd: Math.sqrt(Math.max(0, s2 / n - (s / n) ** 2)), run, hist: Array.from(hist, (h) => (h || 0) / n) };
  }
  /* A rigid flat piece lying on the pieces under it: the lowest plane (at its center of mass) that clears every support.
     Supports are [u, v, h] about the center; by linear-programming duality the answer is a pair or triple around it. */
  function rest(sup, straight) {
    let best = { a: -Infinity, b: 0, c: 0 };
    const n = sup.length;
    if (straight) {
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const [ui, , hi] = sup[i], [uj, , hj] = sup[j]; if (ui <= 0 && uj > 0) { const b = (hj - hi) / (uj - ui), a = hi - b * ui; if (a > best.a) best = { a, b, c: 0 }; } }
      return best;
    }
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
      const [x1, y1, h1] = sup[i], [x2, y2, h2] = sup[j], [x3, y3, h3] = sup[k], det = (x2 - x1) * (y3 - y1) - (x3 - x1) * (y2 - y1);
      if (Math.abs(det) < 1e-6) continue;
      const l2 = (-x1 * (y3 - y1) + (x3 - x1) * y1) / det, l3 = (-(x2 - x1) * y1 + x1 * (y2 - y1)) / det, l1 = 1 - l2 - l3;
      if (l1 < 0 || l2 < 0 || l3 < 0) continue;
      const a = l1 * h1 + l2 * h2 + l3 * h3;
      if (a > best.a) best = { a, b: ((h2 - h1) * (y3 - y1) - (h3 - h1) * (y2 - y1)) / det, c: ((x2 - x1) * (h3 - h1) - (x3 - x1) * (h2 - h1)) / det };
    }
    return best;
  }
  function pile(shape, l, k, r) {      // the resting plane of every piece of handful k, in the order they land
    const base = shape === 2 ? SHAPES[2].filter((_, i) => i % 2 === 0) : shape === 3 ? SHAPES[3].filter((_, i) => i % 3 === 0) : SHAPES[shape];
    const items = throwOf(k).map(([x, y, th]) => { const c = Math.cos(th), s = Math.sin(th); return { x, y, th, c, s, P: base.map((p) => [x + l * (c * p[0] - s * p[1]), y + l * (s * p[0] + c * p[1])]) }; });
    const R = l * Math.max(...base.map((p) => Math.hypot(...p)));
    const zAt = (it, p) => it.pl.a + it.pl.b * ((p[0] - it.x) * it.c + (p[1] - it.y) * it.s) + it.pl.c * (-(p[0] - it.x) * it.s + (p[1] - it.y) * it.c);
    items.forEach((it, i) => {
      const sup = [], put = (p, h) => { const dx = p[0] - it.x, dy = p[1] - it.y; sup.push([dx * it.c + dy * it.s, -dx * it.s + dy * it.c, h]); };
      const step = Math.max(1, Math.floor(it.P.length / 8)); it.P.forEach((p, a) => { if (a % step === 0 || a === it.P.length - 1) put(p, r); });
      for (let j = 0; j < i; j++) {
        const o = items[j]; if (Math.hypot(o.x - it.x, o.y - it.y) > 2 * R + 2 * r) continue;
        for (let a = 1; a < it.P.length; a++) for (let b = 1; b < o.P.length; b++) {
          const p = it.P[a - 1], q = it.P[a], u = o.P[b - 1], w = o.P[b], dx = q[0] - p[0], dy = q[1] - p[1], ex = w[0] - u[0], ey = w[1] - u[1], det = dx * ey - dy * ex;
          if (Math.abs(det) > 1e-9) { const t = ((u[0] - p[0]) * ey - (u[1] - p[1]) * ex) / det, m = ((u[0] - p[0]) * dy - (u[1] - p[1]) * dx) / det; if (t >= 0 && t <= 1 && m >= 0 && m <= 1) { const g = [p[0] + t * dx, p[1] + t * dy]; put(g, zAt(o, g) + 2 * r * 1.02); continue; } }
          // no crossing, but an end lies within two radii of the other piece: it must clear it all the same
          const near = (e, s0, sx, sy) => { const t = L.clamp(((e[0] - s0[0]) * sx + (e[1] - s0[1]) * sy) / (sx * sx + sy * sy || 1), 0, 1), g = [s0[0] + t * sx, s0[1] + t * sy], d = Math.hypot(e[0] - g[0], e[1] - g[1]); return d < 2 * r ? [g, Math.sqrt(4 * r * r - d * d)] : null; };
          for (const e of [p, q]) { const m = near(e, u, ex, ey); if (m) put(e, zAt(o, m[0]) + m[1]); }
          for (const e of [u, w]) { const m = near(e, p, dx, dy); if (m) put(m[0], zAt(o, e) + m[1]); }
        }
      }
      it.pl = rest(sup, shape === 0); it.sup = sup;
    });
    return items;
  }

  /* 2. Cauchy. Solids by vertices and outward faces; the light shines down the z axis. */
  const qmul = (a, b) => [a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2], a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1], a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]];
  const qrot = (q, v) => { const u = [q[1], q[2], q[3]], t = sc(cross(u, v), 2); return add(add(v, sc(t, q[0])), cross(u, t)); };
  const qinv = (q) => [q[0], -q[1], -q[2], -q[3]];
  const qbetween = (a, b) => { const c = cross(a, b), w = 1 + dot(a, b); if (w < 1e-6) { const p = unit(Math.abs(a[0]) < 0.8 ? cross(a, [1, 0, 0]) : cross(a, [0, 1, 0])); return [0, ...p]; } const n = Math.hypot(w, ...c); return [w / n, c[0] / n, c[1] / n, c[2] / n]; };
  const qslerp = (a, b, t) => { let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], s = 1; if (d < 0) { d = -d; s = -1; } if (d > 0.9999) return a.map((x, i) => x + (s * b[i] - x) * t); const o = Math.acos(d), u = Math.sin((1 - t) * o) / Math.sin(o), w = s * Math.sin(t * o) / Math.sin(o); return a.map((x, i) => u * x + w * b[i]); };
  // a prism on a polygon in the xz plane, y from -h/2 to h/2, centered at its centroid
  const boxFaces = [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]];
  const box = (a, b, c, o = [0, 0, 0]) => ({ v: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [o[0] + (i & 4 ? a : -a) / 2, o[1] + (i & 2 ? b : -b) / 2, o[2] + (i & 1 ? c : -c) / 2]), f: boxFaces });
  const LT = 0.44, LW = 1.9, LH = 0.95;      // the L-shaped block: arm thickness, outer width, depth
  const Lc = (() => { const A1 = LW * LT, A2 = (LW - LT) * LT, x = (A1 * LW / 2 + A2 * LT / 2) / (A1 + A2); return x; })();
  const SOLIDS = [
    { S: 6 * 1.35 ** 2, convex: true, ...box(1.35, 1.35, 1.35) },
    { S: 2 * (2.1 * 1.0 + 2.1 * 0.64 + 1.0 * 0.64), convex: true, ...box(2.1, 1.0, 0.64) },
    (() => { const e = 2.15, k = e / (2 * Math.SQRT2); return { S: Math.sqrt(3) * e * e, convex: true, v: [[k, k, k], [k, -k, -k], [-k, k, -k], [-k, -k, k]], f: [[0, 1, 2], [0, 3, 1], [0, 2, 3], [1, 3, 2]] }; })(),
    (() => { const r = 0.62, h = 1.75, N = 64, v = [], f = []; for (const s of [-1, 1]) for (let i = 0; i < N; i++) v.push([r * Math.cos(TAU * i / N), r * Math.sin(TAU * i / N), s * h / 2]); for (let i = 0; i < N; i++) f.push([i, (i + 1) % N, N + (i + 1) % N, N + i]); f.push(Array.from({ length: N }, (_, i) => N - 1 - i), Array.from({ length: N }, (_, i) => N + i)); return { S: TAU * r * (r + h), convex: true, cyl: [r, h], v, f }; })(),
    { S: 2 * (LW * LT + (LW - LT) * LT) + 4 * LW * LH, convex: false, parts: [box(LW, LH, LT, [LW / 2 - Lc, 0, LT / 2 - Lc]), box(LT, LH, LW - LT, [LT / 2 - Lc, 0, LT + (LW - LT) / 2 - Lc])],
      prof: [[0, 0], [LW, 0], [LW, LT], [LT, LT], [LT, LW], [0, LW]].map(([x, z]) => [x - Lc, z - Lc]) },
  ];
  SOLIDS[4].v = [...SOLIDS[4].parts[0].v, ...SOLIDS[4].parts[1].v];
  const area2 = (P) => { let s = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; s += a[0] * b[1] - a[1] * b[0]; } return s / 2; };
  const hull = (pts) => { const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = (q) => { const h = []; for (const c of q) { while (h.length > 1 && (h.at(-1)[0] - h.at(-2)[0]) * (c[1] - h.at(-2)[1]) - (h.at(-1)[1] - h.at(-2)[1]) * (c[0] - h.at(-2)[0]) <= 1e-12) h.pop(); h.push(c); } h.pop(); return h; }; return [...half(p), ...half(p.slice().reverse())]; };
  const clip = (P, C) => { let out = P; for (let i = 0; i < C.length && out.length; i++) { const a = C[i], b = C[(i + 1) % C.length], side = (p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]), q = []; out.forEach((p, k) => { const r = out[(k + 1) % out.length], sp = side(p), sr = side(r); if (sp >= 0) q.push(p); if ((sp > 0 && sr < 0) || (sp < 0 && sr > 0)) { const t = sp / (sp - sr); q.push([p[0] + (r[0] - p[0]) * t, p[1] + (r[1] - p[1]) * t]); } }); out = q; } return out; };
  // two unit vectors that complete n to a right-handed frame
  const frameOf = (n) => { const e = unit(Math.abs(n[2]) < 0.9 ? cross([0, 0, 1], n) : cross([1, 0, 0], n)); return [e, cross(n, e)]; };
  // shadow area for light along the body direction n: half the sum of |n . normal| dA for a convex solid
  const faceVec = (s) => s.fv ||= s.f.map((f) => { let a = [0, 0, 0]; for (let i = 1; i + 1 < f.length; i++) a = add(a, sc(cross(sub(s.v[f[i]], s.v[f[0]]), sub(s.v[f[i + 1]], s.v[f[0]])), 0.5)); return a; });
  function shadowArea(k, n) {
    const s = SOLIDS[k];
    if (s.cyl) { const [r, h] = s.cyl, c = Math.min(1, Math.abs(n[2])); return 2 * r * h * Math.sqrt(1 - c * c) + PI * r * r * c; }
    if (s.convex) { let a = 0; for (const v of faceVec(s)) a += Math.abs(dot(v, n)); return a / 2; }
    const [e, g] = frameOf(n), H = s.parts.map((p) => hull(p.v.map((v) => [dot(v, e), dot(v, g)])));
    return area2(H[0]) + area2(H[1]) - Math.max(0, area2(clip(H[0], H[1])));
  }
  // total shadow counted with multiplicity: every ray counted once for each time it goes in
  const shadowMult = (k, n) => { const s = SOLIDS[k]; if (s.convex) return shadowArea(k, n); const P = s.prof; let a = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; a += Math.abs(dot([(q[1] - p[1]) * LH, 0, -(q[0] - p[0]) * LH], n)); } return (a + 2 * Math.abs(n[1]) * Math.abs(area2(P))) / 2; };
  // average over the sphere of directions by an equal-area rule (the shadow of n and of -n is the same)
  const sphereMean = (f, N = 120) => { let s = 0; for (let i = 0; i < N; i++) { const z = (i + 0.5) / N, r = Math.sqrt(1 - z * z); for (let j = 0; j < 2 * N; j++) { const a = TAU * (j + 0.5 * (i % 2)) / (2 * N); s += f([r * Math.cos(a), r * Math.sin(a), z]); } } return s / (2 * N * N); };
  const trueMean = (k) => { const s = SOLIDS[k]; return s.mean ||= s.convex ? s.S / 4 : sphereMean((n) => shadowArea(k, n)); };
  const orientation = (i) => { const r = rng(0xa5a5 + 104729 * i), u = r(), a = TAU * r(), b = TAU * r(), p = Math.sqrt(1 - u), q = Math.sqrt(u); return [q * Math.cos(b), p * Math.sin(a), p * Math.cos(a), q * Math.sin(b)]; };
  const bodyDir = (q) => qrot(qinv(q), [0, 0, 1]);
  const lambert = (n) => { const m = n[2] < 0 ? sc(n, -1) : n, k = 1 / Math.sqrt(1 + m[2]); return [m[0] * k, m[1] * k]; };
  const unlambert = (X, Y) => { const p = X * X + Y * Y, k = Math.sqrt(Math.max(0, 2 - p)); return [X * k, Y * k, 1 - p]; };

  /* 3. Crofton. Random lines through a disc of radius RD, and through a ball of radius RB. */
  const RD = 2, RB = 2;
  const line2 = (r) => { const th = PI * r(), p = RD * (2 * r() - 1); return [Math.cos(th), Math.sin(th), p]; };      // x cos + y sin = p
  function cross2(P, ln) { const out = []; let a = P[P.length - 1], fa = a[0] * ln[0] + a[1] * ln[1] - ln[2]; for (const b of P) { const fb = b[0] * ln[0] + b[1] * ln[1] - ln[2]; if ((fa < 0) !== (fb < 0)) { const t = fa / (fa - fb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } a = b; fa = fb; } return out; }
  // closed curve through the control points (centripetal enough for well spread points: uniform Catmull-Rom)
  const closedCurve = (C, m = 40) => { const n = C.length, out = []; for (let i = 0; i < n; i++) { const [a, b, c, d] = [-1, 0, 1, 2].map((k) => C[(i + k + n) % n]); for (let j = 0; j < m; j++) { const t = j / m; out.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t))); } } return out; };
  const closedLen = (P) => P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + Math.hypot(p[0] - q[0], p[1] - q[1]); }, 0);
  const line3 = (r) => { const z = 2 * r() - 1, a = TAU * r(), s = Math.sqrt(1 - z * z), u = [s * Math.cos(a), s * Math.sin(a), z], [e, g] = frameOf(u), q = RB * Math.sqrt(r()), b = TAU * r(); return { u, p: add(sc(e, q * Math.cos(b)), sc(g, q * Math.sin(b))) }; };
  // closed meshes made of rings; each ring strip keeps a bounding sphere so that most are skipped
  function tubeMesh(path, rad, nu, nv, closed) {
    const rings = []; let N = null; const at = (i) => path(i / nu);
    const tan = (i) => unit(sub(path((i + 0.01) / nu), path((i - 0.01) / nu)));
    const T0 = tan(0); N = frameOf(T0)[0]; let prev = T0; const fr = [];
    for (let i = 0; i <= nu; i++) { const t = tan(i); const q = qbetween(prev, t); N = unit(sub(qrot(q, N), sc(t, dot(qrot(q, N), t)))); fr.push([t, N]); prev = t; }
    // spread the leftover twist so that the last ring closes on the first
    const [tE, nE] = fr[nu], b0 = cross(fr[0][0], fr[0][1]), tw = Math.atan2(dot(nE, b0), dot(nE, fr[0][1]));
    for (let i = 0; i < nu; i++) { const [t, n] = fr[i], a0 = -tw * i / nu, n1 = add(sc(n, Math.cos(a0)), sc(cross(t, n), Math.sin(a0))), b = cross(t, n1), c = at(i); rings.push(Array.from({ length: nv }, (_, j) => { const a = TAU * j / nv; return add(c, add(sc(n1, rad * Math.cos(a)), sc(b, rad * Math.sin(a)))); })); }
    return rings;
  }
  const BODIES = [
    { ring: (s) => { const r = 1.72 * s, nu = 48, nv = 72, z = (i) => -r * Math.cos(PI * i / nu); return { rings: Array.from({ length: nu + 1 }, (_, i) => Array.from({ length: nv }, (_, j) => { const q = r * Math.sin(PI * i / nu), a = TAU * j / nv; return [q * Math.cos(a), q * Math.sin(a), z(i)]; })), closed: false }; }, S: (s) => 4 * PI * (1.72 * s) ** 2, V: (s) => 4 / 3 * PI * (1.72 * s) ** 3 },
    { ring: (s) => ({ rings: tubeMesh((t) => [1.18 * Math.cos(TAU * t), 1.18 * Math.sin(TAU * t), 0], 0.6 * s, 96, 40), closed: true }), S: (s) => 4 * PI * PI * 1.18 * 0.6 * s, V: (s) => 2 * PI * PI * 1.18 * (0.6 * s) ** 2 },
    { ring: (s) => ({ rings: tubeMesh(trefoil, 0.36 * s, 200, 24), closed: true }), S: (s) => TAU * 0.36 * s * trefoilLen(), V: (s) => PI * (0.36 * s) ** 2 * trefoilLen() },
  ];
  function trefoil(t) { const a = TAU * t, k = 0.53; return [k * (Math.sin(a) + 2 * Math.sin(2 * a)), k * (Math.cos(a) - 2 * Math.cos(2 * a)), -1.25 * k * Math.sin(3 * a)]; }
  let tl = 0; const trefoilLen = () => tl ||= (() => { let s = 0, p = trefoil(0); for (let i = 1; i <= 4000; i++) { const q = trefoil(i / 4000); s += norm(sub(q, p)); p = q; } return s; })();
  function bodyMesh(b, s) {
    const { rings, closed } = BODIES[b].ring(s), ball = b === 0 ? 1.72 * s : 0, m = rings.length, nv = rings[0].length, strips = []; let A = 0;
    for (let i = 0; i < (closed ? m : m - 1); i++) {
      const p = rings[i], q = rings[(i + 1) % m], tri = [];
      for (let j = 0; j < nv; j++) { const k = (j + 1) % nv; tri.push([p[j], p[k], q[k]], [p[j], q[k], q[j]]); }
      const all = [...p, ...q], c = sc(all.reduce(add, [0, 0, 0]), 1 / all.length), r = Math.max(...all.map((v) => norm(sub(v, c))));
      tri.forEach((t) => { A += norm(cross(sub(t[1], t[0]), sub(t[2], t[0]))) / 2; });
      strips.push({ c, r2: r * r, tri: tri.map(([a, b2, c2]) => [a, sub(b2, a), sub(c2, a)]) });
    }
    return { rings, closed, strips, A, ball };
  }
  function pierce(M, ln) {             // parameters t along p + t u where the line meets the mesh, sorted
    const { u, p } = ln, out = [];
    if (M.ball) { const b = dot(u, p), h = b * b - dot(p, p) + M.ball * M.ball; return h > 0 ? [-b - Math.sqrt(h), -b + Math.sqrt(h)] : out; }
    for (const s of M.strips) {
      const dx = s.c[0] - p[0], dy = s.c[1] - p[1], dz = s.c[2] - p[2], k = dx * u[0] + dy * u[1] + dz * u[2];
      if (dx * dx + dy * dy + dz * dz - k * k > s.r2) continue;
      for (const [a, e, g] of s.tri) {     // Moller and Trumbore
        const hx = u[1] * g[2] - u[2] * g[1], hy = u[2] * g[0] - u[0] * g[2], hz = u[0] * g[1] - u[1] * g[0], det = e[0] * hx + e[1] * hy + e[2] * hz;
        if (Math.abs(det) < 1e-14) continue;
        const f = 1 / det, sx = p[0] - a[0], sy = p[1] - a[1], sz = p[2] - a[2], w = f * (sx * hx + sy * hy + sz * hz); if (w < 0 || w >= 1) continue;
        const qx = sy * e[2] - sz * e[1], qy = sz * e[0] - sx * e[2], qz = sx * e[1] - sy * e[0], v = f * (u[0] * qx + u[1] * qy + u[2] * qz); if (v < 0 || w + v >= 1) continue;
        out.push(f * (g[0] * qx + g[1] * qy + g[2] * qz));
      }
    }
    out.sort((x, y) => x - y); return out;
  }
  const lengthOf = (mean) => PI * RD * mean;            // length = pi R (mean crossings)
  const surfaceOf = (mean) => 2 * PI * RB * RB * mean;  // surface = 2 pi R^2 (mean piercings)
  const volumeOf = (chord) => PI * RB * RB * chord;     // volume = pi R^2 (mean length inside)
  const MODEL = { rng, SHAPES, polyLen, crossings, throwOf, PER, buffonMean, buffonRun, rest, pile, SOLIDS, shadowArea, shadowMult, sphereMean, trueMean, orientation, bodyDir, lambert, unlambert, area2, hull, clip, qrot, qmul, qbetween, qslerp, frameOf, RD, RB, line2, line3, cross2, closedCurve, closedLen, BODIES, bodyMesh, pierce, lengthOf, surfaceOf, volumeOf, trefoil, trefoilLen };
  (window.LabModels = window.LabModels || {})['integral-geometry'] = MODEL;
})();

/* ---------- the three experiments ---------- */
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = window.LabDefs = window.LabDefs || {};
  const PI = Math.PI, TAU = 2 * PI, tx = String.raw, M = window.LabModels['integral-geometry'];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], sc = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], norm = (a) => Math.hypot(...a);

  /* a 3D view with one or two graphs beside it */
  function frame3(ctx, cap1, cap2, cap3) {
    const st = ctx.state;
    if (!st.frame || !st.frame.isConnected) {
      ctx.host.replaceChildren();
      st.frame = L.h('div', '', ctx.host);
      const row = L.h('div', 'lab-row is-wide', st.frame);
      st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
      st.cap1 = L.h('p', 'lab-cap', st.c1, cap1); st.v3 = L.h('div', '', st.c1); st.bar = L.h('div', '', st.c1);
      st.cap2 = L.h('p', 'lab-cap', st.c2, cap2); st.g2 = L.h('div', '', st.c2);
      if (cap3) { st.cap3 = L.h('p', 'lab-cap', st.c2, cap3); st.g3 = L.h('div', '', st.c2); }
      st.leg = L.h('div', '', st.frame);
    }
    return st;
  }
  const LOGX = [[0, '1'], [1, '10'], [2, '100'], [3, '1000']];
  // running averages are drawn at log-spaced counts
  const logPts = (run, n) => { const out = [], N = Math.min(n, run.length); let last = 0; for (let k = 0; k <= 260; k++) { const i = Math.round(Math.pow(10, Math.log10(N) * k / 260)); if (i !== last && i >= 1) { out.push([Math.log10(i), run[i - 1]]); last = i; } } return out; };

  // new positions and normals in the old buffers: the mesh keeps its geometry, only the numbers change
  const refill = (old, g) => { for (const k of ['position', 'normal']) { old.attributes[k].array.set(g.attributes[k].array); old.attributes[k].needsUpdate = true; } old.computeBoundingSphere(); g.dispose(); };
  /* a round wire along a plane curve: mitred corners, flat ends, radius r(s) with s from 0 to 1 */
  function wire(THREE, P, r, closed, k = 12) {
    const n = P.length, pos = [], nor = [], idx = [];
    for (let i = 0; i < n; i++) {
      const a = P[closed ? (i - 1 + n) % n : Math.max(0, i - 1)], b = P[i], c = P[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
      const u = (p, q) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / d, (q[1] - p[1]) / d]; };
      const t1 = i === 0 && !closed ? u(b, c) : u(a, b), t2 = i === n - 1 && !closed ? u(a, b) : u(b, c);
      let m = [-(t1[1] + t2[1]), t1[0] + t2[0]]; const q = Math.hypot(...m) || 1; m = [m[0] / q, m[1] / q]; const stretch = 1 / Math.max(0.3, q / 2), rr = r(i / (n - 1));
      for (let j = 0; j < k; j++) { const w = TAU * j / k, cs = Math.cos(w), sn = Math.sin(w); pos.push(b[0] + rr * cs * m[0] * stretch, b[1] + rr * cs * m[1] * stretch, rr * sn); nor.push(cs * m[0], cs * m[1], sn); }
    }
    const rings = closed ? n : n - 1;
    for (let i = 0; i < rings; i++) for (let j = 0; j < k; j++) { const a = i * k + j, b = i * k + (j + 1) % k, c = ((i + 1) % n) * k + j, d = ((i + 1) % n) * k + (j + 1) % k; idx.push(a, b, c, b, d, c); }
    if (!closed) for (const [i, s] of [[0, 1], [n - 1, -1]]) { const o = pos.length / 3, q = i === 0 ? [P[0][0] - P[1][0], P[0][1] - P[1][1]] : [P[n - 1][0] - P[n - 2][0], P[n - 1][1] - P[n - 2][1]], h = Math.hypot(...q); for (let j = 0; j < k; j++) { const a = (i * k + j) * 3; pos.push(pos[a], pos[a + 1], pos[a + 2]); nor.push(q[0] / h, q[1] / h, 0); } for (let j = 1; j + 1 < k; j++) idx.push(o, s > 0 ? o + j + 1 : o + j, s > 0 ? o + j : o + j + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g;
  }

  /* ---------- 1. needles, bent wires, noodles and rings on a boarded floor ---------- */
  const WR = 0.023, FX = 5, FY = [-3.75, 3.6], CARD = { x: -1.6, y: -3.12, z: 0.02 };
  const NAMES = [T('needle', '針'), T('bent wire', '折れた針金'), T('noodle', '麺'), T('ring', '輪')];
  const densify = (P, m) => { const out = []; for (let i = 0; i + 1 < P.length; i++) for (let j = 0; j < m; j++) out.push([P[i][0] + (P[i + 1][0] - P[i][0]) * j / m, P[i][1] + (P[i + 1][1] - P[i][1]) * j / m]); out.push(P.at(-1)); return out; };
  function pieceGeo(THREE, shape, l) {
    const P = M.SHAPES[shape].map((p) => [p[0] * l, p[1] * l]);
    if (shape === 0) { const Q = densify(P, 48), tip = Math.min(0.3, 0.4 * l) / l, eye = 0.03 / l; return wire(THREE, Q, (s) => WR * (s > 1 - tip ? Math.max(0.05, Math.pow((1 - s) / tip, 0.7)) : s < eye ? Math.sqrt(Math.max(0.05, 1 - (1 - s / eye) ** 2)) : 1), false); }
    if (shape === 3) return wire(THREE, Array.from({ length: 96 }, (_, i) => [l / TAU * Math.cos(TAU * i / 96), l / TAU * Math.sin(TAU * i / 96)]), () => WR, true);
    return wire(THREE, P, () => WR * (shape === 2 ? 1.25 : 1), false);
  }
  const extent = (shape, l) => (shape === 3 ? l / PI : l * (Math.max(...M.SHAPES[shape].map((p) => p[0])) - Math.min(...M.SHAPES[shape].map((p) => p[0]))));
  const leftOf = (shape, l) => (shape === 3 ? l / TAU : -l * Math.min(...M.SHAPES[shape].map((p) => p[0])));
  function buffonData(st, v) {
    const key = `${v.len}|${v.k}`; if (st.bkey === key) return st.bdata;
    st.bkey = key; return (st.bdata = [0, 1, 2, 3].map((s) => M.buffonRun(s, v.len, v.k)));
  }
  function buffonSide(ctx, st, v) {
    const R = buffonData(st, v), r = R[v.shape], mu = M.buffonMean(v.len);
    st.g2.replaceChildren(); st.g3.replaceChildren();
    const mx = Math.max(3, r.hist.length - 1, Math.ceil(mu) + 1), top = Math.max(...r.hist) * 1.25;
    const f = L.fig(st.g2, { x: [-0.6, mx + 0.6], y: [0, top], aspect: 0.42, maxH: 230, xlabel: T('seams crossed by one throw', '1回の投下で横切る継ぎ目の数'), ticksX: L.seq(mx + 1, (i) => [i, String(i)]) });
    r.hist.forEach((h, i) => { if (h > 0) f.rect(i - 0.36, 0, 0.72, h, { c: 'c1', fill: 'c1', fo: 0.75, w: 1 }); });
    f.vline(mu, { c: 'c2', w: 2.4 });
    f.text(mu, top * 0.93, T(tx`mean \(${fmt(mu, 2)}\)`, tx`平均 \(${fmt(mu, 2)}\)`), { c: 'c2', small: true, anchor: mu > mx * 0.6 ? 'end' : 'start', dx: mu > mx * 0.6 ? -7 : 7 });
    const n = r.n, hi = Math.max(0.4, mu * 1.75), g = L.fig(st.g3, { x: [0, 3.65], y: [0, hi], aspect: 0.52, maxH: 270, xlabel: T('throws so far', 'これまでの投下数'), ticksX: LOGX });
    const band = L.seq(80, (i) => 0.3 + 3.35 * i / 79), se = (lx) => 2 * r.sd / Math.sqrt(Math.pow(10, lx));
    g.poly([...band.map((x) => [x, Math.min(hi, mu + se(x))]), ...band.slice().reverse().map((x) => [x, Math.max(0, mu - se(x))])], { c: 'c1', fill: 'c1', fo: 0.1, w: 0, layer: 'under' });
    R.forEach((q, i) => { if (i !== v.shape) g.line(logPts(q.run, n).map(([x, y]) => [x, Math.min(hi, y)]), { c: 'muted', w: 1.2, op: 0.65 }); });
    g.hline(mu, { c: 'c2', w: 1.8, dash: '6 4' });
    g.line(logPts(r.run, n).map(([x, y]) => [x, Math.min(hi, y)]), { c: 'c1', w: 2.8 });
    g.dot(Math.log10(n), r.mean, { c: 'hl', r: 6 });
    st.leg.replaceChildren();
    L.legend(st.leg, [{ c: 'c1', label: T(`running average, ${NAMES[v.shape]}`, `${NAMES[v.shape]}の累積平均`) }, { c: 'muted', label: T('the other three shapes, same throws', '残り三つの形（投げ方は同じ）') }, { c: 'c2', dash: true, label: T(tx`\(2\ell/\pi d\)`, tx`\(2\ell/\pi d\)`) }, { c: 'c2', kind: 'dot', label: T('a crossing', '交差') }]);
    ctx.readout([{ k: T('throws', '投下数'), v: String(n) }, { k: T('crossings', '交差の総数'), v: String(r.sum) }, { k: T('average', '平均'), v: fmt(r.mean, 3), tone: 'key' }, { k: tx`\(2\ell/\pi d\)`, v: fmt(mu, 3), tone: 'good' }, { k: T(tx`\(\pi\) from this count`, tx`この回数から求めた \(\pi\)`), v: r.sum ? fmt(2 * v.len * n / r.sum, 3) : 'n/a' }],
      v.shape === 3 && Math.abs(v.len - PI) < 0.011 ? T('A ring exactly as wide as a board can never miss: it meets the seams twice on every throw, and the average has nothing left to do.', '板の幅とちょうど同じ直径の輪は、外れることがありません。どこに落ちても継ぎ目と2回交わるので、平均をとるまでもありません。') : v.len <= 1 && v.shape === 0 ? T(tx`A needle no longer than a board crosses once or not at all, so here the average is the probability of a crossing.`, tx`板の幅より長くない針は、横切るとしても1回だけです。このとき平均は、交差する確率そのものです。`) : T('The bars depend on the shape of the wire. Their mean does not: it depends only on the length.', '棒の分布は針金の形で変わりますが、平均は変わりません。決めているのは長さだけです。'));
  }
  function buffonFlat(st, v) {
    st.v3.replaceChildren();
    const f = L.fig(st.v3, { x: [-3.6, 3.6], y: [-2.7, 3.1], equal: true, axes: false, maxH: 460 });
    for (let k = -3; k <= 3; k++) f.vline(k, { c: 'muted', w: 1.4, op: 0.8 });
    M.throwOf(v.k).forEach(([x, y, th]) => {
      const c = Math.cos(th) * v.len, s = Math.sin(th) * v.len, P = M.SHAPES[v.shape].map((p) => [x + c * p[0] - s * p[1], y + s * p[0] + c * p[1]]);
      f.line(P, { c: 'c1', w: 2.2 }); M.crossings(v.shape, v.len, x, y, th).forEach((q) => f.dot(q[0], q[1], { c: 'c2', r: 3.6 }));
    });
  }
  D['ig-buffon'] = {
    three: true,
    render(ctx, v) {
      const st = frame3(ctx, T(tx`The latest handful of 40 on floorboards of width \(d\). Every crossing of a seam carries an orange bead. Drag the gold knob on the sample card to change the length \(\ell\).`, tx`幅 \(d\) の床板に落とした最新の40個。継ぎ目との交差には橙の玉を付けています。見本の台紙にある金色のつまみをドラッグすると、長さ \(\ell\) が変わります。`), T('How often one throw crosses 0, 1, 2, ... seams', '1回の投下で継ぎ目を0、1、2、… 本横切る割合'), T(tx`Average crossings per throw. The band is two standard errors wide on each side.`, tx`1回あたりの交差の平均。帯の幅は標準誤差の前後2倍です。`));
      st.anim?.stop(); st.bar.replaceChildren(); st.v = v;
      const CYC = 3.3; st.phase = null;
      st.anim = L.animator(st.bar, (dt, t, label) => {
        if (dt <= 0 || st.flat && dt <= 0) return true;
        if (st.phase === null) { if (st.v.k >= 100) return false; st.v = { ...st.v, k: st.v.k + 1 }; ctx.set('k', st.v.k, true); st.phase = 0; if (st.flat) buffonFlat(st, st.v); }
        st.phase += dt;
        if (!st.flat) st.fall?.(st.v, st.phase);
        label.textContent = T(`handful ${st.v.k}`, `${st.v.k}回目`);
        if (st.phase >= CYC) { buffonSide(ctx, st, st.v); st.phase = null; }
        return true;
      }, { autoplay: false, playLabel: T('Throw more', 'さらに投げる') });
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.86, maxH: 540, camera: [0.4, -6.7, 7.6], target: [0, -0.42, 0], fov: 36.5,
        init(S) {
          st.flat = false; S.backdrop();
          const THREE = S.THREE, n3 = S.noise.noise3, fb = S.noise.fbm3;
          /* oak boards: growth rings cut lengthwise, dark pores, a different strip of the texture on every board */
          const oak = S.canvasTexture(1000, 512, (a, b) => {
            const u = a * 10, k = Math.floor(u), x = u - k, y = b * 7.35, w = 0.35 * fb(k * 7.3 + x * 1.3, y * 0.35, 2.1, 3), ring = 0.5 + 0.5 * Math.sin(TAU * ((x - 0.5) ** 2 * 5 * (0.5 + n3(k, 1, 1)) + y * 0.16 + 2.4 * w + x * 2.2)), pore = n3(u * 95, y * 5, 4) > 0.72 ? 1 : 0, tone = n3(k * 3.7, 9, 2) - 0.5, q = 0.55 * ring + 0.3 * fb(u * 30, y * 2.2, 8, 2);
            return [222 - 26 * q - 9 * pore + 16 * tone, 190 - 28 * q - 10 * pore + 13 * tone, 144 - 27 * q - 10 * pore + 9 * tone];
          });
          const pos = [], uv = [], idx = [], g = 0.012, bv = 0.022, Tk = 0.2, prof = [[g, -Tk], [g, -bv], [g + bv, 0], [1 - g - bv, 0], [1 - g, -bv], [1 - g, -Tk]];
          for (let k = -FX; k < FX; k++) {
            for (let i = 0; i + 1 < prof.length; i++) { const o = pos.length / 3; for (const y of FY) for (const j of [i, i + 1]) { pos.push(k + prof[j][0], y, prof[j][1]); uv.push((k + FX + prof[j][0]) / (2 * FX), (y - FY[0]) / (FY[1] - FY[0])); } idx.push(o, o + 1, o + 3, o, o + 3, o + 2); }
            for (const y of FY) { const o = pos.length / 3; prof.forEach((p) => { pos.push(k + p[0], y, p[1]); uv.push((k + FX + p[0]) / (2 * FX), 0.5 + p[1] * 0.1); }); for (let j = 1; j + 1 < prof.length; j++) idx.push(o, ...(y < 0 ? [o + j + 1, o + j] : [o + j, o + j + 1])); }
          }
          const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
          const floor = new THREE.Mesh(geo, S.mat('#ffffff', { map: oak, rough: 0.55, coat: 0.22, coatRough: 0.4 })); floor.castShadow = true; floor.receiveShadow = true; S.add(floor);
          S.box([2 * FX, FY[1] - FY[0], 0.12], [0, (FY[0] + FY[1]) / 2, -Tk - 0.06], { c: '#5b4632', rough: 0.9, coat: 0 });
          st.mats = [S.mat('#ccd2d8', { metal: 0.95, rough: 0.2 }), S.mat('#c47a48', { metal: 0.9, rough: 0.3 }), S.mat('#eccb7e', { rough: 0.5, coat: 0.2 }), S.mat('#d8a93c', { metal: 0.92, rough: 0.24 })];
          st.ims = st.mats.map((m, k) => { const im = new THREE.InstancedMesh(pieceGeo(THREE, k, 1), m, M.PER); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; im.count = 0; S.add(im); return im; });
          st.samples = st.mats.map((m, k) => { const o = new THREE.Mesh(st.ims[k].geometry, m.clone()); o.castShadow = true; o.frustumCulled = false; S.add(o); return o; }); st.gl = [1, 1, 1, 1];
          st.beads = S.points([], { c: 'c2', r: 0.052, max: 700, rough: 0.3, coat: 0.6 }); st.beads.receiveShadow = true;
          // the sample card, with one piece laid from its left edge and a knob that pulls it longer
          const card = S.box([3.72, 0.98, CARD.z], [CARD.x + 1.62, CARD.y, CARD.z / 2], { c: '#f4f0e6', rough: 0.85, coat: 0 }); card.receiveShadow = true;
          st.ell = S.label(tx`\(\ell\)`, [0, CARD.y, 0.1], { align: 'middle', dy: -3 });
          st.dl = S.label(tx`\(d\)`, [2.5, CARD.y + 0.62, 0.05], { align: 'middle', dy: 22 });
          S.lines([[[2.02, CARD.y + 0.62, 0.03], [2.98, CARD.y + 0.62, 0.03]], [[2.02, CARD.y + 0.52, 0.03], [2.02, CARD.y + 0.72, 0.03]], [[2.98, CARD.y + 0.52, 0.03], [2.98, CARD.y + 0.72, 0.03]]], { c: '#2b2620', opacity: 0.9, w: 2 });
          st.knob = S.handle([0, CARD.y, 0.1], { r: 0.1, plane: [[0, 0, 1], [0, 0, 0.1]], onDrag: (q) => { const e = Math.max(0.05, q.x - CARD.x), l = L.clamp(e / extent(st.v.shape, 1), 0.2, 3.2); ctx.set('len', l); const lv = Math.round(l * 50) / 50; return [CARD.x + extent(st.v.shape, lv), CARD.y, 0.1]; } });
          const fit = S.fitStage; S.fitStage = () => { fit(); const k = S.key?.shadow?.camera; if (k) { k.left = k.bottom = -5.2; k.right = k.top = 5.2; k.updateProjectionMatrix(); } S.studio?.settle?.(); };
          const mt = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(), N = new THREE.Vector3(), tilt = new THREE.Matrix4(), ax = new THREE.Vector3();
          const place = (it, dz, lean, dir) => {
            const { a, b, c } = it.pl; X.set(it.c, it.s, b).normalize(); N.set(-b * it.c + c * it.s, -b * it.s - c * it.c, 1).normalize(); Y.crossVectors(N, X);
            mt.makeBasis(X, Y, N); if (lean) { ax.set(Math.cos(dir), Math.sin(dir), 0); tilt.makeRotationAxis(ax, lean); mt.premultiply(tilt); } mt.setPosition(it.x, it.y, a + dz); return mt;
          };
          const beadsOf = (it, v2) => M.crossings(v2.shape, v2.len, it.x, it.y, it.th).map((p) => { const dx = p[0] - it.x, dy = p[1] - it.y; return [p[0], p[1], it.pl.a + it.pl.b * (dx * it.c + dy * it.s) + it.pl.c * (-dx * it.s + dy * it.c)]; });
          st.load = (v2) => {
            const key = `${v2.shape}|${v2.len}`; st.im = st.ims[v2.shape]; st.sample = st.samples[v2.shape];
            if (st.gl[v2.shape] !== v2.len) { st.gl[v2.shape] = v2.len; refill(st.im.geometry, pieceGeo(THREE, v2.shape, v2.len)); }
            st.ims.forEach((o, k) => { o.visible = k === v2.shape; }); st.samples.forEach((o, k) => { o.visible = k === v2.shape; });
            const pk = `${key}|${v2.k}`; if (st.pkey !== pk) { st.pkey = pk; st.items = M.pile(v2.shape, v2.len, v2.k, WR * (v2.shape === 2 ? 1.25 : 1)); st.bd = st.items.map((it) => beadsOf(it, v2)); }
          };
          const G9 = 9.8 * 1.1, H = 2.6, TF = Math.sqrt(2 * H / G9);
          st.fall = (v2, t) => {            // piece i leaves the hand at 0.06 i seconds, falls freely and lands flat
            st.load(v2); let n = 0; const seen = [];
            st.items.forEach((it, i) => {
              const s = t - 0.06 * i; if (s < 0) return;
              const d = M.throwOf(v2.k)[i]; let dz = 0, lean = 0;
              if (s < TF) { dz = H - 0.5 * G9 * s * s; lean = Math.min(0.9 * (1 - s / TF) * (0.4 + d[3]), Math.asin(Math.min(1, dz / Math.max(0.6, v2.len)))); }
              else { const w = s - TF, tb = 0.16; if (w < tb) dz = 0.5 * G9 * w * (tb - w); seen.push(...st.bd[i]); }
              st.im.setMatrixAt(n++, place(it, dz, lean, TAU * d[4]));
            });
            st.im.count = n; st.im.instanceMatrix.needsUpdate = true; st.beads.update(seen); S.invalidate();
          };
        },
        update(S, vv) {
          st.v = vv; st.fall(vv, 99);
          const x0 = CARD.x + leftOf(vv.shape, vv.len), e = extent(vv.shape, vv.len);
          st.sample.position.set(x0, CARD.y, CARD.z + WR * 1.3); st.knob.at([CARD.x + e, CARD.y, 0.1]); { const P = M.SHAPES[vv.shape], hy = vv.shape === 3 ? vv.len / TAU : vv.len * Math.max(...P.map((q) => q[1])); st.ell.set([CARD.x + e / 2, CARD.y + Math.min(0.4, hy) + 0.05, 0.05]); }
          buffonSide(ctx, st, vv);
        },
        fallback(c, vv) { st.flat = true; L.setText(st.cap1, T('The latest handful of 40 on floorboards, seen from above. Every crossing of a seam carries an orange dot.', '最新の40個を真上から見た図。継ぎ目との交差には橙の点を付けています。')); buffonFlat(st, vv); buffonSide(c, st, vv); },
      });
      if (!st.__v3 && !st.flat) buffonSide(ctx, st, v);
    },
  };

  /* ---------- 2. a solid tumbling in a beam of light ---------- */
  const NH = 140, CZ = 1.72, LENS = 3.42, BHALF = 1.58, KN = 1.5;
  const AX = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], EYE2 = [0.46, -0.78, 0.42], Q3 = 1 / Math.sqrt(3);
  // body directions along which a pin can leave each solid; the one that faces the reader carries the knob
  const PINS = [AX, AX, [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1], [-1, -1, -1], [-1, 1, 1], [1, -1, 1], [1, 1, -1]].map((p) => p.map((x) => x * Q3)), AX, [[0, 0, -1], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [Math.SQRT1_2, 0, -Math.SQRT1_2], [-Math.SQRT1_2, 0, Math.SQRT1_2]]];
  const pinOf = (k, q) => PINS[k].reduce((a, b) => (dot(M.qrot(q, b), EYE2) > dot(M.qrot(q, a), EYE2) ? b : a));
  const partsOf = (s) => s.parts ? s.parts.map((p) => p.v) : [s.v];
  const shadowHulls = (k, q) => partsOf(M.SOLIDS[k]).map((vs) => M.hull(vs.map((p) => M.qrot(q, p).slice(0, 2))));
  // the parts of the edges of polygon A that lie outside the convex polygon B
  function outside(A, B) {
    const out = [];
    A.forEach((a, i) => {
      const b = A[(i + 1) % A.length]; let t0 = 0, t1 = 1;
      for (let k = 0; k < B.length; k++) { const p = B[k], q = B[(k + 1) % B.length], side = (z) => (q[0] - p[0]) * (z[1] - p[1]) - (q[1] - p[1]) * (z[0] - p[0]), sa = side(a), sb = side(b); if (sa < 1e-9 && sb < 1e-9) { t0 = 1; t1 = 0; break; } if (sa < 0) t0 = Math.max(t0, sa / (sa - sb)); if (sb < 0) t1 = Math.min(t1, sa / (sa - sb)); }
      const at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      if (t1 <= t0) out.push([a, b]); else { if (t0 > 1e-6) out.push([a, at(t0)]); if (t1 < 1 - 1e-6) out.push([at(t1), b]); }
    });
    return out;
  }
  function cauchyRun(st, k) { st.cr ||= {}; return (st.cr[k] ||= (() => { const N = 2000, dirs = [], run = new Float64Array(N); let s = 0; for (let i = 0; i < N; i++) { const d = M.bodyDir(M.orientation(i + 1)); dirs.push(M.lambert(d)); s += M.shadowArea(k, d); run[i] = s / (i + 1); } let lo = Infinity, hi = 0; for (let i = 0; i < 90; i++) for (let j = 0; j < 90; j++) { const X = -1 + (i + 0.5) / 45, Y = -1 + (j + 0.5) / 45; if (X * X + Y * Y <= 1) { const a = M.shadowArea(k, M.unlambert(X, Y)); lo = Math.min(lo, a); hi = Math.max(hi, a); } } return { dirs, run, lo, hi }; })()); }
  // the curve on the map where the shadow equals its average (marching squares)
  function level(fn, c, N = 96) {
    const seg = [], X = (i) => -1 + 2 * i / N, val = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) { const x = X(i), y = X(j); val.push(x * x + y * y <= 1.0001 ? fn(x, y) - c : NaN); }
    const V = (i, j) => val[i * (N + 1) + j];
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const p = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], w = p.map(([a, b]) => V(a, b)); if (w.some(Number.isNaN)) continue; const e = []; for (let k = 0; k < 4; k++) { const a = w[k], b = w[(k + 1) % 4]; if ((a < 0) !== (b < 0)) { const t = a / (a - b), A = p[k], B = p[(k + 1) % 4]; e.push([X(A[0]) + (X(B[0]) - X(A[0])) * t, X(A[1]) + (X(B[1]) - X(A[1])) * t]); } } if (e.length >= 2) seg.push([e[0], e[1]]); if (e.length === 4) seg.push([e[2], e[3]]); }
    return seg;
  }
  function cauchySide(ctx, st, v, q, hand) {
    const s = M.SOLIDS[v.solid], R = cauchyRun(st, v.solid), mean = M.trueMean(v.solid), quarter = s.S / 4, d = M.bodyDir(q), A = M.shadowArea(v.solid, d), dark = document.documentElement.dataset.theme === 'dark' || L.colours().plate[0] < 90;
    if (st.mapKey !== `${v.solid}|${st.g2.clientWidth}|${dark}` || !st.map?.svg.isConnected) {
      st.mapKey = `${v.solid}|${st.g2.clientWidth}|${dark}`; st.g2.replaceChildren();
      const f = st.map = L.fig(st.g2, { x: [-1.08, 1.08], y: [-1.08, 1.08], equal: true, axes: false, maxH: 270 }), c = L.colours(), mix = (a, b, t) => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t);
      const val = (x, y) => M.shadowArea(v.solid, M.unlambert(x, y)), span = R.hi - R.lo;
      f.raster((x, y) => { const p = x * x + y * y; if (p > 1) return c.plate; return mix(mix(c.plate, c.c1, 0.08), c.c1, (val(x, y) - R.lo) / span); }, { res: s.convex ? 3 : 5 });
      f.circle(0, 0, 1, { c: 'ink', w: 1.2, op: 0.6, layer: 'main' });
      const g = level(val, mean); g.forEach(([a, b]) => f.seg(a, b, { c: 'c2', w: 1.8, layer: 'main' }));
    }
    const f = st.map; f.clear('over');
    R.dirs.slice(0, Math.min(v.n, 260)).forEach((p) => f.dot(p[0], p[1], { c: 'ink', r: 1.6, op: 0.45 }));
    const at = M.lambert(d); f.dot(at[0], at[1], { c: 'hl', r: 7 });
    st.g3.replaceChildren();
    const g = L.fig(st.g3, { x: [0, 3.35], y: [0, R.hi * 1.1], aspect: 0.5, maxH: 240, xlabel: T('random positions so far', 'これまでのでたらめな向きの数'), ylabel: T('shadow area', '影の面積'), ticksX: LOGX });
    g.hline(quarter, { c: 'c2', w: 1.8, dash: '6 4' }); if (!s.convex) g.hline(mean, { c: 'c4', w: 1.8, dash: '3 3' });
    g.line(logPts(R.run, v.n), { c: 'c1', w: 2.8 }); g.dot(Math.log10(v.n), R.run[v.n - 1], { c: 'c1', r: 5 });
    g.dot(hand ? 3.3 : Math.log10(v.n), A, { c: 'hl', r: 6 });
    st.leg.replaceChildren();
    L.legend(st.leg, [{ c: 'c1', label: T('running average of the shadow', '影の面積の累積平均') }, { c: 'c2', dash: true, label: T(tx`a quarter of the surface, \(S/4\)`, tx`表面積の4分の1 \(S/4\)`) }, ...(s.convex ? [] : [{ c: 'c4', dash: true, label: T('its true average shadow', '本当の平均の影') }]), { c: 'hl', kind: 'dot', label: T('the position shown', 'いまの向き') }]);
    ctx.readout([{ k: T('shadow now', 'いまの影'), v: fmt(A, 3), tone: 'key' }, { k: T(`average of ${v.n}`, `${v.n} 個の平均`), v: fmt(R.run[v.n - 1], 3) }, { k: T(tx`surface \(S\)`, tx`表面積 \(S\)`), v: fmt(s.S, 3) }, { k: tx`\(S/4\)`, v: fmt(quarter, 3), tone: 'good' }, ...(s.convex ? [] : [{ k: T('true average', '本当の平均'), v: fmt(mean, 3), tone: 'warn' }])],
      s.convex ? T(tx`Smallest shadow \(${fmt(R.lo, 2)}\), largest \(${fmt(R.hi, 2)}\). Over all positions they average to exactly \(S/4\).`, tx`影は最小 \(${fmt(R.lo, 2)}\)、最大 \(${fmt(R.hi, 2)}\) です。すべての向きで平均すると、ちょうど \(S/4\) になります。`) : T(tx`The block has a notch, so some rays go in twice and are still only one point of the shadow. The average shadow falls short of \(S/4\).`, tx`へこみがあるので、2回中に入る光線があります。それでも影では1点にしかならないため、平均の影は \(S/4\) に届きません。`));
  }
  function cauchyFlat(st, v, q) {
    st.v3.replaceChildren();
    const f = L.fig(st.v3, { x: [-1.6, 1.6], y: [-1.6, 1.6], equal: true, axes: false, maxH: 420 }), s = M.SOLIDS[v.solid], P = s.v.map((p) => M.qrot(q, p));
    shadowHulls(v.solid, q).forEach((h) => f.poly(h, { c: 'ink', fill: 'ink', fo: 0.35, w: 0 }));
    const faces = s.f ? s.f.map((a) => a.map((i) => P[i])) : s.parts.flatMap((p) => p.f.map((a) => a.map((i) => M.qrot(q, p.v[i]))));
    faces.filter((F) => { const a = sub(F[1], F[0]), b = sub(F[2], F[0]); return a[0] * b[1] - a[1] * b[0] > 0; }).forEach((F) => f.poly(F.map((p) => [p[0], p[1]]), { c: 'c1', fill: 'c1', fo: 0.25, w: 1.4 }));
  }
  D['ig-cauchy'] = {
    three: true,
    render(ctx, v) {
      const st = frame3(ctx, T('A solid in a beam of parallel light and the shadow it throws straight down, ruled in half units. Drag the gold knob to turn the solid. What holds it up is left out.', '平行な光の中の立体と、真下に落ちる影。目盛りは0.5刻みです。金色のつまみをドラッグすると立体が回ります。支えは省いています。'), T('Every position of the solid at once: its shadow area on an equal-area map of the light direction. Stronger blue is a larger shadow; on the orange line it is average.', '立体のあらゆる向きを一枚に。光の方向の正積図に、影の面積を青の強さで示しています。青が強いほど大きく、橙の線の上でちょうど平均です。'), T('The running average of the shadow', '影の面積の累積平均'));
      st.anim?.stop(); st.bar.replaceChildren();
      if (st.lastN !== v.n || st.lastSolid !== v.solid) st.hand = null; st.lastN = v.n; st.lastSolid = v.solid; st.v = v;
      const now = () => st.hand || M.orientation(st.v.n);
      const show = (q, hand) => { if (st.flat) cauchyFlat(st, st.v, q); else st.pose?.(st.v, q); if (hand !== undefined) cauchySide(ctx, st, st.v, q, hand); };
      st.show = show; let from = null, s = 0;
      st.anim = L.animator(st.bar, (dt) => {
        if (dt <= 0) return true;
        if (!from) { if (st.v.n >= 2000) return false; from = now(); st.hand = null; s = 0; st.v = { ...st.v, n: st.v.n + 1 }; st.lastN = st.v.n; ctx.set('n', st.v.n, true); }
        s = Math.min(1, s + dt / 1.1); const e = s * s * (3 - 2 * s), q = M.qslerp(from, M.orientation(st.v.n), e);
        if (s >= 1) { from = null; show(M.orientation(st.v.n), false); } else show(q);
        return true;
      }, { autoplay: false, playLabel: T('Tumble', '転がす') });
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.98, maxH: 560, camera: [3.8, -6.9, 3.9], target: [0, 0.12, 1.66], fov: 33.5, shadows: false,
        init(S) {
          st.flat = false; S.backdrop();
          const THREE = S.THREE, dk = S.dark, steel = S.mat('#c3c9cf', { metal: 0.95, rough: 0.24 }), black = S.mat('#24262a', { rough: 0.5, coat: 0.3 });
          const cyl = (r1, r2, h, m, p, seg = 72) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, h, seg).rotateX(PI / 2), m); c.position.set(...p); S.add(c); return c; };
          S.box([2 * BHALF, 2 * BHALF, 0.12], [0, 0, -0.062], { c: dk ? '#8f8b82' : '#efece4', rough: 0.8, coat: 0.05 });
          S.box([2 * BHALF + 0.16, 2 * BHALF + 0.16, 0.1], [0, 0, -0.17], { c: '#7a5a3c', rough: 0.6, coat: 0.3 });
          const gr = []; for (let i = -3; i <= 3; i++) gr.push([[i / 2, -1.5, 0.002], [i / 2, 1.5, 0.002]], [[-1.5, i / 2, 0.002], [1.5, i / 2, 0.002]]); S.lines(gr, { c: '#cbc4b4', opacity: 1, w: 1.1 });
          // lamp stand: a post behind the board, an arm, and a flat lamp head with its lens facing down
          const py = BHALF + 0.34; S.box([0.7, 0.62, 0.14], [0, BHALF + 0.35, -0.15], { c: '#24262a', rough: 0.5 }); cyl(0.075, 0.075, LENS + 0.55, steel, [0, py, (LENS + 0.55) / 2 - 0.1], 40);
          S.box([0.2, 0.86, 0.13], [0, py - 0.38, LENS + 0.27], { c: '#24262a', rough: 0.5 }); cyl(0.13, 0.13, 0.24, black, [0, py, LENS + 0.27], 40); cyl(0.035, 0.035, 0.2, steel, [0.17, py, LENS + 0.27], 24).rotation.y = PI / 2;
          cyl(1.52, 1.42, 0.2, black, [0, 0, LENS + 0.12], 96); cyl(1.58, 1.58, 0.05, steel, [0, 0, LENS + 0.02], 96);
          const lens = new THREE.Mesh(new THREE.CircleGeometry(1.5, 72).rotateX(PI), S.mat('#fff4d8', { glow: 0.9, rough: 0.3 })); lens.position.z = LENS - 0.008; S.add(lens);
          st.body = new THREE.Group(); S.add(st.body);
          st.pin = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1, 20), steel); S.add(st.pin);
          st.sh = [0, 1].map((i) => { const g = new THREE.BufferGeometry(), id = []; g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(3 * NH), 3)); for (let j = 1; j + 1 < NH; j++) id.push(0, j, j + 1); g.setIndex(id); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(dk ? '#3a3733' : '#57524a'), side: THREE.DoubleSide })); m.position.z = 0.004 + 0.0002 * i; m.frustumCulled = false; S.add(m); return m; });
          st.shE = S.lines([], { c: 'c2', w: 2.6, opacity: 1 }); st.rays = S.lines([], { c: 'hl', w: 1.4, opacity: dk ? 0.75 : 0.85 });
          st.shL = S.label('', [0, 0, 0], { small: true, c: dk ? 'ink' : '#c04a1c' });
          const brick = S.canvasTexture(256, 256, (a, b) => { const n = S.noise.fbm3(a * 9, b * 9, 1, 4), p = S.noise.noise3(a * 110, b * 110, 3) > 0.76 ? 18 : 0; return [168 + 34 * (n - 0.5) - p, 84 + 26 * (n - 0.5) - p, 62 + 22 * (n - 0.5) - p]; }),
            maple = S.canvasTexture(256, 256, (a, b) => { const n = S.noise.fbm3(a * 2.2, b * 9, 3.1, 4), r = 0.5 + 0.5 * Math.sin((b * 5 + 2.6 * n) * TAU); return [214 - 30 * r, 172 - 34 * r, 118 - 32 * r]; });
          const mats = [S.mat('#2c5a9e', { rough: 0.32, coat: 0.7, coatRough: 0.12 }), S.mat('#ffffff', { map: brick, rough: 0.95, coat: 0 }), S.mat('#ffffff', { map: maple, rough: 0.5, coat: 0.25 }), S.mat('#d3d8dd', { metal: 0.95, rough: 0.27 }), S.mat('#5b7f8f', { metal: 0.35, rough: 0.42 })];
          st.build = (k) => {
            if (st.bk === k) return; st.bk = k; while (st.body.children.length) { const c = st.body.children[0]; st.body.remove(c); c.geometry?.dispose?.(); }
            const s = M.SOLIDS[k], ch = 0.016; let geo;
            // a prism with fine rounded edges: the outline is drawn in by ch and the bevel brings it back to size
            const prism = (P, h) => { const n = P.length, In = P.map((p, i) => { const a = P[(i + n - 1) % n], b = P[(i + 1) % n], u = [p[0] - a[0], p[1] - a[1]], w = [b[0] - p[0], b[1] - p[1]], lu = Math.hypot(...u), lw = Math.hypot(...w); return [p[0] - ch * u[1] / lu - ch * w[1] / lw, p[1] + ch * u[0] / lu + ch * w[0] / lw]; }), g = new THREE.ExtrudeGeometry(new THREE.Shape(In.map((q) => new THREE.Vector2(...q))), { depth: h - 2 * ch, bevelEnabled: true, bevelSize: ch, bevelThickness: ch, bevelSegments: 3 }).translate(0, 0, -h / 2 + ch); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 + 0.38 * uv.getX(i), 0.5 + 0.38 * uv.getY(i)); return g; };
            if (s.cyl) geo = new THREE.LatheGeometry([[0, -1], [s.cyl[0] - ch, -1], [s.cyl[0] - 0.3 * ch, -1 + 0.6 * ch], [s.cyl[0], -1 + 2 * ch], [s.cyl[0], 1 - 2 * ch], [s.cyl[0] - 0.3 * ch, 1 - 0.6 * ch], [s.cyl[0] - ch, 1], [0, 1]].flatMap(([x, y], i, a) => (i === 0 || i === a.length - 1 ? [[x, y]] : [[x, y], [x, y]])).map(([x, y]) => new THREE.Vector2(x, y * s.cyl[1] / 2)), 128).rotateX(PI / 2);
            else if (s.prof) geo = prism(s.prof, 2 * Math.max(...s.parts[0].v.map((p) => p[1]))).rotateX(PI / 2);
            else if (k === 2) {
              const pos = [], uv = []; s.f.forEach((F) => F.forEach((i, j) => { pos.push(...s.v[i]); uv.push([0.1, 0.9, 0.5][j], [0.1, 0.1, 0.9][j]); })); geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.computeVertexNormals();
            } else { const [a, b, c] = [0, 1, 2].map((i) => Math.max(...s.v.map((p) => p[i]))); geo = prism([[-a, -b], [a, -b], [a, b], [-a, b]], 2 * c); }
            st.body.add(new THREE.Mesh(geo, mats[k]));
            if (k === 0) {                 // a die: opposite faces add up to seven
              const h = 0.675, d = 0.36, pts = { 1: [[0, 0]], 2: [[-d, -d], [d, d]], 3: [[-d, -d], [0, 0], [d, d]], 4: [[-d, -d], [d, d], [-d, d], [d, -d]], 5: [[-d, -d], [d, d], [-d, d], [d, -d], [0, 0]], 6: [[-d, -d], [d, d], [-d, d], [d, -d], [-d, 0], [d, 0]] }, white = S.mat('#f5f2ea', { rough: 0.4, coat: 0.3 });
              [[1, [0, 0, 1]], [6, [0, 0, -1]], [2, [0, -1, 0]], [5, [0, 1, 0]], [3, [1, 0, 0]], [4, [-1, 0, 0]]].forEach(([m, nr]) => { const [e, g] = M.frameOf(nr); pts[m].forEach(([x, y]) => { const c = new THREE.Mesh(new THREE.CircleGeometry(0.105, 36), white); c.position.set(...add(sc(nr, h + 0.0015), add(sc(e, x), sc(g, y)))); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...nr)); st.body.add(c); }); });
            }
          };
          const C = [0, 0, CZ], up = new THREE.Vector3(0, 1, 0);
          st.pose = (v2, q, keepKnob) => {
            if (!keepKnob) st.pd = pinOf(v2.solid, q);
            st.build(v2.solid); st.body.position.set(...C); st.body.quaternion.set(q[1], q[2], q[3], q[0]);
            const p = M.qrot(q, st.pd); st.pin.position.set(...add(C, sc(p, 0.95))); st.pin.quaternion.setFromUnitVectors(up, new THREE.Vector3(...p)); st.pin.scale.y = 1.1; if (!keepKnob) st.knob.at(add(C, sc(p, KN)));
            const H = shadowHulls(v2.solid, q);
            st.sh.forEach((m, i) => { m.visible = !!H[i]; if (!H[i]) return; const A = m.geometry.attributes.position; for (let j = 0; j < NH; j++) { const a = H[i][Math.min(j, H[i].length - 1)]; A.setXYZ(j, a[0], a[1], 0); } A.needsUpdate = true; });
            const E = H[1] ? [...outside(H[0], H[1]), ...outside(H[1], H[0])] : H[0].map((a, i) => [a, H[0][(i + 1) % H[0].length]]);
            st.shE.update(E.map(([a, b]) => [[...a, 0.008], [...b, 0.008]]));
            const all = M.hull(H.flat()), zOf = (a) => { let z = CZ; for (const w of M.SOLIDS[v2.solid].v) { const x = M.qrot(q, w); if (Math.hypot(x[0] - a[0], x[1] - a[1]) < 1e-6) z = Math.max(z === CZ ? -9 : z, x[2] + CZ); } return z; }, step = Math.max(1, Math.round(all.length / 10)), rr = [];
            all.forEach((a, i) => { if (i % step === 0) { rr.push([[...a, LENS - 0.02], [...a, zOf(a)]], [[...a, zOf(a)], [...a, 0.01]]); } }); st.rays.update(rr);
            const low = all.reduce((a, b) => (b[0] - 0.5 * b[1] > a[0] - 0.5 * a[1] ? b : a)); st.shL.set([low[0] + 0.1, low[1] - 0.1, 0], T(tx`area \(${fmt(M.shadowArea(v2.solid, M.bodyDir(q)), 2)}\)`, tx`面積 \(${fmt(M.shadowArea(v2.solid, M.bodyDir(q)), 2)}\)`));
            S.invalidate();
          };
          st.shL.o.dy = 14;
          st.knob = S.handle(C, { r: 0.085, sphere: [C, KN], onDrag: (p) => {
            st.anim?.pause?.(); from = null; const q0 = now(), old = M.qrot(q0, st.pd), nw = sc(sub([p.x, p.y, p.z], C), 1 / KN); let q = M.qmul(M.qbetween(old, nw), q0); const n = Math.hypot(...q); q = q.map((x) => x / n); st.hand = q;
            st.pose(st.v, q, true); cauchySide(ctx, st, st.v, q, true); return [p.x, p.y, p.z];
          } });
        },
        update(S, vv) { st.v = vv; show(now(), !!st.hand); },
        fallback(c, vv) { st.flat = true; st.v = vv; L.setText(st.cap1, T('A solid seen from the lamp, with its shadow behind it.', '光源の側から見た立体と、その後ろにできる影。')); show(now(), !!st.hand); },
      });
      if (!st.__v3 && !st.flat) cauchySide(ctx, st, v, now(), !!st.hand);
    },
  };

  /* ---------- 3. length and surface by counting ---------- */
  const NC = 4000, CTRL = [[1.35, 0.25], [0.25, 1.45], [-1.45, 0.75], [-0.2, -0.35], [1.0, -1.2], [-0.95, -1.3], [-0.35, 0.95]];
  // where the knob sits on the knotted tube: the bend nearest the reader, on its outer side
  const KT = (() => { const e = [0.52, -0.74, 0.43]; let b = null; for (let i = 0; i < 400; i++) { const p = M.trefoil(i / 400); if (!b || dot(p, e) > dot(b.p, e)) b = { p, t: i / 400 }; } const t = sub(M.trefoil(b.t + 1e-3), M.trefoil(b.t - 1e-3)), l = norm(t), u = sc(t, 1 / l), n = sub([0.72, -0.25, 0.65], sc(u, dot([0.72, -0.25, 0.65], u))); return { p: b.p, n: sc(n, 1 / norm(n)) }; })();
  let lines2 = null, lines3 = null;
  const getLines = () => { if (!lines2) { const a = M.rng(271828), b = M.rng(314159); lines2 = Array.from({ length: NC }, () => M.line2(a)); lines3 = Array.from({ length: NC }, () => M.line3(b)); } };
  function croftonData(st, v) {
    getLines(); st.C ||= CTRL.map((p) => p.slice());
    const k2 = st.C.flat().map((x) => x.toFixed(3)).join();
    if (st.k2 !== k2) { st.k2 = k2; st.P = M.closedCurve(st.C); st.len = M.closedLen(st.P); let s = 0; st.r2 = new Float64Array(NC); lines2.forEach((l, i) => { s += M.cross2(st.P, l).length; st.r2[i] = s / (i + 1); }); }
    const k3 = `${v.body}|${v.size}`;
    if (st.k3 !== k3) { st.k3 = k3; st.mesh = M.bodyMesh(v.body, v.size); st.hits = []; st.r3 = []; st.rv = []; st.s3 = st.sv = 0; }
    for (let i = st.hits.length; i < v.n; i++) { const h = M.pierce(st.mesh, lines3[i]); st.hits.push(h); st.s3 += h.length; for (let j = 0; j + 1 < h.length; j += 2) st.sv += h[j + 1] - h[j]; st.r3.push(st.s3 / (i + 1)); st.rv.push(st.sv / (i + 1)); }
    return st;
  }
  const SHOW2 = 46, SHOW3 = 30;
  function croftonSide(ctx, st, v) {
    croftonData(st, v); const n = v.n, S0 = M.BODIES[v.body].S(v.size), V0 = M.BODIES[v.body].V(v.size), Lh = M.lengthOf(st.r2[n - 1]), Sh = M.surfaceOf(st.r3[n - 1]), Vh = M.volumeOf(st.rv[n - 1]);
    st.g2.replaceChildren(); st.g3.replaceChildren();
    const f = L.fig(st.g2, { x: [-2.12, 2.12], y: [-2.12, 2.12], equal: true, axes: false, maxH: 330 }), R = M.RD;
    f.circle(0, 0, R, { c: 'ink', w: 1.2, op: 0.55 });
    let c2 = 0; for (let i = Math.max(0, n - SHOW2); i < n; i++) { const [a, b, p] = lines2[i], h = Math.sqrt(R * R - p * p); f.seg([a * p - b * h, b * p + a * h], [a * p + b * h, b * p - a * h], { c: 'muted', w: 1, op: 0.6, layer: 'under' }); }
    f.line([...st.P, st.P[0]], { c: 'c1', w: 3.2 });
    for (let i = Math.max(0, n - SHOW2); i < n; i++) M.cross2(st.P, lines2[i]).forEach((q) => { c2++; f.dot(q[0], q[1], { c: 'c2', r: 3.4 }); });
    st.C.forEach((p, i) => f.handle(p[0], p[1], { c: 'hl', r: 6.5, label: T(`curve point ${i + 1}`, `曲線の点 ${i + 1}`), onDrag: (x, y) => { const q = Math.hypot(x, y), k = q > 1.7 ? 1.7 / q : 1; st.C[i] = [x * k, y * k]; ctx.redraw(); } }));
    const g = L.fig(st.g3, { x: [0, 3.65], y: [0.4, 1.6], aspect: 0.5, maxH: 240, xlabel: T('lines so far', 'これまでの直線の数'), ticksX: LOGX }), cl = (y) => L.clamp(y, 0.4, 1.6);
    g.hline(1, { c: 'ink', w: 1.2, dash: '5 4' });
    g.line(logPts(st.r3.map((y) => cl(M.surfaceOf(y) / S0)), n), { c: 'c3', w: 2.6 }); g.line(logPts(st.rv.map((y) => cl(M.volumeOf(y) / V0)), n), { c: 'c4', w: 1.8 }); g.line(logPts(Array.from(st.r2.subarray(0, n), (y) => cl(M.lengthOf(y) / st.len)), n), { c: 'c1', w: 2.6 });
    st.leg.replaceChildren();
    L.legend(st.leg, [{ c: 'c1', label: T('plane curve: length', '平面曲線：長さ') }, { c: 'c3', label: T('solid: surface area', '立体：表面積') }, { c: 'c4', label: T('solid: volume', '立体：体積') }, { c: 'c2', kind: 'dot', label: T('a crossing or a piercing', '交点、または貫く点') }]);
    ctx.readout([{ k: T('curve: hits per line', '曲線：1本あたりの交点'), v: fmt(st.r2[n - 1], 3) }, { k: T('length, counted', '数えた長さ'), v: fmt(Lh, 2), tone: 'key' }, { k: T('true', '真の値'), v: fmt(st.len, 2) }, { k: T('solid: hits per line', '立体：1本あたりの点'), v: fmt(st.r3[n - 1], 3) }, { k: T('surface, counted', '数えた表面積'), v: fmt(Sh, 2), tone: 'key' }, { k: T('true', '真の値'), v: fmt(S0, 2) }, { k: T('volume, counted', '数えた体積'), v: fmt(Vh, 2) }, { k: T('true', '真の値'), v: fmt(V0, 2) }],
      T('Bending or knotting changes which lines hit, never the average number of hits: that depends only on the length of the curve, or the area of the surface.', '曲げても結んでも、変わるのはどの直線が当たるかだけです。平均の回数は変わらず、曲線の長さ、あるいは曲面の面積だけで決まります。'));
  }
  function croftonFlat(st, v) {
    croftonData(st, v); st.v3.replaceChildren();
    const f = L.fig(st.v3, { x: [-2.1, 2.1], y: [-2.1, 2.1], equal: true, axes: false, maxH: 420 }), e = M.frameOf([0.52, -0.72, 0.46]), P = (p) => [dot(p, e[0]), dot(p, e[1])];
    f.circle(0, 0, 2, { c: 'ink', w: 1.2, op: 0.5 });
    st.mesh.rings.forEach((r, i) => { if (i % (v.body === 2 ? 2 : 3) === 0) f.poly(r.map(P), { c: 'c3', fo: 0.05, w: 0.8, op: 0.7 }); });
    for (let i = Math.max(0, v.n - SHOW3); i < v.n; i++) { const { u, p } = lines3[i], h = Math.sqrt(4 - dot(p, p)); f.seg(P(sub(p, sc(u, h))), P(add(p, sc(u, h))), { c: 'muted', w: 1, op: 0.7 }); st.hits[i].forEach((t) => f.dot(...P(add(p, sc(u, t))), { c: 'c2', r: 3.4 })); }
  }
  D['ig-crofton'] = {
    three: true,
    render(ctx, v) {
      const st = frame3(ctx, T('The latest 30 of the random rods through a ball of radius 2, and the solid inside it. Orange beads mark where a rod goes in or comes out. Drag the gold knob to swell the solid.', '半径2の球を貫くでたらめな棒の最新30本と、その中の立体。棒が入る点と出る点に橙の玉を付けています。金色のつまみをドラッグすると立体が太ります。'), T('The latest 46 random lines through a disc of radius 2, and a closed curve. Drag any gold point to bend it.', '半径2の円板を通るでたらめな直線の最新46本と、閉じた曲線。金色の点をドラッグすると形が変わります。'), T('What the counts say, divided by the true value', '回数から求めた値と、真の値との比'));
      st.anim?.stop(); st.bar.replaceChildren(); st.v = v; let acc = 0;
      st.anim = L.animator(st.bar, (dt) => {
        if (dt <= 0) return true; acc += dt; if (acc < 0.12) return true; acc = 0;
        if (st.v.n >= NC) return false; const n = Math.min(NC, st.v.n + 5); st.v = { ...st.v, n }; ctx.set('n', n, true);
        croftonSide(ctx, st, st.v); if (st.flat) croftonFlat(st, st.v); else st.rods3?.(st.v); return n < NC;
      }, { autoplay: false, playLabel: T('Throw more lines', '直線を増やす') });
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.98, maxH: 560, camera: [4.3, -6.0, 3.6], target: [0, 0, 0], fov: 33,
        init(S) {
          st.flat = false; S.backdrop();
          const THREE = S.THREE, brass = S.mat('#c9a14a', { metal: 0.92, rough: 0.28 });
          const hoop = (n) => { const m = new THREE.Mesh(new THREE.TorusGeometry(M.RB + 0.03, 0.016, 10, 160), brass); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...n)); m.castShadow = true; S.add(m); };
          hoop([0, 0, 1]); hoop([1, 0, 0]); hoop([0, 1, 0]);
          st.sm = S.mat('c3', { rough: 0.3, coat: 0.7, coatRough: 0.12 }); st.solids = [];
          st.rods = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.013, 0.013, 1, 10), S.mat('#c6ccd3', { metal: 0.95, rough: 0.25 }), SHOW3); st.rods.castShadow = true; st.rods.frustumCulled = false; S.add(st.rods);
          st.bd = S.points([], { c: 'c2', r: 0.058, max: SHOW3 * 12, coat: 0.6 });
          const up = new THREE.Vector3(0, 1, 0), Q = new THREE.Quaternion(), mt = new THREE.Matrix4(), one = new THREE.Vector3();
          st.rods3 = (v2) => {
            const pts = []; let k = 0;
            for (let i = Math.max(0, v2.n - SHOW3); i < v2.n; i++) { const { u, p } = lines3[i], h = Math.sqrt(4 - dot(p, p)); Q.setFromUnitVectors(up, S.V(u)); mt.compose(S.V(p), Q, one.set(1, 2 * h, 1)); st.rods.setMatrixAt(k++, mt); st.hits[i].forEach((t) => pts.push(add(p, sc(u, t)))); }
            st.rods.count = k; st.rods.instanceMatrix.needsUpdate = true; st.bd.update(pts); S.invalidate();
          };
          const edge = (b, s) => (b === 0 ? [1, -0.0001, 0].map((x) => x * 1.72 * s) : b === 1 ? [1.18 + 0.6 * s, 0, 0] : null);
          st.knobAt = (v2) => { if (v2.body < 2) return edge(v2.body, v2.size); return add(KT.p, sc(KT.n, 0.36 * v2.size)); };
          st.knob = S.handle([1, 0, 0], { r: 0.095, facing: true, onDrag: (q) => {
            const b = st.v.body; let s; if (b === 0) s = Math.hypot(q.x, q.y, q.z) / 1.72; else if (b === 1) s = (Math.hypot(q.x, q.y) - 1.18) / 0.6; else s = dot(sub([q.x, q.y, q.z], KT.p), KT.n) / 0.36;
            ctx.set('size', L.clamp(s, 0.4, 1)); return st.knobAt({ ...st.v, size: L.clamp(Math.round(s * 20) / 20, 0.4, 1) });
          } });
          st.shape = (v2) => {
            const key = `${v2.body}|${v2.size}`, b = v2.body; st.solids.forEach((o) => { o.visible = false; });
            if (st.solids[b]?.userData.key !== key) {
              const { rings, closed } = st.mesh, m = rings.length, nv = rings[0].length, pos = [], idx = []; rings.forEach((r) => r.forEach((p) => pos.push(...p)));
              for (let i = 0; i < (closed ? m : m - 1); i++) for (let j = 0; j < nv; j++) { const a = i * nv + j, b1 = i * nv + (j + 1) % nv, c = ((i + 1) % m) * nv + j, d = ((i + 1) % m) * nv + (j + 1) % nv; idx.push(a, b1, d, a, d, c); }
              const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
              if (b === 0) { const N = g.getAttribute('normal'), P = g.getAttribute('position'); for (let i = 0; i < P.count; i++) { const q = [P.getX(i), P.getY(i), P.getZ(i)], h = norm(q); N.setXYZ(i, q[0] / h, q[1] / h, q[2] / h); } }
              if (st.solids[b]) refill(st.solids[b].geometry, g); else { const o = new THREE.Mesh(g, st.sm); o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; st.solids[b] = o; S.add(o); }
              st.solids[b].userData.key = key;
            }
            st.solids[b].visible = true; S.invalidate();
          };
        },
        update(S, vv) { st.v = vv; croftonSide(ctx, st, vv); st.shape(vv); st.rods3(vv); st.knob.at(st.knobAt(vv)); },
        fallback(c, vv) { st.flat = true; L.setText(st.cap1, T('The latest 30 random lines through a ball of radius 2, seen from one side, and the solid inside it. Orange dots mark where a line goes in or comes out.', '半径2の球を貫くでたらめな直線の最新30本と、その中の立体を横から見た図。直線が入る点と出る点に橙の点を付けています。')); croftonSide(c, st, vv); croftonFlat(st, vv); },
      });
      if (!st.__v3 && !st.flat) croftonSide(ctx, st, v);
    },
  };
})();
