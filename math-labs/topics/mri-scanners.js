'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ---------------- models (no DOM) ----------------
   * Larmor frequency 42.577 MHz/T; thermal polarization tanh(h nu / 2kT); Bloch relaxation after a pulse; slice selection
   * dz = BW / (gamma G); k-space as the discrete Fourier transform of the slice, with FOV = 1/dk; spin-echo and inversion-
   * recovery signal. Relaxation: T1 of white and gray matter and blood from Rooney et al. 2007 (0.583, 0.857 and 1.35 times
   * B0^0.38, 0.376, 0.34 s), CSF 4.3 s at every field; T2 and muscle from Stanisz et al. 2005; fat and marrow from de
   * Bazelaire et al. 2004. The head is an implicit model (a signed distance for the skin, analytic organs, folded cortex).
   */
  const GBAR = 42.577478, HK = 6.62607015e-34 / 1.380649e-23;   // MHz/T, h/k
  const larmor = (B) => GBAR * B, polar = (B, Tk = 310) => Math.tanh((HK * GBAR * 1e6 * B) / (2 * Tk));
  const T1f = { wm: (B) => 583 * B ** 0.382, gm: (B) => 857 * B ** 0.376, blood: (B) => 1350 * B ** 0.34, csf: () => 4300, muscle: (B) => 1008 * (B / 1.5) ** 0.486, fat: () => 382, marrow: () => 586, lesion: (B) => 1300 * (B / 1.5) ** 0.3 };
  const T2c = { wm: 72, gm: 95, blood: 290, csf: 2000, muscle: 44, fat: 68, marrow: 49, lesion: 160 };
  const PD = { wm: 0.63, gm: 0.71, blood: 0.85, csf: 1, muscle: 0.75, fat: 0.9, marrow: 0.5, lesion: 0.86 };
  // magnetization a time t (ms) after a pulse of flip angle a from equilibrium
  const relax = (t, a, T1, T2) => ({ z: 1 - (1 - Math.cos(a)) * Math.exp(-t / T1), xy: Math.sin(a) * Math.exp(-t / T2) });
  const slab = (z, G, bw) => ({ df: GBAR * G * z / 1000, dz: (1000 * bw) / (GBAR * G) });   // z mm, G mT/m, bw kHz -> kHz, mm
  // spin echo; with TI > 0 an inversion pulse comes first
  const mzTR = (t, TR, T1, inv) => (inv ? 1 - 2 * Math.exp(-t / T1) + Math.exp(-TR / T1) : 1 - Math.exp(-t / T1));
  const signal = (k, B, TR, TE, TI = 0) => PD[k] * Math.abs(mzTR(TI > 0 ? TI : TR, TR, T1f[k](B), TI > 0)) * Math.exp(-TE / T2c[k]);
  const nullTI = (T1, TR) => T1 * Math.log(2 / (1 + Math.exp(-TR / T1)));

  /* radix-2 FFT, in place; dir -1 forward, +1 inverse (unscaled) */
  function fft(re, im, n, o, st, dir) {
    for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { const p = o + i * st, q = o + j * st; let t = re[p]; re[p] = re[q]; re[q] = t; t = im[p]; im[p] = im[q]; im[q] = t; } }
    for (let l = 2; l <= n; l <<= 1) { const a = (dir * TAU) / l, h = l >> 1; for (let k = 0; k < h; k++) { const c = Math.cos(a * k), s = Math.sin(a * k); for (let i = k; i < n; i += l) { const p = o + i * st, q = p + h * st, x = re[q] * c - im[q] * s, y = re[q] * s + im[q] * c; re[q] = re[p] - x; im[q] = im[p] - y; re[p] += x; im[p] += y; } } }
  }
  function fft2(re, im, n, dir) { for (let j = 0; j < n; j++) fft(re, im, n, j * n, 1, dir); for (let i = 0; i < n; i++) fft(re, im, n, i, n, dir); if (dir > 0) for (let i = 0; i < n * n; i++) { re[i] /= n * n; im[i] /= n * n; } }
  const kspace = (img, n) => { const re = Float64Array.from(img), im = new Float64Array(n * n); fft2(re, im, n, -1); return { re, im, n }; };
  // the order in which the n lines are read, as signed line numbers -n/2 .. n/2 - 1; 0 center first, 1 edges first, 2 top to bottom
  const order = (n, kind) => { const a = L.seq(n, (i) => i - n / 2); if (kind === 2) return a.reverse(); a.sort((p, q) => Math.abs(p) - Math.abs(q) || q - p); return kind === 1 ? a.reverse() : a; };
  function fromLines(K, lines) { const n = K.n, re = new Float64Array(n * n), im = new Float64Array(n * n), out = new Float32Array(n * n); for (const l of lines) { const r = ((l + n) % n) * n; for (let i = 0; i < n; i++) { re[r + i] = K.re[r + i]; im[r + i] = K.im[r + i]; } } fft2(re, im, n, 1); for (let i = 0; i < n * n; i++) out[i] = Math.hypot(re[i], im[i]); return out; }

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
  const HEAD = makeHead({ c: [31, -18, 28], r: [7, 11, 8] }), TM = HEAD.M;
  // tissue labels to signal keys (air, cortical bone, enamel give no signal)
  const KEY = []; KEY[TM.air] = null; KEY[TM.skin] = 'muscle'; KEY[TM.fat] = 'fat'; KEY[TM.muscle] = 'muscle'; KEY[TM.bone] = null; KEY[TM.marrow] = 'marrow'; KEY[TM.csf] = 'csf'; KEY[TM.gm] = 'gm'; KEY[TM.wm] = 'wm'; KEY[TM.lesion] = 'lesion'; KEY[TM.vitreous] = 'csf'; KEY[TM.mucosa] = 'muscle'; KEY[TM.tooth] = null; KEY[TM.lens] = 'muscle'; KEY[TM.rim] = 'lesion'; KEY[TM.blood] = 'blood';
  const table = (B, TR, TE, TI) => { const s = KEY.map((k) => (k ? signal(k, B, TR, TE, TI) : 0)); const m = Math.max(...s.filter((x, i) => KEY[i] && i !== TM.blood)); return s.map((x) => Math.min(1, x / m)); };
  const M = { GBAR, larmor, polar, T1f, T2c, PD, relax, slab, mzTR, signal, nullTI, fft2, kspace, order, fromLines, HEAD, TM, KEY, table };
  (window.LabModels = window.LabModels || {})['mri-scanners'] = M;
  const headGeo = (TH, k) => { const g = skinMesh(HEAD), geo = new TH.BufferGeometry(); for (let i = 0; i < g.pos.length; i++) g.pos[i] *= k; geo.setAttribute('position', new TH.BufferAttribute(g.pos, 3)); geo.setAttribute('normal', new TH.BufferAttribute(g.nor, 3)); geo.setIndex(g.idx); return geo; };
  const flatQ = () => /[?&]flat\b/.test(location.search);
  const setup = (ctx, st, wide) => {
    ctx.host.replaceChildren(); st.anim?.stop(); st.anim = null; st.playing = false;
    st.frame = L.h('div', '', ctx.host); st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame); st.bar = L.h('div', '', st.frame);
    const row = L.h('div', 'lab-row' + (wide ? ' is-wide' : ''), st.frame); st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
    st.cap2 = L.h('p', 'lab-cap', st.c1); st.g2 = L.h('div', '', st.c1); st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2); st.leg = L.h('div', '', st.frame);
  };
  const onPause = (st, fn) => st.bar.addEventListener('click', () => setTimeout(() => { if (st.playing && st.bar.querySelector('.lab-play')?.getAttribute('aria-pressed') === 'false') { st.playing = false; fn(); } }, 0));

  /* ================= 1. the scanner cut open, and one voxel (3D) ================= */
  // meters; the axis of the bore is y (the viewer stands at -y), z is up. Angles run from the top toward +x.
  function buildScanner(S) {
    const TH = S.THREE, root = new TH.Group();
    const white = S.mat('#eceded', { rough: 0.4, coat: 0.5 }), steel = S.mat('#a9afb6', { metal: 0.92, rough: 0.3 }), alu = S.mat('#d3d7db', { metal: 0.9, rough: 0.2 }), ves = S.mat('#8d949c', { metal: 0.9, rough: 0.34 }), cop = S.mat('#b9703f', { metal: 0.85, rough: 0.34 }), copB = S.mat('#d08a4c', { metal: 0.95, rough: 0.2 }), epoxy = S.mat('#c9b88a', { rough: 0.55, coat: 0.3 }), frp = S.mat('#5f7f86', { rough: 0.5, coat: 0.3 }), former = S.mat('#6d7277', { metal: 0.5, rough: 0.5 }), carbon = S.mat('#2a2d31', { rough: 0.4, coat: 0.6 }), dark = S.mat('#30353a', { metal: 0.3, rough: 0.5 });
    const add = (g, m, p) => { const q = new TH.Mesh(g, m); if (p) q.position.set(...p); q.castShadow = true; q.receiveShadow = true; root.add(q); return q; };
    // a closed cross-section [r, y] turned through a0..a1 (degrees), with its two cut faces
    const ring = (pts, mat, a0 = 0, a1 = 270, capM = mat, seg = 128) => {
      const f0 = a0 * DEG, f1 = a1 * DEG, c = [...pts, pts[0]].map(([r, y]) => new TH.Vector2(r, y));
      add(new TH.LatheGeometry(c, Math.round((seg * (f1 - f0)) / TAU), f0, f1 - f0), mat);
      const sh = new TH.Shape(pts.map(([r, y]) => new TH.Vector2(r, y)));
      if (f1 - f0 < TAU - 1e-6) for (const f of [f0, f1]) add(new TH.ShapeGeometry(sh).rotateY(f - PI / 2), capM);
    };
    const box = (r0, r1, y0, y1) => [[r0, y0], [r1, y0], [r1, y1], [r0, y1]];
    const shell = (r0, r1, h, t, mat) => { ring(box(r0, r0 + t, -h, h), mat); ring(box(r1 - t, r1, -h, h), mat); ring(box(r0 + t, r1 - t, -h, -h + t), mat); ring(box(r0 + t, r1 - t, h - t, h), mat); };
    // outer cover: bore liner, flared mouth, rounded front
    const half = [[0.35, 0], [0.35, 0.6], [0.36, 0.7], [0.395, 0.79], [0.46, 0.845], [0.56, 0.868], [0.8, 0.872], [0.92, 0.858], [0.975, 0.81], [0.99, 0.74], [0.99, 0]], inn = [[0.978, 0], [0.978, 0.735], [0.964, 0.8], [0.915, 0.845], [0.8, 0.86], [0.56, 0.856], [0.468, 0.834], [0.406, 0.78], [0.371, 0.695], [0.361, 0.6], [0.361, 0]];
    const smooth = (q, n) => new TH.SplineCurve(q.map(([r, y]) => new TH.Vector2(r, y))).getPoints(n).map((p) => [p.x, p.y]);
    for (const s of [-1, 1]) ring([...smooth(half, 80), ...smooth(inn, 80)].map(([r, y]) => [r, s * y]), white, 0, 270, white, 160);
    // cryostat: vacuum vessel, radiation shield, helium vessel
    shell(0.462, 0.955, 0.775, 0.012, steel); shell(0.49, 0.915, 0.735, 0.006, alu); shell(0.512, 0.885, 0.7, 0.009, ves);
    // superconducting coils: six main, two shield, on their formers
    ring(box(0.523, 0.537, -0.68, 0.68), former); ring(box(0.796, 0.806, -0.64, 0.64), former);
    st_coils.length = 0;
    for (const [y, w, d] of [[0.075, 0.07, 0.035], [0.24, 0.09, 0.042], [0.525, 0.2, 0.07]]) for (const s of [-1, 1]) { ring(box(0.538, 0.538 + d, s * y - w / 2, s * y + w / 2), cop, 0, 270, copB); st_coils.push([0.538 + d / 2, s * y]); }
    for (const s of [-1, 1]) { ring(box(0.807, 0.84, s * 0.5 - 0.085, s * 0.5 + 0.085), cop, 0, 270, copB); st_coils.push([0.823, s * 0.5]); }
    // gradient coil: an epoxy tube that reaches farther into the opening, with its fingerprint windings
    ring(box(0.388, 0.45, -0.66, 0.66), epoxy, 0, 301, epoxy);
    for (const [yc, s] of [[-0.33, -1], [0.33, 1]]) for (let i = 1; i <= 6; i++) { const u = i / 6, pts = L.seq(65, (k) => { const a = (k / 64) * TAU, ph = (285.5 + 13.5 * u * Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.7) * DEG, y = yc + 0.27 * u * Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.7 + s * 0.02 * (1 - u); return [0.4515 * Math.sin(ph), y, 0.4515 * Math.cos(ph)]; }); const m = S.tube(pts.slice(0, 64), { r: 0.0052, c: '#c87f45', metal: 0.9, rough: 0.25, closed: true, segments: 140, radial: 8, add: false }); m.castShadow = false; root.add(m); }
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const y = s * (0.2 + 0.045 * i); ring(box(0.41, 0.418, y - 0.008, y + 0.008), copB, 269.4, 301.05, copB); }
    // radio-frequency body coil: a birdcage of sixteen rungs between two end rings
    for (const s of [-1, 1]) ring(box(0.366, 0.371, s * 0.26 - 0.02, s * 0.26 + 0.02), copB, 0, 326.5, copB);
    ring(box(0.372, 0.379, -0.34, 0.34), frp, 0, 301, frp);
    for (let i = 0; i < 16; i++) { const a = (11.25 + i * 22.5) * DEG; if (a > 327 * DEG) continue; const q = add(new TH.BoxGeometry(0.03, 0.52, 0.005), copB); q.position.set(0.3685 * Math.sin(a), 0, 0.3685 * Math.cos(a)); q.rotation.y = a; }
    // feet, table, head
    for (const y of [-0.55, 0.55]) add(new TH.BoxGeometry(1.1, 0.24, 0.2), dark, [0, y, -0.98]);
    const tb = new TH.Shape(); for (let i = 0; i <= 24; i++) { const x = lerp(-0.23, 0.23, i / 24); tb[i ? 'lineTo' : 'moveTo'](x, -0.15 + 0.7 * x * x); } for (let i = 24; i >= 0; i--) { const x = lerp(-0.23, 0.23, i / 24); tb.lineTo(x, -0.178 + 0.55 * x * x); }
    add(new TH.ExtrudeGeometry(tb, { depth: 2.3, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2 }).rotateX(PI / 2).translate(0, 2.05, 0), carbon);
    add(new TH.BoxGeometry(0.5, 0.95, 0.75), white, [0, 1.52, -0.68]); add(new TH.BoxGeometry(0.17, 0.16, 0.034), dark, [0, 0.03, -0.126]);
    const head = new TH.Mesh(headGeo(TH, 1), S.mat('#dcb69c', { rough: 0.52, coat: 0.12, coatRough: 0.5 })); head.castShadow = head.receiveShadow = true; head.matrixAutoUpdate = false; head.matrix.set(-0.001, 0, 0, 0, 0, 0, -0.001, 0.01, 0, -0.001, 0, 0.005, 0, 0, 0, 1); root.add(head);
    S.add(root); return root;
  }
  const st_coils = [];
  const TIS = [['wm', T('White matter', '白質')], ['gm', T('Gray matter', '灰白質')], ['csf', T('Cerebrospinal fluid', '髄液')], ['fat', T('Fat', '脂肪')]];
  const TURNS = 3;   // turns drawn in one T2
  D['mri-spins'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx; st.v = v;
      if (!st.frame || !st.frame.isConnected) setup(ctx, st, false);
      const flat = st.flat || flatQ(), view = Math.round(v.view), key = TIS[Math.round(v.tis)][0], T1 = T1f[key](v.B), T2 = T2c[key], a = v.a * DEG;
      if (!st.playing) { st.t = v.t; st.pul = 1; }
      Object.assign(st, { T1, T2, a });
      L.setText(st.cap1, flat ? T(tx`The magnetization of one small box of tissue after the pulse, seen from the side: the arrow \(\mathbf M\), its part along the field and its part across it.`, tx`パルスのあとの、小さな箱 1 つ分の組織の磁化を横から見ています。矢印 \(\mathbf M\) と、その磁場に沿った成分、垂直な成分です。`)
        : view === 0 ? T('An MRI scanner with its layers cut back in steps. From the outside in: the white cover; the steel vacuum vessel; an aluminum radiation shield; the helium vessel with the superconducting coils (copper color), six that make the field and two that hold in the stray field; the gradient coil in its epoxy tube, with fingerprint-shaped windings; and the birdcage that sends the radio pulse. Proportions follow a published 1.5 T whole-body design; the windings are simplified.', '層を段階的に切り取った MRI スキャナーです。外側から順に、白いカバー、鋼の真空容器、アルミニウムの輻射シールド、ヘリウム容器とその中の超伝導コイル（銅色。磁場をつくる 6 個と、外への漏れを抑える 2 個）、エポキシの筒に入った、指紋のような形の巻線をもつ傾斜磁場コイル、そして電波のパルスを送る鳥かご形のコイルです。比率は公表された 1.5 T 全身用の設計に合わせ、巻線は簡略化しています。')
          : T(tx`One small box of tissue, enlarged. The gold arrow is its net magnetization \(\mathbf M\); the thin arrows are groups of protons that turn at slightly different rates and fan out, which is what shrinks the part across the field. The curve is the path of the tip. The turning is slowed enormously: here ${TURNS} turns take one \(T_2\), in the scanner there are millions.`, tx`小さな箱 1 つ分の組織を拡大しています。金色の矢印は全体の磁化 \(\mathbf M\) です。細い矢印は、わずかに違う速さで回って扇のように広がっていく陽子の集まりで、これが磁場に垂直な成分を縮めます。曲線は矢印の先端の道筋です。回転は大幅に遅くしてあり、ここでは \(T_2\) の間に ${TURNS} 回転ですが、スキャナーの中では何百万回にもなります。`));
      L.setText(st.cap2, T(tx`Along the field: \(M_z\) climbs back toward 1 with the time constant \(T_1\). Drag the gold point.`, tx`磁場に沿った成分 \(M_z\) は、時定数 \(T_1\) で 1 へ戻っていきます。金色の点をドラッグしてください。`));
      L.setText(st.cap3, T(tx`Across the field: \(M_{xy}\) dies away with \(T_2\). This turning part is what the receiver coil hears; the thin wave is the signal, its frequency drawn far too low.`, tx`磁場に垂直な成分 \(M_{xy}\) は \(T_2\) で消えていきます。受信コイルが聞き取るのは、この回っている成分です。細い波が信号で、周波数は実際よりはるかに低く描いています。`));
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const X1 = 4 * T1, X2 = 5 * T2, z0 = Math.cos(a);
      const f = (st.f = L.fig(st.g2, { x: [0, X1], y: [Math.min(-0.08, z0 - 0.1), 1.12], aspect: 0.62, maxH: 270, xlabel: T(tx`time after the pulse \(t\) (ms)`, tx`パルス後の時間 \(t\)（ms）`), ylabel: tx`\(M_z\)` }));
      const g = (st.g = L.fig(st.g3, { x: [0, X2], y: [-1.12, 1.12], aspect: 0.62, maxH: 270, xlabel: T(tx`time after the pulse \(t\) (ms)`, tx`パルス後の時間 \(t\)（ms）`), ylabel: tx`\(M_{xy}\)` }));
      f.hline(1, { c: 'muted' }); f.line(L.sample(0, X1, 200, (t) => [t, relax(t, a, T1, T2).z]), { c: 'c1', w: 2.6 }); f.vline(T1, { c: 'muted' }); f.text(T1, Math.min(-0.08, z0 - 0.1), tx`\(T_1\)`, { small: true, dx: 6, dy: -8, anchor: 'start', layer: 'main' });
      const env = (s) => L.sample(0, X2, 200, (t) => [t, s * relax(t, a, T1, T2).xy]); g.line(L.sample(0, X2, 900, (t) => [t, relax(t, a, T1, T2).xy * Math.cos((TAU * TURNS * 2 * t) / T2)]), { c: 'c4', w: 1.1 }); g.line(env(1), { c: 'c2', w: 2.6 }); g.line(env(-1), { c: 'c2', w: 1.2, dash: '4 4' }); g.vline(T2, { c: 'muted' }); g.text(T2, -1.12, tx`\(T_2\)`, { small: true, dx: 6, dy: -8, anchor: 'start', layer: 'main' });
      if (!st.playing) { const lim = (x) => clamp(Math.round(x / 5) * 5, 0, 8000); f.handle(Math.min(st.t, X1), relax(st.t, a, T1, T2).z, { c: 'hl', axis: 'x', bounds: [0, X1, -2, 2], label: T('time', '時間'), onDrag: (x) => ctx.set('t', lim(x)) }); g.handle(Math.min(st.t, X2), relax(st.t, a, T1, T2).xy, { c: 'hl', axis: 'x', bounds: [0, X2, -2, 2], label: T('time', '時間'), onDrag: (x) => ctx.set('t', lim(x)) }); }
      st.paint = () => { const R = relax(st.t, st.a * st.pul, T1, T2); f.clear('over'); g.clear('over'); f.dot(Math.min(st.t, X1), R.z, { c: 'hl', r: 6 }); g.dot(Math.min(st.t, X2), R.xy, { c: 'hl', r: 6 }); };
      if (st.playing) st.paint();
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: tx`\(M_z\)` }, { c: 'c2', label: tx`\(M_{xy}\)` }, { c: 'c4', label: T('signal in the coil', 'コイルの信号') }, { c: 'hl', label: T('now', '現在') }]);
      const R = relax(v.t, a, T1, T2);
      ctx.readout([
        { k: T(tx`radio frequency \(f_0=\bar\gamma B_0\)`, tx`共鳴周波数 \(f_0=\bar\gamma B_0\)`), v: tx`\(${fmt(larmor(v.B), 1)}\ \mathrm{MHz}\)`, tone: 'key' },
        { k: T('surplus of aligned protons, per million', '磁場の向きにそろう陽子の余り（100 万個あたり）'), v: tx`\(${fmt(1e6 * polar(v.B), 1)}\)` },
        { k: tx`\(T_1,\ T_2\)`, v: tx`\(${fmt(T1, 0)},\ ${fmt(T2, 0)}\ \mathrm{ms}\)` },
        { k: tx`\(M_z,\ M_{xy}\)`, v: tx`\(${fmt(R.z, 2)},\ ${fmt(R.xy, 2)}\)` },
      ], v.a > 170 ? T('The pulse has turned the magnetization upside down. Nothing lies across the field, so the coil hears nothing, although the tissue is far from rest. Such inversions are used to prepare the contrast of a later pulse.', 'パルスが磁化を上下逆さまにしました。磁場に垂直な成分がないので、組織は平衡から遠いのに、コイルには何も聞こえません。このような反転は、あとのパルスのコントラストを準備するのに使われます。')
        : v.t > 4 * T2 && R.z < 0.95 ? T('The signal has already died, yet the magnetization along the field is still climbing back. The two processes are different: one loses the common beat, the other gives the energy back to the surroundings.', '信号はもう消えていますが、磁場に沿った磁化はまだ戻る途中です。2 つの過程は別のものです。一方は足並みを失う過程、もう一方はまわりにエネルギーを返す過程です。')
          : T('Only a few protons in a million are out of balance, but a cubic millimeter of water holds about \\(7\\times10^{19}\\) of them, enough for a coil to hear.', '余りは 100 万個のうち数個にすぎませんが、1 立方ミリメートルの水には約 \\(7\\times10^{19}\\) 個の陽子があるので、コイルで聞き取れるだけの信号になります。'));
      if (!st.anim) {
        st.anim = L.animator(st.bar, (dt, t, lab) => {
          if (dt === 0 && !st.playing) { lab.textContent = T('pulse, then relaxation', 'パルス、そして緩和'); return true; }
          if (!st.playing) { st.playing = true; st.u = 0; if (Math.round(st.v.view) === 0 && !st.flat) { ctx.set('view', 1); } else ctx.redraw(); }
          st.u += dt; const P = 1.8; if (st.u < P) { st.pul = st.u / P; st.t = 0; lab.textContent = T('radio pulse on', '電波のパルス'); } else { st.pul = 1; const w = st.u - P; st.t = w < 6 ? (w / 6) * 3 * st.T2 : 3 * st.T2 + ((w - 6) / 5) ** 2 * 3 * st.T1; lab.textContent = `${fmt(st.t, 0)} ms`; }
          st.paint?.(); st.move3?.();
          if (st.t >= 3 * st.T1) { st.playing = false; ctx.redraw(); return false; }
          return true;
        }, { autoplay: false, once: true, duration: 0, playLabel: T('Send a pulse', 'パルスを送る') });
        onPause(st, () => ctx.set('t', Math.round(st.t / 5) * 5));
      }
      const phone = (ctx.host.clientWidth || 900) < 560;
      const cam = view === 0 ? [[-2.95, -4.75, 2.35], [0.02, 0.12, -0.06]] : [[2.1, -5.1, 2.5], [0.12, 0, 0.12]];
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.95 : 0.66, maxH: 620, camera: cam[0], target: cam[1], fov: phone ? 29 : 27,
        label: T('3D cutaway of an MRI scanner, and an enlarged box of tissue with its magnetization. Drag to rotate.', 'MRI スキャナーの 3D 断面模型と、拡大した 1 つの箱の磁化。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; S.backdrop(); const TH = S.THREE; st.scan = buildScanner(S); st.lv = -1;
          st.b0 = S.arrow([0, -1.45, 0.0], [0, 0.5, 0], { c: 'c1', r: 0.014 }); st.scan.add(st.b0);
          const lb = (s, p, to) => S.label(s, p, { small: true, align: 'middle', to });
          st.labS = [lb(T('superconducting coils', '超伝導コイル'), [-1.35, 0.35, 0.62], [-0.56, 0.24, 0.0]), lb(T('shield coil', '遮蔽コイル'), [0.25, -0.6, 1.2], [0, -0.5, 0.825]), lb(T('gradient coil', '傾斜磁場コイル'), [-1.3, -0.45, 0.42], [-0.445, -0.33, 0.08]), lb(T('radio coil', '電波のコイル'), [-0.62, 0.35, 0.95], [-0.26, 0.05, 0.262]), S.label(tx`\(B_0\)`, [0.05, -1.4, 0.02], { small: true })];
          // one voxel: a thin wire cube, the field axis, the transverse plane, the net magnetization and its fan
          const V = (st.vox = new TH.Group()), e = 1.12, c = [[-e, -e, -e], [e, -e, -e], [e, e, -e], [-e, e, -e], [-e, -e, e], [e, -e, e], [e, e, e], [-e, e, e]], ed = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
          V.add(S.lines(ed.map(([i, j]) => [c[i], c[j]]), { c: 'muted', w: 1.4, opacity: 0.95, add: false })); V.add(S.arrow([0, 0, -1.05], [0, 0, 2.35], { c: 'c1', r: 0.014, add: false }));
          V.add(S.disc([0, 0, 0], [0, 0, 1], 1, { c: 'c1', opacity: 0.14, add: false })); V.add(S.polyline(L.seq(97, (i) => [Math.cos((i / 96) * TAU), Math.sin((i / 96) * TAU), 0]), { c: 'c1', w: 1.4, opacity: 0.6, add: false }));
          st.trail = S.polyline([[0, 0, 0], [0, 0, 1]], { c: 'c2', w: 2.6, opacity: 0.95, add: false }); V.add(st.trail);
          st.mxy = S.arrow([0, 0, 0], [1, 0, 0], { c: 'c2', r: 0.02, add: false }); V.add(st.mxy); st.mz = S.arrow([0, 0, 0], [0, 0, 1], { c: 'c1', r: 0.02, add: false }); V.add(st.mz);
          st.fan = L.seq(13, () => { const q = S.arrow([0, 0, 0], [0, 0, 1], { c: 'muted', r: 0.009, add: false, metal: 0.3 }); V.add(q); return q; });
          st.m = S.arrow([0, 0, 0], [0, 0, 1], { c: 'hl', r: 0.042, add: false }); V.add(st.m);
          // the receiver: a loop standing beside the box
          V.add(S.tube(L.seq(72, (i) => [1.42, 0.72 * Math.cos((i / 72) * TAU), 0.72 * Math.sin((i / 72) * TAU)]), { r: 0.03, c: '#c87f45', metal: 0.92, rough: 0.22, closed: true, segments: 160, radial: 14, add: false }));
          S.add(V); st.labV = [S.label(tx`\(B_0\)`, [0.05, 0, 1.36], { small: true }), S.label(tx`\(\mathbf M\)`, [0, 0, 1], { small: true, c: 'hl' }), S.label(T('receiver coil', '受信コイル'), [1.42, 0, 0.95], { small: true, align: 'middle', to: [1.42, 0, 0.72] })];
          st.move3 = () => {
            const { T1: t1, T2: t2, a: al } = st, R3 = relax(st.t, al * st.pul, t1, t2), ph = (t) => (TAU * TURNS * t) / t2, P0 = st.pul < 1 ? st.pul * TAU * 3 : 0, az = P0 + ph(st.t), p = [R3.xy * Math.cos(az), R3.xy * Math.sin(az), R3.z];
            st.m.set([0, 0, 0], p); st.mxy.set([0, 0, 0], [p[0], p[1], 0]); st.mz.set([0, 0, 0], [0, 0, p[2]]); st.labV[1].set([p[0] * 1.08, p[1] * 1.08, p[2] * 1.08 + 0.04]);
            // proton groups: offsets at the quantiles of a Lorentzian, whose mean is exactly exp(-t/T2)
            st.fan.forEach((q, i) => { const d = Math.tan(PI * ((i + 0.5) / 13 - 0.5)) * (st.t / t2), s = Math.sin(al * st.pul) * Math.exp(-st.t / t1), an = az + d; q.set([0, 0, 0], [0.96 * s * Math.cos(an), 0.96 * s * Math.sin(an), 0.96 * R3.z]); });
            const pts = st.pul < 1 ? L.seq(121, (i) => { const u = (i / 120) * st.pul, q = al * u; return [Math.sin(q) * Math.cos(u * TAU * 3), Math.sin(q) * Math.sin(u * TAU * 3), Math.cos(q)]; }) : L.seq(361, (i) => { const t = Math.min(st.t, 5 * t2) * (i / 360), q = relax(t, al, t1, t2); return [q.xy * Math.cos(ph(t)), q.xy * Math.sin(ph(t)), q.z]; }).concat(st.t > 5 * t2 ? [[0, 0, R3.z]] : []);
            st.trail.update(pts); S.invalidate();
          };
        },
        update(S) {
          const w = Math.round(st.v.view); if (st.lv !== w) { st.lv = w; st.scan.visible = w === 0; st.vox.visible = w === 1; for (const l of st.labS) l.show(w === 0); for (const l of st.labV) l.show(w === 1); S.look(cam[0], cam[1], true); }
          st.move3();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren(); const q = relax(v.t, a, T1, T2), f2 = L.fig(st.v3, { x: [-1.3, 1.6], y: [Math.min(-0.3, z0 - 0.2), 1.35], equal: true, axes: false, grid: false, maxH: 380 });
          f2.arrow([0, -0.2], [0, 1.28], { c: 'muted', w: 1.6 }); f2.text(0, 1.28, tx`\(B_0\)`, { small: true, dx: 12 }); f2.seg([-1.2, 0], [1.4, 0], { c: 'muted', w: 1.2 });
          f2.line(L.sample(0, v.t, 200, (t) => { const r = relax(t, a, T1, T2); return [r.xy, r.z]; }), { c: 'c2', w: 1.6, dash: '4 4' }); f2.arrow([0, 0], [0, q.z], { c: 'c1', w: 2.4 }); f2.arrow([0, 0], [q.xy, 0], { c: 'c2', w: 2.4 }); f2.arrow([0, 0], [q.xy, q.z], { c: 'hl', w: 4 }); f2.text(q.xy, q.z, tx`\(\mathbf M\)`, { small: true, dx: 14 });
        },
      });
    },
  };

  /* ================= 2. a slab chosen by frequency, a picture read line by line (3D) ================= */
  const N2 = 128, FOV = 240, SIG2 = table(1.5, 4000, 90, 0);
  // image points: u from the patient's right to left, v toward the face (mm)
  function slice(z, dz, fine) {
    const n = N2, h = FOV / n, zs = dz > 6 && fine ? [z - dz / 3, z, z + dz / 3] : [z], ss = fine ? 2 : 1, o = new Float32Array(n * n);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let a = 0; for (const zz of zs) for (let q = 0; q < ss; q++) for (let p = 0; p < ss; p++) a += SIG2[HEAD.tissue((i + (p + 0.5) / ss) * h - FOV / 2, (j + (q + 0.5) / ss) * h - FOV / 2 + 5, zz)]; o[j * n + i] = a / (zs.length * ss * ss); }
    return o;
  }
  D['mri-gradients'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx; st.v = v;
      if (!st.frame || !st.frame.isConnected) setup(ctx, st, false);
      const flat = st.flat || flatQ(), S0 = slab(v.z, v.G, v.bw), ord = order(N2, Math.round(v.ord)); st.S0 = S0; st.ord = ord;
      L.setText(st.cap1, flat ? T('The slope is the resonance frequency along the body while the gradient is on; the band is the range of frequencies in the radio pulse. Only protons where the two meet are tipped.', '斜めの線は、傾斜磁場をかけている間の、体に沿った共鳴周波数です。帯は電波のパルスに含まれる周波数の範囲です。2 つが重なる所の陽子だけが倒れます。')
        : T(tx`A test head on its back in the lower half of a receiver coil, cut at the chosen slab. On the wall behind it, the slope is the resonance frequency along the body while the gradient is on, and the gold band is the range of frequencies in the radio pulse. Only the protons where the two meet are tipped. Drag the gold ball along the body. The cut face shows the picture read so far.`, tx`受信コイルの下半分にあお向けに寝た試験用の頭部を、選んだ断面で切っています。後ろの壁の斜めの線は、傾斜磁場をかけている間の、体に沿った共鳴周波数で、金色の帯は電波のパルスに含まれる周波数の範囲です。2 つが重なる所の陽子だけが倒れます。金色の球を体に沿ってドラッグしてください。切り口には、そこまでに読み取った画像が現れます。`));
      L.setText(st.cap2, T(tx`k-space, the raw data: brightness is the strength of each spatial frequency on a logarithmic scale. Each radio pulse lets the pen read one horizontal line. Lines not yet read are dark.`, tx`生のデータである k 空間です。明るさは、それぞれの空間周波数の強さを対数で表します。電波のパルス 1 回ごとに、ペンが横の線を 1 本読み取ります。まだ読んでいない線は暗くしています。`));
      L.setText(st.cap3, T('The picture computed from the lines read so far, seen from the feet: the patient’s right is on the left.', 'そこまでに読んだ線から計算した画像を足側から見ています。患者の右が画像の左側です。'));
      const build = (fine) => { st.img = slice(v.z, S0.dz, fine); st.K = kspace(st.img, N2); let m = 0; for (let i = 0; i < N2 * N2; i++) m = Math.max(m, Math.hypot(st.K.re[i], st.K.im[i])); st.km = Math.log(1 + 3000); st.k0 = m; st.top = st.img.reduce((a, x) => Math.max(a, x), 1e-6); };
      const key = [v.z, v.G, v.bw].join();
      if (st.key !== key) { const first = !st.key; st.key = key; st.playing = false; clearTimeout(st.tm); build(first); if (!first) st.tm = setTimeout(() => { if (st.frame.isConnected && !st.playing) { build(true); st.show(st.n); st.move3?.(); } }, 180); }
      if (!st.playing) st.n = Math.round(v.n);
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const f = L.fig(st.g2, { x: [-64, 64], y: [-64, 64], equal: true, axes: false, grid: false, maxH: 330 });
      const g = L.fig(st.g3, { x: [-120, 120], y: [-120, 120], equal: true, axes: false, grid: false, maxH: 330 });
      st.show = (n) => {
        const got = new Uint8Array(N2), use = st.ord.slice(0, n), K = st.K; for (const l of use) got[(l + N2) % N2] = 1; st.pic = fromLines(K, use); const P = st.pic, top = (st.lim = got[0] || !n ? st.top : P.reduce((a, x) => Math.max(a, x), 1e-6));
        f.raster((x, y) => { const i = clamp(Math.floor(x + 64), 0, 127) - 64, j = clamp(Math.floor(y + 64), 0, 127) - 64, a = (i + N2) % N2, b = (-j + N2) % N2, k = b * N2 + a, q = Math.log(1 + (3000 * Math.hypot(K.re[k], K.im[k])) / st.k0) / st.km, w = 255 * q; return got[b] ? [w, w, w] : [18 + 0.12 * w, 22 + 0.12 * w, 34 + 0.14 * w]; }, { res: 2, refine: false });
        g.raster((x, y) => { const a = clamp((x + 120) / 240 * N2 - 0.5, 0, N2 - 1.001), b = clamp((120 - y) / 240 * N2 - 0.5, 0, N2 - 1.001), i = a | 0, j = b | 0, s = a - i, t = b - j, k = j * N2 + i, q = 255 * clamp(((P[k] * (1 - s) + P[k + 1] * s) * (1 - t) + (P[k + N2] * (1 - s) + P[k + N2 + 1] * s) * t) / top, 0, 1); return [q, q, q]; }, { res: 2, refine: false });
        f.clear('over'); f.text(60, -60, tx`\(k_x\)`, { anchor: 'end', c: 'ink' }); f.text(-60, 54, tx`\(k_y\)`, { anchor: 'start', c: 'ink' }); if (n > 0 && n < N2) { const y = -((st.ord[n - 1] + N2) % N2 > N2 / 2 ? (st.ord[n - 1] + N2) % N2 - N2 : (st.ord[n - 1] + N2) % N2) + 0.5; f.seg([-64, y], [64, y], { c: 'hl', w: 2, layer: 'over' }); f.dot(63, y, { c: 'hl', r: 5 }); }
        g.clear('over'); g.text(-114, 106, T('R', '右'), { small: true, anchor: 'start', c: 'hl' }); g.text(114, 106, T('L', '左'), { small: true, anchor: 'end', c: 'hl' });
      };
      st.show(st.n);
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('resonance frequency along the body', '体に沿った共鳴周波数') }, { c: 'hl', kind: 'fill', label: T('radio pulse; the line being read', '電波のパルス、読み取り中の線') }]);
      ctx.readout([
        { k: T(tx`offset of the radio pulse \(\Delta f=\bar\gamma G z\)`, tx`電波のパルスの周波数のずれ \(\Delta f=\bar\gamma G z\)`), v: tx`\(${fmt(S0.df, 1)}\ \mathrm{kHz}\)` },
        { k: T(tx`slab thickness \(\Delta z=\mathrm{BW}/\bar\gamma G\)`, tx`断面の厚さ \(\Delta z=\mathrm{BW}/\bar\gamma G\)`), v: tx`\(${fmt(S0.dz, 1)}\ \mathrm{mm}\)`, tone: 'key' },
        { k: T(tx`lines read, time at \(T_R=500\) ms`, tx`読んだ線の数、\(T_R=500\) ms での時間`), v: tx`\(${v.n},\ ${fmt(v.n * 0.5, 0)}\ \mathrm{s}\)` },
        { k: T(tx`size of a picture element \(\mathrm{FOV}/N\)`, tx`1 画素の大きさ \(\mathrm{FOV}/N\)`), v: tx`\(${fmt(FOV / N2, 2)}\ \mathrm{mm}\)` },
      ], v.n >= N2 ? T('All 128 lines are in. No line is a strip of the picture: every line touches every point of it.', '128 本の線がすべてそろいました。どの線も画像の帯ではなく、1 本 1 本が画像のすべての点に関わっています。')
        : Math.round(v.ord) === 1 ? T('Only the outer lines have been read: the picture is a drawing of edges, with hardly any light and shade. It is shown brighter than it is.', '外側の線だけを読んだ状態です。画像は輪郭の線画のようになり、明暗はほとんどありません。実際より明るくして表示しています。')
          : T('The lines near the center carry the broad light and shade; the outer ones sharpen the edges. Ripples beside strong edges are the mark of missing high frequencies.', '中央付近の線は大まかな明暗を担い、外側の線は輪郭を鋭くします。はっきりした縁のそばのさざ波は、高い周波数が欠けているしるしです。'));
      if (!st.anim) {
        st.anim = L.animator(st.bar, (dt, t, lab) => {
          if (dt === 0 && !st.playing) { lab.textContent = T('one line for each radio pulse', '電波のパルス 1 回で 1 本'); return true; }
          if (!st.playing) { st.playing = true; st.nf = 0; }
          st.nf = Math.min(N2, st.nf + dt * (st.nf < 16 ? 5 : 22)); const n = Math.floor(st.nf); if (n !== st.n) { st.n = n; st.show(n); st.paintFace?.(); }
          lab.textContent = T(`line ${n} of ${N2}`, `${N2} 本のうち ${n} 本`);
          if (n >= N2) { st.playing = false; ctx.set('n', N2); return false; }
          return true;
        }, { autoplay: false, once: true, duration: 0, playLabel: T('Read the lines', '線を読み取る') });
        onPause(st, () => ctx.set('n', Math.max(1, st.n)));
      }
      const phone = (ctx.host.clientWidth || 900) < 560, WY = 1.75, KF = 1 / 120;   // wall position; units per kHz
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.9 : 0.6, maxH: 600, camera: phone ? [3.7, -4.3, 2.4] : [3.0, -4.1, 2.1], target: [0.02, 0.42, -0.17], fov: phone ? 38 : 35,
        label: T('3D head cut at a slab chosen by frequency, with the frequency slope on the wall behind. Drag to rotate; drag the gold ball to move the slab.', '周波数で選んだ断面で切った頭部の 3D 模型と、後ろの壁の周波数の傾き。ドラッグで回転でき、金色の球をドラッグすると断面が動きます。'),
        init(S) {
          st.flat = false; S.backdrop(); const TH = S.THREE;   // 1 unit = 100 mm; x along the body toward the crown, z toward the face
          st.pl = new TH.Plane(new TH.Vector3(-1, 0, 0), 0); const grp = new TH.ClippingGroup(); grp.clippingPlanes = [st.pl]; grp.clipShadows = true;
          const head = new TH.Mesh(headGeo(TH, 0.01), S.mat('#dcb69c', { rough: 0.52, coat: 0.12, coatRough: 0.5 })); head.castShadow = head.receiveShadow = true; head.matrixAutoUpdate = false; head.matrix.set(0, 0, 1, 0, -1, 0, 0, 0, 0, -1, 0, 0.05, 0, 0, 0, 1); grp.add(head); S.add(grp);
          // lower half of a birdcage head coil on its cradle
          const cop = S.mat('#c87f45', { metal: 0.92, rough: 0.24 }), shellM = S.mat('#e6e8e9', { rough: 0.4, coat: 0.5 }), RC = 1.36;
          const arcG = (r0, r1, d) => { const s = new TH.Shape(), n = 150; for (let i = 0; i <= n; i++) { const a = PI + 0.3 + ((PI - 0.6) * i) / n; s[i ? 'lineTo' : 'moveTo'](r1 * Math.cos(a), r1 * Math.sin(a)); } for (let i = n; i >= 0; i--) { const a = PI + 0.3 + ((PI - 0.6) * i) / n; s.lineTo(r0 * Math.cos(a), r0 * Math.sin(a)); } return new TH.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 4 }).rotateX(PI / 2).rotateZ(-PI / 2); };
          const put = (g, m, x) => { const q = new TH.Mesh(g, m); q.position.x = x; q.castShadow = q.receiveShadow = true; S.add(q); return q; };
          put(arcG(RC + 0.03, RC + 0.1, 2.3), shellM, 0.0); { const bb = new TH.Box3().setFromObject(S.scene.children[S.scene.children.length - 1]); const w = (bb.max.x + bb.min.x) / 2; S.scene.children[S.scene.children.length - 1].position.x = -w; st.off = -w; }
          for (const x of [-0.98, 0.98]) { const q = put(arcG(RC - 0.005, RC + 0.028, 0.14), cop, 0); const bb = new TH.Box3().setFromObject(q); q.position.x = x - (bb.max.x + bb.min.x) / 2; }
          for (let i = 0; i < 7; i++) { const a = PI + 0.3 + ((PI - 0.6) * (i + 0.5)) / 7, q = new TH.Mesh(new TH.BoxGeometry(1.9, 0.13, 0.02), cop); q.position.set(0, RC * Math.cos(a), RC * Math.sin(a)); q.rotation.x = a - PI / 2; q.receiveShadow = true; S.add(q); }
          S.box([2.5, 1.7, 0.16], [0, 0, -1.55], { c: '#3a4046', rough: 0.5 }); S.box([1.0, 0.92, 0.26], [0.0, 0, -1.142], { c: '#3a4046', rough: 0.8, coat: 0 });   // base, head pad
          // the wall with the frequency slope
          const wall = S.box([3.1, 0.05, 2.7], [-0.05, WY + 0.03, 0.1], { c: 'plate', rough: 0.9, coat: 0 }); wall.castShadow = false;
          const gr = []; for (let x = -1.5; x <= 1.41; x += 0.5) gr.push([[x, WY, -1.15], [x, WY, 1.4]]); for (let k = -125; k <= 125; k += 25) gr.push([[-1.55, WY, 0.1 + k * KF], [1.45, WY, 0.1 + k * KF]]); S.lines(gr, { c: 'grid', w: 1, opacity: 0.9 });
          S.lines([[[-1.55, WY - 0.004, 0.1], [1.45, WY - 0.004, 0.1]]], { c: 'muted', w: 1.4, opacity: 0.8 });
          st.ramp = S.tube([[0, WY - 0.02, 0], [1, WY - 0.02, 0]], { r: 0.018, c: 'c1' }); st.band = S.box([3.0, 0.012, 1], [-0.05, WY - 0.008, 0], { c: 'hl', opacity: 0.55 });
          st.sheet = S.box([1, 0.01, 2.62], [0, WY - 0.012, 0.1], { c: 'hl', opacity: 0.28 }); st.edge = S.lines([], { c: 'hl', w: 2.2, opacity: 0.95 });
          // the cut face
          const cv = document.createElement('canvas'); cv.width = cv.height = 256; const tex = new TH.CanvasTexture(cv); tex.colorSpace = TH.SRGBColorSpace; tex.anisotropy = 8;
          const pg = new TH.BufferGeometry(); pg.setAttribute('position', new TH.Float32BufferAttribute([0, 1.2, -1.2, 0, -1.2, -1.2, 0, -1.2, 1.2, 0, 1.2, 1.2], 3)); pg.setAttribute('uv', new TH.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); pg.setIndex([0, 2, 1, 0, 3, 2]); pg.computeVertexNormals();
          st.face = new TH.Mesh(pg, new TH.MeshBasicMaterial({ map: tex, alphaTest: 0.5, side: TH.DoubleSide })); S.add(st.face);
          st.paintFace = () => {
            const n = 256, h = FOV / n, z = st.v.z, c = cv.getContext('2d'), im = c.createImageData(n, n), P = st.pic; if (st.mz !== z) { st.mz = z; st.mask = new Uint8Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) st.mask[j * n + i] = HEAD.skin((i + 0.5) * h - 120, (j + 0.5) * h - 115, z) < 0 ? 1 : 0; }
            for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = clamp((i + 0.5) / 2 - 0.5, 0, 126.99), b = clamp((j + 0.5) / 2 - 0.5, 0, 126.99), p = a | 0, q = b | 0, s = a - p, t = b - q, k = q * N2 + p, w = 255 * clamp(((P[k] * (1 - s) + P[k + 1] * s) * (1 - t) + (P[k + N2] * (1 - s) + P[k + N2 + 1] * s) * t) / st.lim, 0, 1), o = 4 * (j * n + i); im.data[o] = im.data[o + 1] = im.data[o + 2] = w; im.data[o + 3] = st.mask[j * n + i] ? 255 : 0; }
            c.putImageData(im, 0, 0); tex.needsUpdate = true; S.invalidate();
          };
          st.h = S.handle([0, 0, 0], { c: 'hl', r: 0.07, plane: [[0, -1, 0.3], [0, 0, 1.42]], onDrag: (p) => { const z = clamp(Math.round(p.x * 100), -60, 85); st.playing = false; st.anim?.pause(); st.ctx.set('z', z); return [z / 100, 0, 1.42]; } });
          S.label(T('frequency', '周波数'), [1.0, WY, 1.5], { small: true }); st.lr = S.label(T('radio pulse', '電波のパルス'), [1.45, WY, 0], { small: true }); st.ls = S.label(T('slab', '断面'), [0, 0, 1.6], { small: true, align: 'middle' });
          st.move3 = () => {
            const { z, G, bw } = st.v, x = z / 100, sl = GBAR * G * 0.1 * KF, y0 = 0.1 + st.S0.df * KF, th = Math.max(0.016, st.S0.dz / 100), xa = Math.max(-1.5, -1.25 / sl), xb = Math.min(1.42, 1.25 / sl);
            st.pl.constant = x; st.face.position.x = x + 0.002; st.h.at([x, 0, 1.42]); st.ls.set([x, 0, 1.58]);
            st.ramp.update([[xa, WY - 0.02, 0.1 + xa * sl], [xb, WY - 0.02, 0.1 + xb * sl]]); st.band.scale.z = Math.max(0.014, bw * KF); st.band.position.z = y0; st.lr.set([1.42, WY - 0.05, y0 - 0.05]);
            st.sheet.scale.x = th; st.sheet.position.x = x; const e = th / 2; st.edge.update([[[x - e, WY - 0.02, y0], [x - e, WY - 0.02, -1.2]], [[x + e, WY - 0.02, y0], [x + e, WY - 0.02, -1.2]], [[x, 0, 1.42], [x, 1.1, 1.42]], [[x, 1.1, 1.42], [x, WY - 0.02, 1.38]]]);
            st.paintFace();
          };
        },
        update() { st.move3(); },
        fallback() {
          st.flat = true; st.v3.replaceChildren(); const m = 180, f2 = L.fig(st.v3, { x: [-100, 100], y: [-m, m], aspect: 0.5, maxH: 340, xlabel: T(tx`position along the body \(z\) (mm)`, tx`体に沿った位置 \(z\)（mm）`), ylabel: 'kHz' });
          f2.rect(-100, S0.df - v.bw / 2, 200, Math.max(3, v.bw), { c: 'hl', fill: 'hl', fo: 0.5, nostroke: true }); f2.line([[-100, -GBAR * v.G * 0.1], [100, GBAR * v.G * 0.1]], { c: 'c1', w: 2.6 }); f2.rect(v.z - S0.dz / 2, -m, S0.dz, 2 * m, { c: 'hl', fill: 'hl', fo: 0.2, nostroke: true });
          f2.handle(v.z, S0.df, { c: 'hl', axis: 'x', bounds: [-60, 85, -m, m], label: T('slab', '断面'), onDrag: (x) => ctx.set('z', Math.round(x)) });
        },
      });
    },
  };

  /* ================= 3. contrast from two timings (3D) ================= */
  const PRE = [['T1', 500, 14, 0], ['T2', 4000, 90, 0], [T('Proton density', 'プロトン密度'), 4000, 14, 0], ['FLAIR', 9000, 114, 2500]];
  const SHOW = [['wm', T('white matter', '白質'), 'c4'], ['gm', T('gray matter', '灰白質'), 'c3'], ['csf', T('CSF', '髄液'), 'c1'], ['lesion', T('edema', '浮腫'), 'c2']];
  D['mri-contrast'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx; st.v = v;
      if (!st.frame || !st.frame.isConnected) {
        setup(ctx, st, false); st.bar.className = 'lab-anim';
        for (const [name, TR, TE, TI] of PRE) { const b = L.h('button', 'lab-play', st.bar, name); b.type = 'button'; b.addEventListener('click', () => { ctx.set('TR', TR, true); ctx.set('TI', TI, true); ctx.set('TE', TE); }); }
        L.setText(st.cap1, st.flat || flatQ() ? T('The slice at the height chosen by the cut control, as the two timings paint it.', '切断面の高さで選んだ断面を、2 つの時間設定による明るさで描いています。')
          : T(tx`A head with a block lifted out, painted by the signal equation: every tissue gets the brightness that its own \(T_1\), \(T_2\) and proton density give at the timings chosen below. Drag the gold ball up and down and the orange ball sideways to move the cuts. The model is simplified; a patch of edema, tissue swollen with water, sits in the white matter of the left frontal lobe.`, tx`ひとかたまりを取り除いた頭部を、信号の式で塗っています。どの組織も、それぞれの \(T_1\)、\(T_2\)、プロトン密度と、下で選んだ時間から決まる明るさになります。金色の球を上下に、オレンジ色の球を横にドラッグすると切り口が動きます。モデルは簡略化したもので、左の前頭葉の白質に浮腫（水を含んで腫れた組織）が 1 か所あります。`));
      }
      const inv = v.TI > 0, TR = v.TR, TE = Math.min(v.TE, 200), TI = Math.min(v.TI, TR), B = Math.round(v.B) ? 3 : 1.5, tab = table(B, TR, TE, TI); st.tab = tab;
      L.setText(st.cap2, inv ? T(tx`After an inversion pulse every \(M_z\) starts below zero and climbs through it at its own time. The reading is taken at \(T_I\); choose it so that CSF is just passing zero. Drag the gold point.`, tx`反転パルスのあと、どの \(M_z\) も 0 より下から始まり、それぞれの時刻に 0 を通ります。読み取りは \(T_I\) に行い、髄液がちょうど 0 を通る時を選びます。金色の点をドラッグしてください。`)
        : T(tx`Recovery along the field between pulses. The next pulse comes at \(T_R\): with a short \(T_R\) the slow tissues have not recovered and come out dark. Drag the gold point.`, tx`パルスとパルスの間の、磁場に沿った回復です。次のパルスは \(T_R\) に来ます。\(T_R\) が短いと、回復の遅い組織は戻りきらず、暗く写ります。金色の点をドラッグしてください。`));
      L.setText(st.cap3, T(tx`Decay after the pulse, starting from what each tissue had recovered. The echo is read at \(T_E\): with a long \(T_E\) only tissues with a long \(T_2\) are still bright. Drag the gold point.`, tx`パルス後の減衰で、それぞれの組織が回復していた値から始まります。エコーは \(T_E\) で読み取ります。\(T_E\) が長いと、\(T_2\) の長い組織だけがまだ明るく残ります。金色の点をドラッグしてください。`));
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const xm = inv ? 5000 : 6000, f = L.fig(st.g2, { x: [0, xm], y: [inv ? -1.05 : 0, 1.08], aspect: 0.7, maxH: 300, ticksX: (inv ? [0, 1000, 2000, 3000, 4000] : [0, 1000, 2000, 3000, 4000, 5000]).map((x) => [x, String(x)]), xlabel: T('time (ms)', '時間（ms）'), ylabel: tx`\(\rho M_z\)` }), g = L.fig(st.g3, { x: [0, 200], y: [0, inv ? 0.8 : 1.02], aspect: 0.7, maxH: 300, ticksX: [0, 50, 100, 150].map((x) => [x, String(x)]), xlabel: T(tx`echo time \(T_E\) (ms)`, tx`エコー時間 \(T_E\)（ms）`), ylabel: T('signal', '信号') });
      for (const [k, , c] of SHOW) { const t1 = T1f[k](B); f.line(L.sample(0, inv ? Math.min(xm, TR) : xm, 240, (t) => [t, PD[k] * mzTR(t, TR, t1, inv)]), { c, w: 2.4 }); g.line(L.sample(0, 200, 120, (t) => [t, signal(k, B, TR, t, TI)]), { c, w: 2.4 }); }
      const tm = inv ? TI : TR; f.vline(Math.min(tm, xm), { c: 'hl', dash: false, w: 2 }); g.vline(TE, { c: 'hl', dash: false, w: 2 });
      f.handle(Math.min(tm, xm), inv ? -0.9 : 0.08, { c: 'hl', axis: 'x', bounds: [100, xm, -2, 2], label: inv ? T('inversion time', '反転時間') : T('repetition time', '繰り返し時間'), onDrag: (x) => ctx.set(inv ? 'TI' : 'TR', Math.round(x / 50) * 50) });
      g.handle(TE, 0.06, { c: 'hl', axis: 'x', bounds: [5, 200, 0, 1], label: T('echo time', 'エコー時間'), onDrag: (x) => ctx.set('TE', Math.round(x)) });
      f.text(Math.min(tm, xm), inv ? -0.9 : 0.08, inv ? tx`\(T_I\)` : tx`\(T_R\)`, { small: true, dx: tm > 0.8 * xm ? -14 : 14, anchor: tm > 0.8 * xm ? 'end' : 'start', dy: 4 }); g.text(TE, 0.06, tx`\(T_E\)`, { small: true, dx: TE > 160 ? -14 : 14, anchor: TE > 160 ? 'end' : 'start', dy: 4 });
      st.leg.replaceChildren(); L.legend(st.leg, SHOW.map(([, label, c]) => ({ c, label })));
      const br = (k) => tab[TM[k]], W = br('wm'), Gm = br('gm'), C = br('csf'), Le = br('lesion');
      ctx.readout([...SHOW.map(([k, label]) => ({ k: label, v: tx`\(${fmt(br(k), 2)}\)`, tone: k === 'lesion' ? 'key' : undefined })), { k: T(tx`edema against white matter`, tx`浮腫と白質の比`), v: tx`\(${fmt(Le / Math.max(W, 1e-6), 2)}\)` }],
        inv ? (C < 0.08 ? T('CSF is read just as it passes zero, so it vanishes while the edema stays bright. That is the point of FLAIR: a bright patch beside a ventricle is no longer lost in the glare of the fluid.', '髄液をちょうど 0 を通る瞬間に読むので、髄液は消え、浮腫は明るいまま残ります。これが FLAIR のねらいです。脳室のそばの明るい部分が、液体のまぶしさに埋もれなくなります。') : T(tx`The reading misses the moment when CSF passes zero. Move \(T_I\) until its brightness is least.`, tx`髄液が 0 を通る瞬間を外しています。髄液が最も暗くなるまで \(T_I\) を動かしてください。`))
          : TR < 1200 && TE < 35 ? T(tx`\(T_1\)-weighted: fat is brightest, white matter is brighter than gray matter and CSF is dark. Tissues that recover quickly win.`, tx`\(T_1\) 強調画像です。脂肪が最も明るく、白質は灰白質より明るく、髄液は暗くなります。速く回復する組織が明るくなります。`)
            : TR > 2000 && TE > 60 ? T(tx`\(T_2\)-weighted: water is bright. CSF outshines everything, gray matter is brighter than white matter and the edema stands out.`, tx`\(T_2\) 強調画像です。水が明るく写ります。髄液が最も明るく、灰白質は白質より明るく、浮腫がはっきり見えます。`)
              : TR > 2000 && TE < 35 ? T('Density-weighted: both clocks are kept out of the picture, and what is left is mostly how many protons each tissue holds. CSF, slowest to recover, is still held back a little.', 'プロトン密度強調画像です。2 つの時間の影響を抑えたので、残るのは主に各組織の陽子の数です。最も回復の遅い髄液は、まだ少し抑えられています。')
                : T('A mixture: both relaxation times shape the picture at once, often in opposite directions, and tissues can end up equally bright.', '混ざった状態です。2 つの緩和時間が同時に、しばしば逆向きに働き、違う組織が同じ明るさになることもあります。'));
      const PX = 0.6, lab = (x, y, z) => (HEAD.skin(x, y, z) > 0 ? 255 : HEAD.tissue(x, y, z));
      st.plane ??= (id, key, n, m, fn) => { st.pc ??= {}; const c = st.pc[id]; if (c && c.key === key) return c; const a = new Uint8Array(n * m); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) a[j * n + i] = lab(...fn(i, j)); return (st.pc[id] = { key, a, n, m }); };
      const phone = (ctx.host.clientWidth || 900) < 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 1.05 : 0.72, maxH: 640, camera: [2.9, -3.9, 2.5], target: [0.08, 0.02, -0.16], fov: phone ? 36 : 33,
        label: T('3D head with a block cut away, its cut faces painted with the MRI signal. Drag to rotate; drag the gold and orange balls to move the cuts.', '一部を切り取った頭部の 3D 模型で、切り口に MRI の信号を描いています。ドラッグで回転でき、金色とオレンジ色の球をドラッグすると切り口が動きます。'),
        init(S) {
          st.flat = false; st.cutOnce = false; S.backdrop(); const TH = S.THREE, K = 0.01;   // 1 unit = 100 mm
          st.pA = new TH.Plane(new TH.Vector3(-1, 0, 0), 0); st.pB = new TH.Plane(new TH.Vector3(0, 0, -1), 0);
          const grp = new TH.ClippingGroup(); grp.clippingPlanes = [st.pA, st.pB]; grp.clipIntersection = true; grp.clipShadows = true;
          const head = new TH.Mesh(headGeo(TH, K), S.mat('#dcb69c', { rough: 0.52, coat: 0.12, coatRough: 0.5 })); head.castShadow = head.receiveShadow = true; grp.add(head); S.add(grp);
          S.box([1.5, 1.5, 0.08], [0, 0.32, -1.478], { c: '#4a5058', metal: 0.4, rough: 0.45 });
          const mk = () => { const cv = document.createElement('canvas'); cv.width = cv.height = 4; const t = new TH.CanvasTexture(cv); t.colorSpace = TH.SRGBColorSpace; t.anisotropy = 8; const m = new TH.Mesh(new TH.BufferGeometry(), new TH.MeshBasicMaterial({ map: t, alphaTest: 0.5, side: TH.DoubleSide })); S.add(m); return { cv, t, m }; };
          st.fa = mk(); st.fs = mk();
          st.fill = (F, P) => { const { n, m, a } = P; if (F.cv.width !== n || F.cv.height !== m) { F.cv.width = n; F.cv.height = m; F.t.dispose(); } const c = F.cv.getContext('2d'), im = c.createImageData(n, m), d = im.data, s = (i, j) => { const q = a[clamp(j, 0, m - 1) * n + clamp(i, 0, n - 1)]; return q === 255 ? 0 : st.tab[q]; };
            for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const o = 4 * (j * n + i), g2 = 255 * clamp(0.02 + 0.98 * (0.4 * s(i, j) + 0.15 * (s(i - 1, j) + s(i + 1, j) + s(i, j - 1) + s(i, j + 1))), 0, 1); d[o] = d[o + 1] = d[o + 2] = g2; d[o + 3] = a[j * n + i] === 255 ? 0 : 255; } c.putImageData(im, 0, 0); F.t.needsUpdate = true; };
          st.quad = (F, a, b, c, d) => { const q = new TH.BufferGeometry(); q.setAttribute('position', new TH.Float32BufferAttribute([...a, ...b, ...c, ...d], 3)); q.setAttribute('uv', new TH.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); q.setIndex([0, 1, 2, 0, 2, 3]); q.computeVertexNormals(); F.m.geometry.dispose(); F.m.geometry = q; };
          st.faces = (step) => {
            const z = st.v.z, x = st.v.x, e = 0.0015, nA = Math.max(2, Math.round((100 - x) / step)), mA = Math.round(240 / step), top = 108, mS = Math.max(2, Math.round((top - z) / step));
            st.fa.m.visible = x < 82; st.fs.m.visible = z < 104 && x > -82 && x < 82;
            if (st.fa.m.visible) { st.fill(st.fa, st.plane('fa', `${z},${x},${step}`, nA, mA, (i, j) => [x + (i + 0.5) * step, 122 - (j + 0.5) * step, z])); const y1 = 122, y0 = 122 - mA * step, xr = x + nA * step; st.quad(st.fa, [x * K, y0 * K, z * K + e], [xr * K, y0 * K, z * K + e], [xr * K, y1 * K, z * K + e], [x * K, y1 * K, z * K + e]); }
            if (st.fs.m.visible) { st.fill(st.fs, st.plane('fs', `${z},${x},${step}`, mA, mS, (i, j) => [x, -118 + (i + 0.5) * step, top - (j + 0.5) * step])); const zb = top - mS * step, yr = -118 + mA * step; st.quad(st.fs, [x * K + e, -1.18, zb * K], [x * K + e, yr * K, zb * K], [x * K + e, yr * K, top * K], [x * K + e, -1.18, top * K]); }
            S.invalidate();
          };
          st.hzp = () => [1.2, 0.86, st.v.z * K]; st.hxp = () => [st.v.x * K, -0.55, 1.16];
          st.hz = S.handle([0, 0, 0], { c: 'hl', r: 0.06, plane: [[0.6, -0.8, 0], [1.2, 0.86, 0]], onDrag: (p) => { st.ctx.set('z', clamp(Math.round(p.z / K), -60, 96)); return st.hzp(); } });
          st.hx = S.handle([0, 0, 0], { c: 'c2', r: 0.06, plane: [[0, -1, 0.15], [0, -0.55, 1.16]], onDrag: (p) => { st.ctx.set('x', clamp(Math.round(p.x / K), -80, 80)); return st.hxp(); } });
          st.lz = S.label(T('slice', '断面'), [1.27, 0.92, 0], { small: true }); st.lx = S.label(T('second cut', 'もう一方の切り口'), [0, -0.55, 1.25], { small: true, align: 'middle' });
          S.polyline([[1.2, 0.86, -0.6], [1.2, 0.86, 0.96]], { c: 'hl', w: 1.6 }); S.polyline([[-0.8, -0.55, 1.16], [0.8, -0.55, 1.16]], { c: 'c2', w: 1.6 });
        },
        update(S) {
          const z = st.v.z * 0.01, x = st.v.x * 0.01, cut = `${z},${x}`, moved = st.cutOnce && st.cut !== cut; st.pA.constant = x; st.pB.constant = z; st.cut = cut; clearTimeout(st.tm);
          st.faces(moved ? 1.7 : PX); if (moved) st.tm = setTimeout(() => { if (st.v3.isConnected) st.faces(PX); }, 160); st.cutOnce = true;
          st.hz.at(st.hzp()); st.hx.at(st.hxp()); st.lz.set([1.27, 0.92, z]); st.lx.set([x, -0.55, 1.25]); S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren(); const f2 = L.fig(st.v3, { x: [-105, 105], y: [-122, 118], equal: true, axes: false, grid: false, maxH: 460 }), n = 210, P = st.plane('q', `${v.z}`, n, 240, (i, j) => [i - 104.5, j - 117.5, v.z]);
          f2.raster((x2, y2) => { const q = P.a[clamp(Math.floor(118 - y2), 0, 239) * n + clamp(Math.floor(x2 + 105), 0, n - 1)], c = q === 255 ? 0 : 255 * tab[q]; return [c, c, c]; }, { res: 2, refine: false });
        },
      });
    },
  };
})();
