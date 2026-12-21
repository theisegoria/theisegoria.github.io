'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const nt = (x, d = 3) => { if (!Number.isFinite(x)) return '\\infty'; const s = (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d); return s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s; };

  /* ---------------- models (no DOM) ---------------- */
  function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const orient = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);   // > 0: left turn
  const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
  // point sets in the box [-1, 1]^2: 0 uniform in a disc, 1 on a circle, 2 on a parabola (the sorting reduction)
  function pointSet(kind, n, seed) {
    const r = rng(seed * 7919 + kind * 31 + n), P = [];
    for (let i = 0; i < n; i++) {
      if (kind === 0) { const rr = 0.92 * Math.sqrt(r()), a = 2 * Math.PI * r(); P.push([rr * Math.cos(a), rr * Math.sin(a)]); }
      else if (kind === 1) { const a = 2 * Math.PI * ((i + 0.15 * r()) / n); P.push([0.9 * Math.cos(a), 0.9 * Math.sin(a)]); }
      else { const x = -0.95 + 1.9 * r(); P.push([x, 1.9 * x * x - 0.85]); }
    }
    if (kind === 1) { for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [P[i], P[j]] = [P[j], P[i]]; } }
    return P;
  }
  // Jarvis march: record each hull vertex and the candidate scan; tests counts orientation tests
  function giftWrap(P) {
    const n = P.length; if (n < 3) return { hull: P.map((_, i) => i), steps: [], tests: 0 };
    let start = 0; for (let i = 1; i < n; i++) if (P[i][0] < P[start][0] || (P[i][0] === P[start][0] && P[i][1] < P[start][1])) start = i;
    const hull = [], steps = []; let p = start, tests = 0;
    for (let guard = 0; guard <= n; guard++) {
      hull.push(p);
      const q0 = (p + 1) % n; let q = q0; const scan = [];
      for (let i = 0; i < n; i++) {
        if (i === p || i === q0) continue;
        tests++; const o = orient(P[p], P[q], P[i]);
        if (o < 0 || (o === 0 && d2(P[p], P[i]) > d2(P[p], P[q]))) q = i;
        scan.push([i, q]);
      }
      steps.push({ from: p, to: q, scan });
      p = q; if (p === start) break;
    }
    return { hull, steps, tests };
  }
  // Graham scan from the lowest point: sort by angle, then a stack that pops every right turn
  function graham(P) {
    const n = P.length; let lo = 0;
    for (let i = 1; i < n; i++) if (P[i][1] < P[lo][1] || (P[i][1] === P[lo][1] && P[i][0] < P[lo][0])) lo = i;
    let cmp = 0;
    const idx = P.map((_, i) => i).filter((i) => i !== lo).sort((a, b) => { cmp++; const o = orient(P[lo], P[a], P[b]); return o > 0 ? -1 : o < 0 ? 1 : d2(P[lo], P[a]) - d2(P[lo], P[b]); });
    const stack = [lo], steps = []; let tests = 0;
    for (const i of idx) {
      while (stack.length >= 2) { tests++; if (orient(P[stack[stack.length - 2]], P[stack[stack.length - 1]], P[i]) > 0) break; const out = stack.pop(); steps.push({ pop: out, at: i, stack: stack.slice() }); }
      stack.push(i); steps.push({ push: i, stack: stack.slice() });
    }
    return { hull: stack, order: [lo, ...idx], steps, tests, sortCmp: cmp };
  }
  function bruteHullSet(P) {   // indices of extreme points: not inside or on any triangle of three others
    const n = P.length, out = [];
    for (let i = 0; i < n; i++) {
      let inside = false;
      for (let a = 0; a < n && !inside; a++) for (let b = a + 1; b < n && !inside; b++) for (let c = b + 1; c < n && !inside; c++) {
        if (a === i || b === i || c === i) continue;
        const o1 = orient(P[a], P[b], P[i]), o2 = orient(P[b], P[c], P[i]), o3 = orient(P[c], P[a], P[i]);
        if ((o1 >= 0 && o2 >= 0 && o3 >= 0) || (o1 <= 0 && o2 <= 0 && o3 <= 0)) inside = true;
      }
      if (!inside) out.push(i);
    }
    return out;
  }
  const shoelace = (Q) => Q.reduce((s, p, i) => { const q = Q[(i + 1) % Q.length]; return s + p[0] * q[1] - p[1] * q[0]; }, 0) / 2;

  // circumcircle, in-circle test (equivalently: is the lifted point d below the plane through the lifted a, b, c)
  function circum(a, b, c) {
    const dd = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]));
    const A = a[0] ** 2 + a[1] ** 2, B = b[0] ** 2 + b[1] ** 2, C = c[0] ** 2 + c[1] ** 2;
    const x = (A * (b[1] - c[1]) + B * (c[1] - a[1]) + C * (a[1] - b[1])) / dd, y = (A * (c[0] - b[0]) + B * (a[0] - c[0]) + C * (b[0] - a[0])) / dd;
    return { c: [x, y], r: Math.hypot(a[0] - x, a[1] - y) };
  }
  function incircle(a, b, c, d) {   // > 0 when d is inside the circle through a, b, c (counterclockwise)
    const m = [a, b, c].map((p) => [p[0] - d[0], p[1] - d[1], (p[0] - d[0]) ** 2 + (p[1] - d[1]) ** 2]);
    return m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
  }
  // the plane z = alpha x + beta y + gamma through three lifted points (x, y, x^2 + y^2)
  function liftPlane(a, b, c) { const C = circum(a, b, c); return { alpha: 2 * C.c[0], beta: 2 * C.c[1], gamma: C.r * C.r - C.c[0] ** 2 - C.c[1] ** 2 }; }
  // Delaunay triangulation by its defining property: every triangle whose circumcircle contains no other site
  // (O(n^4), exact for points in general position; fine for the few dozen sites used here)
  function delaunay(P) {
    const n = P.length, tris = [];
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
      const o = orient(P[i], P[j], P[k]); if (Math.abs(o) < 1e-12) continue;
      const t = o > 0 ? [i, j, k] : [i, k, j];
      let empty = true;
      for (let m = 0; m < n && empty; m++) if (m !== i && m !== j && m !== k && incircle(P[t[0]], P[t[1]], P[t[2]], P[m]) > 1e-12) empty = false;
      if (empty) tris.push(t);
    }
    return tris;
  }
  function edgesOf(tris) { const m = new Map(); tris.forEach((t, ti) => { for (let k = 0; k < 3; k++) { const a = t[k], b = t[(k + 1) % 3], key = a < b ? `${a},${b}` : `${b},${a}`; if (!m.has(key)) m.set(key, { a: Math.min(a, b), b: Math.max(a, b), tris: [] }); m.get(key).tris.push(ti); } }); return [...m.values()]; }
  function neighbors(n, tris) { const N = Array.from({ length: n }, () => new Set()); for (const t of tris) for (let k = 0; k < 3; k++) { N[t[k]].add(t[(k + 1) % 3]); N[t[(k + 1) % 3]].add(t[k]); } return N.map((s) => [...s]); }
  // Voronoi diagram as the dual: one vertex per triangle, one edge per Delaunay edge (a ray for hull edges), clipped to a box
  function clipSeg(p, q, B) {
    let t0 = 0, t1 = 1; const dx = q[0] - p[0], dy = q[1] - p[1];
    for (const [pp, qq] of [[-dx, p[0] - B[0]], [dx, B[1] - p[0]], [-dy, p[1] - B[2]], [dy, B[3] - p[1]]]) {
      if (pp === 0) { if (qq < 0) return null; continue; }
      const r = qq / pp; if (pp < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; }
    }
    return [[p[0] + t0 * dx, p[1] + t0 * dy], [p[0] + t1 * dx, p[1] + t1 * dy]];
  }
  function voronoi(P, tris, box = [-1.2, 1.2, -1.2, 1.2]) {
    const cc = tris.map((t) => circum(P[t[0]], P[t[1]], P[t[2]])), segs = [];
    for (const e of edgesOf(tris)) {
      if (e.tris.length === 2) { const s = clipSeg(cc[e.tris[0]].c, cc[e.tris[1]].c, box); if (s) segs.push(s); }
      else {
        const t = tris[e.tris[0]], o = t.find((v) => v !== e.a && v !== e.b), A = P[e.a], B = P[e.b];
        let nx = B[1] - A[1], ny = A[0] - B[0]; const mid = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
        if (nx * (P[o][0] - mid[0]) + ny * (P[o][1] - mid[1]) > 0) { nx = -nx; ny = -ny; }
        const c = cc[e.tris[0]].c, far = [c[0] + 50 * nx, c[1] + 50 * ny], s = clipSeg(c, far, box); if (s) segs.push(s);
      }
    }
    return { cc, segs };
  }
  function nearestBrute(P, q) { let b = 0; for (let i = 1; i < P.length; i++) if (d2(P[i], q) < d2(P[b], q)) b = i; return b; }
  // greedy walk on the Delaunay graph: always step to the neighbor nearest the query; ends at the nearest site
  function greedyWalk(P, N, q, start = 0) {
    const path = [start]; let cur = start, dist = 1;
    for (let guard = 0; guard < P.length; guard++) {
      let best = cur; for (const j of N[cur]) { dist++; if (d2(P[j], q) < d2(P[best], q)) best = j; }
      if (best === cur) break; cur = best; path.push(cur);
    }
    return { path, nearest: cur, dist };
  }
  // the largest empty circle centered inside the convex hull: at a Voronoi vertex (or on the hull boundary, ignored here)
  function largestEmpty(P, tris) {
    const H = graham(P).hull.map((i) => P[i]); let best = null;
    tris.forEach((t) => { const C = circum(P[t[0]], P[t[1]], P[t[2]]), inside = H.every((p, i) => orient(p, H[(i + 1) % H.length], C.c) >= -1e-12); if (inside && (!best || C.r > best.r)) best = { ...C, tri: t }; });
    return best;
  }
  const M = { rng, orient, d2, pointSet, giftWrap, graham, bruteHullSet, shoelace, circum, incircle, liftPlane, delaunay, edgesOf, neighbors, clipSeg, voronoi, nearestBrute, greedyWalk, largestEmpty };
  (window.LabModels = window.LabModels || {})['computational-geometry'] = M;

  const movePt = (P, i, x, y) => (P.some((q, j) => j !== i && d2(q, [x, y]) < 4e-4) ? P : P.map((q, j) => (j === i ? [x, y] : q)));
  /* ================= 1. convex hulls ================= */
  const workCache = new Map();
  function workCurve(kind, seed) {
    const key = `${kind}|${seed}`;
    if (!workCache.has(key)) {
      if (workCache.size > 40) workCache.clear();
      workCache.set(key, L.seq(36, (i) => { const n = i + 5, P = pointSet(kind, n, seed), G = graham(P); return { n, jarvis: giftWrap(P).tests, graham: G.tests + G.sortCmp }; }));
    }
    return workCache.get(key);
  }
  D['cg-hull'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const key = `${v.set}|${v.n}|${v.seed}`;
      if (st.key !== key) { st.key = key; st.pts = pointSet(v.set, v.n, v.seed); }
      const P = st.pts, n = P.length, J = giftWrap(P), G = graham(P), jarvis = v.alg === 0, H = (jarvis ? J.hull : G.hull);
      const events = [];
      if (jarvis) J.steps.forEach((s) => { s.scan.forEach(([i, q]) => events.push({ t: 'test', from: s.from, i, q })); events.push({ t: 'edge', from: s.from, to: s.to }); });
      else G.steps.forEach((s) => events.push(s));
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cp1 = L.h('p', 'lab-cap', c1), h1 = L.h('div', '', c1), ah = L.h('div', '', c1), cp2 = L.h('p', 'lab-cap', c2), h2 = L.h('div', '', c2);
      L.setText(cp1, jarvis
        ? T(tx`Gift wrapping (Jarvis march): from the leftmost point, test every other point against the current candidate edge and keep the one furthest clockwise, so that all points lie to the left. Each hull edge costs \(n-2\) orientation tests, \(h(n-2)\) in all. Drag any point.`, tx`ギフト包装法（ジャービスの行進）：最も左の点から始め、ほかのすべての点を現在の候補の辺と比べて最も時計回りの点を残し、すべての点が左側にくるようにします。凸包の辺一本に \(n-2\) 回の向きの判定がかかり、全部で \(h(n-2)\) 回です。どの点もドラッグできます。`)
        : T(tx`Graham scan: sort the points by angle around the lowest one (thin lines), then walk through them with a stack, popping the top whenever the last three points make a right turn. Every point is pushed once and popped at most once, so after the \(O(n\log n)\) sort the scan is linear. Drag any point.`, tx`グラハムの走査：最も下の点のまわりの角度で点を整列し（細い線）、スタックを使って順にたどり、最後の三点が右に曲がるたびに先頭を取り除きます。どの点も一度だけ積まれ、高々一度だけ取り除かれるので、\(O(n\log n)\) の整列のあとの走査は線形です。どの点もドラッグできます。`));
      L.setText(cp2, T(tx`Orientation tests (plus sort comparisons for Graham) against \(n\) on this family of point sets. Gift wrapping costs \(nh\): cheap when few points are on the hull, quadratic when all are. No algorithm can beat \(n\log n\) in general, because points on a parabola come out of any hull algorithm sorted.`, tx`この種類の点集合について、向きの判定の回数（グラハムでは整列の比較も含む）を \(n\) に対して描いています。ギフト包装法の費用は \(nh\) で、凸包上の点が少なければ安く、すべてが凸包上なら 2 乗になります。放物線上の点はどの凸包のアルゴリズムからも整列されて出てくるので、一般に \(n\log n\) より速いアルゴリズムはありません。`));
      const draw = (u) => {
        h1.replaceChildren();
        const f = L.fig(h1, { x: [-1.15, 1.15], y: [-1.15, 1.15], equal: true, axes: false, grid: false, maxH: 400 });
        const done = u >= events.length, k = Math.min(events.length, Math.floor(u));
        let chain = [], scanLine = null, cand = null;
        if (done) chain = [...H, H[0]];
        else if (jarvis) {
          const edges = events.slice(0, k).filter((e) => e.t === 'edge'); chain = edges.length ? [edges[0].from, ...edges.map((e) => e.to)] : [J.steps[0].from];
          const e = events[k]; if (e && e.t === 'test') { scanLine = [e.from, e.i]; cand = [e.from, e.q]; }
        } else {
          const e = k > 0 ? events[k - 1] : { stack: [G.order[0]] }; chain = e.stack;
          G.order.slice(1).forEach((i) => f.seg(P[G.order[0]], P[i], { c: 'muted', w: 0.7, op: 0.45, layer: 'under' }));
          if (e.pop !== undefined) f.dot(...P[e.pop], { c: 'c2', r: 7, hollow: true });
        }
        if (done) f.poly(H.map((i) => P[i]), { c: 'c1', fill: 'c1', fo: 0.12, w: 0, layer: 'under' });
        f.line(chain.map((i) => P[i]), { c: done ? 'c1' : 'c2', w: 2.4 });
        if (scanLine) f.seg(P[scanLine[0]], P[scanLine[1]], { c: 'muted', w: 1, dash: '3 3' });
        if (cand) f.seg(P[cand[0]], P[cand[1]], { c: 'hl', w: 2.2 });
        if (v.set === 2 && done) { const lh = J.hull, every = n <= 20 ? 1 : 5; lh.forEach((i, r) => { if (r % every === 0 || r === lh.length - 1) f.text(P[i][0], P[i][1], String(r + 1), { anchor: 'middle', dy: -10, small: true, c: 'c4', layer: 'main' }); }); }
        P.forEach((p, i) => { if (done) f.handle(p[0], p[1], { c: H.includes(i) ? 'c1' : 'muted', bounds: [-1.1, 1.1, -1.1, 1.1], onDrag: (x, y) => { st.pts = movePt(P, i, x, y); ctx.redraw(); } }); else f.dot(p[0], p[1], { c: H.includes(i) ? 'c1' : 'muted', r: 4.5 }); });
      };
      st.anim = L.animator(ah, (dt, t, lab) => {
        const u = Math.min(events.length, t * Math.max(4, events.length / 9)); draw(u);
        lab.textContent = u >= events.length ? T('hull complete', '凸包が完成') : T(`step ${Math.floor(u) + 1} of ${events.length}`, `${Math.floor(u) + 1} / ${events.length} 手目`);
        return u < events.length;
      }, { autoplay: false, once: true, initialT: 1e5, playLabel: T('Run the algorithm', 'アルゴリズムを実行') });
      // work against n
      const W = workCurve(v.set, v.seed), ymax = Math.max(...W.map((w) => Math.max(w.jarvis, w.graham))) * 1.1;
      const g = L.fig(h2, { x: [5, 40], y: [0, ymax], aspect: 0.8, maxH: 360, xlabel: tx`\(n\)`, ylabel: T('operations', '操作の回数') });
      g.line(W.map((w) => [w.n, w.jarvis]), { c: 'c2', w: 2.2 });
      g.line(W.map((w) => [w.n, w.graham]), { c: 'c3', w: 2.2 });
      g.line(L.sample(5, 40, 60, (x) => [x, x * Math.log2(x)]), { c: 'muted', dash: '4 3', w: 1.4 });
      const cur = W.find((w) => w.n === v.n);
      if (cur) { g.dot(v.n, cur.jarvis, { c: 'c2', r: 5 }); g.dot(v.n, cur.graham, { c: 'c3', r: 5 }); }
      L.legend(ctx.host, [{ c: 'c1', kind: 'fill', label: T('convex hull', '凸包') }, { c: 'hl', label: T('current candidate edge', '現在の候補の辺') }, { c: 'c2', label: T('gift wrapping: chain so far; work', 'ギフト包装法：途中の鎖、手間') }, { c: 'c3', label: T('Graham scan work', 'グラハムの走査の手間') }, { c: 'muted', dash: true, label: tx`\(n\log_2 n\)` }]);
      const area = shoelace(H.map((i) => P[i]));
      ctx.readout([
        { k: T(tx`points \(n\); hull vertices \(h\)`, tx`点の数 \(n\)、凸包の頂点数 \(h\)`), v: tx`\(${n}\); \(${H.length}\)`, tone: 'key' },
        { k: T(tx`gift wrapping tests \(h(n-2)\)`, tx`ギフト包装法の判定 \(h(n-2)\)`), v: tx`\(${J.tests}\)` },
        { k: T('Graham: sort comparisons + stack tests', 'グラハム：整列の比較＋スタックの判定'), v: tx`\(${G.sortCmp}+${G.tests}\)` },
        { k: T(tx`\(n\log_2 n\)`, tx`\(n\log_2 n\)`), v: tx`\(${nt(n * Math.log2(n), 1)}\)` },
        { k: T('hull area (shoelace)', '凸包の面積（靴ひも公式）'), v: tx`\(${nt(area, 3)}\)` },
      ], v.set === 2 ? T(tx`Every point of a parabola is a hull vertex, and going round the hull lists them by increasing \(x\) (the numbers). A hull algorithm therefore sorts, and sorting needs \(\log_2 n!\approx n\log_2 n\) comparisons.`, tx`放物線上の点はすべて凸包の頂点で、凸包を一周すると \(x\) の小さい順に並びます（数字）。ですから凸包のアルゴリズムは整列をしていることになり、整列には \(\log_2 n!\approx n\log_2 n\) 回の比較が必要です。`) : T('The orientation test, the sign of a 2 by 2 determinant, is the only geometric primitive both algorithms need.', '向きの判定、つまり 2 行 2 列の行列式の符号が、どちらのアルゴリズムにも必要な唯一の幾何的な基本操作です。'));
    },
  };

  /* ================= 2. Voronoi and Delaunay, and the lifting map (3D) ================= */
  const H0 = 0.32, SZ = 0.9;   // lifted height z = H0 + SZ (x^2 + y^2), so the paraboloid floats above the plane of the sites
  const liftZ = (p) => H0 + SZ * (p[0] * p[0] + p[1] * p[1]);
  function triangleAt(P, tris, q) {
    let best = -1, bd = Infinity;
    tris.forEach((t, i) => {
      const [a, b, c] = t.map((k) => P[k]);
      if (orient(a, b, q) >= 0 && orient(b, c, q) >= 0 && orient(c, a, q) >= 0) { best = i; bd = -1; }
      else if (bd >= 0) { const g = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3], dd = d2(g, q); if (dd < bd) { bd = dd; best = i; } }
    });
    return best;
  }
  function minAngle(P, tris) {
    let m = Math.PI;
    for (const t of tris) for (let k = 0; k < 3; k++) { const a = P[t[k]], b = P[t[(k + 1) % 3]], c = P[t[(k + 2) % 3]], u = [b[0] - a[0], b[1] - a[1]], w = [c[0] - a[0], c[1] - a[1]]; m = Math.min(m, Math.acos(Math.max(-1, Math.min(1, (u[0] * w[0] + u[1] * w[1]) / Math.hypot(...u) / Math.hypot(...w))))); }
    return m;
  }
  M.liftZ = liftZ; M.triangleAt = triangleAt; M.minAngle = minAngle;
  D['cg-delaunay'] = {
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
      const key = `${v.n}|${v.seed}`;
      if (st.key !== key) { st.key = key; st.pts = pointSet(0, v.n, v.seed + 100); st.probe = st.probe || [0.12, -0.08]; }
      const P = st.pts, tris = delaunay(P), Vd = voronoi(P, tris), h = graham(P).hull.length, ti = triangleAt(P, tris, st.probe), T0 = tris[ti];
      const C = circum(...T0.map((k) => P[k])), pl = liftPlane(...T0.map((k) => P[k])), inside = P.filter((p, i) => !T0.includes(i) && d2(p, C.c) < C.r * C.r - 1e-12).length;
      st.cur = { P, tris, T0, C, pl };
      L.setText(st.cap1, T(tx`Lift every site \(p\) onto the paraboloid \(z=|p|^2\) (drawn raised above the plane). The lower convex hull of the lifted points, seen from below, projects straight down onto the Delaunay triangulation. The orange plane through one lifted face cuts the paraboloid in a curve that projects to the circumcircle, and every other lifted point lies above the plane: no site inside the circle. Drag the gold probe on the floor to pick a triangle.`, tx`各点 \(p\) を放物面 \(z=|p|^2\) の上に持ち上げます（平面の上に浮かせて描いています）。持ち上げた点の下側凸包を下から見て真下に投影すると、ドロネー三角形分割になります。持ち上げた面の一つを通る橙の平面は放物面を曲線で切り、それを投影すると外接円になります。ほかの持ち上げた点はすべて平面より上にあるので、円の中に点はありません。床の金色の探り針をドラッグして三角形を選んでください。`));
      L.setText(st.cap2, T(tx`The Voronoi diagram (cells of points nearest each site, teal) and its dual, the Delaunay triangulation (blue), which joins two sites exactly when their cells share an edge. Each Voronoi vertex is the center of an empty circle through three sites. Drag the sites.`, tx`ボロノイ図（各点に最も近い点の領域、青緑）とその双対であるドロネー三角形分割（青）です。二つの点の領域が辺を共有するときちょうど、その二点を結びます。ボロノイ図の各頂点は、三つの点を通る空の円の中心です。点をドラッグしてください。`));
      // 2D: Voronoi + Delaunay with handles
      st.g2.replaceChildren();
      const f = L.fig(st.g2, { x: [-1.2, 1.2], y: [-1.2, 1.2], equal: true, axes: false, grid: false, maxH: 400 });
      if (v.view !== 1) Vd.segs.forEach(([a, b]) => f.seg(a, b, { c: 'c3', w: 1.6 }));
      if (v.view !== 2) edgesOf(tris).forEach((e) => f.seg(P[e.a], P[e.b], { c: 'c1', w: 1.1, op: 0.75 }));
      f.poly(T0.map((k) => P[k]), { c: 'c2', fill: 'c2', fo: 0.22, w: 1.6, layer: 'under' });
      f.circle(C.c[0], C.c[1], C.r, { c: 'c2', w: 1.8, dash: '5 4' });
      f.dot(C.c[0], C.c[1], { c: 'c2', r: 3.5 });
      P.forEach((p, i) => f.handle(p[0], p[1], { c: T0.includes(i) ? 'c2' : 'c1', bounds: [-1.1, 1.1, -1.1, 1.1], onDrag: (x, y) => { st.pts = movePt(P, i, x, y); ctx.redraw(); } }));
      f.handle(st.probe[0], st.probe[1], { c: 'hl', label: T('probe', '探り針'), bounds: [-1.1, 1.1, -1.1, 1.1], onDrag: (x, y) => { st.probe = [x, y]; ctx.redraw(); } });
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c1', label: T('Delaunay triangulation (lower hull of the lift)', 'ドロネー三角形分割（持ち上げの下側凸包）') }, { c: 'c3', label: T('Voronoi diagram', 'ボロノイ図') }, { c: 'c2', dash: true, label: T('empty circumcircle; its plane', '空の外接円とその平面') }, { c: 'hl', kind: 'dot', label: T('probe', '探り針') }]);
      ctx.readout([
        { k: T(tx`sites \(n\); hull points \(h\)`, tx`点の数 \(n\)、凸包上の点 \(h\)`), v: tx`\(${P.length}\); \(${h}\)` },
        { k: T(tx`triangles \(2n-2-h\); edges \(3n-3-h\)`, tx`三角形 \(2n-2-h\)、辺 \(3n-3-h\)`), v: tx`\(${tris.length}\); \(${edgesOf(tris).length}\)`, tone: 'key' },
        { k: T('circumradius of the probed triangle', '選んだ三角形の外接円の半径'), v: tx`\(${nt(C.r, 3)}\)` },
        { k: T('sites strictly inside that circle', 'その円の内部にある点'), v: tx`\(${inside}\)`, tone: inside ? 'warn' : 'good' },
        { k: T(tx`plane \(z=\alpha x+\beta y+\gamma\) through the lifted face`, tx`持ち上げた面を通る平面 \(z=\alpha x+\beta y+\gamma\)`), v: tx`\(${nt(pl.alpha, 2)},\ ${nt(pl.beta, 2)},\ ${nt(pl.gamma, 2)}\)` },
        { k: T('smallest angle of the triangulation', '三角形分割の最小の角'), v: tx`\(${nt(minAngle(P, tris) * 180 / Math.PI, 1)}^\circ\)` },
      ], T(tx`The plane meets the paraboloid where \(|p|^2=\alpha x+\beta y+\gamma\), which is the circle with center \((\alpha/2,\beta/2)\) and radius \(\sqrt{\gamma+(\alpha^2+\beta^2)/4}\). A site lies inside that circle exactly when its lift lies below the plane, so the empty-circle test is a convex hull test one dimension up.`, tx`平面と放物面は \(|p|^2=\alpha x+\beta y+\gamma\) で交わり、これは中心 \((\alpha/2,\beta/2)\)、半径 \(\sqrt{\gamma+(\alpha^2+\beta^2)/4}\) の円です。点がその円の内部にあるのは、持ち上げた点が平面より下にあるときちょうどなので、空の円の判定は一つ上の次元での凸包の判定です。`));
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 1.0 : 0.82, maxH: 520, camera: [2.6, -3.3, 2.0], target: [0, 0, 0.55], fov: 34,
        label: T('3D view: sites on a plane, lifted to a paraboloid; the lower hull of the lifted points projects to the Delaunay triangulation. Drag to rotate; drag the gold probe on the floor.', '3D 表示：平面上の点を放物面に持ち上げたもの。持ち上げた点の下側凸包を投影するとドロネー三角形分割になります。ドラッグで回転、床の金色の探り針をドラッグできます。'),
        init(S) {
          st.flat = false; const TH = S.THREE;
          st.parab = S.surface((r, a) => [r * Math.cos(a), r * Math.sin(a), H0 + SZ * r * r], { u: [0, 1.12], v: [0, 2 * Math.PI], nu: 40, nv: 96, c: 'c4', opacity: 0.2, rough: 0.3, coat: 0.4 });
          st.parab.material.side = TH.DoubleSide; st.parab.material.depthWrite = false;
          st.floor = S.surface((x, y) => [x, y, 0], { u: [-1.2, 1.2], v: [-1.2, 1.2], nu: 2, nv: 2, c: 'plate', rough: 0.8, coat: 0 });
          st.faceMat = S.mat('c1', { opacity: 0.42, rough: 0.3, coat: 0.5 }); st.faceMat.side = TH.DoubleSide; st.faceMat.depthWrite = false;
          st.faces = new TH.Mesh(new TH.BufferGeometry(), st.faceMat); S.add(st.faces);
          st.upEdges = S.lines([], { c: 'c1', opacity: 0.9, w: 1.4 });
          st.flEdges = S.lines([], { c: 'c1', opacity: 0.8, w: 1.2 });
          st.drops = S.lines([], { c: 'muted', opacity: 0.35, w: 1 });
          st.liftPts = S.points([[0, 0, 0]], { c: 'c1', r: 0.032, max: 64 });
          st.sites = S.points([[0, 0, 0]], { c: 'ink', r: 0.022, max: 64 });
          st.plane = S.surface(() => [0, 0, 0], { u: [-1, 1], v: [-1, 1], nu: 2, nv: 2, c: 'c2', opacity: 0.3, rough: 0.3 });
          st.plane.material.side = TH.DoubleSide; st.plane.material.depthWrite = false;
          st.liftCircle = S.tube([[0, 0, 0], [0.01, 0, 0]], { r: 0.012, c: 'c2' });
          st.floorCircle = S.tube([[0, 0, 0], [0.01, 0, 0]], { r: 0.008, c: 'c2' });
          st.hdl = S.handle([0, 0, 0], { c: 'hl', label: T('probe', '探り針'), plane: [[0, 0, 1], [0, 0, 0]], onDrag: (q) => { const x = L.clamp(q.x, -1.1, 1.1), y = L.clamp(q.y, -1.1, 1.1); st.probe = [x, y]; ctx.redraw(); return [x, y, 0]; } });
          S.fitStage?.();
        },
        update(S) {
          const cu = st.cur, TH = S.THREE, Lp = (p) => [p[0], p[1], liftZ(p)];
          const pos = []; for (const t of cu.tris) for (const k of t) pos.push(...Lp(cu.P[k]));
          const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
          st.faces.geometry.dispose(); st.faces.geometry = g;
          const E = edgesOf(cu.tris);
          st.upEdges.update(E.map((e) => [Lp(cu.P[e.a]), Lp(cu.P[e.b])]));
          st.flEdges.update(E.map((e) => [[cu.P[e.a][0], cu.P[e.a][1], 0.002], [cu.P[e.b][0], cu.P[e.b][1], 0.002]]));
          st.drops.update(cu.P.map((p) => [[p[0], p[1], 0], Lp(p)]));
          st.liftPts.update(cu.P.map(Lp)); st.sites.update(cu.P.map((p) => [p[0], p[1], 0.004]));
          const { C, pl } = cu, R = C.r * 1.25;
          st.plane.update((a, b) => { const x = C.c[0] + R * a, y = C.c[1] + R * b; return [x, y, H0 + SZ * (pl.alpha * x + pl.beta * y + pl.gamma)]; });
          const circ = L.seq(97, (i) => { const a = (2 * Math.PI * i) / 96; return [C.c[0] + C.r * Math.cos(a), C.c[1] + C.r * Math.sin(a)]; });
          st.liftCircle.update(circ.map(Lp)); st.floorCircle.update(circ.map((p) => [p[0], p[1], 0.004]));
          st.hdl.at([st.probe[0], st.probe[1], 0]);
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const cu = st.cur, f3 = L.fig(st.v3, { x: [-1.2, 1.2], y: [0, 2.6], aspect: 0.9, maxH: 380, xlabel: tx`\(x\)`, ylabel: tx`\(z=x^2+y^2\)` });
          f3.line(L.sample(-1.2, 1.2, 100, (x) => [x, x * x]), { c: 'c4', w: 1.6 });
          cu.P.forEach((p) => f3.dot(p[0], p[0] * p[0] + p[1] * p[1], { c: 'c1', r: 3.5 }));
          L.setText(st.cap1, T(tx`The lifted points seen from the side: each site \(p\) rises to height \(|p|^2\).`, tx`持ち上げた点を横から見たもので、各点 \(p\) は高さ \(|p|^2\) まで上がります。`));
        },
      });
    },
  };

  /* ================= 3. nearest neighbors and point location ================= */
  const hue = (i) => ((i * 0.6180339887) % 1) * 0.62 + 0.18;
  D['cg-nearest'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const key = `${v.n}|${v.seed}`;
      if (st.key !== key) { st.key = key; st.pts = pointSet(0, v.n, v.seed + 500); st.q = st.q || [0.55, 0.35]; }
      if (st.tkey !== key) { st.tkey = key; st.tris = delaunay(st.pts); }
      const P = st.pts, tris = st.tris, N = neighbors(P.length, tris), Vd = voronoi(P, tris, [-1.15, 1.15, -1.15, 1.15]);
      let start = 0; for (let i = 1; i < P.length; i++) if (P[i][0] + P[i][1] < P[start][0] + P[start][1]) start = i;
      const W = greedyWalk(P, N, st.q, start), nb = nearestBrute(P, st.q), LE = largestEmpty(P, tris), empty = v.mode === 1;
      L.h('p', 'lab-cap', ctx.host, empty
        ? T(tx`The largest empty circle: the biggest circle centered inside the convex hull of the sites with no site inside it, the best place for a new shop far from all the others. Its center is a Voronoi vertex, because a circle that touches fewer than three sites can still grow. Every Voronoi vertex is a candidate; the gold circle is the winner.`, tx`最大の空の円：点の凸包の内部に中心をもち、内部に点を含まない最大の円で、ほかのすべての店から離れた新しい店の場所にあたります。中心はボロノイ図の頂点です。三つより少ない点にしか触れない円はまだ大きくできるからです。ボロノイ図の頂点はどれも候補で、金色の円が最大のものです。`)
        : T(tx`Which site is nearest the query \(q\)? Its Voronoi cell (shaded) answers at once, and the Delaunay graph finds it by a greedy walk: from any site, step to the neighbor closest to \(q\) until no neighbor is closer. On the Delaunay graph this never gets stuck at a wrong site. Drag \(q\), or press Play to watch the walk.`, tx`問い合わせ点 \(q\) に最も近い点はどれでしょう。そのボロノイ領域（網掛け）がすぐに答えを与え、ドロネーのグラフは貪欲な歩みでそれを見つけます。どの点からでも、\(q\) に最も近い隣の点へ進み、それより近い隣がなくなったら止まります。ドロネーのグラフでは、この歩みが間違った点で行き詰まることはありません。\(q\) をドラッグするか、再生を押して歩みを見てください。`));
      const host = L.h('div', '', ctx.host), ah = L.h('div', '', ctx.host);
      const draw = (u) => {
        host.replaceChildren();
        const f = L.fig(host, { x: [-1.15, 1.15], y: [-1.15, 1.15], equal: true, axes: false, grid: false, maxH: 460 });
        f.raster((x, y) => { let b = 0, bd = Infinity; for (let i = 0; i < P.length; i++) { const dd = (P[i][0] - x) ** 2 + (P[i][1] - y) ** 2; if (dd < bd) { bd = dd; b = i; } } return !empty && b === nb ? 0.95 : hue(b) * 0.45; }, { cmap: 'seq', res: 3 });
        Vd.segs.forEach(([a, b]) => f.seg(a, b, { c: 'c3', w: 1.5 }));
        edgesOf(tris).forEach((e) => f.seg(P[e.a], P[e.b], { c: 'c1', w: 0.8, op: 0.45 }));
        if (empty) {
          Vd.cc.forEach((cc) => f.dot(cc.c[0], cc.c[1], { c: 'c3', r: 2.6 }));
          if (LE) { f.circle(LE.c[0], LE.c[1], LE.r, { c: 'hl', w: 2.4, fill: 'hl', fo: 0.12 }); f.dot(LE.c[0], LE.c[1], { c: 'hl', r: 5 }); LE.tri.forEach((k) => f.seg(LE.c, P[k], { c: 'hl', w: 1, dash: '3 3' })); }
          const H = graham(P).hull; f.line([...H, H[0]].map((i) => P[i]), { c: 'c2', w: 1.4, dash: '6 4' });
        } else {
          const k = Math.min(W.path.length - 1, Math.floor(u)), fr = Math.min(1, u - k);
          const pts = W.path.slice(0, k + 1).map((i) => P[i]);
          if (k < W.path.length - 1) { const a = P[W.path[k]], b = P[W.path[k + 1]]; pts.push([a[0] + fr * (b[0] - a[0]), a[1] + fr * (b[1] - a[1])]); }
          f.line(pts, { c: 'c2', w: 3 });
          W.path.slice(0, k + 1).forEach((i) => f.dot(P[i][0], P[i][1], { c: 'c2', r: 5 }));
          const cur = W.path[k]; f.circle(st.q[0], st.q[1], Math.sqrt(d2(P[cur], st.q)), { c: 'c2', w: 1, dash: '3 3' });
          f.text(P[start][0], P[start][1], T('start', '出発'), { anchor: 'middle', dy: 16, small: true, c: 'c2', layer: 'main' });
        }
        P.forEach((p) => f.dot(p[0], p[1], { c: 'ink', r: 3 }));
        if (!empty) f.handle(st.q[0], st.q[1], { c: 'hl', label: tx`\(q\)`, bounds: [-1.1, 1.1, -1.1, 1.1], onDrag: (x, y) => { st.q = [x, y]; ctx.redraw(); } });
      };
      const steps = W.path.length - 1;
      if (empty) draw(steps); else st.anim = L.animator(ah, (dt, t, lab) => {
        const u = Math.min(steps, t * 1.2); draw(u);
        lab.textContent = empty ? '' : u >= steps ? T('nearest site found', '最も近い点に到達') : T(`step ${Math.floor(u) + 1} of ${steps}`, `${Math.floor(u) + 1} / ${steps} 歩目`);
        return !empty && u < steps;
      }, { autoplay: false, once: true, initialT: 1e4, playLabel: T('Walk to the nearest site', '最も近い点まで歩く') });
      L.legend(ctx.host, empty ? [{ c: 'c3', label: T('Voronoi diagram and its vertices', 'ボロノイ図とその頂点') }, { c: 'c2', dash: true, label: T('convex hull of the sites', '点の凸包') }, { c: 'hl', label: T('largest empty circle', '最大の空の円') }] : [{ c: 'c3', label: T('Voronoi diagram', 'ボロノイ図') }, { c: 'c1', label: T('Delaunay graph', 'ドロネーのグラフ') }, { c: 'c2', label: T('greedy walk', '貪欲な歩み') }, { c: 'hl', kind: 'dot', label: tx`\(q\)` }]);
      const deg = (2 * edgesOf(tris).length) / P.length;
      ctx.readout(empty ? [
        { k: T('Voronoi vertices (candidates)', 'ボロノイ図の頂点（候補）'), v: tx`\(${tris.length}\)` },
        { k: T('largest empty radius', '最大の空の円の半径'), v: LE ? tx`\(${nt(LE.r, 3)}\)` : T('none', 'なし'), tone: 'key' },
        { k: T('its center', 'その中心'), v: LE ? tx`\((${nt(LE.c[0], 3)},\ ${nt(LE.c[1], 3)})\)` : '' },
        { k: T('average number of Voronoi neighbors', 'ボロノイ領域の隣の数の平均'), v: tx`\(${nt(deg, 2)}<6\)` },
      ] : [
        { k: T('nearest site by the walk; by brute force', '歩みによる最近点、総当たりによる最近点'), v: tx`\(${W.nearest}\); \(${nb}\)`, tone: W.nearest === nb ? 'good' : 'warn' },
        { k: T('distance to the nearest site', '最も近い点までの距離'), v: tx`\(${nt(Math.sqrt(d2(P[nb], st.q)), 3)}\)`, tone: 'key' },
        { k: T('steps of the walk', '歩みの歩数'), v: tx`\(${steps}\)` },
        { k: T('distances computed: walk against brute force', '計算した距離：歩み対総当たり'), v: tx`\(${W.dist}\) vs \(${P.length}\)` },
        { k: T('average number of Voronoi neighbors', 'ボロノイ領域の隣の数の平均'), v: tx`\(${nt(deg, 2)}<6\)` },
      ], empty ? T('With the Voronoi diagram built once in O(n log n) time, the largest empty circle is found by checking O(n) vertices, instead of searching the plane.', 'ボロノイ図を一度 O(n log n) の時間で作っておけば、平面を探す代わりに O(n) 個の頂点を調べるだけで最大の空の円が見つかります。') : T(tx`A walk from a random start takes about \(\sqrt n\) steps. Preprocessing the Voronoi diagram into a point-location structure (Kirkpatrick's hierarchy, or a trapezoidal map) answers each query in \(O(\log n)\) time after \(O(n\log n)\) preparation.`, tx`無作為な出発点からの歩みはおよそ \(\sqrt n\) 歩かかります。ボロノイ図を点位置決定の構造（カークパトリックの階層や台形分割）に前処理しておけば、\(O(n\log n)\) の準備のあと、各問い合わせに \(O(\log n)\) の時間で答えられます。`));
    },
  };
})();
