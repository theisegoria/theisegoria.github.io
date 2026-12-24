'use strict';
(() => {
  const L = window.Lab, T = L.T, clamp = L.clamp, tx = String.raw;
  const D = (window.LabDefs = window.LabDefs || {});
  const PI = Math.PI, TAU = 2 * PI, rad = (d) => (d * PI) / 180, deg = (r) => (r * 180) / PI;
  // numbers inside TeX: an ASCII minus and a fixed number of decimals
  const nt = (x, d = 3) => (Math.abs(x) < 0.5 * 10 ** -d ? (0).toFixed(d) : x.toFixed(d));

  /* ---------------- vectors ---------------- */
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = (a) => Math.hypot(a[0], a[1], a[2]);
  const unit = (a) => mul(a, 1 / (norm(a) || 1));

  /* ================= 1. the family that joins the catenoid to the helicoid ================= */
  // X_th(u, v) = cos th (cosh v cos u, cosh v sin u, v) + sin th (sinh v sin u, -sinh v cos u, u)
  const CELL = TAU / 24;
  function assoc(th, u, v) {
    const c = Math.cos(th), s = Math.sin(th), ch = Math.cosh(v), sh = Math.sinh(v), cu = Math.cos(u), su = Math.sin(u);
    return [c * ch * cu + s * sh * su, c * ch * su - s * sh * cu, c * v + s * u];
  }
  const assocU = (th, u, v) => { const c = Math.cos(th), s = Math.sin(th), ch = Math.cosh(v), sh = Math.sinh(v), cu = Math.cos(u), su = Math.sin(u); return [-c * ch * su + s * sh * cu, c * ch * cu + s * sh * su, s]; };
  const assocV = (th, u, v) => { const c = Math.cos(th), s = Math.sin(th), ch = Math.cosh(v), sh = Math.sinh(v), cu = Math.cos(u), su = Math.sin(u); return [c * sh * cu + s * ch * su, c * sh * su - s * ch * cu, c]; };
  // the unit normal does not depend on th at all
  const assocN = (u, v) => { const k = 1 / Math.cosh(v); return [Math.cos(u) * k, Math.sin(u) * k, -Math.tanh(v)]; };
  // normal curvature in the direction at angle phi from the u-line, and the invariants H and K
  const kappaN = (th, v, phi) => -Math.cos(2 * phi + th) / Math.cosh(v) ** 2;
  const gaussCat = (v) => -1 / Math.cosh(v) ** 4;
  // length on the surface of a parameter segment, measured from the points alone
  function measured(th, a, b, n = 400) {
    let s = 0, p = assoc(th, a[0], a[1]);
    for (let i = 1; i <= n; i++) { const t = i / n, q = assoc(th, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t); s += norm(sub(q, p)); p = q; }
    return s;
  }
  // mean and Gaussian curvature of any parametrization by central differences
  function curvatures(X, u, v, e = 1e-3) {
    const P = X(u, v), a = X(u + e, v), b = X(u - e, v), c = X(u, v + e), d = X(u, v - e);
    const Xu = mul(sub(a, b), 0.5 / e), Xv = mul(sub(c, d), 0.5 / e), n = unit(cross(Xu, Xv));
    const Xuu = mul(sub(add(a, b), mul(P, 2)), 1 / (e * e)), Xvv = mul(sub(add(c, d), mul(P, 2)), 1 / (e * e));
    const Xuv = mul(sub(add(X(u + e, v + e), X(u - e, v - e)), add(X(u + e, v - e), X(u - e, v + e))), 0.25 / (e * e));
    const E = dot(Xu, Xu), F = dot(Xu, Xv), G = dot(Xv, Xv), l = dot(Xuu, n), m = dot(Xuv, n), q = dot(Xvv, n), W = E * G - F * F;
    return { E, F, G, n, H: (E * q - 2 * F * m + G * l) / (2 * W), K: (l * q - m * m) / W };
  }

  /* ================= 2. the Weierstrass representation ================= */
  // X(z) = Re of the integral of (f(1 - g^2)/2, i f(1 + g^2)/2, f g) dz; complex numbers are [re, im]
  const cm = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const cd = (a, b) => { const q = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / q, (a[1] * b[0] - a[0] * b[1]) / q]; };
  const cpow = (z, n) => { const r = Math.hypot(z[0], z[1]) ** n, a = Math.atan2(z[1], z[0]) * n; return [r * Math.cos(a), r * Math.sin(a)]; };
  const enneper = (n) => ({
    order: n, f: () => [2, 0], g: (z) => cpow(z, n), dg: (z) => { const w = cpow(z, n - 1); return [n * w[0], n * w[1]]; }, base: [0, 0],
    X: (z) => { const a = cpow(z, 2 * n + 1), b = cpow(z, n + 1), k = 2 * n + 1; return [z[0] - a[0] / k, -z[1] - a[1] / k, (2 * b[0]) / (n + 1)]; },
    lim: (r) => [0, r], image: (r) => (4 * PI * r ** (2 * n)) / (1 + r ** (2 * n)), touch: n === 1 ? Math.sqrt(3) : Math.SQRT2, stable: 1,
  });
  const KINDS = [
    enneper(1), enneper(2),
    { // Scherk's surface e^z cos x = cos y over the square |x|, |y| < pi/2
      order: 1, f: (z) => { const w = cpow(z, 4); return cd([4, 0], [1 - w[0], -w[1]]); }, g: (z) => z, dg: () => [1, 0], base: [0, 0],
      X: (z) => { // (2 Re arctan z, -2 Im artanh z, log|(1 + z^2)/(1 - z^2)|)
        const [x, y] = z, q = cm(z, z), at = 0.5 * (Math.atan2(x, 1 - y) + Math.atan2(x, 1 + y)), ah = 0.5 * (Math.atan2(y, 1 + x) - Math.atan2(-y, 1 - x));
        return [2 * at, -2 * ah, 0.5 * Math.log(((1 + q[0]) ** 2 + q[1] ** 2) / ((1 - q[0]) ** 2 + q[1] ** 2))];
      },
      lim: (r) => [0, Math.min(r, 0.97)], image: (r) => { const q = Math.min(r, 0.97) ** 2; return (4 * PI * q) / (1 + q); }, touch: Infinity, stable: Infinity,
    },
    { // the catenoid on the annulus r^-2 <= |z| <= r^2
      order: 1, f: (z) => cd([1, 0], cm(z, z)), g: (z) => z, dg: () => [1, 0], base: [1, 0],
      X: (z) => { const q = z[0] * z[0] + z[1] * z[1]; return [1 - 0.5 * (z[0] + z[0] / q), -0.5 * (z[1] + z[1] / q), 0.5 * Math.log(q)]; },
      lim: (r) => { const R = Math.max(1.02, r * r); return [1 / R, R]; }, image: (r) => { const R = Math.max(1.02, r * r) ** 2; return (4 * PI * (R - 1)) / (R + 1); }, touch: Infinity, stable: Math.sqrt(3.31872),
    },
  ];
  const weierN = (k, z) => { const g = KINDS[k].g(z), q = g[0] * g[0] + g[1] * g[1]; return [(2 * g[0]) / (q + 1), (2 * g[1]) / (q + 1), (q - 1) / (q + 1)]; };
  const weierStretch = (k, z) => { const f = KINDS[k].f(z), g = KINDS[k].g(z); return 0.5 * Math.hypot(f[0], f[1]) * (1 + g[0] * g[0] + g[1] * g[1]); };
  const weierK = (k, z) => { const dg = KINDS[k].dg(z), g = KINDS[k].g(z), s = weierStretch(k, z), q = 1 + g[0] * g[0] + g[1] * g[1]; return -(((2 * Math.hypot(dg[0], dg[1])) / (q * s)) ** 2); };
  // the integral itself, along the straight segment from z0 to z (Simpson)
  function weierIntegral(k, z0, z, n = 2000) {
    const S = KINDS[k], d = [z[0] - z0[0], z[1] - z0[1]], out = [0, 0, 0];
    for (let i = 0; i <= n; i++) {
      const t = i / n, w = [z0[0] + d[0] * t, z0[1] + d[1] * t], f = S.f(w), g = S.g(w), g2 = cm(g, g), wt = (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) / (3 * n);
      const p = [cm(f, [(1 - g2[0]) / 2, -g2[1] / 2]), cm(cm(f, [0, 1]), [(1 + g2[0]) / 2, g2[1] / 2]), cm(f, g)];
      for (let j = 0; j < 3; j++) out[j] += wt * cm(p[j], d)[0];
    }
    return out;
  }
  // total |K| over the piece, by quadrature in log|z|
  function totalAbsK(k, r, nr = 400, na = 96) {
    const [a, b] = KINDS[k].lim(r), l0 = Math.log(Math.max(a, 1e-4)), l1 = Math.log(b); let s = 0;
    for (let i = 0; i < nr; i++) for (let j = 0; j < na; j++) { const q = Math.exp(l0 + ((l1 - l0) * (i + 0.5)) / nr), al = (TAU * (j + 0.5)) / na, z = [q * Math.cos(al), q * Math.sin(al)]; s -= weierK(k, z) * weierStretch(k, z) ** 2 * q * q; }
    return (s * (l1 - l0) * TAU) / (nr * na);
  }

  /* ================= 3. triply periodic minimal surfaces =================
   * Each surface is a level set F = 0 of a short trigonometric series with the symmetry of the surface, period a = 2 pi. The first
   * term is the familiar nodal formula; the later coefficients were fitted so that the mean curvature of F = 0 vanishes.
   * A term is [coefficient, 'c3 s1 .', ...]: a factor cos or sin of a multiple of x, y, z; 'cyc' repeats it over x -> y -> z -> x. */
  const SER = [
    { cyc: [[1, 'c1..'], [-0.0051844, 'c3..'], [0.038919, 'c2c1.'], [0.038919, 'c1c2.'], [-0.0032856, 'c1c2c2'], [0.0048264, 'c3c1c1'], [0.0005052, 'c3c2.'], [0.0005052, 'c2c3.']], one: [[-0.0528252, 'c1c1c1']] },
    { cyc: [[-0.0137778, 'c3c1c1'], [-0.0137778, 's3s1s1'], [0.0041598, 'c1c3c3'], [-0.0041598, 's1s3s3'], [-5.7e-6, 'c5c1c1'], [5.7e-6, 's5s1s1']], one: [[1, 'c1c1c1'], [-1, 's1s1s1'], [-0.001285, 'c3c3c3'], [-0.001285, 's3s3s3']] },
    { cyc: [[1, 's1c1.'], [-0.0036924, 's3c1.'], [0.0036924, 's1c3.'], [-0.0008106, 'c3c2s1'], [-0.0008106, 's3c1c2'], [0.0004382, 'c4s1c1'], [0.0023109, 's3c3.'], [0.0001721, 's5c1.'], [0.0001721, 's1c5.'], [0.000508, 'c4s3c1'], [-0.000508, 'c4s1c3']], one: [[0.0023678, 's2s2s2']] },
  ];
  const TERMS = SER.map((S) => {
    const parse = (s) => { const a = []; for (let i = 0; i < s.length;) { if (s[i] === '.') { a.push([0, 0]); i++; } else { a.push([s[i] === 'c' ? 0 : 1, +s[i + 1]]); i += 2; } } return a; };
    const out = [];
    for (const [c, s] of S.one) { const p = parse(s); out.push([c, ...p[0], ...p[1], ...p[2]]); }
    for (const [c, s] of S.cyc) { const p = parse(s); for (let k = 0; k < 3; k++) { const q = [0, 1, 2].map((i) => p[(i - k + 3) % 3]); out.push([c, ...q[0], ...q[1], ...q[2]]); } }
    return out;
  });
  const NODAL = TERMS.map((t, k) => t.filter((q) => Math.abs(q[0]) === 1 && (k !== 1 || q[2] === 1)));
  const CS = [new Float64Array(12), new Float64Array(12), new Float64Array(12)];   // cos m, sin m for m = 0..5, per axis
  const fill = (A, x) => { const c = Math.cos(x), s = Math.sin(x); A[0] = 1; A[6] = 0; for (let m = 1; m < 6; m++) { A[m] = A[m - 1] * c - A[m + 5] * s; A[m + 6] = A[m + 5] * c + A[m - 1] * s; } };
  // the corner of the cube that is drawn, a hair off the symmetric point so that no grid node falls on the surface
  const ORG = [[0.0131, 0.0217, 0.0083], [PI / 8 + 0.0131, PI / 8 + 0.0217, PI / 8 + 0.0083], [PI / 4 + 0.0131, PI / 4 + 0.0217, PI / 4 + 0.0083]];
  // value and gradient of the series at (x, y, z), measured from that corner; out = [F, Fx, Fy, Fz]
  function field(k, x, y, z, out = [0, 0, 0, 0], terms = TERMS[k]) {
    const [A, B, C] = CS, O = ORG[k]; fill(A, x + O[0]); fill(B, y + O[1]); fill(C, z + O[2]);
    let F = 0, gx = 0, gy = 0, gz = 0;
    for (const t of terms) {
      const c = t[0], a = A[t[1] * 6 + t[2]], b = B[t[3] * 6 + t[4]], d = C[t[5] * 6 + t[6]];
      const da = t[2] * (t[1] ? A[t[2]] : -A[t[2] + 6]), db = t[4] * (t[3] ? B[t[4]] : -B[t[4] + 6]), dd = t[6] * (t[5] ? C[t[6]] : -C[t[6] + 6]);
      F += c * a * b * d; gx += c * da * b * d; gy += c * a * db * d; gz += c * a * b * dd;
    }
    out[0] = F; out[1] = gx; out[2] = gy; out[3] = gz; return out;
  }
  // mean curvature of the level set through a point: half the divergence of the unit normal (lengths in units of a)
  function levelH(k, p, terms = TERMS[k], e = 1e-4) {
    let s = 0;
    for (let i = 0; i < 3; i++) for (const sg of [1, -1]) { const q = p.slice(); q[i] += sg * e; const o = field(k, q[0], q[1], q[2], [0, 0, 0, 0], terms); s += (sg * o[i + 1]) / Math.hypot(o[1], o[2], o[3]); }
    return (s / (4 * e)) * TAU;
  }
  // Newton steps to F = 0; components flagged in fix stay put (points on the faces of the cube)
  function settle(k, p, fix = null, it = 4, terms = TERMS[k]) {
    const o = [0, 0, 0, 0], q = p.slice();
    for (let i = 0; i < it; i++) {
      field(k, q[0], q[1], q[2], o, terms); let g2 = 0;
      for (let j = 0; j < 3; j++) { if (fix && fix[j]) o[j + 1] = 0; g2 += o[j + 1] ** 2; }
      if (g2 < 1e-9) break; const s = o[0] / g2; for (let j = 0; j < 3; j++) q[j] -= s * o[j + 1];
    }
    return q;
  }
  /* Marching tetrahedra on n cells (Kuhn's six tetrahedra per cell, so the faces match). periodic: opposite faces of the box are
     identified, which closes the surface up. Returns vertices, unit normals along grad F, triangles with the normal outward, face flags. */
  const TET = [[0, 1, 3, 7], [0, 1, 5, 7], [0, 2, 3, 7], [0, 2, 6, 7], [0, 4, 5, 7], [0, 4, 6, 7]];
  function tpmsMesh(k, cells = 1, res = 24, { periodic = false, terms = TERMS[k] } = {}) {
    const n = Math.round(cells * res), h = TAU / res, m = n + 1, side = n * h, per = res, G = new Float64Array(per ** 3), o = [0, 0, 0, 0];
    for (let i = 0; i < per; i++) for (let j = 0; j < per; j++) for (let l = 0; l < per; l++) G[(i * per + j) * per + l] = field(k, i * h, j * h, l * h, o, terms)[0];
    const val = (i, j, l) => G[((i % per) * per + (j % per)) * per + (l % per)];
    const id = (i, j, l) => (periodic ? ((i % n) * m + (j % n)) * m + (l % n) : (i * m + j) * m + l);
    const V = [], N = [], F = [], tri = [], key = new Map(), M3 = m ** 3;
    const vert = (a, b, fa, fb) => {
      const ia = id(...a), ib = id(...b), kk = ia < ib ? ia * M3 + ib : ib * M3 + ia, had = key.get(kk);
      if (had !== undefined) return had;
      const t = fa / (fa - fb), p = [0, 1, 2].map((c) => (a[c] + (b[c] - a[c]) * t) * h), fx = [0, 1, 2].map((c) => (a[c] === b[c] && (a[c] === 0 || a[c] === n) ? 1 : 0));
      let q = settle(k, p, fx, 4, terms); if (norm(sub(q, p)) > 0.5 * h) q = p;
      const g = field(k, q[0], q[1], q[2], o, terms), gl = Math.hypot(g[1], g[2], g[3]);
      V.push(q); N.push([g[1] / gl, g[2] / gl, g[3] / gl]); F.push(fx); key.set(kk, V.length - 1); return V.length - 1;
    };
    const push = (a, b, c, flip) => { if (a !== b && b !== c && a !== c) flip ? tri.push(a, c, b) : tri.push(a, b, c); };
    const det = (a, b, c) => dot(cross(a, b), c);   // on grid vectors this is exact, so slivers keep the right orientation
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let l = 0; l < n; l++) {
      const P = [], f = []; let pos = 0;
      for (let c = 0; c < 8; c++) { const q = [i + (c & 1), j + ((c >> 1) & 1), l + (c >> 2)]; P.push(q); const w = val(...q); f.push(w); if (w > 0) pos++; }
      if (pos === 0 || pos === 8) continue;
      for (const t of TET) {
        const a = t.filter((c) => f[c] > 0), b = t.filter((c) => f[c] <= 0);
        if (!a.length || !b.length) continue;
        const e = (x, y) => vert(P[x], P[y], f[x], f[y]);
        if (a.length === 1 || b.length === 1) {
          const one = a.length === 1, [p, q] = one ? [a[0], b] : [b[0], a], fl = det(sub(P[q[0]], P[p]), sub(P[q[1]], P[p]), sub(P[q[2]], P[p])) > 0;
          push(e(p, q[0]), e(p, q[1]), e(p, q[2]), one ? fl : !fl);
        } else {
          const p = e(a[0], b[0]), q = e(a[0], b[1]), r = e(a[1], b[1]), s = e(a[1], b[0]), fl = det(sub(P[b[1]], P[b[0]]), sub(P[a[1]], P[a[0]]), sub(P[b[0]], P[a[0]])) > 0;
          push(p, q, r, fl); push(p, r, s, fl);
        }
      }
    }
    return { V, N, F, tri, side, n, h };
  }
  function meshArea(M) { let s = 0; for (let i = 0; i < M.tri.length; i += 3) { const a = M.V[M.tri[i]]; s += norm(cross(sub(M.V[M.tri[i + 1]], a), sub(M.V[M.tri[i + 2]], a))) / 2; } return s; }
  function euler(M) { const E = new Set(), n = M.V.length, t = M.tri; for (let i = 0; i < t.length; i += 3) for (const [a, b] of [[t[i], t[i + 1]], [t[i + 1], t[i + 2]], [t[i + 2], t[i]]]) E.add(a < b ? a * n + b : b * n + a); return n - E.size + t.length / 3; }
  // complete elliptic integral K(m) by the arithmetic-geometric mean, and Schwarz's exact areas per cubic cell in units of a^2
  const ellK = (m) => { let a = 1, b = Math.sqrt(1 - m); for (let i = 0; i < 8; i++) { const t = (a + b) / 2; b = Math.sqrt(a * b); a = t; } return PI / (2 * a); };
  const RHO = ellK(0.75) / ellK(0.25), EXACT = [3 / RHO, 3 * RHO, 1.5 * (RHO + 1 / RHO)], BONNET = Math.atan(1 / RHO);
  // the two labyrinth graphs: nodes at the extremes of the nodal formula, edges between nearest nodes of the same sign
  const NB = [{ d: TAU, deg: 6, top: 3 }, { d: (Math.sqrt(3) * PI) / 2, deg: 4, top: 1 }, { d: TAU / (2 * Math.SQRT2), deg: 3, top: 1.5 }];
  function network(k, sign, cells) {
    const S = NB[k], q = PI / 4, O = ORG[k], hi = Math.round(cells * 8), nodes = [], edges = [];
    for (let i = -8; i <= hi + 8; i++) for (let j = -8; j <= hi + 8; j++) for (let l = -8; l <= hi + 8; l++) { const p = [i * q - O[0], j * q - O[1], l * q - O[2]]; if (Math.abs(sign * field(k, ...p, undefined, NODAL[k])[0] - S.top) < 1e-6) nodes.push(p); }
    for (let a = 0; a < nodes.length; a++) for (let b = a + 1; b < nodes.length; b++) if (Math.abs(norm(sub(nodes[a], nodes[b])) - S.d) < 1e-6) edges.push([a, b]);
    return { nodes, edges, deg: S.deg };
  }
  // the share of a planar section of the cube that lies in the labyrinth F > 0
  const DIRS = [[0, 0, 1], unit([1, -1, 0]), unit([1, -1, 1])];
  const plane = (dir, side) => { const m = DIRS[dir], e1 = dir === 0 ? [1, 0, 0] : unit([1, 1, 0]), e2 = cross(m, e1); let lo = Infinity, hi = -Infinity; for (let c = 0; c < 8; c++) { const s = dot(m, [(c & 1) * side, ((c >> 1) & 1) * side, (c >> 2) * side]); lo = Math.min(lo, s); hi = Math.max(hi, s); } return { m, e1, e2, lo, hi }; };
  function sectionPolygon(dir, side, s) {   // the plane m.x = s cut by the cube, as a convex polygon in order
    const { m, e1, e2 } = plane(dir, side), pts = [], E = 1e-9;
    for (let a = 0; a < 3; a++) for (let c = 0; c < 4; c++) {
      const p = [0, 0, 0]; p[(a + 1) % 3] = (c & 1) * side; p[(a + 2) % 3] = (c >> 1) * side;
      if (Math.abs(m[a]) < 1e-12) { if (Math.abs(dot(m, p) - s) < E) { const q = p.slice(); q[a] = side; pts.push(p, q); } continue; }
      const t = (s - dot(m, p)) / m[a]; if (t >= -E && t <= side + E) { p[a] = clamp(t, 0, side); pts.push(p); }
    }
    const U = []; for (const p of pts) if (!U.some((q) => norm(sub(p, q)) < 1e-6)) U.push(p);
    if (U.length < 3) return [];
    const c = mul(U.reduce(add, [0, 0, 0]), 1 / U.length), ang = (p) => Math.atan2(dot(sub(p, c), e2), dot(sub(p, c), e1));
    return U.sort((p, q) => ang(p) - ang(q));
  }
  function sliceShare(k, dir, cells, s, res = 64) {
    const side = cells * TAU, { m, e1, e2 } = plane(dir, side), P = sectionPolygon(dir, side, s); if (P.length < 3) return NaN;
    let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
    for (const p of P) { const a = dot(p, e1), b = dot(p, e2); a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, b); b1 = Math.max(b1, b); }
    let n = 0, w = 0; const o = [0, 0, 0, 0], E = 1e-9;
    for (let i = 0; i < res; i++) for (let j = 0; j < res; j++) {
      const a = a0 + ((a1 - a0) * (i + 0.5)) / res, b = b0 + ((b1 - b0) * (j + 0.5)) / res, p = add(add(mul(e1, a), mul(e2, b)), mul(m, s));
      if (p[0] < -E || p[1] < -E || p[2] < -E || p[0] > side + E || p[1] > side + E || p[2] > side + E) continue;
      n++; if (field(k, p[0], p[1], p[2], o, NODAL[k])[0] > 0) w++;
    }
    return w / n;
  }
  /* The wall of thickness 2w about F = 0, cut by the plane m.x = s (the side m.x > s is taken away): two sheets offset along the
     normal, and the flat rims where the wall meets the cube faces and the cutting plane. All coordinates in units where a = 2 pi. */
  function cutWall(M, k, m, s, w) {
    const A = [], An = [], B = [], Bn = [], R = [], Rn = [], seg = [], S = M.side;
    const off = (p, n, planes) => {   // offset by w measured inside every plane the point must stay in
      let v = n;
      for (const q of planes) v = sub(v, mul(q, dot(v, q)));
      if (planes.length > 1) for (const q of planes) v = sub(v, mul(q, dot(v, q)));
      const l2 = Math.max(0.16, dot(v, v)); return mul(v, w / l2);
    };
    const AX = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    const pts = M.V.map((p, i) => { const pl = [0, 1, 2].filter((c) => M.F[i][c]).map((c) => AX[c]); return { p, n: M.N[i], o: off(p, M.N[i], pl), f: M.F[i], d: dot(m, p) - s }; });
    const cutPt = (a, b) => {
      const t = a.d / (a.d - b.d), f = [0, 1, 2].map((c) => (a.f[c] && b.f[c] ? 1 : 0)), p = [0, 1, 2].map((c) => a.p[c] + (b.p[c] - a.p[c]) * t), n = unit(add(mul(a.n, 1 - t), mul(b.n, t)));
      const pl = [0, 1, 2].filter((c) => f[c]).map((c) => AX[c]); pl.push(m); return { p, n, o: off(p, n, pl), f, d: 0, cut: 1 };
    };
    // where the wall runs close beside a face its outer sheet would stand out of the cube: press it back onto the face, note
    // which faces each point lies on, and count a triangle that lies in a face with the rims
    const press = (q, v) => {
      let bits = (v.f[0] ? 1 : 0) | (v.f[1] ? 2 : 0) | (v.f[2] ? 4 : 0) | (v.cut ? 8 : 0);
      for (let i = 0; i < 3; i++) if (q[i] < 0 || q[i] > S) { q[i] = clamp(q[i], 0, S); bits |= 1 << i; }
      const d = dot(m, q) - s; if (d > 0) { q = sub(q, mul(m, d)); bits |= 8; } q.bits = bits; return q;
    };
    const up = (q) => (q.u ||= press(add(q.p, q.o), q)), dn = (q) => (q.v ||= press(sub(q.p, q.o), q));
    const put = (P, Pn, q, n) => {
      const on = q[0].bits & q[1].bits & q[2].bits;
      if (on) { const i = on & 8 ? 3 : on & 1 ? 0 : on & 2 ? 1 : 2, nf = i === 3 ? m : mul(AX[i], q[0][i] > S / 2 ? 1 : -1); for (const x of q) { R.push(...x); Rn.push(...nf); } } else for (let i = 0; i < 3; i++) { P.push(...q[i]); Pn.push(...n[i]); }
    };
    const emit = (a, b, c) => {
      put(A, An, [up(a), up(b), up(c)], [a.n, b.n, c.n]);
      put(B, Bn, [dn(a), dn(c), dn(b)], [a, c, b].map((q) => mul(q.n, -1)));
      for (const [x, y] of [[a, b], [b, c], [c, a]]) {
        let face = null;
        for (let i = 0; i < 3 && !face; i++) if (x.f[i] && y.f[i] && Math.abs(x.p[i] - y.p[i]) < 1e-9) face = mul(AX[i], x.p[i] > S / 2 ? 1 : -1);
        if (x.cut && y.cut) { face = m; seg.push([x.p, y.p]); }
        if (!face) continue;
        const q = [up(y), up(x), dn(x), dn(y)];
        for (const i of [0, 1, 2, 0, 2, 3]) { R.push(...q[i]); Rn.push(...face); }
      }
    };
    for (let i = 0; i < M.tri.length; i += 3) {
      const t = [pts[M.tri[i]], pts[M.tri[i + 1]], pts[M.tri[i + 2]]], inn = t.filter((q) => q.d <= 0).length;
      if (inn === 3) emit(...t);
      else if (inn > 0) {
        const poly = []; for (let j = 0; j < 3; j++) { const a = t[j], b = t[(j + 1) % 3]; if (a.d <= 0) poly.push(a); if (a.d <= 0 !== b.d <= 0) poly.push(cutPt(a, b)); }
        for (let j = 1; j + 1 < poly.length; j++) emit(poly[0], poly[j], poly[j + 1]);
      }
    }
    return { A, An, B, Bn, R, Rn, seg };
  }

  const M = { assoc, assocU, assocV, assocN, kappaN, gaussCat, measured, curvatures, CELL, KINDS, weierN, weierStretch, weierK, weierIntegral, totalAbsK,
    TERMS, NODAL, field, levelH, settle, tpmsMesh, meshArea, euler, ellK, EXACT, BONNET, network, NB, DIRS, plane, sectionPolygon, sliceShare, cutWall };
  (window.LabModels = window.LabModels || {})['minimal-surfaces'] = M;

  /* ================= drawing helpers ================= */
  const IVORY = '#f4efe4', STEEL = '#c4c9d0';
  const mixc = (S, a, b, t) => S.colour(a).clone().lerp(S.colour(b), t);
  // a painted canvas as a texture: draw(g, w, h) in canvas pixels, v = 1 at the top
  function painted(S, w, h, draw) {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
    const t = new S.THREE.CanvasTexture(cv); t.colorSpace = S.THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  // a parametric sheet painted differently on its two sides, with the normals supplied by the mathematics
  function sheet(S, nu, nv, front, back, o = {}) {
    const THREE = S.THREE, n = (nu + 1) * (nv + 1), pos = new Float32Array(3 * n), nor = new Float32Array(3 * n), uv = new Float32Array(2 * n), idx = [];
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const q = i * (nv + 1) + j; uv[2 * q] = i / nu; uv[2 * q + 1] = j / nv; if (i < nu && j < nv) idx.push(q, q + nv + 1, q + 1, q + nv + 1, q + nv + 2, q + 1); }
    const geo = new THREE.BufferGeometry(); geo.setIndex(idx);
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    const mk = (map, side) => new THREE.Mesh(geo, S.mat('#ffffff', { map, side, rough: 0.34, coat: 0.6, coatRough: 0.12, ...o }));
    const a = mk(front, THREE.FrontSide), b = mk(back, THREE.BackSide), g = new THREE.Group(); a.castShadow = b.castShadow = o.cast !== false; g.add(a, b);
    g.update = (X, N) => {
      let k = 0;
      for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++, k += 3) { const p = X(i / nu, j / nv), q = N(i / nu, j / nv); pos[k] = p[0]; pos[k + 1] = p[1]; pos[k + 2] = p[2]; nor[k] = q[0]; nor[k + 1] = q[1]; nor[k + 2] = q[2]; }
      geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = true; geo.computeBoundingSphere(); S.invalidate(); return g;
    };
    g.spanU = (a, b) => { for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) uv[2 * (i * (nv + 1) + j)] = a + ((b - a) * i) / nu; geo.attributes.uv.needsUpdate = true; return g; };
    S.add(g); return g;
  }
  // a triangle soup with its own normals, replaced as a whole
  function soup(S, c, o = {}) {
    const m = new S.THREE.Mesh(new S.THREE.BufferGeometry(), S.mat(c, o)); m.castShadow = true;
    m.set = (P, N) => {
      m.geometry.dispose(); const g = new S.THREE.BufferGeometry(); g.setAttribute('position', new S.THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new S.THREE.BufferAttribute(N, 3));
      if (P.length) g.computeBoundingSphere(); m.geometry = g; m.visible = P.length > 0; S.invalidate(); return m;
    };
    S.add(m); return m;
  }
  // the parameters whose surface point is seen under the pointer: q lies on the pointer's ray; prefers to stay near the current point
  function pick(S, q, X, ur, vr, cur) {
    const o = S.camera.position.toArray(), d = unit(sub([q.x, q.y, q.z], o)); let best = null, bu = cur[0], bv = cur[1], U = ur, V = vr;
    const cost = (u, v) => { const w = sub(X(u, v), o), t = dot(w, d); return dot(w, w) - t * t + 2e-4 * t * t + 4e-3 * (((u - cur[0]) / (ur[1] - ur[0])) ** 2 + ((v - cur[1]) / (vr[1] - vr[0])) ** 2); };
    for (let k = 0; k < 4; k++) {
      best = Infinity; const n = k ? 8 : 48, m = k ? 8 : 20, u0 = U, v0 = V;
      for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const u = u0[0] + ((u0[1] - u0[0]) * i) / n, v = v0[0] + ((v0[1] - v0[0]) * j) / m, c = cost(u, v); if (c < best) { best = c; bu = u; bv = v; } }
      const hu = (u0[1] - u0[0]) / n, hv = (v0[1] - v0[0]) / m; U = [Math.max(ur[0], bu - hu), Math.min(ur[1], bu + hu)]; V = [Math.max(vr[0], bv - hv), Math.min(vr[1], bv + hv)];
    }
    return [bu, bv];
  }
  // the 2D stand-in when no 3D is available: the parameter lines in an orthographic view
  const VIEW = [unit([0.93, 0.36, 0]), unit([-0.13, 0.34, 0.93])];
  const flatPt = (p) => [dot(p, VIEW[0]), dot(p, VIEW[1])];
  function wire2d(f, X, ur, vr, nu, nv, colour) {
    for (let i = 0; i <= nu; i++) { const u = ur[0] + ((ur[1] - ur[0]) * i) / nu; f.line(L.sample(vr[0], vr[1], 40, (v) => flatPt(X(u, v))), { c: colour, w: 0.9, op: 0.55, layer: 'under' }); }
    for (let j = 0; j <= nv; j++) { const v = vr[0] + ((vr[1] - vr[0]) * j) / nv; f.line(L.sample(ur[0], ur[1], 160, (u) => flatPt(X(u, v))), { c: colour, w: j === 0 || j === nv ? 2 : 0.9, op: j === 0 || j === nv ? 1 : 0.55, layer: 'under' }); }
  }
  // figure on top, two graphs under it; captions follow their figures
  function frame3(ctx) {
    const st = ctx.state; if (st.frame && st.frame.isConnected) return false;
    ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host);
    st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame); st.ah = L.h('div', '', st.frame);
    const row = L.h('div', 'lab-row', st.frame), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
    st.cap2 = L.h('p', 'lab-cap', c1); st.g2 = L.h('div', '', c1); st.cap3 = L.h('p', 'lab-cap', c2); st.g3 = L.h('div', '', c2);
    st.leg = L.h('div', '', st.frame); return true;
  }
  const isFlat = () => /[?&]flat\b/.test(location.search);

  /* ================= 1. catenoid to helicoid (3D) ================= */
  const CAM1 = [2.5, -7.4, 3.3];
  const lay = (p) => [p[2], p[0], p[1]];   // the axis lies along x, so both ends of the family fit a wide frame
  D['ms-associate'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, n = clamp(Math.round(v.cells), 2, 6), V = n * CELL, u0 = rad(clamp(v.u, -180, 180)), v0 = clamp(v.v, -1, 1) * V;
      frame3(ctx); st.cur = { n, V, u0, v0 }; st.th = rad(clamp(v.theta, 0, 180));
      const flat = st.flat || isFlat();
      L.setText(st.cap1, T(tx`The strip \(|v|\le ${nt(V, 2)}\) of the catenoid, slit along one meridian (violet edges) and bent through the angle \(\theta\). Its axis lies left to right.${flat ? ' The grid squares keep their size and shape; only the places move.' : ' The painted squares keep their size and shape and every steel pin, a unit normal, keeps its direction; only the places move. Drag the gold point over the surface. At that point the short bars mark the principal directions.'}`,
        tx`カテノイドの帯 \(|v|\le ${nt(V, 2)}\) を 1 本の母線に沿って切り（紫の縁）、角 \(\theta\) だけ曲げたものです。軸は左右に置いています。${flat ? '格子の正方形の大きさと形は変わらず、動くのは位置だけです。' : '塗った正方形の大きさと形は変わらず、単位法線を表す鋼のピンも向きを変えません。動くのは位置だけです。金色の点は曲面上でドラッグできます。その点の短い棒は主方向を示します。'}`));
      L.setText(st.cap2, T(tx`The neck \(v=0\) peeled off and laid flat: a straight ribbon of length \(2\pi\) with 24 marks. \(\theta\) is its slope. It runs \(2\pi\cos\theta\) round the axis and climbs \(2\pi\sin\theta\) along it. Drag its end.`,
        tx`首の線 \(v=0\) をはがして平らに置いた図で、24 の目盛りのある長さ \(2\pi\) のまっすぐなリボンです。\(\theta\) はその傾きです。軸のまわりに \(2\pi\cos\theta\) 進み、軸に沿って \(2\pi\sin\theta\) 上ります。端をドラッグしてください。`));
      L.setText(st.cap3, T(tx`Normal curvature at the gold point in the direction at angle \(\varphi\) from the painted \(u\)-line. Bending slides the curve sideways by \(\theta/2\) and changes nothing else: its height is \(\sqrt{-K}\) and its mean is \(H=0\).`,
        tx`金色の点での法曲率を、塗られた \(u\) 線から角 \(\varphi\) の方向ごとに示します。曲げると曲線は \(\theta/2\) だけ横にずれるだけで、ほかは変わりません。高さは \(\sqrt{-K}\)、平均は \(H=0\) です。`));

      const drawNeck = () => {
        st.g2.replaceChildren(); const th = st.th, R = TAU, E = [R * Math.cos(th), R * Math.sin(th)];
        const f = L.fig(st.g2, { x: [-8.3, 8.3], y: [-1.5, 7.6], equal: true, axes: false, grid: false, maxH: 300 });
        f.line(L.sample(0, PI, 120, (a) => [R * Math.cos(a), R * Math.sin(a)]), { c: 'muted', w: 1.2, dash: '4 4' });
        f.seg([-R * 1.04, 0], [R * 1.04, 0], { c: 'muted', w: 1 });
        f.seg([0, 0], [E[0], 0], { c: 'c1', w: 2.6 }); f.seg([E[0], 0], E, { c: 'c3', w: 2.6 });
        f.seg([0, 0], E, { c: 'hl', w: 5 });
        const nn = [-Math.sin(th), Math.cos(th)]; for (let i = 1; i < 24; i++) { const q = [(E[0] * i) / 24, (E[1] * i) / 24], l = i % 6 ? 0.11 : 0.2; f.seg([q[0] - l * nn[0], q[1] - l * nn[1]], [q[0] + l * nn[0], q[1] + l * nn[1]], { c: 'plate', w: 1.3 }); }
        f.text(R, 0, T('catenoid', 'カテノイド'), { anchor: 'end', dx: 14, dy: 20, small: true, c: 'muted', layer: 'main' });
        f.text(-R, 0, T('mirror catenoid', '鏡像のカテノイド'), { anchor: 'start', dx: -14, dy: 20, small: true, c: 'muted', layer: 'main' });
        f.text(0, R, T('helicoid', 'ヘリコイド'), { anchor: 'middle', dy: -12, small: true, c: 'muted', layer: 'main' });
        if (Math.abs(E[0]) > 2.2) f.text(E[0] * 0.5, 0, tx`\(2\pi\cos\theta\)`, { anchor: 'middle', dy: 20, small: true, c: 'c1', layer: 'main' });
        if (E[1] > 1.7) f.text(E[0], E[1] * 0.45, tx`\(2\pi\sin\theta\)`, { anchor: E[0] >= 0 ? 'start' : 'end', dx: E[0] >= 0 ? 9 : -9, dy: 4, small: true, c: 'c3', layer: 'main' });
        f.handle(E[0], E[1], { c: 'hl', r: 8, bounds: [-7, 7, 0, 7], label: T('end of the neck ribbon: the angle theta', '首のリボンの端：角 theta'), onDrag: (x, y) => ctx.set('theta', Math.round(deg(Math.atan2(Math.max(0, y), x)))) });
      };
      const drawCurv = () => {
        st.g3.replaceChildren(); const th = st.th, k = 1 / Math.cosh(v0) ** 2, pm = ((PI - th) / 2) % PI, pn = (PI - th / 2) % PI, dg = (a) => ((deg(a) % 180) + 180) % 180;
        const f = L.fig(st.g3, { x: [0, 180], y: [-1.18, 1.18], aspect: 0.56, maxH: 300, xlabel: tx`\(\varphi\) (°)`, ylabel: tx`\(\kappa_n(\varphi)\)`, ticksX: [0, 45, 90, 135, 180].map((x) => [x, String(x)]) });
        f.hline(k, { c: 'muted', w: 1 }); f.hline(-k, { c: 'muted', w: 1 });
        f.line(L.sample(0, 180, 180, (a) => [a, kappaN(0, v0, rad(a))]), { c: 'muted', w: 1.4, dash: '5 4' });
        f.line(L.sample(0, 180, 180, (a) => [a, kappaN(th, v0, rad(a))]), { c: 'c1', w: 2.6 });
        f.dot(dg(pm), k, { c: 'pos', r: 6, layer: 'main' }); f.dot(dg(pn), -k, { c: 'neg', r: 6, layer: 'main' });
        for (const s of [PI / 4, (3 * PI) / 4]) f.dot(dg(s - th / 2), 0, { c: 'ink', r: 4.5, hollow: true, layer: 'main' });
        f.text(178, k, tx`\(+\sqrt{-K}\)`, { anchor: 'end', dy: -7, small: true, c: 'muted', layer: 'main' }); f.text(178, -k, tx`\(-\sqrt{-K}\)`, { anchor: 'end', dy: 17, small: true, c: 'muted', layer: 'main' });
      };
      const read = () => {
        const th = st.th, ch = Math.cosh(v0), a = CELL / 2, side = measured(th, [u0 - a, v0], [u0 + a, v0], 200);
        ctx.readout([
          { k: T(tx`metric \(E=G=\cosh^2v\)`, tx`計量 \(E=G=\cosh^2v\)`), v: `\\(${nt(ch * ch, 4)}\\)` },
          { k: T('side of a painted square there, measured on the bent surface', 'その場所の塗った正方形の一辺（曲げた曲面上で測定）'), v: `\\(${nt(side, 4)}\\)`, tone: 'good' },
          { k: T(tx`Gaussian curvature \(K=-1/\cosh^4v\)`, tx`ガウス曲率 \(K=-1/\cosh^4v\)`), v: `\\(${nt(-1 / ch ** 4, 4)}\\)`, tone: 'key' },
          { k: T('mean curvature', '平均曲率'), v: tx`\(H=0\)`, tone: 'good' },
          { k: T('radius of the neck', '首の半径'), v: `\\(|\\cos\\theta|=${nt(Math.abs(Math.cos(th)), 3)}\\)` },
          { k: T('its climb along the axis', '軸に沿った上り'), v: `\\(2\\pi\\sin\\theta=${nt(TAU * Math.sin(th), 3)}\\)` },
        ], T(tx`The principal directions have turned by \(\theta/2=${nt(deg(th) / 2, 1)}^\circ\) against the painted grid. At \(\theta=90^\circ\) the grid lines are the directions of zero normal curvature, and half of them have become straight lines.`,
          tx`主方向は塗られた格子に対して \(\theta/2=${nt(deg(th) / 2, 1)}^\circ\) だけ回りました。\(\theta=90^\circ\) では格子線が法曲率 0 の方向になり、その半分はまっすぐな線になっています。`));
      };
      const X = (u, w) => lay(assoc(st.th, u, w));
      const apply = () => {
        const S = st.S3; if (!S || st.flat) return;
        const { V, u0, v0, n } = st.cur, th = st.th, NN = (u, w) => lay(assocN(u, w));
        if (st.texN !== n) {
          const f = { 2: 0.92, 3: 0.95, 4: 1, 5: 1.2, 6: 1.48 }[n]; if (st.texN || n !== 4) S.look(mul(CAM1, f * (S.canvas.clientWidth < 560 ? 1.18 : 1)), [0, 0, 0], true);
          S._floorZ = -Math.cosh(V) - 0.14; st.texN = n; st.film.children.forEach((m, i) => { m.material.map = st.tex(n, i); m.material.needsUpdate = true; }); }
        st.film.update((a, b) => X(-PI + TAU * a, -V + 2 * V * b), (a, b) => NN(-PI + TAU * a, -V + 2 * V * b));
        const ring = (w) => L.sample(-PI, PI, 120, (u) => X(u, w)), mer = (u) => L.sample(-V, V, 40, (w) => X(u, w));
        st.rim[0].update(ring(-V)); st.rim[1].update(ring(V)); st.slit[0].update(mer(-PI)); st.slit[1].update(mer(PI));
        st.neck.update(L.sample(-PI, PI, 120, (u) => add(X(u, 0), mul(NN(u, 0), 0.004))));
        st.pins.forEach((p, i) => { const u = -PI + (TAU * (Math.floor(i / 2) + 0.25 + 0.5 * (i % 2))) / 6, w = (i % 2 ? 0.625 : -0.625) * V; p.set(X(u, w), mul(NN(u, w), 0.46)); });
        const P = X(u0, v0), N = NN(u0, v0), ch = Math.cosh(v0), eu = mul(lay(assocU(th, u0, v0)), 1 / ch), ev = mul(lay(assocV(th, u0, v0)), 1 / ch), dir = (a) => add(mul(eu, Math.cos(a)), mul(ev, Math.sin(a)));
        const O = P, bar = (m, a) => { const d = mul(dir(a), 0.36); m.update([sub(O, d), add(O, d)]); };
        bar(st.bars[0], (PI - th) / 2); bar(st.bars[1], -th / 2);
        st.nrm.set(O, mul(N, 0.72)); st.lbN.set(add(O, mul(N, 0.8))); st.hdl.at(O); S.invalidate();
      };
      const drawFlat = () => { st.v3.replaceChildren(); const { V, u0, v0, n } = st.cur, f = L.fig(st.v3, { x: [-3.7, 3.7], y: [-2.3, 2.3], equal: true, axes: false, grid: false, maxH: 420 }); wire2d(f, X, [-PI, PI], [-V, V], 24, 2 * n, 'c1'); f.line(L.sample(-PI, PI, 120, (u) => flatPt(X(u, 0))), { c: 'hl', w: 3 }); for (const u of [-PI, PI]) f.line(L.sample(-V, V, 30, (w) => flatPt(X(u, w))), { c: 'c4', w: 2.6 }); const p = flatPt(X(u0, v0)); f.dot(p[0], p[1], { c: 'hl', r: 6, layer: 'main' }); };
      drawNeck(); drawCurv(); read();

      st.anim?.stop(); st.ah.replaceChildren(); let from = st.th;
      st.anim = L.animator(st.ah, (dt, t, lab) => {
        if (dt > 0 || t > 0) { const s = Math.min(1, t / 7); st.th = PI * 0.5 * (1 - Math.cos(PI * s)); ctx.set('theta', Math.round(deg(st.th)), true); drawNeck(); drawCurv(); read(); if (st.flat) drawFlat(); else apply(); }
        lab.textContent = `θ = ${Math.round(deg(st.th))}°`; return t < 7; void from;
      }, { autoplay: false, once: true, duration: 7, playLabel: T('Bend it', '曲げる') });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'hl', label: T(tx`the neck \(v=0\), and the chosen point`, tx`首 \(v=0\) と選んだ点`) }, { c: 'c4', label: T('the slit', '切り口') }, { c: 'pos', label: T('direction of greatest normal curvature', '法曲率が最大の方向') }, { c: 'neg', label: T('direction of least normal curvature', '法曲率が最小の方向') }, { c: 'muted', dash: true, label: T(tx`curve for \(\theta=0\)`, tx`\(\theta=0\) の曲線`) }]);

      L.view3d(ctx, v, {
        host: st.v3, aspect: ctx.host.clientWidth < 560 ? 0.72 : 0.54, maxH: 560, camera: ctx.host.clientWidth < 560 ? mul(CAM1, 1.18) : CAM1, target: [0, 0, 0], fov: 30,
        label: T('A strip of minimal surface bending from a catenoid to a helicoid. Drag to rotate; drag the gold point to move it.', 'カテノイドからヘリコイドへ曲がる極小曲面の帯。ドラッグで回転し、金色の点を動かせます。'),
        init(S) {
          st.flat = false; st.S3 = S; st.texN = 0; S.backdrop();
          const cache = {};
          st.tex = (m, i) => (cache[m + ',' + i] ||= painted(S, 1536, 2 * m * 64, (g, w, h) => {
            const c = i ? 'c2' : 'c1', A = mixc(S, IVORY, c, 0.13).getStyle(), B = mixc(S, IVORY, c, 0.62).getStyle();
            for (let a = 0; a < 24; a++) for (let b = 0; b < 2 * m; b++) { g.fillStyle = (a + b) % 2 ? A : B; g.fillRect(a * 64, b * 64, 64, 64); }
          }));
          st.film = sheet(S, 144, 48, null, null, { iridescence: 0.35 });
          st.rim = [0, 1].map(() => S.tube([[0, 0, 0], [0, 0, 0.01]], { c: '#8f969e', r: 0.034, metal: 0.95, rough: 0.28, segments: 200, radial: 14 }));
          st.slit = [0, 1].map(() => S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'c4', r: 0.022, segments: 60 }));
          st.neck = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'hl', r: 0.022, segments: 200 });
          st.pins = Array.from({ length: 12 }, () => S.arrow([0, 0, 0], [0, 0, 1], { c: STEEL, r: 0.011, metal: 0.9, rough: 0.25, head: 0.1 }));
          st.bars = ['pos', 'neg'].map((c) => S.tube([[0, 0, 0], [0, 0, 0.01]], { c, r: 0.03, segments: 4 }));
          st.nrm = S.arrow([0, 0, 0], [0, 0, 1], { c: 'hl', r: 0.02, head: 0.15 });
          st.lbN = S.label(tx`\(N\)`, [0, 0, 0], { math: true });
          st.hdl = S.handle([0, 0, 0], { c: 'hl', r: 0.075, facing: true, onDrag: (q) => {
            const { V, u0, v0 } = st.cur, [u, w] = pick(S, q, X, [-PI, PI], [-V, V], [u0, v0]), a = Math.round(deg(u) / 5) * 5, b = Math.round((w / V) * 20) / 20;
            ctx.set('u', a, true); ctx.set('v', b); return X(rad(a), b * V);
          } });
          st.hdl.castShadow = false;
          { const t = st.th; st.th = PI / 2; apply(); S.fitStage?.(); st.th = t; apply(); }   // lay the floor for the widest member of the family
        },
        update() { apply(); },
        fallback() { st.flat = true; setTimeout(drawFlat, 0); },
      });
      if (st.flat) drawFlat();
    },
  };

  /* ================= 2. the Weierstrass representation (3D) ================= */
  const turn = (p) => [p[0], -p[1], -p[2]];   // half a turn about x: the side whose normal is N(0) faces up
  const RVIEW = [1.98, 1.66, 1.06, 3.75], SPH = { c: [2.55, -0.35, -0.42], r: 0.92 };
  D['ms-weierstrass'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, k = clamp(Math.round(v.kind), 0, 3), K = KINDS[k], r = k === 1 ? Math.min(1.6, v.r) : v.r, [ra, rb] = K.lim(r), nn = K.order;
      frame3(ctx);
      // the marked point, kept inside the disc or annulus
      const pr = clamp(v.p, 0, 1), al = rad(v.a), zr = k === 3 ? ra * (rb / ra) ** pr : rb * pr, z = [zr * Math.cos(al), zr * Math.sin(al)];
      const pt = (s, a) => { const q = k === 3 ? ra * (rb / ra) ** s : rb * s; return [q * Math.cos(a), q * Math.sin(a)]; };
      const Y = (w) => turn(K.X(w)); let ext = 0, zlo = 0, zhi = 0;
      for (let i = 0; i < 72; i++) for (const s of k === 3 ? [0, 1] : [1]) { const q = Y(pt(s, (TAU * i) / 72)); ext = Math.max(ext, Math.hypot(q[0] - (k === 3 ? 1 : 0), q[1])); zlo = Math.min(zlo, q[2]); zhi = Math.max(zhi, q[2]); }
      const sc = Math.min(1.85 / ext, 3.3 / (zhi - zlo)), off = [-1.05 - (k === 3 ? sc : 0), 0, (-sc * (zlo + zhi)) / 2];
      const pos = (w) => add(mul(Y(w), sc), off), N3 = (w) => turn(weierN(k, w));
      st.cur = { k, K, r, ra, rb, z, pr, al, sc, pt, pos, N3 };
      const flat = st.flat || isFlat(), nm = [['Enneper’s surface', 'エネパー曲面'], ['the Enneper surface of order 2', '2 次のエネパー曲面'], ['Scherk’s surface', 'シェルク曲面'], ['the catenoid', 'カテノイド']][k];
      L.setText(st.cap1, T(`${nm[0][0].toUpperCase() + nm[0].slice(1)}, with the pattern of the disc below carried onto it${flat ? '.' : tx`, and at the right the unit sphere of its normals. The same small squares appear on all three: every map here keeps angles. The gold arrows are the normal \(N\) at the gold point, once on the surface and once on the sphere. Drag the gold point.`} ${T(`The surface is scaled to fit.`, '')}`,
        `${nm[1]}に、下の円板の模様を写したものです。${flat ? '' : tx`右は法線の単位球面です。同じ小さな正方形が 3 か所に現れます。ここでの写像はすべて角を保ちます。金色の矢印は金色の点での法線 \(N\) で、曲面の上と球面の上に描いています。金色の点はドラッグできます。`}曲面は収まるように縮尺しています。`));
      L.setText(st.cap2, k === 3
        ? T(tx`The domain, here an annulus \(1/R\le|z|\le R\) with \(R=r^2\), because \(f\,dz=dz/z^2\) has a pole at 0. Drag the gold point \(z\), or the dark handle to change \(r\).`, tx`定義域です。\(f\,dz=dz/z^2\) が 0 に極をもつので、\(R=r^2\) として円環 \(1/R\le|z|\le R\) を使います。金色の点 \(z\) と、\(r\) を変える濃い色のつまみをドラッグできます。`)
        : T(tx`The disc \(|z|\le r\) in the complex plane, ruled into squares by rays and circles. Drag the gold point \(z\), or the dark handle on the rim to change \(r\).${k === 2 ? tx` Scherk’s disc stops at \(r=0.97\): four spots on \(|z|=1\) go to infinity.` : ''}`,
          tx`複素平面の円板 \(|z|\le r\) を、半直線と円で正方形に区切っています。金色の点 \(z\) と、\(r\) を変える縁の濃い色のつまみをドラッグできます。${k === 2 ? tx`シェルク曲面では \(|z|=1\) 上の 4 点が無限遠に行くので、円板は \(r=0.97\) で止めています。` : ''}`));
      L.setText(st.cap3, T(tx`Area of the part of the unit sphere that the normals cover, against \(r\). Below \(2\pi\), half the sphere, the soap film is stable (Barbosa and do Carmo).${k < 2 ? tx` Past \(r=1\) the film is no longer a minimum of area, and at \(r=${k ? tx`\sqrt2` : tx`\sqrt3`}\) its rim first meets itself.` : k === 3 ? tx` The theorem is a guarantee, not a limit: this film lasts until \(r=1.82\).` : ' Scherk’s surface never gets that far.'}`,
        tx`法線が単位球面を覆う部分の面積を \(r\) に対して示します。半球の面積 \(2\pi\) より小さければ石けん膜は安定です（バルボーザとド・カルモ）。${k < 2 ? tx`\(r=1\) を越えると膜は面積の極小でなくなり、\(r=${k ? tx`\sqrt2` : tx`\sqrt3`}\) で縁が初めて自分自身に触れます。` : k === 3 ? tx`この定理は保証であって限界ではありません。この膜は \(r=1.82\) まで安定です。` : 'シェルク曲面はそこに達しません。'}`));

      const COL = L.colours(), wheel = [COL.c1, COL.c4, COL.c2, COL.c3], mx = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
      const hue = (a) => { const s = (((a / TAU) % 1) + 1) % 1 * 4, i = Math.floor(s), t = s - i; return mx(wheel[i % 4], wheel[(i + 1) % 4], t * t * (3 - 2 * t)); };
      const IV = [244, 239, 228], pattern = (a, l, l1) => { const i = Math.floor(a / CELL + 1e-9), j = Math.floor((l1 - l) / CELL - 1e-9), base = hue(a); return mx(IV, base, j > 13 ? 0.42 : (i + j) & 1 ? 0.2 : 0.72); };
      const l1 = Math.log(rb);
      const drawDisc = () => {
        st.g2.replaceChildren(); const B = RVIEW[k], f = L.fig(st.g2, { x: [-B, B], y: [-B, B], equal: true, axes: false, grid: false, maxH: 450 });
        f.raster((x, y) => { const q = Math.hypot(x, y); if (q > rb || q < ra) return COL.plate; return pattern((Math.atan2(y, x) + TAU) % TAU, Math.log(Math.max(q, 1e-6)), l1); }, { res: 2 });
        const circ = (q, o) => f.line(L.sample(0, TAU, 160, (a) => [q * Math.cos(a), q * Math.sin(a)]), o);
        circ(rb, { c: 'ink', w: 2.6 }); if (ra > 0) circ(ra, { c: 'ink', w: 2.6 });
        circ(zr, { c: 'void', w: 1.5 }); f.seg([ra * Math.cos(al), ra * Math.sin(al)], [rb * Math.cos(al), rb * Math.sin(al)], { c: 'void', w: 1.5 });
        if (k < 3 && B > 1.1) { circ(1, { c: rb > 1 ? 'void' : 'muted', w: 1.3, dash: '5 4' }); }
        const ha = -PI / 4; f.handle(rb * Math.cos(ha), rb * Math.sin(ha), { c: 'ink', r: 7, label: T('radius r of the disc', '円板の半径 r'), onDrag: (x, y) => { const q = Math.hypot(x, y); ctx.set('r', k === 3 ? Math.sqrt(Math.max(1, q)) : q); } });
        f.handle(z[0], z[1], { c: 'hl', r: 8, label: T('the point z', '点 z'), onDrag: (x, y) => { const q = clamp(Math.hypot(x, y), Math.max(ra, 1e-9), rb); ctx.set('p', k === 3 ? Math.log(q / ra) / Math.log(rb / ra) : q / rb, true); ctx.set('a', ((deg(Math.atan2(y, x)) % 360) + 360) % 360); } });
      };
      const drawArea = () => {
        st.g3.replaceChildren(); const hi = [2, 1.7, 1.03, 2][k], lo = k === 3 ? 1.05 : 0.3;
        const f = L.fig(st.g3, { x: [k === 3 ? 1 : 0, hi], y: [0, 4], aspect: 0.8, maxH: 400, xlabel: tx`\(r\)`, ylabel: T(tx`area / \(\pi\)`, tx`面積 / \(\pi\)`) });
        const A = (q) => K.image(q) / PI;
        if (Number.isFinite(K.stable)) f.rect(K.stable, 0, hi - K.stable, 4, { c: 'c2', fo: 0.1, nostroke: true, layer: 'under' });
        f.hline(2, { c: 'c3', w: 1.8, dash: '6 4' }); f.text(k === 3 ? hi : 0, 2, T(tx`half the sphere, \(2\pi\)`, tx`半球 \(2\pi\)`), { anchor: k === 3 ? 'end' : 'start', dx: k === 3 ? -4 : 8, dy: k === 3 ? 17 : -8, small: true, c: 'c3', layer: 'main' });
        f.line(L.sample(k === 3 ? 1.01 : 0.001, k === 2 ? 0.97 : hi, 160, (q) => [q, A(q)]), { c: 'c1', w: 2.6 });
        if (Number.isFinite(K.stable)) f.text(hi, 0.22, T('unstable', '不安定'), { anchor: 'end', dx: -5, dy: 0, small: true, c: 'c2', layer: 'main' });
        if (Number.isFinite(K.touch)) { f.vline(K.touch, { c: 'c4', w: 1.5 }); f.text(K.touch, 4, T('rim meets itself', '縁が触れる'), { anchor: 'end', dx: -6, dy: 16, small: true, c: 'c4', layer: 'main' }); }
        const q = k === 2 ? Math.min(r, 0.97) : Math.max(lo, r); f.vline(q, { c: 'hl', w: 1.4, dash: '3 3' }); f.dot(q, A(q), { c: 'hl', r: 6.5, layer: 'main' });
      };
      drawDisc(); drawArea();
      const Kz = weierK(k, z), stretch = weierStretch(k, z), Nz = weierN(k, z), stable = r <= K.stable, emb = r < K.touch;
      const sig = (x) => (Math.abs(x) >= 100 ? Math.round(x).toString() : nt(x, 3));
      ctx.readout([
        { k: T('data', 'データ'), v: [tx`\(f=2,\ g=z\)`, tx`\(f=2,\ g=z^2\)`, tx`\(f=\dfrac{4}{1-z^4},\ g=z\)`, tx`\(f=\dfrac1{z^2},\ g=z\)`][k] },
        { k: T(tx`stretch \(\tfrac12|f|(1+|g|^2)\) at \(z\)`, tx`\(z\) での伸び \(\tfrac12|f|(1+|g|^2)\)`), v: `\\(${sig(stretch)}\\)` },
        { k: T(tx`curvature \(K\) at \(z\)`, tx`\(z\) での曲率 \(K\)`), v: `\\(${sig(Kz)}\\)`, tone: 'key' },
        { k: T(tx`total curvature \(\int|K|\,dA\)`, tx`全曲率 \(\int|K|\,dA\)`), v: `\\(${nt((nn * K.image(r)) / PI, 3)}\\,\\pi\\)` },
        { k: T('as a soap film', '石けん膜として'), v: stable ? T('stable', '安定') : T('unstable', '不安定'), tone: stable ? 'good' : 'warn' },
        { k: T('self-crossing', '自己交差'), v: emb ? T('none', 'なし') : T('yes', 'あり'), tone: emb ? 'good' : 'warn' },
      ], k === 0
        ? (r <= 1 ? T(tx`For \(r\le1\) this is the only minimal disc that its rim bounds (Ruchert, 1981).`, tx`\(r\le1\) では、この縁が張る円板型の極小曲面はこれだけです（ルヘルト、1981 年）。`) : r < Math.sqrt(3) ? T(tx`For \(1<r<\sqrt3\) the same wire bounds exactly three minimal discs: this one, now unstable, and two stable films of smaller area (Beeson, 2015).`, tx`\(1<r<\sqrt3\) では、同じ針金がちょうど 3 つの円板型極小曲面を張ります。不安定になったこの曲面と、面積のより小さい 2 つの安定な膜です（ビーソン、2015 年）。`) : T(tx`Past \(r=\sqrt3\) the rim is a knotless wire no longer: it has met itself at \(z=\pm i\,r\).`, tx`\(r=\sqrt3\) を越えると縁は単純な閉曲線でなくなります。\(z=\pm i\,r\) の像どうしが最初に出会います。`))
        : k === 1 ? T(tx`Three hills and three valleys: near the center the height is \(\tfrac23\operatorname{Re}z^3\). The normals run round the sphere twice, so \(\int|K|\,dA\) is twice the covered area.`, tx`山と谷が 3 つずつあります。中心の近くで高さは \(\tfrac23\operatorname{Re}z^3\) です。法線は球面を 2 周するので、\(\int|K|\,dA\) は覆う面積の 2 倍です。`)
          : k === 2 ? T(tx`In coordinates this is \(e^{x_3}\cos x_1=\cos x_2\): one film over a square of side \(\pi\), rising without bound over two opposite sides and falling over the other two.`, tx`座標で書くと \(e^{x_3}\cos x_1=\cos x_2\) です。一辺 \(\pi\) の正方形の上の 1 枚の膜で、向かい合う 2 辺の上で限りなく上がり、残りの 2 辺の上で限りなく下がります。`)
            : T(tx`With \(z=e^{v+iu}\) this is the catenoid of experiment 1, and multiplying \(f\) by \(e^{i\theta}\) bends it toward the helicoid.`, tx`\(z=e^{v+iu}\) とおくと実験 1 のカテノイドになり、\(f\) に \(e^{i\theta}\) を掛けるとヘリコイドへ向かって曲がります。`));
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'hl', kind: 'dot', label: T(tx`the point \(z\), its image and its normal`, tx`点 \(z\) とその像と法線`) }, { c: 'ink', label: T('the ray and the circle through it; the rim', '点を通る半直線と円、および縁') }, ...(k < 2 ? [{ c: 'ink', dash: true, label: T(tx`the circle \(|z|=1\)`, tx`円 \(|z|=1\)`) }] : [])]);

      const apply = () => {
        const S = st.S3; if (!S || st.flat) return; const c = st.cur;
        const key = `${c.k},${c.ra.toFixed(3)},${c.rb.toFixed(3)}`;
        if (st.key !== key) {
          st.key = key; const nW = 1536, nH = 768, ann = c.k === 3;
          const t = S.THREE && painted(S, nW, nH, (g, w, h) => {
            const im = g.createImageData(w, h), d = im.data, L1 = Math.log(c.rb);
            for (let j = 0; j < h; j++) { const s = 1 - (j + 0.5) / h, q = ann ? c.ra * (c.rb / c.ra) ** s : c.rb * s, l = Math.log(q); for (let i = 0; i < w; i++) { const p = pattern(TAU * (1 - (i + 0.5) / w), l, L1), m = 4 * (j * w + i); d[m] = p[0]; d[m + 1] = p[1]; d[m + 2] = p[2]; d[m + 3] = 255; } }
            g.putImageData(im, 0, 0);
          });
          st.film.children.concat(st.cap.children).forEach((m) => { if (m.material.map && m.material.map !== t) m.material.map.dispose?.(); m.material.map = t; m.material.needsUpdate = true; });
          // (a, s) runs against the angle and out along the radius, so the front face is the one the normal N points out of
          st.film.update((a, s) => c.pos(c.pt(s, TAU * (1 - a))), (a, s) => c.N3(c.pt(Math.max(s, 1e-6), TAU * (1 - a))));
          // the Gauss map of a minimal surface reverses orientation, so the painted cap runs with the angle
          const o = c.K.order, ang = (a) => (TAU * a) / o; st.cap.spanU(1, 1 - 1 / o);
          st.cap.update((a, s) => add(SPH.c, mul(c.N3(c.pt(s, ang(a))), SPH.r * 1.004)), (a, s) => c.N3(c.pt(s, ang(a))));
          st.rim.forEach((m, i) => { m.visible = false; if (i === 0 || ann) m.update(L.sample(0, TAU, 180, (a) => c.pos(c.pt(i ? 0 : 1, a))).slice(0, -1)); });
          st.rimS.forEach((m, i) => { m.visible = false; if (i === 0 || ann) m.update(L.sample(0, TAU, 120, (a) => add(SPH.c, mul(c.N3(c.pt(i ? 0 : 1, a)), SPH.r * 1.004))).slice(0, -1)); });
        }
        const lift = (w, e) => add(c.pos(w), mul(c.N3(w), e)), onS = (w, e = 1.008) => add(SPH.c, mul(c.N3(w), SPH.r * e));
        st.ray.update([0.012, -0.012].flatMap((e) => { const P = L.sample(0, 1, 60, (s) => lift(c.pt(s, c.al), e)); return P.slice(1).map((q, i) => [P[i], q]); }));
        st.cir.update([0.012, -0.012].flatMap((e) => { const P = L.sample(0, TAU, 160, (a) => lift(c.pt(c.pr, a), e)); return P.slice(1).map((q, i) => [P[i], q]); }));
        { const P = L.sample(0, 1, 60, (s) => onS(c.pt(s, c.al))), Q = L.sample(0, TAU, 120, (a) => onS(c.pt(c.pr, a))); st.onS.update(P.slice(1).map((q, i) => [P[i], q]).concat(Q.slice(1).map((q, i) => [Q[i], q]))); }
        const P = c.pos(c.z), N = c.N3(c.z); st.nA.set(P, mul(N, 0.85)); st.nB.set(onS(c.z, 1), mul(N, 0.62)); st.dotS.at(onS(c.z)); st.lbA.set(add(P, mul(N, 0.92))); st.lbB.set(add(onS(c.z, 1), mul(N, 0.68))); st.hdl.at(P); S.invalidate();
      };
      const drawFlat = () => { st.v3.replaceChildren(); const f = L.fig(st.v3, { x: [-2.6, 2.6], y: [-1.7, 1.7], equal: true, axes: false, grid: false, maxH: 420 }), Xf = (a, s) => sub(pos(pt(s, a)), [-1.05, 0, 0]); wire2d(f, Xf, [0, TAU], [k === 3 ? 0 : 0.02, 1], 24, 10, 'c1'); const p = flatPt(sub(pos(z), [-1.05, 0, 0])); f.dot(p[0], p[1], { c: 'hl', r: 6, layer: 'main' }); };

      L.view3d(ctx, v, {
        host: st.v3, aspect: ctx.host.clientWidth < 560 ? 0.78 : 0.55, maxH: 560, camera: ctx.host.clientWidth < 560 ? [0.55, -7.9, 7.6] : [0.5, -6.3, 6.1], target: [0.25, 0, -0.05], fov: 30,
        label: T('A minimal surface painted with the pattern of a disc, beside the sphere of its normals. Drag to rotate; drag the gold point.', '円板の模様を写した極小曲面と、その法線の球面。ドラッグで回転し、金色の点を動かせます。'),
        init(S) {
          st.flat = false; st.S3 = S; st.key = '';
          st.film = sheet(S, 192, 88, null, null); st.cap = sheet(S, 144, 64, null, null, { rough: 0.42, coat: 0.4 });
          S.sphere(SPH.c, SPH.r, { c: '#e6e1d6', rough: 0.55, coat: 0.25 });
          st.rim = [0, 1].map(() => S.tube([[0, 0, 0], [0, 0, 0.01], [0, 0.01, 0]], { c: '#8f969e', r: 0.032, metal: 0.95, rough: 0.28, closed: true, segments: 360, radial: 12 }));
          st.rimS = [0, 1].map(() => S.tube([[0, 0, 0], [0, 0, 0.01], [0, 0.01, 0]], { c: '#8f969e', r: 0.016, metal: 0.95, rough: 0.28, closed: true, segments: 240, radial: 10 }));
          st.ray = S.lines([], { c: '#1b1917', opacity: 0.95, w: 2 }); st.cir = S.lines([], { c: '#1b1917', opacity: 0.95, w: 2 }); st.onS = S.lines([], { c: '#1b1917', opacity: 0.95, w: 1.7 });
          const eq = L.sample(0, TAU, 120, (a) => add(SPH.c, [SPH.r * 1.012 * Math.cos(a), SPH.r * 1.012 * Math.sin(a), 0])); S.lines(eq.slice(1).map((q, i) => [eq[i], q]), { c: 'c3', opacity: 0.95, w: 2.2 });
          st.nA = S.arrow([0, 0, 0], [0, 0, 1], { c: 'hl', r: 0.024, head: 0.17 }); st.nB = S.arrow([0, 0, 0], [0, 0, 1], { c: 'hl', r: 0.024, head: 0.17 });
          st.dotS = S.sphere([0, 0, 0], 0.055, { c: 'hl' });
          st.lbA = S.label(tx`\(N\)`, [0, 0, 0], { math: true }); st.lbB = S.label(tx`\(N\)`, [0, 0, 0], { math: true });
          S.label(T('sphere of normals', '法線の球面'), add(SPH.c, [0, 0.5, SPH.r + 0.42]), { small: true, align: 'middle', c: 'muted' });
          st.hdl = S.handle([0, 0, 0], { c: 'hl', r: 0.08, facing: true, onDrag: (q) => {
            const c = st.cur, [a, s] = pick(S, q, (a2, s2) => c.pos(c.pt(s2, a2)), [0, TAU], [0, 1], [c.al, c.pr]);
            ctx.set('p', s, true); ctx.set('a', deg(a)); return c.pos(c.pt(Math.round(s * 100) / 100, rad(Math.round(deg(a)))));
          } });
          st.hdl.castShadow = false; apply(); S.fitStage?.();
        },
        update() { apply(); },
        fallback() { st.flat = true; setTimeout(drawFlat, 0); },
      });
      if (st.flat) drawFlat();
    },
  };

  /* ================= 3. the periodic surfaces P, D, G (3D) ================= */
  // convex pieces of the labyrinth rods as lists of polygons, vertices [x, y, z, nx, ny, nz]; cut by half-spaces with flat caps
  function cutConvex(polys, m, s) {
    let any = false, all = true;
    for (const P of polys) for (const p of P) { if (m[0] * p[0] + m[1] * p[1] + m[2] * p[2] > s) any = true; else all = false; }
    if (!any) return polys; if (all) return [];
    const out = [], rim = [];
    for (const P of polys) {
      const Q = []; for (let i = 0; i < P.length; i++) {
        const a = P[i], b = P[(i + 1) % P.length], da = dot(m, a) - s, db = dot(m, b) - s;
        if (da <= 0) Q.push(a);
        if (da <= 0 !== db <= 0) { const t = da / (da - db), q = a.map((x, j) => x + (b[j] - x) * t); Q.push(q); rim.push(q); }
      }
      if (Q.length > 2) out.push(Q);
    }
    if (rim.length > 2) {
      const c = mul(rim.reduce((x, p) => add(x, p), [0, 0, 0]), 1 / rim.length), e1 = unit(cross(m, Math.abs(m[0]) < 0.8 ? [1, 0, 0] : [0, 1, 0])), e2 = cross(m, e1);
      out.push(rim.map((p) => { const d = sub(p, c); return [Math.atan2(dot(d, e2), dot(d, e1)), p]; }).sort((x, y) => x[0] - y[0]).map(([, p]) => [p[0], p[1], p[2], ...m]));
    }
    return out;
  }
  function rodPieces(k, sign, cells, r, rn) {
    const { nodes, edges } = network(k, sign, cells), S = cells * TAU, near = (p, e) => p.every((x) => x > -e && x < S + e), out = [], AX = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    const box = (polys) => { for (const a of AX) { polys = cutConvex(polys, a, S); if (polys.length) polys = cutConvex(polys, mul(a, -1), 0); if (!polys.length) break; } if (polys.length) out.push(polys); };
    for (const c of nodes) {
      if (!near(c, rn)) continue; const P = [], n = 16, m = 10, at = (i, j) => { const t = (PI * j) / m, a = (TAU * i) / n, d = [Math.sin(t) * Math.cos(a), Math.sin(t) * Math.sin(a), Math.cos(t)]; return [...add(c, mul(d, rn)), ...d]; };
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) P.push(j === 0 ? [at(i, 0), at(i, 1), at(i + 1, 1)] : j === m - 1 ? [at(i, j), at(i, m), at(i + 1, j)] : [at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j)]);
      box(P);
    }
    for (const [a, b] of edges) {
      const A = nodes[a], B = nodes[b]; if (![0, 1, 2].every((i) => Math.max(A[i], B[i]) > -r && Math.min(A[i], B[i]) < S + r)) continue;
      const d = unit(sub(B, A)), e1 = unit(cross(d, Math.abs(d[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0])), e2 = cross(d, e1), n = 14, P = [], cap = [];
      const at = (c, i) => { const t = (TAU * i) / n, q = add(mul(e1, Math.cos(t)), mul(e2, Math.sin(t))); return [...add(c, mul(q, r)), ...q]; };
      for (let i = 0; i < n; i++) { P.push([at(A, i), at(A, i + 1), at(B, i + 1), at(B, i)]); cap.push(i); }
      P.push(cap.map((i) => at(B, i)), cap.map((i) => at(A, n - i))); box(P);
    }
    return out;
  }
  const soupOf = (pieces, f) => { const P = [], N = []; for (const polys of pieces) for (const Q of polys) for (let i = 1; i + 1 < Q.length; i++) for (const q of [Q[0], Q[i], Q[i + 1]]) { const p = f(q); P.push(p[0], p[1], p[2]); N.push(q[3], q[4], q[5]); } return [new Float32Array(P), new Float32Array(N)]; };
  const WALL = 0.105, ROD = 0.17, KNOT = 0.3, SIDE = 3;
  const PNAMES = [['Schwarz P', 'シュワルツ P 曲面'], ['Schwarz D', 'シュワルツ D 曲面'], ['gyroid', 'ジャイロイド']];
  D['ms-gyroid'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, k = clamp(Math.round(v.surf), 0, 2), dir = clamp(Math.round(v.dir), 0, 2), cells = clamp(Math.round(v.cells * 2) / 2, 1, 2), show = clamp(Math.round(v.show), 0, 2);
      frame3(ctx); const S0 = cells * TAU, PL = plane(dir, S0), cut = clamp(v.cut, 0, 1), s = PL.lo + (PL.hi - PL.lo) * cut;
      const mk = `${k},${cells}`; st.meshes ||= {}; st.rods ||= {}; st.shares ||= {};
      const mesh = (st.meshes[mk] ||= tpmsMesh(k, cells, k === 1 ? 26 : 24)), area = (st.area ||= {})[mk] ??= meshArea(mesh) / (4 * PI * PI * cells ** 3);
      const share = (st.shares[`${mk},${dir}`] ||= L.sample(0.02, 0.98, 48, (c) => [c, sliceShare(k, dir, cells, PL.lo + (PL.hi - PL.lo) * c, 44)]));
      const here = cut > 0.004 && cut < 0.996 ? sliceShare(k, dir, cells, s, 120) : NaN;
      st.cur = { k, dir, cells, show, S0, PL, cut, s, mesh, mk };
      const flat = st.flat || isFlat(), dn = [['a face of the cube', '立方体の面'], [tx`the direction \((1,-1,0)\)`, tx`方向 \((1,-1,0)\)`], [tx`the cube diagonal \((1,-1,1)\)`, tx`立方体の対角線 \((1,-1,1)\)`]][dir];
      L.setText(st.cap1, flat
        ? T(tx`The ${PNAMES[k][0]} surface cut by a plane, with the wall that lies on the surface drawn pale.`, tx`${PNAMES[k][1]}を平面で切った図です。曲面に沿う壁を淡い色で描いています。`)
        : T(tx`A cube of the ${PNAMES[k][0]} surface, ${nt(cells, cells % 1 ? 1 : 0)} periods on a side. The surface has no thickness; the wall drawn round it is \(${nt((2 * WALL * 100) / TAU, 1)}\%\) of a period thick, painted blue on one side and orange on the other. The rods run along the centers of the two tunnel systems. Drag the gold handle to slide the cut.`,
          tx`${PNAMES[k][1]}の立方体で、一辺は ${nt(cells, cells % 1 ? 1 : 0)} 周期です。曲面そのものに厚みはありませんが、周期の \(${nt((2 * WALL * 100) / TAU, 1)}\%\) の厚さの壁として描き、片側を青、反対側をオレンジに塗っています。棒は 2 つのトンネル網の中心を通ります。金色のつまみをドラッグすると切断面が動きます。`));
      L.setText(st.cap2, T(tx`The cut itself, perpendicular to ${dn[0]}. Every blue region belongs to one connected tunnel system and every orange region to the other; dots are the rods passing through.`,
        tx`切り口そのもので、${dn[1]}に垂直です。青い領域はすべてひとつながりの同じトンネル網に、オレンジの領域はすべてもう一方の網に属します。点は断面を横切る棒です。`));
      L.setText(st.cap3, T(tx`Blue share of the section as the plane moves through the cube. A single slice may favor one side, but each tunnel system holds exactly half the volume. Drag the gold point.`,
        tx`平面が立方体の中を動くときの、断面に占める青の割合です。個々の断面はどちらかに偏ることがありますが、体積では 2 つのトンネル網がちょうど半分ずつを占めます。金色の点をドラッグできます。`));

      const C = L.colours(), mx = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], IV = [244, 239, 228];
      const drawSection = (host, maxH) => {
        host.replaceChildren(); const { m, e1, e2 } = PL, ctr = [S0 / 2, S0 / 2, S0 / 2], c0 = [dot(ctr, e1), dot(ctr, e2)]; let hx = 0, hy = 0;
        for (let c = 0; c < 8; c++) { const p = [(c & 1) * S0, ((c >> 1) & 1) * S0, (c >> 2) * S0]; hx = Math.max(hx, Math.abs(dot(p, e1) - c0[0])); hy = Math.max(hy, Math.abs(dot(p, e2) - c0[1])); }
        const f = L.fig(host, { x: [-hx * 1.03, hx * 1.03], y: [-hy * 1.03, hy * 1.03], equal: true, axes: false, grid: false, maxH }), o = [0, 0, 0, 0], E = 1e-9;
        const A = mx(IV, C.c1, 0.5), B = mx(IV, C.c2, 0.5), W = mx(IV, C.ink, 0.0), base = mul(m, s);
        f.raster((x, y) => {
          const a = x + c0[0], b = y + c0[1], px = base[0] + e1[0] * a + e2[0] * b, py = base[1] + e1[1] * a + e2[1] * b, pz = base[2] + e1[2] * a + e2[2] * b;
          if (px < -E || py < -E || pz < -E || px > S0 + E || py > S0 + E || pz > S0 + E) return C.plate;
          field(k, px, py, pz, o); const d = o[0] / Math.hypot(o[1], o[2], o[3]); return Math.abs(d) < WALL ? W : d > 0 ? A : B;
        }, { res: 3 });
        const P = sectionPolygon(dir, S0, s).map((p) => [dot(p, e1) - c0[0], dot(p, e2) - c0[1]]); if (P.length > 2) f.poly(P, { c: 'ink', w: 1.6, fill: false, fo: 0 });
        for (const [sg, col] of [[1, 'c1'], [-1, 'c2']]) { const G = network(k, sg, cells); for (const [a, b] of G.edges) { const p = G.nodes[a], q = G.nodes[b], da = dot(m, p) - s, db = dot(m, q) - s; if (da * db > 0 || da === db) continue; const w = add(p, mul(sub(q, p), da / (da - db))); if (w.some((x) => x < 0 || x > S0)) continue; f.dot(dot(w, e1) - c0[0], dot(w, e2) - c0[1], { c: col, r: 3.6, layer: 'main' }); } }
        return f;
      };
      const drawShare = () => {
        st.g3.replaceChildren(); const f = L.fig(st.g3, { x: [0, 1], y: [0, 1], aspect: 0.8, maxH: 400, xlabel: T('position of the cut', '切断面の位置'), ylabel: T('blue share', '青の割合') });
        f.area(share, { c: 'c1', fo: 0.14 }); f.hline(0.5, { c: 'muted', w: 1.4, dash: '5 4' }); f.line(share, { c: 'c1', w: 2.6 });
        const y = Number.isFinite(here) ? here : cut < 0.5 ? share[0][1] : share[share.length - 1][1]; f.vline(cut, { c: 'hl', w: 1.4, dash: '3 3' });
        f.handle(cut, y, { c: 'hl', r: 8, axis: 'x', label: T('position of the cutting plane', '切断面の位置'), onDrag: (x) => ctx.set('cut', x) });
      };
      drawSection(st.g2, 440); drawShare();
      const mean = share.reduce((a, p) => a + p[1], 0) / share.length; void mean;
      ctx.readout([
        { k: T(tx`area per cubic cell, measured on the mesh`, tx`立方体セルあたりの面積（メッシュで測定）`), v: `\\(${nt(area, 3)}\\,a^2\\)` },
        { k: T('exact value', '厳密な値'), v: [tx`\(\dfrac{3K(\frac14)}{K(\frac34)}\,a^2=2.3451\,a^2\)`, tx`\(\dfrac{3K(\frac34)}{K(\frac14)}\,a^2=3.8378\,a^2\)`, tx`\(3.0914\,a^2\)`][k], tone: 'key' },
        { k: T('Euler characteristic per cubic cell', '立方体セルあたりのオイラー標数'), v: `\\(\\chi=${[-4, -16, -8][k]}\\)` },
        { k: T('tunnels meeting at each junction', '分岐点に集まるトンネルの数'), v: `\\(${NB[k].deg}\\)` },
        { k: T('blue share of this section', 'この断面での青の割合'), v: Number.isFinite(here) ? `\\(${nt(here, 3)}\\)` : T('no cut', '切断なし') },
      ], [T(tx`Each tunnel system of P is a cubic lattice of pipes with six at every junction; the two systems are copies of each other shifted by half a body diagonal.`, tx`P のトンネル網はどちらも、分岐点ごとに 6 本が集まる立方格子の配管です。2 つの網は、立方体の対角線の半分だけずれた同じ形です。`),
        T(tx`The rods of D follow the bonds of two interlocking diamond crystals, four at every junction. One cubic cell of edge \(a\) holds eight copies of the smallest repeating cube of the uncolored surface.`, tx`D の棒は、互いにかみ合った 2 つのダイヤモンド結晶の結合をたどり、分岐点ごとに 4 本が集まります。辺 \(a\) の立方体セルには、色を区別しない曲面の最小の立方体が 8 個入っています。`),
        T(tx`The gyroid contains no straight line and no mirror plane. Three tunnels meet at every junction, and the two systems are mirror images: one winds to the left, the other to the right.`, tx`ジャイロイドは直線も鏡映面も含みません。分岐点ごとに 3 本のトンネルが集まり、2 つの網は互いに鏡像で、一方は左巻き、他方は右巻きです。`)][k]);
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', kind: 'fill', label: T('one tunnel system', '一方のトンネル網') }, { c: 'c2', kind: 'fill', label: T('the other', 'もう一方') }, { c: 'hl', kind: 'dot', label: T('the cutting plane', '切断面') }]);

      const apply = () => {
        const S = st.S3; if (!S || st.flat) return; const c = st.cur, q = SIDE / c.S0, W3 = (p) => [(p[0] - c.S0 / 2) * q, (p[1] - c.S0 / 2) * q, (p[2] - c.S0 / 2) * q];
        const key = [c.mk, c.dir, c.cut.toFixed(4), c.show].join();
        if (st.key !== key) {
          st.key = key; const out = (A) => { const P = new Float32Array(A.length); for (let i = 0; i < A.length; i++) P[i] = (A[i] - c.S0 / 2) * q; return P; };
          if (c.show !== 2) { const w = cutWall(c.mesh, c.k, c.PL.m, c.cut > 0.996 ? 1e6 : c.s, WALL); st.sA.set(out(w.A), new Float32Array(w.An)); st.sB.set(out(w.B), new Float32Array(w.Bn)); st.sR.set(out(w.R), new Float32Array(w.Rn)); }
          else for (const m of [st.sA, st.sB, st.sR]) m.set(new Float32Array(0), new Float32Array(0));
          [1, -1].forEach((sg, i) => {
            const m = st.rod[i]; if (c.show === 0) { m.set(new Float32Array(0), new Float32Array(0)); return; }
            const pc = (st.rods[c.mk + sg] ||= rodPieces(c.k, sg, c.cells, ROD, KNOT)), cutp = c.cut > 0.996 ? pc : pc.map((P) => cutConvex(P, c.PL.m, c.s)).filter((P) => P.length);
            const [P, N] = soupOf(cutp, (p) => W3(p)); m.set(P, N);
          });
        }
        const P = sectionPolygon(c.dir, c.S0, c.s).map(W3); st.out.visible = P.length > 2; if (P.length > 2) st.out.update(P.concat([P[0]]));
        const hand = handleAt(c); st.hdl.at(W3(hand)); S.invalidate();
      };
      // the handle sits on the outline of the section, on the corner or edge nearest the reader
      const handleAt = (c) => { const P = sectionPolygon(c.dir, c.S0, clamp(c.s, c.PL.lo + 1e-3, c.PL.hi - 1e-3)), w = [0.62, -0.72, 0.3]; if (!P.length) return mul([1, 1, 1], c.S0 / 2); let b = P[0]; for (const p of P) if (dot(p, w) > dot(b, w) + 1e-9) b = p; return b; };
      const drawFlat = () => { drawSection(st.v3, 460); };
      L.view3d(ctx, v, {
        host: st.v3, aspect: ctx.host.clientWidth < 560 ? 0.98 : 0.68, maxH: 620, camera: [4.9, -6.3, 4.0], target: [0, 0, -0.08], fov: 32,
        label: T('A cube of a triply periodic minimal surface cut by a movable plane. Drag to rotate; drag the gold handle to move the cut.', '三重周期極小曲面の立方体と、動かせる切断面。ドラッグで回転し、金色のつまみで切断面を動かせます。'),
        init(S) {
          st.flat = false; st.S3 = S; st.key = '';
          st.sA = soup(S, mixc(S, IVORY, 'c1', 0.5), { side: S.THREE.FrontSide, rough: 0.42, coat: 0.45 }); st.sB = soup(S, mixc(S, IVORY, 'c2', 0.5), { side: S.THREE.FrontSide, rough: 0.42, coat: 0.45 });
          st.sR = soup(S, IVORY, { side: S.THREE.FrontSide, rough: 0.55, coat: 0.2 });
          st.rod = ['c1', 'c2'].map((c) => soup(S, c, { rough: 0.28, coat: 0.8 }));
          const E = []; for (let a = 0; a < 3; a++) for (let c = 0; c < 4; c++) { const p = [0, 0, 0]; p[(a + 1) % 3] = c & 1 ? 1 : -1; p[(a + 2) % 3] = c >> 1 ? 1 : -1; const A = p.slice(), B = p.slice(); A[a] = -1; B[a] = 1; E.push([mul(A, SIDE / 2), mul(B, SIDE / 2)]); }
          S.lines(E, { c: 'muted', opacity: 0.55, w: 1.2 });
          st.out = S.polyline([[0, 0, 0], [0, 0, 1]], { c: 'hl', opacity: 1, w: 3 });
          st.hdl = S.handle([0, 0, 0], { c: 'hl', r: 0.085, facing: true, onDrag: (p) => {
            const c = st.cur, u = [p.x, p.y, p.z].map((x) => (x * c.S0) / SIDE + c.S0 / 2), f = clamp((dot(c.PL.m, u) - c.PL.lo) / (c.PL.hi - c.PL.lo), 0.05, 1);
            ctx.set('cut', f); const c2 = st.cur; return mul(sub(handleAt(c2), [c2.S0 / 2, c2.S0 / 2, c2.S0 / 2]), SIDE / c2.S0);
          } });
          st.hdl.castShadow = false; apply(); S.fitStage?.();
        },
        update() { apply(); },
        fallback() { st.flat = true; setTimeout(drawFlat, 0); },
      });
      if (st.flat) drawFlat();
    },
  };
})();
