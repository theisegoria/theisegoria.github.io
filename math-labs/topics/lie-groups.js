'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = window.LabDefs = window.LabDefs || {};
  const PI = Math.PI, DEG = PI / 180, tx = String.raw;

  /* ---------- model (pure, checked by verify.cjs) ---------- */
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = (a) => Math.hypot(a[0], a[1], a[2]);
  const unit = (a) => { const n = norm(a) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };
  const mv = (M, v) => [M[0][0] * v[0] + M[0][1] * v[1] + M[0][2] * v[2], M[1][0] * v[0] + M[1][1] * v[1] + M[1][2] * v[2], M[2][0] * v[0] + M[2][1] * v[1] + M[2][2] * v[2]];
  const mm = (A, B) => A.map((r) => [0, 1, 2].map((j) => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
  const I3 = () => [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const hat = (n) => [[0, -n[2], n[1]], [n[2], 0, -n[0]], [-n[1], n[0], 0]];
  // Rodrigues: exact exponential of theta*hat(n) for a unit axis n
  const rot = (n, th) => { const K = hat(n), K2 = mm(K, K), s = Math.sin(th), c = 1 - Math.cos(th); return [0, 1, 2].map((i) => [0, 1, 2].map((j) => (i === j ? 1 : 0) + s * K[i][j] + c * K2[i][j])); };
  // Partial sum of the exponential series with N terms (n = 0 .. N-1)
  const expSeries = (n, th, N) => { const A = hat(n).map((r) => r.map((x) => x * th)); let term = I3(), S = I3(); for (let k = 1; k < N; k++) { term = mm(term, A).map((r) => r.map((x) => x / k)); S = S.map((r, i) => r.map((x, j) => x + term[i][j])); } return N >= 1 ? S : I3(); };
  const orthErr = (M) => { const P = mm(M.map((r, i) => M.map((q) => q[i])), M); let s = 0; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) s += (P[i][j] - (i === j ? 1 : 0)) ** 2; return Math.sqrt(s); };
  const angleOf = (M) => Math.acos(L.clamp((M[0][0] + M[1][1] + M[2][2] - 1) / 2, -1, 1));
  const axisOf = (M) => unit([M[2][1] - M[1][2], M[0][2] - M[2][0], M[1][0] - M[0][1]]);
  // Group commutator for the sequence x, y, -x, -y applied to a vector (operator product read right to left)
  const commutator = (e) => mm(rot([0, 1, 0], -e), mm(rot([1, 0, 0], -e), mm(rot([0, 1, 0], e), rot([1, 0, 0], e))));
  // quaternion of a rotation by th about unit n
  const quat = (n, th) => [Math.cos(th / 2), Math.sin(th / 2) * n[0], Math.sin(th / 2) * n[1], Math.sin(th / 2) * n[2]];
  const qmul = (a, b) => [a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2], a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1], a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]];
  const qrot = (q, v) => { const p = qmul(qmul(q, [0, v[0], v[1], v[2]]), [q[0], -q[1], -q[2], -q[3]]); return [p[1], p[2], p[3]]; };
  // The ribbon: a path in SU(2) from 1 at the stand (s = 0) to the block (s = 1). For two turns it is the product of two
  // full turns, about x and about an axis that untwist = u swings from x to -x; at u = 1 the two cancel at every s.
  const beltK = (u) => 0.85 * Math.sin(PI * u);          // how much the turning slows down half way along the ribbon
  function ribbonQ(s, angleDeg, untwist) {
    const X = [1, 0, 0];
    if (Math.abs(angleDeg - 720) > 1e-9 || untwist <= 0) return quat(X, angleDeg * DEG * s);
    const al = PI * untwist, f = 2 * PI * s + beltK(untwist) * Math.sin(2 * PI * s);
    return qmul(quat([Math.cos(al), -Math.sin(al), 0], f), quat(X, f));
  }
  // The ribbon in space. Its tangent is q(s) e_x and its width direction q(s) e_y, so the center line keeps its length
  // while the block at the far end moves without turning. E is the straight length held in each clamp.
  const BELT = { L: 2.6, E: 0.12, HW: 0.2, B: 0.22, N: 180 };
  function belt(angleDeg, untwist, N = BELT.N) {
    const { L: len, E } = BELT, qs = [], p = [[E, 0, 0]];
    for (let i = 0; i <= N; i++) {
      qs.push(ribbonQ(i / N, angleDeg, untwist));
      if (i < N) { const t = qrot(ribbonQ((i + 0.5) / N, angleDeg, untwist), [1, 0, 0]), a = p[i]; p.push([a[0] + t[0] * len / N, a[1] + t[1] * len / N, a[2] + t[2] * len / N]); }
    }
    const e = p[N], te = qrot(qs[N], [1, 0, 0]);
    // the straight ends inside the two clamps
    const P = [[0, 0, 0], ...p, e.map((x, k) => x + te[k] * E)], Q = [qs[0], ...qs, qs[N]];
    return { P, Q, W: Q.map((q) => qrot(q, [0, 1, 0])), end: P[N + 2], qe: qs[N], block: P[N + 2].map((x, k) => x + te[k] * BELT.B) };
  }
  (window.LabModels = window.LabModels || {})['lie-groups'] = { rot, expSeries, orthErr, angleOf, axisOf, commutator, quat, qrot, ribbonQ, belt, BELT, cross, dot };

  /* ---------- a small orbiting 3D camera over an SVG figure ---------- */
  function camera(st, a0 = 0.7, e0 = 0.35) {
    st.view ||= { a: a0, e: e0 };
    const { a, e } = st.view;
    const R = [-Math.sin(a), Math.cos(a), 0], U = [-Math.cos(a) * Math.sin(e), -Math.sin(a) * Math.sin(e), Math.cos(e)], N = [Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e)];
    return { P: (p) => [dot(p, R), dot(p, U)], depth: (p) => dot(p, N), N };
  }
  function orbit(f, ctx) {
    f.svg.style.cursor = 'grab'; f.svg.style.touchAction = 'none';
    f.svg.addEventListener('pointerdown', (ev) => {
      if (ev.target.closest('.lab-handle')) return;
      ev.preventDefault();
      const x0 = ev.clientX, y0 = ev.clientY, v0 = { ...ctx.state.view };
      const move = (m) => { ctx.state.view = { a: v0.a - (m.clientX - x0) * 0.01, e: L.clamp(v0.e + (m.clientY - y0) * 0.01, -1.4, 1.4) }; ctx.redraw(); };
      const end = () => { document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', end); document.removeEventListener('pointercancel', end); };
      document.addEventListener('pointermove', move); document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
    });
  }
  // draw a 3D polyline, solid in front of the sphere center plane and faint behind it
  function curve3(f, cam, pts, o, oBack) {
    let run = [], front = null;
    const flush = () => { if (run.length > 1) f.line(run, front ? o : (oBack || o)); };
    pts.forEach((p) => { const fr = cam.depth(p) >= 0; if (front !== null && fr !== front) { const last = run[run.length - 1]; flush(); run = [last]; } front = fr; run.push(cam.P(p)); });
    flush();
  }
  function sphere(f, cam, r = 1) {
    const back = { c: 'muted', w: 0.7, dash: '2 4', op: 0.45, layer: 'under' };
    for (let k = -2; k <= 2; k++) { const la = k * PI / 6, z = r * Math.sin(la), rr = r * Math.cos(la); curve3(f, cam, L.seq(97, (i) => { const q = L.TAU * i / 96; return [rr * Math.cos(q), rr * Math.sin(q), z]; }), { c: 'muted', w: k === 0 ? 1.1 : 0.8, op: 0.55, layer: 'under' }, back); }
    for (let k = 0; k < 6; k++) { const lo = k * PI / 6; curve3(f, cam, L.seq(97, (i) => { const q = L.TAU * i / 96; return [r * Math.cos(q) * Math.cos(lo), r * Math.cos(q) * Math.sin(lo), r * Math.sin(q)]; }), { c: 'muted', w: 0.8, op: 0.5, layer: 'under' }, back); }
    f.circle(0, 0, r, { c: 'ink', w: 1.2, op: 0.5 });
  }
  function axes3(f, cam, len = 1.25) {
    [[[1, 0, 0], 'x'], [[0, 1, 0], 'y'], [[0, 0, 1], 'z']].forEach(([p, s]) => {
      const tip = p.map((v) => v * len), q = cam.P(tip);
      f.line([cam.P([0, 0, 0]), q], { c: 'muted', w: 1, op: cam.depth(tip) >= 0 ? 0.8 : 0.4, dash: '3 3', layer: 'under' });
      const lab = cam.P(p.map((v) => v * (len + 0.1)));
      f.text(lab[0], lab[1], s, { math: true, small: true, c: 'muted', dy: 4 });
    });
  }

  /* ---------- shared 3D frame: a 3D view with a 2D panel beside it ---------- */
  function frame3(ctx, cap1, cap2, wide = true) {
    const st = ctx.state;
    if (!st.frame || !st.frame.isConnected) {
      ctx.host.replaceChildren();
      st.frame = L.h('div', '', ctx.host);
      const row = L.h('div', wide ? 'lab-row is-wide' : 'lab-row', st.frame);
      st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
      st.cap1 = L.h('p', 'lab-cap', st.c1, cap1);
      st.v3 = L.h('div', '', st.c1);
      st.cap2 = L.h('p', 'lab-cap', st.c2, cap2);
      st.g2 = L.h('div', '', st.c2);
      st.bar = L.h('div', '', st.frame);
      st.leg = L.h('div', '', st.frame);
    }
    return st;
  }
  const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sc3 = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  // a thin glass sphere with parallels and meridians; k < 1 lets tubes and beads on the unit sphere rest on the glass
  const glassSphere = (S, k = 1) => S.surface((u, w) => [k * Math.cos(u) * Math.cos(w), k * Math.sin(u) * Math.cos(w), k * Math.sin(w)], { u: [0, L.TAU], v: [-PI / 2, PI / 2], nu: 120, nv: 60, c: S.dark ? 'muted' : '#ffffff', opacity: S.dark ? 0.12 : 0.14, rough: 0.05, coat: 0.6, glass: true, thickness: 0.04, ior: 1.12, wire: true, wireEvery: 10, wireEveryV: 10, wireOpacity: S.dark ? 0.24 : 0.3, wireWidth: 1.2 });
  // an opaque pastel of a token: see-through parts vanish behind glass
  const pale = (S, c, t = 0.55) => S.colour(c).clone().lerp(S.cols.plate, t);
  // coordinate axes with their letters close to the tips
  const axes = (S, len, r) => { S.axes({ len, r, names: ['', '', ''] }); ['x', 'y', 'z'].forEach((s, k) => S.label(tx`\(${s}\)`, [0, 1, 2].map((j) => (j === k ? len + (k < 2 ? 0.1 : 0) : 0)), { math: true, c: 'muted', align: 'middle', dx: k < 2 ? 0 : -14, dy: k < 2 ? 11 : 16 })); };
  window.LabModels['lie-groups'].scene = { glassSphere, pale };

  /* ---------- 1. exponential map ---------- */
  const CAP3 = 1.45, EYE = [3.0, -3.7, 2.15], EYED = unit(EYE);
  function expGeom(v) {
    const th = v.theta * DEG, N = v.terms, tilt = v.tilt * DEG;
    const n = [Math.sin(tilt) * Math.cos(PI / 6), Math.sin(tilt) * Math.sin(PI / 6), Math.cos(tilt)];
    // v makes 60 degrees with n; its side of the circle is chosen so that the first 150 degrees run across the front of the sphere
    const near = unit(EYED.map((x, i) => x - dot(EYED, n) * n[i])), u = mv(rot(n, -75 * DEG), near), k3 = Math.sqrt(3) / 2;
    const p0 = [k3 * u[0] + 0.5 * n[0], k3 * u[1] + 0.5 * n[1], k3 * u[2] + 0.5 * n[2]];
    const center = n.map((x) => x * dot(p0, n));
    const truePath = L.seq(91, (i) => mv(rot(n, th * i / 90), p0));
    const seriesPath = L.seq(91, (i) => mv(expSeries(n, th * i / 90, N), p0));
    const pT = truePath[90], pS = seriesPath[90];
    const errs = L.seq(16, (k) => norm(mv(expSeries(n, th, k + 1), p0).map((x, i) => x - pT[i])));
    return { th, N, n, p0, center, truePath, seriesPath, pT, pS, errs, S: expSeries(n, th, N) };
  }
  function expSide(ctx, st, G) {
    const { N, errs, pS } = G;
    st.g2.replaceChildren();
    const g = L.fig(st.g2, { x: [0.3, 16.7], y: [-16, 2], aspect: 0.72, maxH: 340, xlabel: T(tx`terms \(N\)`, tx`項数 \(N\)`), ticksY: [[-15, '10⁻¹⁵'], [-10, '10⁻¹⁰'], [-5, '10⁻⁵'], [0, '1']], ticksX: [1, 4, 8, 12, 16].map((k) => [k, String(k)]) });
    g.line(errs.map((e, k) => [k + 1, Math.max(-16, Math.log10(Math.max(e, 1e-17)))]), { c: 'c1', w: 1.6, op: 0.6 });
    errs.forEach((e, k) => { const y = Math.max(-16, Math.log10(Math.max(e, 1e-17))); g.seg([k + 1, -16], [k + 1, y], { c: k + 1 === N ? 'c2' : 'c1', w: k + 1 === N ? 3 : 1.2, op: k + 1 === N ? 0.9 : 0.3, layer: 'under' }); g.dot(k + 1, y, { c: k + 1 === N ? 'c2' : 'c1', r: k + 1 === N ? 7 : 4 }); });
    g.hline(Math.log10(2.2e-16), { c: 'muted', dash: '2 3' });
    g.hover((x) => { const k = Math.round(x); if (k < 1 || k > 16) return null; return { x: k, text: `N = ${k}: ${fmt(errs[k - 1], 3)}` }; });
    st.leg.replaceChildren();
    L.legend(st.leg, [{ c: 'hl', label: T(tx`\(e^{\theta K}\mathbf v\), the true rotation`, tx`\(e^{\theta K}\mathbf v\)（本当の回転）`) }, { c: 'c2', label: T(tx`series with \(${N}\) term${N === 1 ? '' : 's'}`, tx`\(${N}\) 項の級数`) }, { c: 'c1', label: T(tx`rotation axis \(\mathbf n\)`, tx`回転軸 \(\mathbf n\)`) }, { c: 'muted', dash: true, label: T('machine precision', '機械精度') }]);
    ctx.readout([{ k: T(tx`gap at \(\theta\)`, tx`\(\theta\) でのずれ`), v: fmt(errs[N - 1], 3), tone: 'key' }, { k: tx`\(\lVert S^{\mathsf T}S-I\rVert\)`, v: fmt(orthErr(G.S), 3), tone: orthErr(G.S) > 1e-6 ? 'warn' : 'good' }, { k: tx`\(\operatorname{tr}R=1+2\cos\theta\)`, v: fmt(1 + 2 * Math.cos(G.th), 3) }, { k: T(tx`\(\lvert S_N\mathbf v\rvert\)`, tx`\(\lvert S_N\mathbf v\rvert\)`), v: fmt(norm(pS), 3) }],
      N >= 12 && errs[N - 1] < 1e-6 ? T('With enough terms the partial sum is a rotation to within rounding: the series has converged onto the group.', '十分な項数では部分和は丸め誤差の範囲で回転になります。級数が群の上に収束しました。') : T(tx`Few terms give a matrix that is not a rotation: the point leaves the sphere. Larger angles need more terms, roughly \(N\approx\theta\) plus a few.`, tx`項が少ないと回転でない行列になり、点は球面を離れます。角度が大きいほど多くの項が必要で、目安は \(N\approx\theta\) に数項を足した程度です。`));
  }
  // the flat figure: an orbiting SVG projection, used when there is no 3D
  function expFlat(ctx, st, G) {
    const { th, n, p0, center, truePath, seriesPath, pT } = G;
    const cam = camera(st, Math.atan2(EYE[1], EYE[0]), Math.asin(EYED[2]));
    st.v3.replaceChildren();
    const f = L.fig(st.v3, { x: [-1.75, 1.75], y: [-1.3, 1.65], equal: true, axes: false, maxH: 430 });
    orbit(f, ctx);
    sphere(f, cam, 1);
    axes3(f, cam);
    const nb = n.map((x) => -1.35 * x), nt = n.map((x) => 1.35 * x);
    f.line([cam.P(nb), cam.P(nt)], { c: 'c1', w: 2.4, arrow: true });
    const nl = cam.P(n.map((x) => 1.5 * x)); f.text(nl[0], nl[1], 'n', { math: true, c: 'c1', dy: 4 });
    const circ = L.seq(121, (i) => mv(rot(n, L.TAU * i / 120), p0));
    curve3(f, cam, circ, { c: 'hl', w: 1.2, op: 0.55, dash: '4 4' }, { c: 'hl', w: 1, op: 0.3, dash: '2 4' });
    f.poly([cam.P(center), ...L.seq(61, (i) => cam.P(mv(rot(n, th * i / 60), p0)))], { c: 'hl', fo: 0.14, w: 0, op: 1, layer: 'under' });
    curve3(f, cam, truePath, { c: 'hl', w: 3.2 }, { c: 'hl', w: 2.2, op: 0.55 });
    const CAP = 1.55, inView = seriesPath.map((p) => { const s = norm(p); return s > CAP ? p.map((x) => x * CAP / s) : p; });
    const offFrame = norm(seriesPath[90]) > CAP;
    curve3(f, cam, inView, { c: 'c2', w: 2.6 }, { c: 'c2', w: 1.8, op: 0.55 });
    f.line([cam.P(pT), cam.P(inView[90])], { c: 'ink', w: 1.2, dash: '2 3' });
    f.dot(...cam.P(p0), { c: 'ink', r: 4 });
    f.dot(...cam.P(pT), { c: 'hl', r: 6.5 });
    f.dot(...cam.P(inView[90]), { c: 'c2', r: 5.5, hollow: offFrame });
    if (offFrame) { const q = cam.P(inView[90]); f.text(q[0], q[1], T('off the frame', '枠の外'), { small: true, c: 'c2', dy: -10 }); }
    const s0 = cam.P(p0); f.text(s0[0], s0[1], 'v', { math: true, dx: -10, dy: -6 });
  }
  D['exp-map'] = {
    three: true,
    render(ctx, v) {
      const st = frame3(ctx, T(tx`The true rotation (gold) against the truncated series (orange). Drag the gold point around its circle to change \(\theta\); drag elsewhere to turn the view.`, tx`本当の回転（金）と打ち切った級数（橙）。金色の点を円に沿ってドラッグすると \(\theta\) が変わり、それ以外の場所をドラッグすると視点が回ります。`), T(tx`Distance from the true point after \(N\) terms (log scale)`, tx`\(N\) 項で打ち切ったときの本当の点からの距離（対数目盛）`));
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.86, maxH: 450, camera: add3(EYE, [0, 0, 0.13]), target: [0, 0, 0.13], fov: 32, shadows: false,
        init(S) {
          st.flat = false;
          glassSphere(S, 0.978);
          axes(S, 1.32, 0.008);
          st.nA = S.arrow([0, 0, -1.4], [0, 0, 2.8], { c: 'c1', r: 0.018 });
          st.nL = S.label(tx`\(\mathbf n\)`, [0, 0, 1.5], { c: 'c1', align: 'middle', dy: 11 });
          st.circ = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: pale(S, 'hl', 0.35), r: 0.008, closed: true });
          st.sector = S.surface(() => [0, 0, 0], { u: [0, 1], v: [0, 1], nu: 90, nv: 2, c: pale(S, 'hl', S.dark ? 0.6 : 0.5), rough: 0.75, coat: 0 });
          st.tp = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'hl', r: 0.022 });
          st.sp = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'c2', r: 0.02 });
          st.gap = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'ink', r: 0.007 });
          st.s0 = S.sphere([0, 0, 0], 0.045, { c: 'ink' });
          st.eS = S.sphere([0, 0, 0], 0.055, { c: 'c2' });
          st.vL = S.label(tx`\(\mathbf v\)`, [0, 0, 0], { align: 'middle', dy: 11 });
          st.sL = S.label('', [0, 0, 0], { small: true, c: 'c2', dx: 12 });
          st.h = S.handle([0, 0, 0], {
            r: 0.065, plane: [[0, 0, 1], [0, 0, 0]],
            onDrag: (q) => {
              const G = st.G; if (!G) return null;
              const e1 = sub3(G.p0, G.center), e2 = cross(G.n, e1), w = sub3([q.x, q.y, q.z], G.center);
              let a = Math.atan2(dot(w, e2), dot(w, e1)); if (a < 0) a += L.TAU;
              const deg = Math.round(a / DEG);
              ctx.set('theta', deg >= 360 && G.th < PI ? 0 : deg);
              return mv(rot(G.n, deg * DEG), G.p0);
            },
          });
        },
        update(S, vv) {
          const G = st.G = expGeom(vv), { th, n, p0, center, truePath, seriesPath, pT, pS } = G;
          st.nA.set(sc3(n, -1.4), sc3(n, 2.8)); st.nL.set(sc3(n, 1.5));
          st.circ.update(L.seq(97, (i) => mv(rot(n, L.TAU * i / 96), p0)));
          st.sector.update((a, s) => { const q = mv(rot(n, th * a), p0); return add3(center, sc3(sub3(q, center), 0.97 * s)); });
          st.tp.update(th > 1e-3 ? truePath : [p0, add3(p0, [0, 0, 1e-4])]);
          const cap = seriesPath.map((p) => { const s = norm(p); return s > CAP3 ? sc3(p, CAP3 / s) : p; });
          st.sp.update(th > 1e-3 ? cap : [p0, add3(p0, [0, 0, 1e-4])]);
          const end = cap[90], off = norm(pS) > CAP3;
          st.eS.at(end); st.gap.update(norm(sub3(pT, end)) > 0.02 ? [pT, end] : []);
          st.s0.at(p0); st.vL.set(sc3(p0, 1.15));
          st.sL.point(th < 1e-3 ? null : end); st.sL.set(add3(sc3(end, 1.12), [0.05, 0.05, -0.16]), th < 1e-3 ? '' : off ? T(tx`\(S_N\mathbf v\), off the frame`, tx`\(S_N\mathbf v\)（枠の外）`) : tx`\(S_N\mathbf v\)`);
          st.h.userData.handle.plane = [n, center];
          st.h.at(pT);
          expSide(ctx, st, G);
        },
        fallback(c, vv) { st.flat = true; L.setText(st.cap1, T('True rotation (gold) against the truncated series (orange). Drag to turn the view.', '本当の回転（金）と打ち切った級数（橙）。ドラッグで視点を回せます。')); const G = expGeom(vv); expFlat(c, st, G); expSide(c, st, G); },
      });
      if (!st.__v3 && !st.flat) expSide(ctx, st, expGeom(v));
    },
  };

  /* ---------- 2. the double cover and the belt ---------- */
  const HW = BELT.HW, BHS = BELT.B, FLOOR = -0.98, MID = [1.35, 0, -0.1];
  function coverFlat(f, cam, ang, untwist) {
    f.clear('main'); f.clear('over'); f.clear('under');
    const G = belt(ang, untwist), P = (p) => cam.P(sub3(p, MID)), D2 = (p) => cam.depth(sub3(p, MID)), M = G.P.length - 1, items = [];
    const at = (i, w) => add3(G.P[i], sc3(G.W[i], w * HW));
    for (let i = 0; i < M; i += 2) {
      const j = Math.min(M, i + 2), facing = dot(qrot(G.Q[i + 1], [0, 0, 1]), cam.N);
      items.push({ z: D2(G.P[i + 1]), draw: () => f.poly([at(i, -1), at(i, 1), at(j, 1), at(j, -1)].map(P), { c: facing >= 0 ? 'c1' : 'c2', fo: 0.35 + 0.55 * Math.abs(facing), w: 0.6, op: 0.95 }) });
    }
    items.push({ z: D2([0, 0, -0.4]), draw: () => { f.line([P([0, 0, FLOOR]), P([0, 0, -0.05])], { c: 'ink', w: 5, op: 0.55 }); f.poly(L.seq(33, (i) => P([0.36 * Math.cos(i * L.TAU / 32), 0.36 * Math.sin(i * L.TAU / 32), FLOOR])), { c: 'ink', fo: 0.25, w: 1 }); } });
    const box = (c, h, q, tint) => {
      const cs = [-1, 1].flatMap((i) => [-1, 1].flatMap((j) => [-1, 1].map((k) => [i, j, k]))), pt = (v) => add3(c, qrot(q, [v[0] * h[0], v[1] * h[1], v[2] * h[2]]));
      items.push({ z: D2(c) + 0.05, draw: () => [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]].map(([ax, sg]) => { const fc = cs.filter((v) => v[ax] === sg), n = qrot(q, [ax === 0 ? sg : 0, ax === 1 ? sg : 0, ax === 2 ? sg : 0]); return { o: [fc[0], fc[1], fc[3], fc[2]].map(pt), vis: dot(n, cam.N), top: tint && ax === 2 && sg === 1 }; }).filter((q2) => q2.vis > 0).forEach((q2) => f.poly(q2.o.map(P), { c: q2.top ? 'hl' : 'ink', fo: q2.top ? 0.8 : 0.2 + 0.35 * q2.vis, w: 1 })) });
    };
    box([0, 0, 0], [0.09, HW + 0.05, 0.05], [1, 0, 0, 0], false);
    box(G.block, [BHS, BHS, BHS], G.qe, true);
    items.sort((a, b) => a.z - b.z).forEach((it) => it.draw());
  }
  // a unit quaternion w + x i as TeX, without zero parts
  const qTex = (w, x) => {
    const r = (y) => fmt(Math.abs(y), 2), W = Math.abs(w) < 0.005 ? '' : `${w < 0 ? '-' : ''}${r(w)}`, X = Math.abs(x) < 0.005 ? '' : `${x < 0 ? '-' : W ? '+' : ''}${r(x) === '1' ? '' : r(x) + '\\,'}i`;
    return W + X;
  };
  function coverCircles(g, ang, untwist) {
    g.clear('main'); g.clear('over'); g.clear('under');
    g.circle(0, 0, 1.05, { c: 'c1', w: 1.2, op: 0.45 });
    g.circle(0, 0, 0.62, { c: 'c3', w: 1.2, op: 0.45 });
    const outer = L.seq(Math.max(2, Math.round(ang)), (i) => { const t = ang * DEG * i / Math.max(1, Math.round(ang) - 1); return [1.05 * Math.sin(t), 1.05 * Math.cos(t)]; });
    if (ang > 0.5) g.line(outer, { c: 'c1', w: 3.2, op: 0.85 });
    const inner = L.seq(241, (i) => { const q = ribbonQ(i / 240, ang, untwist); return [0.62 * q[1], 0.62 * q[0]]; });
    if (ang > 0.5) g.line(inner, { c: 'c3', w: 3.6 });
    const tq = ang * DEG / 2, to = ang * DEG;
    g.dot(1.05 * Math.sin(to), 1.05 * Math.cos(to), { c: 'c1', r: 6 });
    const qe1 = ribbonQ(1, ang, untwist); g.dot(0.62 * qe1[1], 0.62 * qe1[0], { c: 'c3', r: 7 });
    g.text(0, 0.82, tx`\(+1\)`, { small: true, c: 'c3', dy: 4 });
    g.text(0, -0.82, tx`\(-1\)`, { small: true, c: 'c3', dy: 4 });
    g.text(0, 1.21, T('identity', '恒等変換'), { small: true, c: 'c1', dy: 4 });
    g.text(0, -1.25, tx`\(q=${qTex(Math.cos(tq), Math.sin(tq))}\)`, { c: 'c3', dy: 4 });
  }
  function coverReadout(ctx, ang, untwist, full) {
    const tq = ang * DEG / 2;
    const back = Math.abs(ang % 360) < 0.5 || Math.abs(ang % 360 - 360) < 0.5;
    const sign = Math.cos(tq) > 0 ? '+1' : '−1';
    ctx.readout([{ k: T('rotation angle', '回転角'), v: `${fmt(ang, 0)}°`, tone: 'key' }, { k: T('orientation back to start?', '姿勢は元どおり？'), v: back ? T('yes', 'はい') : T('no', 'いいえ'), tone: back ? 'good' : undefined }, { k: T(tx`quaternion \(q\)`, tx`四元数 \(q\)`), v: tx`\(${qTex(Math.cos(tq), Math.sin(tq))}\)`, tone: back && sign === '−1' ? 'warn' : undefined }, { k: T('untwist', 'ほどき'), v: Math.abs(full - 720) < 1e-9 ? `${fmt(untwist * 100, 0)}%` : T('needs 720°', '720° が必要') }],
      Math.abs(ang - 720) < 1e-9 ? (untwist >= 0.999 ? T('The double twist is gone, and the block never turned on the way round: the 720° loop shrinks to a point.', '二重のねじれが消えました。ブロックは一周する間、一度も向きを変えていません。720° のループは一点に縮みます。') : T('Drag Untwist, or press Play: the block is carried once around behind the stand without turning, and the ribbon comes back flat.', '「ほどく」をドラッグするか再生を押してください。ブロックを向きを変えずにスタンドの後ろへ一周させると、リボンが平らになって戻ってきます。')) : Math.abs(ang - 360) < 1e-9 ? T(tx`The block looks exactly as it started, yet \(q=-1\) and the ribbon keeps a twist that no motion of the ribbon can remove.`, tx`ブロックは最初とまったく同じに見えますが \(q=-1\) で、リボンにはどう動かしても取れないねじれが残ります。`) : T('The block turns at the full angle; the SU(2) point turns at half the angle.', 'ブロックは全角度で回り、SU(2) の点は半分の角度で回ります。'));
  }
  D['double-cover'] = {
    three: true,
    render(ctx, v) {
      const st = frame3(ctx, T('A ribbon from a stand to a block with a brass top. Its two sides are colored differently so every twist shows. Drag to turn the view.', 'スタンドから真鍮の上面をもつブロックへ伸びるリボン。表と裏を色分けしているので、ねじれがすべて見えます。ドラッグで視点を回せます。'), T(tx`Rotation angle in \(SO(3)\) (outer) and the ribbon's path lifted to \(SU(2)\), projected on the plane of \(1\) and \(i\) (inner)`, tx`\(SO(3)\) の回転角（外側）と、\(SU(2)\) に持ち上げたリボンの経路を \(1\) と \(i\) の平面に射影したもの（内側）`));
      st.anim?.stop(); st.bar.replaceChildren();
      const full = v.angle, is720 = Math.abs(full - 720) < 1e-9;
      st.untwist ??= 0;
      if (!is720) st.untwist = 0;
      st.g2.replaceChildren();
      const g = L.fig(st.g2, { x: [-1.45, 1.45], y: [-1.35, 1.35], equal: true, axes: false, maxH: 340 });
      st.leg.replaceChildren();
      L.legend(st.leg, [{ kind: 'fill', c: 'c1', label: T('ribbon front', 'リボンの表') }, { kind: 'fill', c: 'c2', label: T('ribbon back', 'リボンの裏') }, { c: 'c1', label: T(tx`\(SO(3)\): angle \(\theta\)`, tx`\(SO(3)\)：角度 \(\theta\)`) }, { c: 'c3', label: T(tx`\(SU(2)\): angle \(\theta/2\)`, tx`\(SU(2)\)：角度 \(\theta/2\)`) }]);
      const draw = (ang, untwist) => {
        if (st.flat) { if (!st.ff || !st.ff.svg.isConnected) { st.v3.replaceChildren(); st.ff = L.fig(st.v3, { x: [-2.3, 2.3], y: [-1.5, 1.5], equal: true, axes: false, maxH: 400 }); orbit(st.ff, ctx); } coverFlat(st.ff, camera(st, -1.25, 0.5), ang, untwist); }
        else st.draw3d?.(ang, untwist);
        coverCircles(g, ang, untwist);
        coverReadout(ctx, ang, untwist, full);
      };
      st.draw = draw;
      // each movement starts and stops gently; unease is the inverse, so that Play resumes from the slider
      const ease = (x) => x * x * (3 - 2 * x), unease = (y) => 0.5 - Math.sin(Math.asin(1 - 2 * y) / 3);
      const T1 = Math.max(1, 3 * full / 360), T2 = is720 ? 5 : 0, DUR = T1 + T2;
      let inp = null;
      st.anim = L.animator(st.bar, (dt, t) => {
        const a = full * ease(L.clamp(t / T1, 0, 1)), u = is720 ? ease(L.clamp((t - T1) / Math.max(T2, 1e-9), 0, 1)) : 0;
        if (is720 && t > T1) { st.untwist = u; if (inp) inp.value = u; }
        st.frameArgs = [a, t >= T1 ? st.untwist : 0];
        draw(...st.frameArgs);
        return t < DUR;
      }, { autoplay: false, once: true, duration: DUR, initialT: T1 + (is720 ? unease(st.untwist) * T2 : 0), playLabel: is720 ? T('Turn twice, then untwist', '2回転してからほどく') : T('Turn the block', 'ブロックを回す') });
      if (is720) {
        const lab = L.h('label', 'lab-control', st.bar); lab.style.display = 'flex'; lab.style.gap = '8px'; lab.style.alignItems = 'center'; lab.style.margin = '4px 0 8px';
        lab.append(document.createTextNode(T('Untwist', 'ほどく')));
        inp = L.h('input', '', lab); inp.type = 'range'; inp.min = 0; inp.max = 1; inp.step = 0.01; inp.value = st.untwist; inp.style.flex = '1';
        inp.addEventListener('input', () => { st.anim?.stop(); st.untwist = Number(inp.value); draw(full, st.untwist); });
      }
      // chosen so that every position of the block on its way round, and the ribbon at rest, fill the same frame
      const far = ctx.host.clientWidth < 520 ? 1.28 : 1, aim = [1.15, 0, -0.33], eye = [aim[0] + 2.4 * far, -4.3 * far, aim[2] + 2.4 * far];   // a phone's frame is squarer
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.64, maxH: 460, camera: eye, target: aim, fov: 35,
        init(S) {
          st.flat = false;
          S.backdrop();                                        // an opaque paper sweep, so that the moving shadow leaves no trail
          const THREE = S.THREE, steel = S.mat('#c3c8ce', { metal: 0.95, rough: 0.28 }), dark = S.mat(S.dark ? '#6a7079' : '#3a3d42', { metal: 0.7, rough: 0.42 });
          const cyl = (r, h, m, p, seg = 48) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m); c.rotation.x = PI / 2; c.position.set(...p); c.castShadow = c.receiveShadow = true; return c; };
          const slab = (sz, m, p) => { const c = new THREE.Mesh(new THREE.BoxGeometry(...sz), m); c.position.set(...p); c.castShadow = c.receiveShadow = true; return c; };
          const TH = 0.006, BAR = 0.036;                       // half thickness allowed for the ribbon; clamp bar height
          // two bars that grip the ribbon between them, with a hex bolt at each side of it
          const grip = (g, x, w) => { for (const z of [-1, 1]) g.add(slab([w, 2 * HW + 0.17, BAR], steel, [x, 0, z * (TH + BAR / 2)])); for (const y of [-1, 1]) g.add(cyl(0.02, 2 * (TH + BAR) + 0.03, dark, [x, y * (HW + 0.045), 0], 6)); };
          const stand = new THREE.Group();
          stand.add(cyl(0.36, 0.05, dark, [0, 0, FLOOR + 0.025], 72), cyl(0.07, 0.05, steel, [0, 0, FLOOR + 0.075]), cyl(0.032, -TH - BAR - FLOOR - 0.1, steel, [0, 0, (FLOOR + 0.1 - TH - BAR) / 2]));
          grip(stand, 0.01, 0.13); S.add(stand);
          S._floorZ = FLOOR;

          const fn = (i, w) => { const G = st.belt || (st.belt = belt(0, 0)), k = Math.round(i), p = G.P[k], d = G.W[k]; return [p[0] + w * HW * d[0], p[1] + w * HW * d[1], p[2] + w * HW * d[2]]; };
          const K = BELT.N + 2, cloth = { u: [0, K], v: [-1, 1], nu: K, nv: 4, rough: 0.55, coat: 0.15, sheen: 0.5 };
          st.rf = S.surface(fn, { ...cloth, c: 'c1', sheenColour: 'c1', side: THREE.FrontSide });
          st.rb = S.surface(fn, { ...cloth, c: 'c2', sheenColour: 'c2', side: THREE.BackSide });
          // the block: maple with a brass plate let into its top, and a clamp on the face the ribbon enters
          const g = st.block = new THREE.Group(), grain = S.canvasTexture(256, 256, (a, b) => { const n = S.noise.fbm3(a * 2.2, b * 9, 3.1, 4), r = 0.5 + 0.5 * Math.sin((b * 5 + 2.6 * n) * L.TAU), f = S.noise.noise3(a * 6, b * 120, 7), t = 0.7 * r + 0.3 * f; return [206 - 34 * t, 164 - 38 * t, 108 - 36 * t]; }),
            wood = S.mat('#ffffff', { map: grain, rough: 0.5, coat: 0.25 }), brass = S.mat('#d9a520', { metal: 0.85, rough: 0.26 }), PL = 0.05;
          g.add(slab([2 * BHS, 2 * BHS, 2 * BHS - PL], wood, [0, 0, -PL / 2]), slab([2 * BHS, 2 * BHS, PL], brass, [0, 0, BHS - PL / 2]));
          grip(g, -BHS - 0.03, 0.06); S.add(g);
          st.draw3d = (ang, untwist) => {
            const G = st.belt = belt(ang, untwist), q = G.qe;
            st.rf.update(fn); st.rb.update(fn);
            g.position.set(...G.block); g.quaternion.set(q[1], q[2], q[3], q[0]);
            S.invalidate();
          };
        },
        update() { draw(...(st.frameArgs || [full, st.untwist])); },
        fallback() { st.flat = true; st.ff = null; L.setText(st.cap1, T('A ribbon from a stand to a block. Its two sides are colored differently so every twist shows. Drag to turn the view.', 'スタンドからブロックへ伸びるリボン。表と裏を色分けしているので、ねじれがすべて見えます。ドラッグで視点を回せます。')); draw(...(st.frameArgs || [full, st.untwist])); },
      });
      st.frameArgs = [full, st.untwist];
      draw(full, st.untwist);
    },
  };

  /* ---------- 3. the commutator ---------- */
  const CP0 = unit([0.62, 0.48, 0.62]);
  function commGeom(e) {
    const legs = [[[1, 0, 0], e], [[0, 1, 0], e], [[1, 0, 0], -e], [[0, 1, 0], -e]];
    let p = CP0;
    const legPts = legs.map(([ax, ang]) => { const pts = L.seq(41, (i) => mv(rot(ax, ang * i / 40), p)); p = pts[40]; return pts; });
    const Cm = commutator(e), end = mv(Cm, CP0);
    return { e, legPts, Cm, end, gap: norm(sub3(end, CP0)), ang: angleOf(Cm), ax: axisOf(Cm), zp: norm(cross([0, 0, 1], CP0)) };
  }
  function commSide(ctx, st, G) {
    const { e, gap, zp, ang, ax } = G, p0 = CP0;
    const tiltZ = Math.acos(L.clamp(Math.abs(ax[2]), 0, 1)) / DEG;
    st.g2.replaceChildren(); st.g3.replaceChildren();
    const gapOf = (x) => { const q = mv(commutator(x), p0); return norm(q.map((y, i) => y - p0[i])); };
    const yLo = zp * 0.7, yM = zp * 1.12;
    const g = L.fig(st.g2, { x: [Math.log10(0.02), Math.log10(1.5)], y: [yLo, yM], aspect: 0.54, maxH: 300, xlabel: tx`\(\varepsilon\)`, ylabel: T(tx`gap \(/\,\varepsilon^2\)`, tx`隙間 \(/\,\varepsilon^2\)`), ticksX: [[Math.log10(0.02), '0.02'], [Math.log10(0.05), '0.05'], [-1, '0.1'], [Math.log10(0.2), '0.2'], [Math.log10(0.5), '0.5'], [0, '1']] });
    g.hline(zp, { c: 'c4', w: 1.8, dash: '5 4' });
    g.text(Math.log10(0.021), zp, T(tx`prediction \(\lvert\hat{\mathbf z}\times\mathbf v\rvert=${fmt(zp, 3)}\)`, tx`予測 \(\lvert\hat{\mathbf z}\times\mathbf v\rvert=${fmt(zp, 3)}\)`), { anchor: 'start', dx: 4, dy: 15, small: true, c: 'c4' });
    g.line(L.sample(Math.log10(0.02), Math.log10(1.5), 160, (lx) => { const x = Math.pow(10, lx); return Math.max(yLo, gapOf(x) / (x * x)); }), { c: 'hl', w: 3.2 });
    g.vline(Math.log10(e), { c: 'hl', w: 1.2, dash: '2 3' });
    g.dot(Math.log10(e), Math.max(yLo, gap / (e * e)), { c: 'hl', r: 6.5 });
    g.hover((lx) => { const x = Math.pow(10, lx); if (x < 0.02 || x > 1.5) return null; const gg = gapOf(x); return { x: lx, y: gg / (x * x), text: `ε = ${fmt(x, 3)}  ${T('gap', '隙間')} = ${fmt(gg, 4)}  ÷ ε² = ${fmt(gg / (x * x), 3)}` }; });
    // the same loop close up, projected on the plane that touches the sphere at v and enlarged 1/epsilon times
    const up = unit(sub3([0, 0, 1], sc3(CP0, CP0[2]))), rt = cross(up, CP0), Q = (p) => { const d = sub3(p, CP0); return [dot(d, rt) / e, dot(d, up) / e]; };
    const all = G.legPts.flat().map(Q), mid = [0, 1].map((k) => (Math.min(...all.map((q) => q[k])) + Math.max(...all.map((q) => q[k]))) / 2);
    const z = L.fig(st.g3, { x: [mid[0] - 1.7, mid[0] + 1.7], y: [mid[1] - 0.95, mid[1] + 0.95], equal: true, axes: false, maxH: 230 }), cols = ['c1', 'c3', 'c1', 'c3'];
    const mids = G.legPts.map((pts) => Q(pts[20])), cen = [0, 1].map((k) => mids.reduce((s, q) => s + q[k], 0) / 4);
    G.legPts.forEach((pts, k) => {
      z.line(pts.map(Q), { c: cols[k], w: 3, op: k < 2 ? 1 : 0.5, arrow: true });
      const d = [mids[k][0] - cen[0], mids[k][1] - cen[1]], m = Math.hypot(d[0], d[1]) || 1;
      z.text(mids[k][0], mids[k][1], String(k + 1), { small: true, c: cols[k], dx: 14 * d[0] / m, dy: -14 * d[1] / m + 4 });
    });
    const qe = Q(G.end);
    if (Math.hypot(...qe) > 0.03) z.arrow([0, 0], qe, { c: 'hl', w: 2.6 });
    z.dot(0, 0, { c: 'ink', r: 5 }); z.dot(...qe, { c: 'hl', r: 5 });
    z.text(0, 0, T(tx`start \(\mathbf v\)`, tx`出発点 \(\mathbf v\)`), { small: true, anchor: 'start', dx: 10, dy: 2 });
    z.text(0, 0, T(tx`gap \(/\,\varepsilon=${fmt(gap / e, 3)}\)`, tx`隙間 \(/\,\varepsilon=${fmt(gap / e, 3)}\)`), { small: true, c: 'hl', anchor: 'start', dx: 10, dy: 21 });
    st.leg.replaceChildren();
    L.legend(st.leg, [{ c: 'c1', label: T(tx`rotations about \(x\) (1, then 3 undoes it)`, tx`\(x\) 軸まわりの回転（1、3 で戻す）`) }, { c: 'c3', label: T(tx`rotations about \(y\) (2, then 4)`, tx`\(y\) 軸まわりの回転（2、4 で戻す）`) }, { c: 'hl', label: T(tx`the gap left over, and gap \(/\,\varepsilon^2\)`, tx`残った隙間と 隙間 \(/\,\varepsilon^2\)`) }, { c: 'c4', dash: true, label: T(tx`\([Y,X]=-Z\): the leftover axis, and the \(\varepsilon^2\) prediction \(\lvert\hat{\mathbf z}\times\mathbf v\rvert\)`, tx`\([Y,X]=-Z\)：残った回転の軸と \(\varepsilon^2\) の予測 \(\lvert\hat{\mathbf z}\times\mathbf v\rvert\)`) }]);
    ctx.readout([{ k: T('gap', '隙間'), v: fmt(gap, 4), tone: 'key' }, { k: tx`\(\varepsilon^2\)`, v: fmt(e * e, 4) }, { k: T('leftover rotation angle', '残った回転の角度'), v: fmt(ang, 4) }, { k: T(tx`its axis, tilt from the \(z\) axis`, tx`その軸の \(z\) 軸からの傾き`), v: `${fmt(tiltZ, 1)}°` }, { k: T(tx`gap \(/\,\varepsilon^2\)`, tx`隙間 \(/\,\varepsilon^2\)`), v: fmt(gap / (e * e), 3) }, { k: tx`\(\lvert\hat{\mathbf z}\times\mathbf v\rvert\)`, v: fmt(zp, 3) }],
      e < 0.2 ? T(tx`At small \(\varepsilon\) the leftover rotation is almost exactly \(\varepsilon^2\) about the \(z\) axis, pointing down: the bracket \([Y,X]=-Z\), read off a picture.`, tx`\(\varepsilon\) が小さいと、残った回転はほぼ正確に下向きの \(z\) 軸まわりの \(\varepsilon^2\) です。括弧積 \([Y,X]=-Z\) を図から読み取れます。`) : T(tx`At larger \(\varepsilon\), third-order terms tilt the leftover axis away from \(z\) and the ratio drifts from \(\lvert\hat{\mathbf z}\times\mathbf v\rvert\).`, tx`\(\varepsilon\) が大きいと三次の項が残りの軸を \(z\) から傾け、比は \(\lvert\hat{\mathbf z}\times\mathbf v\rvert\) からずれます。`));
  }
  function commFlat(ctx, st, G) {
    const cam = camera(st, 0.55, 0.5), p0 = CP0, { legPts, end } = G;
    st.v3.replaceChildren();
    const f = L.fig(st.v3, { x: [-1.5, 1.5], y: [-1.45, 1.45], equal: true, axes: false, maxH: 420 });
    orbit(f, ctx);
    sphere(f, cam, 1);
    axes3(f, cam);
    const cols = ['c1', 'c3', 'c1', 'c3'];
    const cen2 = legPts.flat().map(cam.P).reduce((a, q) => [a[0] + q[0], a[1] + q[1]], [0, 0]).map((x) => x / (4 * 41));
    legPts.forEach((pts, k) => {
      curve3(f, cam, pts, { c: cols[k], w: 3, dash: k >= 2 ? '6 3' : '' }, { c: cols[k], w: 2, op: 0.5, dash: '2 3' });
      const mid = cam.P(pts[20]); const dxo = mid[0] - cen2[0], dyo = mid[1] - cen2[1], mo = Math.hypot(dxo, dyo) || 1;
      f.text(mid[0], mid[1], String(k + 1), { small: true, c: cols[k], dx: 14 * dxo / mo, dy: -14 * dyo / mo + 4, layer: 'over' });
    });
    f.dot(...cam.P(p0), { c: 'ink', r: 5, hollow: true });
    f.dot(...cam.P(end), { c: 'hl', r: 5 });
    f.line([cam.P(p0), cam.P(end)], { c: 'hl', w: 2.6, arrow: true, layer: 'over' });
    const sp = cam.P(p0); { const dxo = sp[0] - cen2[0], dyo = sp[1] - cen2[1], mo = Math.hypot(dxo, dyo) || 1; f.text(sp[0], sp[1], T('start', '出発'), { small: true, dx: 22 * dxo / mo, dy: -22 * dyo / mo + 4, layer: 'over' }); }
  }
  D.commutator = {
    three: true,
    render(ctx, v) {
      const st = frame3(ctx, T('Four rotations of the sphere that ought to cancel, applied to one point. Drag to turn the view.', '打ち消し合うはずの四つの回転を球面上の1点に施します。ドラッグで視点を回せます。'), T(tx`The ratio gap \(/\,\varepsilon^2\) against \(\varepsilon\) (log scale, vertical axis zoomed): it tends to \(\lvert\hat{\mathbf z}\times\mathbf v\rvert\) as \(\varepsilon\to0\)`, tx`比 隙間 \(/\,\varepsilon^2\) と \(\varepsilon\)（対数目盛、縦軸は拡大）。\(\varepsilon\to0\) で \(\lvert\hat{\mathbf z}\times\mathbf v\rvert\) に近づきます`));
      if (!st.g3 || !st.g3.isConnected) {
        L.h('p', 'lab-cap', st.c2, T(tx`The loop seen from above \(\mathbf v\), enlarged \(1/\varepsilon\) times. As \(\varepsilon\) shrinks, the sides keep their size and the opening closes in proportion to \(\varepsilon\).`, tx`\(\mathbf v\) の真上から見たループを \(1/\varepsilon\) 倍に拡大したもの。\(\varepsilon\) を小さくしても辺の大きさは変わらず、開いた口は \(\varepsilon\) に比例して閉じます。`));
        st.g3 = L.h('div', '', st.c2);
      }
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.86, maxH: 450, camera: [3.35, 2.35, 2.55], target: [0.05, 0.05, 0.02], fov: 34, shadows: false,
        init(S) {
          st.flat = false;
          glassSphere(S, 0.978);
          axes(S, 1.32, 0.008);
          st.legs = [0, 1, 2, 3].map((k) => S.tube([[0, 0, 0], [0, 0, 0.01]], { c: k < 2 ? (k % 2 ? 'c3' : 'c1') : pale(S, k % 2 ? 'c3' : 'c1', 0.4), r: 0.02 }));
          st.legL = [0, 1, 2, 3].map((k) => S.label(String(k + 1), [0, 0, 0], { small: true, c: k % 2 ? 'c3' : 'c1', align: 'middle' }));
          st.s0 = S.sphere(CP0, 0.04, { c: 'ink' });
          S.label(T(tx`start \(\mathbf v\)`, tx`出発点 \(\mathbf v\)`), add3(sc3(CP0, 1.2), [-0.05, 0.12, 0.16]), { small: true, to: CP0 });
          st.end = S.sphere(CP0, 0.04, { c: 'hl' });
          st.gapA = S.arrow(CP0, [0, 0, 0.01], { c: 'hl', r: 0.012 });
          st.axA = S.arrow([0, 0, 0], [0, 0, -1.25], { c: 'c4', r: 0.016 });
          st.axL = S.label(T('leftover axis', '残った回転の軸'), [0, 0, -1.35], { small: true, c: 'c4', align: 'end', dy: 4 });
        },
        update(S, vv) {
          const G = commGeom(vv.eps);
          G.legPts.forEach((pts, k) => {
            st.legs[k].update(pts);
            const m = pts[20], rad = sub3(m, CP0), out = norm(rad) > 1e-9 ? unit(rad) : [0, 0, 1];
            st.legL[k].set(add3(sc3(m, 1.04), sc3(out, 0.07))); st.legL[k].show(vv.eps >= 0.25);   // a tiny loop has no room for its numbers; the close-up carries them
          });
          st.end.at(G.end);
          st.gapA.set(CP0, sub3(G.end, CP0));
          st.axA.set([0, 0, 0], sc3(G.ax, 1.25)); st.axL.set(add3(sc3(G.ax, 1.3), [0.1, -0.16, -0.06])); st.axL.point(sc3(G.ax, 1.22));
          commSide(ctx, st, G);
        },
        fallback(c, vv) { st.flat = true; const G = commGeom(vv.eps); commFlat(c, st, G); commSide(c, st, G); },
      });
      if (!st.__v3 && !st.flat) commSide(ctx, st, commGeom(v.eps));
    },
  };
})();

