'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), rad = (d) => (d * PI) / 180;

  /* ---------------- models (no DOM) ----------------
   * Path of one chain through the slider: straight below the throat, then turning smoothly through the half-angle
   * psi over an arc length LS, then straight. chainPath gives the sideways offset, the height and the tilt.
   * Wedge: closing two tapes that each resist with a sideways force N through faces at half-angle alpha with
   * friction mu needs a pull F = 2 N tan(alpha + phi), phi = atan(mu). Left alone, the same sideways force drives
   * the slider back with 2 N tan(alpha - phi), which is zero when alpha <= phi.
   * Interlock: teeth of length Lt at pitch P on a tape bent to radius R open at their tips by P Lt / R. A head
   * with a bump of height b can leave or enter only when that reaches b, so R_crit = P Lt / b.
   */
  const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
  function chainPath(u, psi, LS = 1.4) { if (u <= 0) return { x: 0, z: u, a: 0 }; const n = 60, um = Math.min(u, LS); let x = 0, z = 0; for (let i = 0; i < n; i++) { const a = psi * smooth(((i + 0.5) / n) * um / LS); x += Math.sin(a) * (um / n); z += Math.cos(a) * (um / n); } if (u > LS) { x += Math.sin(psi) * (u - LS); z += Math.cos(psi) * (u - LS); } return { x, z, a: psi * smooth(u / LS) }; }
  const phiF = (mu) => Math.atan(mu);
  const pullForce = (N, alphaDeg, mu) => 2 * N * Math.tan(rad(alphaDeg) + phiF(mu));
  const backForce = (N, alphaDeg, mu) => Math.max(0, 2 * N * Math.tan(rad(alphaDeg) - phiF(mu)));
  const sliderLen = (overlap, alphaDeg) => overlap / Math.tan(rad(alphaDeg));
  const tipOpening = (P, Lt, R) => (P * Lt) / R;
  const critRadius = (P, Lt, b) => (P * Lt) / b;
  const teethPer = (P, length) => (2 * length) / P;
  const M = { smooth, chainPath, phiF, pullForce, backForce, sliderLen, tipOpening, critRadius, teethPer };
  (window.LabModels = window.LabModels || {}).zippers = M;

  /* ================= 1. teeth and slider (3D) ================= */
  /* ---------------- solids ----------------
   * A small modeler for machined, cast and pressed parts. Every solid is a triangle list whose normals are smoothed only
   * across edges flatter than a crease angle, so a turned face stays round and a machined edge stays an edge. Solids that
   * share a material and move together are merged into one mesh. */
  const solids = (S) => {
    const TH = S.THREE, V2 = (p) => new TH.Vector2(p[0], p[1]), V3 = (p) => new TH.Vector3(p[0], p[1], p[2]);
    const fromTri = (pos) => { const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.BufferAttribute(new Float32Array(pos), 3)); return g; };
    const crease = (geo, deg = 32) => {
      const g = geo.index ? geo.toNonIndexed() : geo, P = g.attributes.position.array, n = P.length / 3, fn = new Float32Array(n), un = new Float32Array(n), N = new Float32Array(3 * n), next = new Int32Array(n).fill(-1), head = new Map(), c0 = Math.cos((deg * Math.PI) / 180), key = new Int32Array(n);
      for (let t = 0; t < n / 3; t++) { const a = 9 * t, ux = P[a + 3] - P[a], uy = P[a + 4] - P[a + 1], uz = P[a + 5] - P[a + 2], vx = P[a + 6] - P[a], vy = P[a + 7] - P[a + 1], vz = P[a + 8] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z) || 1; fn[3 * t] = x; fn[3 * t + 1] = y; fn[3 * t + 2] = z; un[3 * t] = x / l; un[3 * t + 1] = y / l; un[3 * t + 2] = z / l; }
      for (let i = 0; i < n; i++) { const k = (Math.round(P[3 * i] * 5000) * 73856093) ^ (Math.round(P[3 * i + 1] * 5000) * 19349663) ^ (Math.round(P[3 * i + 2] * 5000) * 83492791); key[i] = k; const h = head.get(k); if (h !== undefined) next[i] = h; head.set(k, i); }
      for (let i = 0; i < n; i++) { const t = 3 * ((i / 3) | 0); let x = 0, y = 0, z = 0; for (let j = head.get(key[i]); j >= 0; j = next[j]) { const s = 3 * ((j / 3) | 0); if (un[s] * un[t] + un[s + 1] * un[t + 1] + un[s + 2] * un[t + 2] < c0 || Math.abs(P[3 * j] - P[3 * i]) + Math.abs(P[3 * j + 1] - P[3 * i + 1]) + Math.abs(P[3 * j + 2] - P[3 * i + 2]) > 1e-3) continue; x += fn[s]; y += fn[s + 1]; z += fn[s + 2]; } const l = Math.hypot(x, y, z); if (l > 1e-12) { N[3 * i] = x / l; N[3 * i + 1] = y / l; N[3 * i + 2] = z / l; } else { N[3 * i] = un[t]; N[3 * i + 1] = un[t + 1]; N[3 * i + 2] = un[t + 2]; } }
      const out = new TH.BufferGeometry(); out.setAttribute('position', new TH.BufferAttribute(P, 3)); out.setAttribute('normal', new TH.BufferAttribute(N, 3)); return out;
    };
    const quad = (o, a, b, c, d) => { o.push(...a, ...b, ...c, ...a, ...c, ...d); };
    // rings of equal length joined in turn; o.caps closes the ends, o.open leaves each ring open
    const loft = (rings, o = {}) => { const out = [], m = rings[0].length, w = o.open ? m - 1 : m; for (let i = 0; i + 1 < rings.length; i++) for (let j = 0; j < w; j++) { const k = (j + 1) % m; quad(out, rings[i][j], rings[i + 1][j], rings[i + 1][k], rings[i][k]); } if (o.caps) for (const [r, f] of [[rings[0], 0], [rings[rings.length - 1], 1]]) { const c = [0, 1, 2].map((q) => r.reduce((s, p) => s + p[q], 0) / m); for (let j = 0; j < m; j++) { const a = r[j], b = r[(j + 1) % m]; out.push(...c, ...(f ? a : b), ...(f ? b : a)); } } return crease(fromTri(out), o.crease); };
    // a profile [[x, r], ...] turned about the x axis from a0 to a1, angle 0 along +z and rising toward +y
    const turn = (prof, o = {}) => { const a0 = o.a0 ?? 0, a1 = o.a1 ?? 2 * Math.PI, k = o.seg ?? 64, out = [], at = (p, j) => { const a = a0 + ((a1 - a0) * (j % (a1 - a0 > 6.283 ? k : k + 1))) / k; return [p[0], p[1] * Math.sin(a), p[1] * Math.cos(a)]; }; for (let i = 0; i + 1 < prof.length; i++) for (let j = 0; j < k; j++) { const a = at(prof[i], j), b = at(prof[i + 1], j), c = at(prof[i + 1], j + 1), d = at(prof[i], j + 1); if (prof[i + 1][1] > 1e-7) out.push(...a, ...b, ...c); if (prof[i][1] > 1e-7) out.push(...a, ...c, ...d); } return crease(fromTri(out), o.crease); };
    // the flat face a cut leaves on a turned part: the closed profile laid in the half plane at angle a
    const face = (prof, a) => { const v = prof.map(V2), out = []; for (const [i, j, k] of TH.ShapeUtils.triangulateShape(v, [])) for (const q of [i, j, k]) out.push(prof[q][0], prof[q][1] * Math.sin(a), prof[q][1] * Math.cos(a)); return crease(fromTri(out)); };
    const round = (pts, r) => { const n = pts.length, sh = new TH.Shape(); pts.forEach((p, i) => { const a = V2(pts[(i + n - 1) % n]), b = V2(p), c = V2(pts[(i + 1) % n]), q = Math.min(p[2] ?? r, 0.49 * a.distanceTo(b), 0.49 * b.distanceTo(c)), s = b.clone().add(a.sub(b).setLength(q)), e = b.clone().add(c.sub(b).setLength(q)); if (i) sh.lineTo(s.x, s.y); else sh.moveTo(s.x, s.y); if (q > 1e-5) sh.quadraticCurveTo(b.x, b.y, e.x, e.y); }); sh.closePath(); return sh; };
    // a flat outline (list of points, corner radius r, or a Shape) pushed to thickness d along z, centered, with beveled edges
    const plate = (pts, d, o = {}) => { const sh = Array.isArray(pts) ? round(pts, o.r ?? 0) : pts, b = o.bevel ?? 0.02; (o.holes || []).forEach((h) => { if (h.length === 3 && !Array.isArray(h[0])) { const p = new TH.Path(); p.absarc(h[0], h[1], h[2], 0, 2 * Math.PI, true); sh.holes.push(p); } else sh.holes.push(round(h, o.hr ?? 0.1)); }); return crease(new TH.ExtrudeGeometry(sh, { depth: Math.max(1e-4, d - 2 * b), bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: o.bs ?? 2, curveSegments: o.cs ?? 10 }).translate(0, 0, -d / 2 + b), o.crease ?? 38); };
    const block = (w, d, h, r = 0.06, b = 0.03) => plate([[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]], h, { r, bevel: b });
    // a bar or hose through points; r is a number, or a function of the fraction along it that may give two half-widths; o.p > 2 squares the section off
    const bar = (pts, r, o = {}) => { const c = new TH.CatmullRomCurve3(pts.map(V3), !!o.closed, 'centripetal'), n = o.n ?? pts.length * 10, m = o.k ?? 16, F = c.computeFrenetFrames(n, !!o.closed), R = typeof r === 'function' ? r : () => r, e = 2 / (o.p ?? 2), pw = (t) => Math.sign(t) * Math.abs(t) ** e, rings = []; for (let i = 0; i <= n; i++) { const p = c.getPointAt(i / n), q = R(i / n), ry = q[1] ?? q, rx = q[0] ?? q; rings.push(Array.from({ length: m }, (_, j) => { const a = (2 * Math.PI * (j + 0.5)) / m, x = rx * pw(Math.cos(a)), y = ry * pw(Math.sin(a)); return [p.x + x * F.normals[i].x + y * F.binormals[i].x, p.y + x * F.normals[i].y + y * F.binormals[i].y, p.z + x * F.normals[i].z + y * F.binormals[i].z]; })); } return loft(rings, { caps: !o.closed, crease: o.crease ?? 50 }); };
    const hex = (r, h, o = {}) => { const a = turn([[0, 0], [0, r * 1.18], [h * 0.12, r * 1.18], [h * 0.12, r]], { seg: 28, crease: 20 }), b = turn([[h * 0.12, r], [h * 0.86, r], [h, r * 0.84], [h, 0]], { seg: 6, crease: 20 }); return merge(o.stud ? [a, b, turn([[h, r * 0.5], [h + o.stud, r * 0.5], [h + o.stud + 0.03, r * 0.42], [h + o.stud + 0.03, 0]], { seg: 18, crease: 20 })] : [a, b]); };
    // moved copy: p position, r Euler angles (applied x, then y, then z), s scale, or m a Matrix4
    const at = (g, o = {}) => { const M = o.m ? o.m.clone() : new TH.Matrix4().compose(V3(o.p ?? [0, 0, 0]), new TH.Quaternion().setFromEuler(new TH.Euler(...(o.r ?? [0, 0, 0]), 'ZYX')), typeof o.s === 'number' ? new TH.Vector3(o.s, o.s, o.s) : V3(o.s ?? [1, 1, 1])); const h = g.clone().applyMatrix4(M); if (M.determinant() < 0) for (const q of [h.attributes.position.array, h.attributes.normal.array]) for (let i = 0; i < q.length; i += 9) for (let k = 0; k < 3; k++) { const t = q[i + 3 + k]; q[i + 3 + k] = q[i + 6 + k]; q[i + 6 + k] = t; } return h; };
    // the frame whose x axis runs from a toward b (z axis kept as near `up` as it can be), as a Matrix4
    const along = (a, b, up = [0, 0, 1]) => { const x = V3(b).sub(V3(a)).normalize(), z = V3(up); z.addScaledVector(x, -z.dot(x)); if (z.lengthSq() < 1e-9) z.set(0, 1, 0).addScaledVector(x, -x.y); z.normalize(); return new TH.Matrix4().makeBasis(x, z.clone().cross(x), z).setPosition(V3(a)); };
    const merge = (list) => { const l = list.flat(9).filter(Boolean), n = l.reduce((s, g) => s + g.attributes.position.count, 0), P = new Float32Array(3 * n), N = new Float32Array(3 * n); let k = 0; for (const g of l) { P.set(g.attributes.position.array, k); N.set(g.attributes.normal.array, k); k += g.attributes.position.array.length; } const out = new TH.BufferGeometry(); out.setAttribute('position', new TH.BufferAttribute(P, 3)); out.setAttribute('normal', new TH.BufferAttribute(N, 3)); return out; };
    const mesh = (list, mat, parent, o = {}) => { const m = new TH.Mesh(Array.isArray(list) ? merge(list) : list, mat); m.castShadow = o.cast ?? true; m.receiveShadow = o.receive ?? true; parent?.add(m); return m; };
    const spin = (k, f) => Array.from({ length: k }, (_, i) => f((2 * Math.PI * i) / k, i));
    // points on the picture plane of a view: u and v run from the target, in units of half the frame's height
    const plane = (cam, tgt, fov) => { const d = V3(tgt).sub(V3(cam)), r = d.clone().cross(new TH.Vector3(0, 0, 1)).normalize(), u = r.clone().cross(d).normalize(), h = d.length() * Math.tan((fov * Math.PI) / 360); return (a, b) => V3(tgt).addScaledVector(r, a * h).addScaledVector(u, b * h).toArray(); };
    return { plane, crease, loft, turn, face, round, plate, block, bar, hex, at, along, merge, mesh, spin, fromTri, V3 };
  };
  /* 1 unit = 5 mm, so the teeth are 0.8 apart on each tape, as in a large metal zipper with a chain 9.7 mm wide. A tooth lies
   * along the row's sideways direction: its head crosses the middle line and carries a bump above and a hollow beneath, both
   * centered on that line so that the bump of one tooth stands in the hollow of the next. The head thins toward its tip,
   * which is what lets it swing into the gap. toothTop and toothBot give its two faces against the distance x from the
   * middle line (positive toward its own tape), at mid depth. */
  const PT = 0.8, NT = 14, PSI = rad(27), LS = 1.4, TIP = 0.33, HT = 0.18, BUMP = 0.07, HOLE = 0.1, RB = 0.13, RH = 0.2, OUT = 0.97;
  const hill = (r, w) => (r < w ? 0.5 * (1 + Math.cos(PI * (r / w) ** 1.5)) : 0), halfT = (x) => HT - 0.1 * Math.max(0, -x / TIP) ** 2;
  const toothTop = (x, y = 0) => halfT(x) + BUMP * hill(Math.hypot(x, y), RB), toothBot = (x, y = 0) => -halfT(x) + HOLE * hill(Math.hypot(x, y), RH);
  // where a point of row s (-1 left, 1 right), x sideways and z along the tooth's own axes, stands when the throat is at height zs
  const rowPoint = (s, a, zs, x = 0, z = 0) => { const p = chainPath(a - zs, PSI, LS), c = Math.cos(p.a), n = Math.sin(p.a); return [s * (p.x + x * c + z * n), zs + p.z - x * n + z * c]; };
  // outline of the slider's guides: the channel's outer wall and the wedge between the rows, at clearances from the teeth
  const WALL = 1.0, WEDGE = 0.38, U1 = 2.75, wall = (d, u0 = -1.3) => { const l = []; for (let i = 0; i <= 40; i++) { const u = u0 + ((U1 - u0) * i) / 40; l.push(rowPoint(1, u, 0, d)); } return l; };
  const wedge = (() => { const l = []; for (let i = 0; i <= 24; i++) { const p = rowPoint(1, 1.2 + ((U1 - 1.2) * i) / 24, 0, -WEDGE); if (p[0] > 0.02) l.push(p); } return l; })();
  const toothOutline = () => { const up = [], lo = []; for (let i = 0; i <= 40; i++) { const x = -TIP + ((OUT + TIP) * i) / 40; up.push([x, toothTop(x)]); lo.push([x, toothBot(x)]); } return [...up, ...lo.reverse()]; };
  Object.assign(M, { PT, NT, PSI, TIP, OUT, toothTop, toothBot, rowPoint, wall, wedge, WALL, WEDGE });
  function buildZip(S) {
    const TH = S.THREE, G3 = solids(S), { loft, plate, bar, at, mesh, merge } = G3, root = new TH.Group();
    const brass = S.mat('#dbb468', { metal: 1, rough: 0.27, coat: 0 }), steel = S.mat('#ccd1d6', { metal: 1, rough: 0.24, coat: 0 }), glass = S.mat('#dfe9ee', { glass: true, rough: 0, thickness: 0.05, ior: 1.2 });
    /* ---- one tooth, lying along +x: head with bump and hollow, body with two legs clamped round the cord of the tape ---- */
    const headG = (() => { const m = 44, edge = (t) => { const c = Math.cos(t), s = Math.sin(t), e = 2 / 2.7; return [TIP * Math.sign(c) * Math.abs(c) ** e, 0.34 * Math.sign(s) * Math.abs(s) ** e]; }, ring = (q, f) => Array.from({ length: m }, (_, j) => { const [a, b] = edge((TAU * j) / m), x = a * q, y = b * q; return [x, y, f(x, y)]; }), qs = [0.004, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.36, 0.42, 0.5, 0.6, 0.75, 0.92]; const top = (x, y) => toothTop(x, y), bot = (x, y) => toothBot(x, y);
      return loft([...qs.map((q) => ring(q, bot)), ring(0.97, (x, y) => bot(x, y) + 0.012), ring(1, (x, y) => bot(x, y) + 0.045), ring(1, (x, y) => top(x, y) - 0.045), ring(0.97, (x, y) => top(x, y) - 0.012), ...qs.slice().reverse().map((q) => ring(q, top))], { crease: 45 }); })();
    const legs = [[0.1, -0.3], [0.32, -0.36], [0.86, -0.38], [OUT, -0.33], [OUT, -0.085], [0.8, -0.075], [0.74, -0.15], [0.62, -0.175], [0.5, -0.13], [0.45, 0], [0.5, 0.13], [0.62, 0.175], [0.74, 0.15], [0.8, 0.075], [OUT, 0.085], [OUT, 0.33], [0.86, 0.38], [0.32, 0.36], [0.1, 0.3]];
    const tooth = merge([headG, plate(legs, 2 * HT - 0.012, { r: 0.05, bevel: 0.035, bs: 2, cs: 3 })]), left = at(tooth, { s: [-1, 1, 1] });
    const teeth = [[-1, left], [1, tooth]].map(([s, g]) => { const im = new TH.InstancedMesh(g, brass, NT); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; root.add(im); return { s, im }; });

    /* ---- tapes: woven cloth 0.6 mm thick with a cord along the edge that the teeth grip ---- */
    const cv = document.createElement('canvas'); cv.width = cv.height = 128; { const c = cv.getContext('2d'); for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const over = ((i < 8 ? i + j : i - j + 32) % 4) < 2, k = over ? 214 : 150, r = (i * 7 + j * 13) % 5; c.fillStyle = `rgb(${k + 3 * r},${k + 3 * r},${k + 3 * r})`; c.fillRect(i * 8, j * 8, 8, 8); c.fillStyle = 'rgba(0,0,0,.28)'; if (over) c.fillRect(i * 8, j * 8, 1.6, 8); else c.fillRect(i * 8, j * 8, 8, 1.6); } }
    const weave = new TH.CanvasTexture(cv); weave.wrapS = weave.wrapT = TH.RepeatWrapping; weave.anisotropy = 8; weave.colorSpace = TH.SRGBColorSpace; const cloth = S.mat('#ffffff', { rough: 0.92, coat: 0, map: weave, bumpMap: weave, bumpScale: 1.6 }); cloth.color.set('#3f5f97');
    const A0 = -1.4, A1 = 12.6, NA = 170, SS = [0.62, 0.8, 0.95, 1.15, 1.4, 1.7, 2.0, 2.3, 2.6, 2.86, 2.95], TK = 0.055;
    const tapes = [-1, 1].map((s) => { const nS = SS.length, row = 2 * nS, pos = new Float32Array((NA + 1) * row * 3), uv = new Float32Array((NA + 1) * row * 2), ix = []; for (let i = 0; i < NA; i++) for (let k = 0; k < row; k++) { const a = i * row + k, b = i * row + ((k + 1) % row); if (s > 0) ix.push(a, b, a + row, b, b + row, a + row); else ix.push(a, a + row, b, b, a + row, b + row); }
      for (let i = 0; i <= NA; i++) for (let k = 0; k < row; k++) { const q = k < nS ? k : row - 1 - k; uv[2 * (i * row + k)] = SS[q] / 0.62; uv[2 * (i * row + k) + 1] = (A0 + ((A1 - A0) * i) / NA) / 0.62; }
      const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.BufferAttribute(pos, 3)); g.setAttribute('uv', new TH.BufferAttribute(uv, 2)); g.setIndex(ix); const m = new TH.Mesh(g, cloth); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; root.add(m);
      const cord = S.tube([[0, 0, 0], [0, 0, 1]], { r: 0.125, radial: 10, segments: 200, add: false }); cord.material = cloth; cord.frustumCulled = false; root.add(cord); return { s, g, pos, row, nS, cord }; });
    // close to the teeth the cloth follows them; farther out it shears into a gentler bend, with a slight fullness out of plane
    const cloth3 = (s, a, zs, d) => { const u = a - zs, e = Math.max(0, d - 0.95), p = rowPoint(s, a, zs, Math.min(d, 0.95)); if (!e) return [p[0], 0, p[1]]; const t = PSI * smooth((u + 1.1 * e) / (LS + 2.2 * e)); return [p[0] + s * e * Math.cos(t), 0.1 * e * Math.sin(1.25 * (u - 1)) * Math.exp(-((u - 1.5) ** 2) / 9), p[1] - e * Math.sin(t)]; };

    /* ---- slider: back plate, guides along both sides, the wedge, a front plate of glass, and the pull on its bridge ---- */
    const sl = new TH.Group(); root.add(sl); const yz = (g, y) => at(g, { r: [PI / 2, 0, 0], p: [0, y, 0] }), mirror = (l) => l.map(([x, z]) => [-x, z]).reverse();
    const side = wall(WALL + 0.17), top = [rowPoint(1, U1, 0, -0.1), rowPoint(1, U1, 0, -0.55), [0, 2.62]], outline = [...side, ...top, ...mirror(top.slice(0, 2)), ...mirror(side)], inner = wall(WALL);
    const guide = (q) => { const l = [...side, ...inner.slice().reverse()]; return q > 0 ? l : l.map(([x, z]) => [-x, z]).reverse(); }, wd = [[0, wedge[0][1] - 0.05], ...wedge, [0.3, 2.72], [0, 2.6]], wedgeP = [...wd.slice(0, -1), [0, 2.6], ...mirror(wd.slice(1, -1))];
    mesh([yz(plate(outline, 0.15, { r: 0.02, bevel: 0.04, bs: 3 }), 0.505), [-1, 1].flatMap((q) => [yz(plate(guide(q), 0.34, { r: 0, bevel: 0.02 }), 0.29), yz(plate(guide(q), 0.46, { r: 0, bevel: 0.03 }), -0.35)]), yz(plate(wedgeP, 0.98, { r: 0.02, bevel: 0.03 }), 0.0)], steel, sl);
    const pane = mesh(yz(plate(outline.map(([x, z]) => [x, z]), 0.11, { r: 0.02, bevel: 0.03, bs: 3 }), -0.51), glass, sl, { cast: false }); pane.renderOrder = 2;
    mesh([bar([[0, -0.54, -0.8], [0, -0.78, -0.76], [0, -0.92, -0.45], [0, -0.92, 0.25], [0, -0.78, 0.56], [0, -0.54, 0.6]], () => [0.075, 0.13], { n: 40, k: 16, p: 4 })], steel, sl);
    { const tab = plate([[-0.3, 0.26], [0.3, 0.26], [0.36, -0.6], [0.4, -2.35], [-0.4, -2.35], [-0.36, -0.6]], 0.12, { r: 0.2, bevel: 0.035, bs: 3, holes: [[[-0.17, 0.12], [0.17, 0.12], [0.17, -0.62], [-0.17, -0.62]], [[-0.2, -1.55], [0.2, -1.55], [0.22, -2.1], [-0.22, -2.1]]], hr: 0.12 }); mesh(at(tab, { r: [PI / 2 - rad(42), 0, 0], p: [0, -1.02, -0.52] }), steel, sl); }
    // bottom stop: a staple through both tapes just under the last pair of teeth
    mesh([-0.45, 0.45].map((y) => at(plate([[-0.85, -0.16], [0.85, -0.16], [0.85, 0.16], [-0.85, 0.16]], 0.1, { r: 0.1, bevel: 0.03 }), { p: [0, y * 0.52, -0.62], r: [PI / 2, 0, 0] })), brass, root);
    // top stops, one on each tape above the last tooth
    const stops = [-1, 1].map((s) => mesh(at(plate([[0.42, -0.22], [0.98, -0.22], [0.98, 0.22], [0.42, 0.22]], 0.52, { r: 0.12, bevel: 0.05 }), { r: [PI / 2, 0, 0], s: [s, 1, 1] }), brass, root));
    S.add(root); const m4 = new TH.Matrix4();
    const pose = (zs) => { sl.position.z = zs;
      for (const { s, im } of teeth) { for (let i = 0; i < NT; i++) { const p = chainPath(i * PT + (s > 0 ? PT / 2 : 0) - zs, PSI, LS); m4.makeRotationY(s * p.a).setPosition(s * p.x, 0, zs + p.z); im.setMatrixAt(i, m4); } im.instanceMatrix.needsUpdate = true; }
      stops.forEach((o, k) => { const s = k ? 1 : -1, p = chainPath(NT * PT + 0.35 - zs, PSI, LS); o.position.set(s * p.x, 0, zs + p.z); o.rotation.y = s * p.a; });
      for (const t of tapes) { const line = []; for (let i = 0; i <= NA; i++) { const a = A0 + ((A1 - A0) * i) / NA; for (let k = 0; k < t.nS; k++) { const q = cloth3(t.s, a, zs, SS[k]), j = 3 * (i * t.row + k), h = 3 * (i * t.row + t.row - 1 - k), w = k === t.nS - 1 ? TK * 0.5 : TK; t.pos[j] = t.pos[h] = q[0]; t.pos[j + 1] = q[1] - w; t.pos[h + 1] = q[1] + w; t.pos[j + 2] = t.pos[h + 2] = q[2]; } line.push(cloth3(t.s, a, zs, 0.62)); } t.g.attributes.position.needsUpdate = true; t.g.computeVertexNormals(); t.cord.update(line); t.cord.material = cloth; } };
    return { root, pose, plane: G3.plane };
  }
  // the two rows of teeth near the slider, from the same outlines and places as the 3D scene (mm)
  function zoomFig(host, zs, maxH) { const f = L.fig(host, { x: [-13, 13], y: [zs * 5 - 9, zs * 5 + 16], equal: true, maxH, axes: false, grid: false }), up = (l) => l.map(([x, z]) => [x * 5, (z + zs) * 5]), flip = (l) => l.map(([x, z]) => [-x, z]), out = wall(WALL + 0.17), inn = wall(WALL);
    for (const q of [(l) => l, flip]) f.poly(up(q([...out, ...inn.slice().reverse()])), { c: 'muted', fill: 'muted', fo: 0.45, w: 1.2 }); { const w = [[0, wedge[0][1] - 0.05], ...wedge, [0, 2.6]]; f.poly(up([...w, ...flip(w).reverse()]), { c: 'muted', fill: 'muted', fo: 0.45, w: 1.2 }); }
    const o = toothOutline(); for (const s of [-1, 1]) for (let k = 0; k < NT; k++) { const a = k * PT + (s > 0 ? PT / 2 : 0); if (a - zs < -2.4 || a - zs > 4.2) continue; f.poly(o.map(([x, z]) => rowPoint(s, a, zs, x, z).map((q) => q * 5)), { c: s < 0 ? 'c1' : 'c2', fill: s < 0 ? 'c1' : 'c2', fo: 0.3, w: 1.3 }); }
    f.text(0, (zs + 2.05) * 5, T('wedge', 'くさび'), { small: true, dy: 4 }); return f; }
  D['zipper-teeth'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx; const small = (ctx.host.clientWidth || 900) < 560;
      if (!st.frame || !st.frame.isConnected) { ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame); const row = L.h('div', 'lab-row', st.frame); st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row); st.cap2 = L.h('p', 'lab-cap', st.c1); st.g2 = L.h('div', '', st.c1); st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2); st.leg = L.h('div', '', st.frame); }
      const zs = 1 + 7.5 * v.pos, closed = Math.floor(zs / (PT / 2)); st.zs = zs;
      L.setText(st.cap1, T(tx`A metal zipper with the front plate of its slider made of glass. Each tooth is clamped to the edge of a cloth tape and carries a bump on its upper face and a matching hollow beneath. Inside the slider the two rows are steered together down a Y-shaped channel: each tooth arrives tilted, drops its head into the gap that has just opened between two teeth of the other row, and is straightened as the channel narrows.`, tx`スライダーの前の板をガラスにした、金属のファスナーです。それぞれの務歯（エレメント）は布のテープの縁に固定され、上の面に突起、下の面にそれに合うくぼみがあります。スライダーの中で、二つの列は Y 字形の通路に沿って導かれます。それぞれの務歯は傾いて入り、反対側の列の二つの務歯の間にちょうど開いたすき間に頭を入れ、通路が狭くなるにつれてまっすぐになります。`));
      L.setText(st.cap2, T(tx`The path of the two rows of teeth, seen from the front. Below the slider they share one line; inside it each row curves away, and above it they run straight at \(${fmt((PSI * 180) / PI, 0)}^\circ\) to the closed chain. Drag the gold point to run the slider up and down.`, tx`二つの務歯の列がたどる道を、正面から見た図です。スライダーの下では一本の線を共有し、スライダーの中ではそれぞれの列が曲がって離れ、その上では、閉じた列に対して \(${fmt((PSI * 180) / PI, 0)}^\circ\) でまっすぐ進みます。金色の点をドラッグして、スライダーを上下に動かしてください。`));
      L.setText(st.cap3, T('A close view inside the slider, cut through the middle of the teeth. Where the rows bend, the teeth fan out and a head of the other row slips between them. Lower down the gap has closed and each bump sits in the hollow above it.', 'スライダーの内部を拡大し、務歯の中央で切った図です。列が曲がるところで務歯が扇形に開き、その間に反対側の列の頭が滑り込みます。その下ではすき間が閉じ、それぞれの突起が、上の務歯のくぼみに収まっています。'));
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const g = L.fig(st.g2, { x: [-34, 34], y: [-4, 66], equal: true, maxH: 440, xlabel: T('across the zipper (mm)', 'ファスナーの幅方向（mm）'), ylabel: T('height (mm)', '高さ（mm）') });
      { const box = wall(WALL + 0.17).map(([x, z]) => [x * 5, (z + zs) * 5]); g.poly([...box, ...box.map(([x, y]) => [-x, y]).reverse()], { c: 'muted', fill: 'grid', fo: 0.5, w: 1.2 }); }
      for (const s of [-1, 1]) g.line(L.seq(80, (i) => { const p = chainPath((11.2 * i) / 79 - zs, PSI); return [s * (p.x * 5 + 0.25), (zs + p.z) * 5]; }), { c: s < 0 ? 'c1' : 'c2', w: 2.6 });
      g.handle(0, zs * 5, { c: 'hl', axis: 'y', bounds: [-34, 34, 5, 42.5], label: T('slider', 'スライダー'), onDrag: (x, y) => ctx.set('pos', clamp(Math.round(((y / 5 - 1) / 7.5) * 50) / 50, 0, 1)) });
      zoomFig(st.g3, zs, 440);
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('left row', '左の列') }, { c: 'c2', label: T('right row', '右の列') }, { c: 'muted', kind: 'fill', label: T('slider', 'スライダー') }]);
      ctx.readout([
        { k: T('teeth locked together below the slider', 'スライダーの下でかみ合っている務歯'), v: tx`\(${closed}\)`, tone: 'key' },
        { k: T('pitch along the closed chain', '閉じた列での間隔'), v: tx`\(${fmt((PT / 2) * 5, 1)}\ \mathrm{mm}\)` },
        { k: T('pitch along each tape', 'それぞれのテープ上の間隔'), v: tx`\(${fmt(PT * 5, 1)}\ \mathrm{mm}\)` },
        { k: T('each row is turned through', 'それぞれの列が曲がる角度'), v: tx`\(${fmt((PSI * 180) / PI, 0)}^\circ\)` },
      ], T('Nothing in the slider squeezes the teeth shut. It only brings them to the right place at the right tilt, one after another, and the shape of the teeth does the locking.', 'スライダーは、務歯を締め付けているわけではありません。務歯を一つずつ、正しい位置に正しい傾きで運ぶだけで、かみ合わせは務歯の形が行います。'));
      const VW = small ? { cam: [9, -30, 13.5], tgt: [0, 0, 5.4], fov: 30.5 } : { cam: [9, -30, 13.5], tgt: [0, 0, 5.5], fov: 25.5 };
      L.view3d(ctx, v, {
        host: st.v3, aspect: small ? 1.05 : 0.74, maxH: 660, camera: VW.cam, target: VW.tgt, fov: VW.fov,
        label: T('3D zipper with a glass-fronted slider. Drag to rotate.', '前面がガラスのスライダーの付いたファスナーの 3D 表示。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; if (S.key?.shadow) S.key.shadow.normalBias = 0.02; const zp = buildZip(S), at2 = zp.plane(VW.cam, VW.tgt, VW.fov), k = small ? 0.8 : 1.12, mk = (en, ja, p) => S.label(T(en, ja), p, { small: true, to: p }), a = mk('slider', 'スライダー', at2(k, 0)), b = mk('tape', 'テープ', at2(-k - 0.12, -0.62)), c = mk('teeth', '務歯', at2(k, -0.74));
          st.draw = () => { const zs = st.zs; zp.pose(zs); const q = rowPoint(1, zs + 1.6, zs, 1.12), t = rowPoint(-1, 0.6, zs, 2.6), e = rowPoint(1, PT / 2, zs, 0.7); a.point([q[0], -0.5, q[1]]); b.point([t[0], -0.06, t[1]]); c.point([e[0], -0.38, e[1]]); a.set(at2(k, (zs - 5.0) / 7.4)); };
          st.draw();
        },
        update(S) { st.draw(); S.invalidate(); },
        fallback() { st.flat = true; st.v3.replaceChildren(); zoomFig(st.v3, st.zs, 420); },
      });
    },
  };

  /* ================= 2. the slider is a wedge ================= */
  D['slider-wedge'] = {
    render(ctx, v) {
      const F = pullForce(v.N, v.al, v.mu), B = backForce(v.N, v.al, v.mu), ph = (phiF(v.mu) * 180) / PI, len = sliderLen(3, v.al);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Force on the slider against the half-angle of its Y, with each tape pulling sideways at \(${fmt(v.N, 0)}\) N where the rows meet. Blue is the pull needed to close the zipper. Red is the push the tapes give the slider back down when it is let go: below \(${fmt(ph, 1)}\)°, the angle of friction, there is none and the slider stays where it is left. Drag the gold point.`, tx`スライダーにかかる力を、Y 字の半角に対して描いています。列が出会うところで、それぞれのテープが横に \(${fmt(v.N, 0)}\) N で引いている場合です。青は、ファスナーを閉じるのに必要な引く力です。赤は、スライダーを離したときに、テープがスライダーを押し戻す力です。摩擦角である \(${fmt(ph, 1)}\)° より小さいと、この力はなく、スライダーは離した位置にとどまります。金色の点をドラッグしてください。`));
      const a = L.fig(c1, { x: [5, 50], y: [0, 100], aspect: 0.7, maxH: 350, xlabel: T('half-angle of the Y (degrees)', 'Y 字の半角（度）'), ylabel: T('force on the slider (N)', 'スライダーにかかる力（N）') });
      a.seg([ph, 0], [ph, 88], { c: 'muted', dash: '5 4', w: 1.4 }); a.line(L.sample(5, 50, 90, (q) => Math.min(100, pullForce(v.N, q, v.mu))), { c: 'c1', w: 2.8 }); a.line(L.sample(5, 50, 90, (q) => Math.min(100, backForce(v.N, q, v.mu))), { c: 'c2', w: 2.4 });
      a.handle(v.al, Math.min(100, F), { c: 'hl', axis: 'x', bounds: [5, 50, 0, 100], label: T('half-angle', '半角'), onDrag: (x) => ctx.set('al', clamp(Math.round(x), 5, 50)) });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Length of slider needed to bring the rows together through 3 mm of overlap. A narrow Y is easy to pull and holds its place, but it has to be long; a wide one is short and stiff and slides open by itself. Real sliders sit near 25 to 30 degrees and add a small catch to stop them creeping.`, tx`3 mm の重なりを通して列を合わせるのに必要な、スライダーの長さです。狭い Y 字は引きやすく、その場にとどまりますが、長くなければなりません。広い Y 字は短くて済みますが、動きが重く、ひとりでに開いてしまいます。実際のスライダーは 25° から 30° の付近にあり、ずり下がりを防ぐ小さな爪が付いています。`));
      const b = L.fig(c2, { x: [5, 50], y: [0, 35], aspect: 0.7, maxH: 350, xlabel: T('half-angle of the Y (degrees)', 'Y 字の半角（度）'), ylabel: T('length of the arms (mm)', '腕の長さ（mm）') });
      b.line(L.sample(5, 50, 90, (q) => Math.min(35, sliderLen(3, q))), { c: 'c3', w: 2.8 }); b.dot(v.al, Math.min(35, len), { c: 'hl', r: 6 });
      L.legend(ctx.host, [{ c: 'c1', label: T('pull to close', '閉じるために引く力') }, { c: 'c2', label: T('push back when released', '離したときに押し戻す力') }, { c: 'muted', dash: true, label: T('angle of friction', '摩擦角') }, { c: 'c3', label: T('length needed', '必要な長さ') }]);
      ctx.readout([
        { k: T('angle of friction', '摩擦角'), v: tx`\(${fmt(ph, 1)}^\circ\)` },
        { k: T('pull needed to close', '閉じるために引く力'), v: tx`\(${fmt(F, 1)}\ \mathrm{N}\)`, tone: 'key' },
        { k: T('closing force gained per newton of pull', '引く力 1 N あたりの閉じる力'), v: tx`\(${fmt((2 * v.N) / F, 2)}\ \mathrm{N}\)` },
        { k: T('push back on a free slider', '離したスライダーを押し戻す力'), v: tx`\(${fmt(B, 1)}\ \mathrm{N}\)`, tone: B > 0 ? 'warn' : 'good' },
        { k: T('arms must be', '必要な腕の長さ'), v: tx`\(${fmt(len, 1)}\ \mathrm{mm}\)` },
      ], T(B > 0 ? 'The Y is wider than the angle of friction, so a sideways pull on the tapes pushes the slider down. Without a catch this zipper works itself open.' : 'The Y is narrower than the angle of friction: however hard the tapes are pulled apart, the slider does not move. The zipper is self-locking.', B > 0 ? 'Y 字が摩擦角より広いので、テープを横に引くとスライダーが押し下げられます。爪がなければ、このファスナーはひとりでに開いていきます。' : 'Y 字が摩擦角より狭いので、テープをどれほど強く引き離しても、スライダーは動きません。このファスナーは自分で止まります。'));
    },
  };

  /* ================= 3. why closed teeth hold ================= */
  D['tooth-interlock'] = {
    render(ctx, v) {
      const open = tipOpening(v.P, v.Lt, v.R), rc = critRadius(v.P, v.Lt, v.b), free = open >= v.b, per = teethPer(v.P, 100);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`One row of teeth on a tape bent to a radius of \(${fmt(v.R, 0)}\) mm, drawn to scale. Bending the tape fans the teeth out, so the gaps between them are wider at the tips than at the tape. A tooth from the other row (red) needs the gap to grow by the height of its bump, \(${fmt(v.b, 2)}\) mm, before its head can pass in or out.`, tx`半径 \(${fmt(v.R, 0)}\) mm に曲げたテープ上の、一列の務歯を縮尺どおりに描いています。テープを曲げると務歯が扇形に広がるので、務歯の間のすき間は、テープ側より先端側で広くなります。反対側の列の務歯（赤）は、すき間が突起の高さ \(${fmt(v.b, 2)}\) mm だけ広がらないと、頭を出し入れできません。`));
      const span = 4 * v.P, a = L.fig(c1, { x: [-span * 0.75, span * 0.75], y: [-2, v.Lt + 6], equal: true, aspect: 0.75, maxH: 360, axes: false, grid: false });
      const w = v.P * 0.42; for (let k = -2; k <= 2; k++) { const th = (k * v.P) / v.R, c = Math.cos(th), s = Math.sin(th), base = [v.R * s, v.R * c - v.R], q = (dx, dy) => [base[0] + dx * c + dy * s, base[1] - dx * s + dy * c]; a.poly([q(-w / 2, 0), q(w / 2, 0), q(w / 2, v.Lt), q(-w / 2, v.Lt)], { c: 'c1', fill: 'c1', fo: 0.35, w: 1.4 }); a.circle(q(0, v.Lt * 0.72)[0], q(0, v.Lt * 0.72)[1] , Math.max(0.15, v.b * 0.6), { c: 'c1', fill: 'c1', fo: 0.8, w: 0 }); }
      a.line(L.sample(-0.9, 0.9, 40, (u) => 0).map((_, i) => { const th = ((-2.6 + (5.2 * i) / 39) * v.P) / v.R; return [v.R * Math.sin(th), v.R * Math.cos(th) - v.R]; }), { c: 'ink', w: 2.4 });
      { const th = (0.5 * v.P) / v.R, c = Math.cos(th), s = Math.sin(th), lift = free ? v.Lt * 0.9 : 0, q = (dx, dy) => [v.R * s + dx * c + dy * s, v.R * c - v.R - dx * s + dy * c]; a.poly([q(-w / 2, v.Lt * 0.3 + lift), q(w / 2, v.Lt * 0.3 + lift), q(w / 2, v.Lt * 1.3 + lift), q(-w / 2, v.Lt * 1.3 + lift)], { c: 'c2', fill: 'c2', fo: free ? 0.2 : 0.45, w: 1.4 }); }
      L.setText(L.h('p', 'lab-cap', c2), T(tx`How much the gap at the tips widens against the radius of the bend. Laid flat, or curved as gently as cloth on a body curves, the teeth stay locked. Only a bend tighter than \(${fmt(rc, 0)}\) mm lets them go, and the one place a zipper is bent that tightly is inside its slider. Drag the gold point.`, tx`先端でのすき間の広がりを、曲げの半径に対して描いています。平らに置いたとき、あるいは体に沿う布のように緩やかに曲がっているとき、務歯はかみ合ったままです。\(${fmt(rc, 0)}\) mm よりきつく曲げたときだけ外れます。ファスナーがそこまできつく曲げられるのは、スライダーの中だけです。金色の点をドラッグしてください。`));
      const b = L.fig(c2, { x: [5, 100], y: [0, 2], aspect: 0.75, maxH: 360, xlabel: T('radius of the bend (mm)', '曲げの半径（mm）'), ylabel: T('gap widens by (mm)', 'すき間の広がり（mm）') });
      b.hline(v.b, { c: 'c2', dash: '5 4' }); b.line(L.sample(5, 100, 120, (q) => Math.min(2, tipOpening(v.P, v.Lt, q))), { c: 'c1', w: 2.8 }); if (rc <= 100 && rc >= 5) b.seg([rc, 0], [rc, 1.75], { c: 'muted', dash: '3 3', w: 1.4 });
      b.handle(v.R, Math.min(2, open), { c: 'hl', axis: 'x', bounds: [5, 100, 0, 2], label: T('radius of the bend', '曲げの半径'), onDrag: (x) => ctx.set('R', clamp(Math.round(x), 5, 100)) });
      L.legend(ctx.host, [{ c: 'c1', label: T('teeth on the bent tape; widening', '曲げたテープ上の務歯、広がり') }, { c: 'c2', label: T('tooth of the other row; height of its bump', '反対側の務歯、突起の高さ') }]);
      ctx.readout([
        { k: T('gap at the tips widens by', '先端でのすき間の広がり'), v: tx`\(${fmt(open, 2)}\ \mathrm{mm}\)`, tone: 'key' },
        { k: T('the other row', '反対側の列'), v: T(free ? 'can pass in and out' : 'is locked in', free ? '出入りできる' : 'かみ合ったまま'), tone: free ? 'warn' : 'good' },
        { k: T('tightest bend that stays locked', 'かみ合いを保てる最もきつい曲げ'), v: tx`\(${fmt(rc, 0)}\ \mathrm{mm}\)` },
        { k: T('teeth in 10 cm of closed zipper', '閉じたファスナー 10 cm の務歯の数'), v: tx`\(${fmt(per, 0)}\)` },
        { k: T('each carries, of 200 N across 10 cm', '10 cm に 200 N かかるときの、1 個あたりの力'), v: tx`\(${fmt(200 / per, 1)}\ \mathrm{N}\)` },
      ], T('Pulling the tapes apart cannot open the gaps, because it does not bend the tape. That is why a closed zipper fails by tearing a tooth off its tape, not by unlocking.', 'テープを引き離しても、テープは曲がらないので、すき間は開きません。閉じたファスナーが、かみ合いが外れるのではなく、務歯がテープからちぎれることで壊れるのはこのためです。'));
    },
  };
})();
