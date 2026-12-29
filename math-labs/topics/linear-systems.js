'use strict';
(() => {
  const L = window.Lab, T = L.T, clamp = L.clamp, tx = String.raw;
  const D = (window.LabDefs = window.LabDefs || {});
  const nt = (x, d = 3) => (Math.abs(x) < 0.5 * 10 ** -d ? (0).toFixed(d) : x.toFixed(d));
  const add = (a, b) => a.map((x, i) => x + b[i]), sub = (a, b) => a.map((x, i) => x - b[i]), mul = (a, s) => a.map((x) => x * s), dot = (a, b) => a.reduce((t, x, i) => t + x * b[i], 0);
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = (a) => Math.sqrt(dot(a, a));

  /* ================= models ================= */
  // exact fractions [p, q] with q > 0
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const fr = (p, q = 1) => { if (q < 0) { p = -p; q = -q; } const g = gcd(p, q); return [p / g || 0, q / g]; };
  const fsub = (a, b) => fr(a[0] * b[1] - b[0] * a[1], a[1] * b[1]), fmul = (a, b) => fr(a[0] * b[0], a[1] * b[1]), fdiv = (a, b) => fr(a[0] * b[1], a[1] * b[0]), val = (a) => a[0] / a[1];
  const table = (rows) => rows.map((r) => r.map((x) => (Array.isArray(x) ? x : Number.isInteger(x) ? fr(x) : fr(Math.round(x * 2), 2))));
  // every step of the reduction to reduced row echelon form. The last column holds the right sides.
  function reduce(M0) {
    let M = table(M0); const m = M.length, n = M[0].length, steps = [{ M, op: null, piv: [] }], piv = []; let r = 0;
    const push = (op, row) => steps.push({ M: M.map((q) => q.slice()), op, row, piv: piv.map((q) => q.slice()) });
    for (let c = 0; c < n && r < m; c++) {
      const k = M.findIndex((q, i) => i >= r && q[c][0] !== 0); if (k < 0) continue; M = M.map((q) => q.slice());
      if (k !== r) { [M[k], M[r]] = [M[r], M[k]]; push({ t: 'swap', a: k, b: r }, r); }
      piv.push([r, c]);
      if (val(M[r][c]) !== 1) { const f = M[r][c]; M[r] = M[r].map((x) => fdiv(x, f)); push({ t: 'div', a: r, f }, r); }
      for (let i = 0; i < m; i++) if (i !== r && M[i][c][0] !== 0) { const f = M[i][c]; M[i] = M[i].map((x, j) => fsub(x, fmul(f, M[r][j]))); push({ t: 'sub', a: i, b: r, f }, i); }
      steps.at(-1).piv = piv.map((q) => q.slice()); r++;
    }
    return { steps, piv, rank: piv.filter((q) => q[1] < n - 1).length, consistent: !piv.some((q) => q[1] === n - 1), n: n - 1 };
  }
  const SYS = [
    { M: [[0, 2, 1, 7], [1, 1, 1, 6], [2, 3, -1, 5]], v: ['x', 'y', 'z'] },
    { M: [[3, 0, -1, 0, 0], [8, 0, 0, -2, 0], [0, 2, -2, -1, 0]], v: ['x_1', 'x_2', 'x_3', 'x_4'] },
    { M: [[1, -1, 0, 0, 100], [0, 1, -1, 0, -50], [0, 0, 1, -1, 120], [-1, 0, 0, 1, -170]], v: ['x_1', 'x_2', 'x_3', 'x_4'] },
    { M: [[1, 1, 1, 2], [1, -1, 1, 0], [2, 0, 2, 3]], v: ['x', 'y', 'z'] },
  ];
  // the three planes: rows [a1, a2, a3, d], and the swings that make them square to the axes: [row, minus factor times, row]
  const planes = (dep, d) => [[1, 1, 1, 1], [1, -1, 2, -2], dep ? [2, 0, 3, d] : [2, 1, -1, d]];
  function swings(P) {
    const A = P.map((r) => r.slice()), out = [], go = (i, j, c) => { const m = A[i][c] / A[j][c]; if (Math.abs(m) < 1e-12) return; out.push([i, m, j]); A[i] = A[i].map((x, k) => (Math.abs(x - m * A[j][k]) < 1e-12 ? 0 : x - m * A[j][k])); };
    go(1, 0, 0); go(2, 0, 0); go(2, 1, 1); if (Math.abs(A[2][2]) > 1e-9) { go(1, 2, 2); go(0, 2, 2); } go(0, 1, 1); return out;
  }
  function planesAt(P, k) { // k may lie between two whole steps: the sheet is then part of the way round
    const S = swings(P); let A = P.map((r) => r.slice()); for (let i = 0; i < S.length && k > 1e-9; i++, k -= 1) { const [a, m, b] = S[i], t = Math.min(1, k); A = A.map((r, j) => (j === a ? r.map((x, q) => { const y = x - t * m * A[b][q]; return Math.abs(y) < 1e-12 ? 0 : y; }) : r)); } return A;
  }
  const det3 = (a, b, c) => dot(a, cross(b, c));
  function meet3(A) { const [a, b, c] = A.map((r) => r.slice(0, 3)), D0 = det3(a, b, c); if (Math.abs(D0) < 1e-9) return null; return mul(add(add(mul(cross(b, c), A[0][3]), mul(cross(c, a), A[1][3])), mul(cross(a, b), A[2][3])), 1 / D0); }
  function meet2(p, q) { const a = p.slice(0, 3), b = q.slice(0, 3), u = cross(a, b), w = dot(u, u); if (w < 1e-9) return null; return { p: mul(add(mul(cross(b, u), p[3]), mul(cross(u, a), q[3])), 1 / w), u: mul(u, 1 / Math.sqrt(w)) }; }
  // corners, in order, of the part of a x + b y + c z = d inside the cube |x|, |y|, |z| <= R
  function sheet(P, R) {
    const nn = P.slice(0, 3); if (norm(nn) < 1e-9) return []; const pts = [];
    for (let ax = 0; ax < 3; ax++) for (const s of [-1, 1]) for (const t of [-1, 1]) { const [u, w] = [0, 1, 2].filter((i) => i !== ax); if (Math.abs(nn[ax]) < 1e-9) continue; const q = [0, 0, 0]; q[u] = s * R; q[w] = t * R; q[ax] = (P[3] - nn[u] * q[u] - nn[w] * q[w]) / nn[ax]; if (Math.abs(q[ax]) <= R + 1e-9 && !pts.some((o) => norm(sub(o, q)) < 1e-6)) pts.push(q); }
    if (pts.length < 3) return []; const c = mul(pts.reduce(add), 1 / pts.length), e1 = sub(pts[0], c), e2 = cross(nn, e1); return pts.sort((a, b) => Math.atan2(dot(sub(a, c), e2) / norm(e2), dot(sub(a, c), e1) / norm(e1)) - Math.atan2(dot(sub(b, c), e2) / norm(e2), dot(sub(b, c), e1) / norm(e1)));
  }
  function clipLine(l, R) { let a = -99, b = 99; for (let i = 0; i < 3; i++) { if (Math.abs(l.u[i]) < 1e-12) { if (Math.abs(l.p[i]) > R) return null; continue; } const s = (-R - l.p[i]) / l.u[i], t = (R - l.p[i]) / l.u[i]; a = Math.max(a, Math.min(s, t)); b = Math.min(b, Math.max(s, t)); } return a < b ? [add(l.p, mul(l.u, a)), add(l.p, mul(l.u, b))] : null; }
  // three arrows: a3 = -a1/2 + a2/2 + q n
  const A1 = [1.4, 0, 0], A2 = [0.4, 1.4, 0], N = [0, 0, 1];
  const a3 = (q) => add(add(mul(A1, -0.5), mul(A2, 0.5)), mul(N, q));
  function weights(q, b, t = 0) { // null when the target cannot be reached; t is the free amount of a3 when q = 0
    const x3 = Math.abs(q) > 1e-9 ? b[2] / q : Math.abs(b[2]) < 1e-9 ? t : null; if (x3 === null) return null; const r = sub(b, mul(a3(q), x3)), x2 = r[1] / 1.4; return [(r[0] - 0.4 * x2) / 1.4, x2, x3];
  }
  (window.LabModels = window.LabModels || {})['linear-systems'] = { fr, val, reduce, SYS, planes, swings, planesAt, meet3, meet2, sheet, clipLine, A1, A2, a3, weights, det3 };

  /* ================= shared drawing ================= */
  const isFlat = () => /[?&]flat\b/.test(location.search);
  const ftex = (a) => (a[1] === 1 ? String(a[0]) : `${a[0] < 0 ? '-' : ''}\\tfrac{${Math.abs(a[0])}}{${a[1]}}`);
  const dtex = (x) => { const s = Number(x.toFixed(2)); return String(s === 0 ? 0 : s); };
  function frame(ctx) {
    const st = ctx.state; if (st.frame && st.frame.isConnected) return;
    ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host);
    st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame); st.ah = L.h('div', '', st.frame);
    const row = L.h('div', 'lab-row', st.frame), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
    st.cap2 = L.h('p', 'lab-cap', c1); st.g2 = L.h('div', '', c1); st.cap3 = L.h('p', 'lab-cap', c2); st.g3 = L.h('div', '', c2);
    st.leg = L.h('div', '', st.frame);
  }
  /* the table as a figure: cells are TeX strings, the last column is the right side */
  function drawTable(host, cells, o = {}) {
    const m = cells.length, n = cells[0].length, f = L.fig(host, { x: [-0.75, n + 0.15], y: [-m - 0.1, o.heads ? 0.75 : 0.15], axes: false, grid: false, aspect: Math.min(0.95, (m + 0.9) / (n + 0.9) * 0.82), maxH: o.maxH ?? 330 });
    if (o.row !== undefined && o.row !== null) f.rect(0, -o.row - 1, n, 1, { c: 'hl', fill: 'hl', fo: 0.13, nostroke: true, layer: 'under' });
    for (const [i, j] of o.piv || []) f.rect(j + 0.1, -i - 0.9, 0.8, 0.8, { c: 'hl', fill: 'hl', fo: 0.3, w: 2, rx: 6 });
    f.seg([n - 1, 0.02], [n - 1, -m - 0.02], { c: 'ink', w: 1.6 });
    for (const [x, d] of [[0, 1], [n, -1]]) f.line([[x + 0.1 * d, 0.02], [x, 0.02], [x, -m - 0.02], [x + 0.1 * d, -m - 0.02]], { c: 'ink', w: 1.8 });
    cells.forEach((r, i) => { f.text(-0.38, -i - 0.5, `\\(R_${i + 1}\\)`, { dy: 5, small: true, c: o.colors ? o.colors[i] : 'muted' }); r.forEach((s, j) => f.text(j + 0.5, -i - 0.5, `\\(${s}\\)`, { dy: 6, c: o.colors && s !== '0' ? o.colors[i] : s === '0' ? 'muted' : undefined })); });
    (o.heads || []).forEach((s, j) => f.text(j + 0.5, 0.32, `\\(${s}\\)`, { dy: 4, small: true, c: 'muted' }));
    return f;
  }
  function rods(S, max, mat, k = 12) {
    const TH = S.THREE, im = new TH.InstancedMesh(new TH.CylinderGeometry(1, 1, 1, k), mat, max), M = new TH.Matrix4(), q = new TH.Quaternion(), up = new TH.Vector3(0, 1, 0), d = new TH.Vector3(), c = new TH.Vector3(), sc = new TH.Vector3();
    im.castShadow = true; im.frustumCulled = false;
    im.lay = (list) => { im.count = Math.min(max, list.length); for (let i = 0; i < im.count; i++) { const [a, b, r] = list[i]; d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const l = d.length() || 1e-6; c.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); q.setFromUnitVectors(up, d.divideScalar(l)); M.compose(c, q, sc.set(r, l, r)); im.setMatrixAt(i, M); } im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere?.(); S.invalidate(); };
    S.add(im); return im;
  }
  // a flat polygon with a little thickness, rebuilt when its corners change
  function pane(S, mat) {
    const TH = S.THREE, m = new TH.Mesh(new TH.BufferGeometry(), mat); m.castShadow = false; m.frustumCulled = false;
    m.lay = (P, nrm) => { m.visible = P.length > 2; if (!m.visible) return; const n = mul(nrm, 0.016 / norm(nrm)), pos = [], k = P.length; for (const s of [1, -1]) for (const p of P) pos.push(...add(p, mul(n, s))); const idx = []; for (let i = 1; i + 1 < k; i++) idx.push(0, i, i + 1, k, k + i + 1, k + i); for (let i = 0; i < k; i++) { const j = (i + 1) % k; idx.push(i, k + i, j, j, k + i, k + j); } const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setIndex(idx); const h = g.toNonIndexed(); h.computeVertexNormals(); m.geometry.dispose(); m.geometry = h; };
    S.add(m); return m;
  }
  const opTex = (o) => (o.t === 'swap' ? tx`R_${o.a + 1}\leftrightarrow R_${o.b + 1}` : o.t === 'div' ? tx`R_${o.a + 1}\to R_${o.a + 1}\,/\,${o.f[0] < 0 || o.f[1] !== 1 ? `(${ftex(o.f)})` : ftex(o.f)}` : (() => { const p = o.f[0] < 0 ? '+' : '-', k = ftex([Math.abs(o.f[0]), o.f[1]]); return tx`R_${o.a + 1}\to R_${o.a + 1}${p}${k === '1' ? '' : k + '\\,'}R_${o.b + 1}`; })());

  /* ================= 1. three planes (3D) ================= */
  const RC = 2.4, PC = ['c1', 'c2', 'c3'];
  D['ls-planes'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, dep = Math.round(v.dep), d = clamp(v.d, -4, 6), P = planes(dep, d), sw = swings(P), K = sw.length;
      frame(ctx); st.k = clamp(v.k, 0, K); const phone = (ctx.host.clientWidth || 900) < 560;
      (st.capA = () => { const flat = st.flat || isFlat(); L.setText(st.cap1, T(tx`The three equations as sheets inside a cube.${flat ? '' : ' Drag to look round.'} ${dep ? 'The dark rods are the lines where two sheets meet; a gold rod is a line of solutions.' : 'Two sheets meet along each dark rod, and all three meet at the gold ball.'}`, tx`3 つの式を立方体の中の板として描いた図です。${flat ? '' : 'ドラッグで見回せます。'}${dep ? '濃い色の棒は 2 枚の板が交わる直線、金色の棒は解の直線です。' : '濃い色の棒は 2 枚の板が交わる直線で、3 枚は金色の玉で交わります。'}`)); })();
      L.setText(st.cap2, T('The table of numbers at this step. The row in gold is the one that has just been changed.', 'この段階の数の表です。金色の行が、いま変えた行です。'));
      L.setText(st.cap3, T('The same rows written as equations.', '同じ行を式で書いたものです。'));
      const eq = (r) => { const t = ['x', 'y', 'z'].map((s, i) => [r[i], s]).filter(([c]) => Math.abs(c) > 1e-9); if (!t.length) return `0=${dtex(r[3])}`; return t.map(([c, s], i) => { const a = Math.abs(c), k = Math.abs(a - 1) < 1e-9 ? '' : dtex(a); return (c < 0 ? '-' : i ? '+' : '') + k + s; }).join('') + `=${dtex(r[3])}`; };
      const side = () => {
        const j = Math.floor(st.k + 1e-6), A = planesAt(P, j), row = j ? sw[j - 1][0] : null; st.g2.replaceChildren(); st.g3.replaceChildren();
        drawTable(st.g2, A.map((r) => r.map(dtex)), { row, colors: PC, heads: ['x', 'y', 'z', ''] });
        const f = L.fig(st.g3, { x: [0, 4], y: [-3.4, 0.4], axes: false, grid: false, aspect: 0.62, maxH: 330 }); A.forEach((r, i) => { if (row === i) f.rect(0.05, -i - 0.95, 3.9, 0.9, { c: 'hl', fill: 'hl', fo: 0.13, nostroke: true, layer: 'under' }); f.text(0.3, -i - 0.5, `\\(${eq(r)}\\)`, { anchor: 'start', dy: 6, c: PC[i] }); });
        const X = meet3(A), op = j ? sw[j - 1] : null, bad = dep && Math.abs(d + 1) > 1e-9;
        ctx.readout([
          { k: T('step', '段階'), v: `\\(${j}/${K}\\)` },
          { k: T('last move', '直前の操作'), v: op ? `\\(${tx`R_${op[0] + 1}\to R_${op[0] + 1}${op[1] < 0 ? '+' : '-'}${Math.abs(Math.abs(op[1]) - 1) < 1e-9 ? '' : dtex(Math.abs(op[1])) + '\\,'}R_${op[2] + 1}`}\\)` : T('none yet', 'まだなし') },
          { k: T('common points', '共通の点'), v: X ? `\\((${X.map((q) => dtex(q)).join(',\\,')})\\)` : bad ? T('none', 'なし') : T('a whole line', '直線全体'), tone: bad ? 'warn' : 'key' },
          { k: T('rank, the number of pivots', '階数（ピボットの数）'), v: `\\(${dep ? 2 : 3}\\)` },
        ], X && X.some((q) => Math.abs(q) > RC) ? T('The common point lies outside the cube that is drawn.', '共通の点は、描いている立方体の外にあります。')
          : dep ? bad ? T(tx`The left sides add up but the right sides do not: \(1+(-2)=-1\), not \(${dtex(d)}\). The third sheet is parallel to the line where the first two meet.`, tx`左辺は足し算が合いますが、右辺は合いません。\(1+(-2)=-1\) で、\(${dtex(d)}\) ではないからです。3 枚目の板は、初めの 2 枚が交わる直線と平行です。`) : T('The third equation says nothing new, so its row ends as zeros and a whole line of points is left.', '3 番目の式は新しいことを何も言っていないので、行はすべて 0 になり、直線全体が残ります。')
            : j === K ? T('Every sheet is square to an axis, and the point can be read off.', 'どの板も軸に垂直になり、点の座標が読み取れます。') : T('The sheets swing, and the point where all three meet stays put.', '板は回りますが、3 枚が交わる点は動きません。'));
      };
      const geo = () => { const A = planesAt(P, st.k), X = meet3(A), ln = [[0, 1], [0, 2], [1, 2]].map(([i, j]) => { const l = meet2(A[i], A[j]); return l && clipLine(l, RC); }).filter(Boolean), sol = dep && Math.abs(d + 1) < 1e-9 ? (() => { const l = meet2(A[0], A[1]); return l && clipLine(l, RC); })() : null; return { A, X: X && X.every((q) => Math.abs(q) <= RC) ? X : null, ln, sol }; };
      const apply = () => { const S = st.S3; if (!S || st.flat) return; const { A, X, ln, sol } = geo(); A.forEach((r, i) => { const Q = sheet(r, RC); st.pn[i].lay(Q, r.slice(0, 3)); st.ed[i].update(Q.length ? Q.map((q, j) => [q, Q[(j + 1) % Q.length]]) : []); if (Q.length) { const c = Q.reduce((a, b) => (b[2] + 0.4 * b[0] > a[2] + 0.4 * a[0] ? b : a)); st.nm[i].set(mul(c, 1.03)).show(true); } else st.nm[i].show(false); }); st.rd.lay(sol ? [] : ln.map(([a, b]) => [a, b, 0.018])); st.gs.lay(sol ? [[sol[0], sol[1], 0.045]] : []); st.ball.visible = !!X; if (X) st.ball.at(X); S.invalidate(); };
      const Q3 = (p) => [p[0] * 0.9 + p[1] * 0.42, p[2] * 0.95 + p[1] * 0.3 - p[0] * 0.14];
      const drawFlat = () => { st.v3.replaceChildren(); const { A, X, ln, sol } = geo(), f = L.fig(st.v3, { x: [-3.4, 3.4], y: [-3.5, 3.5], equal: true, axes: false, grid: false, maxH: 460 }); A.forEach((r, i) => { const Q = sheet(r, RC); if (Q.length) f.poly(Q.map(Q3), { c: PC[i], fill: PC[i], fo: 0.2, w: 1.8 }); }); if (sol) f.seg(Q3(sol[0]), Q3(sol[1]), { c: 'hl', w: 5 }); else for (const l of ln) f.seg(Q3(l[0]), Q3(l[1]), { c: 'ink', w: 1.8 }); if (X) f.dot(...Q3(X), { c: 'hl', r: 7.5 }); };
      const show = () => { side(); if (st.flat) drawFlat(); else apply(); };
      st.anim?.stop(); st.ah.replaceChildren();
      st.anim = L.animator(st.ah, (dt, t, lab) => { if (dt > 0 || t > 0) { const u = Math.min(K, t / 1.6), j = Math.floor(u), w = u - j; st.k = Math.min(K, j + (w < 0.7 ? 0.5 - 0.5 * Math.cos((Math.PI * w) / 0.7) : 1)); ctx.set('k', st.k, true); show(); } lab.textContent = T(`step ${Math.floor(st.k + 1e-6)} of ${K}`, `段階 ${Math.floor(st.k + 1e-6)} / ${K}`); return t < 1.6 * K; }, { autoplay: false, once: true, duration: 1.6 * 6, playLabel: T('Eliminate', '消去する') });
      st.leg.replaceChildren(); L.legend(st.leg, [...PC.map((c, i) => ({ c, kind: 'fill', label: T(`equation ${i + 1}`, `${i + 1} 番目の式`) })), { c: 'hl', kind: 'dot', label: T('common points', '共通の点') }]);
      side();
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 1 : 0.64, maxH: 560, camera: phone ? [5.6, -13.4, 5.8] : [5.2, -12.3, 5.6], target: [0, 0, -0.12], fov: 32, shadows: false,
        label: T('Three translucent planes in a cube, meeting at a gold ball. Drag to rotate.', '立方体の中の 3 枚の半透明な平面。金色の玉で交わります。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; st.S3 = S; const c = [-RC, RC], e = []; for (const a of c) for (const b of c) e.push([[a, b, -RC], [a, b, RC]], [[a, -RC, b], [a, RC, b]], [[-RC, a, b], [RC, a, b]]); S.lines(e, { c: 'muted', opacity: 0.55, w: 1.2 });
          st.pn = PC.map((k) => pane(S, S.mat(k, { opacity: 0.42, rough: 0.35, coat: 0.3 }))); st.ed = PC.map((k) => S.lines([], { c: k, opacity: 1, w: 2.4 })); st.nm = PC.map((k, i) => S.label(`\\(R_${i + 1}\\)`, [0, 0, 0], { c: k }));
          st.rd = rods(S, 3, S.mat('ink', { rough: 0.5, coat: 0.1 })); st.gs = rods(S, 1, S.mat('hl', { rough: 0.25, glow: 0.35 }), 18); st.ball = S.sphere([0, 0, 0], 0.13, { c: 'hl', glow: 0.35 });
          S.axes({ len: RC + 0.35, r: 0.012, negFrac: RC / (RC + 0.35) });
        },
        update() { apply(); }, fallback() { st.flat = true; st.capA(); drawFlat(); },
      });
    },
  };

  /* ================= 2. the table (2D) ================= */
  const STORY = [
    [tx`Three equations with one answer. The first row starts with a zero, so two rows have to change places first.`, tx`答えが 1 つの 3 つの式です。1 行目が \(0\) で始まるので、まず 2 つの行を入れ替えます。`],
    [tx`\(x_1\,\mathrm{C_3H_8}+x_2\,\mathrm{O_2}\to x_3\,\mathrm{CO_2}+x_4\,\mathrm{H_2O}\). One row for each kind of atom: carbon, hydrogen, oxygen.`, tx`\(x_1\,\mathrm{C_3H_8}+x_2\,\mathrm{O_2}\to x_3\,\mathrm{CO_2}+x_4\,\mathrm{H_2O}\)。炭素、水素、酸素の原子ごとに 1 行です。`],
    [tx`Four one-way streets round a block, in cars per hour. At each corner the cars that arrive must also leave.`, tx`街区を囲む 4 本の一方通行の道で、単位は 1 時間あたりの台数です。どの角でも、入った車は必ず出ていきます。`],
    [tx`The left side of the third equation is the sum of the other two, but the right side is not.`, tx`3 番目の式の左辺はほかの 2 つの和ですが、右辺は和になっていません。`]];
  D['ls-reduce'] = {
    render(ctx, v) {
      const s = clamp(Math.round(v.sys), 0, 3), R = reduce(SYS[s].M), K = R.steps.length - 1, k = clamp(Math.round(v.k), 0, K), S = R.steps[k], nx = R.steps[k + 1], names = SYS[s].v;
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(...STORY[s])); drawTable(c1, S.M.map((r) => r.map(ftex)), { row: S.row, piv: S.piv.filter((q) => q[1] < R.n || !R.consistent), heads: [...names, ''], maxH: 380 });
      const nav = L.h('div', 'lab-anim', c1); for (const [lab, dk] of [[T('Back', '戻る'), -1], [T('Next step', '次の段階'), 1]]) { const b = L.h('button', 'lab-play', nav, lab); b.type = 'button'; b.disabled = k + dk < 0 || k + dk > K; b.addEventListener('click', () => ctx.set('k', k + dk)); }
      L.setText(L.h('p', 'lab-cap', c2), T('Every move so far. The one in gold led to the table shown.', 'これまでの操作です。金色の操作で、いま見えている表になりました。'));
      const f = L.fig(c2, { x: [0, 6], y: [-Math.max(7, K) - 0.6, 0.4], axes: false, grid: false, aspect: 0.95, maxH: 380 });
      R.steps.slice(1).forEach((q, i) => { const y = -i - 0.45, on = i + 1 === k; if (on) f.rect(0.1, y - 0.42, 5.8, 0.84, { c: 'hl', fill: 'hl', fo: 0.2, nostroke: true, layer: 'under' }); f.text(0.55, y, String(i + 1), { dy: 4, small: true, c: 'muted' }); f.text(1.1, y, `\\(${opTex(q.op)}\\)`, { anchor: 'start', dy: 5, small: true, c: i + 1 <= k ? undefined : 'muted' }); });
      const done = k === K, F = R.steps[K].M, free = names.map((_, j) => j).filter((j) => !R.piv.some((q) => q[1] === j));
      const sol = R.piv.filter((q) => q[1] < R.n).map(([i, j]) => { let t = ''; const b = F[i][R.n]; if (b[0] || !free.some((q) => F[i][q][0])) t = ftex(b); for (const q of free) { const a = F[i][q]; if (!a[0]) continue; const c = [-a[0], a[1]], m = ftex([Math.abs(c[0]), c[1]]); t += (c[0] < 0 ? '-' : t ? '+' : '') + (m === '1' ? '' : m) + names[q]; } return `${names[j]}=${t}`; });
      ctx.readout([
        { k: T('step', '段階'), v: `\\(${k}/${K}\\)` },
        { k: T('pivots found', '見つかったピボット'), v: `\\(${S.piv.filter((q) => q[1] < R.n).length}\\)`, tone: 'key' },
        { k: T('unknowns', '未知数'), v: `\\(${R.n}\\)` },
        ...(done ? [{ k: T('free unknowns', '自由な未知数'), v: R.consistent ? free.length ? `\\(${free.map((j) => names[j]).join(',')}\\)` : T('none', 'なし') : T('no solution', '解なし'), tone: R.consistent ? 'good' : 'warn' }, ...(R.consistent ? [{ k: T('solution', '解'), v: `\\(${sol.join(',\\ ')}\\)`, tone: 'key' }] : [])] : [{ k: T('next move', '次の操作'), v: `\\(${opTex(nx.op)}\\)` }]),
      ], !done ? T('Each move changes one row, or swaps two, and can be undone.', 'どの操作も 1 つの行を変えるか 2 つの行を入れ替えるだけで、元に戻せます。') : [
        T('Three pivots for three unknowns: the solution is unique.', '未知数 3 つにピボット 3 つなので、解はただ 1 つです。'),
        T(tx`With \(x_4=4\) the numbers become whole: \(\mathrm{C_3H_8}+5\,\mathrm{O_2}\to3\,\mathrm{CO_2}+4\,\mathrm{H_2O}\).`, tx`\(x_4=4\) とすると整数になります：\(\mathrm{C_3H_8}+5\,\mathrm{O_2}\to3\,\mathrm{CO_2}+4\,\mathrm{H_2O}\)。`),
        T(tx`One row became \(0=0\): the fourth corner repeats the other three. The free unknown is the traffic that just goes round and round.`, tx`1 つの行が \(0=0\) になりました。4 つ目の角は、ほかの 3 つの角の繰り返しです。自由な未知数は、ぐるぐる回り続ける車の台数です。`),
        T(tx`The last row reads \(0=1\). No numbers can satisfy it, so there is no solution.`, tx`最後の行は \(0=1\) です。これを満たす数はないので、解はありません。`)][s]);
    },
  };

  /* ================= 3. three arrows (3D) ================= */
  D['ls-columns'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, q = Math.abs(v.q) < 1e-6 ? 0 : clamp(v.q, -1.2, 1.2), b = [v.b1, v.b2, v.b3].map((x) => (Math.abs(x) < 1e-6 ? 0 : x)), A3 = a3(q), x = weights(q, b), phone = (ctx.host.clientWidth || 900) < 560;
      frame(ctx); st.ah.replaceChildren(); const far = x && Math.max(...x.map(Math.abs)) > 3.2;
      (st.capA = () => { const flat = st.flat || isFlat(); L.setText(st.cap1, T(tx`The three columns as arrows from one point. ${flat ? '' : 'Drag the gold ball, the target. '}The pale path uses \(x_1\) of the first, then \(x_2\) of the second, then \(x_3\) of the third.${far ? ' Now it is so long that it leaves the picture, so it is not drawn.' : ''}`, tx`3 つの列を 1 点から出る矢印で描いた図です。${flat ? '' : '目標の金色の玉をドラッグできます。'}淡い色の道は、1 本目を \(x_1\)、2 本目を \(x_2\)、3 本目を \(x_3\) だけ使って進みます。${far ? 'いまは長すぎて図からはみ出すので、描いていません。' : ''}`)); })();
      L.setText(st.cap2, T('How much of each arrow is needed. Bars longer than the frame are cut off.', 'それぞれの矢印の必要な量です。枠より長い棒は切れています。'));
      L.setText(st.cap3, T(tx`The amount \(x_3=b_3/q\) for this target as the third arrow sinks into the plane. Drag the point.`, tx`3 本目の矢印が平面へ沈むにつれて、この目標に必要な量 \(x_3=b_3/q\) がどう変わるかを示します。点をドラッグできます。`));
      st.g2.replaceChildren(); st.g3.replaceChildren();
      { const M = 4, f = L.fig(st.g2, { x: [0, 3], y: [-M, M], aspect: 0.8, maxH: 320, ticksX: [], ylabel: T('amount', '量') }); f.hline(0, { c: 'muted', w: 1.2, dash: false }); if (x) x.forEach((w, i) => { const h = clamp(w, -M, M); f.rect(i + 0.25, 0, 0.5, h, { c: PC[i], fill: PC[i], fo: 0.55, w: 1.6 }); f.text(i + 0.5, clamp(h, -M + 0.8, M - 0.8), `\\(${nt(w, 2)}\\)`, { dy: h >= 0 ? -8 : 18, small: true, c: PC[i] }); }); else f.text(1.5, 0.6, T('cannot be reached', '届きません')); L.seq(3, (i) => f.text(i + 0.5, -M, `\\(x_${i + 1}\\)`, { dy: -8, small: true, c: PC[i], layer: 'main' })); }
      { const f = L.fig(st.g3, { x: [-1.25, 1.25], y: [-12, 12], aspect: 0.8, maxH: 320, xlabel: tx`\(q\)`, ylabel: tx`\(x_3\)` }); for (const g of [[-1.25, -0.004], [0.004, 1.25]]) f.line(L.sample(g[0], g[1], 400, (u) => [u, b[2] / u]).filter((p) => Math.abs(p[1]) < 14), { c: 'c3', w: 2.6 }); f.vline(0, { c: 'muted', w: 1.4 }); f.handle(q, x ? clamp(x[2], -11.5, 11.5) : 0, { c: 'hl', r: 8, label: 'q', onDrag: (u) => ctx.set('q', u) }); }
      st.leg.replaceChildren(); L.legend(st.leg, [...PC.map((c, i) => ({ c, label: `\\(a_${i + 1}\\)` })), { c: 'hl', kind: 'dot', label: T(tx`the target \(b\)`, tx`目標 \(b\)`) }]);
      const dt = det3(A1, A2, A3), S0 = x && Math.max(...x.map(Math.abs));
      ctx.readout([
        { k: T('rank', '階数'), v: `\\(${q ? 3 : 2}\\)`, tone: 'key' },
        { k: tx`\((x_1,x_2,x_3)\)`, v: x ? `\\((${x.map((w) => nt(w, 3)).join(',\\,')})\\)` : T('none', 'なし'), tone: x ? 'key' : 'warn' },
        { k: T('volume spanned by the arrows', '矢印が張る体積'), v: `\\(${nt(Math.abs(dt), 3)}\\)` },
        { k: T(tx`change of \(x_3\) if \(b_3\) is off by \(0.01\)`, tx`\(b_3\) が \(0.01\) ずれたときの \(x_3\) の変化`), v: q ? `\\(${nt(0.01 / Math.abs(q), 3)}\\)` : tx`\(\infty\)` },
      ], !q ? x ? T(tx`The target lies on the plane. This is one way of many: add any multiple of \((\tfrac12,-\tfrac12,1)\) to the amounts.`, tx`目標は平面の上にあります。これは無数の方法の 1 つです。量に \((\tfrac12,-\tfrac12,1)\) の何倍を足してもかまいません。`) : T(tx`The arrows lie in one plane and the target is \(${nt(Math.abs(b[2]), 2)}\) away from it: no solution.`, tx`矢印は 1 つの平面にのっていて、目標はそこから \(${nt(Math.abs(b[2]), 2)}\) 離れています。解はありません。`)
        : S0 > 4 ? T('Still exactly one answer, but it is made of large amounts that nearly cancel.', '答えはまだちょうど 1 つですが、ほとんど打ち消し合う大きな量でできています。') : T('The arrows do not lie in one plane, so every target is reached in exactly one way.', '矢印が 1 つの平面にのっていないので、どの目標にもちょうど 1 通りの方法で届きます。'));
      const path = x && !far ? (() => { const p1 = mul(A1, x[0]), p2 = add(p1, mul(A2, x[1])); return [[0, 0, 0], p1, p2, b]; })() : null;
      const Q3 = (p) => [p[0] * 0.95 + p[1] * 0.42, p[2] * 0.95 + p[1] * 0.36 - p[0] * 0.1];
      const drawFlat = () => { st.v3.replaceChildren(); const f = L.fig(st.v3, { x: [-3, 3], y: [-1.9, 2.1], equal: true, axes: false, grid: false, maxH: 440 }); f.poly([[-2, -2, 0], [2, -2, 0], [2, 2, 0], [-2, 2, 0]].map(Q3), { c: 'muted', fill: 'muted', fo: 0.12, w: 1 }); if (path) path.slice(1).forEach((p, i) => f.seg(Q3(path[i]), Q3(p), { c: PC[i], w: 7, op: 0.35 })); f.seg(Q3(b), Q3([b[0], b[1], 0]), { c: 'muted', w: 1.2, dash: '4 4' }); [A1, A2, A3].forEach((a, i) => { f.arrow([0, 0], Q3(a), { c: PC[i], w: 3.4 }); }); f.dot(...Q3(b), { c: 'hl', r: 8 }); };
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.95 : 0.6, maxH: 540, camera: phone ? [2.6, -9.2, 4.8] : [2.1, -6.4, 3.4], target: [0.0, 0, 0.25], fov: 32,
        label: T('Three arrows and a gold target in space, with the path that reaches it. Drag to rotate; drag the gold ball.', '空間の 3 本の矢印と金色の目標、そしてそこへ届く道の 3D 図。ドラッグで回転、金色の玉もドラッグできます。'),
        init(S) {
          st.flat = false; st.S3 = S; const g = []; for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const p = add(mul(A1, i / 2), mul(A2, j / 2)); for (const e of [A1, A2]) { const r = add(p, mul(e, 0.5)); if ([p, r].every((w) => Math.abs(w[0]) <= 2.2 && Math.abs(w[1]) <= 1.7)) g.push([p, r]); } }
          const TH = S.THREE, pl = new TH.Mesh(new TH.BoxGeometry(4.5, 3.6, 0.014), S.mat(S.dark ? '#5b5850' : '#d9d4c8', { opacity: 0.55, rough: 0.8, coat: 0.1 })); S.add(pl); S.lines(g.map(([a, c]) => [[a[0], a[1], 0.012], [c[0], c[1], 0.012]]), { c: 'muted', opacity: 0.6, w: 1.1 });
          st.ar = [A1, A2, [0, 0, 1]].map((a, i) => S.arrow([0, 0, 0], a, { c: PC[i], r: 0.034 })); st.nm = [A1, A2, [0, 0, 1]].map((a, i) => S.label(`\\(a_${i + 1}\\)`, a, { c: PC[i] })); st.pt = PC.map((c) => rods(S, 1, S.mat(c, { opacity: 0.42, rough: 0.6 }), 18)); st.dr = S.lines([], { c: 'muted', opacity: 0.9, w: 1.4 });
          st.bh = S.handle(b, { c: 'hl', r: 0.09, facing: true, onDrag: (w) => { const sn = (z, r) => clamp(Math.round(z * 20) / 20, -r, r), n = [sn(w.x, 1.5), sn(w.y, 1.5), sn(w.z, 1.2)]; ctx.set('b1', n[0], true); ctx.set('b2', n[1], true); ctx.set('b3', n[2]); return n; } }); st.bl = S.label(tx`\(b\)`, b, { c: 'hl' });
        },
        update(S) { st.ar[2].set([0, 0, 0], A3); st.nm[2].set(mul(A3, 1.06)); PC.forEach((_, i) => st.pt[i].lay(path && norm(sub(path[i + 1], path[i])) > 1e-6 ? [[path[i], path[i + 1], 0.06]] : [])); st.bh.at(b); st.bl.set(add(b, [0.05, 0, 0.08])); st.dr.update(Math.abs(b[2]) > 0.02 ? [[b, [b[0], b[1], 0]]] : []); S._floorZ = -1.35; S.fitStage?.(); S.invalidate(); },
        fallback() { st.flat = true; st.capA(); drawFlat(); },
      });
    },
  };
})();
