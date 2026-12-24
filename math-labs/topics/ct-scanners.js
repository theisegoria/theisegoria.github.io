'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ---------------- models (no DOM) ----------------
   * Attenuation: NIST mass attenuation coefficients of water and ICRU-44 cortical bone, log-log interpolation; CT number
   * HU = 1000 (mu - mu_w)/mu_w. Gantry: third-generation fan geometry (source to center 0.54 m, source to detector 0.95 m,
   * 888 channels), fan ray (beta, phi) = parallel ray at angle beta - phi, offset R sin(phi).
   * Reconstruction: parallel projections by bilinear sampling along rays, the band-limited ramp kernel of Kak and Slaney (their eq. 61:
   * 1/4t^2 at 0, -1/(n pi t)^2 at odd n), linear-interpolation backprojection.
   * Dose: DLP = CTDIvol x length, effective dose = k DLP; noise falls as 1/sqrt(dose x slice thickness).
   * The head is an implicit model (a signed distance for the skin, analytic organs, noise for the folds of the cortex).
   */
  const E_T = [20, 30, 40, 50, 60, 80, 100, 150, 200];
  const MW = [0.8096, 0.3756, 0.2683, 0.2269, 0.2059, 0.1837, 0.1707, 0.1505, 0.137], MB = [4.001, 1.331, 0.6655, 0.4242, 0.3148, 0.2229, 0.1855, 0.148, 0.1309];
  const loglog = (tab) => (E) => { let i = 0; while (i < E_T.length - 2 && E > E_T[i + 1]) i++; const t = Math.log(E / E_T[i]) / Math.log(E_T[i + 1] / E_T[i]); return Math.exp(lerp(Math.log(tab[i]), Math.log(tab[i + 1]), t)); };
  const muWater = loglog(MW), mb = loglog(MB), muBone = (E) => 1.92 * mb(E);   // 1/cm
  const hu = (mu, E = 70) => (1000 * (mu - muWater(E))) / muWater(E), muOf = (h, E = 70) => Math.max(0, muWater(E) * (1 + h / 1000));
  const GEO = { R: 0.54, SDD: 0.95, half: 27.2 * DEG, nch: 888, g: 9.80665 };
  const spin = (Tr) => { const om = TAU / Tr; return { om, a: om * om * GEO.R, G: (om * om * GEO.R) / GEO.g, v: om * GEO.R }; };
  const fov = () => 2 * GEO.R * Math.sin(GEO.half);
  const DOSE = { D0: 56, h0: 5, s0: 4, k: 0.0021, len: 16 };
  const noiseHU = (Dv, h) => DOSE.s0 * Math.sqrt((DOSE.D0 / Dv) * (DOSE.h0 / h));
  const dose = (Dv, len = DOSE.len) => ({ DLP: Dv * len, E: DOSE.k * Dv * len });
  const gray = (h, C, W) => clamp((h - (C - W / 2)) / W, 0, 1);

  function makeHead(lesion) {
    const { sqrt, abs, min, max, sin, cos, exp, floor, hypot, PI } = Math;
    const sm = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };
    const smax = (a, b, k) => -smin(-a, -b, k);
    const ell = (x, y, z, a, b, c) => { const X = x / a, Y = y / b, Z = z / c, k0 = sqrt(X * X + Y * Y + Z * Z), k1 = hypot(X / a, Y / b, Z / c); return k1 < 1e-9 ? -min(a, b, c) : (k0 * (k0 - 1)) / k1; };
    const cone = (x, y, z, ax, ay, az, bx, by, bz, r0, r1) => { const ux = bx - ax, uy = by - ay, uz = bz - az, L = ux * ux + uy * uy + uz * uz; let t = ((x - ax) * ux + (y - ay) * uy + (z - az) * uz) / L; t = t < 0 ? 0 : t > 1 ? 1 : t; return hypot(x - ax - t * ux, y - ay - t * uy, z - az - t * uz) - (r0 + (r1 - r0) * t); };
    // value noise
    const hs = (i, j, k) => { let h = (i * 374761393 + j * 668265263 + k * 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
    const n3 = (x, y, z) => { const i = floor(x), j = floor(y), k = floor(z), f = x - i, g = y - j, h = z - k, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), w = h * h * (3 - 2 * h); const L = (a, b, t) => a + (b - a) * t; return L(L(L(hs(i, j, k), hs(i + 1, j, k), u), L(hs(i, j + 1, k), hs(i + 1, j + 1, k), u), v), L(L(hs(i, j, k + 1), hs(i + 1, j, k + 1), u), L(hs(i, j + 1, k + 1), hs(i + 1, j + 1, k + 1), u), v), w); };

    /* outer surface: signed distance (approximate), negative inside */
    function skin(x, y, z) {
      const X = abs(x);
      let d = ell(x, y - 8, z - 16, 77, 98, 89);                                  // cranium
      d = smin(d, ell(x, y + 38, z + 34, 63, 54, 56), 34);                        // midface
      d = smin(d, ell(x, y + 40, z + 80, 47, 50, 34), 26);                        // jaw
      d = smin(d, ell(x, y + 80, z + 100, 17, 13, 13), 22);                       // chin
      d = smin(d, cone(x, y, z, 0, 28, -50, 0, 40, -175, 55, 57), 30);            // neck
      d = smin(d, ell(X - 40, y + 70, z + 36, 17, 14, 13), 24);                   // cheekbones
      d = smin(d, ell(x, y + 84, z - 6, 46, 11, 9), 16);                          // brow
      d = smax(d, -ell(X - 32, y + 101, z + 13, 19, 14, 12), 14);                 // eye sockets
      d = smin(d, ell(X - 32, y + 78.5, z + 14, 15.5, 12.5, 11.5), 8);                // eyeballs under closed lids
      d = smin(d, cone(x, y, z, 0, -87, -8, 0, -108, -44, 6.5, 9.5), 10);         // nose
      d = smin(d, ell(X - 10.5, y + 98, z + 49, 7.5, 10, 7), 7);                  // wings of the nose
      d = smax(d, -ell(X - 6, y + 103, z + 57, 3.6, 6, 5), 3);                    // nostrils
      d = smin(d, ell(x, y + 91, z + 69, 21, 8, 5), 7);                           // upper lip
      d = smin(d, ell(x, y + 89, z + 79.5, 19, 8.5, 5.5), 6);                     // lower lip
      d = smax(d, -ell(x, y + 100, z + 74, 24, 5, 1.0), 3);                       // the line between them
      d = smax(d, -ell(x, y + 100, z + 89, 14, 7, 4), 9);                         // the fold above the chin
      // ears
      const ex = X - 76 - 0.22 * (y - 12), ey = y - 14, ez = z + 13 + 0.22 * (y - 12);
      let e = smax(ell(ex, ey, ez, 6, 16, 28), -ell(ex - 5.6, ey + 2.5, ez - 2, 6, 10.5, 18.5), 4);
      e = smin(e, ell(ex - 1.5, ey + 1, ez - 1, 2.2, 5, 10), 4);
      e = smin(e, ell(ex + 1, ey + 5, ez + 18, 4.4, 7, 8), 6);
      d = smin(d, e, 7);
      return d;
    }
    const M = { air: 0, skin: 1, fat: 2, muscle: 3, bone: 4, marrow: 5, csf: 6, gm: 7, wm: 8, lesion: 9, vitreous: 10, mucosa: 11, tooth: 12, lens: 13, rim: 14, blood: 15 };

    const face = (x, y, z, X, d) => {
      // eyes
      const r = hypot(X - 32, y + 76, z + 14);
      if (r < 12.3) return hypot(X - 32, y + 85, (z + 14)) < 4.2 && y < -82 ? M.lens : r > 11.2 ? M.muscle : M.vitreous;
      if (z > -56 && z < 14) {
        // orbit: a cone of fat holding the optic nerve and the muscles
        const t = (y + 76) / 48, cx = 32 - 14 * t, rr = hypot(X - cx, z + 14 - 4 * t), R = 18 * (1 - 0.72 * max(0, t));
        if (y > -84 && y < -28 && rr < R + 1.6) {
          if (rr > R) return M.bone;
          if (rr < 2.2 && y > -64) return M.wm;                                   // optic nerve
          const a = Math.atan2(z + 14 - 4 * t, X - cx), q = abs(((a / (PI / 2)) % 1 + 1) % 1 - 0.5);
          if (y > -66 && rr > R - 5 && rr < R - 1.8 && q > 0.28) return M.muscle;  // four straight muscles
          return M.fat;
        }
        // air spaces: maxillary, ethmoid, sphenoid and frontal sinuses, nasal cavity with septum and turbinates
        const mx = ell(X - 29, y + 57, z + 41, 14, 18, 14);
        if (mx < 0) return mx > -1.2 ? M.mucosa : M.air; if (mx < 1.8) return M.bone;
        const fr = ell(X - 12, y + 84, z - 8, 9, 4.5, 8);
        if (fr < 0 && X > 1) return M.air;
        if (X < 11 && y > -78 && y < -36 && z > -22 && z < 2) { const c = max(abs(((y + 78) % 10.5) - 5.25) - 4.4, abs(X - 6) - 4.4, abs(z + 10) - 10.5); return c < 0 ? M.air : M.bone; }
        const sp = ell(X - 8, y + 22, z + 25, 8, 12, 9);
        if (sp < 0) return M.air; if (sp < 1.8) return M.bone;
        if (X < 16 && y > -92 && y < -20 && z < -20 && z > -52) {
          if (X < 1.1) return M.bone;
          for (const [tz, tr] of [[-46, 6], [-35, 5], [-25.5, 3.4]]) if (hypot(X - 10, (z - tz) * 1.2) < tr && y > -82 && y < -28) return M.mucosa;
          return X < 14 ? M.air : M.bone;
        }
        if (z > -56 && z < -52 && X < 26 && y < -30 && y > -88) return M.bone;    // hard palate
      }
      // mouth: tongue, teeth, a thin air space, the jaw
      if (z < -52 && z > -118) {
        const yb = y + 40, arch = hypot(X * 1.12, yb * 0.92);
        if (y < -28 && arch > 34.5 && arch < 42 && z > -88 && z < -58 && abs(z + 73) > 0.6) { const g = ((Math.atan2(yb, X) * 6.2) % 1 + 1) % 1; return g > 0.12 ? (arch > 36 && arch < 40.5 ? M.tooth : M.mucosa) : M.mucosa; }
        const jaw = hypot(X * 0.96, (y + 30) * 0.88);
        if (z < -84 && z > -110 && y < 0 && jaw > 38 && jaw < 48 - 0.12 * (y + 40)) return jaw > 40 && jaw < 46 && z < -88 && z > -106 ? M.marrow : M.bone;
        if (y > -10 && y < 14 && z > -90 && abs(X - 50) < 4) return abs(X - 50) < 2 ? M.marrow : M.bone;   // ramus
        const tg = ell(x, y + 40, z + 76, 27, 34, 19);
        if (tg < 0) return n3(x * 0.25, y * 0.12, z * 0.25) > 0.74 ? M.fat : M.muscle;
        if (tg < 1.6 && z > -78) return M.air;
      }
      return -1;
    };

    function tissue(x, y, z) {
      const d = -skin(x, y, z);
      if (d < 0) return M.air;
      if (d < 1.8) return M.skin;
      const X = abs(x);
      // braincase: inner table, floor stepping down from front to back
      const cav = ell(x, y - 8, z - 16, 63.5, 84, 75.5), zf = -4 - 22 * sm(-42, -30, y) - 30 * sm(8, 24, y) + 8 * sm(18, 6, abs(y - 14)) * sm(10, 30, X);
      const inC = max(cav, zf - z);
      const cordY = z > -58 ? 16 + 4 * sm(-30, -58, z) : 20 + (-58 - z) * 0.09;
      const cord = hypot(x, y - cordY);
      if (inC < 0) {
        if (inC > -0.9) return M.csf;
        const dep = -inC, R = hypot(x / 63.5, (y - 8) / 84, (z - 16) / 75.5) + 1e-6;
        // ventricles
        const vb = min(cone(X, y, z, 7, -34, 14, 9, -6, 26, 4.2, 4.6), cone(X, y, z, 9, -6, 26, 20, 34, 20, 4.4, 6.4), cone(X, y, z, 20, 34, 20, 23, 62, 12, 5.2, 2.2), cone(X, y, z, 22, 36, 16, 33, 14, -12, 4, 2.2));
        if (vb < 0) return M.csf;
        if (X < 1.9 && y > -14 && y < 18 && z > -10 && z < 13) return M.csf;          // third ventricle
        const v4 = max(abs(x) - 7 + 0.28 * abs(z + 34), abs(z + 34) - 13, abs(y - 34) - 5 + 0.3 * abs(z + 34));
        if (v4 < 0) return M.csf;
        if (cone(x, y, z, 0, 18, 0, 0, 30, -24, 1.1, 1.1) < 0) return M.csf;           // aqueduct
        // brainstem
        const bs = min(cone(x, y, z, 0, 12, 4, 0, 13, -14, 12, 13), ell(x, y - 13, z + 29, 16, 14, 14), cone(x, y, z, 0, 18, -40, 0, 20, -60, 10, 6.5));
        if (bs < 0) return bs > -1.2 || n3(x * 0.3, y * 0.3, z * 0.12) > 0.72 ? M.gm : M.wm;
        // cerebellum under the tentorium
        const cb = max(ell(x, y - 49, z + 34, 53, 37, 25), 0);
        const ten = ell(x, y - 49, z + 34, 54.2, 38.2, 26.2);
        if (ten < 0) {
          if (cb > 0) return M.csf;
          const cd = -ell(x, y - 49, z + 34, 53, 37, 25), w = hypot(x * 0.62, y - 34, z + 32), fol = sin(w * 1.9 + 3.4 * n3(x * 0.06, y * 0.06, z * 0.06));
          if (cd < 13 && fol > 0.93) return M.csf;
          const arb = n3(x * 0.1 + 5, y * 0.16, z * 0.16);
          return cd > 12 + 7 * arb || (fol < -0.72 && cd > 3) ? M.wm : M.gm;
        }
        if (z < -34 && y > 0) return M.csf;
        if (lesion) { const l = ell(x - lesion.c[0], y - lesion.c[1], z - lesion.c[2], ...lesion.r) + 3.4 * (n3(x * 0.16, y * 0.16, z * 0.16) - 0.5); if (l < 0) return M.lesion; if (l < (lesion.rim ?? 0)) return M.rim; }
        // deep gray matter
        if (ell(X - 12, y - 6, z - 8, 9.5, 15, 10) < 0) return M.gm;                    // thalamus
        if (ell(X - 15, y + 27, z - 17, 5.5, 10, 10) < 0) return M.gm;                  // caudate head
        if (ell(X - 27, y + 3, z - 7, 6, 18, 11) < 0) return M.gm;                      // putamen
        // corpus callosum
        const cc = cone(x, y, z, 0, -38, 18, 0, -20, 33, 4.2, 3.4), cc2 = cone(x, y, z, 0, -20, 33, 0, 24, 35, 3.6, 3.2), cc3 = cone(x, y, z, 0, 24, 35, 0, 36, 24, 3.4, 5.4);
        if (X < 9 && min(cc, cc2, cc3) < 0) return M.wm;
        // the fissure between the hemispheres, and the Sylvian fissure
        const core = max(0, 1 - hypot((y - 2) / 47, (z - 12) / (z > 12 ? 25 : 17))) * 26, mid = hypot(X, core);
        if (mid < 0.7) return M.csf;
        const zs = 3 + 0.42 * (y + 6) + 7 * (n3(x * 0.09 + 2, y * 0.09, z * 0.03 + 1) - 0.5), ins = hypot(X - 38.5, max(0, hypot((y + 2) / 25, (z - zs) / 14) - 1) * 16), sul = hypot(z - zs, max(0, 38.5 - X), max(0, abs(y + 4) - 28)), syl = min(ins, sul);
        if (syl < 0.9) return M.csf;
        const deep = max(0, 1.25 - hypot(x / 40, (y + 2) / 44, (z - 13) / 26)) * 60, dp = min(dep, mid * 1.4, syl * 1.7) + deep;
        // folds: sulci are the zero set of a smooth random field; its value divided by its slope is a distance, so the
        // cortex keeps an even thickness of about 3 mm along every bank
        const rs = 1 / 14.5 / sqrt(max(R, 0.3)), ux = x * rs + 9.1, uy = y * rs * 0.92 + 3.7, uz = z * rs + 5.3;
        const reach = 4 + 25 * n3(ux * 0.4 + 2, uy * 0.4, uz * 0.4 + 7);
        if (dp < reach + 3) {
          const w = 1.1 * n3(ux * 0.7 + 4, uy * 0.7, uz * 0.7), F = (a, b, c) => n3(a + w, b - w, c + w) - 0.5, f0 = F(ux, uy, uz), e = 0.06;
          const s0 = abs(f0) / ((hypot(F(ux + e, uy, uz) - f0, F(ux, uy + e, uz) - f0, F(ux, uy, uz + e) - f0) / e) * rs + 0.014);
          if (dp < reach) { if (s0 < 0.2 + 0.75 * (1 - dp / reach)) return M.csf; if (s0 < 3.4) return M.gm; }
          else if (hypot(s0, dp - reach) < 3.2) return M.gm;
        }
        if (min(dep, mid, syl) < 3.1) return M.gm;
        return M.wm;
      }
      // spinal canal and vertebrae
      if (z < -44 && cord < 9) return cord < 5.2 && z < -50 ? (cord < 2.4 ? M.gm : M.wm) : M.csf;
      // skull: outer table, diploe, inner table; the base is thicker
      const out = ell(x, y - 8, z - 16, 70.5, 91.5, 82.5), base = max(out, zf - 7 - z);
      if (base < 0 && !(y < -43 && z < -10)) {
        const t = max(cav, -1), inn = min(inC, 99), th = -base;
        if (z < -14 && X > 26 && X < 62 && y > -2 && y < 40 && n3(x * 0.32, y * 0.32, z * 0.32) > 0.52) return M.air;   // mastoid air cells
        return inn > 1.7 && th > 1.9 ? M.marrow : M.bone;
      }
      if (z < -62 && y > -20) {
        const zz = ((z + 62) % 18 + 18) % 18, body = max(abs(x) - 11, abs(y - (cordY - 17)) - 8);
        if (body < 0) return zz < 3.6 ? M.csf : body > -1.4 || zz < 5 || zz > 16.6 ? M.bone : M.marrow;
        const ring = hypot(x * 0.8, y - cordY);
        if (ring > 9 && ring < 13.5 && zz > 5) return ring < 10.2 || ring > 12.2 ? M.bone : M.marrow;
        if (X < 3 && y > cordY + 12 && y < cordY + 30 && zz > 7 && zz < 14) return M.bone;
      }
      const q = face(x, y, z, X, d); if (q >= 0) return q;
      // airway
      if (z < -44 && hypot(x * 0.75, y + 14 - (z < -100 ? (z + 100) * 0.05 : 0)) < 6.5) return M.air;
      if (z < -44 && hypot(x * 0.75, y + 14 - (z < -100 ? (z + 100) * 0.05 : 0)) < 8.5) return M.mucosa;
      if (z < -100 && hypot(X - 26, y - 2) < 5) return M.blood;                       // the large neck vessels
      // soft tissue: a fat layer under the skin, then muscle with fat between
      const fatT = z > 0 ? 4.6 : 6.5 + 3 * n3(x * 0.03, y * 0.03, z * 0.03);
      if (d < fatT) return z > 20 && d > 3 && y > -60 && y < 60 && X > 40 && z < 60 ? M.muscle : M.fat;
      const m = n3(x * 0.09 + 3, y * 0.09, z * 0.035) + 0.35 * n3(x * 0.25, y * 0.25, z * 0.08);
      return abs(m - 0.68) < 0.055 ? M.fat : M.muscle;
    }
    return { skin, tissue, M, n3 };
  }
  /* the skin as a triangle mesh: surface nets on a grid of step h (mm), then two Newton steps onto the surface */
  function skinMesh(H, h = 3.4, zc = -146) {
    const f = (x, y, z) => Math.max(H.skin(x, y, z), zc - z), lo = [-96, -130, zc - 2 * h], n = [Math.ceil(192 / h), Math.ceil(256 / h), Math.ceil((116 - lo[2]) / h)], [A, B, C] = n;
    const V = new Float32Array(A * B * C), id = (i, j, k) => i + A * (j + B * k), P = (i, j, k) => [lo[0] + i * h, lo[1] + j * h, lo[2] + k * h], q = 4;
    for (let k = 0; k < C; k += q) for (let j = 0; j < B; j += q) for (let i = 0; i < A; i += q) {
      const c = f(...P(i + q / 2, j + q / 2, k + q / 2)), far = Math.abs(c) > q * h * 1.7;
      for (let c2 = k; c2 < Math.min(C, k + q); c2++) for (let b2 = j; b2 < Math.min(B, j + q); b2++) for (let a2 = i; a2 < Math.min(A, i + q); a2++) V[id(a2, b2, c2)] = far ? c : f(...P(a2, b2, c2));
    }
    const vi = new Int32Array(A * B * C).fill(-1), pos = [], idx = [];
    const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
    for (let k = 0; k < C - 1; k++) for (let j = 0; j < B - 1; j++) for (let i = 0; i < A - 1; i++) {
      const v = [], s0 = V[id(i, j, k)] < 0; let same = true;
      for (let c = 0; c < 8; c++) { v[c] = V[id(i + (c & 1), j + ((c >> 1) & 1), k + (c >> 2))]; if ((v[c] < 0) !== s0) same = false; }
      if (same) continue;
      let x = 0, y = 0, z = 0, m = 0;
      for (const [a, b] of E) if ((v[a] < 0) !== (v[b] < 0)) { const t = v[a] / (v[a] - v[b]); x += (a & 1) + t * ((b & 1) - (a & 1)); y += ((a >> 1) & 1) + t * (((b >> 1) & 1) - ((a >> 1) & 1)); z += (a >> 2) + t * ((b >> 2) - (a >> 2)); m++; }
      vi[id(i, j, k)] = pos.length / 3; pos.push(lo[0] + (i + x / m) * h, lo[1] + (j + y / m) * h, lo[2] + (k + z / m) * h);
    }
    const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) idx.push(a, c, b, a, d, c); else idx.push(a, b, c, a, c, d); };
    for (let k = 1; k < C - 1; k++) for (let j = 1; j < B - 1; j++) for (let i = 1; i < A - 1; i++) {
      const s = V[id(i, j, k)] < 0;
      if (s !== V[id(i + 1, j, k)] < 0) quad(vi[id(i, j - 1, k - 1)], vi[id(i, j, k - 1)], vi[id(i, j, k)], vi[id(i, j - 1, k)], !s);
      if (s !== V[id(i, j + 1, k)] < 0) quad(vi[id(i - 1, j, k - 1)], vi[id(i - 1, j, k)], vi[id(i, j, k)], vi[id(i, j, k - 1)], !s);
      if (s !== V[id(i, j, k + 1)] < 0) quad(vi[id(i - 1, j - 1, k)], vi[id(i, j - 1, k)], vi[id(i, j, k)], vi[id(i - 1, j, k)], !s);
    }
    const nor = new Float32Array(pos.length), e = 0.7;
    for (let i = 0; i < pos.length; i += 3) for (let it = 0; it < 3; it++) {
      const x = pos[i], y = pos[i + 1], z = pos[i + 2], gx = f(x + e, y, z) - f(x - e, y, z), gy = f(x, y + e, z) - f(x, y - e, z), gz = f(x, y, z + e) - f(x, y, z - e), g = Math.hypot(gx, gy, gz) || 1;
      nor[i] = gx / g; nor[i + 1] = gy / g; nor[i + 2] = gz / g;
      if (it < 2) { const d = L.clamp((f(x, y, z) * 2 * e) / g, -h, h); pos[i] -= (d * gx) / g; pos[i + 1] -= (d * gy) / g; pos[i + 2] -= (d * gz) / g; }
    }
    return { pos: new Float32Array(pos), nor, idx };
  }
  const HEAD = makeHead({ c: [28, 5, 9], r: [9, 16, 11], rim: 4 }), TM = HEAD.M;
  // CT numbers by tissue (HU): air, skin, fat, muscle, cortical bone, marrow, CSF, gray matter, white matter, clot, vitreous, mucosa, enamel, lens, edema, flowing blood
  const HU_T = [-1000, 40, -100, 45, 1200, 400, 12, 40, 27, 68, 8, 40, 2600, 70, 18, 42];
  // the same labels with soft-tissue contrast stretched, for the relief in experiment 2
  const REL_T = [0, 0.3, 0.14, 0.42, 1, 0.8, 0.16, 0.47, 0.33, 0.78, 0.18, 0.4, 1.1, 0.5, 0.24, 0.44];
  const C0 = 5;   // the head is centered 5 mm behind the origin of its own frame

  /* an n x n picture, `size` mm across, of a head slice at height z; u to the patient's left, v toward the face */
  function sliceMap(z, n, size, table, mirror) { const m = new Float32Array(n * n); for (let j = 0; j < n; j++) { const v = size / 2 - ((j + 0.5) * size) / n; for (let i = 0; i < n; i++) m[j * n + i] = table[HEAD.tissue((((i + 0.5) * size) / n - size / 2) * (mirror ? -1 : 1), C0 - v, z)]; } return m; }
  /* a small Gaussian-like blur (three box passes of half-width r), the resolution of the scanner */
  function soften(m, n, r) {
    let a = m; const w = 2 * r + 1;
    for (let pass = 0; pass < 3; pass++) for (const [d, e] of [[1, n], [n, 1]]) { const o = new Float32Array(n * n); for (let j = 0; j < n; j++) { let q = 0; for (let i = -r; i < n; i++) { if (i + r < n) q += a[j * e + (i + r) * d]; if (i - r - 1 >= 0) q -= a[j * e + (i - r - 1) * d]; if (i >= 0) o[j * e + i * d] = q / w; } } a = o; }
    return a;
  }
  const pixel = (n, size) => (fn) => { const m = new Float32Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) m[j * n + i] = fn(((i + 0.5) * size) / n - size / 2, size / 2 - ((j + 0.5) * size) / n); return m; };
  /* parallel projections by sampling along each ray: rays along d = (-sin t, -cos t), offset s along e = (cos t, -sin t); line integrals in (value x cm) */
  function sinogram(m, n, size, nth, ns, smax) {
    const P = new Float32Array(nth * ns), h = size / n, ds = (2 * smax) / ns, dt = h, o = size / 2, T1 = Math.hypot(size, size) / 2;
    for (let a = 0; a < nth; a++) {
      const th = (a * PI) / nth, c = Math.cos(th), s = Math.sin(th);
      for (let k = 0; k < ns; k++) {
        const q = (k + 0.5) * ds - smax, t1 = Math.sqrt(Math.max(0, T1 * T1 - q * q)), nt = Math.ceil((2 * t1) / dt); let u = (q * c - t1 * s + o) / h - 0.5, v = (o + q * s + t1 * c) / h - 0.5, sum = 0; const du = (dt * s) / h, dv = (-dt * c) / h;
        for (let i = 0; i <= nt; i++, u += du, v += dv) { if (u < 0 || v < 0 || u >= n - 1 || v >= n - 1) continue; const iu = u | 0, iv = v | 0, fu = u - iu, fv = v - iv, w = iv * n + iu; sum += (m[w] * (1 - fu) + m[w + 1] * fu) * (1 - fv) + (m[w + n] * (1 - fu) + m[w + n + 1] * fu) * fv; }
        P[a * ns + k] = (sum * dt) / 10;
      }
    }
    return { P, nth, ns, smax, ds };
  }
  function ray(S, th, s) {   // bilinear, with p(t + pi, s) = p(t, -s)
    let a = th / PI; const fl = Math.floor(a); a -= fl; if (fl & 1) s = -s;
    const fa = a * S.nth, i = Math.floor(fa) % S.nth, t = fa - Math.floor(fa), at = (k, q) => { const f = (q + S.smax) / S.ds - 0.5, j = Math.floor(f), u = f - j; return j < 0 || j >= S.ns - 1 ? 0 : S.P[k * S.ns + j] * (1 - u) + S.P[k * S.ns + j + 1] * u; };
    return at(i, s) * (1 - t) + (i + 1 === S.nth ? at(0, -s) : at(i + 1, s)) * t;
  }
  // the fan ray at angle phi from the central ray, with the source at angle beta (clockwise from the top)
  const fanRay = (S, beta, phi) => ray(S, beta - phi, GEO.R * 1000 * Math.sin(phi));
  const kernel = (ns, tau, kind) => { const h = new Float32Array(2 * ns - 1), c = ns - 1; for (let i = 0; i < h.length; i++) { const n = i - c; h[i] = n === 0 ? 1 / (4 * tau * tau) : n % 2 ? -1 / (n * n * PI * PI * tau * tau) : 0; } if (kind !== 2) return h; const g = new Float32Array(h.length); for (let i = 0; i < h.length; i++) g[i] = 0.5 * h[i] + 0.25 * ((h[i - 1] ?? 0) + (h[i + 1] ?? 0)); return g; };
  /* kind 0: none, 1: ramp, 2: ramp with a Hann window */
  function filterView(p, ns, tauCm, kind) {
    const q = new Float32Array(ns); if (kind === 0) { q.set(p); return q; }
    const h = kernel(ns, tauCm, kind), c = ns - 1;
    for (let i = 0; i < ns; i++) { let a = 0; for (let j = 0; j < ns; j++) if (p[j] !== 0) a += p[j] * h[c + i - j]; q[i] = a * tauCm; }
    return q;
  }
  function backproject(acc, n, size, q, ns, smax, th, w) {
    const c = Math.cos(th), s = Math.sin(th), h = size / n, ds = (2 * smax) / ns;
    for (let j = 0; j < n; j++) { const v = size / 2 - (j + 0.5) * h; let f = ((0.5 * h - size / 2) * c - v * s + smax) / ds - 0.5; const df = (h * c) / ds; for (let i = 0; i < n; i++, f += df) { const k = Math.floor(f); if (k >= 0 && k < ns - 1) { const t = f - k; acc[j * n + i] += w * (q[k] * (1 - t) + q[k + 1] * t); } } }
    return acc;
  }
  /* full filtered backprojection from `views` equally spaced angles of a sinogram S with S.nth angles */
  // the measured angles nearest to `views` even ones, each weighted by half the gap to its neighbors
  const angles = (nth, views) => { const k = L.seq(views, (a) => Math.round((a * nth) / views)); return k.map((q, a) => ({ k: q % nth, w: (((a + 1 < views ? k[a + 1] : k[0] + nth) - (a ? k[a - 1] : k[views - 1] - nth)) * PI) / (2 * nth) })); };
  function fbp(S, n, size, views, kind) {
    const acc = new Float32Array(n * n);
    for (const { k, w } of angles(S.nth, views)) backproject(acc, n, size, filterView(S.P.subarray(k * S.ns, (k + 1) * S.ns), S.ns, S.ds / 10, kind), S.ns, S.smax, (k * PI) / S.nth, w);
    return acc;
  }
  const M = { muWater, muBone, hu, muOf, GEO, spin, fov, DOSE, noiseHU, dose, gray, HU_T, REL_T, TM, HEAD, sliceMap, soften, pixel, sinogram, ray, fanRay, kernel, filterView, backproject, angles, fbp };
  (window.LabModels = window.LabModels || {})['ct-scanners'] = M;

  /* ================= 1. the gantry with its cover off (3D) ================= */
  const R0 = GEO.R, SD = GEO.SDD, HF = GEO.half, SLOWG = 12;
  // meters; the rotation axis is y (the viewer stands at -y, by the top of the patient's head), z is up, beta runs clockwise
  function buildGantry(S) {
    const TH = S.THREE, stat = new TH.Group(), rot = new TH.Group(), bed = new TH.Group();
    const alu = S.mat('#c3c8ce', { metal: 0.92, rough: 0.34 }), cast = S.mat('#9aa1a9', { metal: 0.75, rough: 0.46 }), steel = S.mat('#8b9199', { metal: 0.95, rough: 0.26 }), white = S.mat('#e9ebec', { rough: 0.42, coat: 0.5 }), dark = S.mat('#2d3238', { metal: 0.3, rough: 0.5 }), blue = S.mat('#5b7f9c', { rough: 0.4, coat: 0.5 }), brass = S.mat('#c99a54', { metal: 0.95, rough: 0.24 }), black = S.mat('#1b1d20', { rough: 0.6, coat: 0.2 }), carbon = S.mat('#26292d', { rough: 0.38, coat: 0.7 }), pcb = S.mat('#2f5b46', { rough: 0.55 }), scint = S.mat('#e8e2bf', { rough: 0.35 });
    const add = (g, m, p, r) => { const q = new TH.Mesh(g, m); if (p) q.position.set(...p); if (r) q.rotation.set(...r); q.castShadow = true; q.receiveShadow = true; return q; };
    const lathe = (pts, mat, parent, seg = 128) => { const m = add(new TH.LatheGeometry(pts.map(([r, y]) => new TH.Vector2(r, y)), seg), mat); parent.add(m); return m; };
    const rbox = (w, d, h, r = 0.015) => { const s = new TH.Shape(), a = w / 2, b = h / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); return new TH.ExtrudeGeometry(s, { depth: d - 0.008, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2, curveSegments: 5 }).translate(0, 0, -(d - 0.008) / 2).rotateX(PI / 2); };
    // annular sector plate, thickness along y; angles clockwise from the top
    const sector = (r0, r1, a0, a1, y0, y1, seg = 48) => { const s = new TH.Shape(); for (let i = 0; i <= seg; i++) { const a = lerp(a0, a1, i / seg); s[i ? 'lineTo' : 'moveTo'](r1 * Math.sin(a), r1 * Math.cos(a)); } for (let i = seg; i >= 0; i--) { const a = lerp(a0, a1, i / seg); s.lineTo(r0 * Math.sin(a), r0 * Math.cos(a)); } return new TH.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false }).rotateX(PI / 2).translate(0, y1, 0); };
    /* stator: ring, stand, feet */
    lathe([[0.83, 0.02], [0.905, 0.02], [0.92, 0.024], [0.93, 0.04], [0.93, 0.31], [0.92, 0.326], [0.905, 0.33], [0.83, 0.33], [0.83, 0.02]], white, stat, 160);
    lathe([[0.812, 0.05], [0.828, 0.05], [0.828, 0.13], [0.812, 0.13], [0.812, 0.05]], steel, stat);       // main bearing
    for (const sx of [-1, 1]) {
      const sh = new TH.Shape(); [[0.5, -1.0], [1.02, -1.0], [1.02, -0.93], [0.985, -0.3], [0.925, -0.02], [0.86, -0.34], [0.72, -0.58], [0.5, -0.78]].forEach(([x, z], i) => sh[i ? 'lineTo' : 'moveTo'](sx * x, z));
      stat.add(add(new TH.ExtrudeGeometry(sh, { depth: 0.26, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 3 }).rotateX(PI / 2).translate(0, 0.31, 0), white));
      for (const y of [-0.12, 0.5]) stat.add(add(new TH.CylinderGeometry(0.05, 0.06, 0.05, 32).rotateX(PI / 2), dark, [sx * 0.94, y, -1.055]));
    }
    stat.add(add(rbox(2.1, 0.78, 0.09, 0.03), white, [0, 0.19, -0.985]));
    stat.add(add(rbox(0.42, 0.16, 0.33, 0.02), dark, [0, 0.396, -0.78]));       // brush block under the slip rings
    /* rotor: cast plate with windows, rim, slip rings at the back */
    const plate = new TH.Shape(); plate.absarc(0, 0, 0.79, 0, TAU); const bore = new TH.Path(); bore.absarc(0, 0, 0.435, 0, TAU, true); plate.holes.push(bore);
    rot.add(add(new TH.ExtrudeGeometry(plate, { depth: 0.028, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2, curveSegments: 96 }).rotateX(PI / 2).translate(0, 0.138, 0), cast));
    lathe([[0.783, -0.05], [0.806, -0.05], [0.806, 0.14], [0.783, 0.14], [0.783, -0.05]], alu, rot);
    lathe([[0.425, 0.062], [0.437, 0.062], [0.437, 0.14], [0.425, 0.14], [0.425, 0.062]], alu, rot);
    lathe([[0.45, 0.142], [0.45, 0.3], [0.79, 0.3], [0.79, 0.142]], black, rot);
    for (let i = 0; i < 9; i++) { const r = 0.485 + i * 0.034; lathe([[r, 0.3], [r, 0.306], [r + 0.02, 0.306], [r + 0.02, 0.3]], brass, rot); }
    const bolt = new TH.CylinderGeometry(0.0085, 0.0085, 0.012, 6), mx = new TH.Matrix4();
    { const im = new TH.InstancedMesh(bolt, steel, 96); for (let i = 0; i < 96; i++) { const a = (i / 96) * TAU, r = i % 2 ? 0.765 : 0.452; mx.makeTranslation(r * Math.sin(a), 0.104, r * Math.cos(a)); im.setMatrixAt(i, mx); } im.frustumCulled = false; rot.add(im); }
    /* X-ray tube: housing open at the front, so the anode and the cathode show. The focal spot is at (0, 0, R0). */
    const ZT = R0 + 0.083, tube = new TH.Group(); tube.position.set(0, 0, ZT); rot.add(tube);
    lathe([[0.112, -0.088], [0.12, -0.094], [0.128, -0.088], [0.128, 0.085], [0.118, 0.1], [0.0, 0.1]], blue, tube, 72);
    lathe([[0.112, -0.088], [0.112, 0.07], [0.0, 0.07]], dark, tube, 72);
    lathe([[0.128, -0.078], [0.136, -0.078], [0.136, -0.06], [0.128, -0.06]], alu, tube, 72); lathe([[0.128, 0.05], [0.136, 0.05], [0.136, 0.068], [0.128, 0.068]], alu, tube, 72);
    const anode = new TH.Group(); tube.add(anode);
    lathe([[0.0, -0.022], [0.052, -0.022], [0.072, -0.018], [0.089, 0.002], [0.092, 0.012], [0.09, 0.03], [0.0, 0.03]], S.mat('#6e7278', { metal: 0.9, rough: 0.34 }), anode, 96);
    lathe([[0.0725, -0.0188], [0.0885, 0.0006]], S.mat('#a9adb2', { metal: 1, rough: 0.16 }), anode, 96);                       // tungsten focal track, on the bevel
    lathe([[0.0, -0.05], [0.017, -0.05], [0.017, -0.022], [0.026, -0.022]], steel, anode, 32);
    { const im = new TH.InstancedMesh(new TH.CylinderGeometry(0.0055, 0.0055, 0.004, 16), dark, 6); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; mx.makeTranslation(0.038 * Math.sin(a), -0.0232, 0.038 * Math.cos(a)); im.setMatrixAt(i, mx); } im.frustumCulled = false; anode.add(im); }
    tube.add(add(rbox(0.03, 0.022, 0.017, 0.005), alu, [0.0, -0.066, -0.082]));                                                       // cathode cup facing the track
    tube.add(add(new TH.CylinderGeometry(0.0045, 0.0045, 0.036, 12).rotateX(PI / 2), alu, [0, -0.068, -0.0925]));
    const spot = S.sphere([0, -0.0135, -0.081], 0.0105, { c: '#ffd9a0', glow: 2.2, add: false }); spot.castShadow = false; tube.add(spot);
    // collimator box with its slot, and the bracket
    const sideL = add(rbox(0.05, 0.2, 0.052, 0.006), alu, [-0.085, 0, R0 - 0.074]), sideR = add(rbox(0.05, 0.2, 0.052, 0.006), alu, [0.085, 0, R0 - 0.074]); rot.add(sideL, sideR);
    for (const y of [-0.07, 0.07]) rot.add(add(rbox(0.14, 0.05, 0.05, 0.005), dark, [0, y, R0 - 0.074]));
    for (const sx of [-1, 1]) rot.add(add(rbox(0.045, 0.17, 0.2, 0.01), cast, [sx * 0.158, 0.02, ZT]));
    for (const sx of [-1, 1]) { const c = add(new TH.CylinderGeometry(0.022, 0.026, 0.07, 24).rotateX(PI / 2), black, [sx * 0.05, 0.02, ZT + 0.145]); rot.add(c); }
    /* detector: 56 modules on an arc centered on the focal spot */
    const NM = 56, modG = rbox(0.0158, 0.1, 0.012, 0.001), brdG = new TH.BoxGeometry(0.0142, 0.092, 0.05), finG = new TH.BoxGeometry(0.0024, 0.1, 0.03), mods = new TH.InstancedMesh(modG, S.mat(new TH.Color(1, 1, 1), { rough: 0.35 }), NM), brd = new TH.InstancedMesh(brdG, pcb, NM), fin = new TH.InstancedMesh(finG, alu, NM);
    const q = new TH.Quaternion(), one = new TH.Vector3(1, 1, 1), ax = new TH.Vector3(0, 1, 0), at = (phi, r) => new TH.Vector3(r * Math.sin(phi), 0, R0 - r * Math.cos(phi));
    for (let i = 0; i < NM; i++) { const phi = lerp(-HF, HF, (i + 0.5) / NM); q.setFromAxisAngle(ax, -phi); mods.setMatrixAt(i, mx.compose(at(phi, SD + 0.006), q, one)); brd.setMatrixAt(i, mx.compose(at(phi, SD + 0.038), q, one)); fin.setMatrixAt(i, mx.compose(at(phi, SD + 0.078), q, one)); mods.setColorAt(i, scint.color); }
    for (const im of [mods, brd, fin]) { im.frustumCulled = false; im.castShadow = true; rot.add(im); }
    const arc = (r0, r1, y0, y1, mat) => { const g = sector(r0, r1, PI - HF - 0.012, PI + HF + 0.012, y0, y1, 60).translate(0, 0, R0); const m = add(g, mat); rot.add(m); return m; };
    arc(SD - 0.012, SD + 0.095, 0.054, 0.068, alu); arc(SD + 0.016, SD + 0.095, -0.066, -0.054, alu); arc(SD - 0.012, SD + 0.0, -0.066, -0.054, alu);
    for (const sx of [-1, 1]) rot.add(add(rbox(0.05, 0.12, 0.13, 0.01), cast, at(sx * (HF + 0.034), SD + 0.05).toArray(), [0, -sx * HF, 0]));
    /* the rest of the ring: generator, cooler with fans, electronics, balance plates */
    const mount = (deg, w, d, h, r, mat) => { const a = deg * DEG, g = new TH.Group(); g.position.set(r * Math.sin(a), 0.1 - d / 2, r * Math.cos(a)); g.rotation.y = a; g.add(add(rbox(w, d, h, 0.016), mat)); rot.add(g); return g; };
    const gen = mount(71, 0.3, 0.2, 0.23, 0.6, white); for (let i = 0; i < 2; i++) gen.add(add(new TH.CylinderGeometry(0.03, 0.034, 0.05, 24), black, [i * 0.12 - 0.06, -0.12, 0.03]));
    for (const z of [-0.075, -0.055, -0.035]) gen.add(add(new TH.BoxGeometry(0.22, 0.004, 0.006), dark, [0, -0.101, z]));
    const cool = mount(36, 0.25, 0.16, 0.2, 0.625, dark), fans = [];
    for (const x of [-0.06, 0.06]) { const ring = add(new TH.TorusGeometry(0.05, 0.006, 10, 40).rotateX(PI / 2), alu, [x, -0.083, 0]); cool.add(ring); const f = new TH.Group(); f.position.set(x, -0.084, 0); for (let i = 0; i < 7; i++) { const b = add(new TH.BoxGeometry(0.034, 0.003, 0.016), S.mat('#59626b', { rough: 0.5 })); b.position.set(0.026, 0, 0); b.rotation.x = 0.6; const h = new TH.Group(); h.rotation.y = (i / 7) * TAU; h.add(b); f.add(h); } f.add(add(new TH.CylinderGeometry(0.013, 0.013, 0.012, 20), dark)); cool.add(f); fans.push(f); }
    const das = mount(104, 0.17, 0.17, 0.2, 0.62, blue); for (let i = 0; i < 6; i++) das.add(add(new TH.BoxGeometry(0.13, 0.006, 0.012), dark, [0, -0.087, -0.06 + i * 0.024]));
    const inv = mount(-40, 0.27, 0.19, 0.22, 0.61, white); inv.add(add(new TH.BoxGeometry(0.2, 0.006, 0.1), dark, [0, -0.097, 0]));
    for (let i = 0; i < 5; i++) mount(-74, 0.24, 0.024, 0.2, 0.62, steel).position.y = 0.085 - i * 0.027;
    const pwr = mount(-103, 0.18, 0.18, 0.2, 0.62, white); pwr.add(add(new TH.CylinderGeometry(0.02, 0.02, 0.03, 20), brass, [0.04, -0.1, 0.04]));
    // cables along the rim
    const cab = (a0, a1, r, y, c, w = 0.0095) => { const m = S.tube(L.seq(26, (i) => { const u = i / 25, a = lerp(a0, a1, u) * DEG, rr = r + 0.012 * Math.sin(PI * u); return [rr * Math.sin(a), y - 0.02 * Math.sin(PI * u), rr * Math.cos(a)]; }), { r: w, c, rough: 0.55, coat: 0.2, add: false, segments: 60, radial: 12 }); m.castShadow = true; rot.add(m); };
    cab(9, 60, 0.758, 0.03, '#1f2226'); cab(12, 58, 0.742, 0.055, '#a33b32', 0.007); cab(-9, -28, 0.758, 0.03, '#1f2226'); cab(-52, -96, 0.752, 0.04, '#2c4f86'); cab(84, 98, 0.75, 0.04, '#2c4f86'); cab(112, 142, 0.735, 0.03, '#1f2226'); cab(-111, -142, 0.735, 0.03, '#a33b32', 0.008);
    /* patient table: pedestal behind the ring, a thin curved carbon top, the head holder */
    stat.add(add(rbox(0.5, 1.5, 0.5, 0.05), white, [0, 1.55, -0.72])); stat.add(add(rbox(0.6, 1.7, 0.08, 0.03), dark, [0, 1.55, -1.02])); stat.add(add(rbox(0.36, 1.35, 0.26, 0.04), dark, [0, 1.55, -0.36]));
    const top = new TH.Shape(), wT = 0.21, cz = -0.142; for (let i = 0; i <= 24; i++) { const x = lerp(-wT, wT, i / 24); top[i ? 'lineTo' : 'moveTo'](x, cz + 0.9 * x * x); } for (let i = 24; i >= 0; i--) { const x = lerp(-wT, wT, i / 24); top.lineTo(x, cz - 0.022 + 0.75 * x * x); }
    bed.add(add(new TH.ExtrudeGeometry(top, { depth: 2.3, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2 }).rotateX(PI / 2).translate(0, 2.42, 0), carbon));
    bed.add(add(new TH.ExtrudeGeometry((() => { const s = new TH.Shape(); const n = 40, r0 = 0.112, r1 = 0.121; for (let i = 0; i <= n; i++) { const a = lerp(-1.25, 1.25, i / n); s[i ? 'lineTo' : 'moveTo'](r1 * Math.sin(a), -r1 * Math.cos(a) * 0.98); } for (let i = n; i >= 0; i--) { const a = lerp(-1.25, 1.25, i / n); s.lineTo(r0 * Math.sin(a), -r0 * Math.cos(a) * 0.98); } return s; })(), { depth: 0.2, bevelEnabled: false }).rotateX(PI / 2).translate(0, 0.13, 0), S.mat('#3a4046', { rough: 0.7, coat: 0.1 })));
    // the test head: superior toward the viewer, face up
    const g = skinMesh(HEAD), geo = new TH.BufferGeometry(); geo.setAttribute('position', new TH.BufferAttribute(g.pos, 3)); geo.setAttribute('normal', new TH.BufferAttribute(g.nor, 3)); geo.setIndex(g.idx);
    const head = add(geo, S.mat('#dcb69c', { rough: 0.52, coat: 0.12, coatRough: 0.5 })); head.matrixAutoUpdate = false; head.matrix.set(-0.001, 0, 0, 0, 0, 0, -0.001, 0, 0, -0.001, 0, C0 / 1000, 0, 0, 0, 1); bed.add(head);
    S.add(stat); S.add(rot); S.add(bed);
    return { stat, rot, bed, anode, mods, NM, fans, scint: scint.color.clone(), at };
  }

  const MU_T = HU_T.map((h) => muOf(h)), FS = { n: 160, size: 256, nth: 180, ns: 200, smax: 125 };
  const headSino = (z) => sinogram(sliceMap(z, FS.n, FS.size, MU_T, true), FS.n, FS.size, FS.nth, FS.ns, FS.smax);
  D['ct-gantry'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx; st.v = v;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren(); st.anim?.stop(); st.anim = null; st.playing = false;
        st.frame = L.h('div', '', ctx.host);
        st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame); st.bar = L.h('div', '', st.frame);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap2 = L.h('p', 'lab-cap', st.c1); st.g2 = L.h('div', '', st.c1);
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
        L.setText(st.cap1, st.flat || /[?&]flat\b/.test(location.search)
          ? T(tx`The ring in outline, to scale: the X-ray source, the fan of rays, the detector on an arc centered on the source, and the head at the center.`, tx`縮尺どおりのリングの輪郭です。X 線源、扇形に広がる線、線源を中心とする円弧上の検出器、そして中心の頭部を描いています。`)
          : T(tx`A CT gantry with its cover off, seen from the head end. Everything on the gray plate turns together: the X-ray tube (blue, open so that its anode shows), the detector arc opposite, the generator, the cooler and the electronics; the white ring and the table stand still. Drag the gold ball round the ring. The rays are bright before the head and pale after it. A generic machine at real proportions; the patient is a test head.`, tx`カバーを外した CT のガントリを、頭側から見ています。灰色の板に載ったものはすべて一緒に回ります。X 線管（青。陽極が見えるように開いています）、向かい側の円弧状の検出器、高電圧発生器、冷却器、電子回路です。白いリングと寝台は動きません。金色の球をドラッグしてリングに沿って回してください。線は頭部に入る前は明るく、出た後は淡くなります。比率は実際の装置に合わせた一般的なもので、患者の代わりに試験用の頭部を置いています。`));
        L.setText(st.cap2, T(tx`One shadow. Each point is one direction in the fan; the height is \(p=-\ln(I/I_0)\), the total attenuation along that ray. The two sharp shoulders are the skull, crossed at a grazing angle.`, tx`1 枚の影です。各点は扇の中の 1 つの方向で、高さは \(p=-\ln(I/I_0)\)、つまりその線に沿った減弱の合計です。両側の鋭い肩は、線が頭蓋骨をかすめて通るところです。`));
        L.setText(st.cap3, T(tx`All the shadows of one turn, stacked: the sinogram. Each row is one position of the source. An off-center detail draws a wavy line, which is where the name comes from.`, tx`1 回転ぶんの影を積み重ねたサイノグラムです。1 行が線源の 1 つの位置に対応します。中心から外れた部分は波打つ線を描き、それが名前の由来です。`));
      }
      if (st.zS !== v.z) { st.zS = v.z; st.S = headSino(v.z); }
      if (!st.playing) st.b = v.b;
      const W = spin(v.T); st.W = W;
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const X0 = HF / DEG, f = L.fig(st.g2, { x: [-X0, X0], y: [0, 6], aspect: 0.62, maxH: 270, xlabel: T(tx`angle in the fan \(\varphi\) (degrees)`, tx`扇の中の角度 \(\varphi\)（度）`), ylabel: tx`\(p\)` });
      const g = L.fig(st.g3, { x: [-X0, X0], y: [0, 360], aspect: 0.62, maxH: 270, xlabel: T(tx`angle in the fan \(\varphi\) (degrees)`, tx`扇の中の角度 \(\varphi\)（度）`), ticksY: [[0, '0'], [90, '90'], [180, '180'], [270, '270'], [360, '360']] });
      const S0 = st.S; g.raster((x, y) => { const p = fanRay(S0, y * DEG, x * DEG), c = 255 * clamp(p / 5.4, 0, 1); return [c, c, c]; }, { res: 2 });
      st.f = f; st.gf = g;
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T(tx`shadow \(p(\varphi)\) at this angle`, tx`この角度での影 \(p(\varphi)\)`) }, { c: 'hl', label: T('source position', '線源の位置') }]);
      st.paint = () => {
        const b = st.b * DEG; st.f.clear('main'); st.f.clear('under'); st.gf.clear('over'); st.gf.clear('under');
        const pts = L.sample(-X0, X0, 260, (x) => [x, fanRay(st.S, b, x * DEG)]); st.f.area(pts, { c: 'c1', fo: 0.16, base: 0 }); st.f.line(pts, { c: 'c1', w: 2.4 });
        st.pmax = pts.reduce((m, q) => (q[1] > m[1] ? q : m)); st.pc = fanRay(st.S, b, 0);
        if (st.b < 359.5) st.gf.rect(-X0, st.b, 2 * X0, 360 - st.b, { c: 'plate', fill: 'plate', fo: 0.95, nostroke: true, layer: 'under' });
        st.gf.hline(st.b, { c: 'hl', w: 2.4, dash: false, layer: 'over' });
      };
      st.paint();
      ctx.readout([
        { k: T(tx`attenuation on the central ray \(p\)`, tx`中央の線の減弱 \(p\)`), v: tx`\(${fmt(st.pc, 2)}\)`, tone: 'key' },
        { k: T(tx`share of photons that get through \(e^{-p}\)`, tx`通り抜ける光子の割合 \(e^{-p}\)`), v: tx`\(${fmt(100 * Math.exp(-st.pc), 2)}\%\)` },
        { k: T('largest attenuation in the fan', '扇の中での最大の減弱'), v: tx`\(${fmt(st.pmax[1], 2)}\)` },
        { k: T(tx`speed of the tube \(\omega R\)`, tx`X 線管の速さ \(\omega R\)`), v: tx`\(${fmt(W.v, 1)}\ \mathrm{m/s}\)` },
        { k: T(tx`acceleration \(\omega^2R/g\)`, tx`加速度 \(\omega^2R/g\)`), v: tx`\(${fmt(W.G, 1)}\)`, tone: W.G > 20 ? 'warn' : undefined },
      ], v.T < 0.34
        ? T(tx`At ${fmt(v.T, 2)} s a turn the tube and its hot, spinning anode are flung outward with ${fmt(W.G, 0)} times their own weight. Fast rotation is what freezes a beating heart, and it is the bearings and brackets that pay for it.`, tx`1 回転 ${fmt(v.T, 2)} 秒では、X 線管と、その中で高温のまま回る陽極が、自重の ${fmt(W.G, 0)} 倍の力で外へ引っぱられます。速い回転は拍動する心臓を止めて写すためのもので、その負担は軸受けと取り付け部が負います。`)
        : T(tx`About a thousand such shadows are taken in one turn. No single one shows a slice: each value is a sum along a whole line, with everything on that line piled together.`, tx`1 回転でこのような影をおよそ 1000 枚集めます。どの 1 枚も断面を見せてはくれません。どの値も 1 本の線に沿った合計で、その線の上のものがすべて重なっているからです。`));
      if (!st.anim) {
        st.anim = L.animator(st.bar, (dt, t, lab) => {
          if (dt === 0 && !st.playing) { lab.textContent = T(`slowed ${SLOWG} times`, `${SLOWG} 分の 1 の速さ`); return true; }
          if (!st.playing) { st.playing = true; if (st.b >= 359) st.b = 0; }
          st.b = Math.min(360, st.b + (dt * 360) / (st.v.T * SLOWG)); st.spinA = (st.spinA ?? 0) + dt * 9;
          st.paint(); st.move3?.();
          if (st.b >= 360) { st.playing = false; ctx.set('b', 360); return false; }
          return true;
        }, { autoplay: false, once: true, duration: 0, playLabel: T('Spin the gantry', 'ガントリを回す') });
        st.bar.addEventListener('click', () => setTimeout(() => { if (st.playing && st.bar.querySelector('.lab-play')?.getAttribute('aria-pressed') === 'false') { st.playing = false; ctx.set('b', Math.round(st.b)); } }, 0));
      }
      const phone = (ctx.host.clientWidth || 900) < 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.98 : 0.68, maxH: 640, camera: phone ? [-1.35, -5.3, 1.05] : [-1.5, -4.7, 0.95], target: [0.02, 0.1, -0.1], fov: phone ? 27 : 26.2, minPolar: 0.35, maxPolar: 1.75,
        label: T('3D CT gantry with its cover off: tube, fan of X-rays, detector arc, table and test head. Drag to rotate; drag the gold ball to turn the ring.', 'カバーを外した CT のガントリの 3D 模型。X 線管、扇状の X 線、円弧の検出器、寝台、試験用の頭部があります。ドラッグで回転でき、金色の球をドラッグするとリングが回ります。'),
        init(S) {
          st.flat = false; S.backdrop(); const G = (st.G = buildGantry(S)), TH = S.THREE;
          // the fan: a thin translucent sheet, and rays colored by the intensity left at each point
          const sh = new TH.Shape(); sh.moveTo(0, R0); for (let i = 0; i <= 40; i++) { const p = lerp(-HF, HF, i / 40); sh.lineTo(SD * Math.sin(p), R0 - SD * Math.cos(p)); }
          const fan = new TH.Mesh(new TH.ShapeGeometry(sh).rotateX(PI / 2), new TH.MeshBasicMaterial({ color: '#ffb45a', transparent: true, opacity: S.dark ? 0.1 : 0.16, side: TH.DoubleSide, depthWrite: false })); fan.userData.noOcclude = true; G.rot.add(fan);
          st.NR = 33; st.NS = 26; st.rays = S.lines([], { c: 'c2', w: 1.5, opacity: 0.95, add: false }); S.add(st.rays);
          const rh = 0.9; st.pos = (b) => [rh * Math.sin(b), -0.16, rh * Math.cos(b)];
          st.h = S.handle(st.pos(v.b * DEG), { c: 'hl', r: 0.045, plane: [[0, 1, 0], [0, -0.16, 0]], onDrag: (p) => { let d = Math.round(Math.atan2(p.x, p.z) / DEG); if (d < 0) d += 360; st.playing = false; st.anim?.pause(); st.ctx.set('b', d); return st.pos(d * DEG); } });
          st.lab3 = [S.label(T('X-ray tube', 'X 線管'), [0, 0, 0], { small: true, align: 'middle', to: [0, 0, 0] }), S.label(T('detector', '検出器'), [0, 0, 0], { small: true, align: 'middle', to: [0, 0, 0] })];
          const c0 = new TH.Color('#ff9a2e'), c1 = S.cols.plate.clone().lerp(new TH.Color('#8d96a0'), 0.55), cc = new TH.Color();
          st.move3 = () => {
            const b = st.b * DEG, Gm = st.G; Gm.rot.rotation.y = b; Gm.anode.rotation.y = (st.spinA ?? 0) * 3; for (const q of Gm.fans) q.rotation.y = (st.spinA ?? 0) * 2;
            Gm.bed.position.y = st.v.z / 1000; st.h.at(st.pos(b));
            const src = [R0 * Math.sin(b), 0, R0 * Math.cos(b)], segs = [], cols = [], m = st.mu, r2 = 0.125;
            for (let i = 0; i < st.NR; i++) {
              const phi = lerp(-HF, HF, i / (st.NR - 1)) * 0.995, th = b - phi, d = [-Math.sin(th), -Math.cos(th)]; let p = 0, prev = 0.02, I = 1;
              const tc = -(src[0] * d[0] + src[2] * d[1]), nn = Math.hypot(src[0] + tc * d[0], src[2] + tc * d[1]), hw = nn < r2 ? Math.sqrt(r2 * r2 - nn * nn) : 0, stops = hw ? [tc - hw, ...L.seq(st.NS, (k) => tc - hw + ((k + 1) * 2 * hw) / st.NS), SD - 0.002] : [SD - 0.002];
              for (const t of stops) { const mid = (prev + t) / 2, x = src[0] + mid * d[0], z = src[2] + mid * d[1]; if (hw && Math.abs(mid - tc) < hw) { const u = Math.floor(((x * 1000 + FS.size / 2) / FS.size) * FS.n), w = Math.floor(((FS.size / 2 - z * 1000) / FS.size) * FS.n); if (u >= 0 && w >= 0 && u < FS.n && w < FS.n) p += m[w * FS.n + u] * (t - prev) * 100; }
                I = Math.exp(-p); cc.copy(c1).lerp(c0, clamp(Math.pow(I, 0.45), 0, 1)); segs.push([[src[0] + prev * d[0], 0, src[2] + prev * d[1]], [src[0] + t * d[0], 0, src[2] + t * d[1]]]); cols.push(cc.clone()); prev = t; }
            }
            st.rays.update(segs, cols);
            const lo = new TH.Color('#4a4f45'); for (let i = 0; i < Gm.NM; i++) { const phi = lerp(-HF, HF, (i + 0.5) / Gm.NM), I = Math.exp(-0.55 * fanRay(st.S, b, phi)); Gm.mods.setColorAt(i, cc.copy(lo).lerp(Gm.scint, I)); } Gm.mods.instanceColor.needsUpdate = true;
            const pl = (r, dy, a) => [r * Math.sin(a), dy, r * Math.cos(a)]; st.lab3[0].set(pl(1.06, -0.1, b + 0.24)); st.lab3[0].point(pl(0.7, -0.13, b + 0.12)); st.lab3[1].set(pl(1.08, -0.1, b + PI - 0.3)); st.lab3[1].point(pl(0.5, -0.05, b + PI - 0.25));
            S.invalidate();
          };
        },
        update() { if (st.zM !== st.v.z) { st.zM = st.v.z; st.mu = sliceMap(st.v.z, FS.n, FS.size, MU_T, true); } st.move3(); },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const f2 = L.fig(st.v3, { x: [-1.05, 1.05], y: [-0.85, 0.95], equal: true, axes: false, grid: false, maxH: 420 }), b = st.b * DEG, rt = (x, z) => [x * Math.cos(b) + z * Math.sin(b), -x * Math.sin(b) + z * Math.cos(b)];
          f2.circle(0, 0, 0.8, { c: 'muted', w: 10, op: 0.35 }); f2.circle(0, 0, 0.435, { c: 'ink', w: 1.6 });
          f2.poly([rt(0, R0), ...L.sample(-HF, HF, 40, (p) => rt(SD * Math.sin(p), R0 - SD * Math.cos(p)))], { c: 'c2', w: 1, fo: 0.18 });
          f2.line(L.sample(-HF, HF, 60, (p) => rt((SD + 0.03) * Math.sin(p), R0 - (SD + 0.03) * Math.cos(p))), { c: 'c1', w: 9 });
          f2.poly(L.sample(0, TAU, 60, (a) => [0.077 * Math.sin(a), 0.104 * Math.cos(a)]), { c: 'ink', w: 1.6, fo: 0.15 });
          f2.circle(...rt(0, R0 + 0.08), 0.12, { c: 'c1', w: 2, fill: 'c1', fo: 0.25 });
          f2.handle(...rt(0, R0), { c: 'hl', label: T('X-ray source', 'X 線源'), onDrag: (x, y) => { let d = Math.round(Math.atan2(x, y) / DEG); if (d < 0) d += 360; ctx.set('b', d); } });
          f2.text(...rt(0.22, R0 + 0.12), T('source', '線源'), { small: true }); f2.text(...rt(0, -0.56), T('detector', '検出器'), { small: true });
        },
      });
    },
  };

  /* ================= 2. filtered backprojection as a relief (3D) ================= */
  const RS = { n: 200, size: 250, ns: 250, smax: 125, z: 13, fine: 300, nth: 180, H: 0.52 };
  const PINS = [[-52, 30], [38, 48], [22, -46]], PR = 3.2;
  const truthOf = {};
  function scene2(obj) {
    if (truthOf[obj]) return truthOf[obj];
    const fine = soften(obj === 0 ? sliceMap(RS.z, RS.fine, RS.size, REL_T) : pixel(RS.fine, RS.size)((u, v) => (PINS.some(([a, b]) => Math.hypot(u - a, v - b) < PR) ? 1 : 0)), RS.fine, obj === 0 ? 1 : 1);
    const S = sinogram(fine, RS.fine, RS.size, RS.nth, RS.ns, RS.smax), n = RS.n, t = new Float32Array(n * n), c = new Float32Array(n * n), r = RS.fine / n;
    for (let j = 0; j < RS.fine; j++) for (let i = 0; i < RS.fine; i++) { const k = Math.floor(j / r) * n + Math.floor(i / r); t[k] += fine[j * RS.fine + i]; c[k]++; }
    for (let k = 0; k < t.length; k++) t[k] /= c[k];
    return (truthOf[obj] = { S, t, q: {} });
  }
  // sample an n x n picture at (x, y) in units of 100 mm, x to the right, y up
  const sampler = (m) => (x, y) => { const n = RS.n, a = ((x * 100 + RS.size / 2) / RS.size) * n - 0.5, b = ((RS.size / 2 - y * 100) / RS.size) * n - 0.5, i = clamp(Math.floor(a), 0, n - 2), j = clamp(Math.floor(b), 0, n - 2), s = clamp(a - i, 0, 1), t = clamp(b - j, 0, 1), k = j * n + i; return (m[k] * (1 - s) + m[k + 1] * s) * (1 - t) + (m[k + n] * (1 - s) + m[k + n + 1] * s) * t; };
  const viewQ = (sc, kind, a) => ((sc.q[kind] ??= {})[a] ??= filterView(sc.S.P.subarray(a * RS.ns, (a + 1) * RS.ns), RS.ns, sc.S.ds / 10, kind));
  D['ct-reconstruct'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx; st.v = v;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren(); st.anim?.stop(); st.anim = null; st.playing = false;
        st.frame = L.h('div', '', ctx.host);
        st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame); st.bar = L.h('div', '', st.frame);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap2 = L.h('p', 'lab-cap', st.c1); st.g2 = L.h('div', '', st.c1);
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const flat = st.flat || /[?&]flat\b/.test(location.search), obj = Math.round(v.obj), kind = Math.round(v.filt), N = Math.round(v.n), sc = scene2(obj);
      L.setText(st.cap1, (flat ? T('The reconstructed picture: brightness shows the attenuation. ', '再構成した画像です。明るさが減弱を表します。') : obj === 0
        ? T('The picture as a landscape: height and brightness both show the reconstructed attenuation, so the skull is a wall, the fluid spaces are valleys and the clot is a hill. ', '画像を地形として描いています。高さと明るさはどちらも再構成した減弱を表すので、頭蓋骨は壁、髄液の部分は谷、血腫は丘になります。')
        : T('Three thin pins, reconstructed as a landscape. ', '3 本の細いピンを地形として再構成しています。'))
        + (flat ? T('Contrast between soft tissues is stretched for the eye.', '軟部組織どうしの差は、見やすいように広げています。') : T('The orange fence is one shadow, standing where its rays entered, and the lines show it being smeared straight across the picture. Drag the gold ball to walk round the directions. Contrast between soft tissues is stretched for the eye.', 'オレンジ色の塀が 1 枚の影で、線が入ってくる側に立っています。細い線は、それが画像の上をまっすぐ塗り広げられる様子です。金色の球をドラッグすると方向を順に見られます。軟部組織どうしの差は、見やすいように広げています。')));
      L.setText(st.cap2, T(tx`The shadow from the direction \(\theta\) (thin) and what is actually smeared back (thick). The ramp filter leaves edges sharp and adds a negative moat on both sides of each, which is what later cancels the blur.`, tx`方向 \(\theta\) の影（細い線）と、実際に塗り戻すもの（太い線）です。ランプフィルターは縁を鋭いまま残し、その両側に負の溝をつくります。この溝が、あとでぼけを打ち消します。`));
      L.setText(st.cap3, obj === 0 ? T('A cut across the middle of the picture, from the patient’s right to the left: the true values (thin) and the reconstruction (thick).', '画像の中央を患者の右から左へ横切る断面です。真の値（細い線）と再構成（太い線）です。') : T('A cut through the upper right pin: the true values (thin) and the reconstruction (thick).', '右上のピンを通る断面です。真の値（細い線）と再構成（太い線）です。'));
      const key = [obj, kind, N].join(); if (st.key !== key) { st.key = key; st.playing = false; st.k = N; }
      st.sc = sc; st.kind = kind; st.N = N;
      const ang = angles(RS.nth, N), one = (acc, s2, k2, q) => backproject(acc, RS.n, RS.size, viewQ(s2, k2, q.k), RS.ns, RS.smax, (q.k * PI) / RS.nth, q.w);
      const sum = (upto) => { const acc = new Float32Array(RS.n * RS.n); for (let a = 0; a < upto; a++) one(acc, sc, kind, ang[a]); return acc; };
      if (st.accKey !== key) { st.accKey = key; st.acc = sum(N); st.done = N; }
      st.ang = ang; st.one = one;
      // unfiltered pictures are scaled so that their peak fits the frame
      if (st.scKey !== key) { st.scKey = key; const full = st.done === N ? st.acc : sum(N); st.gain = kind === 0 ? 1 / full.reduce((m, x) => Math.max(m, x), 0) : 1; }
      const err = (() => { let a = 0, c = 0; const n = RS.n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (Math.hypot(i - n / 2, j - n / 2) < n * 0.48) { a += (st.acc[j * n + i] * st.gain - sc.t[j * n + i]) ** 2; c++; } return Math.sqrt(a / c); })();
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const f = (st.f = L.fig(st.g2, { x: [-1.25, 1.25], y: [-0.9, 1.12], aspect: 0.62, maxH: 270, xlabel: T(tx`distance across the beam \(s\) (100 mm)`, tx`線束を横切る距離 \(s\)（100 mm）`), ticksY: [[0, '0'], [1, '1']] }));
      const g = (st.g = L.fig(st.g3, { x: [-1.25, 1.25], y: [-0.35, 1.45], aspect: 0.62, maxH: 270, xlabel: T(tx`position \(x\) (100 mm)`, tx`位置 \(x\)（100 mm）`) })), yc = obj === 0 ? 0.1 : 0.48;
      const tru = sampler(sc.t); st.paint = () => {
        const a = clamp(Math.round(st.th), 0, RS.nth - 1), p = sc.S.P.subarray(a * RS.ns, (a + 1) * RS.ns), q = viewQ(sc, kind, a), s = (i) => (((i + 0.5) * sc.S.ds) - RS.smax) / 100;
        let pm = 1e-6, qm = 1e-6; for (let i = 0; i < RS.ns; i++) { pm = Math.max(pm, p[i]); qm = Math.max(qm, Math.abs(q[i])); }
        st.qs = Array.from(q, (x) => x / qm); f.clear('main'); f.clear('under');
        f.area(st.qs.map((x, i) => [s(i), x]), { c: 'c2', fo: 0.18, base: 0 }); f.line(Array.from(p, (x, i) => [s(i), x / pm]), { c: 'c1', w: 1.4 }); f.line(st.qs.map((x, i) => [s(i), x]), { c: 'c2', w: 2.4 });
        g.clear('main'); const im = sampler(st.acc); g.line(L.sample(-1.24, 1.24, 300, (x) => [x, im(x, yc) * st.gain]), { c: 'hl', w: 3 }); g.line(L.sample(-1.24, 1.24, 300, (x) => [x, tru(x, yc)]), { c: 'c1', w: 1.3 });
      };
      if (!st.playing) st.th = v.th;
      st.paint();
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('shadow as measured; true values', '測った影、真の値') }, { c: 'c2', label: T('shadow as smeared back', '塗り戻す影') }, { c: 'hl', label: T('reconstruction', '再構成') }]);
      const need = Math.ceil((PI / 2) * RS.n);
      ctx.readout([
        { k: T(tx`directions \(N\), step`, tx`方向の数 \(N\)、間隔`), v: tx`\(${N},\ ${fmt(180 / N, 1)}^\circ\)` },
        { k: T('error of the picture (r.m.s., skull = 1)', '画像の誤差（二乗平均平方根、頭蓋骨を 1 とする）'), v: tx`\(${fmt(err, 3)}\)`, tone: 'key' },
        { k: T(tx`directions for a clean \(${RS.n}\times${RS.n}\) picture, about \(\tfrac{\pi}{2}n\)`, tx`\(${RS.n}\times${RS.n}\) の画像をきれいにするのに要る方向の数、約 \(\tfrac{\pi}{2}n\)`), v: tx`\(${need}\)` },
      ], kind === 0
        ? T(tx`Without the filter every point is drawn as a tall peak with skirts that fall only as \(1/r\), so the whole slice drowns in the glow of its own skull.`, tx`フィルターなしでは、どの点も、\(1/r\) でしか下がらない裾をもつ高い峰として描かれます。断面全体が、自分の頭蓋骨の光ににじんで埋もれてしまいます。`)
        : N < 30
          ? T('Too few directions: between the smears there are gaps, and sharp, dense things such as bone or metal throw star-shaped streaks across everything else.', '方向が少なすぎます。塗り広げた帯の間にすき間が残り、骨や金属のような鋭く密なものが、ほかの部分に星形の筋を投げかけます。')
          : T('The filtered smears reinforce one another inside the head and cancel outside it. The clot, invisible in any single shadow, stands up as its own hill.', 'フィルターをかけた帯は、頭の中では強め合い、外では打ち消し合います。どの 1 枚の影にも見えなかった血腫が、独立した丘として立ち上がります。'));
      if (!st.anim) {
        st.anim = L.animator(st.bar, (dt, t, lab) => {
          if (dt === 0 && !st.playing) { lab.textContent = T('adds the directions one by one', '方向を 1 つずつ加えます'); return true; }
          if (!st.playing) { st.playing = true; st.k = 0; st.acc = new Float32Array(RS.n * RS.n); st.done = 0; }
          st.k = Math.min(st.N, st.k + dt * Math.max(3, st.N / 7)); const to = Math.floor(st.k);
          for (let a = st.done; a < to; a++) st.one(st.acc, st.sc, st.kind, st.ang[a]);
          if (to !== st.done || to === 0) { st.done = to; st.th = st.ang[Math.max(0, to - 1)].k; st.paint(); st.move3?.(); }
          lab.textContent = T(`direction ${to} of ${st.N}`, `${st.N} 方向のうち ${to}`);
          if (to >= st.N) { st.playing = false; st.accKey = st.key; ctx.redraw(); return false; }
          return true;
        }, { autoplay: false, once: true, duration: 0, playLabel: T('Smear back', '塗り戻す') });
        st.bar.addEventListener('click', () => setTimeout(() => { if (st.playing && st.bar.querySelector('.lab-play')?.getAttribute('aria-pressed') === 'false') { st.playing = false; st.accKey = ''; ctx.redraw(); } }, 0));
      }
      const phone = (ctx.host.clientWidth || 900) < 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.95 : 0.62, maxH: 600, camera: [0.55, -4.15, 3.35], target: [0.06, 0.12, 0], fov: phone ? 36 : 32,
        label: T('3D relief of a CT slice being reconstructed from its shadows. Drag to rotate; drag the gold ball to choose a direction.', '影から再構成されていく CT 断面の 3D の起伏。ドラッグで回転でき、金色の球をドラッグすると方向を選べます。'),
        init(S) {
          st.flat = false; const TH = S.THREE, c = new TH.Color(); S.backdrop();
          S.box([2.62, 2.62, 0.1], [0, 0, -0.33], { c: '#3a3f46', metal: 0.5, rough: 0.4 });
          st.gray = (h) => { const g = clamp(0.05 + 0.86 * h, 0.02, 0.97); return c.setRGB(g, g, g, TH.SRGBColorSpace); };
          // the outermost ring of vertices drops to the slab, so the relief has sides
          st.skirt = (f) => (x, y) => { const e = 1.24, X = clamp(x, -e, e), Y = clamp(y, -e, e); return [X, Y, Math.abs(x) > e || Math.abs(y) > e ? -0.285 : f(X, Y)]; };
          st.rel = S.surface(st.skirt(() => 0), { u: [-1.253, 1.253], v: [-1.253, 1.253], nu: 201, nv: 201, colour: () => st.gray(0), rough: 0.5, coat: 0.25, coatRough: 0.35 }); st.rel.receiveShadow = true;
          st.fence = S.surface((s, t) => [s, 0, t], { u: [-1.24, 1.24], v: [0, 1], nu: 248, nv: 1, c: 'c2', rough: 0.4 });
          st.base = S.polyline([[0, 0, 0], [0, 0, 1]], { c: 'c2', w: 1.6, opacity: 0.9 }); st.smear = S.lines([], { c: 'c2', w: 1.3, opacity: S.dark ? 0.5 : 0.55 });
          st.h = S.handle([0, 1.75, 0], { c: 'hl', r: 0.075, plane: [[0, 0, 1], [0, 0, 0.05]], onDrag: (p) => { let a = Math.round(Math.atan2(p.x, p.y) / DEG); if (a < 0) a += 360; a %= 180; st.playing = false; st.anim?.pause(); if (st.accKey !== st.key) st.accKey = ''; st.ctx.set('th', a); return st.hpos(a, p); } });
          st.hpos = (a, p) => { const t = a * DEG, s = p && p.x * Math.sin(t) + p.y * Math.cos(t) < 0 ? -1 : 1; st.side = s; return [1.66 * s * Math.sin(t), 1.66 * s * Math.cos(t), 0.05]; };
          st.move3 = () => {
            const im = sampler(st.acc), G = st.gain, rim = (x, y) => { const q = clamp((1.215 - Math.hypot(x, y)) / 0.07, 0, 1); return q * q * (3 - 2 * q); }, z = (x, y) => rim(x, y) * clamp(im(x, y) * G, -0.45, 1.5) * RS.H;
            st.rel.update(st.skirt(z), (u, w, p) => st.gray(p[2] / RS.H));
            const t = st.th * DEG, sd = st.side ?? 1, e = [Math.cos(t), -Math.sin(t)], d = [sd * Math.sin(t), sd * Math.cos(t)], q = st.qs, at = (s) => { const f = ((s * 100 + RS.smax) / (2 * RS.smax)) * RS.ns - 0.5, i = clamp(Math.floor(f), 0, RS.ns - 2); return lerp(q[i], q[i + 1], clamp(f - i, 0, 1)); }, D1 = 1.42, k = 0.42;
            st.fence.update((s, h) => [s * e[0] + D1 * d[0], s * e[1] + D1 * d[1], 0.05 + k * at(s) * h]);
            st.base.update([[-1.24 * e[0] + D1 * d[0], -1.24 * e[1] + D1 * d[1], 0.05], [1.24 * e[0] + D1 * d[0], 1.24 * e[1] + D1 * d[1], 0.05]]);
            // straight lines at the height of the shadow; the relief hides what lies below it
            const seg = []; for (let i = 0; i < 36; i++) { const s = lerp(-1.2, 1.2, i / 35), h = at(s), W = Math.sqrt(Math.max(0, 1.7 ** 2 - s * s)) * 0.72; if (Math.abs(h) < 0.02) continue; const zz = 0.05 + k * h; seg.push([[s * e[0] + D1 * d[0], s * e[1] + D1 * d[1], zz], [s * e[0] - W * d[0], s * e[1] - W * d[1], zz]]); }
            st.smear.update(st.playing ? [] : seg); st.h.at(st.hpos(st.th, { x: sd * Math.sin(t), y: sd * Math.cos(t) })); S.invalidate();
          };
        },
        update() { st.move3(); },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const f2 = L.fig(st.v3, { x: [-1.25, 1.25], y: [-1.25, 1.25], equal: true, axes: false, grid: false, maxH: 420 }), im = sampler(st.acc);
          f2.raster((x, y) => { const c = 255 * clamp(0.05 + 0.86 * im(x, y) * st.gain, 0, 1); return [c, c, c]; }, { res: 2 });
        },
      });
    },
  };

  /* ================= 3. the head as a solid of CT numbers (3D) ================= */
  // correlated noise of unit variance on a 512 x 512 tile, made once
  let NOISE = null; const NT = 512;
  function noiseTile() {
    if (NOISE) return NOISE;
    let s = 20261224; const rnd = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const w = new Float32Array(NT * NT), o = new Float32Array(NT * NT); for (let i = 0; i < w.length; i += 2) { const r = Math.sqrt(-2 * Math.log(rnd() + 1e-12)), a = TAU * rnd(); w[i] = r * Math.cos(a); w[i + 1] = r * Math.sin(a); }
    for (let j = 0; j < NT; j++) for (let i = 0; i < NT; i++) { let a = 0; for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) a += w[((j + q + NT) % NT) * NT + ((i + p + NT) % NT)] * (p && q ? 0.5 : p || q ? 0.8 : 1); o[j * NT + i] = a; }
    let v = 0; for (const x of o) v += x * x; v = Math.sqrt(v / o.length); for (let i = 0; i < o.length; i++) o[i] /= v;
    return (NOISE = o);
  }
  M.noiseTile = noiseTile;
  const PRE = [[T('Brain', '脳'), 35, 80], [T('Soft tissue', '軟部組織'), 40, 400], [T('Bone', '骨'), 300, 2000]];
  const BANDS = [[-1000, -1000, T('air', '空気'), 'muted'], [-120, -90, T('fat', '脂肪'), 'hl'], [10, 15, T('CSF', '髄液'), 'c1'], [20, 30, T('white matter', '白質'), 'c4'], [37, 45, T('gray matter', '灰白質'), 'c3'], [50, 75, T('clot', '血腫'), 'c2'], [500, 1900, T('cortical bone', '皮質骨'), 'ink']];
  const sq = (h) => Math.sign(h) * Math.sqrt(Math.abs(h)), unsq = (x) => Math.sign(x) * x * x;
  D['ct-hounsfield'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx; st.v = v;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame);
        const bar = L.h('div', 'lab-anim', st.frame);
        for (const [name, C, W] of PRE) { const b = L.h('button', 'lab-play', bar, name); b.type = 'button'; b.addEventListener('click', () => { ctx.set('C', C, true); ctx.set('W', W); }); }
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap3 = L.h('p', 'lab-cap', st.c1); st.g3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
        const flat = st.flat || /[?&]flat\b/.test(location.search);
        L.setText(st.cap1, flat
          ? T('The slice at the height chosen by the cut control, enlarged.', '切断面の高さで選んだ断面を拡大して示しています。')
          : T(tx`A head as a stack of slices, with a block lifted out. The two cut faces show CT numbers through the gray window chosen below. Drag the gold ball up and down to choose the slice, and the orange ball sideways to move the other cut. The head is a simplified model with typical CT numbers; it has a fresh clot deep in the left half of the brain.`, tx`断面を積み重ねた立体としての頭部で、ひとかたまりを取り除いてあります。2 つの切り口は、下で選んだ灰色のウィンドウを通した CT 値です。金色の球を上下にドラッグすると断面の高さが、オレンジ色の球を横にドラッグするともう一方の切り口が動きます。頭部は典型的な CT 値をもつ簡略なモデルで、脳の左半球の深部に新しい血腫があります。`));
        L.setText(st.cap2, T('The same horizontal slice as a radiologist reads it, looking up from the feet: the patient’s right is on the left of the picture.', '同じ水平断面を、放射線科医が読むように足側から見上げた向きで示しています。患者の右が画像の左側です。'));
        L.setText(st.cap3, T(tx`From CT number to gray: everything below the window is black, everything above it white. Drag the gold point to move the center \(C\) and the orange point to change the width \(W\). The horizontal scale is stretched near zero.`, tx`CT 値から灰色への対応です。ウィンドウより下はすべて黒、上はすべて白になります。金色の点をドラッグすると中心 \(C\) が、オレンジ色の点をドラッグすると幅 \(W\) が変わります。横軸は 0 の近くを広げています。`));
      }
      const C = v.C, W = v.W, sig = noiseHU(v.D, v.h), ds = dose(v.D), Z = noiseTile(), H = HEAD;
      /* a cached picture of a plane: numbers at n x m points, NaN outside the skin; recolored when the window or dose changes */
      st.plane ??= (key, n, m, fn) => { st.pc ??= {}; const c = st.pc[key.split('|')[0]]; if (c && c.key === key) return c; const a = new Float32Array(n * m); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const p = fn(i, j); a[j * n + i] = H.skin(p[0], p[1], p[2]) > 0 ? NaN : HU_T[H.tissue(p[0], p[1], p[2])]; } return (st.pc[key.split('|')[0]] = { key, a, n, m }); };
      st.shade = (h, i, j) => gray(h + sig * Z[(j & 511) * NT + (i & 511)], C, W);
      const Nq = 176, axQ = st.plane('ax|' + v.z, Nq, Nq, (i, j) => [((i + 0.5) / Nq) * 210 - 105, ((j + 0.5) / Nq) * 240 - 118, v.z]);
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const g = L.fig(st.g2, { x: [-105, 105], y: [-122, 118], equal: true, axes: false, grid: false, maxH: 330 });
      const PX = 0.56, clean = {}, look = (x, y) => { const i = Math.floor((x + 105) / PX), j = Math.floor((118 - y) / PX), k = j * 1000 + i; let h = clean[k]; if (h === undefined) { const X = (i + 0.5) * PX - 105, Y = (j + 0.5) * PX - 118; h = clean[k] = H.skin(X, Y, v.z) > 0 ? -1000 : HU_T[H.tissue(X, Y, v.z)]; } return [h, i, j]; };
      const draftN = (x, y) => { const i = clamp(Math.floor(((x + 105) / 210) * Nq), 0, Nq - 1), j = clamp(Math.floor(((118 - y) / 240) * Nq), 0, Nq - 1), h = axQ.a[j * Nq + i]; return Number.isNaN(h) ? -1000 : h; };
      let calls = 0; const lim = 60000; g.raster((x, y) => { calls++; if (calls < lim) { const h = draftN(x, y), c = 255 * st.shade(h, Math.floor((x + 105) / PX), Math.floor((118 - y) / PX)); return [c, c, c]; } const [h, i, j] = look(x, y), c = 255 * st.shade(h, i, j); return [c, c, c]; }, { res: 2.4 }); calls = lim;
      g.text(-100, 108, T('R', '右'), { small: true, anchor: 'start', c: 'hl' }); g.text(100, 108, T('L', '左'), { small: true, anchor: 'end', c: 'hl' });
      const f = L.fig(st.g3, { x: [-33, 45], y: [-0.62, 1.14], aspect: (ctx.host.clientWidth || 900) < 560 ? 1.02 : 0.72, maxH: 360, xlabel: T('CT number (HU)', 'CT 値（HU）'), ylabel: T('gray', '灰色'), ticksX: [-1000, -400, -100, 0, 100, 400, 1000, 1900].map((h) => [sq(h), String(h).replace('-', '−')]), ticksY: [[0, '0'], [0.5, '0.5'], [1, '1']] });
      f.rect(sq(C - W / 2), 0, sq(C + W / 2) - sq(C - W / 2), 1, { c: 'hl', fill: 'hl', fo: 0.1, nostroke: true, layer: 'under' });
      BANDS.forEach(([a, b, name, c], i) => { const y = -0.12 - 0.12 * [0, 1, 3, 2, 1, 0, 2][i], x0 = sq(a) - 0.25, x1 = sq(b) + 0.25; f.rect(x0, y - 0.035, x1 - x0, 0.07, { c, fill: c, fo: 0.85, nostroke: true }); const right = a < 500; f.text(right ? x1 : (x0 + x1) / 2, right ? y : y - 0.13, name, { small: true, anchor: right ? 'start' : 'middle', dx: right ? 5 : 0, dy: 4, layer: 'main' }); });
      f.line(L.sample(-33, 45, 400, (x) => [x, gray(unsq(x), C, W)]), { c: 'c1', w: 2.6 });
      f.handle(sq(C), 0.5, { c: 'hl', axis: 'x', bounds: [sq(-600), sq(700), 0, 1], label: T('window center', 'ウィンドウの中心'), onDrag: (x) => ctx.set('C', Math.round(unsq(x) / 5) * 5) });
      f.handle(sq(C + W / 2), 1, { c: 'c2', axis: 'x', bounds: [sq(C + 10), 44, 0, 1.2], label: T('window width', 'ウィンドウの幅'), onDrag: (x) => ctx.set('W', Math.round((2 * (unsq(x) - C)) / 10) * 10) });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('gray level on the screen', '画面での灰色の濃さ') }, { c: 'hl', kind: 'fill', label: T('window', 'ウィンドウ') }]);
      const dg = HU_T[TM.gm] - HU_T[TM.wm], cnr = dg / sig;
      ctx.readout([
        { k: T(tx`noise \(\sigma\)`, tx`雑音 \(\sigma\)`), v: tx`\(${fmt(sig, 1)}\ \mathrm{HU}\)`, tone: sig > 10 ? 'warn' : undefined },
        { k: T(tx`gray to white matter: \(${dg}\ \mathrm{HU}\), in units of \(\sigma\)`, tx`灰白質と白質の差 \(${dg}\ \mathrm{HU}\)、\(\sigma\) を単位として`), v: tx`\(${fmt(cnr, 1)}\)`, tone: cnr < 1.5 ? 'warn' : 'good' },
        { k: T('same difference, as a share of the gray scale', '同じ差が灰色の階調に占める割合'), v: tx`\(${fmt((100 * dg) / W, 1)}\%\)` },
        { k: T('dose–length product for 16 cm', '16 cm 撮影したときの線量長さ積'), v: tx`\(${fmt(ds.DLP, 0)}\ \mathrm{mGy\,cm}\)` },
        { k: T(tx`effective dose \(E=k\,\mathrm{DLP}\)`, tx`実効線量 \(E=k\,\mathrm{DLP}\)`), v: tx`\(${fmt(ds.E, 2)}\ \mathrm{mSv}\)`, tone: 'key' },
      ], W > 900
        ? T('The window is so wide that bone shows its inner structure and the whole brain shrinks to one shade of gray. The clot is still in the data; the window hides it.', 'ウィンドウが広いので、骨の内部の構造は見えますが、脳全体が 1 つの灰色につぶれています。血腫はデータの中に残っていて、ウィンドウが隠しているだけです。')
        : cnr < 1.5
          ? T('The grain is now as large as the difference between gray and white matter, so the two merge. The clot, 28 HU above gray matter, still stands out.', '粒状の雑音が灰白質と白質の差と同じくらい大きくなり、2 つの区別がつかなくなりました。灰白質より 28 HU 高い血腫は、まだ見分けられます。')
          : T(tx`Halving the noise takes four times the dose: \(\sigma\) falls only as the square root of the number of photons.`, tx`雑音を半分にするには 4 倍の線量が要ります。\(\sigma\) は光子の数の平方根でしか小さくならないからです。`));
      const phone = (ctx.host.clientWidth || 900) < 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 1.05 : 0.72, maxH: 640, camera: [2.9, -3.9, 2.5], target: [0.08, 0.02, -0.16], fov: phone ? 36 : 33,
        label: T('3D head with a block cut away, its cut faces painted with CT numbers. Drag to rotate; drag the gold and orange balls to move the cuts.', '一部を切り取った頭部の 3D 模型で、切り口に CT 値を描いています。ドラッグで回転でき、金色とオレンジ色の球をドラッグすると切り口が動きます。'),
        init(S) {
          st.flat = false; S.backdrop(); const TH = S.THREE, K = 0.01;   // 1 unit = 100 mm
          const gm = skinMesh(HEAD), geo = new TH.BufferGeometry(); for (let i = 0; i < gm.pos.length; i++) gm.pos[i] *= K; geo.setAttribute('position', new TH.BufferAttribute(gm.pos, 3)); geo.setAttribute('normal', new TH.BufferAttribute(gm.nor, 3)); geo.setIndex(gm.idx);
          st.pA = new TH.Plane(new TH.Vector3(-1, 0, 0), 0); st.pB = new TH.Plane(new TH.Vector3(0, 0, -1), 0);
          const grp = new TH.ClippingGroup(); grp.clippingPlanes = [st.pA, st.pB]; grp.clipIntersection = true; grp.clipShadows = true;
          const head = new TH.Mesh(geo, S.mat('#dcb69c', { rough: 0.52, coat: 0.12, coatRough: 0.5 })); head.castShadow = true; head.receiveShadow = true; grp.add(head); S.add(grp);
          S.box([1.5, 1.5, 0.08], [0, 0.32, -1.478], { c: '#4a5058', metal: 0.4, rough: 0.45 });
          const mk = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const t = new TH.CanvasTexture(cv); t.colorSpace = TH.SRGBColorSpace; t.anisotropy = 8; const m = new TH.Mesh(new TH.BufferGeometry(), new TH.MeshBasicMaterial({ map: t, alphaTest: 0.5, side: TH.DoubleSide })); m.castShadow = false; S.add(m); return { cv, t, m }; };
          st.fa = mk(4, 4); st.fs = mk(4, 4);
          st.fill = (F, P, x0, y0, step) => { const { n, m, a } = P; if (F.cv.width !== n || F.cv.height !== m) { F.cv.width = n; F.cv.height = m; F.t.dispose(); } const c = F.cv.getContext('2d'), im = c.createImageData(n, m), d = im.data; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const h = a[j * n + i], k = 4 * (j * n + i), g = 255 * (Number.isNaN(h) ? 0 : st.shade(h, Math.round((x0 + i * step) / PX) + 300, Math.round((y0 + j * step) / PX) + 300)); d[k] = d[k + 1] = d[k + 2] = g; d[k + 3] = Number.isNaN(h) ? 0 : 255; } c.putImageData(im, 0, 0); F.t.needsUpdate = true; };
          st.quad = (F, a, b, c, d) => { const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute([...a, ...b, ...c, ...d], 3)); g.setAttribute('uv', new TH.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); F.m.geometry.dispose(); F.m.geometry = g; };
          // the two faces at a given sampling step (mm): coarse while dragging, fine when it rests
          st.faces = (step) => {
            const z = st.v.z, x = st.v.x, e = 0.0015, nA = Math.max(2, Math.round((100 - x) / step)), mA = Math.round(240 / step), top = 108, nS = mA, mS = Math.max(2, Math.round((top - z) / step));
            st.fa.m.visible = x < 82; st.fs.m.visible = z < 104 && x > -82 && x < 82;
            if (st.fa.m.visible) { const P = st.plane(`fa|${z},${x},${step}`, nA, mA, (i, j) => [x + (i + 0.5) * step, 118 - (j + 0.5) * step + 4, z]); st.fill(st.fa, P, x, 0, step); const y1 = 122, y0 = 122 - mA * step; st.quad(st.fa, [x * K, y0 * K, z * K + e], [(x + nA * step) * K, y0 * K, z * K + e], [(x + nA * step) * K, y1 * K, z * K + e], [x * K, y1 * K, z * K + e]); }
            if (st.fs.m.visible) { const P = st.plane(`fs|${z},${x},${step}`, nS, mS, (i, j) => [x, -118 + (i + 0.5) * step, top - (j + 0.5) * step]); st.fill(st.fs, P, 0, 0, step); const z0 = top - mS * step; st.quad(st.fs, [x * K + e, -1.18, z0 * K], [x * K + e, (-118 + nS * step) * K, z0 * K], [x * K + e, (-118 + nS * step) * K, top * K], [x * K + e, -1.18, top * K]); }
            S.invalidate();
          };
          st.hz = S.handle([0, 0, 0], { c: 'hl', r: 0.06, plane: [[0, -1, 0], [0, -1.05, 0]], onDrag: (p) => { const z = clamp(Math.round(p.z / K), -60, 96); st.ctx.set('z', z); return st.hzp(); } });
          st.hx = S.handle([0, 0, 0], { c: 'c2', r: 0.06, plane: [[0, -1, 0], [0, -1.0, 0]], onDrag: (p) => { const x = clamp(Math.round(p.x / K), -80, 80); st.ctx.set('x', x); return st.hxp(); } });
          st.hzp = () => [1.2, 0.86, st.v.z * K]; st.hxp = () => [st.v.x * K, -0.55, 1.16];
          st.hz.setPlane([0.6, -0.8, 0], [1.2, 0.86, 0]); st.hx.setPlane([0, -1, 0.15], [0, -0.55, 1.16]);
          st.lz = S.label(T('slice', '断面'), [1.27, 0.92, 0], { small: true }); st.lx = S.label(T('second cut', 'もう一方の切り口'), [0, -0.55, 1.25], { small: true, align: 'middle' });
          st.gz = S.polyline([[0, 0, 0], [0, 0, 1]], { c: 'hl', w: 1.6 }); st.gx = S.polyline([[0, 0, 0], [0, 0, 1]], { c: 'c2', w: 1.6 });
        },
        update(S) {
          const z = st.v.z * 0.01, x = st.v.x * 0.01; st.pA.constant = x; st.pB.constant = z;
          const moved = st.cut !== `${z},${x}`; st.cut = `${z},${x}`; clearTimeout(st.tm);
          st.faces(moved && st.cutOnce ? 1.7 : 0.62); if (moved && st.cutOnce) st.tm = setTimeout(() => { if (st.v3.isConnected) st.faces(0.62); }, 160); st.cutOnce = true;
          st.hz.at(st.hzp()); st.hx.at(st.hxp()); st.lz.set([1.27, 0.92, z]); st.lx.set([x, -0.55, 1.25]);
          st.gz.update([[1.2, 0.86, -0.6], [1.2, 0.86, 0.96]]); st.gx.update([[-0.8, -0.55, 1.16], [0.8, -0.55, 1.16]]); S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const f2 = L.fig(st.v3, { x: [-105, 105], y: [-122, 118], equal: true, axes: false, grid: false, maxH: 460 });
          f2.raster((x, y) => { const c = 255 * st.shade(draftN(x, y), Math.floor((x + 105) / PX), Math.floor((118 - y) / PX)); return [c, c, c]; }, { res: 2 });
        },
      });
    },
  };
})();
