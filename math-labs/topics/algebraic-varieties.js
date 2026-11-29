'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  // numbers for TeX: fixed decimals, no exponent, no negative zero
  const fmt = (x, d = 3) => { if (!Number.isFinite(x)) return '\\infty'; const a = Number(x.toFixed(d)); return a === 0 ? '0' : (a < 0 ? '-' : '') + String(Math.abs(a)); };

  /* ---------------- models (no DOM) ----------------
   * 1. The plane cubics y^2 = p(x), p(x) = (x + a)(x^2 - b). A point is singular when f = f_x = f_y = 0, which here means
   *    y = 0 and x a double root of p. The discriminant of p is 4 b (a^2 - b)^2, so smoothness fails exactly on b = 0 and
   *    on b = a^2. At a double root x0, p''(x0) > 0 gives a node, < 0 an isolated real point, = 0 a cusp.
   * 2. Level sets F = t of a polynomial F(x, y, z): the quadric x^2 + y^2 - z^2, the Cayley cubic
   *    x^2 + y^2 + z^2 - 2xyz - 1 (four nodes at t = 0) and the Whitney umbrella x^2 - y^2 z (singular along the z axis at
   *    t = 0). The surface is meshed by marching tetrahedra on a grid that carries the singular points on its nodes, every
   *    vertex is then moved onto F = t by Newton steps along the gradient, and the mesh is cut at the sphere |p| = R.
   *    A plane with unit normal n = (sin phi, 0, cos phi) at distance h cuts it in a plane curve of the same degree.
   * 3. Bezout: a line or a circle, parametrised by a point (s : t) of the projective line, is substituted into the
   *    homogeneous equation of a second curve of degree n. The result is a binary form of degree n or 2n whose roots,
   *    counted with multiplicity over the complex numbers and including (0 : 1), are the intersections in the projective plane.
   */

  /* ---- 1. plane cubics ---- */
  const cubicP = (a, b, x) => (x + a) * (x * x - b);
  const cubicDP = (a, b, x) => 3 * x * x + 2 * a * x - b;
  const cubicF = (a, b, x, y) => y * y - cubicP(a, b, x);
  const cubicGrad = (a, b, x, y) => [-cubicDP(a, b, x), 2 * y];
  // discriminant of x^3 + c2 x^2 + c1 x + c0
  const discCubic = (c2, c1, c0) => c2 * c2 * c1 * c1 - 4 * c1 * c1 * c1 - 4 * c2 * c2 * c2 * c0 - 27 * c0 * c0 + 18 * c2 * c1 * c0;
  const cubicDisc = (a, b) => 4 * b * (a * a - b) * (a * a - b);
  // the controls move in decimal steps: values within 1e-7 of the discriminant are meant to be on it
  const snapAB = (a, b) => { a = Math.round(a * 1e6) / 1e6; b = Math.round(b * 1e6) / 1e6; if (Math.abs(b) < 1e-7) b = 0; else if (Math.abs(b - a * a) < 1e-7) b = a * a; return [a, b]; };
  const cubicRoots = (a, b) => (b < 0 ? [-a] : [-a, -Math.sqrt(b), Math.sqrt(b)].sort((x, y) => x - y));
  function cubicSingular(a, b) {
    const out = [], disc = 4 * a * a + 12 * b;
    if (disc < 0) return out;
    const s = Math.sqrt(disc), xs = s < 1e-12 ? [-a / 3] : [(-2 * a - s) / 6, (-2 * a + s) / 6];
    for (const x of xs) {
      if (Math.abs(cubicP(a, b, x)) > 1e-9) continue;
      const pp = 6 * x + 2 * a;
      out.push({ x, y: 0, pp, type: Math.abs(pp) < 1e-9 ? 'cusp' : pp > 0 ? 'node' : 'isolated', slope: pp > 0 ? Math.sqrt(pp / 2) : 0 });
    }
    return out;
  }
  // the real points as polylines: closed ovals where p >= 0 between two roots, and the unbounded branch
  function cubicCurve(a, b, xmax, n = 160) {
    const r = cubicRoots(a, b), out = [];
    const uniq = r.filter((x, i) => i === 0 || Math.abs(x - r[i - 1]) > 1e-9);
    const Y = (x) => Math.sqrt(Math.max(0, cubicP(a, b, x)));
    for (let i = 0; i < uniq.length; i++) {
      const lo = uniq[i], hi = i + 1 < uniq.length ? uniq[i + 1] : Infinity;
      const mid = hi === Infinity ? lo + 1 : (lo + hi) / 2;
      if (cubicP(a, b, mid) <= 0) continue;
      if (hi === Infinity) {
        if (lo >= xmax) continue;
        const up = []; for (let k = 0; k <= n; k++) { const s = k / n, x = lo + (xmax - lo) * s * s; up.push([x, Y(x)]); }
        out.push({ closed: false, pts: [...up.slice(1).reverse().map((q) => [q[0], -q[1]]), ...up] });
      } else {
        const up = []; for (let k = 0; k <= n; k++) { const x = lo + (hi - lo) * (1 - Math.cos((PI * k) / n)) / 2; up.push([x, k === 0 || k === n ? 0 : Y(x)]); }
        out.push({ closed: true, pts: [...up, ...up.slice(1, -1).reverse().map((q) => [q[0], -q[1]])] });
      }
    }
    return out;
  }
  const cubicKind = (a, b) => {
    const s = cubicSingular(a, b);
    if (s.length) return s[0].type;
    return b > 0 ? 'two' : 'one';
  };

  /* ---- 2. surfaces as level sets ---- */
  const SURF = [
    { key: 'quadric', deg: 2, F: (x, y, z) => x * x + y * y - z * z, G: (x, y, z, o = [0, 0, 0]) => { o[0] = 2 * x; o[1] = 2 * y; o[2] = -2 * z; return o; }, crit: [{ p: [0, 0, 0], val: 0 }] },
    { key: 'cayley', deg: 3, F: (x, y, z) => x * x + y * y + z * z - 2 * x * y * z - 1, G: (x, y, z, o = [0, 0, 0]) => { o[0] = 2 * x - 2 * y * z; o[1] = 2 * y - 2 * x * z; o[2] = 2 * z - 2 * x * y; return o; },
      crit: [{ p: [0, 0, 0], val: -1 }, { p: [1, 1, 1], val: 0 }, { p: [1, -1, -1], val: 0 }, { p: [-1, 1, -1], val: 0 }, { p: [-1, -1, 1], val: 0 }] },
    { key: 'whitney', deg: 3, F: (x, y, z) => x * x - y * y * z, G: (x, y, z, o = [0, 0, 0]) => { o[0] = 2 * x; o[1] = -2 * y * z; o[2] = -y * y; return o; }, crit: [], line: { val: 0 } },
  ];
  const RCLIP = 2.75;
  // real singular points of F = t (isolated ones), and whether a whole line is singular
  const surfSingular = (si, t) => ({ pts: SURF[si].crit.filter((c) => Math.abs(c.val - t) < 1e-9).map((c) => c.p), line: !!SURF[si].line && Math.abs(t) < 1e-9 });
  /* Marching tetrahedra for F = t inside the ball of radius R, on the body-centred cubic lattice: the cube corners at
     multiples of 1/q together with the cube centres. Every cube face is split into four tetrahedra, each made of the two
     cube centres on either side of the face and one edge of the face. Their edges run along the coordinate axes and
     along all four body diagonals, so a cone point whose axis is an axis or a body diagonal has a lattice neighbour
     inside the cone and is itself a mesh vertex. The singular points of the three surfaces have integer coordinates, so
     they are lattice points with F - t exactly 0 there.
     Returns flat arrays: positions and unit normals (the direction of grad F), three vertices per triangle, wound so that
     the geometric normal points to the side F > t. */
  function surfMesh(si, t, q = 16, R = RCLIP) {
    const S = SURF[si], F = S.F, G = S.G, half = Math.ceil(R * q) + 1, N = 2 * half, n1 = N + 1, h = 1 / q;
    const vals = new Float64Array(n1 * n1 * n1), cen = new Float64Array(N * N * N), R2 = R * R, lim = (R + 2 * h) * (R + 2 * h);
    for (let k = 0; k <= N; k++) { const z = (k - half) / q; for (let j = 0; j <= N; j++) { const y = (j - half) / q, o = (k * n1 + j) * n1, yz = y * y + z * z; for (let i = 0; i <= N; i++) { const x = (i - half) / q; vals[o + i] = x * x + yz > lim ? NaN : F(x, y, z) - t; } } }
    for (let k = 0; k < N; k++) { const z = (k + 0.5 - half) / q; for (let j = 0; j < N; j++) { const y = (j + 0.5 - half) / q, o = (k * N + j) * N, yz = y * y + z * z; for (let i = 0; i < N; i++) { const x = (i + 0.5 - half) / q; cen[o + i] = x * x + yz > lim ? NaN : F(x, y, z) - t; } } }
    let cap = 1 << 16, pos = new Float32Array(cap), nrm = new Float32Array(cap), len = 0;
    const maxStep = 0.6 * h, g = [0, 0, 0], d = [0, 0, 0];
    const P = new Float64Array(18), vv = new Float64Array(6), gid = new Float64Array(6), E = new Float64Array(12), Q = new Float64Array(15), ins = [0, 0, 0, 0], outs = [0, 0, 0, 0];
    const project = (p, o) => {
      for (let it = 0; it < 3; it++) {
        const f = F(p[o], p[o + 1], p[o + 2]) - t; if (Math.abs(f) < 1e-13) return;
        G(p[o], p[o + 1], p[o + 2], g); const g2 = g[0] * g[0] + g[1] * g[1] + g[2] * g[2]; if (g2 < 1e-14) return;
        let s = f / g2; const l = Math.abs(s) * Math.sqrt(g2); if (l > maxStep) s *= maxStep / l;
        p[o] -= s * g[0]; p[o + 1] -= s * g[1]; p[o + 2] -= s * g[2];
      }
    };
    // the crossing of the edge between lattice points a and b (ordered by their global index, so that an edge shared by
    // several tetrahedra gives the identical point each time), written to E[o..]
    const cross = (a, b, o) => {
      if (gid[a] > gid[b]) { const c = a; a = b; b = c; }
      const va = vv[a], vb = vv[b], s = va / (va - vb);
      E[o] = P[3 * a] + s * (P[3 * b] - P[3 * a]); E[o + 1] = P[3 * a + 1] + s * (P[3 * b + 1] - P[3 * a + 1]); E[o + 2] = P[3 * a + 2] + s * (P[3 * b + 2] - P[3 * a + 2]);
      if (s > 0 && s < 1) project(E, o);
    };
    // onto both F = t and |p| = R (least-norm Gauss-Newton step)
    const projectRim = (p, o) => {
      for (let it = 0; it < 4; it++) {
        const f = F(p[o], p[o + 1], p[o + 2]) - t, c = p[o] * p[o] + p[o + 1] * p[o + 1] + p[o + 2] * p[o + 2] - R2;
        G(p[o], p[o + 1], p[o + 2], g); d[0] = 2 * p[o]; d[1] = 2 * p[o + 1]; d[2] = 2 * p[o + 2];
        const a11 = g[0] * g[0] + g[1] * g[1] + g[2] * g[2], a12 = g[0] * d[0] + g[1] * d[1] + g[2] * d[2], a22 = d[0] * d[0] + d[1] * d[1] + d[2] * d[2], det = a11 * a22 - a12 * a12;
        if (det < 1e-10 * a11 * a22 || a11 < 1e-14) { const s = c / a22; p[o] -= s * d[0]; p[o + 1] -= s * d[1]; p[o + 2] -= s * d[2]; continue; }
        const l1 = (f * a22 - c * a12) / det, l2 = (c * a11 - f * a12) / det;
        let dx = l1 * g[0] + l2 * d[0], dy = l1 * g[1] + l2 * d[1], dz = l1 * g[2] + l2 * d[2]; const l = Math.hypot(dx, dy, dz); if (l > maxStep) { dx *= maxStep / l; dy *= maxStep / l; dz *= maxStep / l; }
        p[o] -= dx; p[o + 1] -= dy; p[o + 2] -= dz;
      }
    };
    const pushV = (p, o, fnx, fny, fnz) => {
      if (len + 3 > cap) { cap *= 2; const np = new Float32Array(cap), nn = new Float32Array(cap); np.set(pos); nn.set(nrm); pos = np; nrm = nn; }
      G(p[o], p[o + 1], p[o + 2], g); const m = Math.sqrt(g[0] * g[0] + g[1] * g[1] + g[2] * g[2]);
      pos[len] = p[o]; pos[len + 1] = p[o + 1]; pos[len + 2] = p[o + 2];
      if (m > 1e-6) { nrm[len] = g[0] / m; nrm[len + 1] = g[1] / m; nrm[len + 2] = g[2] / m; } else { nrm[len] = fnx; nrm[len + 1] = fny; nrm[len + 2] = fnz; }
      len += 3;
    };
    // triangle E[a], E[b], E[c] (offsets): orient by the gradient at the centroid, clip against the ball, emit
    const emit = (a, b, c) => {
      const ux = E[b] - E[a], uy = E[b + 1] - E[a + 1], uz = E[b + 2] - E[a + 2], wx = E[c] - E[a], wy = E[c + 1] - E[a + 1], wz = E[c + 2] - E[a + 2];
      let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; const ar = Math.sqrt(nx * nx + ny * ny + nz * nz);
      if (ar < 1e-12) return;
      G((E[a] + E[b] + E[c]) / 3, (E[a + 1] + E[b + 1] + E[c + 1]) / 3, (E[a + 2] + E[b + 2] + E[c + 2]) / 3, g);
      if (nx * g[0] + ny * g[1] + nz * g[2] < 0) { const s = b; b = c; c = s; nx = -nx; ny = -ny; nz = -nz; }
      nx /= ar; ny /= ar; nz /= ar;
      const dA = E[a] * E[a] + E[a + 1] * E[a + 1] + E[a + 2] * E[a + 2] - R2, dB = E[b] * E[b] + E[b + 1] * E[b + 1] + E[b + 2] * E[b + 2] - R2, dC = E[c] * E[c] + E[c + 1] * E[c + 1] + E[c + 2] * E[c + 2] - R2;
      if (dA > 0 && dB > 0 && dC > 0) return;
      if (dA <= 0 && dB <= 0 && dC <= 0) { pushV(E, a, nx, ny, nz); pushV(E, b, nx, ny, nz); pushV(E, c, nx, ny, nz); return; }
      let m = 0;
      for (let i = 0; i < 3; i++) {
        const u = i === 0 ? a : i === 1 ? b : c, w = i === 0 ? b : i === 1 ? c : a, du = i === 0 ? dA : i === 1 ? dB : dC, dw = i === 0 ? dB : i === 1 ? dC : dA;
        if (du <= 0) { Q[3 * m] = E[u]; Q[3 * m + 1] = E[u + 1]; Q[3 * m + 2] = E[u + 2]; m++; }
        if ((du <= 0) !== (dw <= 0)) {
          // |p0 + s (p1 - p0)|^2 = R^2, solved from the inside end so shared edges agree
          const i0 = du <= 0 ? u : w, i1 = du <= 0 ? w : u, ex = E[i1] - E[i0], ey = E[i1 + 1] - E[i0 + 1], ez = E[i1 + 2] - E[i0 + 2];
          const qa = ex * ex + ey * ey + ez * ez, qb = 2 * (E[i0] * ex + E[i0 + 1] * ey + E[i0 + 2] * ez), qc = E[i0] * E[i0] + E[i0 + 1] * E[i0 + 1] + E[i0 + 2] * E[i0 + 2] - R2;
          const s = qa < 1e-30 ? 0 : (-qb + Math.sqrt(Math.max(0, qb * qb - 4 * qa * qc))) / (2 * qa);
          Q[3 * m] = E[i0] + s * ex; Q[3 * m + 1] = E[i0 + 1] + s * ey; Q[3 * m + 2] = E[i0 + 2] + s * ez; projectRim(Q, 3 * m); m++;
        }
      }
      for (let i = 1; i + 1 < m; i++) {
        const b3 = 3 * i, c3 = 3 * i + 3;
        const kx = (Q[b3 + 1] - Q[1]) * (Q[c3 + 2] - Q[2]) - (Q[b3 + 2] - Q[2]) * (Q[c3 + 1] - Q[1]), ky = (Q[b3 + 2] - Q[2]) * (Q[c3] - Q[0]) - (Q[b3] - Q[0]) * (Q[c3 + 2] - Q[2]), kz = (Q[b3] - Q[0]) * (Q[c3 + 1] - Q[1]) - (Q[b3 + 1] - Q[1]) * (Q[c3] - Q[0]);
        if (kx * kx + ky * ky + kz * kz < 1e-24) continue;
        pushV(Q, 0, nx, ny, nz); pushV(Q, b3, nx, ny, nz); pushV(Q, c3, nx, ny, nz);
      }
    };
    const C0 = n1 * n1 * n1, TET = [0, 1, 2, 3, 0, 1, 3, 4, 0, 1, 4, 5, 0, 1, 5, 2];
    const setCorner = (m, i, j, k) => { const id = (k * n1 + j) * n1 + i; vv[m] = vals[id]; gid[m] = id; P[3 * m] = (i - half) / q; P[3 * m + 1] = (j - half) / q; P[3 * m + 2] = (k - half) / q; };
    const setCentre = (m, i, j, k) => { const id = (k * N + j) * N + i; vv[m] = cen[id]; gid[m] = C0 + id; P[3 * m] = (i + 0.5 - half) / q; P[3 * m + 1] = (j + 0.5 - half) / q; P[3 * m + 2] = (k + 0.5 - half) / q; };
    const face = () => {
      let neg = 0; for (let c = 0; c < 6; c++) { if (vv[c] !== vv[c]) return; if (vv[c] < 0) neg++; }
      if (neg === 0 || neg === 6) return;
      for (let tt = 0; tt < 16; tt += 4) {
        let ni = 0, no = 0;
        for (let c = 0; c < 4; c++) { const id = TET[tt + c]; if (vv[id] < 0) ins[ni++] = id; else outs[no++] = id; }
        if (ni === 0 || ni === 4) continue;
        if (ni === 1) { cross(ins[0], outs[0], 0); cross(ins[0], outs[1], 3); cross(ins[0], outs[2], 6); emit(0, 3, 6); }
        else if (ni === 3) { cross(outs[0], ins[0], 0); cross(outs[0], ins[1], 3); cross(outs[0], ins[2], 6); emit(0, 3, 6); }
        else { cross(ins[0], outs[0], 0); cross(ins[0], outs[1], 3); cross(ins[1], outs[1], 6); cross(ins[1], outs[0], 9); emit(0, 3, 6); emit(0, 6, 9); }
      }
    };
    for (let k = 0; k < N; k++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      if (cen[(k * N + j) * N + i] !== cen[(k * N + j) * N + i]) continue;
      if (i + 1 < N) { setCentre(0, i, j, k); setCentre(1, i + 1, j, k); setCorner(2, i + 1, j, k); setCorner(3, i + 1, j + 1, k); setCorner(4, i + 1, j + 1, k + 1); setCorner(5, i + 1, j, k + 1); face(); }
      if (j + 1 < N) { setCentre(0, i, j, k); setCentre(1, i, j + 1, k); setCorner(2, i, j + 1, k); setCorner(3, i + 1, j + 1, k); setCorner(4, i + 1, j + 1, k + 1); setCorner(5, i, j + 1, k + 1); face(); }
      if (k + 1 < N) { setCentre(0, i, j, k); setCentre(1, i, j, k + 1); setCorner(2, i, j, k + 1); setCorner(3, i + 1, j, k + 1); setCorner(4, i + 1, j + 1, k + 1); setCorner(5, i, j + 1, k + 1); face(); }
    }
    return { pos: pos.slice(0, len), nrm: nrm.slice(0, len), tris: len / 9, h, R };
  }
  /* the plane n . p = hgt with n = (sin phi, 0, cos phi); in-plane axes e1 = (cos phi, 0, -sin phi), e2 = (0, 1, 0) */
  const planeFrame = (phi, hgt) => { const s = Math.sin(phi), c = Math.cos(phi); return { n: [s, 0, c], e1: [c, 0, -s], e2: [0, 1, 0], o: [hgt * s, 0, hgt * c] }; };
  const planePoint = (fr, u, v) => [fr.o[0] + u * fr.e1[0] + v * fr.e2[0], fr.o[1] + u * fr.e1[1] + v * fr.e2[1], fr.o[2] + u * fr.e1[2] + v * fr.e2[2]];
  /* marching squares for g(u, v) = 0 on [-B, B]^2, vertices polished by one-dimensional secant steps along their grid edge,
     chained into polylines; keep(u, v) restricts to a region */
  function contour2(g, B, n, keep) {
    const n1 = n + 1, hgrid = (2 * B) / n, vals = new Float64Array(n1 * n1);
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) vals[j * n1 + i] = g(-B + i * hgrid, -B + j * hgrid);
    const vert = new Map(), adj = new Map();
    // edge ids: horizontal edge (i, j)-(i+1, j) is 2 (j n1 + i), vertical (i, j)-(i, j+1) is 2 (j n1 + i) + 1
    const vtx = (i, j, horiz) => {
      const id = 2 * (j * n1 + i) + (horiz ? 0 : 1);
      if (vert.has(id)) return id;
      const ax = -B + i * hgrid, ay = -B + j * hgrid, va = vals[j * n1 + i], vb = horiz ? vals[j * n1 + i + 1] : vals[(j + 1) * n1 + i];
      let lo = 0, hi = 1, flo = va, fhi = vb, s = va / (va - vb);
      const at = (w) => (horiz ? g(ax + w * hgrid, ay) : g(ax, ay + w * hgrid));
      if (va !== 0) for (let it = 0; it < 6; it++) { const fs = at(s); if (fs === 0) break; if ((fs < 0) === (flo < 0)) { lo = s; flo = fs; } else { hi = s; fhi = fs; } const ns = lo + (hi - lo) * flo / (flo - fhi); if (!(ns > lo && ns < hi)) { s = (lo + hi) / 2; } else s = ns; }
      vert.set(id, horiz ? [ax + s * hgrid, ay] : [ax, ay + s * hgrid]); return id;
    };
    const link = (a, b) => { if (a === b) return; (adj.get(a) || adj.set(a, []).get(a)).push(b); (adj.get(b) || adj.set(b, []).get(b)).push(a); };
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const a = vals[j * n1 + i] < 0, b = vals[j * n1 + i + 1] < 0, c = vals[(j + 1) * n1 + i + 1] < 0, d = vals[(j + 1) * n1 + i] < 0;
      const code = (a ? 1 : 0) | (b ? 2 : 0) | (c ? 4 : 0) | (d ? 8 : 0);
      if (code === 0 || code === 15) continue;
      const eB = () => vtx(i, j, true), eR = () => vtx(i + 1, j, false), eT = () => vtx(i, j + 1, true), eL = () => vtx(i, j, false);
      switch (code) {
        case 1: case 14: link(eL(), eB()); break;
        case 2: case 13: link(eB(), eR()); break;
        case 4: case 11: link(eR(), eT()); break;
        case 8: case 7: link(eT(), eL()); break;
        case 3: case 12: link(eL(), eR()); break;
        case 6: case 9: link(eB(), eT()); break;
        default: {
          const ctr = g(-B + (i + 0.5) * hgrid, -B + (j + 0.5) * hgrid) < 0;
          if ((code === 5) === ctr) { link(eL(), eT()); link(eB(), eR()); } else { link(eL(), eB()); link(eR(), eT()); }
        }
      }
    }
    // chain
    const used = new Set(), lines = [];
    const key = (a, b) => (a < b ? a + ':' + b : b + ':' + a);
    const walk = (start) => {
      const line = [start]; let cur = start;
      for (;;) { const nx = (adj.get(cur) || []).find((w) => !used.has(key(cur, w))); if (nx === undefined) break; used.add(key(cur, nx)); line.push(nx); cur = nx; if (cur === start) break; }
      return line;
    };
    for (const [id, nbs] of adj) if (nbs.length !== 2) for (;;) { const l = walk(id); if (l.length < 2) break; lines.push(l); }
    for (const [id] of adj) for (;;) { const l = walk(id); if (l.length < 2) break; lines.push(l); }
    const out = [];
    for (const l of lines) {
      let cur = [];
      for (const id of l) { const p = vert.get(id); if (!keep || keep(p[0], p[1])) cur.push(p); else { if (cur.length > 1) out.push(cur); cur = []; } }
      if (cur.length > 1) out.push(cur);
    }
    return out;
  }
  const sliceCurve = (si, t, phi, hgt, n = 150, R = RCLIP) => {
    const fr = planeFrame(phi, hgt), F = SURF[si].F, rho2 = R * R - hgt * hgt;
    if (rho2 <= 0) return { fr, lines: [], rho: 0 };
    const g = (u, v) => { const p = planePoint(fr, u, v); return F(p[0], p[1], p[2]) - t; };
    return { fr, rho: Math.sqrt(rho2), g, lines: contour2(g, R, n, (u, v) => u * u + v * v <= rho2 * 1.0005) };
  };
  /* the quadric x^2 + y^2 - z^2 = t cut by the plane: cos(2 phi) u^2 + v^2 + 2 h sin(2 phi) u - h^2 cos(2 phi) - t = 0 */
  function conicSlice(t, phi, hgt) {
    const A = Math.cos(2 * phi), Bc = 2 * hgt * Math.sin(2 * phi), C0 = -hgt * hgt * A - t, eps = 1e-9;
    if (Math.abs(A) < eps) {
      if (Math.abs(Bc) > eps) return { A, Bc, C0, type: 'parabola' };
      return { A, Bc, C0, type: t > eps ? 'parallel' : t < -eps ? 'empty' : 'double' };
    }
    const K = t + (hgt * hgt) / A;   // A (u + h sin 2phi / A)^2 + v^2 = K
    if (A > 0) return { A, Bc, C0, K, type: K > eps ? 'ellipse' : K < -eps ? 'empty' : 'point' };
    return { A, Bc, C0, K, type: Math.abs(K) < eps ? 'lines' : 'hyperbola' };
  }

  /* ---- 3. Bezout ---- */
  const cx = {
    add: (a, b) => [a[0] + b[0], a[1] + b[1]], sub: (a, b) => [a[0] - b[0], a[1] - b[1]], mul: (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]],
    div: (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; }, abs: (a) => Math.hypot(a[0], a[1]),
  };
  const pmul = (a, b) => { const o = new Array(a.length + b.length - 1).fill(0); for (let i = 0; i < a.length; i++) for (let j = 0; j < b.length; j++) o[i + j] += a[i] * b[j]; return o; };
  const ppow = (a, k) => { let o = [1]; for (let i = 0; i < k; i++) o = pmul(o, a); return o; };
  const peval = (c, z) => { let r = [0, 0]; for (let i = c.length - 1; i >= 0; i--) r = cx.add(cx.mul(r, z), [c[i], 0]); return r; };
  // curve B: monomials [i, j, coefficient] of F(x, y), degree n
  const CURVES = [
    { key: 'parabola', deg: 2, mono: [[2, 0, 1], [0, 1, -1], [0, 0, -1]] },                 // x^2 - y - 1
    { key: 'hyperbola', deg: 2, mono: [[1, 1, 1], [0, 0, -1]] },                            // xy - 1
    { key: 'circle', deg: 2, mono: [[2, 0, 1], [0, 2, 1], [0, 0, -4]] },                    // x^2 + y^2 - 4
    { key: 'nodal', deg: 3, mono: [[0, 2, 1], [3, 0, -1], [2, 0, -1]] },                    // y^2 - x^3 - x^2
  ];
  const curveF = (ci, x, y) => CURVES[ci].mono.reduce((s, m) => s + m[2] * x ** m[0] * y ** m[1], 0);
  // homogeneous F(X, Y, Z) at complex arguments
  const curveFh = (ci, X, Y, Z) => { const n = CURVES[ci].deg; let s = [0, 0]; const pw = (z, k) => { let r = [1, 0]; for (let i = 0; i < k; i++) r = cx.mul(r, z); return r; }; for (const m of CURVES[ci].mono) s = cx.add(s, cx.mul([m[2], 0], cx.mul(pw(X, m[0]), cx.mul(pw(Y, m[1]), pw(Z, n - m[0] - m[1]))))); return s; };
  /* curve A as a map from the projective line: with s = 1 the coordinates are polynomials in tau = t / s.
     line: (px + cos th tau, py + sin th tau, 1); circle: (cx (1 + tau^2) + r (1 - tau^2), cy (1 + tau^2) + 2 r tau, 1 + tau^2) */
  const paramA = (A) => {
    if (A.kind === 0) { const c = Math.cos(A.ang), s = Math.sin(A.ang); return { deg: 1, X: [A.px, Math.abs(c) < 1e-12 ? 0 : c], Y: [A.py, Math.abs(s) < 1e-12 ? 0 : s], Z: [1, 0] }; }
    return { deg: 2, X: [A.px + A.rad, 0, A.px - A.rad], Y: [A.py, 2 * A.rad, A.py], Z: [1, 0, 1] };
  };
  const padTo = (c, n) => { const o = c.slice(); while (o.length < n + 1) o.push(0); return o; };
  // the binary form G(1, tau) = F(X(tau), Y(tau), Z(tau)) as coefficients g[0..d], d = deg A * deg B
  function bezoutForm(A, ci) {
    const pa = paramA(A), B = CURVES[ci], n = B.deg, d = pa.deg * n; let g = new Array(d + 1).fill(0);
    for (const m of B.mono) { const term = pmul(pmul(ppow(pa.X, m[0]), ppow(pa.Y, m[1])), ppow(pa.Z, n - m[0] - m[1])); for (let i = 0; i < term.length; i++) g[i] += m[2] * term[i]; }
    return { g, d, pa };
  }
  // all complex roots of a real polynomial (Durand-Kerner, then Newton polish)
  function polyRoots(c) {
    const n = c.length - 1; if (n < 1) return [];
    const a = c.map((x) => x / c[n]), R0 = 1 + Math.max(...a.slice(0, n).map(Math.abs));
    let z = Array.from({ length: n }, (_, k) => [R0 * 0.6 * Math.cos(0.4 + (TAU * k) / n), R0 * 0.6 * Math.sin(0.4 + (TAU * k) / n)]);
    for (let it = 0; it < 400; it++) {
      let move = 0;
      for (let i = 0; i < n; i++) {
        let den = [1, 0]; for (let j = 0; j < n; j++) if (j !== i) den = cx.mul(den, cx.sub(z[i], z[j]));
        if (cx.abs(den) < 1e-300) continue;
        const dz = cx.div(peval(a, z[i]), den); z[i] = cx.sub(z[i], dz); move = Math.max(move, cx.abs(dz));
      }
      if (move < 1e-15) break;
    }
    return z;
  }
  /* intersections of A and B in the complex projective plane, with multiplicities.
     Returns { total, common, pts: [{ tau, inf, mult, X, Y, Z, x, y, real, atInfinity }] } */
  function bezout(A, ci) {
    const { g, d, pa } = bezoutForm(A, ci), scale = Math.max(...g.map(Math.abs));
    if (scale < 1e-12) return { total: Infinity, common: true, d, pts: [], g };
    let top = d; while (top > 0 && Math.abs(g[top]) < 1e-10 * scale) top--;
    const roots = polyRoots(g.slice(0, top + 1));
    // cluster equal roots
    const cl = [];
    for (const z of roots) {
      const hit = cl.find((c) => cx.abs(cx.sub(c.tau, z)) < 2e-4 * (1 + cx.abs(z)));
      if (hit) { hit.sum = cx.add(hit.sum, z); hit.mult++; hit.tau = [hit.sum[0] / hit.mult, hit.sum[1] / hit.mult]; } else cl.push({ tau: z.slice(), sum: z.slice(), mult: 1 });
    }
    const pts = [];
    const X = padTo(pa.X, pa.deg), Y = padTo(pa.Y, pa.deg), Z = padTo(pa.Z, pa.deg);
    for (const c of cl) {
      if (Math.abs(c.tau[1]) < 1e-6 * (1 + Math.abs(c.tau[0]))) c.tau[1] = 0;
      const Xv = peval(X, c.tau), Yv = peval(Y, c.tau), Zv = peval(Z, c.tau), m = Math.max(cx.abs(Xv), cx.abs(Yv));
      const atInf = cx.abs(Zv) < 1e-6 * Math.max(m, 1e-12);
      const p = { tau: c.tau, inf: false, mult: c.mult, X: Xv, Y: Yv, Z: Zv, atInfinity: atInf };
      if (!atInf) { const x = cx.div(Xv, Zv), y = cx.div(Yv, Zv); p.x = x; p.y = y; p.real = Math.abs(x[1]) < 1e-6 * (1 + Math.abs(x[0])) && Math.abs(y[1]) < 1e-6 * (1 + Math.abs(y[0])); }
      else { // real when the direction (X : Y) is real up to a complex factor
        const w = cx.abs(Xv) > cx.abs(Yv) ? cx.div(Yv, Xv) : cx.div(Xv, Yv); p.real = Math.abs(w[1]) < 1e-6; p.dir = cx.abs(Xv) > cx.abs(Yv) ? [1, w[0]] : [w[0], 1]; }
      pts.push(p);
    }
    if (top < d) { // the point (s : t) = (0 : 1), tau = infinity: the leading coefficients of X, Y, Z
      const Xv = [X[pa.deg], 0], Yv = [Y[pa.deg], 0], Zv = [Z[pa.deg], 0], atInf = Math.abs(Zv[0]) < 1e-12;
      const p = { tau: [Infinity, 0], inf: true, mult: d - top, X: Xv, Y: Yv, Z: Zv, atInfinity: atInf, real: true };
      if (!atInf) { p.x = [Xv[0] / Zv[0], 0]; p.y = [Yv[0] / Zv[0], 0]; } else p.dir = [Xv[0], Yv[0]];
      pts.push(p);
    }
    const count = (f) => pts.filter(f).reduce((s, p) => s + p.mult, 0);
    return { total: d, common: false, d, g, pts, realAffine: count((p) => p.real && !p.atInfinity), realInf: count((p) => p.real && p.atInfinity), complexAffine: count((p) => !p.real && !p.atInfinity), complexInf: count((p) => !p.real && p.atInfinity) };
  }
  // real points of curve B for drawing: arrays of polylines inside |x|, |y| <= W
  function curveBPts(ci, W) {
    const key = CURVES[ci].key, S = (lo, hi, n, f) => Array.from({ length: n + 1 }, (_, i) => f(lo + ((hi - lo) * i) / n));
    if (key === 'parabola') { const m = Math.sqrt(W + 1); return [S(-m, m, 160, (x) => [x, x * x - 1])]; }
    if (key === 'hyperbola') return [S(Math.log(1 / W), Math.log(W), 160, (u) => [Math.exp(u), Math.exp(-u)]), S(Math.log(1 / W), Math.log(W), 160, (u) => [-Math.exp(u), -Math.exp(-u)])];
    if (key === 'circle') return [S(0, TAU, 200, (u) => [2 * Math.cos(u), 2 * Math.sin(u)])];
    // nodal cubic: the lines y = m x through the node give x = m^2 - 1, y = m (m^2 - 1)
    let m = 2; for (let i = 0; i < 60; i++) m -= (m * (m * m - 1) - W) / (3 * m * m - 1);
    return [S(-m, m, 240, (u) => [u * u - 1, u * (u * u - 1)])];
  }

  const M = { cubicP, cubicDP, cubicF, cubicGrad, discCubic, cubicDisc, snapAB, cubicRoots, cubicSingular, cubicCurve, cubicKind,
    SURF, RCLIP, surfSingular, surfMesh, planeFrame, planePoint, contour2, sliceCurve, conicSlice,
    cx, CURVES, curveF, curveFh, paramA, bezoutForm, polyRoots, bezout, curveBPts };
  (window.LabModels = window.LabModels || {})['algebraic-varieties'] = M;
  /* ================= 1. plane curves and their singular points ================= */
  const KIND = {
    node: ['node', '結節点'], cusp: ['cusp', '尖点'], isolated: ['isolated point', '孤立点'],
  };
  D['plane-curve-singularities'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const [a, b] = snapAB(v.a, v.b), W = 3.4;
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The real points of \(y^2=(x+a)(x^2-b)\). Grey arrows are the gradient \(\nabla f\), which is perpendicular to the curve wherever it is not zero. A gold point is singular: \(f\) and both partial derivatives vanish there.`, tx`\(y^2=(x+a)(x^2-b)\) の実点です。灰色の矢印は勾配 \(\nabla f\) で、0 でないところでは曲線に垂直です。金色の点は特異点で、そこでは \(f\) と二つの偏微分がすべて 0 になります。`));
      const g1 = L.h('div', '', c1), ah = L.h('div', '', c1);
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The parameter plane. The curve is singular exactly on the discriminant \(b\,(a^2-b)=0\): the line \(b=0\) and the parabola \(b=a^2\), which touch at the cusp. Drag the gold point.`, tx`パラメータ平面です。曲線が特異になるのは、ちょうど判別式 \(b\,(a^2-b)=0\) の上、つまり直線 \(b=0\) と放物線 \(b=a^2\) の上で、両者は尖点のところで接します。金色の点をドラッグしてください。`));
      const g2 = L.h('div', '', c2), leg = L.h('div', '', ctx.host);

      const f = L.fig(g1, { x: [-W, W], y: [-W, W], equal: true, xlabel: tx`\(x\)`, ylabel: tx`\(y\)`, maxH: 460 });
      f.field((x, y) => cubicGrad(a, b, x, y), { n: 15, c: 'muted' });
      f.rect(-W, W - 0.62, 0.62, 0.62, { c: 'plate', fill: 'plate', fo: 1, nostroke: true, layer: 'under' });
      const drawCurve = (aa, bb, o) => { for (const piece of cubicCurve(aa, bb, W + 0.2)) f.line(piece.closed ? [...piece.pts, piece.pts[0]] : piece.pts, o); };
      drawCurve(a, b, { c: 'c1', w: 2.8 });
      const sing = cubicSingular(a, b);
      for (const s of sing) {
        if (s.type === 'node') for (const sg of [1, -1]) f.seg([s.x - 1.3, -sg * s.slope * 1.3], [s.x + 1.3, sg * s.slope * 1.3], { c: 'c2', w: 1.6, dash: '5 4' });
        if (s.type === 'cusp') f.seg([s.x - 1.1, 0], [s.x + 1.3, 0], { c: 'c2', w: 1.6, dash: '5 4' });
        f.dot(s.x, 0, { c: 'hl', r: 6.5, layer: 'main' });
        f.text(s.x, 0, T(...KIND[s.type]), s.type === 'node' && s.slope > 1.05 ? { anchor: 'start', dx: 14, dy: -7, small: true, layer: 'main' } : { dy: -16, small: true, layer: 'main' });
      }

      const fp = L.fig(g2, { x: [-2.25, 2.25], y: [-1.3, 4.45], aspect: 1, maxH: 460, xlabel: tx`\(a\)`, ylabel: tx`\(b\)` });
      fp.line([[0, 0], [2.25, 0]], { c: 'c2', w: 2.4 }); fp.line([[-2.25, 0], [0, 0]], { c: 'c4', w: 2.4 });
      fp.line(L.sample(-2.11, 0, 80, (x) => [x, x * x]), { c: 'c2', w: 2.4 }); fp.line(L.sample(0, 2.11, 80, (x) => [x, x * x]), { c: 'c4', w: 2.4 });
      fp.dot(0, 0, { c: 'ink', r: 4.5, layer: 'main' });
      fp.text(0, 0, T('cusp', '尖点'), { anchor: 'start', dx: 8, dy: 18, small: true, layer: 'main' });
      fp.text(0, 3.3, T('smooth: oval and branch', '滑らか：卵形と枝'), { anchor: 'start', dx: 8, small: true, layer: 'main' });
      fp.text(-1.15, -0.7, T('smooth: one piece', '滑らか：一つながり'), { small: true, layer: 'main' });
      fp.handle(a, b, { c: 'hl', label: T('parameters a, b', 'パラメータ a, b'), bounds: [-2, 2, -1, 4], onDrag: (x, y) => {
        const aa = Math.round(x * 10) / 10; let bb = Math.round(y * 100) / 100;
        if (Math.abs(y - aa * aa) < 0.1) bb = aa * aa; else if (Math.abs(y) < 0.08) bb = 0;
        ctx.set('a', aa, true); ctx.set('b', bb);
      } });

      // sweep b through the discriminant at this a
      const B0 = -1, B1 = 4;
      st.anim = L.animator(ah, (dt, t, lab) => {
        const fr = Math.min(1, t / 8); f.clear('over'); fp.clear('over');
        if (fr >= 1) { lab.textContent = T(`b = ${fmt(b, 2)}`, `b = ${fmt(b, 2)}`); return false; }
        const bb = snapAB(a, Math.round((B0 + (B1 - B0) * fr) * 100) / 100)[1];
        for (const piece of cubicCurve(a, bb, W + 0.2)) f.line(piece.closed ? [...piece.pts, piece.pts[0]] : piece.pts, { c: 'c3', w: 2.4, layer: 'over' });
        for (const s of cubicSingular(a, bb)) f.dot(s.x, 0, { c: 'hl', r: 6, layer: 'over' });
        fp.dot(a, bb, { c: 'c3', r: 5.5, layer: 'over' });
        const k = cubicKind(a, bb);
        lab.textContent = `b = ${fmt(bb, 2)}` + (KIND[k] ? T(`: ${KIND[k][0]}`, `：${KIND[k][1]}`) : '');
        return true;
      }, { autoplay: false, once: true, initialT: 99, playLabel: T('Sweep b', 'b を動かす') });

      L.legend(leg, [{ c: 'c1', label: T(tx`the curve \(f=0\)`, tx`曲線 \(f=0\)`) }, { c: 'hl', kind: 'dot', label: T('singular point', '特異点') }, { c: 'c2', label: T('discriminant: node (and its two tangent lines)', '判別式：結節点（とその 2 本の接線）') }, { c: 'c4', label: T('discriminant: isolated real point', '判別式：孤立した実点') }, { c: 'c3', label: T('curve during the sweep', '動かしている途中の曲線') }]);
      const kind = cubicKind(a, b), roots = cubicRoots(a, b), disc = cubicDisc(a, b);
      const sgn = (x) => (x < 0 ? '-' : '+') + fmt(Math.abs(x), 2);
      ctx.readout([
        { k: T('equation', '方程式'), v: tx`\(y^2=(x${sgn(a)})(x^2${sgn(-b)})\)` },
        { k: T(tx`discriminant \(4b\,(a^2-b)^2\)`, tx`判別式 \(4b\,(a^2-b)^2\)`), v: tx`\(${fmt(disc, 4)}\)`, tone: disc === 0 ? 'warn' : 'good' },
        { k: T(tx`real roots of \(p(x)\)`, tx`\(p(x)\) の実根`), v: tx`\(${roots.map((x) => fmt(x, 3)).join(',\\ ')}\)` },
        { k: T('singular points', '特異点'), v: sing.length ? sing.map((s) => tx`\((${fmt(s.x, 2)},\,0)\)`).join(' ') + ' ' + T(...KIND[sing[0].type]) : T('none', 'なし'), tone: 'key' },
        ...(sing.length ? [{ k: tx`\(p''(x_0)\)`, v: tx`\(${fmt(sing[0].pp, 2)}\)` }] : []),
      ], kind === 'node' ? T(tx`A node: two branches cross with tangent lines \(y=\pm\sqrt{p''(x_0)/2}\,(x-x_0)\). The lowest-order part of \(f\) at the point is a product of two different real lines.`, tx`結節点です。二つの枝が接線 \(y=\pm\sqrt{p''(x_0)/2}\,(x-x_0)\) をもって交わります。この点での \(f\) の最低次の部分は、異なる二つの実直線の積です。`)
        : kind === 'cusp' ? T(tx`A cusp: \(y^2=x^3\). The lowest-order part of \(f\) is \(y^2\), a double line, so both branches leave along the same tangent.`, tx`尖点 \(y^2=x^3\) です。\(f\) の最低次の部分は二重直線 \(y^2\) なので、二つの枝は同じ接線に沿って出ていきます。`)
          : kind === 'isolated' ? T(tx`An isolated real point. Over \(\mathbb C\) it is still a node: the two tangent lines have slopes \(\pm\sqrt{p''(x_0)/2}\), which are imaginary here, so only the crossing point itself is real.`, tx`孤立した実点です。\(\mathbb C\) 上ではこれも結節点です。2 本の接線の傾き \(\pm\sqrt{p''(x_0)/2}\) がここでは虚数になるので、交点だけが実点として残ります。`)
            : T(tx`Smooth: the gradient is non-zero at every point of the curve, so each point has a tangent line, and the curve is a one-dimensional manifold there.`, tx`滑らかです。曲線上のどの点でも勾配が 0 でないので、各点に接線があり、曲線はそこで 1 次元の多様体になっています。`));
    },
  };

  /* ================= 2. surfaces as level sets, and plane sections (3D) ================= */
  const R3 = RCLIP, CAM3 = [[5.6, -8.4, 4.6], [5.6, -8.4, 4.6], [7.4, -5.6, 6.6]];
  const SURF_TEX = [
    (t) => tx`x^2+y^2-z^2=${fmt(t, 2)}`,
    (t) => tx`x^2+y^2+z^2-2xyz-1=${fmt(t, 2)}`,
    (t) => tx`x^2-y^2z=${fmt(t, 2)}`,
  ];
  const CONIC = {
    ellipse: ['ellipse', '楕円'], hyperbola: ['hyperbola', '双曲線'], parabola: ['parabola', '放物線'], lines: ['two lines that cross', '交わる 2 直線'],
    point: ['a single real point', '実点は 1 点だけ'], empty: ['no real points', '実点なし'], parallel: ['two parallel lines', '平行な 2 直線'], double: ['a double line', '二重直線'],
  };
  const snapT = (t) => { const r = Math.round(t * 100) / 100; return Math.abs(r) < 1e-9 ? 0 : r; };
  const rimPoint = (phi, hgt) => [hgt * Math.sin(phi), -Math.sqrt(Math.max(0, R3 * R3 - hgt * hgt)), hgt * Math.cos(phi)];
  // singular points of the surface that lie on the cutting plane, in plane coordinates
  const singOnPlane = (si, t, fr, hgt) => {
    const sg = surfSingular(si, t), out = { pts: [], line: null };
    for (const p of sg.pts) if (Math.abs(p[0] * fr.n[0] + p[2] * fr.n[2] - hgt) < 1e-9) out.pts.push([p[0] * fr.e1[0] + p[2] * fr.e1[2], p[1]]);
    if (sg.line) {
      if (Math.abs(fr.n[2]) < 1e-9) { if (Math.abs(hgt) < 1e-9) out.line = true; }
      else { const z = hgt / fr.n[2]; if (Math.abs(z) <= R3) out.pts.push([z * fr.e1[2], 0]); }
    }
    return out;
  };
  D['surface-level-sets'] = {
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
        st.leg = L.h('div', '', st.frame);
      }
      const si = clamp(Math.round(v.surf), 0, 2), t = snapT(v.t), phi = v.tilt * DEG, hgt = Math.round(v.hgt * 100) / 100, S0 = SURF[si];
      const sl = sliceCurve(si, t, phi, hgt, 170), fr = sl.fr, sg = surfSingular(si, t), sop = singOnPlane(si, t, fr, hgt);
      const con = si === 0 ? conicSlice(t, phi, hgt) : null;
      st.cur = { si, t, phi, hgt, sl, sg };
      L.setText(st.cap1, T(tx`The real points of \(${SURF_TEX[si](t)}\) inside a ball of radius ${fmt(R3, 2)}. The blue face looks toward \(F>t\), the teal face toward \(F<t\); gold marks the singular locus. Drag the gold handle on the rim of the grey plane to slide the plane; drag elsewhere to rotate.`, tx`半径 ${fmt(R3, 2)} の球の内側にある \(${SURF_TEX[si](t)}\) の実点です。青い面は \(F>t\) の側、青緑の面は \(F<t\) の側を向き、金色は特異点集合です。灰色の平面の縁にある金色のハンドルをドラッグすると平面が動き、それ以外の場所をドラッグすると回転します。`));
      L.setText(st.cap2, T(tx`The cutting plane seen face on, with coordinates \((u,v)\) in the plane. Substituting the plane into the equation leaves a polynomial in \(u,v\) of degree at most ${S0.deg}: a plane curve. The dashed circle is the edge of the ball.`, tx`切断平面を正面から見た図で、\((u,v)\) は平面内の座標です。平面の式を方程式に代入すると、\(u,v\) の次数 ${S0.deg} 以下の多項式が残ります。つまり平面曲線です。破線の円は球の縁です。`));

      // the section
      st.g2.replaceChildren();
      const f2 = L.fig(st.g2, { x: [-R3 * 1.06, R3 * 1.06], y: [-R3 * 1.06, R3 * 1.06], equal: true, maxH: 440, xlabel: tx`\(u\)`, ylabel: tx`\(v\)` });
      if (sl.rho > 0) {
        f2.line(L.sample(0, TAU, 160, (w) => [sl.rho * Math.cos(w), sl.rho * Math.sin(w)]), { c: 'muted', w: 1.3, dash: '4 4' });
        for (const ln of sl.lines) f2.line(ln, { c: 'c2', w: 2.8 });
        if (con && con.type === 'double') f2.seg([-sl.rho, 0], [sl.rho, 0], { c: 'c2', w: 2.8 });
        if (con && con.type === 'point' && !sop.pts.length) f2.dot(-hgt * Math.sin(2 * phi) / con.A, 0, { c: 'c2', r: 5, layer: 'main' });
        if (sop.line) f2.seg([-sl.rho, 0], [sl.rho, 0], { c: 'hl', w: 3.2 });
        for (const p of sop.pts) if (p[0] * p[0] + p[1] * p[1] <= sl.rho * sl.rho + 1e-9) f2.dot(p[0], p[1], { c: 'hl', r: 6, layer: 'main' });
      }
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c1', kind: 'fill', label: T(tx`the surface \(F=t\)`, tx`曲面 \(F=t\)`) }, { c: 'hl', kind: 'dot', label: T(tx`singular locus: \(F=t\) and \(\nabla F=0\)`, tx`特異点集合：\(F=t\) かつ \(\nabla F=0\)`) }, { c: 'c2', label: T('the plane section', '平面による切り口') }, { c: 'muted', kind: 'fill', label: T('the cutting plane', '切断平面') }]);

      // readout
      const sgText = sg.line ? T(tx`the whole \(z\) axis`, tx`\(z\) 軸全体`) : sg.pts.length ? sg.pts.map((p) => tx`\((${p.join(',')})\)`).join(' ') : T('none: smooth', 'なし：滑らか');
      const critText = si === 0 ? tx`\(0\)` : si === 1 ? T(tx`\(-1\) (the origin), \(0\) (four points)`, tx`\(-1\)（原点）、\(0\)（4 点）`) : T(tx`\(0\) (the \(z\) axis)`, tx`\(0\)（\(z\) 軸）`);
      let secText, note;
      if (si === 0) {
        secText = T(...CONIC[con.type]);
        note = t === 0 ? T(tx`The cone: the gradient \((2x,2y,-2z)\) vanishes only at the origin, which lies on the surface exactly when \(t=0\). Tilt the plane past \(45^\circ\) and the section turns from an ellipse into a hyperbola, through a parabola.`, tx`円錐です。勾配 \((2x,2y,-2z)\) が 0 になるのは原点だけで、原点が曲面にのるのはちょうど \(t=0\) のときです。平面を \(45^\circ\) より大きく傾けると、切り口は放物線を経て楕円から双曲線に変わります。`)
          : t > 0 ? T(tx`A hyperboloid of one sheet, smooth everywhere: the only critical point of \(F\) has value \(0\ne t\). The neck has radius \(\sqrt t=${fmt(Math.sqrt(t), 3)}\).`, tx`一葉双曲面で、至るところ滑らかです。\(F\) のただ一つの臨界点の値は \(0\ne t\) だからです。くびれの半径は \(\sqrt t=${fmt(Math.sqrt(t), 3)}\) です。`)
            : T(tx`A hyperboloid of two sheets, smooth everywhere. The sheets are \(${fmt(2 * Math.sqrt(-t), 3)}\) apart; they meet, and a singular point is born, as \(t\to0\).`, tx`二葉双曲面で、至るところ滑らかです。二つの葉は \(${fmt(2 * Math.sqrt(-t), 3)}\) だけ離れていて、\(t\to0\) で出会い、特異点が生まれます。`);
      } else if (si === 1) {
        secText = T('plane cubic', '平面 3 次曲線');
        note = t === 0 ? T(tx`The Cayley cubic: four nodes at the corners of a tetrahedron, the most a cubic surface can have. Near each one the surface looks like the cone \(x^2+y^2=z^2\). It contains nine lines, among them the six edges of the tetrahedron.`, tx`ケーリーの 3 次曲面です。四面体の頂点に 4 個の結節点があり、これは 3 次曲面がもてる最大の個数です。各結節点の近くで曲面は円錐 \(x^2+y^2=z^2\) のように見えます。この曲面は 9 本の直線を含み、そのうち 6 本は四面体の辺です。`)
          : t === -1 ? T(tx`At \(t=-1\) the central piece has shrunk to the origin, an isolated real point: \(F+1=x^2+y^2+z^2-2xyz\) is positive on a punctured neighbourhood of it. Only the four distant horns remain.`, tx`\(t=-1\) では中央の部分が原点 1 点に縮み、孤立した実点になります。その近くでは原点を除いて \(F+1=x^2+y^2+z^2-2xyz\) が正だからです。残るのは遠くの 4 本の角だけです。`)
            : t > 0 ? T(tx`Smooth: each node has opened into a neck that joins the central piece to a horn, the same change as the cone becoming a hyperboloid of one sheet.`, tx`滑らかです。それぞれの結節点が開いて、中央の部分と角をつなぐくびれになりました。円錐が一葉双曲面になるのと同じ変化です。`)
              : T(tx`Smooth: the central piece is a closed oval surface, separated from the four horns, the same change as the cone becoming a hyperboloid of two sheets.`, tx`滑らかです。中央の部分は閉じた卵形の曲面で、4 本の角から離れています。円錐が二葉双曲面になるのと同じ変化です。`);
      } else {
        secText = T('plane cubic', '平面 3 次曲線');
        note = t === 0 ? T(tx`The Whitney umbrella. The gradient \((2x,-2yz,-y^2)\) vanishes along the whole \(z\) axis: for \(z>0\) two sheets cross there, and for \(z<0\) the axis is all there is, a real curve stuck to a real surface. The singular locus has dimension 1.`, tx`ホイットニーの傘です。勾配 \((2x,-2yz,-y^2)\) は \(z\) 軸全体で 0 になります。\(z>0\) ではそこで 2 枚の面が交わり、\(z<0\) では軸だけが残ります。実曲面に実曲線がくっついた形です。特異点集合の次元は 1 です。`)
          : T(tx`Smooth: \(\nabla F=0\) forces \(x=y=0\), and there \(F=0\ne t\), so no point of this level is singular. The crossing of the two sheets has come apart.`, tx`滑らかです。\(\nabla F=0\) なら \(x=y=0\) で、そこでは \(F=0\ne t\) なので、この等位面に特異点はありません。2 枚の面の交わりはほどけています。`);
      }
      if (sl.rho > 0 && !sl.lines.length && !sop.pts.length && !sop.line && !(con && (con.type === 'double' || con.type === 'point' || con.type === 'empty'))) secText += T(', no real points inside the ball', '、球の内側に実点なし');
      ctx.readout([
        { k: T('equation, degree', '方程式、次数'), v: tx`\(${SURF_TEX[si](t)}\), ` + T(`degree ${S0.deg}`, `${S0.deg} 次`) },
        { k: T(tx`critical values of \(F\)`, tx`\(F\) の臨界値`), v: critText },
        { k: T('real singular points', '実特異点'), v: sgText, tone: sg.line || sg.pts.length ? 'warn' : 'good' },
        { k: T(tx`plane \(x\sin\varphi+z\cos\varphi=h\)`, tx`平面 \(x\sin\varphi+z\cos\varphi=h\)`), v: tx`\(\varphi=${fmt(v.tilt, 0)}^\circ,\ h=${fmt(hgt, 2)}\)` },
        { k: T('section', '切り口'), v: secText, tone: 'key' },
      ], note);

      const draw2dFallback = () => {
        st.v3.replaceChildren();
        const ff = L.fig(st.v3, { x: [-R3 * 1.06, R3 * 1.06], y: [-R3 * 1.06, R3 * 1.06], equal: true, maxH: 460, xlabel: tx`\(x\)`, ylabel: tx`\(z\)` });
        ff.line(L.sample(0, TAU, 160, (w) => [R3 * Math.cos(w), R3 * Math.sin(w)]), { c: 'muted', w: 1.3, dash: '4 4' });
        for (const ln of contour2((x, z) => S0.F(x, 0, z) - t, R3, 170, (x, z) => x * x + z * z <= R3 * R3 * 1.0005)) ff.line(ln, { c: 'c1', w: 2.6 });
        if (sg.line) ff.seg([0, -R3], [0, R3], { c: 'hl', w: 3 });
        for (const p of sg.pts) if (Math.abs(p[1]) < 1e-9) ff.dot(p[0], p[2], { c: 'hl', r: 6, layer: 'main' });
        const rho = Math.sqrt(Math.max(0, R3 * R3 - hgt * hgt));
        ff.seg([fr.o[0] - rho * fr.e1[0], fr.o[2] - rho * fr.e1[2]], [fr.o[0] + rho * fr.e1[0], fr.o[2] + rho * fr.e1[2]], { c: 'c2', w: 2.2 });
        ff.handle(fr.o[0], fr.o[2], { c: 'hl', label: T('plane offset h', '平面の位置 h'), onDrag: (x, z) => ctx.set('hgt', clamp(Math.round((x * fr.n[0] + z * fr.n[2]) * 20) / 20, -2.5, 2.5)) });
        L.setText(st.cap1, T(tx`The section of \(${SURF_TEX[si](t)}\) by the plane \(y=0\) (blue) inside a ball of radius ${fmt(R3, 2)}, with the cutting plane seen edge on (orange) and the singular locus in gold. Drag the gold point to slide the plane.`, tx`半径 ${fmt(R3, 2)} の球の内側で、\(${SURF_TEX[si](t)}\) を平面 \(y=0\) で切った切り口（青）です。オレンジは真横から見た切断平面、金色は特異点集合です。金色の点をドラッグすると平面が動きます。`));
      };

      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.98, maxH: 580, camera: [5.6, -8.4, 4.6], target: [0, 0, 0], fov: 34,
        label: T('3D algebraic surface with a cutting plane. Drag to rotate, drag the gold handle to slide the plane.', '切断平面のある 3D の代数曲面。ドラッグで回転、金色のハンドルをドラッグすると平面が動きます。'),
        init(S) {
          st.flat = false; st.S = S; st.meshKey = null; st.camSi = 0; clearTimeout(st.fineTimer);
          const THREE = S.THREE;
          const geo = new THREE.BufferGeometry();
          st.front = new THREE.Mesh(geo, S.mat('c1', { side: THREE.FrontSide, rough: 0.42, coat: 0.45, coatRough: 0.22 }));
          st.back = new THREE.Mesh(geo, S.mat('c3', { side: THREE.BackSide, rough: 0.42, coat: 0.45, coatRough: 0.22 }));
          st.front.castShadow = st.back.castShadow = true; st.front.frustumCulled = st.back.frustumCulled = false;
          S.add(st.front); S.add(st.back);
          st.plane = S.disc([0, 0, 0], [0, 0, 1], R3, { c: 'muted', opacity: 0.2, rough: 0.6, coat: 0 });
          st.rim = S.lines([], { c: 'muted', opacity: 0.85, w: 1.6 });
          st.curve = S.lines([], { c: 'c2', opacity: 1, w: 3.4 });
          st.dots = S.points([[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]], { c: 'hl', r: 0.085, max: 4, glow: 0.25 });
          st.axisTube = S.tube([[0, 0, -R3], [0, 0, R3]], { r: 0.03, c: 'hl', glow: 0.25 });
          S.axes({ len: R3 + 0.35, r: 0.01 });
          st.hdl = S.handle(rimPoint(phi, hgt), { c: 'hl', r: 0.11, sphere: [[0, 0, 0], R3], label: tx`\(h\)`, onDrag: (q) => {
            const c = st.cur, hh = clamp(Math.round((q.x * Math.sin(c.phi) + q.z * Math.cos(c.phi)) * 20) / 20, -2.5, 2.5);
            ctx.set('hgt', hh); return rimPoint(c.phi, hh);
          } });
          st.hdl.castShadow = false;
        },
        update(S) {
          const c = st.cur, THREE = S.THREE, key = c.si + ':' + c.t;
          if (st.camSi !== c.si) { st.camSi = c.si; S.look(CAM3[c.si], [0, 0, 0], true); }
          const build = (q) => {
            const m = surfMesh(c.si, c.t, q), g = new THREE.BufferGeometry();
            g.setAttribute('position', new THREE.BufferAttribute(m.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(m.nrm, 3));
            g.computeBoundingBox(); g.computeBoundingSphere();
            st.front.geometry.dispose(); st.front.geometry = g; st.back.geometry = g; S.invalidate();
          };
          if (st.meshKey !== key) {
            const first = st.meshKey === null; st.meshKey = key; clearTimeout(st.fineTimer);
            build(first ? 16 : 8);
            if (first) S.fitStage(); else st.fineTimer = setTimeout(() => { if (st.S === S && st.meshKey === key) build(16); }, 170);
          }
          const frm = c.sl.fr, rho = Math.sqrt(Math.max(1e-6, R3 * R3 - c.hgt * c.hgt));
          st.plane.position.set(frm.o[0], frm.o[1], frm.o[2]); st.plane.lookAt(frm.o[0] + frm.n[0], frm.o[1] + frm.n[1], frm.o[2] + frm.n[2]); st.plane.scale.setScalar(rho / R3);
          const rimPts = L.sample(0, TAU, 120, (w) => planePoint(frm, rho * Math.cos(w), rho * Math.sin(w))), rimSeg = [];
          for (let i = 0; i + 1 < rimPts.length; i++) rimSeg.push([rimPts[i], rimPts[i + 1]]);
          st.rim.update(rimSeg);
          const segs = [];
          for (const ln of c.sl.lines) for (let i = 0; i + 1 < ln.length; i++) segs.push([planePoint(frm, ln[i][0], ln[i][1]), planePoint(frm, ln[i + 1][0], ln[i + 1][1])]);
          st.curve.update(segs);
          const far = [0, 0, -60];
          st.dots.update([0, 1, 2, 3].map((i) => c.sg.pts[i] || far)); st.dots.visible = c.sg.pts.length > 0;
          st.axisTube.visible = c.sg.line;
          st.hdl.at(rimPoint(c.phi, c.hgt));
          S.invalidate();
        },
        fallback() { st.flat = true; draw2dFallback(); },
      });
      if (st.flat) draw2dFallback();
    },
  };

  /* ================= 3. Bezout's theorem ================= */
  const W3 = 4.3;
  const B_TEX = [tx`y=x^2-1`, tx`xy=1`, tx`x^2+y^2=4`, tx`y^2=x^2(x+1)`];
  function clipLineBox(p, d, B) {
    let t0 = -1e9, t1 = 1e9;
    for (let k = 0; k < 2; k++) {
      if (Math.abs(d[k]) < 1e-12) { if (Math.abs(p[k]) > B) return null; continue; }
      let a = (-B - p[k]) / d[k], b = (B - p[k]) / d[k]; if (a > b) [a, b] = [b, a];
      t0 = Math.max(t0, a); t1 = Math.min(t1, b);
    }
    return t0 < t1 ? [[p[0] + t0 * d[0], p[1] + t0 * d[1]], [p[0] + t1 * d[0], p[1] + t1 * d[1]]] : null;
  }
  // the complex tau plane squeezed into the unit disc: w = tau / (1 + |tau|), tau = infinity on the rim
  const squeeze = (tau) => { if (!Number.isFinite(tau[0])) return [1, 0]; const m = Math.hypot(tau[0], tau[1]); return [tau[0] / (1 + m), tau[1] / (1 + m)]; };
  D['bezout-intersections'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const kind = Math.round(v.kind), ci = clamp(Math.round(v.cb), 0, 3), A0 = { kind, px: Math.round(v.px * 100) / 100, py: Math.round(v.py * 100) / 100, ang: v.ang * DEG, rad: v.rad };
      const res = bezout(A0, ci), degA = kind === 0 ? 1 : 2, degB = CURVES[ci].deg;
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The real affine plane: the fixed curve \(${B_TEX[ci]}\) (blue, degree ${degB}) and a ${kind === 0 ? 'line' : 'circle'} you can move (orange, degree ${degA}). Gold points are their real intersections, with the multiplicity where it is more than 1. Drag the two orange handles.`, tx`実アフィン平面です。固定された曲線 \(${B_TEX[ci]}\)（青、${degB} 次）と、動かせる${kind === 0 ? '直線' : '円'}（オレンジ、${degA} 次）があります。金色の点は実交点で、重複度が 1 より大きいときはそれも示します。オレンジ色の二つのハンドルをドラッグしてください。`));
      const g1 = L.h('div', '', c1), ah = L.h('div', '', c1);
      L.setText(L.h('p', 'lab-cap', c2), T(tx`All ${degA * degB} intersections. The orange curve is traced by a parameter \(\tau\); putting it into the blue equation gives a polynomial \(G(\tau)\) of degree ${degA * degB}, and each root is one intersection. The disc is the complex \(\tau\) plane squeezed so that \(\tau=\infty\) is the rim (schematic scale); real points of the orange curve are on the horizontal diameter.`, tx`${degA * degB} 個の交点すべてです。オレンジの曲線はパラメータ \(\tau\) でたどれます。これを青い曲線の方程式に代入すると ${degA * degB} 次の多項式 \(G(\tau)\) になり、その根の一つ一つが交点です。円板は複素 \(\tau\) 平面を、\(\tau=\infty\) が縁にくるように縮めたものです（目盛りは模式的です）。オレンジの曲線の実点は水平な直径の上にあります。`));
      const g2 = L.h('div', '', c2), leg = L.h('div', '', ctx.host);

      const f = L.fig(g1, { x: [-W3, W3], y: [-W3, W3], equal: true, maxH: 460, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
      for (const ln of curveBPts(ci, W3 + 0.3)) f.line(ln, { c: 'c1', w: 2.6 });
      const fd = L.fig(g2, { x: [-1.22, 1.22], y: [-1.22, 1.22], equal: true, axes: false, grid: false, maxH: 460 });
      fd.circle(0, 0, 1, { c: 'muted', w: 1.4, fill: 'plate', fo: 0.5 });
      fd.seg([-1, 0], [1, 0], { c: 'muted', w: 1.2 }); fd.seg([0, -1], [0, 1], { c: 'muted', w: 1, dash: '3 4' });
      for (const [tv, lb] of [[-3, '−3'], [-1, '−1'], [1, '1'], [3, '3']]) { const w = squeeze([tv, 0])[0]; fd.seg([w, -0.02], [w, 0.02], { c: 'muted', w: 1.2 }); fd.text(w, 0, lb, { dy: 20, small: true, layer: 'main', c: 'muted' }); }
      fd.text(1, 0, tx`\(\tau=\infty\)`, { anchor: 'start', dx: 6, dy: -8, small: true, layer: 'main', c: 'muted' });
      fd.text(0, 0.5, tx`\(i\)`, { anchor: 'end', dx: -14, dy: 4, small: true, layer: 'main', c: 'muted' }); fd.text(0, -0.5, tx`\(-i\)`, { anchor: 'end', dx: -14, dy: 4, small: true, layer: 'main', c: 'muted' });
      fd.seg([-0.02, 0.5], [0.02, 0.5], { c: 'muted', w: 1.2 }); fd.seg([-0.02, -0.5], [0.02, -0.5], { c: 'muted', w: 1.2 });
      fd.text(0, 1, T('imaginary', '虚'), { dy: -8, small: true, layer: 'main', c: 'muted' });

      const drawA = (A, r) => {
        f.clear('over'); fd.clear('over');
        if (A.kind === 0) { const sg = clipLineBox([A.px, A.py], [Math.cos(A.ang), Math.sin(A.ang)], W3 + 0.3); if (sg) f.seg(sg[0], sg[1], { c: 'c2', w: 2.4, layer: 'over' }); }
        else f.circle(A.px, A.py, A.rad, { c: 'c2', w: 2.4, layer: 'over' });
        if (r.common) return;
        for (const p of r.pts) {
          if (p.real && !p.atInfinity) { f.dot(p.x[0], p.y[0], { c: 'hl', r: 6, layer: 'over' }); if (p.mult > 1) f.text(p.x[0], p.y[0], tx`\(\times${p.mult}\)`, { anchor: 'start', dx: 9, dy: -8, layer: 'over' }); }
          const w = squeeze(p.tau), c = p.atInfinity ? 'c2' : p.real ? 'hl' : 'c4';
          fd.dot(w[0], w[1], { c, r: 6.5, hollow: p.atInfinity, layer: 'over' });
          if (p.mult > 1) fd.text(w[0], w[1], tx`\(\times${p.mult}\)`, { anchor: w[0] > 0.8 ? 'end' : 'start', dx: w[0] > 0.8 ? -9 : 9, dy: -8, layer: 'over' });
        }
      };
      const P2 = kind === 0 ? [A0.px + 1.6 * Math.cos(A0.ang), A0.py + 1.6 * Math.sin(A0.ang)] : [A0.px + A0.rad * Math.SQRT1_2, A0.py + A0.rad * Math.SQRT1_2];
      f.handle(A0.px, A0.py, { c: 'c2', label: kind === 0 ? T('point on the line', '直線上の点') : T('centre of the circle', '円の中心'), bounds: [-3, 3, -3, 3], snap: 0.05, onDrag: (x, y) => { ctx.set('px', x, true); ctx.set('py', y); } });
      f.handle(P2[0], P2[1], { c: 'c2', r: 6, label: kind === 0 ? T('direction of the line', '直線の向き') : T('radius of the circle', '円の半径'), onDrag: (x, y) => {
        if (kind === 0) { let an = Math.atan2(y - A0.py, x - A0.px) / DEG; an = ((Math.round(an) % 180) + 180) % 180; ctx.set('ang', an); }
        else ctx.set('rad', clamp(Math.round(Math.hypot(x - A0.px, y - A0.py) * 20) / 20, 0.3, 3));
      } });

      // slide the curve across and back, and watch the roots move
      const nrmDir = kind === 0 ? [-Math.sin(A0.ang), Math.cos(A0.ang)] : [1, 0];
      st.anim = L.animator(ah, (dt, t, lab) => {
        const fr = Math.min(1, t / 12);
        if (fr >= 1) { drawA(A0, res); lab.textContent = T('home position', '元の位置'); return false; }
        const off = 3 * Math.sin(TAU * fr), A = { ...A0, px: A0.px + off * nrmDir[0], py: A0.py + off * nrmDir[1] }, r = bezout(A, ci);
        drawA(A, r);
        lab.textContent = r.common ? '' : T(`real ${r.realAffine}, at infinity ${r.realInf + r.complexInf}, complex ${r.complexAffine}`, `実 ${r.realAffine}、無限遠 ${r.realInf + r.complexInf}、複素 ${r.complexAffine}`);
        return true;
      }, { autoplay: false, once: true, initialT: 99, playLabel: T('Slide it across', '横切らせる') });

      L.legend(leg, [{ c: 'c1', label: T(tx`fixed curve, degree \(n=${degB}\)`, tx`固定された曲線、次数 \(n=${degB}\)`) }, { c: 'c2', label: T(tx`movable curve, degree \(m=${degA}\)`, tx`動かせる曲線、次数 \(m=${degA}\)`) }, { c: 'hl', kind: 'dot', label: T('real intersection', '実交点') }, { c: 'c4', kind: 'dot', label: T('complex intersection (one of a conjugate pair)', '複素交点（共役な対の一方）') }, { c: 'c2', kind: 'dot', label: T('intersection at infinity (ring)', '無限遠での交点（輪）') }]);
      if (res.common) { ctx.readout([{ k: T('intersections', '交点'), v: T('infinitely many', '無限個'), tone: 'warn' }], T('The two curves share a whole component, so Bézout\'s theorem does not apply: it needs curves with no common component.', '二つの曲線が成分をまるごと共有しているので、ベズーの定理は使えません。定理には、共通成分をもたないという条件が必要です。')); return; }
      const inf = res.realInf + res.complexInf, maxM = Math.max(...res.pts.map((p) => p.mult));
      const circ = kind === 1 && CURVES[ci].key === 'circle';
      ctx.readout([
        { k: tx`\(m\cdot n\)`, v: tx`\(${degA}\cdot${degB}=${degA * degB}\)` },
        { k: T('real points in the picture', '図の中の実交点'), v: tx`\(${res.realAffine}\)`, tone: 'key' },
        { k: T('at infinity', '無限遠'), v: tx`\(${inf}\)` },
        { k: T('complex, not real', '実でない複素交点'), v: tx`\(${res.complexAffine}\)` },
        { k: T('total with multiplicity', '重複度をこめた合計'), v: tx`\(${res.realAffine}+${inf}+${res.complexAffine}=${res.realAffine + inf + res.complexAffine}\)`, tone: 'good' },
        { k: T('largest multiplicity', '最大の重複度'), v: tx`\(${maxM}\)` },
      ], circ ? T(tx`Two circles never meet in more than 2 real points, although \(2\cdot2=4\): every circle passes through the same two points at infinity, \((1:i:0)\) and \((1:-i:0)\), and they sit at \(\tau=\pm i\) whatever you do.`, tx`\(2\cdot2=4\) なのに、二つの円が 3 個以上の実点で交わることはありません。どの円も同じ二つの無限遠点 \((1:i:0)\) と \((1:-i:0)\) を通るからで、この 2 点は何をしても \(\tau=\pm i\) にあります。`)
        : maxM > 1 ? T(tx`A root of multiplicity ${maxM}: ${maxM === 2 ? 'two' : 'three'} intersections have run together. Move the curve slightly and they separate again, either along the real diameter or off it as a conjugate pair.`, tx`重複度 ${maxM} の根です。${maxM === 2 ? '2' : '3'} 個の交点が一つに重なっています。曲線を少し動かすとまた分かれ、実の直径に沿って離れるか、共役な対として直径から外れます。`)
          : inf > 0 ? T('An intersection has gone to infinity: the curves approach each other in a common direction without ever meeting in the affine plane. In the projective plane they meet there.', '交点が無限遠に行っています。二つの曲線は同じ方向に近づいていきますが、アフィン平面では出会いません。射影平面ではそこで交わります。')
            : res.complexAffine > 0 ? T('Real intersections disappear two at a time: two real roots collide on the diameter and leave it as a complex-conjugate pair. The total never changes.', '実交点は 2 個ずつ消えます。二つの実根が直径の上でぶつかり、複素共役な対になって直径を離れます。合計は決して変わりません。')
              : T('Every intersection is real and in the picture, so you can count all of them by eye.', '交点がすべて実で図の中にあるので、目で全部数えられます。'));
    },
  };
})();
