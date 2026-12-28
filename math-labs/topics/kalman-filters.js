/* Kalman filters: two blurred position fixes combined, a drone followed through noisy fixes and a gap, and the steady gain.
 * Lengths in meters, times in seconds. Notation follows Welch and Bishop, An Introduction to the Kalman Filter. */
(() => {
  'use strict';
  const L = window.Lab, { clamp, T } = L, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, rad = (d) => (d * PI) / 180, deg = (x) => (x * 180) / PI;
  const nt = (x, d = 2) => (Number.isFinite(x) ? Number(x.toFixed(d)).toFixed(d) : '\\infty');
  const add = (a, b) => a.map((x, i) => x + b[i]), sub = (a, b) => a.map((x, i) => x - b[i]), mul = (a, k) => a.map((x) => x * k), dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);

  /* ================= models ================= */
  const mm = (A, B) => A.map((r) => B[0].map((_, j) => r.reduce((s, x, k) => s + x * B[k][j], 0)));
  const mv = (A, x) => A.map((r) => dot(r, x)), tr = (A) => A[0].map((_, j) => A.map((r) => r[j])), madd = (A, B) => A.map((r, i) => add(r, B[i]));
  function inv(A) {                                                    // Gauss-Jordan with pivoting
    const n = A.length, M = A.map((r, i) => [...r, ...r.map((_, j) => (i === j ? 1 : 0))]);
    for (let c = 0; c < n; c++) { let p = c; for (let i = c + 1; i < n; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i; [M[c], M[p]] = [M[p], M[c]]; const d = M[c][c]; for (let j = 0; j < 2 * n; j++) M[c][j] /= d; for (let i = 0; i < n; i++) if (i !== c) { const f = M[i][c]; if (f) for (let j = 0; j < 2 * n; j++) M[i][j] -= f * M[c][j]; } }
    return M.map((r) => r.slice(n));
  }
  // eigenvalues and eigenvectors of a symmetric matrix (Jacobi rotations), largest first
  function eig(S) {
    const n = S.length, A = S.map((r) => r.slice()), V = A.map((r, i) => r.map((_, j) => (i === j ? 1 : 0)));
    for (let s = 0; s < 40; s++) { let off = 0; for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) { off += A[p][q] ** 2; if (Math.abs(A[p][q]) < 1e-300) continue; const th = 0.5 * Math.atan2(2 * A[p][q], A[q][q] - A[p][p]), c = Math.cos(th), t = Math.sin(th); for (let k = 0; k < n; k++) { const a = A[k][p], b = A[k][q]; A[k][p] = c * a - t * b; A[k][q] = t * a + c * b; } for (let k = 0; k < n; k++) { const a = A[p][k], b = A[q][k]; A[p][k] = c * a - t * b; A[q][k] = t * a + c * b; } for (let k = 0; k < n; k++) { const a = V[k][p], b = V[k][q]; V[k][p] = c * a - t * b; V[k][q] = t * a + c * b; } } if (off < 1e-26) break; }
    return A.map((r, i) => ({ l: r[i], v: V.map((row) => row[i]) })).sort((a, b) => b.l - a.l);
  }
  const THIN = 4;                                                       // how much sharper each instrument is in its good direction
  // a camera at -x: direction known well, distance badly. A radar whose line of sight is turned by phi: the other way round
  const camCov = (s) => [[s * s, 0, 0], [0, (s / THIN) ** 2, 0], [0, 0, (s / THIN) ** 2]];
  const radCov = (s, phi) => { const c = Math.cos(phi), d = -Math.sin(phi), R = [[c, -d, 0], [d, c, 0], [0, 0, 1]]; return mm(mm(R, [[(s / THIN) ** 2, 0, 0], [0, s * s, 0], [0, 0, s * s]]), tr(R)); };
  function fuse(P1, x1, P2, x2) { const A = inv(P1), B = inv(P2), P = inv(madd(A, B)); return { P, x: mv(P, add(mv(A, x1), mv(B, x2))) }; }
  const fuse1 = (s1, x1, s2, x2) => { const a = 1 / s1 ** 2, b = 1 / s2 ** 2; return { s: Math.sqrt(1 / (a + b)), x: (a * x1 + b * x2) / (a + b), w1: a / (a + b), w2: b / (a + b) }; };
  // one axis of the constant-velocity model: state (position, speed), random acceleration of strength q
  const predict = ([x, u], P, t, q) => ({ x: [x + u * t, u], P: [[P[0][0] + 2 * t * P[0][1] + t * t * P[1][1] + (q * t ** 3) / 3, P[0][1] + t * P[1][1] + (q * t * t) / 2], [P[0][1] + t * P[1][1] + (q * t * t) / 2, P[1][1] + q * t]] });
  const update = ([x, u], P, z, R) => { const S = P[0][0] + R, K = [P[0][0] / S, P[1][0] / S], e = z - x; return { x: [x + K[0] * e, u + K[1] * e], P: [[(1 - K[0]) * P[0][0], (1 - K[0]) * P[0][1]], [(1 - K[0]) * P[0][1], P[1][1] - K[1] * P[0][1]]], K, e, S }; };
  const steady = (Q, R) => { const Pm = 0.5 * (Q + Math.sqrt(Q * Q + 4 * Q * R)); return { Pm, K: Pm / (Pm + R), P: (Pm * R) / (Pm + R) }; };
  const fixedErr = (K, Q, R) => ((1 - K) ** 2 * Q + K * K * R) / (1 - (1 - K) ** 2);          // long-run mean square error with a constant gain
  const gains = (Q, R, P0, n) => { const out = []; let P = P0; for (let i = 0; i < n; i++) { const Pm = P + Q, K = Pm / (Pm + R); P = (1 - K) * Pm; out.push(K); } return out; };
  const rng = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const gauss = (r) => { let a = r(); while (a < 1e-12) a = r(); return Math.sqrt(-2 * Math.log(a)) * Math.cos(TAU * r()); };
  function walk(Q, R, n, seed = 7) { const r = rng(seed), x = [], z = []; let s = 0; for (let i = 0; i < n; i++) { s += Math.sqrt(Q) * gauss(r); x.push(s); z.push(s + Math.sqrt(R) * gauss(r)); } return { x, z }; }
  const follow = (z, K, x0 = 0) => { let e = x0; return z.map((v) => (e += K * (v - e))); };
  const rms = (a, b, from = 0) => Math.sqrt(a.slice(from).reduce((s, x, i) => s + (x - b[i + from]) ** 2, 0) / (a.length - from));
  // the flight: a closed loop through four waypoints, one lap in LAP seconds, a fix every second
  const LAP = 40, END = 60, GAP0 = 22, VERT = 1.6, WAY = [[-33, -13, 15], [-8, 17, 24], [29, 12, 17], [13, -17, 11]];
  function pathAt(W, t) { const n = W.length, u = ((((t / LAP) * n) % n) + n) % n, i = Math.floor(u), f = u - i, P = (k) => W[(k + n) % n], [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)]; return [0, 1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f ** 3)); }
  function flight(W, q, r, gap, seed = 11) {
    const rnd = rng(seed), R = [r * r, r * r, (VERT * r) ** 2], z0 = pathAt(W, 0), out = [];
    let X = [0, 1, 2].map((k) => ({ x: [z0[k] + Math.sqrt(R[k]) * gauss(rnd), 0], P: [[R[k], 0], [0, 25]] }));
    for (let i = 0; i <= END; i++) {
      const truth = pathAt(W, i), noise = [0, 1, 2].map((k) => Math.sqrt(R[k]) * gauss(rnd)), miss = i >= GAP0 && i < GAP0 + gap, z = miss ? null : add(truth, noise), pre = i ? X.map((a) => predict(a.x, a.P, 1, q)) : X;
      const post = miss || !i ? pre : pre.map((a, k) => update(a.x, a.P, z[k], R[k])); X = post.map((a) => ({ x: a.x, P: a.P })); out.push({ t: i, truth, z: i ? z : add(truth, sub([X[0].x[0], X[1].x[0], X[2].x[0]], truth)), miss, pre, post: X, K: miss || !i ? null : post[0].K[0], e: miss || !i ? null : post.map((a) => a.e / Math.sqrt(a.S)) });
    }
    return out;
  }
  // the filter's belief at any time: the last fix carried forward
  function belief(run, t, q) { const i = clamp(Math.floor(t + 1e-9), 0, END), f = t - i, X = run[i].post.map((a) => (f > 1e-9 ? predict(a.x, a.P, f, q) : a)); return { p: X.map((a) => a.x[0]), u: X.map((a) => a.x[1]), sd: X.map((a) => Math.sqrt(a.P[0][0])) }; }
  (window.LabModels = window.LabModels || {})['kalman-filters'] = { mm, mv, tr, inv, eig, camCov, radCov, fuse, fuse1, predict, update, steady, fixedErr, gains, rng, gauss, walk, follow, rms, pathAt, flight, belief, WAY, LAP, END, GAP0, VERT, THIN };

  /* ================= shared drawing ================= */
  const isFlat = () => /[?&]flat\b/.test(location.search);
  function frame(ctx) {
    const st = ctx.state; if (st.frame && st.frame.isConnected) return;
    st.anim?.stop(); st.anim = null; ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host);
    st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame); st.bar = L.h('div', '', st.frame);
    const row = L.h('div', 'lab-row', st.frame), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row); st.cap2 = L.h('p', 'lab-cap', c1); st.g2 = L.h('div', '', c1); st.cap3 = L.h('p', 'lab-cap', c2); st.g3 = L.h('div', '', c2);
    st.leg = L.h('div', '', st.frame);
  }
  const part = (S, g, geo, mat, p, rot) => { const m = new S.THREE.Mesh(geo, mat); if (p) m.position.set(...p); if (rot) m.rotation.set(...rot); m.castShadow = (mat.opacity ?? 1) > 0.6; m.receiveShadow = true; g.add(m); return m; };
  // a camera drone, 0.7 across the arms at size 1; x is forward, z up
  function drone(S, size) {
    const TH = S.THREE, g = new TH.Group(), shell = S.mat('#dfe3e8', { rough: 0.32, coat: 0.6 }), dark = S.mat('#2b2f36', { rough: 0.45 }), alu = S.mat('#b9bfc7', { metal: 0.9, rough: 0.3 }), lens = S.mat('#0b1220', { rough: 0.08, coat: 1 }), blade = S.mat('#20242a', { rough: 0.4 }), blur = S.mat('#8b95a3', { opacity: 0.16, rough: 0.6, coat: 0 });
    const body = part(S, g, new TH.SphereGeometry(1, 40, 24), shell, [0, 0, 0.012]); body.scale.set(0.155, 0.085, 0.045); const belly = part(S, g, new TH.BoxGeometry(0.2, 0.1, 0.045), dark, [-0.01, 0, -0.012]); void belly;
    g.props = [];
    for (const [sx, sy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const tip = [sx * 0.2, sy * 0.22, 0.02], a = Math.atan2(tip[1] - sy * 0.05, tip[0] - sx * 0.08), len = Math.hypot(tip[0] - sx * 0.08, tip[1] - sy * 0.05);
      part(S, g, new TH.CylinderGeometry(0.011, 0.016, len, 14).rotateZ(-PI / 2), dark, [(tip[0] + sx * 0.08) / 2, (tip[1] + sy * 0.05) / 2, 0.012], [0, 0, a]);
      part(S, g, new TH.CylinderGeometry(0.021, 0.021, 0.038, 24).rotateX(PI / 2), alu, [tip[0], tip[1], 0.03]); part(S, g, new TH.CylinderGeometry(0.006, 0.004, 0.09, 10).rotateX(PI / 2), dark, [tip[0], tip[1], -0.045]);
      const p = new TH.Group(); p.position.set(tip[0], tip[1], 0.055); for (const s of [-1, 1]) { const b = part(S, p, new TH.BoxGeometry(0.115, 0.017, 0.0035), blade, [s * 0.06, 0, 0], [s * 0.16, 0, 0]); void b; } part(S, p, new TH.CylinderGeometry(0.0085, 0.0085, 0.012, 14).rotateX(PI / 2), alu, [0, 0, 0.002]); p.rotation.z = 0.7 + sx * 0.5 + sy; g.add(p); g.props.push(p);
      const d = part(S, g, new TH.CircleGeometry(0.12, 40), blur, [tip[0], tip[1], 0.056]); d.castShadow = false;
    }
    part(S, g, new TH.SphereGeometry(0.03, 24, 16), dark, [0.125, 0, -0.045]); part(S, g, new TH.CylinderGeometry(0.017, 0.017, 0.02, 20).rotateZ(PI / 2), lens, [0.153, 0, -0.045]);
    g.scale.setScalar(size); S.add(g); return g;
  }
  // an error ellipsoid: principal axes from the covariance, drawn at k standard deviations
  function blob(S, c, op, wire = true) {
    const TH = S.THREE, g = new TH.Group(), m = new TH.Mesh(new TH.SphereGeometry(1, 56, 36), S.mat(c, { opacity: op, rough: 0.35, coat: 0.3 })); m.castShadow = false; g.add(m); g.skin = m;
    if (wire) { const ring = (f) => L.seq(65, (i) => f((i / 64) * TAU)); for (const f of [(a) => [Math.cos(a), Math.sin(a), 0], (a) => [Math.cos(a), 0, Math.sin(a)], (a) => [0, Math.cos(a), Math.sin(a)]]) g.add(S.polyline(ring(f), { c, opacity: 0.75, w: 1.5, add: false })); }
    g.matrixAutoUpdate = false; S.add(g);
    const M = new TH.Matrix4(), V = (a) => new TH.Vector3(...a);
    g.put = (x, P, k = 1, scale = 1) => { const e = eig(P), ax = e.map((q) => V(mul(q.v, Math.sqrt(Math.max(q.l, 1e-12)) * k * scale))); if (ax[0].clone().cross(ax[1]).dot(ax[2]) < 0) ax[2].negate(); M.makeBasis(...ax); M.setPosition(...mul(x, scale)); g.matrix.copy(M); g.matrixWorldNeedsUpdate = true; };
    return g;
  }

  /* ================= 1. two blurred answers (3D) ================= */
  const FAR = 4.7, HUB = -1.9;
  D['kf-fuse'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, s1 = clamp(v.s1, 0.2, 3), s2 = clamp(v.s2, 0.2, 3), phi = rad(clamp(v.phi, 0, 90)); frame(ctx); st.x1 ??= [1.1, -0.15, 0.1]; st.x2 ??= [-0.25, 0.5, -0.45];
      const P1 = camCov(s1), P2 = radCov(s2, phi), F = fuse(P1, st.x1, P2, st.x2), ev = eig(F.P), longest = Math.sqrt(ev[0].l), shortest = Math.sqrt(ev[2].l), one = fuse1(s1, st.x1[0], s2, st.x2[0]), phone = (ctx.host.clientWidth || 900) < 560;
      (st.capA = () => { const flat = st.flat || isFlat(); L.setText(st.cap1, flat ? T(tx`Seen from above: a drone, and where a camera (blue) and a radar (orange) say it is. Each outline is one standard deviation. Gold: the two answers combined.`, tx`真上から見た図です。ドローンと、カメラ（青）とレーダー（オレンジ）が答えた位置で、輪郭は標準偏差 1 つ分です。金色は 2 つを合わせた答えです。`)
        : T(tx`A camera (blue) knows the direction of the drone well and its distance badly, so its answer is a long, thin cloud. A radar (orange) is good at distance and poor at direction, so its cloud is a flat pancake. Gold: both together. Each surface is one standard deviation. Drag the two centers. The instruments really stand much farther away.`, tx`カメラ（青）はドローンの方向をよく捉えますが、距離は苦手なので、答えは細長い雲になります。レーダー（オレンジ）は距離が得意で方向が苦手なので、平たい円盤のような雲になります。金色は両方を合わせたものです。どの面も標準偏差 1 つ分です。2 つの中心をドラッグできます。実際の機器はもっと遠くにあります。`)); })();
      L.setText(st.cap2, T(tx`The same rule for a single number, here the position along the camera's line of sight. The sharper reading pulls harder. Drag either peak.`, tx`数が 1 つの場合の同じ規則です。ここではカメラの視線に沿った位置を考えます。鋭い方の読みが強く引き寄せます。どちらの山もドラッグできます。`));
      L.setText(st.cap3, T(tx`Longest and shortest half-axis of the gold ellipsoid as the radar moves round. Two instruments that look along the same line complement each other best. Drag the point.`, tx`レーダーの位置を回したときの、金色の楕円体の最も長い半軸と最も短い半軸です。同じ線に沿って見る 2 つの機器が、互いを最もよく補います。点をドラッグできます。`));
      { st.g2.replaceChildren(); const R = clamp(2.6 * Math.max(s1, s2) + 1.2, 3, 8), pdf = (x, m, s) => Math.exp(-0.5 * ((x - m) / s) ** 2) / (s * Math.sqrt(TAU)), top = 1.16 * Math.max(pdf(0, 0, one.s), 0.3), f = L.fig(st.g2, { x: [-R, R], y: [0, top], aspect: 0.74, maxH: 330, xlabel: T('position (m)', '位置（m）'), ylabel: T('likelihood', '確からしさ') });
        const N = 260, cur = (m, s) => L.sample(-R, R, N, (x) => pdf(x, m, s)); f.area(cur(one.x, one.s), { c: 'hl', fo: 0.2 }); f.line(cur(st.x1[0], s1), { c: 'c1', w: 2.4 }); f.line(cur(st.x2[0], s2), { c: 'c2', w: 2.4 }); f.line(cur(one.x, one.s), { c: 'hl', w: 3 });
        const B = R * 0.6; for (const [k, c, s, lab] of [['x1', 'c1', s1, T('camera reading', 'カメラの読み')], ['x2', 'c2', s2, T('radar reading', 'レーダーの読み')]]) f.handle(clamp(st[k][0], -R, R), Math.min(pdf(0, 0, s), top), { c, axis: 'x', bounds: [-Math.min(B, 2.4), Math.min(B, 2.4), 0, top], label: lab, onDrag: (x) => { st[k] = [x, st[k][1], st[k][2]]; ctx.redraw(); } }); }
      { st.g3.replaceChildren(); const curve = L.seq(46, (i) => { const e = eig(fuse(P1, [0, 0, 0], radCov(s2, rad(2 * i)), [0, 0, 0]).P); return [2 * i, Math.sqrt(e[0].l), Math.sqrt(e[2].l)]; }), top = 1.25 * Math.max(...curve.map((p) => p[1])), f = L.fig(st.g3, { x: [0, 90], y: [0, top], aspect: 0.74, maxH: 330, xlabel: T(tx`angle between the lines of sight \(\varphi\) (°)`, tx`2 つの視線のなす角 \(\varphi\)（°）`), ylabel: T('half-axis (m)', '半軸（m）') });
        f.line(curve.map((p) => [p[0], p[2]]), { c: 'c3', w: 2.2, dash: '6 4' }); f.line(curve.map((p) => [p[0], p[1]]), { c: 'hl', w: 3 }); f.dot(deg(phi), shortest, { c: 'c3', r: 5 }); f.handle(deg(phi), longest, { c: 'hl', axis: 'x', bounds: [0, 90, 0, top], label: T('angle between the lines of sight', '2 つの視線のなす角'), onDrag: (x) => ctx.set('phi', x) }); }
      const vol = (P) => eig(P).reduce((p, e) => p * Math.sqrt(e.l), 1);
      ctx.readout([
        { k: T('along the line: combined deviation', '視線に沿って合わせた標準偏差'), v: `\\(${nt(one.s, 4)}\\ \\mathrm{m}\\)`, tone: 'key' },
        { k: T('weight of the camera, of the radar', 'カメラとレーダーの重み'), v: `\\(${nt(one.w1)},\\ ${nt(one.w2)}\\)` },
        { k: T('combined ellipsoid, longest half-axis', '合わせた楕円体の最も長い半軸'), v: `\\(${nt(longest, 3)}\\ \\mathrm{m}\\)`, tone: 'good' },
        { k: T('shortest half-axis', '最も短い半軸'), v: `\\(${nt(shortest, 3)}\\ \\mathrm{m}\\)` },
        { k: T('volume against the smaller cloud', '小さい方の雲に対する体積の比'), v: `\\(${nt(100 * vol(F.P) / Math.min(vol(P1), vol(P2)), 1)}\\%\\)` },
      ], deg(phi) > 80 ? T('The radar now sees the drone from the side: its own weak direction lies along the camera’s weak direction, and the doubt that both share stays.', 'レーダーはドローンを横から見ています。レーダーの苦手な方向がカメラの苦手な方向と重なり、共通する不確かさが残ります。') : deg(phi) < 10 ? T('Both look along the same line. Each is sharp exactly where the other is blurred, and the combined cloud is small in every direction.', '2 つは同じ線に沿って見ています。一方がぼやける向きで他方が鋭いので、合わせた雲はどの向きにも小さくなります。') : T('The combined cloud is smaller than either of the others in every direction: adding information never makes a good filter less sure.', '合わせた雲は、どの向きにもほかの 2 つより小さくなります。情報を加えて、フィルターの確かさが下がることはありません。'));
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('camera', 'カメラ'), kind: 'fill' }, { c: 'c2', label: T('radar', 'レーダー'), kind: 'fill' }, { c: 'hl', label: T('both together', '両方を合わせた答え'), kind: 'fill' }]);
      st.pp = { P1, P2, F, phi };
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.92 : 0.56, maxH: 520, camera: phone ? [3.4, -8.9, 5.3] : [2.6, -6.6, 3.9], target: phone ? [-0.9, 0.5, 0] : [-0.75, 0.5, -0.12], fov: 33,
        label: T('3D scene: a drone, a camera and a radar on tripods, and the three error ellipsoids. Drag to rotate; drag a center to move that reading.', 'ドローン、三脚に載ったカメラとレーダー、3 つの誤差楕円体の 3D 図。ドラッグで回転、中心をドラッグすると読みが動きます。'),
        init(S) {
          st.flat = false; const TH = S.THREE; S._floorZ = HUB; st.dr = drone(S, 1.25);
          const dark = S.mat('#2a2e35', { rough: 0.45 }), alu = S.mat('#c3c8cf', { metal: 0.9, rough: 0.28 }), glass = S.mat('#0a1424', { rough: 0.06, coat: 1 }), white = S.mat('#eceef0', { rough: 0.4 }), blue = S.mat('c1', { rough: 0.4 }), orange = S.mat('c2', { rough: 0.4 });
          const tripod = (g) => { part(S, g, new TH.CylinderGeometry(0.05, 0.05, 0.16, 20).rotateX(PI / 2), dark, [0, 0, -0.27]); for (let k = 0; k < 3; k++) { const a = (k * TAU) / 3 + 0.5, A = new TH.Vector3(0.03 * Math.cos(a), 0.03 * Math.sin(a), -0.3), B = new TH.Vector3(0.62 * Math.cos(a), 0.62 * Math.sin(a), HUB), d = B.clone().sub(A), m = part(S, g, new TH.CylinderGeometry(0.018, 0.026, d.length(), 12), alu); m.position.copy(A).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new TH.Vector3(0, 1, 0), d.normalize()); } };
          const cam = new TH.Group(); part(S, cam, new TH.BoxGeometry(0.44, 0.3, 0.32), dark); part(S, cam, new TH.BoxGeometry(0.16, 0.14, 0.09), dark, [-0.02, 0, 0.2]); part(S, cam, new TH.CylinderGeometry(0.115, 0.13, 0.42, 32).rotateZ(PI / 2), dark, [0.4, 0, 0]); part(S, cam, new TH.TorusGeometry(0.122, 0.014, 12, 40).rotateY(PI / 2), blue, [0.5, 0, 0]); part(S, cam, new TH.CylinderGeometry(0.1, 0.1, 0.02, 32).rotateZ(PI / 2), glass, [0.61, 0, 0]); tripod(cam); cam.position.set(-FAR, 0, 0); S.add(cam);
          const rd = (st.rd = new TH.Group()); part(S, rd, new TH.BoxGeometry(0.12, 0.74, 0.74), white); part(S, rd, new TH.BoxGeometry(0.02, 0.78, 0.78), orange, [-0.065, 0, 0]); for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) part(S, rd, new TH.BoxGeometry(0.012, 0.075, 0.075), alu, [0.064, -0.275 + 0.11 * i, -0.275 + 0.11 * j]).castShadow = false; part(S, rd, new TH.BoxGeometry(0.2, 0.18, 0.2), dark, [-0.14, 0, -0.1]); tripod(rd); S.add(rd);
          st.los = S.lines([], { c: 'muted', opacity: 0.75, w: 1.4 }); st.b1 = blob(S, 'c1', S.dark ? 0.2 : 0.2); st.b2 = blob(S, 'c2', S.dark ? 0.2 : 0.2); st.bf = blob(S, 'hl', S.dark ? 0.5 : 0.46); st.b1.children[0].renderOrder = 2; st.b2.children[0].renderOrder = 3; st.bf.children[0].renderOrder = 4;
          const B = [-2.4, 2.4, -2.4, 2.4, -1.4, 1.6], hd = (k, c) => S.handle(st[k], { c, r: 0.085, facing: true, bounds: B, onDrag: (q) => { st[k] = [q.x, q.y, q.z]; ctx.redraw(); return st[k]; } }); st.h1 = hd('x1', 'c1'); st.h2 = hd('x2', 'c2');
          st.lc = S.label(T('camera', 'カメラ'), [-FAR, 0, 0.36], { small: true, align: 'middle' }); st.lr = S.label(T('radar', 'レーダー'), [0, 0, 0], { small: true, align: 'middle' }); st.lf = S.label(T('combined', '合わせた答え'), [0, 0, 0], { small: true, c: 'hl' });
        },
        update(S) {
          const c = st.pp, dir = [Math.cos(c.phi), -Math.sin(c.phi), 0], base = mul(dir, -FAR); st.b1.put(st.x1, c.P1); st.b2.put(st.x2, c.P2); st.bf.put(c.F.x, c.F.P); st.h1.at(st.x1); st.h2.at(st.x2);
          st.rd.position.set(...base); st.rd.rotation.z = Math.atan2(dir[1], dir[0]); if (c.phi < rad(16)) { st.rd.position.y += 1.1 * (1 - c.phi / rad(16)); }
          const rp = [st.rd.position.x, st.rd.position.y, 0], seg = []; for (const p of [[-FAR + 0.65, 0, 0], rp]) for (let i = 0; i < 16; i++) seg.push([mul(p, 1 - i / 16), mul(p, 1 - (i + 0.55) / 16)]); st.los.update(seg);
          st.lr.set([rp[0], rp[1], 0.52]); const e = eig(c.F.P); st.lf.set(add(c.F.x, [0.25, 0, 0.35 + Math.sqrt(e[0].l) * 0.6])).point(c.F.x); S.invalidate();
        },
        fallback() {
          st.flat = true; st.capA(); st.v3.replaceChildren(); const c = st.pp, f = L.fig(st.v3, { x: [-5.2, 4], y: [-2.6, 3.4], equal: true, maxH: 400, xlabel: T('meters', 'メートル') }), oval = (x, P, col, fo) => { const Q = [[P[0][0], P[0][1]], [P[1][0], P[1][1]]], e = eig(Q); f.poly(L.seq(72, (i) => { const a = (i / 72) * TAU, u = Math.sqrt(e[0].l) * Math.cos(a), w = Math.sqrt(e[1].l) * Math.sin(a); return [x[0] + u * e[0].v[0] + w * e[1].v[0], x[1] + u * e[0].v[1] + w * e[1].v[1]]; }), { c: col, fo, w: 2 }); };
          f.seg([-5, 0], [0, 0], { c: 'muted', w: 1.2, dash: '5 5' }); const b = [-4.4 * Math.cos(c.phi), 4.4 * Math.sin(c.phi)]; f.seg(b, [0, 0], { c: 'muted', w: 1.2, dash: '5 5' }); oval(st.x1, c.P1, 'c1', 0.14); oval(st.x2, c.P2, 'c2', 0.14); oval(c.F.x, c.F.P, 'hl', 0.4);
          for (const [x, y] of [[0.2, 0.22], [0.2, -0.22], [-0.2, 0.22], [-0.2, -0.22]]) { f.seg([0, 0], [x, y], { c: 'ink', w: 2.4 }); f.circle(x, y, 0.12, { c: 'ink', w: 1.4 }); }
          f.text(-4.6, 0, T('camera', 'カメラ'), { small: true, dy: -8 }); f.text(b[0], b[1], T('radar', 'レーダー'), { small: true, dy: -8 });
          for (const [k, col] of [['x1', 'c1'], ['x2', 'c2']]) f.handle(st[k][0], st[k][1], { c: col, bounds: [-2.4, 2.4, -2.4, 2.4], label: k === 'x1' ? T('camera reading', 'カメラの読み') : T('radar reading', 'レーダーの読み'), onDrag: (x, y) => { st[k] = [x, y, st[k][2]]; ctx.redraw(); } });
        },
      });
    },
  };

  /* ================= 2. predict, look, correct (3D) ================= */
  const U = 0.1;                                                        // scene units per meter
  D['kf-track'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, q = 10 ** clamp(v.q, -2, 1.5), r = 10 ** clamp(v.r, -0.3, 1), gap = Math.round(clamp(v.gap, 0, 12)); frame(ctx); st.W ??= WAY.map((p) => p.slice());
      const phone = (ctx.host.clientWidth || 900) < 560, key = [v.q, v.r, gap, JSON.stringify(st.W)].join('|'); if (st.gapWas !== gap) { st.t = gap ? GAP0 + 0.62 * gap : 30; st.gapWas = gap; }
      if (st.key !== key) { st.key = key; st.run = flight(st.W, q, r, gap); } const run = st.run; st.q = q; st.gap = gap;
      (st.capA = () => { const flat = st.flat || isFlat(); L.setText(st.cap1, flat ? T(tx`The flight from above. Orange dots: one noisy fix a second. Gold: where the filter believes the drone is, with an outline of two standard deviations.`, tx`飛行を真上から見た図です。オレンジの点は 1 秒に 1 回の、誤差のある測位です。金色はフィルターが考えるドローンの位置で、輪郭は標準偏差 2 つ分です。`)
        : T(tx`A drone flies the blue path. Once a second a noisy fix (orange) says where it is. Gold: what the filter believes, a cloud of two standard deviations. Without fixes it can only predict, and the cloud swells. Drag the two blue knobs to bend the path. The drone is drawn 9 times larger than life.`, tx`ドローンが青い経路を飛びます。1 秒に 1 回、誤差のある測位（オレンジ）が届きます。金色はフィルターの考えで、標準偏差 2 つ分の雲です。測位がなければ予測しかできず、雲はふくらみます。青いつまみ 2 つで経路を曲げられます。ドローンは実物の 9 倍の大きさで描いています。`)); })();
      L.setText(st.cap2, T(tx`Distance from the true position: the raw fixes (orange) and the filter (gold). The shaded band is the error the filter expects of itself.`, tx`本当の位置からのずれです。測位そのもの（オレンジ）とフィルター（金色）で、色のついた帯は、フィルターが自分で見積もる誤差です。`));
      L.setText(st.cap3, T(tx`How unsure the filter is of the horizontal position. It climbs with every prediction and drops with every fix. Drag the point through time.`, tx`水平位置について、フィルターがどれだけ不確かかを示します。予測のたびに上がり、測位のたびに下がります。点をドラッグすると時刻が変わります。`));
      const pts = []; for (let i = 0; i < END; i++) for (let j = 0; j <= 4; j++) { const b = belief(run, i + Math.min(j / 4, 0.9999), q); pts.push([i + j / 4, b]); }
      const errF = run.map((s) => (s.z ? Math.hypot(...sub(s.z, s.truth)) : null)), err = pts.map(([t, b]) => [t, Math.hypot(...sub(b.p, pathAt(st.W, t)))]), top = 1.08 * Math.max(...errF.map((x) => x || 0), ...err.map((p) => p[1]));
      { st.g2.replaceChildren(); const f = (st.f2 = L.fig(st.g2, { x: [0, END], y: [0, top], aspect: 0.7, maxH: 310, xlabel: T('time (s)', '時刻（秒）'), ylabel: T('error (m)', 'ずれ（m）') })); if (gap) f.rect(GAP0 - 1, 0, gap + 1, top, { c: 'muted', fo: 0.1, nostroke: true, layer: 'under' });
        f.area(pts.map(([t, b]) => [t, Math.min(top, Math.hypot(...b.sd))]), { c: 'hl', fo: 0.18 }); run.forEach((s, i) => { if (s.z && i) f.dot(i, errF[i], { c: 'c2', r: 3, layer: 'main' }); }); f.line(err, { c: 'hl', w: 2.4 }); }
      { st.g3.replaceChildren(); const mx = 1.1 * Math.max(...pts.map(([, b]) => b.sd[0])), f = (st.f3 = L.fig(st.g3, { x: [0, END], y: [0, mx], aspect: 0.7, maxH: 310, xlabel: T('time (s)', '時刻（秒）'), ylabel: T('deviation (m)', '標準偏差（m）') })); if (gap) f.rect(GAP0 - 1, 0, gap + 1, mx, { c: 'muted', fo: 0.1, nostroke: true, layer: 'under' });
        f.line(pts.map(([t, b]) => [t, b.sd[0]]), { c: 'c1', w: 2.2 }); if (gap > 3) f.text(GAP0 + gap / 2 - 0.5, mx, T('no fixes', '測位なし'), { small: true, dy: 16, layer: 'main' }); f.handle(st.t, belief(run, st.t, q).sd[0], { c: 'hl', axis: 'x', bounds: [0, END, 0, mx], label: T('time', '時刻'), onDrag: (x) => { st.t = x; st.anim?.pause(); st.tick(); } }); st.ui = f.layers.ui.lastElementChild; }
      const quiet = run.filter((s, i) => i > 8 && !(i >= GAP0 - 1 && i < GAP0 + gap + 6)), rf = Math.sqrt(quiet.reduce((s, a) => s + dot(sub(a.z, a.truth), sub(a.z, a.truth)), 0) / quiet.length), re = Math.sqrt(quiet.reduce((s, a) => { const d = sub(a.post.map((p) => p.x[0]), a.truth); return s + dot(d, d); }, 0) / quiet.length);
      st.info = () => { const b = belief(run, st.t, q), e = Math.hypot(...sub(b.p, pathAt(st.W, st.t))), i = clamp(Math.floor(st.t + 1e-9), 0, END), blind = run[i].miss; ctx.readout([
        { k: T('time', '時刻'), v: `\\(${nt(st.t, 1)}\\ \\mathrm{s}\\)` },
        { k: T('horizontal deviation now', '今の水平位置の標準偏差'), v: `\\(${nt(b.sd[0])}\\ \\mathrm{m}\\)`, tone: 'key' },
        { k: T('error now', '今のずれ'), v: `\\(${nt(e)}\\ \\mathrm{m}\\)` },
        { k: T('gain at the last look', '直前の時刻の利得'), v: run[i].K === null ? T('no fix', '測位なし') : `\\(${nt(run[i].K, 3)}\\)` },
        { k: T('typical error of a fix', '測位そのものの典型的なずれ'), v: `\\(${nt(rf)}\\ \\mathrm{m}\\)` },
        { k: T('typical error of the filter', 'フィルターの典型的なずれ'), v: `\\(${nt(re)}\\ \\mathrm{m}\\)`, tone: re < rf ? 'good' : 'warn' },
      ], blind ? T('No fix is arriving. The filter flies on in a straight line at its last known speed and admits that it knows less and less.', '測位が届いていません。フィルターは最後にわかった速さでまっすぐ進むと考え、だんだんわからなくなることを自分で認めます。') : q < 0.05 ? T('The filter expects hardly any acceleration, so it trusts its own prediction and cuts the corners.', 'フィルターは加速がほとんどないと考えているので、自分の予測を信じすぎて、曲がり角を内側に切ってしまいます。') : q > 12 ? T('The filter expects wild maneuvers, so it follows every fix and jitters with the noise.', 'フィルターは激しい動きを予想しているので、測位のたびに引っぱられ、誤差と一緒に揺れます。') : T('Between two looks the cloud grows; every fix pulls it in and shrinks it.', '測位と測位の間に雲は大きくなり、測位が届くたびに引き寄せられて縮みます。')); };
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('true path; deviation', '本当の経路、標準偏差') }, { c: 'c2', label: T('fixes', '測位'), kind: 'dot' }, { c: 'hl', label: T('the filter', 'フィルター') }]);
      st.tick = () => { const b = belief(st.run, st.t, st.q), f = st.f3; const X = f.X(st.t), Y = f.Y(b.sd[0]); st.ui?.querySelectorAll('circle').forEach((c) => { c.setAttribute('cx', X); c.setAttribute('cy', Y); }); st.f2.clear('over'); st.f2.vline(st.t, { c: 'hl', w: 1.4, dash: '3 3', layer: 'over' }); st.info(); st.pose?.(b); };
      const flatDraw = () => { st.v3.replaceChildren(); const f = L.fig(st.v3, { x: [-44, 42], y: [-28, 27], equal: true, maxH: 420, xlabel: T('meters', 'メートル') }); f.line(L.seq(161, (i) => pathAt(st.W, (i / 160) * LAP)), { c: 'c1', w: 2.2 });
        st.pose = (b) => { f.clear('over'); f.clear('under'); f.line(st.est.filter((p) => p[0] <= st.t + 1e-9).map((p) => p[1]), { c: 'hl', w: 2.2, layer: 'under' }); st.run.forEach((s) => { if (s.z && s.t <= st.t) f.dot(s.z[0], s.z[1], { c: 'c2', r: 2.6 }); }); f.poly(L.seq(60, (i) => [b.p[0] + 2 * b.sd[0] * Math.cos((i / 60) * TAU), b.p[1] + 2 * b.sd[1] * Math.sin((i / 60) * TAU)]), { c: 'hl', fo: 0.2, w: 2, layer: 'under' }); const p = pathAt(st.W, st.t); f.dot(p[0], p[1], { c: 'ink', r: 5 }); }; };
      st.est = pts.map(([t, b]) => [t, b.p]);
      if (!st.anim) st.anim = L.animator(st.bar, (dt) => { if (dt) { st.t = (st.t + 2.2 * dt) % END; st.spin = (st.spin || 0) + dt; } st.tick?.(); }, { autoplay: false, playLabel: T('Fly', '飛ばす') });
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.95 : 0.55, maxH: 520, camera: phone ? [1.6, -12.4, 7.2] : [1.4, -9.4, 5.2], target: phone ? [-0.2, 0, 1.1] : [-0.2, 0.1, 1.15], fov: 34,
        label: T('3D scene: a drone flying a closed path over a field, noisy position fixes, and the error ellipsoid of the filter. Drag to rotate; drag a blue knob to bend the path.', '野原の上の閉じた経路を飛ぶドローン、誤差のある測位の点、フィルターの誤差楕円体の 3D 図。ドラッグで回転、青いつまみで経路を曲げられます。'),
        init(S) {
          st.flat = false; const TH = S.THREE, fb = S.noise.fbm3; S._floorZ = -0.06;
          const tex = S.canvasTexture(768, 512, (u, w) => { const n = fb(u * 30, w * 20, 1, 5), m = fb(u * 5 + 3, w * 4, 2, 4), stripe = 0.5 + 0.5 * Math.sign(Math.sin((u * 16 + 0.05 * m) * PI)), road = Math.abs(w - 0.66 - 0.05 * Math.sin(u * 4)) < 0.017 ? 1 : 0, k = 0.78 + 0.35 * (n - 0.5) + 0.07 * stripe; return road ? [178 * (0.9 + 0.2 * n), 168 * (0.9 + 0.2 * n), 146 * (0.9 + 0.2 * n)] : [116 * k + 34 * (m - 0.5), 146 * k + 14 * (m - 0.5), 78 * k]; });
          const gnd = part(S, S.scene, new TH.BoxGeometry(9, 6, 0.1), S.mat('#ffffff', { map: tex, rough: 0.95, coat: 0 }), [0, 0, -0.05]); gnd.castShadow = false;
          const leaf = S.mat('#4d7a3c', { rough: 0.9, coat: 0 }), leaf2 = S.mat('#5f8a43', { rough: 0.9, coat: 0 }), bark = S.mat('#6d5640', { rough: 0.9, coat: 0 }), rn = rng(3), blobG = new TH.SphereGeometry(1, 28, 18); { const p = blobG.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.8 + 0.3 * S.noise.noise3(x * 2.4 + 9, y * 2.4 + 9, z * 2.4 + 9) + 0.16 * S.noise.noise3(x * 7 + 9, y * 7 + 9, z * 7 + 9); p.setXYZ(i, x * k, y * k, z * k); } blobG.computeVertexNormals(); }
          for (let i = 0; i < 22; i++) { const x = -4.2 + 8.4 * rn(), y = i < 15 ? 2.35 + 0.5 * rn() : -2.8 + 0.35 * rn(), h = 0.42 + 0.4 * rn(); part(S, S.scene, new TH.CylinderGeometry(0.025, 0.04, h * 0.6, 8).rotateX(PI / 2), bark, [x, y, h * 0.3]); for (let k = 0; k < 3; k++) { const m = part(S, S.scene, blobG, k % 2 ? leaf : leaf2, [x + 0.1 * (rn() - 0.5), y + 0.1 * (rn() - 0.5), h * (0.62 + 0.2 * k)], [rn() * 6, rn() * 6, 0]); m.scale.setScalar(h * (0.36 - 0.07 * k)); } }
          { const wall = S.mat('#e8e0d0', { rough: 0.8, coat: 0 }), roof = S.mat('#9a4b38', { rough: 0.75, coat: 0 }); part(S, S.scene, new TH.BoxGeometry(1.1, 0.7, 0.42), wall, [-3.4, 1.75, 0.21]); const g = new TH.ExtrudeGeometry(new TH.Shape([[-0.42, 0], [0.42, 0], [0, 0.32]].map((p) => new TH.Vector2(...p))), { depth: 1.2, bevelEnabled: false }).rotateX(PI / 2).rotateZ(PI / 2); part(S, S.scene, g, roof, [-4, 1.75, 0.42]); }
          st.pathL = S.tube([[0, 0, 0], [0, 0, 1]], { c: 'c1', r: 0.02, closed: true, segments: 260, radial: 8 }); st.estL = S.polyline([[0, 0, 0], [0, 0, 1]], { c: 'hl', opacity: 1, w: 3.2 }); st.fix = S.points([], { c: 'c2', r: 0.05, max: END + 1 }); st.drop = S.lines([], { c: 'ink', opacity: 0.35, w: 1.2 });
          st.bl = blob(S, 'hl', S.dark ? 0.34 : 0.34); st.gh = new TH.InstancedMesh(new TH.SphereGeometry(1, 32, 20), S.mat('hl', { opacity: 0.075, rough: 0.6, coat: 0 }), 24); st.gh.frustumCulled = false; st.gh.castShadow = false; S.add(st.gh); st.dr = drone(S, 0.63); st.dr.traverse((o) => { if (o.isMesh && o.material.opacity < 0.5) o.material.opacity = 0.35; });
          st.kn = [0, 2].map((i) => S.handle(mul(st.W[i], U), { c: 'c1', r: 0.1, plane: [[0, 0, 1], mul(st.W[i], U)], bounds: [i ? 0.8 : -4.2, i ? 4.2 : -0.8, -2.4, 2.4], onDrag: (p) => { st.W[i] = [p.x / U, p.y / U, st.W[i][2]]; ctx.redraw(); return mul(st.W[i], U); } }));
          st.lb = S.label(T('the filter’s belief', 'フィルターの考え'), [0, 0, 0], { small: true, c: 'hl' });
        },
        update(S) {
          const TH = S.THREE; st.pathL.update(L.seq(80, (i) => mul(pathAt(st.W, (i / 80) * LAP), U))); [0, 2].forEach((i, j) => st.kn[j].at(mul(st.W[i], U)));
          const M = new TH.Matrix4(), Q = new TH.Quaternion(), P = new TH.Vector3(), Sc = new TH.Vector3(), d = new TH.Vector3();
          st.pose = (b) => { const now = st.t, tp = pathAt(st.W, now), nx = pathAt(st.W, now + 0.05); st.bl.put(b.p, [[b.sd[0] ** 2, 0, 0], [0, b.sd[1] ** 2, 0], [0, 0, b.sd[2] ** 2]], 2, U); st.estL.update(st.est.filter((p) => p[0] <= now + 1e-9).map((p) => mul(p[1], U)).concat([mul(b.p, U)])); st.fix.update(st.run.filter((s) => s.z && s.t <= now).map((s) => mul(s.z, U)));
            const list = []; if (now >= GAP0 - 1) for (let i = GAP0; i < GAP0 + st.gap && i <= now; i++) list.push(st.run[i]); st.gh.count = Math.min(24, list.length); list.slice(0, 24).forEach((s, i) => { P.set(...mul(s.post.map((a) => a.x[0]), U)); Sc.set(...s.post.map((a) => 2 * U * Math.sqrt(a.P[0][0]))); M.compose(P, Q, Sc); st.gh.setMatrixAt(i, M); }); st.gh.instanceMatrix.needsUpdate = true;
            st.dr.position.set(...mul(tp, U)); d.set(nx[0] - tp[0], nx[1] - tp[1], 0); st.dr.rotation.set(0, 0.12, 0); st.dr.rotation.order = 'ZYX'; st.dr.rotation.z = Math.atan2(d.y, d.x); st.dr.props.forEach((p, i) => { p.rotation.z = (i % 2 ? -1 : 1) * (st.spin || 0) * 31 + i; }); st.drop.update([[mul(tp, U), [tp[0] * U, tp[1] * U, 0.005]]]); st.lb.set(add(mul(b.p, U), [0.15, 0, 2 * U * b.sd[2] + 0.12])); S.invalidate(); };
          st.tick();
        },
        fallback() { st.flat = true; st.capA(); flatDraw(); st.tick(); },
      });
      if (!st.pose) st.info(); else if (!st.__v3) st.tick();
    },
  };

  /* ================= 3. the gain (2D) ================= */
  const NW = 80;
  D['kf-gain'] = {
    render(ctx, v) {
      const Q = 10 ** clamp(v.q, -2, 2), R = 10 ** clamp(v.r, -2, 2), k = clamp(v.k, 0.02, 1), s = steady(Q, R), phone = (ctx.host.clientWidth || 900) < 560, w = walk(Q, R, NW + 1), mine = follow(w.z, k, w.z[0]), best = follow(w.z, s.K, w.z[0]), e = fixedErr(k, Q, R);
      L.h('p', 'lab-cap', ctx.host, T(tx`A quantity drifts at random (the thinnest line). Dots: noisy readings. Gold: a filter that uses your gain at every step. Blue: the same filter with the best gain.`, tx`ある量がでたらめに漂っています（いちばん細い線）。点は誤差のある読みです。金色は、毎回あなたの選んだ利得を使うフィルター、青は最良の利得を使う同じフィルターです。`));
      { const all = [...w.x, ...w.z], lo = Math.min(...all), hi = Math.max(...all), m = 0.06 * (hi - lo), f = L.fig(ctx.host, { x: [0, NW], y: [lo - m, hi + m], aspect: phone ? 0.72 : 0.4, maxH: 360, xlabel: T('step', '回') }); w.z.forEach((z, i) => f.dot(i, z, { c: 'muted', r: 2.6, layer: 'main', op: 0.8 })); f.line(w.x.map((x, i) => [i, x]), { c: 'ink', w: 1.8 }); f.line(best.map((x, i) => [i, x]), { c: 'c1', w: 2.4 }); f.line(mine.map((x, i) => [i, x]), { c: 'hl', w: 2.8 }); }
      const row = L.h('div', 'lab-row', ctx.host), a = L.h('div', 'lab-col', row), b = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', a, T(tx`Mean square error in the long run against the gain. Too small a gain lags, too large a gain lets the noise in. Drag the gold point to the bottom.`, tx`利得に対する、長い目で見た平均二乗誤差です。利得が小さすぎると遅れ、大きすぎると雑音が入ります。金色の点を谷底まで動かしてください。`));
      { const top = Math.max(1.35 * R, 3 * s.P), f = L.fig(a, { x: [0, 1], y: [0, top], aspect: 0.72, maxH: 320, xlabel: T(tx`gain \(K\)`, tx`利得 \(K\)`), ylabel: T('mean square error', '平均二乗誤差') }); f.line(L.sample(0.005, 1, 400, (x) => { const y = fixedErr(x, Q, R); return [x, y > top * 1.5 ? NaN : y]; }), { c: 'c2', w: 2.6 }); f.hline(R, { c: 'muted', w: 1.2 }); f.text(0.55, R, T('a single reading', '読み 1 回'), { small: true, dy: -6 }); f.dot(s.K, s.P, { c: 'c1', r: 6, layer: 'main' }); f.handle(k, Math.min(e, top * 0.985), { c: 'hl', axis: 'x', bounds: [0.02, 1, 0, top], label: T('your gain', 'あなたの利得'), onDrag: (x) => ctx.set('k', x) }); }
      L.h('p', 'lab-cap', b, T(tx`The gain that a Kalman filter works out for itself, step by step, when it starts knowing nothing. It settles at the blue line.`, tx`何も知らない状態から始めたカルマンフィルターが、1 回ごとに自分で計算する利得です。青い線に落ち着きます。`));
      { const n = 24, g = gains(Q, R, 1e4 * (Q + R), n), f = L.fig(b, { x: [0, n], y: [0, 1.2], aspect: 0.72, maxH: 320, xlabel: T('step', '回'), ylabel: T('gain', '利得') }); f.hline(s.K, { c: 'c1', w: 1.8, dash: '6 4' }); f.line(g.map((y, i) => [i + 1, y]), { c: 'c3', w: 2 }); g.forEach((y, i) => f.dot(i + 1, y, { c: 'c3', r: 3.4 })); f.hline(k, { c: 'hl', w: 1.4, dash: '2 4' }); }
      L.legend(ctx.host, [{ c: 'ink', label: T('the truth', '本当の値') }, { c: 'muted', label: T('readings', '読み'), kind: 'dot' }, { c: 'hl', label: T('your gain', 'あなたの利得') }, { c: 'c1', label: T('best gain', '最良の利得') }]);
      ctx.readout([
        { k: T(tx`drift \(Q\), noise \(R\)`, tx`漂い \(Q\)、雑音 \(R\)`), v: `\\(${nt(Q, Q < 0.1 ? 3 : 2)},\\ ${nt(R, R < 0.1 ? 3 : 2)}\\)` },
        { k: T('best gain', '最良の利得'), v: `\\(${nt(s.K, 4)}\\)`, tone: 'key' },
        { k: T('error with the best gain', '最良の利得での誤差'), v: `\\(${nt(s.P, s.P < 0.1 ? 4 : 3)}\\)`, tone: 'good' },
        { k: T('error with your gain', 'あなたの利得での誤差'), v: `\\(${nt(e, e < 0.1 ? 4 : 3)}\\)`, tone: e > 1.5 * s.P ? 'warn' : undefined },
        { k: T('your gain against the best', '最良との比'), v: `\\(${nt(e / s.P)}\\)` },
      ], k < 0.6 * s.K ? T('Your filter believes its own forecast too much: it is smooth but always late.', 'あなたのフィルターは自分の予想を信じすぎています。なめらかですが、いつも遅れます。') : k > Math.min(0.995, 1.5 * s.K) ? T('Your filter believes the sensor too much: it is quick but shakes with the noise.', 'あなたのフィルターはセンサーを信じすぎています。すばやい反面、雑音と一緒に揺れます。') : T('Close to the best balance. Around the bottom the curve is flat, so a gain that is slightly off costs little.', '最良に近いつり合いです。谷底のあたりは平らなので、利得が少しずれても損は小さくて済みます。'));
    },
  };
})();