/* ---------- experiments 4 to 6: the SO(3) ball and the SU(2) lift, BCH, representations of sl(2) ---------- */
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = window.LabDefs = window.LabDefs || {};
  const PI = Math.PI, tx = String.raw;
  const M0 = window.LabModels['lie-groups'];
  const qmul = (a, b) => [a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2], a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1], a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]];
  const quat = (n, th) => [Math.cos(th / 2), Math.sin(th / 2) * n[0], Math.sin(th / 2) * n[1], Math.sin(th / 2) * n[2]];
  const qrot = (q, v) => { const p = qmul(qmul(q, [0, v[0], v[1], v[2]]), [q[0], -q[1], -q[2], -q[3]]); return [p[1], p[2], p[3]]; };

  /* ---------- 4. loops in SO(3) drawn in the ball of rotation vectors, lifted to SU(2) ---------- */
  // turns = 1: a full turn about an axis that swings by u*pi along the way (never contractible).
  // turns = 2: two full turns, deformed by u exactly as in the ribbon experiment (the constant loop at u = 1).
  const loopQ = (turns, u, s) => {
    if (turns === 2) return M0.ribbonQ(s, 720, u);
    const a = u * PI * s;
    return quat([Math.cos(a), Math.sin(a), 0], 2 * PI * s);
  };
  // rotation vector scaled so that the ball of radius pi becomes the unit ball; q and -q give the same point
  const toBall = (q) => {
    let [w, x, y, z] = q; if (w < 0) { w = -w; x = -x; y = -y; z = -z; }
    const v = Math.hypot(x, y, z); if (v < 1e-12) return [0, 0, 0];
    const th = 2 * Math.atan2(v, w); return [x / v * th / PI, y / v * th / PI, z / v * th / PI];
  };
  const NS = 480;
  function loopGeom(turns, u) {
    const qs = L.seq(NS + 1, (i) => loopQ(turns, u, i / NS));
    const pts = qs.map(toBall), pieces = [[pts[0]]], cross = [];
    for (let i = 1; i <= NS; i++) {
      if (Math.sign(qs[i][0]) !== Math.sign(qs[i - 1][0]) && Math.abs(qs[i][0] - qs[i - 1][0]) > 0) {
        // the continuous lift crosses w = 0: the ball path leaves through the sphere and re-enters at the antipode
        const t = qs[i - 1][0] / (qs[i - 1][0] - qs[i][0]);
        const q = qs[i - 1].map((x, k) => x + (qs[i][k] - x) * t), v = Math.hypot(q[1], q[2], q[3]) || 1;
        const b = [q[1] / v, q[2] / v, q[3] / v];
        const exit = Math.hypot(...pts[i - 1].map((x, k) => x - b[k])) < Math.hypot(...pts[i - 1].map((x, k) => x + b[k])) ? b : b.map((x) => -x);
        pieces[pieces.length - 1].push(exit);
        pieces.push([exit.map((x) => -x)]);
        cross.push({ s: (i - 1 + t) / NS, p: exit });
      }
      pieces[pieces.length - 1].push(pts[i]);
    }
    return { qs, pts, pieces, cross, end: qs[NS][0] };
  }
  const angleAt = (q) => 2 * Math.acos(L.clamp(Math.abs(q[0]), 0, 1));
  const tw = (s) => L.clamp(Math.round(s * 100), 0, 100);

  function ballSide(ctx, st, G, s) {
    if (!st.side || !st.side.svg.isConnected) {
      st.g2.replaceChildren();
      const g = st.side = L.fig(st.g2, { x: [-0.03, 1.03], y: [-1.38, 1.38], aspect: 0.72, maxH: 330, xlabel: T(tx`position along the loop \(s\)`, tx`ループ上の位置 \(s\)`), ticksX: [[0, '0'], [0.5, '0.5'], [1, '1']], ticksY: [[-1, '−1'], [0, '0'], [1, '1']] });
      g.hline(0, { c: 'muted', w: 1 });
      g.line(G.qs.map((q, i) => [i / NS, -q[0]]), { c: 'muted', w: 1.4, dash: '4 3', layer: 'under' });
      g.line(G.qs.map((q, i) => [i / NS, q[0]]), { c: 'c1', w: 2.6, layer: 'main' });
      G.cross.forEach((c) => g.dot(c.s, 0, { c: 'c2', r: 5.5, layer: 'main' }));
      g.dot(0, 1, { c: 'ink', r: 4.5, layer: 'main' });
      g.dot(1, G.end, { c: G.end > 0 ? 'c3' : 'c2', r: 7, layer: 'main' });
      g.text(1, G.end, G.end > 0 ? tx`\(q=+1\)` : tx`\(q=-1\)`, { anchor: 'end', dx: -10, dy: G.end > 0 ? -9 : 18, layer: 'main', c: 'ink' });
    }
    const g = st.side; g.clear('over');
    const i = Math.round(s * NS), w = G.qs[i][0];
    g.seg([s, -1.38], [s, 1.38], { c: 'hl', w: 1.4, op: 0.8, dash: '4 3', layer: 'over' });
    g.dot(s, w, { c: 'hl', r: 6.5, layer: 'over' });
  }
  function ballReadout(ctx, G, s, turns) {
    const q = G.qs[Math.round(s * NS)], n = G.cross.length;
    ctx.readout([
      { k: T('crossings of the sphere', '球面を横切る回数'), v: String(n), tone: 'key' },
      { k: T(tx`lift ends at`, tx`持ち上げの終点`), v: G.end > 0 ? tx`\(+1\)` : tx`\(-1\)`, tone: G.end > 0 ? 'good' : 'warn' },
      { k: T(tx`class in \(\pi_1(SO(3))=\mathbb Z/2\)`, tx`\(\pi_1(SO(3))=\mathbb Z/2\) の類`), v: n % 2 ? '1' : '0' },
      { k: T(tx`rotation angle at \(s\)`, tx`\(s\) での回転角`), v: `${fmt(angleAt(q) * 180 / PI, 1)}°` },
    ], n % 2 ? T(tx`An odd number of crossings: the lift to \(SU(2)\) ends at \(-1\), and no deformation of the loop can change the parity, so the loop cannot shrink to a point.`, tx`横切る回数が奇数です。\(SU(2)\) への持ち上げは \(-1\) で終わり、ループをどう変形しても偶奇は変わらないので、一点に縮めることはできません。`)
      : turns === 2 && n === 0 ? T(tx`The loop no longer reaches the sphere and can be pulled into the identity at the center: the double turn is contractible.`, tx`ループはもう球面に届かず、中心の恒等変換へ引き込めます。2回転は可縮です。`)
        : T(tx`An even number of crossings: the lift closes at \(+1\). Keep deforming and the crossings cancel in pairs.`, tx`横切る回数が偶数で、持ち上げは \(+1\) で閉じます。変形を続けると、横切る点は対になって消えます。`));
  }
  const FA = -0.68, FE = 0.43, FR = [-Math.sin(FA), Math.cos(FA), 0], FU = [-Math.cos(FA) * Math.sin(FE), -Math.sin(FA) * Math.sin(FE), Math.cos(FE)];
  const FP = (p) => [p[0] * FR[0] + p[1] * FR[1], p[0] * FU[0] + p[1] * FU[1] + p[2] * FU[2]];
  function ballFlat(ctx, st, G, s) {
    st.v3.replaceChildren();
    const P = FP;
    const f = st.ff = L.fig(st.v3, { x: [-1.5, 1.5], y: [-1.3, 1.3], equal: true, axes: false, maxH: 400 });
    f.circle(0, 0, 1, { c: 'ink', w: 1.2, op: 0.55 });
    f.line(L.seq(97, (i) => P([Math.cos(i * L.TAU / 96), Math.sin(i * L.TAU / 96), 0])), { c: 'muted', w: 0.8, op: 0.45, dash: '3 3', layer: 'under' });
    G.pieces.forEach((pc) => f.line(pc.map(P), { c: 'c1', w: 2.6 }));
    G.cross.forEach((c) => { f.seg(P(c.p), P(c.p.map((x) => -x)), { c: 'c2', w: 1, dash: '2 3', op: 0.7, layer: 'main' }); f.dot(...P(c.p), { c: 'c2', r: 5, layer: 'main' }); f.dot(...P(c.p.map((x) => -x)), { c: 'c2', r: 5, hollow: true, layer: 'main' }); });
    f.dot(0, 0, { c: 'ink', r: 4, layer: 'main' }); f.text(0, 0, tx`\(I\)`, { dx: -12, dy: 20, layer: 'main' });
  }
  D['lie-so3-ball'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1, '');
        st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2, '');
        st.g2 = L.h('div', '', st.c2);
        st.bar = L.h('div', '', st.frame);
        st.leg = L.h('div', '', st.frame);
        L.legend(st.leg, [{ c: 'c1', label: T('the loop in the ball of rotation vectors', '回転ベクトルの球の中のループ') }, { kind: 'dot', c: 'c2', label: T('exit and re-entry: antipodes are the same rotation', '出口と再入口：対蹠点は同じ回転') }, { kind: 'dot', c: 'hl', label: T(tx`the rotation at position \(s\)`, tx`位置 \(s\) の回転`) }, { c: 'c1', label: T(tx`real part \(w\) of the lift to \(SU(2)\)`, tx`\(SU(2)\) への持ち上げの実部 \(w\)`) }, { c: 'muted', dash: true, label: T(tx`the other lift, \(-q\)`, tx`もう一つの持ち上げ \(-q\)`) }]);
      }
      L.setText(st.cap2, T(tx`The lift \(q(s)\) to the unit quaternions \(SU(2)=S^3\): its real part \(w=\cos(\theta/2)\). Each zero of \(w\) is one crossing of the sphere.`, tx`単位四元数 \(SU(2)=S^3\) への持ち上げ \(q(s)\) の実部 \(w=\cos(\theta/2)\)。\(w\) の零点ひとつが球面の横断ひとつに対応します。`));
      const turns = Math.round(v.turns), u = v.untwist, G = st.G = loopGeom(turns, u);
      st.side = null;
      const place = (s) => {
        st.s = s;
        const i = Math.round(s * NS), p = G.pts[i], q = G.qs[i];
        if (st.flat) { if (st.ff) { st.ff.clear('over'); st.ff.dot(...FP(p), { c: 'hl', r: 7, layer: 'over' }); } }
        else if (st.mk) {
          st.mk.at(p); st.hd?.at(p);
          [[1, 0, 0], [0, 1, 0], [0, 0, 1]].forEach((e, k) => st.tri[k].set(p, qrot(q, e).map((x) => x * 0.26)));
        }
        ballSide(ctx, st, G, s);
        ballReadout(ctx, G, s, turns);
      };
      st.anim?.stop(); st.bar.replaceChildren();
      st.anim = L.animator(st.bar, (dt, t) => { const s = Math.min(1, t / 5); place(s); return s < 1; }, { autoplay: false, once: true, duration: 5, initialT: 5 * v.pos / 100, playLabel: T('Travel once around the loop', 'ループを一周する') });
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.8, maxH: 460, camera: [3.2, -2.6, 1.9], target: [0, 0, 0.04], fov: 32, shadows: false,
        init(S) {
          st.flat = false;
          L.setText(st.cap1, T(tx`\(SO(3)\) as the ball of radius \(\pi\): the point \(\theta\mathbf n\) is the turn by \(\theta\) about \(\mathbf n\), and antipodal points of the sphere are the same rotation. Drag the gold rotation along its loop; drag elsewhere to turn the view.`, tx`半径 \(\pi\) の球としての \(SO(3)\)。点 \(\theta\mathbf n\) は \(\mathbf n\) のまわりの角 \(\theta\) の回転で、球面の対蹠点は同じ回転です。金色の回転をループに沿ってドラッグし、それ以外の場所をドラッグすると視点が回ります。`));
          M0.scene.glassSphere(S, 1);
          S.sphere([0, 0, 0], 0.04, { c: 'ink' });
          S.label(tx`\(I\)`, [0, 0, 0], { math: true, align: 'end', dx: -4, dy: 24 });
          S.label(T(tx`turns by \(\pi\)`, tx`角 \(\pi\) の回転`), [0.42, -0.42, 1.16], { small: true, c: 'muted', align: 'middle', to: [0.42, -0.42, 0.8046] });
          st.tubes = L.seq(8, () => S.tube([], { c: 'c1', r: 0.022 }));
          st.xp = S.points([], { c: 'c2', r: 0.045, max: 16 });
          st.xl = L.seq(4, () => S.tube([], { c: M0.scene.pale(S, 'c2', 0.35), r: 0.006 }));
          st.mk = S.sphere([0, 0, 0], 0.05, { c: 'hl' });
          st.tri = ['c2', 'c3', 'c4'].map((c) => S.arrow([0, 0, 0], [0.2, 0, 0], { c, r: 0.012 }));
          st.hd = S.handle([0, 0, 0], {
            r: 0.07, facing: true,
            onDrag: (p) => {
              const P = st.G.pts; let best = 0, bd = Infinity;
              P.forEach((x, i) => { const d = (x[0] - p.x) ** 2 + (x[1] - p.y) ** 2 + (x[2] - p.z) ** 2; if (d < bd) { bd = d; best = i; } });
              ctx.set('pos', tw(best / NS));
              return P[best];
            },
          });
        },
        update(S, vv) {
          const g = st.G;
          st.tubes.forEach((tb, k) => tb.update(g.pieces[k] && g.pieces[k].length > 1 ? g.pieces[k].map((p) => { const d = Math.hypot(...p); return d > 0.955 ? p.map((x) => 0.955 * x / d) : p; }) : []));
          st.xp.update(g.cross.flatMap((c) => [c.p.map((x) => 0.955 * x), c.p.map((x) => -0.955 * x)]));
          st.xl.forEach((tb, k) => { const c = g.cross[k]; tb.update(c ? [c.p.map((x) => 0.955 * x), c.p.map((x) => -0.955 * x)] : []); });
          place(vv.pos / 100);
        },
        fallback(c, vv) {
          st.flat = true;
          L.setText(st.cap1, T(tx`\(SO(3)\) as the ball of radius \(\pi\), seen obliquely: antipodal points of the sphere are the same rotation, so the loop leaves at one orange dot and re-enters at the hollow one opposite.`, tx`斜めから見た半径 \(\pi\) の球としての \(SO(3)\)。球面の対蹠点は同じ回転なので、ループは橙の点で出て、反対側の白抜きの点から戻ります。`));
          ballFlat(c, st, st.G, vv.pos / 100); place(vv.pos / 100);
        },
      });
      if (!st.__v3 && !st.flat) place(v.pos / 100);
    },
  };

  /* ---------- 5. one-parameter subgroups and the Baker-Campbell-Hausdorff series in sl(2, R) ---------- */
  const m2 = (A, B) => [[A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]], [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]]];
  const add2 = (A, B, b = 1) => A.map((r, i) => r.map((x, j) => x + b * B[i][j]));
  const sc2 = (A, s) => A.map((r) => r.map((x) => x * s));
  const br = (A, B) => add2(m2(A, B), m2(B, A), -1);
  const nrm2 = (A) => Math.hypot(A[0][0], A[0][1], A[1][0], A[1][1]);
  const ap2 = (A, p) => [A[0][0] * p[0] + A[0][1] * p[1], A[1][0] * p[0] + A[1][1] * p[1]];
  // exponential of a traceless 2x2 matrix: Z^2 = d I with d = -det Z
  const expm2 = (Z) => {
    const d = Z[0][0] * Z[0][0] + Z[0][1] * Z[1][0], r = Math.sqrt(Math.abs(d));
    const c = d > 1e-14 ? Math.cosh(r) : d < -1e-14 ? Math.cos(r) : 1, k = d > 1e-14 ? Math.sinh(r) / r : d < -1e-14 ? Math.sin(r) / r : 1;
    return [[c + k * Z[0][0], k * Z[0][1]], [k * Z[1][0], c + k * Z[1][1]]];
  };
  // the real logarithm in sl(2, R) of M in SL(2, R) with trace > -2 (null otherwise)
  const logm2 = (M) => {
    const h = (M[0][0] + M[1][1]) / 2, N = add2(M, [[h, 0], [0, h]], -1);
    if (h <= -1) return null;
    if (Math.abs(h - 1) < 1e-12) return N;
    const k = h > 1 ? Math.acosh(h) / Math.sinh(Math.acosh(h)) : Math.acos(h) / Math.sin(Math.acos(h));
    return sc2(N, k);
  };
  const BCH_A = [[0.5, 0.4], [0, -0.5]];
  const BCH_B = [[[0, -1], [1, 0]], [[0, 1], [0, 0]], [[0, 0.5], [0.5, 0]]];
  // partial sums of BCH: Z1 = X + Y, Z2 adds [X, Y]/2, Z3 adds ([X, [X, Y]] + [Y, [Y, X]])/12
  const bchTerms = (X, Y) => {
    const Z1 = add2(X, Y), XY = br(X, Y), Z2 = add2(Z1, sc2(XY, 0.5));
    const Z3 = add2(Z2, sc2(add2(br(X, XY), br(Y, br(Y, X))), 1 / 12));
    return [Z1, Z2, Z3];
  };
  const bchErr = (kind, s) => {
    const X = sc2(BCH_A, s), Y = sc2(BCH_B[kind], s), Z = logm2(m2(expm2(X), expm2(Y)));
    if (!Z) return null;
    return bchTerms(X, Y).map((Zk) => nrm2(add2(Zk, Z, -1)));
  };
  D['lie-bch'] = {
    render(ctx, v) {
      const st = ctx.state, kind = Math.round(v.kind), s = v.s;
      st.p ??= [1.4, 0.6];
      const X = sc2(BCH_A, s), Y = sc2(BCH_B[kind], s), eX = expm2(X), eY = expm2(Y), M = m2(eX, eY), Z = logm2(M), Zs = bchTerms(X, Y), p = st.p;
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Orbits of one-parameter subgroups \(t\mapsto e^{tW}p\), \(0\le t\le1\). First \(e^{tY}\) (teal), then \(e^{tX}\) (blue) reach \(e^Xe^Yp\). Drag \(p\).`, tx`1パラメータ部分群の軌道 \(t\mapsto e^{tW}p\)（\(0\le t\le1\)）。まず \(e^{tY}\)（青緑）、次に \(e^{tX}\)（青）で \(e^Xe^Yp\) に着きます。\(p\) をドラッグできます。`));
      const orbit = (W, q, n = 60) => L.seq(n + 1, (i) => ap2(expm2(sc2(W, i / n)), q));
      const pY = orbit(Y, p), pXY = orbit(X, pY[pY.length - 1]), target = ap2(M, p);
      const oZ = Zs.map((Zk) => orbit(Zk, p));
      const all = [p, ...pY, ...pXY, ...oZ.flat()];
      const xs = all.map((q) => q[0]), ys = all.map((q) => q[1]);
      const need = 0.7 * Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) + 0.02, R = [0.08, 0.12, 0.2, 0.3, 0.5, 0.75, 1, 1.5, 2, 3, 4, 6, 9].find((h) => h >= need) || 9, q4 = (x) => Math.round(x * 4 / R) * R / 4;
      const cx = q4((Math.min(...xs) + Math.max(...xs)) / 2), cy = q4((Math.min(...ys) + Math.max(...ys)) / 2);
      const f = L.fig(c1, { x: [cx - R, cx + R], y: [cy - R, cy + R], equal: true, maxH: 400, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
      f.line(oZ[0], { c: 'c2', w: 1.6, dash: '5 3' });
      f.line(oZ[1], { c: 'c4', w: 1.6, dash: '2 3' });
      f.line(oZ[2], { c: 'muted', w: 1.4 });
      f.line(pY, { c: 'c3', w: 3, arrow: true });
      f.line(pXY, { c: 'c1', w: 3, arrow: true });
      [[oZ[0], 'c2'], [oZ[1], 'c4'], [oZ[2], 'muted']].forEach(([o, c]) => f.dot(...o[o.length - 1], { c, r: 4.5 }));
      f.dot(...target, { c: 'hl', r: 7 });
      // the label goes to the side of the target that the orbits leave free
      const tp = [f.X(target[0]), f.Y(target[1])], near = [...all, p].map((q) => [f.X(q[0]) - tp[0], f.Y(q[1]) - tp[1]]);
      const room = [[38, 0], [-38, 0], [34, 20], [-34, 20], [34, -20], [-34, -20], [0, 26], [0, -24]].map((d) => {
        const inside = tp[0] + d[0] > f.X(cx - R) + 30 && tp[0] + d[0] < f.X(cx + R) - 30 && tp[1] + d[1] < f.Y(cy - R) - 8 && tp[1] + d[1] > f.Y(cy + R) + 8;
        return { d, m: inside ? Math.min(60, ...near.map((q) => Math.hypot(Math.max(0, Math.abs(q[0] - d[0]) - 26), Math.max(0, Math.abs(q[1] - d[1]) - 9)))) : -1 };
      }).reduce((a, b) => (b.m > a.m + 0.5 ? b : a)).d;
      f.text(...target, tx`\(e^Xe^Yp\)`, { dx: room[0], dy: room[1] + 5, anchor: 'middle' });
      f.handle(p[0], p[1], { c: 'ink', label: tx`\(p\)`, bounds: [cx - R * 0.95, cx + R * 0.95, cy - R * 0.95, cy + R * 0.95], onDrag: (x, y) => { st.p = [x, y]; ctx.redraw(); } });
      // right: errors of the partial sums against the exact logarithm, log-log
      L.h('p', 'lab-cap', c2, T(tx`Error \(\lVert Z_k-\log(e^Xe^Y)\rVert\) against the scale \(s\) (both logarithmic). The slopes are the orders \(k+1\).`, tx`誤差 \(\lVert Z_k-\log(e^Xe^Y)\rVert\) とスケール \(s\)（両対数）。傾きが次数 \(k+1\) です。`));
      const ss = L.seq(60, (i) => 0.02 * Math.pow(1.5 / 0.02, i / 59));
      const E = ss.map((x) => [x, bchErr(kind, x)]).filter((e) => e[1]);
      const g = L.fig(c2, { x: [Math.log10(0.02), Math.log10(1.5)], y: [-9, 1], aspect: 0.78, maxH: 360, xlabel: tx`\(s\)`, ticksX: [[Math.log10(0.02), '0.02'], [-1, '0.1'], [0, '1']], ticksY: [[-8, '10⁻⁸'], [-6, '10⁻⁶'], [-4, '10⁻⁴'], [-2, '10⁻²'], [0, '1']] });
      const lg = (x) => Math.max(-9, Math.log10(Math.max(x, 1e-12)));
      ['c2', 'c4', 'muted'].forEach((c, k) => g.line(E.filter(([, e]) => e[k] >= 1e-9).map(([x, e]) => [Math.log10(x), lg(e[k])]), { c, w: 2.2, dash: k === 0 ? '5 3' : k === 1 ? '2 3' : false }));
      g.vline(Math.log10(s), { c: 'hl', w: 1.4 });
      const e = bchErr(kind, s);
      if (e) e.forEach((x, k) => g.dot(Math.log10(s), lg(x), { c: ['c2', 'c4', 'muted'][k], r: 5 }));
      const slope = (k) => { const a = bchErr(kind, 0.04), b = bchErr(kind, 0.08); return Math.log2(b[k] / a[k]); };
      L.legend(ctx.host, [{ c: 'c3', label: tx`\(e^{tY}p\)` }, { c: 'c1', label: tx`\(e^{tX}e^Yp\)` }, { c: 'c2', dash: '5 3', label: tx`\(Z_1=X+Y\)` }, { c: 'c4', dash: '2 3', label: tx`\(Z_2=Z_1+\tfrac12[X,Y]\)` }, { c: 'muted', label: tx`\(Z_3\)` }, { kind: 'dot', c: 'hl', label: tx`\(e^{Z}p=e^Xe^Yp\)` }]);
      ctx.readout([
        { k: tx`\(\lVert[X,Y]\rVert\)`, v: fmt(nrm2(br(X, Y)), 3), tone: 'key' },
        { k: T(tx`errors of \(Z_1,Z_2,Z_3\)`, tx`\(Z_1,Z_2,Z_3\) の誤差`), v: e ? e.map((x) => fmt(x, 2)).join(', ') : T('no real log', '実の対数なし') },
        { k: T('measured orders', '測った次数'), v: [0, 1, 2].map((k) => fmt(slope(k), 1)).join(', ') },
        { k: tx`\(\operatorname{tr}(e^Xe^Y)\)`, v: fmt(M[0][0] + M[1][1], 4) },
      ], Z ? T(tx`The exact \(Z=\log(e^Xe^Y)\) is computed in closed form. \(X+Y\) misses it by \(\tfrac12[X,Y]\), a second-order term; each correction made of brackets gains one order.`, tx`厳密な \(Z=\log(e^Xe^Y)\) は閉じた式で計算しています。\(X+Y\) は二次の項 \(\tfrac12[X,Y]\) だけずれ、括弧積でできた補正を一つ加えるごとに次数が一つ上がります。`)
        : T(tx`Here \(\operatorname{tr}(e^Xe^Y)\le-2\): the product has no real logarithm, and the series cannot converge to one.`, tx`ここでは \(\operatorname{tr}(e^Xe^Y)\le-2\) で、積は実の対数をもたず、級数がそれに収束することはありません。`));
    },
  };

  /* ---------- 6. the irreducible representations of sl(2) and the adjoint representation ---------- */
  // basis v_0..v_n: H v_k = (n - 2k) v_k, F v_k = v_{k+1}, E v_k = k (n - k + 1) v_{k-1}
  const sl2Rep = (n) => {
    const z = () => L.seq(n + 1, () => L.seq(n + 1, () => 0)), H = z(), E = z(), F = z();
    for (let k = 0; k <= n; k++) { H[k][k] = n - 2 * k; if (k < n) F[k + 1][k] = 1; if (k > 0) E[k - 1][k] = k * (n - k + 1); }
    return { H, E, F };
  };
  const mmN = (A, B) => A.map((r) => B[0].map((_, j) => r.reduce((s, x, k) => s + x * B[k][j], 0)));
  const subN = (A, B, b = 1) => A.map((r, i) => r.map((x, j) => x + b * B[i][j]));
  const brN = (A, B) => subN(mmN(A, B), mmN(B, A), -1);
  const casimir = (R) => { const H2 = mmN(R.H, R.H); return subN(subN(mmN(R.E, R.F), mmN(R.F, R.E)), H2.map((r) => r.map((x) => x / 2))); };
  const maxAbs = (A) => Math.max(...A.flat().map(Math.abs));
  const OPS = ['H', 'E', 'F', 'C'];
  D['lie-sl2-reps'] = {
    render(ctx, v) {
      const n = Math.round(v.n), op = Math.round(v.op), R = sl2Rep(n), C = casimir(R);
      const Mx = [R.H, R.E, R.F, C][op];
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const adj = n === 2;
      L.h('p', 'lab-cap', c1, adj ? T(tx`The weights of \(V_2\), the adjoint representation: \(\mathfrak{sl}_2\) acting on itself by \(\operatorname{ad}_X(Y)=[X,Y]\), with basis \(v_0=E\), \(v_1=-H\), \(v_2=-2F\).`, tx`\(V_2\) のウェイト。随伴表現 \(\operatorname{ad}_X(Y)=[X,Y]\) で \(\mathfrak{sl}_2\) が自分自身に作用し、基底は \(v_0=E\)、\(v_1=-H\)、\(v_2=-2F\) です。`)
        : T(tx`The weights of \(V_{${n}}\): \(H\) multiplies \(v_k\) by \(${n}-2k\), \(E\) moves up the ladder by \(2\) and \(F\) moves down by \(2\).`, tx`\(V_{${n}}\) のウェイト。\(H\) は \(v_k\) を \(${n}-2k\) 倍し、\(E\) ははしごを \(2\) 上へ、\(F\) は \(2\) 下へ動かします。`));
      const W = Math.max(n, 2) + 1.2;
      const f = L.fig(c1, { x: [-W, W], y: [-2.15, 2.25], aspect: 0.62, maxH: 320, axes: false });
      f.seg([-W + 0.3, 0], [W - 0.3, 0], { c: 'muted', w: 1 });
      for (let k = 0; k <= n; k++) {
        const x = n - 2 * k;
        f.dot(x, 0, { c: op === 0 || op === 3 ? 'hl' : 'ink', r: 7 });
        f.text(x, 0, tx`\(${x}\)`, { dy: 24, small: true, layer: 'main' });
        f.text(x, 0, tx`\(v_{${k}}\)`, { dy: -14, small: true, c: 'muted', layer: 'main' });
        if (k > 0) {
          const a = n - 2 * k, b = a + 2, cE = k * (n - k + 1);
          f.line(L.seq(21, (i) => { const t = i / 20; return [a + 0.25 + (b - a - 0.5) * t, 0.72 + 0.7 * Math.sin(PI * t)]; }), { c: 'c1', w: op === 1 ? 2.6 : 1.2, op: op === 1 ? 1 : 0.35, arrow: true });
          f.text((a + b) / 2, 1.42, tx`\(${cE}\)`, { dy: -6, small: true, c: 'c1', layer: 'main' });
          f.line(L.seq(21, (i) => { const t = i / 20; return [b - 0.25 - (b - a - 0.5) * t, -0.72 - 0.7 * Math.sin(PI * t)]; }), { c: 'c3', w: op === 2 ? 2.6 : 1.2, op: op === 2 ? 1 : 0.35, arrow: true });
          f.text((a + b) / 2, -1.42, tx`\(1\)`, { dy: 17, small: true, c: 'c3', layer: 'main' });
        }
      }
      // right: the matrix of the chosen operator
      L.h('p', 'lab-cap', c2, T(tx`The matrix of \(${OPS[op]}\) in the basis \(v_0,\dots,v_{${n}}\)` + (op === 3 ? tx`: \(C=EF+FE+\tfrac12H^2\) is a multiple of the identity.` : '.'), tx`基底 \(v_0,\dots,v_{${n}}\) での \(${OPS[op]}\) の行列` + (op === 3 ? tx`。\(C=EF+FE+\tfrac12H^2\) は単位行列の定数倍です。` : '。')));
      const N = n + 1, hd = 0.09 * N, g = L.fig(c2, { x: [-hd, N], y: [0, N + hd], equal: true, axes: false, maxH: 330 });
      const big = Math.max(1, maxAbs(Mx));
      for (let k = 0; k < N; k++) { g.text(k + 0.5, N, tx`\(v_{${k}}\)`, { dy: -6, small: true, c: 'muted', layer: 'main' }); g.text(-hd / 2, N - 0.5 - k, tx`\(v_{${k}}\)`, { dy: 4, small: true, c: 'muted', layer: 'main' }); }
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        const x = Mx[i][j];
        g.rect(j, N - 1 - i, 1, 1, { c: x > 0 ? 'pos' : x < 0 ? 'neg' : 'muted', fo: x ? 0.18 + 0.6 * Math.abs(x) / big : 0.04, w: 0.6, op: 0.5 });
        if (x || N <= 5) { const t = g.text(j + 0.5, N - 0.5 - i, String(Math.round(x * 100) / 100), { dy: 4, small: N > 6, c: x ? 'ink' : 'muted', layer: 'main' }); if (t && t.style) t.style.stroke = 'none'; }
      }
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`\(E\): up by \(2\), coefficient \(k(n-k+1)\)`, tx`\(E\)：\(2\) 上へ、係数 \(k(n-k+1)\)`) }, { c: 'c3', label: T(tx`\(F\): down by \(2\), coefficient \(1\)`, tx`\(F\)：\(2\) 下へ、係数 \(1\)`) }, { kind: 'dot', c: 'ink', label: T(tx`weight vectors \(v_k\)`, tx`ウェイトベクトル \(v_k\)`) }]);
      const e1 = maxAbs(subN(brN(R.E, R.F), R.H, -1)), e2 = maxAbs(subN(brN(R.H, R.E), R.E, -2)), e3 = maxAbs(subN(brN(R.H, R.F), R.F, 2));
      ctx.readout([
        { k: T('dimension', '次元'), v: tx`\(${N}\)`, tone: 'key' },
        { k: T('Casimir eigenvalue', 'カシミール固有値'), v: tx`\(\tfrac12 n(n+2)=${fmt(n * (n + 2) / 2, 3)}\)` },
        { k: T('error in the three relations', '3つの関係式の誤差'), v: fmt(e1 + e2 + e3, 2), tone: e1 + e2 + e3 < 1e-9 ? 'good' : 'warn' },
        { k: tx`\(\operatorname{tr}H\)`, v: String(R.H.reduce((s, r, i) => s + r[i], 0)) },
      ], adj ? T(tx`For \(n=2\) the matrices of \(H\), \(E\), \(F\) are exactly \(\operatorname{ad}_H\), \(\operatorname{ad}_E\), \(\operatorname{ad}_F\): for example \([H,E]=2E\) says that \(E\) has weight \(2\).`, tx`\(n=2\) では \(H\)、\(E\)、\(F\) の行列はちょうど \(\operatorname{ad}_H\)、\(\operatorname{ad}_E\)、\(\operatorname{ad}_F\) です。たとえば \([H,E]=2E\) は \(E\) のウェイトが \(2\) であることを意味します。`)
        : T(tx`The relations \([H,E]=2E\), \([H,F]=-2F\), \([E,F]=H\) hold exactly in every dimension; this is the only irreducible representation of dimension \(${N}\).`, tx`関係式 \([H,E]=2E\)、\([H,F]=-2F\)、\([E,F]=H\) はどの次元でも厳密に成り立ちます。次元 \(${N}\) の既約表現はこれだけです。`));
    },
  };

  Object.assign(window.LabModels['lie-groups'], { loopQ, toBall, loopGeom, expm2, logm2, bchTerms, bchErr, m2, br, nrm2, sl2Rep, brN, casimir, mmN });
})();
