'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * Swashplate kinematics: a pitch link at azimuth psi + delta lifts the pitch horn of the blade at psi by z(psi + delta),
   * so with the plate's height z(phi) = z_c + r_h [th1c cos(phi - delta) + th1s sin(phi - delta)] the blade pitch is
   * theta(psi) = th0 + th1c cos psi + th1s sin psi (small-angle linkage).
   * Flapping (centrally hinged, uniform inflow lambda, advance ratio mu, Lock number gamma), nondimensional time psi:
   * beta'' + beta = (gamma/2) int_0^1 (U_T^2 theta - U_P U_T) r dr, U_T = r + mu sin psi, U_P = lambda + r beta' + mu beta cos psi.
   * In hover beta0 = gamma (theta0/8 - lambda/6). Momentum theory: v_h = sqrt(T/(2 rho A)), ideal power T v_h; in climb
   * v_i/v_h = -x/2 + sqrt(x^2/4 + 1), x = V_c/v_h; in the vortex ring state the empirical fit of Leishman (2006),
   * v_i/v_h = kappa - 1.125x - 1.372x^2 - 1.718x^3 - 0.655x^4 for -2 <= x <= 0; windmill brake -x/2 - sqrt(x^2/4 - 1) for x <= -2.
   */
  const pitch = (psi, th0, th1c, th1s) => th0 + th1c * Math.cos(psi) + th1s * Math.sin(psi);
  // plate tilt (slopes gx, gy and center height) that produces the given pitch law through links at azimuth psi + delta
  function plate(th0, th1c, th1s, rh, R, delta) {
    return { zc: rh * th0, gx: (rh * (th1c * Math.cos(delta) - th1s * Math.sin(delta))) / R, gy: (rh * (th1c * Math.sin(delta) + th1s * Math.cos(delta))) / R };
  }
  const plateZ = (P, R, phi) => P.zc + R * (P.gx * Math.cos(phi) + P.gy * Math.sin(phi));

  function flapMoment(psi, beta, dbeta, o) {
    const th = pitch(psi, o.th0, o.th1c || 0, o.th1s || 0), sp = Math.sin(psi), cp = Math.cos(psi), N = 24;
    let s = 0;
    for (let i = 0; i < N; i++) {
      const r = (i + 0.5) / N, ut = r + o.mu * sp, up = o.lam + r * dbeta + o.mu * beta * cp, tw = (o.tw || 0) * (r - 0.75);
      s += (ut * ut * (th + tw) - up * ut) * r;
    }
    return (o.gamma / 2) * (s / N);
  }
  // periodic flapping: integrate until it settles, then sample one revolution
  function flapping(o, revs = 24, nPer = 240) {
    let b = 0, db = 0, psi = 0; const h = TAU / nPer;
    const f = (ps, x, v) => [v, -x + flapMoment(ps, x, v, o)];
    const out = [];
    for (let k = 0; k < revs * nPer; k++) {
      const k1 = f(psi, b, db), k2 = f(psi + h / 2, b + (h / 2) * k1[0], db + (h / 2) * k1[1]), k3 = f(psi + h / 2, b + (h / 2) * k2[0], db + (h / 2) * k2[1]), k4 = f(psi + h, b + h * k3[0], db + h * k3[1]);
      b += (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); db += (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]); psi += h;
      if (k >= (revs - 1) * nPer) out.push({ psi: psi % TAU, b, db });
    }
    out.sort((a, c) => a.psi - c.psi);
    // first harmonics: beta = b0 - b1c cos psi - b1s sin psi
    let b0 = 0, c1 = 0, s1 = 0; for (const p of out) { b0 += p.b; c1 += p.b * Math.cos(p.psi); s1 += p.b * Math.sin(p.psi); }
    const n = out.length; return { samples: out, b0: b0 / n, b1c: (-2 * c1) / n, b1s: (-2 * s1) / n };
  }
  const hoverConing = (gamma, th0, lam) => gamma * (th0 / 8 - lam / 6);
  // local angle of attack on the disc (deg) and reverse-flow test
  function aoa(r, psi, o, F) {
    const n = F.samples.length, u = ((((psi % TAU) + TAU) % TAU) / TAU) * n, i = Math.floor(u) % n, w = u - Math.floor(u), A = F.samples[i], B = F.samples[(i + 1) % n], p = { b: A.b + (B.b - A.b) * w, db: A.db + (B.db - A.db) * w };
    const ut = r + o.mu * Math.sin(psi), up = o.lam + r * p.db + o.mu * p.b * Math.cos(psi);
    const th = pitch(psi, o.th0, o.th1c || 0, o.th1s || 0) + (o.tw || 0) * (r - 0.75);
    return { alpha: (th - Math.atan2(up, Math.abs(ut))) / DEG, reverse: ut < 0 };
  }
  // momentum theory
  const vh = (T0, rho, R) => Math.sqrt(T0 / (2 * rho * PI * R * R));
  const KAPPA = 1;                 // the fit with an ideal rotor (kappa = 1), so it meets momentum theory in hover
  function inducedRatio(x) {       // v_i / v_h against x = V_c / v_h (positive up)
    if (x >= 0) return -x / 2 + Math.sqrt((x * x) / 4 + 1);
    if (x <= -2) return -x / 2 - Math.sqrt((x * x) / 4 - 1);
    return KAPPA - 1.125 * x - 1.372 * x * x - 1.718 * x ** 3 - 0.655 * x ** 4;
  }
  // ideal autorotation: V_c + v_i = 0 on the empirical branch
  function autorotation() { let a = -2, b = -1; const g = (x) => x + inducedRatio(x); for (let i = 0; i < 80; i++) { const m = 0.5 * (a + b); if (g(a) * g(m) <= 0) b = m; else a = m; } return 0.5 * (a + b); }
  const M = { pitch, plate, plateZ, flapMoment, flapping, hoverConing, aoa, vh, inducedRatio, autorotation };
  (window.LabModels = window.LabModels || {})['helicopter-rotors'] = M;

  /* ---------------- geometry workshop: creased normals, rounded boxes, turned and lofted parts, one mesh per material ---------------- */
  // U is the size of a small detail in the units used: 1 for units of 10 mm or so, 10 when the parts are given in millimeters
  function shop(S, root, U = 1) {
    const TH = S.THREE, bins = new Map(), D2 = PI / 180;
    // normals averaged only across edges flatter than `deg`, so rounds are smooth and corners stay crisp
    const crease = (geo, deg = 35) => {
      const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position.array, n = p.length / 3, F = new Float32Array(n), A = new Float32Array(n / 3), out = new Float32Array(n * 3), at = new Map(), keys = new Array(n), c = Math.cos(deg * D2), q = 2e4 / U;
      for (let i = 0; i < n; i += 3) {
        const a = 3 * i, ux = p[a + 3] - p[a], uy = p[a + 4] - p[a + 1], uz = p[a + 5] - p[a + 2], vx = p[a + 6] - p[a], vy = p[a + 7] - p[a + 1], vz = p[a + 8] - p[a + 2];
        const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z) || 1; A[i / 3] = l; F[i] = x / l; F[i + 1] = y / l; F[i + 2] = z / l;
      }
      for (let i = 0; i < n; i++) { const k = keys[i] = `${Math.round(p[3 * i] * q)},${Math.round(p[3 * i + 1] * q)},${Math.round(p[3 * i + 2] * q)}`, h = at.get(k); if (h) h.push(i - (i % 3)); else at.set(k, [i - (i % 3)]); }
      for (let i = 0; i < n; i++) { const f = i - (i % 3); let x = 0, y = 0, z = 0; for (const j of at.get(keys[i])) if (F[j] * F[f] + F[j + 1] * F[f + 1] + F[j + 2] * F[f + 2] > c) { const w = A[j / 3]; x += w * F[j]; y += w * F[j + 1]; z += w * F[j + 2]; } const l = Math.hypot(x, y, z) || 1; out[3 * i] = x / l; out[3 * i + 1] = y / l; out[3 * i + 2] = z / l; }
      g.setAttribute('normal', new TH.BufferAttribute(out, 3)); return g;
    };
    // outline of a w x h rectangle with corner radius r, centered at (x, y); hole and bore cut openings
    const path = (P, w, h, r, x = 0, y = 0) => { const a = w / 2, b = h / 2; r = Math.max(1e-4, Math.min(r, a, b)); P.moveTo(x - a + r, y - b); P.lineTo(x + a - r, y - b); P.absarc(x + a - r, y - b + r, r, -PI / 2, 0); P.lineTo(x + a, y + b - r); P.absarc(x + a - r, y + b - r, r, 0, PI / 2); P.lineTo(x - a + r, y + b); P.absarc(x - a + r, y + b - r, r, PI / 2, PI); P.lineTo(x - a, y - b + r); P.absarc(x - a + r, y - b + r, r, PI, 1.5 * PI); return P; };
    const rr = (w, h, r = 0.05 * U, x = 0, y = 0) => path(new TH.Shape(), w, h, r, x, y);
    const poly = (pts) => new TH.Shape(pts.map((p) => new TH.Vector2(p[0], p[1])));
    const hole = (sh, w, h, r = 0.05 * U, x = 0, y = 0) => { sh.holes.push(path(new TH.Path(), w, h, r, x, y)); return sh; };
    const bore = (sh, r, x = 0, y = 0) => { const p = new TH.Path(); p.absarc(x, y, r, 0, TAU, true); sh.holes.push(p); return sh; };
    // a flat shape given thickness along z, from 0 to t, with a small rounded edge
    const slab = (sh, t, bev = 0.008 * U, seg = 10) => { const b = Math.min(bev, t * 0.45); const g = new TH.ExtrudeGeometry(sh, { depth: t - 2 * b, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 2, curveSegments: seg }); g.translate(0, 0, b); return crease(g); };
    // a box w (x) by d (y) by h (z), centered, with rounded upright edges and softened rims
    const rbox = (w, d, h, r = 0.03 * U, bev = 0.01 * U, seg = 6) => { const g = slab(rr(w, d, r), h, bev, seg); g.translate(0, 0, -h / 2); return g; };
    // a turned part about the z axis from a [radius, z] profile
    const turn = (pts, seg = 64, deg = 35) => crease(new TH.LatheGeometry(pts.map(([r, z]) => new TH.Vector2(Math.max(r, 1e-5), z)), seg).rotateX(PI / 2), deg);
    const rod = (r, h, seg = 32, ch = Math.min(0.012 * U, r * 0.2)) => turn([[0, -h / 2], [r - ch, -h / 2], [r, -h / 2 + ch], [r, h / 2 - ch], [r - ch, h / 2], [0, h / 2]], seg);
    const tube = (r1, r0, h, seg = 48, ch = 0.006 * U) => turn([[r0, -h / 2], [r1 - ch, -h / 2], [r1, -h / 2 + ch], [r1, h / 2 - ch], [r1 - ch, h / 2], [r0, h / 2], [r0, -h / 2]], seg);
    const wire = (pts, r = 0.02 * U, o = {}) => new TH.TubeGeometry(new TH.CatmullRomCurve3(pts.map((p) => new TH.Vector3(...p)), !!o.closed, 'centripetal'), o.n ?? pts.length * 10, r, o.k ?? 8, !!o.closed);
    // a skin over a stack of closed rings with equal numbers of points, ends closed
    const loft = (rings, deg = 35, caps = true) => { const m = rings[0].length, pos = [], tri = (...q) => q.forEach((p) => pos.push(...p)); for (let i = 0; i + 1 < rings.length; i++) for (let j = 0; j < m; j++) { const a = rings[i][j], b = rings[i][(j + 1) % m], c = rings[i + 1][j], d = rings[i + 1][(j + 1) % m]; tri(a, b, c, c, b, d); } if (caps) for (const [r, s] of [[rings[0], 1], [rings.at(-1), 0]]) { const c = [0, 1, 2].map((k) => r.reduce((t, p) => t + p[k], 0) / m); for (let j = 0; j < m; j++) { const a = r[j], b = r[(j + 1) % m]; s ? tri(b, a, c) : tri(a, b, c); } } const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.BufferAttribute(new Float32Array(pos), 3)); return crease(g, deg); };
    // collect geometry by parent and material; done() makes one mesh of each
    const put = (mat, geo, at = [0, 0, 0], rot, par = root) => {
      const g = geo.index ? geo.toNonIndexed() : geo.clone(); if (rot) g.applyMatrix4(new TH.Matrix4().makeRotationFromEuler(new TH.Euler(...rot))); g.translate(...at);
      while (par !== root && par.userData.still) { par.updateMatrix(); g.applyMatrix4(par.matrix); par = par.parent; }                       // parts of a group that never moves join the rest
      let m = bins.get(par); if (!m) bins.set(par, (m = new Map())); if (!m.has(mat)) m.set(mat, []); m.get(mat).push(g); return g;
    };
    // a turned part with the wedge from angle a0 to a1 missing and its two cut faces closed; angles run from -y towards +x
    const sector = (pts, mat, capM, a0, a1, o = {}) => {
      const cl = [...pts, pts[0]], par = o.par ?? root, at = o.at ?? [0, 0, 0]; put(mat, crease(new TH.LatheGeometry(cl.map(([r, z]) => new TH.Vector2(Math.max(r, 1e-4), z)), o.seg ?? 72, a1, TAU - (a1 - a0)).rotateX(PI / 2), o.deg ?? 30), at, undefined, par);
      for (const a of [a0, a1]) { const g = new TH.ShapeGeometry(poly(pts)); g.applyMatrix4(new TH.Matrix4().makeBasis(new TH.Vector3(Math.sin(a), -Math.cos(a), 0), new TH.Vector3(0, 0, 1), new TH.Vector3(-Math.cos(a), -Math.sin(a), 0))); put(capM, g, at, undefined, par); }
    };
    // a smooth curve through [x, y] points, as n + 1 points
    const curve = (pts, n = 48) => new TH.CatmullRomCurve3(pts.map(([x, y]) => new TH.Vector3(x, y, 0)), false, 'centripetal').getPoints(n).map((p) => [p.x, p.y]);
    const done = () => {
      const made = []; for (const [par, m] of bins) for (const [mat, list] of m) {
        const n = list.reduce((s, g) => s + g.attributes.position.count, 0), geo = new TH.BufferGeometry();
        for (const [k, w] of [['position', 3], ['normal', 3], ['uv', 2]]) { const a = new Float32Array(n * w); let o = 0; for (const g of list) { if (g.attributes[k]) a.set(g.attributes[k].array, o); o += g.attributes.position.count * w; } geo.setAttribute(k, new TH.BufferAttribute(a, w)); }
        const mesh = new TH.Mesh(geo, mat); mesh.castShadow = (mat.opacity ?? 1) >= 0.6 && !(mat.transmission > 0.5); mesh.receiveShadow = true; par.add(mesh); made.push(mesh);
      }
      bins.clear(); return made;
    };
    return { TH, crease, rr, poly, hole, bore, slab, rbox, turn, rod, tube, wire, loft, sector, curve, put, done };
  }
  // names of parts inside a case go away while the case is between them and the eye: items are [label, point], boxes [x0, y0, z0, x1, y1, z1]
  function veil(S, items, boxes) {
    const TH = S.THREE, B = boxes.map((b) => new TH.Box3(new TH.Vector3(b[0], b[1], b[2]), new TH.Vector3(b[3], b[4], b[5]))), ray = new TH.Ray(), hit = new TH.Vector3();
    const go = () => { for (const [it, p] of items) { ray.origin.set(...p); ray.direction.copy(S.camera.position).sub(ray.origin).normalize(); it.show(!B.some((b) => ray.intersectBox(b, hit))); } };
    S.controls.addEventListener('change', go); go();
  }
  // y-axis caption set above the frame, so that no curve can run through it
  const PAD = (o = {}) => ({ l: 46, r: 14, t: 32, b: 44, ...o });
  const yTitle = (f, s) => { const t = f.text(f.x[0], f.y[1], s, { anchor: 'start', dx: 0, dy: -11, layer: 'over', c: 'muted' }); if (t.tagName === 'text') t.setAttribute('class', 'lab-axlabel lab-ylabel'); return t; };
  /* ================= 1. the swashplate (3D) ================= */
  // azimuth 0 is the tail (+x), 90 degrees the advancing side (+y), so the nose points along -x; one unit is about 0.6 m
  const HUB = 1.32, RG = 0.42, RH = 0.27, RP = Math.hypot(RG, RH), DL = Math.atan2(RH, RG), Z0 = 0.6, NB = 4, HZ = -0.06, UP = 0.075, LUG = 0.05, TIP = 1.74;
  // Links of fixed length. The plate stands where the small-angle rule puts it; each blade then turns until its pitch link, of fixed length, fits between plate and horn.
  const qv = (gx, gy) => { const l = Math.hypot(gx, gy, 1), n = [-gx / l, -gy / l, 1 / l]; const c = n[2], ax = -n[1], ay = n[0], k = 1 / (1 + c); return ([x, y, z]) => { const d = ax * x + ay * y; return [x * c + ay * z + ax * d * k, y * c - ax * z + ay * d * k, z * c + ax * y - ay * x]; }; };     // turns +z onto the plate's normal by the shortest way
  const ringPoint = (P, phi, r, dz) => { const [x, y, z] = qv(P.gx, P.gy)([r * Math.cos(phi), r * Math.sin(phi), dz]); return [x, y, z + Z0 + P.zc]; };
  const hornTip = (az, th) => { const y = RH * Math.cos(th) - HZ * Math.sin(th), z = RH * Math.sin(th) + HZ * Math.cos(th); return [RG * Math.cos(az) - y * Math.sin(az), RG * Math.sin(az) + y * Math.cos(az), HUB + z]; };
  const LINK = HUB + HZ - (Z0 + UP + LUG), dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const bladePitch = (P, az, guess = 0) => { const A = ringPoint(P, az + DL, RP, UP + LUG); let t = guess; for (let i = 0; i < 8; i++) { const f = dist(A, hornTip(az, t)) - LINK, g = (dist(A, hornTip(az, t + 1e-5)) - LINK - f) / 1e-5; t -= f / g; if (Math.abs(f) < 1e-10) break; } return t; };
  // the elbow of two equal links between A and B, on the side facing away from the axis
  const elbow = (A, B, l) => { const d = dist(A, B), m = [0, 1, 2].map((i) => (A[i] + B[i]) / 2), u = [0, 1, 2].map((i) => (B[i] - A[i]) / d), r = Math.hypot(m[0], m[1]) || 1, o = [m[0] / r, m[1] / r, 0], k = o[0] * u[0] + o[1] * u[1], w = [o[0] - k * u[0], o[1] - k * u[1], -k * u[2]], n = Math.hypot(...w), h = Math.sqrt(Math.max(0, l * l - (d * d) / 4)); return m.map((q, i) => q + (h * w[i]) / n); };
  Object.assign(M, { LINK, RH, RP, DL, NB, UP, LUG, ringPoint, hornTip, bladePitch, elbow, dist });
  function buildHead(S) {
    const root = new S.THREE.Group(), W = shop(S, root), { TH, rr, poly, slab, rbox, turn, rod, tube, wire, loft, bore, put } = W; S.add(root);
    const mt = {
      cast: S.mat('#8a9299', { metal: 0.55, rough: 0.55, coat: 0.1 }), alu: S.mat('#cdd2d7', { metal: 0.92, rough: 0.3, coat: 0.15 }), dark: S.mat('#46515c', { metal: 0.6, rough: 0.42, coat: 0.25 }), steel: S.mat('#a9afb5', { metal: 0.95, rough: 0.28, coat: 0.1 }), chrome: S.mat('#e6e9ec', { metal: 1, rough: 0.1 }), ti: S.mat('#98938a', { metal: 0.8, rough: 0.42, coat: 0.05 }),
      rubber: S.mat('#1e1f22', { rough: 0.8, coat: 0 }), brass: S.mat('#c9a24a', { metal: 0.95, rough: 0.32 }), skin: S.mat('#33383e', { rough: 0.42, coat: 0.35, coatRough: 0.3 }), edge: S.mat('#9ea4aa', { metal: 0.9, rough: 0.34, coat: 0.1 }), mark: S.mat('#e3a91f', { rough: 0.45, coat: 0.3 }), spar: S.mat('#b9bec4', { metal: 0.6, rough: 0.5, coat: 0 }), gold: S.mat('#c79a3a', { metal: 0.9, rough: 0.35 }), black: S.mat('#1c1f23', { rough: 0.5, coat: 0.3 }), red: S.mat('#b3261e', { rough: 0.4 }),
    };
    const at = (r, a, z) => [r * Math.cos(a), r * Math.sin(a), z], G = (par = root) => { const g = new TH.Group(); par.add(g); return g; }, X90 = [PI / 2, 0, 0], Y90 = [0, PI / 2, 0];
    const bolt = (p, r = 0.022, par = root) => { put(mt.steel, turn([[0, 0], [r * 1.5, 0], [r * 1.5, r * 0.35], [r * 0.95, r * 0.4], [r * 0.95, r * 1.3], [r * 0.7, r * 1.5], [0, r * 1.5]], 12), p, undefined, par); };
    // --- top of the main gearbox with the fixed tube that carries the swashplate, and the mast inside it
    put(mt.cast, turn([[0, -0.36], [0.72, -0.36], [0.74, -0.34], [0.74, -0.27], [0.72, -0.25], [0.6, -0.245], [0.52, -0.2], [0.42, -0.02], [0.3, 0.09], [0.2, 0.14], [0.19, 0.2], [0.13, 0.215], [0, 0.215]], 96)); for (let i = 0; i < 16; i++) bolt(at(0.665, ((i + 0.5) / 16) * TAU, -0.248));
    put(mt.steel, tube(0.115, 0.09, 0.78, 48, 0.01), [0, 0, 0.6]); put(mt.chrome, rod(0.085, 0.62, 40), [0, 0, 1.06]);
    // --- fixed half of the swashplate: ring on a ball that slides on the tube, with three arms for the jacks and one for its own scissors
    const lower = G(), ball = G(); put(mt.brass, turn([[0.117, -0.1], [0.14, -0.105], [0.185, -0.07], [0.2, 0], [0.185, 0.07], [0.14, 0.105], [0.117, 0.1], [0.117, -0.1]], 56, 40), [0, 0, 0], undefined, ball);
    put(mt.dark, turn([[0.205, -0.045], [0.25, -0.062], [0.47, -0.062], [0.49, -0.045], [0.49, -0.004], [0.475, 0.012], [0.22, 0.012], [0.2, 0], [0.205, -0.045]], 96), [0, 0, 0], undefined, lower); put(mt.rubber, turn([[0.3, 0.01], [0.482, 0.01], [0.482, 0.032], [0.3, 0.032]], 96), [0, 0, 0], undefined, lower);
    const JR = 0.62, JA = [PI / 6, PI / 6 + TAU / 3, PI / 6 + (2 * TAU) / 3];
    for (const a of JA) { const g = G(lower); g.userData.still = true; g.rotation.z = a; put(mt.dark, slab(poly([[0.44, -0.1], [0.56, -0.05], [JR, -0.045], [JR + 0.045, -0.03], [JR + 0.05, 0], [JR + 0.045, 0.03], [JR, 0.045], [0.56, 0.05], [0.44, 0.1]]), 0.05, 0.012), [0, 0, -0.06], undefined, g); }
    // --- turning half: ring on the bearing, with a forked lug for each pitch link
    const upper = G(); put(mt.alu, turn([[0.235, -0.04], [0.47, -0.04], [0.485, -0.028], [0.485, 0.02], [0.46, 0.035], [0.4, 0.04], [0.27, 0.028], [0.235, 0.015], [0.235, -0.04]], 96), [0, 0, 0], undefined, upper);
    for (let b = 0; b < NB; b++) { const g = G(upper); g.userData.still = true; g.rotation.z = (b * TAU) / NB + DL; put(mt.alu, slab(poly([[0.4, -0.075], [RP - 0.01, -0.05], [RP + 0.035, -0.045], [RP + 0.045, 0], [RP + 0.035, 0.045], [RP - 0.01, 0.05], [0.4, 0.075]]), 0.045, 0.01), [0, 0, -0.035], undefined, g); for (const s of [-1, 1]) put(mt.alu, slab(poly([[-0.036, 0], [0.036, 0], [0.036, 0.05], [0.024, 0.076], [0, 0.084], [-0.024, 0.076], [-0.036, 0.05]]), 0.014, 0.004), [RP, s > 0 ? 0.048 : -0.034, 0], X90, g); put(mt.steel, rod(0.013, 0.13, 16), [RP, 0, LUG], X90, g); }
    // --- jacks: clevis on the gearbox, barrel with its valve and pipes, polished rod sliding out of it
    const BASE = -0.2, jacks = JA.map((a, i) => { put(mt.cast, rbox(0.11, 0.13, 0.08, 0.02), at(JR, a, BASE - 0.045), [0, 0, a]); const body = G(), rodG = G(); body.position.set(...at(JR, a, BASE)); if (i) return { a, body, rodG }; put(mt.steel, rbox(0.05, 0.05, 0.08, 0.012), [0, 0, 0.0], undefined, body); put(mt.cast, turn([[0, 0.03], [0.045, 0.03], [0.062, 0.05], [0.062, 0.09], [0.054, 0.1], [0.054, 0.36], [0.062, 0.37], [0.062, 0.43], [0.045, 0.45], [0.028, 0.452], [0, 0.452]], 40), [0, 0, 0], undefined, body); put(mt.dark, rbox(0.06, 0.055, 0.2, 0.012), [0.075, 0, 0.23], undefined, body); for (const z of [0.12, 0.34]) put(mt.brass, rod(0.013, 0.05, 14), [0.12, 0, z], Y90, body); put(mt.steel, wire([[0.12, 0, 0.12], [0.16, 0.01, 0.1], [0.17, 0.02, 0.02], [0.15, 0.03, -0.1]], 0.011, { n: 26, k: 8 }), [0, 0, 0], undefined, body);
      put(mt.chrome, rod(0.024, 0.5, 28), [0, 0, -0.29], undefined, rodG); put(mt.steel, turn([[0, -0.07], [0.032, -0.07], [0.034, -0.045], [0.034, -0.02], [0, -0.02]], 24), [0, 0, 0], undefined, rodG); put(mt.steel, new TH.SphereGeometry(0.036, 24, 16), [0, 0, 0], undefined, rodG); return { a, body, rodG }; });
    // --- scissors: two hinged links that keep each ring from turning against its neighbor
    const SL = 0.3, link = (l) => { const g = G(); put(mt.steel, slab(poly([[-0.03, 0], [-0.022, -0.022], [0, -0.03], [0.022, -0.022], [0.03, 0], [0.02, 0.06], [0.02, l - 0.06], [0.03, l], [0.022, l + 0.022], [0, l + 0.03], [-0.022, l + 0.022], [-0.03, l], [-0.02, l - 0.06], [-0.02, 0.06]]), 0.03, 0.007), [0, 0.015, 0], X90, g); for (const z of [0, l]) put(mt.brass, rod(0.012, 0.05, 14), [0, 0, z], X90, g); return g; }, sc = [link(SL), G()], sf = [G(), G()];
    const rotor = G(); put(mt.alu, tube(0.15, 0.08, 0.1, 40, 0.012), [0, 0, HUB - 0.24], undefined, rotor); const SA = PI / 4 + 0.35; { const g = G(rotor); g.userData.still = true; g.rotation.z = SA; put(mt.alu, rbox(0.1, 0.05, 0.06, 0.012), [0.15, 0, HUB - 0.24], undefined, g); }
    { const g = G(); g.userData.still = true; g.rotation.z = PI / 2; put(mt.cast, rbox(0.1, 0.06, 0.09, 0.015), [0.3, 0, 0.1], undefined, g); }
    // --- hub: barrel on the mast between two star plates, a rubber and steel bearing in each arm
    { const arm = [], n = 14; for (let b = 0; b < NB; b++) { const a = (b / NB) * TAU, P = (x, y) => arm.push([x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]); P(0.24, -0.105); P(0.42, -0.085); for (let i = 1; i < n; i++) { const t = -PI / 2 + (i / n) * PI; P(0.42 + 0.085 * Math.cos(t), 0.085 * Math.sin(t)); } P(0.42, 0.085); P(0.24, 0.105); const q = PI / 4; P(0.2 * Math.cos(q) + 0.02, 0.2 * Math.sin(q) + 0.02); }
      const star = slab(bore(poly(arm), 0.09), 0.036, 0.008, 24); for (const z of [0.082, -0.118]) put(mt.alu, star, [0, 0, HUB + z], undefined, rotor); }
    put(mt.steel, turn([[0.085, -0.2], [0.13, -0.2], [0.17, -0.16], [0.17, 0.15], [0.15, 0.17], [0.15, 0.2], [0.12, 0.23], [0.085, 0.235]], 56), [0, 0, HUB], undefined, rotor); put(mt.dark, turn([[0, 0.22], [0.11, 0.22], [0.115, 0.27], [0.08, 0.31], [0, 0.32]], 40), [0, 0, HUB], undefined, rotor);
    for (let b = 0; b < NB; b++) { const a = (b / NB) * TAU; for (const y of [-0.045, 0.045]) for (const z of [0.118, -0.118]) { const p = [0.43 * Math.cos(a) - y * Math.sin(a), 0.43 * Math.sin(a) + y * Math.cos(a), HUB + z]; if (z > 0) bolt(p, 0.018, rotor); } for (let i = 0; i < 9; i++) { const g = G(rotor); g.userData.still = true; g.rotation.z = a; put(i % 2 ? mt.steel : mt.rubber, rod(i % 2 ? 0.07 : 0.066, 0.013, 32, 0.002), [0.19 + i * 0.0135, 0, HUB], Y90, g); } }
    // --- sleeves that turn in the bearings, each with its pitch horn, and the roots of the blades
    const sec = S.naca(0.12, 0, 0.4, 24), CH = 0.3, tw = (x) => -8 * DEG * ((x - 0.78) / 2.82 - 0.2), foil = (x, ch, k = 1, dz = 0) => { const t = tw(x), c = Math.cos(t), s = Math.sin(t); return sec.map(([u, w]) => { const p = (0.25 - u) * ch * (k === 1 ? 1 : k) + (k === 1 ? 0 : 0), q = w * ch * k + dz; return [x, p * c - q * s, p * s + q * c]; }); };
    const own = [], feathers = L.seq(NB, (b) => {
      const arm = G(rotor); arm.rotation.z = (b * TAU) / NB; const f = G(arm); f.position.z = HUB; if (b) return { arm, f };
      const ell = (x, a, h, e = 1) => Array.from({ length: 40 }, (_, j) => { const t = (j / 40) * TAU, c = Math.cos(t), s = Math.sin(t); return [x, a * Math.sign(c) * Math.abs(c) ** e, h * Math.sign(s) * Math.abs(s) ** e]; });
      put(mt.ti, loft([ell(0.312, 0.06, 0.06), ell(0.32, 0.066, 0.066), ell(0.4, 0.062, 0.062), ell(0.5, 0.062, 0.06, 0.9), ell(0.6, 0.075, 0.055, 0.7), ell(0.7, 0.092, 0.05, 0.5), ell(0.74, 0.096, 0.05, 0.4)], 40), [0, 0, 0], undefined, f);
      for (const s of [-1, 1]) put(mt.ti, slab(poly([[0.7, -0.092], [0.96, -0.092], [0.985, -0.07], [0.985, 0.07], [0.96, 0.092], [0.7, 0.092]]), 0.02, 0.006), [0, 0, s > 0 ? 0.028 : -0.048], undefined, f);
      for (const x of [0.82, 0.92]) { put(mt.steel, rod(0.024, 0.13, 24, 0.004), [x, 0, 0], undefined, f); bolt([x, 0, 0.048], 0.02, f); }
      put(mt.ti, slab(poly([[RG - 0.055, 0.03], [RG + 0.055, 0.03], [RG + 0.034, RH - 0.05], [RG + 0.034, RH + 0.012], [RG + 0.02, RH + 0.032], [RG - 0.02, RH + 0.032], [RG - 0.034, RH + 0.012], [RG - 0.034, RH - 0.05]]), 0.04, 0.008), [0, 0, HZ - 0.005], undefined, f); put(mt.brass, turn([[0, -0.055], [0.017, -0.055], [0.017, -0.012], [0.03, -0.006], [0.03, 0.002], [0, 0.002]], 24), [RG, RH, HZ], undefined, f);
      // the blade: symmetric 12 per cent section, 8 degrees of washout over the full span, a metal strip on its leading edge; cut off to show the spar and the honeycomb
      const xs = [0.8, 0.86, 0.94, 1.02, 1.1, 1.2, 1.32, 1.46, 1.6, TIP], ch = (x) => CH * (0.56 + 0.44 * clamp((x - 0.8) / 0.24, 0, 1) ** 0.8);
      put(mt.skin, loft(xs.map((x) => foil(x, ch(x))), 50), [0, 0, 0], undefined, f); { const strip = xs.filter((x) => x >= 1.0).map((x) => foil(x, ch(x) * 1.0, 1, 0).filter((_, j) => sec[j][0] < 0.11).map(([a, y, z]) => [a, y + 0.0012, z * 1.03])), pos = []; for (let i = 0; i + 1 < strip.length; i++) for (let j = 0; j + 1 < strip[0].length; j++) pos.push(...strip[i][j], ...strip[i][j + 1], ...strip[i + 1][j], ...strip[i + 1][j], ...strip[i][j + 1], ...strip[i + 1][j + 1]); const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.BufferAttribute(new Float32Array(pos), 3)); put(mt.edge, W.crease(g, 50), [0, 0, 0], undefined, f); }
      own.push(G(f)); for (const x of [1.24, 1.4]) put(mt.mark, loft([x, x + 0.09].map((q) => foil(q, ch(q) * 1.012)), 50, false), [0, 0, 0], undefined, own[0]);
      { const F0 = (k, lo, hi) => { const t = tw(TIP), c = Math.cos(t), s = Math.sin(t), P = sec.filter(([u]) => u >= lo && u <= hi).map(([u, w]) => { const p = (0.25 - u) * CH, q = w * CH * k; return [p * c - q * s, p * s + q * c]; }); return P; }, face = (P, x, m, uv) => { const g = new TH.ShapeGeometry(poly(P)); if (uv) { const a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * 26, a.getY(i) * 26); } g.applyMatrix4(new TH.Matrix4().makeBasis(new TH.Vector3(0, 1, 0), new TH.Vector3(0, 0, 1), new TH.Vector3(1, 0, 0))); put(m, g, [x, 0, 0], undefined, f); };
        if (!mt.comb) { const cv = document.createElement('canvas'), n = 128; cv.width = n; cv.height = 222; const g = cv.getContext('2d'); g.fillStyle = '#8f7440'; g.fillRect(0, 0, n, 222); g.strokeStyle = '#e2c886'; g.lineWidth = 9; for (let j = -1; j < 4; j++) for (let i = -1; i < 3; i++) { const cx = (i + (j % 2 ? 0.5 : 0)) * 128 + 32, cy = j * 111; g.beginPath(); for (let k = 0; k <= 6; k++) { const t = PI / 6 + (k * PI) / 3, X = cx + 74 * Math.cos(t), Y = cy + 74 * Math.sin(t); k ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke(); } const t = new TH.CanvasTexture(cv); t.colorSpace = TH.SRGBColorSpace; t.wrapS = t.wrapT = TH.RepeatWrapping; t.anisotropy = 8; mt.comb = S.mat('#ffffff', { map: t, rough: 0.7, coat: 0 }); }
        face(F0(0.86, 0.3, 0.9), TIP + 0.0015, mt.comb, true); face(F0(0.86, 0.012, 0.3), TIP + 0.0015, mt.spar); { const inner = F0(0.5, 0.06, 0.25); face(inner, TIP + 0.003, mt.black); } }
      return { arm, f };
    });
    // --- pitch links: turnbuckles with a ball at each end
    const links = L.seq(NB, (i) => { const g = G(); if (i) return g; put(mt.steel, rod(0.0135, LINK - 0.08, 20), [0, 0, LINK / 2], undefined, g); put(mt.alu, new TH.CylinderGeometry(0.0225, 0.0225, LINK * 0.42, 6).rotateX(PI / 2).toNonIndexed(), [0, 0, LINK / 2], undefined, g); for (const s of [0, 1]) { const z = s * LINK, d = s ? -1 : 1; put(mt.steel, turn([[0, 0.05 * d], [0.019, 0.05 * d], [0.019, 0.075 * d], [0, 0.075 * d]], 6), [0, 0, z], undefined, g); put(mt.steel, new TH.TorusGeometry(0.026, 0.0105, 12, 28).rotateX(PI / 2), [0, 0, z], undefined, g); put(mt.chrome, new TH.SphereGeometry(0.021, 20, 14), [0, 0, z], undefined, g); } return g; });
    W.done();
    // parts that repeat are drawn once for all their places
    const many = (gs) => { const ms = gs[0].children.filter((m) => m.isMesh).map((m) => { gs[0].remove(m); const im = new TH.InstancedMesh(m.geometry, m.material, gs.length); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; root.add(im); return im; }); return () => { gs.forEach((g, i) => { g.updateWorldMatrix(true, false); for (const im of ms) im.setMatrixAt(i, g.matrixWorld); }); for (const im of ms) im.instanceMatrix.needsUpdate = true; }; };
    const sync = [many(feathers.map((F) => F.f)), many(links), many(jacks.map((J) => J.body)), many(jacks.map((J) => J.rodG)), many([...sc, ...sf])], place = () => sync.forEach((q) => q());
    return { place, root, lower, upper, ball, jacks, sc, sf, SL, SA, JR, BASE, rotor, feathers, links };
  }
  const STICK = [1.6, -0.28, -0.36], STICKL = 0.62, STICKR = 0.3;
  D['swashplate'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, wide = (ctx.host.clientWidth || 900) >= 560; st.ctx = ctx;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host);
        st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame); st.cap2 = L.h('p', 'lab-cap', st.frame); st.g2 = L.h('div', '', st.frame); st.leg = L.h('div', '', st.frame);
      }
      const th0 = v.th0 * DEG, th1c = v.th1c * DEG, th1s = v.th1s * DEG; st.psi ??= 1.08;
      L.setText(st.cap1, T(tx`The head of a four-bladed rotor, its blades cut short. Three jacks raise and tilt the dark lower ring of the swashplate, which does not turn. The pale upper ring rides on it on a bearing and turns with the rotor, and its pitch links push each blade’s pitch horn up and down. Raising the plate is collective pitch \(\theta_0\); tilting it is cyclic, \(\theta_{1c}\cos\psi+\theta_{1s}\sin\psi\). Drag the gold knob of the stick, and drag it toward the nose to fly forward.`, tx`4 枚羽根のローターの中心部で、ブレードは短く切ってあります。3 本のジャッキが、スワッシュプレートの暗い色の下側のリングを持ち上げ、傾けます。このリングは回りません。明るい色の上側のリングは軸受を介してその上に載り、ローターとともに回って、ピッチリンクで各ブレードのピッチホーンを上下に押します。プレートを持ち上げるのがコレクティブピッチ \(\theta_0\)、傾けるのがサイクリック \(\theta_{1c}\cos\psi+\theta_{1s}\sin\psi\) です。操縦桿の金色の玉をドラッグしてください。機首の側へ倒すと前進の操作になります。`));
      L.setText(st.cap2, T(tx`Blade pitch around one revolution, measured from the tail (\(\psi=0\)) in the direction of rotation. With forward cyclic the advancing blade (\(\psi=90^\circ\)) gets less pitch and the retreating blade more, which evens out their lift.`, tx`1 回転にわたるブレードのピッチで、方位角は尾部（\(\psi=0\)）から回転の向きに測ります。前方へのサイクリックでは、前進側のブレード（\(\psi=90^\circ\)）のピッチが減り、後退側のブレードのピッチが増えて、揚力の差がならされます。`));
      { st.g2.replaceChildren(); const lo = Math.min(-2, (th0 - Math.hypot(th1c, th1s)) / DEG - 1), hi = Math.max(16, (th0 + Math.hypot(th1c, th1s)) / DEG + 2);
        const f = (st.f2 = L.fig(st.g2, { x: [0, 360], y: [lo, hi], aspect: wide ? 0.32 : 0.75, minH: 240, maxH: 300, xlabel: T(tx`azimuth \(\psi\) (degrees)`, tx`方位角 \(\psi\)（度）`), ticksX: [0, 90, 180, 270, 360].map((d) => [d, String(d)]), pad: PAD({ l: 40 }) })); yTitle(f, T('blade pitch (degrees)', 'ブレードのピッチ（度）'));
        f.hline(v.th0, { c: 'muted', dash: '4 4' }); f.line(L.sample(0, 360, 240, (d) => [d, pitch(d * DEG, th0, th1c, th1s) / DEG]), { c: 'c1', w: 2.8 });
        for (const [d, s] of [[0, T('over the tail', '尾部の上')], [90, T('advancing side', '前進側')], [180, T('over the nose', '機首の上')], [270, T('retreating side', '後退側')]]) if (wide || d % 180) f.text(d, hi, s, { small: true, c: 'muted', anchor: d ? 'middle' : 'start', dx: d ? 0 : 6, dy: 16, layer: 'main' }); }
      const mark = (st.mark = () => { if (!st.f2) return; st.f2.clear('ui'); for (let b = NB - 1; b >= 0; b--) { const ps = (((st.psi + (b * TAU) / NB) % TAU) + TAU) % TAU, d = st.f2.dot(ps / DEG, pitch(ps, st.q.th0, st.q.th1c, st.q.th1s) / DEG, { c: b ? 'c2' : 'hl', r: b ? 4.5 : 6.5, layer: 'ui' }); d.style.stroke = 'var(--lab-plate)'; d.style.strokeWidth = 1.6; } }); st.q = { th0, th1c, th1s }; mark();
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T(tx`blade pitch \(\theta(\psi)\)`, tx`ブレードのピッチ \(\theta(\psi)\)`) }, { kind: 'dot', c: 'hl', label: T('the blade with yellow bands', '黄色い帯のあるブレード') }, { kind: 'dot', c: 'c2', label: T('the other blades', 'ほかのブレード') }]);
      const amp = Math.hypot(th1c, th1s) / DEG, P0 = plate(th0, th1c, th1s, RH, RP, DL), tilt = Math.atan(Math.hypot(P0.gx, P0.gy)) / DEG;
      ctx.readout([
        { k: T(tx`collective \(\theta_0\)`, tx`コレクティブ \(\theta_0\)`), v: tx`\(${fmt(v.th0, 3)}^\circ\)` },
        { k: T(tx`cyclic amplitude \(\sqrt{\theta_{1c}^2+\theta_{1s}^2}\)`, tx`サイクリックの振幅 \(\sqrt{\theta_{1c}^2+\theta_{1s}^2}\)`), v: tx`\(${fmt(amp, 3)}^\circ\)`, tone: 'key' },
        { k: T(tx`pitch range \(\theta_0\pm\) amplitude`, tx`ピッチの範囲 \(\theta_0\pm\) 振幅`), v: tx`\(${fmt(v.th0 - amp, 3)}^\circ\ldots${fmt(v.th0 + amp, 3)}^\circ\)` },
        { k: T('swashplate tilt', 'スワッシュプレートの傾き'), v: tx`\(${fmt(tilt, 3)}^\circ\)` },
      ], T('The pilot never moves the blades directly: the collective lever raises the plate and the cyclic stick tilts it, and the rotating links turn that tilt into a pitch change once per revolution.', '操縦士がブレードを直接動かすことはありません。コレクティブレバーがプレートを持ち上げ、サイクリックスティックがプレートを傾け、回転するリンクがその傾きを 1 回転に 1 度のピッチ変化に変えます。'));
      L.view3d(ctx, v, {
        host: st.v3, aspect: wide ? 0.66 : 0.98, maxH: 600, maxPolar: 1.62, camera: wide ? [3.3, -8.0, 4.3] : [3.3, -8.4, 4.4], target: wide ? [0.12, 0, 0.57] : [0.06, 0, 0.55], fov: wide ? 18 : 24, scale: 3,
        label: T('3D rotor head with swashplate, pitch links and blades turning. Drag to rotate the view; drag the gold stick to tilt the swashplate.', 'スワッシュプレート、ピッチリンク、回転するブレードをもつ 3D のローターヘッド。ドラッグで視点を回し、金色のスティックでスワッシュプレートを傾けられます。'),
        init(S) {
          st.flat = false; const h = (st.hd = buildHead(S)), TH = S.THREE, V = (a) => new TH.Vector3(...a), Zv = new TH.Vector3(0, 0, 1); S._floorZ = -0.37;
          // the stick: a rubber boot, a bent steel stem and a grip whose top is the handle
          const sg = new TH.Group(), W = shop(S, sg); sg.position.set(...STICK); const stem = new TH.Group(); sg.add(stem); S.add(sg); const rub = S.mat('#24262a', { rough: 0.8, coat: 0 }), blk = S.mat('#2b2f34', { rough: 0.5, coat: 0.3 }), stl = S.mat('#b4bac0', { metal: 0.9, rough: 0.3 });
          W.put(blk, W.rbox(0.44, 0.44, 0.03, 0.06), [0, 0, 0.0]); W.put(rub, W.turn([[0, 0.015], [0.15, 0.015], [0.15, 0.03], [0.125, 0.045], [0.13, 0.06], [0.1, 0.075], [0.1, 0.09], [0.07, 0.105], [0.065, 0.13], [0.03, 0.14], [0, 0.14]], 40)); W.put(stl, W.rod(0.016, 0.34, 20), [0, 0, 0.26], undefined, stem); W.put(blk, W.turn([[0, 0.36], [0.026, 0.36], [0.036, 0.39], [0.032, 0.44], [0.036, 0.5], [0.03, 0.55], [0, 0.56]], 32), [0, 0, 0], undefined, stem); W.done();
          st.hdl = S.handle([...STICK], { c: 'hl', r: 0.055, plane: [[0, 0, 1], [0, 0, STICK[2] + STICKL]], onDrag: (q) => { const dx = clamp((q.x - STICK[0]) / STICKR, -1, 1), dy = clamp((q.y - STICK[1]) / STICKR, -1, 1); st.ctx.set('th1s', Math.round(dx * 16) / 2, true); st.ctx.set('th1c', Math.round(-dy * 16) / 2); return st.knob(); } });
          st.knob = () => { const dx = (st.q.th1s / (8 * DEG)) * STICKR, dy = (-st.q.th1c / (8 * DEG)) * STICKR, d = new TH.Vector3(dx, dy, Math.sqrt(STICKL ** 2 - dx * dx - dy * dy)); stem.quaternion.setFromUnitVectors(Zv, d.clone().normalize()); return [STICK[0] + d.x, STICK[1] + d.y, STICK[2] + d.z]; };
          const aim = (g, A, B) => { g.position.set(...A); g.quaternion.setFromUnitVectors(Zv, V(B).sub(g.position).normalize()); }, qt = new TH.Quaternion(), qs = new TH.Quaternion();
          const flatTo = (g, A, B) => { const z = V(B).sub(V(A)).normalize(), r = new TH.Vector3(A[0] + B[0], A[1] + B[1], 0).normalize(), y = z.clone().cross(r).normalize(), x = y.clone().cross(z); g.position.set(...A); g.quaternion.setFromRotationMatrix(new TH.Matrix4().makeBasis(x, y, z)); };
          st.pose = () => {
            const { th0: a, th1c: b, th1s: c } = st.q, P = plate(a, b, c, RH, RP, DL), psi = st.psi; qt.setFromUnitVectors(Zv, new TH.Vector3(-P.gx, -P.gy, 1).normalize()); const zc = Z0 + P.zc, up = new TH.Vector3(0, 0, UP).applyQuaternion(qt);
            h.ball.position.set(0, 0, zc); h.ball.quaternion.copy(qt); h.lower.position.set(0, 0, zc); h.lower.quaternion.copy(qt); h.upper.position.set(up.x, up.y, zc + up.z); h.upper.quaternion.copy(qt).multiply(qs.setFromAxisAngle(Zv, psi)); h.rotor.rotation.z = psi;
            h.feathers.forEach((F, i) => { const az = psi + (i * TAU) / NB, th = bladePitch(P, az, pitch(az, a, b, c)); F.f.rotation.x = th; aim(h.links[i], ringPoint(P, az + DL, RP, UP + LUG), hornTip(az, th)); });
            h.jacks.forEach((J) => { const top = ringPoint(P, J.a, h.JR, -0.035), base = [h.JR * Math.cos(J.a), h.JR * Math.sin(J.a), h.BASE]; aim(J.body, base, top); J.rodG.position.set(...top); J.rodG.quaternion.copy(J.body.quaternion); });
            { const az = psi + h.SA, A = ringPoint(P, az, 0.44, UP + 0.03), B = [0.2 * Math.cos(az), 0.2 * Math.sin(az), HUB - 0.24], E = elbow(A, B, h.SL); flatTo(h.sc[0], A, E); flatTo(h.sc[1], E, B); } { const A = [0, 0.33, 0.12], B = ringPoint(P, PI / 2, 0.47, -0.03), E = elbow(A, B, h.SL); flatTo(h.sf[0], A, E); flatTo(h.sf[1], E, B); }
            // the two moving names follow whichever link and horn are passing the front left
            let best = 0, bd = 9; for (let i = 0; i < NB; i++) { const az = psi + (i * TAU) / NB, d = Math.abs(Math.atan2(Math.sin(az + 2.35), Math.cos(az + 2.35))); if (d < bd) { bd = d; best = i; } } const az = psi + (best * TAU) / NB, th = pitch(az, a, b, c), lo = ringPoint(P, az + DL, RP, UP + LUG), hi = hornTip(az, th); st.tags?.[0].point([0.55 * lo[0] + 0.45 * hi[0], 0.55 * lo[1] + 0.45 * hi[1], 0.55 * lo[2] + 0.45 * hi[2]]); st.tags?.[1].point(hi);
            h.place(); const kn = st.knob(); st.hdl.at(kn); st.tags?.[2]?.point([0, 1, 2].map((i) => STICK[i] + 0.62 * (kn[i] - STICK[i]))); S.invalidate();
          };
          const tag = (en, jp, p, to, o = {}) => S.label(T(en, jp), p, { small: true, to, ...o });
          st.tags = [tag('pitch link', 'ピッチリンク', [-1.18, -0.9, 0.55], [0, 0, 0], { align: 'end' }), tag('pitch horn', 'ピッチホーン', [-1.18, -0.9, 0.81], [0, 0, 0], { align: 'end' })];
          tag('turning ring', '回るリング', [1.0, -0.6, 0.62], [0.43, -0.2, 0.72]); tag('fixed ring', '回らないリング', [-1.2, -0.9, 0.27], [-0.3, -0.38, 0.62], { align: 'end' }); if (wide) { tag('jack', 'ジャッキ', [-0.95, -0.9, 0.0], [-0.03, -0.66, 0.1], { align: 'end' }); tag('hub', 'ハブ', [0.5, 0, 1.92], [0.1, -0.05, 1.6]); }
          st.tags.push(tag('cyclic stick', '操縦桿', wide ? [2.05, -0.5, 0.34] : [1.62, -0.7, 0.62], [1.5, -0.6, 0.1], { align: wide ? 'start' : 'middle' }));
          S.arrow([-0.95, -1.05, -0.34], [-0.62, 0, 0], { c: 'c1', r: 0.022, head: 0.16 }); S.label(T('to the nose', '機首の側'), [-1.26, -1.05, -0.3], { small: true, c: 'c1', align: 'middle', dy: -8 });
          S.animate((dt) => { if (S.reduced()) return false; st.psi = (st.psi + Math.min(dt || 0.016, 0.05) * 1.5) % TAU; st.pose(); st.mark(); return true; });
        },
        update() { st.pose(); },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const f = L.fig(st.v3, { x: [-1.3, 1.3], y: [-1.3, 1.3], equal: true, maxH: 380, axes: false, grid: false }); f.circle(0, 0, 1, { c: 'muted', w: 1 });
          for (let b = 0; b < NB; b++) { const az = st.psi + (b * TAU) / NB, th = pitch(az, th0, th1c, th1s) / DEG; f.seg([0, 0], [Math.cos(az), Math.sin(az)], { c: b ? 'c1' : 'hl', w: 3 }); f.text(1.15 * Math.cos(az), 1.15 * Math.sin(az), tx`\(${fmt(th, 2)}^\circ\)`, { small: true }); }
        },
      });
    },
  };
  /* ================= 2. flapping in forward flight ================= */
  // colors of the angle of attack: pale at none, amber to orange as it grows, dark red past the stall angle, blue where it is negative
  const AOA = [[-4, [70, 116, 178]], [0, [214, 226, 236]], [4, [246, 222, 160]], [8, [240, 176, 84]], [12, [217, 106, 46]], [12.01, [158, 30, 38]], [18, [104, 14, 32]]], AMAX = 16, AMIN = -4;
  const aoaRGB = (a) => { const q = clamp(a, AOA[0][0], AOA.at(-1)[0]); let i = 0; while (i < AOA.length - 2 && q > AOA[i + 1][0]) i++; const [x0, c0] = AOA[i], [x1, c1] = AOA[i + 1], t = clamp((q - x0) / (x1 - x0), 0, 1); return c0.map((c, k) => c + (c1[k] - c) * t); };
  D['blade-flapping'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop(); const wide = (ctx.host.clientWidth || 900) >= 560;
      const o = { mu: v.mu, th0: v.th0 * DEG, th1s: v.th1s * DEG, th1c: 0, lam: v.lam, gamma: v.gamma, tw: -8 * DEG }, F = flapping(o), at = (r, p) => [r * Math.sin(p), -r * Math.cos(p)];
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`The rotor disc seen from above, nose at the top, turning anticlockwise. Color is the angle of attack of the blade at each place it passes. Dark red marks stall, above \(12^\circ\). The hatched circle on the retreating side is reverse flow, where the air meets the trailing edge first; its diameter is \(\mu R\).`, tx`上から見たローター円盤で、機首は上、反時計回りに回ります。色は、ブレードが通る各点での迎角です。暗い赤は \(12^\circ\) を超える失速を示します。後退側の斜線の円は逆流域で、空気が後縁から当たります。直径は \(\mu R\) です。`));
      const f = L.fig(c1, { x: [-1.36, 1.36], y: [-1.5, 1.32], equal: true, maxH: 440, axes: false, grid: false }), res = f.small ? 2 : 3;
      f.raster((x, y) => { const r = Math.hypot(x, y); if (r > 1 || r < 0.12) return [0, 0, 0]; const a = aoa(r, Math.atan2(x, -y), o, F); return a.reverse ? [150, 152, 158] : aoaRGB(a.alpha); }, { res });
      // paper over everything outside the disc, and over the hub
      const ring = L.seq(97, (i) => at(1, (i / 96) * TAU)), box = [[-1.5, -1.7], [1.5, -1.7], [1.5, 1.5], [-1.5, 1.5]]; { const p = f.poly([...box, box[0], ...ring.map(([x, y]) => [x, y]), box[0]], { c: 'plate', fill: 'plate', fo: 1, w: 0, layer: 'main' }); p.setAttribute('fill-rule', 'evenodd'); p.style.stroke = 'none'; }
      f.circle(0, 0, 0.125, { c: 'plate', fill: 'plate', fo: 1, w: 0 });
      // the helicopter underneath, in outline
      { const body = [[0, 0.62], [0.07, 0.6], [0.125, 0.5], [0.145, 0.34], [0.145, 0.05], [0.125, -0.14], [0.07, -0.28], [0.04, -0.4], [0.028, -1.0], [0.026, -1.2]], cv = (p) => { const q = []; for (let i = 0; i + 1 < p.length; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; for (let k = 0; k < 6; k++) { const t = k / 6; q.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); } } q.push(p.at(-1)); return q; }, half = cv(body); f.poly([...half, ...half.slice().reverse().map(([x, y]) => [-x, y])], { c: 'ink', fill: 'ink', fo: 0.1, w: 1.1, op: 0.75 }); f.poly([[-0.15, -1.02], [0.15, -1.02], [0.15, -1.08], [-0.15, -1.08]], { c: 'ink', fill: 'ink', fo: 0.12, w: 1.1, op: 0.75 }); f.line([[0.045, -1.09], [0.045, -1.33]], { c: 'ink', w: 2.4, op: 0.75 }); f.line([[-0.09, 0.4], [0, 0.45], [0.09, 0.4]], { c: 'ink', w: 1.1, op: 0.6 }); }
      if (o.mu > 0.005) { const cx = -o.mu / 2, R = o.mu / 2; for (let k = -12; k <= 12; k++) { const q = k * 0.035, h2 = R * R - q * q; if (h2 <= 0) continue; const h = Math.sqrt(h2), e = Math.SQRT1_2; f.line([[cx + (q - h) * e, (-q - h) * e], [cx + (q + h) * e, (-q + h) * e]], { c: 'ink', w: 1, op: 0.55 }); } f.circle(cx, 0, R, { c: 'ink', w: 1.6 }); }
      f.circle(0, 0, 1, { c: 'ink', w: 1.4 }); f.circle(0, 0, 0.125, { c: 'ink', w: 1.4 });
      const lab = (x, y, s, k) => f.text(x, y, s, { small: true, c: 'muted', layer: 'main', ...k }); lab(1.03, 0.62, T('advancing', '前進側'), { anchor: 'middle', dx: 6, dy: -6 }); lab(-1.03, 0.62, T('retreating', '後退側'), { anchor: 'middle', dx: -6, dy: -6 }); lab(1.03, 0, tx`\(90^\circ\)`, { anchor: 'start', dx: 3, dy: 5 }); lab(-1.03, 0, tx`\(270^\circ\)`, { anchor: 'end', dx: -3, dy: 5 }); lab(0.09, -1.22, tx`\(\psi=0^\circ\)`, { anchor: 'start', dx: 4, dy: 4 }); lab(0.12, 1.06, tx`\(180^\circ\)`, { anchor: 'start', dx: 6, dy: 0 });
      f.arrow([0, 1.06], [0, 1.27], { c: 'c1', w: 2.4 }); f.text(0, 1.2, T('flight', '飛行方向'), { small: true, c: 'c1', anchor: 'end', dx: -10, dy: 4, layer: 'main' });
      { const p = L.seq(20, (i) => at(1.1, PI * (0.28 + (0.13 * i) / 19))); f.line(p, { c: 'muted', w: 1.8, arrow: true }); }
      const key = L.h('div', 'lab-legend', c1); key.style.cssText = 'display:flex;flex-wrap:nowrap;align-items:center;gap:9px;margin:6px 4px 10px;font-size:.82rem;color:var(--lab-muted);white-space:nowrap'; { L.h('span', '', key, `${AMIN}°`.replace('-', '−')); const bar = L.h('span', '', key), g = L.seq(41, (i) => { const a = AMIN + ((AMAX - AMIN) * i) / 40; return `rgb(${aoaRGB(a).map(Math.round)}) ${((i / 40) * 100).toFixed(1)}%`; }); bar.style.cssText = `flex:1 1 200px;max-width:300px;min-width:60px;height:10px;border-radius:5px;background:linear-gradient(90deg,${g.join(',')})`; L.h('span', '', key, T(`${AMAX}°, stall above 12°`, `${AMAX}°、12° から失速`)); }
      L.h('p', 'lab-cap', c2, T(tx`Flap angle \(\beta(\psi)\) over one revolution, solved from the blade’s equation of motion until it repeats. The blade rises on the advancing side and falls on the retreating side, with the largest flap 90° later than the largest lift: the tip-path plane tilts back.`, tx`ブレードの運動方程式を繰り返しになるまで解いて得た、1 回転にわたるフラップ角 \(\beta(\psi)\) です。ブレードは前進側で上がり後退側で下がり、最大のフラップは最大の揚力より 90° 遅れます。翼端軌跡面は後ろへ傾きます。`));
      const bs = F.samples.map((p) => p.b / DEG), lo = Math.min(...bs) - 1, hi = Math.max(...bs) + 1;
      const g = L.fig(c2, { x: [0, 360], y: [Math.min(lo, -1), Math.max(hi, 8)], aspect: 3, maxH: wide ? f.H + 26 : 330, xlabel: T(tx`azimuth \(\psi\) (degrees)`, tx`方位角 \(\psi\)（度）`), ticksX: [0, 90, 180, 270, 360].map((d) => [d, String(d)]), pad: PAD({ l: 36 }) }); yTitle(g, T('flap angle (degrees)', 'フラップ角（度）'));
      g.hline(F.b0 / DEG, { c: 'muted', dash: '4 4' }); g.text(0, F.b0 / DEG, T(tx`coning \(\beta_0\)`, tx`コーニング \(\beta_0\)`), { small: true, c: 'muted', anchor: 'start', dx: 6, dy: -8, layer: 'main' });
      const curve = F.samples.map((p) => [p.psi / DEG, p.b / DEG]); if (curve[0][0] > 0.5) curve.unshift([0, curve.at(-1)[1]]); curve.push([360, curve[0][1]]); g.line(L.sample(0, 360, 200, (d) => [d, (F.b0 - F.b1c * Math.cos(d * DEG) - F.b1s * Math.sin(d * DEG)) / DEG]), { c: 'c4', w: 1.8, dash: '6 4' }); g.line(curve, { c: 'c1', w: 2.8 });
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`flap angle \(\beta(\psi)\)`, tx`フラップ角 \(\beta(\psi)\)`) }, { c: 'c4', dash: true, label: T(tx`its first harmonics \(\beta_0-\beta_{1c}\cos\psi-\beta_{1s}\sin\psi\)`, tx`その 1 次調和成分 \(\beta_0-\beta_{1c}\cos\psi-\beta_{1s}\sin\psi\)`) }, { kind: 'dot', c: 'hl', label: T('the blade now', '今のブレード') }]);
      // the blade itself, going round, and where it is on the curve
      const wrap = (x) => ((x % TAU) + TAU) % TAU, dot = g.dot(0, 0, { c: 'hl', r: 6.5, layer: 'ui' }); dot.style.stroke = 'var(--lab-plate)'; dot.style.strokeWidth = 1.6;
      const show = (psi) => { f.clear('over'); const n = [Math.cos(psi), Math.sin(psi)], e = (r, s) => { const p = at(r, psi); return [p[0] + s * n[0], p[1] + s * n[1]]; }; f.poly([e(0.1, -0.012), e(0.2, -0.03), e(0.985, -0.03), e(0.99, 0.016), e(0.2, 0.016), e(0.1, 0.012)], { c: 'ink', fill: 'plate', fo: 0.96, w: 1.6, layer: 'over' }); const p = at(0.99, psi), d = f.dot(p[0], p[1], { c: 'hl', r: 6, layer: 'over' }); d.style.stroke = 'var(--lab-plate)'; d.style.strokeWidth = 1.6; const k = Math.round((wrap(psi) / TAU) * F.samples.length) % F.samples.length; dot.setAttribute('cx', g.X(wrap(psi) / DEG).toFixed(1)); dot.setAttribute('cy', g.Y(F.samples[k].b / DEG).toFixed(1)); };
      st.anim = L.animator(ctx.host, (dt) => { st.psi = wrap((st.psi ?? 0.9) + dt * 1.1); show(st.psi); }, {});
      ctx.readout([
        { k: T(tx`coning \(\beta_0\)`, tx`コーニング \(\beta_0\)`), v: tx`\(${fmt(F.b0 / DEG, 3)}^\circ\)` },
        { k: T(tx`longitudinal tilt \(\beta_{1c}\) (back is positive)`, tx`縦の傾き \(\beta_{1c}\)（後ろが正）`), v: tx`\(${fmt(F.b1c / DEG, 3)}^\circ\)`, tone: 'key' },
        { k: T(tx`lateral tilt \(\beta_{1s}\)`, tx`横の傾き \(\beta_{1s}\)`), v: tx`\(${fmt(F.b1s / DEG, 3)}^\circ\)` },
        { k: T(tx`hover coning \(\gamma(\theta_0/8-\lambda/6)\), untwisted`, tx`ホバーのコーニング \(\gamma(\theta_0/8-\lambda/6)\)、ねじりなし`), v: tx`\(${fmt(hoverConing(v.gamma, v.th0 * DEG, v.lam) / DEG, 3)}^\circ\)` },
      ], v.mu > 0.32 ? T('At high advance ratio the reverse-flow region swallows a large part of the retreating side and the retreating blade needs ever more pitch: this, with compressibility on the advancing tip, is what limits a conventional helicopter’s speed.', '前進比が大きいと、逆流域が後退側の大きな部分を飲み込み、後退側のブレードはますます大きなピッチを必要とします。これが前進側の翼端での圧縮性とともに、通常のヘリコプターの速度を制限するものです。')
        : T('The advancing blade meets faster air and gains lift; free to flap, it rises, which reduces its angle of attack, and the retreating blade falls, which increases its own. Flapping balances the lift without rolling the aircraft.', '前進側のブレードは速い気流を受けて揚力が増えます。自由にフラップできるので上がり、それによって迎角が減ります。後退側のブレードは下がって迎角が増えます。フラッピングは機体を横転させずに揚力を釣り合わせます。'));
    },
  };

  /* ================= 3. momentum theory and autorotation ================= */
  // Speed of the air through the rotor's axis, a distance s (in radii) down the wake from the disc: V + v_i (1 + s / sqrt(1 + s^2)), the field of a
  // semi-infinite cylinder of tip vortices. It is V_c + v_i at the disc and V_c + 2 v_i far down the wake; continuity then gives the width of the stream.
  const wakeSpeed = (s, x, xi) => x + xi * (1 + s / Math.hypot(1, s)), wakeRadius = (s, x, xi) => Math.sqrt((x + xi) / wakeSpeed(s, x, xi));
  Object.assign(M, { wakeSpeed, wakeRadius });
  D['rotor-momentum'] = {
    render(ctx, v) {
      const rho = 1.225 * Math.exp(-v.alt / 8500), Tn = v.mass * 9.81, R = v.R, A = PI * R * R, vH = vh(Tn, rho, R), x = v.vc / vH, xi = inducedRatio(x), vi = xi * vH, xa = autorotation(), wide = (ctx.host.clientWidth || 900) >= 560;
      const Pideal = Tn * (v.vc + vi), Ph = (Tn * vH) / v.fm, mode = x >= -0.05 ? 1 : x <= -2 ? -1 : 0;
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, mode === 1 ? T(tx`The air that passes through the rotor. It is drawn in from above, passes the disc at \(V_c+v_i\) and goes on speeding up to \(V_c+2v_i\), so the stream narrows below. The thrust is the momentum it is given each second, \(T=2\rho A v_i(V_c+v_i)\). Arrow lengths show the speed.`, tx`ローターを通り抜ける空気です。上から引き込まれ、\(V_c+v_i\) で円盤を通り、さらに \(V_c+2v_i\) まで加速するので、流れは下で細くなります。推力は、毎秒与えられる運動量 \(T=2\rho A v_i(V_c+v_i)\) です。矢印の長さは速さを表します。`)
        : mode === 0 ? T(tx`The rotor sinks at \(${fmt(-v.vc, 1)}\) m/s into the air it has just pushed down. The air goes round and round through the tips, no steady stream passes, and momentum theory has nothing to say. Schematic.`, tx`ローターは毎秒 \(${fmt(-v.vc, 1)}\) m で、自分が押し下げたばかりの空気の中へ沈んでいきます。空気は翼端のまわりをぐるぐる回り、定常的な流れは通り抜けず、運動量理論は成り立ちません。模式図です。`)
        : T(tx`In a fast descent the air comes up through the rotor. The disc slows it by \(v_i\), and by \(2v_i\) far above, so the stream widens; that lost momentum is the thrust, and the air drives the rotor round. Arrow lengths show the speed.`, tx`速い降下では、空気が下からローターを通り抜けます。円盤は流れを \(v_i\) だけ、ずっと上では \(2v_i\) だけ遅くするので、流れは広がります。失われた運動量が推力になり、空気がローターを回します。矢印の長さは速さを表します。`));
      const s = L.fig(c1, { x: [-2.05, 2.05], y: [-2.2, 1.75], equal: true, maxH: 430, axes: false, grid: false });
      // y is height above the disc in radii; the wake runs down in climb and hover, up in the windmill state
      if (mode) {
        const down = mode === 1, wid = (y) => wakeRadius(down ? -y : y, down ? x : -x, down ? xi : -xi), ys = L.seq(121, (i) => 1.75 - (3.95 * i) / 120), W = (y) => Math.min(6, wid(y));
        s.poly([...ys.map((y) => [W(y), y]), ...ys.slice().reverse().map((y) => [-W(y), y])], { fill: 'c1', fo: 0.1, c: 'c1', w: 0, layer: 'under' });
        for (const q of [-1, -0.8, -0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6, 0.8, 1]) s.line(ys.map((y) => [q * W(y), y]), { c: 'c1', w: Math.abs(q) === 1 ? 2 : 1, op: Math.abs(q) === 1 ? 1 : 0.4 });
        // arrows of the axial speed, at the same scale everywhere
        const sp = (y) => (down ? wakeSpeed(-y, x, xi) : -wakeSpeed(y, -x, -xi)), top = Math.max(Math.abs(x + 2 * xi), Math.abs(x), 1), K = 0.72 / top, arrow = (y, px) => { const u = sp(y) * K; if (Math.abs(u) > 0.09) for (const q of px) { const X = q * W(y); s.arrow([X, y + u / 2], [X, y - u / 2], { c: 'c2', w: 2.4 }); } else for (const q of px) s.dot(q * W(y), y, { c: 'c2', r: 2, layer: 'main' }); s.text(1.6, y, tx`\(${fmt(Math.abs(sp(y)) * vH, 1)}\ \mathrm{m/s}\)`, { small: true, c: 'c2', anchor: 'middle', dy: y === 0 ? -6 : 5 }); };
        arrow(1.3, [-0.5, 0, 0.5]); arrow(0, [-0.84, 0.84]); arrow(-1.7, [-0.5, 0, 0.5]);
      } else for (const q of [-1, 1]) for (let k = 0; k < 4; k++) { const r = 0.13 + 0.15 * k, up = 0.18 + 0.1 * k * (1 + x), P = L.sample(0, TAU, 60, (t) => [q * (1.02 + r * Math.cos(t) - 0.12 * k * Math.sin(t) * 0), up * 0.6 + r * 0.86 * Math.sin(t)]); s.poly(P, { c: 'c2', fill: 'c2', fo: 0.05, w: 1.5, op: 0.9 }); if (k === 3) { s.arrow(P[29], P[31], { c: 'c2', w: 1.5 }); s.arrow(q > 0 ? P[1] : P[1], q > 0 ? P[3] : P[3], { c: 'c2', w: 1.5 }); } }
      // the helicopter from the side, nose to the left, under its rotor
      { const pts = [[-0.62, -0.42], [-0.58, -0.3], [-0.46, -0.2], [-0.26, -0.145], [0.1, -0.135], [0.3, -0.2], [0.46, -0.27], [1.16, -0.27], [1.2, -0.12], [1.3, -0.12], [1.27, -0.34], [0.5, -0.4], [0.28, -0.52], [0, -0.58], [-0.36, -0.57], [-0.56, -0.5]], n = pts.length, q = []; for (let i = 0; i < n; i++) { const a = pts[(i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n], d = pts[(i + 2) % n], sharp = i >= 6 && i <= 10; for (let k = 0; k < 6; k++) { const t = k / 6; q.push(sharp ? [b[0] + (c[0] - b[0]) * t, b[1] + (c[1] - b[1]) * t] : [0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); } }
        s.poly(q, { c: 'ink', fill: 'plate', fo: 1, w: 1.6 }); s.poly(q, { c: 'ink', fill: 'muted', fo: 0.22, w: 1.6 }); s.poly([[-0.575, -0.36], [-0.5, -0.25], [-0.3, -0.185], [-0.24, -0.19], [-0.24, -0.36]], { c: 'ink', fill: 'c1', fo: 0.18, w: 1.1 }); s.poly([[-0.17, -0.19], [0.06, -0.185], [0.06, -0.36], [-0.17, -0.36]], { c: 'ink', fill: 'c1', fo: 0.18, w: 1.1 });
        s.line([[-0.5, -0.71], [-0.42, -0.72], [0.3, -0.72], [0.36, -0.7]], { c: 'ink', w: 2 }); for (const X of [-0.24, 0.14]) s.line([[X, -0.575], [X - 0.02, -0.72]], { c: 'ink', w: 1.5 }); s.line([[0, -0.13], [0, 0]], { c: 'ink', w: 4 }); s.line([[1.26, -0.38], [1.26, 0.02]], { c: 'ink', w: 1.4 }); s.rect(-1, -0.018, 2, 0.036, { c: 'ink', fill: 'ink', fo: 1, nostroke: true, rx: 2 }); s.rect(-0.05, -0.03, 0.1, 0.075, { c: 'ink', fill: 'ink', fo: 1, nostroke: true, rx: 2 }); }
      if (v.vc !== 0) { const X = -1.78, u = 0.55 * clamp(v.vc / 12, -1, 1); if (Math.abs(u) > 0.05) { s.arrow([X, -0.3 - u / 2], [X, -0.3 + u / 2], { c: 'hl', w: 4 }); s.text(X, -0.3 + Math.min(0, u) / 2, v.vc > 0 ? T('climb', '上昇') : T('descent', '降下'), { small: true, c: 'hl', anchor: 'middle', dy: 22 }); } }
      L.h('p', 'lab-cap', c2, T(tx`Induced velocity against climb rate, both in units of the hover value \(v_h=\sqrt{T/2\rho A}\). Momentum theory holds in climb and in fast descent; between them, in the vortex ring state, the flow recirculates and the curve is an empirical fit to flight test data. Ideal autorotation, \(V_c+v_i=0\), needs no power at all. Drag the gold point.`, tx`誘導速度を上昇率に対して描き、どちらもホバーの値 \(v_h=\sqrt{T/2\rho A}\) を単位とします。運動量理論は上昇中と速い降下中に成り立ちます。その間のボルテックスリング状態では流れが循環し、曲線は飛行試験データへの経験的な当てはめです。理想的なオートローテーション \(V_c+v_i=0\) では動力はまったく要りません。金色の点をドラッグしてください。`));
      const g = L.fig(c2, { x: [-3, 2], y: [0, 2.6], aspect: 3, maxH: wide ? s.H : 340, xlabel: T(tx`climb rate \(V_c/v_h\)`, tx`上昇率 \(V_c/v_h\)`), pad: PAD({ l: 38 }), ticksX: [-3, -2, -1, 0, 1, 2].map((q) => [q, String(q).replace('-', '−')]) }); yTitle(g, T(tx`induced velocity \(v_i/v_h\)`, tx`誘導速度 \(v_i/v_h\)`));
      g.area([[-2, 0], [-2, 2.6], [0, 2.6], [0, 0]], { c: 'c2', fo: 0.08 }); g.text(-1, 2.42, T('vortex ring state', 'ボルテックスリング状態'), { small: true, anchor: 'middle', c: 'c2', layer: 'main' }); g.text(1, 2.42, T('climb', '上昇'), { small: true, anchor: 'middle', c: 'c1', layer: 'main' }); g.text(-2.5, 2.42, T('windmill', '風車'), { small: true, anchor: 'middle', c: 'c1', layer: 'main' });
      g.line([[-2.25, 2.25], [0, 0]], { c: 'muted', w: 1.4, dash: '3 3' }); g.text(-0.42, 0.42, tx`\(v_i=-V_c\)`, { small: true, anchor: 'end', dx: -4, dy: 14, c: 'muted' });
      g.line(L.sample(0, 2, 100, (q) => [q, inducedRatio(q)]), { c: 'c1', w: 2.8 }); g.line(L.sample(-3, -2, 160, (q) => [-2 - (q + 2) ** 2 * (q < -2 ? 1 : 0), inducedRatio(-2 - (q + 2) ** 2)]), { c: 'c1', w: 2.8 }); g.line(L.sample(-2, 0, 100, (q) => [q, inducedRatio(q)]), { c: 'c2', w: 2.6, dash: '6 4' });
      g.dot(xa, inducedRatio(xa), { c: 'c4', r: 5.5 }); g.text(xa, inducedRatio(xa), T('zero power', '動力ゼロ'), { small: true, anchor: 'start', dx: 9, dy: 24, c: 'c4' });
      g.handle(clamp(x, -3, 2), inducedRatio(clamp(x, -3, 2)), { c: 'hl', axis: 'x', bounds: [-3, 2, 0, 2.6], label: T('climb rate', '上昇率'), onDrag: (q) => ctx.set('vc', clamp(Math.round(q * vH * 10) / 10, -30, 20)) });
      L.legend(ctx.host, [{ c: 'c1', label: T('momentum theory', '運動量理論') }, { c: 'c2', dash: true, label: T('empirical fit, vortex ring state', '経験的な当てはめ、ボルテックスリング状態') }, { kind: 'dot', c: 'c4', label: T(tx`ideal autorotation \(V_c+v_i=0\)`, tx`理想的なオートローテーション \(V_c+v_i=0\)`) }]);
      ctx.readout([
        { k: T(tx`disc loading \(T/A\)`, tx`円盤荷重 \(T/A\)`), v: tx`\(${fmt(Tn / A, 4)}\ \mathrm{N/m^2}\)` },
        { k: T(tx`hover induced velocity \(v_h=\sqrt{T/2\rho A}\)`, tx`ホバーの誘導速度 \(v_h=\sqrt{T/2\rho A}\)`), v: tx`\(${fmt(vH, 3)}\ \mathrm{m/s}\)`, tone: 'key' },
        { k: T(tx`hover power \(Tv_h/\mathrm{FM}\)`, tx`ホバーの動力 \(Tv_h/\mathrm{FM}\)`), v: tx`\(${fmt(Ph / 1000, 4)}\ \mathrm{kW}\)` },
        { k: T(tx`ideal power now \(T(V_c+v_i)\)`, tx`いまの理想動力 \(T(V_c+v_i)\)`), v: tx`\(${fmt(Pideal / 1000, 4)}\ \mathrm{kW}\)` },
        { k: T('ideal autorotation descent rate', '理想的なオートローテーションの降下率'), v: tx`\(${fmt(-xa * vH, 3)}\ \mathrm{m/s}\)` },
      ], T(tx`Hover power grows as \(T^{3/2}/\sqrt A\): a large, lightly loaded rotor is efficient, which is why helicopters have long blades, and why they burn far more fuel per kilogram lifted than an aircraft with wings.`, tx`ホバーの動力は \(T^{3/2}/\sqrt A\) に比例して増えます。大きく軽い荷重のローターは効率がよく、そのためヘリコプターのブレードは長いのです。またそのため、翼のある航空機より持ち上げる 1 kg あたりずっと多くの燃料を使います。`));
    },
  };
})();
