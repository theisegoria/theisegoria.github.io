'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * Force on the stem against travel x (0 to 4 mm), in centinewtons (1 cN is about 1 gram-force):
   *   spring: F0 + k x, with F0 and k scaled from the force wanted at the 2 mm actuation point (30 + 7.5 x for 45 cN);
   *   tactile bump: a leg on the stem rides over a bent metal leaf, adding force before the actuation point and removing
   *   a little just after; clicky switches have a sharper bump that collapses suddenly;
   *   friction of 3 cN opposes motion, so the release curve lies below the press curve.
   * Work per keystroke is the area under the press curve; 1 cN mm = 0.01 mJ.
   * Contact bounce: the moving contact lands, rebounds and lands again; each open interval is e times the last, so the
   * contact settles after T0 / (1 - e). A debouncer either reports the first edge and ignores further edges for N ms
   * (eager) or waits until the signal has been steady for N ms (deferred).
   * Matrix ghosting: without diodes, a pressed key joins its row wire to its column wire; any key whose row and column
   * are joined through other pressed keys also reads as pressed.
   */
  const TYPES = ['linear', 'tactile', 'clicky'], FRIC = 3, XMAX = 4;
  const spring = (x, fa = 45) => (fa / 45) * (30 + 7.5 * x);
  const bump = (x, type, xa = 2) => { const u = x - (xa - 2); if (type === 0) return 0; if (type === 1) return 18 * (Math.exp(-(((u - 1.25) / 0.38) ** 2)) - 0.3 * Math.exp(-(((u - 1.95) / 0.22) ** 2))); return u < 1.85 ? 22 * Math.exp(-(((u - 1.5) / 0.42) ** 2)) : 22 * Math.exp(-(((1.85 - 1.5) / 0.42) ** 2)) * Math.exp(-(u - 1.85) / 0.05) - 2 * Math.exp(-(((u - 2.0) / 0.18) ** 2)); };
  const fPress = (x, type, fa = 45, xa = 2) => spring(x, fa) + bump(x, type, xa) + FRIC;
  const fRelease = (x, type, fa = 45, xa = 2) => spring(x, fa) + (type === 2 ? 0.25 : 0.7) * bump(x + 0.25, type === 2 ? 1 : type, xa) - FRIC;
  function work(type, fa = 45, xa = 2) { let wp = 0, wr = 0; const N = 800; for (let i = 0; i < N; i++) { const x = ((i + 0.5) / N) * XMAX; wp += fPress(x, type, fa, xa) * (XMAX / N); wr += fRelease(x, type, fa, xa) * (XMAX / N); } return { press: wp * 0.01, back: wr * 0.01, lost: (wp - wr) * 0.01 }; }
  function peakBefore(type, fa = 45, xa = 2) { let m = 0, xm = 0; for (let x = 0; x <= xa; x += 0.005) { const f = fPress(x, type, fa, xa); if (f > m) { m = f; xm = x; } } return { f: m, x: xm }; }
  // bounce: returns the edge times (ms) of the raw contact after first touch at t = 0: closed, open, closed, ...
  function bounceEdges(T0, e, tmax = 40) { const ed = [0]; let t = 0.6, gap = T0, closed = 0.6; for (let k = 0; k < 40 && gap > 0.02; k++) { ed.push(t); t += gap; if (t > tmax) break; ed.push(t); closed = Math.max(0.05, closed * 0.9); t += closed + 0.05; gap *= e; } return ed; }
  const rawAt = (ed, t) => { let n = 0; for (const q of ed) if (t >= q) n++; return n % 2 === 1; };
  const settleTime = (ed) => ed[ed.length - 1];
  function debounce(ed, N, scanHz, mode, tmax = 60) {
    const dt = 1000 / scanHz, ev = []; let state = false, lock = -Infinity, last = false, since = 0, first = null;
    for (let t = dt * 0.37; t <= tmax; t += dt) {
      const r = rawAt(ed, t);
      if (mode === 0) { if (r !== state && t - lock >= N) { state = r; lock = t; ev.push([t, state]); } }
      else { if (r !== last) { last = r; since = t; } if (r !== state && t - since >= N) { state = r; ev.push([t, state]); } }
      if (first === null && state) first = t;
    }
    return { ev, first, presses: ev.filter((q) => q[1]).length, dt };
  }
  // matrix: rows x cols, pressed = array of [r, c]
  function matrixRead(rows, cols, pressed, diodes) {
    const key = (r, c) => r * cols + c, real = new Set(pressed.map(([r, c]) => key(r, c)));
    if (diodes) return { real, read: new Set(real), ghosts: [] };
    const par = Array.from({ length: rows + cols }, (_, i) => i), find = (i) => (par[i] === i ? i : (par[i] = find(par[i])));
    for (const [r, c] of pressed) par[find(r)] = find(rows + c);
    const read = new Set(), ghosts = [], used = new Set(pressed.map(([r]) => r)), usedC = new Set(pressed.map(([, c]) => c));
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (used.has(r) && usedC.has(c) && find(r) === find(rows + c)) { read.add(key(r, c)); if (!real.has(key(r, c))) ghosts.push([r, c]); }
    return { real, read, ghosts };
  }
  const matrixPins = (n) => { const r = Math.ceil(Math.sqrt(n) - 1e-9); return r + Math.ceil(n / r - 1e-9); };
  const charliePins = (n) => Math.ceil((1 + Math.sqrt(1 + 4 * n)) / 2 - 1e-9);
  const M = { matrixPins, charliePins, TYPES, FRIC, XMAX, spring, bump, fPress, fRelease, work, peakBefore, bounceEdges, rawAt, settleTime, debounce, matrixRead };
  (window.LabModels = window.LabModels || {})['keyboard-switches'] = M;

  const TNAME = [['linear', 'リニア'], ['tactile', 'タクタイル'], ['clicky', 'クリッキー']], STEMCOL = ['#c8372d', '#7a5236', '#2f63c9'];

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
  /* ================= 1. the switch and its force curve (3D) ================= */
  // The leaf rests against the fixed contact by its own spring. Two legs on the stem ride on the leaf and push it `lift` mm outward at the height of the legs;
  // the lift falls to nothing as the stem reaches the actuation point. A tactile leg has a bulge just before that.
  const LIFT = 0.75, lift = (x, type, xa) => { const u = x - (xa - 2), s = clamp((2 - u) / 0.75, 0, 1), e = s * s * (3 - 2 * s); return e * (LIFT + (type === 0 ? 0 : 0.42) * Math.exp(-(((u - 1.32) / 0.36) ** 2))); };
  // a clicky stem carries its legs on a loose sleeve, 1 mm of play below the stem: the leaf holds the sleeve back until the stem pushes it over, and it jumps down onto the floor
  const DROP = 3.05, sleeve = (x, xa) => { const u = x - (xa - 2), o = xa - 2; return Math.max(0, u < 0.7 ? x : u < 1.7 ? 0.7 + o : u < 1.85 ? x - 1 : u < 2 ? 0.85 + o + ((u - 1.85) / 0.15) * 1.15 : u < 2.06 ? xa + ((u - 2) / 0.06) * (DROP - xa) : DROP); };
  const legAt = (x, type, xa) => (type === 2 ? sleeve(x, xa) : x);
  Object.assign(M, { LIFT, DROP, lift, sleeve });
  function buildSwitch(S) {
    // parts in millimeters, the top of the circuit board at z = 0; everything but the moving parts and the contacts is cut off at y = C
    const root = new S.THREE.Group(), W = shop(S, root, 10), { TH, poly, slab, rbox, rod, tube, turn, crease, put } = W, C = -2.7, XZ = [PI / 2, 0, 0];
    const mt = {
      cap: S.mat('#e9e3d5', { rough: 0.55, coat: 0.12, coatRough: 0.5 }), capCut: S.mat('#c2b69c', { rough: 0.8, coat: 0 }), top: S.mat('#dde2e6', { rough: 0.38, coat: 0.35 }), topCut: S.mat('#9fabb5', { rough: 0.8, coat: 0 }), base: S.mat('#3d444c', { rough: 0.48, coat: 0.3 }), baseCut: S.mat('#76828d', { rough: 0.8, coat: 0 }), dark: S.mat('#17191c', { rough: 0.8, coat: 0 }),
      plate: S.mat('#c1c6cc', { metal: 0.9, rough: 0.36, coat: 0.1 }), plateCut: S.mat('#8d949c', { metal: 0.6, rough: 0.6, coat: 0 }), pcb: S.mat('#1f6a48', { rough: 0.42, coat: 0.5 }), pcbCut: S.mat('#b8b083', { rough: 0.85, coat: 0 }), pad: S.mat('#d8b65a', { metal: 0.9, rough: 0.3 }), tin: S.mat('#c9ccd0', { metal: 0.9, rough: 0.35 }),
      gold: S.mat('#d9ab3f', { metal: 1, rough: 0.24, coat: 0.1 }), brass: S.mat('#c99a45', { metal: 0.95, rough: 0.34 }), steel: S.mat('#d9dde1', { metal: 1, rough: 0.2, coat: 0.1 }), stem: S.mat(STEMCOL[0], { rough: 0.36, coat: 0.4 }), white: S.mat('#f2f0ea', { rough: 0.45, coat: 0.25 }),
    };
    // a section in the x, z plane given depth from y0 back to y1, with its cut face in a color of its own
    const thru = (pts, y1, mat, cut, y0 = C, par = root, bev = 0.05) => { put(mat, slab(poly(pts), y1 - y0, bev, 8), [0, y1, 0], XZ, par); if (cut) put(cut, new TH.ShapeGeometry(poly(pts), 8), [0, y0 - 0.006, 0], XZ, par); }, mir = (p) => [...p, ...p.slice().reverse().map(([x, z]) => [-x, z])];
    // --- circuit board and mounting plate
    thru([[-12.6, -1.6], [12.6, -1.6], [12.6, 0], [-12.6, 0]], 12, mt.pcb, mt.pcbCut, C, root, 0.08);
    for (const s of [-1, 1]) thru([[s * 7.02, 3.5], [s * 12.6, 3.5], [s * 12.6, 5], [s * 7.02, 5]], 12, mt.plate, mt.plateCut, C, root, 0.08); put(mt.plate, rbox(14.2, 5, 1.5, 0.05, 0.08), [0, 9.5, 4.25]);
    for (const [x, y] of [[-10.4, 4], [-10.4, 6.4], [10.2, 3], [10.2, 5.4]]) put(mt.pad, rbox(1.1, 1.5, 0.12, 0.1, 0.03), [x, y, 0.05]);
    // --- lower housing: floor with a locating post and a bore for the stem, side walls with their flange, back wall
    thru([[-6.6, 0], [6.6, 0], [6.95, 3.4], [6.95, 5.02], [7.75, 5.02], [7.75, 5.9], [5.7, 5.9], [5.7, 2.15], [2.95, 2.15], [2.95, 1.2], [-5.9, 1.2], [-5.9, 5.9], [-7.75, 5.9], [-7.75, 5.02], [-6.95, 5.02], [-6.95, 3.4]], 2.7, mt.base, mt.baseCut);
    thru(mir([[6.6, 0], [6.95, 3.4], [6.95, 5.02], [7.75, 5.02], [7.75, 5.9], [5.7, 5.9], [5.7, 1.2]]), 5.9, mt.base, null, 2.65); thru(mir([[6.6, 0], [6.95, 3.4], [6.95, 5.02], [7.75, 5.02], [7.75, 5.9]]), 7.2, mt.base, null, 5.85);
    put(mt.base, rod(2.0, 3.1, 40, 0.25), [0, 0, -1.55]); put(mt.dark, turn([[0, 1.2], [1.3, 1.2], [1.3, 1.215], [0, 1.215]], 36));
    // --- upper housing: tapered, with an opening for the stem
    for (const s of [-1, 1]) thru([[7.7, 5.95], [7.45, 7.2], [6.1, 10.7], [5.7, 11.35], [5.1, 11.6], [3.85, 11.6], [3.85, 10.5], [4.75, 10.4], [6.45, 6.3], [6.45, 5.95]].map(([x, z]) => [s * x, z]), 5.9, mt.top, mt.topCut);
    thru(mir([[7.7, 5.95], [7.45, 7.2], [6.1, 10.7], [5.7, 11.35], [5.1, 11.6]]), 7.0, mt.top, null, 5.85); thru(mir([[4.2, 10.5], [4.2, 11.6]]), 5.9, mt.top, null, 3.3);
    // --- the fixed contact: a strip nearer the stem, with its contact point facing out and a pin through the board
    put(mt.brass, rbox(0.2, 1.5, 5.4, 0.06, 0.04), [-3.95, 0, 3.9]); put(mt.gold, new TH.SphereGeometry(0.34, 24, 16), [-4.05, 0, 4.4]); put(mt.brass, rbox(0.2, 1.1, 5.2, 0.05, 0.04), [-3.95, -0.6, -0.9]);
    // --- the sprung leaf, hinged at its foot: a blade with a contact point in the middle and two prongs bent in to meet the legs, whose tips reach x = -3.6 when closed
    const leaf = new TH.Group(); leaf.position.set(-4.95, 0, 1.3); root.add(leaf); const px = 1.35;
    put(mt.gold, rbox(0.16, 4.9, 2.6, 0.08, 0.03), [0, 0, 1.2], undefined, leaf); put(mt.gold, rbox(0.16, 1.5, 1.6, 0.08, 0.03), [0, 0, 3.0], undefined, leaf); put(mt.gold, new TH.SphereGeometry(0.4, 24, 16).scale(0.8, 1, 1), [0.24, 0, 3.1], undefined, leaf);
    { const cv = new TH.CatmullRomCurve3([[0, 0.6], [0, 3.6], [0.05, 4.1], [0.45, 4.45], [px - 0.35, 4.62], [px - 0.08, 4.75], [px, 4.95], [px - 0.1, 5.18], [px - 0.4, 5.3]].map(([x, z]) => new TH.Vector3(x, z, 0)), false, 'centripetal').getPoints(48), A = [], B = [];
      cv.forEach((p, i) => { const a = cv[Math.max(0, i - 1)], b = cv[Math.min(cv.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y), nx = -(b.y - a.y) / l, ny = (b.x - a.x) / l; A.push([p.x, p.y]); B.push([p.x + 0.16 * nx, p.y + 0.16 * ny]); });
      for (const y of [-1.25, 2.45]) put(mt.gold, slab(poly([...A, ...B.reverse()]), 1.2, 0.03, 4), [0, y, 0], XZ, leaf); }
    put(mt.brass, rbox(0.2, 1.1, 5.4, 0.05, 0.04), [-4.95, 1.4, -0.9]); put(mt.base, rbox(1.2, 5.2, 0.7, 0.1, 0.05), [-5.2, 0, 1.5]);
    // --- stem: slider with a pocket for the spring, guide pole, and the cross that holds the keycap
    const stem = new TH.Group(); root.add(stem);
    thru([[-3.1, 6.2], [-2.6, 6.2], [-2.6, 8.9], [2.6, 8.9], [2.6, 6.2], [3.6, 6.2], [3.6, 11.2], [3.2, 11.55], [-2.8, 11.55], [-3.1, 11.2]], 2.7, mt.stem, null, -2.65, stem, 0.12); put(mt.stem, rbox(6.4, 0.5, 5.2, 0.1, 0.08), [0.2, 2.75, 8.8], undefined, stem);
    put(mt.stem, turn([[0, 1.4], [0.6, 1.4], [0.95, 1.8], [0.95, 9], [0, 9]], 36), [0, 0, 0], undefined, stem);
    { const a = 2.02, b = 0.62, r = 0.12; put(mt.stem, slab(poly([[a - r, -b], [a, -b + r], [a, b - r], [a - r, b], [b, b], [b, a - r], [b - r, a], [-b + r, a], [-b, a - r], [-b, b], [-a + r, b], [-a, b - r], [-a, -b + r], [-a + r, -b], [-b, -b], [-b, -a + r], [-b + r, -a], [b - r, -a], [b, -a + r], [b, -b]]), 3.75, 0.14, 4), [0, 0, 11.5], undefined, stem); }
    // --- keycap: hollow, with a dished top and the socket that grips the cross, cut like the housing
    const cap = new TH.Group(); cap.userData.still = true; stem.add(cap);
    { const zb = 10.45, zt = 19.0, dish = (x, y) => 0.021 * (x * x + (y - 0.4) ** 2) - 0.75;
      // half outline of a rounded square of half width hx, hy: from the cut plane on the right, round the back, to the cut plane on the left
      const half = (hx, hy, r, oy, z) => { const P = []; for (let i = 0; i <= 5; i++) P.push([hx, C + ((hy - r + oy - C) * i) / 5]); for (let i = 1; i <= 8; i++) { const t = (i / 8) * (PI / 2); P.push([hx - r + r * Math.cos(t), hy + oy - r + r * Math.sin(t)]); } for (let i = 1; i <= 8; i++) P.push([(hx - r) * (1 - (2 * i) / 8), hy + oy]); for (let i = 1; i <= 8; i++) { const t = PI / 2 + (i / 8) * (PI / 2); P.push([-(hx - r) + r * Math.cos(t), hy + oy - r + r * Math.sin(t)]); } for (let i = 1; i <= 5; i++) P.push([-hx, hy + oy - r + ((C - hy - oy + r) * i) / 5]); return P.map(([x, y]) => [x, y, typeof z === 'function' ? z(x, y) : z]); };
      const strip = (rings) => { const pos = []; for (let i = 0; i + 1 < rings.length; i++) for (let j = 0; j + 1 < rings[0].length; j++) { const a = rings[i][j], b = rings[i][j + 1], c = rings[i + 1][j], d = rings[i + 1][j + 1]; pos.push(...a, ...b, ...c, ...c, ...b, ...d); } const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.BufferAttribute(new Float32Array(pos), 3)); return crease(g, 40); };
      const s = (z) => (z - zb) / (zt - zb), hw = (z) => 9.05 - 2.75 * s(z) ** 1.12, rad = (z) => 1.0 + 1.5 * s(z), off = (z) => 0.45 * s(z), out = [half(8.85, 8.85, 0.9, 0, zb)], inn = [], F = 0.9;
      for (let i = 0; i <= 9; i++) { const z = zb + 0.15 + ((zt - F - zb - 0.15) * i) / 9; out.push(half(hw(z), hw(z), rad(z), off(z), z)); }
      const h1 = hw(zt - F); for (let i = 1; i <= 6; i++) { const t = (i / 6) * (PI / 2), q = h1 - F * (1 - Math.cos(t)) - 0.08 * i; out.push(half(q, q, 2.2, 0.45, (x, y) => zt - F + F * Math.sin(t) + dish(x, y) * 0.35 * Math.sin(t) ** 3)); }
      const e = out.at(-1); for (let k = 1; k <= 12; k++) { const f = 1 - k / 12, w = Math.min(1, k / 3); out.push(e.map(([x, y]) => { const X = x * f, Y = C + (y - C) * f; return [X, Y, zt + dish(X, Y) * (0.35 + 0.65 * w)]; })); }
      const roof = 17.3; for (let i = 0; i <= 8; i++) { const z = zb + ((roof - 0.5 - zb) * i) / 8; inn.push(half(hw(z) - 1.3, hw(z) - 1.3, Math.max(0.4, rad(z) - 0.5), off(z), z)); } const ih = hw(roof) - 1.75; inn.push(half(ih, ih, 1.0, 0.45, roof)); const e2 = inn.at(-1); for (let k = 1; k <= 4; k++) inn.push(e2.map(([x, y]) => [x * (1 - k / 4), C + (y - C) * (1 - k / 4), roof]));
      put(mt.cap, strip(out), [0, 0, 0], undefined, cap); put(mt.cap, strip(inn), [0, 0, 0], undefined, cap); put(mt.cap, strip([out[0], inn[0]]), [0, 0, 0], undefined, cap);
      const prof = (R) => R.map((r) => [r[0][0], r[0][2]]), po = prof(out), pi = prof(inn), neg = (A) => A.map(([x, z]) => [-x, z]);
      put(mt.capCut, new TH.ShapeGeometry(poly([...po, ...neg(po.slice(0, -1).reverse()), ...neg(pi), ...pi.slice(0, -1).reverse()])), [0, C - 0.004, 0], XZ, cap);
      const sock = new TH.Shape(); sock.absarc(0, 0, 2.8, 0, PI); for (const [x, y] of [[-2.08, 0], [-2.08, 0.68], [-0.68, 0.68], [-0.68, 2.08], [0.68, 2.08], [0.68, 0.68], [2.08, 0.68], [2.08, 0]]) sock.lineTo(x, y); sock.closePath(); put(mt.cap, slab(sock, roof - 11.7, 0.06, 28), [0, 0, 11.7], undefined, cap);
      for (const q of [-1, 1]) put(mt.capCut, new TH.PlaneGeometry(0.68, roof - 11.8), [q * 2.44, -0.006, (roof + 11.7) / 2], XZ, cap); put(mt.cap, rod(2.65, 0.9, 40, 0.05), [0, 0, 16.9], undefined, cap); }
    W.done();
    // --- parts rebuilt as the controls move: the legs, the clicky sleeve and the spring
    const mesh = (mat, par) => { const m = new TH.Mesh(new TH.BufferGeometry(), mat); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; par.add(m); return m; }, legs = mesh(mt.stem, stem), sl = mesh(mt.white, root), coil = mesh(mt.steel, root);
    const merge = (list) => { const n = list.reduce((s, g) => s + g.attributes.position.count, 0), geo = new TH.BufferGeometry(); for (const k of ['position', 'normal']) { const a = new Float32Array(3 * n); let o = 0; for (const g of list) { a.set(g.attributes[k].array, o); o += 3 * g.attributes.position.count; } geo.setAttribute(k, new TH.BufferAttribute(a, 3)); } return geo; };
    const legShape = (type, xa) => { const z0 = 6.25, xi = type === 2 ? -3.15 : -2.9, zl = type === 2 ? 4.35 : z0 - 0.55, P = [[xi, zl], [-3.6 - lift(0, type, xa) + 0.25, zl]]; for (let i = 0; i <= 44; i++) { const q = (i / 44) * 4.4, d = lift(q, type, xa); P.push([-3.6 - d + (q > xa ? 0.12 * clamp((q - xa) / 0.2, 0, 1) : 0), z0 + q]); } P.push([xi, z0 + 4.4]); return poly(P); };
    const spring = (zt) => { const zb = 1.35, N = 10, P = [], n = N * 24; for (let i = 0; i <= n; i++) { const t = (i / n) * N, h = t < 1 ? 0.24 * t : t > N - 1 ? 0.24 * (t - N) + (zt - zb) : 0.24 + ((t - 1) / (N - 2)) * (zt - zb - 0.48); P.push(new TH.Vector3(2.1 * Math.cos(t * TAU), 2.1 * Math.sin(t * TAU), zb + h)); } return new TH.TubeGeometry(new TH.CatmullRomCurve3(P, false, 'centripetal'), 288, 0.13, 8); };
    const spark = new TH.Mesh(new TH.SphereGeometry(0.16, 16, 12), S.mat('hl', { glow: 1, rough: 0.6 })); spark.position.set(-4.4, -0.2, 4.4); root.add(spark);
    root.scale.setScalar(0.1); S._floorZ = -0.36; let key = '';
    const set = (x, type, xa) => {
      const k = type + '/' + xa; if (k !== key) {
        key = k; mt.stem.color.set(STEMCOL[type]); const sh = legShape(type, xa), A = [-1.4, 2.6].map((y) => { const g = slab(sh, 1.15, 0.05, 4); g.applyMatrix4(new TH.Matrix4().makeRotationX(PI / 2)); g.translate(0, y, 0); return g; }); legs.geometry.dispose(); sl.geometry.dispose();
        if (type === 2) { const R = tube(3.05, 2.35, 0.9, 48, 0.08); R.translate(0, 0, 4.75); const arm = [-1.4, 2.6].map((y) => { const g = rbox(1.3, 1.15, 0.8, 0.1, 0.05); g.translate(-2.95, y - 0.575, 4.75); return g; }); sl.geometry = merge([...A, R, ...arm]); legs.geometry = merge(A); } else legs.geometry = merge(A);
        legs.visible = type !== 2; sl.visible = type === 2;
      }
      const j = legAt(x, type, xa), closed = x >= xa, d = closed ? 0 : lift(j, type, xa); stem.position.z = -x; sl.position.z = -j; coil.geometry.dispose(); coil.geometry = spring(8.8 - x);
      leaf.rotation.y = -Math.atan2(d, 4.95); spark.visible = closed; S.invalidate(); return closed;
    };
    set(0, 1, 2); S.add(root); return { set, C };
  }
  D['switch-force-curve'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, wide = (ctx.host.clientWidth || 900) >= 560; st.ctx = ctx;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame); st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1); st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2); st.leg = L.h('div', '', st.frame); st.bar = L.h('div', '', st.frame); st.anim?.stop(); st.anim = null;
      }
      const type = v.type, fa = v.fa, xa = v.xa, x = v.x, w = work(type, fa, xa), pk = peakBefore(type, fa, xa), on = x >= xa; st.q = { type, fa, xa };
      L.setText(st.cap1, T(tx`A keyboard switch on its circuit board, under its keycap, with the front sliced away. Two gold contacts stand at the left. The outer one is a springy leaf that would rest on the inner one, but legs on the stem hold it off. When the stem has gone down \(${fmt(xa, 1)}\) mm the legs let go, the leaf snaps across and the circuit closes, well before the stem reaches the bottom at 4 mm. ${type === 2 ? 'In this clicky switch the legs sit on a loose white sleeve, which jumps down and strikes the housing.' : type === 1 ? 'The bulge on the legs makes the bump that the finger feels.' : 'The legs of this linear switch are smooth, so there is no bump.'}`, tx`基板に付いたキーボードスイッチとキーキャップを、手前を切り取って描いています。左に 2 枚の金色の接点が立っています。外側はばね性のある接点板で、本来は内側の接点に触れますが、軸の脚が離しています。軸が \(${fmt(xa, 1)}\) mm 下がると脚が放し、接点板がはじけて回路が閉じます。軸が 4 mm の底に着くよりずっと手前です。${type === 2 ? 'このクリッキースイッチでは、脚は白い可動のさやに付いていて、さやが跳び下りてハウジングをたたきます。' : type === 1 ? '脚のふくらみが、指に感じる山を作ります。' : 'このリニアスイッチの脚はなめらかなので、山はありません。'}`));
      L.setText(st.cap2, T(tx`Force on the finger against how far the key has gone down, for a ${TNAME[type][0]} switch: going down (blue) and coming back (orange). The gap between them is friction, and the area between them is the energy lost in one keystroke. Drag the gold point to press the key.`, tx`${TNAME[type][1]}スイッチで、キーが下がった距離に対する指にかかる力です。押し下げるとき（青）と戻るとき（橙）を示します。二つの間の差は摩擦によるもので、間の面積が 1 回の打鍵で失われるエネルギーです。金色の点をドラッグしてキーを押してください。`));
      st.g2.replaceChildren();
      const top = Math.max(90, Math.ceil((fPress(4, type, fa, xa) + 14) / 10) * 10), g = L.fig(st.g2, { x: [0, 4], y: [0, top], aspect: 3, maxH: wide ? Math.round(st.v3.clientWidth || 500) : 330, xlabel: T('travel (mm)', '押し下げた距離（mm）'), ticksX: [0, 1, 2, 3, 4].map((q) => [q, String(q)]), pad: PAD({ l: 38 }) }); yTitle(g, T('force on the finger (cN)', '指にかかる力（cN）'));
      const P = L.sample(0, 4, 400, (q) => fPress(q, type, fa, xa)), R = L.sample(0, 4, 400, (q) => Math.max(0, fRelease(q, type, fa, xa)));
      g.poly([...P, ...R.slice().reverse()], { c: 'c2', fill: 'c2', fo: 0.14, w: 0, layer: 'under' }); g.vline(xa, { c: 'c3', dash: '5 3', w: 1.6 }); g.vline(xa - 0.2, { c: 'c3', dash: '2 4' });
      g.line(R, { c: 'c2', w: 2 }); g.line(P, { c: 'c1', w: 2.8 });
      g.text(xa, top, T('contacts close', '接点が閉じる'), { small: true, c: 'c3', anchor: 'start', dx: 6, dy: 16 }); g.text(xa - 0.2, 0, T('open again', '再び開く'), { small: true, c: 'c3', anchor: 'end', dx: -6, dy: -10 });
      g.handle(x, fPress(x, type, fa, xa), { c: 'hl', axis: 'x', bounds: [0, 4, 0, 110], label: T('key travel', 'キーの押し下げ'), onDrag: (q) => ctx.set('x', clamp(Math.round(q * 20) / 20, 0, 4)) });
      st.run = g.dot(x, 0, { c: 'hl', r: 6 }); st.run.style.stroke = 'var(--lab-plate)'; st.run.style.strokeWidth = 1.6; st.run.style.display = 'none'; st.g = g; st.x = x;
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('pressing', '押すとき') }, { c: 'c2', label: T('releasing', '戻るとき') }, { c: 'c3', dash: true, label: T('where the contacts close and open', '接点が閉じる点と開く点') }]);
      ctx.readout([
        { k: T('force now, circuit', '今の力、回路'), v: tx`\(${fmt(fPress(x, type, fa, xa), 0)}\ \mathrm{cN}\)` + T(', ', '、') + (on ? T('closed', '閉') : T('open', '開')), tone: on ? 'good' : undefined },
        { k: T('force at the actuation point, at the bottom', '作動点での力、底での力'), v: tx`\(${fmt(fPress(xa, type, fa, xa), 0)},\ ${fmt(fPress(4, type, fa, xa), 0)}\ \mathrm{cN}\)`, tone: 'key' },
        { k: T('largest force before actuation', '作動までの最大の力'), v: tx`\(${fmt(pk.f, 0)}\ \mathrm{cN}\ \text{${T('at', '、')}}\ ${fmt(pk.x, 2)}\ \mathrm{mm}\)` },
        { k: T('work to press, returned, lost', '押す仕事、戻る分、失われる分'), v: tx`\(${fmt(w.press, 2)},\ ${fmt(w.back, 2)},\ ${fmt(w.lost, 2)}\ \mathrm{mJ}\)` },
        { k: T('ten thousand keystrokes', '1 万回の打鍵'), v: tx`\(${fmt(w.press * 10, 0)}\ \mathrm{J}\)` },
      ], T('One centinewton is close to the weight of one gram, which is why switch makers quote forces in grams. A tactile switch tells the finger that the key has registered so that it need not go on to the bottom; a linear switch gives no such signal and suits rapid repeated presses.', '1 センチニュートンは、ほぼ 1 グラムの重さに当たります。スイッチのメーカーが力をグラムで示すのはそのためです。タクタイルスイッチは、キーが入力されたことを指に伝えるので、底まで押し込む必要がありません。リニアスイッチにはその合図がなく、すばやい連打に向いています。'));
      L.view3d(ctx, v, {
        host: st.v3, aspect: 1, maxH: 560, maxPolar: 1.62, minPolar: 0.5, camera: [-2.6, -9.4, 3.6], target: [0, 0, 0.86], fov: 17.6, scale: 1.6,
        label: T('3D cutaway of a mechanical keyboard switch. Drag to rotate.', 'メカニカルキーボードのスイッチの 3D 断面。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; st.sw = buildSwitch(S);
          const tag = (en, jp, p, to, o = {}) => S.label(T(en, jp), p.map((q) => q / 10), { small: true, to: to.map((q) => q / 10), ...o });
          const inside = [], hide = (it, p) => { inside.push([it, p.map((q) => q / 10)]); return it; };
          st.lab = [tag('keycap', 'キーキャップ', [-8.6, -2, 20.6], [-6.5, -2.8, 17.2], { align: 'end' }), hide(tag('stem', '軸', [10.4, -2, 13.4], [2.1, -0.7, 13.2]), [2.1, -0.7, 13.2])]; hide(tag('spring', 'ばね', [10.4, -2, 8.0], [2.05, -0.8, 4.4]), [2.05, -0.8, 4.4]); tag('plate', 'プレート', [11.0, -2.8, 2.4], [10.4, -2.7, 4.4]); tag('circuit board', '基板', [6.4, -3, -3.6], [8.4, -2.8, -0.8]);
          hide(tag('leaf', '接点板', [-10.6, -2.4, 9.2], [-4.95, -1.9, 4.2], { align: 'end' }), [-4.95, -1.9, 4.2]); hide(tag('fixed contact', '固定接点', [-7.0, -3, -3.6], [-3.95, -0.7, 2.6], { align: 'middle' }), [-3.95, -0.7, 2.6]);
          veil(S, inside, [[-0.8, 0.6, 0, 0.8, 0.72, 1.1], [-0.65, 0.5, 1.0, 0.65, 0.8, 1.8], [-0.6, -0.27, 1.7, 0.6, 0.9, 1.85], [-0.75, -0.26, 0, -0.62, 0.7, 1.0], [0.6, -0.26, 0, 0.75, 0.7, 1.0], [-1.2, -0.27, -0.16, 1.2, 1.2, -0.02]]);
        },
        update(S) { st.show = (q) => { const o = st.q; st.sw.set(q, o.type, o.xa); st.lab[0].point([-0.65, -0.28, 1.72 - q / 10]); st.lab[1].point([0.21, -0.07, 1.32 - q / 10]); S.invalidate(); }; st.show(x); },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const f2 = L.fig(st.v3, { x: [-10, 10], y: [-3, 20], equal: true, maxH: 380, axes: false, grid: false });
          f2.rect(-7, 0, 14, 11, { c: 'ink', fill: 'grid', fo: 0.4 }); f2.rect(-3.5, 6 - x, 7, 9, { c: 'c2', fill: 'c2', fo: 0.5 }); f2.rect(-8.5, 12 - x, 17, 7, { c: 'ink', fill: 'ink', fo: 0.25 });
          f2.line(L.sample(0, 1, 120, (u) => [2.2 * Math.sin(u * 7 * TAU), 1 + (5 - x) * u]), { c: 'ink', w: 1.4 });
        },
      });
      // one keystroke, down along the upper curve and back along the lower one
      const TK = 3.4; if (!st.anim) st.anim = L.animator(st.bar, (dt, t) => {
        if (t >= TK) { if (st.show && t < 90) st.show(st.x); st.run.style.display = 'none'; return false; }
        const o = st.q, u = t / TK, down = u < 0.5, s = down ? u / 0.5 : (1 - u) / 0.5, q = 4 * s * s * (3 - 2 * s), y = down ? fPress(q, o.type, o.fa, o.xa) : fRelease(q, o.type, o.fa, o.xa);
        st.run.style.display = ''; st.run.setAttribute('cx', st.g.X(q).toFixed(1)); st.run.setAttribute('cy', st.g.Y(y).toFixed(1)); st.show?.(q); return true;
      }, { autoplay: false, once: true, duration: TK, initialT: 99, playLabel: T('Press the key', 'キーを押す') });
    },
  };

  /* ================= 2. contact bounce and debouncing ================= */
  const SCAN = [125, 500, 1000, 4000, 8000];
  D['contact-bounce'] = {
    render(ctx, v) {
      const ed = bounceEdges(v.t0, v.e), hz = SCAN[v.scan], N = v.n, eager = debounce(ed, N, hz, 0), defer = debounce(ed, N, hz, 1), settle = settleTime(ed), tmax = Math.max(12, Math.ceil((settle + N) * 1.25)), wide = (ctx.host.clientWidth || 900) >= 560;
      L.setText(L.h('p', 'lab-cap', ctx.host), T(tx`The first \(${tmax}\) ms after the leaf first touches. Top: the contact itself, which rebounds \(${(ed.length - 1) / 2}\) times before it rests; the ticks below it are the moments the controller looks. Middle: what an eager debouncer reports, taking the first closure and ignoring the next \(${N}\) ms (shaded). Bottom: a deferred debouncer, which waits until the contact has been steady for \(${N}\) ms (shaded).`, tx`接点板が最初に触れてから \(${tmax}\) ms の間です。上は接点そのもので、落ち着くまでに \(${(ed.length - 1) / 2}\) 回はね返ります。その下の目盛りは、コントローラーが信号を読む瞬間です。中は先行型のデバウンスが報告する状態で、最初に閉じたことを採用し、その後 \(${N}\) ms（色の部分）を無視します。下は遅延型で、接点が \(${N}\) ms（色の部分）の間安定するまで待ちます。`));
      const a = L.fig(ctx.host, { x: [-1, tmax], y: [0, 4.2], aspect: wide ? 0.4 : 0.9, minH: 300, maxH: 380, xlabel: T('time after first contact (ms)', '最初の接触からの時間（ms）'), ticksY: [[2.95, T('open', '開')], [3.7, T('closed', '閉')], [1.55, T('up', '離')], [2.15, T('down', '押')], [0.2, T('up', '離')], [0.8, T('down', '押')]], grid: false, pad: { l: wide ? 58 : 50, r: 14, t: 12, b: 44 } });
      const sq = (edges, y0, h, c, w0) => { const p = [[-1, y0]]; let s = 0; for (const t of edges) { if (t > tmax) break; p.push([t, y0 + s * h]); s = 1 - s; p.push([t, y0 + s * h]); } p.push([tmax, y0 + s * h]); a.line(p, { c, w: w0 }); };
      const band = (t0, t1, y0, c) => { if (t1 > t0) a.rect(t0, y0, Math.min(tmax, t1) - t0, 0.6, { c, fill: c, fo: 0.16, nostroke: true, layer: 'under' }); };
      for (const [t] of eager.ev) band(t, t + N, 1.55, 'c1'); if (defer.first !== null && defer.first !== undefined) band(defer.first - N, defer.first, 0.2, 'c3');
      for (const y of [2.62, 1.28]) a.line([[-1, y], [tmax, y]], { c: 'grid', w: 1 });
      const mark = (y, s, c) => a.text(tmax, y, s, { small: true, c, anchor: 'end', dx: -8, dy: 4 }); mark(3.32, T('contact', '接点'), 'c2'); mark(1.85, T('eager', '先行型'), 'c1'); mark(0.5, T('deferred', '遅延型'), 'c3');
      sq(ed, 2.95, 0.75, 'c2', 2);
      const dt = 1000 / hz; if (tmax / dt <= 160) for (let t = dt * 0.37; t <= tmax; t += dt) a.line([[t, 2.7], [t, 2.82]], { c: 'muted', w: 1.2 });
      sq(eager.ev.map((q) => q[0]), 1.55, 0.6, 'c1', 2.8); sq(defer.ev.map((q) => q[0]), 0.2, 0.6, 'c3', 2.8);
      a.line([[settle, 0], [settle, 4.2]], { c: 'muted', w: 1.2, dash: '3 4' }); a.text(settle, 4.2, T('settled', '安定'), { small: true, c: 'muted', anchor: settle > tmax * 0.75 ? 'end' : 'start', dx: settle > tmax * 0.75 ? -6 : 6, dy: 14 });
      L.setText(L.h('p', 'lab-cap', ctx.host), T(tx`Delay between the first touch and the reported key press against the debounce time, for the two methods at this scan rate. In the shaded region the time is too short and the key is reported more than once. Eager debouncing adds no delay but trusts the first closure, so electrical noise can trigger it; deferred debouncing is safe against noise and always late. Drag the gold point.`, tx`この走査周波数での二つの方式について、最初の接触からキーの押下が報告されるまでの遅れを、デバウンス時間に対して描いています。色を付けた領域では時間が短すぎて、キーが 2 回以上報告されます。先行型は遅れを加えませんが、最初に閉じたことを信用するので、電気的ノイズで誤作動することがあります。遅延型はノイズに強い代わりに、必ず遅れます。金色の点をドラッグしてください。`));
      const b = L.fig(ctx.host, { x: [0, 20], y: [0, 30], aspect: wide ? 0.34 : 0.72, minH: 250, maxH: 320, xlabel: T('debounce time (ms)', 'デバウンス時間（ms）'), pad: PAD({ l: wide ? 58 : 38 }) }); yTitle(b, T('delay (ms)', '遅れ（ms）'));
      let bad = 0; for (let n = 0; n <= 20; n += 0.25) if (debounce(ed, n, hz, 0).presses > 1 || debounce(ed, n, hz, 1).presses > 1) bad = n + 0.25;
      if (bad > 0) { b.rect(0, 0, Math.min(20, bad), 30, { c: 'c2', fill: 'c2', fo: 0.12, nostroke: true, layer: 'under' }); const nar = b.X(bad) - b.X(0) < 150; b.text(nar ? bad : bad / 2, 27, T('reported more than once', '2 回以上報告'), { small: true, c: 'c2', anchor: nar ? 'start' : 'middle', dx: nar ? 8 : 0, dy: 4 }); }
      const steps = (fn) => { const P = []; let y0 = null; for (let i = 0; i <= 200; i++) { const n = i / 10, y = fn(n); if (y0 !== null && Math.abs(y - y0) > 1e-9) P.push([n - 0.05, y0], [n - 0.05, y]); P.push([n, y]); y0 = y; } return P; };
      b.line(steps((n) => debounce(ed, n, hz, 0).first ?? 30), { c: 'c1', w: 2.6 }); b.line(steps((n) => Math.min(30, debounce(ed, n, hz, 1).first ?? 30)), { c: 'c3', w: 2.6 }); b.text(15, Math.min(27, debounce(ed, 15, hz, 1).first ?? 30), T('deferred', '遅延型'), { small: true, c: 'c3', anchor: 'start', dx: 8, dy: 22 }); b.text(15, debounce(ed, 15, hz, 0).first ?? 1, T('eager', '先行型'), { small: true, c: 'c1', anchor: 'start', dx: 8, dy: -10 });
      b.handle(N, Math.min(30, defer.first ?? 30), { c: 'hl', axis: 'x', bounds: [0, 20, 0, 30], label: T('debounce time', 'デバウンス時間'), onDrag: (q) => ctx.set('n', clamp(Math.round(q * 2) / 2, 0, 20)) });
      L.legend(ctx.host, [{ c: 'c2', label: T('the contact itself', '接点そのもの') }, { c: 'c1', label: T('eager', '先行型') }, { c: 'c3', label: T('deferred', '遅延型') }]);
      ctx.readout([
        { k: T('contact settles after', '接点が落ち着くまで'), v: tx`\(${fmt(settle, 1)}\ \mathrm{ms}\)` },
        { k: T('scan interval', '走査の間隔'), v: tx`\(${fmt(dt, 2)}\ \mathrm{ms}\)` },
        { k: T('eager: delay, presses reported', '先行型：遅れ、報告された押下'), v: tx`\(${fmt(eager.first ?? 0, 1)}\ \mathrm{ms},\ ${eager.presses}\)`, tone: eager.presses > 1 ? 'warn' : 'good' },
        { k: T('deferred: delay, presses reported', '遅延型：遅れ、報告された押下'), v: tx`\(${fmt(defer.first ?? 0, 1)}\ \mathrm{ms},\ ${defer.presses}\)`, tone: defer.presses > 1 ? 'warn' : 'good' },
      ], T('A worn switch bounces for longer, which is why an old keyboard starts typing double letters: the debounce time that was enough when new no longer covers the bounce. Optical and magnetic switches have no contacts and need no debouncing at all.', '摩耗したスイッチは長くはね返ります。古いキーボードで文字が二重に入力されるようになるのはそのためで、新品のときには足りていたデバウンス時間が、はね返りを覆いきれなくなります。光学式や磁気式のスイッチには接点がなく、デバウンスはまったく必要ありません。'));
    },
  };
  /* ================= 3. the key matrix and ghosting ================= */
  const ROWS = 4, COLS = 5, LABELS = ['1', '2', '3', '4', '5', 'Q', 'W', 'E', 'R', 'T', 'A', 'S', 'D', 'F', 'G', 'Z', 'X', 'C', 'V', 'B'];
  D['key-matrix'] = {
    render(ctx, v) {
      const st = ctx.state, keys = [...new Set([v.k1, v.k2, v.k3].filter((k) => k >= 0))], pressed = keys.map((k) => [Math.floor(k / COLS), k % COLS]), res = matrixRead(ROWS, COLS, pressed, v.di === 1);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Twenty keys wired as 4 rows and 5 columns, so the controller needs 9 pins instead of 20. It drives one column at a time and reads the rows: a pressed key joins its column to its row. Click a key to press or release it (up to three). ${v.di === 1 ? 'Each switch has a diode in series, so current can only flow from column to row.' : 'With no diodes, current can also flow backwards through a pressed key, and three keys at the corners of a rectangle make the fourth corner read as pressed (orange path).'}`, tx`20 個のキーを 4 行 5 列に配線しているので、コントローラーに必要な端子は 20 本ではなく 9 本です。コントローラーは列を 1 本ずつ駆動し、行を読みます。押されたキーは、その列と行をつなぎます。キーをクリックすると、押したり離したりできます（3 個まで）。${v.di === 1 ? '各スイッチにダイオードが直列に入っているので、電流は列から行へしか流れません。' : 'ダイオードがないと、電流は押されたキーを逆向きにも流れます。長方形の三つの角にあるキーを押すと、四つ目の角も押されたと読まれます（橙の経路）。'}`));
      const f = L.fig(c1, { x: [-0.95, COLS + 0.08], y: [-0.12, ROWS + 0.55], equal: true, maxH: 420, axes: false, grid: false });
      for (let c = 0; c < COLS; c++) { f.line([[c + 0.16, 0], [c + 0.16, ROWS + 0.12]], { c: 'c1', w: 1.8 }); f.text(c + 0.16, ROWS + 0.3, T(`col ${c + 1}`, `列 ${c + 1}`), { small: true, c: 'c1' }); }
      for (let r = 0; r < ROWS; r++) { const y = ROWS - 1 - r + 0.12; f.line([[-0.3, y], [COLS - 0.02, y]], { c: 'c3', w: 1.8 }); f.text(-0.4, y, T(`row ${r + 1}`, `行 ${r + 1}`), { small: true, c: 'c3', anchor: 'end', dy: 4 }); }
      const toggle = (k) => { const cur = [v.k1, v.k2, v.k3], i = cur.indexOf(k); if (i >= 0) { ctx.set(['k1', 'k2', 'k3'][i], -1); return; } const free = cur.indexOf(-1); st.slot = free >= 0 ? free : ((st.slot ?? 0) + 1) % 3; ctx.set(['k1', 'k2', 'k3'][st.slot], k); };
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
        const k = r * COLS + c, y = ROWS - 1 - r, real = res.real.has(k), ghost = res.read.has(k) && !real;
        const kc = real ? 'hl' : ghost ? 'c2' : 'muted'; f.rect(c + 0.28, y + 0.3, 0.64, 0.62, { c: kc, fill: 'plate', fo: 1, rx: 7, w: 1.4, layer: 'over' }); f.rect(c + 0.28, y + 0.3, 0.64, 0.62, { c: kc, fill: real || ghost ? kc : 'grid', fo: real ? 0.55 : ghost ? 0.3 : 0.55, rx: 7, w: 1.4, layer: 'over' });
        const el = f.rect(c + 0.36, y + 0.42, 0.48, 0.45, { c: kc, fill: real || ghost ? kc : 'plate', fo: real ? 0.85 : ghost ? 0.45 : 0.9, rx: 5, w: 1, layer: 'over' });
        el.style.cursor = 'pointer'; el.setAttribute('tabindex', '0'); el.setAttribute('role', 'button'); el.setAttribute('aria-label', LABELS[k]); el.addEventListener('click', () => toggle(k)); el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(k); } });
        const tt = f.text(c + 0.47, y + 0.73, LABELS[k], { dy: 5, c: real ? 'plate' : 'ink' }); if (tt && tt.style) { tt.style.pointerEvents = 'none'; tt.style.stroke = 'none'; tt.style.fontWeight = real || ghost ? 700 : 500; }
        f.line([[c + 0.16, y + 0.54], [c + 0.28, y + 0.54]], { c: 'c1', w: 1.4 }); f.line([[c + 0.68, y + 0.3], [c + 0.68, y + 0.12]], { c: 'c3', w: 1.4 }); f.dot(c + 0.16, y + 0.54, { c: 'c1', r: 2.4, layer: 'main' }).style.stroke = 'none'; f.dot(c + 0.68, y + 0.12, { c: 'c3', r: 2.4, layer: 'main' }).style.stroke = 'none';
        if (v.di === 1) { f.poly([[c + 0.62, y + 0.27], [c + 0.74, y + 0.27], [c + 0.68, y + 0.185]], { c: 'ink', fill: 'ink', fo: 0.9, w: 1 }); f.line([[c + 0.62, y + 0.18], [c + 0.74, y + 0.18]], { c: 'ink', w: 1.8 }); }
      }
      // the sneak path for the first ghost: column of the ghost -> a real key in that column -> its row -> another real key -> its column -> ... -> ghost row
      st.drawn = false; if (res.ghosts.length) { const [gr, gc] = res.ghosts[0], inCol = pressed.filter(([, c]) => c === gc), inRow = pressed.filter(([r]) => r === gr); for (const [r1] of inCol) for (const [, c2] of inRow) if (res.real.has(r1 * COLS + c2)) { const Y = (r) => ROWS - 1 - r + 0.12, K = (r) => ROWS - 1 - r + 0.54, X = (c) => c + 0.16, B = (c) => c + 0.68; if (st.drawn) continue; st.drawn = true; f.line([[X(gc), ROWS + 0.12], [X(gc), K(r1)], [B(gc), K(r1)], [B(gc), Y(r1)], [B(c2), Y(r1)], [B(c2), K(r1)], [X(c2), K(r1)], [X(c2), K(gr)], [B(c2), K(gr)], [B(c2), Y(gr)], [-0.3, Y(gr)]], { c: 'c2', w: 3.6, arrow: true, layer: 'over' }).style.pointerEvents = 'none'; } }
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Pins needed against the number of keys: one pin per key, a square matrix, and the scheme that uses each pair of pins twice with opposed diodes. The gold point is the matrix on the left; a full-size keyboard of about 104 keys needs 21 pins. The price of sharing wires is that keys are read one column at a time, and that keys can interfere unless each has a diode.`, tx`キーの数に対する必要な端子の数です。キー 1 個に端子 1 本の場合、正方形のマトリクスの場合、そして向かい合わせのダイオードで端子の組を二度使う方式の場合を示します。金色の点が左のマトリクスです。約 104 キーのフルサイズキーボードは 21 本の端子で済みます。配線を共有する代償として、キーは 1 列ずつ読むことになり、各キーにダイオードがなければキーどうしが干渉します。`));
      const g = L.fig(c2, { x: [0, 120], y: [0, 40], aspect: 3, maxH: Math.max(300, f.H), xlabel: T('number of keys', 'キーの数'), pad: PAD({ l: 36 }) }); yTitle(g, T('controller pins', 'コントローラーの端子'));
      g.line([[0, 0], [40, 40]], { c: 'muted', w: 1.6, dash: '5 4' }); const steps = (fn) => L.seq(119, (i) => i + 1).flatMap((n) => [[n - 0.5, fn(n)], [n + 0.5, fn(n)]]); g.line(steps(matrixPins), { c: 'c1', w: 2.6 }); g.line(steps(charliePins), { c: 'c3', w: 2.2 });
      g.dot(104, 21, { c: 'c1', r: 5 }); { const d = g.dot(ROWS * COLS, ROWS + COLS, { c: 'hl', r: 6 }); d.style.stroke = 'var(--lab-plate)'; d.style.strokeWidth = 1.6; }
      g.text(36, 37, T('one pin per key', 'キー 1 個に端子 1 本'), { small: true, c: 'muted', anchor: 'start', dx: 14, dy: 4 }); g.text(104, 21, T('full-size keyboard', 'フルサイズ'), { small: true, c: 'c1', anchor: 'middle', dx: -14, dy: -14 }); g.text(62, 16.4, T('rows and columns', '行と列'), { small: true, c: 'c1', anchor: 'end', dx: -4, dy: -10 }); g.text(76, 9.4, T('pins used in pairs', '端子を 2 本ずつ使う'), { small: true, c: 'c3', anchor: 'middle', dy: 24 });
      L.legend(ctx.host, [{ c: 'hl', kind: 'fill', label: T('pressed', '押されたキー') }, { c: 'c2', kind: 'fill', label: T('ghost: read as pressed, though it is not', 'ゴースト：押されていないのに押されたと読まれる') }]);
      ctx.readout([
        { k: T('keys pressed', '押されたキー'), v: keys.length ? keys.map((k) => LABELS[k]).join(' ') : T('none', 'なし') },
        { k: T('keys the controller reads', 'コントローラーが読むキー'), v: [...res.read].sort((p, q) => p - q).map((k) => LABELS[k]).join(' ') || T('none', 'なし'), tone: res.ghosts.length ? 'warn' : 'good' },
        { k: T('ghost keys', 'ゴーストキー'), v: res.ghosts.length ? res.ghosts.map(([r, c]) => LABELS[r * COLS + c]).join(' ') : T('none', 'なし'), tone: res.ghosts.length ? 'warn' : 'good' },
        { k: T('pins: this matrix, one per key', '端子：このマトリクス、キー 1 個に 1 本'), v: tx`\(${ROWS + COLS},\ ${ROWS * COLS}\)` },
        { k: T('time to read all columns at 20 µs each', '1 列 20 µs として全列を読む時間'), v: tx`\(${fmt(COLS * 0.02, 2)}\ \mathrm{ms}\)` },
      ], T('Keyboards without diodes avoid typing a ghost by refusing to report any key in an ambiguous rectangle, which is why some cheap keyboards ignore certain three-key combinations. With a diode on every switch any number of keys can be held at once.', 'ダイオードのないキーボードは、あいまいな長方形の中のキーをどれも報告しないことで、ゴーストの入力を避けます。安価なキーボードが特定の 3 キーの同時押しを無視するのはそのためです。すべてのスイッチにダイオードがあれば、いくつのキーでも同時に押せます。'));
    },
  };
})();
