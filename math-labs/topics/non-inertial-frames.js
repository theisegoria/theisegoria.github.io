'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, clamp = L.clamp, tx = String.raw;
  const D = (window.LabDefs = window.LabDefs || {});
  const PI = Math.PI, TAU = 2 * PI, rad = (d) => (d * PI) / 180, deg = (r) => (r * 180) / PI;
  const nt = (x, d = 2) => (Math.abs(x) < 0.5 * 10 ** -d ? (0).toFixed(d) : x.toFixed(d));

  /* ================= the model (pure mathematics, no DOM) ================= */
  const SIDEREAL_H = 23.9344696, LUNAR_DAY_H = 24.8412, RE = 6.371e6, MOON_RATIO = 0.0123000371, SUN_RATIO = 332946.0487, AU = 1.495978707e11;
  const RD = 3; // carousel radius, m

  // a puck launched from (r0, 0) on a disc turning at om (rad/s, counterclockwise) with velocity u at angle a relative to the disc
  function carousel(om, r0, u, a, Rd = RD) {
    const vx = u * Math.cos(a), vy = u * Math.sin(a) + om * r0; // ground-frame velocity: relative velocity plus om x r
    const A = vx * vx + vy * vy, B = 2 * r0 * vx, C = r0 * r0 - Rd * Rd;
    const t1 = A > 0 ? (-B + Math.sqrt(Math.max(0, B * B - 4 * A * C))) / (2 * A) : Infinity;
    const ground = (t) => [r0 + vx * t, vy * t];
    const disc = (t) => { const [X, Y] = ground(t), c = Math.cos(om * t), s = Math.sin(om * t); return [X * c + Y * s, -X * s + Y * c]; };
    // velocity in the disc frame: v' = R(-om t)(V - om x X)
    const discVel = (t) => { const [X, Y] = ground(t), wx = vx + om * Y, wy = vy - om * X, c = Math.cos(om * t), s = Math.sin(om * t); return [wx * c + wy * s, -wx * s + wy * c]; };
    return { om, r0, u, a, vx, vy, t1, ground, disc, discVel, Rd };
  }
  // fictitious accelerations in the turning frame: Coriolis -2 om x v', centrifugal om^2 r'
  const coriolis = (om, v) => [2 * om * v[1], -2 * om * v[0]];
  const centrifugal = (om, p) => [om * om * p[0], om * om * p[1]];
  function rk4(f, y, h) {
    const n = y.length, k1 = f(y), y2 = new Array(n), y3 = new Array(n), y4 = new Array(n), out = new Array(n);
    for (let i = 0; i < n; i++) y2[i] = y[i] + 0.5 * h * k1[i];
    const k2 = f(y2); for (let i = 0; i < n; i++) y3[i] = y[i] + 0.5 * h * k2[i];
    const k3 = f(y3); for (let i = 0; i < n; i++) y4[i] = y[i] + h * k3[i];
    const k4 = f(y4); for (let i = 0; i < n; i++) out[i] = y[i] + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]);
    return out;
  }
  // Newton's law in the turning frame, integrated: x'' = 2 om y' + om^2 x, y'' = -2 om x' + om^2 y
  function discODE(om, r0, u, a, Tend, h = 1e-3) {
    let y = [r0, 0, u * Math.cos(a), u * Math.sin(a)];
    const f = (z) => [z[2], z[3], 2 * om * z[3] + om * om * z[0], -2 * om * z[2] + om * om * z[1]], out = [y.slice()];
    const n = Math.max(1, Math.round(Tend / h));
    for (let i = 0; i < n; i++) { y = rk4(f, y, Tend / n); out.push(y.slice()); }
    return out;
  }
  // the Jacobi integral of the turning frame: kinetic energy minus centrifugal potential energy, per unit mass
  const jacobi = (om, z) => 0.5 * (z[2] * z[2] + z[3] * z[3]) - 0.5 * om * om * (z[0] * z[0] + z[1] * z[1]);

  // Foucault pendulum, small swings, time in units of 1/omega0. Local frame x east, y north.
  // zeta = x + i y obeys zeta'' + 2 i Oz zeta' + zeta = 0 with Oz = Omega sin(latitude) / omega0.
  function foucault(Oz, mode) {
    const w = Math.sqrt(1 + Oz * Oz);
    // zeta = e^{-i Oz t}(A e^{i w t} + B e^{-i w t}); mode 0: released from rest at (1, 0); mode 1: pushed east from the centre at speed 1
    let A, B;
    if (mode === 0) { A = [(1 + Oz / w) / 2, 0]; B = [(1 - Oz / w) / 2, 0]; } else { A = [0, -1 / (2 * w)]; B = [0, 1 / (2 * w)]; }
    const at = (t) => {
      const ca = Math.cos(w * t), sa = Math.sin(w * t), e1 = [A[0] * ca - A[1] * sa, A[0] * sa + A[1] * ca], e2 = [B[0] * ca + B[1] * sa, -B[0] * sa + B[1] * ca];
      const s = [e1[0] + e2[0], e1[1] + e2[1]], c = Math.cos(Oz * t), sn = Math.sin(Oz * t);
      return [s[0] * c + s[1] * sn, -s[0] * sn + s[1] * c];
    };
    return { Oz, w, at };
  }
  function foucaultODE(Oz, mode, Tend, h = 0.005) {
    let y = mode === 0 ? [1, 0, 0, 0] : [0, 0, 1, 0];
    const f = (z) => [z[2], z[3], -z[0] + 2 * Oz * z[3], -z[1] - 2 * Oz * z[2]], n = Math.round(Tend / h);
    for (let i = 0; i < n; i++) y = rk4(f, y, h);
    return y;
  }
  // precession of the swing plane: degrees per sidereal hour and the period of one turn, in hours
  const precessRate = (latDeg) => (360 / SIDEREAL_H) * Math.sin(rad(latDeg));
  const precessPeriod = (latDeg) => SIDEREAL_H / Math.abs(Math.sin(rad(latDeg)));
  // a direct measurement: the azimuth of the farthest excursion in the swing that ends near time t
  function swingAzimuth(F, t0, t1, n = 4000) {
    let best = -1, az = 0;
    for (let i = 0; i <= n; i++) { const t = t0 + ((t1 - t0) * i) / n, p = F.at(t), r = Math.hypot(p[0], p[1]); if (r > best) { best = r; az = Math.atan2(p[1], p[0]); } }
    return az;
  }

  // tides: equilibrium height eta = (M/M_E)(R^4/d^3) P2(cos psi), d in Earth radii
  const P2 = (c) => 1.5 * c * c - 0.5;
  const tideAmp = (dRE, ratio = MOON_RATIO) => (ratio * RE) / (dRE * dRE * dRE);
  const sunDist = AU / RE;
  // height (m) at latitude lat (rad) after t hours; the Moon crosses the meridian at t = 0, declination dec (rad);
  // sun: 0 none, 1 at new moon (spring), 2 at first quarter (neap); the Sun is taken at the equinox
  function tideHeight(t, lat, dec, dRE, sun) {
    const Hm = (TAU * t) / LUNAR_DAY_H, cm = Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(Hm);
    let h = tideAmp(dRE) * P2(cm);
    if (sun) { const Hs = (TAU * t) / 24 + (sun === 2 ? PI / 2 : 0); h += tideAmp(sunDist, SUN_RATIO) * P2(Math.cos(lat) * Math.cos(Hs)); }
    return h;
  }
  // exact differential pull at r (Earth radii), Moon at m: GM[(m - r)/|m - r|^3 - m/|m|^3], in units of GM/R_E^2
  function tidalAcc(r, m) {
    const dx = m[0] - r[0], dy = m[1] - r[1], d3 = Math.hypot(dx, dy) ** 3, m3 = Math.hypot(m[0], m[1]) ** 3;
    return [dx / d3 - m[0] / m3, dy / d3 - m[1] / m3];
  }
  // the quadrupole (leading) term of the same field: (GM/d^3)(3 (r.n) n - r)
  function tidalAccQuad(r, m) {
    const d = Math.hypot(m[0], m[1]), n = [m[0] / d, m[1] / d], rn = r[0] * n[0] + r[1] * n[1], k = 1 / (d * d * d);
    return [k * (3 * rn * n[0] - r[0]), k * (3 * rn * n[1] - r[1])];
  }

  const M = { carousel, coriolis, centrifugal, discODE, jacobi, foucault, foucaultODE, precessRate, precessPeriod, swingAzimuth,
    P2, tideAmp, tideHeight, tidalAcc, tidalAccQuad, sunDist, SIDEREAL_H, LUNAR_DAY_H, MOON_RATIO, SUN_RATIO, RE, RD, rk4 };
  (window.LabModels = window.LabModels || {})['non-inertial-frames'] = M;

  /* ================= 1. a puck on a merry-go-round, seen from the ground and from the ride (3D) ================= */
  const VS = 0.5; // the launch arrow shows half a second of relative motion
  const rot2 = (p, a) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
  D['nif-carousel'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, om = clamp(v.om, 0, 1.5), r0 = clamp(v.r0, 0, 2.8), u = clamp(v.u, 0.5, 5), a = rad(clamp(v.ang, 0, 360)), tau = clamp(v.tau, 0, 1);
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const C = carousel(om, r0, u, a), t1 = C.t1, tNow = tau * t1, phiNow = om * tNow;
      st.cur = { C, tNow, phiNow, om, r0, u, a };
      const pNow = C.disc(tNow), vNow = C.discVel(tNow), aCor = coriolis(om, vNow), aCf = centrifugal(om, pNow);
      const exitDisc = C.disc(t1), exitGround = C.ground(t1), turn = Math.atan2(exitDisc[1], exitDisc[0]) - Math.atan2(exitGround[1], exitGround[0]);
      const defl = (((turn % TAU) + TAU + PI) % TAU) - PI;

      L.setText(st.cap1, T(tx`The merry-go-round (radius 3 m) turns counterclockwise at \(\Omega=${nt(om, 2)}\) rad/s${om > 0 ? `, one turn in ${nt(TAU / om, 1)} s` : ''}. A puck slides on its frictionless deck, so no horizontal force acts on it. The teal line is its path over the ground grid: straight, as Newton's first law demands. The orange trail is the mark it leaves on the turning deck: its path as the riders see it, carried round with the deck. The gold arrow is the launch velocity relative to the deck, drawn where the puck was launched; drag its tip to change it.`,
        tx`半径 3 m のメリーゴーラウンドが反時計回りに \(\Omega=${nt(om, 2)}\) rad/s で回っています${om > 0 ? `（1 回転 ${nt(TAU / om, 1)} 秒）` : ''}。パックは摩擦のない床の上をすべるので、水平な力は働きません。青緑の線は地面の格子の上での経路で、ニュートンの第 1 法則のとおりまっすぐです。オレンジの跡は、回る床にパックが残す印で、乗っている人から見た経路が床とともに回っています。金色の矢印は床に対する打ち出し速度で、打ち出した場所に描いています。先端をドラッグすると変わります。`));
      L.setText(st.cap2, T(tx`The same motion in the frame of the deck. Here the puck curves, and Newton's law holds only if two inertial forces are added: the Coriolis acceleration \(-2\boldsymbol\Omega\times\mathbf v'\) (violet), always at right angles to the velocity, and the centrifugal acceleration \(\Omega^2\mathbf r'\) (blue), pointing away from the axis. Drag the gold arrow to aim the throw and the point at its foot to move the launch point.`,
        tx`同じ運動を床の座標系で見たものです。ここではパックは曲がり、慣性力を 2 つ加えたときに限りニュートンの法則が成り立ちます。速度に常に直角なコリオリ加速度 \(-2\boldsymbol\Omega\times\mathbf v'\)（紫）と、軸から外向きの遠心加速度 \(\Omega^2\mathbf r'\)（青）です。金色の矢印をドラッグして向きを決め、矢印の根もとの点で打ち出す位置を動かしてください。`));

      const setLaunch = (dx, dy) => {
        const s = clamp(Math.hypot(dx, dy) / VS, 0.5, 5), ang = ((deg(Math.atan2(dy, dx)) % 360) + 360) % 360;
        ctx.set('u', Math.round(s * 10) / 10, true); ctx.set('ang', Math.round(ang) % 360);
      };
      // the turning frame: the deck at rest, the puck's path, and the two inertial forces at the puck
      const drawDisc = () => {
        st.g2.replaceChildren();
        const W = 3.45, f = L.fig(st.g2, { x: [-W, W], y: [-W, W], equal: true, axes: false, grid: false, maxH: 420 });
        f.circle(0, 0, RD, { c: 'muted', w: 1.4 });
        for (let k = 0; k < 8; k++) { const q = rot2([RD, 0], (k * PI) / 4); f.seg([0, 0], q, { c: 'muted', w: 0.7, op: 0.35, layer: 'under' }); }
        for (const rr of [1, 2]) f.circle(0, 0, rr, { c: 'muted', w: 0.7, op: 0.35 });
        const path = L.sample(0, t1, 240, (t) => C.disc(t));
        f.line(path, { c: 'c2', w: 1.4, op: 0.35 });
        f.line(L.sample(0, tNow, 200, (t) => C.disc(t)), { c: 'c2', w: 2.8 });
        const sc = 0.32, an = Math.max(Math.hypot(...aCor), Math.hypot(...aCf), 1e-9), k = Math.min(sc, 1.1 / an);
        if (Math.hypot(...aCf) * k > 0.05) f.arrow(pNow, [pNow[0] + aCf[0] * k, pNow[1] + aCf[1] * k], { c: 'c1', w: 2.4 });
        if (Math.hypot(...aCor) * k > 0.05) f.arrow(pNow, [pNow[0] + aCor[0] * k, pNow[1] + aCor[1] * k], { c: 'c4', w: 2.4 });
        f.dot(pNow[0], pNow[1], { c: 'hl', r: 6, layer: 'main' });
        const tip = [r0 + VS * u * Math.cos(a), VS * u * Math.sin(a)];
        f.arrow([r0, 0], tip, { c: 'hl', w: 2.6 });
        f.text(-W * 0.97, W * 0.93, T('deck frame', '床の座標系'), { anchor: 'start', small: true, c: 'muted', layer: 'main' });
        f.text(0, -RD, tx`\(\Omega\) ↺`, { anchor: 'middle', dy: 18, small: true, c: 'muted', layer: 'main' });
        f.handle(tip[0], tip[1], { c: 'hl', r: 7, bounds: [-W, W, -W, W], label: T('launch velocity relative to the deck', '床に対する打ち出し速度'), onDrag: (X, Y) => setLaunch(X - r0, Y) });
        f.handle(r0, 0, { c: 'ink', r: 6, axis: 'x', bounds: [0, 2.8, 0, 0], label: T('launch point', '打ち出し位置'), onDrag: (X) => ctx.set('r0', Math.round(clamp(X, 0, 2.8) * 20) / 20) });
      };
      drawDisc();
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c3', label: T('path over the ground (inertial frame)', '地面に対する経路（慣性系）') }, { c: 'c2', label: T('path on the deck (turning frame)', '床に対する経路（回転座標系）') },
        { c: 'c4', label: T(tx`Coriolis \(-2\boldsymbol\Omega\times\mathbf v'\)`, tx`コリオリ \(-2\boldsymbol\Omega\times\mathbf v'\)`) }, { c: 'c1', label: T(tx`centrifugal \(\Omega^2\mathbf r'\)`, tx`遠心 \(\Omega^2\mathbf r'\)`) }, { c: 'hl', label: T('the puck and its launch velocity', 'パックと打ち出し速度') }]);
      ctx.readout([
        { k: T(tx`ground speed \(|\mathbf v|=|\mathbf u+\boldsymbol\Omega\times\mathbf r_0|\)`, tx`地面に対する速さ \(|\mathbf v|=|\mathbf u+\boldsymbol\Omega\times\mathbf r_0|\)`), v: tx`\(${nt(Math.hypot(C.vx, C.vy), 2)}\) m/s` },
        { k: T(tx`time on the deck \(t_1\)`, tx`床の上にいる時間 \(t_1\)`), v: tx`\(${nt(t1, 2)}\) s`, tone: 'key' },
        { k: T(tx`deck turns by \(\Omega t_1\)`, tx`床の回転角 \(\Omega t_1\)`), v: tx`\(${nt(deg(om * t1), 1)}^\circ\)` },
        { k: T(tx`Coriolis \(2\Omega|\mathbf v'|\) now`, tx`いまのコリオリ \(2\Omega|\mathbf v'|\)`), v: tx`\(${nt(Math.hypot(...aCor), 2)}\) m/s²` },
        { k: T(tx`centrifugal \(\Omega^2 r'\) now`, tx`いまの遠心 \(\Omega^2 r'\)`), v: tx`\(${nt(Math.hypot(...aCf), 2)}\) m/s²` },
        { k: T('exit point shifted on the deck by', '床の上での出口のずれ'), v: tx`\(${nt(deg(defl), 1)}^\circ\)`, tone: 'warn' },
      ], T(tx`The Coriolis force does no work, since it is perpendicular to \(\mathbf v'\). In the deck frame the conserved quantity is \(\tfrac12|\mathbf v'|^2-\tfrac12\Omega^2r'^2\), here \(${nt(0.5 * (vNow[0] ** 2 + vNow[1] ** 2) - 0.5 * om * om * (pNow[0] ** 2 + pNow[1] ** 2), 3)}\) m²/s² at every instant.`,
        tx`コリオリ力は \(\mathbf v'\) に垂直なので仕事をしません。床の座標系で保存されるのは \(\tfrac12|\mathbf v'|^2-\tfrac12\Omega^2r'^2\) で、ここではどの瞬間も \(${nt(0.5 * (vNow[0] ** 2 + vNow[1] ** 2) - 0.5 * om * om * (pNow[0] ** 2 + pNow[1] ** 2), 3)}\) m²/s² です。`));

      const ZT = 0.012, Z3 = 0.03;
      const apply = () => {
        const Sc = st.S3; if (!Sc || st.flat) return;
        const c = st.cur, Cc = c.C, ph = c.phiNow;
        st.deck.rotation.z = ph;
        st.mark.position.set(c.r0, 0, 0.004);
        const gp = Cc.ground(c.tNow);
        const G = L.sample(0, Math.max(c.tNow, 1e-3), 60, (t) => { const q = Cc.ground(t); return [q[0], q[1], Z3]; });
        st.lineG.update(G);
        const tr = L.sample(0, Math.max(c.tNow, 1e-3), 160, (t) => { const q = rot2(Cc.disc(t), ph); return [q[0], q[1], ZT]; });
        st.trail.update(tr);
        st.puck.position.set(gp[0], gp[1], 0.03);
        const lp = [c.r0, 0], lv = [VS * c.u * Math.cos(c.a), VS * c.u * Math.sin(c.a)];
        st.arr.set([lp[0], lp[1], 0.06], [lv[0], lv[1], 0]);
        st.hdl.at([lp[0] + lv[0], lp[1] + lv[1], 0.06]);
        st.lbP.set([gp[0], gp[1], 0.12]);
        Sc.invalidate();
      };
      const drawFallback = () => {
        st.v3.replaceChildren();
        const c = st.cur, Cc = c.C, W = 3.45, f = L.fig(st.v3, { x: [-W, W], y: [-W, W], equal: true, axes: false, grid: false, maxH: 420 });
        f.circle(0, 0, RD, { c: 'muted', w: 1.4 });
        for (let k = 0; k < 8; k++) { const q = rot2([RD, 0], (k * PI) / 4 + c.phiNow); f.seg([0, 0], q, { c: 'muted', w: 0.7, op: 0.35, layer: 'under' }); }
        f.line(L.sample(0, c.tNow, 200, (t) => rot2(Cc.disc(t), c.phiNow)), { c: 'c2', w: 2.4 });
        f.line(L.sample(0, c.tNow, 20, (t) => Cc.ground(t)), { c: 'c3', w: 2.4 });
        const g = Cc.ground(c.tNow); f.dot(g[0], g[1], { c: 'hl', r: 6, layer: 'main' });
        f.text(-W * 0.97, W * 0.93, T('ground frame, seen from above', '地面の座標系（上から）'), { anchor: 'start', small: true, c: 'muted', layer: 'main' });
        L.setText(st.cap1, T(tx`The merry-go-round seen from above in the ground frame, turning counterclockwise at \(\Omega=${nt(c.om, 2)}\) rad/s. The teal line is the puck's straight path over the ground; the orange curve is the trail it leaves on the deck, carried round with the deck.`, tx`地面の座標系で上から見たメリーゴーラウンドで、反時計回りに \(\Omega=${nt(c.om, 2)}\) rad/s で回っています。青緑の線は地面に対するパックのまっすぐな経路、オレンジの曲線は床に残る跡で、床とともに回っています。`));
      };
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.8, maxH: 520, camera: [5.2, -6.4, 5.0], target: [0, 0, -0.2], fov: 34,
        label: T('A merry-go-round with a puck sliding across it: the straight path over the ground and the curved trail on the deck. Drag to rotate; drag the gold point to change the launch velocity.', 'メリーゴーラウンドの上をすべるパックの 3D 図。地面に対するまっすぐな経路と、床に残る曲がった跡を示します。ドラッグで回転し、金色の点で打ち出し速度を変えられます。'),
        init(Sc) {
          st.flat = false; st.S3 = Sc;
          const TH = Sc.THREE, deck = new TH.Group();
          const steel = Sc.mat('#9aa1a8', { metal: 0.85, rough: 0.35 }), dark = Sc.mat('#4d5359', { metal: 0.8, rough: 0.45 });
          const paintA = Sc.mat('#d9dcdf', { rough: 0.55, coat: 0.35 }), paintB = Sc.mat('#a9bccb', { rough: 0.55, coat: 0.35 }), rim = Sc.mat('#d8a33a', { rough: 0.4, coat: 0.6 });
          const slab = new TH.Mesh(new TH.CylinderGeometry(RD, RD, 0.07, 128).rotateX(PI / 2), dark); slab.position.z = -0.04; slab.castShadow = slab.receiveShadow = true; deck.add(slab);
          for (let k = 0; k < 8; k++) { const s = new TH.Mesh(new TH.CircleGeometry(RD - 0.04, 24, (k * PI) / 4, PI / 4), k % 2 ? paintB : paintA); s.position.z = -0.004; s.receiveShadow = true; deck.add(s); }
          const ring = new TH.Mesh(new TH.TorusGeometry(RD, 0.04, 14, 160), rim); ring.position.z = -0.01; deck.add(ring);
          for (let k = 0; k < 8; k++) { const b = new TH.Mesh(new TH.BoxGeometry(RD - 0.35, 0.03, 0.008), dark); const mid = rot2([0.3 + (RD - 0.35) / 2, 0], (k * PI) / 4); b.position.set(mid[0], mid[1], 0.0); b.rotation.z = (k * PI) / 4; deck.add(b); }
          const post = new TH.Mesh(new TH.CylinderGeometry(0.055, 0.07, 0.95, 32).rotateX(PI / 2), steel); post.position.z = 0.475; post.castShadow = true; deck.add(post);
          const wheel = new TH.Mesh(new TH.TorusGeometry(0.42, 0.024, 14, 80), steel); wheel.position.z = 0.9; wheel.castShadow = true; deck.add(wheel);
          for (let k = 0; k < 4; k++) { const sp = new TH.Mesh(new TH.CylinderGeometry(0.016, 0.016, 0.4, 12).rotateZ(PI / 2), steel); const m = rot2([0.22, 0], (k * PI) / 2); sp.position.set(m[0], m[1], 0.9); sp.rotation.z = (k * PI) / 2; deck.add(sp); }
          const hub = new TH.Mesh(new TH.CylinderGeometry(0.2, 0.2, 0.05, 40).rotateX(PI / 2), steel); hub.position.z = 0.02; deck.add(hub);
          st.mark = new TH.Mesh(new TH.RingGeometry(0.07, 0.1, 40), Sc.mat('ink', { rough: 0.6 })); st.mark.position.z = 0.004; deck.add(st.mark);
          Sc.add(deck); st.deck = deck;
          const base = new TH.Mesh(new TH.CylinderGeometry(0.32, 0.42, 0.4, 40).rotateX(PI / 2), dark); base.position.z = -0.27; base.castShadow = true; Sc.add(base);
          Sc.floor({ size: 4.5, n: 18, z: -0.47 });
          st.lineG = Sc.tube([[0, 0, Z3], [0.01, 0, Z3]], { c: 'c3', r: 0.025 });
          st.trail = Sc.tube([[0, 0, ZT], [0.01, 0, ZT]], { c: 'c2', r: 0.028 });
          st.puck = new TH.Mesh(new TH.CylinderGeometry(0.13, 0.13, 0.05, 40).rotateX(PI / 2), Sc.mat('hl', { rough: 0.3, coat: 0.8 })); st.puck.castShadow = true; Sc.add(st.puck);
          st.arr = Sc.arrow([0, 0, 0.06], [0.5, 0, 0], { c: 'hl', r: 0.02 });
          st.lbP = Sc.label(T('puck', 'パック'), [0, 0, 0.12], { small: true });
          st.hdl = Sc.handle([1, 0, 0.06], { c: 'hl', r: 0.08, plane: [[0, 0, 1], [0, 0, 0.06]], onDrag: (q) => {
            const c = st.cur, d = [q.x - c.r0, q.y];
            setLaunch(d[0], d[1]);
            const s = clamp(Math.hypot(d[0], d[1]), 0.25, 2.5), an = Math.atan2(d[1], d[0]);
            return [c.r0 + s * Math.cos(an), s * Math.sin(an), 0.06];
          } });
          apply(); Sc.fitStage?.();
        },
        update() { apply(); },
        fallback() { st.flat = true; setTimeout(() => drawFallback(), 0); },
      });
      if (st.flat) drawFallback();
    },
  };

  /* ================= 2. the Foucault pendulum ================= */
  const SWING_S = 0.7; // seconds of animation per swing
  D['nif-foucault'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const st = ctx.state, lat = clamp(v.lat, -90, 90), ex = clamp(v.ex, 0.005, 0.08), mode = clamp(Math.round(v.mode), 0, 1), nsw = clamp(Math.round(v.nsw), 2, 40);
      const Oz = ex * Math.sin(rad(lat)), F = foucault(Oz, mode), Tsw = TAU / F.w, Ttot = nsw * Tsw;
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The bob seen from above, in the frame of the floor (north up, east right), released ${mode === 0 ? 'from rest at the east end of its swing' : 'from the centre with a push to the east'}. Earth's turning appears as a Coriolis force \(-2\boldsymbol\Omega\times\mathbf v\) whose horizontal part, \(2\Omega\sin\varphi\) times the speed, always pulls to the ${lat >= 0 ? 'right' : 'left'}: the swing plane turns ${lat >= 0 ? 'clockwise' : 'counterclockwise'}. The rotation rate is exaggerated: here \(\Omega/\omega_0=${nt(ex, 3)}\); for the 67 m pendulum in the Panthéon it is \(1.9\times10^{-4}\).`,
        tx`床の座標系で上から見たおもりです（上が北、右が東）。${mode === 0 ? '振れの東の端で静かに放しています' : '中心から東向きに押し出しています'}。地球の自転はコリオリ力 \(-2\boldsymbol\Omega\times\mathbf v\) として現れ、その水平成分（速さの \(2\Omega\sin\varphi\) 倍）は常に${lat >= 0 ? '右' : '左'}へ引くので、振動面は${lat >= 0 ? '時計回り' : '反時計回り'}に回ります。自転の速さは誇張しています。ここでは \(\Omega/\omega_0=${nt(ex, 3)}\) ですが、パンテオンの長さ 67 m の振り子では \(1.9\times10^{-4}\) です。`));
      const g1 = L.h('div', '', c1), ah = L.h('div', '', c1);
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The real rate at which the swing plane turns, \(\Omega\sin\varphi\) with \(\Omega=360^\circ\) per sidereal day of 23.93 h, against latitude. Drag the gold point to change the latitude.`, tx`振動面が実際に回る速さ \(\Omega\sin\varphi\)（\(\Omega\) は恒星日 23.93 時間あたり \(360^\circ\)）を緯度に対して描いています。金色の点をドラッグすると緯度が変わります。`));
      const g2 = L.h('div', '', c2), leg = L.h('div', '', ctx.host);

      const f = L.fig(g1, { x: [-1.25, 1.25], y: [-1.25, 1.25], equal: true, axes: false, grid: false, maxH: 400 });
      f.circle(0, 0, 1, { c: 'muted', w: 1, dash: '3 4', layer: 'under' });
      f.seg([-1.12, 0], [1.12, 0], { c: 'muted', w: 0.7, op: 0.4, layer: 'under' }); f.seg([0, -1.12], [0, 1.12], { c: 'muted', w: 0.7, op: 0.4, layer: 'under' });
      f.text(0, 1.18, T('N', '北'), { anchor: 'middle', dy: 4, small: true, c: 'muted', layer: 'main' }); f.text(1.18, 0, T('E', '東'), { anchor: 'middle', dy: 4, small: true, c: 'muted', layer: 'main' });
      f.text(0, -1.18, T('S', '南'), { anchor: 'middle', dy: 4, small: true, c: 'muted', layer: 'main' }); f.text(-1.18, 0, T('W', '西'), { anchor: 'middle', dy: 4, small: true, c: 'muted', layer: 'main' });
      f.seg([-1.05, 0], [1.05, 0], { c: 'c3', w: 1.6, dash: '6 4', layer: 'main' });
      const draw = (tm) => {
        f.clear('over');
        const n = Math.max(2, Math.round((tm / Tsw) * 40));
        f.line(L.sample(0, tm, n, (t) => F.at(t)), { c: 'c1', w: 1.3, op: 0.85, layer: 'over' });
        const az = -Oz * tm, e = [Math.cos(az), Math.sin(az)];
        f.seg([-1.05 * e[0], -1.05 * e[1]], [1.05 * e[0], 1.05 * e[1]], { c: 'c2', w: 2.2, layer: 'over' });
        const azm = az % TAU;
        if (Math.abs(azm) > 0.02) f.line(L.sample(0, azm, 40, (s) => [0.32 * Math.cos(s), 0.32 * Math.sin(s)]), { c: 'c2', w: 2, layer: 'over' });
        const p = F.at(tm); f.dot(p[0], p[1], { c: 'hl', r: 6, layer: 'over' });
      };
      st.anim = L.animator(ah, (dt, t, lab) => {
        const tm = Math.min(Ttot, (t / SWING_S) * Tsw); draw(tm);
        lab.textContent = T(`swing ${Math.min(nsw, Math.floor(tm / Tsw + 1e-9))} of ${nsw}`, `${nsw} 回中 ${Math.min(nsw, Math.floor(tm / Tsw + 1e-9))} 回目の振動`);
        return tm < Ttot;
      }, { once: true, initialT: nsw * SWING_S + 1, autoplay: false });

      const g = L.fig(g2, { x: [-90, 90], y: [-16.5, 16.5], aspect: 0.75, maxH: 360, xlabel: tx`latitude \(\varphi\) (°)`, ylabel: T('turn rate (° per hour)', '回転の速さ（°/時）'), ticksX: [[-90, '−90'], [-45, '−45'], [0, '0'], [45, '45'], [90, '90']] });
      g.hline(0, { c: 'muted', w: 1 });
      g.line(L.sample(-90, 90, 181, (x) => [x, precessRate(x)]), { c: 'c2', w: 2.4 });
      for (const [x, en, ja] of [[48.85, 'Paris', 'パリ'], [90, 'pole', '極'], [0, 'equator', '赤道']]) { g.dot(x, precessRate(x), { c: 'muted', r: 3.5, layer: 'main' }); g.text(x, precessRate(x), T(en, ja), { anchor: x > 60 ? 'end' : 'start', dx: x > 60 ? -8 : 8, dy: x === 0 ? -8 : 14, small: true, c: 'muted', layer: 'main' }); }
      g.vline(lat, { c: 'hl', w: 1.2, dash: '3 3' });
      g.handle(lat, precessRate(lat), { c: 'hl', r: 7, axis: 'x', bounds: [-90, 90, -16.5, 16.5], label: T('latitude', '緯度'), onDrag: (x) => ctx.set('lat', Math.round(clamp(x, -90, 90) * 4) / 4) });
      L.legend(leg, [{ c: 'c1', label: T('path of the bob', 'おもりの軌跡') }, { c: 'c3', dash: true, label: T('initial swing plane', '最初の振動面') }, { c: 'c2', label: T('swing plane now', 'いまの振動面') }]);
      const rate = precessRate(lat), per = precessPeriod(lat);
      ctx.readout([
        { k: T(tx`turn rate \(\Omega\sin\varphi\)`, tx`回転の速さ \(\Omega\sin\varphi\)`), v: tx`\(${nt(rate, 2)}^\circ\) / h`, tone: 'key' },
        { k: T('one full turn of the plane', '振動面の 1 回転'), v: Math.abs(lat) < 0.01 ? T('never', 'しない') : tx`\(${nt(per, 1)}\) h` },
        { k: T('turn per swing (exaggerated)', '1 振動あたりの回転（誇張）'), v: tx`\(${nt(deg(Tsw * Math.abs(Oz)), 2)}^\circ\)` },
        { k: T(tx`plane turned after ${nsw} swings`, tx`${nsw} 回の振動後の回転`), v: tx`\(${nt(deg(Oz * Ttot), 1)}^\circ\)` },
      ], T(tx`Only the vertical component \(\Omega\sin\varphi\) of Earth's spin turns the plane. At the pole the floor turns under a plane fixed in space once a sidereal day; at the equator the floor's vertical never tilts round the swing, and there is no turning at all.`, tx`振動面を回すのは地球の自転の鉛直成分 \(\Omega\sin\varphi\) だけです。極では空間に固定された振動面の下で床が恒星日に 1 回転し、赤道では床の鉛直方向は振れのまわりに回らないので、まったく回りません。`));
    },
  };

  /* ================= 3. tides from the differential pull of the Moon ================= */
  const HOURS = 48, HPS = 4; // the animation covers 48 hours at 4 hours per second
  D['nif-tides'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const st = ctx.state, dRE = clamp(v.dist, 40, 80), dec = rad(clamp(v.dec, -28.5, 28.5)), lat = rad(clamp(v.lat, -80, 80)), sun = clamp(Math.round(v.sun), 0, 2);
      const A = tideAmp(dRE), hAt = (t) => tideHeight(t, lat, dec, dRE, sun);
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`A cross-section of the Earth through its axis and the Moon, in the Earth's freely falling frame. The arrows are the exact tidal acceleration \(GM\big[\tfrac{\mathbf d-\mathbf r}{|\mathbf d-\mathbf r|^3}-\tfrac{\mathbf d}{d^3}\big]\): the Moon's pull minus the pull at the center, which the whole Earth already follows. It stretches along the Moon's direction and squeezes across it, and the water settles into two bulges. The bulge is exaggerated about three million times and the arrows are not to scale; the gold point is the observer, carried round the dashed latitude circle by the Earth's rotation.`,
        tx`地球の自転軸と月を含む断面で、自由落下する地球の座標系から見ています。矢印は厳密な潮汐加速度 \(GM\big[\tfrac{\mathbf d-\mathbf r}{|\mathbf d-\mathbf r|^3}-\tfrac{\mathbf d}{d^3}\big]\) で、月の引力から、地球全体がすでに従っている中心での引力を引いたものです。月の方向には引き伸ばし、それと直角な方向には押し縮めるので、海水は 2 つのふくらみに落ち着きます。ふくらみは約 300 万倍に誇張していて、矢印の長さは縮尺どおりではありません。金色の点は観測者で、地球の自転によって破線の緯線に沿って運ばれます。`));
      const g1 = L.h('div', '', c1);
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The equilibrium tide at the observer's latitude, \(\eta=\tfrac{M}{M_\oplus}\tfrac{R^4}{d^3}P_2(\cos\psi)\), over two days${sun ? ', with the Sun added' : ''}. ${sun === 1 ? 'At new moon the two bulges line up: spring tides.' : sun === 2 ? 'At first quarter the Sun pulls at right angles to the Moon: neap tides.' : 'High water comes every 12 h 25 min, half a lunar day, because the Moon moves on in its orbit while the Earth turns.'}`,
        tx`観測者の緯度での平衡潮 \(\eta=\tfrac{M}{M_\oplus}\tfrac{R^4}{d^3}P_2(\cos\psi)\) を 2 日間描いています${sun ? '（太陽の分を加えています）' : ''}。${sun === 1 ? '新月では 2 つのふくらみが重なり、大潮になります。' : sun === 2 ? '上弦では太陽が月と直角の方向に引くので、小潮になります。' : '月が公転で先へ進む間に地球が自転するので、満潮は太陰日の半分、12 時間 25 分ごとに来ます。'}`));
      const g2 = L.h('div', '', c2), ah = L.h('div', '', ctx.host), leg = L.h('div', '', ctx.host);

      // left: the meridional cross-section
      const f = L.fig(g1, { x: [-1.55, 2.15], y: [-1.45, 1.45], equal: true, axes: false, grid: false, maxH: 380 });
      const n = [Math.cos(dec), Math.sin(dec)], ex = 0.16 / A;
      const bulge = L.sample(0, TAU, 240, (s) => { const c = Math.cos(s) * n[0] + Math.sin(s) * n[1], r = 1 + ex * A * P2(c); return [r * Math.cos(s), r * Math.sin(s)]; });
      f.poly(bulge, { c: 'c1', fill: 'c1', fo: 0.16, w: 1.8 });
      f.circle(0, 0, 1, { c: 'ink', w: 1.2, fill: 'plate', fo: 1 });
      f.seg([0, -1.3], [0, 1.3], { c: 'muted', w: 1, dash: '4 4' });
      f.seg([-1.05, 0], [1.05, 0], { c: 'muted', w: 0.8, op: 0.5 });
      f.text(0, 1.3, T('axis', '自転軸'), { anchor: 'middle', dy: -4, small: true, c: 'muted', layer: 'main' });
      const m = [dRE * n[0], dRE * n[1]];
      let amax = 0; const acc = [];
      for (let k = 0; k < 24; k++) { const s = (k * TAU) / 24, r = [Math.cos(s), Math.sin(s)], a = tidalAcc(r, m); acc.push([r, a]); amax = Math.max(amax, Math.hypot(a[0], a[1])); }
      for (const [r, a] of acc) { const k = 0.3 / amax; f.arrow([r[0], r[1]], [r[0] + a[0] * k, r[1] + a[1] * k], { c: 'c4', w: 1.8 }); }
      f.arrow([1.3 * n[0], 1.3 * n[1]], [2.08 * n[0], 2.08 * n[1]], { c: 'muted', w: 1.6 });
      f.text(2.08 * n[0], 2.08 * n[1], T('to the Moon', '月の方向'), { anchor: 'end', dy: n[1] >= 0 ? -10 : 18, small: true, c: 'muted', layer: 'main' });
      const zc = Math.sin(lat), xc = Math.cos(lat);
      f.seg([-xc, zc], [xc, zc], { c: 'hl', w: 1.2, dash: '3 3', layer: 'main' });

      // right: the height at the observer
      let hmax = 0; for (let i = 0; i <= 200; i++) hmax = Math.max(hmax, Math.abs(hAt((HOURS * i) / 200)));
      const yr = Math.max(0.3, Math.ceil(hmax * 11) / 10), g = L.fig(g2, { x: [0, HOURS], y: [-yr, yr], aspect: 0.72, maxH: 360, xlabel: T('time (h)', '時間（時）'), ylabel: tx`\(\eta\) (m)`, ticksX: [[0, '0'], [12, '12'], [24, '24'], [36, '36'], [48, '48']] });
      g.hline(0, { c: 'muted', w: 1 });
      const curve = L.sample(0, HOURS, 600, (t) => [t, hAt(t)]);
      g.line(curve, { c: 'c1', w: 1.2, op: 0.35 });
      const highs = curve[0][1] > curve[1][1] ? [curve[0]] : []; for (let i = 1; i + 1 < curve.length; i++) if (curve[i][1] > curve[i - 1][1] && curve[i][1] >= curve[i + 1][1]) highs.push(curve[i]);
      const draw = (hr) => {
        f.clear('over'); g.clear('over');
        const H = (TAU * hr) / LUNAR_DAY_H, op = [xc * Math.cos(H), zc];
        f.dot(op[0], op[1], { c: 'hl', r: 6, layer: 'over' });
        g.line(curve.filter((p) => p[0] <= hr + 1e-9), { c: 'c1', w: 2.6, layer: 'over' });
        g.dot(hr, hAt(hr), { c: 'hl', r: 6, layer: 'over' });
        for (const h of highs) if (h[0] <= hr) g.dot(h[0], h[1], { c: 'c2', r: 4, layer: 'over' });
      };
      st.anim = L.animator(ah, (dt, t, lab) => {
        const hr = Math.min(HOURS, t * HPS); draw(hr);
        lab.textContent = T(`t = ${fmt(hr, 1)} h`, `t = ${fmt(hr, 1)} 時間`);
        return hr < HOURS;
      }, { once: true, initialT: HOURS / HPS + 1, autoplay: false });
      L.legend(leg, [{ c: 'c4', label: T('tidal acceleration', '潮汐加速度') }, { c: 'c1', label: T('equilibrium tide (exaggerated)', '平衡潮（誇張）') }, { c: 'hl', label: T('observer', '観測者') }, { c: 'c2', kind: 'dot', label: T('high water', '満潮') }]);
      const h1 = highs[0], h2 = highs[1];
      ctx.readout([
        { k: T(tx`lunar tide scale \(\tfrac{M}{M_\oplus}\tfrac{R^4}{d^3}\)`, tx`月の潮の大きさ \(\tfrac{M}{M_\oplus}\tfrac{R^4}{d^3}\)`), v: tx`\(${nt(A, 3)}\) m`, tone: 'key' },
        { k: T(tx`tidal pull / \(g\) below the Moon`, tx`月の直下での潮汐力 / \(g\)`), v: tx`\(${nt((2 * MOON_RATIO) / dRE ** 3 * 1e7, 2)}\times10^{-7}\)` },
        { k: T('first two high waters', '最初の 2 回の満潮'), v: h1 && h2 ? tx`\(${nt(h1[1], 2)}\) m at ${nt(h1[0], 1)} h, \(${nt(h2[1], 2)}\) m at ${nt(h2[0], 1)} h` : '-' },
        { k: T('range over two days', '2 日間の潮位差'), v: tx`\(${nt(Math.max(...curve.map((p) => p[1])) - Math.min(...curve.map((p) => p[1])), 2)}\) m` },
      ], T(tx`The pull falls off as \(1/d^2\) but the tide as \(1/d^3\), because only the difference across the Earth matters. That is why the Moon, 27 million times less massive than the Sun but 390 times closer, raises the larger tide: \(\eta_\odot/\eta_{\text{Moon}}\approx0.46\).`,
        tx`引力は \(1/d^2\) で弱まりますが、潮汐は \(1/d^3\) で弱まります。地球の両側での差だけが効くからです。月は太陽の 2700 万分の 1 の質量ですが 390 倍近いので、より大きな潮を起こします。\(\eta_\odot/\eta_{\text{月}}\approx0.46\) です。`));
    },
  };
})();
