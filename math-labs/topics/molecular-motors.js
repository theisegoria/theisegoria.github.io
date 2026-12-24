'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const mod = (x, m) => ((x % m) + m) % m;
  const tm = (x, d) => String(fmt(x, d)).replace(/−/g, '-');   // a number inside TeX

  /* ================= models (no DOM). Units: nm, pN, pN nm = 1e-21 J, seconds, kelvin ================= */
  const KB = 0.01380649, QE = 0.1602176634 /* pN nm per mV per charge */, FAR = 96485.332, RG = 8.314463;

  /* ---- 1. ATP synthase: c protons carry the rotor round once, and one turn makes three ATP ---- */
  const SY = { T: 310.15, dG0: 30.5e3, Pi: 0.005, sizes: [8, 10, 14, 15] };
  function synthase(c, dp, ratio) {
    const dGp = SY.dG0 + RG * SY.T * Math.log(ratio / SY.Pi);       // J/mol of ATP, free energy of phosphorylation
    const inE = (c * FAR * dp) / 1000, out = 3 * dGp, net = inE - out;
    return { c, dGp, inE, out, net, perATP: c / 3, dpEq: (3 * dGp * 1000) / (c * FAR), torque: (c * QE * dp) / TAU, dir: Math.abs(net) < 1 ? 0 : Math.sign(net) };
  }
  // One catalytic pocket, as a function of the rotor's angle psi measured from the direction in which that pocket stands open.
  // Turning forward (psi rising) it opens, takes up ADP and phosphate, closes on them, joins them, and opens to let ATP go.
  const openness = (psi) => { const a = Math.abs(mod(psi + 180, 360) - 180); return a < 75 ? 0.5 * (1 + Math.cos((PI * a) / 75)) : 0; };
  function pocket(psi) {
    const p = mod(psi, 360), o = openness(p);
    if (p < 12) return { open: o, what: 'empty', s: 0, name: 0 };
    if (p < 58) return { open: o, what: 'in', s: (p - 12) / 46, name: 0 };
    if (p < 200) return { open: o, what: 'adp', s: 1, name: p < 120 ? 1 : 2 };
    if (p < 220) return { open: o, what: 'join', s: (p - 200) / 20, name: 2 };
    if (p < 305) return { open: o, what: 'atp', s: 1, name: 2 };
    return { open: o, what: 'out', s: (p - 305) / 55, name: 0 };
  }
  const BETA_AZ = [-30, 90, 210];                                   // directions of the three beta subunits, degrees
  const atpMade = (theta) => BETA_AZ.reduce((s, a) => s + Math.floor((theta - a) / 360 + 1e-9) - Math.floor(-a / 360 + 1e-9), 0);

  /* ---- 2. the ratchet and pawl (Feynman): one tooth forward costs eps + L theta from the vane box, one tooth back costs eps from the pawl ---- */
  const RT = { eps: 3 * KB * 300, N: 12 };                           // pawl energy: 3 kT at 300 K
  function ratchet(T1, T2, x) {                                       // x = L theta / eps
    const a = Math.exp((-RT.eps * (1 + x)) / (KB * T1)), b = Math.exp(-RT.eps / (KB * T2));
    const xs = T1 / T2 - 1, eta = x > 0 && a > b ? x / (1 + x) : 0;
    return { a, b, net: a - b, xs, eta, carnot: T1 > T2 ? 1 - T2 / T1 : 0, W: x * RT.eps, Q1: (1 + x) * RT.eps, Q2: RT.eps };
  }
  const lcg = (seed) => { let s = seed >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };
  // exact stochastic run (Gillespie): [time in units of tau, teeth gained]
  function ratchetRun(T1, T2, x, tMax, seed) {
    const { a, b } = ratchet(T1, T2, x), r = lcg(seed * 7919 + 17), k = a + b, out = [[0, 0]]; let t = 0, n = 0;
    r(); r();
    while (out.length < 4000) { t += -Math.log(1 - r()) / k; if (t > tMax) break; n += r() < a / k ? 1 : -1; out.push([t, n]); }
    return out;
  }
  // tooth profile and pawl. In the wheel's frame the radius climbs from ROOT to TIP over one tooth and drops at once.
  const WH = { TIP: 1, ROOT: 0.76, N: 12, piv: [1.3, 1.4], len: 0, q0: 0 };
  const TH = TAU / WH.N;
  // the pawl swings about a pin at piv = [along the tangent, along the radius]; its nose rests on the top of the wheel
  const noseAt = (q) => [WH.piv[0] + WH.len * Math.sin(q), WH.piv[1] - WH.len * Math.cos(q)];
  { const n0 = [0, WH.ROOT]; WH.len = Math.hypot(n0[0] - WH.piv[0], n0[1] - WH.piv[1]); WH.q0 = Math.atan2(n0[0] - WH.piv[0], -(n0[1] - WH.piv[1])); }
  const profile = (u) => lerp(WH.ROOT, WH.TIP, clamp(u / TH, 0, 1));
  // the pawl's angle when the wheel has turned by phi (0 at a notch, TH just before the next click): the nose lies on the profile
  function pawlAngle(phi) {
    const f = (q) => { const p = noseAt(q); return Math.hypot(p[0], p[1]) - profile(Math.atan2(p[0], p[1]) + phi); };
    let lo = WH.q0 + 0.02, hi = WH.q0 - 0.45; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (f(m) < 0) lo = m; else hi = m; } return (lo + hi) / 2;
  }

  /* ---- 3. kinesin: step rate from Schnitzer, Visscher and Block (2000), forward to backward ratio from Carter and Cross (2005) ---- */
  const KN = { d: 8.2, kT: KB * 298, k0: 103, kb0: 1.3, qc: 0.0062, qb: 0.04, del: 3.7, R0: 802, slope: 0.95, dG: 21.6 * KB * 298, kap: 0.35 };
  function kinesin(F, A) {                                            // F in pN against the walk, A = [ATP] in micromolar
    const e = Math.exp((F * KN.del) / KN.kT), kcat = KN.k0 / (1 - KN.qc + KN.qc * e), kb = KN.kb0 / (1 - KN.qb + KN.qb * e), Km = kcat / kb;
    const k = (kcat * A) / (A + Km), R = KN.R0 * Math.exp(-KN.slope * F), pf = R / (1 + R), v = KN.d * k * (2 * pf - 1);
    return { kcat, Km, k, R, pf, v, stall: Math.log(KN.R0) / KN.slope, work: F * KN.d, eff: (F * KN.d * (2 * pf - 1)) / KN.dG, sig: Math.sqrt(KN.kT / KN.kap) };
  }
  function kinesinRun(F, A, steps, seed) { const K = kinesin(F, A), r = lcg(seed * 104729 + 5), out = [[0, 0]]; let t = 0, n = 0; r(); r(); for (let i = 0; i < steps; i++) { t += -Math.log(1 - r()) / K.k; n += r() < K.pf ? 1 : -1; out.push([t, n]); } return out; }
  // hand over hand: offset (nm) of the moving head from the bound one, for s from 0 to 1 of a forward step; side = +1 or -1
  const STEP = { d: 8.2, side: 5.6, lift: 2.0, jz: 5.7, hz: 2.55, nl: [0.2, 0, 1.75], nlMax: 5.7 };
  const swing = (s, side) => { const e = smooth(s), b = Math.sin(PI * e); return [lerp(-STEP.d, STEP.d, e), side * STEP.side * b, STEP.lift * b]; };
  const junction = (s, side) => { const e = smooth(s), b = Math.sin(PI * e); return [lerp(-STEP.d / 2, STEP.d / 2, e), side * 1.9 * b, STEP.jz + 0.9 * b]; };

  /* ================= molecular surfaces: residue-sized beads and a smooth skin over them (surface nets) ================= */
  const h3 = (x, y, z) => { let h = (x * 374761393 + y * 668265263 + z * 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
  const vnoise = (x, y, z) => {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), u = smooth(x - xi), v = smooth(y - yi), w = smooth(z - zi), c = (a, b, d) => h3(xi + a, yi + b, zi + d);
    return lerp(lerp(lerp(c(0, 0, 0), c(1, 0, 0), u), lerp(c(0, 1, 0), c(1, 1, 0), u), v), lerp(lerp(c(0, 0, 1), c(1, 0, 1), u), lerp(c(0, 1, 1), c(1, 1, 1), u), v), w) * 2 - 1;
  };
  // fill a shape (sdf < 0 inside, in nm) with beads on a jittered close-packed grid; beads are flat [x, y, z, r, ...]
  function pack(sdf, box, d = 0.5, rb = 0.4, seed = 1) {
    const r = lcg(seed * 31 + 7), out = [], h = d * 0.8165; let layer = 0;
    for (let z = box[4]; z <= box[5]; z += h, layer++) {
      let row = 0;
      for (let y = box[2] + (layer % 2) * d * 0.2887; y <= box[3]; y += d * 0.866, row++) for (let x = box[0] + ((row + layer) % 2) * d * 0.5; x <= box[1]; x += d) {
        const p = [x + (r() - 0.5) * d * 0.55, y + (r() - 0.5) * d * 0.55, z + (r() - 0.5) * d * 0.55], q = r();
        if (sdf(p[0], p[1], p[2]) < -0.72 * rb) out.push(p[0], p[1], p[2], rb * (0.86 + 0.28 * q));
      }
    }
    return out;
  }
  // an alpha helix along a path (list of points): 0.15 nm and 100 degrees a residue, backbone and side-chain beads
  function helix(path, o = {}) {
    const seg = [0]; for (let i = 1; i < path.length; i++) seg.push(seg[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1], path[i][2] - path[i - 1][2]));
    const len = seg[seg.length - 1], n = Math.floor(len / 0.15), r = lcg((o.seed ?? 3) * 13), out = o.out ?? [], rad = o.r ?? 0.36, br = o.bead ?? 0.27;
    let k = 1;
    for (let i = 0; i <= n; i++) {
      const s = Math.min(len, i * 0.15); while (k < path.length - 1 && seg[k] < s) k++;
      const a = path[k - 1], b = path[k], f = (s - seg[k - 1]) / Math.max(1e-9, seg[k] - seg[k - 1]), t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], tl = Math.hypot(...t) || 1; t[0] /= tl; t[1] /= tl; t[2] /= tl;
      const c = [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)], ref = Math.abs(t[0]) < 0.8 ? [1, 0, 0] : [0, 1, 0], dt = ref[0] * t[0] + ref[1] * t[1] + ref[2] * t[2];
      const n1 = [ref[0] - dt * t[0], ref[1] - dt * t[1], ref[2] - dt * t[2]], nl = Math.hypot(...n1); n1[0] /= nl; n1[1] /= nl; n1[2] /= nl;
      const n2 = [t[1] * n1[2] - t[2] * n1[1], t[2] * n1[0] - t[0] * n1[2], t[0] * n1[1] - t[1] * n1[0]], an = i * 100 * DEG + (o.ph ?? 0), ca = Math.cos(an), sa = Math.sin(an);
      out.push(c[0] + 0.14 * (ca * n1[0] + sa * n2[0]), c[1] + 0.14 * (ca * n1[1] + sa * n2[1]), c[2] + 0.14 * (ca * n1[2] + sa * n2[2]), 0.27);
      const q = rad * (0.88 + 0.24 * r()); out.push(c[0] + q * (ca * n1[0] + sa * n2[0]), c[1] + q * (ca * n1[1] + sa * n2[1]), c[2] + q * (ca * n1[2] + sa * n2[2]), br * (0.85 + 0.35 * r()));
    }
    return out;
  }
  // the skin: iso-surface of summed Gaussians, one vertex a cell, with normals from the field and a shade for the crevices
  const EDGES = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]];
  function skin(beads, h = 0.25, o = {}) {
    const K = o.k ?? 1.9, n = beads.length / 4, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; let rm = 0;
    for (let i = 0; i < n; i++) { for (let a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], beads[4 * i + a]); hi[a] = Math.max(hi[a], beads[4 * i + a]); } rm = Math.max(rm, beads[4 * i + 3]); }
    const pad = rm * 1.9 + 2 * h; for (let a = 0; a < 3; a++) { lo[a] -= pad; hi[a] += pad; }
    const [nx, ny, nz] = [0, 1, 2].map((a) => Math.ceil((hi[a] - lo[a]) / h) + 1), sy = nx, sz = nx * ny, F = new Float32Array(sz * nz);
    for (let i = 0; i < n; i++) {
      const cx = (beads[4 * i] - lo[0]) / h, cy = (beads[4 * i + 1] - lo[1]) / h, cz = (beads[4 * i + 2] - lo[2]) / h, r = beads[4 * i + 3] / h, R = r * 1.85, ir2 = 1 / (r * r);
      for (let z = Math.max(0, Math.ceil(cz - R)); z <= Math.min(nz - 1, cz + R); z++) for (let y = Math.max(0, Math.ceil(cy - R)); y <= Math.min(ny - 1, cy + R); y++) {
        const q = (z - cz) ** 2 + (y - cy) ** 2; if (q > R * R) continue;
        for (let x = Math.max(0, Math.ceil(cx - R)); x <= Math.min(nx - 1, cx + R); x++) { const d2 = (q + (x - cx) ** 2) * ir2; if (d2 < 3.42) F[z * sz + y * sy + x] += Math.exp(-K * (d2 - 1)); }
      }
    }
    const at = (x, y, z) => {
      x = clamp(x, 0, nx - 1.001); y = clamp(y, 0, ny - 1.001); z = clamp(z, 0, nz - 1.001); const i = x | 0, j = y | 0, k = z | 0, u = x - i, v = y - j, w = z - k, q = k * sz + j * sy + i;
      return lerp(lerp(lerp(F[q], F[q + 1], u), lerp(F[q + sy], F[q + sy + 1], u), v), lerp(lerp(F[q + sz], F[q + sz + 1], u), lerp(F[q + sz + sy], F[q + sz + sy + 1], u), v), w);
    };
    const id = new Int32Array(sz * nz).fill(-1), pos = [], nor = [], shade = [], idx = [], off = [0, 1, sy, sy + 1, sz, sz + 1, sz + sy, sz + sy + 1], g = new Float32Array(8), w = (o.reach ?? 0.5) / h;
    for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
      const q = z * sz + y * sy + x; let m = 0; for (let c = 0; c < 8; c++) { g[c] = F[q + off[c]] - 1; if (g[c] > 0) m |= 1 << c; }
      if (m === 0 || m === 255) continue;
      let px = 0, py = 0, pz = 0, k = 0;
      for (const [a, b] of EDGES) { if (((m >> a) & 1) === ((m >> b) & 1)) continue; const t = g[a] / (g[a] - g[b]); px += (a & 1) + t * ((b & 1) - (a & 1)); py += ((a >> 1) & 1) + t * (((b >> 1) & 1) - ((a >> 1) & 1)); pz += (a >> 2) + t * ((b >> 2) - (a >> 2)); k++; }
      const X = x + px / k, Y = y + py / k, Z = z + pz / k; id[q] = pos.length / 3; pos.push(lo[0] + X * h, lo[1] + Y * h, lo[2] + Z * h);
      let gx = at(X - 0.7, Y, Z) - at(X + 0.7, Y, Z), gy = at(X, Y - 0.7, Z) - at(X, Y + 0.7, Z), gz = at(X, Y, Z - 0.7) - at(X, Y, Z + 0.7); const gl = Math.hypot(gx, gy, gz) || 1; gx /= gl; gy /= gl; gz /= gl; nor.push(gx, gy, gz);
      let s = 0; for (const e of [1, 1.8]) s += Math.min(2, at(X + gx * w * e, Y + gy * w * e, Z + gz * w * e)); shade.push(1 / (1 + 0.55 * s));
    }
    const quad = (a, b, c, d, fl) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (fl) idx.push(a, c, b, a, d, c); else idx.push(a, b, c, a, c, d); };
    for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) {
      const q = z * sz + y * sy + x, s = F[q] > 1;
      if (s !== F[q + 1] > 1) quad(id[q - sy - sz], id[q - sz], id[q], id[q - sy], !s);
      if (s !== F[q + sy] > 1) quad(id[q - 1 - sz], id[q - 1], id[q], id[q - sz], !s);
      if (s !== F[q + sz] > 1) quad(id[q - 1 - sy], id[q - sy], id[q], id[q - 1], !s);
    }
    return { pos, nor, shade, idx };
  }

  /* ---------------- ATP synthase, built in nanometers: membrane mid-plane z = 0, catalytic head above ---------------- */
  const AS = { zc: 11.1, hz: 4.5, R: 5.0, hr: 4.75, hz0: 9.1, open: 28 * DEG, aAz: -50, bAz0: -24, bAz1: -3 };
  const tab = (P) => (x) => { if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) return lerp(P[i - 1][1], P[i][1], (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0])); return P[P.length - 1][1]; };
  const rOut = (z) => AS.R * Math.pow(Math.max(0, 1 - Math.pow(Math.abs((z - AS.zc) / AS.hz), 5)), 0.42);
  const rIn = tab([[6.5, 2.75], [8, 2.5], [10, 2.1], [11.6, 1.6], [13, 1.0], [15.5, 0.95]]);
  const ringR = (c) => ({ inner: 0.132 * c, outer: 0.132 * c + 0.86 });          // radii of the two rings of helices
  const seg3 = (p, a, b) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], q = [p[0] - a[0], p[1] - a[1], p[2] - a[2]], t = clamp((q[0] * d[0] + q[1] * d[1] + q[2] * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2), 0, 1); return Math.hypot(q[0] - t * d[0], q[1] - t * d[1], q[2] - t * d[2]); };
  const PK = { r0: 3.1, r1: 4.35, az: -29 * DEG, z: 10.4 };                        // the catalytic pocket, in the frame of its beta subunit
  const wob = (r, z, k) => 0.05 * vnoise(r * 0.9 + 17 * k, z * 0.9, 3.3 * k);
  // one sixth of the head, centered on azimuth 0; part: 'a' whole alpha, 'b' upper beta, 'l' lower lobe of beta
  function sector(part) {
    const beta = part !== 'a', P0 = (az, z) => [PK.r0 * Math.cos(az), PK.r0 * Math.sin(az), z], P1 = (az, z) => [PK.r1 * Math.cos(az), PK.r1 * Math.sin(az), z];
    const c0 = beta ? P0(PK.az, PK.z) : P0(PK.az + 60 * DEG, PK.z), c1 = beta ? P1(PK.az, PK.z) : P1(PK.az + 60 * DEG, PK.z);
    return (x, y, z) => {
      const r = Math.hypot(x, y), a = Math.atan2(y, x), hi = 30 * DEG + wob(r, z, beta ? 2 : 1), lo = -30 * DEG + wob(r, z, beta ? 1 : 2);
      const groove = 0.38 * Math.exp(-(((z - 13.5) / 0.3) ** 2)) + 0.3 * Math.exp(-(((z - 9.1) / 0.28) ** 2));
      const ro = rOut(z) - groove + 0.45 * vnoise(a * 4.2 + (beta ? 9 : 0), z * 0.62, 2.1) - 0.25 * (a / (30 * DEG)) ** 4;
      let d = Math.max(r - ro, rIn(z) + 0.12 * vnoise(a * 3, z, 5) - r, -(r * Math.sin(Math.min(PI / 2, hi - a))) + 0.02, -(r * Math.sin(Math.min(PI / 2, a - lo))) + 0.02);
      if (part === 'b') d = Math.max(d, 9.12 - z); if (part === 'l') d = Math.max(d, z - 9.08);
      return Math.max(d, (beta ? 0.72 : 0.62) - seg3([x, y, z], c0, c1));
    };
  }
  const ell = (p, c, r) => { const q = Math.hypot((p[0] - c[0]) / r[0], (p[1] - c[1]) / r[1], (p[2] - c[2]) / r[2]); return (q - 1) * Math.min(...r); };
  const shaftE = (z) => 0.55 * Math.exp(-(((z - 9.3) / 2.3) ** 2));                 // how far the shaft is bent off the axis
  function synthBeads(c) {
    const B = {}, box = [0, 5.8, -3.1, 3.1, 6.3, 16];
    B.alpha = pack(sector('a'), box, 0.5, 0.4, 1); B.betaU = pack(sector('b'), box, 0.5, 0.4, 2); B.betaL = pack(sector('l'), box, 0.5, 0.4, 3);
    const sep = (z) => 0.49 * (1 - smooth((z - 11.4) / 1.6)), coil = (z) => (-TAU * z) / 14 + 0.6;
    const g1 = L.seq(60, (i) => { const z = 3.9 + (10.7 * i) / 59; return [shaftE(z) + sep(z) * Math.cos(coil(z)), sep(z) * Math.sin(coil(z)), z]; });
    const g2 = L.seq(50, (i) => { const z = 3.9 + (8.0 * i) / 49; return [shaftE(z) - 0.49 * Math.cos(coil(z)), -0.49 * Math.sin(coil(z)), z]; });
    const foot = (x, y, z) => Math.min(ell([x, y, z], [0.95, 0.35, 4.75], [1.85, 1.5, 1.55]), ell([x, y, z], [-0.2, -0.9, 4.3], [1.3, 1.2, 1.05])) + 0.25 * vnoise(x * 1.1, y * 1.1, z * 1.1);
    B.gamma = helix(g1, { r: 0.4, bead: 0.31, seed: 5 }); helix(g2, { r: 0.4, bead: 0.31, seed: 6, out: B.gamma }); B.gamma.push(...pack(foot, [-2, 3.2, -2.4, 2.4, 3, 6.6], 0.5, 0.4, 4));
    B.eps = pack((x, y, z) => ell([x, y, z], [-1.5, 0.75, 4.5], [1.25, 1.15, 1.25]) + 0.2 * vnoise(x * 1.3 + 5, y * 1.3, z * 1.3), [-3.2, 0.4, -1, 2.4, 3, 6.2], 0.5, 0.38, 8);
    // one c subunit: a hairpin of two helices, the outer one at the local origin, the axis of the ring towards -x
    const R = ringR(c), w = 0.86, hour = (z) => 0.3 * (z / 2.7) ** 2;
    const co = L.seq(30, (i) => { const z = -2.55 + (5.0 * i) / 29; return [hour(z), 0, z]; }), ci = L.seq(30, (i) => { const z = 2.45 - (5.3 * i) / 29; return [-w + 0.6 * hour(z), 0, z]; });
    B.c = helix(co, { r: 0.37, bead: 0.26, seed: 9 }); helix(ci, { r: 0.33, bead: 0.22, seed: 10, out: B.c });
    for (let i = 0; i <= 5; i++) { const t = (i / 5) * PI; B.c.push(lerp(hour(2.45), -w + 0.6 * hour(2.45), (1 - Math.cos(t)) / 2), 0.05 * Math.sin(3 * t), 2.5 + 0.32 * Math.sin(t), 0.34); }
    // the a subunit (its own frame: +x away from the ring axis), the outer stalk and its cap
    const r2 = R.outer;
    B.a = pack((x, y, z) => { const r = Math.hypot(x, y), q = [Math.abs(r - (r2 + 2.4)) - 1.0, Math.abs(y) - 1.45 - 0.14 * (r - r2), Math.abs(z) - 2.0], o = Math.hypot(Math.max(q[0], 0), Math.max(q[1], 0), Math.max(q[2], 0)) + Math.min(Math.max(...q), 0) - 0.42; return Math.max(o + 0.28 * vnoise(x * 1.0, y * 1.0, z * 0.9), r2 + 1.18 - r); }, [r2 + 0.8, r2 + 4.2, -2.8, 2.8, -2.8, 2.8], 0.52, 0.42, 11);
    const pol = (r, az, z) => [r * Math.cos(az * DEG), r * Math.sin(az * DEG), z];
    const st = (off) => { const P = []; for (let i = 0; i <= 60; i++) { const s = i / 60, z = lerp(-2.0, 17.1, s), az = lerp(AS.bAz0, AS.bAz1, smooth((z - 1) / 9)), rr = z < 7 ? lerp(r2 + 3.7, 6.6, smooth((z - 2) / 5)) : lerp(6.6, 4.1, smooth((z - 14.2) / 2.8)), tw = (TAU * z) / 14 + off; const p = pol(rr, az, z); p[0] += 0.5 * Math.cos(tw); p[1] += 0.5 * Math.sin(tw); P.push(p); } return P; };
    B.stalk = helix(st(0), { r: 0.4, bead: 0.31, seed: 12 }); helix(st(PI), { r: 0.4, bead: 0.31, seed: 13, out: B.stalk });
    B.cap = pack((x, y, z) => { const q = pol(1, 0, 0); void q; return ell([x, y, z], [1.75, -0.1, 16.62], [2.75, 1.6, 1.05]) + 0.25 * vnoise(x, y, z); }, [-1.4, 5.0, -2, 2, 15.1, 18.2], 0.5, 0.4, 14);
    return B;
  }
  // the outward swing of the lower lobe of a beta subunit, in its own frame (x radial, z up), about the hinge
  const lobe = (x, z, d) => { const X = x - AS.hr, Z = z - AS.hz0, c = Math.cos(d), s = Math.sin(d); return [AS.hr + X * c - Z * s, AS.hz0 + X * s + Z * c]; };

  /* ATP as atoms, in nm: ADP, and the phosphate that joins it. Space-filling radii a little under van der Waals. */
  const ATOMS = (() => {
    const C = '#8d949c', N = '#3d63c9', O = '#d8463c', P = '#e8942c', a = [], pi = [], s3 = Math.sqrt(3) / 2 * 1.36;
    const add = (x, y, z, c, r) => a.push([x / 10, y / 10, z / 10, c, r / 10]);
    add(s3, -0.68, 0, C, 1.5); add(s3, 0.68, 0, C, 1.5); add(0, 1.36, 0, C, 1.5); add(-s3, 0.68, 0, N, 1.45); add(-s3, -0.68, 0, C, 1.5); add(0, -1.36, 0, N, 1.45); add(0, 2.72, 0, N, 1.45); add(2.47, 1.1, 0, N, 1.45); add(3.27, 0, 0, C, 1.5); add(2.47, -1.1, 0, N, 1.45);
    for (let i = 0; i < 5; i++) { const t = 0.9 + (TAU * i) / 5; add(3.9 + 1.23 * Math.cos(t), -3.3 + 0.9 * Math.sin(t), 0.85 * Math.sin(t), i === 3 ? O : C, i === 3 ? 1.4 : 1.5); }
    add(3.2, -4.9, -1.5, O, 1.4); add(5.0, -5.2, -0.7, O, 1.4); add(5.7, -3.4, 1.2, C, 1.5); add(6.8, -3.9, 0.5, O, 1.4);
    const phos = (L0, x, y) => { L0(x, y, 0, P, 1.75); L0(x + 0.3, y - 0.9, 1.2, O, 1.4); L0(x + 0.1, y + 0.9, -1.2, O, 1.4); L0(x + 1.35, y - 0.35, -0.5, O, 1.4); };
    phos(add, 8.3, -3.6); phos(add, 11.2, -4.1);
    phos((x, y, z, c, r) => pi.push([x / 10, y / 10, z / 10, c, r / 10]), 14.1, -4.6); pi.push([1.27, -0.41, 0.03, O, 0.14]);
    const ctr = [0.68, -0.18, 0]; for (const p of [...a, ...pi]) { p[0] -= ctr[0]; p[1] -= ctr[1]; } return { adp: a, pi };
  })();

  /* ---------------- helpers that turn beads into three.js meshes ---------------- */
  const geoOf = (S, beads, h, col, o) => {
    const K = skin(beads, h, o), g = new S.THREE.BufferGeometry(), c = new Float32Array(K.shade.length * 3), q = S.colour(col ?? '#ffffff');
    K.shade.forEach((s, i) => { c[3 * i] = q.r * s; c[3 * i + 1] = q.g * s; c[3 * i + 2] = q.b * s; });
    g.setAttribute('position', new S.THREE.Float32BufferAttribute(K.pos, 3)); g.setAttribute('normal', new S.THREE.Float32BufferAttribute(K.nor, 3)); g.setAttribute('color', new S.THREE.BufferAttribute(c, 3)); g.setIndex(K.idx); return g;
  };
  const protein = (S, o = {}) => S.mat('#ffffff', { vertexColors: true, rough: 0.58, coat: 0.18, coatRough: 0.4, side: S.THREE.FrontSide, ...o });
  const solid = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
  const tint = (S, a, b, t) => S.colour(a).clone().lerp(S.colour(b), t);
  // merged spheres with their own colors (molecules, lipid heads)
  function ballsGeo(S, atoms, seg = 10) {
    const TH3 = S.THREE, pos = [], nor = [], col = [], idx = [], b = new TH3.SphereGeometry(1, seg, Math.max(5, Math.round(seg * 0.7))), P = b.attributes.position, I = b.index.array;
    for (const [x, y, z, c, r] of atoms) { const k = pos.length / 3, q = new TH3.Color(c); for (let i = 0; i < P.count; i++) { nor.push(P.getX(i), P.getY(i), P.getZ(i)); pos.push(x + r * P.getX(i), y + r * P.getY(i), z + r * P.getZ(i)); col.push(q.r, q.g, q.b); } for (const i of I) idx.push(k + i); }
    const g = new TH3.BufferGeometry(); g.setAttribute('position', new TH3.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new TH3.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new TH3.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g;
  }
  // one lipid: a head of three beads and two bent tails, 2.05 nm long, head up
  function lipidGeo(S) {
    const TH3 = S.THREE, h = ballsGeo(S, [[0, 0, 2.02, '#d9b37a', 0.27], [0.12, 0.1, 1.74, '#d98a4e', 0.23], [0, 0, 1.5, '#c9a27a', 0.22]], 8), parts = [h];
    for (const s of [-1, 1]) { const c = new TH3.CatmullRomCurve3([[0.03 * s, 0, 1.5], [0.17 * s, 0.03, 1.15], [0.2 * s, 0.1 * s, 0.75], [0.17 * s, -0.04, 0.35], [0.22 * s, 0.04, 0.06]].map((p) => new TH3.Vector3(...p))), t = new TH3.TubeGeometry(c, 7, 0.115, 5); const n = t.attributes.position.count, q = new TH3.Color('#efe6d0'), k = new Float32Array(n * 3); for (let i = 0; i < n; i++) { k[3 * i] = q.r; k[3 * i + 1] = q.g; k[3 * i + 2] = q.b; } t.setAttribute('color', new TH3.BufferAttribute(k, 3)); t.deleteAttribute('uv'); parts.push(t); }
    const pos = [], nor = [], col = [], idx = []; for (const g of parts) { const k = pos.length / 3; pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); col.push(...g.attributes.color.array); for (const i of g.index.array) idx.push(k + i); }
    const g = new TH3.BufferGeometry(); g.setAttribute('position', new TH3.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new TH3.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new TH3.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g;
  }

  /* ================= 1. ATP synthase ================= */
  const FLAT = () => /[?&]flat\b/.test(window.location?.search ?? '');
  D['mm-atp-synthase'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, narrow = (ctx.host.clientWidth || 900) < 560;
      if (!st.frame || !st.frame.isConnected) {
        st.anim?.stop(); st.anim = null; ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame); st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2); st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2);
        st.bar = L.h('div', '', st.frame); st.leg = L.h('div', '', st.frame); st.theta = v.turn; st.turn = v.turn;
        st.flat = false;
      }
      const c = SY.sizes[Math.round(v.c)], E = synthase(c, v.dp, Math.pow(10, v.lr)); st.E = E; st.cN = c;
      if (v.turn !== st.turn) { st.theta += mod(v.turn - st.theta + 180, 360) - 180; st.turn = v.turn; }
      L.setText(st.cap1, FLAT() ? T('ATP synthase from the side, simplified. Protons (gold) enter from below through the violet subunit, ride round on the blue ring and leave above. The ring and the bent orange shaft turn together, while the outer stalk holds the head still.', 'ATP 合成酵素を横から見た簡略図です。プロトン（金色）は下から紫のサブユニットを通って入り、青い環に乗って一周し、上へ出ます。環と曲がったオレンジの軸は一緒に回り、外側の柄が頭部を固定しています。')
        : T('ATP synthase in its membrane, built to scale (the whole molecule is about 22 nm tall; shapes simplified from published structures). The front half of the membrane and one of the six head subunits are taken away. Protons (gold) enter from below through the violet subunit, ride round on the blue ring and leave above. The ring and the bent orange shaft turn together; the gray and green head is held still by the outer stalk. Drag the orange ball under the ring to turn the rotor by hand.', '膜に埋まった ATP 合成酵素です。縮尺どおりに作っています（分子全体の高さは約 22 nm、形は公表された構造を簡略化したものです）。膜の手前半分と、頭部の 6 つのサブユニットのうち 1 つを取り除いています。プロトン（金色）は下から紫のサブユニットを通って入り、青い環に乗って一周し、上へ出ます。環と曲がったオレンジの軸は一緒に回り、灰色と緑の頭部は外側の柄で固定されています。環の下のオレンジ色の球をドラッグすると、回転子を手で回せます。'));
      L.setText(st.cap2, T('The head in cross-section, from above. The bent shaft pushes the three pockets through open, loose and tight in turn.', '頭部の断面を上から見た図です。曲がった軸が、3 つのポケットを「開・ゆるい・きつい」の状態へ順に進めます。'));
      L.setText(st.cap3, T(tx`Free energy through one turn. Each proton delivers \(e\,\Delta p\); each ATP costs \(\Delta G_p\). The rotor turns forward only if the gold staircase ends higher.`, tx`1 回転の間の自由エネルギーです。プロトン 1 個が \(e\,\Delta p\) を渡し、ATP 1 個に \(\Delta G_p\) がかかります。金色の階段の方が高く終わるときだけ、回転子は前へ回ります。`));
      st.g3.replaceChildren();
      const top = Math.max(E.inE, E.out, 60e3) / 1000 * 1.14, f3 = L.fig(st.g3, { x: [0, 392], y: [0, top], aspect: 0.62, maxH: 260, xlabel: T('rotor angle (°)', '回転子の角度（°）'), ylabel: 'kJ/mol', ticksX: [[0, '0'], [120, '120'], [240, '240'], [360, '360']] }); st.f3 = f3;
      const gold = [[0, 0]], blue = [[0, 0]]; for (let i = 1; i <= c; i++) { const x = (360 * i) / c; gold.push([x, ((i - 1) * E.inE) / c / 1000], [x, (i * E.inE) / c / 1000]); } for (let i = 1; i <= 3; i++) blue.push([120 * i, (i - 1) * E.dGp / 1000], [120 * i, i * E.dGp / 1000]);
      gold.push([392, E.inE / 1000]); blue.push([392, E.out / 1000]); f3.line(gold, { c: 'hl', w: 2.6 }); f3.line(blue, { c: 'c3', w: 2.4 });
      if (Math.abs(E.net) > 3000) f3.line([[377, E.out / 1000], [377, E.inE / 1000]], { c: 'c2', w: 2.6 });
      st.g2.replaceChildren(); st.f2 = L.fig(st.g2, { x: [-6.6, 6.6], y: [-6.3, 6.3], equal: true, axes: false, grid: false, maxH: narrow ? 290 : 330 });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'hl', label: T('protons, and the energy they bring', 'プロトンと、それが運ぶエネルギー') }, { c: 'c3', label: T('catalytic subunits, and the cost of ATP', '触媒サブユニットと、ATP のコスト') }, { c: 'c1', label: T('ring', '環') }, { c: 'c2', label: T('shaft', '軸') }, { c: 'c4', label: T('subunit with the two half-channels', '2 本の半チャネルをもつサブユニット') }]);
      ctx.readout([
        { k: T('protons per turn, per ATP', '1 回転あたり、ATP 1 個あたりのプロトン'), v: tx`\(${c},\ ${tm(c / 3, 2)}\)`, tone: 'key' },
        { k: T('energy brought by one turn of protons', 'プロトンが 1 回転で運ぶエネルギー'), v: tx`\(${tm(E.inE / 1000, 1)}\ \mathrm{kJ/mol}\)` },
        { k: T(tx`cost of three ATP, \(3\,\Delta G_p\)`, tx`ATP 3 個のコスト \(3\,\Delta G_p\)`), v: tx`\(3\times${tm(E.dGp / 1000, 1)}=${tm(E.out / 1000, 1)}\ \mathrm{kJ/mol}\)` },
        { k: T(tx`balance point \(\Delta p\)`, tx`つり合う \(\Delta p\)`), v: tx`\(${tm(E.dpEq, 0)}\ \mathrm{mV}\)` },
        { k: T('torque from the protons', 'プロトンによるトルク'), v: tx`\(${tm(E.torque, 1)}\ \mathrm{pN\,nm}\)` },
        { k: T('direction', '向き'), v: E.dir > 0 ? T('forward: makes ATP', '前進：ATP を作る') : E.dir < 0 ? T('backward: splits ATP', '逆転：ATP を分解する') : T('balanced', 'つり合い'), tone: E.dir > 0 ? 'good' : 'warn' },
      ], E.dir > 0 ? T('The protons bring more than three ATP cost, so the ring turns forward and the pockets make ATP. The surplus becomes heat.', 'プロトンの運ぶエネルギーが ATP 3 個のコストを上回るので、環は前へ回り、ポケットは ATP を作ります。余りは熱になります。')
        : T('Three ATP are now worth more than one turn of protons. The same machine runs in reverse: it splits ATP and pumps protons back down.', 'ATP 3 個の方が、プロトン 1 回転分より大きな自由エネルギーをもっています。同じ機械が逆に回り、ATP を分解してプロトンを下へくみ戻します。'));
      const draw = () => { drawHead(st); f3.clear('over'); const x = mod(st.theta, 360); f3.vline(x, { c: 'c2', dash: '4 4', w: 1.6, layer: 'over' }); f3.dot(x, Math.floor((x / 360) * c) * E.inE / c / 1000, { c: 'hl', r: 5 }); f3.dot(x, Math.floor(x / 120) * E.dGp / 1000, { c: 'c3', r: 5 }); if (Math.abs(E.net) > 3000) f3.text(354, Math.max(E.inE, E.out) / 1000, E.net > 0 ? T('surplus', '余り') : T('deficit', '不足'), { small: true, anchor: 'end', dy: -4, c: 'c2' }); };
      st.drawAll = () => { draw(); st.pose?.(); };
      if (!st.anim) {
        st.anim = L.animator(st.bar, (dt, t, lab) => {
          const e = st.E, k = e.dir * Math.min(1, 0.35 + Math.abs(e.net) / 60000); st.theta += dt * 40 * k; st.drawAll(); const n = atpMade(st.theta) - atpMade(st.turn0 ?? st.theta);
          L.setText(lab, T(`${Math.abs(n)} ATP ${n < 0 ? 'split' : 'made'} · slowed about a thousandfold`, `ATP ${Math.abs(n)} 個を${n < 0 ? '分解' : '合成'}・約 1000 分の 1 の速さで表示`));
        }, { autoplay: true }); st.turn0 = st.theta;
      }
      L.view3d(ctx, v, {
        host: st.v3, aspect: narrow ? 1.25 : 1.12, maxH: 700, camera: narrow ? [8, -56, 17] : [9, -51, 15.5], target: [0.4, 0, 6.6], fov: 28, hint: undefined,
        label: T('3D model of ATP synthase in a membrane with its rotor turning. Drag to rotate.', '膜の中で回転子が回る ATP 合成酵素の 3D 模型。ドラッグで回転できます。'),
        init(S) { st.flat = false; S.backdrop(); buildSynthase(S, st, ctx); },
        update(S) { if (st.built !== st.cN) rebuildFo(S, st); st.pose(); S.invalidate(); },
        fallback() { st.flat = true; flatSynthase(st, narrow); st.pose = () => flatSynthase(st, narrow); },
      });
      draw();
    },
  };
  const STATE_COL = (S, p) => { const base = S.colour('c3'), pale = S.dark ? '#c9d6cf' : '#dfe9e3'; return tint(S, base, pale, 0.18 + 0.55 * p.open + (p.what === 'adp' && p.name === 1 ? 0.18 : 0)); };

  function buildSynthase(S, st, ctx) {
    const TH3 = S.THREE, B = synthBeads(10); st.S = S;
    const inst = (g, n) => { const m = solid(new TH3.InstancedMesh(g, protein(S), n)); m.frustumCulled = false; S.add(m); return m; };
    const M = new TH3.Matrix4(), rotZ = (d) => new TH3.Matrix4().makeRotationZ(d * DEG);
    // head: two alpha (the third, facing the reader, is left out) and three beta, each with a hinged lower lobe
    st.alpha = inst(geoOf(S, B.alpha, 0.27, S.dark ? '#b9b6b0' : '#cfccc5'), 2); [30, 150].forEach((a, i) => st.alpha.setMatrixAt(i, rotZ(a)));
    st.betaU = inst(geoOf(S, B.betaU, 0.27), 3); BETA_AZ.forEach((a, i) => { st.betaU.setMatrixAt(i, rotZ(a)); st.betaU.setColorAt(i, S.colour('c3')); });
    st.betaL = inst(geoOf(S, B.betaL, 0.27), 3); BETA_AZ.forEach((a, i) => { st.betaL.setMatrixAt(i, rotZ(a)); st.betaL.setColorAt(i, S.colour('c3')); });
    const rotor = (st.rotor = new TH3.Group()); S.add(rotor);
    rotor.add(solid(new TH3.Mesh(geoOf(S, B.gamma, 0.22, 'c2'), protein(S))), solid(new TH3.Mesh(geoOf(S, B.eps, 0.25, tint(S, 'c2', '#fff2dc', 0.42)), protein(S))));
    S.add(solid(new TH3.Mesh(geoOf(S, B.cap, 0.27, tint(S, 'c4', S.dark ? '#d8d4e4' : '#f1eef8', 0.45)), protein(S))));
    // nucleotides: one ADP and one phosphate for each pocket
    const mm = S.mat('#ffffff', { vertexColors: true, rough: 0.35, coat: 0.5 });
    st.adp = new TH3.InstancedMesh(ballsGeo(S, ATOMS.adp, 12), mm, 3); st.pho = new TH3.InstancedMesh(ballsGeo(S, ATOMS.pi, 12), mm, 3); for (const m of [st.adp, st.pho]) { m.frustumCulled = false; m.castShadow = true; S.add(m); }
    st.lip = new TH3.InstancedMesh(lipidGeo(S), S.mat('#ffffff', { vertexColors: true, rough: 0.5, coat: 0.25 }), 700); st.lip.frustumCulled = false; st.lip.castShadow = true; st.lip.receiveShadow = true; S.add(st.lip);
    st.fo = new TH3.Group(); S.add(st.fo);
    st.prot = S.points(L.seq(60, () => [0, 0, -9]), { c: 'hl', r: 0.3, max: 60, glow: 0.35, rough: 0.3 });
    st.h = S.handle([0, 0, -3.5], { r: 0.6, c: 'c2', plane: [[0, 0, 1], [0, 0, -3.55]], onDrag: (q) => { const a = Math.atan2(q.y, q.x) / DEG, was = st.theta + st.hAz; st.theta += mod(a - was + 180, 360) - 180; st.anim?.pause(); const k = Math.round(mod(st.theta, 360)) % 360; st.turn = k; ctx.set('turn', k, true); st.drawAll(); return [st.hR * Math.cos((st.theta + st.hAz) * DEG), st.hR * Math.sin((st.theta + st.hAz) * DEG), -3.55]; } });
    st.hAz = 48; st.arm = S.tube([[0, 0, 0], [0, 0, 1]], { r: 0.15, c: '#b9bec5', metal: 0.9, rough: 0.3, add: false }); rotor.add(st.arm);
    const lab = (s, p, to, o = {}) => S.label(s, p, { small: true, to, ...o });
    st.labs = { head: lab(T('head: held still', '頭部：動かない'), [-7.6, -1, 16.6], [-3.9, -2.2, 14.2], { align: 'middle' }), shaft: lab(T('bent shaft: turns', '曲がった軸：回る'), [-8.2, -1, 6.2], [-0.4, -1, 7.0], { align: 'middle' }), stalk: lab(T('outer stalk', '外側の柄'), [8.4, -1, 12.2], [6.2, -0.8, 11], { align: 'middle' }), ring: lab(T('ring: turns', '環：回る'), [-7.4, -2, -4.6], [-1.6, -1.6, -1.6], { align: 'middle' }), a: lab(T('half-channels', '半チャネル'), [7.8, -4, -4.6], [3.4, -4, -1.4], { align: 'middle' }), mem: lab(T('membrane', '膜'), [8.6, 0, 3.6], [8.2, 0, 1.9], { align: 'middle' }) };
    rebuildFo(S, st);
    st.pose = () => {
      const E = st.E, c = st.cN, R = ringR(c), p = 360 / c, th = st.theta; rotor.rotation.z = th * DEG;
      BETA_AZ.forEach((a, i) => {
        const P = pocket(th - a), d = AS.open * P.open, X = AS.hr, Z = AS.hz0;
        const hinge = rotZ(a).multiply(new TH3.Matrix4().makeTranslation(X, 0, Z)).multiply(new TH3.Matrix4().makeRotationY(-d)).multiply(new TH3.Matrix4().makeTranslation(-X, 0, -Z)); st.betaL.setMatrixAt(i, hinge);
        const col = STATE_COL(S, P); st.betaL.setColorAt(i, col); st.betaU.setColorAt(i, col);
        // nucleotide in the cleft on the side of this subunit: along the radius, phosphates inward
        const az = (a * DEG) + PK.az - 5 * DEG, base = [3.75 * Math.cos(az), 3.75 * Math.sin(az), PK.z], away = (s) => { const e = 1 - s, k = smooth(e); return [base[0] + 4.2 * k * Math.cos(az - 0.35), base[1] + 4.2 * k * Math.sin(az - 0.35), base[2] - 1.6 * k]; };
        const put = (m, q, sc, ph) => { const o = new TH3.Matrix4().makeRotationZ(az + PI + 0.12).multiply(new TH3.Matrix4().makeRotationX(0.5)); if (ph) o.multiply(new TH3.Matrix4().makeTranslation(ph, -0.02, 0)); o.multiply(new TH3.Matrix4().makeScale(sc, sc, sc)); o.setPosition(new TH3.Vector3().setFromMatrixPosition(o).add(new TH3.Vector3(...q))); m.setMatrixAt(i, o); };
        let q = base, sc = 1, gap = 0; if (P.what === 'empty') sc = 0.0001; if (P.what === 'in') { q = away(P.s); sc = smooth(P.s * 3); gap = 0.9 * (1 - P.s) + 0.22; } if (P.what === 'adp') gap = 0.22; if (P.what === 'join') gap = 0.22 * (1 - P.s); if (P.what === 'out') { q = away(1 - P.s); sc = smooth((1 - P.s) * 3); }
        sc = Math.max(sc, 1e-4); put(st.adp, q, sc, 0); put(st.pho, q, sc, gap);
      });
      for (const m of [st.betaL, st.betaU, st.adp, st.pho]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
      // protons: on the ring's sites, in the two half-channels, and in the water on either side
      const pr = [], rs = R.outer + 0.5, half = p / 2, chan = (az, z, r) => [r * Math.cos(az * DEG), r * Math.sin(az * DEG), z];
      for (let i = 0; i < c; i++) {
        const az = th + i * p, rel = mod(az - AS.aAz + 180, 360) - 180;
        if (Math.abs(rel) >= half) pr.push(chan(az, 0, rs));
        else { const s = (rel + half) / p; pr.push(chan(AS.aAz - half, lerp(0, 4.0, smooth(s)), lerp(rs, rs + 0.35, Math.min(1, 4 * s)))); pr.push(chan(AS.aAz + half, lerp(-4.6, 0, smooth(s)), lerp(rs + 0.35, rs, clamp(4 * s - 3, 0, 1)))); }
      }
      const low = Math.round(8 + 20 * clamp(v2(E), 0, 1)), wat = (i, up) => { const x = ((i * 0.8191725) % 1) * 15 - 7.5, y = -2.2 + ((i * 0.6710436 + 0.3) % 1) * 5, z = 3.7 + ((i * 0.5497 + 0.2) % 1) * 1.6; return [x, y, up ? z + 0.2 : -z - 0.3]; };
      for (let i = 0; i < low; i++) pr.push(wat(i + 1, false)); for (const i of [3, 8]) pr.push(wat(i, true));
      st.prot.update(pr); st.h.at([st.hR * Math.cos((th + st.hAz) * DEG), st.hR * Math.sin((th + st.hAz) * DEG), -3.55]);
      S.invalidate();
    };
    const v2 = (E) => E.inE / E.c / FAR * 1000 / 250;
  }
  function rebuildFo(S, st) {
    const TH3 = S.THREE, c = st.cN, B = synthBeads(c), R = ringR(c); st.built = c;
    if (st.ring) { st.rotor.remove(st.ring); st.ring.geometry.dispose(); } st.fo.clear();
    st.ring = solid(new TH3.InstancedMesh(geoOf(S, B.c, 0.2), protein(S), c)); st.ring.frustumCulled = false;
    const pale = S.dark ? '#dfe7f2' : '#eef4fb'; for (let i = 0; i < c; i++) { const a = (i * TAU) / c; st.ring.setMatrixAt(i, new TH3.Matrix4().makeRotationZ(a).multiply(new TH3.Matrix4().makeTranslation(R.outer, 0, 0))); st.ring.setColorAt(i, tint(S, 'c1', pale, i % 2 && !(c % 2 && i === c - 1) ? 0.34 : 0.12)); }
    st.rotor.add(st.ring);
    const aM = new TH3.Mesh(geoOf(S, B.a, 0.3, tint(S, 'c4', '#ffffff', 0.12)), protein(S, { opacity: 0.4, depthWrite: false })); aM.rotation.z = AS.aAz * DEG; aM.renderOrder = 3; st.fo.add(aM);
    // the two half-channels: water-filled tubes from each side to the middle of the membrane
    const half = 180 / c, rs = R.outer + 0.85, w = (az, z0, z1) => S.tube([0, 1, 2, 3, 4].map((i) => [rs * Math.cos(az * DEG), rs * Math.sin(az * DEG), lerp(z0, z1, i / 4)]), { r: 0.42, c: S.dark ? '#a9d4ff' : '#8fc3f2', opacity: 0.62, add: false, radial: 20, rough: 0.2 });
    const t1 = w(AS.aAz + half, -2.7, 0.3), t2 = w(AS.aAz - half, -0.3, 2.7); t1.renderOrder = t2.renderOrder = 2; st.fo.add(t1, t2);
    st.fo.add(solid(new TH3.Mesh(geoOf(S, B.stalk, 0.22, tint(S, 'c4', S.dark ? '#d8d4e4' : '#f1eef8', 0.3)), protein(S))));
    // the membrane: two leaflets of lipids at 0.65 nm2 a molecule, the front half cut away
    let n = 0; const M = new TH3.Matrix4(), Q = new TH3.Quaternion(), Eu = new TH3.Euler(), one = new TH3.Vector3(1, 1, 1), rnd = lcg(77), h = 0.866, r2 = R.outer, ua = [Math.cos(AS.aAz * DEG), Math.sin(AS.aAz * DEG)], ub = [Math.cos(AS.bAz0 * DEG), Math.sin(AS.bAz0 * DEG)];
    for (let j = 0; j < 9; j++) for (let i = 0; i < 24; i++) for (const s of [1, -1]) {
      const x = -9.7 + (i + (j % 2) * 0.5) * h + (rnd() - 0.5) * 0.16, y = 0.35 + j * 0.75 + (rnd() - 0.5) * 0.16, r = Math.hypot(x, y), al = x * ua[0] + y * ua[1], bl = x * ub[0] + y * ub[1], bt = -x * ub[1] + y * ub[0];
      if (x > 9.8 || r < r2 + 0.72 || (al > r2 && Math.abs(-x * ua[1] + y * ua[0]) < 2.7 && al < r2 + 4.6) || (Math.abs(bl - r2 - 3.7) < 1.3 && Math.abs(bt) < 1.3) || n >= 700) continue;
      Eu.set((s > 0 ? 0 : PI) + (rnd() - 0.5) * 0.12, (rnd() - 0.5) * 0.12, rnd() * TAU); Q.setFromEuler(Eu); M.compose(new TH3.Vector3(x, y, s * 0.03), Q, one); st.lip.setMatrixAt(n++, M);
    }
    st.lip.count = n; st.lip.instanceMatrix.needsUpdate = true;
    st.hR = R.outer + 0.1; const a = st.hAz * DEG; st.arm.update([[st.hR * Math.cos(a), st.hR * Math.sin(a), -2.5], [st.hR * Math.cos(a), st.hR * Math.sin(a), -3.5]]);
    st.labs.a.point([(R.outer + 1.6) * Math.cos((AS.aAz + 8) * DEG), (R.outer + 1.6) * Math.sin((AS.aAz + 8) * DEG), -1.9]);
  }
  // the head from above: six sectors, the pocket of each beta, and the bent shaft
  function drawHead(st) {
    const f = st.f2; f.clear('over'); f.clear('main'); const th = st.theta, arc = (r, a0, a1, n = 16) => L.seq(n + 1, (i) => { const a = lerp(a0, a1, i / n) * DEG; return [r * Math.cos(a), r * Math.sin(a)]; });
    const sec = (az, o, opt) => { const g = 2, d = [o * Math.cos(az * DEG), o * Math.sin(az * DEG)]; f.poly([...arc(4.6, az - 30 + g, az + 30 - g), ...arc(1.75, az - 30 + 2.4 * g, az + 30 - 2.4 * g).reverse()].map(([x, y]) => [x + d[0], y + d[1]]), { layer: 'main', ...opt }); };
    for (const a of [30, 150, 270]) sec(a, 0, { c: 'muted', w: 1.3, fo: 0.14 });
    const NM = [[T('open', '開'), 0], [T('loose', 'ゆるい'), 1], [T('tight', 'きつい'), 2]];
    BETA_AZ.forEach((a) => { const P = pocket(th - a); sec(a, 0.75 * P.open, { c: 'c3', w: 1.8, fo: P.name === 2 ? 0.55 : P.name === 1 ? 0.3 : 0.1 }); const R0 = 3.2 + 0.75 * P.open, x = R0 * Math.cos(a * DEG), y = R0 * Math.sin(a * DEG);
      const s = P.what === 'atp' ? 'ATP' : P.what === 'out' ? (P.s < 0.6 ? 'ATP' : '') : P.what === 'empty' ? '' : P.what === 'in' && P.s < 0.5 ? '' : tx`ADP + \(\mathrm{P_i}\)`; if (s) f.text(x, y, s, { small: true, dy: 5, layer: 'over' });
      const RL = 5.65 + 0.6 * P.open; f.text(RL * Math.cos(a * DEG), RL * Math.sin(a * DEG), NM[P.name][0], { small: true, c: 'c3', dy: a === 90 ? 2 : 8, layer: 'over' }); });
    const u = [Math.cos(th * DEG), Math.sin(th * DEG)]; f.poly(L.seq(40, (i) => { const a = (TAU * i) / 40, r = 0.92; const x = r * Math.cos(a), y = r * Math.sin(a), k = x > 0 ? 1.55 : 1; return [x * k * u[0] - y * u[1], x * k * u[1] + y * u[0]]; }), { c: 'c2', w: 2, fo: 0.75, layer: 'over' });
    f.arrow([0, 0], [1.3 * u[0], 1.3 * u[1]], { c: 'ink', w: 2, layer: 'over' });
    const sg = st.E.dir || 1; f.line(L.seq(24, (i) => { const a = (th + sg * (22 + i * 2.6)) * DEG; return [1.42 * Math.cos(a), 1.42 * Math.sin(a)]; }), { c: 'c2', w: 1.8, arrow: true, layer: 'over' });
  }
  function flatSynthase(st, narrow) {
    st.v3.replaceChildren(); const c = st.cN, R = ringR(c), f = L.fig(st.v3, { x: [-9.8, 9.8], y: [-5.6, 18.4], equal: true, axes: false, grid: false, maxH: narrow ? 430 : 560 }), th = st.theta;
    for (const s of [1, -1]) { f.rect(-9.8, s > 0 ? 1.6 : -2.2, 19.6, 0.6, { c: 'muted', fo: 0.35, nostroke: true }); } f.rect(-9.8, -1.6, 19.6, 3.2, { c: 'muted', fo: 0.1, nostroke: true });
    f.rect(-R.outer - 0.45, -2.8, 2 * R.outer + 0.9, 5.7, { c: 'c1', fo: 0.12, w: 1.6, rx: 8 }); f.rect(R.outer + 0.6, -2.4, 2.9, 4.8, { c: 'c4', fo: 0.25, w: 1.6, rx: 8 });
    for (let i = 0; i < c; i++) { const a = th + (i * 360) / c, x = R.outer * Math.cos(a * DEG); if (Math.sin(a * DEG) < 0.15) { f.rect(x - 0.42, -2.6, 0.84, 5.2, { c: 'c1', fo: 0.35, w: 1.2, rx: 6 }); f.dot(x, 0, { c: 'hl', r: 5 }); } }
    for (const s of [1, -1]) f.poly([[s * 1.4, 15.2], [s * 3.6, 15], [s * 5, 12.4], [s * 5, 10], [s * 4.1, 7.2], [s * 2.8, 7.2], [s * 2.2, 10], [s * 1.2, 13]], { c: s > 0 ? 'c3' : 'muted', fo: 0.3, w: 1.6 });
    f.line(L.sample(3, 14.6, 50, (z) => [shaftE(z) * 1.3 * Math.cos(th * DEG), z]), { c: 'c2', w: 9 }); f.poly([[-2.2, 2.9], [2.2, 2.9], [1.4, 5.6], [-1.2, 5.6]], { c: 'c2', fo: 0.6, w: 1.4 });
    f.line([[R.outer + 3.2, -2], [R.outer + 3.2, 3], [6, 7], [6, 14], [4, 16.6], [0.4, 16.4]], { c: 'c4', w: 4 });
    f.text(-7.4, 15, T('head', '頭部'), { small: true }); f.text(-6.2, 5.4, T('shaft', '軸'), { small: true, c: 'c2' }); f.text(-7, -4.4, T('ring', '環'), { small: true, c: 'c1' });
    f.arrow([R.outer + 1.3, -5.2], [R.outer + 1.3, -0.4], { c: 'hl', w: 2.4 }); f.arrow([R.outer + 2.5, 0.4], [R.outer + 2.5, 4.8], { c: 'hl', w: 2.4 });
  }

  /* ================= 2. the ratchet and pawl ================= */
  const uOf = (q) => { const p = noseAt(q); return Math.atan2(p[0], p[1]); };        // where the nose is, as an angle from the top of the wheel
  // the wheel angle at which the raised nose clears the tooth: u + phi = one tooth
  WH.phiC = (() => { let lo = 0, hi = TH * 1.5; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (uOf(pawlAngle(m)) + m < TH) lo = m; else hi = m; } return (lo + hi) / 2; })();
  WH.qC = pawlAngle(WH.phiC);
  // one click, s from 0 to 1: the wheel turns and lifts the pawl up the slope, then the pawl drops down the steep face
  function click(s) {
    if (s <= 0.72) { const phi = WH.phiC * smooth(s / 0.72); return { phi, q: pawlAngle(phi) }; }
    const q = lerp(WH.qC, WH.q0, ((s - 0.72) / 0.28) ** 2); return { phi: TH - uOf(q), q };
  }
  // resting in the notch, shaken: the wheel leans up the slope by phi, the pawl hops by a fraction h of its full lift
  function shaken(phi, h) { const q2 = lerp(WH.q0, WH.qC, h), ph = Math.max(phi, -uOf(q2)); return { phi: ph, q: Math.min(pawlAngle(ph), q2) }; }
  // the pawl's outline when at rest, in [along the tangent, along the radius]: nose, steep front, back, round the pin, straight underside
  function pawlOutline() {
    const [px, pz] = WH.piv, d = [px / WH.len, (pz - WH.ROOT) / WH.len], n = [-d[1], d[0]], R = 0.12, pts = [[0, WH.ROOT], [0.004, WH.ROOT + 0.17]];
    const a0 = Math.atan2(n[1], n[0]); for (let i = 0; i <= 14; i++) { const a = a0 - (PI * i) / 14; pts.push([px + R * Math.cos(a), pz + R * Math.sin(a)]); } for (const [l, o] of [[0.5, 0.03], [0.16, 0.024]]) pts.push([l * d[0] + o * n[0], WH.ROOT + l * d[1] + o * n[1]]); return pts;
  }
  const wheelOutline = (k = 8) => { const P = []; for (let i = 0; i < WH.N; i++) for (let j = 0; j <= k; j++) { const a = (i + j / k) * TH, r = lerp(WH.ROOT, WH.TIP, j / k); P.push([r * Math.sin(a), r * Math.cos(a)]); } return P; };

  const BX = { y0: -1.75, y1: 1.35, z0: -1.32, z1: 2.12, hw: 0.98, xv: -2.35, xr: 2.35 };
  D['mm-ratchet'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, narrow = (ctx.host.clientWidth || 900) < 560;
      if (!st.frame || !st.frame.isConnected) {
        st.anim?.stop(); st.anim = null; ctx.host.replaceChildren(); st.key = '';
        st.frame = L.h('div', '', ctx.host); st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame); st.bar = L.h('div', '', st.frame);
        const row = L.h('div', 'lab-row', st.frame); st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap2 = L.h('p', 'lab-cap', st.c1); st.g2 = L.h('div', '', st.c1); st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2); st.leg = L.h('div', '', st.frame); st.seed = 3; st.flat = false;
      }
      const Rr = ratchet(v.T1, v.T2, v.load), key = [v.T1, v.T2, v.load].join('|'); st.R = Rr; st.v = v;
      if (st.key !== key) { st.key = key; st.newRun = () => { const k = Rr.a + Rr.b; let run = ratchetRun(v.T1, v.T2, v.load, 46 / k, st.seed); const e = run.findIndex((p) => Math.abs(p[1]) >= 7); if (e > 0) run = run.slice(0, e + 1); st.run = run; st.t = 0; st.i = 0; st.tEnd = e > 0 ? run[run.length - 1][0] + 0.6 / k : 46 / k; }; st.newRun(); if (L.reduced()) { st.t = st.tEnd; st.i = Math.max(0, st.run.length - 1); } }
      L.setText(st.cap1, FLAT() ? T(tx`The ratchet seen along its axle, simplified: vanes in the left box, the toothed wheel and its spring-loaded pawl in the right one. The wheel turns forward only if a kick on the vanes lifts the pawl over a tooth. The clicks and slips are drawn at random with the probabilities below.`, tx`軸の方向から見たラチェットの簡略図です。左の箱に羽根、右の箱に歯車とばね付きの爪があります。羽根への衝突が爪を歯の上まで持ち上げたときだけ、歯車は前へ進みます。前進と滑り戻りは、下の確率に従って無作為に起こします。`) : T(tx`Two boxes of gas joined by an axle. Molecules in the left box kick the vanes; in the right box a toothed wheel is caught by a spring-loaded pawl, which lets it turn one way more easily than the other. The thread winds on a drum and lifts the weight. The clicks and slips are drawn at random with the probabilities below; the gas is there to show the temperatures, and the kicks that really decide the matter are too small and too many to draw.`, tx`軸でつながった 2 つの気体の箱です。左の箱の分子は羽根をけり、右の箱では歯車をばね付きの爪が受け止め、一方へは回りやすく、逆へは回りにくくしています。糸は胴に巻き取られておもりを持ち上げます。前進と滑り戻りは下の確率に従って無作為に起こします。気体の粒は温度を示すためのもので、実際に結果を決める衝突は小さすぎ、多すぎて描けません。`));
      L.setText(st.cap2, T(tx`Teeth gained against time, in units of the attempt time \(\tau\). Dashed: the average drift.`, tx`進んだ歯の数と時間です。時間の単位は試行時間 \(\tau\)、破線は平均の進み方です。`));
      L.setText(st.cap3, T(tx`Average speed against load. The machine stalls where the curve crosses zero; drag the gold point to change the load.`, tx`平均の速さと荷重の関係です。曲線が 0 を横切るところで止まります。金色の点をドラッグすると荷重が変わります。`));
      st.g2.replaceChildren(); const f = L.fig(st.g2, { x: [0, st.tEnd], y: [-8, 8], aspect: 0.62, maxH: 270, xlabel: tx`\(t/\tau\)`, ylabel: T('teeth', '歯') }); st.f2 = f;
      const upto = (t) => { const P = [[0, 0]]; for (let i = 1; i < st.run.length && st.run[i][0] <= t; i++) P.push([st.run[i][0], st.run[i - 1][1]], st.run[i]); P.push([t, P[P.length - 1][1]]); return P; };
      const m = Rr.net * st.tEnd; f.line([[0, 0], [st.tEnd, m]], { c: 'c2', w: 1.8, dash: '6 5' });
      st.drawRec = () => { f.clear('over'); const P = upto(Math.min(st.t, st.tEnd)); f.line(P, { c: 'c1', w: 2.2, layer: 'over' }); const q = P[P.length - 1]; f.dot(q[0], q[1], { c: 'hl', r: 5.5, layer: 'over' }); };
      st.g3.replaceChildren(); const fn = (x) => 100 * ratchet(v.T1, v.T2, x).net, y0 = fn(0), lo = Math.min(-0.15 * Math.abs(y0), fn(1.5)) * 1.15 - 0.6, hi = Math.max(y0, 0.1 * Math.abs(lo)) * 1.2 + 0.6;
      const g = L.fig(st.g3, { x: [0, 1.5], y: [lo, hi], aspect: 0.62, maxH: 270, xlabel: T(tx`load \(L\theta/\varepsilon\)`, tx`荷重 \(L\theta/\varepsilon\)`), ylabel: T(tx`teeth per 100 \(\tau\)`, tx`\(100\,\tau\) あたりの歯数`) });
      g.line(L.sample(0, 1.5, 120, fn), { c: 'c1', w: 2.4 }); g.hline(0, { c: 'ink', w: 1.2, dash: '4 4' }); if (Rr.xs > 0 && Rr.xs < 1.5) { g.dot(Rr.xs, 0, { c: 'c2', r: 5, layer: 'main' }); g.text(Rr.xs, 0, T('stall', '停止'), { small: true, dy: -10, dx: 4, anchor: 'start', c: 'c2', layer: 'main' }); }
      g.handle(v.load, fn(v.load), { c: 'hl', axis: 'x', bounds: [0, 1.5, lo, hi], label: T('load on the drum', '胴にかかる荷重'), onDrag: (x) => ctx.set('load', x) });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('one random run; average speed', '1 回の無作為な記録、平均の速さ') }, { c: 'c2', dash: true, label: T('average drift; stall load', '平均の進み方、停止する荷重') }]);
      const eq = v.T1 === v.T2;
      ctx.readout([
        { k: T('chance of a click forward, per try', '1 回の試行で前へ 1 歯進む確率'), v: tx`\(${tm(Rr.a, 4)}\)` },
        { k: T('chance of a slip back, per try', '1 回の試行で 1 歯滑り戻る確率'), v: tx`\(${tm(Rr.b, 4)}\)` },
        { k: T(tx`average speed`, tx`平均の速さ`), v: T(tx`\(${tm(100 * Rr.net, 2)}\) teeth per \(100\,\tau\)`, tx`\(100\,\tau\) あたり \(${tm(100 * Rr.net, 2)}\) 歯`), tone: 'key' },
        { k: T('stall load', '停止する荷重'), v: Rr.xs > 0 ? tx`\(L\theta=${tm(Rr.xs, 3)}\,\varepsilon\)` : T('none: it cannot lift', 'なし：持ち上げられない') },
        { k: T('work per unit of heat taken from the hot box', '熱い箱から取った熱に対する仕事'), v: Rr.eta > 0 ? tx`\(${tm(Rr.eta, 3)}\)` : tx`\(0\)` },
        { k: T(tx`Carnot limit \(1-T_2/T_1\)`, tx`カルノーの上限 \(1-T_2/T_1\)`), v: Rr.carnot > 0 ? tx`\(${tm(Rr.carnot, 3)}\)` : tx`\(0\)` },
      ], eq && v.load === 0 ? T('At one temperature the wheel clicks forward and slips back equally often. It jiggles for ever and goes nowhere: the pawl is as warm as the vanes, and it jumps off the teeth by itself.', '温度が同じなら、歯車は前進と滑り戻りを同じ頻度で繰り返します。いつまでも揺れ続けますが、どこへも進みません。爪も羽根と同じだけ熱く揺れ、ひとりでに歯から跳ね上がるからです。')
        : Rr.net < 0 ? T(eq || v.T1 >= v.T2 ? 'The load is too great: the weight sinks and turns the wheel backward.' : 'The pawl is now the hotter part. It jumps off the teeth so often that the wheel runs backward, against the shape of the ratchet.', eq || v.T1 >= v.T2 ? '荷重が大きすぎます。おもりが沈み、歯車を逆に回します。' : '今度は爪の方が熱くなっています。爪が歯から何度も跳ね上がるので、歯車は歯の形に逆らって後ろへ回ります。')
          : T('With hot vanes and a cool pawl the noise does work. It is a heat engine: heat flows from the left box to the right one, and part of it lifts the weight.', '羽根が熱く爪が冷たいとき、ゆらぎは仕事をします。これは熱機関です。熱が左の箱から右の箱へ流れ、その一部がおもりを持ち上げます。'));
      st.drawRec();
      if (!st.anim) st.anim = L.animator(st.bar, (dt, t, lab) => { st.step?.(dt); st.drawRec(); L.setText(lab, T(`${st.run[st.i]?.[1] ?? 0} teeth gained`, `進んだ歯：${st.run[st.i]?.[1] ?? 0}`)); }, { autoplay: true, initialT: 0 });
      // the record's clock, the click under way, and the shaking between clicks (exact exponential spread of the wheel's lean)
      st.g = st.g || [0, 0, 0, 0]; const rn = st.rn || (st.rn = lcg(99)), gs = () => Math.sqrt(-2 * Math.log(1 - rn())) * Math.cos(TAU * rn());
      st.step = (dt) => {
        const k = st.R.a + st.R.b; if (st.click === undefined || st.click === null) st.t += (dt * 0.95) / k;
        if (st.t > st.tEnd + (L.reduced() ? 0 : 1.4 / k)) { st.seed = (st.seed % 40) + 1; st.newRun(); st.click = null; const f2 = st.f2; f2.x[1] = st.tEnd; ctx.redraw(); return; }
        const nx = st.run[st.i + 1]; if (nx && st.click == null && st.t >= nx[0]) { st.t = nx[0]; st.click = 0; st.sgn = nx[1] - st.run[st.i][1]; }
        if (st.click != null) { st.click += dt / 0.34; if (st.click >= 1) { st.click = null; st.i++; st.g = [0, 0, 0, 0]; } }
        for (let j = 0; j < 4; j++) { const c = Math.exp(-dt * 9); st.g[j] = st.g[j] * c + Math.sqrt(1 - c * c) * gs(); }
        st.gas?.(dt); st.pose?.();
      };
      L.view3d(ctx, v, {
        host: st.v3, aspect: narrow ? 0.86 : 0.56, maxH: 540, camera: narrow ? [11.6, -9.9, 4.2] : [9.5, -8.15, 3.65], target: narrow ? [0.1, -0.1, 0.1] : [0.4, -0.12, 0.0], fov: 29,
        label: T('3D model of a ratchet and pawl driven by vanes in a gas. Drag to rotate.', '気体中の羽根で動くラチェットと爪の 3D 模型。ドラッグで回転できます。'),
        init(S) { st.flat = false; S.backdrop(); buildRatchet(S, st); },
        update(S, vv) { st.setT(vv); st.pose(); S.invalidate(); },
        fallback() { st.flat = true; st.pose = () => flatRatchet(st, narrow); st.pose(); },
      });
    },
  };
  function ratchetState(st) {
    const n = st.run[st.i]?.[1] ?? 0; let c;
    if (st.click != null) { const s = clamp(st.click, 0, 1); if (st.sgn > 0) c = click(s); else { c = click(1 - s); c = { phi: c.phi - TH, q: c.q }; } }
    else if (L.reduced()) c = { phi: 0, q: WH.q0 };
    else { const e1 = (st.g[0] ** 2 + st.g[1] ** 2) / 2, e2 = (st.g[2] ** 2 + st.g[3] ** 2) / 2; c = shaken(Math.min(0.62 * WH.phiC, (TH * KB * st.v.T1 * e1) / (RT.eps * (1 + st.v.load))), Math.min(0.5, (0.35 * KB * st.v.T2 * e2) / RT.eps)); }
    return { angle: n * TH + c.phi, q: c.q, n };
  }
  function buildRatchet(S, st) {
    const TH3 = S.THREE, brass = S.mat('#c79a4b', { metal: 0.92, rough: 0.26 }), steel = S.mat('#b9bfc6', { metal: 0.92, rough: 0.24 }), dark = S.mat('#6d747c', { metal: 0.85, rough: 0.34 }), wood = S.mat('#6a4630', { rough: 0.45, coat: 0.5 }), vaneM = S.mat('#d9dde2', { metal: 0.55, rough: 0.35 });
    const add = (g, m, p, par) => { const q = solid(new TH3.Mesh(g, m)); if (p) q.position.set(...p); (par ?? S.scene).add(q); return q; }, cylX = (r, len, seg = 40) => new TH3.CylinderGeometry(r, r, len, seg).rotateZ(PI / 2), box = (a, b, c) => new TH3.BoxGeometry(a, b, c);
    // base
    const sh = new TH3.Shape(); { const w = 3.75, h = 1.95, r = 0.18; sh.moveTo(-w + r, -h); sh.lineTo(w - r, -h); sh.quadraticCurveTo(w, -h, w, -h + r); sh.lineTo(w, h - r); sh.quadraticCurveTo(w, h, w - r, h); sh.lineTo(-w + r, h); sh.quadraticCurveTo(-w, h, -w, h - r); sh.lineTo(-w, -h + r); sh.quadraticCurveTo(-w, -h, -w + r, -h); }
    add(new TH3.ExtrudeGeometry(sh, { depth: 0.2, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 4, curveSegments: 10 }), wood, [0, -0.2, BX.z0 - 0.31]);
    // glass cases with brass edges and a bushing where the axle goes through
    const glassM = S.mat('#ffffff', { opacity: S.dark ? 0.035 : 0.05, rough: 0.05, coat: 1, coatRough: 0.03, side: TH3.FrontSide }); const ym = (BX.y0 + BX.y1) / 2, zm = (BX.z0 + BX.z1) / 2, ly = BX.y1 - BX.y0, lz = BX.z1 - BX.z0, t = 0.05;
    for (const xc of [BX.xv, BX.xr]) {
      const pane = (a, b, c, p) => { const m = new TH3.Mesh(box(a, b, c), glassM); m.position.set(...p); m.castShadow = false; m.renderOrder = 5; S.scene.add(m); };
      pane(0.03, ly - t, lz - t, [xc - BX.hw, ym, zm]); pane(0.03, ly - t, lz - t, [xc + BX.hw, ym, zm]); pane(2 * BX.hw - t, 0.03, lz - t, [xc, BX.y0, zm]); pane(2 * BX.hw - t, 0.03, lz - t, [xc, BX.y1, zm]); pane(2 * BX.hw - t, ly - t, 0.03, [xc, ym, BX.z1]);
      for (const sx of [-1, 1]) for (const y of [BX.y0, BX.y1]) add(box(t, t, lz + t), brass, [xc + sx * BX.hw, y, zm]);
      for (const sx of [-1, 1]) for (const z of [BX.z0, BX.z1]) add(box(t, ly - t, t), brass, [xc + sx * BX.hw, ym, z]);
      for (const y of [BX.y0, BX.y1]) for (const z of [BX.z0, BX.z1]) add(box(2 * BX.hw - t, t, t), brass, [xc, y, z]);
      add(box(2 * BX.hw - t, ly - t, 0.03), dark, [xc, ym, BX.z0]);
      for (const sx of [-1, 1]) add(new TH3.TorusGeometry(0.125, 0.045, 14, 40).rotateY(PI / 2), brass, [xc + sx * BX.hw, 0, 0]);
    }
    // the turning part: axle, vanes, drum and ratchet wheel
    const rot = (st.rot = new TH3.Group()); S.scene.add(rot);
    add(cylX(0.062, 6.9), steel, [0, 0, 0], rot); add(cylX(0.13, 1.3), brass, [BX.xv, 0, 0], rot);
    for (let i = 0; i < 6; i++) { const g = new TH3.Group(); g.rotation.x = (i * TAU) / 6; rot.add(g); add(box(1.18, 0.026, 0.88), vaneM, [BX.xv, 0, 0.12 + 0.44], g); }
    add(cylX(0.1, 0.62), brass, [0, 0, 0], rot); for (const s of [-1, 1]) add(cylX(0.21, 0.045), brass, [s * 0.33, 0, 0], rot);
    const W = new TH3.Shape(wheelOutline(8).map(([u, w]) => new TH3.Vector2(-u, w))); for (let i = 0; i < 5; i++) { const a = (i * TAU) / 5 + 0.3, h = new TH3.Path(); h.absarc(0.47 * Math.cos(a), 0.47 * Math.sin(a), 0.155, 0, TAU, true); W.holes.push(h); }
    const toX = new TH3.Matrix4().makeBasis(new TH3.Vector3(0, 1, 0), new TH3.Vector3(0, 0, 1), new TH3.Vector3(1, 0, 0));
    add(new TH3.ExtrudeGeometry(W, { depth: 0.16, bevelEnabled: false, curveSegments: 20 }).applyMatrix4(toX), brass, [BX.xr - 0.08, 0, 0], rot); add(cylX(0.15, 0.4), steel, [BX.xr, 0, 0], rot);
    add(new TH3.SphereGeometry(0.035, 16, 12), S.mat('c2', { rough: 0.3 }), [BX.xr + 0.085, 0, 0.66], rot);   // a painted dot, to see the wheel turn
    // the pawl on its pin, the post that carries it, and the spring
    const [pu, pw] = WH.piv, pawl = (st.pawl = new TH3.Group()); pawl.position.set(BX.xr, -pu, pw); S.scene.add(pawl);
    const PS = new TH3.Shape(pawlOutline().map(([u, w]) => new TH3.Vector2(-(u - pu), w - pw))); add(new TH3.ExtrudeGeometry(PS, { depth: 0.12, bevelEnabled: false, curveSegments: 20 }).applyMatrix4(toX), steel, [-0.06, 0, 0], pawl);
    add(cylX(0.05, 0.86), dark, [BX.xr - 0.28, -pu, pw]); add(cylX(0.075, 0.03), brass, [BX.xr + 0.12, -pu, pw]);
    add(box(0.12, 0.2, 3.2), dark, [BX.xr - 0.66, -pu, BX.z0 + 0.015 + 1.6]); add(box(0.76, 0.1, 0.08), dark, [BX.xr - 0.28, -pu + 0.62, 1.86]); add(box(0.12, 0.82, 0.08), dark, [BX.xr - 0.66, -pu + 0.31, 1.86]);
    st.spA = [BX.xr, -pu + 0.62, 1.82]; const coil = new TH3.CatmullRomCurve3(L.seq(141, (i) => { const s = i / 140; return new TH3.Vector3(0.062 * Math.cos(s * TAU * 6), 0.062 * Math.sin(s * TAU * 6), s); })); st.spring = add(new TH3.TubeGeometry(coil, 280, 0.013, 6), steel, st.spA);
    // thread and weight
    const thM = S.mat(S.dark ? '#e8e2d6' : '#3f3a34', { rough: 0.8, coat: 0 }); st.thread = add(new TH3.CylinderGeometry(0.011, 0.011, 1, 8).rotateX(PI / 2).translate(0, 0, -0.5), thM, [0, -0.108, 0]); add(cylX(0.107, 0.16, 40), thM, [0, 0, 0], rot);
    st.weight = new TH3.Group(); S.scene.add(st.weight); const wg = new TH3.LatheGeometry([[0, -0.5], [0.3, -0.5], [0.33, -0.47], [0.33, -0.05], [0.3, -0.02], [0.07, 0.02], [0.05, 0.1], [0, 0.1]].map((p) => new TH3.Vector2(...p)), 48).rotateX(PI / 2); add(wg, brass, [0, 0, 0], st.weight);
    // the gas
    const NA = 46, r0 = lcg(5), mk = (xc) => L.seq(NA, () => ({ p: [xc + (r0() - 0.5) * 1.7, lerp(BX.y0 + 0.2, BX.y1 - 0.2, r0()), lerp(1.1, BX.z1 - 0.2, r0())], v: [0, 0, 0] })), A = [mk(BX.xv), mk(BX.xr)], gr = 0.055;
    const gauss = () => Math.sqrt(-2 * Math.log(1 - r0())) * Math.cos(TAU * r0()), spd = (Tk) => 0.95 * Math.sqrt(Tk / 300);
    st.at = [S.points(A[0].map((a) => a.p), { c: 'c2', r: gr, rough: 0.35 }), S.points(A[1].map((a) => a.p), { c: 'c1', r: gr, rough: 0.35 })];
    const heat = (Tk) => { const t = clamp((Tk - 150) / 450, 0, 1), c = t < 0.5 ? tint(S, 'c1', S.dark ? '#a9b4c2' : '#8d97a6', t * 1.5) : tint(S, S.dark ? '#c9a08a' : '#b58a72', 'c2', (t - 0.5) * 2); return c; };
    let Tw = [0, 0]; st.setT = (v) => { [v.T1, v.T2].forEach((Tk, j) => { if (Tk === Tw[j]) return; const k = Tw[j] ? Math.sqrt(Tk / Tw[j]) : 0; A[j].forEach((a) => { a.v = k ? a.v.map((x) => x * k) : [0, 1, 2].map(() => gauss() * spd(Tk)); }); st.at[j].material.color.copy(heat(Tk)); }); Tw = [v.T1, v.T2]; st.lT[0].set(null, T(`${v.T1} K: vanes`, `${v.T1} K：羽根`)); st.lT[1].set(null, T(`${v.T2} K: ratchet and pawl`, `${v.T2} K：歯車と爪`)); };
    st.lT = [S.label('', [BX.xv, ym, BX.z1 + 0.3], { small: true, align: 'middle' }), S.label('', [BX.xr + 0.6, ym, BX.z1 + 0.3], { small: true, align: 'middle' })];
    S.label(T('pawl', '爪'), [3.05, -1.75, 1.75], { small: true, to: [BX.xr + 0.06, -0.62, 1.12] }); st.lW = S.label(T('load', '荷重'), [0, 0, 0], { small: true, align: 'middle', to: [0, 0, 0] });
    let last = 0;
    st.gas = (dt) => {
      const ang = -(st.pr?.angle ?? 0), om = dt > 0 ? (ang - last) / dt : 0; last = ang;
      [BX.xv, BX.xr].forEach((xc, j) => {
        const lim = [[xc - BX.hw + 0.08, xc + BX.hw - 0.08], [BX.y0 + 0.08, BX.y1 - 0.08], [BX.z0 + 0.09, BX.z1 - 0.08]], s0 = spd(Tw[j]);
        for (const a of A[j]) {
          const b = a.p.slice(); for (let i = 0; i < 3; i++) { a.p[i] += a.v[i] * dt; const [lo, hi] = lim[i]; if (a.p[i] < lo || a.p[i] > hi) { const sg = a.p[i] < lo ? 1 : -1; a.p[i] = a.p[i] < lo ? lo : hi; const e = Math.sqrt(-2 * Math.log(1 - r0())) * s0; for (let q = 0; q < 3; q++) a.v[q] = q === i ? sg * e : gauss() * s0; } }   // leaves the wall with the wall's temperature
          const y = a.p[1], z = a.p[2], r = Math.hypot(y, z), dx = Math.abs(a.p[0] - xc);
          if (j === 0) { // six flat vanes turning with the axle
            if (dx < 0.66 && r < 1.06) { if (r < 0.2) { const k = 0.2 / Math.max(r, 1e-3); a.p[1] = y * k; a.p[2] = z * k; const vr = (a.v[1] * y + a.v[2] * z) / Math.max(r, 1e-3); if (vr < 0) { a.v[1] -= (2 * vr * y) / r; a.v[2] -= (2 * vr * z) / r; } }
              const al = Math.atan2(-y, z) - ang, k = Math.round(al / (PI / 3)) * (PI / 3), off = r * Math.sin(al - k), al0 = Math.atan2(-b[1], b[2]) - ang, off0 = Math.hypot(b[1], b[2]) * Math.sin(al0 - k);
              if (Math.abs(off) < gr + 0.014 || (off * off0 < 0 && Math.abs(al0 - k) < 0.8)) { const w = k + ang, n = [-Math.cos(w), -Math.sin(w)], sd = Math.sign(off0) || 1, vn = (a.v[1] * n[0] + a.v[2] * n[1]) * sd - om * r * sd * 0; if (vn < 0) { a.v[1] -= 2 * vn * sd * n[0]; a.v[2] -= 2 * vn * sd * n[1]; } const m2 = (gr + 0.016) * sd - off; a.p[1] += m2 * n[0]; a.p[2] += m2 * n[1]; } }
          } else { // the wheel as a disc, the pawl and its post as rounded bars
            if (r < 1.06 && dx < 0.08 + gr) { if (Math.abs(b[0] - xc) >= 0.08 + gr) { a.p[0] = xc + Math.sign(b[0] - xc) * (0.081 + gr); a.v[0] = Math.sign(b[0] - xc) * Math.abs(a.v[0]); } else { const k = 1.061 / Math.max(r, 1e-3); a.p[1] = y * k; a.p[2] = z * k; const vr = (a.v[1] * y + a.v[2] * z) / r; if (vr < 0) { a.v[1] -= (2 * vr * y) / r; a.v[2] -= (2 * vr * z) / r; } } }
            else if (r < 0.2 + gr && dx < 0.26) { const k = (0.21 + gr) / Math.max(r, 1e-3); a.p[1] = y * k; a.p[2] = z * k; }
            for (const [q0, q1, rr] of [[[xc, 0, 0.95], [xc, -pu, pw], 0.2], [[xc - 0.66, -pu, -1.3], [xc - 0.66, -pu, 1.9], 0.2], [[xc - 0.66, -pu, 1.86], [xc, -pu + 0.62, 1.86], 0.14], [[xc - 0.7, -pu, pw], [xc + 0.12, -pu, pw], 0.13]]) { const e = [q1[0] - q0[0], q1[1] - q0[1], q1[2] - q0[2]], w = [a.p[0] - q0[0], a.p[1] - q0[1], a.p[2] - q0[2]], s = clamp((e[0] * w[0] + e[1] * w[1] + e[2] * w[2]) / (e[0] ** 2 + e[1] ** 2 + e[2] ** 2), 0, 1), n = [w[0] - s * e[0], w[1] - s * e[1], w[2] - s * e[2]], dd = Math.hypot(...n) || 1e-3; if (dd < rr) { for (let i = 0; i < 3; i++) { n[i] /= dd; a.p[i] += (rr - dd) * n[i]; } const vn = a.v[0] * n[0] + a.v[1] * n[1] + a.v[2] * n[2]; if (vn < 0) for (let i = 0; i < 3; i++) a.v[i] -= 2 * vn * n[i]; } }
          }
        }
        st.at[j].update(A[j].map((a) => a.p));
      });
    };
    st.setT(st.v); if (S.reduced()) for (let i = 0; i < 500; i++) st.gas(0.02); else for (let i = 0; i < 60; i++) st.gas(0.03);
    st.pose = () => {
      const q = (st.pr = ratchetState(st)); rot.rotation.x = -q.angle; pawl.rotation.x = -(q.q - WH.q0);
      // spring from its arm to the middle of the pawl's back
      const dq = q.q - WH.q0, X = 0.62 - pu, Z = WH.ROOT + (0.62 / pu) * (pw - WH.ROOT) + 0.115 - pw, y1 = -(pu + X * Math.cos(dq) - Z * Math.sin(dq)), z1 = pw + X * Math.sin(dq) + Z * Math.cos(dq);
      const a = st.spA, d = new TH3.Vector3(0, y1 - a[1], z1 - a[2]), len = d.length(); st.spring.position.set(a[0], a[1], a[2]); st.spring.quaternion.setFromUnitVectors(new TH3.Vector3(0, 0, 1), d.normalize()); st.spring.scale.set(1, 1, len);
      const ld = st.v.load, sc = 0.5 + 0.7 * Math.cbrt(ld / 1.5), zt = -0.62 + 0.108 * q.angle; st.weight.visible = ld > 0; st.weight.scale.setScalar(0.62 * sc); st.weight.position.set(0, -0.108, zt - 0.062 * sc); st.thread.scale.set(1, 1, -zt); st.lW.show(ld > 0); st.lW.set([0.1, -1.7, zt - 0.62]); st.lW.point([0.05, -0.108 - 0.2 * sc, zt - 0.24 * sc]);
      S.invalidate();
    };
  }
  function flatRatchet(st, narrow) {
    st.v3.replaceChildren(); const q = (st.pr = ratchetState(st)), f = L.fig(st.v3, { x: [-4.2, 2.4], y: [-1.6, 2.3], equal: true, axes: false, grid: false, maxH: narrow ? 260 : 380 });
    f.rect(-4.1, -1.5, 2.8, 3.6, { c: 'c2', fo: 0.08, w: 1.4 }); f.rect(-1.2, -1.5, 3.4, 3.6, { c: 'c1', fo: 0.08, w: 1.4 });
    const tr = ([u, w], a) => [u * Math.cos(a) - w * Math.sin(a), u * Math.sin(a) + w * Math.cos(a)]; f.poly(wheelOutline(4).map((p) => tr(p, q.angle)), { c: 'hl', fo: 0.35, w: 1.6 });
    const [pu, pw] = WH.piv; f.poly(pawlOutline().map(([u, w]) => { const r = tr([u - pu, w - pw], q.q - WH.q0); return [r[0] + pu, r[1] + pw]; }), { c: 'ink', fo: 0.3, w: 1.6 }); f.dot(pu, pw, { c: 'ink', r: 4 });
    for (let i = 0; i < 6; i++) { const a = q.angle + (i * PI) / 3; f.seg([-2.7, 0.2], [-2.7 + 1.05 * Math.cos(a), 0.2 + 1.05 * Math.sin(a)], { c: 'c2', w: 4 }); }
    f.text(-2.7, 1.75, `${st.v.T1} K`, { small: true, c: 'c2' }); f.text(-0.6, 1.75, `${st.v.T2} K`, { small: true, c: 'c1' });
  }

  /* ================= 3. kinesin ================= */
  const MT = { R: 10.25, N: 13, rise: 0.946, mono: 4.1, dim: 9 };                   // radius to the monomer centers, protofilaments, stagger, monomer length
  const KG = { X0: 7, len: 17, bead: 6.4, off: 1.25 };                             // nm; the trap offset is drawn at 1.25 nm per pN
  function tubulinBeads(k) {
    return pack((x, y, z) => { const q = Math.pow(Math.pow(Math.abs(x) / 2.12, 3.4) + Math.pow(Math.abs(y) / (2.5 + 0.1 * z), 3.0) + Math.pow(Math.abs(z) / 2.28, 2.8), 1 / 3); const ridge = 0.35 * Math.exp(-(((y + 0.75) / 0.6) ** 2)) * smooth(z); return (q - 1) * 2.1 - ridge + 0.3 * vnoise(x * 0.9 + 7 * k, y * 0.9, z * 0.9); }, [-2.4, 2.4, -2.9, 2.9, -2.6, 2.9], 0.66, 0.52, 20 + k);
  }
  function headBeads() {
    const s = (x, y, z) => Math.min(ell([x, y, z], [-0.35, 0, 0], [2.35, 2.05, 2.25]), ell([x, y, z], [1.55, 0.1, 0.35], [1.75, 1.45, 1.5]), ell([x, y, z], [-0.3, 0, -1.2], [2.3, 1.7, 1.15])) + 0.32 * vnoise(x * 1.05 + 3, y * 1.05, z * 1.05);
    return pack((x, y, z) => Math.max(s(x, y, z), 0.62 - seg3([x, y, z], [-1.3, -2.1, 0.9], [0.3, -2.1, 0.7])), [-3, 3.5, -2.5, 2.5, -2.6, 2.7], 0.5, 0.4, 31);
  }
  // where everything is, in nm along the microtubule: heads 0 and 1, the junction of the neck linkers
  function walker(n, s, sgn) {
    const lead = mod(n, 2), d = STEP.d;
    if (s === null || s === undefined) return { heads: lead === 0 ? [[d * n, 0, 0], [d * (n - 1), 0, 0]] : [[d * (n - 1), 0, 0], [d * n, 0, 0]], J: [d * n - d / 2, 0, STEP.jz], lead, mov: -1 };
    const mov = sgn > 0 ? 1 - lead : lead, base = sgn > 0 ? d * n : d * (n - 1), side = mov === 0 ? -1 : 1, e = sgn > 0 ? s : 1 - s, w = swing(e, side), j = junction(e, side), H = [];
    H[1 - mov] = [base, 0, 0]; H[mov] = [base + w[0], w[1], w[2]]; return { heads: H, J: [base + j[0], j[1], j[2]], lead, mov };
  }
  D['mm-kinesin'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, narrow = (ctx.host.clientWidth || 900) < 560;
      if (!st.frame || !st.frame.isConnected) {
        st.anim?.stop(); st.anim = null; ctx.host.replaceChildren(); st.key = '';
        st.frame = L.h('div', '', ctx.host); st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame); st.bar = L.h('div', '', st.frame);
        const row = L.h('div', 'lab-row', st.frame); st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap2 = L.h('p', 'lab-cap', st.c1); st.g2 = L.h('div', '', st.c1); st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2); st.leg = L.h('div', '', st.frame); st.seed = 4; st.flat = false;
      }
      const A = Math.pow(10, v.lA), K = kinesin(v.F, A), key = v.F + '|' + v.lA; st.K = K; st.v = v; const flat = FLAT();
      if (st.key !== key) { const live = st.run && st.i < st.run.length - 1; st.key = key; st.newRun = () => { st.run = kinesinRun(st.v.F, Math.pow(10, st.v.lA), 16, st.seed); st.i = 0; st.t = 0; st.s = null; }; void live; st.newRun(); if (L.reduced()) { st.i = st.run.length - 1; st.t = st.run[st.i][0]; } }
      L.setText(st.cap1, flat ? T(tx`A kinesin motor on a microtubule from the side, simplified, with distances in nanometers to scale except for the shortened stalk and the bead, which in experiments is some hundred times wider than a head. A focused infrared beam holds the bead and pulls it back.`, tx`微小管の上のキネシンを横から見た簡略図です。距離はナノメートルの縮尺どおりですが、柄は短くし、実験では頭部の約 100 倍の幅があるビーズも小さく描いています。絞った赤外線のビームがビーズを捕まえ、後ろへ引きます。`) : T(tx`A kinesin motor on a microtubule, built to scale in nanometers: each head is about 5 nm across, each step 8.2 nm. The stalk is drawn shorter than it is, and the bead, which in experiments is some hundred times wider than a head, is drawn very small. A focused infrared beam holds the bead and pulls it back. Drag the gold ball to move the beam.`, tx`微小管の上のキネシンです。ナノメートルの縮尺どおりに作っています。頭部の幅は約 5 nm、1 歩は 8.2 nm です。柄は実際より短く、ビーズ（実験では頭部の約 100 倍の幅）はずっと小さく描いています。絞った赤外線のビームがビーズを捕まえ、後ろへ引きます。金色の球をドラッグするとビームが動きます。`));
      L.setText(st.cap2, T(tx`Position of the motor against time, one random run of sixteen steps. Gray: the bead’s thermal jitter, \(\sqrt{k_BT/\kappa}\) wide with \(\kappa=0.35\ \mathrm{pN/nm}\) for trap and tether together.`, tx`モーターの位置と時間です。16 歩の無作為な記録 1 回分です。灰色はビーズの熱ゆらぎで、トラップとつなぎを合わせた \(\kappa=0.35\ \mathrm{pN/nm}\) に対し幅 \(\sqrt{k_BT/\kappa}\) です。`));
      L.setText(st.cap3, T(tx`Average speed against the backward pull. Dashed: with plenty of ATP. The speed reaches zero where backward steps become as common as forward ones.`, tx`平均の速さと後ろ向きの力です。破線は ATP が十分なときです。後退の歩が前進と同じ頻度になるところで、速さは 0 になります。`));
      st.g2.replaceChildren(); const run = st.run, tE = run[run.length - 1][0] * 1.03, ys = run.map((p) => p[1] * KN.d), y0 = Math.min(0, ...ys) - 14, y1 = Math.max(24, ...ys) + 14, ms = tE < 1.2;
      const f = L.fig(st.g2, { x: [0, ms ? tE * 1000 : tE], y: [y0, y1], aspect: 0.62, maxH: 280, xlabel: ms ? T('time (ms)', '時間（ms）') : T('time (s)', '時間（s）'), ylabel: 'nm' }), tu = ms ? 1000 : 1; st.f2 = f;
      const rj = lcg(st.seed * 977 + 3), NJ = 420, jit = L.seq(NJ, () => Math.sqrt(-2 * Math.log(1 - rj())) * Math.cos(TAU * rj()) * K.sig);
      const nAt = (t) => { let n = 0; for (const p of run) { if (p[0] <= t) n = p[1]; else break; } return n; };
      st.drawRec = () => {
        f.clear('over'); const now = Math.min(tE, st.tShow ?? st.t), J = []; for (let i = 0; i < NJ; i++) { const t = (tE * i) / (NJ - 1); if (t > now) break; J.push([t * tu, nAt(t) * KN.d + jit[i]]); } if (J.length > 1) f.line(J, { c: 'muted', w: 1, op: 0.55, layer: 'over' });
        const P = [[0, 0]]; for (let i = 1; i < run.length && run[i][0] <= now; i++) P.push([run[i][0] * tu, run[i - 1][1] * KN.d], [run[i][0] * tu, run[i][1] * KN.d]); P.push([now * tu, P[P.length - 1][1]]); f.line(P, { c: 'c1', w: 2.4, layer: 'over' }); const q = P[P.length - 1]; f.dot(q[0], q[1], { c: 'hl', r: 5.5, layer: 'over' });
      };
      st.g3.replaceChildren(); const vA = (F, a) => kinesin(F, a).v, g = L.fig(st.g3, { x: [0, 10], y: [-120, 900], aspect: 0.62, maxH: 280, xlabel: T(tx`backward pull \(F\) (pN)`, tx`後ろ向きの力 \(F\)（pN）`), ylabel: 'nm/s' });
      g.line(L.sample(0, 10, 100, (F) => vA(F, 3000)), { c: 'muted', w: 1.8, dash: '6 5' }); g.line(L.sample(0, 10, 100, (F) => vA(F, A)), { c: 'c1', w: 2.4 }); g.dot(K.stall, 0, { c: 'c2', r: 5, layer: 'main' }); g.text(K.stall, 0, T('stall', '停止'), { small: true, c: 'c2', dy: -10, anchor: 'start', dx: 2, layer: 'main' });
      g.handle(v.F, K.v, { c: 'hl', axis: 'x', bounds: [0, 10, -120, 900], label: T('backward pull', '後ろ向きの力'), onDrag: (x) => ctx.set('F', x) });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('one head; motor position; speed at this [ATP]', '一方の頭部、モーターの位置、この [ATP] での速さ') }, { c: 'c2', label: T('the other head; stall', 'もう一方の頭部、停止点') }, { c: 'muted', label: T('bead jitter; speed at 3 mM ATP', 'ビーズのゆらぎ、3 mM ATP での速さ') }]);
      ctx.readout([
        { k: T('average speed', '平均の速さ'), v: tx`\(${tm(K.v, Math.abs(K.v) < 10 ? 2 : 0)}\ \mathrm{nm/s}\)`, tone: 'key' },
        { k: T('steps per second, ATP used per second', '1 秒あたりの歩数（使う ATP の数）'), v: tx`\(${tm(K.k, K.k < 1 ? 3 : 1)}\)` },
        { k: T('forward steps for each backward one', '後退 1 歩あたりの前進の歩数'), v: tx`\(${K.R >= 100 ? tm(K.R, 0) : tm(K.R, 2)}\)` },
        { k: T('work done per forward step', '前進 1 歩の仕事'), v: tx`\(${tm(K.work, 1)}\ \mathrm{pN\,nm}\)` },
        { k: T('share of the ATP energy turned into work', 'ATP のエネルギーのうち仕事になる割合'), v: `${fmt(Math.max(0, 100 * K.eff), 0)}%` },
        { k: T('stall force', '停止する力'), v: tx`\(${tm(K.stall, 1)}\ \mathrm{pN}\)` },
      ], v.F > K.stall + 0.05 ? T('Beyond stall the beam wins. Backward steps outnumber forward ones, and the motor walks slowly backward, still burning ATP.', '停止する力を超えると、ビームの勝ちです。後退が前進を上回り、モーターは ATP を使いながらゆっくり後ろへ歩きます。')
        : v.F > 5.5 ? T('Near stall the motor hesitates and slips back. It still spends an ATP on nearly every step, whichever way the step goes.', '停止する力に近づくと、モーターはためらい、後ろへ滑ります。それでも、どちらへ進む歩でも、ほぼ 1 歩ごとに ATP を 1 個使います。')
          : v.lA < 1.9 ? T('ATP is scarce, so the motor spends most of its time waiting with one head bound. The steps are as long as ever; only the waits grow.', 'ATP が少ないので、モーターは一方の頭部で結合したまま待つ時間が長くなります。歩幅は変わらず、待ち時間だけが延びます。')
            : T('The rear head lets go, swings past the bound one and lands 16.4 nm further on, so the cargo moves 8.2 nm. One ATP is spent on each step.', '後ろの頭部が離れ、結合している頭部を追い越して 16.4 nm 先に着地するので、荷物は 8.2 nm 進みます。1 歩ごとに ATP を 1 個使います。'));
      st.drawRec();
      st.step = (dt) => {
        const slow = st.K.k * 1.05;                                               // the display runs at about one step a second
        if (st.i >= st.run.length - 1) { st.end = (st.end || 0) + dt; if (st.end > 1.6) { st.end = 0; st.seed = (st.seed % 50) + 1; const cam = st.cam, n0 = st.run[st.i][1]; st.newRun(); st.cam = cam - n0 * KN.d; ctx.redraw(); return; } }
        else if (st.s === null) { const nx = st.run[st.i + 1]; st.t += dt / slow; const a = st.run[st.i][0], b = nx[0], left = (b - st.t) * slow; st.wait = clamp(1 - left / 0.45, 0, 1); if (st.t >= b) { st.t = b; st.s = 0; st.sgn = nx[1] - st.run[st.i][1]; } void a; }
        else { st.s += dt / 0.5; if (st.s >= 1) { st.s = null; st.i++; st.wait = 0; } }
        st.tShow = st.s !== null && st.s < 0.5 ? st.t - 1e-9 : st.t; st.pose?.(dt);
      };
      if (!st.anim) st.anim = L.animator(st.bar, (dt, t, lab) => { if (dt > 0) st.step(dt); st.drawRec(); const k = st.K.k * 1.05; L.setText(lab, k > 1.4 ? T(`slowed about ${fmt(k, 0)} times`, `約 ${fmt(k, 0)} 分の 1 の速さで表示`) : k > 0.7 ? T('about real time', 'ほぼ実際の速さ') : T(`sped up about ${fmt(1 / k, 1 / k < 10 ? 1 : 0)} times`, `約 ${fmt(1 / k, 1 / k < 10 ? 1 : 0)} 倍の速さで表示`)); }, { autoplay: true });
      L.view3d(ctx, v, {
        host: st.v3, aspect: narrow ? 0.92 : 0.56, maxH: 540, camera: narrow ? [22, -88, 34] : [13, -61, 26], target: narrow ? [-1.5, 0, 10] : [-1.5, 0, 10.6], fov: 29,
        label: T('3D model of a kinesin motor walking along a microtubule and pulling a bead against an optical trap. Drag to rotate.', '光トラップに逆らってビーズを引きながら微小管の上を歩くキネシンの 3D 模型。ドラッグで回転できます。'),
        init(S) { st.flat = false; S.backdrop(); buildKinesin(S, st, ctx); },
        update(S) { st.pose(0); S.invalidate(); },
        fallback() { st.flat = true; st.pose = () => flatKinesin(st, narrow); st.pose(); },
      });
    },
  };
  function buildKinesin(S, st, ctx) {
    const TH3 = S.THREE, V = (a) => new TH3.Vector3(...a), tube = (st.mt = new TH3.Group()); S.add(tube);
    const pale = S.dark ? '#c4c8c2' : '#e2e2da', ca = tint(S, 'c3', pale, 0.74), cb = tint(S, 'c3', pale, 0.4);
    [['a', ca, -MT.mono], ['b', cb, 0]].forEach(([, col, dx], k) => {
      const m = solid(new TH3.InstancedMesh(geoOf(S, tubulinBeads(k), 0.56, col, { reach: 0.9 }), protein(S), MT.N * MT.dim)); m.frustumCulled = false; let i = 0;
      for (let j = 0; j < MT.N; j++) for (let d = 0; d < MT.dim; d++) { const az = (j * TAU) / MT.N, x = (d - (MT.dim - 1) / 2) * 2 * MT.mono + dx + 0.6 + mod(j * MT.rise, 2 * MT.mono) - (j > 6 ? 0 : 0); m.setMatrixAt(i++, new TH3.Matrix4().makeRotationX(-az).multiply(new TH3.Matrix4().makeTranslation(x, 0, MT.R))); }
      tube.add(m);
    });
    tube.position.z = -(MT.R + 2.35);
    const hg = headBeads(); st.heads = ['c1', 'c2'].map((c) => { const m = solid(new TH3.Mesh(geoOf(S, hg, 0.24, tint(S, c, '#ffffff', S.dark ? 0.08 : 0.16)), protein(S))); S.add(m); return m; });
    st.nl = ['c1', 'c2'].map((c) => S.tube([[0, 0, 0], [0, 0, 1]], { r: 0.24, c: tint(S, c, '#ffffff', 0.12), rough: 0.5, coat: 0.2, radial: 10 }));
    const cc = [0, PI].map((o) => L.seq(60, (i) => { const z = (KG.len * i) / 59; return [0.5 * Math.cos((TAU * z) / 14 + o), 0.5 * Math.sin((TAU * z) / 14 + o), z]; })), B = helix(cc[0], { r: 0.38, bead: 0.29, seed: 41 }); helix(cc[1], { r: 0.38, bead: 0.29, seed: 42, out: B });
    st.stalk = solid(new TH3.Mesh(geoOf(S, B, 0.22, tint(S, 'c4', S.dark ? '#d8d4e4' : '#efecf7', 0.3)), protein(S))); S.add(st.stalk);
    st.bead = solid(new TH3.Mesh(new TH3.SphereGeometry(KG.bead, 72, 48), S.mat(S.dark ? '#c9cfd6' : '#eef1f3', { rough: 0.22, coat: 0.9, coatRough: 0.08 }))); S.add(st.bead);
    // the laser: a beam pinched to a waist at its focus, drawn as a soft shell
    const waist = (z) => 2.6 * Math.sqrt(1 + (z / 5.5) ** 2), beam = (k, o) => { const g = new TH3.LatheGeometry(L.seq(49, (i) => { const z = -26 + i; return new TH3.Vector2(waist(z) * k, z); }), 64).rotateX(PI / 2), m = new TH3.Mesh(g, new TH3.MeshBasicMaterial({ color: S.dark ? '#ff6a52' : '#e8432e', transparent: true, opacity: o, depthWrite: false, side: TH3.DoubleSide })); m.renderOrder = 6; return m; };
    st.trap = new TH3.Group(); st.trap.add(beam(1, S.dark ? 0.07 : 0.09), beam(0.6, S.dark ? 0.09 : 0.12)); S.add(st.trap);
    st.lab0 = S.label(T('pull of the trap', 'トラップの引く力'), [0, 0, 0], { small: true, align: 'middle', c: 'neg' }); st.arrow = S.arrow([0, 0, 0], [-1, 0, 0], { c: 'neg', r: 0.42, head: 2.4 });
    st.h = S.handle([0, 0, 0], { r: 0.85, c: 'hl', plane: [[0, 1, 0], [0, 0, 0]], onDrag: (q) => { const F = clamp((st.bx - q.x) / KG.off, 0, 10); ctx.set('F', F); return [st.bx - KG.off * st.v.F, 0, st.hz]; } });
    const mm = S.mat('#ffffff', { vertexColors: true, rough: 0.35, coat: 0.5 }); st.adp = new TH3.InstancedMesh(ballsGeo(S, ATOMS.adp, 12), mm, 6); st.pho = new TH3.InstancedMesh(ballsGeo(S, ATOMS.pi, 12), mm, 6); for (const m of [st.adp, st.pho]) { m.frustumCulled = false; m.castShadow = true; S.add(m); }
    st.lab = { mt: S.label(T('microtubule', '微小管'), [-30, 0, 4.2], { small: true, to: [-23, -5, -1.2] }), trap: S.label(T('laser trap', 'レーザートラップ'), [0, 0, 0], { small: true, align: 'end', to: [0, 0, 0] }), nk: S.label(T('neck linker', 'ネックリンカー'), [0, 0, 0], { small: true, to: [0, 0, 0] }), plus: S.label(T('plus end', 'プラス端'), [22, -3, 7.2], { small: true, align: 'middle' }) };
    S.arrow([19.5, -3, 5], [5, 0, 0], { c: 'muted', r: 0.2 });
    st.lean = 0; st.lv = 0; const rn = lcg(1234), gs = () => Math.sqrt(-2 * Math.log(1 - rn())) * Math.cos(TAU * rn());
    st.pose = (dt) => {
      const n = st.run[st.i][1], W = walker(n, st.s, st.sgn), F = st.v.F; if (st.cam === undefined || (L.reduced() && !dt)) st.cam = W.J[0]; st.cam += (W.J[0] - st.cam) * (1 - Math.exp(-(dt || 0) * 1.7));
      const X = (p) => [p[0] - st.cam + KG.X0, p[1], p[2]]; tube.position.x = KG.X0 - mod(st.cam, 2 * MT.mono);
      if (dt) { const c = Math.exp(-dt * 7); st.lean = st.lean * c + Math.sqrt(1 - c * c) * gs(); }
      const J = X(W.J), el = (lerp(60, 33, Math.sqrt(F / 10)) + 3.2 * st.lean) * DEG, dir = V([-Math.cos(el), 0, Math.sin(el)]);
      W.heads.forEach((h, i) => { const p = X(h), up = W.mov === i ? 1 : 0, tl = up ? 0.35 * Math.sin(PI * smooth(st.s)) : 0; st.heads[i].position.set(p[0], p[1], p[2] + STEP.hz); st.heads[i].rotation.y = tl; const a = [p[0] + STEP.nl[0], p[1] + STEP.nl[1], p[2] + STEP.hz + STEP.nl[2]], m = [lerp(a[0], J[0], 0.45), lerp(a[1], J[1], 0.45), Math.max(a[2], J[2]) + 0.15]; st.nl[i].update([a, m, J]); });
      st.stalk.position.set(J[0], J[1], J[2] - 0.1); st.stalk.quaternion.setFromUnitVectors(V([0, 0, 1]), dir); const b = V(J).addScaledVector(dir, KG.len + KG.bead - 0.25); st.bead.position.copy(b); st.bx = b.x; st.hz = b.z - KG.bead - 3.4;
      const tx0 = b.x - KG.off * F; st.trap.position.set(tx0, 0, b.z); st.h.at([tx0, 0, st.hz]); st.h.userData.handle.plane = [[0, 1, 0], [0, 0, 0]];
      if (F > 0.05) { st.arrow.visible = true; st.arrow.set([b.x - KG.bead * 0.2, b.y - KG.bead * 1.02, b.z], [-(2.2 + 0.85 * F), 0, 0]); } else st.arrow.visible = false; st.lab0.show(F > 0.05); st.lab0.set([b.x - 7.5 - 0.85 * F, b.y - KG.bead, b.z - 2.2]);
      st.lab.trap.set([tx0 - 8.5, 0, b.z - 11.5]); st.lab.trap.point([tx0 - 4.4, 0, b.z - 13]); st.lab.nk.set([J[0] + 5.5, J[1] - 1, J[2] + 6]); st.lab.nk.point([J[0] + 0.5, J[1], J[2]]);
      // nucleotides: ATP comes to the front head, its phosphate leaves after the step, ADP leaves as the head lands again
      let k = 0; const put = (p, away, withPi, gap) => { const e = smooth(1 - away), sc = 1.5 * smooth(Math.min(1, (1 - away) * 3)) + 1e-4, q = [p[0] - 0.5 + 5 * (1 - e), p[1] - 2.35 - 7 * (1 - e), p[2] + STEP.hz + 0.85 + 5 * (1 - e)], M = new TH3.Matrix4().makeRotationX(1.2).multiply(new TH3.Matrix4().makeScale(sc, sc, sc)); M.setPosition(...q); st.adp.setMatrixAt(k, M); const M2 = new TH3.Matrix4().makeRotationX(1.2).multiply(new TH3.Matrix4().makeTranslation(gap, 0, 0)).multiply(new TH3.Matrix4().makeScale(withPi ? sc : 1e-4, withPi ? sc : 1e-4, withPi ? sc : 1e-4)); const g = new TH3.Vector3().setFromMatrixPosition(M2); M2.setPosition(q[0] + g.x, q[1] + g.y, q[2] + g.z); st.pho.setMatrixAt(k, M2); k++; };
      const Hs = W.heads.map(X); if (W.mov < 0) { put(Hs[W.lead], 1 - (st.wait || 0), true, 0); put(Hs[1 - W.lead], 0, (st.wait || 0) < 0.5, 0.5 + 6 * (st.wait || 0)); } else { put(Hs[1 - W.mov], 0, true, 0); put(Hs[W.mov], smooth((st.s - 0.82) / 0.18), false, 0); }
      while (k < 6) { const z = new TH3.Matrix4().makeScale(1e-4, 1e-4, 1e-4); st.adp.setMatrixAt(k, z); st.pho.setMatrixAt(k, z); k++; } st.adp.instanceMatrix.needsUpdate = st.pho.instanceMatrix.needsUpdate = true;
      S.invalidate();
    };
  }
  function flatKinesin(st, narrow) {
    st.v3.replaceChildren(); const f = L.fig(st.v3, { x: [-26, 26], y: [-9, 32], equal: true, axes: false, grid: false, maxH: narrow ? 280 : 420 }), W = walker(st.run[st.i][1], st.s, st.sgn), cam = W.J[0], X = (x) => x - cam + 7, F = st.v.F;
    for (let i = -5; i <= 5; i++) { const x = 7 - mod(cam, 8.2) + i * 8.2; for (const [y, h] of [[-4.6, 4.5], [-9, 4.2]]) { f.rect(x - 1.5, y, 4, h, { c: 'c3', fo: 0.45, w: 1, rx: 5 }); f.rect(x - 5.6, y, 4, h, { c: 'c3', fo: 0.16, w: 1, rx: 5 }); } }
    W.heads.forEach((h, i) => { f.poly(L.seq(30, (k) => { const a = (TAU * k) / 30; return [X(h[0]) + 2.6 * Math.cos(a) + (Math.cos(a) > 0 ? 0.7 * Math.cos(a) : 0), h[2] + 2.5 + 2.2 * Math.sin(a)]; }), { c: i ? 'c2' : 'c1', fo: 0.65, w: 1.6 }); f.seg([X(h[0]), h[2] + 4.3], [7, W.J[2]], { c: i ? 'c2' : 'c1', w: 3 }); });
    const el = lerp(60, 33, Math.sqrt(F / 10)) * DEG, e = [7 - 17 * Math.cos(el), W.J[2] + 17 * Math.sin(el)], b = [e[0] - 6 * Math.cos(el), e[1] + 6 * Math.sin(el)]; f.seg([7, W.J[2]], e, { c: 'c4', w: 5 }); f.circle(b[0], b[1], 6, { c: 'muted', fill: true, fo: 0.25 });
    const xt = b[0] - 1.25 * F; for (const s of [1, -1]) f.line(L.sample(-9, 32, 60, (z) => [xt + s * 2.6 * Math.sqrt(1 + ((z - b[1]) / 5.5) ** 2), z]), { c: 'neg', w: 1.4, op: 0.7 }); if (F > 0.05) f.arrow([b[0], b[1]], [b[0] - 2.2 - 0.85 * F, b[1]], { c: 'neg', w: 3 });
  }

  (window.LabModels = window.LabModels || {})['molecular-motors'] = { SY, synthase, pocket, openness, atpMade, BETA_AZ, RT, ratchet, ratchetRun, WH, TH, noseAt, pawlAngle, click, shaken, pawlOutline, profile, KN, kinesin, kinesinRun, STEP, swing, junction, walker, KB, QE, FAR, RG,
    geom: { synthBeads, skin, sector, lobe, shaftE, ringR, AS, PK, headBeads, tubulinBeads, MT, ATOMS } };
})();
