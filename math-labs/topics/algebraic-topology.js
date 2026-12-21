'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = window.LabDefs = window.LabDefs || {};
  const tx = String.raw;
  const nm = (x, d = 3) => fmt(x, d).replace(/−/g, '-');
  const H = () => window.MathLabs.homology; // homology over the two-element field, from the runtime
  const rank2 = (m) => window.MathLabs.rank2(m);
  const fig = (host, o) => { const f = L.fig(host, o); f.svg.setAttribute('data-ig-tex', 'off'); return f; };
  const noStroke = (t) => { t.style.stroke = 'none'; return t; };
  const COMP = ['c1', 'c2', 'c3', 'c4'];
  const components = (nv, edges) => {
    const p = L.seq(nv, (i) => i), find = (i) => (p[i] === i ? i : (p[i] = find(p[i])));
    edges.forEach(([a, b]) => { p[find(a)] = find(b); });
    const roots = [...new Set(L.seq(nv, find))];
    return L.seq(nv, (i) => roots.indexOf(find(i)));
  };

  // A small 0/1 matrix drawn as a grid, with one highlighted column.
  function matrix(host, M, rows, cols, o = {}) {
    const r = rows.length, c = Math.max(1, cols.length);
    const f = fig(host, { axes: false, x: [0, c + 1.2], y: [0, r + 1.1], equal: true, maxH: o.maxH ?? 210, pad: { l: 4, r: 4, t: 4, b: 4 } });
    const cp = f.X(1) - f.X(0), sm = cp < 30;
    rows.forEach((nm, i) => noStroke(f.text(0.6, r - i - 0.5, nm, { dy: 4, small: sm, c: 'muted' })));
    cols.forEach((nm, j) => noStroke(f.text(1.7 + j, r + 0.55, nm, { dy: 4, small: sm, c: j === o.hot ? 'hl' : 'muted' })));
    if (!cols.length) noStroke(f.text(1.7, r / 2, T('(no columns yet)', '（列はまだありません）'), { small: true, c: 'muted', anchor: 'start', dy: 4 }));
    for (let i = 0; i < r; i++) for (let j = 0; j < cols.length; j++) {
      const one = M[i][j];
      f.rect(1.2 + j + 0.05, r - i - 1 + 0.05, 0.9, 0.9, { c: j === o.hot ? 'hl' : 'c1', fo: one ? (j === o.hot ? 0.75 : 0.45) : 0.04, w: 0.8, op: one ? 1 : 0.5, rx: 3 });
      noStroke(f.text(1.7 + j, r - i - 0.5, one ? '1' : '0', { dy: 4, small: sm, c: one ? 'ink' : 'muted' }));
    }
    f.seg([1.2, 0.02], [1.2, r], { c: 'muted', w: 1.2 });
    return f;
  }

  D.complex = {
    render(ctx, v) {
      const stage = Math.round(v.stage);
      const P = [[-1, -1], [1, -1], [1, 1], [-1, 1]], VN = ['a', 'b', 'c', 'd'];
      const ALL_E = [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2]], ALL_F = [[0, 1, 2], [0, 2, 3]];
      const nE = Math.min(5, stage), nF = Math.max(0, stage - 5);
      const edges = ALL_E.slice(0, nE), faces = ALL_F.slice(0, nF);
      const ename = (e) => VN[e[0]] + VN[e[1]], fname = (t) => t.map((i) => VN[i]).join('');
      const [b0, b1] = H()(4, edges, faces);
      const d1 = L.seq(4, (i) => edges.map((e) => Number(e.includes(i))));
      const d2 = edges.map((e) => faces.map((t) => Number(e.every((i) => t.includes(i)))));
      const r1 = rank2(d1), r2 = rank2(d2);
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const added = stage === 0 ? T('four vertices', '4つの頂点') : stage <= 5 ? T(`edge ${ename(ALL_E[stage - 1])}`, `辺 ${ename(ALL_E[stage - 1])}`) : T(`face ${fname(ALL_F[stage - 6])}`, `面 ${fname(ALL_F[stage - 6])}`);
      L.h('p', 'lab-cap', c1, T(`Stage ${stage}: added ${added}`, `段階 ${stage}：${added}を追加`));
      const f = fig(c1, { axes: false, x: [-1.55, 1.55], y: [-1.5, 1.5], equal: true, maxH: 340 });
      faces.forEach((t, i) => f.poly(t.map((k) => P[k]), { c: 'c3', fo: stage === 6 + i ? 0.42 : 0.22, w: 0, layer: 'under' }));
      // representative cycles that are not boundaries
      const cyc = { 4: [[0, 1, 2, 3]], 5: [[0, 1, 4], [4, 2, 3]], 6: [[4, 2, 3]] }[stage] || [];
      cyc.forEach((cy, ci) => cy.forEach((ei) => { const [a, b] = ALL_E[ei]; f.line([P[a], P[b]], { c: ci ? 'c4' : 'hl', w: 9, op: 0.45, layer: 'under' }); }));
      const comp = components(4, edges);
      edges.forEach((e, i) => {
        const [a, b] = e;
        f.line([P[a], P[b]], { c: 'ink', w: i === stage - 1 ? 3.4 : 2.2 });
        const m = [(P[a][0] + P[b][0]) / 2, (P[a][1] + P[b][1]) / 2];
        const off = e[0] === 0 && e[1] === 2 ? [0.16, -0.12] : [m[0] * 0.14, m[1] * 0.14];
        noStroke(f.text(m[0] + off[0], m[1] + off[1], ename(e), { small: true, c: 'muted', dy: 4 }));
      });
      P.forEach((p, i) => { f.dot(p[0], p[1], { c: COMP[comp[i] % 4], r: 9 }); noStroke(f.text(p[0] * 1.2, p[1] * 1.2, VN[i], { math: true, dy: 5 })); });
      faces.forEach((t) => { const c = [0, 1].map((k) => t.reduce((s, i) => s + P[i][k], 0) / 3); noStroke(f.text(c[0], c[1], fname(t), { small: true, dy: 4 })); });
      L.h('p', 'lab-cap', c2, T(tx`\(\partial_1\): edges \(\to\) vertices, rank ${r1}`, tx`\(\partial_1\)：辺 \(\to\) 頂点、階数 ${r1}`));
      matrix(c2, d1, VN, edges.map(ename), { hot: stage >= 1 && stage <= 5 ? stage - 1 : -1, maxH: 190 });
      L.h('p', 'lab-cap', c2, faces.length ? T(tx`\(\partial_2\): faces \(\to\) edges, rank ${r2}`, tx`\(\partial_2\)：面 \(\to\) 辺、階数 ${r2}`) : T(tx`\(\partial_2\): no faces yet, so \(\operatorname{rank}\partial_2=0\)`, tx`\(\partial_2\)：面はまだないので \(\operatorname{rank}\partial_2=0\)`));
      if (faces.length) matrix(c2, d2, edges.map(ename), faces.map(fname), { hot: stage >= 6 ? stage - 6 : -1, maxH: 230 });
      L.legend(ctx.host, [{ kind: 'dot', c: 'c1', label: T('Vertices, coloured by component', '頂点（連結成分ごとに色分け）') }, { kind: 'fill', c: 'c3', label: T('Filled faces', '埋めた面') }].concat(cyc.length ? [{ c: 'hl', label: T('A cycle that bounds nothing', '何の境界でもない閉路') }] : []).concat(cyc.length > 1 ? [{ c: 'c4', label: T('A second independent cycle', '独立な2つ目の閉路') }] : []));
      const joinNote = T(tx`The edge joins two components, so \(\operatorname{rank}\partial_1\) grows and \(\beta_0\) drops.`, tx`辺が2つの成分をつなぐので \(\operatorname{rank}\partial_1\) が増え、\(\beta_0\) が減ります。`);
      ctx.readout([
        { k: tx`\(\beta_0=V-\operatorname{rank}\partial_1\)`, v: tx`\(4-${r1}=${b0}\)`, tone: 'key' },
        { k: tx`\(\beta_1=E-\operatorname{rank}\partial_1-\operatorname{rank}\partial_2\)`, v: tx`\(${nE}-${r1}-${r2}=${b1}\)`, tone: 'key' },
        { k: tx`\(V,E,F\)`, v: `4, ${nE}, ${nF}` },
      ], [T('Each new vertex is its own component.', '新しい頂点はそれぞれ別の連結成分です。'), joinNote, joinNote, joinNote, T(tx`This edge joins a component to itself: \(\operatorname{rank}\partial_1\) stays 3, and a cycle appears.`, tx`この辺は同じ成分どうしをつなぐので \(\operatorname{rank}\partial_1\) は3のままで、閉路が生まれます。`), T('The diagonal closes a second independent cycle.', '対角線が2つ目の独立な閉路を作ります。'), T(tx`The face \(abc\) has boundary \(ab+bc+ac\), so that cycle is now a boundary and \(\beta_1\) drops.`, tx`面 \(abc\) の境界は \(ab+bc+ac\) なので、その閉路は境界になり \(\beta_1\) が減ります。`), T(tx`The last face fills the remaining cycle: the square is a disk, with \(\beta_0=1\) and \(\beta_1=0\).`, tx`最後の面が残りの閉路を埋めます。正方形は円板になり、\(\beta_0=1\)、\(\beta_1=0\) です。`)][stage]);
    },
  };

  // Persistent homology (H0 and H1) of the clique complex, by the standard column reduction over F2.
  function persistence(pts) {
    const n = pts.length, d = (i, j) => Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]);
    const S = [];
    for (let i = 0; i < n; i++) S.push({ v: 0, dim: 0, key: `${i}`, verts: [i] });
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) S.push({ v: d(i, j), dim: 1, key: `${i},${j}`, verts: [i, j] });
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) S.push({ v: Math.max(d(i, j), d(i, k), d(j, k)), dim: 2, key: `${i},${j},${k}`, verts: [i, j, k] });
    S.sort((a, b) => a.v - b.v || a.dim - b.dim);
    const idx = new Map(S.map((s, i) => [s.key, i]));
    const cols = S.map((s) => (s.dim === 0 ? [] : s.dim === 1 ? [idx.get(`${s.verts[0]}`), idx.get(`${s.verts[1]}`)] : [idx.get(`${s.verts[0]},${s.verts[1]}`), idx.get(`${s.verts[0]},${s.verts[2]}`), idx.get(`${s.verts[1]},${s.verts[2]}`)]).sort((a, b) => a - b));
    const lowOwner = new Map(), bars = [], paired = new Set();
    for (let j = 0; j < S.length; j++) {
      let c = cols[j];
      while (c.length && lowOwner.has(c[c.length - 1])) {
        const o = cols[lowOwner.get(c[c.length - 1])], s = new Set(c);
        o.forEach((x) => (s.has(x) ? s.delete(x) : s.add(x)));
        c = [...s].sort((a, b) => a - b);
      }
      cols[j] = c;
      if (c.length) { const i = c[c.length - 1]; lowOwner.set(i, j); paired.add(i); paired.add(j); if (S[j].v - S[i].v > 1e-9) bars.push({ dim: S[i].dim, b: S[i].v, d: S[j].v }); }
    }
    S.forEach((s, i) => { if (!paired.has(i) && s.dim === 0) bars.push({ dim: 0, b: 0, d: Infinity }); });
    return bars.filter((b) => b.dim <= 1).sort((a, b) => a.dim - b.dim || b.d - b.b - (a.d - a.b));
  }

  D.filtration = {
    render(ctx, v) {
      const st = ctx.state, eps = v.eps;
      st.pts ||= L.seq(8, (i) => [Math.cos((2 * Math.PI) * i / 8), Math.sin((2 * Math.PI) * i / 8)]);
      const pts = st.pts, n = pts.length, dd = (i, j) => Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]);
      const edges = [], faces = [];
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (dd(i, j) <= eps + 1e-9) edges.push([i, j]);
      const has = (i, j) => dd(i, j) <= eps + 1e-9;
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) if (has(i, j) && has(i, k) && has(j, k)) faces.push([i, j, k]);
      const [b0, b1] = H()(n, edges, faces);
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`The complex at threshold \(\varepsilon=${nm(eps, 2)}\). Drag the points.`, tx`閾値 \(\varepsilon=${nm(eps, 2)}\) での複体。点はドラッグできます。`));
      const f = fig(c1, { axes: false, x: [-1.7, 1.7], y: [-1.6, 1.6], equal: true, maxH: 380 });
      pts.forEach((p) => f.circle(p[0], p[1], eps / 2, { c: 'c1', fill: true, fo: 0.06, w: 0.8, op: 0.5, layer: 'under' }));
      faces.forEach((t) => f.poly(t.map((i) => pts[i]), { c: 'c3', fo: 0.13, w: 0, layer: 'under' }));
      edges.forEach(([i, j]) => f.line([pts[i], pts[j]], { c: 'ink', w: 1.6, op: 0.8 }));
      pts.forEach((p, i) => f.handle(p[0], p[1], { c: 'c2', r: 7, label: T(`Point ${i + 1}`, `点 ${i + 1}`), bounds: [-1.6, 1.6, -1.5, 1.5], onDrag: (x, y) => { st.pts[i] = [x, y]; ctx.redraw(); } }));
      // barcode
      const bars = persistence(pts), XM = 2.2;
      L.h('p', 'lab-cap', c2, T(tx`Barcode: each bar is a feature, from the \(\varepsilon\) where it is born to the \(\varepsilon\) where it dies.`, tx`バーコード：各バーは1つの特徴で、生まれる \(\varepsilon\) から消える \(\varepsilon\) まで伸びます。`));
      const nb = bars.length, g = L.fig(c2, { x: [0, XM], y: [-0.5, nb + 1.2], aspect: 0.8, maxH: 300, xlabel: tx`\(\varepsilon\)`, ticksY: [], grid: false });
      bars.forEach((b, k) => {
        const y = nb - 1 - k + 0.5;
        const end = Math.min(b.d, XM);
        const alive = b.b <= eps + 1e-9 && eps < b.d;
        g.line([[b.b, y], [end, y]], { c: b.dim ? 'c2' : 'c1', w: alive ? 6 : 4, op: alive ? 1 : 0.45 });
        if (b.d === Infinity) g.text(XM, y, tx`\(\to\infty\)`, { anchor: 'end', small: true, dy: -6, c: 'c1' });
      });
      const h0 = bars.filter((b) => b.dim === 0).length;
      // H₀ sits in the free band above the top bar; H₁ sits on its first row, left of the bar when there is room.
      noStroke(g.text(0.02, nb + 0.25, tx`\(H_0\)`, { anchor: 'start', small: true, c: 'c1', dy: 4, dx: 2 }));
      if (h0 < nb) {
        const first1 = bars[h0].b;
        noStroke(g.text(0.02, nb - h0 - 0.5, tx`\(H_1\)`, { anchor: 'start', small: true, c: 'c2', dy: first1 > 0.25 ? 4 : -8, dx: 2 }));
        g.hline(nb - h0, { c: 'muted', w: 0.8, dash: '2 3' });
      }
      g.vline(eps, { c: 'hl', w: 2, dash: false, layer: 'over' });
      g.text(eps, nb + 0.85, tx`\(\varepsilon\)`, { c: 'hl', dx: 8, anchor: 'start', dy: 4 });
      g.hover((x) => { if (x < 0) return null; const a0 = bars.filter((b) => !b.dim && b.b <= x && x < b.d).length, a1 = bars.filter((b) => b.dim && b.b <= x && x < b.d).length; return { x, text: T(`threshold ${fmt(x, 2)}: ${a0} components, ${a1} loops`, `閾値 ${fmt(x, 2)}：連結成分 ${a0}、ループ ${a1}`) }; });
      diagram(c2, bars, eps);
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`\(H_0\) bars and points: components`, tx`\(H_0\) のバーと点：連結成分`) }, { c: 'c2', label: T(tx`\(H_1\) bars and points: loops`, tx`\(H_1\) のバーと点：ループ`) }, { c: 'hl', label: T(tx`current threshold, crossing \(\beta_0+\beta_1\) bars; alive quadrant \(b\le\varepsilon<d\)`, tx`現在の閾値（\(\beta_0+\beta_1\) 本のバーと交わる）、生きている象限 \(b\le\varepsilon<d\)`) }, { kind: 'fill', c: 'c3', label: T('Filled triangles', '埋めた三角形') }]);
      const alive1 = bars.filter((b) => b.dim === 1 && b.b <= eps + 1e-9 && eps < b.d).length;
      ctx.readout([
        { k: tx`\(\beta_0\)`, v: String(b0), tone: 'key' }, { k: tx`\(\beta_1\)`, v: String(b1), tone: 'key' },
        { k: T('edges, triangles', '辺、三角形'), v: `${edges.length}, ${faces.length}` },
        { k: T(tx`\(H_1\) bars crossing \(\varepsilon\)`, tx`\(\varepsilon\) と交わる \(H_1\) のバー`), v: String(alive1), tone: alive1 === b1 ? 'good' : 'warn' },
      ], T(tx`Long bars, far from the diagonal, are robust features of the point cloud; short bars are noise. Only \(H_0\) and \(H_1\) are shown, since the complex is cut off at dimension two.`, tx`対角線から遠い長いバーは点群の頑健な特徴で、短いバーは雑音です。複体を2次元で打ち切っているので、\(H_0\) と \(H_1\) だけを示します。`));
    },
  };

  // Surfaces as lists of drawn triangles: each has three drawn points and the three vertex ids they represent.
  function surfaces() {
    const out = [];
    { // disk: hexagon with a centre
      const tri = [], P = [[0, 0]].concat(L.seq(6, (i) => [1.3 * Math.cos((2 * Math.PI) * i / 6), 1.3 * Math.sin((2 * Math.PI) * i / 6)]));
      for (let i = 0; i < 6; i++) { const a = 1 + i, b = 1 + (i + 1) % 6; tri.push({ ids: [0, a, b], pts: [P[0], P[a], P[b]] }); }
      out.push({ nv: 7, tri, vpts: P.map((p, i) => ({ id: i, p })) });
    }
    { // sphere: boundary of a tetrahedron, in perspective; vertex 2 is at the back
      const P = [[-1.25, -0.75], [1.25, -0.8], [0.3, -0.05], [-0.05, 1.3]];
      const T4 = [[0, 1, 3], [1, 2, 3], [0, 2, 3], [0, 1, 2]];
      out.push({ nv: 4, tri: T4.map((t) => ({ ids: t, pts: t.map((i) => P[i]) })), vpts: P.map((p, i) => ({ id: i, p })), back: 2 });
    }
    { // annulus
      const O = L.seq(6, (i) => [1.4 * Math.cos((2 * Math.PI) * i / 6), 1.4 * Math.sin((2 * Math.PI) * i / 6)]), I = L.seq(6, (i) => [0.62 * Math.cos((2 * Math.PI) * (i + 0.5) / 6), 0.62 * Math.sin((2 * Math.PI) * (i + 0.5) / 6)]);
      const tri = [];
      for (let i = 0; i < 6; i++) { const j = (i + 1) % 6; tri.push({ ids: [i, j, 6 + i], pts: [O[i], O[j], I[i]] }); tri.push({ ids: [6 + i, j, 6 + j], pts: [I[i], O[j], I[j]] }); }
      out.push({ nv: 12, tri, vpts: O.map((p, i) => ({ id: i, p })).concat(I.map((p, i) => ({ id: 6 + i, p }))) });
    }
    { // torus: 3 by 3 grid on a square with opposite sides identified
      const s = 0.9, P = (i, j) => [(i - 1.5) * s, (j - 1.5) * s], id = (i, j) => (i % 3) + 3 * (j % 3);
      const tri = [];
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
        tri.push({ ids: [id(i, j), id(i + 1, j), id(i + 1, j + 1)], pts: [P(i, j), P(i + 1, j), P(i + 1, j + 1)] });
        tri.push({ ids: [id(i, j), id(i + 1, j + 1), id(i, j + 1)], pts: [P(i, j), P(i + 1, j + 1), P(i, j + 1)] });
      }
      const vpts = []; for (let j = 0; j <= 3; j++) for (let i = 0; i <= 3; i++) vpts.push({ id: id(i, j), p: P(i, j) });
      out.push({ nv: 9, tri, vpts, square: s * 1.5 });
    }
    return out;
  }

  // The same four triangulations embedded in space: chart points per triangle (same order as surfaces()) and the chart map.
  function surfaces3() {
    const TAU = (2 * Math.PI);
    const disk = { map: (c) => [c[0], c[1], 0], tri: surfaces()[0].tri.map((t) => t.pts) };
    const TV = [[0, 0, 1.4]].concat([90, 210, 330].map((a) => [1.32 * Math.cos(a * Math.PI / 180), 1.32 * Math.sin(a * Math.PI / 180), -0.47]));
    const tetra = { map: (c) => c, tri: [[0, 1, 3], [1, 2, 3], [0, 2, 3], [0, 1, 2]].map((t) => t.map((i) => TV[i])) };
    const RC = 1.15, HZ = 0.5, cyl = (c) => [RC * Math.cos(c[0]), RC * Math.sin(c[0]), c[1]];
    const ann = { map: cyl, tri: [] };
    for (let i = 0; i < 6; i++) {
      const o0 = [TAU * i / 6, -HZ], o1 = [TAU * (i + 1) / 6, -HZ], i0 = [TAU * (i + 0.5) / 6, HZ], i1 = [TAU * (i + 1.5) / 6, HZ];
      ann.tri.push([o0, o1, i0], [i0, o1, i1]);
    }
    const TR = 1.25, Tr = 0.55, tor = { map: (c) => [(TR + Tr * Math.cos(c[1])) * Math.cos(c[0]), (TR + Tr * Math.cos(c[1])) * Math.sin(c[0]), Tr * Math.sin(c[1])], tri: [] };
    const G = (i, j) => [TAU * i / 3, TAU * j / 3];
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) tor.tri.push([G(i, j), G(i + 1, j), G(i + 1, j + 1)], [G(i, j), G(i + 1, j + 1), G(i, j + 1)]);
    return [disk, tetra, ann, tor];
  }
  const lerpC = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);

  D.euler = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      st.anim?.stop();
      const which = Math.round(v.solid), S = surfaces()[which];
      const names = [T('Disk', '円板'), T('Sphere (tetrahedron surface)', '球面（四面体の表面）'), T('Annulus', '円環'), T('Torus', 'トーラス')];
      // order the triangles so the surface grows through shared edges
      const ekey = (a, b) => (a < b ? `${a},${b}` : `${b},${a}`);
      const order = [0], left = new Set(L.seq(S.tri.length - 1, (i) => i + 1));
      while (left.size) {
        const seenE = new Set(order.flatMap((k) => { const t = S.tri[k].ids; return [ekey(t[0], t[1]), ekey(t[1], t[2]), ekey(t[0], t[2])]; }));
        let pick = [...left].find((k) => { const t = S.tri[k].ids; return [ekey(t[0], t[1]), ekey(t[1], t[2]), ekey(t[0], t[2])].some((e) => seenE.has(e)); });
        if (pick === undefined) pick = [...left][0];
        order.push(pick); left.delete(pick);
      }
      const stats = (m) => {
        const tris = order.slice(0, m).map((k) => S.tri[k].ids);
        const vs = [...new Set(tris.flat())].sort((a, b) => a - b), map = new Map(vs.map((x, i) => [x, i]));
        const es = [...new Set(tris.flatMap((t) => [ekey(t[0], t[1]), ekey(t[1], t[2]), ekey(t[0], t[2])]))].map((s) => s.split(',').map((x) => map.get(Number(x))));
        const fs = tris.map((t) => t.map((x) => map.get(x)));
        const b = vs.length ? H()(vs.length, es, fs) : [0, 0, 0];
        return { V: vs.length, E: es.length, F: fs.length, b, vs: new Set(vs) };
      };
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1, '');
        st.v3 = L.h('div', '', st.c1);
        L.h('p', 'lab-cap', st.c2, T(tx`Counts after each triangle: \(V\), \(E\), \(F\) and \(\chi=V-E+F\).`, tx`三角形を置くたびの個数：\(V\)、\(E\)、\(F\) と \(\chi=V-E+F\)。`));
        st.g2 = L.h('div', '', st.c2);
        st.bar = L.h('div', '', st.frame);
        st.leg = L.h('div', '', st.frame);
      }
      const setCap = () => {
        L.setText(st.cap1, st.flat
          ? (which === 3 ? T('The torus is drawn as a square whose opposite sides are glued in the direction of the arrows; the 16 drawn corners are only 9 vertices.', 'トーラスは、向かい合う辺を矢印の向きに貼り合わせた正方形として描いています。描いた16個の角は9個の頂点にすぎません。') : which === 1 ? T('Edges to the vertex at the back are dashed.', '奥の頂点へ向かう辺は破線です。') : T('The surface, built one triangle at a time.', '三角形を1枚ずつ置いて作る曲面。'))
          : [T('A hexagonal disk of six triangles, built one triangle at a time. Drag to turn it.', '6枚の三角形からなる六角形の円板。三角形を1枚ずつ置いていきます。ドラッグで回せます。'), T('The sphere as the surface of a tetrahedron: four triangles, hollow inside. Drag to turn it.', '四面体の表面としての球面。4枚の三角形で、中は空洞です。ドラッグで回せます。'), T('The annulus as a band around a cylinder: twelve triangles between two rings. Drag to turn it.', '円柱を巻く帯としての円環。2つの輪の間の12枚の三角形です。ドラッグで回せます。'), T(tx`The \(3\times3\) torus: nine vertices and eighteen triangles, drawn on a round torus. Drag to turn it.`, tx`\(3\times3\) のトーラス。9個の頂点と18枚の三角形を丸いトーラス上に描いています。ドラッグで回せます。`)][which]);
      };
      setCap();
      // Running count: V, E, F and χ after each triangle, so the sum can be watched changing.
      const N = S.tri.length, hist = L.seq(N, (i) => stats(i + 1));
      const yMax = Math.max(...hist.map((h) => h.E)) + 1;
      st.g2.replaceChildren();
      const yMin = Math.min(0, ...hist.map((h) => h.V - h.E + h.F)) - 0.8;
      const g = L.fig(st.g2, { x: [0.5, N + Math.max(1, 0.28 * N)], y: [yMin, yMax + 0.5], aspect: 0.85, maxH: 380, xlabel: T('triangles placed', '置いた三角形の数'), ticksX: L.seq(N, (i) => [i + 1, String(i + 1)]).filter((t, i) => N <= 8 || i % 2 === 1) });
      const series = [['V', (h) => h.V, 'c2'], ['E', (h) => h.E, 'ink'], ['F', (h) => h.F, 'c1'], [tx`\chi`, (h) => h.V - h.E + h.F, 'hl']];
      g.hline(0, { c: 'muted', w: 0.8, layer: 'under' });
      series.forEach(([nm, fn, c]) => g.line(hist.map((h, i) => [i + 1, fn(h)]), { c, w: 1.2, op: 0.3, dash: '3 3', layer: 'under' }));
      const drawCounts = (m) => {
        g.clear('main'); g.clear('over');
        g.vline(m, { c: 'hl', w: 1, dash: '3 3', op: 0.7 });
        const ends = series.map(([nm, fn, c]) => {
          const pts = hist.slice(0, m).map((h, i) => [i + 1, fn(h)]);
          g.line(pts, { c, w: 2.4 });
          const [x, y] = pts[pts.length - 1];
          g.dot(x, y, { c, r: 4.5 });
          return { nm, c, x, y, py: g.Y(y) };
        });
        const ord = ends.slice().sort((a, b) => a.py - b.py);
        for (let i = 1; i < ord.length; i++) if (ord[i].py - ord[i - 1].py < 14) ord[i].py = ord[i - 1].py + 14;
        for (let i = ord.length - 2; i >= 0; i--) if (ord[i + 1].py - ord[i].py < 14) ord[i].py = ord[i + 1].py - 14;
        ends.forEach((e) => g.text(e.x, e.y, tx`\(${e.nm}=${e.y}\)`, { anchor: 'start', dx: 9, dy: e.py - g.Y(e.y) + 4, small: true, c: e.c }));
      };
      // the flat figure (no 3D)
      const flatTo = (m) => {
        if (!st.f || !st.f.svg.isConnected || st.fWhich !== which) {
          st.v3.replaceChildren(); st.fWhich = which;
          st.f = fig(st.v3, { axes: false, x: [-1.75, 1.75], y: [-1.6, 1.6], equal: true, maxH: 380 });
          if (S.square) { const q = S.square; st.f.poly([[-q, -q], [q, -q], [q, q], [-q, q]], { c: 'muted', fo: 0.03, w: 0, layer: 'under' }); }
        }
        const f = st.f;
        f.clear('main'); f.clear('over');
        if (S.square) { const q = S.square; const tick = (a, b, cc, k) => { const mm = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d = [(b[0] - a[0]), (b[1] - a[1])], l = Math.hypot(...d), u = [d[0] / l, d[1] / l]; for (let i = 0; i < k; i++) { const c0 = [mm[0] + u[0] * 0.13 * (i - (k - 1) / 2), mm[1] + u[1] * 0.13 * (i - (k - 1) / 2)]; f.arrow([c0[0] - u[0] * 0.12, c0[1] - u[1] * 0.12], [c0[0] + u[0] * 0.08, c0[1] + u[1] * 0.08], { c: cc, w: 2.4, layer: 'over' }); } }; for (const y of [-q, q]) tick([-q, y], [q, y], 'c2', 1); for (const x of [-q, q]) tick([x, -q], [x, q], 'c4', 2); }
        const shown = order.slice(0, m);
        shown.forEach((k, i) => f.poly(S.tri[k].pts, { c: i === m - 1 && m < S.tri.length ? 'hl' : 'c1', fo: i === m - 1 && m < S.tri.length ? 0.5 : S.back !== undefined ? 0.12 : 0.2, w: 0 }));
        const drawn = new Set();
        shown.forEach((k) => { const t = S.tri[k]; [[0, 1], [1, 2], [0, 2]].forEach(([a, b]) => { const key = t.pts[a].concat(t.pts[b]).map((x) => x.toFixed(3)).join(); const key2 = t.pts[b].concat(t.pts[a]).map((x) => x.toFixed(3)).join(); if (drawn.has(key) || drawn.has(key2)) return; drawn.add(key); const back = S.back !== undefined && (t.ids[a] === S.back || t.ids[b] === S.back); f.line([t.pts[a], t.pts[b]], { c: 'ink', w: 1.5, dash: back ? '5 4' : false, op: back ? 0.6 : 0.85 }); }); });
        const vsShown = new Set(shown.flatMap((k) => S.tri[k].ids));
        S.vpts.forEach(({ id, p }) => { if (vsShown.has(id)) { f.dot(p[0], p[1], { c: 'c2', r: 5.5 }); if (S.square) f.text(p[0], p[1], String(id + 1), { small: true, dx: -9, dy: -6, c: 'muted' }); } });
      };
      const put = (st2, m) => {
        const chi = st2.V - st2.E + st2.F, bchi = st2.b[0] - st2.b[1] + st2.b[2];
        ctx.readout([
          { k: tx`\(V-E+F\)`, v: tx`\(${st2.V}-${st2.E}+${st2.F}=${chi}\)`, tone: 'key' },
          { k: tx`\(\beta_0-\beta_1+\beta_2\)`, v: tx`\(${st2.b[0]}-${st2.b[1]}+${st2.b[2]}=${bchi}\)`, tone: chi === bchi ? 'good' : 'warn' },
          { k: T('triangles placed', '置いた三角形'), v: `${m} / ${S.tri.length}` },
        ], m < S.tri.length ? T('The two alternating sums agree at every stage of the construction, not only at the end.', '2つの交代和は、完成時だけでなく構成のどの段階でも一致します。') : [T(tx`One component and no holes: \(\chi=1\).`, tx`連結成分が1つで穴がないので \(\chi=1\) です。`), T(tx`The last face closes the surface and creates a 2-cycle: \(\beta_2=1\), \(\chi=2\).`, tx`最後の面が曲面を閉じて2次元のサイクルを作り、\(\beta_2=1\)、\(\chi=2\) になります。`), T(tx`The loop around the hole gives \(\beta_1=1\), so \(\chi=0\).`, tx`穴を回るループで \(\beta_1=1\) となり、\(\chi=0\) です。`), T(tx`Two independent loops and one enclosed surface: \(1-2+1=0\). The annulus also has \(\chi=0\), so \(\chi\) alone does not tell surfaces apart.`, tx`独立な2つのループと閉じた面が1つで \(1-2+1=0\) です。円環も \(\chi=0\) なので、\(\chi\) だけでは曲面を区別できません。`)][which]);
      };
      const drawTo = (m) => {
        st.m = m;
        if (st.flat) flatTo(m); else st.draw3d?.(m);
        drawCounts(m);
        put(hist[m - 1], m);
      };
      const legend = () => { st.leg.replaceChildren(); L.legend(st.leg, [{ kind: 'fill', c: 'c1', label: T('Faces', '面') }, { c: 'ink', label: T('Edges', '辺') }, { kind: 'dot', c: 'c2', label: T('Vertices', '頂点') }, { kind: 'fill', c: 'hl', label: T('Face just added', '追加したばかりの面') }].concat(S.square && st.flat ? [{ c: 'c2', label: T('Sides glued: one arrow to one arrow, two to two', '貼り合わせる辺：矢印1本どうし、2本どうし') }] : [])); };
      legend();
      const STEP = 0.35, DUR = N * STEP + 0.2;
      let lastM = -1;
      st.bar.replaceChildren();
      st.anim = L.animator(st.bar, (dt, t, label) => {
        const m = Math.min(N, Math.floor(t / STEP) + 1);
        if (m !== lastM) { lastM = m; drawTo(m); }
        label.textContent = m < N ? `${names[which]} · ${m} / ${N}` : '';
        return t < DUR;
      }, { autoplay: false, once: true, duration: DUR, initialT: DUR, playLabel: T('Build it triangle by triangle', '三角形を1枚ずつ置く') });
      // 3D: one mesh holding every triangle in build order, so a draw range shows the first m
      const build3 = (S3d) => {
        const THREE = S3d.THREE, Sx = surfaces3()[which], SUB = which === 1 ? 1 : 10;
        if (st.grp) { S3d.scene.remove(st.grp); st.grp.traverse((o) => { o.geometry?.dispose(); }); }
        const grp = st.grp = new THREE.Group();
        const pos = [], chartPts = [], perTri = SUB * SUB * 3;
        order.forEach((k) => {
          const [A, B, C] = Sx.tri[k];
          const Cp = (i, j) => lerpC(lerpC(A, B, i / SUB), lerpC(A, C, i / SUB), i ? j / i : 0);
          const put = (...cs) => cs.forEach((c) => { chartPts.push(c); pos.push(...Sx.map(c)); });
          for (let i = 0; i < SUB; i++) for (let j = 0; j <= i; j++) {
            put(Cp(i, j), Cp(i + 1, j), Cp(i + 1, j + 1));
            if (j < i) put(Cp(i, j), Cp(i + 1, j + 1), Cp(i, j + 1));
          }
        });
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        geo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(pos.length), 3));
        geo.computeVertexNormals();
        if (chartPts[0].length === 2 && which !== 0) {
          // smooth shading on the curved surfaces: the chart's own normal, oriented like the facet it belongs to
          const nr = geo.attributes.normal, e = 1e-4;
          chartPts.forEach((c, q) => {
            const a = Sx.map([c[0] + e, c[1]]), b = Sx.map([c[0] - e, c[1]]), d = Sx.map([c[0], c[1] + e]), f = Sx.map([c[0], c[1] - e]);
            const du = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dv = [d[0] - f[0], d[1] - f[1], d[2] - f[2]];
            let m = [du[1] * dv[2] - du[2] * dv[1], du[2] * dv[0] - du[0] * dv[2], du[0] * dv[1] - du[1] * dv[0]];
            const l = Math.hypot(...m) || 1; m = m.map((x) => x / l);
            if (m[0] * nr.getX(q) + m[1] * nr.getY(q) + m[2] * nr.getZ(q) < 0) m = m.map((x) => -x);
            nr.setXYZ(q, m[0], m[1], m[2]);
          });
          nr.needsUpdate = true;
        }
        const mesh = new THREE.Mesh(geo, S3d.mat('c1', { vertexColors: true, rough: 0.5, coat: 0.3 }));
        grp.add(mesh);
        // edges: each combinatorial edge once, as a curve in the chart
        const edges = new Map();
        order.forEach((k, pos2) => { const t = S.tri[k], c = Sx.tri[k]; [[0, 1], [1, 2], [0, 2]].forEach(([a, b]) => { const key = ekey(t.ids[a], t.ids[b]); if (!edges.has(key)) edges.set(key, { at: pos2, pts: L.seq(13, (i) => Sx.map(lerpC(c[a], c[b], i / 12))) }); }); });
        const tubes = [...edges.values()].map((e) => ({ at: e.at, m: S3d.tube(e.pts, { c: 'ink', r: 0.018, add: false }) }));
        tubes.forEach((t) => grp.add(t.m));
        // vertices, in the order they first appear
        const vfirst = new Map();
        order.forEach((k, p2) => S.tri[k].ids.forEach((id, a) => { if (!vfirst.has(id)) vfirst.set(id, { at: p2, p: Sx.map(Sx.tri[k][a]) }); }));
        const verts = [...vfirst.values()];
        const pts = S3d.points(verts.map((x) => x.p), { c: 'c2', r: 0.06, max: verts.length, add: false });
        grp.add(pts);
        S3d.add(grp);
        const cBase = S3d.colour('c1'), cNew = S3d.colour('hl'), col = geo.attributes.color;
        st.draw3d = (m) => {
          geo.setDrawRange(0, m * perTri);
          for (let k = 0; k < Math.min(m, N); k++) { const c = k === m - 1 && m < N ? cNew : cBase; for (let q = k * perTri; q < (k + 1) * perTri; q++) col.setXYZ(q, c.r, c.g, c.b); }
          col.needsUpdate = true;
          tubes.forEach((t) => { t.m.visible = t.at < m; });
          const shownV = verts.filter((x) => x.at < m).map((x) => x.p);
          pts.update(shownV.length ? shownV : [[0, 0, -99]]); pts.visible = shownV.length > 0;
          S3d.invalidate();
        };
      };
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.8, maxH: 420, camera: [3.4, -4.6, 3.4], target: [0, 0, 0], fov: 30,
        init(S3d) { st.flat = false; },
        update(S3d) { if (st.built !== which || !st.grp) { st.built = which; build3(S3d); } drawTo(st.m && st.mWhich === which ? st.m : N); st.mWhich = which; },
        fallback() { st.flat = true; setCap(); legend(); drawTo(N); },
      });
      if (!st.__v3 && !st.flat) { drawCounts(N); put(hist[N - 1], N); }
    },
  };
  /* ---------- 2 (added). the persistence diagram beside the barcode ---------- */
  function diagram(host, bars, eps) {
    const XM = 2.2, YI = 2.35, YM = 2.5;
    L.h('p', 'lab-cap', host, T(tx`Persistence diagram: each class as the point \((b,d)\); the shaded quadrant \(b\le\varepsilon<d\) holds the classes alive at \(\varepsilon\)`, tx`パーシステンス図：各類を点 \((b,d)\) として描きます。網掛けの象限 \(b\le\varepsilon<d\) に、\(\varepsilon\) で生きている類が入ります`));
    const g = L.fig(host, { x: [0, XM], y: [0, YM], equal: true, maxH: 300, xlabel: T(tx`birth \(b\), with death \(d\) upward`, tx`誕生 \(b\)（上向きに消滅 \(d\)）`), ticksX: [0, 0.5, 1, 1.5, 2].map((t) => [t, String(t)]), ticksY: [0, 0.5, 1, 1.5, 2].map((t) => [t, String(t)]) });
    g.rect(0, eps, eps, YM - eps, { c: 'hl', fo: 0.12, nostroke: true, layer: 'under' });
    g.line([[0, 0], [XM, XM]], { c: 'muted', w: 1.2 });
    g.hline(YI, { c: 'muted', w: 1, dash: '3 3' });
    g.text(XM, YI, tx`\(\infty\)`, { anchor: 'end', dy: 14, small: true, c: 'muted', layer: 'main' });
    g.vline(eps, { c: 'hl', w: 1.2, dash: '2 3' }); g.hline(eps, { c: 'hl', w: 1.2, dash: '2 3' });
    bars.forEach((b) => { const y = b.d === Infinity ? YI : Math.min(b.d, YM - 0.05); g.dot(b.b, y, { c: b.dim ? 'c2' : 'c1', r: b.dim ? 6 : 4.5, op: 0.9 }); });
  }

  /* ---------- 4. torsion and coefficients: Smith normal form on glued squares ---------- */
  const NQ = 4, MQ = 2 * NQ;
  // side identifications on [0, 2n]^2 in doubled coordinates: torus, Klein bottle, projective plane
  const GLUE = [
    { X: ([, y]) => [MQ, y], Xi: ([, y]) => [0, y], Y: ([x]) => [x, MQ], Yi: ([x]) => [x, 0] },
    { X: ([, y]) => [MQ, MQ - y], Xi: ([, y]) => [0, MQ - y], Y: ([x]) => [x, MQ], Yi: ([x]) => [x, 0] },
    { X: ([, y]) => [MQ, MQ - y], Xi: ([, y]) => [0, MQ - y], Y: ([x]) => [MQ - x, MQ], Yi: ([x]) => [MQ - x, 0] },
  ];
  const pkey = (p) => p[0] * 1000 + p[1];
  function orbit(G, pts) { // pts[0] decides the side; all points move together
    const seen = new Map(), q = [pts];
    seen.set(pkey(pts[0]), pts);
    while (q.length) {
      const cur = q.shift(), [x, y] = cur[0], nx = [];
      if (x === 0) nx.push(cur.map(G.X)); if (x === MQ) nx.push(cur.map(G.Xi)); if (y === 0) nx.push(cur.map(G.Y)); if (y === MQ) nx.push(cur.map(G.Yi));
      nx.forEach((s) => { const k = pkey(s[0]); if (!seen.has(k)) { seen.set(k, s); q.push(s); } });
    }
    let best = null; for (const [k, s] of seen) if (best === null || k < best[0]) best = [k, s];
    return best;
  }
  function complexOf(si) {
    const G = GLUE[si], vid = new Map(), eid = new Map(), E = [];
    const V = (p) => { const k = orbit(G, [p])[0]; if (!vid.has(k)) vid.set(k, vid.size); return vid.get(k); };
    // an oriented edge P -> Q: its id and its sign relative to the representative copy
    const edge = (P, Q) => {
      const mid = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2], [k, s] = orbit(G, [mid, P, Q]);
      if (!eid.has(k)) { const [, A, B] = s, [st, en] = pkey(A) < pkey(B) ? [A, B] : [B, A]; eid.set(k, E.length); E.push({ st, en, a: V(st), b: V(en) }); }
      const id = eid.get(k), e = E[id];
      return [id, pkey(s[1]) === pkey(e.st) ? 1 : -1];
    };
    const F = [];
    for (let j = 0; j < NQ; j++) for (let i = 0; i < NQ; i++) {
      const A = [2 * i, 2 * j], B = [2 * i + 2, 2 * j], C = [2 * i + 2, 2 * j + 2], Dd = [2 * i, 2 * j + 2];
      for (const t of [[A, B, C], [A, C, Dd]]) F.push({ pts: t, bd: [edge(t[0], t[1]), edge(t[1], t[2]), edge(t[2], t[0])] });
    }
    const nV = vid.size, nE = E.length, nF = F.length;
    const D1 = L.seq(nV, () => new Array(nE).fill(0)); E.forEach((e, j) => { D1[e.b][j] += 1; D1[e.a][j] -= 1; });
    const D2 = L.seq(nE, () => new Array(nF).fill(0)); F.forEach((f, j) => f.bd.forEach(([i, s]) => { D2[i][j] += s; }));
    // the sides a (y = 0, left to right) and b (x = 0, upward) as 1-chains
    const side = (pts) => { const c = new Array(nE).fill(0); for (let k = 0; k + 1 < pts.length; k++) { const [i, s] = edge(pts[k], pts[k + 1]); c[i] += s; } return c; };
    const a = side(L.seq(NQ + 1, (k) => [2 * k, 0])), b = side(L.seq(NQ + 1, (k) => [0, 2 * k]));
    // loops: a side closes up by itself on the torus and the Klein bottle; on the projective plane its ends are
    // different vertices, so continue along the next side (the right side after a, the top after b)
    const closed = (c) => D1.every((r) => r.reduce((s, x, j) => s + x * c[j], 0) === 0);
    const plus = (c, d) => c.map((x, i) => x + d[i]);
    const la = closed(a) ? a : plus(a, side(L.seq(NQ + 1, (k) => [MQ, 2 * k]))), lb = closed(b) ? b : plus(b, side(L.seq(NQ + 1, (k) => [2 * k, MQ])));
    return { nV, nE, nF, E, F, D1, D2, a, b, la, lb, longLoops: !closed(a), edge };
  }
  // rank over Q (floating elimination of small integer matrices) and over F2
  function rankQ(M) { const A = M.map((r) => r.slice()), m = A.length, n = m ? A[0].length : 0; let r = 0; for (let c = 0; c < n && r < m; c++) { let p = -1, bv = 1e-9; for (let i = r; i < m; i++) if (Math.abs(A[i][c]) > bv) { bv = Math.abs(A[i][c]); p = i; } if (p < 0) continue; [A[r], A[p]] = [A[p], A[r]]; for (let i = 0; i < m; i++) if (i !== r && A[i][c]) { const f = A[i][c] / A[r][c]; for (let k = c; k < n; k++) A[i][k] -= f * A[r][k]; } r++; } return r; }
  function rank2m(M) { const A = M.map((r) => r.map((x) => ((x % 2) + 2) % 2)), m = A.length, n = m ? A[0].length : 0; let r = 0; for (let c = 0; c < n && r < m; c++) { let p = -1; for (let i = r; i < m; i++) if (A[i][c]) { p = i; break; } if (p < 0) continue; [A[r], A[p]] = [A[p], A[r]]; for (let i = 0; i < m; i++) if (i !== r && A[i][c]) for (let k = c; k < n; k++) A[i][k] ^= A[r][k]; r++; } return r; }
  // integer diagonalization P M Q = diag(d): returns the diagonal and the row transform P, for torsion and membership
  function smith(M) {
    const A = M.map((r) => r.slice()), m = A.length, n = A[0].length, P = L.seq(m, (i) => L.seq(m, (j) => (i === j ? 1 : 0)));
    const rowOp = (i, j, k) => { for (let c = 0; c < n; c++) A[i][c] -= k * A[j][c]; for (let c = 0; c < m; c++) P[i][c] -= k * P[j][c]; };
    const swapR = (i, j) => { [A[i], A[j]] = [A[j], A[i]]; [P[i], P[j]] = [P[j], P[i]]; };
    const swapC = (i, j) => { for (const r of A) [r[i], r[j]] = [r[j], r[i]]; };
    const d = [];
    for (let t = 0; t < Math.min(m, n); t++) {
      for (;;) {
        let bi = -1, bj = -1, bv = Infinity;
        for (let i = t; i < m; i++) for (let j = t; j < n; j++) if (A[i][j] && Math.abs(A[i][j]) < bv) { bv = Math.abs(A[i][j]); bi = i; bj = j; }
        if (bi < 0) return { d, P };
        swapR(t, bi); swapC(t, bj);
        let clean = true;
        for (let i = t + 1; i < m; i++) if (A[i][t]) { rowOp(i, t, Math.trunc(A[i][t] / A[t][t])); if (A[i][t]) clean = false; }
        for (let j = t + 1; j < n; j++) if (A[t][j]) { const k = Math.trunc(A[t][j] / A[t][t]); for (const r of A) r[j] -= k * r[t]; if (A[t][j]) clean = false; }
        if (clean) break;
      }
      d.push(Math.abs(A[t][t]));
    }
    return { d, P };
  }
  const matVec = (M, v) => M.map((r) => r.reduce((s, x, j) => s + x * v[j], 0));
  function homologyOf(C) {
    const r1Q = rankQ(C.D1), r2Q = rankQ(C.D2), r12 = rank2m(C.D1), r22 = rank2m(C.D2), S = smith(C.D2);
    const tors = S.d.filter((x) => x > 1);
    return { Q: [C.nV - r1Q, C.nE - r1Q - r2Q, C.nF - r2Q], F2: [C.nV - r12, C.nE - r12 - r22, C.nF - r22], tors, S };
  }
  // is the 1-chain c a boundary over ring 0 (Z), 1 (Q), 2 (F2)?
  function isBoundary(C, Hm, c, ring) {
    if (ring === 1) return rankQ(C.D2.map((r, i) => r.concat([c[i]]))) === rankQ(C.D2);
    if (ring === 2) return rank2m(C.D2.map((r, i) => r.concat([c[i]]))) === rank2m(C.D2);
    const y = matVec(Hm.S.P, c), d = Hm.S.d;
    return y.every((v, i) => (i < d.length ? v % d[i] === 0 : v === 0));
  }
  const SURF3 = [
    (u, v) => { const U = 2 * Math.PI * u, W = 2 * Math.PI * v, R = 1.3, r = 0.55; return [(R + r * Math.cos(W)) * Math.cos(U), (R + r * Math.cos(W)) * Math.sin(U), r * Math.sin(W)]; },
    (u, v) => { const U = 2 * Math.PI * u, W = 2 * Math.PI * v, R = 1.6, k = 0.62, rr = R + Math.cos(U / 2) * Math.sin(W) - Math.sin(U / 2) * Math.sin(2 * W); return [k * rr * Math.cos(U), k * rr * Math.sin(U), k * (Math.sin(U / 2) * Math.sin(W) + Math.cos(U / 2) * Math.sin(2 * W))]; },
    (u, v) => { const s = 2 * u - 1, t = 2 * v - 1, m = Math.max(Math.abs(s), Math.abs(t)), rad = Math.hypot(s, t), a = rad > 0 ? s * m / rad : 0, b = rad > 0 ? t * m / rad : 0, c = Math.sqrt(Math.max(0, 1 - a * a - b * b)), k = 2.2; return [k * b * c, k * a * c, k * a * b]; },
  ];
  const SNAME3 = [['torus', 'トーラス'], ['Klein bottle', 'クラインの壺'], ['projective plane', '射影平面']];
  const zTeX = (free, tors, ring) => { const base = ['\\mathbb Z', '\\mathbb Q', '\\mathbb F_2'][ring]; const parts = []; if (free) parts.push(free === 1 ? base : `${base}^{${free}}`); if (ring === 0) tors.forEach((t) => parts.push(`\\mathbb Z/${t}`)); return parts.length ? parts.join('\\oplus ') : '0'; };
  const COMPLEX = [0, 1, 2].map(complexOf), HOM = COMPLEX.map(homologyOf);
  D['at-coefficients'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, si = Math.round(v.surf), ring = Math.round(v.ring), cy = Math.round(v.cyc), C = COMPLEX[si], Hm = HOM[si];
      const hz = [Hm.Q[0], Hm.Q[1], Hm.Q[2]], H = ring === 2 ? Hm.F2 : hz;
      const Hs = [zTeX(H[0], [], ring), zTeX(H[1], ring === 0 ? Hm.tors : [], ring), zTeX(H[2], [], ring)];
      const sq0 = matVec(C.D2, new Array(C.nF).fill(1)); // boundary of the whole square, all triangles counterclockwise
      // orient the square so that the first nonzero coefficient on a or b is positive (the other orientation is equally valid)
      const lead = [...C.a, ...C.b].map((x, i) => (x ? sq0[i % C.nE] * x : 0)).find((x) => x !== 0) || 1, sq = sq0.map((x) => (lead < 0 ? -x : x));
      // write it as alpha a + beta b (the supports of a and b are disjoint)
      const coef = (c) => { const i = c.findIndex((x) => x !== 0); return i < 0 ? 0 : sq[i] / c[i]; }, al = coef(C.a), be = coef(C.b);
      const term = (c, s, first) => (c === 0 ? '' : `${c < 0 ? '-' : first ? '' : '+'}${Math.abs(c) === 1 ? '' : Math.abs(c)}${s}`);
      const sqTeX = (term(al, 'a', true) + term(be, 'b', !al)) || '0';
      const chain = cy === 0 ? C.la : cy === 1 ? C.lb : null;
      let status, tone;
      if (chain) {
        const bd = isBoundary(C, Hm, chain, ring);
        let ord = 0; if (!bd && ring === 0 && isBoundary(C, Hm, chain, 1)) { for (let k = 2; k <= 6; k++) if (isBoundary(C, Hm, chain.map((x) => k * x), 0)) { ord = k; break; } }
        status = bd ? T('a boundary: zero in homology', '境界：ホモロジーでは0') : ord ? T(`not a boundary, but ${ord} times it is: an element of order ${ord}`, `境界ではないが、その ${ord} 倍は境界：位数 ${ord} の元`) : T('not a boundary: a nonzero class', '境界ではない：0でない類');
        tone = bd ? 'warn' : 'good';
      } else {
        const zero = ring === 2 ? sq.every((x) => x % 2 === 0) : sq.every((x) => x === 0);
        status = zero ? T('a 2-cycle: the surface is a class in degree 2', '2サイクル：曲面は2次の類') : T(tx`not a cycle: its boundary is \(${sqTeX}\)`, tx`サイクルではない：境界は \(${sqTeX}\)`);
        tone = zero ? 'good' : 'warn';
      }
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1, ''); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2, ''); st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      L.setText(st.cap2, T(tx`The square with its gluing: sides with one arrow are \(a\), with two arrows \(b\); \(\partial(\text{square})=${sqTeX}\)`, tx`貼り合わせの図：矢印1本の辺が \(a\)、2本の辺が \(b\) です。\(\partial(\text{正方形})=${sqTeX}\)`));
      // 2D: the glued square
      st.g2.replaceChildren();
      const f = L.fig(st.g2, { axes: false, x: [-0.12, 1.12], y: [-0.12, 1.12], equal: true, maxH: 360 });
      const Pp = (p) => [p[0] / MQ, p[1] / MQ];
      if (cy === 2) C.F.forEach((t) => f.poly(t.pts.map(Pp), { c: 'c3', fo: 0.22, w: 0, layer: 'under' }));
      for (let k = 0; k <= NQ; k++) { f.line([[k / NQ, 0], [k / NQ, 1]], { c: 'muted', w: 1 }); f.line([[0, k / NQ], [1, k / NQ]], { c: 'muted', w: 1 }); }
      for (let i = 0; i < NQ; i++) for (let j = 0; j < NQ; j++) f.line([[i / NQ, j / NQ], [(i + 1) / NQ, (j + 1) / NQ]], { c: 'muted', w: 0.8 });
      const hiSides = cy === 0 ? (C.longLoops ? ['bot', 'right'] : ['bot', 'top']) : cy === 1 ? (C.longLoops ? ['left', 'top'] : ['left', 'right']) : [al ? 'bot' : null, al ? 'top' : null, be ? 'left' : null, be ? 'right' : null].filter(Boolean);
      const SIDES = { bot: [[0, 0], [1, 0]], top: [[0, 1], [1, 1]], left: [[0, 0], [0, 1]], right: [[1, 0], [1, 1]] };
      hiSides.forEach((s) => f.line(SIDES[s], { c: 'hl', w: 6, op: 0.85 }));
      const arrowOn = ([A, B], rev, k, c) => { const m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], d = rev ? [A[0] - B[0], A[1] - B[1]] : [B[0] - A[0], B[1] - A[1]]; for (let i = 0; i < k; i++) { const o = 0.075 * (i - (k - 1) / 2); f.arrow([m[0] + d[0] * (o - 0.035), m[1] + d[1] * (o - 0.035)], [m[0] + d[0] * (o + 0.03), m[1] + d[1] * (o + 0.03)], { c, w: 2.6 }); } };
      arrowOn(SIDES.bot, false, 1, 'c2'); arrowOn(SIDES.top, si === 2, 1, 'c2');
      arrowOn(SIDES.left, false, 2, 'c4'); arrowOn(SIDES.right, si !== 0, 2, 'c4');
      f.text(0.5, 0, tx`\(a\)`, { dy: 16, c: 'c2' }); f.text(0, 0.5, tx`\(b\)`, { dx: -12, c: 'c4' });
      // readout
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'hl', label: cy === 2 ? T('boundary of the whole square', '正方形全体の境界') : T('highlighted loop', '強調したループ') }, { c: 'c2', label: T(tx`side \(a\), glued along the single arrows`, tx`辺 \(a\)（矢印1本どうしを貼り合わせ）`) }, { c: 'c4', label: T(tx`side \(b\), glued along the double arrows`, tx`辺 \(b\)（矢印2本どうしを貼り合わせ）`) }].concat(cy === 2 ? [{ kind: 'fill', c: 'c3', label: T('the 2-chain: all 32 triangles, counterclockwise', '2チェイン：反時計回りの32枚の三角形すべて') }] : []));
      const ringName = [tx`\(\mathbb Z\)`, tx`\(\mathbb Q\)`, tx`\(\mathbb F_2\)`][ring];
      ctx.readout([
        { k: T(tx`\(H_0\), \(H_1\), \(H_2\) over ${ringName}`, tx`${ringName} 上の \(H_0\)、\(H_1\)、\(H_2\)`), v: tx`\(${Hs[0]}\), \(${Hs[1]}\), \(${Hs[2]}\)`, tone: 'key' },
        { k: T(tx`Betti numbers over \(\mathbb Q\) and \(\mathbb F_2\)`, tx`\(\mathbb Q\) と \(\mathbb F_2\) 上のベッチ数`), v: `(${Hm.Q.join(', ')}), (${Hm.F2.join(', ')})` },
        { k: tx`\(\chi\)`, v: String(Hm.Q[0] - Hm.Q[1] + Hm.Q[2]) },
        { k: cy === 2 ? T('the whole square', '正方形全体') : C.longLoops ? T(tx`the loop \(${cy ? 'b' : 'a'}\) and the next side, \(\pm(a-b)\)`, tx`ループ \(${cy ? 'b' : 'a'}\) と次の辺、\(\pm(a-b)\)`) : T(tx`the loop \(${cy ? 'b' : 'a'}\)`, tx`ループ \(${cy ? 'b' : 'a'}\)`), v: status, tone },
      ], si === 1 && ring === 0 ? T(tx`The torsion \(\mathbb Z/2\) comes from the invariant factor 2 in the Smith normal form of \(\partial_2\).`, tx`ねじれ \(\mathbb Z/2\) は、\(\partial_2\) のスミス標準形に現れる単因子2から生じます。`)
        : T(tx`Switch the coefficients: torsion disappears over \(\mathbb Q\) and shows up twice over \(\mathbb F_2\).`, tx`係数を切り替えてみてください。ねじれは \(\mathbb Q\) 上では消え、\(\mathbb F_2\) 上では2回現れます。`));
      // 3D
      const SF = SURF3[si];
      const edgeCurve = (A, B) => L.seq(9, (k) => SF((A[0] + (B[0] - A[0]) * k / 8) / MQ, (A[1] + (B[1] - A[1]) * k / 8) / MQ));
      const gridSegs = () => { const segs = []; C.F.forEach((t) => [[0, 1], [1, 2], [2, 0]].forEach(([i, j]) => { const c = edgeCurve(t.pts[i], t.pts[j]); for (let k = 0; k < 8; k++) segs.push([c[k], c[k + 1]]); })); return segs; };
      const hiCurve = () => { const pts = []; const add = (A, B) => { const c = edgeCurve(A, B); pts.push(...(pts.length ? c.slice(1) : c)); };
        const bot = () => { for (let k = 0; k < NQ; k++) add([2 * k, 0], [2 * k + 2, 0]); }, lft = () => { for (let k = 0; k < NQ; k++) add([0, 2 * k], [0, 2 * k + 2]); };
        if (cy === 0) { bot(); if (C.longLoops) for (let k = 0; k < NQ; k++) add([MQ, 2 * k], [MQ, 2 * k + 2]); }
        else if (cy === 1) { lft(); if (C.longLoops) for (let k = 0; k < NQ; k++) add([2 * k, MQ], [2 * k + 2, MQ]); }
        else if (be) lft(); else if (al) bot();
        return pts; };
      L.setText(st.cap1, T(tx`The ${SNAME3[si][0]} triangulated as a \(4\times4\) grid${si ? ', immersed in space: it passes through itself' : ''}`, tx`\(4\times4\) の格子で三角形分割した${SNAME3[si][1]}${si ? '。空間へのはめ込みで、自分自身を貫いています' : ''}`));
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.86, maxH: 460, camera: [3.6, -4.2, 3.0], target: [0, 0, 0], fov: 34,
        init(S) {
          st.flat = false; st.si3 = -1;
          st.surf = S.surface((a, b) => SF(a, b), { u: [0, 1], v: [0, 1], nu: 120, nv: 120, c: 'c1', opacity: 0.78, rough: 0.5 });
          st.grid = S.lines([], { c: 'ink', opacity: 0.45 });
          st.hi = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'hl', r: 0.035 });
        },
        update(S) {
          if (st.si3 !== si) { st.si3 = si; st.surf.update((a, b) => SF(a, b)); st.grid.update(gridSegs()); S.look(si === 2 ? [3.2, -3.4, 2.8] : [3.6, -4.2, 3.0], [0, 0, 0], true); }
          const hc = hiCurve(); st.hi.visible = hc.length > 1; if (hc.length > 1) st.hi.update(hc);
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          L.setText(st.cap1, T(tx`The ${SNAME3[si][0]}, projected flat; the highlighted chain in gold`, tx`平面に投影した${SNAME3[si][1]}。強調したチェインは金色です`));
          const f2 = L.fig(st.v3, { x: [-2.6, 2.6], y: [-2, 2], equal: true, maxH: 360, axes: false });
          const pr = (p) => [p[0] * 0.86 - p[1] * 0.5, p[2] * 0.95 + (p[0] * 0.5 + p[1] * 0.86) * 0.3];
          gridSegs().forEach(([A, B], k) => { if (k % 2 === 0) f2.line([pr(A), pr(B)], { c: 'c1', w: 0.8, op: 0.6 }); });
          const hc = hiCurve(); if (hc.length > 1) f2.line(hc.map(pr), { c: 'hl', w: 3 });
        },
      });
    },
  };

  /* ---------- 5. Borsuk-Ulam on a weather sphere ---------- */
  const MONO = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [2, 0, 0], [0, 2, 0], [0, 0, 2], [1, 1, 0], [0, 1, 1], [1, 0, 1], [3, 0, 0], [0, 3, 0], [0, 0, 3], [2, 1, 0], [2, 0, 1], [1, 2, 0], [0, 2, 1], [1, 0, 2], [0, 1, 2], [1, 1, 1]];
  const rngA = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  function weather(seed) {
    const r = rngA(7700 + 131 * seed), co = [0, 1].map(() => MONO.map(() => 2 * r() - 1));
    const ev = (c, p) => MONO.reduce((s, [a, b, d], i) => s + c[i] * p[0] ** a * p[1] ** b * p[2] ** d, 0);
    const f = (p) => [ev(co[0], p), ev(co[1], p)];
    const g = (p) => { const u = f(p), w = f([-p[0], -p[1], -p[2]]); return [u[0] - w[0], u[1] - w[1]]; };
    return { f, g };
  }
  const sph = (lon, lat) => [Math.cos(lat) * Math.cos(lon), Math.cos(lat) * Math.sin(lon), Math.sin(lat)];
  const NLO = 144, NLA = 72;
  // zero curves of g1 and g2 by marching squares on the longitude-latitude grid, and their crossings refined by Newton
  function borsuk(W) {
    const lon = (i) => -Math.PI + 2 * Math.PI * i / NLO, lat = (j) => -Math.PI / 2 + Math.PI * (j + 0.5) / NLA;
    const G = L.seq(NLA, (j) => L.seq(NLO + 1, (i) => W.g(sph(lon(i), lat(j)))));
    const curves = [[], []];
    for (let k = 0; k < 2; k++) for (let j = 0; j + 1 < NLA; j++) for (let i = 0; i < NLO; i++) {
      const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], vs = c.map(([a, b]) => G[b][a][k]), cut = [];
      for (let e = 0; e < 4; e++) { const p = vs[e], q = vs[(e + 1) % 4]; if ((p < 0) !== (q < 0)) { const t = p / (p - q), A = c[e], B = c[(e + 1) % 4]; cut.push([lon(A[0] + (B[0] - A[0]) * t), lat(A[1] + (B[1] - A[1]) * t)]); } }
      if (cut.length === 2) curves[k].push(cut); else if (cut.length === 4) curves[k].push([cut[0], cut[1]], [cut[2], cut[3]]);
    }
    const sols = [];
    for (let j = 0; j + 1 < NLA; j++) for (let i = 0; i < NLO; i++) {
      const vs = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => G[b][a]);
      if (![0, 1].every((k) => vs.some((x) => x[k] < 0) && vs.some((x) => x[k] > 0))) continue;
      let x = [lon(i + 0.5), lat(j + 0.5)], ok = false;
      for (let it = 0; it < 30; it++) {
        const F0 = W.g(sph(...x)), h = 1e-6, Fa = W.g(sph(x[0] + h, x[1])), Fb = W.g(sph(x[0], x[1] + h));
        const J = [[(Fa[0] - F0[0]) / h, (Fb[0] - F0[0]) / h], [(Fa[1] - F0[1]) / h, (Fb[1] - F0[1]) / h]], det = J[0][0] * J[1][1] - J[0][1] * J[1][0];
        if (Math.abs(det) < 1e-14) break;
        const dx = [(J[1][1] * F0[0] - J[0][1] * F0[1]) / det, (-J[1][0] * F0[0] + J[0][0] * F0[1]) / det];
        x = [x[0] - dx[0], Math.max(-1.55, Math.min(1.55, x[1] - dx[1]))];
        if (Math.hypot(...dx) < 1e-13) { ok = true; break; }
      }
      const p = sph(...x);
      if (ok && Math.hypot(...W.g(p)) < 1e-9 && !sols.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 1e-4)) sols.push(p);
    }
    return { curves, sols };
  }
  const BU = new Map(), buOf = (seed) => { if (!BU.has(seed)) { const W = weather(seed); BU.set(seed, { W, ...borsuk(W) }); } return BU.get(seed); };
  D['at-borsuk'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, seed = Math.round(v.seed), B = buOf(seed), W = B.W, R = Math.PI / 180, x = sph(v.lon * R, v.lat * R), xm = x.map((c) => -c);
      const fx = W.f(x), fm = W.f(xm), gx = W.g(x), pairs = B.sols.length / 2;
      const fmax = Math.max(1e-9, ...L.seq(400, (i) => Math.abs(W.f(sph(((i * 37) % 144) / 144 * 2 * Math.PI, (((i * 13) % 71) / 71 - 0.5) * Math.PI))[0])));
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1, ''); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2, ''); st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      L.setText(st.cap2, T('The same curves on a longitude–latitude map; drag the probe here too', '同じ曲線を経度・緯度の地図に描いたもの。ここでも探針をドラッグできます'));
      st.g2.replaceChildren();
      const g = L.fig(st.g2, { x: [-180, 180], y: [-90, 90], equal: true, maxH: 300, xlabel: T('longitude (°)', '経度（°）'), ylabel: T('latitude (°)', '緯度（°）'), ticksX: [-180, -90, 0, 90, 180].map((t) => [t, String(t)]), ticksY: [-90, 0, 90].map((t) => [t, String(t)]) });
      g.raster((a, b) => Math.max(-1, Math.min(1, W.f(sph(a * R, b * R))[0] / fmax)), { cmap: 'div', res: 4 });
      B.curves.forEach((segs, k) => segs.forEach(([p, q]) => { if (Math.abs(p[0] - q[0]) < 1) g.seg([p[0] / R, p[1] / R], [q[0] / R, q[1] / R], { c: k ? 'c2' : 'c1', w: 2.2 }); }));
      B.sols.forEach((p) => g.dot(Math.atan2(p[1], p[0]) / R, Math.asin(Math.max(-1, Math.min(1, p[2]))) / R, { c: 'hl', r: 6 }));
      g.dot(((v.lon + 360) % 360) - 180, -v.lat, { c: 'ink', r: 5, hollow: true });
      g.handle(v.lon, v.lat, { c: 'ink', label: T('Probe point', '探針の点'), bounds: [-180, 180, -90, 90], onDrag: (a, b) => { ctx.set('lon', a, true); ctx.set('lat', b); } });
      st.leg.replaceChildren();
      L.legend(st.leg, [{ kind: 'fill', c: 'pos', label: T(tx`temperature \(f_1\), warm and cool`, tx`気温 \(f_1\)（暖色と寒色）`) }, { c: 'c1', label: T(tx`\(f_1(x)=f_1(-x)\)`, tx`\(f_1(x)=f_1(-x)\)`) }, { c: 'c2', label: T(tx`\(f_2(x)=f_2(-x)\)`, tx`\(f_2(x)=f_2(-x)\)`) }, { kind: 'dot', c: 'hl', label: T('Borsuk–Ulam points, in antipodal pairs', 'ボルスク・ウラム点（対蹠点の組）') }, { kind: 'dot', c: 'ink', label: T('probe and its antipode (hollow)', '探針とその対蹠点（中抜き）') }]);
      const p0 = B.sols[0];
      ctx.readout([
        { k: tx`\(f(x)\)`, v: `(${nm(fx[0], 3)}, ${nm(fx[1], 3)})` }, { k: tx`\(f(-x)\)`, v: `(${nm(fm[0], 3)}, ${nm(fm[1], 3)})` },
        { k: tx`\(|g(x)|=|f(x)-f(-x)|\)`, v: nm(Math.hypot(...gx), 3), tone: Math.hypot(...gx) < 0.05 ? 'good' : undefined },
        { k: T('antipodal pairs found', '見つかった対蹠点の組'), v: String(pairs), tone: 'key' },
      ].concat(p0 ? [{ k: T('one pair: longitude, latitude', '1組の経度、緯度'), v: `${nm(Math.atan2(p0[1], p0[0]) / R, 1)}°, ${nm(Math.asin(p0[2]) / R, 1)}°` }] : []),
      T('Every crossing of the two curves is a point where both functions agree with their antipodal values; the crossings come in pairs x and −x.', '2本の曲線の交点はどれも、両方の関数が対蹠点での値と一致する点です。交点は x と −x の組で現れます。'));
      L.setText(st.cap1, T('The weather sphere: color is temperature; drag the probe point', '天気の球面：色は気温です。探針の点をドラッグしてください'));
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.9, maxH: 460, camera: [3.0, -2.6, 1.6], target: [0, 0, 0], fov: 34,
        init(S) {
          st.flat = false; st.seed3 = -1;
          st.sphere = S.surface((a, b) => sph(a, b), { u: [-Math.PI, Math.PI], v: [-Math.PI / 2, Math.PI / 2], nu: 120, nv: 60, colour: () => S.colour('muted'), rough: 0.55 });
          st.lines = [S.lines([], { c: 'c1', opacity: 1 }), S.lines([], { c: 'c2', opacity: 1 })];
          st.bu = S.points([[0, 0, 0]], { r: 0.06, max: 24, c: 'hl' });
          st.axis = S.lines([], { c: 'ink', opacity: 0.6 });
          st.anti = S.sphere([0, 0, 0], 0.045, { c: 'muted' });
          st.h = S.handle(x, { c: 'ink', r: 0.07, sphere: [[0, 0, 0], 1.02], label: T('Probe point', '探針の点'), onDrag: (q) => { const p = [q.x, q.y, q.z], l = Math.hypot(...p) || 1; ctx.set('lon', Math.atan2(p[1], p[0]) / R, true); ctx.set('lat', Math.asin(p[2] / l) / R); return p.map((c) => c / l * 1.02); } });
        },
        update(S) {
          if (st.seed3 !== seed) {
            st.seed3 = seed;
            st.sphere.update((a, b) => sph(a, b), (a, b, p) => S.cmap.div(Math.max(-1, Math.min(1, W.f(p)[0] / fmax))));
            B.curves.forEach((segs, k) => st.lines[k].update(segs.map(([p, q]) => [sph(...p).map((c) => c * 1.004), sph(...q).map((c) => c * 1.004)])));
            st.bu.update(B.sols.length ? B.sols.map((p) => p.map((c) => c * 1.01)) : [[0, 0, -99]]);
            st.axis.update(B.sols.map((p) => [p.map((c) => c * 1.25), p.map((c) => -c * 1.25)]));
          }
          st.h.at(x.map((c) => c * 1.02)); st.anti.at(xm.map((c) => c * 1.02));
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          L.setText(st.cap1, T('The front half of the weather sphere, seen from outside', '外から見た天気の球面の手前半分'));
          const f2 = L.fig(st.v3, { x: [-1.15, 1.15], y: [-1.15, 1.15], equal: true, maxH: 360, axes: false });
          const d = [0.62, -0.62, 0.48], dl = Math.hypot(...d), dn = d.map((c) => c / dl), e1 = [0.7071, 0.7071, 0], e2 = [dn[1] * e1[2] - dn[2] * e1[1], dn[2] * e1[0] - dn[0] * e1[2], dn[0] * e1[1] - dn[1] * e1[0]];
          const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], pr = (p) => [dot(p, e1), dot(p, e2)];
          f2.circle(0, 0, 1, { c: 'ink', w: 1.4 });
          B.curves.forEach((segs, k) => segs.forEach(([p, q]) => { const P = sph(...p), Q = sph(...q); if (dot(P, dn) > 0 && dot(Q, dn) > 0) f2.seg(pr(P), pr(Q), { c: k ? 'c2' : 'c1', w: 2 }); }));
          B.sols.forEach((p) => { if (dot(p, dn) > 0) { const q = pr(p); f2.dot(q[0], q[1], { c: 'hl', r: 6 }); } });
          if (dot(x, dn) > 0) { const q = pr(x); f2.dot(q[0], q[1], { c: 'ink', r: 5 }); }
        },
      });
    },
  };

  /* ---------- 6. Brouwer and Sperner ---------- */
  const TA = [0, 0], TB = [1, 0], TC = [0.5, Math.sqrt(3) / 2];
  const toXY = (l) => [l[0] * TA[0] + l[1] * TB[0] + l[2] * TC[0], l[0] * TA[1] + l[1] * TB[1] + l[2] * TC[1]];
  const toBar = (p) => { const l3 = p[1] / TC[1], l2 = p[0] - 0.5 * l3; return [1 - l2 - l3, l2, l3]; };
  const intoTri = (p) => { const l = toBar(p).map((x) => Math.max(0, x)), s = l[0] + l[1] + l[2]; return toXY(l.map((x) => x / s)); };
  const brouwerMap = (s, g, q) => (l) => { const mu = [(1 - s) * l[2] + s * q[0], (1 - s) * l[0] + s * q[1], (1 - s) * l[1] + s * q[2]].map((x) => Math.max(0, x) ** g), t = mu[0] + mu[1] + mu[2]; return mu.map((x) => x / t); };
  const spLabel = (f, l) => { const y = f(l); for (let i = 0; i < 3; i++) if (y[i] < l[i] - 1e-12) return i; return l.indexOf(Math.max(...l)); };
  function sperner(f, n) {
    const lab = new Map(), key = (i, j) => i * 1000 + j, bar = (i, j) => [(n - i - j) / n, i / n, j / n];
    for (let i = 0; i <= n; i++) for (let j = 0; i + j <= n; j++) lab.set(key(i, j), spLabel(f, bar(i, j)));
    const tris = [];
    for (let i = 0; i < n; i++) for (let j = 0; i + j < n; j++) {
      tris.push([[i, j], [i + 1, j], [i, j + 1]]);
      if (i + j + 2 <= n) tris.push([[i + 1, j], [i + 1, j + 1], [i, j + 1]]);
    }
    const full = tris.filter((t) => new Set(t.map(([i, j]) => lab.get(key(i, j)))).size === 3);
    return { lab, tris, full, bar, key };
  }
  // fixed points by Newton in two barycentric coordinates, started at the centroids of fully labeled triangles
  function fixedPoints(f) {
    const { full, bar } = sperner(f, 48), out = [];
    full.forEach((t) => {
      let l = [0, 1, 2].map((k) => t.reduce((s, [i, j]) => s + bar(i, j)[k], 0) / 3), ok = false;
      for (let it = 0; it < 40; it++) {
        const F = (m) => { const z = [1 - m[0] - m[1], m[0], m[1]], y = f(z); return [y[1] - z[1], y[2] - z[2]]; };
        const m = [l[1], l[2]], F0 = F(m), h = 1e-7, Fa = F([m[0] + h, m[1]]), Fb = F([m[0], m[1] + h]);
        const J = [[(Fa[0] - F0[0]) / h, (Fb[0] - F0[0]) / h], [(Fa[1] - F0[1]) / h, (Fb[1] - F0[1]) / h]], det = J[0][0] * J[1][1] - J[0][1] * J[1][0];
        if (Math.abs(det) < 1e-14) break;
        const nm2 = [m[0] - (J[1][1] * F0[0] - J[0][1] * F0[1]) / det, m[1] - (-J[1][0] * F0[0] + J[0][0] * F0[1]) / det];
        l = [1 - nm2[0] - nm2[1], nm2[0], nm2[1]];
        if (Math.hypot(nm2[0] - m[0], nm2[1] - m[1]) < 1e-13) { ok = true; break; }
      }
      if (ok && l.every((x) => x > -1e-9) && Math.hypot(...f(l).map((y, k) => y - l[k])) < 1e-9 && !out.some((q) => Math.hypot(q[0] - l[0], q[1] - l[1], q[2] - l[2]) < 1e-6)) out.push(l);
    });
    return out;
  }
  D['at-sperner'] = {
    render(ctx, v) {
      const n = Math.round(v.n), qxy = intoTri([v.qx, v.qy]), q = toBar(qxy).map((x) => Math.max(0, x)), f = brouwerMap(v.s, v.gamma, q);
      const SP = sperner(f, n), fps = fixedPoints(f), LC = ['c1', 'c2', 'c3'];
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Sperner labeling of the triangle subdivided \(n=${n}\) times; drag the point \(q\)`, tx`\(n=${n}\) 等分した三角形のシュペルナーのラベル付け。点 \(q\) をドラッグしてください`));
      const fg = L.fig(c1, { axes: false, x: [-0.08, 1.08], y: [-0.08, 0.95], equal: true, maxH: 400 });
      const P = (i, j) => toXY(SP.bar(i, j));
      SP.full.forEach((t) => fg.poly(t.map(([i, j]) => P(i, j)), { c: 'hl', fo: 0.7, w: 0, layer: 'under' }));
      for (let k = 0; k <= n; k++) { fg.line([P(k, 0), P(k, n - k)], { c: 'muted', w: 0.7, op: 0.7 }); fg.line([P(0, k), P(n - k, k)], { c: 'muted', w: 0.7, op: 0.7 }); fg.line([P(k, 0), P(0, k)], { c: 'muted', w: 0.7, op: 0.7 }); }
      fg.poly([TA, TB, TC], { c: 'ink', fo: 0, w: 1.6 });
      const rr = n <= 12 ? 4.2 : n <= 20 ? 3.2 : 2.4;
      for (let i = 0; i <= n; i++) for (let j = 0; i + j <= n; j++) { const p = P(i, j); fg.dot(p[0], p[1], { c: LC[SP.lab.get(SP.key(i, j))], r: rr }); }
      const AR = 7; for (let i = 0; i <= AR; i++) for (let j = 0; i + j <= AR; j++) { const l = [(AR - i - j) / AR, i / AR, j / AR], a = toXY(l), b = toXY(f(l)); if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 0.02) fg.arrow(a, [a[0] + 0.5 * (b[0] - a[0]), a[1] + 0.5 * (b[1] - a[1])], { c: 'ink', w: 1.2, op: 0.55 }); }
      fps.forEach((l) => { const p = toXY(l); fg.circle(p[0], p[1], 0.03, { c: 'ink', w: 2 }); });
      [[TA, '1', -10, 14], [TB, '2', 10, 14], [TC, '3', 0, -10]].forEach(([p, s, dx, dy], i) => fg.text(p[0], p[1], tx`\(${s}\)`, { dx, dy, c: LC[i], layer: 'main' }));
      fg.handle(qxy[0], qxy[1], { c: 'c4', label: T('Point q', '点 q'), onDrag: (x, y) => { const p = intoTri([x, y]); ctx.set('qx', p[0], true); ctx.set('qy', p[1]); } });
      fg.text(qxy[0], qxy[1], tx`\(q\)`, { dx: 10, dy: -8, c: 'c4', layer: 'main' });
      // right: the count of fully labeled triangles for every subdivision, always odd
      L.h('p', 'lab-cap', c2, T(tx`Number of fully labeled triangles for each subdivision \(n\): always odd`, tx`各細分 \(n\) での全ラベル三角形の数：いつも奇数です`));
      const counts = L.seq(29, (k) => [k + 2, sperner(f, k + 2).full.length]), cmax = Math.max(3, ...counts.map((c) => c[1]));
      const g = L.fig(c2, { x: [1, 31], y: [0, cmax + 1], aspect: 0.8, maxH: 360, xlabel: tx`\(n\)` });
      counts.forEach(([k, c]) => g.rect(k - 0.35, 0, 0.7, c, { c: k === n ? 'hl' : 'c3', fo: k === n ? 0.9 : 0.5, w: 0.6 }));
      g.hline(1, { c: 'muted', w: 1, dash: '3 3' });
      L.legend(ctx.host, [{ kind: 'dot', c: 'c1', label: T('label 1', 'ラベル1') }, { kind: 'dot', c: 'c2', label: T('label 2', 'ラベル2') }, { kind: 'dot', c: 'c3', label: T('label 3', 'ラベル3') }, { kind: 'fill', c: 'hl', label: T('fully labeled triangles', '全ラベル三角形') }, { c: 'ink', label: T(tx`displacement \(f(x)-x\), half length; fixed point circled`, tx`変位 \(f(x)-x\)（半分の長さ）、不動点は円で囲んでいます`) }]);
      const fp = fps[0], cen = SP.full.map((t) => toXY([0, 1, 2].map((k) => t.reduce((s, [i, j]) => s + SP.bar(i, j)[k], 0) / 3)));
      const dmin = fp ? Math.min(...cen.map((c) => { const p = toXY(fp); return Math.hypot(c[0] - p[0], c[1] - p[1]); })) : NaN;
      ctx.readout([
        { k: T('fully labeled triangles', '全ラベル三角形'), v: String(SP.full.length), tone: SP.full.length % 2 ? 'good' : 'warn' },
        { k: T('fixed points found', '見つかった不動点'), v: String(fps.length) },
      ].concat(fp ? [{ k: T(tx`fixed point \(x^*\) (barycentric)`, tx`不動点 \(x^*\)（重心座標）`), v: `(${fp.map((x) => nm(x, 3)).join(', ')})`, tone: 'key' }, { k: T('nearest fully labeled triangle to it', '最も近い全ラベル三角形までの距離'), v: nm(dmin, 4) }] : []),
      T('Refine the mesh: the fully labeled triangles shrink onto the fixed points, and their number stays odd.', 'メッシュを細かくしてください。全ラベル三角形は不動点へ縮み、その数は奇数のままです。'));
    },
  };

  window.LabModels = window.LabModels || {};
  window.LabModels['algebraic-topology'] = { persistence, complexOf, homologyOf, isBoundary, smith, rankQ, rank2m, SURF3, weather, borsuk, sph, brouwerMap, sperner, fixedPoints, spLabel, toBar, toXY };
})();
