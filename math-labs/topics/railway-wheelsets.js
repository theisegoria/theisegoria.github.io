'use strict';
(() => {
  const L = window.Lab, T = L && L.T, fmt = L && L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ---------------- models (no DOM) ----------------
   * A standard-gauge wheelset: two coned wheels pressed onto one rigid axle. Nominal rolling radius r0 = 0.46 m (920 mm
   * wheels), contact points 2b = 1.50 m apart, tread conicity lambda (1:20 new = 0.05). A lateral offset y makes the wheels
   * roll on radii r0 + lambda y and r0 - lambda y; rolling without slip then turns the wheelset towards the centre (Klingel).
   * Hunting: the linear two-degree-of-freedom wheelset (lateral y, yaw psi) with Kalker creep coefficients f11, f22 and a
   * primary suspension (lateral ky, yaw kpsi) to a frame moving straight at speed V (Wickens). Flange contact beyond |y| = 7 mm
   * is a stiff lateral spring, which turns unstable growth into the hunting limit cycle. Curves: equilibrium cant G V^2/(g R).
   */
  const G = 9.81;
  const WS = { r0: 0.46, b: 0.75, flange: 0.007, m: 1250, I: 700, f11: 10e6, f22: 10e6, ky: 1e6, kf: 100e6, Gt: 1.5 };
  const radii = (y, lam, r0 = WS.r0) => ({ rL: r0 + lam * y, rR: r0 - lam * y, dr: 2 * lam * y });
  // radius of the curve the wheelset follows by pure rolling at offset y (m); Infinity on the centre line
  const curveRadius = (y, lam, r0 = WS.r0, b = WS.b) => (y === 0 ? Infinity : (r0 * b) / (lam * Math.abs(y)));
  // offset needed to roll round a curve of radius R without slip
  const offsetFor = (R, lam, r0 = WS.r0, b = WS.b) => (r0 * b) / (lam * R);
  // Klingel's kinematic wavelength (m)
  const klingel = (lam, r0 = WS.r0, b = WS.b) => TAU * Math.sqrt((r0 * b) / lam);
  // kinematic path from y0 on the centre line's crest: y(x) = y0 cos(2 pi x / Lambda), yaw psi = dy/dx
  const kinPath = (x, y0, lam, r0 = WS.r0, b = WS.b) => { const k = TAU / klingel(lam, r0, b); return { y: y0 * Math.cos(k * x), psi: -y0 * k * Math.sin(k * x) }; };
  // characteristic polynomial a4 s^4 + ... + a0 of the linear wheelset (V in m/s, kpsi in N m/rad)
  function charPoly(V, lam, kpsi, ky = WS.ky) {
    const { m, I, f11, f22, r0, b } = WS, cy = (2 * f22) / V, cp = (2 * f11 * b * b) / V;
    return [m * I, m * cp + I * cy, m * kpsi + cy * cp + I * ky, cy * kpsi + cp * ky, ky * kpsi + (4 * f11 * f22 * lam * b) / r0];
  }
  // Routh-Hurwitz for a quartic with positive coefficients
  function stable(V, lam, kpsi, ky = WS.ky) {
    const [a4, a3, a2, a1, a0] = charPoly(V, lam, kpsi, ky);
    return a3 * a2 > a4 * a1 && a3 * a2 * a1 - a4 * a1 * a1 - a3 * a3 * a0 > 0;
  }
  // critical speed (m/s) by bisection; Infinity if stable up to 1000 m/s
  function vCrit(lam, kpsi, ky = WS.ky) {
    let lo = 0.5, hi = 1000;
    if (!stable(lo, lam, kpsi, ky)) return 0;
    if (stable(hi, lam, kpsi, ky)) return Infinity;
    for (let i = 0; i < 60; i++) { const mid = 0.5 * (lo + hi); if (stable(mid, lam, kpsi, ky)) lo = mid; else hi = mid; }
    return 0.5 * (lo + hi);
  }
  // the four eigenvalues (Durand-Kerner on the monic quartic); returns [[re, im], ...]
  function roots(c) {
    const a = c.map((x) => x / c[0]), n = 4, sc = Math.max(...a.slice(1).map((x, i) => Math.pow(Math.abs(x), 1 / (i + 1))));
    let z = L_seq(n, (k) => [sc * 0.9 * Math.cos(0.4 + (TAU * k) / n), sc * 0.9 * Math.sin(0.4 + (TAU * k) / n)]);
    const mul = (p, q) => [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]], div = (p, q) => { const d = q[0] * q[0] + q[1] * q[1]; return [(p[0] * q[0] + p[1] * q[1]) / d, (p[1] * q[0] - p[0] * q[1]) / d]; };
    const ev = (s) => { let r = [1, 0]; for (let i = 1; i <= n; i++) { r = mul(r, s); r[0] += a[i]; } return r; };
    for (let it = 0; it < 800; it++) {
      let moved = 0;
      z = z.map((zi, i) => { let den = [1, 0]; z.forEach((zj, j) => { if (j !== i) den = mul(den, [zi[0] - zj[0], zi[1] - zj[1]]); }); const dz = div(ev(zi), den); moved = Math.max(moved, Math.hypot(dz[0], dz[1]) / (1 + Math.hypot(zi[0], zi[1]))); return [zi[0] - dz[0], zi[1] - dz[1]]; });
      if (moved < 1e-14) break;
    }
    return z;
  }
  function L_seq(n, f) { const out = []; for (let i = 0; i < n; i++) out.push(f(i)); return out; }
  // the oscillatory mode with the largest real part: growth rate (1/s), frequency (Hz), damping ratio
  function huntingMode(V, lam, kpsi, ky = WS.ky) {
    const z = roots(charPoly(V, lam, kpsi, ky)).filter((s) => Math.abs(s[1]) > 1e-6);
    const pool = z.length ? z : roots(charPoly(V, lam, kpsi, ky));
    const s = pool.reduce((best, q) => (q[0] > best[0] ? q : best), [-Infinity, 0]);
    return { sigma: s[0], f: Math.abs(s[1]) / TAU, zeta: -s[0] / Math.hypot(s[0], s[1]) };
  }
  // time history from y0 (m) at speed V over a distance X (m), RK4, with flange contact beyond |y| = flange
  function simulate(V, lam, kpsi, y0 = 0.003, X = 150, o = {}) {
    const { m, I, f11, f22, r0, b, ky, kf, flange } = WS, kyy = o.ky ?? ky, cy = (2 * f22) / V, cp = (2 * f11 * b * b) / V, fl = o.flange ?? true;
    const f = (s) => {
      const [y, vy, p, vp] = s, over = Math.abs(y) - flange, Ff = fl && over > 0 ? -kf * over * Math.sign(y) : 0;
      return [vy, (-cy * vy + 2 * f22 * p - kyy * y + Ff) / m, vp, (-cp * vp - ((2 * f11 * lam * b) / r0) * y - kpsi * p) / I];
    };
    const rate = Math.max(cy / m, cp / I, Math.sqrt((kf + kyy) / m), Math.sqrt(kpsi / I + (2 * f11 * lam * b) / (r0 * I)));
    const dt = Math.min(2e-3, 0.8 / rate), Tend = X / V, nOut = o.n ?? 600, out = [];
    let s = [y0, 0, 0, 0], t = 0, next = 0;
    const add = (u, k, h) => u.map((x, i) => x + h * k[i]);
    while (t <= Tend + 1e-12) {
      if (t >= next - 1e-12) { out.push({ x: V * t, t, y: s[0], psi: s[2] }); next += Tend / nOut; }
      const k1 = f(s), k2 = f(add(s, k1, dt / 2)), k3 = f(add(s, k2, dt / 2)), k4 = f(add(s, k3, dt));
      s = s.map((x, i) => x + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i])); t += dt;
      if (!s.every(Number.isFinite)) break;
    }
    return out;
  }
  // curves: equilibrium cant (m), lateral acceleration in the track plane, deficiency, apparent-vertical angle
  function cant(Vkmh, R, Emm, s = 0, Gt = WS.Gt) {
    const V = Vkmh / 3.6, E = Emm / 1000, th = Math.asin(E / Gt), ac = (V * V) / R;
    const aq = ac * Math.cos(th) - G * Math.sin(th), an = ac * Math.sin(th) + G * Math.cos(th);
    const Eeq = (Gt * V * V) / (G * R);
    return { V, ac, th, aq, an, Eeq: Eeq * 1000, D: (Eeq - E) * 1000, aApprox: (G * (Eeq - E)) / Gt, phi: Math.atan2(aq, an), ap: aq * (1 + s), vEq: Math.sqrt(G * R * Math.tan(th)) * 3.6 };
  }
  const M = { WS, G, radii, curveRadius, offsetFor, klingel, kinPath, charPoly, stable, vCrit, roots, huntingMode, simulate, cant };
  (window.LabModels = window.LabModels || {})['railway-wheelsets'] = M;
  if (!L) return;

  /* ================= 1. the coned wheelset on its rails (3D) ================= */
  const EX = 20;                       // lateral exaggeration of the drawn path and handle
  const XEND = 26;                     // length of track ahead of the wheelset (m)
  // rail section (UIC 60-like): lateral u, vertical w, top of the head at w = 0
  const RAIL_HALF = [[0, 0], [0.022, -0.0015], [0.031, -0.006], [0.036, -0.015], [0.036, -0.04], [0.034, -0.049], [0.013, -0.055], [0.0085, -0.066], [0.0085, -0.128], [0.012, -0.139], [0.06, -0.157], [0.075, -0.16], [0.075, -0.172]];
  const RAIL = [...RAIL_HALF, ...RAIL_HALF.slice(1).reverse().map(([u, w]) => [-u, w])];
  const RAILY = 0.7535;                // rail centre: half gauge 0.7175 m plus half the head
  // wheel profile (radius, distance s from the axle centre outward), for conicity lam and nominal radius r0
  function wheelProfile(lam, r0) {
    const tr = (s) => r0 - lam * (s - WS.b);
    const tread = L_seq(9, (i) => { const s = 0.722 + (0.078 * i) / 8; return [tr(s), s]; });
    return {
      rim: [[r0 - 0.06, 0.68], [r0 + 0.023, 0.68], [r0 + 0.028, 0.686], [r0 + 0.026, 0.696], [r0 + 0.016, 0.707], [r0 + 0.006, 0.714], [tr(0.722) + 0.0015, 0.719], ...tread, [tr(0.8) - 0.004, 0.81], [tr(0.8) - 0.01, 0.815], [r0 - 0.06, 0.815]],
      web: [[0.095, 0.655], [0.165, 0.655], [0.19, 0.69], [0.3, 0.712], [r0 - 0.058, 0.70], [r0 - 0.058, 0.748], [0.3, 0.742], [0.19, 0.765], [0.165, 0.845], [0.095, 0.845]],
    };
  }
  // a 2D front view of wheels and rails, lateral exaggerated by ex (the 3D fallback)
  function drawFront(f, y, lam, r0, o = {}) {
    const ex = o.ex ?? 1;
    for (const sg of [1, -1]) {
      const rc = sg * RAILY;
      f.poly(RAIL.map(([u, w]) => [rc + u, w]), { c: 'ink', fill: 'muted', fo: 0.5, w: 1.2 });
      const P = wheelProfile(lam, r0).rim.map(([r, s]) => [sg * s + y * ex, r0 - r]);
      f.poly(P, { c: 'ink', fill: 'c4', fo: 0.22, w: 1.4 });
    }
  }
  D['wheelset-steering'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx;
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
      const y = v.y / 1000, lam = v.lam, r0 = v.d / 2000, Rr = radii(y, lam, r0), Lk = klingel(lam, r0), Rc = curveRadius(y, lam, r0), Rmin = curveRadius(WS.flange, lam, r0);
      st.y = y; st.lam = lam; st.r0 = r0; st.Lk = Lk;
      L.setText(st.cap1, T(tx`A wheelset on standard-gauge track: two coned wheels shrunk onto one steel axle, with brake discs and axle boxes, on flat-bottomed rails, concrete sleepers and ballast. Drag the gold ball to shift the wheelset sideways. The left wheel then rolls on a larger radius \(r_L\) than the right \(r_R\), so it travels further each turn and the wheelset steers back towards the centre and overshoots. The orange line is the path that rolling without slip produces, drawn ${EX} times wider than it is.`, tx`標準軌の軌道に載った輪軸です。2 つの円錐形の車輪が 1 本の鋼の車軸に焼きばめされ、ブレーキディスクと軸箱をもち、平底レール、コンクリート枕木、バラストの上にあります。金色の球をドラッグすると、輪軸が横にずれます。すると左の車輪は右の \(r_R\) より大きな半径 \(r_L\) で転がり、1 回転ごとに長い距離を進むので、輪軸は中心へ向かって向きを変え、行き過ぎます。オレンジの線は、すべりなしに転がるときの経路で、実際の ${EX} 倍の幅で描いています。`));
      L.setText(st.cap2, T(tx`Klingel's kinematic motion: the centre of the wheelset weaves along the track with wavelength \(\Lambda=2\pi\sqrt{r_0b/\lambda}\). The dashed lines are flange contact.`, tx`クリンゲルの幾何学的蛇行運動です。輪軸の中心は、波長 \(\Lambda=2\pi\sqrt{r_0b/\lambda}\) で軌道に沿って蛇行します。破線はフランジが接触する位置です。`));
      L.setText(st.cap3, T(tx`The curve the wheelset rounds by rolling alone, \(R=r_0b/(\lambda y)\): the further it shifts, the tighter the curve. Flange contact sets the tightest. Drag the gold point.`, tx`輪軸が転がりだけで曲がれる曲線の半径 \(R=r_0b/(\lambda y)\) です。ずれが大きいほど急な曲線を曲がれます。最も急な曲線はフランジの接触で決まります。金色の点をドラッグしてください。`));
      // 2D: Klingel path and the radius curve
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const yl = 9, f = L.fig(st.g2, { x: [0, Math.max(30, 2 * Lk)], y: [-yl, yl], aspect: 0.62, maxH: 270, xlabel: T(tx`distance along the track \(x\) (m)`, tx`軌道に沿った距離 \(x\)（m）`), ylabel: tx`\(y\) (mm)` });
      f.hline(0, { c: 'muted', w: 1 });
      for (const sg of [1, -1]) f.hline(sg * WS.flange * 1000, { c: 'c4', dash: '5 4', w: 1.4 });
      const Xmax = Math.max(30, 2 * Lk);
      f.line(L.sample(0, Xmax, 300, (x) => [x, kinPath(x, y, lam, r0).y * 1000]), { c: 'c2', w: 2.6 });
      f.vline(Lk, { c: 'muted', dash: '3 3' });
      f.text(Lk, yl * 0.88, tx`\(\Lambda=${fmt(Lk, 1)}\) m`, { small: true, anchor: 'start', dx: 5, layer: 'main' });
      f.dot(0, v.y, { c: 'hl', r: 5.5 });
      const ys = [0.5, 1, 2, 3, 4, 5, 6, 7], lg = (R) => Math.log10(R);
      const g = L.fig(st.g3, { x: [0.3, 7.6], y: [lg(80), lg(60000)], aspect: 0.62, maxH: 270, xlabel: T(tx`offset \(|y|\) (mm)`, tx`ずれ \(|y|\)（mm）`), ylabel: tx`\(R\) (m)`, ticksY: [100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000].map((R) => [lg(R), R >= 1000 ? `${R / 1000}k` : String(R)]) });
      g.line(L.sample(0.3, 7.6, 160, (a) => [a, lg(Math.min(60000, curveRadius(a / 1000, lam, r0)))]), { c: 'c1', w: 2.6 });
      g.vline(WS.flange * 1000, { c: 'c4', dash: '5 4', w: 1.4 });
      g.text(WS.flange * 1000, lg(Math.max(110, Rmin)), T('flange', 'フランジ'), { small: true, anchor: 'end', dx: -5, dy: -6, layer: 'main' });
      const ay = clamp(Math.abs(v.y), 0.3, 7.6);
      g.handle(ay, lg(clamp(curveRadius(ay / 1000, lam, r0), 80, 60000)), { c: 'hl', axis: 'x', bounds: [0.3, 7, lg(80), lg(60000)], label: tx`\(R\)`, onDrag: (x) => ctx.set('y', Math.round(clamp(x, 0, 7) * 10) / 10 * (v.y < 0 ? -1 : 1)) });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c2', label: T('kinematic path of the wheelset', '輪軸の幾何学的な経路') }, { c: 'c1', label: T('radius rounded by rolling alone', '転がりだけで曲がれる半径') }, { c: 'c4', dash: true, label: T('flange contact', 'フランジ接触') }]);
      ctx.readout([
        { k: T(tx`rolling radii \(r_L,\ r_R\)`, tx`転がり半径 \(r_L,\ r_R\)`), v: tx`\(${fmt(Rr.rL * 1000, 2)},\ ${fmt(Rr.rR * 1000, 2)}\ \mathrm{mm}\)` },
        { k: T(tx`difference \(r_L-r_R=2\lambda y\)`, tx`差 \(r_L-r_R=2\lambda y\)`), v: tx`\(${fmt(Rr.dr * 1000, 3)}\ \mathrm{mm}\)` },
        { k: T(tx`curve rounded by rolling \(R\)`, tx`転がりで曲がれる半径 \(R\)`), v: y === 0 ? T('straight', '直線') : tx`\(${fmt(Rc, 0)}\ \mathrm{m}\)`, tone: 'key' },
        { k: T(tx`Klingel wavelength \(\Lambda\)`, tx`クリンゲル波長 \(\Lambda\)`), v: tx`\(${fmt(Lk, 2)}\ \mathrm{m}\)` },
        { k: T('tightest curve before flange contact', 'フランジ接触前の最小曲線半径'), v: tx`\(${fmt(Rmin, 0)}\ \mathrm{m}\)` },
      ], T('A cylinder rolls in a straight line and a cone rolls in a circle. Two cones joined base to base outward are unstable, but joined with their larger ends inward, as wheels are, they turn back towards the centre whenever they drift. That is why trains stay on the rails without the flanges touching most of the time.', '円柱はまっすぐ転がり、円錐は円を描いて転がります。2 つの円錐を大きい端どうしを外側にしてつなぐと不安定ですが、車輪のように大きい端を内側にしてつなぐと、ずれるたびに中心へ戻ろうとします。列車がほとんどの時間フランジを当てずにレールの上を走れるのは、このためです。'));
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.9 : 0.5, maxH: 540, camera: (ctx.host.clientWidth || 900) < 560 ? [-3.0, -2.9, 2.0] : [-2.1, -2.35, 1.3], target: [1.1, 0.05, 0.3], fov: 36,
        label: T('3D wheelset on track. Drag to rotate; drag the gold ball to shift the wheelset sideways.', '軌道上の輪軸の 3D 模型。ドラッグで回転でき、金色の球をドラッグすると輪軸が横にずれます。'),
        init(S) {
          st.flat = false; const TH = S.THREE;
          const dbl = (m) => { m.side = TH.DoubleSide; return m; };
          st.M = {
            tread: dbl(S.mat('#cfd2d6', { metal: 1, rough: 0.16 })), wheel: dbl(S.mat('#6d5446', { metal: 0.55, rough: 0.62, coat: 0.05 })), axle: S.mat('#5d6166', { metal: 0.85, rough: 0.42 }),
            disc: S.mat('#a1a5aa', { metal: 0.95, rough: 0.28 }), box: S.mat('#2c3034', { metal: 0.4, rough: 0.55, coat: 0.3 }), rail: S.mat('#6f5a4a', { metal: 0.5, rough: 0.7, coat: 0.05 }),
            head: S.mat('#d7dadd', { metal: 1, rough: 0.14 }), sleeper: S.mat('#b9b4aa', { rough: 0.86, coat: 0 }), clip: S.mat('#3a3f44', { metal: 0.7, rough: 0.45 }),
          };
          const perm = new TH.Matrix4().set(0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1);   // shape x -> y, shape y -> z, extrusion z -> x
          const prism = (pts, len, x0, mat) => { const g = new TH.ExtrudeGeometry(new TH.Shape(pts.map(([a, b]) => new TH.Vector2(a, b))), { depth: len, bevelEnabled: false }); g.applyMatrix4(perm); const m = new TH.Mesh(g, mat); m.position.x = x0; m.castShadow = true; m.receiveShadow = true; S.add(m); return m; };
          // ballast bed, sleepers, fastenings, rails with polished running bands
          const X0 = -3, XL = XEND + 3;
          // ballast: a tileable cellular texture of crushed stone (about 4 cm stones, one tile per metre)
          { const N = 22, pts = [], hs0 = (i, k) => { const x = Math.sin(i * 91.17 + k * 47.31) * 43758.5453; return x - Math.floor(x); };
            for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) pts.push([(i + 0.15 + 0.7 * hs0(i * N + j, 1)) / N, (j + 0.15 + 0.7 * hs0(i * N + j, 2)) / N, 0.55 + 0.4 * hs0(i * N + j, 3)]);
            const tex = S.canvasTexture(384, 384, (u, v) => {
              let d1 = 9, d2 = 9, sh = 0.7;
              const ci = Math.floor(u * N), cj = Math.floor(v * N);
              for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const ii = (ci + a + N) % N, jj = (cj + b + N) % N, p = pts[ii * N + jj], dx = p[0] + Math.floor((ci + a) / N) - u, dy = p[1] + Math.floor((cj + b) / N) - v; const d = Math.hypot(dx, dy); if (d < d1) { d2 = d1; d1 = d; sh = p[2]; } else if (d < d2) d2 = d; }
              const edge = Math.min(1, ((d2 - d1) * N) / 0.25), g = (60 + 120 * sh) * (0.35 + 0.65 * edge);
              return [g, g * 0.97, g * 0.93];
            });
            tex.wrapT = TH.RepeatWrapping; tex.needsUpdate = true;
            st.M.ballast = S.mat('#ffffff', { map: tex, rough: 0.95, coat: 0 }); }
          prism([[-2.3, -0.75], [2.3, -0.75], [1.55, -0.22], [-1.55, -0.22]], XL - X0, X0, st.M.ballast);
          const nS = Math.floor((XL - X0) / 0.6), sl = new TH.InstancedMesh(new TH.BoxGeometry(0.26, 2.6, 0.21), st.M.sleeper, nS), mx = new TH.Matrix4();
          for (let i = 0; i < nS; i++) { mx.makeTranslation(X0 + 0.3 + i * 0.6, 0, -0.182 - 0.105); sl.setMatrixAt(i, mx); }
          sl.castShadow = true; sl.receiveShadow = true; S.add(sl);
          const cl = new TH.InstancedMesh(new TH.BoxGeometry(0.09, 0.05, 0.035), st.M.clip, nS * 4);
          for (let i = 0, k = 0; i < nS; i++) for (const yy of [RAILY - 0.1, RAILY + 0.1, -RAILY - 0.1, -RAILY + 0.1]) { mx.makeTranslation(X0 + 0.3 + i * 0.6, yy, -0.16); cl.setMatrixAt(k++, mx); }
          cl.castShadow = true; S.add(cl);
          const stones = 4000, sg = new TH.InstancedMesh(new TH.IcosahedronGeometry(0.019, 0), S.mat(new TH.Color(1, 1, 1), { rough: 0.95, coat: 0 }), stones);
          const hs = (i, k) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
          const q = new TH.Quaternion(), e = new TH.Euler(), sc = new TH.Vector3(), col = new TH.Color();
          for (let i = 0; i < stones; i++) {
            const x = X0 + hs(i, 1) * (XL - X0), yy = (hs(i, 2) * 2 - 1) * 2.1, top = Math.abs(yy) < 1.55 ? -0.215 : -0.22 - ((Math.abs(yy) - 1.55) / 0.75) * 0.53;
            e.set(hs(i, 3) * 6, hs(i, 4) * 6, hs(i, 5) * 6); q.setFromEuler(e); const s = 0.7 + 0.7 * hs(i, 6); sc.set(s, s * (0.7 + 0.5 * hs(i, 7)), s * 0.8);
            mx.compose(new TH.Vector3(x, yy, top + 0.01), q, sc); sg.setMatrixAt(i, mx); const gy = 0.3 + 0.2 * hs(i, 8); sg.setColorAt(i, col.setRGB(gy, gy * 0.98, gy * 0.95));
          }
          sg.receiveShadow = true; S.add(sg);
          for (const sgn of [1, -1]) {
            const r = prism(RAIL.map(([u, w]) => [sgn * RAILY + u, w]), XL - X0, X0, st.M.rail);
            const band = new TH.Mesh(new TH.BoxGeometry(XL - X0, 0.046, 0.003), st.M.head); band.position.set((X0 + XL) / 2, sgn * RAILY, -0.0005); band.receiveShadow = true; S.add(band);
            r.userData.noOcclude = true;
          }
          // the wheelset, in its own frame (axle along y)
          st.ws = new TH.Group(); S.add(st.ws);
          const cyl = (r, a, b, mat, seg = 40) => { const m = new TH.Mesh(new TH.CylinderGeometry(r, r, b - a, seg), mat); m.position.y = (a + b) / 2; m.castShadow = true; st.ws.add(m); return m; };
          cyl(0.082, -0.66, 0.66, st.M.axle); cyl(0.098, -0.845, -0.655, st.M.axle); cyl(0.098, 0.655, 0.845, st.M.axle);
          cyl(0.068, -1.03, -0.845, st.M.axle); cyl(0.068, 0.845, 1.03, st.M.axle);
          for (const sgn of [1, -1]) {
            cyl(0.32, sgn * 0.33 - 0.055, sgn * 0.33 + 0.055, st.M.disc, 64); cyl(0.13, sgn * 0.33 - 0.07, sgn * 0.33 + 0.07, st.M.axle);
            const bx = new TH.Group(); bx.position.y = sgn * 0.95; st.ws.add(bx);
            const hb = new TH.Mesh(new TH.CylinderGeometry(0.15, 0.15, 0.24, 40), st.M.box); hb.castShadow = true; bx.add(hb);
            const lug = new TH.Mesh(new TH.BoxGeometry(0.42, 0.2, 0.06), st.M.box); lug.position.z = 0.16; lug.castShadow = true; bx.add(lug);
            const cap = new TH.Mesh(new TH.CylinderGeometry(0.1, 0.1, 0.04, 32), st.M.disc); cap.position.y = sgn * 0.14; bx.add(cap);
          }
          st.wheels = [];
          st.rings = [S.mat('c1', { glow: 0.6, rough: 0.3 }), S.mat('c2', { glow: 0.6, rough: 0.3 })].map((mt) => { const m = new TH.Mesh(new TH.TorusGeometry(1, 0.006, 10, 120).rotateX(PI / 2), mt); st.ws.add(m); return m; });
          st.path = S.tube([[0, 0, 0], [1, 0, 0]], { r: 0.012, c: 'c2', rough: 0.35, coat: 0.4 });
          st.hdl = S.handle([0, 0, 0.02], { c: 'hl', r: 0.045, plane: [[0, 0, 1], [0, 0, 0.02]], label: T(tx`offset ×${EX}`, tx`ずれ ×${EX}`), onDrag: (p) => {
            const mm = clamp(Math.round((p.y / EX) * 1e4) / 10, -7, 7); st.ctx.set('y', mm); return [0, (mm / 1000) * EX, 0.02];
          } });
          st.lab = { L: S.label(tx`\(r_L\)`, [0, 0, 0], {}), R: S.label(tx`\(r_R\)`, [0, 0, 0], { align: 'end' }), cone: S.label(T('coned tread', '円錐踏面'), [0, 0, 0], { small: true }) };
        },
        update(S) {
          const TH = S.THREE, y2 = st.y, lam2 = st.lam, r02 = st.r0, key = `${lam2}|${r02}`;
          if (st.built !== key) {
            st.built = key;
            for (const m of st.wheels) { st.ws.remove(m); m.geometry.dispose(); }
            st.wheels = [];
            const P = wheelProfile(lam2, r02);
            for (const sgn of [1, -1]) for (const [pts, mat] of [[P.rim, st.M.tread], [P.web, st.M.wheel]]) {
              const pp = sgn > 0 ? pts : pts.slice().reverse().map(([r, s]) => [r, -s]);
              const m = new TH.Mesh(new TH.LatheGeometry([...pp, pp[0]].map(([r, s]) => new TH.Vector2(r, s)), 96), mat); m.castShadow = true; m.receiveShadow = true; st.ws.add(m); st.wheels.push(m);
            }
          }
          const R2 = radii(y2, lam2, r02);
          st.ws.position.set(0, y2, r02); st.ws.rotation.set(Math.atan2(R2.dr, 2 * WS.b), 0, 0);
          st.rings[0].scale.set(R2.rL + 0.002, 1, R2.rL + 0.002); st.rings[0].position.y = WS.b - y2;
          st.rings[1].scale.set(R2.rR + 0.002, 1, R2.rR + 0.002); st.rings[1].position.y = -WS.b - y2;
          st.path.update(L_seq(261, (i) => { const x = -0.6 + ((XEND + 0.6) * i) / 260; return [x, kinPath(x, y2, lam2, r02).y * EX, 0.006]; }));
          st.hdl.at([0, y2 * EX, 0.02]);
          st.lab.L.set([-0.35, WS.b + 0.12, 0.1]); st.lab.R.set([-0.35, -WS.b - 0.1, 0.1]); st.lab.cone.set([0.15, WS.b + 0.07, r02 * 2 + 0.03]);
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const f2 = L.fig(st.v3, { x: [-1.05, 1.05], y: [-0.2, 0.12], equal: true, axes: false, grid: false, maxH: 300 });
          drawFront(f2, y, lam, r0);
          f2.handle(y * EX, 0.09, { c: 'hl', axis: 'x', bounds: [-0.14, 0.14, -0.2, 0.12], label: T(tx`offset ×${EX}`, tx`ずれ ×${EX}`), onDrag: (x) => ctx.set('y', clamp(Math.round((x / EX) * 1e4) / 10, -7, 7)) });
          L.h('p', 'lab-cap', st.v3, T(tx`Front view of the treads and rails at true scale (wheel tops cut off); the gold handle moves ${EX} times further than the wheelset.`, tx`踏面とレールの実寸の正面図です（車輪の上部は省いています）。金色のハンドルは輪軸の ${EX} 倍動きます。`));
        },
      });
    },
  };

  /* ================= 2. hunting and the critical speed ================= */
  D['wheelset-hunting'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const V = v.V / 3.6, lam = v.lam, kp = v.kp * 1e6, Lk = klingel(lam), Vc = vCrit(lam, kp), H = huntingMode(V, lam, kp), hunting = H.sigma > 0;
      const X = clamp(7 * Lk, 100, 240), sim = simulate(V, lam, kp, 0.003, X, { n: 500 });
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`A wheelset held to its bogie frame by springs, released 3 mm off centre at this speed. Creep forces at the contacts, not inertia, steer it at low speed; at high speed its own mass and yaw inertia lag behind the steering, and above the critical speed every swing is bigger than the last until the flanges strike. The dashed curve is Klingel's pure-rolling path.`, tx`ばねで台車枠につながれた輪軸を、この速度で中心から 3 mm ずらして放します。低速では、輪軸を操舵するのは慣性ではなく接触点のクリープ力です。高速では輪軸自身の質量とヨー慣性が操舵に遅れ、危険速度を超えると振れは毎回大きくなり、ついにはフランジが当たります。破線はクリンゲルの純転がりの経路です。`));
      const yr = clamp(Math.ceil(Math.max(...sim.map((q) => Math.abs(q.y * 1000)))) + 1, 10, 24);
      const f = L.fig(c1, { x: [0, X], y: [-yr, yr], aspect: 0.6, maxH: 330, xlabel: T(tx`distance travelled \(x\) (m)`, tx`走行距離 \(x\)（m）`), ylabel: tx`\(y\) (mm)` });
      f.hline(0, { c: 'muted', w: 1 });
      for (const sg of [1, -1]) f.hline(sg * WS.flange * 1000, { c: 'c4', dash: '5 4', w: 1.4 });
      f.text(X, WS.flange * 1000, T('flange contact', 'フランジ接触'), { small: true, anchor: 'end', dy: -6, layer: 'main' });
      f.line(L.sample(0, X, 400, (x) => [x, kinPath(x, 0.003, lam).y * 1000]), { c: 'muted', w: 1.3, dash: '4 3', layer: 'under' });
      const pts = sim.map((q) => [q.x, clamp(q.y * 1000, -yr, yr)]);
      const frame = (k) => {
        f.clear('over');
        const n = Math.max(2, Math.round(k * (pts.length - 1)) + 1), sub = pts.slice(0, n);
        f.line(sub, { c: hunting ? 'c2' : 'c1', w: 2.4, layer: 'over' });
        const p = sub[sub.length - 1]; f.dot(p[0], p[1], { c: 'hl', r: 5.5, layer: 'over' });
      };
      L.h('p', 'lab-cap', c2, T(tx`Critical speed against conicity for this yaw stiffness, from the Routh–Hurwitz conditions on the wheelset's quartic. Above the curve the hunting mode grows. Drag the gold point to change speed and conicity.`, tx`このヨー剛性での危険速度を、輪軸の 4 次の特性方程式に対するラウス・フルビッツの条件から求め、円錐度に対して描いています。曲線より上では蛇行動の振動が成長します。金色の点をドラッグすると、速度と円錐度が変わります。`));
      const g = L.fig(c2, { x: [0.02, 0.4], y: [0, 700], aspect: 0.82, maxH: 330, xlabel: T(tx`conicity \(\lambda\)`, tx`円錐度 \(\lambda\)`), ylabel: tx`\(V_c\) (km/h)` });
      const cur = L.sample(0.02, 0.4, 90, (l) => [l, vCrit(l, kp) * 3.6]).filter((q) => q[1] <= 560);
      g.poly([...cur, [0.4, 700], [cur[0][0], 700]], { c: 'c2', fill: 'c2', fo: 0.14, w: 0 });
      g.line(cur, { c: 'c2', w: 2.6 });
      g.text(0.33, 640, T('hunting', '蛇行動'), { small: true, layer: 'main' }); g.text(0.07, 40, T('stable', '安定'), { small: true, anchor: 'start', layer: 'main' });
      g.handle(lam, v.V, { c: 'hl', bounds: [0.02, 0.4, 40, 500], label: T('running point', '運転点'), onDrag: (x, yy) => { ctx.set('lam', clamp(Math.round(x / 0.005) * 0.005, 0.02, 0.4), true); ctx.set('V', clamp(Math.round(yy / 5) * 5, 40, 500)); } });
      L.legend(ctx.host, [{ c: hunting ? 'c2' : 'c1', label: T('lateral displacement of the wheelset', '輪軸の横変位') }, { c: 'muted', dash: true, label: T('pure rolling (Klingel)', '純転がり（クリンゲル）') }, { c: 'c2', kind: 'fill', label: T('unstable region', '不安定な領域') }]);
      ctx.readout([
        { k: T(tx`Klingel wavelength \(\Lambda\)`, tx`クリンゲル波長 \(\Lambda\)`), v: tx`\(${fmt(Lk, 2)}\ \mathrm{m}\)` },
        { k: T(tx`kinematic frequency \(V/\Lambda\)`, tx`幾何学的な振動数 \(V/\Lambda\)`), v: tx`\(${fmt(V / Lk, 2)}\ \mathrm{Hz}\)` },
        { k: T(tx`critical speed \(V_c\)`, tx`危険速度 \(V_c\)`), v: Number.isFinite(Vc) ? tx`\(${fmt(Vc * 3.6, 0)}\ \mathrm{km/h}\)` : T('above 3600 km/h', '3600 km/h 以上'), tone: 'key' },
        { k: T(tx`hunting mode: frequency, damping ratio \(\zeta\)`, tx`蛇行動モード：振動数、減衰比 \(\zeta\)`), v: tx`\(${fmt(H.f, 2)}\ \mathrm{Hz},\ ${fmt(H.zeta, 3)}\)`, tone: hunting ? 'warn' : 'good' },
      ], hunting
        ? T('Above the critical speed the wheelset feeds energy from forward motion into its sideways swing. The linear model would grow without bound; here the flanges stop it, and the wheelset slams from rail to rail in a limit cycle. Lower conicity or stiffer yaw springs raise the critical speed.', '危険速度を超えると、輪軸は前進の運動からエネルギーを取り込み、横の振れに注ぎます。線形モデルでは際限なく大きくなりますが、ここではフランジがそれを止め、輪軸はレールからレールへとぶつかるリミットサイクルに入ります。円錐度を下げるか、ヨーのばねを硬くすると危険速度が上がります。')
        : T('Below the critical speed the creep forces damp the swing, and the wheelset settles back to the centre line. Worn wheels have higher effective conicity, which is why reprofiling them restores the speed a train can safely run at.', '危険速度より下では、クリープ力が振れを減衰させ、輪軸は中心線に戻ります。摩耗した車輪は実効的な円錐度が大きいので、車輪を削り直すと、列車が安全に走れる速度が回復します。'));
      ctx.state.anim = L.animator(ctx.host, (dt, t, lab) => { const k = clamp(t / 5, 0, 1); frame(k); lab.textContent = T(`${fmt(k * X, 0)} m of ${fmt(X, 0)} m, ${fmt(k * X / V, 2)} s`, `${fmt(X, 0)} m のうち ${fmt(k * X, 0)} m、${fmt(k * X / V, 2)} s`); return t < 5; }, { autoplay: false, once: true, initialT: 1e6, duration: 5 });
    },
  };

  /* ================= 3. curves, cant and cant deficiency ================= */
  D['railway-cant'] = {
    render(ctx, v) {
      const C = cant(v.V, v.R, v.E, v.s), Gt = WS.Gt, th = C.th;
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Looking along the track into a left-hand curve, at true scale. The outer rail is raised by the cant \(E\); drag the gold point on it. The strap hangs along the apparent gravity, the sum of gravity and the centrifugal term \(V^2/R\), and leans from the floor's normal by the passenger's angle; the coach body also rolls outward on its springs.`, tx`左に曲がる曲線を軌道に沿って見た、実寸の図です。外側のレールはカント \(E\) だけ高くなっています。その上の金色の点をドラッグしてください。つり革は、重力と遠心力の項 \(V^2/R\) を合わせた見かけの重力の向きに垂れ、床の法線から乗客の感じる角度だけ傾きます。車体もばねの上で外側へ傾きます。`));
      const f = L.fig(c1, { x: [-2.3, 2.3], y: [-0.7, 4.6], equal: true, axes: false, grid: false, maxH: 420 });
      const piv = [-Gt / 2, 0], rot = (p, a = th) => [piv[0] + (p[0] - piv[0]) * Math.cos(a) - (p[1] - piv[1]) * Math.sin(a), piv[1] + (p[0] - piv[0]) * Math.sin(a) + (p[1] - piv[1]) * Math.cos(a)];
      f.poly([[-2.3, -0.7], [2.3, -0.7], [1.75, -0.25], [-1.75, -0.25]], { c: 'muted', fill: 'muted', fo: 0.35, w: 1 });
      f.poly([[-1.3, -0.39], [1.3, -0.39], [1.3, -0.18], [-1.3, -0.18]].map((p) => rot(p)), { c: 'ink', fill: 'muted', fo: 0.55, w: 1.2 });
      for (const sx of [-Gt / 2, Gt / 2]) f.poly([[-0.036, 0], [0.036, 0], [0.036, -0.05], [0.009, -0.06], [0.009, -0.13], [0.075, -0.16], [0.075, -0.172], [-0.075, -0.172], [-0.075, -0.16], [-0.009, -0.13], [-0.009, -0.06], [-0.036, -0.05]].map(([u, w]) => rot([sx + u, w])), { c: 'ink', fill: 'ink', fo: 0.75, w: 1 });
      const roll = clamp(v.s * (C.aq / G), -0.07, 0.07), bodyRot = (p) => { const q = rot(p); const c0 = rot([0, 1.0]); const a = -roll; return [c0[0] + (q[0] - c0[0]) * Math.cos(a) - (q[1] - c0[1]) * Math.sin(a), c0[1] + (q[0] - c0[0]) * Math.sin(a) + (q[1] - c0[1]) * Math.cos(a)]; };
      // wheelset seen end on: wheel rims with flanges inside the rails, axle, bogie frame, secondary springs
      f.poly([[-1.08, 0.5], [1.08, 0.5], [1.08, 0.78], [-1.08, 0.78]].map((p) => rot(p)), { c: 'ink', fill: 'muted', fo: 0.25, w: 1.1 });
      f.seg(rot([-0.72, 0.46]), rot([0.72, 0.46]), { c: 'ink', w: 5, op: 0.8 });
      for (const sg of [-1, 1]) {
        const sx = (sg * Gt) / 2;
        f.poly([[sx - sg * 0.07, -0.028], [sx - sg * 0.07, 0.92], [sx + sg * 0.065, 0.92], [sx + sg * 0.065, -0.004], [sx - sg * 0.035, 0.0], [sx - sg * 0.045, -0.028]].map((p) => rot(p)), { c: 'ink', fill: 'c4', fo: 0.3, w: 1.2 });
        const b0 = rot([sg * 0.98, 0.78]), b1 = bodyRot([sg * 0.98, 1.1]), zz = L.seq(13, (i) => { const t = i / 12, w = i === 0 || i === 12 ? 0 : (i % 2 ? 0.07 : -0.07); return [b0[0] + (b1[0] - b0[0]) * t + w, b0[1] + (b1[1] - b0[1]) * t]; });
        f.line(zz, { c: 'ink', w: 1.4 });
      }
      const body = [[-1.42, 1.1], [1.42, 1.1], [1.42, 3.55], [1.2, 3.95], [-1.2, 3.95], [-1.42, 3.55]].map(bodyRot);
      f.poly(body, { c: 'c1', fill: 'c1', fo: 0.12, w: 1.8 });
      f.seg(bodyRot([-1.3, 1.25]), bodyRot([1.3, 1.25]), { c: 'c1', w: 1.2 });
      const top = bodyRot([0, 3.6]), Lp = 1.4, ag = [C.ac, -G], an = Math.hypot(...ag), tip = [top[0] + (Lp * ag[0]) / an, top[1] + (Lp * ag[1]) / an];
      const nrm = [Math.sin(th - roll), -Math.cos(th - roll)];
      f.seg(top, [top[0] + Lp * nrm[0], top[1] + Lp * nrm[1]], { c: 'muted', dash: '4 3', w: 1.2 });
      f.seg(top, tip, { c: 'ink', w: 1.6 }); f.circle(tip[0], tip[1], 0.09, { c: 'hl', fill: 'hl', fo: 0.9, w: 1 });
      f.arrow(tip, [tip[0], tip[1] - 0.75], { c: 'c3', w: 2 }); f.arrow(tip, [tip[0] + 0.75 * C.ac / G, tip[1]], { c: 'c2', w: 2 });
      f.text(tip[0] + 0.1, tip[1] - 0.6, tx`\(g\)`, { small: true, anchor: 'start', layer: 'main' }); f.text(tip[0] + 0.75 * C.ac / G + 0.08, tip[1] + 0.05, tx`\(V^2/R\)`, { small: true, anchor: 'start', layer: 'main' });
      f.text(-1.9, 4.35, T('curve centre ←', '← 曲線の中心'), { small: true, anchor: 'start', layer: 'main' });
      const out = rot([Gt / 2, 0]);
      f.text(out[0] + 0.2, out[1] - 0.12, tx`\(E=${fmt(v.E, 0)}\) mm`, { small: true, anchor: 'start', layer: 'main' });
      f.handle(out[0], out[1], { c: 'hl', axis: 'y', bounds: [out[0], out[0], 0, 0.18], label: tx`\(E\)`, onDrag: (x, yy) => ctx.set('E', clamp(Math.round((yy * 1000) / 5) * 5, 0, 180)) });
      L.h('p', 'lab-cap', c2, T(tx`Lateral acceleration in the plane of the track against speed on this curve and cant. It is zero at the balancing speed; above it the passenger is pushed outward (cant deficiency), below it inward (cant excess). Drag the gold point.`, tx`この曲線とカントでの、軌道面内の横加速度を速度に対して描いています。均衡速度で 0 になり、それより速いと乗客は外側へ（カント不足）、遅いと内側へ（カント超過）押されます。金色の点をドラッグしてください。`));
      const g = L.fig(c2, { x: [40, 300], y: [-1.5, 3.5], aspect: 0.8, maxH: 380, xlabel: T(tx`speed \(V\) (km/h)`, tx`速度 \(V\)（km/h）`), ylabel: tx`\(a\) (m/s²)` });
      g.hline(0, { c: 'muted', w: 1 });
      const lim = (G * 0.15) / Gt, exc = (-G * 0.11) / Gt;
      g.hline(lim, { c: 'c4', dash: '5 4', w: 1.4 }); g.text(45, lim, T('150 mm deficiency', 'カント不足 150 mm'), { small: true, anchor: 'start', dy: -6, layer: 'main' });
      g.hline(exc, { c: 'c4', dash: '5 4', w: 1.4 }); g.text(45, exc, T('110 mm excess', 'カント超過 110 mm'), { small: true, anchor: 'start', dy: 14, layer: 'main' });
      g.line(L.sample(40, 300, 260, (Vk) => [Vk, cant(Vk, v.R, v.E, v.s).aq]).filter((q) => q[1] <= 3.5 && q[1] >= -1.5), { c: 'c1', w: 2.6 });
      g.line(L.sample(40, 300, 260, (Vk) => [Vk, cant(Vk, v.R, v.E, v.s).ap]).filter((q) => q[1] <= 3.5 && q[1] >= -1.5), { c: 'c2', w: 1.8, dash: '6 4' });
      if (C.vEq >= 40 && C.vEq <= 300) g.dot(C.vEq, 0, { c: 'ink', r: 4 });
      g.handle(v.V, clamp(C.aq, -1.5, 3.5), { c: 'hl', axis: 'x', bounds: [40, 300, -1.5, 3.5], label: tx`\(V\)`, onDrag: (x) => ctx.set('V', clamp(Math.round(x / 5) * 5, 40, 300)) });
      L.legend(ctx.host, [{ c: 'c1', label: T('lateral acceleration in the track plane', '軌道面内の横加速度') }, { c: 'c2', dash: true, label: T('felt by the passenger (body roll)', '乗客が感じる横加速度（車体の傾き込み）') }, { c: 'c4', dash: true, label: T('usual comfort limits', '一般的な乗り心地の限度') }]);
      const tone = C.D > 150 || C.D < -110 ? 'warn' : 'key';
      ctx.readout([
        { k: T(tx`equilibrium cant \(E_{eq}=GV^2/gR\)`, tx`均衡カント \(E_{eq}=GV^2/gR\)`), v: tx`\(${fmt(C.Eeq, 0)}\ \mathrm{mm}\)` },
        { k: T(tx`cant deficiency \(D=E_{eq}-E\)`, tx`カント不足 \(D=E_{eq}-E\)`), v: tx`\(${fmt(C.D, 0)}\ \mathrm{mm}\)`, tone },
        { k: T(tx`lateral acceleration \(a_q\)`, tx`横加速度 \(a_q\)`), v: tx`\(${fmt(C.aq, 3)}\ \mathrm{m/s^2}\)` },
        { k: T(tx`felt by the passenger \((1+s)\,a_q\)`, tx`乗客が感じる値 \((1+s)\,a_q\)`), v: tx`\(${fmt(C.ap, 3)}\ \mathrm{m/s^2}\)`, tone: 'key' },
        { k: T('balancing speed', '均衡速度'), v: tx`\(${fmt(C.vEq, 0)}\ \mathrm{km/h}\)` },
      ], C.D > 150
        ? T('More cant deficiency than most railways allow for ordinary trains. Tilting trains run here by rolling the body inward, which cancels what the passenger feels but not the force on the rails.', 'ほとんどの鉄道が通常の列車に認めるより大きなカント不足です。振子式の列車は車体を内側へ傾けてここを走ります。乗客が感じる加速度は打ち消されますが、レールにかかる力は変わりません。')
        : T('Cant is a compromise: fast trains want more, slow and heavy freight wants less, because a train standing or crawling on a steep cant leans its weight onto the inner rail. Each line chooses its cant for its mix of traffic.', 'カントは妥協です。速い列車はもっと大きなカントを、遅くて重い貨物列車はもっと小さなカントを求めます。急なカントの上で止まったりゆっくり走ったりすると、重さが内側のレールにかかるからです。路線ごとに、走る列車の組み合わせに合わせてカントを選びます。'));
    },
  };
})();
