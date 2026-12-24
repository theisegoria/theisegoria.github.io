'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * Sonic brush: the shaft and head are a torsional oscillator (moment of inertia J on a torsion spring) driven by an
   * alternating electromagnetic torque. Steady-state amplitude
   *   theta0(f) = theta_res (f0^2 / Q0) / sqrt((f0^2 - f^2)^2 + (f f0 / Q)^2),
   * normalised so that the free brush driven at its natural frequency f0 swings theta_res. Pressing the bristles on the
   * teeth adds damping (Q falls) and a little stiffness (f0 rises).
   * Power lost in the oscillator: P = J w0 w^2 theta0^2 / (2 Q).
   * Charging: two coils with coupling k and quality factors Q1, Q2 can pass power with at best
   *   eta = x / (1 + sqrt(1 + x))^2,  x = k^2 Q1 Q2.
   */
  const F0 = 260, Q0 = 12, THRES = (6 * PI) / 180, RT = 0.011, J = 2e-7;         // Hz, -, rad, bristle-tip radius (m), kg m^2
  const qOf = (F) => Q0 / (1 + F / 1.5), f0Of = (F) => F0 * (1 + 0.02 * F);
  const amp = (f, F = 0, drive = 1) => { const f0 = f0Of(F), Q = qOf(F); return (drive * THRES * (F0 * F0 / Q0)) / Math.sqrt((f0 * f0 - f * f) ** 2 + ((f * f0) / Q) ** 2); };
  const phaseLag = (f, F = 0) => { const f0 = f0Of(F), Q = qOf(F); return Math.atan2((f * f0) / Q, f0 * f0 - f * f); };
  const tipAmp = (f, F, drive) => RT * amp(f, F, drive), tipSpeed = (f, F, drive) => TAU * f * tipAmp(f, F, drive);
  const lossPower = (f, F, drive) => { const w = TAU * f, w0 = TAU * f0Of(F), a = amp(f, F, drive); return (J * w0 * w * w * a * a) / (2 * qOf(F)); };
  const peakFreq = (F) => { const f0 = f0Of(F), Q = qOf(F); return f0 * Math.sqrt(Math.max(0, 1 - 1 / (2 * Q * Q))); };
  const coupling = (g) => 0.75 * Math.exp(-g / 5);
  const etaMax = (k, Q1, Q2 = Q1) => { const x = k * k * Q1 * Q2; return x / (1 + Math.sqrt(1 + x)) ** 2; };
  // The spring: a round steel bar has torsional stiffness G pi d^4 / (32 l). With G = 79.3 GPa, l = 24 mm and d = 1.13 mm, sqrt(stiffness / J) is the brush's 260 Hz.
  const BAR = { G: 79.3e9, l: 0.024, d: 1.133e-3 }, barStiff = (b = BAR) => (b.G * PI * b.d ** 4) / (32 * b.l), barFreq = (b = BAR) => Math.sqrt(barStiff(b) / J) / TAU;
  // Field of the sending coil: flux through a circle of radius r at height z from a loop of radius a (Maxwell's elliptic-integral formula, units of mu0),
  // averaged over the turns of a flat coil. Two such coils, 6 mm to 22 mm across and 1.5 mm thick, reproduce the coupling law above to within 0.025.
  const COIL = { ri: 0.003, ro: 0.011, h: 0.0015 };
  const loopFlux = (a, r, z) => { const m = (4 * a * r) / ((a + r) ** 2 + z * z), k = Math.sqrt(m); if (k < 1e-9) return 0; let A = 1, G = Math.sqrt(1 - m), s = m / 2, p = 0.5; for (let i = 0; i < 9; i++) { const n = (A + G) / 2, c = (A - G) / 2; G = Math.sqrt(A * G); A = n; p *= 2; s += p * c * c; } const K = PI / (2 * A), E = K * (1 - s); return Math.sqrt(a * r) * ((2 / k - k) * K - (2 / k) * E); };
  const TURNS = (() => { const o = []; for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) o.push([COIL.ri + ((i + 0.5) * (COIL.ro - COIL.ri)) / 5, ((j + 0.5) / 3 - 1) * COIL.h]); return o; })();
  const coilFlux = (r, z) => { let s = 0; for (const [a, za] of TURNS) s += loopFlux(a, r, Math.hypot(a - r, z - za) < 1e-6 ? 1.75e-4 : z - za); return s / TURNS.length; };
  const SELF = TURNS.reduce((s, [a, z]) => s + coilFlux(a, z), 0) / TURNS.length, coilK = (g) => TURNS.reduce((s, [a, z]) => s + coilFlux(a, z + COIL.h + g), 0) / TURNS.length / SELF;
  // contours of the flux at (j + 1/2)/N of the coil's own, as lists of [r, z] in mm with null between pieces; the field does not depend on the gap, so once is enough
  let FL = null; const fieldLines = (N) => { if (FL) return FL; const dr = 0.4, nr = 54, nz = 80, z0 = -11.6, V = []; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nr; i++) V.push(i ? coilFlux((i * dr) / 1000, (z0 + j * dr) / 1000) / SELF : 0);
    FL = L.seq(N, (n) => { const c = (n + 0.5) / N, E = new Map(), key = (a, b) => a + ',' + b, add = (p, q) => { for (const [a, b] of [[p, q], [q, p]]) { if (!E.has(a.k)) E.set(a.k, { p: a.p, to: [] }); E.get(a.k).to.push(b.k); } };
      for (let j = 0; j < nz; j++) for (let i = 0; i < nr; i++) { const I = [j * (nr + 1) + i, j * (nr + 1) + i + 1, (j + 1) * (nr + 1) + i + 1, (j + 1) * (nr + 1) + i], X = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], hit = []; for (let e = 0; e < 4; e++) { const a = I[e], b = I[(e + 1) % 4], va = V[a] - c, vb = V[b] - c; if (va < 0 === vb < 0) continue; const t = va / (va - vb), A = X[e], B = X[(e + 1) % 4]; hit.push({ k: key(Math.min(a, b), Math.max(a, b)), p: [(A[0] + (B[0] - A[0]) * t) * dr, z0 + (A[1] + (B[1] - A[1]) * t) * dr] }); } for (let q = 0; q + 1 < hit.length; q += 2) add(hit[q], hit[q + 1]); }
      const out = [], walk = (s) => { let k = s, prev = null; while (k && E.has(k)) { const e = E.get(k); out.push(e.p); E.delete(k); const nx = e.to.find((x) => E.has(x)); if (!nx && e.to.includes(s) && prev !== s) out.push(out[out.lastIndexOf(null) + 1]); prev = k; k = nx; } out.push(null); }; for (const [k, e] of [...E]) if (e.to.length === 1 && E.has(k)) walk(k); for (const k of [...E.keys()]) if (E.has(k)) walk(k); return out; }); return FL; };
  const BATT = 2.6;                                                              // watt-hours: one 700 mAh lithium-ion cell
  // brushing styles for comparison: [strokes per minute, tip travel per stroke in mm]
  const STYLES = [[300, 20], [8800, 2 * 6.5 * ((25 * PI) / 180)], [2 * F0 * 60, 2 * RT * 1000 * THRES]];
  const M = { F0, Q0, THRES, RT, J, qOf, f0Of, amp, phaseLag, tipAmp, tipSpeed, lossPower, peakFreq, coupling, etaMax, BATT, STYLES, BAR, barStiff, barFreq, COIL, loopFlux, coilK };
  (window.LabModels = window.LabModels || {})['electric-toothbrush'] = M;

  const deg = (r) => (r * 180) / PI;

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
  /* ================= 1. resonance: why it hums at one note ================= */
  D['brush-resonance'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const f = v.f, F = v.load, a = amp(f, F), a0 = amp(f, 0), lag = phaseLag(f, F), wide = (ctx.host.clientWidth || 900) >= 560, GAIN = 4;
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      // --- looking down the shaft: the coils, the magnet, the head and the tooth, at one scale (mm)
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Looking down the shaft. The coils on either side make an alternating field (orange arrow) that twists the magnet, red for its north half, and the head turns with it. The dashed lines mark how far its middle bristle swings, enlarged four times: really \(${fmt(deg(a), 1)}^\circ\) each way. ${F > 0 ? 'The bristles press on a tooth.' : 'The bristles swing free in air.'}`, tx`軸の方向から見た図です。両側のコイルが交流の磁場（橙の矢印）を作って磁石をねじり、ヘッドもいっしょに回ります。磁石の赤い側が N 極です。破線は中央の毛が振れる範囲で、4 倍に拡大しています。実際は片側 \(${fmt(deg(a), 1)}^\circ\) です。${F > 0 ? '毛先は歯に押し付けられています。' : '毛は空中で自由に振れています。'}`));
      const p = L.fig(c1, { x: [-14, 14], y: [-14.6, 8.6], equal: true, maxH: 400, axes: false, grid: false }), arc = (r, t0, t1, n = 40) => L.seq(n + 1, (i) => { const t = t0 + ((t1 - t0) * i) / n; return [r * Math.cos(t), r * Math.sin(t)]; });
      const y0 = -0.9, y1 = PI + 0.9; p.poly([...arc(12.2, y0, y1), ...arc(10.5, y1, y0)], { c: 'muted', fill: 'muted', fo: 0.28, w: 1.2 });
      for (const s of [-1, 1]) {
        const shoe = arc(4.8, -0.66, 0.66, 16).map(([x, y]) => [s * x, y]); p.poly([...shoe, [s * 5.7, 3.6], [s * 6.3, 2], [s * 10.6, 2], [s * 10.6, -2], [s * 6.3, -2], [s * 5.7, -3.6]], { c: 'muted', fill: 'muted', fo: 0.28, w: 1.2 });
        for (const q of [-1, 1]) for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) p.circle(s * (6.95 + 0.82 * i), q * (2.5 + 0.82 * j), 0.36, { c: 'c2', fill: 'c2', fo: 0.55, w: 0.8 });
      }
      if (F > 0) { const top = -10.75 + 0.28 * F, tooth = [[-12.4, -14.8], ...L.seq(61, (i) => { const x = -12.4 + (24.8 * i) / 60; return [x, top - 0.006 * x * x - 3.3 * (Math.abs(x) / 12.4) ** 5]; }), [12.4, -14.8]]; p.poly(tooth, { c: 'muted', fill: 'grid', fo: 0.9, w: 1.4 }); p.text(0, -13.4, T('tooth', '歯'), { small: true, c: 'muted', dy: 3, layer: 'main' }); }
      const top = F > 0 ? -10.75 + 0.28 * F : -99;
      for (const s of [-1, 1]) { const t = -PI / 2 + s * GAIN * a; p.line([[4.6 * Math.cos(t), 4.6 * Math.sin(t)], [12.6 * Math.cos(t), 12.6 * Math.sin(t)]], { c: 'c1', w: 1.2, dash: '4 4', op: 0.7 }); }
      p.text(0, 7.4, T('field of the coils', 'コイルの磁場'), { small: true, c: 'c2', dy: 2, layer: 'main' });
      const rot = (x, y, t) => [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t)];
      const scene = (th) => {
        p.clear('over'); const E = Math.sin(th), q = GAIN * a * Math.sin(th - lag), P = (x, y) => rot(x, y, q), pts = (A) => A.map(([x, y]) => P(x, y));
        if (Math.abs(E) > 0.06) p.arrow([-4.6 * E, 5.9], [4.6 * E, 5.9], { c: 'c2', w: 3.2, layer: 'over' }); else p.dot(0, 5.9, { c: 'c2', r: 2 });
        p.poly(pts(arc(4.35, PI, TAU)), { c: 'pos', fill: 'pos', fo: 0.75, w: 1.2, layer: 'over' }); p.poly(pts(arc(4.35, 0, PI)), { c: 'neg', fill: 'neg', fo: 0.75, w: 1.2, layer: 'over' });
        for (let k = -4; k <= 4; k++) for (const d of [-0.36, 0, 0.36]) { const x = k * 1.12 + d, tip = 10.6 - 0.35 * (k % 2 ? 1 : 0), A = L.seq(9, (i) => { const y = -2 - ((tip - 2) * i) / 8; return P(x, y); }); for (const u of A) if (u[1] < top) { const over = top - u[1]; u[1] = top + 0.02; u[0] += (x >= 0 ? 1 : -1) * 0.25 * over; } p.line(A, { c: 'c1', w: x === 0 ? 2.6 : 1.5, op: x === 0 ? 1 : 0.8, layer: 'over' }); }
        const e = [...arc(1.9, PI / 2, 1.5 * PI, 10).map(([x, y]) => [x - 3.5, y]), ...arc(1.9, -PI / 2, PI / 2, 10).map(([x, y]) => [x + 3.5, y])]; p.poly(pts(e), { c: 'c1', fill: 'plate', fo: 0.94, w: 1.8, layer: 'over' }); p.circle(0, 0, 1.5, { c: 'muted', fill: 'muted', fo: 0.35, w: 1.4, layer: 'over' });
        const u = ((th / TAU) % 2 + 2) % 2; st.d1?.setAttribute('cx', h.X(u).toFixed(1)); st.d1?.setAttribute('cy', h.Y(Math.sin(th)).toFixed(1)); st.d2?.setAttribute('cx', h.X(u).toFixed(1)); st.d2?.setAttribute('cy', h.Y((a / THRES) * Math.sin(th - lag)).toFixed(1));
      };
      // --- the resonance curve
      L.setText(L.h('p', 'lab-cap', c2), T(tx`How far the head swings each way against the frequency of the drive. The head and its shaft sit on a springy bar and have a note of their own, \(${F0}\) Hz; driven at that note, small pushes add up to a swing twelve times larger than the same pushes would give slowly. Pressing on the teeth (blue) damps the swing and moves the peak. Drag the gold point.`, tx`駆動の周波数に対する、ブラシヘッドの片側への振れ幅です。ヘッドとその軸はばね性のある棒に支えられ、固有の音の高さ、\(${F0}\) Hz をもっています。その高さで駆動すると、小さな押しが積み重なって、同じ押しをゆっくり加えたときの 12 倍の振れになります。歯に押し付けると（青）、振れは減衰し、山の位置が動きます。金色の点をドラッグしてください。`));
      const g = L.fig(c2, { x: [120, 420], y: [0, 6.6], aspect: 3, maxH: Math.max(300, p.H), xlabel: T('drive frequency (Hz)', '駆動周波数（Hz）'), pad: PAD({ l: 34 }), ticksX: [150, 200, 260, 300, 350, 400].map((q) => [q, String(q)]) }); yTitle(g, T('swing each way (degrees)', '片側の振れ幅（度）'));
      const free = L.sample(120, 420, 400, (x) => deg(amp(x, 0))), cur = L.sample(120, 420, 400, (x) => deg(amp(x, F))); if (F > 0) g.line(free, { c: 'muted', w: 1.8, dash: '5 4' }); g.area(cur, { c: 'c1', fo: 0.14, base: 0 }); g.line(cur, { c: 'c1', w: 2.8 });
      if (F > 0) g.text(272, 5.3, T('in air', '空中'), { small: true, c: 'muted', anchor: 'start', dx: 6 }); { const xp = peakFreq(F), xx = xp + (F > 0 ? 34 + 4 * F : 24), yy = deg(amp(xx, F)); g.text(xx, yy, F > 0 ? T(`pressed with ${fmt(F, 1)} N`, `${fmt(F, 1)} N で押し付け`) : T('in air', '空中'), { small: true, c: 'c1', anchor: 'start', dx: 8, dy: -8 }); }
      g.handle(f, deg(a), { c: 'hl', axis: 'x', bounds: [120, 420, 0, 7], label: T('drive frequency', '駆動周波数'), onDrag: (x) => ctx.set('f', clamp(Math.round(x), 120, 420)) });
      // --- two cycles of push and swing
      L.setText(L.h('p', 'lab-cap', ctx.host), T(tx`Two cycles of the push (orange) and of the head’s swing (blue), \(${fmt(2000 / f, 1)}\) ms in all, each as a fraction of its largest possible value. Below its own note the head follows the push; at its note it lags a quarter of a cycle, so the push is always with the motion and all of it goes into making up what friction takes; above, it lags half a cycle and the push fights the motion.`, tx`押し（橙）とヘッドの振れ（青）の 2 周期分、合わせて \(${fmt(2000 / f, 1)}\) ms です。どちらも、とりうる最大値に対する割合で描いています。固有の高さより低い周波数では、ヘッドは押しに従います。固有の高さでは 4 分の 1 周期遅れるので、押しは常に動きと同じ向きになり、そのすべてが摩擦で失われる分の補充に使われます。それより高い周波数では半周期遅れ、押しは動きに逆らいます。`));
      const h = L.fig(ctx.host, { x: [0, 2], y: [-1.18, 1.18], aspect: wide ? 0.3 : 0.62, minH: 200, maxH: 270, xlabel: T('time (cycles of the drive)', '時間（駆動の周期）'), pad: PAD({ l: 38, t: 14 }), ticksY: [[-1, '−1'], [0, '0'], [1, '1']], ticksX: [0, 0.5, 1, 1.5, 2].map((q) => [q, String(q)]) });
      h.line(L.sample(0, 2, 240, (t) => Math.sin(TAU * t)), { c: 'c2', w: 2 }); h.line(L.sample(0, 2, 240, (t) => (a / THRES) * Math.sin(TAU * t - lag)), { c: 'c1', w: 2.8 });
      { const tp = 0.25 + 0, ts = 0.25 + lag / TAU, y = -0.62; if (lag > 0.35) { h.line([[tp, Math.sin(PI / 2)], [tp, y]], { c: 'muted', w: 1, dash: '3 3' }); h.line([[ts, a / THRES], [ts, y]], { c: 'muted', w: 1, dash: '3 3' }); h.line([[tp, y], [ts, y]], { c: 'muted', w: 1.4 }); h.text((tp + ts) / 2, y, T(tx`lag \(${fmt(deg(lag), 0)}^\circ\)`, tx`遅れ \(${fmt(deg(lag), 0)}^\circ\)`), { small: true, c: 'muted', dy: 17, layer: 'main' }); } }
      const ring = (d) => { d.style.stroke = 'var(--lab-plate)'; d.style.strokeWidth = 1.4; return d; }; st.d1 = ring(h.dot(0, 0, { c: 'c2', r: 5 })); st.d2 = ring(h.dot(0, 0, { c: 'c1', r: 5 }));
      L.legend(ctx.host, [{ c: 'c2', label: T('push of the coils', 'コイルの押し') }, { c: 'c1', label: F > 0 ? T('head, pressed on the teeth', 'ヘッド（歯に押し付けたとき）') : T('head, in air', 'ヘッド（空中）') }, ...(F > 0 ? [{ c: 'muted', dash: true, label: T('head, in air', 'ヘッド（空中）') }] : [])]);
      st.anim = L.animator(ctx.host, (dt) => { st.th = (st.th ?? 0.62 * TAU) + (dt * TAU * f) / 390; scene(st.th); }, {});
      ctx.readout([
        { k: T('swing each way, in air and pressed', '片側の振れ幅：空中、押し付けたとき'), v: tx`\(${fmt(deg(a0), 1)}^\circ,\ ${fmt(deg(a), 1)}^\circ\)`, tone: 'key' },
        { k: T('bristle tip sweep, top speed', '毛先の振れ幅、最大の速さ'), v: tx`\(${fmt(2 * tipAmp(f, F) * 1000, 2)}\ \mathrm{mm},\ ${fmt(tipSpeed(f, F), 2)}\ \mathrm{m/s}\)` },
        { k: T('strokes per minute', '毎分のストローク数'), v: tx`\(${fmt(Math.round((2 * f * 60) / 100) * 100, 0)}\)` },
        { k: T('swing lags the drive by', '振れが駆動から遅れる角度'), v: tx`\(${fmt(deg(lag), 0)}^\circ\)` },
        { k: T('power turned to heat and sound in the head', 'ヘッドで熱と音に変わる電力'), v: tx`\(${fmt(lossPower(f, F) * 1000, 0)}\ \mathrm{mW}\)` },
      ], T('The handle’s electronics watch the swing and can tell how hard you are pressing from how much it has shrunk, which is how a pressure warning works with no separate sensor. The hum you hear is the drive frequency itself.', 'ハンドルの電子回路は振れを監視していて、振れがどれだけ小さくなったかから、押し付ける強さを知ることができます。専用のセンサーなしで押し付けすぎを警告できるのは、この仕組みによります。聞こえるうなり音は、駆動周波数そのものです。'));
    },
  };

  /* ================= 2. charging through a sealed case ================= */
  D['induction-charging'] = {
    render(ctx, v) {
      const g0 = v.gap, Q = v.q, k = coupling(g0), eta = etaMax(k, Q), pb = v.pb, pin = pb / eta, wide = (ctx.host.clientWidth || 900) >= 560;
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      // --- the two coils cut through their middle, with the field of the lower one: lines are contours of its flux, equal flux between neighbors
      const NL = 14;
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Two flat coils 22 mm across, cut through the middle, with the field lines of the stand’s coil at one instant. Each line stands for an equal share of its field. Only the green ones thread the handle’s coil and do any work: that share is the coupling, \(k=${fmt(k, 2)}\). Drag the gold point to lift the handle.`, tx`直径 22 mm の平らなコイル 2 つを真ん中で切った断面と、ある瞬間のスタンド側のコイルの磁力線です。線は 1 本ずつ、磁場の等しい分け前を表します。ハンドルのコイルを貫いて仕事をするのは緑の線だけで、その割合が結合 \(k=${fmt(k, 2)}\) です。金色の点をドラッグして、ハンドルを持ち上げてください。`));
      const p = L.fig(c1, { x: [-21, 21], y: [-11, 20], equal: true, maxH: 400, axes: false, grid: false }), fl = fieldLines(NL), wall = Math.min(1, 0.32 * g0), H = COIL.h * 1000, r0 = COIL.ri * 1000, r1 = COIL.ro * 1000;
      p.rect(-21, 0, 42, wall, { c: 'muted', fill: 'muted', fo: 0.22, nostroke: true, layer: 'under' }); p.rect(-21, g0 - wall, 42, wall, { c: 'muted', fill: 'muted', fo: 0.22, nostroke: true, layer: 'under' });
      fl.forEach((seg, j) => { const on = (j + 0.5) / NL < k; for (const s of [-1, 1]) p.line(seg.map((q) => q && [s * q[0], q[1]]), { c: on ? 'c3' : 'muted', w: on ? 1.9 : 1.2, op: on ? 1 : 0.75 }); });
      for (const [z, c] of [[-H, 'c2'], [g0, 'c1']]) for (const s of [-1, 1]) { p.rect(s > 0 ? r0 : -r1, z, r1 - r0, H, { c, fill: 'plate', fo: 1, w: 1.2 }); for (let i = 0; i < 11; i++) for (let j = 0; j < 2; j++) p.circle(s * (r0 + ((i + 0.5) * (r1 - r0)) / 11), z + ((j + 0.5) * H) / 2, 0.3, { c, fill: c, fo: 0.9, w: 0.5 }); }
      p.text(-20.4, -H, T('coil in the stand', 'スタンドのコイル'), { c: 'c2', small: true, anchor: 'start', dy: 18 }); p.text(-20.4, g0 + H, T('coil in the handle', 'ハンドルのコイル'), { c: 'c1', small: true, anchor: 'start', dy: -8 });
      p.line([[15.5, 0], [15.5, g0]], { c: 'ink', w: 1.2 }); p.text(15.5, g0 / 2, tx`\(${fmt(g0, 1)}\ \mathrm{mm}\)`, { small: true, anchor: 'start', dx: 12, dy: g0 < 3 ? 22 : 4 });
      p.handle(15.5, g0, { c: 'hl', axis: 'y', bounds: [15.5, 15.5, 1, 15], label: T('gap', 'すき間'), onDrag: (x, y) => ctx.set('gap', clamp(Math.round(y * 2) / 2, 1, 15)) });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The best efficiency two coils can reach against the gap between them. As the coils move apart the coupling (green) falls quickly and takes the efficiency (blue) with it. Better coils (dashed, three times the quality factor) lose less in their own resistance and tolerate a wider gap.`, tx`二つのコイルの間のすき間に対する、到達できる最高の効率です。コイルが離れると結合（緑）が急に下がり、効率（青）も下がります。より良いコイル（破線、品質係数が 3 倍）は、自分の抵抗で失う分が少なく、広いすき間にも耐えます。`));
      const a = L.fig(c2, { x: [0, 15], y: [0, 1], aspect: 3, maxH: Math.max(290, p.H), xlabel: T('gap between the coils (mm)', 'コイルの間のすき間（mm）'), pad: PAD({ l: 38 }) }); yTitle(a, T('best efficiency, and coupling', '最高の効率と結合'));
      a.line(L.sample(0, 15, 120, (x) => etaMax(coupling(x), 3 * Q)), { c: 'muted', w: 1.8, dash: '5 4' }); a.line(L.sample(0, 15, 120, (x) => coupling(x)), { c: 'c3', w: 2 });
      const cur = L.sample(0, 15, 120, (x) => etaMax(coupling(x), Q)); a.area(cur, { c: 'c1', fo: 0.14, base: 0 }); a.line(cur, { c: 'c1', w: 2.8 });
      a.handle(g0, eta, { c: 'hl', axis: 'x', bounds: [1, 15, 0, 1], label: T('gap', 'すき間'), onDrag: (x) => ctx.set('gap', clamp(Math.round(x * 2) / 2, 1, 15)) }); { const d = a.dot(g0, k, { c: 'c3', r: 4.5 }); d.style.stroke = 'var(--lab-plate)'; d.style.strokeWidth = 1.4; }
      // --- where the power goes
      L.setText(L.h('p', 'lab-cap', ctx.host), T(tx`Where the power from the wall goes while \(${fmt(pb, 1)}\) W reaches the battery. The single number that decides the split is \(k^2Q_1Q_2\), the coupling squared times the two quality factors.`, tx`電池に \(${fmt(pb, 1)}\) W が届いているとき、壁のコンセントからの電力がどこへ行くかを示します。この配分を決めるただ一つの数が \(k^2Q_1Q_2\)、すなわち結合の 2 乗に二つの品質係数を掛けたものです。`));
      const b = L.fig(ctx.host, { x: [0, Math.max(3, pin * 1.04)], y: [0, 1], aspect: 0.16, minH: 128, maxH: 140, xlabel: T('watts drawn from the wall', 'コンセントから引き込む電力（ワット）'), ticksY: [], pad: { l: 14, r: 14, t: 34, b: 44 } });
      b.rect(0, 0.12, pb, 0.76, { c: 'c3', fill: 'c3', fo: 0.8, nostroke: true }); b.rect(pb, 0.12, pin - pb, 0.76, { c: 'c2', fill: 'c2', fo: 0.75, nostroke: true });
      const near = b.X(pb) - b.X(0) < 170; b.text(0, 1, T(tx`battery \(${fmt(pb, 2)}\ \mathrm{W}\)`, tx`電池 \(${fmt(pb, 2)}\ \mathrm{W}\)`), { small: true, c: 'c3', anchor: 'start', dy: -9 }); b.text(near ? Math.max(3, pin * 1.04) : pb, 1, T(tx`heat in the two coils \(${fmt(pin - pb, 2)}\ \mathrm{W}\)`, tx`二つのコイルの熱 \(${fmt(pin - pb, 2)}\ \mathrm{W}\)`), { small: true, c: 'c2', anchor: near ? 'end' : 'start', dy: -9 });
      L.legend(ctx.host, [{ c: 'c1', label: T('best efficiency, these coils', '最高の効率、このコイル') }, { c: 'muted', dash: true, label: T('coils three times better', '3 倍良いコイル') }, { c: 'c3', label: T('coupling, and the field lines that make it', '結合と、それを生む磁力線') }]);
      ctx.readout([
        { k: T('coupling', '結合'), v: tx`\(k=${fmt(k, 2)}\)` },
        { k: T(tx`figure of merit \(k^2Q_1Q_2\)`, tx`性能指数 \(k^2Q_1Q_2\)`), v: tx`\(${fmt(k * k * Q * Q, 1)}\)` },
        { k: T('best efficiency', '最高の効率'), v: tx`\(${fmt(100 * eta, 0)}\,\%\)`, tone: eta > 0.6 ? 'good' : eta > 0.3 ? 'key' : 'warn' },
        { k: T('drawn from the wall, lost as heat', 'コンセントから引き込む電力、熱として失う電力'), v: tx`\(${fmt(pin, 2)},\ ${fmt(pin - pb, 2)}\ \mathrm{W}\)` },
        { k: T('time to fill a 2.6 Wh cell', '2.6 Wh のセルを満たす時間'), v: tx`\(${fmt(BATT / pb, 1)}\ \mathrm{h}\)` },
      ], T('A toothbrush charges this way because it lets the handle be sealed with no metal contacts to corrode in a wet bathroom. It is the same principle as a phone on a charging pad, where the coils are flat and held a few millimeters apart, and efficiency matters more.', '歯ブラシがこの方法で充電されるのは、ハンドルを密閉でき、湿った洗面所で腐食する金属の接点が要らないからです。充電パッドに置くスマートフォンと同じ原理です。スマートフォンではコイルが平らで、数ミリメートルの間隔に保たれ、効率がより重要になります。'));
    },
  };
  /* ================= 3. inside the handle (3D) ================= */
  // parts are given in millimeters from the table up; the wedge facing the reader is cut out of every shell
  const CUT0 = -0.62, CUT1 = 0.98, BR = -0.95;                              // wedge, and the side the bristles face: angles from -y towards +x
  function buildBrush(S, wide) {
    const root = new S.THREE.Group(), W = shop(S, root, 10), { TH, rr, poly, slab, rbox, turn, rod, tube, wire, loft, sector, curve, put } = W;
    const mt = {
      white: S.mat('#f3f4f5', { rough: 0.27, coat: 0.7 }), cut: S.mat('#c9795f', { rough: 0.6, coat: 0.1 }), grip: S.mat('#3d5a73', { rough: 0.72, coat: 0.08, coatRough: 0.6 }), gripCut: S.mat('#2b4256', { rough: 0.8, coat: 0 }), gray: S.mat('#c3c9cf', { rough: 0.5, coat: 0.25 }), rubber: S.mat('#202124', { rough: 0.82, coat: 0 }),
      steel: S.mat('#d3d7dc', { metal: 1, rough: 0.24, coat: 0.1 }), iron: S.mat('#7d838b', { metal: 0.8, rough: 0.46, coat: 0.05 }), ferrite: S.mat('#34353a', { rough: 0.75, coat: 0 }), copper: S.mat('#cf7a40', { metal: 0.9, rough: 0.3, coat: 0.3 }), copperIn: S.mat('#a65424', { metal: 0.5, rough: 0.45, coat: 0.2 }),
      brass: S.mat('#cba553', { metal: 0.95, rough: 0.32 }), nickel: S.mat('#dcdad2', { metal: 0.9, rough: 0.3 }), cell: S.mat('#2f6d8f', { rough: 0.32, coat: 0.6 }), pcb: S.mat('#1f6a48', { rough: 0.42, coat: 0.5 }), chip: S.mat('#1c1d20', { rough: 0.5, coat: 0.2 }), nylon: S.mat('#efece2', { rough: 0.5, coat: 0.2 }),
      north: S.mat('#b8402f', { rough: 0.34, coat: 0.5 }), south: S.mat('#2f5f9e', { rough: 0.34, coat: 0.5 }), red: S.mat('#b3261e', { rough: 0.4 }), black: S.mat('#222326', { rough: 0.45 }), led: S.mat('#7fe0b0', { glow: 0.5, rough: 0.4 }),
      bristle: S.mat('#eef3f6', { rough: 0.5, coat: 0.15 }), blue: S.mat('#5c9fcf', { rough: 0.5, coat: 0.15 }),
    };
    const at = (r, a, z = 0) => [r * Math.sin(a), -r * Math.cos(a), z];
    const helix = (r, z0, z1, d, n0) => { const n = n0 ?? Math.round((z1 - z0) / d), P = []; for (let i = 0; i <= n * 20; i++) { const t = i / (n * 20), a = t * n * TAU; P.push(at(r, a, z0 + d / 2 + (z1 - z0 - d) * t)); } return wire(P, d * 0.5, { n: n * 24, k: 6 }); };
    // --- the shell of the handle, whole or only up to zTop
    const outer = curve([[12.6, 14.6], [13.9, 18], [14.2, 40], [14.2, 110], [14.12, 137], [13.3, 151], [11.4, 164], [9.0, 174], [7.0, 179.5], [5.4, 182]], 60);
    const shell = (par, zTop = 999) => {
      const o = outer.filter((p) => p[1] < zTop), inn = o.filter((p) => p[1] > 33 && p[1] < 178).map(([r, z]) => [r - 1.7, z]).reverse(), top = zTop > 900 ? [[4.6, 182.6], [3.1, 182.6], [3.1, 180.8], [4.6, 178.6]] : [];
      sector([[5.7, 13.9], [11.6, 13.9], ...o, ...top, ...inn, [12.4, 15.8], [6.9, 15.8], [6.9, 31.2], [0.01, 31.2], [0.01, 29.9], [5.7, 29.9]], mt.white, mt.cut, CUT0, CUT1, { par, seg: 96, deg: 24 });
    };
    // --- the stand: base with a peg, the ferrite core and the sending coil inside the peg
    const stand = (par) => {
      sector([[0.01, 0.8], [23.5, 0.8], [25.4, 1.8], [26, 4], [25.9, 7], [24.8, 9.6], [22, 11.4], [14, 12.6], [6.2, 13.2], [5.2, 14.2], [5.2, 26.6], [4.9, 27.6], [4.1, 28.1], [0.01, 28.1], [0.01, 26.9], [3.95, 26.9], [3.95, 12], [21.4, 9.9], [23.6, 8.4], [24.3, 6.6], [24.3, 3.4], [23.2, 2.4], [0.01, 2.4]], mt.white, mt.cut, CUT0, CUT1, { par, seg: 96, deg: 28 });
      put(mt.rubber, turn([[17, 0], [21, 0], [21.4, 0.9], [16.6, 0.9], [17, 0]], 72), [0, 0, 0], undefined, par);
      put(mt.ferrite, turn([[0, 3], [6.4, 3], [6.4, 5], [2.15, 5.4], [2.15, 26], [0, 26]], 40), [0, 0, 0], undefined, par);
      put(mt.copperIn, tube(3.1, 2.2, 11, 40), [0, 0, 20], undefined, par); put(mt.copper, helix(3.35, 14.4, 25.6, 0.5), [0, 0, 0], undefined, par);
      put(mt.pcb, rbox(17, 11, 1.2, 0.8, 0.1), [12.6, 5.4, 4.2], [0, 0, 0.7], par); put(mt.chip, rbox(4.4, 4.4, 1.2, 0.3, 0.1), [11, 3.4, 5.3], [0, 0, 0.7], par); put(mt.black, rod(1.9, 4, 24, 0.3), [15.6, 9, 6.8], undefined, par); for (const s of [-1, 1]) put(mt.nickel, rbox(1.3, 2, 0.9, 0.15, 0.1), [13 + 2.6 * s, 4.2 + 2 * s, 5.2], [0, 0, 0.7], par);
      put(mt.white, tube(2.6, 1.7, 5, 28, 0.3), [0, 26.8, 5.4], [PI / 2, 0, 0], par);
      put(mt.white, wire([[0, 24, 5.4], [0, 31, 5.2], [-1, 42, 2.4], [-5, 60, 1.7], [-14, 82, 1.7], [-18, 110, 1.7]], 1.65, { n: 90, k: 12 }), [0, 0, 0], undefined, par);
    };
    // --- the receiving coil, wound on a bobbin round the recess for the peg
    const catcher = (par) => { for (const z of [16.25, 28.05]) sector([[6.95, z], [9.6, z], [9.6, z + 0.7], [6.95, z + 0.7]], mt.nylon, mt.nylon, CUT0, CUT1, { par, seg: 56 });
      const R = 0.31, turnOf = new TH.TorusGeometry(1, 1, 3, 3); void turnOf; for (let i = 0; i < 17; i++) for (let j = 0; j < 3; j++) { const r = 7.35 + j * 0.62, z = 17.35 + i * 0.65 + (j % 2) * 0.1; if (j === 2) put(mt.copper, new TH.TorusGeometry(r, R, 6, 52, TAU - (CUT1 - CUT0)).rotateZ(-PI / 2 + CUT1), [0, 0, z], undefined, par); for (const a of [CUT0, CUT1]) put(mt.copper, new TH.CylinderGeometry(R, R, 0.16, 10), at(r, a, z), [0, 0, a - PI / 2 + PI / 2], par); }
      sector([[7.0, 17], [8.55, 17], [8.55, 28], [7.0, 28]], mt.copperIn, mt.copperIn, CUT0 - 0.004, CUT1 + 0.004, { par, seg: 56 }); };
    // --- the drive, about the middle of its rotor: laminated iron with two coils, a magnet split into two poles, and the bar that is the spring
    const AX = 0.18, YZ = [0, PI / 2, PI / 2], drive = (par, spin, shaftTop, z = 0) => {
      const g = new TH.Group(); g.userData.still = true; g.rotation.z = AX; g.position.z = z; par.add(g); const s2 = new TH.Group(); s2.userData.still = true; s2.rotation.z = AX; s2.position.z = z; spin.add(s2);
      const H = 1.02, pole = (sx) => { const sh = [], a = 0.66; for (let i = 0; i <= 14; i++) { const t = -a + (2 * a * i) / 14; sh.push([4.75 * Math.cos(t), 4.75 * Math.sin(t)]); } sh.push([5.6, 4.0], [6.3, 2.0], [10.7, 2.0]); const y = []; for (let i = 0; i <= 16; i++) { const t = 0.19 + (1.32 * i) / 16; y.push([10.5 * Math.cos(t), 10.5 * Math.sin(t)]); } for (let i = 16; i >= 0; i--) { const t = (1.51 * i) / 16; y.push([12.2 * Math.cos(t), 12.2 * Math.sin(t)]); } sh.push(...y); for (let i = 1; i <= 5; i++) { const t = (-0.2 * i) / 5; sh.push([12.2 * Math.cos(t), 12.2 * Math.sin(t)]); } sh.push([10.7, -2.0], [6.3, -2.0], [5.6, -4.0]); return poly(sh.map(([x, q]) => [sx * x, q])); };
      for (const sx of [-1, 1]) {
        const lam = slab(pole(sx), 0.92, 0.09, 4); for (let i = 0; i < 18; i++) put(mt.iron, lam, [0, 0, -9.2 + i * H], undefined, g);      // each half of the frame: pole and a quarter of the yoke behind it
        const x0 = 6.7, nx = 6, dw = 0.46, ring = (o) => { const w = 2.2 + o, h = 9.6 + o, r = 0.5 + o, P = []; for (const [cx, cz, a0] of [[w - r, h - r, 0], [-(w - r), h - r, PI / 2], [-(w - r), -(h - r), PI], [w - r, -(h - r), 1.5 * PI]]) for (let i = 0; i <= 5; i++) { const t = a0 + (i / 5) * (PI / 2); P.push([cx + r * Math.cos(t), cz + r * Math.sin(t)]); } return P; };
        const blk = slab(poly(ring(1.75)), nx * dw, 0.2, 4); put(mt.copperIn, blk, [sx > 0 ? x0 : -x0 - nx * dw, 0, 0], YZ, g);
        for (let i = 0; i < nx; i++) put(mt.copper, wire(ring(1.9).map(([q, z]) => [sx * (x0 + dw * (i + 0.5)), q, z]), dw / 2, { closed: true, n: 60, k: 6 }), [0, 0, 0], undefined, g);
        for (const x of [x0 - 0.45, x0 + nx * dw]) put(mt.nylon, slab(rr(8.9, 23.6, 1.6), 0.45, 0.08, 6), [sx > 0 ? x : -x - 0.45, 0, 0], YZ, g);
      }
      // rotor: the magnet is magnetized across the coils' axis, north half towards the reader, so the coils' field twists it
      const half = (a, m) => sector([[1.5, -9.4], [4.2, -9.4], [4.4, -9.2], [4.4, 9.2], [4.2, 9.4], [1.5, 9.4]], m, m, a, a + PI, { par: s2, seg: 32 }); half(PI / 2, mt.north); half(-PI / 2, mt.south);
      for (const s of [-1, 1]) put(mt.steel, turn([[0, 0], [3.0, 0], [3.2, 0.2], [3.2, 1.0], [2.8, 1.3], [0, 1.3]], 40), [0, 0, s > 0 ? 9.4 : -10.7], undefined, s2);
      put(mt.nylon, rbox(0.5, 0.3, 17.5, 0.1, 0.1), [0, -4.36, 0], undefined, s2);                                                         // index line that shows the swing
      put(mt.steel, rod(1.7, shaftTop - 10, 28, 0.25), [0, 0, (shaftTop + 10) / 2], undefined, s2); put(mt.steel, turn([[0, -14.4], [1.5, -14.4], [1.9, -14], [1.9, -10.6], [0, -10.6]], 28), [0, 0, 0], undefined, s2);
      put(mt.steel, rod(0.567, 24.6, 16, 0.02), [0, 0, -26.4], undefined, g);                                                                // the torsion bar: 24 mm free length, 1.13 mm thick
      put(mt.gray, rbox(11.4, 9, 6.4, 1.2, 0.4), [0, 0, -41.4], undefined, g); put(mt.brass, turn([[0, 0], [2.4, 0], [2.4, 1.1], [1.9, 1.5], [0, 1.5]], 32), [0, 0, -38.3], undefined, g); for (const s of [-1, 1]) { put(mt.steel, turn([[0, 0], [1.5, 0], [1.5, 0.7], [1.1, 1.0], [0, 1.0]], 24), [3.7 * s, -4.5, -41.4], [PI / 2, 0, 0], g); }
      return g;
    };
    // --- neck and head, turning about the shaft; bristles face away from the reader's right
    const head = (par, z0 = 0) => {
      const g = new TH.Group(); g.userData.still = true; g.rotation.z = BR; par.add(g);
      const st = [[184.2, 5.2, 5.2, 0], [185, 5.7, 5.7, 0], [189, 5.6, 5.6, 0], [196, 5.0, 5.0, 0], [208, 4.0, 4.0, 0], [222, 3.2, 3.2, 0], [233, 2.95, 2.8, 0], [238, 3.4, 2.5, 0], [241.5, 4.5, 2.3, 0], [245, 5.3, 2.2, 0], [250, 5.7, 2.15, 0], [258, 5.7, 2.15, 0], [264, 5.4, 2.1, 0], [268.4, 4.4, 2.0, 0], [271, 2.8, 1.6, 0], [272.2, 0.9, 0.7, 0]];
      const fine = []; for (let i = 0; i + 1 < st.length; i++) { const a = st[Math.max(0, i - 1)], b = st[i], c = st[i + 1], d = st[Math.min(st.length - 1, i + 2)], n = 5; for (let k = 0; k < n; k++) { const t = k / n; fine.push(b.map((_, j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); } } fine.push(st.at(-1));
      const N = 40, rings = fine.filter((q) => q[0] >= z0).map(([z, a, b]) => Array.from({ length: N }, (_, j) => { const t = (j / N) * TAU, e = 0.9; return [a * Math.sign(Math.cos(t)) * Math.abs(Math.cos(t)) ** e, b * Math.sign(Math.sin(t)) * Math.abs(Math.sin(t)) ** e, z]; }));
      put(mt.white, loft(rings, 50), [0, 0, 0], undefined, g); if (z0 < 186) put(mt.blue, turn([[5.6, 186.4], [5.95, 186.7], [5.93, 188.6], [5.55, 188.9]], 56), [0, 0, 0], undefined, g);
      // tufts in an oval field; each is a bundle of fine filaments whose tips reach 11 mm from the axis
      const F = [[], []]; for (let r = 0; r < 9; r++) for (let c = -1.5; c <= 1.5; c++) { const z = 244.8 + r * 2.75, x = c * 2.35 + (r % 2 ? 0 : 0); if ((x / 4.6) ** 2 + ((z - 255.8) / 12.6) ** 2 > 1.06) continue; const edge = r === 0 || r === 8 || (r % 3 === 1 && Math.abs(c) < 1), len = r % 2 ? 11 : 10.4; for (let k = 0; k < 19; k++) { const q = Math.sqrt((k + 0.5) / 19) * 0.86, t = k * 2.39996; F[edge ? 1 : 0].push([x + q * Math.cos(t), z + q * Math.sin(t), len - 0.25 * (q / 0.86) ** 2, q * Math.cos(t) * 0.12]); } }
      const cyl = new TH.CylinderGeometry(0.155, 0.165, 1, 6), M4 = new TH.Matrix4(); [mt.bristle, mt.blue].forEach((m, i) => { const im = new TH.InstancedMesh(cyl, m, F[i].length); F[i].forEach(([x, z, l], k) => { const h = l - 1.9; im.setMatrixAt(k, M4.makeScale(1, h, 1).setPosition(x, 6 - (1.9 + h / 2), z - 255)); }); im.position.set(0, -6, 255); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; g.add(im); });
    };
    // ================= the whole brush, real proportions
    const X0 = wide ? -118 : -44, main = new TH.Group(); main.userData.still = true; main.position.x = X0; root.add(main); const mov = new TH.Group(); main.add(mov);
    stand(main); shell(main); catcher(main);
    sector([[14.15, 57], [14.7, 59.5], [14.9, 64], [14.9, 104], [14.7, 110], [14.05, 113], [14.0, 100], [14.1, 60]], mt.grip, mt.gripCut, CUT0, CUT1, { par: main, seg: 96 });
    { const g = new TH.Group(); g.userData.still = true; g.rotation.z = BR; main.add(g); put(mt.gray, slab(rr(8.6, 13, 4.3), 1.4, 0.5, 12), [0, -13.5, 128], [PI / 2, 0, 0], g); put(mt.white, new TH.TorusGeometry(1.7, 0.28, 8, 28).rotateX(PI / 2), [0, -14.95, 128], undefined, g); for (let k = 0; k < 3; k++) put(k < 2 ? mt.led : mt.gray, slab(rr(1.1, 3, 0.55), 0.5, 0.12, 6), [0, -13.9, 80 - 6 * k + 41 - 82 + 5], [PI / 2, 0, 0], g); }
    { const e = [2.6 * Math.sin(0.55), 2.6 * Math.cos(0.55)], cx = 2.4, cy = -1.2; void e;                                                 // the lithium-ion cell, 14 mm by 50 mm
      put(mt.cell, turn([[0, 34], [6.6, 34], [7, 34.5], [7, 81.6], [6.7, 82.4], [5.6, 82.6], [0, 82.6]], 56), [cx, cy, 0], undefined, main); put(mt.nylon, turn([[2.8, 82.6], [6.0, 82.6], [6.0, 82.9], [2.8, 82.9], [2.8, 82.6]], 40), [cx, cy, 0], undefined, main); put(mt.nickel, turn([[0, 82.6], [2.6, 82.6], [2.6, 83.5], [2.3, 83.9], [0, 83.9]], 32), [cx, cy, 0], undefined, main);
      put(mt.nickel, rbox(4, 14, 0.25, 0.3, 0.05), [cx - 2.6, cy + 3.8, 84.1], [0, 0, 0.75], main);
      put(mt.gray, turn([[0, 31.4], [11.9, 31.4], [11.9, 33.4], [0, 33.4]], 64), [0, 0, 0], undefined, main); }
    { const g = new TH.Group(); g.userData.still = true; g.rotation.z = -2.02; main.add(g);                                                                           // circuit board, standing beside the cell with its parts facing in
      put(mt.pcb, rbox(15.6, 1.2, 78, 0.4, 0.15), [0, -8.8, 73.4], undefined, g); const part = (m, w, h, t, x, z) => put(m, slab(rr(w, h, 0.25), t, 0.12, 3), [x, -8.2, z], [-PI / 2, 0, 0], g);
      part(mt.chip, 6.4, 6.4, 1.1, -2.6, 98); part(mt.chip, 4.2, 5, 1.2, 4, 104); part(mt.chip, 4.2, 5, 1.2, 4, 97); part(mt.copperIn, 5, 5, 2.4, 4, 76); part(mt.nickel, 5.4, 3, 1.6, -4, 72); for (let k = 0; k < 8; k++) { part(k % 3 ? mt.nylon : mt.chip, 1.1, 1.9, 0.7, -6 + (k % 4) * 2.2, 104 + Math.floor(k / 4) * 3.1); part(mt.brass, 1.2, 2.2, 0.5, -6.2 + k * 1.75, 110.7); part(mt.nickel, 1.1, 1.8, 0.7, -6 + (k % 4) * 2.2, 46 + Math.floor(k / 4) * 3.4); } }
    drive(main, mov, 88, 126);
    sector([[2.7, 0], [11.1, 0], [11.1, 2.6], [2.7, 2.6]], mt.gray, mt.gripCut, CUT0, CUT1, { par: main, at: [0, 0, 151] }); put(mt.brass, tube(3.6, 1.75, 5, 36, 0.3), [0, 0, 152.3], undefined, main);                       // upper bearing
    put(mt.rubber, turn([[1.6, 183.4], [2.4, 183.6], [3.0, 182.9], [2.6, 181.8], [3.5, 180.6], [2.7, 179.6], [3.7, 178.4], [4.4, 177.6], [4.2, 176.4], [1.8, 176.6]], 48), [0, 0, 0], undefined, main);                 // rubber seal
    head(mov);
    put(mt.red, wire([[-3.5, 9, 112], [-3, 10.6, 116], [-2, 11.2, 122], [-0.5, 11.4, 126]], 0.45, { n: 30, k: 6 }), [0, 0, 0], undefined, main);
    // ================= enlarged: the drive; the head and the charging coils
    const K1 = wide ? 2.7 : 2.5, big = new TH.Group(); big.userData.still = true; big.scale.setScalar(K1); big.position.set(wide ? -22 : 34, 0, wide ? 142 : 150); root.add(big); const mov2 = new TH.Group(); big.add(mov2); drive(big, mov2, 26);
    let mov3 = null; const K2 = 2.3, K3 = 1.9;
    if (wide) {
      const h = new TH.Group(); h.scale.setScalar(K2); h.position.set(92, 0, 180 - K2 * 236); root.add(h); mov3 = new TH.Group(); h.add(mov3); head(mov3, 236);
      const c = new TH.Group(); c.userData.still = true; c.scale.setScalar(K3); c.position.set(91, 0, 0); root.add(c); stand(c); shell(c, 46); catcher(c);
    }
    W.done(); root.scale.setScalar(0.1); S._floorZ = -0.01; S.add(root);
    return { root, movs: [mov, mov2, mov3].filter(Boolean), X0, K1, K2, K3, big: big.position.clone() };
  }
  D['toothbrush-cutaway'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, wide = (ctx.host.clientWidth || 900) >= 620; st.ctx = ctx;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host);
        st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame); st.cap2 = L.h('p', 'lab-cap', st.frame); st.g2 = L.h('div', '', st.frame); st.leg = L.h('div', '', st.frame);
      }
      const f = v.f, F = v.load, a = amp(f, F), sp = tipSpeed(f, F), sweep = 2 * tipAmp(f, F) * 1000, hard = F > 2.5; st.a = a; st.f = f;
      const mine = [2 * f * 60, sweep], styles = [STYLES[0], STYLES[1], mine], speed = (s) => (s[0] / 60) * s[1] / 1000, names = [T('by hand', '手で磨く'), T('rotating head', '回転式'), T('this brush', 'このブラシ')];
      L.setText(st.cap1, wide ? T(tx`A sonic toothbrush on its charging stand, cut open, with three parts enlarged beside it. In the middle is the drive: two coils on an iron frame, and between them a magnet on the shaft, red for its north half, with the blue south half behind. The coils’ field twists the magnet one way and then the other, and the thin steel bar below, 24 mm long and 1.1 mm thick, twists with it: that bar is the spring. The swing is slowed two hundred times and enlarged four times.`, tx`充電スタンドに立てた音波式歯ブラシの断面と、3 つの部分の拡大図です。中央が駆動部で、鉄の枠に巻いた 2 つのコイルの間に、軸に付いた磁石があります。手前の赤が N 極の側、奥の青が S 極の側です。コイルの磁場が磁石を交互に逆向きにねじり、下の細い鋼の棒（長さ 24 mm、太さ 1.1 mm）もいっしょにねじれます。この棒がばねです。振れは 200 分の 1 の速さにし、4 倍に拡大しています。`)
        : T(tx`A sonic toothbrush on its charging stand, cut open, with its drive enlarged on the right: two coils on an iron frame, and between them a magnet on the shaft, red for its north half, with the blue south half behind. The coils’ field twists the magnet to and fro against the thin steel bar below, which is the spring. The swing is slowed two hundred times and enlarged four times.`, tx`充電スタンドに立てた音波式歯ブラシの断面と、右に駆動部の拡大図です。鉄の枠に巻いた 2 つのコイルの間に、軸に付いた磁石があります。手前の赤が N 極の側、奥の青が S 極の側です。コイルの磁場が、ばねである下の細い鋼の棒に逆らって、磁石を交互にねじります。振れは 200 分の 1 の速さにし、4 倍に拡大しています。`));
      L.setText(st.cap2, T(tx`Average speed of the bristle tips over the teeth for three ways of brushing: strokes per second times the length of a stroke. A hand makes long slow strokes, a rotating head medium ones, and a sonic brush very short ones very often. Detuning the drive or pressing hard shrinks the stroke of this brush.`, tx`三つの磨き方について、毛先が歯の上を動く平均の速さです。毎秒のストローク数にストロークの長さを掛けたものです。手は長くゆっくりしたストロークを、回転式のヘッドは中くらいのストロークを、音波式のブラシはごく短いストロークを非常に多く行います。駆動の周波数がずれたり強く押し付けたりすると、このブラシのストロークは小さくなります。`));
      st.g2.replaceChildren();
      const top = 2, g = L.fig(st.g2, { x: [0, top], y: [0.45, 3.55], aspect: wide ? 0.27 : 0.62, maxH: 260, grid: true, xlabel: T('average tip speed (m/s)', '毛先の平均の速さ（m/s）'), ticksY: names.map((nm, i) => [3 - i, nm]), pad: { l: wide ? 104 : 92, r: 14, t: 12, b: 44 } });
      styles.forEach((s, i) => { const y = 3 - i, q = Math.min(top, speed(s)), me = i === 2; g.rect(0, y - 0.3, q, 0.6, { c: me ? 'c1' : 'muted', fill: me ? 'c1' : 'muted', fo: me ? 0.75 : 0.45, nostroke: true }); const n = fmt(Math.round(s[0] / 100) * 100, 0), t = `${speed(s).toFixed(2)} m/s`; g.text(q, y, wide ? T(`${t}: ${n} strokes a minute of ${fmt(s[1], 1)} mm`, `${t}：毎分 ${n} 回、1 回 ${fmt(s[1], 1)} mm`) : t, { small: true, anchor: 'start', dx: 8, dy: 4 }); });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', kind: 'fill', label: T('this brush at these settings', 'この設定でのこのブラシ') }, { c: 'muted', kind: 'fill', label: T('for comparison', '比較用') }]);
      ctx.readout([
        { k: T('swing each way, tip sweep', '片側の振れ幅、毛先の振れ幅'), v: tx`\(${fmt(deg(a), 1)}^\circ,\ ${fmt(sweep, 2)}\ \mathrm{mm}\)`, tone: 'key' },
        { k: T('strokes in a two-minute session', '2 分間のストローク数'), v: tx`\(${fmt(Math.round((4 * f * 60) / 1000) * 1000, 0)}\)` },
        { k: T('fastest the tips move', '毛先の最大の速さ'), v: tx`\(${fmt(sp, 2)}\ \mathrm{m/s}\)` },
        { k: T('pressure', '押し付ける力'), v: hard ? T('too hard: the handle warns', '強すぎ：ハンドルが警告') : T('fine', '適正'), tone: hard ? 'warn' : 'good' },
        { k: T('sessions per charge at 1.5 W', '1.5 W として 1 回の充電で使える回数'), v: tx`\(${fmt(BATT / (1.5 * (2 / 60)), 0)}\)` },
      ], T('What cleans is bristle tips moving across the tooth, whichever way that is achieved. The brush is designed to work with almost no pressure, and pressing harder reduces its motion; a hand, by contrast, tends to scrub harder and wear the gums.', '汚れを落とすのは、どの方法で実現するにせよ、歯の表面を動く毛先です。このブラシは、ほとんど押し付けずに働くように設計されていて、強く押すと動きが小さくなります。これに対して手で磨くと、強くこすりがちで、歯ぐきを傷めることがあります。'));
      L.view3d(ctx, v, {
        host: st.v3, aspect: wide ? 0.78 : 1.42, maxH: 720, maxPolar: 1.56, camera: wide ? [9, -76, 34] : [6.5, -78, 34], target: wide ? [-0.6, 0, 13.2] : [-0.2, 0, 13.6], fov: wide ? 21.6 : 22.4, scale: 14,
        label: T('3D cutaway of an electric toothbrush on its charger. Drag to rotate.', '充電器に立てた電動歯ブラシの 3D 断面。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; const b = (st.br = buildBrush(S, wide)); st.t = st.t ?? 0.196;
          const X = b.X0 / 10, B = b.big, k = b.K1 / 10, inside = [], tag = (en, jp, p, to, o = {}) => { const it = S.label(T(en, jp), p, { small: true, to, ...o }); inside.push([it, to]); return it; }, L1 = { align: 'end' };
          const main = (en, jp, p, to, o) => tag(en, jp, [X + p[0], p[1], p[2]], [X + to[0], to[1], to[2]], o), dr = (en, jp, p, to, o) => tag(en, jp, [B.x / 10 + p[0], p[1], B.z / 10 + p[2]], [B.x / 10 + k * to[0], k * to[1], B.z / 10 + k * to[2]], o);
          if (wide) {
            main('rubber seal', 'ゴムの封止', [-2.3, 0, 19.6], [-0.2, -0.3, 18.1], L1); main('lithium-ion cell', 'リチウムイオンセル', [-2.4, 0, 6.6], [-0.1, -0.7, 6.2], L1); main('circuit board', '基板', [-2.4, 0, 9.6], [-0.42, 0.1, 9.9], L1); main('drive', '駆動部', [-2.4, 0, 14.2], [-0.3, -0.35, 13.2], L1);
            dr('shaft', '軸', [2.6, 0, 7.6], [1.7, 0, 22]); dr('coil', 'コイル', [4.2, 0, 2.8], [8, -4.3, 6]); dr('iron frame', '鉄の枠', [4.2, 0, -3.4], [11.5, -2.2, -8]); dr('magnet', '磁石', [-4.2, 0, 4.4], [-1.6, -4.1, 5], L1); dr('steel bar, the spring', '鋼の棒（ばね）', [2.8, 0, -7.2], [0.5, -0.2, -26]);
            S.label(T('bristles', '毛'), [5.6, -1, 27.4], { small: true, align: 'end', to: [7.4, -1.6, 25.2] });
            for (const [s, x, z] of [[`× ${b.K1}`, B.x / 10, 0.9], [`× ${b.K2}`, 9.3, 17.0], [`× ${b.K3}`, 15.1, 0.9]]) S.label(s, [x, -1, z], { small: true, align: 'middle', c: 'muted' });
            tag('receiving coil, in the handle', '受ける側のコイル（ハンドル）', [10.6, 0, 12.4], [10.35, -0.9, 5.3], { align: 'middle' }); tag('sending coil, in the stand', '送る側のコイル（スタンド）', [5.0, -3, 10.4], [9.12, -0.66, 4.2], { align: 'middle' });
          } else {
            main('cell', 'セル', [-1.7, 0, 5.0], [-0.1, -0.7, 5.6], L1); main('drive', '駆動部', [-1.7, 0, 15.4], [-0.3, -0.35, 13.2], L1); dr('coil', 'コイル', [1.4, 0, 6.4], [8, -4.3, 8]); dr('magnet', '磁石', [-1.6, 0, 6.4], [-1.6, -4.1, 5], L1); dr('steel bar', '鋼の棒', [0.8, 0, -13.4], [0.4, -0.3, -31]);
          }
          const back = (x, w, z0, z1) => [x - w, 1.5, z0, x + w, 1.7, z1]; veil(S, inside, [back(X, 1.6, 0, 18), back(B.x / 10, 3.4, B.z / 10 - 11, B.z / 10 + 7), ...(wide ? [back(9.1, 5, 0, 9)] : [])]);
          const draw = () => { const q = 4 * st.a * Math.sin(st.t); for (const m of b.movs) m.rotation.z = q; };
          st.draw = draw; draw();
          S.animate((dt) => { if (S.reduced()) return false; st.t += (Math.min(0.05, dt || 0.016) * TAU * st.f) / 200; draw(); return true; });
        },
        update(S) { st.draw(); S.invalidate(); },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const f2 = L.fig(st.v3, { x: [-60, 60], y: [-5, 275], equal: true, maxH: 460, axes: false, grid: false });
          f2.rect(-24, 0, 48, 12, { c: 'ink', fill: 'grid', fo: 0.5 }); f2.rect(-14.2, 14.5, 28.4, 136, { c: 'ink', fill: 'grid', fo: 0.4, rx: 6 }); f2.rect(-5.5, 30, 14, 52, { c: 'c3', fill: 'c3', fo: 0.5 }); f2.rect(-3.4, 182, 6.8, 84, { c: 'ink', fill: 'grid', fo: 0.4 }); f2.rect(3.4, 240, 10, 24, { c: 'c1', fill: 'c1', fo: 0.5 });
        },
      });
    },
  };
})();
