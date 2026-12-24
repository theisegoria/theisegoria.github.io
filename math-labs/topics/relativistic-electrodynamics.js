'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  // numbers inside TeX: ASCII minus, fixed decimals
  const sg = (x, k = 3) => fmt(Number(x.toPrecision(k)), 6);
  const nt = (x, d = 2) => (Math.abs(x) < 0.5 * 10 ** -d ? (0).toFixed(d) : x.toFixed(d));

  /* ---------------- models (no DOM) ----------------
   * Units: SI for the wire; c = 1 for field components written as (E/c, B).
   * Boost along +x with speed beta: E'_par = E_par, E'_perp = gamma (E + v x B)_perp, B'_perp = gamma (B - v x E / c^2)_perp.
   * Field tensor (metric +,-,-,-): F^{0i} = -E_i/c, F^{ij} = -eps_ijk B_k; F' = Lambda F Lambda^T.
   * Wire: ions at rest with line density lambda0; electrons (-lambda0) drift at -u, so the current is I = lambda0 u along +x.
   * Uniformly moving charge: E = q (1 - b^2) / (4 pi eps0 R^2 (1 - b^2 sin^2 th)^{3/2}) from the present position.
   * Circular orbit, radius 1, c = 1: far-field acceleration field n x ((n - beta) x a) / kappa^3 at the retarded time,
   * observer time t = t_r - n . r(t_r); dP/dOmega propto [1 - sin^2 th cos^2 ph / (gamma^2 kappa^2)] / kappa^3.
   */
  const C0 = 299792458, MU0 = 1.25663706212e-6, EPS0 = 8.8541878128e-12, QE = 1.602176634e-19, ME_GEV = 0.51099895e-3, HBARC = 1.973269804e-7;
  const gam = (b) => 1 / Math.sqrt(1 - b * b);
  function boostEB(E, B, b) {
    const g = gam(b);
    return { E: [E[0], g * (E[1] - b * B[2]), g * (E[2] + b * B[1])], B: [B[0], g * (B[1] + b * E[2]), g * (B[2] - b * E[1])] };
  }
  const tensor = (E, B) => [[0, -E[0], -E[1], -E[2]], [E[0], 0, -B[2], B[1]], [E[1], B[2], 0, -B[0]], [E[2], -B[1], B[0], 0]];
  const fromTensor = (F) => ({ E: [F[1][0], F[2][0], F[3][0]], B: [F[3][2], F[1][3], F[2][1]] });
  function boostTensor(F, b) {
    const g = gam(b), Lm = [[g, -g * b, 0, 0], [-g * b, g, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]], out = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];
    for (let m = 0; m < 4; m++) for (let n = 0; n < 4; n++) { let s = 0; for (let a = 0; a < 4; a++) for (let c = 0; c < 4; c++) s += Lm[m][a] * Lm[n][c] * F[a][c]; out[m][n] = s; }
    return out;
  }
  const invariants = (E, B) => [E[0] ** 2 + E[1] ** 2 + E[2] ** 2 - B[0] ** 2 - B[1] ** 2 - B[2] ** 2, E[0] * B[0] + E[1] * B[1] + E[2] * B[2]];
  // line densities (units of lambda0), velocities (units of c) and spacings (units of the wire-frame spacing) in a frame moving at +v
  function wireCharges(v, u) {
    const ue = (-u - v) / (1 + u * v), gv = gam(v), gu = gam(u), ge = gam(ue);
    return { ion: gv, ele: -ge / gu, net: gv - ge / gu, wIon: -v, wEle: ue, sIon: 1 / gv, sEle: gu / ge };
  }
  // the wire (current I in A) and a test charge e at distance r (m) moving at v = beta c along the current
  function wireFields(I, r, b) {
    const B = (MU0 * I) / (TAU * r), g = gam(b);
    return { B, Ep: g * b * C0 * B, Bp: g * B, F: QE * b * C0 * B, Fp: g * QE * b * C0 * B, lam: (-g * b * I) / C0, inv: -((C0 * B) ** 2), invP: (g * b * C0 * B) ** 2 - (C0 * g * B) ** 2 };
  }
  // field of a uniformly moving charge, units q/(4 pi eps0) = 1
  const movingE = (b, R, th) => (1 - b * b) / (R * R * Math.pow(1 - b * b * Math.sin(th) ** 2, 1.5));
  const lineAngle = (th0, b) => Math.atan2(gam(b) * Math.sin(th0), Math.cos(th0));
  const isoR = (b, th, E0) => Math.sqrt((1 - b * b) / (E0 * Math.pow(1 - b * b * Math.sin(th) ** 2, 1.5)));
  // field at an observer a distance b from the track, tau = ct/b, in units q/(4 pi eps0 b^2): [E_perp, E_par]
  const passPulse = (b, tau) => { const g = gam(b), d = Math.pow(1 + g * g * b * b * tau * tau, 1.5); return [g / d, (-g * b * tau) / d]; };
  // half-angle (from the transverse plane) where |E| on a sphere falls to half its transverse value; null if it never does
  const pancakeHalf = (b) => { const s2 = (1 - 2 ** (2 / 3) * (1 - b * b)) / (b * b); return b > 0 && s2 > 0 ? PI / 2 - Math.asin(Math.sqrt(Math.min(1, s2))) : null; };
  const pulseFWHM = (b) => (2 * Math.sqrt(2 ** (2 / 3) - 1)) / (gam(b) * b);   // in units b/c
  // synchrotron: angular distribution (theta from v, phi from the plane of v and a), total, and the received pulse
  const synchF = (b, th, ph) => { const k = 1 - b * Math.cos(th); return (1 / k ** 3) * (1 - ((1 - b * b) * Math.sin(th) ** 2 * Math.cos(ph) ** 2) / (k * k)); };
  function synchTotal(b, n = 600, m = 96) {
    // theta clustered near the forward direction: theta = pi s^3
    let s = 0;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n, th = PI * u ** 3, dth = 3 * PI * u * u / n;
      for (let j = 0; j < m; j++) s += synchF(b, th, ((j + 0.5) / m) * TAU) * Math.sin(th) * dth * (TAU / m);
    }
    return s;
  }
  function orbitPulse(g, N = 8000) {
    const b = Math.sqrt(1 - 1 / (g * g)), Tp = TAU / b, pts = [];
    for (let i = 0; i <= N; i++) {
      const tp = (Tp * i) / N, psi = b * tp, cs = Math.cos(psi), sn = Math.sin(psi);
      const bx = -b * sn, by = b * cs, ax = -b * b * cs, ay = -b * b * sn, kap = 1 - bx, wz = (1 - bx) * ay - -by * ax;
      pts.push([tp - cs, -wz / kap ** 3, tp]);
    }
    let k = 0; for (let i = 1; i < pts.length; i++) if (Math.abs(pts[i][1]) > Math.abs(pts[k][1])) k = i;
    const peak = pts[k][1], norm = pts.map((p) => [p[0], p[1] / peak, p[2]]);
    const cross = (dir) => { let i = k; while (i + dir >= 0 && i + dir < norm.length && norm[i + dir][1] > 0.5) i += dir; const a = norm[i], c = norm[Math.min(norm.length - 1, Math.max(0, i + dir))]; const f = (a[1] - 0.5) / (a[1] - c[1] || 1); return a[0] + f * (c[0] - a[0]); };
    return { pts: norm, tPeak: norm[k][0], fwhm: cross(1) - cross(-1), period: Tp, beta: b };
  }
  function ring(E, Bt) {
    const g = E / ME_GEV, b = Math.sqrt(1 - 1 / (g * g)), p = E * b, R = p / (0.299792458 * Bt);
    return { g, R, Ec: (1.5 * HBARC * g ** 3) / R / 1e3, EcRule: 0.665 * E * E * Bt, U0: ((QE / (3 * EPS0)) * b ** 3 * g ** 4) / R / 1e3, cone: 1e3 / g };
  }
  const M = { gam, boostEB, tensor, fromTensor, boostTensor, invariants, wireCharges, wireFields, movingE, lineAngle, isoR, passPulse, pancakeHalf, pulseFWHM, synchF, synchTotal, orbitPulse, ring, C0, MU0, EPS0, QE };
  (window.LabModels = window.LabModels || {})['relativistic-electrodynamics'] = M;

  // the containers every 3D lab here uses: a 3D view beside a 2D column, a legend below
  function frame(ctx, st) {
    if (st.frame && st.frame.isConnected) return;
    ctx.host.replaceChildren();
    st.frame = L.h('div', '', ctx.host);
    const row = L.h('div', 'lab-row is-wide', st.frame);
    st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
    st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
    st.g2 = L.h('div', '', st.c2);
    st.leg = L.h('div', '', st.frame);
  }
  const pm = (F, s) => tx`\left(\begin{smallmatrix}` + F.map((r) => r.map((x) => nt(x * s, 2)).join('&')).join(tx`\\`) + tx`\end{smallmatrix}\right)`;

  /* The nearest camera that looks along -dir and keeps every point of pts inside a box of the frame, in normalized
     device coordinates [left, right, bottom, top]; it becomes the Reset view too. With `live` the reader's own
     direction is kept (and nothing moves once the reader has zoomed). */
  const frame3 = (S, pts, dir, box = [-0.86, 0.86, -0.78, 0.82], live = false) => {
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); };
    const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], cam = S.camera, C = S.controls;
    const cur = [0, 1, 2].map((i) => cam.position.getComponent(i) - C.target.getComponent(i)), zoomed = S._fitD && Math.abs(Math.hypot(...cur) / S._fitD - 1) > 0.01;
    const ty = Math.tan((cam.fov * Math.PI) / 360), tw = (ty * (S.canvas.clientWidth || 5)) / (S.canvas.clientHeight || 4);
    if (S.canvas.clientHeight) { cam.aspect = S.canvas.clientWidth / S.canvas.clientHeight; cam.updateProjectionMatrix(); }
    const fit = (d, keep) => {
      const f = nrm(d.map((x) => -x)), r = nrm(crs(f, [0, 0, 1])), u = crs(r, f), q = pts.map((p) => [dot(p, r), dot(p, u), dot(p, f)]);
      const side = (k, lo, hi, t) => { let A = -Infinity, B = Infinity; for (const p of q) { A = Math.max(A, p[k] - hi * t * p[2]); B = Math.min(B, p[k] - lo * t * p[2]); } return { cz: (B - A) / ((hi - lo) * t), at: (z) => (A + hi * t * z + B + lo * t * z) / 2 }; };
      const X = side(0, box[0], box[1], tw), Y = side(1, box[2], box[3], ty), cz = Math.min(X.cz, Y.cz), cx = X.at(cz), cy = Y.at(cz), zs = q.map((p) => p[2]);
      const mid = (Math.min(...zs) + Math.max(...zs)) / 2, D = mid - cz, at = (z) => [0, 1, 2].map((i) => cx * r[i] + cy * u[i] + z * f[i]);
      C.minDistance = D * 0.35; C.maxDistance = D * 2.4; S._fitD = D; S.look(at(cz), at(mid), keep); cam.updateMatrixWorld();
    };
    const own = live && S._fitD, pos = cam.position.clone(), tgt = C.target.clone();
    fit(dir, true);
    if (own) { if (zoomed) S.look(pos, tgt); else fit(cur, false); }
    for (const t of [400, 1500, 4000]) setTimeout(() => S.invalidate(), t);      // labels are placed before each drawing: draw again once the view has settled
  };
  // the point level with the subject that appears at (nx, ny) of the present view: where a label can stand clear of the figure
  const spot = (S, nx, ny) => {
    const cam = S.camera, t = S.controls.target; cam.updateMatrixWorld(); const d = t.clone().project(cam).z, p = new S.THREE.Vector3(nx, ny, d).unproject(cam); return [p.x, p.y, p.z];
  };

  /* ================= 1. a current-carrying wire seen from the wire and from a moving charge ================= */
  const WL = 6, RW = 0.55, D0 = 0.5, AF = 2.72;   // half-length, radius, wire-frame spacing; AF faces the camera
  const ROWS_I = [[0.33, AF - 0.85], [0.33, AF], [0.33, AF + 0.85]], ROWS_E = [[0.42, AF - 0.42], [0.42, AF + 0.42], [0.12, AF]];
  const yq = (rcm) => -(RW + 0.45 + 0.35 * rcm);
  D['re-wire-boost'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx; frame(ctx, st);
      const I = 10, b = v.beta, g = gam(b), fr = v.view === 1, W = wireFields(I, v.r / 100, b), wc = wireCharges(fr ? b : 0, v.u);
      L.setText(st.cap1, fr
        ? T(tx`The same copper wire from the rest frame of the gold test charge. The ions now stream past at \(-v\) and are closer together; the electrons, faster still, are closer still. The wire carries a net negative charge, its electric field \(\mathbf E'\) (orange) pulls the charge in, and the magnetic rings (teal) are \(\gamma\) times stronger but cannot act on a charge at rest. Spacing and drift are exaggerated, the wire is not to scale; drag the gold charge.`, tx`同じ銅線を、金色の試験電荷の静止系から見たものです。イオンは \(-v\) で流れていき、間隔が詰まっています。電子はさらに速く、さらに詰まっています。導線は正味で負の電荷をもち、その電場 \(\mathbf E'\)（橙）が電荷を引き寄せます。磁場の輪（青緑）は \(\gamma\) 倍強くなっていますが、静止した電荷には働けません。間隔とドリフトは誇張していて、導線は縮尺どおりではありません。金色の電荷をドラッグしてください。`)
        : T(tx`A copper wire carrying \(I=10\) A, its insulation stripped and the core cut open to show the positive ions (red) and the drifting conduction electrons (blue), equal in number per meter: the wire is neutral. The test charge (gold) moves at \(v\) along the current and the magnetic field (teal rings) pulls it in with force \(qvB\). Spacing and drift are exaggerated, the wire is not to scale; drag the gold charge.`, tx`\(I=10\) A の電流が流れる銅線です。被覆をはがし、芯を切り開いて、正のイオン（赤）と流れる伝導電子（青）を見せています。1 メートルあたりの数は等しく、導線は中性です。試験電荷（金）は電流に沿って \(v\) で動き、磁場（青緑の輪）が力 \(qvB\) で引き寄せます。間隔とドリフトは誇張していて、導線は縮尺どおりではありません。金色の電荷をドラッグしてください。`));
      // 2D: the transformed fields against the frame speed, and the tensor in both frames
      st.g2.replaceChildren();
      L.setText(L.h('p', 'lab-cap', st.g2), T(tx`Fields at the charge in its own frame, in units of the wire's \(B\): \(E'/cB=\gamma\beta\) and \(B'/B=\gamma\). Their difference of squares is invariant, so the dashed line stays at 1. Drag the gold point to change \(v\).`, tx`電荷自身の系での電荷の位置の場を、導線の \(B\) を単位として描いています。\(E'/cB=\gamma\beta\)、\(B'/B=\gamma\) です。2 乗の差は不変なので、破線は 1 のままです。金色の点をドラッグして \(v\) を変えてください。`));
      const f = L.fig(st.g2, { x: [0, 0.95], y: [0, 3.4], aspect: 0.72, maxH: 300, xlabel: T(tx`speed of the charge \(\beta=v/c\)`, tx`電荷の速さ \(\beta=v/c\)`), ylabel: T('relative to the wire frame', '導線の系に対する比') });
      f.line(L.sample(0, 0.95, 160, (x) => [x, gam(x) * x]), { c: 'c2', w: 2.6 });
      f.line(L.sample(0, 0.95, 160, (x) => [x, gam(x)]), { c: 'c3', w: 2.6 });
      f.line([[0, 1], [0.95, 1]], { c: 'muted', w: 1.6, dash: '5 4' });
      f.vline(b, { c: 'hl', w: 1.2, dash: '3 3' });
      f.dot(b, g, { c: 'c3', r: 4 });
      f.text(0.93, gam(0.9) * 0.9 - 0.55, tx`\(E'/cB\)`, { small: true, anchor: 'end', c: 'c2', layer: 'main' });
      f.text(0.9, gam(0.9) + 0.18, tx`\(B'/B\)`, { small: true, anchor: 'end', c: 'c3', layer: 'main' });
      f.text(0.03, 1.14, tx`\(\sqrt{B'^2-E'^2/c^2}\,/B\)`, { small: true, anchor: 'start', c: 'muted', layer: 'main' });
      f.handle(b, g * b, { c: 'hl', axis: 'x', bounds: [0, 0.95, 0, 3.4], label: T('speed of the charge', '電荷の速さ'), onDrag: (x) => ctx.set('beta', clamp(Math.round(x * 100) / 100, 0, 0.95)) });
      // the tensor F^{mu nu} at the charge (charge on the -y side, so B points along -z), in units of 10^-4 T
      const B0 = W.B, F0 = tensor([0, 0, 0], [0, 0, -B0]), F1 = boostTensor(F0, b), s = 1e4;
      const mt = L.h('p', 'lab-cap', st.g2);
      L.setText(mt, T(tx`Field tensor at the charge, \(F^{\mu\nu}\) with rows \(t,x,y,z\), in units of \(10^{-4}\) T (the time row holds \(E/c\)). Wire frame: \(${pm(F0, s)}\); charge's frame: \(${pm(F1, s)}\)`, tx`電荷の位置での場のテンソル \(F^{\mu\nu}\)（行は \(t,x,y,z\)、単位は \(10^{-4}\) T、時間の行は \(E/c\)）。導線の系：\(${pm(F0, s)}\)、電荷の系：\(${pm(F1, s)}\)`));
      st.leg.replaceChildren();
      L.legend(st.leg, [{ kind: 'dot', c: 'pos', label: T('positive ions', '正のイオン') }, { kind: 'dot', c: 'neg', label: T('conduction electrons', '伝導電子') }, { c: 'c3', label: T(tx`magnetic field \(\mathbf B\)`, tx`磁場 \(\mathbf B\)`) }, { c: 'c2', label: T(tx`electric field \(\mathbf E'\) (charge's frame)`, tx`電場 \(\mathbf E'\)（電荷の系）`) }, { kind: 'dot', c: 'hl', label: T(tx`test charge \(q\)`, tx`試験電荷 \(q\)`) }]);
      ctx.readout([
        { k: T(tx`net line charge \(\lambda'=-\gamma vI/c^2\)`, tx`正味の線電荷 \(\lambda'=-\gamma vI/c^2\)`), v: fr ? tx`\(${sg(W.lam)}\ \mathrm{C/m}\)` : tx`\(0\)`, tone: 'key' },
        { k: T(tx`shown: ions and electrons per spacing, \(\lambda_+/\lambda_0,\ \lambda_-/\lambda_0\)`, tx`図：間隔あたりのイオンと電子 \(\lambda_+/\lambda_0,\ \lambda_-/\lambda_0\)`), v: tx`\(${fmt(wc.ion, 3)},\ ${fmt(wc.ele, 3)}\)` },
        { k: T(tx`fields at the charge, \(B\); \(E'\), \(B'\)`, tx`電荷の位置の場 \(B\)、\(E'\)、\(B'\)`), v: tx`\(${sg(W.B)}\ \mathrm T;\ ${sg(W.Ep)}\ \mathrm{V/m},\ ${sg(W.Bp)}\ \mathrm T\)` },
        { k: T(tx`force on \(q=e\): \(qvB\) (wire frame), \(qE'\) (charge's frame)`, tx`\(q=e\) に働く力：\(qvB\)（導線の系）、\(qE'\)（電荷の系）`), v: tx`\(${sg(W.F)},\ ${sg(W.Fp)}\ \mathrm N\)` },
        { k: T(tx`invariant \(E^2-c^2B^2\) in both frames`, tx`両方の系での不変量 \(E^2-c^2B^2\)`), v: tx`\(${sg(W.inv, 4)},\ ${sg(W.invP, 4)}\ \mathrm{V^2/m^2}\)` },
      ], T(tx`The force is \(\gamma\) times larger in the charge's frame, exactly as a transverse force must be for a particle at rest there. The drift speed shown changes the picture of the spacings, not \(\lambda'\), which depends only on the current.`, tx`電荷の系では力は \(\gamma\) 倍大きく、そこで静止している粒子への横向きの力はちょうどそうなるはずです。表示するドリフトの速さを変えると間隔の見え方は変わりますが、\(\lambda'\) は変わりません。\(\lambda'\) は電流だけで決まります。`));
      st.v = v;
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.82 : 0.62, maxH: 520, camera: [6.4, -11.4, 5.6], target: [0, -0.4, -0.2], fov: 30,
        label: T('3D copper wire cut open, with ions, electrons, a moving test charge and its fields. Drag to rotate.', '切り開いた 3D の銅線とイオン、電子、動く試験電荷とその場。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; st.fk = null; const TH = S.THREE;
          S.canvas.addEventListener('pointerup', () => setTimeout(() => { if (st.refit) st.ctx.redraw(); }, 0));   // refit the view once a drag ends
          const pvc = S.mat('#2e5f9e', { rough: 0.45, coat: 0.5 }), cutFace = S.mat('#d8956a', { metal: 0.9, rough: 0.4 });
          const a0 = AF + 1.3, a1 = AF - 1.3 + TAU;   // keep the shell away from the camera
          S.surface((u, w) => { const x = -WL + 2 * WL * u, a = a0 + (a1 - a0) * w; return [x, RW * Math.cos(a), RW * Math.sin(a)]; }, { nu: 60, nv: 40, c: '#c27a4a', metal: 1, rough: 0.28 });
          S.surface((u, w) => { const x = -WL + 2 * WL * u, a = a0 + (a1 - a0) * w; return [x, 0.93 * RW * Math.cos(a), 0.93 * RW * Math.sin(a)]; }, { nu: 60, nv: 40, c: '#8a5232', metal: 0.8, rough: 0.5 });
          for (const a of [a0, a1]) S.surface((u, w) => [-WL + 2 * WL * u, (0.93 + 0.07 * w) * RW * Math.cos(a), (0.93 + 0.07 * w) * RW * Math.sin(a)], { nu: 2, nv: 1, c: '#d8956a', metal: 0.9, rough: 0.4 });
          // insulation left on both ends
          for (const sx of [-1, 1]) {
            const sl = new TH.Mesh(new TH.CylinderGeometry(RW + 0.16, RW + 0.16, 1.6, 64, 1, true).rotateZ(PI / 2), pvc); sl.position.x = sx * (WL - 0.8); S.add(sl);
            const ring = new TH.Mesh(new TH.RingGeometry(RW, RW + 0.16, 64).rotateY(PI / 2), pvc); ring.position.x = sx * (WL - 1.6); S.add(ring);
            const end = new TH.Mesh(new TH.CircleGeometry(RW + 0.16, 64).rotateY(PI / 2), cutFace); end.position.x = sx * WL; S.add(end);
          }

          st.ions = S.points([], { c: 'pos', r: 0.075, max: 600, rough: 0.3 });
          st.eles = S.points([], { c: 'neg', r: 0.06, max: 600, rough: 0.3, glow: 0.25 });
          st.rings = [-3.6, 0, 3.6].map(() => S.tube([[0, 0, 0], [0, 0, 1e-3]], { c: 'c3', r: 0.022, closed: true }));
          st.ringHeads = [-3.6, 0, 3.6].map(() => S.arrow([0, 0, 0], [0, 0, 0], { c: 'c3', r: 0.028, head: 0.2 }));
          st.eArrows = L.seq(8, () => S.arrow([0, 0, 0], [0, 0, 0], { c: 'c2', r: 0.03, head: 0.2 }));
          st.fArrow = S.arrow([0, 0, 0], [0, 0, 0], { c: 'ink', r: 0.035, head: 0.22 });
          st.vArrow = S.arrow([0, 0, 0], [0, 0, 0], { c: 'hl', r: 0.028, head: 0.2 });
          st.hq = S.handle([0, yq(1), 0], { c: 'hl', r: 0.14, plane: [[0, 0, 1], [0, 0, 0]], onDrag: (q) => {
            const r = clamp(Math.round(((-q.y - RW - 0.45) / 0.35) * 10) / 10, 0.5, 5); st.ctx.set('r', r); return [st.xq ?? 0, yq(r), 0]; } });
          const on = (row, x) => [x, row[0] * Math.cos(row[1]), row[0] * Math.sin(row[1])];
          st.lq = S.label(T(tx`test charge \(q\)`, tx`試験電荷 \(q\)`), [0, 0, 0], { small: true, align: 'middle', dy: 26 });
          st.lp = S.label(T('positive ions', '正のイオン'), [0, 0, 0], { small: true, align: 'middle', to: on(ROWS_I[1], -1.6) });
          st.le = S.label(T('conduction electrons', '伝導電子'), [0, 0, 0], { small: true, align: 'middle', to: on(ROWS_E[0], 1.5) });
          st.lE = S.label(tx`\(\mathbf E'\)`, [3.6, -1.4, 0.9], { c: 'c2', to: [0, 0, 0] });
          st.lB = S.label(tx`\(\mathbf B\)`, [-3.6, 0, 1.5], { c: 'c3', align: 'middle' });
          st.t = 0;
          S.animate((dt) => { if (S.reduced()) return false; st.t += Math.min(dt, 0.05); st.place?.(); return true; });
        },
        update(S, vv) {
          const b2 = vv.beta, g2 = gam(b2), frm = vv.view === 1, w = wireCharges(frm ? b2 : 0, vv.u), Fw = wireFields(10, vv.r / 100, b2);
          const rq = -yq(vv.r), Fref = wireFields(10, 0.01, 0.6).F, SP = 1.5;   // display speed: SP units per second at c
          const row = (rows, sp, vel, out, t) => {
            const s = D0 * sp, n = Math.ceil((2 * WL) / s) + 2, span = n * s;
            rows.forEach(([rr, a], k) => { for (let j = 0; j < n; j++) { const x = ((((j + 0.37 * k) * s + vel * SP * t) % span) + span) % span - span / 2; if (Math.abs(x) <= WL - 0.05) out.push([x, rr * Math.cos(a), rr * Math.sin(a)]); } });
          };
          st.place = () => {
            const ip = [], ep = []; row(ROWS_I, w.sIon, w.wIon, ip, st.t); row(ROWS_E, w.sEle, w.wEle, ep, st.t);
            st.ions.update(ip); st.eles.update(ep);
            st.xq = frm ? 0 : ((((b2 * SP * st.t + 2.5) % 9) + 9) % 9) - 4.5;
            const pq = [st.xq, -rq, 0]; st.hq.at(pq); st.lq.set([st.xq, -rq, -0.12]);
            st.fArrow.set([st.xq, -rq + 0.16, 0], [0, Math.min(2.2, 0.9 * (frm ? Fw.Fp : Fw.F) / Fref), 0]);
            st.vArrow.set([st.xq + 0.16, -rq, 0], frm ? [0, 0, 0] : [1.4 * b2, 0, 0]);
            S.invalidate();
          };
          // magnetic field lines: circles through the charge's radius; current along +x, so B circulates counterclockwise
          // seen from +x and points along -y at the top of each circle
          [-3.6, 0, 3.6].forEach((x, k) => {
            st.rings[k].update(L.seq(73, (i) => { const a = (i / 72) * TAU; return [x, rq * Math.cos(a), rq * Math.sin(a)]; }));
            st.ringHeads[k].set([x, 0.2, rq], [0, -0.4, 0]);
          });
          // radial electric field of the net line charge (charge's frame only): inward arrows, length proportional to gamma beta
          const eLen = frm ? 0.42 * g2 * b2 : 0;
          st.eArrows.forEach((A, i) => {
            const x = i < 4 ? -3.6 : 3.6, a = AF + PI / 4 + ((i % 4) * PI) / 2, r0 = RW + 0.3 + eLen;
            A.set([x, r0 * Math.cos(a), r0 * Math.sin(a)], [0, -eLen * Math.cos(a), -eLen * Math.sin(a)]); A.visible = eLen > 0.02;
          });
          const ae = AF + PI / 4 + 1.5 * PI, re = RW + 0.3 + 0.6 * eLen;
          st.lE.show(eLen > 0.02).set([3.6, (re + 0.2) * Math.cos(ae) + 0.5, (re + 0.2) * Math.sin(ae) + 0.75]).point([3.6, re * Math.cos(ae), re * Math.sin(ae)]); st.lB.set([-3.6, 0, rq + 0.08]);
          const drag = S.wrap.classList.contains('is-dragging'), fk = rq.toFixed(2) + (frm ? 'q' : 'w');
          if (st.fk !== fk && !drag) {
            const P = [], h = Math.max(1.3, rq), ye = RW + 0.35 + eLen; for (const x of [-WL, WL]) for (let i = 0; i < 8; i++) P.push([x, 0.72 * Math.cos((i * PI) / 4), 0.72 * Math.sin((i * PI) / 4)]);
            for (const x of [-3.6, 3.6]) for (let i = 0; i < 12; i++) { const q = Math.max(h, ye); P.push([x, q * Math.cos((i * PI) / 6), q * Math.sin((i * PI) / 6)]); } P.push([-4.5, -h - 0.3, 0], [4.5, -h - 0.3, 0]);
            frame3(S, P, [6.4, -11.4, 5.4], [-0.95, 0.95, -0.84, 0.76], st.fk !== null); st.fk = fk;
          }
          st.refit = drag;
          st.lp.set([-1.3, 0, Math.max(1.35, 0.62 * rq + 0.5)]); st.le.set([2.0, 0, Math.max(1.55, 0.62 * rq + 0.7)]);
          st.place();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const f2 = L.fig(st.v3, { x: [-WL, WL], y: [-3, 1.2], equal: true, axes: false, grid: false, maxH: 300 });
          const fb = v.view === 1 ? b : 0, w = wireCharges(fb, v.u);
          f2.rect(-WL, -RW, 2 * WL, 2 * RW, { fill: 'c2', fo: 0.12, nostroke: true });
          for (let x = -WL; x <= WL; x += D0 * w.sIon) f2.dot(x, 0.2, { c: 'pos', r: 3 });
          for (let x = -WL + 0.1; x <= WL; x += D0 * w.sEle) f2.dot(x, -0.2, { c: 'neg', r: 2.5 });
          f2.dot(0, yq(v.r) + 0.6, { c: 'hl', r: 6 });
        },
      });
    },
  };

  /* ================= 2. the field of a fast charge ================= */
  const E0 = 1 / 1.35 ** 2, BOBS = 2.2, RMAX = 3.1, VA0 = 0.3, VAL = 2.3;   // field level of the surface, observer distance
  const fib = (n) => L.seq(n, (i) => { const z = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - z * z), ph = i * PI * (3 - Math.sqrt(5)); return [z, r * Math.cos(ph), r * Math.sin(ph)]; });
  const DIRS = fib(46);
  D['re-moving-charge'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx; ctx.state.anim?.stop(); frame(ctx, st);
      const b = v.beta, g = gam(b), half = pancakeHalf(b);
      L.setText(st.cap1, T(tx`A positive charge moving to the right at \(\beta c\), shown at one instant. Blue lines are field lines from its present position, the orange surface is where \(|\mathbf E|\) has one fixed value (a sphere, dashed, when the charge is at rest), and the teal rings are the magnetic field \(\mathbf B=\mathbf v\times\mathbf E/c^2\) round the line of flight. The gray bead is an observer at distance \(b\) from the track, sliding past as Play runs. Drag the gold tip of the velocity arrow.`, tx`右へ \(\beta c\) で動く正の電荷を、ある瞬間で描いています。青い線は現在の位置から出る力線、橙の面は \(|\mathbf E|\) が一つの決まった値をとるところ（電荷が静止していれば破線の球）、青緑の輪は飛ぶ線のまわりの磁場 \(\mathbf B=\mathbf v\times\mathbf E/c^2\) です。灰色の玉は軌道から距離 \(b\) の観測者で、再生すると通り過ぎます。速度の矢印の金色の先端をドラッグしてください。`));
      st.g2.replaceChildren();
      L.setText(L.h('p', 'lab-cap', st.g2), T(tx`What the observer measures as the charge passes: the transverse field \(E_\perp\) (orange) and the field along the track \(E_\parallel\) (blue), in units of \(q/4\pi\varepsilon_0b^2\), against time in units of \(b/c\). As \(\beta\to1\) the transverse pulse grows as \(\gamma\) and narrows as \(1/\gamma\), so its area stays \(2/\beta\).`, tx`電荷が通り過ぎるときに観測者が測るもの：横の場 \(E_\perp\)（橙）と軌道に沿った場 \(E_\parallel\)（青）を \(q/4\pi\varepsilon_0b^2\) を単位とし、時間を \(b/c\) を単位として描いています。\(\beta\to1\) では横のパルスは \(\gamma\) に比例して高く、\(1/\gamma\) に比例して細くなるので、面積は \(2/\beta\) のままです。`));
      const ymax = Math.max(1.15, g * 1.1), f = L.fig(st.g2, { x: [-3, 3], y: [-0.55, ymax], aspect: 0.7, maxH: 320, xlabel: T(tx`time \(ct/b\)`, tx`時刻 \(ct/b\)`), ylabel: T(tx`field \(\times\,4\pi\varepsilon_0b^2/q\)`, tx`場 \(\times\,4\pi\varepsilon_0b^2/q\)`) });
      f.hline(0, { c: 'muted', w: 1, op: 0.5, layer: 'under' });
      const perp = L.sample(-3, 3, 400, (t) => [t, passPulse(b, t)[0]]), par = L.sample(-3, 3, 400, (t) => [t, passPulse(b, t)[1]]);
      f.line(perp, { c: 'c2', w: 2.6 }); f.line(par, { c: 'c1', w: 2.6 });
      if (b > 0) { const w = pulseFWHM(b) / 2; if (w < 3) { f.seg([-w, g / 2], [w, g / 2], { c: 'c2', w: 1.2, dash: '3 3', layer: 'main' }); f.text(w + 0.08, g / 2, T('FWHM', '半値全幅'), { small: true, anchor: 'start', c: 'c2', layer: 'main' }); } }
      const TAUSPAN = 6, RATE = 0.9;
      st.tauNow = 0;
      ctx.state.anim = L.animator(st.g2, (dt, t, lab) => {
        const tau = (((t * RATE) % TAUSPAN) + TAUSPAN) % TAUSPAN - 3; st.tauNow = tau;
        f.clear('over');
        f.vline(tau, { c: 'hl', w: 1.2, dash: '3 3', layer: 'over' });
        const P = passPulse(b, tau); f.dot(tau, P[0], { c: 'hl', r: 5, layer: 'over' }); f.dot(tau, P[1], { c: 'hl', r: 4, layer: 'over' });
        L.setText(lab, tx`\(ct/b=${nt(tau, 2)}\)`);
        st.moveObs?.(tau);
      }, { initialT: (3 + 1e-9) / RATE + TAUSPAN / RATE * 20 });
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c1', label: T(tx`field lines; \(E_\parallel\) at the observer`, tx`力線、観測者での \(E_\parallel\)`) }, { kind: 'fill', c: 'c2', label: T(tx`surface of equal \(|\mathbf E|\); \(E_\perp\) at the observer`, tx`\(|\mathbf E|\) が等しい面、観測者での \(E_\perp\)`) }, { c: 'c3', label: T(tx`magnetic field \(\mathbf B\)`, tx`磁場 \(\mathbf B\)`) }, { c: 'muted', dash: true, label: T('the same surface at rest', '静止時の同じ面') }]);
      ctx.readout([
        { k: T(tx`Lorentz factor \(\gamma\)`, tx`ローレンツ因子 \(\gamma\)`), v: tx`\(${fmt(g, 4)}\)`, tone: 'key' },
        { k: T(tx`field across / along the motion, relative to Coulomb: \(\gamma,\ 1/\gamma^2\)`, tx`運動に垂直／平行な方向の場（クーロン場との比）\(\gamma,\ 1/\gamma^2\)`), v: tx`\(${fmt(g, 3)},\ ${fmt(1 / (g * g), 3)}\)` },
        { k: T('half-angle of the pancake (field above half its peak)', 'パンケーキの半角（場がピークの半分以上）'), v: half === null ? T('none: the field never halves', 'なし（半分まで下がらない）') : tx`\(${fmt((half * 180) / PI, 3)}^\circ\)` },
        { k: T(tx`pulse at the observer: peak \(E_\perp\), FWHM`, tx`観測者でのパルス：\(E_\perp\) のピーク、半値全幅`), v: b > 0 ? tx`\(${fmt(g, 3)},\ ${fmt(pulseFWHM(b), 3)}\,b/c\)` : T('no pulse', 'パルスなし') },
        { k: T(tx`impulse \(\int E_\perp\,dt\)`, tx`力積 \(\int E_\perp\,dt\)`), v: b > 0 ? tx`\(2/\beta=${fmt(2 / b, 3)}\)` : tx`\(\infty\)` },
      ], T(tx`The peak of \(E_\parallel\) is \(0.385\) whatever the speed: only the transverse field sharpens into a flash.`, tx`\(E_\parallel\) のピークは速さによらず \(0.385\) です。閃光のように鋭くなるのは横の場だけです。`));
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.95 : 0.78, maxH: 540, camera: [4.2, -10.4, 5.0], target: [0, 0, 0], fov: 30,
        label: T('3D field of a moving charge: field lines, a surface of equal field strength and magnetic rings. Drag to rotate.', '動く電荷の 3D の場：力線、場の強さが等しい面、磁場の輪。ドラッグで回転できます。'),
        init(S) {
          st.flat = false;
          st.q = S.sphere([0, 0, 0], 0.17, { c: 'pos', glow: 0.5 });
          frame3(S, fib(120).map((q) => q.map((c) => c * RMAX)), [4.2, -10.4, 5.0], [-0.92, 0.92, -0.88, 0.88]);
          st.lqq = S.label(tx`\(+q\)`, spot(S, -0.8, -0.6), { c: 'pos', align: 'middle', dy: 8, to: [0, 0, 0] });
          st.lines = S.lines([], { c: 'c1', opacity: 0.8, w: 1.7 });
          st.iso = S.surface(() => [0, 0, 0], { u: [0, PI], v: [0, TAU], nu: 72, nv: 72, c: 'c2', opacity: 0.34, rough: 0.35, coat: 0.6 });
          const r0 = 1 / Math.sqrt(E0), circ = (f2) => L.seq(96, (i) => [f2(i / 96), f2((i + 1) / 96)]);
          S.lines([...circ((s) => [r0 * Math.cos(s * TAU), r0 * Math.sin(s * TAU), 0]), ...circ((s) => [r0 * Math.cos(s * TAU), 0, r0 * Math.sin(s * TAU)])], { c: 'muted', opacity: 0.7, w: 1.2 });
          st.vel = S.arrow([VA0, 0, 0], [1, 0, 0], { c: 'hl', r: 0.035, head: 0.22 });
          st.hv = S.handle([VA0 + VAL * 0.8, 0, 0], { c: 'hl', r: 0.11, plane: [[0, 0, 1], [0, 0, 0]], onDrag: (p) => { const bb = clamp(Math.round(((p.x - VA0) / VAL) * 100) / 100, 0, 0.99); st.ctx.set('beta', bb); return [VA0 + VAL * Math.max(bb, 0.06), 0, 0]; } });
          st.lv = S.label(tx`\(\mathbf v\)`, [0, 0, 0], { c: 'hl', dx: 14, dy: 10 });
          st.bRings = [1.15, 1.95].map(() => S.tube([[0, 0, 0], [0, 0, 1e-3]], { c: 'c3', r: 0.022, closed: true }));
          st.bHeads = [1.15, 1.95].map(() => S.arrow([0, 0, 0], [0, 0, 0], { c: 'c3', r: 0.028, head: 0.2 }));
          st.obs = S.sphere([0, BOBS, 0], 0.12, { c: 'muted', rough: 0.4 });
          st.obsE = S.arrow([0, BOBS, 0], [0, 0, 0], { c: 'c2', r: 0.03, head: 0.2 });
          st.lObs = S.label(T('observer', '観測者'), [0, BOBS, 1.1], { small: true, align: 'middle', to: [0, BOBS, 0] });
          S.lines([[[-3.4, BOBS, 0], [3.4, BOBS, 0]]], { c: 'muted', opacity: 0.45, w: 1 });
        },
        update(S, vv) {
          const bb = vv.beta;
          const segs = [];
          for (const d of DIRS) {
            const th0 = Math.acos(d[0]), th = lineAngle(th0, bb), ph = Math.atan2(d[2], d[1]), u = [Math.cos(th), Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph)];
            segs.push([[0.2 * u[0], 0.2 * u[1], 0.2 * u[2]], [RMAX * u[0], RMAX * u[1], RMAX * u[2]]]);
          }
          st.lines.update(segs);
          st.iso.update((th, ph) => { const R = isoR(bb, th, E0); return [R * Math.cos(th), R * Math.sin(th) * Math.cos(ph), R * Math.sin(th) * Math.sin(ph)]; });
          const tip = VA0 + VAL * Math.max(bb, 0.06); st.vel.set([VA0, 0, 0], [tip - VA0 - 0.05, 0, 0]); st.hv.at([tip, 0, 0]); st.lv.set([tip, 0, 0]);
          [1.15, 1.95].forEach((rr, k) => {
            st.bRings[k].update(L.seq(73, (i) => { const a = (i / 72) * TAU; return [0, rr * Math.cos(a), rr * Math.sin(a)]; }));
            // B = v x E for a positive charge moving along +x: counterclockwise seen from +x; at the top it points along -y
            st.bRings[k].visible = bb > 0.02; st.bHeads[k].set([0, 0.2, rr], bb > 0.02 ? [0, -0.4, 0] : [0, 0, 0]);
          });
          st.moveObs = (tau) => {
            const x = -bb * tau * BOBS, on = Math.abs(x) < 3.3; st.obs.visible = on; st.lObs.show(on);
            const P = passPulse(bb, tau), m = Math.hypot(P[0], P[1]), s = 0.6 * Math.min(1, 2.2 / (0.6 * m + 1e-9)); st.obs.at([x, BOBS, 0]); st.lObs.set([x + 0.5, BOBS + 0.4, 1.0]).point([x, BOBS, 0.1]);
            st.obsE.set([x, BOBS, 0], on ? [P[1] * s, P[0] * s, 0] : [0, 0, 0]);
            S.invalidate();
          };
          st.moveObs(st.tauNow ?? 0);

        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const f2 = L.fig(st.v3, { x: [-3.2, 3.2], y: [-3.2, 3.2], equal: true, axes: false, grid: false, maxH: 380 });
          for (const d of DIRS.filter((q) => Math.abs(q[2]) < 0.25)) { const th = lineAngle(Math.acos(d[0]), b), sg = Math.sign(d[1]) || 1; f2.seg([0, 0], [3 * Math.cos(th), 3 * sg * Math.sin(th)], { c: 'c1', w: 1.4 }); }
          f2.line(L.sample(0, TAU, 200, (a) => { const th = Math.acos(Math.cos(a)), R = isoR(b, th, E0); return [R * Math.cos(a), R * Math.sin(a)]; }), { c: 'c2', w: 2.2 });
          f2.dot(0, 0, { c: 'pos', r: 6 });
        },
      });
    },
  };

  /* ================= 3. synchrotron light from a storage ring ================= */
  const RR = 2.4, LOBE = 2.2, NMAG = 8, DET = [4.6, -RR, 0];
  D['re-synchrotron'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx; ctx.state.anim?.stop(); frame(ctx, st);
      const g = v.g, Op = orbitPulse(g), b = Op.beta, R = ring(v.E, v.B), Tp = Op.period;
      L.setText(st.cap1, T(tx`An electron (gold) circling a storage ring through its bending magnets, with the shape of its radiation \(dP/d\Omega\) drawn as a glowing lobe from the electron, scaled to its peak. Raise \(\gamma\) and the doughnut of a slow charge folds into a searchlight of half-angle about \(1/\gamma\) along the orbit. The dark box is a distant observer on the tangent line; it is lit once per turn. Schematic: the orbit is one continuous circle.`, tx`蓄積リングの曲げ磁石の中を回る電子（金）と、その放射の形 \(dP/d\Omega\) を電子から出る光る形としてピークで規格化して描いています。\(\gamma\) を上げると、遅い電荷のドーナツ形が、軌道に沿った半頂角およそ \(1/\gamma\) のサーチライトに折りたたまれます。暗い箱は接線上の遠方の観測者で、1 周に 1 回照らされます。模式図で、軌道は一つの連続した円です。`));
      st.g2.replaceChildren();
      L.setText(L.h('p', 'lab-cap', st.g2), T(tx`The field the observer receives over one revolution, normalized to its peak, against arrival time in units of \(R/c\). Only the instants when the searchlight points at the observer count, and the electron chasing its light squeezes them into a spike.`, tx`観測者が 1 周の間に受け取る場をピークで規格化し、到着時刻（単位 \(R/c\)）に対して描いています。効くのはサーチライトが観測者を向く瞬間だけで、電子が自分の光を追いかけるので、それが鋭いスパイクに押し縮められます。`));
      let ymin = 0; for (const p of Op.pts) ymin = Math.min(ymin, p[1]);
      const x0 = Op.tPeak - Tp / 2, wrapT = (t) => x0 + ((((t - x0) % Tp) + Tp) % Tp);
      const full = Op.pts.map((p) => [wrapT(p[0]), p[1]]).sort((a, c) => a[0] - c[0]);
      const f = L.fig(st.g2, { x: [x0, x0 + Tp], y: [Math.min(-0.15, ymin * 1.1), 1.12], aspect: 0.5, maxH: 220, xlabel: T(tx`arrival time \(ct/R\)`, tx`到着時刻 \(ct/R\)`), ylabel: tx`\(E/E_{\max}\)` });
      f.hline(0, { c: 'muted', w: 1, op: 0.5, layer: 'under' }); f.line(full, { c: 'c2', w: 2.2 });
      L.setText(L.h('p', 'lab-cap', st.g2), T(tx`The same pulse magnified: time measured from the peak in units of \(R/\gamma^3c\). In these units its shape hardly changes once \(\gamma\) is large, which is the statement that its width is \(\propto R/\gamma^3c\).`, tx`同じパルスを拡大したものです。時間はピークから測り、単位は \(R/\gamma^3c\) です。この単位では \(\gamma\) が大きければ形はほとんど変わりません。幅が \(R/\gamma^3c\) に比例するということです。`));
      const g3 = g ** 3, zoom = Op.pts.map((p) => [(p[0] - Op.tPeak) * g3, p[1]]).filter((p) => Math.abs(p[0]) <= 3.2);
      const h = L.fig(st.g2, { x: [-3, 3], y: [Math.min(-0.15, ymin * 1.1), 1.12], aspect: 0.5, maxH: 220, xlabel: T(tx`\((t-t_{\rm peak})\,\gamma^3c/R\)`, tx`\((t-t_{\rm peak})\,\gamma^3c/R\)`), ylabel: tx`\(E/E_{\max}\)` });
      h.hline(0, { c: 'muted', w: 1, op: 0.5, layer: 'under' }); h.line(zoom, { c: 'c2', w: 2.2 });
      const fw = Op.fwhm * g3; if (fw < 6) { h.seg([-fw / 2, 0.5], [fw / 2, 0.5], { c: 'c1', w: 1.4, dash: '3 3', layer: 'main' }); h.text(fw / 2 + 0.1, 0.5, T('FWHM', '半値全幅'), { small: true, anchor: 'start', c: 'c1', layer: 'main' }); }
      // the electron's emission time drives everything; psi = -pi/2 (pointing at the observer) on the static frame
      const RATE = 0.8, psi0 = 1.5 * PI;
      st.psi = psi0;
      ctx.state.anim = L.animator(st.g2, (dt, t, lab) => {
        const psi = psi0 + RATE * t, tp = psi / b, tObs = tp - Math.cos(psi), E = (() => { const sn = Math.sin(psi), cs = Math.cos(psi), bx = -b * sn, by = b * cs, ax = -b * b * cs, ay = -b * b * sn, kap = 1 - bx; return -((1 - bx) * ay + by * ax) / kap ** 3; })();
        const peak = (() => { const bx = b, ay = b * b; return -((1 - bx) * ay) / (1 - bx) ** 3; })(), e = E / peak;
        st.psi = psi; f.clear('over'); h.clear('over');
        f.dot(wrapT(tObs), e, { c: 'hl', r: 5, layer: 'over' });
        const z = (tObs - Op.tPeak - Math.round((tObs - Op.tPeak) / Tp) * Tp) * g3; if (Math.abs(z) <= 3) h.dot(z, e, { c: 'hl', r: 5, layer: 'over' });
        L.setText(lab, T(tx`electron at \(${Math.round((((psi * 180) / PI) % 360 + 360) % 360)}^\circ\)`, tx`電子の位置 \(${Math.round((((psi * 180) / PI) % 360 + 360) % 360)}^\circ\)`));
        st.moveE?.(psi);
      }, { initialT: 0 });
      st.leg.replaceChildren();
      L.legend(st.leg, [{ kind: 'fill', c: 'c2', label: T(tx`radiation pattern \(dP/d\Omega\); received field`, tx`放射パターン \(dP/d\Omega\)、受け取る場`) }, { c: 'hl', label: T(tx`light cone edges \(\pm1/\gamma\)`, tx`光の円錐の縁 \(\pm1/\gamma\)`) }, { c: 'c1', dash: true, label: T('pulse width at half maximum', 'パルスの半値全幅') }]);
      ctx.readout([
        { k: T(tx`shown: \(\beta\); cone half-angle \(1/\gamma\)`, tx`図：\(\beta\)、円錐の半頂角 \(1/\gamma\)`), v: tx`\(${fmt(b, 4)};\ ${fmt((180 / PI) / g, 3)}^\circ\)` },
        { k: T(tx`shown: pulse FWHM; in units of \(R/\gamma^3c\)`, tx`図：パルスの半値全幅、\(R/\gamma^3c\) 単位`), v: tx`\(${fmt(Op.fwhm, 3)}\,R/c;\ ${fmt(fw, 3)}\)` },
        { k: T(tx`real ring \(E=${fmt(v.E, 3)}\) GeV, \(B=${fmt(v.B, 3)}\) T: \(\gamma\), radius \(R=p/eB\)`, tx`実際のリング \(E=${fmt(v.E, 3)}\) GeV、\(B=${fmt(v.B, 3)}\) T：\(\gamma\)、半径 \(R=p/eB\)`), v: tx`\(${fmt(R.g, 4)},\ ${fmt(R.R, 3)}\ \mathrm m\)`, tone: 'key' },
        { k: T(tx`cone \(1/\gamma\); critical photon energy \(\hbar\omega_c\)`, tx`円錐 \(1/\gamma\)、臨界光子エネルギー \(\hbar\omega_c\)`), v: tx`\(${fmt(R.cone, 3)}\ \mathrm{mrad};\ ${fmt(R.Ec, 3)}\ \mathrm{keV}\)` },
        { k: T(tx`energy radiated per turn \(U_0=e^2\beta^3\gamma^4/3\varepsilon_0R\)`, tx`1 周あたりの放射エネルギー \(U_0=e^2\beta^3\gamma^4/3\varepsilon_0R\)`), v: tx`\(${fmt(R.U0, 4)}\ \mathrm{keV}\)` },
      ], T(tx`Doubling the energy at a fixed field doubles the radius but multiplies the critical photon energy by four and the loss per turn by eight.`, tx`磁場を固定してエネルギーを 2 倍にすると、半径は 2 倍ですが、臨界光子エネルギーは 4 倍、1 周あたりの損失は 8 倍になります。`));
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.85 : 0.68, maxH: 520, camera: [0.6, -11, 7.4], target: [1.1, -0.4, 0], fov: 30,
        label: T('3D storage ring with bending magnets, an electron and its beamed radiation lobe. Drag to rotate.', '曲げ磁石をもつ 3D の蓄積リングと電子、前方に集中した放射。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; const TH = S.THREE;
          const steel = S.mat('#b9bec5', { metal: 0.95, rough: 0.22 }), red = S.mat('#b8352c', { rough: 0.38, coat: 0.6 }), iron = S.mat('#5a6068', { metal: 0.7, rough: 0.35 }), cu = S.mat('#b87333', { metal: 1, rough: 0.3 });
          S.tube(L.seq(181, (i) => { const a = (i / 180) * TAU; return [RR * Math.cos(a), RR * Math.sin(a), 0]; }), { c: '#b9bec5', metal: 0.95, rough: 0.22, r: 0.075, closed: true });
          // C-shaped dipoles, open to the outside so that the light can leave; one sits at the observer's tangent point
          for (let k = 0; k < NMAG; k++) {
            const grp = new TH.Group(); grp.rotation.z = (k * TAU) / NMAG + 1.5 * PI;
            const len = 2 * RR * Math.sin(PI / NMAG) * 0.62, box = (w, d, hh, m, x, y, z) => { const o = new TH.Mesh(new TH.BoxGeometry(w, d, hh), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; grp.add(o); };
            // gap 2 x 0.1 for the vacuum chamber; poles, coils wound round them, yoke plates and the back leg on the inside
            const hg = 0.1, pw = 0.22, ph = 0.14, ct = 0.06, top = hg + ph, yt = 0.15, r0 = RR - 0.44;
            box(0.14, len, 2 * (top + yt), red, r0 + 0.07, 0, 0);
            for (const s of [-1, 1]) {
              box(RR + 0.17 - r0, len, yt, red, (r0 + RR + 0.17) / 2, 0, s * (top + yt / 2));
              box(pw, len, ph, iron, RR, 0, s * (hg + ph / 2));
              const zc = s * (hg + ph / 2 + 0.01);
              for (const sr of [-1, 1]) box(ct, len + 2 * ct, ph - 0.02, cu, RR + sr * (pw / 2 + ct / 2), 0, zc);
              for (const st2 of [-1, 1]) box(pw, ct, ph - 0.02, cu, RR, st2 * (len / 2 + ct / 2), zc);
            }
            S.add(grp);
          }
          // the beamline to the observer, tangent at psi = -pi/2, and the observer's box
          S.tube([[0.4, -RR, 0], [DET[0] - 0.25, -RR, 0]], { c: '#b9bec5', metal: 0.95, rough: 0.22, r: 0.05 });
          S.box([0.36, 0.5, 0.5], DET, { c: '#3a3f46', metal: 0, rough: 0.7, coat: 0.2 });
          { const P = []; for (let i = 0; i < 24; i++) for (const z of [-0.4, 0.4]) { const a = (i / 24) * TAU; P.push([(RR + 0.25) * Math.cos(a), (RR + 0.25) * Math.sin(a), z]); } for (const y of [-0.25, 0.25]) for (const z of [-0.25, 0.25]) P.push([DET[0] + 0.18, DET[1] + y, z]); frame3(S, P, (ctx.host.clientWidth || 900) < 560 ? [0.9, -9.4, 8] : [0.7, -10, 6.6], [-0.93, 0.93, -0.82, 0.8]); }
          S.label(T('observer (far away)', '観測者（遠方）'), [DET[0] - 0.1, DET[1] + 0.5, 1.15], { small: true, align: 'middle', to: [DET[0], DET[1], 0.25] });
          S.label(T('bending magnet', '曲げ磁石'), [RR * Math.cos(0.25 * PI) + 1.7, RR * Math.sin(0.25 * PI) + 0.5, 0.65], { small: true, align: 'middle', to: [(RR - 0.1) * Math.cos(0.25 * PI) + 0.1, (RR - 0.1) * Math.sin(0.25 * PI) + 0.1, 0.39] });
          S.label(T('electron', '電子'), spot(S, 0, 0.0), { small: true, align: 'middle', to: [0, -RR, 0] }); st.leE = S.labels[S.labels.length - 1];
          st.e = S.sphere([0, -RR, 0], 0.1, { c: 'hl', glow: 1 });
          st.lobe = S.surface(() => [0, 0, 0], { u: [0, 1], v: [0, TAU], nu: 90, nv: 48, c: 'c2', glow: 0.7, opacity: 0.7, rough: 0.4 });
          st.cone = S.lines([], { c: 'hl', opacity: 0.9, w: 1.6 });

        },
        update(S, vv) {
          const gg = vv.g, bb = Math.sqrt(1 - 1 / (gg * gg)), fmax = synchF(bb, 0, 0);
          st.moveE = (psi) => {
            const p = [RR * Math.cos(psi), RR * Math.sin(psi), 0], e1 = [-Math.sin(psi), Math.cos(psi), 0], e2 = [-Math.cos(psi), -Math.sin(psi), 0], e3 = [0, 0, 1];
            st.e.at(p); st.leE.set([p[0] * 0.45, p[1] * 0.45, 0.3]).point([p[0], p[1], 0.06]);
            st.lobe.update((u, ph) => {
              const th = PI * u ** 3, r = (LOBE * synchF(bb, th, ph)) / fmax, s = Math.sin(th), c = Math.cos(th);
              return [0, 1, 2].map((i) => p[i] + r * (c * e1[i] + s * (Math.cos(ph) * e2[i] + Math.sin(ph) * e3[i])));
            });
            const ca = Math.cos(1 / gg), sa = Math.sin(1 / gg), Lc = 2.6;
            st.cone.update([[p, [p[0] + Lc * (ca * e1[0] + sa * e2[0]), p[1] + Lc * (ca * e1[1] + sa * e2[1]), 0]], [p, [p[0] + Lc * (ca * e1[0] - sa * e2[0]), p[1] + Lc * (ca * e1[1] - sa * e2[1]), 0]]]);
            S.invalidate();
          };
          st.moveE(st.psi ?? 1.5 * PI);
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const f2 = L.fig(st.v3, { x: [-3.2, 5], y: [-3.6, 3.2], equal: true, axes: false, grid: false, maxH: 380 });
          f2.line(L.sample(0, TAU, 200, (a) => [RR * Math.cos(a), RR * Math.sin(a)]), { c: 'muted', w: 3 });
          const bb = Math.sqrt(1 - 1 / (g * g)), fmax = synchF(bb, 0, 0);
          f2.poly(L.sample(-PI, PI, 400, (th) => { const r = (LOBE * synchF(bb, Math.abs(th), th < 0 ? 0 : 0)) / fmax; return [r * Math.cos(th), -RR - r * Math.sin(th)]; }), { c: 'c2', fill: 'c2', fo: 0.35 });
          f2.dot(0, -RR, { c: 'hl', r: 6 }); f2.rect(DET[0] - 0.2, -RR - 0.25, 0.4, 0.5, { fill: 'ink', fo: 0.8, nostroke: true });
        },
      });
    },
  };
})();
