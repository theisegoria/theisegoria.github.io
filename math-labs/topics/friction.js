'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, G = 9.81, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), smooth = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }, rad = (d) => (d * PI) / 180, deg = (r) => (r * 180) / PI;

  /* ---------------- models (no DOM) ----------------
   * Coulomb friction on a slope: the block needs m g sin(theta) along the slope and the surface can supply up to
   * mu_s m g cos(theta), so it holds while tan(theta) <= mu_s. Once sliding the force is mu_k m g cos(theta) and
   * the block accelerates at g (sin - mu_k cos).
   * Capstan: a rope wrapped through an angle phi round a post holds T_load = T_hold exp(mu phi).
   * Stick-slip: a block of mass m on a belt moving at v, held back by a spring k. It rides the belt until the
   * spring force reaches mu_s m g at x1, then slides as a harmonic oscillator centred on xk = mu_k m g / k until
   * its speed matches the belt again, at x2 = 2 xk - x1. Stick time 2 (x1 - xk) / v; slip time (pi + 2 alpha) / omega
   * with tan(alpha) = v / (omega (x1 - xk)).
   */
  const critAngle = (mus) => deg(Math.atan(mus));
  const holds = (thetaDeg, mus) => Math.tan(rad(thetaDeg)) <= mus;
  const demand = (m, thetaDeg) => m * G * Math.sin(rad(thetaDeg));
  const available = (m, thetaDeg, mus) => mus * m * G * Math.cos(rad(thetaDeg));
  const frictionForce = (m, thetaDeg, mus, muk) => (holds(thetaDeg, mus) ? demand(m, thetaDeg) : muk * m * G * Math.cos(rad(thetaDeg)));
  const slideAccel = (thetaDeg, mus, muk) => (holds(thetaDeg, mus) ? 0 : G * (Math.sin(rad(thetaDeg)) - muk * Math.cos(rad(thetaDeg))));
  const capstanRatio = (mu, turns) => Math.exp(mu * 2 * PI * turns);
  const turnsFor = (mu, ratio) => Math.log(ratio) / (2 * PI * mu);
  function stickSlip(m, k, v, mus, muk) {
    const N = m * G, x1 = (mus * N) / k, xk = (muk * N) / k, om = Math.sqrt(k / m), d = x1 - xk, alpha = Math.atan2(v / om, d), A = Math.hypot(d, v / om);
    const tStick = (2 * d) / v, tSlip = (PI + 2 * alpha) / om;
    return { x1, xk, x2: 2 * xk - x1, om, alpha, A, tStick, tSlip, period: tStick + tSlip, freq: 1 / (tStick + tSlip), natural: om / (2 * PI) };
  }
  function blockAt(t, s, v) { const q = ((t % s.period) + s.period) % s.period; if (q <= s.tStick) return { x: s.x2 + v * q, u: v, stuck: true }; const tau = q - s.tStick; return { x: s.xk + s.A * Math.cos(s.om * tau - s.alpha), u: -s.A * s.om * Math.sin(s.om * tau - s.alpha), stuck: false }; }
  const M = { G, critAngle, holds, demand, available, frictionForce, slideAccel, capstanRatio, turnsFor, stickSlip, blockAt };
  (window.LabModels = window.LabModels || {}).friction = M;

  /* ================= 1. a block on a slope ================= */
  D['friction-incline'] = {
    render(ctx, v) {
      const muk = Math.min(v.muk, v.mus), th = rad(v.th), ok = holds(v.th, v.mus), ca = critAngle(v.mus), W = v.m * G, Ff = frictionForce(v.m, v.th, v.mus, muk), acc = slideAccel(v.th, v.mus, muk);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`A block of \(${fmt(v.m, 0)}\) kg on a slope. Its weight (gray) splits into a part pressing it into the surface, answered by the surface’s push (blue), and a part along the slope, answered by friction (red). Friction is not a fixed force: it supplies exactly what is asked of it, up to a ceiling set by the push between the surfaces. Under the lens, the two faces touch only at the tips of their roughness (drawn schematically).`, tx`斜面の上にある \(${fmt(v.m, 0)}\) kg の物体です。重さ（灰色）は、物体を面に押し付ける成分と、斜面に沿う成分に分かれます。前者には面が押し返す力（青）が、後者には摩擦（赤）が応えます。摩擦は決まった大きさの力ではありません。面どうしを押し付ける力で決まる上限までは、求められた分だけを、ちょうど与えます。拡大図では、二つの面は、粗さの先端だけで触れています（模式図）。`));
      const a = L.fig(c1, { x: [-0.45, 5.35], y: [-0.55, 4.7], equal: true, maxH: 400, axes: false, grid: false });
      const cs = Math.cos(th), sn = Math.sin(th), P = (s, n) => [s * cs - n * sn, s * sn + n * cs], Ls = 4.6, tint = (c, k) => `color-mix(in srgb,var(--lab-${c}) ${k}%,var(--lab-plate))`, path = (pts, st) => L.el('path', { d: pts.map((p, i) => (i ? 'L' : 'M') + a.X(p[0]).toFixed(1) + ' ' + a.Y(p[1]).toFixed(1)).join('') + 'Z', style: st + ';stroke-linejoin:round' }, a.layers.main);
      a.seg([-0.35, 0], [5.25, 0], { c: 'muted', w: 1.4 }); if (v.th > 0) path([[0, 0], [Ls * cs, 0], [Ls * cs, Ls * sn]], `fill:${tint('muted', 20)};stroke:var(--lab-ink);stroke-width:1.6`); a.seg([0, 0], P(Ls, 0), { c: 'ink', w: 2.6 });
      const s0 = 2.75, bw = 1.25, bh = 0.82, cg = P(s0, bh / 2), sc = 1.75 / W; path([P(s0 - bw / 2, 0), P(s0 + bw / 2, 0), P(s0 + bw / 2, bh), P(s0 - bw / 2, bh)], `fill:${tint(ok ? 'c3' : 'c2', 34)};stroke:var(--lab-ink);stroke-width:1.8`);
      if (v.th > 0) { a.line(L.seq(20, (i) => { const q = (th * i) / 19; return [0.95 * Math.cos(q), 0.95 * Math.sin(q)]; }), { c: 'ink', w: 1.3 }); a.text(1.28 * Math.cos(th / 2), 1.28 * Math.sin(th / 2), tx`\(${fmt(v.th, 0)}^\circ\)`, { small: true, dy: 5 }); }
      { const pn = P(s0, bh / 2 - W * cs * sc), e = [cg[0], cg[1] - W * sc]; if (v.th > 4) { a.seg(cg, pn, { c: 'muted', w: 1.2, dash: '4 3' }); a.seg(pn, e, { c: 'muted', w: 1.2, dash: '4 3' }); } a.arrow(cg, e, { c: 'muted', w: 2.8 }); a.dot(cg[0], cg[1], { c: 'muted', r: 3.4, layer: 'main' }); a.text(e[0], e[1], T('weight', '重さ'), { c: 'muted', small: true, anchor: 'start', dx: 8, dy: 0 }); }
      { const e = P(s0, W * cs * sc), f = P(s0, Math.max(bh + 0.12, W * cs * sc)); a.arrow(P(s0, 0), e, { c: 'c1', w: 2.8 }); a.text(f[0], f[1], T('push of the surface', '面が押し返す力'), { c: 'c1', small: true, dy: -8 }); }
      if (Ff * sc > 0.02) { const e = P(s0 + Ff * sc, 0); a.arrow(P(s0, 0), e, { c: 'c2', w: 3.4 }); a.text(e[0], e[1], T('friction', '摩擦'), { c: 'c2', small: true, anchor: 'start', dx: 6, dy: 17 }); }
      { const c = [4.55, 3.92], rr = 0.66, x = a.X(c[0]), y = a.Y(c[1]), R0 = Math.abs(a.X(rr) - a.X(0)), id = 'lens' + Math.round(x) + Math.round(y), rough = (k, u) => 0.12 * Math.sin(5.1 * u + k) + 0.09 * Math.sin(11.3 * u + 2.2 * k) + 0.05 * Math.sin(23 * u + 0.7 * k);            // two rough faces: the upper one lowered until its tips just meet the lower one
        const n = 120, lo = L.seq(n + 1, (i) => rough(1.3, -3 + (6 * i) / n)), up = L.seq(n + 1, (i) => rough(4.4, -3 + (6 * i) / n)), gap = Math.max(...lo.map((q, i) => q - up[i])) - 0.03, g = L.el('g', { 'clip-path': `url(#${id})` }, a.layers.main); L.el('circle', { cx: x, cy: y, r: R0 }, L.el('clipPath', { id }, a.layers.main)); L.el('circle', { cx: x, cy: y, r: R0, style: 'fill:var(--lab-plate)' }, g); const px = (i) => x + (-1 + (2 * i) / n) * R0, py = (q) => y - q * R0 * 0.95 + 2;
        L.el('path', { d: 'M' + lo.map((q, i) => px(i).toFixed(1) + ' ' + py(q).toFixed(1)).join('L') + `L${x + R0} ${y + R0}L${x - R0} ${y + R0}Z`, style: `fill:${tint('muted', 34)};stroke:var(--lab-ink);stroke-width:1.3` }, g); L.el('path', { d: 'M' + up.map((q, i) => px(i).toFixed(1) + ' ' + py(q + gap).toFixed(1)).join('L') + `L${x + R0} ${y - R0}L${x - R0} ${y - R0}Z`, style: `fill:${tint(ok ? 'c3' : 'c2', 34)};stroke:var(--lab-ink);stroke-width:1.3` }, g);
        const q = P(s0 + bw / 2 - 0.12, 0), dx = a.X(q[0]) - x, dy = a.Y(q[1]) - y, l = Math.hypot(dx, dy); L.el('path', { d: `M${x + (dx / l) * R0} ${y + (dy / l) * R0}L${x + dx - (dx / l) * 6} ${y + dy - (dy / l) * 6}`, style: 'stroke:var(--lab-muted);stroke-width:1.2;fill:none' }, a.layers.main); L.el('circle', { cx: x + dx, cy: y + dy, r: 6, style: 'fill:none;stroke:var(--lab-muted);stroke-width:1.4' }, a.layers.main); L.el('circle', { cx: x, cy: y, r: R0, style: 'fill:none;stroke:var(--lab-ink);stroke-width:1.8' }, a.layers.main); }
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Forces along the slope against its angle. The dashed line is what the block needs to stay put; the gray curve is the most that static friction can give. They cross at \(${fmt(ca, 1)}\)°, the angle of friction, whose tangent is the coefficient. Past it the block slides and friction drops to its lower, sliding value (red). Drag the gold point.`, tx`斜面に沿う力を、斜面の角度に対して描いています。破線は、物体がその場にとどまるのに必要な力です。灰色の曲線は、静止摩擦が与えられる最大の力です。二つは、摩擦角である \(${fmt(ca, 1)}\)° で交わります。その正接が摩擦係数です。これを超えると物体は滑り、摩擦は、より小さい動摩擦の値（赤）に下がります。金色の点をドラッグしてください。`));
      const b = L.fig(c2, { x: [0, 60], y: [0, Math.max(W * 0.93, v.mus * W * 1.14)], aspect: 0.7, maxH: 350, xlabel: T('angle of the slope (degrees)', '斜面の角度（度）'), ylabel: T('force along the slope (N)', '斜面に沿う力（N）') });
      b.seg([ca, 0], [ca, 0.88 * Math.max(W * 0.93, v.mus * W * 1.14)], { c: 'muted', w: 1.2, dash: '4 3' }); b.line(L.sample(0, 60, 80, (q) => demand(v.m, q)), { c: 'ink', w: 1.4, dash: '5 4' }); b.line(L.sample(0, 60, 80, (q) => available(v.m, q, v.mus)), { c: 'muted', w: 1.6 });
      b.line(L.sample(0, ca, 50, (q) => demand(v.m, q)), { c: 'c2', w: 2.8 }); b.line(L.sample(ca, 60, 50, (q) => muk * v.m * G * Math.cos(rad(q))), { c: 'c2', w: 2.8 });
      b.handle(v.th, Ff, { c: 'hl', axis: 'x', bounds: [0, 60, 0, W * 1.05], label: T('angle', '角度'), onDrag: (x) => ctx.set('th', clamp(Math.round(x), 0, 60)) });
      L.legend(ctx.host, [{ c: 'c2', label: T('friction acting', '働いている摩擦') }, { c: 'muted', label: T('most that static friction can give', '静止摩擦が与えられる最大') }, { c: 'ink', dash: true, label: T('needed to stay put', 'とどまるのに必要な力') }, { c: 'c1', label: T('push of the surface', '面が押し返す力') }]);
      ctx.readout([
        { k: T('angle of friction', '摩擦角'), v: tx`\(${fmt(ca, 1)}^\circ\)` },
        { k: T('push of the surface', '面が押し返す力'), v: tx`\(${fmt(W * cs, 1)}\ \mathrm{N}\)` },
        { k: T('pull along the slope', '斜面に沿って引く力'), v: tx`\(${fmt(W * sn, 1)}\ \mathrm{N}\)` },
        { k: T('friction acting', '働いている摩擦'), v: tx`\(${fmt(Ff, 1)}\ \mathrm{N}\)`, tone: 'key' },
        { k: T('acceleration down the slope', '斜面を下る加速度'), v: tx`\(${fmt(acc, 2)}\ \mathrm{m/s^2}\)`, tone: ok ? 'good' : 'warn' },
      ], T(ok ? 'The block holds. Friction is giving only what is needed, less than its ceiling, and would give more if the slope steepened.' : 'The slope is steeper than the angle of friction, so the block slides. Sliding friction is weaker than the grip it broke, which is why things that start to slip keep slipping.', ok ? '物体はとどまっています。摩擦は、上限より小さい、必要な分だけを与えていて、斜面が急になれば、さらに与えます。' : '斜面が摩擦角より急なので、物体は滑ります。動摩擦は、破られたグリップより弱く、滑り始めたものが滑り続けるのはこのためです。'));
    },
  };

  /* ---------------- modeling helpers for the 3D scenes ----------------
   * Outlines are lists of [a, b]. extY draws one in the x-z plane and extrudes it along y, extX in the y-z plane along x,
   * extZ in the x-y plane along z. crease() smooths an extrusion except across real edges. bake() welds all the parts of a
   * group that share a material into one mesh, so a machine of a hundred parts costs a handful of draw calls.
   */
  const tools = (S) => {
    const TH = S.THREE, V = (x, y, z) => new TH.Vector3(x, y, z);
    const arc = (cx, cz, r, a0, a1, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [cx + r * Math.cos(a), cz + r * Math.sin(a)]; });
    const circ = (r, n = 64, cx = 0, cz = 0) => arc(cx, cz, r, 0, TAU, n).slice(0, n);
    const rrect = (x0, z0, x1, z1, r, n = 10) => [...arc(x1 - r, z0 + r, r, -PI / 2, 0, n), ...arc(x1 - r, z1 - r, r, 0, PI / 2, n), ...arc(x0 + r, z1 - r, r, PI / 2, PI, n), ...arc(x0 + r, z0 + r, r, PI, 1.5 * PI, n)];
    const shape = (pts, holes = []) => { const s = new TH.Shape(pts.map((p) => new TH.Vector2(p[0], p[1]))); for (const h of holes) s.holes.push(new TH.Path(h.map((p) => new TH.Vector2(p[0], p[1])))); return s; };
    const crease = (geo, deg = 32) => {
      const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position.array, n = p.length / 9, fn = new Float32Array(n * 3), at = new Map(), out = new Float32Array(p.length), lim = Math.cos((deg * PI) / 180);
      const key = (i) => `${Math.round(p[i] * 2e4)},${Math.round(p[i + 1] * 2e4)},${Math.round(p[i + 2] * 2e4)}`, keys = new Array(n * 3);
      for (let f = 0; f < n; f++) { const o = f * 9, ax = p[o + 3] - p[o], ay = p[o + 4] - p[o + 1], az = p[o + 5] - p[o + 2], bx = p[o + 6] - p[o], by = p[o + 7] - p[o + 1], bz = p[o + 8] - p[o + 2]; fn[3 * f] = ay * bz - az * by; fn[3 * f + 1] = az * bx - ax * bz; fn[3 * f + 2] = ax * by - ay * bx; for (let k = 0; k < 3; k++) { const q = key(o + 3 * k); keys[3 * f + k] = q; const l = at.get(q); if (l) l.push(f); else at.set(q, [f]); } }
      const len = (f) => Math.hypot(fn[3 * f], fn[3 * f + 1], fn[3 * f + 2]) || 1e-12;
      for (let f = 0; f < n; f++) { const lf = len(f); for (let k = 0; k < 3; k++) { let x = 0, y = 0, z = 0; for (const h of at.get(keys[3 * f + k])) { const d = (fn[3 * f] * fn[3 * h] + fn[3 * f + 1] * fn[3 * h + 1] + fn[3 * f + 2] * fn[3 * h + 2]) / (lf * len(h)); if (d >= lim) { x += fn[3 * h]; y += fn[3 * h + 1]; z += fn[3 * h + 2]; } } const l = Math.hypot(x, y, z) || 1, o = 9 * f + 3 * k; out[o] = x / l; out[o + 1] = y / l; out[o + 2] = z / l; } }
      g.setAttribute('normal', new TH.BufferAttribute(out, 3)); return g;
    };
    const extrude = (pts, d, holes, bev) => { const s = pts.isShape ? pts : shape(pts, holes), b = bev || 0; return new TH.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: b > 0, bevelSize: b, bevelOffset: -b, bevelThickness: b, bevelSegments: b > 0 ? 2 : 0, curveSegments: 1 }).translate(0, 0, b); };
    const cyc = new TH.Matrix4().makeBasis(V(0, 1, 0), V(0, 0, 1), V(1, 0, 0));
    const extY = (pts, y0, y1, holes, bev) => crease(extrude(pts, y1 - y0, holes, bev).rotateX(PI / 2).translate(0, y1, 0), 19);
    const extX = (pts, x0, x1, holes, bev) => crease(extrude(pts, x1 - x0, holes, bev).applyMatrix4(cyc).translate(x0, 0, 0), 19);
    const extZ = (pts, z0, z1, holes, bev) => crease(extrude(pts, z1 - z0, holes, bev).translate(0, 0, z0), 19);
    const faceY = (pts, y, holes) => new TH.ShapeGeometry(shape(pts, holes)).rotateX(PI / 2).translate(0, y, 0);
    const lathe = (prof, n = 64, a0 = 0, da = TAU) => crease(new TH.LatheGeometry(prof.map((p) => new TH.Vector2(p[0], p[1])), n, a0, da).rotateX(PI / 2), 28);            // [radius, z] about the z axis
    const latheY = (prof, n = 64) => lathe(prof, n).rotateX(-PI / 2);                                                          // [radius, y] about the y axis
    const cylZ = (r, z0, z1, x = 0, y = 0, n = 40, r1 = r) => new TH.CylinderGeometry(r1, r, z1 - z0, n).rotateX(PI / 2).translate(x, y, (z0 + z1) / 2);
    const cylY = (r, y0, y1, x = 0, z = 0, n = 48, r1 = r) => new TH.CylinderGeometry(r1, r, y1 - y0, n).translate(x, (y0 + y1) / 2, z);                                // r at y0, r1 at y1
    const cylX = (r, x0, x1, y = 0, z = 0, n = 40, r1 = r) => new TH.CylinderGeometry(r, r1, x1 - x0, n).rotateZ(PI / 2).translate((x0 + x1) / 2, y, z);
    const box = (x0, y0, z0, x1, y1, z1) => new TH.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    // a surface through fn(i, j), i = 0..n, j = 0..m, creased
    const grid = (n, m, fn, deg) => { const g = new TH.BufferGeometry(), pos = [], idx = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) pos.push(...fn(i, j)); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); } g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return crease(g, deg); };
    const hex = (af) => arc(0, 0, af / Math.sqrt(3), 0, TAU, 6).slice(0, 6);
    const put = (parent, geo, mat) => { const m = new TH.Mesh(geo, mat); parent.add(m); return m; };
    const solid = (m) => { const o = (m.material.opacity ?? 1) >= 0.6 && !(m.material.transmission > 0.5); m.castShadow = o; m.receiveShadow = o; return m; };
    const bake = (group) => {
      group.updateMatrixWorld(true); const inv = group.matrixWorld.clone().invert(), by = new Map(), kids = [];
      group.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && !o.userData.keep) { kids.push(o); const l = by.get(o.material); if (l) l.push(o); else by.set(o.material, [o]); } });
      for (const [mat, list] of by) {
        const gs = list.map((o) => { const c = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()); return c.applyMatrix4(inv.clone().multiply(o.matrixWorld)); }), n = gs.reduce((s, q) => s + q.attributes.position.count, 0), out = new TH.BufferGeometry();
        const uv = gs.every((q) => q.attributes.uv); for (const [k, w] of [['position', 3], ['normal', 3], ...(uv ? [['uv', 2]] : [])]) { const a = new Float32Array(n * w); let at = 0; for (const q of gs) { a.set(q.attributes[k].array, at); at += q.attributes[k].array.length; } out.setAttribute(k, new TH.BufferAttribute(a, w)); }
        gs.forEach((q) => q.dispose()); const m = solid(new TH.Mesh(out, mat)); list.forEach((o) => { o.parent.remove(o); o.geometry.dispose(); }); group.add(m);
      }
      for (const o of [...group.children]) if (o.isGroup && !o.children.length) group.remove(o);
      return group;
    };
    /* a round cord of fixed topology through a list of points: smooth, and cheap enough to move every frame */
    const cord = (r, mat, max = 400, k = 8) => {
      const pos = new Float32Array(max * k * 3), nor = new Float32Array(max * k * 3), idx = []; for (let i = 0; i + 1 < max; i++) for (let j = 0; j < k; j++) { const a = i * k + j, b = i * k + ((j + 1) % k); idx.push(a, b, a + k, b, b + k, a + k); }
      const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.BufferAttribute(pos, 3)); g.setAttribute('normal', new TH.BufferAttribute(nor, 3)); g.setIndex(idx); const m = solid(new TH.Mesh(g, mat)); m.frustumCulled = false; m.userData.keep = true;
      const T0 = V(), N = V(), B = V(), P = [];
      m.set = (pts, sub = 4) => {                                                                    // pts: [x, y, z]; centripetal-like rounding through every point
        P.length = 0; const q = pts.filter((p, i) => i === 0 || Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1], p[2] - pts[i - 1][2]) > 1e-4), n = q.length;
        const tan = q.map((p, i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(n - 1, i + 1)], la = Math.hypot(p[0] - a[0], p[1] - a[1], p[2] - a[2]), lb = Math.hypot(b[0] - p[0], b[1] - p[1], b[2] - p[2]), l = Math.min(la || lb, lb || la); let d = [0, 1, 2].map((c) => (la ? (p[c] - a[c]) / la : 0) + (lb ? (b[c] - p[c]) / lb : 0)); const dl = Math.hypot(...d) || 1; return { d: d.map((c) => c / dl), l }; });
        for (let i = 0; i + 1 < n; i++) { const a = q[i], b = q[i + 1], L0 = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), ma = Math.min(tan[i].l, L0) , mb = Math.min(tan[i + 1].l, L0); for (let s = 0; s < sub; s++) { const u = s / sub, u2 = u * u, u3 = u2 * u, h0 = 2 * u3 - 3 * u2 + 1, h1 = u3 - 2 * u2 + u, h2 = 3 * u2 - 2 * u3, h3 = u3 - u2; P.push([0, 1, 2].map((c) => h0 * a[c] + h1 * ma * tan[i].d[c] + h2 * b[c] + h3 * mb * tan[i + 1].d[c])); } }
        P.push(q[n - 1]); const M = Math.min(P.length, max); N.set(0, 0, 0);
        for (let i = 0; i < M; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)]; T0.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); if (i === 0) N.set(Math.abs(T0.x) < 0.8 ? 1 : 0, Math.abs(T0.x) < 0.8 ? 0 : 1, 0); N.addScaledVector(T0, -N.dot(T0)); if (N.lengthSq() < 1e-9) N.set(T0.y, T0.z, T0.x).addScaledVector(T0, -(T0.y * T0.x + T0.z * T0.y + T0.x * T0.z)); N.normalize(); B.crossVectors(T0, N);
          for (let j = 0; j < k; j++) { const t = (j / k) * TAU, c = Math.cos(t), s = Math.sin(t), o = (i * k + j) * 3, x = c * N.x + s * B.x, y = c * N.y + s * B.y, z = c * N.z + s * B.z; pos[o] = P[i][0] + r * x; pos[o + 1] = P[i][1] + r * y; pos[o + 2] = P[i][2] + r * z; nor[o] = x; nor[o + 1] = y; nor[o + 2] = z; } }
        g.setDrawRange(0, Math.max(0, M - 1) * k * 6); g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true; m.visible = M > 1; return m;
      };
      return m;
    };
    return { TH, V, arc, circ, rrect, shape, crease, extY, extX, extZ, faceY, lathe, latheY, cylX, cylY, cylZ, box, grid, hex, put, solid, bake, cord };
  };
  /* ================= 2. a rope round a post (3D) =================
   * 1 unit = 100 mm: a cast-iron bollard with a 200 mm barrel and a three-strand rope 34 mm thick. The strands are laid
   * round the rope's own center line, one turn in 3.5 rope diameters, so the rope is the real spiral and not a pipe.
   */
  const RB = 1.0, RR = 0.17;
  function buildBollard(S) {
    const K = tools(S), { TH, V, arc, circ, rrect, extZ, lathe, cylZ, hex, put, solid, bake } = K, g = new TH.Group(), N3 = S.noise.noise3, F3 = S.noise.fbm3;
    const tex = (n, fn, o) => { const t = S.canvasTexture(n, n, (u, w, x, y, z, i, j) => { const c = fn(u, w, i, j); return Array.isArray(c) ? c : [c, c, c]; }, o); t.wrapT = TH.RepeatWrapping; return t; };
    const pits = tex(256, (u, w, i, j) => 128 + 90 * (N3(i * 0.22, j * 0.22, 4) - 0.5) + 70 * (N3(i * 0.7, j * 0.7, 9) - 0.5), { linear: true });
    const iron = S.mat('#1f2a33', { metal: 0.35, rough: 0.42, coat: 0.5, coatRough: 0.22, bumpMap: pits, bumpScale: 0.6 }), worn = S.mat('#8a9096', { metal: 1, rough: 0.34, coat: 0 }), bolt = S.mat('#7d8388', { metal: 0.95, rough: 0.42, coat: 0 });
    /* ---- the bollard: base flange, waisted barrel polished by ropes, mushroom head ---- */
    const post = new TH.Group(); g.add(post);
    const flare = L.seq(15, (i) => { const u = i / 14; return [RB + 0.42 * (1 - Math.sin((u * PI) / 2)), 0.3 + 0.58 * u]; }), head = [...L.seq(11, (i) => { const u = i / 10; return [RB + 0.46 * (1 - Math.cos((u * PI) / 2)), 2.98 + 0.46 * Math.sin((u * PI) / 2)]; }), ...L.seq(9, (i) => { const u = (i / 8) * (PI / 2); return [1.46 + 0.16 * Math.sin(u), 3.6 - 0.16 * Math.cos(u)]; }), ...L.seq(15, (i) => { const u = (i / 14) * (PI / 2); return [1.62 * Math.cos(u) ** 0.8, 3.62 + 0.46 * Math.sin(u)]; })];
    put(post, lathe([[0, 0], [1.72, 0], [1.75, 0.03], [1.75, 0.15], [1.7, 0.2], [1.5, 0.23], ...flare, [RB, 0.9]], 112), iron); put(post, lathe([[RB, 0.88], [RB - 0.004, 0.92], [RB - 0.004, 2.9], [RB, 2.98]], 112), worn); put(post, lathe(head, 112), iron);
    for (let i = 0; i < 6; i++) { const a = (i * PI) / 3 + 0.26, x = 1.55 * Math.cos(a), y = 1.55 * Math.sin(a); put(post, cylZ(0.13, 0.2, 0.235, x, y, 28), bolt); put(post, extZ(hex(0.19).map((p) => [p[0] + x, p[1] + y]), 0.235, 0.33, [], 0.012), bolt); put(post, cylZ(0.055, 0.33, 0.39, x, y, 16), bolt); }
    bake(post);
    /* ---- a block of the quay: granite setts and a line of cope stones along the edge ---- */
    const X1 = 2.75, Y0 = -3.1, Y1 = 2.75, COPE = 0.72, grain = (i, j, s) => 14 * (N3(i * 0.55, j * 0.55, s) - 0.5) + 26 * (F3(i * 0.03, j * 0.03, s + 3, 4) - 0.5) + (N3(i * 0.9, j * 0.9, s + 8) > 0.8 ? -26 : 0);
    const setts = (hgt) => tex(512, (u, w, i, j) => { const rows = 6, row = Math.floor(w * rows), cols = 4, uu = u * cols + (row % 2 ? 0.5 : 0) + 0.12 * (N3(row * 3.1, 1, 1) - 0.5), col = ((Math.floor(uu) % cols) + cols) % cols, a = Math.abs((uu - Math.floor(uu)) - 0.5) * 2, b = Math.abs(w * rows - row - 0.5) * 2, rag = 0.035 * (N3(i * 0.09, j * 0.09, 6) - 0.5), e = Math.max(smooth(0.86, 0.97, a + rag), smooth(0.78, 0.95, b + rag)), tone = 158 + 34 * (N3(row * 7.7 + 0.5, col * 5.3 + 0.5, 2) - 0.5), v = tone + grain(i, j, 1); return hgt ? 200 - 170 * e + 0.5 * grain(i, j, 1) : [v * (1 - 0.52 * e), (v - 3) * (1 - 0.53 * e), (v - 11) * (1 - 0.55 * e)]; }, hgt ? { linear: true } : {});
    const sett = S.mat('#ffffff', { rough: 0.88, coat: 0, map: setts(false), bumpMap: setts(true), bumpScale: 2.2 }), granite = tex(256, (u, w, i, j) => { const v = 184 + 1.1 * grain(i, j, 5); return [v, v - 3, v - 8]; }), cope = S.mat('#ffffff', { rough: 0.8, coat: 0, map: granite });
    const uvBox = (geo, s) => { const p = geo.attributes.position, n = geo.attributes.normal, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)), x = p.getX(i), y = p.getY(i), z = p.getZ(i); uv[2 * i] = (ax > ay && ax > az ? y : x) * s; uv[2 * i + 1] = (az >= ax && az >= ay ? y : z) * s; } geo.setAttribute('uv', new TH.BufferAttribute(uv, 2)); return geo; };
    const quay = new TH.Group(); g.add(quay); put(quay, uvBox(extZ(rrect(-X1, Y0 + COPE, X1, Y1, 0.05, 4), -0.85, 0, [], 0.03), 0.42), sett);
    for (let k = 0; k < 3; k++) { const w = (2 * X1) / 3, x = -X1 + k * w; put(quay, uvBox(extZ(rrect(x + 0.012, Y0, x + w - 0.012, Y0 + COPE - 0.02, 0.05, 4), -0.85, 0.09, [], 0.05), 0.5), cope); } bake(quay);
    /* ---- rope ---- */
    const RS = RR / (1 + 2 / Math.sqrt(3)), OFF = (2 * RS) / Math.sqrt(3), LAY = 7 * RR, KR = 9, cool = new TH.Color('#d8c08c'), hot = new TH.Color('#c2361f');
    const yarn = (hgt) => tex(128, (u, w, i, j) => { const q = (6 * w + 5 * u) % 1, r = Math.sqrt(Math.max(0, 1 - (2 * q - 1) ** 2)), f = N3(i * 0.9, j * 0.35, 7); return hgt ? 60 + 170 * r : (150 + 95 * r ** 0.7) * (0.9 + 0.16 * f); }, hgt ? { linear: true } : {});
    const ropeM = S.mat('#ffffff', { vertexColors: true, map: yarn(false), bumpMap: yarn(true), bumpScale: 1.4, rough: 0.95, coat: 0 }), rope = solid(new TH.Mesh(new TH.BufferGeometry(), ropeM)); rope.frustumCulled = false; g.add(rope); S.add(g);
    const R = RB + RR, Z0 = 1.08, PITCH = 2 * RR * 1.04, LEAD = 4.5, TAIL = 2.9;
    function set(turns, mu) {
      const phiE = 2 * PI * turns, total = mu * phiE, hl = R * phiE, span = Math.max(mu * 2 * PI * 3, total), ze = Z0 + PITCH * turns, e = [R * Math.cos(phiE), R * Math.sin(phiE)], d = [-Math.sin(phiE), Math.cos(phiE)], all = LEAD + hl + TAIL, n = Math.round(all / (LAY / 14));
      const at = (s) => { if (s < LEAD) { const q = LEAD - s; return [R, -q, Z0 - 0.1 * q]; } if (s < LEAD + hl) { const p = (s - LEAD) / R; return [R * Math.cos(p), R * Math.sin(p), Z0 + (PITCH * p) / (2 * PI)]; } const q = s - LEAD - hl; return [e[0] + d[0] * q, e[1] + d[1] * q, ze + 0.13 * q - 0.075 * q * q]; };
      const pos = [], nor = [], uv = [], col = [], idx = [], T0 = V(0, 0, 0), Bn = V(0, 0, 0), Nn = V(0, 0, 0), c = new TH.Color();
      const fr = L.seq(n + 1, (i) => { const s = (all * i) / n, p = at(s), a = at(Math.max(0, s - 0.02)), b = at(Math.min(all, s + 0.02)); T0.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); Bn.set(0, 0, 1).addScaledVector(T0, -T0.z).normalize(); Nn.crossVectors(Bn, T0); return { s, p, N: Nn.toArray(), B: Bn.toArray(), T: T0.toArray(), k: s < LEAD ? 1 : s < LEAD + hl ? 1 - (s - LEAD) / hl : 0 }; });
      for (let k = 0; k < 3; k++) { const b0 = pos.length / 3; for (let i = 0; i <= n; i++) { const f = fr[i], w = -(2 * PI * f.s) / LAY + (k * 2 * PI) / 3, cx = OFF * Math.cos(w), cy = OFF * Math.sin(w); c.copy(cool).lerp(hot, clamp((total * f.k) / span, 0, 1)); for (let j = 0; j <= KR; j++) { const q = w + (j / KR) * 2 * PI, nx = Math.cos(q), ny = Math.sin(q), x = cx + RS * nx, y = cy + RS * ny; for (let m = 0; m < 3; m++) { pos.push(f.p[m] + x * f.N[m] + y * f.B[m]); nor.push(nx * f.N[m] + ny * f.B[m]); } uv.push((f.s / LAY) * 1.6, j / KR); const cav = 0.62 + 0.38 * smooth(-0.9, 0.35, Math.cos(q - w)); col.push(c.r * cav, c.g * cav, c.b * cav); } }
        for (let i = 0; i < n; i++) for (let j = 0; j < KR; j++) { const a = b0 + i * (KR + 1) + j, b = a + KR + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
        for (const [i, sg] of [[0, -1], [n, 1]]) { const f = fr[i], w = -(2 * PI * f.s) / LAY + (k * 2 * PI) / 3, m0 = pos.length / 3, src = b0 + i * (KR + 1); for (let m = 0; m < 3; m++) pos.push(f.p[m] + OFF * (Math.cos(w) * f.N[m] + Math.sin(w) * f.B[m])); nor.push(...f.T.map((t) => sg * t)); uv.push(0, 0); col.push(cool.r, cool.g, cool.b); for (let j = 0; j <= KR; j++) { pos.push(pos[3 * (src + j)], pos[3 * (src + j) + 1], pos[3 * (src + j) + 2]); nor.push(...f.T.map((t) => sg * t)); uv.push(0, 0); col.push(cool.r, cool.g, cool.b); } for (let j = 0; j < KR; j++) idx.push(m0, m0 + (sg > 0 ? 1 : 2) + j, m0 + (sg > 0 ? 2 : 1) + j); } }
      const geo = new TH.BufferGeometry(); geo.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new TH.Float32BufferAttribute(nor, 3)); geo.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); geo.setAttribute('color', new TH.Float32BufferAttribute(col, 3)); geo.setIndex(idx); rope.geometry.dispose(); rope.geometry = geo;
      const h = at(all); return { ship: at(0), shipDir: [0, -1, -0.1], hand: h, handDir: [d[0], d[1], 0.13 - 0.15 * TAIL] };
    }
    return { set };
  }
  D.capstan = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx;
      if (!st.frame || !st.frame.isConnected) { ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); const row = L.h('div', 'lab-row is-wide', st.frame); st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row); st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1); st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2); st.leg = L.h('div', '', st.frame); }
      const ratio = capstanRatio(v.mu, v.turns), load = v.hold * ratio, lg = Math.log10; st.q = { turns: v.turns, mu: v.mu }; st.force = [load >= 1e6 ? tx`\(${fmt(load / 1e6, load < 1e7 ? 1 : 0)}\ \mathrm{MN}\)` : load < 1e4 ? tx`\(${fmt(load, 0)}\ \mathrm{N}\)` : tx`\(${fmt(load / 1000, load < 1e5 ? 1 : 0)}\ \mathrm{kN}\)`, tx`\(${fmt(v.hold, 0)}\ \mathrm{N}\)`];
      L.setText(st.cap1, T(tx`A three-strand mooring rope taken \(${fmt(v.turns, 2)}\) times round a cast-iron bollard on a quay. The ship pulls on the straight end; a hand holds the loose tail. Each short length of rope is pressed against the iron by the tension in it, and the friction that results takes a little of that tension away, so the pull falls step by step round the post. The color shows it fading from the ship’s pull (red) to the hand’s (pale).`, tx`岸壁にある鋳鉄の係船柱に、三つ撚りの係留ロープを \(${fmt(v.turns, 2)}\) 回巻いたところです。まっすぐな端を船が引き、緩んだ端を手が持っています。ロープの短い各部分は、そこでの張力によって鉄に押し付けられ、その結果生じる摩擦が、張力を少しずつ奪います。そのため、引く力は、柱を回るにつれて段階的に下がります。色は、船が引く力（赤）から手が持つ力（淡い色）へと弱まっていく様子を表しています。`));
      L.setText(st.cap2, T(tx`The load a hand pulling with \(${fmt(v.hold, 0)}\) N can hold, against the number of turns, on a logarithmic scale. Every turn multiplies the load by the same factor, here \(${fmt(capstanRatio(v.mu, 1), 1)}\), so the line is straight. The size of the post does not appear at all. Drag the gold point.`, tx`\(${fmt(v.hold, 0)}\) N で引く手が支えられる荷重を、巻き数に対して、対数目盛りで描いています。1 回巻くごとに、荷重は同じ倍率、ここでは \(${fmt(capstanRatio(v.mu, 1), 1)}\) 倍になるので、線はまっすぐです。柱の太さは、まったく現れません。金色の点をドラッグしてください。`));
      st.g2.replaceChildren();
      const g = L.fig(st.g2, { x: [0, 5], y: [1, 7], aspect: 0.8, maxH: 400, xlabel: T('turns round the post', '柱に巻いた回数'), ylabel: T('load held (N)', '支えられる荷重（N）'), ticksY: [[1, '10'], [2, '100'], [3, '1 k'], [4, '10 k'], [5, '100 k'], [6, '1 M'], [7, '10 M']] });
      g.line(L.sample(0, 5, 40, (q) => Math.min(7, lg(v.hold * capstanRatio(v.mu, q)))), { c: 'c2', w: 2.8 }); g.hline(lg(v.hold), { c: 'c1', dash: '5 4' });
      g.handle(v.turns, Math.min(7, lg(load)), { c: 'hl', axis: 'x', bounds: [0.25, 5, 1, 7], label: T('turns', '巻き数'), onDrag: (x) => ctx.set('turns', clamp(Math.round(x * 4) / 4, 0.25, 5)) });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c2', label: T('load held', '支えられる荷重') }, { c: 'c1', dash: true, label: T('pull of the hand', '手が引く力') }]);
      ctx.readout([
        { k: T('angle of wrap', '巻き付き角'), v: tx`\(${fmt(v.turns * 360, 0)}^\circ\)` },
        { k: T('one turn multiplies the pull by', '1 回巻くごとの倍率'), v: tx`\(${fmt(capstanRatio(v.mu, 1), 2)}\)` },
        { k: T('load over hold', '荷重と手の力の比'), v: tx`\(${fmt(ratio, ratio < 100 ? 1 : 0)}\)`, tone: 'key' },
        { k: T('load held', '支えられる荷重'), v: tx`\(${load < 1e4 ? fmt(load, 0) + String.raw`\ \mathrm{N}` : load >= 1e6 ? fmt(load / 1e6, load < 1e7 ? 1 : 0) + String.raw`\ \mathrm{MN}` : fmt(load / 1000, load < 1e5 ? 1 : 0) + String.raw`\ \mathrm{kN}`}\)`, tone: 'key' },
        { k: T('as a hanging mass', 'つるした質量に直すと'), v: tx`\(${load / G < 1000 ? fmt(load / G, 0) + String.raw`\ \mathrm{kg}` : fmt(load / G / 1000, 1) + String.raw`\ \mathrm{t}`}\)` },
      ], T('Friction on a wrapped rope compounds like interest. That is why a sailor can check a ship with one hand, and why a knot holds at all.', '巻き付いたロープの摩擦は、利息のように複利で増えます。船乗りが片手で船を止められるのも、そもそも結び目がほどけないのも、このためです。'));
      const phone = (ctx.host.clientWidth || 900) < 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 1.05 : 0.95, maxH: 580, camera: phone ? [9.6, -15.6, 9.4] : [9.1, -14.8, 8.9], target: [0.25, -0.65, 1.5], fov: 27, keyDir: [0.2, -1.0, 1.15],
        label: T('3D mooring bollard with a rope wound round it. Drag to rotate.', 'ロープを巻いた係船柱の 3D 表示。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; S.backdrop(); st.bol = buildBollard(S); st.aS = S.arrow([0, 0, 0], [1, 0, 0], { c: 'c2', r: 0.055 }); st.aH = S.arrow([0, 0, 0], [1, 0, 0], { c: 'c1', r: 0.045 });
          st.lS = S.label('', [0, 0, 0], { small: true, align: 'end', dx: -16, dy: 4 }); st.lH = S.label('', [0, 0, 0], { small: true }); S.label(T('bollard', '係船柱'), [-2.9, -1, 4.2], { small: true, align: 'end', to: [-1.4, -0.7, 3.5] });
          st.put = () => { const key = st.q.turns + '/' + st.q.mu; if (key !== st.done) { st.ends = st.bol.set(st.q.turns, st.q.mu); st.done = key; } const e = st.ends, go = (p, q, k) => p.map((c, i) => c + k * q[i]); st.aS.set(go(e.ship, e.shipDir, 0.12), e.shipDir.map((c) => 1.0 * c)); st.aH.set(go(e.hand, e.handDir, 0.12), e.handDir.map((c) => 0.7 * c)); st.lS.set(go(e.ship, e.shipDir, 0.6), T('ship pulls ', '船が引く力 ') + st.force[0]); st.lH.set(go(go(e.hand, e.handDir, 0.9), [0, 0, 0.12], 1), T('hand holds ', '手が引く力 ') + st.force[1]); };
          st.put();
        },
        update(S) { st.put(); S.invalidate(); },
        fallback() { st.flat = true; st.v3.replaceChildren(); const f2 = L.fig(st.v3, { x: [-3, 3], y: [-3, 3], equal: true, maxH: 320, axes: false, grid: false }); f2.circle(0, 0, 1, { c: 'ink', fill: 'muted', opacity: 0.4 }); { const arc = []; for (let i = 0; i <= 60; i++) { const q = (2 * PI * Math.min(1, v.turns) * i) / 60; arc.push([1.12 * Math.cos(q), 1.12 * Math.sin(q)]); } f2.line(arc, { c: 'c2', w: 3 }); } f2.seg([1.12, -3], [1.12, 0], { c: 'c2', w: 3 }); },
      });
    },
  };

  /* ================= 3. stick-slip ================= */
  D['stick-slip'] = {
    render(ctx, v) {
      const m = 1, muk = 0.3, mus = muk + v.dmu, vb = v.vb / 1000, s = stickSlip(m, v.k, vb, mus, muk), span = Math.max(3 * s.period, 0.2);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`A block of 1 kg rests on a belt moving at \(${fmt(v.vb, 0)}\) mm/s and is held back by a spring. The curve is how far the spring is stretched. The block rides the belt, stretching the spring steadily, until the spring overcomes static friction. Then it slides back against the weaker sliding friction, overshoots, and is caught again. Nothing in the drive is periodic, yet the motion is.`, tx`1 kg の物体が、毎秒 \(${fmt(v.vb, 0)}\) mm で動くベルトの上にあり、ばねで引き止められています。曲線は、ばねの伸びです。物体はベルトに乗って進み、ばねを一定の速さで伸ばしていきます。ばねが静止摩擦に打ち勝つと、物体は、より弱い動摩擦に逆らって滑り戻り、行き過ぎて、再びつかまれます。駆動側には周期的なものは何もないのに、運動は周期的になります。`));
      ctx.state.anim?.stop();
      /* the machine itself: time runs so that one cycle takes 3.2 s on the screen; the block's travel fills the space it has */
      const m0 = L.stage(c1, { w: 100, h: 30, maxH: 170 }), slow = 3.2 / s.period, xmax = s.xk + s.A, xmin = Math.min(0, s.xk - s.A), kx = 34 / (xmax - xmin), x0 = 36 - xmin * kx, X = (q) => m0.X(q), Y = (q) => m0.Y(q), u1 = Math.abs(X(1) - X(0)), tint = (c, k) => `color-mix(in srgb,var(--lab-${c}) ${k}%,var(--lab-plate))`, el = (n, at, g = m0.layers.main) => L.el(n, at, g);
      const TOP = 10, RAD = 3.4, ink = 'stroke:var(--lab-ink);stroke-linejoin:round;stroke-linecap:round';
      el('rect', { x: X(3), y: Y(TOP), width: 94 * u1, height: 2 * RAD * u1, rx: RAD * u1, style: `fill:${tint('muted', 12)};${ink};stroke-width:4` }); for (const c of [3 + RAD, 97 - RAD]) el('circle', { cx: X(c), cy: Y(TOP - RAD), r: (RAD - 0.9) * u1, style: `fill:${tint('muted', 32)};${ink};stroke-width:1.4` });
      const cleats = m0.group('main'), wheel = m0.group('main'), sp = el('path', { style: `fill:none;${ink};stroke-width:2.2` }), box = el('g', {});
      { let h = ''; for (let i = 0; i < 6; i++) h += `M${X(4)} ${Y(12.2 + 2.2 * i)}l${-2.4 * u1} ${1.6 * u1}`; el('path', { d: `M${X(4)} ${Y(11.2)}V${Y(25.5)}` + h, style: `fill:none;${ink};stroke-width:1.8` }); }                                                                                       // the wall
      const BW = 12, BH = 9.5; el('rect', { x: 0, y: Y(TOP + BH + 0.3), width: BW * u1, height: BH * u1, rx: 3, style: `${ink};stroke-width:1.8` }, box); el('text', { x: (BW / 2) * u1, y: Y(TOP + BH / 2 + 0.3) + 5, 'text-anchor': 'middle', class: 'lab-label' }, box).textContent = '1 kg';
      const state = m0.text(97, 26.6, '', { small: true, anchor: 'end' }), aw = m0.arrow([79, 5.2], [90, 5.2], { c: 'c3', w: 2.4 }); void aw; m0.text(77.5, 4.4, T('belt', 'ベルト'), { small: true, c: 'c3', anchor: 'end', layer: 'main' });
      for (const [q, c, dash] of [[s.x1, 'muted', '5 4'], [s.xk, 'c3', '2 4']]) m0.seg([x0 + q * kx, TOP + 0.4], [x0 + q * kx, TOP + BH + 5.5], { c, w: 1.5, dash });
      const a = L.fig(c1, { x: [0, span], y: [xmin * 1150, xmax * 1280], aspect: 0.56, maxH: 300, xlabel: T('time (s)', '時間（s）'), ylabel: T('stretch of the spring (mm)', 'ばねの伸び（mm）') });
      a.hline(s.x1 * 1000, { c: 'muted', dash: '5 4' }); a.hline(s.xk * 1000, { c: 'c3', dash: '2 4' }); a.line(L.sample(0, span, 600, (t) => blockAt(t, s, vb).x * 1000), { c: 'c1', w: 2.6 }); const dot = a.dot(0, 0, { c: 'hl', r: 6 });
      ctx.state.draw = (t) => {
        const tm = (t / slow) % s.period, q = blockAt(tm, s, vb), x = x0 + q.x * kx, tb = t / slow, travel = vb * tb * kx, gap = 4.7;
        box.setAttribute('transform', `translate(${X(x).toFixed(2)} 0)`); box.firstChild.style.fill = tint(q.stuck ? 'c3' : 'c2', 36);
        const n = 11, l = (x - 4) / n, yS = TOP + BH / 2 + 0.3; let d = `M${X(4)} ${Y(yS)}L${X(4 + 0.6 * l)} ${Y(yS)}`; for (let i = 0; i < 2 * n - 3; i++) d += `L${X(4 + l * (1 + 0.5 * i)).toFixed(1)} ${Y(yS + (i % 2 ? -2 : 2)).toFixed(1)}`; sp.setAttribute('d', d + `L${X(x - 0.6 * l)} ${Y(yS)}L${X(x)} ${Y(yS)}`);
        // ribs carried round by the belt at the belt's own speed on the figure's scale
        const flat = 94 - 2 * RAD, loop = 2 * flat + 2 * PI * RAD, nr = Math.round(loop / gap); cleats.replaceChildren(); let dd = ''; for (let i = 0; i < nr; i++) { let z = (((travel + (i * loop) / nr) % loop) + loop) % loop, p, o; if (z < flat) { p = [3 + RAD + z, TOP]; o = [0, 1]; } else if ((z -= flat) < PI * RAD) { const f = PI / 2 - z / RAD; o = [Math.cos(f), Math.sin(f)]; p = [97 - RAD + RAD * o[0], TOP - RAD + RAD * o[1]]; } else if ((z -= PI * RAD) < flat) { p = [97 - RAD - z, TOP - 2 * RAD]; o = [0, -1]; } else { z -= flat; const f = -PI / 2 - z / RAD; o = [Math.cos(f), Math.sin(f)]; p = [3 + RAD + RAD * o[0], TOP - RAD + RAD * o[1]]; } dd += `M${X(p[0] - 1.1 * o[0]).toFixed(1)} ${Y(p[1] - 1.1 * o[1]).toFixed(1)}L${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`; } el('path', { d: dd, style: `fill:none;${ink};stroke-width:2` }, cleats);
        wheel.replaceChildren(); for (const c of [3 + RAD, 97 - RAD]) for (let i = 0; i < 3; i++) { const f = -travel / RAD + (i * 2 * PI) / 3, r = (RAD - 1.3); el('path', { d: `M${X(c)} ${Y(TOP - RAD)}L${X(c + r * Math.cos(f)).toFixed(1)} ${Y(TOP - RAD + r * Math.sin(f)).toFixed(1)}`, style: `${ink};stroke-width:1.4` }, wheel); }
        state.textContent = q.stuck ? T('stuck: riding the belt', '張り付いて、ベルトに乗っている') : T('slipping back', '滑り戻っている'); state.style.fill = `var(--lab-${q.stuck ? 'c3' : 'c2'})`;
        const tt = (tb % (s.period * Math.max(1, Math.floor(span / s.period + 1e-6)))); dot.setAttribute('cx', a.X(tt)); dot.setAttribute('cy', a.Y(q.x * 1000)); ctx.state.at?.(q);
      };
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The same motion as speed against stretch. Along the flat top the block is stuck, moving with the belt. The arc is the slip: half an oscillation, and a little more, of a mass on a spring about the point where sliding friction balances the spring (dotted). A stiffer spring or a slower belt shrinks the loop; a larger gap between sticking and sliding friction makes it bigger.`, tx`同じ運動を、伸びに対する速さとして描いています。平らな上辺では、物体は張り付いていて、ベルトと一緒に動いています。弧が滑りです。動摩擦とばねがつり合う点（点線）を中心とした、ばねに付いたおもりの振動の、半周期と少しに当たります。ばねを硬くするか、ベルトを遅くすると、輪は小さくなります。静止摩擦と動摩擦の差を大きくすると、輪は大きくなります。`));
      const um = s.A * s.om * 1000, b = L.fig(c2, { x: [Math.min(0, (s.xk - s.A) * 1100), (s.xk + s.A) * 1120], y: [-um * 1.12, Math.max(v.vb * 1.4, um * 0.34)], aspect: 0.7, maxH: 350, xlabel: T('stretch of the spring (mm)', 'ばねの伸び（mm）'), ylabel: T('speed of the block (mm/s)', '物体の速さ（mm/s）') });
      b.hline(0, { c: 'muted', w: 1 }); b.vline(s.xk * 1000, { c: 'c3', dash: '2 4' }); { const loop = []; for (let i = 0; i <= 400; i++) { const q = blockAt((s.period * i) / 400, s, vb); loop.push([q.x * 1000, q.u * 1000]); } b.line(loop, { c: 'c2', w: 2.6 }); }
      ctx.state.dot = b.dot(0, 0, { c: 'hl', r: 6 }); ctx.state.at = (q) => { ctx.state.dot.setAttribute('cx', b.X(q.x * 1000)); ctx.state.dot.setAttribute('cy', b.Y(q.u * 1000)); };
      ctx.state.anim = L.animator(c1, (dt, t) => { ctx.state.t = t; ctx.state.draw(t); }, { initialT: ctx.state.t ?? 0.62 * 3.2 });
      L.legend(ctx.host, [{ c: 'c1', label: T('stretch of the spring', 'ばねの伸び') }, { c: 'muted', dash: true, label: T('where static friction gives way', '静止摩擦が負ける位置') }, { c: 'c3', dash: true, label: T('balance while sliding', '滑っている間のつり合いの位置') }, { c: 'c2', label: T('one cycle', '1 周期') }]);
      ctx.readout([
        { k: T('sticks for', '張り付いている時間'), v: tx`\(${fmt(s.tStick, s.tStick < 0.1 ? 3 : 2)}\ \mathrm{s}\)` },
        { k: T('slips for', '滑っている時間'), v: tx`\(${fmt(s.tSlip, 3)}\ \mathrm{s}\)` },
        { k: T('cycles per second', '1 秒あたりの回数'), v: tx`\(${fmt(s.freq, 2)}\ \mathrm{Hz}\)`, tone: 'key' },
        { k: T('mass on the spring alone would give', 'ばねとおもりだけの場合'), v: tx`\(${fmt(s.natural, 2)}\ \mathrm{Hz}\)` },
        { k: T('fastest slip', '最も速い滑り'), v: tx`\(${fmt(s.A * s.om * 1000 + v.vb, 0)}\ \mathrm{mm/s}\)` },
      ], T(s.tStick > 3 * s.tSlip ? 'Long, slow sticking and a quick snap back: a creak, a squeal, a jerk. The rate is set mostly by how long the belt takes to reload the spring.' : 'The sticking part is now short, and the rate is close to the natural frequency of the mass on its spring. This is the regime of a bowed string, where the string, not the bow, sets the pitch.', s.tStick > 3 * s.tSlip ? '長くゆっくりした張り付きと、すばやい跳ね戻りです。きしみ、鳴き、がたつきがこれに当たります。回数は主に、ベルトがばねを再び伸ばすのにかかる時間で決まります。' : '張り付きの部分が短くなり、回数は、ばねとおもりの固有振動数に近くなっています。これは、弓で弾いた弦の領域で、音の高さを決めるのは、弓ではなく弦です。'));
    },
  };
})();
