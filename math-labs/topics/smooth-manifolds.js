'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const TAU = 2 * Math.PI, DEG = Math.PI / 180;
  // a number for TeX: plain decimals, scientific notation as \times10^{k}
  const nt = (x, d = 3) => {
    if (!Number.isFinite(x)) return '\\infty';
    const a = Math.abs(x);
    if (a < 1e-12) return '0';
    if (a !== 0 && (a >= 1e5 || a < 1e-3)) { const e = Math.floor(Math.log10(a)); return `${(x / 10 ** e).toFixed(2)}\\times10^{${e}}`; }
    const r = +x.toFixed(d); return String(Object.is(r, -0) ? 0 : r);
  };

  /* ---------------- models (no DOM) ----------------
   * 1. The unit sphere with its two stereographic charts onto the equatorial plane: sigma_N projects from the north
   *    pole, sigma_S from the south pole. On the overlap (both poles removed) sigma_S o sigma_N^{-1}(w) = w/|w|^2 = 1/conj(w),
   *    the inversion in the unit circle, smooth with Jacobian determinant -1/|w|^4. A circle n.x = d on the sphere goes to
   *    a circle in each chart, or to a line when it passes through the pole of projection.
   * 2. The torus T^2 = S^1 x S^1 with angle coordinates (theta, phi) and the map F into R^3 that builds the torus of
   *    revolution with radii R and r. dF_p sends (a, b) to a F_theta + b F_phi; its image is the tangent plane. Curves with
   *    the same velocity at p (they may bend differently) have image curves with the same velocity dF_p(v): the secants
   *    (F(gamma(h)) - F(p))/h all tend to it. For R = r (the horn torus) dF has rank 1 on the circle phi = pi.
   * 3. Tangent vector fields on the unit sphere and on a torus (R = 2, r = 0.8): rotations, gradients of height
   *    functions, the gradient of x^2 - y^2, and the pushforward of a constant field through a stereographic chart
   *    (one zero, of index 2). Each can be turned through a fixed angle beta in every tangent plane, X -> cos b X + sin b n x X,
   *    which moves no zero. The index of a zero, and the total index inside a test loop, is the winding number of the
   *    field read in a chart centered on the loop. Poincare-Hopf: the indices add up to chi = 2 on the sphere, 0 on the torus.
   */
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = (a) => Math.hypot(a[0], a[1], a[2]);
  const unit = (a) => { const l = norm(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const frame = (n) => { const a = Math.abs(n[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], e1 = unit(cross(a, n)); return [e1, cross(n, e1)]; };
  const latlon = (lat, lon) => [Math.cos(lat) * Math.cos(lon), Math.cos(lat) * Math.sin(lon), Math.sin(lat)];
  const eastNorth = (lat, lon) => [[-Math.sin(lon), Math.cos(lon), 0], [-Math.sin(lat) * Math.cos(lon), -Math.sin(lat) * Math.sin(lon), Math.cos(lat)]];
  const wrapPi = (x) => x - TAU * Math.round(x / TAU);
  const wrap2Pi = (x) => ((x % TAU) + TAU) % TAU;

  /* 1. stereographic atlas */
  const stereoN = (p) => [p[0] / (1 - p[2]), p[1] / (1 - p[2])];
  const stereoS = (p) => [p[0] / (1 + p[2]), p[1] / (1 + p[2])];
  const invN = (w) => { const s = w[0] * w[0] + w[1] * w[1]; return [(2 * w[0]) / (1 + s), (2 * w[1]) / (1 + s), (s - 1) / (s + 1)]; };
  const invS = (w) => { const s = w[0] * w[0] + w[1] * w[1]; return [(2 * w[0]) / (1 + s), (2 * w[1]) / (1 + s), (1 - s) / (1 + s)]; };
  const transition = (w) => { const s = w[0] * w[0] + w[1] * w[1]; return [w[0] / s, w[1] / s]; };
  const transitionJac = (w) => { const [u, v] = w, s = u * u + v * v; return [[(v * v - u * u) / (s * s), (-2 * u * v) / (s * s)], [(-2 * u * v) / (s * s), (u * u - v * v) / (s * s)]]; };
  const det2 = (J) => J[0][0] * J[1][1] - J[0][1] * J[1][0];
  // lengths at w are stretched by this factor under the inverse chart: sigma^{-1} is conformal
  const conformal = (w) => 2 / (1 + w[0] * w[0] + w[1] * w[1]);
  // the circle on the sphere with center c (lat, lon) and angular radius alpha, parameter t measured from east toward north
  const sphereCircle = (lat, lon, alpha) => {
    const c = latlon(lat, lon), [e, n] = eastNorth(lat, lon), ca = Math.cos(alpha), sa = Math.sin(alpha);
    return (t) => [c[0] * ca + sa * (Math.cos(t) * e[0] + Math.sin(t) * n[0]), c[1] * ca + sa * (Math.cos(t) * e[1] + Math.sin(t) * n[1]), c[2] * ca + sa * (Math.cos(t) * e[2] + Math.sin(t) * n[2])];
  };
  const circleParam = (lat, lon, q) => { const [e, n] = eastNorth(lat, lon); return wrap2Pi(Math.atan2(dot(q, n), dot(q, e))); };
  // image of the circle {x on S^2 : n.x = d} in chart N or S: {line, a, b} with a.w = b, or {c, R}
  function chartImage(n, d, chart) {
    const A = chart === 'N' ? n[2] - d : -(n[2] + d), C = chart === 'N' ? -(n[2] + d) : n[2] - d;
    if (Math.abs(A) < 1e-9) return { line: true, a: [2 * n[0], 2 * n[1]], b: -C };
    const c = [-n[0] / A, -n[1] / A];
    return { line: false, c, R: Math.sqrt(Math.max(0, c[0] * c[0] + c[1] * c[1] - C / A)) };
  }

  /* 2. the torus of revolution as the image of S^1 x S^1 */
  const torus = (R, r) => ({
    R, r,
    F: (th, ph) => [(R + r * Math.cos(ph)) * Math.cos(th), (R + r * Math.cos(ph)) * Math.sin(th), r * Math.sin(ph)],
    Fth: (th, ph) => [-(R + r * Math.cos(ph)) * Math.sin(th), (R + r * Math.cos(ph)) * Math.cos(th), 0],
    Fph: (th, ph) => [-r * Math.sin(ph) * Math.cos(th), -r * Math.sin(ph) * Math.sin(th), r * Math.cos(ph)],
    normal: (th, ph) => [Math.cos(ph) * Math.cos(th), Math.cos(ph) * Math.sin(th), Math.sin(ph)],
    coords: (p) => [Math.atan2(p[1], p[0]), Math.atan2(p[2], Math.hypot(p[0], p[1]) - R)],
  });
  const dF = (Tq, th, ph, v) => add(mul(Tq.Fth(th, ph), v[0]), mul(Tq.Fph(th, ph), v[1]));
  const metric = (Tq, ph) => [[(Tq.R + Tq.r * Math.cos(ph)) ** 2, 0], [0, Tq.r * Tq.r]];
  const rankDF = (Tq, ph) => (Math.abs(Tq.R + Tq.r * Math.cos(ph)) < 1e-9 ? 1 : 2);
  // three curves through p with velocity v: straight, and bent either way by k t^2 times v turned through 90 degrees
  const curveK = (p, v, k) => (t) => [p[0] + t * v[0] - k * t * t * v[1], p[1] + t * v[1] + k * t * t * v[0]];
  const secant = (Tq, gam, h) => mul(sub(Tq.F(...gam(h)), Tq.F(...gam(0))), 1 / h);
  // area of the torus as the integral of sqrt(det g) over the square (midpoint rule)
  const torusArea = (Tq, n = 400) => { let s = 0; for (let j = 0; j < n; j++) { const ph = ((j + 0.5) * TAU) / n, g = metric(Tq, ph); s += Math.sqrt(g[0][0] * g[1][1]); } return s * (TAU / n) * TAU; };

  /* 3. vector fields, zeros and indices */
  const R3 = 2, r3 = 0.8, T3 = torus(R3, r3);
  const onSphere = (mode) => mode < 4;
  function baseField(mode, p) {
    switch (mode) {
      case 0: return [-p[1], p[0], 0];
      case 1: return sub([0, 0, 1], mul(p, p[2]));
      case 2: { const g = [2 * p[0], -2 * p[1], 0]; return sub(g, mul(p, dot(g, p))); }
      case 3: return [1 - p[2] - p[0] * p[0], -p[0] * p[1], p[0] * (1 - p[2])];
      case 4: return [-p[1], p[0], 0];
      default: { const [th, ph] = T3.coords(p), n = T3.normal(th, ph); return sub([1, 0, 0], mul(n, n[0])); }
    }
  }
  const surfNormal = (mode, p) => (onSphere(mode) ? unit(p) : T3.normal(...T3.coords(p)));
  const field = (mode, beta, p) => { const X = baseField(mode, p), n = surfNormal(mode, p); return add(mul(X, Math.cos(beta)), mul(cross(n, X), Math.sin(beta))); };
  const project = (mode, p) => (onSphere(mode) ? unit(p) : T3.F(...T3.coords(p)));
  const ZEROS = [
    [{ p: [0, 0, 1], i: 1 }, { p: [0, 0, -1], i: 1 }],
    [{ p: [0, 0, 1], i: 1 }, { p: [0, 0, -1], i: 1 }],
    [{ p: [1, 0, 0], i: 1 }, { p: [-1, 0, 0], i: 1 }, { p: [0, 1, 0], i: 1 }, { p: [0, -1, 0], i: 1 }, { p: [0, 0, 1], i: -1 }, { p: [0, 0, -1], i: -1 }],
    [{ p: [0, 0, 1], i: 2 }],
    [],
    [{ p: T3.F(0, 0), i: 1 }, { p: T3.F(Math.PI, 0), i: 1 }, { p: T3.F(0, Math.PI), i: -1 }, { p: T3.F(Math.PI, Math.PI), i: -1 }],
  ];
  const CHI = [2, 2, 2, 2, 0, 0];
  // a chart centered on c in which the test loop of radius rho is the unit circle
  function loopChart(mode, c, rho) {
    if (onSphere(mode)) {
      const n = unit(c), [e1, e2] = frame(n), k = Math.tan(rho / 2);
      const q = (p) => [dot(p, e1), dot(p, e2), -dot(p, n)];
      return {
        fwd: (p) => { const Q = q(p), den = 1 - Q[2]; return [Q[0] / den / k, Q[1] / den / k]; },
        inv: (xi) => { const Q = invN([xi[0] * k, xi[1] * k]); return add(add(mul(e1, Q[0]), mul(e2, Q[1])), mul(n, -Q[2])); },
        push: (p, X) => { const Q = q(p), V = q(X), den = 1 - Q[2]; return [(V[0] * den + Q[0] * V[2]) / (den * den * k), (V[1] * den + Q[1] * V[2]) / (den * den * k)]; },
      };
    }
    const [th0, ph0] = T3.coords(c), a = (R3 + r3 * Math.cos(ph0)) / rho, b = r3 / rho;
    return {
      fwd: (p) => { const [th, ph] = T3.coords(p); return [wrapPi(th - th0) * a, wrapPi(ph - ph0) * b]; },
      inv: (xi) => T3.F(th0 + xi[0] / a, ph0 + xi[1] / b),
      push: (p, X) => { const [th, ph] = T3.coords(p), Ft = T3.Fth(th, ph), Fp = T3.Fph(th, ph); return [(dot(X, Ft) / dot(Ft, Ft)) * a, (dot(X, Fp) / dot(Fp, Fp)) * b]; },
    };
  }
  // winding number of the field read in the loop's chart, once round the loop counterclockwise
  function winding(mode, beta, c, rho, N = 480) {
    const ch = loopChart(mode, c, rho), ang = [];
    let prev = null, tot = 0, minMag = Infinity;
    for (let i = 0; i <= N; i++) {
      const s = (TAU * i) / N, p = ch.inv([Math.cos(s), Math.sin(s)]), X = field(mode, beta, p), V = ch.push(p, X);
      minMag = Math.min(minMag, norm(X));
      const a = Math.atan2(V[1], V[0]);
      if (prev !== null) tot += wrapPi(a - prev);
      prev = a; ang.push([s, tot / TAU]);
    }
    return { w: Math.round(tot / TAU) + 0, raw: tot / TAU, ang, minMag };
  }
  const indexAt = (mode, beta, z) => winding(mode, beta, z.p, 0.06, 360).w;
  const enclosed = (mode, c, rho) => { const ch = loopChart(mode, c, rho); return ZEROS[mode].filter((z) => { if (onSphere(mode) && dot(unit(c), z.p) < -0.999) return false; const xi = ch.fwd(z.p); return Math.hypot(xi[0], xi[1]) < 1; }); };
  // a streamline traced at unit speed (RK4, projected back to the surface), stopping near a zero
  function streamline(mode, beta, p0, h, steps) {
    const dir = (p) => { const X = field(mode, beta, p), m = norm(X); return m < 0.02 ? null : mul(X, 1 / m); };
    const pts = [p0]; let p = p0;
    for (let i = 0; i < steps; i++) {
      const k1 = dir(p); if (!k1) break;
      const k2 = dir(project(mode, add(p, mul(k1, h / 2)))); if (!k2) break;
      const k3 = dir(project(mode, add(p, mul(k2, h / 2)))); if (!k3) break;
      const k4 = dir(project(mode, add(p, mul(k3, h)))); if (!k4) break;
      p = project(mode, add(p, mul(add(add(k1, mul(k2, 2)), add(mul(k3, 2), k4)), h / 6)));
      pts.push(p);
    }
    return pts;
  }
  const fib = (n) => Array.from({ length: n }, (_, i) => { const z = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - z * z), a = i * Math.PI * (3 - Math.sqrt(5)); return [r * Math.cos(a), r * Math.sin(a), z]; });
  const seedsFor = (mode) => (onSphere(mode) ? fib(44) : Array.from({ length: 40 }, (_, i) => T3.F(((i % 10) + 0.5 * Math.floor(i / 10)) * TAU / 10, (Math.floor(i / 10) + 0.5) * TAU / 4)));
  // the sphere param used by the loop controls: lc1 = longitude, lc2 = angle along the meridian circle from the north pole
  const loopCenter = (mode, lc1, lc2) => (onSphere(mode) ? [Math.sin(lc2) * Math.cos(lc1), Math.sin(lc2) * Math.sin(lc1), Math.cos(lc2)] : T3.F(lc1, lc2));

  const M = {
    add, sub, mul, dot, cross, norm, unit, frame, latlon,
    stereoN, stereoS, invN, invS, transition, transitionJac, det2, conformal, sphereCircle, circleParam, chartImage,
    torus, dF, metric, rankDF, curveK, secant, torusArea,
    T3, baseField, field, surfNormal, project, ZEROS, CHI, loopChart, winding, indexAt, enclosed, streamline, loopCenter,
  };
  (window.LabModels = window.LabModels || {})['smooth-manifolds'] = M;

  /* ---------------- shared drawing helpers ---------------- */
  // split a sampled curve into runs that stay inside |w| < lim and do not jump (a chart sends the pole to infinity)
  function runs(pts, lim, jump = 1.2) {
    const out = []; let cur = [];
    for (const q of pts) {
      const ok = q && Number.isFinite(q[0]) && Number.isFinite(q[1]) && Math.hypot(q[0], q[1]) < lim;
      if (ok && cur.length && Math.hypot(q[0] - cur[cur.length - 1][0], q[1] - cur[cur.length - 1][1]) > jump) { if (cur.length > 1) out.push(cur); cur = []; }
      if (ok) cur.push(q); else { if (cur.length > 1) out.push(cur); cur = []; }
    }
    if (cur.length > 1) out.push(cur);
    return out;
  }
  // an orthographic view for the 2D fallbacks: camera direction from azimuth and elevation
  const viewer = (az, el) => {
    const d = [Math.cos(el) * Math.cos(az), Math.cos(el) * Math.sin(az), Math.sin(el)], right = [-Math.sin(az), Math.cos(az), 0], up = cross(d, right);
    return { d, P: (p) => [dot(p, right), dot(p, up)], front: (n) => dot(n, d) > 0 };
  };
  // parameter lines of a surface, front-facing parts only
  function wire(f, V, fn, nrm, nLines, c = 'muted') {
    for (let k = 0; k < 2; k++) for (let i = 0; i < nLines[k]; i++) {
      const a = (TAU * i) / nLines[k], seg = [];
      for (let j = 0; j <= 96; j++) {
        const b = (TAU * j) / 96, uv = k ? [b, a] : [a, b], p = fn(...uv);
        if (V.front(nrm(...uv))) seg.push(V.P(p)); else { if (seg.length > 1) f.line(seg.slice(), { c, w: 0.8, op: 0.55 }); seg.length = 0; }
      }
      if (seg.length > 1) f.line(seg, { c, w: 0.8, op: 0.55 });
    }
  }

  /* ================= 1. an atlas for the sphere (3D) ================= */
  const BOX = 2.6, RD = 2.8;
  const wTex = (w) => (w && Number.isFinite(w[0]) && Math.hypot(w[0], w[1]) < 1e6 ? tx`(${nt(w[0], 3)},\ ${nt(w[1], 3)})` : tx`\infty`);
  function atlasState(v) {
    const lat = clamp(v.lat, -90, 90) * DEG, lon = clamp(v.lon, -180, 180) * DEG, alpha = clamp(v.rad, 2, 90) * DEG, t = wrap2Pi(v.t * DEG);
    const circ = sphereCircle(lat, lon, alpha), c = latlon(lat, lon), d = Math.cos(alpha), p = circ(t);
    const sam = Array.from({ length: 721 }, (_, i) => circ((TAU * i) / 720));
    const atN = Math.abs(p[2] - 1) < 1e-9, atS = Math.abs(p[2] + 1) < 1e-9;
    return { lat, lon, alpha, t, circ, c, d, p, sam, w: atN ? null : stereoN(p), w2: atS ? null : stereoS(p), imgN: chartImage(c, d, 'N'), imgS: chartImage(c, d, 'S') };
  }
  const imgText = (im, prime) => (im.line
    ? T(tx`a line \(${nt(im.a[0], 2)}\,${prime ? "u'" : 'u'}${im.a[1] < 0 ? '-' : '+'}${nt(Math.abs(im.a[1]), 2)}\,${prime ? "v'" : 'v'}=${nt(im.b, 2)}\)`, tx`直線 \(${nt(im.a[0], 2)}\,${prime ? "u'" : 'u'}${im.a[1] < 0 ? '-' : '+'}${nt(Math.abs(im.a[1]), 2)}\,${prime ? "v'" : 'v'}=${nt(im.b, 2)}\)`)
    : T(tx`a circle, center \((${nt(im.c[0], 2)},${nt(im.c[1], 2)})\), radius \(${nt(im.R, 3)}\)`, tx`円（中心 \((${nt(im.c[0], 2)},${nt(im.c[1], 2)})\)、半径 \(${nt(im.R, 3)}\)）`));

  function drawCharts(ctx, st) {
    const cur = st.cur;
    st.g2.replaceChildren();
    const nearestT = (chart, x, y) => {
      let best = 0, bd = Infinity;
      cur.sam.forEach((q, i) => { const w = chart(q); const dd = (w[0] - x) ** 2 + (w[1] - y) ** 2; if (dd < bd) { bd = dd; best = i; } });
      return Math.round(((best / 720) * 360) % 360);
    };
    [['N', stereoN, cur.w, 'c1'], ['S', stereoS, cur.w2, 'c2']].forEach(([nm, chart, w, col], k) => {
      L.setText(L.h('p', 'lab-cap', st.g2), k === 0
        ? T(tx`Chart \(\sigma_N\) on \(U_N=S^2\setminus\{N\}\). The origin is \(S\); the dashed circle is the equator.`, tx`座標近傍 \(U_N=S^2\setminus\{N\}\) 上のチャート \(\sigma_N\)。原点が \(S\)、破線の円が赤道です。`)
        : T(tx`Chart \(\sigma_S\) on \(U_S=S^2\setminus\{S\}\). The faint circles are the grid lines of \(\sigma_N\) carried over by \(w\mapsto 1/\bar w\).`, tx`座標近傍 \(U_S=S^2\setminus\{S\}\) 上のチャート \(\sigma_S\)。薄い円は \(\sigma_N\) の格子線を \(w\mapsto 1/\bar w\) で移したものです。`));
      const f = L.fig(L.h('div', '', st.g2), { x: [-BOX, BOX], y: [-BOX, BOX], equal: true, maxH: 290, xlabel: k ? tx`\(u'\)` : tx`\(u\)`, ylabel: k ? tx`\(v'\)` : tx`\(v\)` });
      for (const g of [-2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2]) {
        if (k === 0) { f.vline(g, { c: 'c1', w: 0.8, op: 0.22 }); f.hline(g, { c: 'c1', w: 0.8, op: 0.22 }); }
        else { if (Math.abs(g) === 1.5) continue; const r0 = 1 / (2 * Math.abs(g)); f.circle(1 / (2 * g), 0, r0, { c: 'c1', w: 0.8, op: 0.22 }); f.circle(0, 1 / (2 * g), r0, { c: 'c1', w: 0.8, op: 0.22 }); }
      }
      f.line(L.sample(0, TAU, 160, (s) => [Math.cos(s), Math.sin(s)]), { c: 'muted', w: 1.2, dash: '4 3' });
      f.dot(0, 0, { c: 'ink', r: 3.4 });
      f.text(0.12, -0.3, k ? tx`\(N\)` : tx`\(S\)`, { small: true, anchor: 'start' });
      for (const run of runs(cur.sam.map(chart), BOX * 1.6)) f.line(run, { c: col, w: 2.6 });
      if (w && Math.abs(w[0]) < BOX && Math.abs(w[1]) < BOX) {
        f.handle(w[0], w[1], { c: 'hl', label: T('the point p', '点 p'), onDrag: (x, y) => { const td = nearestT(chart, x, y); if (td !== Math.round(v_t(st))) ctx.set('t', td); } });
        f.text(w[0], w[1], k ? tx`\(w'\)` : tx`\(w\)`, { dx: 9, dy: -9, small: true, anchor: 'start' });
      } else {
        const ang = w ? Math.atan2(w[1], w[0]) : 0;
        if (w) f.arrow([0.8 * BOX * Math.cos(ang) * 0.82, 0.8 * BOX * Math.sin(ang) * 0.82], [0.8 * BOX * Math.cos(ang), 0.8 * BOX * Math.sin(ang)], { c: 'hl', w: 2.2 });
      }
    });
  }
  const v_t = (st) => st.cur.t / DEG;

  function drawAtlasFlat(st) {
    const cur = st.cur, V = viewer(-0.95, 0.5);
    st.v3.replaceChildren();
    const f = L.fig(st.v3, { x: [-3.1, 3.1], y: [-2.2, 2.2], equal: true, axes: false, maxH: 460 });
    f.line(L.sample(0, TAU, 160, (s) => V.P([RD * Math.cos(s), RD * Math.sin(s), 0])), { c: 'muted', w: 1 });
    f.line(L.sample(0, TAU, 160, (s) => V.P([Math.cos(s), Math.sin(s), 0])), { c: 'muted', w: 1, dash: '4 3' });
    wire(f, V, (u, w) => [Math.sin(w) * Math.cos(u), Math.sin(w) * Math.sin(u), Math.cos(w)], (u, w) => [Math.sin(w) * Math.cos(u), Math.sin(w) * Math.sin(u), Math.cos(w)], [12, 12]);
    const front = cur.sam.map((q) => (V.front(q) ? V.P(q) : null));
    let seg = []; for (const q of front) { if (q) seg.push(q); else { if (seg.length > 1) f.line(seg, { c: 'c3', w: 2.6 }); seg = []; } } if (seg.length > 1) f.line(seg, { c: 'c3', w: 2.6 });
    for (const [chart, col] of [[stereoN, 'c1'], [stereoS, 'c2']]) for (const run of runs(cur.sam.map(chart), RD)) f.line(run.map((w) => V.P([w[0], w[1], 0])), { c: col, w: 2 });
    const N = [0, 0, 1], S = [0, 0, -1];
    if (cur.w) f.line([V.P(N), V.P([cur.w[0], cur.w[1], 0])], { c: 'c1', w: 1, op: 0.7 });
    if (cur.w2) f.line([V.P(S), V.P([cur.w2[0], cur.w2[1], 0])], { c: 'c2', w: 1, op: 0.7 });
    f.dot(...V.P(N), { c: 'ink', r: 3.5 }); f.dot(...V.P(S), { c: 'ink', r: 3.5 });
    f.text(...V.P([0, 0, 1.18]), tx`\(N\)`, { small: true }); f.text(...V.P([0, 0, -1.28]), tx`\(S\)`, { small: true });
    f.dot(...V.P(cur.p), { c: 'hl', r: 6 });
    L.setText(st.cap1, T(tx`The sphere and the equatorial plane seen from the side (the 3D view is not available here; hidden parts of the sphere are left out). Teal is the circle on the sphere, blue its image under \(\sigma_N\), orange under \(\sigma_S\); both rays through \(p\) meet the plane on one ray from the origin.`, tx`球面と赤道面を横から見た図です（ここでは 3D 表示が使えないため、球面の裏側は省いています）。青緑が球面上の円、青が \(\sigma_N\) による像、オレンジが \(\sigma_S\) による像です。\(p\) を通る二本の光線は、原点から出る同じ半直線上で平面と交わります。`));
  }

  D['sm-sphere-atlas'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const cur = (st.cur = atlasState(v));
      L.setText(st.cap1, T(tx`The plane \(z=0\) cuts the unit sphere along the equator. A ray from the north pole \(N\) through \(p\) meets the plane at \(\sigma_N(p)\) (blue), a ray from \(S\) at \(\sigma_S(p)\) (orange). Drag the teal handle to move the circle, the gold one to move \(p\) along it; drag elsewhere to turn the view.`, tx`平面 \(z=0\) が単位球面を赤道で切っています。北極 \(N\) から \(p\) を通る光線は平面と \(\sigma_N(p)\)（青）で、\(S\) からの光線は \(\sigma_S(p)\)（オレンジ）で交わります。青緑のハンドルで円を、金色のハンドルで円上の \(p\) を動かせます。それ以外の場所をドラッグすると視点が回ります。`));
      drawCharts(ctx, st);
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c3', label: T('a circle on the sphere', '球面上の円') }, { c: 'c1', label: T(tx`its image under \(\sigma_N\)`, tx`\(\sigma_N\) による像`) }, { c: 'c2', label: T(tx`its image under \(\sigma_S\)`, tx`\(\sigma_S\) による像`) }, { c: 'hl', kind: 'dot', label: T(tx`the point \(p\)`, tx`点 \(p\)`) }]);
      const tr = cur.w && Math.hypot(...cur.w) > 1e-9 ? transition(cur.w) : null;
      const s2 = cur.w ? cur.w[0] ** 2 + cur.w[1] ** 2 : NaN;
      const agree = tr && cur.w2 && Math.hypot(tr[0] - cur.w2[0], tr[1] - cur.w2[1]) < 1e-6 * (1 + Math.hypot(...tr));
      const throughN = cur.imgN.line, throughS = cur.imgS.line;
      ctx.readout([
        { k: tx`\(p\)`, v: tx`\((${nt(cur.p[0], 3)},\ ${nt(cur.p[1], 3)},\ ${nt(cur.p[2], 3)})\)` },
        { k: tx`\(w=\sigma_N(p)\)`, v: tx`\(${wTex(cur.w)}\)`, tone: 'key' },
        { k: tx`\(w'=\sigma_S(p)\)`, v: tx`\(${wTex(cur.w2)}\)`, tone: 'key' },
        { k: tx`\(1/\bar w=w/|w|^2\)`, v: tr ? tx`\(${wTex(tr)}\)` : T('undefined at a pole', '極では定義されません'), tone: agree ? 'good' : undefined },
        { k: tx`\(\det D(\sigma_S\circ\sigma_N^{-1})\)`, v: tr ? tx`\(-1/|w|^4=${nt(-1 / (s2 * s2), 4)}\)` : T('not in the overlap', '重なりの外') },
        { k: T(tx`image in \(U_N\)`, tx`\(U_N\) での像`), v: imgText(cur.imgN, false) },
        { k: T(tx`image in \(U_S\)`, tx`\(U_S\) での像`), v: imgText(cur.imgS, true) },
      ], throughN || throughS
        ? T(tx`The circle passes through \(${throughN ? 'N' : 'S'}\), the one point that the chart \(\sigma_${throughN ? 'N' : 'S'}\) leaves out, so its image there is a line: the circle closes up only at infinity. The other chart sees the whole circle.`, tx`円は \(${throughN ? 'N' : 'S'}\) を通ります。そこはチャート \(\sigma_${throughN ? 'N' : 'S'}\) が除く唯一の点なので、そのチャートでの像は直線になり、円は無限遠でしか閉じません。もう一方のチャートは円全体を写します。`)
        : T(tx`Each chart covers all of the sphere but one pole. On the overlap the coordinates are related by \(w'=w/|w|^2\), inversion in the unit circle: smooth, with a smooth inverse (itself), so the two charts form a smooth atlas.`, tx`どちらのチャートも片方の極を除いて球面全体を覆います。重なりでは二つの座標は \(w'=w/|w|^2\)、つまり単位円に関する反転で結ばれます。これは滑らかで、逆写像（自分自身）も滑らかなので、二つのチャートは滑らかなアトラスをなします。`));

      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.82, maxH: 520, camera: [4.6, -6.1, 3.3], target: [0, 0, -0.15], fov: 30,
        label: T('The unit sphere on the equatorial plane. Drag the teal handle to move the circle and the gold handle to move p.', '赤道面上の単位球面。青緑のハンドルで円を、金色のハンドルで p を動かせます。'),
        init(S) {
          st.flat = false; const THREE = S.THREE;
          const ball = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 80), S.mat('#eeebe4', { rough: 0.42, coat: 0.45, coatRough: 0.2 }));
          ball.castShadow = true; ball.receiveShadow = true; S.add(ball);
          const grat = [];
          for (let k = 1; k < 6; k++) { const z = Math.cos((k * Math.PI) / 6), rr = Math.sin((k * Math.PI) / 6) * 1.002; for (let j = 0; j < 96; j++) { const a = (TAU * j) / 96, b = (TAU * (j + 1)) / 96; grat.push([[rr * Math.cos(a), rr * Math.sin(a), z * 1.002], [rr * Math.cos(b), rr * Math.sin(b), z * 1.002]]); } }
          for (let k = 0; k < 12; k++) { const lo = (TAU * k) / 12; for (let j = 0; j < 48; j++) { const a = (Math.PI * j) / 48, b = (Math.PI * (j + 1)) / 48; grat.push([mul(latlon(Math.PI / 2 - a, lo), 1.002), mul(latlon(Math.PI / 2 - b, lo), 1.002)]); } }
          S.lines(grat, { c: 'ink', opacity: 0.32, w: 1 });
          const plate = S.disc([0, 0, 0], [0, 0, 1], RD, { c: 'c1', opacity: 0.1, rough: 0.2 }); plate.castShadow = false; plate.receiveShadow = true;
          const pg = [];
          for (const rr of [0.5, 1.5, 2, 2.5]) for (let j = 0; j < 128; j++) { const a = (TAU * j) / 128, b = (TAU * (j + 1)) / 128; pg.push([[rr * Math.cos(a), rr * Math.sin(a), 0.002], [rr * Math.cos(b), rr * Math.sin(b), 0.002]]); }
          for (let k = 0; k < 12; k++) { const a = (TAU * k) / 12; pg.push([[0, 0, 0.002], [RD * Math.cos(a), RD * Math.sin(a), 0.002]]); }
          S.lines(pg, { c: 'muted', opacity: 0.35, w: 1 });
          const eq = []; for (let j = 0; j < 160; j++) { const a = (TAU * j) / 160, b = (TAU * (j + 1)) / 160; eq.push([[Math.cos(a), Math.sin(a), 0.003], [Math.cos(b), Math.sin(b), 0.003]]); }
          S.lines(eq, { c: 'ink', opacity: 0.55, w: 1.6 });
          const rim = []; for (let j = 0; j < 160; j++) { const a = (TAU * j) / 160, b = (TAU * (j + 1)) / 160; rim.push([[RD * Math.cos(a), RD * Math.sin(a), 0], [RD * Math.cos(b), RD * Math.sin(b), 0]]); }
          S.lines(rim, { c: 'muted', opacity: 0.6, w: 1.2 });
          st.curve = S.tube([[0, 0, 1], [0, 0, 1.01]], { r: 0.02, c: 'c3', closed: true });
          st.imN = S.lines([], { c: 'c1', opacity: 1, w: 3 }); st.imS = S.lines([], { c: 'c2', opacity: 1, w: 3 });
          st.rayN = S.lines([], { c: 'c1', opacity: 0.85, w: 1.6 }); st.rayS = S.lines([], { c: 'c2', opacity: 0.85, w: 1.6 });
          st.dN = S.sphere([0, 0, 0], 0.045, { c: 'c1' }); st.dS = S.sphere([0, 0, 0], 0.045, { c: 'c2' });
          S.sphere([0, 0, 1], 0.04, { c: 'ink' }); S.sphere([0, 0, -1], 0.04, { c: 'ink' });
          S.label(tx`\(N\)`, [0, 0, 1.12], { math: true }); S.label(tx`\(S\)`, [0, 0, -1.08], { math: true, occlude: true });
          st.lw = S.label(tx`\(\sigma_N(p)\)`, [0, 0, 0], { math: true, small: true, c: 'c1' });
          st.lw2 = S.label(tx`\(\sigma_S(p)\)`, [0, 0, 0], { math: true, small: true, c: 'c2', dy: 18 });
          st.hc = S.handle([0, 0, 1], { c: 'c3', r: 0.06, sphere: [[0, 0, 0], 1], onDrag: (q) => {
            const u = unit([q.x, q.y, q.z]), la = Math.round(Math.asin(clamp(u[2], -1, 1)) / DEG), lo = Math.round(Math.atan2(u[1], u[0]) / DEG);
            if (la !== Math.round(st.cur.lat / DEG) || lo !== Math.round(st.cur.lon / DEG)) { ctx.set('lat', la, true); ctx.set('lon', lo); }
            return mul(st.cur.c, 1.0);
          } });
          st.hp = S.handle([0, 0, 1], { c: 'hl', r: 0.055, sphere: [[0, 0, 0], 1], label: tx`\(p\)`, onDrag: (q) => {
            const td = Math.round(circleParam(st.cur.lat, st.cur.lon, unit([q.x, q.y, q.z])) / DEG) % 360;
            if (td !== Math.round(st.cur.t / DEG)) ctx.set('t', td);
            return st.cur.p;
          } });
          S.fitStage();
        },
        update(S) {
          const c = st.cur;
          st.curve.update(c.sam.slice(0, 720).map((q) => mul(q, 1.006)));
          const seg = (pts) => { const out = []; for (const run of runs(pts, RD, 0.9)) for (let i = 0; i + 1 < run.length; i++) out.push([[run[i][0], run[i][1], 0.006], [run[i + 1][0], run[i + 1][1], 0.006]]); return out; };
          st.imN.update(seg(c.sam.map(stereoN))); st.imS.update(seg(c.sam.map(stereoS)));
          const ray = (pole, w) => {
            const P = c.p, d = sub(P, pole), tStar = 1 / Math.abs(d[2] || 1e-12), hor = Math.hypot(d[0], d[1]), tClip = hor > 1e-12 ? RD / hor : Infinity;
            const tEnd = Math.max(1, Math.min(tStar, tClip));
            return [[pole, add(pole, mul(d, tEnd))]];
          };
          const okN = c.w && Math.hypot(...c.w) <= RD, okS = c.w2 && Math.hypot(...c.w2) <= RD;
          st.rayN.update(c.w ? ray([0, 0, 1], c.w) : []); st.rayS.update(c.w2 ? ray([0, 0, -1], c.w2) : []);
          st.dN.visible = !!okN; if (okN) st.dN.at([c.w[0], c.w[1], 0.01]);
          st.dS.visible = !!okS; if (okS) st.dS.at([c.w2[0], c.w2[1], 0.01]);
          st.lw.show(!!okN); if (okN) st.lw.set([c.w[0], c.w[1], 0.02]);
          st.lw2.show(!!okS); if (okS) st.lw2.set([c.w2[0], c.w2[1], 0.02]);
          st.hc.at(c.c); st.hp.at(c.p);
          S.invalidate();
        },
        fallback() { st.flat = true; drawAtlasFlat(st); },
      });
      if (st.flat) drawAtlasFlat(st);
    },
  };

  /* ================= 2. tangent vectors and the pushforward (3D) ================= */
  const KCOL = ['c1', 'c3', 'c4'], KS = [0, 1, -1];
  function tanState(v) {
    const Tq = torus(clamp(v.R, 1, 3), 1), th = wrap2Pi(v.th * DEG), ph = wrap2Pi(v.ph * DEG), ang = v.va * DEG, len = clamp(v.vl, 0.2, 1.5);
    const vec = [len * Math.cos(ang), len * Math.sin(ang)], p = [th, ph], bend = clamp(v.bend, 0, 1.5);
    const gams = KS.map((k) => curveK(p, vec, k * bend));
    const Fp = Tq.F(th, ph), Ft = Tq.Fth(th, ph), Fph = Tq.Fph(th, ph), w = dF(Tq, th, ph, vec);
    return { Tq, th, ph, p, vec, len, ang, bend, gams, Fp, Ft, Fph, w, rank: rankDF(Tq, ph), g: metric(Tq, ph) };
  }
  // chart curves wrapped into the square [0, 2 pi]^2, split where they cross an edge
  function wrapRuns(pts) {
    const out = []; let cur = [];
    for (const q of pts) {
      const w = [wrap2Pi(q[0]), wrap2Pi(q[1])];
      if (cur.length && (Math.abs(w[0] - cur[cur.length - 1][0]) > Math.PI || Math.abs(w[1] - cur[cur.length - 1][1]) > Math.PI)) { if (cur.length > 1) out.push(cur); cur = []; }
      cur.push(w);
    }
    if (cur.length > 1) out.push(cur);
    return out;
  }
  const TSPAN = 1.3;
  function drawTangentChart(ctx, st) {
    const cur = st.cur;
    st.g2.replaceChildren();
    L.setText(L.h('p', 'lab-cap', st.g2), T(tx`The chart: \(S^1\times S^1\) as a square whose opposite edges are glued (arrows). Three curves pass through \(p\) with the same velocity \(v\) and different bending. Drag \(p\), or the tip of \(v\).`, tx`チャート：\(S^1\times S^1\) を、向かい合う辺を（矢印の向きに）貼り合わせた正方形として描いています。3 本の曲線は同じ速度 \(v\) で \(p\) を通り、曲がり方だけが違います。\(p\) や \(v\) の先端をドラッグできます。`));
    const f = L.fig(L.h('div', '', st.g2), { x: [0, TAU], y: [0, TAU], equal: true, maxH: 360, grid: false, xlabel: tx`\(\theta\)`, ylabel: tx`\(\phi\)`, ticksX: [[0, '0'], [Math.PI, 'π'], [TAU, '2π']], ticksY: [[0, '0'], [Math.PI, 'π'], [TAU, '2π']] });
    st.fc = f;
    for (let k = 1; k < 12; k++) { f.vline((k * TAU) / 12, { c: 'muted', w: 0.7, op: 0.3 }); f.hline((k * TAU) / 12, { c: 'muted', w: 0.7, op: 0.3 }); }
    if (cur.Tq.R <= 1 + 1e-9) f.hline(Math.PI, { c: 'c2', w: 2, dash: '5 4' });
    for (const y of [0.02, TAU - 0.02]) f.arrow([Math.PI - 0.35, y], [Math.PI + 0.35, y], { c: 'ink', w: 1.6 });
    for (const x of [0.02, TAU - 0.02]) { f.arrow([x, Math.PI - 0.5], [x, Math.PI + 0.1], { c: 'ink', w: 1.6 }); f.arrow([x, Math.PI - 0.1], [x, Math.PI + 0.5], { c: 'ink', w: 1.6 }); }
    cur.gams.forEach((g, i) => { for (const run of wrapRuns(L.sample(-TSPAN, TSPAN, 160, g))) f.line(run, { c: KCOL[i], w: i ? 2 : 2.4 }); });
    const tip = [cur.p[0] + cur.vec[0], cur.p[1] + cur.vec[1]];
    f.arrow(cur.p, tip, { c: 'hl', w: 3 });
    f.text(tip[0], tip[1], tx`\(v\)`, { dx: 8, dy: -6, small: true, anchor: 'start' });
    f.handle(cur.p[0], cur.p[1], { c: 'hl', label: T('the point p', '点 p'), onDrag: (x, y) => { ctx.set('th', Math.round(x / DEG) % 360, true); ctx.set('ph', Math.round(y / DEG) % 360); } });
    f.handle(clamp(tip[0], 0, TAU), clamp(tip[1], 0, TAU), { c: 'c2', r: 6, label: T('the tip of v', 'v の先端'), onDrag: (x, y) => {
      const dx = x - st.cur.p[0], dy = y - st.cur.p[1];
      ctx.set('vl', clamp(Math.round(Math.hypot(dx, dy) / 0.05) * 0.05, 0.2, 1.5), true); ctx.set('va', Math.round(wrap2Pi(Math.atan2(dy, dx)) / DEG) % 360);
    } });
    f.text(cur.p[0], cur.p[1], tx`\(p\)`, { dx: -10, dy: 14, small: true, anchor: 'end' });
    const ah = L.h('div', '', st.g2);
    st.anim = L.animator(ah, (dt, t, lab) => {
      const h = Math.max(0, 1 - t / 3);
      st.h = h; showSecants(st);
      L.setText(lab, h > 0 ? T(tx`\(h=${h.toFixed(2)}\): secants \(\bigl(F(\gamma(h))-F(p)\bigr)/h\)`, tx`\(h=${h.toFixed(2)}\)：割線 \(\bigl(F(\gamma(h))-F(p)\bigr)/h\)`) : T(tx`\(h\to0\): every secant reaches \(dF_p(v)\)`, tx`\(h\to0\)：どの割線も \(dF_p(v)\) に達します`));
      return h > 0;
    }, { autoplay: false, once: true, initialT: 999, playLabel: T('Shrink the secants', '割線を縮める') });
  }
  function showSecants(st) {
    const cur = st.cur, h = st.h ?? 0, f = st.fc;
    if (f) {
      f.clear('over');
      if (h > 0) cur.gams.forEach((g, i) => {
        const q = g(h), s = [(q[0] - cur.p[0]) / h, (q[1] - cur.p[1]) / h];
        f.arrow(cur.p, [cur.p[0] + s[0], cur.p[1] + s[1]], { c: KCOL[i], w: 1.6, layer: 'over', op: 0.9 });
        const qw = [wrap2Pi(q[0]), wrap2Pi(q[1])]; f.dot(qw[0], qw[1], { c: KCOL[i], r: 4, layer: 'over' });
      });
    }
    if (st.sec) {
      cur.gams.forEach((g, i) => {
        const vis = h > 0; st.sec[i].visible = vis; st.qd[i].visible = vis;
        if (vis) { st.sec[i].set(cur.Fp, secant(cur.Tq, g, h)); st.qd[i].at(cur.Tq.F(...g(h))); }
      });
      st.S?.invalidate();
    }
  }
  function drawTangentFlat(st) {
    const cur = st.cur, V = viewer(-1.1, 0.62), Tq = cur.Tq, ext = Tq.R + 1.3;
    st.v3.replaceChildren();
    const f = L.fig(st.v3, { x: [-ext, ext], y: [-ext * 0.7, ext * 0.7], equal: true, axes: false, maxH: 440 });
    wire(f, V, Tq.F, Tq.normal, [24, 12]);
    cur.gams.forEach((g, i) => { const pts = L.sample(-TSPAN, TSPAN, 120, (t) => V.P(Tq.F(...g(t)))); f.line(pts, { c: KCOL[i], w: 2.2 }); });
    const a = V.P(cur.Fp), b = V.P(add(cur.Fp, cur.w));
    f.arrow(a, b, { c: 'hl', w: 3 }); f.dot(a[0], a[1], { c: 'hl', r: 5 });
    f.text(b[0], b[1], tx`\(dF_p(v)\)`, { dx: 6, dy: -6, small: true, anchor: 'start' });
    L.setText(st.cap1, T(tx`The torus \(F(S^1\times S^1)\) drawn as a wireframe (the 3D view is not available here; the back of the surface is left out), with the image curves and \(dF_p(v)\) in gold.`, tx`トーラス \(F(S^1\times S^1)\) をワイヤーフレームで描いています（ここでは 3D 表示が使えないため、曲面の裏側は省いています）。像の曲線と、金色の \(dF_p(v)\) を示しています。`));
  }

  D['sm-tangent-pushforward'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const cur = (st.cur = tanState(v)), Tq = cur.Tq;
      st.h = 0;
      L.setText(st.cap1, T(tx`The map \(F(\theta,\phi)=\bigl((R+\cos\phi)\cos\theta,\ (R+\cos\phi)\sin\theta,\ \sin\phi\bigr)\) carries the square onto a torus. The grid on the surface is the image of the chart grid. At \(F(p)\) the tangent plane is spanned by \(\partial_\theta F\) and \(\partial_\phi F\), and the gold arrow is \(dF_p(v)\). Drag the gold handle along the surface to move \(p\).`, tx`写像 \(F(\theta,\phi)=\bigl((R+\cos\phi)\cos\theta,\ (R+\cos\phi)\sin\theta,\ \sin\phi\bigr)\) が正方形をトーラスに写します。曲面上の格子はチャートの格子の像です。\(F(p)\) での接平面は \(\partial_\theta F\) と \(\partial_\phi F\) で張られ、金色の矢印が \(dF_p(v)\) です。金色のハンドルを曲面に沿ってドラッグすると \(p\) が動きます。`));
      drawTangentChart(ctx, st);
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c1', label: T(tx`\(\gamma_0(t)=p+tv\)`, tx`\(\gamma_0(t)=p+tv\)`) }, { c: 'c3', label: T(tx`\(\gamma_+\), bent one way`, tx`\(\gamma_+\)（一方に曲がる）`) }, { c: 'c4', label: T(tx`\(\gamma_-\), bent the other way`, tx`\(\gamma_-\)（逆に曲がる）`) }, { c: 'hl', label: T(tx`\(v\) and \(dF_p(v)\)`, tx`\(v\) と \(dF_p(v)\)`) }]);
      const nw = norm(cur.w), A = Tq.R + Math.cos(cur.ph);
      ctx.readout([
        { k: tx`\(p=(\theta,\phi)\)`, v: tx`\((${nt(cur.th, 3)},\ ${nt(cur.ph, 3)})\)` },
        { k: tx`\(v=(a,b)\)`, v: tx`\((${nt(cur.vec[0], 3)},\ ${nt(cur.vec[1], 3)})\)` },
        { k: tx`\(|\partial_\theta F|,\ |\partial_\phi F|\)`, v: tx`\(|R+\cos\phi|=${nt(Math.abs(A), 3)},\ 1\)` },
        { k: tx`\(dF_p(v)=a\,\partial_\theta F+b\,\partial_\phi F\)`, v: tx`\((${nt(cur.w[0], 3)},\ ${nt(cur.w[1], 3)},\ ${nt(cur.w[2], 3)})\)`, tone: 'key' },
        { k: tx`\(|dF_p(v)|=\sqrt{a^2(R+\cos\phi)^2+b^2}\)`, v: tx`\(${nt(nw, 4)}\)`, tone: 'key' },
        { k: T(tx`rank of \(dF_p\)`, tx`\(dF_p\) の階数`), v: tx`\(${cur.rank}\)`, tone: cur.rank === 2 ? 'good' : 'warn' },
      ], cur.rank === 2
        ? T(tx`All three curves have velocity \(v\) at \(p\), so all three image curves have velocity \(dF_p(v)\) at \(F(p)\): a tangent vector is a velocity, and the bending (the second derivative) does not reach the first derivative. Press the button to watch the secants converge.`, tx`3 本の曲線はどれも \(p\) で速度 \(v\) をもつので、像の曲線はどれも \(F(p)\) で速度 \(dF_p(v)\) をもちます。接ベクトルとは速度のことで、曲がり方（2 階微分）は 1 階微分に影響しません。ボタンを押すと割線が収束する様子が見られます。`)
        : T(tx`At \(\phi=\pi\) with \(R=1\) the circle \(\theta\mapsto F(\theta,\pi)\) is crushed to the origin: \(\partial_\theta F=0\), \(dF_p\) has rank 1, and \(F\) is not an immersion there. The image has a singular point, and the tangent plane is not defined.`, tx`\(R=1\) のとき \(\phi=\pi\) では、円 \(\theta\mapsto F(\theta,\pi)\) が原点につぶれます。\(\partial_\theta F=0\) で \(dF_p\) の階数は 1 になり、\(F\) はそこでははめ込みではありません。像には特異点があり、接平面は定義されません。`));

      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.78, maxH: 520, camera: (() => { const k = (clamp(v.R, 1, 3) + 1.25) / 3.25; return [6.4 * k, -8.6 * k, 6.2 * k]; })(), target: [0, 0, -0.2], fov: 30,
        label: T('A torus in 3D with a tangent plane. Drag the gold handle to move p; drag elsewhere to turn the view.', '接平面つきの 3D のトーラス。金色のハンドルで p が動き、それ以外をドラッグすると視点が回ります。'),
        init(S) {
          st.flat = false; st.S = S; st.Rbuilt = null;
          st.surf = S.surface((a, b) => [Math.cos(a), Math.sin(a), b], { u: [0, TAU], v: [0, TAU], nu: 144, nv: 72, c: '#b4bcc7', rough: 0.4, coat: 0.5, wire: true, wireEvery: 12, wireEveryV: 6, wireOpacity: 0.42, wireWidth: 1.2 });
          st.curves = KCOL.map((c) => S.tube([[0, 0, 0], [0, 0, 0.01]], { r: 0.035, c }));
          st.plane = S.surface((a, b) => [a, b, 0], { u: [-1, 1], v: [-1, 1], nu: 2, nv: 2, c: 'c1', opacity: 0.3, rough: 0.2 });
          st.plane.castShadow = false;
          st.ft = S.arrow([0, 0, 0], [1, 0, 0], { c: 'ink', r: 0.02, opacity: 0.85, noShadow: true });
          st.fph = S.arrow([0, 0, 0], [1, 0, 0], { c: 'ink', r: 0.02, opacity: 0.85, noShadow: true });
          st.wa = S.arrow([0, 0, 0], [1, 0, 0], { c: 'hl', r: 0.04, glow: 0.15 });
          st.sec = KCOL.map((c) => S.arrow([0, 0, 0], [1, 0, 0], { c, r: 0.024, noShadow: true }));
          st.qd = KCOL.map((c) => S.sphere([0, 0, 0], 0.05, { c }));
          st.lt = S.label(tx`\(\partial_\theta F\)`, [0, 0, 0], { math: true, small: true });
          st.lp = S.label(tx`\(\partial_\phi F\)`, [0, 0, 0], { math: true, small: true });
          st.lw = S.label(tx`\(dF_p(v)\)`, [0, 0, 0], { math: true, small: true, c: 'hl', align: 'end', dx: -8 });
          st.hp = S.handle([0, 0, 0], { c: 'hl', r: 0.08, facing: true, onDrag: (q) => {
            const [a, b] = st.cur.Tq.coords([q.x, q.y, q.z]), td = Math.round(wrap2Pi(a) / DEG) % 360, pd = Math.round(wrap2Pi(b) / DEG) % 360;
            if (td !== Math.round(st.cur.th / DEG) || pd !== Math.round(st.cur.ph / DEG)) { ctx.set('th', td, true); ctx.set('ph', pd); }
            return st.cur.Fp;
          } });
        },
        update(S) {
          const c = st.cur, Tq = c.Tq;
          if (st.Rbuilt !== Tq.R) { const k = (Tq.R + 1.25) / 3.25; st.surf.update(Tq.F); if (st.Rbuilt !== null) S.look([6.4 * k, -8.6 * k, 6.2 * k], [0, 0, -0.2], true); st.Rbuilt = Tq.R; S.fitStage(); }
          const lift = (th, ph) => add(Tq.F(th, ph), mul(Tq.normal(th, ph), 0.012));
          c.gams.forEach((g, i) => st.curves[i].update(L.sample(-TSPAN, TSPAN, 140, (t) => lift(...g(t)))));
          const ok = c.rank === 2, e1 = unit(c.Ft), e2 = unit(c.Fph), sz = 1.25;
          st.plane.visible = ok;
          if (ok) st.plane.update((a, b) => add(c.Fp, add(mul(e1, a * sz), mul(e2, b * sz))));
          st.ft.set(c.Fp, c.Ft); st.fph.set(c.Fp, c.Fph); st.wa.set(c.Fp, c.w);
          st.ft.visible = norm(c.Ft) > 1e-6;
          st.lt.show(norm(c.Ft) > 1e-6); st.lt.set(add(c.Fp, mul(c.Ft, 1.08)));
          st.lp.set(add(c.Fp, mul(c.Fph, 1.1))); st.lw.set(add(c.Fp, mul(c.w, 1.06)));
          st.hp.at(c.Fp);
          showSecants(st);
          S.invalidate();
        },
        fallback() { st.flat = true; st.sec = null; drawTangentFlat(st); },
      });
      if (st.flat) drawTangentFlat(st);
    },
  };

  /* ================= 3. flows, zeros and the Poincare-Hopf theorem (3D) ================= */
  const ICOL = { 1: 'c3', '-1': 'c2', 2: 'c4' };
  const idxTex = (i) => (i > 0 ? '+' + i : '-' + Math.abs(i));
  const MODEDESC = [
    [tx`the rotation \(X(p)=e_z\times p\) of the sphere`, tx`球面の回転 \(X(p)=e_z\times p\)`],
    [tx`the gradient of the height \(z\) on the sphere`, tx`球面上の高さ \(z\) の勾配`],
    [tx`the gradient of \(x^2-y^2\) on the sphere`, tx`球面上の \(x^2-y^2\) の勾配`],
    [tx`the constant field \(\partial_u\) of the chart \(\sigma_N\), carried to the sphere`, tx`チャート \(\sigma_N\) の定数ベクトル場 \(\partial_u\) を球面に移したもの`],
    [tx`the rotation of the torus about its axis`, tx`軸のまわりのトーラスの回転`],
    [tx`the gradient of the height \(x\) on the torus stood on its rim`, tx`縁で立てたトーラス上の高さ \(x\) の勾配`],
  ];
  function fieldState(v) {
    const mode = clamp(Math.round(v.mode), 0, 5), beta = clamp(v.beta, 0, 180) * DEG, rho = clamp(v.rho, 0.1, 1.6);
    const lc1 = wrap2Pi(v.lc1 * DEG), lc2 = wrap2Pi(v.lc2 * DEG), c = loopCenter(mode, lc1, lc2);
    const W = winding(mode, beta, c, rho), inside = enclosed(mode, c, rho);
    const zeros = ZEROS[mode].map((z) => ({ ...z, k: indexAt(mode, beta, z) }));
    return { mode, beta, rho, lc1, lc2, c, W, inside, zeros, chart: loopChart(mode, c, rho), sphere: onSphere(mode) };
  }
  function drawLoopPanel(ctx, st) {
    const cur = st.cur, ch = cur.chart, BX = 1.75;
    st.g2.replaceChildren();
    L.setText(L.h('p', 'lab-cap', st.g2), T(tx`The field near the loop, read in a chart centered on it, so that the loop is the unit circle. ${cur.W.w === 0 ? 'The colored arrows on the loop come back without a net turn' : `The colored arrows on the loop turn ${Math.abs(cur.W.w) === 1 ? 'once' : Math.abs(cur.W.w) + ' times'}${cur.W.w < 0 ? ' backwards' : ''}`} as the loop is run once counterclockwise.`, tx`ループを中心とするチャートで、ループ付近のベクトル場を読んだ図です。ループは単位円になります。ループを反時計回りに一周すると、ループ上の色つき矢印は${cur.W.w === 0 ? '差し引きでは回転せずに戻ります。' : `${cur.W.w < 0 ? '逆向きに ' : ' '}${Math.abs(cur.W.w)} 回転します。`}`));
    const f = L.fig(L.h('div', '', st.g2), { x: [-BX, BX], y: [-BX, BX], equal: true, axes: false, maxH: 300 });
    f.field((x, y) => { const p = ch.inv([x, y]), V = ch.push(p, field(cur.mode, cur.beta, p)); return Number.isFinite(V[0]) && Number.isFinite(V[1]) ? V : [0, 0]; }, { n: 15, c: 'muted' });
    f.line(L.sample(0, TAU, 160, (s) => [Math.cos(s), Math.sin(s)]), { c: 'hl', w: 2.4 });
    for (let i = 0; i < 24; i++) {
      const s = (TAU * i) / 24, a = [Math.cos(s), Math.sin(s)], p = ch.inv(a), V = ch.push(p, field(cur.mode, cur.beta, p)), m = Math.hypot(V[0], V[1]);
      if (m > 1e-9) f.arrow(a, [a[0] + (0.26 * V[0]) / m, a[1] + (0.26 * V[1]) / m], { c: 'c1', w: 2 });
    }
    cur.zeros.forEach((z) => {
      if (cur.sphere && dot(unit(cur.c), z.p) < -0.95) return;
      const xi = ch.fwd(z.p);
      if (Math.abs(xi[0]) < BX - 0.1 && Math.abs(xi[1]) < BX - 0.1) { f.dot(xi[0], xi[1], { c: ICOL[z.k] || 'ink', r: 6 }); f.text(xi[0], xi[1], tx`\(${idxTex(z.k)}\)`, { dx: 9, dy: -8, small: true, anchor: 'start' }); }
    });
    L.setText(L.h('p', 'lab-cap', st.g2), T(tx`The angle of the field along the loop, in turns. Its total change is the winding number.`, tx`ループに沿ったベクトル場の角度（回転数で表示）です。全体の変化が回転数です。`));
    const ang = cur.W.ang, lo = Math.min(-0.6, ...ang.map((q) => q[1])) - 0.25, hi = Math.max(0.6, ...ang.map((q) => q[1])) + 0.25;
    const g = L.fig(L.h('div', '', st.g2), { x: [0, TAU], y: [lo, hi], aspect: 0.42, maxH: 190, xlabel: T('position on the loop', 'ループ上の位置'), ylabel: T('turns', '回転'), ticksX: [[0, '0'], [Math.PI, 'π'], [TAU, '2π']] });
    for (let k = Math.ceil(lo); k <= Math.floor(hi); k++) g.hline(k, { c: 'muted', w: 0.8, dash: '3 3', op: 0.7 });
    g.line(ang, { c: 'hl', w: 2.4 });
    g.dot(TAU, ang[ang.length - 1][1], { c: 'hl', r: 4.5 });
  }
  function drawFieldFlat(st) {
    const cur = st.cur, V = viewer(-1.0, 0.55), ext = cur.sphere ? 1.35 : 3.1;
    st.v3.replaceChildren();
    const f = L.fig(st.v3, { x: [-ext, ext], y: [-ext * (cur.sphere ? 1 : 0.72), ext * (cur.sphere ? 1 : 0.72)], equal: true, axes: false, maxH: 440 });
    if (cur.sphere) { wire(f, V, (u, w) => [Math.sin(w) * Math.cos(u), Math.sin(w) * Math.sin(u), Math.cos(w)], (u, w) => [Math.sin(w) * Math.cos(u), Math.sin(w) * Math.sin(u), Math.cos(w)], [12, 12]); f.circle(0, 0, 1, { c: 'muted', w: 1 }); }
    else wire(f, V, T3.F, T3.normal, [24, 12]);
    for (const s of seedsFor(cur.mode)) {
      const pts = streamline(cur.mode, cur.beta, s, 0.05, 50); let seg = [];
      for (const q of pts) { if (V.front(surfNormal(cur.mode, q))) seg.push(V.P(q)); else { if (seg.length > 1) f.line(seg, { c: 'c1', w: 1.3, op: 0.8, arrow: false }); seg = []; } }
      if (seg.length > 1) f.line(seg, { c: 'c1', w: 1.3, op: 0.8, arrow: true });
    }
    cur.zeros.forEach((z) => { if (V.front(surfNormal(cur.mode, z.p))) f.dot(...V.P(z.p), { c: ICOL[z.k] || 'ink', r: 6 }); });
    const loop = L.sample(0, TAU, 120, (s) => cur.chart.inv([Math.cos(s), Math.sin(s)]));
    let seg = []; for (const q of loop) { if (V.front(surfNormal(cur.mode, q))) seg.push(V.P(q)); else { if (seg.length > 1) f.line(seg, { c: 'hl', w: 2.4 }); seg = []; } } if (seg.length > 1) f.line(seg, { c: 'hl', w: 2.4 });
    L.setText(st.cap1, T(tx`Streamlines of ${MODEDESC[cur.mode][0]}, seen from one side (the 3D view is not available here; the back is left out). Dots are the zeros, colored by index; gold is the test loop.`, tx`${MODEDESC[cur.mode][1]}の流線を片側から見た図です（ここでは 3D 表示が使えないため、裏側は省いています）。点は零点で、色は指数を表します。金色がテスト用のループです。`));
  }

  D['sm-vector-fields'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const cur = (st.cur = fieldState(v));
      L.setText(st.cap1, T(tx`Streamlines of ${MODEDESC[cur.mode][0]}${cur.beta ? tx`, turned through \(\beta=${Math.round(cur.beta / DEG)}^\circ\) in every tangent plane` : ''}. The arrowheads point along the flow, and the gold beads move with it. Dots mark the zeros, colored by index. Drag the gold handle to move the test loop; drag elsewhere to turn the view.`, tx`${MODEDESC[cur.mode][1]}${cur.beta ? tx`を各接平面で \(\beta=${Math.round(cur.beta / DEG)}^\circ\) 回したもの` : ''}の流線です。矢じりが流れの向きを示し、金色の粒が流れに乗って動きます。点は零点で、色は指数を表します。金色のハンドルでテスト用のループを動かせます。それ以外の場所をドラッグすると視点が回ります。`));
      drawLoopPanel(ctx, st);
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c3', kind: 'dot', label: T('zero of index +1', '指数 +1 の零点') }, { c: 'c2', kind: 'dot', label: T('zero of index −1', '指数 −1 の零点') }, { c: 'c4', kind: 'dot', label: T('zero of index +2', '指数 +2 の零点') }, { c: 'hl', label: T('the test loop', 'テスト用のループ') }]);
      const sum = cur.zeros.reduce((s, z) => s + z.k, 0), chi = CHI[cur.mode], insideSum = cur.inside.reduce((s, z) => s + indexAt(cur.mode, cur.beta, z), 0);
      const onZero = cur.W.minMag < 0.03;
      ctx.readout([
        { k: T('surface', '曲面'), v: cur.sphere ? T(tx`sphere \(S^2\)`, tx`球面 \(S^2\)`) : T(tx`torus \(T^2\)`, tx`トーラス \(T^2\)`) },
        { k: tx`\(\chi=V-E+F\)`, v: cur.sphere ? T(tx`\(12-30+20=2\) (icosahedron)`, tx`\(12-30+20=2\)（正二十面体）`) : T(tx`\(7-21+14=0\) (seven-vertex torus)`, tx`\(7-21+14=0\)（7 頂点のトーラス）`) },
        { k: T('indices of the zeros', '零点の指数'), v: cur.zeros.length ? tx`\(${cur.zeros.map((z) => idxTex(z.k)).join(',\ ')}\)` : T('no zeros', '零点なし') },
        { k: T('sum of indices', '指数の和'), v: tx`\(${sum}=\chi\)`, tone: sum === chi ? 'good' : 'warn' },
        { k: T('winding along the loop', 'ループに沿った回転数'), v: onZero ? T('the loop runs through a zero', 'ループが零点を通っています') : tx`\(${cur.W.w}\)`, tone: onZero ? 'warn' : 'key' },
        { k: T('indices inside the loop', 'ループ内の指数の和'), v: tx`\(${insideSum}\)`, tone: !onZero && insideSum === cur.W.w ? 'good' : undefined },
      ], cur.mode === 4
        ? T(tx`The torus has \(\chi=0\), and this field has no zeros at all: the flow just runs round the holes. Turning it through \(\beta\) tilts the lines into spirals that wind round both circles of the torus.`, tx`トーラスは \(\chi=0\) で、このベクトル場には零点がまったくありません。流れは穴のまわりを回るだけです。\(\beta\) だけ回すと流線は傾き、トーラスの二つの円の両方に巻きつくらせんになります。`)
        : cur.sphere
          ? T(tx`On the sphere the indices always add up to \(\chi(S^2)=2\), so every continuous tangent field has a zero (the hairy ball theorem). ${cur.mode === 3 ? 'Here a single zero carries the whole index 2: the field is the constant field of the chart, and all its trouble is pushed to the one point the chart leaves out.' : tx`Turning the field through \(\beta\) moves no zero and changes no index: sources become spirals and then centers, saddles stay saddles.`}`, tx`球面上では指数の和はいつも \(\chi(S^2)=2\) なので、連続な接ベクトル場には必ず零点があります（毛玉の定理）。${cur.mode === 3 ? 'ここでは一つの零点が指数 2 をすべて担っています。このベクトル場はチャートの定数ベクトル場で、問題はすべてチャートが除く一点に押しやられています。' : tx`ベクトル場を \(\beta\) だけ回しても零点は動かず指数も変わりません。湧き出しはらせんを経て渦心になり、鞍点は鞍点のままです。`}`)
          : T(tx`On the torus the two outer zeros (the highest and lowest points) have index \(+1\) and the two inner ones are saddles of index \(-1\): the sum is \(\chi(T^2)=0\).`, tx`トーラスでは、外側の二つの零点（最高点と最低点）の指数は \(+1\)、内側の二つは指数 \(-1\) の鞍点で、和は \(\chi(T^2)=0\) です。`));

      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.8, maxH: 520, camera: [2.85, -3.8, 2.3], target: [0, 0, -0.04], fov: 30,
        label: T('Streamlines of a vector field on a sphere or a torus. Drag the gold handle to move the test loop; drag elsewhere to turn the view.', '球面またはトーラス上のベクトル場の流線。金色のハンドルでテスト用のループが動き、それ以外をドラッグすると視点が回ります。'),
        init(S) {
          st.flat = false; st.S = S; st.surfKind = null; st.fieldKey = null; const THREE = S.THREE;
          st.ball = new THREE.Mesh(new THREE.SphereGeometry(0.995, 128, 80), S.mat('#e9e6df', { rough: 0.45, coat: 0.4 }));
          st.ball.castShadow = true; st.ball.receiveShadow = true; S.add(st.ball);
          st.tor = S.surface((a, b) => T3.F(a, b).map((x, i) => x - 0.005 * T3.normal(a, b)[i]), { u: [0, TAU], v: [0, TAU], nu: 160, nv: 72, c: '#e9e6df', rough: 0.45, coat: 0.4 });
          st.tubes = Array.from({ length: 44 }, () => { const m = S.tube([[0, 0, 0], [0, 0, 0.01]], { r: 0.0075, c: 'c1' }); m.castShadow = false; return m; });
          st.heads = Array.from({ length: 44 }, () => S.arrow([0, 0, 0], [0, 0, 0.1], { c: 'c1', r: 0.009, noShadow: true }));
          st.beads = S.points([], { c: 'hl', r: 0.024, max: 240, glow: 0.2 });
          st.zs = [0, 1, 2, 3, 4, 5].map(() => S.sphere([0, 0, 0], 0.065, { c: 'c3' }));
          st.zl = [0, 1, 2, 3, 4, 5].map(() => S.label('', [0, 0, 0], { math: true, small: true, occlude: true, dx: 10, dy: -10 }));
          st.loop = S.tube([[0, 0, 1], [0, 0, 1.01]], { r: 0.018, c: 'hl', closed: true, glow: 0.15 });
          st.hc = S.handle([0, 0, 1], { c: 'hl', r: 0.06, facing: true, onDrag: (q) => {
            const c = st.cur, P = [q.x, q.y, q.z];
            let a, b;
            if (c.sphere) { const u = unit(P); a = Math.atan2(u[1], u[0]); b = Math.acos(clamp(u[2], -1, 1)); } else [a, b] = T3.coords(P);
            const d1 = Math.round(wrap2Pi(a) / DEG) % 360, d2 = Math.round(wrap2Pi(b) / DEG) % 360;
            if (d1 !== Math.round(c.lc1 / DEG) || d2 !== Math.round(c.lc2 / DEG)) { ctx.set('lc1', d1, true); ctx.set('lc2', d2); }
            return st.cur.c;
          } });
        },
        update(S) {
          const c = st.cur, kind = c.sphere ? 's' : 't';
          if (st.surfKind !== kind) {
            st.surfKind = kind; st.ball.visible = c.sphere; st.tor.visible = !c.sphere;
            if (c.sphere) S.look([2.85, -3.8, 2.3], [0, 0, -0.04], true); else S.look([5.5, -7.4, 5.4], [0, 0, -0.15], true);
            S.fitStage();
          }
          const key = c.mode + ':' + c.beta;
          if (st.fieldKey !== key) {
            st.fieldKey = key;
            const seeds = seedsFor(c.mode);
            st.tubes.forEach((tb, i) => {
              const hd = st.heads[i];
              if (i >= seeds.length) { tb.visible = false; hd.visible = false; return; }
              const pts = streamline(c.mode, c.beta, seeds[i], 0.045, 52).map((q) => add(q, mul(surfNormal(c.mode, q), 0.01)));
              if (pts.length < 8) { tb.visible = false; hd.visible = false; return; }
              tb.update(pts.slice(0, -3));
              const a = pts[pts.length - 5], b = pts[pts.length - 1]; hd.set(a, sub(b, a));
            });
            st.seeds = seedsFor(c.mode);
            st.beadP = Array.from({ length: 180 }, (_, i) => ({ p: st.seeds[i % st.seeds.length], age: (i * 0.618) % 1 * 3 }));
            c.zeros.forEach((z, i) => { st.zs[i].visible = true; st.zs[i].at(add(z.p, mul(surfNormal(c.mode, z.p), 0.01))); const col = S.colour(ICOL[z.k] || 'ink'); st.zs[i].material.color.copy(col); st.zl[i].show(true); st.zl[i].set(add(z.p, mul(surfNormal(c.mode, z.p), 0.12)), tx`\(${idxTex(z.k)}\)`); });
            for (let i = c.zeros.length; i < 6; i++) { st.zs[i].visible = false; st.zl[i].show(false); }
          }
          const loop = Array.from({ length: 160 }, (_, i) => { const q = c.chart.inv([Math.cos((TAU * i) / 160), Math.sin((TAU * i) / 160)]); return add(q, mul(surfNormal(c.mode, q), 0.012)); });
          st.loop.update(loop); st.hc.at(add(c.c, mul(surfNormal(c.mode, c.c), 0.02)));
          const step = (dt) => {
            const m = c.mode, b = c.beta, speed = m >= 4 ? 0.35 : 0.6;
            for (let i = 0; i < st.beadP.length; i++) {
              const B = st.beadP[i]; B.age += dt;
              if (B.age > 3) { B.age = 0; B.p = st.seeds[(i * 7 + Math.floor(performance.now() / 997)) % st.seeds.length]; }
              B.p = project(m, add(B.p, mul(field(m, b, B.p), dt * speed)));
            }
            st.beads.update(st.beadP.map((B) => add(B.p, mul(surfNormal(m, B.p), 0.02))));
          };
          step(0);
          if (!S.reduced()) { const t0 = performance.now(); S.animate((dt) => { step(Math.min(0.05, dt || 0.016)); return performance.now() - t0 < 40000; }); }
          S.invalidate();
        },
        fallback() { st.flat = true; drawFieldFlat(st); },
      });
      if (st.flat) drawFieldFlat(st);
    },
  };
})();
