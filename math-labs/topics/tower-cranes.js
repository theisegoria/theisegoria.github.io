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
  const LOAD = [2.2, 1.4], loadH = (m) => m / (2.4 * LOAD[0] * LOAD[1]);          // a precast concrete block of this plan (m), 2.4 t per cubic meter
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
    const lh = loadH(v.m); if (v.m > 0) f.rect(r - 1.1, hz - SLING - lh, 2.2, lh, { c: 'ink', fill: 'c2', fo: 0.35, w: 1 });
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
      L.setText(st.cap1, T(tx`A flat-top tower crane: a 40 m lattice mast on a concrete foundation, a slewing unit with the operator's cab, a 60 m jib carrying the trolley and a counter-jib with the hoist winch and concrete counterweight blocks. Everything but the ropes, which are drawn thicker, is to scale: the load is a concrete block of the chosen mass, and each counterweight block is 2.5 t. Drag the gold ball above the jib to move the trolley and the one beside the hook block to raise and lower it.`, tx`フラットトップ型のタワークレーンです。コンクリート基礎の上に立つ高さ 40 m のラチス構造のマスト、運転室をもつ旋回体、トロリーを載せた長さ 60 m のジブ、そして巻上げウインチとコンクリートのカウンターウェイトのブロックを載せたカウンタージブからなります。太めに描いたロープのほかは、すべて実際の比率です。荷は選んだ質量のコンクリートブロックで、カウンターウェイトのブロックは 1 個 2.5 t です。ジブの上の金色の球でトロリーを、フックブロックの横の金色の球でフックの高さを動かせます。`));
      L.setText(st.cap2, T(tx`The load chart: the heaviest load allowed at each radius. It is a curve of constant moment, \((m+m_h)\,r=177\) t m, capped at 8 t by the hoist. Drag the gold point to change the radius and the load.`, tx`定格荷重表です。各作業半径で許される最大の荷重を表します。これはモーメント一定の曲線 \((m+m_h)\,r=177\) t m で、巻上げ装置により 8 t で頭打ちになります。金色の点をドラッグすると、作業半径と荷重が変わります。`));
      L.setText(st.cap3, T(tx`The net moment at the top of the mast against the trolley radius, with this load and with an empty hook. The counterweight is chosen so that the two extremes are equal and opposite, which keeps the mast's bending as small as possible either way.`, tx`マスト頂部の正味のモーメントを、トロリーの作業半径に対して、この荷重の場合と空のフックの場合について描いています。カウンターウェイトは、両極端の値が大きさが等しく向きが逆になるように選ばれ、どちら向きにもマストの曲げをできるだけ小さくします。`));
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const f = L.fig(st.g2, { x: [0, 62], y: [0, 10], aspect: 0.62, maxH: 270, xlabel: T(tx`radius \(r\) (m)`, tx`作業半径 \(r\)（m）`), ylabel: tx`\(m\) (t)` });
      const chart = L.sample(CR.rMin, CR.jib, 200, (r) => [r, rated(r)]);
      f.area(chart, { c: 'c3', fo: 0.2 }); f.line(chart, { c: 'c3', w: 2.6 });
      f.text(36, rated(36) + 0.55, T('rated load', '定格荷重'), { small: true, anchor: 'start', layer: 'main' });
      f.handle(v.r, v.m, { c: over ? 'c2' : 'hl', bounds: [CR.rMin, CR.jib, 0, 8], label: T('load', '荷'), onDrag: (x, y) => { ctx.set('r', clamp(Math.round(x * 2) / 2, CR.rMin, CR.jib), true); ctx.set('m', clamp(Math.round(y * 10) / 10, 0, 8)); } });
      const g = L.fig(st.g3, { x: [0, 62], y: [-1800, 2400], pad: { l: 56, r: 16, t: 14, b: 44 }, aspect: 0.62, maxH: 270, xlabel: T(tx`trolley radius \(r\) (m)`, tx`トロリーの作業半径 \(r\)（m）`), ylabel: tx`\(M\) (kN m)` });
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
      const phone = (ctx.host.clientWidth || 900) < 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.82 : 0.6, maxH: 600, camera: phone ? [4, -130, 21] : [10, -103, 15.5], target: phone ? [20.5, 0, 20.5] : [20.5, 0, 20.3], fov: phone ? 36 : 32, keyIntensity: 2.3, keyDir: [-0.62, -0.7, 1.2],
        label: T('3D tower crane on a building site. Drag to rotate; drag the gold balls to move the trolley and the hook.', '建設現場に立つタワークレーンの 3D 模型。ドラッグで回転でき、金色の球をドラッグするとトロリーとフックが動きます。'),
        init(S) {
          st.flat = false; const TH = S.THREE, H = CR.ring, Hm = CR.mast;
          // thin members far from the ground need a fine, barely blurred shadow map
          if (S.key?.shadow) { S.key.shadow.mapSize.set(phone ? 2048 : 4096, phone ? 2048 : 4096); S.key.shadow.radius = 2.2; S.key.shadow.autoUpdate = false; }
          const Mt = { paint: S.mat('#e9ae12', { rough: 0.4, coat: 0.45, coatRough: 0.25 }), dark: S.mat('#2b2f34', { metal: 0.45, rough: 0.5, coat: 0.25 }), steel: S.mat('#a4aab1', { metal: 0.92, rough: 0.34 }), conc: S.mat('#c4c0b6', { rough: 0.92, coat: 0 }), cw: S.mat('#aaa79e', { rough: 0.9, coat: 0 }),
            glass: S.mat('#23303c', { metal: 0.35, rough: 0.06, coat: 1, coatRough: 0.03 }), rope: S.mat(S.dark ? '#a5a49c' : '#3a3a38', { metal: 0.6, rough: 0.5 }), load: S.mat('#cdc8bc', { rough: 0.88, coat: 0 }), timber: S.mat('#b08c5a', { rough: 0.85, coat: 0 }), white: S.mat('#eceae4', { rough: 0.45, coat: 0.35 }),
            grate: S.mat('#8d9399', { metal: 0.8, rough: 0.55 }), red: S.mat('#c4392b', { rough: 0.45, coat: 0.4 }), brick: S.mat('#a8573d', { rough: 0.9, coat: 0 }), rebar: S.mat('#7a4a33', { metal: 0.5, rough: 0.7 }), earth: S.mat('#7d6c56', { rough: 1, coat: 0 }) };
          const up = new TH.Vector3(0, 1, 0), mx = new TH.Matrix4(), qt = new TH.Quaternion(), sc = new TH.Vector3(), A3 = new TH.Vector3(), B3 = new TH.Vector3();
          // struts [a, b, half-width]: round tubes for bracing, square hollow sections for the chords
          const inst = (geo, list, mat, parent) => { const im = new TH.InstancedMesh(geo, mat, list.length); list.forEach(([a, b, r], i) => { A3.set(...a); B3.set(...b); const d = B3.clone().sub(A3), l = d.length(); qt.setFromUnitVectors(up, d.normalize()); mx.compose(A3.clone().add(B3).multiplyScalar(0.5), qt, sc.set(r, l, r)); im.setMatrixAt(i, mx); }); im.castShadow = true; im.receiveShadow = true; (parent ?? S.scene).add(im); return im; };
          const tubes = (l, m, p) => inst(new TH.CylinderGeometry(1, 1, 1, 10), l, m, p), beams = (l, m, p) => inst(new TH.BoxGeometry(2, 1, 2), l, m, p);
          const box = (sx, sy, sz, x, y, z, mat, parent) => { const m = new TH.Mesh(new TH.BoxGeometry(sx, sy, sz), mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; (parent ?? S.scene).add(m); return m; };
          const boxes = (sx, sy, sz, list, mat, parent) => { const im = new TH.InstancedMesh(new TH.BoxGeometry(sx, sy, sz), mat, list.length); list.forEach((q, i) => { mx.makeRotationZ(q[3] ?? 0).setPosition(q[0], q[1], q[2]); im.setMatrixAt(i, mx); }); im.castShadow = true; im.receiveShadow = true; (parent ?? S.scene).add(im); return im; };
          const cyl = (r, h, x, y, z, mat, parent, ax = 'z', seg = 40) => { const g = new TH.CylinderGeometry(r, r, h, seg); if (ax === 'z') g.rotateX(PI / 2); if (ax === 'x') g.rotateZ(PI / 2); const m = new TH.Mesh(g, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; (parent ?? S.scene).add(m); return m; };
          // ----- the site: a slab of ground with a raft foundation; everything on it is lower than the lowest load -----
          const X0 = -20, X1 = 62, Yh = 15.5, rr = 3, shp = new TH.Shape(); shp.moveTo(X0 + rr, -Yh); shp.lineTo(X1 - rr, -Yh); shp.absarc(X1 - rr, -Yh + rr, rr, -PI / 2, 0); shp.lineTo(X1, Yh - rr); shp.absarc(X1 - rr, Yh - rr, rr, 0, PI / 2); shp.lineTo(X0 + rr, Yh); shp.absarc(X0 + rr, Yh - rr, rr, PI / 2, PI); shp.lineTo(X0, -Yh + rr); shp.absarc(X0 + rr, -Yh + rr, rr, PI, 1.5 * PI);
          const fb = S.noise.fbm3, tex = S.canvasTexture(720, 336, (u, w) => {
            const x = u * 82, y = w * 31, n = fb(x * 0.16, y * 0.16, 1.7, 5), f = fb(x * 1.4, y * 1.4, 5.1, 4), track = Math.exp(-Math.pow((y - 26 - 1.6 * Math.sin(x * 0.07)) / 2.6, 2)), rut = track * (0.5 + 0.5 * Math.cos((y - 26 - 1.6 * Math.sin(x * 0.07)) * 3.2)), k = 0.82 + 0.3 * (n - 0.5) + 0.34 * (f - 0.5) - 0.14 * rut + 0.05 * track;
            return [188 * k, 174 * k, 150 * k];
          });
          const gmat = S.mat('#ffffff', { rough: 1, coat: 0, map: tex }), geoG = new TH.ExtrudeGeometry(shp, { depth: 1.5, bevelEnabled: false, curveSegments: 10 });
          const base = new TH.Mesh(geoG, Mt.earth); base.position.z = -1.52; base.castShadow = true; S.add(base);
          const geoT = new TH.ShapeGeometry(shp, 10); { const uv = geoT.attributes.uv, p = geoT.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) - X0) / (X1 - X0), (p.getY(i) + Yh) / (2 * Yh)); } const ground = new TH.Mesh(geoT, gmat); ground.receiveShadow = true; S.add(ground);
          box(8, 8, 0.45, 0, 0, 0.1, Mt.conc); boxes(0.5, 0.5, 0.5, [[-0.9, -0.9, 0.5], [0.9, -0.9, 0.5], [0.9, 0.9, 0.5], [-0.9, 0.9, 0.5]], Mt.dark);
          box(36, 17, 0.28, 34, 3.4, 0.1, Mt.conc);
          const cols = []; for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) cols.push([18.4 + i * 5.2, -3.4 + j * 4.5]);
          boxes(0.6, 0.6, 0.35, cols.map(([x, y]) => [x, y, 0.4]), Mt.conc); tubes(cols.flatMap(([x, y]) => [[-0.2, -0.2], [0.2, -0.2], [0.2, 0.2], [-0.2, 0.2]].map(([a, b]) => [[x + a, y + b, 0.5], [x + a, y + b, 1.02], 0.028])), Mt.rebar);
          boxes(1.1, 0.95, 0.85, [[-14.5, -8, 0.42], [-13.1, -8, 0.42], [-11.7, -8, 0.42], [-14.5, -9.3, 0.42], [-13.1, -9.3, 0.42], [-8.4, -10.6, 0.42, 0.2]], Mt.brick); boxes(5, 0.22, 0.12, L.seq(18, (i) => [-13 + 0.04 * (i % 3), 8 + (i % 6) * 0.26, 0.08 + Math.floor(i / 6) * 0.14]), Mt.timber);
          tubes(L.seq(24, (i) => { const y = -10.6 + (i % 8) * 0.13, z = 0.1 + Math.floor(i / 8) * 0.12; return [[6, y, z], [17.5, y + 0.05, z], 0.05]; }), Mt.rebar); boxes(0.25, 1.4, 0.1, [[8, -10.2, 0.03], [12, -10.2, 0.03], [16, -10.2, 0.03]], Mt.timber);
          { const a = [], b = []; const row = (n, f) => { for (let i = 0; i < n; i++) { const q = f(i); if (q) (i % 2 ? a : b).push(q); } }, nx = Math.floor((X1 - X0 - 6) / 3.05), ny = Math.floor((2 * Yh - 6) / 3.05), gx = (X0 + X1 - nx * 3.05 + 3.05) / 2, gy = (3.05 - ny * 3.05) / 2; row(nx, (i) => [gx + i * 3.05, Yh - 0.8, 0.42, 0]); row(nx, (i) => (i > 14 && i < 18 ? null : [gx + i * 3.05, -Yh + 0.8, 0.42, 0])); for (const x of [X0 + 0.8, X1 - 0.8]) row(ny, (i) => [x, gy + i * 3.05, 0.42, PI / 2]); boxes(2.95, 0.36, 0.84, a, Mt.white); boxes(2.95, 0.36, 0.84, b, Mt.red); }
          // ----- mast: four chords, a zigzag brace on every face, horizontals at the nodes, bolted section joints -----
          const a = CR.a / 2, chords = [], brace = [], joints = [], cornersAt = [[-a, -a], [a, -a], [a, a], [-a, a]];
          cornersAt.forEach(([x, y]) => chords.push([[x, y, 0.3], [x, y, Hm], 0.085]));
          const nb = Math.floor((Hm - 0.3) / CR.bay);
          for (let k = 0; k <= nb; k++) { const z0 = 0.3 + k * CR.bay, z1 = Math.min(Hm, z0 + CR.bay); for (let f = 0; f < 4; f++) { const P = cornersAt[f], Q = cornersAt[(f + 1) % 4]; brace.push([[P[0], P[1], z0], [Q[0], Q[1], z0], 0.042]); if (k < nb) brace.push(k % 2 ? [[P[0], P[1], z0], [Q[0], Q[1], z1], 0.045] : [[Q[0], Q[1], z0], [P[0], P[1], z1], 0.045]); } if (k % 3 === 0 && k) cornersAt.forEach(([x, y]) => joints.push([x, y, z0])); }
          beams(chords, Mt.paint); tubes(brace, Mt.paint); boxes(0.25, 0.25, 0.5, joints, Mt.paint);
          const ladder = []; for (let z = 0.6; z < Hm; z += 0.3) ladder.push([[-0.62, 0.1, z], [-0.62, 0.5, z], 0.013]); for (const y of [0.1, 0.5]) ladder.push([[-0.62, y, 0.3], [-0.62, y, Hm], 0.022]); tubes(ladder, Mt.steel);
          boxes(1.45, 1.45, 0.05, L.seq(6, (i) => [0.08, -0.08, 6 + i * 5.4 + 0.4]), Mt.grate);
          // ----- slewing unit: fixed support, ring with its drives, and the turntable that carries everything above -----
          { const g = new TH.CylinderGeometry(1.62, 1.28, 0.75, 4, 1).rotateY(PI / 4).rotateX(PI / 2), m = new TH.Mesh(g.toNonIndexed(), Mt.paint); m.geometry.computeVertexNormals(); m.position.z = Hm + 0.1; m.castShadow = true; S.add(m); }
          boxes(3.7, 0.9, 0.06, [[0, -1.75, Hm - 0.02], [0, 1.75, Hm - 0.02]], Mt.grate); { const rl = []; for (const y of [-2.18, 2.18]) { for (const x of [-1.8, -0.6, 0.6, 1.8]) rl.push([[x, y, Hm], [x, y, Hm + 1.05], 0.022]); for (const z of [0.55, 1.05]) rl.push([[-1.8, y, Hm + z], [1.8, y, Hm + z], 0.022]); } tubes(rl, Mt.white); }
          cyl(1.18, 0.3, 0, 0, Hm + 0.62, Mt.dark, null, 'z', 72);
          st.up = new TH.Group(); S.add(st.up); const U = st.up;
          cyl(1.24, 0.16, 0, 0, Hm + 0.84, Mt.steel, U, 'z', 72); box(2.5, 2.5, 0.34, 0, 0, Hm + 1.08, Mt.paint, U); for (const y of [-0.92, 0.92]) { cyl(0.2, 0.7, -0.85, y, Hm + 1.55, Mt.dark, U); }
          const jm = [], jb = [], HT = H + 2.35;
          // the turntable's tower head: four posts from the platform to the level of the jib's top chord
          for (const x of [-1.05, 1.05]) for (const y of [-0.6, 0.6]) jm.push([[x, y * 1.5, Hm + 1.2], [x, y, HT], 0.095]);
          for (const y of [-0.6, 0.6]) { jm.push([[-1.05, y, HT], [1.05, y, HT], 0.08]); jb.push([[-1.05, y * 1.2, H], [1.05, y, HT], 0.05], [[-1.05, y * 1.5, Hm + 1.2], [1.05, y * 1.2, H], 0.05]); } jb.push([[-1.05, -0.6, HT], [1.05, 0.6, HT], 0.045]); for (const x of [-1.05, 1.05]) { jm.push([[x, -0.6, HT], [x, 0.6, HT], 0.07]); jb.push([[x, -0.8, H - 0.4], [x, 0.6, HT], 0.045]); }
          // jib, 1.2 m wide: 2.35 m deep to 28 m, then 1.7 m, in 10 m sections joined by pins
          const topZ = (x) => H + (x < 1.2 ? 2.35 : x < 27.5 ? 2.35 : x < 32.5 ? lerp(2.35, 1.7, (x - 27.5) / 5) : x < 55 ? 1.7 : lerp(1.7, 0.75, (x - 55) / 5));
          const x0J = 1.05, pin = []; let kk = 0;
          for (let x = x0J; x < CR.jib - 1e-6; x += 2.45625, kk++) {
            const x1 = Math.min(CR.jib, x + 2.45625), xm = (x + x1) / 2;
            for (const y of [-0.6, 0.6]) { jm.push([[x, y, H], [x1, y, H], 0.07]); jb.push([[x, y, H], [xm, 0, topZ(xm)], 0.042], [[xm, 0, topZ(xm)], [x1, y, H], 0.042]); }
            if (kk) jm.push([[x - 1.228, 0, topZ(x - 1.228)], [xm, 0, topZ(xm)], 0.075]);
            jb.push([[x, -0.6, H], [x, 0.6, H], 0.036], [[x, kk % 2 ? -0.6 : 0.6, H], [x1, kk % 2 ? 0.6 : -0.6, H], 0.03]);
            if (kk && kk % 4 === 0) pin.push([x, -0.6, H], [x, 0.6, H]), pin.push([x - 1.228 + 0.6, 0, topZ(x - 0.6)]);
          }
          { const xm = x0J + 1.228; for (const y of [-0.6, 0.6]) jm.push([[1.05, y, HT], [xm, 0, topZ(xm)], 0.06]); const xl = CR.jib - 1.228; for (const y of [-0.6, 0.6]) jb.push([[xl, 0, topZ(xl)], [CR.jib, y, H], 0.05]); jm.push([[CR.jib, -0.62, H], [CR.jib, 0.62, H], 0.07]); }
          boxes(0.36, 0.2, 0.22, pin, Mt.dark, U); { const s = cyl(0.12, 0.2, CR.jib - 0.3, 0, H + 0.95, Mt.red, U, 'z', 20); s.castShadow = false; }
          // counter-jib: two I-beams tied back to the tower head, deck, railings, hoist winch and switchgear
          for (const y of [-0.95, 0.95]) { jb.push([[-1.05, y * 0.63, HT], [-10.2, y, H + 0.12], 0.045]); }
          tubes(jb, Mt.paint, U); beams(jm, Mt.paint, U);
          for (const y of [-0.95, 0.95]) { box(CR.cj - 0.9, 0.05, 0.36, -(CR.cj + 0.9) / 2, y, H, Mt.paint, U); for (const z of [-0.18, 0.18]) box(CR.cj - 0.9, 0.2, 0.035, -(CR.cj + 0.9) / 2, y, H + z, Mt.paint, U); }
          boxes(0.12, 1.85, 0.2, L.seq(8, (i) => [-1.6 - i * 2.15, 0, H]), Mt.paint, U); box(9.6, 1.85, 0.05, -5.9, 0, H + 0.23, Mt.grate, U); boxes(15.4, 0.62, 0.05, [[-9.1, -1.38, H + 0.2], [-9.1, 1.38, H + 0.2]], Mt.grate, U);
          { const rl = []; for (const y of [-1.68, 1.68]) { for (let x = -1.5; x >= -16.9; x -= 1.54) rl.push([[x, y, H + 0.2], [x, y, H + 1.3], 0.024]); for (const z of [0.75, 1.3]) rl.push([[-1.5, y, H + z], [-16.9, y, H + z], 0.024]); } for (const z of [0.75, 1.3]) rl.push([[-16.9, -1.68, H + z], [-16.9, 1.68, H + z], 0.024]); tubes(rl, Mt.white, U); }
          const zW = H + 0.92; cyl(0.4, 1.15, -7.4, 0, zW, Mt.rope, U, 'y', 48).castShadow = true; for (const y of [-0.6, 0.6]) cyl(0.58, 0.06, -7.4, y, zW, Mt.paint, U, 'y', 48); boxes(1.3, 0.1, 0.75, [[-7.4, -0.72, H + 0.6], [-7.4, 0.72, H + 0.6]], Mt.dark, U); cyl(0.3, 0.8, -8.55, -0.35, H + 0.62, Mt.steel, U, 'y', 36); box(0.7, 0.5, 0.6, -8.0, 0.35, H + 0.56, Mt.dark, U);
          { const g = new TH.TorusGeometry(0.405, 0.016, 6, 40), im = new TH.InstancedMesh(g, Mt.steel, 26); for (let i = 0; i < 26; i++) { mx.makeRotationX(PI / 2).setPosition(-7.4, -0.52 + i * 0.0416, zW); im.setMatrixAt(i, mx); } im.castShadow = false; U.add(im); }
          box(1.9, 1.05, 1.75, -4.2, 0.2, H + 1.13, Mt.white, U); boxes(0.02, 0.9, 1.5, [[-3.24, 0.2, H + 1.13]], Mt.grate, U);
          // cab: glazed on five sides, hung beside the jib so that the driver sees the hook
          { const cp = [[0, 0], [1.75, 0], [2.2, 0.75], [2.05, 2.3], [0, 2.3]], ext = (pts, w, y, mat) => { const s = new TH.Shape(pts.map(([x, z]) => new TH.Vector2(x, z))), m = new TH.Mesh(new TH.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }).rotateX(PI / 2), mat); m.position.set(1.0, y, H - 2.2); m.castShadow = true; m.receiveShadow = true; U.add(m); return m; };
            ext(cp, 1.5, -1.3, Mt.white); const gl = [[0.75, 1.0], [2.02, 1.0], [1.96, 2.08], [0.75, 2.08]]; ext(gl, 0.03, -2.785, Mt.glass); ext(gl, 0.03, -1.285, Mt.glass);
            const pane = (p, q, w, m) => { const d = [q[0] - p[0], q[1] - p[1]], l = Math.hypot(...d), b = new TH.Mesh(new TH.BoxGeometry(l, w, 0.03), m); b.position.set(1.0 + (p[0] + q[0]) / 2 + (d[1] / l) * 0.012, -2.05, H - 2.2 + (p[1] + q[1]) / 2 - (d[0] / l) * 0.012); b.rotation.y = -Math.atan2(d[1], d[0]); U.add(b); }; pane([1.82, 0.12], [2.17, 0.7], 1.3, Mt.glass); pane([2.19, 0.84], [2.07, 2.18], 1.34, Mt.glass);
            box(2.3, 1.7, 0.08, 2.05, -2.05, H + 0.15, Mt.paint, U); box(1.2, 1.3, 0.12, 1.2, -1.55, H - 2.27, Mt.paint, U); jm.length = 0; tubes([[[1.0, -0.9, Hm + 1.2], [1.0, -2.0, Hm + 0.35], 0.06]], Mt.paint, U); }
          // counterweight blocks, 2.5 t each: 2.2 x 2.0 x 0.235 m of concrete, hung between the beams (the number follows the slider)
          st.blocks = new TH.InstancedMesh(new TH.BoxGeometry(0.225, 2.2, 2.0), Mt.cw, 12); st.blocks.castShadow = true; st.blocks.receiveShadow = true; U.add(st.blocks); st.lugs = new TH.InstancedMesh(new TH.BoxGeometry(0.06, 0.12, 0.4), Mt.dark, 24); U.add(st.lugs);
          // ----- trolley, hoist rope (two falls), hook block, slings and the load -----
          st.tr = new TH.Group(); U.add(st.tr); const wh = [], z0 = H - 0.16;
          boxes(1.75, 0.1, 0.24, [[0, -0.78, z0], [0, 0.78, z0]], Mt.dark, st.tr); boxes(0.12, 1.5, 0.2, [[-0.8, 0, z0 - 0.08], [0.8, 0, z0 - 0.08], [0, 0, z0 - 0.08]], Mt.dark, st.tr);
          for (const x of [-0.62, 0.62]) for (const y of [-0.69, 0.69]) wh.push(cyl(0.13, 0.08, x, y, H + 0.02, Mt.steel, st.tr, 'y', 28)); boxes(1.3, 0.03, 0.4, [[0, -0.09, z0 - 0.3], [0, 0.09, z0 - 0.3]], Mt.paint, st.tr); for (const x of [-0.46, 0.46]) cyl(0.16, 0.1, x, 0, z0 - 0.32, Mt.steel, st.tr, 'y', 32); box(1.1, 0.75, 0.05, -1.35, -0.95, z0 - 0.35, Mt.grate, st.tr);
          st.ropes = [0, 1, 2, 3, 4].map(() => { const m = new TH.Mesh(new TH.CylinderGeometry(0.04, 0.04, 1, 8), Mt.rope); m.castShadow = true; U.add(m); return m; });
          st.hook = new TH.Group(); U.add(st.hook);
          { const s = new TH.Shape(); s.moveTo(-0.17, -0.05); s.lineTo(0.17, -0.05); s.lineTo(0.38, 0.42); s.absarc(0, 0.55, 0.4, -0.3, PI + 0.3); s.closePath(); for (const y of [-0.12, 0.17]) { const m = new TH.Mesh(new TH.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false, curveSegments: 24 }).rotateX(PI / 2), Mt.paint); m.position.y = y; m.castShadow = true; st.hook.add(m); } cyl(0.3, 0.12, 0, 0, 0.55, Mt.steel, st.hook, 'y', 40); cyl(0.05, 0.5, 0, 0, 0.55, Mt.dark, st.hook, 'y', 20); boxes(0.5, 0.3, 0.1, [[0, 0, 0.1]], Mt.dark, st.hook); cyl(0.06, 0.24, 0, 0, -0.1, Mt.steel, st.hook); }
          const hk = new TH.Mesh(new TH.TorusGeometry(0.15, 0.05, 14, 40, 1.45 * PI).rotateZ(0.52 * PI + 0.0).rotateX(PI / 2), Mt.steel); hk.position.set(0, 0, -0.33); hk.castShadow = true; st.hook.add(hk);
          st.slings = [0, 1, 2, 3].map(() => { const m = new TH.Mesh(new TH.CylinderGeometry(0.03, 0.03, 1, 6), Mt.rope); m.castShadow = true; st.hook.add(m); return m; });
          st.load = new TH.Group(); st.hook.add(st.load); st.slab = box(LOAD[0], LOAD[1], 1, 0, 0, 0, Mt.load, st.load); st.batt = boxes(0.12, LOAD[1] - 0.1, 0.1, [[-0.75, 0, 0], [0.75, 0, 0]], Mt.timber, st.load);
          // handles: trolley along the jib, hook up and down
          st.hT = S.handle([20, 0, H + 3], { c: 'hl', r: phone ? 1.0 : 0.62, plane: [[0, 0, 1], [0, 0, H + 3]], onDrag: (p) => {
            const s = st.v.sl * DEG, r = clamp(Math.round((p.x * Math.cos(s) + p.y * Math.sin(s)) * 2) / 2, CR.rMin, CR.jib); st.ctx.set('r', r); return [r * Math.cos(s), r * Math.sin(s), H + 3.1];
          } });
          st.hH = S.handle([20, 0, 14], { c: 'hl', r: phone ? 1.0 : 0.62, facing: true, onDrag: (p) => {
            const s = st.v.sl * DEG, hh = clamp(Math.round((p.z - 0.4) * 2) / 2, 4, 40), q = st.v.r + 1.7; st.ctx.set('h', hh); return [q * Math.cos(s), q * Math.sin(s), hh + 0.4];
          } });
          const o = { small: true }; st.lab = { cw: S.label(T('counterweight', 'カウンターウェイト'), [0, 0, 0], { ...o, align: 'middle', to: [0, 0, 0] }), mast: S.label(T('lattice mast', 'ラチスマスト'), [-14, 0, 21], { ...o, align: 'middle', to: [-a, -a, 19] }), jib: S.label(T('jib', 'ジブ'), [0, 0, 0], { ...o, to: [0, 0, 0] }),
            cab: S.label(T('cab', '運転室'), [0, 0, 0], { ...o, to: [0, 0, 0] }), tr: S.label(T('trolley', 'トロリー'), [0, 0, 0], { ...o, to: [0, 0, 0] }), hook: S.label(T('hook block', 'フックブロック'), [0, 0, 0], { ...o, to: [0, 0, 0] }) };
          // the shadow map is drawn again only when something moves (and while the first frames settle)
          let nf = 0; S.animate(() => { if (S.key?.shadow) S.key.shadow.needsUpdate = true; return ++nf < 60; });
          if (phone) { st.lab.cab.show(false); st.lab.jib.show(false); st.lab.hook.show(false); }
        },
        update(S) {
          const TH = S.THREE, vv = st.v, s = vv.sl * DEG, H = CR.ring, r = vv.r, hz = vv.h, lh = loadH(vv.m), Q = (x, z, y = 0) => [x * Math.cos(s) - y * Math.sin(s), x * Math.sin(s) + y * Math.cos(s), z];
          st.up.rotation.z = s;
          const n = nBlocks(vv.cw), mx = new TH.Matrix4();
          for (let i = 0; i < n; i++) { const x = -CR.xCw + (i - (n - 1) / 2) * 0.245; mx.makeTranslation(x, 0, H - 1.32); st.blocks.setMatrixAt(i, mx); for (const k of [0, 1]) { mx.makeTranslation(x, k ? 0.72 : -0.72, H - 0.14); st.lugs.setMatrixAt(2 * i + k, mx); } }
          st.blocks.count = n; st.lugs.count = 2 * n; st.blocks.instanceMatrix.needsUpdate = st.lugs.instanceMatrix.needsUpdate = true; st.blocks.computeBoundingSphere?.();
          st.tr.position.set(r, 0, 0); st.hook.position.set(r, 0, hz);
          const setRod = (m, a, b) => { const A = new TH.Vector3(...a), d = new TH.Vector3(...b).sub(A), l = d.length(); m.position.copy(A).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new TH.Vector3(0, 1, 0), d.normalize()); m.scale.set(1, Math.max(l, 1e-3), 1); };
          const zs = H - 0.48;
          setRod(st.ropes[0], [r - 0.3, 0, zs], [r - 0.3, 0, hz + 0.55]); setRod(st.ropes[1], [r + 0.3, 0, zs], [r + 0.3, 0, hz + 0.55]);
          setRod(st.ropes[2], [-7.4, 0, H + 1.32], [1.1, 0, H + 0.35]); setRod(st.ropes[3], [1.1, 0, H + 0.35], [r - 0.46, 0, H - 0.32]); setRod(st.ropes[4], [r + 0.46, 0, H - 0.32], [CR.jib, 0, H - 0.05]);
          const has = vv.m > 0; st.load.visible = has; st.slings.forEach((m) => { m.visible = has; });
          if (has) {
            const zt = -SLING, X = LOAD[0] / 2 - 0.15, Y = LOAD[1] / 2 - 0.15; st.load.position.set(0, 0, zt); st.slab.scale.set(1, 1, lh); st.slab.position.set(0, 0, -lh / 2); st.batt.position.set(0, 0, -lh - 0.05);
            [[-X, -Y], [X, -Y], [X, Y], [-X, Y]].forEach(([x, y], i) => setRod(st.slings[i], [0, 0, -0.46], [x, y, zt]));
          }
          st.hT.at(Q(r, H + 3.1)); st.hH.at(Q(r + 1.7, hz + 0.4));
          const L1 = st.lab; L1.cw.set(Q(-CR.xCw - (phone ? 3 : 1), H + (phone ? 7 : -7.5))); L1.cw.point(Q(-CR.xCw, H + (phone ? -1.2 : -2.3))); L1.jib.set(Q(45, H + 6)); L1.jib.point(Q(44, H + 1.7)); L1.cab.set(Q(5.5, H - 5.5, -2)); L1.cab.point(Q(3.1, H - 1.4, -2.7));
          const near = Math.abs(r - 44) < 7; L1.jib.set(Q(near ? 30 : 45, H + 6)); L1.jib.point(Q(near ? 29 : 44, H + 1.7)); L1.tr.set(Q(r + 1.6, H + 5.4)); L1.tr.point(Q(r + 0.5, H - 0.2, -0.8)); L1.hook.set(Q(r + 4.4, hz + 2.6)); L1.hook.point(Q(r + 0.3, hz + 0.7));
          if (S.key?.shadow) S.key.shadow.needsUpdate = true;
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
      L.h('p', 'lab-cap', c1, T(tx`The trolley carries the load ${DIST} m along the jib, seen from the side at true scale. ${zv ? 'Shaped: every speed change is split into two halves, the second half a pendulum half-period later, so the swing the first half starts is cancelled by the second.' : 'Unshaped: the trolley ramps straight up to speed and back down, and the hook is left swinging.'} Faint ropes show the move at equal intervals of time, the curve is the hook's path, and the dashed load is the other move at the same moment. Drag the gold point to change the rope length.`, tx`トロリーが荷をジブに沿って ${DIST} m 運ぶ様子を、実寸の側面図で示しています。${zv ? '入力整形あり：速度の変化をすべて 2 つの半分に分け、後半を振り子の半周期だけ遅らせます。前半が始めた揺れを、後半が打ち消します。' : '入力整形なし：トロリーはまっすぐ加速して減速し、フックは揺れたまま残ります。'}薄いロープは等しい時間間隔での位置、曲線はフックの軌跡、破線の荷は同じ瞬間のもう一方の動かし方です。金色の点をドラッグすると、ロープの長さが変わります。`));
      const f = L.fig(c1, { x: [-4.5, DIST + 5.5], y: [-l - 4, 3.6], equal: true, axes: false, grid: false, maxH: 460 });
      { const y0 = 0.35, y1 = 2.1, n = 13, dx = (DIST + 9) / n; f.seg([-4.5, y0], [DIST + 4.5, y0], { c: 'ink', w: 2, layer: 'under' }); f.seg([-4.5, y1], [DIST + 4.5, y1], { c: 'ink', w: 2, layer: 'under' }); f.line(L.seq(2 * n + 1, (i) => [-4.5 + (i * dx) / 2, i % 2 ? y1 : y0]), { c: 'muted', w: 1, layer: 'under' }); }
      const col = zv ? 'c1' : 'c2', oth = zv ? 'c2' : 'c1', S1 = zv ? A : B;
      f.seg([0, -l - 2.6], [0, 0.2], { c: 'muted', dash: '3 4', w: 1, layer: 'under' }); f.seg([DIST, -l - 2.6], [DIST, 0.2], { c: 'muted', dash: '3 4', w: 1, layer: 'under' });
      f.text(0, 2.75, T('start', '出発'), { small: true, layer: 'main' }); f.text(DIST, 2.75, T('stop', '停止'), { small: true, layer: 'main' });
      // the rope at equal intervals of time, like a strobe photograph
      { const step = S0.tMove / 14; for (let i = 0; i <= 14; i++) { const q = S0.out[Math.min(S0.out.length - 1, Math.round((i * step) / (S0.out[1].t - S0.out[0].t)))]; f.seg([q.x, 0], [q.hook, -l * Math.cos(q.th)], { c: col, w: 1, op: 0.28, layer: 'under' }); f.dot(q.hook, -l * Math.cos(q.th), { c: col, r: 2.2, op: 0.4, layer: 'main' }); } }
      f.line(S0.out.map((q) => [q.hook, -l * Math.cos(q.th)]), { c: col, w: 1.6, op: 0.8, layer: 'main' });
      const at = (Sx, t) => Sx.out[Math.min(Sx.out.length - 1, Math.round(t / (Sx.out[1].t - Sx.out[0].t)))];
      const draw = (q, c, main) => {
        const hx = q.hook, hy = -l * Math.cos(q.th), o = main ? 1 : 0.5, ly = 'over';
        if (main) { f.rect(q.x - 0.9, -0.25, 1.8, 0.5, { c: 'ink', fill: 'ink', fo: 0.75, w: 1, layer: ly }); for (const d of [-0.55, 0.55]) f.dot(q.x + d, 0.32, { c: 'ink', r: 2.4, layer: ly }); }
        f.seg([q.x, -0.25], [hx, hy], { c: main ? 'ink' : c, w: main ? 1.6 : 1.2, dash: main ? undefined : '4 3', op: o, layer: ly });
        f.poly([[hx - 0.32, hy], [hx + 0.32, hy], [hx + 0.2, hy - 0.62], [hx - 0.2, hy - 0.62]], { c: main ? 'ink' : c, fill: main ? 'hl' : c, fo: main ? 0.95 : 0.3, w: 1, op: o, layer: ly });
        for (const d of [-0.95, 0.95]) f.seg([hx, hy - 0.62], [hx + d, hy - 1.7], { c: main ? 'ink' : c, w: 0.9, op: o, layer: ly });
        f.rect(hx - 1.1, hy - 2.55, 2.2, 0.85, { c: main ? 'ink' : c, fill: main ? 'muted' : c, fo: main ? 0.6 : 0.15, w: 1, op: o, layer: ly });
      };
      const cursor = { g1: null, g2: null };
      const frame = (t) => { f.clear('over'); draw(at(S1, t), oth, false); const q = at(S0, t); draw(q, col, true); for (const g of [cursor.g1, cursor.g2]) if (g) { g.clear('over'); g.vline(t, { c: 'hl', w: 1.6, dash: null, layer: 'over' }); } return q; };
      f.seg([DIST + 3.4, 0], [DIST + 3.4, -l], { c: 'hl', w: 1.4, layer: 'under' }); for (const y of [0, -l]) f.seg([DIST + 2.9, y], [DIST + 3.9, y], { c: 'hl', w: 1.4, layer: 'under' }); f.text(DIST + 3.4, -l / 2, tx`\(\ell\)`, { anchor: 'start', dx: 7, layer: 'main' });
      f.handle(DIST + 3.4, -l, { c: 'hl', axis: 'y', bounds: [DIST + 3.4, DIST + 3.4, -60, -5], label: tx`\(\ell\)`, onDrag: (x, y) => ctx.set('L', clamp(Math.round(-y), 5, 60)) });
      L.h('p', 'lab-cap', c2, T(tx`Trolley speed (top) and the hook's sideways offset from the trolley, \(\ell\sin\theta\) (bottom), for both moves. The shaped move takes half a period longer, \(T/2=${fmt(Tp / 2, 1)}\) s, and leaves no swing.`, tx`両方の動かし方について、トロリーの速度（上）と、フックのトロリーからの横のずれ \(\ell\sin\theta\)（下）を示しています。入力整形した動かし方は半周期 \(T/2=${fmt(Tp / 2, 1)}\) s だけ長くかかりますが、揺れが残りません。`));
      const g1 = L.fig(c2, { x: [0, tEnd], y: [0, v.v * 1.3], aspect: 0.36, maxH: 170, xlabel: '', ylabel: tx`\(v\) (m/s)` }); cursor.g1 = g1;
      g1.line(A.out.map((q) => [q.t, q.v]), { c: 'c2', w: 2, dash: '6 4' }); g1.line(B.out.map((q) => [q.t, q.v]), { c: 'c1', w: 2.4 });
      const amax = Math.max(0.5, ...A.out.map((q) => Math.abs(l * Math.sin(q.th))), ...B.out.map((q) => Math.abs(l * Math.sin(q.th)))) * 1.15;
      const g2 = L.fig(c2, { x: [0, tEnd], y: [-amax, amax], aspect: 0.5, maxH: 230, xlabel: T(tx`time \(t\) (s)`, tx`時間 \(t\)（s）`), ylabel: tx`\(\ell\sin\theta\) (m)` }); cursor.g2 = g2;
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
      // the still picture: both moves over, at the widest swing of the unshaped one
      const still = A.out.filter((q) => q.t > Math.max(A.tMove, B.tMove)).reduce((p, q) => (Math.abs(q.th) > Math.abs(p.th) ? q : p)).t;
      ctx.state.anim = L.animator(ctx.host, (dt, t, lab) => { const q = frame(t > 1e5 ? still : clamp(t / 9, 0, 1) * tEnd); lab.textContent = `t = ${fmt(q.t, 1)} s`; return t < 9; }, { autoplay: false, once: true, initialT: 1e6, duration: 9 });
    },
  };

  /* ================= 3. why the mast stands ================= */
  D['crane-mast'] = {
    render(ctx, v) {
      const H = v.H, oos = Math.round(v.mode) === 1, z = clamp(v.z, 0, H - 0.5), R = mast(z, v.U, H, v.Mc, oos), Rb = mast(0, v.U, H, v.Mc, oos);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`The mast with the wind blowing from the left, its speed growing with height. ${oos ? 'Out of service the slew brake is released and the jib turns downwind like a weathervane: the wind sees it end on, and its push now works against the backward lean of the empty crane.' : 'In service the worst case is the jib broadside to the wind. The wind bends the mast to the right and the crane’s own moment bends it towards the jib, and one corner takes both.'} The small plan gives the force in each corner chord in kN (orange compressed, blue stretched). Drag the gold point up and down the mast.`, tx`左から風が吹いているマストで、風速は高さとともに増します。${oos ? '休止中は旋回ブレーキを解放し、ジブは風見鶏のように風下を向きます。風はジブの端に当たり、その押す力は、空のクレーンが後ろへ傾こうとするモーメントに逆らってはたらきます。' : '作業中の最悪の場合は、ジブが風に対して横を向いているときです。風はマストを右へ、クレーン自身のモーメントはジブの側へ曲げ、その両方を 1 本の隅の主柱が引き受けます。'}小さな平面図は、四隅の主柱の力を kN で示します（オレンジは圧縮、青は引張）。金色の点をマストに沿って上下にドラッグしてください。`));
      const f = L.fig(c1, { x: [-22, 30], y: [-2, Math.max(54, H + 9)], equal: true, axes: false, grid: false, maxH: 520 });
      f.rect(-5, -1.6, 10, 1.6, { c: 'ink', fill: 'muted', fo: 0.4, w: 1 }); f.hline(0, { c: 'muted', w: 1 });
      const a = CR.a;
      for (const x of [-a / 2, a / 2]) f.seg([x, 0], [x, H], { c: 'ink', w: 2 });
      for (let zz = 0; zz < H - 0.1; zz += 2 * CR.bay) { f.seg([-a / 2, zz], [a / 2, Math.min(H, zz + CR.bay)], { c: 'ink', w: 0.8 }); f.seg([a / 2, zz + CR.bay], [-a / 2, Math.min(H, zz + 2 * CR.bay)], { c: 'ink', w: 0.8 }); }
      // the forces in the four corners: wind along x, the jib along x (out of service) or towards the viewer (in service)
      const corner = (sx, sy) => (oos ? R.W / 4 + (sx * R.Mtot) / (2 * a) : R.W / 4 + (sx * R.Mw) / (2 * a) + (-sy * R.Mc) / (2 * a));
      f.rect(-1.3, H, 2.6, 2, { c: 'ink', fill: 'muted', fo: 0.6, w: 1 });
      if (oos) {
        f.seg([1.2, H + 2.5], [30, H + 2.5], { c: 'ink', w: 1.8 }); f.seg([1.2, H + 4.6], [30, H + 4.6], { c: 'ink', w: 1.5 }); f.line(L.seq(24, (i) => [1.2 + i * 1.25, i % 2 ? H + 4.6 : H + 2.5]), { c: 'ink', w: 0.7 }); f.text(29.5, H + 6.2, T('the jib points downwind →', 'ジブは風下を向く →'), { small: true, anchor: 'end', layer: 'main' });
        f.seg([-1.2, H + 2.5], [-17, H + 2.5], { c: 'ink', w: 2.6 }); f.rect(-14.5, H + 0.3, 4, 2, { c: 'ink', fill: 'muted', fo: 0.8, w: 1 });
      } else {
        f.poly([[-0.6, H + 2.4], [0.6, H + 2.4], [0, H + 4.7]], { c: 'ink', fill: 'plate', fo: 1, w: 1.6 }); f.rect(-2.9, H + 0.2, 1.5, 2.3, { c: 'ink', fill: 'muted', fo: 0.35, w: 1 }); f.rect(-1.1, H + 0.3, 2.2, 2, { c: 'ink', fill: 'muted', fo: 0.8, w: 1 });
        f.text(1.8, H + 4.2, T('jib, pointing at you', 'ジブ（手前を向く）'), { small: true, anchor: 'start', layer: 'main' });
      }
      // the section from above, with the force in each chord
      { const cx = 17.5, cy = Math.max(17, Math.min(H * 0.45, 24)), e = 4.2, fm = Math.max(...[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([p, q]) => Math.abs(corner(p, q))));
        f.text(cx, cy + 9.4, T(tx`section at \(z\), from above`, tx`高さ \(z\) の断面を上から見た図`), { small: true, layer: 'main' });
        f.poly([[cx - e, cy - e], [cx + e, cy - e], [cx + e, cy + e], [cx - e, cy + e]], { c: 'muted', fill: 'muted', fo: 0.06, w: 1.2 });
        if (oos) f.poly([[cx + 0.4, cy - 0.9], [cx + 12.4, cy - 0.9], [cx + 12.4, cy + 0.9], [cx + 0.4, cy + 0.9]], { c: 'muted', fill: 'muted', fo: 0.18, w: 0.8 }); else f.poly([[cx - 0.9, cy - 0.4], [cx - 0.9, cy - 11], [cx + 0.9, cy - 11], [cx + 0.9, cy - 0.4]], { c: 'muted', fill: 'muted', fo: 0.18, w: 0.8 });
        f.arrow([cx - 11, cy], [cx - e - 1.6, cy], { c: 'c3', w: 2.2 }); f.text(cx - 9, cy + 1.2, T('wind', '風'), { small: true, c: 'c3', layer: 'main' });
        for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const F = corner(sx, sy); f.dot(cx + sx * e, cy + sy * e, { c: F >= 0 ? 'c2' : 'c1', r: 3 + 8 * Math.sqrt(Math.abs(F) / fm), op: 0.9, layer: 'main' }); f.text(cx + sx * e, cy + sy * e, fmt(F / 1000, 0), { small: true, dx: sx * 14, dy: sy > 0 ? -9 : 17, anchor: sx > 0 ? 'start' : 'end', layer: 'main' }); }
      }
      const zs = L.seq(9, (i) => 3 + ((H - 3) * i) / 8), Umax = Math.max(1, v.U);
      for (const zz of zs) { const u = windAt(zz, v.U, H), Lr = (10 * u) / Math.max(25, Umax); if (Lr > 0.3) f.arrow([-6 - Lr, zz], [-6, zz], { c: 'c3', w: 1.6 }); }
      f.line(L.sample(1, H, 60, (zz) => [-6 - (10 * windAt(zz, v.U, H)) / Math.max(25, Umax), zz]), { c: 'c3', w: 1, op: 0.6 });
      f.text(-21, H + (oos ? 6.2 : 1.6), tx`\(U_H=${fmt(v.U, 1)}\) m/s`, { small: true, anchor: 'start', c: 'c3', layer: 'main' });
      f.seg([-a / 2 - 0.6, z], [a / 2 + 0.6, z], { c: 'hl', w: 2.2 });
      f.handle(a / 2 + 2.2, z, { c: 'hl', axis: 'y', bounds: [a / 2 + 2.2, a / 2 + 2.2, 0, H - 0.5], label: tx`\(z\)`, onDrag: (x, y) => ctx.set('z', clamp(Math.round(y * 2) / 2, 0, 60)) });
      L.h('p', 'lab-cap', c2, T(tx`Forces in the most and the least compressed corner chord against height. The weight above, \(W\), is shared equally by the four; the bending moment \(M\), the crane’s and the wind’s together, adds \(M/2a\) at one corner and takes it away at the opposite one, with \(a=1.8\) m.`, tx`最も圧縮される隅の主柱と、最も圧縮されない隅の主柱の力を、高さに対して描いています。上にある重さ \(W\) は 4 本が均等に分担し、クレーンと風を合わせた曲げモーメント \(M\) は、一つの隅に \(M/2a\) を加え、反対側の隅から同じだけ差し引きます（\(a=1.8\) m）。`));
      const prof = L.seq(61, (i) => { const zz = ((H - 0.5) * i) / 60, Q = mast(zz, v.U, H, v.Mc, oos); return { zz, lee: Q.lee / 1000, wind: Q.wind / 1000 }; });
      const fmax = Math.max(200, ...prof.map((q) => Math.abs(q.lee)), ...prof.map((q) => Math.abs(q.wind))) * 1.1;
      const g = L.fig(c2, { x: [-fmax, fmax], y: [0, 60], aspect: 0.95, maxH: 440, xlabel: T('force in a chord (kN), compression positive', '主柱の力（kN）、圧縮を正とする'), ylabel: tx`\(z\) (m)` });
      g.vline(0, { c: 'muted', w: 1 });
      const lim = (CR.fy * CR.chordA) / 1.5 / 1000; g.vline(lim, { c: 'c2', dash: '5 4', w: 1.3 }); if (lim < fmax) g.text(lim, 58, T('allowable', '許容値'), { small: true, anchor: 'end', dx: -4, layer: 'main' });
      g.line(prof.map((q) => [q.lee, q.zz]), { c: 'c2', w: 2.6 }); g.line(prof.map((q) => [q.wind, q.zz]), { c: 'c1', w: 2.6 });
      g.hline(z, { c: 'hl', dash: '3 3', w: 1 }); g.dot(R.lee / 1000, z, { c: 'hl', r: 5 }); g.dot(R.wind / 1000, z, { c: 'hl', r: 5 });
      L.legend(ctx.host, [{ c: 'c2', label: T('most compressed corner', '最も圧縮される隅') }, { c: 'c1', label: T('opposite corner', '反対側の隅') }, { c: 'c2', dash: true, label: T('allowable compression (yield / 1.5)', '許容圧縮力（降伏 / 1.5）') }]);
      ctx.readout([
        { k: T(tx`wind pressure at the jib \(q=\tfrac12\rho U^2\)`, tx`ジブ高さの風圧 \(q=\tfrac12\rho U^2\)`), v: tx`\(${fmt(R.q, 0)}\ \mathrm{Pa}\)` },
        { k: T('wind force on the crane above this section', 'この断面より上のクレーンにかかる風の力'), v: tx`\(${fmt(R.Fw / 1000, 1)}\ \mathrm{kN}\)` },
        { k: T(tx`moments at \(z\): crane, wind, total \(M\)`, tx`\(z\) でのモーメント：クレーン、風、合計 \(M\)`), v: tx`\(${fmt(R.Mc / 1000, 0)},\ ${fmt(R.Mw / 1000, 0)},\ ${fmt(R.M / 1000, 0)}\ \mathrm{kN\,m}\)` },
        { k: T(tx`chords: \(W/4\pm M/2a\)`, tx`主柱：\(W/4\pm M/2a\)`), v: tx`\(${fmt(R.lee / 1000, 0)},\ ${fmt(R.wind / 1000, 0)}\ \mathrm{kN}\)`, tone: R.lee / 1000 > lim ? 'warn' : 'key' },
        { k: T('stress in the most compressed chord', '最も圧縮される主柱の応力'), v: tx`\(${fmt(R.sigma / 1e6, 0)}\ \mathrm{MPa}\)` },
      ], oos
        ? T('Weathervaning is why a crane left free to slew survives storms that would topple it if its jib were locked broadside. Even so the foundation must hold the whole overturning moment at the base.', '旋回を自由にしたクレーンが、ジブを横向きに固定していたら倒れてしまうような嵐に耐えられるのは、この風見鶏の動きのためです。それでも、基礎は根元での転倒モーメント全体を支えなければなりません。')
        : T(tx`The moment grows towards the base, so the bottom sections carry the largest chord forces: at the base it is \(${fmt(Rb.M / 1000, 0)}\) kN m here. Cranes stop work at around 20 m/s at the jib because the wind on a broadside jib and its load soon rivals the load moment itself.`, tx`モーメントは根元に向かって大きくなるので、下の部分ほど主柱の力が大きくなります。ここでは根元で \(${fmt(Rb.M / 1000, 0)}\) kN m です。ジブ高さで風速が約 20 m/s になるとクレーンが作業を止めるのは、横向きのジブとその荷が受ける風が、すぐに荷のモーメントそのものに匹敵するようになるからです。`));
    },
  };
})();
