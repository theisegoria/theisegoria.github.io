'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = window.LabDefs = window.LabDefs || {};
  const tx = String.raw;
  const supN = (n) => String(n).split('').map((d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('');
  const mod = (a, n) => ((a % n) + n) % n;
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const TAU = 2 * Math.PI;
  // Vertex position i of the regular n-gon, vertex 0 at the top, numbered anticlockwise.
  const vpos = (i, n, R = 1) => { const a = Math.PI / 2 + TAU * i / n; return [R * Math.cos(a), R * Math.sin(a)]; };
  // Element r^m s^e of D_n, acting on vertex positions by i -> (e ? -i : i) + m.
  const name = (m, e) => (m === 0 ? (e ? 's' : 'e') : 'r' + (m === 1 ? '' : supN(m)) + (e ? 's' : ''));
  const tname = (m, e) => (m === 0 ? (e ? 's' : 'e') : 'r' + (m === 1 ? '' : `^{${m}}`) + (e ? 's' : ''));   // TeX body
  const tn = (m, e) => tx`\(${tname(m, e)}\)`;
  const rot = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  const flip = ([x, y], s) => [x * Math.cos(Math.PI * s), y];
  const ease = (s) => { s = Math.min(1, Math.max(0, s)); return s < 0.5 ? 2 * s * s : 1 - 2 * (1 - s) ** 2; };

  /* ================= models (pure mathematics, no DOM) ================= */
  // D_n as indices 0..2n-1: i < n is r^i, i >= n is r^(i-n) s; (r^a s^x)(r^b s^y) = r^(a + (-1)^x b) s^(x+y)
  const dih = (n) => {
    const el = (i) => (i < n ? [i, 0] : [i - n, 1]), idx = ([r, e]) => mod(r, n) + (e ? n : 0);
    const mul = (i, j) => { const [a, x] = el(i), [b, y] = el(j); return idx([a + (x ? -b : b), x ^ y]); };
    const inv = (i) => { for (let j = 0; j < 2 * n; j++) if (mul(i, j) === 0) return j; return -1; };
    return { n, order: 2 * n, el, idx, mul, inv };
  };
  const closure = (G, gens) => { const H = [0], seen = new Set([0]); for (let q = 0; q < H.length; q++) for (const g of gens) { const h = G.mul(H[q], g); if (!seen.has(h)) { seen.add(h); H.push(h); } } return H.sort((a, b) => a - b); };
  // the three families of subgroups in the coset experiment: <r^d>, <r^d, s>, <s>
  const subgroup = (G, kind, d) => { const n = G.n, dd = gcd(n, d) || n; return closure(G, kind === 2 ? [n] : kind === 1 ? [dd % n, n] : [dd % n]); };
  const leftCoset = (G, H, g) => H.map((h) => G.mul(g, h)).sort((a, b) => a - b);
  const rightCoset = (G, H, g) => H.map((h) => G.mul(h, g)).sort((a, b) => a - b);
  const cosets = (G, H, side) => { const out = [], done = new Set(); for (let g = 0; g < G.order; g++) if (!done.has(g)) { const c = side === 'right' ? rightCoset(G, H, g) : leftCoset(G, H, g); c.forEach((x) => done.add(x)); out.push(c); } return out; };
  const isNormal = (G, H) => { const S = new Set(H); for (let g = 0; g < G.order; g++) for (const h of H) if (!S.has(G.mul(G.mul(g, h), G.inv(g)))) return false; return true; };
  // homomorphism Z_n -> Z_m, x -> a x mod m; well defined exactly when m divides a n
  const hom = (n, m, a) => {
    const wellDefined = (a * n) % m === 0, phi = (x) => mod(a * x, m);
    const ker = [], im = new Set(); for (let x = 0; x < n; x++) { if (phi(x) === 0) ker.push(x); im.add(phi(x)); }
    return { wellDefined, phi, ker, im: [...im].sort((p, q) => p - q) };
  };
  // rotation groups of the tetrahedron and the cube acting on faces
  const norm = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
  const rotate = (v, ax, th) => { const [x, y, z] = norm(ax), c = Math.cos(th), s = Math.sin(th), d = v[0] * x + v[1] * y + v[2] * z; return [v[0] * c + (y * v[2] - z * v[1]) * s + x * d * (1 - c), v[1] * c + (z * v[0] - x * v[2]) * s + y * d * (1 - c), v[2] * c + (x * v[1] - y * v[0]) * s + z * d * (1 - c)]; };
  const TV = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]];
  const SOLIDS = [
    { name: 'tetrahedron', faces: TV.map((v) => v.map((x) => -x / Math.sqrt(3))), axes: [...TV.map((v) => [v, 3, 'vertex']), [[1, 0, 0], 2, 'edge'], [[0, 1, 0], 2, 'edge'], [[0, 0, 1], 2, 'edge']], order: 12 },
    { name: 'cube', faces: [[0, 0, 1], [1, 0, 0], [0, 1, 0], [0, -1, 0], [-1, 0, 0], [0, 0, -1]],
      axes: [[[0, 0, 1], 4, 'face'], [[1, 0, 0], 4, 'face'], [[0, 1, 0], 4, 'face'], [[1, 1, 1], 3, 'vertex'], [[1, 1, -1], 3, 'vertex'], [[1, -1, 1], 3, 'vertex'], [[-1, 1, 1], 3, 'vertex'],
        [[1, 1, 0], 2, 'edge'], [[1, -1, 0], 2, 'edge'], [[1, 0, 1], 2, 'edge'], [[1, 0, -1], 2, 'edge'], [[0, 1, 1], 2, 'edge'], [[0, 1, -1], 2, 'edge']], order: 24 },
  ];
  const rotation = (si, ai, k) => { const S = SOLIDS[si], A = S.axes[mod(ai, S.axes.length)], ord = A[1], kk = 1 + mod(k - 1, ord - 1); return { axis: norm(A[0]), ord, k: kk, angle: TAU * kk / ord, type: A[2] }; };
  // the permutation of faces: face i is carried to position perm[i]
  const facePerm = (si, ax, th) => { const F = SOLIDS[si].faces; return F.map((f) => { const g = rotate(f, ax, th); let b = 0, bd = Infinity; F.forEach((h, j) => { const d = Math.hypot(g[0] - h[0], g[1] - h[1], g[2] - h[2]); if (d < bd) { bd = d; b = j; } }); return b; }); };
  const cycles = (p) => { const seen = new Set(), out = []; p.forEach((_, i) => { if (seen.has(i)) return; const c = []; let j = i; while (!seen.has(j)) { seen.add(j); c.push(j); j = p[j]; } out.push(c); }); return out; };
  const compose = (p, q) => q.map((x) => p[x]);   // p after q
  function rotGroup(si) {
    const S = SOLIDS[si], gens = S.axes.map((A) => facePerm(si, norm(A[0]), TAU / A[1])), id = S.faces.map((_, i) => i);
    const G = [id], seen = new Set([id.join()]);
    for (let q = 0; q < G.length; q++) for (const g of gens) { const h = compose(g, G[q]); if (!seen.has(h.join())) { seen.add(h.join()); G.push(h); } }
    return G;
  }
  const burnside = (si, c) => { const G = rotGroup(si); return G.reduce((s, g) => s + c ** cycles(g).length, 0) / G.length; };

  window.LabModels = window.LabModels || {};
  window.LabModels['group-theory'] = { mod, gcd, dih, closure, subgroup, leftCoset, rightCoset, cosets, isNormal, hom, SOLIDS, rotation, rotate, facePerm, cycles, compose, rotGroup, burnside };

  // A small asymmetric flag that rides on the polygon, so a reflection is visible even when the outline is not.
  // Element names inside the SVG tables are plain Unicode (like tick labels); keep the page's notation pass off them.
  const fig = (host, o) => { const f = L.fig(host, o); f.svg.setAttribute('data-ig-tex', 'off'); return f; };
  const FLAG = [[0, 0.1], [0, 0.7], [-0.36, 0.57], [0, 0.44]];

  const DUR = 2.8;
  // where the motion is at time t: the first step runs over [0, 1.2], the second over [1.5, 2.7]
  const steps = (t) => [ease(t / 1.2), ease((t - 1.5) / 1.2)];
  const composeCaps = (k) => [
    T(tx`\(r^k\circ s\): reflect first, then rotate ${k} step${k === 1 ? '' : 's'}`, tx`\(r^k\circ s\)：先に反転し、次に ${k} ステップ回転`),
    T(tx`\(s\circ r^k\): rotate ${k} step${k === 1 ? '' : 's'} first, then reflect`, tx`\(s\circ r^k\)：先に ${k} ステップ回転し、次に反転`),
  ];
  // the previous flat figure: two panels, the reflection drawn as a squash through the mirror line
  function composeFlat(host, n, k) {
    const step = TAU / n;
    const row = L.h('div', 'lab-row', host);
    const panels = composeCaps(k).map((cap, i) => {
      const col = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', col), cap);
      const f = fig(col, { axes: false, x: [-1.42, 1.42], y: [-1.36, 1.42], equal: true, maxH: 330 });
      f.poly(L.seq(n + 1, (j) => vpos(j, n)), { c: 'muted', fo: 0.07, w: 1.6, layer: 'under' });
      f.line([[0, -1.3], [0, 1.3]], { c: 'c2', w: 1.3, dash: '6 5', op: 0.8, layer: 'under' });
      f.text(0, -1.3, T('mirror of s', 's の鏡'), { small: true, c: 'c2', dx: 6, dy: -2, anchor: 'start' });
      L.seq(n, (j) => { const q = vpos(j, n, 1.25); f.text(q[0], q[1], String(j), { small: true, c: 'muted', dy: 4, layer: 'under' }); });
      return { f, first: i === 0 ? 's' : 'r' };
    });
    const move = (pt, first, s1, s2) => (first === 's' ? rot(flip(pt, s1), k * step * s2) : flip(rot(pt, k * step * s1), s2));
    return (t) => {
      const [s1, s2] = steps(t);
      panels.forEach(({ f, first }) => {
        f.clear('main'); f.clear('over');
        f.poly(FLAG.map((p) => move(p, first, s1, s2)), { c: 'c4', fo: 0.55, w: 1.4 });
        for (let l = 0; l < n; l++) {
          const q = move(vpos(l, n), first, s1, s2);
          f.dot(q[0], q[1], { c: l === 0 ? 'hl' : 'c1', r: 12 });
          f.text(q[0], q[1], String(l), { c: 'plate', dy: 4.5 }).style.stroke = 'none';
        }
      });
    };
  }
  // one polygon plate in 3D: blue on the front, orange on the back, a teal flag through it and numbered beads at the corners
  function buildStage(S, cx, n) {
    const THREE = S.THREE;
    const outer = new THREE.Group(); outer.position.x = cx; outer.rotation.x = Math.PI / 2;   // local z (the plate normal) faces the viewer
    S.add(outer);
    const inner = new THREE.Group(); outer.add(inner);
    const verts = L.seq(n, (j) => vpos(j, n));
    const shape = new THREE.Shape(); verts.forEach(([x, y], j) => (j ? shape.lineTo(x, y) : shape.moveTo(x, y))); shape.closePath();
    const TH = 0.06;
    const slab = new THREE.ExtrudeGeometry(shape, { depth: TH, bevelEnabled: false }); slab.translate(0, 0, -TH / 2);
    inner.add(new THREE.Mesh(slab, S.mat('muted', { rough: 0.5, coat: 0.3 })));
    const front = new THREE.Mesh(new THREE.ShapeGeometry(shape), S.mat('c1', { rough: 0.45, coat: 0.5, side: THREE.FrontSide }));
    front.position.z = TH / 2 + 0.002;
    const back = new THREE.Mesh(new THREE.ShapeGeometry(shape), S.mat('c2', { rough: 0.45, coat: 0.5, side: THREE.FrontSide }));
    back.rotation.y = Math.PI; back.position.z = -TH / 2 - 0.002;
    const fs = new THREE.Shape(); FLAG.forEach(([x, y], j) => (j ? fs.lineTo(x, y) : fs.moveTo(x, y))); fs.closePath();
    const flagGeo = new THREE.ExtrudeGeometry(fs, { depth: TH + 0.03, bevelEnabled: false }); flagGeo.translate(0, 0, -(TH + 0.03) / 2);
    const flagM = new THREE.Mesh(flagGeo, S.mat('c3', { rough: 0.35, coat: 0.7 }));
    const beads = S.points(verts.map(([x, y]) => [x, y, 0]), { add: false, r: 0.075, c: 0xffffff, colours: verts.map((_, j) => S.colour(j === 0 ? 'hl' : 'ink')) });
    inner.add(front, back, flagM, beads);
    // fixed parts: the slot the plate returns to, and the mirror line of s
    const slot = []; for (let j = 0; j < n; j++) { const a = verts[j], b = verts[(j + 1) % n]; slot.push([[a[0] * 1.03, a[1] * 1.03, -0.09], [b[0] * 1.03, b[1] * 1.03, -0.09]]); }
    const slotL = S.lines(slot, { c: 'muted', opacity: 0.9, add: false }); outer.add(slotL);
    const mirror = S.tube([[0, -1.32, 0], [0, 1.32, 0]], { c: 'c4', r: 0.012, add: false }); outer.add(mirror);
    const nums = verts.map(() => S.label('', [0, 0, 0], { small: true, c: 'muted', align: 'middle', dy: 6 }));
    nums.forEach((lab, j) => lab.set(null, String(j)));
    const tags = verts.map((_, j) => S.label(String(j), [0, 0, 0], { align: 'middle', dy: 8, c: j === 0 ? 'hl' : 'plate' }));
    const V = new THREE.Vector3();
    const world = (obj, p) => { obj.updateWorldMatrix(true, false); return V.set(p[0], p[1], p[2] ?? 0).applyMatrix4(obj.matrixWorld).toArray(); };
    nums.forEach((lab, j) => lab.set(world(outer, [verts[j][0] * 1.36, verts[j][1] * 1.36, -0.09])));
    const disposeAll = () => {
      S.scene.remove(outer);
      outer.traverse((o) => { o.geometry?.dispose(); if (o.material) [].concat(o.material).forEach((m) => m.dispose()); });
      nums.concat(tags).forEach((l) => l.remove());
    };
    return {
      outer, inner, disposeAll,
      pose(qu) { inner.quaternion.copy(qu); tags.forEach((lab, j) => lab.set(world(inner, [verts[j][0] * 0.78, verts[j][1] * 0.78, 0]))); },
    };
  }
  D.compose = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, n = Math.round(v.n), k = mod(Math.round(v.k), n);
      if (!st.frame || !st.frame.isConnected) {
        st.anim?.stop(); st.anim = null;
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        st.cap = L.h('p', 'lab-cap', st.frame, T('Two copies of the polygon, each a plate that is blue in front and orange behind. Left: reflect first, then rotate. Right: rotate first, then reflect. A reflection of the plane is a half turn of the plate about the mirror line, which is why it shows the back. Drag to turn the view.', '多角形の板を二枚、表は青、裏はオレンジにしています。左は先に反転してから回転、右は先に回転してから反転します。平面の鏡映は鏡の線のまわりの板の半回転なので、裏が見えます。ドラッグで視点を回せます。'));
        st.v3 = L.h('div', '', st.frame);
        st.bar = L.h('div', '', st.frame);
        st.leg = L.h('div', '', st.frame);
      }
      st.drawAt = (t) => {
        st.t = t;
        if (st.flat) { st.flatDraw?.(t); return; }
        if (!st.stages || !st.S) return;
        const S = st.S, THREE = S.THREE, [s1, s2] = steps(t), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
        const qy = (s) => new THREE.Quaternion().setFromAxisAngle(Y, Math.PI * s), qz = (s) => new THREE.Quaternion().setFromAxisAngle(Z, st.k * (TAU / st.n) * s);
        st.stages[0].pose(qz(s2).multiply(qy(s1)));   // r^k after s
        st.stages[1].pose(qy(s2).multiply(qz(s1)));   // s after r^k
        S.invalidate();
      };
      if (!st.anim) st.anim = L.animator(st.bar, (dt, t, label) => {
        st.drawAt?.(Math.min(t, DUR));
        label.textContent = t < DUR ? (t < 1.35 ? T('first step', '1段階目') : T('second step', '2段階目')) : '';
        return t < DUR;
      }, { autoplay: false, once: true, duration: DUR, initialT: DUR, playLabel: T('Play both compositions', '2つの合成を再生') });
      const side = () => {
        st.leg.replaceChildren();
        L.legend(st.leg, st.flat
          ? [{ kind: 'dot', c: 'c1', label: T('Vertex labels, carried by the motion', '動きに運ばれる頂点ラベル') }, { kind: 'dot', c: 'hl', label: T('Label 0', 'ラベル 0') }, { kind: 'fill', c: 'c4', label: T('Flag: shows orientation', '旗：向きを示す') }, { c: 'muted', label: T('Gray numbers: fixed positions', '灰色の数字：固定された位置') }]
          : [{ kind: 'fill', c: 'c1', label: T('front face', '表') }, { kind: 'fill', c: 'c2', label: T('back face: the plate has been flipped', '裏：板が裏返された') }, { kind: 'fill', c: 'c3', label: T('flag: shows orientation', '旗：向きを示す') }, { kind: 'dot', c: 'hl', label: T('label 0', 'ラベル 0') }, { c: 'c4', label: T(tx`mirror line of \(s\)`, tx`\(s\) の鏡の線`) }, { c: 'muted', label: T('gray numbers: fixed positions', '灰色の数字：固定された位置') }]);
        const A = mod(k, n), B = mod(-k, n);
        const reads = (m) => L.seq(n, (p) => mod(m - p, n)).join(' ');
        const same = A === B;
        ctx.readout([
          { k: tx`\(r^k\circ s\)`, v: tn(A, 1), tone: 'key' },
          { k: tx`\(s\circ r^k\)`, v: tn(B, 1), tone: 'key' },
          { k: T(tx`labels at positions \(0,\dots,n-1\)`, tx`位置 \(0,\dots,n-1\) のラベル`), v: `${reads(A)}  |  ${reads(B)}` },
          { k: T('compositions', '合成'), v: same ? T('agree', '一致') : T('differ', '異なる'), tone: same ? 'good' : 'warn' },
        ], same ? T(tx`Here \(2k=${2 * k}\) is divisible by \(n=${n}\), so \(r^k=r^{-k}\) and the two orders give the same symmetry.`, tx`ここでは \(2k=${2 * k}\) が \(n=${n}\) で割り切れるので \(r^k=r^{-k}\) となり、2つの順序は同じ対称になります。`)
          : T(tx`\(sr^k=r^{-k}s\), so the two results differ by \(r^{2k}=${tname(mod(2 * k, n), 0)}\).`, tx`\(sr^k=r^{-k}s\) なので、2つの結果は \(r^{2k}=${tname(mod(2 * k, n), 0)}\) だけ異なります。`) + (Math.round(v.k) >= n ? T(tx` (\(k\) is read modulo \(${n}\).)`, tx`（\(k\) は \(${n}\) を法として読みます。）`) : ''));
      };
      if (st.narrow === undefined) st.narrow = (ctx.host.clientWidth || 800) < 600;
      L.view3d(ctx, v, {
        host: st.v3, aspect: st.narrow ? 0.72 : 0.5, maxH: 440, camera: [0.7, -6.9, 2.5], target: [0, 0, 0.02], fov: st.narrow ? 36 : 30,
        init(S) {
          st.flat = false; st.S = S; st.builtN = null; st.stages = null;
          st.capL = [S.label('', [-1.6, 0, 1.5], { small: true, align: 'middle' }), S.label('', [1.6, 0, 1.5], { small: true, align: 'middle' })];
        },
        update(S, vv) {
          const nn = Math.round(vv.n);
          st.n = nn; st.k = mod(Math.round(vv.k), nn);
          if (st.builtN !== nn) { st.stages?.forEach((sg) => sg.disposeAll()); st.stages = [-1.6, 1.6].map((cx) => buildStage(S, cx, nn)); st.builtN = nn; }
          const caps = st.narrow ? [tx`\(r^k\circ s\)`, tx`\(s\circ r^k\)`] : composeCaps(st.k); st.capL[0].set(null, caps[0]); st.capL[1].set(null, caps[1]);
          side();
          st.drawAt(st.t ?? DUR);
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          st.cap.textContent = T('The same two symmetries applied in both orders. Press Play to watch the labels and the flag move.', '同じ二つの対称を両方の順序で施します。再生ボタンでラベルと旗の動きを見られます。');
          st.flatDraw = composeFlat(st.v3, n, k); side(); st.drawAt(st.t ?? DUR);
        },
      });
      if (!st.__v3 && !st.flat) side();
    },
  };

  D.table = {
    render(ctx, v) {
      const n = Math.round(v.n), dihed = v.group >= 0.5, m = dihed ? 2 * n : n;
      const el = (i) => (i < n ? [i, 0] : [i - n, 1]);
      const idx = ([r, e]) => r + (e ? n : 0);
      const mul = (i, j) => { const [a, x] = el(i), [b, y] = el(j); return idx([mod(a + (x ? -b : b), n), x ^ y]); };
      const lab = (i) => (dihed ? name(...el(i)) : String(i));
      const tlab = (i) => (dihed ? tn(...el(i)) : tx`\(${i}\)`);
      const a = mod(Math.round(v.a), m), b = mod(Math.round(v.b), m);
      const ab = mul(a, b), ba = mul(b, a), inv = L.seq(m, (j) => j).find((j) => mul(a, j) === 0);
      const f = fig(ctx.host, { axes: false, x: [0, m + 1], y: [0, m + 1], equal: true, maxH: dihed ? 560 : 420, pad: { l: 4, r: 4, t: 4, b: 4 } });
      const cellPx = f.X(1) - f.X(0), small = cellPx < 30;
      const Yr = (i) => m - i - 1; // row i occupies [Yr, Yr+1]
      const put = (x, y, s, o = {}) => { const t = f.text(x + 0.5, y + 0.5, s, Object.assign({ dy: 4, small }, o)); if (small && s.length > 2) t.style.fontSize = Math.max(8, cellPx * 0.36) + 'px'; t.style.pointerEvents = 'none'; t.style.stroke = 'none'; return t; };
      for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) {
        const val = mul(i, j), [r, e] = el(val);
        const rect = f.rect(1 + j, Yr(i), 1, 1, { c: e ? 'c2' : 'c1', fo: 0.07 + 0.45 * (r / n), w: 0.6, op: 1 });
        rect.style.stroke = 'var(--lab-plate)'; rect.style.cursor = 'pointer';
        rect.addEventListener('click', () => { ctx.set('a', i, true); ctx.set('b', j); });
        put(1 + j, Yr(i), lab(val), { c: 'ink' });
      }
      put(0, m, dihed ? '·' : '+', { c: 'muted' });
      for (let j = 0; j < m; j++) put(1 + j, m, lab(j), { c: j === b ? 'c3' : 'muted' });
      for (let i = 0; i < m; i++) put(0, Yr(i), lab(i), { c: i === a ? 'c3' : 'muted' });
      if (dihed) { f.seg([1, m - n], [m + 1, m - n], { c: 'ink', w: 1.4, op: 0.45 }); f.seg([1 + n, 0], [1 + n, m], { c: 'ink', w: 1.4, op: 0.45 }); }
      f.rect(1, Yr(a), m, 1, { c: 'c3', fill: false, w: 2 });
      f.rect(1 + b, 0, 1, m, { c: 'c3', fill: false, w: 2 });
      f.rect(1 + b, Yr(a), 1, 1, { c: 'hl', fo: 0.85, w: 2.5 });
      put(1 + b, Yr(a), lab(ab), { c: 'ink' }).style.fontWeight = '700';
      if (ba !== ab) f.rect(1 + a, Yr(b), 1, 1, { c: 'c4', fill: false, w: 2.5, dash: '4 3' });
      f.circle(1 + inv + 0.5, Yr(a) + 0.5, 0.36, { c: 'ink', w: 1.6, dash: '2 2', layer: 'over' });
      L.legend(ctx.host, [{ kind: 'fill', c: 'c1', label: dihed ? T(tx`rotations \(r^i\) (darker means larger \(i\))`, tx`回転 \(r^i\)（濃いほど \(i\) が大きい）`) : T(tx`rotation by \(i\) steps (darker means larger \(i\))`, tx`\(i\) ステップの回転（濃いほど \(i\) が大きい）`) }].concat(dihed ? [{ kind: 'fill', c: 'c2', label: T(tx`reflections \(r^is\)`, tx`反転 \(r^is\)`) }] : []).concat([{ kind: 'fill', c: 'hl', label: tx`\(a\cdot b\)` }], ba !== ab ? [{ c: 'c4', dash: true, label: T(tx`\(b\cdot a\), a different cell value`, tx`\(b\cdot a\)（値が異なる）`) }] : [], [{ c: 'ink', dash: true, label: T(tx`identity in row \(a\): column \(a^{-1}\)`, tx`行 \(a\) の単位元：列 \(a^{-1}\)`) }]));
      const commute = ab === ba;
      ctx.readout([
        { k: tx`\(a\cdot b\)`, v: `${tlab(a)} · ${tlab(b)} = ${tlab(ab)}`, tone: 'key' },
        { k: tx`\(b\cdot a\)`, v: tlab(ba), tone: commute ? undefined : 'warn' },
        { k: tx`\(a^{-1}\)`, v: tlab(inv) },
        { k: T('commute', '可換'), v: commute ? T('yes', 'はい') : T('no', 'いいえ'), tone: commute ? 'good' : 'warn' },
      ], T(tx`Click any cell to choose \(a\) and \(b\). Every row and every column lists each element exactly once.`, tx`セルをクリックすると \(a\) と \(b\) を選べます。どの行・列にも各元がちょうど1回ずつ現れます。`));
    },
  };

  D.orbit = {
    render(ctx, v) {
      const n = Math.round(v.n), k = mod(Math.round(v.k), n), withS = v.refl >= 0.5, x = mod(Math.round(v.x), n);
      const key = ([mm, e]) => mm + e * n;
      const act = ([mm, e], i) => mod((e ? -i : i) + mm, n);
      const comp = ([m1, e1], [m2, e2]) => [mod((e1 ? -m2 : m2) + m1, n), e1 ^ e2]; // g1 after g2
      const gens = [[k, 0]].concat(withS ? [[0, 1]] : []);
      const G = [[0, 0]], seen = new Set([0]);
      for (let q = 0; q < G.length; q++) for (const g of gens) { const h = comp(g, G[q]); if (!seen.has(key(h))) { seen.add(key(h)); G.push(h); } }
      G.sort((p, q) => p[1] - q[1] || p[0] - q[0]);
      const orbitOf = (i) => [...new Set(G.map((g) => act(g, i)))].sort((p, q) => p - q);
      const orb = orbitOf(x), stab = G.filter((g) => act(g, x) === x);
      const orbits = []; const done = new Set();
      for (let i = 0; i < n; i++) if (!done.has(i)) { const o = orbitOf(i); o.forEach((j) => done.add(j)); orbits.push(o); }
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T('The group acting on the vertices. Click a vertex to follow its orbit.', '頂点に作用する群。頂点をクリックするとその軌道をたどれます。'));
      const f = fig(c1, { axes: false, x: [-1.35, 1.35], y: [-1.35, 1.35], equal: true, maxH: 360 });
      f.poly(L.seq(n + 1, (i) => vpos(i, n)), { c: 'muted', fo: 0.05, w: 1, layer: 'under' });
      if (withS) f.line([[0, -1.3], [0, 1.3]], { c: 'c2', w: 1.1, dash: '6 5', op: 0.6, layer: 'under' });
      const inOrb = new Set(orb);
      if (k !== 0) for (let i = 0; i < n; i++) {
        const j = mod(i + k, n), p = vpos(i, n, 0.9), q = vpos(j, n, 0.9), hot = inOrb.has(i);
        const sh = 0.12 / Math.max(0.3, Math.hypot(q[0] - p[0], q[1] - p[1]));
        f.arrow([p[0] + (q[0] - p[0]) * sh, p[1] + (q[1] - p[1]) * sh], [q[0] - (q[0] - p[0]) * sh, q[1] - (q[1] - p[1]) * sh], { c: hot ? 'hl' : 'c1', w: hot ? 2.6 : 1.2, op: hot ? 1 : 0.45 });
      }
      if (withS) for (let i = 1; i < n; i++) { const j = mod(-i, n); if (j > i) { const p = vpos(i, n, 0.9), q = vpos(j, n, 0.9); f.line([p, q], { c: 'c2', w: inOrb.has(i) ? 2 : 1.1, dash: '3 4', op: inOrb.has(i) ? 0.95 : 0.5 }); } }
      for (let i = 0; i < n; i++) {
        const p = vpos(i, n, 0.9), hot = inOrb.has(i);
        const d = f.dot(p[0], p[1], { c: hot ? 'hl' : 'muted', r: i === x ? 14 : 11.5, hollow: !hot });
        d.style.cursor = 'pointer'; d.addEventListener('click', () => ctx.set('x', i));
        const t = f.text(p[0], p[1], String(i), { small: true, dy: 4, c: hot ? 'ink' : 'muted' }); t.style.pointerEvents = 'none'; t.style.stroke = 'none';
      }
      const px = vpos(x, n, 1.22);
      f.text(px[0], px[1], 'x', { math: true, dy: 5, c: 'hl' });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Group elements \(g\) sorted by where they send \(x\). Each column is a coset \(gG_x\).`, tx`元 \(g\) を \(x\) の行き先で分類したもの。各列が剰余類 \(gG_x\) です。`));
      const cols = orb.length, rows = stab.length, Wu = Math.max(cols, 6), ox = (Wu - cols) / 2;
      const g2 = fig(c2, { axes: false, x: [0, Wu], y: [-0.15, rows + 1.35], equal: true, maxH: 300, pad: { l: 6, r: 6, t: 6, b: 6 } });
      const cellPx = g2.X(1) - g2.X(0);
      orb.forEach((y, ci) => {
        const cx = ox + ci + 0.5;
        g2.dot(cx, rows + 0.55, { c: 'hl', r: Math.min(11, cellPx * 0.3) });
        g2.text(cx, rows + 0.55, String(y), { small: true, dy: 4 }).style.stroke = 'none';
        const coset = G.filter((g) => act(g, x) === y);
        coset.forEach((g, ri) => {
          g2.rect(ox + ci + 0.07, rows - 1 - ri + 0.07, 0.86, 0.86, { c: g[1] ? 'c2' : 'c1', fo: 0.16, w: 1.2, rx: 4 });
          const t = g2.text(cx, rows - 1 - ri + 0.5, name(...g), { dy: 4, small: cellPx < 40 });
          if (cellPx < 32) t.style.fontSize = Math.max(8, cellPx * 0.34) + 'px';
        });
      });
      g2.text(0, rows + 1.2, T('x is sent to', 'x の行き先'), { small: true, anchor: 'start', c: 'muted', dx: 4, dy: 4 });
      L.legend(ctx.host, [{ kind: 'dot', c: 'hl', label: T(tx`orbit of \(x\)`, tx`\(x\) の軌道`) }, { c: 'c1', label: T(tx`generator \(r^k\colon i\mapsto i+k\)`, tx`生成元 \(r^k\colon i\mapsto i+k\)`) }].concat(withS ? [{ c: 'c2', dash: true, label: T(tx`reflection \(s\colon i\mapsto -i\)`, tx`反転 \(s\colon i\mapsto -i\)`) }] : []));
      const g = gcd(n, k);
      ctx.readout([
        { k: tx`\(|G|\)`, v: String(G.length) },
        { k: T(tx`orbit \(Gx\)`, tx`軌道 \(Gx\)`), v: tx`\(\{${orb.join(',')}\}\)`, tone: 'key' },
        { k: tx`\(G_x\)`, v: tx`\(\{${stab.map((s) => tname(...s)).join(',')}\}\)` },
        { k: tx`\(|G|/|G_x|\)`, v: `${G.length} / ${stab.length} = ${G.length / stab.length}`, tone: 'good' },
        { k: T('orbits', '軌道の数'), v: String(orbits.length) },
      ], withS ? T(tx`With \(s\) added, stabilizers can differ from vertex to vertex, so orbits can have different sizes; \(|Gx|\cdot|G_x|=|G|\) still holds for each \(x\).`, tx`\(s\) を加えると固定部分群の大きさが頂点ごとに変わり、軌道の大きさも変わり得ます。それでも各 \(x\) で \(|Gx|\cdot|G_x|=|G|\) が成り立ちます。`)
        : T(tx`\(\langle r^k\rangle\) has \(n/\gcd(n,k)=${n}/${g}=${n / g}\) element${n / g === 1 ? '' : 's'} and splits the ${n} vertices into \(\gcd(n,k)=${g}\) orbits of equal size.`, tx`\(\langle r^k\rangle\) は \(n/\gcd(n,k)=${n}/${g}=${n / g}\) 個の元をもち、${n} 個の頂点を \(\gcd(n,k)=${g}\) 個の同じ大きさの軌道に分けます。`));
    },
  };

  /* ---------- 4. Lagrange's theorem, cosets, normal subgroups and quotients ---------- */
  const SUBN = [[tx`\langle r^{d}\rangle`], [tx`\langle r^{d},s\rangle`], [tx`\langle s\rangle`]];
  D['gt-lagrange'] = {
    render(ctx, v) {
      const n = Math.round(v.n), G = dih(n), kind = Math.round(v.sub), d = gcd(n, Math.round(v.d)) || n;
      const H = subgroup(G, kind, Math.round(v.d)), g = mod(Math.round(v.g), G.order), nm = (i) => name(...G.el(i));
      const Lc = cosets(G, H, 'left'), Rc = cosets(G, H, 'right'), normal = isNormal(G, H);
      const gL = leftCoset(G, H, g), gR = rightCoset(G, H, g), inL = new Set(gL), inR = new Set(gR);
      const row = L.h('div', 'lab-row', ctx.host);
      const cols = [L.h('div', 'lab-col', row), L.h('div', 'lab-col', row)];
      const panel = (col, list, cap, hot, tag) => {
        L.setText(L.h('p', 'lab-cap', col), cap);
        const W = Math.max(list.length, 4), Hh = H.length;
        const f = fig(col, { axes: false, x: [0, W], y: [-0.1, Hh + 0.95], equal: true, maxH: 330, pad: { l: 6, r: 6, t: 6, b: 6 } });
        const cell = f.X(1) - f.X(0), ox = (W - list.length) / 2;
        list.forEach((c, ci) => {
          const isH = c.includes(0), isG = c.includes(g);
          f.text(ox + ci + 0.5, Hh + 0.45, isH ? 'H' : tag ? nm(c[0]) + 'H' : 'H' + nm(c[0]), { small: true, dy: 4, c: isG ? 'hl' : isH ? 'c1' : 'muted' });
          c.forEach((e, ri) => {
            const y = Hh - 1 - ri, refl = e >= n;
            const r = f.rect(ox + ci + 0.07, y + 0.07, 0.86, 0.86, { c: hot.has(e) ? 'hl' : refl ? 'c2' : 'c1', fo: hot.has(e) ? 0.55 : isH ? 0.32 : 0.12, w: hot.has(e) ? 2.2 : 1, rx: 4 });
            r.style.cursor = 'pointer'; r.addEventListener('click', () => ctx.set('g', e));
            const t = f.text(ox + ci + 0.5, y + 0.5, nm(e), { dy: 4, small: cell < 44 }); t.style.pointerEvents = 'none'; t.style.stroke = 'none';
            if (cell < 32) t.style.fontSize = Math.max(8, cell * 0.36) + 'px';
          });
        });
      };
      panel(cols[0], Lc, T(tx`Left cosets \(gH\), one column each. Gold: the coset of \(g=${tname(...G.el(g))}\). Click any element.`, tx`左剰余類 \(gH\)（1列に1つ）。金色は \(g=${tname(...G.el(g))}\) の剰余類です。元をクリックできます。`), inL, 'H');
      panel(cols[1], Rc, T(tx`Right cosets \(Hg\). The partitions agree exactly when \(H\) is normal.`, tx`右剰余類 \(Hg\)。2つの分割が一致するのは、\(H\) が正規部分群のときちょうどです。`), inR, '');
      const idx = Lc.length;
      if (normal && idx <= 8 && idx > 1) {
        L.setText(L.h('p', 'lab-cap', ctx.host), T(tx`\(H\) is normal, so cosets multiply: \((aH)(bH)=abH\). The quotient group \(G/H\) of order \(${idx}\):`, tx`\(H\) は正規なので剰余類どうしを掛けられます：\((aH)(bH)=abH\)。位数 \(${idx}\) の商群 \(G/H\)：`));
        const reps = Lc.map((c) => c[0]), which = (e) => Lc.findIndex((c) => c.includes(e));
        const q = fig(ctx.host, { axes: false, x: [0, idx + 1], y: [0, idx + 1], equal: true, maxH: 52 * (idx + 1), pad: { l: 4, r: 4, t: 4, b: 4 } });
        const lbl = (ci) => (ci === 0 ? 'H' : nm(reps[ci]) + 'H');
        for (let i = 0; i < idx; i++) for (let j = 0; j < idx; j++) {
          const p = which(G.mul(reps[i], reps[j]));
          q.rect(1 + j, idx - 1 - i, 1, 1, { c: p === which(g) ? 'hl' : 'c3', fo: 0.08 + 0.5 * p / idx, w: 0.6 });
          q.text(1.5 + j, idx - 0.5 - i, lbl(p), { dy: 4, small: true });
        }
        for (let i = 0; i < idx; i++) { q.text(0.5, idx - 0.5 - i, lbl(i), { dy: 4, small: true, c: 'muted' }); q.text(1.5 + i, idx + 0.5, lbl(i), { dy: 4, small: true, c: 'muted' }); }
      } else if (!normal) {
        const conj = H.map((h) => G.mul(G.mul(g, h), G.inv(g))).sort((a, b) => a - b);
        L.setText(L.h('p', 'lab-cap', ctx.host), T(tx`\(H\) is not normal: \(gHg^{-1}=\{${conj.map((e) => tname(...G.el(e))).join(',')}\}\) differs from \(H\) for \(g=${tname(...G.el(g))}\)${conj.join() === H.join() ? ' (try another g)' : ''}, so \(aH\cdot bH\) is not well defined.`, tx`\(H\) は正規ではありません。\(g=${tname(...G.el(g))}\) では \(gHg^{-1}=\{${conj.map((e) => tname(...G.el(e))).join(',')}\}\) が \(H\) と${conj.join() === H.join() ? '一致します（別の g を試してください）' : '異なります'}。そのため \(aH\cdot bH\) はうまく定義できません。`));
      }
      L.legend(ctx.host, [{ kind: 'fill', c: 'c1', label: T(tx`rotations \(r^i\)`, tx`回転 \(r^i\)`) }, { kind: 'fill', c: 'c2', label: T(tx`reflections \(r^is\)`, tx`反転 \(r^is\)`) }, { kind: 'fill', c: 'hl', label: T(tx`the coset of \(g\)`, tx`\(g\) の剰余類`) }]);
      const same = gL.join() === gR.join();
      ctx.readout([
        { k: tx`\(H\)`, v: tx`\(${d === n && kind < 2 ? (kind ? '\\langle s\\rangle' : '\\langle e\\rangle') : SUBN[kind][0].replace('{d}', `{${d}}`)}=\{${H.map((e) => tname(...G.el(e))).join(',')}\}\)`, tone: 'key' },
        { k: T(tx`Lagrange \(|G|=[G:H]\,|H|\)`, tx`ラグランジュ \(|G|=[G:H]\,|H|\)`), v: tx`\(${G.order}=${idx}\times${H.length}\)`, tone: 'good' },
        { k: tx`\(gH=Hg\)`, v: same ? T('yes', 'はい') : T('no', 'いいえ'), tone: same ? undefined : 'warn' },
        { k: T('normal', '正規'), v: normal ? T('yes', 'はい') : T('no', 'いいえ'), tone: normal ? 'good' : 'warn' },
      ], normal ? T(tx`Every left coset is also a right coset, so \(G/H\) is a group of order \([G:H]=${idx}\)${idx > 8 ? ' (too large to tabulate here)' : ''}.`, tx`どの左剰余類も右剰余類でもあるので、\(G/H\) は位数 \([G:H]=${idx}\) の群です${idx > 8 ? '（ここで表にするには大きすぎます）' : ''}。`)
        : T(tx`The cosets still partition \(G\) into \(${idx}\) blocks of size \(${H.length}\) (Lagrange), but left and right cosets disagree, so there is no quotient group.`, tx`剰余類は依然として \(G\) を大きさ \(${H.length}\) の \(${idx}\) 個のブロックに分けます（ラグランジュ）が、左右の剰余類が一致しないので商群はできません。`));
    },
  };

  /* ---------- 5. homomorphisms and the first isomorphism theorem ---------- */
  D['gt-homomorphism'] = {
    render(ctx, v) {
      const n = Math.round(v.n), m = Math.round(v.m), a = Math.round(v.a), x0 = mod(Math.round(v.x), n);
      const H = hom(n, m, a), ker = new Set(H.ker), imS = new Set(H.im), fib = new Set(L.seq(n, (i) => i).filter((i) => H.phi(i) === H.phi(x0)));
      L.setText(L.h('p', 'lab-cap', ctx.host), T(tx`\(\varphi\colon\mathbb Z_{${n}}\to\mathbb Z_{${m}}\), \(\varphi(x)=${a}x \bmod ${m}\). Top row: the domain; bottom row: the codomain. Click a top point to follow its fiber.`, tx`\(\varphi\colon\mathbb Z_{${n}}\to\mathbb Z_{${m}}\)、\(\varphi(x)=${a}x \bmod ${m}\)。上の列が定義域、下の列が終域です。上の点をクリックすると、そのファイバーをたどれます。`));
      const f = L.fig(ctx.host, { axes: false, x: [-0.06, 1.06], y: [-0.32, 1.3], aspect: 0.36, maxH: 260, minH: 190 });
      const X = (i, N) => (N === 1 ? 0.5 : i / (N - 1));
      for (let i = 0; i < n; i++) {
        const j = H.phi(i), hot = fib.has(i), k = ker.has(i);
        f.line([[X(i, n), 0.95], [X(j, m), 0.08]], { c: hot ? 'hl' : k ? 'c1' : 'muted', w: hot ? 2.2 : k ? 1.6 : 1, op: hot || k ? 0.9 : 0.4, layer: 'under' });
      }
      const rr = Math.max(5, Math.min(11, 300 / Math.max(n, m)));
      for (let i = 0; i < n; i++) {
        const hot = fib.has(i), k = ker.has(i);
        const d = f.dot(X(i, n), 1, { c: hot ? 'hl' : k ? 'c1' : 'muted', r: i === x0 ? rr + 2.5 : rr });
        d.style.cursor = 'pointer'; d.addEventListener('click', () => ctx.set('x', i));
        f.text(X(i, n), 1, String(i), { small: true, dy: -rr - 5 }).style.pointerEvents = 'none';
      }
      for (let j = 0; j < m; j++) {
        const hit = imS.has(j);
        f.dot(X(j, m), 0, { c: j === H.phi(x0) ? 'hl' : hit ? 'c3' : 'muted', r: rr, hollow: !hit });
        f.text(X(j, m), 0, String(j), { small: true, dy: rr + 13 });
      }
      f.text(-0.06, 1.24, tx`\(\mathbb Z_{${n}}\)`, { anchor: 'start', small: true, c: 'muted' });
      f.text(-0.06, -0.3, tx`\(\mathbb Z_{${m}}\)`, { anchor: 'start', small: true, c: 'muted' });
      if (H.wellDefined) {
        const cos = []; const done = new Set();
        for (let i = 0; i < n; i++) if (!done.has(i)) { const c = L.seq(n, (t) => t).filter((t) => H.phi(t) === H.phi(i)); c.forEach((t) => done.add(t)); cos.push(c); }
        L.setText(L.h('p', 'lab-cap', ctx.host), T(tx`First isomorphism theorem: the fibers are the cosets \(x+\ker\varphi\), and \(x+\ker\varphi\mapsto\varphi(x)\) is a bijection \(\mathbb Z_{${n}}/\ker\varphi\to\operatorname{im}\varphi\).`, tx`第1同型定理：ファイバーは剰余類 \(x+\ker\varphi\) で、\(x+\ker\varphi\mapsto\varphi(x)\) は全単射 \(\mathbb Z_{${n}}/\ker\varphi\to\operatorname{im}\varphi\) です。`));
        const K = cos.length, R = H.ker.length;
        const q = L.fig(ctx.host, { axes: false, x: [0, Math.max(K, 6)], y: [-1.25, R + 0.2], equal: true, maxH: Math.min(420, 46 * (R + 1.6)), pad: { l: 6, r: 6, t: 6, b: 6 } });
        const ox = (Math.max(K, 6) - K) / 2;
        cos.forEach((c, ci) => {
          const hot = c.includes(x0), isK = c.includes(0);
          c.forEach((e, ri) => { q.rect(ox + ci + 0.08, R - 1 - ri + 0.08, 0.84, 0.84, { c: hot ? 'hl' : isK ? 'c1' : 'muted', fo: hot ? 0.5 : isK ? 0.3 : 0.12, w: 1, rx: 4 }); q.text(ox + ci + 0.5, R - 0.5 - ri, String(e), { small: true, dy: 4 }); });
          q.arrow([ox + ci + 0.5, -0.02], [ox + ci + 0.5, -0.62], { c: hot ? 'hl' : 'c3', w: 1.6 });
          q.circle(ox + ci + 0.5, -0.95, 0.26, { c: hot ? 'hl' : 'c3', fill: true, fo: 0.3, w: 1.4 });
          q.text(ox + ci + 0.5, -0.95, String(H.phi(c[0])), { small: true, dy: 4 });
        });
      } else {
        L.setText(L.h('p', 'lab-cap', ctx.host), T(tx`Not a homomorphism: \(x\) and \(x+${n}\) are the same element of \(\mathbb Z_{${n}}\), but \(\varphi(x+${n})-\varphi(x)=${a}\cdot${n}\equiv${mod(a * n, m)}\pmod{${m}}\). The rule is well defined only when \(${m}\mid${a}\cdot${n}\).`, tx`準同型ではありません。\(x\) と \(x+${n}\) は \(\mathbb Z_{${n}}\) の同じ元なのに、\(\varphi(x+${n})-\varphi(x)=${a}\cdot${n}\equiv${mod(a * n, m)}\pmod{${m}}\) です。この規則がうまく定義されるのは \(${m}\mid${a}\cdot${n}\) のときだけです。`));
      }
      L.legend(ctx.host, [{ kind: 'dot', c: 'c1', label: T(tx`kernel \(\ker\varphi\)`, tx`核 \(\ker\varphi\)`) }, { kind: 'dot', c: 'hl', label: T(tx`the fiber \(x+\ker\varphi\) of the chosen \(x\)`, tx`選んだ \(x\) のファイバー \(x+\ker\varphi\)`) }, { kind: 'dot', c: 'c3', label: T(tx`image \(\operatorname{im}\varphi\)`, tx`像 \(\operatorname{im}\varphi\)`) }]);
      ctx.readout([
        { k: T('well defined', 'うまく定義される'), v: H.wellDefined ? T('yes', 'はい') : T('no', 'いいえ'), tone: H.wellDefined ? 'good' : 'warn' },
        { k: tx`\(\ker\varphi\)`, v: tx`\(\{${H.ker.join(',')}\}\)`, tone: 'key' },
        { k: tx`\(\operatorname{im}\varphi\)`, v: tx`\(\{${H.im.join(',')}\}\)` },
        { k: tx`\(|\ker\varphi|\cdot|\operatorname{im}\varphi|\)`, v: tx`\(${H.ker.length}\times${H.im.length}=${H.ker.length * H.im.length}\)`, tone: H.wellDefined ? 'good' : undefined },
      ], H.wellDefined ? T(tx`\(|\ker\varphi|\cdot|\operatorname{im}\varphi|=|\mathbb Z_{${n}}|=${n}\), as the first isomorphism theorem requires; \(\varphi\) is injective exactly when the kernel is \(\{0\}\).`, tx`第1同型定理が要求するとおり、\(|\ker\varphi|\cdot|\operatorname{im}\varphi|=|\mathbb Z_{${n}}|=${n}\) です。核が \(\{0\}\) のときちょうど \(\varphi\) は単射です。`)
        : T(tx`Change \(a\), \(n\) or \(m\) so that \(m\) divides \(an\).`, tx`\(m\) が \(an\) を割り切るように \(a\)、\(n\)、\(m\) を変えてください。`));
    },
  };

  /* ---------- 6. the rotation group of a tetrahedron or a cube acting on its faces (3D) ---------- */
  const FACECOL = ['c1', 'c2', 'c3', 'c4', 'hl', 'muted'];
  const GROUPS = {}, groupOf = (si) => (GROUPS[si] ||= rotGroup(si));
  const invPerm = (p) => { const q = []; p.forEach((x, i) => { q[x] = i; }); return q; };
  const classSize = (si, p) => { const S = new Set(); for (const h of groupOf(si)) S.add(compose(compose(h, p), invPerm(h)).join()); return S.size; };
  const cycStr = (p) => cycles(p).map((c) => `(${c.map((i) => i + 1).join('\\,')})`).join('');
  Object.assign(window.LabModels['group-theory'], { invPerm, classSize, cycStr });
  const TYPE = { face: ['a face axis', '面の軸'], vertex: ['a vertex axis', '頂点の軸'], edge: ['an edge axis', '辺の軸'] };
  function permPanel(host, si, perm) {
    host.replaceChildren();
    const F = SOLIDS[si].faces.length, f = L.fig(host, { axes: false, x: [-1.45, 1.45], y: [-1.4, 1.45], equal: true, maxH: 340 });
    const P = (i) => [Math.sin(TAU * i / F), Math.cos(TAU * i / F)];
    f.circle(0, 0, 1, { c: 'muted', w: 1, dash: '2 4', op: 0.6, layer: 'under' });
    for (let i = 0; i < F; i++) {
      const j = perm[i]; if (j === i) continue;
      const a = P(i), b = P(j), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy);
      const c = [mx - dy / l * 0.22 * l, my + dx / l * 0.22 * l];
      const pts = L.seq(31, (t) => { const s = t / 30, u = 1 - s; return [u * u * a[0] + 2 * u * s * c[0] + s * s * b[0], u * u * a[1] + 2 * u * s * c[1] + s * s * b[1]]; }).filter((p) => Math.hypot(p[0] - a[0], p[1] - a[1]) > 0.2 && Math.hypot(p[0] - b[0], p[1] - b[1]) > 0.22);
      if (pts.length > 2) f.arrow(pts[pts.length - 2], pts[pts.length - 1], { c: FACECOL[i], w: 2.2 }), f.line(pts, { c: FACECOL[i], w: 2.2 });
    }
    for (let i = 0; i < F; i++) {
      const p = P(i), fixed = perm[i] === i;
      if (fixed) f.circle(p[0], p[1], 0.25, { c: 'ink', w: 1.6, dash: '3 3' });
      f.circle(p[0], p[1], 0.17, { c: FACECOL[i], fill: true, fo: 0.85, w: 1.5 });
      f.text(p[0], p[1], String(i + 1), { dy: 5, c: 'ink' });
    }
  }
  D['gt-cube'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, si = Math.round(v.solid), R = rotation(si, Math.round(v.axis) - 1, Math.round(v.k)), c = Math.round(v.c);
      const perm = facePerm(si, R.axis, R.angle), G = groupOf(si), F = SOLIDS[si].faces.length;
      if (!st.frame || !st.frame.isConnected) {
        st.anim?.stop(); st.anim = null;
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1, '');
        st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2, '');
        st.g2 = L.h('div', '', st.c2);
        st.bar = L.h('div', '', st.frame);
        st.leg = L.h('div', '', st.frame);
      }
      st.si = si; st.R = R;
      L.setText(st.cap1, T(tx`A ${si ? 'cube' : 'regular tetrahedron'} with numbered, colored faces, turned about the axis rod; the curled arrow shows the sense of turning. The gray outline is the space it occupies, which every symmetry maps onto itself. Press Play to watch the turn; drag to change the view.`, tx`番号と色をつけた面をもつ${si ? '立方体' : '正四面体'}を、軸の棒のまわりに回します。巻いた矢印が回る向きを示します。灰色の輪郭はこの立体が占める空間で、どの対称もそれを自分自身に重ねます。再生で回転を見られ、ドラッグで視点を変えられます。`));
      L.setText(st.cap2, T(tx`Where each face goes: an arrow from face \(i\) to the face whose place it takes. Dashed rings are fixed faces.`, tx`各面の行き先：面 \(i\) から、その面が入れ替わる先の面への矢印です。破線の輪は動かない面です。`));
      permPanel(st.g2, si, perm);
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'ink', label: T('rotation axis, with the sense of turning', '回転軸と回る向き') }, { c: 'muted', label: T('the fixed outline of the solid', '立体の固定された輪郭') }]);
      const deg = Math.round(R.angle * 180 / Math.PI), orbit = new Set(G.map((g) => g[0])).size, stab = G.filter((g) => g[0] === 0).length;
      ctx.readout([
        { k: T('rotation', '回転'), v: T(tx`\(${deg}^\circ\) about ${TYPE[R.type][0]}`, tx`${TYPE[R.type][1]}のまわりの \(${deg}^\circ\)`), tone: 'key' },
        { k: T('on the faces', '面への作用'), v: tx`\(${cycStr(perm)}\)` },
        { k: T('rotations of this kind (conjugacy class)', '同じ種類の回転（共役類）'), v: String(classSize(si, perm)) },
        { k: T(tx`orbit-stabilizer for face \(1\)`, tx`面 \(1\) の軌道・固定部分群`), v: tx`\(|G|=${orbit}\times${stab}=${G.length}\)`, tone: 'good' },
        { k: T(tx`colorings with \(${c}\) color${c === 1 ? '' : 's'} up to rotation`, tx`\(${c}\) 色での塗り分け（回転で同じものを除く）`), v: String(burnside(si, c)) },
      ], T(tx`Burnside: the number of colorings up to rotation is the average, over the ${G.length} rotations, of the colorings each one fixes, \(\frac1{|G|}\sum_g c^{\#\text{cycles}(g)}\).`, tx`バーンサイドの補題：回転で同じものを除いた塗り分けの数は、${G.length} 個の回転それぞれが固定する塗り分けの数の平均 \(\frac1{|G|}\sum_g c^{\#\text{サイクル}(g)}\) です。`));
      const DURC = 2.6;
      const pose = (u) => {
        const ang = R.angle * ease(u);
        if (st.S && !st.flat && st.grp) {
          const S = st.S, THREE = S.THREE;
          st.grp.quaternion.setFromAxisAngle(new THREE.Vector3(...R.axis), ang);
          st.labs.forEach((lb, i) => lb.set(rotate(st.lp[i], R.axis, ang)));
          S.invalidate();
        }
      };
      if (!st.anim) st.anim = L.animator(st.bar, (dt, t, lab) => { const u = Math.min(1, t / DURC); st.pose?.(u); lab.textContent = ''; return t < DURC; }, { autoplay: false, once: true, duration: DURC, initialT: DURC, playLabel: T('Play the rotation', '回転を再生') });
      st.pose = pose;
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.86, maxH: 460, camera: [4.6, -5.9, 3.5], target: [0, 0, 0.1], fov: 34,
        init(S) { st.flat = false; st.S = S; st.built = null; },
        update(S) {
          const THREE = S.THREE;
          if (st.built !== st.si) {
            if (st.grp) { S.scene.remove(st.grp); st.grp.traverse((o) => { o.geometry?.dispose(); if (o.material) [].concat(o.material).forEach((m) => m.dispose()); }); st.labs.forEach((l) => l.remove()); st.ghost && S.scene.remove(st.ghost); }
            const grp = new THREE.Group(), SD = SOLIDS[st.si], body = '#2b2d31';
            if (st.si === 1) {
              const h = 0.8;
              grp.add(new THREE.Mesh(new THREE.BoxGeometry(2 * h, 2 * h, 2 * h), S.mat(body, { rough: 0.55, coat: 0.25 })));
              SD.faces.forEach((nrm, i) => {
                const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.34, 1.34), S.mat(FACECOL[i], { rough: 0.32, coat: 0.7, side: THREE.FrontSide }));
                const up = Math.abs(nrm[2]) > 0.5 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(0, 0, 1);
                pl.up.copy(up); pl.position.set(nrm[0] * (h + 0.004), nrm[1] * (h + 0.004), nrm[2] * (h + 0.004)); pl.lookAt(nrm[0] * 3, nrm[1] * 3, nrm[2] * 3);
                grp.add(pl);
              });
              const e = []; const cs = [-h * 1.01, h * 1.01];
              for (const a of cs) for (const b of cs) { e.push([[a, b, cs[0]], [a, b, cs[1]]], [[a, cs[0], b], [a, cs[1], b]], [[cs[0], a, b], [cs[1], a, b]]); }
              st.ghost = S.lines(e, { c: 'muted', opacity: 0.75, w: 1.4 });
              st.lp = SD.faces.map((nrm) => nrm.map((x) => x * (h + 0.12)));
            } else {
              const s = 0.95, V = TV.map((p) => p.map((x) => x * s)), pos = [], spos = [], groups = [];
              SD.faces.forEach((nrm, i) => {
                let tri = V.filter((_, j) => j !== i);
                const cr = (p, q, r) => { const a = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], b = [r[0] - p[0], r[1] - p[1], r[2] - p[2]]; return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; };
                const nn = cr(...tri); if (nn[0] * nrm[0] + nn[1] * nrm[1] + nn[2] * nrm[2] < 0) tri = [tri[0], tri[2], tri[1]];
                tri.forEach((p) => pos.push(...p));
                const cen = [0, 1, 2].map((k) => (tri[0][k] + tri[1][k] + tri[2][k]) / 3);
                tri.forEach((p) => spos.push(...[0, 1, 2].map((k) => cen[k] + 0.8 * (p[k] - cen[k]) + nrm[k] * 0.006)));
                groups.push(i);
              });
              const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); bg.computeVertexNormals();
              grp.add(new THREE.Mesh(bg, S.mat(body, { rough: 0.55, coat: 0.25, flat: true })));
              const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(spos, 3)); sg.computeVertexNormals();
              groups.forEach((i) => sg.addGroup(3 * i, 3, i));
              grp.add(new THREE.Mesh(sg, FACECOL.slice(0, 4).map((cc) => S.mat(cc, { rough: 0.32, coat: 0.7, side: THREE.FrontSide, flat: true }))));
              const e = []; for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) e.push([V[i].map((x) => x * 1.012), V[j].map((x) => x * 1.012)]);
              st.ghost = S.lines(e, { c: 'muted', opacity: 0.75, w: 1.4 });
              st.lp = SD.faces.map((nrm) => nrm.map((x) => x * (s / Math.sqrt(3) + 0.12)));
            }
            grp.traverse((o) => { if (o.isMesh) { o.castShadow = true; } });
            S.add(grp); st.grp = grp;
            st.labs = st.lp.map((p, i) => S.label(String(i + 1), p, { occlude: true, align: 'middle', c: 'ink' }));
            if (!st.rod) {
              st.rod = S.tube([[0, 0, -1], [0, 0, 1]], { c: 'ink', r: 0.028 });
              st.arc = S.tube([[0, 0, 0], [0, 0, 0.1]], { c: 'ink', r: 0.02 });
              st.head = S.arrow([0, 0, 0], [0, 0, 0.1], { c: 'ink', r: 0.02 });
            }
            st.built = st.si;
            S.look(st.si ? [4.6, -5.9, 3.5] : [3.3, 4.6, 4.4], [0, 0, 0.1], true);
          }
          const u = st.R.axis, Lr = st.si ? 2.05 : 1.75;
          st.rod.update([[-u[0] * Lr, -u[1] * Lr, -u[2] * Lr], [u[0] * Lr, u[1] * Lr, u[2] * Lr]]);
          let e1 = Math.abs(u[2]) < 0.9 ? [-u[1], u[0], 0] : [1, 0, 0]; { const l = Math.hypot(...e1); e1 = e1.map((x) => x / l); const d = e1[0] * u[0] + e1[1] * u[1] + e1[2] * u[2]; e1 = norm(e1.map((x, k) => x - d * u[k])); }
          const e2 = [u[1] * e1[2] - u[2] * e1[1], u[2] * e1[0] - u[0] * e1[2], u[0] * e1[1] - u[1] * e1[0]], cc = u.map((x) => x * (Lr - 0.2)), r0 = 0.26;
          const arcP = (t) => [0, 1, 2].map((k) => cc[k] + r0 * (Math.cos(t) * e1[k] + Math.sin(t) * e2[k]));
          const T1 = 1.45 * Math.PI;
          st.arc.update(L.seq(41, (i) => arcP(T1 * i / 40)));
          const tip = arcP(T1), tg = [0, 1, 2].map((k) => r0 * (-Math.sin(T1) * e1[k] + Math.cos(T1) * e2[k]));
          const tl = Math.hypot(...tg); st.head.set(tip, tg.map((x) => x / tl * 0.16));
          pose(st.anim ? Math.min(1, st.anim.t / DURC) : 1);
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          L.setText(st.cap1, T('Which face sits in each position after the rotation (top: before, bottom: after).', '回転の後に各位置にある面（上：前、下：後）。'));
          const ff = L.fig(st.v3, { axes: false, x: [0, F], y: [0, 2.4], equal: true, maxH: 160 });
          const inv = invPerm(perm);
          for (let p = 0; p < F; p++) for (const [row, face] of [[1.3, p], [0.1, inv[p]]]) { ff.rect(p + 0.08, row, 0.84, 0.84, { c: FACECOL[face], fo: 0.75, w: 1 }); ff.text(p + 0.5, row + 0.42, String(face + 1), { dy: 5 }); }
        },
      });
      st.anim?.redraw();
    },
  };
})();
