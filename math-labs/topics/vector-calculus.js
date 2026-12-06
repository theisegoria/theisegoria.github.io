'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  // numbers for TeX: fixed decimals, no exponent, no negative zero
  const fmt = (x, d = 3) => { if (!Number.isFinite(x)) return '\\infty'; const a = Number(x.toFixed(d)); return a === 0 ? '0' : (a < 0 ? '-' : '') + String(Math.abs(a)); };

  /* ---------------- models (no DOM) ----------------
   * Five plane fields F = (P, Q) with their exact Jacobians; div F = P_x + Q_y, curl F = Q_x - P_y (the scalar curl).
   *   0 swirling source g (x - y, x + y), g = exp(-r^2/4): div = curl = g (2 - r^2/2)
   *   1 cellular flow (sin x cos y, -cos x sin y): div = 0, curl = 2 sin x sin y
   *   2 shear (sin y, 0): div = 0, curl = -cos y
   *   3 gradient of phi = cos x + cos y: div = -(cos x + cos y), curl = 0
   *   4 point vortex (-y, x)/r^2: div = curl = 0 away from the origin, circulation 2 pi round it
   * 1. A small square of side h: net outflow and circulation by Gauss-Legendre on its four edges, divided by h^2.
   *    A material square carried by the flow (RK4); its area grows at the rate div F (Liouville).
   * 2. A closed loop rho(theta) about a centre (circle, square, three-petal flower): the line integrals
   *    circ = oint P dx + Q dy and flux = oint P dy - Q dx, and the double integrals of curl and div over the
   *    inside, by Gauss-Legendre on four angular panels (the square's corners are panel ends) and in r.
   * 3. Point sources q_i at fixed points in space, F = sum q_i (r - r_i) / (4 pi |r - r_i|^3) + a uniform wind (w, 0, 0).
   *    The outward flux through a sphere, a cube or a star-shaped blob by surface quadrature; Gauss's law says it is
   *    the sum of the enclosed q_i. Field lines by RK4 on the unit field. */
  function gauss(n) {
    const x = [], w = [];
    for (let i = 1; i <= n; i++) {
      let z = Math.cos((PI * (i - 0.25)) / (n + 0.5)), pp = 1;
      for (let it = 0; it < 100; it++) {
        let p1 = 1, p2 = 0;
        for (let j = 1; j <= n; j++) { const p3 = p2; p2 = p1; p1 = ((2 * j - 1) * z * p2 - (j - 1) * p3) / j; }
        pp = (n * (z * p1 - p2)) / (z * z - 1);
        const z1 = z; z = z1 - p1 / pp;
        if (Math.abs(z - z1) < 1e-15) break;
      }
      x.push(z); w.push(2 / ((1 - z * z) * pp * pp));
    }
    return { x, w };
  }
  const GLC = {}, gl = (n) => GLC[n] || (GLC[n] = gauss(n));

  const FIELDS = [
    { F: (x, y) => { const g = Math.exp(-(x * x + y * y) / 4); return [g * (x - y), g * (x + y)]; },
      J: (x, y) => { const g = Math.exp(-(x * x + y * y) / 4); return [[g * (1 - (x * (x - y)) / 2), g * (-1 - (y * (x - y)) / 2)], [g * (1 - (x * (x + y)) / 2), g * (1 - (y * (x + y)) / 2)]]; },
      scale: 2 },
    { F: (x, y) => [Math.sin(x) * Math.cos(y), -Math.cos(x) * Math.sin(y)],
      J: (x, y) => [[Math.cos(x) * Math.cos(y), -Math.sin(x) * Math.sin(y)], [Math.sin(x) * Math.sin(y), -Math.cos(x) * Math.cos(y)]],
      scale: 2 },
    { F: (x, y) => [Math.sin(y), 0], J: (x, y) => [[0, Math.cos(y)], [0, 0]], scale: 1 },
    { F: (x, y) => [-Math.sin(x), -Math.sin(y)], J: (x, y) => [[-Math.cos(x), 0], [0, -Math.cos(y)]], phi: (x, y) => Math.cos(x) + Math.cos(y), scale: 2 },
    { F: (x, y) => { const r2 = x * x + y * y; return [-y / r2, x / r2]; },
      J: (x, y) => { const r4 = (x * x + y * y) ** 2; return [[(2 * x * y) / r4, (y * y - x * x) / r4], [(y * y - x * x) / r4, (-2 * x * y) / r4]]; },
      sing: [0, 0], scale: 1 },
  ];
  const field = (k, x, y) => FIELDS[k].F(x, y);
  const jac = (k, x, y) => FIELDS[k].J(x, y);
  const divF = (k, x, y) => { const J = FIELDS[k].J(x, y); return J[0][0] + J[1][1]; };
  const curlF = (k, x, y) => { const J = FIELDS[k].J(x, y); return J[1][0] - J[0][1]; };
  // closed forms, for the checks
  const divExact = [(x, y) => Math.exp(-(x * x + y * y) / 4) * (2 - (x * x + y * y) / 2), () => 0, () => 0, (x, y) => -(Math.cos(x) + Math.cos(y)), () => 0];
  const curlExact = [(x, y) => Math.exp(-(x * x + y * y) / 4) * (2 - (x * x + y * y) / 2), (x, y) => 2 * Math.sin(x) * Math.sin(y), (x, y) => -Math.cos(y), () => 0, () => 0];

  // 1. a small square of side h centred at (px, py)
  function boxIntegrals(k, px, py, h, n = 10) {
    const { x: gx, w: gw } = gl(n), a = h / 2, F = FIELDS[k].F;
    let flux = 0, circ = 0;
    for (let i = 0; i < n; i++) {
      const s = a * gx[i], w = a * gw[i];
      const R = F(px + a, py + s), Lf = F(px - a, py + s), Tp = F(px + s, py + a), B = F(px + s, py - a);
      flux += w * (R[0] - Lf[0] + Tp[1] - B[1]);
      circ += w * (R[1] - Lf[1] - Tp[0] + B[0]);
    }
    return { flux, circ, area: h * h, divEst: flux / (h * h), curlEst: circ / (h * h) };
  }
  const rk4 = (F, x, y, h) => {
    const k1 = F(x, y), k2 = F(x + (h / 2) * k1[0], y + (h / 2) * k1[1]), k3 = F(x + (h / 2) * k2[0], y + (h / 2) * k2[1]), k4 = F(x + h * k3[0], y + h * k3[1]);
    return [x + (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]), y + (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])];
  };
  const squarePts = (px, py, h, m = 16) => {
    const a = h / 2, out = [], c = [[px - a, py - a], [px + a, py - a], [px + a, py + a], [px - a, py + a]];
    for (let e = 0; e < 4; e++) { const p = c[e], q = c[(e + 1) % 4]; for (let i = 0; i < m; i++) out.push([p[0] + ((q[0] - p[0]) * i) / m, p[1] + ((q[1] - p[1]) * i) / m]); }
    return out;
  };
  const shoelace = (P) => { let s = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
  // frames of the material square and of its centre, nf + 1 frames over [0, tmax]
  function materialSquare(k, px, py, h, tmax, nf = 40, sub = 4) {
    const F = FIELDS[k].F; let P = squarePts(px, py, h), c = [px, py];
    const frames = [{ t: 0, P: P.map((q) => q.slice()), c: c.slice(), area: shoelace(P) }], dt = tmax / (nf * sub);
    for (let f = 1; f <= nf; f++) {
      for (let s = 0; s < sub; s++) { P = P.map((q) => rk4(F, q[0], q[1], dt)); c = rk4(F, c[0], c[1], dt); }
      frames.push({ t: (f * tmax) / nf, P: P.map((q) => q.slice()), c: c.slice(), area: shoelace(P) });
    }
    return frames;
  }

  // 2. closed loops about (cx, cy): rho(theta) and rho'(theta)
  const SHAPE_AREA = [(R) => PI * R * R, (R) => 4 * R * R, (R) => PI * R * R * (1 + 0.25 * 0.25 / 2)];
  function rho(shape, R, th) {
    if (shape === 0) return [R, 0];
    if (shape === 2) return [R * (1 + 0.25 * Math.cos(3 * th)), -0.75 * R * Math.sin(3 * th)];
    const c = Math.cos(th), s = Math.sin(th);
    if (Math.abs(c) >= Math.abs(s)) return [R / Math.abs(c), (R * s * Math.sign(c)) / (c * c)];
    return [R / Math.abs(s), (-R * c * Math.sign(s)) / (s * s)];
  }
  const loopPoint = (shape, cx, cy, R, th) => { const [r, dr] = rho(shape, R, th), c = Math.cos(th), s = Math.sin(th); return { p: [cx + r * c, cy + r * s], d: [dr * c - r * s, dr * s + r * c] }; };
  // four panels [-pi/4 + j pi/2, pi/4 + j pi/2]: the square's corners are panel ends, so every panel is smooth
  function panelNodes(n) { const { x, w } = gl(n), out = []; for (let j = 0; j < 4; j++) { const a = -PI / 4 + (j * PI) / 2; for (let i = 0; i < n; i++) out.push([a + (PI / 4) * (x[i] + 1), (PI / 4) * w[i]]); } return out; }
  function lineIntegrals(k, cx, cy, R, shape, n = 48) {
    const F = FIELDS[k].F; let circ = 0, flux = 0, dmin = Infinity;
    for (const [th, w] of panelNodes(n)) {
      const { p, d } = loopPoint(shape, cx, cy, R, th), [P, Q] = F(p[0], p[1]);
      circ += w * (P * d[0] + Q * d[1]); flux += w * (P * d[1] - Q * d[0]);
      if (FIELDS[k].sing) dmin = Math.min(dmin, Math.hypot(p[0] - FIELDS[k].sing[0], p[1] - FIELDS[k].sing[1]));
    }
    return { circ, flux, dmin };
  }
  function areaIntegral(fn, cx, cy, R, shape, n = 48, nr = 24) {
    const { x: rx, w: rw } = gl(nr); let s = 0;
    for (const [th, w] of panelNodes(n)) {
      const r1 = rho(shape, R, th)[0], c = Math.cos(th), sn = Math.sin(th); let inner = 0;
      for (let i = 0; i < nr; i++) { const r = (r1 * (rx[i] + 1)) / 2; inner += rw[i] * fn(cx + r * c, cy + r * sn) * r; }
      s += w * inner * (r1 / 2);
    }
    return s;
  }
  const greenBoth = (k, cx, cy, R, shape) => {
    const li = lineIntegrals(k, cx, cy, R, shape);
    return { ...li, curlInt: areaIntegral((x, y) => curlF(k, x, y), cx, cy, R, shape), divInt: areaIntegral((x, y) => divF(k, x, y), cx, cy, R, shape), area: areaIntegral(() => 1, cx, cy, R, shape) };
  };
  // is the point inside the loop?
  const insideLoop = (shape, cx, cy, R, x, y) => { const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy); return r < rho(shape, R, Math.atan2(dy, dx))[0]; };
  // cumulative line integral at m + 1 equally spaced parameters, starting at theta = -pi/4 (trapezoid, for the picture)
  function cumulative(k, cx, cy, R, shape, form, m = 240, sub = 4) {
    const F = FIELDS[k].F, N = m * sub, h = TAU / N, out = [0]; let s = 0;
    const g = (th) => { const { p, d } = loopPoint(shape, cx, cy, R, th), [P, Q] = F(p[0], p[1]); return form ? P * d[1] - Q * d[0] : P * d[0] + Q * d[1]; };
    for (let i = 1; i <= N; i++) { s += h * g(-PI / 4 + (i - 0.5) * h); if (i % sub === 0) out.push(s); }
    return out;
  }

  // 3. point sources in space
  const SRC_POS = [[-1, 0, 0], [1.1, -0.35, 0]];
  function field3(src, wind, p) {
    let fx = wind, fy = 0, fz = 0;
    for (const s of src) {
      const dx = p[0] - s.p[0], dy = p[1] - s.p[1], dz = p[2] - s.p[2], r2 = dx * dx + dy * dy + dz * dz, k = s.q / (4 * PI * r2 * Math.sqrt(r2));
      fx += k * dx; fy += k * dy; fz += k * dz;
    }
    return [fx, fy, fz];
  }
  const blobR = (th, ph) => 1 + 0.18 * Math.sin(th) ** 2 * Math.cos(3 * ph) + 0.12 * Math.cos(2 * th);
  // sphere and blob: (u, v) = (theta, phi); the cube is handled face by face
  const surfPoint = (shape, c, R, th, ph) => { const r = shape === 2 ? R * blobR(th, ph) : R, s = Math.sin(th); return [c[0] + r * s * Math.cos(ph), c[1] + r * s * Math.sin(ph), c[2] + r * Math.cos(th)]; };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  // outward area element dS = (r_theta x r_phi) dtheta dphi for r = R b(theta, phi) (b = 1 for the sphere):
  // R^2 [b^2 sin(theta) r^ - b b_theta sin(theta) theta^ - b b_phi phi^]
  function surfNormal(shape, c, R, th, ph) {
    const st = Math.sin(th), ct = Math.cos(th), sp = Math.sin(ph), cp = Math.cos(ph);
    const b = shape === 2 ? blobR(th, ph) : 1, bt = shape === 2 ? 0.36 * st * ct * Math.cos(3 * ph) - 0.24 * Math.sin(2 * th) : 0, bp = shape === 2 ? -0.54 * st * st * Math.sin(3 * ph) : 0;
    const rh = [st * cp, st * sp, ct], thh = [ct * cp, ct * sp, -st], phh = [-sp, cp, 0], k1 = b * b * st, k2 = -b * bt * st, k3 = -b * bp, R2 = R * R;
    return [0, 1, 2].map((d) => R2 * (k1 * rh[d] + k2 * thh[d] + k3 * phh[d]));
  }
  // adaptive Gauss-Legendre on rectangles of the parameter plane: a panel is split in four until the split changes the
  // estimate by less than its share of the tolerance (point sources close to the surface need deep splitting there)
  function gl2(fn, a0, a1, b0, b1) {
    const { x, w } = gl(5), ha = (a1 - a0) / 2, hb = (b1 - b0) / 2; let s = 0;
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) s += w[i] * w[j] * fn(a0 + ha * (x[i] + 1), b0 + hb * (x[j] + 1));
    return s * ha * hb;
  }
  function adapt(fn, a0, a1, b0, b1, whole, tol, depth) {
    const am = (a0 + a1) / 2, bm = (b0 + b1) / 2;
    const q = [gl2(fn, a0, am, b0, bm), gl2(fn, am, a1, b0, bm), gl2(fn, a0, am, bm, b1), gl2(fn, am, a1, bm, b1)], s = q[0] + q[1] + q[2] + q[3];
    if (depth <= 0 || Math.abs(s - whole) < tol) return s;
    return adapt(fn, a0, am, b0, bm, q[0], tol / 2, depth - 1) + adapt(fn, am, a1, b0, bm, q[1], tol / 2, depth - 1) + adapt(fn, a0, am, bm, b1, q[2], tol / 2, depth - 1) + adapt(fn, am, a1, bm, b1, q[3], tol / 2, depth - 1);
  }
  const integrate2 = (fn, a0, a1, b0, b1, na, nb, tol, depth = 9) => {
    let s = 0; const da = (a1 - a0) / na, db = (b1 - b0) / nb, t = tol / (na * nb);
    for (let i = 0; i < na; i++) for (let j = 0; j < nb; j++) { const A0 = a0 + i * da, B0 = b0 + j * db; s += adapt(fn, A0, A0 + da, B0, B0 + db, gl2(fn, A0, A0 + da, B0, B0 + db), t, depth); }
    return s;
  };
  function flux3(src, wind, shape, c, R, tol = 1e-7) {
    const scale = Math.max(1, src.reduce((a, q) => a + Math.abs(q.q), 0)), T0 = tol * scale;
    if (shape === 1) {
      let s = 0;
      for (let ax = 0; ax < 3; ax++) for (const sg of [1, -1]) {
        const i1 = (ax + 1) % 3, i2 = (ax + 2) % 3;
        s += integrate2((u, v) => { const p = c.slice(); p[ax] += sg * R; p[i1] += R * u; p[i2] += R * v; return R * R * sg * field3(src, wind, p)[ax]; }, -1, 1, -1, 1, 2, 2, T0 / 6, tol >= 1e-4 ? 5 : 9);
      }
      return s;
    }
    const coarse = tol >= 1e-4;
    return integrate2((th, ph) => { const p = surfPoint(shape, c, R, th, ph), n = surfNormal(shape, c, R, th, ph), F = field3(src, wind, p); return F[0] * n[0] + F[1] * n[1] + F[2] * n[2]; }, 0, PI, 0, TAU, coarse ? 2 : 4, coarse ? 4 : 8, T0, coarse ? 5 : 9);
  }
  // how far inside the surface a point is, as a fraction of the surface's own size in that direction (< 1 inside)
  function surfRatio(shape, c, R, p) {
    const d = [p[0] - c[0], p[1] - c[1], p[2] - c[2]], r = Math.hypot(...d);
    if (shape === 1) return Math.max(Math.abs(d[0]), Math.abs(d[1]), Math.abs(d[2])) / R;
    if (shape === 0 || r < 1e-12) return r / R;
    return r / (R * blobR(Math.acos(clamp(d[2] / r, -1, 1)), Math.atan2(d[1], d[0])));
  }
  const enclosed = (src, shape, c, R) => src.reduce((a, s) => a + (surfRatio(shape, c, R, s.p) < 1 ? s.q : 0), 0);
  // field lines from the sources: out of positive ones, into negative ones (traced backwards); a backward line that
  // would end on a positive source is already drawn from it
  function fieldLines(src, wind, perUnit = 8, bound = 4.2, ds = 0.035, maxSteps = 320) {
    const lines = [];
    const unit = (p, sg) => { const F = field3(src, wind, p), m = Math.hypot(...F); return m > 1e-12 ? [(sg * F[0]) / m, (sg * F[1]) / m, (sg * F[2]) / m] : null; };
    src.forEach((s0, i0) => {
      const n = Math.round(perUnit * Math.abs(s0.q)); if (!n) return;
      const sg = s0.q > 0 ? 1 : -1, ga = PI * (3 - Math.sqrt(5));
      for (let k = 0; k < n; k++) {
        const z = 1 - (2 * (k + 0.5)) / n, rr = Math.sqrt(1 - z * z), a = k * ga + 0.4 * i0;
        let p = [s0.p[0] + 0.07 * rr * Math.cos(a), s0.p[1] + 0.07 * rr * Math.sin(a), s0.p[2] + 0.07 * z];
        const pts = [s0.p.slice(), p.slice()]; let end = 'out';
        for (let st = 0; st < maxSteps; st++) {
          const k1 = unit(p, sg); if (!k1) break;
          const k2 = unit([p[0] + (ds / 2) * k1[0], p[1] + (ds / 2) * k1[1], p[2] + (ds / 2) * k1[2]], sg); if (!k2) break;
          const k3 = unit([p[0] + (ds / 2) * k2[0], p[1] + (ds / 2) * k2[1], p[2] + (ds / 2) * k2[2]], sg); if (!k3) break;
          const k4 = unit([p[0] + ds * k3[0], p[1] + ds * k3[1], p[2] + ds * k3[2]], sg); if (!k4) break;
          p = [0, 1, 2].map((d) => p[d] + (ds / 6) * (k1[d] + 2 * k2[d] + 2 * k3[d] + k4[d]));
          pts.push(p);
          if (Math.hypot(...p) > bound) break;
          const hit = src.find((s) => s !== s0 && Math.hypot(p[0] - s.p[0], p[1] - s.p[1], p[2] - s.p[2]) < 0.06);
          if (hit) { pts.push(hit.p.slice()); end = hit.q > 0 ? 'pos' : 'neg'; break; }
        }
        if (sg < 0 && end === 'pos') continue;
        lines.push({ pts: sg > 0 ? pts : pts.reverse(), from: i0 });
      }
    });
    return lines;
  }

  const M = { gauss, FIELDS, field, jac, divF, curlF, divExact, curlExact, boxIntegrals, squarePts, shoelace, materialSquare, rho, loopPoint, lineIntegrals, areaIntegral, greenBoth, insideLoop, cumulative, SHAPE_AREA, SRC_POS, field3, blobR, surfPoint, surfNormal, flux3, surfRatio, enclosed, fieldLines };
  (window.LabModels = window.LabModels || {})['vector-calculus'] = M;

  /* marching squares: segments of the level set fn = level on an n x n grid over the box */
  function contour(fn, x0, x1, y0, y1, level, n = 60) {
    const segs = [], hx = (x1 - x0) / n, hy = (y1 - y0) / n, V = [];
    for (let i = 0; i <= n; i++) { V.push([]); for (let j = 0; j <= n; j++) V[i].push(fn(x0 + i * hx, y0 + j * hy) - level); }
    const lerp = (a, b, va, vb) => { const t = va / (va - vb); return [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]; };
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const P = [[x0 + i * hx, y0 + j * hy], [x0 + (i + 1) * hx, y0 + j * hy], [x0 + (i + 1) * hx, y0 + (j + 1) * hy], [x0 + i * hx, y0 + (j + 1) * hy]];
      const v = [V[i][j], V[i + 1][j], V[i + 1][j + 1], V[i][j + 1]], cut = [];
      for (let e = 0; e < 4; e++) { const a = v[e], b = v[(e + 1) % 4]; if ((a < 0) !== (b < 0)) cut.push(lerp(P[e], P[(e + 1) % 4], a, b)); }
      if (cut.length === 2) segs.push(cut); else if (cut.length === 4) { segs.push([cut[0], cut[1]], [cut[2], cut[3]]); }
    }
    return segs;
  }
  // an arrow in a colour the kit has no arrowhead marker for (pos, neg): shaft plus a filled head, sized in pixels
  function arrowTok(f, a, b, o) {
    const [x0, x1] = f.x, [y0, y1] = f.y, kx = (x1 - x0) / (f.X(x1) - f.X(x0)), ky = (y1 - y0) / (f.Y(y1) - f.Y(y0));
    const A = [f.X(a[0]), f.Y(a[1])], B = [f.X(b[0]), f.Y(b[1])], d = [B[0] - A[0], B[1] - A[1]], Lp = Math.hypot(d[0], d[1]);
    if (!(Lp > 1)) return;
    const u = [d[0] / Lp, d[1] / Lp], nn = [-u[1], u[0]], w = o.w ?? 2, hl = Math.min(0.6 * Lp, 3.2 * w + 3), hw = 1.5 * w + 1.6;
    const back = (q) => [x0 + (q[0] - f.X(x0)) * kx, y0 + (q[1] - f.Y(y0)) * ky], base = [B[0] - u[0] * hl, B[1] - u[1] * hl];
    f.line([a, back([B[0] - u[0] * hl * 0.85, B[1] - u[1] * hl * 0.85])], { c: o.c, w, layer: o.layer });
    f.poly([b, back([base[0] + nn[0] * hw, base[1] + nn[1] * hw]), back([base[0] - nn[0] * hw, base[1] - nn[1] * hw])], { c: o.c, fill: true, fo: 1, w: 0.8, layer: o.layer });
  }
  const FIELD_NAMES = [
    [tx`swirling source \(e^{-r^2/4}(x-y,\ x+y)\)`, tx`渦を巻くわき出し \(e^{-r^2/4}(x-y,\ x+y)\)`],
    [tx`cellular flow \((\sin x\cos y,\ -\cos x\sin y)\)`, tx`セル状の流れ \((\sin x\cos y,\ -\cos x\sin y)\)`],
    [tx`shear flow \((\sin y,\ 0)\)`, tx`ずれの流れ \((\sin y,\ 0)\)`],
    [tx`gradient \(\nabla(\cos x+\cos y)\)`, tx`勾配 \(\nabla(\cos x+\cos y)\)`],
    [tx`point vortex \((-y,\ x)/r^2\)`, tx`点渦 \((-y,\ x)/r^2\)`],
  ];

  /* ================= 1. divergence and curl as local pictures ================= */
  const B1 = 3, TMAX = 0.5;
  const fieldIndex = (v) => clamp(Math.round(v.field), 0, FIELDS.length - 1);
  D['vcalc-local'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const k = fieldIndex(v), Fd = FIELDS[k], F = Fd.F, show = v.show ? 1 : 0, h = v.h, px = v.px, py = v.py, a = h / 2;
      const sing = Fd.sing, nearSing = !!sing && Math.hypot(px - sing[0], py - sing[1]) < 0.12;
      const boxHasSing = !!sing && Math.abs(px - sing[0]) < a && Math.abs(py - sing[1]) < a;
      const dv = divF(k, px, py), cu = curlF(k, px, py), Fp = F(px, py), J = Fd.J(px, py), bx = boxIntegrals(k, px, py, h);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The ${FIELD_NAMES[k][0]}, on a background coloured by its ${show ? 'curl' : 'divergence'} (warm positive, cool negative)${Fd.phi ? tx`, with the level curves of \(\varphi=\cos x+\cos y\) in violet` : ''}. Drag the gold probe; the square around it has side \(h\).`, tx`${FIELD_NAMES[k][1]}の場です。背景は${show ? '回転' : '発散'}で色分けしています（暖色が正、寒色が負）${Fd.phi ? tx`。紫の線は \(\varphi=\cos x+\cos y\) の等高線です` : ''}。金色のプローブをドラッグしてください。そのまわりの正方形の一辺は \(h\) です。`));
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Close-up of the square, with the probe's own velocity \(\mathbf F(x_0,y_0)\) subtracted: a constant field adds no net outflow and no circulation. Edge arrows show the outward component, warm leaving and cool entering. Play carries the square of fluid along for \(t=0.5\) (blue) and turns a paddle wheel at half the curl.`, tx`正方形の拡大図です。プローブ自身の速度 \(\mathbf F(x_0,y_0)\) を差し引いてあります。一定の場は正味の流出も循環も生まないからです。辺の矢印は外向きの成分で、暖色は出ていく流れ、寒色は入ってくる流れです。再生すると、正方形の流体が \(t=0.5\) のあいだ流れに運ばれ（青）、水車が回転の半分の角速度で回ります。`));
      const f = L.fig(c1, { x: [-B1, B1], y: [-B1, B1], equal: true, maxH: 470, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
      const qf = show ? (x, y) => curlF(k, x, y) : (x, y) => divF(k, x, y);
      f.raster((x, y) => { const z = qf(x, y) / Fd.scale; return Number.isFinite(z) ? z : 0; }, { cmap: 'div' });
      if (Fd.phi) for (const lv of [-1.5, -1, -0.5, 0, 0.5, 1, 1.5]) contour(Fd.phi, -B1, B1, -B1, B1, lv, 64).forEach(([p, q]) => f.seg(p, q, { c: 'c4', w: 1.1, op: 0.7 }));
      f.field(F, { n: f.small ? 13 : 17, c: 'ink' });
      if (sing) { f.dot(sing[0], sing[1], { c: 'ink', r: 3.5 }); }
      f.line([[px - a, py - a], [px + a, py - a], [px + a, py + a], [px - a, py + a]], { closed: true, c: 'hl', w: 2.2 });
      f.handle(px, py, { c: 'hl', bounds: [-2.8, 2.8, -2.8, 2.8], snap: 0.05, label: T('probe', 'プローブ'), onDrag: (x, y) => { ctx.set('px', x, true); ctx.set('py', y); } });

      // close-up
      const Z = 1.3 * h, g = L.fig(c2, { x: [px - Z, px + Z], y: [py - Z, py + Z], equal: true, maxH: 470, axes: false, grid: false });
      const rel = (x, y) => { const q = F(x, y); return [q[0] - Fp[0], q[1] - Fp[1]]; };
      if (!nearSing) g.field(rel, { n: 11, c: 'muted' });
      g.line([[px - a, py - a], [px + a, py - a], [px + a, py + a], [px - a, py + a]], { closed: true, c: 'ink', w: 1.3, dash: '5 4' });
      const arr = [];
      { const edges = [[[1, 0], [0, 1]], [[0, 1], [-1, 0]], [[-1, 0], [0, -1]], [[0, -1], [1, 0]]];
        for (const [n, t] of edges) for (const s of [-0.8, -0.4, 0, 0.4, 0.8]) { const p = [px + a * n[0] + s * a * t[0], py + a * n[1] + s * a * t[1]], r = rel(p[0], p[1]), val = r[0] * n[0] + r[1] * n[1]; if (Number.isFinite(val)) arr.push([p, n, val]); }
      }
      const amx = Math.max(...arr.map((q) => Math.abs(q[2])), 0);
      const rmin = sing ? Math.hypot(Math.max(0, Math.abs(px - sing[0]) - a), Math.max(0, Math.abs(py - sing[1]) - a)) : Infinity;
      const frames = rmin < 0.6 ? null : materialSquare(k, px, py, h, TMAX);
      const drawT = (tau) => {
        g.clear('over');
        if (frames) { const fr = frames[Math.round((tau / TMAX) * (frames.length - 1))], P = fr.P.map((q) => [q[0] - fr.c[0] + px, q[1] - fr.c[1] + py]); if (P.every((q) => Math.abs(q[0] - px) < 3 * Z && Math.abs(q[1] - py) < 3 * Z)) g.poly(P, { c: 'c1', fill: true, fo: 0.1, w: 1.8, layer: 'over' }); }
        if (amx > 1e-6) for (const [p, n, val] of arr) { const len = (0.5 * h * val) / amx; if (Math.abs(len) > 0.04 * h) arrowTok(g, p, [p[0] + len * n[0], p[1] + len * n[1]], { c: val > 0 ? 'pos' : 'neg', w: 2.4, layer: 'over' }); }
        const ang = Number.isFinite(cu) ? (cu / 2) * tau : 0, rv = 0.3 * h;
        for (let i = 0; i < 4; i++) { const t = ang + (i * PI) / 2; g.seg([px, py], [px + rv * Math.cos(t), py + rv * Math.sin(t)], { c: i ? 'hl' : 'c2', w: 3.2, layer: 'over' }); }
        g.dot(px, py, { c: 'hl', r: 4.5 });
        if (Math.abs(ang) > 0.03) g.line(L.sample(0, 1, 40, (s) => [px + 0.4 * h * Math.cos(s * ang), py + 0.4 * h * Math.sin(s * ang)]), { c: 'c2', w: 1.6, arrow: true, layer: 'over' });
      };
      const ah = L.h('div', '', c2);
      st.anim = L.animator(ah, (dt, t, labEl) => { const tau = Math.min(TMAX, (t * TMAX) / 2.5); drawT(tau); L.setText(labEl, tx`\(t=${tau.toFixed(2)}\)`); return tau < TMAX; }, { autoplay: false, once: true, initialT: 99, playLabel: T('Let it flow', '流してみる') });

      L.legend(ctx.host, [
        { c: 'pos', kind: 'fill', label: show ? T(tx`\(\nabla\times\mathbf F>0\), turning anticlockwise`, tx`\(\nabla\times\mathbf F>0\)、反時計回り`) : T(tx`\(\nabla\cdot\mathbf F>0\), a source`, tx`\(\nabla\cdot\mathbf F>0\)、わき出し`) },
        { c: 'neg', kind: 'fill', label: show ? T(tx`\(\nabla\times\mathbf F<0\), turning clockwise`, tx`\(\nabla\times\mathbf F<0\)、時計回り`) : T(tx`\(\nabla\cdot\mathbf F<0\), a sink`, tx`\(\nabla\cdot\mathbf F<0\)、吸い込み`) },
        { c: 'hl', label: T('probe square and paddle wheel', 'プローブの正方形と水車') },
        { c: 'c1', kind: 'fill', label: T('fluid square carried by the flow', '流れに運ばれる流体の正方形') },
        ...(Fd.phi ? [{ c: 'c4', label: T(tx`level curves of \(\varphi\)`, tx`\(\varphi\) の等高線`) }] : []),
      ]);
      const last = frames ? frames[frames.length - 1] : null;
      const note = boxHasSing ? T(tx`The square surrounds the singular point at the origin: the circulation round it is \(2\pi\) however small the square, so circulation per unit area does not tend to the curl, which is \(0\) everywhere else.`, tx`正方形が原点の特異点を囲んでいます。正方形がどれほど小さくても循環は \(2\pi\) なので、単位面積あたりの循環は回転に近づきません。回転はほかのどこでも \(0\) です。`)
        : k === 4 ? T(tx`The point vortex swirls, yet its curl is zero away from the origin: a paddle wheel here is carried round the origin without turning about its own axis.`, tx`点渦は渦を巻いているのに、原点の外では回転が 0 です。ここに置いた水車は原点のまわりを運ばれますが、自分の軸のまわりには回りません。`)
          : k === 3 ? T(tx`A gradient field has zero curl everywhere, \(\nabla\times\nabla\varphi=0\), and it crosses the level curves of \(\varphi\) at right angles, pointing uphill.`, tx`勾配場の回転はどこでも 0 で、\(\nabla\times\nabla\varphi=0\) です。勾配場は \(\varphi\) の等高線と直角に交わり、上り坂の向きを指します。`)
            : k === 2 ? T(tx`The shear flow runs in straight lines, yet its curl is \(-\cos y\): the paddle wheel turns because one side is pushed harder than the other.`, tx`ずれの流れは直線に沿って流れますが、回転は \(-\cos y\) です。片側がもう一方より強く押されるので、水車は回ります。`)
              : T(tx`Shrink the square: the outflow and the circulation per unit area tend to the divergence and the curl at the probe.`, tx`正方形を小さくしてください。単位面積あたりの流出と循環は、プローブでの発散と回転に近づきます。`);
      ctx.readout([
        { k: T(tx`\(\mathbf F\) at the probe`, tx`プローブでの \(\mathbf F\)`), v: nearSing ? T('undefined', '定義されない') : tx`\((${fmt(Fp[0])},\ ${fmt(Fp[1])})\)` },
        { k: tx`\(\nabla\cdot\mathbf F=P_x+Q_y\)`, v: tx`\(${fmt(J[0][0])}+(${fmt(J[1][1])})=${fmt(dv)}\)`, tone: 'key' },
        { k: T(tx`outflow from the square \(/\,h^2\)`, tx`正方形からの流出 \(/\,h^2\)`), v: tx`\(${fmt(bx.divEst)}\)` },
        { k: tx`\(\nabla\times\mathbf F=Q_x-P_y\)`, v: tx`\(${fmt(J[1][0])}-(${fmt(J[0][1])})=${fmt(cu)}\)`, tone: 'key' },
        { k: T(tx`circulation round the square \(/\,h^2\)`, tx`正方形を一周する循環 \(/\,h^2\)`), v: tx`\(${fmt(bx.curlEst)}\)`, tone: boxHasSing ? 'warn' : undefined },
        { k: T(tx`paddle wheel \(\omega=\tfrac12\nabla\times\mathbf F\)`, tx`水車 \(\omega=\tfrac12\nabla\times\mathbf F\)`), v: tx`\(${fmt(cu / 2)}\)` },
        ...(last ? [{ k: T(tx`area growth \(\tfrac1t\ln(A/A_0)\) at \(t=0.5\)`, tx`面積の増加率 \(\tfrac1t\ln(A/A_0)\)（\(t=0.5\)）`), v: tx`\(${fmt(Math.log(last.area / frames[0].area) / TMAX)}\)` }] : []),
      ], note);
    },
  };

  /* ================= 2. Green's theorem, circulation and flux ================= */
  const SHAPE_R0 = [1, 1, 1.25], SHAPE_RPI = [1, 1, 0.75];
  D['vcalc-green'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const k = fieldIndex(v), Fd = FIELDS[k], F = Fd.F, form = v.form ? 1 : 0, shape = clamp(Math.round(v.shape), 0, 2), cx = v.cx, cy = v.cy, R = v.R;
      const G = greenBoth(k, cx, cy, R, shape), lineV = form ? G.flux : G.circ, dbl = form ? G.divInt : G.curlInt;
      const local = form ? divF(k, cx, cy) : curlF(k, cx, cy);
      const singIn = !!Fd.sing && insideLoop(shape, cx, cy, R, Fd.sing[0], Fd.sing[1]), onLoop = !!Fd.sing && G.dmin < 0.04;
      const match = !onLoop && Math.abs(lineV - dbl) < 1e-3 * Math.max(1, Math.abs(dbl));
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The ${FIELD_NAMES[k][0]} over its ${form ? 'divergence' : 'curl'}. The loop is coloured by the integrand of the ${form ? tx`flux \(\mathbf F\cdot\mathbf n\)` : tx`circulation \(\mathbf F\cdot\mathbf T\)`}, warm where it adds and cool where it subtracts; the small arrows are that component. Drag the gold centre and the violet point to move and resize the loop.`, tx`${FIELD_NAMES[k][1]}の場と、その${form ? '発散' : '回転'}です。ループは${form ? tx`流束の被積分関数 \(\mathbf F\cdot\mathbf n\)` : tx`循環の被積分関数 \(\mathbf F\cdot\mathbf T\)`}で色分けし、足される所は暖色、引かれる所は寒色です。小さな矢印はその成分です。金色の中心と紫の点をドラッグすると、ループが動き、大きさが変わります。`));
      const ext = Math.max(...L.seq(97, (i) => { const q = loopPoint(shape, cx, cy, R, (TAU * i) / 96).p; return Math.max(Math.abs(q[0]), Math.abs(q[1])); })), B2 = Math.max(B1, Math.ceil((ext + 0.3) * 2) / 2);
      const f = L.fig(c1, { x: [-B2, B2], y: [-B2, B2], equal: true, maxH: 470, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
      const qf = form ? (x, y) => divF(k, x, y) : (x, y) => curlF(k, x, y);
      f.raster((x, y) => { const z = qf(x, y) / (1.6 * Fd.scale); return Number.isFinite(z) ? z : 0; }, { cmap: 'div' });
      f.field(F, { n: f.small ? 11 : 15, c: 'ink' });
      if (Fd.sing) f.dot(Fd.sing[0], Fd.sing[1], { c: 'ink', r: 3.5, layer: 'main' });
      { const s0 = loopPoint(shape, cx, cy, R, -PI / 4).p; f.dot(s0[0], s0[1], { c: 'ink', r: 4, hollow: true, layer: 'main' }); }
      const NP = 240, LP = L.seq(NP + 1, (i) => loopPoint(shape, cx, cy, R, -PI / 4 + (TAU * (i + 0.5)) / NP));
      const integrand = (q) => { const [P, Q] = F(q.p[0], q.p[1]); return form ? P * q.d[1] - Q * q.d[0] : P * q.d[0] + Q * q.d[1]; };
      f.line(LP.map((q) => q.p), { c: 'ink', w: 7, op: 0.4 });
      { let run = [LP[0].p], sg = integrand(LP[0]) >= 0;
        for (let i = 1; i <= NP; i++) { const s = integrand(LP[i % NP]) >= 0; run.push(LP[i % NP].p); if (s !== sg || i === NP) { f.line(run, { c: sg ? 'pos' : 'neg', w: 3.6 }); run = [LP[i % NP].p]; sg = s; } } }
      { const comps = L.seq(16, (j) => { const q = loopPoint(shape, cx, cy, R, -PI / 4 + (TAU * (j + 0.5)) / 16), [P, Q] = F(q.p[0], q.p[1]), m = Math.hypot(q.d[0], q.d[1]), u = form ? [q.d[1] / m, -q.d[0] / m] : [q.d[0] / m, q.d[1] / m]; return { p: q.p, u, val: P * u[0] + Q * u[1] }; }).filter((c) => Number.isFinite(c.val));
        const mx = Math.max(...comps.map((c) => Math.abs(c.val)), 0);
        if (mx > 1e-9) for (const c of comps) { const len = (0.42 * c.val) / mx; if (Math.abs(len) > 0.03) arrowTok(f, c.p, [c.p[0] + len * c.u[0], c.p[1] + len * c.u[1]], { c: c.val > 0 ? 'pos' : 'neg', w: 2 }); } }
      f.handle(cx, cy, { c: 'hl', bounds: [-2, 2, -2, 2], snap: 0.05, label: T('centre of the loop', 'ループの中心'), onDrag: (x, y) => { ctx.set('cx', x, true); ctx.set('cy', y); } });
      { const right = cx + R * SHAPE_R0[shape] <= B2 - 0.08, r0 = right ? SHAPE_R0[shape] : -SHAPE_RPI[shape], hx = cx + R * r0;
        const lo = right ? cx + 0.2 * r0 : Math.max(-B2 + 0.05, cx + 2.2 * r0), hi = right ? Math.min(B2 - 0.05, cx + 2.2 * r0) : cx + 0.2 * r0;
        f.handle(hx, cy, { c: 'c4', axis: 'x', bounds: [lo, hi, cy, cy], label: T('size of the loop', 'ループの大きさ'), onDrag: (x) => ctx.set('R', Math.round(((x - cx) / r0) / 0.05) * 0.05) }); }

      // cumulative line integral, traced by the animator
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The ${form ? 'flux' : 'circulation'} accumulating as the loop is traced anticlockwise from the marked corner; it ends on the dashed line, the double integral of the ${form ? 'divergence' : 'curl'} over the inside.`, tx`ループを印の付いた角から反時計回りにたどるにつれて積み上がる${form ? '流束' : '循環'}です。最後は破線、つまり内部での${form ? '発散' : '回転'}の二重積分に一致します。`));
      const cum = onLoop ? null : cumulative(k, cx, cy, R, shape, form);
      const ylo = Math.min(0, dbl, ...(cum || [0])), yhi = Math.max(0, dbl, ...(cum || [0])), pad = 0.2 * Math.max(yhi - ylo, 0.2);
      const gA = L.fig(c2, { x: [0, 1], y: [ylo - pad, yhi + pad], aspect: 0.48, maxH: 220, xlabel: T('fraction of the loop traced', 'たどったループの割合'), ylabel: form ? tx`\(\int\mathbf F\cdot\mathbf n\,ds\)` : tx`\(\int\mathbf F\cdot d\mathbf r\)` });
      gA.hline(0, { c: 'muted', dash: false, w: 0.8 });
      gA.hline(dbl, { c: 'c2', w: 1.6, dash: '6 4' });
      const ah = L.h('div', '', c2);
      const drawFrac = (fr) => {
        gA.clear('over'); f.clear('over');
        if (!cum) return;
        const m = Math.round(fr * (cum.length - 1));
        gA.line(L.seq(m + 1, (i) => [i / (cum.length - 1), cum[i]]), { c: 'c1', w: 2.4, layer: 'over' });
        gA.dot(m / (cum.length - 1), cum[m], { c: 'hl', r: 4.5 });
        const q = loopPoint(shape, cx, cy, R, -PI / 4 + TAU * fr);
        f.dot(q.p[0], q.p[1], { c: 'hl', r: 5.5 });
        if (fr >= 1) gA.text(0.5, dbl, form ? tx`\(\iint\nabla\cdot\mathbf F\,dA\)` : tx`\(\iint\nabla\times\mathbf F\,dA\)`, { c: 'c2', anchor: 'middle', dy: dbl >= 0 ? -7 : 18 });
      };
      st.anim = L.animator(ah, (dt, t, labEl) => { const fr = Math.min(1, t / 4); drawFrac(fr); L.setText(labEl, T(`${Math.round(fr * 100)}% of the loop`, `ループの ${Math.round(fr * 100)}%`)); return fr < 1; }, { autoplay: false, once: true, initialT: 99, playLabel: T('Trace the loop', 'ループをたどる') });

      // shrinking the loop: line integral over area against size
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The ${form ? 'flux' : 'circulation'} divided by the area, for loops of the same shape and centre and every size. As the loop shrinks it tends to the ${form ? 'divergence' : 'curl'} at the centre (dashed).`, tx`同じ形と中心で大きさだけを変えたループについて、${form ? '流束' : '循環'}を面積で割ったものです。ループが縮むと、中心での${form ? '発散' : '回転'}（破線）に近づきます。`));
      const Rs = L.seq(56, (i) => 0.06 + (2.2 - 0.06) * (i / 55)), avg = Rs.map((r) => { const li = lineIntegrals(k, cx, cy, r, shape, 24); return li.dmin < 0.04 ? NaN : (form ? li.flux : li.circ) / SHAPE_AREA[shape](r); });
      const tail = avg.filter((x, i) => Number.isFinite(x) && Rs[i] > 0.6), loc = Number.isFinite(local) ? local : 0;
      let blo = Math.min(loc, ...tail, 0), bhi = Math.max(loc, ...tail, 0); const bp = 0.15 * Math.max(bhi - blo, 0.5); blo -= bp; bhi += bp;
      const gB = L.fig(c2, { x: [0, 2.2], y: [blo, bhi], aspect: 0.48, maxH: 220, xlabel: T(tx`size \(R\)`, tx`大きさ \(R\)`), ylabel: form ? tx`\(\oint\mathbf F\cdot\mathbf n\,ds/A\)` : tx`\(\oint\mathbf F\cdot d\mathbf r/A\)` });
      if (Number.isFinite(local)) gB.hline(local, { c: 'c2', w: 1.6, dash: '6 4' });
      { let seg = []; Rs.forEach((r, i) => { const y = avg[i]; if (Number.isFinite(y) && y > blo - 5 * bp && y < bhi + 5 * bp) seg.push([r, y]); else { if (seg.length > 1) gB.line(seg, { c: 'c1', w: 2.2 }); seg = []; } }); if (seg.length > 1) gB.line(seg, { c: 'c1', w: 2.2 }); }
      const curAvg = lineV / G.area;
      if (Number.isFinite(curAvg) && curAvg > blo && curAvg < bhi) gB.handle(R, curAvg, { c: 'c4', axis: 'x', bounds: [0.2, 2.2, blo, bhi], label: T('size of the loop', 'ループの大きさ'), onDrag: (x) => ctx.set('R', Math.round(x / 0.05) * 0.05) });

      L.legend(ctx.host, [
        { c: 'pos', label: T('integrand adds', '被積分関数が正') }, { c: 'neg', label: T('integrand subtracts', '被積分関数が負') },
        { c: 'c1', label: form ? T('flux so far', 'ここまでの流束') : T('circulation so far', 'ここまでの循環') },
        { c: 'c2', dash: true, label: form ? T(tx`\(\iint\nabla\cdot\mathbf F\,dA\) and \(\nabla\cdot\mathbf F\) at the centre`, tx`\(\iint\nabla\cdot\mathbf F\,dA\) と中心での \(\nabla\cdot\mathbf F\)`) : T(tx`\(\iint\nabla\times\mathbf F\,dA\) and \(\nabla\times\mathbf F\) at the centre`, tx`\(\iint\nabla\times\mathbf F\,dA\) と中心での \(\nabla\times\mathbf F\)`) },
      ]);
      const note = onLoop ? T('The loop passes through the singular point, where the field is not defined; neither side of the theorem makes sense.', 'ループが場の定義されない特異点を通っています。定理の両辺とも意味をもちません。')
        : singIn && !form ? T(tx`The loop encloses the singular point of the vortex. The circulation is \(2\pi\) while the curl is \(0\) wherever it is defined: Green's theorem needs \(\mathbf F\) smooth on the whole inside, and here it is not.`, tx`ループが渦の特異点を囲んでいます。循環は \(2\pi\) ですが、回転は定義される所ではどこでも \(0\) です。グリーンの定理は内部全体で \(\mathbf F\) が滑らかであることを要求し、ここではそれが成り立ちません。`)
          : form ? T(tx`Outward flux through the loop equals the total divergence inside: what leaves through the boundary is what the sources inside produce.`, tx`ループを通る外向きの流束は、内部の発散の合計に等しくなります。境界から出ていく量は、内部のわき出しが生み出す量です。`)
            : T(tx`Circulation round the loop equals the total curl inside: the small anticlockwise circulations of neighbouring cells cancel along every shared edge, leaving only the boundary.`, tx`ループを一周する循環は、内部の回転の合計に等しくなります。隣り合う小さなセルの反時計回りの循環は共有する辺ごとに打ち消し合い、境界だけが残ります。`);
      ctx.readout([
        { k: form ? tx`\(\oint\mathbf F\cdot\mathbf n\,ds\)` : tx`\(\oint\mathbf F\cdot d\mathbf r\)`, v: onLoop ? T('undefined', '定義されない') : tx`\(${fmt(lineV, 4)}\)`, tone: 'key' },
        { k: form ? tx`\(\iint\nabla\cdot\mathbf F\,dA\)` : tx`\(\iint\nabla\times\mathbf F\,dA\)`, v: tx`\(${fmt(dbl, 4)}\)`, tone: onLoop ? undefined : match ? 'good' : 'warn' },
        { k: T(tx`area \(A\)`, tx`面積 \(A\)`), v: tx`\(${fmt(G.area, 4)}\)` },
        { k: T(tx`${form ? 'flux' : 'circulation'} \(/\,A\)`, tx`${form ? '流束' : '循環'} \(/\,A\)`), v: onLoop ? '-' : tx`\(${fmt(lineV / G.area, 4)}\)` },
        { k: form ? T(tx`\(\nabla\cdot\mathbf F\) at the centre`, tx`中心での \(\nabla\cdot\mathbf F\)`) : T(tx`\(\nabla\times\mathbf F\) at the centre`, tx`中心での \(\nabla\times\mathbf F\)`), v: Number.isFinite(local) ? tx`\(${fmt(local, 4)}\)` : T('undefined', '定義されない') },
      ], note);
    },
  };

  /* ================= 3. the divergence theorem in space (3D) ================= */
  const srcList = (v) => [{ p: SRC_POS[0], q: v.q1 }, { p: SRC_POS[1], q: v.q2 }];
  const SHAPE3_NAMES = [['sphere', '球面'], ['cube', '立方体'], ['blob', '不規則な閉曲面']];
  // the outline of the surface in the plane z = 0 and its outward normals there
  const sliceLoop = (shape, c, R, n = 240) => L.seq(n + 1, (i) => {
    const ph = (TAU * i) / n;
    if (shape === 1) { const t = (i / n) * 4, e = Math.floor(t) % 4, s = (t % 1) * 2 - 1, P = [[R, s * R], [-s * R, R], [-R, -s * R], [s * R, -R]][e], N = [[1, 0], [0, 1], [-1, 0], [0, -1]][e]; return { p: [c[0] + P[0], c[1] + P[1]], n: N }; }
    const r = shape === 2 ? R * blobR(PI / 2, ph) : R, dr = shape === 2 ? -R * 0.54 * Math.sin(3 * ph) : 0;
    const t = [dr * Math.cos(ph) - r * Math.sin(ph), dr * Math.sin(ph) + r * Math.cos(ph)], m = Math.hypot(t[0], t[1]);
    return { p: [c[0] + r * Math.cos(ph), c[1] + r * Math.sin(ph)], n: [t[1] / m, -t[0] / m] };
  });
  D['vcalc-gauss'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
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
      const shape = clamp(Math.round(v.shape), 0, 2), R = v.R, c = [v.cx, v.cy, 0], src = srcList(v), wind = v.wind;
      const Phi = flux3(src, wind, shape, c, R), Qin = enclosed(src, shape, c, R), ratios = src.map((s) => surfRatio(shape, c, R, s.p));
      const onSurf = ratios.some((r) => Math.abs(r - 1) < 0.03), per = src.map((s) => flux3([s], 0, shape, c, R)), windFlux = flux3([], wind, shape, c, R);
      st.cur = { shape, R, c, src, wind, Phi, Qin };
      const F2 = (x, y) => { const q = field3(src, wind, [x, y, 0]); return [q[0], q[1]]; };
      L.setText(st.cap1, T(tx`Two point sources \(q_1\), \(q_2\) (warm a source, cool a sink) and a closed ${SHAPE3_NAMES[shape][0]} around part of space. The surface is coloured by \(\mathbf F\cdot\mathbf n\) and the needles are the outward component of the field through it; the grey curves are field lines. Drag the gold point to move the surface; drag elsewhere to turn the view.`, tx`二つの点源 \(q_1\)、\(q_2\)（暖色がわき出し、寒色が吸い込み）と、空間の一部を囲む閉じた${SHAPE3_NAMES[shape][1]}です。面は \(\mathbf F\cdot\mathbf n\) で色分けし、針は面を通る場の外向き成分です。灰色の曲線は力線です。金色の点をドラッグすると面が動き、それ以外の場所をドラッグすると視点が回ります。`));
      L.setText(st.cap2, T(tx`The slice \(z=0\), which contains both sources: field lines, the outline of the surface coloured by \(\mathbf F\cdot\mathbf n\), and the gold centre, which you can drag here too.`, tx`両方の点源を含む断面 \(z=0\) です。力線、\(\mathbf F\cdot\mathbf n\) で色分けした面の輪郭、そしてここでもドラッグできる金色の中心を描いています。`));
      L.setText(st.cap3, T(tx`Outward flux \(\Phi\) against the size \(R\) of the surface, with the centre fixed. Dots: the surface integral computed numerically. Line: the enclosed source strength. The flux jumps by \(q_i\) exactly when the surface swallows \(q_i\), and is flat in between.`, tx`中心を固定したまま面の大きさ \(R\) を変えたときの外向きの流束 \(\Phi\) です。点は数値計算した面積分、線は囲まれた源の強さです。面が \(q_i\) を飲み込んだ瞬間に流束はちょうど \(q_i\) だけ跳び、その間は平らです。`));

      const drawSlice = (host, maxH) => {
        host.replaceChildren();
        const f = L.fig(host, { x: [-3.2, 3.2], y: [-2.3, 2.3], equal: true, maxH, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
        const seeds = [];
        src.forEach((s, i) => { const n = Math.round(7 * Math.abs(s.q)); for (let j = 0; j < n; j++) { const a = (TAU * (j + 0.5 * i)) / n; seeds.push([s.p[0] + 0.1 * Math.cos(a), s.p[1] + 0.1 * Math.sin(a)]); } });
        if (wind > 0) for (let j = 0; j < 7; j++) seeds.push([-3.15, -2.1 + (4.2 * j) / 6]);
        f.stream(F2, seeds, { c: 'ink', w: 1.1, op: 0.45, steps: 900, stop: (p) => src.some((s) => s.q !== 0 && Math.hypot(p[0] - s.p[0], p[1] - s.p[1]) < 0.05) });
        const LP = sliceLoop(shape, c, R), vals = LP.map((q) => { const F = F2(q.p[0], q.p[1]); return F[0] * q.n[0] + F[1] * q.n[1]; });
        let run = [LP[0].p], sg = vals[0] >= 0;
        for (let i = 1; i < LP.length; i++) { const s = vals[i] >= 0; run.push(LP[i].p); if (s !== sg || i === LP.length - 1) { f.line(run, { c: sg ? 'pos' : 'neg', w: 3.4 }); run = [LP[i].p]; sg = s; } }
        src.forEach((s, i) => { if (s.q === 0) { f.dot(s.p[0], s.p[1], { c: 'muted', r: 4, hollow: true }); } else f.dot(s.p[0], s.p[1], { c: s.q > 0 ? 'pos' : 'neg', r: 4 + 2.5 * Math.sqrt(Math.abs(s.q)) }); f.text(s.p[0], s.p[1], i ? tx`\(q_2\)` : tx`\(q_1\)`, { anchor: 'middle', dy: i ? 24 : -14 }); });
        f.handle(c[0], c[1], { c: 'hl', bounds: [-2, 2, -1.5, 1.5], snap: 0.05, label: T('centre of the surface', '面の中心'), onDrag: (x, y) => { ctx.set('cx', x, true); ctx.set('cy', y); } });
        return f;
      };
      drawSlice(st.g2, 300);

      // flux against size
      st.g3.replaceChildren();
      const Rmax = 2.8, steps = L.seq(281, (i) => [(Rmax * i) / 280, enclosed(src, shape, c, (Rmax * i) / 280 + 1e-9)]);
      const qs = steps.map((p) => p[1]), lo = Math.min(0, ...qs, Phi), hi = Math.max(0, ...qs, Phi), pd = 0.15 * Math.max(hi - lo, 0.5);
      const gB = L.fig(st.g3, { x: [0, Rmax], y: [lo - pd, hi + pd], aspect: 0.5, maxH: 220, xlabel: T(tx`size \(R\)`, tx`大きさ \(R\)`), ylabel: tx`\(\Phi\)` });
      gB.hline(0, { c: 'muted', dash: false, w: 0.8 });
      const stair = []; steps.forEach((p, i) => { if (i && p[1] !== steps[i - 1][1]) stair.push([p[0], steps[i - 1][1]]); stair.push(p); });
      gB.line(stair, { c: 'c2', w: 2 });
      for (let i = 1; i <= 22; i++) {
        const r = (Rmax * i) / 22.5; if (src.some((s) => Math.abs(surfRatio(shape, c, r, s.p) - 1) < 0.1)) continue;
        gB.dot(r, flux3(src, wind, shape, c, r, 1e-5), { c: 'c1', r: 3.6 });
      }
      gB.vline(R, { c: 'hl', w: 1.2 });
      if (!onSurf) gB.handle(R, Phi, { c: 'hl', axis: 'x', bounds: [0.3, Rmax, lo - pd, hi + pd], label: T('size of the surface', '面の大きさ'), onDrag: (x) => ctx.set('R', Math.round(x / 0.05) * 0.05) });

      st.leg.replaceChildren();
      L.legend(st.leg, [
        { c: 'pos', label: T(tx`source, or outward \(\mathbf F\cdot\mathbf n>0\)`, tx`わき出し、または外向き \(\mathbf F\cdot\mathbf n>0\)`) },
        { c: 'neg', label: T(tx`sink, or inward \(\mathbf F\cdot\mathbf n<0\)`, tx`吸い込み、または内向き \(\mathbf F\cdot\mathbf n<0\)`) },
        { c: 'ink', label: T('field lines', '力線') },
        { c: 'c1', kind: 'dot', label: T(tx`\(\Phi\) computed on the surface`, tx`面上で計算した \(\Phi\)`) },
        { c: 'c2', label: T('enclosed source strength', '囲まれた源の強さ') },
      ]);
      const note = onSurf ? T(tx`A source lies on the surface, where the field is infinite: the flux is not defined (squeezing it from either side gives half the charge in the limit).`, tx`点源が面の上にあり、そこで場は無限大です。流束は定義されません（両側から近づけた極限では電荷の半分になります）。`)
        : wind > 0 ? T(tx`The uniform wind carries as much in through one side as out through the other, so it adds nothing to \(\Phi\): only the enclosed sources count.`, tx`一様な風は一方の側から入るのと同じだけもう一方から出ていくので、\(\Phi\) には何も加えません。数えられるのは囲まれた源だけです。`)
          : T(tx`Away from the sources \(\nabla\cdot\mathbf F=0\), so by the divergence theorem the flux does not change as the surface is moved or reshaped, until it passes a source. For a single point charge this is Gauss's law.`, tx`点源から離れた所では \(\nabla\cdot\mathbf F=0\) なので、発散定理により、面を動かしたり形を変えたりしても流束は変わりません。変わるのは面が点源をまたぐときだけです。一つの点電荷についてのこの事実がガウスの法則です。`);
      ctx.readout([
        { k: T(tx`flux \(\Phi=\oiint\mathbf F\cdot d\mathbf S\)`, tx`流束 \(\Phi=\oiint\mathbf F\cdot d\mathbf S\)`), v: onSurf ? T('undefined', '定義されない') : tx`\(${fmt(Phi, 4)}\)`, tone: 'key' },
        { k: T(tx`enclosed \(\sum q_i\)`, tx`囲まれた \(\sum q_i\)`), v: tx`\(${fmt(Qin, 3)}\)`, tone: onSurf ? undefined : Math.abs(Phi - Qin) < 2e-3 ? 'good' : 'warn' },
        { k: T(tx`through the surface from \(q_1\), \(q_2\)`, tx`\(q_1\)、\(q_2\) から面を通る分`), v: tx`\(${fmt(per[0], 3)},\ ${fmt(per[1], 3)}\)` },
        { k: T('from the wind', '風による分'), v: tx`\(${fmt(windFlux, 4)}\)` },
        { k: T(tx`\(q_1\), \(q_2\) inside?`, tx`\(q_1\)、\(q_2\) は内側か`), v: ratios.map((r) => (r < 1 ? T('yes', 'はい') : T('no', 'いいえ'))).join(', ') },
      ], note);

      L.view3d(ctx, v, {
        host: st.v3, aspect: 1, maxH: 600, camera: [5.6, -7.8, 5.0], target: [0.1, 0, -0.2], fov: 33,
        label: T('3D view of a closed surface in the field of two point sources. Drag to rotate, drag the gold point to move the surface.', '二つの点源の場の中に置いた閉曲面の 3D 表示。ドラッグで回転、金色の点をドラッグすると面が動きます。'),
        init(S) {
          st.flat = false; st.userCam = false; st.camD = 0;
          S.controls.addEventListener('start', () => { st.userCam = true; });
          S.wrap.querySelector('.lab3d-reset')?.addEventListener('click', () => { st.userCam = false; st.camD = 0; S.invalidate(); });
          const THREE = S.THREE;
          st.surf = S.surface(() => [0, 0, 0], { u: [0, PI], v: [0, TAU], nu: 56, nv: 112, c: 'c1', opacity: 0.38, colour: () => S.colour('muted'), wire: true, wireEvery: 7, wireEveryV: 14, rough: 0.6, coat: 0 });
          st.faces = L.seq(6, () => S.surface(() => [0, 0, 0], { u: [-1, 1], v: [-1, 1], nu: 22, nv: 22, c: 'c1', opacity: 0.38, colour: () => S.colour('muted'), wire: true, wireEvery: 11, wireEveryV: 11, rough: 0.6, coat: 0 }));
          st.lines = S.lines([], { c: 'ink', opacity: S.dark ? 0.6 : 0.55, w: 1.5 });
          st.needles = S.lines([], { c: 'ink', opacity: 0.95, w: 1.8, colours: [] });
          st.tips = S.points([], { max: 240, r: 0.022, colours: [] });
          st.srcM = SRC_POS.map((p) => ({ pos: S.sphere(p, 0.1, { c: 'pos', glow: 0.5 }), neg: S.sphere(p, 0.1, { c: 'neg', glow: 0.5 }), zero: S.sphere(p, 0.06, { c: 'muted' }) }));
          st.srcL = SRC_POS.map((p, i) => S.label(i ? tx`\(q_2\)` : tx`\(q_1\)`, [p[0], p[1], p[2] + 0.22], { math: true, align: 'middle' }));
          st.phiL = S.label('', [0, 0, 0], { align: 'middle', c: 'ink' });
          st.hdl = S.handle([c[0], c[1], 0], { c: 'hl', r: 0.07, plane: [[0, 0, 1], [0, 0, 0]], bounds: [-2, 2, -1.5, 1.5], onDrag: (q) => { const x = clamp(Math.round(q.x / 0.05) * 0.05, -2, 2), y = clamp(Math.round(q.y / 0.05) * 0.05, -1.5, 1.5); ctx.set('cx', x, true); ctx.set('cy', y); return [x, y, 0]; } });
          void THREE;
        },
        update(S) {
          const { shape: sh, R: RR, c: cc, src: ss, wind: ww, Phi: PP } = st.cur;
          // the camera backs off so a large surface stays in the picture, until the reader turns the view
          { const reach = Math.max(2.3, Math.hypot(cc[0], cc[1]) + RR * (sh === 1 ? 1.5 : 1.25)), d = Math.max(10.8, 4.6 * reach);
            if (!st.userCam && !S.wrap.classList.contains('is-dragging') && Math.abs(d - st.camD) > 0.3) { const k = d / 10.8; S.look([5.6 * k, -7.8 * k, 5.0 * k], [0.1, 0, -0.2], true); st.camD = d; } }
          // samples of F.n on the surface, for the colour scale and the needles
          const needleAt = [];
          if (sh === 1) { for (let ax = 0; ax < 3; ax++) for (const sg of [1, -1]) for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const p = cc.slice(), n = [0, 0, 0]; p[ax] += sg * RR; p[(ax + 1) % 3] += RR * (-0.75 + 0.5 * i); p[(ax + 2) % 3] += RR * (-0.75 + 0.5 * j); n[ax] = sg; needleAt.push([p, n]); } }
          else for (let i = 0; i < 9; i++) { const th = ((i + 0.5) / 9) * PI, nph = Math.max(6, Math.round(20 * Math.sin(th))); for (let j = 0; j < nph; j++) { const ph = ((j + 0.5 * (i % 2)) / nph) * TAU, p = surfPoint(sh, cc, RR, th, ph), n = surfNormal(sh, cc, RR, th, ph), m = Math.hypot(...n); needleAt.push([p, n.map((x) => x / m)]); } }
          const fn = (p, n) => { const F = field3(ss, ww, p); return F[0] * n[0] + F[1] * n[1] + F[2] * n[2]; };
          const vals = needleAt.map(([p, n]) => fn(p, n)), mags = vals.map(Math.abs).filter(Number.isFinite).sort((a, b) => a - b);
          const scale = Math.max(mags[Math.floor(0.9 * (mags.length - 1))] || 0, 1e-6);
          const col = (val) => S.cmap.div(clamp(val / scale, -1, 1));
          if (sh === 1) {
            st.surf.visible = false;
            st.faces.forEach((m, idx) => { const ax = idx >> 1, sg = idx % 2 ? -1 : 1, n = [0, 0, 0]; n[ax] = sg; m.visible = true;
              const P = (u, w) => { const p = cc.slice(); p[ax] += sg * RR; p[(ax + 1) % 3] += RR * u; p[(ax + 2) % 3] += RR * w; return p; };
              m.update(P, (u, w, p) => col(fn(p, n))); });
          } else {
            st.faces.forEach((m) => { m.visible = false; });
            st.surf.visible = true;
            st.surf.update((th, ph) => surfPoint(sh, cc, RR, Math.min(PI - 1e-4, Math.max(1e-4, th)), ph), (th, ph, p) => { const t2 = Math.min(PI - 1e-4, Math.max(1e-4, th)), n = surfNormal(sh, cc, RR, t2, ph), m = Math.hypot(...n); return col(fn(p, n.map((x) => x / m))); });
          }
          const segs = [], cols = [], tips = [], tcols = [], Lmax = 0.3;
          needleAt.forEach(([p, n], i) => { const val = vals[i]; if (!Number.isFinite(val)) return; const len = Lmax * clamp(val / scale, -1, 1); if (Math.abs(len) < 0.02) return; const q = [p[0] + len * n[0], p[1] + len * n[1], p[2] + len * n[2]], cl = S.colour(val > 0 ? 'pos' : 'neg'); segs.push([p, q]); cols.push(cl); tips.push(q); tcols.push(cl); });
          st.needles.update(segs, cols); st.tips.update(tips, tcols);
          const fl = fieldLines(ss, ww, 10, 4.3), lsegs = [];
          for (const ln of fl) for (let i = 0; i + 1 < ln.pts.length; i++) lsegs.push([ln.pts[i], ln.pts[i + 1]]);
          st.lines.update(lsegs);
          ss.forEach((s, i) => { const m = st.srcM[i], r = 0.07 + 0.06 * Math.sqrt(Math.abs(s.q)); m.pos.visible = s.q > 0; m.neg.visible = s.q < 0; m.zero.visible = s.q === 0; m.pos.scale.setScalar(r); m.neg.scale.setScalar(r); st.srcL[i].set(null, tx`\(q_${i + 1}=${fmt(s.q, 2)}\)`); });
          const top = sh === 1 ? RR : sh === 2 ? RR * blobR(0, 0) : RR;
          st.phiL.set([cc[0], cc[1], top + 0.28], onSurfNow(st.cur) ? '' : tx`\(\Phi=${fmt(PP, 3)}\)`);
          st.hdl.at([cc[0], cc[1], 0]);
          S.invalidate();
        },
        fallback() {
          st.flat = true;
          drawSlice(st.v3, 460);
          L.h('p', 'lab-cap', st.v3, T(tx`The same field and surface in the plane \(z=0\), which contains both sources.`, tx`両方の点源を含む平面 \(z=0\) での同じ場と面です。`));
        },
      });
    },
  };
  const onSurfNow = (cur) => cur.src.some((s) => Math.abs(surfRatio(cur.shape, cur.c, cur.R, s.p) - 1) < 0.03);
})();
