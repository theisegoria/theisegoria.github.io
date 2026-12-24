'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
  const tm = (x, d) => String(fmt(x, d)).replace(/−/g, '-');   // a number inside TeX
  const FLAT = () => /[?&]flat\b/.test(window.location?.search ?? '');

  /* ================= models (no DOM), SI units. Rubidium-87, D2 line ================= */
  const HB = 1.054571817e-34, KB = 1.380649e-23, MUB = 9.2740100783e-24, MU0 = 4e-7 * PI;
  const RB = { lam: 780.241e-9, G: 38.117e6, m: 1.443160895e-25 }; RB.k = TAU / RB.lam; RB.vr = (HB * RB.k) / RB.m; RB.a0 = (HB * RB.k * RB.G) / 2 / RB.m; RB.vG = RB.G / RB.k; RB.TD = (HB * RB.G) / (2 * KB);
  /* Force of a pair of opposed beams on a two-level atom, in units of hbar k Gamma / 2. s: saturation of each beam, N: pairs
     (all 2N beams saturate the atom together), det: detuning in linewidths, sh: Doppler plus Zeeman shift in linewidths */
  const pair = (sh, det, s, N) => { const S = 1 + 2 * N * s; return s / (S + 4 * (det - sh) ** 2) - s / (S + 4 * (det + sh) ** 2); };
  const dopF = (v, det, s, N) => pair(v / RB.vG, det, s, N);
  const damping = (det, s, N) => { const x = -2 * det, d = 1 + 2 * N * s + x * x; return (4 * HB * RB.k * RB.k * s * x) / (d * d); };   // alpha in F = -alpha v, kg/s
  // equilibrium temperature along a beam axis: recoil heating (absorption and isotropic emission) against damping
  const dopT = (det, s, N) => { const x = -2 * det; return x > 0 ? ((HB * RB.G * (1 + 2 * N * s + x * x)) / (4 * x * KB)) * ((1 + N / 3) / 2) : Infinity; };
  // complete elliptic integrals by the arithmetic-geometric mean, and the field of a circular loop (T, meters)
  const ellKE = (m) => { let a = 1, g = Math.sqrt(1 - m), c = Math.sqrt(m), s = (c * c) / 2, p = 1; for (let i = 0; i < 30 && Math.abs(c) > 1e-16; i++) { c = (a - g) / 2; const b = Math.sqrt(a * g); a = (a + g) / 2; g = b; s += p * c * c; p *= 2; } const K = PI / (2 * a); return [K, K * (1 - s)]; };
  function loopB(R, z0, I, r, z) {
    z -= z0; const q = (R + r) ** 2 + z * z; if (r < 1e-9) return [0, (MU0 * I * R * R) / (2 * (R * R + z * z) ** 1.5)];
    const [K, E] = ellKE((4 * R * r) / q), c = (MU0 * I) / (TAU * Math.sqrt(q)), d = (R - r) ** 2 + z * z; return [((c * z) / r) * (-K + ((R * R + r * r + z * z) / d) * E), c * (K + ((R * R - r * r - z * z) / d) * E)];
  }
  const COIL = { R: 0.023, h: 0.019, N: 60 };                         // mean radius, half the separation, turns in each coil
  const quadB = (I, r, z) => { const a = loopB(COIL.R, COIL.h, COIL.N * I, r, z), b = loopB(COIL.R, -COIL.h, -COIL.N * I, r, z); return [a[0] + b[0], a[1] + b[1]]; };
  const gradient = (I) => (3 * MU0 * COIL.N * I * COIL.R ** 2 * COIL.h) / (COIL.R ** 2 + COIL.h ** 2) ** 2.5;   // dBz/dz at the center, T/m
  const zee = (I, ax) => (((MUB * gradient(I)) / HB / RB.G) * (ax === 2 ? 1 : -0.5)) * (ax === 2 ? 1 : -1);          // shift per meter in linewidths; the radial beams have the opposite handedness
  const motF = (x, v, det, s, I, ax) => pair(v / RB.vG + zee(I, ax) * x, det, s, 3);
  function mot(I, det, s) { const al = damping(det, s, 3), kap = al * ((zee(I, 2) * RB.G) / RB.k), g = al / RB.m, w2 = kap / RB.m; return { al, kap, g, w2, w: Math.sqrt(Math.max(0, w2)), over: g * g > 4 * w2, tau: 2 / g, Tz: dopT(det, s, 3), sig: kap > 0 ? Math.sqrt((KB * dopT(det, s, 3)) / kap) : Infinity, grad: gradient(I) }; }
  const lcg = (seed) => { let s = seed >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };
  const gaussOf = (r) => () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(TAU * r());
  /* A cloud of atoms, positions in cm, velocities in m/s. A beam pushes only the atoms inside it. kick scales the random recoils. */
  const BEAM = 0.8, WALL = 1.42;
  function advance(C, dt, o, gs) {
    const n = Math.max(1, Math.ceil(dt / 1.2e-5)), h = dt / n;
    for (let q = 0; q < n; q++) for (const a of C) {
      if (a.out) continue; const p = a.p, v = a.v, on = [p[1] ** 2 + p[2] ** 2 < BEAM ** 2 && o.N > 0, p[0] ** 2 + p[2] ** 2 < BEAM ** 2 && o.N > 1, p[0] ** 2 + p[1] ** 2 < BEAM ** 2 && o.N > 2], S = 1 + 2 * o.N * o.s; let em = 0;
      const sh = [0, 1, 2].map((i) => v[i] / RB.vG + (o.I ? (zee(o.I, i) * p[i]) / 100 : 0)), rate = sh.map((x, i) => { if (!on[i]) return 0; const r = o.s / (S + 4 * (o.det - x) ** 2) + o.s / (S + 4 * (o.det + x) ** 2); em += r; return r; });
      for (let i = 0; i < 3; i++) { const f = on[i] ? pair(sh[i], o.det, o.s, o.N) * RB.a0 : 0, w = (RB.G / 2) * (rate[i] + em / 3) * h; v[i] += f * h + (o.kick ?? 1) * RB.vr * Math.sqrt(w) * gs(); p[i] += v[i] * h * 100; }
      if (Math.max(Math.abs(p[0]), Math.abs(p[1]), Math.abs(p[2])) > WALL) a.out = true;
    }
  }
  /* The optical lattice, rubidium at 852 nm. Lengths in units of the spacing d = 426 nm, energies in recoil energies */
  const LT = { lam: 852e-9, as: 5.3e-9, M: 4 }; LT.d = LT.lam / 2; LT.k = TAU / LT.lam; LT.Er = (HB * LT.k) ** 2 / (2 * RB.m);
  const FCT = [[0, 1], [0.25, 0.9905], [0.5, 0.9717], [1, 0.922], [1.5, 0.8629], [2, 0.7962], [2.5, 0.722], [3, 0.6399], [3.5, 0.5492], [4, 0.4493], [4.5, 0.3399], [5, 0.2205], [5.4, 0.1176], [5.8284, 0]];
  const coherence = (u) => { for (let i = 1; i < FCT.length; i++) if (u <= FCT[i][0]) return lerp(FCT[i - 1][1], FCT[i][1], (u - FCT[i - 1][0]) / (FCT[i][0] - FCT[i - 1][0])); return 0; };
  function lattice(s) { const U = Math.sqrt(8 / PI) * LT.k * LT.as * s ** 0.75, J = (4 / Math.sqrt(PI)) * s ** 0.75 * Math.exp(-2 * Math.sqrt(s)); return { U, J, UJ: U / J, fc: coherence(U / J / 6), a: 1 / (PI * s ** 0.25), hz: (LT.Er / (TAU * HB)) }; }
  const V2 = (2 * HB * LT.k) / RB.m;                                   // speed of the first diffraction order, m/s
  // after free flight for t seconds: density along one axis, from sites -M..M, with one common phase (coh) and without (inc)
  function flight(x, t, s, M = LT.M) {
    const a = 1 / (PI * s ** 0.25), tau = (HB * t) / (RB.m * (a * LT.d) ** 2), D2 = 1 + tau * tau, w = 1 / (a * Math.sqrt(PI * D2)); let re = 0, im = 0, inc = 0;
    for (let j = -M; j <= M; j++) { const q = (x - j) ** 2 / (2 * a * a * D2), A = Math.exp(-q), ph = q * tau; re += A * Math.cos(ph); im += A * Math.sin(ph); inc += A * A; }
    return { coh: (w * (re * re + im * im)) / (2 * M + 1), inc: (w * inc) / (2 * M + 1) };
  }
  const windowOf = (t) => Math.hypot(5.6, (1.65 * V2 * t) / LT.d);      // half-width of the view, in lattice spacings
  (window.LabModels = window.LabModels || {})['cold-atoms'] = { HB, KB, MUB, RB, pair, dopF, damping, dopT, ellKE, loopB, quadB, gradient, zee, motF, mot, COIL, advance, lcg, gaussOf, BEAM, WALL, LT, coherence, lattice, V2, flight, windowOf };

  /* ================= apparatus shared by the first two labs (1 unit = 1 cm) ================= */
  const RED = '#e0402c';
  function bench(S, o) {
    const TH3 = S.THREE, K = {}, add = (g, m, p, par) => { const q = new TH3.Mesh(g, m); if (p) q.position.set(...p); q.castShadow = q.receiveShadow = true; (par ?? S.scene).add(q); return q; };
    const black = S.mat(S.dark ? '#3c4047' : '#2b2e33', { metal: 0.55, rough: 0.42 }), steel = S.mat('#b9bfc6', { metal: 0.92, rough: 0.26 }), brass = S.mat('#c79a4b', { metal: 0.92, rough: 0.26 }), lens = S.mat('#9fc3e6', { rough: 0.05, coat: 1, coatRough: 0.03, metal: 0.1 });
    K.add = add; K.steel = steel; K.black = black;
    // the glass cell: six panes with fused edges, and the stem that joins it to the vacuum system
    const g = 1.5, t = 0.06, pane = S.mat('#ffffff', { opacity: S.dark ? 0.045 : 0.07, rough: 0.04, coat: 1, coatRough: 0.03, side: TH3.FrontSide }), edge = S.mat('#a9c6d2', { opacity: 0.62, rough: 0.08, coat: 1, depthWrite: true });
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const sz = [2 * g, 2 * g, 2 * g], p = [0, 0, 0]; sz[i] = 0.02; p[i] = s * g; const m = new TH3.Mesh(new TH3.BoxGeometry(...sz), pane); m.position.set(...p); m.renderOrder = 6; S.scene.add(m); }
    for (let i = 0; i < 3; i++) for (const a of [-1, 1]) for (const b of [-1, 1]) { const sz = [t, t, t], p = [a * g, a * g, a * g]; sz[i] = 2 * g + t; p[i] = 0; p[(i + 1) % 3] = a * g; p[(i + 2) % 3] = b * g; const m = add(new TH3.BoxGeometry(...sz), edge, p); m.castShadow = false; m.renderOrder = 5; }
    if (o.stem) { const st = new TH3.Group(); st.position.set(-g, g, 0); st.rotation.z = (3 * PI) / 4; S.scene.add(st); const gl = S.mat('#a9c6d2', { opacity: 0.4, rough: 0.06, coat: 1 }); const tube = add(new TH3.CylinderGeometry(0.42, 0.42, 1.5, 48, 1, true).rotateZ(PI / 2), gl, [0.72, 0, 0], st); tube.castShadow = false; add(new TH3.CylinderGeometry(0.5, 0.5, 0.5, 48).rotateZ(PI / 2), steel, [1.65, 0, 0], st); add(new TH3.CylinderGeometry(0.95, 0.95, 0.28, 64).rotateZ(PI / 2), steel, [2.0, 0, 0], st); for (let i = 0; i < 6; i++) { const a = (i * TAU) / 6; add(new TH3.CylinderGeometry(0.09, 0.09, 0.12, 6).rotateZ(PI / 2), black, [1.81, 0.76 * Math.cos(a), 0.76 * Math.sin(a)], st); } }
    // six collimators, each a black barrel with a brass ring and a lens, and the beam that leaves it
    const beamG = new TH3.CylinderGeometry(BEAM, BEAM, 2 * o.dist, 56, 1, true).rotateZ(PI / 2);
    K.beams = [0, 1, 2].map((i) => { const m = new TH3.Mesh(beamG, new TH3.MeshBasicMaterial({ color: S.dark ? '#ff4a34' : RED, transparent: true, opacity: S.dark ? 0.1 : 0.11, depthWrite: false, side: TH3.DoubleSide })); if (i === 1) m.rotation.z = PI / 2; if (i === 2) m.rotation.y = PI / 2; m.renderOrder = 3; S.scene.add(m); return m; });
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) {
      if (o.open && i === 1 && s < 0) continue;
      const q = new TH3.Group(), e = new TH3.Vector3(); e.setComponent(i, s); q.quaternion.setFromUnitVectors(new TH3.Vector3(1, 0, 0), e); q.position.copy(e).multiplyScalar(o.dist); S.scene.add(q);
      add(new TH3.LatheGeometry([[0.86, 0], [0.98, 0], [1.02, 0.05], [1.02, 0.42], [0.92, 0.5], [0.92, 0.72], [0.56, 0.98], [0.3, 1.04], [0.3, 1.3], [0, 1.3]].map((p) => new TH3.Vector2(...p)), 64).rotateZ(-PI / 2), black, null, q);
      add(new TH3.TorusGeometry(0.9, 0.045, 14, 64).rotateY(PI / 2), brass, [0.0, 0, 0], q); add(new TH3.SphereGeometry(2.6, 48, 12, 0, TAU, 0, Math.asin(0.86 / 2.6)).rotateZ(PI / 2).translate(2.6 * Math.cos(Math.asin(0.86 / 2.6)) + 0.03, 0, 0), lens, null, q);
    }
    // the table and the posts
    if (o.table) { const z = -o.dist - 1.5, top = add(new TH3.BoxGeometry(2 * o.dist + 3.4, 2 * o.dist + 3.4, 0.24), S.mat(S.dark ? '#5b6068' : '#8b9199', { metal: 0.6, rough: 0.5 }), [0, 0, z - 0.12]); void top; const n = 13, h = new TH3.InstancedMesh(new TH3.CircleGeometry(0.075, 14), S.mat('#17191c', { rough: 0.8, coat: 0 }), n * n), M = new TH3.Matrix4(); let k = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) h.setMatrixAt(k++, M.makeTranslation((i - 6) * (o.dist + 1.2) / 6, (j - 6) * (o.dist + 1.2) / 6, z + 0.004)); S.scene.add(h);
      for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const d = o.dist + 0.24; add(new TH3.CylinderGeometry(0.12, 0.12, -z - 1.0, 24).rotateX(PI / 2), steel, [x * d, y * d, (z - 1.0) / 2]); add(new TH3.CylinderGeometry(0.34, 0.34, 0.16, 36).rotateX(PI / 2), black, [x * d, y * d, z + 0.08]); }
      const px = -o.dist * 0.72, py = o.dist * 0.72, zt = o.dist + 0.9; add(new TH3.CylinderGeometry(0.14, 0.14, zt - z + 0.2, 24).rotateX(PI / 2), steel, [px - 0.6, py + 0.6, (zt + z + 0.2) / 2]); const arm = add(new TH3.CylinderGeometry(0.1, 0.1, Math.hypot(px - 0.6, py + 0.6) - 0.28, 24).rotateZ(PI / 2), steel, [(px - 0.6) / 2 * 1.08, (py + 0.6) / 2 * 1.08, zt]); arm.rotation.z = -PI / 4; add(new TH3.BoxGeometry(0.4, 0.4, 0.4), black, [px - 0.6, py + 0.6, zt]); }
    return K;
  }
  const speedCol = (S, v) => S.colour('c2').clone().lerp(S.colour('hl'), clamp(1 - v / 4, 0, 1));

  /* ================= 1. optical molasses ================= */
  const MS = { n: 170, sv: 3, tEnd: 3.5e-3, rate: 0.35e-3 };
  function molNew(st) { const r = lcg(st.seed * 7 + 3), g = gaussOf(r); st.C = L.seq(MS.n, () => { let p; do p = [0, 1, 2].map(() => (r() - 0.5) * 1.3); while (Math.hypot(...p) > 0.62); return { p, v: [0, 1, 2].map(() => MS.sv * g()), out: false }; }); st.gs = g; st.t = 0; st.hist = []; molLog(st); }
  function molLog(st) { const a = st.C.filter((q) => !q.out); st.hist.push([st.t * 1e3, ...[0, 1, 2].map((i) => (a.length ? (RB.m * a.reduce((s, q) => s + q.v[i] ** 2, 0)) / a.length / KB : NaN))]); }
  function molStep(st, dt) { const v = st.v; advance(st.C, dt, { N: Math.round(v.N), det: v.det, s: v.s }, st.gs); st.t += dt; molLog(st); }
  D['ca-molasses'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, narrow = (ctx.host.clientWidth || 900) < 560, N = Math.round(v.N), red = v.det < 0; st.v = v;
      if (!st.frame || !st.frame.isConnected) {
        st.anim?.stop(); st.anim = null; ctx.host.replaceChildren(); st.key = '';
        st.frame = L.h('div', '', ctx.host); st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame); st.bar = L.h('div', '', st.frame);
        const row = L.h('div', 'lab-row', st.frame); st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row); st.cap2 = L.h('p', 'lab-cap', st.c1); st.g2 = L.h('div', '', st.c1); st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2); st.leg = L.h('div', '', st.frame); st.seed = 2;
      }
      const key = [N, v.det, v.s].join('|'); if (st.key !== key) { st.key = key; molNew(st); if (L.reduced()) while (st.t < 0.42e-3) molStep(st, 2e-5); }
      L.setText(st.cap1, FLAT() ? T('Rubidium atoms where the laser beams cross, seen from the side. Each streak is as long as the atom is fast; atoms turn gold as they slow down.', 'レーザー光が交わる場所のルビジウム原子を横から見た図です。尾の長さは原子の速さを表し、遅くなるにつれて金色になります。')
        : T('Rubidium atoms in a glass cell, 3 cm wide, where laser beams cross. Each streak is as long as the atom is fast; atoms turn gold as they slow down. Atoms and beams are drawn to be seen: the real atoms are far too small, and light at 780 nm is barely visible.', '幅 3 cm のガラスセルの中、レーザー光が交わる場所のルビジウム原子です。尾の長さは原子の速さを表し、遅くなるにつれて金色になります。原子と光は見えるように描いています。実際の原子ははるかに小さく、780 nm の光はほとんど目に見えません。'));
      L.setText(st.cap2, T(tx`Force along \(x\) against velocity along \(x\). Each dot is one atom of the cloud. Drag the gold point to change the detuning: it marks the speed that brings one beam into resonance.`, tx`\(x\) 方向の速度と力です。点 1 つが原子 1 個です。金色の点をドラッグすると離調が変わります。この点は、一方の光が共鳴する速さを示します。`));
      L.setText(st.cap3, T(tx`Spread of the velocities along each axis, written as a temperature, \(m\langle v_i^2\rangle/k_B\). Dashed: the Doppler limit for these beams.`, tx`各軸の速度のばらつきを温度 \(m\langle v_i^2\rangle/k_B\) で表しています。破線は、この光でのドップラー限界です。`));
      st.g2.replaceChildren(); const Fm = Math.max(0.05, ...L.seq(200, (i) => Math.abs(dopF((i / 200) * 20, v.det, v.s, N)))) * 1.25, f = L.fig(st.g2, { x: [-20, 20], y: [-Fm, Fm], aspect: 0.66, maxH: 280, xlabel: T(tx`velocity \(v_x\) (m/s)`, tx`速度 \(v_x\)（m/s）`), ylabel: tx`\(F_x\) (\(\hbar k\Gamma/2\))` });
      f.line(L.sample(-20, 20, 240, (x) => dopF(x, v.det, v.s, N)), { c: 'c1', w: 2.4 }); const S1 = 1 + 2 * N * v.s; for (const sg of [1, -1]) f.line(L.sample(-20, 20, 200, (x) => (sg * v.s) / (S1 + 4 * (v.det - (sg * x) / RB.vG) ** 2)), { c: sg > 0 ? 'c3' : 'c4', w: 1.4, dash: '5 4' });
      const vr = -v.det * RB.vG; f.handle(vr, dopF(vr, v.det, v.s, N), { c: 'hl', axis: 'x', bounds: [-9.5, 19, -Fm, Fm], label: T('resonant speed', '共鳴する速さ'), onDrag: (x) => ctx.set('det', -x / RB.vG) }); st.f2 = f;
      st.g3.replaceChildren(); const g = L.fig(st.g3, { x: [0, 3.5], y: [1, 6], aspect: 0.66, maxH: 280, xlabel: T('time (ms)', '時間（ms）'), ticksY: [[1, '10 µK'], [2, '100 µK'], [3, '1 mK'], [4, '10 mK'], [5, '0.1 K'], [6, '1 K']], pad: { l: 60, r: 14, t: 14, b: 44 } }), Td = dopT(v.det, v.s, N); if (Td < 1) g.hline(Math.log10(Td * 1e6), { c: 'ink', dash: '6 5', w: 1.4 }); st.f3 = g;
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T(tx`net force; spread along \(x\)`, tx`合力、\(x\) 方向のばらつき`) }, { c: 'c3', label: T(tx`beam pushing right; spread along \(y\)`, tx`右へ押す光、\(y\) 方向のばらつき`) }, { c: 'c4', label: T(tx`beam pushing left; spread along \(z\)`, tx`左へ押す光、\(z\) 方向のばらつき`) }]);
      const al = damping(v.det, v.s, N);
      ctx.readout([
        { k: T('damping time of a slow atom', '遅い原子の減速の時定数'), v: al > 0 ? tx`\(m/\alpha=${tm((RB.m / al) * 1e3, 2)}\ \mathrm{ms}\)` : T('none: the light drives it away', 'なし：光が加速する'), tone: 'key' },
        { k: T('temperature reached along the beams', '光の軸に沿って達する温度'), v: Td < 1 ? tx`\(${tm(Td * 1e6, 0)}\ \mathrm{\mu K}\)` : T('none', 'なし') },
        { k: T('lowest possible in this theory', 'この理論での最低温度'), v: tx`\(\hbar\Gamma/2k_B=146\ \mathrm{\mu K}\)` },
        { k: T('speed that meets a beam in resonance', '光と共鳴する速さ'), v: tx`\(|\delta|/k=${tm(Math.abs(v.det) * RB.vG, 1)}\ \mathrm{m/s}\)` },
        { k: T('kick from one photon', '光子 1 個による速度変化'), v: tx`\(\hbar k/m=5.9\ \mathrm{mm/s}\)` },
      ], !red ? (v.det === 0 ? T('On resonance a slow atom scatters both beams equally, so nothing slows it down and the kicks only heat it.', '共鳴ちょうどでは、遅い原子は両方の光を同じだけ散乱します。減速は起こらず、反跳が原子を熱するだけです。') : T('Blue-detuned light does the opposite: each atom is pushed the way it is already going, and the cloud flies apart.', '青側に離調した光は逆に働きます。原子は進む向きへさらに押され、雲は飛び散ります。'))
        : N < 3 ? T(`With ${N === 1 ? 'one pair of beams only one direction is' : 'two pairs of beams only two directions are'} cooled. The atoms go on flying along the others and leave the beams.`, `${N === 1 ? '1 組の光が冷やすのは 1 方向だけ' : '2 組の光が冷やすのは 2 方向だけ'}です。原子は残りの方向へ飛び続け、光の外へ出ていきます。`)
          : T('Whichever way an atom moves, it meets a beam that has been shifted toward resonance and pushes it back. The light acts as a thick syrup. Nothing holds the atoms in place, though: they only drift slowly.', '原子がどちらへ動いても、向かってくる光が共鳴に近づき、原子を押し戻します。光が濃いシロップのように働くのです。ただし原子を一か所に留める力はなく、ゆっくり漂います。'));
      st.draw = () => { f.clear('over'); let k = 0; for (const a of st.C) if (!a.out && Math.abs(a.v[0]) < 20 && k++ < 110) f.dot(a.v[0], dopF(a.v[0], v.det, v.s, N), { c: 'c2', r: 3.8, op: 0.6, layer: 'over' }); g.clear('over'); ['c1', 'c3', 'c4'].forEach((c, i) => g.line(st.hist.filter((h, j) => j % 3 === 0 || j === st.hist.length - 1).map((h) => [h[0], Math.log10(h[i + 1] * 1e6)]), { c, w: 2.2, layer: 'over' })); };
      st.draw();
      if (!st.anim) st.anim = L.animator(st.bar, (dt, t, lab) => { if (dt > 0) { if (st.t > MS.tEnd) { st.hold = (st.hold || 0) + dt; if (st.hold > 1.2) { st.hold = 0; st.seed = (st.seed % 30) + 1; molNew(st); } } else molStep(st, dt * MS.rate); st.draw(); st.pose?.(); } L.setText(lab, T(tx`\(t=${tm(Math.min(st.t, MS.tEnd) * 1e3, 2)}\) ms, slowed about 2900 times`, tx`\(t=${tm(Math.min(st.t, MS.tEnd) * 1e3, 2)}\) ms、約 2900 分の 1 の速さ`)); }, { autoplay: true });
      L.view3d(ctx, v, {
        host: st.v3, aspect: narrow ? 0.95 : 0.58, maxH: 560, camera: narrow ? [9.2, -13.4, 7.4] : [7.3, -10.9, 5.2], target: [0, 0, 0.05], fov: 32,
        label: T('3D view of a glass cell with crossed laser beams slowing atoms. Drag to rotate.', '交差するレーザー光が原子を減速するガラスセルの 3D 表示。ドラッグで回転します。'),
        init(S) { st.flat = false; S.backdrop(); st.K = bench(S, { dist: 3.1, table: true, stem: true }); st.pts = S.points(L.seq(MS.n, () => [0, 0, 0]), { colours: L.seq(MS.n, () => S.colour('hl')), r: 0.042, max: MS.n, rough: 0.4, glow: S.dark ? 0 : 0 }); st.pts.castShadow = false; st.str = S.lines([], { c: S.dark ? '#ffd7a0' : '#8a3a16', opacity: 0.7, w: 1.5 });
          S.label(T('laser beam', 'レーザー光'), [2.3, -1.9, 1.9], { small: true, to: [2.3, -0.4, 0.68] }); S.label(T('glass cell', 'ガラスセル'), [-2.6, -1.2, 2.3], { small: true, align: 'end', to: [-1.5, -1.5, 1.2] });
          st.pose = () => { const P = [], C = [], sg = []; for (const a of st.C) { if (a.out) continue; const s = Math.hypot(...a.v); P.push(a.p); C.push(speedCol(S, s)); if (s > 0.35) sg.push([a.p, a.p.map((x, i) => x - 0.055 * a.v[i])]); } st.pts.update(P, C); st.str.update(sg); }; },
        update(S, vv) { st.K.beams.forEach((b, i) => { b.visible = i < Math.round(vv.N); }); st.pose(); S.invalidate(); },
        fallback() { st.flat = true; st.pose = () => flatCloud(st, narrow, N, 0.055); st.pose(); },
      });
    },
  };
  function flatCloud(st, narrow, N, k) {
    st.v3.replaceChildren(); const f = L.fig(st.v3, { x: [-3, 3], y: [-1.7, 1.7], equal: true, axes: false, grid: false, maxH: narrow ? 240 : 380 }); f.rect(-3, -BEAM, 6, 2 * BEAM, { c: 'c2', fo: 0.12, nostroke: true }); if (N > 2) f.rect(-BEAM, -1.7, 2 * BEAM, 3.4, { c: 'c2', fo: 0.12, nostroke: true }); if (N > 1) f.circle(0, 0, BEAM, { c: 'c2', w: 1, op: 0.5 }); f.rect(-1.5, -1.5, 3, 3, { c: 'muted', fo: 0, w: 1.6 });
    for (const a of st.C) if (!a.out) { f.seg([a.p[0], a.p[2]], [a.p[0] - k * a.v[0], a.p[2] - k * a.v[2]], { c: 'c2', w: 1.3, op: 0.7 }); f.dot(a.p[0], a.p[2], { c: 'hl', r: 2.6, layer: 'main' }); } return f;
  }

  /* ================= 2. the magneto-optical trap ================= */
  const MO = { n: 240, tEnd: 5e-3, rate: 0.45e-3, kick: 9 };
  function motNew(st, x0, z0) { const r = lcg(st.seed * 11 + 5), g = gaussOf(r); st.C = L.seq(MO.n, () => ({ p: [x0 + 0.11 * g(), 0.11 * g(), z0 + 0.075 * g()], v: [0, 1, 2].map(() => 0.5 * g()), out: false })); st.gs = g; st.t = 0; }
  const center = (C) => { const a = C.filter((q) => !q.out); return a.length ? [0, 1, 2].map((i) => a.reduce((s, q) => s + q.p[i], 0) / a.length) : null; };
  D['ca-mot'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, narrow = (ctx.host.clientWidth || 900) < 560, M = mot(v.I, v.det, v.s), flat = FLAT(); st.v = v; st.M = M;
      if (!st.frame || !st.frame.isConnected) {
        st.anim?.stop(); st.anim = null; ctx.host.replaceChildren(); st.key = ''; st.seed = 3; st.x0 = 0; st.trace = [];
        st.frame = L.h('div', '', ctx.host); st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame); st.bar = L.h('div', '', st.frame);
        const row = L.h('div', 'lab-row', st.frame); st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row); st.cap2 = L.h('p', 'lab-cap', st.c1); st.g2 = L.h('div', '', st.c1); st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2); st.leg = L.h('div', '', st.frame);
      }
      const key = [v.I, v.det, v.s, v.z].join('|'); if (st.key !== key) { st.key = key; motNew(st, st.x0, v.z); st.trace = []; st.held = performance.now(); }
      L.setText(st.cap1, flat ? T('The trap from the side, with the cloud pushed off center. The two coils (above and below) carry opposite currents, and the field between them grows in every direction from zero at the center.', '横から見たトラップです。雲は中心からずらしてあります。上下の 2 つのコイルには逆向きの電流が流れ、その間の磁場は中心で 0、どの方向にも外へ行くほど強くなります。')
        : T('Two coils with opposite currents, six circularly polarized beams and a cloud of rubidium atoms in a glass cell, all to scale except the atoms. The light source nearest to you is left out. Violet: magnetic field lines. The rings of arrows show which way the light turns. Drag the gold ball to pull the cloud away and let go. The cloud is drawn some ten times wider than single atoms at this temperature would make it; in real traps the atoms push one another apart with the light they scatter.', '逆向きの電流が流れる 2 つのコイル、6 本の円偏光、ガラスセルの中のルビジウム原子の雲です。原子以外は縮尺どおりで、手前の光源は省いています。紫は磁力線、輪の矢印は光の回転の向きを示します。金色の球をドラッグして雲を引き離し、放してください。雲は、この温度の独立な原子が作る大きさの 10 倍ほどに広げて描いています。実際のトラップでは、散乱した光が原子どうしを押し広げます。'));
      L.setText(st.cap2, T(tx`Energy levels along the coil axis, seen by the atoms. The field tilts the excited levels \(m=\pm1\). At the cloud (gold), one level lies closer to the laser (dashed), and the beam that drives it pushes harder.`, tx`コイルの軸に沿った原子の準位です。磁場が励起準位 \(m=\pm1\) を傾けます。雲の位置（金色）では一方の準位がレーザー（破線）に近く、その遷移を起こす光の方が強く押します。`));
      L.setText(st.cap3, T(tx`Force on an atom at rest along the axis (blue) and across it (green). Drag the gold point to move the cloud.`, tx`静止した原子にはたらく力です。軸方向（青）と、それに垂直な方向（緑）です。金色の点をドラッグすると雲が動きます。`));
      const bz = zee(v.I, 2) / 100, span = Math.max(3, Math.abs(v.det) + 1.5);
      st.g2.replaceChildren(); const f = L.fig(st.g2, { x: [-1.4, 1.4], y: [-span, span], aspect: 0.7, maxH: 290, xlabel: T('height \\(z\\) (cm)', '高さ \\(z\\)（cm）'), ylabel: tx`\((\omega-\omega_0)/\Gamma\)` });
      f.seg([-1.4, 0], [1.4, 0], { c: 'muted', w: 1.6 }); f.line(L.sample(-1.4, 1.4, 2, (z) => bz * z), { c: 'c1', w: 2.2 }); f.line(L.sample(-1.4, 1.4, 2, (z) => -bz * z), { c: 'c2', w: 2.2 }); f.hline(v.det, { c: 'ink', w: 1.6, dash: '6 4' });
      if (Math.abs(bz) > 0.3) { const zm = Math.min(0.55, (0.8 * span) / Math.abs(bz)), g0 = Math.sign(bz); f.text(g0 * zm, Math.abs(bz) * zm, tx`\(m=+1\)`, { small: true, c: 'c1', dx: -8 * g0, dy: 2, anchor: g0 > 0 ? 'end' : 'start', layer: 'main' }); f.text(-g0 * zm, Math.abs(bz) * zm, tx`\(m=-1\)`, { small: true, c: 'c2', dx: 8 * g0, dy: 2, anchor: g0 > 0 ? 'start' : 'end', layer: 'main' }); } f.text(1.3, v.det, T('laser', 'レーザー'), { small: true, anchor: 'end', dy: 15, layer: 'main' }); st.f2 = f;
      st.g3.replaceChildren(); const Fz = (z) => motF(z / 100, 0, v.det, v.s, v.I, 2), Fx = (z) => motF(z / 100, 0, v.det, v.s, v.I, 0), Fm = Math.max(0.03, ...L.seq(60, (i) => Math.abs(Fz((i / 60) * 1.4)))) * 1.3, g = L.fig(st.g3, { x: [-1.4, 1.4], y: [-Fm, Fm], aspect: 0.7, maxH: 290, xlabel: T('distance from the center (cm)', '中心からの距離（cm）'), ylabel: tx`\(F\) (\(\hbar k\Gamma/2\))` });
      g.line(L.sample(-1.4, 1.4, 160, Fx), { c: 'c3', w: 1.9, dash: '6 4' }); g.line(L.sample(-1.4, 1.4, 160, Fz), { c: 'c1', w: 2.4 }); g.handle(v.z, Fz(v.z), { c: 'hl', axis: 'x', bounds: [-1.2, 1.2, -Fm, Fm], label: T('cloud position', '雲の位置'), onDrag: (x) => { st.x0 = 0; ctx.set('z', x); } }); st.f3 = g;
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T(tx`level \(m=+1\); axial force`, tx`準位 \(m=+1\)、軸方向の力`) }, { c: 'c2', label: T(tx`level \(m=-1\); coils`, tx`準位 \(m=-1\)、コイル`) }, { c: 'c3', label: T('force across the axis', '軸に垂直な力') }, { c: 'c4', label: T('magnetic field', '磁場') }]);
      const trap = M.w2 > 0 && M.g > 0;
      ctx.readout([
        { k: T('field gradient along the axis', '軸方向の磁場勾配'), v: tx`\(${tm(M.grad * 100, 1)}\ \mathrm{G/cm}\)` },
        { k: T('field at the cloud', '雲の位置の磁場'), v: tx`\(${tm(Math.abs(quadB(v.I, 1e-12, v.z / 100)[1]) * 1e4, 1)}\ \mathrm{G}\)` },
        { k: T('trap frequency', 'トラップの振動数'), v: trap ? tx`\(\omega/2\pi=${tm(M.w / TAU, 0)}\ \mathrm{Hz}\)` : T('no trap', 'トラップなし'), tone: 'key' },
        { k: T('damping rate', '減衰の速さ'), v: tx`\(\alpha/m=${tm(M.g, 0)}\ \mathrm{s^{-1}}\)` },
        { k: T('return to the center', '中心への戻り方'), v: trap ? (M.over ? T('creeps back', 'じわじわ戻る') : T('swings a little', '少し行き過ぎる')) : T('never', '戻らない'), tone: trap ? 'good' : 'warn' },
      ], v.I === 0 ? T('With no current the light still slows the atoms, but no point is special. The cloud thins out and drifts away.', '電流がなければ、光は原子を減速しますが、特別な場所はありません。雲は薄まり、漂って出ていきます。')
        : v.det >= 0 ? T('With the laser on or above resonance the light heats the atoms and the cloud is lost.', 'レーザーが共鳴かその上にあると、光は原子を熱し、雲は失われます。')
          : v.I < 0 ? T('With the current reversed, or the light turning the other way, the same machine pushes every atom outward.', '電流を逆にするか、光の回転を逆にすると、同じ装置がすべての原子を外へ押し出します。')
            : T('Away from the center the field shifts the levels, so the beam that points inward is closer to resonance and wins. The force grows with distance, like a spring, and the light damps the motion as in molasses.', '中心から離れると磁場が準位をずらし、内向きの光の方が共鳴に近くなって勝ちます。力はばねのように距離とともに大きくなり、光が糖蜜のように運動を減衰させます。'));
      st.draw = () => {
        f.clear('over'); g.clear('over'); const c = st.ctr = center(st.C); if (!c) return; const z = clamp(c[2], -1.35, 1.35);
        f.vline(z, { c: 'hl', w: 1.6, layer: 'over' }); const up = bz * z < 0 ? 'c1' : 'c2', y = -Math.abs(bz * z); if (y > -span) f.dot(z, y, { c: up, r: 5, layer: 'over' }); f.dot(z, v.det, { c: 'hl', r: 6, layer: 'over' });
        g.dot(z, Fz(z), { c: 'c2', r: 5, layer: 'over' });
      };
      st.draw();
      if (!st.anim) st.anim = L.animator(st.bar, (dt, t, lab) => { if (dt > 0) { if (performance.now() - (st.held || 0) < 260) { st.pose?.(); return; } if (st.t > MO.tEnd || !st.ctr) { st.hold = (st.hold || 0) + dt; if (st.hold > 1.3) { st.hold = 0; st.seed = (st.seed % 30) + 1; motNew(st, st.x0, st.v.z); } } else { advance(st.C, dt * MO.rate, { N: 3, det: st.v.det, s: st.v.s, I: st.v.I, kick: MO.kick }, st.gs); st.t += dt * MO.rate; } st.draw(); st.pose?.(); } L.setText(lab, T(tx`\(t=${tm(Math.min(st.t, MO.tEnd) * 1e3, 2)}\) ms after release, slowed about 2200 times`, tx`放してから \(t=${tm(Math.min(st.t, MO.tEnd) * 1e3, 2)}\) ms、約 2200 分の 1 の速さ`)); }, { autoplay: true });
      L.view3d(ctx, v, {
        host: st.v3, aspect: narrow ? 1.0 : 0.62, maxH: 590, camera: narrow ? [8.6, -13.6, 5.0] : [6.4, -10.2, 3.6], target: [0, 0, 0], fov: 31,
        label: T('3D view of a magneto-optical trap: coils, beams and a cloud of atoms. Drag to rotate.', '磁気光学トラップの 3D 表示。コイル、光、原子の雲があります。ドラッグで回転します。'),
        init(S) { st.flat = false; S.backdrop(); buildMot(S, st, ctx); },
        update(S, vv) { st.setI(vv.I); st.pose(); S.invalidate(); },
        fallback() { st.flat = true; st.pose = () => { const f0 = flatCloud(st, narrow, 3, 0); for (const s of [1, -1]) for (const x of [-2.3, 2.3]) f0.rect(x - 0.3, s * 1.62 - 0.08, 0.6, 0.16, { c: 'c2', fo: 0.6, w: 1.2 }); }; st.pose(); },
      });
    },
  };
  function buildMot(S, st, ctx) {
    const TH3 = S.THREE, K = (st.K = bench(S, { dist: 4.0, table: false, stem: true, open: true }));
    // copper windings: 60 turns, 6 across and 10 high, on a black former, coil center line at radius 2.3 cm and height 1.9 cm
    const copper = S.mat('#c4703a', { metal: 0.9, rough: 0.28 }), former = S.mat(S.dark ? '#454a52' : '#33373d', { metal: 0.4, rough: 0.5 });
    const wire = new TH3.InstancedMesh(new TH3.TorusGeometry(1, 0.024, 8, 96), copper, 120); let k = 0; const Mx = new TH3.Matrix4();
    for (const s of [1, -1]) { for (let i = 0; i < 6; i++) for (let j = 0; j < 10; j++) { const R = 2.3 + (i - 2.5) * 0.05, z = s * 1.9 + (j - 4.5) * 0.045; Mx.makeScale(R, R, 1); Mx.setPosition(0, 0, z); wire.setMatrixAt(k++, Mx); }
      for (const e of [-1, 1]) K.add(new TH3.RingGeometry(2.08, 2.52, 96).translate(0, 0, s * 1.9 + e * 0.26), former); K.add(new TH3.CylinderGeometry(2.09, 2.09, 0.52, 96, 1, true).rotateX(PI / 2), former, [0, 0, s * 1.9]); }
    wire.frustumCulled = false; wire.castShadow = wire.receiveShadow = true; S.scene.add(wire);
    for (const a of [45, 135, 225, 315]) { const p = [2.62 * Math.cos((a * PI) / 180), 2.62 * Math.sin((a * PI) / 180), 0]; K.add(new TH3.CylinderGeometry(0.06, 0.06, 4.4, 20).rotateX(PI / 2), K.steel, p); }
    // current arrows on the coils, polarization rings on the beams, field lines
    const arc = (R, a0, a1, r, c) => { const g = new TH3.Group(), P = L.seq(31, (i) => { const a = lerp(a0, a1, i / 30); return [R * Math.cos(a), R * Math.sin(a), 0]; }), t = S.tube(P, { r, c, add: false }), e = P[30], q = P[29], cn = new TH3.Mesh(new TH3.ConeGeometry(r * 3, r * 8, 18), t.material); cn.position.set(e[0], e[1], 0); cn.quaternion.setFromUnitVectors(new TH3.Vector3(0, 1, 0), new TH3.Vector3(e[0] - q[0], e[1] - q[1], 0).normalize()); g.add(t, cn); return g; };
    st.cur = [1, -1].map((s) => { const g = arc(2.72, -2.0, -0.95, 0.045, 'c2'); g.position.z = s * 1.9; S.scene.add(g); return g; });
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const g = arc(0.55, -2.4, 2.4, 0.03, RED), dir = new TH3.Vector3(); dir.setComponent(i, -s); g.quaternion.setFromUnitVectors(new TH3.Vector3(0, 0, i === 2 ? 1 : -1), dir); const p = new TH3.Vector3(); p.setComponent(i, s * (i === 2 ? 2.75 : 3.0)); g.position.copy(p); S.scene.add(g); }
    const segs = []; for (const az of [-28, 62, 152, 242]) { const c = Math.cos((az * PI) / 180), s = Math.sin((az * PI) / 180); for (const z0 of [0.12, 0.34, 0.75]) for (const q of [1, -1]) { const f = fieldLine(0.045 + 0.07 * z0, q * 1.28); for (let i = 0; i + 1 < f.length; i++) segs.push([[f[i][0] * c, f[i][0] * s, f[i][1]], [f[i + 1][0] * c, f[i + 1][0] * s, f[i + 1][1]]]); } }
    st.fl = S.lines(segs, { c: 'c4', opacity: 0.85, w: 1.8 });
    st.heads = []; for (const az of [-28, 62, 152, 242]) for (const q of [1, -1]) for (const z0 of [0.12, 0.34, 0.75]) { const P = fieldLine(0.045 + 0.07 * z0, q * 1.28), i = P.findIndex((p) => p[0] > 0.75); if (i < 1) continue; const c = Math.cos((az * PI) / 180), s = Math.sin((az * PI) / 180), a = P[i], b = P[i - 1], m = new TH3.Mesh(new TH3.ConeGeometry(0.05, 0.16, 14), S.mat('c4', { rough: 0.4 })); m.position.set(a[0] * c, a[0] * s, a[1]); m.userData.d = new TH3.Vector3((a[0] - b[0]) * c, (a[0] - b[0]) * s, a[1] - b[1]).normalize(); S.scene.add(m); st.heads.push(m); }
    // the cloud
    st.pts = S.points(L.seq(MO.n, () => [0, 0, 0]), { c: 'hl', r: 0.024, max: MO.n, glow: S.dark ? 0.8 : 0.25, rough: 0.4 }); st.pts.castShadow = false; st.farr = S.arrow([0, 0, 0], [0, 0, 1], { c: 'c1', r: 0.032 });
    st.h = S.handle([0, 0, 0], { r: 0.1, c: 'hl', plane: [[0, 1, 0], [0, 0, 0]], bounds: [-0.7, 0.7, -1, 1, -1.2, 1.2], onDrag: (q) => { st.x0 = q.x; st.held = performance.now(); st.key = ''; ctx.set('z', q.z, true); ctx.redraw(); return [q.x, 0, q.z]; } });
    S.label(T('coil', 'コイル'), [3.2, -1.6, 2.7], { small: true, to: [2.1, -1.1, 2.05] }); S.label(T('opposite current', '逆向きの電流'), [-3.6, -2.0, -1.0], { small: true, to: [-1.1, -2.45, -1.75] }); S.label(T('field line', '磁力線'), [-3.1, -1.6, 0.75], { small: true, align: 'end', to: [-1.55, 0.82, 0.16] });
    st.setI = (I) => { const on = Math.abs(I) > 0.01; st.cur.forEach((g, i) => { g.visible = on; const s = (i === 0 ? 1 : -1) * Math.sign(I); g.rotation.x = s > 0 ? 0 : PI; g.rotation.z = 0; if (s < 0) g.rotation.set(PI, 0, 0); g.rotation.z = s > 0 ? 0 : -2.95; }); st.fl.visible = on; for (const m of st.heads) { m.visible = on; m.quaternion.setFromUnitVectors(new TH3.Vector3(0, 1, 0), m.userData.d.clone().multiplyScalar(Math.sign(I) || 1)); } };
    st.pose = () => { const P = st.C.filter((a) => !a.out).map((a) => a.p); st.pts.update(P); const c = center(st.C); if (c) { const v = st.v, F = [0, 1, 2].map((i) => motF(c[i] / 100, 0, v.det, v.s, v.I, i)), n = Math.hypot(...F); if (n > 0.004) { st.farr.visible = true; st.farr.set([c[0] + (F[0] / n) * 0.2, c[1] + (F[1] / n) * 0.2, c[2] + (F[2] / n) * 0.2], F.map((x) => (x / n) * Math.min(0.75, 0.15 + 9 * n))); } else st.farr.visible = false; st.h.at([c[0], 0, c[2]]); } else st.farr.visible = false; S.invalidate(); };
  }
  // a field line in the half-plane (r, z), in cm, followed from near the axis outward through the exact field of the two coils
  function fieldLine(r, z) {
    const P = [[r, z]], dir = quadB(1, 1e-9, 0.005)[1] > 0 ? -1 : 1, F = (p) => { const b = quadB(1, Math.max(1e-7, p[0] / 100), p[1] / 100), q = Math.hypot(...b) || 1; return [(dir * b[0]) / q, (dir * b[1]) / q]; }, h = 0.02;
    for (let i = 0; i < 400; i++) { const a = F([r, z]), b = F([r + (h / 2) * a[0], z + (h / 2) * a[1]]); r += h * b[0]; z += h * b[1]; if (r > 1.95 || Math.abs(z) > 2.4) break; P.push([r, z]); }
    return P;
  }

  /* ================= 3. the optical lattice ================= */
  const LG = { d: 0.62, half: 2.85, n: 168 };
  D['ca-lattice'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, narrow = (ctx.host.clientWidth || 900) < 560, A = lattice(v.s); st.v = v;
      if (!st.frame || !st.frame.isConnected) {
        st.anim?.stop(); st.anim = null; ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); const row = L.h('div', 'lab-row is-wide', st.frame); st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row); st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1); st.bar = L.h('div', '', st.c1); st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2); st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2); st.leg = L.h('div', '', st.frame); st.t = v.t; st.tp = v.t;
      }
      if (v.t !== st.tp) { st.t = v.t; st.tp = v.t; }
      L.setText(st.cap2, T('Density along a line through the middle, relative to its highest point. Dashed: the same atoms with no common phase.', '中央を通る線に沿った密度を、最大値を 1 として示しています。破線は、位相がそろっていない場合の同じ原子です。'));
      L.setText(st.cap3, T('Share of the atoms in one common wave, against the depth of the wells. Drag the gold point.', '1 つの共通の波に属する原子の割合と、くぼみの深さの関係です。金色の点をドラッグしてください。'));
      st.g3.replaceChildren(); const h = L.fig(st.g3, { x: [2, 30], y: [0, 1.05], aspect: 0.56, maxH: 230, xlabel: T(tx`well depth \(V_0/E_r\)`, tx`くぼみの深さ \(V_0/E_r\)`) }); h.area(L.sample(2, 30, 140, (s) => lattice(s).fc), { c: 'c1', fo: 0.14 }); h.line(L.sample(2, 30, 280, (s) => lattice(s).fc), { c: 'c1', w: 2.4 }); h.text(6.2, 0.2, T('superfluid', '超流動'), { small: true, layer: 'main' }); h.text(22, 0.2, T('Mott insulator', 'モット絶縁体'), { small: true, layer: 'main' }); h.handle(v.s, A.fc, { c: 'hl', axis: 'x', bounds: [2, 30, 0, 1.05], label: T('well depth', 'くぼみの深さ'), onDrag: (x) => ctx.set('s', x) });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('density; coherent share', '密度、位相のそろった割合') }, { c: 'muted', dash: true, label: T('without a common phase', '位相がそろわない場合') }]);
      const info = () => {
        const t = st.t, W = windowOf(t / 1000);
        L.setText(st.cap1, t < 1e-9 ? T(tx`Nine by nine wells of a standing light wave, ${FLAT() ? 'seen from above' : 'drawn as a landscape: height is energy'}. One atom sits in each. ${FLAT() ? '' : 'The arrows show the common phase of the matter wave; they shrink as the wells deepen, and vanish when each atom is locked in its own well. '}Press the button to switch the light off.`, tx`光の定在波が作る 9×9 のくぼみを、${FLAT() ? '上から見ています' : '地形として描いています。高さはエネルギーです'}。それぞれに原子が 1 個ずつ入っています。${FLAT() ? '' : '矢印は物質波の共通の位相を示し、くぼみが深くなると縮み、原子がそれぞれのくぼみに閉じ込められると消えます。'}ボタンを押すと光が消えます。`)
          : T(tx`The light is off and the cloud has flown freely for ${fmt(t, 1)} ms. The picture is now \(${tm((2 * W * LT.d) * 1e6, 0)}\) µm wide: it zooms out as the cloud grows. ${FLAT() ? 'Color' : 'Height'} is the density of atoms, scaled to its highest point.`, tx`光を消してから ${fmt(t, 1)} ms、雲は自由に飛んでいます。図の幅は \(${tm((2 * W * LT.d) * 1e6, 0)}\) µm で、雲が広がるにつれて縮小表示しています。${FLAT() ? '色' : '高さ'}は原子の密度で、最大値に合わせています。`));
        ctx.readout([
          { k: T('spacing of the wells', 'くぼみの間隔'), v: tx`\(\lambda/2=426\ \mathrm{nm}\)` },
          { k: T('repulsion over hopping', '反発と飛び移りの比'), v: tx`\(U/J=${tm(A.UJ, A.UJ < 100 ? 1 : 0)}\)` },
          { k: T('atoms in the common wave', '共通の波に属する原子'), v: `${fmt(100 * A.fc, 0)}%`, tone: 'key' },
          { k: T('distance to the first side peak', '最初の側方ピークまでの距離'), v: tx`\(2\hbar kt/m=${tm(V2 * t * 1e3, 0)}\ \mathrm{\mu m}\)` },
        ], A.fc > 0.02 ? T('While the atoms share one phase, the waves from all the wells add up in a few directions only, as light does behind a grating. The sharp peaks are the sign that the cloud is one matter wave.', '原子が 1 つの位相を共有している間は、すべてのくぼみから出た波が、回折格子の後ろの光のように、いくつかの方向でだけ強め合います。鋭いピークは、雲が 1 つの物質波であるしるしです。')
          : T('The wells are too deep for the atoms to hop past one another’s repulsion. Each well holds exactly one atom, the common phase is gone, and only a smooth hill is left after the flight.', 'くぼみが深く、原子は互いの反発を越えて飛び移れません。どのくぼみにも原子がちょうど 1 個ずつ入り、共通の位相は失われ、飛行の後にはなめらかな丘だけが残ります。'));
      };
      st.calc = () => { const t = st.t / 1000, W = windowOf(t), n = LG.n, P = new Float64Array(n + 1), Q = new Float64Array(n + 1); let mp = 0, mq = 0; for (let i = 0; i <= n; i++) { const q = flight(-W + (2 * W * i) / n, t, v.s); P[i] = q.coh; Q[i] = q.inc; mp = Math.max(mp, q.coh); mq = Math.max(mq, q.inc); } st.P = P; st.Q = Q; st.W = W; st.max = Math.max(...L.seq(n + 1, (i) => A.fc * P[i] * mp + (1 - A.fc) * Q[i] * mq)) || 1; };
      st.dens = (i, j) => (A.fc * st.P[i] * st.P[j] + (1 - A.fc) * st.Q[i] * st.Q[j]) / st.max;
      st.show = () => {
        st.calc(); st.g2.replaceChildren(); const W = st.W, um = W * LT.d * 1e6, f = L.fig(st.g2, { x: [-um, um], y: [0, 1.1], aspect: 0.56, maxH: 230, xlabel: T('position (µm)', '位置（µm）') }), c = (x) => { const q = flight(x / (LT.d * 1e6), st.t / 1000, v.s), o = flight(0, st.t / 1000, v.s); return [q, o]; }, val = (x, fc) => { const [q, o] = c(x); return fc * q.coh * o.coh + (1 - fc) * q.inc * o.inc; }, pts = L.sample(-um, um, 520, (x) => val(x, A.fc)), m = Math.max(...pts.map((p) => p[1])) || 1; f.line(pts.map((p) => [p[0], p[1] / m]), { c: 'c1', w: 2 });
        if (st.t > 0) { const o = L.sample(-um, um, 160, (x) => val(x, 0)), mo = Math.max(...o.map((p) => p[1])); f.line(o.map((p) => [p[0], (p[1] / mo) * 0.92]), { c: 'muted', w: 1.5, dash: '6 4' }); } info(); st.pose?.();
      };
      st.show();
      if (!st.anim) st.anim = L.animator(st.bar, (dt, t, lab) => { if (dt > 0) { if (st.p === undefined) st.p = 0; st.p += dt / 6; st.t = 15 * Math.min(1, st.p) ** 2; st.show(); if (st.p >= 1) { st.p = undefined; st.tp = 15; ctx.set('t', 15, true); L.setText(lab, tx`\(t=15\) ms`); return false; } } L.setText(lab, tx`\(t=${tm(st.t, 1)}\) ms`); }, { autoplay: false, playLabel: T('Switch off the light', '光を消す') });
      L.view3d(ctx, v, {
        host: st.v3, aspect: narrow ? 0.9 : 0.82, maxH: 560, camera: narrow ? [6.0, -8.0, 8.8] : [5.7, -7.6, 8.4], target: [0, 0, 0.2], fov: 32,
        label: T('3D landscape of an optical lattice with atoms in its wells, or the density of the released cloud. Drag to rotate.', '光格子の地形とくぼみの中の原子、または解放した雲の密度の 3D 表示。ドラッグで回転します。'),
        init(S) { st.flat = false; S.backdrop(); buildLattice(S, st); },
        update(S) { st.pose(); S.invalidate(); },
        fallback() { st.flat = true; st.pose = () => { st.v3.replaceChildren(); const f = L.fig(st.v3, { x: [-1, 1], y: [-1, 1], equal: true, axes: false, grid: false, maxH: 420 }), n = LG.n, sv = st.v.s / 30; f.raster((x, y) => { if (st.t < 1e-9) { const X = (x * LG.half) / LG.d, Y = (y * LG.half) / LG.d; const q = (Math.sin(PI * X) ** 2 + Math.sin(PI * Y) ** 2) / 2, r = Math.hypot(X - Math.round(X), Y - Math.round(Y)); return r < 0.2 ? 1 : 0.12 + 0.35 * q * (0.4 + sv); } return st.dens(Math.round(((x + 1) / 2) * n), Math.round(((y + 1) / 2) * n)) ** 0.6; }, { cmap: 'warm' }); }; st.pose(); },
      });
    },
  };
  function buildLattice(S, st) {
    const TH3 = S.THREE, H = LG.half, d = LG.d, hv = (s) => 0.2 + 0.5 * (s / 30), V = (x, y, h) => (h * (Math.sin((PI * x) / d) ** 2 + Math.sin((PI * y) / d) ** 2)) / 2, base = -0.35;
    const pale = S.colour(S.dark ? '#5a2620' : '#f3cfc4'), hot = S.colour(S.dark ? '#ff6a4d' : '#d43f2a'); st.crate = new TH3.Group(); S.add(st.crate);
    st.surf = S.graph((x, y) => V(x, y, 0.5), { x: [-H, H], y: [-H, H], nu: 200, nv: 200, rough: 0.42, coat: 0.5, colour: (x, y, p) => pale.clone().lerp(hot, clamp(p[2] / 0.7, 0, 1)), add: false }); st.crate.add(st.surf);
    const PC = [[-H, -H], [H, -H], [H, H], [-H, H], [-H, -H]], rim = (h) => (u, w) => { const k = Math.min(3, Math.floor(u)), t = u - k, x = lerp(PC[k][0], PC[k + 1][0], t), y = lerp(PC[k][1], PC[k + 1][1], t); return [x, y, w > 0.5 ? V(x, y, h) : base]; };
    st.side = S.surface(rim(0.5), { u: [0, 4], v: [0, 1], nu: 480, nv: 1, c: pale.clone().lerp(S.colour('plate'), 0.35), rough: 0.7, coat: 0.1, add: false }); st.crate.add(st.side);
    const beamM = new TH3.MeshBasicMaterial({ color: S.dark ? '#ff4a34' : RED, transparent: true, opacity: S.dark ? 0.07 : 0.14, depthWrite: false, side: TH3.DoubleSide }); for (const a of [0, 1, 2, 3]) { const m = new TH3.Mesh(new TH3.BoxGeometry(0.9, 2 * H * 0.92, 0.3), beamM); m.rotation.z = (a * PI) / 2; m.position.set((H + 0.47) * Math.cos((a * PI) / 2), (H + 0.47) * Math.sin((a * PI) / 2), 0.0); st.crate.add(m); st.crate.add(S.arrow([(H + 1.15) * Math.cos((a * PI) / 2), (H + 1.15) * Math.sin((a * PI) / 2), 0.0], [-0.95 * Math.cos((a * PI) / 2), -0.95 * Math.sin((a * PI) / 2), 0], { c: RED, r: 0.035, add: false })); }
    const sites = []; for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) sites.push([i * d, j * d]);
    st.balls = S.points(sites.map((p) => [...p, 0.1]), { c: 'c1', r: 0.13, max: 81, rough: 0.28, coat: 0.8, add: false }); st.crate.add(st.balls);
    const sh = new TH3.CylinderGeometry(0.022, 0.022, 0.24, 10).translate(0, 0.12, 0), cn = new TH3.ConeGeometry(0.06, 0.14, 14).translate(0, 0.31, 0), am = S.mat('hl', { rough: 0.35 }); st.ph = [sh, cn].map((g) => { const m = new TH3.InstancedMesh(g, am, 81); m.frustumCulled = false; m.castShadow = true; st.crate.add(m); return m; });
    st.den = S.surface((u, w) => [u, w, 0], { u: [-H, H], v: [-H, H], nu: LG.n, nv: LG.n, rough: 0.4, coat: 0.4, colour: () => S.colour('c1') }); const lo = S.colour('plate').clone().lerp(S.colour('c1'), S.dark ? 0.25 : 0.3), mid = S.colour('c1'), hi = S.colour('hl');
    st.lab = S.label('', [0, -H - 0.35, 0], { small: true, align: 'middle' }); S._floorZ = base - 0.02;
    st.bar3 = S.lines([], { c: 'ink', opacity: 0.8, w: 2 }); let was = -1;
    st.pose = () => {
      const s = st.v.s, off = st.t > 1e-9, A = lattice(s), h = hv(s); st.crate.visible = !off; st.den.visible = off;
      if (!off) { if (was !== s) { was = s; st.surf.update((x, y) => V(x, y, h)); st.side.update(rim(h)); const r = clamp(A.a * d * 1.15, 0.08, 0.2); st.balls.update(sites.map((p) => [...p, r + 0.01]), undefined, sites.map(() => r)); const k = Math.sqrt(A.fc), M = new TH3.Matrix4(); sites.forEach((p, i) => { M.makeRotationZ(-0.6).premultiply(new TH3.Matrix4().makeScale(1, 1, 1)); M.multiply(new TH3.Matrix4().makeScale(k + 1e-4, k + 1e-4, k + 1e-4)); M.setPosition(p[0] - 0.19 * k * Math.sin(0.6), p[1] - 0.19 * k * Math.cos(0.6), 2 * r + 0.07); st.ph.forEach((m) => m.setMatrixAt(i, M)); }); st.ph.forEach((m) => { m.instanceMatrix.needsUpdate = true; }); } st.lab.set([0, -H - 0.55, base], T('426 nm from well to well', 'くぼみの間隔は 426 nm')); st.bar3.update([[[0, -H - 0.12, base + 0.35], [d, -H - 0.12, base + 0.35]]]); }
      else { const n = LG.n, idx = (x) => clamp(Math.round(((x + H) / (2 * H)) * n), 0, n); st.den.update((u, w) => [u, w, 2.1 * st.dens(idx(u), idx(w)) + base], (u, w, p) => { const q = clamp((p[2] - base) / 2.1, 0, 1) ** 0.55; return q < 0.55 ? lo.clone().lerp(mid, q / 0.55) : mid.clone().lerp(hi, (q - 0.55) / 0.45); });
        const um = 2 * st.W * LT.d * 1e6, step = [1, 2, 5, 10, 20, 50, 100].filter((x) => x < um * 0.45).pop(), len = (step / um) * 2 * H; st.bar3.update([[[-len / 2, -H - 0.12, base], [len / 2, -H - 0.12, base]]]); st.lab.set([0, -H - 0.4, base], `${step} µm`); }
      S.invalidate();
    };
  }
})();
