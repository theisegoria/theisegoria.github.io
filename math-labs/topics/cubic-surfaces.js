'use strict';
(() => {
  const L = window.Lab, T = L.T, clamp = L.clamp, tx = String.raw;
  const D = (window.LabDefs = window.LabDefs || {});
  const PI = Math.PI, TAU = 2 * PI, rad = (d) => (d * PI) / 180, deg = (r) => (r * 180) / PI;
  const nt = (x, d = 3) => (Math.abs(x) < 0.5 * 10 ** -d ? (0).toFixed(d) : x.toFixed(d));

  /* ---------------- vectors ---------------- */
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = (a) => Math.hypot(a[0], a[1], a[2]);
  const unit = (a) => mul(a, 1 / (norm(a) || 1));
  const det3 = (a, b, c) => dot(cross(a, b), c);
  function solve(A, bs) {   // Gaussian elimination with pivoting, several right-hand sides
    const n = A.length, M = A.map((r, i) => [...r, ...bs.map((b) => b[i])]), m = M[0].length;
    for (let i = 0; i < n; i++) { let p = i; for (let j = i + 1; j < n; j++) if (Math.abs(M[j][i]) > Math.abs(M[p][i])) p = j; [M[i], M[p]] = [M[p], M[i]]; const d = M[i][i] || 1e-300; for (let j = i + 1; j < n; j++) { const f = M[j][i] / d; if (f) for (let k = i; k < m; k++) M[j][k] -= f * M[i][k]; } }
    return bs.map((_, q) => { const x = Array(n).fill(0); for (let i = n - 1; i >= 0; i--) { let s = M[i][n + q]; for (let k = i + 1; k < n; k++) s -= M[i][k] * x[k]; x[i] = s / (M[i][i] || 1e-300); } return x; });
  }

  /* ================= 1. three skew rods and a fourth =================
   * The rods are rulings of the hyperboloid x^2 + y^2 = a^2 + m z^2, m = (R^2 - a^2)/h^2, which passes through two rings of
   * radius R at the heights +-h. The lines that meet all three rods are the rulings of the other family. */
  const RING = { R: 1.55, h: 1.5 };
  const slope = (a) => Math.sqrt(RING.R ** 2 - a * a) / RING.h;   // u = m z along a ruling
  const ruling = (a, fam, phi) => { const m = slope(a); return (z) => [a * Math.cos(phi) - fam * m * z * Math.sin(phi), a * Math.sin(phi) + fam * m * z * Math.cos(phi), z]; };
  const quadric = (a, p) => p[0] ** 2 + p[1] ** 2 - a * a - slope(a) ** 2 * p[2] ** 2;
  const RODS = [rad(20), rad(140), rad(260)];
  function fourth(a, top, bot) {   // the rod through (top, h) and (bot, -h): the quadric along it is A z^2 + B z + C
    const { h } = RING, d = [(top[0] - bot[0]) / (2 * h), (top[1] - bot[1]) / (2 * h)], c = [(top[0] + bot[0]) / 2, (top[1] + bot[1]) / 2], m2 = slope(a) ** 2;
    const A = d[0] ** 2 + d[1] ** 2 - m2, B = 2 * (c[0] * d[0] + c[1] * d[1]), C = c[0] ** 2 + c[1] ** 2 - a * a, disc = B * B - 4 * A * C, at = (z) => [c[0] + d[0] * z, c[1] + d[1] * z, z];
    let zs = []; if (Math.abs(A) < 1e-9) { if (Math.abs(B) > 1e-9) zs = [-C / B]; } else if (disc >= 0) { const s = Math.sqrt(disc), q = -0.5 * (B + (B >= 0 ? s : -s)); zs = [q / A, Math.abs(q) > 1e-12 ? C / q : 0].sort((x, y) => x - y); }
    return { A, B, C, disc, at, zs, hits: zs.map((z) => { const p = at(z), m = slope(a), phi = Math.atan2(p[1], p[0]) + Math.atan2(m * z, a); return { z, p, phi, line: ruling(a, -1, phi) }; }) };
  }
  // where the transversal with angle phi meets the rod with angle psi: rulings of opposite families
  const meet = (a, phi, psi) => { const m = slope(a), t = Math.tan((phi - psi) / 2); return t / m * a; };

  /* ================= 2 and 3. cubic surfaces from six points =================
   * The cubics through six points of the plane form a 4-dimensional space; a basis of it maps the plane onto a cubic surface.
   * For the center and the corners of a regular pentagon the basis below gives Clebsch's surface x0^3 + ... + x4^3 = 0,
   * x0 + ... + x4 = 0, in the affine chart in which its 27 lines are all at finite distance. */
  const mono2 = (x, y, w) => [x * x * x, x * x * y, x * y * y, y * y * y, x * x * w, x * y * w, y * y * w, x * w * w, y * w * w, w * w * w];
  const PENTA = [[0, 0], ...[0, 1, 2, 3, 4].map((k) => [Math.cos((TAU * k) / 5 + PI / 2), Math.sin((TAU * k) / 5 + PI / 2)])];
  const FIVE = (() => {   // x_j as cubics in (x, y, w), for the pentagon with a corner on the x-axis, then turned by 90 degrees
    const P1r = [1, 0, 1, 0, 0, 0, 0, -1, 0, 0], P1i = [0, 1, 0, 1, 0, 0, 0, 0, -1, 0], P2r = [-1, 0, 3, 0, 1, 0, -1, 0, 0, 0], P2i = [0, 3, 0, -1, 0, 2, 0, 0, 0, 0];
    return [0, 1, 2, 3, 4].map((j) => { const a = rad(-72 * j - 18), b = rad(54 - 144 * j); return P1r.map((_, i) => Math.cos(a) * P1r[i] - Math.sin(a) * P1i[i] + Math.cos(b) * P2r[i] - Math.sin(b) * P2i[i]); });
  })();
  const E3 = [unit([1, -1, 0]), unit([1, 1, -2]), unit([1, 1, 1])];
  const chart = (X) => {   // homogeneous x0..x4 to homogeneous (p, l); the axis (1,1,1) of the usual equation points up
    const s = X[0] + X[1] + X[2], l = s + (X[3] - X[4]) / 3, S = l - (8 / 9) * s, p = [0, 1, 2].map((i) => S / 3 - (X[i] - s / 3) / 4.5); return [dot(p, E3[0]), dot(p, E3[1]), dot(p, E3[2]), l];
  };
  const BASIS = (() => { const cols = Array.from({ length: 10 }, (_, i) => chart(FIVE.map((r) => r[i]))); return [0, 1, 2, 3].map((k) => cols.map((c) => c[k])); })();
  const spin = (p) => [p[1], -p[0]];   // from the drawn plane (corner on top) to the plane of the basis
  function forms(pts) {   // the basis carried to the cubics through the given points, by orthogonal projection
    const A = pts.map((p) => mono2(...spin(p), 1)), G = A.map((r) => A.map((s) => r.reduce((q, x, i) => q + x * s[i], 0)));
    const rhs = BASIS.map((b) => A.map((r) => r.reduce((q, x, i) => q + x * b[i], 0))), c = solve(G, rhs);
    return BASIS.map((b, k) => b.map((x, i) => x - A.reduce((q, r, j) => q + r[i] * c[k][j], 0)));
  }
  const image = (F, p, w = 1) => { const m = mono2(...spin(p), w); return F.map((f) => f.reduce((q, x, i) => q + x * m[i], 0)); };
  const EXP = []; for (let i = 0; i <= 3; i++) for (let j = 0; i + j <= 3; j++) for (let k = 0; i + j + k <= 3; k++) EXP.push([i, j, k, 3 - i - j - k]);
  const mono3 = (y) => EXP.map((e) => y[0] ** e[0] * y[1] ** e[1] * y[2] ** e[2] * y[3] ** e[3]);
  function cubicOf(F) {   // the cubic form that vanishes on the image: the null vector of a 20 x 20 matrix, by inverse iteration
    const N = EXP.map(() => Array(20).fill(0));
    for (let i = 0; i < 90; i++) { const a = i * 2.399963, q = 0.25 + 1.6 * Math.sqrt((i + 0.5) / 90), y = image(F, [q * Math.cos(a), q * Math.sin(a)]), l = Math.hypot(...y) || 1, m = mono3(y.map((v) => v / l)); for (let r = 0; r < 20; r++) for (let c = 0; c < 20; c++) N[r][c] += m[r] * m[c]; }
    const A = N.map((r, i) => r.map((v, j) => v + (i === j ? 1e-13 : 0))); let v = EXP.map((_, i) => 1 + 0.1 * Math.sin(i * 7.3));
    for (let k = 0; k < 4; k++) { v = solve(A, [v])[0]; const l = Math.hypot(...v); v = v.map((x) => x / l); }
    const o = evalG(v, [0, 0, -3]); return o < 0 ? v.map((x) => -x) : v;
  }
  // value and gradient of the cubic at an affine point
  function gradG(G, x, y, z, out = [0, 0, 0, 0]) {
    let F = 0, a = 0, b = 0, c = 0; const X = [1, x, x * x, x * x * x], Y = [1, y, y * y, y * y * y], Z = [1, z, z * z, z * z * z];
    for (let i = 0; i < 20; i++) { const g = G[i], e = EXP[i], p = e[0], q = e[1], r = e[2]; F += g * X[p] * Y[q] * Z[r]; if (p) a += g * p * X[p - 1] * Y[q] * Z[r]; if (q) b += g * q * X[p] * Y[q - 1] * Z[r]; if (r) c += g * r * X[p] * Y[q] * Z[r - 1]; }
    out[0] = F; out[1] = a; out[2] = b; out[3] = c; return out;
  }
  const evalG = (G, p) => gradG(G, p[0], p[1], p[2])[0];
  /* the 27 lines: E_i, the tangent directions at p_i; F_ij, the line p_i p_j; G_j, the conic through the five points other than p_j */
  const NAMES = [], KIND = []; for (let i = 0; i < 6; i++) { NAMES.push(`E_${i + 1}`); KIND.push([0, i, i]); } for (let i = 0; i < 6; i++) { NAMES.push(`G_${i + 1}`); KIND.push([1, i, i]); } for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) { NAMES.push(`F_{${i + 1}${j + 1}}`); KIND.push([2, i, j]); }
  const incident = (a, b) => {   // the rule of the pattern
    if (a === b) return false; const [s, i, j] = KIND[a], [t, k, l] = KIND[b]; if (s === t) return s === 2 && i !== k && i !== l && j !== k && j !== l;
    if (s !== 2 && t !== 2) return i !== k; const [u, p, q] = s === 2 ? [k, i, j] : [i, k, l]; return u === p || u === q;
  };
  const cof = (pts) => {   // conic through five points: coefficients on x^2, xy, y^2, x, y, 1 as 5 x 5 minors
    const R = pts.map(([x, y]) => [x * x, x * y, y * y, x, y, 1]), out = [];
    for (let c = 0; c < 6; c++) { const M = R.map((r) => r.filter((_, i) => i !== c)); let d = c % 2 ? -1 : 1; for (let i = 0; i < 5; i++) { let p = i; for (let j = i + 1; j < 5; j++) if (Math.abs(M[j][i]) > Math.abs(M[p][i])) p = j; if (p !== i) { [M[i], M[p]] = [M[p], M[i]]; d = -d; } d *= M[i][i]; if (!M[i][i]) break; for (let j = i + 1; j < 5; j++) { const f = M[j][i] / M[i][i]; for (let k = i; k < 5; k++) M[j][k] -= f * M[i][k]; } } out.push(d); }
    const l = Math.hypot(...out) || 1; return out.map((x) => x / l);
  };
  const conicAt = (c, p) => c[0] * p[0] * p[0] + c[1] * p[0] * p[1] + c[2] * p[1] * p[1] + c[3] * p[0] + c[4] * p[1] + c[5];
  // second intersections of the conic with lines through one of its points: a rational parametrization, as homogeneous points
  function conicPoint(c, p0, ang) { const d = [Math.cos(ang), Math.sin(ang)], A = c[0] * d[0] ** 2 + c[1] * d[0] * d[1] + c[2] * d[1] ** 2, B = 2 * c[0] * p0[0] * d[0] + c[1] * (p0[0] * d[1] + p0[1] * d[0]) + 2 * c[2] * p0[1] * d[1] + c[3] * d[0] + c[4] * d[1]; return [A * p0[0] - B * d[0], A * p0[1] - B * d[1], A]; }
  function lines27(pts, F = forms(pts)) {
    const im = (q) => image(F, [q[0], q[1]], q[2] ?? 1), nz = (y) => { const l = Math.hypot(...y) || 1; return y.map((v) => v / l); }, out = [], e = 1e-4;
    const far = (cands) => { let best = null, bd = -1; const Y = cands.map(im).filter((y) => Math.hypot(...y) > 1e-6).map(nz); for (let i = 0; i < Y.length; i++) for (let j = i + 1; j < Y.length; j++) { const c = Math.abs(Y[i].reduce((s, v, k) => s + v * Y[j][k], 0)), d = 1 - c; if (d > bd) { bd = d; best = [Y[i], Y[j]]; } } return bd > 1e-9 ? { d: bd, y: best } : null; };
    for (const p of pts) { const d = [[1, 0], [0, 1]].map(([a, b]) => { const u = im([p[0] + e * a, p[1] + e * b]), v = im([p[0] - e * a, p[1] - e * b]); return nz(u.map((x, k) => x - v[k])); }); out.push(d); }
    for (let j = 0; j < 6; j++) { const five = pts.filter((_, i) => i !== j), c = cof(five); let b = null; for (const p of five) { const q = far([0.2, 0.7, 1.1, 1.7, 2.3, 2.9].map((a) => conicPoint(c, p, a))); if (q && (!b || q.d > 20 * b.d)) b = q; } out.push(b ? b.y : out[j]); }   // all six on one conic: G_j has merged with E_j
    for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) { const a = pts[i], b = pts[j]; const q = far([0.31, 0.68, -0.37, 1.42, 2.6].map((t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 1]));
      if (q) out.push(q.y); else { let k0 = -1, m = Infinity; pts.forEach((p, k) => { if (k === i || k === j) return; const v = Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])); if (v < m) { m = v; k0 = k; } }); out.push(out[k0]); } }   // a third point on the line: F_ij has merged with E_k
    return out;
  }
  // Pluecker coordinates of the line through two homogeneous points, and the pairing that vanishes when two lines meet
  const pluck = ([a, b]) => { const q = []; for (const [i, j] of [[0, 1], [0, 2], [0, 3], [1, 2], [3, 1], [2, 3]]) q.push(a[i] * b[j] - a[j] * b[i]); const l = Math.hypot(...q) || 1; return q.map((x) => x / l); };
  const pair = (p, q) => p[0] * q[5] + p[5] * q[0] + p[1] * q[4] + p[4] * q[1] + p[2] * q[3] + p[3] * q[2];
  const same = (p, q) => 1 - Math.abs(p.reduce((s, x, i) => s + x * q[i], 0));
  // affine form of a line: a point and a unit direction, or null when it lies at infinity
  function affine([a, b]) { const la = a[3], lb = b[3]; const m = Math.hypot(la, lb); if (m < 1e-9) return null; const p = a.map((x, i) => (x * la + b[i] * lb) / m), q = a.map((x, i) => (x * lb - b[i] * la) / m); return { p: [p[0] / p[3], p[1] / p[3], p[2] / p[3]], d: unit([q[0], q[1], q[2]]) }; }
  function chord(li, c, R) { if (!li) return null; const w = sub(li.p, c), b = dot(w, li.d), q = b * b - dot(w, w) + R * R; if (q <= 0) return null; const s = Math.sqrt(q); return [add(li.p, mul(li.d, -b - s)), add(li.p, mul(li.d, -b + s))]; }
  function surfaceOf(pts, H = null) { let F = forms(pts); if (H) F = H.map((h) => F[0].map((_, i) => h.reduce((q, x, k) => q + x * F[k][i], 0))); const G = cubicOf(F), hl = lines27(pts, F); return { pts, F, G, hl, lines: hl.map(affine), P: hl.map(pluck) }; }
  const CLEBSCH = surfaceOf(PENTA);
  /* A change of projective coordinates that puts the cone point of a nodal cubic at the point (0, 0, c) and stands its cone
     upright: near the node the cubic is w Q + C with Q = x^2 + y^2 - z^2, and w is chosen so that C has no multiple of Q in it. */
  function stand(pts, conic, c, size) {
    const S = surfaceOf(pts), hom = (y) => mono3(y).reduce((q, m, i) => q + m * S.G[i], 0), five = pts.slice(0, 5); let nd = null, bl = -1;
    const cc = cof(conic); for (const a of [0.2, 0.9, 1.6, 2.3, 2.9]) { const q = conicPoint(cc, five[0], a), y = image(S.F, [q[0] / q[2], q[1] / q[2]]), l = Math.hypot(...y); if (l > bl) { bl = l; nd = y; } }   // the whole conic goes to the node
    const n = nd.map((v) => v / Math.hypot(...nd)), E = []; for (let k = 0; k < 4 && E.length < 3; k++) { let v = [0, 0, 0, 0]; v[k] = 1; for (const u of [n, ...E]) { const t = v.reduce((q, x, i) => q + x * u[i], 0); v = v.map((x, i) => x - t * u[i]); } const l = Math.hypot(...v); if (l > 0.3) E.push(v.map((x) => x / l)); }
    const at = (x, w) => hom([0, 1, 2, 3].map((i) => x[0] * E[0][i] + x[1] * E[1][i] + x[2] * E[2][i] + w * n[i])), Qf = (x) => (at(x, 1) - at(x, -1)) / 2, Cf = (x) => (at(x, 1) + at(x, -1)) / 2;
    const e = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], B = e.map((a, i) => e.map((b, j) => (i === j ? Qf(a) : (Qf(add(a, b)) - Qf(a) - Qf(b)) / 2)));
    let A = B.map((q) => q.slice()), V = e.map((q) => q.slice()); for (let it = 0; it < 40; it++) for (const [p, q] of [[0, 1], [0, 2], [1, 2]]) { if (Math.abs(A[p][q]) < 1e-15) continue; const t = 0.5 * Math.atan2(2 * A[p][q], A[p][p] - A[q][q]), cs = Math.cos(t), sn = Math.sin(t), rot = (Z) => Z.map((w) => { const z = w.slice(); z[p] = cs * w[p] + sn * w[q]; z[q] = -sn * w[p] + cs * w[q]; return z; }), tr = (Z) => Z[0].map((_, i) => Z.map((w) => w[i])); A = tr(rot(tr(rot(A)))); V = rot(V); }
    const la = [0, 1, 2].map((i) => A[i][i]), pos = la.filter((x) => x > 0).length, sg = pos === 1 ? -1 : 1, odd = la.findIndex((x) => sg * x < 0), ord = [...[0, 1, 2].filter((i) => i !== odd), odd];
    const D3 = ord.map((i) => V.map((w) => w[i] / Math.sqrt(Math.abs(la[i])))), X = (x) => add(add(mul(D3[0], x[0]), mul(D3[1], x[1])), mul(D3[2], x[2])), P = []; for (let i = 0; i < 60; i++) { const z = 1 - (2 * i + 1) / 60, a = 2.399963 * i, q = Math.sqrt(1 - z * z); P.push([q * Math.cos(a), q * Math.sin(a), z]); }
    const N = [0, 1, 2].map(() => [0, 0, 0]), rh = [0, 0, 0], q0 = (x) => x[0] ** 2 + x[1] ** 2 - x[2] ** 2; for (const x of P) { const C = sg * Cf(X(x)), Qx = q0(x); for (let i = 0; i < 3; i++) { rh[i] += C * x[i] * Qx; for (let j = 0; j < 3; j++) N[i][j] += x[i] * x[j] * Qx * Qx; } }
    const l = solve(N, [rh])[0]; let rms = 0; for (const x of P) rms += (sg * Cf(X(x)) - dot(l, x) * q0(x)) ** 2 / 60; const k = Math.sqrt(rms) * size;
    // rows: y -> (x1, x2, x3, w') with w' = (w + l.x) scaled, then the node moved up to c
    const cols = [0, 1, 2].map((i) => [0, 1, 2, 3].map((j) => D3[i][0] * E[0][j] + D3[i][1] * E[1][j] + D3[i][2] * E[2][j])).concat([n]), T4 = [0, 1, 2, 3].map((j) => cols.map((q) => q[j])), inv = solve(T4, [0, 1, 2, 3].map((j) => [0, 1, 2, 3].map((i) => (i === j ? 1 : 0)))), row = (i) => inv.map((q) => q[i]);
    const w = row(3).map((v, j) => (v + l[0] * row(0)[j] + l[1] * row(1)[j] + l[2] * row(2)[j]) / k); return [row(0), row(1), row(2).map((v, j) => v + c * w[j]), w];
  }

  /* ----- the sculpture: a wall of thickness 2w about G = 0, cut out by the ball |p - c| < R ----- */
  const TET = [[0, 1, 3, 7], [0, 1, 5, 7], [0, 2, 3, 7], [0, 2, 6, 7], [0, 4, 5, 7], [0, 4, 6, 7]];
  function sculpture(G, c, R, n, w) {
    const h = (2.04 * R) / n, m = n + 1, o = c.map((x) => x - 1.02 * R + 0.00137 * R), val = new Float64Array(m ** 3), g = [0, 0, 0, 0], Rm = R + 1.8 * h;
    for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) for (let l = 0; l < m; l++) { const p = [o[0] + i * h, o[1] + j * h, o[2] + l * h]; val[(i * m + j) * m + l] = norm(sub(p, c)) > Rm ? NaN : gradG(G, p[0], p[1], p[2], g)[0]; }
    const key = new Map(), pts = [], tri = [], M3 = m ** 3;
    const vert = (ia, ib) => {
      const k = ia < ib ? ia * M3 + ib : ib * M3 + ia, had = key.get(k); if (had !== undefined) return had;
      const P = (id) => [o[0] + Math.floor(id / (m * m)) * h, o[1] + (Math.floor(id / m) % m) * h, o[2] + (id % m) * h], a = P(ia), b = P(ib), t = val[ia] / (val[ia] - val[ib]); let q = add(a, mul(sub(b, a), t)); const q0 = q;
      for (let s = 0; s < 3; s++) { gradG(G, ...q, g); const l2 = g[1] ** 2 + g[2] ** 2 + g[3] ** 2; if (l2 < 1e-12) break; q = sub(q, mul([g[1], g[2], g[3]], g[0] / l2)); } if (norm(sub(q, q0)) > 0.6 * h) q = q0;
      gradG(G, ...q, g); pts.push({ p: q, n: unit([g[1], g[2], g[3]]), d: norm(sub(q, c)) - R }); key.set(k, pts.length - 1); return pts.length - 1;
    };
    const off = (id) => [Math.floor(id / (m * m)), Math.floor(id / m) % m, id % m];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let l = 0; l < n; l++) {
      const I = [], f = []; let pos = 0, bad = false; for (let q = 0; q < 8; q++) { const id = ((i + (q & 1)) * m + j + ((q >> 1) & 1)) * m + l + (q >> 2); I.push(id); const v = val[id]; f.push(v); if (v !== v) bad = true; if (v > 0) pos++; }
      if (bad || pos === 0 || pos === 8) continue;
      for (const t of TET) {
        const a = t.filter((q) => f[q] > 0), b = t.filter((q) => f[q] <= 0); if (!a.length || !b.length) continue; const O = (q) => off(I[q]), put = (x, y, z, fl) => { if (x !== y && y !== z && x !== z) fl ? tri.push(x, z, y) : tri.push(x, y, z); };
        if (a.length === 1 || b.length === 1) { const one = a.length === 1, p = one ? a[0] : b[0], q = one ? b : a, fl = det3(sub(O(q[0]), O(p)), sub(O(q[1]), O(p)), sub(O(q[2]), O(p))) > 0; put(vert(I[p], I[q[0]]), vert(I[p], I[q[1]]), vert(I[p], I[q[2]]), one ? fl : !fl); }
        else { const e = (x, y) => vert(I[x], I[y]), fl = det3(sub(O(b[1]), O(b[0])), sub(O(a[1]), O(a[0])), sub(O(b[0]), O(a[0]))) > 0, p = e(a[0], b[0]), q = e(a[0], b[1]), r = e(a[1], b[1]), s = e(a[1], b[0]); put(p, q, r, fl); put(p, r, s, fl); }
      }
    }
    const A = [], An = [], B = [], Bn = [], E = [], En = [];
    const wall = (q) => { if (q.o) return q; let v = q.n; if (q.cut) { const s = unit(sub(q.p, c)); v = sub(v, mul(s, dot(v, s))); v = mul(v, w / Math.max(0.12, dot(v, v))); } else v = mul(v, w); q.o = v; q.u = add(q.p, v); q.v = sub(q.p, v); return q; };
    const cutPt = (a, b) => { const t = a.d / (a.d - b.d); let p = add(a.p, mul(sub(b.p, a.p), t)); for (let s = 0; s < 3; s++) { gradG(G, ...p, g); const N = [g[1], g[2], g[3]], S = unit(sub(p, c)), T2 = sub(N, mul(S, dot(N, S))), l2 = dot(T2, T2); if (l2 > 1e-8 * dot(N, N)) { const st = mul(T2, g[0] / l2); if (norm(st) < 0.5 * h) p = sub(p, st); } p = add(c, mul(unit(sub(p, c)), R)); } gradG(G, ...p, g); return { p, n: unit([g[1], g[2], g[3]]), d: 0, cut: true }; };
    const memo = new Map(), cutM = (ia, ib) => { const k = Math.min(ia, ib) * 1e7 + Math.max(ia, ib); if (!memo.has(k)) memo.set(k, cutPt(pts[ia], pts[ib])); return memo.get(k); };
    const emit = (a, b, d) => {
      [a, b, d].forEach(wall); for (const q of [a, b, d]) { A.push(...q.u); An.push(...q.n); } for (const q of [a, d, b]) { B.push(...q.v); Bn.push(-q.n[0], -q.n[1], -q.n[2]); }
      for (const [x, y] of [[a, b], [b, d], [d, a]]) if (x.cut && y.cut) { const q = [y.u, x.u, x.v, y.v], s = [y, x, x, y].map((z) => unit(sub(z.p, c))); for (const i of [0, 1, 2, 0, 2, 3]) { E.push(...q[i]); En.push(...s[i]); } }
    };
    for (let i = 0; i < tri.length; i += 3) {
      const id = [tri[i], tri[i + 1], tri[i + 2]], t = id.map((k) => pts[k]), inn = t.filter((q) => q.d <= 0).length; if (inn === 3) emit(...t);
      else if (inn > 0) { const poly = []; for (let j = 0; j < 3; j++) { const a = t[j], b = t[(j + 1) % 3]; if (a.d <= 0) poly.push(a); if (a.d <= 0 !== b.d <= 0) poly.push(cutM(id[j], id[(j + 1) % 3])); } for (let j = 1; j + 1 < poly.length; j++) emit(poly[0], poly[j], poly[j + 1]); }
    }
    return { A, An, B, Bn, E, En };
  }

  /* ----- planes through a line: the rest of the section is a conic ----- */
  function pencil(S, i) {   // orthonormal frame (d, u, v) with u, v across the line; the plane at angle th is spanned by d and cos th u + sin th v
    const li = S.lines[i], d = li.d, u = unit(cross(d, Math.abs(d[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0])), v = cross(d, u); return { p: li.p, d, u, v, dir: (th) => add(mul(u, Math.cos(th)), mul(v, Math.sin(th))) };
  }
  // G(p + s d + t e) = t q(s, t): the six coefficients of q on s^2, st, t^2, s, t, 1, from exact differences of the cubic
  function residual(G, P, th) {
    const e = P.dir(th), f = (s, t) => evalG(G, add(P.p, add(mul(P.d, s), mul(e, t)))) / t, f1 = f(0, 1), fm = f(0, -1), c0 = (4 * (f(0, 0.5) + f(0, -0.5)) - (f1 + fm)) / 6;   // even part in t is c + a t^2
    const tt = (f1 + fm) / 2 - c0, t1 = (f1 - fm) / 2, g = (s, t) => f(s, t) - c0 - tt * t * t - t1 * t, gp = g(1, 1), gm = g(-1, 1), hp = g(1, -1), ss = (gp + gm) / 2, r = (gp - gm) / 2, st = (gp - hp) / 2;   // g = ss s^2 + st s t + sl s
    return [ss, st, tt, r - st, t1, c0];
  }
  const conicDet = (q) => { const l = Math.hypot(...q) || 1, [a, b, c, d, e, f] = q.map((x) => x / l); return a * (c * f - (e * e) / 4) - (b / 2) * ((b * f) / 2 - (e * d) / 4) + (d / 2) * ((b * e) / 4 - (c * d) / 2); };
  function fivePlanes(S, i) {   // the angles at which the conic falls apart, each with its two lines
    const P = pencil(S, i), out = []; for (let j = 0; j < 27; j++) if (incident(i, j)) { const li = S.lines[j]; let w = li ? sub(li.p, P.p) : [0, 0, 0]; w = sub(w, mul(P.d, dot(w, P.d))); let e = li ? sub(li.d, mul(P.d, dot(li.d, P.d))) : [0, 0, 0]; if (norm(e) < 1e-6) e = w; const a = ((Math.atan2(dot(e, P.v), dot(e, P.u)) % PI) + PI) % PI; out.push([a, j]); }
    out.sort((a, b) => a[0] - b[0]); const pr = []; for (const [a, j] of out) { const q = pr.find((z) => { const x = Math.abs(z.th - a); return Math.min(x, PI - x) < 2e-3; }); if (q) q.js.push(j); else pr.push({ th: a, js: [j] }); } return pr;
  }
  // points where three lines of the surface meet
  function eckardt(S) {   // the points at finite distance, and the number at infinity (three parallel lines)
    const out = []; let far = 0;
    for (let i = 0; i < 27; i++) for (let j = i + 1; j < 27; j++) if (incident(i, j)) for (let k = j + 1; k < 27; k++) if (incident(j, k) && incident(i, k)) {
      const a = S.lines[i], b = S.lines[j], c = S.lines[k]; if (!a || !b || !c) continue; const N = cross(a.d, b.d), l = dot(N, N); if (l < 1e-8) { if (norm(cross(a.d, c.d)) < 1e-4) far++; continue; }
      const p = add(a.p, mul(a.d, det3(sub(b.p, a.p), b.d, N) / l)), w = sub(p, c.p); if (norm(sub(w, mul(c.d, dot(w, c.d)))) < 1e-5) out.push(p);
    }
    out.far = far; return out;
  }
  const distinct = (S, tol = 2e-5) => { const keep = []; S.P.forEach((p) => { if (!keep.some((q) => same(p, q) < tol)) keep.push(p); }); return keep.length; };

  const M = { RING, RODS, slope, ruling, quadric, fourth, meet, PENTA, FIVE, chart, forms, image, cubicOf, evalG, gradG, NAMES, KIND, incident, cof, conicAt, conicPoint, lines27, pluck, pair, same, affine, chord, surfaceOf, CLEBSCH, sculpture, pencil, residual, conicDet, fivePlanes, eckardt, distinct, solve, E3, stand };
  (window.LabModels = window.LabModels || {})['cubic-surfaces'] = M;

  /* ================= drawing helpers ================= */
  const BONE = '#eee7da', STEEL = '#b9bfc7', BRASS = '#c7a25a', isFlat = () => /[?&]flat\b/.test(location.search), narrow = (ctx) => ctx.host.clientWidth < 700;
  function soup(S, c, o = {}) {
    const m = new S.THREE.Mesh(new S.THREE.BufferGeometry(), S.mat(c, { side: S.THREE.FrontSide, ...o })); m.castShadow = true;
    m.set = (P, N) => { m.geometry.dispose(); const g = new S.THREE.BufferGeometry(); g.setAttribute('position', new S.THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new S.THREE.BufferAttribute(new Float32Array(N), 3)); if (P.length) g.computeBoundingSphere(); m.geometry = g; m.visible = P.length > 0; S.invalidate(); return m; };
    S.add(m); return m;
  }
  // a straight round rod with domed ends, moved and recolored without rebuilding
  function rod(S, mat, r = 0.03) {
    const g = new S.THREE.Group(), cyl = new S.THREE.Mesh(new S.THREE.CylinderGeometry(1, 1, 1, 20, 1, true), mat), caps = [0, 1].map(() => new S.THREE.Mesh(new S.THREE.SphereGeometry(1, 20, 12), mat)), up = new S.THREE.Vector3(0, 1, 0), d = new S.THREE.Vector3();
    g.add(cyl, ...caps); g.children.forEach((m) => { m.castShadow = true; });
    g.set = (a, b, rr = r) => { d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const l = d.length(); g.visible = l > 1e-6; if (!g.visible) return g; cyl.quaternion.setFromUnitVectors(up, d.normalize()); cyl.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); cyl.scale.set(rr, l, rr); [a, b].forEach((p, i) => { caps[i].position.set(...p); caps[i].scale.setScalar(rr); }); S.invalidate(); return g; };
    g.paint = (m) => { g.children.forEach((c) => { c.material = m; }); return g; };
    S.add(g); return g;
  }
  // the scene on the left, two figures stacked on the right
  function frameW(ctx) {
    const st = ctx.state; if (st.frame && st.frame.isConnected) return;
    ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); const row = L.h('div', 'lab-row is-wide', st.frame), a = L.h('div', 'lab-col', row), b = L.h('div', 'lab-col', row);
    st.cap0 = L.h('p', 'lab-cap', a); st.v3 = L.h('div', '', a); st.cap = []; st.g = []; for (let i = 0; i < 2; i++) { st.cap.push(L.h('p', 'lab-cap', b)); st.g.push(L.h('div', '', b)); } st.leg = L.h('div', '', st.frame);
  }
  const legend = (st, items) => { st.leg.replaceChildren(); L.legend(st.leg, items); };
  const VIEW = [unit([0.86, 0.5, 0]), unit([-0.17, 0.3, 0.94])], flatPt = (p) => [dot(p, VIEW[0]), dot(p, VIEW[1])];
  // the zero set of q(x, y) in a square, by marching squares; NaN breaks the strokes
  function contour(q, R, n = 96) {
    const h = (2 * R) / n, V = [], out = []; for (let i = 0; i <= n; i++) { V.push([]); for (let j = 0; j <= n; j++) V[i].push(q(-R + i * h, -R + j * h) + 1e-12); }
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], P = []; for (let k = 0; k < 4; k++) { const [a, b] = c[k], [d, e] = c[(k + 1) % 4], u = V[a][b], w = V[d][e]; if (u > 0 !== w > 0) { const t = u / (u - w); P.push([-R + (a + (d - a) * t) * h, -R + (b + (e - b) * t) * h]); } } for (let k = 0; k + 1 < P.length; k += 2) out.push([P[k], P[k + 1]]); }
    return out;
  }
  const strokes = (seg) => seg.flatMap(([a, b]) => [a, b, [NaN, NaN]]);

  /* ================= 1. how many lines meet four lines (3D) ================= */
  const ZT = 1.95;
  D['cs-four-lines'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, a = clamp(v.waist, 0.4, 1.1), top = [v.x1, v.y1], bot = [v.x2, v.y2]; frameW(ctx);
      const F = fourth(a, top, bot), flat = st.flat || isFlat(), H = F.hits, tang = H.length === 2 && Math.abs(F.zs[0] - F.zs[1]) < 0.06; st.cur = { a, top, bot, F };
      L.setText(st.cap0, T(tx`Three blue rods, no two in one plane, held by two brass rings. The threads are lines that touch all three rods, and together they form a saddle-shaped surface of degree two. The gold rod meets that surface in at most two points; through each runs an orange line that touches all four rods.${flat ? '' : ' Drag either end of the gold rod.'}`,
        tx`2 つの真鍮の輪に支えられた 3 本の青い棒は、どの 2 本も同じ平面にありません。糸は 3 本すべてに触れる直線で、全体で鞍形の 2 次曲面を作ります。金色の棒がこの曲面と出会う点は多くても 2 つで、それぞれの点を通って、4 本すべてに触れるオレンジの直線が走ります。${flat ? '' : '金色の棒の両端をドラッグしてください。'}`));
      L.setText(st.cap[0], T(tx`The equation of the surface evaluated along the gold rod, against the height \(z\). It is a parabola: each zero is a line touching all four rods.`, tx`曲面の方程式の値を金色の棒に沿って高さ \(z\) に対して描いたものです。放物線になり、零点 1 つが、4 本すべてに触れる直線 1 本に対応します。`));
      L.setText(st.cap[1], T('A map of the answer. The bottom end of the gold rod stays put; the picture shows, for each place of its top end, whether there are two lines (tinted) or none. On the border the rod is tangent to the surface. Drag the gold point.', '答えの地図です。金色の棒の下端を固定し、上端をどこに置くと直線が 2 本になるか（色つき）、0 本になるかを示します。境界では棒が曲面に接します。金色の点をドラッグしてください。'));
      const drawQ = () => {
        st.g[0].replaceChildren(); const f = L.fig(st.g[0], { x: [-2.6, 2.6], y: [-1.6, 2.6], aspect: 0.62, maxH: 270, xlabel: tx`\(z\)`, ylabel: tx`\(Q\)` });
        f.rect(-1.5, -1.6, 3, 4.2, { c: 'muted', fo: 0.08, nostroke: true, layer: 'under' }); f.hline(0, { c: 'muted', w: 1.2, dash: false }); f.line(L.sample(-2.6, 2.6, 160, (z) => [z, F.A * z * z + F.B * z + F.C]), { c: 'hl', w: 2.8 });
        for (const z of F.zs) if (Math.abs(z) < 2.6) f.dot(z, 0, { c: 'c2', r: 6, layer: 'main' }); f.text(0, 2.6, T('between the rings', '輪のあいだ'), { anchor: 'middle', dy: 16, small: true, c: 'muted', layer: 'main' });
      };
      const drawMap = () => {
        st.g[1].replaceChildren(); const B = 2.05, f = L.fig(st.g[1], { x: [-B, B], y: [-B, B], equal: true, axes: false, grid: false, maxH: 300 }), C = L.colours(), mx = (p, q, t) => p.map((x, i) => x + (q[i] - x) * t), on = mx(C.plate, C.c2, 0.32);
        f.raster((x, y) => (fourthDisc(a, x, y, bot) >= 0 ? on : C.plate), { res: 3 }); f.circle(0, 0, RING.R, { c: 'muted', w: 2.2 });
        f.text(-B, B, T('top ring', '上の輪'), { anchor: 'start', dx: 8, dy: 18, small: true, c: 'muted', layer: 'main' }); f.dot(bot[0], bot[1], { c: 'ink', r: 4, hollow: true, layer: 'main' }); f.text(bot[0], bot[1], T('bottom end', '下端'), { anchor: bot[0] > 0 ? 'end' : 'start', dx: bot[0] > 0 ? -9 : 9, dy: 4, small: true, layer: 'main' });
        f.handle(top[0], top[1], { c: 'hl', r: 8, bounds: [-1.9, 1.9, -1.9, 1.9], label: T('top end of the gold rod', '金色の棒の上端'), onDrag: (x, y) => { ctx.set('x1', x, true); ctx.set('y1', y); } });
      };
      drawQ(); drawMap();
      const cx = F.disc < 0 ? [-F.B / (2 * F.A), Math.sqrt(-F.disc) / Math.abs(2 * F.A)] : null;
      ctx.readout([
        { k: T('lines meeting all four rods', '4 本すべてに出会う直線'), v: `\\(${H.length}\\)`, tone: 'key' }, { k: T('discriminant', '判別式'), v: `\\(${nt(F.disc)}\\)`, tone: F.disc < 0 ? 'warn' : 'good' },
        { k: T('heights where the gold rod is met', '金色の棒と出会う高さ'), v: cx ? `\\(${nt(cx[0], 2)}\\pm${nt(cx[1], 2)}\\,i\\)` : `\\(${F.zs.map((z) => nt(z, 2)).join(',\\ ')}\\)` },
      ], cx ? T('The two lines have not disappeared. Their equation still has two solutions, but they are complex numbers, so there is nothing to draw.', '2 本の直線がなくなったわけではありません。方程式には今も 2 つの解がありますが、複素数なので描くことができません。')
        : tang ? T('The two lines have almost merged: the gold rod is nearly tangent to the surface.', '2 本の直線がほとんど重なっています。金色の棒が曲面にほぼ接しています。') : T('Two is the answer Schubert’s calculus gives for four lines in general position, counting complex lines and counting a tangent line twice.', '一般の位置にある 4 本の直線に対してシューベルト計算が与える答えは 2 です。複素数の直線も数え、接する場合は 2 重に数えます。'));
      legend(st, [{ c: 'c1', label: T('the three given rods', '与えられた 3 本の棒') }, { c: 'hl', label: T('the fourth rod', '4 本目の棒') }, { c: 'c2', label: T('lines that meet all four', '4 本すべてに出会う直線') }]);
      const apply = () => {
        const S = st.S3; if (!S || st.flat) return; const c = st.cur;
        if (st.a !== c.a) { st.a = c.a; st.three.forEach((r, i) => { const l = ruling(c.a, 1, RODS[i]); r.set(l(-ZT), l(ZT)); }); const seg = []; for (let i = 0; i < 72; i++) { const l = ruling(c.a, -1, (TAU * i) / 72); seg.push([l(-RING.h), l(RING.h)]); } st.str.update(seg); }
        st.four.set(c.F.at(-RING.h), c.F.at(RING.h)); st.h1.at([...c.top, RING.h]); st.h2.at([...c.bot, -RING.h]);
        const balls = []; st.tr.forEach((r, i) => { const h = c.F.hits[i]; if (!h || Math.abs(h.z) > 3) { r.visible = false; return; } const e = Math.max(ZT, Math.abs(h.z) + 0.15); r.set(h.line(-e), h.line(e)); balls.push(h.p); for (const psi of RODS) { const z = meet(c.a, h.phi, psi); if (Math.abs(z) < ZT) balls.push(h.line(z)); } }); st.ball.update(balls); S.invalidate();
      };
      const drawFlat = () => { st.v3.replaceChildren(); const f = L.fig(st.v3, { x: [-2.5, 2.5], y: [-2.5, 2.5], equal: true, axes: false, grid: false, maxH: 460 }), ln = (l, z, o) => f.line([flatPt(l(-z)), flatPt(l(z))], o); for (let i = 0; i < 48; i++) ln(ruling(a, -1, (TAU * i) / 48), 1.5, { c: 'muted', w: 0.8, op: 0.6 }); for (const s of [-1.5, 1.5]) f.line(L.sample(0, TAU, 90, (t) => flatPt([RING.R * Math.cos(t), RING.R * Math.sin(t), s])), { c: 'muted', w: 2 }); RODS.forEach((p) => ln(ruling(a, 1, p), ZT, { c: 'c1', w: 3 })); ln(F.at, 1.5, { c: 'hl', w: 3 }); H.forEach((h) => { if (Math.abs(h.z) < 3) { ln(h.line, ZT, { c: 'c2', w: 2.6 }); f.dot(...flatPt(h.p), { c: 'c2', r: 5, layer: 'main' }); } }); };
      L.view3d(ctx, v, {
        host: st.v3, aspect: 1, maxH: 620, camera: [4.1, -6.65, 3.3], target: [0, 0, 0], fov: 38,
        label: T('Three rods, the ruled surface of threads that touch them, and a fourth rod. Drag to rotate; drag the gold ends.', '3 本の棒、それらに触れる糸の作る線織面、4 本目の棒。ドラッグで回転し、金色の端を動かせます。'),
        init(S) {
          st.flat = false; st.S3 = S; st.a = null; S.backdrop(); S._floorZ = -2.12;
          for (const s of [-1, 1]) S.tube(L.sample(0, TAU, 160, (t) => [RING.R * Math.cos(t), RING.R * Math.sin(t), s * RING.h]).slice(0, -1), { c: BRASS, r: 0.045, metal: 0.95, rough: 0.25, closed: true, segments: 220, radial: 16 });
          st.str = S.lines([], { c: '#8f8678', opacity: 1, w: 1.15 }); const m = (c) => S.mat(c, { rough: 0.28, coat: 0.7, metal: 0.15 }), mb = m('c1'), mo = m('c2'), mg = m('hl');
          st.three = RODS.map(() => rod(S, mb, 0.042)); st.four = rod(S, mg, 0.042); st.tr = [0, 1].map(() => rod(S, mo, 0.032)); st.ball = S.points([[0, 0, 0]], { max: 8, r: 0.07, c: 'c2' });
          const hd = (kx, ky, z) => { const h = S.handle([0, 0, z], { c: 'hl', r: 0.1, plane: [[0, 0, 1], [0, 0, z]], bounds: [-1.9, 1.9, -1.9, 1.9], onDrag: (q) => { ctx.set(kx, q.x, true); ctx.set(ky, q.y); return [q.x, q.y, z]; } }); h.castShadow = false; return h; };
          st.h1 = hd('x1', 'y1', RING.h); st.h2 = hd('x2', 'y2', -RING.h); apply(); S.fitStage?.();
        },
        update() { apply(); }, fallback() { st.flat = true; setTimeout(drawFlat, 0); },
      });
      if (st.flat) drawFlat();
    },
  };
  const fourthDisc = (a, x, y, bot) => { const h = RING.h, dx = (x - bot[0]) / (2 * h), dy = (y - bot[1]) / (2 * h), cx = (x + bot[0]) / 2, cy = (y + bot[1]) / 2, m2 = slope(a) ** 2; return 4 * (cx * dx + cy * dy) ** 2 - 4 * (dx * dx + dy * dy - m2) * (cx * cx + cy * cy - a * a); };

  /* ================= 2. all 27 lines, and the planes through one of them (3D) ================= */
  const BALL = { c: [0, 0, 0.12], R: 1.18 }, SC = 1.72 / BALL.R, W = (p) => mul(sub(p, BALL.c), SC);
  const toWorld = (A) => { const P = new Float32Array(A.length); for (let i = 0; i < A.length; i += 3) for (let k = 0; k < 3; k++) P[i + k] = (A[i + k] - BALL.c[k]) * SC; return P; };
  const PLASTER = (S) => [soup(S, BONE, { rough: 0.62, coat: 0.16 }), soup(S, '#d8cfbf', { rough: 0.62, coat: 0.16 }), soup(S, '#fbf8f1', { rough: 0.7, coat: 0.05 })];
  const carve = (m, G, n) => { const Z = sculpture(G, BALL.c, BALL.R, n, 0.013); m[0].set(toWorld(Z.A), Z.An); m[1].set(toWorld(Z.B), Z.Bn); m[2].set(toWorld(Z.E), Z.En); };
  const CLS = ['c1', 'c2', 'c3'];   // E, G, F
  let clebschMesh = null;
  D['cs-clebsch'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, S0 = CLEBSCH, i = clamp(Math.round(v.line) - 1, 0, 26), show = clamp(Math.round(v.show), 0, 2); frameW(ctx);
      if (st.pi !== i) { st.pi = i; st.P = pencil(S0, i); const w = sub(BALL.c, st.P.p); st.P.p = add(st.P.p, mul(st.P.d, dot(w, st.P.d))); st.five = fivePlanes(S0, i); }
      const P = st.P, five = st.five; let th = rad(clamp(v.angle, 0, 180)), hit = null; for (const q of five) { const x = Math.abs(q.th - th) % PI; if (Math.min(x, PI - x) < rad(0.8)) { hit = q; th = q.th; } }
      const q = residual(S0.G, P, th), e = P.dir(th), flat = st.flat || isFlat(), wc = sub(P.p, BALL.c), at = (s, t) => add(P.p, add(mul(P.d, s), mul(e, t)));
      // the disc cut from the plane by the ball, in the coordinates (s, t)
      const cs = -dot(wc, P.d), ct = -dot(wc, e), Rd = Math.sqrt(Math.max(1e-6, BALL.R ** 2 - (dot(wc, wc) - cs * cs - ct * ct))), Q = (s, t) => q[0] * s * s + q[1] * s * t + q[2] * t * t + q[3] * s + q[4] * t + q[5];
      const seg = contour((x, y) => Q(cs + x, ct + y), Rd, 110).filter(([a, b]) => Math.hypot(...a) < Rd && Math.hypot(...b) < Rd).map((z) => z.map(([x, y]) => [cs + x, ct + y]));
      st.cur = { i, show, th, hit, e, seg, at, Rd, cs, ct };
      L.setText(st.cap0, T(tx`${flat ? 'The lines of Clebsch’s surface inside a ball, seen from outside. The gold line is' : 'Clebsch’s surface, cut out by a ball, with its lines as rods lying in it. The gold rod is'} the chosen line \(${NAMES[i]}\); ten of the others cross it${show ? ' (drawn thicker)' : ''}. ${flat ? '' : 'The glassy disc is a plane through the gold rod. '}A plane through the gold line cuts the surface in that line and a conic.`,
        tx`${flat ? 'クレプシュ曲面の直線の、球の内側にある部分を外から見た図です。金色が選んだ直線' : '球で切り取ったクレプシュ曲面と、その上にある直線を表す棒です。金色の棒が選んだ直線'} \(${NAMES[i]}\) で、ほかの 10 本がこれと交わります${show ? '（太い棒）' : ''}。${flat ? '' : '透明な円板は金色の棒を通る平面です。'}金色の直線を通る平面は、その直線と 2 次曲線で曲面と交わります。`));
      L.setText(st.cap[0], hit ? T(tx`The section seen face on. Here the conic has fallen apart into two straight lines, \(${NAMES[hit.js[0]]}\) and \(${NAMES[hit.js[1] ?? hit.js[0]]}\).`, tx`断面を正面から見た図です。ここでは 2 次曲線が 2 本の直線 \(${NAMES[hit.js[0]]}\) と \(${NAMES[hit.js[1] ?? hit.js[0]]}\) に分かれています。`)
        : T('The section seen face on: the gold line and a conic. Turn the plane until the conic becomes two lines.', '断面を正面から見た図で、金色の直線と 2 次曲線です。平面を回して、2 次曲線が 2 本の直線になるところを探してください。'));
      L.setText(st.cap[1], T('Determinant of the conic (on a compressed scale) as the plane turns through half a turn. It has five zeros, and at each the conic splits into two lines: five pairs, ten lines. Drag the gold point.', '平面を半回転させたときの、2 次曲線の行列式（目盛りは圧縮しています）です。零点は 5 つあり、そこで 2 次曲線は 2 本の直線に分かれます。5 組で 10 本です。金色の点をドラッグしてください。'));
      const drawSec = () => {
        st.g[0].replaceChildren(); const B = 1.22, f = L.fig(st.g[0], { x: [-B, B], y: [-B, B], equal: true, axes: false, grid: false, maxH: 300 }), G = (p) => [p[0] - cs, p[1] - ct];
        f.circle(0, 0, Rd, { c: 'muted', w: 1.2, fill: 'c4', fo: 0.07 }); if (Math.abs(ct) < Rd) { const l = Math.sqrt(Rd * Rd - ct * ct); f.seg([-l, -ct], [l, -ct], { c: 'hl', w: 3.4 }); }
        f.line(strokes(seg.map(([a, b]) => [G(a), G(b)])), { c: hit ? 'c2' : 'c4', w: 3 });
      };
      if (st.detI !== i) { st.detI = i; const raw = L.sample(0, 180, 360, (d) => [d, conicDet(residual(S0.G, P, rad(d)))]), m = Math.max(...raw.map((z) => Math.abs(z[1]))); st.det = raw.map(([d, y]) => [d, Math.sign(y) * Math.cbrt(Math.abs(y) / m)]); }
      const drawDet = () => {
        st.g[1].replaceChildren(); const f = L.fig(st.g[1], { x: [0, 180], y: [-1.12, 1.12], aspect: 0.55, maxH: 260, xlabel: T('angle of the plane (°)', '平面の角度（°）'), ticksX: [0, 45, 90, 135, 180].map((x) => [x, String(x)]), ticksY: [[0, '0']] });
        f.hline(0, { c: 'muted', w: 1.2, dash: false }); f.line(st.det, { c: 'c4', w: 2.6 }); for (const z of five) f.dot(deg(z.th), 0, { c: 'c2', r: 5.5, layer: 'main' }); const d = deg(th); f.vline(d, { c: 'hl', w: 1.4, dash: '3 3' }); f.handle(d, 0, { c: 'hl', r: 8, axis: 'x', label: T('angle of the plane', '平面の角度'), onDrag: (x) => ctx.set('angle', x) });
      };
      drawSec(); drawDet();
      const dsc = q[1] * q[1] - 4 * q[0] * q[2];
      ctx.readout([
        { k: T('chosen line', '選んだ直線'), v: `\\(${NAMES[i]}\\)` }, { k: T('lines that meet it', 'それと交わる直線'), v: tx`\(10=5\times2\)`, tone: 'key' }, { k: T('lines that miss it', '交わらない直線'), v: tx`\(16\)` },
        { k: T('the rest of the section', '断面の残り'), v: hit ? T('two lines', '2 本の直線') : dsc < 0 ? T('an ellipse', '楕円') : T('a hyperbola', '双曲線'), tone: hit ? 'good' : undefined },
      ], T(tx`Take the three lines of one such plane. Each of the other 24 lines crosses the plane at a point of the surface, so it meets exactly one of the three, and each of the three meets 8 of them: \(3+3\cdot8=27\).`, tx`このような平面の 3 本の直線をとります。残りの直線はどれも、この平面と曲面上の 1 点で交わるので、3 本のうちのちょうど 1 本と出会います。3 本のそれぞれは残りの 8 本と出会うので、\(3+3\cdot8=27\) です。`));
      legend(st, [{ c: 'hl', label: T('the chosen line', '選んだ直線') }, { c: 'c4', label: T('the conic', '2 次曲線') }, { c: 'c2', label: T('the pair of lines it splits into', '分かれてできる 2 本の直線') }, ...(show === 2 && !flat ? [{ c: 'c3', kind: 'dot', label: T('points where three lines meet', '3 本の直線が 1 点に集まる点') }] : [])]);
      const apply = () => {
        const S = st.S3; if (!S || st.flat) return; const c = st.cur;
        S0.lines.forEach((l, j) => { const r = st.rods[j], pr = c.hit?.js.includes(j), m = incident(c.i, j), sh = j === c.i || pr || c.show > 0 || m; const z = sh ? chord(l, BALL.c, BALL.R * 1.09) : null; if (!z) { r.visible = false; return; } r.set(W(z[0]), W(z[1]), j === c.i ? 0.04 : pr ? 0.036 : m ? 0.03 : 0.018); r.paint(j === c.i ? st.mt.g : pr ? st.mt.o : m ? st.mt.b : st.mt.s); });
        st.conic.update(c.hit ? [] : c.seg.map(([a, b]) => [W(c.at(...a)), W(c.at(...b))]));
        const ctr = W(c.at(c.cs, c.ct)), N = cross(P.d, c.e); st.disc.position.set(...ctr); st.disc.quaternion.setFromUnitVectors(new S.THREE.Vector3(0, 0, 1), new S.THREE.Vector3(...N)); st.disc.scale.setScalar(c.Rd * SC);
        const U = add(ctr, mul(c.e, c.Rd * SC)), V2 = L.sample(0, TAU, 90, (t) => add(ctr, add(mul(P.d, c.Rd * SC * Math.cos(t)), mul(c.e, c.Rd * SC * Math.sin(t))))); st.edge.update(V2); void U; st.eck.visible = c.show === 2; S.invalidate();
      };
      const drawFlat = () => { st.v3.replaceChildren(); const f = L.fig(st.v3, { x: [-2, 2], y: [-2, 2], equal: true, axes: false, grid: false, maxH: 460 }); S0.lines.forEach((l, j) => { const z = chord(l, BALL.c, BALL.R * 1.09); if (!z) return; const m = incident(i, j), pr = hit?.js.includes(j); if (!m && !show && j !== i) return; f.line(z.map((p) => flatPt(W(p))), { c: j === i ? 'hl' : pr ? 'c2' : m ? 'c1' : 'muted', w: j === i ? 4 : pr ? 3.4 : m ? 2.2 : 1 }); }); };
      L.view3d(ctx, v, {
        host: st.v3, aspect: 1.02, maxH: 640, camera: [3.3, -4.9, 2.7], target: [0, 0, 0], fov: 38,
        label: T('The Clebsch cubic surface with its 27 lines and a plane through one of them. Drag to rotate.', 'クレプシュ曲面とその 27 本の直線、およびその 1 本を通る平面。ドラッグで回転します。'),
        init(S) {
          st.flat = false; st.S3 = S; const pl = PLASTER(S); if (!clebschMesh) { const Z = sculpture(S0.G, BALL.c, BALL.R, 64, 0.013); clebschMesh = [toWorld(Z.A), Z.An, toWorld(Z.B), Z.Bn, toWorld(Z.E), Z.En]; } for (let k = 0; k < 3; k++) pl[k].set(clebschMesh[2 * k], clebschMesh[2 * k + 1]);
          const m = (c, o) => S.mat(c, { rough: 0.26, coat: 0.7, ...o }); st.mt = { g: m('hl', { glow: 0.12 }), o: m('c2'), b: m('c1'), s: m(STEEL, { metal: 0.9 }) }; st.rods = S0.lines.map(() => rod(S, st.mt.s));
          st.disc = new S.THREE.Mesh(new S.THREE.CircleGeometry(1, 96), S.mat('c4', { opacity: 0.2, rough: 0.2 })); S.add(st.disc); st.edge = S.polyline([[0, 0, 0], [0, 0, 1]], { c: 'c4', opacity: 1, w: 1.6 }); st.conic = S.lines([], { c: 'c4', opacity: 1, w: 4 });
          st.eck = S.points(eckardt(S0).map(W), { c: 'c3', r: 0.075 }); apply(); S.fitStage?.();
        },
        update() { apply(); }, fallback() { st.flat = true; setTimeout(drawFlat, 0); },
      });
      if (st.flat) drawFlat();
    },
  };

  /* ================= 3. six points in the plane (3D, with the pattern of 27) ================= */
  const CONF = [PENTA, [[0.1, 0.05], [0.1, 1.2], [-1.1, 0.4], [-0.5, -0.9], [0.8, -0.7], [0.9, 0.35]], [[0, 0.3], [-0.9, 0.3], [1.1, 0.3], [-0.6, -0.9], [0.5, -0.8], [0.2, 1.2]], [20, 80, 150, 200, 265, 320].map((d) => [1.15 * Math.cos(rad(d)), 0.95 * Math.sin(rad(d))])];
  let UPRIGHT = null;   // six points on a conic: coordinates that show the cone point squarely
  D['cs-configuration'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, cf = clamp(Math.round(v.conf), 0, 3), i = clamp(Math.round(v.line) - 1, 0, 26); frameW(ctx);
      if (st.cf !== cf) { st.cf = cf; st.pts = CONF[cf].map((p) => p.slice()); st.X = null; st.H = cf === 3 ? (UPRIGHT ||= stand(CONF[3], CONF[3].slice(0, 5), BALL.c[2], 0.9)) : null; } st.X ||= surfaceOf(st.pts, st.H);
      const X = st.X, pts = st.pts, flat = st.flat || isFlat(), nd = distinct(X), [kd, ia, ib] = KIND[i], col = (j) => CLS[KIND[j][0]]; st.cur = { X, i };
      L.setText(st.cap0, T(tx`${flat ? 'The lines of the cubic surface that the six points produce, colored as in the plane.' : 'The cubic surface that the six points produce, with one rod for each of its lines, colored as in the plane.'} Gold: \(${NAMES[i]}\). Thick lines meet it, thin ones pass it by.`, tx`${flat ? '6 点から生まれる 3 次曲面の直線です。' : '6 点から生まれる 3 次曲面です。直線 1 本ごとに棒が 1 本あります。'}色は平面の図と同じです。金色は \(${NAMES[i]}\) で、太い線はこれと交わり、細い線は交わりません。`));
      const what = kd === 0 ? T(tx`the point \(p_${ia + 1}\), which is blown up into a whole line of directions`, tx`点 \(p_${ia + 1}\) で、そこを通る方向の全体が 1 本の直線にふくらみます`) : kd === 1 ? T(tx`the conic through the five points other than \(p_${ia + 1}\)`, tx`\(p_${ia + 1}\) 以外の 5 点を通る 2 次曲線です`) : T(tx`the line through \(p_${ia + 1}\) and \(p_${ib + 1}\)`, tx`\(p_${ia + 1}\) と \(p_${ib + 1}\) を通る直線です`);
      L.setText(st.cap[0], T(tx`The plane: 6 points, 15 lines through pairs, 6 conics through fives. In gold, ${what}. Drag the points; the surface follows.`, tx`平面です。6 つの点、2 点を通る 15 本の直線、5 点を通る 6 本の 2 次曲線があります。金色は${what}。点をドラッグすると曲面も変わります。`));
      L.setText(st.cap[1], T(tx`The 27 lines by name. Filled boxes are the ten that meet \(${NAMES[i]}\). Choose a line by clicking its box.`, tx`27 本の直線の名札です。塗られた 10 個が \(${NAMES[i]}\) と交わります。名札を押すと直線を選べます。`));
      const drawPlane = () => {
        st.g[0].replaceChildren(); const B = 1.85, f = L.fig(st.g[0], { x: [-B, B], y: [-B, B], equal: true, axes: false, grid: false, maxH: 330 });
        const ln = (a, b, o) => { const d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d) || 1; f.line([[a[0] - (9 * d[0]) / l, a[1] - (9 * d[1]) / l], [b[0] + (9 * d[0]) / l, b[1] + (9 * d[1]) / l]], o); };
        const con = (j, o) => { const c = cof(pts.filter((_, k) => k !== j)); f.line(strokes(contour((x, y) => conicAt(c, [x, y]), B, 88)), o); };
        for (let j = 0; j < 27; j++) if (j !== i) { const [k, a, b] = KIND[j], m = incident(i, j), o = { c: col(j), w: m ? 1.9 : 1, op: m ? 0.95 : 0.26 }; if (k === 2) ln(pts[a], pts[b], o); else if (k === 1) con(a, o); }
        if (kd === 2) ln(pts[ia], pts[ib], { c: 'hl', w: 3.6 }); else if (kd === 1) con(ia, { c: 'hl', w: 3.6 }); else f.circle(pts[ia][0], pts[ia][1], 0.17, { c: 'hl', w: 3 });
        pts.forEach((p, k) => { f.handle(p[0], p[1], { c: 'c1', r: 7, bounds: [-1.7, 1.7, -1.7, 1.7], label: T(`point ${k + 1}`, `点 ${k + 1}`), onDrag: (x, y) => { if (pts.some((q, z) => z !== k && Math.hypot(q[0] - x, q[1] - y) < 0.16)) return; st.pts = pts.map((q, z) => (z === k ? [x, y] : q)); st.X = null; ctx.redraw(); } }); f.text(p[0], p[1], String(k + 1), { anchor: 'middle', dx: 13, dy: -9, small: true, layer: 'over' }); });
      };
      const drawTable = () => {
        st.g[1].replaceChildren(); const f = L.fig(st.g[1], { x: [0, 6], y: [-7, 0], aspect: 0.86, axes: false, grid: false, maxH: 330 });
        KIND.forEach(([k, a, b], j) => {
          const x = k === 2 ? a : a, y = k === 0 ? 0 : k === 1 ? 1 : 1 + b, on = j === i, m = incident(i, j), g = f.group('main'); g.style.cursor = 'pointer';
          const r = f.rect(x + 0.06, -y - 0.93, 0.88, 0.86, { c: on ? 'hl' : col(j), fo: on ? 0.5 : m ? 0.34 : 0.03, w: on ? 2.4 : m ? 2 : 1, rx: 5 }); r.style.strokeOpacity = on || m ? 1 : 0.35; g.append(r);
          const t = f.text(x + 0.5, -y - 0.5, tx`\(${NAMES[j]}\)`, { anchor: 'middle', dy: 11, c: 'ink', layer: 'main' }); if (t) { t.style.pointerEvents = 'none'; if (!on && !m) t.style.opacity = 0.55; g.append(t); }
          g.setAttribute('role', 'button'); g.setAttribute('tabindex', '-1'); g.setAttribute('aria-label', `${T('line', '直線')} ${j + 1}`); g.addEventListener('click', () => ctx.set('line', j + 1));
        });
      };
      drawPlane(); drawTable();
      ctx.readout([
        { k: T('chosen line', '選んだ直線'), v: `\\(${NAMES[i]}\\)`, tone: 'key' }, { k: T('it meets', '交わる相手'), v: nd < 27 ? T('see the note', '下の注を参照') : [tx`\(5\,G+5\,F\)`, tx`\(5\,E+5\,F\)`, tx`\(2\,E+2\,G+6\,F\)`][kd] }, { k: T('distinct lines', '異なる直線の数'), v: `\\(${nd}\\)`, tone: nd === 27 ? 'good' : 'warn' },
      ], nd < 27 ? (cf === 3 && st.pts.every((p, k) => p[0] === CONF[3][k][0]) ? T(tx`All six points lie on one conic. The cubics shrink that conic to a single point, a sharp cone point of the surface, and each \(G_i\) merges with \(E_i\) into a line through it.`, tx`6 点がすべて 1 つの 2 次曲線の上にあります。3 次式の写像はこの 2 次曲線を 1 点につぶし、曲面にとがった錐点ができます。\(G_i\) はそれぞれ \(E_i\) と重なり、この点を通る直線になります。`)
        : T('Points have moved into a special position: three on a line, or all six on a conic. Lines merge in pairs, and the surface gets a sharp cone point where the merged lines pass.', '点が特別な位置に来ました。3 点が一直線上にあるか、6 点すべてが 1 つの 2 次曲線上にあります。直線が 2 本ずつ重なり、その重なった直線の通るところで曲面に錐点ができます。'))
        : cf === 0 && st.pts.every((p, k) => p[0] === CONF[0][k][0]) ? T('The center and corners of a regular pentagon give exactly the Clebsch surface of experiment 2.', '正五角形の中心と頂点からは、ちょうど実験 2 のクレプシュ曲面が得られます。') : T('Every smooth cubic surface, over the complex numbers, comes from six points in this way. Six real points always give 27 real lines.', '滑らかな 3 次曲面は、複素数の範囲では、どれもこのように 6 点から得られます。6 点が実数の点なら、27 本の直線はすべて実数の直線です。'));
      legend(st, [{ c: 'c1', label: T(tx`\(E_i\): the six points`, tx`\(E_i\)：6 つの点`) }, { c: 'c3', label: T(tx`\(F_{ij}\): the 15 lines through pairs`, tx`\(F_{ij}\)：2 点を通る 15 本の直線`) }, { c: 'c2', label: T(tx`\(G_j\): the 6 conics through fives`, tx`\(G_j\)：5 点を通る 6 本の 2 次曲線`) }, { c: 'hl', label: T('the chosen line', '選んだ直線') }]);
      const apply = () => {
        const S = st.S3; if (!S || st.flat) return; const c = st.cur; if (st.carved !== c.X) { st.carved = c.X; carve(st.pl, c.X.G, 46); }
        c.X.lines.forEach((l, j) => { const z = chord(l, BALL.c, BALL.R * 1.09), r = st.rods[j]; if (!z) { r.visible = false; return; } const on = j === c.i, m = incident(c.i, j); r.set(W(z[0]), W(z[1]), on ? 0.042 : m ? 0.032 : 0.013); r.paint(on ? st.mt[3] : st.mt[KIND[j][0]]); }); S.invalidate();
      };
      const drawFlat = () => { st.v3.replaceChildren(); const f = L.fig(st.v3, { x: [-2, 2], y: [-2, 2], equal: true, axes: false, grid: false, maxH: 460 }); X.lines.forEach((l, j) => { const z = chord(l, BALL.c, BALL.R * 1.09); if (z) f.line(z.map((p) => flatPt(W(p))), { c: j === i ? 'hl' : col(j), w: j === i ? 4 : incident(i, j) ? 2.6 : 1 }); }); };
      L.view3d(ctx, v, {
        host: st.v3, aspect: 1.02, maxH: 640, camera: [3.3, -4.9, 2.7], target: [0, 0, 0], fov: 38,
        label: T('The cubic surface given by six points of the plane, with its 27 lines. Drag to rotate.', '平面の 6 点から得られる 3 次曲面とその 27 本の直線。ドラッグで回転します。'),
        init(S) { st.flat = false; st.S3 = S; st.carved = null; S.backdrop(); S._floorZ = -1.86; st.pl = PLASTER(S); const m = (c, o) => S.mat(c, { rough: 0.26, coat: 0.7, ...o }); st.mt = [m('c1'), m('c2'), m('c3'), m('hl', { glow: 0.12 })]; st.rods = NAMES.map(() => rod(S, st.mt[0])); apply(); S.fitStage?.(); },
        update() { apply(); }, fallback() { st.flat = true; setTimeout(drawFlat, 0); },
      });
      if (st.flat) drawFlat();
    },
  };
})();
