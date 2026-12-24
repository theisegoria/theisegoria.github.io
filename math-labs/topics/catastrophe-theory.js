'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, clamp = L.clamp, tx = String.raw;
  const D = (window.LabDefs = window.LabDefs || {});
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const nt = (x, d = 2) => (Math.abs(x) < 0.5 * 10 ** -d ? (0).toFixed(d) : x.toFixed(d));   // a number inside TeX
  const wrap = (t) => { t = (t + PI) % TAU; if (t < 0) t += TAU; return t - PI; };             // to [-pi, pi)

  /* ================= models (no DOM) =================
   * 1. The cusp: V(x) = x^4/4 - a x^2/2 - b x, equilibria x^3 - a x - b = 0, folds at a = 3x^2, b = -2x^3.
   * 2. Zeeman's machine: a disc of radius 1 pinned at the origin, two bands of natural length 2 from a peg on the rim, one to
   *    the pin A = (-4, 0), one to the pencil C = (x, y); E = sum of (length - 2)^2 / 2 over the stretched bands (stiffness 1).
   * 3. The coffee cup: light travelling in the plane, reflected once by a circular wall of radius 1; the path length from the
   *    source by way of the wall point Q(theta) to a point X is the potential, theta the state, X the control.
   */
  const V = (x, a, b) => x ** 4 / 4 - (a * x * x) / 2 - b * x;
  const dV = (x, a, b) => x * x * x - a * x - b;
  const foldB = (a) => (a > 0 ? 2 * Math.pow(a / 3, 1.5) : 0);
  const disc = (a, b) => 4 * a ** 3 - 27 * b * b;
  function equilibria(a, b) {                          // real roots of x^3 - a x - b, ascending
    if (a > 1e-9 && disc(a, b) >= 0) { const m = 2 * Math.sqrt(a / 3), t = Math.acos(clamp((3 * b) / (a * m), -1, 1)) / 3; return [0, 1, 2].map((k) => m * Math.cos(t - (TAU * k) / 3)).sort((p, q) => p - q); }
    const s = Math.sqrt(Math.max(0, (b * b) / 4 - a ** 3 / 27)), big = b >= 0 ? Math.cbrt(b / 2 + s) : Math.cbrt(b / 2 - s);
    return [big === 0 ? 0 : big + a / (3 * big)];
  }
  function follow(x, a, b) {                           // where the downhill flow x' = -V'(x) ends when it starts at x
    const g = dV(x, a, b), r = equilibria(a, b).filter((z) => 3 * z * z - a > -1e-7);
    if (Math.abs(g) < 1e-12) return x;
    const c = g > 0 ? r.filter((z) => z < x + 1e-9).pop() : r.find((z) => z > x - 1e-9);
    return c === undefined ? r[0] : c;
  }
  const jumpLoss = (a) => (a > 0 ? 0.75 * a * a : 0);  // V lost when the state falls off a fold: (27/4) (a/3)^2
  function sweepB(a, bMax = 3, n = 600) {              // quasi-static loop in b at fixed a: the path [b, x] and the area it encloses
    const out = []; let x = follow(-3, a, -bMax);
    for (let i = 0; i <= 2 * n; i++) { const b = i <= n ? -bMax + (2 * bMax * i) / n : bMax - (2 * bMax * (i - n)) / n; x = follow(x, a, b); out.push([b, x]); }
    let area = 0; for (let i = 1; i < out.length; i++) area += ((out[i][1] + out[i - 1][1]) / 2) * (out[i][0] - out[i - 1][0]);
    return { path: out, area: -area };
  }

  const ZM = { L0: 2, A: [-4, 0], cusp1: (7 + Math.sqrt(97)) / 6, cusp2: (27 + Math.sqrt(489)) / 10 };
  function band(th, X, Y) {                            // length of the band from the peg to (X, Y) and its first two derivatives in theta
    const p = X * Math.cos(th) + Y * Math.sin(th), q = X * Math.sin(th) - Y * Math.cos(th), l = Math.sqrt(Math.max(1e-12, 1 + X * X + Y * Y - 2 * p));
    const d1 = q / l; return [l, d1, (p - d1 * d1) / l];
  }
  function zE(th, x, y) {                              // [E, E', E'']; a slack band stores nothing
    let e = 0, d = 0, c = 0;
    for (const [X, Y] of [ZM.A, [x, y]]) { const [l, l1, l2] = band(th, X, Y), s = l - ZM.L0; if (s > 0) { e += (s * s) / 2; d += s * l1; c += l1 * l1 + s * l2; } }
    return [e, d, c];
  }
  function zEq(x, y, n = 720) {                        // equilibria [theta, stable], theta in [-pi, pi)
    const out = [], at = (i) => -PI + 1e-4 + (TAU * i) / n; let t0 = at(0), g0 = zE(t0, x, y)[1];
    for (let i = 1; i <= n; i++) {
      const t1 = at(i), g1 = zE(t1, x, y)[1];
      if ((g0 < 0) !== (g1 < 0)) { let a = t0, b = t1; const up = g0 < 0; for (let k = 0; k < 44; k++) { const m = (a + b) / 2; if ((zE(m, x, y)[1] < 0) === up) a = m; else b = m; } out.push([wrap((a + b) / 2), up]); }
      t0 = t1; g0 = g1;
    }
    return out;
  }
  function zFollow(th, x, y) {                         // the stable angle reached from th by turning downhill in E
    const g = zE(th, x, y)[1], s = zEq(x, y).filter((r) => r[1]).map((r) => r[0]);
    if (!s.length) return th;
    const near = s.reduce((p, q) => (Math.abs(wrap(q - th)) < Math.abs(wrap(p - th)) ? q : p));
    if (Math.abs(wrap(near - th)) < 1e-6 || Math.abs(g) < 1e-12) return Math.abs(wrap(near - th)) < 1e-3 ? near : th;
    const dist = (r) => { const d = g > 0 ? wrap(th - r) : wrap(r - th); return d < 0 ? d + TAU : d; };
    return s.reduce((p, q) => (dist(q) < dist(p) ? q : p));
  }
  /* The catastrophe curve: pencil positions where E' = E'' = 0 at some angle. For a peg angle theta write C = P + l u, with u at the
     angle theta - d from the x axis; E' = 0 fixes l = 2 - E'_A / sin d, and E'' = 0 is then one equation for d. */
  function zCurvePoint(th) {
    const [lA, a1, a2] = band(th, ...ZM.A), sA = lA - ZM.L0, gA = sA > 0 ? sA * a1 : 0, hA = sA > 0 ? a1 * a1 + sA * a2 : 0;
    const F = (d) => { const s = Math.sin(d), k = Math.cos(d), l = ZM.L0 - gA / s; return l <= ZM.L0 ? null : [hA + s * s + ((l - ZM.L0) * k * (k + l)) / l, l]; };
    const found = [], N = 1440; let p = null, dp = 0;
    for (let i = 0; i <= N; i++) {
      const d = -PI + (TAU * (i + 0.5)) / N, f = F(d);
      if (f && p && p[0] * f[0] < 0) { let a = dp, b = d; const sg = p[0] < 0; for (let k = 0; k < 50; k++) { const m = (a + b) / 2, q = F(m); if (!q) break; if ((q[0] < 0) === sg) a = m; else b = m; } const m = (a + b) / 2, r = F(m); if (r) found.push([Math.cos(th) + r[1] * Math.cos(th - m), Math.sin(th) + r[1] * Math.sin(th - m), th]); }
      p = f; dp = d;
    }
    return found;
  }
  let zCache = null;
  function zCurve() {                                  // the closed diamond, theta from 0 to 2 pi, the two cusps on the axis put in exactly
    if (zCache) return zCache;
    const out = [], n = 360;
    for (let i = 0; i < n; i++) {
      if (i === 0) { out.push([ZM.cusp2, 0, 0]); continue; } if (i === n / 2) { out.push([ZM.cusp1, 0, PI]); continue; }
      const c = zCurvePoint((TAU * i) / n).filter((p) => p[0] > 2 && p[0] < 6); if (c.length) out.push(c[0]);
    }
    return (zCache = out);
  }

  // light: s = R/d (0 = sunlight, 1 = a lamp on the rim), phi = the direction the light comes from
  function ray(t, s, phi) {                            // one wall point: incoming direction, cosine of incidence, reflected direction, distance to the caustic, brightness on the wall (1 straight opposite the light)
    const Q = [Math.cos(t), Math.sin(t)]; let u, p = Infinity;
    if (s < 1e-6) u = [-Math.cos(phi), -Math.sin(phi)];
    else { const e = [Q[0] - Math.cos(phi) / s, Q[1] - Math.sin(phi) / s]; p = Math.max(1e-9, Math.hypot(...e)); u = [e[0] / p, e[1] / p]; }
    const c = u[0] * Q[0] + u[1] * Q[1], r = [u[0] - 2 * c * Q[0], u[1] - 2 * c * Q[1]], q = 1 / (2 / c - 1 / p);
    return { Q, u, c, r, p, q, K: [Q[0] + q * r[0], Q[1] + q * r[1]], chord: 2 * c, w: p === Infinity ? c : (c * (1 + 1 / s)) / p };
  }
  const litHalf = (s) => PI - Math.acos(clamp(s, 0, 1));   // the wall is lit where |theta - (phi + pi)| is below this angle
  function pathLen(d, X, s, phi) {                     // optical path to X by way of the wall point phi + pi + d (sunlight: counted from a wavefront one radius behind the center)
    const R = ray(phi + PI + d, s, phi), out = Math.hypot(X[0] - R.Q[0], X[1] - R.Q[1]);
    return (R.p === Infinity ? 1 + R.u[0] * R.Q[0] + R.u[1] * R.Q[1] : R.p) + out;
  }
  const miss = (d, X, s, phi) => { const R = ray(phi + PI + d, s, phi); return R.r[0] * (X[1] - R.Q[1]) - R.r[1] * (X[0] - R.Q[0]); };   // signed distance from the ray to X
  function raysThrough(X, s, phi, n = 400) {           // wall offsets d whose reflected ray passes through X, each with its share of the brightness
    const m = litHalf(s) - 1e-4, out = []; let d0 = -m, g0 = miss(d0, X, s, phi);
    for (let i = 1; i <= n; i++) {
      const d1 = -m + (2 * m * i) / n, g1 = miss(d1, X, s, phi);
      if ((g0 < 0) !== (g1 < 0)) { let a = d0, b = d1; for (let k = 0; k < 36; k++) { const c = (a + b) / 2; if ((miss(c, X, s, phi) < 0) === (g0 < 0)) a = c; else b = c; } const d = (a + b) / 2, h = 1e-5, sl = (miss(d + h, X, s, phi) - miss(d - h, X, s, phi)) / (2 * h); out.push({ d, w: ray(phi + PI + d, s, phi).w / Math.max(1e-6, Math.abs(sl)) }); }
      d0 = d1; g0 = g1;
    }
    return out;
  }
  const M = { V, dV, foldB, disc, equilibria, follow, jumpLoss, sweepB, ZM, band, zE, zEq, zFollow, zCurvePoint, zCurve, ray, litHalf, pathLen, miss, raysThrough, wrap };
  (window.LabModels = window.LabModels || {})['catastrophe-theory'] = M;

  /* a flat plate with a printed or plain face: used for boards, cards and sheets of paper */
  const grp = (S, parent) => { const g = new S.THREE.Group(); (parent ?? S.scene).add(g); return g; };
  const put = (S, parent, geo, mat, p, cast = true) => { const m = new S.THREE.Mesh(geo, mat); if (p) m.position.set(...p); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; };
  const cylZ = (S, parent, r0, r1, z0, z1, mat, x = 0, y = 0, k = 40) => { const m = put(S, parent, new S.THREE.CylinderGeometry(r1, r0, z1 - z0, k), mat, [x, y, (z0 + z1) / 2]); m.rotation.x = PI / 2; return m; };
  const latheZ = (S, parent, prof, mat, x = 0, y = 0, k = 48) => { const m = put(S, parent, new S.THREE.LatheGeometry(prof.map(([r, z]) => new S.THREE.Vector2(Math.max(r, 1e-4), z)), k), mat, [x, y, 0]); m.rotation.x = PI / 2; return m; };

  /* ================= 1. the cusp: a folded sheet over the control plane ================= */
  // world coordinates: b to the right, a toward the viewer, the state x up
  const CU = { sb: 0.84, sa: 0.95, a0: 0.6, sx: 0.98, z0: 3.8, aLo: -1.8, aHi: 3, bM: 3.2, th: 0.05 };
  const cw = (a, b, x) => [b * CU.sb, -(a - CU.a0) * CU.sa, CU.z0 + CU.sx * x];
  const xEdge = (a, b = CU.bM) => { const r = equilibria(a, b); return r[r.length - 1]; };
  const sheetN = (a, x) => {                           // unit normal of the drawn sheet at (a, x), upward on the stable parts
    const { sb, sa, sx } = CU, n = [-sx * sa, sx * x * sb, (3 * x * x - a) * sb * sa], l = Math.hypot(...n); return [n[0] / l, n[1] / l, n[2] / l];
  };
  // grid in the state direction with the two folds on grid lines, so the color changes exactly there
  const sheetX = (a, u) => { const X = xEdge(a), f = Math.min(X * 0.9, a > 0 ? Math.max(0.07, Math.sqrt(a / 3)) : 0.07); return u < 0.36 ? -X + (X - f) * (u / 0.36) : u > 0.64 ? f + (X - f) * ((u - 0.64) / 0.36) : -f + 2 * f * ((u - 0.36) / 0.28); };

  function cuspSide(ctx, st, a, b, x) {
    const xs = L.seq(241, (i) => -2.6 + (5.2 * i) / 240), eq = equilibria(a, b);
    st.g1.replaceChildren(); st.g2.replaceChildren();
    const vals = eq.map((z) => V(z, a, b)), lo = Math.min(...vals), base = Math.min(-1.2, lo * 1.18), top = Math.max(1.4, -base * 0.45);
    const f = L.fig(st.g1, { x: [-2.6, 2.6], y: [base, top], aspect: 0.62, maxH: 260, xlabel: T(tx`state \(x\)`, tx`状態 \(x\)`), ylabel: tx`\(V(x)\)` });
    const seg = []; let run = []; for (const z of xs) { const y = V(z, a, b); if (y <= top) run.push([z, y]); else if (run.length) { seg.push(run); run = []; } } if (run.length) seg.push(run);
    seg.forEach((r) => r.length > 1 && f.line(r, { c: 'c1', w: 2.6 }));
    eq.forEach((z) => { const s = 3 * z * z - a > 0; f.dot(z, V(z, a, b), { c: s ? 'c1' : 'c2', r: 4.5, hollow: !s, layer: 'main' }); });
    st.f1 = f; st.base1 = base; st.top1 = top;
    const g = L.fig(st.g2, { x: [-3.2, 3.2], y: [-2.5, 2.5], aspect: 0.62, maxH: 260, xlabel: T(tx`control \(b\), at \(a=${nt(a)}\)`, tx`制御 \(b\)（\(a=${nt(a)}\) の断面）`), ylabel: tx`\(x\)` });
    const X = xEdge(a), c = a > 0 ? Math.sqrt(a / 3) : 0, B = foldB(a), arc = (p, q) => L.seq(81, (i) => { const z = p + ((q - p) * i) / 80; return [z * z * z - a * z, z]; });
    if (a > 0.02) {
      g.line(arc(-X, -c), { c: 'c1', w: 2.6 }); g.line(arc(c, X), { c: 'c1', w: 2.6 }); g.line(arc(-c, c), { c: 'c2', w: 2, dash: '5 4' });
      if (a > 0.3) { g.arrow([B, -c + 0.06], [B, 2 * c - 0.1], { c: 'muted', w: 1.4 }); g.arrow([-B, c - 0.06], [-B, -2 * c + 0.1], { c: 'muted', w: 1.4 }); }
    } else g.line(arc(-X, X), { c: 'c1', w: 2.6 });
    st.f2 = g;
  }
  function cuspDots(st, a, b, x) {
    if (!st.f1) return;
    st.f1.clear('over'); st.f1.dot(x, Math.min(st.top1, V(x, a, b)), { c: 'hl', r: 7, layer: 'over' });
    st.f2.clear('over'); st.f2.dot(b, x, { c: 'hl', r: 7, layer: 'over' });
  }
  function cuspRead(ctx, a, b, x) {
    const n = equilibria(a, b).length, B = foldB(a), low = x < 0;
    const dist = a > 0 ? (low ? B - b : b + B) : NaN;
    ctx.readout([
      { k: T('equilibria', '平衡点の数'), v: n === 3 ? T('3 (2 stable)', '3（安定 2）') : '1', tone: 'key' },
      { k: tx`\(4a^3-27b^2\)`, v: fmt(disc(a, b), 2), tone: n === 3 ? 'good' : undefined },
      { k: T(tx`state \(x\)`, tx`状態 \(x\)`), v: fmt(x, 3), tone: 'key' },
      { k: T(tx`folds at \(b=\pm2(a/3)^{3/2}\)`, tx`折り目 \(b=\pm2(a/3)^{3/2}\)`), v: a > 0 ? `±${fmt(B, 3)}` : T('none', 'なし') },
      { k: T(tx`\(b\) still to go before this sheet ends`, tx`このシートの端までの \(b\) の余裕`), v: a > 0 && dist > 0 ? fmt(dist, 3) : T('no edge ahead', '端はありません') },
      { k: T(tx`potential lost in a jump, \(\tfrac34a^2\)`, tx`跳躍で失うポテンシャル \(\tfrac34a^2\)`), v: a > 0 ? fmt(jumpLoss(a), 3) : '0' },
    ], a <= 0
      ? T(tx`Behind the cusp the sheet has no fold: \(x\) follows \(b\) smoothly, both ways.`, tx`尖点より奥ではシートに折り目がなく、\(x\) は \(b\) をどちらの向きにもなめらかに追います。`)
      : n === 3 ? T('Inside the cusp two states are possible for the same controls. Which one you find depends on where you came from.', '尖点の内側では、同じ制御に対して 2 つの状態がありえます。どちらになるかは、どこから来たかで決まります。')
        : T('Outside the cusp only one state is left. Drag back across: the return jump happens at the other edge.', '尖点の外側では状態は 1 つだけです。引き返してみてください。戻りの跳躍は反対側の縁で起こります。'));
  }
  D['cat-cusp'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, a = v.a, b = v.b;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        L.h('p', 'lab-cap', st.c2, T(tx`The potential \(V\) at the chosen controls. The state rests at the bottom of a valley until the valley disappears.`, tx`選んだ制御でのポテンシャル \(V\) です。状態は谷の底にとどまり、谷が消えると落ちます。`));
        st.g1 = L.h('div', '', st.c2);
        L.h('p', 'lab-cap', st.c2, T(tx`A slice through the sheet at the present \(a\). Arrows mark the two jumps, one for each direction of travel.`, tx`いまの \(a\) でシートを切った断面です。矢印は 2 つの跳躍で、進む向きごとに 1 つずつあります。`));
        st.g2 = L.h('div', '', st.c2);
        st.bar = L.h('div', '', st.frame); st.leg = L.h('div', '', st.frame);
        L.legend(st.leg, [{ c: 'c1', label: T('stable equilibria', '安定な平衡点') }, { c: 'c2', label: T('unstable equilibria', '不安定な平衡点') }, { c: 'hl', kind: 'dot', label: T('the state and its controls', '状態とその制御') }]);
        st.x = undefined; st.trail = [];
      }
      if (st.x === undefined) st.x = follow(follow(-3, a, -3), a, b);   // arrive from the left, on the lower sheet
      const go = (aa, bb, inst) => {                    // move the controls; the state slides, or falls if its sheet has ended
        const from = st.x; st.a = aa; st.b = bb; st.goal = follow(from, aa, bb);
        if (inst || st.flat || !st.S || st.S.reduced()) { st.x = st.goal; }
        else if (Math.abs(st.goal - from) < 0.25) st.x = st.goal;
        cuspSide(ctx, st, aa, bb, st.x); st.pose?.(); cuspDots(st, aa, bb, st.x); cuspRead(ctx, aa, bb, st.goal);
        st.S?.invalidate();
      };
      st.anim?.stop(); st.bar.replaceChildren();
      const ph = Math.asin(clamp(b / 2.9, -1, 1));
      st.anim = L.animator(st.bar, (dt, t) => {
        if (t <= 0) return true;
        const bb = 2.9 * Math.sin(ph + (TAU * Math.min(t, 18)) / 9); ctx.set('b', bb, true); go(st.a, bb); return t < 18;
      }, { autoplay: false, once: true, duration: 18, initialT: 0, playLabel: T('Sweep b back and forth', 'b を往復させる') });
      const phone = (ctx.host.clientWidth || 900) < 520;
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 1.02 : 0.94, maxH: 640, camera: phone ? [-5.8, -12.6, 10.2] : [-5.0, -11.2, 9.1], target: [0.02, -0.25, 2.42], fov: 33, maxPolar: 1.54, scale: 4,
        label: T('3D surface of equilibria folded over the control plane. Drag to rotate.', '制御平面の上に折り重なった平衡点の曲面の 3D 図。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; st.S = S; S.backdrop(); const TH = S.THREE, pl = S.colour('plate');
          L.setText(st.cap1, T(tx`Every equilibrium of \(V\), stacked above its controls \((a,b)\): a sheet with a pleat. Drag the gold knob on the board. The steel ball is the state; where its sheet ends, it falls. The two folds cast a cusp on the board. Heights and widths are scaled separately.`, tx`\(V\) のすべての平衡点を、その制御 \((a,b)\) の真上に積み重ねると、ひだのあるシートになります。台の上の金色のつまみをドラッグしてください。鋼球が状態で、シートが終わるところで落ちます。2 本の折り目を真下に写すと、台の上に尖点が現れます。縦と横の縮尺は別々です。`));
          const cloth = S.colour('c1').clone().lerp(pl, S.dark ? 0.1 : 0.34), mid = S.colour('c2').clone().lerp(pl, S.dark ? 0.1 : 0.3);
          // the cloth: a plain weave as a bump map, and a printed net of lines of constant a and constant x that changes color on the unstable part
          const weave = S.canvasTexture(64, 64, (u, w) => { const p = u * 4, q = w * 4, i = Math.floor(p), j = Math.floor(q), over = (i + j) % 2 === 0, s = over ? p - i : q - j, r = over ? q - j : p - i; const h = Math.sqrt(Math.max(0, 1 - (2 * r - 1) ** 2)) * (0.65 + 0.35 * Math.sin(PI * s)); const k = 40 + 190 * h; return [k, k, k]; }, { linear: true });
          weave.wrapT = TH.RepeatWrapping; weave.repeat.set(30, 40); weave.anisotropy = 8;
          const rgb = (c) => { const o = {}; c.getRGB(o, TH.SRGBColorSpace); return [o.r * 255, o.g * 255, o.b * 255]; }, C0 = rgb(cloth), C1 = rgb(mid), I0 = rgb(cloth.clone().lerp(S.dark ? new TH.Color(1, 1, 1) : S.colour('ink'), 0.4)), I1 = rgb(mid.clone().lerp(S.dark ? new TH.Color(1, 1, 1) : S.colour('ink'), 0.4));
          const print = S.canvasTexture(1024, 1536, (u, w) => {
            const a1 = CU.aLo + (CU.aHi - CU.aLo) * u, k = 1 - w, x = sheetX(a1, k), un = a1 > 0 && k > 0.36 && k < 0.64, slope = Math.hypot((3 * x * x - a1) * CU.sb, CU.sx);
            const da = Math.abs(a1 / 0.5 - Math.round(a1 / 0.5)) * 0.5 * CU.sa, dx = Math.abs(x / 0.5 - Math.round(x / 0.5)) * 0.5 * slope, t = clamp(1.6 - Math.min(da, dx) / 0.011, 0, 1), c = un ? C1 : C0, d = un ? I1 : I0; return [0, 1, 2].map((m) => c[m] + (d[m] - c[m]) * t);
          });
          print.wrapS = TH.ClampToEdgeWrapping; print.anisotropy = 12;
          const shell = (side) => {
            const m = S.surface((a1, u) => { const x = sheetX(a1, u), p = cw(a1, x * x * x - a1 * x, x), n = sheetN(a1, x); return [p[0] + side * n[0] * CU.th / 2, p[1] + side * n[1] * CU.th / 2, p[2] + side * n[2] * CU.th / 2]; },
              { u: [CU.aLo, CU.aHi], v: [0, 1], nu: 84, nv: 150, rough: 0.7, coat: 0, map: print, bumpMap: weave, bumpScale: 0.7 });
            const n = 85 * 151, uv = new Float32Array(2 * n); for (let i = 0; i <= 84; i++) for (let j = 0; j <= 150; j++) { uv[2 * (i * 151 + j)] = i / 84; uv[2 * (i * 151 + j) + 1] = j / 150; }
            m.geometry.setAttribute('uv', new TH.BufferAttribute(uv, 2)); m.receiveShadow = true; return m;
          };
          shell(1); shell(-1);
          // the hem closes the edge
          const E = (a1, u) => { const x = sheetX(a1, u); return cw(a1, x * x * x - a1 * x, x); }, hem = [];
          for (let i = 0; i < 90; i++) hem.push(E(CU.aHi, i / 90)); for (let i = 0; i < 50; i++) hem.push(E(CU.aHi + ((CU.aLo - CU.aHi) * i) / 50, 1)); for (let i = 0; i < 60; i++) hem.push(E(CU.aLo, 1 - i / 60)); for (let i = 0; i < 50; i++) hem.push(E(CU.aLo + ((CU.aHi - CU.aLo) * i) / 50, 0));
          S.tube(hem, { c: cloth.clone().lerp(S.colour('ink'), S.dark ? 0.0 : 0.25), r: CU.th * 0.72, closed: true, radial: 10, rough: 0.7, coat: 0 });
          // the two folds, their verticals and the cusp on the board
          const foldP = (s, k = 0) => L.seq(70, (i) => { const c = s * Math.sqrt((CU.aHi / 3) * (i / 69) ** 2); return k ? [-2 * c * c * c * CU.sb, -(3 * c * c - CU.a0) * CU.sa, k] : cw(3 * c * c, -2 * c * c * c, c); });
          S.tube([...foldP(-1).reverse(), ...foldP(1).slice(1)], { c: 'c2', r: 0.036, rough: 0.4 });
          const zb = 0.004;
          S._floorZ = -0.16;
          const boardC = S.dark ? pl.clone().lerp(S.colour('ink'), 0.1) : pl.clone().lerp(new TH.Color(1, 1, 1), 0.55);
          { const w = CU.bM * CU.sb + 0.24, y0 = -(CU.aHi - CU.a0) * CU.sa - 0.24, y1 = -(CU.aLo - CU.a0) * CU.sa + 0.24, sh = new TH.Shape(), r = 0.12;
            sh.moveTo(-w + r, y0); sh.lineTo(w - r, y0); sh.quadraticCurveTo(w, y0, w, y0 + r); sh.lineTo(w, y1 - r); sh.quadraticCurveTo(w, y1, w - r, y1); sh.lineTo(-w + r, y1); sh.quadraticCurveTo(-w, y1, -w, y1 - r); sh.lineTo(-w, y0 + r); sh.quadraticCurveTo(-w, y0, -w + r, y0);
            const g = new TH.ExtrudeGeometry(sh, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 3 }); put(S, S.scene, g, S.mat(boardC, { rough: 0.85, coat: 0 }), [0, 0, -0.12]).receiveShadow = false; }   // the wide, faint shadow of the sheet would only blur the cusp
          { const c1 = foldP(-1, zb), c2 = foldP(1, zb), P = [...c1.slice().reverse(), ...c2.slice(1)], sh = new TH.Shape(P.map((p) => new TH.Vector2(p[0], p[1])));
            const m = new TH.Mesh(new TH.ShapeGeometry(sh), S.mat(boardC.clone().lerp(S.colour('c2'), 0.3), { rough: 0.85, coat: 0 })); m.position.z = 0.008; S.add(m);
            S.polyline(P.map((p) => [p[0], p[1], 0.024]), { c: 'c2', w: 3, opacity: 1 }); }
          { const seg = []; for (const s of [-1, 1]) for (let k = 2; k <= 9; k++) { const c = (s * k) / 9; if (3 * c * c > CU.aHi) continue; const p = cw(3 * c * c, -2 * c * c * c, c); seg.push([[p[0], p[1], 0.01], p]); } S.lines(seg, { c: S.colour('c2').clone().lerp(pl, 0.35), w: 1.1, opacity: 1 }); }
          // axes on the board
          const ax = (p, q) => S.arrow(p, [q[0] - p[0], q[1] - p[1], 0], { c: 'muted', r: 0.014, head: 0.16, noShadow: true });
          const yF = -(CU.aHi - CU.a0) * CU.sa, yB = -(CU.aLo - CU.a0) * CU.sa, xR = CU.bM * CU.sb;
          ax([-xR, CU.a0 * CU.sa, 0.025], [xR, CU.a0 * CU.sa, 0.025]); ax([0, yB, 0.025], [0, yF + 0.05, 0.025]);
          S.label(tx`\(b\)`, [xR, CU.a0 * CU.sa, 0.05], { c: 'muted', dx: 8, dy: 16, occlude: true }); S.label(tx`\(a\)`, [0.05, yF + 0.1, 0.05], { c: 'muted', dx: 8, dy: 10, occlude: true });
          S.label(T('cusp', '尖点'), [1.35, CU.a0 * CU.sa + 0.35, 0.02], { small: true, c: 'c2', align: 'middle', occlude: true, to: [0, CU.a0 * CU.sa, 0.01] });
          S.label(T('fold', '折り目'), [2.75, -1.95, 1.75], { small: true, c: 'c2', align: 'middle', occlude: true, to: cw(2.5, foldB(2.5), -Math.sqrt(2.5 / 3)) });
          // the state: a steel ball on the sheet, a plumb line to the knob, and its track
          st.ball = S.sphere([0, 0, 0], 0.13, { c: '#d9dee3', metal: 0.95, rough: 0.14, coat: 0.3 });
          st.plumb = S.lines([], { c: 'hl', w: 1.8, opacity: 0.95 }); st.track = S.lines([], { c: 'hl', w: 3, opacity: 1 }); st.track0 = S.lines([], { c: 'hl', w: 2, opacity: 0.8 });
          st.knob = S.handle([0, 0, 0.12], { c: 'hl', r: 0.12, plane: [[0, 0, 1], [0, 0, 0.12]], bounds: [-3 * CU.sb, 3 * CU.sb, -(3 - CU.a0) * CU.sa, -(-1.5 - CU.a0) * CU.sa],
            onDrag: (p) => { const aa = clamp(CU.a0 - p.y / CU.sa, -1.5, 3), bb = clamp(p.x / CU.sb, -3, 3); st.drag = true; ctx.set('a', aa, true); ctx.set('b', bb, true); go(aa, bb); st.drag = false; return cw(aa, bb, 0).slice(0, 2).concat(0.12); } });
          st.pose = () => {
            const n = sheetN(st.a, st.x), r = 0.13 + CU.th / 2, q = cw(st.a, st.b, st.x), falling = Math.abs(dV(st.x, st.a, st.b)) > 1e-3;
            const c = falling ? [q[0], q[1], q[2] + r] : [q[0] + n[0] * r, q[1] + n[1] * r, q[2] + n[2] * r];
            st.ball.at(c); st.knob.at([q[0], q[1], 0.12]); st.plumb.update([[[q[0], q[1], 0.24], [q[0], q[1], q[2] - CU.th / 2]]]);
            const tr = st.trail, last = tr[tr.length - 1];
            if (!last || Math.hypot(last[0] - st.a, last[1] - st.b, last[2] - st.x) > 0.04) { tr.push([st.a, st.b, st.x]); if (tr.length > 260) tr.shift(); }
            const seg = [], s0 = [], lift = (t) => { const p = cw(...t), m = sheetN(t[0], t[2]), k = m[2] < 0 ? -1 : 1; return [p[0] + k * m[0] * 0.075, p[1] + k * m[1] * 0.075, p[2] + k * m[2] * 0.075]; };
            for (let i = 1; i < tr.length; i++) { seg.push([lift(tr[i - 1]), lift(tr[i])]); s0.push([[tr[i - 1][1] * CU.sb, -(tr[i - 1][0] - CU.a0) * CU.sa, 0.032], [tr[i][1] * CU.sb, -(tr[i][0] - CU.a0) * CU.sa, 0.032]]); }
            st.track.update(seg); st.track0.update(s0);
          };
          S.animate((dt) => {                              // the fall: x' = -V'(x), quick on the scale of the controls
            if (st.goal === undefined || Math.abs(st.goal - st.x) < 1e-3) { if (st.goal !== undefined && st.x !== st.goal) { st.x = st.goal; st.pose(); cuspDots(st, st.a, st.b, st.x); } return false; }
            let h = Math.min(dt, 0.04) * 7; const n = 8; for (let i = 0; i < n; i++) { const g = -dV(st.x, st.a, st.b); st.x += (h / n) * (g + Math.sign(g) * 0.35); if ((st.goal - st.x) * g < 0) { st.x = st.goal; break; } }
            st.pose(); cuspDots(st, st.a, st.b, st.x); return true;
          });
        },
        update() { if (!st.drag) go(a, b, st.a === undefined); },
        fallback() {
          st.flat = true;
          L.setText(st.cap1, T(tx`The control plane. Inside the shaded cusp \(V\) has two valleys, outside one. Drag the gold point across it and back.`, tx`制御平面です。色のついた尖点の内側では \(V\) に谷が 2 つ、外側では 1 つあります。金色の点をドラッグして、横切ってから戻してください。`));
          st.v3.replaceChildren();
          const f = L.fig(st.v3, { x: [-3.2, 3.2], y: [-1.8, 3.1], aspect: 0.8, maxH: 460, xlabel: tx`\(b\)`, ylabel: tx`\(a\)` });
          const C = (s) => L.seq(60, (i) => { const c = (s * i) / 59; return [2 * c * c * c, 3 * c * c]; }); f.poly([...C(-1).reverse(), ...C(1).slice(1)], { c: 'c2', fo: 0.2, w: 2 });
          f.handle(b, a, { c: 'hl', label: T('controls', '制御'), bounds: [-3, 3, -1.5, 3], onDrag: (p, q) => { ctx.set('a', q, true); ctx.set('b', p, true); go(q, p, true); } });
          go(a, b, true);
        },
      });
      if (!st.__v3 && !st.flat) { st.goal = st.x; cuspSide(ctx, st, a, b, st.x); cuspDots(st, a, b, st.x); cuspRead(ctx, a, b, st.x); }
    },
  };

  /* ================= 2. Zeeman's machine: a card disc and two rubber bands ================= */
  // heights above the board, in disc radii: washer, disc, the two bands on the peg
  const ZG = { disc0: 0.05, disc1: 0.15, zA: 0.27, zC: 0.38, post: 0.052, bw: 0.085, bt: 0.05, x: [2.2, 5.2], y: [-1.6, 1.6] };
  const MK = 96;
  /* the closed loop of a rubber band round two posts at p and q with radii r1, r2; when it is slack the two strands bow outward and keep
     their natural length. Returns MK centerline points and the outward normals in the plane. */
  function loopPath(p, q, r1, r2, L0) {
    const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.max(1e-6, Math.hypot(dx, dy)), al = Math.atan2(dy, dx), g = Math.acos(clamp((r1 - r2) / l, -1, 1)), out = [];
    const bow = l < L0 ? (2 / PI) * Math.sqrt(l * (L0 - l)) : 0, k = 16, m = MK / 2 - k;
    const arc = (c, r, a0, a1) => { for (let i = 0; i < k; i++) { const a = a0 + ((a1 - a0) * i) / (k - 1); out.push([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), Math.cos(a), Math.sin(a)]); } };
    const strand = (a, from, to) => { const n = [Math.cos(a), Math.sin(a)]; for (let i = 1; i <= m; i++) { const s = i / (m + 1), h = bow * Math.sin(PI * s); out.push([from[0] + (to[0] - from[0]) * s + n[0] * h, from[1] + (to[1] - from[1]) * s + n[1] * h, n[0], n[1]]); } };
    const at = (c, r, a) => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
    arc(q, r2, al - g, al + g); strand(al + g, at(q, r2, al + g), at(p, r1, al + g)); arc(p, r1, al + g, al + TAU - g); strand(al - g, at(p, r1, al - g), at(q, r2, al - g));
    return out;
  }
  function bandMesh(S, color) {                        // a rounded rectangular strip that thins as it stretches (constant volume)
    const TH = S.THREE, K = 12, geo = new TH.BufferGeometry(), pos = new Float32Array(MK * K * 3), idx = [];
    for (let i = 0; i < MK; i++) for (let j = 0; j < K; j++) { const a = i * K + j, b = i * K + ((j + 1) % K), c = ((i + 1) % MK) * K + j, d = ((i + 1) % MK) * K + ((j + 1) % K); idx.push(a, c, b, b, c, d); }
    geo.setIndex(idx); geo.setAttribute('position', new TH.BufferAttribute(pos, 3));
    const mesh = new TH.Mesh(geo, S.mat(color, { rough: 0.62, coat: 0.12, coatRough: 0.5 })); mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false; S.add(mesh);
    mesh.set = (p, q, r1, r2, z) => {
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]), lam = Math.max(1, l / ZM.L0), w = ZG.bw / Math.sqrt(lam), t = ZG.bt / Math.sqrt(lam), P = loopPath(p, q, r1 + t / 2, r2 + t / 2, ZM.L0);
      for (let i = 0; i < MK; i++) for (let j = 0; j < K; j++) { const a = (TAU * (j + 0.5)) / K, c = Math.cos(a), s = Math.sin(a), u = Math.sign(c) * Math.pow(Math.abs(c), 0.5) * t / 2, h = Math.sign(s) * Math.pow(Math.abs(s), 0.5) * w / 2, k = 3 * (i * K + j); pos[k] = P[i][0] + P[i][2] * u; pos[k + 1] = P[i][1] + P[i][3] * u; pos[k + 2] = z + h; }
      geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
    };
    return mesh;
  }
  function pencil(S, parent) {                         // hexagonal, point down on the paper; radius 0.115 = 7 mm when the disc is 6 cm across
    const TH = S.THREE, R = 0.12, ap = R * Math.cos(PI / 6), cone = 0.62, len = 2.5, N = 96, hex = (f) => ap / Math.cos(((f % (PI / 3)) + PI / 3) % (PI / 3) - PI / 6);
    const wood = S.mat('#dcb684', { rough: 0.75, coat: 0 }), lead = S.mat('#34363b', { rough: 0.4, metal: 0.3 }), paint = S.mat('#d99a1c', { rough: 0.3, coat: 0.8 }), tin = S.mat('#c8ccd0', { metal: 0.95, rough: 0.24 }), rub = S.mat('#d98a86', { rough: 0.8, coat: 0 });
    const surf = (f, nu, nv, mat) => { const g = new TH.BufferGeometry(), p = [], id = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) p.push(...f(i / nu, (TAU * j) / nv)); for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; id.push(a, a + 1, b, b, a + 1, b + 1); } g.setAttribute('position', new TH.Float32BufferAttribute(p, 3)); g.setIndex(id); g.computeVertexNormals(); return put(S, parent, g, mat); };
    const rc = (z) => (z / cone) * R, zl = 0.12;
    surf((u, f) => { const z = zl * u, r = Math.max(0.004, rc(z)); return [r * Math.cos(f), r * Math.sin(f), z]; }, 4, 32, lead);
    surf((u, f) => { const h = hex(f), z1 = (h / R) * cone, z = zl + (z1 - zl) * u, r = rc(z); return [r * Math.cos(f), r * Math.sin(f), z]; }, 10, N, wood);   // the cone runs into the hexagon in scallops
    surf((u, f) => { const h = hex(f), z1 = (h / R) * cone; return [h * Math.cos(f), h * Math.sin(f), z1 + (len - z1) * u]; }, 1, N, Object.assign(paint, { flatShading: false }));
    latheZ(S, parent, [[0.1, len - 0.02], [0.122, len], [0.122, len + 0.05], [0.114, len + 0.065], [0.122, len + 0.08], [0.122, len + 0.13], [0.114, len + 0.145], [0.122, len + 0.16], [0.122, len + 0.26], [0.1, len + 0.265]], tin);
    latheZ(S, parent, [[0.108, len + 0.24], [0.108, len + 0.42], [0.095, len + 0.47], [0.06, len + 0.49], [0, len + 0.495]], rub);
    return (z) => Math.min(ap, rc(z));                 // radius at height z, for the loop round it
  }
  const pushPin = (S, parent, x, y, z0, color) => {    // the plastic body of a push pin, 0.42 high, waist radius ZG.post
    const m = S.mat(color, { rough: 0.22, coat: 0.9 }), w = ZG.post;
    return latheZ(S, parent, [[0, z0], [0.105, z0], [0.112, z0 + 0.012], [0.112, z0 + 0.03], [0.1, z0 + 0.042], [w, z0 + 0.055], [w, z0 + 0.3], [0.085, z0 + 0.315], [0.098, z0 + 0.335], [0.098, z0 + 0.375], [0.085, z0 + 0.395], [0, z0 + 0.4]], m, x, y, 40);
  };

  // marching squares for E'(theta; y) = 0 at fixed x: the equilibrium curve, split by stability
  function zSection(x, ny = 71, nt2 = 145) {
    const Y = (i) => ZG.y[0] + ((ZG.y[1] - ZG.y[0]) * i) / (ny - 1), Th = (j) => -PI + (TAU * j) / (nt2 - 1), G = []; for (let i = 0; i < ny; i++) { G.push([]); for (let j = 0; j < nt2; j++) G[i].push(zE(Th(j), x, Y(i))[1]); }
    const out = [[], []];
    for (let i = 0; i + 1 < ny; i++) for (let j = 0; j + 1 < nt2; j++) {
      const g = [G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]], c = [[Y(i), Th(j)], [Y(i + 1), Th(j)], [Y(i + 1), Th(j + 1)], [Y(i), Th(j + 1)]], p = [];
      for (let k = 0; k < 4; k++) { const a = g[k], b = g[(k + 1) % 4]; if (a < 0 !== b < 0) { const s = a / (a - b), u = c[k], w = c[(k + 1) % 4]; p.push([u[0] + (w[0] - u[0]) * s, u[1] + (w[1] - u[1]) * s]); } }
      if (p.length === 2) { const m = [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2]; out[zE(m[1], x, m[0])[2] > 0 ? 0 : 1].push(p); }
    }
    return out;
  }
  const deg = (t) => wrap(t) / DEG;
  function zSide(st, x, y) {
    st.g1.replaceChildren(); st.g2.replaceChildren();
    const eq = zEq(x, y), pts = L.seq(361, (i) => { const t = -PI + (TAU * i) / 360; return [t / DEG, zE(t, x, y)[0]]; }), mx = Math.max(...pts.map((p) => p[1])), mn = Math.min(...pts.map((p) => p[1])), pad = (mx - mn) * 0.16;
    const f = L.fig(st.g1, { x: [-190, 190], y: [mn - pad, mx + pad], aspect: 0.56, maxH: 270, xlabel: T(tx`angle of the peg \(\theta\) (°)`, tx`ペグの角度 \(\theta\)（°）`), ylabel: T('energy in the bands', 'ゴムのエネルギー'), ticksX: [-180, -90, 0, 90, 180].map((t) => [t, String(t).replace('-', '−')]) });
    f.line(pts, { c: 'c1', w: 2.6 }); eq.forEach(([t, s]) => f.dot(deg(t), zE(t, x, y)[0], { c: s ? 'c1' : 'c2', r: 4.5, hollow: !s, layer: 'main' }));
    const g = L.fig(st.g2, { x: ZG.y, y: [-180, 180], aspect: 0.56, maxH: 270, xlabel: T(tx`pencil position \(y\), at \(x=${nt(x)}\)`, tx`鉛筆の位置 \(y\)（\(x=${nt(x)}\) のとき）`), ylabel: tx`\(\theta\) (°)`, ticksY: [-180, -90, 0, 90, 180].map((t) => [t, String(t).replace('-', '−')]) });
    if (st.secX !== x) { st.sec = zSection(x); st.secX = x; }
    st.sec[0].forEach((s) => g.seg([s[0][0], s[0][1] / DEG], [s[1][0], s[1][1] / DEG], { c: 'c1', w: 2.6 })); st.sec[1].forEach((s) => g.seg([s[0][0], s[0][1] / DEG], [s[1][0], s[1][1] / DEG], { c: 'c2', w: 1.6 }));
    st.f1 = f; st.f2 = g; return eq;
  }
  function zDots(st) {
    if (!st.f1) return; st.f1.clear('over'); st.f1.dot(deg(st.th), zE(st.th, st.x, st.y)[0], { c: 'hl', r: 7, layer: 'over' }); st.f2.clear('over'); st.f2.dot(st.y, deg(st.th), { c: 'hl', r: 7, layer: 'over' });
  }
  function zRead(ctx, st, eq) {
    const n = eq.filter((r) => r[1]).length, lA = band(st.goal, ...ZM.A)[0], lC = band(st.goal, st.x, st.y)[0];
    ctx.readout([
      { k: T('resting angles', '静止できる角度'), v: n === 2 ? T('2', '2 つ') : T('1', '1 つ'), tone: 'key' },
      { k: T(tx`disc angle \(\theta\)`, tx`円板の角度 \(\theta\)`), v: `${fmt(deg(st.goal), 1)}°`, tone: 'key' },
      { k: T(tx`pencil at \((x,y)\)`, tx`鉛筆の位置 \((x,y)\)`), v: tx`\((${nt(st.x)},\ ${nt(st.y)})\)` },
      { k: T('band to the pin: length', 'ピン側のゴムの長さ'), v: fmt(lA, 2) }, { k: T('band to the pencil: length', '鉛筆側のゴムの長さ'), v: lC < ZM.L0 ? T('slack', 'たるみ') : fmt(lC, 2) },
      { k: T('jumps so far', 'これまでの跳躍'), v: String(st.jumps || 0), tone: st.jumps ? 'warn' : undefined },
    ], n === 2 ? T('Inside the curve the energy has two valleys. The disc stays in the one it is in, even when the other is deeper.', '曲線の内側ではエネルギーに谷が 2 つあります。もう一方の方が深くても、円板はいまいる谷にとどまります。')
      : T('Outside the curve there is one valley. Entering the curve changes nothing you can see; leaving it on the far side makes the disc snap over.', '曲線の外側では谷は 1 つです。曲線に入っても見た目には何も起こりません。反対側から出ると、円板がぱたんと回ります。'));
  }
  D['cat-zeeman'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame);
        const row = L.h('div', 'lab-row', st.frame), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
        L.h('p', 'lab-cap', c1, T(tx`Energy stored in the two bands for every angle of the disc, with the pencil where it is. The gold dot is the disc.`, tx`いまの鉛筆の位置で、円板の各角度に対して 2 本のゴムがためるエネルギーです。金色の点が円板です。`));
        st.g1 = L.h('div', '', c1);
        L.h('p', 'lab-cap', c2, T(tx`Resting angles as the pencil moves across, at the present \(x\). Where the curve doubles back, the disc has to jump.`, tx`いまの \(x\) で鉛筆を横に動かしたときの静止角です。曲線が折り返すところで、円板は跳ばなければなりません。`));
        st.g2 = L.h('div', '', c2);
        st.bar = L.h('div', '', st.frame); st.leg = L.h('div', '', st.frame);
        L.legend(st.leg, [{ c: 'c1', label: T('stable rest', '安定な静止') }, { c: 'c2', label: T('unstable rest', '不安定な静止') }, { c: 'hl', kind: 'dot', label: T('the disc now', 'いまの円板') }]);
        st.th = undefined; st.jumps = 0; st.secX = undefined;
      }
      const go = (x, y, inst) => {
        const first = st.th === undefined; if (first) st.th = zFollow(1.2, x, -1.6);
        if (first) { let t = st.th; for (let i = 0; i <= 40; i++) t = zFollow(t, x, -1.6 + ((y + 1.6) * i) / 40); st.th = t; }
        st.x = x; st.y = y; const old = st.goal ?? st.th; st.goal = zFollow(old, x, y);
        if (!first && Math.abs(wrap(st.goal - old)) > 0.6) st.jumps++;
        if (inst || first || st.flat || !st.S || st.S.reduced()) st.th = st.goal;
        const eq = zSide(st, x, y); st.pose?.(); zDots(st); zRead(ctx, st, eq); st.S?.invalidate();
      };
      st.anim?.stop(); st.bar.replaceChildren();
      const ph = Math.asin(clamp(v.py / 1.6, -1, 1));
      st.anim = L.animator(st.bar, (dt, t) => { if (t <= 0) return true; const y = 1.6 * Math.sin(ph + (TAU * Math.min(t, 20)) / 10); ctx.set('py', y, true); go(st.x, y); return t < 20; }, { autoplay: false, once: true, duration: 20, initialT: 0, playLabel: T('Move the pencil across and back', '鉛筆を往復させる') });
      const phone = (ctx.host.clientWidth || 900) < 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.86 : 0.52, maxH: 560, camera: phone ? [2.6, -12.4, 13.4] : [2.1, -7.5, 8.3], target: [0.7, -0.1, 0.1], fov: phone ? 29.5 : 33, scale: 5, maxPolar: 1.45,
        label: T('3D model of a catastrophe machine: a card disc held by two rubber bands. Drag the pencil.', '2 本の輪ゴムで支えられた厚紙の円板、カタストロフィー機械の 3D モデル。鉛筆をドラッグできます。'),
        init(S) {
          st.flat = false; st.S = S; S.backdrop(); const TH = S.THREE;
          L.setText(st.cap1, T(tx`The machine: a card disc free to turn on a brass fastener, one band from its peg to the red pin, another to the pencil. Drag the pencil slowly across the shaded region and back. Lengths are in disc radii: natural length of each band \(2\), pin at distance \(4\).`, tx`真鍮の割りピンで自由に回る厚紙の円板と、ペグから赤いピンへ、もう 1 本はペグから鉛筆へ渡した輪ゴムです。色のついた領域を横切るように鉛筆をゆっくりドラッグし、戻してください。長さは円板の半径を単位とし、ゴムの自然長はどちらも \(2\)、ピンまでの距離は \(4\) です。`));
          const noise = S.noise.fbm3;
          const kraftT = S.canvasTexture(512, 256, (u, w) => { const n = noise(u * 60, w * 9, 1, 4), m = noise(u * 9, w * 6, 5, 3), k = 0.86 + 0.16 * (n - 0.5) + 0.12 * (m - 0.5) + (noise(u * 200, w * 200, 9, 1) > 0.86 ? -0.05 : 0); return [201 * k, 164 * k, 118 * k]; });
          const flute = (n) => { const t = S.canvasTexture(96, 48, (u, w) => { const y = 1 - w, c = 0.5 + 0.33 * Math.sin(TAU * u), d = Math.abs(y - c) / Math.sqrt(1 + 1.2 * Math.cos(TAU * u) ** 2), on = y < 0.1 || y > 0.9 || d < 0.07; const k = on ? 1 : 0.34 + 0.12 * y; return [196 * k, 158 * k, 112 * k]; }); t.repeat.set(n, 1); return t; };
          const kraft = S.mat('#ffffff', { map: kraftT, rough: 0.9, coat: 0 }), edgeX = S.mat('#ffffff', { map: flute(64), rough: 0.9, coat: 0 }), edgeY = S.mat('#ffffff', { map: flute(28), rough: 0.9, coat: 0 });
          put(S, S.scene, new TH.BoxGeometry(10.6, 4.5, 0.18), [edgeY, edgeY, edgeX, edgeX, kraft, kraft], [0.72, 0, -0.09]);
          // the sheet of squared paper under the pencil, taped at its corners
          const px0 = 1.95, px1 = 5.72, pw = px1 - px0, ph2 = 3.86;
          const paper = S.canvasTexture(1024, 1048, (u, w) => { const X = px0 + u * pw, Y = ph2 / 2 - w * ph2, near = (z, s) => Math.abs(z / s - Math.round(z / s)) * s, g = Math.min(near(X, 0.25), near(Y, 0.25)), G = Math.min(near(X, 1), near(Y, 1)); const base = 248 + 5 * (noise(u * 80, w * 80, 2, 2) - 0.5); if (G < 0.009) return [140, 170, 200]; if (g < 0.0055) return [196, 212, 226]; return [base, base - 2, base - 8]; });
          put(S, S.scene, new TH.BoxGeometry(pw, ph2, 0.008), S.mat('#ffffff', { map: paper, rough: 0.85, coat: 0 }), [(px0 + px1) / 2, 0, 0.004], false);
          for (const [x, y, r] of [[px0 + 0.1, 1.86, -0.7], [px1 - 0.1, 1.86, 0.7], [px0 + 0.1, -1.86, 0.7], [px1 - 0.1, -1.86, -0.7]]) { const t = put(S, S.scene, new TH.BoxGeometry(0.62, 0.22, 0.004), S.mat('#e9dfb8', { rough: 0.35, coat: 0.5, opacity: 0.72, depthWrite: true }), [x, y, 0.011], false); t.rotation.z = r; }
          const C = zCurve(), sh = new TH.Shape(C.map((p) => new TH.Vector2(p[0], p[1])));
          const fill = new TH.Mesh(new TH.ShapeGeometry(sh), S.mat('#f2d9a8', { rough: 0.85, coat: 0 })); fill.position.z = 0.0095; fill.receiveShadow = true; S.add(fill);
          S.polyline([...C, C[0]].map((p) => [p[0], p[1], 0.014]), { c: '#b4491f', w: 3, opacity: 1 });
          st.track = S.lines([], { c: '#4b4f57', w: 2, opacity: 0.85 }); st.tr = [];
          // the disc: thick card with a printed scale, on a washer, held by a brass fastener
          const disc = st.disc = grp(S), RD = 1.17;
          const face = S.canvasTexture(768, 768, (u, w) => { const X = (u - 0.5) * 2 * RD, Y = (0.5 - w) * 2 * RD, r = Math.hypot(X, Y), a = Math.atan2(Y, X) / DEG, k = 0.97 + 0.05 * (noise(u * 70, w * 70, 3, 3) - 0.5);
            let c = [238, 233, 220]; const t10 = Math.abs(a / 10 - Math.round(a / 10)) * 10 * DEG * r, big = Math.abs(a / 90 - Math.round(a / 90)) * 90 * DEG * r;
            if (r < 0.84 && r > 0.815) c = [58, 92, 130]; if (r <= 0.815 && r > 0.75 && t10 < 0.011) c = [58, 92, 130]; if (r <= 0.815 && r > 0.66 && big < 0.013) c = [58, 92, 130];
            if (r < 0.62 && r > 0.2 && Math.abs(Y) < 0.05 * (0.62 - r) / 0.42 + 0.012 && X > 0) c = [176, 58, 46]; return [c[0] * k, c[1] * k, c[2] * k]; });
          const rimT = flute(46), dm = put(S, disc, new TH.CylinderGeometry(RD, RD, ZG.disc1 - ZG.disc0, 128), [S.mat('#ffffff', { map: rimT, rough: 0.9, coat: 0 }), S.mat('#ffffff', { map: face, rough: 0.7, coat: 0.1 }), kraft], [0, 0, (ZG.disc0 + ZG.disc1) / 2]);
          { const uv = dm.geometry.attributes.uv, ps = dm.geometry.attributes.position, nn = dm.geometry.attributes.normal; for (let i = 0; i < uv.count; i++) if (nn.getY(i) > 0.5) uv.setXY(i, 0.5 + ps.getX(i) / (2 * RD), 0.5 - ps.getZ(i) / (2 * RD)); uv.needsUpdate = true; }   // top cap: print aligned with the peg at angle 0
          dm.rotation.x = PI / 2;
          pushPin(S, disc, 1, 0, ZG.disc1, '#3f6fa8');
          const steel = S.mat('#cdd2d7', { metal: 0.95, rough: 0.25 }), brass = S.mat('#cfa03f', { metal: 0.95, rough: 0.22 });
          latheZ(S, S.scene, [[0.06, 0], [0.2, 0], [0.2, ZG.disc0], [0.06, ZG.disc0]], steel);
          latheZ(S, S.scene, [[0, 0.215], [0.05, 0.213], [0.11, 0.2], [0.145, 0.18], [0.155, 0.163], [0.15, 0.1515], [0.0, 0.1505]], brass);
          // the fixed pin, raised on a square of the same card
          { const m = put(S, S.scene, new TH.BoxGeometry(0.56, 0.56, ZG.disc1), [S.mat('#ffffff', { map: flute(5), rough: 0.9, coat: 0 }), S.mat('#ffffff', { map: flute(5), rough: 0.9, coat: 0 }), S.mat('#ffffff', { map: flute(5), rough: 0.9, coat: 0 }), S.mat('#ffffff', { map: flute(5), rough: 0.9, coat: 0 }), kraft, kraft], [ZM.A[0], 0, ZG.disc1 / 2]); m.rotation.z = 0.12; }
          pushPin(S, S.scene, ZM.A[0], 0, ZG.disc1, '#c23b2e');
          st.bA = bandMesh(S, '#c08a4e'); st.bC = bandMesh(S, '#2f7f86');
          // the pencil is the handle
          const pen = st.pen = grp(S), rad = pencil(S, pen); st.rPen = rad(ZG.zC) + 0.004;
          pen.userData.handle = { plane: [[0, 0, 1], [0, 0, ZG.zC]], onDrag: (p) => { if (!st.grab) st.grab = [p.x - st.x, p.y - st.y]; const x = clamp(p.x - st.grab[0], ...ZG.x), y = clamp(p.y - st.grab[1], ...ZG.y); ctx.set('px', x, true); ctx.set('py', y, true); go(x, y); return [x, y, 0]; } };
          for (const e of ['pointerup', 'pointercancel']) S.canvas.addEventListener(e, () => { st.grab = null; });
          pen.at = () => pen; S.handles.push(pen);
          S.label(T('fixed pin', '固定ピン'), [ZM.A[0], 0.75, 0.3], { small: true, align: 'middle', to: [ZM.A[0], 0, 0.5] });
          if (!phone) S.label(T('catastrophe curve', 'カタストロフィー曲線'), [4.95, -1.18, 0.05], { small: true, c: S.dark ? '#ffb48c' : '#8f3a18', align: 'middle', to: [4.315, -0.584, 0.02] });
          st.pose = () => {
            const P = [Math.cos(st.th), Math.sin(st.th)], c = [st.x, st.y]; disc.rotation.z = st.th; pen.position.set(st.x, st.y, 0.012);
            st.bA.set(P, ZM.A, ZG.post, ZG.post, ZG.zA); st.bC.set(P, c, ZG.post, st.rPen, ZG.zC);
            const t = st.tr, z = t[t.length - 1]; if (!z || Math.hypot(z[0] - st.x, z[1] - st.y) > 0.03) { t.push([st.x, st.y]); if (t.length > 300) t.shift(); st.track.update(t.slice(1).map((p, i) => [[...t[i], 0.016], [...p, 0.016]])); }
            S.invalidate();
          };
          S.animate((dt) => {                              // the disc turns downhill in energy: theta' = -E'(theta), quick next to the hand
            if (st.goal === undefined) return false; const d = wrap(st.goal - st.th);
            if (Math.abs(d) < 2e-3) { if (st.th !== st.goal) { st.th = st.goal; st.pose(); zDots(st); } return false; }
            const n = 6, h = (Math.min(dt, 0.04) * 6) / n; for (let i = 0; i < n; i++) { const g = -zE(st.th, st.x, st.y)[1], s = Math.sign(g) || Math.sign(d), k = h * (g + 0.25 * s); if (Math.abs(wrap(st.goal - st.th)) <= Math.abs(k)) { st.th = st.goal; break; } st.th = wrap(st.th + k); }
            st.pose(); zDots(st); return true;
          });
        },
        update() { if (st.x === undefined || Math.abs(st.x - v.px) > 0.006 || Math.abs(st.y - v.py) > 0.006 || !st.f1) go(v.px, v.py); else { const eq = zSide(st, st.x, st.y); st.pose(); zDots(st); zRead(ctx, st, eq); } },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          L.setText(st.cap1, T(tx`The machine from above: the disc, the pin on the left, the two bands and the point where the pencil holds the second one. Drag that gold point across the shaded region and back. Lengths are in disc radii: natural length of each band \(2\), pin at distance \(4\).`, tx`機械を真上から見た図です。円板、左のピン、2 本のゴム、そして 2 本目を持つ鉛筆の位置を示します。金色の点を、色のついた領域を横切るようにドラッグし、戻してください。長さは円板の半径を単位とし、ゴムの自然長は \(2\)、ピンまでの距離は \(4\) です。`));
          const f = L.fig(st.v3, { x: [-4.6, 5.8], y: [-1.95, 1.95], equal: true, axes: false, grid: false, maxH: 380 });
          f.poly(zCurve().map((p) => [p[0], p[1]]), { c: 'c2', fo: 0.2, w: 2 }); f.circle(0, 0, 1.17, { c: 'muted', w: 1.5, layer: 'under' });
          st.pose = () => { f.clear('main'); f.poly(zCurve().map((p) => [p[0], p[1]]), { c: 'c2', fo: 0.2, w: 2 }); f.circle(0, 0, 1.17, { c: 'muted', w: 1.5 }); const P = [Math.cos(st.th), Math.sin(st.th)]; f.seg(ZM.A, P, { c: 'c4', w: 3 }); f.seg(P, [st.x, st.y], { c: 'c3', w: 3 }); f.dot(...ZM.A, { c: 'c2', r: 6, layer: 'main' }); f.dot(...P, { c: 'c1', r: 6, layer: 'main' }); f.dot(0, 0, { c: 'ink', r: 3, layer: 'main' }); };
          f.handle(v.px, v.py, { c: 'hl', label: T('pencil', '鉛筆'), bounds: [...ZG.x, ...ZG.y], onDrag: (p, q) => { ctx.set('px', p, true); ctx.set('py', q, true); go(p, q, true); } });
          go(v.px, v.py, true);
        },
      });
      if (!st.__v3 && !st.flat) go(v.px, v.py, true);
    },
  };

  /* ================= 3. the bright curve in a cup, and the sheet of rays above it ================= */
  const CC = { wall: 0.4, Rin: 1, Rout: 1.105, base: -0.86, h0: 0.76, dh: 1.2 };   // cup radii; the lifted ray at offset d has height lift * (h0 + dh (d + m) / 2m), m the half width of the sheet
  const liftZ = (d, lift, m) => 0.006 + lift * (CC.h0 + (CC.dh * (d + m)) / (2 * m));
  const spanOf = (s) => Math.min(litHalf(s) - 0.03, 2.4);
  function brightness(N, s, phi, n) {                  // light per area on the coffee: rays spread evenly along their chords (a low sun and a vertical wall)
    const G = new Float32Array(N * N), m = litHalf(s) - 1e-3; let tot = 0;
    for (let i = 0; i < n; i++) {
      const R = ray(phi + PI - m + (2 * m * (i + 0.5)) / n, s, phi), st = 1.3 / (N / 2), k = Math.ceil(R.chord / st), w = R.w; tot += w;
      for (let j = 0; j < k; j++) { const t = (j + 0.5) * st, x = (R.Q[0] + t * R.r[0] + 1) * N / 2 - 0.5, y = (1 - R.Q[1] - t * R.r[1]) * N / 2 - 0.5, a = Math.floor(x), b = Math.floor(y); if (a < 0 || b < 0 || a + 1 >= N || b + 1 >= N) continue; const fx = x - a, fy = y - b, q = b * N + a; G[q] += w * (1 - fx) * (1 - fy); G[q + 1] += w * fx * (1 - fy); G[q + N] += w * (1 - fx) * fy; G[q + N + 1] += w * fx * fy; }
    }
    const c = (N * N) / tot / 520; for (let i = 0; i < G.length; i++) G[i] *= c; return G;
  }
  function cupSide(ctx, st, v, X, hits) {
    st.g1.replaceChildren(); st.g2.replaceChildren();
    const s = v.s, phi = v.az * DEG, m = spanOf(s), F = (d) => pathLen(d, X, s, phi), pts = L.sample(-m, m, 260, F), ys = pts.map((p) => p[1]), lo = Math.min(...ys), hi = Math.max(...ys), pad = (hi - lo) * 0.14;
    const f = L.fig(st.g1, { x: [-m, m], y: [lo - pad, hi + pad], aspect: 0.58, maxH: 260, xlabel: T(tx`wall point \(\theta\) (radians from the middle)`, tx`壁の点 \(\theta\)（中央からのラジアン）`), ylabel: T(tx`path length \(F(\theta)\)`, tx`光路長 \(F(\theta)\)`) });
    f.line(pts, { c: 'c1', w: 2.6 }); hits.forEach((h) => { f.dot(h.d, F(h.d), { c: 'hl', r: 6 }); });
    // brightness along the line through X square to the light
    const n = [-Math.sin(phi), Math.cos(phi)], a0 = [Math.cos(phi), Math.sin(phi)], ax = X[0] * a0[0] + X[1] * a0[1], w = Math.sqrt(Math.max(0.05, 1 - ax * ax)) * 0.985, c = X[0] * n[0] + X[1] * n[1];
    const I = L.seq(261, (i) => { const y = -w + (2 * w * i) / 260; const r = raysThrough([ax * a0[0] + y * n[0], ax * a0[1] + y * n[1]], s, phi, 160); return [y, r.reduce((q, z) => q + z.w, 0)]; }), top = Math.min(9, Math.max(1.5, ...I.map((q) => q[1])));
    const g = L.fig(st.g2, { x: [-1, 1], y: [0, top], aspect: 0.58, maxH: 260, xlabel: T('position across the light', '光に垂直な方向の位置'), ylabel: T('brightness', '明るさ') });
    const clip = I.map(([y, q]) => [y, Math.min(top, q)]); g.area(clip, { c: 'c2', base: 0, fo: 0.18 }); g.line(clip, { c: 'c2', w: 2.2 });
    g.dot(c, Math.min(top, hits.reduce((q, z) => q + z.w, 0)), { c: 'hl', r: 6.5 });
  }
  D['cat-caustic'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, s = v.s, phi = v.az * DEG, X = [v.px, v.py]; { const r = Math.hypot(...X); if (r > 0.93) { X[0] *= 0.93 / r; X[1] *= 0.93 / r; } }
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        L.h('p', 'lab-cap', st.c2, T(tx`Length of the path from the source to the wall point \(\theta\) and on to the gold point. Light takes the stationary paths: one gold dot for each ray.`, tx`光源から壁の点 \(\theta\) を経て金色の点に至る道のりです。光は停留する道だけを通ります。金色の点 1 つが 1 本の光線です。`));
        st.g1 = L.h('div', '', st.c2);
        L.h('p', 'lab-cap', st.c2, T('Brightness along a line across the cup through the gold point. It is infinite at the caustic in ray optics, and is cut off here.', '金色の点を通り、カップを横切る直線に沿った明るさです。光線の理論では火線の上で無限大になるので、ここでは上を切って描いています。'));
        st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
        L.legend(st.leg, [{ c: 'hl', kind: 'dot', label: T('the chosen point and its rays', '選んだ点とそこを通る光線') }, { c: 'c2', label: T('the fold of the sheet, and the caustic below it', 'シートの折り目と、その真下の火線') }]);
      }
      const upd = () => {
        const hits = st.hits = raysThrough(st.X, s, phi); cupSide(ctx, st, v, st.X, hits);
        const ncusp = 1 / (2 - (s < 1e-6 ? 0 : 1 / (1 + 1 / s)));
        ctx.readout([
          { k: T('rays through the point', '点を通る光線'), v: String(hits.length), tone: 'key' },
          { k: T(tx`the point \((x,y)\)`, tx`点 \((x,y)\)`), v: tx`\((${nt(st.X[0])},\ ${nt(st.X[1])})\)` },
          { k: T('path lengths', '光路長'), v: hits.map((h) => nt(pathLen(h.d, st.X, s, phi), 3)).join(', ') || 'n/a' },
          { k: T('tip of the caustic, from the wall', '火線の先端の、壁からの距離'), v: fmt(ncusp, 3) },
          { k: T('light source', '光源'), v: s < 1e-6 ? T('parallel light', '平行光線') : T(`${nt(1 / s)} radii away`, `半径の ${nt(1 / s)} 倍の距離`) },
        ], s < 1e-6 ? T(tx`Parallel light gives half a nephroid, with its tip halfway between the wall and the center.`, tx`平行光線では腎臓形（ネフロイド）の半分になり、先端は壁と中心のちょうど中間にあります。`)
          : s > 0.995 ? T(tx`With the lamp on the rim the caustic is a cardioid, with its tip two thirds of a radius from the wall.`, tx`ランプが縁にあると火線は心臓形（カージオイド）になり、先端は壁から半径の 3 分の 2 のところにあります。`)
            : T('Bringing the lamp closer moves the tip away from the wall, from the nephroid toward the cardioid.', 'ランプを近づけると先端は壁から離れ、ネフロイドからカージオイドへ変わっていきます。'));
      };
      st.X = X;
      const phone = (ctx.host.clientWidth || 900) < 520;
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 1.15 : 1.02, maxH: 640, camera: [2.3, -4.75, 4.05], target: [0.02, 0.0, 0.6], fov: 34.5, scale: 2.2, maxPolar: 1.5,
        label: T('3D cup of coffee with the bright caustic on its surface and the sheet of lifted rays above. Drag to rotate.', 'コーヒーの表面の明るい火線と、その上に持ち上げた光線のシートの 3D 図。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; st.S = S; S.backdrop(); const TH = S.THREE;
          L.setText(st.cap1, T(tx`Light from one side is reflected once by the round wall and lands on the coffee. Raise the slider: every ray climbs to a height set by its wall point \(\theta\), and the rays form a sheet whose fold hangs exactly above the bright curve. Drag the gold point; the thread above it meets the sheet once for each ray. Only light reflected once is drawn.`, tx`片側から来た光が丸い壁で 1 回反射し、コーヒーの表面に届きます。スライダーを上げると、各光線は壁の点 \(\theta\) に応じた高さまで昇り、1 枚のシートになります。その折り目は明るい曲線の真上にあります。金色の点をドラッグしてください。上に伸びる糸がシートと交わる回数が、光線の本数です。1 回だけ反射した光を描いています。`));
          const glaze = S.mat('#355a72', { rough: 0.26, coat: 0.9 }), white = S.mat('#efe9dc', { rough: 0.3, coat: 0.8 }), clay = S.mat('#a9764f', { rough: 0.8, coat: 0 });
          const { Rin, Rout, wall, base } = CC, rm = (Rin + Rout) / 2, rr = (Rout - Rin) / 2, arc = (cx, cz, r, a0, a1, n = 10) => L.seq(n + 1, (i) => { const a = a0 + ((a1 - a0) * i) / n; return [cx + r * Math.cos(a), cz + r * Math.sin(a)]; });
          latheZ(S, S.scene, [[Rin, -0.3], [Rin, wall - rr], ...arc(rm, wall - rr, rr, PI, PI * 0.5, 8)], white, 0, 0, 128).castShadow = false;
          latheZ(S, S.scene, [...arc(rm, wall - rr, rr, PI * 0.5, 0, 8), [Rout, base + 0.3], ...arc(Rout - 0.26, base + 0.3, 0.26, 0, -PI * 0.42, 10)], glaze, 0, 0, 128);
          latheZ(S, S.scene, [[Rout - 0.26 + 0.26 * Math.cos(-PI * 0.42), base + 0.3 + 0.26 * Math.sin(-PI * 0.42)], [0.8, base - 0.02], [0.78, base - 0.05], [0.7, base - 0.05], [0.68, base + 0.02], [0, base + 0.03]], clay, 0, 0, 96);
          { const hp = (u) => { const a = -PI * 0.5 + PI * u, x = Rout - 0.02 + 0.52 * Math.cos(a) ** 0.8, z = -0.36 + 0.44 * Math.sin(a); return [x, 0, z]; }, g = S.sweep((u) => { const p = hp(clamp(u, 0.0001, 0.9999)); return p; }, (u) => { const k = 1 + 0.35 * Math.pow(Math.abs(2 * u - 1), 6); return S.ring(0.062 * k, 24, 0.115 * k); }, { n: 60, up: [1, 0, 0], c: '#355a72', rough: 0.26, coat: 0.9, caps: true }); const R = grp(S); R.add(g); R.rotation.z = 0.5; st.handleG = R; }
          S._floorZ = base - 0.052;
          // the coffee
          st.N = 512; st.cv = document.createElement('canvas'); st.cv.width = st.cv.height = st.N; st.tex = new TH.CanvasTexture(st.cv); st.tex.colorSpace = TH.SRGBColorSpace; st.tex.anisotropy = 8;
          st.cof = new TH.Mesh(new TH.CircleGeometry(Rin + 0.001, 128), S.mat('#ffffff', { map: st.tex, rough: 0.38, coat: 0.25, coatRough: 0.2 })); st.cof.receiveShadow = false; S.add(st.cof);
          // the sheet of rays
          st.sheet = S.surface(() => [0, 0, 0], { u: [-1, 1], v: [0, 1], nu: 120, nv: 24, opacity: 0.5, rough: 0.5, coat: 0.2, colour: () => new TH.Color(1, 1, 1) }); st.sheet.castShadow = false;
          st.rays = S.lines([], { w: 1.3, opacity: 0.85, c: 'ink' });
          st.fold = S.tube([], { c: 'c2', r: 0.017, rough: 0.35 }); st.drop = S.lines([], { c: S.colour('c2').clone().lerp(S.colour('plate'), 0.3), w: 1.2, opacity: 1 });
          st.thread = S.lines([], { c: 'hl', w: 2, opacity: 1 }); st.mine = S.lines([], { c: 'hl', w: 3.2, opacity: 1 });
          st.sheet.renderOrder = 1; st.rays.renderOrder = 2; st.drop.renderOrder = 2; st.thread.renderOrder = st.mine.renderOrder = 3;
          st.beads = S.points([], { c: 'hl', r: 0.035, max: 6 });
          st.lamp = grp(S); S.sphere([0, 0, 0], 0.09, { c: '#fff1c9', limb: 0.2, gain: 1.6, add: false }); { const b = S.sphere([0, 0, 0], 0.085, { c: '#ffe9b0', limb: 0.25, gain: 1.5, add: false }); st.lamp.add(b); cylZ(S, st.lamp, 0.045, 0.05, -0.19, -0.06, S.mat('#b9bec4', { metal: 0.95, rough: 0.3 })); }
          st.lampL = S.label(T('lamp', 'ランプ'), [0, 0, 0], { small: true, align: 'middle' });
          st.sunL = S.label(T('light', '光'), [0, 0, 0], { small: true, align: 'middle' });
          st.sun = S.arrow([0, 0, 0], [0, 0, 0], { c: '#eeb53a', r: 0.022, noShadow: true });
          st.knob = S.handle([0, 0, 0.05], { c: 'hl', r: 0.055, plane: [[0, 0, 1], [0, 0, 0.05]], onDrag: (p) => { const r = Math.hypot(p.x, p.y), k = r > 0.93 ? 0.93 / r : 1; st.X = [p.x * k, p.y * k]; ctx.set('px', st.X[0], true); ctx.set('py', st.X[1], true); upd(); st.point(); return [st.X[0], st.X[1], 0.05]; } });
          st.point = () => {
            const o = st.o, z = o.lift, X0 = st.X; st.knob.at([X0[0], X0[1], 0.05]);
            const P = st.hits.map((h) => [X0[0], X0[1], liftZ(h.d, z, o.m)]); st.beads.update(z > 0.03 ? P : []);
            st.thread.update(z > 0.03 && P.length ? [[[X0[0], X0[1], 0.05], [X0[0], X0[1], Math.max(...P.map((q) => q[2])) + 0.16 * z]]] : []);
            st.mine.update(st.hits.flatMap((h) => { const R = ray(o.phi + PI + h.d, o.s, o.phi), q = liftZ(h.d, z, o.m) + 0.004, out = [[[...R.Q, q], [R.Q[0] + R.chord * R.r[0], R.Q[1] + R.chord * R.r[1], q]]]; if (z < 0.02) out.push([[R.Q[0] - R.chord * R.u[0], R.Q[1] - R.chord * R.u[1], q], [...R.Q, q]]); return out; }));
            S.invalidate();
          };
        },
        update(S) {
          const o = st.o = { s, phi, lift: v.lift, m: spanOf(s) }, z = v.lift, m = o.m, TH = S.THREE, key = `${s}|${phi}`;
          if (st.key !== key) {
            st.key = key; const N = st.N, G = brightness(N, s, phi, 4200), g = st.cv.getContext('2d'), im = g.createImageData(N, N), d = im.data;
            const deep = [84, 47, 24], cream = [255, 234, 184];
            for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const q = j * N + i, x = (i + 0.5) / N * 2 - 1, y = (j + 0.5) / N * 2 - 1, r = Math.hypot(x, y), men = 1 - 0.3 * Math.exp(-(((1 - r) / 0.02) ** 2)), t = 1 - Math.exp(-0.5 * G[q]), u = Math.max(0, 1 - Math.exp(-0.3 * Math.max(0, G[q] - 1.5))), k = 4 * q; d[k] = men * (deep[0] + (cream[0] - deep[0]) * (0.62 * t + 0.38 * u)); d[k + 1] = men * (deep[1] + (cream[1] - deep[1]) * (0.5 * t + 0.5 * u)); d[k + 2] = men * (deep[2] + (cream[2] - deep[2]) * (0.34 * t + 0.66 * u)); d[k + 3] = 255; }
            g.putImageData(im, 0, 0); st.tex.needsUpdate = true;
          }
          const c1 = S.colour('c1'), c4 = S.colour('c3'), pl = S.colour('plate'), col = (d) => c1.clone().lerp(c4, (d / m + 1) / 2), at = (d, t, h = 0) => { const R = ray(phi + PI + d, s, phi), k = t * R.chord; return [R.Q[0] + k * R.r[0], R.Q[1] + k * R.r[1], liftZ(d, z, m) + h]; };
          st.sheet.visible = z > 0.02; if (z > 0.02) st.sheet.update((u, t) => at(u * m, t), (u) => col(u * m).lerp(pl, 0.12));
          const n = 41, seg = [], cs = []; if (z > 0.02) for (let i = 0; i < n; i++) { const d = -m + (2 * m * i) / (n - 1); seg.push([at(d, 0, 0.002), at(d, 1, 0.002)]); cs.push(col(d).lerp(S.colour('ink'), 0.15)); }
          st.rays.update(seg, cs);
          const F = [], dr = [], md = Math.min(m, 1.52 + s); for (let i = 0; i <= 160; i++) { const d = -md + (2 * md * i) / 160, R = ray(phi + PI + d, s, phi); if (R.q < 0 || Math.hypot(...R.K) > 1.001) continue; F.push([...R.K, liftZ(d, z, m) + 0.004]); if (i % 16 === 8 && z > 0.05) dr.push([[...R.K, 0.012], [...R.K, liftZ(d, z, m)]]); }
          st.fold.update(z > 0.02 ? F : []); st.drop.update(dr);
          const near = s > 0.34, dir = [Math.cos(phi), Math.sin(phi)]; st.lamp.visible = near; st.lampL.show(near); const ld = near ? Math.max(1 / s, 1.17) : 0; if (near) { st.lamp.position.set(dir[0] * ld, dir[1] * ld, 0.62); st.lampL.set([dir[0] * ld, dir[1] * ld, 0.78]); }
          if (near) st.sun.set([0, 0, 0], [0, 0, 0]); else st.sun.set([dir[0] * 1.72, dir[1] * 1.72, 0.66], [-dir[0] * 0.6, -dir[1] * 0.6, -0.2]); st.sunL.show(!near); st.sunL.set([dir[0] * 1.5, dir[1] * 1.5, 0.72]);
          upd(); st.point();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          L.setText(st.cap1, T(tx`The cup from above. Light from one side is reflected once by the round wall; the reflected rays crowd along the bright curve. Drag the gold point and count the rays through it.`, tx`カップを真上から見た図です。片側から来た光が丸い壁で 1 回反射し、反射光線が明るい曲線に沿って集まります。金色の点をドラッグして、そこを通る光線を数えてください。`));
          const f = L.fig(st.v3, { x: [-1.08, 1.08], y: [-1.08, 1.08], equal: true, axes: false, grid: false, maxH: 460 }), m = spanOf(s);
          f.circle(0, 0, 1, { c: 'ink', w: 3 }); for (let i = 0; i <= 60; i++) { const R = ray(phi + PI - m + (2 * m * i) / 60, s, phi); f.seg(R.Q, [R.Q[0] + R.chord * R.r[0], R.Q[1] + R.chord * R.r[1]], { c: 'c1', w: 1, op: 0.35 }); }
          const K = L.seq(161, (i) => ray(phi + PI - m + (2 * m * i) / 160, s, phi)).filter((R) => R.q > 0 && Math.hypot(...R.K) <= 1.001).map((R) => R.K); f.line(K, { c: 'c2', w: 3 });
          upd(); st.hits.forEach((h) => { const R = ray(phi + PI + h.d, s, phi); f.seg(R.Q, [R.Q[0] + R.chord * R.r[0], R.Q[1] + R.chord * R.r[1]], { c: 'hl', w: 2.6 }); });
          f.handle(X[0], X[1], { c: 'hl', label: T('point on the coffee', 'コーヒーの上の点'), bounds: [-0.93, 0.93, -0.93, 0.93], onDrag: (p, q) => { ctx.set('px', p, true); ctx.set('py', q); } });
        },
      });
      if (!st.__v3 && !st.flat) upd();
    },
  };
})();
