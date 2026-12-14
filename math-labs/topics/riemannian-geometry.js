'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, clamp = L.clamp, tx = String.raw;
  const D = (window.LabDefs = window.LabDefs || {});
  const PI = Math.PI, TAU = 2 * PI, rad = (d) => (d * PI) / 180, deg = (r) => (r * 180) / PI;
  // numbers inside TeX: an ASCII minus and a fixed number of decimals
  const nt = (x, d = 3) => (Math.abs(x) < 0.5 * 10 ** -d ? (0).toFixed(d) : x.toFixed(d));

  /* ---------------- vectors in R^3 ---------------- */
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = (a) => Math.hypot(a[0], a[1], a[2]);
  const unit = (a) => mul(a, 1 / (norm(a) || 1));
  const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

  /* ================= surfaces as level sets F = 0 in R^3 ================= */
  // 0: sphere of radius 1.25; 1: triaxial ellipsoid 1.7 x 1.25 x 0.85; 2: torus R = 1.55, r = 0.62
  const ELL = [[1.25, 1.25, 1.25], [1.7, 1.25, 0.85]], TOR = { R: 1.55, r: 0.62 };
  function surface(k) {
    if (k === 2) {
      const { R, r } = TOR, R2 = R * R;
      const sF = (p) => p[0] * p[0] + p[1] * p[1] + p[2] * p[2] + R2 - r * r;
      return {
        k, kind: 'torus', R, r,
        F: (p) => { const s = sF(p); return s * s - 4 * R2 * (p[0] * p[0] + p[1] * p[1]); },
        grad: (p) => { const s = sF(p); return [4 * s * p[0] - 8 * R2 * p[0], 4 * s * p[1] - 8 * R2 * p[1], 4 * s * p[2]]; },
        hess: (p) => { const s = sF(p), [x, y, z] = p; return [[4 * s + 8 * x * x - 8 * R2, 8 * x * y, 8 * x * z], [8 * x * y, 4 * s + 8 * y * y - 8 * R2, 8 * y * z], [8 * x * z, 8 * y * z, 4 * s + 8 * z * z]]; },
        X: (u, v) => [(R + r * Math.cos(v)) * Math.cos(u), (R + r * Math.cos(v)) * Math.sin(u), r * Math.sin(v)],
        chart: (p) => [Math.atan2(p[1], p[0]), Math.atan2(p[2], Math.hypot(p[0], p[1]) - R)],
        east: (u) => [-Math.sin(u), Math.cos(u), 0],
      };
    }
    const [a, b, c] = ELL[k ? 1 : 0];
    return {
      k, kind: k ? 'ellipsoid' : 'sphere', a, b, c,
      F: (p) => (p[0] * p[0]) / (a * a) + (p[1] * p[1]) / (b * b) + (p[2] * p[2]) / (c * c) - 1,
      grad: (p) => [(2 * p[0]) / (a * a), (2 * p[1]) / (b * b), (2 * p[2]) / (c * c)],
      hess: () => [[2 / (a * a), 0, 0], [0, 2 / (b * b), 0], [0, 0, 2 / (c * c)]],
      X: (u, v) => [a * Math.cos(v) * Math.cos(u), b * Math.cos(v) * Math.sin(u), c * Math.sin(v)],
      chart: (p) => [Math.atan2(p[1] / b, p[0] / a), Math.atan2(p[2] / c, Math.hypot(p[0] / a, p[1] / b))],
      east: (u) => [-a * Math.sin(u), b * Math.cos(u), 0],
    };
  }
  // Gaussian curvature of a level set: K = (grad F)^T adj(Hess F) (grad F) / |grad F|^4
  function gaussK(S, p, g = S.grad(p), H = S.hess(p)) {
    const A = [
      [H[1][1] * H[2][2] - H[1][2] * H[2][1], H[0][2] * H[2][1] - H[0][1] * H[2][2], H[0][1] * H[1][2] - H[0][2] * H[1][1]],
      [H[1][2] * H[2][0] - H[1][0] * H[2][2], H[0][0] * H[2][2] - H[0][2] * H[2][0], H[0][2] * H[1][0] - H[0][0] * H[1][2]],
      [H[1][0] * H[2][1] - H[1][1] * H[2][0], H[0][1] * H[2][0] - H[0][0] * H[2][1], H[0][0] * H[1][1] - H[0][1] * H[1][0]],
    ];
    let s = 0;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) s += g[i] * A[i][j] * g[j];
    const gg = dot(g, g);
    return s / (gg * gg);
  }
  const project = (S, p) => { let q = p; for (let i = 0; i < 4; i++) { const g = S.grad(q); q = sub(q, mul(g, S.F(q) / dot(g, g))); } return q; };
  // geodesic and Jacobi equation together: gamma'' = -(v^T H v / |g|^2) g (no tangential acceleration), J'' = -K J
  function deriv(S, y) {
    const p = [y[0], y[1], y[2]], v = [y[3], y[4], y[5]], g = S.grad(p), H = S.hess(p);
    let vHv = 0;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) vHv += v[i] * H[i][j] * v[j];
    const k = -vHv / dot(g, g);
    return [v[0], v[1], v[2], k * g[0], k * g[1], k * g[2], y[7], -gaussK(S, p, g, H) * y[6]];
  }
  function rk4(f, y, h) {
    const n = y.length, k1 = f(y), y2 = new Array(n), y3 = new Array(n), y4 = new Array(n), out = new Array(n);
    for (let i = 0; i < n; i++) y2[i] = y[i] + 0.5 * h * k1[i];
    const k2 = f(y2); for (let i = 0; i < n; i++) y3[i] = y[i] + 0.5 * h * k2[i];
    const k3 = f(y3); for (let i = 0; i < n; i++) y4[i] = y[i] + h * k3[i];
    const k4 = f(y4); for (let i = 0; i < n; i++) out[i] = y[i] + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]);
    return out;
  }
  // a unit-speed geodesic from p0 in the unit direction v0, with the Jacobi field J(0) = 0, J'(0) = 1 along it
  function shoot(S, p0, v0, Tmax, h = 0.02) {
    let y = [...p0, ...v0, 0, 1];
    const pts = [p0.slice()], J = [0], f = (z) => deriv(S, z);
    let tc = Infinity, cp = null;
    const n = Math.max(1, Math.ceil(Tmax / h - 1e-9));
    for (let i = 1; i <= n; i++) {
      const prevJ = y[6];
      y = rk4(f, y, h);
      const p = project(S, [y[0], y[1], y[2]]), nn = unit(S.grad(p));
      let v = [y[3], y[4], y[5]]; v = unit(sub(v, mul(nn, dot(v, nn))));
      y = [p[0], p[1], p[2], v[0], v[1], v[2], y[6], y[7]];
      pts.push(p); J.push(y[6]);
      if (tc === Infinity && prevJ > 0 && y[6] <= 0) { const fr = prevJ / (prevJ - y[6]); tc = (i - 1 + fr) * h; cp = lerp3(pts[i - 1], p, fr); }
    }
    return { pts, J, h, tc, cp };
  }
  const atLen = (ray, t) => { const s = clamp(t / ray.h, 0, ray.pts.length - 1), i = Math.min(ray.pts.length - 2, Math.floor(s)); return lerp3(ray.pts[i], ray.pts[i + 1], s - i); };
  const jAt = (ray, t) => { const s = clamp(t / ray.h, 0, ray.J.length - 1), i = Math.min(ray.J.length - 2, Math.floor(s)); return ray.J[i] + (ray.J[i + 1] - ray.J[i]) * (s - i); };
  // orthonormal frame at the point with chart coordinates (u, v): e1 points along increasing u ("east"), e2 = n x e1
  function frame(S, u, v) {
    const p = S.X(u, v), n = unit(S.grad(p)), e = S.east(u);
    let e1 = sub(e, mul(n, dot(e, n)));
    if (norm(e1) < 1e-9) e1 = sub([1, 0, 0], mul(n, n[0]));
    e1 = unit(e1);
    return { p, n, e1, e2: cross(n, e1) };
  }
  const dirVec = (F, th) => add(mul(F.e1, Math.cos(th)), mul(F.e2, Math.sin(th)));
  // the exponential map: geodesics from one point in nDir directions, each with its first conjugate point
  function fan(k, lonDeg, latDeg, nDir = 96, cap = 9.5, h = 0.02) {
    const S = surface(k), F = frame(S, rad(lonDeg), rad(latDeg)), rays = [];
    for (let i = 0; i < nDir; i++) { const th = (TAU * i) / nDir; rays.push({ th, ...shoot(S, F.p, dirVec(F, th), cap, h) }); }
    return { S, ...F, rays, cap, K0: gaussK(S, F.p) };
  }
  // metric g_ij and Christoffel symbols of the chart (u, v) -> X(u, v), by central differences
  function metric(S, u, v, e = 1e-5) {
    const Xu = mul(sub(S.X(u + e, v), S.X(u - e, v)), 0.5 / e), Xv = mul(sub(S.X(u, v + e), S.X(u, v - e)), 0.5 / e);
    return [[dot(Xu, Xu), dot(Xu, Xv)], [dot(Xu, Xv), dot(Xv, Xv)]];
  }
  function christoffel(S, u, v, e = 1e-4) {
    const g = metric(S, u, v), dm = (a, b) => [[(a[0][0] - b[0][0]) / (2 * e), (a[0][1] - b[0][1]) / (2 * e)], [(a[1][0] - b[1][0]) / (2 * e), (a[1][1] - b[1][1]) / (2 * e)]];
    const dg = [dm(metric(S, u + e, v), metric(S, u - e, v)), dm(metric(S, u, v + e), metric(S, u, v - e))]; // dg[l][i][j] = d_l g_ij
    const det = g[0][0] * g[1][1] - g[0][1] * g[1][0], gi = [[g[1][1] / det, -g[0][1] / det], [-g[1][0] / det, g[0][0] / det]];
    const G = [[[0, 0], [0, 0]], [[0, 0], [0, 0]]];
    for (let k = 0; k < 2; k++) for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      let s = 0; for (let l = 0; l < 2; l++) s += gi[k][l] * (dg[i][j][l] + dg[j][i][l] - dg[l][i][j]);
      G[k][i][j] = 0.5 * s;
    }
    return G;
  }
  // the torus geodesic equation in its own chart, with the closed-form Christoffel symbols
  const torusGamma = (v) => { const { R, r } = TOR; return { uuv: (-r * Math.sin(v)) / (R + r * Math.cos(v)), vuu: ((R + r * Math.cos(v)) * Math.sin(v)) / r }; };
  function torusChartGeodesic(u0, v0, th, Tlen, h = 0.002) {
    const { R, r } = TOR, rho = R + r * Math.cos(v0);
    let y = [u0, v0, Math.cos(th) / rho, Math.sin(th) / r];
    const f = (z) => { const G = torusGamma(z[1]); return [z[2], z[3], -2 * G.uuv * z[2] * z[3], -G.vuu * z[2] * z[2]]; };
    for (let i = 0, n = Math.round(Tlen / h); i < n; i++) y = rk4(f, y, h);
    return y;
  }
  // total curvature by quadrature over the chart (Gauss-Bonnet test)
  function totalCurvature(k, n = 240) {
    const S = surface(k), [u0, u1, v0, v1] = k === 2 ? [-PI, PI, -PI, PI] : [-PI, PI, -PI / 2, PI / 2];
    let s = 0; const du = (u1 - u0) / n, dv = (v1 - v0) / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const u = u0 + (i + 0.5) * du, v = v0 + (j + 0.5) * dv, g = metric(S, u, v), p = S.X(u, v);
      s += gaussK(S, p) * Math.sqrt(Math.max(0, g[0][0] * g[1][1] - g[0][1] * g[1][0])) * du * dv;
    }
    return s;
  }

  /* ================= parallel transport round a loop ================= */
  // unit sphere, latitude phi: the loop runs east (counterclockwise seen from above)
  function sphereLoop(phi, M = 720, lam0 = 0) {
    const pts = [], nrm = [];
    for (let i = 0; i <= M; i++) { const l = lam0 + (TAU * i) / M, p = [Math.cos(phi) * Math.cos(l), Math.cos(phi) * Math.sin(l), Math.sin(phi)]; pts.push(p); nrm.push(p); }
    return { pts, nrm };
  }
  // right circular cone with apex (0, 0, H) and half-angle alpha; the loop is the circle at slant distance d
  function coneLoop(alpha, d, M = 720, lam0 = 0, H = 0) {
    const pts = [], nrm = [], sa = Math.sin(alpha), ca = Math.cos(alpha);
    for (let i = 0; i <= M; i++) { const l = lam0 + (TAU * i) / M; pts.push([d * sa * Math.cos(l), d * sa * Math.sin(l), H - d * ca]); nrm.push([ca * Math.cos(l), ca * Math.sin(l), sa]); }
    return { pts, nrm };
  }
  // discrete Levi-Civita transport: between consecutive points, turn the vector by the rotation carrying one normal to the next
  function transport(nrm, V0) {
    const out = [V0.slice()]; let V = V0.slice();
    for (let k = 0; k + 1 < nrm.length; k++) {
      const ax = cross(nrm[k], nrm[k + 1]), s = norm(ax), c = dot(nrm[k], nrm[k + 1]);
      if (s > 1e-14) { const kk = mul(ax, 1 / s), kv = cross(kk, V), kd = dot(kk, V); V = add(add(mul(V, c), mul(kv, s)), mul(kk, kd * (1 - c))); }
      out.push(V);
    }
    return out;
  }
  // signed rotation (counterclockwise about the normal) from a to b, in [0, 2pi)
  const turnAngle = (a, b, n) => { const t = Math.atan2(dot(cross(a, b), n), dot(a, b)); return t < -1e-9 ? t + TAU : Math.max(0, t); };
  // east and north at a point of the sphere or cone loop
  const eastAt = (l) => [-Math.sin(l), Math.cos(l), 0];
  function holonomyNumeric(kind, ang, d = 1, M = 1440, psi0 = 0.7) {
    const lp = kind === 0 ? sphereLoop(ang, M) : coneLoop(ang, d, M), n0 = lp.nrm[0], e = eastAt(0), N = cross(n0, e);
    const V0 = add(mul(e, Math.cos(psi0)), mul(N, Math.sin(psi0))), Vs = transport(lp.nrm, V0);
    return turnAngle(V0, Vs[Vs.length - 1], n0);
  }
  const holonomyClosed = (beta) => TAU * (1 - Math.sin(beta)); // sphere at latitude beta, or cone of half-angle beta
  // geodesic curvature of the loop, integrated: the turning of the tangent against a parallel field
  function geodesicCurvatureIntegral(kind, ang, d = 1, M = 2000) {
    const lp = kind === 0 ? sphereLoop(ang, M) : coneLoop(ang, d, M); let s = 0;
    for (let i = 1; i < M; i++) {
      const a = sub(lp.pts[i], lp.pts[i - 1]), b = sub(lp.pts[i + 1], lp.pts[i]), n = lp.nrm[i];
      const ta = unit(sub(a, mul(n, dot(a, n)))), tb = unit(sub(b, mul(n, dot(b, n))));
      s += Math.atan2(dot(cross(ta, tb), n), dot(ta, tb));
    }
    // the two end segments close the loop through the start point
    const a = sub(lp.pts[M], lp.pts[M - 1]), b = sub(lp.pts[1], lp.pts[0]), n = lp.nrm[0];
    const ta = unit(sub(a, mul(n, dot(a, n)))), tb = unit(sub(b, mul(n, dot(b, n))));
    return s + Math.atan2(dot(cross(ta, tb), n), dot(ta, tb));
  }

  /* ================= Jacobi fields of a beam on a graph surface z = h(x, y) ================= */
  // h = q(x, y) E(r) with E = exp(-r^2 / 2W^2): bump q = A, dimple q = -A, flat q = 0, saddle q = A x y
  // (the saddle is turned 45 degrees so that K <= 0 along the whole x-axis, the path of the central ray at b = 0)
  const WID = [0.75, 0.75, 0.75, 0.9];
  function graphH(shape, A) {
    const W = WID[shape], W2 = W * W, W4 = W2 * W2;
    return (x, y) => {
      if (shape === 2) return { h: 0, hx: 0, hy: 0, hxx: 0, hxy: 0, hyy: 0 };
      const E = Math.exp(-(x * x + y * y) / (2 * W2)), Ex = (-x / W2) * E, Ey = (-y / W2) * E;
      const Exx = (x * x / W4 - 1 / W2) * E, Eyy = (y * y / W4 - 1 / W2) * E, Exy = ((x * y) / W4) * E;
      let q, qx, qy, qxy;
      if (shape === 3) { q = A * x * y; qx = A * y; qy = A * x; qxy = A; } else { q = shape === 1 ? -A : A; qx = qy = qxy = 0; }
      return { h: q * E, hx: qx * E + q * Ex, hy: qy * E + q * Ey, hxx: 2 * qx * Ex + q * Exx, hyy: 2 * qy * Ey + q * Eyy, hxy: qxy * E + qx * Ey + qy * Ex + q * Exy };
    };
  }
  const Kgraph = (d) => (d.hxx * d.hyy - d.hxy * d.hxy) / (1 + d.hx * d.hx + d.hy * d.hy) ** 2;
  // Christoffel symbols of g = I + grad h grad h^T: Gamma^k_ij = h_k h_ij / (1 + |grad h|^2)
  const gammaGraph = (d) => { const w = 1 + d.hx * d.hx + d.hy * d.hy, H = [[d.hxx, d.hxy], [d.hxy, d.hyy]], gr = [d.hx, d.hy]; return [0, 1].map((k) => H.map((row) => row.map((hij) => (gr[k] * hij) / w))); };
  const gDot = (d, a, b) => a[0] * b[0] + a[1] * b[1] + (d.hx * a[0] + d.hy * a[1]) * (d.hx * b[0] + d.hy * b[1]);
  const BOX = { x0: -3.4, x1: 3.4, y0: -2.1, y1: 2.1 };
  // one geodesic with the scalar Jacobi equation f'' = -K f along it; state [x, y, x', y', f, f']
  function graphRay(hf, x0, y0, f0 = 1, fd0 = 0, h = 0.01, sMax = 9) {
    const d0 = hf(x0, y0), sp = Math.sqrt(gDot(d0, [1, 0], [1, 0]));
    let y = [x0, y0, 1 / sp, 0, f0, fd0];
    const F = (z) => {
      const d = hf(z[0], z[1]), v = [z[2], z[3]], vHv = d.hxx * v[0] * v[0] + 2 * d.hxy * v[0] * v[1] + d.hyy * v[1] * v[1], w = 1 + d.hx * d.hx + d.hy * d.hy;
      return [z[2], z[3], (-d.hx * vHv) / w, (-d.hy * vHv) / w, z[5], -Kgraph(d) * z[4]];
    };
    const pts = [[y[0], y[1]]], vel = [[y[2], y[3]]], f = [y[4]], K = [Kgraph(d0)];
    for (let i = 0; i * h < sMax; i++) {
      y = rk4(F, y, h);
      pts.push([y[0], y[1]]); vel.push([y[2], y[3]]); f.push(y[4]); K.push(Kgraph(hf(y[0], y[1])));
      if (y[0] > BOX.x1 + 0.05 || y[0] < BOX.x0 - 0.3 || y[1] > BOX.y1 + 0.3 || y[1] < BOX.y0 - 0.3) break;
    }
    return { pts, vel, f, K, h };
  }
  // the beam: nRay parallel geodesics, the central one with its two infinitesimal neighbors
  function beam(shape, A, b, nRay = 15, gap = 0.12, h = 0.01) {
    const hf = graphH(shape, A), x0 = BOX.x0, rays = [];
    for (let i = 0; i < nRay; i++) rays.push(graphRay(hf, x0, b + (i - (nRay - 1) / 2) * gap, 1, 0, h).pts);
    const dl = 1e-4, P = graphRay(hf, x0, b + dl, 1, 0, h), Mn = graphRay(hf, x0, b - dl, 1, 0, h), C0 = graphRay(hf, x0, b, 1, 0, h);
    // the measured separation: the g-normal component of (gamma_+ - gamma_-) / 2 dl
    const n = Math.min(P.pts.length, Mn.pts.length, C0.pts.length), meas = [];
    for (let i = 0; i < n; i++) {
      const d = hf(C0.pts[i][0], C0.pts[i][1]), Tv = C0.vel[i], Jv = [(P.pts[i][0] - Mn.pts[i][0]) / (2 * dl), (P.pts[i][1] - Mn.pts[i][1]) / (2 * dl)];
      let w = [-Tv[1], Tv[0]]; const c = gDot(d, w, Tv) / gDot(d, Tv, Tv); w = [w[0] - c * Tv[0], w[1] - c * Tv[1]];
      const s = Math.sqrt(gDot(d, w, w)); w = [w[0] / s, w[1] / s];
      meas.push(gDot(d, Jv, w));
    }
    const fd0 = (meas[1] - meas[0]) / h, C = graphRay(hf, x0, b, meas[0], fd0, h);
    const zero = (arr) => { for (let i = 1; i < arr.length; i++) if (arr[i - 1] > 0 && arr[i] <= 0) return (i - 1 + arr[i - 1] / (arr[i - 1] - arr[i])) * h; return Infinity; };
    return { hf, rays, central: C, meas, sJ: zero(C.f), sMeas: zero(meas), K0: Kgraph(hf(0, 0)) };
  }

  const M = { surface, gaussK, shoot, fan, frame, metric, christoffel, torusGamma, torusChartGeodesic, totalCurvature, atLen, jAt, dirVec,
    sphereLoop, coneLoop, transport, turnAngle, holonomyNumeric, holonomyClosed, geodesicCurvatureIntegral,
    graphH, Kgraph, gammaGraph, gDot, graphRay, beam, BOX, WID, ELL, TOR };
  (window.LabModels = window.LabModels || {})['riemannian-geometry'] = M;

  /* ================= 1. the exponential map, Jacobi fields and conjugate points (3D) ================= */
  const SN = [['the sphere of radius 1.25', '半径 1.25 の球面'], ['the triaxial ellipsoid with semi-axes 1.7, 1.25, 0.85', '半軸 1.7、1.25、0.85 の三軸楕円面'], ['the torus with radii 1.55 and 0.62', '半径 1.55 と 0.62 のトーラス']];
  const CAP = 9.5, RM = 9.8, KN = [1.3, 2.6, 1.8];
  const sn = (K, t) => (K > 1e-9 ? Math.sin(Math.sqrt(K) * t) / Math.sqrt(K) : K < -1e-9 ? Math.sinh(Math.sqrt(-K) * t) / Math.sqrt(-K) : t);
  // runs of consecutive directions (cyclically) that do have a conjugate point
  function runs(flags) {
    const n = flags.length, out = [];
    if (flags.every(Boolean)) return [{ closed: true, idx: flags.map((_, i) => i) }];
    let s = flags.findIndex((f, i) => !f && flags[(i + 1) % n]);
    if (s < 0) return out;
    let cur = null;
    for (let j = 1; j <= n; j++) { const i = (s + j) % n; if (flags[i]) { (cur ||= []).push(i); } else if (cur) { out.push({ closed: false, idx: cur }); cur = null; } }
    if (cur) out.push({ closed: false, idx: cur });
    return out;
  }
  D['rg-exp-map'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, k = clamp(Math.round(v.surf), 0, 2), lon = clamp(Math.round(v.lon), -180, 180), lat = clamp(Math.round(v.lat), -180, 180);
      const len = clamp(v.len, 0.2, 9), th = rad(clamp(v.theta, 0, 360));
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
      const key = `${k},${lon},${lat}`;
      if (st.fkey !== key) { st.fkey = key; st.F = fan(k, lon, lat, 96, CAP); }
      const F = st.F, S = F.S, gold = shoot(S, F.p, dirVec(F, th), CAP);
      st.cur = { k, lon, lat, len, th, F, gold };
      const K0 = F.K0, tcs = F.rays.map((r) => r.tc), nConj = tcs.filter((t) => t <= len).length, tcG = gold.tc;

      L.setText(st.cap1, T(tx`Geodesics leaving the gold point \(p\) on ${SN[k][0]} in 32 directions, each to length \(|v|\): the image of the disc \(|v|\le ${nt(len, 1)}\) under \(\exp_p\). The teal curve is the wavefront \(\exp_p\) of the circle \(|v|=${nt(len, 1)}\), the orange curve the conjugate locus, where neighboring geodesics from \(p\) meet again. The surface is tinted by its Gaussian curvature and drawn translucent so that geodesics behind it show. Drag \(p\) across the surface; drag elsewhere to turn the view.`,
        tx`${SN[k][1]}上の金色の点 \(p\) から 32 方向に出る測地線を、それぞれ長さ \(|v|\) まで描いています。これは円板 \(|v|\le ${nt(len, 1)}\) の \(\exp_p\) による像です。青緑の曲線は円 \(|v|=${nt(len, 1)}\) の \(\exp_p\) による像である波面、オレンジの曲線は共役点の軌跡で、\(p\) から出た隣り合う測地線がここで再び出会います。曲面はガウス曲率で色づけし、裏側の測地線が見えるように半透明にしています。\(p\) は曲面上でドラッグでき、それ以外の場所をドラッグすると視点が回ります。`));
      L.setText(st.cap2, T(tx`The tangent plane \(T_pM\), where \(\exp_p\) starts. Drag the gold vector \(v\): its direction \(\theta\) chooses the geodesic and its length \(|v|\) how far to follow it. The orange curve is the tangent conjugate locus \(|v|=t_c(\theta)\). Inside it \(\exp_p\) is a local diffeomorphism; on it the differential \(d(\exp_p)_v\) is singular.`,
        tx`\(\exp_p\) の出発点である接平面 \(T_pM\) です。金色のベクトル \(v\) をドラッグしてください。向き \(\theta\) で測地線を選び、長さ \(|v|\) でどこまでたどるかを決めます。オレンジの曲線は接共役軌跡 \(|v|=t_c(\theta)\) です。その内側では \(\exp_p\) は局所微分同相で、その上では微分 \(d(\exp_p)_v\) が退化します。`));
      L.setText(st.cap3, T(tx`The Jacobi field along the gold geodesic \(\gamma(t)=\exp_p(t\,v/|v|)\): the solution of \(J''+K(\gamma(t))\,J=0\) with \(J(0)=0\), \(J'(0)=1\), which measures how fast neighboring geodesics from \(p\) separate. Its first zero is the conjugate point. Dashed: the same field on a surface of constant curvature \(K(p)\).`,
        tx`金色の測地線 \(\gamma(t)=\exp_p(t\,v/|v|)\) に沿ったヤコビ場です。\(J(0)=0\)、\(J'(0)=1\) のもとで \(J''+K(\gamma(t))\,J=0\) を解いたもので、\(p\) から出る隣り合う測地線がどれだけ速く離れるかを測ります。最初の零点が共役点です。破線は、曲率が一定値 \(K(p)\) の曲面での同じ場です。`));

      // the tangent plane
      const drawTangent = () => {
        st.g2.replaceChildren();
        const f = L.fig(st.g2, { x: [-RM, RM], y: [-RM, RM], equal: true, axes: false, grid: false, maxH: 330 });
        for (const r of [2, 4, 6, 8]) f.line(L.sample(0, TAU, 120, (a) => [r * Math.cos(a), r * Math.sin(a)]), { c: 'muted', w: 0.8, op: 0.35, layer: 'under' });
        f.seg([-RM, 0], [RM, 0], { c: 'muted', w: 0.8, op: 0.5, layer: 'under' }); f.seg([0, -RM], [0, RM], { c: 'muted', w: 0.8, op: 0.5, layer: 'under' });
        f.poly(L.sample(0, TAU, 160, (a) => [len * Math.cos(a), len * Math.sin(a)]), { c: 'c3', fill: 'c3', fo: 0.12, w: 1.8 });
        for (let i = 0; i < F.rays.length; i += 4) { const a = F.rays[i].th; f.seg([0, 0], [len * Math.cos(a), len * Math.sin(a)], { c: 'c1', w: 0.9, op: 0.55 }); }
        for (const run of runs(tcs.map((t) => t <= CAP))) {
          const P = run.idx.map((i) => [tcs[i] * Math.cos(F.rays[i].th), tcs[i] * Math.sin(F.rays[i].th)]);
          if (run.closed) P.push(P[0]);
          f.line(P, { c: 'c2', w: 2.6 });
        }
        const vx = len * Math.cos(th), vy = len * Math.sin(th);
        f.arrow([0, 0], [vx, vy], { c: 'hl', w: 2.6 });
        if (tcG <= CAP) f.dot(tcG * Math.cos(th), tcG * Math.sin(th), { c: 'c2', r: 5, layer: 'main' });
        f.text(RM * 0.97, 0, tx`\(e_1\)`, { anchor: 'end', dy: -7, small: true, c: 'muted', layer: 'main' });
        f.text(0, RM * 0.97, tx`\(e_2\)`, { anchor: 'start', dx: 6, dy: 12, small: true, c: 'muted', layer: 'main' });
        f.text(-RM * 0.97, RM * 0.97, tx`\(T_pM\)`, { anchor: 'start', dy: 12, layer: 'main' });
        const lx = Math.cos(th), ly = Math.sin(th);
        f.text(vx + 0.9 * lx, vy + 0.9 * ly, tx`\(v\)`, { anchor: lx >= 0 ? 'start' : 'end', dy: 5, c: 'hl', math: true, layer: 'main' });
        f.handle(vx, vy, { c: 'hl', r: 7, bounds: [-9, 9, -9, 9], label: T('the vector v in the tangent plane', '接平面のベクトル v'), onDrag: (X, Y) => {
          const r = clamp(Math.hypot(X, Y), 0.2, 9), a = ((deg(Math.atan2(Y, X)) % 360) + 360) % 360;
          ctx.set('len', Math.round(r * 10) / 10, true); ctx.set('theta', Math.round(a) % 360);
        } });
      };
      // the Jacobi field along the gold geodesic
      const drawJ = () => {
        st.g3.replaceChildren();
        const Js = gold.J; let hi = 1, lo = -0.5;
        for (const j of Js) { hi = Math.max(hi, j); lo = Math.min(lo, j); }
        hi = Math.min(hi, 4.2); lo = Math.max(lo, -4.2);
        const pad = 0.12 * (hi - lo), f = L.fig(st.g3, { x: [0, CAP], y: [lo - pad, hi + pad], aspect: 0.5, maxH: 220, xlabel: tx`\(t\)`, ylabel: tx`\(J\)` });
        f.hline(0, { c: 'muted', w: 1 });
        f.line(L.sample(0, CAP, 200, (t) => [t, clamp(sn(K0, t), lo - pad, hi + pad)]), { c: 'muted', w: 1.6, dash: '5 4' });
        f.line(Js.map((j, i) => [i * gold.h, clamp(j, lo - pad, hi + pad)]), { c: 'hl', w: 2.6 });
        f.vline(len, { c: 'c3', w: 1.6, dash: '3 3' });
        f.text(len, hi + pad, tx`\(|v|\)`, { anchor: 'start', dx: 4, dy: 14, small: true, c: 'c3', layer: 'main' });
        if (tcG <= CAP) { f.dot(tcG, 0, { c: 'c2', r: 6, layer: 'main' }); f.text(tcG, 0, tx`\(t_c\)`, { anchor: 'middle', dy: 20, small: true, c: 'c2', layer: 'main' }); }
      };
      drawTangent(); drawJ();
      L.legend(st.leg, [{ c: 'c1', label: T(tx`geodesics \(t\mapsto\exp_p(tu)\)`, tx`測地線 \(t\mapsto\exp_p(tu)\)`) }, { c: 'hl', label: T(tx`the geodesic to \(\exp_p(v)\) and its Jacobi field`, tx`\(\exp_p(v)\) への測地線とそのヤコビ場`) }, { c: 'c3', label: T(tx`wavefront: the image of \(|v|=\) const`, tx`波面：\(|v|=\) 一定の像`) }, { c: 'c2', label: T('conjugate locus', '共役軌跡') }, { c: 'muted', dash: true, label: T(tx`constant curvature \(K(p)\)`, tx`一定の曲率 \(K(p)\)`) }]);

      const [u0, w0] = [rad(lon), rad(lat)], g = metric(S, u0, w0), G = christoffel(S, u0, w0);
      ctx.readout([
        { k: T(tx`curvature \(K(p)\)`, tx`曲率 \(K(p)\)`), v: `\\(${nt(K0, 3)}\\)`, tone: 'key' },
        { k: T(tx`metric \(g_{ij}(p)\) in \((\lambda,\varphi)\)`, tx`\((\lambda,\varphi)\) での計量 \(g_{ij}(p)\)`), v: `\\(\\begin{pmatrix}${nt(g[0][0])}&${nt(g[0][1])}\\\\${nt(g[1][0])}&${nt(g[1][1])}\\end{pmatrix}\\)` },
        { k: tx`\(\Gamma^{\lambda}_{\lambda\varphi},\ \Gamma^{\varphi}_{\lambda\lambda}\)`, v: `\\(${nt(G[0][0][1])},\\ ${nt(G[1][0][0])}\\)` },
        { k: T(tx`first conjugate point \(t_c(\theta)\)`, tx`最初の共役点 \(t_c(\theta)\)`), v: tcG <= CAP ? `\\(${nt(tcG, 3)}\\)` : T(tx`none before \(t=${CAP}\)`, tx`\(t=${CAP}\) までなし`), tone: tcG <= len ? 'warn' : 'good' },
        { k: tx`\(\pi/\sqrt{K(p)}\)`, v: K0 > 0 ? `\\(${nt(PI / Math.sqrt(K0), 3)}\\)` : `\\(\\infty\\)` },
        { k: T(tx`directions focused within \(|v|\)`, tx`\(|v|\) 以内で集束する方向`), v: `\\(${nConj}/${tcs.length}\\)` },
      ], k === 0
        ? T(tx`On the sphere every geodesic from \(p\) meets the others again at the antipode, at distance \(\pi R=${nt(PI * 1.25, 3)}\): the conjugate locus is a single point, and \(J(t)=R\sin(t/R)\) exactly.`, tx`球面では、\(p\) から出るすべての測地線が距離 \(\pi R=${nt(PI * 1.25, 3)}\) の対蹠点で再び出会います。共役軌跡は 1 点で、ちょうど \(J(t)=R\sin(t/R)\) です。`)
        : k === 1
          ? T(tx`On a triaxial ellipsoid the conjugate locus of a point that is not one of the four umbilics is a curve with four cusps, as Jacobi stated and Itoh and Kiyohara proved in 2004. Past it the wavefront folds over itself.`, tx`三軸楕円面では、4 つのへそ点以外の点の共役軌跡は 4 つの尖点をもつ曲線になります。ヤコビが述べ、伊藤と清原が 2004 年に証明しました。それを越えると波面は折り重なります。`)
          : T(tx`On the torus the outer half has \(K>0\) and the inner half \(K<0\). Geodesics that stay outside refocus; those that cross into the hole spread apart, and some never meet a conjugate point.`, tx`トーラスの外側半分は \(K>0\)、内側半分は \(K<0\) です。外側にとどまる測地線は再び集束し、穴の側へ入る測地線は広がって、共役点に出会わないものもあります。`));

      const lift = (S2, p, e = 0.012) => add(p, mul(unit(S2.grad(p)), e));
      const apply = () => {
        const Sc = st.S3; if (!Sc || st.flat) return;
        const c = st.cur, Fc = c.F, S2 = Fc.S;
        st.meshes.forEach((m, i) => { m.visible = i === c.k; });
        if (st.camK !== c.k) { const first = st.camK == null; st.camK = c.k; if (!first) Sc.look(c.k === 2 ? [4.3, -5.3, 3.0] : [3.3, -4.1, 2.25], [0, 0, -0.05], true); }
        const segs = [];
        for (let i = 0; i < Fc.rays.length; i += 3) {
          const r = Fc.rays[i], n = Math.min(r.pts.length - 1, Math.max(1, Math.round(c.len / r.h)));
          let prev = lift(S2, r.pts[0], 0.02);
          for (let j = 2; j <= n + 1; j += 2) { const q = lift(S2, r.pts[Math.min(j, n)], 0.02); segs.push([prev, q]); prev = q; }
        }
        st.fanL.update(segs);
        st.wave.update(Fc.rays.map((r) => lift(S2, atLen(r, c.len), 0.016)));
        const ok = Fc.rays.map((r) => r.tc <= CAP), cps = Fc.rays.filter((r) => r.cp).map((r) => r.cp);
        let spread = 0; for (const q of cps) spread = Math.max(spread, norm(sub(q, cps[0])));
        st.conj.forEach((t) => { t.visible = false; }); st.conjC.visible = false;
        if (cps.length && spread < 0.03) { st.conjDot.visible = true; st.conjDot.at(lift(S2, cps[0], 0.02)); }
        else {
          st.conjDot.visible = false;
          runs(ok).forEach((run, j) => {
            const P = run.idx.map((i) => lift(S2, Fc.rays[i].cp, 0.018));
            if (run.closed) st.conjC.update(P);
            else if (j < st.conj.length && P.length > 1) st.conj[j].update(P);
          });
        }
        const n = Math.max(1, Math.round(c.len / c.gold.h)), G2 = [];
        for (let i = 0; i <= n; i += 2) G2.push(lift(S2, c.gold.pts[i], 0.02));
        G2.push(lift(S2, atLen(c.gold, c.len), 0.02));
        st.goldT.update(G2);
        const end = lift(S2, atLen(c.gold, c.len), 0.03);
        st.end.at(end); st.lbEnd.set(end);
        if (c.gold.tc <= CAP) { st.cpG.visible = true; st.cpG.at(lift(S2, c.gold.cp, 0.03)); } else st.cpG.visible = false;
        st.hdl.at(lift(S2, Fc.p, 0.03));
        Sc.invalidate();
      };
      // without WebGL or WebGPU: the same geodesics in the chart (longitude, meridian angle)
      const drawFallback = () => {
        st.v3.replaceChildren();
        const c = st.cur, Fc = c.F, S2 = Fc.S, vr = c.k === 2 ? 180 : 90;
        const f = L.fig(st.v3, { x: [-180, 180], y: [-vr, vr], aspect: c.k === 2 ? 0.8 : 0.55, maxH: 420, xlabel: tx`\(\lambda\) (°)`, ylabel: tx`\(\varphi\) (°)` });
        const chartPath = (pts) => { const out = []; let prev = null; for (const p of pts) { const q = S2.chart(p).map(deg); if (prev && (Math.abs(q[0] - prev[0]) > 180 || Math.abs(q[1] - prev[1]) > 180)) out.push([NaN, NaN]); out.push(q); prev = q; } return out; };
        for (let i = 0; i < Fc.rays.length; i += 4) { const r = Fc.rays[i], n = Math.round(c.len / r.h); f.line(chartPath(r.pts.slice(0, n + 1)), { c: 'c1', w: 1, op: 0.7 }); }
        for (const r of Fc.rays) if (r.cp) { const q = S2.chart(r.cp).map(deg); f.dot(q[0], q[1], { c: 'c2', r: 2.4, layer: 'main' }); }
        f.line(chartPath(c.gold.pts.slice(0, Math.round(c.len / c.gold.h) + 1)), { c: 'hl', w: 2.4 });
        f.dot(c.lon > 180 ? c.lon - 360 : c.lon, deg(S2.chart(Fc.p)[1]), { c: 'hl', r: 6, layer: 'main' });
        L.setText(st.cap1, T(tx`The same geodesics drawn in the chart \((\lambda,\varphi)\), which distorts lengths and angles. Orange dots: conjugate points.`, tx`同じ測地線を座標 \((\lambda,\varphi)\) で描いたもので、長さと角度はゆがんでいます。オレンジの点は共役点です。`));
      };

      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.86, maxH: 540, camera: k === 2 ? [4.3, -5.3, 3.0] : [3.3, -4.1, 2.25], target: [0, 0, -0.05], fov: 33,
        label: T('Geodesics from a point on a surface, with the wavefront and the conjugate locus. Drag to rotate; drag the gold point to move the base point.', '曲面上の 1 点から出る測地線と、波面と共役軌跡の 3D 図。ドラッグで回転し、金色の点で基点を動かせます。'),
        init(Sc) {
          st.flat = false; st.S3 = Sc; st.camK = null;
          st.meshes = [0, 1, 2].map((kk) => {
            const S2 = surface(kk), torus = kk === 2;
            return Sc.surface((u, w) => S2.X(u, w), { u: [-PI, PI], v: torus ? [-PI, PI] : [-PI / 2, PI / 2], nu: 110, nv: torus ? 70 : 64, colour: (u, w, p) => Sc.cmap.div(clamp(gaussK(S2, p) / KN[kk], -1, 1) * 0.75), opacity: 0.6, rough: 0.42, coat: 0.3 });
          });
          st.fanL = Sc.lines([], { c: 'c1', opacity: 0.9, w: 1.7 });
          st.wave = Sc.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'c3', r: 0.017, closed: true });
          st.conj = Array.from({ length: 8 }, () => Sc.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'c2', r: 0.021, glow: 0.3 }));
          st.conjC = Sc.tube([[0, 0, 0], [0, 0, 0.01], [0, 0.01, 0]], { c: 'c2', r: 0.021, glow: 0.3, closed: true });
          st.conjDot = Sc.sphere([0, 0, 0], 0.065, { c: 'c2', glow: 0.3 });
          st.goldT = Sc.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'hl', r: 0.026, glow: 0.25 });
          st.end = Sc.sphere([0, 0, 0], 0.05, { c: 'hl' });
          st.cpG = Sc.sphere([0, 0, 0], 0.055, { c: 'c2' });
          st.lbEnd = Sc.label(tx`\(\exp_p(v)\)`, [0, 0, 0], { math: true, small: true });
          st.hdl = Sc.handle([0, 0, 0], { c: 'hl', r: 0.075, facing: true, label: tx`\(p\)`, onDrag: (q) => {
            const c = st.cur, S2 = c.F.S, [u, w] = S2.chart([q.x, q.y, q.z]).map(deg), lo = Math.round(u), la = Math.round(w);
            if (lo !== c.lon || la !== c.lat) { ctx.set('lon', lo, true); ctx.set('lat', la); }
            return lift(S2, S2.X(rad(lo), rad(la)), 0.03);
          } });
          st.hdl.castShadow = false;
          apply(); Sc.fitStage?.();
        },
        update() { apply(); },
        fallback() { st.flat = true; setTimeout(() => drawFallback(), 0); },
      });
      if (st.flat) drawFallback();
    },
  };

  /* ================= 2. parallel transport and holonomy (3D, with the developed cone) ================= */
  const RS = 1.25, CH = 1.9, CL = 2.3, LAM0 = rad(-50), NA = 24, MT = 480, AL = 0.34;
  const PORCELAIN = '#e9e5dd', PAPER = '#ddd2bd';
  D['rg-holonomy'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, kind = clamp(Math.round(v.surf), 0, 1), phi = rad(clamp(v.phi, 5, 85)), alpha = rad(clamp(v.alpha, 10, 80));
      const dd = clamp(v.d, 0.4, 2.1), psi0 = rad(v.psi), beta = kind === 0 ? phi : alpha, Theta = TAU * Math.sin(beta), hol = holonomyClosed(beta);
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.ah = L.h('div', '', st.frame); st.leg = L.h('div', '', st.frame);
      }
      // the loop in display units, and the transported vector along it
      const lp = kind === 0 ? sphereLoop(phi, MT, LAM0) : coneLoop(alpha, dd, MT, LAM0, CH);
      const P3 = kind === 0 ? lp.pts.map((p) => mul(p, RS)) : lp.pts, n0 = lp.nrm[0], e0 = eastAt(LAM0), N0 = cross(n0, e0);
      const V0 = add(mul(e0, Math.cos(psi0)), mul(N0, Math.sin(psi0))), Vs = transport(lp.nrm, V0), holNum = turnAngle(V0, Vs[MT], n0);
      st.cur = { kind, phi, alpha, dd, psi0, Theta, hol, P3, nrm: lp.nrm, Vs, V0, n0 };
      if (st.prog == null) st.prog = 1;

      L.setText(st.cap1, kind === 0
        ? T(tx`A unit vector carried round the latitude circle \(\varphi=${Math.round(deg(phi))}^\circ\) of the sphere (radius scaled to 1.25 for display) without turning, that is, parallel transported: \(\nabla_{\dot\gamma}V=0\). The violet cone touches the sphere along the circle; the two surfaces share their tangent planes there, so transport along the circle is the same on both. Drag the gold point to change the latitude.`,
          tx`球面（表示用に半径を 1.25 にしています）の緯線 \(\varphi=${Math.round(deg(phi))}^\circ\) に沿って、単位ベクトルを回さずに、つまり平行移動 \(\nabla_{\dot\gamma}V=0\) で運びます。紫の円錐は球面にこの円で接しています。そこで 2 つの曲面は接平面を共有するので、円に沿った平行移動はどちらでも同じです。金色の点をドラッグすると緯度が変わります。`)
        : T(tx`A unit vector parallel transported round a circle on a cone of half-angle \(\alpha=${Math.round(deg(alpha))}^\circ\). The cone is flat: away from its apex \(K=0\), and it unrolls onto a plane without stretching. Drag the gold point up or down the cone: the holonomy does not change, because all the curvature sits at the apex.`,
          tx`半頂角 \(\alpha=${Math.round(deg(alpha))}^\circ\) の円錐上の円に沿って、単位ベクトルを平行移動します。円錐は平坦です。頂点以外では \(K=0\) で、伸び縮みなしに平面へ展開できます。金色の点を円錐に沿って上下にドラッグしてください。曲率はすべて頂点に集まっているので、ホロノミーは変わりません。`));
      L.setText(st.cap2, T(tx`The ${kind === 0 ? 'tangent cone' : 'cone'} cut along a generator and unrolled: a sector of angle \(\Theta=2\pi\sin${kind === 0 ? tx`\varphi` : tx`\alpha`}\). In the plane parallel transport is plain translation, so every copy of the vector points the same way. The two cut edges are the same line on the ${kind === 0 ? 'cone' : 'surface'}, glued by a turn of \(\Theta\): the dashed vector is the starting vector carried across the cut, and the gold one arrives turned by \(2\pi-\Theta\) from it. Drag the tip of the starting vector. Lengths are scaled.`,
        tx`${kind === 0 ? '接する円錐' : '円錐'}を母線に沿って切り開いたもので、角度 \(\Theta=2\pi\sin${kind === 0 ? tx`\varphi` : tx`\alpha`}\) の扇形になります。平面では平行移動はただの平行移動なので、ベクトルのコピーはすべて同じ向きを向きます。2 本の切り口は${kind === 0 ? '円錐' : '曲面'}上では同じ線で、\(\Theta\) の回転で貼り合わされます。破線のベクトルは出発時のベクトルを切り口の向こうへ運んだもので、金色のベクトルはそれから \(2\pi-\Theta\) だけ回って到着します。出発時のベクトルの先端をドラッグできます。長さは縮尺しています。`));

      const drawDev = (u) => {
        st.g2.replaceChildren();
        const c = st.cur, f = L.fig(st.g2, { x: [-1.3, 1.3], y: [-1.25, 1.35], equal: true, axes: false, grid: false, maxH: 400 });
        const a0 = PI / 2 - c.Theta / 2, Rl = 0.78, Rs = 1.16, P = (a, r = Rl) => [r * Math.cos(a), r * Math.sin(a)];
        f.poly([[0, 0], ...L.sample(a0, a0 + c.Theta, 160, (a) => P(a, Rs))], { c: 'c4', fill: 'c4', fo: 0.1, w: 1.2, layer: 'under' });
        f.seg([0, 0], P(a0, Rs), { c: 'c4', w: 1.6, dash: '5 4' }); f.seg([0, 0], P(a0 + c.Theta, Rs), { c: 'c4', w: 1.6, dash: '5 4' });
        const gapMid = a0 - (TAU - c.Theta) / 2;
        f.line(L.sample(a0 - (TAU - c.Theta), a0, 80, (a) => P(a, 0.2)), { c: 'muted', w: 1.2 });
        f.text(...P(gapMid, 0.34), tx`\(2\pi-\Theta\)`, { anchor: 'middle', dy: 5, small: true, c: 'muted', layer: 'main' });
        f.text(...P(PI / 2, 0.36), tx`\(\Theta\)`, { anchor: 'middle', dy: 5, small: true, c: 'c4', layer: 'main' });
        f.line(L.sample(a0, a0 + c.Theta, 160, (a) => P(a)), { c: 'c1', w: 1.2, op: 0.35 });
        f.line(L.sample(a0, a0 + c.Theta * u, 160, (a) => P(a)), { c: 'c1', w: 2.8 });
        const wa = a0 + PI / 2 + c.psi0, W = [AL * 0.8 * Math.cos(wa), AL * 0.8 * Math.sin(wa)];
        for (let j = 1; j < 12; j++) { if (j / 12 > u + 1e-9) break; const s = P(a0 + (c.Theta * j) / 12); f.arrow(s, [s[0] + W[0], s[1] + W[1]], { c: 'c3', w: 1.8 }); }
        const s0 = P(a0), s1 = P(a0 + c.Theta * u);
        f.arrow(s0, [s0[0] + W[0], s0[1] + W[1]], { c: 'ink', w: 2.2 });
        f.arrow(s1, [s1[0] + W[0], s1[1] + W[1]], { c: 'hl', w: 2.8 });
        if (u >= 1) {
          const wb = wa + c.Theta, Wb = [AL * 0.8 * Math.cos(wb), AL * 0.8 * Math.sin(wb)];
          f.arrow(s1, [s1[0] + Wb[0], s1[1] + Wb[1]], { c: 'ink', w: 1.6, dash: '4 3' });
          f.line(L.sample(wb, wb + c.hol, 80, (a) => [s1[0] + 0.14 * Math.cos(a), s1[1] + 0.14 * Math.sin(a)]), { c: 'c2', w: 2.2 });
          const am = wb + c.hol / 2;
          f.text(s1[0] + 0.22 * Math.cos(am), s1[1] + 0.22 * Math.sin(am), tx`\(2\pi-\Theta\)`, { anchor: Math.cos(am) >= 0 ? 'start' : 'end', dy: 5, small: true, c: 'c2', layer: 'main' });
        }
        f.text(...s0, T('start', '出発'), { anchor: 'start', dx: 9, dy: 16, small: true, layer: 'main' });
        f.text(...P(a0 + c.Theta), T('end', '到着'), { anchor: 'end', dx: -9, dy: 16, small: true, layer: 'main' });
        f.dot(0, 0, { c: 'ink', r: 3.5, layer: 'main' });
        f.text(0, 0, T('apex', '頂点'), { anchor: 'middle', dy: -9, small: true, c: 'muted', layer: 'main' });
        f.handle(s0[0] + W[0], s0[1] + W[1], { c: 'ink', r: 6.5, label: T('the starting vector', '出発時のベクトル'), onDrag: (X, Y) => {
          const a = Math.atan2(Y - s0[1], X - s0[0]) - (a0 + PI / 2);
          ctx.set('psi', Math.round(((deg(a) % 360) + 360) % 360) % 360);
        } });
      };
      drawDev(st.prog);

      const lift = (p, n, e = 0.012) => add(p, mul(n, e));
      const apply = () => {
        const Sc = st.S3; if (!Sc || st.flat) return;
        const c = st.cur, u = st.prog ?? 1;
        st.sph.visible = c.kind === 0; st.tcone.visible = c.kind === 0; st.cone.visible = c.kind === 1;
        if (c.kind === 0) {
          if (st.tphi !== c.phi) {
            st.tphi = c.phi;
            const Az = RS / Math.sin(c.phi), Ls = RS / Math.tan(c.phi), w0 = Ls < 2.2 ? Math.max(0.02, Ls - 1.9) : Ls - 0.75, w1 = Ls + 0.2;
            st.tcone.update((uu, w) => { const C = [RS * Math.cos(c.phi) * Math.cos(uu), RS * Math.cos(c.phi) * Math.sin(uu), RS * Math.sin(c.phi)], d = unit(sub(C, [0, 0, Az])); return add([0, 0, Az], mul(d, w0 + (w1 - w0) * w)); });
          }
        } else if (st.calpha !== c.alpha + c.dd) {
          st.calpha = c.alpha + c.dd;
          const Lc = Math.max(c.dd + 0.25, Math.min(CL, 1.95 / Math.sin(c.alpha)));
          st.cone.update((uu, w) => [w * Lc / CL * Math.sin(c.alpha) * Math.cos(uu), w * Lc / CL * Math.sin(c.alpha) * Math.sin(uu), CH - w * Lc / CL * Math.cos(c.alpha)]);
        }
        st.loop.update(c.P3.filter((_, i) => i % 4 === 0).map((p, i) => lift(p, c.nrm[i * 4], 0.01)));
        const iu = Math.round(u * MT);
        st.arrows.forEach((ar, j) => {
          const i = Math.round((j * MT) / NA);
          if (j === 0 || i > iu) { ar.visible = false; return; }
          ar.visible = true; ar.set(lift(c.P3[i], c.nrm[i]), mul(c.Vs[i], AL));
        });
        st.v0.set(lift(c.P3[0], c.nrm[0], 0.02), mul(c.V0, AL));
        st.vnow.set(lift(c.P3[iu], c.nrm[iu], 0.02), mul(c.Vs[iu], AL * 1.05));
        if (u >= 1) {
          const a = unit(c.V0), b = cross(c.n0, a), o = lift(c.P3[0], c.n0, 0.02);
          st.arc.update(L.sample(0, c.hol, 60, (t) => add(o, add(mul(a, 0.16 * Math.cos(t)), mul(b, 0.16 * Math.sin(t))))));
          st.arc.visible = c.hol > 0.02;
        } else st.arc.visible = false;
        st.hS.enable(c.kind === 0); st.hC.enable(c.kind === 1);
        (c.kind === 0 ? st.hS : st.hC).at(lift(c.P3[0], c.nrm[0], 0.03)); st.lbG.set(lift(c.P3[0], c.nrm[0], 0.03));
        st.lbA.show(c.kind === 1);
        Sc.invalidate();
      };
      // without WebGL or WebGPU: an orthographic view from the same direction
      const drawFallback = () => {
        st.v3.replaceChildren();
        const c = st.cur, az = LAM0, el = rad(22), r = [-Math.sin(az), Math.cos(az), 0], up = [-Math.sin(el) * Math.cos(az), -Math.sin(el) * Math.sin(az), Math.cos(el)], vd = [Math.cos(el) * Math.cos(az), Math.cos(el) * Math.sin(az), Math.sin(el)];
        const pr = (p) => [dot(p, r), dot(p, up)];
        const f = L.fig(st.v3, { x: [-2.4, 2.4], y: [-1.7, 2.5], equal: true, axes: false, grid: false, maxH: 420 });
        if (c.kind === 0) f.circle(0, 0, RS, { c: 'muted', w: 1.4 });
        else { const ap = pr([0, 0, CH]); for (const l of [az + PI / 2, az - PI / 2]) f.seg(ap, pr([CL * Math.sin(c.alpha) * Math.cos(l), CL * Math.sin(c.alpha) * Math.sin(l), CH - CL * Math.cos(c.alpha)]), { c: 'muted', w: 1.4 }); }
        const front = (i) => dot(c.nrm[i], vd) >= 0;
        for (let i = 0; i < MT; i += 2) f.seg(pr(c.P3[i]), pr(c.P3[i + 2]), { c: 'c1', w: front(i) ? 2.4 : 1, op: front(i) ? 1 : 0.4 });
        for (let j = 1; j < NA; j++) { const i = Math.round((j * MT) / NA); if (front(i)) f.arrow(pr(c.P3[i]), pr(add(c.P3[i], mul(c.Vs[i], AL))), { c: 'c3', w: 1.6 }); }
        f.arrow(pr(c.P3[0]), pr(add(c.P3[0], mul(c.V0, AL))), { c: 'ink', w: 2.2 });
        f.arrow(pr(c.P3[0]), pr(add(c.P3[0], mul(c.Vs[MT], AL))), { c: 'hl', w: 2.4 });
        L.setText(st.cap1, T('The loop and the transported vectors seen from the side (vectors on the far side are not drawn).', 'ループと平行移動したベクトルを横から見たものです（裏側のベクトルは描いていません）。'));
      };

      st.anim?.stop(); st.ah.replaceChildren();
      st.anim = L.animator(st.ah, (dt, t, lab) => {
        const u = Math.min(1, t / 4.5); st.prog = u; drawDev(u); if (st.flat) drawFallback(); else apply();
        lab.textContent = T(`transported ${Math.round(u * 360)}° of the way round`, `${Math.round(u * 360)}° まで運びました`);
        return u < 1;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Transport round the loop', 'ループに沿って運ぶ') });

      L.legend(st.leg, [{ c: 'c1', label: T('the loop', 'ループ') }, { c: 'ink', kind: 'dot', label: T('starting vector', '出発時のベクトル') }, { c: 'c3', kind: 'dot', label: T('parallel transported copies', '平行移動したベクトル') }, { c: 'hl', kind: 'dot', label: T('the vector on arrival', '到着時のベクトル') }, { c: 'c2', label: T(tx`holonomy angle \(2\pi-\Theta\)`, tx`ホロノミー角 \(2\pi-\Theta\)`) }, { c: 'c4', kind: 'fill', label: kind === 0 ? T('the tangent cone, and its development', '接する円錐とその展開図') : T('the developed cone', '円錐の展開図') }]);
      const holD = deg(hol), kg = Theta;
      ctx.readout([
        { k: T(tx`sector angle \(\Theta=2\pi\sin${kind === 0 ? tx`\varphi` : tx`\alpha`}\)`, tx`扇形の角 \(\Theta=2\pi\sin${kind === 0 ? tx`\varphi` : tx`\alpha`}\)`), v: `\\(${nt(deg(Theta), 1)}^\\circ\\)` },
        { k: T(tx`turning of the loop \(\oint\kappa_g\,ds\)`, tx`ループの曲がり \(\oint\kappa_g\,ds\)`), v: `\\(${nt(deg(kg), 1)}^\\circ\\)` },
        { k: kind === 0 ? T(tx`enclosed curvature \(\iint K\,dA\) (cap area)`, tx`囲む曲率 \(\iint K\,dA\)（帽子の面積）`) : T(tx`curvature at the apex \(\iint K\,dA\)`, tx`頂点の曲率 \(\iint K\,dA\)`), v: `\\(2\\pi(1-\\sin${kind === 0 ? '\\varphi' : '\\alpha'})=${nt(holD, 1)}^\\circ\\)`, tone: 'key' },
        { k: T('holonomy, transported numerically', '数値的に平行移動したホロノミー'), v: `\\(${nt(deg(holNum), 1)}^\\circ\\)`, tone: Math.abs(holNum - hol) < 0.01 || Math.abs(Math.abs(holNum - hol) - TAU) < 0.01 ? 'good' : 'warn' },
        { k: T('Gauss–Bonnet', 'ガウス・ボネ'), v: tx`\(\oint\kappa_g\,ds+\iint K\,dA=360^\circ\)` },
      ], kind === 0
        ? T(tx`The vector comes back turned counterclockwise by \(${nt(holD, 1)}^\circ\), the area of the cap above the circle on the unit sphere. Foucault's pendulum at latitude \(\varphi\) shows the same angle: its plane turns by \(360^\circ\sin\varphi\) per sidereal day relative to the ground, short of a full turn by exactly the holonomy.`, tx`ベクトルは \(${nt(holD, 1)}^\circ\) だけ反時計回りに回って戻ります。これは単位球面で円より上にある帽子の面積です。緯度 \(\varphi\) のフーコーの振り子にも同じ角が現れます。振動面は地面に対して恒星日あたり \(360^\circ\sin\varphi\) 回り、一回転に足りない分がちょうどホロノミーです。`)
        : T(tx`The holonomy \(${nt(holD, 1)}^\circ\) is the same for every circle round the apex and zero for a loop that does not enclose it: the curvature of a cone is a point mass \(2\pi(1-\sin\alpha)\) at the apex, the angle missing from the developed sector.`, tx`ホロノミー \(${nt(holD, 1)}^\circ\) は頂点を囲むどの円でも同じで、頂点を囲まないループでは 0 です。円錐の曲率は頂点に集中した点質量 \(2\pi(1-\sin\alpha)\) で、展開した扇形から欠けている角そのものです。`));

      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.9, maxH: 540, camera: [4.3, -5.0, 3.6], target: [0, 0, 0.55], fov: 32,
        label: T('A vector parallel transported round a loop on a sphere or a cone. Drag to rotate; drag the gold point to move the loop.', '球面または円錐上のループに沿って平行移動するベクトルの 3D 図。ドラッグで回転し、金色の点でループを動かせます。'),
        init(Sc) {
          st.flat = false; st.S3 = Sc; st.tphi = st.calpha = null;
          st.sph = Sc.surface((u, w) => [RS * Math.cos(w) * Math.cos(u), RS * Math.cos(w) * Math.sin(u), RS * Math.sin(w)], { u: [-PI, PI], v: [-PI / 2, PI / 2], nu: 96, nv: 56, c: PORCELAIN, rough: 0.5, coat: 0.25, wire: true, wireEvery: 8, wireEveryV: 7 });
          st.tcone = Sc.surface(() => [0, 0, 0], { u: [-PI, PI], v: [0, 1], nu: 96, nv: 12, c: 'c4', opacity: 0.32, rough: 0.4 });
          st.cone = Sc.surface(() => [0, 0, 0], { u: [-PI, PI], v: [0, CL], nu: 96, nv: 24, c: PAPER, rough: 0.78, coat: 0.05, wire: true, wireEvery: 8, wireEveryV: 6 });
          st.loop = Sc.tube([[0, 0, 0], [0, 0, 0.01], [0, 0.01, 0]], { c: 'c1', r: 0.017, closed: true });
          st.arrows = Array.from({ length: NA }, () => Sc.arrow([0, 0, 0], [0, 0, 0.1], { c: 'c3', r: 0.011, head: 0.07 }));
          st.v0 = Sc.arrow([0, 0, 0], [0, 0, 0.1], { c: 'ink', r: 0.016, head: 0.09, opacity: 0.75 });
          st.vnow = Sc.arrow([0, 0, 0], [0, 0, 0.1], { c: 'hl', r: 0.018, head: 0.1, glow: 0.2 });
          st.arc = Sc.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'c2', r: 0.011 });
          st.lbA = Sc.label(T('apex', '頂点'), [0, 0, CH + 0.05], { small: true });
          st.lbG = Sc.label(tx`\(\gamma(0)\)`, [0, 0, 0], { math: true, small: true, align: 'middle', dx: 0, dy: 34 });
          st.hS = Sc.handle([0, 0, 0], { c: 'hl', r: 0.07, sphere: [[0, 0, 0], RS + 0.03], onDrag: (q) => {
            const ph = clamp(Math.round(deg(Math.asin(clamp(q.z / (RS + 0.03), -1, 1)))), 5, 85);
            if (Math.abs(ph - deg(st.cur.phi)) > 0.5) ctx.set('phi', ph);
            return mul([Math.cos(rad(ph)) * Math.cos(LAM0), Math.cos(rad(ph)) * Math.sin(LAM0), Math.sin(rad(ph))], RS + 0.03);
          } });
          st.hC = Sc.handle([0, 0, 0], { c: 'hl', r: 0.07, facing: true, onDrag: (q) => {
            const a = st.cur.alpha, gdir = [Math.sin(a) * Math.cos(LAM0), Math.sin(a) * Math.sin(LAM0), -Math.cos(a)];
            const w = clamp(Math.round(dot(sub([q.x, q.y, q.z], [0, 0, CH]), gdir) / 0.05) * 0.05, 0.4, 2.1);
            if (Math.abs(w - st.cur.dd) > 0.01) ctx.set('d', w);
            const nn = [Math.cos(a) * Math.cos(LAM0), Math.cos(a) * Math.sin(LAM0), Math.sin(a)];
            return add(add([0, 0, CH], mul(gdir, w)), mul(nn, 0.03));
          } });
          st.hS.castShadow = st.hC.castShadow = false;
          apply(); Sc.fitStage?.();
        },
        update() { apply(); },
        fallback() { st.flat = true; setTimeout(() => drawFallback(), 0); },
      });
      if (st.flat) drawFallback();
    },
  };

  /* ================= 3. Jacobi fields: a beam of geodesics through curvature ================= */
  const SHN = [['a bump', 'こぶ'], ['a dimple', 'くぼみ'], ['the flat plane', '平面'], ['a saddle', '鞍']];
  D['rg-jacobi'] = {
    render(ctx, v) {
      const st = ctx.state, shape = clamp(Math.round(v.shape), 0, 3), A = clamp(v.amp, 0.1, 1.2), b = clamp(v.b, -1.4, 1.4);
      st.anim?.stop();
      const B = beam(shape, A, b), hf = B.hf, C = B.central, hs = C.h, sEnd = (C.f.length - 1) * hs;
      ctx.host.replaceChildren();
      const cap1 = L.h('p', 'lab-cap', ctx.host);
      L.setText(cap1, T(tx`Fifteen geodesics that start parallel at the left edge and cross ${SHN[shape][0]}, \(z=h(x,y)\), seen from above in the chart \((x,y)\). The shading is the Gaussian curvature \(K\) (warm \(K>0\), cool \(K<0\)); the small ellipses are unit circles of the metric \(g=I+\nabla h\,\nabla h^{\mathsf T}\), squeezed where the surface is steep. The geodesics solve \(\ddot x^k+\Gamma^k_{ij}\dot x^i\dot x^j=0\) with \(\Gamma^k_{ij}=h_k h_{ij}/(1+|\nabla h|^2)\). Drag the gold point to move the beam; Play sends it across.`,
        tx`左端で平行に出発し、${SHN[shape][1]} \(z=h(x,y)\) を横切る 15 本の測地線を、座標 \((x,y)\) で上から見たものです。色はガウス曲率 \(K\)（暖色が \(K>0\)、寒色が \(K<0\)）、小さな楕円は計量 \(g=I+\nabla h\,\nabla h^{\mathsf T}\) の単位円で、曲面が急なところでつぶれています。測地線は \(\Gamma^k_{ij}=h_k h_{ij}/(1+|\nabla h|^2)\) として \(\ddot x^k+\Gamma^k_{ij}\dot x^i\dot x^j=0\) を解いたものです。金色の点をドラッグするとビームが動き、再生するとビームが横切っていきます。`));
      const g1 = L.h('div', '', ctx.host), ah = L.h('div', '', ctx.host);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The separation \(f(s)\) of the gold geodesic from its neighbors, per unit of starting offset, against arc length \(s\). Curve: the Jacobi equation \(f''+K(\gamma(s))f=0\) with \(f(0)=1\), \(f'(0)=0\). Dots: the distance to the neighboring geodesics, measured. A zero is a focal point, where the neighbors cross.`,
        tx`金色の測地線と隣の測地線との間隔 \(f(s)\) を、出発時のずれ 1 あたりで、弧長 \(s\) に対して描いています。曲線はヤコビ方程式 \(f''+K(\gamma(s))f=0\)、\(f(0)=1\)、\(f'(0)=0\) の解で、点は隣の測地線までの距離を実際に測ったものです。零点は焦点で、そこで隣の測地線が交わります。`));
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The curvature \(K(\gamma(s))\) met along the gold geodesic: where it is positive \(f\) bends toward zero, where it is negative \(f\) bends away.`, tx`金色の測地線に沿って出会う曲率 \(K(\gamma(s))\) です。正のところでは \(f\) は 0 へ向かって曲がり、負のところでは 0 から離れる向きに曲がります。`));
      const g2 = L.h('div', '', c1), g3 = L.h('div', '', c2), leg = L.h('div', '', ctx.host);

      // curvature scale for the shading
      let Kmax = 0.25; for (let x = -3; x <= 3; x += 0.1) for (let y = -2; y <= 2; y += 0.1) Kmax = Math.max(Kmax, Math.abs(Kgraph(hf(x, y))));
      const f = L.fig(g1, { x: [BOX.x0, BOX.x1], y: [BOX.y0, BOX.y1], equal: true, maxH: 470, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
      f.raster((x, y) => clamp(Kgraph(hf(x, y)) / Kmax, -1, 1) * 0.85, { cmap: 'div', res: 4 });
      for (let x = -3; x <= 3.01; x += 0.75) for (let y = -1.5; y <= 1.51; y += 0.75) {
        if (shape !== 2 && y < -1.4 && Math.abs(x) < 1.2) continue;
        const d = hf(x, y), gn = Math.hypot(d.hx, d.hy), e = 0.16, ax = gn > 1e-9 ? [d.hx / gn, d.hy / gn] : [1, 0], sq = 1 / Math.sqrt(1 + gn * gn);
        f.poly(L.sample(0, TAU, 28, (t) => [x + e * (sq * Math.cos(t) * ax[0] - Math.sin(t) * ax[1]), y + e * (sq * Math.cos(t) * ax[1] + Math.sin(t) * ax[0])]), { c: 'ink', w: 0.8, op: 0.3, fo: 0, layer: 'under' });
      }
      for (const r of B.rays) f.line(r, { c: 'c1', w: 0.9, op: 0.3, layer: 'main' });
      const fJ = C.f, focal = Number.isFinite(B.sJ) ? C.pts[Math.round(B.sJ / hs)] : null;
      if (shape !== 2) f.text(0, -1.95, shape === 3 ? tx`\(K(0)=-A^2\)` : tx`\(K(0)=A^2/w^4,\ w=0.75\)`, { anchor: 'middle', small: true, layer: 'main' });
      const drawBeam = (sNow) => {
        f.clear('over');
        const n = Math.round(sNow / hs) + 1;
        for (const r of B.rays) { const m = Math.min(r.length, n); f.line(r.slice(0, m), { c: 'c1', w: 1.5, op: 0.9, layer: 'over' }); if (sNow < sEnd && m < r.length) f.dot(r[m - 1][0], r[m - 1][1], { c: 'c1', r: 3, layer: 'over' }); }
        f.line(C.pts.slice(0, Math.min(C.pts.length, n)), { c: 'hl', w: 2.8, layer: 'over' });
        if (focal && sNow >= B.sJ) { f.dot(focal[0], focal[1], { c: 'c2', r: 7, layer: 'over' }); f.text(focal[0], focal[1], T('focal point', '焦点'), { anchor: 'middle', dy: 24, small: true, c: 'c2', layer: 'over' }); }
      };
      drawBeam(sEnd);
      f.handle(BOX.x0, b, { c: 'hl', r: 7, axis: 'y', bounds: [BOX.x0, BOX.x0, -1.4, 1.4], label: T('the beam offset b', 'ビームのずれ b'), onDrag: (X, Y) => ctx.set('b', Math.round(Y * 50) / 50) });

      // the Jacobi field and the measured separation
      let lo = -0.5, hi = 1.3; for (const y of fJ) { lo = Math.min(lo, y); hi = Math.max(hi, y); }
      lo = Math.max(lo, -6); hi = Math.min(hi, 6);
      const pad = 0.08 * (hi - lo), fx = L.fig(g2, { x: [0, sEnd], y: [lo - pad, hi + pad], aspect: 0.62, maxH: 300, xlabel: tx`\(s\)`, ylabel: tx`\(f\)` });
      fx.hline(0, { c: 'muted', w: 1 }); fx.hline(1, { c: 'muted', w: 1, dash: '4 4' });
      fx.line(fJ.map((y, i) => [i * hs, clamp(y, lo - pad, hi + pad)]), { c: 'hl', w: 2.6 });
      for (let i = 0; i < B.meas.length; i += 30) fx.dot(i * hs, clamp(B.meas[i], lo - pad, hi + pad), { c: 'c2', r: 3, layer: 'main' });
      fx.text(sEnd, 1, T(tx`flat: \(f=1\)`, tx`平面：\(f=1\)`), { anchor: 'end', dy: -6, small: true, c: 'muted', layer: 'main' });
      if (Number.isFinite(B.sJ)) fx.text(B.sJ, 0, tx`\(s_f\)`, { anchor: 'middle', dy: 18, small: true, c: 'c2', layer: 'main' });
      // the curvature along the central geodesic
      let kl = -0.2, kh = 0.2; for (const k of C.K) { kl = Math.min(kl, k); kh = Math.max(kh, k); }
      const fk = L.fig(g3, { x: [0, sEnd], y: [kl * 1.1, kh * 1.1], aspect: 0.62, maxH: 300, xlabel: tx`\(s\)`, ylabel: tx`\(K\)` });
      const Kp = C.K.map((k, i) => [i * hs, Math.max(0, k)]), Kn = C.K.map((k, i) => [i * hs, Math.min(0, k)]);
      fk.area(Kp, { base: 0, c: 'pos', fo: 0.45 }); fk.area(Kn, { base: 0, c: 'neg', fo: 0.45 });
      fk.line(C.K.map((k, i) => [i * hs, k]), { c: 'ink', w: 1.4 }); fk.hline(0, { c: 'muted', w: 1 });

      st.anim = L.animator(ah, (dt, t, lab) => {
        const s = Math.min(sEnd, t * 1.6); drawBeam(s);
        lab.textContent = T(`arc length s = ${s.toFixed(1)}`, `弧長 s = ${s.toFixed(1)}`);
        return s < sEnd;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Send the beam', 'ビームを送る') });

      L.legend(leg, [{ c: 'c1', label: T('geodesics of the beam', 'ビームの測地線') }, { c: 'hl', label: T(tx`the gold geodesic and its Jacobi field \(f\)`, tx`金色の測地線とそのヤコビ場 \(f\)`) }, { c: 'c2', kind: 'dot', label: T('measured separation; focal point', '測った間隔、焦点') }, { c: 'pos', kind: 'fill', label: tx`\(K>0\)` }, { c: 'neg', kind: 'fill', label: tx`\(K<0\)` }]);
      let intK = 0; for (const k of C.K) intK += k * hs;
      const Gm = gammaGraph(hf(-0.5, 0.35));
      ctx.readout([
        { k: T(tx`curvature at the center \(K(0,0)\)`, tx`中心の曲率 \(K(0,0)\)`), v: `\\(${nt(B.K0, 3)}\\)` },
        { k: T(tx`total curvature met \(\int_\gamma K\,ds\)`, tx`出会う曲率の総量 \(\int_\gamma K\,ds\)`), v: `\\(${nt(intK, 3)}\\)` },
        { k: T(tx`focal point \(s_f\) from \(f''+Kf=0\)`, tx`\(f''+Kf=0\) からの焦点 \(s_f\)`), v: Number.isFinite(B.sJ) ? `\\(${nt(B.sJ, 3)}\\)` : T('none', 'なし'), tone: 'key' },
        { k: T('neighbors cross at', '隣の測地線が交わる弧長'), v: Number.isFinite(B.sMeas) ? `\\(${nt(B.sMeas, 3)}\\)` : T('they do not', '交わらない'), tone: Math.abs((B.sJ - B.sMeas) || 0) < 0.01 ? 'good' : 'warn' },
        { k: T(tx`separation at the exit \(f(s_{\text{end}})\)`, tx`出口での間隔 \(f(s_{\text{end}})\)`), v: `\\(${nt(fJ[fJ.length - 1], 3)}\\)` },
        { k: tx`\(\Gamma^{x}_{xx},\ \Gamma^{y}_{xy}\) at \((-0.5,0.35)\)`, v: `\\(${nt(Gm[0][0][0], 3)},\\ ${nt(Gm[1][0][1], 3)}\\)` },
      ], shape === 2
        ? T(tx`On the plane \(K=0\), so \(f''=0\): parallel geodesics stay parallel, \(f\equiv1\), the Euclidean parallel postulate.`, tx`平面では \(K=0\) なので \(f''=0\) です。平行な測地線は平行のままで \(f\equiv1\) となり、これがユークリッドの平行線公準です。`)
        : shape === 3
          ? T(tx`On the saddle \(K<0\) all along the central geodesic, so \(f''=-Kf>0\) and \(f\) only grows: negative curvature spreads geodesics apart, and with \(K\le-k^2\) at least as fast as \(\cosh ks\).`, tx`鞍では中央の測地線に沿ってずっと \(K<0\) なので、\(f''=-Kf>0\) となり \(f\) は増えるだけです。負の曲率は測地線を引き離し、\(K\le-k^2\) なら少なくとも \(\cosh ks\) の速さで離れます。`)
          : T(tx`The ${shape === 1 ? tx`dimple bends the other way from the bump, yet its metric \(g=I+\nabla h\,\nabla h^{\mathsf T}\) does not see the sign of \(h\): same \(K\), same geodesics` : tx`bump focuses the central rays like a lens, while rays through its rim, where \(K<0\), spread`}. Only the intrinsic curvature enters \(f''+Kf=0\). Over the whole bump the curvature integrates to zero (Gauss–Bonnet), so rays passing far from it are barely deflected.`,
            tx`${shape === 1 ? tx`くぼみはこぶと逆向きに曲がっていますが、計量 \(g=I+\nabla h\,\nabla h^{\mathsf T}\) は \(h\) の符号を区別しないので、\(K\) も測地線も同じです` : tx`こぶはレンズのように中央の光線を集め、縁の \(K<0\) の部分を通る光線は広がります`}。\(f''+Kf=0\) に入るのは内在的な曲率だけです。こぶ全体で曲率を積分すると 0 になる（ガウス・ボネ）ので、遠くを通る光線はほとんど曲がりません。`));
    },
  };
})();
