'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * Hard disc: a 3.5 inch drive. Seek time for a move across a fraction d of the stroke, t = t_settle + (t_full - t_settle) sqrt(d)
   * (a voice-coil actuator accelerates for half the move and brakes for the other half, so time goes as the square root
   * of distance); mean rotational latency is half a revolution; with constant bits per millimetre of track the data rate
   * is proportional to radius.
   * Flash: n bits per cell are stored as 2^n levels of threshold voltage; each level is a Gaussian whose width grows with
   * wear and whose mean sags with retention time; a read compares against 2^n - 1 reference voltages and, with Gray
   * coding, each misread into a neighbouring level costs one bit.
   * Workloads: time to complete a number of random and sequential reads on a disc, a SATA SSD and an NVMe SSD.
   */
  const HDD = { rIn: 0.0205, rOut: 0.046, tSettle: 0.0008, tFull: 0.016, bitsPerM: 57.6e6 };
  const seekTime = (r1, r2) => { const d = Math.abs(r2 - r1) / (HDD.rOut - HDD.rIn); return d === 0 ? 0 : HDD.tSettle + (HDD.tFull - HDD.tSettle) * Math.sqrt(d); };
  const meanSeek = () => HDD.tSettle + (HDD.tFull - HDD.tSettle) * (8 / 15);          // E sqrt|x - y| for independent uniform x, y
  const latency = (rpm) => 0.5 * (60 / rpm);
  const dataRate = (r, rpm) => ((rpm / 60) * TAU * r * HDD.bitsPerM) / 8;              // bytes per second
  const hddIops = (rpm) => 1 / (meanSeek() + latency(rpm));
  // actuator geometry (metres): spindle at the origin, pivot P, head on an arm of length LA; angle of the arm for radius r
  const PIV = [0.054, 0.023], LA = 0.052;
  function armAngle(r) {
    const dP = Math.hypot(PIV[0], PIV[1]), base = Math.atan2(-PIV[1], -PIV[0]);        // direction from pivot to spindle
    const c = clamp((LA * LA + dP * dP - r * r) / (2 * LA * dP), -1, 1);
    return base + Math.acos(c);                                                         // larger radius, larger angle: the head swings out towards the actuator bay
  }
  const headPos = (r) => { const a = armAngle(r); return [PIV[0] + LA * Math.cos(a), PIV[1] + LA * Math.sin(a)]; };

  // ---- NAND flash ----
  const erfc = (x) => { const z = Math.abs(x), t = 1 / (1 + 0.5 * z); const r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))); return x >= 0 ? r : 2 - r; };
  const Qf = (x) => 0.5 * erfc(x / Math.SQRT2);                                         // Gaussian tail probability
  const SIG0 = [0.15, 0.145, 0.086, 0.0475];                                              // programmed spread of a fresh cell (volts) for 1 to 4 bits
  const VWIN = [0.6, 5.4];                                                              // programmed levels sit in this window (volts); the erased level is at -1.5 V
  function levels(bits, cycles = 0, months = 0) {
    const n = 2 ** bits, out = [], wear = Math.sqrt(cycles / 1000), sag = 0.022 * Math.log1p(months) * (1 + 0.5 * wear);
    for (let i = 0; i < n; i++) {
      const v0 = i === 0 ? -1.5 : n === 2 ? 3 : VWIN[0] + ((VWIN[1] - VWIN[0]) * (i - 1)) / (n - 2);
      const sigma = i === 0 ? 0.32 * (1 + 0.1 * wear) : SIG0[bits - 1] * (1 + 0.45 * wear);       // finer programming steps for more levels
      out.push({ mean: v0 - (i === 0 ? -0.04 * wear : sag * (v0 + 1.5)), sigma });       // charge leaks from the high levels; the erased level creeps up
    }
    return out;
  }
  const defaultRefs = (lv) => lv.slice(1).map((b, i) => { const a = lv[i]; return (a.mean * b.sigma + b.mean * a.sigma) / (a.sigma + b.sigma); });
  // raw bit error rate: probability of crossing a reference into the neighbouring level, one bit each (Gray code), per stored bit
  function rber(lv, refs, bits) {
    let p = 0; const n = lv.length;
    for (let i = 0; i < n - 1; i++) p += Qf((refs[i] - lv[i].mean) / lv[i].sigma) + Qf((lv[i + 1].mean - refs[i]) / lv[i + 1].sigma);
    return p / n / bits;
  }
  const ECC_LIMIT = 5e-3;

  // ---- workloads ----
  const DEV = [
    { key: 'hdd', seq: 200e6, par: 1 }, { key: 'sata', seq: 550e6, lat: 90e-6, par: 32 }, { key: 'nvme', seq: 7000e6, lat: 25e-6, par: 128 },
  ];
  // time (s) to read `bytes`, a fraction `rnd` of it as random 4 KiB reads at queue depth q, the rest sequentially
  function jobTime(dev, bytes, rnd, q = 1, rpm = 7200) {
    const d = DEV[dev], nRand = (bytes * rnd) / 4096, seq = (bytes * (1 - rnd)) / d.seq;
    let iops;
    if (dev === 0) iops = 1 / ((meanSeek() - HDD.tSettle) / Math.sqrt(Math.min(q, 32)) + HDD.tSettle + latency(rpm) / (q > 1 ? 1 + 0.35 * Math.log2(Math.min(q, 32)) : 1));   // command queueing shortens seeks and waits
    else iops = Math.min(q, d.par) / d.lat;
    return { time: nRand / iops + seq, iops, seqRate: d.seq };
  }
  const M = { HDD, seekTime, meanSeek, latency, dataRate, hddIops, armAngle, headPos, PIV, LA, Qf, levels, defaultRefs, rber, ECC_LIMIT, DEV, jobTime };
  (window.LabModels = window.LabModels || {})['data-storage'] = M;

  /* ================= 1. inside a hard disc (3D) ================= */
  const RPMS = [5400, 7200, 10000, 15000], SLOW = 300;                                 // the picture runs 300 times slower than the drive
  const seekProgress = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u));   // full thrust, then full braking
  function buildDrive(S) {
    const TH = S.THREE, g = new TH.Group(), K = 10, DEG = PI / 180;                     // scene units: decimeters
    const alu = S.mat('#92969c', { metal: 0.85, rough: 0.55, coat: 0.05 }), rim = S.mat('#ccd0d4', { metal: 0.95, rough: 0.28, coat: 0.2 }), dark = S.mat('#1b1c1f', { rough: 0.55, coat: 0.2 }), steel = S.mat('#d9dce0', { metal: 1, rough: 0.2 }), rubber = S.mat('#17181a', { rough: 0.9, coat: 0 });
    const mirror = S.mat('#dfe3e8', { metal: 1, rough: 0.045, coat: 1, coatRough: 0.02 }), copper = S.mat('#c47a3d', { metal: 0.85, rough: 0.34, coat: 0.5 }), pcb = S.mat('#1c5a3c', { rough: 0.5, coat: 0.6 }), amber = S.mat('#c8842a', { rough: 0.36, coat: 0.7, side: TH.DoubleSide }), plate = S.mat('#a9adb3', { metal: 0.95, rough: 0.36 }), cream = S.mat('#ece6d6', { rough: 0.55, coat: 0.2 }), gold = S.mat('#d6ad4f', { metal: 1, rough: 0.28 });
    const armMat = S.mat('#c9cdd2', { metal: 0.92, rough: 0.36, coat: 0.15 });
    const add = (m, p = g, cast = true) => { m.castShadow = cast; m.receiveShadow = true; p.add(m); return m; };
    const box = (w, d, h, x, y, z, mat, p) => { const m = new TH.Mesh(new TH.BoxGeometry(w, d, h), mat); m.position.set(x, y, z); return add(m, p); };
    const cyl = (r, h, x, y, z, mat, p, seg = 48, r2 = r) => { const m = new TH.Mesh(new TH.CylinderGeometry(r2, r, h, seg).rotateX(PI / 2), mat); m.position.set(x, y, z); return add(m, p); };
    const ext = (shape, z0, h, mat, p, o = {}) => { const m = new TH.Mesh(new TH.ExtrudeGeometry(shape, { depth: h - 2 * (o.bev ?? 0), bevelEnabled: !!o.bev, bevelSize: o.bev ?? 0, bevelThickness: o.bev ?? 0, bevelOffset: -(o.bev ?? 0), bevelSegments: 3, curveSegments: o.seg ?? 40 }), mat); m.position.z = z0 + (o.bev ?? 0); return add(m, p); };
    const lathe = (pts, mat, p, seg = 160) => add(new TH.Mesh(new TH.LatheGeometry(pts.map((q) => new TH.Vector2(q[0], q[1])), seg).rotateX(PI / 2), mat), p);
    const bolts = (list, r, h, mat, p, seg = 24) => { const im = new TH.InstancedMesh(new TH.CylinderGeometry(r, r, h, seg).rotateX(PI / 2), mat, list.length), mx = new TH.Matrix4(); list.forEach((q, i) => { mx.makeTranslation(...q); im.setMatrixAt(i, mx); }); return add(im, p); };
    // a polygon with rounded corners
    const round = (pts, r, S0 = new TH.Shape()) => { const n = pts.length; for (let i = 0; i < n; i++) { const p = pts[i], a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], da = Math.hypot(a[0] - p[0], a[1] - p[1]), db = Math.hypot(b[0] - p[0], b[1] - p[1]), k = Math.min(r, da / 2, db / 2), s = [p[0] + ((a[0] - p[0]) * k) / da, p[1] + ((a[1] - p[1]) * k) / da], e = [p[0] + ((b[0] - p[0]) * k) / db, p[1] + ((b[1] - p[1]) * k) / db]; if (i) S0.lineTo(...s); else S0.moveTo(...s); S0.quadraticCurveTo(p[0], p[1], e[0], e[1]); } S0.closePath(); return S0; };
    // ----- base casting, 147 x 101.6 x 26 mm: a floor, and walls that wrap closely round the discs and open into the actuator bay -----
    const outer = [[-0.515, -0.508], [0.955, -0.508], [0.955, 0.508], [-0.515, 0.508]], Rw = 0.483, xb = 0.3;
    const cavity = (d, P0) => { const R = Rw + d, t1 = Math.acos(xb / R), y1 = 0.476 + d, x1 = 0.918 + d; P0.absarc(0, 0, R, t1, TAU - t1, false); P0.lineTo(0.385, -y1); P0.lineTo(x1 - 0.09, -y1); P0.absarc(x1 - 0.09, -y1 + 0.09, 0.09, -PI / 2, 0, false); P0.lineTo(x1, y1 - 0.09); P0.absarc(x1 - 0.09, y1 - 0.09, 0.09, 0, PI / 2, false); P0.lineTo(0.385, y1); P0.closePath(); return P0; };
    ext(round(outer, 0.03), -0.032, 0.034, alu, g); { const s = round(outer, 0.03); s.holes.push(cavity(0, new TH.Path())); ext(s, 0, 0.2, alu, g, { bev: 0.004, seg: 72 }); }
    { const pts = cavity(0.0125, new TH.Path()).getSpacedPoints(260).map((q) => new TH.Vector3(q.x, q.y, 0.201)); add(new TH.Mesh(new TH.TubeGeometry(new TH.CatmullRomCurve3(pts, true), 420, 0.0052, 8, true), rubber), g, false); }
    const scr = [[-0.462, -0.457], [-0.462, 0.457], [0.322, -0.462], [0.322, 0.462], [0.914, -0.468], [0.914, 0.468]]; bolts(scr.map(([x, y]) => [x, y, 0.203]), 0.02, 0.012, rim, g, 32); bolts(scr.map(([x, y]) => [x, y, 0.2065]), 0.009, 0.007, dark, g, 6);
    // circuit board under the base, with its controller and the data and power connector
    box(0.92, 0.94, 0.012, 0.42, 0, -0.042, pcb); box(0.16, 0.16, 0.014, 0.35, 0.05, -0.055, dark); box(0.12, 0.09, 0.012, 0.62, -0.2, -0.054, dark); box(0.05, 0.42, 0.045, 0.93, -0.18, -0.062, dark);
    // ----- discs: three glass-smooth platters, spacers, clamp ring and its screws, turning on the motor hub -----
    const spin = new TH.Group(); g.add(spin);
    const PZ = [0.05, 0.085, 0.12], ht = 0.0064;
    for (const z of PZ) lathe([[0.125, z - ht], [0.4735, z - ht], [0.475, z - ht + 0.0015], [0.475, z + ht - 0.0015], [0.4735, z + ht], [0.125, z + ht]], mirror, spin, 200);
    lathe([[0, 0.012], [0.15, 0.012], [0.15, 0.035], [0.126, 0.036], [0.126, 0.127]], alu, spin); lathe([[0.166, 0.1265], [0.166, 0.132], [0.158, 0.1375], [0.082, 0.1385], [0.07, 0.146], [0.034, 0.146], [0.031, 0.139], [0, 0.139]], rim, spin);
    const ringAt = (n, r, z, off = 0) => L.seq(n, (i) => [r * Math.cos((i * TAU) / n + off), r * Math.sin((i * TAU) / n + off), z]);
    bolts(ringAt(6, 0.115, 0.1395), 0.0165, 0.008, steel, spin, 28); bolts(ringAt(6, 0.115, 0.1425), 0.0078, 0.004, dark, spin, 6); bolts(ringAt(12, 0.146, 0.1375, PI / 12), 0.0055, 0.003, dark, spin, 14); bolts(ringAt(3, 0.052, 0.1465, 0.3), 0.006, 0.002, dark, spin, 14);
    // ----- actuator: E-block on its bearing, four arms, six suspensions and sliders, and the coil behind the pivot -----
    const act = new TH.Group(); act.position.set(PIV[0] * K, PIV[1] * K, 0); g.add(act);
    const pole = (r, a) => [r * Math.cos(a), r * Math.sin(a)];
    { const s = round([[-0.06, -0.075], [0.075, -0.07], [0.12, -0.045], [0.12, 0.045], [0.06, 0.1], [-0.05, 0.1], [-0.085, 0.03]], 0.03); const h = new TH.Path(); h.absarc(0, 0, 0.05, 0, TAU, true); s.holes.push(h); ext(s, 0.022, 0.126, alu, act, { bev: 0.003 }); }
    cyl(0.0495, 0.142, 0, 0, 0.083, steel, act); cyl(0.03, 0.008, 0, 0, 0.157, rim, act); cyl(0.013, 0.004, 0, 0, 0.1615, dark, act, 6);
    const AZ = [0.032, 0.0675, 0.1025, 0.138], arm = round([[0.03, -0.062], [0.2, -0.032], [0.335, -0.021], [0.335, 0.021], [0.2, 0.032], [0.03, 0.062]], 0.012);
    for (const [hx, hr] of [[0.155, 0.0175], [0.213, 0.0135], [0.263, 0.0105]]) { const hp = new TH.Path(); hp.absarc(hx, 0, hr, 0, TAU, true); arm.holes.push(hp); }
    { const im = new TH.InstancedMesh(new TH.ExtrudeGeometry(arm, { depth: 0.0076, bevelEnabled: false, curveSegments: 24 }), armMat, 4), mx = new TH.Matrix4(); AZ.forEach((z, i) => { mx.makeTranslation(0, 0, z - 0.0038); im.setMatrixAt(i, mx); }); add(im, act); }
    // suspension: a sprung steel beam that reaches from the arm (z0) to the disc surface (z1); the slider carries the head
    const beam = round([[0.3, -0.021], [0.36, -0.0205], [0.5, -0.0065], [0.548, -0.0028], [0.548, 0.0028], [0.5, 0.0065], [0.36, 0.0205], [0.3, 0.021]], 0.004); { const hp = new TH.Path(); hp.absarc(0.318, 0, 0.0075, 0, TAU, true); beam.holes.push(hp); }
    const HX = LA * K, sus = [[0, 1], [1, -1], [1, 1], [2, -1], [2, 1], [3, -1]];
    for (const [i, up] of sus) {
      const zS = up > 0 ? PZ[i] - ht - 0.0014 : PZ[i - 1] + ht + 0.0014, z0 = AZ[i] + up * 0.0046, z1 = zS - up * 0.0026, geo = new TH.ExtrudeGeometry(beam, { depth: 0.0016, bevelEnabled: false }), p = geo.attributes.position;
      for (let k = 0; k < p.count; k++) p.setZ(k, p.getZ(k) - 0.0008 + z0 + (z1 - z0) * clamp((p.getX(k) - 0.345) / (HX - 0.345), 0, 1.1)); geo.computeVertexNormals(); add(new TH.Mesh(geo, steel), act); box(0.0135, 0.0105, 0.0032, HX, 0, zS, dark, act);
    }
    // the coil: a flat trapezoid of copper wire in a plastic frame; its two straight legs lie over opposite poles
    const tail = new TH.Group(); tail.rotation.z = TAIL; act.add(tail);
    { const O = [[0.1, -0.047], [0.226, -0.085], [0.226, 0.085], [0.1, 0.047]], I = [[0.124, -0.022], [0.199, -0.047], [0.199, 0.047], [0.124, 0.022]], N = 8, sh = []; for (let i = 0; i < N; i++) { const f = (u) => O.map((q, k) => [q[0] + (I[k][0] - q[0]) * u, q[1] + (I[k][1] - q[1]) * u]), a = round(f(i / N), 0.024 - 0.014 * (i / N)); a.holes.push(round(f((i + 0.86) / N), 0.024 - 0.014 * ((i + 0.86) / N), new TH.Path())); sh.push(a); } ext(sh, 0.072, 0.028, copper, tail, { seg: 10 }); }
    for (const s of [1, -1]) ext(round([[0.045, 0.045 * s], [0.1, 0.0615 * s], [0.223, 0.0985 * s], [0.231, 0.0885 * s], [0.1, 0.0485 * s], [0.045, 0.02 * s]], 0.006), 0.068, 0.036, dark, tail, { bev: 0.002 });
    ext(round([[0.05, -0.03], [0.1, -0.044], [0.1, 0.044], [0.05, 0.03]], 0.006), 0.068, 0.036, dark, tail);
    // the lower steel plate and its magnet, north under one leg and south under the other (the upper plate is left off)
    const mag = new TH.Group(); mag.position.set(PIV[0] * K, PIV[1] * K, 0); mag.rotation.z = MAGC; g.add(mag);
    const sector = (r0, r1, a0, a1) => { const s = new TH.Shape(); s.absarc(0, 0, r1, a0, a1, false); s.absarc(0, 0, r0, a1, a0, true); s.closePath(); return s; };
    ext(sector(0.095, 0.25, -40 * DEG, 40 * DEG), 0.022, 0.018, plate, mag, { bev: 0.002 }); ext(sector(0.106, 0.243, 0.6 * DEG, 36 * DEG), 0.04, 0.02, S.mat('#b9584a', { metal: 0.55, rough: 0.34, coat: 0.5 }), mag, { bev: 0.002 }); ext(sector(0.106, 0.243, -36 * DEG, -0.6 * DEG), 0.04, 0.02, S.mat('#4c74b4', { metal: 0.55, rough: 0.34, coat: 0.5 }), mag, { bev: 0.002 });
    { const [x, y] = pole(0.243, -46 * DEG), [x2, y2] = pole(0.2, 47 * DEG); for (const q of [[x, y], [x2, y2]]) { cyl(0.014, 0.11, q[0], q[1], 0.057, steel, mag, 28); cyl(0.006, 0.004, q[0], q[1], 0.114, dark, mag, 6); } }
    // ramp just outside the discs, on the path of the heads: they park here, off the surface, when the drive stops
    { const a = armAngle(0.0508), [x, y] = [PIV[0] * K + HX * Math.cos(a), PIV[1] * K + HX * Math.sin(a)], rp = new TH.Group(); rp.position.set(x, y, 0); rp.rotation.z = a; g.add(rp); box(0.02, 0.05, 0.155, 0.045, 0.004, 0.078, cream, rp); for (const z of AZ) box(0.052, 0.05, 0.011, 0.014, 0.004, z, cream, rp); box(0.09, 0.07, 0.02, 0.05, 0.012, 0.01, cream, rp); }
    // the flexible cable from the moving arm to a fixed connector, and the breather filter
    const E = [0.79, -0.115]; { const b = new TH.Group(); b.position.set(0.845, -0.115, 0); g.add(b); box(0.1, 0.2, 0.035, 0, 0, 0.018, plate, b); box(0.052, 0.15, 0.05, 0.01, 0, 0.06, dark, b); boxesRow(b); bolts([[0.03, -0.088, 0.038], [0.03, 0.088, 0.038]], 0.012, 0.01, steel, b, 20); }
    function boxesRow(b) { const im = new TH.InstancedMesh(new TH.BoxGeometry(0.036, 0.0052, 0.003), gold, 13), mx = new TH.Matrix4(); for (let i = 0; i < 13; i++) { mx.makeTranslation(0.01, -0.06 + i * 0.01, 0.0865); im.setMatrixAt(i, mx); } add(im, b, false); }
    { const f = box(0.11, 0.022, 0.12, 0.44, -0.415, 0.062, cream); f.rotation.z = 0.62; }
    const NF = 48, rib = new TH.BufferGeometry(), rp = new Float32Array((NF + 1) * 6), idx = []; for (let i = 0; i < NF; i++) { const q = 2 * i; idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } rib.setAttribute('position', new TH.BufferAttribute(rp, 3)); rib.setIndex(idx); const flex = new TH.Mesh(rib, amber); flex.frustumCulled = false; add(flex);
    const setAngle = (a) => {
      act.rotation.z = a;
      const b = a + 70 * DEG, P0 = [PIV[0] * K + 0.092 * Math.cos(b), PIV[1] * K + 0.092 * Math.sin(b)], d = a + 40 * DEG, V = (x, y) => new TH.Vector3(x, y, 0);
const q = new TH.Vector3(), curve = (h) => new TH.CubicBezierCurve3(V(...P0), V(P0[0] + 0.3 * Math.cos(d), P0[1] + 0.3 * Math.sin(d)), V(E[0] - 0.12, E[1] - h), V(E[0] + 0.02, E[1]));
      let lo = 0.02, hi = 0.9; for (let k = 0; k < 16; k++) { const m = (lo + hi) / 2; if (curve(m).getLength() < 0.62) lo = m; else hi = m; }   // the cable keeps its length: only its sag changes
      const cv = curve((lo + hi) / 2);
      for (let i = 0; i <= NF; i++) { cv.getPoint(i / NF, q); const k = 6 * i; rp[k] = rp[k + 3] = q.x; rp[k + 1] = rp[k + 4] = q.y; rp[k + 2] = 0.05; rp[k + 5] = 0.108; }
      rib.attributes.position.needsUpdate = true; rib.computeVertexNormals();
    };
    setAngle(armAngle(0.033)); S.add(g);
    return { g, spin, act, K, setAngle, P0: E };
  }
  // the coil sits at a fixed angle behind the arms, and the magnet is centered on its mid-stroke position
  const TAIL = 158.5 * (PI / 180), MAGC = (armAngle(0.0205) + armAngle(0.046)) / 2 + TAIL;
  D['hdd-seek'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const rpm = RPMS[v.rpm], r = v.r / 1000;
      // a new gesture starts a new seek from wherever the head was
      if (st.lastR !== undefined && st.lastR !== r) { const now = performance.now(); if (now - (st.tMove ?? -1e9) > 700) st.fromR = st.lastR; st.tMove = now; } st.lastR = r;
      const from = (st.fromR ?? 0.03), ts = seekTime(from, r), lat = latency(rpm), rate = dataRate(r, rpm);
      L.setText(st.cap1, T(tx`A 3.5 inch hard disc with its cover off: three mirror-polished platters on one spindle, and a stack of arms on a pivot carrying a head over each surface. The flat copper coil behind the pivot lies over a magnet, north under one leg and south under the other, so a current through it swings the arms, as in a loudspeaker. The orange arc is one block: after a seek the head waits for it to come round. When the drive stops, the heads park on the ramp. Drag the gold ball to another track. Spin and seek both run 300 times slower than the real thing.`, tx`カバーを外した 3.5 インチのハードディスクです。一本のスピンドルに鏡面仕上げのプラッタが 3 枚あり、ピボットに載ったアームの束が各面の上にヘッドを運びます。ピボットの後ろの平たい銅のコイルは磁石の上にあり、一方の辺の下が N 極、もう一方の下が S 極なので、電流を流すとスピーカーと同じ原理でアームが振れます。オレンジ色の弧は一つのブロックで、シークのあとヘッドはこれが回ってくるのを待ちます。電源を切ると、ヘッドはランプの上に退避します。金色の球を別のトラックへドラッグしてください。回転もシークも、実際の 300 分の 1 の速さです。`));
      L.setText(st.cap2, T(tx`Time to reach a random block: the seek (move the head) plus the wait for the disc to turn the block under it, for each spindle speed. Faster discs cut only the wait.`, tx`ランダムなブロックに達するまでの時間です。シーク（ヘッドの移動）と、円盤が回ってブロックがヘッドの下に来るまでの待ち時間を、回転数ごとに示します。回転を速くしても短くなるのは待ち時間だけです。`));
      L.setText(st.cap3, T(tx`Sequential data rate against track radius. Bits are written at the same spacing everywhere, and an outer track moves faster under the head, so the outside of the disc is more than twice as fast as the inside.`, tx`トラックの半径に対する連続読み出しの速さです。ビットはどこでも同じ間隔で書かれ、外側のトラックほどヘッドの下を速く通るので、円盤の外側は内側の 2 倍以上の速さになります。`));
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const f = L.fig(st.g2, { x: [0, 4], y: [0, 16], aspect: 0.55, maxH: 230, ticksX: RPMS.map((q, i) => [i + 0.5, String(q)]), xlabel: T('spindle speed (rpm); time in milliseconds', '回転数（rpm）、時間はミリ秒') });
      RPMS.forEach((q, i) => { const ms = meanSeek() * 1000, lt = latency(q) * 1000; f.rect(i + 0.2, 0, 0.6, ms, { c: 'c1', fill: 'c1', fo: i === v.rpm ? 0.8 : 0.4 }); f.rect(i + 0.2, ms, 0.6, lt, { c: 'c2', fill: 'c2', fo: i === v.rpm ? 0.8 : 0.4 }); f.text(i + 0.5, ms + lt, fmt(ms + lt, 1), { small: true, dy: -6 }); });
      const g = L.fig(st.g3, { x: [20, 47], y: [0, 320], aspect: 0.5, maxH: 210, xlabel: T('track radius (mm)', 'トラックの半径（mm）'), ylabel: 'MB/s' });
      g.line(L.sample(20.5, 46, 60, (x) => dataRate(x / 1000, rpm) / 1e6), { c: 'c3', w: 2.4 });
      g.handle(v.r, Math.min(320, rate / 1e6), { c: 'hl', axis: 'x', bounds: [20.5, 46, 0, 320], label: T('track', 'トラック'), onDrag: (x) => { ctx.set('r', clamp(Math.round(x * 2) / 2, 20.5, 46)); } });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', kind: 'fill', label: T('mean seek', '平均シーク') }, { c: 'c2', kind: 'fill', label: T('mean rotational wait (half a turn)', '平均の回転待ち（半回転）') }, { c: 'c3', label: T('data rate', 'データ転送速度') }]);
      ctx.readout([
        { k: T(tx`this seek, from ${fmt(from * 1000, 1)} to ${fmt(v.r, 1)} mm`, tx`今回のシーク（${fmt(from * 1000, 1)} mm から ${fmt(v.r, 1)} mm へ）`), v: tx`\(${fmt(ts * 1000, 2)}\ \mathrm{ms}\)` },
        { k: T('mean wait for the disc', '円盤の平均待ち時間'), v: tx`\(${fmt(lat * 1000, 2)}\ \mathrm{ms}\)` },
        { k: T('random reads per second (mean seek + wait)', '毎秒のランダム読み出し回数（平均シーク + 待ち）'), v: fmt(hddIops(rpm), 0), tone: 'key' },
        { k: T('speed of the track under the head, data rate', 'ヘッドの下のトラックの速さ、転送速度'), v: tx`\(${fmt((rpm / 60) * TAU * r * 3.6, 0)}\ \mathrm{km/h},\ ${fmt(rate / 1e6, 0)}\ \mathrm{MB/s}\)` },
      ], T('Every random read costs about a hundredth of a second of mechanical motion, so a disc manages roughly a hundred of them a second however large it is. That single number is why operating systems feel different on a disc and on flash.', 'ランダムな読み出しは 1 回ごとに約 100 分の 1 秒の機械的な動きを必要とするので、どれほど大容量でも、ディスクがこなせるのは毎秒 100 回程度です。ディスクとフラッシュで OS の体感が違うのは、このただ一つの数のためです。'));
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.88 : 0.78, maxH: 560, camera: [0.62, -1.95, 2.35], target: [0.225, -0.015, 0.03], fov: 27.5, keyDir: [0.55, 0.62, 1.25],
        // a large soft box behind the drive, mirrored in the platters
        strips: [[1.8, 0.9, 0xfff6ea, 3.0, [-0.55, 0.7, 0.45]], [0.3, 1.8, 0xe6eeff, 3.0, [0.88, 0.2, -0.4]], [1.6, 0.7, 0xffffff, 0.8, [0.2, 0.15, 0.97]], [5.2, 5.2, 0xfffaf2, 0.6, [0, -1, 0.001], true], [2.0, 1.2, 0xf4f8ff, 1.15, [-0.42, 0.72, -0.62], true]],
        label: T('3D hard disc drive with spinning platters and a seeking arm. Drag to rotate; drag the gold ball to move the head.', '回転するプラッタとシークするアームをもつ 3D のハードディスク。ドラッグで回転でき、金色の球をドラッグするとヘッドが動きます。'),
        init(S) {
          st.flat = false; st.dr = buildDrive(S); st.ang = armAngle(st.cur0 ?? 0.03); st.spinA = 0.9;
          const K = st.dr.K, TH = S.THREE, zH = 0.2;
          st.hdl = S.handle([0, 0, zH], { r: 0.026, c: 'hl', plane: [[0, 0, 1], [0, 0, zH]], onDrag: (q) => {
            // the ball rides on the arc of the head: find the track whose head position is nearest
            const a0 = armAngle(0.0205), a1 = armAngle(0.046); let a = Math.atan2(q.y - PIV[1] * K, q.x - PIV[0] * K); while (a < a0 - 1) a += TAU; while (a > a1 + 1) a -= TAU; a = clamp(a, a0, a1);
            const rr = clamp(Math.hypot(PIV[0] + LA * Math.cos(a), PIV[1] + LA * Math.sin(a)), 0.0205, 0.046); st.ctx.set('r', Math.round(rr * 2000) / 2); return [(PIV[0] + LA * Math.cos(st.ang)) * K, (PIV[1] + LA * Math.sin(st.ang)) * K, zH];
          } });
          st.stem = S.lines([], { c: 'hl', opacity: 0.9, w: 1.6 }); st.trk = S.lines([], { c: 'hl', opacity: 0.95, w: 1.8 });
          st.blk = S.lines([], { c: 'c2', opacity: 1, w: 5, add: false }); st.dr.spin.add(st.blk);
          const o = { small: true }; S.label(T('platters', 'プラッタ'), [-0.62, 0.62, 0.2], { ...o, to: [-0.28, 0.2, 0.127] }); S.label((ctx.host.clientWidth || 900) < 560 ? T('voice coil', 'ボイスコイル') : T('voice coil and magnet', 'ボイスコイルと磁石'), [(ctx.host.clientWidth || 900) < 560 ? 0.2 : 0.42, 0.78, 0.2], { ...o, align: 'middle', to: [0.655, 0.35, 0.1] });
          S.label(T('flexible cable', 'フレキシブルケーブル'), [1.05, -0.62, 0.1], { ...o, align: 'middle', to: [0.735, -0.27, 0.1] }); st.lh = S.label(T('head', 'ヘッド'), [0, 0, 0], { ...o, align: 'end', to: [0, 0, 0] }); S.label(T('ramp', 'ランプ'), [0.55, -0.62, 0.15], { ...o, align: 'middle', to: [0.43, -0.285, 0.145] });
          const place = () => { const x = (PIV[0] + LA * Math.cos(st.ang)) * K, y = (PIV[1] + LA * Math.sin(st.ang)) * K; st.dr.setAngle(st.ang); st.dr.spin.rotation.z = st.spinA; st.hdl.at([x, y, zH]); st.stem.update([[[x, y, 0.14], [x, y, zH]]]); st.lh.set([x - 0.16, y - 0.3, 0.2]); st.lh.point([x, y, 0.142]); };
          st.place = place;
          S.animate((dt) => {
            const d = Math.min(dt, 0.05); if (S.reduced()) { st.ang = armAngle(st.cur ?? 0.03); place(); return false; }
            st.spinA = (st.spinA + (d * (st.rpm / 60) * TAU) / SLOW) % TAU;
            const sk = st.seek; if (sk) { sk.t += d; const u = sk.t / sk.T; st.ang = sk.a0 + (sk.a1 - sk.a0) * seekProgress(u); if (u >= 1) st.seek = null; }
            place(); return true;
          });
        },
        update(S) {
          const K = st.dr.K, tgt = armAngle(r), rNow = Math.hypot(PIV[0] + LA * Math.cos(st.ang), PIV[1] + LA * Math.sin(st.ang)), z = 0.1272, arc = (a, b, n) => L.seq(n, (i) => [a + ((b - a) * i) / n, a + ((b - a) * (i + 1)) / n].map((t) => [r * K * Math.cos(t), r * K * Math.sin(t), z]));
          st.cur = r; st.rpm = rpm;
          st.trk.update(arc(0, TAU, 160)); st.blk.update(arc(0, 0.2, 8));
          if (S.reduced() || S.wrap.classList.contains('is-dragging') || Math.abs(tgt - st.ang) < 1e-5) { st.ang = tgt; st.seek = null; } else st.seek = { a0: st.ang, a1: tgt, t: 0, T: Math.max(0.05, seekTime(rNow, r) * SLOW) };
          st.place(); S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const f2 = L.fig(st.v3, { x: [-55, 125], y: [-58, 58], equal: true, maxH: 380, axes: false, grid: false });
          f2.rect(-51.5, -50.8, 147, 101.6, { c: 'muted', fill: 'muted', fo: 0.15 }); f2.circle(0, 0, 47.5, { c: 'ink', w: 2 }); f2.circle(0, 0, 12.5, { c: 'ink', w: 2 }); f2.circle(0, 0, v.r, { c: 'hl', w: 2 });
          const p = headPos(r); f2.line([[PIV[0] * 1000, PIV[1] * 1000], [p[0] * 1000, p[1] * 1000]], { c: 'c1', w: 6 }); f2.dot(p[0] * 1000, p[1] * 1000, { c: 'hl', r: 5 });
        },
      });
    },
  };

  /* ================= 2. flash: levels of trapped charge ================= */
  D['nand-levels'] = {
    render(ctx, v) {
      const bits = v.bits, cycles = Math.round(10 ** v.lc), lv = levels(bits, cycles, v.mo), refs = defaultRefs(lv), n = lv.length;
      const ki = clamp(Math.round(ctx.state.ki ?? Math.floor((n - 1) / 2)), 0, n - 2), use = refs.slice(); use[ki] += v.dv;
      const ber = rber(lv, use, bits), ber0 = rber(lv, refs, bits);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Each flash cell is a transistor with a little charge trapped in an insulated layer, which shifts the gate voltage at which it switches on. Storing \(${bits}\) bit${bits > 1 ? 's' : ''} means telling \(${n}\) such threshold voltages apart. The curves show how the cells of each level are spread; the dashed lines are the read reference voltages. ${bits <= 3 ? 'Neighboring levels differ in a single bit, so a cell misread by one level costs only one bit; an erased cell, on the left, reads as all ones. ' : ''}Drag the gold line.`, tx`フラッシュの各セルは、絶縁された層に少量の電荷を閉じ込めたトランジスタで、その電荷がオンになるゲート電圧をずらします。\(${bits}\) ビットを記憶するとは、\(${n}\) 通りのしきい値電圧を見分けることです。曲線は各レベルのセルの広がりを、破線は読み出しの参照電圧を示します。${bits <= 3 ? '隣り合うレベルは 1 ビットだけ違うので、一つ隣のレベルに読み誤っても失うのは 1 ビットだけです。左端の消去されたセルは、すべて 1 と読まれます。' : ''}金色の線をドラッグしてください。`));
      const peak = 1 / (Math.min(...lv.slice(1).map((q) => q.sigma)) * Math.sqrt(TAU)), top = 1.24 * peak;
      const f = L.fig(c1, { x: [-3, 6.4], y: [0, top], ticksY: [], aspect: 0.72, maxH: 360, xlabel: T(tx`threshold voltage \(V_{\rm th}\) (V)`, tx`しきい値電圧 \(V_{\rm th}\)（V）`), ylabel: T('number of cells', 'セルの数') });
      const pdf = (q, x) => Math.exp(-0.5 * ((x - q.mean) / q.sigma) ** 2) / (q.sigma * Math.sqrt(TAU));
      lv.forEach((q, i) => { const pts = L.sample(q.mean - 4.5 * q.sigma, q.mean + 4.5 * q.sigma, 60, (x) => Math.min(top, pdf(q, x))); f.area(pts, { c: i % 2 ? 'c1' : 'c3', fo: 0.3, base: 0 }); f.line(pts, { c: i % 2 ? 'c1' : 'c3', w: 1.6 }); });
      use.forEach((x, i) => { if (i !== ki) f.vline(x, { c: 'muted', dash: '4 3', w: 1.2 }); });
      f.vline(use[ki], { c: 'hl', dash: '4 3', w: 1.8 });
      f.handle(use[ki], top * 0.5, { c: 'hl', axis: 'x', bounds: [-2.8, 6.2, 0, top], label: T('read reference', '読み出し参照電圧'), onDrag: (x) => {
        let best = 0, bd = 9; refs.forEach((q, i) => { const d = Math.abs(q - x); if (d < bd) { bd = d; best = i; } });
        if (Math.abs(x - use[ki]) > 0.25 && best !== ki) { ctx.state.ki = best; ctx.set('dv', 0); } else ctx.set('dv', clamp(Math.round((x - refs[ki]) * 100) / 100, -0.5, 0.5));
      } });
      if (bits <= 3) lv.forEach((q, i) => f.text(q.mean, Math.min(peak, pdf(q, q.mean)), ((n - 1) ^ i ^ (i >> 1)).toString(2).padStart(bits, '0'), { small: true, dy: f.small && i % 2 ? -19 : -6 }));
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Raw bit error rate against program and erase cycles for one to four bits per cell, after the chosen retention time. Above the dashed line the error-correcting code can no longer recover the data. More bits per cell means narrower gaps and a shorter life.`, tx`1 セルあたり 1 から 4 ビットについて、選んだ保持時間の後の生のビット誤り率を、書き込みと消去の回数に対して描いています。破線より上では、誤り訂正符号でもデータを復元できません。1 セルあたりのビット数が多いほどすき間が狭く、寿命が短くなります。`));
      const g = L.fig(c2, { x: [1, 5], y: [-12, 0], pad: { l: c2.clientWidth < 520 ? 42 : 50, r: 22, t: 14, b: 44 }, aspect: 0.72, maxH: 360, xlabel: T('program/erase cycles', '書き込み・消去の回数'), ticksX: [[1, '10'], [2, '100'], [3, '1k'], [4, '10k'], [5, '100k']], ticksY: [[-12, '10⁻¹²'], [-9, '10⁻⁹'], [-6, '10⁻⁶'], [-3, '10⁻³'], [0, '1']] });
      g.hline(Math.log10(ECC_LIMIT), { c: 'ink', dash: '5 4' }); g.text(1.1, Math.log10(ECC_LIMIT), T('limit of error correction', '誤り訂正の限界'), { small: true, anchor: 'start', dy: -6 });
      ['c3', 'c1', 'c2', 'c4'].forEach((c, b) => g.line(L.sample(1, 5, 60, (x) => { const q = levels(b + 1, 10 ** x, v.mo); const y = Math.log10(Math.max(1e-13, rber(q, defaultRefs(q), b + 1))); return y < -12 ? NaN : Math.min(y, 0); }), { c, w: b + 1 === bits ? 3 : 1.6 }));
      g.dot(clamp(v.lc, 1, 5), clamp(Math.log10(Math.max(1e-13, ber0)), -12, 0), { c: 'hl', r: 5.5 });
      L.legend(ctx.host, [{ c: 'c3', label: T('SLC, 1 bit', 'SLC（1 ビット）') }, { c: 'c1', label: T('MLC, 2 bits', 'MLC（2 ビット）') }, { c: 'c2', label: T('TLC, 3 bits', 'TLC（3 ビット）') }, { c: 'c4', label: T('QLC, 4 bits', 'QLC（4 ビット）') }]);
      const sci = (x) => (x < 1e-12 ? tx`<10^{-12}` : x >= 0.001 ? fmt(x, 4) : (() => { const [m, e] = x.toExponential(1).split('e'); return tx`${m}\times10^{${Number(e)}}`; })());
      ctx.readout([
        { k: T('levels, gap between neighbors', 'レベル数、隣どうしの間隔'), v: tx`\(${n},\ ${fmt(n > 2 ? (VWIN[1] - VWIN[0]) / (n - 2) : 4.5, 2)}\ \mathrm{V}\)` },
        { k: T('spread of one level (standard deviation)', '一つのレベルの広がり（標準偏差）'), v: tx`\(${fmt(lv[n - 1].sigma * 1000, 0)}\ \mathrm{mV}\)` },
        { k: T('raw bit error rate with these references', 'この参照電圧での生のビット誤り率'), v: tx`\(${sci(ber)}\)`, tone: ber < ECC_LIMIT ? 'good' : 'warn' },
        { k: T('with the best references', '最適な参照電圧での値'), v: tx`\(${sci(ber0)}\)`, tone: 'key' },
      ], T('A drive never trusts a single read. It stores extra check bits with every page, moves its reference voltages to follow the drifting levels, and retires blocks whose error rate creeps towards the limit. The curves here are a simple Gaussian model with representative numbers.', 'ドライブは一度の読み出しをそのまま信用しません。各ページに検査用のビットを余分に記憶し、ずれていくレベルを追って参照電圧を動かし、誤り率が限界に近づいたブロックは使うのをやめます。ここでの曲線は、代表的な数値を使った単純なガウス分布のモデルです。'));
    },
  };

  /* ================= 3. the same job on three drives ================= */
  D['storage-latency'] = {
    render(ctx, v) {
      const bytes = 2 ** v.lg, rnd = v.rnd / 100, q = 2 ** v.lq, rpm = 7200, res = [0, 1, 2].map((d) => jobTime(d, bytes, rnd, q, rpm));
      const names = [T('hard disc, 7200 rpm', 'ハードディスク（7200 rpm）'), T('SATA SSD', 'SATA SSD'), T('NVMe SSD', 'NVMe SSD')];
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const human = (b) => (b >= 2 ** 30 ? fmt(b / 2 ** 30, 1) + ' GiB' : fmt(b / 2 ** 20, 0) + ' MiB');
      const dur = (s) => (s >= 3600 ? fmt(s / 3600, 1) + ' h' : s >= 60 ? fmt(s / 60, 1) + ' min' : s >= 1 ? fmt(s, 2) + ' s' : fmt(s * 1000, 1) + ' ms');
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Time to read ${human(bytes)}, with ${fmt(v.rnd, 0)}% of it scattered in 4 KiB pieces and the rest in one run, on three kinds of drive. The axis is logarithmic: each gridline is ten times longer. Drag the gold point in the other figure to change how scattered the data is.`, tx`${human(bytes)} を読むのにかかる時間を、三種類のドライブで比べます。データの ${fmt(v.rnd, 0)}% は 4 KiB の断片に散らばり、残りは一続きです。軸は対数で、目盛り一つごとに 10 倍長くなります。もう一方の図の金色の点をドラッグして、データの散らばり具合を変えてください。`));
      const f = L.fig(c1, { x: [-3, 5], y: [0, 3.05], pad: { l: 16, r: 22, t: 10, b: 44 }, aspect: 0.6, maxH: 300, xlabel: T('time', '時間'), ticksX: c1.clientWidth < 420 ? [[-3, '1 ms'], [-1, '0.1 s'], [1, '10 s'], [3, '17 min'], [5, '28 h']] : [[-3, '1 ms'], [-2, '10 ms'], [-1, '0.1 s'], [0, '1 s'], [1, '10 s'], [2, '100 s'], [3, '17 min'], [4, '2.8 h'], [5, '28 h']], ticksY: [] });
      res.forEach((q2, i) => {
        const x = clamp(Math.log10(Math.max(q2.time, 1e-3)), -3, 5), c = ['c2', 'c1', 'c3'][i], y = 2 - i, right = x > 1.6;
        f.text(-3, y + 0.77, names[i], { small: true, anchor: 'start', dx: 2, layer: 'main' }); f.rect(-3, y + 0.16, Math.max(x + 3, 0.03), 0.5, { c, fill: c, fo: 0.65 });
        f.text(x, y + 0.41, dur(q2.time), { small: true, anchor: right ? 'end' : 'start', dx: right ? -8 : 8, dy: 4 });
      });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`How the time grows as the read becomes more scattered. Flash barely notices; the disc slows by a factor of thousands, because every scattered piece costs a seek and half a turn.`, tx`読み出しが散らばるにつれて、時間がどう増えるかを示します。フラッシュはほとんど影響を受けませんが、ディスクは数千倍遅くなります。散らばった断片一つごとに、シークと半回転が必要になるからです。`));
      const g = L.fig(c2, { x: [0, 100], y: [-3, 5], pad: { l: c2.clientWidth < 520 ? 44 : 50, r: 20, t: 14, b: 44 }, aspect: 0.6, maxH: 300, xlabel: T('random share of the data (%)', 'ランダムな部分の割合（%）'), ticksY: [[-2, '10 ms'], [0, '1 s'], [2, '100 s'], [4, '2.8 h']] });
      [0, 1, 2].forEach((d) => g.line(L.sample(0, 100, 100, (x) => clamp(Math.log10(Math.max(1e-3, jobTime(d, bytes, x / 100, q, rpm).time)), -3, 5)), { c: ['c2', 'c1', 'c3'][d], w: 2.4 }));
      g.handle(v.rnd, clamp(Math.log10(Math.max(1e-3, res[0].time)), -3, 5), { c: 'hl', axis: 'x', bounds: [0, 100, -3, 5], label: T('random share', 'ランダムな割合'), onDrag: (x) => ctx.set('rnd', clamp(Math.round(x), 0, 100)) });
      L.legend(ctx.host, [{ c: 'c2', label: names[0] }, { c: 'c1', label: names[1] }, { c: 'c3', label: names[2] }]);
      ctx.readout([
        { k: T('random 4 KiB reads per second: disc, SATA, NVMe', '毎秒のランダム 4 KiB 読み出し：ディスク、SATA、NVMe'), v: res.map((q2) => fmt(q2.iops, 0)).join(', '), tone: 'key' },
        { k: T('sequential rate (MB/s)', '連続読み出しの速さ（MB/s）'), v: res.map((q2) => fmt(q2.seqRate / 1e6, 0)).join(', ') },
        { k: T('NVMe advantage over the disc for this job', 'この作業での NVMe のディスクに対する優位'), v: tx`\(${fmt(res[0].time / res[2].time, 0)}\times\)` },
        { k: T('requests in flight (queue depth)', '同時に出している要求の数（キュー深度）'), v: String(q) },
      ], T('A SATA SSD is held back by its interface, designed for discs: one queue of 32 commands and 600 MB/s. NVMe talks to flash over PCIe with thousands of queues, which is why its gain is largest when many requests are in flight at once.', 'SATA SSD は、ディスク向けに設計されたインターフェースに足を引っ張られます。キューは 32 コマンドが一本だけで、速さは 600 MB/s までです。NVMe は PCIe を通して数千本のキューでフラッシュと話すので、多数の要求が同時に出ているときほど差が大きくなります。'));
    },
  };
})();
