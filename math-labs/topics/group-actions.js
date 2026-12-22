'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * 1. The rotation group O of the cube: the 24 signed permutation matrices of determinant +1. Five subgroups are cut
   *    out by the vectors they preserve: T (the tetrahedron x y z = 1), D_4 (the z axis), D_3 (the diagonal (1,1,1)),
   *    C_4 and C_3. They act on the 6 faces, 12 edges and 8 vertices, each named by the die faces that meet there.
   *    The coset table puts g in column g x: each column is a left coset g H_x of the stabilizer.
   * 2. Burnside: the necklace group C_n or D_n acting on bead positions, or O acting on the faces of a die. A
   *    coloring with k colors is fixed by g exactly when it is constant on every cycle of g, so |Fix g| = k^{c(g)}.
   *    Small cases are also listed by brute force: one canonical coloring per orbit, with the orbit size.
   * 3. Twelve groups of order at most 24 as permutation groups. Conjugacy classes, the class equation, and Sylow
   *    p-subgroups: one is grown greedily (add any p-element that keeps the generated group a p-group; this stops only
   *    at a Sylow subgroup), the rest are its conjugates. Conjugation permutes them transitively.
   */
  const app3 = (A, v) => [0, 1, 2].map((i) => A[i][0] * v[0] + A[i][1] * v[1] + A[i][2] * v[2]);
  const mul3 = (A, B) => A.map((r) => [0, 1, 2].map((j) => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
  const det3 = (m) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
  const mkey = (m) => m.flat().join(',');
  const tr3 = (m) => m[0][0] + m[1][1] + m[2][2];
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  function rotKind(m) {
    const t = tr3(m);
    if (t === 3) return 'e';
    if (t === 1) return 'f90';
    if (t === 0) return 'v120';
    return m[0][0] === 1 || m[1][1] === 1 || m[2][2] === 1 ? 'f180' : 'e180';
  }
  const KORD = { e: 0, f90: 1, f180: 2, v120: 3, e180: 4 };
  function cubeRotations() {
    const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]], out = [];
    for (const p of perms) for (let s = 0; s < 8; s++) {
      const m = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
      for (let i = 0; i < 3; i++) m[i][p[i]] = (s >> i) & 1 ? -1 : 1;
      if (det3(m) === 1) out.push(m);
    }
    return out.sort((a, b) => KORD[rotKind(a)] - KORD[rotKind(b)] || (mkey(a) < mkey(b) ? -1 : 1));
  }
  const ROT = cubeRotations();
  // die faces 1..6: 1 on top, 1 + 6 = 2 + 5 = 3 + 4 = 7, and 1, 2, 3 counterclockwise round their corner
  const FACES = [[0, 0, 1], [1, 0, 0], [0, 1, 0], [0, -1, 0], [-1, 0, 0], [0, 0, -1]];
  const nameOf = (v) => FACES.map((f, i) => (dot3(f, v) === 1 ? String(i + 1) : '')).join('');
  const EDGES = [], VERTS = [];
  for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) for (const c of [-1, 0, 1]) {
    const nz = (a !== 0) + (b !== 0) + (c !== 0);
    if (nz === 2) EDGES.push([a, b, c]); if (nz === 3) VERTS.push([a, b, c]);
  }
  EDGES.sort((p, q) => Number(nameOf(p)) - Number(nameOf(q))); VERTS.sort((p, q) => Number(nameOf(p)) - Number(nameOf(q)));
  const OBJS = [FACES, EDGES, VERTS], OBJNAMES = OBJS.map((os) => os.map(nameOf));
  const objIndex = (objs, v) => objs.findIndex((o) => o[0] === v[0] && o[1] === v[1] && o[2] === v[2]);
  const ONE = [1, 1, 1];
  const SUBGROUPS = [
    { tex: 'O', test: () => true },
    { tex: 'T', test: (m) => { const w = app3(m, ONE); return w[0] * w[1] * w[2] === 1; } },
    { tex: 'D_4', test: (m) => Math.abs(m[2][2]) === 1 },
    { tex: 'D_3', test: (m) => Math.abs(dot3(app3(m, ONE), ONE)) === 3 },
    { tex: 'C_4', test: (m) => m[2][2] === 1 },
    { tex: 'C_3', test: (m) => dot3(app3(m, ONE), ONE) === 3 },
  ];
  const SUBH = SUBGROUPS.map((s) => ROT.filter(s.test));
  function orbitStab(H, objs, xi) {
    const x = objs[xi], cols = new Map();
    for (const g of H) { const y = objIndex(objs, app3(g, x)); if (!cols.has(y)) cols.set(y, []); cols.get(y).push(g); }
    return { orbit: [...cols.keys()].sort((a, b) => a - b), stab: cols.get(xi), cols };
  }
  function orbitsOf(H, objs) {
    const seen = new Set(), out = [];
    objs.forEach((_, i) => { if (seen.has(i)) return; const o = orbitStab(H, objs, i).orbit; o.forEach((j) => seen.add(j)); out.push(o); });
    return out;
  }
  // column y holds g_y s for s in the stabilizer (identity first): the left coset g_y H_x, all sending x to y
  function cosetTable(H, objs, xi) {
    const { orbit, stab, cols } = orbitStab(H, objs, xi);
    const columns = [xi, ...orbit.filter((y) => y !== xi)].map((y) => { const gy = y === xi ? stab[0] : cols.get(y)[0]; return { y, els: stab.map((s) => mul3(gy, s)) }; });
    return { orbit, stab, columns };
  }
  function rotInfo(m) {
    const k = rotKind(m);
    if (k === 'e') return { k, deg: 0, typ: -1, ends: null };
    let w;
    if (k === 'f180' || k === 'e180') {
      for (let j = 0; j < 3 && !w; j++) { const c = [m[0][j] + (j === 0), m[1][j] + (j === 1), m[2][j] + (j === 2)]; if (c.some((x) => x !== 0)) w = c; }
    } else w = [m[2][1] - m[1][2], m[0][2] - m[2][0], m[1][0] - m[0][1]];
    const typ = k[0] === 'f' ? 0 : k[0] === 'v' ? 2 : 1, objs = OBJS[typ], u = w.map(Math.sign);
    const a = objIndex(objs, u), b = objIndex(objs, u.map((t) => -t));
    const lo = Number(OBJNAMES[typ][a]) < Number(OBJNAMES[typ][b]) ? a : b, hi = lo === a ? b : a;
    let deg = k === 'f90' ? 90 : k === 'v120' ? 120 : 180;
    if (deg !== 180 && dot3(w, objs[lo]) < 0) deg = -deg;
    return { k, deg, typ, ends: [lo, hi] };
  }
  const degText = (d) => (d === 0 ? 'e' : (d < 0 ? '−' : '') + Math.abs(d) + '°');

  /* Burnside */
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  function necklaceGroup(n, dihedral) {
    const G = [];
    for (let j = 0; j < n; j++) G.push({ perm: Array.from({ length: n }, (_, i) => (i + j) % n), kind: j === 0 ? 'e' : 'r', j });
    if (dihedral) for (let j = 0; j < n; j++) G.push({ perm: Array.from({ length: n }, (_, i) => (((j - i) % n) + n) % n), kind: 's', j });
    return G;
  }
  const FACE_PERMS = ROT.map((m) => ({ perm: FACES.map((f) => objIndex(FACES, app3(m, f))), kind: rotKind(m), m }));
  function cycles(perm) {
    const seen = new Array(perm.length).fill(false), out = [];
    for (let i = 0; i < perm.length; i++) {
      if (seen[i]) continue;
      const c = []; let j = i; while (!seen[j]) { seen[j] = true; c.push(j); j = perm[j]; }
      out.push(c);
    }
    return out;
  }
  const burnsideGroup = (mode, n) => (mode === 2 ? FACE_PERMS : necklaceGroup(n, mode === 1));
  function burnside(mode, n, k) {
    const G = burnsideGroup(mode, n), cyc = G.map((g) => cycles(g.perm)), fix = cyc.map((c) => k ** c.length);
    const total = fix.reduce((a, b) => a + b, 0);
    const byC = {}; cyc.forEach((c) => { byC[c.length] = (byC[c.length] || 0) + 1; });
    return { G, cyc, fix, total, N: total / G.length, byC };
  }
  // brute force: the least code in each orbit, with its stabilizer and orbit size
  function listOrbits(G, n, k, limit = 4096) {
    const total = k ** n; if (total > limit) return null;
    const reps = [], a = new Array(n);
    for (let code = 0; code < total; code++) {
      let c = code; for (let i = 0; i < n; i++) { a[i] = c % k; c = Math.floor(c / k); }
      let stab = 0, least = true;
      for (const g of G) {
        let e = 0; for (let i = n - 1; i >= 0; i--) e = e * k + a[g.perm[i]];
        if (e < code) { least = false; break; }
        if (e === code) stab++;
      }
      if (least) reps.push({ a: a.slice(), stab, size: G.length / stab });
    }
    return reps;
  }
  const necklaceCount = (n, k) => { let s = 0; for (let j = 0; j < n; j++) s += k ** gcd(n, j); return s / n; };
  const braceletCount = (n, k) => { const r = n % 2 ? n * k ** ((n + 1) / 2) : (n / 2) * (k ** (n / 2 + 1) + k ** (n / 2)); let s = 0; for (let j = 0; j < n; j++) s += k ** gcd(n, j); return (s + r) / (2 * n); };
  const dieCount = (k) => (k ** 6 + 3 * k ** 4 + 12 * k ** 3 + 8 * k ** 2) / 24;

  /* permutation groups */
  const pcomp = (a, b) => b.map((x) => a[x]); // (a b)(i) = a(b(i))
  const pinv = (a) => { const r = new Array(a.length); a.forEach((x, i) => { r[x] = i; }); return r; };
  const pkey = (a) => a.join(',');
  function closure(gens) {
    const n = gens[0].length, id = Array.from({ length: n }, (_, i) => i);
    const seen = new Map([[pkey(id), id]]), queue = [id];
    while (queue.length) { const x = queue.shift(); for (const g of gens) { const y = pcomp(g, x), k = pkey(y); if (!seen.has(k)) { seen.set(k, y); queue.push(y); } } }
    return [...seen.values()];
  }
  function porder(a) { const id = pkey(a.map((_, i) => i)); let x = a, k = 1; while (pkey(x) !== id) { x = pcomp(a, x); k++; } return k; }
  const cyc = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const dihedralGens = (n) => [cyc(n, (i) => (i + 1) % n), cyc(n, (i) => (n - i) % n)];
  const affineGens = (p, a) => [cyc(p, (i) => (i + 1) % p), cyc(p, (i) => (a * i) % p)];
  // quaternion units 1, i, j, k as 0..3, with 4 added for a minus sign
  const QT = [[0, 1, 2, 3], [1, 0, 3, 2], [2, 3, 0, 1], [3, 2, 1, 0]], QS = [[0, 0, 0, 0], [0, 1, 0, 1], [0, 1, 1, 0], [0, 0, 1, 1]];
  const qmul = (x, y) => { const ux = x % 4, uy = y % 4; return QT[ux][uy] + 4 * ((x >= 4) ^ (y >= 4) ^ QS[ux][uy]); };
  // the dicyclic group: a^i x^j, index i + 6 j, with a^6 = 1, x^2 = a^3, x a x^{-1} = a^{-1}
  const dmul = (u, w) => {
    const i1 = u % 6, j1 = u >= 6 ? 1 : 0, i2 = w % 6, j2 = w >= 6 ? 1 : 0;
    if (!j1) return ((i1 + i2) % 6) + 6 * j2;
    return j2 ? (((i1 - i2 + 3) % 6) + 6) % 6 : ((((i1 - i2) % 6) + 6) % 6) + 6;
  };
  const regularGens = (N, f, gens) => gens.map((g) => cyc(N, (x) => f(g, x)));
  // SL(2,3) on the eight non-zero vectors of F_3^2
  const VEC3 = []; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) if (a || b) VEC3.push([a, b]);
  const vIdx = (v) => VEC3.findIndex((w) => w[0] === v[0] && w[1] === v[1]);
  const matPerm = (M) => VEC3.map((v) => vIdx([(M[0][0] * v[0] + M[0][1] * v[1]) % 3, (M[1][0] * v[0] + M[1][1] * v[1]) % 3]));
  const cycName = (p) => {
    const cs = cycles(p).filter((c) => c.length > 1);
    return cs.length ? cs.map((c) => '(' + c.map((i) => i + 1).join('\\,') + ')').join('') : 'e';
  };
  const dihName = (p) => { const n = p.length, b = p[0], rot = (p[1] - p[0] + n) % n === 1; return rot ? (b ? `r^{${b}}` : 'e') : (b ? `r^{${b}}s` : 's'); };
  const affName = (p) => { const n = p.length, a = (p[1] - p[0] + n) % n, b = p[0]; return a === 1 && b === 0 ? 'e' : `x\\mapsto ${a === 1 ? '' : a}x${b ? '+' + b : ''}`; };
  const GROUPS = [
    { tex: 'S_3', gens: [[1, 2, 0], [1, 0, 2]], name: cycName },
    { tex: 'D_4', gens: dihedralGens(4), name: dihName },
    { tex: 'Q_8', gens: regularGens(8, qmul, [1, 2]), name: (p) => (p[0] >= 4 ? '-' : '') + ['1', 'i', 'j', 'k'][p[0] % 4] },
    { tex: 'D_5', gens: dihedralGens(5), name: dihName },
    { tex: 'A_4', gens: [[1, 2, 0, 3], [1, 0, 3, 2]], name: cycName },
    { tex: 'D_6', gens: dihedralGens(6), name: dihName },
    { tex: '\\mathrm{Dic}_3', gens: regularGens(12, dmul, [1, 6]), name: (p) => { const i = p[0] % 6, j = p[0] >= 6; return i === 0 && !j ? 'e' : (i ? (i === 1 ? 'a' : `a^{${i}}`) : '') + (j ? 'x' : ''); } },
    { tex: 'D_8', gens: dihedralGens(8), name: dihName },
    { tex: 'F_{20}', gens: affineGens(5, 2), name: affName },
    { tex: 'C_7\\rtimes C_3', gens: affineGens(7, 2), name: affName },
    { tex: 'S_4', gens: [[1, 2, 3, 0], [1, 0, 2, 3]], name: cycName },
    { tex: '\\mathrm{SL}(2,3)', gens: [matPerm([[1, 1], [0, 1]]), matPerm([[1, 0], [1, 1]])], name: (p) => {
      const c1 = VEC3[p[vIdx([1, 0])]], c2 = VEC3[p[vIdx([0, 1])]], s = (x) => (x === 2 ? '-1' : String(x));
      return `\\begin{pmatrix}${s(c1[0])}&${s(c2[0])}\\\\${s(c1[1])}&${s(c2[1])}\\end{pmatrix}`;
    } },
  ];
  const primeFactors = (n) => { const out = []; for (let p = 2; p <= n; p++) if (n % p === 0) { out.push(p); while (n % p === 0) n /= p; } return out; };
  const CACHE = new Map();
  function analyse(gi) {
    if (CACHE.has(gi)) return CACHE.get(gi);
    const raw = closure(GROUPS[gi].gens), n = raw.length, idx0 = new Map(raw.map((e, i) => [pkey(e), i]));
    const done = new Array(n).fill(false), classes0 = [];
    for (let i = 0; i < n; i++) {
      if (done[i]) continue;
      const s = new Set(); for (const g of raw) { const j = idx0.get(pkey(pcomp(pcomp(g, raw[i]), pinv(g)))); s.add(j); done[j] = true; }
      classes0.push([...s]);
    }
    const ord0 = raw.map(porder);
    classes0.forEach((c) => c.sort((a, b) => a - b));
    classes0.sort((a, b) => a.length - b.length || ord0[a[0]] - ord0[b[0]] || a[0] - b[0]);
    const els = classes0.flat().map((i) => raw[i]), idx = new Map(els.map((e, i) => [pkey(e), i]));
    const ord = els.map(porder), inv = els.map((e) => idx.get(pkey(pinv(e))));
    const mul = (a, b) => idx.get(pkey(pcomp(els[a], els[b])));
    let pos = 0; const classes = classes0.map((c) => { const out = c.map(() => pos++); return out; });
    const res = { gi, n, els, ord, inv, mul, classes, center: classes.filter((c) => c.length === 1).length, primes: primeFactors(n), name: (i) => GROUPS[gi].name(els[i]) };
    CACHE.set(gi, res);
    return res;
  }
  function sylow(A, p) {
    let a = 0, m = A.n; while (m % p === 0) { m /= p; a++; }
    const ppow = (k) => { while (k % p === 0) k /= p; return k === 1; };
    const sub = (gens) => (gens.length ? closure(gens.map((i) => A.els[i])).map((e) => A.els.findIndex((f) => pkey(f) === pkey(e))) : [0]);
    let gens = [], P = [0], grown = true;
    while (P.length < p ** a && grown) {
      grown = false;
      for (let g = 0; g < A.n; g++) {
        if (P.includes(g) || !ppow(A.ord[g])) continue;
        const Q = sub([...gens, g]);
        if (ppow(Q.length)) { gens = [...gens, g]; P = Q; grown = true; break; }
      }
    }
    const conj = (g, S) => S.map((x) => A.mul(A.mul(g, x), A.inv[g])).sort((u, w) => u - w);
    const subs = new Map();
    for (let g = 0; g < A.n; g++) { const S = conj(g, P); subs.set(S.join(','), S); }
    const list = [...subs.values()].sort((u, w) => { for (let i = 0; i < u.length; i++) if (u[i] !== w[i]) return u[i] - w[i]; return 0; });
    const keys = list.map((S) => S.join(','));
    const act = (g) => list.map((S) => keys.indexOf(conj(g, S).join(',')));
    return { p, a, m, size: p ** a, subs: list, np: list.length, act };
  }

  const M = {
    ROT, FACES, EDGES, VERTS, OBJS, OBJNAMES, SUBGROUPS, SUBH, app3, mul3, det3, rotKind, rotInfo, orbitStab, orbitsOf, cosetTable, objIndex,
    necklaceGroup, FACE_PERMS, cycles, burnside, listOrbits, necklaceCount, braceletCount, dieCount, gcd,
    GROUPS, closure, porder, analyse, sylow, qmul, dmul,
  };
  (window.LabModels = window.LabModels || {})['group-actions'] = M;

  /* ================= 1. orbit and stabilizer on a die (3D) ================= */
  // net of the die: center of each face's square and the 3D directions of its two net axes
  const FRAME = [
    { c: [0, 0], U: [1, 0, 0], V: [0, 1, 0] }, { c: [2, 0], U: [0, 0, -1], V: [0, 1, 0] }, { c: [0, 2], U: [1, 0, 0], V: [0, 0, -1] },
    { c: [0, -2], U: [1, 0, 0], V: [0, 0, 1] }, { c: [-2, 0], U: [0, 0, 1], V: [0, 1, 0] }, { c: [4, 0], U: [-1, 0, 0], V: [0, 1, 0] },
  ];
  const PIPS = [[[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [-1, 1], [1, -1], [1, 1]], [[-1, -1], [-1, 1], [0, 0], [1, -1], [1, 1]], [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]]];
  const KC = { e: 'muted', f90: 'c1', f180: 'c1', v120: 'c3', e180: 'c4' };
  const OBJWORD = [['face', '面'], ['edge', '辺'], ['vertex', '頂点']], OBJWORDS = [['faces', '面'], ['edges', '辺'], ['vertices', '頂点']];
  const RCUT = 0.16, CORE = 1 - RCUT;
  const surfR = [1, CORE * Math.SQRT2 + RCUT, CORE * Math.sqrt(3) + RCUT];
  const unit = (v) => { const l = Math.hypot(v[0], v[1], v[2]); return v.map((x) => x / l); };
  const objPoint = (typ, v, lift) => unit(v).map((x) => x * (surfR[typ] + lift));
  const rotText = (info) => {
    if (info.k === 'e') return T('the identity', '恒等変換');
    const nm = OBJNAMES[info.typ], w = OBJWORD[info.typ];
    return T(`${degText(info.deg)} about the axis through ${w[0]}s ${nm[info.ends[0]]} and ${nm[info.ends[1]]}`, `${w[1]} ${nm[info.ends[0]]} と ${nm[info.ends[1]]} を通る軸のまわりの ${degText(info.deg)} 回転`);
  };
  function roundedBox(THREE, seg) {
    const g = new THREE.BoxGeometry(2, 2, 2, seg, seg, seg), pos = g.attributes.position, nrm = g.attributes.normal;
    const warp = (t) => { const s = Math.sign(t), u = Math.abs(t); return s * (u <= 0.5 ? (u / 0.5) * CORE : CORE + ((u - 0.5) / 0.5) * RCUT); };
    for (let i = 0; i < pos.count; i++) {
      const p = [warp(pos.getX(i)), warp(pos.getY(i)), warp(pos.getZ(i))], q = p.map((x) => clamp(x, -CORE, CORE));
      const d = p.map((x, j) => x - q[j]), l = Math.hypot(d[0], d[1], d[2]) || 1, nn = d.map((x) => x / l);
      pos.setXYZ(i, q[0] + RCUT * nn[0], q[1] + RCUT * nn[1], q[2] + RCUT * nn[2]); nrm.setXYZ(i, nn[0], nn[1], nn[2]);
    }
    pos.needsUpdate = true; nrm.needsUpdate = true; g.computeBoundingSphere(); g.computeBoundingBox();
    return g;
  }
  const faceLoop = (fi, h, rc, lift) => {
    const F = FRAME[fi], n = FACES[fi], pts = [];
    for (let q = 0; q < 4; q++) {
      const cx = (q === 0 || q === 3 ? 1 : -1) * (h - rc), cy = (q < 2 ? 1 : -1) * (h - rc);
      for (let s = 0; s <= 6; s++) { const a = (q * Math.PI) / 2 + (s / 6) * (Math.PI / 2); const u = cx + rc * Math.cos(a), w = cy + rc * Math.sin(a); pts.push([0, 1, 2].map((j) => n[j] * (1 + lift) + u * F.U[j] + w * F.V[j])); }
    }
    return pts;
  };
  const edgeLine = (e, lift) => {
    const k = e.findIndex((x) => x === 0), off = CORE + (RCUT + lift) / Math.SQRT2;
    return [-0.6, 0.6].map((t) => e.map((x, j) => (j === k ? t : x * off)));
  };
  const vertPoint = (v, lift) => v.map((x) => x * (CORE + (RCUT + lift) / Math.sqrt(3)));

  function drawTable(ctx, host, cur) {
    host.replaceChildren();
    const { tab, H, gi, oi, xi, g, gx } = cur, nm = OBJNAMES[oi];
    const cols = tab.columns, R = tab.stab.length, per = Math.min(6, cols.length), bands = Math.ceil(cols.length / per);
    const cw = 100 / per, rh = 8.6, hh = 8, bandH = hh + R * rh + 3.5, Ht = bands * bandH;
    const f = L.stage(host, { w: 100, h: Ht, maxH: 440 });
    const gk = mkey(g);
    cols.forEach((col, ci) => {
      const b = Math.floor(ci / per), x0 = (ci % per) * cw, top = Ht - b * bandH;
      const isX = col.y === xi, isGx = col.y === gx;
      f.rect(x0 + 0.7, top - hh + 0.8, cw - 1.4, hh - 1.6, { c: isX ? 'hl' : 'c2', fill: isX ? 'hl' : 'c2', fo: isGx ? 0.42 : 0.16, w: isGx ? 1.8 : 0.8, rx: 3 });
      f.text(x0 + cw / 2, top - hh / 2, isX ? tx`\(x=${nm[col.y]}\)` : nm[col.y], { dy: 4, small: true });
      col.els.forEach((el, ri) => {
        const y = top - hh - (ri + 1) * rh, info = rotInfo(el), sel = mkey(el) === gk, hIdx = H.findIndex((h) => mkey(h) === mkey(el));
        const rc = f.rect(x0 + 0.7, y + 0.6, cw - 1.4, rh - 1.2, { c: sel ? 'hl' : KC[info.k], fill: KC[info.k], fo: sel ? 0.5 : 0.2, w: sel ? 2.6 : 1, rx: 3 });
        rc.style.cursor = 'pointer';
        rc.addEventListener('click', () => ctx.set('g', hIdx));
        const t = f.text(x0 + cw / 2, y + rh / 2, degText(info.deg), { dy: 4, small: true });
        if (t && t.style) t.style.pointerEvents = 'none';
      });
    });
  }

  function drawNet(ctx, st) {
    const cur = st.cur, { oi, xi, gx, orbitSet } = cur, objs = OBJS[oi];
    st.v3.replaceChildren();
    const f = L.fig(st.v3, { x: [-3.3, 5.3], y: [-3.3, 3.3], equal: true, axes: false, maxH: 440 });
    const net = (fi, p) => [FRAME[fi].c[0] + dot3(p, FRAME[fi].U), FRAME[fi].c[1] + dot3(p, FRAME[fi].V)];
    const tone = (j) => (j === xi ? 'hl' : orbitSet.has(j) ? 'c2' : 'muted');
    FACES.forEach((n, fi) => {
      const [cx, cy] = FRAME[fi].c;
      f.rect(cx - 1, cy - 1, 2, 2, { c: 'ink', fill: oi === 0 ? tone(fi) : 'plate', fo: oi === 0 ? (fi === xi ? 0.55 : orbitSet.has(fi) ? 0.3 : 0.08) : 1, w: 1.2, rx: 0 });
      for (const [a, b] of PIPS[fi]) f.dot(cx + 0.48 * a, cy + 0.48 * b, { c: 'ink', r: 3.2 });
    });
    if (oi === 1) FACES.forEach((n, fi) => {
      const F = FRAME[fi];
      for (const [du, dv] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const m = [0, 1, 2].map((j) => n[j] + du * F.U[j] + dv * F.V[j]), j = objIndex(EDGES, m), c = net(fi, m);
        const a = [c[0] - Math.abs(dv) * 1, c[1] - Math.abs(du) * 1], b = [c[0] + Math.abs(dv) * 1, c[1] + Math.abs(du) * 1];
        f.seg(a, b, { c: tone(j), w: j === xi ? 5 : orbitSet.has(j) ? 4 : 2 });
      }
    });
    if (oi === 2) FACES.forEach((n, fi) => {
      const F = FRAME[fi];
      for (const du of [-1, 1]) for (const dv of [-1, 1]) {
        const m = [0, 1, 2].map((j) => n[j] + du * F.U[j] + dv * F.V[j]), j = objIndex(VERTS, m), c = net(fi, m);
        f.dot(c[0], c[1], { c: tone(j), r: j === xi ? 7 : 5.5 });
      }
    });
    // the image g x, ringed on every square of the net where it appears
    const gv = objs[gx];
    FACES.forEach((n, fi) => { if (dot3(n, gv) === 1) { const c = oi === 0 ? FRAME[fi].c : net(fi, gv); f.circle(c[0], c[1], oi === 0 ? 0.85 : 0.3, { c: 'c1', w: 2.4 }); } });
    // drag to choose x: snaps to the nearest face, edge or vertex on the net
    const spots = [];
    FACES.forEach((n, fi) => {
      if (oi === 0) spots.push({ j: fi, p: FRAME[fi].c });
      else objs.forEach((o, j) => { if (dot3(n, o) === 1) spots.push({ j, p: net(fi, o) }); });
    });
    const here = spots.find((s) => s.j === xi);
    f.handle(here.p[0], here.p[1], { c: 'hl', label: T('the chosen object x', '選んだ対象 x'), onDrag: (x, y) => {
      let best = spots[0], bd = Infinity; for (const s of spots) { const d = Math.hypot(s.p[0] - x, s.p[1] - y); if (d < bd) { bd = d; best = s; } }
      if (best.j !== st.cur.xi) ctx.set('x', best.j);
    } });
    L.setText(st.cap1, T(tx`The die unfolded (the 3D view is not available here). Gold is the chosen ${OBJWORD[oi][0]} \(x\), orange the rest of its orbit, gray ${OBJWORDS[oi][0]} in other orbits, and the blue ring marks \(gx\). Drag the gold point to choose \(x\).`, tx`サイコロの展開図です（ここでは 3D 表示が使えません）。金色が選んだ${OBJWORD[oi][1]} \(x\)、オレンジがその軌道の残り、灰色は別の軌道の${OBJWORDS[oi][1]}、青い輪が \(gx\) です。金色の点をドラッグすると \(x\) を選べます。`));
  }

  D['ga-cube-rotations'] = {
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
      const gi = clamp(Math.round(v.grp), 0, 5), oi = clamp(Math.round(v.obj), 0, 2), objs = OBJS[oi], nm = OBJNAMES[oi], H = SUBH[gi];
      const xi = clamp(Math.round(v.x), 0, objs.length - 1), g = H[clamp(Math.round(v.g), 0, H.length - 1)];
      const tab = cosetTable(H, objs, xi), gx = objIndex(objs, app3(g, objs[xi])), orbs = orbitsOf(H, objs);
      st.cur = { gi, oi, xi, g, tab, gx, H, objs, orbitSet: new Set(tab.orbit) };
      const Htex = SUBGROUPS[gi].tex, w = OBJWORD[oi], ws = OBJWORDS[oi];

      L.setText(st.cap1, T(tx`A die and the rotation group \(${Htex}\) of order ${H.length}. Gold is the chosen ${w[0]} \(x=${nm[xi]}\), orange the rest of its orbit \(${Htex}x\), gray the ${ws[0]} that \(${Htex}\) cannot reach from \(x\); the gold rod is the axis of the stabilizer. The die is shown turned by \(g\). Drag the gold handle \(gx\) to another orange ${w[0]} to choose a \(g\) that sends \(x\) there; drag elsewhere to turn the view.`, tx`サイコロと位数 ${H.length} の回転群 \(${Htex}\) です。金色が選んだ${w[1]} \(x=${nm[xi]}\)、オレンジがその軌道 \(${Htex}x\) の残り、灰色は \(${Htex}\) で \(x\) から行けない${ws[1]}です。金色の棒は固定部分群の回転軸です。サイコロは \(g\) で回した姿で描いています。金色のハンドル \(gx\) を別のオレンジの${w[1]}へドラッグすると、\(x\) をそこへ送る \(g\) が選ばれます。それ以外の場所をドラッグすると視点が回ります。`));
      L.setText(st.cap2, T(tx`Every element of \(${Htex}\), filed by where it sends \(x\): the column headed \(y\) holds the ${tab.stab.length === 1 ? 'one rotation' : tab.stab.length + ' rotations'} with \(gx=y\), a left coset \(gH_x\) of the stabilizer (the first column). So \(${H.length}=${tab.orbit.length}\times${tab.stab.length}\). Click a cell to turn the die by it.`, tx`\(${Htex}\) のすべての元を、\(x\) をどこへ送るかで分類した表です。見出しが \(y\) の列には \(gx=y\) となる ${tab.stab.length} 個の回転が入り、これは固定部分群（最初の列）の左剰余類 \(gH_x\) です。したがって \(${H.length}=${tab.orbit.length}\times${tab.stab.length}\) です。セルをクリックすると、その回転でサイコロが回ります。`));
      drawTable(ctx, st.g2, st.cur);
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'hl', kind: 'dot', label: T(tx`\(x\), and the stabilizer axis`, tx`\(x\) と固定部分群の軸`) }, { c: 'c2', kind: 'dot', label: T(tx`the orbit of \(x\)`, tx`\(x\) の軌道`) }, { c: 'c1', kind: 'fill', label: T('turns about face axes', '面を通る軸の回転') }, { c: 'c3', kind: 'fill', label: T('turns about vertex axes', '頂点を通る軸の回転') }, { c: 'c4', kind: 'fill', label: T('half turns about edge axes', '辺を通る軸の半回転') }]);
      const info = rotInfo(g), stabInfo = tab.stab.length > 1 ? rotInfo(tab.stab[1]) : null;
      ctx.readout([
        { k: T('group', '群'), v: tx`\(|${Htex}|=${H.length}\)` },
        { k: T(tx`orbit \(${Htex}x\)`, tx`軌道 \(${Htex}x\)`), v: tx`\(\{${tab.orbit.map((j) => nm[j]).join(',')}\}\)`, tone: 'key' },
        { k: T(tx`stabilizer \(|H_x|\)`, tx`固定部分群 \(|H_x|\)`), v: tx`\(${tab.stab.length}\)` },
        { k: T('orbit-stabilizer', '軌道・固定部分群定理'), v: tx`\(${tab.orbit.length}\times${tab.stab.length}=${H.length}\)`, tone: 'good' },
        { k: T(`orbits on ${ws[0]}`, `${ws[1]}の軌道`), v: tx`\(${orbs.length}\)` + T(': sizes ', '：大きさ ') + tx`\(${orbs.map((o) => o.length).join('+')}\)` },
        { k: tx`\(g\)`, v: rotText(info) },
        { k: tx`\(gx\)`, v: tx`\(${nm[gx]}\)`, tone: 'key' },
      ], tab.stab.length > 1
        ? T(`The rotations fixing ${w[0]} ${nm[xi]} are the turns about the axis through it (${rotText(stabInfo)}, and its powers): ${tab.stab.length} of them, so the orbit has ${H.length}/${tab.stab.length} = ${tab.orbit.length} ${tab.orbit.length === 1 ? w[0] : ws[0]}.`, `${w[1]} ${nm[xi]} を動かさない回転は、それを通る軸のまわりの回転（${rotText(stabInfo)} とその累乗）で、${tab.stab.length} 個あります。したがって軌道の${ws[1]}の数は ${H.length}/${tab.stab.length} = ${tab.orbit.length} です。`)
        : T(`Only the identity fixes ${w[0]} ${nm[xi]}, so different elements send it to different places, and the orbit has as many ${ws[0]} as the group has elements: ${tab.orbit.length}.`, `${w[1]} ${nm[xi]} を動かさないのは恒等変換だけなので、異なる元は ${nm[xi]} を異なる場所へ送ります。軌道の${ws[1]}の数は群の位数と同じ ${tab.orbit.length} です。`));

      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.86, maxH: 520, camera: [4.4, -6.0, 3.7], target: [0, 0, 0], fov: 30,
        label: T('A die in 3D. Drag to turn the view; drag the gold handle to move gx along the orbit.', '3D のサイコロ。ドラッグで視点が回り、金色のハンドルをドラッグすると gx が軌道に沿って動きます。'),
        init(S) {
          st.flat = false; st.S = S; const THREE = S.THREE;
          const die = new THREE.Group(); st.die = die; st.q = new THREE.Quaternion(); st.gk = null;
          const body = new THREE.Mesh(roundedBox(THREE, 24), S.mat('#f1ece2', { rough: 0.3, coat: 0.65, coatRough: 0.1 }));
          body.castShadow = true; body.receiveShadow = true; die.add(body);
          const pipMat = S.mat('#1b2130', { rough: 0.45, coat: 0.4 }), pipGeo = new THREE.CircleGeometry(0.1, 36);
          FACES.forEach((n, fi) => {
            const F = FRAME[fi];
            for (const [a, b] of PIPS[fi]) {
              const p = [0, 1, 2].map((j) => n[j] * 1.003 + 0.46 * (a * F.U[j] + b * F.V[j])), m = new THREE.Mesh(pipGeo, pipMat);
              m.position.set(p[0], p[1], p[2]); m.lookAt(p[0] + n[0], p[1] + n[1], p[2] + n[2]); die.add(m);
            }
          });
          st.mk = [
            FACES.map((_, fi) => S.tube(faceLoop(fi, 0.84, 0.14, 0.012), { r: 0.026, c: 'c2', closed: true, add: false })),
            EDGES.map((e) => S.tube(edgeLine(e, 0.012), { r: 0.034, c: 'c2', add: false })),
            VERTS.map((p) => S.sphere(vertPoint(p, 0.03), 0.085, { c: 'c2', add: false })),
          ];
          st.mk.flat().forEach((m) => { m.castShadow = false; die.add(m); });
          st.axis = S.tube([[0, 0, -2], [0, 0, 2]], { r: 0.022, c: 'hl', add: false, glow: 0.2 }); st.axis.castShadow = false; die.add(st.axis);
          S.add(die);
          st.xMark = S.sphere([0, 0, 1.4], 0.065, { c: 'ink', opacity: 0.85 }); st.xMark.castShadow = false;
          st.xLab = S.label(tx`\(x\)`, [0, 0, 1.4], { math: true });
          st.gxLab = S.label('', [0, 0, 1.4], { math: true, dy: -14 });
          st.hdl = S.handle([0, 0, 1.4], { c: 'hl', r: 0.1, sphere: [[0, 0, 0], 1.4], onDrag: (q) => {
            const c = st.cur, gT = [[c.g[0][0], c.g[1][0], c.g[2][0]], [c.g[0][1], c.g[1][1], c.g[2][1]], [c.g[0][2], c.g[1][2], c.g[2][2]]];
            const qd = unit(app3(gT, [q.x, q.y, q.z]));
            // nearest orbit point y of x in the die's own frame
            let best = c.gx, bd = -2;
            for (const y of c.tab.orbit) { const d = dot3(unit(c.objs[y]), qd); if (d > bd) { bd = d; best = y; } }
            if (best !== c.gx) {
              const row = c.tab.columns.find((col) => col.y === c.gx).els.findIndex((e) => mkey(e) === mkey(c.g));
              const ng = c.tab.columns.find((col) => col.y === best).els[Math.max(0, row)];
              ctx.set('g', c.H.findIndex((h) => mkey(h) === mkey(ng)));
            }
            return objPoint(c.oi, app3(st.cur.g, st.cur.objs[st.cur.gx]), 0.42);
          } });
          S.fitStage();
        },
        update(S) {
          const c = st.cur, THREE = S.THREE;
          st.mk.forEach((list, t) => list.forEach((m, j) => {
            m.visible = t === c.oi; if (t !== c.oi) return;
            const tok = j === c.xi ? 'hl' : c.orbitSet.has(j) ? 'c2' : 'muted', col = S.colour(tok);
            m.material.color.copy(col); m.material.emissive.copy(col); m.material.emissiveIntensity = tok === 'hl' ? 0.3 : 0;
          }));
          const ax = unit(c.objs[c.xi]), Lx = surfR[c.oi] + 0.55;
          st.axis.update([ax.map((t) => -t * Lx), ax.map((t) => t * Lx)]); st.axis.visible = c.tab.stab.length > 1;
          const xp = objPoint(c.oi, c.objs[c.xi], 0.42), gp = objPoint(c.oi, app3(c.g, c.objs[c.xi]), 0.42);
          st.hdl.userData.handle.sphere = [[0, 0, 0], surfR[c.oi] + 0.42];
          st.hdl.at(gp);
          const moved = c.gx !== c.xi;
          st.xMark.at(xp); st.xMark.visible = moved; st.xLab.set(xp); st.xLab.show(moved);
          st.gxLab.set(gp, moved ? tx`\(gx\)` : tx`\(gx=x\)`);
          // turn the die to g, tweening from where it is
          const g = c.g, m4 = new THREE.Matrix4().set(g[0][0], g[0][1], g[0][2], 0, g[1][0], g[1][1], g[1][2], 0, g[2][0], g[2][1], g[2][2], 0, 0, 0, 0, 1);
          const qT = new THREE.Quaternion().setFromRotationMatrix(m4), key = mkey(g);
          if (st.gk === null || S.reduced()) { st.die.quaternion.copy(qT); st.gk = key; S.invalidate(); return; }
          if (key !== st.gk) {
            st.gk = key; const q0 = st.die.quaternion.clone(), t0 = performance.now();
            S.animate(() => {
              const s = Math.min(1, (performance.now() - t0) / 750), e = s < 0.5 ? 4 * s * s * s : 1 - (-2 * s + 2) ** 3 / 2;
              st.die.quaternion.slerpQuaternions(q0, qT, e);
              return s < 1;
            });
          }
          S.invalidate();
        },
        fallback() { st.flat = true; drawNet(ctx, st); },
      });
      if (st.flat) drawNet(ctx, st);
    },
  };

  /* ================= 2. Burnside's lemma ================= */
  const BEAD = ['c1', 'c2', 'c3', 'c4'];
  const DIEKIND = { e: ['e', 'e'], f90: ['90° face', '90° 面'], f180: ['180° face', '180° 面'], v120: ['120° vertex', '120° 頂点'], e180: ['180° edge', '180° 辺'] };
  const burnTone = (g) => (g.kind === 'e' ? 'muted' : g.kind === 'r' ? 'c1' : g.kind === 's' ? 'c3' : KC[g.kind]);
  const beadXY = (n, i, r, cx, cy) => { const a = Math.PI / 2 - (2 * Math.PI * i) / n; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
  // the die net shrunk into a card: square centers and the map from a face to its center
  const netXY = (fi, s, cx, cy) => [cx + (FRAME[fi].c[0] - 1) * s, cy + FRAME[fi].c[1] * s];
  function card(f, mode, n, g, cycs, cx, cy, R, tone) {
    if (mode < 2) {
      f.circle(cx, cy, R, { c: 'muted', w: 0.8, op: 0.5 });
      for (const c of cycs) {
        if (c.length === 1) { const [x, y] = beadXY(n, c[0], R, cx, cy); f.circle(x, y, R * 0.24, { c: tone, w: 1.6 }); continue; }
        const pts = c.map((i) => beadXY(n, i, R, cx, cy));
        f.line(c.length === 2 ? pts : [...pts, pts[0]], { c: tone, w: 1.5, op: 0.9 });
      }
      for (let i = 0; i < n; i++) { const [x, y] = beadXY(n, i, R, cx, cy); f.dot(x, y, { c: 'ink', r: 2.4, layer: 'main' }); }
    } else {
      const s = R / 3.1;
      for (let fi = 0; fi < 6; fi++) { const [x, y] = netXY(fi, s, cx, cy); f.rect(x - s, y - s, 2 * s, 2 * s, { c: 'muted', fill: 'plate', fo: 1, w: 0.8 }); }
      for (const c of cycs) {
        if (c.length === 1) { const [x, y] = netXY(c[0], s, cx, cy); f.circle(x, y, s * 0.42, { c: tone, w: 1.6 }); continue; }
        const pts = c.map((fi) => netXY(fi, s, cx, cy));
        f.line(c.length === 2 ? pts : [...pts, pts[0]], { c: tone, w: 1.5, op: 0.9 });
      }
    }
  }
  const gName = (mode, g) => (mode === 2 ? T(...DIEKIND[g.kind]) : g.kind === 'e' ? tx`\(e\)` : g.kind === 'r' ? tx`\(r^{${g.j}}\)` : tx`\(s_{${g.j}}\)`);

  D['ga-burnside'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const mode = clamp(Math.round(v.mode), 0, 2), n = mode === 2 ? 6 : clamp(Math.round(v.n), 3, 12), k = clamp(Math.round(v.k), 2, 4);
      const B = burnside(mode, n, k), G = B.G, reps = listOrbits(G, n, k, 4096), narrow = ctx.host.clientWidth < 560;
      const Gtex = mode === 0 ? `C_{${n}}` : mode === 1 ? `D_{${n}}` : 'O';
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), mode < 2
        ? T(tx`One card for each symmetry \(g\) of the ${n}-bead ${mode ? 'bracelet' : 'necklace'}: the lines join the beads that \(g\) moves around in one cycle, and a ring marks a bead \(g\) leaves in place. A coloring is fixed by \(g\) exactly when each cycle is one color, so \(g\) fixes \(k^{c(g)}\) colorings.`, tx`${n} 個のビーズの${mode ? 'ブレスレット' : 'ネックレス'}の対称性 \(g\) ごとに 1 枚のカードです。線は \(g\) が一つの巡回で回すビーズを結び、輪は \(g\) が動かさないビーズを示します。色の塗り方が \(g\) で変わらないのは各巡回が 1 色のときに限るので、\(g\) が固定する塗り方は \(k^{c(g)}\) 通りです。`)
        : T(tx`One card for each of the 24 rotations of a die, drawn on its net: the lines join the faces that the rotation carries around in one cycle, and a ring marks a face it leaves in place. A coloring is fixed exactly when each cycle is one color, so \(g\) fixes \(k^{c(g)}\) colorings.`, tx`サイコロの 24 個の回転それぞれについて、展開図の上に 1 枚のカードを描いています。線はその回転が一つの巡回で回す面を結び、輪は動かさない面を示します。塗り方が変わらないのは各巡回が 1 色のときに限るので、\(g\) が固定する塗り方は \(k^{c(g)}\) 通りです。`));
      const cols = narrow ? 4 : 6, rows = Math.ceil(G.length / cols), cwid = 10, chei = 13.8;
      const fc = L.stage(L.h('div', '', c1), { w: cols * cwid, h: rows * chei, maxH: 560 });
      const cardAt = (i) => [(i % cols) * cwid + cwid / 2, rows * chei - Math.floor(i / cols) * chei - 4.2];
      G.forEach((g, i) => {
        const [cx, cy] = cardAt(i);
        card(fc, mode, n, g, B.cyc[i], cx, cy, 3.5, burnTone(g));
        fc.text(cx, cy - 6.5, gName(mode, g), { small: true, layer: 'main' });
        fc.text(cx, cy - 8.8, tx`\(${k}^{${B.cyc[i].length}}\)`, { small: true, layer: 'main', c: burnTone(g) === 'muted' ? 'ink' : burnTone(g) });
      });
      const ah = L.h('div', '', c1);

      L.setText(L.h('p', 'lab-cap', c2), T(tx`The bars are \(|\mathrm{Fix}(g)|\) in the order of the cards. Their average, the gold line, is the number of colorings up to symmetry.`, tx`棒はカードの順に並べた \(|\mathrm{Fix}(g)|\) です。その平均（金色の線）が、対称性で同一視したときの塗り方の数です。`));
      const maxF0 = Math.max(...B.fix), ex = maxF0 >= 10000 ? 3 * Math.floor(Math.log10(maxF0) / 3) : 0, sc = 10 ** ex, maxF = maxF0 / sc;
      const fb = L.fig(L.h('div', '', c2), { x: [-1.6, G.length - 0.3], y: [0, maxF * 1.16], aspect: 0.6, maxH: 320, ticksX: [], xlabel: T('symmetries, in card order', '対称性（カードの順）'), ylabel: ex ? tx`\(|\mathrm{Fix}(g)|\ (\times10^{${ex}})\)` : tx`\(|\mathrm{Fix}(g)|\)` });
      const drawBars = (upto, cur) => {
        fb.clear('main'); fb.clear('over');
        for (let i = 0; i <= upto && i < G.length; i++) fb.rect(i - 0.36, 0, 0.72, B.fix[i] / sc, { c: i === cur ? 'hl' : burnTone(G[i]), fill: i === cur ? 'hl' : burnTone(G[i]), fo: 0.6, w: 1 });
        if (upto >= G.length - 1) fb.line([[-1.6, B.N / sc], [G.length - 0.3, B.N / sc]], { c: 'hl', w: 2.4, layer: 'over' });
      };
      drawBars(G.length - 1, -1);

      const repHost = L.h('div', '', c2);
      if (reps && reps.length <= 40) {
        L.setText(L.h('p', 'lab-cap', repHost), T(tx`All ${reps.length} colorings up to symmetry, listed one by one: each is shown with the size of its orbit, and the sizes add up to \(k^{${n}}=${k ** n}\).`, tx`対称性で同一視した ${reps.length} 通りの塗り方を一つずつ列挙しました。それぞれに軌道の大きさを添えてあり、その合計は \(k^{${n}}=${k ** n}\) です。`));
        const rc = narrow ? 6 : 8, rr = Math.ceil(reps.length / rc), rw = 10, rhh = 12.2;
        const fr = L.stage(repHost, { w: rc * rw, h: rr * rhh, maxH: 420 });
        reps.forEach((rep, i) => {
          const cx = (i % rc) * rw + rw / 2, cy = rr * rhh - Math.floor(i / rc) * rhh - 4.6;
          if (mode < 2) {
            fr.circle(cx, cy, 3.2, { c: 'muted', w: 0.8, op: 0.5 });
            for (let b = 0; b < n; b++) { const [x, y] = beadXY(n, b, 3.2, cx, cy); fr.dot(x, y, { c: BEAD[rep.a[b]], r: n > 9 ? 3.4 : 4.2, layer: 'main' }); }
          } else {
            const s = 3.2 / 3.0;
            for (let fi = 0; fi < 6; fi++) { const [x, y] = netXY(fi, s, cx, cy); fr.rect(x - s, y - s, 2 * s, 2 * s, { c: 'ink', fill: BEAD[rep.a[fi]], fo: 0.85, w: 0.7 }); }
          }
          fr.text(cx, cy - 6.2, String(rep.size), { small: true });
        });
      } else {
        L.setText(L.h('p', 'lab-cap', repHost), reps
          ? T(tx`Listing all \(k^{${n}}=${k ** n}\) colorings one by one finds ${reps.length} orbits, the same number; too many to draw here.`, tx`\(k^{${n}}=${k ** n}\) 通りの塗り方を一つずつ調べると軌道は ${reps.length} 個で、同じ数になります。ここに描くには多すぎます。`)
          : T(tx`With \(k^{${n}}=${k ** n}\) colorings a listing is long; the average of the bars gives the count without it.`, tx`塗り方は \(k^{${n}}=${k ** n}\) 通りあり、列挙は大変です。棒の平均なら、列挙せずに数が求まります。`));
      }

      st.anim = L.animator(ah, (dt, t, lab) => {
        const i = Math.floor(t / 0.55);
        fc.clear('over');
        if (i >= G.length) { drawBars(G.length - 1, -1); lab.textContent = T(`sum ${B.total}, divided by ${G.length}: ${B.N}`, `合計 ${B.total} を ${G.length} で割って ${B.N}`); return false; }
        const [cx, cy] = cardAt(i);
        fc.rect(cx - cwid / 2 + 0.3, cy - 9.5, cwid - 0.6, chei - 0.4, { c: 'hl', fill: 'hl', fo: 0.12, w: 2.2, rx: 4, layer: 'over' });
        drawBars(i, i);
        let s = 0; for (let j = 0; j <= i; j++) s += B.fix[j];
        lab.textContent = T(`running sum ${s} after ${i + 1} of ${G.length}`, `${G.length} 個中 ${i + 1} 個までの合計 ${s}`);
        return true;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Add up the cards', 'カードを足し合わせる') });

      const leg = L.h('div', '', ctx.host);
      L.legend(leg, mode < 2
        ? [{ c: 'c1', label: T('rotations', '回転') }, ...(mode === 1 ? [{ c: 'c3', label: T('reflections', '鏡映') }] : []), { c: 'muted', label: T('identity', '恒等変換') }, { c: 'hl', label: T('average = number of orbits', '平均 = 軌道の数') }]
        : [{ c: 'c1', label: T('turns about face axes', '面を通る軸の回転') }, { c: 'c3', label: T('turns about vertex axes', '頂点を通る軸の回転') }, { c: 'c4', label: T('half turns about edge axes', '辺を通る軸の半回転') }, { c: 'hl', label: T('average = number of orbits', '平均 = 軌道の数') }]);
      const poly = Object.keys(B.byC).map(Number).sort((a, b) => b - a).map((c) => `${B.byC[c] === 1 ? '' : B.byC[c]}k^{${c}}`).join('+');
      ctx.readout([
        { k: T('group', '群'), v: tx`\(|${Gtex}|=${G.length}\)` },
        { k: T('fixed points by cycles', '巡回の数ごとの固定点'), v: tx`\(${poly}\)` },
        { k: tx`\(\sum_g|\mathrm{Fix}(g)|\)`, v: tx`\(${B.total}\)` },
        { k: T('orbits', '軌道の数'), v: tx`\(${B.total}/${G.length}=${B.N}\)`, tone: 'key' },
        { k: T('by listing', '列挙による確認'), v: reps ? T(`${reps.length} orbits`, `軌道 ${reps.length} 個`) : T('not listed', '列挙なし'), tone: reps ? 'good' : undefined },
      ], T(`Counting pairs (g, coloring) with g fixing the coloring in two ways gives the lemma: by g it is the sum of the bars; by coloring it is the sum of the stabilizer sizes, and each orbit contributes |G| exactly, by the orbit-stabilizer theorem.`, `g が塗り方を固定するような組 (g, 塗り方) を 2 通りに数えると補題が得られます。g ごとに数えれば棒の合計、塗り方ごとに数えれば固定部分群の大きさの合計で、軌道・固定部分群定理により各軌道はちょうど |G| を与えます。`));
    },
  };

  /* ================= 3. the class equation and Sylow subgroups ================= */
  const powTex = (p, a) => (a === 1 ? `${p}` : `${p}^{${a}}`);
  D['ga-sylow'] = {
    render(ctx, v) {
      const st = ctx.state;
      const gi = clamp(Math.round(v.grp), 0, GROUPS.length - 1), A = analyse(gi), n = A.n;
      const p = A.primes[Math.min(A.primes.length - 1, Math.round(v.p))], Sy = sylow(A, p), gIdx = clamp(Math.round(v.g), 0, n - 1);
      const Gtex = GROUPS[gi].tex, act = Sy.act(gIdx), np = Sy.np;
      const ppow = (k) => { if (k === 1) return false; while (k % p === 0) k /= p; return k === 1; };
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Top: the class equation of \(${Gtex}\), one block per conjugacy class, central classes in gold. Below it every element, with its order; orange elements have order a power of \(p=${p}\). Each row is one Sylow \(${p}\)-subgroup \(P_i\) of order \(${powTex(p, Sy.a)}=${Sy.size}\). Drag the gold handle to pick \(g\).`, tx`上段は \(${Gtex}\) の類等式で、共役類ごとに 1 つのブロックがあり、中心の類は金色です。その下にすべての元を位数とともに並べました。オレンジの元は位数が \(p=${p}\) のべきです。各行が位数 \(${powTex(p, Sy.a)}=${Sy.size}\) のシロー \(${p}\) 部分群 \(P_i\) です。金色のハンドルをドラッグすると \(g\) を選べます。`));
      const lw = 12, cw = (100 - lw) / n, barH = 7, rowH = 5.4, Hs = 2 + barH + 3 + 7 + 4 + np * rowH + 1.5;
      const f = L.stage(L.h('div', '', c1), { w: 100, h: Hs, maxH: 520 });
      const X = (i) => lw + (i + 0.5) * cw, yBar = Hs - 2 - barH, yDot = yBar - 3 - 3.2, yOrd = yDot - 4.6, yRow0 = yOrd - 3.2;
      // class blocks
      A.classes.forEach((c) => {
        const x0 = lw + c[0] * cw, wdt = c.length * cw, cen = c.length === 1;
        f.rect(x0 + 0.25, yBar, wdt - 0.5, barH, { c: cen ? 'hl' : 'c1', fill: cen ? 'hl' : 'c1', fo: cen ? 0.55 : 0.28, w: 1, rx: 2 });
        f.text(x0 + wdt / 2, yBar + barH / 2, String(c.length), { dy: 4, small: true });
      });
      f.text(lw - 1, yBar + barH / 2, T('class', '類'), { dy: 4, small: true, anchor: 'end' });
      // selected column
      f.rect(lw + gIdx * cw + 0.1, yRow0 - np * rowH - 0.2, cw - 0.2, yDot + 3 - (yRow0 - np * rowH - 0.2), { c: 'hl', fill: 'hl', fo: 0.12, w: 1.6, rx: 2, layer: 'under' });
      for (let i = 0; i < n; i++) {
        const o = A.ord[i];
        f.dot(X(i), yDot, { c: i === 0 ? 'ink' : ppow(o) ? 'c2' : 'muted', r: 4.2, layer: 'main' });
        f.text(X(i), yOrd, String(o), { small: true, c: ppow(o) ? 'c2' : 'muted' });
      }
      f.text(lw - 1, yOrd, T('order', '位数'), { small: true, anchor: 'end' });
      Sy.subs.forEach((S, r) => {
        const y = yRow0 - (r + 1) * rowH, fixed = act[r] === r;
        f.text(lw - 1, y + rowH / 2, tx`\(P_{${r + 1}}\)`, { small: true, anchor: 'end', dy: 4, c: fixed ? 'ink' : 'muted' });
        for (let i = 0; i < n; i++) {
          const inP = S.includes(i);
          f.rect(lw + i * cw + 0.35, y + 0.5, cw - 0.7, rowH - 1, inP ? { c: 'c2', fill: 'c2', fo: 0.7, w: 0.8, rx: 1.5 } : { c: 'muted', fill: 'muted', fo: 0.07, nostroke: true, rx: 1.5 });
        }
      });
      f.handle(X(gIdx), yDot, { c: 'hl', r: 6.5, axis: 'x', label: T('the element g', '元 g'), bounds: [lw, 100, yDot, yDot], onDrag: (x) => {
        const i = clamp(Math.floor((x - lw) / cw), 0, n - 1); if (i !== gIdx) ctx.set('g', i);
      } });

      L.setText(L.h('p', 'lab-cap', c2), T(tx`Conjugation by \(g\) permutes the ${np} Sylow \(${p}\)-subgroup${np > 1 ? 's' : ''}: an arrow runs from \(P_i\) to \(gP_ig^{-1}\), and a ring marks a subgroup that \(g\) normalizes.`, tx`\(g\) による共役は ${np} 個のシロー \(${p}\) 部分群を入れ替えます。矢印は \(P_i\) から \(gP_ig^{-1}\) へ向かい、輪は \(g\) が正規化する部分群を示します。`));
      const fa = L.fig(L.h('div', '', c2), { x: [-1.55, 1.55], y: [-1.55, 1.55], equal: true, axes: false, maxH: 330 });
      const pos = (i) => (np === 1 ? [0, 0] : [Math.cos(Math.PI / 2 - (2 * Math.PI * i) / np), Math.sin(Math.PI / 2 - (2 * Math.PI * i) / np)]);
      if (np > 2) fa.line(L.sample(0, 2 * Math.PI, 120, (t) => [Math.cos(t), Math.sin(t)]), { c: 'muted', w: 0.8, dash: '3 4', op: 0.6 });
      for (let i = 0; i < np; i++) {
        const j = act[i], a = pos(i), b = pos(j);
        if (j === i) { fa.circle(a[0], a[1], 0.2, { c: 'hl', w: 2.2 }); continue; }
        const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy);
        const bend = act[j] === i ? 0.22 : 0.12, cxp = mx - (dy / d) * bend * d, cyp = my + (dx / d) * bend * d;
        const curve = L.sample(0, 1, 40, (t) => [(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * cxp + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * cyp + t * t * b[1]]);
        const keep = curve.filter((q) => Math.hypot(q[0] - a[0], q[1] - a[1]) > 0.14 && Math.hypot(q[0] - b[0], q[1] - b[1]) > 0.16);
        if (keep.length > 1) fa.line(keep, { c: 'c1', w: 2, arrow: true });
      }
      for (let i = 0; i < np; i++) {
        const a = pos(i);
        fa.dot(a[0], a[1], { c: 'c2', r: 7 });
        const out = np === 1 ? [0, -0.36] : [a[0] * 0.3, a[1] * 0.3];
        fa.text(a[0] + out[0], a[1] + out[1], tx`\(P_{${i + 1}}\)`, { dy: 5, small: true });
      }
      L.legend(L.h('div', '', ctx.host), [{ c: 'hl', kind: 'fill', label: T(tx`central classes and the chosen \(g\)`, tx`中心の類と選んだ \(g\)`) }, { c: 'c1', kind: 'fill', label: T('other conjugacy classes', 'ほかの共役類') }, { c: 'c2', kind: 'fill', label: T(tx`elements of \(p\)-power order, and the Sylow subgroups`, tx`位数が \(p\) のべきの元とシロー部分群`) }]);

      const fixedCount = act.filter((j, i) => j === i).length;
      const ok1 = np % p === 1, ok2 = Sy.m % np === 0;
      const fac = A.primes.map((q) => { let a = 0, m = n; while (m % q === 0) { m /= q; a++; } return powTex(q, a); }).join('\\cdot ');
      ctx.readout([
        { k: T('order', '位数'), v: tx`\(|${Gtex}|=${n}${A.primes.length > 1 || Sy.a > 1 ? '=' + fac : ''}\)` },
        { k: T('class equation', '類等式'), v: tx`\(${n}=${A.classes.map((c) => c.length).join('+')}\)` },
        { k: tx`\(|Z(G)|\)`, v: tx`\(${A.center}\)` },
        { k: tx`\(n_{${p}}\)`, v: tx`\(${np}\)`, tone: 'key' },
        { k: T('Sylow III', 'シローの第 3 定理'), v: tx`\(${np}\equiv1\ (\mathrm{mod}\ ${p}),\ ${np}\mid ${Sy.m}\)`, tone: ok1 && ok2 ? 'good' : 'warn' },
        { k: tx`\(|N_G(P)|\)`, v: tx`\(${n}/${np}=${n / np}\)` },
        { k: tx`\(g\)`, v: tx`\(${A.name(gIdx)}\)` + T(`, order ${A.ord[gIdx]}`, `、位数 ${A.ord[gIdx]}`) },
      ], np === 1
        ? T(`There is only one Sylow ${p}-subgroup, so every conjugate of it is itself: it is a normal subgroup, fixed by conjugation with every g.${Sy.m === 1 ? ' The group is a p-group, its own Sylow subgroup, and the class equation forces a center larger than one element.' : ''}`, `シロー ${p} 部分群はただ一つなので、その共役はすべて自分自身です。つまり正規部分群で、どの g による共役でも動きません。${Sy.m === 1 ? 'この群は p 群で、それ自身がシロー部分群です。類等式から中心は 1 元より大きくなります。' : ''}`)
        : T(`Conjugation by g fixes ${fixedCount} of the ${np} Sylow ${p}-subgroups. The action is transitive (all Sylow ${p}-subgroups are conjugate), so the stabilizer of one, its normalizer, has index ${np} = ${n}/${n / np}.`, `g による共役は ${np} 個のシロー ${p} 部分群のうち ${fixedCount} 個を動かしません。この作用は推移的（シロー ${p} 部分群はすべて共役）なので、一つの固定部分群つまり正規化群の指数は ${np} = ${n}/${n / np} です。`));
    },
  };
})();
