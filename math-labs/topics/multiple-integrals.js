'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180, SQPI = Math.sqrt(PI);
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  // numbers for TeX: fixed decimals, no exponent, no negative zero
  const fmt = (x, d = 3) => { if (!Number.isFinite(x)) return '\\infty'; const a = Number(x.toFixed(d)); return a === 0 ? '0' : (a < 0 ? '-' : '') + String(Math.abs(a)); };

  /* ---------------- models (no DOM) ----------------
   * 1. Three solids over regions of the square [-2, 2]^2, each with a closed-form volume:
   *    mode 0, the paraboloid z = 4 - x^2 - y^2 over the disc x^2 + y^2 <= 4, V = 8 pi;
   *    mode 1, the hemisphere z = sqrt(4 - x^2 - y^2) over the same disc, V = 16 pi / 3;
   *    mode 2, z = 2 + x/2 + y^2/4 over the lens |y| <= 2 - x^2/2, V = 64/3 + 256/105 = 2496/105.
   *    The function is extended by zero outside its region, and the Riemann sum on an n x n grid samples each cell
   *    at the fraction (sx, sy) of the way across it: S_n = sum f(x_i*, y_j*) dA, dA = (4/n)^2.
   * 2. Maps from (r, theta) to the plane: polar (r cos, r sin), J = r; elliptic polar (a r cos, b r sin), J = a b r;
   *    the meridian half-plane of spherical coordinates, (s, z) = (r sin theta, r cos theta), J = r, whose cells,
   *    revolved about the z axis, sweep the volume s dA per radian of phi (Pappus), so dV = r^2 sin theta dr dtheta dphi.
   *    Exact cell areas: c (r2^2 - r1^2)/2 dtheta; exact revolved volume per radian: (r2^3 - r1^3)/3 (cos t1 - cos t2).
   * 3. The Gaussian e^{-k(x^2+y^2)}: its mass over the square [-a, a]^2 is (sqrt(pi/k) erf(sqrt(k) a))^2, over the disc
   *    of radius R it is pi/k (1 - e^{-k R^2}), and the inscribed and circumscribed discs squeeze the square. */
  const B = 2;
  const SOLIDS = [
    { f: (x, y) => 4 - x * x - y * y, inside: (x, y) => x * x + y * y <= 4, V: 8 * PI, zmax: 4 },
    { f: (x, y) => Math.sqrt(Math.max(0, 4 - x * x - y * y)), inside: (x, y) => x * x + y * y <= 4, V: (16 * PI) / 3, zmax: 2 },
    { f: (x, y) => 2 + x / 2 + (y * y) / 4, inside: (x, y) => Math.abs(y) <= 2 - (x * x) / 2, V: 2496 / 105, zmax: 3.1 },
  ];
  const fz = (mode, x, y) => (SOLIDS[mode].inside(x, y) ? SOLIDS[mode].f(x, y) : 0);
  const exactVolume = (mode) => SOLIDS[mode].V;
  function riemann(mode, n, sx = 0.5, sy = 0.5) {
    const h = (2 * B) / n, S = SOLIDS[mode];
    let s = 0, count = 0;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const x = -B + (i + sx) * h, y = -B + (j + sy) * h;
      if (S.inside(x, y)) { s += S.f(x, y); count++; }
    }
    return { sum: s * h * h, count, dA: h * h, h };
  }
  // iterated integral by composite Simpson rules, the inner limits depending on x (for the checks)
  function simpson(g, a, b, n = 400) { const h = (b - a) / n; let s = g(a) + g(b); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * g(a + i * h); return (s * h) / 3; }
  function iterated(mode, n = 400) {
    const S = SOLIDS[mode];
    if (mode === 2) return simpson((x) => { const hh = 2 - (x * x) / 2; return simpson((y) => S.f(x, y), -hh, hh, n); }, -2, 2, n);
    return simpson((x) => { const hh = Math.sqrt(Math.max(0, 4 - x * x)); return simpson((y) => S.f(x, y), -hh, hh, n); }, -2, 2, n);
  }
  // boundary of each region, as a closed polygon
  const boundary = (mode, N = 240) => mode === 2
    ? [...L.seq(N + 1, (i) => { const x = -2 + (4 * i) / N; return [x, 2 - (x * x) / 2]; }), ...L.seq(N + 1, (i) => { const x = 2 - (4 * i) / N; return [x, -(2 - (x * x) / 2)]; })]
    : L.seq(N + 1, (i) => [2 * Math.cos((TAU * i) / N), 2 * Math.sin((TAU * i) / N)]);

  // 2. coordinate maps
  const EA = 1.6, EB = 0.9;
  const MAPS = [
    { P: (r, t) => [r * Math.cos(t), r * Math.sin(t)], dr: (r, t) => [Math.cos(t), Math.sin(t)], dt: (r, t) => [-r * Math.sin(t), r * Math.cos(t)], J: (r) => r, c: 1, tmax: TAU,
      inv: (x, y) => { let t = Math.atan2(y, x); if (t < 0) t += TAU; return [Math.hypot(x, y), t]; } },
    { P: (r, t) => [EA * r * Math.cos(t), EB * r * Math.sin(t)], dr: (r, t) => [EA * Math.cos(t), EB * Math.sin(t)], dt: (r, t) => [-EA * r * Math.sin(t), EB * r * Math.cos(t)], J: (r) => EA * EB * r, c: EA * EB, tmax: TAU,
      inv: (x, y) => { let t = Math.atan2(y / EB, x / EA); if (t < 0) t += TAU; return [Math.hypot(x / EA, y / EB), t]; } },
    { P: (r, t) => [r * Math.sin(t), r * Math.cos(t)], dr: (r, t) => [Math.sin(t), Math.cos(t)], dt: (r, t) => [r * Math.cos(t), -r * Math.sin(t)], J: (r) => r, c: 1, tmax: PI,
      inv: (x, y) => [Math.hypot(x, y), Math.atan2(Math.max(0, x), y)] },
  ];
  const det2 = (a, b) => a[0] * b[1] - a[1] * b[0];
  const jacobianFD = (mode, r, t, h = 1e-6) => { const m = MAPS[mode], a = m.P(r + h, t), b = m.P(r - h, t), c = m.P(r, t + h), d = m.P(r, t - h); return Math.abs(det2([(a[0] - b[0]) / (2 * h), (a[1] - b[1]) / (2 * h)], [(c[0] - d[0]) / (2 * h), (c[1] - d[1]) / (2 * h)])); };
  const cellArea = (mode, r, t, dr, dt) => (MAPS[mode].c * ((r + dr) ** 2 - r * r) * dt) / 2;
  const cellVolume = (r, t, dr, dt) => (((r + dr) ** 3 - r ** 3) / 3) * (Math.cos(t) - Math.cos(t + dt));   // per radian of phi
  // the image of the cell's boundary, and its area by the shoelace formula (for the checks)
  function cellOutline(mode, r, t, dr, dt, k = 48) {
    const P = MAPS[mode].P, o = [];
    for (let i = 0; i < k; i++) o.push(P(r + (dr * i) / k, t));
    for (let i = 0; i < k; i++) o.push(P(r + dr, t + (dt * i) / k));
    for (let i = 0; i < k; i++) o.push(P(r + dr - (dr * i) / k, t + dt));
    for (let i = 0; i < k; i++) o.push(P(r, t + dt - (dt * i) / k));
    return o;
  }
  const shoelace = (pts) => { let s = 0; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; s += a[0] * b[1] - a[1] * b[0]; } return Math.abs(s) / 2; };
  // ratio of the exact cell measure to the Jacobian estimate, cell scaled by s, estimate taken at the corner or the centre
  function ratio(mode, r, t, dr, dt, s, centre) {
    const a = s * dr, b = s * dt, rr = centre ? r + a / 2 : r, tt = centre ? t + b / 2 : t;
    if (mode === 2) { const est = rr * rr * Math.sin(tt) * a * b; return cellVolume(r, t, a, b) / est; }
    return cellArea(mode, r, t, a, b) / (MAPS[mode].J(rr) * a * b);
  }

  // 3. the Gaussian
  function erf(x) {
    const s = x < 0 ? -1 : 1, z = Math.abs(x);
    if (z > 6) return s;
    // erf z = 2/sqrt(pi) e^{-z^2} sum 2^n z^{2n+1} / (1.3.5...(2n+1)), all terms positive
    let term = z, sum = z;
    for (let n = 1; n < 400; n++) { term *= (2 * z * z) / (2 * n + 1); sum += term; if (term < 1e-17 * sum) break; }
    return s * (2 / SQPI) * Math.exp(-z * z) * sum;
  }
  const lineMass = (k, a) => Math.sqrt(PI / k) * erf(Math.sqrt(k) * a);      // integral of e^{-k x^2} over [-a, a]
  const squareMass = (k, a) => lineMass(k, a) ** 2;
  const discMass = (k, R) => (PI / k) * (1 - Math.exp(-k * R * R));
  const radial = (k, r) => TAU * r * Math.exp(-k * r * r);

  const M = { SOLIDS, fz, exactVolume, riemann, simpson, iterated, boundary, MAPS, jacobianFD, cellArea, cellVolume, cellOutline, shoelace, ratio, erf, lineMass, squareMass, discMass, radial, EA, EB };
  (window.LabModels = window.LabModels || {})['multiple-integrals'] = M;

  const SOLID_NAME = [
    [tx`\(z=4-x^2-y^2\)`, tx`\(z=4-x^2-y^2\)`],
    [tx`\(z=\sqrt{4-x^2-y^2}\)`, tx`\(z=\sqrt{4-x^2-y^2}\)`],
    [tx`\(z=2+\tfrac x2+\tfrac{y^2}4\)`, tx`\(z=2+\tfrac x2+\tfrac{y^2}4\)`],
  ];
  const V_TEX = [tx`8\pi`, tx`\tfrac{16\pi}{3}`, tx`\tfrac{2496}{105}`];

  /* ================= 1. Riemann sums over a region, in 3D ================= */
  const NMAX = 40;
  // the cell under a point, and the sample point's fractions inside it
  const cellOf = (x, y, n) => { const h = (2 * B) / n; return [clamp(Math.floor((x + B) / h), 0, n - 1), clamp(Math.floor((y + B) / h), 0, n - 1)]; };
  D['mi-riemann'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, mode = v.mode | 0, n = Math.round(v.n), sx = v.sx, sy = v.sy, S0 = SOLIDS[mode];
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      if (!st.pick) st.pick = [0.62, 0.38];
      const R = riemann(mode, n, sx, sy), Vx = S0.V, h = R.h;
      const [ci, cj] = cellOf(st.pick[0], st.pick[1], n);
      const xs = -B + (ci + sx) * h, ys = -B + (cj + sy) * h, zs = fz(mode, xs, ys);
      st.cur = { mode, n, sx, sy, R, ci, cj, xs, ys, zs, h };
      const pos = (sx === 0.5 && sy === 0.5) ? T('the midpoint', '中点') : (sx === 0 && sy === 0) ? T('the lower left corner', '左下の角') : (sx === 1 && sy === 1) ? T('the upper right corner', '右上の角') : T(tx`the point \((${fmt(sx, 2)},\,${fmt(sy, 2)})\) of the way across`, tx`幅の \((${fmt(sx, 2)},\,${fmt(sy, 2)})\) の位置`);
      L.setText(st.cap1, T(tx`The solid under ${SOLID_NAME[mode][0]} (orange, translucent) and its Riemann sum: one blue column on each of the \(${n}\times${n}\) cells whose sample point, ${pos}, lies in the region, with height \(f\) there. The columns are drawn with thin gaps so they can be told apart. The gold column belongs to the gold sample point: drag it across the region.`, tx`${SOLID_NAME[mode][1]} の下の立体（オレンジ、半透明）とそのリーマン和です。\(${n}\times${n}\) の小区画のうち、標本点（${pos}）が領域に入るものそれぞれに、その点での \(f\) を高さとする青い柱を立てています。柱は見分けやすいよう細いすき間をあけて描いています。金色の柱は金色の標本点のものです。領域の上でドラッグしてください。`));
      L.setText(st.cap2, T(tx`Seen from above: the region (teal), the grid and every sample point. Points inside the region count, points outside contribute zero. Drag the gold point.`, tx`真上から見た図です。領域（青緑）、格子、すべての標本点を描いています。領域に入る点が数えられ、外の点の寄与は 0 です。金色の点をドラッグしてください。`));
      L.setText(st.cap3, T(tx`The sum \(S_n\) against \(n\) for this choice of sample point (blue) and for midpoints (teal), settling onto the exact volume \(V=${V_TEX[mode]}\).`, tx`この標本点の選び方での和 \(S_n\)（青）と中点での和（青緑）を \(n\) に対して描いたものです。どちらも厳密な体積 \(V=${V_TEX[mode]}\) に落ち着きます。`));

      // top view
      st.g2.replaceChildren();
      const f2 = L.fig(st.g2, { x: [-2.25, 2.25], y: [-2.25, 2.25], equal: true, maxH: 300, xlabel: 'x', ylabel: 'y', ticksX: [[-2, '−2'], [-1, '−1'], [0, '0'], [1, '1'], [2, '2']], ticksY: [[-2, '−2'], [-1, '−1'], [0, '0'], [1, '1'], [2, '2']] });
      f2.poly(boundary(mode), { c: 'c3', fill: true, fo: 0.2, w: 1.8, layer: 'under' });
      for (let i = 0; i <= n; i++) { const t = -B + i * h; f2.seg([t, -B], [t, B], { c: 'muted', w: n > 24 ? 0.5 : 0.8, op: 0.55, layer: 'under' }); f2.seg([-B, t], [B, t], { c: 'muted', w: n > 24 ? 0.5 : 0.8, op: 0.55, layer: 'under' }); }
      f2.rect(-B + ci * h, -B + cj * h, h, h, { c: 'hl', fill: 'hl', fo: 0.35, w: 1.4, layer: 'main' });
      const rdot = n > 28 ? 1.3 : n > 14 ? 1.9 : 2.8;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const x = -B + (i + sx) * h, y = -B + (j + sy) * h, inn = S0.inside(x, y);
        f2.dot(x, y, { c: inn ? 'c1' : 'muted', r: rdot, op: inn ? 1 : 0.45, layer: 'main' });
      }
      const drag = (x, y) => {
        const [i, j] = cellOf(x, y, n), fx = clamp(Math.round(((x + B) / h - i) * 20) / 20, 0, 1), fy = clamp(Math.round(((y + B) / h - j) * 20) / 20, 0, 1);
        st.pick = [-B + (i + 0.5) * h, -B + (j + 0.5) * h];
        ctx.set('sx', fx, true); ctx.set('sy', fy);
      };
      f2.handle(xs, ys, { c: 'hl', bounds: [-B, B, -B, B], label: T('sample point', '標本点'), onDrag: drag });

      // convergence graph
      st.g3.replaceChildren();
      const ser = [], mid = [];
      const m0 = Math.min(n, 4);   // the coarsest grids would flatten the rest of the curve; they are shown when selected
      for (let m = m0; m <= NMAX; m++) { ser.push([m, riemann(mode, m, sx, sy).sum]); mid.push([m, riemann(mode, m, 0.5, 0.5).sum]); }
      const all = [...ser, ...mid].map((p) => p[1]).concat([Vx]);
      let lo = Math.min(...all), hi = Math.max(...all); const pad = 0.08 * (hi - lo || 1); lo -= pad; hi += pad;
      const yt = L.ticks ? L.ticks(lo, hi, 5) : null;
      const g3 = L.fig(st.g3, { x: [0, NMAX + 1], y: [lo, hi], aspect: 0.55, maxH: 230, xlabel: tx`\(n\)`, ylabel: tx`\(S_n\)`, ticksX: [2, 10, 20, 30, 40].map((a) => [a, String(a)]), ...(yt ? { ticksY: yt.map((a) => [a, fmt(a, 1).replace('-', '−')]) } : {}) });
      g3.hline(Vx, { c: 'c2', dash: '5 4', w: 1.6 });
      g3.text(NMAX + 0.6, Vx, tx`\(V\)`, { c: 'c2', anchor: 'end', dy: -7, small: true, layer: 'over' });
      g3.line(mid, { c: 'c3', w: 1.6 });
      g3.line(ser, { c: 'c1', w: 2 });
      g3.dot(n, R.sum, { c: 'hl', r: 5 });

      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c1', kind: 'fill', label: T('Riemann columns', 'リーマン和の柱') }, { c: 'c2', kind: 'fill', label: T('the solid', '立体') }, { c: 'hl', kind: 'dot', label: T('gold sample point', '金色の標本点') }, { c: 'c3', label: T('midpoint sums', '中点での和') }, { c: 'c2', dash: true, label: T('exact volume', '厳密な体積') }]);
      const err = R.sum - Vx;
      ctx.readout([
        { k: T(tx`cell area \(\Delta A=(4/n)^2\)`, tx`小区画の面積 \(\Delta A=(4/n)^2\)`), v: tx`\(${fmt(R.dA, 5)}\)` },
        { k: T('cells counted', '数えた小区画'), v: tx`\(${R.count}\ \text{of}\ ${n * n}\)` },
        { k: T(tx`gold cell, \(f(x^*,y^*)\,\Delta A\)`, tx`金色の小区画 \(f(x^*,y^*)\,\Delta A\)`), v: tx`\(${fmt(zs, 3)}\times${fmt(R.dA, 4)}=${fmt(zs * R.dA, 4)}\)` },
        { k: T(tx`Riemann sum \(S_{${n}}\)`, tx`リーマン和 \(S_{${n}}\)`), v: tx`\(${fmt(R.sum, 4)}\)`, tone: 'key' },
        { k: T(tx`exact \(V=\iint_D f\,dA\)`, tx`厳密値 \(V=\iint_D f\,dA\)`), v: tx`\(${V_TEX[mode]}=${fmt(Vx, 4)}\)`, tone: 'good' },
        { k: T('error', '誤差'), v: tx`\(${fmt(err, 4)}\ \ (${fmt((100 * err) / Vx, 2)}\%)\)`, tone: Math.abs(err / Vx) > 0.05 ? 'warn' : undefined },
      ], mode === 2
        ? T(tx`The lens is a region of type I: for each \(x\) the column runs from \(y=-(2-x^2/2)\) to \(2-x^2/2\), so \(V=\int_{-2}^{2}\int_{-(2-x^2/2)}^{2-x^2/2}f\,dy\,dx\).`, tx`レンズ形は I 型の領域です。各 \(x\) で \(y\) は \(-(2-x^2/2)\) から \(2-x^2/2\) まで動くので、\(V=\int_{-2}^{2}\int_{-(2-x^2/2)}^{2-x^2/2}f\,dy\,dx\) です。`)
        : T(tx`Cells cut by the circle are counted all or nothing, by where their sample point falls; that boundary error shrinks like \(1/n\), more slowly than the midpoint error inside.`, tx`円に切られる小区画は、標本点がどちらに落ちるかで全部か無かで数えられます。この境界での誤差は \(1/n\) のように小さくなり、内部での中点の誤差より遅く減ります。`));

      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.82, maxH: 540, camera: [8.4, -10.0, 7.4], target: [0, 0, 1.35], fov: 30,
        label: T('3D solid with the columns of a Riemann sum. Drag to rotate, drag the gold point to move the sample point.', 'リーマン和の柱を立てた 3D の立体。ドラッグで回転、金色の点をドラッグすると標本点が動きます。'),
        init(S) {
          st.flat = false; st.S = S;
          const THREE = S.THREE;
          // a slate base plate the columns stand on; the shadow catcher just under it
          const plate = S.box([4.5, 4.5, 0.06], [0, 0, -0.03], { c: S.dark ? '#5d636b' : '#d9dcdf', rough: 0.7, coat: 0.1 });
          plate.castShadow = false; plate.receiveShadow = true;
          S._floorZ = -0.065;
          st.cols = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), S.mat('c1', { rough: 0.42, coat: 0.45 }), NMAX * NMAX);
          st.cols.frustumCulled = false; st.cols.castShadow = true; st.cols.receiveShadow = true; S.add(st.cols);
          st.goldCol = S.box([1, 1, 1], [0, 0, 0], { c: 'hl', rough: 0.35, coat: 0.6 });
          st.surf = S.surface(() => [0, 0, 0], { u: [0, 1], v: [0, 1], nu: 72, nv: 96, c: 'c2', opacity: 0.38, rough: 0.55, coat: 0 });
          st.surf.castShadow = false;
          st.grid = S.lines([], { c: 'ink', opacity: S.dark ? 0.32 : 0.28, w: 0.9 });
          st.rim = S.lines([], { c: 'c3', opacity: 1, w: 2.4 });
          st.lx = S.label('x', [2.45, -2.25, 0], { math: true, c: 'muted' }); st.ly = S.label('y', [2.25, 2.45, 0], { math: true, c: 'muted' });
          st.lf = S.label('', [0, 0, 4], { c: 'c2', small: true });
          st.hdl = S.handle([0, 0, 0], { c: 'hl', r: 0.075, plane: [[0, 0, 1], [0, 0, 0]], bounds: [-B, B, -B, B], onDrag: (q) => { drag(q.x, q.y); const c = st.cur; return [c.xs, c.ys, c.zs + 0.02]; } });
        },
        update(S) {
          const THREE = S.THREE, c = st.cur, so = SOLIDS[c.mode], hh = c.h, gap = 0.9;
          const Mx = new THREE.Matrix4(), Q = new THREE.Quaternion(), P3 = new THREE.Vector3(), Sc = new THREE.Vector3();
          let k = 0;
          for (let i = 0; i < c.n; i++) for (let j = 0; j < c.n; j++) {
            if (i === c.ci && j === c.cj) continue;
            const x = -B + (i + c.sx) * hh, y = -B + (j + c.sy) * hh;
            if (!so.inside(x, y)) continue;
            const z = so.f(x, y); if (z < 1e-4) continue;
            Mx.compose(P3.set(-B + (i + 0.5) * hh, -B + (j + 0.5) * hh, z / 2), Q, Sc.set(hh * gap, hh * gap, z)); st.cols.setMatrixAt(k++, Mx);
          }
          st.cols.count = k; st.cols.instanceMatrix.needsUpdate = true; st.cols.computeBoundingSphere?.();
          const zg = Math.max(c.zs, 1e-3);
          st.goldCol.visible = c.zs > 1e-4;
          st.goldCol.position.set(-B + (c.ci + 0.5) * hh, -B + (c.cj + 0.5) * hh, zg / 2); st.goldCol.scale.set(hh * gap, hh * gap, zg);
          // the surface over the region, parametrized over the unit square
          if (st.surfMode !== c.mode) {
            st.surfMode = c.mode;
            st.surf.update(c.mode === 2
              ? (u, w) => { const x = -2 + 4 * u, e = 2 - (x * x) / 2, y = (2 * w - 1) * e; return [x, y, so.f(x, y)]; }
              : (u, w) => { const rr = 2 * Math.sqrt(4e-4 + (1 - 4e-4) * u), t = TAU * w, x = rr * Math.cos(t), y = rr * Math.sin(t); return [x, y, so.f(x, y)]; });
            const bd = boundary(c.mode, 180);
            st.rim.update(L.seq(bd.length - 1, (i) => [[bd[i][0], bd[i][1], 0.004], [bd[i + 1][0], bd[i + 1][1], 0.004]]));
            const top = c.mode === 2 ? [0, 2, 3.05] : [0, 0, so.zmax];
            st.lf.set([top[0] + 0.25, top[1] - 0.25, top[2] + 0.12], SOLID_NAME[c.mode][0]);
          }
          if (st.gridN !== c.n) {
            st.gridN = c.n; const segs = [];
            for (let i = 0; i <= c.n; i++) { const t = -B + i * hh; segs.push([[t, -B, 0.002], [t, B, 0.002]], [[-B, t, 0.002], [B, t, 0.002]]); }
            st.grid.update(segs);
          }
          st.hdl.setPlane([0, 0, 1], [0, 0, c.zs]);
          st.hdl.at([c.xs, c.ys, c.zs + 0.02]);
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const c = st.cur, so = SOLIDS[c.mode];
          const f = L.fig(st.v3, { x: [-2.25, 2.25], y: [-2.25, 2.25], equal: true, maxH: 420, xlabel: 'x', ylabel: 'y' });
          f.raster((x, y) => (so.inside(x, y) ? so.f(x, y) / so.zmax : 0), { cmap: 'seq' });
          f.line(boundary(c.mode), { c: 'ink', w: 1.6 });
          for (let i = 0; i <= c.n; i++) { const t = -B + i * c.h; f.seg([t, -B], [t, B], { c: 'ink', w: 0.5, op: 0.4 }); f.seg([-B, t], [B, t], { c: 'ink', w: 0.5, op: 0.4 }); }
          f.rect(-B + c.ci * c.h, -B + c.cj * c.h, c.h, c.h, { c: 'hl', fill: 'hl', fo: 0.5 });
          f.handle(c.xs, c.ys, { c: 'hl', bounds: [-B, B, -B, B], label: T('sample point', '標本点'), onDrag: drag });
          L.setText(st.cap1, T(tx`The solid under ${SOLID_NAME[c.mode][0]} on the \(${c.n}\times${c.n}\) grid of the Riemann sum, its height shown as color. The gold cell is the one whose sample point you hold: drag it across the region.`, tx`${SOLID_NAME[c.mode][1]} の下の立体を、リーマン和の \(${c.n}\times${c.n}\) の格子とともに、高さを色で表して描いています。金色の小区画は、つかんでいる標本点の小区画です。領域の上でドラッグしてください。`));
          L.h('p', 'lab-cap', st.v3, T('Heights of the solid as color, seen from above, with the grid of the Riemann sum.', '立体の高さを色で表し、真上から見た図です。リーマン和の格子を重ねています。'));
        },
      });
    },
  };

  /* ================= 2. change of variables: the Jacobian stretches the cells ================= */
  const RMAX = 2.7;
  const MAP_NAME = [
    [T('polar', '極座標'), tx`\((x,y)=(r\cos\theta,\ r\sin\theta)\)`, tx`\(|J|=r\)`],
    [T('elliptic polar', '楕円極座標'), tx`\((x,y)=(1.6\,r\cos\theta,\ 0.9\,r\sin\theta)\)`, tx`\(|J|=1.44\,r\)`],
    [T('spherical, meridian half-plane', '球座標の子午面'), tx`\((s,z)=(r\sin\theta,\ r\cos\theta)\)`, tx`\(|J|=r\)`],
  ];
  D['mi-jacobian'] = {
    render(ctx, v) {
      const mode = v.mode | 0, m = MAPS[mode], sph = mode === 2;
      const dr = v.dr, dtD = v.dth, r0 = clamp(v.r0, 0.1, RMAX - dr);
      const thD = sph ? clamp(v.th0, 1, 180 - dtD) : clamp(v.th0, 0, 360 - dtD), t0 = thD * DEG, dt = dtD * DEG;
      const row1 = L.h('div', 'lab-row', ctx.host), a1 = L.h('div', 'lab-col', row1), a2 = L.h('div', 'lab-col', row1);
      const row2 = L.h('div', 'lab-row', ctx.host), b1 = L.h('div', 'lab-col', row2), b2 = L.h('div', 'lab-col', row2);
      const cA = L.h('p', 'lab-cap', a1), gA = L.h('div', '', a1), cB = L.h('p', 'lab-cap', a2), gB = L.h('div', '', a2);
      const cC = L.h('p', 'lab-cap', b1), gC = L.h('div', '', b1), cD = L.h('p', 'lab-cap', b2), gD = L.h('div', '', b2);
      const legH = L.h('div', '', ctx.host);
      const tlab = sph ? tx`\theta` : tx`\theta`;
      L.setText(cA, T(tx`The parameter rectangle in \((r,${tlab})\): a plain grid of equal cells. The gold cell has sides \(\Delta r=${fmt(dr, 2)}\) and \(\Delta\theta=${fmt(dtD, 0)}^\circ\). Drag its corner.`, tx`\((r,${tlab})\) のパラメータの長方形です。等しい小区画からなるただの格子です。金色の小区画の辺は \(\Delta r=${fmt(dr, 2)}\)、\(\Delta\theta=${fmt(dtD, 0)}^\circ\) です。角をドラッグしてください。`));
      L.setText(cB, sph
        ? T(tx`Its image in the half-plane through the \(z\) axis, ${MAP_NAME[2][1]}. Spinning this half-plane about the \(z\) axis sweeps out space; each cell sweeps a ring.`, tx`\(z\) 軸を含む半平面への像 ${MAP_NAME[2][1]} です。この半平面を \(z\) 軸のまわりに回すと空間が掃かれ、各小区画は輪を描きます。`)
        : T(tx`Its image under ${MAP_NAME[mode][1]}. Equal parameter cells become unequal curved cells, larger far from the origin.`, tx`${MAP_NAME[mode][1]} による像です。等しいパラメータの小区画が、原点から遠いほど大きい、等しくない曲がった小区画になります。`));
      L.setText(cC, T(tx`Close up on the gold cell. The dashed parallelogram is spanned by \(\mathbf x_r\Delta r\) and \(\mathbf x_\theta\Delta\theta\) at the corner; its area is \(|J|\,\Delta r\,\Delta\theta\), the linear approximation to the curved cell.`, tx`金色の小区画の拡大図です。破線の平行四辺形は角での \(\mathbf x_r\Delta r\) と \(\mathbf x_\theta\Delta\theta\) が張るもので、面積は \(|J|\,\Delta r\,\Delta\theta\) です。曲がった小区画の一次近似です。`));
      L.setText(cD, sph
        ? T(tx`Exact volume swept per radian of \(\varphi\), divided by \(r^2\sin\theta\,\Delta r\,\Delta\theta\), as the cell is shrunk by the factor \(s\). Both ratios go to 1: the corner one linearly, the center one quadratically.`, tx`\(\varphi\) の 1 ラジアンあたりに掃く厳密な体積を \(r^2\sin\theta\,\Delta r\,\Delta\theta\) で割った比を、小区画を倍率 \(s\) で縮めながら描いています。どちらの比も 1 に近づき、角での評価は一次で、中心での評価は二次で近づきます。`)
        : T(tx`Exact area of the cell divided by \(|J|\,\Delta r\,\Delta\theta\), as the cell is shrunk by the factor \(s\). Both ratios go to 1, which is the change of variables formula.`, tx`小区画の厳密な面積を \(|J|\,\Delta r\,\Delta\theta\) で割った比を、小区画を倍率 \(s\) で縮めながら描いています。どちらの比も 1 に近づきます。これが変数変換の公式です。`));

      // A. parameter rectangle
      const tTop = sph ? 180 : 360;
      const fA = L.fig(gA, { x: [0, RMAX], y: [0, tTop], aspect: 0.78, maxH: 300, xlabel: tx`\(r\)`, ylabel: tx`\(\theta\) (°)`, ticksX: [0, 0.5, 1, 1.5, 2, 2.5].map((a) => [a, String(a)]), ticksY: (sph ? [0, 45, 90, 135, 180] : [0, 90, 180, 270, 360]).map((a) => [a, String(a)]) });
      for (let k = 1; k * 0.25 < RMAX; k++) fA.vline(k * 0.25, { c: 'muted', dash: false, w: 0.6, op: 0.5 });
      for (let a = 30; a < tTop; a += 30) fA.hline(a, { c: 'muted', dash: false, w: 0.6, op: 0.5 });
      fA.rect(r0, thD, dr, dtD, { c: 'hl', fill: 'hl', fo: 0.45, w: 1.6 });
      fA.arrow([r0, thD], [r0 + dr, thD], { c: 'c1', w: 2 }); fA.arrow([r0, thD], [r0, thD + dtD], { c: 'c4', w: 2 });
      fA.handle(r0, thD, { c: 'hl', bounds: [0.1, RMAX - dr, sph ? 1 : 0, (sph ? 180 : 360) - dtD], label: T('corner', '角'), onDrag: (x, y) => { ctx.set('r0', Math.round(x / 0.05) * 0.05, true); ctx.set('th0', Math.round(y)); } });

      // B. image plane
      const box = sph ? { x: [-0.25, 2.95], y: [-2.85, 2.85] } : mode === 1 ? { x: [-4.5, 4.5], y: [-2.6, 2.6] } : { x: [-2.9, 2.9], y: [-2.9, 2.9] };
      const fB = L.fig(gB, { ...box, equal: true, maxH: 300, xlabel: sph ? tx`\(s\)` : tx`\(x\)`, ylabel: sph ? tx`\(z\)` : tx`\(y\)` });
      for (let k = 1; k * 0.25 <= RMAX + 1e-9; k++) fB.line(L.sample(0, m.tmax, 160, (t) => m.P(k * 0.25, t)), { c: 'muted', w: 0.6, op: 0.55, layer: 'under' });
      for (let a = 0; a < (sph ? 181 : 360); a += 30) fB.line([m.P(0, a * DEG), m.P(RMAX, a * DEG)], { c: 'muted', w: 0.6, op: 0.55, layer: 'under' });
      const outline = cellOutline(mode, r0, t0, dr, dt, 40);
      fB.poly(outline, { c: 'hl', fill: 'hl', fo: 0.5, w: 1.6 });
      if (sph) { fB.seg([0, -2.8], [0, 2.8], { c: 'ink', w: 1.4 }); fB.text(0, 2.75, T('axis', '軸'), { anchor: 'start', dx: 6, small: true, c: 'muted' }); }
      const pc = m.P(r0, t0);
      fB.handle(pc[0], pc[1], { c: 'hl', bounds: [box.x[0], box.x[1], box.y[0], box.y[1]], label: T('corner', '角'), onDrag: (x, y) => { const [rr, tt] = m.inv(x, y); ctx.set('r0', clamp(Math.round(rr / 0.05) * 0.05, 0.1, RMAX - dr), true); ctx.set('th0', clamp(Math.round(tt / DEG) % 360, sph ? 1 : 0, (sph ? 180 : 360) - dtD)); } });

      // C. close up
      const er = m.dr(r0, t0).map((q) => q * dr), et = m.dt(r0, t0).map((q) => q * dt);
      const para = [pc, [pc[0] + er[0], pc[1] + er[1]], [pc[0] + er[0] + et[0], pc[1] + er[1] + et[1]], [pc[0] + et[0], pc[1] + et[1]]];
      const xsA = [...outline, ...para].map((p) => p[0]), ysA = [...outline, ...para].map((p) => p[1]);
      const cx = (Math.max(...xsA) + Math.min(...xsA)) / 2, cy = (Math.max(...ysA) + Math.min(...ysA)) / 2;
      const half = 0.62 * Math.max(Math.max(...xsA) - Math.min(...xsA), Math.max(...ysA) - Math.min(...ysA), 1e-3);
      const fC = L.fig(gC, { x: [cx - 1.25 * half, cx + 1.25 * half], y: [cy - half, cy + half], equal: true, axes: false, grid: false, maxH: 270 });
      fC.poly(outline, { c: 'hl', fill: 'hl', fo: 0.45, w: 1.8 });
      fC.poly(para, { c: 'c2', fill: 'c2', fo: 0.08, w: 1.8, dash: '6 4' });
      fC.arrow(pc, para[1], { c: 'c1', w: 2.4 }); fC.arrow(pc, para[3], { c: 'c4', w: 2.4 });
      const lab = (p, q, s, c) => { const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, ox = mx - cx, oy = my - cy, nn = Math.hypot(ox, oy) || 1; fC.text(mx + (0.24 * half * ox) / nn, my + (0.24 * half * oy) / nn, s, { c, anchor: 'middle', dy: 5 }); };
      lab(pc, para[1], tx`\(\mathbf x_r\Delta r\)`, 'c1'); lab(pc, para[3], tx`\(\mathbf x_\theta\Delta\theta\)`, 'c4');
      fC.dot(pc[0], pc[1], { c: 'hl', r: 4.5 });

      // D. ratio against the scale of the cell
      const cor = L.sample(0.02, 1, 120, (s) => [s, ratio(mode, r0, t0, dr, dt, s, false)]), cen = L.sample(0.02, 1, 120, (s) => [s, ratio(mode, r0, t0, dr, dt, s, true)]);
      const ys = [...cor, ...cen].map((p) => p[1]).concat([1]); let lo = Math.min(...ys), hi = Math.max(...ys); const pd = Math.max(0.02, 0.1 * (hi - lo)); lo -= pd; hi += pd;
      const fD = L.fig(gD, { x: [0, 1.05], y: [lo, hi], aspect: 0.62, maxH: 260, xlabel: T(tx`scale of the cell \(s\)`, tx`小区画の倍率 \(s\)`), ylabel: T('exact / estimate', '厳密値 / 近似') });
      fD.hline(1, { c: 'muted', dash: '4 4' });
      fD.line(cen, { c: 'c3', w: 2 }); fD.line(cor, { c: 'c2', w: 2.2 });
      fD.dot(1, cor[cor.length - 1][1], { c: 'hl', r: 4.5 }); fD.dot(1, cen[cen.length - 1][1], { c: 'c3', r: 3.5 });

      L.legend(legH, [{ c: 'hl', kind: 'fill', label: T('the cell and its image', '小区画とその像') }, { c: 'c2', dash: true, label: T(tx`parallelogram, area \(|J|\Delta r\Delta\theta\)`, tx`平行四辺形、面積 \(|J|\Delta r\Delta\theta\)`) }, { c: 'c1', label: tx`\(\mathbf x_r\Delta r\)` }, { c: 'c4', label: tx`\(\mathbf x_\theta\Delta\theta\)` }, { c: 'c2', label: T('ratio, estimate at the corner', '比、角での評価') }, { c: 'c3', label: T('ratio, estimate at the center', '比、中心での評価') }]);
      const J0 = m.J(r0), est = J0 * dr * dt, ex = cellArea(mode, r0, t0, dr, dt);
      const items = [
        { k: T(tx`Jacobian at the corner, ${MAP_NAME[mode][2]}`, tx`角でのヤコビアン ${MAP_NAME[mode][2]}`), v: tx`\(${fmt(J0, 4)}\)` },
        { k: T(tx`parallelogram \(|J|\,\Delta r\,\Delta\theta\)`, tx`平行四辺形 \(|J|\,\Delta r\,\Delta\theta\)`), v: tx`\(${fmt(est, 5)}\)` },
        { k: T('exact area of the image cell', '像の小区画の厳密な面積'), v: tx`\(${fmt(ex, 5)}\)`, tone: 'key' },
        { k: T('ratio', '比'), v: tx`\(${fmt(ex / est, 4)}\)` },
      ];
      if (sph) {
        const ev = r0 * r0 * Math.sin(t0) * dr * dt, xv = cellVolume(r0, t0, dr, dt);
        items.push({ k: T(tx`volume element \(r^2\sin\theta\,\Delta r\,\Delta\theta\) (per radian of \(\varphi\))`, tx`体積要素 \(r^2\sin\theta\,\Delta r\,\Delta\theta\)（\(\varphi\) の 1 ラジアンあたり）`), v: tx`\(${fmt(ev, 5)}\)` });
        items.push({ k: T(tx`exact swept volume, \(\iint s\,dA\)`, tx`掃く厳密な体積 \(\iint s\,dA\)`), v: tx`\(${fmt(xv, 5)}\)`, tone: 'good' });
      } else items.push({ k: T('area of the whole image', '像全体の面積'), v: mode === 1 ? tx`\(\pi(1.6)(0.9)(2.7)^2=${fmt(PI * EA * EB * RMAX * RMAX, 3)}\)` : tx`\(\pi(2.7)^2=${fmt(PI * RMAX * RMAX, 3)}\)`, tone: 'good' });
      ctx.readout(items, sph
        ? T(tx`A cell at distance \(s=r\sin\theta\) from the axis, revolved through \(\Delta\varphi\), sweeps \(s\,\Delta\varphi\) times its area (Pappus). Area \(r\,\Delta r\,\Delta\theta\) times \(r\sin\theta\) is the spherical volume element \(r^2\sin\theta\,dr\,d\theta\,d\varphi\).`, tx`軸から距離 \(s=r\sin\theta\) にある小区画を \(\Delta\varphi\) だけ回すと、面積の \(s\,\Delta\varphi\) 倍の体積を掃きます（パップスの定理）。面積 \(r\,\Delta r\,\Delta\theta\) に \(r\sin\theta\) を掛けたものが、球座標の体積要素 \(r^2\sin\theta\,dr\,d\theta\,d\varphi\) です。`)
        : T(tx`In polar coordinates the center estimate is exact, since \(\tfrac12\bigl((r+\Delta r)^2-r^2\bigr)=(r+\tfrac{\Delta r}2)\Delta r\); the corner estimate is off by the factor \(1+\Delta r/2r\).`, tx`極座標では中心での評価は厳密です。\(\tfrac12\bigl((r+\Delta r)^2-r^2\bigr)=(r+\tfrac{\Delta r}2)\Delta r\) だからです。角での評価は \(1+\Delta r/2r\) 倍ずれます。`));
    },
  };

  /* ================= 3. the Gaussian integral in polar coordinates ================= */
  const AMAX = 3, GB = 4.4;
  D['mi-gaussian'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const k = v.k, a = v.a, tot = PI / k, kt = k === 1 ? '' : fmt(k, 2);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1), g1 = L.h('div', '', c1), cap3 = L.h('p', 'lab-cap', c1), g3 = L.h('div', '', c1);
      const cap2 = L.h('p', 'lab-cap', c2), g2 = L.h('div', '', c2), ah = L.h('div', '', c2);
      const legH = L.h('div', '', ctx.host);
      L.setText(cap1, T(tx`The surface \(e^{-${kt}(x^2+y^2)}\) seen from above as brightness. Its mass over the blue square is \(I(a)^2\), with \(I(a)=\int_{-a}^{a}e^{-${kt}x^2}dx\). The teal disc fits inside the square and the orange disc holds it, so their masses bound \(I(a)^2\). Drag the gold corner.`, tx`曲面 \(e^{-${kt}(x^2+y^2)}\) を真上から明るさで見た図です。青い正方形の上の質量は \(I(a)^2\) で、\(I(a)=\int_{-a}^{a}e^{-${kt}x^2}dx\) です。青緑の円板は正方形に含まれ、オレンジの円板は正方形を含むので、それぞれの質量が \(I(a)^2\) をはさみます。金色の角をドラッグしてください。`));
      L.setText(cap3, T(tx`In polar coordinates the factor \(r\) from the Jacobian makes the integrand \(2\pi r\,e^{-${kt}r^2}\), which has an antiderivative. Teal: the inner disc. Orange: the ring between the discs, the most the square can differ from either.`, tx`極座標ではヤコビアンからの因子 \(r\) により被積分関数が \(2\pi r\,e^{-${kt}r^2}\) となり、原始関数をもちます。青緑は内側の円板、オレンジは二つの円板のあいだの輪で、正方形がどちらとも最大でこれだけしか違わないことを示します。`));
      L.setText(cap2, T(tx`The three masses against \(a\). The square is squeezed between \(\frac{\pi}{k}(1-e^{-ka^2})\) and \(\frac{\pi}{k}(1-e^{-2ka^2})\), and both tend to \(\pi/k\), so \(\int_{-\infty}^{\infty}e^{-kx^2}dx=\sqrt{\pi/k}\).`, tx`三つの質量を \(a\) に対して描いています。正方形は \(\frac{\pi}{k}(1-e^{-ka^2})\) と \(\frac{\pi}{k}(1-e^{-2ka^2})\) にはさまれ、両方が \(\pi/k\) に近づくので、\(\int_{-\infty}^{\infty}e^{-kx^2}dx=\sqrt{\pi/k}\) です。`));

      // left: the density, the square and the two discs
      const f1 = L.fig(g1, { x: [-GB, GB], y: [-GB, GB], equal: true, maxH: 330, xlabel: tx`\(x\)`, ylabel: tx`\(y\)`, ticksX: [-4, -2, 0, 2, 4].map((q) => [q, String(q).replace('-', '−')]), ticksY: [-4, -2, 0, 2, 4].map((q) => [q, String(q).replace('-', '−')]) });
      f1.raster((x, y) => Math.exp(-k * (x * x + y * y)), { cmap: 'seq' });
      // right: the squeeze
      const f2 = L.fig(g2, { x: [0, AMAX], y: [0, 1.22 * tot], aspect: 0.72, maxH: 330, xlabel: tx`\(a\)`, ylabel: T('mass', '質量'), ticksX: [0, 0.5, 1, 1.5, 2, 2.5, 3].map((q) => [q, String(q)]), ticksY: [[0, '0'], [tot / 2, 'π/2k'], [tot, 'π/k']] });
      f2.hline(tot, { c: 'muted', dash: '4 4' });
      f2.text(1.9, tot, tx`\(\pi/k=${fmt(tot, 4)}\)`, { anchor: 'start', dy: -8, small: true, c: 'muted', layer: 'main' });
      const sq = L.sample(0, AMAX, 200, (q) => [q, squareMass(k, q)]), inn = L.sample(0, AMAX, 200, (q) => [q, discMass(k, q)]), out = L.sample(0, AMAX, 200, (q) => [q, discMass(k, Math.SQRT2 * q)]);
      f2.area([...out], { c: 'c2', fo: 0.1, base: 0 });
      f2.line(out, { c: 'c2', w: 2 }); f2.line(inn, { c: 'c3', w: 2 }); f2.line(sq, { c: 'c1', w: 2.4 });
      // below left: the radial integrand
      const rmax = 1 / Math.sqrt(2 * k), ymax = radial(k, rmax) * 1.15;
      const f3 = L.fig(g3, { x: [0, 4.3], y: [0, ymax], aspect: 0.42, maxH: 190, xlabel: tx`\(r\)`, ylabel: tx`\(2\pi r e^{-kr^2}\)` });
      const curve = L.sample(0, 4.3, 240, (r) => [r, radial(k, r)]);

      const draw = (aa, done) => {
        for (const f of [f1, f2, f3]) f.clear('over');
        f1.rect(-aa, -aa, 2 * aa, 2 * aa, { c: 'c1', fill: 'c1', fo: 0.12, w: 2.4, layer: 'over' });
        f1.circle(0, 0, aa, { c: 'c3', w: 2.2, layer: 'over' }); f1.circle(0, 0, Math.SQRT2 * aa, { c: 'c2', w: 2.2, layer: 'over' });
        f1.seg([0, 0], [aa, aa], { c: 'muted', w: 1.2, dash: '3 3', layer: 'over' });
        if (done) f1.text(0.55 * aa, 0.55 * aa, tx`\(a\sqrt2\)`, { anchor: 'start', dx: 7, dy: 14, small: true, c: 'c2', layer: 'over' });
        const s = squareMass(k, aa), d1 = discMass(k, aa), d2 = discMass(k, Math.SQRT2 * aa);
        f2.vline(aa, { c: 'muted', layer: 'over' });
        f2.seg([aa, d1], [aa, d2], { c: 'ink', w: 3, op: 0.35, layer: 'over' });
        f2.dot(aa, d2, { c: 'c2', r: 4 }); f2.dot(aa, d1, { c: 'c3', r: 4 }); f2.dot(aa, s, { c: 'hl', r: 5.5 });
        const pIn = L.sample(0, aa, 120, (r) => [r, radial(k, r)]), pRing = L.sample(aa, Math.SQRT2 * aa, 80, (r) => [r, radial(k, r)]);
        f3.area(pIn, { c: 'c3', fo: 0.45, base: 0, layer: 'over' }); f3.area(pRing, { c: 'c2', fo: 0.4, base: 0, layer: 'over' });
        f3.line(curve, { c: 'ink', w: 1.8, layer: 'over' });
        return { s, d1, d2 };
      };
      const vals = draw(a, true);
      f1.handle(a, a, { c: 'hl', bounds: [0.1, AMAX, 0.1, AMAX], label: T('corner (a, a)', '角 (a, a)'), onDrag: (x, y) => ctx.set('a', clamp(Math.round(((x + y) / 2) / 0.05) * 0.05, 0.1, AMAX)) });
      f2.handle(a, vals.s, { c: 'hl', axis: 'x', bounds: [0.1, AMAX, 0, 1.22 * tot], label: tx`\(a\)`, onDrag: (x) => ctx.set('a', clamp(Math.round(x / 0.05) * 0.05, 0.1, AMAX)) });
      st.anim = L.animator(ah, (dt, t, labEl) => { const fr = Math.min(1, t / 5), aa = 0.1 + (a - 0.1) * fr; draw(aa, fr >= 1); labEl.textContent = `a = ${aa.toFixed(2)}`; return fr < 1; }, { autoplay: false, once: true, initialT: 99, playLabel: T('Grow the square', '正方形を広げる') });

      L.legend(legH, [{ c: 'c1', label: T(tx`square \([-a,a]^2\), mass \(I(a)^2\)`, tx`正方形 \([-a,a]^2\)、質量 \(I(a)^2\)`) }, { c: 'c3', label: T(tx`inscribed disc, radius \(a\)`, tx`内接円板、半径 \(a\)`) }, { c: 'c2', label: T(tx`circumscribed disc, radius \(a\sqrt2\)`, tx`外接円板、半径 \(a\sqrt2\)`) }, { c: 'muted', dash: true, label: tx`\(\pi/k\)` }]);
      const I = lineMass(k, a), Iinf = Math.sqrt(tot);
      ctx.readout([
        { k: T(tx`inner disc \(\frac{\pi}{k}(1-e^{-ka^2})\)`, tx`内側の円板 \(\frac{\pi}{k}(1-e^{-ka^2})\)`), v: tx`\(${fmt(vals.d1, 5)}\)` },
        { k: T(tx`square \(I(a)^2\)`, tx`正方形 \(I(a)^2\)`), v: tx`\(${fmt(vals.s, 5)}\)`, tone: 'key' },
        { k: T(tx`outer disc \(\frac{\pi}{k}(1-e^{-2ka^2})\)`, tx`外側の円板 \(\frac{\pi}{k}(1-e^{-2ka^2})\)`), v: tx`\(${fmt(vals.d2, 5)}\)` },
        { k: T('gap between the bounds', '上下の評価の差'), v: tx`\(${fmt(vals.d2 - vals.d1, 5)}\)` },
        { k: tx`\(I(a)\)`, v: tx`\(${fmt(I, 5)}\)` },
        { k: tx`\(\sqrt{\pi/k}\)`, v: tx`\(${fmt(Iinf, 5)}\)`, tone: 'good' },
      ], a >= 2.5
        ? T(tx`At \(a=${fmt(a, 2)}\) the bounds agree to \(${fmt(vals.d2 - vals.d1, 6)}\): the square holds all but a sliver of the mass, and \(I(a)\) is \(\sqrt{\pi/k}\) to the digits shown.`, tx`\(a=${fmt(a, 2)}\) では上下の評価が \(${fmt(vals.d2 - vals.d1, 6)}\) まで一致します。正方形には質量のほとんどすべてが入り、\(I(a)\) は表示した桁まで \(\sqrt{\pi/k}\) です。`)
        : T(tx`\(e^{-kx^2}\) has no elementary antiderivative, so \(I(a)\) cannot be written down directly. Squaring turns it into a double integral, and polar coordinates make the disc masses elementary.`, tx`\(e^{-kx^2}\) には初等関数の原始関数がないので、\(I(a)\) を直接書き下すことはできません。2 乗すると二重積分になり、極座標を使うと円板の質量が初等的に求まります。`));
    },
  };
})();
