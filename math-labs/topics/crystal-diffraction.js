'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, DEG = PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const add = (p, q) => [p[0] + q[0], p[1] + q[1], p[2] + q[2]], sub = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
  const mul = (p, s) => [p[0] * s, p[1] * s, p[2] * s], dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
  const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], norm = (p) => Math.hypot(p[0], p[1], p[2]);

  /* ---------------- models (no DOM) ----------------
   * The fourteen Bravais lattices: conventional cell (a, b, c, alpha, beta, gamma), centering translations, a primitive basis,
   * neighbor shells and the hard-sphere packing fraction. c = (c/a) a wherever the system leaves c free; the trigonal R lattice
   * is drawn in its hexagonal (obverse) setting with three lattice points per cell.
   * Diffraction from cubic crystals in crystallographers' units (|k| = 1/lambda, G = (h, k, l)/a): Ewald construction
   * |k0 + G| = |k0|, Bragg's law lambda = 2 d sin(theta), structure factors F = sum f_j exp(2 pi i (h x_j + k y_j + l z_j)).
   */
  const CEN = { P: [], C: [[0.5, 0.5, 0]], I: [[0.5, 0.5, 0.5]], F: [[0.5, 0.5, 0], [0.5, 0, 0.5], [0, 0.5, 0.5]], R: [[2 / 3, 1 / 3, 1 / 3], [1 / 3, 2 / 3, 2 / 3]] };
  const LATS = [
    { sys: 'triclinic', cen: 'P', b: 1.12, al: 78, be: 96, ga: 104, free: true },
    { sys: 'monoclinic', cen: 'P', b: 1.2, al: 90, be: 108, ga: 90, free: true },
    { sys: 'monoclinic', cen: 'C', b: 1.2, al: 90, be: 108, ga: 90, free: true },
    { sys: 'orthorhombic', cen: 'P', b: 1.3, al: 90, be: 90, ga: 90, free: true },
    { sys: 'orthorhombic', cen: 'C', b: 1.3, al: 90, be: 90, ga: 90, free: true },
    { sys: 'orthorhombic', cen: 'I', b: 1.3, al: 90, be: 90, ga: 90, free: true },
    { sys: 'orthorhombic', cen: 'F', b: 1.3, al: 90, be: 90, ga: 90, free: true },
    { sys: 'tetragonal', cen: 'P', b: 1, al: 90, be: 90, ga: 90, free: true },
    { sys: 'tetragonal', cen: 'I', b: 1, al: 90, be: 90, ga: 90, free: true },
    { sys: 'trigonal', cen: 'R', b: 1, al: 90, be: 90, ga: 120, free: true },
    { sys: 'hexagonal', cen: 'P', b: 1, al: 90, be: 90, ga: 120, free: true },
    { sys: 'cubic', cen: 'P', b: 1, al: 90, be: 90, ga: 90, free: false },
    { sys: 'cubic', cen: 'I', b: 1, al: 90, be: 90, ga: 90, free: false },
    { sys: 'cubic', cen: 'F', b: 1, al: 90, be: 90, ga: 90, free: false },
  ];
  function cell(id, ca) {
    const t = LATS[id], c = t.free ? ca : 1, al = t.al * DEG, be = t.be * DEG, ga = t.ga * DEG;
    const A = [1, 0, 0], B = [t.b * Math.cos(ga), t.b * Math.sin(ga), 0];
    const cx = c * Math.cos(be), cy = (c * (Math.cos(al) - Math.cos(be) * Math.cos(ga))) / Math.sin(ga);
    const C = [cx, cy, Math.sqrt(Math.max(0, c * c - cx * cx - cy * cy))];
    const F = (f) => add(add(mul(A, f[0]), mul(B, f[1])), mul(C, f[2]));
    const cen = CEN[t.cen], n = 1 + cen.length;
    let prim;
    if (t.cen === 'P') prim = [A, B, C];
    else if (t.cen === 'C') prim = [mul(add(A, B), 0.5), mul(sub(A, B), 0.5), C];
    else if (t.cen === 'I') prim = [F([-0.5, 0.5, 0.5]), F([0.5, -0.5, 0.5]), F([0.5, 0.5, -0.5])];
    else if (t.cen === 'F') prim = [F([0, 0.5, 0.5]), F([0.5, 0, 0.5]), F([0.5, 0.5, 0])];
    else prim = [F([2 / 3, 1 / 3, 1 / 3]), F([-1 / 3, 1 / 3, 1 / 3]), F([-1 / 3, -2 / 3, 1 / 3])];
    // lattice points inside or on the conventional cell, in fractional coordinates
    const fr = [];
    for (const s of [[0, 0, 0], ...cen]) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) {
      const q = [s[0] + i, s[1] + j, s[2] + k];
      if (q.every((x) => x > -1e-9 && x < 1 + 1e-9) && !fr.some((r) => Math.abs(r[0] - q[0]) + Math.abs(r[1] - q[1]) + Math.abs(r[2] - q[2]) < 1e-9)) fr.push(q);
    }
    const vConv = Math.abs(dot(A, cross(B, C)));
    return { t, A, B, C, c, prim, n, vConv, vPrim: Math.abs(dot(prim[0], cross(prim[1], prim[2]))), points: fr.map((q) => ({ f: q, p: F(q), corner: q.every((x) => Math.abs(x) < 1e-9 || Math.abs(x - 1) < 1e-9) })) };
  }
  // neighbor shells: distances and counts, from a primitive basis
  function shells(prim, nShell = 6, R = 4) {
    const ds = [];
    for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) for (let k = -R; k <= R; k++) {
      if (!i && !j && !k) continue;
      ds.push(norm(add(add(mul(prim[0], i), mul(prim[1], j)), mul(prim[2], k))));
    }
    ds.sort((a, b) => a - b);
    const out = [];
    for (const d of ds) { const last = out[out.length - 1]; if (last && Math.abs(d - last.d) < 1e-6 * last.d) last.n++; else { if (out.length === nShell) break; out.push({ d, n: 1 }); } }
    return out;
  }
  const SIG = { P: [[6, 1], [12, Math.SQRT2], [8, Math.sqrt(3)]], I: [[8, 1], [6, 2 / Math.sqrt(3)], [12, Math.sqrt(8 / 3)]], F: [[12, 1], [6, Math.SQRT2], [24, Math.sqrt(3)]] };
  // which cubic lattice (if any) the shells reveal: compare the first three shells' counts and distance ratios
  function cubicAs(sh) {
    for (const k of ['P', 'I', 'F']) if (SIG[k].every(([n, r], i) => sh[i] && sh[i].n === n && Math.abs(sh[i].d / sh[0].d - r) < 1e-6)) return k;
    return null;
  }
  // families of lattice vectors (fixed fractional coordinates in the conventional cell) in the first three shells at c/a = ca,
  // with each family's length as a function of c/a: the curves cross where shells merge
  const CAX = Array.from({ length: 121 }, (_, i) => 0.5 + i / 60), cellCache = new Map();
  const cellAt = (id, q) => { const k = id + ':' + q.toFixed(4); if (!cellCache.has(k)) cellCache.set(k, cell(id, q)); return cellCache.get(k); };
  function shellFamilies(id, ca) {
    const cl = cell(id, ca), d3 = shells(cl.prim, 3)[2].d, len = (c2, f) => norm(add(add(mul(c2.A, f[0]), mul(c2.B, f[1])), mul(c2.C, f[2])));
    const groups = new Map(), c1 = cell(id, 0.71), c2 = cell(id, 1.93);
    for (const s of [[0, 0, 0], ...CEN[cl.t.cen]]) for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) for (let k = -2; k <= 2; k++) {
      const f = [s[0] + i, s[1] + j, s[2] + k];
      if (f.every((x) => Math.abs(x) < 1e-9) || len(cl, f) > d3 + 1e-9) continue;
      const key = [len(cl, f), len(c1, f), len(c2, f)].map((x) => x.toFixed(6)).join();
      if (!groups.has(key)) groups.set(key, f);
    }
    return [...groups.values()].map((f) => ({ f, d: len(cl, f), curve: CAX.map((q) => [q, len(cellAt(id, q), f)]) })).sort((a, b) => a.d - b.d);
  }
  const packing = (cl, sh) => ((4 / 3) * PI * (sh[0].d / 2) ** 3) / cl.vPrim;

  /* cubic crystals for diffraction: lattice type, lattice constant (angstrom), atoms of the conventional cell with electron counts */
  const FCCp = [[0, 0, 0], [0.5, 0.5, 0], [0.5, 0, 0.5], [0, 0.5, 0.5]];
  const shift = (ps, d) => ps.map((p) => [p[0] + d[0], p[1] + d[1], p[2] + d[2]]);
  const XT = [
    { key: 'Po', type: 'P', a: 3.359, atoms: [{ p: [0, 0, 0], Z: 84, el: 'Po' }] },
    { key: 'Fe', type: 'I', a: 2.8665, atoms: [[0, 0, 0], [0.5, 0.5, 0.5]].map((p) => ({ p, Z: 26, el: 'Fe' })) },
    { key: 'Cu', type: 'F', a: 3.6149, atoms: FCCp.map((p) => ({ p, Z: 29, el: 'Cu' })) },
    { key: 'NaCl', type: 'F', a: 5.6402, atoms: [...FCCp.map((p) => ({ p, Z: 10, el: 'Na' })), ...shift(FCCp, [0.5, 0, 0]).map((p) => ({ p, Z: 18, el: 'Cl' }))] },
    { key: 'KCl', type: 'F', a: 6.2931, atoms: [...FCCp.map((p) => ({ p, Z: 18, el: 'K' })), ...shift(FCCp, [0.5, 0, 0]).map((p) => ({ p, Z: 18, el: 'Cl' }))] },
    { key: 'CsCl', type: 'P', a: 4.123, atoms: [{ p: [0, 0, 0], Z: 54, el: 'Cs' }, { p: [0.5, 0.5, 0.5], Z: 18, el: 'Cl' }] },
    { key: 'Si', type: 'F', a: 5.431, atoms: [...FCCp, ...shift(FCCp, [0.25, 0.25, 0.25])].map((p) => ({ p, Z: 14, el: 'Si' })) },
  ];
  const LAM_CU = 1.5406;
  // a common smooth falloff of the atomic form factors with s = sin(theta)/lambda (schematic: real f_j differ in shape)
  const ffall = (s) => Math.exp(-3.2 * s * s);
  function structureFactor(x, h, k, l) {
    const d2 = h * h + k * k + l * l, s = d2 ? Math.sqrt(d2) / (2 * x.a) : 0, g = ffall(s);
    let re = 0, im = 0; const terms = [];
    for (const at of x.atoms) {
      const ph = 2 * PI * (h * at.p[0] + k * at.p[1] + l * at.p[2]), f = at.Z * g;
      terms.push({ f, ph, el: at.el }); re += f * Math.cos(ph); im += f * Math.sin(ph);
    }
    return { re, im, F2: re * re + im * im, terms, s };
  }
  const dSpacing = (a, h, k, l) => a / Math.sqrt(h * h + k * k + l * l);
  const twoTheta = (lam, d) => (lam / (2 * d) <= 1 ? 2 * Math.asin(lam / (2 * d)) : NaN);
  function multiplicity(h, k, l) {
    const key = [Math.abs(h), Math.abs(k), Math.abs(l)].sort((a, b) => a - b).join(), m = Math.max(Math.abs(h), Math.abs(k), Math.abs(l));
    let c = 0;
    for (let i = -m; i <= m; i++) for (let j = -m; j <= m; j++) for (let q = -m; q <= m; q++) if ([Math.abs(i), Math.abs(j), Math.abs(q)].sort((a, b) => a - b).join() === key) c++;
    return c;
  }
  const lp = (tt) => (1 + Math.cos(tt) ** 2) / (Math.sin(tt / 2) ** 2 * Math.cos(tt / 2));
  // powder pattern: one entry per family h >= k >= l >= 0
  function powder(x, lam = LAM_CU, ttMax = 150 * DEG) {
    const out = [];
    for (let h = 0; h <= 12; h++) for (let k = 0; k <= h; k++) for (let l = 0; l <= k; l++) {
      if (!h) continue;
      const d = dSpacing(x.a, h, k, l), tt = twoTheta(lam, d);
      if (!(tt < ttMax)) continue;
      const F = structureFactor(x, h, k, l), m = multiplicity(h, k, l);
      out.push({ h, k, l, d, tt, F2: F.F2 < 1e-8 ? 0 : F.F2, m, I: (F.F2 < 1e-8 ? 0 : F.F2) * m * lp(tt) });
    }
    const top = Math.max(...out.map((q) => q.I));
    out.forEach((q) => { q.rel = (100 * q.I) / top; });
    return out.sort((a, b) => a.tt - b.tt);
  }
  const allowed = (type, h, k, l) => type === 'P' || (type === 'I' ? (h + k + l) % 2 === 0 : (((h & 1) === (k & 1)) && ((k & 1) === (l & 1))));
  // Ewald: reciprocal points of a cubic crystal rotated by omega about z, beam along +x; the wavelength each point would reflect
  function ewald(x, omega, gMax) {
    const pts = [], c = Math.cos(omega), s = Math.sin(omega), n = Math.ceil(gMax * x.a);
    for (let h = -n; h <= n; h++) for (let k = -n; k <= n; k++) for (let l = -n; l <= n; l++) {
      if (!h && !k && !l) continue;
      const G = [h / x.a, k / x.a, l / x.a], g = norm(G); if (g > gMax) continue;
      if (structureFactor(x, h, k, l).F2 < 1e-6) continue;
      const Gr = [c * G[0] - s * G[1], s * G[0] + c * G[1], G[2]];
      pts.push({ h, k, l, G: Gr, g, lamG: Gr[0] < 0 ? (-2 * Gr[0]) / (g * g) : Infinity });
    }
    return pts;
  }
  const M = { LATS, cell, shells, shellFamilies, cubicAs, packing, XT, structureFactor, dSpacing, twoTheta, multiplicity, powder, allowed, ewald, lp, LAM_CU };
  (window.LabModels = window.LabModels || {})['crystal-diffraction'] = M;

  const SYS = { triclinic: ['triclinic', '三斜晶系'], monoclinic: ['monoclinic', '単斜晶系'], orthorhombic: ['orthorhombic', '直方晶系'], tetragonal: ['tetragonal', '正方晶系'], trigonal: ['trigonal', '三方晶系'], hexagonal: ['hexagonal', '六方晶系'], cubic: ['cubic', '立方晶系'] };
  const CENN = { P: ['primitive P', '単純 P'], C: ['base-centered C', '底心 C'], I: ['body-centered I', '体心 I'], F: ['face-centered F', '面心 F'], R: ['rhombohedral R', '菱面体 R'] };
  const CUBN = { P: ['simple cubic', '単純立方'], I: ['body-centered cubic', '体心立方'], F: ['face-centered cubic', '面心立方'] };
  const segsOfCell = (O, A, B, C) => {
    const P = (i, j, k) => add(add(add(O, mul(A, i)), mul(B, j)), mul(C, k)), s = [];
    for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { s.push([P(i, j, 0), P(i, j, 1)]); s.push([P(i, 0, j), P(i, 1, j)]); s.push([P(0, i, j), P(1, i, j)]); }
    return s;
  };

  /* ================= 1. Bravais lattices (3D) ================= */
  D['xtal-bravais'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx;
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
      const id = v.lat, cl = cell(id, v.ca), t = cl.t, sh = shells(cl.prim, 6), cub = cubicAs(sh), pf = packing(cl, sh);
      L.setText(st.cap1, T(tx`The conventional cell (heavy edges) with every lattice point on it: corners in blue, centering points in orange. The thin violet cell is a primitive cell spanned by \(\mathbf a_1,\mathbf a_2,\mathbf a_3\), holding one lattice point. ${t.free ? 'Drag the gold handle up or down to change \\(c/a\\).' : 'In the cubic system \\(c=a\\) is fixed.'}`, tx`慣用単位胞（太い辺）とその上のすべての格子点です。頂点は青、心の点はオレンジです。細い紫の胞は \(\mathbf a_1,\mathbf a_2,\mathbf a_3\) が張る基本単位胞で、格子点を 1 個だけ含みます。${t.free ? '金色のハンドルを上下にドラッグすると \\(c/a\\) が変わります。' : '立方晶系では \\(c=a\\) に固定されています。'}`));
      L.setText(st.cap2, T(tx`Neighbor shells: how many lattice points lie at each distance from a given one, in units of \(a\). The first bar is the coordination number.`, tx`近接殻：ある格子点から各距離に何個の格子点があるかを、\(a\) を単位として示しています。最初の棒が配位数です。`));
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const dTop = Math.max(2, sh[sh.length - 1].d * 1.08), nTop = Math.max(...sh.map((q) => q.n)) * 1.18;
      const f = L.fig(st.g2, { x: [0, dTop], y: [0, nTop], aspect: 0.5, maxH: 220, xlabel: T(tx`distance \(r/a\)`, tx`距離 \(r/a\)`), ylabel: T('neighbors', '個数') });
      sh.forEach((q, i) => { f.rect(q.d - dTop * 0.012, 0, dTop * 0.024, q.n, { c: i ? 'c1' : 'c2', fill: true, fo: 0.85, nostroke: true }); f.text(q.d, q.n, String(q.n), { small: true, dy: -6 }); });
      if (t.free) {
        L.setText(st.cap3, T(tx`The nearest-neighbor distances as \(c/a\) varies, for this centering. Where shells merge, the lattice gains symmetry; drag the gold point.`, tx`この心の型で \(c/a\) を変えたときの近接距離です。殻が合わさるところで格子は対称性を増します。金色の点をドラッグしてください。`));
        const fams = shellFamilies(id, v.ca);
        const g = L.fig(st.g3, { x: [0.5, 2.5], y: [0, 2.2], aspect: 0.5, maxH: 220, xlabel: tx`\(c/a\)`, ylabel: T(tx`shell distance \(r/a\)`, tx`殻の距離 \(r/a\)`) });
        fams.forEach((fm, j) => g.line(fm.curve, { c: ['c2', 'c1', 'c3', 'c4', 'muted', 'muted'][Math.min(5, j)], w: 2.2 }));
        for (const [r, lab] of [[1, '1'], [Math.SQRT2, '\\sqrt2'], [Math.sqrt(6), '\\sqrt6'], [Math.sqrt(1.5), '\\sqrt{3/2}'], [Math.sqrt(6) / 4, '\\tfrac{\\sqrt6}{4}']]) {
          const c2 = cubicAs(shells(cell(id, r).prim, 4));
          if (c2) { g.vline(r, { c: 'muted', dash: '3 4' }); g.text(r, 0.12, { P: 'SC', I: 'BCC', F: 'FCC' }[c2], { small: true, anchor: 'start', dx: 4 }); }
        }
        g.handle(v.ca, sh[0].d, { c: 'hl', axis: 'x', bounds: [0.5, 2.5, 0, 2.2], label: tx`\(c/a\)`, onDrag: (x) => ctx.set('ca', Math.round(clamp(x, 0.5, 2.5) * 100) / 100) });
      } else {
        L.setText(st.cap3, T('The three cubic lattices, with their packing fractions for touching spheres.', '3 つの立方格子と、接する球で詰めたときの充塡率です。'));
        const g = L.fig(st.g3, { x: [0, 3], y: [0, 0.85], aspect: 0.5, maxH: 220, ylabel: T('packing fraction', '充塡率'), ticksX: [[0.5, 'P'], [1.5, 'I'], [2.5, 'F']] });
        [['P', PI / 6], ['I', (PI * Math.sqrt(3)) / 8], ['F', PI / (3 * Math.SQRT2)]].forEach(([k, val], i) => { g.rect(i + 0.2, 0, 0.6, val, { c: k === t.cen ? 'hl' : 'c1', fill: true, fo: 0.85, nostroke: true }); g.text(i + 0.5, val, fmt(val, 3), { small: true, dy: -6 }); });
      }
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c1', kind: 'dot', label: T('corner lattice points', '頂点の格子点') }, { c: 'c2', kind: 'dot', label: T('centering lattice points; nearest shell', '心の格子点、最近接殻') }, { c: 'c4', label: T(tx`primitive cell \(\mathbf a_1,\mathbf a_2,\mathbf a_3\)`, tx`基本単位胞 \(\mathbf a_1,\mathbf a_2,\mathbf a_3\)`) }]);
      ctx.readout([
        { k: T('lattice', '格子'), v: T(`${SYS[t.sys][0]}, ${CENN[t.cen][0]}`, `${SYS[t.sys][1]}、${CENN[t.cen][1]}`), tone: 'key' },
        { k: T(tx`lattice points per conventional cell; \(V_{\mathrm{conv}}/V_{\mathrm{prim}}\)`, tx`慣用単位胞あたりの格子点数、\(V_{\mathrm{conv}}/V_{\mathrm{prim}}\)`), v: tx`\(${cl.n};\ ${fmt(cl.vConv / cl.vPrim, 4)}\)` },
        { k: T(tx`coordination number; nearest distance \(r_1/a\)`, tx`配位数、最近接距離 \(r_1/a\)`), v: tx`\(${sh[0].n};\ ${fmt(sh[0].d, 4)}\)` },
        { k: T('packing fraction of touching spheres', '接する球の充塡率'), v: fmt(pf, 4), tone: cub && t.sys !== 'cubic' ? 'good' : undefined },
      ], cub && t.sys !== 'cubic' ? T(`At this c/a the lattice is the ${CUBN[cub][0]} lattice in disguise: its neighbor shells match exactly.`, `この c/a では、この格子は姿を変えた${CUBN[cub][1]}格子です。近接殻が完全に一致します。`).replace(/c\/a/g, tx`\(c/a\)`)
        : T('Every lattice point sees the same surroundings: the shells are the same from any point, which is what makes it a lattice.', 'どの格子点も同じ環境を見ています。殻はどの点から見ても同じで、それが格子であるということです。'));
      const ctr = mul(add(add(cl.A, cl.B), cl.C), 0.5);
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.95 : 0.82, maxH: 520, camera: [3.6, -2.4, 2.2], target: [0.55, 0.55, 0.6], fov: 34,
        label: T('3D conventional cell of the chosen Bravais lattice. Drag to rotate.', '選んだブラベー格子の 3D の慣用単位胞。ドラッグで回転できます。'),
        init(S) {
          st.flat = false;
          st.edges = S.lines([], { c: 'ink', opacity: 0.85, w: 2.2 });
          st.pedges = S.lines([], { c: 'c4', opacity: 0.8, w: 1.4 });
          st.atoms = S.points([[0, 0, 0]], { max: 32, colours: [S.colour('c1')], radii: [0.1], rough: 0.25, metal: 0.4, coat: 0.8 });
          st.arr = [0, 1, 2].map(() => S.arrow([0, 0, 0], [0.1, 0, 0], { c: 'c4', r: 0.014 }));
          st.alab = [1, 2, 3].map((i) => S.label(tx`\(\mathbf a_${i}\)`, [0, 0, 0], { small: true }));
          st.clab = S.label(tx`\(c\)`, [0, 0, 0], { small: true });
          st.hdl = S.handle([0, 0, 0], { r: 0.075, c: 'hl', facing: true, onDrag: (q) => {
            const c2 = cell(ctx.state.lastId ?? id, 1), kz = c2.C[2];
            const ca = Math.round(clamp(q.z / Math.max(0.2, kz), 0.5, 2.5) * 100) / 100;
            ctx.set('ca', ca);
            const c3 = cell(ctx.state.lastId ?? id, ca); return add(c3.C, mul(add(c3.A, c3.B), 0.5));
          } });
        },
        update(S) {
          st.lastId = id;
          st.edges.update(segsOfCell([0, 0, 0], cl.A, cl.B, cl.C));
          st.pedges.update(segsOfCell([0, 0, 0], ...cl.prim));
          const big = 0.11 * Math.min(1, Math.cbrt(cl.vPrim) * 1.1);
          st.atoms.update(cl.points.map((q) => q.p), cl.points.map((q) => S.colour(q.corner ? 'c1' : 'c2')), cl.points.map(() => big));
          cl.prim.forEach((a, i) => { st.arr[i].set([0, 0, 0], a); st.alab[i].set(add(mul(a, 1.08), [0, 0, 0.05])); });
          const top = add(cl.C, mul(add(cl.A, cl.B), 0.5));
          st.hdl.at(top); st.hdl.enable(t.free);
          st.clab.set(add(mul(cl.C, 0.55), [-0.08, -0.08, 0])); st.clab.show(true);
          if (st.lookId !== id) { st.lookId = id; const k = Math.max(1, norm(add(add(cl.A, cl.B), cl.C)) / 1.9); S.look([ctr[0] + 3.1 * k, ctr[1] - 2.9 * k, ctr[2] + 1.7 * k], ctr, true); }
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const pr = (p) => [p[0] + 0.45 * p[2], p[1] + 0.3 * p[2]], all = segsOfCell([0, 0, 0], cl.A, cl.B, cl.C).flat().map(pr);
          const xs = all.map((q) => q[0]), ys = all.map((q) => q[1]);
          const h = L.fig(st.v3, { x: [Math.min(...xs) - 0.3, Math.max(...xs) + 0.3], y: [Math.min(...ys) - 0.35, Math.max(...ys) + 0.3], equal: true, axes: false, grid: false, maxH: 360 });
          for (const [a, b] of segsOfCell([0, 0, 0], cl.A, cl.B, cl.C)) h.seg(pr(a), pr(b), { c: 'ink', w: 1.6 });
          for (const q of cl.points) h.dot(...pr(q.p), { c: q.corner ? 'c1' : 'c2', r: 5 });
          h.text((Math.min(...xs) + Math.max(...xs)) / 2, Math.min(...ys) - 0.2, T('oblique projection', '斜投影'), { small: true });
        },
      });
    },
  };

  /* ================= 2. the Ewald sphere (3D) ================= */
  const EW_XT = [2, 1, 3, 6], TOL = 0.01, SC3 = 2.2;
  const XTN = { Cu: ['copper (fcc)', '銅（面心立方）'], Fe: [tx`\(\alpha\)-iron (bcc)`, tx`\(\alpha\) 鉄（体心立方）`], NaCl: ['rock salt NaCl', '岩塩 NaCl'], Si: ['silicon (diamond)', 'ケイ素（ダイヤモンド構造）'] };
  function litSet(x, lam, omega, mode) {
    const gMax = 2 / lam, pts = ewald(x, omega, gMax), lamMax = 2 * lam;
    for (const p of pts) p.lit = mode === 1 ? p.lamG >= lam && p.lamG <= lamMax : Math.abs(p.lamG - lam) / lam < TOL;
    return { pts, gMax, lamMax };
  }
  const hklTx = (p) => `${p.h < 0 ? `\\bar{${-p.h}}` : p.h}${p.k < 0 ? `\\bar{${-p.k}}` : p.k}${p.l < 0 ? `\\bar{${-p.l}}` : p.l}`;
  D['xtal-ewald'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const x = XT[EW_XT[v.xt]], lam = v.lam, om = v.omega * DEG, mode = v.mode;
      const { pts, gMax, lamMax } = litSet(x, lam, om, mode), lit = pts.filter((p) => p.lit);
      L.setText(st.cap1, mode === 1
        ? T(tx`A white beam with wavelengths from \(\lambda\) to \(2\lambda\) along \(+x\): every reciprocal-lattice point between the two Ewald spheres (gold) satisfies Bragg's law for some wavelength in the beam, and sends a diffracted beam (orange) out of the crystal.`, tx`波長が \(\lambda\) から \(2\lambda\) までの白色ビームが \(+x\) 方向に進みます。2 つのエヴァルト球の間にある逆格子点（金）は、ビームのどれかの波長でブラッグの法則を満たし、結晶から回折ビーム（オレンジ）を出します。`)
        : T(tx`A monochromatic beam along \(+x\), \(|\mathbf k_0|=1/\lambda\). The Ewald sphere passes through the origin of reciprocal space; a reflection lights up (gold) when a reciprocal-lattice point \(\mathbf G\) lies on it, and the diffracted beam \(\mathbf k=\mathbf k_0+\mathbf G\) (orange) leaves from the sphere's center.`, tx`単色ビームが \(+x\) 方向に進み、\(|\mathbf k_0|=1/\lambda\) です。エヴァルト球は逆空間の原点を通ります。逆格子点 \(\mathbf G\) が球面上にあると反射が光り（金）、回折ビーム \(\mathbf k=\mathbf k_0+\mathbf G\)（オレンジ）が球の中心から出ます。`));
      L.setText(st.cap2, T(tx`The section \(l=0\) of reciprocal space, with the Ewald circle. Drag the gold point to rotate the crystal by \(\omega\) about the vertical axis.`, tx`逆空間の断面 \(l=0\) とエヴァルト円です。金色の点をドラッグすると、結晶が鉛直軸のまわりに \(\omega\) だけ回ります。`));
      st.g2.replaceChildren();
      const R = gMax * 1.05;
      const f = L.fig(st.g2, { x: [-R, R], y: [-R, R], equal: true, maxH: 380, xlabel: tx`\(G_x\ (\text{Å}^{-1})\)`, ylabel: tx`\(G_y\)` });
      const circ = (lm, o) => f.line(L.sample(0, 2 * PI, 200, (t) => [-1 / lm + Math.cos(t) / lm, Math.sin(t) / lm]), o);
      if (mode === 1) { f.poly([...L.sample(0, 2 * PI, 160, (t) => [-1 / lam + Math.cos(t) / lam, Math.sin(t) / lam])], { c: 'c3', fill: true, fo: 0.12, nostroke: true, layer: 'under' }); f.poly([...L.sample(0, 2 * PI, 160, (t) => [-1 / lamMax + Math.cos(t) / lamMax, Math.sin(t) / lamMax])], { c: 'plate', fill: 'plate', fo: 1, nostroke: true, layer: 'under' }); circ(lamMax, { c: 'c3', w: 1.6 }); }
      circ(lam, { c: 'c3', w: 2.2 });
      f.line(L.sample(0, 2 * PI, 160, (t) => [gMax * Math.cos(t), gMax * Math.sin(t)]), { c: 'muted', dash: '3 4', w: 1 });
      const sec = pts.filter((p) => p.l === 0);
      for (const p of sec) if (!p.lit) f.dot(p.G[0], p.G[1], { c: 'muted', r: 2.6 });
      f.arrow([-1 / lam, 0], [0, 0], { c: 'c1', w: 2.2 });
      for (const p of sec) if (p.lit) { const cx = mode === 1 ? -1 / p.lamG : -1 / lam; f.arrow([cx, 0], [p.G[0], p.G[1]], { c: 'c2', w: 1.8 }); f.dot(p.G[0], p.G[1], { c: 'hl', r: 5 }); f.text(p.G[0], p.G[1], tx`\(${hklTx(p)}\)`, { small: true, dy: -9 }); }
      f.dot(0, 0, { c: 'ink', r: 3.5 });
      const hr = Math.min(gMax * 0.95, 3 / x.a);
      f.seg([0, 0], [hr * Math.cos(om), hr * Math.sin(om)], { c: 'muted', w: 1.4, layer: 'under' });
      f.handle(hr * Math.cos(om), hr * Math.sin(om), { c: 'hl', label: tx`\(\mathbf a^*\)`, onDrag: (X, Y) => ctx.set('omega', Math.round((Math.atan2(Y, X) / DEG) * 2) / 2) });
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c1', label: T(tx`incident beam \(\mathbf k_0\)`, tx`入射ビーム \(\mathbf k_0\)`) }, { c: 'c2', label: T(tx`diffracted beams \(\mathbf k_0+\mathbf G\)`, tx`回折ビーム \(\mathbf k_0+\mathbf G\)`) }, { c: 'c3', label: T('Ewald sphere', 'エヴァルト球') }, { c: 'hl', kind: 'dot', label: T('reflecting point', '反射する点') }, { c: 'muted', dash: true, label: T(tx`limiting sphere \(|\mathbf G|=2/\lambda\)`, tx`限界球 \(|\mathbf G|=2/\lambda\)`) }]);
      const rows = lit.slice().sort((p, q) => p.g - q.g).slice(0, 4).map((p) => { const d = 1 / p.g, lw = mode === 1 ? p.lamG : lam; return tx`\((${hklTx(p)})\): \(d=${fmt(d, 3)}\,\text{Å}\), \(2\theta=${fmt((2 * Math.asin(Math.min(1, lw / (2 * d)))) / DEG, 4)}^\circ\)${mode === 1 ? tx`, \(\lambda=${fmt(lw, 3)}\)` : ''}`; });
      ctx.readout([
        { k: T('crystal; lattice constant', '結晶、格子定数'), v: T(`${XTN[x.key][0]}; `, `${XTN[x.key][1]}、`) + tx`\(a=${fmt(x.a, 5)}\,\text{Å}\)` },
        { k: T('reflections lit', '光っている反射'), v: String(lit.length), tone: lit.length ? 'good' : 'warn' },
        ...rows.map((r, i) => ({ k: i ? '' : T('strongest-angle list', '反射の一覧'), v: r, tone: i ? undefined : 'key' })),
      ], mode === 1 ? T('A Laue photograph needs no rotation: the band of wavelengths fattens the sphere into a shell, which always holds lattice points.', 'ラウエ写真には回転が要りません。波長の幅が球を殻に太らせ、殻には必ず格子点が入るからです。')
        : T('With one wavelength, a fixed crystal almost never diffracts: the sphere must be turned through the lattice, and each point flashes as the sphere passes it.', '波長が 1 つだけなら、止まった結晶はほとんど回折しません。球を格子の中で回す必要があり、球が通り過ぎるたびに各点が光ります。'));
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.95 : 0.85, maxH: 520, camera: [-2.4, -6.4, 4.2], target: [-0.9, 0, 0], fov: 34,
        label: T('3D Ewald sphere and reciprocal lattice. Drag to rotate.', '3D のエヴァルト球と逆格子。ドラッグで回転できます。'),
        init(S) {
          st.flat = false;
          const sph = (o) => S.surface(() => [0, 0, 0], { u: [0, PI], v: [0, 2 * PI], nu: 40, nv: 64, c: 'c3', opacity: o, rough: 0.3, coat: 0.4, wire: true, wireEvery: 5, wireEveryV: 8 });
          st.sph = [sph(0.12), sph(0.08)]; st.sph.forEach((m) => { m.castShadow = false; m.renderOrder = 2; });
          st.pts = S.points([[0, 0, 0]], { max: 2600, colours: [S.colour('muted')], radii: [0.02], rough: 0.4 });
          st.o = S.sphere([0, 0, 0], 0.05, { c: 'ink' });
          st.k0 = S.arrow([0, 0, 0], [0.1, 0, 0], { c: 'c1', r: 0.022 });
          st.kk = Array.from({ length: 24 }, () => S.arrow([0, 0, 0], [0.1, 0, 0], { c: 'c2', r: 0.013 }));
          st.k0lab = S.label(tx`\(\mathbf k_0\)`, [0, 0, 0], { small: true });
          st.olab = S.label(T('origin', '原点'), [0, 0, 0], { small: true });
        },
        update(S) {
          const sphere = (lm) => (u, w) => [SC3 * (-1 / lm + Math.sin(u) * Math.cos(w) / lm), SC3 * (Math.sin(u) * Math.sin(w) / lm), SC3 * (Math.cos(u) / lm)];
          st.sph[0].update(sphere(lam)); st.sph[1].visible = mode === 1; if (mode === 1) st.sph[1].update(sphere(lamMax));
          st.pts.update(pts.map((p) => mul(p.G, SC3)), pts.map((p) => S.colour(p.lit ? 'hl' : 'muted')), pts.map((p) => (p.lit ? 0.06 : 0.022)));
          st.k0.set([-SC3 / lam, 0, 0], [SC3 / lam, 0, 0]);
          st.k0lab.set([-SC3 / lam / 2, 0, 0.12]); st.olab.set([0.08, 0, -0.18]);
          st.kk.forEach((a, i) => {
            const p = lit[i]; a.visible = !!p;
            if (p) { const lw = mode === 1 ? p.lamG : lam, c0 = [-SC3 / lw, 0, 0]; a.set(c0, sub(mul(p.G, SC3), c0)); }
          });
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          L.setText(L.h('p', 'lab-cap', st.v3), T(tx`Side view: every reciprocal-lattice point projected on the \(G_x G_z\) plane, with the Ewald circle.`, tx`横から見た図です。すべての逆格子点を \(G_x G_z\) 平面に射影し、エヴァルト円と重ねています。`));
          const h = L.fig(st.v3, { x: [-R, R], y: [-R, R], equal: true, maxH: 380, xlabel: tx`\(G_x\)`, ylabel: tx`\(G_z\)` });
          h.line(L.sample(0, 2 * PI, 200, (t) => [-1 / lam + Math.cos(t) / lam, Math.sin(t) / lam]), { c: 'c3', w: 2 });
          for (const p of pts) h.dot(p.G[0], p.G[2], { c: p.lit ? 'hl' : 'muted', r: p.lit ? 4.5 : 2 });
        },
      });
    },
  };

  /* ================= 3. structure factors and systematic absences ================= */
  const SFN = [['simple cubic Po', '単純立方 Po'], [tx`bcc \(\alpha\)-Fe`, tx`体心立方 \(\alpha\)-Fe`], ['fcc Cu', '面心立方 Cu'], ['rock salt NaCl', '岩塩 NaCl'], ['rock salt KCl', '岩塩 KCl'], ['cesium chloride CsCl', '塩化セシウム CsCl'], ['diamond Si', 'ダイヤモンド構造 Si']];
  D['xtal-structure-factor'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const x = XT[v.st], h = v.h, k = v.k, l = v.l, F = structureFactor(x, h, k, l), zero = !h && !k && !l;
      const pw = powder(x), sumF = F.terms.reduce((s, q) => s + q.f, 0);
      const fam = [Math.abs(h), Math.abs(k), Math.abs(l)].sort((a, b) => b - a), cur = pw.find((q) => q.h === fam[0] && q.k === fam[1] && q.l === fam[2]);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Each atom of the cell adds a phasor \(f_je^{2\pi i(hx_j+ky_j+lz_j)}\); the gold arrow is their sum \(F_{hkl}\). When the phasors close into a loop, \(F=0\) and the reflection is absent. Phasors along one line are drawn slightly apart so that each stays visible. Play adds them one at a time.`, tx`単位胞の各原子はフェーザー \(f_je^{2\pi i(hx_j+ky_j+lz_j)}\) を加え、金色の矢印がその和 \(F_{hkl}\) です。フェーザーが閉じた輪になると \(F=0\) で、反射は消えます。1 本の直線に沿うフェーザーは、見分けられるよう少しずらして描いています。再生すると 1 つずつ加わります。`));
      // extent of the head-to-tail chain; collinear phasors (all phases multiples of pi) are staggered so they stay visible
      const flat = F.terms.every((q) => Math.abs(Math.sin(q.ph)) < 1e-9), stag = flat ? 0.045 : 0;
      let ext = Math.hypot(F.re, F.im), cx = 0, cy = 0; for (const q of F.terms) { cx += q.f * Math.cos(q.ph); cy += q.f * Math.sin(q.ph); ext = Math.max(ext, Math.hypot(cx, cy)); }
      const Rm = Math.max(ext, sumF * 0.25) * 1.18, step = [5, 10, 20, 25, 50, 100, 200, 250, 500].find((u) => Rm / u <= 3) || 1000, tk = L.seq(7, (i) => (i - 3) * step).filter((u) => Math.abs(u) <= Rm).map((u) => [u, String(u)]);
      const f = L.fig(c1, { x: [-Rm, Rm], y: [-Rm, Rm], equal: true, maxH: 330, ticksX: tk, ticksY: tk, xlabel: tx`\(\operatorname{Re}F\)`, ylabel: tx`\(\operatorname{Im}F\)` });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Powder pattern for Cu \(K\alpha\) X-rays, \(\lambda=1.5406\,\text{Å}\): intensity \(\propto m|F|^2\) times the Lorentz and polarization factor. Open circles mark reflections the lattice allows but the structure factor kills.`, tx`Cu の \(K\alpha\) X 線（\(\lambda=1.5406\,\text{Å}\)）による粉末パターンです。強度は \(m|F|^2\) にローレンツ・偏光因子を掛けたものに比例します。白丸は、格子としては許されるのに構造因子が消してしまう反射です。`));
      const g = L.fig(c2, { x: [10, 120], y: [0, 126], aspect: 0.75, maxH: 330, xlabel: tx`\(2\theta\ (^\circ)\)`, ylabel: T('relative intensity', '相対強度') });
      for (const q of pw) {
        const t2 = q.tt / DEG; if (t2 > 120) continue;
        const isCur = cur && q === cur;
        if (q.F2 === 0) g.dot(t2, 1.6, { c: isCur ? 'hl' : 'muted', r: isCur ? 4.5 : 3, hollow: true });
        else { g.seg([t2, 0], [t2, q.rel], { c: isCur ? 'hl' : 'c1', w: isCur ? 3.4 : 2.2 }); if (q.rel > 12 || isCur) g.text(t2, q.rel, tx`\(${q.h}${q.k}${q.l}\)`, { small: true, dy: -7 }); }
      }
      L.legend(ctx.host, [{ c: 'c1', label: T('cation or single element', '陽イオンまたは単体の原子') }, { c: 'c2', label: T('anion', '陰イオン') }, { c: 'hl', label: tx`\(F_{hkl}\)` }, { c: 'muted', kind: 'dot', label: T('systematic absence', '消滅則による消滅') }]);
      const anion = (el) => el === 'Cl';
      const DUR = 3, nT = F.terms.length;
      const draw = (u) => {
        f.clear('over');
        const m = Math.min(nT, Math.floor(u * nT + 1e-9));
        let p = [0, 0];
        for (let i = 0; i < m; i++) { const q = F.terms[i], d = [q.f * Math.cos(q.ph), q.f * Math.sin(q.ph)], e = [p[0] + d[0], p[1] + d[1]], oy = stag * Rm * (i + 1); f.arrow([p[0], p[1] + oy], [e[0], e[1] + oy], { c: anion(q.el) ? 'c2' : 'c1', w: 2, layer: 'over' }); p = e; }
        if (m === nT) { if (Math.hypot(p[0], p[1]) > 1e-6 * sumF) f.arrow([0, 0], p, { c: 'hl', w: 3.6, layer: 'over' }); else f.dot(0, 0, { c: 'hl', r: 6, hollow: true }); }
      };
      ctx.state.anim = L.animator(ctx.host, (dt, t, lab) => { const u = Math.min(1, t / DUR); draw(u); lab.textContent = u < 1 ? T(`atom ${Math.min(nT, Math.floor(u * nT) + 1)} of ${nT}`, `原子 ${Math.min(nT, Math.floor(u * nT) + 1)} / ${nT}`) : ''; return t < DUR; }, { autoplay: false, once: true, duration: DUR, initialT: DUR });
      const d = zero ? Infinity : dSpacing(x.a, h, k, l), tt = zero ? 0 : twoTheta(LAM_CU, d);
      ctx.readout([
        { k: T('structure', '構造'), v: T(SFN[v.st][0], SFN[v.st][1]) + tx`, \(a=${fmt(x.a, 5)}\,\text{Å}\)` },
        { k: tx`\(|F_{hkl}|^2\)`, v: F.F2 < 1e-8 ? '0' : fmt(F.F2, 4), tone: F.F2 < 1e-8 ? 'warn' : 'key' },
        { k: T(tx`\(d_{hkl}=a/\sqrt{h^2+k^2+l^2}\) and \(2\theta\)`, tx`\(d_{hkl}=a/\sqrt{h^2+k^2+l^2}\) と \(2\theta\)`), v: zero ? T('forward beam', '前方ビーム') : Number.isFinite(tt) ? tx`\(${fmt(d, 4)}\,\text{Å}\), \(${fmt(tt / DEG, 4)}^\circ\)` : tx`\(${fmt(d, 4)}\,\text{Å}\)` + T(', beyond the limit λ > 2d', '、λ > 2d で届きません').replace('λ > 2d', tx`\(\lambda>2d\)`) },
        { k: T(tx`multiplicity \(m\)`, tx`多重度 \(m\)`), v: zero ? '1' : String(multiplicity(h, k, l)) },
      ], F.F2 < 1e-8 && !zero ? T('Absent: the lattice has a point at G, but the waves scattered by the atoms of the cell cancel exactly.', '消滅：逆格子には G の点がありますが、単位胞の原子が散乱する波がちょうど打ち消し合います。').replace(/ G/g, tx` \(\mathbf G\)`)
        : T('Present: the phasors do not close, and the intensity is proportional to the square of the gold arrow.', '出現：フェーザーは閉じず、強度は金色の矢印の長さの 2 乗に比例します。'));
    },
  };
})();
