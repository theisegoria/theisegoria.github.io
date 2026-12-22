'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  // numbers for TeX: fixed decimals, no exponent, no negative zero
  const fmt = (x, d = 3) => { if (!Number.isFinite(x)) return '\\infty'; const a = Number(x.toFixed(d)); return a === 0 ? '0' : (a < 0 ? '-' : '') + String(Math.abs(a)); };
  const sci = (x) => { if (!(x > 0)) return '0'; const e = Math.floor(Math.log10(x)); if (e >= -2 && e <= 1) return fmt(x, 4); const m = x / 10 ** e; return `${m.toFixed(2)}\\times10^{${e}}`; };

  /* ---------------- models (no DOM) ----------------
   * 1. Three functions of two variables with exact gradients. remainder(k, a, b, h, n) is the largest
   *    |f(p+v) - f(p) - grad f(p).v| over the square |v|_inf <= h, sampled on an (n+1)^2 grid that includes the corners.
   *    f is differentiable at p exactly when remainder/h -> 0. For f = xy/r at the origin f(hX, hY) = h f(X, Y), so the
   *    remainder is h/sqrt 2 for every h: both partial derivatives exist (they are 0) and still no plane fits.
   * 2. Three level-set families F(x, y) = c with gradients and Hessians. solveY is Newton in y at fixed x; branch traces the
   *    local solution y = g(x) through p (predictor g' = -F_x/F_y, Newton corrector) and stops where F_y -> 0.
   *    iftBox finds a rectangle about p in which F_y keeps one sign and F - c has opposite signs on the top and bottom
   *    edges: the hypothesis of the proof, under which every vertical line meets the curve exactly once inside it.
   *    vertTangents solves F = c, F_y = 0 by Newton from the places where F_y changes sign along the level curve.
   * 3. Three maps of the plane with exact Jacobians. chord iterates x -> x - A^{-1}(F(x) - q) with A = DF(p) frozen: the
   *    contraction in the proof of the inverse function theorem. kappa = max ||I - A^{-1}DF(x)|| on the disc |x - p| <= d;
   *    when kappa < 1, F is one to one on the disc and every q with |q - F(p)| <= (1 - kappa) d sigma_min(A) has exactly one
   *    preimage in it. imageArea is the signed area enclosed by the image of the disc's boundary. */
  const FNS = [
    { f: (x, y) => Math.sin(x) * Math.cos(y), g: (x, y) => [Math.cos(x) * Math.cos(y), -Math.sin(x) * Math.sin(y)],
      H: (x, y) => [[-Math.sin(x) * Math.cos(y), -Math.cos(x) * Math.sin(y)], [-Math.cos(x) * Math.sin(y), -Math.sin(x) * Math.cos(y)]], tex: tx`\sin x\cos y` },
    { f: (x, y) => (x * x - y * y) / 4, g: (x, y) => [x / 2, -y / 2], H: () => [[0.5, 0], [0, -0.5]], tex: tx`\tfrac14(x^2-y^2)` },
    { f: (x, y) => { const r = Math.hypot(x, y); return r === 0 ? 0 : (x * y) / r; }, g: (x, y) => { const r = Math.hypot(x, y); return r === 0 ? [0, 0] : [(y / r) ** 3, (x / r) ** 3]; },
      H: null, tex: tx`xy/\sqrt{x^2+y^2}` },
  ];
  function remainder(k, a, b, h, n = 24) {
    const F = FNS[k], f0 = F.f(a, b), g = F.g(a, b); let m = 0;
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) {
      const u = h * ((2 * i) / n - 1), w = h * ((2 * j) / n - 1);
      m = Math.max(m, Math.abs(F.f(a + u, b + w) - f0 - g[0] * u - g[1] * w));
    }
    return m;
  }
  const gradNum = (k, a, b, e = 1e-6) => { const f = FNS[k].f; return [(f(a + e, b) - f(a - e, b)) / (2 * e), (f(a, b + e) - f(a, b - e)) / (2 * e)]; };
  // the observed order: E(h) ~ C h^order
  const order = (k, a, b, h) => Math.log2(remainder(k, a, b, h) / remainder(k, a, b, h / 2));

  const CURVES = [
    { F: (x, y) => x * x + y * y - 1, G: (x, y) => [2 * x, 2 * y], H: () => [[2, 0], [0, 2]], crit: [[0, 0]], tex: tx`x^2+y^2-1` },
    { F: (x, y) => y * y - x * x * x + x, G: (x, y) => [1 - 3 * x * x, 2 * y], H: (x) => [[-6 * x, 0], [0, 2]], crit: [[1 / Math.sqrt(3), 0], [-1 / Math.sqrt(3), 0]], tex: tx`y^2-x^3+x` },
    { F: (x, y) => { const s = x * x + y * y; return s * s - 2 * (x * x - y * y); }, G: (x, y) => { const s = x * x + y * y; return [4 * x * (s - 1), 4 * y * (s + 1)]; },
      H: (x, y) => { const s = x * x + y * y; return [[4 * s + 8 * x * x - 4, 8 * x * y], [8 * x * y, 4 * s + 8 * y * y + 4]]; }, crit: [[0, 0], [1, 0], [-1, 0]], tex: tx`(x^2+y^2)^2-2(x^2-y^2)` },
  ];
  const XW = [-2, 2], YW = [-1.6, 1.6];
  function solveY(k, x, y0, c) {
    const C = CURVES[k]; let y = y0;
    for (let i = 0; i < 40; i++) {
      const Fy = C.G(x, y)[1]; if (!Number.isFinite(Fy) || Math.abs(Fy) < 1e-12) return null;
      const dy = (C.F(x, y) - c) / Fy; y -= dy;
      if (!Number.isFinite(y) || Math.abs(y - y0) > 0.5) return null;
      if (Math.abs(dy) < 1e-14) return y;
    }
    return Math.abs(CURVES[k].F(x, y) - c) < 1e-10 ? y : null;
  }
  const slope = (k, x, y) => { const G = CURVES[k].G(x, y); return -G[0] / G[1]; };
  const slope2 = (k, x, y) => { const [Fx, Fy] = CURVES[k].G(x, y), H = CURVES[k].H(x, y); return -(H[0][0] * Fy * Fy - 2 * H[0][1] * Fx * Fy + H[1][1] * Fx * Fx) / Fy ** 3; };
  function branch(k, px, py, step = 0.008) {
    const C = CURVES[k], c = C.F(px, py), G = C.G(px, py), gn = Math.hypot(G[0], G[1]);
    if (gn < 1e-9 || Math.abs(G[1]) < 0.02 * gn) return null;
    const s0 = Math.sign(G[1]), sides = [];
    for (const dir of [-1, 1]) {
      const pts = []; let x = px, y = py, end = 'edge';
      for (let i = 0; i < 1200; i++) {
        const xn = x + dir * step; if (xn < XW[0] || xn > XW[1]) { end = 'edge'; break; }
        const yn = solveY(k, xn, y + dir * step * slope(k, x, y), c);
        if (yn === null) { end = 'turn'; break; }
        const Gn = C.G(xn, yn), gnn = Math.hypot(Gn[0], Gn[1]);
        if (Math.sign(Gn[1]) !== s0 || Math.abs(Gn[1]) < 0.02 * gnn) { end = 'turn'; break; }
        x = xn; y = yn; pts.push([x, y]);
        if (y < YW[0] - 0.2 || y > YW[1] + 0.2) { end = 'edge'; break; }
      }
      sides.push({ pts, end });
    }
    return { c, pts: [...sides[0].pts.reverse(), [px, py], ...sides[1].pts], ends: [sides[0].end, sides[1].end] };
  }
  function iftBox(k, px, py) {
    const C = CURVES[k], c = C.F(px, py), G = C.G(px, py), s = Math.sign(G[1]);
    if (!s || Math.abs(G[1]) < 1e-3 * Math.hypot(G[0], G[1])) return null;
    const column = (x, b) => {
      if (s * (C.F(x, py + b) - c) <= 0 || s * (C.F(x, py - b) - c) >= 0) return false;
      for (let j = 0; j <= 16; j++) if (s * C.G(x, py - b + (2 * b * j) / 16)[1] <= 0) return false;
      return true;
    };
    let best = null;
    for (let b = 1.2; b > 0.004; b *= 0.82) {
      if (!column(px, b)) continue;
      let a = 0;
      for (let t = 0.005; t <= 1.6; t += 0.005) { if (!column(px - t, b) || !column(px + t, b)) break; a = t; }
      if (a > 0 && (!best || a * b > best.a * best.b)) best = { a, b };
    }
    return best;
  }

  /* marching squares for fn = c on a grid; horizontal edges interpolate from the left corner and vertical edges from the
     lower one, so neighboring cells produce identical endpoints and chain() can join the pieces into polylines */
  function contour(fn, c, x0, x1, y0, y1, nx, ny) {
    const dx = (x1 - x0) / nx, dy = (y1 - y0) / ny, W = nx + 1, V = new Float64Array(W * (ny + 1));
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) V[j * W + i] = fn(x0 + i * dx, y0 + j * dy) - c;
    const hx = (i, j) => { const a = V[j * W + i], b = V[j * W + i + 1]; return [x0 + (i + a / (a - b)) * dx, y0 + j * dy]; };
    const vy = (i, j) => { const a = V[j * W + i], b = V[(j + 1) * W + i]; return [x0 + i * dx, y0 + (j + a / (a - b)) * dy]; };
    const segs = [];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const va = V[j * W + i], vb = V[j * W + i + 1], vc = V[(j + 1) * W + i + 1], vd = V[(j + 1) * W + i];
      if (![va, vb, vc, vd].every(Number.isFinite)) continue;
      const sa = va > 0, sb = vb > 0, sc = vc > 0, sd = vd > 0, e = [];
      if (sa !== sb) e.push(hx(i, j));
      if (sb !== sc) e.push(vy(i + 1, j));
      if (sc !== sd) e.push(hx(i, j + 1));
      if (sd !== sa) e.push(vy(i, j));
      if (e.length === 2) segs.push([e[0], e[1]]);
      else if (e.length === 4) { if ((va + vb + vc + vd) / 4 > 0 === sa) segs.push([e[0], e[1]], [e[2], e[3]]); else segs.push([e[3], e[0]], [e[1], e[2]]); }
    }
    return segs;
  }
  function chain(segs) {
    const K = (p) => (p[0] + 0).toFixed(9) + ',' + (p[1] + 0).toFixed(9), adj = new Map(), out = [];
    segs = segs.filter((s) => K(s[0]) !== K(s[1]));
    const used = new Uint8Array(segs.length);
    segs.forEach((s, i) => { for (const e of s) { const kk = K(e); if (!adj.has(kk)) adj.set(kk, []); adj.get(kk).push(i); } });
    const next = (p) => { for (const i of adj.get(K(p)) || []) if (!used[i]) return i; return -1; };
    for (let i0 = 0; i0 < segs.length; i0++) {
      if (used[i0]) continue; used[i0] = 1;
      const line = [segs[i0][0], segs[i0][1]];
      for (const end of [1, 0]) for (;;) {
        const tip = end ? line[line.length - 1] : line[0], j = next(tip); if (j < 0) break;
        used[j] = 1; const s = segs[j], q = K(s[0]) === K(tip) ? s[1] : s[0];
        if (end) line.push(q); else line.unshift(q);
      }
      out.push(line);
    }
    return out;
  }
  const levelCurve = (k, c, n = 1) => chain(contour(CURVES[k].F, c, XW[0], XW[1], YW[0], YW[1], 200 * n, 160 * n));
  // points of the level curve where F_y = 0 (vertical tangents) and where the gradient vanishes too (singular points)
  function vertTangents(k, c, lines = levelCurve(k, c)) {
    const C = CURVES[k], out = [];
    // critical points of F that lie on (or within a hair of) this level: there both theorems fail
    for (const q of C.crit) if (Math.abs(C.F(q[0], q[1]) - c) < 0.01) out.push({ p: q.slice(), singular: true });
    for (const ln of lines) for (let i = 1; i < ln.length; i++) {
      if (Math.sign(C.G(...ln[i - 1])[1]) === Math.sign(C.G(...ln[i])[1])) continue;
      let x = 0.5 * (ln[i - 1][0] + ln[i][0]), y = 0.5 * (ln[i - 1][1] + ln[i][1]), ok = false;
      for (let it = 0; it < 40; it++) {
        const [Fx, Fy] = C.G(x, y), H = C.H(x, y), r1 = C.F(x, y) - c, r2 = Fy, dt = Fx * H[1][1] - Fy * H[0][1];
        if (Math.abs(dt) < 1e-14) break;
        const ddx = (r1 * H[1][1] - Fy * r2) / dt, ddy = (Fx * r2 - H[0][1] * r1) / dt; x -= ddx; y -= ddy;
        if (Math.hypot(ddx, ddy) < 1e-13) { ok = true; break; }
      }
      if (!ok || !Number.isFinite(x)) { x = 0.5 * (ln[i - 1][0] + ln[i][0]); y = 0.5 * (ln[i - 1][1] + ln[i][1]); }
      if (out.some((q) => Math.hypot(q.p[0] - x, q.p[1] - y) < (q.singular ? 0.05 : 1e-3))) continue;
      const G = C.G(x, y); out.push({ p: [x, y], singular: Math.hypot(G[0], G[1]) < 0.06 });
    }
    return out;
  }
  // zeros of y -> F(x, y) - c on the window, by sign changes and bisection
  function sliceRoots(k, x, c, n = 640, y0 = YW[0], y1 = YW[1]) {
    const C = CURVES[k], f = (y) => C.F(x, y) - c, out = []; let ya = y0, fa = f(ya);
    for (let i = 1; i <= n; i++) {
      const yb = y0 + ((y1 - y0) * i) / n, fb = f(yb);
      if (fa === 0) out.push(ya);
      else if (fa * fb < 0) { let lo = ya, hi = yb, flo = fa; for (let it = 0; it < 60; it++) { const m = 0.5 * (lo + hi), fm = f(m); if (flo * fm <= 0) hi = m; else { lo = m; flo = fm; } } out.push(0.5 * (lo + hi)); }
      ya = yb; fa = fb;
    }
    return out;
  }

  const MAPS = [
    { F: (x, y) => [x, y * y * y + x * y], J: (x, y) => [[1, 0], [y, 3 * y * y + x]], dom: [-1.5, 1.5, -1.5, 1.5], img: [-1.6, 1.6, -1.6, 1.6], tex: tx`(x,\ y^3+xy)` },
    { F: (x, y) => [x * x - y * y, 2 * x * y], J: (x, y) => [[2 * x, -2 * y], [2 * y, 2 * x]], dom: [-1.5, 1.5, -1.5, 1.5], img: [-2.4, 2.4, -2.4, 2.4], tex: tx`(x^2-y^2,\ 2xy)` },
    { F: (r, t) => [r * Math.cos(t), r * Math.sin(t)], J: (r, t) => [[Math.cos(t), -r * Math.sin(t)], [Math.sin(t), r * Math.cos(t)]], dom: [-0.6, 2.4, -3.6, 3.6], img: [-2.6, 2.6, -2.6, 2.6], tex: tx`(r\cos\theta,\ r\sin\theta)` },
  ];
  const det2 = (m) => m[0][0] * m[1][1] - m[0][1] * m[1][0];
  const inv2 = (m) => { const d = det2(m); return [[m[1][1] / d, -m[0][1] / d], [-m[1][0] / d, m[0][0] / d]]; };
  const mv2 = (A, v) => [A[0][0] * v[0] + A[0][1] * v[1], A[1][0] * v[0] + A[1][1] * v[1]];
  const mm2 = (A, B) => [[A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]], [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]]];
  const sv2 = (M) => { const s = M[0][0] ** 2 + M[0][1] ** 2 + M[1][0] ** 2 + M[1][1] ** 2, d = det2(M), r = Math.sqrt(Math.max(0, s * s - 4 * d * d)); return [Math.sqrt(Math.max(0, (s + r) / 2)), Math.sqrt(Math.max(0, (s - r) / 2))]; };
  const opnorm = (M) => sv2(M)[0], smin = (M) => sv2(M)[1];
  function imageArea(k, p, d, n = 720) {
    const F = MAPS[k].F; let s = 0, prev = F(p[0] + d, p[1]);
    for (let i = 1; i <= n; i++) { const t = (i / n) * TAU, q = F(p[0] + d * Math.cos(t), p[1] + d * Math.sin(t)); s += prev[0] * q[1] - q[0] * prev[1]; prev = q; }
    return s / 2;
  }
  function kappa(k, p, d) {
    const M = MAPS[k], A = M.J(p[0], p[1]); if (Math.abs(det2(A)) < 1e-12) return Infinity;
    const Ai = inv2(A); let m = 0;
    for (let i = 0; i <= 12; i++) for (let j = 0; j < (i ? 48 : 1); j++) {
      const t = (j / 48) * TAU, x = [p[0] + (i / 12) * d * Math.cos(t), p[1] + (i / 12) * d * Math.sin(t)], B = mm2(Ai, M.J(x[0], x[1]));
      m = Math.max(m, opnorm([[1 - B[0][0], -B[0][1]], [-B[1][0], 1 - B[1][1]]]));
    }
    return m;
  }
  const guaranteed = (k, p, d) => { const kap = kappa(k, p, d); return kap < 1 ? (1 - kap) * d * smin(MAPS[k].J(p[0], p[1])) : 0; };
  function chord(k, p, q, maxIt = 24) {
    const M = MAPS[k], A = M.J(p[0], p[1]);
    if (Math.abs(det2(A)) < 1e-12) return { pts: [p.slice()], res: Infinity, ok: false, singular: true };
    const Ai = inv2(A); let x = p.slice(); const pts = [x];
    let res = Infinity, diverged = false;
    for (let it = 0; it <= maxIt; it++) {
      const Fx = M.F(x[0], x[1]), r = [Fx[0] - q[0], Fx[1] - q[1]]; res = Math.hypot(r[0], r[1]);
      if (res < 1e-12 || it === maxIt) break;
      const dx = mv2(Ai, r); x = [x[0] - dx[0], x[1] - dx[1]];
      if (!Number.isFinite(x[0]) || !Number.isFinite(x[1]) || Math.hypot(x[0], x[1]) > 1e3) { diverged = true; res = Infinity; break; }
      pts.push(x);
    }
    return { pts, res, ok: res < 1e-8, diverged };
  }

  const M = { FNS, remainder, gradNum, order, CURVES, XW, YW, solveY, slope, slope2, branch, iftBox, contour, chain, levelCurve, vertTangents, sliceRoots, MAPS, det2, inv2, mv2, mm2, sv2, opnorm, smin, imageArea, kappa, guaranteed, chord };
  (window.LabModels = window.LabModels || {})['multivariable-differentiation'] = M;

  const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sc = (a, k) => [a[0] * k, a[1] * k];
  const pm = (m, d = 3) => tx`\begin{pmatrix}${fmt(m[0][0], d)}&${fmt(m[0][1], d)}\\${fmt(m[1][0], d)}&${fmt(m[1][1], d)}\end{pmatrix}`;
  const pv = (v, d = 3) => tx`(${fmt(v[0], d)},\ ${fmt(v[1], d)})`;
  const FNAME = [[tx`\(f=\sin x\cos y\)`, tx`\(f=\sin x\cos y\)`], [tx`\(f=\tfrac14(x^2-y^2)\)`, tx`\(f=\tfrac14(x^2-y^2)\)`], [tx`\(f=xy/\sqrt{x^2+y^2}\), \(f(0,0)=0\)`, tx`\(f=xy/\sqrt{x^2+y^2}\)、\(f(0,0)=0\)`]];

  /* ================= 1. the derivative as the best linear map (3D) ================= */
  const W1 = 1.5, ZC = 2.2, GAP = 0.3;
  D['mvd-best-linear-map'] = {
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
      const k = Math.round(v.fn), a = v.a, b = v.b, h = 10 ** v.lz, u = [Math.cos(v.dir * DEG), Math.sin(v.dir * DEG)];
      const F = FNS[k], f0 = F.f(a, b), g = F.g(a, b), E = remainder(k, a, b, h), du = g[0] * u[0] + g[1] * u[1];
      const atOrigin = k === 2 && Math.hypot(a, b) < 1e-9;
      // blown-up coordinates about p: X = (x - a)/h, Y = (y - b)/h, Z = (f - f(p))/h; the tangent plane is Z = grad f . (X, Y)
      const Zb = (X, Y) => (F.f(a + h * X, b + h * Y) - f0) / h, Zp = (X, Y) => g[0] * X + g[1] * Y;
      const ord = order(k, a, b, h);
      st.cur = { k, a, b, h, u, g, f0, E, Zb, Zp, du };
      L.setText(st.cap1, T(tx`The graph of ${FNAME[k][0]} over the square \(|x-a|,|y-b|\le h\) about \(p=(${fmt(a, 2)},${fmt(b, 2)})\), with all three axes magnified by \(1/h=${fmt(1 / h, 1)}\), and the tangent plane \(z-f(p)=\nabla f(p)\cdot(x-a,y-b)\) (violet). The surface is colored by its height above or below the plane. Zoom in with the slider or the gold point on the right: a differentiable function flattens onto its plane. Drag the gold arrow \(\mathbf u\) to choose a direction; drag elsewhere to turn the view.`, tx`${FNAME[k][1]} のグラフを、\(p=(${fmt(a, 2)},${fmt(b, 2)})\) を中心とする正方形 \(|x-a|,|y-b|\le h\) の上で、三つの軸すべてを \(1/h=${fmt(1 / h, 1)}\) 倍に拡大して描き、接平面 \(z-f(p)=\nabla f(p)\cdot(x-a,y-b)\)（紫）を重ねています。曲面は平面からの高さで色分けしています。スライダーか右の金色の点で拡大すると、微分可能な関数は接平面に平らに重なっていきます。金色の矢印 \(\mathbf u\) をドラッグすると方向を選べ、それ以外の場所をドラッグすると視点が回ります。`));
      L.setText(st.cap2, T(tx`Contours of \(f\). The gold square is the window \(|x-a|,|y-b|\le h=${fmt(h, 3)}\) shown magnified on the left; drag the gold point to move \(p\).`, tx`\(f\) の等高線です。金色の正方形が、左で拡大している窓 \(|x-a|,|y-b|\le h=${fmt(h, 3)}\) です。金色の点をドラッグすると \(p\) が動きます。`));
      L.setText(st.cap3, T(tx`The worst error of the linear approximation on the window, \(E(h)=\max|f(p+\mathbf v)-f(p)-\nabla f(p)\cdot\mathbf v|\), on logarithmic axes. Differentiable means \(E(h)/h\to0\): the curve must eventually fall faster than the slope-1 guide. Drag the gold point to zoom.`, tx`窓の上での一次近似の最大誤差 \(E(h)=\max|f(p+\mathbf v)-f(p)-\nabla f(p)\cdot\mathbf v|\) を対数目盛で描いています。微分可能とは \(E(h)/h\to0\) のことで、曲線はいずれ傾き 1 の目安より速く下がらなければなりません。金色の点をドラッグすると拡大率が変わります。`));

      // contour map
      st.g2.replaceChildren();
      const fm = L.fig(st.g2, { x: [-2, 2], y: [-2, 2], equal: true, maxH: 290, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
      fm.raster((x, y) => 0.8 * clamp(F.f(x, y), -1, 1), { cmap: 'div', res: 4 });
      for (let lv = -1; lv <= 1.001; lv += 0.25) for (const ln of chain(contour(F.f, lv, -2, 2, -2, 2, 80, 80))) fm.line(ln, { c: 'ink', w: Math.abs(lv) < 1e-9 ? 1.2 : 0.7, op: Math.abs(lv) < 1e-9 ? 0.7 : 0.4 });
      fm.line([[a - h, b - h], [a + h, b - h], [a + h, b + h], [a - h, b + h], [a - h, b - h]], { c: 'hl', w: 2 });
      fm.arrow([a, b], add([a, b], sc(u, 0.55)), { c: 'c2', w: 2 });
      fm.handle(a, b, { c: 'hl', bounds: [-1.5, 1.5, -1.5, 1.5], snap: 0.05, label: T('point p', '点 p'), onDrag: (x, y) => { ctx.set('a', x, true); ctx.set('b', y); } });

      // remainder against the window size, log-log
      st.g3.replaceChildren();
      const lg = L.fig(st.g3, { x: [-3, 0], y: [-10, 0.5], aspect: 0.62, maxH: 250, xlabel: T(tx`window half-width \(\log_{10}h\)`, tx`窓の半幅 \(\log_{10}h\)`), ylabel: tx`\(\log_{10}E(h)\)`,
        ticksX: [[-3, '-3'], [-2, '-2'], [-1, '-1'], [0, '0']], ticksY: [[-10, '-10'], [-8, '-8'], [-6, '-6'], [-4, '-4'], [-2, '-2'], [0, '0']] });
      const lE = Math.log10(Math.max(E, 1e-14));
      lg.line([[-3, lE + (-3 - v.lz)], [0, lE - v.lz]], { c: 'muted', w: 1.3, dash: '5 4' });
      lg.line([[-3, lE + 2 * (-3 - v.lz)], [0, lE - 2 * v.lz]], { c: 'c3', w: 1.3, dash: '5 4' });
      lg.line(L.sample(-3, 0, 72, (t) => [t, Math.log10(Math.max(remainder(k, a, b, 10 ** t, 10), 1e-14))]), { c: 'c1', w: 2.4 });
      lg.handle(v.lz, lE, { c: 'hl', axis: 'x', bounds: [-2.5, 0, -10, 0.5], label: T('zoom', '拡大率'), onDrag: (x) => ctx.set('lz', x) });

      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c4', kind: 'fill', label: T('tangent plane', '接平面') }, { c: 'c2', label: T(tx`graph along \(\mathbf u\)`, tx`\(\mathbf u\) 方向のグラフ`) }, { c: 'c4', label: T(tx`tangent line, slope \(D_{\mathbf u}f\)`, tx`接線、傾き \(D_{\mathbf u}f\)`) }, { c: 'hl', label: T(tx`point \(p\) and window`, tx`点 \(p\) と窓`) }, { c: 'c1', label: tx`\(E(h)\)` }, { c: 'muted', dash: true, label: T(tx`slope 1, \(E\propto h\)`, tx`傾き 1、\(E\propto h\)`) }, { c: 'c3', dash: true, label: T(tx`slope 2, \(E\propto h^2\)`, tx`傾き 2、\(E\propto h^2\)`) }]);
      ctx.readout([
        { k: tx`\(f(p)\)`, v: tx`\(${fmt(f0, 4)}\)` },
        { k: T(tx`gradient \(\nabla f(p)=(f_x,f_y)\)`, tx`勾配 \(\nabla f(p)=(f_x,f_y)\)`), v: tx`\(${pv(g, 4)}\)`, tone: 'key' },
        { k: T(tx`directional derivative \(D_{\mathbf u}f=\nabla f\cdot\mathbf u\)`, tx`方向微分 \(D_{\mathbf u}f=\nabla f\cdot\mathbf u\)`), v: tx`\(${fmt(du, 4)}\)` },
        { k: T(tx`worst error \(E(h)\)`, tx`最大誤差 \(E(h)\)`), v: tx`\(${sci(E)}\)` },
        { k: tx`\(E(h)/h\)`, v: tx`\(${sci(E / h)}\)`, tone: atOrigin ? 'warn' : 'good' },
        { k: T(tx`observed order, \(\log_2 E(h)/E(h/2)\)`, tx`観測された次数 \(\log_2 E(h)/E(h/2)\)`), v: tx`\(${fmt(ord, 2)}\)` },
      ], atOrigin
        ? T(tx`At the origin both partial derivatives exist and are 0, yet \(E(h)/h=1/\sqrt2\) for every \(h\): the graph is a cone that looks the same at every magnification, so no plane fits and \(f\) is not differentiable there.`, tx`原点では偏微分はどちらも存在して 0 ですが、どの \(h\) でも \(E(h)/h=1/\sqrt2\) です。グラフはどの倍率でも同じに見える錐で、合う平面がなく、\(f\) はそこで微分可能ではありません。`)
        : T(tx`\(E(h)/h\to0\) as the window shrinks: the linear map \(\mathbf v\mapsto\nabla f(p)\cdot\mathbf v\) is the derivative. The order is 2 where the Hessian is non-zero, because the error is the quadratic Taylor term.`, tx`窓を縮めると \(E(h)/h\to0\) となり、線形写像 \(\mathbf v\mapsto\nabla f(p)\cdot\mathbf v\) が微分です。ヘッセ行列が 0 でないところでは誤差は 2 次のテイラー項なので、次数は 2 になります。`));

      const tip = (deg) => { const w = [Math.cos(deg * DEG), Math.sin(deg * DEG)], c = st.cur; return [W1 * 0.8 * w[0], W1 * 0.8 * w[1], W1 * clamp(0.8 * (c.g[0] * w[0] + c.g[1] * w[1]), -ZC, ZC)]; };
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.9, maxH: 540, camera: [1.25, -5.9, 3.8], target: [0, 0, -0.1], fov: 31,
        label: T('3D graph of the function near the point, magnified, with its tangent plane. Drag the gold arrow to choose a direction; drag elsewhere to rotate.', '点の近くで拡大した関数の 3D グラフと接平面。金色の矢印をドラッグすると方向を選べ、それ以外をドラッグすると回転します。'),
        init(S) {
          st.flat = false; st.S = S;
          st.surf = S.surface(() => [0, 0, 0], { u: [-1, 1], v: [-1, 1], nu: 110, nv: 110, c: 'c1', rough: 0.5, wire: true, wireEvery: 11, colour: () => S.colour('c1') });
          st.plane = S.surface(() => [0, 0, 0], { u: [-1, 1], v: [-1, 1], nu: 2, nv: 2, c: 'c4', opacity: 0.3, rough: 0.3, coat: 0.4 }); st.plane.castShadow = false;
          st.rim = S.lines([], { c: 'c4', opacity: 0.95, w: 1.8 });
          st.grid = S.lines([], { c: 'c4', opacity: 0.5, w: 1 });
          st.curve = S.tube([[0, 0, 0], [1, 0, 0]], { r: 0.022, c: 'c2' });
          st.tline = S.tube([[0, 0, 0], [1, 0, 0]], { r: 0.014, c: 'c4' });
          st.arrow = S.arrow([0, 0, 0], [1, 0, 0], { c: 'hl', r: 0.026 });
          st.pt = S.sphere([0, 0, 0], 0.055, { c: 'hl' });
          st.lbl = { p: S.label(tx`\(p\)`, [0, 0, 0], { math: true, c: 'hl', dx: -12, dy: -10 }), u: S.label(tx`\(\mathbf u\)`, [1, 0, 0], { math: true, c: 'hl', dx: 10, dy: -8 }), pl: S.label(T('tangent plane', '接平面'), [W1, -W1, 0], { small: true, c: 'c4', align: 'end', dx: -6 }) };
          st.hdl = S.handle(tip(v.dir), { c: 'hl', r: 0.075, plane: [[0, 0, 1], [0, 0, 0]], onDrag: (q) => { let d = Math.atan2(q.y, q.x) / DEG; d = ((Math.round(d / 5) * 5) % 360 + 360) % 360; ctx.set('dir', d); return tip(d); } });
        },
        update(S) {
          const c = st.cur, s = W1, z = (Z) => s * clamp(Z, -ZC, ZC);
          st.surf.update((X, Y) => [s * X, s * Y, z(c.Zb(X, Y))], (X, Y) => S.cmap.div(clamp((c.Zb(X, Y) - c.Zp(X, Y)) / GAP, -1, 1)));
          const lift = 0.006;
          st.plane.update((X, Y) => [s * X, s * Y, z(c.Zp(X, Y)) + lift]);
          const P = (X, Y) => [s * X, s * Y, z(c.Zp(X, Y)) + 2 * lift];
          st.rim.update([[P(-1, -1), P(1, -1)], [P(1, -1), P(1, 1)], [P(1, 1), P(-1, 1)], [P(-1, 1), P(-1, -1)]]);
          const gl = []; for (let i = 1; i < 4; i++) { const t = -1 + i / 2; gl.push([P(t, -1), P(t, 1)], [P(-1, t), P(1, t)]); } st.grid.update(gl);
          const U = c.u;
          st.curve.update(L.sample(-1, 1, 120, (t) => [s * t * U[0], s * t * U[1], z(c.Zb(t * U[0], t * U[1])) + 0.012]));
          st.tline.update([[-s * U[0], -s * U[1], z(-c.du) + 2 * lift], [s * U[0], s * U[1], z(c.du) + 2 * lift]]);
          const tp = tip(v.dir);
          st.arrow.set([0, 0, 2 * lift], [tp[0], tp[1], tp[2]]);
          st.hdl.setPlane([-c.g[0], -c.g[1], 1], [0, 0, 0]); st.hdl.at(tp);
          st.lbl.u.set(tp); st.lbl.pl.set(P(1, -1));
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const c = st.cur;
          const f = L.fig(st.v3, { x: [-1, 1], y: [-1, 1], equal: true, maxH: 440, xlabel: tx`\((x-a)/h\)`, ylabel: tx`\((y-b)/h\)` });
          f.raster((X, Y) => clamp((c.Zb(X, Y) - c.Zp(X, Y)) / GAP, -1, 1), { cmap: 'div' });
          for (const ln of chain(contour((X, Y) => c.Zb(X, Y), 0, -1, 1, -1, 1, 60, 60))) f.line(ln, { c: 'ink', w: 1 });
          f.arrow([0, 0], sc(c.u, 0.8), { c: 'hl', w: 2.6 });
          L.h('p', 'lab-cap', st.v3, T('Without 3D: the height of the magnified graph above its tangent plane, warm above and cool below; it fades to neutral as you zoom in.', '3D を使わない表示です。拡大したグラフの接平面からの高さを、上は暖色、下は寒色で示します。拡大すると中間色に近づきます。'));
        },
      });
    },
  };

  /* ================= 2. the implicit function theorem ================= */
  const CNAME = [[tx`\(F=x^2+y^2-1\)`, tx`\(F=x^2+y^2-1\)`], [tx`\(F=y^2-x^3+x\)`, tx`\(F=y^2-x^3+x\)`], [tx`\(F=(x^2+y^2)^2-2(x^2-y^2)\)`, tx`\(F=(x^2+y^2)^2-2(x^2-y^2)\)`]];
  D['mvd-implicit-curve'] = {
    render(ctx, v) {
      const k = Math.round(v.fn), C = CURVES[k], px = v.px, py = v.py, c = C.F(px, py), G = C.G(px, py), gn = Math.hypot(G[0], G[1]);
      const lines = levelCurve(k, c), vts = vertTangents(k, c, lines), br = branch(k, px, py), box = iftBox(k, px, py);
      const solvable = !!br, s1 = solvable ? slope(k, px, py) : NaN, s2 = solvable ? slope2(k, px, py) : NaN;
      const roots = sliceRoots(k, px, c);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The level curve ${CNAME[k][0]} \(=c\) through the gold point, over the shading of \(F-c\) (warm positive, cool negative). Where \(\partial F/\partial y\ne0\) the curve near the point is a graph \(y=g(x)\) (gold), with slope \(g'=-F_x/F_y\) (violet). Inside the teal box \(F_y\) keeps its sign and \(F-c\) changes sign from bottom to top, so each vertical line meets the curve there exactly once. Orange rings mark vertical tangents, where \(F_y=0\). Drag the gold point along the curve, or across it to change \(c\).`, tx`金色の点を通る等高線 ${CNAME[k][1]} \(=c\) を、\(F-c\) の濃淡（正は暖色、負は寒色）の上に描いています。\(\partial F/\partial y\ne0\) なら、点の近くで曲線はグラフ \(y=g(x)\)（金）で、傾きは \(g'=-F_x/F_y\)（紫）です。青緑の箱の中では \(F_y\) の符号が一定で、\(F-c\) は下から上へ符号を変えるので、どの縦線も箱の中で曲線とちょうど一回交わります。オレンジの輪は \(F_y=0\) となる縦の接線の位置です。金色の点を曲線に沿ってドラッグするか、横切ってドラッグして \(c\) を変えてください。`));
      const f = L.fig(c1, { x: XW, y: YW, equal: true, maxH: 460, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
      f.raster((x, y) => 0.55 * Math.tanh((C.F(x, y) - c) / 0.8), { cmap: 'div', res: 3 });
      f.vline(px, { c: 'muted', w: 1.2, dash: '4 4' });
      if (box) {
        const bx = [[px - box.a, py - box.b], [px + box.a, py - box.b], [px + box.a, py + box.b], [px - box.a, py + box.b]];
        f.poly(bx, { c: 'c3', fill: true, fo: 0.12, w: 0 }); f.line([...bx, bx[0]], { c: 'c3', w: 1.8, dash: '6 4' });
      }
      for (const ln of lines) f.line(ln, { c: 'ink', w: 1.6 });
      if (br) f.line(br.pts, { c: 'hl', w: 4.2, op: 0.9 });
      for (const y of roots) if (Math.abs(y - py) > 1e-4) f.dot(px, y, { c: 'muted', r: 3.5 });
      for (const q of vts) { f.dot(q.p[0], q.p[1], { c: 'c2', r: 6, hollow: true }); if (q.singular) f.dot(q.p[0], q.p[1], { c: 'c2', r: 3 }); }
      if (solvable && Number.isFinite(s1)) {
        const L0 = 0.75 / Math.hypot(1, s1); f.line([[px - L0, py - s1 * L0], [px + L0, py + s1 * L0]], { c: 'c4', w: 2, dash: '7 4' });
      } else if (gn > 1e-9) f.line([[px, py - 0.75], [px, py + 0.75]], { c: 'c4', w: 2, dash: '7 4' });
      f.handle(px, py, { c: 'hl', bounds: [XW[0], XW[1], YW[0], YW[1]], snap: 0.01, label: T('point on the curve', '曲線上の点'), onDrag: (x, y) => { ctx.set('px', x, true); ctx.set('py', y); } });

      // the vertical slice: solving for y at fixed x is a one-variable root problem
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The slice \(y\mapsto F(${fmt(px, 2)},y)-c\) along the dashed vertical line. Points of the curve above \(x=${fmt(px, 2)}\) are its zeros. The theorem's hypothesis \(F_y\ne0\) says the zero at the gold point is a clean crossing (violet tangent), so moving \(x\) a little moves it a little. At \(F_y=0\) the graph only touches zero, and a small change of \(x\) gives two zeros or none.`, tx`破線の縦線に沿った断面 \(y\mapsto F(${fmt(px, 2)},y)-c\) です。\(x=${fmt(px, 2)}\) の上にある曲線の点はこの関数の零点です。定理の仮定 \(F_y\ne0\) は、金色の点の零点がきれいに横切る零点（紫の接線）であることを意味し、\(x\) を少し動かしても零点は少ししか動きません。\(F_y=0\) ではグラフは 0 に接するだけで、\(x\) を少し変えると零点が二つになるか、なくなります。`));
      const ys = L.sample(YW[0], YW[1], 240, (y) => [y, C.F(px, y) - c]);
      let lo = Math.min(...ys.map((q) => q[1])), hi = Math.max(...ys.map((q) => q[1]));
      const span = Math.max(0.6, Math.min(6, Math.max(Math.abs(lo), Math.abs(hi))));
      const sg = L.fig(c2, { x: YW, y: [-span * 1.08, span * 1.08], aspect: 0.72, maxH: 330, xlabel: tx`\(y\)`, ylabel: tx`\(F(x_0,y)-c\)` });
      sg.hline(0, { c: 'muted', w: 1 });
      sg.line(ys.map((q) => [q[0], clamp(q[1], -span * 1.2, span * 1.2)]), { c: 'c1', w: 2.4 });
      if (Math.abs(G[1]) > 1e-9) { const w = Math.min(0.5, (0.8 * span) / Math.abs(G[1])); sg.line([[py - w, -G[1] * w], [py + w, G[1] * w]], { c: 'c4', w: 2, dash: '6 4' }); }
      for (const y of roots) sg.dot(y, 0, { c: Math.abs(y - py) < 1e-4 ? 'hl' : 'muted', r: Math.abs(y - py) < 1e-4 ? 6 : 4 });
      if (box) { sg.vline(py - box.b, { c: 'c3', dash: '6 4' }); sg.vline(py + box.b, { c: 'c3', dash: '6 4' }); }

      L.legend(ctx.host, [{ c: 'ink', label: T(tx`level curve \(F=c\)`, tx`等高線 \(F=c\)`) }, { c: 'hl', label: T(tx`local graph \(y=g(x)\)`, tx`局所的なグラフ \(y=g(x)\)`) }, { c: 'c4', dash: true, label: T('tangent line', '接線') }, { c: 'c3', kind: 'fill', label: T('box of the theorem', '定理の箱') }, { c: 'c2', kind: 'dot', label: T(tx`vertical tangent, \(F_y=0\)`, tx`縦の接線、\(F_y=0\)`) }, { c: 'c1', label: T(tx`slice \(F(x_0,y)-c\)`, tx`断面 \(F(x_0,y)-c\)`) }]);
      const ends = br ? br.ends.filter((e) => e === 'turn').length : 0;
      ctx.readout([
        { k: T(tx`level \(c=F(x_0,y_0)\)`, tx`等高線の値 \(c=F(x_0,y_0)\)`), v: tx`\(${fmt(c, 4)}\)` },
        { k: tx`\(\nabla F=(F_x,F_y)\)`, v: tx`\(${pv(G, 4)}\)`, tone: 'key' },
        { k: tx`\(g'(x_0)=-F_x/F_y\)`, v: solvable ? tx`\(${fmt(s1, 4)}\)` : T(tx`\(\text{none: }F_y=0\)`, tx`\(\text{なし: }F_y=0\)`), tone: solvable ? 'good' : 'warn' },
        { k: tx`\(g''(x_0)\)`, v: solvable ? tx`\(${fmt(s2, 4)}\)` : tx`\(-\)` },
        { k: T(tx`box half-widths \((a,b)\)`, tx`箱の半幅 \((a,b)\)`), v: box ? tx`\(${pv([box.a, box.b], 3)}\)` : tx`\(-\)` },
        { k: T(tx`zeros on the line \(x=x_0\)`, tx`直線 \(x=x_0\) 上の零点の数`), v: tx`\(${roots.length}\)` },
      ], gn < 0.05
        ? T(tx`Here \(\nabla F\approx0\): a singular point of the curve. Neither \(y=g(x)\) nor \(x=h(y)\) is available, and the curve may cross itself.`, tx`ここでは \(\nabla F\approx0\) で、曲線の特異点です。\(y=g(x)\) も \(x=h(y)\) も使えず、曲線が自分自身と交わることがあります。`)
        : !solvable ? T(tx`\(F_y=0\) here: the tangent is vertical and no function \(y=g(x)\) describes the curve near the point. Since \(F_x\ne0\), the theorem with the roles swapped gives \(x=h(y)\) instead.`, tx`ここでは \(F_y=0\) で、接線は縦になり、点の近くの曲線を表す関数 \(y=g(x)\) はありません。\(F_x\ne0\) なので、役割を入れ替えた定理から代わりに \(x=h(y)\) が得られます。`)
          : T(tx`The gold branch is the unique solution through the point; it continues until \(F_y\) vanishes${ends ? ', where it stops at a vertical tangent' : ''}. Its slope \(-F_x/F_y\) comes from differentiating \(F(x,g(x))=c\).`, tx`金色の枝が点を通るただ一つの解で、\(F_y\) が 0 になるところまで続きます${ends ? '。そこで縦の接線にぶつかって止まります' : ''}。傾き \(-F_x/F_y\) は \(F(x,g(x))=c\) を微分して得られます。`));
    },
  };

  /* ================= 3. the inverse function theorem ================= */
  const MNAME = [[tx`the cusp map \(F(x,y)=(x,\ y^3+xy)\)`, tx`カスプ写像 \(F(x,y)=(x,\ y^3+xy)\)`], [tx`the squaring map \(F(x,y)=(x^2-y^2,\ 2xy)\), that is \(z\mapsto z^2\)`, tx`2 乗写像 \(F(x,y)=(x^2-y^2,\ 2xy)\)、つまり \(z\mapsto z^2\)`], [tx`polar coordinates \(F(r,\theta)=(r\cos\theta,\ r\sin\theta)\)`, tx`極座標 \(F(r,\theta)=(r\cos\theta,\ r\sin\theta)\)`]];
  const STEP = 0.55;
  D['mvd-inverse-map'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const k = Math.round(v.map), Mp = MAPS[k], [dx0, dx1, dy0, dy1] = Mp.dom, [ix0, ix1, iy0, iy1] = Mp.img, polar = k === 2;
      const p = [clamp(v.px, dx0, dx1), clamp(v.py, dy0, dy1)], q = [clamp(v.qu, ix0, ix1), clamp(v.qv, iy0, iy1)], d = v.d;
      const A = Mp.J(p[0], p[1]), dt = det2(A), Fp = Mp.F(p[0], p[1]), sing = Math.abs(dt) < 1e-9, Ai = sing ? null : inv2(A);
      const kap = kappa(k, p, d), rho = kap < 1 ? (1 - kap) * d * smin(A) : 0, area = imageArea(k, p, d), ratio = area / (PI * d * d);
      const it = chord(k, p, q), mx = 0.5 * (dx1 - dx0), my = 0.5 * (dy1 - dy0);
      // draw the iterates only while they stay near the window: a diverging run is reported in the readout
      const away = it.pts.findIndex((s) => s[0] < dx0 - mx || s[0] > dx1 + mx || s[1] < dy0 - my || s[1] > dy1 + my), shown = away < 0 ? it.pts : it.pts.slice(0, away);
      const dq = Math.hypot(q[0] - Fp[0], q[1] - Fp[1]), inside = rho > 0 && dq <= rho;
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Domain of ${MNAME[k][0]}, shaded by the sign of \(\det DF\) (warm positive, cool negative); the dashed gray ${polar ? 'line \\(r=0\\)' : k === 1 ? 'point, the origin,' : 'parabola \\(x=-3y^2\\)'} is where \(\det DF=0\). Drag the gold point \(p\); the blue disc has radius \(\delta\).${polar ? tx` The axes have different scales, so the disc looks like an ellipse.` : ''}`, tx`${MNAME[k][1]} の定義域を \(\det DF\) の符号（正は暖色、負は寒色）で塗り分けています。灰色の破線の${polar ? '直線 \\(r=0\\)' : k === 1 ? '点（原点）' : '放物線 \\(x=-3y^2\\)'}が \(\det DF=0\) となるところです。金色の点 \(p\) をドラッグしてください。青い円板の半径は \(\delta\) です。${polar ? '二つの軸の目盛りが違うので、円板は楕円に見えます。' : ''}`));
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The image. Blue is the exact image of the disc, dashed violet its linear approximation \(F(p)+DF(p)(\text{disc})\); the area ratio tends to \(\det DF(p)\). Every target inside the teal circle has exactly one preimage in the disc. Drag the violet target \(\mathbf q\) and press Play: the orange points are the steps of \(\mathbf x\mapsto\mathbf x-DF(p)^{-1}(F(\mathbf x)-\mathbf q)\).`, tx`像の平面です。青が円板の正確な像、紫の破線がその一次近似 \(F(p)+DF(p)(\text{円板})\) で、面積の比は \(\det DF(p)\) に近づきます。青緑の円の内側にあるどの目標も、円板の中にちょうど一つの逆像をもちます。紫の目標 \(\mathbf q\) をドラッグして再生してください。オレンジの点が \(\mathbf x\mapsto\mathbf x-DF(p)^{-1}(F(\mathbf x)-\mathbf q)\) の各段階です。`));
      const fd = L.fig(c1, polar ? { x: [dx0, dx1], y: [dy0, dy1], aspect: 1.15, maxH: 460, xlabel: tx`\(r\)`, ylabel: tx`\(\theta\)` } : { x: [dx0, dx1], y: [dy0, dy1], equal: true, maxH: 460, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
      const fi = L.fig(c2, { x: [ix0, ix1], y: [iy0, iy1], equal: true, maxH: 460, xlabel: tx`\(u\)`, ylabel: tx`\(v\)` });
      const dscale = k === 1 ? 3 : 1;
      fd.raster((x, y) => 0.4 * Math.tanh(det2(Mp.J(x, y)) / dscale), { cmap: 'div', res: 4 });
      // coordinate grid and its image
      const gx = polar ? L.seq(12, (i) => -0.5 + 0.25 * i) : L.seq(13, (i) => -1.5 + 0.25 * i);
      const gy = polar ? L.seq(13, (i) => -PI + (i * PI) / 6) : L.seq(13, (i) => -1.5 + 0.25 * i);
      const lineX = (x) => L.sample(dy0, dy1, 160, (y) => [x, y]), lineY = (y) => L.sample(dx0, dx1, 160, (x) => [x, y]);
      const img = (pts) => pts.map((s) => Mp.F(s[0], s[1]));
      for (const x of gx) { const ln = lineX(x); fd.line(ln, { c: 'c1', w: 0.8, op: 0.35 }); fi.line(img(ln), { c: 'c1', w: 0.8, op: 0.35 }); }
      for (const y of gy) { const ln = lineY(y); fd.line(ln, { c: 'c3', w: 0.8, op: 0.4 }); fi.line(img(ln), { c: 'c3', w: 0.8, op: 0.4 }); }
      // critical set and critical values
      if (k === 1) { fd.dot(0, 0, { c: 'muted', r: 4 }); fi.dot(0, 0, { c: 'muted', r: 4 }); }
      else {
        for (const ln of chain(contour((x, y) => det2(Mp.J(x, y)), 0, dx0, dx1, dy0, dy1, 120, 120))) {
          fd.line(ln, { c: 'muted', w: 2.4, dash: '6 4' });
        }
        // the image of the fold parabola x = -3y^2 is the cusp u = -3y^2, v = -2y^3
        if (k === 0) fi.line(img(L.sample(-0.75, 0.75, 240, (y) => [-3 * y * y, y])), { c: 'muted', w: 2.6 });
        if (polar) fi.dot(0, 0, { c: 'muted', r: 4 });
      }
      // the disc, its image, the linear approximation and the guaranteed disc
      const circ = L.sample(0, TAU, 240, (t) => [p[0] + d * Math.cos(t), p[1] + d * Math.sin(t)]);
      fd.poly(circ, { c: 'c1', fill: true, fo: 0.22, w: 2 });
      fi.poly(img(circ), { c: 'c1', fill: true, fo: 0.22, w: 2 });
      fi.line(L.sample(0, TAU, 120, (t) => add(Fp, mv2(A, [d * Math.cos(t), d * Math.sin(t)]))), { c: 'c4', w: 1.8, dash: '6 4' });
      if (rho > 0) fi.circle(Fp[0], Fp[1], rho, { c: 'c3', w: 2, dash: '3 3' });
      if (polar) for (const s of [-1, 1]) { const y2 = p[1] + s * TAU; if (y2 > dy0 && y2 < dy1) { fd.dot(p[0], y2, { c: 'hl', r: 5, hollow: true }); fd.text(p[0], y2, T('same image', '同じ像'), { c: 'hl', anchor: 'start', dx: 9, dy: 4, small: true }); } }
      fi.dot(Fp[0], Fp[1], { c: 'hl', r: 5 }); fi.text(Fp[0], Fp[1], tx`\(F(p)\)`, { c: 'hl', anchor: 'end', dx: -8, dy: -8 });
      fd.handle(p[0], p[1], { c: 'hl', bounds: [dx0, dx1, dy0, dy1], snap: 0.01, label: T('point p', '点 p'), onDrag: (x, y) => { ctx.set('px', x, true); ctx.set('py', y); } });
      fi.handle(q[0], q[1], { c: 'c4', bounds: [ix0, ix1, iy0, iy1], snap: 0.01, label: T('target q', '目標 q'), onDrag: (x, y) => { ctx.set('qu', x, true); ctx.set('qv', y); } });
      fi.text(q[0], q[1], tx`\(\mathbf q\)`, { c: 'c4', anchor: 'start', dx: 9, dy: 14 });

      // the iteration, step by step
      const drawSteps = (n) => {
        fd.clear('over'); fi.clear('over');
        const pts = shown.slice(0, Math.max(1, n)), ims = img(pts);
        if (pts.length > 1) { fd.line(pts, { c: 'c2', w: 1.4, layer: 'over' }); fi.line(ims, { c: 'c2', w: 1.4, layer: 'over' }); }
        pts.forEach((s, i) => { if (i) { fd.dot(s[0], s[1], { c: 'c2', r: 3.5, layer: 'over' }); fi.dot(ims[i][0], ims[i][1], { c: 'c2', r: 3.5, layer: 'over' }); } });
      };
      const ah = L.h('div', '', ctx.host);
      st.anim = L.animator(ah, (dt2, t, labEl) => { const n = Math.min(shown.length, 1 + Math.floor(t / STEP)); drawSteps(n); labEl.textContent = T(`step ${n - 1} of ${it.pts.length - 1}`, `${it.pts.length - 1} 段階中 ${n - 1} 段階`); return n < shown.length; }, { autoplay: false, once: true, initialT: 99, playLabel: T('Run the iteration', '反復を実行') });

      L.legend(ctx.host, [{ c: 'hl', kind: 'dot', label: T(tx`point \(p\) and \(F(p)\)`, tx`点 \(p\) と \(F(p)\)`) }, { c: 'c1', kind: 'fill', label: T('disc and its image', '円板とその像') }, { c: 'c4', dash: true, label: T(tx`linear image \(DF(p)\)`, tx`一次近似の像 \(DF(p)\)`) }, { c: 'c3', dash: true, label: T(tx`guaranteed targets, radius \(\rho\)`, tx`保証された目標、半径 \(\rho\)`) }, { c: 'c2', label: T('iteration', '反復') }, { c: 'muted', dash: true, label: T(tx`\(\det DF=0\) and its image`, tx`\(\det DF=0\) とその像`) }]);
      const notes = sing
        ? T(tx`\(DF(p)\) is singular, so the theorem promises nothing here. ${k === 0 ? 'On the fold the disc is folded over itself: its image has nearly zero signed area, and nearby targets on one side have two preimages and on the other side none.' : 'Every direction collapses onto a point or a line, and the map is not one to one on any disc about \\(p\\).'}`, tx`\(DF(p)\) は特異なので、定理はここでは何も保証しません。${k === 0 ? '折り目の上では円板は折り重なり、像の符号付き面積はほぼ 0 です。近くの目標は、片側では逆像が二つ、反対側では一つもありません。' : 'どの方向も点か直線に潰れ、\\(p\\) のまわりのどの円板でも写像は一対一になりません。'}`)
        : kap >= 1 ? T(tx`On this disc \(DF\) varies too much (\(\kappa\ge1\)): shrink \(\delta\) or move \(p\) away from \(\det DF=0\), and the guaranteed disc appears.`, tx`この円板では \(DF\) の変化が大きすぎます（\(\kappa\ge1\)）。\(\delta\) を小さくするか、\(p\) を \(\det DF=0\) から離すと、保証された円板が現れます。`)
          : inside ? T(tx`\(\mathbf q\) is inside the guaranteed disc, so the iteration is a contraction with factor at most \(\kappa\) and converges to the unique preimage of \(\mathbf q\) in the disc: that preimage is \(F^{-1}(\mathbf q)\), and \(D(F^{-1})=DF^{-1}\).`, tx`\(\mathbf q\) は保証された円板の内側にあるので、反復は比が高々 \(\kappa\) の縮小写像で、円板内の \(\mathbf q\) のただ一つの逆像に収束します。その逆像が \(F^{-1}(\mathbf q)\) で、\(D(F^{-1})=DF^{-1}\) です。`)
            : T(tx`\(\mathbf q\) is outside the guaranteed disc: the iteration may still converge, perhaps to a preimage outside the disc, but nothing is promised. Move \(\mathbf q\) into the teal circle.`, tx`\(\mathbf q\) は保証された円板の外側です。それでも反復が収束することはあり、円板の外の逆像に行くこともありますが、何も保証されません。\(\mathbf q\) を青緑の円の中に動かしてください。`);
      ctx.readout([
        { k: tx`\(DF(p)\)`, v: tx`\(${pm(A)}\)` },
        { k: tx`\(\det DF(p)\)`, v: tx`\(${fmt(dt, 4)}\)`, tone: sing ? 'warn' : 'key' },
        { k: T(tx`signed area ratio \(\text{area}\,F(\text{disc})/\pi\delta^2\)`, tx`符号付き面積比 \(\text{area}\,F(\text{円板})/\pi\delta^2\)`), v: tx`\(${fmt(ratio, 4)}\)`, tone: 'good' },
        { k: tx`\(\kappa=\max\|I-DF(p)^{-1}DF(\mathbf x)\|\)`, v: Number.isFinite(kap) ? tx`\(${fmt(kap, 3)}\)` : tx`\(\infty\)`, tone: kap < 1 ? 'good' : 'warn' },
        { k: T(tx`guaranteed radius \(\rho=(1-\kappa)\,\delta\,\sigma_{\min}\)`, tx`保証される半径 \(\rho=(1-\kappa)\,\delta\,\sigma_{\min}\)`), v: tx`\(${fmt(rho, 4)}\)` },
        { k: T(tx`steps, final \(|F(\mathbf x_n)-\mathbf q|\)`, tx`段階数と最後の \(|F(\mathbf x_n)-\mathbf q|\)`), v: it.singular ? tx`\(-\)` : tx`\(${it.pts.length - 1},\ ${Number.isFinite(it.res) ? sci(it.res) : '\\infty'}\)`, tone: it.ok ? 'good' : 'warn' },
        { k: T(tx`derivative of the inverse \(DF(p)^{-1}\)`, tx`逆写像の微分 \(DF(p)^{-1}\)`), v: Ai ? tx`\(${pm(Ai)}\)` : tx`\(-\)` },
      ], notes);
    },
  };
})();
