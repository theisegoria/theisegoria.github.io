'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;

  /* ---------------- models (no DOM) ----------------
   * Points of the unit sphere are unit vectors in R^3, with z towards the north pole and longitude measured east from x.
   * 1. A spherical triangle ABC has sides a = angle(B, C), b, c (central angles) and angles alpha, beta, gamma between the
   *    tangent vectors of its sides. Girard: area = alpha + beta + gamma - pi on the unit sphere. The proof: the two great
   *    circles through A cut the sphere into four lunes, and the pair of opposite lunes containing the triangle (a double
   *    lune) has area 4 alpha. The three double lunes cover the sphere once, except the triangle and its antipodal copy,
   *    which they cover three times, so 4 (alpha + beta + gamma) = 4 pi + 4 area. An independent formula (Van Oosterom and
   *    Strackee): tan(E / 2) = |A . (B x C)| / (1 + A.B + B.C + C.A). The spherical law of cosines:
   *    cos a = cos b cos c + sin b sin c cos alpha. Hammer's projection is equal-area, so it shows the double lunes with
   *    their true areas.
   * 2. Routes on a spherical Earth of radius 6371 km. The great circle is the shortest path (central angle by the haversine
   *    formula). The rhumb line keeps a constant course theta: on Mercator's map x = lambda, y = psi(phi) = ln tan(pi/4 + phi/2)
   *    it is a straight line, so tan theta = d lambda / d psi, and its length is R |d phi| / |cos theta| (R cos phi |d lambda|
   *    along a parallel). Clairaut: cos phi sin theta is constant along a great circle.
   * 3. Polyhedra with their vertices on the sphere, projected radially. Edges go to great-circle arcs, faces to spherical
   *    polygons of area sum(angles) - (n - 2) pi. Around each vertex the angles add to 2 pi, so the areas add to
   *    2 pi V - 2 pi E + 2 pi F, and since they tile the sphere this is 4 pi: Euler's formula V - E + F = 2 (Legendre's proof).
   *    The flat solid carries the same total in its angle defects 2 pi - sum(angles) (Descartes).
   */
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = (a) => Math.hypot(a[0], a[1], a[2]);
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const neg = (a) => [-a[0], -a[1], -a[2]];
  const unit = (a) => { const n = norm(a) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };
  const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const fromLL = (lonDeg, latDeg) => { const l = lonDeg * DEG, p = latDeg * DEG; return [Math.cos(p) * Math.cos(l), Math.cos(p) * Math.sin(l), Math.sin(p)]; };
  const toLL = (v) => { const u = unit(v); return [Math.atan2(u[1], u[0]) / DEG, Math.asin(clamp(u[2], -1, 1)) / DEG]; };
  // central angle between two directions, accurate for tiny and for nearly antipodal pairs
  const arc = (a, b) => Math.atan2(norm(cross(a, b)), dot(a, b));
  const slerp = (a, b, t) => { const w = arc(a, b); if (w < 1e-12) return a.slice(); const s = Math.sin(w); return add(mul(a, Math.sin((1 - t) * w) / s), mul(b, Math.sin(t * w) / s)); };
  const gcPath = (a, b, n = 96) => Array.from({ length: n + 1 }, (_, i) => slerp(a, b, i / n));
  // the full great circle through two points
  const greatCircle = (a, b, n = 180) => { const u = unit(a), w = unit(cross(cross(a, b), a)); return Array.from({ length: n + 1 }, (_, i) => { const t = (TAU * i) / n; return add(mul(u, Math.cos(t)), mul(w, Math.sin(t))); }); };
  // the angle at A between the great-circle arcs AB and AC
  const vertexAngle = (A, B, C) => { const tB = sub(B, mul(A, dot(A, B))), tC = sub(C, mul(A, dot(A, C))); return Math.atan2(norm(cross(tB, tC)), dot(tB, tC)); };

  /* ---- 1. triangles, lunes, Girard ---- */
  function triangle(A, B, C) {
    const a = arc(B, C), b = arc(C, A), c = arc(A, B);
    const al = vertexAngle(A, B, C), be = vertexAngle(B, C, A), ga = vertexAngle(C, A, B);
    const det = dot(A, cross(B, C));
    const Eoost = 2 * Math.atan2(Math.abs(det), 1 + dot(A, B) + dot(B, C) + dot(C, A));
    return { a, b, c, al, be, ga, E: al + be + ga - PI, Eoost, det };
  }
  const lawCos = (b, c, al) => Math.cos(b) * Math.cos(c) + Math.sin(b) * Math.sin(c) * Math.cos(al);
  // the equilateral triangle with side s: circumradius rho with cos s = (3 cos^2 rho - 1) / 2, angle cos A = cos s / (1 + cos s)
  const equiRho = (s) => Math.acos(Math.sqrt(clamp((2 * Math.cos(s) + 1) / 3, 0, 1)));
  const equiAngle = (s) => Math.acos(clamp(Math.cos(s) / (1 + Math.cos(s)), -1, 1));
  const G0 = unit([0.62, -0.58, 0.5]);
  function equilateral(s, G = G0, up = [0, 0, 1]) {
    const g = unit(G), e1 = unit(sub(up, mul(g, dot(up, g)))), e2 = cross(g, e1), r = equiRho(s);
    return [90, 210, 330].map((d) => { const t = d * DEG; return unit(add(mul(g, Math.cos(r)), mul(add(mul(e1, Math.cos(t)), mul(e2, Math.sin(t))), Math.sin(r)))); });
  }
  // the three sides as oriented normals: nAB . p >= 0 on the side of AB that holds C, and so on
  function sides(A, B, C) {
    const o = (n, p) => (dot(n, p) < 0 ? neg(n) : n);
    return { nAB: o(cross(A, B), C), nBC: o(cross(B, C), A), nCA: o(cross(C, A), B) };
  }
  // which double lunes contain p: bit 1 the lune at A (between circles AB and CA), bit 2 at B, bit 4 at C; 7 on the triangle or its antipode
  const lunes = (N, p) => { const s1 = dot(N.nAB, p) >= 0, s2 = dot(N.nBC, p) >= 0, s3 = dot(N.nCA, p) >= 0; return (s1 === s3 ? 1 : 0) | (s1 === s2 ? 2 : 0) | (s2 === s3 ? 4 : 0); };
  const inTriangle = (N, p) => dot(N.nAB, p) >= 0 && dot(N.nBC, p) >= 0 && dot(N.nCA, p) >= 0;
  // nearly uniform points on the sphere (Fibonacci lattice), for area by counting
  const fib = (n) => Array.from({ length: n }, (_, i) => { const z = 1 - (2 * i + 1) / n, r = Math.sqrt(1 - z * z), t = i * PI * (3 - Math.sqrt(5)); return [r * Math.cos(t), r * Math.sin(t), z]; });
  function coverage(A, B, C, n = 60000) {
    const N = sides(A, B, C), P = fib(n), f = [0, 0, 0], k = 4 * PI / n; let tri = 0, three = 0, once = 0;
    for (const p of P) { const m = lunes(N, p); if (m & 1) f[0] += k; if (m & 2) f[1] += k; if (m & 4) f[2] += k; if (inTriangle(N, p)) tri += k; if (m === 7) three += k; else if (m === 1 || m === 2 || m === 4) once += k; }
    return { lune: f, tri, three, once };
  }
  // Hammer's equal-area projection of the whole sphere onto the ellipse x^2/8 + y^2/2 <= 1 (area 4 pi)
  const hammer = (lon, lat) => { const d = Math.sqrt(1 + Math.cos(lat) * Math.cos(lon / 2)); return [(2 * Math.SQRT2 * Math.cos(lat) * Math.sin(lon / 2)) / d, (Math.SQRT2 * Math.sin(lat)) / d]; };
  const hammerInv = (x, y) => { const q = 1 - (x / 4) ** 2 - (y / 2) ** 2; if (q < 0.5) return null; const z = Math.sqrt(q); return [2 * Math.atan2(z * x, 2 * (2 * z * z - 1)), Math.asin(clamp(z * y, -1, 1))]; };
  // a frame that puts direction G at longitude -90 degrees on the equator (and -G at +90)
  function frameFor(G) {
    const g = unit(G); let z = [0, 0, 1]; if (Math.abs(dot(z, g)) > 0.95) z = [1, 0, 0];
    const ez = unit(sub(z, mul(g, dot(z, g)))), ey = neg(g), ex = cross(ey, ez);
    return { ex, ey, ez };
  }
  const toFrame = (F, p) => [Math.atan2(dot(p, F.ey), dot(p, F.ex)), Math.asin(clamp(dot(p, F.ez), -1, 1))];
  const fromFrame = (F, lon, lat) => { const c = Math.cos(lat); return add(add(mul(F.ex, c * Math.cos(lon)), mul(F.ey, c * Math.sin(lon))), mul(F.ez, Math.sin(lat))); };

  /* ---- 2. routes on the Earth ---- */
  const RE = 6371;
  const merc = (phi) => Math.log(Math.tan(PI / 4 + phi / 2));
  const gd = (psi) => Math.atan(Math.sinh(psi));
  const wrap180 = (x) => { let y = ((x + 180) % 360 + 360) % 360 - 180; if (y === -180) y = 180; return y; };
  const wrapPi = (x) => { let y = ((x + PI) % TAU + TAU) % TAU - PI; if (y <= -PI) y += TAU; return y; };
  const CITY = {
    syd: { en: 'Sydney', ja: 'シドニー', lat: -33.8688, lon: 151.2093 }, scl: { en: 'Santiago', ja: 'サンティアゴ', lat: -33.4489, lon: -70.6693 },
    mel: { en: 'Melbourne', ja: 'メルボルン', lat: -37.8136, lon: 144.9631 }, tyo: { en: 'Tokyo', ja: '東京', lat: 35.6762, lon: 139.6503 },
    lon: { en: 'London', ja: 'ロンドン', lat: 51.5072, lon: -0.1276 }, nyc: { en: 'New York', ja: 'ニューヨーク', lat: 40.7128, lon: -74.006 },
  };
  const ROUTES = [['syd', 'scl'], ['mel', 'tyo'], ['lon', 'tyo'], ['lon', 'nyc']];
  // latitudes and longitudes in degrees; distances in km on a sphere of radius R
  function route(lat1, lon1, lat2, lon2, R = RE) {
    const p1 = lat1 * DEG, p2 = lat2 * DEG, dl = wrapPi((lon2 - lon1) * DEG);
    const h = Math.sin((p2 - p1) / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2, theta = 2 * Math.asin(Math.sqrt(clamp(h, 0, 1)));
    const course0 = Math.atan2(Math.sin(dl) * Math.cos(p2), Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl));
    const back = Math.atan2(Math.sin(-dl) * Math.cos(p1), Math.cos(p2) * Math.sin(p1) - Math.sin(p2) * Math.cos(p1) * Math.cos(dl)), course1 = wrapPi(back + PI);
    const dpsi = merc(p2) - merc(p1), q = Math.abs(dpsi) > 1e-12 ? (p2 - p1) / dpsi : Math.cos(p1);
    const rhumb = R * Math.sqrt((p2 - p1) ** 2 + q * q * dl * dl), rCourse = Math.atan2(dl, dpsi);
    const clairaut = Math.cos(p1) * Math.sin(course0);
    const path = gcPath(fromLL(lon1, lat1), fromLL(lon2, lat2), 120);
    let far = 0; for (const p of path) if (Math.abs(p[2]) > Math.abs(far)) far = p[2];
    return { theta, gc: R * theta, course0, course1, rhumb, rCourse, dl, dpsi, clairaut, vertexLat: Math.acos(clamp(Math.abs(clairaut), 0, 1)), farLat: Math.asin(clamp(far, -1, 1)), path };
  }
  // the rhumb line as points [lon, lat] in degrees: lambda and psi both linear in the parameter
  function rhumbLL(lat1, lon1, lat2, lon2, n = 120) {
    const p1 = lat1 * DEG, p2 = lat2 * DEG, dl = wrapPi((lon2 - lon1) * DEG), s1 = merc(p1), s2 = merc(p2);
    return Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [lon1 + (dl * t) / DEG, (Math.abs(s2 - s1) > 1e-12 ? gd(s1 + (s2 - s1) * t) : p1 + (p2 - p1) * t) / DEG]; });
  }
  const pathLength = (P, R = 1) => { let s = 0; for (let i = 1; i < P.length; i++) s += norm(sub(P[i], P[i - 1])); return s * R; };
  // the course (clockwise from north) of a path at point p moving towards q
  const courseAt = (p, q) => { const ll = toLL(p), l = ll[0] * DEG, f = ll[1] * DEG, e = [-Math.sin(l), Math.cos(l), 0], nn = [-Math.sin(f) * Math.cos(l), -Math.sin(f) * Math.sin(l), Math.cos(f)], d = sub(q, p); return Math.atan2(dot(d, e), dot(d, nn)); };
  // the unit tangent at a point heading on course c
  const headingVec = (latDeg, lonDeg, c) => { const l = lonDeg * DEG, f = latDeg * DEG, e = [-Math.sin(l), Math.cos(l), 0], nn = [-Math.sin(f) * Math.cos(l), -Math.sin(f) * Math.sin(l), Math.cos(f)]; return add(mul(nn, Math.cos(c)), mul(e, Math.sin(c))); };

  /* ---- 3. polyhedra on the sphere ---- */
  const GR = (1 + Math.sqrt(5)) / 2;
  function solidPoints(k) {
    const sgn = [1, -1], P = [];
    const cyc = (a, b, c) => { P.push([a, b, c], [c, a, b], [b, c, a]); };
    if (k === 0) return [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]];
    if (k === 1) { for (const x of sgn) for (const y of sgn) for (const z of sgn) P.push([x, y, z]); return P; }
    if (k === 2) return [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
    if (k === 3) { for (const x of sgn) for (const y of sgn) for (const z of sgn) P.push([x, y, z]); for (const y of sgn) for (const z of sgn) cyc(0, y / GR, z * GR); return P; }
    if (k === 4) { for (const y of sgn) for (const z of sgn) cyc(0, y, z * GR); return P; }
    // truncated icosahedron: the points one third of the way along each edge of the icosahedron
    const I = solidPoints(4), e2 = 4;
    for (let i = 0; i < I.length; i++) for (let j = 0; j < I.length; j++) { if (i === j) continue; const d = sub(I[i], I[j]); if (Math.abs(dot(d, d) - e2) < 1e-9) P.push(lerp3(I[i], I[j], 1 / 3)); }
    return P;
  }
  // the faces of the convex hull of points on a sphere, each listed counterclockwise seen from outside
  function hullFaces(V) {
    const n = V.length, seen = new Set(), F = [];
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
      let nv = cross(sub(V[j], V[i]), sub(V[k], V[i])); if (norm(nv) < 1e-9) continue; nv = unit(nv);
      let d = dot(nv, V[i]); if (d < 0) { nv = neg(nv); d = -d; }
      let okp = true; for (let m = 0; m < n && okp; m++) if (dot(nv, V[m]) > d + 1e-7) okp = false;
      if (!okp) continue;
      const mem = []; for (let m = 0; m < n; m++) if (Math.abs(dot(nv, V[m]) - d) < 1e-6) mem.push(m);
      const key = mem.join(','); if (seen.has(key)) continue; seen.add(key);
      const c = unit(mem.reduce((s, m) => add(s, V[m]), [0, 0, 0])), u = unit(sub(V[mem[0]], mul(c, dot(c, V[mem[0]])))), w = cross(nv, u);
      mem.sort((a, b) => Math.atan2(dot(V[a], w), dot(V[a], u)) - Math.atan2(dot(V[b], w), dot(V[b], u)));
      F.push(mem);
    }
    return F;
  }
  const SOLID_CACHE = [];
  function solid(k) {
    if (SOLID_CACHE[k]) return SOLID_CACHE[k];
    // turned a little so that no face or vertex points straight at the viewer
    const ca = Math.cos(1.2), sa = Math.sin(1.2), cb = Math.cos(0.2), sb = Math.sin(0.2);
    const turn = ([x, y, z]) => { const x1 = ca * x - sa * y, y1 = sa * x + ca * y; return [x1, cb * y1 - sb * z, sb * y1 + cb * z]; };
    const V = solidPoints(k).map(unit).map(turn), F = hullFaces(V), Es = new Set();
    for (const f of F) f.forEach((a, i) => { const b = f[(i + 1) % f.length]; Es.add(a < b ? `${a},${b}` : `${b},${a}`); });
    const E = [...Es].map((s) => s.split(',').map(Number));
    return (SOLID_CACHE[k] = { V, F, E });
  }
  // spherical polygon areas, angle sums at the vertices, and the totals of Legendre's ledger
  function tilingStats(V, F) {
    const angSum = V.map(() => 0), areas = [];
    let allAngles = 0, nMinus2 = 0;
    for (const f of F) {
      const n = f.length; let s = 0;
      for (let i = 0; i < n; i++) { const th = vertexAngle(V[f[i]], V[f[(i + n - 1) % n]], V[f[(i + 1) % n]]); angSum[f[i]] += th; s += th; }
      areas.push(s - (n - 2) * PI); allAngles += s; nMinus2 += (n - 2) * PI;
    }
    const nE = F.reduce((s, f) => s + f.length, 0) / 2;
    return { areas, angSum, allAngles, nMinus2, total: areas.reduce((s, a) => s + a, 0), V: V.length, E: nE, F: F.length };
  }
  // the angle defects of the flat solid (each face fanned from its centroid, so the surface stays closed after a vertex moves)
  const angle3 = (p, a, b) => { const u = sub(a, p), w = sub(b, p); return Math.atan2(norm(cross(u, w)), dot(u, w)); };
  function flatDefects(V, F) {
    const s = V.map(() => 0), centre = [];
    for (const f of F) {
      const n = f.length, c = mul(f.reduce((q, m) => add(q, V[m]), [0, 0, 0]), 1 / n); let cs = 0;
      for (let i = 0; i < n; i++) { const a = V[f[i]], b = V[f[(i + 1) % n]], pv = V[f[(i + n - 1) % n]]; s[f[i]] += angle3(a, pv, c) + angle3(a, c, b); cs += angle3(c, a, b); }
      centre.push(TAU - cs);
    }
    return { vertex: s.map((x) => TAU - x), centre };
  }
  const inflate = (q, t) => lerp3(q, unit(q), t);

  const LAND = [[-167,65,-160,71,-140,70,-120,70,-100,72,-85,70,-80,63,-95,58,-90,57,-82,53,-78,58,-70,61,-64,60,-56,52,-60,47,-66,44,-70,41,-75,37,-76,35,-81,31,-80,25,-82,27,-84,30,-90,30,-97,27,-98,22,-95,18,-91,19,-87,21,-88,16,-84,15,-83,10,-79,9,-80,7,-86,12,-92,15,-105,20,-112,29,-115,31,-110,23,-117,32,-121,35,-124,40,-124,46,-123,49,-130,54,-134,58,-140,60,-150,61,-152,58,-158,57,-165,60],
    [-73,78,-60,82,-30,83,-20,80,-20,70,-30,68,-42,60,-50,64,-55,70,-68,76],
    [-80,9,-75,11,-72,12,-62,11,-52,5,-50,0,-44,-2,-35,-5,-35,-9,-39,-13,-41,-22,-48,-26,-53,-34,-57,-36,-62,-39,-65,-45,-68,-52,-70,-55,-74,-50,-75,-42,-73,-36,-71,-28,-70,-18,-76,-14,-81,-6,-80,-1,-78,2,-77,7],
    [-10,36,-9,43,-2,44,-5,48,-1,49,4,52,8,54,10,54,14,54,20,55,22,58,30,60,30,65,33,66,40,68,44,66,55,69,70,73,80,73,100,77,112,74,130,72,140,72,160,70,170,70,180,67,180,65,170,60,163,58,160,53,156,51,155,57,142,59,135,54,141,51,140,46,133,43,129,41,127,38,126,35,122,40,118,38,122,37,120,32,122,29,118,24,110,21,108,21,106,18,109,12,105,9,103,10,100,13,100,8,103,1,100,3,98,8,98,16,94,17,91,22,87,21,80,16,80,10,77,8,73,16,70,21,67,25,62,25,57,26,56,24,59,22,52,17,44,12,43,15,39,21,35,28,33,30,34,32,36,36,27,37,26,40,23,40,22,37,20,40,19,42,13,45,16,41,18,40,16,38,12,38,12,42,8,44,3,43,-1,37,-5,36],
    [5,58,10,59,12,56,16,56,19,60,17,62,21,65,25,66,30,70,25,71,16,69,12,65,5,62],
    [-17,21,-17,15,-12,8,-8,4,-2,5,5,6,9,4,10,-1,12,-6,13,-12,12,-18,15,-27,18,-34,22,-34,27,-33,32,-29,35,-24,35,-18,40,-15,40,-10,39,-6,42,-1,48,5,51,11,44,11,43,13,38,18,33,28,32,31,25,32,20,31,15,32,10,34,10,37,3,37,-2,35,-6,36,-10,30,-14,26],
    [44,-25,47,-25,50,-15,49,-12,44,-17],
    [114,-22,114,-26,115,-34,118,-35,124,-34,130,-32,135,-35,138,-35,140,-38,145,-39,150,-37,153,-31,153,-25,149,-21,146,-18,145,-15,142,-11,141,-17,136,-15,137,-12,132,-11,129,-15,126,-14,122,-18],
    [130,31,132,34,135,34,140,35,141,38,142,41,140,42,141,45,145,44,143,42,140,40,139,36,136,36,133,35],
    [-5,50,1,51,2,53,-1,55,-2,57,-3,59,-6,58,-5,55,-3,54,-5,52], [-10,52,-6,52,-6,55,-8,55,-10,54],
    [95,5,98,4,104,-2,106,-6,102,-4,96,2], [109,1,111,-3,116,-4,119,1,117,7,113,4], [105,-6,114,-8,106,-7],
    [131,-1,138,-2,147,-6,150,-10,143,-9,138,-8,132,-4], [172,-34,178,-38,176,-41,172,-41,167,-46,170,-46,174,-41],
    [-24,65,-14,66,-14,64,-22,63], [120,18,122,18,124,12,126,7,122,7,120,13], [80,10,82,7,80,6], [-85,22,-74,20,-78,22], [121,25,122,24,120,22],
    [-72,19,-68,19,-70,18], [118,-8,124,-9,120,-10], [119,-2,125,1,121,-5], [142,53,143,46,141,49], [10,80,25,80,20,77]
  ];

  const M = { dot, cross, norm, unit, add, sub, mul, fromLL, toLL, arc, slerp, gcPath, greatCircle, vertexAngle, triangle, lawCos, equiRho, equiAngle, equilateral, G0, sides, lunes, inTriangle, fib, coverage,
    hammer, hammerInv, frameFor, toFrame, fromFrame, RE, merc, gd, wrap180, wrapPi, CITY, ROUTES, route, rhumbLL, pathLength, courseAt, headingVec,
    solidPoints, hullFaces, solid, tilingStats, flatDefects, inflate };
  (window.LabModels = window.LabModels || {})['spherical-geometry'] = M;

  /* ================= shared drawing helpers ================= */
  const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const dg = (r, d = 1) => (r / DEG).toFixed(d);
  const kmTeX = (x) => String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g, '{,}');
  const IVORY = [236, 231, 220];
  const narrow = (ctx) => (ctx.host.clientWidth || 900) < 620;
  // a polyline of sphere points drawn through a map projection, broken wherever the map's longitude jumps across its seam
  function drawThrough(f, pts, toLonLat, project, o) {
    let seg = [], prev = null;
    for (const p of pts) {
      const ll = toLonLat(p);
      if (prev !== null && Math.abs(ll[0] - prev) > PI) { if (seg.length > 1) f.line(seg, o); seg = []; }
      seg.push(project(ll[0], ll[1])); prev = ll[0];
    }
    if (seg.length > 1) f.line(seg, o);
  }

  /* ================= 1. Girard's theorem: angle excess, area and the three lunes (3D) ================= */
  const LT = ['c1', 'c2', 'c3'], VN = ['A', 'B', 'C'], GK = [tx`\alpha`, tx`\beta`, tx`\gamma`];
  const TW = 768, TH = 384;
  D['sph-girard'] = {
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
      const s = clamp(Math.round(v.s), 5, 119), lk = clamp(Math.round(v.lune), 0, 3);
      if (st.sKey !== s || !st.P) { st.sKey = s; st.P = equilateral(s * DEG); }
      st.lk = lk;
      const [A, B, C] = st.P, tr = triangle(A, B, C), N = sides(A, B, C), ang = [tr.al, tr.be, tr.ga];
      st.N = N;

      L.setText(st.cap1, T(tx`A spherical triangle \(ABC\) on the unit sphere: its sides are arcs of great circles. Drag the vertices. Extended to full circles, the two sides through a vertex cut the sphere into four lunes, and the opposite pair holding the triangle is a double lune: the one at \(A\) (blue) has angle \(\alpha\) and area \(4\alpha\), the one at \(B\) (orange) area \(4\beta\), the one at \(C\) (teal) area \(4\gamma\). The triangle and its antipodal copy (gold) lie in all three.`,
        tx`単位球面上の球面三角形 \(ABC\) で、辺は大円の弧です。頂点をドラッグしてください。1 つの頂点を通る 2 辺を大円全体まで延ばすと球面は 4 つの月形に分かれ、三角形を含む向かい合った 2 つを合わせたものが二重月形です。\(A\) の二重月形（青）は角 \(\alpha\) で面積 \(4\alpha\)、\(B\) のもの（オレンジ）は面積 \(4\beta\)、\(C\) のもの（青緑）は面積 \(4\gamma\) です。三角形とその対蹠点の複製（金色）は 3 つすべてに含まれます。`));
      L.setText(st.cap2, T(tx`The whole sphere at once in Hammer's equal-area projection, turned so that the triangle \(\Delta\) sits on the left and its antipode \(\Delta'\) on the right. Areas on the map are true areas, so the picture is the proof: each point outside \(\Delta\cup\Delta'\) lies in exactly one double lune and each point of \(\Delta\cup\Delta'\) in all three, so \(4\alpha+4\beta+4\gamma=4\pi+2\cdot 2\,\text{area}(\Delta)\).`,
        tx`ハンメルの正積図法で球面全体を一度に描き、三角形 \(\Delta\) が左に、その対蹠 \(\Delta'\) が右に来るように回しています。地図上の面積は球面上の面積そのものなので、この図がそのまま証明です。\(\Delta\cup\Delta'\) の外の点はちょうど 1 つの二重月形に、\(\Delta\cup\Delta'\) の点は 3 つすべてに含まれるので、\(4\alpha+4\beta+4\gamma=4\pi+2\cdot 2\,\text{面積}(\Delta)\) です。`));

      // the Hammer map
      const cl = L.colours();
      const pale = (t, m) => mixc(cl.plate, cl[t], m);
      const draw2D = () => {
        st.g2.replaceChildren();
        const F = frameFor(add(add(A, B), C)), lc = LT.map((t) => pale(t, 0.5)), tri = pale('hl', 0.88), off = mixc(cl.plate, cl.muted, 0.1);
        const f = L.fig(st.g2, { x: [-2.95, 2.95], y: [-1.52, 1.52], equal: true, axes: false, grid: false, maxH: 420 });
        f.raster((x, y) => {
          const ll = hammerInv(x, y); if (!ll) return cl.plate;
          const m = lunes(N, fromFrame(F, ll[0], ll[1]));
          if (m === 7) return tri;
          const i = m === 1 ? 0 : m === 2 ? 1 : 2;
          return lk === 0 || lk - 1 === i ? lc[i] : off;
        }, { res: 2.5 });
        f.line(L.sample(0, TAU, 240, (t) => [2 * Math.SQRT2 * Math.cos(t), Math.SQRT2 * Math.sin(t)]), { c: 'muted', w: 1.2 });
        const tl = (p) => toFrame(F, p), pj = (lo, la) => hammer(lo, la);
        for (const [p, q] of [[A, B], [B, C], [C, A]]) drawThrough(f, greatCircle(p, q, 240), tl, pj, { c: 'ink', w: 1, op: 0.45 });
        for (const [p, q] of [[A, B], [B, C], [C, A]]) { drawThrough(f, gcPath(p, q, 80), tl, pj, { c: 'ink', w: 2.2 }); drawThrough(f, gcPath(neg(p), neg(q), 80), tl, pj, { c: 'ink', w: 1.6, dash: '4 3' }); }
        st.P.forEach((p, k) => {
          const a = pj(...tl(p)), b = pj(...tl(neg(p))), c = cl[LT[k]] ? LT[k] : 'ink';
          f.dot(a[0], a[1], { c, r: 5, layer: 'main' }); f.dot(b[0], b[1], { c, r: 4, hollow: true, layer: 'main' });
          f.text(a[0], a[1], `\\(${VN[k]}\\)`, { anchor: 'middle', dy: k === 0 ? -9 : 17, c: 'ink', layer: 'main' });
          f.text(b[0], b[1], `\\(${VN[k]}'\\)`, { anchor: 'middle', dy: k === 0 ? 17 : -9, c: 'ink', layer: 'main' });
        });
        const g = pj(...tl(add(add(A, B), C)));
        f.text(g[0], g[1], tx`\(\Delta\)`, { anchor: 'middle', dy: 5, layer: 'main' }); f.text(-g[0], -g[1], tx`\(\Delta'\)`, { anchor: 'middle', dy: 5, layer: 'main' });
      };
      draw2D();

      st.leg.replaceChildren();
      L.legend(st.leg, [
        { c: 'c1', kind: 'fill', label: T(tx`double lune at \(A\): area \(4\alpha\)`, tx`\(A\) の二重月形：面積 \(4\alpha\)`) },
        { c: 'c2', kind: 'fill', label: T(tx`at \(B\): \(4\beta\)`, tx`\(B\)：\(4\beta\)`) },
        { c: 'c3', kind: 'fill', label: T(tx`at \(C\): \(4\gamma\)`, tx`\(C\)：\(4\gamma\)`) },
        { c: 'hl', kind: 'fill', label: T(tx`\(\Delta\) and its antipode \(\Delta'\), covered three times`, tx`3 回覆われる \(\Delta\) と対蹠 \(\Delta'\)`) },
      ]);

      const sum = tr.al + tr.be + tr.ga, lc = lawCos(tr.b, tr.c, tr.al), luneNote = lk
        ? T(tx` The highlighted double lune at \(${VN[lk - 1]}\) has area \(4${GK[lk - 1]}=${(4 * ang[lk - 1]).toFixed(3)}\), the fraction \(${GK[lk - 1]}/\pi=${(ang[lk - 1] / PI).toFixed(3)}\) of the sphere.`, tx` 強調した \(${VN[lk - 1]}\) の二重月形の面積は \(4${GK[lk - 1]}=${(4 * ang[lk - 1]).toFixed(3)}\) で、球面の \(${GK[lk - 1]}/\pi=${(ang[lk - 1] / PI).toFixed(3)}\) にあたります。`)
        : '';
      ctx.readout([
        { k: tx`\(\alpha,\ \beta,\ \gamma\)`, v: `\\(${dg(tr.al)}^\\circ,\\ ${dg(tr.be)}^\\circ,\\ ${dg(tr.ga)}^\\circ\\)` },
        { k: tx`\(\alpha+\beta+\gamma\)`, v: `\\(${dg(sum)}^\\circ\\)` },
        { k: T(tx`area \(=\alpha+\beta+\gamma-\pi\)`, tx`面積 \(=\alpha+\beta+\gamma-\pi\)`), v: `\\(${tr.E.toFixed(4)}\\)`, tone: 'key' },
        { k: T(tx`share of the sphere \(E/4\pi\)`, tx`球面に占める割合 \(E/4\pi\)`), v: `\\(${(tr.E / (4 * PI) * 100).toFixed(2)}\\%\\)` },
        { k: T(tx`area from the vertices alone`, tx`頂点だけから求めた面積`), v: `\\(${tr.Eoost.toFixed(4)}\\)`, tone: Math.abs(tr.Eoost - tr.E) < 1e-6 ? 'good' : 'warn' },
        { k: T(tx`sides \(a,\ b,\ c\)`, tx`辺 \(a,\ b,\ c\)`), v: `\\(${dg(tr.a)}^\\circ,\\ ${dg(tr.b)}^\\circ,\\ ${dg(tr.c)}^\\circ\\)` },
        { k: tx`\(\cos a\ \text{vs}\ \cos b\cos c+\sin b\sin c\cos\alpha\)`, v: `\\(${Math.cos(tr.a).toFixed(4)}\\ \\text{vs}\\ ${lc.toFixed(4)}\\)`, tone: Math.abs(lc - Math.cos(tr.a)) < 1e-9 ? 'good' : 'warn' },
      ], T(tx`The angle sum exceeds \(180^\circ\) by exactly the area (on a sphere of radius \(R\), by area\(/R^2\)), so small triangles are nearly Euclidean and the octant, with three right angles, covers \(\tfrac18\) of the sphere. The fourth line computes the same area from \(\tan\tfrac E2=\frac{|A\cdot(B\times C)|}{1+A\cdot B+B\cdot C+C\cdot A}\), without measuring any angle.`,
        tx`角の和は \(180^\circ\) をちょうど面積だけ超えます（半径 \(R\) の球面では 面積\(/R^2\) だけ）。小さな三角形はほぼユークリッド的で、3 つの直角をもつ八分球面三角形は球面の \(\tfrac18\) を覆います。4 行目は、角をまったく測らずに \(\tan\tfrac E2=\frac{|A\cdot(B\times C)|}{1+A\cdot B+B\cdot C+C\cdot A}\) から同じ面積を求めています。`) + luneNote);

      // the painted ball
      const paint = () => {
        const Sc = st.S3; if (!Sc || st.flat || !st.img) return;
        const d = st.img.data, dirs = st.dirs, Nn = st.N, k = st.lk;
        const cols = LT.map((t) => mixc(IVORY, cl[t], 0.62)), tri = mixc(IVORY, cl.hl, 0.92), off = mixc(IVORY, [205, 200, 190], 0.4);
        for (let i = 0, j = 0; i < TW * TH; i++, j += 3) {
          const p = [dirs[j], dirs[j + 1], dirs[j + 2]], m = lunes(Nn, p);
          let c; if (m === 7) c = tri; else { const q = m === 1 ? 0 : m === 2 ? 1 : 2; c = k === 0 || k - 1 === q ? cols[q] : off; }
          d[4 * i] = c[0]; d[4 * i + 1] = c[1]; d[4 * i + 2] = c[2]; d[4 * i + 3] = 255;
        }
        st.g.putImageData(st.img, 0, 0); st.tex.needsUpdate = true;
      };
      const apply = () => {
        const Sc = st.S3; if (!Sc || st.flat) return;
        paint();
        const P = st.P, segs = [];
        for (const [p, q] of [[P[0], P[1]], [P[1], P[2]], [P[2], P[0]]]) { const c = greatCircle(p, q, 200).map((x) => mul(x, 1.002)); for (let i = 0; i + 1 < c.length; i++) segs.push([c[i], c[i + 1]]); }
        st.circ.update(segs);
        [[0, 1], [1, 2], [2, 0]].forEach(([i, j], e) => st.edges[e].update(gcPath(P[i], P[j], 60).map((x) => mul(x, 1.004))));
        const G = unit(add(add(P[0], P[1]), P[2]));
        P.forEach((p, k) => { st.hdl[k].at(p); st.angLab[k].set(mul(unit(slerp(p, G, Math.min(0.3, 0.16 / Math.max(arc(p, G), 0.05) + 0.12))), 1.01)); });
        Sc.invalidate();
      };
      const drag = (k, q) => {
        const p = unit([q.x, q.y, q.z]), o = st.P.filter((_, i) => i !== k);
        const bad = o.some((x) => arc(p, x) < 4 * DEG || arc(p, neg(x)) < 4 * DEG) || Math.abs(dot(p, cross(o[0], o[1]))) < 0.02;
        if (bad) return st.P[k];
        st.P[k] = p; ctx.redraw(); return p;
      };
      const drawFlat = () => {
        st.v3.replaceChildren();
        const g = G0, e2 = unit(sub([0, 0, 1], mul(g, g[2]))), e1 = cross(e2, g), Nn = st.N, k = st.lk;
        const cols = LT.map((t) => mixc(IVORY, cl[t], 0.62)), tri = mixc(IVORY, cl.hl, 0.92), off = mixc(IVORY, [205, 200, 190], 0.4);
        const f = L.fig(st.v3, { x: [-1.2, 1.2], y: [-1.2, 1.2], equal: true, axes: false, grid: false, maxH: 440 });
        f.raster((x, y) => {
          const r2 = x * x + y * y; if (r2 > 1) return cl.plate;
          const z = Math.sqrt(1 - r2), p = add(add(mul(e1, x), mul(e2, y)), mul(g, z)), m = lunes(Nn, p);
          let c; if (m === 7) c = tri; else { const q = m === 1 ? 0 : m === 2 ? 1 : 2; c = k === 0 || k - 1 === q ? cols[q] : off; }
          return mul(c, 0.62 + 0.38 * z);
        }, { res: 2.5 });
        const pr = (p) => [dot(p, e1), dot(p, e2)], front = (p) => dot(p, g) > 0;
        for (const [i, j] of [[0, 1], [1, 2], [2, 0]]) f.line(gcPath(st.P[i], st.P[j], 60).filter(front).map(pr), { c: 'ink', w: 2 });
        f.line(L.sample(0, TAU, 160, (t) => [Math.cos(t), Math.sin(t)]), { c: 'muted', w: 1 });
        st.P.forEach((p, i) => {
          if (!front(p)) return;
          const [x, y] = pr(p);
          f.handle(x, y, { c: LT[i], label: T(`vertex ${VN[i]}`, `頂点 ${VN[i]}`), bounds: [-0.99, 0.99, -0.99, 0.99], onDrag: (X, Y) => {
            const r = Math.hypot(X, Y), k2 = r > 0.985 ? 0.985 / r : 1, x2 = X * k2, y2 = Y * k2, z = Math.sqrt(Math.max(0, 1 - x2 * x2 - y2 * y2));
            const q = add(add(mul(e1, x2), mul(e2, y2)), mul(g, z));
            drag(i, { x: q[0], y: q[1], z: q[2] });
          } });
          f.text(x, y, `\\(${VN[i]}\\)`, { anchor: 'start', dx: 10, dy: -8 });
        });
        L.setText(st.cap1, T(tx`The triangle on the front of the sphere, seen from outside (an orthographic view). Drag the vertices; the colors mark the three double lunes as in the map.`, tx`球面の手前側にある三角形を外から見た図（正射影）です。頂点をドラッグしてください。色は地図と同じく 3 つの二重月形を示します。`));
      };

      L.view3d(ctx, v, {
        host: st.v3, aspect: narrow(ctx) ? 1 : 0.92, maxH: 520, camera: mul(add(G0, [0, 0, 0.08]), 4.5), target: [0, 0, 0], fov: 32,
        label: T('A sphere with a draggable spherical triangle and its three double lunes painted on it. Drag to rotate.', 'ドラッグできる球面三角形と 3 つの二重月形を描いた球の 3D 図。ドラッグで回転します。'),
        init(Sc) {
          st.flat = false; st.S3 = Sc; const TH3 = Sc.THREE;
          st.cv = document.createElement('canvas'); st.cv.width = TW; st.cv.height = TH;
          st.g = st.cv.getContext('2d'); st.img = st.g.createImageData(TW, TH);
          st.dirs = new Float32Array(TW * TH * 3);
          for (let j = 0, q = 0; j < TH; j++) { const lat = PI / 2 - (PI * (j + 0.5)) / TH, c = Math.cos(lat), z = Math.sin(lat); for (let i = 0; i < TW; i++, q += 3) { const lon = -PI + (TAU * (i + 0.5)) / TW; st.dirs[q] = c * Math.cos(lon); st.dirs[q + 1] = c * Math.sin(lon); st.dirs[q + 2] = z; } }
          st.tex = new TH3.CanvasTexture(st.cv); st.tex.colorSpace = TH3.SRGBColorSpace; st.tex.anisotropy = 4;
          const ball = new TH3.Mesh(new TH3.SphereGeometry(1, 128, 64), Sc.mat('#ffffff', { map: st.tex, rough: 0.4, coat: 0.4 }));
          ball.rotation.x = PI / 2; ball.castShadow = true; ball.receiveShadow = true; Sc.add(ball);
          st.circ = Sc.lines([], { c: '#2b2723', w: 1.3, opacity: 0.5 });
          st.edges = [0, 1, 2].map(() => Sc.tube([[0, 0, 1], [0, 0.01, 1]], { r: 0.011, c: '#2b2723', rough: 0.4 }));
          st.hdl = [0, 1, 2].map((k) => Sc.handle(st.P[k], { c: LT[k], r: 0.055, sphere: [[0, 0, 0], 1], label: `\\(${VN[k]}\\)`, onDrag: (q) => drag(k, q) }));
          st.angLab = [0, 1, 2].map((k) => Sc.label(`\\(${GK[k]}\\)`, [0, 0, 1], { math: true, small: true, align: 'middle', dx: 0, dy: 8, occlude: true, c: '#2b2723' }));
          apply(); Sc.fitStage?.();
        },
        update() { apply(); },
        fallback() { st.flat = true; setTimeout(() => drawFlat(), 0); },
      });
      if (st.flat) drawFlat();
    },
  };

  /* ================= 2. great circle and rhumb line: the globe and Mercator's map (3D) ================= */
  const LAT_S = -70, LAT_N = 78, LON0 = -30;           // the map: 70 S to 78 N, longitudes from 30 W eastward round to 30 W
  const winLon = (lon) => { let x = lon; while (x < LON0) x += 360; while (x >= LON0 + 360) x -= 360; return x; };
  const unwrapLL = (pts) => { const out = []; let prev = null; for (const [lo, la] of pts) { let x = lo; if (prev !== null) { while (x - prev > 180) x -= 360; while (x - prev < -180) x += 360; } out.push([x, la]); prev = x; } return out; };
  const courseTeX = (c) => `${((c / DEG + 360) % 360).toFixed(1)}^\\circ`;
  D['sph-routes'] = {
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
      const ri = clamp(Math.round(v.route), 0, 3);
      if (st.rKey !== ri || !st.ends) { st.rKey = ri; st.ends = ROUTES[ri].map((k) => [CITY[k].lat, CITY[k].lon]); st.moved = [false, false]; st.recam = true; }
      const [[la1, lo1], [la2, lo2]] = st.ends, R0 = route(la1, lo1, la2, lo2);
      const nm = (k) => (st.moved[k] ? (k ? T('the destination', '到着地') : T('the departure point', '出発地')) : T(CITY[ROUTES[ri][k]].en, CITY[ROUTES[ri][k]].ja));
      const short = (k) => (st.moved[k] ? (k ? T('end', '到着') : T('start', '出発')) : T(CITY[ROUTES[ri][k]].en, CITY[ROUTES[ri][k]].ja));

      L.setText(st.cap1, T(tx`Two routes from ${nm(0)} to ${nm(1)} on a model Earth, a sphere of radius \(6371\) km with simplified coastlines: the great circle (blue), the shortest path, and the rhumb line or loxodrome (orange), which holds one compass course and so crosses every meridian at the same angle. Drag either end, here or on the map. The arrows at the start are the two departure headings.`,
        tx`半径 \(6371\) km の球で表した地球（海岸線は簡略化しています）の上で、${nm(0)}から${nm(1)}への 2 つの経路を示しています。青は最短経路である大円、オレンジは一定の方位を保つ航程線（等角航路）で、すべての子午線と同じ角度で交わります。端点は、ここでも地図上でもドラッグできます。出発点の矢印は 2 つの出発時の針路です。`));
      L.setText(st.cap2, T(tx`The same routes on Mercator's map, \(x=\lambda\), \(y=\ln\tan\!\big(\tfrac\pi4+\tfrac\varphi2\big)\). The map is conformal and keeps meridians vertical, so a route of constant course is a straight line, which is why navigators drew on it. The shorter great circle bows toward the pole and meets the meridians at changing angles. The map stops at \(70^\circ\)S and \(78^\circ\)N.`,
        tx`同じ経路をメルカトル図法 \(x=\lambda\)、\(y=\ln\tan\!\big(\tfrac\pi4+\tfrac\varphi2\big)\) で描いたものです。この図法は正角で子午線を垂直に保つので、方位一定の経路は直線になります。航海者がこの地図に線を引いたのはこのためです。より短い大円は極の側へふくらみ、子午線と交わる角度が変わっていきます。地図は南緯 \(70^\circ\) から北緯 \(78^\circ\) までです。`));

      // Mercator's map
      const drawMap = () => {
        st.g2.replaceChildren();
        const yS = merc(LAT_S * DEG), yN = merc(LAT_N * DEG), x0 = LON0 * DEG, x1 = (LON0 + 360) * DEG;
        const lonT = [0, 60, 120, 180, 240, 300].map((x) => [x * DEG, x === 0 ? '0°' : x === 180 ? '180°' : x < 180 ? `${x}°E` : `${360 - x}°W`]);
        const latT = [-60, -30, 0, 30, 60].map((y) => [merc(y * DEG), y === 0 ? '0°' : y > 0 ? `${y}°N` : `${-y}°S`]);
        const f = L.fig(st.g2, { x: [x0, x1], y: [yS, yN], equal: true, maxH: 460, ticksX: lonT, ticksY: latT, grid: false });
        for (const [x] of lonT) f.vline(x, { c: 'muted', w: 0.7, op: 0.35, layer: 'under' });
        for (const [y] of latT) f.hline(y, { c: 'muted', w: 0.7, op: 0.35, layer: 'under' });
        for (const poly of LAND) {
          const pts = []; for (let i = 0; i + 1 < poly.length; i += 2) pts.push([poly[i], poly[i + 1]]);
          const mean = pts.reduce((s, p) => s + p[0], 0) / pts.length, sh = mean < LON0 ? 360 : 0;
          f.poly(pts.map(([lo, la]) => [(lo + sh) * DEG, merc(clamp(la, -85, 85) * DEG)]), { c: 'muted', fill: 'muted', fo: 0.2, w: 0.6, op: 0.45, layer: 'under' });
        }
        const toXY = (ll) => [ll[0] * DEG, merc(clamp(ll[1], -88, 88) * DEG)];
        const drawLL = (ll, o) => { const u = unwrapLL(ll), sh = winLon(u[0][0]) - u[0][0]; for (const k of [-360, 0, 360]) f.line(u.map(([lo, la]) => toXY([lo + sh + k, la])), o); };
        drawLL(rhumbLL(la1, lo1, la2, lo2), { c: 'c2', w: 2.6 });
        drawLL(R0.path.map(toLL), { c: 'c1', w: 2.6 });
        st.ends.forEach(([la, lo], k) => {
          const x = winLon(lo) * DEG, y = merc(la * DEG);
          const oLa = st.ends[1 - k][0], edge = x > (LON0 + 330) * DEG ? 'end' : x < (LON0 + 30) * DEG ? 'start' : 'middle';
          f.text(x, y, short(k), { anchor: edge, dy: la >= oLa - 2 ? -13 : 22, small: true, layer: 'main' });
          f.handle(x, y, { c: 'hl', r: 7, label: T(`route ${k ? 'end' : 'start'}`, `経路の${k ? '到着地' : '出発地'}`), bounds: [x0, x1, merc((LAT_S + 1) * DEG), merc((LAT_N - 1) * DEG)], onDrag: (X, Y) => {
            st.ends[k] = [gd(Y) / DEG, wrap180(X / DEG)]; st.moved[k] = true; ctx.redraw();
          } });
        });
      };
      drawMap();

      st.leg.replaceChildren();
      L.legend(st.leg, [
        { c: 'c1', label: T('great circle: the shortest route', '大円：最短経路') },
        { c: 'c2', label: T('rhumb line: one constant course', '航程線：一定の針路') },
        { c: 'hl', kind: 'dot', label: T('the two ends (drag them)', '両端（ドラッグできます）') },
      ]);

      const extra = R0.rhumb - R0.gc;
      ctx.readout([
        { k: T('great circle', '大円'), v: `\\(${kmTeX(R0.gc)}\\ \\text{km}\\ \\ (\\theta=${dg(R0.theta)}^\\circ)\\)`, tone: 'key' },
        { k: T('rhumb line', '航程線'), v: `\\(${kmTeX(R0.rhumb)}\\ \\text{km}\\)` },
        { k: T('the rhumb line is longer by', '航程線の方が長い分'), v: `\\(${kmTeX(extra)}\\ \\text{km}\\ \\ (${(100 * extra / Math.max(R0.gc, 1e-9)).toFixed(1)}\\%)\\)` },
        { k: T('great-circle course: start, end', '大円の針路：出発時、到着時'), v: `\\(${courseTeX(R0.course0)},\\ ${courseTeX(R0.course1)}\\)` },
        { k: T('rhumb-line course (fixed)', '航程線の針路（一定）'), v: `\\(${courseTeX(R0.rCourse)}\\)` },
        { k: T(tx`Clairaut: \(\cos\varphi\sin\theta\); furthest from the equator`, tx`クレローの量 \(\cos\varphi\sin\theta\)、赤道から最も遠い点`), v: `\\(${R0.clairaut.toFixed(4)},\\ ${Math.abs(R0.farLat / DEG).toFixed(1)}^\\circ${R0.farLat >= 0 ? '\\text{N}' : '\\text{S}'}\\)` },
      ], T(tx`Courses are measured clockwise from north. Along a great circle the product \(\cos\varphi\sin\theta\) of the cosine of latitude and the sine of the course never changes (Clairaut's relation), so the heading must turn as the latitude changes. The rhumb line holds \(\theta\) fixed and pays for it in distance; the two agree only along a meridian or the equator.`,
        tx`針路は北から時計回りに測ります。大円に沿っては、緯度の余弦と針路の正弦の積 \(\cos\varphi\sin\theta\) が変わらない（クレローの関係）ので、緯度が変わると針路も回らなければなりません。航程線は \(\theta\) を一定に保つ代わりに距離で損をします。両者が一致するのは子午線か赤道に沿うときだけです。`));

      const ARC_R = 1.007;
      const apply = () => {
        const Sc = st.S3; if (!Sc || st.flat) return;
        const [[a1, o1], [a2, o2]] = st.ends, R1 = route(a1, o1, a2, o2);
        st.gcT.update(R1.path.map((p) => mul(p, ARC_R)));
        st.rhT.update(rhumbLL(a1, o1, a2, o2, 160).map(([lo, la]) => mul(fromLL(lo, la), ARC_R)));
        st.ends.forEach(([la, lo], k) => { const p = mul(fromLL(lo, la), 1.012); st.hdl[k].at(p); st.names[k].set(mul(fromLL(lo, la), 1.03), short(k)); });
        const p0 = mul(fromLL(o1, a1), ARC_R);
        st.arG.set(p0, mul(headingVec(a1, o1, R1.course0), 0.2)); st.arR.set(p0, mul(headingVec(a1, o1, R1.rCourse), 0.2));
        if (st.recam) { st.recam = false; const mid = slerp(fromLL(o1, a1), fromLL(o2, a2), 0.5), cam = mul(unit(add(mid, [0, 0, 0.18])), 4.3); Sc.look(cam, [0, 0, 0], true); }
        Sc.invalidate();
      };
      const drag = (k, q) => {
        const ll = toLL([q.x, q.y, q.z]), la = clamp(ll[1], -85, 85);
        st.ends[k] = [la, ll[0]]; st.moved[k] = true; ctx.redraw();
        return mul(fromLL(ll[0], la), 1.012);
      };
      const drawFlat = () => {
        st.v3.replaceChildren();
        const [[a1, o1], [a2, o2]] = st.ends, g = unit(add(fromLL(o1, a1), fromLL(o2, a2))), e2 = unit(sub([0, 0, 1], mul(g, g[2]))), e1 = cross(e2, g);
        const f = L.fig(st.v3, { x: [-1.15, 1.15], y: [-1.15, 1.15], equal: true, axes: false, grid: false, maxH: 440 });
        const pr = (p) => [dot(p, e1), dot(p, e2)], front = (p) => dot(p, g) > 0;
        f.circle(0, 0, 1, { c: 'muted', fill: 'c1', fo: 0.06, w: 1.2 });
        const runs = (P, o) => { let seg = []; for (const p of P) { if (front(p)) seg.push(pr(p)); else { if (seg.length > 1) f.line(seg, o); seg = []; } } if (seg.length > 1) f.line(seg, o); };
        for (let lo = -180; lo < 180; lo += 30) runs(Array.from({ length: 61 }, (_, i) => fromLL(lo, -90 + 3 * i)), { c: 'muted', w: 0.6, op: 0.5 });
        for (let la = -60; la <= 60; la += 30) runs(Array.from({ length: 121 }, (_, i) => fromLL(-180 + 3 * i, la)), { c: 'muted', w: 0.6, op: 0.5 });
        runs(rhumbLL(a1, o1, a2, o2, 160).map(([lo, la]) => fromLL(lo, la)), { c: 'c2', w: 2.6 });
        runs(route(a1, o1, a2, o2).path, { c: 'c1', w: 2.6 });
        st.ends.forEach(([la, lo], k) => { const p = fromLL(lo, la); if (front(p)) { const [x, y] = pr(p); f.dot(x, y, { c: 'hl', r: 6 }); f.text(x, y, short(k), { anchor: 'start', dx: 9, dy: -7, small: true }); } });
        L.setText(st.cap1, T(tx`The two routes on the globe, seen from above the middle of the great circle (an orthographic view). Drag the ends on the map.`, tx`大円の中点の真上から見た地球上の 2 つの経路です（正射影）。端点は地図上でドラッグしてください。`));
      };

      L.view3d(ctx, v, {
        host: st.v3, aspect: narrow(ctx) ? 1 : 0.92, maxH: 520, camera: [2.6, -2.4, 2.4], target: [0, 0, 0], fov: 30,
        label: T('The Earth with a great-circle route and a rhumb line between two cities. Drag to rotate; drag the gold ends to move them.', '2 都市を結ぶ大円航路と航程線を描いた地球の 3D 図。ドラッグで回転、金色の端点を動かせます。'),
        init(Sc) {
          st.flat = false; st.S3 = Sc;
          const e = Sc.earth([0, 0, 0], 1, { tilt: 0, lon: 0, rim: 0.7 }); if (e.clouds) e.clouds.visible = false;
          const grat = [];
          for (let lo = -180; lo < 180; lo += 30) for (let i = 0; i < 60; i++) grat.push([mul(fromLL(lo, -90 + 3 * i), 1.0015), mul(fromLL(lo, -87 + 3 * i), 1.0015)]);
          for (let la = -60; la <= 60; la += 30) for (let i = 0; i < 120; i++) grat.push([mul(fromLL(-180 + 3 * i, la), 1.0015), mul(fromLL(-177 + 3 * i, la), 1.0015)]);
          Sc.lines(grat, { c: '#ffffff', w: 0.9, opacity: 0.28 });
          st.gcT = Sc.tube([[0, 0, 1], [0, 0.01, 1]], { r: 0.0085, c: 'c1', rough: 0.3 });
          st.rhT = Sc.tube([[0, 0, 1], [0, 0.01, 1]], { r: 0.0085, c: 'c2', rough: 0.3 });
          st.arG = Sc.arrow([0, 0, 1], [0, 0.1, 0], { c: 'c1', r: 0.008 }); st.arR = Sc.arrow([0, 0, 1], [0, 0.1, 0], { c: 'c2', r: 0.008 });
          st.hdl = [0, 1].map((k) => Sc.handle([0, 0, 1], { c: 'hl', r: 0.035, sphere: [[0, 0, 0], 1.012], onDrag: (q) => drag(k, q) }));
          st.names = [0, 1].map(() => Sc.label('', [0, 0, 1], { small: true, occlude: true, dx: 10, dy: -6 }));
          apply(); Sc.fitStage?.();
        },
        update() { apply(); },
        fallback() { st.flat = true; setTimeout(() => drawFlat(), 0); },
      });
      if (st.flat) drawFlat();
    },
  };

  /* ================= 3. polyhedra on the sphere: Girard, Descartes and Euler (3D, animated) ================= */
  const SOLID_NAMES = [['tetrahedron', '正四面体'], ['cube', '立方体'], ['octahedron', '正八面体'], ['dodecahedron', '正十二面体'], ['icosahedron', '正二十面体'], ['truncated icosahedron (a football)', '切頂二十面体（サッカーボール）']];
  const FACE_TOK = { 3: 'c3', 4: 'c4', 5: 'c1', 6: 'c1' };
  const CAM3 = [3.1, -3.7, 2.5];
  const smooth = (x) => x * x * (3 - 2 * x);
  D['sph-polyhedra'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1); st.ah = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const k = clamp(Math.round(v.poly), 0, 5), tv = clamp(v.t, 0, 1), S0 = solid(k);
      if (st.pKey !== k || !st.V) {
        st.pKey = k; st.V = S0.V.map((p) => p.slice());
        // the gold vertex: one seen obliquely, so that its faces and some others are in view
        const cam = unit(CAM3), sc = (p) => Math.abs(dot(p, cam) - 0.62); let h = 0; S0.V.forEach((p, i) => { if (sc(p) < sc(S0.V[h])) h = i; }); st.h = h;
        let mn = Infinity; for (const [a, b] of S0.E) if (a === h || b === h) mn = Math.min(mn, arc(S0.V[a], S0.V[b])); st.maxR = 0.3 * mn;
      }
      const V = st.V, F = S0.F, h = st.h, stats = tilingStats(V, F), def = flatDefects(V, F);
      const star = F.map((f) => f.includes(h));
      const soccer = k === 5, nm = SOLID_NAMES[k];

      L.setText(st.cap1, T(tx`A ${nm[0]} with its vertices on the unit sphere, inflated by moving each point \(q\) of its surface to \((1-t)\,q+t\,q/|q|\). At \(t=1\) every edge has become an arc of a great circle and the faces tile the sphere with spherical polygons. Drag the gold vertex: the tiles change shape, yet the angles around every vertex still add up to \(2\pi\) and the total area stays \(4\pi\). Play replays the inflation.`,
        tx`頂点が単位球面上にある${nm[1]}を、表面の各点 \(q\) を \((1-t)\,q+t\,q/|q|\) へ動かしてふくらませています。\(t=1\) ではどの辺も大円の弧になり、面は球面多角形として球面を敷きつめます。金色の頂点をドラッグしてください。タイルの形は変わりますが、どの頂点のまわりでも角の和は \(2\pi\) のままで、面積の総和は \(4\pi\) のままです。再生するとふくらむ過程をもう一度見られます。`));
      L.setText(st.cap2, T(tx`Two ledgers, each exactly \(4\pi\) long. Top (Girard): the areas of the spherical faces, each \(\sum\theta_i-(n-2)\pi\). Bottom (Descartes): the angle defects \(2\pi-\sum\theta_i\) of the flat solid at its vertices. Gold marks the faces around the dragged vertex and its defect. Summing Girard's formula over all \(F\) faces gives \(2\pi V-2\pi E+2\pi F=4\pi\), which is Euler's formula \(V-E+F=2\).`,
        tx`どちらもちょうど長さ \(4\pi\) になる 2 つの帳簿です。上（ジラール）は球面上の各面の面積 \(\sum\theta_i-(n-2)\pi\)、下（デカルト）は平らな立体の各頂点での角不足 \(2\pi-\sum\theta_i\) です。金色はドラッグした頂点のまわりの面とその頂点の角不足です。ジラールの公式を \(F\) 個の面すべてについて足すと \(2\pi V-2\pi E+2\pi F=4\pi\)、つまりオイラーの公式 \(V-E+F=2\) が得られます。`));

      // the two ledgers
      const drawBars = () => {
        st.g2.replaceChildren();
        const f = L.fig(st.g2, { x: [-0.25, 4 * PI + 0.9], y: [-0.12, 2.3], aspect: 0.56, maxH: 340, ticksX: [[0, '0'], [PI, 'π'], [2 * PI, '2π'], [3 * PI, '3π'], [4 * PI, '4π']], ticksY: [], grid: false });
        const bar = (y, segs, label) => {
          let x = 0;
          segs.forEach(([w, tok, gold], i) => {
            if (w <= 1e-12) return;
            f.rect(x, y, w, 0.5, { c: gold ? 'hl' : tok, fill: gold ? 'hl' : tok, fo: gold ? 0.85 : i % 2 ? 0.32 : 0.58, w: 0.6, op: 0.9 });
            x += w;
          });
          f.text(0, y + 0.5, label, { anchor: 'start', dy: -7, small: true, layer: 'main' });
          return x;
        };
        const top = bar(1.25, stats.areas.map((a, i) => [a, soccer ? (F[i].length === 5 ? 'ink' : 'muted') : FACE_TOK[F[i].length], star[i]]), T(tx`face areas on the sphere: \(\sum_f\big(\sum\theta-(n_f-2)\pi\big)\)`, tx`球面上の面積：\(\sum_f\big(\sum\theta-(n_f-2)\pi\big)\)`));
        const segs = def.vertex.map((d, i) => [d, 'c2', i === h]);
        def.centre.forEach((d) => segs.push([Math.abs(d), 'muted', false]));
        const bot = bar(0.1, segs, T(tx`angle defects of the flat solid: \(\sum_v\big(2\pi-\sum\theta\big)\)`, tx`平らな立体の角不足：\(\sum_v\big(2\pi-\sum\theta\big)\)`));
        f.vline(4 * PI, { c: 'ink', w: 1.2, dash: '4 3' });
        f.text(4 * PI, 2.1, tx`\(4\pi\)`, { anchor: 'middle', layer: 'main' });
        st.tops = [top, bot];
      };
      drawBars();

      st.leg.replaceChildren();
      L.legend(st.leg, [
        soccer ? { c: 'ink', kind: 'fill', label: T('pentagons', '五角形') } : { c: FACE_TOK[F[0].length], kind: 'fill', label: T(tx`faces (\(${F[0].length}\)-gons)`, tx`面（\(${F[0].length}\) 角形）`) },
        ...(soccer ? [{ c: 'muted', kind: 'fill', label: T('hexagons', '六角形') }] : []),
        { c: 'c2', kind: 'fill', label: T('vertex defects of the flat solid', '平らな立体の頂点の角不足') },
        { c: 'hl', kind: 'fill', label: T('the dragged vertex and its faces', 'ドラッグした頂点とそのまわりの面') },
      ]);

      const starArea = stats.areas.reduce((s, a, i) => s + (star[i] ? a : 0), 0), pi = (x) => (x / PI).toFixed(4);
      ctx.readout([
        { k: tx`\(V,\ E,\ F\)`, v: `\\(${stats.V},\\ ${stats.E},\\ ${stats.F}\\)` },
        { k: tx`\(V-E+F\)`, v: `\\(${stats.V - stats.E + stats.F}\\)`, tone: 'key' },
        { k: T(tx`all face angles on the sphere \(=2\pi V\)`, tx`球面上の面の角の総和 \(=2\pi V\)`), v: `\\(${pi(stats.allAngles)}\\,\\pi\\)` },
        { k: tx`\(\sum_f(n_f-2)\pi=2\pi(E-F)\)`, v: `\\(${pi(stats.nMinus2)}\\,\\pi\\)` },
        { k: T('total area; total defect', '面積の総和、角不足の総和'), v: `\\(${pi(stats.total)}\\,\\pi,\\ \\ ${pi(st.tops[1])}\\,\\pi\\)`, tone: Math.abs(stats.total - 4 * PI) < 1e-9 ? 'good' : 'warn' },
        { k: T('gold vertex: angle sum; defect; area of its faces', '金色の頂点：角の和、角不足、まわりの面の面積'), v: `\\(${pi(stats.angSum[h])}\\,\\pi,\\ ${def.vertex[h].toFixed(3)},\\ ${starArea.toFixed(3)}\\)` },
      ], T(tx`Moving a vertex enlarges some tiles and shrinks others, but the angles around each vertex still close up to \(2\pi\), so the total \(2\pi V-\sum_f(n_f-2)\pi\) cannot change. On the flat solid, a vertex moved off its face planes bends those faces; fanning them from their centers keeps the surface closed, and the small gray defects at the centers keep the total at \(4\pi\).`,
        tx`頂点を動かすと大きくなるタイルも小さくなるタイルもありますが、各頂点のまわりの角は \(2\pi\) で閉じたままなので、総和 \(2\pi V-\sum_f(n_f-2)\pi\) は変わりません。平らな立体では、面の平面から外れた頂点がそれらの面を折り曲げます。面をその中心から扇形に分割すると表面は閉じたままで、中心に生じる小さな灰色の角不足が総和を \(4\pi\) に保ちます。`));

      // the 3D model
      const m = soccer ? 5 : F.length > 8 ? 7 : 9;
      const faceRGB = (i) => {
        const cl = L.colours(), n = F[i].length;
        let c = soccer ? (n === 5 ? [38, 40, 44] : [238, 235, 228]) : mixc(IVORY, cl[FACE_TOK[n]], 0.7);
        if (star[i]) c = mixc(IVORY, cl.hl, soccer ? 0.75 : 0.6);
        return c.map((x) => (x / 255) ** 2.2);
      };
      const build = (tt) => {
        const Sc = st.S3, TH3 = Sc.THREE, pos = [], nor = [], col = [];
        F.forEach((f, fi) => {
          const n = f.length, c = mul(f.reduce((q, j) => add(q, V[j]), [0, 0, 0]), 1 / n), cu = unit(c), rgb = faceRGB(fi);
          for (let e = 0; e < n; e++) {
            const a = V[f[e]], b = V[f[(e + 1) % n]], P = (i, j) => add(c, add(mul(sub(a, c), i / m), mul(sub(b, c), j / m)));
            const push = (q) => { const p = inflate(q, tt), nn = unit(lerp3(cu, unit(q), tt)); pos.push(...p); nor.push(...nn); col.push(...rgb); };
            for (let i = 0; i < m; i++) for (let j = 0; j < m - i; j++) {
              push(P(i, j)); push(P(i + 1, j)); push(P(i, j + 1));
              if (i + j < m - 1) { push(P(i + 1, j)); push(P(i + 1, j + 1)); push(P(i, j + 1)); }
            }
          }
        });
        const g = new TH3.BufferGeometry();
        g.setAttribute('position', new TH3.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new TH3.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new TH3.Float32BufferAttribute(col, 3));
        g.computeBoundingSphere();
        if (st.mesh.geometry) st.mesh.geometry.dispose();
        st.mesh.geometry = g;
        // the edges as thin seams: one tube per edge, merged into a single mesh
        const ep = [], en = [], ei = []; let base = 0;
        const er = soccer ? 0.0065 : 0.008, upd = new TH3.Vector3();
        for (const [a, b] of S0.E) {
          const pts = Array.from({ length: 17 }, (_, i) => { const q = inflate(lerp3(V[a], V[b], i / 16), tt); return upd.set(q[0], q[1], q[2]).clone(); });
          const tg = new TH3.TubeGeometry(new TH3.CatmullRomCurve3(pts), 16, er, 6, false);
          const pa = tg.attributes.position.array, na = tg.attributes.normal.array, ix = tg.index.array;
          for (let q = 0; q < pa.length; q++) { ep.push(pa[q]); en.push(na[q]); }
          for (let q = 0; q < ix.length; q++) ei.push(ix[q] + base);
          base += pa.length / 3; tg.dispose();
        }
        const eg = new TH3.BufferGeometry();
        eg.setAttribute('position', new TH3.Float32BufferAttribute(ep, 3)); eg.setAttribute('normal', new TH3.Float32BufferAttribute(en, 3)); eg.setIndex(ei); eg.computeBoundingSphere();
        if (st.edges.geometry) st.edges.geometry.dispose();
        st.edges.geometry = eg;
        st.dots.update(V.map((p) => mul(p, 1.0)), null, null);
      };
      const apply = (tt = st.tNow ?? tv) => {
        const Sc = st.S3; if (!Sc || st.flat) return;
        build(tt);
        st.hdl.at(V[h]);
        Sc.invalidate();
      };
      const drag = (q) => {
        const home = S0.V[h]; let p = unit([q.x, q.y, q.z]); const a = arc(home, p);
        if (a > st.maxR) p = slerp(home, p, st.maxR / a);
        st.V[h] = p; ctx.redraw(); return p;
      };
      const drawFlat = () => {
        st.v3.replaceChildren();
        const g = unit(CAM3), e2 = unit(sub([0, 0, 1], mul(g, g[2]))), e1 = cross(e2, g);
        const f = L.fig(st.v3, { x: [-1.2, 1.2], y: [-1.2, 1.2], equal: true, axes: false, grid: false, maxH: 440 });
        f.circle(0, 0, 1, { c: 'muted', fill: 'c1', fo: 0.05, w: 1 });
        const pr = (p) => [dot(p, e1), dot(p, e2)];
        for (const [a, b] of S0.E) {
          const P = Array.from({ length: 25 }, (_, i) => inflate(lerp3(V[a], V[b], i / 24), tv)), fr = dot(unit(add(V[a], V[b])), g) > 0;
          f.line(P.map(pr), { c: fr ? 'ink' : 'muted', w: fr ? 1.8 : 0.9, op: fr ? 1 : 0.5, dash: fr ? false : '3 3' });
        }
        V.forEach((p, i) => { if (dot(p, g) > 0) { const [x, y] = pr(p); f.dot(x, y, { c: i === h ? 'hl' : 'ink', r: i === h ? 6 : 3 }); } });
        L.setText(st.cap1, T(tx`The ${nm[0]} drawn as a wire frame (an orthographic view; hidden edges dashed). The slider \(t\) inflates it onto the sphere.`, tx`${nm[1]}を針金の枠として描いた図です（正射影、隠れた辺は破線）。スライダー \(t\) で球面へふくらみます。`));
      };

      // the inflation, played from the flat solid to the sphere; the first frame is the finished state at the slider's t
      st.anim?.stop(); st.ah.replaceChildren();
      st.anim = L.animator(st.ah, (dt, t, lab) => {
        const dur = 3.4, done = t >= dur, tt = done ? tv : smooth(Math.min(1, t / dur));
        st.tNow = done ? null : tt;
        if (st.S3 && !st.flat) apply(tt);
        lab.textContent = T(`inflation ${Math.round(100 * tt)}%`, `ふくらみ ${Math.round(100 * tt)}%`);
        return !done;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Inflate onto the sphere', '球面へふくらませる') });

      L.view3d(ctx, v, {
        host: st.v3, aspect: narrow(ctx) ? 1 : 0.92, maxH: 520, camera: CAM3, target: [0, 0, 0], fov: 30,
        label: T('A polyhedron inflated onto the sphere so that its faces tile it. Drag to rotate; drag the gold vertex.', '球面へふくらませて球面を敷きつめた多面体の 3D 図。ドラッグで回転、金色の頂点を動かせます。'),
        init(Sc) {
          st.flat = false; st.S3 = Sc; const TH3 = Sc.THREE;
          st.mesh = new TH3.Mesh(new TH3.BufferGeometry(), Sc.mat('#ffffff', { vertexColors: true, rough: 0.34, coat: 0.5 }));
          st.mesh.castShadow = true; st.mesh.receiveShadow = true; Sc.add(st.mesh);
          st.edges = new TH3.Mesh(new TH3.BufferGeometry(), Sc.mat('#2b2723', { rough: 0.45, coat: 0.3 })); st.edges.castShadow = false; Sc.add(st.edges);
          st.dots = Sc.points([[0, 0, 1]], { max: 64, r: 0.018, c: 'ink' });
          st.hdl = Sc.handle(V[h], { c: 'hl', r: 0.06, sphere: [[0, 0, 0], 1], label: tx`\(v\)`, onDrag: (q) => drag(q) });
          apply(); Sc.fitStage?.();
        },
        update() { apply(); },
        fallback() { st.flat = true; setTimeout(() => drawFlat(), 0); },
      });
      if (st.flat) drawFlat();
    },
  };
})();
