'use strict';
(() => {
  const L = window.Lab, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const mod = (x, m) => ((x % m) + m) % m;

  /* ---------------- models (no DOM) ----------------
   * Gears: tooth counts of the reconstruction of Freeth et al. (Nature 2006 and 2008); `surv` marks the gears that survive in
   * the fragments, `tip` the radius to the tooth tips published for them, in mm. Every arbor stands at a point (x, y) of the
   * plane of the front dial, and every gear in a layer w, the depth behind the front plate, both in mm. Angles run
   * counterclockwise as seen from the front, and one turn of b1 is one year. The four gears e5, k1, k2, e6 ride on or through
   * the big wheel e3; k1 drives k2 through a pin in a slot, the two centers being 1.1 mm apart and the pin 9.6 mm from k1's.
   */
  const YEAR = 365.2422, SYN = 29.530589;                       // days
  const PIN = 9.6, OFF = 1.1;                                    // mm, Freeth et al. 2006
  const G = {}, GL = [];
  const gear = (name, N, m, axis, w, body, surv, tip) => { G[name] = { name, N, m, axis, w, body, surv: !!surv, tip }; GL.push(name); };
  gear('a1', 48, 0.5761, 'a', null, 'a', 1, 13.6);
  gear('b1', 223, 0.5761, 'b', 28, 'b', 1, 64.9); gear('b2', 64, 0.475, 'b', 31, 'b', 1, 15.5); gear('b3', 32, 0.5248, 'b', 34, 'moon', 1, 8.6);
  gear('c1', 38, 0.475, 'c', 31, 'c', 1, 10.3); gear('c2', 48, 0.4413, 'c', 42, 'c', 1, 11.3);
  gear('d1', 24, 0.4413, 'd', 42, 'd', 1, 5.6); gear('d2', 127, 0.4817, 'd', 45, 'd', 1, 31.6);
  gear('e1', 32, 0.5248, 'e', 34, 'eo', 1, 9.4); gear('e2', 32, 0.4817, 'e', 45, 'ei', 1, 7.8);
  gear('e3', 223, 0.4669, 'e', 51, 'et', 1, 52.6); gear('e4', 188, 0.5228, 'e', 48, 'et', 1, 50.2);
  gear('e5', 50, 0.5143, 'e', 54, 'ei', 1, 13.4); gear('e6', 50, 0.5363, 'e', 57, 'eo', 1, 13.9);
  gear('k1', 50, 0.5143, 'k1', 54, 'k1', 1, 13.5); gear('k2', 50, 0.5363, 'k2', 57, 'k2', 1, 14.0);
  gear('l1', 38, 0.475, 'l', 31, 'l', 1, 9.1); gear('l2', 53, 0.4896, 'l', 42, 'l', 1, 13.1);
  gear('m1', 96, 0.4896, 'm', 42, 'm', 1, 24.5); gear('m2', 15, 0.5087, 'm', 57, 'm', 1, 4.4); gear('m3', 27, 0.4669, 'm', 51, 'm', 0);
  gear('n1', 53, 0.5087, 'n', 57, 'n', 0); gear('n2', 15, 0.45, 'n', 60, 'n', 0); gear('n3', 57, 0.4171, 'n', 66, 'n', 0);
  gear('o1', 60, 0.4171, 'o', 66, 'o', 1, 13.3);
  gear('p1', 60, 0.45, 'p', 60, 'p', 0); gear('p2', 12, 0.45, 'p', 63, 'p', 0); gear('q1', 60, 0.45, 'q', 63, 'q', 0);
  gear('f1', 53, 0.5228, 'f', 48, 'f', 1, 14.0); gear('f2', 30, 0.508, 'f', 57, 'f', 1, 8.3);
  gear('g1', 54, 0.508, 'g', 57, 'g', 1, 14.2); gear('g2', 20, 0.4468, 'g', 60, 'g', 1, 4.9);
  gear('h1', 60, 0.4468, 'h', 60, 'h', 1, 14.0); gear('h2', 15, 0.4347, 'h', 63, 'h', 1, 3.9); gear('i1', 60, 0.4347, 'i', 63, 'i', 1, 13.4);
  // triangular tooth, in modules: addendum, dedendum, half width at the tip, at the pitch line (a little less on small pinions,
  // so that the straight flanks clear each other) and at the root
  const ADD = 1.15, DED = 1.35, HT = 0.1, HW = (N) => 0.7 - 3 / N, HR = (N) => HT + ((HW(N) - HT) * (ADD + DED)) / ADD;
  const pitchR = (g) => (G[g].N * G[g].m) / 2, tipR = (g) => pitchR(g) + ADD * G[g].m, rootR = (g) => pitchR(g) - DED * G[g].m;
  const MESH = [['b2', 'c1'], ['c2', 'd1'], ['d2', 'e2'], ['b2', 'l1'], ['l2', 'm1'], ['m3', 'e3'], ['e4', 'f1'], ['f2', 'g1'], ['g2', 'h1'], ['h2', 'i1'], ['m2', 'n1'], ['n2', 'p1'], ['p2', 'q1'], ['n3', 'o1'], ['e1', 'b3'], ['e5', 'k1'], ['k2', 'e6']];
  const dist = (A, B) => pitchR(A) + pitchR(B);
  // the arbors: each new one at the crossing of two circles whose radii are sums of pitch radii (side = +1 or -1 picks the crossing)
  const cross = (P, r, Q, s, side) => { const dx = Q[0] - P[0], dy = Q[1] - P[1], d = Math.hypot(dx, dy), a = (r * r - s * s + d * d) / (2 * d), h = Math.sqrt(r * r - a * a); return [P[0] + (a * dx - side * h * dy) / d, P[1] + (a * dy + side * h * dx) / d]; };
  const AX = { b: [0, 0] };
  { const be = dist('e1', 'b3'), t = 5 * DEG; AX.e = [be * Math.cos(t), be * Math.sin(t)];
    const de = dist('d2', 'e2'), t2 = 188 * DEG; AX.d = [AX.e[0] + de * Math.cos(t2), AX.e[1] + de * Math.sin(t2)];
    AX.c = cross(AX.b, dist('b2', 'c1'), AX.d, dist('c2', 'd1'), 1);
    const em = dist('m3', 'e3'), mx = 5; AX.m = [mx, AX.e[1] + Math.sqrt(em * em - (mx - AX.e[0]) ** 2)];
    AX.l = cross(AX.b, dist('b2', 'l1'), AX.m, dist('l2', 'm1'), 1);
    const mn = dist('m2', 'n1'); AX.n = [0, AX.m[1] + Math.sqrt(mn * mn - AX.m[0] ** 2)];
    AX.o = [-dist('n3', 'o1'), AX.n[1]]; AX.q = [24, AX.n[1]]; AX.p = cross(AX.n, dist('n2', 'p1'), AX.q, dist('p2', 'q1'), 1);
    AX.g = [0, -79.5]; AX.f = cross(AX.e, dist('e4', 'f1'), AX.g, dist('f2', 'g1'), 1);
    AX.i = [-24, -79.5]; AX.h = cross(AX.g, dist('g2', 'h1'), AX.i, dist('h2', 'i1'), 1); }
  const RK1 = dist('e5', 'k1'), RK2 = RK1 + OFF;                 // distances of the two k centers from e, along one radius of e3
  // turns per year of every arbor, from the tooth counts (counterclockwise from the front is positive)
  const R = { b: -1 };
  R.c = (-R.b * G.b2.N) / G.c1.N; R.d = (-R.c * G.c2.N) / G.d1.N; R.ei = (-R.d * G.d2.N) / G.e2.N;
  R.l = (-R.b * G.b2.N) / G.l1.N; R.m = (-R.l * G.l2.N) / G.m1.N; R.et = (-R.m * G.m3.N) / G.e3.N;
  R.n = (-R.m * G.m2.N) / G.n1.N; R.o = (-R.n * G.n3.N) / G.o1.N; R.p = (-R.n * G.n2.N) / G.p1.N; R.q = (-R.p * G.p2.N) / G.q1.N;
  R.f = (-R.et * G.e4.N) / G.f1.N; R.g = (-R.f * G.f2.N) / G.g1.N; R.h = (-R.g * G.g2.N) / G.h1.N; R.i = (-R.h * G.h2.N) / G.i1.N;
  R.a = (-G.b1.N) / G.a1.N;                                       // the crank: 223/48 turns a year
  const TURN = G.a1.N / G.b1.N;                                   // years in one turn of the crank
  const lead = (A, d = OFF, r = PIN) => Math.atan2(d * Math.sin(A), r - d * Math.cos(A));   // how far k2 runs ahead of k1; A = 0 at perigee
  const leadRate = (A, d = OFF, r = PIN) => (d * r * Math.cos(A) - d * d) / (r * r + d * d - 2 * r * d * Math.cos(A)); // d(lead)/dA
  function anglesAt(years) {                                      // rotation of every body, radians
    const th = {}; for (const k of Object.keys(R)) th[k] = TAU * R[k] * years;
    const A = th.ei - th.et; th.k1 = -A; th.k2 = -(A + lead(A)); th.eo = th.ei + lead(A); th.moon = -th.eo; th.A = A;
    return th;
  }
  // where each gear's first tooth must sit on its arbor so that every pair starts with a tooth facing a gap
  const PH = {};
  { const dir = (P, Q) => Math.atan2(Q[1] - P[1], Q[0] - P[0]);
    const link = (A, B, alpha) => { const u = ((alpha - PH[A]) * G[A].N) / TAU; PH[B] = alpha + PI - ((0.5 - u) * TAU) / G[B].N; };
    PH.b1 = 0; PH.a1 = -PI / G.a1.N; PH.b2 = 0; link('b2', 'c1', dir(AX.b, AX.c)); link('b2', 'l1', dir(AX.b, AX.l));
    PH.c2 = 0; link('c2', 'd1', dir(AX.c, AX.d)); PH.d2 = 0; link('d2', 'e2', dir(AX.d, AX.e)); PH.l2 = 0; link('l2', 'm1', dir(AX.l, AX.m));
    PH.m3 = 0; link('m3', 'e3', dir(AX.m, AX.e)); PH.e4 = 0; link('e4', 'f1', dir(AX.e, AX.f)); PH.f2 = 0; link('f2', 'g1', dir(AX.f, AX.g));
    PH.g2 = 0; link('g2', 'h1', dir(AX.g, AX.h)); PH.h2 = 0; link('h2', 'i1', dir(AX.h, AX.i));
    PH.m2 = 0; link('m2', 'n1', dir(AX.m, AX.n)); PH.n2 = 0; link('n2', 'p1', dir(AX.n, AX.p)); PH.p2 = 0; link('p2', 'q1', dir(AX.p, AX.q)); PH.n3 = 0; link('n3', 'o1', dir(AX.n, AX.o));
    PH.e1 = 0; link('e1', 'b3', dir(AX.e, AX.b)); PH.e5 = 0; link('e5', 'k1', 0); PH.k2 = 0; link('k2', 'e6', PI); }
  // world position of an axis (the k centers ride on e3)
  const axisAt = (ax, th) => (ax === 'k1' || ax === 'k2' ? [AX.e[0] + (ax === 'k1' ? RK1 : RK2) * Math.cos(th.et), AX.e[1] + (ax === 'k1' ? RK1 : RK2) * Math.sin(th.et)] : AX[ax]);
  const bodyAngle = (name, th) => (name === 'k1' ? th.et + th.k1 : name === 'k2' ? th.et + th.k2 : th[G[name].body]) + PH[name];
  // half width of a tooth (mm) at radius r, and how deep the point lies inside the metal of the gear (mm, negative = clear)
  function depthIn(name, th, P) {
    const g = G[name], c = axisAt(g.axis, th), dx = P[0] - c[0], dy = P[1] - c[1], r = Math.hypot(dx, dy), rt = tipR(name), rr = rootR(name);
    if (r >= rt) return rt - r; if (r <= rr) return Math.min(rr - r, g.m) + 0;
    const pitch = TAU / g.N, a = mod(Math.atan2(dy, dx) - bodyAngle(name, th) + pitch / 2, pitch) - pitch / 2, h = (r - rr) / (rt - rr), hw = (HR(g.N) + (HT - HR(g.N)) * h) * g.m;
    return Math.min(hw - Math.abs(a) * r, rt - r);
  }
  // the deepest that any sampled point of either gear's teeth goes into the other at one instant (mm; negative = clear)
  function overlap(A, B, years) {
    const th = anglesAt(years); let worst = -1e9;
    for (const [P, Q] of [[A, B], [B, A]]) {
      const g = G[P], c = axisAt(g.axis, th), q = axisAt(G[Q].axis, th), dir = Math.atan2(q[1] - c[1], q[0] - c[0]), a0 = bodyAngle(P, th), k0 = Math.round(((dir - a0) * g.N) / TAU);
      for (let k = k0 - 3; k <= k0 + 3; k++) for (const s of [-1, 1]) for (let j = 0; j <= 8; j++) {
        const h = j / 8, r = rootR(P) + h * (tipR(P) - rootR(P)), hw = (HR(g.N) + (HT - HR(g.N)) * h) * g.m, a = a0 + (k * TAU) / g.N + (s * hw) / r;
        worst = Math.max(worst, depthIn(Q, th, [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]));
      }
    }
    return worst;
  }
  // arbors as cylinders [axis, radius, from w, to w, body]; used for drawing and for the clearance check
  const THK = 1.8;
  const SHAFT = [
    ['b', 4, -5, 32, 'b'], ['b', 2, -11, 36, 'moon'], ['c', 2.4, 29.6, 43.4, 'c'], ['d', 2.4, 39, 46.4, 'd'], ['l', 2.4, 29.6, 43.2, 'l'],
    ['m', 1.9, 39, 72, 'm'], ['e', 2, 32.6, 60, 'eo'], ['e', 3.2, 43.6, 55.4, 'ei'], ['e', 4.6, 47, 52.4, 'et'],
    ['f', 2.2, 39, 72, 'f'], ['g', 2.1, 55.6, 81, 'g'], ['h', 1.7, 58.6, 72, 'h'], ['i', 1.8, 61.6, 77.5, 'i'],
    ['n', 1.9, 55.6, 81, 'n'], ['o', 1.8, 64.6, 77.5, 'o'], ['p', 1.5, 58.6, 72, 'p'], ['q', 1.8, 61.6, 77.5, 'q'],
  ];
  // the smallest gap between two parts that share a layer, are not coaxial and do not mesh (mm)
  function minClearance(years) {
    const th = anglesAt(years), P = [];
    for (const n of GL) if (n !== 'a1') P.push({ n, c: axisAt(G[n].axis, th), r: tipR(n), a: G[n].w - THK / 2, b: G[n].w + THK / 2, ax: G[n].axis });
    for (const [ax, r, a, b, body] of SHAFT) P.push({ n: `arbor ${body}`, c: AX[ax], r, a, b, ax });
    let best = { gap: 1e9 };
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
      const A = P[i], B = P[j]; if (A.ax === B.ax || A.b <= B.a || B.b <= A.a) continue;
      if (MESH.some(([x, y]) => (x === A.n && y === B.n) || (x === B.n && y === A.n))) continue;
      if ((A.ax === 'k1' && B.ax === 'k2') || (A.ax === 'k2' && B.ax === 'k1')) continue;
      const gap = Math.hypot(A.c[0] - B.c[0], A.c[1] - B.c[1]) - A.r - B.r; if (gap < best.gap) best = { gap, a: A.n, b: B.n };
    }
    return best;
  }
  /* ---- the sky the dials show ---- */
  const months = (y) => (y * 235) / 19;                          // synodic months, from the 19-year relation built into the gears
  function sky(years) {
    const th = anglesAt(years), sun = mod(-th.b, TAU), moon = mod(-th.moon, TAU), el = mod(moon - sun, TAU);
    return { sun, moon, el, age: (el / TAU) * SYN, lit: (1 - Math.cos(el)) / 2, months: months(years), metonic: mod(R.n * years, 5), saros: mod(R.g * years, 4), games: mod(-R.o * years, 1), callippic: mod(R.q * years, 1), exeligmos: mod(R.i * years, 1) };
  }
  /* ---- the Moon's motion through the pin and slot, against an ellipse ---- */
  const ANOM = 27.55455, ECC = 0.0549;                           // anomalistic month (days), eccentricity of the Moon's orbit
  const kepler = (M, e = ECC) => { let E = M; for (let i = 0; i < 12; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); return 2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(E / 2), Math.sqrt(1 - e) * Math.cos(E / 2)); };
  const eqCenter = (M, e = ECC) => { const x = kepler(M, e) - M; return Math.atan2(Math.sin(x), Math.cos(x)); };
  const MEAN = 360 / 27.321661, APS = 360 / (8.8826 * YEAR);     // degrees a day: the mean Moon, and the slow turning of e3
  const moonSpeed = (A, d) => APS + (MEAN - APS) * (1 + leadRate(A, d));
  const keplerSpeed = (M, e = ECC) => { const nu = kepler(M, e); return APS + ((MEAN - APS) * (1 + e * Math.cos(nu)) ** 2) / Math.pow(1 - e * e, 1.5); };
  /* ---- eclipses: 223 synodic = 242 draconic months; the signs of the reconstructed Saros dial (Freeth et al. 2008) ---- */
  const LUNAR = [2, 8, 14, 20, 26, 32, 37, 43, 49, 55, 61, 67, 73, 79, 84, 90, 96, 102, 108, 114, 120, 125, 131, 137, 143, 149, 155, 161, 167, 172, 178, 184, 190, 196, 202, 208, 214, 219];
  const SOLAR = [8, 13, 25, 31, 37, 43, 55, 60, 72, 78, 84, 90, 102, 107, 119, 125, 131, 137, 154, 166, 172, 178, 184, 201, 207, 213, 219];
  const F0 = 126.2, LIM = 15.2, SOUTH = -6;                      // degrees: start of the argument of latitude, and the limits that reproduce the signs
  const FSTEP = (360 * 242) / 223;                               // argument of latitude gained in one synodic month
  const argLat = (m) => F0 + m * FSTEP;                          // m = months since the start; new Moon at whole m, full Moon half-way
  const nodeDist = (F) => mod(F + 90, 180) - 90;                 // degrees past the nearest node
  const northDist = (F) => { const d = nodeDist(F); return Math.abs(d) * Math.sign(Math.sin(F * DEG) || 1); };  // positive when the Moon is north of the ecliptic
  const lunarAt = (n) => Math.abs(nodeDist(argLat(n - 0.5))) < LIM;
  const solarAt = (n) => { const x = northDist(argLat(n)); return x < LIM && x > SOUTH; };
  const predicted = () => { const l = [], s = []; for (let n = 1; n <= 223; n++) { if (lunarAt(n)) l.push(n); if (solarAt(n)) s.push(n); } return { l, s }; };
  // the engraved spiral: half circles about two centers, as on the back dials; psi = angle turned from the bottom, radius from the pointer's axis
  function spiralR(psi, r0, pitch) { const j = Math.max(0, Math.floor(psi / PI + 1e-9)), c = pitch / 4, cj = j % 2 ? -c : c, Rj = r0 + j * 2 * c, u = -Math.cos(psi); return cj * u + Math.sqrt(Rj * Rj - cj * cj * (1 - u * u)); }
  // the model sky of the third figure: the Moon of radius RMN on a circle of radius RM tilted by TILT, m months after the start,
  // seen in the frame that keeps the Sun on +x
  const TILT = 30 * DEG, RM = 1.9, RE = 0.27, RMN = 0.105, RSH = 0.18;   // model sizes: chosen together so that shadow and Moon touch at the real distance from the node
  const moonAt = (m) => { const e = TAU * m, b = Math.atan(Math.tan(TILT) * Math.sin(argLat(m) * DEG)); return [RM * Math.cos(b) * Math.cos(e), RM * Math.cos(b) * Math.sin(e), RM * Math.sin(b)]; };
  const nextEclipse = (m, dir) => { const E = []; for (let n = 1; n <= 223; n++) { if (lunarAt(n)) E.push(n - 0.5); if (solarAt(n)) E.push(n); } E.sort((a, b) => a - b); return dir > 0 ? E.find((x) => x > m + 1e-6) ?? E[0] : E.reverse().find((x) => x < m - 1e-6) ?? E[0]; };
  const M = { moonAt, TILT, RM, RE, RMN, RSH, nextEclipse, G, GL, R, AX, MESH, PIN, OFF, TURN, RK1, RK2, SHAFT, pitchR, tipR, rootR, dist, lead, leadRate, anglesAt, axisAt, overlap, minClearance, months, sky, ANOM, ECC, kepler, eqCenter, moonSpeed, keplerSpeed, MEAN, APS, LUNAR, SOLAR, argLat, nodeDist, northDist, lunarAt, solarAt, predicted, spiralR, SYN, YEAR };
  (window.LabModels = window.LabModels || {})['antikythera-mechanism'] = M;
  if (!L.fig) return; // model-only load (checks)
  const T = L.T, fmt = L.fmt;
  /* ---------- building blocks: everything is modeled in mm in the plane of the front dial (x right, y up, z towards a reader
   * in front) and scaled once; `w` is the depth behind the front plate, so that the layers can be drawn apart ---------- */
  const U = 0.02, WM = 38;
  const COL = { bronze: '#bf8a56', bright: '#ffc777', lost: '#a4acb5', lostBright: '#f0f4f8', arbor: '#a8784a', gold: '#ffd27a', plate: '#d3a069' };
  function batch(TH) {                                            // one mesh from many parts, with a color and a depth layer per vertex
    const P = [], N = [], UV = [], C = [], W = [], O = [], ranges = {}, v = new TH.Vector3(), n = new TH.Vector3();
    return {
      ranges,
      add(geo, o = {}) {
        const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, nn = g.attributes.normal, uv = g.attributes.uv, c = new TH.Color(o.c ?? COL.bronze), a0 = P.length / 3;
        for (let i = 0; i < p.count; i++) {
          v.fromBufferAttribute(p, i); n.fromBufferAttribute(nn, i);
          if (o.m) { v.applyMatrix4(o.m); n.transformDirection(o.m); }
          let w = o.w ?? 0, off = v.z; if (o.span) { w = v.z > 0 ? o.span[0] : o.span[1]; off = 0; }
          P.push(v.x, v.y, 0); N.push(n.x, n.y, n.z); C.push(c.r, c.g, c.b); W.push(w); O.push(off);
          if (o.span) UV.push(0.02 * (o.span[0] + (v.z > 0 ? 0 : 12)), 0.02 * Math.atan2(v.y, v.x) * 6); else UV.push(uv ? uv.getX(i) * 0.012 : 0, uv ? uv.getY(i) * 0.012 : 0);
        }
        if (o.tag) (ranges[o.tag] ||= []).push([a0, P.length / 3]);
        g.dispose?.(); return this;
      },
      mesh(mat) {
        const g = new TH.BufferGeometry(), at = (a, k) => new TH.BufferAttribute(new Float32Array(a), k);
        g.setAttribute('position', at(P, 3)); g.setAttribute('normal', at(N, 3)); g.setAttribute('uv', at(UV, 2)); g.setAttribute('color', at(C, 3));
        const m = new TH.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
        m.spread = (Y) => { const p = g.attributes.position; for (let i = 0; i < W.length; i++) p.setZ(i, -Y(W[i]) + O[i]); p.needsUpdate = true; g.computeBoundingBox(); g.computeBoundingSphere(); };
        m.paint = (tag, hex) => { const c = new TH.Color(hex), a = g.attributes.color; for (const [i0, i1] of ranges[tag] || []) for (let i = i0; i < i1; i++) a.setXYZ(i, c.r, c.g, c.b); a.needsUpdate = true; };
        m.spread((w) => w); return m;
      },
    };
  }
  // outline of a gear with straight-sided triangular teeth, first tooth at angle ph
  function gearShape(TH, name, ph = 0, o = {}) {
    const g = G[name], pts = [], rr = rootR(name) * (o.k ?? 1), rt = tipR(name) * (o.k ?? 1), m = g.m * (o.k ?? 1);
    for (let i = 0; i < g.N; i++) { const a = ph + (i * TAU) / g.N; for (const [r, s] of [[rr, -HR(g.N)], [rt, -HT], [rt, HT], [rr, HR(g.N)]]) pts.push(new TH.Vector2(r * Math.cos(a + (s * m) / r), r * Math.sin(a + (s * m) / r))); }
    const sh = new TH.Shape(pts), circ = (x, y, r) => { const h = new TH.Path(); h.absarc(x, y, r, 0, TAU, true); return h; };
    for (const h of o.holes || []) sh.holes.push(circ(...h));
    if (o.spokes) { const [ri, ro, hw] = o.spokes; for (let k = 0; k < 4; k++) { const q = [], a = (k * PI) / 2, A = (r) => Math.asin(hw / r); for (let j = 0; j <= 24; j++) { const t = a + A(ro) + ((PI / 2 - 2 * A(ro)) * j) / 24; q.push(new TH.Vector2(ro * Math.cos(t), ro * Math.sin(t))); } for (let j = 8; j >= 0; j--) { const t = a + A(ri) + ((PI / 2 - 2 * A(ri)) * j) / 8; q.push(new TH.Vector2(ri * Math.cos(t), ri * Math.sin(t))); } sh.holes.push(new TH.Path(q)); } }
    if (o.slot) { const [x0, x1, hw] = o.slot, h = new TH.Path(); h.absarc(x1, 0, hw, -PI / 2, PI / 2, false); h.absarc(x0, 0, hw, PI / 2, (3 * PI) / 2, false); sh.holes.push(h); }
    return sh;
  }
  const slab = (TH, shape, t = THK, seg = 40) => new TH.ExtrudeGeometry(shape, { depth: t, bevelEnabled: false, curveSegments: seg }).translate(0, 0, -t / 2);
  const rod = (TH, r, seg = 28) => new TH.CylinderGeometry(r, r, 1, seg).rotateX(PI / 2);
  const bar = (TH, a, b, wd, t = 2) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); return new TH.BoxGeometry(d, wd, t).rotateZ(Math.atan2(b[1] - a[1], b[0] - a[0])).translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0); };
  const needle = (TH, r0, r1, w0, w1, t = 1) => slab(TH, new TH.Shape([[r0, -w0], [r1 - 2 * w1, -w1], [r1, 0], [r1 - 2 * w1, w1], [r0, w0]].map((p) => new TH.Vector2(...p))), t);
  // cast bronze: slow mottling and fine scratches, for color and for roughness
  function bronzeMaps(S) {
    const f = S.noise.fbm3, a = S.canvasTexture(256, 256, (u, v) => { const x = Math.cos(TAU * u), y = Math.sin(TAU * u), z = Math.cos(TAU * v), q = Math.sin(TAU * v), n = f(x * 1.7 + 5, y * 1.7 + q, z * 1.7, 5), k = f(x * 9, y * 9 + q * 9, z * 9, 3), g = 255 * clamp(0.88 + 0.2 * n + 0.06 * (k - 0.5), 0, 1); return [g, g * 0.985, g * 0.95]; });
    const r = S.canvasTexture(256, 256, (u, v) => { const x = Math.cos(TAU * u), y = Math.sin(TAU * u), z = Math.cos(TAU * v), q = Math.sin(TAU * v), n = f(x * 3 + 2, y * 3 + q * 2, z * 3, 4), g = 255 * clamp(0.74 + 0.5 * (n - 0.35), 0.5, 1); return [g, g, g]; }, { linear: true });
    for (const t of [a, r]) { t.wrapS = t.wrapT = S.THREE.RepeatWrapping; t.anisotropy = 8; }
    return { a, r };
  }
  const bronze = (S, mp, o = {}) => { const m = S.mat('#ffffff', { map: mp.a, roughMap: mp.r, metal: 1, rough: 0.36, coat: 0.25, coatRough: 0.3, ...o }); m.vertexColors = true; return m; };
  /* ---------- the engraved plates, drawn on canvases ---------- */
  const ZOD = ['ΚΡΙΟΣ', 'ΤΑΥΡΟΣ', 'ΔΙΔΥΜΟΙ', 'ΚΑΡΚΙΝΟΣ', 'ΛΕΩΝ', 'ΠΑΡΘΕΝΟΣ', 'ΧΗΛΑΙ', 'ΣΚΟΡΠΙΟΣ', 'ΤΟΞΩΤΗΣ', 'ΑΙΓΟΚΕΡΩΣ', 'ΥΔΡΟΧΟΟΣ', 'ΙΧΘΥΕΣ'];
  const EGY = ['ΘΩΘ', 'ΦΑΩΦΙ', 'ΑΘΥΡ', 'ΧΟΙΑΚ', 'ΤΥΒΙ', 'ΜΕΧΕΙΡ', 'ΦΑΜΕΝΩΘ', 'ΦΑΡΜΟΥΘΙ', 'ΠΑΧΩΝ', 'ΠΑΥΝΙ', 'ΕΠΙΦΙ', 'ΜΕΣΟΡΗ'];
  const COR = ['ΦΟΙ', 'ΚΡΑ', 'ΛΑΝ', 'ΜΑΧ', 'ΔΩΔ', 'ΕΥΚ', 'ΑΡΤ', 'ΨΥΔ', 'ΓΑΜ', 'ΑΓΡ', 'ΠΑΝ', 'ΑΠΕ'];
  const STARS = ['Λ  ΥΑΔΕΣ ΔΥΝΟΥΣΙΝ ΕΣΠΕΡΙΑΙ', 'Μ  ΤΑΥΡΟΣ ΑΡΧΕΤΑΙ ΕΠΙΤΕΛΛΕΙΝ', 'Ν  ΛΥΡΑ ΕΠΙΤΕΛΛΕΙ ΕΣΠΕΡΙΑ', 'Ξ  ΠΛΕΙΑΣ ΕΠΙΤΕΛΛΕΙ ΕΩΙΑ', 'Ο  ΥΑΣ ΕΠΙΤΕΛΛΕΙ ΕΩΙΑ', 'Π  ΔΙΔΥΜΟΙ ΑΡΧΟΝΤΑΙ ΕΠΙΤΕΛΛΕΙΝ', 'Ρ  ΑΕΤΟΣ ΕΠΙΤΕΛΛΕΙ ΕΣΠΕΡΙΟΣ', 'Σ  ΑΡΚΤΟΥΡΟΣ ΔΥΝΕΙ ΕΩΙΟΣ'];
  const PLATE = { x0: -80, x1: 80, y0: -160.5, y1: 156.5 };
  function engraver(S, w, h, px) {                                // a canvas in mm: x right, y up, origin at (ox, oy) from its lower left corner
    const cv = document.createElement('canvas'); cv.width = Math.round(w * px); cv.height = Math.round(h * px);
    const g = cv.getContext('2d'), low = document.createElement('canvas'); low.width = 96; low.height = Math.round((96 * h) / w);
    const lg = low.getContext('2d'), img = lg.createImageData(low.width, low.height);
    for (let j = 0; j < low.height; j++) for (let i = 0; i < low.width; i++) { const n = S.noise.fbm3(i * 0.05, j * 0.05, 3.1, 5), k = 4 * (j * low.width + i), q = 0.8 + 0.42 * (n - 0.35); img.data[k] = Math.min(255, 226 * q); img.data[k + 1] = Math.min(255, 178 * q); img.data[k + 2] = Math.min(255, 112 * q); img.data[k + 3] = 255; }
    lg.putImageData(img, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(low, 0, 0, cv.width, cv.height);
    const E = {
      cv, g, ox: 0, oy: 0, ink: 'rgba(38,20,6,0.9)', lite: 'rgba(255,226,170,0.32)',
      X: (x) => (x + E.ox) * px, Y: (y) => cv.height - (y + E.oy) * px,
      stroke(path, lw, c) { for (const [col, d] of c ? [[c, 0]] : [[E.lite, 0.14 * px], [E.ink, 0]]) { g.save(); g.translate(d, d); g.strokeStyle = col; g.lineWidth = lw * px; g.beginPath(); path(); g.stroke(); g.restore(); } },
      line(a, b, lw = 0.22, c) { E.stroke(() => { g.moveTo(E.X(a[0]), E.Y(a[1])); g.lineTo(E.X(b[0]), E.Y(b[1])); }, lw, c); },
      circle(x, y, r, lw = 0.3, c) { E.stroke(() => { g.moveTo(E.X(x) + r * px, E.Y(y)); g.arc(E.X(x), E.Y(y), r * px, 0, TAU); }, lw, c); },
      dot(x, y, r, c = E.ink) { g.fillStyle = c; g.beginPath(); g.arc(E.X(x), E.Y(y), r * px, 0, TAU); g.fill(); },
      text(s, x, y, size, rot = 0, o = {}) { g.save(); g.translate(E.X(x), E.Y(y)); g.rotate(rot); g.font = `${o.w ?? 600} ${size * px}px Georgia, "Times New Roman", serif`; g.textAlign = o.align ?? 'center'; g.textBaseline = 'middle'; g.fillStyle = E.lite; g.fillText(s, 0.12 * px, 0.12 * px); g.fillStyle = o.c ?? E.ink; g.fillText(s, 0, 0); g.restore(); },
      arcText(s, x, y, r, mid, size, sp = 0.72) { const n = s.length, st = (size * sp) / r; for (let i = 0; i < n; i++) { const a = mid + (i - (n - 1) / 2) * st; E.text(s[i], x + r * Math.sin(a), y + r * Math.cos(a), size, a); } }, // clockwise from the top
      texture() { const t = new S.THREE.CanvasTexture(cv); t.colorSpace = S.THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; return t; },
    };
    return E;
  }
  function starPlate(S, k) {                                       // the two inscribed plates above and below the dial
    const E = engraver(S, 160, 76, 6.4); E.ox = 80; E.oy = 38;
    STARS.slice(4 * k, 4 * k + 4).forEach((s, i) => E.text(s, -70, 25 - i * 16.5, 6.2, 0, { align: 'left', w: 500 })); for (const y of [35, -35]) E.line([-76, y], [76, y], 0.35);
    return E.texture();
  }
  function frontPlate(S) {
    const E = engraver(S, 160, 160, 9); E.ox = 80; E.oy = 80;
    for (const [r, w] of [[76.5, 0.5], [68.6, 0.35], [68, 0.35], [60.5, 0.45], [59.6, 0.2]]) E.circle(0, 0, r, w);
    for (let d = 0; d < 360; d++) { const a = d * DEG, r1 = d % 30 === 0 ? 60.5 : d % 5 === 0 ? 65.2 : 66.3; E.line([68 * Math.sin(a), 68 * Math.cos(a)], [r1 * Math.sin(a), r1 * Math.cos(a)], d % 30 === 0 ? 0.35 : 0.16); }
    ZOD.forEach((s, i) => E.arcText(s, 0, 0, 62.9, (i * 30 + 15) * DEG, 3.4));
    const day = TAU / 365, a0 = -0.42;                            // the calendar ring turns; here it is set by eye
    for (let d = 0; d < 365; d++) { const a = a0 + d * day, big = d % 30 === 0; E.line([68.6 * Math.sin(a), 68.6 * Math.cos(a)], [(big ? 76.5 : 70) * Math.sin(a), (big ? 76.5 : 70) * Math.cos(a)], big ? 0.35 : 0.16); if (d % 1 === 0) E.dot(77.9 * Math.sin(a), 77.9 * Math.cos(a), 0.28); }
    EGY.forEach((s, i) => E.arcText(s, 0, 0, 73.2, a0 + (i * 30 + 15) * day, 3.6));
    E.text('E', 74.2 * Math.sin(a0 + 362.5 * day), 74.2 * Math.cos(a0 + 362.5 * day), 2.6, a0 + 362.5 * day);
    for (const r of [52, 44, 36, 28, 20]) E.circle(0, 0, r, 0.18);
    return E.texture();
  }
  const SPM = { r0: 36, pitch: 6.5, turns: 5, N: 235 }, SPS = { r0: 36, pitch: 8.2, turns: 4, N: 223 };
  function spiralDial(E, x, y, sp, cell) {                        // clockwise from the bottom, as seen from the back
    const at = (psi, r) => [x - r * Math.sin(psi), y - r * Math.cos(psi)], end = sp.turns * TAU;
    const run = (off, lw, c) => E.stroke(() => { for (let i = 0; i <= 900; i++) { const psi = (i / 900) * (off > 1 ? end : end), p = at(psi, spiralR(psi, sp.r0, sp.pitch) + off); if (i) E.g.lineTo(E.X(p[0]), E.Y(p[1])); else E.g.moveTo(E.X(p[0]), E.Y(p[1])); } }, lw, c);
    for (let k = 0; k < sp.N; k++) { const a = ((k + 0.5) / sp.N) * end, r = spiralR(a, sp.r0, sp.pitch), b = (k / sp.N) * end, rb = spiralR(b, sp.r0, sp.pitch); cell(k + 1, at(a, r + sp.pitch / 2 + 0.25), a, r); E.line(at(b, rb + 0.6), at(b, rb + sp.pitch - 0.6), 0.16); }
    run(0, 1.1, 'rgba(18,9,3,0.95)'); run(sp.pitch - 0.02, 0.24);
  }
  function backPlate(S) {
    const E = engraver(S, 160, 316, 6.4); E.ox = 80; E.oy = 160;
    const N = [0, AX.n[1]], Gc = [0, AX.g[1]]; let mon = 0, yr = 1; const leap = new Set([3, 6, 8, 11, 14, 17, 19]);
    const names = []; while (names.length < 235) { for (let k = 0; k < 12; k++) { names.push(COR[k]); if (k === 0 && leap.has(yr)) names.push(COR[0]); } yr++; } void mon;
    spiralDial(E, N[0], N[1], SPM, (k, p, a) => E.text(names[k - 1], p[0], p[1], 2.1, a + PI, { w: 700 }));
    spiralDial(E, Gc[0], Gc[1], SPS, (k, p, a, r) => { const l = LUNAR.includes(k), s = SOLAR.includes(k); if (l || s) { const q = (d) => [Gc[0] - (r + d) * Math.sin(a), Gc[1] - (r + d) * Math.cos(a)]; if (l) { const c = q(l && s ? 5.6 : 4.3); E.text('Σ', c[0], c[1], 3.1, a + PI, { w: 700 }); } if (s) { const c = q(l && s ? 2.6 : 4.3); E.text('Η', c[0], c[1], 3.1, a + PI, { w: 700 }); } } });
    // the small dials, seen from the back: Games on the right and Callippic on the left of the upper one, Exeligmos on the right of the lower one
    const quad = (x, y, r, n, lab, rot = 0) => { E.circle(x, y, r, 0.35); for (let i = 0; i < n; i++) { const a = rot + (i * TAU) / n; E.line([x, y], [x + r * Math.sin(a), y + r * Math.cos(a)], 0.25); } lab.forEach((s, i) => { const a = rot + ((i + 0.5) * TAU) / n; s.split('|').forEach((t, j, all) => E.text(t, x + 0.6 * r * Math.sin(a), y + 0.6 * r * Math.cos(a) + ((all.length - 1) / 2 - j) * 2, 1.7)); }); };
    quad(-AX.o[0], AX.o[1], 10.5, 4, ['LΔ|ΝΕΜΕΑ|ΑΛΙΕΙΑ', 'LΓ|ΙΣΘΜΙΑ|ΠΥΘΙΑ', 'LΒ|ΝΕΜΕΑ|ΝΑΑ', 'LΑ|ΙΣΘΜΙΑ|ΟΛΥΜΠΙΑ']); quad(-AX.q[0], AX.q[1], 10.5, 4, ['Α', 'Β', 'Γ', 'Δ']);
    quad(-AX.i[0], AX.i[1], 10, 3, ['', 'Η', 'ΙϚ']);
    return E.texture();
  }
  function woodMap(S) {
    const f = S.noise.fbm3, t = S.canvasTexture(1024, 256, (u, v) => { const n = f(u * 2.2, v * 9, 1.3, 4), ring = 0.5 + 0.5 * Math.sin(TAU * (v * 5 + 1.6 * n + 0.2 * Math.sin(TAU * u))), fine = f(u * 9, v * 110, 4.2, 3), k = 0.62 + 0.2 * ring + 0.32 * (fine - 0.5); return [138 * k + 26, 84 * k + 14, 47 * k + 8]; });
    t.wrapS = t.wrapT = S.THREE.MirroredRepeatWrapping; t.anisotropy = 8; return t;
  }
  // a board from its two corners (mm), grain along its longest side
  function board(TH, a, b) {
    const s = [0, 1, 2].map((i) => b[i] - a[i]), g = new TH.BoxGeometry(...s), p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv, L0 = s.indexOf(Math.max(...s));
    for (let i = 0; i < p.count; i++) { const q = [p.getX(i), p.getY(i), p.getZ(i)], nn = [n.getX(i), n.getY(i), n.getZ(i)], k = nn.findIndex((x) => Math.abs(x) > 0.5), o = [0, 1, 2].filter((x) => x !== k), U1 = o.includes(L0) ? L0 : o[0], V1 = o.find((x) => x !== U1); uv.setXY(i, q[U1] * 0.007 + 0.3 * L0, q[V1] * 0.012 + 0.21 * k); }
    return g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  }
  const TRAINS = {
    0: { gears: ['b1', 'b2', 'c1', 'c2', 'd1', 'd2', 'e2', 'e5', 'k1', 'k2', 'e6', 'e1', 'b3'], body: ['b', 'c', 'd', 'ei', 'eo', 'moon'] },
    1: { gears: ['b1', 'b2', 'l1', 'l2', 'm1', 'm2', 'n1', 'n3', 'o1', 'n2', 'p1', 'p2', 'q1'], body: ['b', 'l', 'm', 'n', 'o', 'p', 'q'] },
    2: { gears: ['b1', 'b2', 'l1', 'l2', 'm1', 'm3', 'e3', 'e4', 'f1', 'f2', 'g1', 'g2', 'h1', 'h2', 'i1'], body: ['b', 'l', 'm', 'et', 'f', 'g', 'h', 'i'] },
  };
  /* ================= 1. the machine and its crank (3D) ================= */
  const CR = { x: 104, arm: 27, w: 28 - 13.83 };                  // the crank grip (mm): along x, off its arbor, and the depth of that arbor
  function buildMachine(S) {
    const TH = S.THREE, mp = bronzeMaps(S), mat = bronze(S, mp), root = new TH.Group(), P = { root, body: {}, all: [], mat };
    root.rotation.x = PI / 2; root.scale.setScalar(U); S.add(root);
    const tr = (x, y, z = 0) => new TH.Matrix4().makeTranslation(x, y, z);
    const done = (b, name, at, parent = root) => { const m = b.mesh(mat); m.position.set(at[0], at[1], 0); parent.add(m); P.body[name] = m; P.all.push(m); return m; };
    const mk = {}; for (const k of ['b', 'moon', 'c', 'd', 'l', 'm', 'ei', 'eo', 'et', 'f', 'g', 'h', 'i', 'n', 'o', 'p', 'q', 'k1', 'k2']) mk[k] = batch(TH);
    const holes = { b2: 4.1, e2: 2.2, e5: 2.2, e3: 3.4, e4: 3.4 };
    for (const n of GL) {
      const g = G[n]; if (n === 'a1') continue; const o = {};
      if (n === 'b1') o.spokes = [11, 56, 4.6]; if (n === 'k2') o.slot = [PIN - 1.35, PIN + 1.35, 0.95]; if (holes[n]) o.holes = [[0, 0, holes[n]]];
      mk[g.body].add(slab(TH, gearShape(TH, n, PH[n], o)), { w: g.w, tag: n, c: g.surv ? COL.bronze : COL.lost });
    }
    for (const [ax, r, a, b, body] of SHAFT) { void ax; mk[body].add(rod(TH, r), { span: [a, b], c: COL.arbor }); }
    // the Sun's pointer on the year wheel's pipe, with its little golden sphere; the Moon's pointer and its cap on the inner arbor
    mk.b.add(rod(TH, 6.4), { span: [-4.8, -3.2], c: COL.gold }).add(needle(TH, 5, 60, 1.5, 0.7, 1), { w: -4, c: COL.gold, m: new TH.Matrix4().makeRotationZ(PI / 2) }).add(new TH.SphereGeometry(2.7, 28, 18), { w: -4.4, c: '#ffcf5e', m: tr(0, 48) });
    const cap = new TH.Shape(); cap.absarc(0, 0, 14, 0, TAU, false); { const h = new TH.Path(); h.absarc(0, 8.6, 3.7, 0, TAU, true); cap.holes.push(h); }
    mk.moon.add(slab(TH, cap, 1.6, 64), { w: -9, c: COL.plate }).add(rod(TH, 14), { span: [-7.9, -7.2], c: COL.arbor }).add(needle(TH, 13.6, 58, 1.5, 0.7, 1), { w: -8.6, c: '#dfe4ea', m: new TH.Matrix4().makeRotationZ(PI / 2) }).add(rod(TH, 3), { span: [-11.2, -9.6], c: COL.gold });
    // small pointers behind the back plate, and the hubs in which the two long pointers slide
    for (const [k, r] of [['o', 9.4], ['q', 9.4], ['i', 9]]) mk[k].add(needle(TH, -2.5, r, 0.9, 0.5, 0.9), { w: 76.4, c: COL.gold, m: new TH.Matrix4().makeRotationZ(PI / 2) }).add(rod(TH, 2.2), { span: [75.8, 77.4], c: COL.gold });
    for (const k of ['n', 'g']) mk[k].add(rod(TH, 3.4), { span: [75.6, 80.4], c: COL.gold });
    // the posts of the two k wheels on e3, 1.1 mm apart, and the pin on k1
    mk.et.add(rod(TH, 2.3), { span: [51.5, 55.5], c: COL.arbor, m: tr(RK1, 0) }).add(rod(TH, 1.7), { span: [55.4, 59], c: '#c9ced4', m: tr(RK2, 0) });
    mk.k1.add(rod(TH, 0.75, 20), { span: [54.6, 59.4], c: '#e4e8ec', m: tr(PIN, 0) });
    for (const k of Object.keys(mk)) if (k !== 'k1' && k !== 'k2') done(mk[k], k, AX[{ moon: 'b', ei: 'e', eo: 'e', et: 'e' }[k] ?? k]);
    done(mk.k1, 'k1', [RK1, 0], P.body.et); done(mk.k2, 'k2', [RK2, 0], P.body.et);
    // the Moon's phase: a ball, half silver and half black, turned about the pointer by the difference of Moon and Sun
    const bc = document.createElement('canvas'); bc.width = 64; bc.height = 32; const bg = bc.getContext('2d'); bg.fillStyle = '#f4f3ee'; bg.fillRect(0, 0, 64, 32); bg.fillStyle = '#17181c'; bg.fillRect(32, 0, 32, 32);
    const bt = new TH.CanvasTexture(bc); bt.colorSpace = TH.SRGBColorSpace; P.ball = new TH.Mesh(new TH.SphereGeometry(3.4, 40, 24), S.mat('#fff', { map: bt, rough: 0.3, coat: 0.6 })); P.ball.position.set(0, 8.6, 0); P.body.moon.add(P.ball);
    // the crown gear, its arbor and the crank, turning about the x axis
    const a = batch(TH), ga = G.a1, xp = pitchR('b1'), xr = xp + DED * ga.m, xt = xp - ADD * ga.m;
    const rx = (g, x0, x1) => { g.rotateZ(PI / 2).scale(1, 1, 1).translate((x0 + x1) / 2, 0, 0); return g; }, cx = (r, x0, x1, s = 40) => rx(new TH.CylinderGeometry(r, r, x1 - x0, s), x0, x1);
    a.add(cx(15.4, xr, xr + 1.8, 96), { c: COL.bronze }).add(cx(2.8, xr, 101), { c: COL.arbor }).add(cx(6, xr + 1.7, xr + 4), { c: COL.arbor });
    for (let k = 0; k < ga.N; k++) { const b = PH.a1 + (k * TAU) / ga.N, hb = HR(48) * ga.m, ht = HT * ga.m, r1 = 12.3, r2 = 15.2, pos = [], tri = (p, q, r) => pos.push(...p, ...q, ...r), V3 = (x, r, s) => { const y = r * Math.sin(b) + s * Math.cos(b), z = -(r * Math.cos(b) - s * Math.sin(b)); return [x, y, z]; };
      const A = V3(xr, r1, -hb), B = V3(xr, r1, hb), C = V3(xt, r1, ht), Dd = V3(xt, r1, -ht), A2 = V3(xr, r2, -hb), B2 = V3(xr, r2, hb), C2 = V3(xt, r2, ht), D2 = V3(xt, r2, -ht);
      for (const q of [[A, Dd, D2, A2], [Dd, C, C2, D2], [C, B, B2, C2], [A, B, C, Dd], [A2, D2, C2, B2]]) { tri(q[0], q[1], q[2]); tri(q[0], q[2], q[3]); }
      const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.BufferAttribute(new Float32Array(pos), 3)); g.computeVertexNormals(); a.add(g, { c: COL.bronze }); }
    a.add(board(TH, [98, -4, -3.2], [102, CR.arm + 4, 3.2]), { c: COL.plate });
    const am = done(a, 'a', [0, 0]); void am; P.grip = new TH.Mesh(new TH.CapsuleGeometry(4.6, 15, 10, 28).rotateZ(PI / 2).translate(114, CR.arm, 0), S.mat('#6d4526', { rough: 0.45, coat: 0.5 })); P.grip.castShadow = true; P.body.a.add(P.grip);
    // the frame plate between the two halves of the gearing, cut back to a skeleton so that the wheels behind it can be seen
    const fr = batch(TH), fb = (p, q, w) => fr.add(bar(TH, p, q, w, 2), { w: 38, c: COL.plate }), disc = (x, y, r) => fr.add(new TH.CylinderGeometry(r, r, 2.02, 36).rotateX(PI / 2), { w: 38, c: COL.plate, m: tr(x, y) });
    fb([-79, 0], [79, 0], 6); fb([0, 0], AX.l, 6); fb(AX.l, AX.m, 5); fb([0, 0], AX.c, 6); fb([AX.f[0], 0], AX.f, 5); fb([-76.5, -14], [-76.5, 14], 5); fb([76.5, -14], [76.5, 14], 5);
    disc(0, 0, 8.5); disc(...AX.c, 5); disc(...AX.d, 6); disc(...AX.l, 5); disc(...AX.m, 5.5); disc(...AX.e, 7); disc(...AX.f, 5); done(fr, 'frame', [0, 0]);
    // the plates and the wooden case
    P.skins = []; const plate = (name, w, map, y0, y1, back) => {
      const g = new TH.Group(), body = batch(TH); body.add(board(TH, [PLATE.x0, y0, -1], [PLATE.x1, y1, 1]), { w, c: COL.plate }); const m = done(body, name, [0, 0], g);
      const skin = new TH.Mesh(new TH.PlaneGeometry(160, y1 - y0), S.mat('#fff', { map, metal: 0.55, rough: 0.46, coat: 0.2, coatRough: 0.3 })); skin.receiveShadow = true; skin.position.set(0, (y0 + y1) / 2, 0); if (back) skin.rotation.y = PI; g.add(skin); root.add(g);
      P[name] = { g, m, skin, w, back }; P.skins.push(P[name]);
    };
    plate('front', -1, frontPlate(S), -80, 80); plate('top', -1, starPlate(S, 0), 80.3, PLATE.y1); plate('low', -1, starPlate(S, 1), PLATE.y0, -80.3); plate('back', 73, backPlate(S), PLATE.y0, PLATE.y1, true);
    const wood = S.mat('#fff', { map: woodMap(S), rough: 0.5, coat: 0.45, coatRough: 0.25 }), cs = new TH.Group(), W0 = 80.6, W1 = 90;
    for (const [p, q] of [[[-W1, -170, -82], [-W0, 166, 5]], [[W0, -170, -82], [W1, 166, 5]], [[-W0, 156.6, -82], [W0, 166, 5]], [[-W0, -170, -82], [W0, -160.6, 5]]]) { const m = new TH.Mesh(board(TH, p, q), wood); m.castShadow = m.receiveShadow = true; cs.add(m); }
    const bush = new TH.Mesh(new TH.CylinderGeometry(6.5, 6.5, 2.4, 40).rotateZ(PI / 2).translate(W1 + 1, 0, -CR.w), S.mat(COL.plate, { metal: 1, rough: 0.35 })); bush.castShadow = true; cs.add(bush);
    root.add(cs); P.case = cs;
    // the two long pointers slide through their hubs so that the pin at the tip stays in the spiral slot
    P.arm = {}; for (const k of ['n', 'g']) { const b = batch(TH); b.add(needle(TH, -70, 4, 1.2, 0.7, 1.2), { w: 78.7, c: COL.gold }).add(rod(TH, 0.5, 14), { span: [73.4, 79.6], c: '#e4e8ec' }); const m = b.mesh(mat); P.body[k].add(m); P.all.push(m); P.arm[k] = m; }
    return P;
  }
  const VIEWS = [
    { s: 1, back: true, front: true, box: true, cam: [5.6, -13.2, 3.1], tgt: [0.25, 0, -0.05] },
    { s: 1, back: true, front: true, box: true, cam: [-4.6, 13.6, 3.0], tgt: [0, 0, -0.05] },
    { s: 1, back: false, front: true, box: false, cam: [-2.9, 9.0, 2.3], tgt: [-0.3, 0, -0.05] },
    { s: 2.7, back: true, front: true, box: false, cam: [10.8, -8.8, 3.7], tgt: [0.1, -0.35, 0.1] },
  ];
  function pose(P, turns, sp) {                                   // every body at its angle after this many turns of the crank
    const years = turns * TURN, th = anglesAt(years), Y = layerAt(sp), k = sky(years);
    for (const n of ['b', 'moon', 'c', 'd', 'l', 'm', 'ei', 'eo', 'et', 'f', 'g', 'h', 'i', 'n', 'o', 'p', 'q', 'k1', 'k2']) P.body[n].rotation.z = th[n];
    P.body.a.rotation.x = th.a; P.body.a.position.z = -(Y(28) - 13.83);
    P.ball.rotation.y = PI - k.el;
    for (const [q, sq, frac] of [['n', SPM, k.metonic], ['g', SPS, k.saros]]) { const a = frac * TAU, m = P.arm[q], r = spiralR(a, sq.r0, sq.pitch); m.rotation.z = -PI / 2; const c = a - th[q]; m.rotation.z += c; m.position.set(r * Math.cos(-PI / 2 + c), r * Math.sin(-PI / 2 + c), 0); }
    return { years, th, k, Y };
  }
  const layerAt = (sp) => (w) => WM + (w - WM) * sp - (w < 12 ? 15 * (sp - 1) : 0);   // the front plate and its pointers move a little farther off
  function spreadAll(P, sp) { const Y = layerAt(sp); for (const m of P.all) if (m !== P.body.a) m.spread(Y); P.ball.position.z = -Y(-9.6); for (const f of P.skins) f.skin.position.z = -Y(f.w) + (f.back ? -1.12 : 1.12); P.root.position.y = -WM * U; }
  // the traced train, drawn flat: pitch circles to scale with their tooth counts
  function trainFigure(host, tr, years) {
    const f = L.fig(host, { x: [-74, 88], y: [-110, 106], equal: true, axes: false, grid: false, maxH: 430 }), th = anglesAt(years), on = new Set(TRAINS[tr].gears), sm = f.small;
    const at = (n) => axisAt(G[n].axis, th);
    for (const n of GL) if (n !== 'a1' && !on.has(n)) { const c = at(n); f.circle(c[0], c[1], pitchR(n), { c: 'muted', w: 0.8, op: 0.4, dash: G[n].surv ? undefined : '3 3', layer: 'under' }); }
    const order = TRAINS[tr].gears.slice().sort((a, b) => pitchR(b) - pitchR(a));
    for (const n of order) {
      const c = at(n), r = pitchR(n), col = G[n].surv ? 'c2' : 'muted';
      f.circle(c[0], c[1], r, { c: col, w: 1.8, fill: true, fo: n === 'b1' || n === 'e3' || n === 'e4' ? 0.05 : 0.16, dash: G[n].surv ? undefined : '4 3', layer: 'main' });
      const a = G[n].axis[0] === 'k' ? th.et + (n === 'k1' ? th.k1 : th.k2) : th[G[n].body]; f.seg(c, [c[0] + r * Math.cos(a + PI / 2), c[1] + r * Math.sin(a + PI / 2)], { c: col, w: 1.4, layer: 'main' });
      f.dot(c[0], c[1], { c: 'ink', r: 1.6, layer: 'main' });
    }
    const LAB = { 0: { b1: [-46, 46], b2: [-3, 18], c1: [-31, -26], c2: [-9, -32], d1: [-31, 6], d2: [-46, -24], e2: [30, 12], e5: [27, -14], k1: null, e1: null, b3: null },
      1: { b1: [-46, -46], b2: [8, -10], l1: [-19, 21], l2: [-24, 34], m1: [32, 66], m2: [14, 50], n1: [-9, 92], o1: [-40, 88], p1: [28, 98], q1: [42, 75] },
      2: { b1: [-46, 46], b2: [-9, -9], l1: [-19, 21], l2: [-24, 34], m1: [32, 74], m3: [15, 62], e3: [48, 46], e4: [60, -22], f1: [28, -62], g1: [10, -95], h1: [-22, -104], i1: [-42, -72] } }[tr];
    if (!sm || true) for (const [n, p] of Object.entries(LAB)) if (p) f.text(p[0], p[1], String(G[n].N), { small: true, c: G[n].surv ? 'ink' : 'muted', dy: 4 });
    return f;
  }
  const RATIO = {
    0: tx`\(\frac{64}{38}\cdot\frac{48}{24}\cdot\frac{127}{32}=\frac{254}{19}\)`,
    1: tx`\(\frac{64}{38}\cdot\frac{53}{96}\cdot\frac{15}{53}=\frac{5}{19}\)`,
    2: tx`\(\frac{64}{38}\cdot\frac{53}{96}\cdot\frac{27}{223}\cdot\frac{188}{53}\cdot\frac{30}{54}\)`,
  };
  const frames = (ctx, wide = true) => {
    const st = ctx.state; if (st.frame && st.frame.isConnected) return st;
    st.anim?.stop(); st.anim = null; ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host);
    const row = L.h('div', wide ? 'lab-row is-wide' : '', st.frame);
    st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
    st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1); st.bar = L.h('div', '', st.c1);
    st.cap2 = L.h('p', 'lab-cap', st.c2); st.g1 = L.h('div', '', st.c2);
    st.cap3 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
    st.leg = L.h('div', '', st.frame);
    return st;
  };
  D['ak-gears'] = {
    three: true,
    render(ctx, v) {
      const st = frames(ctx), tr = Math.round(v.train), vw = Math.round(v.view), years = v.n * TURN, k = sky(years), flat = !!st.__v3fallback || /[?&]flat\b/.test(location.search);
      st.t = v.n; st.acc ??= v.n; if (Math.abs(st.acc - v.n) > 0.02) st.acc = v.n;
      L.setText(st.cap1, flat
        ? T('The front dial, drawn flat: the zodiac inside, the calendar outside, and the pointers of the Sun and the Moon. The disk at the center shows the Moon’s phase.', '前面の文字盤を平面に描いたものです。内側が黄道十二宮、外側が暦で、太陽と月の針があります。中央の円は月の満ち欠けです。')
        : T('Turn the crank by its wooden grip. Bronze parts survive in the fragments; pale gray wheels are lost and restored from the arithmetic. The case, the plates, the crank and the pointers are reconstructions, the frame plate is cut back so the wheels show, and the lost planetary gearing in front of the main wheel is left out.', '木の握りをつまんでクランクを回してください。青銅色の歯車は断片に残っているもの、淡い灰色の歯車は失われ、計算から復元したものです。箱、板、クランク、針は復元で、中の枠板は歯車が見えるように切り抜いてあります。大きな主歯車の前にあったとされる惑星の歯車は省いています。'));
      L.setText(st.cap2, T('The chosen train from the front, pitch circles to scale, with tooth counts. Dashed wheels are restored. The placing of the arbors is worked out from the wheel radii.', '選んだ歯車列を前から見た図で、ピッチ円は縮尺どおり、数字は歯数です。破線の歯車は復元したものです。軸の位置は歯車の半径から求めています。'));
      L.setText(st.cap3, T(tx`The Moon’s age on the same day of each year. After 19 years, 254 turns of the Moon’s pointer and 235 months, it returns to where it began.`, tx`毎年の同じ日の月齢です。19 年後、月の針が 254 回転し、235 か月が過ぎると、月齢は最初の値に戻ります。`));
      st.g1.replaceChildren(); st.g2.replaceChildren(); st.leg.replaceChildren(); trainFigure(st.g1, tr, years);
      const g = L.fig(st.g2, { x: [0, 20], y: [0, 30], aspect: 0.5, maxH: 220, xlabel: T('years', '年'), ylabel: T('age (days)', '月齢（日）') });
      for (let i = 0; i <= 19; i++) { const a = mod((i * 235) / 19 + 1e-9, 1) * SYN, z = i % 19 === 0; if (z) { g.dot(i, 0, { c: 'c3', r: 5, layer: 'main' }); } else g.dot(i, a, { c: 'c1', r: 3.4, layer: 'main' }); }
      g.vline(Math.min(20, years), { c: 'hl', w: 1.6 }); g.dot(Math.min(20, years), k.age, { c: 'hl', r: 5 });
      L.legend(st.leg, [{ c: 'c2', kind: 'fill', label: T('wheels of the chosen train', '選んだ歯車列') }, { c: 'muted', dash: true, label: T('restored wheels', '復元した歯車') }, { c: 'c1', kind: 'dot', label: T('Moon’s age each year', '毎年の月齢') }, { c: 'hl', label: T('now', '現在') }]);
      const sign = (a) => { const i = Math.floor((mod(a, TAU) / TAU) * 12), d = (mod(a, TAU) / DEG) % 30; const EN = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'], JA = ['おひつじ', 'おうし', 'ふたご', 'かに', 'しし', 'おとめ', 'てんびん', 'さそり', 'いて', 'やぎ', 'みずがめ', 'うお']; return T(`${EN[i]} ${fmt(d, 0)}°`, `${JA[i]} ${fmt(d, 0)}°`); };
      ctx.readout([
        { k: T('crank turns; years', 'クランクの回転、年'), v: `${fmt(v.n, 2)}; ${fmt(years, 2)}` },
        { k: T('Sun', '太陽'), v: sign(k.sun) }, { k: T('Moon', '月'), v: sign(k.moon) },
        { k: T('Moon’s age', '月齢'), v: T(`${fmt(k.age, 1)} days`, `${fmt(k.age, 1)} 日`), tone: 'key' },
        { k: T('month of the 19-year cycle', '19 年周期の月'), v: T(`${Math.floor(mod(k.months + 1e-6, 235)) + 1} of 235`, `235 のうち ${Math.floor(mod(k.months + 1e-6, 235)) + 1}`) },
        { k: T('month of the Saros', 'サロスの月'), v: T(`${Math.floor(mod(k.months + 1e-6, 223)) + 1} of 223`, `223 のうち ${Math.floor(mod(k.months + 1e-6, 223)) + 1}`) },
        { k: T('train', '歯車列'), v: RATIO[tr] },
      ], [
        T(tx`The Moon’s train: \(254/19=13.368\) turns for each turn of the Sun, so 19 years are 254 trips of the Moon round the zodiac. The four wheels of 50 teeth at its end add the Moon’s uneven speed.`, tx`月の歯車列です。太陽 1 回転につき \(254/19=13.368\) 回転するので、19 年で月は黄道を 254 周します。その端にある歯数 50 の 4 枚の歯車が、月の速さのむらを加えます。`),
        T(tx`The calendar train: \(5/19\) of a turn a year, five turns of the spiral for 235 months. From the same arbor the small dials get one turn in 4 years, for the games, and one in 76.`, tx`暦の歯車列です。1 年に \(5/19\) 回転し、らせん 5 周が 235 か月にあたります。同じ軸から、競技会のための 4 年で 1 周の小さな盤と、76 年で 1 周の小さな盤も動きます。`),
        T(tx`The eclipse train: four turns of the spiral in 223 months, 18.03 years. The prime 223 can only come from a wheel with 223 teeth, and that wheel survives.`, tx`食の歯車列です。らせん 4 周が 223 か月、18.03 年にあたります。素数 223 は歯数 223 の歯車からしか得られず、その歯車は現存しています。`),
      ][tr]);
      const phone = (ctx.host.clientWidth || 900) < 560, C = (o) => { const f = phone ? 1.06 : 1; return [o.cam[0] * f, o.cam[1] * f, o.cam[2] * f]; };
      L.view3d(ctx, v, {
        host: st.v3, aspect: 1.02, maxH: 600, camera: C(VIEWS[vw]), target: VIEWS[vw].tgt, fov: 30, minDistance: 3, envIntensity: 1.25,
        label: T('3D reconstruction of the Antikythera mechanism in bronze and wood. Drag to rotate; drag the wooden grip to turn the crank.', '青銅と木でできたアンティキティラの機械の 3D 復元。ドラッグで回転、木の握りをドラッグするとクランクが回ります。'),
        init(S) {
          const P = st.P = buildMachine(S); st.sp = VIEWS[vw].s; st.vw = -1; st.tr = -1; spreadAll(P, st.sp);
          const gp = () => { const a = -TAU * st.t, w = (WM + (28 - WM) * st.sp - 13.83 - WM) * U; return [114 * U, w - CR.arm * U * Math.sin(a), CR.arm * U * Math.cos(a)]; }; st.gp = gp;
          st.knob = S.handle(gp(), { c: 'hl', r: 0.1, plane: [[1, 0, 0], [114 * U, 0, 0]], onDrag: (q) => {
            const w = (WM + (28 - WM) * st.sp - 13.83 - WM) * U, a = Math.atan2(q.y - w, q.z), prev = TAU * st.acc; let da = mod(a - prev + PI, TAU) - PI; if (Math.abs(da) > 2.4) da = 0;
            st.acc = clamp(st.acc + da / TAU, 0, 90); ctx.set('n', Math.round(st.acc * 200) / 200); return gp();
          } });
          const lab = (en, ja, o = {}) => S.label(T(en, ja), [0, 0, 0], { small: true, ...o });
          st.lb = { sun: lab('Sun', '太陽'), moon: lab('Moon', '月'), b1: lab('main wheel, 223 teeth', '主歯車、歯数 223'), k: lab('pin and slot', 'ピンと溝'), met: lab('19-year calendar', '19 年の暦'), sar: lab('eclipses', '食'), crown: lab('crown gear, 48', '冠歯車、歯数 48'), front: lab('zodiac dial', '黄道の文字盤') };
          S.settle(4000);
        },
        update(S) {
          const P = st.P, o = VIEWS[vw];
          const place = () => {
            const R0 = pose(P, st.t, st.sp), W = (x, y, w) => [x * U, (R0.Y(w) - WM) * U, y * U], th = R0.th; st.knob.at(st.gp());
            const put = (l, on, at, to) => { l.show(on); if (on) { l.set(at); l.point(to); } };
            const sA = PI / 2 + th.b, mA = PI / 2 + th.moon, tip = (a, r, w) => W(r * Math.cos(a), r * Math.sin(a), w);
            put(st.lb.sun, vw === 0 || vw === 3, tip(sA, 60, -4), null); put(st.lb.moon, vw === 0 || vw === 3, tip(mA, 59, -9), null);
            put(st.lb.b1, vw === 3, W(-66, 84, 28), W(-46, 45, 28)); const kp = axisAt('k2', th);
            put(st.lb.k, vw === 2 || vw === 3, vw === 2 ? W(92, 66, 60) : W(kp[0] + 30, kp[1] - 84, 57), W(kp[0], kp[1], 58));
            put(st.lb.met, vw === 1, W(-104, 118, 74), W(-52, 118, 75)); put(st.lb.sar, vw === 1, W(-104, -118, 74), W(-50, -118, 75)); put(st.lb.crown, vw === 3, W(92, 66, 14), W(67, 12, 14)); put(st.lb.front, vw === 3, W(-60, 104, -1), W(-50, 79, -1));
            S.invalidate();
          };
          if (st.tr !== tr) { st.tr = tr; const on = new Set(TRAINS[tr].gears); for (const n of GL) { const m = P.body[G[n].body]; if (m) m.paint(n, n === 'a1' ? COL.bronze : on.has(n) ? (G[n].surv ? COL.bright : COL.lostBright) : G[n].surv ? COL.bronze : COL.lost); } }
          if (st.vw !== vw) {
            const first = st.vw < 0; st.vw = vw; P.front.g.visible = o.front; P.back.g.visible = o.back; P.case.visible = P.top.g.visible = P.low.g.visible = o.box; P.body.frame.visible = true;
            for (const q of ['n', 'g']) P.arm[q].visible = o.back;
            S.look(C(o), o.tgt, true);
            if (first || S.reduced() || st.sp === o.s) { st.sp = o.s; spreadAll(P, st.sp); S.fitStage(); }
            else { const s0 = st.sp; let u = 0; S.animate((dt) => { u = Math.min(1, u + dt / 0.9); const e = u * u * (3 - 2 * u); st.sp = s0 + (o.s - s0) * e; spreadAll(P, st.sp); place(); if (u >= 1) { S.fitStage(); return false; } return true; }); }
          }
          place();
        },
        fallback() {
          st.v3.replaceChildren(); const f = L.fig(st.v3, { x: [-82, 82], y: [-82, 82], equal: true, axes: false, grid: false, maxH: 460 }), q = sky(st.t * TURN);
          for (const r of [76, 68, 60]) f.circle(0, 0, r, { c: 'c2', w: 1.4, layer: 'under' });
          const S12 = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'];
          for (let i = 0; i < 12; i++) { const a = PI / 2 - i * 30 * DEG, b = a - 15 * DEG; f.seg([60 * Math.cos(a), 60 * Math.sin(a)], [76 * Math.cos(a), 76 * Math.sin(a)], { c: 'c2', w: 1, layer: 'under' }); f.text(64 * Math.cos(b), 64 * Math.sin(b), S12[i] + '\uFE0E', { dy: 5, layer: 'main' }); }
          for (let d = 0; d < 73; d++) { const a = (d / 73) * TAU; f.seg([72 * Math.cos(a), 72 * Math.sin(a)], [76 * Math.cos(a), 76 * Math.sin(a)], { c: 'muted', w: 0.8, layer: 'under' }); }
          const s = PI / 2 - q.sun, m = PI / 2 - q.moon; f.arrow([0, 0], [57 * Math.cos(s), 57 * Math.sin(s)], { c: 'hl', w: 3 }); f.arrow([0, 0], [57 * Math.cos(m), 57 * Math.sin(m)], { c: 'c1', w: 2.4 });
          const lit = L.seq(41, (i) => { const y = -1 + i / 20; return [Math.sqrt(1 - y * y), y]; }), ce = Math.cos(q.el), wax = Math.sin(q.el) >= 0 ? 1 : -1;
          f.circle(0, 0, 13, { c: 'ink', w: 1.4, fill: true, fo: 0.85, layer: 'over' }); f.poly([...lit.map(([x, y]) => [13 * wax * x, 13 * y]), ...lit.slice().reverse().map(([x, y]) => [13 * wax * ce * x, 13 * y])], { c: 'plate', fill: 'plate', fo: 1, w: 0.5, layer: 'over' });
          f.text(50 * Math.cos(s - 0.16), 50 * Math.sin(s - 0.16), T('Sun', '太陽'), { small: true }); f.text(50 * Math.cos(m + 0.16), 50 * Math.sin(m + 0.16), T('Moon', '月'), { small: true });
        },
      });
    },
  };

  /* ================= 2. the pin and the slot (3D) ================= */
  const U2 = 0.07, CX = 13.5, KW = (w) => 51 + (w - 51) * 1.25;    // close view, riding on e3; layers 1.25 times their real spacing
  function buildPin(S) {
    const TH = S.THREE, mp = bronzeMaps(S), mat = bronze(S, mp, { metal: 0.55, rough: 0.5 }), root = new TH.Group(), P = { root };
    root.rotation.x = PI; root.scale.setScalar(U2); root.position.set(-CX * U2, 0, 0); S.add(root);   // seen from the back of the machine: depth is up
    const tr = (x, y) => new TH.Matrix4().makeTranslation(x, y, 0), glass = S.mat('#9fd0e6', { glass: true, thickness: 0.05, ior: 1.2, rough: 0.12, coat: 0 });
    const put = (b, m = mat, at = [0, 0], parent = root) => { const q = b.mesh(m); q.spread(KW); q.position.set(at[0], at[1], 0); parent.add(q); return q; };
    put(batch(TH).add(slab(TH, gearShape(TH, 'e3', PH.e3 - 0.2, {})), { w: 51, c: '#b48a58' }).add(rod(TH, 2.4), { span: [51.5, 55.6], c: COL.arbor, m: tr(RK1, 0) }).add(rod(TH, 4.6), { span: [51, 52.8], c: COL.arbor }));
    P.e5 = put(batch(TH).add(slab(TH, gearShape(TH, 'e5', PH.e5)), { w: 54, c: '#e0a860' }).add(rod(TH, 3.2), { span: [52, 55.8], c: COL.arbor }));
    P.k1 = put(batch(TH).add(slab(TH, gearShape(TH, 'k1', PH.k1)), { w: 54, c: '#e0a860' }), mat, [RK1, 0]);
    P.e6 = put(batch(TH).add(slab(TH, gearShape(TH, 'e6', PH.e6, { holes: [[0, 0, 2.1]] })), { w: 57 }), glass);
    P.eo = put(batch(TH).add(rod(TH, 2), { span: [55, 60.4], c: '#c9ced4' }).add(rod(TH, 3.4), { span: [58.1, 59], c: COL.gold }));
    P.k2 = put(batch(TH).add(slab(TH, gearShape(TH, 'k2', PH.k2, { slot: [PIN - 1.5, PIN + 1.5, 0.95], holes: [[0, 0, 1.7]] })), { w: 57 }), glass, [RK2, 0]);
    P.k2.castShadow = P.e6.castShadow = false;
    // scribed radii: orange on k1, from its center through the pin; blue on k2, from its center along the slot
    const thin = (r0, r1, w, h) => new TH.BoxGeometry(r1 - r0, w, h).translate((r0 + r1) / 2, 0, 0), c2 = S.mat('c2', { rough: 0.5, glow: 0.35, coat: 0 }), c1 = S.mat('c1', { rough: 0.5, glow: 0.35, coat: 0 });
    P.l1 = put(batch(TH).add(thin(0, 13.2, 1.1, 0.4), { w: 55.05 }).add(rod(TH, 1.5), { span: [54.9, 55.5] }), c2, [RK1, 0]);
    P.l2 = put(batch(TH).add(thin(0, PIN - 2.6, 0.55, 0.4), { w: 58.05 }).add(thin(PIN + 2.6, 13.4, 0.55, 0.4), { w: 58.05 }).add(rod(TH, 1.25), { span: [57.9, 58.9] }), c1, [RK2, 0]);
    P.post = put(batch(TH).add(rod(TH, 1.6), { span: [55.7, 58.2], c: '#c9ced4' }), mat, [RK2, 0]);
    P.pin = put(batch(TH).add(rod(TH, 0.75, 28), { span: [54.6, 59.6], c: '#eef1f4' }).add(rod(TH, 1.15, 28), { span: [54.9, 55.7], c: '#c9ced4' }), mat, [RK1, 0]);
    return P;
  }
  const front2world = (x, y, w) => [(x - CX) * U2, -y * U2, KW(w) * U2];
  D['ak-pin-slot'] = {
    three: true,
    render(ctx, v) {
      const st = frames(ctx), d = v.off, flat = !!st.__v3fallback || /[?&]flat\b/.test(location.search), A = (TAU * v.day) / ANOM; st.day = v.day; st.d = d;
      st.acc ??= A; if (Math.abs(st.acc - A) > 0.02) st.acc = A;
      L.setText(st.cap1, flat ? T('The two wheels on their two centers, the pin and the slot, seen from the back.', '2 つの中心をもつ 2 枚の歯車とピンと溝を、裏側から見た図です。') : T('A close view from the back, riding on the big wheel. The upper pair is drawn in glass so that the lower pair shows, and the layers are spaced 1.25 times as far apart as in the machine; everything else is to scale. Drag the gold pin round.', '大きな歯車に乗って裏側から見た拡大図です。下の組が見えるように上の組をガラスで描き、層の間隔を実物の 1.25 倍にしています。それ以外は縮尺どおりです。金色のピンをドラッグして回してください。'));
      L.setText(st.cap2, T(tx`Speed of the Moon’s pointer over one month from perigee to perigee, against an ellipse of eccentricity \(0.0549\), the Moon’s own.`, tx`近地点から次の近地点までの 1 か月の月の針の速さを、月の軌道と同じ離心率 \(0.0549\) の楕円と比べたものです。`));
      L.setText(st.cap3, T(tx`How far the pointer runs ahead of a steady one.`, tx`一定の速さで回る針より、どれだけ先に進んでいるかです。`));
      st.g1.replaceChildren(); st.g2.replaceChildren(); st.leg.replaceChildren();
      const lo = 10.5, hi = 16.5, f = L.fig(st.g1, { x: [0, ANOM], y: [lo, hi], aspect: 0.56, maxH: 250, xlabel: T('days since perigee', '近地点からの日数'), ylabel: T('°/day', '°/日') });
      f.line(L.sample(0, ANOM, 160, (x) => [x, keplerSpeed((TAU * x) / ANOM)]), { c: 'c3', w: 1.8, dash: '6 4' }); f.line(L.sample(0, ANOM, 160, (x) => [x, moonSpeed((TAU * x) / ANOM, d)]), { c: 'c1', w: 2.4 }); f.hline(MEAN, { c: 'muted', w: 1, dash: '3 3', layer: 'under' });
      const g = L.fig(st.g2, { x: [0, ANOM], y: [-10, 10], aspect: 0.56, maxH: 250, xlabel: T('days since perigee', '近地点からの日数'), ylabel: T('lead (°)', '進み（°）') });
      g.line(L.sample(0, ANOM, 160, (x) => [x, eqCenter((TAU * x) / ANOM) / DEG]), { c: 'c3', w: 1.8, dash: '6 4' }); g.line(L.sample(0, ANOM, 160, (x) => [x, lead((TAU * x) / ANOM, d) / DEG]), { c: 'c1', w: 2.4 }); g.hline(0, { c: 'muted', w: 1, layer: 'under' });
      L.legend(st.leg, [{ c: 'c1', label: T('pointer driven by the slot', '溝に駆動される針') }, { c: 'c3', dash: true, label: T('motion on an ellipse', '楕円上の運動') }, { c: 'c2', label: T('radius of the lower wheel, through the pin', '下の歯車の半径（ピンを通る）') }]);
      const show = (day) => {
        const a = (TAU * day) / ANOM, x = mod(day, ANOM); f.clear('over'); g.clear('over'); f.dot(x, moonSpeed(a, d), { c: 'hl', r: 5.5 }); g.dot(x, lead(a, d) / DEG, { c: 'hl', r: 5.5 });
        const rs = moonSpeed(a, d);
        ctx.readout([
          { k: T('day', '日'), v: fmt(x, 1) }, { k: T('pin from the upper center', '上の中心からピンまで'), v: `${fmt(Math.hypot(PIN * Math.cos(a) - d, PIN * Math.sin(a)), 2)} mm` },
          { k: T('speed of the Moon', '月の速さ'), v: T(`${fmt(rs, 2)}°/day`, `${fmt(rs, 2)}°/日`), tone: 'key' }, { k: T('ahead of steady motion', '一定の速さより'), v: `${fmt(lead(a, d) / DEG, 2)}°` },
          { k: T('largest lead', '最大の進み'), v: `${fmt(Math.asin(d / PIN) / DEG, 2)}°` },
        ], d === 0 ? T('With one common center the pin only carries the upper wheel along: the pointer turns steadily.', '中心が同じなら、ピンは上の歯車を一緒に運ぶだけで、針は一定の速さで回ります。') : T(tx`The pin moves at a steady speed. When it passes near the upper center it swings that wheel through a larger angle, and the Moon’s pointer hurries; half a month later it lags. The ellipse of the real orbit gives \(\pm6.29^\circ\).`, tx`ピンは一定の速さで動きます。上の中心の近くを通るときは上の歯車をより大きな角度だけ回し、月の針は急ぎます。半月後には遅れます。実際の軌道の楕円では \(\pm6.29^\circ\) です。`));
        st.pose3?.(a);
      };
      st.show = show;
      if (!st.anim) st.anim = L.animator(st.bar, (dt, t, lab) => { if (dt) { st.day = mod(st.day + dt * 3.2, 2 * ANOM); st.show(st.day); } lab.textContent = T('3.2 days a second', '1 秒に 3.2 日'); }, { autoplay: false, playLabel: T('Turn the wheels', '歯車を回す') });
      st.pose3 = null;
      const phone = (ctx.host.clientWidth || 900) < 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.86, maxH: 560, camera: phone ? [0.5, -3.6, 13.4] : [0.55, -3.5, 12.0], target: [0.12, 0, 3.75], fov: 30, minDistance: 2, envIntensity: 1.0,
        label: T('3D view of the pin-and-slot wheels of the Antikythera mechanism. Drag to rotate; drag the pin round.', 'アンティキティラの機械のピンと溝の歯車の 3D 表示。ドラッグで回転、ピンをドラッグすると回ります。'),
        init(S) {
          st.P = buildPin(S);
          st.knob = S.handle([0, 0, 0], { c: 'hl', r: 0.085, plane: [[0, 0, 1], [0, 0, KW(60) * U2]], onDrag: (q) => {
            const x = q.x / U2 + CX - RK1, y = -q.y / U2, k = Math.atan2(y, x), prev = -st.acc, da = mod(k - prev + PI, TAU) - PI; st.acc = mod(st.acc - da, 2 * TAU); ctx.set('day', (st.acc / TAU) * ANOM);
            const c = -st.acc; return front2world(RK1 + PIN * Math.cos(c), PIN * Math.sin(c), 60);
          } });
          st.lab2 = [S.label(T('pin', 'ピン'), [0, 0, 0], { small: true }), S.label(T('lower center', '下の中心'), front2world(RK1 - 5, -19, 56), { small: true, align: 'end', to: front2world(RK1, 0, 55.6) }), S.label(T('upper center', '上の中心'), front2world(RK1 + 8, -20.5, 58), { small: true, to: front2world(RK2, 0, 59) }), S.label(T('from the Sun’s wheel', '太陽の歯車から'), front2world(-7, 17.5, 54), { small: true, align: 'middle' })];
          S.settle(4000);
        },
        update(S) {
          st.pose3 = (a) => {
            const P = st.P, dd = st.d, ps = a + lead(a, dd), f6 = (RK1 + dd) / RK2, xk = RK1 + dd;
            P.e5.rotation.z = a; P.k1.rotation.z = -a; P.l1.rotation.z = -a; P.pin.position.set(RK1 + PIN * Math.cos(a), -PIN * Math.sin(a), P.pin.position.z);
            for (const q of [P.e6, P.k2]) q.scale.set(f6, f6, 1); P.e6.rotation.z = P.eo.rotation.z = ps; P.k2.rotation.z = P.l2.rotation.z = -ps; for (const q of [P.k2, P.l2, P.post]) q.position.x = xk;
            const pp = front2world(RK1 + PIN * Math.cos(a), -PIN * Math.sin(a), 60); st.knob.at(pp); st.lab2[0].set([pp[0] + 0.12, pp[1], pp[2] + 0.1]); st.lab2[2].point(front2world(xk, 0, 59)); S.invalidate();
          };
          show(st.day);
        },
        fallback() {
          st.v3.replaceChildren(); const h = L.fig(st.v3, { x: [-18, 44], y: [-22, 22], equal: true, axes: false, grid: false, maxH: 380 }), a = A, ps = a + lead(a, d), xk = RK1 + d;
          h.circle(0, 0, 12.9, { c: 'c2', w: 2, fill: true, fo: 0.12 }); h.circle(RK1, 0, 12.9, { c: 'c2', w: 2, fill: true, fo: 0.12 }); h.circle(xk, 0, 13.4, { c: 'c1', w: 2, dash: '5 3' });
          h.seg([RK1, 0], [RK1 + 12.9 * Math.cos(a), 12.9 * Math.sin(a)], { c: 'c2', w: 2 }); h.seg([xk, 0], [xk + 13.4 * Math.cos(ps), 13.4 * Math.sin(ps)], { c: 'c1', w: 2 });
          h.dot(RK1, 0, { c: 'c2', r: 3 }); h.dot(xk, 0, { c: 'c1', r: 3 }); h.dot(RK1 + PIN * Math.cos(a), PIN * Math.sin(a), { c: 'hl', r: 6 }); show(v.day);
        },
      });
      show(st.day);
    },
  };

  /* ================= 3. the eclipse dial and the sky (3D) ================= */
  function sarosTexture(S) {
    const E = engraver(S, 168, 168, 9); E.ox = 84; E.oy = 84; const g = E.g;
    const fill = (k, c) => { const n = 8, sp = SPS, end = sp.turns * TAU; g.fillStyle = c; g.beginPath(); for (const [o, dirn] of [[0.7, 1], [sp.pitch - 0.7, -1]]) for (let i = 0; i <= n; i++) { const q = dirn > 0 ? i : n - i, a = ((k - 1 + q / n) / sp.N) * end, r = spiralR(a, sp.r0, sp.pitch) + o; g.lineTo(E.X(-r * Math.sin(a)), E.Y(-r * Math.cos(a))); } g.closePath(); g.fill(); };
    for (let k = 1; k <= 223; k++) { const l = LUNAR.includes(k), s = SOLAR.includes(k); if (l || s) fill(k, l && s ? 'rgba(244,236,214,0.92)' : l ? 'rgba(150,196,235,0.9)' : 'rgba(255,196,96,0.92)'); }
    spiralDial(E, 0, 0, SPS, (k, p, a, r) => { const l = LUNAR.includes(k), s = SOLAR.includes(k); if (!l && !s) return; const q = (d) => [-(r + d) * Math.sin(a), -(r + d) * Math.cos(a)]; if (l) { const c = q(s ? 5.8 : 4.1); E.text('Σ', c[0], c[1], 3.5, a + PI, { w: 700 }); } if (s) { const c = q(l ? 2.5 : 4.1); E.text('Η', c[0], c[1], 3.5, a + PI, { w: 700 }); } });
    E.circle(24, 0, 10, 0.4); for (let i = 0; i < 3; i++) { const a = (i * TAU) / 3; E.line([24, 0], [24 + 10 * Math.sin(a), 10 * Math.cos(a)], 0.3); } ['0', '8', '16'].forEach((s, i) => { const a = ((i + 0.5) * TAU) / 3; E.text(s, 24 + 6 * Math.sin(a), 6 * Math.cos(a), 4); });
    return E.texture();
  }
  // a fine starfield for a narrow view: small, mostly white points on a nearly black sky
  function nightSky(S) {
    const w = 4096, h = 2048, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); g.fillStyle = '#04060c'; g.fillRect(0, 0, w, h);
    let q = 77; const rnd = () => ((q = (Math.imul(q, 1664525) + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < 26000; i++) { const x = rnd() * w, y = (Math.acos(2 * rnd() - 1) / PI) * h, m = Math.pow(rnd(), 9), t = rnd(); g.globalAlpha = 0.22 + 0.7 * m; g.fillStyle = t < 0.2 ? '#bcd0ff' : t > 0.88 ? '#ffe2bd' : '#ffffff'; g.beginPath(); g.arc(x, y, 0.45 + 0.75 * m, 0, TAU); g.fill(); }
    const t = new S.THREE.CanvasTexture(cv); t.mapping = S.THREE.EquirectangularReflectionMapping; t.colorSpace = S.THREE.SRGBColorSpace; return t;
  }
  D['ak-eclipse'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, m = v.m, flat = !!st.__v3fallback || /[?&]flat\b/.test(location.search);
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame);
        st.bar = L.h('div', 'lab-anim', st.frame);
        for (const [s, dir] of [[T('Previous eclipse', '前の食'), -1], [T('Next eclipse', '次の食'), 1]]) { const b = L.h('button', dir > 0 ? 'lab-play' : '', st.bar, s); b.type = 'button'; b.addEventListener('click', () => ctx.set('m', nextEclipse(st.m, dir))); }
        st.cap2 = L.h('p', 'lab-cap', st.frame); st.g1 = L.h('div', '', st.frame); st.leg = L.h('div', '', st.frame);
      }
      st.m = m; const n = Math.min(223, Math.floor(m + 1e-9) + 1), atFull = Math.abs(m - Math.floor(m) - 0.5) < 0.03, atNew = Math.abs(m - Math.round(m)) < 0.03 && Math.round(m) > 0, F = argLat(m);
      const nL = Math.floor(m) + 1, nS = Math.round(m), hitL = atFull && lunarAt(nL), hitS = atNew && solarAt(nS); st.hitL = hitL; st.hitS = hitS;
      L.setText(st.cap1, flat ? T('The Moon’s height above the Sun’s path is what decides. Marked months are listed on the chart below.', '決め手は、太陽の通り道からの月の高さです。印のある月は下のグラフに示しています。')
        : T('The eclipse dial from the back of the machine, and beside it the sky it stands for, turned so that the Sun stays on the right. Σ marks an eclipse of the Moon and Η one of the Sun. The bodies and the 5° tilt of the orbit are enlarged together, so that the model’s shadow misses or meets the Moon when the real one would. Drag the gold end of the pointer.', '機械の裏面の食の盤と、それが表す空です。空は、太陽がいつも右にあるように回しています。Σ は月食、Η は日食の印です。天体と、軌道の 5° の傾きは一緒に拡大していて、模型の影が月に届くかどうかは実際の空と同じになります。針の金色の先端をドラッグしてください。'));
      L.setText(st.cap2, T(tx`Distance of the Moon from the nearest node at every full Moon (blue) and new Moon (orange) of the 223 months. Inside the band the shadow lands, and the dial has a sign. The band for the Sun is cut off at \(-6^\circ\): farther south, the shadow falls below the lands of the makers. Drag the gold point.`, tx`223 か月のすべての満月（青）と新月（オレンジ）のときの、最も近い交点から月までの距離です。帯の中では影が届き、盤に印があります。日食の帯は \(-6^\circ\) で切れています。それより南では、影が作り手の土地より南に落ちるからです。金色の点をドラッグしてください。`));
      st.g1.replaceChildren(); st.leg.replaceChildren();
      const f = L.fig(st.g1, { x: [0, 223], y: [-45, 45], aspect: 0.27, maxH: 280, xlabel: T('month of the Saros', 'サロスの月'), ylabel: T('from node (°)', '交点から（°）'), ticksY: [[-45, '−45'], [-30, '−30'], [-15, '−15'], [0, '0'], [15, '15'], [30, '30'], [45, '45']] });
      f.rect(0, -LIM, 223, 2 * LIM, { c: 'hl', fill: true, fo: 0.14, nostroke: true, layer: 'under' });
      for (let k = 1; k <= 223; k++) { const l = northDist(argLat(k - 0.5)), s = northDist(argLat(k)), hl = lunarAt(k), hs = solarAt(k); if (Math.abs(l) < 44) f.dot(k - 0.5, l, { c: hl ? 'c1' : 'muted', r: hl ? (f.small ? 2.6 : 3.6) : 1.5, layer: 'main' }); if (Math.abs(s) < 44) f.dot(k, s, { c: hs ? 'c2' : 'muted', r: hs ? (f.small ? 2.6 : 3.6) : 1.5, layer: 'main' }); }
      f.vline(m, { c: 'hl', w: 1.6 }); f.handle(m, clamp(northDist(F), -43, 43), { c: 'hl', axis: 'x', bounds: [0, 223, -45, 45], label: T('month', '月'), onDrag: (x) => ctx.set('m', Math.round(x * 2) / 2) });
      L.legend(st.leg, [{ c: 'c1', kind: 'dot', label: T('eclipse of the Moon, Σ (38)', '月食 Σ（38 回）') }, { c: 'c2', kind: 'dot', label: T('eclipse of the Sun, Η (27)', '日食 Η（27 回）') }, { c: 'muted', kind: 'dot', label: T('shadow misses', '影が外れる') }]);
      const days = m * SYN, cyc = Math.round(v.cyc), extra = cyc * 8;
      ctx.readout([
        { k: T('month', '月'), v: T(`${n} of 223`, `223 のうち ${n}`) }, { k: T('days since the start', '最初からの日数'), v: fmt(days, 1) },
        { k: T('Moon', '月'), v: atFull ? T('full', '満月') : atNew || m < 0.03 ? T('new', '新月') : mod(m, 1) < 0.5 ? T('waxing', '満ちていく') : T('waning', '欠けていく') },
        { k: T('from the nearest node', '最も近い交点から'), v: `${fmt(nodeDist(F), 1)}°`, tone: 'key' },
        { k: T('sign on the dial', '盤の印'), v: hitL ? T('Σ, eclipse of the Moon', 'Σ、月食') : hitS ? T('Η, eclipse of the Sun', 'Η、日食') : T('none now', '今はなし'), tone: hitL || hitS ? 'good' : undefined },
        { k: T('add to the hour', '時刻に加える'), v: T(`${extra} h`, `${extra} 時間`) },
      ], hitL ? T(tx`Month ${nL}: full Moon, ${fmt(Math.abs(nodeDist(F)), 1)}° from the node, less than \(15^\circ\). The Moon passes through the Earth’s shadow. After 223 months, 6585.3 days, the same thing happens again, 8 hours later in the day.`, tx`第 ${nL} 月：満月で、交点から ${fmt(Math.abs(nodeDist(F)), 1)}°、\(15^\circ\) より近くにあります。月は地球の影を通ります。223 か月、6585.3 日の後に同じことが、時刻を 8 時間ずらして再び起こります。`)
        : hitS ? T(tx`Month ${nS}: new Moon, ${fmt(Math.abs(nodeDist(F)), 1)}° from the node. The Moon’s shadow touches the Earth. Whether it falls on your own town is something the dial cannot say.`, tx`第 ${nS} 月：新月で、交点から ${fmt(Math.abs(nodeDist(F)), 1)}° です。月の影が地球に触れます。その影が自分の町に落ちるかどうかは、盤からは分かりません。`)
          : T('In most months the full Moon passes above or below the shadow, because its orbit is tilted. An eclipse needs a full or new Moon and a node at the same time.', '月の軌道は傾いているので、ほとんどの月では、満月は影の上か下を通ります。食には、満月または新月であることと、交点の近くにいることの両方が必要です。'));
      const phone = (ctx.host.clientWidth || 900) < 560, DC = phone ? [0, 0, 2.35] : [-2.75, 0, 0], OC = phone ? [-0.55, 0, -1.7] : [1.75, 0, 0], sunX = phone ? 2.55 : 3.7;
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 1.42 : 0.5, maxH: phone ? 640 : 500, camera: phone ? [0, -14.9, 3.4] : [0.62, -10.4, 3.5], target: phone ? [0, 0, 0.25] : [0.62, 0, -0.05], fov: 30, keyDir: [1.1, -0.75, 0.55], envIntensity: 0.9, exposure: 1.1, shadows: false,
        label: T('3D eclipse dial beside the Sun, the Earth and the Moon on its tilted orbit. Drag to rotate; drag the end of the pointer to change the month.', '食の盤と、太陽、地球、傾いた軌道上の月の 3D 表示。ドラッグで回転、針の先端をドラッグすると月が変わります。'),
        init(S) {
          const TH = S.THREE, P = (st.P = {}), mp = bronzeMaps(S), mat = bronze(S, mp); S.space(); S.scene.background = nightSky(S);
          const dial = (P.dial = new TH.Group()); dial.rotation.x = PI / 2; dial.scale.setScalar(U); dial.position.set(...DC); S.add(dial);
          const b = batch(TH); b.add(new TH.CylinderGeometry(84, 84, 3, 160).rotateX(PI / 2), { w: 2, c: COL.plate }).add(new TH.TorusGeometry(83.4, 1.5, 14, 160), { w: 0.4, c: COL.bright }); const body = b.mesh(mat); dial.add(body);
          const skin = new TH.Mesh(new TH.CircleGeometry(82.6, 128), S.mat('#fff', { map: sarosTexture(S), metal: 0.5, rough: 0.46, coat: 0.2, coatRough: 0.3 })); skin.position.z = -0.3; dial.add(skin);
          const hub = batch(TH).add(rod(TH, 3.6), { span: [-6, 0], c: COL.gold }).add(rod(TH, 2), { span: [-7, -6], c: COL.arbor }).mesh(mat); dial.add(hub);
          P.arm = batch(TH).add(needle(TH, -72, 5, 1.5, 0.9, 1.4), { w: -4, c: COL.gold }).add(rod(TH, 0.6, 14), { span: [-5, 0], c: '#e4e8ec' }).mesh(mat); dial.add(P.arm);
          P.small = batch(TH).add(needle(TH, -2.5, 8.6, 0.9, 0.5, 0.9), { w: -2.4, c: COL.gold }).add(rod(TH, 1.8), { span: [-3.2, 0], c: COL.gold }).mesh(mat); P.small.position.set(24, 0, 0); dial.add(P.small);
          // the sky: Sun on the right, Earth in the middle, the tilted orbit with its line of nodes, the two shadows
          const o = (P.sky = new TH.Group()); o.position.set(...OC); S.add(o);
          const sun = new TH.Mesh(new TH.SphereGeometry(phone ? 0.42 : 0.52, 64, 40), S.mat('#ffd37a', { limb: 0.55, gain: 1.7, bloom: 0.8 })); sun.position.set(sunX, 0, 0); o.add(sun); S.corona([OC[0] + sunX, OC[1], OC[2]], phone ? 0.42 : 0.52, '#ffb347', { size: 1.7, strength: 0.5 });
          P.earth = S.earth([0, 0, 0], RE, { add: false, rim: 0.7 }); o.add(P.earth);
          P.moon = new TH.Mesh(new TH.SphereGeometry(RMN, 48, 32), S.mat('#d9d6cf', { rough: 0.95, coat: 0 })); o.add(P.moon);
          const ring = L.seq(161, (i) => [RM * Math.cos((i / 160) * TAU), RM * Math.sin((i / 160) * TAU), 0]); P.ecl = S.polyline(ring, { c: '#7f8ba3', opacity: 0.55, w: 1.3, add: false }); o.add(P.ecl);
          P.orb = S.polyline(ring, { c: '#cfd8ea', opacity: 0.95, w: 2.2, add: false }); o.add(P.orb); P.node = S.lines([[[-RM, 0, 0], [RM, 0, 0]]], { c: '#58c7b5', opacity: 0.95, w: 2, add: false }); o.add(P.node);
          P.nd = [0, 1].map(() => { const s = new TH.Mesh(new TH.SphereGeometry(0.05, 20, 14), S.mat('#58c7b5', { rough: 0.4 })); o.add(s); return s; });
          const len = phone ? 2.3 : 2.45, end = RE - ((RE - RSH) * len) / RM, um = new TH.Mesh(new TH.CylinderGeometry(end, RE * 0.985, len, 64, 1, true).rotateZ(PI / 2), new TH.MeshBasicMaterial({ color: 0x6f86b8, transparent: true, opacity: 0.15, side: TH.DoubleSide, depthWrite: false })); um.position.x = -len / 2; o.add(um); P.um = um;
          P.ms = new TH.Mesh(new TH.CylinderGeometry(RMN * 0.98, 0.02, 1, 40, 1, true).rotateZ(-PI / 2), new TH.MeshBasicMaterial({ color: 0xffb765, transparent: true, opacity: 0.34, side: TH.DoubleSide, depthWrite: false })); o.add(P.ms);
          const W = (x, y, z) => [OC[0] + x, OC[1] + y, OC[2] + z];
          P.lab = { sun: S.label(T('Sun', '太陽'), W(sunX, 0, phone ? 0.75 : 0.85), { small: true, align: 'middle' }), earth: S.label(T('Earth', '地球'), W(0.12, -0.35, -0.42), { small: true }), moon: S.label(T('Moon', '月'), W(0, 0, 0), { small: true }), node: S.label(T('node', '交点'), W(0, 0, 0), { small: true }), sh: S.label(T('shadow', '影'), W(-1.25, 0, -0.42), { small: true, align: 'middle' }) };
          st.accM = st.m;
          st.knob = S.handle([0, 0, 0], { c: 'hl', r: 0.09, plane: [[0, 1, 0], [0, DC[1] - 0.12, 0]], onDrag: (q) => {
            const a = Math.atan2(-(q.x - DC[0]), -(q.z - DC[2])), now = ((st.m % 55.75) / 55.75) * TAU, da = mod(a - now + PI, TAU) - PI; const nm = clamp(st.m + (da / TAU) * 55.75, 0, 223); ctx.set('m', Math.round(nm * 20) / 20); return st.tipOf(st.m);
          } });
          st.tipOf = (mm) => { const a = (mm / 223) * SPS.turns * TAU, r = spiralR(a, SPS.r0, SPS.pitch) + 1; return [DC[0] - r * U * Math.sin(a), DC[1] - 0.12, DC[2] - r * U * Math.cos(a)]; };
          S.settle(5000);
        },
        update(S) {
          const P = st.P, a = (m / 223) * SPS.turns * TAU, r = spiralR(a, SPS.r0, SPS.pitch), an = -PI / 2 - a; P.arm.rotation.z = an; P.arm.position.set(r * Math.cos(an), r * Math.sin(an), 0); P.small.rotation.z = PI / 2 - ((cyc + 0.5) * TAU) / 3; st.knob.at(st.tipOf(m));
          const p = moonAt(m), e = TAU * m, om = e - F * DEG, orb = L.seq(161, (i) => { const l = (i / 160) * TAU, bb = Math.atan(Math.tan(TILT) * Math.sin(l - om)); return [RM * Math.cos(bb) * Math.cos(l), RM * Math.cos(bb) * Math.sin(l), RM * Math.sin(bb)]; });
          P.moon.position.set(...p); P.orb.update(orb); const nx = [RM * Math.cos(om), RM * Math.sin(om), 0]; P.node.update([[nx.map((x) => -x), nx]]); P.nd[0].position.set(...nx); P.nd[1].position.set(-nx[0], -nx[1], 0);
          const inside = p[0] < 0 && Math.hypot(p[1], p[2]) < RSH + RMN; const red = p[0] < 0 ? clamp((RSH + RMN - Math.hypot(p[1], p[2])) / (2 * RMN), 0, 1) : 0; void inside; P.moon.material.color.set('#d9d6cf').lerp(new S.THREE.Color('#8f2f17'), red);
          const showS = Math.abs(mod(m + 0.5, 1) - 0.5) < 0.09, ln = 1.72; P.ms.visible = showS; P.ms.scale.set(ln, 1, 1); P.ms.position.set(p[0] - ln / 2, p[1], p[2]);
          P.earth.spin.rotation.y = -0.9 + TAU * mod(m * SYN, 1) * 0; const W = (q, dz) => [OC[0] + q[0], OC[1] + q[1], OC[2] + q[2] + dz]; P.lab.moon.set(W(p, 0.13)); P.lab.node.set(W(nx, 0.05)); S.invalidate();
        },
        fallback() {
          st.v3.replaceChildren(); const h = L.fig(st.v3, { x: [-3.2, 4.2], y: [-1.5, 1.5], equal: true, axes: false, grid: false, maxH: 320 }), p = moonAt(m);
          h.hline(0, { c: 'muted', w: 1, dash: '4 4', layer: 'under' }); h.poly([[0, RE], [-3, RE - ((RE - RSH) * 3) / RM], [-3, -RE + ((RE - RSH) * 3) / RM], [0, -RE]], { c: 'c1', fill: true, fo: 0.16, w: 0.6, layer: 'under' });
          h.circle(3.4, 0, 0.5, { c: 'hl', fill: true, fo: 0.8 }); h.circle(0, 0, RE, { c: 'c1', fill: true, fo: 0.7 }); h.circle(p[0], p[2], RMN, { c: 'ink', fill: true, fo: 0.5, w: 1.4 });
          h.text(3.4, -0.85, T('Sun', '太陽'), { small: true }); h.text(0, -0.55, T('Earth', '地球'), { small: true }); h.text(p[0], p[2] + 0.25, T('Moon, height above the Sun’s path', '月、太陽の通り道からの高さ'), { small: true, anchor: p[0] > 0 ? 'end' : 'start' });
        },
      });
    },
  };
})();
