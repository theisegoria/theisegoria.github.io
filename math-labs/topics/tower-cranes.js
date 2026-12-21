'use strict';
(() => {
  const L = window.Lab, T = L && L.T, fmt = L && L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ---------------- models (no DOM) ----------------
   * A generic flat-top tower crane: 40 m mast to the slewing ring, 60 m jib, 17 m counter-jib, 8 t maximum load.
   * Moments about the mast axis (t m, positive towards the jib): load + hook block + trolley at radius r, jib self-weight,
   * counter-jib self-weight, counterweight. The load chart is a curve of constant moment 177 t m (load plus 0.85 t of trolley
   * and hook block), capped at 8 t. Hook: a pendulum of length l under the trolley's acceleration, theta'' = -(g/l) theta - a/l;
   * a zero-vibration input shaper splits each command into two halves T/2 apart. Mast: four chords at 1.8 m, axial load from the
   * weight above, bending from the crane's moment and wind on a power-law profile.
   */
  const G = 9.81;
  const CR = { mast: 40, ring: 42.5, jib: 60, cj: 17, mJib: 9, xJib: 27, mCj: 6, xCj: 7, xCw: 12.5, mHook: 0.35, mTrolley: 0.5, mMax: 8, Mrated: 177, Mallow: 1000, rMin: 2.5,
    mUpper: 8, mastPerM: 0.32, a: 1.8, chordA: 0.0044, chordI: 8.95e-6, bay: 1.8, E: 210e9, fy: 355e6, rho: 1.25, Cf: 1.6, aMast: 0.62, alpha: 0.14 };
  const hookMass = () => CR.mHook + CR.mTrolley;
  // rated load at radius r (t)
  const rated = (r) => Math.max(0, Math.min(CR.mMax, CR.Mrated / Math.max(r, CR.rMin) - hookMass()));
  // moments about the mast axis in t m; multiply by g for kN m
  function moments(r, m, cw) {
    const load = (m + hookMass()) * r, jib = CR.mJib * CR.xJib, back = CR.mCj * CR.xCj + cw * CR.xCw;
    return { load, jib, back, net: load + jib - back, netkNm: (load + jib - back) * G };
  }
  // counterweight that makes the full-chart and empty-hook mast moments equal and opposite
  const balancedCw = () => (CR.Mrated + hookMass() * CR.rMin + 2 * (CR.mJib * CR.xJib - CR.mCj * CR.xCj)) / (2 * CR.xCw);
  // hook pendulum: trolley velocity profiles, naive trapezoid and ZV-shaped
  const trap = (t, v, ta, Dm) => { const tc = Math.max(0, Dm / v - ta), tEnd = 2 * ta + tc; if (t <= 0) return 0; if (t < ta) return (v * t) / ta; if (t < ta + tc) return v; if (t < tEnd) return (v * (tEnd - t)) / ta; return 0; };
  const trapAcc = (t, v, ta, Dm) => { const tc = Math.max(0, Dm / v - ta), tEnd = 2 * ta + tc; if (t <= 0 || t >= tEnd) return 0; if (t < ta) return v / ta; if (t < ta + tc) return 0; return -v / ta; };
  function swing(l, v, ta, Dm, shaped, o = {}) {
    const w = Math.sqrt(G / l), Tp = TAU / w, dl = shaped ? Tp / 2 : 0, tc = Math.max(0, Dm / v - ta), tMove = 2 * ta + tc + dl;
    const acc = (t) => (shaped ? 0.5 * trapAcc(t, v, ta, Dm) + 0.5 * trapAcc(t - dl, v, ta, Dm) : trapAcc(t, v, ta, Dm));
    const vel = (t) => (shaped ? 0.5 * trap(t, v, ta, Dm) + 0.5 * trap(t - dl, v, ta, Dm) : trap(t, v, ta, Dm));
    const tEnd = o.tEnd ?? tMove + 1.5 * Tp, dt = o.dt ?? 0.004, out = [];
    let th = 0, om = 0, x = 0, t = 0, k = 0, stride = Math.max(1, Math.round((o.every ?? 0.05) / dt)), res = null;
    const f = (tt, a, b) => [b, -w * w * a - acc(tt) / l];
    while (t <= tEnd + 1e-9) {
      if (k % stride === 0) out.push({ t, th, x, v: vel(t), hook: x + l * Math.sin(th) });
      if (!res && t >= tMove) res = { th, om, A: Math.hypot(th, om / w) };
      const k1 = f(t, th, om), k2 = f(t + dt / 2, th + (dt / 2) * k1[0], om + (dt / 2) * k1[1]), k3 = f(t + dt / 2, th + (dt / 2) * k2[0], om + (dt / 2) * k2[1]), k4 = f(t + dt, th + dt * k3[0], om + dt * k3[1]);
      th += (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); om += (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
      x += (dt / 2) * (vel(t) + vel(t + dt)); t += dt; k++;
    }
    return { w, Tp, tMove, out, res: res ?? { th, om, A: Math.hypot(th, om / w) } };
  }
  // closed form: swing amplitude (rad) left by one acceleration ramp of duration ta to speed v
  const rampAmp = (l, v, ta) => { const w = Math.sqrt(G / l); return ((2 * v) / (G * ta)) * Math.abs(Math.sin((w * ta) / 2)); };
  // mast: wind speed at height z on a power-law profile scaled to U at the jib
  const windAt = (z, U, H) => U * Math.pow(Math.max(z, 1) / H, CR.alpha);
  // forces on the mast at height z: in service (jib broadside, moment Mc in kN m added to wind) or weathervaning out of service
  function mast(z, U, H, McKNm, outOfService, o = {}) {
    const q = (zz) => 0.5 * CR.rho * windAt(zz, U, H) ** 2, top = H + 2.5;
    const Atop = outOfService ? 14 : 52, Ftop = q(top) * CR.Cf * Atop;   // m^2 of solid area: jib, counter-jib, counterweight, cab, load
    let Mw = Ftop * (top - z), Fw = Ftop; const n = 200;
    for (let i = 0; i < n; i++) { const zz = z + ((H - z) * (i + 0.5)) / n, dF = q(zz) * CR.Cf * CR.aMast * ((H - z) / n); Mw += dF * (zz - z); Fw += dF; }
    const Mc = outOfService ? moments(CR.rMin, 0, o.cw ?? 23).netkNm * 1000 : McKNm * 1000;
    // out of service the jib weathervanes downwind, so wind bends the mast towards the jib, against the backward moment of the
    // unloaded crane; in service the worst case is wind on the broadside adding to the crane's own moment
    const Mtot = outOfService ? Mc + Mw : Mc + (Mc >= 0 ? 1 : -1) * Mw, M = Math.abs(Mtot), W = ((CR.mUpper + CR.mJib + CR.mCj + (o.cw ?? 23) + hookMass() + (outOfService ? 0 : (o.m ?? 6))) * 1000 + CR.mastPerM * 1000 * (H - z)) * G;
    const lee = W / 4 + M / (2 * CR.a), wind = W / 4 - M / (2 * CR.a), Pcr = (PI * PI * CR.E * CR.chordI) / (CR.bay * CR.bay);
    return { Mtot, q: q(top), Ftop, Fw, Mw, Mc, M, W, lee, wind, sigma: lee / CR.chordA, Pcr, util: lee / Math.min(Pcr, CR.fy * CR.chordA) };
  }
  const M = { CR, G, hookMass, rated, moments, balancedCw, trap, trapAcc, swing, rampAmp, windAt, mast };
  (window.LabModels = window.LabModels || {})['tower-cranes'] = M;
  if (!L) return;

  /* ================= 1. the crane, its counterweight and its load chart (3D) ================= */
  const nBlocks = (cw) => Math.max(1, Math.round(cw / 2.5));
  const loadH = (m) => 0.35 + 0.12 * m;          // height of the pallet of bricks (m)
  const SLING = 1.6;
  function sideView(f, v, o = {}) {
    const H = CR.ring, r = v.r, hz = v.h;
    f.rect(-4, -0.4, 8, 0.7, { c: 'ink', fill: 'muted', fo: 0.4, w: 1 });
    for (const x of [-0.9, 0.9]) f.seg([x, 0.3], [x, 40], { c: 'c4', w: 2.2 });
    for (let z = 0.3; z < 39.5; z += 3.6) { f.seg([-0.9, z], [0.9, z + 1.8], { c: 'c4', w: 1 }); f.seg([0.9, z + 1.8], [-0.9, z + 3.6], { c: 'c4', w: 1 }); }
    f.rect(-1.4, 40, 2.8, 2, { c: 'ink', fill: 'muted', fo: 0.5, w: 1 });
    f.seg([1.2, H], [CR.jib, H], { c: 'c4', w: 2.4 }); f.seg([1.2, H + 1.4], [50, H + 1.4], { c: 'c4', w: 2 }); f.seg([50, H + 1.4], [CR.jib, H + 0.5], { c: 'c4', w: 2 });
    f.seg([-1.2, H], [-CR.cj, H], { c: 'c4', w: 3 });
    const n = nBlocks(v.cw); f.rect(-CR.xCw - (n * 0.24) / 2, H - 2.1, n * 0.24, 2, { c: 'ink', fill: 'muted', fo: 0.8, w: 1 });
    f.rect(r - 0.8, H - 0.6, 1.6, 0.6, { c: 'ink', fill: 'c2', fo: 0.6, w: 1 });
    f.seg([r, H - 0.6], [r, hz], { c: 'ink', w: 1.2 });
    const lh = loadH(v.m); if (v.m > 0) f.rect(r - 0.6, hz - SLING - lh, 1.2, lh, { c: 'ink', fill: 'c2', fo: 0.35, w: 1 });
    if (o.handle) f.handle(r, H - 0.3, { c: 'hl', axis: 'x', bounds: [CR.rMin, CR.jib, 0, 50], label: T('trolley', 'トロリー'), onDrag: o.handle });
  }
  D['crane-load-chart'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx; st.v = v;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap2 = L.h('p', 'lab-cap', st.c1); st.g2 = L.h('div', '', st.c1);
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const Mo = moments(v.r, v.m, v.cw), mr = rated(v.r), over = v.m > mr + 1e-9, Me = moments(CR.rMin, 0, v.cw), bad = Math.abs(Mo.netkNm) > CR.Mallow || Math.abs(Me.netkNm) > CR.Mallow;
      L.setText(st.cap1, T(tx`A flat-top tower crane: a 40 m lattice mast on a concrete foundation, a slewing unit with the operator's cab, a 60 m jib carrying the trolley and a counter-jib with the hoist winch and concrete counterweight blocks. Drag the gold ball on the trolley along the jib and the one on the hook block up and down; the sliders slew the crane, change the load and add or remove counterweight blocks.`, tx`フラットトップ型のタワークレーンです。コンクリート基礎の上に立つ高さ 40 m のラチス構造のマスト、運転室をもつ旋回体、トロリーを載せた長さ 60 m のジブ、そして巻上げウインチとコンクリートのカウンターウェイトのブロックを載せたカウンタージブからなります。トロリーの金色の球をジブに沿って、フックブロックの金色の球を上下にドラッグしてください。スライダーでクレーンを旋回させ、荷を変え、カウンターウェイトのブロックを増減できます。`));
      L.setText(st.cap2, T(tx`The load chart: the heaviest load allowed at each radius. It is a curve of constant moment, \((m+m_h)\,r=177\) t m, capped at 8 t by the hoist. Drag the gold point to change the radius and the load.`, tx`定格荷重表です。各作業半径で許される最大の荷重を表します。これはモーメント一定の曲線 \((m+m_h)\,r=177\) t m で、巻上げ装置により 8 t で頭打ちになります。金色の点をドラッグすると、作業半径と荷重が変わります。`));
      L.setText(st.cap3, T(tx`The net moment at the top of the mast against the trolley radius, with this load and with an empty hook. The counterweight is chosen so that the two extremes are equal and opposite, which keeps the mast's bending as small as possible either way.`, tx`マスト頂部の正味のモーメントを、トロリーの作業半径に対して、この荷重の場合と空のフックの場合について描いています。カウンターウェイトは、両極端の値が大きさが等しく向きが逆になるように選ばれ、どちら向きにもマストの曲げをできるだけ小さくします。`));
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const f = L.fig(st.g2, { x: [0, 62], y: [0, 10], aspect: 0.62, maxH: 270, xlabel: T(tx`radius \(r\) (m)`, tx`作業半径 \(r\)（m）`), ylabel: tx`\(m\) (t)` });
      const chart = L.sample(CR.rMin, CR.jib, 200, (r) => [r, rated(r)]);
      f.area(chart, { c: 'c3', fo: 0.2 }); f.line(chart, { c: 'c3', w: 2.6 });
      f.text(40, rated(40) + 0.6, T('load chart', '定格荷重'), { small: true, layer: 'main' });
      f.handle(v.r, v.m, { c: over ? 'c2' : 'hl', bounds: [CR.rMin, CR.jib, 0, 8], label: T('load', '荷'), onDrag: (x, y) => { ctx.set('r', clamp(Math.round(x * 2) / 2, CR.rMin, CR.jib), true); ctx.set('m', clamp(Math.round(y * 10) / 10, 0, 8)); } });
      const g = L.fig(st.g3, { x: [0, 62], y: [-1800, 2400], aspect: 0.62, maxH: 270, xlabel: T(tx`trolley radius \(r\) (m)`, tx`トロリーの作業半径 \(r\)（m）`), ylabel: T('kN m', 'kN m') });
      g.rect(0, -CR.Mallow, 62, 2 * CR.Mallow, { c: 'c3', fill: 'c3', fo: 0.1, nostroke: true, layer: 'under' });
      for (const s of [1, -1]) g.hline(s * CR.Mallow, { c: 'c3', dash: '5 4', w: 1.3 });
      g.hline(0, { c: 'muted', w: 1 });
      const rOK = v.m > 0 ? Math.min(CR.jib, CR.Mrated / (v.m + hookMass())) : CR.jib;
      g.line(L.sample(CR.rMin, Math.max(CR.rMin + 0.1, rOK), 100, (r) => [r, moments(r, v.m, v.cw).netkNm]), { c: 'c1', w: 2.6 });
      if (rOK < CR.jib) g.line(L.sample(rOK, CR.jib, 60, (r) => [r, moments(r, v.m, v.cw).netkNm]), { c: 'c1', w: 1.6, dash: '2 4', op: 0.6 });
      g.line(L.sample(CR.rMin, CR.jib, 120, (r) => [r, moments(r, 0, v.cw).netkNm]), { c: 'c4', w: 1.8, dash: '6 4' });
      g.dot(v.r, Mo.netkNm, { c: 'hl', r: 5.5 });
      g.text(61, CR.Mallow, T('allowed', '許容'), { small: true, anchor: 'end', dy: -6, layer: 'main' });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c3', label: T('rated load', '定格荷重') }, { c: 'c1', label: T('mast moment with this load', 'この荷重でのマストのモーメント') }, { c: 'c4', dash: true, label: T('mast moment, empty hook', '空のフックでのマストのモーメント') }]);
      ctx.readout([
        { k: T(tx`rated load at \(r\)`, tx`\(r\) での定格荷重`), v: tx`\(${fmt(mr, 2)}\ \mathrm{t}\)`, tone: over ? 'warn' : 'good' },
        { k: T(tx`load moment \((m+m_h)\,r\)`, tx`荷のモーメント \((m+m_h)\,r\)`), v: tx`\(${fmt(Mo.load, 1)}\ \mathrm{t\,m}\)` },
        { k: T('jib and counter-jib with counterweight', 'ジブ、およびカウンタージブとカウンターウェイト'), v: tx`\(${fmt(Mo.jib, 0)},\ -${fmt(Mo.back, 1)}\ \mathrm{t\,m}\)` },
        { k: T('net moment on the mast', 'マストにかかる正味のモーメント'), v: tx`\(${fmt(Mo.netkNm, 0)}\ \mathrm{kN\,m}\)`, tone: Math.abs(Mo.netkNm) > CR.Mallow ? 'warn' : 'key' },
        { k: T('counterweight blocks', 'カウンターウェイトのブロック'), v: tx`\(${nBlocks(v.cw)}\times2.5\ \mathrm{t}\approx${fmt(v.cw, 1)}\ \mathrm{t}\)` },
      ], over
        ? T('Over the load chart: the moment limiter would stop the hoist from lifting and the trolley from moving out. Bring the trolley in or lighten the load.', '定格荷重を超えています。モーメントリミッターが巻上げとトロリーの外への移動を止めます。トロリーを内側に寄せるか、荷を軽くしてください。')
        : bad ? T('With this counterweight one of the extremes, full load at full moment or an empty hook, bends the mast beyond its allowance. The counterweight that balances the two is about 23 t.', 'このカウンターウェイトでは、最大モーメントの満載か空のフックのどちらかの極端な場合に、マストが許容を超えて曲げられます。両者をつり合わせるカウンターウェイトは約 23 t です。')
          : T('The counterweight does not balance the load; it balances the jib plus half the largest load moment, so the mast leans one way with a full load and the other way with none.', 'カウンターウェイトは荷とつり合うのではなく、ジブと最大の荷のモーメントの半分とつり合います。そのためマストは、満載のときは一方へ、空のときは反対へ傾けられます。'));
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.95 : 0.56, maxH: 560, camera: (ctx.host.clientWidth || 900) < 560 ? [22, -170, 52] : [26, -96, 34], target: [19, 0, 23], fov: 32,
        label: T('3D tower crane. Drag to rotate; drag the gold balls to move the trolley and the hook.', 'タワークレーンの 3D 模型。ドラッグで回転でき、金色の球をドラッグするとトロリーとフックが動きます。'),
        init(S) {
          st.flat = false; const TH = S.THREE;
          const Mt = { paint: S.mat('#e8b20e', { rough: 0.42, coat: 0.5 }), dark: S.mat('#2d3136', { metal: 0.5, rough: 0.5, coat: 0.3 }), steel: S.mat('#8c9299', { metal: 0.9, rough: 0.35 }), conc: S.mat('#b9b4a9', { rough: 0.9, coat: 0 }), cw: S.mat('#a7a399', { rough: 0.88, coat: 0 }),
            glass: S.mat('#2a3642', { metal: 0.3, rough: 0.05, coat: 1 }), rope: S.mat('#30302e', { metal: 0.6, rough: 0.5 }), brick: S.mat('#a24e35', { rough: 0.85, coat: 0 }), pallet: S.mat('#a7875a', { rough: 0.8, coat: 0 }), ground: S.mat('#b3a68f', { rough: 1, coat: 0 }), white: S.mat('#e9e7e1', { rough: 0.5, coat: 0.3 }) };
          st.Mt = Mt;
          const up = new TH.Vector3(0, 1, 0), mx = new TH.Matrix4(), qt = new TH.Quaternion(), sc = new TH.Vector3(), A3 = new TH.Vector3(), B3 = new TH.Vector3();
          const members = (list, mat, parent) => { const im = new TH.InstancedMesh(new TH.CylinderGeometry(1, 1, 1, 10), mat, list.length); list.forEach(([a, b, r], i) => { A3.set(...a); B3.set(...b); const d = B3.clone().sub(A3), l = d.length(); qt.setFromUnitVectors(up, d.normalize()); mx.compose(A3.clone().add(B3).multiplyScalar(0.5), qt, sc.set(r, l, r)); im.setMatrixAt(i, mx); }); im.castShadow = true; im.receiveShadow = true; (parent ?? S.scene).add(im); return im; };
          const box = (sx, sy, sz, x, y, z, mat, parent) => { const m = new TH.Mesh(new TH.BoxGeometry(sx, sy, sz), mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; (parent ?? S.scene).add(m); return m; };
          // site and foundation
          box(150, 150, 0.4, 20, 0, -0.2, Mt.ground).castShadow = false;
          box(8, 8, 0.5, 0, 0, 0.05, Mt.conc);
          // mast: four chords, K-free zigzag bracing on each face, horizontals at the nodes
          const a = CR.a / 2, Hm = CR.mast, mem = [], cornersAt = [[-a, -a], [a, -a], [a, a], [-a, a]];
          cornersAt.forEach(([x, y]) => mem.push([[x, y, 0.3], [x, y, Hm], 0.085]));
          const nb = Math.floor((Hm - 0.3) / CR.bay);
          for (let k = 0; k < nb; k++) { const z0 = 0.3 + k * CR.bay, z1 = z0 + CR.bay; for (let f = 0; f < 4; f++) { const P = cornersAt[f], Q = cornersAt[(f + 1) % 4]; mem.push([[P[0], P[1], z0], [Q[0], Q[1], z0], 0.04]); if (k % 2) mem.push([[P[0], P[1], z0], [Q[0], Q[1], z1], 0.04]); else mem.push([[Q[0], Q[1], z0], [P[0], P[1], z1], 0.04]); } }
          members(mem, Mt.paint);
          const ladder = []; for (let z = 0.6; z < Hm; z += 0.3) ladder.push([[-0.25, -a + 0.15, z], [0.25, -a + 0.15, z], 0.012]); ladder.push([[-0.25, -a + 0.15, 0.3], [-0.25, -a + 0.15, Hm], 0.02], [[0.25, -a + 0.15, 0.3], [0.25, -a + 0.15, Hm], 0.02]);
          members(ladder, Mt.steel);
          // slewing unit (fixed part) and the rotating upper works
          const ring = new TH.Mesh(new TH.CylinderGeometry(1.35, 1.35, 0.5, 48).rotateX(PI / 2), Mt.dark); ring.position.set(0, 0, Hm + 0.25); ring.castShadow = true; S.add(ring);
          st.up = new TH.Group(); S.add(st.up);
          box(2.6, 2.6, 1.6, 0, 0, Hm + 1.3, Mt.paint, st.up);
          const H = CR.ring, jm = [];
          // jib: two bottom chords (the trolley's rails) and a top chord, panels of 2.5 m
          const topZ = (x) => H + (x < 50 ? 1.4 : lerp(1.4, 0.5, (x - 50) / 10));
          for (let x = 1.2; x < CR.jib - 1e-6; x += 2.5) {
            const x1 = Math.min(CR.jib, x + 2.5);
            for (const y of [-0.6, 0.6]) { jm.push([[x, y, H], [x1, y, H], 0.075]); jm.push([[x, y, H], [x + 1.25, 0, topZ(x + 1.25)], 0.035]); jm.push([[x + 1.25, 0, topZ(x + 1.25)], [x1, y, H], 0.035]); }
            jm.push([[x, 0, topZ(x)], [x1, 0, topZ(x1)], 0.08]); jm.push([[x, -0.6, H], [x, 0.6, H], 0.035]); jm.push([[x, -0.6, H], [x1, 0.6, H], 0.03]);
          }
          jm.push([[CR.jib, -0.6, H], [CR.jib, 0.6, H], 0.04]);
          // counter-jib: two beams, cross members and diagonal ties back to the slewing unit
          for (const y of [-0.9, 0.9]) { jm.push([[-1.2, y, H], [-CR.cj, y, H], 0.13]); jm.push([[-1.2, y * 0.6, H + 1.4], [-CR.cj + 1, y, H], 0.04]); }
          for (let x = -1.2; x >= -CR.cj; x -= 2) jm.push([[x, -0.9, H], [x, 0.9, H], 0.05]);
          jm.push([[1.2, 0, topZ(1.2)], [-1.2, 0, H + 1.4], 0.08], [[1.2, -0.6, H], [-1.2, -0.9, H], 0.09], [[1.2, 0.6, H], [-1.2, 0.9, H], 0.09]);
          members(jm, Mt.paint, st.up);
          box(15, 1.6, 0.05, -9, 0, H + 0.15, Mt.steel, st.up);
          for (const y of [-1, 1]) { const rail = []; for (let x = -1.5; x > -CR.cj; x -= 1.5) rail.push([[x, y, H + 0.15], [x, y, H + 1.1], 0.02]); rail.push([[-1.2, y, H + 1.1], [-CR.cj, y, H + 1.1], 0.025]); members(rail, Mt.white, st.up); }
          const drum = new TH.Mesh(new TH.CylinderGeometry(0.42, 0.42, 1.0, 32), Mt.dark); drum.position.set(-6, 0, H + 0.7); drum.castShadow = true; st.up.add(drum);
          box(1.0, 0.7, 0.7, -6, 0.95, H + 0.55, Mt.white, st.up); box(1.8, 1.2, 1.2, -3.5, 0, H + 0.75, Mt.white, st.up);
          // cab on the jib side of the slewing unit
          box(2.0, 1.6, 2.3, 1.4, -2.2, Hm + 2.2, Mt.white, st.up); box(0.05, 1.5, 1.4, 2.42, -2.2, Hm + 2.3, Mt.glass, st.up); box(1.9, 0.05, 1.3, 1.4, -3.01, Hm + 2.35, Mt.glass, st.up);
          // counterweight blocks (instanced; count follows the slider)
          st.blocks = new TH.InstancedMesh(new TH.BoxGeometry(0.235, 2.2, 2.0), Mt.cw, 12); st.blocks.castShadow = true; st.blocks.receiveShadow = true; st.up.add(st.blocks);
          // trolley, hoist ropes, hook block, slings and the load
          st.tr = new TH.Group(); st.up.add(st.tr);
          box(1.7, 1.5, 0.45, 0, 0, H - 0.35, Mt.paint, st.tr); box(1.2, 1.0, 0.3, 0, 0, H - 0.7, Mt.dark, st.tr);
          for (const x of [-0.6, 0.6]) for (const y of [-0.6, 0.6]) { const w = new TH.Mesh(new TH.CylinderGeometry(0.14, 0.14, 0.08, 20), Mt.steel); w.position.set(x, y, H + 0.12); st.tr.add(w); }
          st.ropes = [0, 1].map(() => { const m = new TH.Mesh(new TH.CylinderGeometry(0.022, 0.022, 1, 8), Mt.rope); st.up.add(m); return m; });
          st.hook = new TH.Group(); st.up.add(st.hook);
          box(0.9, 0.45, 0.8, 0, 0, 0.4, Mt.paint, st.hook); box(0.92, 0.47, 0.12, 0, 0, 0.12, Mt.dark, st.hook);
          const hk = new TH.Mesh(new TH.TorusGeometry(0.2, 0.06, 12, 32, 1.6 * PI).rotateX(PI / 2).rotateY(0.3 * PI), Mt.steel); hk.position.set(0, 0, -0.25); hk.castShadow = true; st.hook.add(hk);
          st.slings = [0, 1, 2, 3].map(() => { const m = new TH.Mesh(new TH.CylinderGeometry(0.015, 0.015, 1, 6), Mt.rope); st.hook.add(m); return m; });
          st.load = new TH.Group(); st.hook.add(st.load);
          st.palletM = box(1.2, 1.0, 0.14, 0, 0, 0, Mt.pallet, st.load); st.bricks = box(1.12, 0.94, 1, 0, 0, 0, Mt.brick, st.load);
          // handles: trolley along the jib, hook up and down
          st.hT = S.handle([20, 0, H - 1], { c: 'hl', r: 0.9, plane: [[0, 0, 1], [0, 0, H - 1]], label: T('trolley', 'トロリー'), onDrag: (p) => {
            const s = st.v.sl * DEG, r = clamp(Math.round((p.x * Math.cos(s) + p.y * Math.sin(s)) * 2) / 2, CR.rMin, CR.jib); st.ctx.set('r', r); return [r * Math.cos(s), r * Math.sin(s), H - 1];
          } });
          st.hH = S.handle([20, 0, 14], { c: 'hl', r: 0.8, facing: true, label: T('hook', 'フック'), onDrag: (p) => {
            const s = st.v.sl * DEG, hh = clamp(Math.round(p.z * 2) / 2, 4, 40); st.ctx.set('h', hh); return [st.v.r * Math.cos(s), st.v.r * Math.sin(s), hh];
          } });
          st.lab = { cw: S.label(T('counterweight', 'カウンターウェイト'), [0, 0, 0], { small: true, align: 'middle', dy: 18 }), mast: S.label(T('lattice mast', 'ラチスマスト'), [a + 0.3, -a, 20], { small: true }), jib: S.label(T('jib', 'ジブ'), [0, 0, 0], { small: true }) };
        },
        update(S) {
          const TH = S.THREE, vv = st.v, s = vv.sl * DEG, H = CR.ring, r = vv.r, hz = vv.h, lh = loadH(vv.m);
          st.up.rotation.z = s;
          const n = nBlocks(vv.cw), mx = new TH.Matrix4();
          for (let i = 0; i < n; i++) { mx.makeTranslation(-CR.xCw + (i - (n - 1) / 2) * 0.245, 0, H - 1.05); st.blocks.setMatrixAt(i, mx); }
          st.blocks.count = n; st.blocks.instanceMatrix.needsUpdate = true; st.blocks.computeBoundingSphere?.();
          st.tr.position.set(r, 0, 0);
          st.hook.position.set(r, 0, hz);
          const setRod = (m, a, b) => { const d = b.clone().sub(a), l = d.length(); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new TH.Vector3(0, 1, 0), d.normalize()); m.scale.set(1, Math.max(l, 1e-3), 1); };
          setRod(st.ropes[0], new TH.Vector3(r - 0.25, 0, H - 0.85), new TH.Vector3(r - 0.25, 0, hz + 0.62)); setRod(st.ropes[1], new TH.Vector3(r + 0.25, 0, H - 0.85), new TH.Vector3(r + 0.25, 0, hz + 0.62));
          const has = vv.m > 0; st.load.visible = has; st.slings.forEach((m) => { m.visible = has; });
          if (has) {
            const zt = -SLING; st.load.position.set(0, 0, zt);
            st.palletM.position.set(0, 0, -lh + 0.07); st.bricks.scale.set(1, 1, lh - 0.14); st.bricks.position.set(0, 0, -(lh - 0.14) / 2);
            [[-0.55, -0.45], [0.55, -0.45], [0.55, 0.45], [-0.55, 0.45]].forEach(([x, y], i) => setRod(st.slings[i], new TH.Vector3(0, 0, -0.3), new TH.Vector3(x, y, zt)));
          }
          st.hT.at([r * Math.cos(s), r * Math.sin(s), H - 1]);
          st.hH.at([r * Math.cos(s), r * Math.sin(s), hz + 0.4]);
          st.lab.cw.set([-CR.xCw * Math.cos(s), -CR.xCw * Math.sin(s), H - 2.3]); st.lab.jib.set([42 * Math.cos(s), 42 * Math.sin(s), H + 2.2]);
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const f2 = L.fig(st.v3, { x: [-20, 62], y: [-1, 47], equal: true, axes: false, grid: false, maxH: 420 });
          sideView(f2, v, { handle: (x) => ctx.set('r', clamp(Math.round(x * 2) / 2, CR.rMin, CR.jib)) });
        },
      });
    },
  };

  /* ================= 2. the hook as a pendulum, and input shaping ================= */
  const DIST = 20;
  D['crane-hook-swing'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const l = v.L, zv = Math.round(v.zv) === 1, Tp = TAU * Math.sqrt(l / G);
      const tEnd = Math.max(2 * v.ta + Math.max(0, DIST / v.v - v.ta) + Tp / 2, 1) + 1.5 * Tp;
      const A = swing(l, v.v, v.ta, DIST, false, { tEnd }), B = swing(l, v.v, v.ta, DIST, true, { tEnd }), S0 = zv ? B : A;
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`The trolley carries the load ${DIST} m along the jib, seen from the side at true scale. ${zv ? 'Shaped: every speed change is split into two halves, the second half a pendulum half-period later, so the swing the first half starts is cancelled by the second.' : 'Unshaped: the trolley ramps straight up to speed and back down, and the hook is left swinging.'} The faint curve is the hook's path. Drag the hook to change the rope length.`, tx`トロリーが荷をジブに沿って ${DIST} m 運ぶ様子を、実寸の側面図で示しています。${zv ? '入力整形あり：速度の変化をすべて 2 つの半分に分け、後半を振り子の半周期だけ遅らせます。前半が始めた揺れを、後半が打ち消します。' : '入力整形なし：トロリーはまっすぐ加速して減速し、フックは揺れたまま残ります。'}薄い曲線はフックの軌跡です。フックをドラッグすると、ロープの長さが変わります。`));
      const f = L.fig(c1, { x: [-4, DIST + 4], y: [-l - 3, 3.2], equal: true, axes: false, grid: false, maxH: 430 });
      f.rect(-4, 0.4, DIST + 8, 1.0, { c: 'c4', fill: 'c4', fo: 0.12, w: 1.2, layer: 'under' });
      for (let x = -4; x < DIST + 4; x += 2.5) { f.seg([x, 0.4], [x + 1.25, 1.4], { c: 'c4', w: 0.8, layer: 'under' }); f.seg([x + 1.25, 1.4], [x + 2.5, 0.4], { c: 'c4', w: 0.8, layer: 'under' }); }
      f.line(S0.out.map((q) => [q.hook, -l * Math.cos(q.th)]), { c: zv ? 'c1' : 'c2', w: 1.8, op: 0.85, layer: 'main' });
      f.seg([0, -l - 2.2], [0, 0.3], { c: 'muted', dash: '3 4', w: 1, layer: 'under' }); f.seg([DIST, -l - 2.2], [DIST, 0.3], { c: 'muted', dash: '3 4', w: 1, layer: 'under' });
      f.text(0, 2.0, T('start', '出発'), { small: true, layer: 'main' }); f.text(DIST, 2.0, T('stop', '停止'), { small: true, layer: 'main' });
      const frame = (k) => {
        f.clear('over');
        const t = k * tEnd, i = Math.min(S0.out.length - 1, Math.round(t / (S0.out[1].t - S0.out[0].t))), q = S0.out[i];
        const hx = q.hook, hy = -l * Math.cos(q.th);
        f.rect(q.x - 0.9, -0.2, 1.8, 0.6, { c: 'ink', fill: 'c2', fo: 0.7, w: 1, layer: 'over' });
        f.seg([q.x, -0.2], [hx, hy], { c: 'ink', w: 1.3, layer: 'over' });
        f.rect(hx - 0.35, hy - 0.5, 0.7, 0.5, { c: 'ink', fill: 'hl', fo: 0.9, w: 1, layer: 'over' });
        f.seg([hx, hy - 0.5], [hx - 0.7, hy - 1.6], { c: 'ink', w: 0.8, layer: 'over' }); f.seg([hx, hy - 0.5], [hx + 0.7, hy - 1.6], { c: 'ink', w: 0.8, layer: 'over' });
        f.rect(hx - 0.7, hy - 2.4, 1.4, 0.8, { c: 'ink', fill: 'c2', fo: 0.35, w: 1, layer: 'over' });
        return q;
      };
      f.handle(DIST + 2.6, -l, { c: 'hl', axis: 'y', bounds: [DIST + 2.6, DIST + 2.6, -60, -5], label: tx`\(\ell\)`, onDrag: (x, y) => ctx.set('L', clamp(Math.round(-y), 5, 60)) });
      L.h('p', 'lab-cap', c2, T(tx`Trolley speed (top) and the hook's sideways offset from the trolley, \(\ell\sin\theta\) (bottom), for both moves. The shaped move takes half a period longer, \(T/2=${fmt(Tp / 2, 1)}\) s, and leaves no swing.`, tx`両方の動かし方について、トロリーの速度（上）と、フックのトロリーからの横のずれ \(\ell\sin\theta\)（下）を示しています。入力整形した動かし方は半周期 \(T/2=${fmt(Tp / 2, 1)}\) s だけ長くかかりますが、揺れが残りません。`));
      const g1 = L.fig(c2, { x: [0, tEnd], y: [0, v.v * 1.15], aspect: 0.36, maxH: 170, xlabel: '', ylabel: 'm/s' });
      g1.line(A.out.map((q) => [q.t, q.v]), { c: 'c2', w: 2, dash: '6 4' }); g1.line(B.out.map((q) => [q.t, q.v]), { c: 'c1', w: 2.4 });
      const amax = Math.max(0.5, ...A.out.map((q) => Math.abs(l * Math.sin(q.th))), ...B.out.map((q) => Math.abs(l * Math.sin(q.th)))) * 1.15;
      const g2 = L.fig(c2, { x: [0, tEnd], y: [-amax, amax], aspect: 0.5, maxH: 230, xlabel: T(tx`time \(t\) (s)`, tx`時間 \(t\)（s）`), ylabel: tx`\(\ell\sin\theta\) (m)` });
      g2.hline(0, { c: 'muted', w: 1 });
      g2.vline(A.tMove, { c: 'c2', dash: '3 3', w: 1 }); g2.vline(B.tMove, { c: 'c1', dash: '3 3', w: 1 });
      g2.line(A.out.map((q) => [q.t, l * Math.sin(q.th)]), { c: 'c2', w: 2, dash: '6 4' }); g2.line(B.out.map((q) => [q.t, l * Math.sin(q.th)]), { c: 'c1', w: 2.4 });
      L.legend(ctx.host, [{ c: 'c2', dash: true, label: T('unshaped move', '入力整形なし') }, { c: 'c1', label: T('zero-vibration shaped move', 'ゼロ振動の入力整形') }, { c: 'muted', dash: true, label: T('move ends', '移動の終わり') }]);
      ctx.readout([
        { k: T(tx`pendulum period \(T=2\pi\sqrt{\ell/g}\)`, tx`振り子の周期 \(T=2\pi\sqrt{\ell/g}\)`), v: tx`\(${fmt(Tp, 2)}\ \mathrm{s}\)` },
        { k: T('shaper impulses', '整形のインパルス'), v: T(tx`\(\tfrac12\) at \(0\) s, \(\tfrac12\) at \(${fmt(Tp / 2, 2)}\) s`, tx`\(0\) s に \(\tfrac12\)、\(${fmt(Tp / 2, 2)}\) s に \(\tfrac12\)`) },
        { k: T('residual swing: unshaped, shaped', '残留揺れ：整形なし、整形あり'), v: tx`\(${fmt(l * A.res.A, 2)},\ ${fmt(l * B.res.A, 3)}\ \mathrm{m}\)`, tone: 'key' },
        { k: T('one ramp alone would leave', '加速 1 回だけで残る揺れ'), v: tx`\(\ell\,\dfrac{2v}{g\,t_a}\left|\sin\dfrac{\omega t_a}{2}\right|=${fmt(l * rampAmp(l, v.v, v.ta), 2)}\ \mathrm{m}\)` },
        { k: T('move time: unshaped, shaped', '移動時間：整形なし、整形あり'), v: tx`\(${fmt(A.tMove, 1)},\ ${fmt(B.tMove, 1)}\ \mathrm{s}\)` },
      ], T('An operator does this by hand with a second, timed tap on the controls. Input shaping only needs the period, which depends on the rope length alone, not on the mass of the load.', 'オペレーターは、タイミングを合わせて操作レバーをもう一度動かすことで、これを手で行います。入力整形に必要なのは周期だけで、周期はロープの長さだけで決まり、荷の質量にはよりません。'));
      ctx.state.anim = L.animator(ctx.host, (dt, t, lab) => { const k = clamp(t / 8, 0, 1), q = frame(k); lab.textContent = T(`t = ${fmt(q.t, 1)} s`, `t = ${fmt(q.t, 1)} s`); return t < 8; }, { autoplay: false, once: true, initialT: 1e6, duration: 8 });
    },
  };

  /* ================= 3. why the mast stands ================= */
  D['crane-mast'] = {
    render(ctx, v) {
      const H = v.H, oos = Math.round(v.mode) === 1, z = clamp(v.z, 0, H - 0.5), R = mast(z, v.U, H, v.Mc, oos), Rb = mast(0, v.U, H, v.Mc, oos);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`The mast in elevation with the wind blowing from the left, its speed growing with height. ${oos ? 'Out of service the slew brake is released and the jib turns downwind like a weathervane: the wind sees it end on, and its push now works against the backward lean of the empty crane.' : 'In service the worst case is the jib broadside to the wind with the wind adding to the crane’s own moment.'} Drag the gold point up and down the mast to read the chord forces at that height.`, tx`左から風が吹いているマストの立面図で、風速は高さとともに増します。${oos ? '休止中は旋回ブレーキを解放し、ジブは風見鶏のように風下を向きます。風はジブを端から受け、その押す力は、空のクレーンが後ろへ傾こうとするモーメントに逆らってはたらきます。' : '作業中の最悪の場合は、ジブが風に対して横向きで、風がクレーン自身のモーメントに加わる場合です。'}金色の点をマストに沿って上下にドラッグすると、その高さでの主柱の力が読めます。`));
      const f = L.fig(c1, { x: [-22, 30], y: [-2, Math.max(62, H + 9)], equal: true, axes: false, grid: false, maxH: 520 });
      f.rect(-5, -1.6, 10, 1.6, { c: 'ink', fill: 'muted', fo: 0.4, w: 1 }); f.hline(0, { c: 'muted', w: 1 });
      const a = CR.a;
      for (const x of [-a / 2, a / 2]) f.seg([x, 0], [x, H], { c: 'c4', w: 2 });
      for (let zz = 0; zz < H - 0.1; zz += 2 * CR.bay) { f.seg([-a / 2, zz], [a / 2, Math.min(H, zz + CR.bay)], { c: 'c4', w: 0.8 }); f.seg([a / 2, zz + CR.bay], [-a / 2, Math.min(H, zz + 2 * CR.bay)], { c: 'c4', w: 0.8 }); }
      f.rect(-1.3, H, 2.6, 2, { c: 'ink', fill: 'muted', fo: 0.5, w: 1 });
      if (oos) { f.rect(-1.6, H + 2, 3.2, 1.4, { c: 'c4', fill: 'c4', fo: 0.25, w: 1.2 }); f.rect(-1.2, H + 0.2, 2.4, 1.8, { c: 'ink', fill: 'muted', fo: 0.8, w: 1 }); f.text(2.2, H + 4.6, T('jib end on, pointing downwind', 'ジブは端を風に向け、風下を指す'), { small: true, anchor: 'start', layer: 'main' }); }
      else {
        f.seg([1.2, H + 2.5], [30, H + 2.5], { c: 'c4', w: 2 }); f.seg([1.2, H + 3.9], [30, H + 3.9], { c: 'c4', w: 1.6 }); f.text(29.5, H + 5.2, T('jib continues to 60 m →', 'ジブは 60 m まで続く →'), { small: true, anchor: 'end', layer: 'main' }); for (let x = 1.2; x < 29; x += 2.5) f.seg([x, H + 2.5], [x + 1.25, H + 3.9], { c: 'c4', w: 0.6 });
        f.seg([-1.2, H + 2.5], [-17, H + 2.5], { c: 'c4', w: 2.4 }); f.rect(-14.5, H + 0.4, 4, 2, { c: 'ink', fill: 'muted', fo: 0.8, w: 1 });
      }
      const zs = L.seq(9, (i) => 3 + ((H - 3) * i) / 8), Umax = Math.max(1, v.U);
      for (const zz of zs) { const u = windAt(zz, v.U, H), Lr = (10 * u) / Math.max(25, Umax); if (Lr > 0.3) f.arrow([-6 - Lr, zz], [-6, zz], { c: 'c1', w: 1.6 }); }
      f.line(L.sample(1, H, 60, (zz) => [-6 - (10 * windAt(zz, v.U, H)) / Math.max(25, Umax), zz]), { c: 'c1', w: 1, op: 0.6 });
      f.text(-21, H + 5.5, tx`\(U_H=${fmt(v.U, 1)}\) m/s`, { small: true, anchor: 'start', layer: 'main' });
      f.seg([-a / 2 - 0.6, z], [a / 2 + 0.6, z], { c: 'hl', w: 2.2 });
      f.handle(a / 2 + 2.2, z, { c: 'hl', axis: 'y', bounds: [a / 2 + 2.2, a / 2 + 2.2, 0, H - 0.5], label: tx`\(z\)`, onDrag: (x, y) => ctx.set('z', clamp(Math.round(y * 2) / 2, 0, 60)) });
      L.h('p', 'lab-cap', c2, T(tx`Forces in the four corner chords against height. The weight above, \(W\), is shared equally; the bending moment \(M\) adds compression to the two leeward chords and subtracts it from the two windward ones, through the lever arm of the 1.8 m section.`, tx`四隅の主柱の力を高さに対して描いています。上にある重さ \(W\) は均等に分担され、曲げモーメント \(M\) は 1.8 m の断面のてこの腕を通して、風下側の 2 本に圧縮を加え、風上側の 2 本から差し引きます。`));
      const prof = L.seq(61, (i) => { const zz = ((H - 0.5) * i) / 60, Q = mast(zz, v.U, H, v.Mc, oos); return { zz, lee: Q.lee / 1000, wind: Q.wind / 1000 }; });
      const fmax = Math.max(200, ...prof.map((q) => Math.abs(q.lee)), ...prof.map((q) => Math.abs(q.wind))) * 1.1;
      const g = L.fig(c2, { x: [-fmax, fmax], y: [0, 60], aspect: 0.95, maxH: 440, xlabel: T('chord force (kN): tension ← → compression', '主柱の力（kN）：引張 ← → 圧縮'), ylabel: tx`\(z\) (m)` });
      g.vline(0, { c: 'muted', w: 1 });
      const lim = (CR.fy * CR.chordA) / 1.5 / 1000; g.vline(lim, { c: 'c2', dash: '5 4', w: 1.3 }); if (lim < fmax) g.text(lim, 58, T('allowable', '許容値'), { small: true, anchor: 'end', dx: -4, layer: 'main' });
      g.line(prof.map((q) => [q.lee, q.zz]), { c: 'c2', w: 2.6 }); g.line(prof.map((q) => [q.wind, q.zz]), { c: 'c1', w: 2.6 });
      g.hline(z, { c: 'hl', dash: '3 3', w: 1 }); g.dot(R.lee / 1000, z, { c: 'hl', r: 5 }); g.dot(R.wind / 1000, z, { c: 'hl', r: 5 });
      L.legend(ctx.host, [{ c: 'c2', label: T('leeward chords', '風下側の主柱') }, { c: 'c1', label: T('windward chords', '風上側の主柱') }, { c: 'c2', dash: true, label: T('allowable compression (yield / 1.5)', '許容圧縮力（降伏 / 1.5）') }]);
      ctx.readout([
        { k: T(tx`wind pressure at the jib \(q=\tfrac12\rho U^2\)`, tx`ジブ高さの風圧 \(q=\tfrac12\rho U^2\)`), v: tx`\(${fmt(R.q, 0)}\ \mathrm{Pa}\)` },
        { k: T('wind force on the crane above this section', 'この断面より上のクレーンにかかる風の力'), v: tx`\(${fmt(R.Fw / 1000, 1)}\ \mathrm{kN}\)` },
        { k: T(tx`moments at \(z\): crane, wind, total \(M\)`, tx`\(z\) でのモーメント：クレーン、風、合計 \(M\)`), v: tx`\(${fmt(R.Mc / 1000, 0)},\ ${fmt(R.Mw / 1000, 0)},\ ${fmt(R.M / 1000, 0)}\ \mathrm{kN\,m}\)` },
        { k: T(tx`chords: \(W/4\pm M/2a\)`, tx`主柱：\(W/4\pm M/2a\)`), v: tx`\(${fmt(R.lee / 1000, 0)},\ ${fmt(R.wind / 1000, 0)}\ \mathrm{kN}\)`, tone: R.lee / 1000 > lim ? 'warn' : 'key' },
        { k: T('stress in a leeward chord', '風下側の主柱の応力'), v: tx`\(${fmt(R.sigma / 1e6, 0)}\ \mathrm{MPa}\)` },
      ], oos
        ? T('Weathervaning is why a crane left free to slew survives storms that would topple it if its jib were locked broadside. Even so the foundation must hold the whole overturning moment at the base.', '旋回を自由にしたクレーンが、ジブを横向きに固定していたら倒れてしまうような嵐に耐えられるのは、この風見鶏の動きのためです。それでも、基礎は根元での転倒モーメント全体を支えなければなりません。')
        : T(tx`The moment grows towards the base, so the bottom sections carry the largest chord forces: at the base it is \(${fmt(Rb.M / 1000, 0)}\) kN m here. Cranes stop work at around 20 m/s at the jib because the wind on a broadside jib and its load soon rivals the load moment itself.`, tx`モーメントは根元に向かって大きくなるので、下の部分ほど主柱の力が大きくなります。ここでは根元で \(${fmt(Rb.M / 1000, 0)}\) kN m です。ジブ高さで風速が約 20 m/s になるとクレーンが作業を止めるのは、横向きのジブとその荷が受ける風が、すぐに荷のモーメントそのものに匹敵するようになるからです。`));
    },
  };
})();
