'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const EPS = 1e-9;
  const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
  const sub = (a, b) => a.map((v, i) => v - b[i]);
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const nrm = (a) => Math.hypot(...a);
  const unit = (a) => { const l = nrm(a) || 1; return a.map((v) => v / l); };
  // numbers inside TeX: ASCII minus, trimmed decimals
  const nt = (x, d = 2) => { const s = (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d); return s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s; };
  const vec = (x, d = 2) => `(${x.map((q) => nt(q, d)).join(',\\,')})`;

  /* ---------------- models (no DOM) ----------------
   * Simplex: maximize c.x subject to A x <= b, x >= 0, b >= 0, from the origin, on the tableau with slacks.
   * Entering column: most negative reduced cost (Dantzig) or the first negative one (Bland); leaving row by the
   * ratio test, ties to the smallest basic index. At the optimum the slack columns of the objective row hold the
   * dual solution y (shadow prices), and b.y = c.x* (strong duality).
   */
  function simplex(A, b, c, rule = 0) {
    const m = A.length, n = c.length, W = n + m;
    const Tb = A.map((row, i) => [...row, ...Array.from({ length: m }, (_, k) => (k === i ? 1 : 0)), b[i]]);
    const z = [...c.map((q) => -q), ...Array(m + 1).fill(0)];
    const basis = Array.from({ length: m }, (_, i) => n + i);
    const xOf = () => { const v = Array(W).fill(0); basis.forEach((bi, i) => { v[bi] = Tb[i][W]; }); return v.slice(0, n); };
    const path = [xOf()], obj = [0], enter = [], leave = [];
    let unbounded = false;
    for (let it = 0; it < 400; it++) {
      let e = -1;
      for (let j = 0; j < W; j++) if (z[j] < -EPS && (e < 0 || (rule === 0 && z[j] < z[e] - EPS))) e = j;
      if (e < 0) break;
      let r = -1, best = Infinity;
      for (let i = 0; i < m; i++) if (Tb[i][e] > EPS) { const q = Tb[i][W] / Tb[i][e]; if (q < best - 1e-12 || (Math.abs(q - best) <= 1e-12 && basis[i] < basis[r])) { best = q; r = i; } }
      if (r < 0) { unbounded = true; break; }
      const pv = Tb[r][e]; for (let j = 0; j <= W; j++) Tb[r][j] /= pv;
      for (let i = 0; i < m; i++) if (i !== r) { const f = Tb[i][e]; if (f) for (let j = 0; j <= W; j++) Tb[i][j] -= f * Tb[r][j]; }
      const f = z[e]; for (let j = 0; j <= W; j++) z[j] -= f * Tb[r][j];
      enter.push(e); leave.push(basis[r]); basis[r] = e; path.push(xOf()); obj.push(z[W]);
    }
    return { path, obj, enter, leave, y: z.slice(n, n + m), value: z[W], unbounded, x: path[path.length - 1], pivots: path.length - 1 };
  }
  // the Klee-Minty cube in R^n: x_1 <= 5, 2 sum_{j<i} 2^{i-j} x_j + x_i <= 5^i, maximize sum 2^{n-j} x_j
  function kleeMinty(n) {
    const A = [], b = [], c = [];
    for (let i = 0; i < n; i++) { const row = Array(n).fill(0); for (let j = 0; j < i; j++) row[j] = 2 ** (i - j + 1); row[i] = 1; A.push(row); b.push(5 ** (i + 1)); c.push(2 ** (n - 1 - i)); }
    return { A, b, c };
  }
  const KM3 = kleeMinty(3);
  const POLY = [
    { A: [[1, 1, 1], [2, 1, 0], [0, 1, 2], [1, 0, 1]], b: [8, 10, 10, 6], sc: [0.5, 0.5, 0.5] },
    { A: KM3.A, b: KM3.b, sc: [0.7, 0.14, 0.028], c: KM3.c },
  ];
  const det3 = (a) => a[0][0] * (a[1][1] * a[2][2] - a[1][2] * a[2][1]) - a[0][1] * (a[1][0] * a[2][2] - a[1][2] * a[2][0]) + a[0][2] * (a[1][0] * a[2][1] - a[1][1] * a[2][0]);
  function solve3(M, r) { const d = det3(M); if (Math.abs(d) < 1e-10) return null; return [0, 1, 2].map((k) => det3(M.map((row, i) => row.map((q, j) => (j === k ? r[i] : q)))) / d); }
  // vertices, faces (ordered polygons) and edges of {A x <= b, x >= 0} in R^3
  function polytope(A, b) {
    const H = [...A, [-1, 0, 0], [0, -1, 0], [0, 0, -1]], h = [...b, 0, 0, 0], V = [];
    const tol = (q) => 1e-7 * (1 + Math.abs(h[q]));
    for (let i = 0; i < H.length; i++) for (let j = i + 1; j < H.length; j++) for (let k = j + 1; k < H.length; k++) {
      const x = solve3([H[i], H[j], H[k]], [h[i], h[j], h[k]]);
      if (!x || !H.every((row, q) => dot(row, x) <= h[q] + tol(q))) continue;
      if (V.some((v) => nrm(sub(v.x, x)) < 1e-6 * (1 + nrm(x)))) continue;
      V.push({ x, tight: H.map((row, q) => q).filter((q) => Math.abs(dot(H[q], x) - h[q]) <= tol(q)) });
    }
    const faces = [];
    H.forEach((row, q) => {
      const on = V.filter((v) => v.tight.includes(q));
      if (on.length < 3) return;
      const n = unit(row), cen = [0, 1, 2].map((k) => on.reduce((s, v) => s + v.x[k], 0) / on.length);
      const u = unit(Math.abs(n[0]) < 0.9 ? cross(n, [1, 0, 0]) : cross(n, [0, 1, 0])), w = cross(n, u);
      faces.push({ plane: q, pts: on.map((v) => v.x).sort((p1, p2) => Math.atan2(dot(sub(p1, cen), w), dot(sub(p1, cen), u)) - Math.atan2(dot(sub(p2, cen), w), dot(sub(p2, cen), u))) });
    });
    const edges = [];
    for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) if (V[i].tight.filter((q) => V[j].tight.includes(q)).length >= 2) edges.push([V[i].x, V[j].x]);
    return { V: V.map((v) => v.x), faces, edges };
  }
  /* 2D linear programs by vertex enumeration: maximize o.x subject to H x <= h */
  function lp2(H, h, o) {
    let best = null;
    for (let i = 0; i < H.length; i++) for (let j = i + 1; j < H.length; j++) {
      const d = H[i][0] * H[j][1] - H[i][1] * H[j][0]; if (Math.abs(d) < 1e-12) continue;
      const x = [(h[i] * H[j][1] - H[i][1] * h[j]) / d, (H[i][0] * h[j] - h[i] * H[j][0]) / d];
      if (!H.every((row, q) => row[0] * x[0] + row[1] * x[1] <= h[q] + 1e-9)) continue;
      const val = o[0] * x[0] + o[1] * x[1];
      if (!best || val > best.value + 1e-12) best = { x, value: val };
    }
    return best;
  }
  // the workshop: wood 3 x1 + 2 x2 <= b1, labor x1 + 2 x2 <= b2; profit c1 x1 + c2 x2
  const SHOP = { A: [[3, 2], [1, 2]], c2: 3 };
  function primalDual(b1, b2, c1, c2 = SHOP.c2) {
    const A = SHOP.A, b = [b1, b2], c = [c1, c2];
    const P = lp2([A[0], A[1], [-1, 0], [0, -1]], [b1, b2, 0, 0], c);
    const Dl = lp2([[-A[0][0], -A[1][0]], [-A[0][1], -A[1][1]], [-1, 0], [0, -1]], [-c1, -c2, 0, 0], [-b1, -b2]);
    return { A, b, c, x: P.x, y: Dl.x, primal: P.value, dual: -Dl.value, slack: [b1 - dot(A[0], P.x), b2 - dot(A[1], P.x)], surplus: [A[0][0] * Dl.x[0] + A[1][0] * Dl.x[1] - c1, A[0][1] * Dl.x[0] + A[1][1] * Dl.x[1] - c2] };
  }
  // Sutherland-Hodgman: clip a polygon by a.x <= beta
  function clip(poly, a, beta) {
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const P = poly[i], Q = poly[(i + 1) % poly.length], fp = a[0] * P[0] + a[1] * P[1] - beta, fq = a[0] * Q[0] + a[1] * Q[1] - beta;
      if (fp <= 0) out.push(P);
      if ((fp < 0 && fq > 0) || (fp > 0 && fq < 0)) { const t = fp / (fp - fq); out.push([P[0] + t * (Q[0] - P[0]), P[1] + t * (Q[1] - P[1])]); }
    }
    return out;
  }
  /* Max flow by Edmonds-Karp (shortest augmenting paths by breadth-first search in the residual network).
   * Records every augmentation; the final residual reachable set S gives a minimum cut. */
  function maxflow(nNodes, edges, s, t) {
    const adj = Array.from({ length: nNodes }, () => []), arcs = [];
    edges.forEach(([u, w, cap], k) => { adj[u].push(arcs.length); arcs.push({ to: w, cap, f: 0, e: k, rev: arcs.length + 1 }); adj[w].push(arcs.length); arcs.push({ to: u, cap: 0, f: 0, e: -1, rev: arcs.length - 1 }); });
    const res = (a) => a.cap - a.f, steps = [];
    const flowOf = () => edges.map((_, k) => arcs.find((a) => a.e === k).f);
    for (let guard = 0; guard < 500; guard++) {
      const prev = Array(nNodes).fill(-1); prev[s] = -2; const q = [s];
      while (q.length && prev[t] === -1) { const u = q.shift(); for (const ai of adj[u]) { const a = arcs[ai]; if (prev[a.to] === -1 && res(a) > EPS) { prev[a.to] = ai; q.push(a.to); } } }
      if (prev[t] === -1) break;
      let bott = Infinity, v = t; const nodes = [t];
      while (v !== s) { const a = arcs[prev[v]]; bott = Math.min(bott, res(a)); v = arcs[a.rev].to; nodes.push(v); }
      v = t; while (v !== s) { const a = arcs[prev[v]]; a.f += bott; arcs[a.rev].f -= bott; v = arcs[a.rev].to; }
      steps.push({ path: nodes.reverse(), amount: bott, flow: flowOf() });
    }
    const seen = Array(nNodes).fill(false); seen[s] = true; const q = [s];
    while (q.length) { const u = q.shift(); for (const ai of adj[u]) { const a = arcs[ai]; if (!seen[a.to] && res(a) > EPS) { seen[a.to] = true; q.push(a.to); } } }
    const value = steps.reduce((acc, st) => acc + st.amount, 0);
    const cut = edges.map((e, k) => k).filter((k) => seen[edges[k][0]] && !seen[edges[k][1]]);
    return { value, steps, S: seen, cut, cutCap: cut.reduce((acc, k) => acc + edges[k][2], 0), flow: steps.length ? steps[steps.length - 1].flow : edges.map(() => 0) };
  }
  // the networks: node names, positions, edges [from, to, capacity]
  const WK = (k) => `W_${k}`, JB = (k) => `J_${k}`;
  function network(kind, cap = 9) {
    if (kind === 0) {
      const names = ['s', 'a', 'b', 'e', 'c', 'd', 't'];
      const pos = [[0.6, 3], [3.2, 5.3], [3.2, 0.7], [5.2, 3], [7.2, 5.3], [7.2, 0.7], [9.8, 3]];
      const edges = [[0, 1, 10], [0, 2, 8], [1, 4, 6], [1, 3, 5], [2, 3, 4], [2, 5, 7], [3, 4, 3], [3, 5, 5], [4, 6, cap], [5, 6, 8]];
      return { names, pos, edges, s: 0, t: 6, unit: false };
    }
    const adjW = kind === 1 ? [[1, 2], [1, 3], [2, 4], [3, 5], [4, 5]] : [[1, 2], [1, 2], [1, 2], [3, 4], [4, 5]];
    const names = ['s', ...[1, 2, 3, 4, 5].map(WK), ...[1, 2, 3, 4, 5].map(JB), 't'];
    const pos = [[0.5, 3], ...[0, 1, 2, 3, 4].map((i) => [3.2, 5.6 - 1.3 * i]), ...[0, 1, 2, 3, 4].map((i) => [7, 5.6 - 1.3 * i]), [9.7, 3]];
    const edges = [];
    for (let i = 0; i < 5; i++) edges.push([0, 1 + i, 1]);
    adjW.forEach((js, i) => js.forEach((j) => edges.push([1 + i, 5 + j, 1])));
    for (let j = 0; j < 5; j++) edges.push([6 + j, 11, 1]);
    return { names, pos, edges, s: 0, t: 11, unit: true, adjW };
  }
  // Hall: the largest deficiency max_X (|X| - |N(X)|) over sets X of workers; max matching = 5 - deficiency
  function hallDeficiency(adjW) {
    let best = 0, arg = [];
    for (let mask = 1; mask < 1 << adjW.length; mask++) {
      const X = adjW.map((_, i) => i).filter((i) => mask & (1 << i)), N = new Set(X.flatMap((i) => adjW[i]));
      if (X.length - N.size > best) { best = X.length - N.size; arg = X; }
    }
    return { deficiency: best, set: arg };
  }
  const M = { simplex, kleeMinty, POLY, polytope, lp2, SHOP, primalDual, clip, maxflow, network, hallDeficiency };
  (window.LabModels = window.LabModels || {})['linear-programming'] = M;

  /* ================= 1. the simplex method on a polytope (3D) ================= */
  const XN = [tx`\(x_1\)`, tx`\(x_2\)`, tx`\(x_3\)`];
  const varName = (j, n) => (j < n ? `x_{${j + 1}}` : `s_{${j - n + 1}}`);
  D['lp-simplex'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2); st.ah = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const k = v.poly, P = POLY[k], c = k === 1 ? P.c : [v.cx, v.cy, v.cz], sc = P.sc;
      const R = simplex(P.A, P.b, c, v.rule), poly = polytope(P.A, P.b);
      const D3 = (x) => x.map((q, i) => q * sc[i]);
      const cen = [0, 1, 2].map((i) => poly.V.reduce((s, p) => s + p[i], 0) / poly.V.length);
      const nDisp = unit(c.map((q, i) => q / sc[i]));
      st.cur = { k, P, c, sc, R, poly, D3, cen, nDisp };
      L.setText(st.cap1, k === 0
        ? T(tx`The feasible set of \(\max\,c^{\mathsf T}x\) subject to four constraints \(Ax\le b\) and \(x\ge0\): a polytope with ten vertices. The simplex method starts at the origin and walks along edges (orange), each pivot to a neighboring vertex with a larger objective, until no edge leads uphill. The plane is the level set \(c^{\mathsf T}x=z^*\) through the optimum. Drag the gold tip of \(c\) to turn the objective.`, tx`四つの制約 \(Ax\le b\) と \(x\ge0\) のもとでの \(\max\,c^{\mathsf T}x\) の実行可能集合で、頂点が十個ある多面体です。単体法は原点から出発し、辺に沿って（橙）、ピボットのたびに目的関数がより大きい隣の頂点へ進み、上り坂の辺がなくなったら止まります。平面は最適点を通る等高面 \(c^{\mathsf T}x=z^*\) です。\(c\) の金色の先端をドラッグすると目的関数の向きが変わります。`)
        : T(tx`The Klee–Minty cube: a slightly squashed cube \(x_1\le5,\ 4x_1+x_2\le25,\ 8x_1+4x_2+x_3\le125\) with objective \(4x_1+2x_2+x_3\). The largest-coefficient rule visits all \(2^3=8\) vertices; in \(n\) dimensions it takes \(2^n-1\) pivots. Axes are scaled to fit: \(x_2\) by 1/5 and \(x_3\) by 1/25 relative to \(x_1\).`, tx`クレー・ミンティの立方体です。少しつぶれた立方体 \(x_1\le5,\ 4x_1+x_2\le25,\ 8x_1+4x_2+x_3\le125\) と目的関数 \(4x_1+2x_2+x_3\) からなります。最大係数の規則は \(2^3=8\) 個の頂点をすべて訪れ、\(n\) 次元では \(2^n-1\) 回のピボットがかかります。軸は収まるように縮尺していて、\(x_1\) に対して \(x_2\) は 1/5、\(x_3\) は 1/25 です。`));
      L.setText(st.cap2, T(tx`The objective value \(z=c^{\mathsf T}x\) at each vertex the method visits. Every pivot raises \(z\) (or keeps it, at a degenerate vertex), so no vertex is visited twice and the walk ends. Play repeats the walk.`, tx`単体法が訪れる各頂点での目的関数の値 \(z=c^{\mathsf T}x\) です。ピボットのたびに \(z\) は増える（退化した頂点では変わらない）ので、同じ頂点を二度訪れることはなく、歩みは終わります。再生すると歩みを繰り返します。`));
      const np = R.pivots, zmax = Math.max(1, ...R.obj) * 1.15;
      const draw2 = (u) => {
        st.g2.replaceChildren();
        const f = L.fig(st.g2, { x: [-0.3, Math.max(np, 1) + 0.5], y: [Math.min(0, ...R.obj) - 0.05 * zmax, zmax], aspect: 0.78, maxH: 360, xlabel: T('pivot', 'ピボット'), ylabel: tx`\(z=c^{\mathsf T}x\)`, ticksX: L.seq(np + 1, (i) => [i, String(i)]) });
        f.hline(R.value, { c: 'c3', dash: '5 4', w: 1.4 });
        f.text(Math.max(np, 1) * 0.5, R.value, tx`\(z^*=${nt(R.value)}\)`, { anchor: 'middle', dy: -7, small: true, c: 'c3', layer: 'main' });
        const pts = R.obj.map((z, i) => [i, z]);
        f.line(pts, { c: 'c2', w: 2.4, op: 0.35 });
        const shown = Math.min(np, Math.floor(u));
        f.line(pts.slice(0, shown + 1), { c: 'c2', w: 2.6 });
        pts.forEach((p, i) => f.dot(p[0], p[1], { c: i <= shown ? 'c2' : 'muted', r: 4, layer: 'main' }));
        const fr = u - Math.floor(u), ip = Math.min(np, shown + 1), zz = shown >= np ? R.obj[np] : R.obj[shown] + (R.obj[ip] - R.obj[shown]) * fr;
        f.dot(shown >= np ? np : shown + fr, zz, { c: 'hl', r: 6 });
        if (np <= 5) R.path.forEach((x, i) => f.text(i, R.obj[i], tx`\(${vec(x, 1)}\)`, { anchor: i === np ? 'end' : 'start', dx: i === np ? -8 : 8, dy: 15, small: true, c: 'muted', layer: 'main' }));
      };
      st.place = (u) => {
        const i = Math.min(np, Math.floor(u)), j = Math.min(np, i + 1), fr = u - Math.floor(u);
        const a = R.path[i], b = R.path[j], x = i >= np ? R.path[np] : a.map((q, m) => q + (b[m] - q) * fr);
        st.curDot?.at(D3(x)); st.S3?.invalidate();
      };
      st.u = st.u ?? np;
      st.anim?.stop(); st.ah.replaceChildren();
      st.anim = L.animator(st.ah, (dt, t, lab) => {
        const u = Math.min(np, t * 0.9); st.u = u; draw2(u); st.place(u);
        lab.textContent = T(`pivot ${Math.min(np, Math.floor(u))} of ${np}`, `ピボット ${Math.min(np, Math.floor(u))} / ${np}`);
        return u < np;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Walk the vertices', '頂点をたどる') });
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c1', kind: 'fill', label: T('feasible polytope', '実行可能な多面体') }, { c: 'c2', label: T('simplex path', '単体法の経路') }, { c: 'hl', kind: 'dot', label: T('current vertex; objective direction', '現在の頂点、目的関数の向き') }, { c: 'c3', dash: true, label: T(tx`optimal level \(z^*\)`, tx`最適値 \(z^*\)`) }]);
      const ent = R.enter.map((e, i) => `${varName(e, 3)}\\!\\uparrow ${varName(R.leave[i], 3)}\\!\\downarrow`).join(',\\ ');
      ctx.readout([
        { k: T(tx`optimum \(x^*\)`, tx`最適解 \(x^*\)`), v: tx`\(${vec(R.x)}\)`, tone: 'key' },
        { k: T(tx`value \(z^*=c^{\mathsf T}x^*\)`, tx`最適値 \(z^*=c^{\mathsf T}x^*\)`), v: tx`\(${nt(R.value, 3)}\)`, tone: 'key' },
        { k: T('pivots; vertices of the polytope', 'ピボットの回数、多面体の頂点数'), v: `${np}; ${poly.V.length}` },
        { k: T('entering and leaving variables', '入る変数と出る変数'), v: np ? tx`\(${ent}\)` : T('none', 'なし') },
        { k: T(tx`dual solution \(y\) (shadow prices)`, tx`双対解 \(y\)（潜在価格）`), v: tx`\(${vec(R.y)}\)` },
      ], k === 0 ? T('At the optimum every reduced cost is nonnegative: no edge out of the vertex increases the objective, and because the polytope is convex, a vertex with no uphill edge is a global maximum.', '最適点では簡約費用がすべて非負です。頂点から出るどの辺も目的関数を増やさず、多面体は凸なので、上り坂の辺がない頂点は大域的な最大点です。') : T('Bland\u2019s smallest-index rule needs only 5 pivots here, but it too has exponential worst cases; no pivot rule is known to be polynomial, while interior-point methods are.', 'ブランドの最小添字の規則ではここでは 5 回のピボットで済みますが、これにも指数的な最悪の場合があります。多項式時間であることが知られたピボット規則はありませんが、内点法は多項式時間です。'));
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.95 : 0.8, maxH: 520, camera: [7.9, -5.6, 5.4], target: [1.3, 1.8, 1.2], fov: 32,
        label: T('3D feasible polytope with the simplex path along its edges. Drag to rotate; drag the gold tip to turn the objective.', '辺に沿う単体法の経路をもつ 3D の実行可能多面体。ドラッグで回転、金色の先端をドラッグすると目的関数の向きが変わります。'),
        init(S) {
          st.flat = false; st.S3 = S; st.polyKey = null;
          const TH = S.THREE;
          st.faceMat = S.mat('c1', { opacity: 0.34, rough: 0.25, coat: 0.6 }); st.faceMat.side = TH.DoubleSide; st.faceMat.depthWrite = false;
          st.faces = new TH.Mesh(new TH.BufferGeometry(), st.faceMat); S.add(st.faces);
          st.edges = S.lines([], { c: 'ink', opacity: 0.75, w: 1.6 });
          st.verts = S.points([[0, 0, 0]], { c: 'ink', r: 0.045, max: 64 });
          st.path = S.tube([[0, 0, 0], [0.01, 0, 0]], { r: 0.05, c: 'c2', glow: 0.35 });
          st.visited = S.points([[0, 0, 0]], { c: 'c2', r: 0.085, max: 64 });
          st.curDot = S.sphere([0, 0, 0], 0.12, { c: 'hl' });
          st.plane = S.surface(() => [0, 0, 0], { u: [-1, 1], v: [-1, 1], nu: 2, nv: 2, c: 'c3', opacity: 0.22 });
          st.cArrow = S.arrow([0, 0, 0], [1, 0, 0], { c: 'hl', r: 0.03 });
          st.hdl = S.handle([1, 0, 0], { c: 'hl', r: 0.11, label: tx`\(c\)`, sphere: [[0, 0, 0], 1.7], onDrag: (q) => {
            const cu = st.cur; if (cu.k === 1) return null;
            const C = cu.D3(cu.cen), d = unit([q.x - C[0], q.y - C[1], q.z - C[2]]);
            let cc = d.map((x, i) => x * cu.sc[i]); const mx = Math.max(...cc.map(Math.abs)) || 1; cc = cc.map((x) => clamp(Math.round((4 * x) / mx * 10) / 10, -4, 4));
            ctx.set('cx', cc[0], true); ctx.set('cy', cc[1], true); ctx.set('cz', cc[2]);
            const n2 = unit(cc.map((x, i) => x / cu.sc[i])); return [C[0] + 1.7 * n2[0], C[1] + 1.7 * n2[1], C[2] + 1.7 * n2[2]];
          } });
          st.hdl.castShadow = false;
          st.axisLab = XN.map((s) => S.label(s, [0, 0, 0], { math: true, c: 'muted' }));
          st.axLines = S.lines([], { c: 'muted', opacity: 0.6, w: 1.2 });
          st.optLab = S.label('', [0, 0, 0], { small: true });
        },
        update(S) {
          const cu = st.cur, TH = S.THREE, { poly, R, D3 } = cu;
          if (st.polyKey !== cu.k) {
            st.polyKey = cu.k;
            const pos = [];
            for (const fc of poly.faces) { const p = fc.pts.map(D3); for (let i = 1; i + 1 < p.length; i++) pos.push(...p[0], ...p[i], ...p[i + 1]); }
            const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
            st.faces.geometry.dispose(); st.faces.geometry = g;
            st.edges.update(poly.edges.map(([a, b]) => [D3(a), D3(b)]));
            st.verts.update(poly.V.map(D3));
            const ext = [0, 1, 2].map((i) => Math.max(...poly.V.map((p) => p[i])) * cu.sc[i] + 0.7);
            st.axLines.update([[[0, 0, 0], [ext[0], 0, 0]], [[0, 0, 0], [0, ext[1], 0]], [[0, 0, 0], [0, 0, ext[2]]]]);
            st.axisLab.forEach((lb, i) => lb.set(i === 0 ? [ext[0] + 0.2, 0, 0] : i === 1 ? [0, ext[1] + 0.2, 0] : [0, 0, ext[2] + 0.2]));
            st.hdl.enable(cu.k === 0);
            S.look(cu.k === 0 ? [7.9, -5.6, 5.4] : [10.2, -7.4, 7.6], cu.k === 0 ? [1.3, 1.8, 1.2] : [1.75, 1.75, 1.5], true);
            S.fitStage();
          }
          const P3 = R.path.map(D3);
          st.path.update(P3.length > 1 ? P3 : [P3[0], [P3[0][0] + 1e-3, P3[0][1], P3[0][2]]]);
          st.visited.update(P3);
          const xo = D3(R.x), n = cu.nDisp, u0 = unit(Math.abs(n[2]) < 0.9 ? cross(n, [0, 0, 1]) : cross(n, [1, 0, 0])), w0 = cross(n, u0), s = 1.25;
          st.plane.update((a, b) => [xo[0] + s * (a * u0[0] + b * w0[0]), xo[1] + s * (a * u0[1] + b * w0[1]), xo[2] + s * (a * u0[2] + b * w0[2])]);
          const C = D3(cu.cen);
          st.cArrow.set(C, n.map((q) => 1.55 * q));
          st.hdl.at([C[0] + 1.7 * n[0], C[1] + 1.7 * n[1], C[2] + 1.7 * n[2]]);
          st.optLab.set([xo[0] + 0.15, xo[1], xo[2] + 0.3], tx`\(x^*\)`);
          st.place(st.u ?? R.pivots);
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const cu = st.cur, pr = (x) => { const d = cu.D3(x); return [0.87 * (d[0] - d[1]) * 0.9 + 0.3 * d[0], d[2] + 0.42 * (d[0] + d[1])]; };
          const f = L.fig(st.v3, { x: [-4.2, 3.4], y: [-0.4, 5.4], equal: true, axes: false, grid: false, maxH: 380 });
          for (const [a, b] of cu.poly.edges) f.seg(pr(a), pr(b), { c: 'ink', w: 1.2, op: 0.7 });
          f.line(cu.R.path.map(pr), { c: 'c2', w: 3 });
          cu.R.path.forEach((x) => f.dot(...pr(x), { c: 'c2', r: 4 }));
          f.dot(...pr(cu.R.x), { c: 'hl', r: 6 });
          L.setText(st.cap1, T('The polytope and the simplex path in an oblique projection.', '多面体と単体法の経路を斜めから投影したものです。'));
        },
      });
      draw2(st.u ?? np);
    },
  };

  /* ================= 2. duality: the workshop and its prices ================= */
  D['lp-duality'] = {
    render(ctx, v) {
      const st = ctx.state, R = primalDual(v.b1, v.b2, v.c1), A = R.A, b = R.b, c = R.c;
      st.px = st.px ?? [1.5, 1.5]; st.py = st.py ?? [2.2, 1.6];
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cp1 = L.h('p', 'lab-cap', c1), cp2 = L.h('p', 'lab-cap', c2);
      L.setText(cp1, T(tx`The primal: a workshop makes \(x_1\) tables and \(x_2\) chairs for profit \(c_1x_1+3x_2\), with \(3x_1+2x_2\le b_1\) board feet of wood and \(x_1+2x_2\le b_2\) hours of labor. The gold point is any production plan you like; drag it.`, tx`主問題：工房がテーブル \(x_1\) 台と椅子 \(x_2\) 脚を作り、利益 \(c_1x_1+3x_2\) を得ます。木材は \(3x_1+2x_2\le b_1\) ボードフィート、労働は \(x_1+2x_2\le b_2\) 時間です。金色の点は好きな生産計画です。ドラッグしてください。`));
      L.setText(cp2, T(tx`The dual: a buyer offers prices \(y_1\) per board foot and \(y_2\) per hour for all the resources, high enough that each product is worth no more made than sold as inputs, \(A^{\mathsf T}y\ge c\), and wants to pay as little as possible, \(\min\,b^{\mathsf T}y\). Drag the gold price point.`, tx`双対問題：買い手が資源をすべて買い取るために木材 1 ボードフィートあたり \(y_1\)、1 時間あたり \(y_2\) の価格を提示します。どの製品も作るより材料として売るほうが損にならないよう \(A^{\mathsf T}y\ge c\) とし、支払いはできるだけ少なく \(\min\,b^{\mathsf T}y\) にします。金色の価格の点をドラッグしてください。`));
      const PX = 12.5, ymx = Math.max(4.5, 1.3 * Math.max(R.y[0], R.y[1]), 1.15 * c[0]);
      // primal panel
      const f = L.fig(c1, { x: [0, PX], y: [0, PX], equal: true, maxH: 360, xlabel: T(tx`tables \(x_1\)`, tx`テーブル \(x_1\)`), ylabel: T(tx`chairs \(x_2\)`, tx`椅子 \(x_2\)`) });
      let reg = [[0, 0], [PX, 0], [PX, PX], [0, PX]]; reg = clip(reg, A[0], b[0]); reg = clip(reg, A[1], b[1]);
      if (reg.length > 2) f.poly(reg, { c: 'c1', fill: 'c1', fo: 0.16, w: 0, layer: 'under' });
      const lineIn = (a, beta, lo, hi) => { const pts = []; for (const x of [lo, hi]) pts.push([x, (beta - a[0] * x) / a[1]]); return pts; };
      f.line(lineIn(A[0], b[0], 0, PX), { c: 'ink', w: 1.4 });
      f.line(lineIn(A[1], b[1], 0, PX), { c: 'ink', w: 1.4 });
      f.text(Math.min(b[0] / 3, PX) * 0.32, (b[0] - 3 * Math.min(b[0] / 3, PX) * 0.32) / 2, T('wood', '木材'), { c: 'ink', small: true, dx: 6, dy: -6, anchor: 'start', layer: 'main' });
      f.text(Math.min(b[1], PX) * 0.78, (b[1] - Math.min(b[1], PX) * 0.78) / 2, T('labor', '労働'), { c: 'ink', small: true, dy: -8, anchor: 'start', layer: 'main' });
      const cx = dot(c, st.px), xFeas = dot(A[0], st.px) <= b[0] + 1e-9 && dot(A[1], st.px) <= b[1] + 1e-9;
      f.line(L.sample(0, PX, 2, (x) => [x, (cx - c[0] * x) / c[1]]).filter((p) => p[1] >= -1), { c: 'c2', dash: '5 4', w: 1.4 });
      f.line(L.sample(0, PX, 2, (x) => [x, (R.primal - c[0] * x) / c[1]]), { c: 'c3', dash: '2 3', w: 1.4 });
      f.dot(R.x[0], R.x[1], { c: 'c3', r: 6 });
      f.text(R.x[0], R.x[1], tx`\(x^*\)`, { anchor: 'start', dx: 9, dy: -6, c: 'c3', layer: 'main' });
      f.handle(st.px[0], st.px[1], { c: 'hl', label: T('production plan', '生産計画'), bounds: [0, PX, 0, PX], onDrag: (x, y) => { st.px = [Math.round(x * 10) / 10, Math.round(y * 10) / 10]; ctx.redraw(); } });
      // dual panel
      const g = L.fig(c2, { x: [0, ymx], y: [0, ymx], equal: true, maxH: 360, xlabel: T(tx`price of wood \(y_1\)`, tx`木材の価格 \(y_1\)`), ylabel: T(tx`price of labor \(y_2\)`, tx`労働の価格 \(y_2\)`) });
      let dreg = [[0, 0], [ymx, 0], [ymx, ymx], [0, ymx]]; dreg = clip(dreg, [-A[0][0], -A[1][0]], -c[0]); dreg = clip(dreg, [-A[0][1], -A[1][1]], -c[1]);
      if (dreg.length > 2) g.poly(dreg, { c: 'c4', fill: 'c4', fo: 0.14, w: 0, layer: 'under' });
      g.line(L.sample(0, ymx, 2, (y1) => [y1, c[0] - 3 * y1]), { c: 'ink', w: 1.4 });
      g.line(L.sample(0, ymx, 2, (y1) => [y1, (c[1] - 2 * y1) / 2]), { c: 'ink', w: 1.4 });
      const by = dot(b, st.py), yFeas = A[0][0] * st.py[0] + A[1][0] * st.py[1] >= c[0] - 1e-9 && A[0][1] * st.py[0] + A[1][1] * st.py[1] >= c[1] - 1e-9;
      g.line(L.sample(0, ymx, 2, (y1) => [y1, (by - b[0] * y1) / b[1]]), { c: 'c2', dash: '5 4', w: 1.4 });
      g.line(L.sample(0, ymx, 2, (y1) => [y1, (R.dual - b[0] * y1) / b[1]]), { c: 'c3', dash: '2 3', w: 1.4 });
      g.dot(R.y[0], R.y[1], { c: 'c3', r: 6 });
      g.text(R.y[0], R.y[1], tx`\(y^*\)`, { anchor: 'start', dx: 9, dy: -6, c: 'c3', layer: 'main' });
      g.text(c[0] / 6, c[0] / 2, T(tx`tables: \(3y_1+y_2\ge c_1\)`, tx`テーブル：\(3y_1+y_2\ge c_1\)`), { anchor: 'start', dx: 8, small: true, c: 'ink', layer: 'main' });
      g.text(0.1, 1.3, T(tx`chairs: \(2y_1+2y_2\ge3\)`, tx`椅子：\(2y_1+2y_2\ge3\)`), { anchor: 'start', dx: 10, dy: 4, small: true, c: 'ink', layer: 'main' });
      g.handle(st.py[0], st.py[1], { c: 'hl', label: T('prices', '価格'), bounds: [0, ymx, 0, ymx], onDrag: (x, y) => { st.py = [Math.round(x * 20) / 20, Math.round(y * 20) / 20]; ctx.redraw(); } });
      L.legend(ctx.host, [{ c: 'c1', kind: 'fill', label: T('feasible plans', '実行可能な計画') }, { c: 'c4', kind: 'fill', label: T('feasible prices', '実行可能な価格') }, { c: 'c2', dash: true, label: T(tx`level lines \(c^{\mathsf T}x\) and \(b^{\mathsf T}y\) through your points`, tx`あなたの点を通る等高線 \(c^{\mathsf T}x\) と \(b^{\mathsf T}y\)`) }, { c: 'c3', kind: 'dot', label: T(tx`optima, where \(c^{\mathsf T}x^*=b^{\mathsf T}y^*\)`, tx`最適点、\(c^{\mathsf T}x^*=b^{\mathsf T}y^*\)`) }]);
      const tight = R.slack.map((s) => Math.abs(s) < 1e-7);
      ctx.readout([
        { k: T(tx`your plan: profit \(c^{\mathsf T}x\)`, tx`あなたの計画：利益 \(c^{\mathsf T}x\)`), v: xFeas ? tx`\(${nt(cx, 2)}\)` : T('infeasible', '実行不可能'), tone: xFeas ? undefined : 'warn' },
        { k: T(tx`your prices: payment \(b^{\mathsf T}y\)`, tx`あなたの価格：支払い \(b^{\mathsf T}y\)`), v: yFeas ? tx`\(${nt(by, 2)}\)` : T('infeasible', '実行不可能'), tone: yFeas ? undefined : 'warn' },
        { k: T('weak duality gap', '弱双対性のすき間'), v: xFeas && yFeas ? tx`\(b^{\mathsf T}y-c^{\mathsf T}x=${nt(by - cx, 2)}\ge0\)` : T('defined when both points are feasible', '両方の点が実行可能なときに定まります'), tone: 'good' },
        { k: T(tx`optimum \(x^*\); \(z^*=w^*\)`, tx`最適解 \(x^*\)、\(z^*=w^*\)`), v: tx`\(${vec(R.x)}\); \(${nt(R.primal, 3)}=${nt(R.dual, 3)}\)`, tone: 'key' },
        { k: T(tx`shadow prices \(y^*\)`, tx`潜在価格 \(y^*\)`), v: tx`\(${vec(R.y, 3)}\)`, tone: 'key' },
        { k: T('slack in wood, labor', '木材と労働の余り'), v: tx`\(${nt(R.slack[0])},\ ${nt(R.slack[1])}\)` },
      ], tight[0] && tight[1] ? T(tx`Both resources are used up, so both can carry a price. One more board foot of wood would raise the best profit by \(y_1^*\), one more hour by \(y_2^*\).`, tx`両方の資源を使い切っているので、どちらにも価格がつきえます。木材が 1 ボードフィート増えると最大利益は \(y_1^*\) だけ、1 時間増えると \(y_2^*\) だけ増えます。`) : T(tx`Complementary slackness: a resource left over has shadow price zero, \(s_iy_i^*=0\), and the inputs of a product can be worth more than its profit only if it is not made, \(x_j^*=0\).`, tx`相補性：余っている資源の潜在価格は 0 で、\(s_iy_i^*=0\) です。製品の材料の価値が利益を上回ることがあるのは、その製品を作らない（\(x_j^*=0\)）ときだけです。`));
    },
  };

  /* ================= 3. max-flow min-cut ================= */
  D['lp-maxflow'] = {
    render(ctx, v) {
      const st = ctx.state; ctx.state.anim?.stop();
      const N = network(v.net, v.cap), F = maxflow(N.names.length, N.edges, N.s, N.t), ns = F.steps.length;
      const capMax = Math.max(...N.edges.map((e) => e[2]), 1), RN = N.unit ? 0.3 : 0.36;
      L.h('p', 'lab-cap', ctx.host, v.net === 0
        ? T(tx`A network of pipes from the source \(s\) to the sink \(t\), each labeled flow/capacity. Each step finds a shortest path from \(s\) to \(t\) with spare capacity in the residual network (gold; a dashed gold edge is flow pushed back) and pushes its bottleneck along it. When no such path is left, the nodes still reachable from \(s\) (shaded) define a cut whose edges (orange) are all saturated: its capacity equals the flow.`, tx`源点 \(s\) から終点 \(t\) への管のネットワークで、各辺に流量/容量を記しています。各ステップでは、残余ネットワークで余裕のある \(s\) から \(t\) への最短の道（金色、破線の金色の辺は押し戻す流れ）を見つけ、そのボトルネックの量を流します。そのような道がなくなると、\(s\) からまだ到達できる頂点（網掛け）がカットを定め、そのカットの辺（橙）はすべて飽和しています。カットの容量は流量に等しくなります。`)
        : T(tx`Five workers \(W_i\), five jobs \(J_j\), an edge when a worker can do a job, and every capacity 1. A maximum flow is a maximum matching. Hall’s theorem: a matching of all workers exists exactly when every set \(X\) of workers can do at least \(|X|\) jobs between them. When it fails, the minimum cut exposes the culprit set.`, tx`5 人の作業者 \(W_i\) と 5 つの仕事 \(J_j\) があり、作業者がその仕事をできるとき辺を引き、容量はすべて 1 です。最大流は最大マッチングです。ホールの定理：全員に仕事を割り当てるマッチングが存在するのは、どの作業者の集合 \(X\) も合わせて少なくとも \(|X|\) 個の仕事をこなせるときちょうどです。それが成り立たないとき、最小カットが原因の集合を暴きます。`));
      const host = L.h('div', '', ctx.host), ah = L.h('div', '', ctx.host);
      const draw = (u) => {
        host.replaceChildren();
        const f = L.fig(host, { x: [0, 10.4], y: [-0.1, 7.0], equal: true, axes: false, grid: false, maxH: 450 });
        const done = u >= ns, k = Math.min(ns, Math.floor(u));
        const flow = k === 0 ? N.edges.map(() => 0) : F.steps[k - 1].flow, val = k === 0 ? 0 : F.steps.slice(0, k).reduce((a, s) => a + s.amount, 0);
        if (done) N.names.forEach((_, i) => { if (F.S[i]) f.circle(...N.pos[i], RN + 0.16, { c: 'c3', fill: 'c3', fo: 0.22, w: 0 }); });
        const ends = (a, b) => { const p = N.pos[a], q = N.pos[b], d = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / d, uy = (q[1] - p[1]) / d; return [[p[0] + ux * RN, p[1] + uy * RN], [q[0] - ux * (RN + 0.04), q[1] - uy * (RN + 0.04)], [-uy, ux]]; };
        N.edges.forEach(([a, b, cap], i) => {
          const [P, Q, nn] = ends(a, b), fl = flow[i], cut = done && F.cut.includes(i);
          f.arrow(P, Q, { c: cut ? 'c2' : fl > 0 ? 'c1' : 'muted', w: 1.3 + 3.2 * (cut ? 1 : fl / capMax), op: fl > 0 || cut ? 1 : 0.55 });
          if (!N.unit) { const m = [(P[0] + Q[0]) / 2 + 0.27 * nn[0], (P[1] + Q[1]) / 2 + 0.27 * nn[1]]; f.text(m[0], m[1], `${fl}/${cap}`, { anchor: 'middle', dy: 4, small: true, c: cut ? 'c2' : 'ink', layer: 'main' }); }
        });
        if (!done) {
          const path = F.steps[k].path;
          for (let j = 0; j + 1 < path.length; j++) {
            const a = path[j], b = path[j + 1], fwd = N.edges.some((e) => e[0] === a && e[1] === b);
            const [P, Q] = fwd ? ends(a, b) : ends(b, a);
            f.seg(P, Q, { c: 'hl', w: 3.4, dash: fwd ? null : '6 4', op: 0.95 });
          }
        }
        N.names.forEach((nm, i) => {
          f.circle(...N.pos[i], RN, { c: i === N.s || i === N.t ? 'ink' : 'c1', fill: 'plate', fo: 1, w: 1.8 });
          f.text(...N.pos[i], tx`\(${nm}\)`, { anchor: 'middle', dy: 5, small: N.unit, layer: 'main' });
        });
        f.text(10.4, 6.35, T(tx`flow \(|f|=${val}\)`, tx`流量 \(|f|=${val}\)`), { anchor: 'end', small: true, c: 'c1', layer: 'main' });
        if (!done) f.text(0, 6.35, T(`augmenting path ${k + 1}: +${F.steps[k].amount}`, `増加道 ${k + 1}：+${F.steps[k].amount}`), { anchor: 'start', small: true, c: 'ink', layer: 'main' });
        else f.text(0, 6.35, T(tx`min cut capacity \(${F.cutCap}\)`, tx`最小カットの容量 \(${F.cutCap}\)`), { anchor: 'start', small: true, c: 'c2', layer: 'main' });
      };
      ctx.state.anim = L.animator(ah, (dt, t, lab) => {
        const u = Math.min(ns, t / 1.4); draw(u);
        lab.textContent = u >= ns ? T('maximum flow reached', '最大流に到達') : T(`augmentation ${Math.floor(u) + 1} of ${ns}`, `増加 ${Math.floor(u) + 1} / ${ns}`);
        return u < ns;
      }, { autoplay: false, once: true, initialT: 1e4, playLabel: T('Augment step by step', '一歩ずつ増加させる') });
      L.legend(ctx.host, [{ c: 'c1', label: T('edge carrying flow (width = flow)', '流れのある辺（太さ＝流量）') }, { c: 'hl', label: T('augmenting path', '増加道') }, { c: 'c2', label: T('saturated edges of the minimum cut', '最小カットの飽和した辺') }, { c: 'c3', kind: 'fill', label: T(tx`side \(S\) of the cut, reachable from \(s\)`, tx`カットの \(s\) 側 \(S\)（\(s\) から到達可能）`) }]);
      const H = N.unit ? hallDeficiency(N.adjW) : null;
      const cutNames = F.cut.map((i) => `${N.names[N.edges[i][0]]}\\to ${N.names[N.edges[i][1]]}`).join(',\\ ');
      ctx.readout([
        { k: T(tx`maximum flow \(|f^*|\)`, tx`最大流 \(|f^*|\)`), v: tx`\(${F.value}\)`, tone: 'key' },
        { k: T('minimum cut capacity', '最小カットの容量'), v: tx`\(${F.cutCap}\)`, tone: 'key' },
        { k: T('augmenting paths', '増加道の数'), v: String(ns) },
        { k: T('cut edges', 'カットの辺'), v: tx`\(${cutNames}\)` },
        ...(H ? [{ k: T(tx`Hall deficiency \(\max_X(|X|-|N(X)|)\)`, tx`ホールの不足 \(\max_X(|X|-|N(X)|)\)`), v: H.deficiency ? tx`\(${H.deficiency}\), \(X=\{${H.set.map((i) => `W_${i + 1}`).join(',')}\}\)` : '\\(0\\)', tone: H.deficiency ? 'warn' : 'good' }] : []),
      ], N.unit ? T(tx`König: the maximum matching equals 5 minus the largest Hall deficiency, here \(${F.value}=5-${H.deficiency}\). The cut edges name a minimum vertex cover: workers outside \(S\) and jobs inside it.`, tx`ケーニヒ：最大マッチングは 5 から最大のホールの不足を引いたもので、ここでは \(${F.value}=5-${H.deficiency}\) です。カットの辺は最小頂点被覆を表します。\(S\) の外の作業者と \(S\) の中の仕事です。`) : T('The capacity of every cut bounds every flow, so a flow and a cut with equal values are both optimal. Augmenting paths always find such a pair.', 'どのカットの容量もどの流れの量の上界なので、値が等しい流れとカットはどちらも最適です。増加道は必ずそのような組を見つけます。'));
    },
  };
})();
