'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = window.LabDefs = window.LabDefs || {};
  const PI = Math.PI, DEG = PI / 180, tx = String.raw;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------- model (pure, checked by checks/quaternions.cjs) ---------- */
  // quaternions as [w, x, y, z]; 3-vectors as [x, y, z]
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm3 = (a) => Math.hypot(a[0], a[1], a[2]);
  const unit3 = (a) => { const n = norm3(a) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };
  const scale3 = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const qmul = (a, b) => [
    a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
    a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
    a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1],
    a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]];
  const qconj = (q) => [q[0], -q[1], -q[2], -q[3]];
  const qdot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  const qnorm = (q) => Math.sqrt(qdot(q, q));
  const qscale = (q, s) => q.map((x) => x * s);
  const qunit = (q) => qscale(q, 1 / (qnorm(q) || 1));
  const qinv = (q) => qscale(qconj(q), 1 / qdot(q, q));
  const pure = (v) => [0, v[0], v[1], v[2]];
  const vec = (q) => [q[1], q[2], q[3]];
  // unit axis n, angle th (radians): q = cos(th/2) + sin(th/2) n
  const fromAxisAngle = (n, th) => { const u = unit3(n), s = Math.sin(th / 2); return [Math.cos(th / 2), s * u[0], s * u[1], s * u[2]]; };
  // rotation angle in [0, 2 pi] of the rotation q represents (sign-insensitive angle is min(a, 2 pi - a))
  const rotAngle = (q) => 2 * Math.acos(clamp(Math.abs(q[0]) / (qnorm(q) || 1), -1, 1));
  // the sandwich q v q^-1, and the two halves of it
  const rotate = (q, v) => vec(qmul(qmul(q, pure(v)), qinv(q)));
  const leftHalf = (q, v) => qmul(q, pure(v));
  // rotation matrix of a unit quaternion (Euler-Rodrigues)
  function toMatrix(q) {
    const [w, x, y, z] = qunit(q);
    return [[1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y)],
      [2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x)],
      [2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)]];
  }
  // Shepperd's method: pick the largest of 4w^2, 4x^2, 4y^2, 4z^2 to avoid dividing by a small number
  function fromMatrix(M) {
    const tr = M[0][0] + M[1][1] + M[2][2];
    const c = [tr, M[0][0], M[1][1], M[2][2]];
    let k = 0; for (let i = 1; i < 4; i++) if (c[i] > c[k]) k = i;
    let q;
    if (k === 0) { const s = 2 * Math.sqrt(1 + tr); q = [s / 4, (M[2][1] - M[1][2]) / s, (M[0][2] - M[2][0]) / s, (M[1][0] - M[0][1]) / s]; }
    else if (k === 1) { const s = 2 * Math.sqrt(1 + M[0][0] - M[1][1] - M[2][2]); q = [(M[2][1] - M[1][2]) / s, s / 4, (M[0][1] + M[1][0]) / s, (M[0][2] + M[2][0]) / s]; }
    else if (k === 2) { const s = 2 * Math.sqrt(1 + M[1][1] - M[0][0] - M[2][2]); q = [(M[0][2] - M[2][0]) / s, (M[0][1] + M[1][0]) / s, s / 4, (M[1][2] + M[2][1]) / s]; }
    else { const s = 2 * Math.sqrt(1 + M[2][2] - M[0][0] - M[1][1]); q = [(M[1][0] - M[0][1]) / s, (M[0][2] + M[2][0]) / s, (M[1][2] + M[2][1]) / s, s / 4]; }
    return q[0] < 0 ? qscale(q, -1) : q;
  }
  const mv = (M, v) => [M[0][0] * v[0] + M[0][1] * v[1] + M[0][2] * v[2], M[1][0] * v[0] + M[1][1] * v[1] + M[1][2] * v[2], M[2][0] * v[0] + M[2][1] * v[1] + M[2][2] * v[2]];
  // Rodrigues' formula, independent of quaternions (for checking)
  const rodrigues = (n, th, v) => { const u = unit3(n), c = Math.cos(th), s = Math.sin(th); return add3(add3(scale3(v, c), scale3(cross(u, v), s)), scale3(u, dot(u, v) * (1 - c))); };

  // interpolation between unit quaternions a and b, t in [0, 1]; no sign flip here (the caller chooses)
  function slerp(a, b, t) {
    const d = clamp(qdot(a, b), -1, 1), phi = Math.acos(d);
    if (phi < 1e-9) return qunit(a.map((x, i) => x + t * (b[i] - x)));
    const sa = Math.sin((1 - t) * phi) / Math.sin(phi), sb = Math.sin(t * phi) / Math.sin(phi);
    return a.map((x, i) => sa * x + sb * b[i]);
  }
  const nlerp = (a, b, t) => qunit(a.map((x, i) => (1 - t) * x + t * b[i]));
  // exp and log of quaternions: exp(v) for pure v, log of a unit quaternion
  const qexp = (v) => { const th = norm3(v); if (th < 1e-12) return [1, v[0], v[1], v[2]]; const s = Math.sin(th) / th; return [Math.cos(th), v[0] * s, v[1] * s, v[2] * s]; };
  const qlog = (q) => { const u = qunit(q), s = norm3(vec(u)), th = Math.atan2(s, u[0]); return s < 1e-12 ? [0, 0, 0] : scale3(vec(u), th / s); };
  // angle of the rotation carrying orientation p to orientation q, sign-insensitive (radians)
  const between = (p, q) => { const d = Math.min(qnorm(p.map((x, i) => x - q[i])), qnorm(p.map((x, i) => x + q[i]))); return 4 * Math.asin(Math.min(1, d / 2)); };
  // angular speed |omega| of a path q(t) by central differences (radians per unit t)
  const speed = (path, t, h = 1e-4) => { const a = Math.max(0, t - h), b = Math.min(1, t + h); return between(path(a), path(b)) / (b - a); };
  // arc length of a path of orientations: the total angle turned through
  const turned = (path, n = 400) => { let s = 0, prev = path(0); for (let i = 1; i <= n; i++) { const q = path(i / n); s += between(prev, q); prev = q; } return s; };
  // speed of nlerp at t = 1/2 relative to slerp, for unit quaternions an angle phi apart on the 3-sphere
  const nlerpMidRatio = (phi) => (phi < 1e-9 ? 1 : 2 * Math.tan(phi / 2) / phi);

  // Euler angles, aerospace z-y-x: R = Rz(yaw) Ry(pitch) Rx(roll)
  const fromEuler = (yaw, pitch, roll) => qmul(qmul(fromAxisAngle([0, 0, 1], yaw), fromAxisAngle([0, 1, 0], pitch)), fromAxisAngle([1, 0, 0], roll));
  function toEuler(q) {
    const M = toMatrix(q);
    const pitch = Math.asin(clamp(-M[2][0], -1, 1));
    if (Math.abs(M[2][0]) > 1 - 1e-12) return [Math.atan2(-M[0][1], M[1][1]), pitch, 0]; // locked: only yaw minus roll (or plus) is defined
    return [Math.atan2(M[1][0], M[0][0]), pitch, Math.atan2(M[2][1], M[2][2])];
  }
  // world-frame directions of the three gimbal axes, and the Jacobian from Euler rates to angular velocity
  function gimbalAxes(yaw, pitch) {
    const z = [0, 0, 1], y1 = [-Math.sin(yaw), Math.cos(yaw), 0], x2 = [Math.cos(yaw) * Math.cos(pitch), Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch)];
    return [z, y1, x2];
  }
  const eulerRateJacobian = (yaw, pitch) => { const [a, b, c] = gimbalAxes(yaw, pitch); return [[a[0], b[0], c[0]], [a[1], b[1], c[1]], [a[2], b[2], c[2]]]; };
  const det3 = (M) => M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]);
  // the Gram matrix J^T J is [[1,0,-s],[0,1,0],[-s,0,1]] with s = sin(pitch): singular values 1 and sqrt(1 +- s)
  const sigmaMin = (pitch) => Math.sqrt(Math.max(0, 1 - Math.abs(Math.sin(pitch))));
  // interpolate Euler angles linearly (the naive method), returning a quaternion path
  const eulerPath = (e0, e1) => (t) => fromEuler(e0[0] + t * (e1[0] - e0[0]), e0[1] + t * (e1[1] - e0[1]), e0[2] + t * (e1[2] - e0[2]));

  (window.LabModels = window.LabModels || {})['quaternions'] = { dot, cross, qmul, qconj, qnorm, qunit, qinv, qdot, pure, vec, fromAxisAngle, rotAngle, rotate, leftHalf, toMatrix, fromMatrix, mv, rodrigues, slerp, nlerp, qexp, qlog, between, speed, turned, nlerpMidRatio, fromEuler, toEuler, gimbalAxes, eulerRateJacobian, det3, sigmaMin, eulerPath };

  /* model for experiments 4 to 6 */
  const BASIS = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]];
  // the product of two basis units as [sign, index]: e.g. i j = +k
  const unitProduct = (a, b) => { const p = qmul(BASIS[a], BASIS[b]), k = p.findIndex((x) => Math.abs(x) > 0.5); return [Math.sign(p[k]), k]; };
  // the three-dimensional attempt: i (alpha + beta i + gamma j) with i^2 = -1, against -j
  const trial3 = (al, be, ga) => ({ lhs: [al * ga - be, al + be * ga, ga * ga], res: [al * ga - be, al + be * ga, ga * ga + 1] });
  // the SU(2) matrix [[w + x i, y + z i], [-y + z i, w - x i]] as complex pairs
  const su2 = (q) => [[[q[0], q[1]], [q[2], q[3]]], [[-q[2], q[3]], [q[0], -q[1]]]];
  const cmulQ = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const su2mul = (A, B) => [0, 1].map((i) => [0, 1].map((j) => { const s = cmulQ(A[i][0], B[0][j]), t = cmulQ(A[i][1], B[1][j]); return [s[0] + t[0], s[1] + t[1]]; }));
  const su2det = (U) => { const a = cmulQ(U[0][0], U[1][1]), b = cmulQ(U[0][1], U[1][0]); return [a[0] - b[0], a[1] - b[1]]; };
  // the ball picture of S^3: q = cos(psi) + sin(psi) n sits at (psi / pi) n, so 1 is the centre and the whole surface is -1
  const ballPt = (q) => { const u = qunit(q), l = norm3(vec(u)); return l < 1e-12 ? [0, 0, u[0] > 0 ? 0 : 1] : scale3(vec(u), Math.atan2(l, u[0]) / PI / l); };
  // three regular solids: vertices, face normals (outward) and a vertex, edge and face axis with its order
  const PHI = (1 + Math.sqrt(5)) / 2, sgn2 = [1, -1];
  const cyc = (a, b) => sgn2.flatMap((s) => sgn2.flatMap((t) => [[0, s * a, t * b], [t * b, 0, s * a], [s * a, t * b, 0]]));
  const cubeV = sgn2.flatMap((x) => sgn2.flatMap((y) => sgn2.map((z) => [x, y, z])));
  const SOLIDS = [
    { faces: 4, V: [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]], N: [[-1, -1, -1], [-1, 1, 1], [1, -1, 1], [1, 1, -1]], axes: [[[1, 1, 1], 3], [[1, 0, 0], 2], [[1, 1, -1], 3]] },
    { faces: 6, V: cubeV, N: [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]], axes: [[[1, 1, 1], 3], [[1, 0, 1], 2], [[0, 0, 1], 4]] },
    { faces: 12, V: [...cubeV, ...cyc(1 / PHI, PHI)], N: cyc(PHI, 1), axes: [[[1, 1, 1], 3], [[0, 0, 1], 2], [[0, PHI, 1], 5]] },
  ];
  // the binary polyhedral groups 2T, 2O, 2I inside the unit quaternions (24, 48 and 120 elements)
  function binaryGroup(k) {
    const out = [];
    for (let a = 0; a < 4; a++) for (const s of sgn2) { const q = [0, 0, 0, 0]; q[a] = s; out.push(q); }
    for (const w of sgn2) for (const x of sgn2) for (const y of sgn2) for (const z of sgn2) out.push([w / 2, x / 2, y / 2, z / 2]);
    if (k === 1) for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) for (const s of sgn2) for (const t of sgn2) { const q = [0, 0, 0, 0]; q[a] = s * Math.SQRT1_2; q[b] = t * Math.SQRT1_2; out.push(q); }
    if (k === 2) {
      const perms = [], go = (p, r) => { if (!r.length) perms.push(p); r.forEach((x, i) => go([...p, x], r.filter((_, j) => j !== i))); }; go([], [0, 1, 2, 3]);
      const even = perms.filter((p) => { let n = 0; for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) if (p[i] > p[j]) n++; return n % 2 === 0; });
      for (const p of even) for (const s of sgn2) for (const t of sgn2) for (const u of sgn2) { const base = [s * PHI / 2, t / 2, u / (2 * PHI), 0]; out.push([0, 1, 2, 3].map((i) => base[p[i]])); }
    }
    return out;
  }
  // everything the double-cover lab shows: a turn by s degrees (0 to 720) about the chosen axis of the chosen solid
  function coverData(k, ax, s) {
    const [n0, ord] = SOLIDS[k].axes[ax], n = unit3(n0), q = fromAxisAngle(n, s * DEG), step = 360 / ord, near = Math.abs(s / step - Math.round(s / step)) < 1e-6;
    return { n, ord, q, step, coincide: near, home: near && Math.round(s / step) % ord === 0, id: near && Math.round(s / step) % (2 * ord) === 0 };
  }
  // composing a turn by t1 about A = x with a turn by t2 about B, at angle sep from A in the xy plane
  function compose(t1, t2, sep, ord = 0) {
    const A = [1, 0, 0], B = [Math.cos(sep * DEG), -Math.sin(sep * DEG), 0], qA = fromAxisAngle(A, t1 * DEG), qB = fromAxisAngle(B, t2 * DEG);
    const q = ord ? qmul(qA, qB) : qmul(qB, qA), l = norm3(vec(q));
    return { A, B, qA, qB, q, alpha: t1 * DEG / 2, beta: t2 * DEG / 2, gamma: Math.acos(clamp(q[0], -1, 1)), C: l < 1e-12 ? [0, 0, 1] : scale3(vec(q), 1 / l), trivial: l < 1e-9 };
  }
  // the angle at P of the spherical triangle P, Q, R
  const sphAngle = (P, Q, R) => { const t1 = sub3(Q, scale3(P, dot(Q, P))), t2 = sub3(R, scale3(P, dot(R, P))); return Math.acos(clamp(dot(t1, t2) / (norm3(t1) * norm3(t2) || 1), -1, 1)); };
  Object.assign(window.LabModels['quaternions'], { unitProduct, trial3, su2, su2mul, su2det, ballPt, SOLIDS, binaryGroup, coverData, compose, sphAngle });

  if (!L.fig) return; // model-only load (checks)

  /* ---------- a small orbiting 3D camera over an SVG figure ---------- */
  function camera(st, a0 = 0.7, e0 = 0.35) {
    st.view ||= { a: a0, e: e0 };
    const { a, e } = st.view;
    const R = [-Math.sin(a), Math.cos(a), 0], U = [-Math.cos(a) * Math.sin(e), -Math.sin(a) * Math.sin(e), Math.cos(e)], N = [Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e)];
    // screen point (x, y) inside the unit disc back to the front hemisphere of the unit sphere
    const lift = (x, y) => { const r2 = x * x + y * y; if (r2 >= 1) { const r = Math.sqrt(r2); x /= r; y /= r; return add3(scale3(R, x), scale3(U, y)); } return add3(add3(scale3(R, x), scale3(U, y)), scale3(N, Math.sqrt(1 - r2))); };
    return { P: (p) => [dot(p, R), dot(p, U)], depth: (p) => dot(p, N), N, lift };
  }
  function orbit(f, ctx) {
    f.svg.style.cursor = 'grab'; f.svg.style.touchAction = 'none';
    f.svg.addEventListener('pointerdown', (ev) => {
      if (ev.target.closest('.lab-handle')) return;
      ev.preventDefault();
      const x0 = ev.clientX, y0 = ev.clientY, v0 = { ...ctx.state.view };
      const move = (m) => { ctx.state.view = { a: v0.a - (m.clientX - x0) * 0.01, e: clamp(v0.e + (m.clientY - y0) * 0.01, -1.4, 1.4) }; ctx.redraw(); };
      const end = () => { document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', end); document.removeEventListener('pointercancel', end); };
      document.addEventListener('pointermove', move); document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
    });
  }
  // a 3D polyline, solid in front of the plane through the origin facing the viewer and faint behind it
  function curve3(f, cam, pts, o, oBack) {
    let run = [], front = null;
    const flush = () => { if (run.length > 1) f.line(run, front ? o : (oBack || o)); };
    pts.forEach((p) => { const fr = cam.depth(p) >= -1e-9; if (front !== null && fr !== front) { const last = run[run.length - 1]; flush(); run = [last]; } front = fr; run.push(cam.P(p)); });
    flush();
  }
  function sphere(f, cam, r = 1) {
    const back = { c: 'muted', w: 0.6, dash: '2 4', op: 0.35, layer: 'under' };
    for (let k = -2; k <= 2; k++) { const la = k * PI / 6, z = r * Math.sin(la), rr = r * Math.cos(la); curve3(f, cam, L.seq(97, (i) => { const q = L.TAU * i / 96; return [rr * Math.cos(q), rr * Math.sin(q), z]; }), { c: 'muted', w: k === 0 ? 1 : 0.7, op: 0.45, layer: 'under' }, back); }
    for (let k = 0; k < 6; k++) { const lo = k * PI / 6; curve3(f, cam, L.seq(97, (i) => { const q = L.TAU * i / 96; return [r * Math.cos(q) * Math.cos(lo), r * Math.cos(q) * Math.sin(lo), r * Math.sin(q)]; }), { c: 'muted', w: 0.7, op: 0.4, layer: 'under' }, back); }
    f.circle(0, 0, r, { c: 'ink', w: 1.1, op: 0.45, layer: 'under' });
  }
  function axes3(f, cam, len = 1.25) {
    [[[1, 0, 0], 'x'], [[0, 1, 0], 'y'], [[0, 0, 1], 'z']].forEach(([p, s]) => {
      const tip = scale3(p, len), q = cam.P(tip);
      f.line([cam.P([0, 0, 0]), q], { c: 'muted', w: 1, op: cam.depth(tip) >= 0 ? 0.7 : 0.35, dash: '3 3', layer: 'under' });
      const lab = cam.P(scale3(p, len + 0.1));
      f.text(lab[0], lab[1], `\\(${s}\\)`, { small: true, c: 'muted', dy: 4 });
    });
  }
  // an orthonormal pair spanning the plane perpendicular to n
  const perpBasis = (n, hint) => { let e1 = sub3(hint, scale3(n, dot(hint, n))); if (norm3(e1) < 1e-6) e1 = sub3([1, 0, 0], scale3(n, n[0])); if (norm3(e1) < 1e-6) e1 = sub3([0, 1, 0], scale3(n, n[1])); e1 = unit3(e1); return [e1, cross(n, e1)]; };
  const sph = (az, el) => [Math.cos(el * DEG) * Math.cos(az * DEG), Math.cos(el * DEG) * Math.sin(az * DEG), Math.sin(el * DEG)];
  const azel = (p) => [Math.atan2(p[1], p[0]) / DEG, Math.asin(clamp(p[2], -1, 1)) / DEG];
  const qstr = (q, d = 3) => `(${q.map((x) => fmt(Math.abs(x) < 5e-13 ? 0 : x, d)).join(', ')})`;

  /* ---------- shared 3D pieces ---------- */
  // the ink of a figure is black on the light theme and white on the dark one; captions name it accordingly
  const inkName = (i) => { const p = L.colours().plate; return (0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2] < 128 ? ['white', '白'] : ['black', '黒'])[i]; };
  // containers built once: a row with the 3D figure on the left and 2D panels on the right, then a play bar and the legend
  function frame3(ctx, cap, wide) {
    const st = ctx.state;
    if (!st.frame || !st.frame.isConnected) {
      st.anim?.stop(); st.anim = null;
      ctx.host.replaceChildren();
      st.frame = L.h('div', '', ctx.host);
      const row = L.h('div', 'lab-row' + (wide ? ' is-wide' : ''), st.frame);
      st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
      st.cap1 = L.h('p', 'lab-cap', st.c1, cap);
      st.v3 = L.h('div', '', st.c1);
      st.bar = L.h('div', '', st.frame);
      st.leg = L.h('div', '', st.frame);
    }
    return st;
  }
  const under = (col, text) => { const p = L.h('p', 'lab-cap', col, text); p.dataset.below = ''; return p; };
  const toTHREE = (S, q) => new S.THREE.Quaternion(q[1], q[2], q[3], q[0]);
  /* ---------- solid modelling helpers ---------- */
  // a surface of revolution about the z axis from a profile [[r, z], ...]; edges sharper than 40 degrees stay sharp
  function revolve(S, prof, o = {}) {
    const THREE = S.THREE, n = o.n ?? 96, pos = [], nor = [], idx = [], N = [];
    for (let i = 0; i + 1 < prof.length; i++) { const dr = prof[i + 1][0] - prof[i][0], dz = prof[i + 1][1] - prof[i][1], l = Math.hypot(dr, dz) || 1; N.push([dz / l, -dr / l]); }
    const soft = (i, j) => { if (j < 0 || j >= N.length) return N[i]; const c = N[i][0] * N[j][0] + N[i][1] * N[j][1]; if (c < 0.766) return N[i]; const a = N[i][0] + N[j][0], b = N[i][1] + N[j][1], l = Math.hypot(a, b); return [a / l, b / l]; };
    for (let i = 0; i + 1 < prof.length; i++) {
      const base = pos.length / 3, na = soft(i, i - 1), nb = soft(i, i + 1);
      for (let k = 0; k <= n; k++) { const c = Math.cos(2 * PI * k / n), s = Math.sin(2 * PI * k / n); for (const [p, m] of [[prof[i], na], [prof[i + 1], nb]]) { pos.push(p[0] * c, p[0] * s, p[1]); nor.push(m[0] * c, m[0] * s, m[1]); } }
      for (let k = 0; k < n; k++) { const a = base + 2 * k; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
    return g;
  }
  // a chamfered ring of mean radius r, radial thickness h and width w; a chamfered solid cylinder from z0 to z1
  const ringGeo = (S, r, h, w, n = 180) => { const c = 0.25 * Math.min(h, w), a = r - h / 2, b = r + h / 2, z = w / 2; return revolve(S, [[a, z - c], [a, -z + c], [a + c, -z], [b - c, -z], [b, -z + c], [b, z - c], [b - c, z], [a + c, z], [a, z - c]], { n }); };
  const cylGeo = (S, r, z0, z1, n = 40) => { const c = Math.min(0.2 * r, 0.25 * (z1 - z0)); return revolve(S, [[0, z0], [r - c, z0], [r, z0 + c], [r, z1 - c], [r - c, z1], [0, z1]], { n }); };
  // a surface through a grid of points fn(i, j), with smooth normals and texture coordinates
  function gridGeo(S, nu, nv, fn) {
    const THREE = S.THREE, pos = [], uv = [], idx = [];
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { pos.push(...fn(i / nu, j / nv)); uv.push(i / nu, j / nv); }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    return g;
  }
  /* A twin-jet airliner in body axes: nose along +x, wings along y, fin up +z. One unit is the wing span. Length, fuselage
     width, chords, sweep, dihedral, tail and nacelles follow a 36 m narrow-body (span 35.8 m, length 37.6 m, fuselage 3.95 m). */
  function buildPlane(S, o = {}) {
    const THREE = S.THREE, g = new THREE.Group(), R = 0.0555, X0 = 0.55, LEN = 1.05, LN = 0.15, LT = 0.33;
    const part = (geo, mat) => { const q = new THREE.Mesh(geo, mat); q.castShadow = q.receiveShadow = true; g.add(q); return q; };
    const xOf = (u) => X0 - LEN * u ** 1.5, uOf = (x) => ((X0 - x) / LEN) ** (1 / 1.5);
    const shape = (x) => {
      const a = (x - (X0 - LN)) / LN, b = (X0 - LEN + LT - x) / LT;
      if (a > 0) return [R * Math.sqrt(Math.max(0, 1 - a ** 2.1)), -0.016 * a * a];
      if (b > 0) { const r = R * (1 - 0.86 * b ** 1.65); return [r, (R - r) * 0.82]; }
      return [R, 0];
    };
    // livery: white hull, grey belly, cabin windows, doors and the flight-deck glazing, painted in (length, angle)
    const W = 2048, H = 512, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c2 = cv.getContext('2d');
    const at = (x, deg) => [uOf(x) * W, (1 - (((deg + 90) % 360 + 360) % 360) / 360) * H];
    const quad = (x0, d0, x1, d1, fill, rad = 0) => { const [px, py] = at(x0, d1), [qx, qy] = at(x1, d0); c2.fillStyle = fill; c2.beginPath(); c2.roundRect(px, py, qx - px, qy - py, rad); c2.fill(); };
    c2.fillStyle = '#f4f5f7'; c2.fillRect(0, 0, W, H);
    quad(X0, -89.9, X0 - LEN, -38, '#b9c0c9'); quad(X0, 218, X0 - LEN, 269.9, '#b9c0c9');
    for (const f of [(d) => d, (d) => 180 - d]) {
      const q = (x0, d0, x1, d1, fill, rad) => quad(x0, Math.min(f(d0), f(d1)), x1, Math.max(f(d0), f(d1)), fill, rad);
      q(0.40, -4, -0.24, -1.5, S.dark ? '#c7a6e8' : '#8a56b0');
      for (let x = 0.355; x > -0.235; x -= 0.0148) q(x, 8, x - 0.0072, 21, '#26313f', 3);
      for (const x of [0.392, -0.262]) { q(x, -10, x - 0.022, 34, '#9aa3ae', 5); q(x - 0.0016, -8, x - 0.0204, 32, '#eef0f3', 4); }
      q(0.516, 34, 0.489, 58, '#1b2530', 6); q(0.519, 60, 0.496, 84, '#1b2530', 6); q(0.487, 30, 0.468, 52, '#1b2530', 6);
    }
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    part(gridGeo(S, 90, 40, (u, v) => { const x = xOf(u), [r, zc] = shape(x), th = 2 * PI * v - PI / 2; return [x, r * Math.cos(th), zc + r * Math.sin(th)]; }), S.mat('#ffffff', { map: tex, metal: 0.05, rough: 0.3, coat: 0.8 }));
    const alu = S.mat('#ccd2d9', { metal: 0.45, rough: 0.34, coat: 0.5 }), accent = S.mat('c4', { metal: 0.1, rough: 0.34, coat: 0.8 }), dark = S.mat('#20262e', { metal: 0.6, rough: 0.4, coat: 0.2 }), lip = S.mat('#dfe3e8', { metal: 0.95, rough: 0.18, coat: 0.3 });
    // a lifting surface lofted through aerofoil sections [leading edge, chord, thickness, unit vector of the thickness]
    const loft = (secs, mat, m = 0.015) => {
      const pts = secs.map(([le, c, t, up]) => { const s = S.naca(t, m, 0.4, 12); return [...s, s[0]].map(([a, b]) => [le[0] - a * c, le[1] + up[1] * b * c, le[2] + up[2] * b * c]); }), n = pts[0].length - 1;
      const tip = pts[pts.length - 1], mid = tip.reduce((s, p) => add3(s, scale3(p, 1 / tip.length)), [0, 0, 0]); pts.push(tip.map((p) => add3(mid, scale3(sub3(p, mid), 0.01))));
      part(gridGeo(S, pts.length - 1, n, (u, v) => pts[Math.round(u * (pts.length - 1))][Math.round(v * n)]), mat);
    };
    for (const s of [1, -1]) {
      loft([[[0.135, 0.03 * s, -0.032], 0.205, 0.15, [0, 0, 1]], [[0.065, 0.18 * s, -0.022], 0.115, 0.12, [0, 0, 1]], [[-0.082, 0.468 * s, 0.003], 0.047, 0.11, [0, 0, 1]]], alu, 0.02);
      loft([[[-0.082, 0.466 * s, 0.003], 0.047, 0.11, [0, 0, 1]], [[-0.093, 0.486 * s, 0.009], 0.041, 0.1, [0, -0.6 * s, 0.8]], [[-0.106, 0.496 * s, 0.028], 0.032, 0.09, [0, -0.97 * s, 0.24]], [[-0.128, 0.5 * s, 0.062], 0.017, 0.09, [0, -1 * s, 0.05]]], accent, 0);
      loft([[[-0.385, 0.012 * s, 0.036], 0.108, 0.11, [0, 0, 1]], [[-0.482, 0.174 * s, 0.05], 0.042, 0.1, [0, 0, 1]]], alu, 0);
      // nacelle under the wing: chromed lip, cowl, fan disc with its spinner, core nozzle; then the pylon
      const eng = new THREE.Group(); eng.position.set(0.155, 0.161 * s, -0.073); eng.rotation.y = PI / 2; g.add(eng);
      const e = (geo, mat) => { const q = new THREE.Mesh(geo, mat); q.castShadow = q.receiveShadow = true; eng.add(q); };
      e(revolve(S, [[0.0342, -0.012], [0.0328, -0.004], [0.0305, 0], [0.0282, -0.004], [0.0272, -0.014]], { n: 48 }), lip);
      e(revolve(S, [[0.026, -0.1], [0.0245, -0.122], [0.027, -0.122], [0.0325, -0.095], [0.0355, -0.06], [0.0358, -0.03], [0.0342, -0.012]], { n: 48 }), alu);
      e(revolve(S, [[0.0272, -0.014], [0.0278, -0.036], [0.0095, -0.034], [0.0062, -0.024], [0, -0.017]], { n: 48 }), dark);
      e(revolve(S, [[0, -0.152], [0.008, -0.142], [0.0145, -0.133], [0.0175, -0.13], [0.02, -0.1]], { n: 40 }), dark);
      loft([[[0.12, 0.161 * s, -0.04], 0.11, 0.09, [0, 1, 0]], [[0.066, 0.161 * s, -0.024], 0.1, 0.09, [0, 1, 0]]], alu, 0);
    }
    loft([[[-0.3, 0, 0.034], 0.185, 0.1, [0, 1, 0]], [[-0.335, 0, 0.058], 0.15, 0.1, [0, 1, 0]], [[-0.452, 0, 0.205], 0.058, 0.095, [0, 1, 0]]], accent, 0);
    g.scale.setScalar(o.scale ?? 1);
    if (o.add !== false) S.add(g);
    return g;
  }
  // a faint unit sphere with latitude and longitude lines, so directions read as points on it
  const softGlass = (S, m) => { m.material.specularIntensity = S.dark ? 0.3 : 0.7; m.material.clearcoat = S.dark ? 0.1 : 0.4; m.castShadow = false; return m; };   // the studio lamps would streak a dark figure
  const unitSphere = (S, o = {}) => softGlass(S, S.surface((u, w) => [Math.cos(u) * Math.cos(w), Math.sin(u) * Math.cos(w), Math.sin(w)], { u: [0, L.TAU], v: [-PI / 2, PI / 2], nu: 120, nv: 60, c: S.dark ? 'muted' : '#ffffff', opacity: o.opacity ?? (S.dark ? 0.12 : 0.14), rough: 0.05, coat: 0.6, glass: true, thickness: 0.04, ior: 1.12, wire: true, wireEvery: 10, wireEveryV: 10, wireOpacity: S.dark ? 0.24 : 0.32, wireWidth: 1.2 }));
  const onSphere = (q) => { const l = Math.hypot(q.x, q.y, q.z) || 1; return [q.x / l, q.y / l, q.z / l]; };

  /* ---------- 1. the sandwich q v q* ---------- */
  function sandwichData(v) {
    const th = v.th * DEG, n = sph(v.naz, v.nel), vv = sph(v.vaz, v.vel);
    const q = fromAxisAngle(n, th), vr = rotate(q, vv), half = leftHalf(q, vv);
    const a = dot(n, vv), vperp = sub3(vv, scale3(n, a)), rp = norm3(vperp);
    const [e1, e2] = perpBasis(n, vperp), ctr = scale3(n, a);
    const circ = (s0, s1, k) => L.seq(k + 1, (i) => { const s = s0 + (s1 - s0) * i / k; return add3(ctr, add3(scale3(e1, rp * Math.cos(s)), scale3(e2, rp * Math.sin(s)))); });
    return { th, n, vv, q, vr, half, a, rp, e1, e2, ctr, circ };
  }
  // the previous 2D figure: an orbiting SVG sphere (fallback without WebGL)
  function sandwichFlat(host, ctx, v, d) {
    const { th, n, vv, vr, a, rp, ctr, circ } = d;
    const cam = camera(ctx.state, 0.75, 0.38);
    const f = L.fig(host, { x: [-1.45, 1.45], y: [-1.4, 1.4], equal: true, axes: false, maxH: 430 });
    orbit(f, ctx);
    sphere(f, cam, 1);
    axes3(f, cam);
    curve3(f, cam, [scale3(n, -1.3), [0, 0, 0], scale3(n, 1.3)], { c: 'c4', w: 2.2 }, { c: 'c4', w: 1.6, op: 0.5, dash: '4 3' });
    const nt = cam.P(scale3(n, 1.3)); f.text(nt[0], nt[1], tx`\(\mathbf n\)`, { c: 'c4', dx: 10, dy: -6 });
    curve3(f, cam, circ(0, L.TAU, 144), { c: 'c3', w: 1.2, op: 0.7, dash: '5 4' }, { c: 'c3', w: 1, op: 0.35, dash: '2 4' });
    if (rp > 1e-3 && th > 1e-3) {
      const arc = circ(0, th, 120);
      curve3(f, cam, arc, { c: 'hl', w: 3.2 }, { c: 'hl', w: 2.4, op: 0.55 });
      const mid = cam.P(arc[60]); f.text(mid[0], mid[1], tx`\(\theta\)`, { c: 'hl', dx: 10, dy: -8 });
    }
    f.line([cam.P(ctr), cam.P(vv)], { c: 'c3', w: 1, op: 0.6, dash: '2 3' });
    f.line([cam.P(ctr), cam.P(vr)], { c: 'c3', w: 1, op: 0.6, dash: '2 3' });
    f.line([cam.P([0, 0, 0]), cam.P(vv)], { c: 'ink', w: 2.4, arrow: true, layer: 'over' });
    f.line([cam.P([0, 0, 0]), cam.P(vr)], { c: 'hl', w: 2.8, arrow: true, layer: 'over' });
    const pr = cam.P(vr); f.text(pr[0], pr[1], tx`\(qvq^*\)`, { c: 'hl', dx: 12, dy: 14, anchor: 'start' });
    const pv = cam.P(vv); f.text(pv[0], pv[1], tx`\(v\)`, { dx: -12, dy: -10 });
    const dragTo = (kaz, kel) => (x, y) => { const p = cam.lift(x, y), [az, el] = azel(p); ctx.set(kaz, Math.round(az), true); ctx.set(kel, Math.round(el), true); ctx.redraw(); };
    if (cam.depth(vv) >= 0) f.handle(pv[0], pv[1], { c: 'c2', r: 7, label: T('Tip of the vector v', 'ベクトル v の先端'), bounds: [-1, 1, -1, 1], onDrag: dragTo('vaz', 'vel') });
    const nh = cam.P(n); if (cam.depth(n) >= 0) f.handle(nh[0], nh[1], { c: 'c4', r: 7, label: T('Tip of the rotation axis n', '回転軸 n の先端'), bounds: [-1, 1, -1, 1], onDrag: dragTo('naz', 'nel') });
  }
  // right column: the two halves of the sandwich, in the two planes that matter; then legend and readout
  function sandwichSide(ctx, v, d, st) {
    const { th, a, rp, q, half } = d;
    st.c2.replaceChildren(); st.leg.replaceChildren();
    const g = L.fig(st.c2, { x: [-1.9, 1.9], y: [-1.24, 1.24], equal: true, axes: false, maxH: 262 });
    g.hline(0, { c: 'muted', w: 0.8, op: 0.5, layer: 'under' }); g.vline(0, { c: 'muted', w: 0.8, op: 0.5, layer: 'under' });
    // each panel is drawn with its part scaled to unit length, so a short part still reads clearly
    const u1 = [1, 0], uh = [Math.cos(th / 2), Math.sin(th / 2)], uf = [Math.cos(th), Math.sin(th)];
    g.line(L.seq(121, (i) => [Math.cos(L.TAU * i / 120), Math.sin(L.TAU * i / 120)]), { c: 'c3', w: 1, op: 0.6, dash: '4 3' });
    if (th > 1e-3) {
      g.line(L.seq(61, (i) => { const s = th / 2 * i / 60; return [0.3 * Math.cos(s), 0.3 * Math.sin(s)]; }), { c: 'c1', w: 2.2 });
      g.line(L.seq(61, (i) => { const s = th / 2 + th / 2 * i / 60; return [0.42 * Math.cos(s), 0.42 * Math.sin(s)]; }), { c: 'hl', w: 2.2 });
    }
    g.arrow([0, 0], u1, { c: 'ink', w: 2.2 });
    g.arrow([0, 0], uh, { c: 'c1', w: 2.2 });
    g.arrow([0, 0], uf, { c: 'hl', w: 2.6 });
    const lab2 = (p, s, c) => g.text(p[0] * 1.14, p[1] * 1.14, s, { small: true, c, anchor: p[0] > 0.3 ? 'start' : p[0] < -0.3 ? 'end' : 'middle', dy: p[1] < -0.3 ? 12 : 4 });
    g.text(1.14, 0, tx`\(v_\perp\)`, { small: true, anchor: 'start', dy: -7 }); lab2(uh, tx`\(qv_\perp\)`, 'c1'); lab2(uf, tx`\(qv_\perp q^*\)`, 'hl');
    g.text(1.84, -1.14, tx`\(|v_\perp|=${fmt(rp, 2)}\)`, { small: true, c: 'muted', anchor: 'end' });
    // the axis points at the reader: a circle with a dot
    g.circle(-1.72, -1.06, 0.075, { c: 'c4', w: 1.6 }); g.dot(-1.72, -1.06, { c: 'c4', r: 2.4 }); g.text(-1.6, -1.06, tx`\(\mathbf n\)`, { small: true, c: 'c4', anchor: 'start', dy: 5 });
    under(st.c2, T(tx`Perpendicular part \(v_\perp\), in the plane at right angles to \(\mathbf n\), which points at you: multiplying by \(q\) turns it by \(\theta/2\), then \(q^*\) on the right by \(\theta/2\) more`, tx`垂直成分 \(v_\perp\)（\(\mathbf n\) に直交する平面。\(\mathbf n\) は手前向き）：\(q\) を掛けると \(\theta/2\) 回り、右から \(q^*\) を掛けるとさらに \(\theta/2\) 回ります`));

    const k = L.fig(st.c2, { x: [-1.9, 1.9], y: [-1.24, 1.24], equal: true, axes: false, maxH: 262 });
    k.hline(0, { c: 'muted', w: 0.8, op: 0.5, layer: 'under' }); k.vline(0, { c: 'muted', w: 0.8, op: 0.5, layer: 'under' });
    k.text(1.84, 0, T('real', '実部'), { small: true, c: 'muted', anchor: 'end', dy: -8 });
    k.text(0, 1.1, tx`\(\mathbf n\)`, { small: true, c: 'muted', dx: -11, dy: 2 });
    k.line(L.seq(121, (i) => [Math.cos(L.TAU * i / 120), Math.sin(L.TAU * i / 120)]), { c: 'c3', w: 1, op: 0.5, dash: '4 3' });
    const sg = a >= 0 ? 1 : -1, hp = [-sg * Math.sin(th / 2), sg * Math.cos(th / 2)];
    if (th > 1e-3) {
      const s0 = sg > 0 ? PI / 2 : -PI / 2;
      k.line(L.seq(61, (i) => { const s = s0 + th / 2 * i / 60; return [0.4 * Math.cos(s), 0.4 * Math.sin(s)]; }), { c: 'c1', w: 2.2 });
    }
    k.arrow([0, 0], [0, sg], { c: 'hl', w: 3.2 });
    k.arrow([0, 0], [0, sg], { c: 'ink', w: 1.6, dash: '4 3' });
    k.arrow([0, 0], hp, { c: 'c1', w: 2.2 });
    k.text(0, sg, T(tx`\(a\mathbf n\), before and after`, tx`\(a\mathbf n\)（前と後）`), { small: true, dx: 10, dy: sg > 0 ? 10 : -4, anchor: 'start' });
    k.text(hp[0] * 1.1, hp[1] * 1.1, tx`\(q\,(a\mathbf n)\)`, { small: true, c: 'c1', anchor: hp[0] < -0.2 ? 'end' : hp[0] > 0.2 ? 'start' : 'middle', dy: hp[1] < 0 ? 12 : -4 });
    k.dot(hp[0], 0, { c: 'c2', r: 4 });
    k.seg([hp[0], 0], hp, { c: 'c2', w: 1, dash: '2 3' });
    k.text(hp[0], 0, T('real part', '実部'), { small: true, c: 'c2', anchor: 'middle', dy: hp[1] >= 0 ? 14 : -6 });
    k.text(1.84, -1.14, tx`\(|a|=${fmt(Math.abs(a), 2)}\)`, { small: true, c: 'muted', anchor: 'end' });
    under(st.c2, T(tx`Parallel part \(a\mathbf n\), in the plane of \(1\) and \(\mathbf n\): multiplying by \(q\) tips it out into the real direction, \(q^*\) tips it back`, tx`平行成分 \(a\mathbf n\)（\(1\) と \(\mathbf n\) の張る平面）：\(q\) を掛けると実数方向へ傾き、\(q^*\) で元に戻ります`));

    L.legend(st.leg, [{ c: 'ink', label: T(tx`\(v\), and its two parts`, tx`\(v\) とその2つの成分`) }, { c: 'c1', label: st.flat ? T(tx`after \(q\) only (half the angle)`, tx`\(q\) だけを掛けた後（角度は半分）`) : T(tx`after \(q\) only: in 3D, the vector part of \(qv\) (half the angle)`, tx`\(q\) だけを掛けた後：3D では \(qv\) のベクトル部（角度は半分）`) }, { c: 'hl', label: T(tx`after the sandwich \(qvq^*\)`, tx`サンドイッチ \(qvq^*\) の後`) }, { c: 'c4', label: T(tx`axis \(\mathbf n\)`, tx`軸 \(\mathbf n\)`) }, { c: 'c3', dash: !!st.flat, label: T(tx`circle \(v\) sweeps about \(\mathbf n\)`, tx`\(v\) が \(\mathbf n\) のまわりに描く円`) }]);
    const re1 = half[0], re2 = qmul(half, qconj(q))[0];
    ctx.readout([{ k: tx`\(q\)`, v: qstr(q), tone: 'key' }, { k: T(tx`rotation angle \(\theta\)`, tx`回転角 \(\theta\)`), v: `${fmt(v.th, 0)}°` }, { k: tx`\(a=\mathbf n\cdot v\)`, v: fmt(a, 3) }, { k: T(tx`real part of \(qv\)`, tx`\(qv\) の実部`), v: fmt(re1, 3), tone: Math.abs(re1) > 1e-3 ? 'warn' : undefined }, { k: T(tx`real part of \(qvq^*\)`, tx`\(qvq^*\) の実部`), v: fmt(Math.abs(re2) < 5e-13 ? 0 : re2, 3), tone: 'good' }, { k: tx`\(|qvq^*|\)`, v: fmt(norm3(d.vr), 3) }],
      Math.abs(a) < 1e-3 ? T(tx`\(v\) is perpendicular to \(\mathbf n\), so \(qv\) is already a pure vector turned by \(\theta/2\). The second factor turns it by the other \(\theta/2\).`, tx`\(v\) が \(\mathbf n\) に直交しているので、\(qv\) はすでに \(\theta/2\) 回っただけの純粋なベクトルです。2つ目の因子が残りの \(\theta/2\) を回します。`)
        : T(tx`Multiplying by \(q\) alone rotates \(v_\perp\) by \(\theta/2\) but also tips the parallel part into the real direction, by \(-a\sin(\theta/2)\). Multiplying by \(q^*\) on the right repeats the turn and undoes the tipping: that is why the angle is halved in \(q\).`, tx`\(q\) だけを掛けると \(v_\perp\) は \(\theta/2\) 回りますが、平行成分も実数方向へ \(-a\sin(\theta/2)\) だけ傾きます。右から \(q^*\) を掛けると回転が繰り返され、傾きが打ち消されます。\(q\) の中の角度が半分なのはこのためです。`));
  }
  D['quat-sandwich'] = {
    three: true,
    render(ctx, v) {
      const st = frame3(ctx, T(tx`The rotation in 3D. Drag the orange tip of \(v\) and the violet tip of the axis \(\mathbf n\) over the sphere; drag elsewhere to turn the view.`, tx`3D での回転です。\(v\) のオレンジの先端と軸 \(\mathbf n\) の紫の先端を球面上でドラッグできます。それ以外の場所をドラッグすると視点が回ります。`));
      const d = sandwichData(v);
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.9, maxH: 500, camera: [3.5, 2.6, 2.1], target: [0, 0, 0.02], fov: 32, shadows: false,
        init(S) {
          st.flat = false;
          unitSphere(S);
          S.axes({ len: 1.32, negFrac: 0.12, r: 0.0095 });
          st.circ = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'c3', r: 0.0075, closed: true });
          st.spokes = [0, 1].map(() => S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'c3', r: 0.0055 }));
          [st.circ, ...st.spokes].forEach((m) => { m.castShadow = false; });
          st.axis = S.tube([[0, 0, -1], [0, 0, 1]], { c: 'c4', r: 0.013 });
          st.arc = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'hl', r: 0.02, glow: 0.25 });
          st.av = S.arrow([0, 0, 0], [1, 0, 0], { c: 'ink', r: 0.02 });
          st.ah = S.arrow([0, 0, 0], [1, 0, 0], { c: 'c1', r: 0.016 });
          st.ar = S.arrow([0, 0, 0], [1, 0, 0], { c: 'hl', r: 0.024, glow: 0.2 });
          st.lth = S.label(tx`\(\theta\)`, [0, 0, 0], { c: 'hl' });
          st.lr = S.label(tx`\(qvq^*\)`, [0, 0, 0], { c: 'hl', align: 'middle', dy: 9 });
          st.lh = S.label(T(tx`\(qv\), vector part`, tx`\(qv\) のベクトル部`), [0, 0, 0], { small: true, c: 'c1', to: [0, 0, 0] });
          const drag = (kaz, kel) => (p) => { const u = onSphere(p), [az, el] = azel(u); ctx.set(kaz, Math.round(az), true); ctx.set(kel, Math.round(el)); return u; };
          st.hv = S.handle([1, 0, 0], { sphere: [[0, 0, 0], 1], r: 0.055, c: 'c2', onDrag: drag('vaz', 'vel') });
          st.hn = S.handle([0, 0, 1], { sphere: [[0, 0, 0], 1], r: 0.055, c: 'c4', onDrag: drag('naz', 'nel') });
          // the names stand off the sphere, past the points they belong to
          st.lv = S.label(tx`\(v\)`, [0, 0, 0], { align: 'middle', dy: 9 }); st.ln = S.label(tx`\(\mathbf n\)`, [0, 0, 0], { c: 'c4', align: 'middle', dy: 9 });
        },
        update(S, vv) {
          const e = sandwichData(vv);
          st.axis.update([scale3(e.n, -1.3), scale3(e.n, 1.3)]);
          st.hn.at(e.n); st.hv.at(e.vv);
          st.av.set([0, 0, 0], scale3(e.vv, 0.97));
          st.ar.set([0, 0, 0], scale3(e.vr, 0.97));
          const hv = vec(e.half);
          st.ah.set([0, 0, 0], scale3(hv, 0.97)); st.ah.visible = norm3(sub3(hv, e.vv)) > 0.03 && norm3(sub3(hv, e.vr)) > 0.03;
          st.lh.el.dataset.hidden = st.ah.visible ? '0' : '1'; st.lh.set(add3(scale3(hv, 0.8), [0, 0, -0.42])).point(scale3(hv, 0.72));
          st.circ.visible = st.spokes[0].visible = st.spokes[1].visible = e.rp > 0.02;
          if (e.rp > 0.02) { st.circ.update(e.circ(0, L.TAU * 119 / 120, 119)); st.spokes[0].update([e.ctr, e.vv]); st.spokes[1].update([e.ctr, e.vr]); }
          const show = e.rp > 1e-3 && e.th > 1e-3;
          st.arc.visible = show;
          if (show) { const arc = e.circ(0, e.th, 90).map((p) => scale3(p, 1.012)); st.arc.update(arc); st.lth.set(scale3(arc[22], 1.2)); }
          st.lth.el.dataset.hidden = show ? '0' : '1';
          st.lr.set(scale3(e.vr, 1.24)); st.lv.set(scale3(e.vv, 1.17)); st.ln.set(scale3(e.n, 1.42));
          S.invalidate();
          sandwichSide(ctx, vv, e, st);
        },
        fallback(c, vv) {
          st.flat = true; st.v3.replaceChildren();
          L.setText(st.cap1, T(tx`The rotation in space. Drag the tips of \(v\) and of the axis \(\mathbf n\); drag elsewhere to turn the view.`, tx`空間での回転です。\(v\) と軸 \(\mathbf n\) の先端をドラッグできます。それ以外の場所をドラッグすると視点が回ります。`));
          const e = sandwichData(vv);
          sandwichFlat(st.v3, c, vv, e); sandwichSide(c, vv, e, st);
        },
      });
      if (!st.__v3 && !st.flat) sandwichSide(ctx, v, d, st);
    },
  };

  /* ---------- 2. interpolating orientations ---------- */
  const QA_EULER = [90 * DEG, -30 * DEG, -30 * DEG];
  function slerpData(v) {
    const Om = v.om * DEG, axis = unit3([Math.sin(v.tilt * DEG), 0.25 * Math.sin(v.tilt * DEG), Math.cos(v.tilt * DEG)]);
    // key A is a fixed, ordinary orientation; key B is A turned by Omega about the chosen axis
    const qA = fromEuler(...QA_EULER), qB0 = qmul(fromAxisAngle(axis, Om), qA), long = v.path === 1;
    const qB = long ? qscale(qB0, -1) : qB0;
    const eA = toEuler(qA), eB = toEuler(qB0);
    // the marked point of the body is the nose; at A it stands well away from every turning axis the slider offers, so its path is a wide circle
    const BODY = [1, 0, 0], P0 = rotate(qA, BODY);
    const paths = [
      { key: 'slerp', c: 'hl', w: 3.4, f: (t) => slerp(qA, qB, t), label: T('slerp', 'slerp') },
      { key: 'nlerp', c: 'c1', w: 2.2, f: (t) => nlerp(qA, qB, t), label: T('normalized lerp', '正規化した線形補間') },
      { key: 'euler', c: 'c2', w: 2.2, f: eulerPath(eA, eB), label: T('lerp of Euler angles', 'オイラー角の線形補間') },
    ];
    const stats = paths.map((p) => { const sp = L.seq(101, (i) => speed(p.f, i / 100)); return { sp, tot: turned(p.f), max: Math.max(...sp), min: Math.min(...sp) }; });
    return { Om, axis, qA, qB, qB0, long, P0, BODY, paths, stats };
  }
  function slerpSide(ctx, v, d, st) {
    const { paths, stats, long, qA, qB } = d;
    st.c2.replaceChildren(); st.leg.replaceChildren();
    const ymax = Math.max(...stats.map((s) => s.max)) / DEG * 1.15 + 5;
    const g = st.g = L.fig(st.c2, { x: [0, 1], y: [0, ymax], aspect: 0.75, maxH: 360, xlabel: tx`\(t\)`, ylabel: tx`\(|\omega|\)` });
    [...paths].reverse().forEach((p) => g.line(stats[paths.indexOf(p)].sp.map((s, j) => [j / 100, s / DEG]), { c: p.c, w: p.w }));
    g.hline(stats[0].tot / DEG, { c: 'muted', w: 1, dash: '4 4', op: 0.7, layer: 'under' });
    under(st.c2, T(tx`Angular speed \(|\omega|\) along each path (degrees per unit \(t\))`, tx`各経路での角速度 \(|\omega|\)（\(t\) 一単位あたりの度）`));
    L.legend(st.leg, paths.map((p) => ({ c: p.c, label: p.label })).concat(st.flat ? [] : [{ c: 'c3', label: T(tx`axis of the turn from \(A\) to \(B\)`, tx`\(A\) から \(B\) への回転の軸`) }]));
    const dd = qdot(qA, qB);
    ctx.readout([{ k: tx`\(q_A\cdot q_B\)`, v: fmt(dd, 3), tone: dd < 0 ? 'warn' : undefined }, { k: T('slerp: total angle', 'slerp：総回転角'), v: `${fmt(stats[0].tot / DEG, 1)}°`, tone: 'key' }, { k: T('nlerp: peak speed over average', 'nlerp：最大速度と平均の比'), v: fmt(stats[1].max / stats[1].tot, 3) }, { k: T('Euler lerp: total angle', 'オイラー角補間：総回転角'), v: `${fmt(stats[2].tot / DEG, 1)}°`, tone: stats[2].tot > 1.2 * stats[0].tot ? 'warn' : undefined }],
      long ? T(tx`\(q_B\) and \(-q_B\) are the same orientation. Interpolating to the one with a negative dot product goes the long way round, \(360^\circ-\Omega\), and nlerp nearly passes through zero, where its speed spikes. Always flip the sign so that \(q_A\cdot q_B\ge0\).`, tx`\(q_B\) と \(-q_B\) は同じ姿勢です。内積が負になる方へ補間すると \(360^\circ-\Omega\) の遠回りになり、nlerp はほとんど \(0\) を通過して速さが跳ね上がります。\(q_A\cdot q_B\ge0\) となるよう必ず符号を反転させてください。`)
        : T('slerp follows a great circle on the 3-sphere at constant speed, so the body turns about one fixed axis. nlerp follows the same arc but fastest in the middle. Interpolating the Euler angles of A and B turns through a longer, wandering path, and an angle that crosses ±180° runs the long way round.', 'slerp は 3 次元球面上の大円を一定の速さで進むので、物体は固定した一本の軸のまわりに回ります。nlerp は同じ弧をたどりますが、中央で最も速くなります。A と B のオイラー角を補間すると、より長く曲がりくねった経路を回り、±180° をまたぐ角度は遠回りします。'));
  }
  // the previous 2D figure, an orbiting SVG sphere; returns a frame drawer
  function slerpFlat(host, ctx, d) {
    const { paths, BODY, P0, qB0, axis } = d;
    const cam = camera(ctx.state, Math.atan2(axis[1], axis[0]) + 0.15, Math.asin(axis[2]) + 0.12);
    const f = L.fig(host, { x: [-1.3, 1.3], y: [-1.3, 1.3], equal: true, axes: false, maxH: 430 });
    orbit(f, ctx);
    sphere(f, cam, 1); axes3(f, cam);
    [...paths].reverse().forEach((p) => curve3(f, cam, L.seq(121, (j) => rotate(p.f(j / 120), BODY)), { c: p.c, w: p.w, op: 0.95 }, { c: p.c, w: p.w * 0.7, op: 0.4, dash: '3 3' }));
    [...paths].reverse().forEach((p) => { for (let j = 0; j <= 10; j++) { const s = rotate(p.f(j / 10), BODY), Pp = cam.P(s); f.dot(Pp[0], Pp[1], { c: p.c, r: j % 5 ? 3 : 4.2, op: cam.depth(s) >= 0 ? 1 : 0.45, layer: 'main' }); } });
    const pA = cam.P(P0), pB = cam.P(rotate(qB0, BODY));
    f.text(pA[0], pA[1], tx`\(A\)`, { dx: -14, dy: 16, layer: 'main' }); f.text(pB[0], pB[1], tx`\(B\)`, { dx: 14, dy: -10, layer: 'main' });
    return (t) => {
      f.clear('over');
      const q = paths[0].f(t);
      [[[1, 0, 0], 'c3'], [[0, 1, 0], 'c4'], [[0, 0, 1], 'ink']].forEach(([e, c]) => { const w = rotate(q, scale3(e, 0.55)); f.line([cam.P([0, 0, 0]), cam.P(w)], { c, w: 2.4, arrow: true, layer: 'over' }); });
      paths.forEach((p) => { const s = rotate(p.f(t), BODY), Pp = cam.P(s); f.dot(Pp[0], Pp[1], { c: p.c, r: 6, layer: 'over' }); });
    };
  }
  D['slerp'] = {
    three: true,
    render(ctx, v) {
      const st = frame3(ctx, T(tx`An aircraft carried from orientation \(A\) to orientation \(B\) by slerp. Its nose draws the gold path on the sphere. The beads stand at steps of \(0.1\) in \(t\), so even spacing means constant speed. Drag to turn the view.`, tx`姿勢 \(A\) から姿勢 \(B\) へ slerp で運ばれる機体です。機首が球面上に金色の経路を描きます。玉は \(t\) の \(0.1\) ごとに置いてあり、等間隔なら速さは一定です。ドラッグで視点を回せます。`), true);
      st.d = slerpData(v);
      // one frame at time t, in whichever views exist
      st.drawT = (t) => {
        st.t = t; const d = st.d;
        if (st.flatDraw) st.flatDraw(t);
        if (st.plane && !st.flat) {
          st.plane.quaternion.copy(toTHREE(st.S, d.paths[0].f(t))); st.tip.at(rotate(d.paths[0].f(t), d.BODY));
          st.dots.update(d.paths.slice(1).map((p) => rotate(p.f(t), d.BODY)), [st.S.colour('c1'), st.S.colour('c2')], [0.045, 0.045]);
          st.S.invalidate();
        }
        if (st.g && st.g.svg.isConnected) {
          st.g.clear('over');
          st.g.vline(t, { c: 'ink', w: 1, op: 0.5, dash: '3 3', layer: 'over' });
          d.stats.forEach((s, i) => st.g.dot(t, speed(d.paths[i].f, t) / DEG, { c: d.paths[i].c, r: 4.5, layer: 'over' }));
        }
      };
      const DUR = 4, PLANE = 1.7;            // the wing span, so that the nose, 0.55 of a span ahead of the center, reaches the sphere
      if (!st.anim) st.anim = L.animator(st.bar, (dt, t, lab) => { const u = Math.min(1, t / DUR); st.drawT?.(u); L.setText(lab, tx`\(t=${fmt(u, 2)}\)`); if (u >= 1) return false; }, { autoplay: false, once: true, duration: DUR, initialT: DUR * 0.5, playLabel: T('Play from A to B', 'A から B へ再生') });
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.86, maxH: 490, camera: [-3.36, -1.0, 3.06], target: [0, 0, 0], fov: 32, shadows: false,
        init(S) {
          st.flat = false; st.S = S;
          unitSphere(S);
          // the axis of the turn is drawn outside the sphere only, so that no rod runs through the aircraft
          st.turnAxis = [1, -1].map(() => S.tube([[0, 0, 1], [0, 0, 1.3]], { c: 'c3', r: 0.013, metal: 0.4 })); st.turnKnob = [1, -1].map(() => S.sphere([0, 0, 1], 0.024, { c: 'c3' }));
          st.lAx = S.label(T('axis of the turn', '回転の軸'), [0, 0, 1.2], { small: true, c: 'c3', dx: 13, dy: 8 });
          st.tubes = [S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'hl', r: 0.022, glow: 0.2 }), S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'c1', r: 0.013 }), S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'c2', r: 0.013 })];
          st.ticks = S.points([[0, 0, 0]], { max: 33, r: 0.025, c: 0xffffff });
          st.plane = buildPlane(S, { scale: PLANE });
          st.tip = S.sphere([1, 0, 0], 0.052, { c: 'hl' });          // where the nose touches the sphere
          st.dots = S.points([[0, 0, 0], [0, 0, 0]], { max: 2, r: 0.045, c: 0xffffff });
          st.lA = S.label(tx`\(A\)`, [0, 0, 0], { align: 'middle', dy: 9 }); st.lB = S.label(tx`\(B\)`, [0, 0, 0], { align: 'middle', dy: 9 });
        },
        update(S, vv) {
          const d = st.d = slerpData(vv);
          st.turnAxis.forEach((m, i) => m.update([scale3(d.axis, i ? -1.005 : 1.005), scale3(d.axis, i ? -1.2 : 1.2)])); st.turnKnob.forEach((m, i) => m.at(scale3(d.axis, i ? -1.2 : 1.2)));
          st.lAx.set(scale3(d.axis, dot(d.axis, S.camera.position.toArray()) >= 0 ? 1.2 : -1.2));
          d.paths.forEach((p, i) => st.tubes[i].update(L.seq(121, (j) => rotate(p.f(j / 120), d.BODY))));
          const pts = [], cols = [], rad = [];
          // the beads of slerp are pale gold and larger than its tube, so that their even spacing can be read against the blue ones beside them
          const pale = S.colour('hl').clone().lerp(new S.THREE.Color(1, 1, 1), 0.62);
          d.paths.forEach((p, i) => { for (let j = 0; j <= 10; j++) { pts.push(scale3(rotate(p.f(j / 10), d.BODY), 1.001)); cols.push(i ? S.colour(p.c) : pale); rad.push(i === 0 ? (j % 5 ? 0.034 : 0.042) : i === 1 ? 0.028 : j % 5 ? 0.024 : 0.034); } });
          st.ticks.update(pts, cols, rad);
          st.lA.set(scale3(d.P0, 1.13)); st.lB.set(scale3(rotate(d.qB0, d.BODY), 1.13));
          slerpSide(ctx, vv, d, st);
          st.drawT(st.t ?? 0.5);
        },
        fallback(c, vv) {
          st.flat = true; st.v3.replaceChildren();
          L.setText(st.cap1, T(tx`Where the nose of the body travels, with ticks at \(t=0,0.1,\dots,1\). Evenly spaced ticks mean constant speed. Drag to turn the view.`, tx`物体の先端（機首）がたどる経路で、\(t=0,0.1,\dots,1\) に目盛りを打っています。目盛りが等間隔なら速さは一定です。ドラッグで視点を回せます。`));
          st.d = slerpData(vv);
          st.flatDraw = slerpFlat(st.v3, c, st.d);
          slerpSide(c, vv, st.d, st);
          st.drawT(st.t ?? 0.5);
        },
      });
      if (!st.__v3 && !st.flat) { slerpSide(ctx, v, st.d, st); st.drawT(st.t ?? 0.5); }
    },
  };

  /* ---------- 3. gimbal lock ---------- */
  function ringPts(u, w, r, n = 97) { return L.seq(n, (i) => { const s = L.TAU * i / (n - 1); return add3(scale3(u, r * Math.cos(s)), scale3(w, r * Math.sin(s))); }); }
  const GR = [1.35, 1.15, 0.95];
  function gimbalFlat(host, ctx, v) {
    const yaw = v.yaw * DEG, pitch = v.pitch * DEG, roll = v.roll * DEG;
    const Rm = toMatrix(fromEuler(yaw, pitch, roll));
    const [az, ay, ax] = gimbalAxes(yaw, pitch);
    const bodyY = mv(Rm, [0, 1, 0]);
    const cam = camera(ctx.state, 0.55, 0.62);
    const f = L.fig(host, { x: [-1.65, 1.65], y: [-1.65, 1.65], equal: true, axes: false, maxH: 440 });
    orbit(f, ctx);
    const back = (c) => ({ c, w: 2, op: 0.35, dash: '3 3' });
    curve3(f, cam, ringPts(az, ay, GR[0]), { c: 'c1', w: 5, op: 0.9 }, back('c1'));
    curve3(f, cam, ringPts(ay, ax, GR[1]), { c: 'c3', w: 5, op: 0.9 }, back('c3'));
    curve3(f, cam, ringPts(ax, bodyY, GR[2]), { c: 'c2', w: 5, op: 0.9 }, back('c2'));
    [[az, 1.5, 'c1', T('yaw', 'ヨー')], [ay, 1.45, 'c3', T('pitch', 'ピッチ')], [ax, 1.3, 'c2', T('roll', 'ロール')]].forEach(([a, len, c, s], i) => {
      f.line([cam.P(scale3(a, -len)), cam.P(scale3(a, len))], { c, w: 1.4, dash: '6 4', op: 0.85, layer: 'under' });
      const tip = cam.P(scale3(a, len)); f.text(tip[0], tip[1], s, { small: true, c, dx: 6, dy: i === 2 ? 14 : -6, anchor: 'start' });
    });
    // the aircraft: fuselage along body x, wings along body y, fin along body z
    const Sc = 0.62, Vt = { n: [1, 0, 0], t: [-0.6, 0, 0], l: [-0.3, -0.75, 0], r: [-0.3, 0.75, 0], f: [-0.55, 0, 0.38], m: [-0.2, 0, 0] };
    const W = Object.fromEntries(Object.entries(Vt).map(([k2, p]) => [k2, mv(Rm, scale3(p, Sc))]));
    const tris = [[W.n, W.l, W.t, 'ink'], [W.n, W.r, W.t, 'ink'], [W.t, W.f, W.m, 'hl']].map(([A, B, C, c]) => {
      const nn = unit3(cross(sub3(B, A), sub3(C, A)));
      return { pts: [A, B, C], z: cam.depth(scale3(add3(add3(A, B), C), 1 / 3)), sh: Math.abs(dot(nn, cam.N)), c };
    }).sort((a, b) => a.z - b.z);
    tris.forEach((t) => f.poly(t.pts.map(cam.P), { c: t.c, fo: t.c === 'hl' ? 0.85 : 0.2 + 0.35 * t.sh, w: 1.2, layer: 'over' }));
    f.line([cam.P(W.t), cam.P(W.n)], { c: 'ink', w: 2.6, layer: 'over' });
    f.line([cam.P(W.l), cam.P(W.r)], { c: 'ink', w: 2.2, layer: 'over' });
    const nose = cam.P(W.n); f.dot(nose[0], nose[1], { c: 'hl', r: 4.5, layer: 'over' });
    f.text(nose[0], nose[1], T('nose', '機首'), { small: true, c: 'hl', dx: 8, dy: 4, anchor: 'start', layer: 'over' });
  }
  function gimbalSide(ctx, v, st) {
    const yaw = v.yaw * DEG, pitch = v.pitch * DEG, roll = v.roll * DEG;
    const q = fromEuler(yaw, pitch, roll);
    const [az, , ax] = gimbalAxes(yaw, pitch);
    st.c2.replaceChildren(); st.leg.replaceChildren();
    const g = L.fig(st.c2, { x: [-90, 90], y: [0, 1.1], aspect: 0.72, maxH: 340, xlabel: T(tx`pitch \(\theta\) (degrees)`, tx`ピッチ \(\theta\)（度）`), ticksX: [[-90, '−90'], [-45, '−45'], [0, '0'], [45, '45'], [90, '90']] });
    g.line(L.sample(-90, 90, 361, (p) => Math.cos(p * DEG)), { c: 'c4', w: 1.8, dash: '5 4' });
    g.line(L.sample(-90, 90, 721, (p) => sigmaMin(p * DEG)), { c: 'hl', w: 3.2 });
    const sm = sigmaMin(pitch);
    g.vline(v.pitch, { c: 'ink', w: 1, op: 0.45, dash: '3 3', layer: 'under' });
    g.handle(v.pitch, sm, { c: 'hl', label: T('Pitch angle', 'ピッチ角'), axis: 'x', bounds: [-90, 90, 0, 1.1], onDrag: (x) => { ctx.set('pitch', Math.round(x)); } });
    g.text(-86, 1.02, tx`\(|\det J|=\cos\theta\)`, { small: true, c: 'c4', anchor: 'start' });
    g.text(-18, 0.1, tx`\(\sigma_{\min}=\sqrt{1-|\sin\theta|}\)`, { small: true, c: 'hl', anchor: 'middle', dy: 4 });
    under(st.c2, T('Smallest singular value of the map from Euler rates to angular velocity. Drag the point along the curve.', 'オイラー角の変化率から角速度への写像の最小特異値です。曲線上の点をドラッグしてください。'));
    L.legend(st.leg, [{ c: 'c1', label: T('yaw gimbal and axis', 'ヨーのジンバルと軸') }, { c: 'c3', label: T('pitch gimbal and axis', 'ピッチのジンバルと軸') }, { c: 'c2', label: T('roll gimbal and axis', 'ロールのジンバルと軸') }, { c: 'hl', label: tx`\(\sigma_{\min}\)` }, { c: 'c4', dash: true, label: tx`\(|\det J|\)` }]);
    const sep = Math.acos(clamp(Math.abs(dot(az, ax)), 0, 1)) / DEG;
    const locked = Math.abs(Math.abs(v.pitch) - 90) < 0.5;
    ctx.readout([{ k: T('angle between yaw and roll axes', 'ヨー軸とロール軸のなす角'), v: `${fmt(sep, 1)}°`, tone: locked ? 'warn' : 'key' }, { k: tx`\(|\det J|=\cos\theta\)`, v: fmt(Math.cos(pitch), 3) }, { k: T('Euler rate needed, worst direction', '最悪の方向に必要なオイラー角速度'), v: sm < 1e-6 ? tx`\(\infty\)` : tx`\(${fmt(1 / sm, 2)}\,|\omega|\)`, tone: sm < 0.2 ? 'warn' : undefined }, { k: tx`\(q\)`, v: qstr(q), tone: 'good' }],
      locked ? T(`Gimbal lock: the roll axis now lies along the yaw axis, so yaw and roll turn the aircraft about the same line and only ${v.pitch > 0 ? tx`\(\psi-\varphi\)` : tx`\(\psi+\varphi\)`} matters. One direction of turning cannot be reached by any Euler rates. The quaternion is perfectly ordinary here.`, `ジンバルロックです。ロール軸がヨー軸と重なったので、ヨーとロールは機体を同じ直線のまわりに回し、効くのは ${v.pitch > 0 ? tx`\(\psi-\varphi\)` : tx`\(\psi+\varphi\)`} だけです。どんなオイラー角速度でも到達できない回転方向が一つあります。ここでも四元数はまったく普通の値です。`)
        : T('Push the pitch towards ±90°: the yaw and roll rings fold into one plane and the smallest singular value falls to zero. The quaternion components change smoothly throughout, because unit quaternions cover the rotations without a singular point.', 'ピッチを ±90° に近づけてください。ヨーとロールの輪が一つの平面に折りたたまれ、最小特異値が 0 に落ちます。四元数の成分は終始なめらかに変わります。単位四元数は特異点なしに回転全体を覆っているからです。'));
  }
  // orient an object whose local x, y, z go to the world vectors u, w, u x w
  const basisQuat = (S, u, w) => { const n = cross(u, w), M = new S.THREE.Matrix4().makeBasis(new S.THREE.Vector3(...u), new S.THREE.Vector3(...w), new S.THREE.Vector3(...n)); return new S.THREE.Quaternion().setFromRotationMatrix(M); };
  D['gimbal-lock'] = {
    three: true,
    render(ctx, v) {
      const st = frame3(ctx, T(tx`Three nested gimbals. The blue ring yaws in its stand about \(z\), the teal ring pitches in bearings on the blue one, and the orange ring rolls in bearings on the teal one, with the aircraft fixed inside. Drag to turn the view.`, tx`入れ子の3つのジンバルです。青い輪は台座の中で \(z\) 軸まわりにヨー、青緑の輪は青い輪の軸受でピッチ、オレンジの輪は青緑の輪の軸受でロールし、機体はその内側に固定されています。ドラッグで視点を回せます。`));
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.92, maxH: 500, camera: [6.25, -1.75, 2.1], target: [0, 0, -0.11], fov: 35.5,
        init(S) {
          st.flat = false;
          const THREE = S.THREE, steel = S.mat('#c9ced5', { metal: 0.95, rough: 0.24, coat: 0.3 }), iron = S.mat('#5b636e', { metal: 0.7, rough: 0.42, coat: 0.3 });
          const mesh = (geo, mat, parent) => { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; if (parent) parent.add(m); else S.add(m); return m; };
          // local frame of every ring: x along the pivot that carries it, y along the pivot it carries, z normal to the ring
          const H = 0.055, W = 0.1, PSC = 1.42, alongY = (m, s) => { m.rotation.x = -s * PI / 2; return m; }, alongX = (m, s) => { m.rotation.y = s * PI / 2; return m; };
          st.rings = ['c1', 'c3', 'c2'].map((c, i) => {
            const g = new THREE.Group(), paint = S.mat(c, { metal: 0.45, rough: 0.3, coat: 0.7 });
            mesh(ringGeo(S, GR[i], H, W), paint, g);
            for (const s of [1, -1]) {
              // bearing housings on the ring for the pivot it carries, and the steel shaft running in to the next ring or the aircraft
              const inner = i < 2 ? GR[i + 1] - H / 2 : 0.05 * PSC;
              alongY(mesh(cylGeo(S, 0.05, GR[i] + H / 2, GR[i] + H / 2 + 0.035), paint, g), s);
              alongY(mesh(cylGeo(S, 0.05, GR[i] - H / 2 - 0.022, GR[i] - H / 2), paint, g), s);
              alongY(mesh(cylGeo(S, i < 2 ? 0.024 : 0.013, inner, GR[i] + H / 2 + 0.05), steel, g), s);
              // collar where the shaft that carries this ring enters it
              alongX(mesh(cylGeo(S, 0.045, GR[i] + H / 2, GR[i] + H / 2 + 0.018), steel, g), s);
            }
            S.add(g); return g;
          });
          // the stand: a cast arch like a globe's meridian, with bearings at both poles of the yaw axis, on a weighted base
          const RA = 1.62, az0 = 236 * DEG, dir = [Math.cos(az0), Math.sin(az0)];
          const sec = [[-0.05, -0.028], [0.05, -0.028], [0.05, 0.028], [-0.05, 0.028]];   // radial width and thickness across the arch plane
          { const geo = gridGeo(S, 96, 4, (u, v) => { const e = -PI / 2 + PI * u, [w, t] = sec[Math.round(v * 4) % 4], q = RA + w; return [q * Math.cos(e) * dir[0] - t * dir[1], q * Math.cos(e) * dir[1] + t * dir[0], q * Math.sin(e)]; }).toNonIndexed(); geo.computeVertexNormals(); mesh(geo, iron); }
          for (const s of [1, -1]) {
            const boss = mesh(cylGeo(S, 0.085, RA - 0.085, RA + 0.075), iron), shaft = mesh(cylGeo(S, 0.026, GR[0] + H / 2, RA - 0.085), steel);
            if (s < 0) { boss.rotation.x = PI; shaft.rotation.x = PI; }
          }
          mesh(cylGeo(S, 0.1, -RA - 0.17, -RA - 0.075), iron);
          mesh(revolve(S, [[0, -RA - 0.28], [0.66, -RA - 0.28], [0.68, -RA - 0.26], [0.68, -RA - 0.225], [0.62, -RA - 0.2], [0.2, -RA - 0.17], [0, -RA - 0.17]]), iron);
          st.rings[2].add(buildPlane(S, { scale: PSC, add: false }));
          st.labs = [T('yaw axis', 'ヨー軸'), T('pitch axis', 'ピッチ軸'), T('roll axis', 'ロール軸')].map((s, i) => S.label(s, [0, 0, 0], { c: ['c1', 'c3', 'c2'][i], to: [0, 0, 0] }));
          st.axes = ['c1', 'c3', 'c2'].map((c) => S.lines([[[0, 0, 0], [0, 0, 1]]], { c, opacity: 0.95, w: 1.8 }));
        },
        update(S, vv) {
          const yaw = vv.yaw * DEG, pitch = vv.pitch * DEG, roll = vv.roll * DEG;
          const Rm = toMatrix(fromEuler(yaw, pitch, roll));
          const [az, ay, ax] = gimbalAxes(yaw, pitch), bodyY = mv(Rm, [0, 1, 0]);
          // each ring holds its own axis and the next one in: yaw (z, pitch axis), pitch (pitch axis, roll axis), roll (roll axis, wings)
          [[az, ay], [ay, ax], [ax, bodyY]].forEach(([u, w], i) => st.rings[i].quaternion.copy(basisQuat(S, u, w)));
          const dash = (a, r0, r1) => { const s = []; for (const e of [1, -1]) for (let k = 0; k < 6; k += 2) s.push([scale3(a, e * (r0 + (r1 - r0) * k / 5)), scale3(a, e * (r0 + (r1 - r0) * (k + 1) / 5))]); return s; };
          st.axes[0].update(dash(az, 1.71, 1.88).slice(0, 3)); st.axes[1].update(dash(ay, 1.46, 1.8)); st.axes[2].update(dash(ax, 1.25, 1.62));
          // the names sit just off the free end of each axis and point at it
          st.labs[0].set(add3(scale3(az, 1.68), [0.1, 0.22, 0])).point(scale3(az, 1.8));
          st.labs[1].set(add3(scale3(ay, 1.72), [0.05, 0.05, 0.2])).point(scale3(ay, 1.7));
          st.labs[2].set(add3(scale3(ax, 1.55), [0.05, 0.05, 0.2])).point(scale3(ax, 1.52));
          S.invalidate();
          gimbalSide(ctx, vv, st);
        },
        fallback(c, vv) {
          st.flat = true; st.v3.replaceChildren();
          L.setText(st.cap1, T(tx`Three nested gimbals: yaw about \(z\), pitch about the carried \(y\) axis, roll about the body's \(x\) axis. Drag to turn the view.`, tx`入れ子の3つのジンバル：\(z\) 軸まわりのヨー、運ばれた \(y\) 軸まわりのピッチ、機体の \(x\) 軸まわりのロールです。ドラッグで視点を回せます。`));
          gimbalFlat(st.v3, c, vv); gimbalSide(c, vv, st);
        },
      });
      if (!st.__v3 && !st.flat) gimbalSide(ctx, v, st);
    },
  };

  /* ---------- 4. a division algebra, and why it stops at four ---------- */
  const UNIT_TX = ['1', '\\mathbf i', '\\mathbf j', '\\mathbf k'];
  const unitTx = (s, k) => `${s < 0 ? '-' : ''}${UNIT_TX[k]}`;
  D['quat-frobenius'] = {
    render(ctx, v) {
      const u = Math.round(v.u), w = Math.round(v.w), [s1, k1] = unitProduct(u, w), [s2, k2] = unitProduct(w, u);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Hamilton's multiplication table: row times column. The gold cell is \(${UNIT_TX[u]}\cdot${UNIT_TX[w]}\), the violet cell the reverse order. Click a cell to choose it.`, tx`ハミルトンの掛け算の表：行と列の積です。金色の枠が \(${UNIT_TX[u]}\cdot${UNIT_TX[w]}\)、紫の枠が逆の順序です。マスをクリックすると選べます。`));
      const f = L.fig(c1, { x: [0, 5], y: [0, 5], equal: true, axes: false, grid: false, maxH: 380 });
      for (let r = 0; r < 4; r++) {
        f.rect(0.05, 3 - r + 0.05, 0.9, 0.9, { c: 'muted', fill: true, fo: 0.12, w: 0 });
        f.text(0.5, 3.5 - r, `\\(${UNIT_TX[r]}\\)`, { dy: 5, c: 'ink' });
        f.rect(r + 1 + 0.05, 4.05, 0.9, 0.9, { c: 'muted', fill: true, fo: 0.12, w: 0 });
        f.text(r + 1.5, 4.5, `\\(${UNIT_TX[r]}\\)`, { dy: 5, c: 'ink' });
        for (let col = 0; col < 4; col++) {
          const [s, k] = unitProduct(r, col), sel = r === u && col === w, rev = r === w && col === u && !sel;
          const cell = f.rect(col + 1 + 0.05, 3 - r + 0.05, 0.9, 0.9, { c: s > 0 ? 'c1' : 'c2', fill: true, fo: s > 0 ? 0.16 : 0.22, w: sel || rev ? 0 : 0.8 });
          if (sel || rev) f.rect(col + 1 + 0.08, 3 - r + 0.08, 0.84, 0.84, { c: sel ? 'hl' : 'c4', fill: false, fo: 0, w: 3.2 });
          f.text(col + 1.5, 3.5 - r, `\\(${unitTx(s, k)}\\)`, { dy: 5, c: 'ink' });
          if (cell && cell.addEventListener) { cell.style.cursor = 'pointer'; cell.addEventListener('click', () => { ctx.set('u', r, true); ctx.set('w', col); }); }
        }
      }
      // right: the three-dimensional attempt
      const al = v.al, be = v.be, ga = v.ga, tr = trial3(al, be, ga);
      L.h('p', 'lab-cap', c2, T(tx`Trying \(\mathbf{ij}=\alpha+\beta\mathbf i+\gamma\mathbf j\) in three dimensions: the \(\mathbf j\) component of \(\mathbf i(\mathbf{ij})+\mathbf j\) is \(\gamma^2+1\). Associativity needs \(0\). Drag the point.`, tx`三次元で \(\mathbf{ij}=\alpha+\beta\mathbf i+\gamma\mathbf j\) を試します。\(\mathbf i(\mathbf{ij})+\mathbf j\) の \(\mathbf j\) 成分は \(\gamma^2+1\) で、結合法則には \(0\) が必要です。点をドラッグしてください。`));
      const g = L.fig(c2, { x: [-2, 2], y: [-1.2, 5.4], aspect: 0.86, maxH: 380, xlabel: tx`\(\gamma\)`, ylabel: T('j component', 'j 成分') });
      g.area(L.sample(-2, 2, 120, (x) => x * x + 1), { base: 0, c: 'c2', fo: 0.12 });
      g.line(L.sample(-2, 2, 160, (x) => x * x + 1), { c: 'c2', w: 2.4 });
      g.hline(0, { c: 'c3', w: 2.2, dash: '6 4' });
      g.text(-1.9, 0, T('needed by associativity', '結合法則が要求する値'), { small: true, anchor: 'start', dy: -8, c: 'c3' });
      g.text(0, 1, tx`\(\gamma^2+1\ge1\)`, { small: true, dx: 9, dy: -14, anchor: 'start', c: 'c2' });
      g.handle(ga, ga * ga + 1, { c: 'hl', axis: 'x', label: T('Coefficient gamma', '係数ガンマ'), bounds: [-2, 2, -1.2, 5.4], onDrag: (x) => ctx.set('ga', Math.round(x * 20) / 20) });
      L.legend(ctx.host, [{ kind: 'fill', c: 'c1', label: T('positive product', '正の積') }, { kind: 'fill', c: 'c2', label: T('negative product', '負の積') }, { c: 'c2', label: tx`\(\gamma^2+1\)` }, { c: 'c3', dash: true, label: T('required value 0', '必要な値 0') }]);
      const comm = s1 === s2 && k1 === k2;
      ctx.readout([{ k: tx`\(${UNIT_TX[u]}\cdot${UNIT_TX[w]}\)`, v: tx`\(${unitTx(s1, k1)}\)`, tone: 'key' }, { k: tx`\(${UNIT_TX[w]}\cdot${UNIT_TX[u]}\)`, v: tx`\(${unitTx(s2, k2)}\)`, tone: comm ? 'good' : 'warn' }, { k: tx`\(\mathbf i(\mathbf{ij})\)`, v: tx`\(${fmt(tr.lhs[0], 2)}+${fmt(tr.lhs[1], 2)}\,\mathbf i+${fmt(tr.lhs[2], 2)}\,\mathbf j\)` }, { k: T(tx`\(\mathbf j\) component of \(\mathbf i(\mathbf{ij})+\mathbf j\)`, tx`\(\mathbf i(\mathbf{ij})+\mathbf j\) の \(\mathbf j\) 成分`), v: fmt(tr.res[2], 3), tone: 'warn' }],
        comm ? T('These two units commute: one of them is 1, or they are the same unit.', 'この2つの単位は可換です。一方が 1 であるか、同じ単位です。')
          : T(tx`Reversing the order flips the sign: \(${UNIT_TX[u]}${UNIT_TX[w]}=-${UNIT_TX[w]}${UNIT_TX[u]}\). On the right, no choice of \(\alpha,\beta,\gamma\) makes the residue vanish, since its \(\mathbf j\) component is at least \(1\): there is no associative division algebra of dimension \(3\).`, tx`順序を逆にすると符号が反転します：\(${UNIT_TX[u]}${UNIT_TX[w]}=-${UNIT_TX[w]}${UNIT_TX[u]}\)。右の図では、\(\mathbf j\) 成分が常に \(1\) 以上なので、どんな \(\alpha,\beta,\gamma\) を選んでも残差は消えません。3次元の結合的な可除代数は存在しません。`));
    },
  };

  /* ---------- 5. unit quaternions cover every rotation twice ---------- */
  const BALL = 1.45;                              // radius of the drawn ball of unit quaternions
  const SOLID_NAME = [['tetrahedron', '正四面体'], ['cube', '立方体'], ['dodecahedron', '正十二面体']];
  // rotation carrying the unit vector n to z, so that the chosen axis stands upright in the picture
  const uprightQ = (n) => { const c = cross(n, [0, 0, 1]), s = norm3(c); return s < 1e-9 ? (n[2] > 0 ? [1, 0, 0, 0] : [0, 1, 0, 0]) : fromAxisAngle(c, Math.atan2(s, n[2])); };
  const signedR = (s) => (s <= 360 ? s / 360 : s / 360 - 2);          // height of q on the upright diameter, in units of the radius
  /* A die: the regular solid with faces pushed out by rho, edges rounded by cylinders and corners by spheres of radius rho
     (the Minkowski sum with a ball), engraved numerals on the faces. Scaled so that its corners lie at radius rad. */
  function buildDie(S, k, rad) {
    const THREE = S.THREE, g = new THREE.Group(), { V: V0, N: N0 } = SOLIDS[k], rho = 0.075 * rad, sc = (rad - rho) / norm3(V0[0]), P = V0.map((p) => scale3(p, sc)), Ns = N0.map(unit3);
    const ivory = '#f1ead9', mat = S.mat(ivory, { metal: 0, rough: 0.28, coat: 0.7 });
    const put = (geo, m) => { const q = new THREE.Mesh(geo, m); q.castShadow = q.receiveShadow = true; g.add(q); return q; };
    const edges = new Map();
    Ns.forEach((n, fi) => {
      const top = Math.max(...P.map((p) => dot(p, n))), ids = P.map((p, i) => i).filter((i) => dot(P[i], n) > top - 1e-6), zUp = [0, 0, 1];
      // numerals stand on an edge (at a corner on the triangle and the pentagon), as nearly upright as the face allows
      const flat3 = (p) => unit3(sub3(p, scale3(n, dot(p, n)))), ups = k === 1 ? ids.flatMap((i) => ids.filter((j) => Math.abs(dot(sub3(P[i], P[j]), sub3(P[i], P[j])) - 4 * sc * sc) < 1e-6).map((j) => flat3(scale3(add3(P[i], P[j]), 0.5)))) : ids.map((i) => flat3(P[i]));
      const score = (u) => dot(u, zUp) + 1e-3 * u[1], e1 = ups.reduce((m, u) => (score(u) > score(m) + 1e-9 ? u : m)), e2 = cross(n, e1);
      const ang = (i) => { const d = sub3(P[i], scale3(n, top)); return Math.atan2(dot(d, e2), dot(d, e1)); };
      ids.sort((a, b) => ang(a) - ang(b));
      ids.forEach((a, j) => { const b = ids[(j + 1) % ids.length], key = [Math.min(a, b), Math.max(a, b)].join(); edges.set(key, [a, b]); });
      // the numeral, drawn on a square texture centred on the face and wide enough to hold it
      const half = Math.max(...ids.map((i) => norm3(sub3(P[i], scale3(n, top))))), cv = document.createElement('canvas'); cv.width = cv.height = 256;
      const c = cv.getContext('2d'); c.fillStyle = ivory; c.fillRect(0, 0, 256, 256); c.fillStyle = '#2b2a28'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = `600 ${k === 0 ? 88 : k === 1 ? 116 : 98}px Georgia, serif`; c.fillText(String(fi + 1), 128, 134);
      if ((fi + 1 === 6 || fi + 1 === 9) && k > 0) c.fillRect(100, k === 1 ? 190 : 182, 56, 8);
      const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
      const pos = [], uv = [], push = (p) => { const d = sub3(p, scale3(n, top)); pos.push(...add3(p, scale3(n, rho))); uv.push(0.5 + dot(d, e2) / (2 * half) * -1, 0.5 + dot(d, e1) / (2 * half)); };
      ids.forEach((a, j) => { push(scale3(n, top)); push(P[a]); push(P[ids[(j + 1) % ids.length]]); });
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.computeVertexNormals();
      put(geo, S.mat('#ffffff', { map: tex, metal: 0, rough: 0.28, coat: 0.7 }));
    });
    for (const [a, b] of edges.values()) { const d = sub3(P[b], P[a]), l = norm3(d), m = put(new THREE.CylinderGeometry(rho, rho, l, 20, 1, true), mat); m.position.set(...scale3(add3(P[a], P[b]), 0.5)); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...scale3(d, 1 / l))); }
    for (const p of P) { const m = put(new THREE.SphereGeometry(rho, 20, 14), mat); m.position.set(...p); }
    return g;
  }
  // height above the centre at which the upright axis leaves the die
  const exitZ = (k, n, rad) => { const V0 = SOLIDS[k].V, rho = 0.075 * rad, sc = (rad - rho) / norm3(V0[0]); return Math.max(...V0.map((p) => dot(p, n))) * sc + rho; };
  // right column: the circle of quaternions cos(s/2) + sin(s/2) n, and the rotation angle inside it
  function coverSide(ctx, v, st) {
    const k = Math.round(v.grp), ax = Math.round(v.ax), s = v.turn, d = coverData(k, ax, s), h = s / 2 * DEG;
    st.c2.replaceChildren(); st.leg.replaceChildren();
    const f = L.fig(st.c2, { x: [-1.42, 1.42], y: [-1.36, 1.36], equal: true, axes: false, maxH: 400 });
    f.seg([-1.2, 0], [1.2, 0], { c: 'muted', w: 0.9, op: 0.6 }); f.seg([0, -1.2], [0, 1.2], { c: 'muted', w: 0.9, op: 0.6 });
    f.circle(0, 0, 1, { c: 'ink', w: 1.6, op: 0.75 });
    f.circle(0, 0, 0.45, { c: 'muted', w: 1.1, op: 0.8 });
    const arc = (r, a, n = 120) => L.seq(n + 1, (i) => [r * Math.cos(a * i / n), r * Math.sin(a * i / n)]);
    if (s > 0) {
      f.line(arc(1, h), { c: 'hl', w: 4.4, op: 0.85 });
      // the inner dial counts full turns outward so that the second lap does not hide the first
      f.line(L.seq(161, (i) => { const a = s * DEG * i / 160, r = 0.36 + 0.09 * a / (4 * PI); return [r * Math.cos(a), r * Math.sin(a)]; }), { c: 'c3', w: 2.6 });
    }
    for (let j = 0; j < 2 * d.ord; j++) { const a = j * PI / d.ord; f.dot(Math.cos(a), Math.sin(a), { c: 'c1', r: 4.6, layer: 'main' }); }
    const qp = [Math.cos(h), Math.sin(h)], end = s * DEG;
    f.seg([-qp[0], -qp[1]], qp, { c: 'muted', w: 1.4, dash: '5 4' });
    const rEnd = 0.36 + 0.09 * end / (4 * PI); f.dot(rEnd * Math.cos(end), rEnd * Math.sin(end), { c: 'c3', r: 5.5 });
    f.dot(-qp[0], -qp[1], { c: 'c4', r: 7.5 }); f.dot(qp[0], qp[1], { c: 'hl', r: 8.5 });
    const lab = (p, t, c) => f.text(p[0] * 1.2, p[1] * 1.2, t, { c, dy: 5 });
    lab(qp, tx`\(q\)`, 'hl'); lab([-qp[0], -qp[1]], tx`\(-q\)`, 'c4');
    const far = (p) => Math.min(Math.hypot(p[0] - qp[0], p[1] - qp[1]), Math.hypot(p[0] + qp[0], p[1] + qp[1])) > 0.34;
    [[[1, 0], tx`\(1\)`], [[-1, 0], tx`\(-1\)`], [[0, 1], tx`\(\mathbf n\)`], [[0, -1], tx`\(-\mathbf n\)`]].forEach(([p, t]) => { if (far(p)) f.text(p[0] * 1.17, p[1] * 1.17, t, { small: true, c: 'muted', dy: 5 }); });
    under(st.c2, T(tx`The circle through \(1\) and \(\mathbf n\) in \(S^3\). While the die turns by \(s\) (inner dial), \(q\) turns by \(s/2\). Dots: the \(${2 * d.ord}\) quaternions whose rotations bring the die back onto itself.`, tx`\(S^3\) の中で \(1\) と \(\mathbf n\) を通る円です。さいころが \(s\) 回るあいだ（内側の目盛り）、\(q\) は \(s/2\) だけ回ります。点は、さいころを自分自身に重ねる回転の \(${2 * d.ord}\) 個の四元数です。`));
    const twoG = [24, 48, 120][k];
    L.legend(st.leg, [{ kind: 'dot', c: 'hl', label: tx`\(q=\cos\tfrac s2+\sin\tfrac s2\,\mathbf n\)` }, { kind: 'dot', c: 'c4', label: T(tx`\(-q\), the same rotation`, tx`\(-q\)、同じ回転`) }, ...(st.flat ? [] : [{ kind: 'dot', c: 'c1', label: T(tx`symmetries of the solid, copy with \(w>0\)`, tx`立体の対称性、\(w>0\) の側`) }, { kind: 'dot', c: 'c2', label: T(tx`the same rotations, copy with \(w<0\)`, tx`同じ回転、\(w<0\) の側`) }, { kind: 'dot', c: 'muted', label: T(tx`half turns, \(w=0\)`, tx`半回転、\(w=0\)`) }]), { c: 'c3', label: T(tx`angle turned by the die, \(s=${fmt(s, 0)}^\circ\)`, tx`さいころの回転角 \(s=${fmt(s, 0)}^\circ\)`) }]);
    const turns = s / 360;
    ctx.readout([{ k: tx`\(q\)`, v: tx`\(${fmt(Math.cos(h), 3)}${Math.sin(h) < -5e-4 ? '-' : '+'}${fmt(Math.abs(Math.sin(h)) < 5e-4 ? 0 : Math.abs(Math.sin(h)), 3)}\,\mathbf n\)`, tone: 'key' }, { k: T('die', 'さいころ'), v: d.home ? T('back at the start', '初めの姿勢') : d.coincide ? T('back onto itself, faces moved', '重なるが面は入れ替わる') : T('between symmetries', '対称な姿勢の途中'), tone: d.home ? 'good' : undefined }, { k: T('quaternion', '四元数'), v: d.id ? tx`\(1\)` : d.home ? tx`\(-1\)` : tx`\(\ne\pm1\)`, tone: d.home && !d.id ? 'warn' : d.id ? 'good' : undefined }, { k: T('rotations of the solid', '立体の回転の個数'), v: String(twoG / 2) }, { k: T('unit quaternions giving them', 'それを与える単位四元数'), v: String(twoG) }],
      d.home && !d.id ? T(tx`After one full turn the die is back exactly as it was, but \(q=-1\): in the ball, \(q\) has reached the outer surface and \(-q\) the center. A second full turn is needed to bring \(q\) home.`, tx`1回転するとさいころは元どおりですが、\(q=-1\) です。球の中で \(q\) は外側の表面に、\(-q\) は中心に達しています。\(q\) が戻るにはもう1回転必要です。`)
        : d.id ? T(tx`The die is at its starting position and \(q=1\). Turn it and watch the pair \(q\), \(-q\) slide along the diameter, always half a diameter apart.`, tx`さいころは初めの姿勢にあり、\(q=1\) です。回すと、\(q\) と \(-q\) の組が直径の上を、常に直径の半分だけ離れて滑ります。`)
          : T(tx`The die has made ${fmt(turns, 2)} turns, \(q\) only ${fmt(turns / 2, 2)}. The gold and violet points give the same rotation, and every blue point has its orange partner half a diameter away.`, tx`さいころは ${fmt(turns, 2)} 回転、\(q\) は ${fmt(turns / 2, 2)} 回転しただけです。金色と紫の点は同じ回転を表し、青い点にはどれも、直径の半分だけ離れたオレンジの相手があります。`));
  }
  // fallback without 3D: the ball seen from the side with the same points
  function coverFlat(host, ctx, v) {
    const k = Math.round(v.grp), d = coverData(k, Math.round(v.ax), v.turn), Q0 = uprightQ(d.n), cam = camera(ctx.state, 0.6, 0.3);
    const f = L.fig(host, { x: [-1.2, 1.2], y: [-1.2, 1.2], equal: true, axes: false, maxH: 440 });
    orbit(f, ctx); sphere(f, cam, 1);
    curve3(f, cam, L.seq(97, (i) => [0.5 * Math.cos(L.TAU * i / 96), 0.5 * Math.sin(L.TAU * i / 96), 0]), { c: 'muted', w: 1.2 }, { c: 'muted', w: 0.8, op: 0.5 });
    binaryGroup(k).filter((q) => q[0] > -0.999).map((q) => [rotate(Q0, ballPt(q)), q[0]]).sort((a, b) => cam.depth(a[0]) - cam.depth(b[0])).forEach(([p, w]) => { const c = cam.P(p); f.dot(c[0], c[1], { c: w > 1e-6 ? 'c1' : w < -1e-6 ? 'c2' : 'muted', r: 4 + 1.5 * cam.depth(p), op: 0.55 + 0.4 * cam.depth(p), layer: 'main' }); });
    const r = signedR(v.turn), a = cam.P([0, 0, r]), b = cam.P([0, 0, r > 0 ? r - 1 : r + 1]);
    f.line([cam.P([0, 0, -1]), cam.P([0, 0, 1])], { c: 'muted', w: 1.2, dash: '4 4' }); f.line([a, b], { c: 'hl', w: 2.4 });
    f.dot(b[0], b[1], { c: 'c4', r: 8, layer: 'over' }); f.dot(a[0], a[1], { c: 'hl', r: 9, layer: 'over' });
    f.text(a[0], a[1], tx`\(q\)`, { dx: 14, dy: -8, anchor: 'start' }); f.text(b[0], b[1], tx`\(-q\)`, { dx: 14, dy: -8, anchor: 'start' });
  }
  D['quat-double-cover'] = {
    three: true,
    render(ctx, v) {
      const tall = (ctx.host.clientWidth || 900) < 560;
      const st = frame3(ctx, T(tx`Left: all unit quaternions, \(S^3\) flattened into a ball. The center is \(1\), the whole outer surface is the one point \(-1\), and half turns lie on the middle sphere. Right: the die turned by the gold \(q\). Drag \(q\) along its diameter.`, tx`左：単位四元数の全体 \(S^3\) を球に平らにしたものです。中心が \(1\)、外側の表面全体が1点 \(-1\) で、半回転は中間の球面上にあります。右：金色の \(q\) が回すさいころです。\(q\) を直径に沿ってドラッグしてください。`), true);
      if (tall) L.setText(st.cap1, T(tx`Top: all unit quaternions, \(S^3\) flattened into a ball. The center is \(1\), the whole outer surface is the one point \(-1\), and half turns lie on the middle sphere. Bottom: the die turned by the gold \(q\). Drag \(q\) along its diameter.`, tx`上：単位四元数の全体 \(S^3\) を球に平らにしたものです。中心が \(1\)、外側の表面全体が1点 \(-1\) で、半回転は中間の球面上にあります。下：金色の \(q\) が回すさいころです。\(q\) を直径に沿ってドラッグしてください。`));
      const DUR = 12;
      if (!st.anim) st.anim = L.animator(st.bar, (dt, t) => {
        const s = Math.min(720, Math.round(720 * t / DUR));
        if (dt > 0) { st.last = s; ctx.set('turn', s, true); st.draw?.({ ...st.v, turn: s }); }
        if (t >= DUR) return false;
      }, { autoplay: false, once: true, duration: DUR, initialT: DUR, playLabel: T('Turn the die twice', 'さいころを2回転させる') });
      else if (v.turn !== st.last) { st.anim.pause(); st.anim.t = v.turn / 720 * DUR; }     // the reader moved it: carry on from there
      st.v = v;
      L.view3d(ctx, v, {
        host: st.v3, aspect: tall ? 1.5 : 0.62, maxH: tall ? 620 : 470, camera: tall ? [0.6, -10.6, 3.0] : [0.35, -6.6, 1.9], target: tall ? [0, 0, -0.1] : [0, 0, -0.08], fov: 34,
        init(S) {
          st.flat = false; st.S = S; S.studio?.setAO?.(false);       // plain ivory faces: ambient occlusion would only grain them
          const THREE = S.THREE; st.cB = tall ? [0, 0, 1.42] : [-1.3, 0, 0.12]; st.cD = tall ? [0, 0, -1.62] : [1.72, 0, 0.02];
          const on = (p) => add3(st.cB, scale3(p, BALL)); st.on = on;
          // the ball of unit quaternions: glass outside, the sphere of half turns drawn by opaque wires
          const shell = S.surface((u, w) => on([Math.cos(u) * Math.cos(w), Math.sin(u) * Math.cos(w), Math.sin(w)]), { u: [0, L.TAU], v: [-PI / 2, PI / 2], nu: 120, nv: 60, c: S.dark ? 'muted' : '#ffffff', opacity: S.dark ? 0.12 : 0.14, rough: 0.05, coat: 0.6, glass: true, thickness: 0.04, ior: 1.12, wire: true, wireEvery: 20, wireEveryV: 15, wireOpacity: S.dark ? 0.24 : 0.32, wireWidth: 1.2 });
          softGlass(S, shell);
          const wire = (fn) => { const t = S.tube(L.seq(97, (i) => on(scale3(fn(L.TAU * i / 96), 0.5))), { c: 'muted', r: 0.0055, closed: true, radial: 6 }); t.castShadow = false; };
          wire((a) => [Math.cos(a), Math.sin(a), 0]); wire((a) => [Math.cos(a), 0, Math.sin(a)]); wire((a) => [0, Math.cos(a), Math.sin(a)]);
          st.pts = S.points([[0, 0, 0]], { max: 130, r: 0.04, c: 0xffffff }); st.pts.castShadow = false;
          const diam = S.tube([on([0, 0, -1]), on([0, 0, 1])], { c: 'muted', r: 0.008 }); diam.castShadow = false;
          st.one = S.sphere(on([0, 0, 0]), 0.05, { c: 'ink' }); st.one.castShadow = false;
          st.link = S.tube([on([0, 0, 0]), on([0, 0, 1])], { c: 'hl', r: 0.026 }); st.link.castShadow = false;
          st.mq = S.sphere(on([0, 0, 0]), 0.105, { c: 'c4' });
          st.hq = S.handle(on([0, 0, 0.3]), { c: 'hl', r: 0.11, facing: true, onDrag: (p) => {
            const z = L.clamp((p.z - st.cB[2]) / BALL, -1, 1), was = signedR(st.v.turn), up = z > 0 || (z === 0 && was >= 0), s = Math.round(360 * (up ? z : 2 + z));
            ctx.set('turn', s); return on([0, 0, signedR(s)]);
          } });
          st.lq = S.label(tx`\(q\)`, [0, 0, 0], { c: 'hl', dx: 17, dy: 9 }); st.lm = S.label(tx`\(-q\)`, [0, 0, 0], { c: 'c4', align: 'end', dx: -17, dy: 9 });
          S.label(tx`\(1\)`, on([-0.24, 0, 0.13]), { to: on([0, 0, 0]), align: 'end' });
          S.label(tx`\(-1\)`, on([-0.92, 0, 0.86]), { to: on([-0.5, -0.5, 0.707]), align: 'end' });
          S.label(T('half turns', '半回転'), on([-0.9, 0, -0.86]), { small: true, to: on([-0.36, 0, -0.347]), align: 'middle' });
          // the die on a steel spindle, standing on a turned base
          st.dies = []; st.rad = [1.06, 0.98, 0.98];
          st.rod = new THREE.Group(); S.add(st.rod); st.steel = S.mat('#c9ced5', { metal: 0.95, rough: 0.22, coat: 0.3 }); st.wood = S.mat('#6b4a33', { metal: 0, rough: 0.5, coat: 0.45 });
          st.arc = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'c3', r: 0.022 }); st.tip = S.sphere([0, 0, 0], 0.05, { c: 'c3' });
          st.key = '';
        },
        update(S, vv) {
          st.v = vv;
          st.draw = (w) => {
            const THREE = S.THREE, k = Math.round(w.grp), ax = Math.round(w.ax), d = coverData(k, ax, w.turn), Q0 = uprightQ(d.n), key = `${k},${ax}`;
            if (st.key !== key) {
              st.key = key;
              st.dies.forEach((g) => { if (g) g.visible = false; });
              if (!st.dies[k]) { st.dies[k] = buildDie(S, k, st.rad[k]); st.dies[k].position.set(...st.cD); S.add(st.dies[k]); }
              st.dies[k].visible = true;
              const zt = exitZ(k, d.n, st.rad[k]), zb = -exitZ(k, scale3(d.n, -1), st.rad[k]); st.zt = zt;
              // spindle in two pieces outside the die, collars where it enters, and the base
              st.rod.clear(); st.rod.position.set(...st.cD);
              const add = (geo, m) => { const q = new THREE.Mesh(geo, m); q.castShadow = q.receiveShadow = true; st.rod.add(q); };
              add(cylGeo(S, 0.026, zt - 0.02, zt + 0.6), st.steel); add(cylGeo(S, 0.065, zt, zt + 0.035), st.steel);
              const zf = -1.4; add(cylGeo(S, 0.026, zf + 0.1, zb + 0.02), st.steel); add(cylGeo(S, 0.065, zb - 0.035, zb), st.steel);
              add(revolve(S, [[0, zf - 0.02], [0.46, zf - 0.02], [0.48, zf], [0.48, zf + 0.03], [0.44, zf + 0.055], [0.14, zf + 0.075], [0.08, zf + 0.13], [0.026, zf + 0.13]]), st.wood);
              const G = binaryGroup(k).filter((q) => q[0] > -0.999 && q[0] < 0.999), cw = (q) => S.colour(q[0] > 1e-6 ? 'c1' : q[0] < -1e-6 ? 'c2' : 'muted');
              st.pts.update(G.map((q) => st.on(rotate(Q0, ballPt(q)))), G.map(cw), G.map(() => (k === 2 ? 0.038 : 0.05)));
            }
            // the die: first stood upright, then turned by s about the vertical
            st.dies[k].quaternion.copy(toTHREE(S, qmul(fromAxisAngle([0, 0, 1], w.turn * DEG), Q0)));
            const r = signedR(w.turn), rm = r > 0 ? r - 1 : r + 1, a = st.on([0, 0, r]), b = st.on([0, 0, rm]);
            st.hq.at(a); st.mq.at(b); st.link.update([a, b]);
            st.lq.set(a); st.lm.set(b);
            // the angle turned so far, a coil of up to two turns round the spindle above the die
            const n = Math.max(3, Math.ceil(w.turn / 5)), coil = (s) => { const t = s * DEG - PI / 2; return add3(st.cD, [0.36 * Math.cos(t), 0.36 * Math.sin(t), st.zt + 0.2 + 0.13 * s / 360]); };
            st.arc.visible = st.tip.visible = w.turn > 1; if (w.turn > 1) { st.arc.update(L.seq(n + 1, (i) => coil(w.turn * i / n))); st.tip.at(coil(w.turn)); }
            S.invalidate();
            coverSide(ctx, w, st);
          };
          st.draw(vv);
        },
        fallback(c, vv) {
          st.flat = true; st.v3.replaceChildren();
          L.setText(st.cap1, T(tx`All unit quaternions, \(S^3\) flattened into a ball: the center is \(1\), the whole outer circle is the one point \(-1\), half turns lie on the middle sphere. Blue and orange points are the quaternions of the symmetries of the ${SOLID_NAME[Math.round(vv.grp)][0]}.`, tx`単位四元数の全体 \(S^3\) を球に平らにしたものです。中心が \(1\)、外側の円全体が1点 \(-1\)、半回転は中間の球面上にあります。青とオレンジの点は${SOLID_NAME[Math.round(vv.grp)][1]}の対称性の四元数です。`));
          st.v = vv; st.draw = (w) => { st.v3.replaceChildren(); coverFlat(st.v3, c, w); coverSide(c, w, st); }; st.draw(vv);
        },
      });
      if (!st.__v3 && !st.flat) coverSide(ctx, v, st);
    },
  };

  /* ---------- 6. composing rotations on a spherical triangle ---------- */
  const arcAbout = (n, p, th, k = 60) => L.seq(k + 1, (i) => rodrigues(n, th * i / k, p));     // the path of p while it turns by th about n
  const gcArc = (p, q, k = 48) => { const w = Math.acos(clamp(dot(p, q), -1, 1)); if (w < 1e-6 || w > PI - 1e-6) return [p, q]; return L.seq(k + 1, (i) => { const t = i / k; return add3(scale3(p, Math.sin((1 - t) * w) / Math.sin(w)), scale3(q, Math.sin(t * w) / Math.sin(w))); }); };
  const X_START = sph(8, 48);
  function composeData(v, st) {
    const c = compose(v.t1, v.t2, v.sep, Math.round(v.ord)), X = st.X || X_START, ord = Math.round(v.ord);
    const first = ord ? [c.B, 2 * c.beta, 'c3'] : [c.A, 2 * c.alpha, 'c1'], second = ord ? [c.A, 2 * c.alpha, 'c1'] : [c.B, 2 * c.beta, 'c3'];
    const p1 = arcAbout(first[0], X, first[1]), X1 = p1[p1.length - 1], p2 = arcAbout(second[0], X1, second[1]), X2 = p2[p2.length - 1], p3 = arcAbout(c.C, X, 2 * c.gamma, 90);
    // tangent arcs that mark the angle of the triangle at each corner
    const mark = (P, Q, R, r = 0.2) => { const t1 = sub3(Q, scale3(P, dot(Q, P))), t2 = sub3(R, scale3(P, dot(R, P))); if (norm3(t1) < 1e-6 || norm3(t2) < 1e-6) return null; const a = unit3(t1), b = unit3(t2), w = Math.acos(clamp(dot(a, b), -1, 1)); if (w < 0.02) return null; return L.seq(33, (i) => { const s = w * i / 32, d = w > PI - 1e-4 ? add3(scale3(a, Math.cos(s)), scale3(cross(P, a), Math.sin(s))) : add3(scale3(a, Math.sin(w - s) / Math.sin(w)), scale3(b, Math.sin(s) / Math.sin(w))); return add3(scale3(P, Math.cos(r)), scale3(unit3(d), Math.sin(r))); }); };
    const area = c.alpha + c.beta - c.gamma;
    return { ...c, ord, X, X1, X2, X3: p3[p3.length - 1], p1, p2, p3, c1: first[2], c2: second[2], mA: mark(c.A, c.B, c.C), mB: mark(c.B, c.A, c.C), mC: mark(c.C, c.A, c.B), area };
  }
  const gammaOf = (t1, t2, sep) => 2 * compose(t1, t2, sep).gamma / DEG;
  function composeSide(ctx, v, d, st) {
    st.c2.replaceChildren(); st.leg.replaceChildren();
    const sum = v.t1 + v.t2, g = L.fig(st.c2, { x: [0, 180], y: [0, 380], aspect: 0.86, maxH: 400, xlabel: T(tx`angle between \(A\) and \(B\) (degrees)`, tx`\(A\) と \(B\) のなす角（度）`), ticksX: [[0, '0'], [45, '45'], [90, '90'], [135, '135'], [180, '180']], ticksY: [[0, '0'], [90, '90'], [180, '180'], [270, '270'], [360, '360']] });
    const y = gammaOf(v.t1, v.t2, v.sep);
    g.line([[0, sum], [180, sum]], { c: 'muted', w: 1.6, dash: '6 4' });
    g.text(178, sum, tx`\(2\alpha+2\beta\)`, { small: true, anchor: 'end', dy: -8, c: 'muted' });
    g.line(L.sample(0.01, 179.99, 200, (x) => gammaOf(v.t1, v.t2, x)), { c: 'hl', w: 3.2 });
    if (sum - y > 14) { g.seg([v.sep, y], [v.sep, sum], { c: 'c4', w: 2.4 }); g.text(v.sep, (y + sum) / 2, T(tx`\(2\times\) area`, tx`面積の \(2\) 倍`), { small: true, c: 'c4', dx: v.sep > 118 ? -10 : 10, dy: 4, anchor: v.sep > 118 ? 'end' : 'start' }); }
    g.handle(v.sep, y, { c: 'c3', axis: 'x', label: T('Angle between the axes', '軸のなす角'), bounds: [5, 175, 0, 380], onDrag: (x) => ctx.set('sep', Math.round(x)) });
    under(st.c2, T(tx`The composite angle \(2\gamma\) against the angle between the axes. It falls short of \(2\alpha+2\beta\) by twice the area of the triangle. Drag the point.`, tx`合成の角度 \(2\gamma\) を軸のなす角に対して描いたものです。\(2\alpha+2\beta\) より、三角形の面積の2倍だけ小さくなります。点をドラッグしてください。`));
    L.legend(st.leg, [{ c: 'c1', label: T(tx`axis \(A\), turn \(2\alpha\)`, tx`軸 \(A\)、回転 \(2\alpha\)`) }, { c: 'c3', label: T(tx`axis \(B\), turn \(2\beta\)`, tx`軸 \(B\)、回転 \(2\beta\)`) }, { c: 'hl', label: T(tx`axis \(C\), the single turn \(2\gamma\)`, tx`軸 \(C\)、1回の回転 \(2\gamma\)`) }, { c: 'c4', label: T(tx`\(2\alpha+2\beta-2\gamma=2\times\) area`, tx`\(2\alpha+2\beta-2\gamma=\) 面積の \(2\) 倍`) }]);
    const deg = (x) => `${fmt(x / DEG, 1)}°`, coord = (p) => `(${p.map((x) => fmt(Math.abs(x) < 5e-4 ? 0 : x, 3)).join(', ')})`, miss = norm3(sub3(d.X2, d.X3));
    ctx.readout([{ k: d.ord ? tx`\(q_Aq_B\)` : tx`\(q_Bq_A\)`, v: qstr(d.q), tone: 'key' }, { k: T(tx`composite angle \(2\gamma\)`, tx`合成の角度 \(2\gamma\)`), v: deg(2 * d.gamma), tone: 'key' }, { k: T(tx`axis \(C\)`, tx`軸 \(C\)`), v: d.trivial ? T('none', 'なし') : coord(d.C) }, { k: T('triangle angles', '三角形の角'), v: `${deg(d.alpha)}, ${deg(d.beta)}, ${deg(PI - d.gamma)}` }, { k: T('triangle area (steradians)', '三角形の面積（ステラジアン）'), v: fmt(d.area, 3) }, { k: T('two turns against one', '2回と1回の差'), v: fmt(miss < 1e-9 ? 0 : miss, 3), tone: 'good' }],
      d.trivial ? T('The two turns cancel: the composite is the identity.', '2つの回転は打ち消し合い、合成は恒等変換です。')
        : v.t1 === 0 || v.t2 === 0 ? T('One of the turns is trivial, so the composite is simply the other one and the triangle collapses.', '一方の回転が自明なので、合成はもう一方の回転そのもので、三角形はつぶれます。')
          : d.ord ? T(tx`With \(B\) first, \(C\) moves to its mirror image across the great circle through \(A\) and \(B\). The angle \(2\gamma\) is unchanged; only the axis differs.`, tx`\(B\) を先にすると、\(C\) は \(A\) と \(B\) を通る大円に関する鏡像に移ります。角度 \(2\gamma\) は変わらず、軸だけが異なります。`)
            : T(tx`The test point goes round \(A\), then round \(B\), and lands exactly where one turn about \(C\) puts it. Each corner angle of the triangle is a half-angle: \(\alpha\) at \(A\), \(\beta\) at \(B\), and \(180^\circ-\gamma\) at \(C\).`, tx`試験点は \(A\) のまわり、次に \(B\) のまわりを回り、\(C\) のまわりの1回の回転で着く場所にちょうど着きます。三角形の各頂点の角は半角です。\(A\) で \(\alpha\)、\(B\) で \(\beta\)、\(C\) で \(180^\circ-\gamma\) です。`));
  }
  function composeFlat(host, ctx, d) {
    const cam = camera(ctx.state, -0.75, 0.42), f = L.fig(host, { x: [-1.35, 1.35], y: [-1.3, 1.3], equal: true, axes: false, maxH: 440 });
    orbit(f, ctx); sphere(f, cam, 1);
    const cv = (pts, c, w, dash) => pts && curve3(f, cam, pts, { c, w, dash }, { c, w: w * 0.7, op: 0.4, dash: dash || '3 3' });
    [[d.A, 'c1', tx`\(A\)`], [d.B, 'c3', tx`\(B\)`], [d.C, 'hl', tx`\(C\)`]].forEach(([p, c, s]) => { cv([[0, 0, 0], scale3(p, 1.18)], c, 2.4); const q = cam.P(scale3(p, 1.26)); f.text(q[0], q[1], s, { c, dy: 5 }); });
    [[d.A, d.B], [d.B, d.C], [d.C, d.A]].forEach(([p, q]) => cv(gcArc(p, q), 'ink', 2.6));
    cv(d.mA, 'c1', 3.2); cv(d.mB, 'c3', 3.2); cv(d.mC, 'hl', 3.2);
    cv(d.p1, d.c1, 2.2); cv(d.p2, d.c2, 2.2); cv(d.p3, 'hl', 2.8, '6 4');
    [[d.X, 'ink', 6], [d.X1, 'muted', 4.5], [d.X2, 'hl', 7]].forEach(([p, c, r]) => { const q = cam.P(p); f.dot(q[0], q[1], { c, r, op: cam.depth(p) >= 0 ? 1 : 0.5 }); });
  }
  D['quat-composition'] = {
    three: true,
    render(ctx, v) {
      const st = frame3(ctx, T(tx`The ${inkName(0)} point \(X\) turns by \(2\alpha\) about \(A\) and by \(2\beta\) about \(B\) (thin paths); the gold path is the single turn about \(C\). The corners of the triangle carry the half-angles. Drag \(B\) along the equator, and \(X\) anywhere.`, tx`${inkName(1)}い点 \(X\) は \(A\) のまわりに \(2\alpha\)、\(B\) のまわりに \(2\beta\) 回ります（細い経路）。金色の経路は \(C\) のまわりの1回の回転です。三角形の頂点の角が半角です。\(B\) は赤道に沿って、\(X\) は自由にドラッグできます。`), true);
      const d = composeData(v, st);
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.86, maxH: 490, camera: [2.35, -3.0, 1.95], target: [0, 0, 0.03], fov: 34, shadows: false,
        init(S) {
          st.flat = false;
          const shell = unitSphere(S); shell.castShadow = false;
          const quiet = (m) => { m.castShadow = false; return m; }, none = [[0, 0, 0], [0, 0, 0.01]];
          st.core = quiet(S.sphere([0, 0, 0], 0.035, { c: 'ink' }));
          st.eq = quiet(S.tube(L.seq(97, (i) => [0.999 * Math.cos(L.TAU * i / 96), 0.999 * Math.sin(L.TAU * i / 96), 0]), { c: 'muted', r: 0.0045, closed: true, radial: 6 }));
          st.rods = ['c1', 'c3', 'hl'].map((c) => S.tube(none, { c, r: 0.017, metal: 0.35 }));
          st.patch = quiet(S.surface(() => [0, 0, 0], { u: [0, 1], v: [0, 1], nu: 36, nv: 36, c: 'hl', opacity: S.dark ? 0.2 : 0.26, rough: 0.5, coat: 0.2 }));
          st.sides = [0, 1, 2].map(() => quiet(S.tube(none, { c: 'ink', r: 0.011 })));
          st.marks = ['c1', 'c3', 'hl'].map((c) => quiet(S.tube(none, { c, r: 0.016 })));
          st.paths = [['c1', 0.011], ['c3', 0.011], ['hl', 0.017]].map(([c, r]) => quiet(S.tube(none, { c, r })));
          st.heads = ['c1', 'c3', 'hl'].map((c, i) => S.arrow([0, 0, 0], [0, 0, 1], { c, r: i === 2 ? 0.018 : 0.013, head: 0.09, noShadow: true }));
          st.mid = quiet(S.sphere([0, 0, 1], 0.03, { c: 'muted' })); st.end = quiet(S.sphere([0, 0, 1], 0.048, { c: 'hl' }));
          st.kA = quiet(S.sphere([1, 0, 0], 0.04, { c: 'c1' })); st.kC = quiet(S.sphere([0, 0, 1], 0.04, { c: 'hl' }));
          st.hB = S.handle([0, -1, 0], { sphere: [[0, 0, 0], 1], r: 0.055, c: 'c3', onDrag: (p) => { const u = onSphere(p), a = clamp(Math.round(Math.atan2(-u[1], u[0]) / DEG), 5, 175); ctx.set('sep', a); return compose(0, 0, a).B; } });
          st.hX = S.handle(X_START, { sphere: [[0, 0, 0], 1], r: 0.05, c: 'ink', onDrag: (p) => { st.X = onSphere(p); ctx.redraw(); return st.X; } });
          st.lab = [[tx`\(A\)`, 'c1'], [tx`\(B\)`, 'c3'], [tx`\(C\)`, 'hl']].map(([s, c]) => S.label(s, [0, 0, 0], { c, align: 'middle', dy: 9 }));
          st.ang = [[tx`\(\alpha\)`, 'c1'], [tx`\(\beta\)`, 'c3'], [tx`\(180^\circ-\gamma\)`, 'hl']].map(([s, c]) => S.label(s, [0, 0, 0], { c, small: true, align: 'middle', dy: 8 }));
          st.lX = S.label(tx`\(X\)`, [0, 0, 0], { dx: 10 });
        },
        update(S, vv) {
          const e = composeData(vv, st), tri = [e.A, e.B, e.C], lift = (pts, k = 1.006) => pts.map((p) => scale3(p, k));
          tri.forEach((p, i) => { st.rods[i].update([[0, 0, 0], scale3(p, 1.2)]); st.lab[i].set(scale3(p, 1.31)); });
          st.hB.at(e.B); st.hX.at(e.X); st.kC.at(e.C); st.lX.set(scale3(e.X, 1.04));
          [[e.A, e.B], [e.B, e.C], [e.C, e.A]].forEach(([p, q], i) => st.sides[i].update(lift(gcArc(p, q))));
          const flat = e.gamma < 1e-3 || e.alpha + e.beta - e.gamma < 1e-3;
          st.patch.visible = !flat;
          if (!flat) st.patch.update((a, b) => { const m = gcArc(e.A, e.B, 1), p = unit3(add3(scale3(m[0], 1 - a), scale3(m[1], a))), q = unit3(add3(scale3(p, 1 - b), scale3(e.C, b))); return scale3(q, 1.004); });
          [e.mA, e.mB, e.mC].forEach((m, i) => { st.marks[i].visible = !!m; if (m) st.marks[i].update(lift(m, 1.01)); });
          // angle names just outside the sphere, over the middle of each mark
          [e.mA, e.mB, e.mC].forEach((m, i) => { st.ang[i].show(!!m); if (m) { const c = m[16], P = tri[i], away = add3(P, scale3(sub3(c, P), i === 2 ? 1.6 : 1.7)); st.ang[i].set(scale3(unit3(away), 1.03)); } });
          // each path ends in an arrowhead whose tip touches the ball it leads to
          const set = (i, pts0, end, k) => {
            let m = pts0.length; while (m > 2 && norm3(sub3(pts0[m - 1], pts0[pts0.length - 1])) < end) m--;
            const pts = pts0.slice(0, m);
            const ok = pts.some((p) => norm3(sub3(p, pts[0])) > 0.02); st.paths[i].visible = st.heads[i].visible = ok; if (!ok) return;
            const len = pts.reduce((s, p, j) => (j ? s + norm3(sub3(p, pts[j - 1])) : 0), 0), up = lift(pts, k), n = up.length, a = up[n - 1 - Math.max(1, Math.min(n - 1, Math.round(0.23 / len * n)))];
            st.paths[i].update(up); st.heads[i].set(a, sub3(up[n - 1], a));
          };
          set(e.ord, e.p1, 0.03, 1.008); set(1 - e.ord, e.p2, 0.05, 1.008); set(2, e.p3, 0.05, 1.012);
          st.mid.at(scale3(e.X1, 1.008)); st.end.at(scale3(e.X2, 1.01));
          S.invalidate();
          composeSide(ctx, vv, e, st);
        },
        fallback(c, vv) {
          st.flat = true; st.v3.replaceChildren();
          L.setText(st.cap1, T(tx`The ${inkName(0)} point turns about \(A\) and then about \(B\); the dashed gold path is the single turn about \(C\). The corners of the triangle carry the half-angles. Drag the figure to turn the view.`, tx`${inkName(1)}い点は \(A\) のまわり、次に \(B\) のまわりに回ります。金色の破線は \(C\) のまわりの1回の回転です。三角形の頂点の角が半角です。図をドラッグすると視点が回ります。`));
          const e = composeData(vv, st); composeFlat(st.v3, c, e); composeSide(c, vv, e, st);
        },
      });
      if (!st.__v3 && !st.flat) composeSide(ctx, v, d, st);
    },
  };
})();
