'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * A graph is { n, edges: [[i, j], ...], pos: [[x, y], ...] } (pos is only a drawing).
   * Laplacian L = D - A, quadratic form u^T L u = sum over edges (u_i - u_j)^2, so its eigenvalues are 0 = l_0 <= l_1 <= ...
   * Normalised Laplacian N = I - D^{-1/2} A D^{-1/2}; with x = D^{-1/2} v its Rayleigh quotient is
   * sum_edges (x_i - x_j)^2 / sum_i d_i x_i^2, and Cheeger's inequality reads nu_2 / 2 <= phi(G) <= sqrt(2 nu_2).
   */
  function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  const path = (n) => ({ n, edges: L_seq(n - 1, (i) => [i, i + 1]), pos: L_seq(n, (i) => [(i - (n - 1) / 2) * (4.8 / (n - 1)), 0]) });
  const ring = (n) => ({ n, edges: L_seq(n, (i) => [i, (i + 1) % n]), pos: L_seq(n, (i) => [1.9 * Math.cos((TAU * i) / n), 1.9 * Math.sin((TAU * i) / n)]) });
  function grid(a, b, h = 0.95, ox = 0, oy = 0, off = 0) {
    const edges = [], pos = [];
    for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) {
      pos.push([ox + (i - (a - 1) / 2) * h, oy + (j - (b - 1) / 2) * h]);
      if (i + 1 < a) edges.push([off + j * a + i, off + j * a + i + 1]);
      if (j + 1 < b) edges.push([off + j * a + i, off + (j + 1) * a + i]);
    }
    return { n: a * b, edges, pos };
  }
  function twoClusters() {   // two 3 x 3 grids joined by one bridge
    const A = grid(3, 3, 0.8, -1.55, 0, 0), B = grid(3, 3, 0.8, 1.55, 0, 9);
    return { n: 18, edges: [...A.edges, ...B.edges, [5, 12]], pos: [...A.pos, ...B.pos] };
  }
  const complete = (n) => { const e = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) e.push([i, j]); return { n, edges: e, pos: ring(n).pos }; };
  function hypercube(d) {
    const n = 1 << d, e = [];
    for (let i = 0; i < n; i++) for (let b = 0; b < d; b++) if (!(i & (1 << b))) e.push([i, i | (1 << b)]);
    return { n, edges: e, pos: L_seq(n, (i) => [Math.cos((TAU * i) / n), Math.sin((TAU * i) / n)]) };
  }
  // a polyhedron's graph from its vertex coordinates: edges are the pairs at the shortest distance
  function fromPoints(P) {
    let dmin = Infinity; const n = P.length, d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) dmin = Math.min(dmin, d2(P[i], P[j]));
    const e = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (d2(P[i], P[j]) < dmin * 1.02) e.push([i, j]);
    return { n, edges: e, pos: P.map((p) => [p[0], p[1]]), xyz: P };
  }
  const PHI = (1 + Math.sqrt(5)) / 2;
  function cyc(base) {   // all sign choices and the three cyclic permutations of a triple
    const out = [];
    for (let s = 0; s < 8; s++) {
      if (base.some((x, k) => x === 0 && (s & (1 << k)))) continue;
      const q = base.map((x, k) => (s & (1 << k) ? -x : x));
      for (let c = 0; c < 3; c++) out.push([q[c % 3], q[(c + 1) % 3], q[(c + 2) % 3]]);
    }
    const seen = new Set(); return out.filter((p) => { const k = p.map((x) => (x + 0).toFixed(6)).join(','); if (seen.has(k)) return false; seen.add(k); return true; });
  }
  const buckyball = () => fromPoints([...cyc([0, 1, 3 * PHI]), ...cyc([1, 2 + PHI, 2 * PHI]), ...cyc([PHI, 2, 2 * PHI + 1])]);
  const dodecahedron = () => fromPoints([...cyc([1, 1, 1]), ...cyc([0, 1 / PHI, PHI])]);

  function L_seq(n, f) { const a = new Array(n); for (let i = 0; i < n; i++) a[i] = f(i); return a; }
  const degrees = (G) => { const d = new Array(G.n).fill(0); for (const [i, j] of G.edges) { d[i]++; d[j]++; } return d; };
  function laplacian(G) {
    const A = L_seq(G.n, () => new Float64Array(G.n));
    for (const [i, j] of G.edges) { A[i][j] -= 1; A[j][i] -= 1; A[i][i] += 1; A[j][j] += 1; }
    return A;
  }
  function normLaplacian(G) {
    const d = degrees(G), A = L_seq(G.n, (i) => { const r = new Float64Array(G.n); r[i] = d[i] > 0 ? 1 : 0; return r; });
    for (const [i, j] of G.edges) { const w = 1 / Math.sqrt(d[i] * d[j]); A[i][j] -= w; A[j][i] -= w; }
    return A;
  }
  // cyclic Jacobi for a real symmetric matrix: returns eigenvalues ascending and eigenvectors as vec[k][i]
  function eigSym(A0) {
    const n = A0.length, A = A0.map((r) => Float64Array.from(r)), V = L_seq(n, (i) => { const r = new Float64Array(n); r[i] = 1; return r; });
    for (let sweep = 0; sweep < 60; sweep++) {
      let off = 0; for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += A[p][q] * A[p][q];
      if (off < 1e-22) break;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
        const apq = A[p][q]; if (Math.abs(apq) < 1e-300) continue;
        const th = (A[q][q] - A[p][p]) / (2 * apq), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
        for (let k = 0; k < n; k++) { const akp = A[k][p], akq = A[k][q]; A[k][p] = c * akp - s * akq; A[k][q] = s * akp + c * akq; }
        for (let k = 0; k < n; k++) { const apk = A[p][k], aqk = A[q][k]; A[p][k] = c * apk - s * aqk; A[q][k] = s * apk + c * aqk; }
        for (let k = 0; k < n; k++) { const vkp = V[k][p], vkq = V[k][q]; V[k][p] = c * vkp - s * vkq; V[k][q] = s * vkp + c * vkq; }
      }
    }
    const order = L_seq(n, (i) => i).sort((a, b) => A[a][a] - A[b][b]);
    const val = order.map((k) => A[k][k]);
    const vec = order.map((k) => { const u = L_seq(n, (i) => V[i][k]); const lead = u.find((x) => Math.abs(x) > 1e-9) || 1; return lead < 0 ? u.map((x) => -x) : u; });
    return { val, vec };
  }
  const rayleigh = (G, u) => { let num = 0, den = 0; for (const [i, j] of G.edges) num += (u[i] - u[j]) ** 2; for (const x of u) den += x * x; return num / den; };
  const signChanges = (G, u, eps = 1e-9) => G.edges.filter(([i, j]) => u[i] * u[j] < -eps * eps).length;
  // the number of connected pieces left when only nodes of one sign are kept (Courant's nodal domains)
  function nodalDomains(G, u, eps = 1e-9) {
    const lab = new Array(G.n).fill(-1), adj = L_seq(G.n, () => []); for (const [i, j] of G.edges) { adj[i].push(j); adj[j].push(i); }
    let c = 0;
    for (let s = 0; s < G.n; s++) {
      if (lab[s] >= 0 || Math.abs(u[s]) <= eps) continue;
      const st = [s]; lab[s] = c;
      while (st.length) { const a = st.pop(); for (const b of adj[a]) if (lab[b] < 0 && u[a] * u[b] > 0) { lab[b] = c; st.push(b); } }
      c++;
    }
    return c;
  }
  // conductance of a vertex set S (a boolean array): cut(S) / min(vol S, vol complement)
  function conductance(G, inS) {
    const d = degrees(G); let cut = 0, vS = 0, vT = 0;
    for (const [i, j] of G.edges) if (inS[i] !== inS[j]) cut++;
    for (let i = 0; i < G.n; i++) if (inS[i]) vS += d[i]; else vT += d[i];
    return { cut, volS: vS, volT: vT, phi: Math.min(vS, vT) > 0 ? cut / Math.min(vS, vT) : Infinity };
  }
  // Fiedler analysis with the normalised Laplacian: x = D^{-1/2} v_2, nodes sorted by x, all n - 1 sweep cuts
  function fiedler(G) {
    const d = degrees(G), E = eigSym(normLaplacian(G)), x = E.vec[1].map((q, i) => (d[i] > 0 ? q / Math.sqrt(d[i]) : 0));
    const order = L_seq(G.n, (i) => i).sort((a, b) => x[a] - x[b]);
    const sweep = []; const inS = new Array(G.n).fill(false);
    for (let k = 1; k < G.n; k++) { inS[order[k - 1]] = true; sweep.push({ k, ...conductance(G, inS) }); }
    let best = sweep[0]; for (const s of sweep) if (s.phi < best.phi) best = s;
    return { nu2: Math.max(0, E.val[1]), x, order, sweep, best };
  }
  // two planted communities of m nodes each: a ring inside each (so each is connected), plus random edges with
  // probability pin inside and pout across. The same seed gives nested edge sets as the probabilities grow.
  function planted(m, pin, pout, seed) {
    const n = 2 * m, r = rng(seed * 7919 + 13), e = [], pos = [];
    for (let c = 0; c < 2; c++) for (let i = 0; i < m; i++) { const a = (TAU * i) / m + (c ? PI : 0); pos.push([(c ? 1.55 : -1.55) + 1.15 * Math.cos(a), 1.15 * Math.sin(a)]); }
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const u = r(), same = (i < m) === (j < m), ringEdge = same && ((j - i === 1) || (j - i === m - 1));
      if (ringEdge || u < (same ? pin : pout)) e.push([i, j]);
    }
    return { n, edges: e, pos, m };
  }
  // exhaustive Cheeger constant for small graphs (n <= 20)
  function cheegerExact(G) {
    let best = Infinity; const inS = new Array(G.n);
    for (let mask = 1; mask < (1 << (G.n - 1)); mask++) { for (let i = 0; i < G.n; i++) inS[i] = !!(mask & (1 << i)); best = Math.min(best, conductance(G, inS).phi); }
    return best;
  }
  // columns made orthonormal and orthogonal to the constant vector (centre, then Gram-Schmidt)
  function orthoFrame(cols) {
    const n = cols[0].length, out = [];
    for (const c0 of cols) {
      const mean = c0.reduce((a, b) => a + b, 0) / n; let c = c0.map((x) => x - mean);
      for (const q of out) { const dp = c.reduce((a, x, i) => a + x * q[i], 0); c = c.map((x, i) => x - dp * q[i]); }
      const nr = Math.sqrt(c.reduce((a, x) => a + x * x, 0)) || 1; out.push(c.map((x) => x / nr));
    }
    return out;
  }
  const hallEnergy = (G, cols) => cols.reduce((s, c) => s + G.edges.reduce((a, [i, j]) => a + (c[i] - c[j]) ** 2, 0), 0);

  const M = { rng, path, ring, grid, twoClusters, complete, hypercube, buckyball, dodecahedron, degrees, laplacian, normLaplacian, eigSym, rayleigh, signChanges, nodalDomains, conductance, fiedler, planted, cheegerExact, orthoFrame, hallEnergy };
  (window.LabModels = window.LabModels || {})['spectral-graph-theory'] = M;

  const cache = {};
  const memo = (key, f) => (cache[key] ||= f());

  /* ================= 1. normal modes of a network of beads and springs (3D) ================= */
  const VG = [
    { en: 'Path', ja: '道', make: () => path(12) },
    { en: 'Ring', ja: '輪', make: () => ring(12) },
    { en: 'Grid', ja: '格子', make: () => grid(5, 5) },
    { en: 'Two clusters', ja: '2 つの塊', make: () => twoClusters() },
  ];
  D['graph-vibration-modes'] = {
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
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const gi = clamp(Math.round(v.graph), 0, 3), G = memo('vg' + gi, () => VG[gi].make()), E = memo('ve' + gi, () => eigSym(laplacian(G)));
      const k = clamp(Math.round(v.k), 1, G.n - 1), u = E.vec[k], lam = Math.max(0, E.val[k]), umax = Math.max(...u.map(Math.abs));
      st.cur = { G, u, lam, umax, amp: v.amp };
      L.setText(st.cap1, T(tx`Equal beads joined by identical springs, each bead free to move up and down. Every motion is a sum of normal modes, and mode \(k\) is an eigenvector \(u_k\) of the graph Laplacian: all beads swing in step at angular frequency \(\omega_k=\sqrt{\lambda_k}\) (in units of \(\sqrt{\kappa/m}\)). Warm beads are up when cool beads are down.`, tx`同じ質量のビーズを同じばねでつなぎ、各ビーズは上下にだけ動きます。どんな運動も基準振動の和で、モード \(k\) はグラフ・ラプラシアンの固有ベクトル \(u_k\) です。すべてのビーズが角振動数 \(\omega_k=\sqrt{\lambda_k}\)（単位は \(\sqrt{\kappa/m}\)）でそろって揺れます。暖色のビーズが上のとき、寒色のビーズは下にあります。`));
      L.setText(st.cap2, T(tx`The spectrum \(0=\lambda_0\le\lambda_1\le\dots\) of \(L=D-A\). Drag the gold point to choose a mode. Low modes vary slowly across the graph; high modes flip sign between neighbours.`, tx`\(L=D-A\) のスペクトル \(0=\lambda_0\le\lambda_1\le\dots\) です。金色の点をドラッグしてモードを選んでください。低いモードはグラフの上でゆっくり変化し、高いモードは隣どうしで符号が入れ替わります。`));
      L.setText(st.cap3, T(tx`The eigenvector as a function on the nodes, \(u_k(i)\), in the order the nodes are numbered.`, tx`固有ベクトルを頂点の上の関数 \(u_k(i)\) として、頂点の番号順に描いています。`));
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const top = Math.max(4.2, E.val[G.n - 1] * 1.08);
      const f = L.fig(st.g2, { x: [-0.6, G.n - 0.4], y: [0, top], aspect: 0.5, maxH: 230, xlabel: T(tx`mode index \(k\)`, tx`モードの番号 \(k\)`), ylabel: tx`\(\lambda_k\)` });
      E.val.forEach((l, j) => { f.seg([j, 0], [j, Math.max(0, l)], { c: j === k ? 'hl' : 'c1', w: j === k ? 3 : 2 }); if (j !== k) f.dot(j, Math.max(0, l), { c: 'c1', r: 3.2 }); });
      f.handle(k, lam, { c: 'hl', axis: 'x', bounds: [1, G.n - 1, 0, top], label: T('mode', 'モード'), onDrag: (x) => ctx.set('k', clamp(Math.round(x), 1, G.n - 1)) });
      const g = L.fig(st.g3, { x: [-0.6, G.n - 0.4], y: [-umax * 1.15, umax * 1.5], aspect: 0.42, maxH: 200, xlabel: T(tx`node \(i\)`, tx`頂点 \(i\)`), ylabel: tx`\(u_k(i)\)` });
      g.hline(0, { c: 'muted' });
      u.forEach((x, i) => { g.seg([i, 0], [i, x], { c: x >= 0 ? 'pos' : 'neg', w: 3 }); g.dot(i, x, { c: x >= 0 ? 'pos' : 'neg', r: 3.4 }); });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'pos', kind: 'dot', label: T(tx`\(u_k(i)>0\)`, tx`\(u_k(i)>0\)`) }, { c: 'neg', kind: 'dot', label: T(tx`\(u_k(i)<0\)`, tx`\(u_k(i)<0\)`) }, { c: 'hl', kind: 'dot', label: T('the chosen mode', '選んだモード') }]);
      const mult = E.val.filter((l) => Math.abs(l - lam) < 1e-7).length;
      ctx.readout([
        { k: tx`\(\lambda_k\)`, v: fmt(lam, 4), tone: 'key' },
        { k: T(tx`frequency \(\omega_k=\sqrt{\lambda_k}\)`, tx`振動数 \(\omega_k=\sqrt{\lambda_k}\)`), v: fmt(Math.sqrt(lam), 4) },
        { k: T(tx`Rayleigh quotient \(\sum_{i\sim j}(u_i-u_j)^2/\sum_i u_i^2\)`, tx`レイリー商 \(\sum_{i\sim j}(u_i-u_j)^2/\sum_i u_i^2\)`), v: fmt(rayleigh(G, u), 4) },
        { k: T('springs whose ends move oppositely', '両端が逆向きに動くばね'), v: `${signChanges(G, u, 1e-7)} / ${G.edges.length}` },
        { k: T('nodal domains', '節領域の数'), v: String(nodalDomains(G, u, 1e-7)) },
      ], mult > 1
        ? T(tx`This eigenvalue is repeated ${mult} times, so the mode shape shown is one choice of basis in a ${mult}-dimensional space of modes with the same frequency.`, tx`この固有値は ${mult} 重に縮退しているので、表示しているモードの形は、同じ振動数をもつ ${mult} 次元のモード空間の基底の一つの選び方です。`)
        : T('The eigenvalue is the energy stored in the springs per unit of squared amplitude: stretching many springs hard costs a high frequency.', '固有値は、振幅の 2 乗あたりにばねへ蓄えられるエネルギーです。多くのばねを強く伸ばすモードほど、振動数が高くなります。'));
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.9 : 0.8, maxH: 520, camera: [3.4, -6.2, 4.0], target: [0, 0, 0.15], fov: 34,
        label: T('3D network of beads and springs vibrating in one normal mode. Drag to rotate.', '一つの基準振動で揺れる、ビーズとばねの 3D ネットワーク。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; st.S = S; st.phase = 0;
          S.floor({ size: 3, n: 12, z: -1.25 });
          st.rest = S.lines([], { c: 'muted', opacity: 0.35, w: 1 });
          st.stems = S.lines([], { c: 'muted', opacity: 0.5, w: 1 });
          st.springs = S.lines([], { c: 'ink', opacity: 0.85, w: 2.6 });
          st.beads = S.points(L_seq(25, () => [0, 0, 0]), { colours: L_seq(25, () => S.colour('c1')), r: 0.13, max: 25, metal: 0.25, rough: 0.25 });
          S.animate((dt) => { if (S.reduced()) return false; st.phase = (st.phase + Math.min(dt, 0.05) * (1.1 + 1.1 * Math.sqrt(st.cur.lam))) % TAU; st.place?.(); return true; });
        },
        update(S) {
          const { G: g2, u: uu, umax: um, amp } = st.cur, warm = S.colour('pos'), cool = S.colour('neg'), mid = S.colour('muted');
          const cols = uu.map((x) => mid.clone().lerp(x >= 0 ? warm : cool, clamp(Math.abs(x) / um, 0, 1) * 0.92 + 0.08));
          st.rest.update(g2.edges.map(([i, j]) => [[g2.pos[i][0], g2.pos[i][1], 0], [g2.pos[j][0], g2.pos[j][1], 0]]));
          st.place = () => {
            const c = S.reduced() ? 1 : Math.cos(st.phase), z = uu.map((x) => (amp * x * c) / um);
            const P = g2.pos.map((p, i) => [p[0], p[1], z[i]]);
            st.beads.update(P, cols);
            st.springs.update(g2.edges.map(([i, j]) => [P[i], P[j]]));
            st.stems.update(P.map((p) => [[p[0], p[1], 0], p]));
          };
          st.place(); S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const xs = G.pos.map((p) => p[0]), ys = G.pos.map((p) => p[1]), R = Math.max(2.6, ...xs.map(Math.abs), ...ys.map(Math.abs)) + 0.4;
          const f2 = L.fig(st.v3, { x: [-R, R], y: [-R * 0.7, R * 0.7], equal: true, axes: false, grid: false, maxH: 420 });
          for (const [i, j] of G.edges) f2.seg(G.pos[i], G.pos[j], { c: 'muted', w: 1.6 });
          G.pos.forEach((p, i) => f2.dot(p[0], p[1], { c: u[i] >= 0 ? 'pos' : 'neg', r: 4 + (7 * Math.abs(u[i])) / umax }));
        },
      });
    },
  };

  /* ================= 2. the Fiedler vector and the sweep cut ================= */
  D['fiedler-cut'] = {
    render(ctx, v) {
      const m = 14, G = planted(m, v.pin, v.pout, Math.round(v.seed)), F = fiedler(G), n = G.n;
      const kk = Math.round(v.cut) === 0 ? F.best.k : clamp(Math.round(v.cut), 1, n - 1), sw = F.sweep[kk - 1];
      const inS = new Array(n).fill(false); for (let i = 0; i < kk; i++) inS[F.order[i]] = true;
      // call the side holding node 0 "left" so colours do not flip with the eigenvector's sign
      const flip = !inS[0], side = (i) => (inS[i] !== flip);
      const wrong = L_seq(n, (i) => side(i) !== (i < m)).filter(Boolean).length, mis = Math.min(wrong, n - wrong);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Two planted communities of ${m} nodes (left and right circles). Colour is the side each node gets from the sweep cut of the Fiedler vector; orange edges are the ones the cut severs. A gold ring marks a node placed on the wrong side.`, tx`${m} 頂点ずつの 2 つのコミュニティ（左右の円）を仕込んであります。色は、フィードラー・ベクトルの掃引カットが各頂点に割り当てた側で、オレンジの辺はカットが切る辺です。金色の輪は、間違った側に入った頂点です。`));
      const f = L.fig(c1, { x: [-3.1, 3.1], y: [-1.6, 1.6], equal: true, axes: false, grid: false, maxH: 330 });
      for (const [i, j] of G.edges) if (side(i) === side(j)) f.seg(G.pos[i], G.pos[j], { c: 'muted', w: 1, op: 0.55, layer: 'under' });
      for (const [i, j] of G.edges) if (side(i) !== side(j)) f.seg(G.pos[i], G.pos[j], { c: 'c2', w: 2 });
      G.pos.forEach((p, i) => { const bad = mis === wrong ? side(i) !== (i < m) : side(i) === (i < m); if (bad) f.circle(p[0], p[1], 0.17, { c: 'hl', w: 2.4 }); f.dot(p[0], p[1], { c: side(i) ? 'c1' : 'c3', r: 5.5 }); });
      L.h('p', 'lab-cap', c2, T(tx`Top: the nodes in order of their Fiedler value \(x_i=v_2(i)/\sqrt{d_i}\). Drag the gold line to cut the order anywhere. Bottom: the conductance \(\phi\) of every such cut, between Cheeger’s two bounds.`, tx`上：フィードラー値 \(x_i=v_2(i)/\sqrt{d_i}\) の順に並べた頂点です。金色の線をドラッグすると、この順序を好きな位置で切れます。下：そうしたカットそれぞれのコンダクタンス \(\phi\) と、チーガーの 2 つの限界です。`));
      const xs = F.order.map((i) => F.x[i]), xm = Math.max(1e-9, ...xs.map(Math.abs));
      const g = L.fig(c2, { x: [0, n + 1], y: [-xm * 1.15, xm * 1.15], aspect: 0.36, maxH: 170, xlabel: T('rank in the Fiedler order', 'フィードラー順での順位'), ylabel: tx`\(x_i\)` });
      g.hline(0, { c: 'muted' });
      F.order.forEach((i, r) => g.dot(r + 1, F.x[i], { c: side(i) ? 'c1' : 'c3', r: 3.6 }));
      g.vline(kk + 0.5, { c: 'hl', w: 2 });
      g.handle(kk + 0.5, 0, { c: 'hl', axis: 'x', bounds: [1.5, n - 0.5, -1, 1], label: T('cut position', 'カットの位置'), onDrag: (x) => ctx.set('cut', clamp(Math.round(x - 0.5), 1, n - 1)) });
      const up = Math.sqrt(2 * F.nu2), lo = F.nu2 / 2, ytop = Math.max(0.6, Math.min(1.05, Math.max(up * 1.15, F.best.phi * 2)));
      const h = L.fig(c2, { x: [0, n + 1], y: [0, ytop], aspect: 0.4, maxH: 190, xlabel: T(tx`cut after rank \(k\)`, tx`順位 \(k\) の後ろで切る`), ylabel: tx`\(\phi\)` });
      h.hline(lo, { c: 'c3', dash: '5 4' }); if (up < ytop) h.hline(up, { c: 'c4', dash: '5 4' });
      h.line(F.sweep.map((s) => [s.k + 0.5, Math.min(ytop, s.phi)]), { c: 'c1', w: 2.2 });
      h.dot(F.best.k + 0.5, Math.min(ytop, F.best.phi), { c: 'c2', r: 4.5 });
      h.dot(kk + 0.5, Math.min(ytop, sw.phi), { c: 'hl', r: 5.5 });
      L.legend(ctx.host, [{ c: 'c1', kind: 'dot', label: T('one side of the cut', 'カットの一方の側') }, { c: 'c3', kind: 'dot', label: T('the other side', 'もう一方の側') }, { c: 'c2', label: T('cut edges; best sweep cut', '切られる辺、最良の掃引カット') }, { c: 'c3', dash: true, label: tx`\(\nu_2/2\)` }, { c: 'c4', dash: true, label: tx`\(\sqrt{2\nu_2}\)` }]);
      const okC = F.best.phi >= lo - 1e-9 && F.best.phi <= up + 1e-9;
      ctx.readout([
        { k: T(tx`\(\nu_2\) of the normalised Laplacian`, tx`正規化ラプラシアンの \(\nu_2\)`), v: fmt(F.nu2, 4), tone: 'key' },
        { k: T(tx`this cut: edges cut, \(\operatorname{vol}S\), \(\operatorname{vol}\bar S\)`, tx`このカット：切る辺の数、\(\operatorname{vol}S\)、\(\operatorname{vol}\bar S\)`), v: `${sw.cut}, ${sw.volS}, ${sw.volT}` },
        { k: T(tx`conductance \(\phi(S)\)`, tx`コンダクタンス \(\phi(S)\)`), v: fmt(sw.phi, 4) },
        { k: T(tx`Cheeger: \(\nu_2/2\le\phi_{\rm best}\le\sqrt{2\nu_2}\)`, tx`チーガー：\(\nu_2/2\le\phi_{\rm best}\le\sqrt{2\nu_2}\)`), v: tx`\(${fmt(lo, 3)}\le ${fmt(F.best.phi, 3)}\le ${fmt(up, 3)}\)`, tone: okC ? 'good' : 'warn' },
        { k: T('nodes on the wrong side', '間違った側の頂点'), v: `${mis} / ${n}`, tone: mis === 0 ? 'good' : 'warn' },
      ], F.nu2 < 1e-9
        ? T(tx`No edge joins the two communities, so the graph is disconnected: \(\nu_2=0\) and the Fiedler vector is constant on each piece.`, tx`2 つのコミュニティをつなぐ辺がないので、グラフは非連結です。\(\nu_2=0\) となり、フィードラー・ベクトルは各部分の上で一定です。`)
        : T('Raise the crossing probability and the gap in the sorted values closes: the eigenvector stops seeing two groups at about the point where a careful eye does too.', '横断する辺の確率を上げると、並べた値のすき間が閉じていきます。注意深く見ても 2 つの集団が見分けにくくなるあたりで、固有ベクトルにも見えなくなります。'));
    },
  };

  /* ================= 3. a graph draws itself: Hall's spectral drawing (3D) ================= */
  const DG = [
    { en: 'Buckyball', ja: 'バッキーボール', make: () => buckyball() },
    { en: 'Dodecahedron', ja: '正十二面体', make: () => dodecahedron() },
    { en: '6 × 6 grid', ja: '6 × 6 格子', make: () => grid(6, 6) },
    { en: '4-cube', ja: '4 次元立方体', make: () => hypercube(4) },
  ];
  function drawingData(gi) {
    return memo('dd' + gi, () => {
      const G = DG[gi].make(), E = eigSym(laplacian(G)), r = rng(1000 + gi * 17);
      const rnd = orthoFrame([0, 1, 2].map(() => L_seq(G.n, () => r() - 0.5)));
      const spec = orthoFrame([E.vec[1], E.vec[2], E.vec[3]]);
      return { G, E, rnd, spec, emin: E.val[1] + E.val[2] + E.val[3] };
    });
  }
  const mixFrame = (Dd, s) => orthoFrame([0, 1, 2].map((a) => Dd.rnd[a].map((x, i) => (1 - s) * x + s * Dd.spec[a][i])));
  M.drawingEnergy = (gi, s) => { const Dd = drawingData(gi); return { e: hallEnergy(Dd.G, mixFrame(Dd, s)), emin: Dd.emin }; };
  D['spectral-drawing'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        const bar = L.h('div', 'lab-anim', st.c1); st.btn = L.h('button', 'lab-play', bar, T('Scramble and relax', 'ばらしてから整える')); st.btn.type = 'button';
        st.btn.addEventListener('click', () => st.run?.());
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const gi = clamp(Math.round(v.graph), 0, 3), Dd = drawingData(gi), G = Dd.G, E = Dd.E, s = v.s;
      const cols = mixFrame(Dd, s), en = hallEnergy(G, cols);
      st.cur = { Dd, s, gi };
      L.setText(st.cap1, T(tx`Only the list of edges is known. At \(s=0\) the nodes sit at random; at \(s=1\) node \(i\) is placed at \(\bigl(u_1(i),u_2(i),u_3(i)\bigr)\), the three lowest non-constant eigenvectors of the Laplacian. Among all placements with centred, orthonormal coordinates this one makes the sum of squared edge lengths smallest, and the shape of the graph appears.`, tx`分かっているのは辺のリストだけです。\(s=0\) では頂点はでたらめな位置にあり、\(s=1\) では頂点 \(i\) を \(\bigl(u_1(i),u_2(i),u_3(i)\bigr)\)、つまりラプラシアンの定数でない最小の 3 つの固有ベクトルの値に置きます。重心が原点にあり座標が正規直交であるすべての配置の中で、これが辺の長さの 2 乗の和を最小にし、グラフの形が現れます。`));
      L.setText(st.cap2, T(tx`The lowest part of the spectrum. The three gold eigenvalues are the ones whose eigenvectors serve as \(x\), \(y\), \(z\).`, tx`スペクトルの低い部分です。金色の 3 つの固有値に対応する固有ベクトルを \(x\)、\(y\)、\(z\) として使います。`));
      L.setText(st.cap3, T(tx`The energy \(\sum_{i\sim j}\lVert x_i-x_j\rVert^2\) of the current placement against its minimum \(\lambda_1+\lambda_2+\lambda_3\). Drag the gold point to slide between the scramble and the spectral drawing.`, tx`現在の配置のエネルギー \(\sum_{i\sim j}\lVert x_i-x_j\rVert^2\) と、その最小値 \(\lambda_1+\lambda_2+\lambda_3\) です。金色の点をドラッグすると、でたらめな配置とスペクトル描画の間を行き来できます。`));
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const nshow = Math.min(G.n, 16), top = E.val[nshow - 1] * 1.12 + 0.05;
      const f = L.fig(st.g2, { x: [-0.6, nshow - 0.4], y: [0, top], aspect: 0.46, maxH: 210, xlabel: T(tx`index \(k\)`, tx`番号 \(k\)`), ylabel: tx`\(\lambda_k\)` });
      for (let j = 0; j < nshow; j++) { const c = j >= 1 && j <= 3 ? 'hl' : 'c1'; f.seg([j, 0], [j, Math.max(0, E.val[j])], { c, w: j >= 1 && j <= 3 ? 3 : 2 }); f.dot(j, Math.max(0, E.val[j]), { c, r: 3.6 }); }
      const curve = memo('ec' + gi, () => L.sample(0, 1, 40, (q) => [q, hallEnergy(G, mixFrame(Dd, q))]));
      const etop = curve[0][1] * 1.3;
      const g = L.fig(st.g3, { x: [0, 1], y: [0, etop], aspect: 0.46, maxH: 210, xlabel: T(tx`relaxation \(s\)`, tx`緩和 \(s\)`), ylabel: T('energy', 'エネルギー') });
      g.hline(Dd.emin, { c: 'c3', dash: '5 4' }); g.line(curve, { c: 'c1', w: 2.4 });
      g.handle(s, en, { c: 'hl', axis: 'x', bounds: [0, 1, 0, etop], label: T('relaxation', '緩和'), onDrag: (x) => ctx.set('s', clamp(Math.round(x * 50) / 50, 0, 1)) });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'hl', kind: 'dot', label: T(tx`\(\lambda_1,\lambda_2,\lambda_3\): the drawing’s coordinates`, tx`\(\lambda_1,\lambda_2,\lambda_3\)：描画の座標`) }, { c: 'c1', label: T('energy of the placement', '配置のエネルギー') }, { c: 'c3', dash: true, label: tx`\(\lambda_1+\lambda_2+\lambda_3\)` }]);
      const m1 = E.val.filter((l) => Math.abs(l - E.val[1]) < 1e-7).length;
      const lens = G.edges.map(([i, j]) => Math.hypot(cols[0][i] - cols[0][j], cols[1][i] - cols[1][j], cols[2][i] - cols[2][j])), lmean = lens.reduce((a, b) => a + b, 0) / lens.length;
      const spread = Math.sqrt(lens.reduce((a, b) => a + (b - lmean) ** 2, 0) / lens.length) / lmean;
      ctx.readout([
        { k: T('nodes, edges', '頂点数、辺数'), v: `${G.n}, ${G.edges.length}` },
        { k: tx`\(\lambda_1,\lambda_2,\lambda_3\)`, v: tx`\(${fmt(E.val[1], 4)},\ ${fmt(E.val[2], 4)},\ ${fmt(E.val[3], 4)}\)` },
        { k: T('energy now', '現在のエネルギー'), v: fmt(en, 4), tone: 'key' },
        { k: T(tx`minimum \(\lambda_1+\lambda_2+\lambda_3\)`, tx`最小値 \(\lambda_1+\lambda_2+\lambda_3\)`), v: fmt(Dd.emin, 4), tone: Math.abs(en - Dd.emin) < 1e-6 ? 'good' : undefined },
        { k: T('spread of edge lengths (std / mean)', '辺の長さのばらつき（標準偏差 / 平均）'), v: fmt(spread, 3) },
      ], m1 >= 3
        ? T(tx`Here \(\lambda_1\) is repeated ${m1} times. The symmetry of the graph forces that, and it is why the drawing is the solid itself (or a shadow of it) rather than a distorted one.`, tx`ここでは \(\lambda_1\) が ${m1} 重に縮退しています。これはグラフの対称性が強いる性質で、描画がゆがんだ形ではなく立体そのもの（またはその影）になる理由です。`)
        : T(tx`For the grid \(\lambda_1=\lambda_2\) give the flat sheet and \(\lambda_3\), the product of the two, bends it into a saddle.`, tx`格子では \(\lambda_1=\lambda_2\) が平らなシートを与え、その 2 つの積である \(\lambda_3\) のモードがシートを鞍形に曲げます。`));
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.95 : 0.84, maxH: 520, camera: [4.2, -5.6, 3.4], target: [0, 0, 0], fov: 34,
        label: T('3D spectral drawing of a graph. Drag to rotate.', 'グラフの 3D スペクトル描画。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; st.S = S;
          st.edges = S.lines([], { c: 'ink', opacity: 0.8, w: 2 });
          st.nodes = S.points(L_seq(60, () => [0, 0, 0]), { c: 'c1', r: 0.085, max: 60, metal: 0.3, rough: 0.25 });
          st.run = () => {
            if (S.reduced()) { ctx.set('s', 1); return; }
            let t = 0; st.busy = true;
            S.animate((dt) => {
              t += Math.min(dt, 0.05); const q = clamp((t - 0.5) / 3.2, 0, 1), e = q * q * (3 - 2 * q);
              st.paint(e); if (q >= 1) { st.busy = false; ctx.set('s', 1); return false; } return true;
            });
          };
        },
        update(S) {
          st.paint = (q) => {
            const { Dd: d } = st.cur, c = mixFrame(d, q), sc = 2.1 / Math.max(...c[0].map((x, i) => Math.hypot(x, c[1][i], c[2][i])));
            const P = L_seq(d.G.n, (i) => [c[0][i] * sc, c[1][i] * sc, c[2][i] * sc]);
            st.nodes.update(P); st.edges.update(d.G.edges.map(([i, j]) => [P[i], P[j]]));
          };
          if (!st.busy) st.paint(st.cur.s);
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const sc = 2.1 / Math.max(...cols[0].map((x, i) => Math.hypot(x, cols[1][i])));
          const f2 = L.fig(st.v3, { x: [-2.4, 2.4], y: [-2.4, 2.4], equal: true, axes: false, grid: false, maxH: 420 });
          for (const [i, j] of G.edges) f2.seg([cols[0][i] * sc, cols[1][i] * sc], [cols[0][j] * sc, cols[1][j] * sc], { c: 'muted', w: 1.4 });
          for (let i = 0; i < G.n; i++) f2.dot(cols[0][i] * sc, cols[1][i] * sc, { c: 'c1', r: 4 });
        },
      });
    },
  };
})();
