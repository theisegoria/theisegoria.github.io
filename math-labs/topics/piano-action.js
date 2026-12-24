'use strict';
(() => {
  const L = window.Lab, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180, GR = 9.81;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const smooth = (s) => { const t = clamp(s, 0, 1); return t * t * (3 - 2 * t); };

  /* ---------------- models (no DOM) ----------------
   * 1. One key of a grand action in its side plane, mm: x from the player towards the back, z up. Rigid parts on fixed pivots;
   * every position follows from the key by contact: capstan under the wippen, jack or repetition lever under the knuckle, jack
   * toe against the let-off button, lever against the drop screw, damper lever on the key's end, hammer tail in the check.
   */
  const S = [0, 128], W = [112.5, 45], B = [-62.5, -22], FRONT = -305, STRING = 185, BORE = 57, SHANK = 130, BLOW = 47, DIP = 10;
  const KN = { p: [17, -11], r: 5 };                              // knuckle: center in the shank's own frame, radius
  const CAP = { p: [47.5, 27], r: 5 }, HEEL = -13;                // capstan crown on the key; underside of the wippen's cushion, from its pivot
  const JP = [11, 46], TOE = [-15, 55];                            // jack pivot and the top of its toe, at rest
  const JTOP = [[8.2, 106.7], [14.4, 106.7], [14.4, 100], [8.2, 100]]; // the jack's top, at rest
  const RP = [46, 92];                                            // pivot of the repetition lever on the wippen, at rest
  const LTOP = [[-3, 106.9], [23, 106.9], [23, 99.5], [-3, 99.5]]; // the lever where the knuckle rests, at rest
  const DRX = 1, DAMPX = 196;                                     // drop screw above the lever's front end; where the key's end lifts the damper
  const rot = (p, a, c = [0, 0]) => { const x = p[0] - c[0], z = p[1] - c[1], k = Math.cos(a), s = Math.sin(a); return [c[0] + x * k - z * s, c[1] + x * s + z * k]; };
  const solve = (f, a, b) => { let fa = f(a); for (let i = 0; i < 60; i++) { const m = (a + b) / 2, fm = f(m); if ((fm > 0) === (fa > 0)) { a = m; fa = fm; } else b = m; } return (a + b) / 2; };
  const crownZ = (al) => S[1] + SHANK * Math.sin(al) + BORE * Math.cos(al);
  const AL0 = solve((a) => crownZ(a) - (STRING - BLOW), -0.8, 0); // the shank's angle at rest
  // distance from a point to a convex polygon (negative inside)
  const angleFor = (h) => solve((a) => crownZ(a) - (STRING - BLOW) - h, AL0 - 1e-6, 0.02);
  function polyDist(P, c) {
    let out = 1e9, inside = true, near = -1e9; const n = P.length; let area = 0; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; }
    const sg = Math.sign(area);
    for (let i = 0; i < n; i++) {
      const a = P[i], b = P[(i + 1) % n], ex = b[0] - a[0], ez = b[1] - a[1], len = Math.hypot(ex, ez), t = clamp(((c[0] - a[0]) * ex + (c[1] - a[1]) * ez) / (len * len), 0, 1);
      out = Math.min(out, Math.hypot(c[0] - a[0] - t * ex, c[1] - a[1] - t * ez)); const s = (sg * ((c[1] - a[1]) * ex - (c[0] - a[0]) * ez)) / len; if (s < 0) inside = false; near = Math.max(near, -s);
    }
    return inside ? near : out;
  }
  const knuckleAt = (al) => rot([S[0] + KN.p[0], S[1] + KN.p[1]], al, S);
  let ZD = 58, ZS = 112, KD0 = 4.4;                                // let-off button, drop screw: set below like a technician would
  const keyAng = (y) => y / (B[0] - FRONT);                       // the front goes down: positive angle lifts the back
  function train(y) {                                             // everything below the hammer for a key dip y (mm)
    const kth = keyAng(y), cap = rot(CAP.p, kth, B);
    const ph = solve((f) => { const q = rot(cap, -f, W); return q[1] - (W[1] + HEEL - CAP.r); }, -0.2, 0.05); // the capstan's crown touches the cushion
    const j0 = rot(TOE, ph, W); let js = 0; if (j0[1] > ZD) js = solve((s) => rot(rot(TOE, s, JP), ph, W)[1] - ZD, 0, 0.7);
    const f0 = rot([DRX, LTOP[0][1]], ph, W); let ls = 0; if (f0[1] > ZS) ls = solve((s) => { const a = rot(rot([DRX, LTOP[0][1]], s, RP), ph, W); return a[1] - ZS; }, 0, 0.5);
    const J = (p) => rot(rot(p, js, JP), ph, W), Lv = (p) => rot(rot(p, ls, RP), ph, W);
    return { y, kth, cap, ph, js, ls, J, Lv, jt: JTOP.map(J), lt: LTOP.map(Lv) };
  }
  // the lowest shank angle at which the knuckle clears both supports: what the hammer does when the key is pressed slowly
  function restOn(tr) {
    const gap = (a) => { const c = knuckleAt(a); return Math.min(polyDist(tr.jt, c), polyDist(tr.lt, c)) - KN.r; };
    if (gap(AL0) >= 0) return AL0;
    let a = AL0; const st = 0.002; while (gap(a) < 0 && a < 0.2) a += st; return solve(gap, a - st, a);
  }
  // regulation: set the let-off for the wanted gap under the string, then the drop
  const LETOFF = 1.5, DROP = 1.5;
  const slow = (y) => { const tr = train(y), al = restOn(tr); return { ...tr, al, h: crownZ(al) - (STRING - BLOW) }; };
  function peak() { let b = { h: -1 }; for (let y = 5; y <= DIP + 1e-9; y += 0.05) { const s = slow(y); if (s.h > b.h) b = s; } return b; }
  function regulate() {
    ZD = 54; let lo = 104, hi = 122; for (let i = 0; i < 24; i++) { ZS = (lo + hi) / 2; if (slow(DIP).h > BLOW - LETOFF - DROP) hi = ZS; else lo = ZS; }   // jack out of the way: the lever alone
    lo = 55; hi = 66; for (let i = 0; i < 24; i++) { ZD = (lo + hi) / 2; if (peak().h > BLOW - LETOFF) hi = ZD; else lo = ZD; }
    let a = 0, b = DIP; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (slow(m).h > BLOW / 2) b = m; else a = m; } KD0 = a;   // the damper starts to lift at half blow
  }
  regulate();                                                     // both screws are found by bisection, once
  const PK = peak();
  const damperLift = (y) => Math.max(0, rot([DAMPX, 0], keyAng(y), B)[1] - rot([DAMPX, 0], keyAng(KD0), B)[1]);
  const CHECK = 15;                                               // the hammer is caught this far below the string
  const AL_CHECK = solve((a) => crownZ(a) - (STRING - CHECK), AL0, 0);
  // the slow-press curve h(y), tabulated once
  const HT = Array.from({ length: 401 }, (_, i) => slow((i * DIP) / 400).h);
  const hSlow = (y) => { const q = clamp(y / DIP, 0, 1) * 400, i = Math.min(399, Math.floor(q)); return HT[i] + (q - i) * (HT[i + 1] - HT[i]); };
  // a blow: the key's front is accelerated steadily to speed vk (m/s) at let-off and then moves on at that speed to its bed.
  // The hammer is pushed while it touches the action and flies freely, under gravity, when it runs ahead of it.
  const REB = 0.65;                                               // share of the hammer's speed that comes back from the string (from the string model)
  function blow(vk) {
    const yL = PK.y, tl = (2 * yL) / vk, a = vk / tl, tb = tl + (DIP - yL) / vk, dt = Math.max(0.01, tb / 6000), T = [], Y = [], H = [];
    const key = (t) => (t < tl ? (a * t * t) / 2 : t < tb ? yL + vk * (t - tl) : DIP);
    let h = 0, v = 0, hs = null, vs = 0, free = null, caught = null, vmax = 0; const tEnd = tb + 60;
    for (let t = 0; t <= tEnd; t += dt) {                         // t in ms, h in mm, v in mm/ms = m/s
      const y = key(t); T.push(t); Y.push(y); H.push(h);
      if (caught !== null) continue;
      v -= (GR / 1000) * dt; let hn = h + v * dt; const hp = hSlow(key(t + dt)), falling = hs !== null && v < -0.35;   // a falling hammer presses the sprung lever down
      if (hn <= hp && !falling) { v = Math.max(v, (hp - hSlow(y)) / dt); if (hs !== null && v < 0.3 && h - hp < 0.2) v = (hp - h) / dt; hn = hp; } else if (free === null && t > tl * 0.3 && hn - hp > 0.05) free = t;
      vmax = Math.max(vmax, v);
      if (hn >= BLOW && v > 0) { hs = t; vs = v; v = -REB * v; hn = BLOW; }
      if (hs !== null && v < 0 && hn <= BLOW - CHECK) { hn = BLOW - CHECK; caught = t; }
      h = hn;
    }
    const at = (A) => (t) => { const i = clamp(t / dt, 0, A.length - 1), k = Math.min(A.length - 2, Math.floor(i)); return A[k] + (i - k) * (A[k + 1] - A[k]); };
    return { vk, tl, tb, hs, vs, vmax, free, caught, end: tEnd, y: at(Y), h: at(H), T, Y, H };
  }
  // the whole action at key dip y with the hammer at height h: a hammer below its resting place pushes lever and jack aside
  function pose(y, h) {
    const tr = train(y), al = angleFor(h), c = knuckleAt(al); let { js, ls } = tr;
    const Jv = (s) => (p) => rot(rot(p, s, JP), tr.ph, W), Lv = (s) => (p) => rot(rot(p, s, RP), tr.ph, W);
    const push = (P, f, s0) => { if (polyDist(P.map(f(s0)), c) >= KN.r - 1e-6) return s0; let s = s0; while (s < 0.5 && polyDist(P.map(f(s)), c) < KN.r) s += 0.004; return solve((q) => polyDist(P.map(f(q)), c) - KN.r, s - 0.004, s); };
    ls = push(LTOP, Lv, ls); js = push(JTOP, Jv, js);
    return { ...tr, al, h, js, ls, J: Jv(js), Lv: Lv(ls), jt: JTOP.map(Jv(js)), lt: LTOP.map(Lv(ls)) };
  }
  const softest = (() => { let lo = 0.005, hi = 0.2; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (blow(m).hs !== null) hi = m; else lo = m; } return hi; })();
  const vMin = Math.sqrt(2 * GR * LETOFF / 1000);                 // hammer speed that just carries it over the let-off gap (m/s)

  /* 2. A hammer and one string of the note C4: stiff, lossy string, felt that pushes back as K c^p; explicit finite differences.
   * String and hammer data of Chaigne and Askenfelt as quoted in arXiv:1405.2589 (C4). */
  const C4 = { L: 0.62, mu: 0.0063, T: 670, EI: 2e11 * PI * (5e-4) ** 4 / 4, M: 0.0029, K: 4.5e9, p: 2.5, b0: 0.5, b1: 1e-4 };
  function strike(v0, pos = 0.12, o = {}) {
    const q = { ...C4, ...o }, N = o.N ?? 100, h = q.L / N, c2 = q.T / q.mu, k2 = q.EI / q.mu, dt = 0.9 / Math.sqrt((c2 / (h * h)) + (4 * k2) / h ** 4) , i0 = Math.round(pos * N), tEnd = o.tEnd ?? 0.012, steps = Math.ceil(tEnd / dt), every = Math.max(1, Math.round(tEnd / dt / 600));
    let u = new Float64Array(N + 1), um = new Float64Array(N + 1), un = new Float64Array(N + 1), eta = 0, em = -v0 * dt, F = 0;
    const fr = [], force = []; let tOff = null, peakF = 0, touching = false, snap = null, imp = 0;
    const g = (i) => (i < 0 ? -u[-i] : i > N ? -u[2 * N - i] : u[i]), gm = (i) => (i < 0 ? -um[-i] : i > N ? -um[2 * N - i] : um[i]);
    for (let s = 0; s <= steps; s++) {
      const comp = eta - u[i0]; F = comp > 0 ? q.K * Math.pow(comp, q.p) : 0; if (F > 0) { touching = true; tOff = null; } else if (touching && tOff === null) tOff = s * dt;
      peakF = Math.max(peakF, F); imp += F * dt; force.push(F);
      if (s % every === 0) fr.push({ t: s * dt, u: Float32Array.from(u), eta, F, comp: Math.max(0, comp) });
      for (let i = 1; i < N; i++) {
        const lap = (g(i + 1) - 2 * u[i] + g(i - 1)) / (h * h), lam = (gm(i + 1) - 2 * um[i] + gm(i - 1)) / (h * h), bi = (g(i + 2) - 4 * g(i + 1) + 6 * u[i] - 4 * g(i - 1) + g(i - 2)) / h ** 4;
        un[i] = (2 * u[i] - (1 - q.b0 * dt) * um[i] + dt * dt * (c2 * lap - k2 * bi) + 2 * q.b1 * dt * (lap - lam) + (i === i0 ? (dt * dt * F) / (q.mu * h) : 0)) / (1 + q.b0 * dt);
      }
      const en = 2 * eta - em - (dt * dt * F) / q.M; em = eta; eta = en; const w = um; um = u; u = un; un = w;
    }
    snap = { u: Float64Array.from(u), v: u.map((x, i) => (x - um[i]) / dt) };
    // energy of each partial once the hammer has gone
    const modes = []; const c = Math.sqrt(c2);
    for (let n = 1; n <= 40; n++) { let a = 0, b = 0; const kn = (n * PI) / q.L; for (let i = 1; i < N; i++) { const s = Math.sin(kn * i * h); a += u[i] * s; b += snap.v[i] * s; } a *= 2 / N; b *= 2 / N; const om = Math.sqrt(c2 * kn * kn + k2 * kn ** 4); modes.push({ n, f: om / TAU, e: (q.mu * q.L / 4) * (b * b + om * om * a * a) }); }
    return { frames: fr, force, dt, tContact: tOff, peakF, imp, N, i0, h, c, modes, vOut: (eta - em) / dt, v0, pos: i0 / N, q };
  }
  const inharm = (q = C4) => (PI * PI * q.EI) / (q.T * q.L * q.L);
  const f1 = (q = C4) => Math.sqrt(q.T / q.mu) / (2 * q.L);

  /* 3. Tuning: a pin of radius RPIN winds the wire; stretch, tension, pitch and beats */
  const WIRE = { E: 2e11, d: 1.0e-3, L: 0.62, Lt: 0.78, T: 670, rp: 3.5e-3 }, EA = WIRE.E * PI * (WIRE.d / 2) ** 2;
  const pinT = (deg) => WIRE.T + (EA * WIRE.rp * deg * DEG) / WIRE.Lt;
  const pinCents = (deg) => 600 * Math.log2(Math.max(1e-6, pinT(deg) / WIRE.T));
  const C4F = 440 * Math.pow(2, -9 / 12);
  const INTERVALS = [{ p: 1, q: 1, semi: 0 }, { p: 3, q: 2, semi: 7 }, { p: 5, q: 4, semi: 4 }];   // partial p of the lower note against partial q of the upper
  const upper = (k, deg) => C4F * Math.pow(2, (INTERVALS[k].semi + pinCents(deg) / 100) / 12);
  const beats = (k, deg) => INTERVALS[k].q * upper(k, deg) - INTERVALS[k].p * C4F;
  // the strings of a concert grand, a smooth sketch: count and tension per string for each of the 88 notes
  const strings = (k) => (k < 10 ? 1 : k < 20 ? 2 : 3);
  const tension = (k) => (k < 10 ? 1450 - 25 * k : k < 20 ? 1080 - 12 * (k - 10) : 730 + 240 * Math.exp(-(((k - 34) / 22) ** 2)));
  const totals = () => { let n = 0, T = 0; for (let k = 0; k < 88; k++) { n += strings(k); T += strings(k) * tension(k); } return { n, T }; };
  const M = { S, W, B, FRONT, STRING, BLOW, DIP, LETOFF, DROP, CHECK, KN, CAP, HEEL, JP, TOE, RP, JTOP, LTOP, DRX, AL0, AL_CHECK, get ZD() { return ZD; }, get ZS() { return ZS; }, get KD0() { return KD0; }, PK, hSlow, softest, pose, REB, rot, polyDist, crownZ, knuckleAt, train, slow, damperLift, blow, vMin, angleFor, C4, strike, inharm, f1, WIRE, EA, pinT, pinCents, C4F, INTERVALS, upper, beats, strings, tension, totals };
  (window.LabModels = window.LabModels || {})['piano-action'] = M;
  if (!L.fig) return; // model-only load (checks)
  const T = L.T, fmt = L.fmt, isFlat = (st) => !!st.__v3fallback || /[?&]flat\b/.test(location.search);
  const frames = (ctx) => {                                       // a wide 3D figure above two graphs side by side
    const st = ctx.state; if (st.frame && st.frame.isConnected) return st;
    st.anim?.stop(); st.anim = null; st.btn = null; ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host);
    st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame); st.bar = L.h('div', '', st.frame);
    const row = L.h('div', 'lab-row', st.frame); st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
    st.cap2 = L.h('p', 'lab-cap', st.c1); st.g1 = L.h('div', '', st.c1); st.cap3 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
    st.leg = L.h('div', '', st.frame); return st;
  };
  /* ---------- materials and small modeling tools ---------- */
  function woodMap(S, rgb, o = {}) {
    const f = S.noise.fbm3, rings = o.rings ?? 6, t = S.canvasTexture(512, 256, (u, v) => { const n = f(u * 2.1 + (o.seed ?? 0), v * 7, 1.3, 4), ring = 0.5 + 0.5 * Math.sin(TAU * (v * rings + 1.2 * n)), fine = f(u * 7, v * 90, 4.2, 3), k = 1 - 0.16 * ring + 0.22 * (fine - 0.5); return rgb.map((c) => clamp(c * k, 0, 255)); });
    t.wrapS = t.wrapT = S.THREE.MirroredRepeatWrapping; t.anisotropy = 8; return t;
  }
  function feltBump(S) { const f = S.noise.noise3, t = S.canvasTexture(256, 256, (u, v) => { const g = 255 * (0.35 + 0.4 * f(u * 60, v * 60, 1) + 0.25 * f(u * 130, v * 130, 5)); return [g, g, g]; }, { linear: true }); t.wrapS = t.wrapT = S.THREE.RepeatWrapping; return t; }
  function materials(S) {
    const bump = feltBump(S), felt = (c) => S.mat(c, { rough: 1, coat: 0, sheen: 0.6, sheenColour: c, bumpMap: bump, bumpScale: 1.6 });
    return {
      maple: S.mat('#fff', { map: woodMap(S, [226, 188, 138]), rough: 0.55, coat: 0.25, coatRough: 0.35 }), spruce: S.mat('#fff', { map: woodMap(S, [235, 208, 160], { rings: 11, seed: 4 }), rough: 0.62, coat: 0.12 }),
      dark: S.mat('#fff', { map: woodMap(S, [120, 74, 46], { seed: 9 }), rough: 0.5, coat: 0.35 }), white: S.mat('#f7f4ec', { rough: 0.22, coat: 0.9 }), black: S.mat('#17171a', { rough: 0.3, coat: 0.8 }),
      felt: felt('#efe9dc'), red: felt('#a8232a'), green: felt('#2f6a4b'), skin: S.mat('#c99a63', { rough: 0.95, coat: 0, bumpMap: bump, bumpScale: 0.8 }),
      brass: S.mat('#d8ac55', { metal: 1, rough: 0.24 }), steel: S.mat('#cfd5dc', { metal: 1, rough: 0.2 }), alu: S.mat('#b9c0c8', { metal: 0.95, rough: 0.38 }), graphite: S.mat('#3a3d42', { metal: 0.3, rough: 0.6, coat: 0 }),
    };
  }
  // merge geometries of one material into one mesh
  function join(TH, list, mat) {
    const P = [], N = [], Q = []; for (const g0 of list) { const g = g0.index ? g0.toNonIndexed() : g0; const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); Q.push(u ? u.getX(i) : 0, u ? u.getY(i) : 0); } }
    const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new TH.BufferAttribute(new Float32Array(N), 3)); g.setAttribute('uv', new TH.BufferAttribute(new Float32Array(Q), 2));
    const m = new TH.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m;
  }
  // all in mm: side profile (x, z) extruded across the key, from y = y0 to y1 (y towards the bass, away from the reader); soft edges
  const tools = (TH) => {
    const scaleUV = (g, k = 0.012) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * k, u.getY(i) * k * 2); return g; };
    return {
      prof(pts, y0, y1, o = {}) { const sh = new TH.Shape(pts.map((p) => new TH.Vector2(p[0], p[1]))); for (const h of o.holes || []) { const c = new TH.Path(); c.absarc(h[0], h[1], h[2], 0, TAU, true); sh.holes.push(c); } const b = o.b ?? 0.35; return scaleUV(new TH.ExtrudeGeometry(sh, { depth: y1 - y0 - 2 * b, bevelEnabled: b > 0, bevelSize: b, bevelOffset: -b, bevelThickness: b, bevelSegments: 2, curveSegments: 20 }).translate(0, 0, -y1 + b)); },
      box(x0, x1, z0, z1, y0, y1, b) { return this.prof([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y0, y1, { b }); },
      cyl(p, q, r, r2 = r, s = 24) { const a = new TH.Vector3(p[0], p[1], -(p[2] ?? 0)), b = new TH.Vector3(q[0], q[1], -(q[2] ?? 0)), d = b.clone().sub(a), g = new TH.CylinderGeometry(r2, r, d.length(), s); g.applyQuaternion(new TH.Quaternion().setFromUnitVectors(new TH.Vector3(0, 1, 0), d.normalize())); return g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); },
      ball(p, r, sz = 1) { return new TH.SphereGeometry(r, 28, 18).scale(1, sz, 1).translate(p[0], p[1], -(p[2] ?? 0)); },
      wire(pts, r, s = 60) { return new TH.TubeGeometry(new TH.CatmullRomCurve3(pts.map((p) => new TH.Vector3(p[0], p[1], -(p[2] ?? 0)))), s, r, 10, false); },
    };
  };
  const smoothPts = (pts, n = 6) => { const out = []; const m = pts.length; for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const t = j / n, p = [-1, 0, 1, 2].map((k) => pts[(i + k + m) % m]); out.push([0, 1].map((c) => 0.5 * (2 * p[1][c] + (p[2][c] - p[0][c]) * t + (2 * p[0][c] - 5 * p[1][c] + 4 * p[2][c] - p[3][c]) * t * t + (3 * p[1][c] - p[0][c] - 3 * p[2][c] + p[3][c]) * t ** 3))); } return out; };
  // the head of a hammer in its own frame: across (along the string), and up from the shank
  const FELT = [[0, 57], [4.6, 56], [8.6, 52.6], [11.4, 46.5], [12.6, 39], [12.4, 31], [10.8, 23], [8.6, 17], [6.4, 18], [4.4, 30], [1.6, 41.5], [0, 43.5], [-1.6, 41.5], [-4.4, 30], [-6.4, 18], [-8.6, 17], [-10.8, 23], [-12.4, 31], [-12.6, 39], [-11.4, 46.5], [-8.6, 52.6], [-4.6, 56]];
  const WOOD = [[0, 43.3], [1.5, 41], [4.2, 30], [6.2, 18], [8.4, 14], [9.4, 4], [10.6, -8], [10.9, -13], [6, -16.5], [-7, -16.5], [-9.4, -8], [-9.4, 4], [-8.4, 14], [-6.2, 18], [-4.2, 30], [-1.5, 41]];
  const TAILC = [SHANK + 10.9, -13];                              // the corner of the tail that the check catches, in the shank's frame

  /* ================= 1. one key of a grand action (3D) ================= */
  const U = 0.0125, CZ = 74;
  const checkPose = (() => {                                      // the check stands on the key so that it meets the tail 15 mm below the string with the key down
    const c = rot([S[0] + TAILC[0], S[1] + TAILC[1]], AL_CHECK, S), th = keyAng(DIP), dir = Math.atan2(c[1] - S[1], c[0] - S[0]); return { p: rot(c, -th, B), a: dir - th };
  })();
  const HP = S;                                                   // the hammer's pivot (S is the scene inside the builders)
  function buildAction(S) {
    const TH = S.THREE, K = tools(TH), m = materials(S), root = new TH.Group(), P = { root }; root.rotation.x = PI / 2; root.scale.setScalar(U); root.position.z = -CZ * U; S.add(root);
    // a moving body: a group turning about its pivot, holding parts given in rest coordinates
    const body = (name, piv, parts, parent = root) => { const g = new TH.Group(), q = new TH.Group(); q.position.set(-piv[0], -piv[1], 0); g.position.set(piv[0], piv[1], 0); g.add(q); parent.add(g); g.inner = q; for (const [mat, list] of parts) q.add(join(TH, list, m[mat])); P[name] = g; return g; };
    const add = (mat, ...list) => root.add(join(TH, list, m[mat]));
    /* the fixed parts: key bed, rails, let-off button, drop screw, damper guide, strings */
    add('dark', K.box(-318, 262, -62, -47, -16, 16, 1)); add('maple', K.box(-84, -41, -46.6, -24.2, -15, 15, 0.8), K.box(-322, -286, -46.6, -34.8, -15, 15, 0.8), K.box(150, 196, -46.6, -25, -15, 15, 0.8));
    add('red', K.cyl([-62.5, -24.2], [-62.5, -22.1], 8), K.cyl([-304, -34.8], [-304, -32.4], 9)); add('green', K.box(152, 194, -25, -22.1, -14, 14, 0.4));
    add('steel', K.cyl([-62.5, -30], [-62.5, 6], 1.9), K.ball([-62.5, 6], 1.9), K.cyl([-304, -36], [-304, -6], 2.1), K.cyl([HP[0], HP[1], -7.4], [HP[0], HP[1], 7.4], 1.1), K.cyl([W[0], W[1], -7.4], [W[0], W[1], 7.4], 1.1));
    // hammer rail with the hammer's flange, support rail with the wippen's flange
    const cheeks = (pts, a, b) => [K.prof(pts, a, b), K.prof(pts, -b, -a)];
    add('maple', K.box(-27, -7.5, 122.5, 134, -6.6, 6.6, 0.6), ...cheeks([[-9, 122.5], [3.5, 122.5], [6, 125], [6, 131.5], [3.5, 134], [-9, 134]], 3.3, 6.6), K.box(119, 128, 34.5, 51, -6.6, 6.6, 0.6), ...cheeks([[107, 41], [109, 37], [121, 34.5], [121, 51], [110, 50.5], [107, 48]], 3.9, 6.6));
    add('alu', K.prof([[-36, 98], [-27, 98], [-27, 108], [-9, 116], [-9, 122.3], [-36, 122.3]], -16, 16, { b: 0.8 }), K.box(108, 142, 21.5, 34.3, -16, 16, 0.8), K.box(-36, -28, 84, 98, -16, 16, 0.6));
    add('steel', K.cyl([-20, 134], [-20, 138.5], 3.6), K.cyl([-15, ZD + 14], [-15, 113], 1.5), K.cyl([124, 51], [124, 54.5], 3.4), K.cyl([DRX, ZS + 1.2], [DRX, 123], 1.3)); add('maple', K.cyl([-15, ZD + 4.2], [-15, ZD + 16], 5.2), K.cyl([DRX, ZS + 0.9], [DRX, ZS + 4.4], 2.6));
    add('green', K.ball([-15, ZD + 4], 4), K.ball([DRX, ZS + 1.6], 1.6));
    /* the key: white top, front, wooden stick, capstan, check, felt at the end */
    const cp = checkPose, ca = cp.a, cn = [Math.cos(ca), Math.sin(ca)], ct = [-cn[1], cn[0]], cq = (u, v) => [cp.p[0] + cn[0] * u + ct[0] * v, cp.p[1] + cn[1] * u + ct[1] * v];
    body('key', B, [
      ['spruce', [K.prof([[-323, -22], [-73, -22], [-73, -0.3], [-323, -0.3]], -10.8, 10.8, { b: 0.5 }), K.prof([[-73, -22], [200, -22], [200, -10], [198, 0], [-73, 0]], -6.7, 6.7, { b: 0.5 })]],
      ['white', [K.prof([[-326.5, -0.1], [-176, -0.1], [-176, 2.3], [-325, 2.3], [-326.5, 1]], -11.6, 11.6, { b: 0.4 }), K.box(-325.6, -323.3, -17, -0.4, -11.2, 11.2, 0.3)]],
      ['brass', [K.cyl([CAP.p[0], 0], [CAP.p[0], CAP.p[1] - 1], 3.2), K.cyl([CAP.p[0], CAP.p[1] - 7], [CAP.p[0], CAP.p[1] - 0.5], 5, 5, 6), K.ball(CAP.p, CAP.r)]],
      ['steel', [K.wire([[158, -4], [158, 34], [cq(9, -14)[0], cq(9, -14)[1]], cq(7.4, -4)], 1.15)]],
      ['maple', [K.prof([cq(4.2, -9), cq(10.5, -9), cq(10.5, 5), cq(4.2, 13)], -7, 7, { b: 0.5 })]], ['green', [K.prof([cq(1.9, -9.4), cq(4.1, -9), cq(4.1, 12.8), cq(1.9, 13)], -7, 7, { b: 0.2 })]], ['skin', [K.prof([cq(0, -9.6), cq(1.8, -9.4), cq(1.8, 13), cq(0, 12)], -7, 7, { b: 0.15 })]],
      ['green', [K.box(186, 199, 0.1, 2.4, -6, 6, 0.2)]],
    ]);
    /* the wippen: beam, cushion, post, jack flange */
    const hz = W[1] + HEEL;
    body('wip', W, [
      ['maple', [K.prof([[24, 41.5], [38, 40], [40, 37.2], [57, 37.2], [60, 41.5], [104, 40], [118, 42], [118, 48.5], [104, 53], [66, 54], [24, 53]], -3.6, 3.6, { holes: [[W[0], W[1], 1.3]] }), ...cheeks([[2, 41], [12, 39], [26, 41.5], [26, 53], [14, 52.5], [4, 50]], 3, 6), K.prof([[40, 53], [52, 53], [50, 84], [42, 84]], -3, 3), K.prof([[41.5, 83], [50.5, 83], [50.5, 95], [46, 97], [41.5, 95]], -2.4, 2.4)]],
      ['red', [K.box(40.5, 56.5, hz + 2.4, hz + 5.1, -5, 5, 0.2)]], ['skin', [K.box(40, 57, hz, hz + 2.4, -5, 5, 0.15)]], ['green', [K.box(63, 73, 53.6, 56.6, -3.4, 3.4, 0.2)]], ['steel', [K.cyl([JP[0], JP[1], -6.4], [JP[0], JP[1], 6.4], 1.1), K.cyl([RP[0], RP[1], -6.9], [RP[0], RP[1], 6.9], 1.1)]],
    ]);
    P.jack = body('jack', JP, [['maple', [K.prof([[14.4, 74], [14.4, 104], [8.2, 104], [8.2, 70], [6.6, 58], [3, 54.6], [-8, 53.4], [-12.6, 55], [-17, 55], [-17.6, 50.6], [-7, 47.6], [4, 41], [12, 40.4], [16, 45], [15.6, 60]], -2.5, 2.5, { b: 0.3 })]], ['graphite', [K.prof([[8.2, 103.8], [14.4, 103.8], [14.4, 106.7], [8.2, 106.7]], -2.6, 2.6, { b: 0.1 })]]], P.wip.inner);
    const side = [[-3, 99.5], [23, 99.5], [36, 95], [43, 87.6], [49, 87.6], [56, 92], [77, 91], [77, 97.5], [58, 101], [36, 104], [23, 106.9], [-3, 106.9]];
    P.lever = body('lever', RP, [['maple', [...cheeks(side, 3.1, 6.5), K.prof([[57, 92], [76.8, 91.2], [76.8, 97.4], [58, 100.8]], -3.4, 3.4, { b: 0.1 }), K.box(-3, 1.6, 99.6, 106.8, -3.4, 3.4, 0.1)]], ['skin', [K.box(-3, 23, 106.55, 106.9, -6.4, -3.2, 0), K.box(-3, 23, 106.55, 106.9, 3.2, 6.4, 0)]], ['steel', [K.cyl([68, 60], [68, 92], 1.1)]], ['red', [K.cyl([68, 56.7], [68, 61], 3.2)]]], P.wip.inner);
    /* the hammer: shank, knuckle, molding, felt */
    const H = (p) => [HP[0] + SHANK + p[0], HP[1] + p[1]];
    body('ham', HP, [
      ['maple', [K.prof([[-4, 124.5], [-2, 123], [9, 123], [24, 124.8], [24, 131.2], [9, 133], [-2, 133], [-4, 131.5]], -2.9, 2.9, { holes: [[HP[0], HP[1], 1.3]] }), K.cyl([22, 128], [SHANK + 2, 128], 3.1, 2.8, 8), K.prof([[13.8, 124.8], [20.2, 124.8], [18.6, 116.5], [15.4, 116.5]], -4.6, 4.6, { b: 0.2 })]],
      ['skin', [K.cyl([KN.p[0], HP[1] + KN.p[1], -5.2], [KN.p[0], HP[1] + KN.p[1], 5.2], KN.r, KN.r, 40)]], ['dark', [K.prof(smoothPts(WOOD, 4).map(H), -5.7, 5.7, { b: 0.3 })]], ['felt', [K.prof(smoothPts(FELT, 6).map(H), -5.4, 5.4, { b: 0.7 })]],
    ]);
    /* the damper: lever on its own rail, wire, head and felts */
    const DP = [248, 6]; P.DP = DP; add('alu', K.box(240, 262, -46.6, -6, -16, 16, 0.8)); add('maple', ...cheeks([[241, -6], [256, -6], [256, 9], [250, 12], [244, 9]], 3.2, 6)); add('steel', K.cyl([DP[0], DP[1], -6.6], [DP[0], DP[1], 6.6], 1.1));
    const g0 = rot([DAMPX, 2.4], keyAng(KD0), B)[1]; P.gd = g0; const dz = g0 - 0.02;
    body('dlev', DP, [['maple', [K.prof([[190, dz + 1.6], [236, 1.5], [252, 1.5], [254, 6], [250, 10.5], [236, 10], [190, dz + 9]], -2.8, 2.8, { holes: [[DP[0], DP[1], 1.3]] }), K.box(203, 215, dz + 8, 24, -2.6, 2.6, 0.3)]], ['red', [K.box(190, 201, dz, dz + 1.7, -2.8, 2.8, 0.1)]]]);
    const dh = (P.damp = new TH.Group()); root.add(dh); const sz = STRING + 0.5; dh.add(join(TH, [K.wire([[209, 22, 0], [209, 120, 0], [209, 176, 0], [209, 203, 0]], 0.9, 30)], m.steel), join(TH, [K.prof([[186, sz + 11], [232, sz + 11], [232, sz + 25], [226, sz + 30], [192, sz + 30], [186, sz + 25]], -7, 7, { b: 1 })], m.black), join(TH, [K.box(187, 231, sz + 7.6, sz + 11, -6.6, 6.6, 0.3)], m.red));
    const wedge = (x0, x1) => { const g = K.prof([[-6.6, sz + 7.8], [-5.2, sz + 1.1], [-3, sz + 0.5], [3, sz + 0.5], [5.2, sz + 1.1], [6.6, sz + 7.8]], 0, x1 - x0, { b: 0.4 }); return g.rotateY(PI / 2).translate(x1, 0, 0); }; dh.add(join(TH, [wedge(187, 206), wedge(212, 231)], m.felt));
    add('alu', K.box(203, 215, 128, 134, 1.2, 15, 0.5), K.box(203, 215, 128, 134, -15, -1.2, 0.5));   // the guide for the damper wire
    // the three strings of the note, from their studs, over the hammer, on towards the bridge
    P.strings = [-4.2, 0, 4.2].map((y) => { const s = join(TH, [K.cyl([54, STRING + 0.5, y], [332, STRING + 0.5, y], 0.5, 0.5, 10)], m.steel); root.add(s); return s; }); add('brass', K.cyl([54, 172], [54, 194], 6.2, 6.2, 6), K.cyl([54, 194], [54, 197], 4)); add('graphite', K.box(38, 70, 197, 214, -16, 16, 1));
    P.spring = S.tube([[60, 0, 56], [52, 0, 60], [40, 0, 90]], { c: '#d8ac55', r: 0.55, metal: 1, rough: 0.25, add: false, segments: 40 }); P.wip.inner.add(P.spring);
    return P;
  }
  function setAction(P, q) {                                      // q = pose(y, h) of the model
    P.key.rotation.z = q.kth; P.wip.rotation.z = q.ph; P.jack.rotation.z = q.js; P.lever.rotation.z = q.ls; P.ham.rotation.z = q.al;
    const lift = damperLift(q.y), a = -Math.asin(clamp(lift / (P.DP[0] - DAMPX), 0, 0.5)); P.dlev.rotation.z = a; P.damp.position.y = -Math.sin(a) * (P.DP[0] - 209);
    const e = rot([31, 97.2], q.ls, RP); P.spring.update([[56, 53.5, 0], [60, 60, 0], [55, 65, 0], [52, 60, 0], [57, 57.5, 0], [60, 64, 0], [54, 78, 0], [e[0] + 8, e[1] - 7, 0], [e[0], e[1], 0]].map((p) => [p[0], p[1], 0])); 
  }
  D['pi-action'] = {
    three: true,
    render(ctx, v) {
      const st = frames(ctx), flat = isFlat(st), b = (st.vk === v.vk && st.b) || (st.b = blow(v.vk)); st.vk = v.vk; st.y = v.y; const sounds = b.hs !== null;
      if (st.playing && st.lastY !== v.y) st.playing = false; st.lastY = v.y;
      L.setText(st.cap1, flat ? T('The path of the hammer, drawn from the side.', 'ハンマーの道筋を横から描いたものです。') : T('One key of a grand piano from the side, the player on the left, with proportions of a real action. Drag the gold point on the key down slowly, and watch the jack slip out from under the leather roller. Then strike it.', 'グランドピアノの 1 つの鍵を横から見たもので、奏者は左側です。寸法の比は実際のアクションと同じです。鍵の金色の点をゆっくり下へドラッグし、ジャックが革のローラーの下から抜ける瞬間を見てください。次に打鍵してみてください。'));
      L.setText(st.cap2, T('Height of the hammer against the depth of the key, pressed slowly (blue). The hammer stops short of the string, then drops back.', 'ゆっくり押したときの、鍵の深さに対するハンマーの高さ（青）です。ハンマーは弦の手前で止まり、少し落ちます。'));
      L.setText(st.cap3, T('The same key struck: hammer (orange) and key (gray, five times enlarged) in time.', '同じ鍵を打ったとき：ハンマー（オレンジ）と鍵（灰色、5 倍に拡大）の時間変化です。'));
      st.g1.replaceChildren(); st.g2.replaceChildren(); st.leg.replaceChildren();
      const f = L.fig(st.g1, { x: [0, 10], y: [0, 52], aspect: 0.66, maxH: 300, xlabel: T('key depth (mm)', '鍵の深さ（mm）'), ylabel: T('hammer (mm)', 'ハンマー（mm）') });
      f.hline(BLOW, { c: 'c3', w: 2 }); f.text(9.8, BLOW + 2.6, T('string', '弦'), { small: true, anchor: 'end', c: 'c3', layer: 'main' }); f.line(L.sample(0, DIP, 300, (y) => [y, hSlow(y)]), { c: 'c1', w: 2.4 });
      f.seg([PK.y, 0], [PK.y, PK.h], { c: 'muted', w: 1, dash: '3 3', layer: 'under' }); f.text(PK.y - 0.15, 4, T('let-off', 'レットオフ'), { small: true, anchor: 'end', c: 'muted', layer: 'main' }); f.seg([KD0, 0], [KD0, hSlow(KD0)], { c: 'muted', w: 1, dash: '3 3', layer: 'under' }); f.text(KD0 + 0.15, 11, T('damper lifts', 'ダンパーが上がる'), { small: true, anchor: 'start', c: 'muted', layer: 'main' });
      const t1 = Math.min(b.end, (b.hs ?? b.tl) + Math.max(30, 0.5 * b.tl)), g = L.fig(st.g2, { x: [0, t1], y: [0, 52], aspect: 0.66, maxH: 300, xlabel: T('time (ms)', '時間（ms）'), ylabel: 'mm' });
      g.hline(BLOW, { c: 'c3', w: 2 }); g.line(L.sample(0, t1, 400, (t) => [t, 5 * b.y(t)]), { c: 'muted', w: 2 }); g.line(L.sample(0, t1, 500, (t) => [t, b.h(t)]), { c: 'c2', w: 2.4 });
      L.legend(st.leg, [{ c: 'c1', label: T('hammer, slow press', 'ハンマー、ゆっくり押す') }, { c: 'c2', label: T('hammer, struck', 'ハンマー、打鍵') }, { c: 'muted', label: T('key × 5', '鍵 × 5') }, { c: 'c3', label: T('string', '弦') }]);
      const show = (q, t) => {
        f.clear('over'); g.clear('over'); f.dot(q.y, q.h, { c: 'hl', r: 6 }); if (t !== undefined && t <= t1) { g.vline(t, { c: 'hl', w: 1.4, layer: 'over' }); g.dot(t, q.h, { c: 'hl', r: 5 }); }
        const phase = t !== undefined ? (b.caught !== null && t >= b.caught ? T('caught by the check', 'バックチェックが受け止めた') : b.hs !== null && t >= b.hs ? T('rebounding', 'はね返り') : b.free !== null && t >= b.free ? T('flying free', '自由に飛ぶ') : T('pushed by the jack', 'ジャックに押される')) : q.js > 0.115 ? T('jack out, resting on the lever', 'ジャックが外れ、レバーに乗る') : q.js > 0.004 ? T('jack slipping out', 'ジャックが抜けていく') : T('pushed by the jack', 'ジャックに押される');
        ctx.readout([
          { k: T('key', '鍵'), v: `${fmt(q.y, 2)} mm` }, { k: T('hammer to string', 'ハンマーから弦まで'), v: `${fmt(Math.max(0, BLOW - q.h), 1)} mm`, tone: 'key' }, { k: T('hammer', 'ハンマー'), v: phase },
          { k: T('damper lift', 'ダンパーの上がり'), v: `${fmt(damperLift(q.y), 1)} mm` }, { k: T('blow: key, hammer', '打鍵：鍵、ハンマー'), v: `${fmt(v.vk, 2)}, ${fmt(b.hs !== null ? b.vs : b.vmax, 2)} m/s` },
        ], !sounds ? T(tx`At this touch the hammer leaves the jack too slowly to cross the last \(1.5\) mm and falls back: the key goes down in silence. A hammer needs \(\sqrt{2gd}=0.17\) m/s at let-off.`, tx`この弱さでは、ハンマーはジャックから離れたときに遅すぎて、最後の \(1.5\) mm を越えられずに落ちます。鍵は音を出さずに下がります。レットオフの時点で \(\sqrt{2gd}=0.17\) m/s が必要です。`)
          : T(tx`Struck like this the hammer reaches the string after ${fmt(b.hs, 0)} ms at ${fmt(b.vs, 1)} m/s, and the key meets its bed ${fmt(Math.abs(b.tb - b.hs), 0)} ms ${b.tb > b.hs ? 'later' : 'earlier'}. For the last part of the way nothing is pushing the hammer.`, tx`この打鍵では、ハンマーは ${fmt(b.hs, 0)} ms 後に ${fmt(b.vs, 1)} m/s で弦に届き、鍵はその ${fmt(Math.abs(b.tb - b.hs), 0)} ms ${b.tb > b.hs ? '後' : '前'}に底に着きます。最後の区間では、ハンマーを押しているものは何もありません。`));
        st.set3?.(q);
      };
      st.show = show; const now = () => { const h = hSlow(v.y); return { ...slow(v.y), y: v.y, h }; };
      if (!st.anim) st.anim = L.animator(st.bar, (dt, t, lab) => { const bb = st.b, slowBy = clamp(2600 / bb.end, 10, 60); lab.textContent = T(`${fmt(slowBy, 0)} times slower than real`, `実際の ${fmt(slowBy, 0)} 分の 1 の速さ`); if (dt === 0 && t === 0) return true; const tm = (t * 1000) / slowBy; if (tm > (bb.hs ?? bb.tl) + Math.max(45, 0.4 * bb.tl)) return false; st.show(pose(bb.y(tm), bb.h(tm)), tm); return true; }, { autoplay: false, once: true, playLabel: T('Strike the key', '打鍵する') });
      st.set3 = null; const phone = (ctx.host.clientWidth || 900) < 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.95 : 0.5, maxH: 520, camera: phone ? [1.6, -8.4, 2.6] : [-1.4, -8.0, 2.0], target: phone ? [0.95, 0, 0.2]   : [-0.06, 0, 0.14], fov: 30, minDistance: 2, envIntensity: 0.95,
        label: T('3D model of one key of a grand piano action. Drag to rotate; drag the gold point on the key downwards.', 'グランドピアノのアクション 1 鍵分の 3D 模型。ドラッグで回転、鍵の金色の点を下へドラッグすると鍵が下がります。'),
        init(S) {
          const P = (st.P = buildAction(S)), W3 = (x, z, y = 0) => [x * U, y * U, (z - CZ) * U]; st.W3 = W3; const hx = phone ? -52 : -300;
          st.hp = (y) => { const p = rot([hx, 6.5], keyAng(y), B); return W3(p[0], p[1], 0); };
          st.knob = S.handle(st.hp(st.y), { c: 'hl', r: 0.075, plane: [[0, 1, 0], [0, 0, 0]], onDrag: (q) => { const z = q.z / U + CZ, k = (hx - B[0]) / (FRONT - B[0]); const y = clamp((6.5 - z) / k, 0, DIP); ctx.set('y', Math.round(y * 20) / 20); return st.hp(clamp(y, 0, DIP)); } });
          const lb = (en, ja, at, to) => S.label(T(en, ja), W3(...at), { small: true, to: W3(...to) });
          st.lb = [lb('jack', 'ジャック', [-62, 78], [9, 80, -3]), lb('repetition lever', 'レペティションレバー', [84, 76], [74, 95, -6]), lb('wippen', 'ウィペン', [78, 22], [80, 47, -4]), lb('hammer', 'ハンマー', [165, 150], [140, 128, -6]), lb('string', '弦', [285, 205], [285, 186]), lb('damper', 'ダンパー', [246, 226], [224, 210, -6]), lb('check', 'バックチェック', [186, 84], [checkPose.p[0] + 6, checkPose.p[1], -6]), lb('let-off button', 'レットオフボタン', [-90, 62], [-18, ZD + 8, -4]), lb('roller', 'ローラー', [40, 150], [15, 112, -5])];
          if (phone) for (const i of [2, 4, 7]) st.lb[i].show(false);
          S.settle(4500);
        },
        update(S) { st.set3 = (q) => { setAction(st.P, q); const h = 185 - BLOW + q.h; st.lb[3].point(st.W3(...rot([140, 128], q.al, [0, 128]), -6)); void h; st.knob.at(st.hp(q.y)); S.invalidate(); }; if (!st.playing) show(now()); },
        fallback() {
          st.v3.replaceChildren(); const q = L.fig(st.v3, { x: [-330, 330], y: [-62, 215], equal: true, axes: false, grid: false, maxH: 380 }), s = now(), pl = (P, c, f2) => q.poly(P.map((p) => f2(p)), { c, fill: true, fo: 0.3, w: 1.4 });
          pl([[-326, -22], [200, -22], [200, 0], [-326, 0]], 'ink', (p) => rot(p, s.kth, B)); pl([[2, 41], [118, 41], [118, 50], [66, 54], [2, 53]], 'c2', (p) => rot(p, s.ph, W)); pl([[14.4, 106.7], [8.2, 106.7], [8, 56], [-17, 55], [-17, 50], [12, 40], [16, 46]], 'hl', s.J); pl([[-3, 99.5], [40, 90], [77, 91], [77, 98], [36, 104], [23, 106.9], [-3, 106.9]], 'c4', s.Lv);
          const HM = (p) => rot([S[0] + SHANK + p[0], S[1] + p[1]], s.al, S); q.poly(smoothPts(FELT, 4).map(HM), { c: 'c1', fill: true, fo: 0.35, w: 1.4 }); q.poly(smoothPts(WOOD, 3).map(HM), { c: 'c2', fill: true, fo: 0.4, w: 1 }); q.seg(S, HM([-8, 0]), { c: 'c2', w: 4 }); const k = knuckleAt(s.al); q.circle(k[0], k[1], KN.r, { c: 'c2', fill: true, fo: 0.8 }); q.seg([54, STRING], [330, STRING], { c: 'c3', w: 2 }); q.circle(s.cap[0], s.cap[1], 5, { c: 'hl', fill: true, fo: 0.8 }); show(s);
        },
      });
      show(now());
    },
  };

  /* ================= 2. felt against steel (3D) ================= */
  const XS = 10, EX = 30, HS = 0.04, ZS2 = 0.9;                   // units per meter along the string; sideways motion enlarged 30 times; the hammer drawn 4 times its size against the string's length
  const cache2 = new Map(), getStrike = (v, p) => { const k = `${v.toFixed(2)}|${p.toFixed(2)}`; if (!cache2.has(k)) { if (cache2.size > 12) cache2.delete(cache2.keys().next().value); cache2.set(k, strike(v, p)); } return cache2.get(k); };
  const frameAt = (R, ms) => R.frames[clamp(Math.round((ms / 1000 / R.frames[R.frames.length - 1].t) * (R.frames.length - 1)), 0, R.frames.length - 1)];
  const fronts = (R, t) => { const fold = (x) => { const m = ((x % 2) + 2) % 2; return m > 1 ? 2 - m : m; }, s = (R.c * t) / R.q.L; return [fold(R.pos + s), fold(R.pos - s)]; };
  function buildStrike(S) {
    const TH = S.THREE, K = tools(TH), m = materials(S), P = {}, L0 = C4.L * XS, root = (P.root = new TH.Group()); root.position.set(-L0 / 2, 0, 0); S.add(root);
    // three wires as grids of vertices that are moved every frame
    const nU = 200, nV = 12, rad = 0.028; P.wires = [-0.17, 0, 0.17].map((y) => { const g = new TH.CylinderGeometry(rad, rad, 1, nV, nU, true); const w = new TH.Mesh(g, S.mat('#dfe4ea', { metal: 1, rough: 0.18 })); w.castShadow = true; w.frustumCulled = false; root.add(w); w.y0 = y; return w; }); P.nU = nU; P.nV = nV; P.rad = rad;
    const grp = (x, list) => { const g = new TH.Group(); for (const [mat, l] of list) g.add(join(TH, l, m[mat])); g.position.set(x, 0, 0); root.add(g); return g; };
    const bx = (sx, sy, sz, x, y, z) => new TH.BoxGeometry(sx, sy, sz).translate(x, y, z), cy = (r, h, x, y, z, s = 24) => new TH.CylinderGeometry(r, r, h, s).rotateX(PI / 2).translate(x, y, z);
    grp(0, [['brass', [cy(0.3, 0.34, -0.12, 0, 0.02, 6), cy(0.2, 0.7, -0.12, 0, 0.5)]], ['graphite', [bx(0.9, 1.6, 0.34, -0.25, 0, 0.96)]]]);
    grp(L0, [['maple', [bx(0.62, 1.5, 0.5, 0.28, 0, -0.28)]], ['spruce', [bx(1.0, 2.3, 0.12, 0.3, 0, -0.59)]], ['brass', [-0.17, 0, 0.17].flatMap((y) => [cy(0.035, 0.34, 0.06, y + 0.07, 0.05, 12), cy(0.035, 0.34, 0.42, y - 0.07, 0.05, 12)])]]);
    // the hammer head: felt whose crown is pressed flat by the strings, and its wooden core
    const mk = (pts, w) => new TH.ExtrudeGeometry(new TH.Shape(pts.map((p) => new TH.Vector2(p[0] * HS, (p[1] - 57) * HS))), { depth: 2 * w - 0.04, bevelEnabled: true, bevelSize: 0.02, bevelOffset: -0.02, bevelThickness: 0.02, bevelSegments: 2 }).translate(0, 0, -w + 0.02).rotateX(PI / 2);
    P.ham = new TH.Group(); root.add(P.ham); const fg = mk(smoothPts(FELT, 14), 0.3); { const u = fg.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 0.6, u.getY(i) * 0.6); }
    P.felt = new TH.Mesh(fg, m.felt); P.felt.castShadow = P.felt.receiveShadow = true; P.f0 = fg.attributes.position.array.slice(); P.ham.add(P.felt); P.ham.add(new TH.Mesh(mk(smoothPts(WOOD, 4), 0.306), m.dark)); P.ham.add(new TH.Mesh(new TH.CylinderGeometry(0.11, 0.11, 1.6, 8).translate(0, -0.95, 0).translate(0, 0, -57 * HS), m.maple)); P.ham.children.forEach((c) => { c.castShadow = true; });
    P.kinks = [0, 1].map(() => { const s = new TH.Mesh(new TH.TorusGeometry(0.32, 0.018, 12, 48).rotateY(PI / 2), S.mat('hl', { glow: 0.5, rough: 0.3 })); root.add(s); return s; });
    return P;
  }
  function setStrike(P, R, ms, S) {
    const F = frameAt(R, ms), N = R.N, u = (x) => { const q = clamp(x, 0, 1) * N, i = Math.min(N - 1, Math.floor(q)); return (F.u[i] + (q - i) * (F.u[i + 1] - F.u[i])) * XS * EX; }, L0 = C4.L * XS;
    for (const w of P.wires) { const a = w.geometry.attributes.position, n = w.geometry.attributes.normal; let k = 0; for (let j = 0; j <= P.nU; j++) { const s = j / P.nU, z = u(s), sl = (u(Math.min(1, s + 0.005)) - u(Math.max(0, s - 0.005))) / (0.01 * L0), ln = Math.hypot(1, sl); for (let i = 0; i <= P.nV; i++) { const t = (i / P.nV) * TAU, c = Math.cos(t), d = Math.sin(t); a.setXYZ(k, s * L0 - (sl / ln) * c * P.rad, w.y0 + d * P.rad, z + (c * P.rad) / ln); n.setXYZ(k, (-sl / ln) * c, d, c / ln); k++; } } a.needsUpdate = n.needsUpdate = true; }
    const zh = F.eta * XS * EX - P.rad, x0 = R.pos * L0; P.ham.position.set(x0, 0, Math.max(zh, -ZS2 * 1.4)); const p = P.felt.geometry.attributes.position, f0 = P.f0, zoff = P.ham.position.z;
    let press = 0; for (let i = 0; i < p.count; i++) { const x = f0[3 * i], y = f0[3 * i + 1], z = f0[3 * i + 2], lim = u((x0 + x) / L0) - P.rad - zoff, d = Math.max(0, z - lim); press = Math.max(press, d); p.setXYZ(i, x * (1 + 0.35 * d * Math.exp(z * 1.6)), y, z - d); } p.needsUpdate = true; if (press > 0 || P.wasPressed) P.felt.geometry.computeVertexNormals(); P.wasPressed = press > 0;
    const fr = fronts(R, F.t); P.kinks.forEach((k, i) => { k.visible = F.t > 2e-5; k.position.set(fr[i] * L0, 0, u(fr[i])); }); S.invalidate();
  }
  D['pi-strike'] = {
    three: true,
    render(ctx, v) {
      const st = frames(ctx), flat = isFlat(st), R = getStrike(v.v, v.pos), ref = getStrike(0.5, v.pos); st.R = R; st.ms = v.t; const tc = R.tContact * 1000, Tper = 1000 / f1();
      L.setText(st.cap1, flat ? T('The string and the point of the blow, from the side, sideways motion enlarged.', '弦と打点を横から見たもので、横向きの動きを拡大しています。') : T('Middle C. Drag the hammer along the strings to change where it strikes. Lengths along the string are true, sideways motion and the squeeze of the felt are 30 times enlarged, and the hammer is drawn four times too big. The gold rings ride on the two kinks that run away from the blow.', '中央のハの音です。ハンマーを弦に沿ってドラッグすると、打つ位置が変わります。弦に沿った長さは正確で、横向きの動きとフェルトのつぶれは 30 倍、ハンマーは 4 倍に拡大しています。金色の輪は、打点から両側へ走る 2 つの折れ目に乗っています。'));
      L.setText(st.cap2, T('Force of the felt on the string. The bumps are kinks that come back from the near end while the hammer is still there.', 'フェルトが弦を押す力です。小さな山は、ハンマーがまだ触れている間に、近い端から戻ってきた折れ目によるものです。'));
      L.setText(st.cap3, T('Energy in each partial after the hammer has left, against the first. Gray marks: the softest blow, 0.5 m/s.', 'ハンマーが離れた後の、各倍音のエネルギー（基音との比）です。灰色の印は最も弱い 0.5 m/s の打鍵です。'));
      st.g1.replaceChildren(); st.g2.replaceChildren(); st.leg.replaceChildren();
      const fm = Math.max(6, R.peakF * 1.15), f = L.fig(st.g1, { x: [0, 5], y: [0, fm], aspect: 0.62, maxH: 280, xlabel: T('time (ms)', '時間（ms）'), ylabel: T('force (N)', '力（N）') }), q = Math.max(1, Math.floor(R.force.length / 700));
      f.line(R.force.filter((_, i) => i % q === 0).map((F, i) => [i * q * R.dt * 1000, F]).filter((p) => p[0] <= 5), { c: 'c2', w: 2.4 }); f.vline(Tper, { c: 'muted', w: 1, dash: '3 3', layer: 'under' }); f.text(Tper + 0.06, fm * 0.9, T('one period', '1 周期'), { small: true, anchor: 'start', c: 'muted', layer: 'main' });
      const lv = (r, i) => 10 * Math.log10(Math.max(1e-9, r.modes[i].e / r.modes[0].e)), g = L.fig(st.g2, { x: [0.3, 20.7], y: [-60, 6], aspect: 0.62, maxH: 280, xlabel: T('partial', '倍音'), ylabel: 'dB', ticksX: [1, 5, 10, 15, 20].map((n) => [n, String(n)]) });
      for (let i = 0; i < 20; i++) { const y = Math.max(-60, lv(R, i)); g.rect(i + 0.68, -60, 0.64, y + 60, { c: 'c1', fill: true, fo: 0.75, nostroke: true }); const y0 = lv(ref, i); if (y0 > -60) g.seg([i + 0.6, y0], [i + 1.4, y0], { c: 'muted', w: 2.4 }); }
      L.legend(st.leg, [{ c: 'c2', label: T('force of the hammer', 'ハンマーの力') }, { c: 'c1', kind: 'fill', label: T('partials of this blow', 'この打鍵の倍音') }, { c: 'muted', label: T('partials of the softest blow', '最も弱い打鍵の倍音') }, { c: 'hl', label: T('now; the running kinks', '現在、走る折れ目') }]);
      const hi = 10 * Math.log10(R.modes.slice(5, 20).reduce((s, m) => s + m.e, 0) / R.modes.reduce((s, m) => s + m.e, 0));
      const show = (ms) => {
        const F = frameAt(R, ms); f.clear('over'); if (ms <= 5) { f.vline(ms, { c: 'hl', w: 1.4, layer: 'over' }); f.dot(ms, F.F, { c: 'hl', r: 5 }); }
        ctx.readout([
          { k: T('time', '時間'), v: `${fmt(ms, 2)} ms` }, { k: T('force, largest', '力、最大'), v: `${fmt(F.F, 1)}, ${fmt(R.peakF, 1)} N` }, { k: T('squeeze of the felt', 'フェルトのつぶれ'), v: `${fmt(F.comp * 1000, 2)} mm` },
          { k: T('contact', '接触時間'), v: `${fmt(tc, 2)} ms`, tone: 'key' }, { k: T('hammer comes back at', 'ハンマーの戻る速さ'), v: `${fmt(-R.vOut, 2)} m/s` }, { k: T('energy in partials 6 to 20', '第 6 から第 20 倍音のエネルギー'), v: `${fmt(hi, 1)} dB` },
        ], T(tx`Felt stiffens as it is squeezed, \(F=Kc^{2.5}\), so a harder blow is also a shorter and sharper one: ${fmt(tc, 2)} ms here, ${fmt(ref.tContact * 1000, 2)} ms at 0.5 m/s. A loud note is not a soft one turned up. It has more high partials in it.`, tx`フェルトは押すほど硬くなり、\(F=Kc^{2.5}\) です。そのため強い打鍵は短く鋭くもなります。ここでは ${fmt(tc, 2)} ms、0.5 m/s では ${fmt(ref.tContact * 1000, 2)} ms です。大きな音は、小さな音をそのまま大きくしたものではなく、高い倍音をより多く含みます。`));
        st.set3?.(ms);
      };
      st.show = show; st.t2 = null; if (!st.anim) st.anim = L.animator(st.bar, (dt, t, lab) => { lab.textContent = T('about 800 times slower than real', '実際の約 800 分の 1 の速さ'); if (dt === 0 && t === 0) return true; const ms = t * 1.25; if (ms > 8) return false; st.show(ms); return true; }, { autoplay: false, once: true, playLabel: T('Strike the strings', '弦を打つ') });
      st.set3 = null; const phone = (ctx.host.clientWidth || 900) < 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.86 : 0.46, maxH: 480, camera: phone ? [-0.9, -10.2, 3.4] : [0.15, -7.6, 2.4], target: phone ? [-0.9, 0, -0.35] : [0.02, 0, -0.42], fov: 30, minDistance: 2, envIntensity: 0.95,
        label: T('3D hammer striking the three strings of one note. Drag to rotate; drag the gold point to move the hammer along the strings.', '1 つの音の 3 本の弦を打つハンマーの 3D 表示。ドラッグで回転、金色の点をドラッグするとハンマーが弦に沿って動きます。'),
        init(S) {
          st.P = buildStrike(S); const L0 = C4.L * XS; st.kp = (p) => [p * L0 - L0 / 2, -0.62, -0.75];
          st.knob = S.handle(st.kp(v.pos), { c: 'hl', r: 0.09, plane: [[0, 1, 0], [0, -0.62, 0]], onDrag: (q) => { const p = clamp((q.x + L0 / 2) / L0, 0.06, 0.4); ctx.set('pos', Math.round(p * 100) / 100); return st.kp(p); } });
          st.lb = [S.label(T('felt', 'フェルト'), [0, 0, 0], { small: true }), S.label(T('stud', 'アグラフ'), [-L0 / 2 + 0.55, -0.4, 0.62], { small: true, to: [-L0 / 2 + 0.08, -0.2, 0.42] }), S.label(T('bridge and soundboard', '駒と響板'), [L0 / 2 - 0.1, -1.2, -0.95], { small: true, align: 'middle' })]; S.settle(4500);
        },
        update(S) { st.set3 = (ms) => setStrike(st.P, st.R, ms, S); st.knob.at(st.kp(v.pos)); const x = v.pos * C4.L * XS - (C4.L * XS) / 2; st.lb[0].set([x + 0.85, -0.3, -0.75]); st.lb[0].point([x + 0.42, -0.3, -0.62]); show(v.t); },
        fallback() { st.v3.replaceChildren(); const F = frameAt(R, v.t), h = L.fig(st.v3, { x: [0, 620], y: [-3, 3], aspect: 0.32, maxH: 280, xlabel: 'mm', ylabel: 'mm' }); h.line(Array.from(F.u, (y, i) => [i * R.h * 1000, y * 1000]), { c: 'c1', w: 2.6 }); h.dot(R.pos * 620, Math.max(-2.9, F.eta * 1000), { c: 'c2', r: 7 }); for (const x of fronts(R, F.t)) h.vline(x * 620, { c: 'hl', w: 1.4, dash: '4 3' }); show(v.t); },
      });
      show(v.t);
    },
  };

  /* ================= 3. twenty tonnes and slow beats (3D) ================= */
  const PU = 3.1, SWING = 40;                                     // units per meter; the lever's swing is drawn 40 times larger
  // the plan of a concert grand, meters: x from bass to treble, y from the keyboard to the tail
  const RIM = (() => { const p = [[-0.75, 0]]; for (let i = 0; i <= 14; i++) { const a = PI - (i / 14) * PI; p.push([-0.42 + 0.33 * Math.cos(a) + 0.0, 2.36 + 0.3 * Math.sin(a)]); } for (let i = 1; i <= 24; i++) { const s = i / 24, e = 0.5 - 0.5 * Math.cos(PI * s); p.push([-0.09 + 0.84 * e, 2.36 - 1.42 * s + 0.0 * e]); } p.push([0.75, 0.9], [0.75, 0]); return p; })();
  const strLen = (k) => (k < 20 ? 1.95 - 0.028 * k : Math.max(0.055, 0.62 * Math.pow(2, -(k - 39) * (k < 39 ? 0.62 : 0.93) / 12)));   // speaking lengths, note k = 0..87
  function buildPiano(S) {
    const TH = S.THREE, m = materials(S), P = {}, root = (P.root = new TH.Group()); root.scale.setScalar(PU); root.position.set(0, -1.22 * PU, 0); S.add(root);
    const shape = (pts) => new TH.Shape(pts.map((p) => new TH.Vector2(...p))), off = (pts, d) => { const c = [-0.12, 1.1]; return pts.map(([x, y]) => { const l = Math.hypot(x - c[0], y - c[1]); return [x - ((x - c[0]) / l) * d, y - ((y - c[1]) / l) * d]; }); };
    const lac = S.mat('#101012', { rough: 0.16, coat: 1, coatRough: 0.05 }), gold = S.mat('#cfa04c', { metal: 0.72, rough: 0.42, coat: 0.3 });
    const ex = (sh, h, z, b = 0) => new TH.ExtrudeGeometry(sh, { depth: h, bevelEnabled: b > 0, bevelSize: b, bevelOffset: -b, bevelThickness: b, bevelSegments: 2, curveSegments: 40 }).translate(0, 0, z);
    const inner = off(RIM, 0.045); inner[0] = [-0.705, 0]; inner[inner.length - 1] = [0.705, 0]; const rim = shape([...RIM, ...inner.slice().reverse()]); const add = (g, mat, o = {}) => { const q = new TH.Mesh(g, mat); q.castShadow = q.receiveShadow = true; if (o.p) q.position.set(...o.p); root.add(q); return q; };
    add(ex(rim, 0.3, -0.18, 0.006), lac); const sbm = m.spruce.clone(); { const g = ex(shape(off(RIM, 0.03)), 0.01, -0.09), u = g.attributes.uv; for (let i = 0; i < u.count; i++) { const x = u.getX(i), y = u.getY(i); u.setXY(i, (x + y) * 0.7, (x - y) * 1.6); } add(g, sbm); }
    // the iron plate: pin block web in front, a border along the rim, struts, cut open over the soundboard
    const pl = shape(off(RIM, 0.052)), hole = (pts) => pl.holes.push(new TH.Path(pts.map((p) => new TH.Vector2(...p))));
    hole([[-0.66, 0.62], [-0.3, 0.62], [-0.3, 2.15], [-0.42, 2.4], [-0.58, 2.36], [-0.66, 2.15]]); hole([[-0.25, 0.62], [0.06, 0.62], [0.06, 1.62], [-0.02, 1.85], [-0.12, 2.05], [-0.25, 2.2]]); hole([[0.11, 0.62], [0.36, 0.62], [0.36, 1.12], [0.26, 1.32], [0.11, 1.56]]); hole([[0.41, 0.62], [0.6, 0.62], [0.6, 0.76], [0.52, 0.9], [0.41, 1.02]]);
    for (let i = 0; i < 6; i++) { const a = [[-0.52, 2.44, 0.028]][0]; void a; }
    add(ex(pl, 0.016, -0.036, 0.004), gold); for (const [x, y1] of [[-0.275, 2.32], [0.085, 1.72], [0.385, 1.2]]) add(new TH.BoxGeometry(0.03, y1 - 0.42, 0.05).translate(x, (y1 + 0.42) / 2, 0.01), gold); add(new TH.BoxGeometry(1.36, 0.035, 0.04).translate(0, 0.6, 0.0), gold);
    // strings, tuning pins and hitch pins
    const rows = [], nTot = totals().n; let idx = 0; const C = []; P.info = []; void nTot;
    for (let k = 0; k < 88; k++) { const n = strings(k), bass = k < 20, x0 = -0.6 + (1.2 * (k + 0.5)) / 88, len = strLen(k), dx = bass ? 0.17 * len * (1 - k / 60) + 0.02 : -0.05 * len; for (let j = 0; j < n; j++) { const e = (j - (n - 1) / 2) * 0.0042, yS = 0.625, a = [x0 + e, yS, bass ? 0.03 : 0.008], q = Math.min(len, 1.72), b = [x0 + e + dx, yS + q, bass ? 0.024 : 0.002], pin = [x0 + e * 1.35, 0.44 - 0.05 * j - (k % 2) * 0.014, 0.0]; rows.push({ k, j, a, b, pin, r: bass ? 0.0021 - 0.00004 * k : 0.0011 }); idx++; } }
    void idx; const inst = (geo, mat, n) => { const q = new TH.InstancedMesh(geo, mat, n); q.castShadow = true; q.receiveShadow = false; q.frustumCulled = false; root.add(q); return q; }, unit = new TH.CylinderGeometry(1, 1, 1, 7, 1, true), MX = new TH.Matrix4(), Qn = new TH.Quaternion(), up = new TH.Vector3(0, 1, 0);
    const seg = (im, i, a, b, r) => { const A = new TH.Vector3(...a), Bv = new TH.Vector3(...b), d = Bv.clone().sub(A), l = d.length(); Qn.setFromUnitVectors(up, d.normalize()); MX.compose(A.add(Bv).multiplyScalar(0.5), Qn, new TH.Vector3(r, l, r)); im.setMatrixAt(i, MX); };
    P.str = inst(unit, S.mat('#ffffff', { metal: 0.85, rough: 0.28 }), rows.length * 2); P.rows = rows; rows.forEach((r, i) => { seg(P.str, 2 * i, r.a, r.b, r.r); seg(P.str, 2 * i + 1, [r.pin[0], r.pin[1], 0.02], r.a, r.r * 0.8); });
    P.pins = inst(new TH.CylinderGeometry(0.0034, 0.0034, 0.06, 10).rotateX(PI / 2), m.steel, rows.length); rows.forEach((r, i) => { MX.makeTranslation(r.pin[0], r.pin[1], 0.012); P.pins.setMatrixAt(i, MX); });
    P.hitch = inst(new TH.CylinderGeometry(0.003, 0.003, 0.03, 8).rotateX(PI / 2), m.steel, rows.length); rows.forEach((r, i) => { MX.makeTranslation(r.b[0], r.b[1] + 0.004, 0); P.hitch.setMatrixAt(i, MX); });
    // damper felts in a row, keyboard, fallboard, key slip
    const dam = inst(new TH.BoxGeometry(0.0115, 0.09, 0.022), lac, 66); for (let k = 0; k < 66; k++) { const r = rows.find((q) => q.k === k), t = 0.13 / Math.max(0.2, r.b[1] - r.a[1]); MX.makeTranslation(r.a[0] + (r.b[0] - r.a[0]) * t, r.a[1] + 0.13, k < 20 ? 0.046 : 0.024); dam.setMatrixAt(k, MX); }
    add(new TH.BoxGeometry(1.41, 0.24, 0.06).translate(0, 0.1, -0.15), lac); add(new TH.BoxGeometry(1.4, 0.03, 0.14).translate(0, 0.185, -0.03), lac); add(new TH.BoxGeometry(1.4, 0.3, 0.02).translate(0, 0.34, -0.06), gold); for (const x of [-0.68, 0.68]) add(new TH.BoxGeometry(0.05, 0.16, 0.11).translate(x - Math.sign(x) * 0.02, 0.09, -0.085), lac);
    const wk = inst(new TH.BoxGeometry(0.0225, 0.15, 0.022), m.white, 52); for (let i = 0; i < 52; i++) { MX.makeTranslation((i - 25.5) * 0.0236, 0.09, -0.075); wk.setMatrixAt(i, MX); } const bk = inst(new TH.BoxGeometry(0.0115, 0.095, 0.02), m.black, 36); { let i = 0; for (let w = 0; w < 51; w++) { const nm = (w + 5) % 7; if (nm === 2 || nm === 6) continue; MX.makeTranslation((w - 25) * 0.0236, 0.118, -0.058); if (i < 36) bk.setMatrixAt(i++, MX); } }
    // the tuning lever on one pin of the upper note
    P.lever = new TH.Group(); const K = (g, mat) => { const q = new TH.Mesh(g, mat); q.castShadow = true; P.lever.add(q); }; K(new TH.CylinderGeometry(0.011, 0.009, 0.05, 20).rotateX(PI / 2).translate(0, 0, 0.03), m.steel); K(new TH.CylinderGeometry(0.0065, 0.0065, 0.2, 16).translate(0, -0.1, 0).rotateX(-0.32).translate(0, 0, 0.05), m.steel); K(new TH.CapsuleGeometry(0.0155, 0.11, 8, 20).translate(0, -0.25, 0).rotateX(-0.32).translate(0, 0, 0.05), m.dark); root.add(P.lever);
    P.arrows = [[-0.45, 2.2], [0.0, 1.75], [0.33, 1.12]].map(([x, y]) => S.arrow([x * PU, (y - 1.22) * PU, 0.32], [0, -1.5, 0], { c: 'c2', r: 0.05 }));
    return P;
  }
  function paintStrings(P, S, mode, kSel) {
    const TH = S.THREE, c = new TH.Color(); P.rows.forEach((r, i) => { if (mode === 1) { const t = tension(r.k); c.copy(S.cmap.warm(clamp((t - 700) / 760, 0, 1))); } else c.set(r.k < 20 ? '#c9743c' : '#dfe5ec'); if (r.k === kSel && r.j === 1) c.copy(S.colour('hl')); if (r.k === 39 && r.j === 1) c.copy(S.colour('c1')); P.str.setColorAt(2 * i, c); P.str.setColorAt(2 * i + 1, c); }); P.str.instanceColor.needsUpdate = true;
  }
  let audio = null;
  function playPair(f1a, f2a, p, q) {                             // both notes with a few partials, dying away over four seconds
    audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume?.(); const t0 = audio.currentTime + 0.03, out = audio.createGain(); out.gain.setValueAtTime(0.0001, t0); out.gain.exponentialRampToValueAtTime(0.16, t0 + 0.012); out.gain.exponentialRampToValueAtTime(0.0008, t0 + 4.6); out.connect(audio.destination);
    const lp = [1, 0.5, 0.33, 0.22, 0.15, 0.1]; for (const f of [f1a, f2a]) lp.forEach((a, i) => { const n = i + 1, o = audio.createOscillator(), g = audio.createGain(); const strong = (f === f1a && n === p) || (f === f2a && n === q); o.frequency.value = n * f; g.gain.value = strong ? Math.max(a, 0.45) : a * 0.7; o.connect(g).connect(out); o.start(t0); o.stop(t0 + 4.7); });
  }
  D['pi-tuning'] = {
    three: true,
    render(ctx, v) {
      const st = frames(ctx), flat = isFlat(st), k = Math.round(v.iv), I = INTERVALS[k], b = beats(k, v.pin), f2 = upper(k, v.pin), Tn = pinT(v.pin), tot = totals(), kSel = 39 + I.semi, mode = Math.round(v.show); st.deg = v.pin; st.k = k;
      L.setText(st.cap1, flat ? T('The three strings of the note and the pin that is being turned.', '1 つの音の 3 本の弦と、回しているピンです。') : T('A concert grand from above, without its lid or music desk. The gold frame holds the pull of all the strings (orange arrows). Drag the end of the tuning lever: its swing is drawn 40 times larger than the real turn of the pin. The blue string is middle C; the gold one is being tuned.', '蓋と譜面台を外したコンサートグランドを上から見たものです。金色のフレームがすべての弦の引く力（オレンジの矢印）を支えます。チューニングレバーの先をドラッグしてください。レバーの振れは、実際のピンの回転の 40 倍に描いています。青い弦が中央のハ、金色の弦が調律している弦です。'));
      L.setText(st.cap2, k === 0 ? T('The two strings sounded together. Their sum swells and dies as they drift in and out of step.', '2 本の弦を同時に鳴らしたときの音です。歩調が合ったりずれたりして、音が強くなったり弱くなったりします。') : T(tx`Partial ${I.p} of the lower note and partial ${I.q} of the upper one lie close together, and their sum beats.`, tx`低い音の第 ${I.p} 倍音と高い音の第 ${I.q} 倍音は近い高さにあり、その和がうなります。`));
      L.setText(st.cap3, T('Beats against the turn of the pin. A tuner turns until the beating has the wanted speed. Drag the gold point.', 'ピンの回転に対するうなりの数です。調律師は、うなりが望みの速さになるまで回します。金色の点をドラッグしてください。'));
      st.g1.replaceChildren(); st.g2.replaceChildren(); st.leg.replaceChildren();
      const f = L.fig(st.g1, { x: [0, 3], y: [-2.3, 2.3], aspect: 0.6, maxH: 270, xlabel: T('time (s)', '時間（秒）'), ylabel: T('sound', '音') }), env = (t) => 2 * Math.abs(Math.cos(PI * b * t)) * Math.exp(-t / 3.2), carrier = (t) => (Math.sin(TAU * 41 * t) * env(t));
      f.line(L.sample(0, 3, 1500, (t) => [t, carrier(t)]), { c: 'c1', w: 0.9 }); f.line(L.sample(0, 3, 500, (t) => [t, env(t)]), { c: 'c2', w: 2.2 }); f.line(L.sample(0, 3, 500, (t) => [t, -env(t)]), { c: 'c2', w: 2.2 });
      const lim = [3, 9, 24][k], g = L.fig(st.g2, { x: [-1, 1], y: [-lim, lim], aspect: 0.6, maxH: 270, xlabel: T('pin turned (°)', 'ピンの回転（°）'), ylabel: T('beats a second', '1 秒のうなり') });
      g.hline(0, { c: 'muted', w: 1, layer: 'under' }); g.line(L.sample(-1, 1, 200, (x) => [x, clamp(beats(k, x), -lim, lim)]), { c: 'c1', w: 2.4 }); const bt = beats(k, 0); if (k) { g.hline(bt, { c: 'c3', w: 1.8, dash: '5 4' }); }
      g.handle(v.pin, clamp(b, -lim, lim), { c: 'hl', axis: 'x', bounds: [-1, 1, -lim, lim], label: T('pin', 'ピン'), onDrag: (x) => ctx.set('pin', Math.round(x * 200) / 200) });
      L.legend(st.leg, [{ c: 'c1', label: T('sum of the two tones; beats', '2 つの音の和、うなりの数') }, { c: 'c2', label: T('its loudness', 'その大きさ') }, ...(k ? [{ c: 'c3', dash: true, label: T('equal temperament', '平均律') }] : []), { c: 'hl', label: T('now', '現在') }]);
      ctx.readout([
        { k: T('pin', 'ピン'), v: `${fmt(v.pin, 3)}°` }, { k: T('tension of the string', '弦の張力'), v: `${fmt(Tn, 0)} N` }, { k: T('pitch change', '音高の変化'), v: T(`${fmt(pinCents(v.pin), 1)} cents`, `${fmt(pinCents(v.pin), 1)} セント`) }, { k: T('note', '音'), v: `${fmt(f2, 2)} Hz` },
        { k: T('beats', 'うなり'), v: T(`${fmt(Math.abs(b), 2)} a second`, `1 秒に ${fmt(Math.abs(b), 2)} 回`), tone: Math.abs(b) < 0.1 ? 'good' : 'key' }, { k: T('all strings together', 'すべての弦の合計'), v: `${fmt(tot.T / 1000, 0)} kN` },
      ], k === 0 ? T(tx`One degree of the pin is \(16\) cents, a sixth of a semitone, so a tuner works in hundredths of a degree. The ear helps: two strings a fifth of a cent apart still beat once every half minute.`, tx`ピンの 1 度は \(16\) セント、半音の約 6 分の 1 です。そのため調律師は 100 分の 1 度の単位で作業します。頼りになるのは耳で、2 本の弦が 0.2 セント違うだけでも、約 30 秒に 1 回うなります。`)
        : T(tx`In equal temperament this interval is not pure: it should beat ${fmt(Math.abs(bt), 2)} times a second${k === 1 ? ', with the upper note a little flat' : ', with the upper note clearly sharp'}. Tuners set it by counting.`, tx`平均律ではこの音程は純正ではありません。1 秒に ${fmt(Math.abs(bt), 2)} 回うなるのが正しく、${k === 1 ? '高い方の音がわずかに低くなります' : '高い方の音がはっきり高くなります'}。調律師はうなりを数えて合わせます。`));
      if (!st.btn) { const bar = L.h('div', 'lab-anim', st.bar); st.btn = L.h('button', 'lab-play', bar, T('Listen', '音を聞く')); st.btn.type = 'button'; st.btn.addEventListener('click', () => { const J = INTERVALS[st.k]; playPair(C4F, upper(st.k, st.deg), J.p, J.q); }); }
      const phone = (ctx.host.clientWidth || 900) < 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 1.25 : 0.56, maxH: 600, camera: phone ? [2.4, -9.4, 13.4] : [7.9, -4.6, 8.9], target: phone ? [0, 0.1, 0] : [0.15, -0.3, 0], fov: 30, minDistance: 1.6, envIntensity: 1.0,
        label: T('3D concert grand seen from above with a tuning lever on one pin. Drag to rotate; drag the end of the lever.', 'チューニングレバーをつけたコンサートグランドの 3D 表示。ドラッグで回転、レバーの先をドラッグしてください。'),
        init(S) {
          st.P = buildPiano(S); st.mode = -1;
          st.pp = () => st.P.rows.find((r) => r.k === 39 + INTERVALS[st.k].semi && r.j === 1).pin; st.tip = (deg) => { const p = st.pp(), a = -deg * SWING * DEG, L1 = 0.31; return [(p[0] + L1 * Math.sin(a)) * PU, (p[1] - L1 * Math.cos(a) - 1.22) * PU, 0.155 * PU]; };
          st.knob = S.handle(st.tip(v.pin), { c: 'hl', r: 0.09, plane: [[0, 0, 1], [0, 0, 0.155 * PU]], onDrag: (q) => { const p = st.pp(), a = Math.atan2(q.x / PU - p[0], p[1] - (q.y / PU + 1.22)), d = clamp(-a / DEG / SWING, -1, 1); ctx.set('pin', Math.round(d * 200) / 200); return st.tip(d); } });
          st.lb = [S.label(T('iron frame', '鉄のフレーム'), [-2.9, 2.2, 0.5], { small: true, align: 'end', to: [-1.72, 2.1, 0.02] }), S.label(T('bass strings, wound with copper', '銅を巻いた低音弦'), [-3.1, 0.2, 0.4], { small: true, align: 'end', to: [-1.5, 0.3, 0.09] }), S.label(T('tuning pins', 'チューニングピン'), [2.9, -2.5, 0.4], { small: true, to: [1.5, -2.5, 0.12] }), S.label(T('soundboard', '響板'), [2.8, 1.6, 0.2], { small: true, to: [0.95, 0.2, -0.2] })];
          S.settle(5000);
        },
        update(S) {
          if (st.mode !== mode || st.kP !== kSel) { st.mode = mode; st.kP = kSel; paintStrings(st.P, S, mode, kSel); st.P.arrows.forEach((a) => { a.visible = true; }); }
          const p = st.pp(); st.P.lever.position.set(p[0], p[1], 0.02); st.P.lever.rotation.z = -v.pin * SWING * DEG; st.knob.at(st.tip(v.pin)); S.invalidate();
        },
        fallback() { st.v3.replaceChildren(); const h = L.fig(st.v3, { x: [-10, 10], y: [-4, 4], equal: true, axes: false, grid: false, maxH: 300 }); for (const y of [-1.2, 0, 1.2]) h.seg([-6, y], [9, y], { c: y === 0 ? 'hl' : 'c1', w: y === 0 ? 3 : 2 }); h.circle(-7, 0, 0.8, { c: 'ink', w: 2, fill: true, fo: 0.2 }); const a = -PI / 2 - v.pin * 0.7; h.seg([-7, 0], [-7 + 3.4 * Math.cos(a), 3.4 * Math.sin(a)], { c: 'c2', w: 5 }); },
      });
    },
  };
})();
