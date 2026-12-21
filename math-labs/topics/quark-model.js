'use strict';
(() => {
  const L = window.Lab, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180, R3 = Math.sqrt(3);
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * 1. SU(3) flavor weights in integer coordinates (a, b) = (2 I3, 3 Y): u (1, 1), d (-1, 1), s (0, -2), antiquarks negated.
   *    Characters are maps from weight to multiplicity. The irreducible character with highest weight p w1 + q w2 is
   *    Sym^p(3) x Sym^q(3bar) minus Sym^(p-1)(3) x Sym^(q-1)(3bar); a product decomposes by repeatedly removing the
   *    irreducible headed by its highest remaining weight (highest for the functional I3 + 0.73 Y, positive on both simple
   *    roots). Plane coordinates x = I3, y = (sqrt3/2) Y make the triangles equilateral.
   * 2. Pion-nucleon scattering in the spin-3/2 p wave: f_I = e^{i delta} sin delta. The I = 3/2 wave is the Delta(1232) with
   *    tan delta = (Gamma/2)/(M - W), Gamma = Gamma0 (k/k0)^3 M/W; the I = 1/2 wave has a constant phase. Channel cross
   *    sections from the Clebsch-Gordan decomposition: pi+p = |f3|^2, pi-p elastic |f3 + 2 f1|^2/9, charge exchange 2|f3 - f1|^2/9,
   *    all times 8 pi / k^2 (k in the center-of-mass frame).
   * 3. Neutral kaons with t in units of tau_S: two-pion rate e^{-t} + |eta|^2 e^{-gL t} +- 2|eta| e^{-(1+gL)t/2} cos(x t - phi);
   *    strangeness oscillation probabilities with the same lifetimes and x = dm tau_S.
   */
  // ---- 1. SU(3) weights
  const QW = { u: [1, 1], d: [-1, 1], s: [0, -2] }, FL = ['u', 'd', 's'];
  const PRODS = [['q', 'a'], ['q', 'q'], ['q', 'q', 'q'], ['q', 'q', 'a']];
  const key = (a, b) => a + ',' + b;
  const unkey = (k) => k.split(',').map(Number);
  const wOf = (f, kind) => (kind === 'a' ? QW[f].map((x) => -x) : QW[f]);
  function productStates(kinds) {   // every ordered choice of flavors, with its weight
    let out = [{ w: [0, 0], fl: [] }];
    for (const kind of kinds) out = out.flatMap((s) => FL.map((f) => { const w = wOf(f, kind); return { w: [s.w[0] + w[0], s.w[1] + w[1]], fl: [...s.fl, kind === 'a' ? '\\bar ' + f : f] }; }));
    return out;
  }
  const charOf = (states) => { const m = new Map(); for (const s of states) { const k = key(...s.w); m.set(k, (m.get(k) || 0) + 1); } return m; };
  function symChar(p, kind) {   // symmetric power: multisets of p flavors
    const m = new Map();
    if (p < 0) return m;
    for (let nu = 0; nu <= p; nu++) for (let nd = 0; nd <= p - nu; nd++) {
      const ns = p - nu - nd, sg = kind === 'a' ? -1 : 1, a = sg * (nu - nd), b = sg * (nu + nd - 2 * ns), k = key(a, b);
      m.set(k, (m.get(k) || 0) + 1);
    }
    return m;
  }
  function mulChar(A, B) { const m = new Map(); for (const [ka, va] of A) for (const [kb, vb] of B) { const [a1, b1] = unkey(ka), [a2, b2] = unkey(kb), k = key(a1 + a2, b1 + b2); m.set(k, (m.get(k) || 0) + va * vb); } return m; }
  function irrepChar(p, q) {
    const m = mulChar(symChar(p, 'q'), symChar(q, 'a'));
    for (const [k, v] of mulChar(symChar(p - 1, 'q'), symChar(q - 1, 'a'))) m.set(k, m.get(k) - v);
    for (const [k, v] of m) if (!v) m.delete(k);
    return m;
  }
  const dimPQ = (p, q) => ((p + 1) * (q + 1) * (p + q + 2)) / 2;
  const total = (m) => [...m.values()].reduce((s, v) => s + v, 0);
  const height = (a, b) => a / 2 + (0.73 * b) / 3;
  function decompose(ch) {
    const m = new Map(ch), out = [];
    for (let guard = 0; guard < 40 && total(m) > 0; guard++) {
      let best = null;
      for (const [k, v] of m) if (v > 0) { const [a, b] = unkey(k); if (!best || height(a, b) > height(...best)) best = [a, b]; }
      const p = best[0], q = (best[1] - best[0]) / 2, c = irrepChar(p, q);
      for (const [k, v] of c) m.set(k, (m.get(k) || 0) - v);
      for (const [k, v] of m) if (!v) m.delete(k);
      out.push({ p, q, dim: dimPQ(p, q), char: c });
    }
    return out;
  }
  const irrepTeX = (p, q) => (q > p ? tx`\bar{\mathbf{${dimPQ(p, q)}}}` : tx`\mathbf{${dimPQ(p, q)}}`);
  const plane = (a, b) => [a / 2, b / (2 * R3)];
  const charge = (a, b) => a / 2 + b / 6;   // Q = I3 + Y/2
  const baryon = (kinds) => kinds.reduce((s, k) => s + (k === 'q' ? 1 : -1), 0) / 3;

  // ---- 2. pion-nucleon scattering
  const MN = 938.272, MPI = 139.570, MD = 1232, G0 = 117, HC = 197.327;   // MeV, MeV fm
  const kcm = (W) => Math.sqrt(Math.max(0, (W * W - (MN + MPI) ** 2) * (W * W - (MN - MPI) ** 2))) / (2 * W);
  const K0 = kcm(MD);
  const width = (W) => G0 * (kcm(W) / K0) ** 3 * (MD / W);
  const delta32 = (W) => { const d = Math.atan2(width(W) / 2, MD - W); return d; };   // 0..pi through the resonance
  const amp = (d) => [Math.sin(d) * Math.cos(d), Math.sin(d) * Math.sin(d)];          // e^{i d} sin d
  const abs2 = (z) => z[0] * z[0] + z[1] * z[1];
  function piN(W, d1deg) {
    const k = kcm(W), lam = HC / k, unit = 8 * PI * lam * lam * 10;   // mb (1 fm^2 = 10 mb)
    const f3 = amp(delta32(W)), f1 = amp(d1deg * DEG);
    const plus = unit * abs2(f3), el = (unit * abs2([f3[0] + 2 * f1[0], f3[1] + 2 * f1[1]])) / 9, cex = (2 * unit * abs2([f3[0] - f1[0], f3[1] - f1[1]])) / 9;
    return { W, k, lam, unit, gamma: width(W), d3: delta32(W), f3, f1, plus, el, cex, minus: el + cex, ratio: plus / Math.max(1e-12, el + cex) };
  }
  // Clebsch-Gordan: |pi- p> = sqrt(1/3)|3/2,-1/2> - sqrt(2/3)|1/2,-1/2>, |pi0 n> = sqrt(2/3)|3/2,-1/2> + sqrt(1/3)|1/2,-1/2>
  const CG = { mp32: Math.sqrt(1 / 3), mp12: -Math.sqrt(2 / 3), zn32: Math.sqrt(2 / 3), zn12: Math.sqrt(1 / 3) };

  // ---- 3. neutral kaons (time in units of tau_S)
  const TAU_S = 0.8954e-10, TAU_L = 5.116e-8, DM = 0.5293e10;
  const XK = DM * TAU_S, GL = TAU_S / TAU_L, BKS = 0.692;   // B(K_S -> pi+ pi-)
  const rate2pi = (t, eta, phi, sgn = 1) => Math.exp(-t) + eta * eta * Math.exp(-GL * t) + 2 * sgn * eta * Math.exp(-(1 + GL) * t / 2) * Math.cos(XK * t - phi);
  const pSame = (t) => 0.25 * (Math.exp(-t) + Math.exp(-GL * t) + 2 * Math.exp(-(1 + GL) * t / 2) * Math.cos(XK * t));
  const pFlip = (t) => 0.25 * (Math.exp(-t) + Math.exp(-GL * t) - 2 * Math.exp(-(1 + GL) * t / 2) * Math.cos(XK * t));
  const asym = (t, eta, phi) => { const a = rate2pi(t, eta, phi, -1), b = rate2pi(t, eta, phi, 1); return (a - b) / (a + b); };
  const crossT = (eta) => (-2 * Math.log(eta)) / (1 - GL);

  const M = { QW, PRODS, productStates, charOf, symChar, mulChar, irrepChar, dimPQ, total, decompose, plane, charge, baryon, kcm, width, delta32, amp, piN, CG, K0, MD, XK, GL, rate2pi, pSame, pFlip, asym, crossT };
  (window.LabModels = window.LabModels || {})['quark-model'] = M;
  if (!L.fig) return; // model-only load (checks)
  const T = L.T, fmt = L.fmt;
  const ICOL = ['c1', 'c2', 'c3', 'c4'];

  /* ================= 1. Multiplying quark triplets (3D) ================= */
  const PROD_TEX = [tx`\mathbf 3\otimes\bar{\mathbf 3}`, tx`\mathbf 3\otimes\mathbf 3`, tx`\mathbf 3\otimes\mathbf 3\otimes\mathbf 3`, tx`\mathbf 3\otimes\mathbf 3\otimes\bar{\mathbf 3}`];
  function hull(pts) {
    const P = pts.slice().sort((p, q) => p[0] - q[0] || p[1] - q[1]);
    if (P.length < 3) return P;
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    for (const p of P) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 1e-12) lo.pop(); lo.push(p); }
    for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 1e-12) up.pop(); up.push(p); }
    return lo.slice(0, -1).concat(up.slice(0, -1));
  }
  function multData(prod) {
    const kinds = PRODS[prod], states = productStates(kinds), ch = charOf(states), dec = decompose(ch);
    const weights = [...ch.keys()].map(unkey);
    const outlines = dec.map((ir, i) => {
      const pts = [...ir.char.keys()].map((k) => plane(...unkey(k))), cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
      const sc = 1 + 0.09 * i + (pts.length === 1 ? 0 : 0.06), h = hull(pts);
      return { c: ICOL[i % 4], center: [cx, cy], pts: pts.length === 1 ? null : h.map((p) => [cx + (p[0] - cx) * sc + 0.0001, cy + (p[1] - cy) * sc]) };
    });
    return { prod, kinds, states, ch, dec, weights, outlines };
  }
  const dense = (pts) => pts.flatMap((p, i) => { const q = pts[(i + 1) % pts.length]; return L.seq(16, (k) => [p[0] + ((q[0] - p[0]) * k) / 16, p[1] + ((q[1] - p[1]) * k) / 16]); });
  const fracTeX = (num, den) => (num % den === 0 ? String(num / den) : (num < 0 ? '-' : '') + '\\tfrac{' + Math.abs(num) + '}{' + den + '}');
  const stackAt = (data, a, b) => data.dec.map((ir) => ir.char.get(key(a, b)) || 0);
  function snapWeight(data, x, y) {
    let best = data.weights[0], bd = Infinity;
    for (const w of data.weights) { const p = plane(...w), d = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (d < bd) { bd = d; best = w; } }
    return best;
  }
  function drawTop(host, data, sel, ctx, small) {
    const f = L.fig(host, { x: [-2, 2], y: [-1.9, 1.45], equal: true, axes: false, maxH: small ? 300 : 420 });
    f.seg([-1.9, 0], [1.9, 0], { c: 'muted', w: 1, op: 0.6, layer: 'under' }); f.seg([0, -1.85], [0, 1.4], { c: 'muted', w: 1, op: 0.6, layer: 'under' });
    f.text(1.9, 0, tx`\(I_3\)`, { anchor: 'end', dy: -8, c: 'muted', small: true, layer: 'main' }); f.text(0, 1.4, tx`\(Y\)`, { anchor: 'end', dx: -6, dy: 8, c: 'muted', small: true, layer: 'main' });
    data.outlines.forEach((o) => { if (o.pts) f.poly(o.pts, { c: o.c, w: 2, fo: 0.05, layer: 'under' }); else f.circle(o.center[0], o.center[1], 0.2, { c: o.c, w: 2 }); });
    for (const [a, b] of data.weights) {
      const st = stackAt(data, a, b), cols = st.flatMap((n, i) => Array(n).fill(ICOL[i % 4])), [x, y] = plane(a, b), n = cols.length;
      cols.forEach((c, j) => { const ang = PI / 2 + (TAU * j) / n, rr = n > 1 ? 0.1 : 0; f.dot(x + rr * Math.cos(ang), y + rr * Math.sin(ang), { c, r: 4.2, layer: 'main' }); });
    }
    const [sx, sy] = plane(...sel);
    f.circle(sx, sy, 0.21, { c: 'hl', w: 2.4 });
    if (ctx) f.handle(sx, sy, { c: 'hl', bounds: [-1.9, 1.9, -1.8, 1.4], label: T('weight', 'ウェイト'), onDrag: (x, y) => { const w = snapWeight(data, x, y); ctx.set('a', w[0], true); ctx.set('b', w[1]); return plane(...w); } });
    return f;
  }

  D['qm-multiplets'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g1 = L.h('div', '', st.c2);
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.list = L.h('p', 'lab-cap', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const prod = Math.round(v.prod);
      if (!st.data || st.data.prod !== prod) st.data = multData(prod);
      const data = st.data, sel = data.ch.has(key(v.a, v.b)) ? [v.a, v.b] : snapWeight(data, ...plane(v.a, v.b));
      st.sel = sel;
      const N = data.states.length, stack = stackAt(data, ...sel), at = data.states.filter((s) => s.w[0] === sel[0] && s.w[1] === sel[1]);
      const I3 = sel[0] / 2, Y = sel[1] / 3, B = baryon(data.kinds), S = Y - B, Q = charge(...sel);
      const decTeX = data.dec.map((ir) => irrepTeX(ir.p, ir.q)).join(tx`\oplus`);
      L.setText(st.cap1, T(tx`The ${N} states of \(${PROD_TEX[prod]}\), stacked at their weights \((I_3,Y)\) and colored by the multiplet each belongs to. Drag the gold ring across the plate to pick a weight.`, tx`\(${PROD_TEX[prod]}\) の ${N} 個の状態を、それぞれのウェイト \((I_3,Y)\) に積み重ね、属する多重項で色分けしています。金色の輪を板の上でドラッグしてウェイトを選んでください。`));
      L.setText(st.cap2, T(tx`Seen from above: one dot per state, outlines of the multiplets drawn slightly apart where they coincide.`, tx`上から見た図です。状態 1 個に点 1 個を置き、重なる多重項の輪郭は少しずらして描いています。`));
      L.setText(st.cap3, T(tx`Counting the states: \(${N}=${data.dec.map((ir) => ir.dim).join('+')}\).`, tx`状態の数え上げ：\(${N}=${data.dec.map((ir) => ir.dim).join('+')}\)。`));
      const shown = at.slice(0, 8).map((s) => s.fl.join('')).join(tx`,\ `) + (at.length > 8 ? tx`,\ \dots` : '');
      L.setText(st.list, T(tx`At \(I_3=${fracTeX(sel[0], 2)}\), \(Y=${fracTeX(sel[1], 3)}\): \(${shown}\).`, tx`\(I_3=${fracTeX(sel[0], 2)}\)、\(Y=${fracTeX(sel[1], 3)}\) では \(${shown}\) です。`));
      st.g1.replaceChildren(); st.g2.replaceChildren(); st.leg.replaceChildren();
      drawTop(st.g1, data, sel, ctx, true);
      const bar = L.fig(st.g2, { x: [0, N], y: [0, 1], axes: false, grid: false, aspect: 0.12, maxH: 60 });
      let x0 = 0;
      data.dec.forEach((ir, i) => { bar.rect(x0 + 0.08, 0.08, ir.dim - 0.16, 0.84, { c: ICOL[i % 4], fill: true, fo: 0.32, w: 1.6 }); bar.text(x0 + ir.dim / 2, 0.5, tx`\(${irrepTeX(ir.p, ir.q)}\)`, { anchor: 'middle', dy: 5, c: 'ink', layer: 'main' }); x0 += ir.dim; });
      L.legend(st.leg, data.dec.map((ir, i) => ({ c: ICOL[i % 4], kind: 'dot', label: T(tx`\(${irrepTeX(ir.p, ir.q)}\), highest weight \((p,q)=(${ir.p},${ir.q})\)`, tx`\(${irrepTeX(ir.p, ir.q)}\)、最高ウェイト \((p,q)=(${ir.p},${ir.q})\)`) })).concat([{ c: 'hl', kind: 'line', label: T('selected weight', '選んだウェイト') }]));
      ctx.readout([
        { k: T('decomposition', '分解'), v: tx`\(${PROD_TEX[prod]}=${decTeX}\)`, tone: 'key' },
        { k: T(tx`weight \((I_3,Y)\)`, tx`ウェイト \((I_3,Y)\)`), v: tx`\((${fracTeX(sel[0], 2)},\ ${fracTeX(sel[1], 3)})\)` },
        { k: T(tx`charge \(Q=I_3+\tfrac12Y\); strangeness \(S=Y-B\)`, tx`電荷 \(Q=I_3+\tfrac12Y\)、ストレンジネス \(S=Y-B\)`), v: tx`\(Q=${fmt(Q, 3)},\ S=${fmt(S, 3)}\)` },
        { k: T('states here, by multiplet', 'ここにある状態（多重項ごと）'), v: tx`\(${at.length}=${stack.join('+')}\)` },
      ], at.length > 1
        ? T(tx`The ${at.length} orderings at this weight are not each in one multiplet: SU(3) mixes them, and what is fixed is how many combinations of them belong to each piece.`, tx`このウェイトにある ${at.length} 通りの並べ方は、それぞれが一つの多重項に属するわけではありません。SU(3) はそれらを混ぜ、決まっているのは、それらの組み合わせが各部分にいくつ属するかです。`)
        : T('A single state sits at this weight, on the rim of every multiplet that reaches it.', 'このウェイトには状態が一つだけあり、そこに届く多重項の縁にあります。'));
      const pose = (S3) => {
        const pts = [], cols = [];
        for (const [a, b] of data.weights) { const [x, y] = plane(a, b); let j = 0; stackAt(data, a, b).forEach((n, i) => { for (let r = 0; r < n; r++, j++) { pts.push([x, y, 0.15 + 0.235 * j]); cols.push(S3.colour(ICOL[i % 4])); } }); }
        st.pts.update(pts, cols);
        for (const o of st.outl) o.parent?.remove(o);
        st.outl = data.outlines.map((o) => (o.pts ? S3.tube(dense(o.pts).map((p) => [p[0], p[1], 0.035]), { r: 0.014, c: o.c, closed: true }) : S3.tube(L.sample(0, TAU, 41, (t) => [o.center[0] + 0.22 * Math.cos(t), o.center[1] + 0.22 * Math.sin(t), 0.035]).map((p) => p), { r: 0.014, c: o.c, closed: true })));
        const [sx, sy] = plane(...st.sel), h = at.length;
        st.ring.position.set(sx, sy, 0.035); st.knob.at([sx, sy, 0.035]);
        st.lN.set([sx, sy, 0.3 + 0.235 * h], h === 1 ? T('1 state', '1 個') : T(`${h} states`, `${h} 個`));
        S3.invalidate();
      };
      L.view3d(ctx, v, {
        host: st.v3, aspect: ctx.host.clientWidth < 560 ? 1.05 : 0.82, maxH: 470, camera: ctx.host.clientWidth < 560 ? [3.1, -5.1, 4.3] : [2.6, -4.3, 3.6], target: [0, -0.1, 0.45], fov: 32,
        label: T('3D weight diagram: the states of a product of quark triplets stacked at their weights. Drag to rotate; drag the gold ring to choose a weight.', '3D のウェイト図：クォークの三重項の積の状態を、ウェイトに積み重ねています。ドラッグで回転、金色の輪でウェイトを選べます。'),
        init(S3) {
          st.flat = false;
          const TH = S3.THREE;
          const plate = new TH.Mesh(new TH.CylinderGeometry(2.25, 2.25, 0.06, 6), S3.mat('#b9c0c8', { metal: 0.6, rough: 0.32 }));
          plate.rotation.x = PI / 2; plate.rotation.y = PI / 6; plate.position.z = -0.03; plate.receiveShadow = true; S3.add(plate);
          const lat = [];
          for (let a = -6; a <= 6; a++) for (let b = -9; b <= 9; b++) { if (((a + b) % 2 + 2) % 2) continue; const [x, y] = plane(a, b); if (Math.hypot(x, y) < 1.95) lat.push([x, y, 0.004]); }
          S3.points(lat, { c: 'muted', r: 0.022 });
          S3.lines([[[-2.1, 0, 0.01], [2.1, 0, 0.01]], [[0, -2.0, 0.01], [0, 1.9, 0.01]]], { c: 'ink', opacity: 0.45, w: 1.2 });
          S3.label(tx`\(I_3\)`, [2.3, 0, 0.05], { c: 'muted' }); S3.label(tx`\(Y\)`, [0, 2.05, 0.05], { c: 'muted' });
          st.pts = S3.points([[0, 0, 0]], { max: 40, r: 0.105, colours: [S3.colour('c1')], rough: 0.25, coat: 0.6 });
          st.outl = [];
          st.ring = new TH.Mesh(new TH.TorusGeometry(0.23, 0.022, 12, 48), S3.mat('hl', { metal: 0.7, rough: 0.25 })); S3.add(st.ring);
          st.knob = S3.handle([0, 0, 0.035], { c: 'hl', r: 0.07, plane: [[0, 0, 1], [0, 0, 0.035]], onDrag: (q) => { const w = snapWeight(st.data, q.x, q.y); ctx.set('a', w[0], true); ctx.set('b', w[1]); const p = plane(...w); return [p[0], p[1], 0.035]; } });
          st.lN = S3.label('', [0, 0, 1], { c: 'hl', small: true });
        },
        update(S3) { pose(S3); },
        fallback() { st.flat = true; st.v3.replaceChildren(); drawTop(st.v3, data, sel, null, false); },
      });
    },
  };

  /* ================= 2. Isospin and the Delta(1232) ================= */
  const W0 = 1100, W1 = 1450;
  D['qm-isospin-delta'] = {
    render(ctx, v) {
      const st = ctx.state, d1 = v.d1, X = piN(v.W, d1);
      if (st.key !== d1) { st.key = d1; st.curve = L.sample(W0 + 0.5, W1, 300, (W) => W).map(([W]) => piN(W, d1)); }
      const cv = st.curve, ymax = 220;
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Cross sections against the center-of-mass energy \(W\). \(\pi^+p\) (blue) is pure \(I=\tfrac32\) and rises to the unitarity limit \(8\pi/k^2\) (dashed). The \(\pi^-p\) channels share the same resonance with the weights \(\tfrac19\) and \(\tfrac29\). Drag the gold point along the energy axis.`, tx`重心系のエネルギー \(W\) に対する断面積です。\(\pi^+p\)（青）は純粋に \(I=\tfrac32\) で、ユニタリー性の限界 \(8\pi/k^2\)（破線）まで上がります。\(\pi^-p\) のチャンネルは同じ共鳴を \(\tfrac19\) と \(\tfrac29\) の重みで分け合います。金色の点をエネルギーの軸に沿ってドラッグしてください。`));
      const f = L.fig(c1, { x: [W0, W1], y: [0, ymax], aspect: 0.72, maxH: 420, xlabel: T(tx`\(W\) (MeV)`, tx`\(W\)（MeV）`), ylabel: T(tx`\(\sigma\) (mb)`, tx`\(\sigma\)（mb）`) });
      f.line(cv.map((h) => [h.W, Math.min(ymax + 5, h.unit)]).filter((p) => p[1] <= ymax), { c: 'muted', w: 1.2, dash: '5 4', layer: 'under' });
      f.vline(MD, { c: 'muted', w: 1, dash: '2 4', layer: 'under' });
      f.text(MD, ymax, tx`\(M_\Delta\)`, { small: true, dx: 6, dy: 14, anchor: 'start', c: 'muted', layer: 'main' });
      f.line(cv.map((h) => [h.W, h.plus]), { c: 'c1', w: 2.6 });
      f.line(cv.map((h) => [h.W, h.minus]), { c: 'c4', w: 1.8, dash: '6 3' });
      f.line(cv.map((h) => [h.W, h.cex]), { c: 'c2', w: 2.2 });
      f.line(cv.map((h) => [h.W, h.el]), { c: 'c3', w: 2.2 });
      f.vline(v.W, { c: 'hl', w: 1.2, dash: '4 3', layer: 'under' });
      for (const [y, c] of [[X.plus, 'c1'], [X.cex, 'c2'], [X.el, 'c3']]) f.dot(v.W, y, { c, r: 4 });
      f.handle(v.W, X.plus, { c: 'hl', axis: 'x', bounds: [W0, W1, 0, ymax], label: T('energy', 'エネルギー'), onDrag: (x) => ctx.set('W', clamp(Math.round(x), W0, W1)) });
      L.h('p', 'lab-cap', c2, T(tx`The amplitudes in the complex plane. Elastic unitarity keeps each \(f_I=e^{i\delta_I}\sin\delta_I\) on the circle of radius \(\tfrac12\) about \(\tfrac i2\); the \(I=\tfrac32\) amplitude runs round it counterclockwise as \(W\) crosses the resonance and reaches the top, \(f=i\), at \(W=M_\Delta\).`, tx`複素平面上の振幅です。弾性ユニタリー性によって、各 \(f_I=e^{i\delta_I}\sin\delta_I\) は \(\tfrac i2\) を中心とする半径 \(\tfrac12\) の円の上にとどまります。\(I=\tfrac32\) の振幅は、\(W\) が共鳴を通るとき円を反時計回りに回り、\(W=M_\Delta\) で頂点 \(f=i\) に達します。`));
      const g = L.fig(c2, { x: [-0.75, 0.75], y: [-0.25, 1.12], equal: true, maxH: 280, xlabel: tx`\(\mathrm{Re}\,f\)`, ylabel: tx`\(\mathrm{Im}\,f\)` });
      g.circle(0, 0.5, 0.5, { c: 'muted', w: 1.2, dash: '4 3' });
      g.line(cv.map((h) => h.f3), { c: 'c1', w: 2.2 });
      g.arrow([0, 0], X.f3, { c: 'c1', w: 2.2 }); g.dot(X.f3[0], X.f3[1], { c: 'hl', r: 5.5 });
      if (Math.abs(d1) > 0.5) g.arrow([0, 0], X.f1, { c: 'c3', w: 2 });
      g.text(X.f3[0], X.f3[1], tx`\(f_{3/2}\)`, { small: true, dx: 9, dy: -4, anchor: 'start', c: 'c1' });
      if (Math.abs(d1) > 2) g.text(X.f1[0], X.f1[1], tx`\(f_{1/2}\)`, { small: true, dx: X.f1[0] < 0 ? -8 : 8, dy: 12, anchor: X.f1[0] < 0 ? 'end' : 'start', c: 'c3' });
      L.h('p', 'lab-cap', c2, T(tx`The three cross sections at this energy, relative to \(\pi^+p\). With \(f_{1/2}=0\) they stand exactly \(9:1:2\).`, tx`このエネルギーでの三つの断面積を、\(\pi^+p\) を基準に示します。\(f_{1/2}=0\) なら、正確に \(9:1:2\) になります。`));
      const b = L.fig(c2, { x: [0, 3], y: [-0.3, 1.2], aspect: 0.5, maxH: 190, axes: false, grid: false });
      const bars = [[X.plus, 'c1', tx`\(\pi^+p\)`], [X.el, 'c3', tx`\(\pi^-p\to\pi^-p\)`], [X.cex, 'c2', tx`\(\pi^-p\to\pi^0n\)`]], ref = Math.max(1e-9, X.plus, X.el, X.cex);
      bars.forEach(([s, c, lab], i) => { b.rect(i + 0.2, 0, 0.6, s / ref, { c, fill: true, fo: 0.5, w: 1.4 }); b.text(i + 0.5, s / ref, tx`\(${fmt(s, 4)}\ \mathrm{mb}\)`, { small: true, dy: -5, anchor: 'middle', c: 'ink', layer: 'main' }); b.text(i + 0.5, -0.16, lab, { small: true, dy: 4, anchor: 'middle', c, layer: 'main' }); });
      b.hline(0, { c: 'muted', w: 1 });
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`\(\pi^+p\) (pure \(I=\tfrac32\))`, tx`\(\pi^+p\)（純粋に \(I=\tfrac32\)）`) }, { c: 'c3', label: T(tx`\(\pi^-p\to\pi^-p\)`, tx`\(\pi^-p\to\pi^-p\)`) }, { c: 'c2', label: T(tx`\(\pi^-p\to\pi^0n\)`, tx`\(\pi^-p\to\pi^0n\)`) }, { c: 'c4', dash: true, label: T(tx`\(\pi^-p\) total`, tx`\(\pi^-p\) の合計`) }, { c: 'muted', dash: true, label: T(tx`unitarity limit \(8\pi/k^2\)`, tx`ユニタリー性の限界 \(8\pi/k^2\)`) }]);
      ctx.readout([
        { k: T(tx`pion momentum \(k\); \(1/k\)`, tx`パイ中間子の運動量 \(k\)、\(1/k\)`), v: tx`\(${fmt(X.k, 4)}\ \mathrm{MeV},\ ${fmt(X.lam, 3)}\ \mathrm{fm}\)` },
        { k: T(tx`width \(\Gamma(W)\); phase \(\delta_{3/2}\)`, tx`幅 \(\Gamma(W)\)、位相 \(\delta_{3/2}\)`), v: tx`\(${fmt(X.gamma, 3)}\ \mathrm{MeV},\ ${fmt(X.d3 / DEG, 3)}^\circ\)` },
        { k: tx`\(\sigma(\pi^+p)\)`, v: tx`\(${fmt(X.plus, 4)}\ \mathrm{mb}\)`, tone: 'key' },
        { k: T(tx`\(\sigma(\pi^-p)\) total`, tx`\(\sigma(\pi^-p)\) の合計`), v: tx`\(${fmt(X.minus, 4)}\ \mathrm{mb}\)` },
        { k: tx`\(\sigma(\pi^+p)/\sigma(\pi^-p)\)`, v: fmt(X.ratio, 4), tone: Math.abs(X.ratio - 3) < 0.005 ? 'good' : undefined },
      ], Math.abs(d1) < 0.5
        ? T(tx`With no \(I=\tfrac12\) scattering the ratio is exactly 3 at every energy: the dynamics cancels, and only the Clebsch-Gordan coefficients are left.`, tx`\(I=\tfrac12\) の散乱がなければ、比はどのエネルギーでも正確に 3 です。動力学は打ち消し合い、クレブシュ・ゴルダン係数だけが残ります。`)
        : T(tx`The \(I=\tfrac12\) wave interferes with the resonance in the \(\pi^-p\) channels, with opposite signs in elastic scattering and charge exchange, so the ratio drifts away from 3 except where the resonance dominates.`, tx`\(I=\tfrac12\) の波は \(\pi^-p\) のチャンネルで共鳴と干渉し、その符号は弾性散乱と荷電交換で逆なので、共鳴が支配的なところ以外では比が 3 からずれます。`));
    },
  };

  /* ================= 3. C, P, CP and neutral kaons ================= */
  const TMAX = 20;
  function neutrinoPanel(host) {
    const f = L.fig(host, { x: [0, 10], y: [0, 7.4], equal: true, axes: false, grid: false, maxH: 250 });
    const box = (x, y, lab, seen, pDir, sDir) => {
      f.rect(x - 1.75, y - 1.05, 3.5, 2.1, { c: seen ? 'c3' : 'muted', fill: true, fo: seen ? 0.16 : 0.05, w: seen ? 2 : 1.2, dash: seen ? false : '4 3' });
      f.text(x - 1.45, y + 0.45, lab, { anchor: 'start', c: seen ? 'ink' : 'muted', layer: 'main' });
      f.arrow([x - 0.2 - 0.6 * pDir, y - 0.35], [x - 0.2 + 0.6 * pDir, y - 0.35], { c: 'c1', w: 1.8 });
      f.arrow([x + 0.9 - 0.45 * sDir, y - 0.35], [x + 0.9 + 0.45 * sDir, y - 0.35], { c: 'c2', w: 3.2 });
      if (!seen) { f.seg([x + 0.75, y + 0.2], [x + 1.45, y + 0.85], { c: 'ink', w: 1.6 }); f.seg([x + 0.75, y + 0.85], [x + 1.45, y + 0.2], { c: 'ink', w: 1.6 }); }
    };
    box(2.2, 5.6, tx`\(\nu_L\)`, true, 1, -1); box(7.8, 5.6, tx`\(\nu_R\)`, false, -1, -1);
    box(2.2, 1.5, tx`\(\bar\nu_L\)`, false, 1, -1); box(7.8, 1.5, tx`\(\bar\nu_R\)`, true, -1, -1);
    f.arrow([4.1, 5.6], [5.9, 5.6], { c: 'ink', w: 1.4 }); f.text(5, 5.6, tx`\(P\)`, { dy: -6, anchor: 'middle', c: 'ink', layer: 'main' });
    f.arrow([2.2, 4.4], [2.2, 2.7], { c: 'ink', w: 1.4 }); f.text(2.2, 3.55, tx`\(C\)`, { dx: 8, anchor: 'start', c: 'ink', layer: 'main' });
    f.arrow([3.95, 4.5], [6.05, 2.6], { c: 'c3', w: 1.8 }); f.text(5, 3.55, tx`\(CP\)`, { dx: 10, anchor: 'start', c: 'c3', layer: 'main' });
    return f;
  }
  D['qm-kaon-cp'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const eta = v.eta * 1e-3, phi = v.phi * DEG, view = Math.round(v.view), tc = eta > 1e-6 ? crossT(eta) : Infinity;
      L.h('p', 'lab-cap', ctx.host, view === 0
        ? T(tx`Two-pion decay rate, on a logarithmic scale, against proper time in units of the \(K_S\) lifetime, for a beam that starts as \(K^0\) (blue) or \(\bar K^0\) (orange). The dashed lines are the \(K_S\) term and the CP-violating \(K_L\) term on their own; where they cross, the two interfere.`, tx`二つのパイ中間子への崩壊率を対数目盛りで、\(K_S\) の寿命を単位とする固有時間に対して描いています。ビームは \(K^0\)（青）または \(\bar K^0\)（オレンジ）として出発します。破線は \(K_S\) の項と CP を破る \(K_L\) の項のそれぞれで、交わるところで二つが干渉します。`)
        : T(tx`A beam that starts as pure \(K^0\): the probability of finding \(K^0\) (blue) or \(\bar K^0\) (orange) at proper time \(t\), in units of the \(K_S\) lifetime. The two beat at the mass difference while the short-lived part decays; what is left is half \(K^0\), half \(\bar K^0\).`, tx`純粋な \(K^0\) として出発したビームで、固有時間 \(t\)（\(K_S\) の寿命が単位）に \(K^0\)（青）または \(\bar K^0\)（オレンジ）を見いだす確率です。短寿命の部分が崩壊する間、二つは質量差でうなりを起こし、残るのは半分が \(K^0\)、半分が \(\bar K^0\) のビームです。`));
      const f = view === 0
        ? L.fig(ctx.host, { x: [0, TMAX], y: [-6.2, 0.4], aspect: 0.5, maxH: 380, xlabel: T(tx`\(t/\tau_S\)`, tx`\(t/\tau_S\)`), ylabel: tx`\(\log_{10}R_{\pi\pi}\)` })
        : L.fig(ctx.host, { x: [0, TMAX], y: [0, 1.02], aspect: 0.5, maxH: 380, xlabel: T(tx`\(t/\tau_S\)`, tx`\(t/\tau_S\)`), ylabel: T('probability', '確率') });
      const lg = (x) => Math.log10(Math.max(1e-12, x));
      const curveA = view === 0 ? (t) => lg(rate2pi(t, eta, phi, 1)) : pSame;
      const curveB = view === 0 ? (t) => lg(rate2pi(t, eta, phi, -1)) : pFlip;
      if (view === 0) {
        f.line(L.sample(0, TMAX, 200, (t) => [t, lg(Math.exp(-t))]).filter((p) => p[1] > -6.2), { c: 'muted', w: 1.2, dash: '5 4', layer: 'main' });
        if (eta > 1e-6) { f.line(L.sample(0, TMAX, 60, (t) => [t, lg(eta * eta * Math.exp(-GL * t))]).filter((p) => p[1] > -6.2), { c: 'muted', w: 1.2, dash: '2 3', layer: 'main' }); if (tc < TMAX) { f.vline(tc, { c: 'c4', w: 1, dash: '3 4', layer: 'under' }); f.text(tc, 0.4, T('equal terms', '二つの項が等しい'), { small: true, dx: 6, dy: 14, anchor: 'start', c: 'c4', layer: 'main' }); } }
      } else {
        f.hline(0.5, { c: 'muted', w: 1, dash: '4 4', layer: 'under' });
      }
      const draw = (tEnd) => {
        f.clear('over');
        const n = Math.max(2, Math.round(500 * tEnd / TMAX));
        f.line(L.sample(0, tEnd, n, (t) => [t, curveA(t)]), { c: 'c1', w: 2.4, layer: 'over' });
        f.line(L.sample(0, tEnd, n, (t) => [t, curveB(t)]), { c: 'c2', w: 2.4, layer: 'over' });
        f.dot(tEnd, curveA(tEnd), { c: 'hl', r: 5, layer: 'over' }); f.dot(tEnd, curveB(tEnd), { c: 'hl', r: 5, layer: 'over' });
      };
      draw(TMAX);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`What the weak force sees (schematic). Blue arrows are momentum, orange arrows spin. \(P\) flips the momentum and \(C\) swaps particle for antiparticle; each alone leads to a state that the weak force never produces, and only \(CP\) leads to one it does.`, tx`弱い力が見るもの（模式図）。青い矢印は運動量、オレンジの矢印はスピンです。\(P\) は運動量を反転し、\(C\) は粒子と反粒子を入れ替えます。どちらか一方だけでは弱い力が決して作らない状態になり、弱い力が作る状態になるのは \(CP\) だけです。`));
      neutrinoPanel(c1);
      const As = view === 0 ? (t) => asym(t, eta, phi) : (t) => (pSame(t) - pFlip(t)) / (pSame(t) + pFlip(t));
      L.h('p', 'lab-cap', c2, view === 0
        ? T(tx`The asymmetry \((\bar R-R)/(\bar R+R)\) between the two beams. It is zero only if \(|\eta_{+-}|=0\).`, tx`二つのビームの間の非対称 \((\bar R-R)/(\bar R+R)\) です。\(|\eta_{+-}|=0\) のときだけゼロになります。`)
        : T(tx`The strangeness asymmetry \((P_{K^0}-P_{\bar K^0})/(P_{K^0}+P_{\bar K^0})\): a damped cosine at frequency \(\Delta m\).`, tx`ストレンジネスの非対称 \((P_{K^0}-P_{\bar K^0})/(P_{K^0}+P_{\bar K^0})\) で、周波数 \(\Delta m\) の減衰する余弦です。`));
      const g = L.fig(c2, { x: [0, TMAX], y: [-1.05, 1.05], aspect: 0.62, maxH: 250, xlabel: tx`\(t/\tau_S\)`, ylabel: T('asymmetry', '非対称') });
      g.hline(0, { c: 'muted', w: 1, layer: 'under' });
      g.line(L.sample(0, TMAX, 500, (t) => [t, As(t)]), { c: 'c4', w: 2.2 });
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`beam starting as \(K^0\)`, tx`\(K^0\) として出発したビーム`) }, { c: 'c2', label: view === 0 ? T(tx`beam starting as \(\bar K^0\)`, tx`\(\bar K^0\) として出発したビーム`) : T(tx`\(\bar K^0\) in the \(K^0\) beam`, tx`\(K^0\) のビームの中の \(\bar K^0\)`) }, { c: 'muted', dash: true, label: T(tx`\(K_S\) and \(K_L\) terms alone`, tx`\(K_S\) と \(K_L\) の項だけ`) }, { c: 'c4', label: T('asymmetry', '非対称') }]);
      ctx.readout([
        { k: T(tx`oscillation per lifetime \(\Delta m\,\tau_S\)`, tx`寿命あたりの振動 \(\Delta m\,\tau_S\)`), v: tx`\(${fmt(XK, 3)}\ \mathrm{rad}\)` },
        { k: tx`\(\tau_L/\tau_S\)`, v: fmt(1 / GL, 4) },
        { k: T(tx`terms equal at \(t=-2\ln|\eta_{+-}|/(1-\tau_S/\tau_L)\)`, tx`項が等しくなる時刻 \(t=-2\ln|\eta_{+-}|/(1-\tau_S/\tau_L)\)`), v: isFinite(tc) ? tx`\(${fmt(tc, 3)}\,\tau_S\)` : T('never', 'なし'), tone: 'key' },
        { k: T(tx`branching fraction \(K_L\to\pi^+\pi^-\)`, tx`分岐比 \(K_L\to\pi^+\pi^-\)`), v: tx`\(${fmt(eta * eta / GL * BKS * 100, 3)}\%\)` },
      ], eta < 1e-6
        ? T('With no CP violation the long-lived kaon never gives two pions: the curves for the two beams coincide once the short-lived part has gone.', 'CP の破れがなければ、長寿命の K 中間子は決して二つのパイ中間子を出しません。短寿命の部分が消えると、二つのビームの曲線は一致します。')
        : T(tx`Far down the beam only \(K_L\) is left, and its two-pion decays are the CP violation itself. Around \(t\approx${fmt(tc, 3)}\,\tau_S\) they interfere with the dying \(K_S\), with opposite signs for the two beams.`, tx`ビームのはるか下流には \(K_L\) だけが残り、その二つのパイ中間子への崩壊こそが CP の破れです。\(t\approx${fmt(tc, 3)}\,\tau_S\) の付近では、それが消えつつある \(K_S\) と干渉し、その符号は二つのビームで逆です。`));
      st.anim = L.animator(ctx.host, (dt, t, lab) => { const te = Math.min(TMAX, 0.02 + t * 2.5); draw(te); lab.textContent = T(`proper time: ${fmt(te, 1)} short lifetimes`, `固有時間：短い寿命の ${fmt(te, 1)} 倍`); return te < TMAX; }, { autoplay: false, once: true, initialT: 100, playLabel: T('Run the beam', 'ビームを走らせる') });
    },
  };
})();
