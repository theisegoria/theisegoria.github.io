'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, clamp = L.clamp, tx = String.raw;
  const D = (window.LabDefs = window.LabDefs || {});
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const nt = (x, d = 2) => (Math.abs(x) < 0.5 * 10 ** -d ? (0).toFixed(d) : x.toFixed(d));   // a number inside TeX

  /* ================= models (no DOM) =================
   * The circular restricted three-body problem in the rotating frame. Unit of length: the distance of the two bodies; unit of time:
   * their period / 2 pi; unit of mass: their sum. The heavy body (1 - m) sits at (-m, 0), the light one (m) at (1 - m, 0).
   *   Omega = (x^2 + y^2)/2 + (1 - m)/r1 + m/r2,   U = -Omega,   Jacobi constant C = 2 Omega - v^2.
   *   x'' = 2 y' + Omega_x,  y'' = -2 x' + Omega_y,  z'' = Omega_z.
   */
  const omega = (x, y, m, z = 0) => (x * x + y * y) / 2 + (1 - m) / Math.max(1e-9, Math.hypot(x + m, y, z)) + m / Math.max(1e-9, Math.hypot(x - 1 + m, y, z));
  const U = (x, y, m) => -omega(x, y, m);
  function acc(s, m, cor = 1) {                         // derivative of [x, y, z, vx, vy, vz]
    const [x, y, z, u, v, w] = s, a = x + m, b = x - 1 + m, r1 = a * a + y * y + z * z, r2 = b * b + y * y + z * z, k1 = (1 - m) / (r1 * Math.sqrt(r1)), k2 = m / (r2 * Math.sqrt(r2));
    return [u, v, w, 2 * cor * v + x - k1 * a - k2 * b, -2 * cor * u + y - (k1 + k2) * y, -(k1 + k2) * z];
  }
  const jacobi = (s, m) => 2 * omega(s[0], s[1], m, s[2]) - s[3] * s[3] - s[4] * s[4] - s[5] * s[5];
  // collinear points: roots of Omega_x on the axis; L4 and L5 make equilateral triangles with the two bodies
  function lagrange(m) {
    const g = (x) => acc([x, 0, 0, 0, 0, 0], m)[3], root = (a, b) => { const s = g(a) < 0; for (let i = 0; i < 80; i++) { const c = (a + b) / 2; if ((g(c) < 0) === s) a = c; else b = c; } return (a + b) / 2; };
    const e = 1e-7; return [[root(-m + e, 1 - m - e), 0], [root(1 - m + e, 2.2), 0], [root(-2.2, -m - e), 0], [0.5 - m, Math.sqrt(3) / 2], [0.5 - m, -Math.sqrt(3) / 2]];
  }
  const jacobiL = (m) => lagrange(m).map((p) => 2 * omega(p[0], p[1], m));
  // Dormand-Prince 5(4), adaptive. stop(s, t) ends the run; keep(t, s) is called at every accepted step
  const DP = { c: [0, 1 / 5, 3 / 10, 4 / 5, 8 / 9, 1, 1], a: [[], [1 / 5], [3 / 40, 9 / 40], [44 / 45, -56 / 15, 32 / 9], [19372 / 6561, -25360 / 2187, 64448 / 6561, -212 / 729], [9017 / 3168, -355 / 33, 46732 / 5247, 49 / 176, -5103 / 18656], [35 / 384, 0, 500 / 1113, 125 / 192, -2187 / 6784, 11 / 84]], e: [71 / 57600, 0, -71 / 16695, 71 / 1920, -17253 / 339200, 22 / 525, -1 / 40] };
  function flow(f, s0, t1, o = {}) {
    const n = s0.length, tol = o.tol ?? 1e-10, sg = Math.sign(t1) || 1; let t = 0, s = s0.slice(), h = sg * (o.h ?? 1e-2), k = 0; o.keep?.(0, s);
    let k1 = f(s);
    while (sg * (t1 - t) > 1e-13 && k++ < (o.max ?? 60000)) {
      if (o.hmax && Math.abs(h) > o.hmax) h = sg * o.hmax; if (sg * (t + h - t1) > 0) h = t1 - t;
      const K = [k1]; let q = s;
      for (let i = 1; i < 7; i++) { q = s.slice(); const A = DP.a[i]; for (let j = 0; j < i; j++) if (A[j]) for (let d = 0; d < n; d++) q[d] += h * A[j] * K[j][d]; K.push(f(q)); }
      let e = 0; for (let d = 0; d < n; d++) { let x = 0; for (let j = 0; j < 7; j++) x += DP.e[j] * K[j][d]; e = Math.max(e, Math.abs(h * x) / (tol * (1 + Math.abs(s[d])))); }
      if (e <= 1) { t += h; s = q; k1 = K[6]; o.keep?.(t, s); if (o.stop?.(s, t)) break; }
      h *= clamp(0.9 * Math.pow(Math.max(e, 1e-10), -0.2), 0.2, 4);
    }
    return { t, s };
  }
  const path = (s0, m, t1, o = {}) => { const out = []; const r = flow((s) => acc(s, m, o.cor ?? 1), s0, t1, { hmax: o.hmax ?? 0.04, tol: o.tol ?? 1e-9, max: o.max ?? 20000, stop: o.stop, keep: (t, s) => out.push([t, ...s]) }); return { pts: out, end: r.s, t: r.t }; };
  // southern halo orbits of the Earth-Moon L2 point, from the planar bifurcation down to the near-rectilinear ones: x0, z0, vy0 at the far side of
  // the plane y = 0 (y0 = vx0 = vz0 = 0) and the period, each solved so that the orbit closes on itself
  const EM = { m: 0.01215058560962404, LD: 384400, day: 27.321661 / TAU, RE: 6371 / 384400, RM: 1737.4 / 384400 };
  const HALO = [
    [1.180894669, -0.002, -0.155879473, 3.41549821],
    [1.180800895, -0.01, -0.156434045, 3.41471349],
    [1.180419766, -0.021970452, -0.158594578, 3.4115791],
    [1.179738951, -0.033773852, -0.162133621, 3.40616419],
    [1.178752834, -0.045250794, -0.166685743, 3.39863657],
    [1.177456468, -0.056370013, -0.171896763, 3.3891349],
    [1.175840814, -0.06717589, -0.177490913, 3.37769911],
    [1.173891143, -0.077739814, -0.183269783, 3.36425632],
    [1.171587403, -0.088132198, -0.189088651, 3.34862643],
    [1.168904727, -0.098412115, -0.194834868, 3.33052168],
    [1.165813342, -0.108625141, -0.200412734, 3.30953195],
    [1.162277678, -0.118803761, -0.205733045, 3.28509189],
    [1.158254351, -0.128967888, -0.210704868, 3.25642339],
    [1.153688363, -0.139124413, -0.215227274, 3.22244],
    [1.148506082, -0.149264915, -0.219178345, 3.18158597],
    [1.142601983, -0.159360064, -0.222396797, 3.13155449],
    [1.135812353, -0.169347294, -0.224646105, 3.06876383],
    [1.127858866, -0.179103412, -0.225535291, 2.98729751],
    [1.118207983, -0.188381217, -0.224316932, 2.87643439],
    [1.109592745, -0.194472098, -0.221245375, 2.76681232],
    [1.100184799, -0.198976102, -0.215879341, 2.63738916],
    [1.090560194, -0.201541722, -0.208347782, 2.49736992],
    [1.081311388, -0.20235684, -0.199291954, 2.35867638],
    [1.072754077, -0.201908854, -0.189421528, 2.2292005],
    [1.064897985, -0.200640387, -0.179154626, 2.11100223],
    [1.057640547, -0.198836785, -0.168672356, 2.00340379],
    [1.050877063, -0.19666404, -0.158049879, 1.90512359],
    [1.04452587, -0.194216251, -0.14732325, 1.81492731],
    [1.038526601, -0.191543484, -0.136514259, 1.73171871],
    [1.032834647, -0.188665591, -0.125639398, 1.65449753],
    [1.027416863, -0.185578097, -0.11471344, 1.58229556],
    [1.022248951, -0.182253072, -0.103751257, 1.51410851],
    [1.017314253, -0.178635869, -0.092769271, 1.4488163]];
  function halo(k, n = 480) {                           // member k sampled at n + 1 equal times: [t, x, y, z, vx, vy, vz]
    const [x, z, v, P] = HALO[k], out = []; let s = [x, 0, z, 0, v, 0]; out.push([0, ...s]);
    for (let i = 1; i <= n; i++) { s = flow((q) => acc(q, EM.m), s, P / n, { tol: 1e-12, h: P / n / 3 }).s; out.push([(P * i) / n, ...s]); }
    const d = out.map((p) => Math.hypot(p[1] - 1 + EM.m, p[2], p[3])); return { pts: out, P, C: jacobi([x, 0, z, 0, v, 0], EM.m), rp: Math.min(...d), ra: Math.max(...d) };
  }
  // the door at L1 (Earth-Moon): half width at Jacobi constant C1 - dC, and a crossing state from its place (-1..1 across the door) and heading
  const EML = lagrange(EM.m), C1 = 2 * omega(EML[0][0], 0, EM.m), C2 = 2 * omega(EML[1][0], 0, EM.m);
  function door(dC) { if (dC <= 0) return 0; const g = (y) => 2 * omega(EML[0][0], y, EM.m) - (C1 - dC); let a = 0, b = 0.02; while (g(b) > 0 && b < 0.6) b += 0.01; for (let i = 0; i < 50; i++) { const c = (a + b) / 2; if (g(c) > 0) a = c; else b = c; } return a; }
  function doorState(dC, u, head) { const w = door(dC), y = u * w, v = Math.sqrt(Math.max(0, 2 * omega(EML[0][0], y, EM.m) - (C1 - dC))), a = head * DEG; return [EML[0][0], y, 0, v * Math.cos(a), v * Math.sin(a), 0]; }

  // co-orbital motion near the light body's orbit, for small m: U + 3/2 = -m (H(phi) + (3/2) rho^2) with rho = (r - 1)/sqrt(m)
  const ringH = (phi) => 1 / (2 * Math.abs(Math.sin(phi / 2))) - Math.cos(phi);
  const tadpoleEdge = 2 * Math.asin((Math.SQRT2 - 1) / 2);   // released at rest closer than this to the light body, an asteroid passes L3
  const routh = (1 - Math.sqrt(23 / 27)) / 2;                // 27 m (1 - m) < 1 below this mass ratio
  function l4modes(m) {                                 // s^4 + s^2 + (27/4) m (1 - m) = 0 for motion exp(s t) near L4
    const q = 6.75 * m * (1 - m), d = 1 - 4 * q; if (d >= 0) { const a = Math.sqrt((1 - Math.sqrt(d)) / 2), b = Math.sqrt((1 + Math.sqrt(d)) / 2); return { grow: 0, slow: a, fast: b }; }
    const re = -0.5, im = Math.sqrt(-d) / 2, r = Math.sqrt(Math.hypot(re, im)), th = Math.atan2(im, re) / 2; return { grow: r * Math.cos(th), slow: r * Math.sin(th), fast: r * Math.sin(th) };
  }
  function rk4(s, m, h, cor) {                          // planar step [x, y, vx, vy], used for the swarm
    const f = (q) => { const [x, y, u, v] = q, a = x + m, b = x - 1 + m, r1 = a * a + y * y, r2 = b * b + y * y, k1 = (1 - m) / (r1 * Math.sqrt(r1)), k2 = m / (r2 * Math.sqrt(r2) + 1e-12); return [u, v, 2 * cor * v + x - k1 * a - k2 * b, -2 * cor * u + y - (k1 + k2) * y]; };
    const ad = (q, k, c) => [q[0] + c * k[0], q[1] + c * k[1], q[2] + c * k[2], q[3] + c * k[3]], a = f(s), b = f(ad(s, a, h / 2)), c = f(ad(s, b, h / 2)), d = f(ad(s, c, h));
    return s.map((x, i) => x + (h / 6) * (a[i] + 2 * b[i] + 2 * c[i] + d[i]));
  }
  // level lines of f on a grid: segments [[x, y], [x, y]]
  function contour(f, x0, x1, y0, y1, nx, ny, lev = 0) {
    const G = [], X = (i) => x0 + ((x1 - x0) * i) / nx, Y = (j) => y0 + ((y1 - y0) * j) / ny, out = []; for (let i = 0; i <= nx; i++) { G.push([]); for (let j = 0; j <= ny; j++) G[i].push(f(X(i), Y(j)) - lev); }
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
      const g = [G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]], c = [[X(i), Y(j)], [X(i + 1), Y(j)], [X(i + 1), Y(j + 1)], [X(i), Y(j + 1)]], p = [];
      for (let k = 0; k < 4; k++) { const a = g[k], b = g[(k + 1) % 4]; if (a < 0 !== b < 0) { const s = a / (a - b); p.push([c[k][0] + (c[(k + 1) % 4][0] - c[k][0]) * s, c[k][1] + (c[(k + 1) % 4][1] - c[k][1]) * s]); } }
      if (p.length >= 2) out.push([p[0], p[1]]); if (p.length === 4) out.push([p[2], p[3]]);
    }
    return out;
  }
  const M = { omega, U, acc, jacobi, lagrange, jacobiL, flow, path, EM, HALO, halo, EML, C1, C2, door, doorState, ringH, tadpoleEdge, routh, l4modes, rk4, contour };
  (window.LabModels = window.LabModels || {})['three-body-problem'] = M;

  const grp = (S, parent) => { const g = new S.THREE.Group(); (parent ?? S.scene).add(g); return g; };
  const put = (S, parent, geo, mat, p, cast = true) => { const m = new S.THREE.Mesh(geo, mat); if (p) m.position.set(...p); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; };
  const cylZ = (S, parent, r0, r1, z0, z1, mat, x = 0, y = 0, k = 24) => { const m = put(S, parent, new S.THREE.CylinderGeometry(r1, r0, z1 - z0, k), mat, [x, y, (z0 + z1) / 2]); m.rotation.x = PI / 2; return m; };
  const smin = (a, b, k) => { const h = clamp(0.5 + (0.5 * (b - a)) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h); };   // a smooth minimum
  const Lname = (i) => tx`\(L_${i + 1}\)`;

  /* ================= 1. the landscape of the effective potential, flooded to the level of the energy ================= */
  const LS = { s: 1.72, R: 1.78, k: 2.9, floor: -1.95, base: -2.2 };       // world units per length, radius of the block, height per unit of potential
  const lsZ = (x, y, m, u4) => -smin(-LS.k * (U(x, y, m) - u4), -LS.floor, 0.25);   // terrain height; the two wells are bottomless and are cut off
  const LSr = LS.R * LS.s;
  function lsSide(ctx, st, v, Lp, u4) {
    st.g1.replaceChildren(); st.g2.replaceChildren();
    const m = v.mu, E = -v.C / 2, lo = u4 - 0.86, hi = u4 + 0.16, N = 420, xs = L.seq(N + 1, (i) => -1.78 + (3.56 * i) / N);
    const f = L.fig(st.g1, { x: [-1.78, 1.78], y: [lo, hi], aspect: 0.62, maxH: 280, xlabel: T(tx`position \(x\) on the line of the two bodies`, tx`2 つの天体を結ぶ線上の位置 \(x\)`), ylabel: tx`\(U\)` });
    let run = []; const flush = () => { if (run.length > 1) f.poly([...run, ...run.slice().reverse().map((p) => [p[0], E])], { c: 'c1', w: 0, fo: 0.28, layer: 'under' }); run = []; };
    for (const x of xs) { const u = U(x, 1e-9, m); if (u < E) run.push([x, Math.max(lo, u)]); else flush(); } flush();
    let seg = []; const put2 = () => { if (seg.length > 1) f.line(seg, { c: 'ink', w: 2.2 }); seg = []; };
    for (const x of xs) { const u = U(x, 1e-9, m); if (u >= lo) seg.push([x, u]); else put2(); } put2();
    Lp.slice(0, 3).forEach((p, i) => { const u = U(p[0], 0, m); f.dot(p[0], u, { c: 'c2', r: 4.5, layer: 'main' }); f.text(p[0], u, Lname(i), { small: true, dy: -10, c: 'c2', layer: 'main', dx: i === 0 ? -6 : i === 1 ? 8 : 0 }); });
    f.seg([-1.78, E], [1.78, E], { c: 'c1', w: 1.6, dash: '5 4' });
    f.handle(-1.5, E, { c: 'c1', axis: 'y', label: T('water level: the energy', '水位：エネルギー'), bounds: [-1.5, -1.5, -2, -1.4], onDrag: (x, y) => ctx.set('C', clamp(-2 * y, 2.8, 4)) });
    const P = st.run.pts, tm = Math.max(1, P[P.length - 1][0]), vs = P.map((p) => [p[0], Math.min(3, Math.hypot(p[4], p[5]))]);
    const g = L.fig(st.g2, { x: [0, tm], y: [0, 3], aspect: 0.5, maxH: 230, xlabel: T(tx`time (one revolution is \(2\pi\))`, tx`時間（1 公転は \(2\pi\)）`), ylabel: T('speed', '速さ') });
    g.line(vs, { c: 'hl', w: 1.8 }); st.f2 = g;
  }
  D['tb-potential'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, m = v.mu, u4 = -(3 - m * (1 - m)) / 2, E = -v.C / 2, Lp = lagrange(m), CL = Lp.map((p) => 2 * omega(p[0], p[1], m));
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        L.h('p', 'lab-cap', st.c2, T(tx`The same landscape cut along the line of the two bodies. Drag the blue point to change the water level.`, tx`同じ地形を、2 つの天体を結ぶ線で切った断面です。青い点をドラッグすると水位が変わります。`));
        st.g1 = L.h('div', '', st.c2);
        L.h('p', 'lab-cap', st.c2, T('Speed of the craft along its path. It depends only on the depth of the water below it.', '航跡に沿った機体の速さです。その真下の水の深さだけで決まります。'));
        st.g2 = L.h('div', '', st.c2);
        st.bar = L.h('div', '', st.frame); st.leg = L.h('div', '', st.frame);
        L.legend(st.leg, [{ c: 'c1', label: T('where a craft of this energy can be', 'このエネルギーの機体が行ける範囲') }, { c: 'c2', kind: 'dot', label: T(tx`passes \(L_1,L_2,L_3\)`, tx`峠 \(L_1,L_2,L_3\)`) }, { c: 'c3', kind: 'dot', label: T(tx`hilltops \(L_4,L_5\)`, tx`山頂 \(L_4,L_5\)`) }, { c: 'hl', label: T('craft and its path', '機体と航跡') }]);
      }
      // release: with the energy given, the place fixes the speed and only the direction is free
      const s0 = [v.px, v.py], v2 = 2 * (E - U(s0[0], s0[1], m)), wet = v2 > 0 && Math.hypot(...s0) < LS.R - 0.03, sp = Math.sqrt(Math.max(0, v2)), a = v.th * DEG;
      const hit = [Math.max(0.05, 0.05), Math.max(0.03, 0.03 + 0.03 * m)];
      st.run = wet ? path([...s0, 0, sp * Math.cos(a), sp * Math.sin(a), 0], m, 24, { tol: 1e-9, hmax: 0.03, max: 5000, stop: (s) => Math.hypot(s[0] + m, s[1]) < hit[0] || Math.hypot(s[0] - 1 + m, s[1]) < hit[1] || Math.hypot(s[0], s[1]) > LS.R - 0.02 }) : { pts: [[0, ...s0, 0, 0, 0, 0], [1e-3, ...s0, 0, 0, 0, 0]], t: 0 };
      const P = st.run.pts, end = P[P.length - 1], fate = !wet ? 0 : Math.hypot(end[1] + m, end[2]) < hit[0] + 0.01 ? 1 : Math.hypot(end[1] - 1 + m, end[2]) < hit[1] + 0.01 ? 2 : Math.hypot(end[1], end[2]) > LS.R - 0.04 ? 3 : 4;
      const open = CL.slice(0, 3).map((c) => v.C < c), drift = Math.max(...P.map((p) => Math.abs(jacobi(p.slice(1), m) - (wet ? v.C : jacobi(P[0].slice(1), m)))));
      lsSide(ctx, st, v, Lp, u4);
      const place = (t) => {
        let i = P.findIndex((p) => p[0] >= t); if (i < 0) i = P.length - 1; const p = P[i]; st.now = p;
        st.f2.clear('over'); if (wet) st.f2.dot(p[0], Math.min(3, Math.hypot(p[4], p[5])), { c: 'hl', r: 6, layer: 'over' }); st.pose?.(p, t > 0);
      };
      ctx.readout([
        { k: T('open passes', '開いている峠'), v: open.some((o) => o) ? [0, 1, 2].filter((i) => open[i]).map((i) => tx`\(L_${i + 1}\)`).join(', ') : T('none', 'なし'), tone: 'key' },
        { k: T(tx`Jacobi constants at \(L_1,L_2,L_3\)`, tx`\(L_1,L_2,L_3\) でのヤコビ定数`), v: CL.slice(0, 3).map((c) => nt(c, 3)).join(', ') },
        { k: T(tx`at \(L_4,L_5\)`, tx`\(L_4,L_5\) では`), v: nt(CL[3], 3) },
        { k: T('speed at release', '放つときの速さ'), v: wet ? nt(sp, 3) : T('not possible', '不可能'), tone: wet ? undefined : 'warn' },
        { k: T('the path ends', '航跡の終わり'), v: [T('dry land', '陸の上'), T('hits the heavy body', '重い天体に衝突'), T('hits the light body', '軽い天体に衝突'), T('leaves the map', '図の外へ'), T(tx`still going at \(t=24\)`, tx`\(t=24\) でもまだ続く`)][fate] },
        { k: T(tx`drift of \(C\) along the path`, tx`航跡に沿った \(C\) のずれ`), v: drift < 1e-10 ? '0' : tx`\(${(drift / 10 ** Math.floor(Math.log10(drift))).toFixed(0)}\times10^{${Math.floor(Math.log10(drift))}}\)` },
      ], !wet ? T('This spot is above the water: a craft of this energy cannot be here at all. Lower the Jacobi constant or move the craft into the water.', 'ここは水面より上です。このエネルギーの機体は、ここにはいられません。ヤコビ定数を下げるか、機体を水の中へ動かしてください。')
        : v.C < CL[3] ? T('Even the hilltops are under water. No place is forbidden any more, though most of the traffic still keeps to the deep parts.', '山頂まで水に沈みました。もう行けない場所はありませんが、多くの航跡は深いところを通ります。')
          : open[2] ? T('All three passes are open. Only two islands around the hilltops are left dry.', '3 つの峠がすべて開いています。乾いているのは、山頂のまわりの 2 つの島だけです。')
            : open[1] ? T(tx`The gate at \(L_2\) is open, so a craft can leave the pair for good. The dry land has the shape of a horseshoe.`, tx`\(L_2\) の門が開いているので、機体は 2 つの天体から永久に離れることができます。乾いた土地は馬蹄形です。`)
              : open[0] ? T(tx`The two lakes are joined at \(L_1\), but a ring of dry land still closes them off from the ocean outside.`, tx`2 つの湖は \(L_1\) でつながっていますが、乾いた環状の土地が、まだ外の海から隔てています。`)
                : T('Two lakes and an outer ocean, with dry land between them. A craft stays in the water where it starts.', '2 つの湖と外の海が、乾いた土地で隔てられています。機体は、出発した水域から出られません。'));
      st.anim?.stop(); st.bar.replaceChildren();
      st.anim = L.animator(st.bar, (dt, t) => { const q = Math.min(st.run.t, t * 1.5); place(q); return q < st.run.t; }, { autoplay: false, once: true, duration: st.run.t / 1.5, initialT: 0, playLabel: T('Let the craft go', '機体を放す') });
      const phone = (ctx.host.clientWidth || 900) < 520;
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.92 : 0.82, maxH: 600, camera: phone ? [2.6, -8.9, 7.4] : [2.4, -7.9, 6.5], target: [0.02, -0.1, -0.95], fov: 34.5, scale: 3.4, maxPolar: 1.5,
        label: T('3D landscape of the effective potential with water filling it to the level of the energy. Drag to rotate.', '有効ポテンシャルの地形に、エネルギーの高さまで水を満たした 3D 図。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; st.S = S; S.backdrop(); const TH = S.THREE, noise = S.noise.fbm3;
          L.setText(st.cap1, T(tx`The effective potential \(U\) in the frame that turns with the two bodies, drawn as a landscape and filled with water up to the energy of the craft. The craft can go wherever there is water, and the depth below it is half the square of its speed. Drag the gold craft. The two wells are cut off, and the bodies float over them.`, tx`2 つの天体と一緒に回る座標系での有効ポテンシャル \(U\) を地形として描き、機体のエネルギーの高さまで水を満たしています。機体は水のあるところならどこへでも行け、真下の水の深さは速さの 2 乗の半分です。金色の機体をドラッグしてください。2 つの井戸は途中で切り、天体はその上に浮かべて描いています。`));
          // terrain on a polar grid, printed with contour lines
          const NR = 132, NF = 264; st.cv = document.createElement('canvas'); st.cv.width = st.cv.height = 1024; st.tex = new TH.CanvasTexture(st.cv); st.tex.colorSpace = TH.SRGBColorSpace; st.tex.anisotropy = 8;
          st.land = S.surface(() => [0, 0, 0], { u: [0, 1], v: [0, TAU], nu: NR, nv: NF, map: st.tex, rough: 0.88, coat: 0 });
          { const uv = new Float32Array(2 * (NR + 1) * (NF + 1)); for (let i = 0; i <= NR; i++) for (let j = 0; j <= NF; j++) { const r = Math.pow(i / NR, 0.8), f = (TAU * j) / NF; uv[2 * (i * (NF + 1) + j)] = 0.5 + 0.5 * r * Math.cos(f); uv[2 * (i * (NF + 1) + j) + 1] = 0.5 + 0.5 * r * Math.sin(f); } st.land.geometry.setAttribute('uv', new TH.BufferAttribute(uv, 2)); }
          st.land.receiveShadow = true;
          // the cut side of the block, in layers of rock
          const strata = S.canvasTexture(1024, 256, (u, w) => { const n = noise(Math.cos(TAU * u) * 3, Math.sin(TAU * u) * 3, w * 2, 4), z = w * 9 + n * 1.6, b = Math.floor(z), h = (Math.sin(b * 12.9898) * 43758.5453) % 1, k = 0.74 + 0.22 * Math.abs(h) + 0.1 * (noise(u * 220, w * 40, 3, 2) - 0.5) - (z - b < 0.07 ? 0.14 : 0); return [196 * k, 172 * k, 138 * k]; });
          st.wall = S.surface(() => [0, 0, 0], { u: [0, TAU], v: [0, 1], nu: 264, nv: 2, map: strata, rough: 0.9, coat: 0 });
          { const uv = new Float32Array(2 * 265 * 3); for (let i = 0; i <= 264; i++) for (let j = 0; j <= 2; j++) { uv[2 * (i * 3 + j)] = i / 264; uv[2 * (i * 3 + j) + 1] = j / 2; } st.wall.geometry.setAttribute('uv', new TH.BufferAttribute(uv, 2)); }
          S._floorZ = LS.base;
          // water: a sheet at the level of the energy and its edge against the cut
          const wmat = { opacity: 0.74, rough: 0.07, coat: 1, coatRough: 0.04 };
          st.sea = S.surface(() => [0, 0, 0], { u: [0, 1], v: [0, TAU], nu: 90, nv: 200, colour: () => new TH.Color(0.1, 0.4, 0.6), ...wmat }); st.sea.castShadow = false;
          st.band = S.surface(() => [0, 0, 0], { u: [0, TAU], v: [0, 1], nu: 200, nv: 1, c: '#2b7da3', opacity: 0.8, rough: 0.1, coat: 1 }); st.band.castShadow = false;
          st.shore = S.lines([], { c: '#f4f8f7', w: 2, opacity: 0.95 });
          // the two bodies, floating over their wells
          st.star = S.sphere([0, 0, 0], 0.2, { c: '#ffd27a', limb: 0.35, gain: 1.35, map: S.starMap() }); st.halo = S.corona([0, 0, 0], 0.2, '#ffcf6b', { size: 1.7, strength: 0.4 });
          const gas = S.canvasTexture(512, 256, (u, w, x, y, z) => { const b = Math.sin(z * 11 + 1.4 * noise(x * 3, y * 3, z * 9, 4)), n = noise(x * 5, y * 5, z * 22, 4), k = 0.82 + 0.16 * b + 0.14 * (n - 0.5); return [206 * k, 168 * k * (0.98 + 0.04 * b), 128 * k]; });
          st.pl = S.sphere([0, 0, 0], 0.1, { map: gas, rough: 0.6, coat: 0.1 }); st.pl.rotation.x = PI / 2;
          // survey pins at the five points
          const steel = S.mat('#c9ced4', { metal: 0.95, rough: 0.25 }); st.pins = L.seq(5, (i) => { const g = grp(S); cylZ(S, g, 0.004, 0.012, 0, 0.42, steel); const h = put(S, g, new TH.SphereGeometry(0.052, 24, 16), S.mat(i < 3 ? 'c2' : 'c3', { rough: 0.2, coat: 0.9 }), [0, 0, 0.45]); h.castShadow = true; g.lab = S.label(Lname(i), [0, 0, 0], { align: 'middle', dy: -8 }); return g; });
          st.path3 = S.lines([], { c: 'hl', w: 2.4, opacity: 1 }); st.arrow = S.arrow([0, 0, 0], [0, 0, 0], { c: 'hl', r: 0.018, noShadow: true });
          st.craft = S.handle([0, 0, 0], { c: 'hl', r: 0.075, plane: [[0, 0, 1], [0, 0, 0]], onDrag: (p) => { const r = Math.hypot(p.x, p.y), k = r > LSr - 0.1 ? (LSr - 0.1) / r : 1; ctx.set('px', (p.x * k) / LS.s, true); ctx.set('py', (p.y * k) / LS.s, true); ctx.redraw(); return null; } });
          st.pose = (p, moving) => { st.craft.at([p[1] * LS.s, p[2] * LS.s, Math.max(st.zE, st.zz(p[1], p[2])) + 0.05]); st.arrow.visible = !moving && st.arrOn; S.invalidate(); };
        },
        update(S) {
          const TH = S.THREE, zz = st.zz = (x, y) => lsZ(x, y, m, u4), zE = st.zE = LS.k * (E - u4), key = String(m);
          if (st.key !== key) {
            st.key = key;
            st.land.update((u, f) => { const r = Math.pow(u, 0.8) * LS.R, x = r * Math.cos(f), y = r * Math.sin(f); return [x * LS.s, y * LS.s, zz(x, y)]; });
            st.wall.update((f, w) => { const x = LS.R * Math.cos(f), y = LS.R * Math.sin(f); return [x * LS.s, y * LS.s, LS.base + (zz(x, y) - LS.base) * w]; });
            const N = 1024, g = st.cv.getContext('2d'), im = g.createImageData(N, N), d = im.data, H = new Float32Array(N * N), nf = S.noise.noise3;
            for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = ((i + 0.5) / N * 2 - 1) * LS.R, y = (1 - (j + 0.5) / N * 2) * LS.R; H[j * N + i] = x * x + y * y > 1.06 * LS.R * LS.R ? NaN : U(x, y, m) - u4; }
            for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
              const q = j * N + i, h = H[q], k = 4 * q; if (Number.isNaN(h)) { d[k + 3] = 255; continue; }
              const gx = (H[q + (i < N - 1 ? 1 : 0)] - H[q - (i ? 1 : 0)]) / 2, gy = (H[q + (j < N - 1 ? N : 0)] - H[q - (j ? N : 0)]) / 2, gr = Math.max(1e-7, Math.hypot(gx || 0, gy || 0)), c = h / 0.025, dl = (Math.abs(c - Math.round(c)) * 0.025) / gr, major = Math.round(c) % 4 === 0, line = h > -0.72 ? clamp((major ? 1.5 : 1.05) - dl, 0, 1) * (major ? 0.62 : 0.36) : 0;
              const t = clamp(1 + h / 0.5, 0, 1), n = 0.95 + 0.1 * (nf(i / 9, j / 9, 1) - 0.5) + 0.08 * (nf(i / 40, j / 40, 4) - 0.5), lo = [128, 112, 92], md = [196, 172, 132], up = [150, 164, 108], a1 = t < 0.62 ? t / 0.62 : 1, b1 = clamp((t - 0.72) / 0.28, 0, 1);
              for (let e = 0; e < 3; e++) { let z = lo[e] + (md[e] - lo[e]) * a1; z += (up[e] - z) * b1 * 0.8; d[k + e] = z * n * (1 - line) + 58 * line; } d[k + 3] = 255;
            }
            g.putImageData(im, 0, 0); st.tex.needsUpdate = true;
            st.star.at([-m * LS.s, 0, 0]); st.pl.at([(1 - m) * LS.s, 0, 0]); { const r1 = 0.13 + 0.09 * Math.cbrt(1 - m), r2 = 0.05 + 0.17 * Math.cbrt(m) * 0.9; st.star.scale.setScalar(r1); st.halo.setR(r1); st.pl.scale.setScalar(r2); st.r1 = r1; st.r2 = r2; }
          }
          const deep = new TH.Color('#0f4766'), shal = new TH.Color('#5fb6c4');
          st.sea.update((u, f) => { const r = u * (LS.R - 0.004); return [r * Math.cos(f) * LS.s, r * Math.sin(f) * LS.s, zE]; }, (u, f) => { const r = u * LS.R, dp = clamp((zE - zz(r * Math.cos(f), r * Math.sin(f))) / 1.1, 0, 1); return shal.clone().lerp(deep, Math.sqrt(dp)); });
          st.band.update((f, w) => { const x = LS.R * Math.cos(f), y = LS.R * Math.sin(f), b = Math.min(zE, zz(x, y)); return [x * LS.s * 1.001, y * LS.s * 1.001, b + (zE - b) * w]; });
          st.shore.update(contour((x, y) => (x * x + y * y > LS.R * LS.R ? NaN : U(x, y, m)), -LS.R, LS.R, -LS.R, LS.R, 170, 170, E).filter((s) => s.every((p) => p.every(Number.isFinite))).map((s) => s.map((p) => [p[0] * LS.s, p[1] * LS.s, zE + 0.012])));
          const zs = Math.max(zE, LS.floor + 0.2); st.star.at([-m * LS.s, 0, zs + st.r1 * 0.55]); st.halo.at([-m * LS.s, 0, zs + st.r1 * 0.55]); st.pl.at([(1 - m) * LS.s, 0, zs + st.r2 * 0.6]);
          Lp.forEach((p, i) => { const z = zz(p[0], p[1]); st.pins[i].position.set(p[0] * LS.s, p[1] * LS.s, z); st.pins[i].lab.set([p[0] * LS.s, p[1] * LS.s, z + 0.5]); });
          const seg = []; for (let i = 1; i < P.length; i++) seg.push([[P[i - 1][1] * LS.s, P[i - 1][2] * LS.s, zE + 0.02], [P[i][1] * LS.s, P[i][2] * LS.s, zE + 0.02]]); st.path3.update(wet ? seg : []);
          st.arrOn = wet; const zc = Math.max(zE, zz(...s0)) + 0.05; st.arrow.set([s0[0] * LS.s, s0[1] * LS.s, zc], [0.5 * Math.cos(a), 0.5 * Math.sin(a), 0]); st.craft.userData.handle.plane = [[0, 0, 1], [0, 0, zc]];
          st.craft.setColour(wet ? 'hl' : 'muted'); st.pose(P[0], false);
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          L.setText(st.cap1, T(tx`The plane of the orbit, turning with the two bodies. A craft of the chosen energy can be anywhere except in the shaded region. Drag the gold point to release it elsewhere.`, tx`2 つの天体と一緒に回る軌道面です。選んだエネルギーの機体は、色のついた領域以外のどこへでも行けます。金色の点をドラッグすると、別の場所から放てます。`));
          const f = L.fig(st.v3, { x: [-1.8, 1.8], y: [-1.8, 1.8], equal: true, axes: false, grid: false, maxH: 470 });
          f.raster((x, y) => (x * x + y * y > LS.R * LS.R ? -1 : U(x, y, m) > E ? 0.5 : -0.35), { cmap: 'div', res: 4 });
          contour((x, y) => U(x, y, m), -1.78, 1.78, -1.78, 1.78, 120, 120, E).forEach((s) => f.seg(s[0], s[1], { c: 'ink', w: 1.4 }));
          if (wet) f.line(P.map((p) => [p[1], p[2]]), { c: 'hl', w: 1.6 }); f.dot(-m, 0, { c: 'c2', r: 8 }); f.dot(1 - m, 0, { c: 'c1', r: 6 }); Lp.forEach((p, i) => { f.dot(p[0], p[1], { c: i < 3 ? 'c2' : 'c3', r: 4 }); f.text(p[0], p[1], Lname(i), { small: true, dy: -8 }); });
          f.handle(s0[0], s0[1], { c: 'hl', label: T('craft', '機体'), bounds: [-1.7, 1.7, -1.7, 1.7], onDrag: (x, y) => { ctx.set('px', x, true); ctx.set('py', y); } });
        },
      });
      place(0);
    },
  };

  /* ================= 2. Trojans: a swarm on the hilltop at L4 ================= */
  /* The ground is H4 - H(phi) - (3/2) rho^2 (the potential per unit of m, near the orbit). Distances from the orbit are drawn stretched by
     c / sqrt(m), so that the ridge has the same width on the screen for every mass ratio. */
  const TR = { s: 2.5, c: 0.2, kz: 0.3, cut: 3.6, orbits: 40, sub: 3 };
  const trH = (phi, rho) => clamp(ringH(phi === 0 ? 1e-6 : phi), -9, 60) - 0.5 + 1.5 * rho * rho;       // depth below the hilltop, in units of m
  const trZ = (phi, rho) => { const q = trH(phi, rho); return -TR.kz * smin(q, TR.cut, 0.8); };
  const trPos = (x, y, m) => { const X = x + m, r = Math.hypot(X, y), f = Math.atan2(y, X), rho = (r - 1) / Math.sqrt(m), R = 1 + TR.c * rho; return { f, rho, r, p: [R * Math.cos(f) * TR.s, R * Math.sin(f) * TR.s, trZ(f, rho)], out: Math.abs(rho) > 3.3 }; };
  const TRN = 110;
  function trSwarm(m, phi) {                            // the gold asteroid first, then a small cloud about L4, all at rest in the turning frame
    const at = (f, rho) => { const r = 1 + rho * Math.sqrt(m); return [-m + r * Math.cos(f), r * Math.sin(f), 0, 0]; };
    return [at(phi * DEG, 0), ...L.seq(TRN - 1, (i) => { const q = Math.sqrt((i + 0.5) / (TRN - 1)), a = i * 2.399963; return at((60 + 11 * q * Math.cos(a)) * DEG, 0.2 * q * Math.sin(a)); })];
  }
  function trRun(m, phi, cor) {                         // angle of the gold asteroid from the light body over the run, and its path
    const out = [], h = 0.02, n = Math.round((TR.orbits * TAU) / h); let s = trSwarm(m, phi)[0], f0 = phi * DEG, f = f0, esc = null;
    for (let i = 0; i <= n; i++) {
      const g = Math.atan2(s[1], s[0] + m); let d = g - f0; if (d > PI) d -= TAU; if (d < -PI) d += TAU; f += i ? d : 0; f0 = g;
      if (i % 6 === 0) out.push([(i * h) / TAU, f / DEG, s[0], s[1]]);
      const r = Math.hypot(s[0] + m, s[1]); if (Math.hypot(s[0] - 1 + m, s[1]) < 0.004 || Math.abs(r - 1) / Math.sqrt(m) > 3.3) { esc = (i * h) / TAU; break; }
      s = rk4(s, m, h, cor);
    }
    return { out, esc };
  }
  function trSide(ctx, st, v, m) {
    st.g1.replaceChildren(); st.g2.replaceChildren();
    const f = L.fig(st.g1, { x: [0, TR.orbits], y: [0, 360], aspect: 0.62, maxH: 280, xlabel: T('time in orbits of the light body', '時間（軽い天体の公転数）'), ylabel: T('angle ahead (°)', '先行する角度（°）'), ticksY: [0, 60, 180, 300, 360].map((t) => [t, String(t)]) });
    f.hline(60, { c: 'c3', w: 1.4, dash: '5 4' }); f.hline(300, { c: 'c3', w: 1.4, dash: '5 4' }); f.hline(180, { c: 'c2', w: 1.4, dash: '2 4' });
    f.text(6, 60, Lname(3), { small: true, dy: 17, c: 'c3', layer: 'main' }); f.text(TR.orbits, 180, Lname(2), { small: true, anchor: 'end', dy: -5, c: 'c2', layer: 'main' }); f.text(TR.orbits, 300, Lname(4), { small: true, anchor: 'end', dy: -5, c: 'c3', layer: 'main' });
    f.line(st.run.out.map((p) => [p[0], clamp(p[1], 0, 360)]), { c: 'hl', w: 2.2 }); st.f1 = f;
    const lm = Math.log10(m), g = L.fig(st.g2, { x: [-4, -1.2], y: [0, 0.4], aspect: 0.5, maxH: 230, xlabel: T(tx`mass ratio \(m\)`, tx`質量比 \(m\)`), ylabel: T('growth rate', '増大率'), ticksX: [[-4, '0.0001'], [-3, '0.001'], [-2, '0.01'], [Math.log10(routh), '0.0385']] });
    const c = Math.log10(routh); g.rect(c, 0, -1.2 - c, 0.4, { c: 'c2', fill: true, fo: 0.14, nostroke: true, layer: 'under' });
    g.line([[-4, 0], [c, 0], ...L.seq(80, (i) => { const z = c + ((-1.2 - c) * (i + 1)) / 80; return [z, l4modes(10 ** z).grow]; })], { c: 'c2', w: 2.6 }); g.dot(lm, l4modes(m).grow, { c: 'hl', r: 6.5 });
  }
  D['tb-trojans'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, m = 10 ** v.lm, cor = Math.round(v.cor) === 0 ? 1 : 0;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        L.h('p', 'lab-cap', st.c2, T('How far the gold asteroid is ahead of the light body, measured at the heavy one.', '重い天体から見て、金色の小惑星が軽い天体よりどれだけ先行しているかを示します。'));
        st.g1 = L.h('div', '', st.c2);
        L.h('p', 'lab-cap', st.c2, T(tx`How fast a small disturbance at \(L_4\) grows, with the Coriolis force on. Below the critical mass ratio it does not grow at all.`, tx`コリオリの力があるとき、\(L_4\) での小さな乱れが増える速さです。臨界の質量比より下では、まったく増えません。`));
        st.g2 = L.h('div', '', st.c2);
        st.bar = L.h('div', '', st.frame); st.leg = L.h('div', '', st.frame);
        L.legend(st.leg, [{ c: 'hl', label: T('gold asteroid', '金色の小惑星') }, { c: 'c3', dash: true, label: T(tx`hilltops \(L_4,L_5\)`, tx`山頂 \(L_4,L_5\)`) }, { c: 'c2', dash: true, label: T(tx`pass \(L_3\)`, tx`峠 \(L_3\)`) }]);
      }
      const R = st.run = trRun(m, v.phi, cor); trSide(ctx, st, v, m);
      const md = l4modes(m), an = R.out.map((p) => p[1]), lo = Math.min(...an), hi = Math.max(...an), horse = hi > 181 && lo < 179, stable = m < routh, P = 1 / md.slow;
      ctx.readout([
        { k: T(tx`mass ratio \(m\)`, tx`質量比 \(m\)`), v: m < 1e-3 ? tx`\(${(m * 1e4).toFixed(2)}\times10^{-4}\)` : nt(m, 4) },
        { k: tx`\(27\,m(1-m)\)`, v: nt(27 * m * (1 - m), 3), tone: stable ? 'good' : 'warn' },
        { k: T(tx`slow swing about \(L_4\), in orbits`, tx`\(L_4\) まわりのゆっくりした振動（公転数）`), v: stable && cor ? nt(P, 1) : T('none', 'なし'), tone: 'key' },
        { k: T('gold asteroid moves between', '金色の小惑星が動く範囲'), v: `${nt(Math.max(0, lo), 0)}° … ${nt(Math.min(360, hi), 0)}°` },
        { k: T('its path', '軌道の種類'), v: R.esc !== null ? T(`leaves after ${nt(R.esc, 1)} orbits`, `${nt(R.esc, 1)} 公転で離脱`) : horse ? T('horseshoe', '馬蹄形') : T('tadpole', 'おたまじゃくし形'), tone: R.esc !== null ? 'warn' : 'key' },
      ], !cor ? T('Without the Coriolis force the hilltop is what it looks like: everything slides off within an orbit.', 'コリオリの力がなければ、山頂は見た目どおりです。どの小惑星も、1 公転もしないうちに滑り落ちます。')
        : !stable ? T('Above the critical mass ratio the turning is too weak to hold the swarm, and it spirals off the hill.', '臨界の質量比より上では、回す力が足りず、群れはらせんを描いて山から離れていきます。')
          : horse ? T(tx`Released at rest closer than about \(24^\circ\) to the light body, an asteroid has enough energy to cross the pass at \(L_3\) and visit both hills.`, tx`軽い天体から約 \(24^\circ\) より近くで静かに放つと、小惑星は \(L_3\) の峠を越えるだけのエネルギーをもち、両方の山を訪れます。`)
            : T('Each asteroid starts to roll downhill, the Coriolis force turns it, and it circles the summit instead of leaving.', '小惑星は坂を下り始めますが、コリオリの力で曲げられ、離れずに山頂のまわりを回ります。'));
      const place = (t) => {                            // t in orbits
        const i = Math.min(R.out.length - 1, Math.round((t * TAU) / 0.12)), p = R.out[i]; st.f1.clear('over'); st.f1.dot(p[0], clamp(p[1], 0, 360), { c: 'hl', r: 6, layer: 'over' }); st.pose?.(t, p);
      };
      st.sw = trSwarm(m, v.phi); st.steps = 0;
      st.anim?.stop(); st.bar.replaceChildren();
      st.anim = L.animator(st.bar, (dt, t) => {
        const o = Math.min(TR.orbits, t * 1.6), want = Math.round((o * TAU) / 0.02); if (want < st.steps) { st.sw = trSwarm(m, v.phi); st.steps = 0; }
        while (st.steps < want) { for (let i = 0; i < TRN; i++) { const s = st.sw[i]; if (!s.gone) { const q = rk4(s, m, 0.02, cor), r = Math.hypot(q[0] + m, q[1]); if (Math.hypot(q[0] - 1 + m, q[1]) < 0.004 || Math.abs(r - 1) / Math.sqrt(m) > 3.3) { s.gone = true; } else st.sw[i] = q; } } st.steps++; }
        place(o); return o < TR.orbits;
      }, { autoplay: false, once: true, duration: TR.orbits / 1.6, initialT: 0, onRestart: () => { st.sw = trSwarm(m, v.phi); st.steps = 0; }, playLabel: T('Release the asteroids', '小惑星を放す') });
      const phone = (ctx.host.clientWidth || 900) < 520;
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.92 : 0.82, maxH: 600, camera: phone ? [2.6, 9.0, 7.2] : [2.6, 7.5, 6.2], target: [0.05, 0.02, -0.35], fov: 40, scale: 3.6, maxPolar: 1.5,
        label: T('3D ridge along the orbit of the light body with a swarm of asteroids on the hilltop at L4. Drag to rotate.', '軽い天体の軌道に沿った尾根と、L4 の山頂にいる小惑星の群れの 3D 図。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; st.S = S; S.space(); const TH = S.THREE, noise = S.noise.fbm3;
          L.setText(st.cap1, T(tx`The effective potential along the orbit of the light body: a ridge bent into a horseshoe, with hilltops at \(L_4\) and \(L_5\). The gold handle sets where one asteroid is released, and the swarm starts at \(L_4\). Heights are exaggerated, distances from the orbit are stretched, and the bodies are not to scale.`, tx`軽い天体の軌道に沿った有効ポテンシャルです。馬蹄形に曲がった尾根で、\(L_4\) と \(L_5\) が山頂です。金色のつまみで 1 個の小惑星を放つ位置を決めます。群れは \(L_4\) から出発します。高さは誇張し、軌道からのずれは引き伸ばしてあり、天体の大きさは実際の比率ではありません。`));
          const R0 = 0.42, R1 = 1.62, map = S.canvasTexture(2048, 384, (u, w) => {
            const f = u * TAU, Rr = R0 + (R1 - R0) * (1 - w), rho = (Rr - 1) / TR.c, h = Math.min(8, trH(f, rho)), n = noise(Rr * Math.cos(f) * 9, Rr * Math.sin(f) * 9, 2, 5), e = 1e-3, gr = Math.hypot((trH(f + e, rho) - trH(f - e, rho)) / (2 * e) / Rr, (3 * rho) / TR.c), c = h / 0.25, dl = (Math.abs(c - Math.round(c)) * 0.25) / Math.max(1e-6, gr), line = h < 3.4 && h > 0.06 ? clamp(1 - dl / 0.006, 0, 1) * (Math.round(c) % 4 === 0 ? 0.75 : 0.4) : 0;
            const t = clamp(h / 3.4, 0, 1), top = [206, 186, 156], low = [66, 70, 88], k = 0.72 + 0.56 * n; return [0, 1, 2].map((q) => (top[q] + (low[q] - top[q]) * Math.pow(t, 0.7)) * k * (1 - line) + [246, 214, 150][q] * line);
          });
          const NR = 72, NF = 300, geo = S.surface((f, w) => { const Rr = R0 + (R1 - R0) * w, rho = (Rr - 1) / TR.c, z = trZ(f, rho) + 0.012 * (noise(Rr * Math.cos(f) * 7, Rr * Math.sin(f) * 7, 1, 3) - 0.5); return [Rr * Math.cos(f) * TR.s, Rr * Math.sin(f) * TR.s, z]; }, { u: [0, TAU], v: [0, 1], nu: NF, nv: NR, map, rough: 0.92, coat: 0 });
          { const uv = new Float32Array(2 * (NF + 1) * (NR + 1)); for (let i = 0; i <= NF; i++) for (let j = 0; j <= NR; j++) { uv[2 * (i * (NR + 1) + j)] = i / NF; uv[2 * (i * (NR + 1) + j) + 1] = j / NR; } geo.geometry.setAttribute('uv', new TH.BufferAttribute(uv, 2)); }
          geo.receiveShadow = true;
          S.sphere([0, 0, -0.35], 0.34, { c: '#ffd98a', limb: 0.4, gain: 1.4, map: S.starMap() }); S.corona([0, 0, -0.35], 0.34, '#ffc860', { size: 1.8, strength: 0.45 });
          const gas = S.canvasTexture(1024, 512, (u, w, x, y, z) => { const b = Math.sin(z * 13 + 1.1 * noise(x * 3, y * 3, z * 8, 4)), n = noise(x * 5, y * 5, z * 26, 5), k = 0.8 + 0.17 * b + 0.2 * (n - 0.5); return [216 * k, 182 * k * (0.97 + 0.05 * b), 148 * k * (0.94 + 0.1 * b)]; });
          const pl = S.sphere([TR.s, 0, -0.62], 0.2, { map: gas, rough: 0.65, coat: 0.05 }); pl.rotation.x = PI / 2;
          // asteroids: one lumpy rock, instanced with its own size and attitude
          const rock = new TH.IcosahedronGeometry(1, 4); { const q = rock.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), k = 0.72 + 0.62 * noise(x * 1.3 + 4, y * 1.3 + 7, z * 1.3 + 2, 4); q.setXYZ(i, x * k * 1.18, y * k * 0.92, z * k * 0.86); } rock.computeVertexNormals(); }
          st.im = new TH.InstancedMesh(rock, S.mat('#b9aa98', { rough: 0.95, coat: 0 }), TRN - 1); st.im.castShadow = true; st.im.frustumCulled = false; S.add(st.im);
          st.sz = L.seq(TRN, (i) => 0.022 + 0.03 * Math.pow((i * 0.6710436) % 1, 2)); st.rot = L.seq(TRN, (i) => new TH.Quaternion().setFromEuler(new TH.Euler(i * 1.7, i * 2.3, i * 0.9)));
          st.trail = S.lines([], { c: '#ffd36b', w: 2.2, opacity: 0.95 });
          for (const [i, f, dz] of [[2, PI, 0.2], [3, PI / 3, 0.34], [4, -PI / 3, 0.34]]) S.label(Lname(i), [Math.cos(f) * TR.s, Math.sin(f) * TR.s, trZ(f, 0) + dz], { align: 'middle', c: '#ffffff', to: [Math.cos(f) * TR.s, Math.sin(f) * TR.s, trZ(f, 0) + 0.02] });
          S.label(T('heavy body', '重い天体'), [0, 0, 0.2], { small: true, align: 'middle', c: '#ffffff' }); S.label(T('light body', '軽い天体'), [TR.s, 0, -0.3], { small: true, align: 'middle', c: '#ffffff' });
          st.gold = S.handle([0, 0, 0], { c: 'hl', r: 0.062, plane: [[0, 0, 1], [0, 0, 0]], onDrag: (p) => { const a = clamp(Math.round(Math.atan2(p.y, p.x) / DEG), 12, 175); ctx.set('phi', p.y < 0 ? (p.x > 0 ? 12 : 175) : a); return null; } });
          const M4 = new TH.Matrix4(), Vp = new TH.Vector3(), Vs = new TH.Vector3();
          st.pose = (t, p) => {
            const o = st.o, g = trPos(p[2], p[3], o.m); st.gold.at([g.p[0], g.p[1], g.p[2] + 0.05]);
            for (let i = 1; i < TRN; i++) { const s = st.sw[i], q = trPos(s[0], s[1], o.m), r = s.gone ? 1e-5 : st.sz[i]; M4.compose(Vp.set(q.p[0], q.p[1], q.p[2] + r * 0.7), st.rot[i], Vs.set(r, r, r)); st.im.setMatrixAt(i - 1, M4); } st.im.instanceMatrix.needsUpdate = true; S.invalidate();
          };
        },
        update(S) {
          st.o = { m }; const seg = []; let q = null; for (let i = 0; i < R.out.length; i += 2) { const p = trPos(R.out[i][2], R.out[i][3], m).p; p[2] += 0.03; if (q) seg.push([q, p]); q = p; } st.trail.update(seg); place(0);
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          L.setText(st.cap1, T(tx`The orbit seen from above, in the frame that turns with the two bodies. The gold line is the path of one asteroid. Distances from the orbit are stretched.`, tx`2 つの天体と一緒に回る座標系で、軌道を真上から見た図です。金色の線は 1 個の小惑星の軌道です。軌道からのずれは引き伸ばしてあります。`));
          const f = L.fig(st.v3, { x: [-1.7, 1.7], y: [-1.7, 1.7], equal: true, axes: false, grid: false, maxH: 460 }); f.circle(0, 0, 1, { c: 'muted', w: 1.2, layer: 'under' });
          f.line(R.out.map((p) => { const q = trPos(p[2], p[3], m).p; return [q[0] / TR.s, q[1] / TR.s]; }), { c: 'hl', w: 1.8 }); f.dot(0, 0, { c: 'c2', r: 9, layer: 'main' }); f.dot(1, 0, { c: 'c1', r: 7, layer: 'main' }); [[3, PI / 3], [4, -PI / 3], [2, PI]].forEach(([i, a]) => { f.dot(Math.cos(a), Math.sin(a), { c: i > 2 ? 'c3' : 'c2', r: 4, layer: 'main' }); f.text(Math.cos(a), Math.sin(a), Lname(i), { small: true, dy: -9, layer: 'main' }); });
          st.pose = (t, p) => { f.clear('over'); st.sw.forEach((s, i) => { if (i && i % 3 === 0 && !s.gone) { const q = trPos(s[0], s[1], m).p; f.dot(q[0] / TR.s, q[1] / TR.s, { c: 'ink', r: 1.8, layer: 'over' }); } }); const g = trPos(p[2], p[3], m).p; f.dot(g[0] / TR.s, g[1] / TR.s, { c: 'hl', r: 6, layer: 'over' }); };
          place(0);
        },
      });
    },
  };

  /* ================= 3. the door at L1, and halo orbits round L2 (Earth and Moon) ================= */
  const GW = { s: 3.75, cx: 0.06, big: 3, h: 19, hx: 1.07 };   // world units per Earth-Moon distance in the wide view (s) and the close view (h)
  const wide = (x, y, z = 0) => [(x - GW.cx) * GW.s, y * GW.s, z * GW.s], close = (x, y, z = 0) => [(x - GW.hx) * GW.h, y * GW.h, z * GW.h];
  function gateRun(dC, u, head) {
    const m = EM.m, x1 = EML[0][0];
    if (dC <= 0) { const v = Math.sqrt(2 * omega(0.45, 0, m) - (C1 - dC)), r = path([0.45, 0, 0, 0, v, 0], m, 32, { tol: 1e-9, hmax: 0.05 }); return { pts: r.pts, gate: null, before: 'shut', after: 'shut' }; }
    const s = doorState(dC, u, head), near = (q) => Math.hypot(q[0] - 1 + m, q[1]) < EM.RM || Math.hypot(q[0] + m, q[1]) < EM.RE;
    const f = path(s, m, 12, { tol: 1e-9, hmax: 0.03, stop: (q) => near(q) || q[0] < x1 - 0.06 || Math.hypot(q[0], q[1]) > 1.45 }), b = path(s, m, -20, { tol: 1e-9, hmax: 0.05, stop: (q) => near(q) || q[0] > x1 + 0.06 });
    const e = f.end, g = b.end, t0 = b.t, back = b.pts.slice(1).reverse();
    return { pts: [...back, ...f.pts].map((p) => [p[0] - t0, ...p.slice(1)]), gate: -t0, before: g[0] > x1 ? 'moon' : 'earth', after: near(e) ? 'hit' : e[0] < x1 - 0.05 ? 'back' : Math.hypot(e[0], e[1]) > 1.4 ? 'out' : 'stay' };
  }
  function lunarMap(S) {                                 // gray highlands, dark maria on the near side (toward -x), craters with bright rims
    const { noise3, fbm3 } = S.noise, cr = L.seq(230, (i) => { const z = 1 - 2 * ((i * 0.8191725 + 0.13) % 1), a = TAU * ((i * 0.5497005 + 0.31) % 1), r = Math.sqrt(1 - z * z); return [r * Math.cos(a), r * Math.sin(a), z, 0.02 + 0.13 * Math.pow((i * 0.6710436) % 1, 5)]; });
    return S.canvasTexture(1024, 512, (u, w, x, y, z) => {
      const mare = clamp((fbm3(x * 2.1 + 5, y * 2.1, z * 2.1 + 1, 4) - 0.5) * 6 + 1.6 * -x - 0.9, 0, 1); let k = 0.66 - 0.25 * mare + 0.24 * (fbm3(x * 14, y * 14, z * 14, 5) - 0.5) + 0.06 * (noise3(x * 90, y * 90, z * 90) - 0.5);
      for (const c of cr) { const d = x * c[0] + y * c[1] + z * c[2]; if (d < 0.985) continue; const q = Math.acos(Math.min(1, d)) / c[3]; if (q < 1.5) k += q < 0.82 ? -0.09 * (1 - 0.4 * q) : 0.17 * Math.exp(-(((q - 1) / 0.16) ** 2)); }
      return [238 * k, 233 * k, 226 * k];
    });
  }
  function probe(S) {                                    // a small craft: foil-wrapped body, two solar wings, a dish and an engine; x is forward
    const TH = S.THREE, g = grp(S), foil = S.mat('#d8a33c', { metal: 0.85, rough: 0.34 }), gray = S.mat('#c9ced4', { metal: 0.8, rough: 0.35 }), white = S.mat('#f1f1ee', { rough: 0.45 });
    const cell = S.canvasTexture(256, 128, (u, w) => { const a = (u * 8) % 1, b = (w * 4) % 1; return a < 0.05 || b < 0.06 ? [205, 214, 226] : [24 + 14 * b, 40 + 16 * a, 98 + 26 * b]; }), panel = S.mat('#ffffff', { map: cell, rough: 0.25, coat: 0.8 });
    put(S, g, new TH.BoxGeometry(1, 0.8, 0.8), foil);
    for (const s of [-1, 1]) { const arm = put(S, g, new TH.CylinderGeometry(0.035, 0.035, 0.5, 12), gray, [0, s * 0.62, 0]); arm.rotation.y = 0; for (const k of [0, 1]) put(S, g, new TH.BoxGeometry(0.72, 0.98, 0.03), panel, [0, s * (1.36 + 1.02 * k), 0]); }
    const dish = put(S, g, new TH.LatheGeometry(L.seq(12, (i) => new TH.Vector2(0.42 * (i / 11) + 1e-4, 0.2 * (i / 11) ** 2)), 32), white, [0, 0, 0.44]); dish.rotation.x = PI / 2; white.side = TH.DoubleSide; cylZ(S, g, 0.015, 0.015, 0.4, 0.72, gray);
    const noz = put(S, g, new TH.CylinderGeometry(0.1, 0.22, 0.3, 24, 1, true), gray, [-0.64, 0, 0]); noz.rotation.z = -PI / 2; gray.side = TH.DoubleSide;
    return g;
  }
  const days = (t) => t * EM.day, thou = (d) => (d * EM.LD) / 1000;
  function gateSide(ctx, st, v) {
    st.g1.replaceChildren(); st.g2.replaceChildren(); const R = st.run;
    if (st.mode === 0) {
      L.setText(st.cap2, T(tx`Close-up of the door at \(L_1\). Forbidden ground is shaded. Drag the gold point across the opening to choose where the craft goes through.`, tx`\(L_1\) の門の拡大図です。色のついた部分には入れません。金色の点を開口部に沿ってドラッグすると、通る位置が変わります。`));
      L.setText(st.cap3, T('Distance to the Earth and to the Moon, in thousands of kilometers.', '地球と月までの距離（千 km）です。'));
      const x1 = EML[0][0], w = 0.115, E = -(C1 - v.dC) / 2, f = L.fig(st.g1, { x: [x1 - 0.15, x1 + 0.17], y: [-w, w], equal: true, axes: false, grid: false, maxH: 270 });
      f.raster((x, y) => (U(x, y, EM.m) > E ? 0.55 : 0), { cmap: 'div', res: 3 }); contour((x, y) => U(x, y, EM.m), x1 - 0.15, x1 + 0.17, -w, w, 90, 64, E).forEach((s) => f.seg(s[0], s[1], { c: 'c2', w: 1.8 }));
      let run = []; const fl = () => { if (run.length > 1) f.line(run, { c: 'c3', w: 1.3 }); run = []; }; for (const p of R.pts) { if (Math.abs(p[2]) < w && p[1] > x1 - 0.15 && p[1] < x1 + 0.17) run.push([p[1], p[2]]); else fl(); } fl();
      f.dot(x1, 0, { c: 'c2', r: 4, layer: 'main' }); f.text(x1, 0, Lname(0), { small: true, dy: 18, layer: 'main' }); f.dot(1 - EM.m, 0, { c: 'ink', r: 4, layer: 'main' }); f.text(1 - EM.m, 0, T('Moon', '月'), { small: true, dy: -8, layer: 'main' });
      const W = door(v.dC); if (W > 0) f.handle(x1, v.u * W, { c: 'hl', axis: 'y', label: T('crossing point', '通過点'), bounds: [x1, x1, -W, W], onDrag: (x, y) => ctx.set('u', clamp(y / W, -1, 1)) });
      const tm = days(R.pts[R.pts.length - 1][0]), g = L.fig(st.g2, { x: [0, tm], y: [0, 800], aspect: 0.55, maxH: 240, xlabel: T('days', '日') });
      g.line(R.pts.map((p) => [days(p[0]), thou(Math.hypot(p[1] + EM.m, p[2]))]), { c: 'c1', w: 2 }); g.line(R.pts.map((p) => [days(p[0]), thou(Math.hypot(p[1] - 1 + EM.m, p[2]))]), { c: 'c4', w: 2 }); if (R.gate !== null) g.vline(days(R.gate), { c: 'muted', dash: '4 4' }); st.f2 = g; st.f1 = null;
      L.legend(st.leg, [{ c: 'c3', label: T('path of the craft', '探査機の軌道') }, { c: 'c1', label: T('distance to the Earth', '地球までの距離') }, { c: 'c4', label: T('distance to the Moon', '月までの距離') }, { c: 'muted', dash: true, label: T('through the door', '門を通過') }]);
    } else {
      L.setText(st.cap2, T('The view from the Earth, in degrees across the sky. The orbit rings the Moon, so the craft is seldom or never hidden behind it.', '地球から見たようすです（空での角度）。軌道が月を取り囲むので、探査機が月の裏に隠れることは、ほとんど、あるいはまったくありません。'));
      L.setText(st.cap3, T('Distance from the center of the Moon through one period, in thousands of kilometers.', '1 周期の間の、月の中心からの距離（千 km）です。'));
      const ang = (p) => [Math.atan2(p[2], p[1] + EM.m) / DEG, Math.atan2(p[3], p[1] + EM.m) / DEG], f = L.fig(st.g1, { x: [-11, 11], y: [-12, 7], equal: true, maxH: 300, xlabel: T('degrees', '度') });
      f.line(R.pts.map(ang), { c: 'c3', w: 2.2 }); f.circle(0, 0, Math.asin(EM.RM) / DEG, { c: 'ink', fill: true, fo: 0.9, w: 1 }); f.text(0, 0, T('Moon', '月'), { small: true, dy: -9, layer: 'main' }); st.f1 = f; st.ang = ang;
      const tm = days(R.P), g = L.fig(st.g2, { x: [0, tm], y: [0, 95], aspect: 0.55, maxH: 240, xlabel: T('days', '日') }); g.line(R.pts.map((p) => [days(p[0]), thou(Math.hypot(p[1] - 1 + EM.m, p[2], p[3]))]), { c: 'c4', w: 2.2 }); g.hline(1.7374, { c: 'ink', w: 1.2, dash: '3 3' }); st.f2 = g;
      L.legend(st.leg, [{ c: 'c3', label: T('halo orbit', 'ハロー軌道') }, { c: 'c4', label: T('distance from the Moon', '月からの距離') }, { c: 'hl', kind: 'dot', label: T('the craft now', 'いまの探査機') }]);
    }
  }
  D['tb-gateways'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, mode = st.mode = Math.round(v.view);
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g1 = L.h('div', '', st.c2); st.cap3 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.bar = L.h('div', '', st.frame); st.leg = L.h('div', '', st.frame);
      }
      st.leg.replaceChildren();
      const key = mode ? `h${v.k}` : `g${v.dC}|${v.u}|${v.hd}`;
      if (st.rkey !== key) { st.rkey = key; st.run = mode ? halo(Math.round(v.k)) : gateRun(v.dC, v.u, v.hd); }
      const R = st.run; gateSide(ctx, st, v);
      if (mode === 0) {
        const W = door(v.dC);
        ctx.readout([
          { k: T(tx`Jacobi constant \(C\)`, tx`ヤコビ定数 \(C\)`), v: nt(C1 - v.dC, 4), tone: 'key' }, { k: T(tx`door shuts at \(C_1\)`, tx`門が閉じる \(C_1\)`), v: nt(C1, 4) },
          { k: T('width of the door', '門の幅'), v: W > 0 ? T(`${Math.round((2 * W * EM.LD) / 100) * 100} km`, `${Math.round((2 * W * EM.LD) / 100) * 100} km`) : T('shut', '閉'), tone: W > 0 ? 'good' : 'warn' },
          { k: T('before the door', '門の前'), v: R.gate === null ? T('never gets there', '到達しない') : R.before === 'earth' ? T(`${nt(days(R.gate), 0)} days round the Earth`, `地球のまわりに ${nt(days(R.gate), 0)} 日`) : T(`${nt(days(R.gate), 0)} days, came from the Moon side`, `${nt(days(R.gate), 0)} 日、月の側から`) },
          { k: T('after the door', '門の後'), v: { shut: T('stays with the Earth', '地球のそばにとどまる'), stay: T('still at the Moon after 52 days', '52 日後も月のそば'), back: T('drifts back to the Earth', '地球の側へ戻る'), out: T(tx`leaves through \(L_2\)`, tx`\(L_2\) から外へ出る`), hit: T('hits the Moon', '月に衝突') }[R.after], tone: R.after === 'hit' ? 'warn' : undefined },
        ], R.gate === null ? T(tx`With this energy the ridge at \(L_1\) is dry, and no steering without thrust can take the craft across.`, tx`このエネルギーでは \(L_1\) の尾根が乾いていて、推力なしではどう動いても越えられません。`)
          : T('Move the crossing point a little and compare the fates. Neighboring paths soon part: the motion is chaotic, so a tiny push at the door decides much.', '通過点を少し動かして、その後の運命を比べてください。隣り合う軌道はすぐに離れていきます。運動がカオス的なので、門でのごくわずかな一押しが大きな違いを生みます。'));
      } else ctx.readout([
        { k: T('period', '周期'), v: T(`${nt(days(R.P), 2)} days`, `${nt(days(R.P), 2)} 日`), tone: 'key' }, { k: T(tx`Jacobi constant \(C\)`, tx`ヤコビ定数 \(C\)`), v: nt(R.C, 4) },
        { k: T('closest to the Moon', '月への最接近'), v: `${Math.round((R.rp * EM.LD) / 10) * 10} km` }, { k: T('farthest from the Moon', '月から最も遠い点'), v: `${Math.round((R.ra * EM.LD) / 100) * 100} km` },
      ], v.k >= 30 ? T('Far along the family the orbits are long and narrow and nearly upright. The one with a period close to 6.5 days, about two ninths of the month from new moon to new moon, is the kind chosen for a lunar station.', '系列の終わりに近い軌道は細長く、ほとんど直立しています。周期が約 6.5 日、つまり新月から新月までの 9 分の 2 に近いものが、月の周回拠点のために選ばれた種類です。')
        : v.k < 1 ? T(tx`Here the halo family branches off from a flat orbit around \(L_2\).`, tx`ここで、ハロー軌道の系列が \(L_2\) のまわりの平らな軌道から枝分かれします。`) : T(tx`There is nothing at \(L_2\) to orbit. The craft is held by the Earth, the Moon and the turning of the frame together.`, tx`\(L_2\) には何もありません。地球と月の引力と座標系の回転が合わさって、探査機をこの軌道に保っています。`));
      const tEnd = R.pts[R.pts.length - 1][0], at = (t) => { const P = R.pts; let a = 0, b = P.length - 1; while (b - a > 1) { const c = (a + b) >> 1; if (P[c][0] <= t) a = c; else b = c; } const f = clamp((t - P[a][0]) / (P[b][0] - P[a][0] || 1), 0, 1); return P[a].map((q, i) => q + (P[b][i] - q) * f); };
      const place = (t) => {
        const p = at(clamp(t, 0, tEnd)); st.f2.clear('over'); st.f2.dot(days(p[0]), thou(Math.hypot(p[1] - 1 + EM.m, p[2], p[3])), { c: 'hl', r: 6, layer: 'over' });
        if (mode && st.f1) { st.f1.clear('over'); st.f1.dot(...st.ang(p), { c: 'hl', r: 6, layer: 'over' }); } st.pose?.(p, mode);
      };
      const t0 = mode ? 0 : R.gate ?? 0, rate = mode ? 0.45 : 1.15;
      st.anim?.stop(); st.bar.replaceChildren();
      st.anim = L.animator(st.bar, (dt, t) => { if (t <= 0 && !st.played) { place(t0); return true; } st.played = true; if (mode) { place((t * rate) % tEnd); return true; } const q = Math.min(tEnd, t * rate); place(q); return q < tEnd; }, { autoplay: false, once: !mode, duration: mode ? undefined : tEnd / rate, initialT: 0, playLabel: mode ? T('Fly the orbit', '軌道を回る') : T('Fly the whole path', '全行程を飛ぶ') }); st.played = false;
      const phone = (ctx.host.clientWidth || 900) < 520, CAM = mode ? { p: [-4.0, -7.7, 1.7], t: [0.05, 0, -1.05] } : { p: phone ? [0.9, -9.4, 8.2] : [0.8, -7.9, 7.0], t: [0.05, -0.38, -0.1] };
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.92 : 0.82, maxH: 600, camera: CAM.p, target: CAM.t, fov: 43, scale: 3.6,
        label: T('3D view of the Earth, the Moon and the path of a craft. Drag to rotate.', '地球と月、探査機の軌道の 3D 図。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; st.S = S; S.space(); const TH = S.THREE;
          st.A = grp(S); st.B = grp(S); const moon = S.mat('#ffffff', { map: lunarMap(S), rough: 0.95, coat: 0 }), sph = new TH.SphereGeometry(1, 96, 48);
          { const e = S.earth(wide(-EM.m, 0), EM.RE * GW.s * GW.big, { add: false }); st.A.add(e); }
          for (const [g, p, r] of [[st.A, wide(1 - EM.m, 0), EM.RM * GW.s * GW.big], [st.B, close(1 - EM.m, 0), EM.RM * GW.h]]) { const q = put(S, g, sph, moon, p); q.rotation.x = PI / 2; q.scale.setScalar(r); }
          st.wallM = S.mat('#ffffff', { vertexColors: true, rough: 0.85, coat: 0.05, side: TH.DoubleSide }); st.wall = new TH.Mesh(new TH.BufferGeometry(), st.wallM); st.wall.receiveShadow = true; st.A.add(st.wall);
          const inA = (o) => { st.A.add(o); return o; }, inB = (o) => { st.B.add(o); return o; };
          st.shore = inA(S.lines([], { c: '#ff9a62', w: 2.4, opacity: 1, add: false })); st.pathA = inA(S.lines([], { c: '#63e0c8', w: 1.9, opacity: 0.9, add: false })); st.pathB = inB(S.tube([], { c: '#63e0c8', r: 0.028, glow: 0.35, add: false }));
          for (const i of [0, 1]) { const q = S.sphere(wide(EML[i][0], 0, 0.004), 0.035, { c: '#ff9a62', add: false }); inA(q); }
          inB(S.sphere(close(EML[1][0], 0), 0.06, { c: '#ff9a62', add: false }));
          // the plane of the Moon's orbit in the close view, with its line to the Earth
          { const seg = [], R1 = 0.16, c0 = 1.07; for (let i = -4; i <= 4; i++) { const q = (i * R1) / 4; seg.push([close(c0 - R1, q), close(c0 + R1, q)], [close(c0 + q, -R1), close(c0 + q, R1)]); } inB(S.lines(seg, { c: '#5e6f92', w: 1, opacity: 0.5, add: false })); inB(S.lines([[close(c0 - R1, 0), close(c0 + R1, 0)]], { c: '#a9b8d8', w: 1.8, opacity: 0.9, add: false })); }
          st.sight = inB(S.lines([], { c: '#7fb2ff', w: 1.5, opacity: 0.8, add: false }));
          st.lab = [[T('Earth', '地球'), wide(-EM.m, 0, 0.09), 0], [T('Moon', '月'), wide(1 - EM.m, 0, 0.05), 0], [Lname(0), wide(EML[0][0], 0, 0.03), 0], [Lname(1), wide(EML[1][0], 0, 0.03), 0], [T('Moon', '月'), close(1 - EM.m, 0, 0.008), 1], [Lname(1), close(EML[1][0], 0, 0.006), 1], [T('to the Earth', '地球へ'), close(0.905, 0, 0.004), 1]].map(([s, p, g]) => { const l = S.label(s, p, { small: s.length > 9 || g === 0, align: 'middle', c: '#ffffff' }); l.g = g; return l; });
          st.ship = probe(S); st.ship.scale.setScalar(0.085);
          st.gate = S.handle(wide(EML[0][0], 0, 0.02), { c: 'hl', r: 0.06, plane: [[0, 0, 1], wide(EML[0][0], 0, 0.02)], onDrag: (p) => { const W = door(st.dC) || 1; ctx.set('u', clamp(p.y / GW.s / W, -1, 1)); return null; } });
          st.pose = (p, md) => {
            const f = md ? close : wide, q = f(p[1], p[2], p[3]), sp = Math.hypot(p[4], p[5], p[6]) || 1; if (!md) q[2] += 0.03; st.ship.position.set(...q);
            const X = new TH.Vector3(p[4] / sp, p[5] / sp, p[6] / sp), Y = new TH.Vector3(0, 0, 1).cross(X); if (Y.lengthSq() < 1e-4) Y.set(0, 1, 0); Y.normalize(); const Z = X.clone().cross(Y); st.ship.quaternion.setFromRotationMatrix(new TH.Matrix4().makeBasis(X, Y, Z));
            if (md) st.sight.update([[q, close(0.905, p[2] * 0.75, p[3] * 0.75)]]); S.invalidate();
          };
        },
        update(S) {
          const TH = S.THREE; st.dC = v.dC; st.A.visible = !mode; st.B.visible = !!mode; st.lab.forEach((l) => l.show(l.g === mode));
          L.setText(st.cap1, mode === 0 ? T(tx`The Earth and the Moon in the frame that turns with them. The raised ground is where a craft of this energy cannot go, and its only gap is the door at \(L_1\). Drag the gold bead across the door. The Earth and the Moon are drawn 3 times too large, and the craft is a symbol.`, tx`一緒に回る座標系で見た地球と月です。盛り上がった部分は、このエネルギーの探査機が入れない領域で、唯一の切れ目が \(L_1\) の門です。金色の玉をドラッグして門の中を動かしてください。地球と月は実際の 3 倍の大きさで、探査機は記号として描いています。`)
            : T(tx`A halo orbit around \(L_2\), beyond the Moon, with the plane of the Moon’s orbit as a grid. The Moon and the orbit are to scale, the craft is not. The blue line runs toward the Earth.`, tx`月の向こう側にある \(L_2\) のまわりのハロー軌道です。格子は月の軌道面です。月と軌道の大きさは実際の比率で、探査機だけは拡大しています。青い線は地球の方向です。`));
          if (st.cam !== mode) { st.cam = mode; S.look(CAM.p, CAM.t, true); }
          st.gate.enable(!mode && v.dC > 0); st.ship.scale.setScalar(mode ? 0.11 : 0.07);
          if (mode) st.pathB.update(R.pts.filter((p, i) => i % 3 === 0).map((p) => close(p[1], p[2], p[3])));
          else {
            const seg = []; for (let i = 1; i < R.pts.length; i++) seg.push([wide(R.pts[i - 1][1], R.pts[i - 1][2], 0.004), wide(R.pts[i][1], R.pts[i][2], 0.004)]); st.pathA.update(seg);
            st.gate.at(wide(EML[0][0], v.u * door(v.dC), 0.012));
            if (st.wkey !== v.dC) {                          // forbidden ground: cells cut exactly at the zero-velocity curve, raised with U - E and flattened on top
              st.wkey = v.dC; const E = -(C1 - v.dC) / 2, Rm = 1.36, N = 190, pos = [], col = [], cA = new TH.Color('#2b3347'), cB = new TH.Color('#59647f'), g = (x, y) => Math.min(U(x, y, EM.m) - E, 0.08 * (Rm - Math.hypot(x, y)) / 0.02), H = (d) => 0.16 * (1 - Math.exp(-Math.max(0, d) / 0.02));
              const V = (p) => { const h = H(p[2]); pos.push(...wide(p[0], p[1]).slice(0, 2), h); const c = cA.clone().lerp(cB, h / 0.16); col.push(c.r, c.g, c.b); }, X = (i) => -Rm + (2 * Rm * i) / N, G = []; for (let i = 0; i <= N; i++) { G.push([]); for (let j = 0; j <= N; j++) G[i].push(g(X(i), X(j))); }
              for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
                const c = [[X(i), X(j), G[i][j]], [X(i + 1), X(j), G[i + 1][j]], [X(i + 1), X(j + 1), G[i + 1][j + 1]], [X(i), X(j + 1), G[i][j + 1]]]; if (c.every((p) => p[2] <= 0)) continue; const q = [];
                for (let k = 0; k < 4; k++) { const a = c[k], b = c[(k + 1) % 4]; if (a[2] > 0) q.push(a); if (a[2] > 0 !== b[2] > 0) { const s = a[2] / (a[2] - b[2]); q.push([a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, 0]); } }
                for (let k = 2; k < q.length; k++) { V(q[0]); V(q[k - 1]); V(q[k]); }
              }
              const geo = new TH.BufferGeometry(); geo.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new TH.Float32BufferAttribute(col, 3));
              { const nn = new Float32Array(pos.length), e = 1e-3; for (let i = 0; i < pos.length; i += 3) { const x = pos[i] / GW.s + GW.cx, y = pos[i + 1] / GW.s, a = -(H(g(x + e, y)) - H(g(x - e, y))) / (2 * e * GW.s), b = -(H(g(x, y + e)) - H(g(x, y - e))) / (2 * e * GW.s), l = Math.hypot(a, b, 1); nn[i] = a / l; nn[i + 1] = b / l; nn[i + 2] = 1 / l; } geo.setAttribute('normal', new TH.BufferAttribute(nn, 3)); }
              st.wall.geometry.dispose(); st.wall.geometry = geo; st.shore.update(contour((x, y) => U(x, y, EM.m) - E, -Rm, Rm, -Rm, Rm, 240, 240).filter((s) => Math.hypot(...s[0]) < Rm).map((s) => s.map((p) => wide(p[0], p[1], 0.003))));
            }
          }
          place(t0);
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          if (mode === 0) {
            L.setText(st.cap1, T('The Earth and the Moon seen from above, in the frame that turns with them. A craft of this energy cannot enter the shaded region.', '一緒に回る座標系で、地球と月を真上から見た図です。このエネルギーの探査機は、色のついた領域に入れません。'));
            const E = -(C1 - v.dC) / 2, f = L.fig(st.v3, { x: [-1.1, 1.35], y: [-1.1, 1.1], equal: true, axes: false, grid: false, maxH: 440 }); f.raster((x, y) => (U(x, y, EM.m) > E ? 0.5 : 0), { cmap: 'div', res: 4 }); f.line(R.pts.map((p) => [p[1], p[2]]), { c: 'c3', w: 1.2 }); f.dot(-EM.m, 0, { c: 'c1', r: 8, layer: 'main' }); f.dot(1 - EM.m, 0, { c: 'ink', r: 5, layer: 'main' }); st.pose = (p) => { f.clear('over'); f.dot(p[1], p[2], { c: 'hl', r: 6, layer: 'over' }); };
          } else {
            L.setText(st.cap1, T('The halo orbit from the side: the line from the Earth to the Moon runs across, and north is up. The Moon is to scale.', 'ハロー軌道を横から見た図です。横が地球と月を結ぶ線、上が北です。月は実際の比率です。'));
            const f = L.fig(st.v3, { x: [0.93, 1.24], y: [-0.22, 0.08], equal: true, maxH: 440, xlabel: tx`\(x\)`, ylabel: tx`\(z\)` }); f.line(R.pts.map((p) => [p[1], p[3]]), { c: 'c3', w: 2.2 }); f.circle(1 - EM.m, 0, EM.RM, { c: 'ink', fill: true, fo: 0.9 }); f.dot(EML[1][0], 0, { c: 'c2', r: 4, layer: 'main' }); f.text(EML[1][0], 0, Lname(1), { small: true, dy: -8, layer: 'main' }); st.pose = (p) => { f.clear('over'); f.dot(p[1], p[3], { c: 'hl', r: 6, layer: 'over' }); };
          }
          place(t0);
        },
      });
      if (!st.__v3 && !st.flat) place(t0);
    },
  };
})();
