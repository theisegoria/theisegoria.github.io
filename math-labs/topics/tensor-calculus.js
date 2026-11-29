'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  // numbers for TeX: fixed decimals, no exponent, no negative zero
  const fmt = (x, d = 3) => { if (!Number.isFinite(x)) return '\\infty'; const a = Number(x.toFixed(d)); return a === 0 ? '0' : (a < 0 ? '-' : '') + String(Math.abs(a)); };

  /* ---------------- models (no DOM) ----------------
   * 1. A basis e1, e2 of the Euclidean plane. Metric g_ij = e_i . e_j. Contravariant components solve v = v^i e_i;
   *    covariant components are v_i = v . e_i = g_ij v^j. The dual basis e^i = g^ij e_j satisfies e^i . e_j = delta.
   *    A (1,1) tensor A^i_j transforms by T' = P^-1 T P when e'_i = P^j_i e_j, so its trace and determinant are invariant.
   * 2. A 2D metric g(x) given as a function; Christoffel symbols of the second kind by central differences,
   *    Gamma^a_bc = 1/2 g^ad (d_b g_dc + d_c g_db - d_d g_bc). The unit sphere, g = diag(1, sin^2 theta).
   *    Parallel transport round theta = theta0, phi = t: dV^a/dt = -Gamma^a_{b phi} V^b, integrated by RK4 with the
   *    numerical Gamma. Unit frame components a = V^theta, b = sin(theta0) V^phi; the holonomy is the turn of (a, b) plus
   *    the frame's own turn of 2 pi, which should equal 2 pi (1 - cos theta0).
   *    The tangent cone along the loop, unrolled: point s (sin g, 1 - cos g), s = tan theta0, g = (phi - pi) cos theta0;
   *    there e_theta = (sin g, -cos g), e_phi = (cos g, sin g), and a transported vector a e_theta + b e_phi is constant.
   * 3. Polar coordinates on the plane, g = diag(1, r^2). A constant field V = (cos f, sin f) has V^r = cos(theta - f),
   *    V^theta = -sin(theta - f)/r. A constant symmetric tensor T = R(f) diag(L1, L2) R(f)^T has polar mixed components
   *    J^-1 T J with J = [e_r e_theta] = [[cos, -r sin], [sin, r cos]]. */
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
  const basis = (a, b, phiDeg) => [[a, 0], [b * Math.cos(phiDeg * DEG), b * Math.sin(phiDeg * DEG)]];
  const metric = (e1, e2) => [[dot(e1, e1), dot(e1, e2)], [dot(e2, e1), dot(e2, e2)]];
  const inv2 = (m) => { const d = m[0][0] * m[1][1] - m[0][1] * m[1][0]; return [[m[1][1] / d, -m[0][1] / d], [-m[1][0] / d, m[0][0] / d]]; };
  const det2 = (m) => m[0][0] * m[1][1] - m[0][1] * m[1][0];
  const mm2 = (A, B) => [[A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]], [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]]];
  const mv2 = (A, v) => [A[0][0] * v[0] + A[0][1] * v[1], A[1][0] * v[0] + A[1][1] * v[1]];
  // contravariant components: solve v = c1 e1 + c2 e2 (Cramer)
  const contra = (v, e1, e2) => { const d = e1[0] * e2[1] - e1[1] * e2[0]; return [(v[0] * e2[1] - v[1] * e2[0]) / d, (e1[0] * v[1] - e1[1] * v[0]) / d]; };
  const cov = (v, e1, e2) => [dot(v, e1), dot(v, e2)];
  const lower = (g, up) => mv2(g, up);
  const dual = (e1, e2) => { const gi = inv2(metric(e1, e2)); return [[gi[0][0] * e1[0] + gi[0][1] * e2[0], gi[0][0] * e1[1] + gi[0][1] * e2[1]], [gi[1][0] * e1[0] + gi[1][1] * e2[0], gi[1][0] * e1[1] + gi[1][1] * e2[1]]]; };
  // a (1,1) tensor under the change of basis e'_i = P^j_i e_j (P's columns are the new basis in old components)
  const mixedTransform = (Tm, P) => mm2(inv2(P), mm2(Tm, P));
  const trace2 = (m) => m[0][0] + m[1][1];

  // Christoffel symbols of a 2D metric by central differences: G[a][b][c]
  function christoffel(gfun, x, h = 1e-5) {
    const g = gfun(x), gi = inv2(g), dg = [0, 1].map((d) => { const xp = x.slice(), xm = x.slice(); xp[d] += h; xm[d] -= h; const a = gfun(xp), b = gfun(xm); return [[(a[0][0] - b[0][0]) / (2 * h), (a[0][1] - b[0][1]) / (2 * h)], [(a[1][0] - b[1][0]) / (2 * h), (a[1][1] - b[1][1]) / (2 * h)]]; });
    const G = [[[0, 0], [0, 0]], [[0, 0], [0, 0]]];
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) { let s = 0; for (let d = 0; d < 2; d++) s += gi[a][d] * (dg[b][d][c] + dg[c][d][b] - dg[d][b][c]); G[a][b][c] = 0.5 * s; }
    return G;
  }
  const sphereMetric = (x) => [[1, 0], [0, Math.sin(x[0]) ** 2]];
  const polarMetric = (x) => [[1, 0], [0, x[0] * x[0]]];

  // parallel transport round the circle of colatitude th0 (radians), starting at phi = 0 with direction psi from north
  function transportLoop(th0, psi, N = 720, samples = 24) {
    const s0 = Math.sin(th0);
    let V = [-Math.cos(psi), Math.sin(psi) / s0];
    const rhs = (phi, W) => { const G = christoffel(sphereMetric, [th0, phi]); return [-(G[0][0][1] * W[0] + G[0][1][1] * W[1]), -(G[1][0][1] * W[0] + G[1][1][1] * W[1])]; };
    const out = [], h = TAU / N, every = N / samples, frameAng = (W) => Math.atan2(s0 * W[1], W[0]);
    let ang = frameAng(V), ang0 = ang, prev = ang, normDev = 0;
    const g0 = V[0] * V[0] + s0 * s0 * V[1] * V[1];
    for (let i = 0; i <= N; i++) {
      const phi = i * h;
      if (i % every === 0) out.push({ phi, V: V.slice(), a: V[0], b: s0 * V[1], rel: ang - ang0 });
      if (i === N) break;
      const k1 = rhs(phi, V), k2 = rhs(phi + h / 2, [V[0] + (h / 2) * k1[0], V[1] + (h / 2) * k1[1]]), k3 = rhs(phi + h / 2, [V[0] + (h / 2) * k2[0], V[1] + (h / 2) * k2[1]]), k4 = rhs(phi + h, [V[0] + h * k3[0], V[1] + h * k3[1]]);
      V = [V[0] + (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]), V[1] + (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])];
      const a = frameAng(V); let d = a - prev; while (d > PI) d -= TAU; while (d < -PI) d += TAU; ang += d; prev = a;
      normDev = Math.max(normDev, Math.abs(V[0] * V[0] + s0 * s0 * V[1] * V[1] - g0));
    }
    const rel = ang - ang0;
    return { samples: out, rel, holonomy: TAU + rel, normDev, Vend: V };
  }
  // embedding of the unit sphere and its coordinate basis
  const spherePt = (th, ph) => [Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph), Math.cos(th)];
  const eTh = (th, ph) => [Math.cos(th) * Math.cos(ph), Math.cos(th) * Math.sin(ph), -Math.sin(th)];
  const ePh = (th, ph) => [-Math.sin(th) * Math.sin(ph), Math.sin(th) * Math.cos(ph), 0];
  const vec3 = (th, ph, W) => { const a = eTh(th, ph), b = ePh(th, ph); return [W[0] * a[0] + W[1] * b[0], W[0] * a[1] + W[1] * b[1], W[0] * a[2] + W[1] * b[2]]; };
  // rotation angle from u to w about the normal n, in [0, 2 pi)
  const angleAbout = (u, w, n) => { const c = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; let a = Math.atan2(c[0] * n[0] + c[1] * n[1] + c[2] * n[2], u[0] * w[0] + u[1] * w[1] + u[2] * w[2]); if (a < 0) a += TAU; return a; };
  // the unrolled tangent cone
  function devPoint(th0, phi) {
    const c = Math.cos(th0), g = (phi - PI) * c;
    if (Math.abs(c) < 1e-9) return { p: [Math.sin(th0) * (phi - PI), 0], eth: [0, -1], eph: [1, 0] };
    const s = Math.tan(th0);
    return { p: [s * Math.sin(g), s * (1 - Math.cos(g))], eth: [Math.sin(g), -Math.cos(g)], eph: [Math.cos(g), Math.sin(g)] };
  }
  // polar coordinates
  const polarV = (r, th, f) => [Math.cos(th - f), -Math.sin(th - f) / r];
  const cartTensor = (f, l1 = 2, l2 = 0.5) => { const c = Math.cos(f), s = Math.sin(f); return [[l1 * c * c + l2 * s * s, (l1 - l2) * c * s], [(l1 - l2) * c * s, l1 * s * s + l2 * c * c]]; };
  const polarJ = (r, th) => [[Math.cos(th), -r * Math.sin(th)], [Math.sin(th), r * Math.cos(th)]];
  const polarT = (r, th, f) => mixedTransform(cartTensor(f), polarJ(r, th));
  // covariant derivative of the polar field along theta, with numerical derivatives and numerical Gamma
  function nablaTheta(r, th, f, h = 1e-5) {
    const Vp = polarV(r, th + h, f), Vm = polarV(r, th - h, f), V = polarV(r, th, f), G = christoffel(polarMetric, [r, th]);
    const dV = [(Vp[0] - Vm[0]) / (2 * h), (Vp[1] - Vm[1]) / (2 * h)];
    return { dV, corr: [G[0][1][0] * V[0] + G[0][1][1] * V[1], G[1][1][0] * V[0] + G[1][1][1] * V[1]], nab: [dV[0] + G[0][1][0] * V[0] + G[0][1][1] * V[1], dV[1] + G[1][1][0] * V[0] + G[1][1][1] * V[1]], G };
  }
  function nablaR(r, th, f, h = 1e-5) {
    const Vp = polarV(r + h, th, f), Vm = polarV(r - h, th, f), V = polarV(r, th, f), G = christoffel(polarMetric, [r, th]);
    return [(Vp[0] - Vm[0]) / (2 * h) + G[0][0][0] * V[0] + G[0][0][1] * V[1], (Vp[1] - Vm[1]) / (2 * h) + G[1][0][0] * V[0] + G[1][0][1] * V[1]];
  }

  const M = { dot, basis, metric, inv2, det2, mm2, mv2, contra, cov, lower, dual, mixedTransform, trace2, christoffel, sphereMetric, polarMetric, transportLoop, spherePt, eTh, ePh, vec3, angleAbout, devPoint, polarV, cartTensor, polarJ, polarT, nablaTheta, nablaR };
  (window.LabModels = window.LabModels || {})['tensor-calculus'] = M;

  /* clip the line p + t d to the box [-B, B]^2; returns a segment or null */
  function clipLine(p, d, B) {
    let t0 = -1e9, t1 = 1e9;
    for (let k = 0; k < 2; k++) {
      if (Math.abs(d[k]) < 1e-12) { if (Math.abs(p[k]) > B) return null; continue; }
      let a = (-B - p[k]) / d[k], b = (B - p[k]) / d[k]; if (a > b) [a, b] = [b, a];
      t0 = Math.max(t0, a); t1 = Math.min(t1, b);
    }
    return t0 < t1 ? [[p[0] + t0 * d[0], p[1] + t0 * d[1]], [p[0] + t1 * d[0], p[1] + t1 * d[1]]] : null;
  }
  // clip the segment a-b to the box [-B, B]^2; returns [a', b', bInside] or null
  function clipSeg(a, b, B) {
    const d = [b[0] - a[0], b[1] - a[1]]; let t0 = 0, t1 = 1;
    for (let k = 0; k < 2; k++) {
      if (Math.abs(d[k]) < 1e-12) { if (Math.abs(a[k]) > B) return null; continue; }
      let u = (-B - a[k]) / d[k], w = (B - a[k]) / d[k]; if (u > w) [u, w] = [w, u];
      t0 = Math.max(t0, u); t1 = Math.min(t1, w);
    }
    return t0 < t1 ? [[a[0] + t0 * d[0], a[1] + t0 * d[1]], [a[0] + t1 * d[0], a[1] + t1 * d[1]], t1 > 1 - 1e-9] : null;
  }
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sc = (a, k) => [a[0] * k, a[1] * k], nrm = (a) => Math.hypot(a[0], a[1]);
  const pm = (m, d = 3) => tx`\begin{pmatrix}${fmt(m[0][0], d)}&${fmt(m[0][1], d)}\\${fmt(m[1][0], d)}&${fmt(m[1][1], d)}\end{pmatrix}`;
  const pv = (v, d = 3) => tx`(${fmt(v[0], d)},\ ${fmt(v[1], d)})`;

  /* ================= 1. covariant and contravariant components ================= */
  const B1 = 3;
  D['covariant-contravariant'] = {
    render(ctx, v) {
      const [e1, e2] = basis(v.a, v.b, v.phi), V = [v.vx, v.vy];
      const g = metric(e1, e2), gi = inv2(g), up = contra(V, e1, e2), dn = cov(V, e1, e2), low = lower(g, up), [d1, d2] = dual(e1, e2);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Contravariant: \(\mathbf v=v^1\mathbf e_1+v^2\mathbf e_2\). The grey grid is the coordinate grid of the basis; slide along \(\mathbf e_1\), then along \(\mathbf e_2\). Drag the tips of \(\mathbf e_1\), \(\mathbf e_2\) and \(\mathbf v\).`, tx`反変成分：\(\mathbf v=v^1\mathbf e_1+v^2\mathbf e_2\)。灰色の格子はこの基底の座標格子で、\(\mathbf e_1\) に沿って進み、次に \(\mathbf e_2\) に沿って進みます。\(\mathbf e_1\)、\(\mathbf e_2\)、\(\mathbf v\) の先端をドラッグできます。`));
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Covariant: \(v_i=\mathbf v\cdot\mathbf e_i\), the perpendicular projection times \(|\mathbf e_i|\). The dual basis \(\mathbf e^1\perp\mathbf e_2\), \(\mathbf e^2\perp\mathbf e_1\) (teal) rebuilds \(\mathbf v=v_1\mathbf e^1+v_2\mathbf e^2\).`, tx`共変成分：\(v_i=\mathbf v\cdot\mathbf e_i\)、垂直な射影に \(|\mathbf e_i|\) を掛けたものです。双対基底 \(\mathbf e^1\perp\mathbf e_2\)、\(\mathbf e^2\perp\mathbf e_1\)（青緑）で \(\mathbf v=v_1\mathbf e^1+v_2\mathbf e^2\) と組み立て直せます。`));
      const opts = { x: [-B1, B1], y: [-B1, B1], equal: true, axes: false, grid: false, maxH: 470 };
      const f = L.fig(c1, opts);
      // coordinate grid of the basis
      for (let k = -8; k <= 8; k++) {
        const s1 = clipLine(sc(e1, k), e2, B1); if (s1) f.seg(s1[0], s1[1], { c: 'muted', w: k === 0 ? 1.2 : 0.7, op: k === 0 ? 0.7 : 0.35 });
        const s2 = clipLine(sc(e2, k), e1, B1); if (s2) f.seg(s2[0], s2[1], { c: 'muted', w: k === 0 ? 1.2 : 0.7, op: k === 0 ? 0.7 : 0.35 });
      }
      const p1 = sc(e1, up[0]);
      const carrow = (fg, a, b, o) => { const cs = clipSeg(a, b, B1 - 0.02); if (!cs) return; if (cs[2]) fg.arrow(cs[0], cs[1], o); else fg.seg(cs[0], cs[1], o); };
      carrow(f, [0, 0], p1, { c: 'c1', w: 2, dash: '5 4' });
      carrow(f, p1, V, { c: 'c4', w: 2, dash: '5 4' });
      f.arrow([0, 0], e1, { c: 'c1', w: 3 }); f.arrow([0, 0], e2, { c: 'c4', w: 3 });
      f.arrow([0, 0], V, { c: 'hl', w: 3.2 });
      const lab = (p, s, c, dx = 6, dy = -6) => f.text(p[0], p[1], s, { c, anchor: 'start', dx, dy });
      lab(sc(e1, 0.3), tx`\(\mathbf e_1\)`, 'c1', -4, -8); lab(sc(e2, 0.6), tx`\(\mathbf e_2\)`, 'c4', -24, -4);
      lab(V, tx`\(\mathbf v\)`, 'hl', 8, -8);
      const mid1 = sc(p1, 0.5), mid2 = add(p1, sc(e2, 0.5 * up[1])), inB = (q) => Math.abs(q[0]) < B1 - 0.4 && Math.abs(q[1]) < B1 - 0.3;
      if (Math.abs(up[0]) * nrm(e1) > 0.5 && inB(mid1)) lab(mid1, tx`\(v^1\mathbf e_1\)`, 'c1', 4, 20);
      if (Math.abs(up[1]) * nrm(e2) > 0.5 && inB(mid2)) lab(mid2, tx`\(v^2\mathbf e_2\)`, 'c4', 8, 4);
      f.handle(e1[0], 0, { c: 'c1', axis: 'x', bounds: [0.5, 2.5, -1, 1], label: T('tip of e1', 'e1 の先端'), onDrag: (x) => ctx.set('a', Math.round(x / 0.05) * 0.05) });
      f.handle(e2[0], e2[1], { c: 'c4', bounds: [-B1, B1, 0.2, B1], label: T('tip of e2', 'e2 の先端'), onDrag: (x, y) => { const L2 = clamp(Math.hypot(x, y), 0.5, 2.5), ph = clamp(Math.atan2(y, x) / DEG, 25, 155); ctx.set('b', Math.round(L2 / 0.05) * 0.05, true); ctx.set('phi', Math.round(ph)); } });
      f.handle(V[0], V[1], { c: 'hl', bounds: [-2.5, 2.5, -2.5, 2.5], snap: 0.05, label: T('tip of v', 'v の先端'), onDrag: (x, y) => { ctx.set('vx', x, true); ctx.set('vy', y); } });

      const h = L.fig(c2, opts);
      for (const e of [e1, e2]) { const s = clipLine([0, 0], e, B1); if (s) h.seg(s[0], s[1], { c: 'muted', w: 0.9, op: 0.55 }); }
      // perpendicular feet
      const feet = [e1, e2].map((e, i) => { const u = sc(e, 1 / nrm(e)); return sc(u, dot(V, u)); });
      feet.forEach((ft, i) => {
        h.seg(V, ft, { c: 'c2', w: 1.2, dash: '3 3' });
        h.seg([0, 0], ft, { c: 'c2', w: 4.2, op: 0.75 });
        // right-angle mark
        const e = i ? e2 : e1, u = sc(e, 1 / nrm(e)), w = [V[0] - ft[0], V[1] - ft[1]], wn = nrm(w);
        if (wn > 0.2) { const q = sc(w, 0.14 / wn), k = sc(u, dot(V, u) >= 0 ? -0.14 : 0.14); h.line([add(ft, k), add(add(ft, k), q), add(ft, q)], { c: 'c2', w: 1 }); }
      });
      // dual basis, shortened if it would leave the frame
      const drawDual = (dv, c, name) => { const n = nrm(dv), k = n > 2.8 ? 2.8 / n : 1; h.arrow([0, 0], sc(dv, k), { c, w: 2.6, dash: k < 1 ? '6 3' : undefined }); h.text(dv[0] * k, dv[1] * k, name + (k < 1 ? T(' (shortened)', '（短縮）') : ''), { c, anchor: 'start', dx: 6, dy: 14 }); };
      drawDual(d1, 'c3', tx`\(\mathbf e^1\)`); drawDual(d2, 'c3', tx`\(\mathbf e^2\)`);
      const q1 = sc(d1, dn[0]); for (const [a, b] of [[[0, 0], q1], [q1, V]]) { const cs = clipSeg(a, b, B1); if (cs) h.seg(cs[0], cs[1], { c: 'c3', w: 1.2, dash: '2 4', op: 0.8 }); }
      h.arrow([0, 0], e1, { c: 'c1', w: 2, op: 0.55 }); h.arrow([0, 0], e2, { c: 'c4', w: 2, op: 0.55 });
      h.arrow([0, 0], V, { c: 'hl', w: 3.2 });
      h.text(V[0], V[1], tx`\(\mathbf v\)`, { c: 'hl', anchor: 'start', dx: 8, dy: -8 });
      feet.forEach((ft, i) => { if (nrm(ft) > 0.45) h.text(ft[0] * 0.5, ft[1] * 0.5, i ? tx`\(v_2/|\mathbf e_2|\)` : tx`\(v_1/|\mathbf e_1|\)`, { c: 'c2', anchor: 'start', dx: i ? -70 : 4, dy: i ? 0 : 18, small: true }); });

      L.legend(ctx.host, [{ c: 'c1', label: tx`\(\mathbf e_1\), \(v^1\mathbf e_1\)` }, { c: 'c4', label: tx`\(\mathbf e_2\), \(v^2\mathbf e_2\)` }, { c: 'hl', label: T(tx`the vector \(\mathbf v\)`, tx`ベクトル \(\mathbf v\)`) }, { c: 'c2', label: T('perpendicular projections', '垂直な射影') }, { c: 'c3', label: T(tx`dual basis \(\mathbf e^i\)`, tx`双対基底 \(\mathbf e^i\)`) }]);
      const ok = Math.abs(low[0] - dn[0]) + Math.abs(low[1] - dn[1]) < 1e-9;
      ctx.readout([
        { k: T(tx`metric \(g_{ij}=\mathbf e_i\cdot\mathbf e_j\)`, tx`計量 \(g_{ij}=\mathbf e_i\cdot\mathbf e_j\)`), v: tx`\(${pm(g)}\)` },
        { k: T(tx`inverse \(g^{ij}\)`, tx`逆行列 \(g^{ij}\)`), v: tx`\(${pm(gi)}\)` },
        { k: T(tx`contravariant \(v^i\)`, tx`反変成分 \(v^i\)`), v: tx`\(${pv(up)}\)`, tone: 'key' },
        { k: T(tx`covariant \(v_i=\mathbf v\cdot\mathbf e_i\)`, tx`共変成分 \(v_i=\mathbf v\cdot\mathbf e_i\)`), v: tx`\(${pv(dn)}\)`, tone: 'key' },
        { k: T(tx`lowered \(g_{ij}v^j\)`, tx`添字を下げた \(g_{ij}v^j\)`), v: tx`\(${pv(low)}\)`, tone: ok ? 'good' : 'warn' },
        { k: tx`\(v_iv^i\ \text{and}\ |\mathbf v|^2\)`, v: tx`\(${fmt(dn[0] * up[0] + dn[1] * up[1])}\ \text{and}\ ${fmt(dot(V, V))}\)` },
        { k: T(tx`checks \(\mathbf e^1\cdot\mathbf e_1,\ \mathbf e^1\cdot\mathbf e_2\)`, tx`確認 \(\mathbf e^1\cdot\mathbf e_1,\ \mathbf e^1\cdot\mathbf e_2\)`), v: tx`\(${fmt(dot(d1, e1))},\ ${fmt(dot(d1, e2))}\)` },
      ], Math.abs(v.phi - 90) < 0.5 && Math.abs(v.a - 1) < 1e-9 && Math.abs(v.b - 1) < 1e-9
        ? T('With an orthonormal basis the metric is the identity and the two kinds of components coincide.', '正規直交基底では計量は単位行列になり、二種類の成分は一致します。')
        : T(tx`The two lists differ, but the metric turns one into the other, and the pairing \(v_iv^i\) is the squared length in every basis.`, tx`二つの並びは異なりますが、計量が一方を他方に変え、組 \(v_iv^i\) はどの基底でも長さの 2 乗です。`));
    },
  };

  /* ================= 2. parallel transport on a sphere (3D) ================= */
  const NS = 24, NST = 12, PHI_H = 285 * DEG, WMAX = 1.25;
  // the default view: from 32 degrees west of the starting meridian and 28 degrees above the equator (below it for a southern
  // loop); for a small loop the camera climbs toward the pole and moves in, so the loop still fills the picture
  const viewFor = (th0) => {
    const hemi = Math.cos(th0) >= -0.17 ? 1 : -1, t = (hemi > 0 ? th0 : PI - th0) / DEG, k = clamp((50 - t) / 40, 0, 1);
    const el = (28 + 28 * k) * DEG, d = 5.3 - 1.9 * k, tz = 0.2 + 0.42 * k, az = -32 * DEG;
    return { hemi, pos: [d * Math.cos(el) * Math.cos(az), d * Math.cos(el) * Math.sin(az), hemi * (tz + d * Math.sin(el))], tgt: [0, 0, hemi * tz] };
  };
  D['parallel-transport-sphere'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      st.anim?.stop();
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2); st.ah = L.h('div', '', st.c2);
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const th0 = v.th0 * DEG, psi = v.psi * DEG, R = transportLoop(th0, psi), ARR = Math.min(0.34, 0.7 * Math.sin(th0)), few = Math.sin(th0) < 0.5, Om = TAU * (1 - Math.cos(th0));
      const G = christoffel(sphereMetric, [th0, 0]);
      const V0 = vec3(th0, 0, R.samples[0].V), V1 = vec3(th0, 0, R.Vend), meas0 = angleAbout(V0, V1, spherePt(th0, 0)), meas = meas0 > TAU - 1e-6 ? 0 : meas0;   // a whole turn is no turn
      st.cur = { th0, psi, R, Om, meas };
      L.setText(st.cap1, T(tx`A vector (blue) carried round the circle of colatitude \(\theta_0=${fmt(v.th0, 0)}^\circ\) by the transport equation, drawn every \(30^\circ\) of longitude. It starts as the teal arrow and returns as the violet one, turned through \(\alpha\), the solid angle of the tinted cap. Each arrow lies in the tangent plane at its point (${few ? 'the one at the start is shown as a disc' : 'three are shown as discs'}); the grey tick beside it points north. The violet surface is the tangent cone, which touches the sphere along the loop${Math.abs(Math.tan(th0)) <= WMAX ? ' and has its apex on the axis' : Math.abs(Math.cos(th0)) < 0.02 ? ' (here a cylinder)' : ' (cut short here; its apex is far along the axis)'}; the dashed line is the cut used on the right. Drag the gold point to move the loop; drag elsewhere to rotate.`, tx`輸送方程式によって余緯度 \(\theta_0=${fmt(v.th0, 0)}^\circ\) の円に沿って運ばれるベクトル（青）を、経度 \(30^\circ\) ごとに描いています。青緑の矢印から出発し、紫の矢印として戻り、色をつけた帽子の立体角 \(\alpha\) だけ回っています。どの矢印もその点の接平面の上にあり（${few ? '出発点の接平面を円板で示します' : '三か所を円板で示します'}）、横の灰色の短い線は北を指します。紫の面はループに沿って球面に接する接円錐${Math.abs(Math.tan(th0)) <= WMAX ? 'で、頂点は軸の上にあります' : Math.abs(Math.cos(th0)) < 0.02 ? '（ここでは円柱）です' : 'です（ここでは途中で切ってあり、頂点は軸のずっと先にあります）'}。破線は右の図で使う切り口です。金色の点をドラッグするとループが動き、それ以外の場所をドラッグすると回転します。`));
      L.setText(st.cap2, T(tx`The tangent cone cut along the starting meridian and unrolled flat. On the flat paper the transported vector never changes direction; the loop is the orange arc and grey arrows mark north. Gluing the cut edges back closes a gap of \(2\pi(1-|\cos\theta_0|)\).`, tx`接円錐を出発点の経線に沿って切り開き、平らに広げたものです。平らな紙の上では、運ばれるベクトルの向きは変わりません。ループはオレンジの弧で、灰色の矢印は北を指します。切り口を貼り合わせると、\(2\pi(1-|\cos\theta_0|)\) のすき間が閉じます。`));
      L.setText(st.cap3, T(tx`Rotation after one loop against \(\theta_0\): the curve is \(2\pi(1-\cos\theta_0)\), the dot is the integrated transport. Drag the dot.`, tx`一周後の回転と \(\theta_0\) の関係です。曲線は \(2\pi(1-\cos\theta_0)\)、点は輸送方程式を積分した値です。点をドラッグしてください。`));

      // unrolled cone
      st.g2.replaceChildren(); st.ah.replaceChildren();
      const arc = L.sample(0, TAU, 240, (ph) => devPoint(th0, ph).p);
      const s = Math.tan(th0), apexIn = Math.abs(Math.cos(th0)) > 1e-6 && Math.abs(s) < 3.2, apex = apexIn ? [0, s] : null;
      let xs = arc.map((p) => p[0]), ys = arc.map((p) => p[1]); if (apex) { xs.push(0); ys.push(apex[1]); }
      const span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), 0.4), padd = 0.22 * span;
      const cx = 0.5 * (Math.max(...xs) + Math.min(...xs)), cy = 0.5 * (Math.max(...ys) + Math.min(...ys)), half = 0.5 * span + padd;
      const fd = L.fig(st.g2, { x: [cx - half * 1.25, cx + half * 1.25], y: [cy - half * 0.8, cy + half * 0.8], equal: true, axes: false, grid: false, maxH: 300 });
      const ell = 0.16 * span;
      const toward = (ph, w) => { const d = devPoint(th0, ph); const north = [-d.eth[0], -d.eth[1]]; return add(d.p, sc(north, w)); };
      if (apex) fd.poly([apex, ...arc], { c: 'c4', fill: true, fo: 0.12, w: 0 });
      else { const wv = Math.sign(Math.cos(th0) || 1) * 0.35 * span; fd.poly([...arc, ...arc.slice().reverse().map((p, i) => toward(TAU * (1 - i / 240), wv))], { c: 'c4', fill: true, fo: 0.12, w: 0 }); }
      const cutEnd = (ph) => apex ? apex : toward(ph, Math.sign(Math.cos(th0) || 1) * 0.35 * span);
      fd.seg(devPoint(th0, 0).p, cutEnd(0), { c: 'c4', w: 1.4, dash: '5 3' }); fd.seg(devPoint(th0, TAU).p, cutEnd(TAU), { c: 'c4', w: 1.4, dash: '5 3' });
      fd.line(arc, { c: 'c2', w: 2.6 });
      for (const ph of [0, TAU]) { const d = devPoint(th0, ph); fd.arrow(d.p, add(d.p, sc(d.eth, -ell)), { c: 'muted', w: 1.6 }); }
      { const pa = devPoint(th0, 0).p, pb = devPoint(th0, TAU).p, up0 = Math.cos(th0) >= 0 ? -10 : 22;
        if (Math.hypot(pb[0] - pa[0], pb[1] - pa[1]) > 0.35 * span) { fd.text(pa[0], pa[1], T('start', '出発'), { anchor: 'end', dx: -10, dy: up0, small: true, layer: 'main' }); fd.text(pb[0], pb[1], T('end', '到着'), { anchor: 'start', dx: 10, dy: up0, small: true, layer: 'main' }); }
        else fd.text(0.5 * (pa[0] + pb[0]), 0.5 * (pa[1] + pb[1]), T('start and end', '出発と到着'), { anchor: 'middle', dy: Math.cos(th0) >= 0 ? -14 : 26, small: true, layer: 'main' }); }
      // the constant transported vector, in the plane
      const W = (k) => { const smp = R.samples[k], d = devPoint(th0, smp.phi); return add(sc(d.eth, smp.a), sc(d.eph, smp.b)); };
      // holonomy graph
      st.g3.replaceChildren();
      const hg = L.fig(st.g3, { x: [0, 180], y: [0, 760], aspect: 0.5, maxH: 220, xlabel: T(tx`colatitude \(\theta_0\) (°)`, tx`余緯度 \(\theta_0\)（°）`), ylabel: T('rotation (°)', '回転（°）'), ticksX: [0, 30, 60, 90, 120, 150, 180].map((a) => [a, String(a)]), ticksY: [0, 180, 360, 540, 720].map((a) => [a, String(a)]) });
      hg.hline(360, { c: 'muted', dash: '3 3' });
      hg.line(L.sample(0, 180, 240, (a) => [a, 360 * (1 - Math.cos(a * DEG))]), { c: 'c1', w: 2.2 });
      hg.handle(v.th0, R.holonomy / DEG, { c: 'hl', axis: 'x', bounds: [10, 170, 0, 760], label: T('colatitude', '余緯度'), onDrag: (x) => ctx.set('th0', Math.round(x)) });

      const drawFrac = (fr) => {
        fd.clear('over');
        const kmax = Math.floor(fr * NS + 1e-9);
        for (let k = 0; k <= kmax && k <= NS; k++) { const d = devPoint(th0, R.samples[k].phi).p, w = W(k); fd.arrow(d, add(d, sc(w, ell)), { c: k === 0 ? 'c3' : k === NS ? 'c4' : 'c1', w: k === 0 || k === NS ? 2.8 : 1.8, layer: 'over' }); }
        if (fr >= 1) { const d = apex || devPoint(th0, TAU).p; fd.text(d[0], d[1], tx`\(\alpha=${fmt(st.cur.meas / DEG, 1)}^\circ\)`, { c: 'c4', anchor: 'middle', dy: apex && Math.cos(th0) > 0 ? -12 : 22, layer: 'over' }); }
        if (st.S && st.arrows) {
          st.arrows.forEach((a, j) => { a.visible = j * (NS / NST) <= kmax; });
          st.fin.visible = fr >= 1; st.arc.visible = st.sector.visible = st.arcTip.visible = fr >= 1 && st.cur.meas > 0.02; st.lbl.al.show(fr >= 1);
          const ph = fr * TAU, W3 = interpV(ph); st.mov.set(spherePt(th0, ph).map((q) => q * 1.004), W3.map((q) => q * ARR * 1.05)); st.mov.visible = fr < 1;
          st.S.invalidate();
        }
      };
      const interpV = (ph) => { const k = Math.min(NS - 1, Math.floor((ph / TAU) * NS)), t = (ph / TAU) * NS - k, A = R.samples[k], B = R.samples[k + 1]; const a = A.a + t * (B.a - A.a), b = A.b + t * (B.b - A.b), n = Math.hypot(a, b) || 1; const e1 = eTh(th0, ph), e2 = ePh(th0, ph), s0 = Math.sin(th0); return [0, 1, 2].map((i) => (a / n) * e1[i] + (b / n) * e2[i] / s0); };
      st.drawFrac = drawFrac;
      st.anim = L.animator(st.ah, (dt, t, labEl) => { const fr = Math.min(1, t / 6); st.fr = fr; drawFrac(fr); labEl.textContent = T(`longitude ${Math.round(fr * 360)}°`, `経度 ${Math.round(fr * 360)}°`); return fr < 1; }, { autoplay: false, once: true, initialT: 99, playLabel: T('Carry it round', '一周させる') });

      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c3', label: T('starting vector', '出発時のベクトル') }, { c: 'c1', label: T('parallel transported', '平行移動したベクトル') }, { c: 'c4', label: T('after one loop', '一周後') }, { c: 'c2', label: T('the loop', 'ループ') }, { c: 'c3', kind: 'fill', label: T(tx`the cap, solid angle \(\Omega\)`, tx`帽子、立体角 \(\Omega\)`) }, { c: 'c4', kind: 'fill', label: T('tangent cone', '接円錐') }, { c: 'muted', label: T('local north', 'その点での北') }]);
      ctx.readout([
        { k: T(tx`\(\Gamma^\theta_{\varphi\varphi}\) from the metric`, tx`計量から求めた \(\Gamma^\theta_{\varphi\varphi}\)`), v: tx`\(${fmt(G[0][1][1], 4)}\ \ (-\sin\theta_0\cos\theta_0=${fmt(-Math.sin(th0) * Math.cos(th0), 4)})\)` },
        { k: T(tx`\(\Gamma^\varphi_{\theta\varphi}\) from the metric`, tx`計量から求めた \(\Gamma^\varphi_{\theta\varphi}\)`), v: tx`\(${fmt(G[1][0][1], 4)}\ \ (\cot\theta_0=${fmt(1 / Math.tan(th0), 4)})\)` },
        { k: T(tx`integrated rotation, frame turn included`, tx`積分した回転（枠の一回転を含む）`), v: tx`\(${fmt(R.holonomy / DEG, 2)}^\circ\)`, tone: 'key' },
        { k: tx`\(\Omega=2\pi(1-\cos\theta_0)\)`, v: tx`\(${fmt(Om / DEG, 2)}^\circ\)`, tone: 'good' },
        { k: T(tx`angle from start to end vector, \(\alpha\)`, tx`出発と到着のベクトルのなす角 \(\alpha\)`), v: tx`\(${fmt(meas / DEG, 2)}^\circ\)` },
        { k: T(tx`largest change of \(g_{ab}V^aV^b\)`, tx`\(g_{ab}V^aV^b\) の最大の変化`), v: tx`\(${R.normDev < 1e-12 ? '<10^{-12}' : R.normDev.toExponential(1).replace(/e(-?\d+)/, '\\times10^{$1}')}\)` },
      ], Math.abs(v.th0 - 90) < 0.5
        ? T('The equator is a geodesic: the vector keeps its angle to the loop and comes back unchanged, a turn of exactly 360°.', '赤道は測地線です。ベクトルはループとの角を保ち、変わらずに戻ります。回転はちょうど 360° です。')
        : v.th0 > 90 ? T(tx`South of the equator the cap is more than a hemisphere, so the visible turn is \(\Omega-360^\circ\). The start direction does not matter: every vector turns by the same angle.`, tx`赤道より南では帽子が半球より大きいので、見かけの回転は \(\Omega-360^\circ\) です。出発時の向きは関係なく、どのベクトルも同じ角度だけ回ります。`)
          : T(tx`The start direction does not matter: every vector turns by the same angle, because transport is linear and preserves angles. The rotation is the curvature enclosed, \(\iint K\,dA\).`, tx`出発時の向きは関係ありません。輸送は線形で角を保つので、どのベクトルも同じ角度だけ回ります。回転は囲まれた曲率 \(\iint K\,dA\) です。`));

      const view0 = viewFor(th0);
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.95, maxH: 560, camera: view0.pos, target: view0.tgt, fov: 34,
        label: T('3D sphere with a vector parallel transported round a circle of latitude. Drag to rotate, drag the gold point to move the loop.', '緯度の円に沿ってベクトルを平行移動する 3D の球面。ドラッグで回転、金色の点をドラッグするとループが動きます。'),
        init(S) {
          st.flat = false; st.S = S; st.hemi = view0.hemi; st.viewT = th0; st.userCam = false;
          // the view follows the loop until the reader turns the figure; Reset view hands it back
          S.controls.addEventListener('start', () => { st.userCam = true; });
          S.canvas.addEventListener('keydown', (e) => { if (/^Arrow/.test(e.key)) st.userCam = true; });
          const settle = () => setTimeout(() => { if (!st.userCam && st.viewT !== st.cur.th0) { const w = viewFor(st.cur.th0); S.look(w.pos, w.tgt, true); st.viewT = st.cur.th0; } }, 0);
          S.canvas.addEventListener('pointerup', settle); S.canvas.addEventListener('pointercancel', settle);
          S.wrap.querySelector('.lab3d-reset')?.addEventListener('click', () => { st.userCam = false; const w = viewFor(st.cur.th0); S.look(w.pos, w.tgt, true); });
          const THREE = S.THREE, quiet = (m) => { m.castShadow = false; m.userData.noOcclude = true; m.raycast = () => {}; return m; };
          const lift = (p, k) => p.map((q) => q * k);
          S.surface((u, w) => spherePt(u, w), { u: [0, PI], v: [0, TAU], nu: 96, nv: 192, c: '#c9ccd1', rough: 0.55 });
          // graticule every 30 degrees, the equator a little stronger; the polar axis
          const grat = [], eq = [];
          for (let k = 1; k < 6; k++) { const t = k * 30 * DEG; for (let i = 0; i < 144; i++) (k === 3 ? eq : grat).push([lift(spherePt(t, (i / 144) * TAU), 1.004), lift(spherePt(t, ((i + 1) / 144) * TAU), 1.004)]); }
          for (let m = 0; m < 12; m++) { const w = m * 30 * DEG; for (let i = 0; i < 72; i++) grat.push([lift(spherePt((i / 72) * PI, w), 1.004), lift(spherePt(((i + 1) / 72) * PI, w), 1.004)]); }
          S.lines(grat, { c: 'ink', opacity: S.dark ? 0.26 : 0.3, w: 1 }); S.lines(eq, { c: 'ink', opacity: S.dark ? 0.45 : 0.5, w: 1.3 });
          st.axis = S.lines([], { c: 'muted', opacity: 0.85, w: 1.3 }); st.axis.material.polygonOffset = false;
          S.sphere([0, 0, 1], 0.02, { c: 'muted' }).castShadow = false; S.sphere([0, 0, -1], 0.02, { c: 'muted' }).castShadow = false;
          // the cap inside the loop: an opaque tinted shell just above the sphere
          st.cap = S.surface(() => [0, 0, 0], { u: [0, 1], v: [0, TAU], nu: 48, nv: 192, c: S.dark ? S.colour('c3').clone().lerp(new THREE.Color('#16211f'), 0.6) : S.colour('c3').clone().offsetHSL(0, 0, 0.1).lerp(new THREE.Color('#dde1e4'), 0.28), rough: 0.9, coat: 0 }); st.cap.castShadow = false;
          // the tangent cone: surface, rims, a generator at each station, the cut generator dashed, the apex
          st.cone = quiet(S.surface(() => [0, 0, 0], { u: [0, 1], v: [0, TAU], nu: 24, nv: 192, c: 'c4', opacity: S.dark ? 0.14 : 0.12, rough: 0.25, coat: 0.5 }));
          st.rims = S.lines([], { c: 'c4', opacity: 0.85, w: 1.4 }); st.gens = S.lines([], { c: 'c4', opacity: 0.55, w: 1.1 }); st.cut = S.lines([], { c: 'c4', opacity: 1, w: 1.8 });
          for (const l of [st.rims, st.gens, st.cut]) l.material.polygonOffset = false;
          st.apex = S.sphere([0, 0, 0], 0.026, { c: 'c4' }); st.apex.castShadow = false;
          // tangent planes at four stations, and the local north at every station
          const glass = new THREE.MeshBasicMaterial({ color: S.dark ? 0xe9edf5 : 0xffffff, transparent: true, opacity: S.dark ? 0.12 : 0.2, depthWrite: false, side: THREE.DoubleSide });
          st.discs = [0, 1, 2].map(() => { const m = quiet(new THREE.Mesh(new THREE.CircleGeometry(1, 64), glass)); S.add(m); return m; });
          st.discRims = S.lines([], { c: 'ink', opacity: 0.45, w: 1.1 }); st.discRims.material.polygonOffset = false;
          st.north = S.lines([], { c: 'muted', opacity: 1, w: 2.2 }); st.north.material.polygonOffset = false;
          st.loop = S.tube([[1, 0, 0], [0, 1, 0]], { r: 0.013, c: 'c2', closed: true });
          st.sense = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.1, 20), S.mat('c2', { rough: 0.32, coat: 0.6 })); st.sense.castShadow = false; S.add(st.sense);
          // colatitude: an arc down the handle's meridian from the north pole
          st.thArc = S.lines([], { c: 'hl', opacity: 1, w: 2.4 });
          st.arrows = Array.from({ length: NST }, (_, j) => S.arrow([0, 0, 0], [0, 0, 0.1], { c: j === 0 ? 'c3' : 'c1', r: j === 0 ? 0.015 : 0.009 }));
          st.fin = S.arrow([0, 0, 0], [0, 0, 0.1], { c: 'c4', r: 0.015 });
          st.mov = S.arrow([0, 0, 0], [0, 0, 0.1], { c: 'hl', r: 0.015 });
          // the angle alpha at the starting point: a sector in the tangent plane, its rim, an arrowhead for the sense
          st.sector = quiet(new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: S.colour('c4'), transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide }))); S.add(st.sector);
          st.arc = S.lines([], { c: 'c4', opacity: 1, w: 2.2 }); st.arc.material.polygonOffset = false;
          st.arcTip = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.055, 16), S.mat('c4', { rough: 0.32 })); st.arcTip.castShadow = false; S.add(st.arcTip);
          st.lbl = { n: S.label('N', [0, 0, 1.07], { small: true, occlude: true, align: 'end', dx: -7, dy: 2 }), s: S.label('S', [0, 0, -1.07], { small: true, occlude: true, align: 'end', dx: -7, dy: 12 }),
            th: S.label(tx`\(\theta_0\)`, [1, 0, 0], { math: true, c: 'hl', occlude: true, align: 'end', dx: -9, dy: 4 }),
            al: S.label(tx`\(\alpha\)`, [1, 0, 0], { c: 'c4', align: 'middle', dx: 0, dy: 8 }) };
          st.hdl = S.handle(spherePt(th0, PHI_H), { c: 'hl', r: 0.05, plane: [[-Math.sin(PHI_H), Math.cos(PHI_H), 0], [0, 0, 0]], onDrag: (q) => { const rho = q.x * Math.cos(PHI_H) + q.y * Math.sin(PHI_H), t = clamp(Math.round(Math.atan2(Math.max(rho, 1e-3), q.z) / DEG), 10, 170); ctx.set('th0', t); return spherePt(t * DEG, PHI_H); } });
        },
        update(S) {
          const THREE = S.THREE, c = st.cur, t0 = c.th0, ct = Math.cos(t0), s0 = Math.sin(t0), view = viewFor(t0), hemi = view.hemi;
          // (not while the gold point is being dragged: a camera that moves under the pointer would fight the drag)
          const held = S.wrap.classList.contains('is-dragging');
          if (st.hemi !== hemi || (!st.userCam && !held && st.viewT !== t0)) { S.look(view.pos, view.tgt, true); st.viewT = t0; }
          st.hemi = hemi;
          const lift = (p, k) => p.map((q) => q * k), along = (p, d, k) => [p[0] + k * d[0], p[1] + k * d[1], p[2] + k * d[2]];
          const north = (w) => eTh(t0, w).map((q) => -q), east = (w) => [-Math.sin(w), Math.cos(w), 0];
          st.cap.update((u, w) => lift(spherePt(u * t0, w), 1.002));
          // tangent cone: the generator through a loop point is the meridian's tangent there; the apex is at slant distance |tan theta0|
          const sgn = ct >= 0 ? 1 : -1, cyl = Math.abs(ct) < 0.02, tn = cyl ? Infinity : Math.abs(Math.tan(t0)), hasApex = tn <= WMAX;
          const sTop = cyl ? 0.6 : Math.min(tn, WMAX), sBot = cyl ? -0.6 : -0.2, gen = (w, sl) => along(spherePt(t0, w), north(w), sgn * sl);
          st.cone.update((u, w) => gen(w, sBot + u * (sTop - sBot)));
          const circ = (sl) => L.seq(96, (i) => [gen((i / 96) * TAU, sl), gen(((i + 1) / 96) * TAU, sl)]);
          st.rims.update([...circ(sBot), ...(hasApex ? [] : circ(sTop))]);
          st.gens.update(L.seq(NST - 1, (j) => { const w = ((j + 1) / NST) * TAU; return [gen(w, sBot), gen(w, sTop)]; }));
          { const d = [], nD = Math.max(4, Math.round((sTop - sBot) / 0.075)); for (let i = 0; i < nD; i++) d.push([gen(0, sBot + ((sTop - sBot) * i) / nD), gen(0, sBot + ((sTop - sBot) * (i + 0.55)) / nD)]); st.cut.update(d); }
          st.apex.visible = hasApex; if (hasApex) st.apex.at([0, 0, 1 / ct]);
          const zA = hasApex ? 1 / ct : 0;
          st.axis.update([[[0, 0, 1], [0, 0, Math.max(1.16, zA + 0.1)]], [[0, 0, -1], [0, 0, Math.min(-1.16, zA - 0.1)]]]);
          st.lbl.n.show(t0 > 22 * DEG); st.lbl.s.show(t0 < 158 * DEG);
          // the loop, its sense of travel, the stations
          st.loop.update(L.sample(0, TAU, 240, (w) => lift(spherePt(t0, w), 1.004)));
          { const w = 15 * DEG; st.sense.position.set(...lift(spherePt(t0, w), 1.004)); st.sense.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...east(w))); st.sense.scale.setScalar(Math.min(1, 0.4 + s0)); }
          const stn = L.seq(NST, (j) => c.R.samples[j * (NS / NST)]);
          stn.forEach((smp, j) => st.arrows[j].set(lift(spherePt(t0, smp.phi), 1.004), vec3(t0, smp.phi, smp.V).map((q) => q * ARR)));
          st.north.update(stn.map((smp) => { const p = lift(spherePt(t0, smp.phi), 1.004); return [p, along(p, north(smp.phi), 0.75 * ARR)]; }));
          const rims = [];
          st.discs.forEach((m, i) => {
            const w = i * TAU / 3, rD = (i ? 0.85 : 1.12) * ARR, nrm = spherePt(t0, w), ctr = lift(nrm, 1.005), e1 = north(w), e2 = east(w);
            m.visible = i === 0 || s0 >= 0.5; if (!m.visible) return;
            m.position.set(...ctr); m.lookAt(ctr[0] + nrm[0], ctr[1] + nrm[1], ctr[2] + nrm[2]); m.scale.setScalar(rD);
            for (let q = 0; q < 64; q++) { const a0 = (q / 64) * TAU, a1 = ((q + 1) / 64) * TAU; rims.push([along(along(ctr, e1, rD * Math.cos(a0)), e2, rD * Math.sin(a0)), along(along(ctr, e1, rD * Math.cos(a1)), e2, rD * Math.sin(a1))]); }
          });
          st.discRims.update(rims);
          // colatitude arc and its label
          st.thArc.update(L.seq(64, (i) => [lift(spherePt((t0 * i) / 64, PHI_H), 1.006), lift(spherePt((t0 * (i + 1)) / 64, PHI_H), 1.006)]));
          st.lbl.th.set(lift(spherePt(t0 * 0.55, PHI_H), 1.03));
          st.hdl.at(lift(spherePt(t0, PHI_H), 1.01));
          // start and end vectors at phi = 0, and the angle alpha between them, drawn in the tangent plane there
          const nrm0 = spherePt(t0, 0), p0 = lift(nrm0, 1.004), vE = vec3(t0, 0, c.R.Vend), v0 = vec3(t0, 0, c.R.samples[0].V);
          st.fin.set(p0, vE.map((q) => q * ARR));
          const cr = [nrm0[1] * v0[2] - nrm0[2] * v0[1], nrm0[2] * v0[0] - nrm0[0] * v0[2], nrm0[0] * v0[1] - nrm0[1] * v0[0]];
          const pa = lift(nrm0, 1.009), ra = 0.52 * ARR, dir = (a2) => [0, 1, 2].map((i) => Math.cos(a2) * v0[i] + Math.sin(a2) * cr[i]);
          const nA = Math.max(8, Math.ceil(c.meas / (3 * DEG))), arcPts = L.seq(nA + 1, (i) => along(pa, dir((c.meas * i) / nA), ra));
          st.arc.update(L.seq(nA, (i) => [arcPts[i], arcPts[i + 1]]));
          { const pos = [...pa]; for (const q of arcPts) pos.push(...q); const idx = []; for (let i = 1; i <= nA; i++) idx.push(0, i, i + 1);
            const g = st.sector.geometry; g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeBoundingSphere(); g.computeBoundingBox(); }
          { const tng = dir(c.meas + PI / 2); st.arcTip.position.set(...along(arcPts[nA], tng, -0.02)); st.arcTip.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...tng)); st.arcTip.scale.setScalar(clamp(ARR / 0.34, 0.45, 1)); }
          // the value sits on the bisector: between the arrows when they stand well apart, beyond their tips when they do not
          const wide = c.meas > 75 * DEG, rl = wide ? 1.3 * ARR : 1.5 * ARR;
          st.lbl.al.set(along(pa, dir(c.meas / 2), rl), tx`\(\alpha=${fmt(c.meas / DEG, 1)}^\circ\)`);
          st.drawFrac(st.fr ?? 1);
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const c = st.cur, az = -53 * DEG, el = 25 * DEG;
          const Rv = [-Math.sin(az), Math.cos(az), 0], Uv = [-Math.cos(az) * Math.sin(el), -Math.sin(az) * Math.sin(el), Math.cos(el)], Nv = [Math.cos(az) * Math.cos(el), Math.sin(az) * Math.cos(el), Math.sin(el)];
          const P = (p) => [p[0] * Rv[0] + p[1] * Rv[1] + p[2] * Rv[2], p[0] * Uv[0] + p[1] * Uv[1] + p[2] * Uv[2]], dep = (p) => p[0] * Nv[0] + p[1] * Nv[1] + p[2] * Nv[2];
          const f = L.fig(st.v3, { x: [-1.4, 1.4], y: [-1.3, 1.3], equal: true, axes: false, grid: false, maxH: 460 });
          f.circle(0, 0, 1, { c: 'muted', w: 1.2 });
          const pts = L.sample(0, TAU, 200, (w) => spherePt(c.th0, w));
          for (let i = 0; i < 200; i++) f.seg(P(pts[i]), P(pts[i + 1]), { c: 'c2', w: 2.2, dash: dep(pts[i]) < 0 ? '3 3' : undefined, op: dep(pts[i]) < 0 ? 0.5 : 1 });
          c.R.samples.forEach((smp, k) => { const p = spherePt(c.th0, smp.phi); if ((dep(p) < 0 && k) || k % (NS / NST)) return; const w = vec3(c.th0, smp.phi, smp.V); f.arrow(P(p), P(p.map((q, i) => q + ARR * w[i])), { c: k === 0 ? 'c3' : k === NS ? 'c4' : 'c1', w: k === 0 || k === NS ? 2.6 : 1.6 }); });
          const pE = spherePt(c.th0, 0), wE = vec3(c.th0, 0, c.R.Vend); f.arrow(P(pE), P(pE.map((q, i) => q + ARR * wE[i])), { c: 'c4', w: 2.6 });
          const hp = P(spherePt(c.th0, PHI_H));
          f.handle(hp[0], hp[1], { c: 'hl', label: T('colatitude', '余緯度'), onDrag: (x, y) => { let best = 50, bd = 1e9; for (let t = 10; t <= 170; t++) { const q = P(spherePt(t * DEG, PHI_H)), dd = (q[0] - x) ** 2 + (q[1] - y) ** 2; if (dd < bd) { bd = dd; best = t; } } ctx.set('th0', best); } });
          L.h('p', 'lab-cap', st.v3, T('The same sphere seen from one direction; dashed parts of the loop are on the far side.', '同じ球面を一方向から見たものです。ループの破線部分は裏側にあります。'));
        },
      });
    },
  };

  /* ================= 3. a constant field in polar coordinates ================= */
  const B3 = 3.6, HALF = 0.6;
  D['polar-christoffel'] = {
    render(ctx, v) {
      const tensor = Math.round(v.mode) === 1, r = v.r, th = v.th * DEG, fa = v.fa * DEG;
      const P = [r * Math.cos(th), r * Math.sin(th)], er = [Math.cos(th), Math.sin(th)], et = [-r * Math.sin(th), r * Math.cos(th)];
      const Vc = [Math.cos(fa), Math.sin(fa)], Vp = polarV(r, th, fa), nb = nablaTheta(r, th, fa), G = nb.G, nr = nablaR(r, th, fa);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), tensor
        ? T(tx`A constant symmetric tensor \(T\), drawn at each point as the ellipse it makes from a small circle. At the gold point the coordinate basis \(\mathbf e_r\) (teal) and \(\mathbf e_\theta\) (violet, length \(r\)) is drawn at half length, with the basis \(30^\circ\) further round in faint lines.`, tx`一定の対称テンソル \(T\) を、各点で小さな円から作る楕円として描いています。金色の点には座標基底 \(\mathbf e_r\)（青緑）と \(\mathbf e_\theta\)（紫、長さ \(r\)）を半分の長さで描き、\(30^\circ\) 先の基底を薄い線で描いています。`)
        : T(tx`A constant vector field (blue), the same arrow everywhere. At the gold point the coordinate basis \(\mathbf e_r\) (teal) and \(\mathbf e_\theta\) (violet, length \(r\)) is drawn at half length, and the field is split as \(V^r\mathbf e_r+V^\theta\mathbf e_\theta\) (dashed). Faint lines show the basis \(30^\circ\) further round: it has turned. Orange is \(\partial_\theta\mathbf e_\theta=\Gamma^r_{\theta\theta}\mathbf e_r\).`, tx`一定のベクトル場（青）で、どこでも同じ矢印です。金色の点には座標基底 \(\mathbf e_r\)（青緑）と \(\mathbf e_\theta\)（紫、長さ \(r\)）を半分の長さで描き、場を \(V^r\mathbf e_r+V^\theta\mathbf e_\theta\)（破線）に分けています。薄い線は \(30^\circ\) 先の基底で、向きが変わっています。オレンジは \(\partial_\theta\mathbf e_\theta=\Gamma^r_{\theta\theta}\mathbf e_r\) です。`));
      const f = L.fig(c1, { x: [-B3, B3], y: [-B3, B3], equal: true, axes: false, grid: false, maxH: 470 });
      for (let k = 1; k <= 6; k++) f.circle(0, 0, k * 0.5, { c: 'muted', w: 0.7, op: 0.4 });
      for (let k = 0; k < 12; k++) { const a = k * 30 * DEG; f.seg([0, 0], [3 * Math.cos(a), 3 * Math.sin(a)], { c: 'muted', w: 0.7, op: 0.4 }); }
      f.circle(0, 0, r, { c: 'c2', w: 1.4, op: 0.55 });
      const Tc = cartTensor(fa);
      for (let ix = -3; ix <= 3; ix++) for (let iy = -3; iy <= 3; iy++) {
        const q = [ix * 0.95, iy * 0.95]; if (nrm(q) > 3.2 || nrm(add(q, sc(P, -1))) < 0.45) continue;
        if (tensor) f.poly(L.sample(0, TAU, 40, (t) => add(q, sc(mv2(Tc, [Math.cos(t), Math.sin(t)]), 0.17))), { c: 'c1', fill: true, fo: 0.14, w: 1, op: 0.6 });
        else f.arrow(add(q, sc(Vc, -0.22)), add(q, sc(Vc, 0.22)), { c: 'c1', w: 1.4, op: 0.5 });
      }
      // the basis 30 degrees further round
      const th2 = th + 30 * DEG, P2 = [r * Math.cos(th2), r * Math.sin(th2)];
      f.arrow(P2, add(P2, sc([Math.cos(th2), Math.sin(th2)], HALF)), { c: 'c3', w: 1.4, op: 0.45 });
      f.arrow(P2, add(P2, sc([-r * Math.sin(th2), r * Math.cos(th2)], HALF)), { c: 'c4', w: 1.4, op: 0.45 });
      if (tensor) {
        f.poly(L.sample(0, TAU, 60, (t) => add(P, sc(mv2(Tc, [Math.cos(t), Math.sin(t)]), 0.3))), { c: 'hl', fill: true, fo: 0.2, w: 2 });
      } else {
        const VL = 1.1, a1 = add(P, sc(er, Vp[0] * VL));
        f.arrow(P, a1, { c: 'c3', w: 1.6, dash: '4 3' }); f.arrow(a1, add(P, sc(Vc, VL)), { c: 'c4', w: 1.6, dash: '4 3' });
        f.arrow(P, add(P, sc(Vc, VL)), { c: 'hl', w: 3 });
        f.arrow(add(P, sc(et, HALF)), add(add(P, sc(et, HALF)), sc(er, -r * HALF)), { c: 'c2', w: 2 });
        const lv = add(P, sc(Vc, VL + 0.22)); f.text(lv[0], lv[1], tx`\(\mathbf V\)`, { c: 'hl', anchor: 'middle', dy: 5 });
      }
      f.arrow(P, add(P, sc(er, HALF)), { c: 'c3', w: 2.8 }); f.arrow(P, add(P, sc(et, HALF)), { c: 'c4', w: 2.8 });
      const lt = add(P, sc(er, HALF + 0.24)), le = add(P, sc(et, HALF + 0.24 / r));
      f.text(lt[0], lt[1], tx`\(\mathbf e_r\)`, { c: 'c3', anchor: 'middle', dy: 5 }); f.text(le[0], le[1], tx`\(\mathbf e_\theta\)`, { c: 'c4', anchor: 'middle', dy: 5 });
      f.handle(P[0], P[1], { c: 'hl', bounds: [-3, 3, -3, 3], label: T('point', '点'), onDrag: (x, y) => { const rr = clamp(Math.hypot(x, y), 0.4, 3); let a = Math.atan2(y, x) / DEG; if (a < 0) a += 360; ctx.set('r', Math.round(rr / 0.05) * 0.05, true); ctx.set('th', Math.round(a)); } });

      // the components round the circle
      const cap2 = L.h('p', 'lab-cap', c2), gw = L.h('div', '', c2);
      if (!tensor) {
        L.setText(cap2, T(tx`Components on the circle \(r=${fmt(r, 2)}\) against \(\theta\). \(V^r\) and \(V^\theta\) change although the field does not. The rate \(\partial_\theta V^r\) is matched exactly by \(-\Gamma^r_{\theta\theta}V^\theta=rV^\theta\) (dashed, lying on it), so \(\nabla_\theta V^r=0\).`, tx`円 \(r=${fmt(r, 2)}\) の上での成分と \(\theta\) の関係です。場は変わらないのに \(V^r\) と \(V^\theta\) は変化します。変化率 \(\partial_\theta V^r\) は \(-\Gamma^r_{\theta\theta}V^\theta=rV^\theta\)（破線、重なっています）とちょうど一致するので \(\nabla_\theta V^r=0\) です。`));
        const yM = Math.max(1.25, 1.12 / r + 0.15);
        const g = L.fig(gw, { x: [0, 360], y: [-yM, yM], aspect: 0.62, maxH: 340, xlabel: T(tx`angle \(\theta\) (°)`, tx`角度 \(\theta\)（°）`), ticksX: [0, 90, 180, 270, 360].map((a) => [a, String(a)]) });
        g.hline(0, { c: 'muted', w: 0.8 });
        g.line(L.sample(0, 360, 300, (a) => [a, polarV(r, a * DEG, fa)[0]]), { c: 'c3', w: 2.2 });
        g.line(L.sample(0, 360, 300, (a) => [a, polarV(r, a * DEG, fa)[1]]), { c: 'c4', w: 2.2 });
        g.line(L.sample(0, 360, 300, (a) => [a, -Math.sin(a * DEG - fa)]), { c: 'c1', w: 2.2 });
        g.line(L.sample(0, 360, 300, (a) => [a, r * polarV(r, a * DEG, fa)[1]]), { c: 'c2', w: 2.2, dash: '6 5' });
        g.vline(v.th, { c: 'hl', dash: '4 3' });
        g.dot(v.th, Vp[0], { c: 'c3', r: 4 }); g.dot(v.th, Vp[1], { c: 'c4', r: 4 }); g.dot(v.th, nb.dV[0], { c: 'c1', r: 4 });
        L.legend(ctx.host, [{ c: 'c3', label: tx`\(V^r\)` }, { c: 'c4', label: tx`\(V^\theta\)` }, { c: 'c1', label: tx`\(\partial_\theta V^r\)` }, { c: 'c2', dash: true, label: tx`\(-\Gamma^r_{\theta\theta}V^\theta\)` }, { c: 'hl', label: T('the field at the point', '点での場') }]);
        ctx.readout([
          { k: T(tx`\(\Gamma^r_{\theta\theta}\) from the metric (exact \(-r\))`, tx`計量から求めた \(\Gamma^r_{\theta\theta}\)（厳密には \(-r\)）`), v: tx`\(${fmt(G[0][1][1], 4)}\)` },
          { k: T(tx`\(\Gamma^\theta_{r\theta}\) from the metric (exact \(1/r\))`, tx`計量から求めた \(\Gamma^\theta_{r\theta}\)（厳密には \(1/r\)）`), v: tx`\(${fmt(G[1][0][1], 4)}\)` },
          { k: T(tx`components \((V^r,V^\theta)\)`, tx`成分 \((V^r,V^\theta)\)`), v: tx`\(${pv(Vp)}\)`, tone: 'key' },
          { k: tx`\(\partial_\theta V^r+\Gamma^r_{\theta\theta}V^\theta\)`, v: tx`\(${fmt(nb.dV[0], 4)}+(${fmt(nb.corr[0], 4)})=${fmt(nb.nab[0], 4)}\)`, tone: 'good' },
          { k: tx`\(\partial_\theta V^\theta+\Gamma^\theta_{\theta r}V^r\)`, v: tx`\(${fmt(nb.dV[1], 4)}+(${fmt(nb.corr[1], 4)})=${fmt(nb.nab[1], 4)}\)`, tone: 'good' },
          { k: tx`\(\nabla_rV^r,\ \nabla_rV^\theta\)`, v: tx`\(${fmt(nr[0], 4)},\ ${fmt(nr[1], 4)}\)` },
        ], T(tx`The partial derivatives are not zero, because the basis turns; the Christoffel terms put the turning back and the covariant derivative vanishes, as it does for a constant field in any coordinates.`, tx`基底が向きを変えるので偏微分は 0 ではありません。クリストッフェル記号の項がその回転を足し戻し、共変微分は 0 になります。一定の場では、どの座標でもそうなります。`));
      } else {
        const Tp = polarT(r, th, fa);
        L.setText(cap2, T(tx`Mixed components \(T^a{}_b\) on the circle \(r=${fmt(r, 2)}\) against \(\theta\). The diagonal components wander as the basis turns, but the trace \(T^a{}_a\) and the determinant stay at their Cartesian values, \(2.5\) and \(1\).`, tx`円 \(r=${fmt(r, 2)}\) の上での混合成分 \(T^a{}_b\) と \(\theta\) の関係です。基底が向きを変えるにつれて対角成分はさまよいますが、トレース \(T^a{}_a\) と行列式はデカルト座標での値 \(2.5\) と \(1\) のままです。`));
        const g = L.fig(gw, { x: [0, 360], y: [0, 3], aspect: 0.62, maxH: 340, xlabel: T(tx`angle \(\theta\) (°)`, tx`角度 \(\theta\)（°）`), ticksX: [0, 90, 180, 270, 360].map((a) => [a, String(a)]) });
        const comp = (a, i, j) => polarT(r, a * DEG, fa)[i][j];
        g.line(L.sample(0, 360, 240, (a) => [a, comp(a, 0, 0)]), { c: 'c3', w: 2.2 });
        g.line(L.sample(0, 360, 240, (a) => [a, comp(a, 1, 1)]), { c: 'c4', w: 2.2 });
        g.line(L.sample(0, 360, 120, (a) => [a, trace2(polarT(r, a * DEG, fa))]), { c: 'c1', w: 2.4 });
        g.line(L.sample(0, 360, 120, (a) => [a, det2(polarT(r, a * DEG, fa))]), { c: 'c2', w: 2.4, dash: '6 5' });
        g.vline(v.th, { c: 'hl', dash: '4 3' });
        g.dot(v.th, Tp[0][0], { c: 'c3', r: 4 }); g.dot(v.th, Tp[1][1], { c: 'c4', r: 4 });
        L.legend(ctx.host, [{ c: 'c3', label: tx`\(T^r{}_r\)` }, { c: 'c4', label: tx`\(T^\theta{}_\theta\)` }, { c: 'c1', label: T(tx`trace \(T^a{}_a\)`, tx`トレース \(T^a{}_a\)`) }, { c: 'c2', dash: true, label: T(tx`determinant \(\det T^a{}_b\)`, tx`行列式 \(\det T^a{}_b\)`) }, { c: 'hl', kind: 'fill', label: T('the tensor at the point', '点でのテンソル') }]);
        ctx.readout([
          { k: T(tx`Cartesian components \(T^i{}_j\)`, tx`デカルト成分 \(T^i{}_j\)`), v: tx`\(${pm(Tc)}\)` },
          { k: T(tx`polar components \(T^a{}_b\)`, tx`極座標の成分 \(T^a{}_b\)`), v: tx`\(${pm(Tp)}\)`, tone: 'key' },
          { k: T('trace, Cartesian and polar', 'トレース、デカルトと極座標'), v: tx`\(${fmt(trace2(Tc), 4)},\ ${fmt(trace2(Tp), 4)}\)`, tone: 'good' },
          { k: T('determinant, Cartesian and polar', '行列式、デカルトと極座標'), v: tx`\(${fmt(det2(Tc), 4)},\ ${fmt(det2(Tp), 4)}\)`, tone: 'good' },
          { k: T(tx`\(T^r{}_\theta/T^\theta{}_r\) (equals \(r^2\))`, tx`\(T^r{}_\theta/T^\theta{}_r\)（\(r^2\) に等しい）`), v: Math.abs(Tp[1][0]) > 1e-9 ? tx`\(${fmt(Tp[0][1] / Tp[1][0], 4)}\)` : tx`\(\text{n/a}\)` },
        ], T(tx`The off-diagonal components are unequal because \(\mathbf e_\theta\) has length \(r\); lowering an index with \(g_{ab}=\mathrm{diag}(1,r^2)\) makes the tensor symmetric again.`, tx`\(\mathbf e_\theta\) の長さが \(r\) なので、非対角成分は等しくありません。\(g_{ab}=\mathrm{diag}(1,r^2)\) で添字を下げると、テンソルは再び対称になります。`));
      }
    },
  };
})();
