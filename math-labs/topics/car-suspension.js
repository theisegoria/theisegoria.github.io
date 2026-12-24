'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * Quarter car: body mass ms on a spring ks and damper c above a wheel mass mu on a tyre of stiffness kt.
   *   ms zs'' = -ks (zs - zu) - c (zs' - zu'),   mu zu'' = ks (zs - zu) + c (zs' - zu') - kt (zu - zr)
   * Damping ratio zeta = c / (2 sqrt(ks ms)). Frequency response from the same equations with s = i omega.
   * Bump: half a sine wave of length LB and height h crossed at speed v.
   * Damper: oil forced through an orifice, dp = (rho / 2) (Ap v / (Cd a))^2, F = dp Ap, until a spring-loaded valve
   * blows off at Fb, beyond which the force rises gently and linearly.
   */
  const MU = 40, KT = 200000, LB = 0.5;
  const cOf = (ks, ms, z) => 2 * z * Math.sqrt(ks * ms);
  const rideHz = (ks, ms) => Math.sqrt(ks / ms) / TAU;
  const hopHz = (ks) => Math.sqrt((ks + KT) / MU) / TAU;
  function response(f, ks, ms, z) { const w = TAU * f, c = cOf(ks, ms, z), mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], div = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
    const A = [ks - ms * w * w, c * w], B = [ks + KT - MU * w * w, c * w], Cc = [ks, c * w], den = [mul(A, B)[0] - mul(Cc, Cc)[0], mul(A, B)[1] - mul(Cc, Cc)[1]], zs = div([KT * Cc[0], KT * Cc[1]], den), zu = div([KT * A[0], KT * A[1]], den);
    return { body: Math.hypot(zs[0], zs[1]), wheel: Math.hypot(zu[0], zu[1]), tyre: Math.hypot(zu[0] - 1, zu[1]) }; }
  function bumpSim(ks, ms, z, h, v, tEnd = 2.5, dt = 0.0005, t0 = 0.3) { const c = cOf(ks, ms, z), tr = []; let zs = 0, vs = 0, zu = 0, vu = 0, amax = 0, peak = 0, lift = 0, k = 0; const dur = LB / v;
    for (let t = 0; t <= tEnd; t += dt) { const zr = t > t0 && t < t0 + dur ? h * Math.sin((PI * (t - t0)) / dur) : 0, fs = -ks * (zs - zu) - c * (vs - vu), ft = -KT * (zu - zr), as = fs / ms, au = (-fs + ft) / MU; vs += as * dt; vu += au * dt; zs += vs * dt; zu += vu * dt; amax = Math.max(amax, Math.abs(as)); peak = Math.max(peak, zs); lift = Math.min(lift, zu - zr); if (k++ % 8 === 0) tr.push({ t, zr, zu, zs }); }
    let settle = 0; for (const q of tr) if (Math.abs(q.zs) > 0.05 * peak) settle = q.t; return { tr, amax, peak, settle: Math.max(0, settle - t0), lift, c, t0, dur }; }
  const RHO_OIL = 850;
  function damperForce(vel, pistonMm, orificeMm, Fb, slope = 600, rebound = 2) { const Ap = PI * (pistonMm / 2000) ** 2, a = PI * (orificeMm / 2000) ** 2, s = vel >= 0 ? 1 : rebound, av = Math.abs(vel), Fo = (RHO_OIL / 2) * ((Ap * av) / (0.7 * a)) ** 2 * Ap, lim = Fb, vb = Math.sqrt(lim / ((RHO_OIL / 2) * (Ap / (0.7 * a)) ** 2 * Ap)); const F = Fo <= lim ? Fo : lim + slope * (av - vb); return { F: s * F * Math.sign(vel || 1), vb, open: Fo > lim }; }
  const heatRise = (energy, oilKg = 0.3, steelKg = 1.5) => energy / (oilKg * 1900 + steelKg * 470);
  /* Strut linkage of a front corner (1 unit = 100 mm; x toward the middle of the car, z up, the body held still, origin at
   * the wheel's center at rest). The lower arm swings about P and carries the ball joint B; the strut tube is part of the
   * hub carrier and its axis must always pass through the top mount T; a tie rod of fixed length from I to O sets the steer.
   * strutPose(h) finds the hub carrier's exact place and turn when the wheel stands h above its rest height. */
  const LINK = (() => { const tau = (10 * PI) / 180, A = [1.3, 1.5], dir = [Math.sin(tau), Math.cos(tau)], s0 = 5.1, B = [0.42, -1.25], P = [3.45, -1.15], O = [0.72, 1.3, -0.42], I = [3.55, 1.42, -0.3], bx = B[0] - A[0], bz = B[1] - A[1];
    return { A, dir, B, P, O, I, s0, T: [A[0] + s0 * dir[0], A[1] + s0 * dir[1]], La: Math.hypot(B[0] - P[0], B[1] - P[1]), phi0: Math.asin((B[1] - P[1]) / Math.hypot(B[0] - P[0], B[1] - P[1])), Lt: Math.hypot(O[0] - I[0], O[1] - I[1], O[2] - I[2]), sB: bx * dir[0] + bz * dir[1], off: -(-bx * dir[1] + bz * dir[0]) }; })();
  function strutAt(phi) { const K = LINK, Bn = [K.P[0] - K.La * Math.cos(phi), 0, K.P[1] + K.La * Math.sin(phi)], wx = K.T[0] - Bn[0], wz = K.T[1] - Bn[2], len = Math.hypot(wx, wz), along = Math.sqrt(len * len - K.off * K.off), th = Math.atan2(wz, wx) - Math.atan2(K.off, along) - Math.atan2(K.dir[1], K.dir[0]), c = Math.cos(th), s = Math.sin(th), u = [wx / len, 0, wz / len];
    const mul = (a, b) => [0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => a[3 * i] * b[j] + a[3 * i + 1] * b[3 + j] + a[3 * i + 2] * b[6 + j])), tilt = [c, 0, -s, 0, 1, 0, s, 0, c], turn = (q) => { const k = Math.cos(q), e = Math.sin(q), v = 1 - k; return [k + u[0] * u[0] * v, -u[2] * e, u[0] * u[2] * v, u[2] * e, k, -u[0] * e, u[0] * u[2] * v, u[0] * e, k + u[2] * u[2] * v]; };
    const put = (R, p) => { const d = [p[0] - K.B[0], p[1], p[2] - K.B[1]]; return [0, 1, 2].map((i) => Bn[i] + R[3 * i] * d[0] + R[3 * i + 1] * d[1] + R[3 * i + 2] * d[2]); }, gap = (q) => { const o = put(mul(turn(q), tilt), K.O); return Math.hypot(o[0] - K.I[0], o[1] - K.I[1], o[2] - K.I[2]) - K.Lt; };
    let q0 = 0, q1 = 0.01, g0 = gap(0), g1 = gap(0.01); for (let k = 0; k < 12 && Math.abs(g1) > 1e-12 && g1 !== g0; k++) { const q2 = q1 - (g1 * (q1 - q0)) / (g1 - g0); q0 = q1; g0 = g1; q1 = q2; g1 = gap(q2); }
    const R = mul(turn(q1), tilt); return { phi, camber: th, steer: q1, R, C: put(R, [0, 0, 0]), B: Bn, O: put(R, K.O), sT: along + K.sB, put: (p) => put(R, p) }; }
  function strutPose(h) { let a = LINK.phi0, b = a + 0.02, fa = strutAt(a).C[2] - h, p = strutAt(b), fb = p.C[2] - h; for (let k = 0; k < 20 && Math.abs(fb) > 1e-12 && fb !== fa; k++) { const n = b - (fb * (b - a)) / (fb - fa); a = b; fa = fb; b = n; p = strutAt(b); fb = p.C[2] - h; } return p; }
  const M = { MU, KT, LB, cOf, rideHz, hopHz, response, bumpSim, damperForce, heatRise, LINK, strutPose };
  (window.LabModels = window.LabModels || {})['car-suspension'] = M;

  /* ================= 1. comfort against grip ================= */
  D['ride-frequency'] = {
    render(ctx, v) {
      const ks = v.ks * 1000, f1 = rideHz(ks, v.ms), f2 = hopHz(ks), lx = (f) => Math.log10(f), at = response(f1, ks, v.ms, v.z), at2 = response(f2, ks, v.ms, v.z);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`How much of the road's rise and fall reaches the body, against how fast the road is rising and falling. Below \(${fmt(f1, 1)}\) Hz the body simply follows the road. Near it the body bounces on its springs and moves more than the road does. Well above it the body sits still while the wheel does the moving, until the wheel's own bounce near \(${fmt(f2, 0)}\) Hz. The gray curves are a very soft and a very firm damper. Drag the gold point.`, tx`路面の上下動のうち、どれだけが車体に伝わるかを、路面の上下の速さに対して描いています。\(${fmt(f1, 1)}\) Hz より下では、車体は路面にそのまま従います。その付近では、車体がばねの上で弾み、路面より大きく動きます。それよりずっと上では、車輪だけが動いて車体は静止し、\(${fmt(f2, 0)}\) Hz 付近で車輪自身が弾みます。灰色の曲線は、非常に柔らかいダンパーと、非常に硬いダンパーの場合です。金色の点をドラッグしてください。`));
      const a = L.fig(c1, { x: [lx(0.3), lx(30)], y: [0, 7], aspect: 0.7, maxH: 350, xlabel: T('frequency (Hz)', '振動数（Hz）'), ylabel: T('body motion ÷ road motion', '車体の動き ÷ 路面の動き'), ticksX: [0.3, 1, 3, 10, 30].map((q) => [lx(q), String(q)]) });
      a.hline(1, { c: 'muted', dash: '4 4' }); [0.1, 0.8].forEach((z) => a.line(L.sample(lx(0.3), lx(30), 200, (q) => response(10 ** q, ks, v.ms, z).body), { c: 'muted', w: 1.3 })); a.line(L.sample(lx(0.3), lx(30), 240, (q) => response(10 ** q, ks, v.ms, v.z).body), { c: 'c1', w: 2.8 });
      a.handle(lx(f1), at.body, { c: 'hl', axis: 'y', bounds: [lx(0.3), lx(30), 1, 6], label: T('damping', '減衰'), onDrag: (x, y) => { let b = v.z, bd = 1e9; for (let z = 0.1; z <= 1.001; z += 0.05) { const d = Math.abs(response(f1, ks, v.ms, z).body - y); if (d < bd) { bd = d; b = z; } } ctx.set('z', Math.round(b * 20) / 20); } });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`How much the tire is squashed and released, for the same road. This is what grip depends on: a tire whose load keeps changing holds the road less well. A firm damper calms the wheel near \(${fmt(f2, 0)}\) Hz but loads the tire more everywhere between the two peaks, and a soft one does the opposite. No setting is best at every frequency.`, tx`同じ路面で、タイヤがどれだけ押しつぶされ、戻されるかを描いています。グリップは、これで決まります。荷重が変わり続けるタイヤは、路面をうまくつかめません。硬いダンパーは、\(${fmt(f2, 0)}\) Hz 付近で車輪を落ち着かせますが、二つの山の間では、どこでもタイヤの荷重変動を増やします。柔らかいダンパーは、その逆です。すべての振動数で最良となる設定はありません。`));
      const b = L.fig(c2, { x: [lx(0.3), lx(30)], y: [0, 7], aspect: 0.7, maxH: 350, xlabel: T('frequency (Hz)', '振動数（Hz）'), ylabel: T('tire squash ÷ road motion', 'タイヤのつぶれ ÷ 路面の動き'), ticksX: [0.3, 1, 3, 10, 30].map((q) => [lx(q), String(q)]) });
      [0.1, 0.8].forEach((z) => b.line(L.sample(lx(0.3), lx(30), 200, (q) => response(10 ** q, ks, v.ms, z).tyre), { c: 'muted', w: 1.3 })); b.line(L.sample(lx(0.3), lx(30), 240, (q) => response(10 ** q, ks, v.ms, v.z).tyre), { c: 'c2', w: 2.8 });
      L.legend(ctx.host, [{ c: 'c1', label: T('body, this damper', '車体、このダンパー') }, { c: 'c2', label: T('tire, this damper', 'タイヤ、このダンパー') }, { c: 'muted', label: T('damping ratio 0.1 and 0.8', '減衰比 0.1 と 0.8') }]);
      ctx.readout([
        { k: T('body bounces at', '車体が弾む振動数'), v: tx`\(${fmt(f1, 2)}\ \mathrm{Hz}\)`, tone: 'key' },
        { k: T('wheel hops at', '車輪が弾む振動数'), v: tx`\(${fmt(f2, 1)}\ \mathrm{Hz}\)` },
        { k: T('damper', 'ダンパー'), v: tx`\(${fmt(cOf(ks, v.ms, v.z), 0)}\ \mathrm{N\,s/m}\)` },
        { k: T('body moves at its bounce', '弾む振動数での車体の動き'), v: tx`\(\times${fmt(at.body, 2)}\)`, tone: at.body > 2.5 ? 'warn' : 'good' },
        { k: T('tire squash at wheel hop', '車輪が弾む振動数でのタイヤのつぶれ'), v: tx`\(\times${fmt(at2.tyre, 2)}\)`, tone: at2.tyre > 2.5 ? 'warn' : 'good' },
        { k: T('the body sags on its spring by', '車体の重さによるばねの縮み'), v: tx`\(${fmt((v.ms * 9.81) / ks * 1000, 0)}\ \mathrm{mm}\)` },
      ], T('People are most comfortable when the body bounces at 1 to 1.5 Hz, the rhythm of walking. Road cars are sprung for that and damped at a ratio of about 0.3.', '人が最も快適に感じるのは、車体が 1 Hz から 1.5 Hz、つまり歩く調子で弾むときです。乗用車は、それに合わせてばねを選び、減衰比は約 0.3 にします。'));
    },
  };

  /* ================= 2. over a bump (3D) ================= */
  // A front corner with a MacPherson strut, 1 unit = 100 mm, x toward the middle of the car, the car travels toward -y.
  // 205/55 R16 tire on an alloy rim, 280 mm ventilated disc, and a spring whose real size gives the model's 25 kN/m:
  // k = G d^4 / (8 D^3 n) with d = 12.5 mm wire, D = 130 mm coil and n = 4.39 working turns.
  const TIRE = 3.16, Z0 = TIRE - 0.19, SPRING = { d: 0.125, D: 1.3, n: 4.39, end: 0.75 };
  /* ---------------- solids ----------------
   * A small modeler for machined, cast and pressed parts. Every solid is a triangle list whose normals are smoothed only
   * across edges flatter than a crease angle, so a turned face stays round and a machined edge stays an edge. Solids that
   * share a material and move together are merged into one mesh. */
  const solids = (S) => {
    const TH = S.THREE, V2 = (p) => new TH.Vector2(p[0], p[1]), V3 = (p) => new TH.Vector3(p[0], p[1], p[2]);
    const fromTri = (pos) => { const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.BufferAttribute(new Float32Array(pos), 3)); return g; };
    const crease = (geo, deg = 32) => {
      const g = geo.index ? geo.toNonIndexed() : geo, P = g.attributes.position.array, n = P.length / 3, fn = new Float32Array(n), un = new Float32Array(n), N = new Float32Array(3 * n), next = new Int32Array(n).fill(-1), head = new Map(), c0 = Math.cos((deg * Math.PI) / 180), key = new Int32Array(n);
      for (let t = 0; t < n / 3; t++) { const a = 9 * t, ux = P[a + 3] - P[a], uy = P[a + 4] - P[a + 1], uz = P[a + 5] - P[a + 2], vx = P[a + 6] - P[a], vy = P[a + 7] - P[a + 1], vz = P[a + 8] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z) || 1; fn[3 * t] = x; fn[3 * t + 1] = y; fn[3 * t + 2] = z; un[3 * t] = x / l; un[3 * t + 1] = y / l; un[3 * t + 2] = z / l; }
      for (let i = 0; i < n; i++) { const k = (Math.round(P[3 * i] * 5000) * 73856093) ^ (Math.round(P[3 * i + 1] * 5000) * 19349663) ^ (Math.round(P[3 * i + 2] * 5000) * 83492791); key[i] = k; const h = head.get(k); if (h !== undefined) next[i] = h; head.set(k, i); }
      for (let i = 0; i < n; i++) { const t = 3 * ((i / 3) | 0); let x = 0, y = 0, z = 0; for (let j = head.get(key[i]); j >= 0; j = next[j]) { const s = 3 * ((j / 3) | 0); if (un[s] * un[t] + un[s + 1] * un[t + 1] + un[s + 2] * un[t + 2] < c0 || Math.abs(P[3 * j] - P[3 * i]) + Math.abs(P[3 * j + 1] - P[3 * i + 1]) + Math.abs(P[3 * j + 2] - P[3 * i + 2]) > 1e-3) continue; x += fn[s]; y += fn[s + 1]; z += fn[s + 2]; } const l = Math.hypot(x, y, z); if (l > 1e-12) { N[3 * i] = x / l; N[3 * i + 1] = y / l; N[3 * i + 2] = z / l; } else { N[3 * i] = un[t]; N[3 * i + 1] = un[t + 1]; N[3 * i + 2] = un[t + 2]; } }
      const out = new TH.BufferGeometry(); out.setAttribute('position', new TH.BufferAttribute(P, 3)); out.setAttribute('normal', new TH.BufferAttribute(N, 3)); return out;
    };
    const quad = (o, a, b, c, d) => { o.push(...a, ...b, ...c, ...a, ...c, ...d); };
    // rings of equal length joined in turn; o.caps closes the ends, o.open leaves each ring open
    const loft = (rings, o = {}) => { const out = [], m = rings[0].length, w = o.open ? m - 1 : m; for (let i = 0; i + 1 < rings.length; i++) for (let j = 0; j < w; j++) { const k = (j + 1) % m; quad(out, rings[i][j], rings[i + 1][j], rings[i + 1][k], rings[i][k]); } if (o.caps) for (const [r, f] of [[rings[0], 0], [rings[rings.length - 1], 1]]) { const c = [0, 1, 2].map((q) => r.reduce((s, p) => s + p[q], 0) / m); for (let j = 0; j < m; j++) { const a = r[j], b = r[(j + 1) % m]; out.push(...c, ...(f ? a : b), ...(f ? b : a)); } } return crease(fromTri(out), o.crease); };
    // a profile [[x, r], ...] turned about the x axis from a0 to a1, angle 0 along +z and rising toward +y
    const turn = (prof, o = {}) => { const a0 = o.a0 ?? 0, a1 = o.a1 ?? 2 * Math.PI, k = o.seg ?? 64, out = [], at = (p, j) => { const a = a0 + ((a1 - a0) * (j % (a1 - a0 > 6.283 ? k : k + 1))) / k; return [p[0], p[1] * Math.sin(a), p[1] * Math.cos(a)]; }; for (let i = 0; i + 1 < prof.length; i++) for (let j = 0; j < k; j++) { const a = at(prof[i], j), b = at(prof[i + 1], j), c = at(prof[i + 1], j + 1), d = at(prof[i], j + 1); if (prof[i + 1][1] > 1e-7) out.push(...a, ...b, ...c); if (prof[i][1] > 1e-7) out.push(...a, ...c, ...d); } return crease(fromTri(out), o.crease); };
    // the flat face a cut leaves on a turned part: the closed profile laid in the half plane at angle a
    const face = (prof, a) => { const v = prof.map(V2), out = []; for (const [i, j, k] of TH.ShapeUtils.triangulateShape(v, [])) for (const q of [i, j, k]) out.push(prof[q][0], prof[q][1] * Math.sin(a), prof[q][1] * Math.cos(a)); return crease(fromTri(out)); };
    const round = (pts, r) => { const n = pts.length, sh = new TH.Shape(); pts.forEach((p, i) => { const a = V2(pts[(i + n - 1) % n]), b = V2(p), c = V2(pts[(i + 1) % n]), q = Math.min(p[2] ?? r, 0.49 * a.distanceTo(b), 0.49 * b.distanceTo(c)), s = b.clone().add(a.sub(b).setLength(q)), e = b.clone().add(c.sub(b).setLength(q)); if (i) sh.lineTo(s.x, s.y); else sh.moveTo(s.x, s.y); if (q > 1e-5) sh.quadraticCurveTo(b.x, b.y, e.x, e.y); }); sh.closePath(); return sh; };
    // a flat outline (list of points, corner radius r, or a Shape) pushed to thickness d along z, centered, with beveled edges
    const plate = (pts, d, o = {}) => { const sh = Array.isArray(pts) ? round(pts, o.r ?? 0) : pts, b = o.bevel ?? 0.02; (o.holes || []).forEach((h) => { if (h.length === 3 && !Array.isArray(h[0])) { const p = new TH.Path(); p.absarc(h[0], h[1], h[2], 0, 2 * Math.PI, true); sh.holes.push(p); } else sh.holes.push(round(h, o.hr ?? 0.1)); }); return crease(new TH.ExtrudeGeometry(sh, { depth: Math.max(1e-4, d - 2 * b), bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: o.bs ?? 2, curveSegments: o.cs ?? 10 }).translate(0, 0, -d / 2 + b), o.crease ?? 38); };
    const block = (w, d, h, r = 0.06, b = 0.03) => plate([[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]], h, { r, bevel: b });
    // a bar or hose through points; r is a number, or a function of the fraction along it that may give two half-widths; o.p > 2 squares the section off
    const bar = (pts, r, o = {}) => { const c = new TH.CatmullRomCurve3(pts.map(V3), !!o.closed, 'centripetal'), n = o.n ?? pts.length * 10, m = o.k ?? 16, F = c.computeFrenetFrames(n, !!o.closed), R = typeof r === 'function' ? r : () => r, e = 2 / (o.p ?? 2), pw = (t) => Math.sign(t) * Math.abs(t) ** e, rings = []; for (let i = 0; i <= n; i++) { const p = c.getPointAt(i / n), q = R(i / n), ry = q[1] ?? q, rx = q[0] ?? q; rings.push(Array.from({ length: m }, (_, j) => { const a = (2 * Math.PI * (j + 0.5)) / m, x = rx * pw(Math.cos(a)), y = ry * pw(Math.sin(a)); return [p.x + x * F.normals[i].x + y * F.binormals[i].x, p.y + x * F.normals[i].y + y * F.binormals[i].y, p.z + x * F.normals[i].z + y * F.binormals[i].z]; })); } return loft(rings, { caps: !o.closed, crease: o.crease ?? 50 }); };
    const hex = (r, h, o = {}) => { const a = turn([[0, 0], [0, r * 1.18], [h * 0.12, r * 1.18], [h * 0.12, r]], { seg: 28, crease: 20 }), b = turn([[h * 0.12, r], [h * 0.86, r], [h, r * 0.84], [h, 0]], { seg: 6, crease: 20 }); return merge(o.stud ? [a, b, turn([[h, r * 0.5], [h + o.stud, r * 0.5], [h + o.stud + 0.03, r * 0.42], [h + o.stud + 0.03, 0]], { seg: 18, crease: 20 })] : [a, b]); };
    // moved copy: p position, r Euler angles (applied x, then y, then z), s scale, or m a Matrix4
    const at = (g, o = {}) => { const M = o.m ? o.m.clone() : new TH.Matrix4().compose(V3(o.p ?? [0, 0, 0]), new TH.Quaternion().setFromEuler(new TH.Euler(...(o.r ?? [0, 0, 0]), 'ZYX')), typeof o.s === 'number' ? new TH.Vector3(o.s, o.s, o.s) : V3(o.s ?? [1, 1, 1])); const h = g.clone().applyMatrix4(M); if (M.determinant() < 0) for (const q of [h.attributes.position.array, h.attributes.normal.array]) for (let i = 0; i < q.length; i += 9) for (let k = 0; k < 3; k++) { const t = q[i + 3 + k]; q[i + 3 + k] = q[i + 6 + k]; q[i + 6 + k] = t; } return h; };
    // the frame whose x axis runs from a toward b (z axis kept as near `up` as it can be), as a Matrix4
    const along = (a, b, up = [0, 0, 1]) => { const x = V3(b).sub(V3(a)).normalize(), z = V3(up); z.addScaledVector(x, -z.dot(x)); if (z.lengthSq() < 1e-9) z.set(0, 1, 0).addScaledVector(x, -x.y); z.normalize(); return new TH.Matrix4().makeBasis(x, z.clone().cross(x), z).setPosition(V3(a)); };
    const merge = (list) => { const l = list.flat(9).filter(Boolean), n = l.reduce((s, g) => s + g.attributes.position.count, 0), P = new Float32Array(3 * n), N = new Float32Array(3 * n); let k = 0; for (const g of l) { P.set(g.attributes.position.array, k); N.set(g.attributes.normal.array, k); k += g.attributes.position.array.length; } const out = new TH.BufferGeometry(); out.setAttribute('position', new TH.BufferAttribute(P, 3)); out.setAttribute('normal', new TH.BufferAttribute(N, 3)); return out; };
    const mesh = (list, mat, parent, o = {}) => { const m = new TH.Mesh(Array.isArray(list) ? merge(list) : list, mat); m.castShadow = o.cast ?? true; m.receiveShadow = o.receive ?? true; parent?.add(m); return m; };
    const spin = (k, f) => Array.from({ length: k }, (_, i) => f((2 * Math.PI * i) / k, i));
    // points on the picture plane of a view: u and v run from the target, in units of half the frame's height
    const plane = (cam, tgt, fov) => { const d = V3(tgt).sub(V3(cam)), r = d.clone().cross(new TH.Vector3(0, 0, 1)).normalize(), u = r.clone().cross(d).normalize(), h = d.length() * Math.tan((fov * Math.PI) / 360); return (a, b) => V3(tgt).addScaledVector(r, a * h).addScaledVector(u, b * h).toArray(); };
    return { plane, crease, loft, turn, face, round, plate, block, bar, hex, at, along, merge, mesh, spin, fromTri, V3 };
  };
  function buildCorner(S) {
    const TH = S.THREE, G3 = solids(S), { turn, face, plate, block, bar, hex, at, along, mesh, spin, V3 } = G3, W = LINK;
    const root = new TH.Group(), body = new TH.Group(), hub = new TH.Group(), arm = new TH.Group(), strut = new TH.Group(), rodG = new TH.Group(), wheel = new TH.Group();
    root.add(body); body.add(hub, arm); hub.add(strut, wheel); strut.add(rodG); hub.matrixAutoUpdate = false;
    const cast = S.mat('#74777b', { metal: 0.85, rough: 0.58, coat: 0 }), alloy = S.mat('#c9cdd2', { metal: 0.9, rough: 0.32, coat: 0.6 }), forged = S.mat('#b4b8bc', { metal: 0.95, rough: 0.44, coat: 0 }), iron = S.mat('#a9adb2', { metal: 0.95, rough: 0.3, coat: 0 }), rust = S.mat('#6d6660', { metal: 0.75, rough: 0.62, coat: 0 });
    const black = S.mat('#2d3035', { metal: 0.35, rough: 0.4, coat: 0.6 }), rubber = S.mat('#2a2b2d', { rough: 0.72, coat: 0 }), chrome = S.mat('#e9ecef', { metal: 1, rough: 0.07, coat: 0 }), zinc = S.mat('#c3bda6', { metal: 0.9, rough: 0.36, coat: 0 }), foam = S.mat('#d9cfa8', { rough: 0.85, coat: 0 }), red = S.mat('#b5342a', { metal: 0.25, rough: 0.34, coat: 0.9 });
    const paint = S.mat('#33589b', { metal: 0.45, rough: 0.34, coat: 1, coatRough: 0.06 }), cut = S.mat('#c0563f', { rough: 0.6, coat: 0.1 });

    /* ---- wheel: rim and disc turn, the tire is drawn by the animation because the road presses it flat ---- */
    { const barrel = [[0.92, 2.17], [0.94, 2.1], [0.87, 2.05], [0.8, 2.02], [0.6, 1.99], [0.44, 1.8], [0.1, 1.78], [-0.3, 1.9], [-0.66, 1.98], [-0.82, 2.02], [-0.88, 2.06], [-0.95, 2.1], [-0.93, 2.17], [-0.84, 2.13], [-0.77, 2.07], [-0.56, 2.05], [-0.28, 1.97], [0.1, 1.85], [0.42, 1.87], [0.58, 2.05], [0.78, 2.08], [0.84, 2.13], [0.92, 2.17]];
      const spokes = spin(5, (a) => [-1, 1].map((q) => at(bar([[-0.6, 0, 0.3], [-0.7, q * 0.1, 0.8], [-0.8, q * 0.2, 1.4], [-0.79, q * 0.32, 1.99]], (u) => [0.19 - 0.03 * u, 0.13 + 0.05 * (u - 0.45) ** 2], { n: 18, k: 20, p: 3.4 }), { r: [a + q * 0.1, 0, 0] })));
      mesh([turn(barrel, { seg: 96, crease: 40 }), spokes, turn([[-0.45, 0.35], [-0.45, 0.76], [-0.55, 0.8], [-0.74, 0.68], [-0.78, 0.62], [-0.78, 0.33], [-0.84, 0.3], [-0.86, 0.22], [-0.87, 0]], { seg: 48 })], alloy, wheel);
      mesh(spin(5, (a) => at(hex(0.1, 0.12), { p: [-0.77, 0.5 * Math.sin(a + 0.63), 0.5 * Math.cos(a + 0.63)], r: [0, PI, 0] })), zinc, wheel);
      const vane = at(block(0.09, 0.05, 0.52, 0.02, 0.01), { p: [0.04, 0, 1.13] });
      mesh([turn([[-0.07, 0.86], [-0.07, 1.4], [0, 1.4], [0, 0.86], [-0.07, 0.86]], { seg: 96 }), turn([[0.08, 0.86], [0.08, 1.4], [0.15, 1.4], [0.15, 0.86], [0.08, 0.86]], { seg: 96 })], iron, wheel);
      mesh([spin(36, (a) => at(vane, { r: [a, 0, 0] })), turn([[-0.45, 0.33], [-0.45, 0.72], [-0.42, 0.77], [-0.07, 0.8], [-0.0, 0.88], [-0.0, 0.8], [-0.05, 0.73], [-0.38, 0.7], [-0.38, 0.33]], { seg: 64 })], rust, wheel);
      mesh([turn([[-0.38, 0.3], [-0.38, 0.68], [-0.27, 0.68], [-0.22, 0.42], [-0.16, 0.42], [-0.16, 0.1]], { seg: 48 }), spin(5, (a) => at(hex(0.1, 0.1), { p: [-0.27, 0.54 * Math.sin(a), 0.54 * Math.cos(a)] }))], zinc, wheel); }

    /* ---- knuckle: bearing barrel, neck to the strut, neck to the ball joint, steering arm, caliper lugs ---- */
    const [Ax, Az] = W.A, [Bx, Bz] = W.B, O = W.O;
    mesh([turn([[-0.17, 0.2], [-0.17, 0.5], [0.12, 0.5], [0.16, 0.62], [0.56, 0.62], [0.66, 0.54], [0.72, 0.42], [0.72, 0.2]], { seg: 56 }),
      bar([[0.4, 0, 0.35], [0.5, 0, 0.7], [0.68, 0, 1.0], [0.76, 0, 1.35]], (u) => [0.2 + 0.06 * (1 - u), 0.42 - 0.2 * u], { n: 20, k: 20 }), at(plate([[0.44, 0.92], [1.0, 0.92], [1.08, 1.78], [0.6, 1.78]], 0.32, { r: 0.12, bevel: 0.04 }), { r: [PI / 2, 0, 0] }),
      bar([[0.38, 0, -0.3], [0.44, 0, -0.65], [0.42, 0, -0.98]], (u) => [0.2 - 0.04 * u, 0.36 - 0.12 * u], { n: 14, k: 18 }), at(turn([[-0.2, 0.0], [-0.2, 0.2], [-0.16, 0.24], [0.14, 0.24], [0.18, 0.2], [0.18, 0]], { seg: 28 }), { p: [Bx, 0, Bz + 0.32], r: [0, -PI / 2, 0] }),
      bar([[0.4, 0.3, -0.12], [0.52, 0.8, -0.24], [O[0], O[1], O[2] + 0.12]], (u) => [0.24 - 0.09 * u, 0.17 - 0.05 * u], { n: 18, k: 16 }), at(turn([[-0.14, 0], [-0.14, 0.17], [0.12, 0.17], [0.12, 0]], { seg: 24 }), { p: [O[0], O[1], O[2] + 0.14], r: [0, -PI / 2, 0] }),
      [0.62, -0.55].map((z) => bar([[0.4, -0.35, z * 0.45], [0.46, -0.72, z * 0.85], [0.44, -1.02, z]], (u) => [0.15, 0.17 - 0.03 * u], { n: 14, k: 14 }))], cast, hub);
    mesh([turn([[0.7, 0.4], [0.74, 0.41], [0.86, 0.36], [0.92, 0.2], [0.93, 0]], { seg: 40 }), [[0.7, 1.12], [0.82, 1.58]].map(([x, z]) => [at(hex(0.115, 0.1), { p: [x, -0.23, z], r: [0, 0, -PI / 2] }), at(hex(0.115, 0.1, { stud: 0.1 }), { p: [x, 0.23, z], r: [0, 0, PI / 2] })])], zinc, hub);
    // rubber boots of the ball joint and the tie rod end
    mesh([at(turn([[0.0, 0.19], [0.05, 0.22], [0.1, 0.19], [0.17, 0.12], [0.17, 0.05]], { seg: 28, crease: 60 }), { p: [Bx, 0, Bz], r: [0, -PI / 2, 0] }), at(turn([[-0.12, 0.05], [-0.12, 0.13], [-0.05, 0.16], [0, 0.13], [0.02, 0.05]], { seg: 24, crease: 60 }), { p: O, r: [0, -PI / 2, 0] })], rubber, hub);

    /* ---- brake caliper, sliding on two pins, at the front of the disc ---- */
    { const ca = 1.5 * PI + 0.05, solid = (prof, h) => [turn(prof, { a0: ca - h, a1: ca + h, seg: 20 }), face(prof, ca - h), face(prof, ca + h)], P = (a, r, x) => [x, r * Math.sin(ca + a), r * Math.cos(ca + a)];
      const C = [[-0.36, 0.92], [-0.38, 1.5], [-0.32, 1.62], [0.36, 1.64], [0.52, 1.5], [0.52, 0.8], [0.27, 0.8], [0.27, 1.45], [-0.17, 1.46], [-0.17, 0.92], [-0.36, 0.92]];
      mesh([solid(C, 0.42), at(turn([[0.4, 0.42], [0.78, 0.4], [0.84, 0.34], [0.86, 0]], { seg: 40 }), { p: P(0, 1.14, 0) }), [-0.62, 0.62].map((a) => at(block(0.16, 0.34, 0.34, 0.1, 0.03), { p: P(a, 1.28, 0.55), r: [-(ca + a), 0, 0] })), [-0.52, 0.52].map((a) => at(block(0.16, 0.5, 0.3, 0.06, 0.03), { p: P(a, 1.28, 0.5), r: [-(ca + a), 0, 0] }))], alloy, hub);
      mesh([solid([[0.16, 0.9], [0.16, 1.39], [0.25, 1.39], [0.25, 0.9], [0.16, 0.9]], 0.46), solid([[-0.16, 0.9], [-0.16, 1.39], [-0.08, 1.39], [-0.08, 0.9], [-0.16, 0.9]], 0.46)], rust, hub);
      mesh([-0.62, 0.62].map((a) => at(turn([[0.2, 0.08], [0.22, 0.12], [0.26, 0.09], [0.3, 0.12], [0.34, 0.09], [0.38, 0.12], [0.42, 0.09], [0.47, 0.1]], { seg: 20, crease: 60 }), { p: P(a, 1.28, 0) })), rubber, hub);
      mesh([[-0.62, 0.62].map((a) => at(hex(0.095, 0.1), { p: P(a, 1.28, 0.63) })), at(hex(0.09, 0.1), { p: P(0.12, 1.3, 0.83) })], zinc, hub);
      hub.userData.hoseEnd = P(0.12, 1.3, 0.93); }

    /* ---- strut, built along its own axis: x runs up the rod from the point A of the linkage ---- */
    strut.matrixAutoUpdate = false; strut.matrix.copy(along([Ax, 0, Az], [Ax + W.dir[0], 0, Az + W.dir[1]], [0, 1, 0]));
    mesh([turn([[-0.62, 0], [-0.62, 0.2], [-0.56, 0.255], [2.34, 0.255], [2.36, 0.275], [2.5, 0.275], [2.54, 0.24], [2.54, 0.12]], { seg: 48 }), turn([[1.9, 0.256], [1.93, 0.34], [2.0, 0.62], [2.1, 0.86], [2.16, 0.87], [2.14, 0.83], [2.05, 0.6], [1.99, 0.32], [1.96, 0.256]], { seg: 64 }), turn([[-0.6, 0.256], [-0.6, 0.3], [0.42, 0.3], [0.42, 0.256]], { seg: 48 })], black, strut);
    mesh([-0.2, 0.2].map((y) => at(plate([[0.5, 0.88], [1.34, 0.88], [1.5, 1.88], [0.62, 1.88]], 0.06, { r: 0.1, bevel: 0.015 }), { p: [0, y, 0], r: [PI / 2, 0, 0] })), black, hub);
    const rod = mesh(turn([[0, 0.11], [1, 0.11]], { seg: 32 }), chrome, strut);
    mesh(turn([[-0.86, 0.12], [-0.85, 0.21], [-0.74, 0.24], [-0.68, 0.18], [-0.6, 0.25], [-0.52, 0.19], [-0.46, 0.26], [-0.36, 0.26]], { seg: 32, crease: 60 }), foam, rodG);
    mesh(turn([[-0.4, 0.26], [-0.4, 0.78], [-0.34, 0.86], [-0.3, 0.86], [-0.33, 0.76], [-0.34, 0.6], [-0.24, 0.52], [-0.2, 0.2]], { seg: 64 }), black, rodG);
    const spring = new TH.Mesh(new TH.BufferGeometry(), red); spring.castShadow = spring.receiveShadow = true; strut.add(spring);
    { const nu = 230, m = 12, turns = SPRING.n + 2 * SPRING.end, r = SPRING.d / 2, R = SPRING.D / 2, pos = new Float32Array((nu + 1) * m * 3), nor = new Float32Array(pos.length), ix = []; for (let i = 0; i < nu; i++) for (let j = 0; j < m; j++) { const a = i * m + j, b = i * m + ((j + 1) % m); ix.push(a, b, a + m, b, b + m, a + m); }
      const g = spring.geometry; g.setAttribute('position', new TH.BufferAttribute(pos, 3)); g.setAttribute('normal', new TH.BufferAttribute(nor, 3)); g.setIndex(ix); spring.frustumCulled = false;
      // the end coils lie flat against the seats; the working coils share whatever length is left
      spring.userData.fit = (x0, x1) => { const len = x1 - x0 - 2 * r, act = (len - 2 * SPRING.end * SPRING.d) / SPRING.n; for (let i = 0; i <= nu; i++) { const u = (turns * i) / nu, a = u * TAU, x = x0 + r + (u < SPRING.end ? u * SPRING.d : u > turns - SPRING.end ? len - (turns - u) * SPRING.d : SPRING.end * SPRING.d + (u - SPRING.end) * act), c = Math.cos(a), s = Math.sin(a); for (let j = 0; j < m; j++) { const q = (TAU * j) / m, cq = Math.cos(q), sq = Math.sin(q), k = 3 * (i * m + j); pos[k] = x + r * sq; pos[k + 1] = (R + r * cq) * s; pos[k + 2] = (R + r * cq) * c; nor[k] = sq; nor[k + 1] = cq * s; nor[k + 2] = cq * c; } } g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; }; }

    /* ---- lower arm: a forged wishbone turning in two rubber bushes on the subframe ---- */
    arm.position.set(W.P[0], 0, W.P[1]); { const La = W.La, ys = [-0.75, 1.55];
      const out = [[-La - 0.28, -0.2], [-La + 0.05, -0.36], [-1.5, -0.62, 0.8], [-0.35, -0.98], [0.25, -1.0], [0.25, -0.5], [-0.35, -0.42], [-0.62, 0.35, 0.5], [-0.3, 1.25], [0.25, 1.3], [0.25, 1.8], [-0.4, 1.82], [-1.35, 0.78, 1], [-La + 0.1, 0.36], [-La - 0.28, 0.2]], holes = [[[-2.55, -0.16], [-1.45, -0.42], [-1.0, -0.3], [-1.2, 0.0], [-2.5, 0.12]], [[-1.95, 0.2], [-1.12, 0.12], [-0.92, 0.42], [-1.0, 0.78]]];
      mesh([plate(out, 0.34, { r: 0.16, bevel: 0.05, holes, hr: 0.12, bs: 3 }), plate([[-2.7, -0.3], [-1.3, -0.55], [-0.8, -0.4], [-0.8, 0.9], [-1.1, 0.95], [-2.7, 0.25]], 0.1, { r: 0.2, bevel: 0 }), at(turn([[-0.2, 0], [-0.2, 0.25], [-0.14, 0.3], [0.14, 0.3], [0.18, 0.25], [0.18, 0.18], [0.1, 0.17]], { seg: 36 }), { p: [-La, 0, 0], r: [0, -PI / 2, 0] }), ys.map((y) => at(turn([[-0.25, 0.24], [-0.25, 0.33], [0.25, 0.33], [0.25, 0.24], [-0.25, 0.24]], { seg: 40 }), { p: [0, y, 0], r: [0, 0, PI / 2] }))], forged, arm);
      mesh(ys.map((y) => at(turn([[-0.27, 0.12], [-0.27, 0.22], [-0.22, 0.24], [0.22, 0.24], [0.27, 0.22], [0.27, 0.12]], { seg: 32 }), { p: [0, y, 0], r: [0, 0, PI / 2] })), rubber, arm);
      mesh(ys.map((y) => [at(turn([[-0.3, 0], [-0.3, 0.12], [0.3, 0.12], [0.3, 0]], { seg: 24 }), { p: [0, y, 0], r: [0, 0, PI / 2] }), at(hex(0.13, 0.12), { p: [0, y - 0.37, 0], r: [0, 0, -PI / 2] }), at(hex(0.13, 0.12, { stud: 0.08 }), { p: [0, y + 0.37, 0], r: [0, 0, PI / 2] })]), zinc, arm); }

    /* ---- subframe and steering rack, fixed to the body and cut off toward the middle of the car ---- */
    { const [px, pz] = W.P, I = W.I, ears = [-0.75, 1.55].flatMap((y) => [y - 0.335, y + 0.335]);
      const long = (pts, y0, y1, o) => at(plate(pts, y1 - y0, { bevel: 0, r: 0.1, ...o }), { p: [0, (y0 + y1) / 2, 0], r: [PI / 2, 0, 0] });
      mesh([at(plate([[-0.55, -1.16], [0.95, -1.16], [0.95, 0.55], [0.75, 1.96], [-0.35, 1.96], [-0.55, 0.9]], 0.62, { r: 0.24, bevel: 0.09, bs: 4 }), { p: [4.35, 0, -1.15] }), ears.map((y) => at(plate([[px - 0.34, pz - 0.22], [px - 0.34, pz + 0.22], [px - 0.1, pz + 0.36], [4.0, pz + 0.38], [4.0, pz - 0.38], [px - 0.1, pz - 0.36]], 0.07, { r: 0.16, bevel: 0.015 }), { p: [0, y, 0], r: [PI / 2, 0, 0] })), bar([[3.95, 1.6, -0.85], [3.75, 1.6, 0.3], [3.68, 1.6, 1.94]], (u) => [0.42 - 0.1 * u, 0.3], { n: 20, k: 24 })], black, body);
      { const f = (e, r) => [[-0.94 + e, -0.3 + e], [0.33 - e, -0.3 + e], [0.33 - e, 0.3 - e], [-0.94 + e, 0.3 - e]].map((q) => [...q, r]), m5 = { p: [5.305, 0, -1.15], r: [PI / 2, 0, PI / 2] }; mesh(at(plate(f(0, 0.1), 0.02, { bevel: 0, holes: [f(0.075, 0.06)] }), m5), cut, body, { cast: false }); mesh(at(plate(f(0.07, 0.06), 0.01, { bevel: 0 }), m5), S.mat('#141518', { rough: 0.95, coat: 0 }), body, { cast: false }); mesh(at(turn([[1.77, 0.1], [1.77, 0.215]], { seg: 32 }), { p: I }), cut, body, { cast: false }); mesh(at(turn([[1.768, 0], [1.768, 0.12]], { seg: 32 }), { p: I }), S.mat('#141518', { rough: 0.95, coat: 0 }), body, { cast: false }); }
      mesh(at(turn([[-0.02, 0.1], [0, 0.17], [0.1, 0.2], [0.16, 0.15], [0.24, 0.22], [0.31, 0.16], [0.39, 0.24], [0.47, 0.17], [0.55, 0.26], [0.63, 0.18], [0.71, 0.28], [0.8, 0.2], [0.88, 0.28], [1.0, 0.24]], { seg: 32, crease: 60 }), { p: I }), rubber, body);
      mesh([at(turn([[0.94, 0.0], [0.94, 0.22], [1.76, 0.22], [1.76, 0.0]], { seg: 36 }), { p: I }), at(turn([[0, 0.15], [0, 0.3], [0.2, 0.3], [0.2, 0.15]], { seg: 32 }), { p: [I[0] + 1.25, I[1], I[2]] })], forged, body);
      /* ---- body shell: a box rail, the inner panel, and the pressed strut tower, all cut through the axis of the strut ---- */
      const Tp = W.T, m = along([Tp[0], 0, Tp[1]], [Tp[0] + W.dir[0], 0, Tp[1] + W.dir[1]], [0, 1, 0]), local = (x, y, z) => m.clone().multiply(new TH.Matrix4().makeTranslation(x, y, z));
      const cup = [[0.09, 0.62], [0.16, 0.62], [0.17, 1.02], [0.12, 1.15], [0.0, 1.24], [-1.52, 1.46], [-1.6, 1.52], [-1.67, 1.5], [-1.6, 1.4], [-0.02, 1.17], [0.07, 1.09], [0.1, 1.0], [0.09, 0.62]];
      const deck = [[-2.55, 0], [-1.45, 0], ...Array.from({ length: 25 }, (_, i) => { const a = -PI / 2 + (PI * i) / 24; return [1.45 * Math.sin(a), 1.45 * Math.cos(a) + 0.001]; }), [1.62, 0], [1.62, 2.5], [-2.55, 2.5]];
      const deckG = at(plate(deck, 0.07, { bevel: 0, r: 0, crease: 20 }), { m: m.clone().multiply(new TH.Matrix4().makeBasis(new TH.Vector3(0, 1, 0), new TH.Vector3(0, 0, 1), new TH.Vector3(1, 0, 0)).setPosition(-1.635, 0, 0)) });
      const pt = (s, r) => [Tp[0] + W.dir[0] * s + W.dir[1] * r, Tp[1] + W.dir[1] * s - W.dir[0] * r], wt = pt(-1.635, 1.62), wi = pt(-1.635, -2.55);
      const strip = (pts) => { const th = 0.07, up = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [p[0] + ((b[1] - a[1]) / d) * th, p[1] - ((b[0] - a[0]) / d) * th]; }); return [...pts, ...up.reverse()]; };
      const wall = strip([[wt[0] - 0.03, wt[1] + 0.03], [wt[0] + 0.08, wt[1] - 0.12], [3.42, 3.6], [3.42, 3.02]]), wing = strip([[wi[0] + 0.02, wi[1] - 0.035], [wi[0] - 0.12, wi[1] - 0.05], [wi[0] - 0.2, wi[1] - 0.16], [wi[0] - 0.24, wi[1] - 0.62]]), rail = [[3.2, 1.92], [4.3, 1.92], [4.3, 3.08], [3.2, 3.08]], bore = [[3.28, 2.0], [4.22, 2.0], [4.22, 3.0], [3.28, 3.0]];
      const tubeS = () => { const s = G3.round(rail, 0.14); s.holes.push(G3.round(bore, 0.1)); return s; }, thin = (pts) => at(plate(pts, 0.012, { bevel: 0, r: 0 }), { p: [0, -0.007, 0], r: [PI / 2, 0, 0] });
      mesh([at(turn(cup, { a0: -PI / 2, a1: PI / 2, seg: 48 }), { m }), deckG, long(wing, 0, 2.5, { r: 0.02 }), long(tubeS(), 0, 3.1)], paint, body);
      mesh([at(at(face(cup, -PI / 2), { m }), { p: [0, -0.006, 0] }), at(at(face(cup, PI / 2), { m }), { p: [0, -0.006, 0] }), thin(tubeS()), thin(wall), thin(wing), thin([pt(-1.6, 1.46), pt(-1.6, 1.62), pt(-1.67, 1.62), pt(-1.67, 1.46)]), thin([pt(-1.6, -1.46), pt(-1.6, -2.55), pt(-1.67, -2.55), pt(-1.67, -1.46)])], cut, body, { cast: false });
      mesh(long(wall, 0, 2.5, { r: 0.02 }), paint, body, { receive: false });
      // top mount: rubber cone, pressed cap, three studs and the nut on the rod
      mesh(at(turn([[-0.2, 0.2], [-0.2, 0.44], [-0.06, 0.64], [0.06, 0.68], [0.09, 0.6], [0.14, 0.36], [0.14, 0.2]], { seg: 48, crease: 50 }), { m }), rubber, body);
      mesh(at(turn([[0.16, 0.3], [0.165, 0.72], [0.2, 0.74], [0.23, 0.68], [0.23, 0.42], [0.2, 0.3], [0.16, 0.3]], { seg: 48 }), { m }), black, body);
      mesh([at(hex(0.17, 0.16, { stud: 0.14 }), { m: local(0.2, 0, 0) }), [-1.2, 0, 1.2].map((a) => at(hex(0.1, 0.09, { stud: 0.12 }), { m: local(0.165, 0.87 * Math.sin(a), 0.87 * Math.cos(a)) })), at(block(0.3, 0.3, 0.07), { p: [3.3, 0.35, 2.55] })], zinc, body); body.userData.hoseEnd = [3.14, 0.2, 2.55]; }
    const tie = mesh(turn([[0, 0.08], [0.1, 0.07], [0.3, 0.07], [0.31, 0.11], [0.35, 0.11], [0.36, 0.085], [0.42, 0.085], [0.43, 0.07], [1, 0.07]], { seg: 24 }), zinc, body), tieEnd = mesh(at(turn([[-0.2, 0], [-0.19, 0.12], [-0.14, 0.17], [0.06, 0.17], [0.1, 0.13], [0.1, 0]], { seg: 28 }), { r: [0, -PI / 2, 0] }), zinc, body);
    const hose = S.tube([[0, 0, 0], [1, 0, 0]], { r: 0.055, radial: 10, segments: 48, add: false }); hose.material = rubber; hose.castShadow = true; hose.frustumCulled = false; body.add(hose);

    /* ---- tire: 205 mm wide, 55 per cent tall, spun and pressed against the road by hand each frame ---- */
    const tire = new TH.Group(); hub.add(tire);
    { const half = [[0.79, 2.05], [0.85, 2.12], [0.93, 2.28], [1.0, 2.45], [1.03, 2.62], [1.02, 2.78], [0.98, 2.92], [0.91, 3.03], [0.85, 3.075]], tread = [[0.78, 0], [0.62, 0]]; for (const g of [0.55, 0.19, -0.19, -0.55]) tread.push([g + 0.055, 0], [g + 0.045, 0.085], [g - 0.045, 0.085], [g - 0.055, 0]); tread.push([-0.62, 0], [-0.78, 0]);
      const crown = (x) => 3.16 - 0.055 * (x / 0.8) ** 2 * (1 + 0.4 * (x / 0.8) ** 4), prof = [...half, ...tread.map(([x, d]) => [x, crown(x) - d]), ...half.slice().reverse().map(([x, r]) => [-x, r])], np = prof.length, na = 120, pos = new Float32Array((na + 1) * np * 3), nor = new Float32Array(pos.length), uv = new Float32Array((na + 1) * np * 2), ix = [];
      const s = [0]; for (let i = 1; i < np; i++) s.push(s[i - 1] + Math.hypot(prof[i][0] - prof[i - 1][0], prof[i][1] - prof[i - 1][1])); const nrm = prof.map((p, i) => { const a = prof[Math.max(0, i - 1)], b = prof[Math.min(np - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / d, -(b[0] - a[0]) / d]; });
      for (let j = 0; j <= na; j++) for (let i = 0; i < np; i++) { uv[2 * (j * np + i)] = (j / na) * 2; uv[2 * (j * np + i) + 1] = s[i] / s[np - 1]; if (j < na && i + 1 < np) { const a = j * np + i; ix.push(a, a + np, a + 1, a + 1, a + np, a + np + 1); } }
      const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 512; const c = cv.getContext('2d'), Y = (q) => (1 - q / s[np - 1]) * 512, sX = (x) => { let i = half.length; while (prof[i][0] > x) i++; const a = prof[i - 1], b = prof[i]; return s[i - 1] + ((a[0] - x) / (a[0] - b[0])) * (s[i] - s[i - 1]); };
      c.fillStyle = '#8c8c8c'; c.fillRect(0, 0, 2048, 512); c.strokeStyle = '#6b6b6b'; c.lineWidth = 2; for (const q of [0.12, 0.2, 0.86, 0.93]) for (const r of [q * s[8], s[np - 1] - q * s[8]]) { c.beginPath(); c.moveTo(0, Y(r)); c.lineTo(2048, Y(r)); c.stroke(); }
      c.strokeStyle = '#3c3c3c'; for (let k = 0; k < 64; k++) { const x = k * 32; c.lineWidth = 5; for (const q of [1, -1]) { c.beginPath(); c.moveTo(x, Y(sX(q * 0.84))); c.quadraticCurveTo(x + 10, Y(sX(q * 0.72)), x + 12, Y(sX(q * 0.61))); c.stroke(); } c.lineWidth = 3; c.beginPath(); c.moveTo(x + 6, Y(sX(0.48))); c.lineTo(x + 20, Y(sX(0.28))); c.stroke(); c.beginPath(); c.moveTo(x + 20, Y(sX(-0.28))); c.lineTo(x + 6, Y(sX(-0.48))); c.stroke(); }
      c.fillStyle = '#c9c9c9'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '600 44px Helvetica, Arial, sans-serif'; const yt = Y(0.5 * s[8]); c.fillText('205/55 R16  91 V', 520, yt); c.fillText('INSIDE', 1540, yt); c.font = '500 22px Helvetica, Arial, sans-serif'; c.fillText('RADIAL  TUBELESS', 1040, yt); c.fillText('MAX LOAD 615 kg', 1900, yt);
      const bump = new TH.CanvasTexture(cv); bump.wrapS = TH.RepeatWrapping; bump.anisotropy = 8; const mt = S.mat('#37383b', { rough: 0.74, coat: 0, bumpMap: bump, bumpScale: 2.4 });
      const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.BufferAttribute(pos, 3)); g.setAttribute('normal', new TH.BufferAttribute(nor, 3)); g.setAttribute('uv', new TH.BufferAttribute(uv, 2)); g.setIndex(ix); const m = new TH.Mesh(g, mt); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; tire.add(m);
      // spin angle, height of the wheel's center above the road datum, road height as a function of y; returns the deepest squash
      tire.userData.fit = (ang, zc, road) => { const rim = 2.17, sw = 3.16 - rim; let deep = 0; for (let j = 0; j <= na; j++) { const a = ang + (j / na) * TAU, sn = Math.sin(a), cs = Math.cos(a); let rho = 3.16; if (cs < -0.05) for (let k = 0; k < 6; k++) { const h = road(rho * sn) - zc; if (rho * cs >= h) break; rho = Math.min(rho, h / cs); } const pen = clamp(3.16 - rho, 0, 0.94 * sw), q = pen / sw; deep = Math.max(deep, 3.16 - rho);
        for (let i = 0; i < np; i++) { const [x, r] = prof[i], f = clamp((r - rim) / sw, 0, 1), rr = r - pen * f, xx = x * (1 + 0.9 * q * f * (1 - f) * (Math.abs(x) > 0.8 ? 1 : 0)), k = 3 * (j * np + i); pos[k] = xx; pos[k + 1] = rr * sn; pos[k + 2] = rr * cs; nor[k] = nrm[i][0]; nor[k + 1] = nrm[i][1] * sn; nor[k + 2] = nrm[i][1] * cs; } } g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; return deep; }; }

    /* ---- road: a strip that runs under the wheel like a treadmill, with the painted hump in it ---- */
    const road = new TH.Group(); root.add(road);
    { const yL = 4.7, x0 = -1.7, x1 = 1.75, n = 260, nx = 5, top = new TH.BufferGeometry(), pos = new Float32Array((n + 1) * nx * 3), col = new Float32Array(pos.length), uv = new Float32Array((n + 1) * nx * 2), nor = new Float32Array(pos.length), ix = [], X = [x0, x0 + 0.05, 0, x1 - 0.05, x1]; for (let i = 0; i < n; i++) for (let k = 0; k + 1 < nx; k++) { const a = i * nx + k; ix.push(a, a + 1, a + nx, a + 1, a + nx + 1, a + nx); }
      top.setAttribute('position', new TH.BufferAttribute(pos, 3)); top.setAttribute('normal', new TH.BufferAttribute(nor, 3)); top.setAttribute('color', new TH.BufferAttribute(col, 3)); top.setAttribute('uv', new TH.BufferAttribute(uv, 2)); top.setIndex(ix);
      // asphalt: stones of every gray, drawn across the tile's edges so it repeats without a seam
      const cv = document.createElement('canvas'); cv.width = cv.height = 512; { const c = cv.getContext('2d'); let sd = 7; const rnd = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296); c.fillStyle = '#bdbdbd'; c.fillRect(0, 0, 512, 512); for (let k = 0; k < 9000; k++) { const x = rnd() * 512, y = rnd() * 512, r = 0.8 + 2.4 * rnd() ** 2, w = Math.round(rnd() < 0.12 ? 120 : 172 + 70 * rnd()); c.fillStyle = `rgb(${w},${w},${w})`; for (const dx of [0, x < 4 ? 512 : x > 508 ? -512 : 0]) for (const dy of [0, y < 4 ? 512 : y > 508 ? -512 : 0]) { c.beginPath(); c.arc(x + dx, y + dy, r, 0, TAU); c.fill(); } } }
      const tex = new TH.CanvasTexture(cv); tex.wrapS = tex.wrapT = TH.RepeatWrapping; tex.anisotropy = 8; tex.colorSpace = TH.SRGBColorSpace;
      const mt = S.mat('#ffffff', { rough: 0.93, coat: 0, map: tex, bumpMap: tex, bumpScale: 0.8 }); mt.vertexColors = true; const m = new TH.Mesh(top, mt); m.receiveShadow = true; m.castShadow = false; m.frustumCulled = false; road.add(m);
      const side = new TH.BufferGeometry(), e0 = (n + 1) * 4, sp = new Float32Array(e0 * 3 + 24), sn = new Float32Array(sp.length), si = []; for (let i = 0; i < n; i++) { const a = i * 4, b = a + 2; si.push(a, a + 4, a + 1, a + 1, a + 4, a + 5, b, b + 1, b + 4, b + 1, b + 5, b + 4); } si.push(e0, e0 + 2, e0 + 1, e0 + 1, e0 + 2, e0 + 3, e0 + 4, e0 + 5, e0 + 6, e0 + 5, e0 + 7, e0 + 6);
      side.setAttribute('position', new TH.BufferAttribute(sp, 3)); side.setAttribute('normal', new TH.BufferAttribute(sn, 3)); side.setIndex(si); const ms = new TH.Mesh(side, S.mat('#4a4a4b', { rough: 0.95, coat: 0 })); ms.receiveShadow = ms.castShadow = true; ms.frustumCulled = false; road.add(ms);
      const gray = new TH.Color('#66686b'), yel = new TH.Color('#f2cc55'), put = (a, k, x, y, z) => { a[k] = x; a[k + 1] = y; a[k + 2] = z; };
      road.userData.fit = (H, scroll, yb) => { for (let i = 0; i <= n; i++) { const y = -yL + (2 * yL * i) / n, h = H(y), s = (H(y + 0.01) - H(y - 0.01)) / 0.02, l = Math.hypot(1, s), c = Math.abs(y - yb) < 5 * LB ? yel : gray; for (let k = 0; k < nx; k++) { const q = i * nx + k; put(pos, 3 * q, X[k], y, h - (k === 0 || k === nx - 1 ? 0.035 : 0)); put(nor, 3 * q, 0, -s / l, 1 / l); put(col, 3 * q, c.r, c.g, c.b); uv[2 * q] = X[k] / 1.7; uv[2 * q + 1] = (y - scroll) / 1.7; }
          const b = 12 * i; put(sp, b, x0, y, h - 0.035); put(sp, b + 3, x0, y, -0.34); put(sp, b + 6, x1, y, h - 0.035); put(sp, b + 9, x1, y, -0.34); put(sn, b, -1, 0, 0); put(sn, b + 3, -1, 0, 0); put(sn, b + 6, 1, 0, 0); put(sn, b + 9, 1, 0, 0); }
        for (const [q, y, d] of [[0, -yL, -1], [1, yL, 1]]) { const h = H(y), b = 3 * (e0 + 4 * q); put(sp, b, x0, y, h - 0.035); put(sp, b + 3, x1, y, h - 0.035); put(sp, b + 6, x0, y, -0.34); put(sp, b + 9, x1, y, -0.34); for (let k = 0; k < 4; k++) put(sn, b + 3 * k, 0, d, 0); }
        for (const a of [top.attributes.position, top.attributes.normal, top.attributes.color, top.attributes.uv, side.attributes.position, side.attributes.normal]) a.needsUpdate = true; }; }
    S.add(root);

    /* everything from the model: heights of wheel and body (units), spin angle, road profile, scroll, center of the hump */
    const pose = (zu, zs, ang, H, scroll, yb) => {
      const p = strutPose(zu - zs), R = p.R; body.position.z = Z0 + zs; hub.matrix.set(R[0], R[1], R[2], p.C[0], R[3], R[4], R[5], p.C[1], R[6], R[7], R[8], p.C[2], 0, 0, 0, 1); hub.matrixWorldNeedsUpdate = true;
      arm.rotation.y = p.phi; rodG.position.x = p.sT; rod.position.x = 2.4; rod.scale.x = p.sT + 0.2 - 2.4; spring.userData.fit(2.155, p.sT - 0.4);
      wheel.rotation.x = -ang; const deep = tire.userData.fit(ang, Z0 + zu, H); road.userData.fit(H, scroll, yb);
      const e = along(p.O, W.I); tie.position.copy(V3(p.O)); tie.quaternion.setFromRotationMatrix(e); tie.scale.x = W.Lt; tieEnd.position.copy(V3(p.O));
      const h = V3(hub.userData.hoseEnd).applyMatrix4(hub.matrix); hose.update([[h.x, h.y, h.z], [h.x + 0.35, h.y - 0.02, h.z + 0.04], [h.x + 0.95, h.y + 0.1, h.z + 0.5], [2.5, -0.35, 1.7], [2.85, 0.05, 2.45], body.userData.hoseEnd]);
      return { ...p, deep };
    };
    return { root, pose, plane: G3.plane };
  }
  const VIEW = { cam: [17.4, -19.6, 10.9], tgt: [1.62, -0.1, 4.62], fov: 28.5 };
  D['bump-response'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx;
      if (!st.frame || !st.frame.isConnected) { ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); const row = L.h('div', 'lab-row is-wide', st.frame); st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row); st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1); st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2); st.leg = L.h('div', '', st.frame); }
      const sim = bumpSim(25000, 350, v.z, v.h / 1000, v.v / 3.6), squash = Math.max(...sim.tr.map((q) => q.zr - q.zu)) + 0.019; st.sim = sim; st.p = v; st.peakT = sim.tr.reduce((m, q) => (q.zu > m.zu ? q : m)).t;
      L.setText(st.cap1, T(tx`One front corner of a car, seen from the middle of the car and drawn to scale, crossing a hump \(${fmt(v.h, 0)}\) mm high at \(${fmt(v.v, 0)}\) km/h in slow motion. The body (blue) is cut open through the strut. The wheel is held by a lower arm and by the strut: a damper (black, with its chrome rod) inside a coil spring (red). The spring carries the weight and lets the wheel rise without lifting the body; the damper resists motion in either direction and turns the bounce into heat.`, tx`車の前輪の一つを、車の中央側から見た縮尺どおりの図です。高さ \(${fmt(v.h, 0)}\) mm の段差を時速 \(${fmt(v.v, 0)}\) km で越える様子を、スローモーションで示しています。車体（青）は、ストラットの位置で切り開いてあります。車輪は、ロアアームとストラットで支えられています。ストラットは、コイルばね（赤）の中にダンパー（黒、クロムのロッド付き）が入ったものです。ばねは重さを支え、車体を持ち上げずに車輪が上がれるようにします。ダンパーはどちら向きの動きにも抵抗し、弾みを熱に変えます。`));
      L.setText(st.cap2, T(tx`Height of the road under the tire (gray), of the wheel (red) and of the body (blue) against time; the upright line marks the moment shown in the picture. The wheel follows the bump almost exactly. The body rises later, by less, and then swings back: how many times depends on the damper. Drag the gold point to change the damping.`, tx`タイヤの下の路面（灰色）、車輪（赤）、車体（青）の高さを、時間に対して描いています。縦の線は、図に示している瞬間です。車輪は、段差にほぼそのまま従います。車体は、遅れて、より小さく上がり、その後揺れ戻します。何回揺れるかは、ダンパーで決まります。金色の点をドラッグして、減衰を変えてください。`));
      st.g2.replaceChildren();
      const g = L.fig(st.g2, { x: [0, 2.5], y: [-60, Math.max(125, v.h * 1.55)], aspect: 0.8, maxH: 400, xlabel: T('time (s)', '時間（秒）'), ylabel: T('height (mm)', '高さ（mm）') });
      g.line(sim.tr.map((q) => [q.t, q.zr * 1000]), { c: 'muted', w: 1.6 }); g.line(sim.tr.map((q) => [q.t, q.zu * 1000]), { c: 'c2', w: 1.8 }); g.line(sim.tr.map((q) => [q.t, q.zs * 1000]), { c: 'c1', w: 2.8 });
      { const second = sim.tr.filter((q) => q.t > sim.t0 + 0.2).reduce((m, q) => (q.zs < m.zs ? q : m), { zs: 0, t: 1 }); g.handle(second.t, second.zs * 1000, { c: 'hl', axis: 'y', bounds: [0, 2.5, -60, 0], label: T('damping', '減衰'), onDrag: (x, y) => { let b = v.z, bd = 1e9; for (let z = 0.05; z <= 1.001; z += 0.05) { const s2 = bumpSim(25000, 350, z, v.h / 1000, v.v / 3.6, 2.5, 0.002); const mn = Math.min(...s2.tr.filter((q) => q.t > 0.5).map((q) => q.zs)) * 1000, d = Math.abs(mn - y); if (d < bd) { bd = d; b = z; } } ctx.set('z', Math.round(b * 20) / 20); } }); }
      st.mk = { g, line: g.vline(0, { c: 'ink', dash: false, w: 1, op: 0.45, layer: 'over' }), dots: [['zr', 'muted'], ['zu', 'c2'], ['zs', 'c1']].map(([k, c]) => [k, g.dot(0, 0, { c, r: 4 })]) }; st.mark?.();
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'muted', label: T('road', '路面') }, { c: 'c2', label: T('wheel', '車輪') }, { c: 'c1', label: T('body', '車体') }]);
      ctx.readout([
        { k: T('time on the bump', '段差の上にいる時間'), v: tx`\(${fmt(sim.dur * 1000, 0)}\ \mathrm{ms}\)` },
        { k: T('body rises by', '車体が上がる高さ'), v: tx`\(${fmt(sim.peak * 1000, 0)}\ \mathrm{mm}\ (${fmt((100 * sim.peak * 1000) / v.h, 0)}\ \%)\)`, tone: 'key' },
        { k: T('hardest jolt felt in the body', '車体が受ける最大の衝撃'), v: tx`\(${fmt(sim.amax / 9.81, 2)}\,g\)`, tone: sim.amax / 9.81 > 2.5 ? 'warn' : 'good' },
        { k: T('body settles after', '車体が落ち着くまで'), v: tx`\(${fmt(sim.settle, 2)}\ \mathrm{s}\)`, tone: sim.settle > 1.6 ? 'warn' : 'good' },
        { k: T('tire unloads by (it leaves the road past 19 mm)', 'タイヤの荷重が抜ける量（19 mm を超えると路面から離れる）'), v: tx`\(${fmt(-sim.lift * 1000, 0)}\ \mathrm{mm}\)`, tone: -sim.lift > 0.019 ? 'warn' : undefined },
      ], T(squash > 0.099 ? 'The model squashes this tire by more than the height of its sidewall. On a real car the rim would strike the hump and the bump stop would hit: slow down.' : v.z < 0.15 ? 'Barely damped: the body keeps nodding long after the bump, as worn dampers let it.' : v.z > 0.7 ? 'Heavily damped: the body settles at once, but the damper passes much of the first kick straight through.' : 'About right for a road car: one overshoot and it is over.', squash > 0.099 ? 'この条件では、計算上のタイヤのつぶれが、サイドウォールの高さを超えます。実際の車では、リムが段差に当たり、ストッパーも突き当たります。速度を落としてください。' : v.z < 0.15 ? '減衰がほとんどありません。へたったダンパーのように、段差の後も車体が長く揺れ続けます。' : v.z > 0.7 ? '減衰が強すぎます。車体はすぐに落ち着きますが、最初の突き上げの多くが、ダンパーを通ってそのまま伝わります。' : '乗用車としてちょうど良い程度です。一度行き過ぎて、それで収まります。'));
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 1.12 : 1.08, maxH: 660, camera: VIEW.cam, target: VIEW.tgt, fov: VIEW.fov, minPolar: 0.35, maxPolar: 1.62,
        label: T('3D suspension corner crossing a hump. Drag to rotate.', '段差を越えるサスペンションの 3D 表示。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; S.backdrop(); if (S.key?.shadow) S.key.shadow.normalBias = 0.045; const cr = buildCorner(S), slow = 0.25, YL = 4.7; st.dist = 0;
          const at2 = cr.plane(VIEW.cam, VIEW.tgt, VIEW.fov), lb = [['spring', 'ばね', at2(-0.5, 0.8), 'end'], ['damper', 'ダンパー', at2(-0.5, 0.56), 'end'], ['lower arm', 'ロアアーム', at2(0.16, -0.78)], ['body', '車体', at2(0.52, 0.8)]].map(([en, ja, p, align]) => S.label(T(en, ja), p, { small: true, to: p, align }));
          const tau = () => Math.min(-0.02, st.sim.t0 + st.sim.dur / 2 - (YL + 5 * LB + 0.3) / ((st.p.v / 3.6) * 10));   // the hump starts beyond the end of the strip
          const draw = (dt) => { const sm = st.sim, p = st.p, vy = (p.v / 3.6) * 10, end = 2.5; st.t += dt * slow; st.dist += dt * slow * vy; if (st.t >= end) st.t = tau(); const x = clamp(st.t / end, 0, 1) * (sm.tr.length - 1), i = Math.min(sm.tr.length - 2, Math.floor(x)), f = x - i, a = sm.tr[i], b = sm.tr[i + 1], fade = clamp((end - st.t) / 0.25, 0, 1), at = (k) => (a[k] + (b[k] - a[k]) * f) * 10 * fade;
            const yb = (st.t - sm.t0 - sm.dur / 2) * vy, h10 = p.h / 100, H = (y) => { const u = (y - yb) / (10 * LB); return Math.abs(u) < 0.5 ? h10 * Math.cos(PI * u) : 0; }, zu = at('zu'), zs = at('zs');
            st.last = cr.pose(zu, zs, -st.dist / 3.1, H, st.dist, yb); const z0 = Z0 + zs;
            lb[0].point([1.48, -0.48, (z0 + 6.1 + Z0 + zu + 3.75) / 2]); lb[1].point([1.55, -0.24, Z0 + zu + 2.9]); lb[2].point([2.1, -0.35, z0 - 1.05 + 0.5 * (zu - zs)]); lb[3].point([3.15, 0.3, z0 + 6.2]);
            st.mark?.(); };
          st.mark = () => { const m = st.mk, sm = st.sim; if (!m || !m.g.wrap.isConnected) return; const t = clamp(st.t, 0, 2.5), q = sm.tr[Math.round((t / 2.5) * (sm.tr.length - 1))]; m.line.setAttribute('transform', `translate(${(m.g.X(t) - m.g.X(0)).toFixed(2)} 0)`); for (const [k, d] of m.dots) { d.setAttribute('cx', m.g.X(t).toFixed(2)); d.setAttribute('cy', m.g.Y(q[k] * 1000).toFixed(2)); } };
          st.draw = draw; st.t = S.reduced() ? st.peakT : tau(); st.dist = 1.2; draw(0);
          S.animate((dt) => { if (S.reduced()) return false; draw(Math.min(0.05, dt || 0.016)); return true; });
        },
        update(S) { if (S.reduced()) st.t = st.peakT; st.draw(0); S.invalidate(); },
        fallback() { st.flat = true; st.v3.replaceChildren(); const f2 = L.fig(st.v3, { x: [-4, 8], y: [-0.5, 10.5], equal: true, maxH: 340, axes: false, grid: false }); f2.circle(0, 3.1, 3.1, { c: 'ink', fill: 'ink', fo: 0.7, w: 1.5 }); f2.seg([1.1, 2], [4.6, 2.6], { c: 'ink', w: 3 }); f2.seg([1.1, 4.3], [2.6, 9.15], { c: 'c2', w: 6 }); f2.rect(4.5, 1.9, 2.2, 7.5, { c: 'c1', fill: 'c1', fo: 0.4 }); f2.seg([-4, 0], [8, 0], { c: 'ink', w: 2 }); },
      });
    },
  };

  /* ================= 3. inside the damper ================= */
  D['damper-valve'] = {
    render(ctx, v) {
      const cur = damperForce(v.vel, v.piston, v.orifice, v.Fb), reb = damperForce(-v.vel, v.piston, v.orifice, v.Fb), Pw = Math.abs(cur.F * v.vel), amp = 0.02, freq = v.vel / (TAU * amp);
      let E = 0; { const n = 400; for (let i = 0; i < n; i++) { const ph = ((i + 0.5) / n) * TAU, vv = v.vel * Math.cos(ph); E += Math.abs(damperForce(vv, v.piston, v.orifice, v.Fb).F * vv) * (1 / freq / n); } }
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Force of a damper against the speed of its piston. To the right the wheel is rising and the damper is being squeezed; to the left it is being pulled out again. Oil forced through a fixed hole of \(${fmt(v.orifice, 1)}\) mm resists with a force that grows as the square of the speed (gray). A real damper adds a disc held shut by a spring: at \(${fmt(v.Fb, 0)}\) N it lifts and the curve bends over. Drag the gold point.`, tx`ダンパーの力を、ピストンの速さに対して描いています。右側は車輪が上がってダンパーが縮むとき、左側は再び伸びるときです。直径 \(${fmt(v.orifice, 1)}\) mm の決まった穴に油を押し通すと、速さの 2 乗で増える力で抵抗します（灰色）。実際のダンパーには、ばねで閉じられた円板があります。\(${fmt(v.Fb, 0)}\) N で円板が開き、曲線は折れ曲がります。金色の点をドラッグしてください。`));
      const a = L.fig(c1, { x: [-1.5, 1.5], y: [-6, 3.5], aspect: 0.7, maxH: 350, xlabel: T('piston speed (m/s)', 'ピストンの速さ（m/s）'), ylabel: T('damper force (kN)', 'ダンパーの力（kN）') });
      a.hline(0, { c: 'muted' }); a.vline(0, { c: 'muted' }); a.line(L.sample(-1.5, 1.5, 200, (q) => clamp(damperForce(q, v.piston, v.orifice, 1e9).F / 1000, -6, 3.5)), { c: 'muted', w: 1.3 }); a.line(L.sample(-1.5, 1.5, 300, (q) => clamp(damperForce(q, v.piston, v.orifice, v.Fb).F / 1000, -6, 3.5)), { c: 'c1', w: 2.8 });
      a.handle(v.vel, clamp(cur.F / 1000, -6, 3.5), { c: 'hl', axis: 'x', bounds: [0.05, 1.5, -6, 3.5], label: T('piston speed', 'ピストンの速さ'), onDrag: (x) => ctx.set('vel', clamp(Math.round(x * 20) / 20, 0.05, 1.5)) });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Power the damper turns into heat against piston speed, with the valve (blue) and with the fixed hole alone (gray). All the energy a suspension takes out of a bounce ends up warming a third of a liter of oil, which is why dampers on rough roads run hot and why hot, thin oil damps less.`, tx`ダンパーが熱に変える仕事率を、ピストンの速さに対して描いています。青は弁がある場合、灰色は決まった穴だけの場合です。サスペンションが弾みから取り去るエネルギーはすべて、3 分の 1 リットルの油を温めることになります。荒れた道でダンパーが熱くなるのも、熱くなって薄まった油で減衰が弱まるのも、このためです。`));
      const b = L.fig(c2, { x: [0, 1.5], y: [0, 5], aspect: 0.7, maxH: 350, xlabel: T('piston speed (m/s)', 'ピストンの速さ（m/s）'), ylabel: T('power turned to heat (kW)', '熱に変わる仕事率（kW）') });
      b.line(L.sample(0, 1.5, 150, (q) => Math.min(9, (damperForce(q, v.piston, v.orifice, 1e9).F * q) / 1000)), { c: 'muted', w: 1.3 }); b.line(L.sample(0, 1.5, 150, (q) => (damperForce(q, v.piston, v.orifice, v.Fb).F * q) / 1000), { c: 'c1', w: 2.8 }); b.dot(v.vel, Math.min(5, Pw / 1000), { c: 'hl', r: 6 });
      L.legend(ctx.host, [{ c: 'c1', label: T('with the blow-off valve', '逃がし弁がある場合') }, { c: 'muted', label: T('fixed hole alone', '決まった穴だけの場合') }]);
      ctx.readout([
        { k: T('force squeezing in', '縮むときの力'), v: tx`\(${fmt(cur.F, 0)}\ \mathrm{N}\)`, tone: 'key' },
        { k: T('force pulling out at the same speed', '同じ速さで伸びるときの力'), v: tx`\(${fmt(-reb.F, 0)}\ \mathrm{N}\)` },
        { k: T('valve lifts above', '弁が開く速さ'), v: tx`\(${fmt(cur.vb, 2)}\ \mathrm{m/s}\)`, tone: cur.open ? 'good' : undefined },
        { k: T('heat made at this speed', 'この速さで生じる熱'), v: tx`\(${fmt(Pw, 0)}\ \mathrm{W}\)` },
        { k: T('energy per bounce of ±20 mm', '±20 mm の 1 回の弾みあたりのエネルギー'), v: tx`\(${fmt(E, 0)}\ \mathrm{J}\)` },
        { k: T('100 such bounces warm the damper by', 'その弾み 100 回でダンパーが温まる量'), v: tx`\(${fmt(heatRise(100 * E), 1)}\ \mathrm{K}\)` },
      ], T('The pull-out force is set about twice the push-in force: a wheel should be free to rise over a bump but be held back from dropping into the hole after it.', '伸びるときの力は、縮むときの約 2 倍に設定されています。車輪は、段差を越えるときには自由に上がり、その後の穴に落ち込むときには引き止められるべきだからです。'));
    },
  };
})();
