'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, clamp = L.clamp, tx = String.raw;
  const D = (window.LabDefs = window.LabDefs || {});
  const PI = Math.PI, TAU = 2 * PI, rad = (d) => (d * PI) / 180, deg = (r) => (r * 180) / PI;
  const nt = (x, d = 3) => (Math.abs(x) < 0.5 * 10 ** -d ? (0).toFixed(d) : x.toFixed(d));

  /* ================= the model (pure mathematics, no DOM) ================= */
  // complete elliptic integrals K(k) and E(k) by the arithmetic-geometric mean
  function ellipKE(k) {
    let a = 1, b = Math.sqrt(Math.max(0, 1 - k * k)), c = k, s = 0.5 * c * c, n = 0;
    while (Math.abs(c) > 1e-16 && n < 40) { const a1 = (a + b) / 2; c = (a - b) / 2; b = Math.sqrt(a * b); a = a1; n++; s += 2 ** (n - 1) * c * c; }
    const K = PI / (2 * a); return [K, K * (1 - s)];
  }
  // two systems in units m = 1, omega0 = 1: 0 the oscillator H = (q^2 + p^2)/2, 1 the pendulum H = p^2/2 + 1 - cos q
  const H = (sys, q, p) => (sys === 0 ? 0.5 * (q * q + p * p) : 0.5 * p * p + 1 - Math.cos(q));
  // action J = (1/2 pi) closed integral of p dq, frequency omega = dE/dJ, turning point qmax
  function action(sys, E) {
    if (sys === 0) return { J: E, w: 1, T: TAU, qmax: Math.sqrt(2 * E) };
    const k = Math.sqrt(clamp(E / 2, 0, 1 - 1e-15)), [K, Ee] = ellipKE(k);
    return { J: (8 / PI) * (Ee - (1 - k * k) * K), w: PI / (2 * K), T: 4 * K, qmax: Math.acos(1 - E), k };
  }
  const J_SEP = 8 / PI; // action of the pendulum separatrix
  function energyOfAction(sys, J) { // invert J(E) by bisection
    if (sys === 0) return J;
    let lo = 0, hi = 2 - 1e-12; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (action(1, m).J < J) lo = m; else hi = m; } return (lo + hi) / 2;
  }
  function rk4(f, y, h) {
    const n = y.length, k1 = f(y), y2 = new Array(n), y3 = new Array(n), y4 = new Array(n), out = new Array(n);
    for (let i = 0; i < n; i++) y2[i] = y[i] + 0.5 * h * k1[i];
    const k2 = f(y2); for (let i = 0; i < n; i++) y3[i] = y[i] + 0.5 * h * k2[i];
    const k3 = f(y3); for (let i = 0; i < n; i++) y4[i] = y[i] + h * k3[i];
    const k4 = f(y4); for (let i = 0; i < n; i++) out[i] = y[i] + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]);
    return out;
  }
  const flowF = (sys) => (z) => [z[1], sys === 0 ? -z[0] : -Math.sin(z[0])];
  // one period of the orbit of energy E from the turning point (qmax, 0); returns n + 1 states at equal times
  function orbit(sys, E, n = 240) {
    const A = action(sys, E), f = flowF(sys), sub = 8, h = A.T / (n * sub);
    let y = [A.qmax, 0]; const pts = [y.slice()];
    for (let i = 0; i < n; i++) { for (let j = 0; j < sub; j++) y = rk4(f, y, h); pts.push(y.slice()); }
    return { ...A, E, pts };
  }
  // the angle variable of a phase point: theta = omega * (time since the turning point), measured along the flow
  function angleOf(sys, q, p, steps = 4000) {
    // run forward from the turning point and take the time of the closest state on the orbit
    const E = H(sys, q, p), A = action(sys, E), f = flowF(sys);
    let y = [A.qmax, 0], best = Infinity, tb = 0, yb = y; const h = A.T / steps;
    for (let i = 0; i <= steps; i++) { const d = Math.hypot(y[0] - q, y[1] - p); if (d < best) { best = d; tb = i * h; yb = y; } y = rk4(f, y, h); }
    // refine: Newton steps on the time, moving along the flow until the offset is normal to it
    for (let k = 0; k < 4; k++) { const fv = f(yb), dt = -((yb[0] - q) * fv[0] + (yb[1] - p) * fv[1]) / (fv[0] * fv[0] + fv[1] * fv[1] || 1); yb = rk4(f, yb, dt); tb += dt; }
    return { E, J: A.J, theta: (((A.w * tb) % TAU) + TAU) % TAU };
  }
  // area of a closed polygon (shoelace), for the phase-space area 2 pi J
  const area = (pts) => { let s = 0; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; s += a[0] * b[1] - b[0] * a[1]; } return Math.abs(s) / 2; };

  // a pendulum whose length changes from l0 to l1 over the time tau (smoothstep ramp), g = 9.81, m = 1
  const G = 9.81;
  function ramp(l0, l1, tau) {
    const s = (t) => { const x = clamp(t / tau, 0, 1); return x * x * (3 - 2 * x); }, ds = (t) => { const x = t / tau; return x <= 0 || x >= 1 ? 0 : (6 * x * (1 - x)) / tau; };
    return { l: (t) => l0 + (l1 - l0) * s(t), dl: (t) => (l1 - l0) * ds(t) };
  }
  // the action at frozen length: J = l^2 omega Jhat(eps), eps the energy in units of g l
  function pendAction(l, th, thd) {
    const w = Math.sqrt(G / l), eps = 0.5 * (thd / w) ** 2 + 1 - Math.cos(th);
    return { eps, E: G * l * eps, J: l * l * w * action(1, Math.min(eps, 2 - 1e-12)).J, w };
  }
  function adiabatic(l0, l1, tauPeriods, th0Deg, after = 4, perPeriod = 400) {
    const T0 = TAU / Math.sqrt(G / l0), tau = tauPeriods * T0, R = ramp(l0, l1, tau), tEnd = tau + after * T0, h = T0 / perPeriod;
    // theta'' + 2 (l'/l) theta' + (g/l) sin theta = 0, from d/dt(m l^2 theta') = -m g l sin theta
    const f = (z) => { const l = R.l(z[2]); return [z[1], -2 * (R.dl(z[2]) / l) * z[1] - (G / l) * Math.sin(z[0]), 1]; };
    let y = [rad(th0Deg), 0, 0]; const out = [];
    const n = Math.ceil(tEnd / h);
    for (let i = 0; i <= n; i++) {
      if (i % 4 === 0 || i === n) { const l = R.l(y[2]), A = pendAction(l, y[0], y[1]); out.push({ t: y[2], th: y[0], thd: y[1], l, J: A.J, E: A.E, w: A.w }); }
      if (i < n) y = rk4(f, y, h);
    }
    return { T0, tau, tEnd, R, samples: out, J0: out[0].J, E0: out[0].E };
  }

  // Hamilton-Jacobi: rays of fixed energy E = 1/2 (speed 1 where V = 0) and Hamilton's characteristic function
  // W = integral of p . dq = integral of |v|^2 dt along each ray.
  // mode 0: a point source at the origin in a uniform field V = g y; mode 1: a parallel beam crossing a Gaussian hill or well
  function potential(mode, o) {
    if (mode === 0) return { V: (x, y) => o.g * y, F: () => [0, -o.g] };
    const { V0, xc, yc, w } = o, w2 = w * w;
    return { V: (x, y) => V0 * Math.exp(-((x - xc) ** 2 + (y - yc) ** 2) / w2), F: (x, y) => { const e = V0 * Math.exp(-((x - xc) ** 2 + (y - yc) ** 2) / w2) * (2 / w2); return [e * (x - xc), e * (y - yc)]; } };
  }
  function ray(Pot, x0, y0, vx, vy, tMax, h, box) {
    let z = [x0, y0, vx, vy, 0];
    const f = (s) => { const F = Pot.F(s[0], s[1]); return [s[2], s[3], F[0], F[1], s[2] * s[2] + s[3] * s[3]]; };
    const pts = [z.slice()];
    for (let t = 0; t < tMax; t += h) { z = rk4(f, z, h); pts.push(z.slice()); if (box && (z[0] < box[0] || z[0] > box[1] || z[1] < box[2] || z[1] > box[3])) break; }
    return pts;
  }
  function rayFamily(mode, o) {
    const Pot = potential(mode, o), rays = [];
    if (mode === 0) { for (let i = 0; i < o.n; i++) { const a = -PI / 2 + (TAU * (i + 0.5)) / o.n; rays.push(ray(Pot, 0, 0, o.v * Math.cos(a), o.v * Math.sin(a), o.tMax, o.h, o.box)); } }
    else { for (let i = 0; i < o.n; i++) { const y = o.y0 + ((o.y1 - o.y0) * i) / (o.n - 1); rays.push(ray(Pot, o.x0, y, 1, 0, o.tMax, o.h, o.box)); } }
    return { Pot, rays };
  }
  // the point where W = Wl on one ray (linear interpolation), or null
  function atW(r, Wl) {
    for (let i = 1; i < r.length; i++) if (r[i][4] >= Wl) { const a = r[i - 1], b = r[i], s = (Wl - a[4]) / (b[4] - a[4]); return [a[0] + s * (b[0] - a[0]), a[1] + s * (b[1] - a[1]), a[2] + s * (b[2] - a[2]), a[3] + s * (b[3] - a[3])]; }
    return null;
  }
  // wavefronts W = const: connect the points on neighbouring rays; split where a ray does not reach the level
  function fronts(fam, levels, closed) {
    const out = [];
    for (const Wl of levels) {
      const P = fam.rays.map((r) => atW(r, Wl)); let cur = [];
      P.forEach((p) => { if (p) cur.push(p); else { if (cur.length > 1) out.push({ W: Wl, pts: cur }); cur = []; } });
      if (cur.length > 1) { if (closed && P.every(Boolean)) cur.push(cur[0]); out.push({ W: Wl, pts: cur }); }
    }
    return out;
  }
  // orthogonality of rays and fronts: |cos| of the angle between the front tangent and the ray velocity, worst case
  function orthogonality(fr, skipNear = null, all = null) {
    let worst = 0;
    for (const F of fr) for (let i = 1; i + 1 < F.pts.length; i++) {
      const a = F.pts[i - 1], b = F.pts[i + 1], p = F.pts[i], t = [b[0] - a[0], b[1] - a[1]], tl = Math.hypot(t[0], t[1]), vl = Math.hypot(p[2], p[3]);
      if (tl < 1e-9 || (skipNear && skipNear(p))) continue;
      const c = Math.abs(t[0] * p[2] + t[1] * p[3]) / (tl * vl); worst = Math.max(worst, c); all?.push(c);
    }
    return worst;
  }
  // closed forms for the uniform field: W along the ray at angle a after time t, and the envelope (the safety parabola)
  const Wuniform = (v, g, a, t) => v * v * t - 2 * g * ((v * Math.sin(a) * t * t) / 2 - (g * t * t * t) / 6);
  const envelope = (v, g, x) => (v * v) / (2 * g) - (g * x * x) / (2 * v * v);

  const M = { ellipKE, H, action, J_SEP, energyOfAction, orbit, angleOf, area, rk4, G, ramp, pendAction, adiabatic, potential, ray, rayFamily, atW, fronts, orthogonality, Wuniform, envelope };
  (window.LabModels = window.LabModels || {})['canonical-transformations'] = M;

  /* ================= 1. action-angle variables (3D energy surface beside the two phase portraits) ================= */
  const ZS = 0.45, PMAX = 2.5, NPT = 12, LEVELS = [0.25, 0.6, 1.0, 1.4, 1.75];
  const SYSN = [['the harmonic oscillator', '調和振動子'], ['the pendulum', '振り子']];
  D['ct-action-angle'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, sys = clamp(Math.round(v.sys), 0, 1), E = clamp(v.E, 0.05, 1.95);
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
      const O = orbit(sys, E, 240), A = O, step = 240 / NPT, marks = Array.from({ length: NPT }, (_, j) => O.pts[j * step]);
      const areaNum = area(O.pts.slice(0, 240)) / TAU;
      st.cur = { sys, E, O, marks };
      L.setText(st.cap1, T(tx`The energy \(H(q,p)\) of ${SYSN[sys][0]} drawn as a surface over the phase plane. An orbit is a level curve: the gold loop is the waterline of the plane \(H=E\). Drag the gold handle along the \(q\) axis to change the energy; drag elsewhere to turn the view.`,
        tx`${SYSN[sys][1]}のエネルギー \(H(q,p)\) を相平面の上の曲面として描いています。軌道は等高線で、金色のループは平面 \(H=E\) との水際線です。金色のハンドルを \(q\) 軸に沿ってドラッグするとエネルギーが変わり、それ以外の場所をドラッグすると視点が回ります。`));
      L.setText(st.cap2, T(tx`The phase plane \((q,p)\). The ${NPT} dots are equally spaced in time along the orbit; they crowd where the motion is slow. The shaded area is \(2\pi J\).`, tx`相平面 \((q,p)\) です。${NPT} 個の点は軌道に沿って時間について等間隔で、動きの遅いところで混み合います。色をつけた面積が \(2\pi J\) です。`));
      L.setText(st.cap3, T(tx`The same motion in action-angle variables \((\theta,J)\): every orbit becomes a horizontal line \(J=\) const, and the dots are equally spaced, because \(\dot\theta=\omega(J)\) is constant.`, tx`同じ運動をアクション角変数 \((\theta,J)\) で描くと、どの軌道も水平な線 \(J=\) 一定になり、\(\dot\theta=\omega(J)\) が一定なので点は等間隔に並びます。`));

      const drawPhase = () => {
        st.g2.replaceChildren();
        const f = L.fig(st.g2, { x: [-PI, PI], y: [-PMAX, PMAX], aspect: 0.62, maxH: 260, xlabel: tx`\(q\)`, ylabel: tx`\(p\)`, piX: true });
        for (const e of LEVELS) { const o = orbit(sys, e, 120); f.line(o.pts, { c: 'muted', w: 0.9, op: 0.55 }); }
        if (sys === 1) for (const s of [1, -1]) f.line(L.sample(-PI, PI, 160, (q) => [q, s * 2 * Math.cos(q / 2)]), { c: 'c4', w: 1.4, dash: '5 4' });
        f.poly(O.pts, { c: 'c2', fill: 'c2', fo: 0.14, w: 2.6 });
        marks.forEach((m, j) => f.dot(m[0], m[1], { c: j ? 'c1' : 'hl', r: j ? 3.6 : 5.5, layer: 'main' }));
        f.handle(O.qmax, 0, { c: 'hl', r: 7, axis: 'x', bounds: [0.2, 3.1, 0, 0], label: T('turning point: drag to change the energy', '折り返し点：ドラッグでエネルギーを変える'), onDrag: (X) => ctx.set('E', Math.round(clamp(H(sys, Math.abs(X), 0), 0.05, 1.95) * 100) / 100) });
      };
      const drawAngle = () => {
        st.g3.replaceChildren();
        const f = L.fig(st.g3, { x: [0, TAU], y: [0, 2.7], aspect: 0.42, maxH: 190, xlabel: tx`\(\theta\)`, ylabel: tx`\(J\)`, piX: true });
        for (const e of LEVELS) f.hline(action(sys, e).J, { c: 'muted', w: 0.9, op: 0.55 });
        if (sys === 1) f.hline(J_SEP, { c: 'c4', w: 1.4, dash: '5 4' });
        f.seg([0, A.J], [TAU, A.J], { c: 'c2', w: 2.6 });
        for (let j = 0; j < NPT; j++) f.dot((TAU * j) / NPT, A.J, { c: j ? 'c1' : 'hl', r: j ? 3.6 : 5.5, layer: 'main' });
        f.handle(TAU * 0.97, A.J, { c: 'c2', r: 6, axis: 'y', bounds: [TAU * 0.97, TAU * 0.97, 0.06, sys === 1 ? 2.45 : 1.95], label: T('drag to change the action', 'ドラッグでアクションを変える'), onDrag: (X, Y) => ctx.set('E', Math.round(clamp(energyOfAction(sys, Y), 0.05, 1.95) * 100) / 100) });
      };
      drawPhase(); drawAngle();
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c2', label: T(tx`the orbit \(H=E\) and its area \(2\pi J\)`, tx`軌道 \(H=E\) とその面積 \(2\pi J\)`) }, { c: 'c1', kind: 'dot', label: T('equal steps of time', '等しい時間の刻み') }, { c: 'muted', label: T('other orbits', 'ほかの軌道') }, ...(sys === 1 ? [{ c: 'c4', dash: true, label: T(tx`separatrix \(E=2\), \(J=8/\pi\)`, tx`セパラトリクス \(E=2\)、\(J=8/\pi\)`) }] : [])]);
      ctx.readout([
        { k: T(tx`energy \(E\)`, tx`エネルギー \(E\)`), v: tx`\(${nt(E, 2)}\)` },
        { k: T(tx`action \(J=\tfrac1{2\pi}\oint p\,dq\)`, tx`アクション \(J=\tfrac1{2\pi}\oint p\,dq\)`), v: tx`\(${nt(A.J, 4)}\)`, tone: 'key' },
        { k: T(tx`measured area \(/2\pi\)`, tx`測った面積 \(/2\pi\)`), v: tx`\(${nt(areaNum, 4)}\)` },
        { k: T(tx`frequency \(\omega=dE/dJ\)`, tx`振動数 \(\omega=dE/dJ\)`), v: tx`\(${nt(A.w, 4)}\)`, tone: 'good' },
        { k: T(tx`period \(2\pi/\omega\)`, tx`周期 \(2\pi/\omega\)`), v: tx`\(${nt(TAU / A.w, 3)}\)` },
      ], sys === 0 ? T(tx`For the oscillator \(J=E/\omega\) and \(\omega=1\) on every orbit: the dots are equally spaced in both pictures, and \(\theta\) is the polar angle.`, tx`調和振動子では \(J=E/\omega\) で、どの軌道でも \(\omega=1\) です。点はどちらの図でも等間隔で、\(\theta\) は極角そのものです。`)
        : T(tx`For the pendulum \(J=\tfrac8\pi\big[E(k)-(1-k^2)K(k)\big]\) and \(\omega=\pi/2K(k)\) with \(k^2=E/2\): the frequency falls to zero as the orbit approaches the separatrix.`, tx`振り子では \(k^2=E/2\) として \(J=\tfrac8\pi\big[E(k)-(1-k^2)K(k)\big]\)、\(\omega=\pi/2K(k)\) です。軌道がセパラトリクスに近づくと振動数は 0 に落ちます。`));

      const Z = (h) => ZS * h;
      const apply = () => {
        const Sc = st.S3; if (!Sc || st.flat) return;
        const c = st.cur;
        st.surf.forEach((m, i) => { m.visible = i === c.sys; });
        st.bg.forEach((g, i) => { g.visible = i === c.sys; });
        st.loop.update(c.O.pts.map((p) => [p[0], p[1], Z(c.E) + 0.012]));
        st.water.position.z = Z(c.E);
        st.dots.update(c.marks.slice(1).map((p) => [p[0], p[1], Z(c.E) + 0.012]));
        st.d0.at([c.marks[0][0], c.marks[0][1], Z(c.E) + 0.03]);
        st.hdl.at([c.O.qmax, 0, Z(c.E) + 0.03]);
        st.sepL.visible = c.sys === 1;
        Sc.invalidate();
      };
      const drawFallback = () => {
        st.v3.replaceChildren();
        const c = st.cur, f = L.fig(st.v3, { x: [-PI, PI], y: [-PMAX, PMAX], aspect: 0.8, maxH: 420, xlabel: tx`\(q\)`, ylabel: tx`\(p\)`, piX: true });
        f.raster((q, p) => clamp(H(c.sys, q, p) / 4.5, 0, 1), { cmap: 'seq', res: 4 });
        f.line(c.O.pts, { c: 'hl', w: 2.6 });
        L.setText(st.cap1, T(tx`The energy \(H(q,p)\) shaded over the phase plane; the gold loop is the level curve \(H=E\).`, tx`相平面の上にエネルギー \(H(q,p)\) を濃淡で描いています。金色のループは等高線 \(H=E\) です。`));
      };
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.82, maxH: 520, camera: [7.0, -8.0, 6.2], target: [0, 0, 0.45], fov: 33,
        label: T('The energy surface over the phase plane with the orbit as a level curve. Drag to rotate; drag the gold handle to change the energy.', '相平面の上のエネルギー曲面と、等高線としての軌道の 3D 図。ドラッグで回転し、金色のハンドルでエネルギーを変えられます。'),
        init(Sc) {
          st.flat = false; st.S3 = Sc;
          const col = (h) => Sc.cmap.seq(clamp(h / 4.6, 0, 1) * 0.85 + 0.08);
          st.surf = [
            Sc.surface((r, a) => { const q = r * Math.cos(a), p = r * Math.sin(a); return [q, p, Z(H(0, q, p))]; }, { u: [0, PMAX], v: [0, TAU], nu: 60, nv: 120, colour: (r, a) => col(0.5 * r * r), opacity: 0.88, rough: 0.4, coat: 0.4 }),
            Sc.surface((q, p) => [q, p, Z(H(1, q, p))], { u: [-PI, PI], v: [-PMAX, PMAX], nu: 120, nv: 100, colour: (q, p) => col(H(1, q, p)), opacity: 0.88, rough: 0.4, coat: 0.4 }),
          ];
          st.bg = [0, 1].map((s) => {
            const segs = [];
            for (const e of LEVELS) { const o = orbit(s, e, 120); for (let i = 0; i + 1 < o.pts.length; i++) segs.push([[o.pts[i][0], o.pts[i][1], Z(e) + 0.008], [o.pts[i + 1][0], o.pts[i + 1][1], Z(e) + 0.008]]); }
            return Sc.lines(segs, { c: 'ink', opacity: 0.35 });
          });
          const sep = [];
          for (const s of [1, -1]) for (let i = 0; i < 80; i++) { const a = -PI + (TAU * i) / 80, b = -PI + (TAU * (i + 1)) / 80; sep.push([[a, s * 2 * Math.cos(a / 2), Z(2) + 0.01], [b, s * 2 * Math.cos(b / 2), Z(2) + 0.01]]); }
          st.sepL = Sc.lines(sep, { c: 'c4', opacity: 0.9 });
          st.water = Sc.disc([0, 0, 0], [0, 0, 1], 3.3, { c: 'c3', opacity: 0.16 });
          st.loop = Sc.tube([[0, 0, 0], [0.01, 0, 0]], { c: 'hl', r: 0.03, closed: true, glow: 0.25 });
          st.dots = Sc.points([[0, 0, 0]], { c: 'c1', r: 0.05, max: NPT });
          st.d0 = Sc.sphere([0, 0, 0], 0.07, { c: 'hl' });
          Sc.label(tx`\(q\)`, [PI + 0.25, 0, 0], { math: true }); Sc.label(tx`\(p\)`, [0, PMAX + 0.25, 0], { math: true });
          Sc.lines([[[-PI, 0, 0], [PI, 0, 0]], [[0, -PMAX, 0], [0, PMAX, 0]]], { c: 'muted', opacity: 0.6 });
          st.hdl = Sc.handle([1, 0, 0], { c: 'hl', r: 0.09, plane: [[0, 1, 0], [0, 0, 0]], onDrag: (q) => {
            const c = st.cur, e = Math.round(clamp(H(c.sys, clamp(Math.abs(q.x), 0.2, 3.1), 0), 0.05, 1.95) * 100) / 100;
            ctx.set('E', e);
            return [action(c.sys, e).qmax, 0, Z(e) + 0.03];
          } });
          apply(); Sc.fitStage?.();
        },
        update() { apply(); },
        fallback() { st.flat = true; setTimeout(() => drawFallback(), 0); },
      });
      if (st.flat) drawFallback();
    },
  };

  /* ================= 2. adiabatic invariance: a pendulum whose string is pulled slowly ================= */
  D['ct-adiabatic'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const st = ctx.state, ratio = clamp(v.ratio, 0.4, 4), tauP = clamp(v.tau, 0.5, 40), th0 = clamp(v.th0, 5, 45), l0 = 1, l1 = l0 * ratio;
      const key = `${ratio},${tauP},${th0}`;
      if (st.key !== key) { st.key = key; st.run = adiabatic(l0, l1, tauP, th0); }
      const Rn = st.run, S = Rn.samples, T0 = Rn.T0, tEndP = Rn.tEnd / T0, Lm = Math.max(l0, l1);
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`A pendulum whose string runs up through a hole and is wound ${ratio < 1 ? 'in' : 'out'} by a drum, so that its length goes from \(\ell_0=1\) m to \(\ell_1=${nt(l1, 2)}\) m over ${nt(tauP, 1)} swings of the starting period \(T_0=${nt(T0, 2)}\) s. The equation of motion is \(\ddot\theta+2(\dot\ell/\ell)\dot\theta+(g/\ell)\sin\theta=0\).`,
        tx`糸が穴を通って上へ抜け、ドラムで${ratio < 1 ? '巻き取られる' : '繰り出される'}振り子です。長さは \(\ell_0=1\) m から \(\ell_1=${nt(l1, 2)}\) m へ、最初の周期 \(T_0=${nt(T0, 2)}\) 秒の ${nt(tauP, 1)} 回分の時間をかけて変わります。運動方程式は \(\ddot\theta+2(\dot\ell/\ell)\dot\theta+(g/\ell)\sin\theta=0\) です。`));
      const g1 = L.h('div', '', c1);
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Top: the swing angle, with the adiabatic prediction \(\theta_{\max}\propto\ell^{-3/4}\) dashed; drag the gold point to change the starting amplitude. Bottom: the energy \(E\) and the action \(J=\tfrac1{2\pi}\oint p_\theta\,d\theta\), each divided by its starting value.`, tx`上は振れの角度で、断熱近似の予測 \(\theta_{\max}\propto\ell^{-3/4}\) を破線で示しています。金色の点をドラッグすると最初の振幅が変わります。下はエネルギー \(E\) とアクション \(J=\tfrac1{2\pi}\oint p_\theta\,d\theta\) を、それぞれ最初の値で割ったものです。`));
      const g2 = L.h('div', '', c2), g3 = L.h('div', '', c2), ah = L.h('div', '', ctx.host), leg = L.h('div', '', ctx.host);

      // the pendulum
      const f = L.fig(g1, { x: [-0.95 * Lm, 0.95 * Lm], y: [-1.18 * Lm, 0.42 * Lm], equal: true, axes: false, grid: false, maxH: 400 });
      f.rect(-0.09 * Lm, 0, 0.18 * Lm, 0.07 * Lm, { c: 'muted', fill: 'muted', fo: 0.5, w: 1 });
      f.seg([-0.16 * Lm, 0.07 * Lm], [0.16 * Lm, 0.07 * Lm], { c: 'muted', w: 2.2 }); f.seg([0.14 * Lm, 0.07 * Lm], [0.14 * Lm, 0.36 * Lm], { c: 'muted', w: 2.2 }); f.seg([0.14 * Lm, 0.28 * Lm], [0, 0.28 * Lm], { c: 'muted', w: 1.6 });
      const drumY = 0.28 * Lm, drumR = 0.07 * Lm;
      f.circle(0.0, drumY, drumR, { c: 'ink', w: 1.4, fill: 'plate', fo: 1 });
      f.arrow([-0.95 * Lm * 0.6, -0.02], [-0.95 * Lm * 0.6, -0.15 * Lm], { c: 'muted', w: 1.2 });
      f.text(-0.95 * Lm * 0.6, -0.15 * Lm, tx`\(g\)`, { anchor: 'middle', dy: 14, small: true, c: 'muted', layer: 'main' });
      const sAt = (t) => S[Math.min(S.length - 1, Math.max(0, Math.round((t / Rn.tEnd) * (S.length - 1))))];
      // top: swing angle against time, and the adiabatic envelope
      let amax = th0; for (const s of S) amax = Math.max(amax, Math.abs(deg(s.th)));
      const ya = Math.min(185, amax * 1.15), ga = L.fig(g2, { x: [0, tEndP], y: [-ya, ya], aspect: 0.42, maxH: 200, xlabel: tx`\(t/T_0\)`, ylabel: tx`\(\theta\) (°)` });
      ga.line(S.map((s) => [s.t / T0, deg(s.th)]), { c: 'c1', w: 1.1 });
      for (const sg of [1, -1]) ga.line(L.sample(0, tEndP, 160, (x) => [x, sg * th0 * (Rn.R.l(x * T0) / l0) ** -0.75]), { c: 'c3', w: 1.6, dash: '5 4' });
      ga.vline(tauP, { c: 'muted', w: 1, dash: '2 3' });
      ga.handle(0, th0, { c: 'hl', r: 7, axis: 'y', bounds: [0, 0, 5, 45], label: T('starting amplitude', '最初の振幅'), onDrag: (X, Y) => ctx.set('th0', Math.round(clamp(Y, 5, 45))) });
      // bottom: E/E0 and J/J0
      let ymax = 1.2; for (const s of S) ymax = Math.max(ymax, (s.E / Rn.E0) * 1.22, (s.J / Rn.J0) * 1.22);
      const gb = L.fig(g3, { x: [0, tEndP], y: [0, ymax], aspect: 0.42, maxH: 200, xlabel: tx`\(t/T_0\)`, ylabel: T('ratio to start', '最初との比') });
      gb.hline(1, { c: 'muted', w: 1 });
      gb.line(S.map((s) => [s.t / T0, s.E / Rn.E0]), { c: 'c1', w: 2 });
      gb.line(S.map((s) => [s.t / T0, s.J / Rn.J0]), { c: 'c2', w: 2.6 });
      gb.vline(tauP, { c: 'muted', w: 1, dash: '2 3' });

      const draw = (t) => {
        f.clear('over'); ga.clear('over'); gb.clear('over');
        const s = sAt(t), lb = [s.l * Math.sin(s.th), -s.l * Math.cos(s.th)];
        f.seg([0, drumY - drumR], [0, 0], { c: 'ink', w: 1.4, layer: 'over' });
        f.seg([0, 0], lb, { c: 'ink', w: 1.6, layer: 'over' });
        f.circle(lb[0], lb[1], 0.055 * Lm, { c: 'ink', w: 1, fill: 'hl', fo: 1, layer: 'over' });
        const turn = ((Rn.R.l(0) - s.l) / drumR) % TAU;
        f.seg([0, drumY], [drumR * Math.cos(turn), drumY + drumR * Math.sin(turn)], { c: 'ink', w: 1.4, layer: 'over' });
        ga.vline(s.t / T0, { c: 'hl', w: 1.4, layer: 'over' }); gb.vline(s.t / T0, { c: 'hl', w: 1.4, layer: 'over' });
        gb.dot(s.t / T0, s.J / Rn.J0, { c: 'c2', r: 4.5, layer: 'over' });
      };
      const sp = Math.max(1.5, tEndP / 10);
      st.anim = L.animator(ah, (dt, t, lab) => {
        const tp = Math.min(tEndP, t * sp); draw(tp * T0);
        lab.textContent = T(`t = ${fmt(tp, 1)} T0, length ${fmt(Rn.R.l(tp * T0), 2)} m`, `t = ${fmt(tp, 1)} T0、長さ ${fmt(Rn.R.l(tp * T0), 2)} m`);
        return tp < tEndP;
      }, { once: true, initialT: tEndP / sp + 1, autoplay: false });
      L.legend(leg, [{ c: 'c1', label: T(tx`swing angle \(\theta\) and energy \(E/E_0\)`, tx`振れの角 \(\theta\) とエネルギー \(E/E_0\)`) }, { c: 'c2', label: T(tx`action \(J/J_0\)`, tx`アクション \(J/J_0\)`) }, { c: 'c3', dash: true, label: T(tx`adiabatic envelope \(\theta_0(\ell/\ell_0)^{-3/4}\)`, tx`断熱的な包絡線 \(\theta_0(\ell/\ell_0)^{-3/4}\)`) }]);
      const last = S.filter((s) => s.t >= Rn.tEnd - Rn.T0 * Math.sqrt(ratio) * 1.05);
      const ampEnd = Math.max(...last.map((s) => Math.abs(deg(s.th)))), end = S[S.length - 1];
      ctx.readout([
        { k: T(tx`action \(J_1/J_0\)`, tx`アクション \(J_1/J_0\)`), v: tx`\(${nt(end.J / Rn.J0, 4)}\)`, tone: Math.abs(end.J / Rn.J0 - 1) < 0.01 ? 'good' : 'warn' },
        { k: T(tx`energy \(E_1/E_0\)`, tx`エネルギー \(E_1/E_0\)`), v: tx`\(${nt(end.E / Rn.E0, 3)}\)` },
        { k: T(tx`frequency \(\omega_1/\omega_0=\sqrt{\ell_0/\ell_1}\)`, tx`振動数 \(\omega_1/\omega_0=\sqrt{\ell_0/\ell_1}\)`), v: tx`\(${nt(Math.sqrt(1 / ratio), 3)}\)` },
        { k: T('final amplitude', '最後の振幅'), v: tx`\(${nt(ampEnd, 1)}^\circ\)`, tone: 'key' },
        { k: T(tx`prediction \(\theta_0(\ell_1/\ell_0)^{-3/4}\)`, tx`予測 \(\theta_0(\ell_1/\ell_0)^{-3/4}\)`), v: tx`\(${nt(th0 * ratio ** -0.75, 1)}^\circ\)` },
      ], T(tx`The energy is not conserved: the hand pulling the string does work. What survives a slow change is \(J\), which for small swings is \(E/\omega\). Change the length in a swing or two and \(J\) jumps.`, tx`手が糸を引いて仕事をするので、エネルギーは保存されません。ゆっくりした変化で残るのは \(J\) で、小さな振れでは \(E/\omega\) です。1、2 回の振動の間に長さを変えると \(J\) は跳びます。`));
    },
  };

  /* ================= 3. Hamilton-Jacobi: rays are normals to the surfaces of constant action ================= */
  const BOX0 = [-2.5, 2.5, -1.7, 1.45], BOX1 = [-2.6, 2.6, -1.7, 1.7];
  D['ct-hj-wavefront'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const st = ctx.state, mode = clamp(Math.round(v.mode), 0, 1), vv = clamp(v.v, 0.6, 1.6), hh = clamp(v.h, -1.5, 0.9), yc = clamp(v.yc, -1, 1);
      const key = `${mode},${vv},${hh},${yc}`;
      if (st.key !== key) {
        st.key = key;
        st.fam = mode === 0 ? rayFamily(0, { g: 1, v: vv, n: 64, tMax: 4.5, h: 0.01, box: BOX0 }) : rayFamily(1, { V0: hh * 0.5, xc: 0, yc, w: 0.6, n: 45, x0: -2.6, y0: -1.6, y1: 1.6, tMax: 5.4, h: 0.01, box: BOX1 });
      }
      const fam = st.fam, box = mode === 0 ? BOX0 : BOX1, dW = mode === 0 ? 0.25 : 0.3, Wmax = mode === 0 ? 3.5 : 5.2;
      const levels = []; for (let w = dW; w <= Wmax + 1e-9; w += dW) levels.push(w);
      const fr = fronts(fam, levels, mode === 0);
      ctx.host.replaceChildren();
      L.setText(L.h('p', 'lab-cap', ctx.host), mode === 0
        ? T(tx`Particles of energy \(E=\tfrac12v^2\) leave the origin in every direction in a uniform field \(V=gy\) (\(g=1\), \(v=${nt(vv, 2)}\)). Blue: the rays, which are parabolas. Orange: the surfaces of constant action \(W=\int\mathbf p\cdot d\mathbf q\), every \(\Delta W=${dW}\). They cross the rays at right angles, as Hamilton–Jacobi theory requires: \(\mathbf p=\nabla W\). The violet curve is the envelope of the rays, the parabola of safety; past it the fronts fold. Drag the gold point to change the speed.`,
          tx`エネルギー \(E=\tfrac12v^2\) の粒子が、一様な場 \(V=gy\)（\(g=1\)、\(v=${nt(vv, 2)}\)）の中で原点からあらゆる方向へ飛び出します。青は軌道（光線）で放物線です。オレンジは作用 \(W=\int\mathbf p\cdot d\mathbf q\) が一定の面で、\(\Delta W=${dW}\) ごとに描いています。ハミルトン・ヤコビ理論が求めるとおり \(\mathbf p=\nabla W\) なので、光線と直角に交わります。紫の曲線は光線の包絡線、つまり安全放物線で、その先では波面が折れ重なります。金色の点をドラッグすると速さが変わります。`)
        : T(tx`A parallel beam of particles with \(E=\tfrac12\) crosses a Gaussian ${hh < 0 ? 'well' : 'hill'} \(V=${nt(hh * 0.5, 2)}\,e^{-r^2/0.36}\). The fronts of constant \(W\) start straight and stay perpendicular to the rays. A well speeds the particles up, like glass of higher index \(n=\sqrt{2(E-V)}\), and focuses the beam; a hill spreads it. Drag the gold point to move the ${hh < 0 ? 'well' : 'hill'}.`,
          tx`\(E=\tfrac12\) の粒子の平行なビームが、ガウス形の${hh < 0 ? '井戸' : '山'} \(V=${nt(hh * 0.5, 2)}\,e^{-r^2/0.36}\) を横切ります。\(W\) が一定の波面ははじめまっすぐで、光線と直角を保ちます。井戸は粒子を速くし、屈折率 \(n=\sqrt{2(E-V)}\) の高いガラスのようにビームを集め、山は広げます。金色の点をドラッグすると${hh < 0 ? '井戸' : '山'}が動きます。`));
      const gh = L.h('div', '', ctx.host), ah = L.h('div', '', ctx.host), leg = L.h('div', '', ctx.host);
      const f = L.fig(gh, { x: [box[0], box[1]], y: [box[2], box[3]], equal: true, maxH: 460, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
      if (mode === 1) f.raster((x, y) => clamp(fam.Pot.V(x, y) / 0.75, -1, 1) * 0.45, { cmap: 'div', res: 5 });
      for (const r of fam.rays) f.line(r.map((z) => [z[0], z[1]]), { c: 'c1', w: 1, op: 0.55, layer: 'under' });
      if (mode === 0) f.line(L.sample(box[0], box[1], 160, (x) => [x, envelope(vv, 1, x)]), { c: 'c4', w: 2, dash: '6 4', layer: 'main' });
      const draw = (Wl) => {
        f.clear('over');
        for (const F of fr) if (F.W <= Wl + 1e-9) f.line(F.pts.map((p) => [p[0], p[1]]), { c: 'c2', w: 1.8, layer: 'over' });
        if (mode === 0) f.dot(0, 0, { c: 'ink', r: 4, layer: 'over' });
      };
      st.anim = L.animator(ah, (dt, t, lab) => { const Wl = Math.min(Wmax, t * 0.9); draw(Wl); lab.textContent = `W ≤ ${fmt(Wl, 2)}`; return Wl < Wmax; }, { once: true, initialT: Wmax / 0.9 + 1, autoplay: false });
      if (mode === 0) f.handle(0, envelope(vv, 1, 0), { c: 'hl', r: 7, axis: 'y', bounds: [0, 0, 0.18, 1.28], label: T('apex of the envelope: drag to change the speed', '包絡線の頂点：ドラッグで速さを変える'), onDrag: (X, Y) => ctx.set('v', Math.round(clamp(Math.sqrt(2 * Y), 0.6, 1.6) * 20) / 20) });
      else f.handle(0, yc, { c: 'hl', r: 7, axis: 'y', bounds: [0, 0, -1, 1], label: T('centre of the potential', 'ポテンシャルの中心'), onDrag: (X, Y) => ctx.set('yc', Math.round(clamp(Y, -1, 1) * 20) / 20) });
      L.legend(leg, [{ c: 'c1', label: T('rays (trajectories)', '光線（軌道）') }, { c: 'c2', label: T(tx`fronts \(W=\) const`, tx`波面 \(W=\) 一定`) }, ...(mode === 0 ? [{ c: 'c4', dash: true, label: T('envelope of the rays (caustic)', '光線の包絡線（火面）') }] : [])]);
      // the measured angle between rays and fronts, away from folds where neighbouring rays meet
      const cs = []; orthogonality(fr, (p) => (mode === 0 ? Math.abs(p[1] - envelope(vv, 1, p[0])) < 0.12 : false), cs); cs.sort((a, b) => a - b);
      const ang = deg(Math.acos(Math.min(1, cs.length ? cs[Math.floor(cs.length / 2)] : 0))), within = cs.filter((c) => c < Math.sin(rad(1))).length / Math.max(1, cs.length);
      let eik = 0; for (const r of fam.rays) for (let i = 1; i < r.length; i += 10) { const a = r[i - 1], b = r[i], ds = Math.hypot(b[0] - a[0], b[1] - a[1]); if (ds < 1e-9) continue; const pm = Math.sqrt(Math.max(0, 2 * ((mode === 0 ? 0.5 * vv * vv : 0.5) - fam.Pot.V((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)))); eik = Math.max(eik, Math.abs((b[4] - a[4]) / ds - pm)); }
      ctx.readout([
        { k: T(tx`energy \(E\)`, tx`エネルギー \(E\)`), v: tx`\(${nt(mode === 0 ? 0.5 * vv * vv : 0.5, 3)}\)` },
        { k: T('angle between rays and fronts (median)', '光線と波面のなす角（中央値）'), v: tx`\(${nt(ang, 2)}^\circ\)`, tone: 'good' },
        { k: T('front points within 1° of a right angle', '直角から 1° 以内の波面の点'), v: tx`\(${nt(100 * within, 0)}\%\)` },
        { k: T(tx`eikonal \(|\nabla W|-\sqrt{2(E-V)}\), worst`, tx`アイコナール \(|\nabla W|-\sqrt{2(E-V)}\) の最大`), v: tx`\(${(eik).toExponential(1).replace('e', '\\times10^{') + '}'}\)` },
        ...(mode === 0 ? [{ k: T(tx`apex of the envelope \(v^2/2g\)`, tx`包絡線の頂点 \(v^2/2g\)`), v: tx`\(${nt(envelope(vv, 1, 0), 3)}\)`, tone: 'key' }] : []),
      ], T(tx`\(W\) solves the Hamilton–Jacobi equation \(\tfrac12|\nabla W|^2+V=E\). It is the generating function of the canonical transformation to coordinates in which every ray is at rest, and in the short-wavelength limit of quantum mechanics it is the phase of the wave, \(\psi\approx e^{iW/\hbar}\).`, tx`\(W\) はハミルトン・ヤコビ方程式 \(\tfrac12|\nabla W|^2+V=E\) を満たします。どの光線も静止して見える座標への正準変換の母関数であり、量子力学の短波長極限では波の位相 \(\psi\approx e^{iW/\hbar}\) です。`));
    },
  };
})();
