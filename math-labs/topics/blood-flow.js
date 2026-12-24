'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  /* ---------------- models (no DOM) ----------------
   * Arterial windkessel with three elements: C dPc/dt = Q - Pc/R, P = Pc + Zc Q, periodic steady state in closed form.
   * Pulse wave in a thin elastic tube: Moens-Korteweg speed, characteristic impedance, reflection where the area changes,
   *   and Womersley's oscillating velocity profile.
   * Stenosis: Young and Tsai's pressure drop in series with a coronary bed that dilates to keep its flow.
   * Units: mmHg, mL, s in the first model; SI in the others unless a name says otherwise.
   */
  const MMHG = 133.322, RHO = 1060, MU = 0.004, ZC = 0.06;                  // blood in large vessels: 1060 kg/m3, 4 mPa s
  const NW = 600;
  function inflow(t, hr, sv) { const Tb = 60 / hr, ts = ejection(hr), s = ((t % Tb) + Tb) % Tb; if (s >= ts) return 0; const u = s / ts; return (sv / ts) * (PI ** 2 / 4) * Math.sin(PI * Math.pow(u, 0.75)) * SHAPE; }
  const ejection = (hr) => 0.39 - 0.0013 * hr;                              // s, about 0.30 at 70 beats a minute
  const SHAPE = (() => { let s = 0; const n = 20000; for (let i = 0; i < n; i++) s += Math.sin(PI * Math.pow((i + 0.5) / n, 0.75)); return 1 / ((s / n) * (PI ** 2 / 4)); })();
  function windkessel(hr, sv, C, R) {
    const Tb = 60 / hr, dt = Tb / NW, k = Math.exp(-dt / (R * C)), qi = [], pc = [0]; for (let i = 0; i <= NW; i++) qi.push(inflow(i * dt, hr, sv)); qi[NW] = qi[0];
    // exact step for an inflow that is constant over the step; the periodic start value follows from linearity
    const mid = (i) => inflow((i + 0.5) * dt, hr, sv); for (let i = 0; i < NW; i++) pc.push(pc[i] * k + mid(i) * R * (1 - k));
    const p0 = pc[NW] / (1 - Math.exp(-Tb / (R * C))); const P = [], out = []; for (let i = 0; i <= NW; i++) { const c = pc[i] + p0 * Math.exp((-i * dt) / (R * C)); P.push(c + ZC * qi[i]); out.push(c / R); pc[i] = c; }
    const sys = Math.max(...P), dia = Math.min(...P); let m = 0; for (let i = 0; i < NW; i++) m += (pc[i] + pc[i + 1]) / 2 + ZC * (qi[i] + qi[i + 1]) / 2;
    return { Tb, ts: ejection(hr), P, pc, qi, out, sys, dia, pp: sys - dia, mean: m / NW, co: (hr * sv) / 1000, tau: R * C, stored: C * (Math.max(...pc) - Math.min(...pc)), at: (t) => { const x = ((((t / Tb) % 1) + 1) % 1) * NW, i = Math.min(NW - 1, Math.floor(x)), f = x - i, g = (a) => lerp(a[i], a[i + 1], f); return { P: g(P), pc: g(pc), qi: g(qi), out: g(out) }; } };
  }
  // blood ejected so far in the beat (fraction), then refilling through diastole, fast at first
  function lvVolume(t, hr, sv, edv = 120) { const Tb = 60 / hr, ts = ejection(hr), s = ((t % Tb) + Tb) % Tb; if (s < ts) { const u = s / ts, n = 60; let a = 0; for (let i = 0; i < n; i++) a += Math.sin(PI * Math.pow((u * (i + 0.5)) / n, 0.75)); return edv - sv * clamp(((a * u) / n) * (PI ** 2 / 4) * SHAPE, 0, 1); } const f = clamp((s - ts - 0.06) / (Tb - ts - 0.06), 0, 1); return edv - sv + sv * (0.75 * smooth(0, 0.45, f) + 0.25 * smooth(0.7, 1, f)); }
  // elastic tube
  const waveSpeed = (E, h, r) => Math.sqrt((E * h) / (2 * RHO * r));
  const reflect = (beta) => (1 - beta) / (1 + beta);                        // total daughter area over parent area, equal wave speed
  const TUBE = { r: 0.01, h: 0.0012, L: 0.6, W: 0.022, x0: -0.01, P: 40 * MMHG };
  // a short pressure pulse launched at x = 0, with the wave thrown back by the fork at x = L; the heart end absorbs
  const bump = (s) => (Math.abs(s) < 1 ? Math.cos((PI * s) / 2) ** 2 : 0);
  function pulse(x, t, c, G) { const W = TUBE.W, t0 = W; const f = bump((t - t0 - x / c) / W), b = bump((t - t0 - (2 * TUBE.L - x) / c) / W); return { p: TUBE.P * (f + G * b), u: (TUBE.P / (RHO * c)) * (f - G * b) }; }
  function beyond(s, t, c, G) { return { p: TUBE.P * (1 + G) * bump((t - TUBE.W - (TUBE.L + s) / c) / TUBE.W) }; }
  // where a red cell that starts at x0 is at time t
  function cellPath(x0, c, G, tEnd, n = 400) { const dt = tEnd / n, out = [[0, x0]]; let x = x0; for (let i = 0; i < n; i++) { const k1 = pulse(x, i * dt, c, G).u, k2 = pulse(x + (k1 * dt) / 2, (i + 0.5) * dt, c, G).u; x += dt * k2; out.push([(i + 1) * dt, x]); } return out; }
  // complex Bessel J0 by its series, for z = alpha i^(3/2) r
  const cm = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], cd = (a, b) => { const m = b[0] ** 2 + b[1] ** 2; return [(a[0] * b[0] + a[1] * b[1]) / m, (a[1] * b[0] - a[0] * b[1]) / m]; };
  function j0(al) { const w = [0, (al * al) / 4]; /* -(z^2)/4 with z^2 = i^3 al^2 = -i al^2 */ let t = [1, 0], s = [1, 0]; for (let k = 1; k < 120; k++) { t = cm(t, w); t = [t[0] / (k * k), t[1] / (k * k)]; s = [s[0] + t[0], s[1] + t[1]]; if (Math.hypot(...t) < 1e-17 * Math.hypot(...s)) break; } return s; }
  const alpha = (r, hr) => r * Math.sqrt((TAU * (hr / 60) * RHO) / MU);
  // oscillating part for a pressure gradient G cos(wt): u = Re[ G/(i w rho) (1 - J0(y)/J0(1)) e^{iwt} ], in units of G a^2 / (4 mu)
  function womersley(y, phase, al) { const q = cd(j0(al * y), j0(al)), a = [1 - q[0], -q[1]], k = cd(a, [0, (al * al) / 4]); return k[0] * Math.cos(phase) - k[1] * Math.sin(phase); }
  // stenosis: vessel diameter D0, narrowing s (fraction of the diameter), length Ls
  const CORO = { D0: 0.003, Pa: 90, Pv: 5, Qr: 50, Qh: 180 };
  function ytDrop(Qml, s, Ls, D0 = CORO.D0) {                               // mmHg for a flow in mL/min
    const Q = (Qml * 1e-6) / 60, Ds = D0 * (1 - s), A0 = (PI * D0 * D0) / 4, As = (PI * Ds * Ds) / 4, La = 0.83 * Ls + 1.64 * Ds, Kv = ((32 * La) / D0) * (A0 / As) ** 2, V = Q / A0;
    const visc = s <= 0 ? 0 : (Kv * MU * V) / D0 - (32 * MU * La * V) / D0 ** 2, turb = 1.52 * 0.5 * RHO * (A0 / As - 1) ** 2 * V * V; return { visc: visc / MMHG, turb: turb / MMHG, total: (visc + turb) / MMHG };
  }
  function coronary(s, Ls, active) {                                        // the bed dilates down to its limit to hold the flow it wants
    const { Pa, Pv, Qr, Qh } = CORO, Rmin = (Pa - Pv) / Qh, want = active ? Qh : Qr; let Q = want;
    if (Pa - ytDrop(want, s, Ls).total - Pv < Rmin * want) { let a = 0, b = want; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (Pa - ytDrop(m, s, Ls).total - Pv > Rmin * m) a = m; else b = m; } Q = (a + b) / 2; }
    const d = ytDrop(Q, s, Ls), Pd = Pa - d.total, As = (1 - s) ** 2, V0 = (Q * 1e-6) / 60 / ((PI * CORO.D0 ** 2) / 4); return { Q, Pd, ratio: Pd / Pa, ...d, V0, Vt: V0 / As, Re: (RHO * V0 * CORO.D0) / MU, Ret: (RHO * V0 * CORO.D0) / (MU * (1 - s)), Rbed: (Pd - Pv) / Q, spare: 1 - Rmin / ((Pd - Pv) / Q), tau0: (8 * MU * V0) / CORO.D0, taut: (8 * MU * V0) / (CORO.D0 * (1 - s) ** 3), short: want - Q };
  }
  const M = { windkessel, inflow, ejection, lvVolume, waveSpeed, reflect, pulse, beyond, cellPath, j0, alpha, womersley, ytDrop, coronary, TUBE, CORO, ZC, RHO, MU, MMHG };
  (window.LabModels = window.LabModels || {})['blood-flow'] = M;

  /* ---------------- shapes shared by the scenes ---------------- */
  const spline = (P, n = 10) => { const out = [], at = (i) => P[clamp(i, 0, P.length - 1)]; for (let i = 0; i + 1 < P.length; i++) for (let k = 0; k < n; k++) { const t = k / n, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); out.push([0, 1, 2].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t))); } out.push(P[P.length - 1].slice()); return out; };
  // a grid of points nu by nv that can be moved in place; fn(i, j) -> [x, y, z]
  function skin(S, group, nu, nv, mat, closed = false) {
    const TH = S.THREE, g = new TH.BufferGeometry(), P = new Float32Array(nu * nv * 3), I = []; for (let i = 0; i + 1 < nu; i++) for (let j = 0; j < (closed ? nv : nv - 1); j++) { const a = i * nv + j, b = i * nv + ((j + 1) % nv); I.push(a, a + nv, b, b, a + nv, b + nv); }
    g.setAttribute('position', new TH.BufferAttribute(P, 3)); g.setIndex(I); const m = new TH.Mesh(g, mat); mat.side = TH.DoubleSide; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; group.add(m);
    m.set = (fn) => { for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const p = fn(i, j), k = (i * nv + j) * 3; P[k] = p[0]; P[k + 1] = p[1]; P[k + 2] = p[2]; } g.attributes.position.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere(); return m; };
    m.paint = (fn) => { let C = g.attributes.color; if (!C) { C = new TH.BufferAttribute(new Float32Array(nu * nv * 3), 3); g.setAttribute('color', C); } for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const c = fn(i, j); C.setXYZ(i * nv + j, c.r, c.g, c.b); } C.needsUpdate = true; return m; };
    return m;
  }
  // red cells: biconcave discs (Evans and Fung's profile), many in one draw call
  function cells(S, group, n, size, mat) {
    const TH = S.THREE, pr = [], K = 14; for (let i = 0; i <= K; i++) { const x = Math.sin(((PI / 2) * i) / K); pr.push([x, 0.5 * Math.sqrt(Math.max(0, 1 - x * x)) * (0.207161 + 2.002558 * x * x - 1.122762 * x ** 4)]); }
    const g = new TH.LatheGeometry([...pr.map(([r, y]) => new TH.Vector2(r, y)), ...pr.slice(0, -1).reverse().map(([r, y]) => new TH.Vector2(r, -y))].reverse(), 18), im = new TH.InstancedMesh(g, mat ?? S.mat('#c81a1e', { rough: 0.3, coat: 0.6 }), n), mx = new TH.Matrix4(), q = new TH.Quaternion(), e = new TH.Euler(), v = new TH.Vector3(), s = new TH.Vector3();
    im.frustumCulled = false; im.castShadow = true; group.add(im); const zero = new TH.Vector3(0, 0, 0);
    im.put = (i, p, a, b, on = true, k = 1) => { v.set(p[0], p[1], p[2]); e.set(a, b, a * 0.7 + b); q.setFromEuler(e); s.setScalar(size * k); mx.compose(v, q, on ? s : zero); im.setMatrixAt(i, mx); }; im.done = () => { im.instanceMatrix.needsUpdate = true; }; return im;
  }
  const h1 = (i) => (i * 0.8191725134) % 1, h2 = (i) => (i * 0.6710436067) % 1, h3 = (i) => (i * 0.5497004779) % 1;
  const cyl = (S, a, b, r, mat, r2 = r, seg = 28) => { const TH = S.THREE, A = new TH.Vector3(...a), B = new TH.Vector3(...b), d = B.clone().sub(A), m = new TH.Mesh(new TH.CylinderGeometry(r2, r, d.length(), seg), mat); m.position.copy(A).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new TH.Vector3(0, 1, 0), d.normalize()); m.castShadow = m.receiveShadow = true; return m; };

  /* ================= 1. the windkessel: heart, aorta, small vessels (3D) ================= */
  // everything lies in the cut plane y = 0; the back half (y > 0) is kept. 1 unit = 2 cm.
  const APEX = [-1.35, 0, -2.75], BASE = [-3.0, 0, 0.55];                    // long axis of the left ventricle
  const AX = (() => { const d = [APEX[0] - BASE[0], 0, APEX[2] - BASE[2]], l = Math.hypot(d[0], d[2]); return { l, t: [d[0] / l, 0, d[2] / l], n: [-d[2] / l, 0, d[0] / l] }; })();   // n points to the reader's right
  const AOP = spline([[-2.57, 0, 0.62], [-2.54, 0, 1.08], [-2.42, 0, 1.78], [-2.02, 0, 2.62], [-1.15, 0, 3.08], [-0.25, 0, 2.72], [0.12, 0, 1.85], [0.16, 0, 0.7], [0.2, 0, -0.6], [0.24, 0, -1.7]], 9);
  const AOL = (() => { const s = [0]; for (let i = 1; i < AOP.length; i++) s.push(s[i - 1] + Math.hypot(AOP[i][0] - AOP[i - 1][0], AOP[i][2] - AOP[i - 1][2])); return s; })(), AOT = AOL[AOL.length - 1];
  const aoAt = (s) => { s = clamp(s, 0, AOT); let i = 1; while (i < AOL.length - 1 && AOL[i] < s) i++; const f = (s - AOL[i - 1]) / (AOL[i] - AOL[i - 1]), a = AOP[i - 1], b = AOP[i], l = Math.hypot(b[0] - a[0], b[2] - a[2]), t = [(b[0] - a[0]) / l, (b[2] - a[2]) / l]; return { p: [lerp(a[0], b[0], f), 0, lerp(a[2], b[2], f)], n: [-t[1], 0, t[0]], t: [t[0], 0, t[1]] }; };
  const aoR = (s) => lerp(0.56, 0.4, smooth(0.15, 0.95, s / AOT)) + 0.08 * Math.exp(-(((s - 0.42) / 0.28) ** 2));   // sinuses of Valsalva just above the valve
  // half-length and radius of the cavity for a volume in mL: a truncated ellipsoid twice as long as wide
  const lvShape = (V) => { const k = Math.cbrt(V / 120); return { a: AX.l * 0.86 * (0.55 + 0.45 * k), b: 1.13 * Math.pow(k, 1.28) }; };
  const cavity = (u, sh) => { const x = lerp(-0.42, 1, u); return [x * sh.a * 0.7 + 0.3 * AX.l * 1.0, sh.b * Math.sqrt(Math.max(0, 1 - x * x))]; };   // distance along the axis from the base, radius
  const lvPt = (d, r, f) => [BASE[0] + d * AX.t[0] + r * Math.cos(f) * AX.n[0], r * Math.sin(f), BASE[2] + d * AX.t[2] + r * Math.cos(f) * AX.n[2]];
  const wallT = (sh) => 0.52 * Math.pow(1.13 / sh.b, 0.95);                 // the muscle keeps its volume, so it thickens as the cavity shrinks

  function buildHeart(S, st) {
    const TH = S.THREE, g = new TH.Group(); S.add(g);
    const muscle = S.mat('#8d2c27', { rough: 0.45, coat: 0.5 }), cutM = S.mat('#b9554b', { rough: 0.6, coat: 0.2 }), lining = S.mat('#a83a38', { rough: 0.35, coat: 0.7 }), aoOut = S.mat('#dba08d', { rough: 0.4, coat: 0.6 }), aoIn = S.mat('#efc7b4', { rough: 0.35, coat: 0.6 }), valve = S.mat('#f4e6d2', { rough: 0.4, coat: 0.6 }), rim = S.mat('#e9b7a2', { rough: 0.6, coat: 0.2 });
    const nu = 34, nv = 25; st.inn = skin(S, g, nu, nv, lining); st.out = skin(S, g, nu, nv, muscle); st.cutA = skin(S, g, nu, 2, cutM); st.cutB = skin(S, g, nu, 2, cutM); st.top = skin(S, g, nv, 2, muscle);
    const ns = 90; st.ns = ns; st.aoI = skin(S, g, ns, 21, aoIn); st.aoO = skin(S, g, ns, 21, aoOut); st.rA = skin(S, g, ns, 2, rim); st.rB = skin(S, g, ns, 2, rim);
    // branches of the arch, and the left atrium behind the mitral valve
    const BR = [[1.98, [-3.0, 0.2, 4.1]], [3.02, [-1.62, 0.12, 4.25]], [3.72, [-0.55, 0.16, 4.2]]]; for (const [s, e] of BR) { const a = aoAt(s), r = aoR(s), o = [a.p[0] + a.n[0] * r * 1.03, 0.26, a.p[2] + a.n[2] * r * 1.03], o2 = [o[0] + a.n[0] * 0.4, 0.26, o[2] + a.n[2] * 0.4]; const m = new TH.Mesh(new TH.TubeGeometry(new TH.CatmullRomCurve3([o, o2, e].map((q) => new TH.Vector3(...q))), 24, s < 2.5 ? 0.21 : 0.16, 18), aoOut); m.castShadow = true; g.add(m); }
    { const r0 = 0.62, th0 = 0.76, m0 = lvPt(0.2, -0.66, 0), c = [m0[0] - AX.t[0] * r0 * Math.cos(th0), 0, m0[2] - AX.t[2] * r0 * Math.cos(th0)], pt = (r, i, f) => { const a = lerp(th0, PI, i / 24), k = r * Math.sin(a), q = r * Math.cos(a); return [c[0] + q * AX.t[0] + k * Math.cos(f) * AX.n[0], k * Math.sin(f), c[2] + q * AX.t[2] + k * Math.cos(f) * AX.n[2]]; };
      skin(S, g, 25, 25, lining).set((i, j) => pt(r0, i, (PI * j) / 24)); skin(S, g, 25, 25, muscle).set((i, j) => pt(r0 + 0.1, i, (PI * j) / 24)); for (const f of [0, PI]) skin(S, g, 25, 2, cutM).set((i, j) => pt(r0 + 0.1 * j, i, f)); skin(S, g, 25, 2, cutM).set((i, j) => pt(r0 + 0.1 * j, 0, (PI * i) / 24)); st.laC = c; st.laR = r0; }
    // aortic valve: three cusps (two seen in the cut), mitral valve: two leaflets with cords
    st.cusp = [1, -1].map(() => skin(S, g, 9, 9, valve)); st.mit = [1, -1].map(() => skin(S, g, 10, 7, valve)); st.cord = S.lines([], { c: '#f0dcc4', w: 1.6, opacity: 0.9, add: false }); g.add(st.cord);
    // the small vessels: a tree that divides again and again
    st.tree = new TH.Group(); g.add(st.tree); st.twigs = []; const rnd = (() => { let q = 7; return () => ((q = (q * 16807) % 2147483647) / 2147483647); })(), segs = [];
    const grow = (p, d, len, r, lv, parent) => { const e = [p[0] + d[0] * len, p[1] + d[1] * len, p[2] + d[2] * len], id = segs.length; segs.push({ a: p, b: e, r, lv, parent }); if (lv >= 6) return; for (const s of [1, -1]) { const a = s * lerp(0.5, 0.42, lv / 6) * (0.8 + 0.4 * rnd()), c = Math.cos(a), si = Math.sin(a), n = lv % 2 ? [d[0] * c - 0.35 * si * d[2], d[1] + 0.45 * si, d[2] * c + 0.35 * si * d[0]] : [d[0] * c - d[2] * si, d[1] * 0.8, d[2] * c + d[0] * si], l = Math.hypot(...n), u = [n[0] / l, n[1] / l, n[2] / l - 0.08]; grow(e, u, len * (0.8 + 0.1 * rnd()), r * 0.7, lv + 1, id); } };
    grow([0.24, 0, -1.66], [0, 0, -1], 0.4, 0.44, 0, -1); st.segs = segs;
    const gm = new TH.CylinderGeometry(0.7, 1, 1, 12, 1, true), im = new TH.InstancedMesh(gm, S.mat('#d98274', { rough: 0.4, coat: 0.5 }), segs.length), sp = new TH.InstancedMesh(new TH.SphereGeometry(1, 12, 8), S.mat('#d98274', { rough: 0.4, coat: 0.5 }), segs.length); im.castShadow = sp.castShadow = true; im.frustumCulled = sp.frustumCulled = false; g.add(im, sp); const up = new TH.Vector3(0, 1, 0), mx = new TH.Matrix4();
    st.setTree = (k) => { const c1 = new TH.Color('#d9988a'), c2 = new TH.Color('#b0302c'); segs.forEach((s, i) => { const A = new TH.Vector3(...s.a), B = new TH.Vector3(...s.b), d = B.clone().sub(A), l = d.length(), r = s.lv < 1 ? s.r : lerp(s.r, s.r * k, s.lv / 6); mx.compose(A.clone().addScaledVector(d, 0.5), new TH.Quaternion().setFromUnitVectors(up, d.normalize()), new TH.Vector3(r, l, r)); im.setMatrixAt(i, mx); mx.compose(B, new TH.Quaternion(), new TH.Vector3().setScalar(r * 0.7)); sp.setMatrixAt(i, mx); const c = c1.clone().lerp(c2, s.lv / 6); im.setColorAt(i, c); sp.setColorAt(i, c); }); im.material.color.set('#ffffff'); sp.material.color.set('#ffffff'); im.instanceMatrix.needsUpdate = sp.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = sp.instanceColor.needsUpdate = true; };
    st.nL = 150; st.nA = 230; st.nV = 34; st.rbc = cells(S, g, st.nL + st.nA + st.nV, 0.085); st.cp = L.seq(st.nL, (i) => ({ d: h1(i + 1), r: Math.sqrt(h2(i + 1)), f: h3(i + 1) * PI })); st.ca = L.seq(st.nA, (i) => ({ s: h1(i + 3) * AOT, r: Math.sqrt(h2(i + 3)) * 0.84, f: h3(i + 3) * PI }));
    st.pose = (V, swell, open, mOpen, tw) => {
      const sh = lvShape(V), w = wallT(sh), ci = L.seq(nu, (i) => cavity(i / (nu - 1), sh)), co = ci.map(([d, r], i) => { const u = i / (nu - 1), x = lerp(-0.42, 1, u); return [d + w * 0.8 * Math.max(0, x) ** 2.2, r + w * Math.sqrt(Math.max(0, 1 - Math.max(0, x) ** 5))]; }); co[nu - 1][1] = 0;
      st.inn.set((i, j) => lvPt(ci[i][0], ci[i][1], (PI * j) / (nv - 1))); st.out.set((i, j) => lvPt(co[i][0], co[i][1], (PI * j) / (nv - 1))); st.cutA.set((i, j) => lvPt(...(j ? co[i] : ci[i]), 0)); st.cutB.set((i, j) => lvPt(...(j ? co[i] : ci[i]), PI)); st.top.set((i, j) => lvPt(...(j ? co[0] : ci[0]), (PI * i) / (nv - 1)));
      const R = (s) => aoR(s) * (1 + swell * smooth(0, 0.7, s)), wa = 0.085; st.R = R;
      const at = (i) => { const s = (AOT * i) / (ns - 1); return [aoAt(s), R(s)]; }, sec = (i, r, f) => { const [a, r0] = at(i), q = r0 + r; return [a.p[0] + q * Math.cos(f) * a.n[0], q * Math.sin(f), a.p[2] + q * Math.cos(f) * a.n[2]]; };
      st.aoI.set((i, j) => sec(i, 0, (PI * j) / 20)); st.aoO.set((i, j) => sec(i, wa, (PI * j) / 20)); st.rA.set((i, j) => sec(i, j * wa, 0)); st.rB.set((i, j) => sec(i, j * wa, PI));
      // cusps hinge at the root of the aorta and fold back into the sinuses
      const v0 = aoAt(0.16); st.cusp.forEach((m, q) => { const s0 = q ? -1 : 1, r0 = R(0.16) * 0.985; m.set((i, j) => { const u = i / 8, f = (PI * (0.04 + 0.92 * (j / 8))) / 2, sag = Math.sin(PI * (j / 8)), r = lerp(r0, lerp(0.02, r0 * 0.86, open), Math.pow(u, 0.8)), z = lerp(0.16 - 0.2 * Math.sin(PI * u) * (1 - open) * sag, 0.0, 0) + 0.62 * u * (0.5 + 0.5 * open) - 0.05 * (1 - sag) * u, a = s0 > 0 ? f : PI - f; return [v0.p[0] + z * v0.t[0] + r * Math.cos(a) * v0.n[0], r * Math.sin(a) * 0.98, v0.p[2] + z * v0.t[2] + r * Math.cos(a) * v0.n[2]]; }); });
      // mitral leaflets hang from the left part of the base
      const mc = lvPt(ci[0][0] - 0.02, -0.62, 0), hw = 0.38; const cord = []; st.mit.forEach((m, q) => { const s0 = q ? -1 : 1, tip = []; m.set((i, j) => { const u = i / 9, y = 0.52 * Math.sin((PI * j) / 6 / 2), off = s0 * hw * lerp(1, mOpen ? lerp(0.12, 0.92, mOpen) : 0.12, u), dn = 0.78 * u * lerp(0.62, 1, mOpen), p = [mc[0] + off * AX.n[0] + dn * AX.t[0], y * lerp(1, 0.75, u), mc[2] + off * AX.n[2] + dn * AX.t[2]]; if (i === 9 && j % 2 === 0) tip.push(p); return p; }); const pap = lvPt(sh.a * 0.7 * 0.55 + 0.3 * AX.l, s0 > 0 ? sh.b * 0.2 : -sh.b * 0.86, 0); for (const p of tip) cord.push([p, [pap[0], 0.25, pap[2]]]); }); st.cord.update(cord);
      st.setCells?.(sh, ci);
    };
    st.setCells = (sh) => {
      let k = 0; for (const c of st.cp) { const u = clamp(0.04 + 0.92 * c.d, 0, 1), [d, r] = cavity(u, sh), p = lvPt(d, Math.max(0, r - 0.12) * c.r, c.f); st.rbc.put(k++, [p[0], p[1] + 0.05, p[2]], c.f * 5 + c.d * 3, c.r * 7); }
      for (const c of st.ca) { const a = aoAt(c.s), r = st.R(c.s) * c.r; st.rbc.put(k++, [a.p[0] + r * Math.cos(c.f) * a.n[0], r * Math.sin(c.f) + 0.04, a.p[2] + r * Math.cos(c.f) * a.n[2]], c.f * 4 + c.s, c.r * 9 + c.s * 0.6, c.s > 0.25); } for (let i = 0; i < st.nV; i++) { const r = (st.laR - 0.12) * Math.cbrt(h1(i + 7)), a = Math.acos(lerp(-1, 0.75, h2(i + 7))), f = h3(i + 7) * PI, kk = r * Math.sin(a), q = r * Math.cos(a); st.rbc.put(k++, [st.laC[0] + q * AX.t[0] + kk * Math.cos(f) * AX.n[0], kk * Math.sin(f) + 0.05, st.laC[2] + q * AX.t[2] + kk * Math.cos(f) * AX.n[2]], f * 5, a * 7); } st.rbc.done();
    };
    return g;
  }

  D['bf-windkessel'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); const row = L.h('div', 'lab-row is-wide', st.frame); st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1); st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2); st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2); st.cap4 = L.h('p', 'lab-cap', st.c2); st.g4 = L.h('div', '', st.c2); st.leg = L.h('div', '', st.frame); st.t = 0.17;
      }
      const W = windkessel(v.hr, v.sv, v.C, v.R); st.W = W; st.v = v;
      L.setText(st.cap1, T(tx`The left ventricle and the aorta, cut in half and laid in one plane. Blood leaves the heart in bursts; the wall of the aorta stretches to hold part of each burst, then squeezes it on through the small vessels while the heart refills. The swelling of the aorta is drawn five times larger than life, and the beat runs at a quarter of its speed.`, tx`左心室と大動脈を半分に切り、一つの平面に並べています。血液は心臓から噴き出すように出ます。大動脈の壁が伸びてその一部を受け止め、心臓が満たされる間に、細い血管へと絞り出します。大動脈のふくらみは実際の 5 倍に、拍動は 4 分の 1 の速さにしています。`));
      L.setText(st.cap2, T(tx`Pressure in the aorta over two beats. The dashed curve is a stiff pipe: the same heart and small vessels with a fifth of the stretch.`, tx`2 拍分の大動脈圧です。破線は硬い管の場合で、心臓と細い血管は同じ、伸びやすさだけを 5 分の 1 にしています。`));
      L.setText(st.cap3, T(tx`What goes in and what comes out. The area between the curves is blood parked in the stretched wall.`, tx`入る流れと出る流れです。2 つの曲線の間の面積が、伸びた壁に一時的にためられた血液です。`));
      L.setText(st.cap4, T(tx`Systolic and diastolic pressure against compliance. Drag the gold point toward the left to age the aorta.`, tx`コンプライアンスに対する収縮期血圧と拡張期血圧です。金色の点を左へドラッグすると、大動脈が年をとります。`));
      st.g2.replaceChildren(); st.g3.replaceChildren(); st.g4.replaceChildren();
      const stiff = windkessel(v.hr, v.sv, v.C / 5, v.R), two = (a) => L.seq(241, (i) => [(2 * W.Tb * i) / 240, a((2 * W.Tb * i) / 240)]), top = Math.max(200, Math.ceil((W.sys * 1.12) / 20) * 20), yE = Math.max(220, Math.ceil((W.sys * 1.25) / 20) * 20);
      const f = (st.f = L.fig(st.g2, { x: [0, 2 * W.Tb], y: [0, top], aspect: 0.56, maxH: 230, xlabel: T('time (s)', '時間（秒）'), ylabel: 'mmHg' })); f.line(two((t) => Math.min(top - 2, stiff.at(t).P)), { c: 'muted', w: 1.6, dash: '5 4' }); f.line(two((t) => W.at(t).P), { c: 'c2', w: 2.8 }); f.hline(W.mean, { c: 'c1', w: 1.3, dash: '3 4' }); f.text(2 * W.Tb, W.mean, T('mean', '平均'), { small: true, anchor: 'end', dy: 14, dx: -4, c: 'c1', layer: 'main' });
      const qm = Math.ceil(Math.max(...W.qi) / 100) * 100 + 50, g = (st.g = L.fig(st.g3, { x: [0, 2 * W.Tb], y: [0, qm], aspect: 0.42, maxH: 180, xlabel: T('time (s)', '時間（秒）'), ylabel: 'mL/s' })); g.area(two((t) => W.at(t).qi), { c: 'c2', fo: 0.14, base: 0 }); g.line(two((t) => W.at(t).qi), { c: 'c2', w: 2.2 }); g.line(two((t) => W.at(t).out), { c: 'c3', w: 2.4 });
      const e = L.fig(st.g4, { x: [0.3, 2.5], y: [0, yE], aspect: 0.46, maxH: 190, xlabel: T(tx`compliance \(C\) (mL/mmHg)`, tx`コンプライアンス \(C\)（mL/mmHg）`), ylabel: 'mmHg' }), cs = L.seq(45, (i) => 0.3 + 0.05 * i), ws = cs.map((c) => windkessel(v.hr, v.sv, c, v.R)); e.line(cs.map((c, i) => [c, Math.min(yE, ws[i].sys)]), { c: 'c2', w: 2.4 }); e.line(cs.map((c, i) => [c, ws[i].dia]), { c: 'c1', w: 2.4 }); e.seg([v.C, W.dia], [v.C, W.sys], { c: 'hl', w: 2.4 }); e.dot(v.C, W.dia, { c: 'c1', r: 4 });
      e.handle(v.C, W.sys, { c: 'hl', axis: 'x', bounds: [0.3, 2.5, 0, 600], label: T('compliance of the aorta', '大動脈のコンプライアンス'), onDrag: (x) => ctx.set('C', clamp(Math.round(x * 20) / 20, 0.3, 2.5)) });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c2', label: T('pressure; flow in; systolic', '圧力、入る流れ、収縮期') }, { c: 'c3', label: T('flow out', '出る流れ') }, { c: 'c1', label: T('mean; diastolic', '平均、拡張期') }, { c: 'muted', dash: true, label: T('stiff pipe', '硬い管') }]);
      ctx.readout([
        { k: T('pressure', '血圧'), v: tx`\(${fmt(W.sys, 0)}/${fmt(W.dia, 0)}\ \mathrm{mmHg}\)`, tone: 'key' }, { k: T('mean, pulse', '平均、脈圧'), v: tx`\(${fmt(W.mean, 0)},\ ${fmt(W.pp, 0)}\ \mathrm{mmHg}\)` }, { k: T('cardiac output', '心拍出量'), v: tx`\(${fmt(W.co, 2)}\ \mathrm{L/min}\)` }, { k: T(tx`time constant \(RC\)`, tx`時定数 \(RC\)`), v: tx`\(${fmt(W.tau, 2)}\ \mathrm{s}\)` }, { k: T('blood parked in the wall', '壁にためられる血液'), v: tx`\(${fmt(W.stored, 0)}\ \mathrm{mL}\)` },
      ], v.C < 0.85 ? T('A stiff aorta parks little blood, so the pressure shoots up with each beat and falls away in between. The mean hardly changes, but the heart pushes against a higher peak, and the coronary arteries, which fill in diastole, are fed at a lower pressure.', '硬い大動脈は血液をほとんどためられないので、拍動のたびに圧力が跳ね上がり、その合間に下がります。平均はほとんど変わりませんが、心臓はより高い圧力に逆らって押し出し、拡張期に流れる冠動脈は、より低い圧力で養われます。')
        : v.R > 1.45 ? T('Tighter small vessels raise the whole curve, systole and diastole together: mean pressure is flow times resistance.', '細い血管が締まると、収縮期も拡張期もそろって曲線全体が上がります。平均血圧は、流量に抵抗を掛けたものです。')
          : T('Compliance sets the swing, resistance and flow set the mean. More than half of each beat is delivered to the tissues after the valve has closed.', '振れ幅を決めるのはコンプライアンス、平均を決めるのは抵抗と流量です。1 拍の血液の半分以上は、弁が閉じた後に組織へ届きます。'));
      const dots = () => { const t = st.t % (2 * W.Tb), q = W.at(t); st.f.clear('over'); st.g.clear('over'); st.f.dot(t, q.P, { c: 'hl', r: 5.5 }); st.g.dot(t, q.qi, { c: 'c2', r: 4 }); st.g.dot(t, q.out, { c: 'c3', r: 4 }); }; st.dots = dots; dots();
      L.view3d(ctx, v, {
        host: st.v3, aspect: 1.12, maxH: 720, camera: [-1.3, -14.6, 1.9], target: [-1.2, 0, 0.1], fov: 34, label: T('3D model of a beating left ventricle and the aorta, cut open. Drag to rotate.', '切り開いた、拍動する左心室と大動脈の 3D 模型。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; S.backdrop(); st.root = buildHeart(S, st); const lab = (s, p, to) => S.label(s, p, { small: true, align: 'middle', to });
          lab(T('left ventricle', '左心室'), [-3.9, -0.6, -2.6], [-2.35, 0, -1.5]); lab(T('left atrium', '左心房'), [-4.9, 0, 2.1], [-4.15, 0.3, 1.0]); lab(T('aortic valve', '大動脈弁'), [-0.95, -0.4, 0.55], [-2.35, 0, 1.0]); lab(T('aorta', '大動脈'), [1.35, 0, 3.0], [0.25, 0, 2.6]); lab(T('small vessels', '細い血管'), [1.9, 0, -1.7], [0.75, 0, -2.6]); lab(T('mitral valve', '僧帽弁'), [-4.9, -0.3, -0.35], [-3.3, 0, 0.2]);
          st.step = (d) => {
            const W2 = st.W, v2 = st.v; st.t = (st.t + d) % (2 * W2.Tb); const t = st.t % W2.Tb, q = W2.at(t), ts = W2.ts, open = smooth(0, 0.035, t) * (1 - smooth(ts - 0.05, ts + 0.005, t)), dT = W2.Tb - ts - 0.06, mOpen = smooth(ts + 0.05, ts + 0.12, t) * (1 - 0.45 * smooth(ts + 0.06 + 0.45 * dT, ts + 0.06 + 0.6 * dT, t) + 0.45 * smooth(ts + 0.06 + 0.72 * dT, ts + 0.06 + 0.85 * dT, t)) * (1 - smooth(W2.Tb - 0.05, W2.Tb - 0.005, t));
            const sw = 5 * clamp(((q.pc - 90) * v2.C * 0.5) / 180, -0.05, 0.09) * 0.9;                             // half of the arterial compliance sits in some 180 mL of thoracic aorta; radius grows by half the volume strain
            const area = (s) => PI * aoR(s) ** 2 * 4; for (const c of st.ca) { const lam = clamp(c.s / AOT, 0, 1), Q = lerp(q.qi, q.out, lam); c.s += (d * Q * 1.9 * (1 - 0.55 * c.r * c.r)) / area(Math.max(0, c.s)) / 2; if (c.s > AOT) { c.s = 0.2 - 1.6 * h1(Math.floor(c.r * 9973) + Math.floor(st.t * 97)); } }
            st.pose(lvVolume(t, v2.hr, v2.sv), sw, open, mOpen, 0);
          };
          st.setTree(1); st.step(0); S.animate((dt) => { if (S.reduced()) return false; st.step(Math.min(dt, 0.05) / 4); st.dots?.(); return true; });
        },
        update(S) { st.setTree(clamp(Math.pow(1.05 / v.R, 0.9), 0.55, 1.5)); st.step(0); S.invalidate(); },
        fallback() {
          st.flat = true; st.v3.replaceChildren(); L.setText(st.cap1, T('The circulation as a pump, a stretchy vessel and a narrow outlet. The vessel fills while the heart ejects and empties while it rests.', '循環を、ポンプ、伸びる容器、細い出口で表しています。容器は心臓が送り出す間に満ち、休む間に空いていきます。')); const f2 = L.fig(st.v3, { x: [0, 10], y: [0, 6], equal: true, axes: false, grid: false, maxH: 320 }), h = clamp((W.at(st.t).pc / 140) * 3.4, 0.4, 4);
          f2.circle(1.7, 1.6, 1.0, { c: 'c2', fill: true, fo: 0.3, w: 2 }); f2.rect(3.6, 0.8, 2.4, 4.2, { c: 'ink', w: 2 }); f2.rect(3.6, 0.8, 2.4, h, { c: 'c2', fill: true, fo: 0.45, nostroke: true }); f2.arrow([2.7, 1.6], [3.6, 1.6], { c: 'c2', w: 3 }); f2.arrow([6.0, 1.2], [9.2, 1.2], { c: 'c3', w: 3 }); f2.text(1.7, 1.6, T('heart', '心臓'), { small: true }); f2.text(4.8, 5.3, T('aorta', '大動脈'), { small: true }); f2.text(7.8, 1.7, T('small vessels', '細い血管'), { small: true });
        },
      });
    },
  };

  /* ================= 2. the pulse wave (3D) ================= */
  // tube along x: 1 unit = 6 cm along, radius 1 cm drawn as 0.5 units; the fork sits at x = 5
  const X0 = -5, XL = 10, R0 = 0.52, WT = 0.085;
  const VIEWS = [0, 1];
  function buildPulse(S, st) {
    const TH = S.THREE, g = new TH.Group(); S.add(g); st.gp = g;
    const wall = S.mat('#e3aa97', { rough: 0.4, coat: 0.6 }), inn = S.mat('#f1cbb9', { rough: 0.35, coat: 0.6 }), rim = S.mat('#ffffff', { vertexColors: true, rough: 0.6, coat: 0.2 });
    const ns = 150; st.sk = [skin(S, g, ns, 19, inn), skin(S, g, ns, 19, wall), skin(S, g, ns, 2, rim), skin(S, g, ns, 2, rim.clone())];
    // two daughters leaving the fork
    st.end = skin(S, g, 41, 2, inn); st.dm = [1, -1].map((s) => ({ s, sk: [skin(S, g, 40, 19, inn), skin(S, g, 40, 19, wall), skin(S, g, 40, 2, rim.clone()), skin(S, g, 40, 2, rim.clone())] }));
    st.nc = 260; st.rb = cells(S, g, st.nc, 0.075); st.cc = L.seq(st.nc, (i) => ({ x: h1(i + 2) * TUBE.L, r: Math.sqrt(h2(i + 2)) * 0.86, f: h3(i + 2) * PI }));
    st.mark = cells(S, g, 1, 0.16, S.mat('hl', { rough: 0.25, coat: 0.8, glow: 0.35 })); st.crest = S.arrow([0, -0.3, 1.35], [0, 0, -0.45], { c: 'c2', r: 0.035, add: false }); g.add(st.crest);
    const base = new TH.Color('#e9b9a6'), hot = new TH.Color('#d3252a'), cold = new TH.Color('#e9b9a6');
    st.posePulse = () => {
      const { c, G, beta, t } = st.pw, sw = (p) => 0.62 * (p / TUBE.P), P = L.seq(ns, (i) => pulse((TUBE.L * i) / (ns - 1), t, c, G).p), rx = (i) => R0 * (1 + sw(P[i])), X = (i) => X0 + (XL * i) / (ns - 1), col = (p) => (p >= 0 ? base.clone().lerp(hot, clamp((1.1 * p) / TUBE.P, 0, 1)) : base.clone().lerp(new TH.Color('#3f6fc4'), clamp((-1.6 * p) / TUBE.P, 0, 1)));
      st.sk[0].set((i, j) => [X(i), rx(i) * Math.sin((PI * j) / 18), rx(i) * Math.cos((PI * j) / 18)]); st.sk[1].set((i, j) => [X(i), (rx(i) + WT) * Math.sin((PI * j) / 18), (rx(i) + WT) * Math.cos((PI * j) / 18)]);
      [1, -1].forEach((s, q) => { st.sk[2 + q].set((i, j) => [X(i), 0, s * (rx(i) + j * WT)]).paint((i) => col(P[i])); });
      { const re = rx(ns - 1); st.end.set((i, j) => { const a = (PI * i) / 40; if (!j) return [X0 + XL, re * Math.sin(a), re * Math.cos(a)]; const up = i <= 20 ? 1 : -1, b = up > 0 ? 2 * a : 2 * (PI - a); return [X0 + XL + 0.01, (re / 2) * Math.sin(b), up * (re / 2 + (re / 2) * Math.cos(b))]; }); }
      const rd = R0 * Math.sqrt(beta / 2), xe = X0 + XL, ang = 0.42, ca = Math.cos(ang), sa = Math.sin(ang), off = Math.max(rd + WT, R0 - rd + 0.0);
      for (const d of st.dm) { const len = 2.3, pt = (i) => { const u = i / 39, l = len * u, bend = smooth(0, 0.35, u); return [xe + l * lerp(1, ca, bend * 0.9), d.s * (lerp(R0 / 2, off, smooth(0, 0.4, u)) + l * sa * smooth(0.05, 0.6, u)), l]; }, nrm = (i) => { const a = pt(Math.max(0, i - 1)), b = pt(Math.min(39, i + 1)), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }, rr = (i) => lerp(R0 / 2, rd, smooth(0, 0.35, i / 39)) * (1 + sw(beyond((pt(i)[2] / XL) * TUBE.L, t, c, G).p)), pos = (i, r, a) => { const p = pt(i), n = nrm(i); return [p[0] + r * Math.cos(a) * n[0], r * Math.sin(a), p[1] + r * Math.cos(a) * n[1]]; };
        d.sk[0].set((i, j) => pos(i, rr(i), (PI * j) / 18)); d.sk[1].set((i, j) => pos(i, rr(i) + WT, (PI * j) / 18)); d.sk[2].set((i, j) => pos(i, rr(i) + j * WT, 0)).paint((i) => col(beyond((pt(i)[2] / XL) * TUBE.L, t, c, G).p)); d.sk[3].set((i, j) => pos(i, rr(i) + j * WT, PI)).paint((i) => col(beyond((pt(i)[2] / XL) * TUBE.L, t, c, G).p)); }
      const sx = (x) => X0 + (x / TUBE.L) * XL, rad = (x) => rx(clamp(Math.round((x / TUBE.L) * (ns - 1)), 0, ns - 1)); st.cc.forEach((q, k) => { const pa = st.paths[Math.min(st.paths.length - 1, Math.floor((q.x / TUBE.L) * st.paths.length))], i = clamp(Math.round((t / st.pw.tEnd) * 400), 0, 400), x = q.x + pa[i][1] - pa[0][1], r = rad(x) * q.r; st.rb.put(k, [sx(x), r * Math.sin(q.f) + 0.03, r * Math.cos(q.f)], q.f * 4 + q.x * 30, q.r * 8, x > 0.004 && x < TUBE.L - 0.004); }); st.rb.done();
      { const m = st.pw.cell, i = clamp(Math.round((t / st.pw.tEnd) * 400), 0, 400); st.mark.put(0, [sx(m[i][1]), 0.0, 0], 1.2, 0.4); st.mark.done(); }
      const xc = (t - TUBE.W) * c, xr = 2 * TUBE.L - xc, on = xc > 0 && xc < TUBE.L ? xc : xr > 0 && xr < TUBE.L ? xr : null; st.crest.visible = on !== null; if (on !== null) st.crest.set([sx(on), -0.05, rad(on) + 0.78], [0, 0, -0.5]); st.crestX = on;
    };
  }
  function buildProfile(S, st) {
    const TH = S.THREE, g = new TH.Group(); S.add(g); st.gw = g; const inn = S.mat('#f1cbb9', { rough: 0.35, coat: 0.6 }), wall = S.mat('#e3aa97', { rough: 0.4, coat: 0.6 }), rim = S.mat('#d98f7c', { rough: 0.6, coat: 0.2 }), LX = 4.6, RV = 1.55, TW = 0.2;
    skin(S, g, 2, 41, inn).set((i, j) => [i ? LX : -LX, RV * Math.sin((PI * j) / 40), RV * Math.cos((PI * j) / 40)]); skin(S, g, 2, 41, wall).set((i, j) => [i ? LX : -LX, (RV + TW) * Math.sin((PI * j) / 40), (RV + TW) * Math.cos((PI * j) / 40)]); for (const s of [1, -1]) skin(S, g, 2, 2, rim).set((i, j) => [i ? LX : -LX, 0, s * (RV + j * TW)]); for (const s of [1, -1]) skin(S, g, 2, 41, rim).set((i, j) => [s * LX, (RV + i * TW) * Math.sin((PI * j) / 40), (RV + i * TW) * Math.cos((PI * j) / 40)]);
    st.shell = skin(S, g, 25, 41, S.mat('c1', { rough: 0.3, coat: 0.7, opacity: 0.5 })); st.disc = skin(S, g, 2, 41, S.mat('muted', { opacity: 0.35 })); st.disc.set((i, j) => [0, i * RV * Math.sin((PI * j) / 40), i * RV * Math.cos((PI * j) / 40)]);
    st.arrs = L.seq(15, (i) => S.arrow([0, -0.03, 0], [1, 0, 0], { c: 'c1', r: 0.032, add: false })); st.arrs.forEach((a) => g.add(a)); st.np = 170; st.rw = cells(S, g, st.np, 0.13); st.cw = L.seq(st.np, (i) => ({ x: (h1(i + 5) * 2 - 1) * LX, r: Math.sqrt(h2(i + 5)) * 0.93, f: h3(i + 5) * PI }));
    st.poseProf = (dt) => { const { al, ph, norm } = st.wm, U = (y) => 2.5 * (womersley(y, ph, al) / norm); st.shell.set((i, j) => { const y = i / 24; return [U(y), y * RV * Math.sin((PI * j) / 40), y * RV * Math.cos((PI * j) / 40)]; }); st.arrs.forEach((a, i) => { const y = -0.94 + (1.88 * i) / 14, u = U(Math.abs(y)); a.set([0, -0.05, y * RV], [Math.abs(u) < 0.05 ? 0.05 * Math.sign(u || 1) : u, 0, 0]); });
      st.cw.forEach((q, k) => { q.x += dt * 1.0 * U(q.r); if (q.x > LX) q.x -= 2 * LX; if (q.x < -LX) q.x += 2 * LX; st.rw.put(k, [q.x, q.r * (RV - 0.12) * Math.sin(q.f) + 0.12, q.r * (RV - 0.12) * Math.cos(q.f)], q.f * 5 + q.x * 0.6, q.r * 7); }); st.rw.done(); };
  }
  D['bf-pulse-wave'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, prof = Math.round(v.view) === 1, E = v.E * 1e6, c = waveSpeed(E, TUBE.h, TUBE.r), G = reflect(v.beta), tEnd = 0.2, t = (v.t / 1000), hrW = 70, rm = v.r / 1000, al = alpha(rm, hrW);
      if (!st.frame || !st.frame.isConnected) { ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame); const row = L.h('div', 'lab-row', st.frame); st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row); st.cap2 = L.h('p', 'lab-cap', st.c1); st.g2 = L.h('div', '', st.c1); st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2); st.leg = L.h('div', '', st.frame); }
      const cell = cellPath(0.12, c, G, tEnd); if (st.key !== `${c}|${G}`) { st.key = `${c}|${G}`; st.paths = L.seq(24, (i) => cellPath(((i + 0.5) / 24) * TUBE.L, c, G, tEnd)); }
      st.pw = { c, G, beta: v.beta, t, tEnd, cell }; let norm = 0; for (let i = 0; i < 24; i++) for (let j = 0; j <= 20; j++) norm = Math.max(norm, Math.abs(womersley(j / 20, (TAU * i) / 24, al))); st.wm = { al, norm, ph: st.wm?.ph ?? 0.6 }; st.prof = prof; const moved = cell[400][1] - cell[0][1];
      const cap = () => L.setText(st.cap1, prof
        ? T(tx`The swing of the flow in a vessel of radius \(${fmt(v.r, 1)}\) mm at 70 beats a minute, without the steady part. In a wide artery the core moves as a plug and lags the pressure, while the blood near the wall, held back by friction, turns round first. In a narrow one the profile is the smooth parabola of steady flow.`, tx`半径 \(${fmt(v.r, 1)}\) mm の血管での、毎分 70 拍の流れの揺れです。一定の部分は除いています。太い動脈では、中心部がひとまとまりに動いて圧力より遅れ、摩擦に引き止められた壁ぎわの血液が先に向きを変えます。細い血管では、定常流と同じなめらかな放物線になります。`)
        : T(tx`A short pressure pulse in an artery 60 cm long, cut open. The bulge races along the wall; the gold cell, caught as it passes, is only nudged forward. At the fork part of the pulse turns back. The bulge is drawn many times larger than life and the vessel ten times too wide for its length. A real pulse is longer than the whole aorta; a short one makes the travel visible.`, tx`長さ 60 cm の動脈を切り開き、短い圧力の脈を走らせています。ふくらみは壁に沿って駆け抜けますが、通り過ぎるときに捕まった金色の赤血球は、少し前へ押されるだけです。分岐で脈の一部が折り返します。ふくらみは実際の何倍にも、血管は長さに対して約 10 倍の太さに描いています。本当の脈は大動脈全体より長く、ここでは伝わる様子が見えるように短くしています。`)); st.capf = cap; cap();
      L.setText(st.cap2, T(tx`Pressure along the vessel (across) and in time (up). The steep band is the pulse, its slope the wave speed; the band leaning back is the echo. The gold line is one red cell. Drag the point to run time.`, tx`血管に沿った位置（横）と時間（縦）での圧力です。急な帯が脈で、その傾きが波の速さ、逆に傾く帯が反射です。金色の線は赤血球 1 個の動きです。点をドラッグすると時間が進みます。`));
      L.setText(st.cap3, T(tx`Oscillating velocity across a vessel of radius \(${fmt(v.r, 1)}\) mm at eight moments of the beat, for \(\alpha=${fmt(al, 1)}\).`, tx`半径 \(${fmt(v.r, 1)}\) mm の血管を横切る、振動する速度です。拍の 8 つの時点を示し、\(\alpha=${fmt(al, 1)}\) です。`));
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const f = L.fig(st.g2, { x: [0, 60], y: [0, 200], aspect: 0.72, maxH: 310, xlabel: T('distance from the heart (cm)', '心臓からの距離（cm）'), ylabel: T('time (ms)', '時間（ms）') }); f.raster((x, y) => clamp((pulse(x / 100, y / 1000, c, G).p / TUBE.P) * 0.95, -1, 1), { cmap: 'div', res: 3 }); f.line(cell.map(([a, b]) => [b * 100, a * 1000]), { c: 'hl', w: 2.6 }); f.hline(v.t, { c: 'ink', w: 1.2, dash: '4 4' }); { const i = Math.round((t / tEnd) * 400); f.handle(cell[i][1] * 100, v.t, { c: 'hl', axis: 'y', bounds: [0, 60, 0, 200], label: T('time', '時間'), onDrag: (x, y) => ctx.set('t', clamp(Math.round(y / 2) * 2, 0, 200)) }); }
      const g = L.fig(st.g3, { x: [-1.05, 1.05], y: [-1, 1], aspect: 0.72, maxH: 310, xlabel: T('velocity', '速度'), ticksX: [[0, '0']], ticksY: [[-1, T('wall', '壁')], [0, T('axis', '中心')], [1, T('wall', '壁')]] }); for (let k = 0; k < 8; k++) g.line(L.seq(61, (i) => { const y = -1 + i / 30; return [womersley(Math.abs(y), (TAU * k) / 8, al) / norm, y]; }), { c: k === 0 ? 'c2' : 'c1', w: k === 0 ? 2.8 : 1.6, op: k === 0 ? 1 : 0.55 }); g.vline(0, { c: 'muted', w: 1 });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'pos', kind: 'fill', label: T('raised pressure', '高い圧力') }, { c: 'neg', kind: 'fill', label: T('lowered pressure', '低い圧力') }, { c: 'hl', label: T('one red cell', '赤血球 1 個') }, { c: 'c2', label: T('profile when the pressure gradient peaks', '圧力勾配が最大のときの速度分布') }]);
      ctx.readout([{ k: T('wave speed', '波の速さ'), v: tx`\(${fmt(c, 1)}\ \mathrm{m/s}\)`, tone: 'key' }, { k: T('top speed of the blood', '血液の最高速度'), v: tx`\(${fmt(TUBE.P / (RHO * c), 2)}\ \mathrm{m/s}\)` }, { k: T('the cell is moved by', '赤血球の移動'), v: tx`\(${fmt(moved * 100, 1)}\ \mathrm{cm}\)` }, { k: T('echo from the fork', '分岐からの反射'), v: tx`\(${fmt(100 * G, 0)}\%\)` }, { k: T(tx`Womersley number \(\alpha\)`, tx`ウォマスリー数 \(\alpha\)`), v: fmt(al, 1) }],
        Math.abs(G) < 0.03 ? T('The branches together match the parent, so the pulse slips through the fork with almost no echo.', '枝を合わせると元の血管と釣り合うので、脈はほとんど反射せずに分岐を通り抜けます。') : G > 0 ? T('The branches are too narrow for the pulse: part of it is thrown back with raised pressure and adds to what follows.', '枝が脈に対して細すぎるので、一部が高い圧力のまま跳ね返り、後から来る圧力に重なります。') : T('The branches are wider than the parent, and the echo is a dip in pressure.', '枝が元の血管より広いので、反射は圧力のくぼみになります。'));
      const camA = [1.0, -11.4, 3.2], tgA = [1.0, 0, 0.1], camB = [3.4, -9.6, 3.0], tgB = [0, 0, 0], wide = (ctx.host.clientWidth || 900) > 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: wide ? 0.42 : 0.7, maxH: 460, camera: prof ? camB : wide ? camA : [1, -19, 5], target: prof ? tgB : tgA, fov: 32, label: T('3D model of an artery cut open, with a pressure pulse running along it. Drag to rotate.', '切り開いた動脈を圧力の脈が走る 3D 模型。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; S.backdrop(); st.mode = null; buildPulse(S, st); buildProfile(S, st); const lab = (s, p, to) => S.label(s, p, { small: true, align: 'middle', to }); st.lp = [lab(T('one red cell', '赤血球 1 個'), [0, 0, 0], [0, 0, 0]), lab(T('fork', '分岐'), [5.0, 0, 1.75], [5.2, 0, 0.62])]; st.lc = lab(T('pulse', '脈'), [0, 0, 0]); st.lw = [lab(T('velocity profile', '速度分布'), [1.6, -0.3, 2.45], [0.9, -0.05, 0.7]), lab(T('wall', '壁'), [-3.6, 0, 2.5], [-3.2, 0, 1.65])];
          st.tt = null; S.animate((dt) => { if (S.reduced()) return false; const d = Math.min(dt, 0.05); if (st.prof) { st.wm.ph = (st.wm.ph + d * 1.6) % TAU; st.poseProf(d); } else { st.hold = (st.hold ?? 0) - d; if (st.hold < 0) { st.pw.t = st.pw.t + d / 14; if (st.pw.t > st.pw.tEnd) st.pw.t = 0; st.posePulse(); st.lbs(); } } return true; });
          st.lbs = () => { const i = clamp(Math.round((st.pw.t / st.pw.tEnd) * 400), 0, 400), x = X0 + (st.pw.cell[i][1] / TUBE.L) * XL; st.lp[0].set([x, -0.2, -1.35]).point([x, 0, -0.08]); st.lc.show(!st.prof && st.crestX !== null); if (st.crestX !== null) st.lc.set([X0 + (st.crestX / TUBE.L) * XL, -0.05, 1.8]); };
        },
        update(S) { st.pw.t = t; st.hold = 1.6; if (st.mode !== prof) { st.mode = prof; st.gp.visible = !prof; st.gw.visible = prof; st.lp.forEach((l) => l.show(!prof)); st.lw.forEach((l) => l.show(prof)); S.look(prof ? camB : wide ? camA : [1, -19, 5], prof ? tgB : tgA, true); S.fitStage(); S.settle(1200); } st.posePulse(); st.poseProf(0); st.lbs(); S.invalidate(); },
        fallback() { st.flat = true; L.setText(st.cap1, T('Pressure along the artery at this moment, with the gold cell that the pulse has nudged forward.', 'この瞬間の動脈に沿った圧力と、脈に少し押された金色の赤血球です。')); st.v3.replaceChildren(); const q = L.fig(st.v3, { x: [0, 60], y: [-30, 70], aspect: 0.32, maxH: 260, xlabel: T('distance (cm)', '距離（cm）'), ylabel: 'mmHg' }); q.area(L.sample(0, 60, 240, (x) => pulse(x / 100, t, c, G).p / MMHG), { c: 'c2', fo: 0.2, base: 0 }); q.line(L.sample(0, 60, 240, (x) => pulse(x / 100, t, c, G).p / MMHG), { c: 'c2', w: 2.6 }); q.dot(cell[Math.round((t / tEnd) * 400)][1] * 100, 0, { c: 'hl', r: 6 }); },
      });
    },
  };

  /* ================= 3. a narrowed artery (3D) ================= */
  // 1 unit = 1.5 mm: lumen radius 1, axis along x; the plaque sits on the lower wall and the front half is cut away
  const SX = 9.5, XC = -2.6;
  const lum = (x, s, Lu) => { const hw = Lu / 2, d = Math.abs(x - XC), k = d < hw * 0.35 ? 1 : 0.5 + 0.5 * Math.cos(PI * clamp((d - hw * 0.35) / (hw * 1.15), 0, 1)); const r = 1 - s * k; return { r, z: (1 - r) * 0.86 }; };
  Object.assign(M, { lum });
  // pressure along the vessel (mmHg): friction as 1/D^4, kinetic exchange, and the expansion loss spread over the jet; ends at the Young-Tsai total
  function axial(s, Ls, C, n = 160) { const Lu = Ls / 1.5, xs = L.seq(n + 1, (i) => -SX + (2 * SX * i) / n), w = xs.map((x) => { const q = lum(x, s, Lu); return 1 / q.r ** 4 - 1; }), sum = w.reduce((a, b) => a + b, 0) || 1, k = 0.5 * RHO * C.V0 * C.V0 / MMHG, jx = XC + 0.175 * Lu, jl = 7; let a = 0; return xs.map((x, i) => { a += w[i] / sum; const r = lum(x, s, Lu).r, e = smooth(0, 1, (x - jx) / jl), jet = x > jx ? lerp(1 / (1 - s) ** 4 - 1, 0, e) : 1 / r ** 4 - 1; return [x * 1.5, CORO.Pa - a * C.visc - e * C.turb - k * Math.max(0, x > jx ? Math.max(jet, 1 / r ** 4 - 1) : jet)]; }); }
  M.axial = axial;
  D['bf-stenosis'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, s = v.s / 100, Ls = v.len / 1000, act = Math.round(v.state) === 1, C = coronary(s, Ls, act), rest = coronary(s, Ls, false), hyp = coronary(s, Ls, true); st.C = C; st.s = s; st.Lu = v.len / 1.5;
      if (!st.frame || !st.frame.isConnected) { ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame); const row = L.h('div', 'lab-row', st.frame); st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row); st.cap2 = L.h('p', 'lab-cap', st.c1); st.g2 = L.h('div', '', st.c1); st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2); st.leg = L.h('div', '', st.frame); }
      const cap = () => L.setText(st.cap1, T(tx`A coronary artery 3 mm wide, cut open along its length, with a plaque of fat (yellow) under a fibrous cap. Blood speeds up in the throat and leaves it as a jet; behind the shoulder of the plaque it turns in a slow eddy. ${st.flat ? '' : 'Drag the gold ball to grow the plaque. '}Red cells are drawn some twenty times too large, and the eddy is schematic.`, tx`直径 3 mm の冠動脈を縦に切り開いた図で、線維性の被膜の下に脂質（黄色）のたまったプラークがあります。血液は狭い部分で速くなり、噴流となって出ていきます。プラークの肩の後ろでは、ゆっくりした渦になります。${st.flat ? '' : '金色の球をドラッグするとプラークが大きくなります。'}赤血球は約 20 倍に描き、渦は模式的に示しています。`)); st.capf = cap; cap();
      L.setText(st.cap2, T(tx`Mean pressure along the artery. It dives in the throat, where pressure is traded for speed, and little of it comes back, because the jet wastes itself in mixing.`, tx`動脈に沿った平均圧です。狭い部分では圧力が速さに変わるので急に下がり、その先ではほとんど戻りません。噴流のエネルギーが、かき混ぜられて失われるからです。`));
      L.setText(st.cap3, T(tx`Flow against narrowing, at rest and in exertion. At rest the small vessels downstream open up and hide the damage until it is severe; in exertion they are already open, and the flow suffers much sooner. Drag the gold point.`, tx`狭窄の程度に対する流量を、安静時と運動時で示しています。安静時は下流の細い血管が広がり、重くなるまで障害を隠します。運動時はすでに広がりきっているので、流れはずっと早く損なわれます。金色の点をドラッグしてください。`));
      st.g2.replaceChildren(); st.g3.replaceChildren(); const ax = axial(s, v.len, C); const lo = Math.max(-20, Math.floor((Math.min(...ax.map((q) => q[1])) - 5) / 10) * 10);
      const f = L.fig(st.g2, { x: [-14, 14], y: [Math.min(40, lo), 100], aspect: 0.6, maxH: 270, xlabel: T('position along the artery (mm)', '動脈に沿った位置（mm）'), ylabel: 'mmHg' }); f.rect(XC * 1.5 - v.len / 2, -60, v.len, 200, { c: 'hl', fo: 0.12, fill: true, nostroke: true, layer: 'under' }); f.line(ax, { c: 'c2', w: 2.8 }); f.hline(CORO.Pa, { c: 'muted', w: 1.2, dash: '4 4' }); f.hline(0.8 * CORO.Pa, { c: 'c1', w: 1.2, dash: '2 4' }); f.text(-13.5, 0.8 * CORO.Pa, T('80% of the aortic pressure', '大動脈圧の 80%'), { small: true, anchor: 'start', dy: 14, c: 'c1' }); f.dot(14, ax[ax.length - 1][1], { c: 'c2', r: 4 });
      const g = L.fig(st.g3, { x: [0, 95], y: [0, 200], aspect: 0.6, maxH: 270, xlabel: T('narrowing (% of the diameter)', '狭窄（直径の %）'), ylabel: T('flow (mL/min)', '流量（mL/min）') }), ss = L.seq(96, (i) => i); g.line(ss.map((x) => [x, coronary(x / 100, Ls, false).Q]), { c: 'c1', w: act ? 1.8 : 2.8 }); g.line(ss.map((x) => [x, coronary(x / 100, Ls, true).Q]), { c: 'c2', w: act ? 2.8 : 1.8 }); g.dot(v.s, act ? rest.Q : hyp.Q, { c: act ? 'c1' : 'c2', r: 4 }); g.handle(v.s, C.Q, { c: 'hl', axis: 'x', bounds: [0, 90, 0, 200], label: T('narrowing', '狭窄'), onDrag: (x) => ctx.set('s', clamp(Math.round(x), 0, 90)) });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c2', label: T('pressure; flow in exertion', '圧力、運動時の流量') }, { c: 'c1', label: T('flow at rest', '安静時の流量') }, { c: 'hl', kind: 'fill', label: T('the plaque', 'プラーク') }]);
      ctx.readout([{ k: T('area lost', '失われた断面積'), v: tx`\(${fmt(100 * (1 - (1 - s) ** 2), 0)}\%\)` }, { k: T('pressure lost', '失われる圧力'), v: tx`\(${fmt(C.total, 1)}\ \mathrm{mmHg}\)`, tone: 'key' }, { k: T('friction, mixing', '摩擦、混合'), v: tx`\(${fmt(C.visc, 1)},\ ${fmt(C.turb, 1)}\)` }, { k: T('speed: vessel, throat', '速さ：血管、狭窄部'), v: tx`\(${fmt(C.V0, 2)},\ ${fmt(C.Vt, 2)}\ \mathrm{m/s}\)` }, { k: T('flow', '流量'), v: tx`\(${fmt(C.Q, 0)}\ \mathrm{mL/min}\)`, tone: C.short > 1 ? 'warn' : 'good' }, { k: T('pressure beyond over pressure before', '狭窄後の圧と前の圧の比'), v: fmt(C.ratio, 2), tone: C.ratio < 0.8 ? 'warn' : 'good' }],
        C.short > 1 ? (act ? T('The small vessels downstream are as open as they can be, and still the flow falls short of what the muscle asks for in exertion.', '下流の細い血管は限界まで広がっていますが、それでも運動中の筋肉が求める流量に届きません。') : T('Even at rest the flow now falls short: the reserve is used up.', '安静時でも流量が足りません。余力を使い果たしています。')) : !act && hyp.short > 5 ? T('At rest nothing seems wrong: the flow is normal because the vessels downstream have opened to make up for the plaque. The reserve they have spent will be missed in exertion.', '安静時には異常がないように見えます。下流の血管が広がってプラークを補い、流量は正常です。しかし、使った余力は運動時に足りなくなります。') : T('This narrowing costs little. Friction grows as the fourth power of the narrowing, and the loss in the jet as the fourth power too, times the flow squared, so the trouble comes late and then all at once.', 'この狭窄の影響はわずかです。摩擦は狭まりの 4 乗で、噴流での損失も 4 乗に流量の 2 乗を掛けて増えるので、問題は遅れて、そして一気に現れます。'));
      const wide = (ctx.host.clientWidth || 900) > 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: wide ? 0.44 : 0.72, maxH: 470, camera: wide ? [-1.2, -14.4, 4.4] : [-2.4, -18.5, 5.6], target: wide ? [0, 0, 0] : [-1.4, 0, 0], fov: 31, label: T('3D model of an artery cut open, narrowed by a plaque. Drag to rotate; drag the gold ball to change the narrowing.', '切り開いた、プラークで狭くなった動脈の 3D 模型。ドラッグで回転し、金色の球で狭窄の程度を変えられます。'),
        init(S) {
          st.flat = false; S.backdrop(); const TH = S.THREE, g = new TH.Group(); S.add(g); const n = 150, X = (i) => -SX + (2 * SX * i) / (n - 1), int = S.mat('#f0c3b1', { rough: 0.32, coat: 0.7 }), media = S.mat('#c4574b', { rough: 0.5, coat: 0.3 }), adv = S.mat('#e7cfb0', { rough: 0.75, coat: 0.1 }), pl = S.mat('#f1e3c4', { rough: 0.5, coat: 0.4 }), fat = S.mat('#e9b53a', { rough: 0.4, coat: 0.6 }), R1 = 1.24, R2 = 1.44;
          st.lm = skin(S, g, n, 33, int); st.pt = skin(S, g, n, 2, pl); st.pb = skin(S, g, n, 2, pl); st.lip = skin(S, g, 60, 2, fat); const half = (r, m) => skin(S, g, 2, 41, m).set((i, j) => [i ? SX : -SX, r * Math.sin((PI * j) / 40), r * Math.cos((PI * j) / 40)]); half(R2, adv); for (const s0 of [1, -1]) { skin(S, g, 2, 2, media).set((i, j) => [i ? SX : -SX, 0, s0 * lerp(1, R1, j)]); skin(S, g, 2, 2, adv).set((i, j) => [i ? SX : -SX, 0, s0 * lerp(R1, R2, j)]); for (const [a, b, m] of [[1, R1, media], [R1, R2, adv]]) skin(S, g, 2, 41, m).set((i, j) => { const r = i ? b : a; return [s0 * SX, r * Math.sin((PI * j) / 40), r * Math.cos((PI * j) / 40)]; }); }
          st.nc = 330; st.rb = cells(S, g, st.nc, 0.105); st.cc = L.seq(st.nc, (i) => ({ x: -SX + h1(i + 4) * 2 * SX, r: Math.sqrt(h2(i + 4)) * 0.9, f: h3(i + 4) * PI, ed: i % 7 === 0, a: h2(i + 9) * TAU }));
          st.pose = () => { const s0 = st.s, Lu = st.Lu, q = L.seq(n, (i) => lum(X(i), s0, Lu)); st.lm.set((i, j) => [X(i), q[i].r * Math.sin((PI * j) / 32), q[i].z + q[i].r * Math.cos((PI * j) / 32)]); st.pt.set((i, j) => [X(i), -0.002, j ? 1 : Math.min(1, q[i].z + q[i].r)]); st.pb.set((i, j) => [X(i), -0.002, j ? -1 : Math.max(-1, q[i].z - q[i].r)]); const hw = (Lu / 2) * 0.92, cp = 0.1 + 0.05 * (1 - s0); st.lip.visible = s0 > 0.16; st.lip.set((i, j) => { const u = -1 + (2 * i) / 59, x = XC + u * hw, w = lum(x, s0, Lu), top = Math.max(-0.98, w.z - w.r - cp), mid = -0.95, th = Math.sqrt(Math.max(0, 1 - u ** 4)); return [x, -0.012, j ? lerp(mid, Math.max(mid, top), th) : mid]; }); };
          st.flow = (d) => {
            const s0 = st.s, Lu = st.Lu, C2 = st.C, jx = XC + 0.175 * Lu, js = XC + Lu / 2, k = 6.5 * C2.V0, ex = 5.5 * (s0 + 0.15); let i = 0; for (const c of st.cc) { let p, on = true;
              if (c.ed && s0 > 0.3) { const cen = [js + 0.6 + Lu * 0.05 + 1.1 * s0, -0.62 + 0.12 * (1 - s0)], w = (0.35 + c.r * 0.65), rx = (0.55 + 0.75 * s0) * w, rz = 0.3 * w; c.a -= d * (0.6 + 2.2 * C2.Vt * 0.25); p = [cen[0] + rx * Math.cos(c.a), 0.1 + 0.5 * h3(i + 1), cen[1] + rz * Math.sin(c.a)]; if (Math.hypot(p[1], p[2]) > 0.92) p[1] *= 0.5; }
              else { const q = lum(c.x, s0, Lu), jr = c.x > jx ? lerp(1 - s0, 1, smooth(0, ex, c.x - jx)) : q.r, r = Math.min(q.r, c.x > jx ? jr : q.r), z = c.x > jx ? lerp(lum(jx, s0, Lu).z, 0, smooth(0, ex, c.x - jx)) : q.z; c.x += (d * k * (1.55 - 1.1 * c.r * c.r)) / (r * r); if (c.x > SX) { c.x -= 2 * SX; } const q2 = lum(c.x, s0, Lu), r2 = Math.min(q2.r, c.x > jx ? lerp(1 - s0, 1, smooth(0, ex, c.x - jx)) : q2.r), z2 = c.x > jx ? lerp(lum(jx, s0, Lu).z, 0, smooth(0, ex, c.x - jx)) : q2.z, m = Math.max(0, r2 - 0.1); p = [c.x, m * c.r * Math.sin(c.f) + 0.05, clamp(z2, q2.z - (q2.r - r2), q2.z + (q2.r - r2)) + m * c.r * Math.cos(c.f)]; on = r2 > 0.12; }
              st.rb.put(i++, p, c.f * 5 + p[0] * 0.8, c.r * 8 + p[0] * 0.3, on, clamp(0.55 + (1 - s0), 0.6, 1)); } st.rb.done(); };
          st.han = S.handle([XC, -0.34, 0], { plane: [[0, -1, 0], [XC, -0.34, 0]], r: 0.15, bounds: [XC, XC, -9, 9, -1, 0.72], onDrag: (q) => { const s1 = clamp((q.z + 1) / 1.86, 0, 0.9); ctx.set('s', Math.round(100 * s1)); return [XC, -0.34, -1 + 1.86 * s1]; } });
          const lab = (t, p, to) => S.label(t, p, { small: true, align: 'middle', to }); st.lb = [lab(T('plaque', 'プラーク'), [XC - 2.4, -0.4, -2.3], [XC - 0.4, 0, -0.9]), lab(T('throat', '狭窄部'), [XC, 0, 2.25], [XC, 0, 0.6]), lab(T('jet', '噴流'), [1.6, 0, 2.15], [1.0, 0, 0.35]), lab(T('eddy', '渦'), [2.2, -0.4, -2.25], [0.9, 0, -0.6]), lab(T('flow', '流れ'), [-6.6, -0.4, 2.2])]; g.add(S.arrow([-7.4, -0.6, 1.8], [1.5, 0, 0], { c: 'c2', r: 0.05, add: false }));
          S.animate((dt) => { if (S.reduced()) return false; st.flow(Math.min(dt, 0.05)); return true; });
        },
        update(S) { st.pose(); st.flow(0); st.han.at([XC, -0.34, -1 + 1.86 * s]); const jx = XC + st.Lu / 2, l0 = lum(XC, s, st.Lu); st.lb[1].point([XC, 0, l0.z + l0.r * 0.5]); st.lb[2].set([jx + 2.3, 0, 2.15]).point([jx + 0.9, 0, lum(jx, s, st.Lu).z]); st.lb[3].set([jx + 2.4, -0.4, -2.25]).point([jx + 0.7 + 1.1 * s, 0, -0.62]); st.lb[2].show(s > 0.3); st.lb[3].show(s > 0.3); st.lb[0].show(s > 0.05); S.invalidate(); },
        fallback() { st.flat = true; cap(); st.v3.replaceChildren(); const q = L.fig(st.v3, { x: [-SX, SX], y: [-1.6, 1.6], equal: true, axes: false, grid: false, maxH: 260 }), xs = L.seq(121, (i) => -SX + (2 * SX * i) / 120), W2 = xs.map((x) => [x, lum(x, s, st.Lu)]); q.rect(-SX, -1.4, 2 * SX, 2.8, { c: 'c2', fill: true, fo: 0.25, nostroke: true }); q.poly([...xs.map((x) => [x, -1]), ...W2.slice().reverse().map(([x, w]) => [x, w.z - w.r])], { c: 'hl', fo: 0.6, w: 1.5 }); q.poly([...W2.map(([x, w]) => [x, w.z - w.r]), ...W2.slice().reverse().map(([x, w]) => [x, w.z + w.r])], { c: 'c2', fo: 0.5, w: 2 }); q.arrow([-8, 0], [-5.5, 0], { c: 'ink', w: 2.4 }); },
      });
    },
  };
})();
