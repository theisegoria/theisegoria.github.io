'use strict';
(() => {
  const L = window.Lab, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180, GR = 9.81;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), mod = (x, m) => ((x % m) + m) % m;
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], add = (a, b, k = 1) => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const crossP = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => mul(a, 1 / Math.hypot(...a));

  /* ---------------- models (no DOM) ----------------
   * What a rider feels is f = (a - g)/g, in units of the weight: the push of seat and restraints per unit of weight.
   *
   * 1. A closed circuit. In plan, two straights and two half circles; the curvature of the plan and the heights are smoothed, so
   * that no force jumps. A chain pulls the train to the first crest at 3 m/s; from there it is a point mass at the middle of the
   * train: d(v^2)/ds = -2 g dz/ds - 2 mu g |f| - 2 k v^2.
   */
  const ST = 136, RT = 24, LP = 2 * ST + 2 * PI * RT, DQ = LP / 1200, NQ = 1200, MU = 0.012, KD = 2.5e-4, VL = 3, LOW = 4;
  const T1 = ST, T2 = ST + PI * RT, T3 = 2 * ST + PI * RT;         // ends of first straight, first turn, second straight
  const CREST = { H: 68, a: T2 + 35, b: T2 + 99, c: T3 + PI * RT * 0.5 };
  const smoothLoop = (A, sig) => { const n = A.length, w = Math.ceil((3 * sig) / DQ), K = []; let s = 0; for (let i = -w; i <= w; i++) { const k = Math.exp(-((i * DQ) ** 2) / (2 * sig * sig)); K.push(k); s += k; } return A.map((_, i) => { let v = 0; for (let j = -w; j <= w; j++) v += K[j + w] * A[mod(i + j, n)]; return v / s; }); };
  const plan = (() => {                                           // x, y and heading along the plan
    let k = Array.from({ length: NQ }, (_, i) => { const q = (i + 0.5) * DQ; return (q > T1 && q < T2) || q > T3 ? 1 / RT : 0; }); k = smoothLoop(k, 5); const X = [], Y = []; let x = 0, y = 0, h = 0;
    for (let i = 0; i < NQ; i++) { X.push(x); Y.push(y); const hm = h + (k[i] * DQ) / 2; x += Math.cos(hm) * DQ; y += Math.sin(hm) * DQ; h += k[i] * DQ; }
    const gap = Math.hypot(x, y), mx = (Math.min(...X) + Math.max(...X)) / 2, my = (Math.min(...Y) + Math.max(...Y)) / 2; return { X: X.map((v) => v - mx), Y: Y.map((v) => v - my), k, gap, turn: h };
  })();
  function heights(p) {
    const C = [[0, LOW], [12, LOW], [CREST.H, p.H], [CREST.H + 58, LOW], [T2 - 4, LOW + 0.6], [T2 + 2, LOW], [CREST.a, p.a], [T2 + 70, LOW], [CREST.b, p.b], [T3 - 9, LOW], [CREST.c, p.c], [LP - 6, LOW], [LP, LOW]];
    const z = Array.from({ length: NQ }, (_, i) => { const q = i * DQ; let j = 0; while (j < C.length - 2 && q >= C[j + 1][0]) j++; const [q0, z0] = C[j], [q1, z1] = C[j + 1], t = clamp((q - q0) / (q1 - q0), 0, 1); return z0 + (z1 - z0) * (0.5 - 0.5 * Math.cos(PI * t)); });
    return smoothLoop(z, 3.5);
  }
  function circuit(p) {
    const z = heights(p), P = z.map((h, i) => [plan.X[i], plan.Y[i], h]), n = NQ, T = [], ds = [], K = [];
    for (let i = 0; i < n; i++) { const a = P[mod(i - 1, n)], b = P[mod(i + 1, n)]; T.push(unit(add(b, a, -1))); ds.push(Math.hypot(...add(P[mod(i + 1, n)], P[i], -1))); }
    for (let i = 0; i < n; i++) K.push(mul(add(T[mod(i + 1, n)], T[mod(i - 1, n)], -1), 1 / (ds[i] + ds[mod(i - 1, n)])));
    const iTop = z.indexOf(Math.max(...z.slice(0, Math.round((CREST.H + 25) / DQ)))), v = new Array(n).fill(VL), f = [], tm = [0], s = [0]; let stall = null, w = VL * VL;
    const roll = [], lat0 = [], nor0 = [];
    for (let i = 0; i < n; i++) {
      if (i > iTop && stall === null) { const fm = Math.hypot(...add(mul(K[i - 1], w / GR), [0, 0, 1])); w += -2 * GR * (z[i] - z[i - 1]) - 2 * ds[i - 1] * (MU * GR * fm + KD * w); if (w < 0.6) { stall = i; w = 0; } }
      v[i] = stall !== null ? 0 : Math.sqrt(w);
      const g = add(mul(K[i], v[i] ** 2 / GR), [0, 0, 1]), U = unit(add([0, 0, 1], T[i], -T[i][2])), B = crossP(U, T[i]);       // U up, B to the rider's left
      lat0.push(dot(g, B)); nor0.push(dot(g, U)); f.push(g);
    }
    for (let i = 1; i < n; i++) { s.push(s[i - 1] + ds[i - 1]); tm.push(tm[i - 1] + ds[i - 1] / Math.max(0.5, (v[i] + v[i - 1]) / 2)); }
    let ph = lat0.map((l, i) => Math.atan2(l, Math.max(1, nor0[i]))); ph = smoothLoop(ph, 5);
    const F = P.map((q, i) => { const U0 = unit(add([0, 0, 1], T[i], -T[i][2])), B0 = crossP(U0, T[i]), c = Math.cos(ph[i]), sn = Math.sin(ph[i]); return { p: q, t: T[i], u: add(mul(U0, c), B0, sn), b: add(mul(B0, c), U0, -sn) }; });
    const nor = f.map((g, i) => dot(g, F[i].u)), lat = f.map((g, i) => dot(g, F[i].b)), last = stall ?? n - 1;
    let mx = -9, mn = 9, ml = 0, air = 0; for (let i = iTop + 3; i < last - 2; i++) { mx = Math.max(mx, nor[i]); mn = Math.min(mn, nor[i]); ml = Math.max(ml, Math.abs(lat[i])); if (nor[i] < 0.1) air += tm[i + 1] - tm[i]; }
    return { P, T, K, F, z, v, f, nor, lat, roll: ph, s, tm, ds, stall, iTop, last, total: tm[last], max: mx, min: mn, maxLat: ml, air, vmax: Math.max(...v) };
  }
  const at = (C, t) => { let a = 0, b = C.last; while (b - a > 1) { const m = (a + b) >> 1; if (C.tm[m] > t) b = m; else a = m; } return a; };   // index at time t

  /* 2. Two loops of one height D, entered at speed v0 without losses: a circle, and a loop of two Euler spirals whose curvature
   * grows evenly from zero on the ground to its largest value at the top. */
  const NL = 400;
  const EUL = (() => { const N = 4000; let x = 0, z = 0; for (let i = 0; i < N; i++) { const s = (i + 0.5) / N, th = PI * s * s; x += Math.cos(th) / N; z += Math.sin(th) / N; } return { x, z }; })();   // half loop of unit length: theta = pi s^2
  const halfLen = (D0) => D0 / EUL.z;                            // length of one half of the teardrop for height D0
  function loop(kind, D0, v0) {                                   // points of one loop with run-in and run-out of 14 m
    const run = 14, pts = [], R = D0 / 2, Lh = halfLen(D0), len = kind === 0 ? TAU * R : 2 * Lh; let x = 0, z = 0, th = 0, t = 0; const ds = (len + 2 * run) / NL;
    for (let i = 0; i <= NL; i++) {
      const s = i * ds - run, q = clamp(s, 0, len), on = s > 0 && s < len, k = !on ? 0 : kind === 0 ? 1 / R : (TAU / (Lh * Lh)) * (q < Lh ? q : len - q);
      const thx = kind === 0 ? q / R : q < Lh ? PI * (q / Lh) ** 2 : TAU - PI * ((len - q) / Lh) ** 2;
      if (i > 0) { const m = (th + thx) / 2; x += Math.cos(m) * ds; z += Math.sin(m) * ds; } th = thx;
      const w = v0 * v0 - 2 * GR * Math.max(0, z), v = Math.sqrt(Math.max(0, w)); if (i > 0) t += ds / Math.max(0.5, (v + pts[i - 1].v) / 2);
      pts.push({ s, x, z, th, k, v, t, f: (w > 0 ? (w * k) / GR : 0) + Math.cos(th), ok: w > 0 });
    }
    const L1 = pts.filter((p) => p.s >= 0 && p.s <= len), x0 = L1[0].x, top = L1.reduce((a, b) => (b.z > a.z ? b : a)); for (const p of pts) p.x -= x0;
    const fell = L1.some((p) => !p.ok), off = !fell && L1.some((p) => p.f < 0);
    return { kind, pts, len, ds, R, Lh, top, fTop: top.f, fMax: Math.max(...L1.map((p) => p.f)), jump: kind === 0 ? v0 * v0 / (GR * R) : 0, fell, off, T: fell ? pts[pts.findIndex((p) => !p.ok) - 1].t + 0.6 : pts[NL].t, rTop: kind === 0 ? R : Lh / TAU };
  }
  const vHold = (kind, D0) => Math.sqrt(2 * GR * D0 + GR * (kind === 0 ? D0 / 2 : halfLen(D0) / TAU));      // speed at the bottom that leaves the rider just weightless at the top

  /* 3. A turn, a roll and a hill */
  const RTURN = 22, ROLL_L = 42, VD = 16;                         // turn radius (m), length of the roll (m), speed the hill is drawn for (m/s)
  const turnF = (v, bank) => { const c = (v * v) / (GR * RTURN), p = bank * DEG; return { c, seat: Math.cos(p) + c * Math.sin(p), side: c * Math.cos(p) - Math.sin(p), best: Math.atan(c) / DEG, total: Math.hypot(1, c) }; };
  // the roll: angle over the length with a soft start and end; the axis runs `off` below the heart
  const rollAng = (u) => { const t = clamp(u, 0, 1); return TAU * (t * t * t * (10 - 15 * t + 6 * t * t)); }, rollW = (u) => { const t = clamp(u, 0, 1); return TAU * 30 * t * t * (1 - t) * (1 - t); }, rollA = (u) => { const t = clamp(u, 0, 1); return TAU * 60 * t * (1 - t) * (1 - 2 * t); };
  function rollF(v, off, u) {                                     // heart at distance off from the axis; seat direction = up rotated by the roll
    const a = rollAng(u), w = (rollW(u) * v) / ROLL_L, al = (rollA(u) * v * v) / (ROLL_L * ROLL_L); return { a, seat: Math.cos(a) - (off * w * w) / GR, side: -Math.sin(a) + (off * al) / GR, w };
  }
  // the hill: free fall at VD for 24 m on each side of the crest, blended into sags
  const hillZ = (x) => { const c = GR / (VD * VD), xe = 24, ax = Math.abs(x), z0 = -0.5 * c * xe * xe, s0 = -c * xe, X = 36, r = (ax - xe) / X; if (ax <= xe) return -0.5 * c * ax * ax; const t = Math.min(1, r); /* slope and curvature go on smoothly, slope to zero */ return z0 + X * (s0 * (t - (t * t * t) * 1 + 0.5 * t ** 4) + (-c * X) * (0.5 * t * t - t ** 3 + 0.75 * t ** 4 - 0.2 * t ** 5)); };
  function hillF(v, x) { const h = 0.02, s = (hillZ(x + h) - hillZ(x - h)) / (2 * h), k = (hillZ(x + h) - 2 * hillZ(x) + hillZ(x - h)) / (h * h) / Math.pow(1 + s * s, 1.5), w = v * v - 2 * GR * hillZ(x), c = 1 / Math.sqrt(1 + s * s); return { seat: (w * k) / GR + c, slope: Math.atan(s), v: Math.sqrt(Math.max(0, w)), k }; }
  const M = { ST, RT, LP, NQ, plan, CREST, heights, circuit, at, loop, halfLen, EUL, vHold, RTURN, ROLL_L, VD, turnF, rollAng, rollW, rollA, rollF, hillZ, hillF, MU, KD, dot, GR };
  (window.LabModels = window.LabModels || {})['roller-coasters'] = M;
  if (!L.fig) return; // model-only load (checks)
  const T = L.T, fmt = L.fmt, isFlat = (st) => !!st.__v3fallback || /[?&]flat\b/.test(location.search);
  const frames = (ctx, two = true) => {
    const st = ctx.state; if (st.frame && st.frame.isConnected) return st;
    st.anim?.stop(); st.anim = null; ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host);
    st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame); st.bar = L.h('div', '', st.frame);
    const row = L.h('div', two ? 'lab-row' : '', st.frame); st.c1 = L.h('div', 'lab-col', row); st.c2 = two ? L.h('div', 'lab-col', row) : st.c1;
    st.cap2 = L.h('p', 'lab-cap', st.c1); st.g1 = L.h('div', '', st.c1); if (two) { st.cap3 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2); }
    st.leg = L.h('div', '', st.frame); return st;
  };
  /* ---------- modeling, in meters: x forward, y to the rider's left, z up, origin between the rails ---------- */
  function join(TH, list) {
    const P = [], N = []; for (const g0 of list) { const g = g0.index ? g0.toNonIndexed() : g0, p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); } }
    const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new TH.BufferAttribute(new Float32Array(N), 3)); return g;
  }
  const kit = (TH, fine = true) => {
    const q1 = fine ? 1 : 0.5, sg = (n) => Math.max(6, Math.round(n * q1));
    const seg = (a, b, r, r2 = r, s = sg(18)) => { const A = new TH.Vector3(...a), Bv = new TH.Vector3(...b), d = Bv.clone().sub(A), g = new TH.CylinderGeometry(r2, r, d.length(), s); g.applyQuaternion(new TH.Quaternion().setFromUnitVectors(new TH.Vector3(0, 1, 0), d.normalize())); return g.translate((A.x + Bv.x) / 2, (A.y + Bv.y) / 2, (A.z + Bv.z) / 2); };
    const cap = (a, b, r) => { const A = new TH.Vector3(...a), Bv = new TH.Vector3(...b), d = Bv.clone().sub(A), g = new TH.CapsuleGeometry(r, d.length(), fine ? 8 : 3, sg(18)); g.applyQuaternion(new TH.Quaternion().setFromUnitVectors(new TH.Vector3(0, 1, 0), d.normalize())); return g.translate((A.x + Bv.x) / 2, (A.y + Bv.y) / 2, (A.z + Bv.z) / 2); };
    const ball = (p, r, s = [1, 1, 1]) => new TH.SphereGeometry(r, sg(28), sg(20)).scale(...s).translate(...p);
    // a side profile (x, z) with rounded edges, from y0 to y1
    const prof = (pts, y0, y1, b = 0.03, round = true) => { const sh = new TH.Shape(); if (round) { const n = pts.length, m = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; const s = m(pts[n - 1], pts[0]); sh.moveTo(...s); for (let i = 0; i < n; i++) { const e = m(pts[i], pts[(i + 1) % n]); sh.quadraticCurveTo(pts[i][0], pts[i][1], e[0], e[1]); } } else pts.forEach((p, i) => (i ? sh.lineTo(...p) : sh.moveTo(...p))); return new TH.ExtrudeGeometry(sh, { depth: y1 - y0 - 2 * b, bevelEnabled: true, bevelSize: b, bevelOffset: -b, bevelThickness: b, bevelSegments: fine ? 4 : 1, curveSegments: fine ? 10 : 4 }).rotateX(PI / 2).translate(0, y1 - b, 0); };
    return { seg, cap, ball, prof };
  };
  const HEART = 1.02, GAUGE = 1.1;                                // the rider's heart above the rails, and the gauge (m)
  // geometry of one two-seat car with its riders, sorted by material
  function carParts(TH, fine) {
    const K = kit(TH, fine), G = { shell: [], trim: [], seat: [], metal: [], wheel: [], skin: [], shirt: [], shirt2: [], pants: [], hair: [], shoe: [] };
    G.shell.push(K.prof([[1.12, 0.3], [1.16, 0.44], [0.98, 0.7], [0.66, 0.86], [0.46, 0.82], [0.36, 0.52], [0.0, 0.42], [-0.5, 0.42], [-0.62, 0.9], [-0.84, 1.1], [-1.0, 1.02], [-1.05, 0.5], [-0.98, 0.28], [0.2, 0.22]], -0.72, -0.62, 0.035), K.prof([[1.12, 0.3], [1.16, 0.44], [0.98, 0.7], [0.66, 0.86], [0.46, 0.82], [0.36, 0.52], [0.0, 0.42], [-0.5, 0.42], [-0.62, 0.9], [-0.84, 1.1], [-1.0, 1.02], [-1.05, 0.5], [-0.98, 0.28], [0.2, 0.22]], 0.62, 0.72, 0.035), K.prof([[1.14, 0.24], [1.24, 0.42], [1.02, 0.74], [0.66, 0.88], [0.56, 0.84], [0.86, 0.6], [0.94, 0.4], [0.9, 0.26]], -0.66, 0.66, 0.03));
    G.trim.push(K.prof([[1.05, 0.2], [1.05, 0.28], [-1.02, 0.28], [-1.02, 0.2]], -0.62, 0.62, 0.02, false)); G.metal.push(K.seg([-1.02, 0, 0.18], [-1.42, 0, 0.18], 0.05), K.seg([0.85, -0.62, 0.1], [0.85, 0.62, 0.1], 0.045), K.seg([-0.75, -0.62, 0.1], [-0.75, 0.62, 0.1], 0.045));
    for (const s of [-1, 1]) {
      const y = 0.31 * s; G.seat.push(K.prof([[0.22, 0.36], [0.24, 0.5], [-0.28, 0.46], [-0.5, 1.02], [-0.56, 1.42], [-0.7, 1.4], [-0.66, 0.95], [-0.52, 0.34]], y - 0.25, y + 0.25, 0.04));
      const sh = s < 0 ? G.shirt : G.shirt2; sh.push(K.cap([-0.26, y, 0.62], [-0.37, y, 0.99], 0.135), K.cap([-0.36, y - 0.17, 1.03], [-0.36, y + 0.17, 1.03], 0.07)); for (const q of [-1, 1]) { sh.push(K.cap([-0.36, y + 0.19 * q, 1.02], [-0.13, y + 0.215 * q, 0.79], 0.052)); G.skin.push(K.cap([-0.13, y + 0.215 * q, 0.79], [0.14, y + 0.13 * q, 0.8], 0.04), K.ball([0.17, y + 0.11 * q, 0.805], 0.052)); G.pants.push(K.cap([-0.2, y + 0.09 * q, 0.57], [0.23, y + 0.1 * q, 0.6], 0.078), K.cap([0.24, y + 0.1 * q, 0.59], [0.44, y + 0.1 * q, 0.33], 0.056)); G.shoe.push(K.cap([0.44, y + 0.1 * q, 0.3], [0.56, y + 0.1 * q, 0.31], 0.05)); }
      G.skin.push(K.seg([-0.37, y, 1.06], [-0.355, y, 1.2], 0.05), K.ball([-0.335, y, 1.285], 0.105, [0.95, 0.82, 1.14]), K.ball([-0.232, y, 1.275], 0.017)); G.hair.push(K.ball([-0.365, y, 1.32], 0.109, [0.93, 0.92, 1.02]));
      G.metal.push(K.seg([0.16, y - 0.2, 0.805], [0.16, y + 0.2, 0.805], 0.022)); G.trim.push(K.cap([0.06, y - 0.17, 0.735], [0.06, y + 0.17, 0.735], 0.05)); G.metal.push(K.seg([0.16, y, 0.8], [0.52, y, 0.5], 0.022));
      for (const x of [0.85, -0.75]) { const yr = (GAUGE / 2) * s; const w = (cx, cy, cz, r, h, ax) => { const g = new TH.CylinderGeometry(r, r, h, fine ? 26 : 12); if (ax === 'z') g.rotateX(PI / 2); return g.translate(cx, cy, cz); }; G.wheel.push(w(x - 0.13, yr, 0.155, 0.11, 0.07), w(x + 0.13, yr, 0.155, 0.11, 0.07), w(x, yr, -0.125, 0.08, 0.06), w(x, yr + 0.115 * s, 0.0, 0.07, 0.055, 'z')); G.trim.push(K.prof([[x - 0.24, 0.02], [x - 0.24, 0.2], [x + 0.24, 0.2], [x + 0.24, 0.02], [x + 0.06, -0.15], [x - 0.06, -0.15]], Math.min(yr + 0.15 * s, yr + 0.19 * s), Math.max(yr + 0.15 * s, yr + 0.19 * s), 0.012, false)); }
    }
    return G;
  }
  function carMats(S, shell = '#c4262e') {
    return { shell: S.mat(shell, { rough: 0.22, coat: 1, coatRough: 0.06 }), trim: S.mat('#1d2126', { rough: 0.45 }), seat: S.mat('#2b2e33', { rough: 0.8, coat: 0.05 }), metal: S.mat('#c5ccd4', { metal: 1, rough: 0.25 }), wheel: S.mat('#e0a23a', { rough: 0.5, coat: 0.2 }), skin: S.mat('#d9a27c', { rough: 0.62, coat: 0.08 }), shirt: S.mat('#2f7fb8', { rough: 0.9, coat: 0 }), shirt2: S.mat('#e8e2d2', { rough: 0.9, coat: 0 }), pants: S.mat('#34415c', { rough: 0.92, coat: 0 }), hair: S.mat('#3a2619', { rough: 0.75, coat: 0.1 }), shoe: S.mat('#efefef', { rough: 0.5 }) };
  }
  // n cars, drawn by instancing; set(i, frame, scale, lift)
  function makeTrain(S, n, scale, shell) {
    const TH = S.THREE, G = carParts(TH, n === 1), mt = carMats(S, shell), ims = Object.keys(G).map((k) => { const q = new TH.InstancedMesh(join(TH, G[k]), mt[k], n); q.castShadow = q.receiveShadow = true; q.frustumCulled = false; S.add(q); return q; }), m = new TH.Matrix4();
    return { set(i, F, at3) { m.set(F.t[0] * scale, F.b[0] * scale, F.u[0] * scale, at3[0], F.t[1] * scale, F.b[1] * scale, F.u[1] * scale, at3[1], F.t[2] * scale, F.b[2] * scale, F.u[2] * scale, at3[2], 0, 0, 0, 1); ims.forEach((q) => q.setMatrixAt(i, m)); }, done() { ims.forEach((q) => { q.instanceMatrix.needsUpdate = true; }); }, show(on) { ims.forEach((q) => { q.visible = on; }); } };
  }
  // a tube of radius r along frames, shifted by (y, z) in the frame's own axes; positions can be rewritten in place
  function rail(S, n, r, mat, sides = 8) {
    const TH = S.THREE, g = new TH.BufferGeometry(), P = new Float32Array(n * (sides + 1) * 3), N = new Float32Array(P.length), idx = []; for (let i = 0; i < n - 1; i++) for (let j = 0; j < sides; j++) { const a = i * (sides + 1) + j, b = a + sides + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    g.setIndex(idx); g.setAttribute('position', new TH.BufferAttribute(P, 3)); g.setAttribute('normal', new TH.BufferAttribute(N, 3)); const m = new TH.Mesh(g, mat); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; S.add(m);
    m.lay = (F, W, y, z) => { let k = 0; for (let i = 0; i < n; i++) { const f = F[i], c = W(add(add(f.p, f.b, y), f.u, z)); for (let j = 0; j <= sides; j++) { const a = (j / sides) * TAU, d = add(mul(f.b, Math.cos(a)), f.u, Math.sin(a)); P[k] = c[0] + d[0] * r; P[k + 1] = c[1] + d[1] * r; P[k + 2] = c[2] + d[2] * r; N[k] = d[0]; N[k + 1] = d[1]; N[k + 2] = d[2]; k += 3; } } g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; g.computeBoundingBox(); g.computeBoundingSphere(); };
    return m;
  }
  const sticks = (S, n, r, mat, sides = 10) => {                   // many straight members between pairs of points
    const TH = S.THREE, im = new TH.InstancedMesh(new TH.CylinderGeometry(1, 1, 1, sides), mat, n), M4 = new TH.Matrix4(), Qn = new TH.Quaternion(), up = new TH.Vector3(0, 1, 0); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; S.add(im);
    im.lay = (pairs) => { im.count = Math.min(n, pairs.length); for (let i = 0; i < im.count; i++) { const [a, b, q] = pairs[i], A = new TH.Vector3(...a), d = new TH.Vector3(...b).sub(A), l = Math.max(1e-6, d.length()); Qn.setFromUnitVectors(up, d.clone().divideScalar(l)); M4.compose(A.addScaledVector(d, 0.5), Qn, new TH.Vector3(q ?? r, l, q ?? r)); im.setMatrixAt(i, M4); } im.instanceMatrix.needsUpdate = true; im.computeBoundingBox?.(); im.computeBoundingSphere(); }; return im;
  };
  const steelBlue = (S) => S.mat('#2f6f9f', { rough: 0.3, coat: 0.9, coatRough: 0.1 }), white = (S) => S.mat('#e9ebed', { rough: 0.38, coat: 0.6 }), concrete = (S) => S.mat('#b9b5ac', { rough: 0.95, coat: 0 });
  // track = two running rails, a box-like spine tube and ties; k = enlargement of the cross-section
  function track(S, n, U, k, nt, spineMat) {
    const w = steelBlue(S), sp = spineMat || w, A = rail(S, n, 0.07 * k * U, w), Bq = rail(S, n, 0.07 * k * U, w), C = rail(S, n, 0.2 * k * U, sp, 12), ties = sticks(S, nt * 3, 0.045 * k * U, w, 6);
    return { lay(F, W) { A.lay(F, W, (GAUGE / 2) * k, 0); Bq.lay(F, W, (-GAUGE / 2) * k, 0); C.lay(F, W, 0, -0.62 * k); const P = []; for (let i = 0; i < nt; i++) { const f = F[Math.round(((i + 0.5) / nt) * (n - 1))], q = (y, z) => W(add(add(f.p, f.b, y * k), f.u, z * k)); P.push([q(-GAUGE / 2, -0.02), q(GAUGE / 2, -0.02)], [q(-GAUGE / 2, -0.03), q(0, -0.6)], [q(GAUGE / 2, -0.03), q(0, -0.6)]); } ties.lay(P); }, parts: [A, Bq, C, ties] };
  }
  const gColor = (S, f) => S.cmap.div(clamp((f - 1) / 4, -1, 1));

  /* ================= 1. build a track and ride it (3D) ================= */
  const U1 = 0.044, K1 = 2, ZC = -0.55;
  D['rc-track'] = {
    three: true,
    render(ctx, v) {
      const st = frames(ctx), flat = isFlat(st), p = { H: v.H, a: v.a, b: v.b, c: v.c }, key = JSON.stringify(p), C = st.key === key ? st.C : (st.C = circuit(p)), fresh = st.key !== key; st.key = key; const tt = clamp(v.t, 0, 1) * C.total; st.v = v;
      L.setText(st.cap1, flat ? T('Side view of the circuit, straightened out.', 'コースをまっすぐに伸ばして横から見たものです。') : T('Drag the gold points up and down to shape the crests. The track banks itself for the speed the train will have there. The orange arrow is the push the rider feels, one step of the ground grid for each multiple of the rider’s weight. Lengths and heights are to scale; the track’s cross-section and the train are drawn twice their size.', '金色の点を上下にドラッグして山の高さを変えてください。線路は、そこでの列車の速さに合わせて自動的に傾きます。オレンジの矢印は乗客が感じる力で、体重の 1 倍が地面の格子 1 目盛りです。長さと高さは縮尺どおりで、線路の断面と列車は 2 倍の大きさで描いています。'));
      L.setText(st.cap2, T('Push of the seat, in multiples of the rider’s weight. Below zero the restraint holds the rider down.', '座席が押す力（体重の何倍か）です。0 より下では、安全バーが乗客を押さえています。'));
      L.setText(st.cap3, T('Height of the track (blue) and height the train could still climb to (orange). Friction and air eat the difference to the first crest.', '線路の高さ（青）と、列車がまだ登れる高さ（オレンジ）です。最初の山との差は、摩擦と空気抵抗で失われた分です。'));
      st.g1.replaceChildren(); st.g2.replaceChildren(); st.leg.replaceChildren(); const Smax = C.s[NQ - 1], idx = L.seq(400, (i) => Math.round((i / 399) * C.last));
      const f = L.fig(st.g1, { x: [0, Smax], y: [-1.5, 6], aspect: 0.56, maxH: 260, xlabel: T('distance along the track (m)', '線路に沿った距離（m）'), ylabel: T('× weight', '× 体重') });
      f.rect(0, 5, Smax, 1, { c: 'c2', fill: true, fo: 0.16, nostroke: true, layer: 'under' }); f.rect(0, -1.5, Smax, 0.5, { c: 'c2', fill: true, fo: 0.16, nostroke: true, layer: 'under' }); f.hline(1, { c: 'muted', w: 1, dash: '3 3', layer: 'under' }); f.hline(0, { c: 'muted', w: 1, layer: 'under' }); f.line(idx.map((i) => [C.s[i], clamp(C.nor[i], -1.5, 6)]), { c: 'c4', w: 2.4 });
      const g = L.fig(st.g2, { x: [0, Smax], y: [0, 50], aspect: 0.56, maxH: 260, xlabel: T('distance along the track (m)', '線路に沿った距離（m）'), ylabel: 'm' }); g.area?.(L.seq(300, (i) => { const q = Math.round((i / 299) * (NQ - 1)); return [C.s[q], C.z[q]]; }), { c: 'c1', base: 0, fo: 0.14 }); g.line(L.seq(300, (i) => { const q = Math.round((i / 299) * (NQ - 1)); return [C.s[q], C.z[q]]; }), { c: 'c1', w: 2.2 }); g.line(idx.filter((i) => i > C.iTop).map((i) => [C.s[i], C.z[i] + (C.v[i] ** 2) / (2 * GR)]), { c: 'c2', w: 2.2 });
      L.legend(st.leg, [{ c: 'c4', label: T('push of the seat', '座席が押す力') }, { c: 'c1', label: T('height', '高さ') }, { c: 'c2', label: T('height the speed is worth; force beyond common limits', '速さに相当する高さ、一般的な限度を超える力') }, { c: 'hl', label: T('train', '列車') }]);
      const show = (time) => {
        const i = at(C, clamp(time, 0, C.total)); f.clear('over'); g.clear('over'); f.dot(C.s[i], clamp(C.nor[i], -1.5, 6), { c: 'hl', r: 5.5 }); g.dot(C.s[i], C.z[i], { c: 'hl', r: 5.5 });
        ctx.readout([{ k: T('height, speed', '高さ、速さ'), v: `${fmt(C.z[i], 1)} m, ${fmt(C.v[i], 1)} m/s` }, { k: T('seat pushes with', '座席が押す力'), v: T(`${fmt(C.nor[i], 2)} × weight`, `体重の ${fmt(C.nor[i], 2)} 倍`), tone: 'key' }, { k: T('sideways', '横向き'), v: fmt(Math.abs(C.lat[i]), 2) }, { k: T('largest, smallest', '最大、最小'), v: `${fmt(C.max, 1)}, ${fmt(C.min, 1)}`, tone: C.max > 5 || C.min < -1 ? 'warn' : 'good' }, { k: T('top speed', '最高速度'), v: T(`${fmt(C.vmax * 3.6, 0)} km/h`, `時速 ${fmt(C.vmax * 3.6, 0)} km`) }, { k: T('floating', '浮いている時間'), v: T(`${fmt(C.air, 1)} s`, `${fmt(C.air, 1)} 秒`) }],
          C.stall !== null ? T('The train runs out of speed on a crest and rolls back into the valley. Each hill has to stay below the orange line, so the hills of a coaster must get lower along the way.', '列車は山の途中で速さを失い、谷へ戻ってしまいます。どの山もオレンジの線より低くなければなりません。そのためコースターの山は、先へ行くほど低くなります。')
            : C.max > 5 ? T('At the bottom of a valley the push goes beyond 5 times the weight, which safety standards allow only for a moment. Lower the first crest.', '谷の底で、力が体重の 5 倍を超えています。安全基準で許されるのは一瞬だけです。最初の山を低くしてください。') : T(tx`The first crest pays for everything. At the bottom the speed is close to \(\sqrt{2gh}\), and curvature turns that speed into force.`, tx`すべての元手は最初の山です。底での速さは \(\sqrt{2gh}\) に近く、線路の曲がりがその速さを力に変えます。`));
        st.set3?.(i);
      };
      st.show = show; st.tNow = tt; if (!st.anim) st.anim = L.animator(st.bar, (dt, t, lab) => { lab.textContent = T('real time', '実際の速さ'); if (dt === 0) return true; st.tNow += dt; if (st.tNow > st.C.total) st.tNow = 0; st.show(st.tNow); return true; }, { autoplay: false, playLabel: T('Ride', '走らせる') });
      st.set3 = null; const phone = (ctx.host.clientWidth || 900) < 560, W = (q) => [q[0] * U1, q[1] * U1, q[2] * U1 + ZC];
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.95 : 0.5, maxH: 520, camera: phone ? [3.4, -11.6, 6.2] : [1.4, -8.3, 3.2], target: phone ? [0, 0, -0.1] : [-0.02, 0, -0.02], fov: 30, minDistance: 1.4, envIntensity: 0.95,
        label: T('3D roller coaster circuit on steel supports. Drag to rotate; drag the gold points to change the crests.', '鋼の支柱に載ったジェットコースターの 3D コース。ドラッグで回転、金色の点をドラッグすると山の高さが変わります。'),
        init(S) {
          const TH = S.THREE, P = (st.P = {}); P.tr = track(S, NQ / 2 + 1, U1, K1, 210); P.cols = sticks(S, 260, 0.02, white(S), 12); P.foot = sticks(S, 200, 0.05, concrete(S), 18); P.train = makeTrain(S, 5, U1 * K1);
          const gr = new TH.Mesh(new TH.CylinderGeometry(4.75, 4.75, 0.03, 128).rotateX(PI / 2).scale(1, 0.5, 1), S.mat('#8fa67a', { rough: 1, coat: 0 })); gr.position.z = ZC - 0.016; gr.receiveShadow = true; S.add(gr);
          const seg = []; const el = (a, A, B0) => B0 * Math.sqrt(Math.max(0, 1 - (a / A) ** 2)); for (let i = -9; i <= 9; i++) { const y = el(i * 0.484, 4.6, 2.25); seg.push([[i * 0.484, -y, ZC + 0.004], [i * 0.484, y, ZC + 0.004]]); } for (let j = -4; j <= 4; j++) { const x = el(j * 0.484, 2.25, 4.6); seg.push([[-x, j * 0.484, ZC + 0.004], [x, j * 0.484, ZC + 0.004]]); } S.lines(seg, { c: '#6f855d', opacity: 0.35, w: 1 });
          { const pl = new TH.Mesh(new TH.BoxGeometry(24 * U1, 5 * U1, 2.2 * U1), S.mat('#a07a55', { rough: 0.7, coat: 0.1 })), q = W([plan.X[0] + 2, plan.Y[0] - 5.4, 1.1]); pl.position.set(...q); pl.castShadow = pl.receiveShadow = true; S.add(pl); const roof = new TH.Mesh(new TH.BoxGeometry(26 * U1, 13 * U1, 0.5 * U1), S.mat('#b9453a', { rough: 0.5 })); roof.position.set(...W([plan.X[0] + 2, plan.Y[0] - 1, 11])); roof.castShadow = true; S.add(roof); const post = sticks(S, 4, 0.014, white(S), 10); post.lay([[-9, -6.6], [13, -6.6], [-9, 5], [13, 5]].map(([x, y]) => [W([plan.X[0] + x, plan.Y[0] + y, 0]), W([plan.X[0] + x, plan.Y[0] + y, 10.8])])); }
          P.arrow = S.arrow([0, 0, 0], [0, 0, 1], { c: 'c2', r: 0.03, glow: 0.25 });
          P.h = Object.entries(CREST).map(([k, q]) => { const i = Math.round(q / DQ), lim = { H: [20, 45], a: [5, 40], b: [5, 30], c: [5, 25] }[k]; const pos = (h) => { const w = W([plan.X[i], plan.Y[i], h]); return [w[0], w[1], w[2] + 0.2]; }; const hh = S.handle(pos(st.C.z[i]), { c: 'hl', r: 0.085, plane: [[0, 1, 0], pos(10)], onDrag: (r) => { const h = clamp((r.z - ZC - 0.2) / U1, lim[0], lim[1]); ctx.set(k, Math.round(h * 2) / 2); return pos(h); } }); return { hh, pos, i }; });
          st.lb = [S.label(T('lift hill', '巻き上げ'), W([plan.X[110], plan.Y[110] - 4, 6]), { small: true, align: 'middle' }), S.label(T('station', '乗り場'), W([plan.X[0] + 2, plan.Y[0] - 9, 0]), { small: true, align: 'end' })]; S.settle(4500);
        },
        update(S) {
          const P = st.P; if (fresh || !P.laid) {
            P.laid = true; const F = L.seq(NQ / 2 + 1, (i) => C.F[(2 * i) % NQ]); P.tr.lay(F, W); const co = [], ft = [], occ = (x, y, z, i0) => C.P.some((q, i) => Math.min(Math.abs(i - i0), NQ - Math.abs(i - i0)) > 60 && Math.hypot(q[0] - x, q[1] - y) < 4 && q[2] < z);
            for (let i = 14; i < NQ; i += 24) { const f0 = C.F[i], top = add(f0.p, f0.u, -0.62 * K1), h = top[2]; if (h < 2.2) continue; const n0 = unit([f0.b[0], f0.b[1], 0]), sp = h > 9 ? 0.2 * h : 0, foot = (s, q = sp) => [top[0] + n0[0] * s * q, top[1] + n0[1] * s * q, 0]; void occ; const r = 0.011 + 0.0004 * h; if (sp) { for (const s of [-1, 1]) { co.push([W(foot(s)), W(top), r]); ft.push([W([foot(s)[0], foot(s)[1], -0.05]), W([foot(s)[0], foot(s)[1], 0.7])]); } const m = 0.45, a = add(mul(foot(-1), 1 - m), top, m), b2 = add(mul(foot(1), 1 - m), top, m); co.push([W(a), W(b2), r * 0.7]); } else { co.push([W([top[0], top[1], 0]), W(top), r]); ft.push([W([top[0], top[1], -0.05]), W([top[0], top[1], 0.7])]); } }
            P.cols.lay(co); P.foot.lay(ft); P.h.forEach(({ hh, pos, i }) => hh.at(pos(C.z[i])));
          }
          st.set3 = (i) => { const F = C.F; for (let c = 0; c < 5; c++) { const back = (c - 2) * 2.85 * K1; let j = i, d = 0; const step = back > 0 ? -1 : 1; while (d < Math.abs(back)) { j = mod(j + step, NQ); d += C.ds[j]; } P.train.set(c, F[j], W(F[j].p)); } P.train.done(); const o = add(F[i].p, F[i].u, 2.6 * K1), q = W(o); P.arrow.set(q, mul(C.f[i], 0.484)); S.invalidate(); };
          show(tt);
        },
        fallback() { st.v3.replaceChildren(); const h = L.fig(st.v3, { x: [0, Smax], y: [0, 50], aspect: 0.3, maxH: 300, xlabel: 'm', ylabel: 'm' }), i = at(C, tt); h.line(L.seq(400, (q) => { const j = Math.round((q / 399) * (NQ - 1)); return [C.s[j], C.z[j]]; }), { c: 'c1', w: 3 }); h.dot(C.s[i], C.z[i], { c: 'hl', r: 8 }); },
      });
      show(tt);
    },
  };

  /* ================= 2. why loops are teardrops (3D) ================= */
  const U2 = 0.13, K2 = 1.25, RIB = 0.125;                         // units per meter; section enlargement; ribbon width per multiple of weight
  const loopFrames = (l, x0, skew) => l.pts.map((p) => { const u = clamp(p.s / l.len, 0, 1), sm = u * u * (3 - 2 * u), t = unit([Math.cos(p.th), (skew * 6 * u * (1 - u)) / l.len * (p.s > 0 && p.s < l.len ? 1 : 0), Math.sin(p.th)]), n0 = [-Math.sin(p.th), 0, Math.cos(p.th)], u1 = unit(add(n0, t, -dot(n0, t))); return { p: [x0 + p.x, skew * (sm - 0.5), p.z], t, u: u1, b: crossP(u1, t) }; });
  D['rc-loop'] = {
    three: true,
    render(ctx, v) {
      const st = frames(ctx), flat = isFlat(st), A = loop(0, v.D, v.v0), B = loop(1, v.D, v.v0), tt = v.t * Math.max(A.T, B.T), LS = [A, B], phone = (ctx.host.clientWidth || 900) < 560;
      L.setText(st.cap1, flat ? T('The two loops from the side.', '2 つのループを横から見たものです。') : T('Two loops of the same height, entered at the same speed. The width of the ribbon outside the track, and its color, show how hard the seat pushes (the width stops growing at 8 weights). The circle jumps from 1 to its largest value the moment the train reaches it.', '同じ高さの 2 つのループに、同じ速さで入ります。線路の外側の帯の幅と色は、座席が押す力の大きさを表します（幅は体重の 8 倍で頭打ちです）。円のループでは、列車が入った瞬間に力が 1 倍から最大値まで跳ね上がります。'));
      L.setText(st.cap2, T('Push of the seat along the ride, in multiples of the weight.', '走行中に座席が押す力（体重の何倍か）です。')); L.setText(st.cap3, T('Curvature of the track, one over its radius. The teardrop’s grows evenly from zero.', '線路の曲がり具合（半径の逆数）です。しずく形では 0 から一様に増えていきます。'));
      st.g1.replaceChildren(); st.g2.replaceChildren(); st.leg.replaceChildren(); const Tm = Math.max(A.T, B.T), fm = Math.max(7, Math.ceil(A.fMax + 0.5));
      const f = L.fig(st.g1, { x: [0, Tm], y: [-1, fm], aspect: 0.6, maxH: 270, xlabel: T('time (s)', '時間（秒）'), ylabel: T('× weight', '× 体重') }); f.rect(0, 5, Tm, fm - 5, { c: 'c2', fill: true, fo: 0.12, nostroke: true, layer: 'under' }); f.hline(0, { c: 'muted', w: 1, layer: 'under' });
      const kM = 1.15 * Math.max(...B.pts.map((p) => p.k)), g = L.fig(st.g2, { x: [0, Tm], y: [0, kM], aspect: 0.6, maxH: 270, xlabel: T('time (s)', '時間（秒）'), ylabel: '1/m' });
      LS.forEach((l, i) => { const c = i ? 'c1' : 'c2', ok = l.pts.filter((p) => p.ok); f.line(ok.map((p) => [p.t, p.f]), { c, w: 2.4 }); g.line(ok.map((p) => [p.t, p.k]), { c, w: 2.4 }); });
      L.legend(st.leg, [{ c: 'c2', label: T('circle', '円') }, { c: 'c1', label: T('teardrop', 'しずく形') }, { c: 'hl', kind: 'dot', label: T('now', '現在') }]);
      const idxOf = (l, t) => { let i = l.pts.findIndex((p) => p.t >= t); if (i < 0) i = NL; const bad = l.pts.findIndex((p) => !p.ok); return bad > 0 ? Math.min(i, bad - 1) : i; };
      const show = (t) => {
        f.clear('over'); g.clear('over'); const I = LS.map((l) => idxOf(l, t)); LS.forEach((l, i) => { const p = l.pts[I[i]]; f.dot(p.t, p.f, { c: 'hl', r: 5 }); g.dot(p.t, p.k, { c: 'hl', r: 5 }); });
        ctx.readout([{ k: T('circle: largest push', '円：最大の力'), v: `${fmt(A.fMax, 1)} ×`, tone: A.fMax > 5 ? 'warn' : undefined }, { k: T('teardrop: largest push', 'しずく形：最大の力'), v: `${fmt(B.fMax, 1)} ×`, tone: B.fMax > 5 ? 'warn' : 'good' }, { k: T('at the top', '頂上で'), v: A.fell ? T('not reached', '届かない') : `${fmt(A.fTop, 1)}, ${fmt(B.fTop, 1)} ×`, tone: 'key' }, { k: T('speed at the top', '頂上の速さ'), v: `${fmt(A.fell ? 0 : A.top.v, 1)} m/s` }, { k: T('radius at the top', '頂上の半径'), v: `${fmt(A.rTop, 1)}, ${fmt(B.rTop, 1)} m` }],
          A.fell ? T(tx`The train is too slow to climb \(${fmt(v.D, 0)}\) m: it needs \(\sqrt{2gD}=${fmt(Math.sqrt(2 * GR * v.D), 1)}\) m/s just to reach the top.`, tx`列車は遅すぎて \(${fmt(v.D, 0)}\) m を登れません。頂上に届くだけでも \(\sqrt{2gD}=${fmt(Math.sqrt(2 * GR * v.D), 1)}\) m/s が必要です。`)
            : A.fTop < 0 ? T('In the circle the seat has let go near the top, and only the restraints hold the riders. The tighter top of the teardrop still presses them into their seats.', '円のループでは、頂上付近で座席が乗客を押さなくなり、安全バーだけが支えています。頂上のきついしずく形では、まだ座席に押しつけられています。')
              : T(tx`Between the bottom and the top of a circle the push falls by exactly 6 weights, whatever the size and the speed. The teardrop saves its tight curve for the top, where the train is slow.`, tx`円のループでは、底と頂上で力の差がちょうど体重の 6 倍になります。大きさにも速さにもよりません。しずく形は、きつい曲がりを、列車が遅くなる頂上のために取っておきます。`));
        st.set3?.(I);
      };
      st.show = show; st.Tm = Tm; st.tNow = tt; if (!st.anim) st.anim = L.animator(st.bar, (dt, t, lab) => { lab.textContent = T('half of real speed', '実際の半分の速さ'); if (dt === 0) return true; st.tNow += dt * 0.5; if (st.tNow > st.Tm) st.tNow = 0; st.show(st.tNow); return true; }, { autoplay: false, playLabel: T('Send both trains', '2 本の列車を走らせる') });
      st.set3 = null; const span = 15 + v.D * 0.55, X0 = phone ? [0, 0] : [-span, span], Z0 = phone ? [27, -7] : [0, 0], CT = -13;
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 1.25 : 0.5, maxH: phone ? 560 : 520, camera: phone ? [2.0, -15.5, 3.4] : [1.4, -11.5, 1.6], target: phone ? [0, 0, 0.9] : [0, 0, -0.32], fov: 30, minDistance: 2, envIntensity: 0.95, shadows: !phone,
        label: T('3D circular loop and teardrop loop side by side with ribbons showing the force on the rider. Drag to rotate; drag the gold point to change the height.', '円のループとしずく形のループの 3D 比較。帯が乗客にかかる力を表します。ドラッグで回転、金色の点をドラッグすると高さが変わります。'),
        init(S) {
          const TH = S.THREE, P = (st.P = {}); P.tr = [0, 1].map(() => track(S, NL + 1, U2, K2, 76)); P.train = makeTrain(S, 6, U2 * K2); P.cols = sticks(S, 40, 0.05, white(S), 14); P.foot = sticks(S, 40, 0.12, concrete(S), 20);
          P.rib = [0, 1].map(() => { const g = new TH.BufferGeometry(), n = NL + 1, idx = []; g.setAttribute('position', new TH.BufferAttribute(new Float32Array(n * 6), 3)); g.setAttribute('color', new TH.BufferAttribute(new Float32Array(n * 6), 3)); for (let i = 0; i < n - 1; i++) idx.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2); g.setIndex(idx); g.setAttribute('normal', new TH.BufferAttribute(new Float32Array(n * 6).map((_, i) => (i % 3 === 1 ? -1 : 0)), 3)); const m = new TH.Mesh(g, new TH.MeshBasicMaterial({ vertexColors: true, side: TH.DoubleSide, transparent: true, opacity: 0.86 })); m.frustumCulled = false; S.add(m); return m; }); P.edge = [0, 1].map(() => S.lines([[[0, 0, 0], [0, 0, 1]]], { c: 'ink', opacity: 0.55, w: 1.4 }));
          st.lb = [S.label('', [0, 0, 0], { align: 'middle' }), S.label('', [0, 0, 0], { align: 'middle' })]; st.knob = S.handle([0, 0, 0], { c: 'hl', r: 0.1, plane: [[0, 1, 0], [0, 0, 0]], onDrag: (q) => { const D1 = clamp(q.z / U2 - CT - st.z1 - 1.8, 12, 26); ctx.set('D', Math.round(D1 * 2) / 2); return st.kp(D1); } }); S.settle(4500);
        },
        update(S) {
          const P = st.P, W = (q) => [q[0] * U2, q[1] * U2, (q[2] + CT) * U2]; st.z1 = Z0[1]; const FR = LS.map((l, i) => loopFrames(l, X0[i] - (l.pts[NL].x - 14) / 2, 3.4).map((f0) => ({ ...f0, p: [f0.p[0], f0.p[1], f0.p[2] + Z0[i]] }))); const co = [], ft = [];
          FR.forEach((F, i) => {
            P.tr[i].lay(F, W); const l = LS[i], pos = P.rib[i].geometry.attributes.position, col = P.rib[i].geometry.attributes.color, eg = [], cs = []; let prev = null;
            l.pts.forEach((p, j) => { const f0 = F[j], w = p.ok ? p.f : 0, a = W(add(f0.p, f0.u, -1.15 * K2)), b = add(a, f0.u, -Math.min(8, Math.abs(w)) * RIB); pos.setXYZ(2 * j, ...a); pos.setXYZ(2 * j + 1, ...b); const c = gColor(S, p.f); col.setXYZ(2 * j, c.r, c.g, c.b); col.setXYZ(2 * j + 1, c.r, c.g, c.b); if (prev) eg.push([prev, b]); prev = b; }); void cs; pos.needsUpdate = col.needsUpdate = true; P.edge[i].update(eg);
            const zg = Z0[i]; for (const jx of [6, 30, NL - 30, NL - 6]) { const q = F[jx].p; void q; } const topJ = l.pts.indexOf(l.top), qt = F[topJ].p; for (const s of [-1, 1]) { const foot = [qt[0] + 1.5 * s, 6.5, zg - 3]; co.push([W(foot), W([qt[0], qt[1] + 0.3, qt[2] + 1.0]), 0.05]); ft.push([W([foot[0], foot[1], zg - 3.3]), W([foot[0], foot[1], zg - 2.4])]); }
            st.lb[i].set([W(qt)[0], 0, (zg + CT - 7.4) * U2], i ? T('teardrop', 'しずく形') : T('circle', '円'));
          });
          P.cols.lay(co); P.foot.lay(ft); const tp = FR[1][LS[1].pts.indexOf(LS[1].top)].p; st.kp = (D1) => W([tp[0], tp[1], D1 + Z0[1] + 1.8]); st.knob.at(st.kp(v.D));
          st.set3 = (I) => { I.forEach((j0, i) => { const F = FR[i], dj = Math.round((2.85 * K2) / LS[i].ds); for (let c = 0; c < 3; c++) { const f0 = F[clamp(j0 + (1 - c) * dj, 0, NL)]; const over = j0 + (1 - c) * dj, ex = over < 0 ? over * LS[i].ds : over > NL ? (over - NL) * LS[i].ds : 0; P.train.set(3 * i + c, f0, W(add(f0.p, f0.t, ex))); } }); P.train.done(); S.invalidate(); };
          show(tt);
        },
        fallback() { st.v3.replaceChildren(); const h = L.fig(st.v3, { x: [-60, 60], y: [-3, 33], equal: true, axes: false, grid: false, maxH: 340 }); LS.forEach((l, i) => { const x0 = (i ? 28 : -28) - (l.pts[NL].x - 14) / 2; h.line(l.pts.map((p) => [x0 + p.x, p.z]), { c: i ? 'c1' : 'c2', w: 3 }); const p = l.pts[idxOf(l, tt)]; h.dot(x0 + p.x, p.z, { c: 'hl', r: 7 }); }); },
      });
      show(tt);
    },
  };

  /* ================= 3. a turn, a roll and a hill (3D) ================= */
  const U3 = 0.52, UF = 0.235;                                      // the close views are drawn at 0.52 units per meter, the hill smaller
  D['rc-banking'] = {
    three: true,
    render(ctx, v) {
      const st = frames(ctx), flat = isFlat(st), el = Math.round(v.el), tn = turnF(v.v, v.bank), phone = (ctx.host.clientWidth || 900) < 560; st.p = v.p; const U = el === 2 ? UF * 0.62 : U3;
      const HX = 40, state = (p) => { if (el === 0) return { seat: tn.seat, side: tn.side }; if (el === 1) return rollF(v.v, v.off, p); const h = hillF(v.v, (2 * p - 1) * HX); return { seat: h.seat, side: 0, x: (2 * p - 1) * HX, ...h }; };
      L.setText(st.cap1, [flat ? T('The forces on a rider in the turn, from behind.', 'カーブで乗客にかかる力を後ろから見た図です。') : T('A car in a flat curve of radius 22 m, seen from the front. The orange arrow is the push the rider needs; the blue part comes through the seat, the violet part from the side. Drag the gold point to bank the track.', '半径 22 m の水平なカーブを走る車両を前から見たものです。オレンジの矢印は乗客に必要な力で、青い成分は座席から、紫の成分は横から受けます。金色の点をドラッグすると線路が傾きます。'),
        T('A full roll while the train runs straight on. The gold line is the axis of the roll. When it passes through the rider’s heart, the rider turns on the spot and the track winds round. Move the axis down to the rails and the rider is swung in a circle.', '列車がまっすぐ進みながら 1 回転します。金色の線が回転の軸です。軸が乗客の心臓を通ると、乗客はその場で回り、線路がまわりを巻きます。軸をレールの高さまで下げると、乗客は円を描いて振り回されます。'),
        T('A hill drawn for 16 m/s. Its top follows the path a ball would take if thrown at that speed. At that speed the train falls as the track falls, and nobody is pressed into the seat.', '16 m/s のために描いた丘です。頂上付近は、その速さで投げたボールの道筋と同じ形です。その速さでは、線路が下がるのと同じだけ列車も落ちるので、だれも座席に押しつけられません。')][el]);
      L.setText(st.cap2, [T('Sideways push on the rider against the bank angle. It vanishes at one angle, which depends only on speed and radius.', '線路の傾きに対する、乗客への横向きの力です。0 になる角度は 1 つで、速さと半径だけで決まります。'), T('The push through the seat (blue) and from the side (violet) during the roll. Dashed: the axis at the heart.', '回転中に座席から受ける力（青）と横から受ける力（紫）です。破線は軸が心臓を通る場合です。'), T('Push of the seat along the hill at this speed (blue) and at 16 m/s (dashed).', 'この速さで丘を越えるときに座席が押す力（青）と、16 m/s の場合（破線）です。')][el]);
      L.setText(st.cap3, [T('The angle at which the side push vanishes, for every speed.', '横向きの力が消える角度を、速さごとに示したものです。'), T('How far the axis lies from the heart, and the largest push that the rider feels.', '軸と心臓の距離と、乗客が感じる最大の力です。'), T('Push of the seat at the top of the hill, for every speed.', '丘の頂上で座席が押す力を、速さごとに示したものです。')][el]);
      st.g1.replaceChildren(); st.g2.replaceChildren(); st.leg.replaceChildren(); let f, g, mark = () => {}; const wl = T('× weight', '× 体重');
      if (el === 0) {
        f = L.fig(st.g1, { x: [0, 85], y: [-1.5, 3.5], aspect: 0.6, maxH: 270, xlabel: T('bank (°)', '傾き（°）'), ylabel: wl }); f.hline(0, { c: 'muted', w: 1, layer: 'under' }); f.line(L.sample(0, 85, 120, (b) => [b, turnF(v.v, b).side]), { c: 'c4', w: 2.4 }); f.line(L.sample(0, 85, 120, (b) => [b, turnF(v.v, b).seat]), { c: 'c1', w: 2.4 }); if (tn.best < 85) f.vline(tn.best, { c: 'c3', w: 1.4, dash: '5 4', layer: 'under' }); f.handle(v.bank, clamp(tn.side, -1.5, 3.5), { c: 'hl', axis: 'x', bounds: [0, 85, -1.5, 3.5], label: T('bank', '傾き'), onDrag: (x) => ctx.set('bank', Math.round(x)) });
        g = L.fig(st.g2, { x: [8, 26], y: [0, 90], aspect: 0.6, maxH: 270, xlabel: T('speed (m/s)', '速さ（m/s）'), ylabel: '°' }); g.line(L.sample(8, 26, 100, (q) => [q, turnF(q, 0).best]), { c: 'c3', w: 2.4 }); g.dot(v.v, v.bank, { c: 'hl', r: 6 }); g.dot(v.v, tn.best, { c: 'c3', r: 4.5 });
      } else if (el === 1) {
        const mx = 1.4 + Math.max(1, v.off) * 5; f = L.fig(st.g1, { x: [0, 360], y: [-Math.max(1.6, 1.3 + mxA(v.v, v.off)), Math.max(1.6, 1.3 + mxA(v.v, v.off) * 0.4)], aspect: 0.6, maxH: 270, xlabel: T('angle of the roll (°)', '回転の角度（°）'), ylabel: wl, ticksX: [0, 90, 180, 270, 360].map((q) => [q, String(q)]) }); void mx; f.hline(0, { c: 'muted', w: 1, layer: 'under' });
        const cu = (off, k, o) => f.line(L.sample(0, 1, 200, (p) => { const r = rollF(v.v, off, p); return [r.a / DEG, r[k]]; }), o); cu(0, 'seat', { c: 'c1', w: 1.4, dash: '5 4' }); cu(0, 'side', { c: 'c4', w: 1.4, dash: '5 4' }); cu(v.off, 'seat', { c: 'c1', w: 2.4 }); cu(v.off, 'side', { c: 'c4', w: 2.4 }); mark = (s) => { f.clear('over'); f.dot(s.a / DEG, s.seat, { c: 'hl', r: 5.5 }); f.dot(s.a / DEG, s.side, { c: 'hl', r: 5.5 }); };
        const big = (o) => Math.max(...L.seq(120, (i) => { const r = rollF(v.v, o, i / 119); return Math.hypot(r.seat, r.side); })); g = L.fig(st.g2, { x: [0, 1.5], y: [0, Math.max(4, Math.ceil(big(1.5)))], aspect: 0.6, maxH: 270, xlabel: T('axis below the heart (m)', '心臓から軸までの距離（m）'), ylabel: wl }); g.line(L.sample(0, 1.5, 60, (o) => [o, big(o)]), { c: 'c2', w: 2.4 }); g.handle(v.off, big(v.off), { c: 'hl', axis: 'x', bounds: [0, 1.5, 0, 9], label: T('axis', '軸'), onDrag: (x) => ctx.set('off', Math.round(x * 20) / 20) });
      } else {
        const ok = (sp) => L.seq(300, (i) => { const x = -HX + (2 * HX * i) / 299; return [x, clamp(hillF(sp, x).seat, -2, 6)]; }); f = L.fig(st.g1, { x: [-HX, HX], y: [-2, 6], aspect: 0.6, maxH: 270, xlabel: T('distance from the top (m)', '頂上からの距離（m）'), ylabel: wl }); f.hline(0, { c: 'muted', w: 1, layer: 'under' }); f.line(ok(VD), { c: 'c1', w: 1.4, dash: '5 4' }); f.line(ok(v.v), { c: 'c1', w: 2.4 }); mark = (s) => { f.clear('over'); f.dot(s.x, clamp(s.seat, -2, 6), { c: 'hl', r: 5.5 }); };
        g = L.fig(st.g2, { x: [8, 26], y: [-2, 1.2], aspect: 0.6, maxH: 270, xlabel: T('speed at the top (m/s)', '頂上の速さ（m/s）'), ylabel: wl }); g.hline(0, { c: 'muted', w: 1, layer: 'under' }); g.line(L.sample(8, 26, 100, (q) => [q, 1 - (q / VD) ** 2]), { c: 'c1', w: 2.4 }); g.handle(v.v, clamp(1 - (v.v / VD) ** 2, -2, 1.2), { c: 'hl', axis: 'x', bounds: [8, 26, -2, 1.2], label: T('speed', '速さ'), onDrag: (x) => ctx.set('v', Math.round(x * 2) / 2) });
      }
      L.legend(st.leg, [{ c: 'c2', label: T('whole push on the rider', '乗客にかかる力の全体') }, { c: 'c1', label: T('through the seat', '座席から') }, ...(el < 2 ? [{ c: 'c4', label: T('from the side', '横から') }] : []), ...(el === 0 ? [{ c: 'c3', label: T('no side push', '横向きの力が 0') }] : [])]);
      const show = (p) => {
        const s = state(p); mark(s); ctx.readout(el === 0 ? [{ k: T('speed', '速さ'), v: `${fmt(v.v, 1)} m/s` }, { k: T('through the seat', '座席から'), v: `${fmt(tn.seat, 2)} ×` }, { k: T('from the side', '横から'), v: `${fmt(tn.side, 2)} ×`, tone: Math.abs(tn.side) < 0.06 ? 'good' : 'key' }, { k: T('right bank for this speed', 'この速さに合う傾き'), v: `${fmt(tn.best, 1)}°` }]
          : el === 1 ? [{ k: T('angle', '角度'), v: `${fmt(s.a / DEG, 0)}°` }, { k: T('through the seat', '座席から'), v: `${fmt(s.seat, 2)} ×`, tone: 'key' }, { k: T('from the side', '横から'), v: `${fmt(s.side, 2)} ×` }, { k: T('axis below the heart', '心臓から軸まで'), v: `${fmt(v.off, 2)} m` }, { k: T('rate of roll', '回転の速さ'), v: `${fmt(s.w / DEG, 0)} °/s` }]
            : [{ k: T('speed at the top', '頂上の速さ'), v: `${fmt(v.v, 1)} m/s` }, { k: T('speed here', 'ここでの速さ'), v: `${fmt(s.v, 1)} m/s` }, { k: T('seat pushes with', '座席が押す力'), v: `${fmt(s.seat, 2)} ×`, tone: 'key' }, { k: T('at the top', '頂上で'), v: `${fmt(1 - (v.v / VD) ** 2, 2)} ×` }],
        el === 0 ? (tn.side > 0.06 ? T('Too little bank: the riders are pressed against the outer side of the car.', '傾きが足りません。乗客は車両の外側に押しつけられます。') : tn.side < -0.06 ? T('Too much bank for this speed: the riders slide toward the inside.', 'この速さには傾きすぎです。乗客は内側へ滑ります。') : T('All of the push comes straight up through the seat. A cup of water on the floor would not spill.', '力はすべて座席からまっすぐに来ます。床に置いたコップの水もこぼれません。'))
          : el === 1 ? (v.off < 0.03 ? T('The heart moves in a straight line, so the push on it stays exactly one weight, straight up from the ground. Only its direction in the car changes.', '心臓はまっすぐ進むので、かかる力はつねに体重の 1 倍で、地面から真上を向いています。変わるのは、車両から見た向きだけです。') : T(tx`The heart now goes round a circle of radius ${fmt(v.off, 2)} m, and the swing adds up to \(r\omega^2/g=${fmt((v.off * (rollW(0.5) * v.v / ROLL_L) ** 2) / GR, 1)}\) weights in the middle of the roll.`, tx`心臓は半径 ${fmt(v.off, 2)} m の円を描き、回転の中央では \(r\omega^2/g=${fmt((v.off * (rollW(0.5) * v.v / ROLL_L) ** 2) / GR, 1)}\) 倍の力が加わります。`))
            : Math.abs(v.v - VD) < 0.3 ? T('Over 48 m of track the riders are in free fall. They float although gravity is as strong as ever.', '48 m の区間で、乗客は自由落下しています。重力は変わらないのに、体が浮きます。') : v.v > VD ? T('Faster than the hill was drawn for: the riders would fly off, and the lap bar pulls them down.', '設計より速いので、乗客は飛び出そうとし、安全バーが押さえます。') : T('Slower than the hill was drawn for: the seat still carries part of the weight.', '設計より遅いので、体重の一部をまだ座席が支えています。'));
        st.set3?.(s, p);
      };
      st.show = show; if (!st.anim) st.anim = L.animator(st.bar, (dt, t, lab) => { lab.textContent = T('a third of real speed', '実際の 3 分の 1 の速さ'); if (dt === 0) return true; st.p = mod(st.p + dt * (st.rate || 0.12), 1); st.show(st.p); return true; }, { autoplay: false, playLabel: T('Run the car', '車両を走らせる') }); st.bar.style.display = el === 0 ? 'none' : ''; if (el === 0) st.anim.pause(); st.rate = el === 2 ? v.v / 80 / 3 : v.v / ROLL_L / 3; st.set3 = null;
      const cams = [[4.3, -1.5, 1.5], [3.4, -7.6, 2.2], [2.2, -11.0, 2.2]], tg = [[-0.35, 0.05, 0.17], [0.1, 0, 0.0], [0, 0, -0.45]], cf = phone ? 1.55 : 1;
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.95 : 0.52, maxH: 520, camera: cams[el].map((x, i) => tg[el][i] + (x - tg[el][i]) * cf), target: tg[el], fov: 30, minDistance: 1.2, envIntensity: 0.95,
        label: T('3D roller coaster car in a banked turn, a roll or on a hill, with the forces on a rider. Drag to rotate.', '傾いたカーブ、回転、丘を走るジェットコースターの車両と、乗客にかかる力の 3D 表示。ドラッグで回転します。'),
        init(S) {
          const P = (st.P = {}); P.n = 181; P.tr = track(S, P.n, U3, 1, 64); P.trH = track(S, P.n, UF * 0.62, 1.7, 90); P.train = makeTrain(S, 1, U3); P.trainH = makeTrain(S, 3, UF * 0.62 * 1.7); P.cols = sticks(S, 60, 0.05, white(S), 14); P.foot = sticks(S, 60, 0.1, concrete(S), 18);
          P.A = [S.arrow([0, 0, 0], [0, 0, 1], { c: 'c2', r: 0.032, glow: 0.2 }), S.arrow([0, 0, 0], [0, 0, 1], { c: 'c1', r: 0.026, glow: 0.2 }), S.arrow([0, 0, 0], [0, 0, 1], { c: 'c4', r: 0.026, glow: 0.2 })]; P.axis = S.tube([[-4.6, 0, 0], [4.6, 0, 0]], { c: 'hl', r: 0.014, glow: 0.4 }); P.ball = S.sphere([0, 0, 0], 0.06, { c: 'hl', glow: 0.4 });
          st.knob = S.handle([0, 0, 0], { c: 'hl', r: 0.08, plane: [[1, 0, 0], [0, 0, 0]], onDrag: (q) => { const b = clamp(Math.atan2(q.z + 0.5, Math.abs(q.y) < 1e-3 ? 1e-3 : -q.y) / DEG, 0, 85); ctx.set('bank', Math.round(b)); return st.kb(b); } }); P.lev = S.lines([[[0, 0, 0], [0, 0, 1]]], { c: 'hl', opacity: 0.9, w: 2 }); st.el = -1; S.settle(4500);
        },
        update(S) {
          const P = st.P, hill = el === 2; if (st.el !== el) { const first = st.el < 0; st.el = el; for (const q of P.tr.parts) q.visible = !hill; for (const q of P.trH.parts) q.visible = hill; P.train.show(!hill); P.trainH.show(hill); P.axis.visible = P.ball.visible = el === 1; st.knob.enable(el === 0); P.cols.visible = P.foot.visible = true; if (!first) S.look(cams[el].map((x, i) => tg[el][i] + (x - tg[el][i]) * cf), tg[el], true); st.refit = true; }
          let Fr, W, zG; const n = P.n;
          if (el === 0) { // a circle to the rider's left, turning about the rail-level center line; the car stands at x = 0
            const b = v.bank * DEG; W = (q) => [q[0] * U3, q[1] * U3, q[2] * U3 - 0.5]; Fr = (a) => { const t = [Math.cos(a), Math.sin(a), 0], in0 = [-Math.sin(a), Math.cos(a), 0]; return { p: [RTURN * Math.sin(a), RTURN * (1 - Math.cos(a)), 0], t, u: add(mul([0, 0, 1], Math.cos(b)), in0, Math.sin(b)), b: add(mul(in0, Math.cos(b)), [0, 0, 1], -Math.sin(b)) }; }; const F = L.seq(n, (i) => Fr(-0.36 + (0.52 * i) / (n - 1))); P.tr.lay(F, W); zG = -2.4; }
          else if (el === 1) { W = (q) => [q[0] * U3 * 0.4, q[1] * U3, q[2] * U3]; const sx = 0.4; Fr = (u) => { const a = rollAng(u), up = [0, Math.sin(a), Math.cos(a)], h = [ROLL_L * (u - 0.5), 0, 0], ce = add(h, [0, 0, 0], 0); return { p: add(ce, up, v.off - HEART), t: [1, 0, 0], u: up, b: [0, Math.cos(a), -Math.sin(a)] }; }; void sx; const F = L.seq(n, (i) => Fr(-0.02 + (1.04 * i) / (n - 1))); P.tr.lay(F, W); zG = -3.0; }
          else { const k = UF * 0.62; W = (q) => [q[0] * k, q[1] * k, q[2] * k + 1.0]; Fr = (u) => { const x = (2 * u - 1) * HX, s = hillF(v.v, x).slope; return { p: [x, 0, hillZ(x)], t: [Math.cos(s), 0, Math.sin(s)], u: [-Math.sin(s), 0, Math.cos(s)], b: [0, 1, 0] }; }; const F = L.seq(n, (i) => Fr(-0.02 + (1.04 * i) / (n - 1))); P.trH.lay(F, W); zG = -28; }
          const co = [], ft = [], put = (top, dy, r) => { for (const s of dy ? [-1, 1] : [0]) { const a = W([top[0], top[1] + s * dy, zG]), t3 = W(top); co.push([a, t3, r]); ft.push([[a[0], a[1], a[2] - 0.03], [a[0], a[1], a[2] + 0.09]]); } };
          if (el === 0) for (const a of [-0.3, -0.12, 0.08]) { const f0 = Fr(a), t3 = add(f0.p, f0.u, -0.66); const o = W(add(t3, [0, 0, 0], 0)), bs = W([t3[0], t3[1] - 0.6, zG]); co.push([bs, o, 0.055]); ft.push([[bs[0], bs[1], bs[2] - 0.03], [bs[0], bs[1], bs[2] + 0.1]]); } else if (el === 1) for (const u of [0.02, 0.98]) put(add(Fr(u).p, Fr(u).u, -0.66), 0.7, 0.045); else for (let u = 0.04; u < 0.98; u += 0.092) { const f0 = Fr(u); put(add(f0.p, f0.u, -0.62 * 1.7), 0.14 * (f0.p[2] - zG), 0.028); }
          P.cols.lay(co); P.foot.lay(ft); if (st.refit) { st.refit = false; }
          if (el === 1) { const zA = W([0, 0, -HEART + HEART])[2]; void zA; P.axis.update([[-ROLL_L * 0.53 * U3 * 0.4, 0, 0], [ROLL_L * 0.53 * U3 * 0.4, 0, 0]]); }
          st.kb = (b) => { const a = b * DEG; return [W([0, 0, 0])[0], -1.35 * Math.cos(a), 1.35 * Math.sin(a) - 0.5 + 0.0]; }; P.lev.visible = el === 0; if (el === 0) { const kp = st.kb(v.bank); st.knob.at(kp); P.lev.update([[W([0, 0, 0]), kp]]); }
          const sc = hill ? 0.62 : 0.62;
          st.set3 = (s, p) => {
            let fr, heart; if (el === 0) { fr = Fr(0); P.train.set(0, fr, W(fr.p)); P.train.done(); heart = add(add(W(fr.p), fr.u, HEART * U3), fr.t, -0.36 * U3); }
            else if (el === 1) { fr = Fr(p); P.train.set(0, fr, W(fr.p)); P.train.done(); heart = add(W(fr.p), fr.u, HEART * U3); P.ball.at(heart); }
            else { const du = (2.85 * 1.7) / (2 * HX); for (let c = 0; c < 3; c++) { const q = Fr(p + (1 - c) * du); P.trainH.set(c, q, W(q.p)); } P.trainH.done(); fr = Fr(p); heart = add(W(fr.p), fr.u, 1.75 * 1.7 * UF * 0.62); }
            const o = hill ? heart : add(heart, el === 0 ? fr.t : [0, 0, 0], el === 0 ? 0.55 * U3 : 0), ff = add(mul(fr.u, s.seat), fr.b, s.side); P.A[0].set(o, mul(ff, sc)); P.A[1].set(o, mul(fr.u, s.seat * sc)); P.A[2].set(o, mul(fr.b, s.side * sc)); P.A[1].visible = P.A[1].visible && el < 2; if (Math.abs(s.side) < 0.03 || el === 2) P.A[2].visible = false; if (Math.abs(s.side) < 0.03 && el < 2) P.A[1].visible = false; S.invalidate();
          };
          show(v.p);
        },
        fallback() { st.v3.replaceChildren(); const h = L.fig(st.v3, { x: [-2.4, 2.4], y: [-1.6, 2.8], equal: true, axes: false, grid: false, maxH: 340 }), s = state(v.p), a = el === 0 ? v.bank * DEG : el === 1 ? s.a : 0, up = [-Math.sin(a), Math.cos(a)], lf = [-Math.cos(a), -Math.sin(a)]; h.seg([-0.9 * lf[0], -0.9 * lf[1]], [0.9 * lf[0], 0.9 * lf[1]], { c: 'ink', w: 4 }); h.circle(0.9 * up[0], 0.9 * up[1], 0.24, { c: 'c2', fill: true, fo: 0.5 }); const o = [0.9 * up[0], 0.9 * up[1]]; h.arrow(o, [o[0] + up[0] * s.seat, o[1] + up[1] * s.seat], { c: 'c1', w: 3 }); if (el < 2 && Math.abs(s.side) > 0.03) h.arrow(o, [o[0] + lf[0] * s.side, o[1] + lf[1] * s.side], { c: 'c4', w: 3 }); },
      });
      show(v.p);
    },
  };
  function mxA(v, off) { return (off * (rollW(0.5) * v / ROLL_L) ** 2) / GR; }
})();
