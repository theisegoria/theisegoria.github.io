'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  // numbers for TeX: fixed decimals, no exponent, no negative zero
  const fmt = (x, d = 3) => { if (!Number.isFinite(x)) return '\\infty'; const a = Number(x.toFixed(d)); return a === 0 ? '0' : (a < 0 ? '-' : '') + String(Math.abs(a)); };
  const wrapPi = (a) => { const b = ((((a + PI) % TAU) + TAU) % TAU) - PI; return b <= -PI + 1e-12 ? PI : b; };   // into (-pi, pi]
  const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

  /* ---------------- models (no DOM) ----------------
   * 1. Real line bundles over the circle, built by clutching: [0, 2 pi] x R with (2 pi, t) glued to (0, eps t), eps = +-1.
   *    A section is a function with s(phi + 2 pi) = eps s(phi). The four values at phi = 0, pi/2, pi, 3 pi/2 are interpolated
   *    exactly in a basis with that twisted periodicity: 1, cos, sin, cos 2phi when eps = +1, and cos(phi/2), sin(phi/2),
   *    cos(3phi/2), sin(3phi/2) when eps = -1. When eps = -1, s(0) and s(2 pi) = -s(0) have opposite signs, so every section
   *    crosses zero an odd number of times (counting transverse zeros).
   *    The band in space: a core circle of radius R with the fibre turned through k/2 of a turn on the way round (k half
   *    twists), so eps = (-1)^k. "Cutting open" by u in [0, 1] bends the core into an arc of the same length 2 pi R and
   *    untwists the fibres; at u = 1 it is the flat strip [0, 2 pi] x R standing upright.
   * 2. The Hopf fibration S^3 -> S^2, (z1, z2) -> (2 z1 conj(z2), |z1|^2 - |z2|^2). The fibre over the point with colatitude
   *    theta and longitude phi is (e^{it} cos(theta/2), e^{i(t - phi)} sin(theta/2)). Stereographic projection from
   *    (0, 0, 0, 1) maps it to a round circle in R^3; the fibres over a circle of latitude fill the torus of revolution with
   *    axis z, centre radius 1/cos(theta/2) and tube radius tan(theta/2). Linking numbers by the Gauss double integral.
   * 3. The Hopf connection: a lift is horizontal when Im <z, dz> = 0. With any local section psi, the horizontal lift is
   *    e^{i alpha} psi with d alpha = -Im <psi, d psi>; discretely alpha_{j+1} = alpha_j - arg <psi_j, psi_{j+1}>, which is
   *    gauge invariant round a closed loop. In the north gauge psi = (cos theta/2, sin theta/2 e^{-i phi}) this is
   *    d alpha = sin^2(theta/2) d phi, so a loop comes back shifted by half the solid angle it encloses. The degree-n circle
   *    bundle (n = 2: the unit tangent bundle of the sphere) has n times that holonomy and Chern number n. */

  // 1. line bundles over the circle
  const NODES = [0, PI / 2, PI, 1.5 * PI];
  const basisFns = (eps) => (eps > 0
    ? [() => 1, (p) => Math.cos(p), (p) => Math.sin(p), (p) => Math.cos(2 * p)]
    : [(p) => Math.cos(p / 2), (p) => Math.sin(p / 2), (p) => Math.cos(1.5 * p), (p) => Math.sin(1.5 * p)]);
  function solve(A, b) {
    const n = b.length, M = A.map((r, i) => [...r, b[i]]);
    for (let c = 0; c < n; c++) {
      let piv = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[piv][c])) piv = r;
      [M[c], M[piv]] = [M[piv], M[c]];
      for (let r = 0; r < n; r++) { if (r === c) continue; const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
    }
    return M.map((r, i) => r[n] / r[i]);
  }
  const sectionCoeffs = (vals, eps) => { const B = basisFns(eps); return solve(NODES.map((p) => B.map((f) => f(p))), vals); };
  const sectionAt = (c, eps, p) => { const B = basisFns(eps); let s = 0; for (let i = 0; i < 4; i++) s += c[i] * B[i](p); return s; };
  // zeros in [0, 2 pi): sign changes on a fine grid, refined by bisection; a grid value within 1e-10 of zero counts as a zero
  function sectionZeros(c, eps, N = 720) {
    const f = (p) => { const s = sectionAt(c, eps, p); return Math.abs(s) < 1e-10 ? 0 : s; }, out = [];
    let a = 0, fa = f(0);
    for (let i = 1; i <= N; i++) {
      const b = (i / N) * TAU, fb = f(b);
      if (fa === 0) out.push(a);
      else if (fa * fb < 0) {
        let lo = a, hi = b, flo = fa;
        for (let k = 0; k < 48; k++) { const m = 0.5 * (lo + hi), fm = sectionAt(c, eps, m); if (flo * fm <= 0) hi = m; else { lo = m; flo = fm; } }
        out.push(0.5 * (lo + hi));
      }
      a = b; fa = fb;
    }
    return out;
  }
  const BAND = { R: 1.2, W: 0.42 };
  // core point c, outward normal n, fibre direction d at base point phi; k half twists; opened by u
  function bandFrame(phi, k, u, R = BAND.R) {
    const s = phi - PI, psi = s * (1 - u);
    const sinc = Math.abs(psi) < 1e-6 ? 1 - (psi * psi) / 6 : Math.sin(psi) / psi;
    const vers = Math.abs(psi) < 1e-6 ? psi / 2 : (1 - Math.cos(psi)) / psi;
    const c = [-R + R * s * vers, -R * s * sinc, 0], n = [-Math.cos(psi), -Math.sin(psi), 0];
    const be = PI / 2 + (k / 2) * s * (1 - u);
    return { c, n, d: [Math.cos(be) * n[0], Math.cos(be) * n[1], Math.sin(be)], tan: [Math.sin(psi), -Math.cos(psi), 0] };
  }
  const bandPoint = (phi, t, k, u, R = BAND.R, W = BAND.W) => { const F = bandFrame(phi, k, u, R); return [F.c[0] + t * W * F.d[0], F.c[1] + t * W * F.d[1], F.c[2] + t * W * F.d[2]]; };

  // 2. the Hopf fibration
  const hopf4 = (th, ph, t) => { const a = Math.cos(th / 2), b = Math.sin(th / 2); return [a * Math.cos(t), a * Math.sin(t), b * Math.cos(t - ph), b * Math.sin(t - ph)]; };
  const stereo = (x) => { const k = 1 / (1 - x[3]); return [x[0] * k, x[1] * k, x[2] * k]; };
  const hopfMap = (x) => [2 * (x[0] * x[2] + x[1] * x[3]), 2 * (x[1] * x[2] - x[0] * x[3]), x[0] * x[0] + x[1] * x[1] - x[2] * x[2] - x[3] * x[3]];
  const sph = (th, ph) => [Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph), Math.cos(th)];
  const fibre = (th, ph, N = 128) => { const out = []; for (let i = 0; i < N; i++) { const x = hopf4(th, ph, (i / N) * TAU); if (1 - x[3] > 1e-6) out.push(stereo(x)); } return out; };
  const torusRadii = (th) => ({ R: 1 / Math.cos(th / 2), r: Math.tan(th / 2) });
  // Gauss linking integral of two closed polygons, midpoint rule
  function linking(A, B) {
    let s = 0; const nA = A.length, nB = B.length;
    const dB = seq(nB, (j) => { const b0 = B[j], b1 = B[(j + 1) % nB]; return [[0.5 * (b0[0] + b1[0]), 0.5 * (b0[1] + b1[1]), 0.5 * (b0[2] + b1[2])], [b1[0] - b0[0], b1[1] - b0[1], b1[2] - b0[2]]]; });
    for (let i = 0; i < nA; i++) {
      const a0 = A[i], a1 = A[(i + 1) % nA], am = [0.5 * (a0[0] + a1[0]), 0.5 * (a0[1] + a1[1]), 0.5 * (a0[2] + a1[2])], da = [a1[0] - a0[0], a1[1] - a0[1], a1[2] - a0[2]];
      for (let j = 0; j < nB; j++) {
        const [bm, db] = dB[j], r = [am[0] - bm[0], am[1] - bm[1], am[2] - bm[2]], d2 = r[0] * r[0] + r[1] * r[1] + r[2] * r[2];
        s += dot3(r, cross(da, db)) / (d2 * Math.sqrt(d2));
      }
    }
    return s / (4 * PI);
  }
  const angDist = (a, b) => Math.acos(clamp(dot3(sph(a[0], a[1]), sph(b[0], b[1])), -1, 1));

  // 3. the Hopf connection and holonomy
  function capFrame(cth, cph) {
    const c = sph(cth, cph);
    let e1 = [-c[2] * c[0], -c[2] * c[1], 1 - c[2] * c[2]], m = Math.hypot(...e1);
    if (m < 1e-9) { e1 = [1 - c[0] * c[0], -c[0] * c[1], -c[0] * c[2]]; m = Math.hypot(...e1); }
    e1 = e1.map((q) => q / m);
    return { c, e1, e2: cross(c, e1) };
  }
  // the boundary of the cap of angular radius rho about (cth, cph), anticlockwise seen from outside; pts[N] equals pts[0]
  const capPoint = (F, rho, s) => { const a = Math.cos(rho), b = Math.sin(rho), cs = Math.cos(s), sn = Math.sin(s); return [0, 1, 2].map((i) => a * F.c[i] + b * (cs * F.e1[i] + sn * F.e2[i])); };
  function capLoop(cth, cph, rho, N = 360) { const F = capFrame(cth, cph); return seq(N + 1, (i) => capPoint(F, rho, i === N ? 0 : (i / N) * TAU)); }
  const capSolidAngle = (rho) => TAU * (1 - Math.cos(rho));
  // a local section of the Hopf bundle as (Re z1, Im z1, Re z2, Im z2): g = +1 north gauge (singular only at the south pole),
  // g = -1 south gauge (singular only at the north pole)
  const spinor = (p, g) => {
    const [x, y, z] = p;
    if (g > 0) { const a = Math.sqrt(Math.max(0, (1 + z) / 2)), k = a > 1e-12 ? 1 / (2 * a) : 0; return [a, 0, x * k, -y * k]; }
    const b = Math.sqrt(Math.max(0, (1 - z) / 2)), k = b > 1e-12 ? 1 / (2 * b) : 0; return [x * k, y * k, b, 0];
  };
  const argInner = (u, w) => Math.atan2(u[0] * w[1] - u[1] * w[0] + u[2] * w[3] - u[3] * w[2], u[0] * w[0] + u[1] * w[1] + u[2] * w[2] + u[3] * w[3]);
  function liftPhases(pts, g = 1) { const psi = pts.map((p) => spinor(p, g)), al = [0]; for (let j = 0; j + 1 < pts.length; j++) al.push(al[j] - argInner(psi[j], psi[j + 1])); return al; }
  // the gauge whose singular pole is farther from the loop
  const gaugeFor = (cth, rho) => (Math.abs(PI - cth - rho) >= Math.abs(cth - rho) ? 1 : -1);
  const loopHolonomy = (pts, n = 1, g = 1) => { const al = liftPhases(pts, g); return n * al[al.length - 1]; };
  const slerp = (a, b, t) => { const om = Math.acos(clamp(dot3(a, b), -1, 1)), s = Math.sin(om); if (s < 1e-12) return a.slice(); const p = Math.sin((1 - t) * om) / s, q = Math.sin(t * om) / s; return [0, 1, 2].map((i) => p * a[i] + q * b[i]); };
  // a closed geodesic polygon through unit vectors V, m samples per side
  function geodesicLoop(V, m = 200) { const out = []; for (let i = 0; i < V.length; i++) for (let j = 0; j < m; j++) out.push(slerp(V[i], V[(i + 1) % V.length], j / m)); out.push(V[0].slice()); return out; }

  const M = { NODES, basisFns, sectionCoeffs, sectionAt, sectionZeros, bandFrame, bandPoint, BAND, hopf4, stereo, hopfMap, sph, fibre, torusRadii, linking, angDist,
    capFrame, capPoint, capLoop, capSolidAngle, spinor, liftPhases, gaugeFor, loopHolonomy, geodesicLoop, slerp, wrapPi, cross, dot3 };
  (window.LabModels = window.LabModels || {})['fibre-bundles'] = M;

  /* ================= 1. line bundles over the circle: cylinder and Mobius band ================= */
  const PI_TICKS = [[0, '0'], [PI / 2, 'π/2'], [PI, 'π'], [1.5 * PI, '3π/2'], [TAU, '2π']];
  // camera for an unrolling of u: the strip grows to length 2 pi R along y at x = -R; swing round to face it from -x, where
  // phi = 0 is on the left as in the flat figure, and back off
  const bandView = (u) => { const k = 1 + 0.7 * u - 0.15 * u * u, az = (-49 - 120 * u) * DEG, el = (27 - 10 * u) * DEG, d = 8.05 * k;
    return { pos: [-0.35 - 0.9 * u + d * Math.cos(el) * Math.cos(az), d * Math.cos(el) * Math.sin(az), d * Math.sin(el)], tgt: [-0.35 - 0.9 * u, 0, -0.1] }; };
  D['bundle-mobius'] = {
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
      const k = Math.round(v.k), eps = k % 2 ? -1 : 1, u = v.open, vals = [v.y0, v.y1, v.y2, v.y3];
      const co = sectionCoeffs(vals, eps), sec = (p) => sectionAt(co, eps, p), zs = sectionZeros(co, eps);
      const curve = L.sample(0, TAU, 360, (p) => [p, sec(p)]), smax = Math.max(...curve.map((q) => Math.abs(q[1]))), WB = Math.max(1.15, 1.08 * smax);
      const allZero = vals.every((y) => Math.abs(y) < 1e-12);
      st.cur = { k, eps, u, co, sec, zs, WB, vals, allZero };
      const twistEn = ['no twist', 'one half twist', 'two half twists', 'three half twists'][k], twistJa = ['ねじれなし', '半ひねり 1 回', '半ひねり 2 回', '半ひねり 3 回'][k];
      L.setText(st.cap1, T(tx`The band in space with ${twistEn}. The core circle is the base \(S^1\) and every ruling is a piece of one fibre \(\mathbb R\); the strip is painted cream on one face and blue on the other${eps < 0 ? ', and the two colours meet at the seam because the band has only one side' : ''}. The gold curve is the section \(s\) and the orange dots are its zeros. Drag a gold point along its fibre; the last slider cuts the band at \(\varphi=0\) and unrolls it without stretching. Drag elsewhere to rotate.`, tx`${twistJa}の帯を空間に置いたものです。芯の円が底空間 \(S^1\) で、一本一本の線分がファイバー \(\mathbb R\) の一部です。帯の片面をクリーム色、もう片面を青に塗ってあります${eps < 0 ? '。この帯には面が一つしかないので、継ぎ目で二つの色が出会います' : ''}。金色の曲線が切断 \(s\)、オレンジの点がその零点です。金色の点をファイバーに沿ってドラッグしてください。最後のスライダーは帯を \(\varphi=0\) で切り、伸ばさずに広げます。それ以外の場所をドラッグすると回転します。`));
      L.setText(st.cap2, T(tx`The same bundle cut at \(\varphi=0\): the strip \([0,2\pi]\times\mathbb R\) with its two edges glued so the arrows match. ${eps < 0 ? tx`The right edge is glued upside down, \((2\pi,t)\sim(0,-t)\), so \(s(2\pi)=-s(0)\) and the section must cross zero.` : tx`The edges are glued straight across, \((2\pi,t)\sim(0,t)\), so a section can avoid zero.`} Drag the four gold points; the hollow point is fixed by the gluing.`, tx`同じ束を \(\varphi=0\) で切ったものです。帯 \([0,2\pi]\times\mathbb R\) の両端を、矢印が合うように貼り合わせます。${eps < 0 ? tx`右端は上下を逆にして \((2\pi,t)\sim(0,-t)\) と貼られるので、\(s(2\pi)=-s(0)\) となり、切断は必ず 0 を横切ります。` : tx`両端はそのまま \((2\pi,t)\sim(0,t)\) と貼られるので、切断は 0 を避けられます。`}四つの金色の点をドラッグしてください。白抜きの点は貼り合わせで決まります。`));

      // the strip, cut open
      st.g2.replaceChildren();
      const f = L.fig(st.g2, { x: [-0.42, TAU + 0.42], y: [-WB * 1.12, WB * 1.12], aspect: 0.62, maxH: 340, ticksX: PI_TICKS, xlabel: T(tx`base point \(\varphi\)`, tx`底空間の点 \(\varphi\)`), ylabel: T(tx`fibre coordinate \(t\)`, tx`ファイバー座標 \(t\)`) });
      f.rect(0, -WB, TAU, 2 * WB, { c: 'c3', fill: true, fo: 0.07, nostroke: true, layer: 'under' });
      for (let j = 1; j < 24; j++) f.seg([(j / 24) * TAU, -WB], [(j / 24) * TAU, WB], { c: 'muted', w: 0.8, op: 0.45 });
      f.seg([0, -WB], [0, WB], { c: 'c3', w: 2.2 }); f.seg([TAU, -WB], [TAU, WB], { c: 'c3', w: 2.2 });
      f.seg([0, -WB], [TAU, -WB], { c: 'ink', w: 1, op: 0.5 }); f.seg([0, WB], [TAU, WB], { c: 'ink', w: 1, op: 0.5 });
      const ah = 0.55 * WB;
      f.arrow([-0.2, -ah], [-0.2, ah], { c: 'c3', w: 2.2 });
      f.arrow([TAU + 0.2, -eps * ah], [TAU + 0.2, eps * ah], { c: 'c3', w: 2.2 });
      f.seg([0, 0], [TAU, 0], { c: 'muted', w: 1.4, dash: '5 4' });
      f.line(curve, { c: 'hl', w: 2.8 });
      for (const z of zs) f.dot(z, 0, { c: 'c2', r: 5.5 });
      f.dot(TAU, eps * vals[0], { c: 'hl', hollow: true, r: 5.5 });
      NODES.forEach((p, j) => f.handle(p, vals[j], { c: 'hl', axis: 'y', bounds: [p, p, -1, 1], label: T(tx`value of the section at \(\varphi=${['0', '\\pi/2', '\\pi', '3\\pi/2'][j]}\)`, tx`\(\varphi=${['0', '\\pi/2', '\\pi', '3\\pi/2'][j]}\) での切断の値`), onDrag: (x, y) => ctx.set('y' + j, Math.round(y * 20) / 20) }));

      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'hl', label: T(tx`section \(s(\varphi)\)`, tx`切断 \(s(\varphi)\)`) }, { c: 'c2', kind: 'dot', label: T('zeros of the section', '切断の零点') }, { c: 'muted', dash: true, label: T('zero section (the core circle)', '零切断（芯の円）') }, { c: 'c3', label: T('edges to be glued, arrows matched', '貼り合わせる辺（矢印を合わせる）') }]);
      const nz = zs.length;
      ctx.readout([
        { k: T(tx`transition function \(g=(-1)^k\)`, tx`変換関数 \(g=(-1)^k\)`), v: tx`\(${eps > 0 ? '+1' : '-1'}\)`, tone: 'key' },
        { k: T('bundle', '束'), v: eps > 0 ? T(tx`trivial, \(\cong S^1\times\mathbb R\)`, tx`自明、\(\cong S^1\times\mathbb R\)`) : T('the Möbius bundle', 'メビウス束'), tone: eps > 0 ? 'good' : 'warn' },
        { k: tx`\(s(0),\ s(2\pi)\)`, v: tx`\(${fmt(vals[0], 2)},\ ${fmt(eps * vals[0], 2)}\)` },
        { k: T('zeros of this section', 'この切断の零点'), v: allZero ? T('every point (the zero section)', 'すべての点（零切断）') : tx`\(${nz}${nz ? tx`\ \ (\varphi=${zs.slice(0, 4).map((z) => fmt(z, 2)).join(',\\ ')}${nz > 4 ? ',\\dots' : ''})` : ''}\)`, tone: eps < 0 ? 'key' : undefined },
      ], allZero ? T('The zero section vanishes everywhere; move a gold point to make a section.', '零切断はどこでも 0 です。金色の点を動かして切断を作ってください。')
        : eps < 0 ? T(tx`The section starts at \(s(0)\) and must arrive at \(-s(0)\), so by the intermediate value theorem it crosses zero, an odd number of times when the crossings are clean. No section of the Möbius bundle avoids zero, which is exactly why it is not the cylinder.`, tx`切断は \(s(0)\) から出発して \(-s(0)\) に着かなければならないので、中間値の定理により 0 を横切ります。横切り方がきれいなら、その回数は奇数です。メビウス束のどの切断も 0 を避けられないことが、この束が円柱ではない理由そのものです。`)
          : k === 2 ? T('Two half twists make a band that is knotted differently in space, yet as a bundle it is the cylinder: the gluing is straight, and a section with all four values equal never vanishes.', '半ひねり 2 回の帯は空間での置かれ方が違いますが、束としては円柱です。貼り合わせはまっすぐで、四つの値をすべて等しくした切断は決して 0 になりません。')
            : T('With straight gluing any number of zeros is possible, including none: set all four values equal for a section that never vanishes.', 'まっすぐな貼り合わせでは、零点の個数は 0 個を含めて何個でもありえます。四つの値をすべて等しくすると、決して 0 にならない切断になります。'));

      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.8, maxH: 520, camera: bandView(u).pos, target: bandView(u).tgt, fov: 34,
        label: T('3D band, a line bundle over the circle, with a section. Drag the gold points along their fibres; drag elsewhere to rotate.', '円周上の直線束である帯と、その切断の 3D 図。金色の点をファイバーに沿ってドラッグし、それ以外の場所をドラッグすると回転します。'),
        init(S) {
          st.flat = false; st.S = S; st.userCam = false; st.viewU = st.cur.u;
          // the view backs off as the band is unrolled, until the reader turns the figure; Reset view hands it back
          S.controls.addEventListener('start', () => { st.userCam = true; });
          S.wrap.querySelector('.lab3d-reset')?.addEventListener('click', () => { st.userCam = false; const w = bandView(st.cur.u); S.look(w.pos, w.tgt, true); st.viewU = st.cur.u; });
          const THREE = S.THREE, zero = () => [0, 0, 0];
          st.front = S.surface(zero, { u: [0, TAU], v: [-1, 1], nu: 240, nv: 10, c: '#ece5d3', rough: 0.66, coat: 0.12, side: THREE.FrontSide });
          st.back = S.surface(zero, { u: [0, TAU], v: [-1, 1], nu: 240, nv: 10, c: '#a9c0d6', rough: 0.66, coat: 0.12, side: THREE.BackSide });
          st.rul = S.lines([], { c: 'ink', opacity: S.dark ? 0.3 : 0.24, w: 1 });
          st.edge = S.lines([], { c: 'ink', opacity: S.dark ? 0.6 : 0.5, w: 1.3 });
          st.core = S.tube([[0, 0, 0], [1, 0, 0]], { r: 0.011, c: 'muted' });
          st.secT = S.tube([[0, 0, 0], [1, 0, 0]], { r: 0.024, c: 'hl', glow: 0.12 });
          st.zer = S.points([], { c: 'c2', r: 0.048, max: 24 });
          st.a0 = S.arrow([0, 0, 0], [0, 0, 0.1], { c: 'c3', r: 0.014 }); st.a1 = S.arrow([0, 0, 0], [0, 0, 0.1], { c: 'c3', r: 0.014 });
          st.l0 = S.label(tx`\(\varphi=0\)`, [0, 0, 0], { small: true, align: 'middle', dy: -8 }); st.l1 = S.label(tx`\(\varphi=2\pi\)`, [0, 0, 0], { small: true, align: 'middle', dy: -8 });
          st.h = NODES.map((p, j) => S.handle([0, 0, 0], { r: 0.055, c: 'hl', facing: true, onDrag: (q) => {
            const c = st.cur, F = bandFrame(p, c.k, c.u), t = ((q.x - F.c[0]) * F.d[0] + (q.y - F.c[1]) * F.d[1] + (q.z - F.c[2]) * F.d[2]) / BAND.W;
            const y = clamp(Math.round(t * 20) / 20, -1, 1); ctx.set('y' + j, y); return bandPoint(p, y, c.k, c.u);
          } }));
        },
        update(S) {
          const c = st.cur, wb = c.WB, P = (p, t) => bandPoint(p, t, c.k, c.u);
          if (!st.userCam && !S.wrap.classList.contains('is-dragging') && Math.abs(st.viewU - c.u) > 1e-9) { const w = bandView(c.u); S.look(w.pos, w.tgt, true); st.viewU = c.u; }
          st.front.update((p, t) => P(p, t * wb)); st.back.update((p, t) => P(p, t * wb));
          st.rul.update(seq(c.u > 0.005 ? 37 : 36, (i) => { const p = (i / 36) * TAU; return [P(p, -wb), P(p, wb)]; }));
          const ed = [];
          for (const sgn of [-1, 1]) for (let i = 0; i < 240; i++) ed.push([P((i / 240) * TAU, sgn * wb), P(((i + 1) / 240) * TAU, sgn * wb)]);
          if (c.u > 0.005) { ed.push([P(0, -wb), P(0, wb)]); ed.push([P(TAU, -wb), P(TAU, wb)]); }
          st.edge.update(ed);
          st.core.update(L.sample(0, TAU, 240, (p) => P(p, 0)));
          st.secT.update(L.sample(0, TAU, 360, (p) => P(p, c.sec(p))));
          st.zer.update(c.allZero ? [] : c.zs.map((p) => P(p, 0)));
          const open = c.u > 0.04;
          for (const [ar, p, sg, lb] of [[st.a0, 0, 1, st.l0], [st.a1, TAU, c.eps, st.l1]]) {
            ar.visible = open; lb.show(open);
            if (!open) continue;
            const F = bandFrame(p, c.k, c.u), off = (p ? 1 : -1) * 0.14, base = [0, 1, 2].map((i) => F.c[i] + off * F.tan[i] - sg * 0.62 * wb * BAND.W * F.d[i]);
            ar.set(base, F.d.map((q) => sg * 1.24 * wb * BAND.W * q));
            lb.set([F.c[0] + off * F.tan[0], F.c[1] + off * F.tan[1], wb * BAND.W + 0.12]);
          }
          st.h.forEach((hd, j) => hd.at(P(NODES[j], c.vals[j])));
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const c = st.cur, wb = c.WB, az = -50 * DEG, el = 28 * DEG;
          const Rv = [-Math.sin(az), Math.cos(az), 0], Uv = [-Math.cos(az) * Math.sin(el), -Math.sin(az) * Math.sin(el), Math.cos(el)];
          const P2 = (p, t) => { const q = bandPoint(p, t, c.k, c.u); return [dot3(q, Rv), dot3(q, Uv)]; };
          const fb = L.fig(st.v3, { x: [-4.2, 4.2], y: [-2.4, 2.4], equal: true, axes: false, grid: false, maxH: 420 });
          for (let i = 0; i < 36; i++) { const p = (i / 36) * TAU; fb.seg(P2(p, -wb), P2(p, wb), { c: 'muted', w: 1, op: 0.6 }); }
          for (const sgn of [-1, 1]) fb.line(L.sample(0, TAU, 240, (p) => P2(p, sgn * wb)), { c: 'ink', w: 1.2, op: 0.6 });
          fb.line(L.sample(0, TAU, 240, (p) => P2(p, 0)), { c: 'muted', w: 1.2, dash: '5 4' });
          fb.line(L.sample(0, TAU, 360, (p) => P2(p, c.sec(p))), { c: 'hl', w: 2.6 });
          for (const z of c.zs) { const q = P2(z, 0); fb.dot(q[0], q[1], { c: 'c2', r: 5 }); }
          L.h('p', 'lab-cap', st.v3, T('The band seen from one direction, drawn flat; rulings are fibres.', '帯を一方向から見て平面に描いたものです。線分がファイバーです。'));
        },
      });
    },
  };

  /* ================= 2. the Hopf fibration ================= */
  const HOPF_MAX = 125;
  const LAT_TICKS = [[-1, '−90°'], [-0.5, '−30°'], [0, '0°'], [0.5, '30°'], [1, '90°']];
  const LON_TICKS = [[-PI, '−180°'], [-PI / 2, '−90°'], [0, '0°'], [PI / 2, '90°'], [PI, '180°']];
  // the fibres drawn: {th, ph, tok (theme token) or phase colour, main}
  function hopfSet(mode, th, ph) {
    if (mode === 0) return [{ th: 0, ph: 0, tok: 'c1', name: 'N' }, { th: PI / 2, ph: PI, tok: 'c3', name: 'E' }, { th, ph, tok: 'hl', main: true }];
    const lat = (t, m, withMain) => seq(m, (i) => ({ th: t, ph: wrapPi(ph + (i * TAU) / m), main: withMain && i === 0 }));
    if (mode === 1) return lat(th, 16, true);
    return [...lat(th / 3, 10, false), ...lat((2 * th) / 3, 10, false), ...lat(th, 10, true)];
  }
  const rgbCss = (c) => `rgb(${c.map((q) => Math.round(q)).join(',')})`;
  D['bundle-hopf'] = {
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
      const mode = Math.round(v.mode), th = v.th * DEG, ph = v.ph * DEG, list = hopfSet(mode, th, ph);
      st.cur = { mode, th, ph, list };
      L.setText(st.cap1, T(tx`The 3-sphere \(S^3\subset\mathbb C^2\), stereographically projected into space from the point \((0,0,0,1)\). Each closed curve is one fibre of the Hopf map \(\pi:S^3\to S^2\), the circle \(\{(e^{it}z_1,e^{it}z_2)\}\) lying over a single point of the base sphere, and its colour is that point's colour on the map. The thin vertical axis is the fibre over the south pole: a circle through the point at infinity. ${mode === 0 ? 'Every pair of fibres is linked exactly once.' : mode === 1 ? 'The fibres over one circle of latitude fill a torus, each winding once round it each way.' : 'Three circles of latitude give three nested tori, filled by linked circles.'} Drag to rotate.`, tx`3 次元球面 \(S^3\subset\mathbb C^2\) を点 \((0,0,0,1)\) から空間へ立体射影したものです。閉じた曲線の一本一本がホップ写像 \(\pi:S^3\to S^2\) のファイバーで、底空間の球面の 1 点の上にある円 \(\{(e^{it}z_1,e^{it}z_2)\}\) です。色は右の地図でのその点の色です。細い縦の軸は南極の上のファイバーで、無限遠点を通る円です。${mode === 0 ? 'どの 2 本のファイバーもちょうど 1 回絡み合っています。' : mode === 1 ? '一つの緯度の円の上のファイバーはトーラスを埋め、どれもトーラスを縦横に 1 回ずつ巻きます。' : '三つの緯度の円から入れ子の三つのトーラスができ、絡み合う円で埋め尽くされます。'}ドラッグすると回転します。`));
      L.setText(st.cap2, T(tx`The base sphere \(S^2\) as an equal-area map: longitude across, and up the axis \(\cos\theta\), so latitudes crowd toward the poles. Each dot is a point whose fibre is drawn. Drag the gold point \(A\). Beyond \(\theta=${HOPF_MAX}^\circ\) (the shaded band) the fibres pass too close to the projection point to draw.`, tx`底空間の球面 \(S^2\) を正積図法で描いたものです。横が経度、縦の軸は \(\cos\theta\) なので、緯線は極に近いほど詰まります。点の一つ一つが、ファイバーを描いている点です。金色の点 \(A\) をドラッグしてください。\(\theta=${HOPF_MAX}^\circ\) より南（色をつけた帯）では、ファイバーが射影の中心に近づきすぎるので描きません。`));

      // the base map
      st.g2.replaceChildren();
      const yMin = Math.cos(HOPF_MAX * DEG);
      const f = L.fig(st.g2, { x: [-PI, PI], y: [-1, 1], aspect: 0.62, maxH: 320, ticksX: LON_TICKS, ticksY: LAT_TICKS, xlabel: T(tx`longitude \(\varphi\)`, tx`経度 \(\varphi\)`), ylabel: T('latitude', '緯度') });
      f.rect(-PI, -1, TAU, 1 + yMin, { c: 'muted', fill: true, fo: 0.16, nostroke: true, layer: 'under' });
      if (mode > 0) for (const t of mode === 1 ? [th] : [th / 3, (2 * th) / 3, th]) f.seg([-PI, Math.cos(t)], [PI, Math.cos(t)], { c: 'ink', w: 1, op: 0.45, dash: '4 3' });
      for (const F of list) {
        if (F.main) continue;
        const d = f.dot(F.th < 1e-9 ? 0 : wrapPi(F.ph), Math.cos(F.th), { c: F.tok || 'c1', r: 5.5 });
        if (!F.tok) d.style.fill = rgbCss(L.cmaps.phase(F.ph));
      }
      if (mode === 0) { f.text(0, 1, 'N', { dy: 16, small: true, c: 'c1' }); f.text(PI, 0, 'E', { anchor: 'end', dx: -9, dy: -8, small: true, c: 'c3' }); }
      f.text(wrapPi(ph), Math.cos(th), 'A', { anchor: wrapPi(ph) > 2.6 ? 'end' : 'start', dx: wrapPi(ph) > 2.6 ? -10 : 10, dy: Math.cos(th) > 0.8 ? 18 : -9, c: 'hl' });
      f.handle(wrapPi(ph), Math.cos(th), { c: 'hl', bounds: [-PI, PI, yMin, 1], label: T('base point A', '底空間の点 A'), onDrag: (x, y) => { ctx.set('ph', Math.round(x / DEG), true); ctx.set('th', clamp(Math.round(Math.acos(clamp(y, -1, 1)) / DEG), 0, HOPF_MAX)); } });

      // linking numbers and the torus
      const A = fibre(th, ph, 200), items = [];
      const lkWith = (t2, p2) => (angDist([th, ph], [t2, p2]) < 2 * DEG ? null : linking(A, fibre(t2, p2, 200)));
      const showLk = (x) => (x === null ? T('same fibre', '同じファイバー') : tx`\(${fmt(x, 3)}\)`);
      items.push({ k: T(tx`base point \(A\)`, tx`底空間の点 \(A\)`), v: tx`\(\theta=${fmt(v.th, 0)}^\circ,\ \varphi=${fmt(v.ph, 0)}^\circ\)` });
      if (mode === 0) {
        items.push({ k: T(tx`Gauss linking integral, \(\pi^{-1}(A)\) with \(\pi^{-1}(N)\)`, tx`ガウスの絡み数積分、\(\pi^{-1}(A)\) と \(\pi^{-1}(N)\)`), v: showLk(lkWith(0, 0)), tone: 'key' });
        items.push({ k: T(tx`with \(\pi^{-1}(E)\)`, tx`\(\pi^{-1}(E)\) と`), v: showLk(lkWith(PI / 2, PI)), tone: 'key' });
        items.push({ k: T(tx`\(\pi^{-1}(N)\) with \(\pi^{-1}(E)\)`, tx`\(\pi^{-1}(N)\) と \(\pi^{-1}(E)\)`), v: tx`\(${fmt(linking(fibre(0, 0, 200), fibre(PI / 2, PI, 200)), 3)}\)` });
      } else {
        const R = torusRadii(th);
        items.push({ k: T(tx`torus over the latitude of \(A\): \(R=1/\cos\tfrac\theta2,\ r=\tan\tfrac\theta2\)`, tx`\(A\) の緯度の上のトーラス：\(R=1/\cos\tfrac\theta2,\ r=\tan\tfrac\theta2\)`), v: tx`\(R=${fmt(R.R, 3)},\ r=${fmt(R.r, 3)}\)`, tone: 'key' });
        items.push({ k: T(tx`Gauss linking integral with the next fibre on the torus`, tx`同じトーラスの隣のファイバーとのガウスの絡み数積分`), v: showLk(th < 2 * DEG ? null : linking(A, fibre(th, ph + TAU / (mode === 1 ? 16 : 10), 200))), tone: 'key' });
      }
      { let e = 0; for (let i = 0; i < 24; i++) { const q = hopfMap(hopf4(th, ph, (i / 24) * TAU)), s = sph(th, ph); e = Math.max(e, Math.hypot(q[0] - s[0], q[1] - s[1], q[2] - s[2])); }
        items.push({ k: T(tx`largest \(|\pi(p)-A|\) over the fibre`, tx`ファイバー上での \(|\pi(p)-A|\) の最大値`), v: tx`\(${e < 1e-13 ? '<10^{-13}' : e.toExponential(1).replace(/e(-?\d+)/, '\\times10^{$1}')}\)`, tone: 'good' }); }
      ctx.readout(items, mode === 0
        ? T(tx`Distinct fibres never meet, yet no two can be pulled apart: the linking number is \(1\) for every pair, which is why \(S^3\) is not \(S^2\times S^1\), where fibres would be unlinked.`, tx`異なるファイバーは決して交わりませんが、どの 2 本も引き離せません。どの組でも絡み数は \(1\) です。これが \(S^3\) が \(S^2\times S^1\) でない理由で、直積ならファイバーは絡みません。`)
        : T(tx`At the equator, \(\theta=90^\circ\), the torus is the image of the Clifford torus with \(R=\sqrt2\) and \(r=1\). As \(A\) moves toward the north pole the torus shrinks onto the unit circle; toward the south pole it swells toward the axis.`, tx`赤道 \(\theta=90^\circ\) ではトーラスはクリフォード・トーラスの像で、\(R=\sqrt2\)、\(r=1\) です。\(A\) を北極に近づけるとトーラスは単位円に縮み、南極に近づけると軸に向かってふくらみます。`));

      const legs = [{ c: 'hl', label: T(tx`fibre over \(A\)`, tx`\(A\) の上のファイバー`) }];
      if (mode === 0) legs.push({ c: 'c1', label: T(tx`fibre over the north pole \(N\)`, tx`北極 \(N\) の上のファイバー`) }, { c: 'c3', label: T(tx`fibre over \(E\) on the equator`, tx`赤道上の \(E\) の上のファイバー`) });
      legs.push({ c: 'muted', label: T('fibre over the south pole (the axis)', '南極の上のファイバー（軸）') });
      st.leg.replaceChildren(); L.legend(st.leg, legs);

      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.82, maxH: 560, camera: [7.4, -8.8, 5.6], target: [0, 0, 0.1], fov: 33,
        label: T('3D picture of Hopf fibres in stereographically projected S3. Drag to rotate.', '立体射影した S3 の中のホップ・ファイバーの 3D 図。ドラッグで回転します。'),
        init(S) {
          st.flat = false; st.S = S;
          st.tubes = seq(30, () => S.tube([[0, 0, 0], [0, 0, 0.001]], { r: 0.042, c: 'c1', closed: true }));
          st.main = S.tube([[0, 0, 0], [0, 0, 0.001]], { r: 0.07, c: 'hl', closed: true, glow: 0.18 });
          st.axis = S.tube([[0, 0, -5.6], [0, 0, 5.6]], { r: 0.02, c: 'muted' });
          st.lA = S.label(tx`\(\pi^{-1}(A)\)`, [0, 0, 0], { c: 'hl', align: 'start' });
          st.lS = S.label(tx`\(\pi^{-1}(S)\)`, [0, 0, 5.6], { small: true, align: 'start' });
        },
        update(S) {
          const c = st.cur;
          let ti = 0;
          for (const F of c.list) {
            const pts = fibre(F.th, F.ph, 160);
            if (F.main) { st.main.update(pts); let best = pts[0]; for (const q of pts) if (q[2] > best[2]) best = q; st.lA.set(best); continue; }
            const tb = st.tubes[ti++]; tb.update(pts); tb.material.color.copy(F.tok ? S.colour(F.tok) : S.cmap.phase(F.ph));
          }
          for (; ti < st.tubes.length; ti++) st.tubes[ti].visible = false;
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const c = st.cur, az = -50 * DEG, el = 24 * DEG;
          const Rv = [-Math.sin(az), Math.cos(az), 0], Uv = [-Math.cos(az) * Math.sin(el), -Math.sin(az) * Math.sin(el), Math.cos(el)];
          const P2 = (q) => [dot3(q, Rv), dot3(q, Uv)];
          const fb = L.fig(st.v3, { x: [-5, 5], y: [-4, 4], equal: true, axes: false, grid: false, maxH: 460 });
          fb.seg(P2([0, 0, -5]), P2([0, 0, 5]), { c: 'muted', w: 1.2 });
          for (const F of c.list) { const ln = fb.line(fibre(F.th, F.ph, 160).map(P2), { c: F.tok || 'c1', w: F.main ? 3 : 1.8, closed: true }); if (!F.tok) ln.style.stroke = rgbCss(L.cmaps.phase(F.ph)); }
          L.h('p', 'lab-cap', st.v3, T('The same fibres seen from one direction, drawn flat.', '同じファイバーを一方向から見て平面に描いたものです。'));
        },
      });
    },
  };

  /* ================= 3. connection and holonomy on a circle bundle over the sphere ================= */
  const TOTAL = [[tx`the trivial bundle \(S^2\times S^1\)`, tx`自明束 \(S^2\times S^1\)`], [tx`the Hopf bundle \(S^3\to S^2\)`, tx`ホップ束 \(S^3\to S^2\)`], [tx`the unit tangent bundle of \(S^2\), which is \(SO(3)\)`, tx`\(S^2\) の単位接束、すなわち \(SO(3)\)`], [tx`the lens space \(L(3,1)\to S^2\)`, tx`レンズ空間 \(L(3,1)\to S^2\)`]];
  const breakWrap = (arr, jump) => { const out = []; for (let i = 0; i < arr.length; i++) { if (i && Math.abs(arr[i][1 - (jump === 'y' ? 0 : 1)] - arr[i - 1][1 - (jump === 'y' ? 0 : 1)]) > PI) out.push(null); out.push(arr[i]); } return out; };
  D['bundle-holonomy'] = {
    render(ctx, v) {
      const st = ctx.state;
      st.anim?.stop();
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1), g1 = L.h('div', '', c1), ah = L.h('div', '', c1);
      const cap2 = L.h('p', 'lab-cap', c2), g2 = L.h('div', '', c2), cap3 = L.h('p', 'lab-cap', ctx.host), g3 = L.h('div', '', ctx.host);
      const leg = L.h('div', '', ctx.host);
      const n = Math.round(v.n), cth = v.cth * DEG, cph = v.cph * DEG, rho = v.rho * DEG, N = 360;
      const Fr = capFrame(cth, cph), pts = capLoop(cth, cph, rho, N), g = gaugeFor(cth, rho), al = liftPhases(pts, g).map((a) => n * a);
      const Om = capSolidAngle(rho), hol = wrapPi(al[N]), want = wrapPi((n * Om) / 2);
      L.setText(cap1, T(tx`The base sphere as an equal-area map, so the area of the tinted cap on the map is its solid angle \(\Omega\). The orange loop is the cap's edge, run anticlockwise as seen from outside the sphere. Drag the blue point to move the cap and the gold point to change its angular radius \(\rho\); Play carries the lift round the loop.`, tx`底空間の球面を正積図法で描いたので、色をつけた帽子の地図上の面積がそのまま立体角 \(\Omega\) です。オレンジのループは帽子の縁で、球面の外から見て反時計回りにたどります。青い点をドラッグすると帽子が動き、金色の点をドラッグすると角半径 \(\rho\) が変わります。再生するとループに沿って持ち上げが進みます。`));
      L.setText(cap2, T(tx`The fibre circle over the starting point, in ${TOTAL[n][0]}. The lift leaves from the teal point, moves only horizontally, never along a fibre, and returns turned by the holonomy \(\alpha\). Mid-way the angle is read against one fixed local section; only the final value is independent of that choice.`, tx`${TOTAL[n][1]}における、出発点の上のファイバーの円です。持ち上げは青緑の点から出発し、水平にだけ動いて、ファイバーに沿っては決して動かず、ホロノミー \(\alpha\) だけ回って戻ります。途中の角度は一つの局所切断を基準に読んだもので、その選び方によらないのは最後の値だけです。`));
      L.setText(cap3, T(tx`Holonomy against the enclosed solid angle: the line is \(n\Omega/2\) reduced to \((-\pi,\pi]\), the dot the integrated lift. Drag the dot along the line.`, tx`ホロノミーと囲まれた立体角の関係です。線は \(n\Omega/2\) を \((-\pi,\pi]\) に直したもの、点は持ち上げを積分した値です。点を線に沿ってドラッグしてください。`));

      // the base map
      const fm = L.fig(g1, { x: [-PI, PI], y: [-1, 1], aspect: 0.6, maxH: 360, ticksX: LON_TICKS, ticksY: LAT_TICKS, xlabel: T(tx`longitude \(\varphi\)`, tx`経度 \(\varphi\)`), ylabel: T('latitude', '緯度') });
      const cr = Math.cos(rho), cc = Fr.c;
      fm.raster((x, y) => { const s = Math.sqrt(Math.max(0, 1 - y * y)); return s * Math.cos(x) * cc[0] + s * Math.sin(x) * cc[1] + y * cc[2] >= cr ? 0.34 : 0; }, { cmap: 'seq', res: 3 });
      const mp = pts.map((p) => [Math.atan2(p[1], p[0]), p[2]]);
      fm.line(breakWrap(mp, 'x'), { c: 'c2', w: 2.4 });
      for (const q of [0.125, 0.375, 0.625, 0.875]) { const i = Math.round(q * N), a = mp[i], b = mp[i + 4]; if (Math.abs(b[0] - a[0]) < PI && Math.hypot(b[0] - a[0], b[1] - a[1]) > 1e-3) fm.arrow(a, b, { c: 'c2', w: 2.4, layer: 'main' }); }
      const ctrX = Math.abs(Math.sin(cth)) < 1e-9 ? 0 : wrapPi(cph);
      fm.handle(ctrX, Math.cos(cth), { c: 'c1', label: T('centre of the cap', '帽子の中心'), onDrag: (x, y) => { ctx.set('cph', Math.round(x / DEG), true); ctx.set('cth', clamp(Math.round(Math.acos(clamp(y, -1, 1)) / DEG), 0, 180)); } });
      fm.handle(mp[0][0], mp[0][1], { c: 'hl', label: T(tx`starting point, at angular distance \(\rho\) from the centre`, tx`出発点、中心からの角距離 \(\rho\)`), onDrag: (x, y) => { const s = Math.sqrt(Math.max(0, 1 - y * y)), q = [s * Math.cos(x), s * Math.sin(x), clamp(y, -1, 1)]; ctx.set('rho', clamp(Math.round(Math.acos(clamp(dot3(q, cc), -1, 1)) / DEG), 5, 175)); } });

      // the fibre over the starting point
      const fd = L.fig(g2, { x: [-1.55, 1.55], y: [-1.22, 1.22], equal: true, axes: false, grid: false, maxH: 250 });
      fd.circle(0, 0, 1, { c: 'c4', w: 2.2, op: 0.55 });
      for (let j = 0; j < 8; j++) { const a = (j * PI) / 4; fd.seg([0.94 * Math.cos(a), 0.94 * Math.sin(a)], [1.06 * Math.cos(a), 1.06 * Math.sin(a)], { c: 'muted', w: 1.2 }); }
      fd.dot(1, 0, { c: 'c3', r: 6.5, layer: 'main' });
      fd.text(1, 0, T('start', '出発'), { anchor: 'start', dx: 12, dy: 4, small: true, layer: 'main' });
      const dial = (a, done) => {
        fd.clear('over');
        const turns = Math.abs(a) / TAU, m = Math.max(2, Math.ceil(Math.abs(a) / (2 * DEG)));
        if (Math.abs(a) > 1e-3) fd.line(seq(m + 1, (i) => { const t = (a * i) / m, r = 0.8 - (0.1 * Math.abs(t)) / TAU; return [r * Math.cos(t), r * Math.sin(t)]; }), { c: 'c4', w: 2, arrow: true, layer: 'over' });
        fd.dot(Math.cos(a), Math.sin(a), { c: 'c4', r: 6.5, layer: 'over' });
        fd.text(0, 0, tx`\(\alpha=${fmt((done ? hol : wrapPi(a)) / DEG, 1)}^\circ\)`, { dy: turns > 1.6 ? 5 : 5, layer: 'over' });
      };

      // holonomy against solid angle
      const fg = L.fig(g3, { x: [0, 4 * PI], y: [-PI, PI], aspect: 0.3, maxH: 230, ticksX: [[0, '0'], [PI, 'π'], [TAU, '2π'], [3 * PI, '3π'], [4 * PI, '4π']], ticksY: [[-PI, '−π'], [0, '0'], [PI, 'π']], xlabel: T(tx`solid angle \(\Omega\)`, tx`立体角 \(\Omega\)`), ylabel: T(tx`holonomy \(\alpha\)`, tx`ホロノミー \(\alpha\)`) });
      fg.hline(0, { c: 'muted', w: 1, dash: '3 3' });
      fg.line(breakWrap(L.sample(0, 4 * PI, 800, (o) => [o, wrapPi((n * o) / 2)]), 'y'), { c: 'c1', w: 2.2 });
      fg.handle(Om, hol, { c: 'hl', axis: 'x', bounds: [capSolidAngle(5 * DEG), capSolidAngle(175 * DEG), -PI, PI], label: T('solid angle of the cap', '帽子の立体角'), onDrag: (x) => ctx.set('rho', clamp(Math.round(Math.acos(clamp(1 - x / TAU, -1, 1)) / DEG), 5, 175)) });

      const draw = (fr) => {
        fm.clear('over');
        const j = Math.min(N, Math.round(fr * N));
        if (fr < 1) { fm.line(breakWrap(mp.slice(0, j + 1), 'x'), { c: 'c4', w: 3.6, layer: 'over' }); fm.dot(mp[j][0], mp[j][1], { c: 'c4', r: 6, layer: 'over' }); }
        dial(al[j], fr >= 1);
      };
      draw(1);
      st.anim = L.animator(ah, (dt, t, labEl) => { const fr = Math.min(1, t / 6); draw(fr); labEl.textContent = T(`${Math.round(fr * 100)}% of the loop`, `ループの ${Math.round(fr * 100)}%`); return fr < 1; }, { autoplay: false, once: true, initialT: 99, playLabel: T('Lift the loop', 'ループを持ち上げる') });

      L.legend(leg, [{ c: 'c1', kind: 'fill', label: T(tx`the cap, solid angle \(\Omega\)`, tx`帽子、立体角 \(\Omega\)`) }, { c: 'c2', label: T('the loop on the base', '底空間のループ') }, { c: 'c4', label: T('the horizontal lift', '水平な持ち上げ') }, { c: 'c3', kind: 'dot', label: T('where the lift starts', '持ち上げの出発点') }, { c: 'c1', label: T(tx`\(n\Omega/2\) reduced to \((-\pi,\pi]\)`, tx`\((-\pi,\pi]\) に直した \(n\Omega/2\)`) }]);
      ctx.readout([
        { k: tx`\(\Omega=2\pi(1-\cos\rho)\)`, v: tx`\(${fmt(Om, 4)}=${fmt(Om / PI, 4)}\pi\)` },
        { k: T(tx`\(n\Omega/2\), reduced`, tx`\(n\Omega/2\)（\((-\pi,\pi]\) に直した値）`), v: tx`\(${fmt(want / DEG, 2)}^\circ\)`, tone: 'good' },
        { k: T('holonomy of the integrated lift', '持ち上げを積分したホロノミー'), v: tx`\(${fmt(hol / DEG, 2)}^\circ\)`, tone: 'key' },
        { k: T(tx`Chern number \(c_1=\tfrac1{2\pi}\int_{S^2}F\)`, tx`チャーン数 \(c_1=\tfrac1{2\pi}\int_{S^2}F\)`), v: tx`\(${n}\)`, tone: 'key' },
        { k: T('local section used for the running angle', '途中の角度に使った局所切断'), v: g > 0 ? T('north gauge (smooth away from the south pole)', '北のゲージ（南極以外で滑らか）') : T('south gauge (smooth away from the north pole)', '南のゲージ（北極以外で滑らか）') },
      ], n === 0 ? T('In the trivial bundle the horizontal lift never turns: there is no curvature, and every loop comes home with holonomy zero.', '自明束では水平な持ち上げは決して回りません。曲率がないので、どのループもホロノミー 0 で戻ります。')
        : T(tx`Shrink the loop round the point opposite the centre and \(\Omega\to4\pi\): the holonomy tends to \(2\pi n\), no turn at all, as it must for a loop that shrinks to a point. That forces \(\tfrac1{2\pi}\int F\) to be a whole number${n === 2 ? tx`; with \(n=2\) the turn is \(\Omega\), the rotation a parallel transported tangent vector picks up` : n === 1 ? tx`; for a spin-\(\tfrac12\) state this \(\Omega/2\) is the Berry phase, up to the sign convention` : ''}.`, tx`ループを中心の反対側の点のまわりで縮めると \(\Omega\to4\pi\) となり、ホロノミーは \(2\pi n\)、つまり回転なしに近づきます。1 点に縮むループならそうでなければなりません。このことから \(\tfrac1{2\pi}\int F\) は整数でなければならないのです${n === 2 ? tx`。\(n=2\) では回転は \(\Omega\) で、接ベクトルを平行移動したときの回転と同じです` : n === 1 ? tx`。スピン \(\tfrac12\) の状態では、符号の約束を除いて、この \(\Omega/2\) がベリー位相です` : ''}。`));
    },
  };
})();
