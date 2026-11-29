'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  // numbers for TeX: fixed decimals, never an exponent
  const fmt = (x, d = 3) => { if (!Number.isFinite(x)) return '\\infty'; const a = Number(x.toFixed(d)); return (a < 0 ? '-' : '') + String(Math.abs(a)); };
  const sci = (x, s = 3) => { if (!Number.isFinite(x)) return '\\infty'; if (x === 0) return '0'; const e = Math.floor(Math.log10(Math.abs(x))); if (e >= -2 && e <= 4) return fmt(x, Math.max(0, s - 1 - e)); const m = x / 10 ** e; return `${m.toFixed(s - 1)}\\times10^{${e}}`; };

  /* ---------------- models (no DOM) ----------------
   * 1. A puck on a frictionless turntable that turns anticlockwise at Om (rad/s). Lengths in cm, time in s. In the rotating
   *    frame (x, y) its acceleration is 2 Om (v, -u) (Coriolis) + Om^2 (x, y) (centrifugal) - g grad h (the slope of the
   *    surface). A parabolic dish h = Om^2 r^2 / 2g cancels the centrifugal term exactly (small-slope approximation), leaving
   *    u' = f v, v' = -f u with f = 2 Om: the velocity turns clockwise at rate f and the puck draws an inertial circle of
   *    radius U/f in time 2 pi/f. Seen from the room the same puck obeys X'' = -Om^2 X (an ellipse about the centre); on a flat
   *    table it moves in a straight line. turntable() integrates the rotating-frame equations by RK4; turntableExact() is the
   *    closed-form room-frame solution turned into the rotating frame, so the two can be compared.
   * 2. Geostrophic balance on an f-plane: f k x u = -(1/rho) grad p, so u_g = -(1/rho f) dp/dy, v_g = (1/rho f) dp/dx, speed
   *    |grad p|/(rho |f|). With linear surface drag k the steady balance f k x u + k u = -(1/rho) grad p gives a wind that
   *    crosses the isobars towards low pressure at atan(k/|f|). A parcel released from rest obeys
   *    u' = f v - k u - p_x/rho, v' = -f u - k v - p_y/rho and adjusts towards the balance by inertial oscillations.
   *    Pressure: a high and a low, Gaussian of scale Lg, amplitude dp (hPa); x, y in km.
   * 3. Lorenz (1963): x' = s (y - x), y' = x (r - z) - y, z' = x y - b z, the three-mode truncation of Rayleigh-Benard
   *    convection (x: roll speed, y: temperature difference between rising and sinking columns, z: distortion of the vertical
   *    temperature profile, r = Ra/Ra_c). Fixed points 0 and C+- = (+-sqrt(b(r-1)), +-sqrt(b(r-1)), r - 1); the Jacobian at C+-
   *    has characteristic polynomial l^3 + (s+b+1) l^2 + b(s+r) l + 2 s b (r-1); a Hopf bifurcation at r_H = s(s+b+3)/(s-b-1).
   *    The divergence of the flow is -(s+1+b). The largest Lyapunov exponent comes from the tangent equations (Benettin). */
  const OMEGA_E = 7.2921e-5, G = 9.81, RHO = 1.2;
  const coriolisF = (latDeg, Om = OMEGA_E) => 2 * Om * Math.sin(latDeg * DEG);

  // ---- 1. turntable ----
  const DISH_R = 30;   // cm
  function turntable(o) {
    const Om = o.Om, a = (o.alpha ?? 0) * DEG, R = o.R ?? DISH_R, Tend = o.T ?? TAU / Om, n = o.n ?? 2400, dt = Tend / n, flat = o.dish === 1;
    const c2 = flat ? Om * Om : 0;
    let x = o.r0, y = 0, u = o.U * Math.cos(a), v = o.U * Math.sin(a);
    const acc = (px, py, pu, pv) => [2 * Om * pv + c2 * px, -2 * Om * pu + c2 * py];
    const t = [0], rot = [[x, y]], vel = [[u, v]]; let hit = -1;
    for (let i = 1; i <= n; i++) {
      const [a1, b1] = acc(x, y, u, v);
      const [a2, b2] = acc(x + 0.5 * dt * u, y + 0.5 * dt * v, u + 0.5 * dt * a1, v + 0.5 * dt * b1);
      const [a3, b3] = acc(x + 0.5 * dt * (u + 0.5 * dt * a1), y + 0.5 * dt * (v + 0.5 * dt * b1), u + 0.5 * dt * a2, v + 0.5 * dt * b2);
      const [a4, b4] = acc(x + dt * (u + 0.5 * dt * a2), y + dt * (v + 0.5 * dt * b2), u + dt * a3, v + dt * b3);
      x += dt * (u + (dt / 6) * (a1 + a2 + a3)); y += dt * (v + (dt / 6) * (b1 + b2 + b3));
      u += (dt / 6) * (a1 + 2 * a2 + 2 * a3 + a4); v += (dt / 6) * (b1 + 2 * b2 + 2 * b3 + b4);
      t.push(i * dt); rot.push([x, y]); vel.push([u, v]);
      if (Math.hypot(x, y) > R) { hit = i; break; }
    }
    // the same points seen from the room: turn by +Om t
    const ine = rot.map(([px, py], i) => { const c = Math.cos(Om * t[i]), s = Math.sin(Om * t[i]); return [c * px - s * py, s * px + c * py]; });
    return { t, rot, vel, ine, hit, tEnd: t[t.length - 1] };
  }
  // closed form: room-frame position at time t, and the same point in the rotating frame
  function turntableExact(o, t) {
    const Om = o.Om, a = (o.alpha ?? 0) * DEG, Vx = o.U * Math.cos(a), Vy = o.U * Math.sin(a) + Om * o.r0;
    let X, Y;
    if (o.dish === 1) { X = o.r0 + Vx * t; Y = Vy * t; }
    else { const c = Math.cos(Om * t), s = Math.sin(Om * t); X = o.r0 * c + (Vx / Om) * s; Y = (Vy / Om) * s; }
    const c = Math.cos(Om * t), s = Math.sin(Om * t);
    return { ine: [X, Y], rot: [c * X + s * Y, -s * X + c * Y], V: [Vx, Vy] };
  }
  // the inertial circle predicted by u' = f v, v' = -f u: centre to the right of the launch velocity
  function inertialCircle(o) {
    const f = 2 * o.Om, a = (o.alpha ?? 0) * DEG, rr = o.U / f;
    return { f, r: rr, period: TAU / f, c: [o.r0 + rr * Math.sin(a), -rr * Math.cos(a)] };
  }

  // ---- 2. geostrophic wind ----
  const LG = 500;   // km, scale of the pressure systems
  function pressureField(P) {
    const A = P.dp, L2 = 2 * P.L * P.L;
    const p = (x, y) => A * (Math.exp(-((x - P.hx) ** 2 + (y - P.hy) ** 2) / L2) - Math.exp(-((x - P.lx) ** 2 + (y - P.ly) ** 2) / L2));
    // gradient in Pa/m (hPa/km x 0.1)
    const grad = (x, y) => {
      const eh = Math.exp(-((x - P.hx) ** 2 + (y - P.hy) ** 2) / L2), el = Math.exp(-((x - P.lx) ** 2 + (y - P.ly) ** 2) / L2), k = (-2 * A) / L2;
      return [0.1 * k * ((x - P.hx) * eh - (x - P.lx) * el), 0.1 * k * ((y - P.hy) * eh - (y - P.ly) * el)];
    };
    return { p, grad };
  }
  // the steady wind for a pressure gradient (Pa/m), Coriolis f and linear drag k (1/s): f k x u + k u = -grad p / rho
  function balancedWind(gx, gy, f, k, rho = RHO) {
    const Gx = -gx / rho, Gy = -gy / rho, d = f * f + k * k;
    if (d < 1e-30) return [NaN, NaN];
    return [(k * Gx + f * Gy) / d, (k * Gy - f * Gx) / d];
  }
  const geoSpeed = (grad, f, rho = RHO) => grad / (rho * Math.abs(f));
  // a parcel released from rest at (x0, y0) km, for Th hours; returns positions (km), velocities (m/s), times (h)
  function parcel(field, f, k, x0, y0, Th = 48, dtS = 300, box) {
    const acc = (x, y, u, v) => { const [gx, gy] = field.grad(x / 1000, y / 1000); return [f * v - k * u - gx / RHO, -f * u - k * v - gy / RHO]; };
    let x = x0 * 1000, y = y0 * 1000, u = 0, v = 0;
    const pts = [[x0, y0]], vel = [[0, 0]], th = [0], n = Math.round((Th * 3600) / dtS);
    for (let i = 1; i <= n; i++) {
      const h = dtS;
      const [a1, b1] = acc(x, y, u, v);
      const [a2, b2] = acc(x + 0.5 * h * u, y + 0.5 * h * v, u + 0.5 * h * a1, v + 0.5 * h * b1);
      const u2 = u + 0.5 * h * a1, v2 = v + 0.5 * h * b1, u3 = u + 0.5 * h * a2, v3 = v + 0.5 * h * b2;
      const [a3, b3] = acc(x + 0.5 * h * u2, y + 0.5 * h * v2, u3, v3);
      const [a4, b4] = acc(x + h * u3, y + h * v3, u + h * a3, v + h * b3);
      x += (h / 6) * (u + 2 * u2 + 2 * u3 + (u + h * a3)); y += (h / 6) * (v + 2 * v2 + 2 * v3 + (v + h * b3));
      u += (h / 6) * (a1 + 2 * a2 + 2 * a3 + a4); v += (h / 6) * (b1 + 2 * b2 + 2 * b3 + b4);
      pts.push([x / 1000, y / 1000]); vel.push([u, v]); th.push((i * h) / 3600);
      if (box && (x / 1000 < box[0] || x / 1000 > box[1] || y / 1000 < box[2] || y / 1000 > box[3])) break;
    }
    return { pts, vel, th };
  }

  // ---- 3. Lorenz ----
  const BETA = 8 / 3;
  function lzStep(p, s, r, b, h) {
    const F = (x, y, z) => [s * (y - x), x * (r - z) - y, x * y - b * z];
    const [x, y, z] = p, k1 = F(x, y, z), k2 = F(x + 0.5 * h * k1[0], y + 0.5 * h * k1[1], z + 0.5 * h * k1[2]);
    const k3 = F(x + 0.5 * h * k2[0], y + 0.5 * h * k2[1], z + 0.5 * h * k2[2]), k4 = F(x + h * k3[0], y + h * k3[1], z + h * k3[2]);
    return [x + (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]), y + (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]), z + (h / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2])];
  }
  function lzTraj(p0, s, r, b, Tt, h = 0.01, every = 1) {
    let p = p0.slice(); const pts = [p]; const n = Math.round(Tt / h);
    for (let i = 1; i <= n; i++) { p = lzStep(p, s, r, b, h); if (i % every === 0) pts.push(p); }
    return pts;
  }
  // two trajectories from p0 and p0 + (d0, 0, 0); separation recorded at every stored point
  function lzTwin(p0, d0, s, r, b, Tt, h = 0.005, every = 2) {
    let A = p0.slice(), B = [p0[0] + d0, p0[1], p0[2]];
    const pa = [A], pb = [B], sep = [d0], n = Math.round(Tt / h);
    for (let i = 1; i <= n; i++) {
      A = lzStep(A, s, r, b, h); B = lzStep(B, s, r, b, h);
      if (i % every === 0) { pa.push(A); pb.push(B); sep.push(Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2])); }
    }
    return { A: pa, B: pb, sep, dt: h * every };
  }
  // largest Lyapunov exponent: state and tangent vector together by RK4, renormalised every step
  function lzLyap(s, r, b, o = {}) {
    const h = o.h ?? 0.01, Tt = o.T ?? 200, trans = o.trans ?? 20;
    let p = (o.p0 ?? [1, 1, 20]).slice();
    for (let i = 0; i < trans / h; i++) p = lzStep(p, s, r, b, h);
    const F = (q) => { const [x, y, z, u, v, w] = q; return [s * (y - x), x * (r - z) - y, x * y - b * z, s * (v - u), (r - z) * u - v - x * w, y * u + x * v - b * w]; };
    let q = [p[0], p[1], p[2], 1, 0, 0], sum = 0; const n = Math.round(Tt / h);
    const add = (a, k, c) => a.map((x, i) => x + c * k[i]);
    for (let i = 0; i < n; i++) {
      const k1 = F(q), k2 = F(add(q, k1, h / 2)), k3 = F(add(q, k2, h / 2)), k4 = F(add(q, k3, h));
      q = q.map((x, j) => x + (h / 6) * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]));
      const m = Math.hypot(q[3], q[4], q[5]); sum += Math.log(m); q[3] /= m; q[4] /= m; q[5] /= m;
    }
    return sum / Tt;
  }
  const lzFixed = (r, b = BETA) => (r <= 1 ? [] : [[Math.sqrt(b * (r - 1)), Math.sqrt(b * (r - 1)), r - 1], [-Math.sqrt(b * (r - 1)), -Math.sqrt(b * (r - 1)), r - 1]]);
  const lzHopf = (s, b = BETA) => (s > b + 1 ? (s * (s + b + 3)) / (s - b - 1) : Infinity);
  const lzDiv = (s, b = BETA) => -(s + 1 + b);
  // eigenvalues of the Jacobian at C+- as [re, im] pairs: roots of l^3 + A l^2 + B l + C
  function lzEigC(s, r, b = BETA) {
    const A = s + b + 1, B = b * (s + r), C = 2 * s * b * (r - 1), P = (l) => ((l + A) * l + B) * l + C;
    let lo = -A - 50, hi = 0; for (let i = 0; i < 200; i++) { const m = 0.5 * (lo + hi); if (P(m) > 0) hi = m; else lo = m; }
    const l1 = 0.5 * (lo + hi), p = A + l1, q = B + l1 * p, disc = p * p - 4 * q;
    return disc >= 0 ? [[l1, 0], [(-p + Math.sqrt(disc)) / 2, 0], [(-p - Math.sqrt(disc)) / 2, 0]] : [[l1, 0], [-p / 2, Math.sqrt(-disc) / 2], [-p / 2, -Math.sqrt(-disc) / 2]];
  }
  // eigenvalues at the origin: -b and the roots of l^2 + (s+1) l + s(1-r)
  const lzEigO = (s, r, b = BETA) => { const d = Math.sqrt((s + 1) ** 2 + 4 * s * (r - 1)); return [(-(s + 1) + d) / 2, (-(s + 1) - d) / 2, -b]; };
  // the convection fields of Lorenz's truncation (cell height 1, aspect a = 1/sqrt 2): stream function and temperature
  const AW = 1 / Math.SQRT2;
  const rollPsi = (X, x, z) => X * Math.SQRT2 * Math.sin(PI * AW * x) * Math.sin(PI * z);
  const rollTemp = (Y, Z, r, x, z) => 1 - z + (Y * Math.SQRT2 * Math.cos(PI * AW * x) * Math.sin(PI * z) - Z * Math.sin(TAU * z)) / (PI * r);
  const nusselt = (Z, r) => 1 + (2 * Z) / r;

  // ---- contours by marching squares ----
  function contourGrid(fn, x0, x1, y0, y1, nx, ny) {
    const g = new Float64Array((nx + 1) * (ny + 1));
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) g[j * (nx + 1) + i] = fn(x0 + ((x1 - x0) * i) / nx, y0 + ((y1 - y0) * j) / ny);
    return { g, x0, x1, y0, y1, nx, ny };
  }
  function contourLevel(G0, lev) {
    const { g, x0, x1, y0, y1, nx, ny } = G0, out = [], dx = (x1 - x0) / nx, dy = (y1 - y0) / ny;
    const at = (i, j) => g[j * (nx + 1) + i];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const a = at(i, j) - lev, b = at(i + 1, j) - lev, c = at(i + 1, j + 1) - lev, d = at(i, j + 1) - lev, cr = [];
      const X = x0 + i * dx, Y = y0 + j * dy;
      if ((a > 0) !== (b > 0)) cr.push([X + (dx * a) / (a - b), Y]);
      if ((b > 0) !== (c > 0)) cr.push([X + dx, Y + (dy * b) / (b - c)]);
      if ((c > 0) !== (d > 0)) cr.push([X + dx * (1 - c / (c - d)), Y + dy]);
      if ((d > 0) !== (a > 0)) cr.push([X, Y + dy * (1 - d / (d - a))]);
      if (cr.length === 2) out.push(cr[0], cr[1], null);
      else if (cr.length === 4) out.push(cr[0], cr[1], null, cr[2], cr[3], null);
    }
    return out;
  }

  const M = { OMEGA_E, G, RHO, DISH_R, LG, BETA, coriolisF, turntable, turntableExact, inertialCircle, pressureField, balancedWind, geoSpeed, parcel, lzStep, lzTraj, lzTwin, lzLyap, lzFixed, lzHopf, lzDiv, lzEigC, lzEigO, rollPsi, rollTemp, nusselt, contourGrid, contourLevel };
  (window.LabModels = window.LabModels || {})['geophysical-fluids'] = M;

  /* ================= 1. the rotating turntable (3D) ================= */
  const SCU = 0.1, EXAG = 4, ARR = 0.5;   // scene units per cm; vertical exaggeration of the dish; arrow = velocity x 0.5 s
  const PINH = 0.72, ARRH = 0.15;       // height of the launch-point pin and of the velocity arrow above the surface
  const rotZ = (p, th) => { const c = Math.cos(th), s = Math.sin(th); return [c * p[0] - s * p[1], s * p[0] + c * p[1]]; };

  D['coriolis-turntable'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      st.anim?.stop();
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2); st.ah = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const dish = Math.round(v.dish) === 1 ? 1 : 0, Om = v.Om, o = { Om, r0: v.r0, U: v.U, alpha: v.alpha, dish };
      const run = turntable(o), ic = inertialCircle(o), f = 2 * Om, Tf = TAU / f;
      const ex = turntableExact(o, 0), V0 = Math.hypot(ex.V[0], ex.V[1]);
      let rmeas = 0; if (!dish) { for (const p of run.rot) rmeas += Math.hypot(p[0] - ic.c[0], p[1] - ic.c[1]); rmeas /= run.rot.length; }
      st.cur = { o, run, ic, dish, Om };
      const hitTxt = run.hit >= 0;

      L.setText(st.cap1, T(tx`A dry-ice puck (a brass disc under a frosted canister, floating on gas so that it slides without friction) on a laboratory turntable turning anticlockwise at \(\Omega=${fmt(Om, 2)}\) rad/s. ${dish ? 'The table is a flat plate, with rings every 5 cm.' : 'Its dish is the paraboloid a liquid takes when spun at this rate, so gravity pulls the puck inwards exactly as hard as the centrifugal force pushes it out. The rings on the dish are contours of equal height, crowding towards the rim as it steepens.'} The orange path is drawn on the turntable: it is what the camera on the arm, turning with the table, records. The blue path is what the room sees. Drag the gold spheres: the one on the pin sets the launch point, the one at the tip of the orange arrow sets the launch velocity relative to the table.${dish ? '' : tx` The teal line is the radius \(U/f\) of the inertial circle. The depth of the dish is exaggerated four times.`}`, tx`ドライアイスのパック（霜のついた容器をのせた真鍮の円板で、気体の膜に浮いて摩擦なくすべります）が、反時計回りに \(\Omega=${fmt(Om, 2)}\) rad/s で回る実験用ターンテーブルの上にあります。${dish ? 'テーブルは平らな板で、輪は 5 cm ごとです。' : '皿は、この回転数で回した液体がつくる放物面なので、重力がパックを内向きに引く力は、遠心力が外向きに押す力とちょうど釣り合います。皿の上の輪は高さの等しい線で、縁に近づいて傾きが急になるほど間隔が詰まります。'}オレンジの経路はターンテーブルに描かれたもので、腕の先でテーブルと一緒に回るカメラが記録する動きです。青い経路は部屋から見た動きです。金色の球はドラッグできます。ピンの上の球は打ち出す位置を、オレンジの矢印の先の球はテーブルに対する打ち出しの速度を決めます。${dish ? '' : tx`青緑の線は慣性円の半径 \(U/f\) です。皿の深さは 4 倍に強調しています。`}`));
      L.setText(st.cap2, T(tx`Seen from the turntable. ${dish ? 'Coriolis and centrifugal forces together: the path curls to the right and drifts outwards.' : tx`Only the Coriolis force acts: the velocity turns clockwise at \(f=2\Omega\) and the puck draws inertial circles of radius \(U/f\). Drag the gold point to change the launch velocity.`}`, tx`ターンテーブルから見た動きです。${dish ? 'コリオリ力と遠心力がともにはたらき、経路は右に曲がりながら外へずれていきます。' : tx`はたらくのはコリオリ力だけで、速度は \(f=2\Omega\) で時計回りに向きを変え、パックは半径 \(U/f\) の慣性円を描きます。金色の点をドラッグすると打ち出しの速度が変わります。`}`));
      L.setText(st.cap3, T(tx`Seen from the room. ${dish ? 'No force acts at all, so the path is a straight line.' : tx`The sloping dish pulls the puck towards the centre with \(\Omega^2 r\): an ellipse about the centre, traced once per turn of the table.`} The dashed line is a mark on the turntable.`, tx`部屋から見た動きです。${dish ? '力は何もはたらかないので、経路は直線です。' : tx`傾いた皿がパックを \(\Omega^2 r\) で中心へ引くので、中心を囲む楕円になり、テーブルが 1 回転する間に 1 周します。`}破線はターンテーブル上の印です。`));

      // ---- 2D: rotating frame ----
      const RR = DISH_R + 2;
      st.g2.replaceChildren(); st.g3.replaceChildren(); st.ah.replaceChildren();
      const fr = L.fig(st.g2, { x: [-RR, RR], y: [-RR, RR], equal: true, axes: false, grid: false, maxH: 300 });
      fr.circle(0, 0, DISH_R, { c: 'muted', w: 1.4 });
      fr.dot(0, 0, { c: 'muted', r: 2.5, layer: 'main' });
      if (!dish && ic.r > 0.3) {
        fr.circle(ic.c[0], ic.c[1], ic.r, { c: 'c3', w: 1.2, dash: '4 3' });
        fr.seg(ic.c, [ic.c[0] + ic.r * Math.cos(-PI / 4 - 0.4), ic.c[1] + ic.r * Math.sin(-PI / 4 - 0.4)], { c: 'c3', w: 1.2 });
        fr.dot(ic.c[0], ic.c[1], { c: 'c3', r: 2.8, layer: 'main' });
      }
      fr.line(run.rot, { c: 'c2', w: 2.2 });
      const tip = [v.r0 + v.U * ARR * Math.cos(v.alpha * DEG), v.U * ARR * Math.sin(v.alpha * DEG)];
      if (v.U > 0.3) fr.arrow([v.r0, 0], tip, { c: 'hl', w: 2 });
      fr.text(-RR + 1, RR - 2.5, T('rotating frame', '回転系'), { small: true, anchor: 'start', c: 'muted', layer: 'main' });
      if (hitTxt) { const e = run.rot[run.rot.length - 1]; fr.dot(e[0], e[1], { c: 'c2', r: 4, hollow: true, layer: 'main' }); }
      fr.handle(v.r0, 0, { c: 'hl', axis: 'x', bounds: [0, 20, 0, 0], label: T('launch point', '打ち出す位置'), onDrag: (x) => ctx.set('r0', Math.round(x * 2) / 2) });
      fr.handle(clamp(tip[0], -RR, RR), clamp(tip[1], -RR, RR), { c: 'hl', label: T('launch velocity', '打ち出しの速度'), onDrag: (x, y) => setVel(x - v.r0, y) });
      // ---- 2D: room frame ----
      const fi = L.fig(st.g3, { x: [-RR, RR], y: [-RR, RR], equal: true, axes: false, grid: false, maxH: 300 });
      fi.circle(0, 0, DISH_R, { c: 'muted', w: 1.4 });
      fi.dot(0, 0, { c: 'muted', r: 2.5, layer: 'main' });
      fi.line(run.ine, { c: 'c1', w: 2.2 });
      fi.dot(v.r0, 0, { c: 'hl', r: 3.5, layer: 'main' });
      if (V0 > 0.3) fi.arrow([v.r0, 0], [v.r0 + ex.V[0] * ARR, ex.V[1] * ARR], { c: 'c1', w: 1.6, op: 0.8 });
      fi.text(-RR + 1, RR - 2.5, T('room (inertial) frame', '部屋（慣性系）'), { small: true, anchor: 'start', c: 'muted', layer: 'main' });

      function setVel(dx, dy) {
        const U = clamp(Math.round((Math.hypot(dx, dy) / ARR) * 2) / 2, 0, 40);
        let al = Math.round(((Math.atan2(dy, dx) / DEG + 360) % 360) / 5) * 5; if (al >= 360) al -= 360;
        ctx.set('U', U, true); ctx.set('alpha', al);
      }
      st.setVel = setVel;

      // ---- the animation: the table turns, the puck slides ----
      const drawFrame = (tt) => {
        const i = Math.min(run.t.length - 1, Math.round((tt / run.tEnd) * (run.t.length - 1)));
        const pr = run.rot[i], pi = run.ine[i], th = Om * run.t[i];
        fr.clear('over'); fi.clear('over');
        fr.dot(pr[0], pr[1], { c: 'hl', r: 5.5 });
        fi.dot(pi[0], pi[1], { c: 'hl', r: 5.5 });
        const mk = rotZ([DISH_R, 0], th); fi.seg([0, 0], mk, { c: 'muted', w: 1.2, dash: '5 4', layer: 'over' });
        return { i, th, pi };
      };
      st.drawFrame = drawFrame;
      st.anim = L.animator(st.ah, (dt, tt, lab) => {
        const tc = Math.min(tt, run.tEnd), fr2 = drawFrame(tc);
        lab.textContent = T(`t = ${tc.toFixed(2)} s, table turned ${(fr2.th / DEG).toFixed(0)}°`, `t = ${tc.toFixed(2)} s、テーブルの回転 ${(fr2.th / DEG).toFixed(0)}°`);
        st.place3d?.(fr2.i, tc < run.tEnd);
        return tt < run.tEnd;
      }, { autoplay: false, once: true, initialT: 1e6, playLabel: T('Spin the turntable', 'ターンテーブルを回す') });

      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c2', label: T('path seen on the turntable', 'ターンテーブル上で見た経路') }, { c: 'c1', label: T('path seen from the room', '部屋から見た経路') }, ...(dish ? [] : [{ c: 'c3', dash: true, label: T(tx`inertial circle, radius \(U/f\)`, tx`慣性円、半径 \(U/f\)`) }]), { c: 'hl', kind: 'dot', label: T('puck, and the handles for launch point and velocity', 'パックと、打ち出す位置・速度のハンドル') }]);
      const items = [
        { k: T(tx`Coriolis parameter \(f=2\Omega\)`, tx`コリオリパラメーター \(f=2\Omega\)`), v: tx`\(${fmt(f, 2)}\ \mathrm{s^{-1}}\)` },
        { k: T(tx`inertial period \(2\pi/f\)`, tx`慣性周期 \(2\pi/f\)`), v: tx`\(${fmt(Tf, 2)}\ \mathrm{s}\)` },
      ];
      if (!dish) items.push({ k: T(tx`radius \(U/f\)`, tx`半径 \(U/f\)`), v: tx`\(${fmt(ic.r, 2)}\ \mathrm{cm}\)`, tone: 'key' }, { k: T('radius of the integrated path', '積分した経路の半径'), v: tx`\(${fmt(rmeas, 2)}\ \mathrm{cm}\)` });
      items.push({ k: T(tx`speed in the room \(|\mathbf u+\boldsymbol\Omega\times\mathbf r|\)`, tx`部屋での速さ \(|\mathbf u+\boldsymbol\Omega\times\mathbf r|\)`), v: tx`\(${fmt(V0, 1)}\ \mathrm{cm/s}\)` });
      if (hitTxt) items.push({ k: T('reaches the rim at', '縁に届く時刻'), v: tx`\(${fmt(run.tEnd, 2)}\ \mathrm{s}\)`, tone: 'warn' });
      const fE = coriolisF(45), rE = 10 / fE / 1000;
      ctx.readout(items, dish
        ? T(tx`On a flat table nothing balances the centrifugal force, so the turntable view mixes two effects. The Earth is not like this: its equatorial bulge plays the part of the parabolic dish, so only the Coriolis force is left in the weather.`, tx`平らなテーブルでは遠心力を打ち消すものがないので、ターンテーブルからの見え方には 2 つの効果が混ざります。地球はこうではありません。赤道のふくらみが放物面の皿の役をするので、天気に残るのはコリオリ力だけです。`)
        : T(tx`This is the Earth's situation: gravity on the slightly flattened planet cancels the centrifugal force. At latitude \(45^\circ\), \(f=2\Omega_\oplus\sin\varphi=${sci(fE, 4)}\ \mathrm{s^{-1}}\), so a 10 m/s current turns in a circle of ${fmt(rE, 0)} km every ${fmt(TAU / fE / 3600, 1)} hours.`, tx`これが地球の状況です。わずかに扁平な惑星の重力が遠心力を打ち消しています。緯度 \(45^\circ\) では \(f=2\Omega_\oplus\sin\varphi=${sci(fE, 4)}\ \mathrm{s^{-1}}\) なので、10 m/s の流れは ${fmt(TAU / fE / 3600, 1)} 時間ごとに半径 ${fmt(rE, 0)} km の円を描きます。`));

      // ---- 3D ----
      // surface height and slope in scene units, read from the current state (the scene outlives a render)
      const zS = (rcm) => { const c = st.cur; return c.dish ? 0 : EXAG * ((c.Om * c.Om * (rcm / 100) ** 2) / (2 * G)) * 100 * SCU; };
      const slopeS = (rcm) => { const c = st.cur; return c.dish ? 0 : (EXAG * c.Om * c.Om * (rcm / 100)) / G; };
      const narrow = (ctx.host.clientWidth || 900) < 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: narrow ? 0.95 : 0.9, maxH: 560, camera: [6.6, -11.2, 8.4], target: [0.75, -0.1, 0.25], fov: 33, keyDir: [0.75, -0.55, 0.85], keyIntensity: 3.4, envIntensity: 0.75,
        label: T('3D turntable: a puck slides on a rotating dish under a camera that turns with it. Drag to rotate the view; drag the gold spheres to set the launch point and velocity.', '3D のターンテーブル。一緒に回るカメラの下で、回転する皿の上をパックがすべります。ドラッグで視点を回し、金色の球をドラッグすると打ち出す位置と速度が変わります。'),
        init(S) {
          st.flat = false; st.S = S;
          const THREE = S.THREE, Rs = DISH_R * SCU, ZUP = new THREE.Vector3(0, 0, 1), YUP = new THREE.Vector3(0, 1, 0);
          const alu = S.mat('#c7ccd2', { metal: 0.95, rough: 0.27 }), steel = S.mat('#9a9fa6', { metal: 1, rough: 0.32 }), black = S.mat('#22252a', { metal: 0.75, rough: 0.42, coat: 0.25 });
          const paint = S.mat('#7f8a91', { rough: 0.55, coat: 0.3 }), rubber = S.mat('#161616', { rough: 0.92, coat: 0 }), brass = S.mat('#c9a03d', { metal: 1, rough: 0.24 });
          const solid = (m, parent, shadow = true) => { m.castShadow = shadow; m.receiveShadow = true; parent.add(m); return m; };
          // a cylinder about the vertical axis, between z0 and z1, at (x, y)
          const cyl = (parent, mat, r, z0, z1, x = 0, y = 0, rTop = r, seg = 56) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, r, z1 - z0, seg), mat); m.rotation.x = PI / 2; m.position.set(x, y, (z0 + z1) / 2); return solid(m, parent); };
          const rod = (parent, mat, a, b, r) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), dv = B.clone().sub(A), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, dv.length(), 20), mat); m.position.copy(A).addScaledVector(dv, 0.5); m.quaternion.setFromUnitVectors(YUP, dv.normalize()); return solid(m, parent); };
          const box = (parent, mat, size, at) => { const m = new THREE.Mesh(new THREE.BoxGeometry(...size), mat); m.position.set(...at); return solid(m, parent); };

          /* ---- the stand, fixed in the room: base plate on rubber feet, bearing housing, motor, belt, speed controller ---- */
          const stat = new THREE.Group(); st.stat = stat; stat.position.z = 0.25;
          { const x0 = -2.35, x1 = 5.05, y0 = -2.15, y1 = 2.15, rc = 0.3, sh = new THREE.Shape();
            sh.moveTo(x0 + rc, y0); sh.lineTo(x1 - rc, y0); sh.quadraticCurveTo(x1, y0, x1, y0 + rc); sh.lineTo(x1, y1 - rc); sh.quadraticCurveTo(x1, y1, x1 - rc, y1); sh.lineTo(x0 + rc, y1); sh.quadraticCurveTo(x0, y1, x0, y1 - rc); sh.lineTo(x0, y0 + rc); sh.quadraticCurveTo(x0, y0, x0 + rc, y0);
            const plate = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2, curveSegments: 8 }), paint); plate.position.z = -1.68; solid(plate, stat);
            for (const [fx, fy] of [[x0 + 0.4, y0 + 0.4], [x1 - 0.4, y0 + 0.4], [x1 - 0.4, y1 - 0.4], [x0 + 0.4, y1 - 0.4]]) { cyl(stat, rubber, 0.17, -1.8, -1.7, fx, fy); cyl(stat, steel, 0.06, -1.56, -1.52, fx, fy); } }
          cyl(stat, alu, 0.86, -1.56, -1.48);                                  // housing flange
          for (let j = 0; j < 6; j++) cyl(stat, steel, 0.05, -1.48, -1.44, 0.73 * Math.cos((j / 6) * TAU), 0.73 * Math.sin((j / 6) * TAU), 0.05, 6);
          cyl(stat, alu, 0.6, -1.48, -0.98); cyl(stat, alu, 0.6, -0.98, -0.9, 0, 0, 0.5);   // bearing housing with a chamfered top
          const MX = 4.25, ZB = -0.47;
          cyl(stat, paint, 0.36, -1.56, -0.86, MX, 0); cyl(stat, alu, 0.37, -0.86, -0.8, MX, 0, 0.3);
          for (let j = 0; j < 5; j++) cyl(stat, paint, 0.4, -1.42 + 0.11 * j, -1.39 + 0.11 * j, MX, 0);                   // cooling fins
          cyl(stat, steel, 0.045, -0.8, ZB + 0.1, MX, 0); cyl(stat, alu, 0.15, ZB - 0.07, ZB + 0.07, MX, 0);
          { const R1 = 1.0, R2 = 0.15, be = Math.acos((R1 - R2) / MX), pts = [];
            for (let i = 0; i <= 40; i++) { const a = be + ((TAU - 2 * be) * i) / 40; pts.push([R1 * Math.cos(a), R1 * Math.sin(a), ZB]); }
            for (let i = 1; i < 8; i++) { const t = i / 8; pts.push([R1 * Math.cos(be) + t * (MX + R2 * Math.cos(be) - R1 * Math.cos(be)), -(R1 + t * (R2 - R1)) * Math.sin(be), ZB]); }
            for (let i = 0; i <= 10; i++) { const a = -be + (2 * be * i) / 10; pts.push([MX + R2 * Math.cos(a), R2 * Math.sin(a), ZB]); }
            for (let i = 1; i < 8; i++) { const t = 1 - i / 8; pts.push([R1 * Math.cos(be) + t * (MX + R2 * Math.cos(be) - R1 * Math.cos(be)), (R1 + t * (R2 - R1)) * Math.sin(be), ZB]); }
            const belt = S.tube(pts, { closed: true, r: 0.026, c: '#161616', rough: 0.9, coat: 0, radial: 8, add: false }); stat.add(belt); }
          box(stat, black, [0.95, 0.62, 0.34], [3.95, -1.5, -1.39]);                                                          // speed controller
          cyl(stat, alu, 0.1, -1.22, -1.13, 3.75, -1.5); cyl(stat, black, 0.03, -1.22, -1.17, 4.22, -1.62);
          { const led = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 8), S.mat('#49d17d', { glow: 1.2, glowColour: '#49d17d' })); led.position.set(4.22, -1.38, -1.21); stat.add(led); }
          S.add(stat);

          /* ---- everything that turns: spindle, pulley, platter, hub, the dish, the camera on its arm, the paint on the dish ---- */
          st.grp = new THREE.Group();
          cyl(st.grp, steel, 0.16, -0.65, -0.29); cyl(st.grp, alu, 1.0, -0.29, -0.15); cyl(st.grp, black, Rs + 0.22, -0.15, -0.05, 0, 0, Rs + 0.22, 128);
          // the dish is white enamel on the light page and slate-grey anodised aluminium on the dark one, so that the two paths,
          // whose colours follow the theme, stand out on it either way
          const TH = 0.05, dishC = S.dark ? '#5a626d' : '#f6f5f1';
          st.dishM = S.surface(() => [0, 0, 0], { u: [0, Rs], v: [0, TAU], nu: 48, nv: 128, c: dishC, rough: S.dark ? 0.62 : 0.78, metal: S.dark ? 0.3 : 0, coat: 0, add: false }); st.dishM.receiveShadow = true; st.grp.add(st.dishM);
          st.wall = S.surface(() => [0, 0, 0], { u: [0, 1], v: [0, TAU], nu: 1, nv: 128, c: '#c7ccd2', metal: 0.95, rough: 0.3, add: false }); st.wall.receiveShadow = true; st.grp.add(st.wall);
          st.lip = solid(new THREE.Mesh(new THREE.TorusGeometry(Rs, 0.045, 14, 128), alu), st.grp);
          st.marks = S.lines([], { c: S.dark ? '#d5d9df' : '#4d535c', opacity: S.dark ? 0.5 : 0.75, w: 1.2, add: false }); st.grp.add(st.marks);
          st.stripe = S.lines([], { c: S.dark ? '#f1f2f4' : '#2b2f36', opacity: 0.9, w: 2, add: false }); st.grp.add(st.stripe);
          st.icRing = S.lines([], { c: 'c3', opacity: 0.95, w: 1.6, add: false }); st.grp.add(st.icRing);
          st.icDot = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.012, 24), S.mat('c3', { rough: 0.6, coat: 0 })); st.icDot.rotation.x = PI / 2; st.grp.add(st.icDot);
          st.rotPath = S.tube([[0, 0, 0], [0.1, 0, 0]], { r: 0.021, c: 'c2', rough: 0.5, coat: 0.2, glow: 0.45, radial: 8, add: false }); st.rotPath.castShadow = false; st.grp.add(st.rotPath);
          st.vArrow = S.arrow([0, 0, 0], [0.3, 0, 0], { c: 'c2', r: 0.03, head: 0.2, noShadow: true, add: false }); st.grp.add(st.vArrow);
          // the camera that rides with the table: a post clamped to the platter, a braced arm, the camera looking straight down
          { const n0 = st.grp.children.length, psi = 128 * DEG, px = (Rs + 0.3) * Math.cos(psi), py = (Rs + 0.3) * Math.sin(psi), ZA = 2.9, inx = px * 0.72, iny = py * 0.72;
            box(st.grp, alu, [0.44, 0.26, 0.2], [(Rs + 0.2) * Math.cos(psi), (Rs + 0.2) * Math.sin(psi), -0.1]).rotation.z = psi;
            rod(st.grp, alu, [px, py, -0.1], [px, py, ZA + 0.06], 0.045); rod(st.grp, alu, [px, py, ZA], [-0.12 * Math.cos(psi), -0.12 * Math.sin(psi), ZA], 0.04); rod(st.grp, alu, [px, py, ZA - 0.85], [inx, iny, ZA], 0.026);
            box(st.grp, alu, [0.16, 0.16, 0.1], [0, 0, ZA - 0.07]);
            box(st.grp, black, [0.36, 0.26, 0.22], [0, 0, ZA - 0.23]).rotation.z = psi;
            cyl(st.grp, black, 0.095, ZA - 0.47, ZA - 0.34); cyl(st.grp, S.mat('#0b0d12', { rough: 0.05, coat: 1, coatRough: 0.03 }), 0.07, ZA - 0.475, ZA - 0.47);
            // the rig throws no shadow: a soft blob wandering over the dish would read as a mark on it (the studio's
            // variance shadow map also draws every receiver as a caster, so both flags go)
            for (let j = n0; j < st.grp.children.length; j++) st.grp.children[j].castShadow = st.grp.children[j].receiveShadow = false;
            st.camZ = ZA; }
          S.add(st.grp);

          /* ---- in the room: the path the room sees, and the puck ---- */
          st.inePath = S.tube([[0, 0, 0], [0.1, 0, 0]], { r: 0.021, c: 'c1', rough: 0.5, coat: 0.2, glow: 0.45, radial: 8 }); st.inePath.castShadow = false;
          const coneG = new THREE.ConeGeometry(0.075, 0.21, 18), mkHeads = (c, parent) => [0, 1, 2].map(() => { const m = new THREE.Mesh(coneG, S.mat(c, { rough: 0.45, coat: 0.2 })); m.castShadow = false; m.visible = false; parent.add(m); return m; });
          st.rotHeads = mkHeads('c2', st.grp); st.ineHeads = mkHeads('c1', S.scene);
          // a dry-ice puck: a polished brass disc carrying a frosted canister of dry ice; the gas escapes under the disc
          st.puck = new THREE.Group();
          { const g = st.puck; cyl(g, brass, 0.24, 0.006, 0.062); cyl(g, brass, 0.24, 0.062, 0.076, 0, 0, 0.225);
            cyl(g, S.mat('#eef1f4', { rough: 0.85, coat: 0 }), 0.125, 0.076, 0.24); cyl(g, alu, 0.135, 0.24, 0.262); cyl(g, alu, 0.03, 0.262, 0.3); }
          S.add(st.puck);
          st.pin = S.lines([], { c: 'hl', opacity: 0.95, w: 1.6 });
          // the sense of rotation: a flat arrow beside the platter, fixed in the room
          { const RA = Rs + 0.62, w2 = 0.055, a0 = -158 * DEG, a1 = -124 * DEG, aT = -117 * DEG, zA = 0, mat = S.mat('ink', { rough: 0.8, coat: 0, opacity: 0.86, depthWrite: true });
            const band = S.surface((u, w) => [(RA - w2 + 2 * w2 * u) * Math.cos(w), (RA - w2 + 2 * w2 * u) * Math.sin(w), zA], { u: [0, 1], v: [a0, a1], nu: 1, nv: 40, c: 'ink', rough: 0.8, coat: 0, opacity: 0.86 }); band.castShadow = false;
            const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute([(RA - 0.17) * Math.cos(a1), (RA - 0.17) * Math.sin(a1), zA, (RA + 0.17) * Math.cos(a1), (RA + 0.17) * Math.sin(a1), zA, RA * Math.cos(aT) * 1.004, RA * Math.sin(aT) * 1.004, zA], 3)); hg.computeVertexNormals();
            const head = new THREE.Mesh(hg, mat); head.castShadow = false; S.add(head);
            st.lblOm = S.label(tx`\(\Omega\)`, [(RA + 0.34) * Math.cos(-136 * DEG), (RA + 0.34) * Math.sin(-136 * DEG), zA], { math: true, align: 'middle', dy: 14 }); }
          st.lblUf = S.label(tx`\(U/f\)`, [0, 0, 0], { math: true, c: 'c3', align: 'middle', dy: 9 });
          st.lblCam = S.label(T('camera turning with the table', 'テーブルと一緒に回るカメラ'), [0, 0, st.camZ + 0.1], { small: true, c: 'muted', dx: 8, dy: -2 });
          const toLocal = (p) => rotZ([p.x, p.y], -(st.theta || 0));
          st.hStart = S.handle([0, 0, 0], { c: 'hl', r: 0.085, plane: [[0, 0, 1], [0, 0, 0]], onDrag: (p) => {
            const q = toLocal(p), r0 = clamp(Math.round((q[0] / SCU) * 2) / 2, 0, 20); ctx.set('r0', r0);
            const w = rotZ([r0 * SCU, 0], st.theta || 0); return [w[0], w[1], zS(r0) + PINH]; } });
          st.hTip = S.handle([0, 0, 0], { c: 'hl', r: 0.07, plane: [[0, 0, 1], [0, 0, 0]], onDrag: (p) => {
            const q = toLocal(p), c = st.cur; st.setVel?.(q[0] / SCU - c.o.r0, q[1] / SCU); return null; } });
          st.hStart.castShadow = st.hTip.castShadow = false;
          const N3 = new THREE.Vector3(), T3 = new THREE.Vector3();
          const setHeads = (heads, pts, idx, upto) => heads.forEach((h, j) => {
            const i = idx[j]; h.visible = i !== undefined && i <= upto && i + 1 < pts.length;
            if (!h.visible) return;
            const a = pts[Math.max(0, i - 1)], b = pts[i + 1]; T3.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
            h.position.set(pts[i][0], pts[i][1], pts[i][2] + 0.012); h.quaternion.setFromUnitVectors(YUP, T3);
          });
          st.place3d = (i, moving) => {
            const c = st.cur, th = c.Om * c.run.t[i], pi = c.run.ine[i], rr = Math.hypot(pi[0], pi[1]), sl = slopeS(Math.min(rr, DISH_R));
            st.theta = th; st.grp.rotation.z = th;
            // the puck sits on the surface, tilted with it
            N3.set(rr > 1e-6 ? (-sl * pi[0]) / rr : 0, rr > 1e-6 ? (-sl * pi[1]) / rr : 0, 1).normalize();
            st.puck.position.set(pi[0] * SCU, pi[1] * SCU, zS(Math.min(rr, DISH_R))); st.puck.quaternion.setFromUnitVectors(ZUP, N3);
            const z0 = zS(c.o.r0), rs = rotZ([c.o.r0 * SCU, 0], th), tp = rotZ([(c.o.r0 + c.o.U * ARR * Math.cos(c.o.alpha * DEG)) * SCU, c.o.U * ARR * Math.sin(c.o.alpha * DEG) * SCU], th);
            st.hStart.at([rs[0], rs[1], z0 + PINH]); st.hStart.setPlane([0, 0, 1], [0, 0, z0 + PINH]);
            st.hTip.at([tp[0], tp[1], z0 + ARRH]); st.hTip.setPlane([0, 0, 1], [0, 0, z0 + ARRH]);
            st.hStart.enable(!moving); st.hTip.enable(!moving && c.o.U > 0.3);
            st.pin.update(moving ? [] : [[[rs[0], rs[1], z0 + 0.01], [rs[0], rs[1], z0 + PINH]]]);
            // the two paths, drawn as far as the puck has gone
            const m = moving ? Math.min(st.rp.length - 1, Math.floor(i / st.step)) : st.rp.length - 1;
            st.rotPath.update(st.rp.slice(0, m + 1)); st.inePath.update(st.ip.slice(0, m + 1));
            setHeads(st.rotHeads, st.rp, st.rHead, m); setHeads(st.ineHeads, st.ip, st.iHead, m);
            if (st.ufMid) { const q = rotZ(st.ufMid, th); st.lblUf.set([q[0], q[1], st.ufMid[2]]); }
            S.invalidate();
          };
        },
        update(S) {
          const c = st.cur, Rs = DISH_R * SCU, run = c.run, TH = 0.05;
          st.dishM.update((r, w) => [r * Math.cos(w), r * Math.sin(w), zS(r / SCU)]);
          st.wall.update((u, w) => [Rs * Math.cos(w), Rs * Math.sin(w), -TH + u * (zS(DISH_R) + TH)]);
          st.lip.position.z = zS(DISH_R);
          // paint on the dish: contours of equal height on the paraboloid (rings every 5 cm on the flat table), eight spokes,
          // and the dashed reference mark along the launch radius
          const segs = [], ringAt = (rc) => { for (let k = 0; k < 144; k++) { const a0 = (k / 144) * TAU, a1 = ((k + 1) / 144) * TAU, z = zS(rc) + 0.004; segs.push([[rc * SCU * Math.cos(a0), rc * SCU * Math.sin(a0), z], [rc * SCU * Math.cos(a1), rc * SCU * Math.sin(a1), z]]); } };
          if (c.dish) for (let rc = 5; rc < DISH_R; rc += 5) ringAt(rc); else for (let n = 1; n < 8; n++) ringAt(DISH_R * Math.sqrt(n / 8));
          for (let k = 1; k < 8; k++) { const a = (k / 8) * TAU; for (let j = 0; j < 16; j++) { const r1 = (j / 16) * DISH_R, r2 = ((j + 1) / 16) * DISH_R; segs.push([[r1 * SCU * Math.cos(a), r1 * SCU * Math.sin(a), zS(r1) + 0.004], [r2 * SCU * Math.cos(a), r2 * SCU * Math.sin(a), zS(r2) + 0.004]]); } }
          st.marks.update(segs);
          const sp = []; for (let j = 0; j < 30; j += 2) { const r1 = j, r2 = j + 1.1; sp.push([[r1 * SCU, 0, zS(r1) + 0.005], [r2 * SCU, 0, zS(r2) + 0.005]]); }
          st.stripe.update(sp);
          const lift = (p, dz) => { const r = Math.hypot(p[0], p[1]); return [p[0] * SCU, p[1] * SCU, zS(Math.min(r, DISH_R)) + dz]; };
          const step = Math.max(1, Math.floor(run.rot.length / 300)); st.step = step;
          const pick = (arr, dz) => { const out = []; for (let i = 0; i < arr.length; i += step) out.push(lift(arr[i], dz)); const e = lift(arr[arr.length - 1], dz), q = out[out.length - 1]; if (Math.hypot(e[0] - q[0], e[1] - q[1]) > 1e-9) out.push(e); return out; };
          st.rp = pick(run.rot, 0.022); st.ip = pick(run.ine, 0.07);
          // arrowheads along each path, at fractions of its length
          const headIdx = (pts) => { const s = [0]; for (let i = 1; i < pts.length; i++) s.push(s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const Lt = s[s.length - 1], fr = Lt > 2.2 ? [0.2, 0.52, 0.84] : Lt > 0.8 ? [0.55] : []; return fr.map((f) => { let i = 1; while (i < s.length - 2 && s[i] < f * Lt) i++; return i; }); };
          st.rHead = headIdx(st.rp); st.iHead = headIdx(st.ip);
          // the inertial circle the theory predicts: its centre, and the radius U/f out to the launch point
          const inDish = Math.hypot(c.ic.c[0], c.ic.c[1]) < DISH_R - 0.5;
          if (!c.dish && c.ic.r > 0.3) {
            const ring = []; for (let k = 0; k < 120; k += 2) { const a0 = (k / 120) * TAU, a1 = ((k + 1.2) / 120) * TAU, p0 = [c.ic.c[0] + c.ic.r * Math.cos(a0), c.ic.c[1] + c.ic.r * Math.sin(a0)], p1 = [c.ic.c[0] + c.ic.r * Math.cos(a1), c.ic.c[1] + c.ic.r * Math.sin(a1)]; if (Math.hypot(...p0) < DISH_R && Math.hypot(...p1) < DISH_R) ring.push([lift(p0, 0.007), lift(p1, 0.007)]); }
            if (inDish && c.ic.r > 1.2) { const n = 10; for (let j = 0; j < n; j++) { const t0 = j / n, t1 = (j + 1) / n, P = (t) => lift([c.ic.c[0] + t * (c.o.r0 - c.ic.c[0]), c.ic.c[1] * (1 - t)], 0.008); ring.push([P(t0), P(t1)]); } }
            st.icRing.update(ring);
          } else st.icRing.update([]);
          const showC = !c.dish && c.ic.r > 1.2 && inDish;
          st.icDot.visible = showC; st.lblUf.show(showC);
          if (showC) { const q = lift(c.ic.c, 0.008); st.icDot.position.set(q[0], q[1], q[2]); { const k2 = 1 + 2.2 / Math.max(c.ic.r, 1e-6); st.ufMid = lift([c.ic.c[0] + k2 * (c.ic.c[0] - c.o.r0), (1 + k2) * c.ic.c[1]], 0.02); } } else st.ufMid = null;
          const s0 = [c.o.r0 * SCU, 0, zS(c.o.r0) + ARRH], vv = [c.o.U * ARR * Math.cos(c.o.alpha * DEG) * SCU, c.o.U * ARR * Math.sin(c.o.alpha * DEG) * SCU, 0];
          st.vArrow.set(s0, vv); st.vArrow.visible = c.o.U > 0.3;
          st.place3d(run.t.length - 1, false);
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const c = st.cur, RR2 = DISH_R + 2;
          const f2 = L.fig(st.v3, { x: [-RR2, RR2], y: [-RR2, RR2], equal: true, axes: false, grid: false, maxH: 460 });
          f2.circle(0, 0, DISH_R, { c: 'muted', w: 1.4 });
          f2.line(c.run.rot, { c: 'c2', w: 2.2 }); f2.line(c.run.ine, { c: 'c1', w: 2.2 });
          f2.dot(c.o.r0, 0, { c: 'hl', r: 5, layer: 'main' });
          L.h('p', 'lab-cap', st.v3, T('Both paths from above, on one figure.', '2 つの経路を上から 1 枚の図に描いたものです。'));
        },
      });
    },
  };

  /* ================= 2. geostrophic wind ================= */
  const BX = [-1500, 1500, -900, 900];
  D['geostrophic-wind'] = {
    render(ctx, v) {
      const st = ctx.state;
      st.anim?.stop();
      if (!st.P) st.P = { hx: -650, hy: 180, lx: 600, ly: -120, rx: 250, ry: -500 };
      const P = { ...st.P, dp: v.dp, L: LG }, fld = pressureField(P), lat = v.lat, f = coriolisF(lat), k = v.k * 1e-5;
      const bal = (x, y) => { const [gx, gy] = fld.grad(x, y); return balancedWind(gx, gy, f, k); };
      const noBal = Math.abs(f) < 1e-9 && k < 1e-12;
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const isoStep = v.dp <= 12 ? 2 : 4;
      L.h('p', 'lab-cap', c1, T(tx`Surface pressure around a high (H) and a low (L), isobars every ${isoStep} hPa, with the balanced wind as arrows at latitude \(${fmt(lat, 0)}^\circ\). The orange path is a parcel of air released from rest at the gold point, integrated for 48 hours with the full equations of motion. Drag H, L and the release point.`, tx`高気圧（H）と低気圧（L）のまわりの地上気圧です。等圧線は ${isoStep} hPa ごとで、矢印は緯度 \(${fmt(lat, 0)}^\circ\) での釣り合った風です。オレンジの経路は、金色の点で静止状態から放した空気塊を、運動方程式そのもので 48 時間追ったものです。H、L、放す点をドラッグできます。`));
      const mf = L.fig(c1, { x: [BX[0], BX[1]], y: [BX[2], BX[3]], equal: true, axes: false, grid: false, maxH: 460 });
      mf.raster((x, y) => clamp(fld.p(x, y) / v.dp, -1, 1) * 0.85, { cmap: 'div' });
      const grid = contourGrid(fld.p, BX[0], BX[1], BX[2], BX[3], 150, 90);
      for (let lev = -40; lev <= 40; lev += isoStep) { if (lev === 0 || Math.abs(lev) >= v.dp) continue; mf.line(contourLevel(grid, lev), { c: 'ink', w: lev % (2 * isoStep) === 0 ? 1.3 : 0.9, op: 0.55 }); }
      if (!noBal) mf.field(bal, { n: 17, c: 'ink', len: 0.85 });
      // the parcel
      const pr = parcel(fld, f, k, P.rx, P.ry, 48, 300, BX);
      mf.line(pr.pts, { c: 'c2', w: 2.4 });
      pr.pts.forEach((p, i) => { if (i > 0 && Math.round(pr.th[i] * 12) % 72 === 0) mf.dot(p[0], p[1], { c: 'c2', r: 3, layer: 'main' }); });
      // scale bar
      mf.seg([BX[0] + 80, BX[2] + 70], [BX[0] + 580, BX[2] + 70], { c: 'ink', w: 2 });
      mf.text(BX[0] + 330, BX[2] + 70, '500 km', { small: true, dy: -7, layer: 'main' });
      mf.text(P.hx, P.hy, 'H', { dx: 14, dy: -12, anchor: 'start', layer: 'main' });
      mf.text(P.lx, P.ly, 'L', { dx: 14, dy: -12, anchor: 'start', layer: 'main' });
      const lim = [BX[0] + 60, BX[1] - 60, BX[2] + 60, BX[3] - 60];
      mf.handle(P.hx, P.hy, { c: 'pos', bounds: lim, label: T('high pressure centre', '高気圧の中心'), onDrag: (x, y) => { st.P.hx = x; st.P.hy = y; ctx.redraw(); } });
      mf.handle(P.lx, P.ly, { c: 'neg', bounds: lim, label: T('low pressure centre', '低気圧の中心'), onDrag: (x, y) => { st.P.lx = x; st.P.ly = y; ctx.redraw(); } });
      mf.handle(P.rx, P.ry, { c: 'hl', bounds: lim, label: T('release point', '放す点'), onDrag: (x, y) => { st.P.rx = x; st.P.ry = y; ctx.redraw(); } });

      // force balance at the release point
      const [gx, gy] = fld.grad(P.rx, P.ry), gm = Math.hypot(gx, gy), ub = balancedWind(gx, gy, f, k), sb = Math.hypot(ub[0], ub[1]);
      const pgf = [-gx / RHO, -gy / RHO], cor = noBal ? [0, 0] : [f * ub[1], -f * ub[0]], fri = noBal ? [0, 0] : [-k * ub[0], -k * ub[1]];
      L.h('p', 'lab-cap', c2, T(tx`The forces per unit mass on air moving with the balanced wind at the release point (\(10^{-3}\ \mathrm{m/s^2}\)). The pressure-gradient force points to low pressure; the Coriolis force is at right angles to the wind${lat < 0 ? ', to its left in the southern hemisphere' : ', to its right in the northern hemisphere'}; with friction the three close into a triangle and the wind leans towards the low.`, tx`放す点で、釣り合った風とともに動く空気にはたらく単位質量あたりの力です（\(10^{-3}\ \mathrm{m/s^2}\)）。気圧傾度力は低圧側を向き、コリオリ力は風に直角で、${lat < 0 ? '南半球では風の左向き' : '北半球では風の右向き'}です。摩擦があると 3 つの力が三角形を閉じ、風は低気圧側に傾きます。`));
      const Fm = Math.max(1e-9, Math.hypot(...pgf)) * 1000, R0 = 1.2;
      const ff = L.fig(c2, { x: [-2.1 * Fm, 2.1 * Fm], y: [-R0 * Fm, R0 * Fm], equal: true, axes: false, grid: false, maxH: 250 });
      ff.seg([-2.1 * Fm, 0], [2.1 * Fm, 0], { c: 'grid', w: 1 }); ff.seg([0, -R0 * Fm], [0, R0 * Fm], { c: 'grid', w: 1 });
      const lab = (vec, s, c) => { const m = Math.hypot(...vec); if (m < 0.04 * Fm) return; const ux = vec[0] / m, uy = vec[1] / m, side = Math.abs(uy) < 0.5 ? [0, 1] : [ux >= 0 ? 1 : -1, 0], off = 0.13 * Fm; ff.text(0.55 * vec[0] + side[0] * off, 0.55 * vec[1] + side[1] * off, s, { small: true, c, anchor: side[0] > 0 ? 'start' : side[0] < 0 ? 'end' : 'middle', dy: 4, layer: 'main' }); };
      const P3 = pgf.map((q) => q * 1000), C3 = cor.map((q) => q * 1000), F3 = fri.map((q) => q * 1000);
      ff.arrow([0, 0], P3, { c: 'c4', w: 2.4 }); lab(P3, T('pressure gradient', '気圧傾度力'), 'c4');
      if (!noBal) {
        ff.arrow([0, 0], C3, { c: 'c3', w: 2.4 }); lab(C3, T('Coriolis', 'コリオリ力'), 'c3');
        if (k > 0) { ff.arrow([0, 0], F3, { c: 'muted', w: 2.2 }); lab(F3, T('friction', '摩擦'), 'muted'); }
        const um = Math.max(1e-9, sb), wv = [(ub[0] / um) * 0.9 * Fm, (ub[1] / um) * 0.9 * Fm];
        ff.arrow([0, 0], wv, { c: 'c1', w: 1.8, dash: '5 4' }); lab(wv, T('wind', '風'), 'c1');
      }
      // speed against time
      L.h('p', 'lab-cap', c2, T(tx`The parcel's speed (orange) against the balanced speed at its position (blue, dashed). It overshoots and oscillates about the balance with close to the inertial period \(2\pi/|f|\) (grey lines); inside the spin of a low the oscillation is a little faster, outside a high a little slower.`, tx`空気塊の速さ（オレンジ）と、その位置での釣り合った速さ（青の破線）です。釣り合いを行き過ぎ、慣性周期 \(2\pi/|f|\)（灰色の線）に近い周期でそのまわりを振動します。低気圧の回転の中では振動は少し速く、高気圧のまわりでは少し遅くなります。`));
      const spd = pr.vel.map((q, i) => [pr.th[i], Math.hypot(q[0], q[1])]);
      const sbal = noBal ? [] : pr.pts.map((p, i) => { const w = bal(p[0], p[1]); return [pr.th[i], Math.hypot(w[0], w[1])]; });
      let smax = 5; spd.forEach((p) => { smax = Math.max(smax, p[1]); }); sbal.forEach((p) => { if (Number.isFinite(p[1])) smax = Math.max(smax, Math.min(p[1], 3 * smax)); });
      const ytop = Math.min(120, smax * 1.3);
      const sf = L.fig(c2, { x: [0, 48], y: [0, ytop], aspect: 0.5, maxH: 220, xlabel: T('time (hours)', '時間（時）'), ylabel: 'm/s', ticksX: [0, 12, 24, 36, 48].map((q) => [q, String(q)]) });
      const Ti = Math.abs(f) > 1e-9 ? TAU / Math.abs(f) / 3600 : Infinity;
      for (let m = 1; m * Ti <= 48; m++) sf.vline(m * Ti, { c: 'muted', dash: '3 4', w: 1 });
      if (sbal.length) sf.line(sbal.map((p) => [p[0], Math.min(p[1], ytop)]), { c: 'c1', w: 1.8, dash: '6 4' });
      sf.line(spd.map((p) => [p[0], Math.min(p[1], ytop)]), { c: 'c2', w: 2.2 });
      const ah = L.h('div', '', c2);
      st.anim = L.animator(ah, (dt, tt, labEl) => {
        const th = Math.min(48, tt * 6); let i = 0; while (i < pr.th.length - 1 && pr.th[i] < th) i++;
        mf.clear('over'); sf.clear('over');
        const p = pr.pts[i]; mf.dot(p[0], p[1], { c: 'hl', r: 6 }); sf.dot(pr.th[i], Math.min(spd[i][1], ytop), { c: 'hl', r: 4.5 });
        labEl.textContent = T(`t = ${pr.th[i].toFixed(0)} h, speed ${spd[i][1].toFixed(1)} m/s`, `t = ${pr.th[i].toFixed(0)} 時間、速さ ${spd[i][1].toFixed(1)} m/s`);
        return th < Math.min(48, pr.th[pr.th.length - 1]);
      }, { autoplay: false, once: true, initialT: 1e6, playLabel: T('Release the parcel', '空気塊を放す') });

      L.legend(ctx.host, [{ c: 'pos', kind: 'fill', label: T('high pressure', '高気圧') }, { c: 'neg', kind: 'fill', label: T('low pressure', '低気圧') }, { c: 'ink', label: T('isobars and balanced wind', '等圧線と釣り合った風') }, { c: 'c2', label: T('parcel released from rest (dots every 6 h)', '静止から放した空気塊（点は 6 時間ごと）') }]);
      const vg = noBal || Math.abs(f) < 1e-9 ? Infinity : geoSpeed(gm, f), ang = Math.abs(f) < 1e-9 ? 90 : Math.atan(k / Math.abs(f)) / DEG;
      const vmax = (v.dp * 100 * Math.exp(-0.5)) / (RHO * Math.max(Math.abs(f), 1e-12) * LG * 1000), Ro = vmax / (Math.max(Math.abs(f), 1e-12) * LG * 1000);
      ctx.readout([
        { k: T(tx`\(f=2\Omega\sin\varphi\)`, tx`\(f=2\Omega\sin\varphi\)`), v: tx`\(${sci(f, 3)}\ \mathrm{s^{-1}}\)` },
        { k: T(tx`geostrophic speed \(|\nabla p|/\rho |f|\) at the gold point`, tx`金色の点での地衡風速 \(|\nabla p|/\rho |f|\)`), v: Number.isFinite(vg) ? tx`\(${fmt(vg, 1)}\ \mathrm{m/s}\)` : tx`\(\infty\)`, tone: 'key' },
        ...(k > 0 ? [{ k: T('wind with friction, angle across isobars', '摩擦がある風、等圧線を横切る角'), v: tx`\(${fmt(sb, 1)}\ \mathrm{m/s},\ ${fmt(ang, 0)}^\circ\)` }] : []),
        { k: T(tx`Rossby number \(U/fL\) of the systems`, tx`この系のロスビー数 \(U/fL\)`), v: Number.isFinite(Ro) && Ro < 1e3 ? tx`\(${fmt(Ro, 2)}\)` : tx`\(\infty\)`, tone: Ro > 1 ? 'warn' : undefined },
        { k: T(tx`inertial period \(2\pi/|f|\)`, tx`慣性周期 \(2\pi/|f|\)`), v: Number.isFinite(Ti) ? tx`\(${fmt(Ti, 1)}\ \mathrm{h}\)` : tx`\(\infty\)` },
      ], Ro > 1
        ? T('Near the equator f is small, the Rossby number exceeds one, and the geostrophic balance fails: air flows more directly from high to low pressure, and the tropics have no simple link between pressure maps and winds.', '赤道付近では f が小さく、ロスビー数が 1 を超え、地衡風の釣り合いは成り立ちません。空気は高圧から低圧へより直接的に流れ、熱帯では気圧配置と風の間に単純な関係がありません。')
        : T(tx`Buys Ballot's law: ${lat >= 0 ? 'in the northern hemisphere, with the wind at your back, low pressure is on your left, and air circles a low anticlockwise' : 'in the southern hemisphere, with the wind at your back, low pressure is on your right, and air circles a low clockwise'}. Friction near the ground turns the wind towards the low, which is how lows slowly fill.`, tx`バイス・バロットの法則：${lat >= 0 ? '北半球では、風を背に受けて立つと低気圧は左手にあり、空気は低気圧のまわりを反時計回りに回ります' : '南半球では、風を背に受けて立つと低気圧は右手にあり、空気は低気圧のまわりを時計回りに回ります'}。地面近くの摩擦は風を低気圧側へ向け、それによって低気圧はゆっくり埋まっていきます。`));
    },
  };

  /* ================= 3. the Lorenz system (3D) ================= */
  const LK = 0.085, LZ0 = 25, TW = 26;   // scene scale, z offset, twin run length
  // the scene scale shrinks for rho > 28 so that the larger attractor still fits; the floor (z = 0) stays put
  let SK = LK, SZ = LZ0;
  const setScale = (r) => { const q = Math.max(1, r / 28); SK = LK / q; SZ = LZ0 * q; };
  const toS = (p) => [p[0] * SK, p[1] * SK, (p[2] - SZ) * SK];
  D['lorenz-convection'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      st.anim?.stop();
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2); st.ah = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      if (!st.p0) st.p0 = [-7.5, -3.2, 27];
      const s = v.sigma, r = v.rho, b = BETA, d0 = 10 ** v.sep;
      setScale(r);
      const tw = lzTwin(st.p0, d0, s, r, b, TW, 0.005, 2), bg = lzTraj(st.p0, s, r, b, 90, 0.01, 1);
      const key = s + '|' + r; if (st.lkey !== key) { st.lam = lzLyap(s, r, b, { T: 150, h: 0.01, trans: 15 }); st.lkey = key; }
      const lam = st.lam, fx = lzFixed(r, b), rH = lzHopf(s, b), div = lzDiv(s, b);
      const eig = r > 1 ? lzEigC(s, r, b) : null, reMax = eig ? Math.max(...eig.map((e) => e[0])) : null;
      const reach = (() => { for (let i = 0; i < tw.sep.length; i++) if (tw.sep[i] >= 1) return i * tw.dt; return null; })();
      // the unstable manifold of the rest state (rho > 1): start a hair along the unstable eigenvector (sigma, lambda_u + sigma, 0),
      // on either side, and follow each solution through its first swing round the far steady state
      const eo = lzEigO(s, r, b), wu = [];
      if (r > 1 && eo[0] > 1e-3) { const vn = Math.hypot(s, eo[0] + s), eps = 1e-3, Tm = Math.min(14, Math.log(1 / eps) / eo[0] + 1.35); for (const sg of [1, -1]) wu.push(lzTraj([(sg * eps * s) / vn, (sg * eps * (eo[0] + s)) / vn, 0], s, r, b, Tm, 0.005, 2)); }
      st.cur = { tw, bg, fx, s, r, wu };
      const regime = r < 1 ? 0 : reMax < 0 ? 1 : 2;

      const gsp = r > 34 ? 20 : 10;
      L.setText(st.cap1, T(tx`Two solutions of the Lorenz equations (\(\sigma=${fmt(s, 1)}\), \(\beta=8/3\), \(\rho=${fmt(r, 1)}\)) for \(t\le ${TW}\), started \(10^{${v.sep}}\) apart: blue, and orange inside it until they separate. Both tubes start pale and deepen with time, and each ends in a bead, so the strands that have parted stand out. The thin grey curve is one longer solution. ${r > 1 ? tx`The dark spheres are the rest state and the steady convection states \(C_\pm\), which lie at the height \(z=\rho-1\) (dashed line); the purple curve is the unstable manifold of the rest state, the two paths by which the fluid leaves rest.` : 'The dark sphere is the rest state.'} The axes show \(x\) and \(y\) on the floor \(z=0\) and \(z\) upwards, with grid lines ${gsp} apart; the \(z\) axis is itself a solution, sinking straight to rest. Drag the gold sphere to move the starting point.`, tx`ローレンツ方程式（\(\sigma=${fmt(s, 1)}\)、\(\beta=8/3\)、\(\rho=${fmt(r, 1)}\)）の 2 つの解を \(t\le ${TW}\) まで描いたものです。出発点は \(10^{${v.sep}}\) だけ離れていて、青の内側にオレンジが隠れ、離れると現れます。どちらの管も初めは淡く、時間とともに濃くなり、最後に玉がついているので、分かれたあとの線を見分けられます。細い灰色の曲線はもっと長い 1 つの解です。${r > 1 ? tx`濃い色の球は静止状態と定常な対流の状態 \(C_\pm\) で、\(C_\pm\) は高さ \(z=\rho-1\)（破線）にあります。紫の曲線は静止状態の不安定多様体、つまり流体が静止から離れていく 2 本の道筋です。` : '濃い色の球は静止状態です。'}軸は床 \(z=0\) の上の \(x\)、\(y\) と上向きの \(z\) で、格子の間隔は ${gsp} です。\(z\) 軸はそれ自体が 1 つの解で、まっすぐ静止状態に沈みます。金色の球をドラッグすると出発点が動きます。`));
      L.setText(st.cap2, T(tx`What the three numbers mean: a convection cell heated from below, its temperature (red warm, blue cool) and the streamlines of the roll, rebuilt from \(x\), \(y\), \(z\) at the time marked below. The sign of \(x\) is the direction the rolls turn.`, tx`3 つの数の意味です。下から温められた対流の箱の温度（赤が暖、青が冷）と、ロールの流線を、下の図で印をつけた時刻の \(x\)、\(y\)、\(z\) から組み立てています。\(x\) の符号がロールの回る向きです。`));
      L.setText(st.cap3, T(tx`The distance between the two solutions on a logarithmic scale. It grows like \(e^{\lambda t}\) with the largest Lyapunov exponent \(\lambda\) (dashed), until it is as large as the attractor.`, tx`2 つの解の距離を対数目盛りで描いたものです。最大リアプノフ指数 \(\lambda\) を使った \(e^{\lambda t}\)（破線）のように増え、アトラクターと同じ大きさになると止まります。`));

      // ---- convection cell ----
      st.g2.replaceChildren(); st.g3.replaceChildren(); st.ah.replaceChildren();
      const WX = 2 / AW;
      const cf = L.fig(st.g2, { x: [0, WX], y: [0, 1], equal: true, axes: false, grid: false, maxH: 200 });
      cf.seg([0, 0], [WX, 0], { c: 'pos', w: 4 }); cf.seg([0, 1], [WX, 1], { c: 'neg', w: 4 });
      const drawCell = (p) => {
        const [X, Y, Z] = p;
        cf.raster((x, z) => clamp(2 * rollTemp(Y, Z, r, x, z) - 1, -1, 1) * 0.9, { cmap: 'div', res: 4, refine: false });
        cf.clear('over');
        const amp = Math.abs(X), g2 = contourGrid((x, z) => rollPsi(1, x, z), 0, WX, 0, 1, 56, 20);
        if (amp > 0.05) {
          const op = clamp(0.35 + amp / 15, 0.35, 1);
          for (const lev of [0.25, 0.55, 0.85].flatMap((q) => [q * Math.SQRT2, -q * Math.SQRT2])) cf.line(contourLevel(g2, lev), { c: 'ink', w: 1.3, op, layer: 'over' });
          for (const xc of [WX / 4, (3 * WX) / 4]) {
            const u = -X * Math.SQRT2 * Math.sin(PI * AW * xc) * PI * Math.cos(PI * 0.86), sg = Math.sign(u) || 1;
            cf.arrow([xc - sg * 0.12, 0.86], [xc + sg * 0.14, 0.86], { c: 'ink', w: 2, layer: 'over' });
          }
        }
      };
      st.drawCell = drawCell;
      // ---- separation ----
      const ylo = Math.floor(v.sep) - 0.5, yhi = 3.4;
      const sf = L.fig(st.g3, { x: [0, TW], y: [ylo, yhi], aspect: 0.5, maxH: 230, xlabel: T(tx`time \(t\)`, tx`時間 \(t\)`), ylabel: tx`\(\log_{10}|\delta|\)` });
      sf.line(tw.sep.map((q, i) => [i * tw.dt, Math.log10(Math.max(q, 1e-300))]).filter((p) => p[1] >= ylo - 1), { c: 'c3', w: 2 });
      if (lam > 0.02) sf.line([[0, v.sep], [Math.min(TW, (yhi - v.sep) / (lam / Math.LN10)), Math.min(yhi, v.sep + (lam / Math.LN10) * TW)]], { c: 'hl', w: 1.6, dash: '6 4' });
      sf.hline(0, { c: 'muted', dash: '3 4', w: 1 });
      const drawMark = (tt) => { sf.clear('over'); const i = Math.min(tw.sep.length - 1, Math.round(tt / tw.dt)); sf.vline(tt, { c: 'hl', w: 1.4, dash: false, layer: 'over' }); sf.dot(tt, Math.log10(Math.max(tw.sep[i], 1e-300)), { c: 'hl', r: 4 }); return i; };
      st.anim = L.animator(st.ah, (dt, tt, labEl) => {
        const tc = Math.min(TW, tt * 1.6), i = drawMark(tc);
        drawCell(tw.A[i]);
        st.placeBeads?.(i, tc < TW);
        labEl.textContent = T(`t = ${tc.toFixed(1)}, separation ${tw.sep[i].toExponential(1)}`, `t = ${tc.toFixed(1)}、距離 ${tw.sep[i].toExponential(1)}`);
        return tc < TW;
      }, { autoplay: false, once: true, initialT: 1e6, playLabel: T('Run both solutions', '2 つの解を走らせる') });

      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c1', label: T('solution A', '解 A') }, { c: 'c2', label: T(tx`solution B, started \(10^{${v.sep}}\) away`, tx`解 B（\(10^{${v.sep}}\) 離れて出発）`) }, { c: 'c3', label: T('their distance', '2 つの距離') }, { c: 'hl', dash: true, label: T(tx`\(e^{\lambda t}\)`, tx`\(e^{\lambda t}\)`) }, { c: 'muted', label: T('one longer solution', 'もっと長い 1 つの解') }, ...(r > 1 ? [{ c: 'c4', label: T('unstable manifold of the rest state', '静止状態の不安定多様体') }] : [])]);
      const cpm = fx.length ? tx`\((\pm${fmt(fx[0][0], 2)},\ \pm${fmt(fx[0][1], 2)},\ ${fmt(fx[0][2], 1)})\)` : T('none', 'なし');
      ctx.readout([
        { k: T(tx`steady rolls \(C_\pm=(\pm\sqrt{\beta(\rho-1)},\pm\sqrt{\beta(\rho-1)},\rho-1)\)`, tx`定常なロール \(C_\pm=(\pm\sqrt{\beta(\rho-1)},\pm\sqrt{\beta(\rho-1)},\rho-1)\)`), v: cpm },
        { k: T(tx`Hopf point \(\rho_H=\sigma(\sigma+\beta+3)/(\sigma-\beta-1)\)`, tx`ホップ分岐点 \(\rho_H=\sigma(\sigma+\beta+3)/(\sigma-\beta-1)\)`), v: Number.isFinite(rH) ? tx`\(${fmt(rH, 2)}\)` : tx`\(\infty\)` },
        { k: T(tx`largest Lyapunov exponent \(\lambda\)`, tx`最大リアプノフ指数 \(\lambda\)`), v: tx`\(${fmt(lam, 2)}\)`, tone: 'key' },
        { k: T(tx`volume contraction \(\nabla\cdot\mathbf F=-(\sigma+1+\beta)\)`, tx`体積の収縮率 \(\nabla\cdot\mathbf F=-(\sigma+1+\beta)\)`), v: tx`\(${fmt(div, 2)}\)` },
        ...(fx.length ? [{ k: T(tx`heat flux at \(C_\pm\), \(\mathrm{Nu}=1+2z/\rho\)`, tx`\(C_\pm\) での熱流 \(\mathrm{Nu}=1+2z/\rho\)`), v: tx`\(${fmt(nusselt(r - 1, r), 2)}\)` }] : []),
        { k: T(tx`separation reaches \(1\) at`, tx`距離が \(1\) に達する時刻`), v: reach !== null ? tx`\(t=${fmt(reach, 1)}\)` : T('not within the run', 'この時間内には達しません'), tone: reach !== null ? 'warn' : undefined },
      ], regime === 0
        ? T(tx`Below \(\rho=1\) the fluid only conducts: every solution decays to the origin, the state of rest.`, tx`\(\rho=1\) より下では流体は熱を伝導するだけで、どの解も静止状態である原点に減衰します。`)
        : regime === 1
          ? T(tx`Between \(\rho=1\) and \(\rho_H\) the rolls settle into steady convection at \(C_+\) or \(C_-\) (eigenvalues with negative real part, largest ${fmt(reMax, 3)}). Nearby solutions converge, so the forecast is easy.`, tx`\(\rho=1\) と \(\rho_H\) の間では、ロールは \(C_+\) か \(C_-\) の定常な対流に落ち着きます（固有値の実部はすべて負で、最大 ${fmt(reMax, 3)}）。近い解どうしは近づくので、予報は簡単です。`)
          : T(tx`Above \(\rho_H\) both steady states are unstable and the rolls reverse at irregular intervals. An error grows by \(e\) every \(1/\lambda=${fmt(1 / Math.max(lam, 1e-6), 2)}\) time units: improving the initial state tenfold buys only \(\ln 10/\lambda=${fmt(Math.LN10 / Math.max(lam, 1e-6), 2)}\) more. This is why weather forecasts have a horizon.`, tx`\(\rho_H\) より上では 2 つの定常状態はどちらも不安定で、ロールは不規則な間隔で向きを変えます。誤差は \(1/\lambda=${fmt(1 / Math.max(lam, 1e-6), 2)}\) 時間単位ごとに \(e\) 倍になり、初期状態を 10 倍正確にしても、延びるのは \(\ln 10/\lambda=${fmt(Math.LN10 / Math.max(lam, 1e-6), 2)}\) だけです。天気予報に限界があるのはこのためです。`));

      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 1.0 : 0.92, maxH: 560, camera: [6.3, -8.0, 2.9], target: [0, 0, -0.12], fov: 33,
        label: T('3D Lorenz attractor with two nearby solutions. Drag to rotate; drag the gold sphere to move the starting point.', '3D のローレンツ・アトラクターと、近い 2 つの解。ドラッグで回転し、金色の球をドラッグすると出発点が動きます。'),
        init(S) {
          st.flat = false; st.S = S;
          const THREE = S.THREE, NU = 2600, MR = 8;
          // the floor is the plane z = 0; an invisible outline tells the studio where to lay the shadow, the grid is drawn in update
          S.floor({ z: (0 - LZ0) * LK - 0.02, size: 2.6, n: 1, opacity: 0 });
          st.grid = S.lines([], { c: 'grid', w: 1.1, opacity: S.dark ? 0.6 : 0.95 });
          st.axl = S.lines([], { c: 'muted', w: 1.4, opacity: 0.9 });
          st.axh = [0, 1, 2].map(() => S.arrow([0, 0, 0], [0.2, 0, 0], { c: 'muted', r: 0.012, head: 0.16, noShadow: true }));
          st.cl = S.lines([], { c: 'ink', w: 1.2, opacity: 0.6 });
          const tk = (al, o) => S.label('', [0, 0, 0], { small: true, c: 'muted', align: al, ...o });
          st.tick = { z1: tk('end', { dx: -7, dy: 6 }), z2: tk('end', { dx: -7, dy: 6 }), xm: tk('middle', { dy: 17 }), xp: tk('middle', { dy: 17 }), ym: tk('middle', { dy: 17 }), yp: tk('middle', { dy: 17 }), zr: S.label('', [0, 0, 0], { small: true, dx: 7, dy: -8 }) };
          st.axn = [S.label(tx`\(x\)`, [0, 0, 0], { math: true, c: 'muted', align: 'middle', dy: 18 }), S.label(tx`\(y\)`, [0, 0, 0], { math: true, c: 'muted', align: 'middle', dy: 18 }), S.label(tx`\(z\)`, [0, 0, 0], { math: true, c: 'muted', align: 'middle', dy: -4 })];
          st.bgL = S.polyline([[0, 0, 0], [0, 0, 0]], { c: 'muted', opacity: S.dark ? 0.42 : 0.5, w: 1.1 });
          // the two solutions: tubes that start pale and deepen with time; B is thin inside A until the two part
          const flat = () => S.ring(0.02, MR);
          st.tA = S.sweep(() => [0, 0, 0], flat, { n: NU, c: 'c1', colour: () => S.cols.c1, rough: 0.34, coat: 0.5 });
          st.tB = S.sweep(() => [0, 0, 0], flat, { n: NU, c: 'c2', colour: () => S.cols.c2, rough: 0.34, coat: 0.5 });
          st.NU = NU; st.MR = MR;
          st.bA = S.sphere([0, 0, 0], 0.075, { c: 'c1', glow: 0.45 }); st.bB = S.sphere([0, 0, 0], 0.075, { c: 'c2', glow: 0.45 });
          st.wu = [0, 1].map(() => S.tube([[0, 0, 0], [0.1, 0, 0]], { r: 0.011, c: 'c4', segments: 500, radial: 6, glow: 0.2 }));
          st.fxP = S.points([], { c: 'ink', r: 0.06, max: 3, rough: 0.3 });
          st.lC = { p: S.label(tx`\(C_+\)`, [0, 0, 0], { math: true, dx: 9, dy: 16 }), m: S.label(tx`\(C_-\)`, [0, 0, 0], { math: true, align: 'end', dx: -9, dy: 16 }), o: S.label(T('rest', '静止'), toS([0, 0, 0]), { small: true, dx: 9, dy: 15 }) };
          st.hP = S.handle(toS(st.p0), { c: 'hl', r: 0.075, facing: true, onDrag: (q) => {
            const p = [clamp(q.x / SK, -35, 35), clamp(q.y / SK, -40, 40), clamp(q.z / SK + SZ, 0.5, 90)]; st.p0 = p; ctx.redraw(); return toS(p); } });
          st.placeBeads = (i, moving) => {
            const c = st.cur, A = c.tw.A, B = c.tw.B;
            st.bA.at(toS(A[i])); st.bB.at(toS(B[i]));
            // while running, the tubes are drawn only as far as the solutions have gone
            const cnt = moving ? Math.floor((i / (A.length - 1)) * NU) * MR * 6 : Infinity;
            st.tA.geometry.setDrawRange(0, cnt); st.tB.geometry.setDrawRange(0, cnt);
            st.hP.enable(!moving);
            S.invalidate();
          };
        },
        update(S) {
          const c = st.cur, A = c.tw.A, B = c.tw.B, N = A.length - 1, plate = S.cols.plate, NU = st.NU;
          // floor grid, axes and ticks in the units of the equations
          const sp = c.r > 34 ? 20 : 10, HX = 3 * sp, ZT = 5 * sp, gz = -0.02 / SK, g = [], ax = [];
          for (let k = -3; k <= 3; k++) { g.push([toS([k * sp, -HX, gz]), toS([k * sp, HX, gz])], [toS([-HX, k * sp, gz]), toS([HX, k * sp, gz])]); }
          st.grid.update(g);
          const tl = 0.045 / SK;
          ax.push([toS([-HX, 0, 0]), toS([HX, 0, 0])], [toS([0, -HX, 0]), toS([0, HX, 0])], [toS([0, 0, 0]), toS([0, 0, ZT])]);
          for (let k = -3; k <= 3; k++) { if (!k) continue; ax.push([toS([k * sp, -tl, 0]), toS([k * sp, tl, 0])], [toS([-tl, k * sp, 0]), toS([tl, k * sp, 0])]); }
          for (let k = 1; k <= 4; k++) ax.push([toS([-tl, 0, k * sp]), toS([tl, 0, k * sp])]);
          st.axl.update(ax);
          const hl = 0.24 / SK;
          st.axh[0].set(toS([HX, 0, 0]), [hl * SK, 0, 0]); st.axh[1].set(toS([0, HX, 0]), [0, hl * SK, 0]); st.axh[2].set(toS([0, 0, ZT]), [0, 0, hl * SK]);
          st.axn[0].set(toS([HX + 1.6 * hl, 0, 0])); st.axn[1].set(toS([0, HX + 1.6 * hl, 0])); st.axn[2].set(toS([0, 0, ZT + 1.5 * hl]));
          st.tick.z1.set(toS([0, 0, 2 * sp]), String(2 * sp)).show(!(c.r > 1 && Math.abs(c.r - 1 - 2 * sp) < 0.22 * sp)); st.tick.z2.set(toS([0, 0, 4 * sp]), String(4 * sp)).show(!(c.r > 1 && Math.abs(c.r - 1 - 4 * sp) < 0.22 * sp));
          st.tick.xm.set(toS([-2 * sp, 0, 0]), '−' + 2 * sp); st.tick.xp.set(toS([2 * sp, 0, 0]), String(2 * sp));
          st.tick.ym.set(toS([0, -2 * sp, 0]), '−' + 2 * sp); st.tick.yp.set(toS([0, 2 * sp, 0]), String(2 * sp));
          st.bgL.update(c.bg.map(toS));
          // tubes: colour deepens along the run; B swells to A's width as the separation passes 1
          const pathOf = (arr) => (u) => { const q = u * N, i0 = Math.min(N - 1, Math.floor(q)), f = q - i0, a = arr[i0], e = arr[i0 + 1]; return toS([a[0] + f * (e[0] - a[0]), a[1] + f * (e[1] - a[1]), a[2] + f * (e[2] - a[2])]); };
          const shade = (col) => { const cache = []; for (let i = 0; i <= 64; i++) cache.push(col.clone().lerp(plate, 0.34 * (1 - i / 64) ** 1.6)); return (u) => cache[Math.round(u * 64)]; };
          const RA = 0.0225 * (SK / LK) ** 0.5, ringA = S.ring(RA, st.MR), rings = []; for (let i = 0; i <= 16; i++) rings.push(S.ring(RA * (0.6 + 0.4 * (i / 16)), st.MR));
          const swell = (u) => { const sv = Math.log10(Math.max(c.tw.sep[Math.round(u * N)], 1e-300)), w = clamp((sv + 1.2) / 1.6, 0, 1); return rings[Math.round(16 * w * w * (3 - 2 * w))]; };
          st.tA.update(pathOf(A), () => ringA, shade(S.cols.c1)); st.tB.update(pathOf(B), swell, shade(S.cols.c2));
          // the unstable manifold of the rest state: the two solutions that leave it along its unstable direction
          st.wu.forEach((t, k) => { if (c.wu[k]) t.update(c.wu[k].map(toS)); else t.update([]); });
          const fxp = [[0, 0, 0], ...c.fx]; st.fxP.update(fxp.map(toS));
          const has = c.fx.length > 0;
          st.lC.p.show(has); st.lC.m.show(has); st.tick.zr.show(has);
          if (has) {
            st.lC.p.set(toS(c.fx[0])); st.lC.m.set(toS(c.fx[1]));
            // C+ and C- lie at the same height z = rho - 1, on a line through the z axis
            const a = toS(c.fx[1]), e = toS(c.fx[0]), dl = [], n = 28; for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 0.55) / n; dl.push([[a[0] + t0 * (e[0] - a[0]), a[1] + t0 * (e[1] - a[1]), a[2]], [a[0] + t1 * (e[0] - a[0]), a[1] + t1 * (e[1] - a[1]), a[2]]]); }
            dl.push([toS([-1.6 * tl, 0, c.r - 1]), toS([1.6 * tl, 0, c.r - 1])]);
            st.cl.update(dl); st.tick.zr.set(toS([0, 0, c.r - 1]), tx`\(\rho-1=${fmt(c.r - 1, 1)}\)`);
          } else st.cl.update([]);
          st.hP.at(toS(st.p0));
          st.placeBeads(N, false);
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const c = st.cur;
          const zt = Math.max(55, 1.9 * c.r), xt = Math.max(25, 0.9 * c.r); const f2 = L.fig(st.v3, { x: [-xt, xt], y: [0, zt], aspect: 0.9, maxH: 460, xlabel: tx`\(x\)`, ylabel: tx`\(z\)` });
          f2.line(c.bg.map((p) => [p[0], p[2]]), { c: 'muted', w: 0.8, op: 0.5 });
          f2.line(c.tw.A.map((p) => [p[0], p[2]]), { c: 'c1', w: 1.4 }); f2.line(c.tw.B.map((p) => [p[0], p[2]]), { c: 'c2', w: 1 });
          c.fx.forEach((p) => f2.dot(p[0], p[2], { c: 'ink', r: 4, layer: 'main' }));
          f2.handle(st.p0[0], st.p0[2], { c: 'hl', label: T('starting point', '出発点'), onDrag: (x, z) => { st.p0 = [x, st.p0[1], z]; setTimeout(() => ctx.redraw(), 0); } });
          L.h('p', 'lab-cap', st.v3, T(tx`The same solutions projected on the \(x\)\(z\) plane.`, tx`同じ解を \(x\)\(z\) 平面に射影したものです。`));
        },
      });
      // the cell at the end of the run (the animator's first frame has already drawn it, but redraw after the scene exists)
      drawCell(tw.A[tw.A.length - 1]);
    },
  };
})();
