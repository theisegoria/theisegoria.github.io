'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * A qubit's density matrix rho = (I + r . sigma) / 2 with Bloch vector r, |r| <= 1; eigenvalues (1 +- |r|) / 2,
   * purity (1 + |r|^2) / 2, von Neumann entropy in bits. Every chord through r splits rho into two pure states.
   * Free evolution with relaxation and dephasing (Bloch equations in the rotating frame, ground state |0> at +z):
   * x + i y decays as exp(-t / T2) while precessing at the detuning, z relaxes to +1 as exp(-t / T1),
   * 1 / T2 = 1 / (2 T1) + 1 / T_phi.
   * Decoherence by an environment of N spins (Zurek's model): H = sigma_z (x) sum_k g_k sigma_z^(k); with each
   * environment spin starting with polarization p along z, the qubit's coherence is multiplied by
   * r(t) = prod_k [cos(2 g_k t) + i p sin(2 g_k t)].
   */
  const norm = (v) => Math.hypot(v[0], v[1], v[2]);
  const H2 = (p) => (p <= 0 || p >= 1 ? 0 : -p * Math.log2(p) - (1 - p) * Math.log2(1 - p));
  function rho(r) {
    const R = norm(r);
    return { p00: (1 + r[2]) / 2, p11: (1 - r[2]) / 2, re01: r[0] / 2, im01: -r[1] / 2, lp: (1 + R) / 2, lm: (1 - R) / 2, purity: (1 + R * R) / 2, S: H2((1 + R) / 2), R };
  }
  // a direction turned by chi from r-hat toward a fixed perpendicular, and the chord through r along it
  function chordDir(r, chi) {
    const R = norm(r), u = R > 1e-9 ? r.map((c) => c / R) : [0, 0, 1];
    let e = Math.abs(u[2]) < 0.95 ? [-u[0] * u[2], -u[1] * u[2], 1 - u[2] * u[2]] : [1 - u[0] * u[0], -u[0] * u[1], -u[0] * u[2]];
    const ne = norm(e); e = e.map((c) => c / ne);
    return u.map((c, i) => Math.cos(chi) * c + Math.sin(chi) * e[i]);
  }
  function chord(r, chi) {
    const d = chordDir(r, chi), b = r[0] * d[0] + r[1] * d[1] + r[2] * d[2], c = norm(r) ** 2 - 1, s = Math.sqrt(Math.max(0, b * b - c));
    const tp = -b + s, tm = -b - s, P = r.map((x, i) => x + tp * d[i]), Mn = r.map((x, i) => x + tm * d[i]);
    const wp = tp - tm > 1e-12 ? -tm / (tp - tm) : 0.5;
    return { d, Pp: P, Pm: Mn, wp, wm: 1 - wp };
  }
  const T2of = (T1, Tphi) => 1 / (1 / (2 * T1) + 1 / Tphi);
  function bloch(r0, T1, Tphi, det, t) {   // det in MHz, times in microseconds
    const T2 = T2of(T1, Tphi), dec = Math.exp(-t / T2), ph = TAU * det * t, c = Math.cos(ph), s = Math.sin(ph);
    return [dec * (r0[0] * c - r0[1] * s), dec * (r0[0] * s + r0[1] * c), 1 + (r0[2] - 1) * Math.exp(-t / T1)];
  }
  function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let q = s; q = Math.imul(q ^ (q >>> 15), q | 1); q ^= q + Math.imul(q ^ (q >>> 7), q | 61); return ((q ^ (q >>> 14)) >>> 0) / 4294967296; }; }
  const couplings = (N, seed = 11) => { const u = rng(seed); return L.seq(N, () => 0.2 + 0.8 * u()); };
  function envFactor(g, t, p = 0) {   // complex product, as [re, im]
    let re = 1, im = 0;
    for (const gk of g) { const c = Math.cos(2 * gk * t), s = p * Math.sin(2 * gk * t), r2 = re * c - im * s; im = re * s + im * c; re = r2; }
    return [re, im];
  }
  const tauD = (g, p = 0) => 1 / Math.sqrt(2 * (1 - p * p) * g.reduce((a, x) => a + x * x, 0));
  const M = { norm, H2, rho, chordDir, chord, T2of, bloch, couplings, envFactor, tauD };
  (window.LabModels = window.LabModels || {})['density-matrix-decoherence'] = M;

  /* ================= 1. the Bloch ball (3D) ================= */
  const clampBall = (r) => { const R = norm(r); return R > 1 ? r.map((c) => c / R) : r; };
  function matrixPanel(host, r) {
    const q = rho(r), f = L.fig(host, { x: [0, 2], y: [0, 2], equal: true, axes: false, grid: false, maxH: 300 });
    const cell = (i, j) => [0.5 + j, 1.5 - i], name = [[tx`\(\rho_{00}\)`, tx`\(\rho_{01}\)`], [tx`\(\rho_{10}\)`, tx`\(\rho_{11}\)`]];
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const [cx, cy] = cell(i, j); f.rect(cx - 0.47, cy - 0.47, 0.94, 0.94, { c: 'muted', w: 1, fill: 'plate', fo: 0.4 }); f.text(cx - 0.42, cy + 0.36, name[i][j], { small: true, anchor: 'start', layer: 'main' }); }
    for (const [i, p] of [[0, q.p00], [1, q.p11]]) { const [cx, cy] = cell(i, i); f.rect(cx - 0.1, cy - 0.42, 0.36, 0.72 * p, { c: 'c1', fill: 'c1', fo: 0.6, w: 1 }); f.text(cx + 0.42, cy + 0.36, fmt(p, 3), { small: true, anchor: 'end', layer: 'main' }); }
    for (const [i, j, s] of [[0, 1, 1], [1, 0, -1]]) {
      const [cx, cy] = cell(i, j), re = q.re01, im = s * q.im01, k = 0.6, cc = [cx + 0.06, cy - 0.08];   // |rho01| <= 1/2 fills the circle
      f.circle(cc[0], cc[1], 0.3, { c: 'muted', w: 1, dash: '3 3' });
      f.arrow(cc, [cc[0] + k * re, cc[1] + k * im], { c: 'c2', w: 2.4 });
      f.text(cx + 0.42, cy + 0.36, fmt(Math.hypot(re, im), 3), { small: true, anchor: 'end', layer: 'main' });
    }
  }
  /* The nearest camera that looks along -dir and keeps every point of pts inside a box of the frame, in normalized
     device coordinates [left, right, bottom, top]; it becomes the Reset view too. With `live` the reader's own
     direction is kept (and nothing moves once the reader has zoomed). */
  const frame = (S, pts, dir, box = [-0.86, 0.86, -0.78, 0.82], live = false) => {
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

  D['dmd-bloch-ball'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx; st.v = v;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap2 = L.h('p', 'lab-cap', st.c1); st.g2 = L.h('div', '', st.c1);
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const r = clampBall([v.x, v.y, v.z]), q = rho(r), C = chord(r, v.chi * DEG); st.r = r; st.C = C;
      L.setText(st.cap1, T(tx`The Bloch ball. Pure states lie on the glass surface, with \(|0\rangle\) at the top and \(|1\rangle\) at the bottom; mixed states fill the inside, and the center is the maximally mixed state \(I/2\). Drag the gold tip of the Bloch vector \(\mathbf r\). The chord through it shows one way to make this state as a mixture of two pure states (the spheres, sized by their weights); turn the chord with the slider and every chord gives the same density matrix.`, tx`ブロッホ球です。純粋状態はガラスの表面にあり、\(|0\rangle\) が上、\(|1\rangle\) が下です。混合状態は内部を満たし、中心は最大混合状態 \(I/2\) です。ブロッホベクトル \(\mathbf r\) の金色の先端をドラッグしてください。それを通る弦は、この状態を 2 つの純粋状態の混合として作る方法の 1 つを示します（球の大きさは重みを表します）。スライダーで弦を回してみると、どの弦からも同じ密度行列が得られます。`));
      L.setText(st.cap2, T(tx`The density matrix \(\rho=\tfrac12(I+\mathbf r\cdot\boldsymbol\sigma)\). The diagonal holds the populations of \(|0\rangle\) and \(|1\rangle\); the off-diagonal coherence \(\rho_{01}=(x-iy)/2\) is drawn as an arrow in the complex plane, filling its circle when \(|\rho_{01}|=1/2\).`, tx`密度行列 \(\rho=\tfrac12(I+\mathbf r\cdot\boldsymbol\sigma)\) です。対角成分は \(|0\rangle\) と \(|1\rangle\) の占有数で、非対角のコヒーレンス \(\rho_{01}=(x-iy)/2\) は複素平面上の矢印で描き、\(|\rho_{01}|=1/2\) のとき円いっぱいになります。`));
      L.setText(st.cap3, T(tx`Purity \(\mathrm{Tr}\,\rho^2\) and von Neumann entropy \(S\) depend only on the length \(|\mathbf r|\): one bit of ignorance at the center, none on the surface.`, tx`純度 \(\mathrm{Tr}\,\rho^2\) とフォン・ノイマン・エントロピー \(S\) は、長さ \(|\mathbf r|\) だけで決まります。中心で 1 ビットの不確かさ、表面では 0 です。`));
      st.g2.replaceChildren(); st.g3.replaceChildren();
      matrixPanel(st.g2, r);
      const g = L.fig(st.g3, { x: [0, 1], y: [0, 1.05], aspect: 0.7, maxH: 250, xlabel: tx`\(|\mathbf r|\)` });
      g.line(L.sample(0, 1, 120, (R) => [R, (1 + R * R) / 2]), { c: 'c1', w: 2.4 });
      g.line(L.sample(0, 1, 200, (R) => [R, H2((1 + R) / 2)]), { c: 'c4', w: 2.4 });
      g.dot(q.R, q.purity, { c: 'hl', r: 5 }); g.dot(q.R, q.S, { c: 'hl', r: 5 });
      g.text(0.3, 0.545, tx`\(\mathrm{Tr}\,\rho^2\)`, { small: true, anchor: 'start', dy: 20, c: 'c1', layer: 'main' }); g.text(0.3, H2(0.65), T(tx`\(S\) (bits)`, tx`\(S\)（ビット）`), { small: true, anchor: 'end', dx: -4, dy: 18, c: 'c4', layer: 'main' });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'hl', label: T(tx`Bloch vector \(\mathbf r\)`, tx`ブロッホベクトル \(\mathbf r\)`) }, { c: 'c2', label: T('a decomposition into two pure states', '2 つの純粋状態への分解') }, { c: 'c3', label: T('the eigenstates (the decomposition at 0°)', '固有状態（0° での分解）') }]);
      ctx.readout([
        { k: tx`\(\mathbf r=(x,y,z)\)`, v: tx`\((${fmt(r[0], 2)},\ ${fmt(r[1], 2)},\ ${fmt(r[2], 2)}),\ |\mathbf r|=${fmt(q.R, 3)}\)` },
        { k: T('eigenvalues', '固有値'), v: tx`\(${fmt(q.lp, 3)},\ ${fmt(q.lm, 3)}\)` },
        { k: T(tx`purity \(\mathrm{Tr}\,\rho^2\)`, tx`純度 \(\mathrm{Tr}\,\rho^2\)`), v: fmt(q.purity, 3), tone: 'key' },
        { k: T(tx`entropy \(S\)`, tx`エントロピー \(S\)`), v: tx`\(${fmt(q.S, 3)}\ \mathrm{bit}\)` },
        { k: T('this mixture', 'この混合'), v: tx`\(${fmt(C.wp, 3)}\,|\psi_1\rangle\langle\psi_1|+${fmt(C.wm, 3)}\,|\psi_2\rangle\langle\psi_2|\)` },
      ], norm([v.x, v.y, v.z]) > 1.0001
        ? T('The three sliders asked for a point outside the ball, which is not a valid state; it has been pulled back to the surface.', '3 つのスライダーが球の外の点を指定しました。これは正当な状態ではないので、表面まで引き戻しています。')
        : q.R > 0.999
          ? T('On the surface the state is pure: the chord shrinks to the point itself, and there is only one way to write it.', '表面では状態は純粋です。弦はその点自身に縮み、書き方は 1 通りしかありません。')
          : T('The same density matrix arises from infinitely many different mixtures of pure states, and no measurement can tell them apart: the density matrix is all there is to know.', '同じ密度行列が、無数の異なる純粋状態の混合から生じ、どんな測定でも区別できません。知りうることは密度行列がすべてです。'));
      const H = (ctx.host.clientWidth || 900) < 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: H ? 0.95 : 0.56, maxH: 520, camera: [4.3, -3.3, 2.0], target: [0, 0, 0.02], fov: 30,
        label: T('3D Bloch ball with a Bloch vector and one decomposition into pure states. Drag to rotate; drag the gold tip to move the state.', 'ブロッホベクトルと純粋状態への分解を 1 つ描いた 3D ブロッホ球。ドラッグで回転でき、金色の先端をドラッグすると状態が動きます。'),
        init(S) {
          st.flat = false; const TH = S.THREE;
          { const P = []; for (let i = 0; i < 24; i++) for (let j = 0; j <= 8; j++) { const a = (i / 24) * TAU, b = PI * (j / 8 - 0.5); P.push([Math.cos(b) * Math.cos(a), Math.cos(b) * Math.sin(a), Math.sin(b)]); } frame(S, P, [4.3, -3.3, 2.0], H ? [-0.8, 0.8, -0.8, 0.8] : [-0.9, 0.9, -0.8, 0.8]); }
          const ball = new TH.Mesh(new TH.SphereGeometry(1, 128, 80), S.mat('#dfe8f2', { glass: true, thickness: 0.05, ior: 1.3, rough: 0.05 })); S.add(ball);
          const ring = (n, c) => { const pts = L.seq(129, (i) => { const a = (i / 128) * TAU; return n === 'z' ? [Math.cos(a), Math.sin(a), 0] : n === 'y' ? [Math.cos(a), 0, Math.sin(a)] : [0, Math.cos(a), Math.sin(a)]; }); return S.polyline(pts, { c, opacity: 1 }); };
          ring('z', 'muted'); ring('y', 'muted'); ring('x', 'muted');
          S.lines([[[-1.25, 0, 0], [1.25, 0, 0]], [[0, -1.25, 0], [0, 1.25, 0]], [[0, 0, -1.25], [0, 0, 1.25]]], { c: 'muted', opacity: 1 });
          S.label(tx`\(|0\rangle\)`, [0, 0, 1.13], { dx: 8, dy: 4 }); S.label(tx`\(|1\rangle\)`, [0, 0, -1.13], { dx: 8, dy: 10 }); S.label(tx`\(|{+}\rangle\)`, [1.25, 0, 0], { align: 'middle', dy: 24 }); S.label(tx`\(|{+i}\rangle\)`, [0, 1.27, 0], { dx: 8, dy: 4 });
          S.sphere([0, 0, 0], 0.025, { c: 'ink' });
          st.lr = S.label(tx`\(\mathbf r\)`, [0, 0, 0], { align: 'end', dx: -12, dy: 0 });
          st.arr = S.arrow([0, 0, 0], [0.3, 0.1, 0.4], { c: 'hl', r: 0.024 });
          st.chordL = S.tube([[0, 0, 0], [0, 0, 1e-3]], { c: 'c2', r: 0.011 });
          st.eig = S.lines([[[0, 0, 0], [0, 0, 1]]], { c: 'c3', opacity: 1, w: 1.6 });
          st.sp = S.sphere([0, 0, 1], 0.05, { c: 'c2' }); st.sm = S.sphere([0, 0, -1], 0.05, { c: 'c2' });
          st.ep = S.sphere([0, 0, 1], 0.03, { c: 'c3' }); st.em = S.sphere([0, 0, -1], 0.03, { c: 'c3' });
          st.h = S.handle([0.3, 0.1, 0.4], { c: 'hl', r: 0.06, facing: true, onDrag: (p) => {
            let w = [p.x, p.y, p.z]; const R = norm(w); if (R > 1) w = w.map((c) => c / R);
            w = w.map((c) => Math.round(c * 100) / 100);
            st.ctx.set('x', w[0], true); st.ctx.set('y', w[1], true); st.ctx.set('z', w[2]); return w;
          } });
        },
        update(S) {
          const r2 = st.r, C2 = st.C, R = norm(r2), u = R > 1e-6 ? r2.map((c) => c / R) : [0, 0, 1];
          st.arr.set([0, 0, 0], R > 1e-6 ? r2 : [0, 0, 1e-6]); st.h.at(r2); st.lr.set(r2.map((c) => c * 0.6)).show(R > 0.25);
          st.chordL.update([C2.Pm, C2.Pp]);
          st.sp.at(C2.Pp); st.sm.at(C2.Pm); st.sp.scale.setScalar(0.025 + 0.06 * Math.sqrt(C2.wp)); st.sm.scale.setScalar(0.025 + 0.06 * Math.sqrt(C2.wm));
          st.eig.update([[u.map((c) => -c), u]]); st.ep.at(u); st.em.at(u.map((c) => -c));
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const f2 = L.fig(st.v3, { x: [-1.3, 1.3], y: [-1.3, 1.3], equal: true, axes: false, grid: false, maxH: 340 });
          f2.circle(0, 0, 1, { c: 'ink', w: 1.6, fill: 'plate' }); f2.seg([-1.2, 0], [1.2, 0], { c: 'muted', w: 1 }); f2.seg([0, -1.2], [0, 1.2], { c: 'muted', w: 1 });
          f2.seg([C.Pm[0], C.Pm[2]], [C.Pp[0], C.Pp[2]], { c: 'c2', w: 2 }); f2.arrow([0, 0], [r[0], r[2]], { c: 'hl', w: 2.4 });
          f2.handle(r[0], r[2], { c: 'hl', bounds: [-1, 1, -1, 1], label: T('Bloch vector, x and z', 'ブロッホベクトルの x と z'), onDrag: (x, z) => { let w = [x, r[1], z]; const R = norm(w); if (R > 1) w = w.map((c) => c / R); ctx.set('x', Math.round(w[0] * 100) / 100, true); ctx.set('z', Math.round(w[2] * 100) / 100); } });
        },
      });
    },
  };

  /* ================= 2. relaxation and dephasing ================= */
  D['dmd-t1-t2'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const T1 = v.T1, Tphi = v.Tphi >= 1000 ? Infinity : v.Tphi, T2 = T2of(T1, Tphi), det = v.det, th0 = v.th0 * DEG, r0 = [Math.sin(th0), 0, Math.cos(th0)];
      const tmax = 3 * Math.max(T1, T2), path = L.sample(0, tmax, 600, (t) => bloch(r0, T1, Tphi, det, t));
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`The Bloch vector of a qubit left alone, seen from above (left, the equatorial plane) and from the side (right, the \(x\)-\(z\) plane). Dephasing shrinks the equatorial part at the rate \(1/T_2\) while the detuning turns it; relaxation pulls \(z\) up to the ground state \(|0\rangle\) at the rate \(1/T_1\). Drag the gold starting point on the side view.`, tx`放っておかれた量子ビットのブロッホベクトルを、上から（左、赤道面）と横から（右、\(x\)-\(z\) 平面）見ています。位相緩和は赤道面内の成分を速さ \(1/T_2\) で縮め、離調がそれを回します。エネルギー緩和は \(z\) を速さ \(1/T_1\) で基底状態 \(|0\rangle\) へ引き上げます。横から見た図の金色の出発点をドラッグしてください。`));
      const pr = L.h('div', '', c1); pr.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:10px';
      const a1 = L.h('div', '', pr), a2 = L.h('div', '', pr);
      const top = L.fig(a1, { x: [-1.22, 1.22], y: [-1.32, 1.32], equal: true, axes: false, grid: false, maxH: 340 });
      const side = L.fig(a2, { x: [-1.22, 1.22], y: [-1.32, 1.32], equal: true, axes: false, grid: false, maxH: 340 });
      for (const f of [top, side]) { f.circle(0, 0, 1, { c: 'ink', w: 1.4, fill: 'plate' }); f.seg([-1.1, 0], [1.1, 0], { c: 'muted', w: 1 }); f.seg([0, -1.1], [0, 1.1], { c: 'muted', w: 1 }); }
      top.text(1.1, 0, tx`\(x\)`, { small: true, dy: 14, anchor: 'end', layer: 'main' }); top.text(0, 1.1, tx`\(y\)`, { small: true, dx: 8, anchor: 'start', layer: 'main' });
      side.text(1.1, 0, tx`\(x\)`, { small: true, dy: 14, anchor: 'end', layer: 'main' }); side.text(0, 1.04, tx`\(|0\rangle\)`, { small: true, dx: 6, dy: -6, anchor: 'start', layer: 'main' }); side.text(0, -1.04, tx`\(|1\rangle\)`, { small: true, dx: 6, dy: 14, anchor: 'start', layer: 'main' });
      top.line(path.map((p) => [p[0], p[1]]), { c: 'c1', w: 1.8 }); side.line(path.map((p) => [p[0], p[2]]), { c: 'c1', w: 1.8 });
      side.handle(r0[0], r0[2], { c: 'hl', label: T('initial state', '初期状態'), onDrag: (x, z) => ctx.set('th0', clamp(Math.round(Math.atan2(Math.max(0, x), z) / DEG), 0, 180)) });
      L.h('p', 'lab-cap', c2, T(tx`The components against time, with the length of the equatorial part \(\sqrt{x^2+y^2}=|2\rho_{01}|\) and the purity. Coherence dies with \(T_2\); the populations settle with \(T_1\). Since \(1/T_2=1/2T_1+1/T_\phi\), \(T_2\) can never exceed \(2T_1\).`, tx`成分を時間に対して描き、赤道面内の成分の長さ \(\sqrt{x^2+y^2}=|2\rho_{01}|\) と純度も示しています。コヒーレンスは \(T_2\) で消え、占有数は \(T_1\) で落ち着きます。\(1/T_2=1/2T_1+1/T_\phi\) なので、\(T_2\) が \(2T_1\) を超えることはありません。`));
      const g = L.fig(c2, { x: [0, tmax], y: [-1.05, 1.05], aspect: 0.72, maxH: 330, xlabel: T(tx`time \(t\) (\(\mu\mathrm s\))`, tx`時間 \(t\)（\(\mu\mathrm s\)）`) });
      g.hline(0, { c: 'muted', w: 1 });
      g.line(path.map((p, i) => [(i / 600) * tmax, p[0]]), { c: 'c1', w: 1.6 });
      g.line(path.map((p, i) => [(i / 600) * tmax, p[2]]), { c: 'c2', w: 2.2 });
      g.line(path.map((p, i) => [(i / 600) * tmax, Math.hypot(p[0], p[1])]), { c: 'c3', w: 2.2, dash: '6 4' });
      g.line(path.map((p, i) => [(i / 600) * tmax, (1 + norm(p) ** 2) / 2]), { c: 'c4', w: 1.8 });
      g.vline(T2, { c: 'c3', dash: '3 3', w: 1 }); g.vline(T1, { c: 'c2', dash: '3 3', w: 1 });
      g.text(T2, -1.0, tx`\(T_2\)`, { small: true, dx: 5, dy: -4, anchor: 'start', c: 'c3', layer: 'main' }); g.text(T1, -0.84, tx`\(T_1\)`, { small: true, dx: 5, dy: -4, anchor: 'start', c: 'c2', layer: 'main' });
      L.legend(ctx.host, [{ c: 'c1', label: tx`\(x\)` }, { c: 'c2', label: tx`\(z\)` }, { c: 'c3', dash: true, label: T(tx`coherence \(\sqrt{x^2+y^2}\)`, tx`コヒーレンス \(\sqrt{x^2+y^2}\)`) }, { c: 'c4', label: T(tx`purity \(\mathrm{Tr}\,\rho^2\)`, tx`純度 \(\mathrm{Tr}\,\rho^2\)`) }, { c: 'hl', kind: 'dot', label: T('state now', '現在の状態') }]);
      const draw = (t) => {
        const p = bloch(r0, T1, Tphi, det, t); for (const f of [top, side, g]) f.clear('over');
        top.arrow([0, 0], [p[0], p[1]], { c: 'hl', w: 2.4, layer: 'over' }); side.arrow([0, 0], [p[0], p[2]], { c: 'hl', w: 2.4, layer: 'over' });
        g.vline(t, { c: 'hl', w: 1.4, layer: 'over' }); g.dot(t, p[2], { c: 'hl', r: 4.5, layer: 'over' });
        return p;
      };
      const tq = Math.min(tmax, 2 * T2), pq = draw(tq);
      ctx.readout([
        { k: T(tx`\(T_2=\bigl(1/2T_1+1/T_\phi\bigr)^{-1}\)`, tx`\(T_2=\bigl(1/2T_1+1/T_\phi\bigr)^{-1}\)`), v: tx`\(${fmt(T2, 1)}\ \mu\mathrm s\ \ (2T_1=${fmt(2 * T1, 0)}\ \mu\mathrm s)\)`, tone: 'key' },
        { k: T(tx`at \(t=2T_2\): coherence, population of \(|1\rangle\)`, tx`\(t=2T_2\) で：コヒーレンス、\(|1\rangle\) の占有数`), v: tx`\(${fmt(Math.hypot(pq[0], pq[1]), 3)},\ ${fmt((1 - pq[2]) / 2, 3)}\)` },
        { k: T(tx`precession during \(T_2\)`, tx`\(T_2\) の間の歳差`), v: tx`\(${fmt(360 * det * T2, 0)}^\circ\)` },
        { k: T(tx`purity at \(t=2T_2\)`, tx`\(t=2T_2\) での純度`), v: fmt((1 + norm(pq) ** 2) / 2, 3) },
      ], !Number.isFinite(Tphi)
        ? T(tx`With no pure dephasing, \(T_2\) reaches its ceiling of \(2T_1\): every loss of coherence comes from the energy relaxation itself.`, tx`純粋な位相緩和がないと、\(T_2\) は上限の \(2T_1\) に達します。コヒーレンスの損失はすべて、エネルギー緩和そのものから生じます。`)
        : T(tx`The state ends at the ground state, which is pure: relaxation can restore purity, while dephasing alone would leave the vector stranded on the \(z\) axis, mixed.`, tx`状態は純粋な基底状態に行き着きます。エネルギー緩和は純度を取り戻せますが、位相緩和だけならベクトルは \(z\) 軸上に取り残され、混合したままになります。`));
      st.anim = L.animator(ctx.host, (dt, t, lab) => { const tt = Math.min(tmax, (t / 6) * tmax); draw(tt); lab.textContent = T(`time ${fmt(tt, 1)} μs`, `時間 ${fmt(tt, 1)} μs`); return tt < tmax; }, { autoplay: false, once: true, initialT: (tq / tmax) * 6 });
    },
  };

  /* ================= 3. a qubit entangling with an environment ================= */
  const TMAX = 6, SHOWN = 24;
  D['dmd-environment'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const N = Math.round(v.N), p = v.pol, gk = couplings(N), tau = p < 1 ? tauD(gk, p) : Infinity;
      const curve = L.sample(0, TMAX, 900, (t) => { const [re, im] = envFactor(gk, t, p); return [t, Math.hypot(re, im)]; });
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`The qubit starts in \((|0\rangle+|1\rangle)/\sqrt2\) and each of ${N} environment spins turns one way if the qubit is \(|0\rangle\) and the other way if it is \(|1\rangle\), at its own rate \(g_k\). Each small circle is one environment spin, with its two conditional states (blue for \(|0\rangle\), orange for \(|1\rangle\)); the further apart they swing, the better that spin has recorded the qubit${N > SHOWN ? ` (the first ${SHOWN} are drawn)` : ''}.`, tx`量子ビットは \((|0\rangle+|1\rangle)/\sqrt2\) から始まり、${N} 個の環境のスピンはそれぞれ、量子ビットが \(|0\rangle\) なら一方へ、\(|1\rangle\) なら逆へ、固有の速さ \(g_k\) で回ります。小さな円の 1 つ 1 つが環境のスピンで、2 つの条件つき状態（\(|0\rangle\) は青、\(|1\rangle\) はオレンジ）を示します。2 つが離れるほど、そのスピンは量子ビットをよく記録しています${N > SHOWN ? `（最初の ${SHOWN} 個を描いています）` : ''}。`));
      const ns = Math.min(N, SHOWN), cols = Math.min(ns, ns <= 9 ? 3 : ns <= 16 ? 4 : 5), rows = Math.ceil(ns / cols);
      const env = L.fig(c1, { x: [0, cols], y: [-rows, 0], equal: true, axes: false, grid: false, maxH: Math.min(340, 110 * rows + 20) });
      L.h('p', 'lab-cap', c1, T(tx`The qubit's own state in the equatorial plane of its Bloch ball: its coherence is the product of the overlaps of all those pairs.`, tx`量子ビット自身の状態を、ブロッホ球の赤道面に描いています。コヒーレンスは、それらの組すべての重なりの積です。`));
      const qb = L.fig(c1, { x: [-1.15, 1.15], y: [-1.15, 1.15], equal: true, axes: false, grid: false, maxH: 240 });
      qb.circle(0, 0, 1, { c: 'ink', w: 1.4, fill: 'plate' }); qb.seg([-1.1, 0], [1.1, 0], { c: 'muted', w: 1 }); qb.seg([0, -1.1], [0, 1.1], { c: 'muted', w: 1 });
      L.h('p', 'lab-cap', c2, T(tx`The length of the qubit's Bloch vector, \(|r(t)|=2|\rho_{01}|\), with the Gaussian decay \(e^{-(t/\tau_D)^2}\) expected for many spins, and the qubit's entropy, which measures how entangled it has become. Drag the gold time marker.`, tx`量子ビットのブロッホベクトルの長さ \(|r(t)|=2|\rho_{01}|\) を、多数のスピンで期待されるガウス型の減衰 \(e^{-(t/\tau_D)^2}\) と、量子ビットのエントロピー（どれだけ環境ともつれたかの尺度）とともに描いています。金色の時刻の印をドラッグしてください。`));
      const g = L.fig(c2, { x: [0, TMAX], y: [0, 1.05], aspect: 0.66, maxH: 330, xlabel: T(tx`time \(g\,t\)`, tx`時間 \(g\,t\)`) });
      g.area(curve, { c: 'c1', fo: 0.12, base: 0 }); g.line(curve, { c: 'c1', w: 2.2 });
      if (Number.isFinite(tau)) g.line(L.sample(0, TMAX, 200, (t) => [t, Math.exp(-((t / tau) ** 2))]), { c: 'c2', w: 1.6, dash: '5 4' });
      g.line(curve.map(([t, R]) => [t, H2((1 + R) / 2)]), { c: 'c4', w: 1.6 });
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`coherence \(|r(t)|\)`, tx`コヒーレンス \(|r(t)|\)`) }, { c: 'c2', dash: true, label: T(tx`Gaussian \(e^{-(t/\tau_D)^2}\)`, tx`ガウス型 \(e^{-(t/\tau_D)^2}\)`) }, { c: 'c4', label: T('entropy of the qubit (bits)', '量子ビットのエントロピー（ビット）') }]);
      const draw = (t) => {
        const [re, im] = envFactor(gk, t, p), R = Math.hypot(re, im);
        env.clear('over'); qb.clear('over'); g.clear('over');
        for (let k = 0; k < Math.min(N, SHOWN); k++) {
          const cx = (k % cols) + 0.5, cy = -Math.floor(k / cols) - 0.5, a = 2 * gk[k] * t, rr = 0.4;
          // environment spin k starts along +x (tilted toward z by its polarization) and precesses by +-2 g_k t about z
          const ex = Math.sqrt(1 - p * p);
          env.circle(cx, cy, rr, { c: 'muted', w: 1, layer: 'over' });
          env.arrow([cx, cy], [cx + rr * ex * Math.cos(a), cy + rr * ex * Math.sin(a)], { c: 'c1', w: 1.8, layer: 'over' });
          env.arrow([cx, cy], [cx + rr * ex * Math.cos(-a), cy + rr * ex * Math.sin(-a)], { c: 'c2', w: 1.8, layer: 'over' });
        }
        qb.arrow([0, 0], [re, -im], { c: 'hl', w: 2.6, layer: 'over' }); qb.circle(0, 0, R, { c: 'hl', w: 1, dash: '3 3', layer: 'over' });
        g.vline(t, { c: 'hl', w: 1.2, layer: 'over' }); g.dot(t, R, { c: 'hl', r: 5, layer: 'over' });
        return { re, im, R };
      };
      const now = draw(v.t);
      g.handle(v.t, now.R, { c: 'hl', axis: 'x', bounds: [0, TMAX, 0, 1.05], label: T('time', '時刻'), onDrag: (x) => ctx.set('t', clamp(Math.round(x * 100) / 100, 0, TMAX)) });
      let rec = null; for (let i = 1; i < curve.length - 1; i++) { if (curve[i][0] > (Number.isFinite(tau) ? 2 * tau : 1) && curve[i][1] > 0.5 && curve[i][1] >= curve[i - 1][1] && curve[i][1] >= curve[i + 1][1]) { rec = curve[i]; break; } }
      ctx.readout([
        { k: T(tx`coherence \(|r(t)|=\prod_k|\cos2g_kt+ip\sin2g_kt|\)`, tx`コヒーレンス \(|r(t)|=\prod_k|\cos2g_kt+ip\sin2g_kt|\)`), v: fmt(now.R, 4), tone: 'key' },
        { k: T(tx`decoherence time \(\tau_D=\bigl(2(1-p^2)\sum g_k^2\bigr)^{-1/2}\)`, tx`デコヒーレンス時間 \(\tau_D=\bigl(2(1-p^2)\sum g_k^2\bigr)^{-1/2}\)`), v: Number.isFinite(tau) ? tx`\(${fmt(tau, 3)}/g\)` : '∞' },
        { k: T(tx`qubit entropy \(S\)`, tx`量子ビットのエントロピー \(S\)`), v: tx`\(${fmt(H2((1 + now.R) / 2), 3)}\ \mathrm{bit}\)` },
        { k: T('first strong revival', '最初の大きな回復'), v: rec ? tx`\(g\,t=${fmt(rec[0], 2)}\), \(|r|=${fmt(rec[1], 2)}\)` : T('none in this window', 'この範囲ではなし') },
      ], p >= 0.999
        ? T('An environment already sitting in eigenstates of the coupling cannot record anything: each spin only picks up a phase, the qubit precesses, and its coherence survives.', '結合の固有状態にすでにある環境は、何も記録できません。各スピンは位相を受け取るだけで、量子ビットは歳差運動し、そのコヒーレンスは生き残ります。')
        : N <= 4
          ? T('With only a few spins the record is imperfect and periodically forgotten: the coherence comes back. A large environment pushes these revivals out to unreachably long times.', 'スピンが少ないと記録は不完全で、周期的に忘れられ、コヒーレンスが戻ってきます。大きな環境では、この回復は到達できないほど長い時間の先へ押しやられます。')
          : T('Nothing happens to the qubit locally: its populations never change. The off-diagonal terms vanish because the environment now holds a record of which state the qubit was in.', '量子ビットそのものには局所的に何も起きておらず、占有数は変わりません。非対角項が消えるのは、量子ビットがどちらの状態にあったかの記録を、環境が保持するようになったからです。'));
      st.anim = L.animator(ctx.host, (dt, t, lab) => { const tt = Math.min(TMAX, t * 0.6); draw(tt); lab.textContent = T(`time g t = ${fmt(tt, 2)}`, `時間 g t = ${fmt(tt, 2)}`); return tt < TMAX; }, { autoplay: false, once: true, initialT: v.t / 0.6 });
    },
  };
})();
