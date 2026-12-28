'use strict';
(() => {
  const L = window.Lab, T = L.T, clamp = L.clamp, tx = String.raw;
  const D = (window.LabDefs = window.LabDefs || {});
  const PI = Math.PI, TAU = 2 * PI, rad = (d) => (d * PI) / 180, deg = (r) => (r * 180) / PI;
  const nt = (x, d = 3) => (Math.abs(x) < 0.5 * 10 ** -d ? (0).toFixed(d) : x.toFixed(d));
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const mix = (a, b, t) => add(mul(a, 1 - t), mul(b, t));
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = (a) => Math.hypot(a[0], a[1], a[2]);
  const unit = (a) => mul(a, 1 / (norm(a) || 1));

  /* ================= models ================= */
  // 1. n straight strings from a ring of radius 1 at z = -H/2 to an equal ring at z = H/2 turned by tau
  const string = (H, tau, u, fam = 1) => [[Math.cos(u - (fam * tau) / 2), Math.sin(u - (fam * tau) / 2), -H / 2], [Math.cos(u + (fam * tau) / 2), Math.sin(u + (fam * tau) / 2), H / 2]];
  const waist = (tau) => Math.cos(tau / 2);
  const cOf = (H, tau) => H / (2 * Math.tan(tau / 2));                       // x^2 + y^2 = a^2 (1 + z^2/c^2)
  const slopeR = (H, tau, z) => Math.sqrt(waist(tau) ** 2 + (2 * z * Math.sin(tau / 2) / H) ** 2);   // radius at height z
  const stringLen = (H, tau) => Math.hypot(H, 2 * Math.sin(tau / 2));
  const volume = (H, tau) => (PI * H * (2 * waist(tau) ** 2 + 1)) / 3;
  const hypK = (H, tau, z) => { const a = waist(tau), c = cOf(H, tau); return -(c * c) / (c * c + (1 + (a * a) / (c * c)) * z * z) ** 2; };

  // 2. three ways to roll a sheet without stretching it. s = 0 rolled, s = 1 flat. (u, v) are lengths on the sheet:
  // u along the curved direction, v along the straight lines.
  const CYL = { W: TAU * 0.62, Y: 2 };
  const CONE = { Phi: rad(216), l0: 0.45, l1: 2.1 };
  const HEL = { kap: 1.25, psi0: Math.atan(0.5), v1: 1.9 };                   // helix of radius 0.64, climb 0.32 per radian
  HEL.len = (TAU * Math.cos(HEL.psi0)) / HEL.kap;                             // one turn of the edge
  function sheet(kind, s, a, b) {                                             // a, b in [0, 1]
    if (kind === 0) {
      const u = (a - 0.5) * CYL.W, y = (b - 0.5) * CYL.Y, k = (1 - s) * (TAU / CYL.W);
      return k < 1e-6 ? [u, y, 0] : [Math.sin(k * u) / k, y, (1 - Math.cos(k * u)) / k];
    }
    if (kind === 1) {
      const l = CONE.l0 + (CONE.l1 - CONE.l0) * b, sb0 = CONE.Phi / TAU, be0 = Math.asin(sb0), be = be0 + (PI / 2 - be0) * s, sb = Math.sin(be), ph = ((a - 0.5) * CONE.Phi) / sb;
      return [l * sb * Math.cos(ph), l * sb * Math.sin(ph), -l * Math.cos(be)];
    }
    const psi = HEL.psi0 * (1 - s), cp = Math.cos(psi), sp = Math.sin(psi), r = (cp * cp) / HEL.kap, w = HEL.kap / cp, u = (a - 0.5) * HEL.len, v = b * HEL.v1, q = w * u;
    return [r * Math.cos(q) - v * cp * Math.sin(q), r * Math.sin(q) + v * cp * Math.cos(q), sp * (u + v)];
  }
  // the same point on the sheet laid flat, in the plane
  function pattern(kind, a, b) {
    if (kind === 0) return [(a - 0.5) * CYL.W, (b - 0.5) * CYL.Y];
    if (kind === 1) { const l = CONE.l0 + (CONE.l1 - CONE.l0) * b, ph = (a - 0.5) * CONE.Phi; return [l * Math.cos(ph), l * Math.sin(ph)]; }
    const R = 1 / HEL.kap, q = (a - 0.5) * HEL.len * HEL.kap, v = b * HEL.v1; return [R * Math.cos(q) - v * Math.sin(q), R * Math.sin(q) + v * Math.cos(q)];
  }
  // the one principal curvature that is not zero, across the straight line through (a, b)
  function bend(kind, s, b) {
    if (kind === 0) return (1 - s) * (TAU / CYL.W);
    if (kind === 1) { const be0 = Math.asin(CONE.Phi / TAU), be = be0 + (PI / 2 - be0) * s; return 1 / (Math.tan(be) * (CONE.l0 + (CONE.l1 - CONE.l0) * b)); }
    return Math.tan(HEL.psi0 * (1 - s)) / (b * HEL.v1);
  }
  const vOf = (kind, b) => (kind === 0 ? b * CYL.Y : kind === 1 ? CONE.l0 + (CONE.l1 - CONE.l0) * b : b * HEL.v1);
  function normalAt(F, a, b, h = 1e-4) {
    const n = cross(sub(F(a + h, b), F(a - h, b)), sub(F(a, b + h), F(a, b - h))); return unit(n);
  }
  function pathLen(F, p, q, n = 300) { let t = 0, o = F(p[0], p[1]); for (let i = 1; i <= n; i++) { const k = i / n, w = F(p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k); t += norm(sub(w, o)); o = w; } return t; }
  // first and second fundamental forms by central differences: H and K of any parametrized surface
  function curvatures(F, u, v, h = 1e-3) {
    const P = F(u, v), Fu = mul(sub(F(u + h, v), F(u - h, v)), 1 / (2 * h)), Fv = mul(sub(F(u, v + h), F(u, v - h)), 1 / (2 * h));
    const Fuu = mul(add(sub(F(u + h, v), mul(P, 2)), F(u - h, v)), 1 / (h * h)), Fvv = mul(add(sub(F(u, v + h), mul(P, 2)), F(u, v - h)), 1 / (h * h));
    const Fuv = mul(sub(add(F(u + h, v + h), F(u - h, v - h)), add(F(u + h, v - h), F(u - h, v + h))), 1 / (4 * h * h));
    const n = unit(cross(Fu, Fv)), E = dot(Fu, Fu), G = dot(Fv, Fv), M = dot(Fu, Fv), e = dot(Fuu, n), f = dot(Fuv, n), g = dot(Fvv, n), W = E * G - M * M;
    return { E, F: M, G, K: (e * g - f * f) / W, H: (e * G - 2 * f * M + g * E) / (2 * W), n };
  }

  // 3. the saddle roof z = h x y over the square |x|, |y| <= 1
  const saddle = (h, x, y) => [x, y, h * x * y];
  const pOf = (h, x0) => (h > 1e-9 ? 1 / h + h * x0 * x0 : Infinity);        // distribution parameter of the beam x = x0
  const sOf = (h, x0, y) => y * Math.hypot(1, h * x0);                       // length along that beam from its middle
  const turnAt = (h, x0, y) => Math.atan(sOf(h, x0, y) / pOf(h, x0));        // angle of the tangent plane from the middle
  const sadK = (h, x, y) => -(h * h) / (1 + h * h * (x * x + y * y)) ** 2;
  const sadN = (h, x, y) => unit([-h * y, -h * x, 1]);
  (window.LabModels = window.LabModels || {})['ruled-surfaces'] = { string, waist, cOf, slopeR, stringLen, volume, hypK, sheet, pattern, bend, vOf, normalAt, pathLen, curvatures, saddle, pOf, sOf, turnAt, sadK, sadN, CYL, CONE, HEL };

  /* ================= shared drawing ================= */
  const isFlat = () => /[?&]flat\b/.test(location.search);
  function frame(ctx) {
    const st = ctx.state; if (st.frame && st.frame.isConnected) return;
    ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host);
    st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame); st.ah = L.h('div', '', st.frame);
    const row = L.h('div', 'lab-row', st.frame), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
    st.cap2 = L.h('p', 'lab-cap', c1); st.g2 = L.h('div', '', c1); st.cap3 = L.h('p', 'lab-cap', c2); st.g3 = L.h('div', '', c2);
    st.leg = L.h('div', '', st.frame);
  }
  // many straight rods in one draw call: lay([[a, b, radius], ...])
  function rods(S, max, mat, k = 14) {
    const TH = S.THREE, im = new TH.InstancedMesh(new TH.CylinderGeometry(1, 1, 1, k), mat, max), M = new TH.Matrix4(), q = new TH.Quaternion(), up = new TH.Vector3(0, 1, 0), d = new TH.Vector3(), c = new TH.Vector3(), sc = new TH.Vector3();
    im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false;
    im.lay = (list) => {
      im.count = Math.min(max, list.length);
      for (let i = 0; i < im.count; i++) { const [a, b, r] = list[i]; d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const l = d.length() || 1e-6; c.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); q.setFromUnitVectors(up, d.divideScalar(l)); M.compose(c, q, sc.set(r, l, r)); im.setMatrixAt(i, M); }
      im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere?.(); S.invalidate();
    };
    S.add(im); return im;
  }
  const steel = (S, o = {}) => S.mat('#c3c8ce', { metal: 0.95, rough: 0.24, ...o });
  const wood = (S) => S.mat('#8a6242', { rough: 0.55, coat: 0.4 });
  function solid(S, geo, mat, p) { const m = new S.THREE.Mesh(geo, mat); if (p) m.position.set(...p); m.castShadow = m.receiveShadow = true; S.add(m); return m; }

  /* ================= 1. two rings and straight strings (3D) ================= */
  D['rs-hyperboloid'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, H = clamp(v.H, 0.8, 3), n = Math.round(v.n), fam = Math.round(v.fam), tau = rad(clamp(v.tau, 0, 180));
      frame(ctx); st.tau = tau;
      const flat = st.flat || isFlat(), phone = (ctx.host.clientWidth || 900) < 560;
      (st.capA = () => { const flat = st.flat || isFlat(); L.setText(st.cap1, T(tx`Two equal steel rings joined by \(${n}\) taut elastic strings${fam === 2 ? ' in each of two sets' : ''}. ${flat ? 'Every string is straight.' : 'Drag the gold knob to turn the upper ring. Every string stays straight; only their arrangement makes the waist, marked in gold.'} The ring radius is the unit of length.`,
        tx`同じ大きさの鋼の輪 2 つを、ぴんと張った \(${n}\) 本のゴムひも${fam === 2 ? '（2 組）' : ''}でつないだものです。${flat ? 'どのひももまっすぐです。' : '金色のつまみをドラッグすると上の輪が回ります。どのひももまっすぐなままで、並び方だけがくびれを作ります。金色の線がくびれの円です。'}輪の半径を長さの単位としています。`)); })();
      L.setText(st.cap2, T(tx`The model cut through its axis. The curve is the hyperbola \(x^2/a^2-z^2/c^2=1\); the thin lines are the strings seen from the side. Dashed: the cone that the surface approaches.`,
        tx`模型を軸を通る平面で切った断面です。曲線は双曲線 \(x^2/a^2-z^2/c^2=1\) で、細い線は横から見たひもです。破線は、曲面が遠くで近づいていく円錐です。`));
      L.setText(st.cap3, T(tx`Radius of the waist, \(\cos(\tau/2)\), against the twist. Drag the point. At \(180^\circ\) all strings meet in one point and the surface has become a double cone.`,
        tx`ねじれ角に対するくびれの半径 \(\cos(\tau/2)\) です。点をドラッグできます。\(180^\circ\) ではすべてのひもが 1 点で交わり、曲面は 2 つの円錐になります。`));
      const fams = fam === 2 ? [1, -1] : fam === 1 ? [-1] : [1];
      const drawCut = () => {
        st.g2.replaceChildren(); const t = st.tau, a = waist(t), f = L.fig(st.g2, { x: [-1.45, 1.45], y: [-H / 2 - 0.18, H / 2 + 0.18], equal: true, maxH: 340, xlabel: tx`\(x\)`, ylabel: tx`\(z\)` });
        for (const g of fams) for (let i = 0; i < n; i++) { const [p, q] = string(H, t, (TAU * i) / n, g); f.seg([p[0], p[2]], [q[0], q[2]], { c: g > 0 ? 'c1' : 'c2', w: 1, op: 0.32 }); }
        const m = 2 * Math.sin(t / 2) / H; if (t > 0.05 && a > 0.02) for (const s of [-1, 1]) f.seg([-s * m * (H / 2), -H / 2], [s * m * (H / 2), H / 2], { c: 'muted', w: 1.4, dash: '6 4' });
        for (const s of [-1, 1]) f.line(L.sample(-H / 2, H / 2, 90, (z) => [s * slopeR(H, t, z), z]), { c: 'ink', w: 2.8 });
        f.seg([-a, 0], [a, 0], { c: 'hl', w: 3 }); f.text(0, 0, tx`\(2a\)`, { anchor: 'middle', dy: -7, small: true, layer: 'main' });
        for (const s of [-1, 1]) f.seg([-1, (s * H) / 2], [1, (s * H) / 2], { c: 'muted', w: 4 });
      };
      const drawWaist = () => {
        st.g3.replaceChildren(); const t = st.tau, f = L.fig(st.g3, { x: [0, 180], y: [0, 1.08], pad: (st.g3.clientWidth || 900) < 560 ? { l: 38, r: 18, t: 14, b: 44 } : null, aspect: 0.72, maxH: 340, xlabel: tx`\(\tau\) (°)`, ylabel: tx`\(a\)`, ticksX: [0, 45, 90, 135, 180].map((x) => [x, String(x)]) });
        f.line(L.sample(0, 180, 120, (d) => [d, waist(rad(d))]), { c: 'c1', w: 2.8 }); f.vline(deg(t), { c: 'hl', w: 1.3, dash: '3 3' });
        f.handle(deg(t), waist(t), { c: 'hl', r: 8, bounds: [0, 180, 0, 1], label: T('twist of the upper ring', '上の輪のねじれ'), onDrag: (x) => ctx.set('tau', x) });
      };
      const read = () => {
        const t = st.tau, a = waist(t), c = cOf(H, t), fin = t > 0.001;
        ctx.readout([
          { k: T(tx`waist radius \(a=\cos\tfrac\tau2\)`, tx`くびれの半径 \(a=\cos\tfrac\tau2\)`), v: `\\(${nt(a, 4)}\\)`, tone: 'key' },
          { k: tx`\(c=H/(2\tan\tfrac\tau2)\)`, v: fin ? `\\(${nt(c, 4)}\\)` : tx`\(\infty\)` },
          { k: T('length of each string', 'ひも 1 本の長さ'), v: `\\(${nt(stringLen(H, t), 4)}\\)` },
          { k: T('volume between the rings', '輪の間の体積'), v: `\\(${nt(volume(H, t), 4)}\\)` },
          { k: T(tx`curvature at the waist, \(K=-1/c^2\)`, tx`くびれでの曲率 \(K=-1/c^2\)`), v: `\\(${fin ? nt(-1 / (c * c), 3) : '0'}\\)` },
        ], t < 0.001 ? T(tx`No twist: a cylinder, the only case with \(K=0\) here.`, tx`ねじれがないので円柱です。ここで \(K=0\) となるのはこの場合だけです。`)
          : a < 0.02 ? T('Every string passes through one point: a double cone.', 'すべてのひもが 1 点を通ります。2 つの円錐です。')
            : T(tx`Turning the ring the other way by the same angle gives the same surface: through every point pass two straight lines.`, tx`輪を同じ角だけ逆に回しても同じ曲面になります。どの点にも 2 本の直線が通っています。`));
      };
      const apply = () => {
        const S = st.S3; if (!S || st.flat) return; const t = st.tau, a = waist(t);
        for (const [i, g] of [[0, 1], [1, -1]]) { const on = fams.includes(g); st.str[i].lay(on ? L.seq(n, (j) => { const [p, q] = string(H, t, (TAU * j) / n, g); return [p, q, 0.0125]; }) : []); st.bead[i].update(on ? L.seq(n, (j) => mix(...string(H, t, (TAU * j) / n, g), 0.5)) : []); }
        st.skin.update((x, y) => { const z = H * (y - 0.5), r = slopeR(H, t, z) - 0.02; return [r * Math.cos(TAU * x), r * Math.sin(TAU * x), z]; });
        st.wst.update(L.seq(97, (i) => [(a + 0.004) * Math.cos((TAU * i) / 96), (a + 0.004) * Math.sin((TAU * i) / 96), 0]));
        st.top.position.z = H / 2; st.top.rotation.z = t / 2; st.bot.position.z = -H / 2; st.bot.rotation.z = -t / 2; st.base.position.z = -H / 2 - 0.13; S._floorZ = -H / 2 - 0.2;
        const px = -1.62, zt = H / 2 + 0.34; st.arm.lay([[[px, 0, -H / 2 - 0.1], [px, 0, zt], 0.035], [[px, 0, zt], [0, 0, zt], 0.035], [[0, 0, zt], [0, 0, H / 2 - 0.02], 0.03]]);
        const kn = [1.16 * Math.cos(t / 2), 1.16 * Math.sin(t / 2), H / 2]; st.kn.setPlane([0, 0, 1], [0, 0, H / 2]); st.kn.at(kn); st.lbW.set([a, 0, 0]); S.fitStage?.(); S.invalidate();
      };
      const show = () => { drawCut(); drawWaist(); read(); if (st.flat) drawFlat(); else apply(); };
      const drawFlat = () => { st.v3.replaceChildren(); const f = L.fig(st.v3, { x: [-2, 2], y: [-H / 2 - 0.5, H / 2 + 0.5], equal: true, axes: false, grid: false, maxH: 420 }), q3 = (p) => [p[0] * 0.95 + p[1] * 0.25, p[2] + p[1] * 0.28 - p[0] * 0.05]; for (const g of fams) for (let i = 0; i < n; i++) { const [p, q] = string(H, st.tau, (TAU * i) / n, g); f.seg(q3(p), q3(q), { c: g > 0 ? 'c1' : 'c2', w: 1.6, op: 0.75 }); } for (const z of [-H / 2, 0, H / 2]) { const r = z ? 1 : waist(st.tau); f.line(L.sample(0, TAU, 90, (u) => q3([r * Math.cos(u), r * Math.sin(u), z])), { c: z ? 'ink' : 'hl', w: z ? 4 : 2.6 }); } };
      st.anim?.stop(); st.ah.replaceChildren();
      st.anim = L.animator(st.ah, (dt, t, lab) => { if (dt > 0 || t > 0) { const s = Math.min(1, t / 7); st.tau = PI * 0.5 * (1 - Math.cos(PI * s)); ctx.set('tau', Math.round(deg(st.tau)), true); show(); } lab.textContent = `τ = ${Math.round(deg(st.tau))}°`; return t < 7; }, { autoplay: false, once: true, duration: 7, playLabel: T('Twist it', 'ねじる') });
      st.leg.replaceChildren(); L.legend(st.leg, [...(fam !== 1 ? [{ c: 'c1', label: T(tx`strings turned by \(+\tau\)`, tx`\(+\tau\) だけ回したひも`) }] : []), ...(fam !== 0 ? [{ c: 'c2', label: T(tx`strings turned by \(-\tau\)`, tx`\(-\tau\) だけ回したひも`) }] : []), { c: 'hl', label: T('the waist', 'くびれの円') }]);
      drawCut(); drawWaist(); read();
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 1.0 : 0.62, maxH: 540, camera: phone ? [2.7, -8.8, 3.1] : [2.3, -6.5, 2.35], target: [-0.1, 0, -0.12], fov: 32,
        label: T('3D string model of a hyperboloid between two steel rings. Drag to rotate; drag the gold knob to twist.', '2 つの鋼の輪の間に張ったひもによる双曲面の 3D 模型。ドラッグで回転、金色のつまみでねじります。'),
        init(S) {
          st.flat = false; st.S3 = S; const TH = S.THREE;
          const ring = () => { const g = new TH.Group(), m = steel(S), r = new TH.Mesh(new TH.TorusGeometry(1, 0.045, 20, 120), m); r.castShadow = r.receiveShadow = true; g.add(r); return g; };
          st.bot = ring(); st.top = ring(); const sp = steel(S); for (let i = 0; i < 3; i++) { const b = new TH.Mesh(new TH.CylinderGeometry(0.022, 0.022, 2, 12), sp); b.rotation.z = PI / 2 + (i * PI) / 3; b.castShadow = true; st.top.add(b); } const hub = new TH.Mesh(new TH.CylinderGeometry(0.09, 0.09, 0.09, 32).rotateX(PI / 2), sp); st.top.add(hub);
          const kb = new TH.Mesh(new TH.CylinderGeometry(0.02, 0.02, 0.18, 10).rotateZ(PI / 2), sp); kb.position.x = 1.09; st.top.add(kb); S.add(st.bot); S.add(st.top);
          st.base = solid(S, new TH.CylinderGeometry(1.62, 1.67, 0.11, 96).rotateX(PI / 2), wood(S), [-0.15, 0, 0]);
          st.arm = rods(S, 4, steel(S), 20); st.str = [rods(S, 64, S.mat('c1', { rough: 0.5 }), 8), rods(S, 64, S.mat('c2', { rough: 0.5 }), 8)];
          st.bead = [S.points([[0, 0, 0]], { c: 'c1', r: 0.022, max: 64 }), S.points([[0, 0, 0]], { c: 'c2', r: 0.022, max: 64 })];
          st.skin = S.surface(() => [0, 0, 0], { nu: 96, nv: 30, c: 'c3', opacity: 0.16, rough: 0.6, coat: 0 });
          st.wst = S.tube([[1, 0, 0], [0, 1, 0], [-1, 0, 0]], { c: 'hl', r: 0.02, glow: 0.35, segments: 160 }); st.lbW = S.label(T(tx`waist \(a\)`, tx`くびれ \(a\)`), [1, 0, 0], { dx: 12 });
          st.kn = S.handle([1.2, 0, 1], { c: 'hl', r: 0.085, plane: [[0, 0, 1], [0, 0, 1]], onDrag: (q) => { let b = Math.atan2(q.y, q.x); if (b < -0.6) b = PI / 2; const t = clamp(2 * b, 0, PI); st.anim?.stop(); ctx.set('tau', Math.round(deg(t))); return [1.16 * Math.cos(t / 2), 1.16 * Math.sin(t / 2), st.top.position.z]; } });
        },
        update() { apply(); },
        fallback() { st.flat = true; st.capA(); drawFlat(); },
      });
    },
  };

  /* ================= 2. sheets that roll and unroll (3D) ================= */
  const NAMES = [['cylinder', '円柱'], ['cone', '円錐'], ['tangents of a helix', 'らせんの接線']];
  // lift and center each surface so that the rolled and the flat sheet both sit in the frame
  const SC2 = [1, 0.82, 0.68];
  // the cone is turned about the vertical so that the line first shown faces the reader
  const CTURN = (() => { const p = sheet(1, 0, 0.76, 1), q = sheet(1, 0, 0.26, 1); return rad(-55) - Math.atan2(p[1] - q[1], p[0] - q[0]); })();
  function placed(kind, s) {
    const F = (a, b) => sheet(kind, s, a, b); let lo = [9, 9, 9], hi = [-9, -9, -9];
    for (let i = 0; i <= 40; i++) for (let j = 0; j <= 8; j++) { const p = F(i / 40, j / 8); for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); } }
    const o = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2]], k = SC2[kind], w = kind === 1 ? CTURN : 0, cw = Math.cos(w), sw = Math.sin(w); return { F: (a, b) => { const p = F(a, b), x = (p[0] - o[0]) * k, y = (p[1] - o[1]) * k; return [cw * x - sw * y, sw * x + cw * y, (p[2] - o[2]) * k]; }, top: (hi[2] - lo[2]) * k };
  }
  D['rs-developable'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, kind = clamp(Math.round(v.kind), 0, 2), a0 = clamp(v.a, 0.02, 0.98), b0 = clamp(v.b, 0.04, 1);
      frame(ctx); st.s = clamp(v.s, 0, 1); st.k2 = { kind, a0, b0 };
      const flat = st.flat || isFlat(), phone = (ctx.host.clientWidth || 900) < 560;
      (st.capA = () => { const flat = st.flat || isFlat(); L.setText(st.cap1, T([tx`A sheet of paper rolled into a cylinder.`, tx`A sheet cut as a sector of \(216^\circ\) and rolled into a cone with its tip cut off.`, tx`All the tangent lines of a helix, each drawn from the point where it touches. The helix, in violet, is a sharp edge of the sheet.`][kind] + (flat ? '' : tx` The straight lines are printed on the sheet. The steel plate is the tangent plane at the gold point: drag the point along its line and the plate does not turn.`),
        [tx`紙を丸めた円柱です。`, tx`\(216^\circ\) の扇形に切った紙を丸めた、先のない円錐です。`, tx`らせんのすべての接線を、接点から描いたものです。紫のらせんは紙の鋭い縁になっています。`][kind] + (flat ? '' : tx`まっすぐな線は紙に印刷されています。鋼の板は金色の点での接平面です。点を線に沿ってドラッグしても、板は回りません。`))); })();
      L.setText(st.cap2, T([tx`The same sheet laid flat: a rectangle. Drag the gold point.`, tx`The same sheet laid flat: a sector. Its angle is \(360^\circ\) times the sine of half the opening of the cone. Drag the gold point.`, tx`The same sheet laid flat. The helix has become an arc of a circle of radius \(1/\kappa=0.8\), and its tangents have stayed tangents. Drag the gold point.`][kind],
        [tx`同じ紙を平らに広げた長方形です。金色の点をドラッグできます。`, tx`同じ紙を平らに広げた扇形です。中心角は、円錐の半頂角の正弦の \(360^\circ\) 倍です。金色の点をドラッグできます。`, tx`同じ紙を平らに広げたものです。らせんは半径 \(1/\kappa=0.8\) の円弧になり、接線は接線のままです。金色の点をドラッグできます。`][kind]));
      L.setText(st.cap3, T(tx`How sharply the sheet bends across the straight line, at each place along it. Along the line it does not bend at all, so the product of the two curvatures is \(K=0\).${kind === 2 ? ' At the edge the bending grows without bound.' : ''}`,
        tx`まっすぐな線を横切る向きに、紙がどれだけ強く曲がっているかを線上の各点で示します。線に沿った向きにはまったく曲がっていないので、2 つの曲率の積は \(K=0\) です。${kind === 2 ? '縁では曲がりが限りなく強くなります。' : ''}`));
      const vv = vOf(kind, b0);
      const drawPat = () => {
        st.g2.replaceChildren(); const B = [[-2.15, 2.15, -1.2, 1.2], [-2.2, 2.2, -2.2, 2.2], [-2.2, 2.2, -2.2, 2.2]][kind], f = L.fig(st.g2, { x: [B[0], B[1]], y: [B[2], B[3]], equal: true, axes: false, grid: false, maxH: 360 }), P = (a, b) => pattern(kind, a, b);
        const rim = [...L.seq(91, (i) => P(i / 90, 1)), ...L.seq(91, (i) => P(1 - i / 90, 0))]; f.poly(rim, { c: 'ink', w: 1.8, fill: 'c1', fo: 0.12 });
        for (let i = 0; i <= 24; i++) f.seg(P(i / 24, 0), P(i / 24, 1), { c: 'c1', w: 1.1, op: 0.6 }); if (kind === 2) f.line(L.seq(91, (i) => P(i / 90, 0)), { c: 'c4', w: 3 });
        f.line(L.seq(61, (i) => P(i / 60, b0)), { c: 'c2', w: 2.2 }); f.seg(P(a0, 0), P(a0, 1), { c: 'hl', w: 3 }); const p = P(a0, b0);
        f.handle(p[0], p[1], { c: 'hl', r: 8, label: T('point on the sheet', '紙の上の点'), onDrag: (x, y) => { let best = [0, 0], d = 1e9; for (let i = 1; i < 100; i++) for (let j = 1; j <= 50; j++) { const q = P(i / 100, j / 50), e = (q[0] - x) ** 2 + (q[1] - y) ** 2; if (e < d) { d = e; best = [i / 100, j / 50]; } } ctx.set('a', best[0], true); ctx.set('b', best[1]); } });
      };
      const drawBend = () => {
        st.g3.replaceChildren(); const top = [2.2, 3.2, 3.2][kind], lo = kind === 1 ? CONE.l0 : 0, hi = [CYL.Y, CONE.l1, HEL.v1][kind];
        const f = L.fig(st.g3, { x: [lo, hi], y: [0, top], aspect: 0.8, maxH: 360, xlabel: T('place along the line', '線上の位置'), ylabel: T('curvature across it', '横向きの曲率') });
        const at = (q, s) => bend(kind, s, kind === 1 ? (q - CONE.l0) / (CONE.l1 - CONE.l0) : q / hi);
        f.line(L.sample(Math.max(lo, 1e-3), hi, 160, (q) => [q, at(q, 0)]).filter((p) => p[1] <= top), { c: 'muted', w: 1.4, dash: '5 4' }); f.line(L.sample(Math.max(lo, 1e-3), hi, 160, (q) => [q, at(q, st.s)]).filter((p) => p[1] <= top), { c: 'c1', w: 2.8 });
        const y = at(vv, st.s); f.vline(vv, { c: 'hl', w: 1.3, dash: '3 3' }); if (y <= top) f.dot(vv, y, { c: 'hl', r: 6.5, layer: 'main' });
      };
      const read = () => {
        const F = (a, b) => sheet(kind, st.s, a, b), len = pathLen(F, [0, b0], [1, b0]), n0 = normalAt(F, a0, 0.1), n1 = normalAt(F, a0, 0.95), c = curvatures(F, a0, Math.max(0.12, b0 > 0.98 ? 0.98 : b0), 1e-3);
        ctx.readout([
          { k: T('length of the orange line, measured on the bent sheet', '曲げた紙の上で測ったオレンジの線の長さ'), v: `\\(${nt(len, 4)}\\)`, tone: 'key' },
          { k: T('turn of the tangent plane along the gold line', '金色の線に沿った接平面の回転'), v: `\\(${nt(deg(Math.acos(clamp(dot(n0, n1), -1, 1))), 2)}^\\circ\\)`, tone: 'good' },
          { k: T(tx`curvature \(K\), measured`, tx`曲率 \(K\)（測定）`), v: `\\(${nt(c.K, 3)}\\)`, tone: 'good' },
          { k: T('bending across the line', '線を横切る向きの曲がり'), v: `\\(${nt(bend(kind, st.s, b0), 3)}\\)` },
          ...(kind === 2 ? [{ k: T(tx`helix: curvature \(\kappa\), torsion`, tx`らせんの曲率 \(\kappa\) と捩率`), v: `\\(${nt(HEL.kap, 2)},\\ ${nt(HEL.kap * Math.tan(HEL.psi0 * (1 - st.s)), 3)}\\)` }] : []),
        ], st.s > 0.995 ? T('Flat. Nothing on the sheet has been stretched on the way.', '平らになりました。途中で紙はどこも伸び縮みしていません。') : T('Move the slider: the length of the orange line does not change.', 'スライダーを動かしても、オレンジの線の長さは変わりません。'));
      };
      const apply = () => {
        const S = st.S3; if (!S || st.flat) return; const { F, top } = placed(kind, st.s), z0 = -0.75;
        const G = (a, b) => { const p = F(a, b); return [p[0], p[1], p[2] + z0]; };
        st.sh.update(G); const off = (a, b, e = 0.006) => { const n = normalAt(F, clamp(a, 0.001, 0.999), clamp(b, 0.01, 0.999)); return [add(G(a, b), mul(n, e)), add(G(a, b), mul(n, -e))]; };
        const seg = []; for (let i = 0; i <= 24; i++) { const p = off(i / 24, 0.002), q = off(i / 24, 1); seg.push([p[0], q[0]], [p[1], q[1]]); } st.ln.update(seg);
        const ds = kind === 2 ? 0.0 : null; st.edge.update(ds === null ? [] : L.seq(121, (i) => G(i / 120, 0)));
        for (const i of [0, 1]) st.ring[i].update(L.seq(91, (j) => off(j / 90, b0, 0.012)[i])); st.gl.update([G(a0, 0), G(a0, 1)]);
        const P = G(a0, b0), N0 = normalAt(F, a0, b0), N = kind === 2 && N0[2] < 0 ? mul(N0, -1) : N0, e1 = unit(sub(G(a0, 1), G(a0, 0))), e2 = cross(N, e1), M = new S.THREE.Matrix4().makeBasis(S.V(e1), S.V(e2), S.V(N)); st.pl.quaternion.setFromRotationMatrix(M); st.pl.position.set(...P); st.nr.set(P, mul(N, 0.55));
        st.h.setPlane(N, P); st.h.at(P); st.G = G; S._floorZ = z0 - 0.05; S.fitStage?.(); S.invalidate(); void top;
      };
      const drawFlat = () => { st.v3.replaceChildren(); const { F } = placed(kind, st.s), f = L.fig(st.v3, { x: [-2.3, 2.3], y: [-1.1, 2.3], equal: true, axes: false, grid: false, maxH: 420 }), q3 = (p) => [p[0] * 0.95 + p[1] * 0.3, p[2] + p[1] * 0.42 - p[0] * 0.08]; for (let i = 0; i <= 36; i++) f.seg(q3(F(i / 36, 0)), q3(F(i / 36, 1)), { c: 'c1', w: 1.4, op: 0.7 }); for (const b of [0, b0, 1]) f.line(L.seq(91, (i) => q3(F(i / 90, b))), { c: b === b0 ? 'c2' : kind === 2 && !b ? 'c4' : 'ink', w: 2.4 }); const p = q3(F(a0, b0)); f.seg(q3(F(a0, 0)), q3(F(a0, 1)), { c: 'hl', w: 3 }); f.dot(p[0], p[1], { c: 'hl', r: 6, layer: 'main' }); };
      const show = () => { drawBend(); read(); if (st.flat) drawFlat(); else apply(); };
      st.anim?.stop(); st.ah.replaceChildren();
      st.anim = L.animator(st.ah, (dt, t, lab) => { if (dt > 0 || t > 0) { const s = Math.min(1, t / 6); st.s = 0.5 * (1 - Math.cos(PI * s)); ctx.set('s', st.s, true); show(); } lab.textContent = T(`${Math.round(st.s * 100)}% unrolled`, `${Math.round(st.s * 100)}% 展開`); return t < 6; }, { autoplay: false, once: true, duration: 6, playLabel: T('Unroll it', '広げる') });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('straight lines on the sheet', '紙の上のまっすぐな線') }, { c: 'c2', label: T('a line across them, measured below', 'それらを横切る線（下で長さを測定）') }, { c: 'hl', label: T('the chosen point and its line', '選んだ点とその線') }, ...(kind === 2 ? [{ c: 'c4', label: T('the helix', 'らせん') }] : []), { c: 'muted', dash: true, label: T('fully rolled', '完全に丸めたとき') }]);
      drawPat(); drawBend(); read();
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.95 : 0.6, maxH: 540, camera: phone ? [2.2, -7.0, 4.1] : [1.75, -5.3, 3.2], target: [0, 0, -0.12], fov: 32,
        label: T('3D sheet that rolls and unrolls without stretching. Drag to rotate; drag the gold point.', '伸び縮みせずに丸めたり広げたりできる紙の 3D 図。ドラッグで回転、金色の点もドラッグできます。'),
        init(S) {
          st.flat = false; st.S3 = S; const TH = S.THREE;
          st.sh = S.surface(() => [0, 0, 0], { nu: 160, nv: 20, c: '#dcc79c', rough: 0.85, coat: 0.05 }); st.ln = S.lines([], { c: 'c1', opacity: 0.9, w: 1.8 });
          st.edge = S.tube([[0, 0, 0], [0, 0, 1]], { c: 'c4', r: 0.028, segments: 240 }); st.ring = [0, 1].map(() => S.polyline([[0, 0, 0], [0, 0, 1]], { c: 'c2', opacity: 0.95, w: 3 })); st.gl = S.tube([[0, 0, 0], [0, 0, 1]], { c: 'hl', r: 0.02, glow: 0.3 });
          st.pl = solid(S, new TH.BoxGeometry(0.78, 0.6, 0.012), steel(S, { opacity: 0.72 })); st.nr = S.arrow([0, 0, 0], [0, 0, 1], { c: 'c3', r: 0.018 });
          st.h = S.handle([0, 0, 0], { c: 'hl', r: 0.07, plane: [[0, 0, 1], [0, 0, 0]], onDrag: (q) => { const G = st.G, { a0: a } = st.k2, A = G(a, 0), B = G(a, 1), d = sub(B, A), b = clamp(dot(sub([q.x, q.y, q.z], A), d) / dot(d, d), 0.04, 1); ctx.set('b', b); return add(A, mul(d, b)); } });
        },
        update() { apply(); },
        fallback() { st.flat = true; st.capA(); drawFlat(); },
      });
    },
  };

  /* ================= 3. a saddle roof from straight beams (3D) ================= */
  const W3 = 1.55;                                                            // half side of the drawn roof
  D['rs-saddle'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, h = clamp(v.h, 0, 1.2), x0 = clamp(v.x0, -1, 1), y0 = clamp(v.y, -1, 1), fam = Math.round(v.fam);
      frame(ctx); st.c3 = { h, x0, y0, fam }; st.ah.replaceChildren();
      const flat = st.flat || isFlat(), phone = (ctx.host.clientWidth || 900) < 560, p = pOf(h, x0), s0 = sOf(h, x0, y0), Kp = sadK(h, x0, y0), tn = turnAt(h, x0, y0);
      (st.capA = () => { const flat = st.flat || isFlat(); L.setText(st.cap1, T(tx`A roof over a square room, two corners high and two low, held up by straight timber beams. ${flat ? '' : tx`Drag the gold knob on the corner to raise it, and slide the steel plate along the gold beam: it stays tangent to the roof, and it turns as it goes. `}The half side of the square is the unit of length.`,
        tx`正方形の部屋を覆う屋根で、2 つの角が高く 2 つの角が低く、まっすぐな木の梁で支えられています。${flat ? '' : '角の金色のつまみをドラッグすると角が上がります。鋼の板を金色の梁に沿って滑らせると、屋根に接したまま向きが回っていきます。'}正方形の半辺を長さの単位としています。`)); })();
      L.setText(st.cap2, T(tx`Angle through which the tangent plane has turned at each place on the gold beam, counted from its middle. The beam ends at the dashed lines, but the formula goes on: the whole infinite line would turn the plane by \(180^\circ\).`,
        tx`金色の梁の各点で接平面が回った角を、梁の中央から測ったものです。梁は破線のところで終わりますが、式はその先も続きます。限りなく長い直線なら、接平面は全部で \(180^\circ\) 回ります。`));
      L.setText(st.cap3, T(tx`Curvature \(K\) along the same beam. It is strongest where the plane turns fastest, at the middle, and never positive.`, tx`同じ梁に沿った曲率 \(K\) です。接平面が最も速く回る中央で最も強く、正になることはありません。`));
      const SM = 4, end = sOf(h, x0, 1);
      { st.g2.replaceChildren(); const f = L.fig(st.g2, { x: [-SM, SM], y: [-95, 95], aspect: 0.72, maxH: 330, xlabel: tx`\(s\)`, ylabel: tx`\(\varphi\) (°)`, ticksY: [-90, -45, 0, 45, 90].map((q) => [q, String(q)]) });
        for (const q of [-90, 90]) f.hline(q, { c: 'muted', w: 1 }); for (const q of [-end, end]) f.vline(q, { c: 'muted', w: 1.4, dash: '5 4' });
        f.line(L.sample(-SM, SM, 200, (s) => [s, Number.isFinite(p) ? deg(Math.atan(s / p)) : 0]), { c: 'c1', w: 2.8 }); if (p < SM) { f.dot(p, 45, { c: 'c2', r: 5, layer: 'main' }); f.text(p, 45, tx`\(s=p\)`, { dx: 8, dy: 16, small: true, c: 'c2', layer: 'main' }); }
        f.handle(s0, deg(tn), { c: 'hl', r: 8, label: T('place of the plate on the beam', '梁の上の板の位置'), onDrag: (x) => ctx.set('y', clamp(x / Math.hypot(1, h * x0), -1, 1)) }); }
      { st.g3.replaceChildren(); const lo = -Math.max(0.25, h * h * 1.15), f = L.fig(st.g3, { x: [-SM, SM], y: [lo, -lo * 0.08], aspect: 0.72, maxH: 330, xlabel: tx`\(s\)`, ylabel: tx`\(K\)` });
        for (const q of [-end, end]) f.vline(q, { c: 'muted', w: 1.4, dash: '5 4' }); f.line(L.sample(-SM, SM, 200, (s) => [s, Number.isFinite(p) ? -(p * p) / (p * p + s * s) ** 2 : 0]), { c: 'c4', w: 2.8 }); f.dot(s0, Kp, { c: 'hl', r: 6.5, layer: 'main' }); }
      ctx.readout([
        { k: T(tx`place on the beam, \(s\)`, tx`梁の上の位置 \(s\)`), v: `\\(${nt(s0, 3)}\\)` },
        { k: T(tx`twist length \(p\)`, tx`ねじれの長さ \(p\)`), v: Number.isFinite(p) ? `\\(${nt(p, 4)}\\)` : tx`\(\infty\)` },
        { k: T(tx`turn of the plate, \(\varphi=\arctan(s/p)\)`, tx`板の回転 \(\varphi=\arctan(s/p)\)`), v: `\\(${nt(deg(tn), 2)}^\\circ\\)`, tone: 'key' },
        { k: T(tx`curvature \(K\) there`, tx`そこでの曲率 \(K\)`), v: `\\(${nt(Kp, 4)}\\)` },
        { k: T('height of the roof there', 'そこでの屋根の高さ'), v: `\\(${nt(h * x0 * y0, 3)}\\)` },
      ], h < 1e-9 ? T(tx`All four corners level: a plane, and the plate no longer turns.`, tx`4 つの角が同じ高さなので平面です。板は回りません。`) : T(tx`The plane of the plate contains the whole beam, but it is tangent to the roof at this one point only. That is why such roofs are cast in concrete or built from narrow boards that twist.`, tx`板の平面は梁をまるごと含みますが、屋根に接しているのはこの 1 点だけです。そのため、このような屋根はコンクリートで打つか、ねじれる細い板を並べて作ります。`));
      st.leg.replaceChildren(); L.legend(st.leg, [...(fam !== 1 ? [{ c: 'c1', label: T(tx`beams with \(x\) fixed`, tx`\(x\) が一定の梁`) }] : []), ...(fam !== 0 ? [{ c: 'c2', label: T(tx`beams with \(y\) fixed`, tx`\(y\) が一定の梁`) }] : []), { c: 'hl', label: T('the chosen beam', '選んだ梁') }]);
      const Z0 = -0.15, pos = (x, y, e = 0) => { const n = sadN(h, x, y); return [W3 * x + e * n[0], W3 * y + e * n[1], W3 * h * x * y + Z0 + e * n[2]]; };
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.95 : 0.6, maxH: 540, camera: phone ? [4.6, -8.8, 3.6] : [3.6, -7.2, 3.0], target: [0, 0, -0.74], fov: 32,
        label: T('3D saddle-shaped roof on four posts, built from straight beams. Drag to rotate; drag the gold knobs.', '4 本の柱に載った鞍形の屋根の 3D 図。まっすぐな梁でできています。ドラッグで回転、金色のつまみもドラッグできます。'),
        init(S) {
          st.flat = false; st.S3 = S; const TH = S.THREE;
          st.roof = S.surface(() => [0, 0, 0], { nu: 40, nv: 40, c: '#d9d2c4', rough: 0.9, coat: 0, opacity: 0.22 }); st.bm = [rods(S, 24, S.mat('c1', { rough: 0.5 }), 10), rods(S, 24, S.mat('c2', { rough: 0.5 }), 10)]; st.gb = rods(S, 1, S.mat('hl', { rough: 0.3, glow: 0.3 }), 16);
          st.rim = rods(S, 4, wood(S), 16); st.post = rods(S, 4, wood(S), 20); st.pl = solid(S, new TH.BoxGeometry(0.9, 0.62, 0.02), steel(S, { opacity: 0.88 })); st.nr = S.arrow([0, 0, 0], [0, 0, 1], { c: 'c3', r: 0.02 });
          st.floor3 = solid(S, new TH.BoxGeometry(4.2, 4.2, 0.08), S.mat('#b9b3a6', { rough: 0.95, coat: 0 }));
          st.kc = S.handle([0, 0, 0], { c: 'hl', r: 0.085, onDrag: (q) => { const hh = clamp((q.z - Z0) / W3, 0, 1.2); ctx.set('h', Math.round(hh * 20) / 20); return [W3, W3, W3 * hh + Z0]; } });
          st.kp3 = S.handle([0, 0, 0], { c: 'hl', r: 0.08, plane: [[1, 0, 0], [0, 0, 0]], onDrag: (q) => { ctx.set('y', clamp(q.y / W3, -1, 1)); return st.pp(); } });
        },
        update(S) {
          const c = st.c3; st.pp = () => pos(st.c3.x0, st.c3.y0, 0.06); st.roof.update((a, b) => pos(2 * a - 1, 2 * b - 1, 0.045));
          const g = L.seq(13, (i) => -1 + i / 6); st.bm[0].lay(c.fam !== 1 ? g.map((x) => [pos(x, -1), pos(x, 1), 0.026]) : []); st.bm[1].lay(c.fam !== 0 ? g.map((y) => [pos(-1, y), pos(1, y), 0.026]) : []); st.gb.lay([[pos(x0, -1), pos(x0, 1), 0.042]]);
          st.rim.lay([[pos(-1, -1), pos(-1, 1), 0.05], [pos(1, -1), pos(1, 1), 0.05], [pos(-1, -1), pos(1, -1), 0.05], [pos(-1, 1), pos(1, 1), 0.05]]); const zf = -W3 * h - 0.75 + Z0 * 0; st.post.lay([[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, y]) => { const q = pos(x, y); return [[q[0], q[1], zf], q, 0.06]; })); st.floor3.position.z = zf - 0.04; S._floorZ = zf - 0.08;
          const P = pos(x0, y0, 0.06), N = sadN(h, x0, y0), e1 = unit(sub(pos(x0, 1), pos(x0, -1))), e2 = cross(N, e1), M = new S.THREE.Matrix4().makeBasis(S.V(e1), S.V(e2), S.V(N)); st.pl.quaternion.setFromRotationMatrix(M); st.pl.position.set(...P); st.nr.set(P, mul(N, 0.6));
          st.kc.setPlane([0.6, -0.8, 0], [W3, W3, 0]); st.kc.at([W3, W3, W3 * h + Z0]); st.kp3.setPlane([1, 0, 0], P); st.kp3.at(add(P, mul(N, 0.0))); S.fitStage?.(); S.invalidate();
        },
        fallback() { st.flat = true; st.capA(); st.v3.replaceChildren(); const f = L.fig(st.v3, { x: [-1.7, 1.7], y: [-1.7, 1.7], equal: true, axes: false, grid: false, maxH: 420 }), q3 = (a) => [a[0] * 0.9 + a[1] * 0.42, a[2] + a[1] * 0.4 - a[0] * 0.16]; const g = L.seq(13, (i) => -1 + i / 6); if (fam !== 1) for (const x of g) f.seg(q3(saddle(h, x, -1)), q3(saddle(h, x, 1)), { c: 'c1', w: 1.8 }); if (fam !== 0) for (const y of g) f.seg(q3(saddle(h, -1, y)), q3(saddle(h, 1, y)), { c: 'c2', w: 1.8 }); f.seg(q3(saddle(h, x0, -1)), q3(saddle(h, x0, 1)), { c: 'hl', w: 4 }); const q = q3(saddle(h, x0, y0)); f.dot(q[0], q[1], { c: 'hl', r: 7, layer: 'main' }); },
      });
    },
  };
})();
