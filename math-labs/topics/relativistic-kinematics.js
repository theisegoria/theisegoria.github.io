'use strict';
(() => {
  const L = window.Lab, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, DEG = PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * Units GeV with c = 1. Four-momenta (E, px, py, pz); the boost is along +x.
   * Two-body decay M -> 1 + 2: in the rest frame each daughter has p* = sqrt[(M^2-(m1+m2)^2)(M^2-(m1-m2)^2)]/(2M) and
   * E1* = (M^2+m1^2-m2^2)/(2M); a parent of momentum P (gamma = E/M, beta = P/E) carries the rest-frame sphere of
   * momenta into an ellipsoid: p_x = gamma(p* cos th* + beta E*), p_perp = p* sin th*, E = gamma(E* + beta p* cos th*).
   * Thresholds: s = (sum of final masses)^2 at threshold; fixed target s = ma^2 + mb^2 + 2 E mb, symmetric collider s = 4E^2.
   * Dalitz plot of a three-body decay M -> 1 2 3 in the invariants m12^2, m13^2, with the boundary from the 12 rest frame.
   * Masses from the Review of Particle Physics.
   */
  const MASS = { pi: 0.13957039, pi0: 0.1349768, mu: 0.1056583755, K: 0.493677, K0: 0.497611, p: 0.93827208816, Lam: 1.115683, D0: 1.86484, Dp: 1.86966, e: 0.000510998950, Z: 91.1876, Kst: 0.89167, GKst: 0.0514 };
  const lambda = (a, b, c) => a * a + b * b + c * c - 2 * a * b - 2 * a * c - 2 * b * c;
  const pstar = (M, m1, m2) => Math.sqrt(Math.max(0, lambda(M * M, m1 * m1, m2 * m2))) / (2 * M);
  const estar = (M, m1, m2) => (M * M + m1 * m1 - m2 * m2) / (2 * M);
  const minv = (...ps) => { const s = ps.reduce((a, p) => [a[0] + p[0], a[1] + p[1], a[2] + p[2], a[3] + p[3]], [0, 0, 0, 0]); return Math.sqrt(Math.max(0, s[0] * s[0] - s[1] * s[1] - s[2] * s[2] - s[3] * s[3])); };
  const boostX = (q, beta) => { const g = 1 / Math.sqrt(1 - beta * beta); return [g * (q[0] + beta * q[1]), g * (q[1] + beta * q[0]), q[2], q[3]]; };
  const DECAYS = [
    { M: MASS.Lam, m: [MASS.p, MASS.pi], tex: ['\\Lambda', 'p', '\\pi^-'] },
    { M: MASS.pi, m: [MASS.mu, 0], tex: ['\\pi^+', '\\mu^+', '\\nu_\\mu'] },
    { M: MASS.K, m: [MASS.mu, 0], tex: ['K^+', '\\mu^+', '\\nu_\\mu'] },
    { M: MASS.D0, m: [MASS.K, MASS.pi], tex: ['D^0', 'K^-', '\\pi^+'] },
  ];
  // the two daughters in the lab for a parent of momentum P and rest-frame direction (th*, ph*) of daughter 1
  function decay(di, P, ts, ps) {
    const Dk = DECAYS[di], M = Dk.M, [m1, m2] = Dk.m, p = pstar(M, m1, m2), E = Math.sqrt(P * P + M * M), beta = P / E, gamma = E / M;
    const n = [Math.cos(ts), Math.sin(ts) * Math.cos(ps), Math.sin(ts) * Math.sin(ps)];
    const r1 = [estar(M, m1, m2), p * n[0], p * n[1], p * n[2]], r2 = [estar(M, m2, m1), -p * n[0], -p * n[1], -p * n[2]];
    const q1 = boostX(r1, beta), q2 = boostX(r2, beta);
    const ang = (q) => Math.atan2(Math.hypot(q[2], q[3]), q[1]);
    const bg = beta * gamma, maxAng = (m) => (m > 0 && p / m < bg ? Math.asin((p / m) / bg) : null);
    return { M, m1, m2, p, E, beta, gamma, r1, r2, q1, q2, th1: ang(q1), th2: ang(q2), max1: maxAng(m1), max2: maxAng(m2), E1s: r1[0], E2s: r2[0] };
  }
  // lab angle of daughter i as a function of the rest-frame angle of daughter 1
  const labAngle = (di, P, ts, i) => { const d = decay(di, P, ts, 0); return i === 1 ? d.th1 : d.th2; };

  const REACTIONS = [
    { ma: MASS.p, mb: MASS.p, fin: [MASS.p, MASS.p, MASS.p, MASS.p], tex: 'pp\\to ppp\\bar p' },
    { ma: MASS.p, mb: MASS.p, fin: [MASS.p, MASS.p, MASS.pi0], tex: 'pp\\to pp\\pi^0' },
    { ma: MASS.pi, mb: MASS.p, fin: [MASS.K0, MASS.Lam], tex: '\\pi^-p\\to K^0\\Lambda' },
    { ma: MASS.e, mb: MASS.e, fin: [MASS.Z], tex: 'e^+e^-\\to Z' },
  ];
  const sFixed = (ma, mb, E) => ma * ma + mb * mb + 2 * E * mb;
  const sCollider = (E) => 4 * E * E;
  const sumM = (R) => R.fin.reduce((a, b) => a + b, 0);
  const thresholdFixed = (R) => (sumM(R) ** 2 - R.ma * R.ma - R.mb * R.mb) / (2 * R.mb);   // beam total energy
  const thresholdCollider = (R) => sumM(R) / 2;                                              // each beam, equal masses

  // Dalitz plot of D+ -> K- pi+ pi+ : x = m^2(K pi_a), y = m^2(K pi_b)
  const DAL = { M: MASS.Dp, m: [MASS.K, MASS.pi, MASS.pi] };
  function yRange(x, A = DAL) {
    const [m1, m2, m3] = A.m, M = A.M, m12 = Math.sqrt(x);
    if (m12 < m1 + m2 || m12 > M - m3) return null;
    const E1 = (x + m1 * m1 - m2 * m2) / (2 * m12), E3 = (M * M - x - m3 * m3) / (2 * m12), p1 = Math.sqrt(Math.max(0, E1 * E1 - m1 * m1)), p3 = Math.sqrt(Math.max(0, E3 * E3 - m3 * m3));
    return [(E1 + E3) ** 2 - (p1 + p3) ** 2, (E1 + E3) ** 2 - (p1 - p3) ** 2];
  }
  const inside = (x, y, A = DAL) => { const r = yRange(x, A); return !!r && y >= r[0] && y <= r[1]; };
  // energies and momentum magnitudes of the three daughters in the parent rest frame, and the angles between them
  function config(x, y, A = DAL) {
    const [m1, m2, m3] = A.m, M = A.M, s = M * M + m1 * m1 + m2 * m2 + m3 * m3, z = s - x - y;   // z = m23^2
    const E = [(M * M + m1 * m1 - z) / (2 * M), (M * M + m2 * m2 - y) / (2 * M), (M * M + m3 * m3 - x) / (2 * M)];
    const p = E.map((e, i) => Math.sqrt(Math.max(0, e * e - A.m[i] ** 2)));
    const c12 = (p[2] * p[2] - p[0] * p[0] - p[1] * p[1]) / (2 * p[0] * p[1] || 1);   // p3 = -(p1 + p2)
    return { E, p, z, cos12: clamp(c12, -1, 1) };
  }
  const bw = (m2, M0 = MASS.Kst, G = MASS.GKst) => (M0 * M0 * G * G) / ((m2 - M0 * M0) ** 2 + M0 * M0 * G * G);
  function dalitzEvents(nev, res, seed = 7) {
    let st = seed >>> 0; const rnd = () => ((st = (Math.imul(st, 1664525) + 1013904223) >>> 0) / 4294967296);
    const [m1, m2, m3] = DAL.m, M = DAL.M, x0 = (m1 + m2) ** 2, x1 = (M - m3) ** 2, out = [], wmax = 1 + res;
    let guard = 0;
    while (out.length < nev && guard++ < nev * 200) {
      const x = x0 + (x1 - x0) * rnd(), y = x0 + (x1 - x0) * rnd();
      if (!inside(x, y)) continue;
      const w = (1 - res) + res * (bw(x) + bw(y)) * 1.0;
      if (rnd() * wmax <= w) out.push([x, y]);
    }
    return out;
  }
  const M = { MASS, lambda, pstar, estar, minv, boostX, DECAYS, decay, labAngle, REACTIONS, sFixed, sCollider, sumM, thresholdFixed, thresholdCollider, DAL, yRange, inside, config, bw, dalitzEvents };
  (window.LabModels = window.LabModels || {})['relativistic-kinematics'] = M;
  if (!L.fig) return; // model-only load (checks)
  const T = L.T, fmt = L.fmt;

  /* ================= 1. two-body decay: rest frame and lab frame (3D) ================= */
  D['two-body-decay'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g1 = L.h('div', '', st.c2);
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const di = Math.round(v.dec), Dk = DECAYS[di], ts = v.ts * DEG, ps = v.ps * DEG, d = decay(di, v.p, ts, ps), tex = Dk.tex;
      st.d = d; st.di = di;
      L.setText(st.cap1, T(tx`Momentum space, with the parent \(${tex[0]}\) moving along \(p_x\). In its rest frame the daughters fly apart back to back with momentum \(p^*\), so their momenta fill a sphere; seen from the lab, the boost stretches that sphere by \(\gamma\) along the flight direction and shifts it forward, into the two ellipsoids. The arrows of \(${tex[1]}\) (blue) and \(${tex[2]}\) (orange) always add up to the parent’s momentum. Drag the gold knob to change the decay direction.`, tx`運動量空間で、親粒子 \(${tex[0]}\) は \(p_x\) の方向に動いています。静止系では娘粒子は運動量 \(p^*\) で背中合わせに飛び去るので、その運動量は球面を満たします。実験室系から見ると、ブーストがその球を飛行方向に \(\gamma\) 倍に引き伸ばして前方へずらし、2 つの楕円体になります。\(${tex[1]}\)（青）と \(${tex[2]}\)（オレンジ）の矢印は、常に足すと親粒子の運動量になります。金色のつまみをドラッグすると崩壊の向きが変わります。`));
      L.setText(st.cap2, T(tx`Lab angle of each daughter against the rest-frame angle \(\theta^*\) of \(${tex[1]}\). A daughter slower in the rest frame than the parent is in the lab, \(\beta^*<\beta\), can never go backward and never exceeds a largest angle.`, tx`各娘粒子の実験室系での角度を、\(${tex[1]}\) の静止系での角度 \(\theta^*\) に対して描いています。静止系での速さが実験室系での親粒子の速さより遅い娘粒子（\(\beta^*<\beta\)）は、決して後ろへ進めず、ある最大の角度を超えることもありません。`));
      L.setText(st.cap3, T(tx`Lab energies against \(\cos\theta^*\): straight lines, \(E=\gamma(E^*+\beta p^*\cos\theta^*)\). A flat distribution in \(\cos\theta^*\) gives a flat energy spectrum between the two ends.`, tx`\(\cos\theta^*\) に対する実験室系でのエネルギーで、直線 \(E=\gamma(E^*+\beta p^*\cos\theta^*)\) です。\(\cos\theta^*\) について一様な分布は、両端の間で一様なエネルギースペクトルを与えます。`));
      st.g1.replaceChildren(); st.g2.replaceChildren(); st.leg.replaceChildren();
      const f = L.fig(st.g1, { x: [0, 180], y: [0, 180], aspect: 0.58, maxH: 230, xlabel: tx`\(\theta^*\) (°)`, ylabel: T('lab angle (°)', '実験室系の角度（°）'), ticksX: [[0, '0'], [45, '45'], [90, '90'], [135, '135'], [180, '180']], ticksY: [[0, '0'], [45, '45'], [90, '90'], [135, '135'], [180, '180']] });
      f.line([[0, 0], [180, 180]], { c: 'muted', w: 1, dash: '3 4', layer: 'under' });
      f.line(L.sample(0, 180, 181, (t) => [t, labAngle(di, v.p, t * DEG, 1) / DEG]), { c: 'c1', w: 2.4 });
      f.line(L.sample(0, 180, 181, (t) => [t, labAngle(di, v.p, t * DEG, 2) / DEG]), { c: 'c2', w: 2.4 });
      if (d.max1) f.hline(d.max1 / DEG, { c: 'c1', w: 1, dash: '5 4' });
      if (d.max2) f.hline(d.max2 / DEG, { c: 'c2', w: 1, dash: '5 4' });
      f.dot(v.ts, d.th1 / DEG, { c: 'hl', r: 5 }); f.dot(v.ts, d.th2 / DEG, { c: 'hl', r: 5 });
      const Emax = d.gamma * (Math.max(d.E1s, d.E2s) + d.beta * d.p) * 1.08;
      const g = L.fig(st.g2, { x: [-1, 1], y: [0, Emax], aspect: 0.5, maxH: 210, xlabel: tx`\(\cos\theta^*\)`, ylabel: tx`\(E\) (GeV)` });
      g.line([[-1, d.gamma * (d.E1s - d.beta * d.p)], [1, d.gamma * (d.E1s + d.beta * d.p)]], { c: 'c1', w: 2.4 });
      g.line([[-1, d.gamma * (d.E2s + d.beta * d.p)], [1, d.gamma * (d.E2s - d.beta * d.p)]], { c: 'c2', w: 2.4 });
      g.dot(Math.cos(ts), d.q1[0], { c: 'hl', r: 5 }); g.dot(Math.cos(ts), d.q2[0], { c: 'hl', r: 5 });
      L.legend(st.leg, [{ c: 'c1', label: tx`\(${tex[1]}\)` }, { c: 'c2', label: tx`\(${tex[2]}\)` }, { c: 'muted', label: T('parent momentum', '親粒子の運動量') }, { c: 'hl', label: T('this decay', 'この崩壊') }]);
      const mrec = minv(d.q1, d.q2);
      ctx.readout([
        { k: tx`\(p^*\)`, v: tx`\(${fmt(d.p * 1000, 1)}\ \mathrm{MeV}\)` },
        { k: tx`\(\gamma,\ \beta\)`, v: tx`\(${fmt(d.gamma, 3)},\ ${fmt(d.beta, 4)}\)` },
        { k: T(tx`lab energies \(E_1,\ E_2\)`, tx`実験室系のエネルギー \(E_1,\ E_2\)`), v: tx`\(${fmt(d.q1[0], 4)},\ ${fmt(d.q2[0], 4)}\ \mathrm{GeV}\)` },
        { k: T('lab angles', '実験室系の角度'), v: tx`\(${fmt(d.th1 / DEG, 1)}^\circ,\ ${fmt(d.th2 / DEG, 1)}^\circ\)` },
        { k: T(tx`invariant mass \(\sqrt{(p_1+p_2)^2}\)`, tx`不変質量 \(\sqrt{(p_1+p_2)^2}\)`), v: tx`\(${fmt(mrec * 1000, 2)}\ \mathrm{MeV}\)`, tone: 'key' },
      ], d.max1 || d.max2
        ? T(tx`Here ${d.max1 ? tx`\(${tex[1]}\)` : ''}${d.max1 && d.max2 ? T(' and ', '') : ''}${d.max2 ? tx`\(${tex[2]}\)` : ''} cannot go beyond ${d.max1 ? fmt(d.max1 / DEG, 1) + '°' : ''}${d.max1 && d.max2 ? ' and ' : ''}${d.max2 ? fmt(d.max2 / DEG, 1) + '°' : ''}: the whole ellipsoid lies ahead of the origin. Every decay still reconstructs the parent’s mass exactly.`, tx`ここでは ${d.max1 ? tx`\(${tex[1]}\) は ${fmt(d.max1 / DEG, 1)}°` : ''}${d.max1 && d.max2 ? '、' : ''}${d.max2 ? tx`\(${tex[2]}\) は ${fmt(d.max2 / DEG, 1)}°` : ''} を超えられません。楕円体全体が原点より前にあるからです。それでもどの崩壊からも親粒子の質量が正確に再構成されます。`)
        : T('The ellipsoids still enclose the origin, so a daughter can come out at any angle, even backward. Whatever the direction, the invariant mass of the pair is the parent’s mass.', '楕円体はまだ原点を囲んでいるので、娘粒子はどの角度にも、後ろ向きにさえ出てこられます。向きにかかわらず、組の不変質量は親粒子の質量です。'));
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.85 : 0.72, maxH: 460, camera: (ctx.host.clientWidth || 900) < 560 ? [1.1, -5.4, 2.6] : [1.0, -4.1, 2.1], target: [1.2, 0, 0], fov: 34,
        label: T('3D momentum space of a two-body decay with the momentum ellipsoids of both daughters. Drag to rotate; drag the gold knob to change the decay direction.', '2 体崩壊の運動量空間と両方の娘粒子の運動量楕円体の 3D 表示。ドラッグで回転、金色のつまみで崩壊の向きを変えられます。'),
        init(S) {
          st.flat = false;
          S.axes({ len: 2.7, names: [tx`\(p_x\)`, '', ''], negFrac: 0.12, only: [0] }); S.axes({ len: 0.9, names: ['', tx`\(p_y\)`, tx`\(p_z\)`], negFrac: 1, only: [1, 2] });
          const ell = (i) => (u, w) => [0, 0, 0];
          st.e1 = S.surface(ell(1), { u: [0, 1], v: [0, 1], nu: 48, nv: 32, c: 'c1', opacity: 0.22, rough: 0.4 });
          st.e2 = S.surface(ell(2), { u: [0, 1], v: [0, 1], nu: 48, nv: 32, c: 'c2', opacity: 0.22, rough: 0.4 });
          st.rim1 = S.tube([[0, 0, 0], [1e-3, 0, 0]], { r: 0.008, c: 'c1', closed: true }); st.rim2 = S.tube([[0, 0, 0], [1e-3, 0, 0]], { r: 0.008, c: 'c2', closed: true });
          st.aP = S.arrow([0, 0, 0], [1, 0, 0], { c: 'muted', r: 0.03 });
          st.a1 = S.arrow([0, 0, 0], [1, 0, 0], { c: 'c1', r: 0.032 }); st.a2 = S.arrow([0, 0, 0], [1, 0, 0], { c: 'c2', r: 0.032 });
          st.close = S.lines([], { c: 'muted', opacity: 0.7 });
          st.l1 = S.label(tx`\(${tex[1]}\)`, [0, 0, 0], { c: 'c1' }); st.l2 = S.label(tx`\(${tex[2]}\)`, [0, 0, 0], { c: 'c2' }); st.lP = S.label(tx`\(${tex[0]}\)`, [0, 0, 0], { small: true });
          st.knob = S.handle([0, 0, 0], { c: 'hl', r: 0.07, facing: true, onDrag: (q) => {
            const dd = st.d, k = st.k, cx = dd.gamma * dd.beta * dd.E1s * k, u = [(q.x - cx) / dd.gamma, q.y, q.z].map((x) => x / (dd.p * k)), r = Math.hypot(...u) || 1;
            const th = Math.acos(clamp(u[0] / r, -1, 1)) / DEG, ph = Math.atan2(u[2], u[1]) / DEG;
            ctx.set('ps', clamp(Math.round(ph), -180, 180), true); ctx.set('ts', clamp(Math.round(th), 0, 180));
            return st.tip1;
          } });
          st.tex = tex.join();
          S.settle(3000);
        },
        update(S) {
          const dd = st.d, Dn = DECAYS[st.di];
          if (st.tex !== Dn.tex.join()) { st.tex = Dn.tex.join(); st.l1.set(null, tx`\(${Dn.tex[1]}\)`); st.l2.set(null, tx`\(${Dn.tex[2]}\)`); st.lP.set(null, tx`\(${Dn.tex[0]}\)`); }
          const ext = Math.max(dd.gamma * (dd.beta * Math.max(dd.E1s, dd.E2s) + dd.p), dd.p * 1.6, dd.gamma * dd.beta * dd.M), k = (st.k = 2.3 / ext);
          const ell = (Es) => (u, w) => { const th = PI * u, ph = 2 * PI * w; return [k * dd.gamma * (dd.p * Math.cos(th) + dd.beta * Es), k * dd.p * Math.sin(th) * Math.cos(ph), k * dd.p * Math.sin(th) * Math.sin(ph)]; };
          st.e1.update(ell(dd.E1s)); st.e2.update(ell(dd.E2s));
          const rim = (Es) => L.seq(96, (i) => { const th = PI / 2, ph = (2 * PI * i) / 96; return [k * dd.gamma * dd.beta * Es, k * dd.p * Math.sin(th) * Math.cos(ph), k * dd.p * Math.sin(th) * Math.sin(ph)]; });
          st.rim1.update(rim(dd.E1s)); st.rim2.update(rim(dd.E2s));
          const P = [k * (dd.q1[1] + dd.q2[1]), 0, 0], t1 = [k * dd.q1[1], k * dd.q1[2], k * dd.q1[3]], t2 = [k * dd.q2[1], k * dd.q2[2], k * dd.q2[3]];
          st.tip1 = t1;
          st.aP.set([0, 0, 0], P); st.a1.set([0, 0, 0], t1); st.a2.set([0, 0, 0], t2);
          st.close.update([[t1, P], [t2, P]]);
          st.knob.at(t1); st.l1.set(t1.map((x, i) => x + (i === 2 ? 0.12 : 0))); st.l2.set(t2.map((x, i) => x + (i === 2 ? -0.12 : 0))); st.lP.set([P[0] + 0.1, 0, -0.18]);
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const dd = d, ext = Math.max(dd.gamma * (dd.beta * Math.max(dd.E1s, dd.E2s) + dd.p), dd.p * 1.4) * 1.1;
          const f2 = L.fig(st.v3, { x: [-ext * 0.5, ext], y: [-ext * 0.6, ext * 0.6], equal: true, xlabel: tx`\(p_x\)`, ylabel: tx`\(p_\perp\)`, maxH: 380 });
          for (const [Es, c] of [[dd.E1s, 'c1'], [dd.E2s, 'c2']]) f2.line(L.sample(0, 2 * PI, 120, (a) => [dd.gamma * (dd.p * Math.cos(a) + dd.beta * Es), dd.p * Math.sin(a)]), { c, w: 1.6 });
          const tp = (q) => [q[1], Math.hypot(q[2], q[3]) * (Math.sin(ps) >= 0 ? 1 : -1)];
          f2.arrow([0, 0], tp(dd.q1), { c: 'c1', w: 2.2 }); f2.arrow([0, 0], [tp(dd.q2)[0], -tp(dd.q1)[1]], { c: 'c2', w: 2.2 }); f2.arrow([0, 0], [dd.q1[1] + dd.q2[1], 0], { c: 'muted', w: 2 });
        },
      });
    },
  };

  /* ================= 2. threshold energy: fixed target against colliding beams ================= */
  const eTeX = (E) => (E >= 1e6 ? tx`${fmt(E / 1e6, 3)}\ \mathrm{PeV}` : E >= 1e3 ? tx`${fmt(E / 1e3, 3)}\ \mathrm{TeV}` : E >= 1 ? tx`${fmt(E, 3)}\ \mathrm{GeV}` : tx`${fmt(E * 1000, 3)}\ \mathrm{MeV}`);
  D['threshold-energy'] = {
    render(ctx, v) {
      const R = REACTIONS[Math.round(v.rx)], E = 10 ** v.logE, Ef = thresholdFixed(R), Ec = thresholdCollider(R), W = sumM(R);
      const sF = Math.sqrt(sFixed(R.ma, R.mb, Math.max(E, R.ma))), sC = Math.sqrt(sCollider(Math.max(E, R.ma)));
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Energy available to make new particles, \(\sqrt s\), against beam energy, for \(${R.tex}\). On a fixed target \(\sqrt s\) grows only as \(\sqrt{2Em_b}\); with two beams meeting head on it is the full \(2E\). The reaction can happen only above the gold line \(\sqrt s=\sum m_f\). Drag the gold point along the energy axis. Both axes are logarithmic.`, tx`新しい粒子を作るのに使えるエネルギー \(\sqrt s\) を、\(${R.tex}\) についてビームのエネルギーに対して描いています。固定標的では \(\sqrt s\) は \(\sqrt{2Em_b}\) のようにしか増えませんが、2 つのビームを正面衝突させると \(2E\) 全部になります。反応が起こるのは金色の線 \(\sqrt s=\sum m_f\) より上だけです。金色の点をエネルギーの軸に沿ってドラッグしてください。両軸とも対数目盛りです。`));
      const lg = Math.log10, lx0 = Math.max(-3.4, lg(R.ma) - 0.5), lx1 = 8, ly0 = lg(R.ma + R.mb) - 0.7, ly1 = 4.6, lxv = Math.max(lx0, v.logE);
      const tk = (a, b) => { const out = []; for (let e = Math.ceil(a); e <= b; e += 1) if (e % 2 === 0 || b - a < 8) out.push([e, e === 0 ? '1' : `1e${e}`]); return out; };
      const f = L.fig(c1, { x: [lx0, lx1], y: [ly0, ly1], aspect: 0.72, maxH: 400, xlabel: T(tx`beam energy \(E\) (GeV)`, tx`ビームのエネルギー \(E\)（GeV）`), ylabel: tx`\(\sqrt s\) (GeV)`, ticksX: tk(lx0, lx1), ticksY: tk(ly0, ly1) });
      const e0 = Math.max(lx0, lg(R.ma) + 1e-6);
      f.line(L.sample(e0, lx1, 200, (x) => [x, lg(Math.sqrt(sFixed(R.ma, R.mb, 10 ** x)))]), { c: 'c1', w: 2.4 });
      f.line(L.sample(e0, lx1, 200, (x) => [x, Math.min(ly1, lg(2 * 10 ** x))]).filter((p) => p[1] < ly1), { c: 'c4', w: 2.4 });
      f.hline(lg(W), { c: 'hl', w: 2 });
      f.vline(lg(Ef), { c: 'c1', w: 1, dash: '4 4', layer: 'under' }); f.vline(lg(Ec), { c: 'c4', w: 1, dash: '4 4', layer: 'under' });
      f.text(lx1 - 0.15, lg(W), tx`\(\sum m_f=${fmt(W, 3)}\) GeV`, { small: true, anchor: 'end', dy: 16, c: 'hl', layer: 'main' });
      f.handle(lxv, lg(sF), { c: 'hl', axis: 'x', bounds: [lx0, lx1, ly0, ly1], label: T('beam energy', 'ビームのエネルギー'), onDrag: (x) => ctx.set('logE', clamp(Math.round(x * 100) / 100, Math.max(-3, Math.ceil(lx0 * 100) / 100), 8)) });
      f.dot(lxv, Math.min(ly1, lg(sC)), { c: 'c4', r: 5 });
      L.h('p', 'lab-cap', c2, T(tx`Where the beam energy goes, at the energy chosen. In a fixed-target collision most of it is spent moving the center of mass forward, \(E_{\rm tot}-\sqrt s\); only \(\sqrt s\) can become new mass. In a symmetric collider the center of mass is at rest and nothing is wasted.`, tx`選んだエネルギーで、ビームのエネルギーがどこへ行くかを示します。固定標的での衝突では、その大部分は重心を前へ動かすのに費やされ（\(E_{\rm tot}-\sqrt s\)）、新しい質量になれるのは \(\sqrt s\) だけです。対称な衝突型加速器では重心は静止していて、何も無駄になりません。`));
      const Etot = Math.max(E, R.ma) + R.mb, Ecol = 2 * Math.max(E, R.ma);
      const b = L.fig(c2, { x: [0, 1], y: [0, 2.4], axes: false, grid: false, aspect: 0.55, maxH: 230 });
      const bar = (y, tot, use, lab) => { b.rect(0.02, y, 0.96, 0.5, { c: 'muted', fill: true, fo: 0.18, w: 1 }); b.rect(0.02, y, 0.96 * Math.min(1, use / tot), 0.5, { c: use >= W ? 'c3' : 'c2', fill: true, fo: 0.75, nostroke: true }); b.text(0.02, y + 0.5, lab, { small: true, anchor: 'start', dy: -6 }); b.text(0.98, y + 0.25, `${fmt((100 * use) / tot, 1)}%`, { small: true, anchor: 'end', dy: 4 }); };
      bar(1.6, Etot, sF, T(tx`fixed target: \(\sqrt s\) out of \(E+m_b\)`, tx`固定標的：\(E+m_b\) のうちの \(\sqrt s\)`));
      bar(0.4, Ecol, sC, T(tx`collider: \(\sqrt s\) out of \(2E\)`, tx`衝突型：\(2E\) のうちの \(\sqrt s\)`));
      L.legend(ctx.host, [{ c: 'c1', label: T('fixed target', '固定標的') }, { c: 'c4', label: T('colliding beams', '衝突ビーム') }, { c: 'hl', label: T(tx`threshold \(\sum m_f\)`, tx`しきい値 \(\sum m_f\)`) }, { c: 'c3', kind: 'fill', label: T('above threshold', 'しきい値より上') }, { c: 'c2', kind: 'fill', label: T('below threshold', 'しきい値より下') }]);
      const okF = sF >= W, okC = sC >= W;
      ctx.readout([
        { k: T('beam energy', 'ビームのエネルギー'), v: tx`\(${eTeX(E)}\)` },
        { k: T(tx`\(\sqrt s\): fixed target, collider`, tx`\(\sqrt s\)：固定標的、衝突型`), v: tx`\(${fmt(sF, 4)},\ ${fmt(sC, 4)}\ \mathrm{GeV}\)` },
        { k: T('threshold, fixed target (beam energy)', 'しきい値、固定標的（ビームのエネルギー）'), v: tx`\(${eTeX(Ef)}\)`, tone: okF ? 'good' : undefined },
        { k: T('threshold, collider (each beam)', 'しきい値、衝突型（各ビーム）'), v: tx`\(${eTeX(Ec)}\)`, tone: okC ? 'good' : undefined },
        { k: T('ratio of the two thresholds', '2 つのしきい値の比'), v: fmt(Ef / Ec, 4), tone: 'key' },
      ], Math.round(v.rx) === 0
        ? T('This is the reaction that discovered the antiproton in 1955: on a fixed proton target it needs a beam of kinetic energy 6 proton masses, 5.63 GeV, which is why the Bevatron at Berkeley was built for about 6 GeV.', 'これは 1955 年に反陽子を発見した反応です。固定した陽子標的では、陽子質量の 6 倍、5.63 GeV の運動エネルギーのビームが必要です。バークレーのベバトロンが約 6 GeV で作られたのはそのためです。')
        : Math.round(v.rx) === 3
          ? T(tx`To make a Z on electrons at rest, a positron beam would need \(M_Z^2/2m_e\), about 8 PeV, far beyond any accelerator; two beams of 45.6 GeV, as at LEP, do the same job.`, tx`静止した電子に当てて Z を作るには、陽電子ビームに \(M_Z^2/2m_e\)、約 8 PeV が必要で、どんな加速器もはるかに超えています。LEP のように 45.6 GeV のビームを 2 本ぶつければ、同じことができます。`)
          : T('Above threshold, any extra energy in a fixed-target collision mostly goes into the forward motion of the products, not into heavier final states. The higher the energy, the worse the ratio, which is why every frontier machine since the 1970s has been a collider.', 'しきい値より上でも、固定標的での衝突の余分なエネルギーの大部分は、より重い終状態ではなく生成物の前向きの運動に回ります。エネルギーが高いほど比は悪くなり、1970 年代以降の最先端の加速器がすべて衝突型なのはそのためです。'));
    },
  };

  /* ================= 3. Dalitz plot of a three-body decay ================= */
  D['dalitz-plot'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const key = `${v.res},${v.nev}`;
      if (st.key !== key) { st.key = key; st.ev = dalitzEvents(Math.round(v.nev), v.res); }
      const ev = st.ev, [m1, m2, m3] = DAL.m, Mx = DAL.M, x0 = (m1 + m2) ** 2, x1 = (Mx - m3) ** 2, pad = 0.08;
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Dalitz plot of \(D^+\to K^-\pi^+\pi^+\): each decay is a point at its two invariant masses squared, \(m^2_{K\pi_a}\) and \(m^2_{K\pi_b}\). Energy and momentum conservation confine the points to the curved region; with no forces between the products they fill it uniformly. A resonance, here the \(K^*(892)\), makes bands at \(m^2=0.795\ \mathrm{GeV^2}\). Drag the gold point to see that decay’s momenta.`, tx`\(D^+\to K^-\pi^+\pi^+\) のダリッツプロットです。各崩壊は、2 つの不変質量の 2 乗 \(m^2_{K\pi_a}\) と \(m^2_{K\pi_b}\) の位置にある点です。エネルギーと運動量の保存によって点は曲線で囲まれた領域に閉じ込められ、生成物の間に力がはたらかなければ一様に満たします。共鳴、ここでは \(K^*(892)\) は、\(m^2=0.795\ \mathrm{GeV^2}\) に帯を作ります。金色の点をドラッグすると、その崩壊の運動量が見られます。`));
      const f = L.fig(c1, { x: [x0 - pad, x1 + pad], y: [x0 - pad, x1 + pad], equal: true, maxH: 440, xlabel: tx`\(m^2_{K\pi_a}\) (GeV\(^2\))`, ylabel: tx`\(m^2_{K\pi_b}\) (GeV\(^2\))` });
      const up = [], lo = [];
      for (let i = 0; i <= 300; i++) { const x = x0 + ((x1 - x0) * i) / 300, r = yRange(x); if (r) { lo.push([x, r[0]]); up.push([x, r[1]]); } }
      f.poly([...lo, ...up.reverse()], { c: 'c1', w: 2, fo: 0.06, layer: 'under' });
      const gE = f.group('main'), sel = (nshow) => { gE.replaceChildren(); for (let i = 0; i < nshow; i++) gE.appendChild(f.dot(ev[i][0], ev[i][1], { c: 'c1', r: 2.1, layer: 'main' })); };
      sel(ev.length);
      const m0 = MASS.Kst ** 2; f.vline(m0, { c: 'c2', w: 1, dash: '4 4', layer: 'under' }); f.hline(m0, { c: 'c2', w: 1, dash: '4 4', layer: 'under' });
      const isIn = inside(v.x, v.y);
      f.handle(v.x, v.y, { c: 'hl', bounds: [x0, x1, x0, x1], label: T('one decay', '1 つの崩壊'), onDrag: (x, y) => { ctx.set('x', Math.round(clamp(x, x0, x1) * 1000) / 1000, true); ctx.set('y', Math.round(clamp(y, x0, x1) * 1000) / 1000); } });
      L.h('p', 'lab-cap', c2, T(tx`The momenta of the three products in the \(D^+\) rest frame for the chosen point. They always close into a triangle, because they sum to zero; on the boundary of the plot the triangle collapses and all three move along one line.`, tx`選んだ点での、\(D^+\) の静止系における 3 つの生成物の運動量です。和がゼロなので常に閉じた三角形になり、プロットの境界では三角形がつぶれて 3 つとも 1 本の直線に沿って動きます。`));
      const g = L.fig(c2, { x: [-0.95, 0.95], y: [-0.95, 0.95], equal: true, axes: false, grid: false, maxH: 260 });
      g.circle(0, 0, 0.9, { c: 'muted', w: 0.8, dash: '2 4', layer: 'under' });
      let C = null;
      if (isIn) {
        C = config(v.x, v.y);
        const a1 = [C.p[0], 0], ang = Math.acos(C.cos12), a2 = [C.p[1] * Math.cos(ang), C.p[1] * Math.sin(ang)], a3 = [-(a1[0] + a2[0]), -(a1[1] + a2[1])];
        g.arrow([0, 0], a1, { c: 'c3', w: 2.6 }); g.arrow([0, 0], a2, { c: 'c2', w: 2.4 }); g.arrow([0, 0], a3, { c: 'c4', w: 2.4 });
        g.seg(a1, [a1[0] + a2[0], a1[1] + a2[1]], { c: 'c2', w: 1, dash: '3 3' }); g.seg([a1[0] + a2[0], a1[1] + a2[1]], [0, 0], { c: 'c4', w: 1, dash: '3 3' });
        g.text(a1[0], a1[1], tx`\(K^-\)`, { small: true, dx: 6, dy: 12, anchor: 'start', c: 'c3' }); g.text(a2[0], a2[1], tx`\(\pi^+_a\)`, { small: true, dx: 6, anchor: 'start', c: 'c2' }); g.text(a3[0], a3[1], tx`\(\pi^+_b\)`, { small: true, dx: -6, anchor: 'end', c: 'c4' });
      } else g.text(0, 0, T('outside the allowed region', '許される領域の外'), { small: true, c: 'muted' });
      L.h('p', 'lab-cap', c2, T(tx`Projection onto \(m_{K\pi}\), both combinations of each event: the resonance stands out as a peak at 0.892 GeV on a smooth background from the other, wrong, combination.`, tx`\(m_{K\pi}\) への射影で、各事象の 2 つの組み合わせを両方入れています。共鳴は、もう一方の誤った組み合わせによるなめらかな背景の上に、0.892 GeV のピークとして目立ちます。`));
      const mlo = m1 + m2, mhi = Mx - m3, nb = 40, hist = new Array(nb).fill(0);
      for (const [x, y] of ev) for (const q of [x, y]) { const k = Math.floor(((Math.sqrt(q) - mlo) / (mhi - mlo)) * nb); if (k >= 0 && k < nb) hist[k]++; }
      const hm = Math.max(1, ...hist) * 1.1, h = L.fig(c2, { x: [mlo, mhi], y: [0, hm], aspect: 0.42, maxH: 170, xlabel: tx`\(m_{K\pi}\) (GeV)`, ylabel: T('events', '事象') });
      hist.forEach((c, k) => h.rect(mlo + ((mhi - mlo) * k) / nb, 0, (mhi - mlo) / nb * 0.92, c, { c: 'c1', fill: true, fo: 0.6, nostroke: true }));
      h.vline(MASS.Kst, { c: 'c2', w: 1, dash: '4 4' });
      L.legend(ctx.host, [{ c: 'c1', kind: 'dot', label: T('decays; allowed region', '崩壊、許される領域') }, { c: 'c2', dash: true, label: tx`\(K^*(892)\)` }, { c: 'c3', label: tx`\(K^-\)` }, { c: 'c4', label: tx`\(\pi^+_b\)` }]);
      const z = DAL.M ** 2 + m1 * m1 + m2 * m2 + m3 * m3 - v.x - v.y;
      ctx.readout([
        { k: tx`\(m_{K\pi_a},\ m_{K\pi_b}\)`, v: tx`\(${fmt(Math.sqrt(v.x), 3)},\ ${fmt(Math.sqrt(v.y), 3)}\ \mathrm{GeV}\)` },
        { k: tx`\(m_{\pi\pi}\)`, v: z > 0 ? tx`\(${fmt(Math.sqrt(z), 3)}\ \mathrm{GeV}\)` : '–' },
        { k: T('momenta in the rest frame', '静止系での運動量'), v: C ? tx`\(${fmt(C.p[0], 3)},\ ${fmt(C.p[1], 3)},\ ${fmt(C.p[2], 3)}\ \mathrm{GeV}\)` : T('none', 'なし'), tone: isIn ? 'key' : 'warn' },
        { k: T('decays shown', '表示した崩壊'), v: String(ev.length) },
      ], isIn
        ? T('The three invariant masses squared add up to a constant, so two of them fix the third, and with the energies they fix the whole configuration up to an overall rotation. Phase space is flat in these variables: any structure in the plot is dynamics.', '3 つの不変質量の 2 乗の和は一定なので、2 つが決まれば 3 つ目も決まり、エネルギーとあわせて、全体の回転を除いて配置全体が決まります。これらの変数では位相空間は平らで、プロットに現れる構造はすべて力学によるものです。')
        : T('No set of momenta can produce these invariant masses: the point lies outside the region allowed by energy and momentum conservation.', 'これらの不変質量を作る運動量の組はありません。点は、エネルギーと運動量の保存が許す領域の外にあります。'));
      st.anim = L.animator(ctx.host, (dt, t, lab) => { const k = Math.min(ev.length, Math.floor(t * 400)); sel(k); lab.textContent = T(`decays recorded: ${k}`, `記録した崩壊：${k}`); return k < ev.length; }, { autoplay: false, once: true, initialT: 1e4, playLabel: T('Record the decays', '崩壊を記録する') });
    },
  };
})();
