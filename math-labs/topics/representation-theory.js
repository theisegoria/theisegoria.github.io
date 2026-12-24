'use strict';
(() => {
  const tx = String.raw;
  const L = window.Lab, D = (window.LabDefs = window.LabDefs || {});
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------- model (pure, checked by checks/representation-theory.cjs) ---------- */
  // Dihedral group D_n: element index g in 0..2n-1; g < n is the rotation r^g, g >= n is the reflection s r^(g-n).
  // s is the reflection in the x-axis, r the rotation by 2 pi / n.
  const rot = (a) => [[Math.cos(a), -Math.sin(a)], [Math.sin(a), Math.cos(a)]];
  const mul2 = (A, B) => [[A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]], [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]]];
  const S = [[1, 0], [0, -1]];
  const rho2 = (n, g) => (g < n ? rot((2 * Math.PI * g) / n) : mul2(S, rot((2 * Math.PI * (g - n)) / n)));
  // group law on indices: (s^a r^b)(s^c r^d) = s^(a+c) r^((-1)^c b + d)
  function dmul(n, g, h) { const a = g < n ? 0 : 1, b = g % n, c = h < n ? 0 : 1, d = h % n; const e = (((c ? -b : b) + d) % n + n) % n; return ((a + c) % 2) * n + e; }
  // action on vertex j (vertex j at angle 2 pi j / n)
  const vertexImage = (n, g, j) => (g < n ? (j + g) % n : (((-(j + (g - n))) % n) + n) % n);
  const permMatrix = (n, g) => { const P = L0.seq(n, () => new Array(n).fill(0)); for (let j = 0; j < n; j++) P[vertexImage(n, g, j)][j] = 1; return P; };
  const fixedPoints = (n, g) => { let c = 0; for (let j = 0; j < n; j++) if (vertexImage(n, g, j) === j) c++; return c; };
  const order = (n, g) => { let k = 1, h = g; while (h !== 0) { h = dmul(n, h, g); k++; } return k; };
  const L0 = { seq: (n, f) => Array.from({ length: n }, (_, i) => f(i)) };

  // character tables: classes with sizes, irreducible characters as complex [re, im]
  const W = [-0.5, Math.sqrt(3) / 2], W2 = [-0.5, -Math.sqrt(3) / 2], R = (x) => [x, 0];
  const TABLES = {
    S3: { order: 6, classes: ['e', '(12)', '(123)'], sizes: [1, 3, 2], irreps: [['trivial', [1, 1, 1]], ['sign', [1, -1, 1]], ['standard', [2, 0, -1]]],
      reps: { regular: [6, 0, 0], natural: [3, 1, 0], square: [4, 0, 1] }, natural: ['permuting 3 points', '3 点の置換'], square: ['standard ⊗ standard', '標準 ⊗ 標準'] },
    D4: { order: 8, classes: ['e', 'r²', 'r, r³', 's, sr²', 'sr, sr³'], sizes: [1, 1, 2, 2, 2], irreps: [['A₁', [1, 1, 1, 1, 1]], ['A₂', [1, 1, 1, -1, -1]], ['B₁', [1, 1, -1, 1, -1]], ['B₂', [1, 1, -1, -1, 1]], ['E', [2, -2, 0, 0, 0]]],
      reps: { regular: [8, 0, 0, 0, 0], natural: [4, 0, 0, 2, 0], square: [4, 4, 0, 0, 0] }, natural: ['permuting the 4 vertices of a square', '正方形の 4 頂点の置換'], square: ['E ⊗ E', 'E ⊗ E'] },
    Q8: { order: 8, classes: ['1', '−1', '±i', '±j', '±k'], sizes: [1, 1, 2, 2, 2], irreps: [['trivial', [1, 1, 1, 1, 1]], ['χᵢ', [1, 1, 1, -1, -1]], ['χⱼ', [1, 1, -1, 1, -1]], ['χₖ', [1, 1, -1, -1, 1]], ['2-dim', [2, -2, 0, 0, 0]]],
      reps: { regular: [8, 0, 0, 0, 0], natural: [4, -4, 0, 0, 0], square: [4, 4, 0, 0, 0] }, natural: ['left multiplication on the quaternions ℍ = ℝ⁴', '四元数 ℍ = ℝ⁴ への左乗法'], square: ['2-dim ⊗ 2-dim', '2 次元 ⊗ 2 次元'] },
    A4: { order: 12, classes: ['e', '(12)(34)', '(123)', '(132)'], sizes: [1, 3, 4, 4], irreps: [['trivial', [R(1), R(1), R(1), R(1)]], ['χ_ω', [R(1), R(1), W, W2]], ['χ_ω²', [R(1), R(1), W2, W]], ['3-dim', [R(3), R(-1), R(0), R(0)]]],
      reps: { regular: [12, 0, 0, 0], natural: [4, 0, 1, 1], square: [9, 1, 0, 0] }, natural: ['permuting 4 points', '4 点の置換'], square: ['3-dim ⊗ 3-dim', '3 次元 ⊗ 3 次元'] },
  };
  const cx = (v) => (Array.isArray(v) ? v : [v, 0]);
  // <chi, psi> = (1/|G|) sum_classes size * chi * conj(psi)
  function inner(T, chi, psi) { let re = 0, im = 0; T.sizes.forEach((s, k) => { const a = cx(chi[k]), b = cx(psi[k]); re += s * (a[0] * b[0] + a[1] * b[1]); im += s * (a[1] * b[0] - a[0] * b[1]); }); return [re / T.order, im / T.order]; }
  const decompose = (T, chi) => T.irreps.map(([, ch]) => inner(T, chi, ch)[0]);

  // ring of n beads: K circulant (2, -1), mass 1 except bead 0 of mass mu. Returns sorted { w, v } (w = omega / omega0).
  function jacobiEigen(A) { const n = A.length, a = A.map((r) => r.slice()), V = L0.seq(n, (i) => L0.seq(n, (j) => (i === j ? 1 : 0)));
    for (let sweep = 0; sweep < 60; sweep++) { let off = 0; for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += a[p][q] ** 2; if (off < 1e-22) break;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) { if (Math.abs(a[p][q]) < 1e-300) continue; const th = (a[q][q] - a[p][p]) / (2 * a[p][q]), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
        for (let k = 0; k < n; k++) { const akp = a[k][p], akq = a[k][q]; a[k][p] = c * akp - s * akq; a[k][q] = s * akp + c * akq; }
        for (let k = 0; k < n; k++) { const apk = a[p][k], aqk = a[q][k]; a[p][k] = c * apk - s * aqk; a[q][k] = s * apk + c * aqk; }
        for (let k = 0; k < n; k++) { const vkp = V[k][p], vkq = V[k][q]; V[k][p] = c * vkp - s * vkq; V[k][q] = s * vkp + c * vkq; } } }
    return { vals: a.map((r, i) => r[i]), vecs: V }; }
  function ringModes(n, mu) {
    const m = L0.seq(n, (j) => (j === 0 ? mu : 1)), A = L0.seq(n, (i) => L0.seq(n, (j) => { const k = i === j ? 2 : (Math.abs(i - j) === 1 || Math.abs(i - j) === n - 1) ? (n === 2 ? -2 : -1) : 0; return k / Math.sqrt(m[i] * m[j]); }));
    if (n === 2) { A[0][1] = A[1][0] = -2 / Math.sqrt(m[0] * m[1]); }
    const { vals, vecs } = jacobiEigen(A);
    const modes = vals.map((l, k) => ({ w: Math.sqrt(Math.max(0, l)), v: L0.seq(n, (j) => vecs[j][k] / Math.sqrt(m[j])) }));
    modes.sort((p, q) => p.w - q.w);
    modes.forEach((md) => { let mx = 0, s = 0; md.v.forEach((x) => { if (Math.abs(x) > mx) { mx = Math.abs(x); s = Math.sign(x); } }); md.v = md.v.map((x) => (x / mx) * s); });
    return modes;
  }
  const uniformOmega = (n, k) => 2 * Math.abs(Math.sin((Math.PI * k) / n));
  // parity of a mode under the mirror through bead 0 (j -> -j): +1 symmetric, -1 antisymmetric, 0 neither
  function mirrorParity(v) { const n = v.length; let sp = 0, sm = 0; for (let j = 0; j < n; j++) { const a = v[j], b = v[(n - j) % n]; sp += (a - b) ** 2; sm += (a + b) ** 2; } return sp < 1e-12 ? 1 : sm < 1e-12 ? -1 : 0; }

  (window.LabModels = window.LabModels || {})['representation-theory'] = { rho2, mul2, dmul, vertexImage, permMatrix, fixedPoints, order, TABLES, inner, decompose, jacobiEigen, ringModes, uniformOmega, mirrorParity };

  if (!L.fig) return; // model-only load (checks)
  const T = L.T, fmt = L.fmt;
  const SUB = '₀₁₂₃₄₅₆₇₈₉';
  const sub = (k) => String(k).split('').map((d) => SUB[d]).join('');
  const sup = (k) => String(k).split('').map((d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('');
  const gname = (n, g) => (g === 0 ? 'e' : g < n ? (g === 1 ? 'r' : `r${sup(g)}`) : g === n ? 's' : g === n + 1 ? 'sr' : `sr${sup(g - n)}`);
  const gtex = (n, g) => '\\(' + (g === 0 ? 'e' : g < n ? (g === 1 ? 'r' : `r^{${g}}`) : g === n ? 's' : g === n + 1 ? 'sr' : `sr^{${g - n}}`) + '\\)';
  // the names in the character tables as mathematics (words stay words)
  const IRR = { 'A₁': 'A_1', 'A₂': 'A_2', 'B₁': 'B_1', 'B₂': 'B_2', E: 'E', 'χᵢ': '\\chi_i', 'χⱼ': '\\chi_j', 'χₖ': '\\chi_k', 'χ_ω': '\\chi_{\\omega}', 'χ_ω²': '\\chi_{\\omega^2}' }, WORDS = { trivial: ['trivial', '自明'], sign: ['sign', '符号'], standard: ['standard', '標準'], '2-dim': ['2-dim', '2 次元'], '3-dim': ['3-dim', '3 次元'] };
  const irrName = (s) => (IRR[s] ? '\\(' + IRR[s] + '\\)' : WORDS[s] ? T(...WORDS[s]) : s);
  const clsName = (s) => '\\(' + s.replace(/²/g, '^2').replace(/³/g, '^3').replace(/±/g, '\\pm ').replace(/−/g, '-').replace(/, /g, ',\\,') + '\\)';
  const num = (x) => { const r = Math.round(x * 1000) / 1000; return Math.abs(r) < 5e-4 ? '0' : fmt(r, 3); };

  /* ---------- 1. symmetries as matrices ---------- */
  D['rep-matrices'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const st = ctx.state, n = v.n, g = Math.min(v.g, 2 * n - 1), M = rho2(n, g), refl = g >= n;
      st.v ||= [0.62, 0.34];
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(`The regular ${n}-gon, a flag that shows orientation, and the element ${gtex(n, g)} acting on both. Drag the blue vector; its image under the matrix of ${gtex(n, g)} is gold.`, `正 ${n} 角形と向きを示す旗、そして両方に作用する元 ${gtex(n, g)} です。青いベクトルをドラッグしてください。${gtex(n, g)} の行列による像が金色です。`));
      const f = L.fig(c1, { x: [-1.35, 1.35], y: [-1.35, 1.35], equal: true, xlabel: 'x', ylabel: 'y', maxH: 400 });
      const verts = L.seq(n, (j) => [Math.cos((2 * Math.PI * j) / n), Math.sin((2 * Math.PI * j) / n)]);
      f.poly(verts, { c: 'muted', w: 1.2, fill: 'muted', fo: 0.06 });
      // mirror lines and rotation centre
      if (refl) { const a = -(Math.PI * (g - n)) / n; f.seg([-1.3 * Math.cos(a), -1.3 * Math.sin(a)], [1.3 * Math.cos(a), 1.3 * Math.sin(a)], { c: 'c4', w: 1.4, dash: '6 4' }); }
      const flag = [[0.18, 0.05], [0.62, 0.05], [0.62, 0.17], [0.32, 0.17], [0.32, 0.27], [0.5, 0.27], [0.5, 0.37], [0.18, 0.37]];
      f.poly(flag, { c: 'c1', w: 1.4, fill: 'c1', fo: 0.18 });
      const lab = f.group('over'), dyn = f.group('main');
      verts.forEach(([x, y], j) => f.text(x * 1.16, y * 1.16, String(j + 1), { small: true, c: 'muted' }));
      const vv = st.v;
      f.arrow([0, 0], vv, { c: 'c1', w: 2.4 });
      f.handle(vv[0], vv[1], { c: 'c1', r: 7, label: T('Vector v', 'ベクトル v'), bounds: [-1.2, 1.2, -1.2, 1.2], onDrag: (x, y) => { st.v = [x, y]; ctx.redraw(); } });
      // animation: rotations turn through the angle; reflections fold through 3D about the mirror line
      const frame = (s) => {
        let A;
        if (!refl) A = rot((2 * Math.PI * g * s) / n);
        else { const a = -(Math.PI * (g - n)) / n, Rm = rot(a), Rt = rot(-a), F = [[1, 0], [0, Math.cos(Math.PI * s)]]; A = mul2(Rm, mul2(F, Rt)); }
        while (dyn.firstChild) dyn.removeChild(dyn.firstChild); while (lab.firstChild) lab.removeChild(lab.firstChild);
        const ap = (p) => [A[0][0] * p[0] + A[0][1] * p[1], A[1][0] * p[0] + A[1][1] * p[1]];
        dyn.appendChild(f.poly(flag.map(ap), { c: 'hl', w: 2, fill: 'hl', fo: 0.35, layer: 'main' }));
        dyn.appendChild(f.arrow([0, 0], ap(vv), { c: 'hl', w: 2.6, layer: 'main' }));
        if (s >= 1) verts.forEach((p, j) => { const q = verts[vertexImage(n, g, j)]; if (vertexImage(n, g, j) === j) lab.appendChild(f.circle(p[0], p[1], 0.07, { c: 'c3', w: 2, layer: 'over' })); void q; });
      };
      L.h('p', 'lab-cap', c2, T(`Two representations of the same element: the \\(2\\times2\\) matrix acting on the plane, and the \\(${n}\\times${n}\\) permutation matrix of the vertices, where column \\(j\\) has its 1 in the row of the vertex that \\(j\\) moves to. The character is the trace.`, `同じ元の二つの表現です。平面に作用する \\(2\\times2\\) 行列と、頂点の \\(${n}\\times${n}\\) 置換行列で、第 \\(j\\) 列の 1 は頂点 \\(j\\) の移る先の行にあります。指標はトレースです。`));
      const P = permMatrix(n, g), tr = M[0][0] + M[1][1];
      const m = L.fig(c2, { x: [0, 10], y: [0, 10.2], equal: true, axes: false, grid: false, maxH: 400 });
      m.text(0.3, 8.75, tx`\(\rho_2(g)=\)`, { anchor: 'start', dy: 9 });
      [[0, 0], [0, 1], [1, 0], [1, 1]].forEach(([i2, j2]) => m.text(4.0 + j2 * 1.9, 9.25 - i2 * 1.0, num(M[i2][j2]), { dy: 4, c: Math.abs(M[i2][j2]) < 1e-9 ? 'muted' : 'ink' }));
      m.line([[3.35, 9.85], [3.15, 9.85], [3.15, 7.65], [3.35, 7.65]], { c: 'ink', w: 1.4 }); m.line([[6.55, 9.85], [6.75, 9.85], [6.75, 7.65], [6.55, 7.65]], { c: 'ink', w: 1.4 });
      m.text(7.2, 8.75, tx`\(\chi_2=${num(tr)}\)`, { anchor: 'start', c: 'hl', dy: 9 });
      m.text(0.3, 3.0, tx`\(P(g)=\)`, { anchor: 'start', dy: 9 }); m.text(8.05, 3.0, tx`\(\chi=${fixedPoints(n, g)}\)`, { anchor: 'start', c: 'c3', dy: 9 });
      const cell = Math.min(7.6, 5.6) / n, gx = 2.25, gy = 0.2;
      for (let i2 = 0; i2 < n; i2++) for (let j2 = 0; j2 < n; j2++) m.rect(gx + j2 * cell, gy + (n - 1 - i2) * cell, cell * 0.9, cell * 0.9, { fill: P[i2][j2] ? (i2 === j2 ? 'c3' : 'c1') : 'plate', fo: P[i2][j2] ? 0.85 : 1, c: 'muted', w: 0.5 });
      for (let j2 = 0; j2 < n; j2++) { m.text(gx + (j2 + 0.45) * cell, gy + n * cell + 0.3, String(j2 + 1), { small: true, c: 'muted' }); m.text(gx - 0.3, gy + (n - 1 - j2 + 0.45) * cell, String(j2 + 1), { small: true, c: 'muted', dy: 4 }); }
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`\(v\) and the flag`, tx`\(v\) と旗`) }, { c: 'hl', label: T(`after ${gtex(n, g)}`, `${gtex(n, g)} の後`) }, ...(refl ? [{ c: 'c4', dash: true, label: T('mirror line', '鏡映の軸') }] : []), ...(fixedPoints(n, g) ? [{ c: 'c3', kind: 'fill', label: T(tx`fixed vertex (diagonal 1 of \(P\))`, tx`固定される頂点（\(P\) の対角の 1）`) }] : [])]);
      const ord = order(n, g);
      ctx.readout([
        { k: T('element', '元'), v: `${gtex(n, g)} \\(\\in D_{${n}}\\)`, tone: 'key' },
        { k: T('order', '位数'), v: String(ord) },
        { k: tx`\(\det\rho_2\)`, v: refl ? '−1' : '1' },
        { k: T(tx`\(\chi_2\), the trace`, tx`\(\chi_2\)、トレース`), v: num(M[0][0] + M[1][1]), tone: 'good' },
        { k: T(tx`\(\chi\) of \(P\): fixed vertices`, tx`\(P\) の \(\chi\)：固定頂点の数`), v: String(fixedPoints(n, g)), tone: 'good' },
        { k: tx`\(\rho_2(g)\,v\)`, v: `(${num(M[0][0] * vv[0] + M[0][1] * vv[1])}, ${num(M[1][0] * vv[0] + M[1][1] * vv[1])})` },
      ], refl
        ? T(`A reflection has eigenvalues 1 and −1, so its trace is 0 whichever mirror it is. It fixes ${fixedPoints(n, g)} vertices: ${n % 2 ? 'for odd \\(n\\) every mirror passes through exactly one vertex' : fixedPoints(n, g) ? 'this mirror runs through two opposite vertices' : 'this mirror runs through two edge midpoints'}.`, `鏡映の固有値は 1 と −1 なので、どの鏡でもトレースは 0 です。固定する頂点は ${fixedPoints(n, g)} 個です。${n % 2 ? '奇数の \\(n\\) ではどの鏡もちょうど一つの頂点を通ります。' : fixedPoints(n, g) ? 'この鏡は向かい合う二つの頂点を通ります。' : 'この鏡は二つの辺の中点を通ります。'}`)
        : T(`A rotation by ${num((360 * g) / n)}° has trace \\(2\\cos(2\\pi\\cdot${g}/${n})=${num(M[0][0] + M[1][1])}\\). Conjugate elements, here \\(r^k\\) and \\(r^{-k}\\), always have the same trace, which is why a character is a function on conjugacy classes.`, `${num((360 * g) / n)}° の回転のトレースは \\(2\\cos(2\\pi\\cdot${g}/${n})=${num(M[0][0] + M[1][1])}\\) です。共役な元、ここでは \\(r^k\\) と \\(r^{-k}\\) は常に同じトレースをもちます。だから指標は共役類の上の関数なのです。`));
      st.anim = L.animator(ctx.host, (dt, t, lb) => { const s = clamp(t / 1.4, 0, 1); frame(s); L.setText(lb, s < 1 ? T('applying…', '作用中…') : T(`${gtex(n, g)} applied`, `${gtex(n, g)} を作用`)); return s < 1; }, { autoplay: false, initialT: 100, once: true, playLabel: T('Play: apply it', '再生：作用させる') });
    },
  };

  /* ---------- 2. character tables ---------- */
  const GROUPS = ['S3', 'D4', 'Q8', 'A4'], REPS = ['regular', 'natural', 'square'];
  const cstr = (z) => { const [a, b] = cx(z); if (Math.abs(b) < 1e-9) return num(a); if (Math.abs(a + 0.5) < 1e-9) return b > 0 ? tx`\(\omega\)` : tx`\(\omega^2\)`; return `${num(a)}${b > 0 ? '+' : '−'}${num(Math.abs(b))}i`; };
  D['characters'] = {
    render(ctx, v) {
      const G = TABLES[GROUPS[v.grp]], repKey = REPS[v.rep], chi = G.reps[repKey], mult = decompose(G, chi), col = L.colours();
      const nI = G.irreps.length, nC = G.classes.length;
      const repName = repKey === 'regular' ? T('the regular representation', '正則表現') : repKey === 'natural' ? T(G.natural[0], G.natural[1]) : T(G.square[0], G.square[1]);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(`The character table of \\(${GROUPS[v.grp][0]}_${GROUPS[v.grp][1]}\\): one row per irreducible representation, one column per conjugacy class (size underneath). The gold row is the character of ${repName}.`, `\\(${GROUPS[v.grp][0]}_${GROUPS[v.grp][1]}\\) の指標表です。行は既約表現、列は共役類（大きさは下に）です。金色の行は${repName}の指標です。`));
      const W0 = nC + 2.6, H0 = nI + 3.2;
      const f = L.fig(c1, { x: [0.2, W0], y: [0.55, H0 - 0.05], equal: true, axes: false, grid: false, maxH: 400 });
      const cellC = (z) => { const [a, b] = cx(z); if (Math.abs(b) > 1e-9) return L.cmaps.phase(Math.atan2(b, a), 0.8).map((q, i) => 0.42 * q + 0.58 * col.plate[i]); return L.cmaps.div(clamp(a / 3, -1, 1)); };
      const X0 = 2.4, Y0 = 1.4;
      G.classes.forEach((c, k) => { f.text(X0 + k + 0.5, Y0 + nI + 1.25, clsName(c), { small: true, dy: 4 }); f.text(X0 + k + 0.5, 0.85, `×${G.sizes[k]}`, { small: true, c: 'muted' }); });
      G.irreps.forEach(([name], i) => f.text(X0 - 0.2, Y0 + nI - i + 0.5, irrName(name), { anchor: 'end', small: true, dy: IRR[name] ? 9 : 4 }));
      f.raster((x, y) => { const k = Math.floor(x - X0), r = Math.floor(y - Y0); if (k < 0 || k >= nC) return col.plate; if (r >= 1 && r <= nI) return cellC(G.irreps[nI - r][1][k]); if (r === 0 && y - Y0 > 0.08) return [col.hl[0] * 0.45 + col.plate[0] * 0.55, col.hl[1] * 0.45 + col.plate[1] * 0.55, col.hl[2] * 0.45 + col.plate[2] * 0.55]; return col.plate; }, { res: 2 });
      for (let k = 0; k <= nC; k++) f.seg([X0 + k, Y0], [X0 + k, Y0 + nI + 1], { c: 'plate', w: 2 });
      for (let r = 0; r <= nI + 1; r++) f.seg([X0, Y0 + r], [X0 + nC, Y0 + r], { c: 'plate', w: 2 });
      G.irreps.forEach(([, ch], i) => ch.forEach((z, k) => f.text(X0 + k + 0.5, Y0 + nI - i + 0.5, cstr(z), { small: true, dy: cstr(z)[0] === '\\' ? 9 : 4 })));
      chi.forEach((z, k) => f.text(X0 + k + 0.5, Y0 + 0.5, cstr(z), { small: true, c: 'ink', dy: 4 }));
      f.text(X0 - 0.2, Y0 + 0.5, tx`\(\chi\)`, { anchor: 'end', c: 'hl', dy: 9 });
      L.h('p', 'lab-cap', c2, T(tx`Multiplicities \(m_i=\langle\chi,\chi_i\rangle\) of each irreducible in \(\chi\) (bars), against the dimension of that irreducible (dots). For the regular representation they coincide.`, tx`\(\chi\) に含まれる各既約表現の重複度 \(m_i=\langle\chi,\chi_i\rangle\)（棒）と、その既約表現の次元（点）です。正則表現では両者が一致します。`));
      const mmax = Math.max(3, ...mult) + 0.6;
      const g = L.fig(c2, { x: [-0.6, nI - 0.4], y: [0, mmax], aspect: 0.8, ylabel: T('multiplicity', '重複度'), ticksX: G.irreps.map((_, i) => [i, '']), maxH: 400 });
      G.irreps.forEach(([nm], i) => g.text(i, 0, irrName(nm), { small: true, c: 'muted', dy: IRR[nm] ? 24 : 18 }));
      mult.forEach((mi, i) => { g.rect(i - 0.3, 0, 0.6, mi, { fill: 'c1', fo: 0.75, c: 'c1', w: 1 }); g.text(i, mi, fmt(Math.round(mi * 1000) / 1000, 3), { dy: -11, small: true, c: 'c1' }); g.dot(i, cx(G.irreps[i][1][0])[0], { c: 'c2', r: 5, hollow: true }); });
      L.legend(ctx.host, [{ c: 'pos', kind: 'fill', label: T('positive', '正') }, { c: 'neg', kind: 'fill', label: T('negative', '負') }, ...(G.irreps.some(([, ch]) => ch.some((z) => Math.abs(cx(z)[1]) > 1e-9)) ? [{ c: 'c4', kind: 'fill', label: T('complex: hue is the phase', '複素数：色相が偏角') }] : []), { c: 'c1', kind: 'fill', label: T(tx`multiplicity \(m_i\)`, tx`重複度 \(m_i\)`) }, { c: 'c2', kind: 'dot', label: T(tx`dimension \(d_i\)`, tx`次元 \(d_i\)`) }]);
      // orthonormality as a number: max deviation of the Gram matrix from the identity
      let dev = 0; G.irreps.forEach((a, i) => G.irreps.forEach((b, j) => { const z = inner(G, a[1], b[1]); dev = Math.max(dev, Math.abs(z[0] - (i === j ? 1 : 0)), Math.abs(z[1])); }));
      const nn = inner(G, chi, chi)[0], dims = G.irreps.map(([, ch]) => cx(ch[0])[0]);
      ctx.readout([
        { k: tx`\(|G|\)`, v: String(G.order), tone: 'key' },
        { k: tx`\(\sum d_i^2\)`, v: dims.map((d) => d * d).join(' + ') + ' = ' + dims.reduce((s, d) => s + d * d, 0) },
        { k: tx`\(\dim\chi=\chi(e)\)`, v: String(cx(chi[0])[0]) },
        { k: tx`\(\langle\chi,\chi\rangle=\sum m_i^2\)`, v: fmt(nn, 3), tone: 'good' },
        { k: tx`\(\chi=\sum m_i\chi_i\)`, v: mult.map((m_, i) => (Math.round(m_) ? `${Math.round(m_) > 1 ? Math.round(m_) : ''}${Math.round(m_) > 1 && !IRR[G.irreps[i][0]] ? ' × ' : ''}${irrName(G.irreps[i][0])}` : '')).filter(Boolean).join(' + ') },
        { k: T('rows orthonormal to', '行の正規直交性の誤差'), v: dev < 1e-12 ? tx`\(<10^{-12}\)` : fmt(dev, 3) },
      ], v.grp === 2
        ? T(tx`\(Q_8\) has exactly the same character table as \(D_4\), yet the two groups are not isomorphic: \(D_4\) has five elements of order 2 and \(Q_8\) has one. Characters determine representations, not groups.`, tx`\(Q_8\) は \(D_4\) とまったく同じ指標表をもちますが、二つの群は同型ではありません。\(D_4\) には位数 2 の元が五つ、\(Q_8\) には一つしかありません。指標が決めるのは表現であって、群ではないのです。`)
        : nn === 1 ? T(tx`\(\langle\chi,\chi\rangle=1\): this representation is irreducible.`, tx`\(\langle\chi,\chi\rangle=1\) なので、この表現は既約です。`)
          : T(tx`\(\langle\chi,\chi\rangle=${fmt(nn, 3)}\) is the sum of the squared multiplicities, so the decomposition can be read off without ever finding an invariant subspace: take the inner product with each row.`, tx`\(\langle\chi,\chi\rangle=${fmt(nn, 3)}\) は重複度の二乗の和です。だから不変部分空間を一つも見つけずに分解が読み取れます。各行との内積を取るだけです。`));
    },
  };

  /* ---------- 3. normal modes of a ring ---------- */
  // a camera along direction dir, set back and centered so that the points fill the given share of the frame (on a phone the frame is taller)
  function fitView(pts, dir, fov, aspect, fill = 0.86) {
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); };
    const n = unit(dir), r = unit(cross([0, 0, 1], n)), u = cross(n, r), asp = window.innerWidth <= 600 ? Math.max(aspect, 0.8) : aspect, ty = Math.tan(fov * Math.PI / 360), txx = ty / asp;
    let c = [0, 1, 2].map((i) => pts.reduce((s, p) => s + p[i], 0) / pts.length), d = 3 * Math.max(...pts.map((p) => Math.hypot(...p.map((x, i) => x - c[i]))), 1e-3);
    for (let k = 0; k < 60; k++) {
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (const p of pts) { const q = p.map((x, i) => x - c[i]), z = Math.max(0.05 * d, d - dot(q, n)), X = dot(q, r) / (z * txx), Y = dot(q, u) / (z * ty); x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
      const cx = (x0 + x1) / 2 * d * txx, cy = (y0 + y1) / 2 * d * ty; c = c.map((x, i) => x + 0.8 * (r[i] * cx + u[i] * cy));
      d *= 1 + 0.8 * (Math.max(x1 - x0, y1 - y0) / 2 / fill - 1);
    }
    return { camera: c.map((x, i) => x + n[i] * d), target: c };
  }
  D['ring-vibrations'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      const n = v.n, mu = v.mu, k = Math.min(v.m, n - 1);
      if (st.key !== `${n}|${mu}`) { st.key = `${n}|${mu}`; st.modes = ringModes(n, mu); st.uni = ringModes(n, 1); }
      const modes = st.modes, uni = st.uni, md = modes[k];
      st.md = md; st.n = n; st.mu = mu;
      const capText = () => (st.flat
        ? T(`${n} beads on a closed string, with each bead's displacement out of the plane drawn along its spoke; mode ${k + 1} of ${n}. ${mu !== 1 ? `Bead 1 is ${fmt(mu, 3)} times heavier.` : ''}`, `閉じた弦の上の ${n} 個のビーズで、平面に垂直な変位を放射方向に描いています。${n} 個中のモード ${k + 1} です。${mu !== 1 ? `ビーズ 1 は ${fmt(mu, 3)} 倍重くしてあります。` : ''}`)
        : T(`${n} beads on a closed string under tension, each moving at right angles to the plane of the ring; mode ${k + 1} of ${n}. ${mu !== 1 ? `Bead 1 is ${fmt(mu, 3)} times heavier.` : ''} `, `張力のかかった閉じた弦の上の ${n} 個のビーズで、各ビーズは環の平面に垂直に動きます。${n} 個中のモード ${k + 1} です。${mu !== 1 ? `ビーズ 1 は ${fmt(mu, 3)} 倍重くしてあります。` : ''}`));
      if (!st.frame || !st.frame.isConnected) {
        st.anim?.stop(); st.anim = null;
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1, '');
        st.v3 = L.h('div', '', st.c1);
        st.bar = L.h('div', '', st.frame);
        st.leg = L.h('div', '', st.frame);
      }
      st.cap1.textContent = capText();
      const AMP = 0.3;
      // one frame of the oscillation at phase ph, in whichever view exists
      st.drawPh = (ph) => {
        st.ph = ph;
        if (st.flat) { st.flatDraw?.(ph); return; }
        if (!st.S || !st.beads || st.builtN !== st.n) return;
        const N = st.n, c = Math.cos(ph), R = 1;
        const P = L0.seq(N, (j) => { const a = (2 * Math.PI * j) / N; return [R * Math.cos(a), R * Math.sin(a), AMP * st.md.v[j] * c]; });
        st.beads.update(P, st.beadCols, st.beadRad);
        // the string is straight between beads
        const pts = []; for (let j = 0; j < N; j++) { const p = P[j], q = P[(j + 1) % N]; for (let s = 0; s < 6; s++) { const t = s / 6; pts.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]); } }
        pts.push(P[0]);
        st.string.update(pts);
        st.l1.set([1.02, 0, 0.44]).point([P[0][0], P[0][1], P[0][2] + 0.05]);
        st.S.invalidate();
      };
      if (!st.anim) st.anim = L.animator(st.bar, (dt, t, lb) => { const w = st.md.w; st.drawPh(w < 1e-6 ? 0 : 2 * Math.PI * 0.55 * Math.max(w, 0.15) * t); lb.textContent = ''; L.setText(lb, tx`\(\omega/\omega_0=${fmt(w, 3)}\)`); }, { autoplay: true, initialT: 0 });
      const side = () => {
        st.c2.replaceChildren(); st.leg.replaceChildren();
        L.h('p', 'lab-cap', st.c2, T(tx`Frequencies \(\omega/\omega_0\), sorted. Hollow dots: the symmetric ring, where the modes pair up. Filled: with bead 1 changed. Drag the gold handle to choose a mode.`, tx`振動数 \(\omega/\omega_0\) を小さい順に並べています。白抜きの点は対称な環で、モードが対になります。塗りつぶしの点はビーズ 1 を変えたときです。金色のハンドルをドラッグしてモードを選んでください。`));
        const g = L.fig(st.c2, { x: [-0.6, n - 0.4], y: [0, 2.35], aspect: 0.8, xlabel: T('mode, by frequency', 'モード（振動数順）'), ylabel: tx`\(\omega/\omega_0\)`, ticksX: L.seq(n, (i) => [i, String(i + 1)]), maxH: 380 });
        uni.forEach((u, i) => g.dot(i, u.w, { c: 'muted', r: 6, hollow: true }));
        modes.forEach((u, i) => { const p = mirrorParity(u.v); g.dot(i, u.w, { c: mu === 1 ? 'c1' : p < 0 ? 'c3' : 'c2', r: 4.2 }); });
        for (let i = 1; i < n; i++) if (Math.abs(uni[i].w - uni[i - 1].w) < 1e-9) g.seg([i - 1, uni[i].w + 0.1], [i, uni[i].w + 0.1], { c: 'muted', w: 1.2 });
        g.handle(k, 0.04, { c: 'hl', r: 7, axis: 'x', snap: 1, label: T('Mode', 'モード'), bounds: [0, n - 1, 0, 2], onDrag: (x) => ctx.set('m', Math.round(x)) });
        g.vline(k, { c: 'hl', w: 1, dash: '3 3', layer: 'under' });
        const par = mirrorParity(md.v), uniK = uni[k].w, deg = uni.filter((u) => Math.abs(u.w - uniK) < 1e-9).length;
        const kk = Math.round((n * Math.asin(Math.min(1, uniK / 2))) / Math.PI);
        const irrep = mu !== 1 ? (par > 0 ? T(tx`\(A'\) (even under the mirror)`, tx`\(A'\)（鏡映で偶）`) : par < 0 ? T(tx`\(A''\) (odd under the mirror)`, tx`\(A''\)（鏡映で奇）`) : '?') : kk === 0 ? tx`\(A_1\)` : 2 * kk === n ? tx`\(B\)` : tx`\(E_{${kk}}\)`;
        L.legend(st.leg, [{ c: 'muted', kind: 'dot', label: T('symmetric ring', '対称な環') }, ...(mu !== 1 ? [{ c: 'c2', kind: 'dot', label: T('even about the mirror', '鏡映で偶') }, { c: 'c3', kind: 'dot', label: T('odd: node at bead 1, frequency unchanged', '奇：ビーズ 1 が節、振動数は不変') }] : [{ c: 'c1', kind: 'dot', label: T('frequencies', '振動数') }]), { c: 'hl', kind: 'dot', label: T('chosen mode', '選んだモード') }].concat(!st.flat && mu !== 1 ? [{ c: 'c4', kind: 'fill', label: T('mirror through bead 1', 'ビーズ 1 を通る鏡') }] : []));
        ctx.readout([
          { k: T('mode', 'モード'), v: `${k + 1} / ${n}`, tone: 'key' },
          { k: tx`\(\omega/\omega_0\)`, v: fmt(md.w, 4), tone: 'good' },
          { k: T(tx`symmetric ring: \(2\sin(\pi q/n)\)`, tx`対称な環：\(2\sin(\pi q/n)\)`), v: fmt(uniK, 4) },
          { k: T('irreducible representation', '既約表現'), v: irrep },
          { k: T('degeneracy (symmetric ring)', '縮退度（対称な環）'), v: String(deg) },
          { k: T(tx`mass ratio \(\mu\)`, tx`質量比 \(\mu\)`), v: fmt(mu, 3) },
        ], mu === 1
          ? T(tx`The ring has the symmetry \(D_{${n}}\), so the modes are its irreducible representations: Fourier waves around the ring. Waves \(q\) and \(n-q\) are mirror images and together form one two-dimensional irreducible representation, which is why they share a frequency. Every degeneracy here is forced by symmetry.`, tx`環は \(D_{${n}}\) の対称性をもつので、モードはその既約表現、環を一周するフーリエ波です。波 \(q\) と \(n-q\) は互いの鏡像で、合わせて一つの二次元既約表現をなします。だから同じ振動数を共有します。ここでの縮退はすべて対称性が強いるものです。`)
          : T('A heavier bead leaves only the mirror through it. Each pair splits into an even mode, which moves the heavy bead and slows down, and an odd mode with a node exactly at bead 1, which never feels the extra mass and keeps its frequency to every digit.', '重いビーズがあると、それを通る鏡映だけが残ります。各対は、重いビーズを動かして遅くなる偶のモードと、ちょうどビーズ 1 に節をもつ奇のモードに分かれます。奇のモードは余分な質量をまったく感じず、振動数をすべての桁で保ちます。'));
      };
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.78, maxH: 420, ...fitView([...L0.seq(24, (i) => [1.12 * Math.cos(i * Math.PI / 12), 1.12 * Math.sin(i * Math.PI / 12), i % 2 ? 0.34 : -0.36]), [0, 0, -0.42]], [0.25, -1, 0.62], 28, 0.78, 0.88), fov: 28,
        init(S) {
          st.flat = false; st.S = S; st.builtN = null; S.backdrop(); const pale = S.colour('muted').clone().lerp(S.colour('plate'), S.dark ? 0.35 : 0.45);
          st.rest = S.lines([[[0, 0, 0], [0, 0, 0]]], { c: pale, opacity: 1, w: 1.6 });
          st.guides = S.lines([[[0, 0, 0], [0, 0, 0]]], { c: pale, opacity: 1, w: 1.2 });
          st.string = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'c1', r: 0.013 });
          st.beads = S.points([[0, 0, 0]], { max: 12, r: 0.07, c: 0xffffff, rough: 0.3, coat: 0.8 });
          st.mirror = S.box([2.34, 0.004, 0.76], [0, 0, 0], { c: 'c4', opacity: S.dark ? 0.08 : 0.16, rough: 0.8, coat: 0 });
          st.l1 = S.label(T('bead 1', 'ビーズ 1'), [1, 0, 0], { small: true, align: 'middle', to: [1, 0, 0] });
        },
        update(S, vv) {
          const N = vv.n, M = vv.mu;
          if (st.builtN !== N || st.builtMu !== M) {
            st.builtN = N; st.builtMu = M;
            const ring = L0.seq(N, (j) => { const a = (2 * Math.PI * j) / N; return [Math.cos(a), Math.sin(a), 0]; });
            const segs = []; for (let j = 0; j < N; j++) { const p = ring[j], q = ring[(j + 1) % N]; for (let s = 0; s < 8; s += 2) segs.push([[p[0] + (q[0] - p[0]) * s / 8, p[1] + (q[1] - p[1]) * s / 8, 0], [p[0] + (q[0] - p[0]) * (s + 1) / 8, p[1] + (q[1] - p[1]) * (s + 1) / 8, 0]]); }
            st.rest.update(segs);
            st.guides.update(ring.map((p) => [[p[0], p[1], -AMP * 1.15], [p[0], p[1], AMP * 1.15]]));
            st.beadCols = ring.map((_, j) => S.colour(j === 0 && M !== 1 ? 'c2' : 'hl'));
            st.beadRad = ring.map((_, j) => 0.07 * (j === 0 ? Math.cbrt(M) : 1));
          }
          st.mirror.visible = M !== 1;
          side();
          st.drawPh(st.ph ?? 0);
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren(); st.cap1.textContent = capText();
          const f = L.fig(st.v3, { x: [-1.5, 1.5], y: [-1.5, 1.5], equal: true, axes: false, grid: false, maxH: 380 });
          f.circle(0, 0, 1, { c: 'muted', w: 1, dash: '3 4', op: 0.6 });
          if (mu !== 1) f.seg([-1.45, 0], [1.45, 0], { c: 'c4', w: 1.2, dash: '6 4' });
          const dyn = f.group('main');
          st.flatDraw = (ph) => {
            while (dyn.firstChild) dyn.removeChild(dyn.firstChild);
            const pts = L.seq(n, (j) => { const a = (2 * Math.PI * j) / n, rr = 1 + 0.28 * md.v[j] * Math.cos(ph); return [rr * Math.cos(a), rr * Math.sin(a)]; });
            dyn.appendChild(f.poly(pts, { c: 'c1', w: 2, fill: 'c1', fo: 0.08, layer: 'main' }));
            pts.forEach((p, j) => { const a = (2 * Math.PI * j) / n; dyn.appendChild(f.seg([Math.cos(a) * 0.62, Math.sin(a) * 0.62], [Math.cos(a) * 1.38, Math.sin(a) * 1.38], { c: 'muted', w: 0.6, op: 0.4, layer: 'under' })); dyn.appendChild(f.circle(p[0], p[1], j === 0 ? 0.075 * Math.sqrt(mu) : 0.075, { c: j === 0 && mu !== 1 ? 'c2' : 'hl', fill: j === 0 && mu !== 1 ? 'c2' : 'hl', fo: 1, w: 1, layer: 'over' })); });
          };
          side(); st.drawPh(st.ph ?? 0);
        },
      });
      if (!st.__v3 && !st.flat) side();
    },
  };
})();
