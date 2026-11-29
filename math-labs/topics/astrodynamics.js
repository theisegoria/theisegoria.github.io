'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  // numbers for TeX and labels: fixed decimals, never an exponent
  const fmt = (x, d = 3) => { if (!Number.isFinite(x)) return '–'; const a = Number(x.toFixed(d)); return (a < 0 ? '-' : '') + String(Math.abs(a)); };

  /* ---------------- models (no DOM) ----------------
   * Units: km, s, km/s. Two-body motion about a point mass with gravitational parameter mu.
   * 1. Vis-viva v^2 = mu (2/r - 1/a). A Hohmann transfer between circles r1 < r2 is the ellipse with periapsis r1 and
   *    apoapsis r2; it costs dv1 = v_p - v_c1 and dv2 = v_c2 - v_a and takes half the ellipse's period. A bi-elliptic
   *    transfer goes out to rb >= r2 on a first ellipse, raises its periapsis to r2 at rb, and brakes at r2. With R = r2/r1
   *    and costs in units of v_c1, the bi-elliptic cost with rb -> infinity is (sqrt 2 - 1)(1 + 1/sqrt R); it equals the
   *    Hohmann cost at R = 11.9388, and the Hohmann cost peaks at R = 15.5817, beyond which any bi-elliptic transfer wins.
   * 2. Plane changes: turning a velocity v through di costs 2 v sin(di/2); combined with a speed change v1 -> v2 it costs
   *    sqrt(v1^2 + v2^2 - 2 v1 v2 cos di). A launch due east from latitude phi reaches inclination phi; a launch at azimuth
   *    beta reaches cos i = cos phi sin beta. The ground moves east at 0.4651 cos(phi) km/s.
   * 3. A flyby is a hyperbola about the planet: e = 1 + rp vinf^2 / mu, turn angle delta with sin(delta/2) = 1/e, |vinf|
   *    the same in and out. In the Sun's frame v = V_p + vinf, so the speed and the specific energy change by
   *    dE = V_p . (vinf_out - vinf_in). */
  const MU = 398600.4418, RE = 6378, RGEO = 42164, G0 = 9.80665e-3, VROT = 0.4651;
  const MUJ = 1.26687e8, RJ = 71492, VJ = 13.07;
  const vc = (r, mu = MU) => Math.sqrt(mu / r);
  const visViva = (r, a, mu = MU) => Math.sqrt(mu * (2 / r - 1 / a));
  const period = (a, mu = MU) => TAU * Math.sqrt(a ** 3 / mu);
  function hohmann(r1, r2, mu = MU) {
    const a = (r1 + r2) / 2, vc1 = vc(r1, mu), vc2 = vc(r2, mu), vp = visViva(r1, a, mu), va = visViva(r2, a, mu);
    return { a, e: Math.abs(r2 - r1) / (r1 + r2), vc1, vc2, vp, va, dv1: Math.abs(vp - vc1), dv2: Math.abs(vc2 - va), dv: Math.abs(vp - vc1) + Math.abs(vc2 - va), tof: period(a, mu) / 2 };
  }
  function biElliptic(r1, r2, rb, mu = MU) {
    const a1 = (r1 + rb) / 2, a2 = (r2 + rb) / 2, vc1 = vc(r1, mu), vc2 = vc(r2, mu);
    const v1p = visViva(r1, a1, mu), v1a = visViva(rb, a1, mu), v2a = visViva(rb, a2, mu), v2p = visViva(r2, a2, mu);
    const dv1 = v1p - vc1, dv2 = v2a - v1a, dv3 = v2p - vc2;
    return { a1, a2, vc1, vc2, v1p, v1a, v2a, v2p, dv1, dv2, dv3, dv: dv1 + dv2 + dv3, tof: (period(a1, mu) + period(a2, mu)) / 2 };
  }
  // costs in units of v_c1 as functions of R = r2/r1
  const hohmannNorm = (R) => Math.sqrt((2 * R) / (1 + R)) - 1 + 1 / Math.sqrt(R) - Math.sqrt(2 / (R * (1 + R)));
  const biNorm = (R, k) => biElliptic(1, R, k * R, 1).dv;          // k = rb / r2
  const biInfNorm = (R) => (Math.SQRT2 - 1) * (1 + 1 / Math.sqrt(R));
  function bisect(f, lo, hi, n = 200) { let flo = f(lo); for (let i = 0; i < n; i++) { const m = 0.5 * (lo + hi), fm = f(m); if (Math.sign(fm) === Math.sign(flo)) { lo = m; flo = fm; } else hi = m; } return 0.5 * (lo + hi); }
  const crossover = () => bisect((R) => hohmannNorm(R) - biInfNorm(R), 5, 14);
  const hohmannPeak = () => bisect((R) => hohmannNorm(R * (1 + 1e-7)) - hohmannNorm(R * (1 - 1e-7)), 5, 30);
  // Kepler's equation M = E - e sin E (Newton, started at E = M or pi)
  function kepler(M, e) {
    M = ((M % TAU) + TAU) % TAU; let E = e < 0.8 ? M : PI;
    for (let i = 0; i < 60; i++) { const d = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); E -= d; if (Math.abs(d) < 1e-14) break; }
    return E;
  }
  // position and velocity on an ellipse (periapsis on +x, motion anticlockwise) t seconds after periapsis
  function ellPos(a, e, t, mu = MU) {
    const n = Math.sqrt(mu / a ** 3), E = kepler(n * t, e), nu = 2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(E / 2), Math.sqrt(1 - e) * Math.cos(E / 2));
    const r = a * (1 - e * Math.cos(E)), p = a * (1 - e * e), s = Math.sqrt(mu / p);
    return { x: r * Math.cos(nu), y: r * Math.sin(nu), r, nu, vx: -s * Math.sin(nu), vy: s * (e + Math.cos(nu)), v: visViva(r, a, mu) };
  }
  // RK4 for the two-body problem in the plane (for the checks and the flyby)
  function rk4(state, mu, dt, steps) {
    const f = ([x, y, u, w]) => { const r3 = Math.hypot(x, y) ** 3; return [u, w, (-mu * x) / r3, (-mu * y) / r3]; };
    let s = state.slice(); const out = [s];
    for (let i = 0; i < steps; i++) {
      const k1 = f(s), k2 = f(s.map((q, j) => q + 0.5 * dt * k1[j])), k3 = f(s.map((q, j) => q + 0.5 * dt * k2[j])), k4 = f(s.map((q, j) => q + dt * k3[j]));
      s = s.map((q, j) => q + (dt / 6) * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j])); out.push(s);
    }
    return out;
  }
  const energy = ([x, y, u, w], mu) => 0.5 * (u * u + w * w) - mu / Math.hypot(x, y);
  const massRatio = (dv, isp) => Math.exp(dv / (isp * G0));
  // a mission: legs of Kepler ellipses (periapsis on +x) and the burns between them
  function mission(r1, r2, bi, k) {
    if (!bi) {
      const h = hohmann(r1, r2), e = (r2 - r1) / (r1 + r2);
      return { bi, h, dv: h.dv, tof: h.tof, extent: r2,
        legs: [{ a: h.a, e, t0: 0, dur: h.tof, tp: 0 }],
        burns: [{ r: r1, th: 0, dv: h.dv1, v0: h.vc1, v1: h.vp }, { r: r2, th: PI, dv: h.dv2, v0: h.va, v1: h.vc2 }] };
    }
    const rb = k * r2, b = biElliptic(r1, r2, rb), h = hohmann(r1, r2);
    const e1 = (rb - r1) / (rb + r1), e2 = (rb - r2) / (rb + r2), T1 = period(b.a1) / 2, T2 = period(b.a2) / 2;
    return { bi, b, h, rb, dv: b.dv, tof: b.tof, extent: rb,
      legs: [{ a: b.a1, e: e1, t0: 0, dur: T1, tp: 0 }, { a: b.a2, e: e2, t0: T1, dur: T2, tp: T2 }],
      burns: [{ r: r1, th: 0, dv: b.dv1, v0: b.vc1, v1: b.v1p }, { r: rb, th: PI, dv: b.dv2, v0: b.v1a, v1: b.v2a }, { r: r2, th: 0, dv: -b.dv3, v0: b.v2p, v1: b.vc2 }] };
  }
  function missionAt(m, tm) {
    tm = clamp(tm, 0, m.tof);
    const lg = m.legs.find((q) => tm <= q.t0 + q.dur + 1e-9) || m.legs[m.legs.length - 1];
    return { ...ellPos(lg.a, lg.e, lg.tp + (tm - lg.t0)), leg: m.legs.indexOf(lg) };
  }

  /* ---- 2. plane changes ---- */
  const planeChange = (v, di) => 2 * v * Math.sin(di / 2);
  const combined = (v1, v2, di) => Math.sqrt(Math.max(0, v1 * v1 + v2 * v2 - 2 * v1 * v2 * Math.cos(di)));
  // GTO from a circular parking orbit r1 at inclination i (rad) to an equatorial circle r2: alpha of the inclination is
  // removed in the perigee burn, the rest in the apogee burn
  function gto(r1, r2, i, alpha) {
    const h = hohmann(r1, r2), dvp = combined(h.vc1, h.vp, alpha), dva = combined(h.va, h.vc2, i - alpha);
    return { ...h, dvp, dva, total: dvp + dva };
  }
  function bestSplit(r1, r2, i) {
    let lo = 0, hi = i; const f = (a) => gto(r1, r2, i, a).total, g = (Math.sqrt(5) - 1) / 2;
    for (let n = 0; n < 120; n++) { const a = hi - g * (hi - lo), b = lo + g * (hi - lo); if (f(a) < f(b)) hi = b; else lo = a; }
    return 0.5 * (lo + hi);
  }
  // launch azimuth from north for inclination i from latitude phi (rad): sin beta = cos i / cos phi (NaN if i < phi)
  const azimuth = (i, phi) => { const s = Math.cos(i) / Math.cos(phi); return s > 1 + 1e-12 ? NaN : Math.asin(Math.min(1, s)); };
  const rotBoost = (phi, beta = PI / 2) => VROT * Math.cos(phi) * Math.sin(beta);

  /* ---- 3. gravity assist ---- */
  function flyby(vinf, rp, mu = MUJ) {
    const a = mu / (vinf * vinf), e = 1 + rp / a, delta = 2 * Math.asin(1 / e);
    return { a, e, delta, b: rp * Math.sqrt(1 + (2 * mu) / (rp * vinf * vinf)), p: a * (e * e - 1), vp: Math.sqrt(vinf * vinf + (2 * mu) / rp) };
  }
  // the hyperbola in the planet frame: incoming direction phi (rad), s = +1 turns anticlockwise, -1 clockwise.
  // returns a function of time from periapsis (s) -> {x, y} in km, plus the asymptote centre and periapsis direction
  function hyperbola(vinf, rp, phi, s, mu = MUJ) {
    const F = flyby(vinf, rp, mu), a = F.a, e = F.e, q = Math.sqrt(e * e - 1), n = Math.sqrt(mu / a ** 3);
    const thIn = s * Math.acos(1 / e), rot = phi - thIn, c = Math.cos(rot), sn = Math.sin(rot);
    const R = (x, y) => [x * c - y * sn, x * sn + y * c];
    const atF = (H) => R(a * (e - Math.cosh(H)), s * a * q * Math.sinh(H));
    const Hof = (t) => { const M = n * t; let H = Math.asinh(M / e); for (let i = 0; i < 60; i++) { const d = (e * Math.sinh(H) - H - M) / (e * Math.cosh(H) - 1); H -= d; if (Math.abs(d) < 1e-13) break; } return H; };
    return { ...F, n, at: (t) => atF(Hof(t)), atF, tOfR: (r) => { const H = Math.acosh((r / a + 1) / e); return (e * Math.sinh(H) - H) / n; },
      centre: R(a * e, 0), peri: R(rp, 0), dirOut: phi + s * F.delta };
  }
  function assist(Vp, vinf, phi, rp, s, mu = MUJ) {
    const F = flyby(vinf, rp, mu), po = phi + s * F.delta;
    const vi = [vinf * Math.cos(phi), vinf * Math.sin(phi)], vo = [vinf * Math.cos(po), vinf * Math.sin(po)];
    const Vin = [Vp + vi[0], vi[1]], Vout = [Vp + vo[0], vo[1]];
    const sin = Math.hypot(...Vin), sout = Math.hypot(...Vout);
    return { ...F, vi, vo, Vin, Vout, sin, sout, dE: Vp * (vo[0] - vi[0]), dKE: 0.5 * (sout * sout - sin * sin), dv: Math.hypot(vo[0] - vi[0], vo[1] - vi[1]) };
  }

  const M = { MU, RE, RGEO, G0, VROT, MUJ, RJ, VJ, vc, visViva, period, hohmann, biElliptic, hohmannNorm, biNorm, biInfNorm, bisect, crossover, hohmannPeak,
    kepler, ellPos, rk4, energy, massRatio, mission, missionAt, planeChange, combined, gto, bestSplit, azimuth, rotBoost, flyby, hyperbola, assist };
  (window.LabModels = window.LabModels || {})['astrodynamics'] = M;

  /* ---------------- shared frame: a 3D column beside a 2D column ---------------- */
  function frame(ctx) {
    const st = ctx.state;
    if (st.frame && st.frame.isConnected) return st;
    ctx.host.replaceChildren();
    st.frame = L.h('div', '', ctx.host);
    const row = L.h('div', 'lab-row is-wide', st.frame);
    st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
    st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
    st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
    st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2);
    st.leg = L.h('div', '', st.frame);
    return st;
  }
  const narrow = (ctx) => (ctx.host.clientWidth || 900) < 560;
  const hrs = (s) => (s < 72 * 3600 ? T(`${fmt(s / 3600, 2)} h`, `${fmt(s / 3600, 2)} 時間`) : T(`${fmt(s / 86400, 2)} days`, `${fmt(s / 86400, 2)} 日`));
  // a small spacecraft: gold-foiled bus, two solar wings and an apogee-engine bell (drawn far larger than to scale)
  function spacecraft(S, size) {
    const TH = S.THREE, g = new TH.Group();
    const foil = S.mat('#c9a14a', { metal: 0.9, rough: 0.32 }), cell = S.mat('#1f3463', { metal: 0.35, rough: 0.28 }), frameM = S.mat('#b8bcc2', { metal: 0.85, rough: 0.3 });
    const bus = new TH.Mesh(new TH.BoxGeometry(1, 1, 1), foil); g.add(bus);
    for (const sg of [-1, 1]) {
      const arm = new TH.Mesh(new TH.CylinderGeometry(0.04, 0.04, 0.6, 8), frameM); arm.position.set(0, 0, sg * 0.8); arm.rotation.x = PI / 2; g.add(arm);
      const wing = new TH.Mesh(new TH.BoxGeometry(0.9, 0.03, 2.2), cell); wing.position.set(0, 0, sg * 2.2); g.add(wing);
    }
    const bell = new TH.Mesh(new TH.ConeGeometry(0.28, 0.5, 18, 1, true), frameM); bell.rotation.z = PI / 2; bell.position.set(-0.72, 0, 0); g.add(bell);
    g.scale.setScalar(size); S.add(g);
    g.place = (p, vdir) => { g.position.set(p[0], p[1], p[2] || 0); g.rotation.set(0, 0, Math.atan2(vdir[1], vdir[0])); S.invalidate(); };
    return g;
  }
  // a label beside segment a-b, on the side away from the point `away`, at fraction u along it
  const tagSeg = (f, a, b, s, c, away, u = 0.5) => {
    const mx = a[0] + (b[0] - a[0]) * u, my = a[1] + (b[1] - a[1]) * u, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    let nx = -dy / l, ny = dx / l; if ((mx - away[0]) * nx + (my - away[1]) * ny < 0) { nx = -nx; ny = -ny; }
    f.text(mx, my, s, { anchor: Math.abs(nx) < 0.4 ? 'middle' : nx > 0 ? 'start' : 'end', dx: 9 * nx, dy: ny >= 0 ? -6 - 4 * ny : 10 - 8 * ny, small: true, c, layer: 'main' });
  };
  const ARROW = 0.3, ARROW2 = 0.45;                   // scene units per km/s for velocity and burn arrows

  /* ================= 1. Hohmann and bi-elliptic transfers (3D) ================= */
  D['hohmann-transfer'] = {
    three: true,
    render(ctx, v) {
      const st = frame(ctx);
      const r1 = RE + v.h1, r2 = Math.max(v.r2, r1 * 1.01), bi = Math.round(v.mode) === 1, kb = v.k, R = r2 / r1;
      const m = mission(r1, r2, bi, kb), h = m.h;
      st.m = m; st.r1 = r1; st.r2 = r2;
      L.setText(st.cap1, T(tx`The Earth to scale with the initial circular orbit (\(r_1=${fmt(r1, 0)}\) km), the target orbit (\(r_2=${fmt(r2, 0)}\) km) and the ${bi ? 'two half-ellipses of the bi-elliptic transfer' : 'Hohmann transfer ellipse'}. Orange arrows are the burns, drawn to scale in km/s; the spacecraft moves at its true speed from Kepler's equation, with the trip shortened to a few seconds. Drag the gold point to change the target radius. The spacecraft is drawn far larger than life.`, tx`実寸の地球と、最初の円軌道（\(r_1=${fmt(r1, 0)}\) km）、目標の軌道（\(r_2=${fmt(r2, 0)}\) km）、${bi ? '二楕円遷移の 2 つの半楕円' : 'ホーマン遷移の楕円'}です。橙の矢印は噴射で、長さは km/s に比例します。宇宙機はケプラー方程式から求めた本当の速さで動き、所要時間を数秒に縮めて表示しています。金色の点をドラッグすると目標の半径が変わります。宇宙機は実際よりずっと大きく描いています。`));
      L.setText(st.cap2, T(tx`Total \(\Delta v\) in units of \(v_{c1}\) against \(R=r_2/r_1\) (log scale). The limit curve is the bi-elliptic transfer with \(r_b\to\infty\); it beats Hohmann beyond \(R=11.94\), and beyond \(R=15.58\) every bi-elliptic transfer does. Drag the gold point.`, tx`総 \(\Delta v\)（\(v_{c1}\) 単位）を \(R=r_2/r_1\)（対数目盛）に対して描いています。極限の曲線は \(r_b\to\infty\) の二楕円遷移で、\(R=11.94\) を超えるとホーマン遷移より安くなり、\(R=15.58\) を超えるとどの二楕円遷移も安くなります。金色の点をドラッグしてください。`));
      L.setText(st.cap3, T(tx`Speed against distance during the trip. Coasting follows vis-viva, \(v^2=\mu(2/r-1/a)\); each burn is a vertical jump, and the total \(\Delta v\) is the sum of the jumps. The dashed curve is the circular speed \(\sqrt{\mu/r}\).`, tx`移動中の速さを距離に対して描いています。慣性飛行は活力積分 \(v^2=\mu(2/r-1/a)\) に従い、噴射は縦の跳びです。総 \(\Delta v\) は跳びの長さの和です。破線は円軌道速度 \(\sqrt{\mu/r}\) です。`));
      st.g2.replaceChildren(); st.g3.replaceChildren(); st.leg.replaceChildren();
      // (a) cost against R
      const lR = Math.log, x0 = 0, x1 = lR(40), yLo = 0.2, yHi = 0.64, Rx = clamp(R, 1, 40);
      const fa = L.fig(st.g2, { x: [x0, x1], y: [yLo, yHi], aspect: 0.58, maxH: 250, xlabel: T(tx`\(R=r_2/r_1\)`, tx`\(R=r_2/r_1\)`), ylabel: tx`\(\Delta v/v_{c1}\)`, ticksX: [1, 2, 5, 10, 20, 40].map((q) => [lR(q), String(q)]) });
      const Rc = 11.9388, Rp = 15.5817;
      fa.vline(lR(Rc), { c: 'muted', w: 1, dash: '3 3' }); fa.vline(lR(Rp), { c: 'muted', w: 1, dash: '3 3' });
      fa.text(lR(Rc), yLo, '11.94', { anchor: 'end', small: true, dx: -3, dy: -6, c: 'muted', layer: 'main' });
      fa.text(lR(Rp), yLo, '15.58', { anchor: 'start', small: true, dx: 3, dy: -6, c: 'muted', layer: 'main' });
      fa.line(L.sample(lR(1.02), x1, 160, (x) => [x, biInfNorm(Math.exp(x))]), { c: 'muted', w: 1.6, dash: '5 4' });
      fa.line(L.sample(lR(1.02), x1, 160, (x) => [x, biNorm(Math.exp(x), kb)]), { c: 'c2', w: bi ? 2.6 : 1.6, op: bi ? 1 : 0.7 });
      fa.line(L.sample(0.0005, x1, 200, (x) => [x, hohmannNorm(Math.exp(x))]), { c: 'c1', w: bi ? 1.6 : 2.6, op: bi ? 0.7 : 1 });
      const yCur = bi ? biNorm(Rx, kb) : hohmannNorm(Rx);
      fa.handle(lR(Rx), clamp(yCur, yLo, yHi), { c: 'hl', axis: 'x', bounds: [lR(1.08), x1, yLo, yHi], label: T('target', '目標'), onDrag: (x) => ctx.set('r2', clamp(Math.round(Math.exp(x) * r1), 8000, 200000)) });
      // (b) speed against distance
      const xs = (r) => Math.log(r / r1), vmax = Math.max(...m.burns.map((b) => Math.max(b.v0, b.v1))) * 1.25, xr = xs(m.extent) * 1.35 + 0.45;
      const fb = L.fig(st.g3, { x: [-0.08 * xr, xr], y: [0, vmax], aspect: 0.62, maxH: 260, xlabel: T(tx`distance \(r\) (km, log scale)`, tx`距離 \(r\)（km、対数目盛）`), ylabel: T(tx`speed \(v\) (km/s)`, tx`速さ \(v\)（km/s）`),
        ticksX: [10, 20, 50, 100, 200, 500, 1000, 2000].filter((q) => xs(q * 1000) > 0.08 * xr && xs(q * 1000) < xr * 0.98).reduce((acc, q) => { if (!acc.length || xs(q * 1000) - xs(acc[acc.length - 1] * 1000) > 0.13 * xr) acc.push(q); return acc; }, []).map((q) => [xs(q * 1000), q >= 1000 ? fmt(q / 1000, 0) + 'M' : q + 'k']) });
      fb.line(L.sample(-0.08 * xr, xr, 120, (x) => [x, vc(r1 * Math.exp(x))]), { c: 'muted', w: 1.4, dash: '5 4' });
      m.legs.forEach((lg, i) => {
        const nu0 = i === 0 ? 0 : PI, pts = L.sample(nu0, nu0 + PI, 120, (nu) => { const r = (lg.a * (1 - lg.e * lg.e)) / (1 + lg.e * Math.cos(nu)); return [xs(r), visViva(r, lg.a)]; });
        fb.line(pts, { c: 'c4', w: 2.4 });
      });
      m.burns.forEach((b, i) => {
        fb.seg([xs(b.r), b.v0], [xs(b.r), b.v1], { c: 'c2', w: 4 });
        if (Math.abs(b.dv) < 0.005) return;
        const crowd = m.burns.slice(0, i).filter((q) => Math.abs(q.dv) >= 0.005 && Math.abs(xs(q.r) - xs(b.r)) < 0.25 * xr).length;
        fb.text(xs(b.r), (b.v0 + b.v1) / 2, tx`\(\Delta v_{${i + 1}}=${fmt(Math.abs(b.dv), 2)}\)`, { anchor: 'start', dx: 8, dy: 4 + 15 * crowd, small: true, c: 'c2', layer: 'main' });
      });
      fb.dot(0, h.vc1, { c: 'c1', r: 4, layer: 'main' }); fb.dot(xs(r2), h.vc2, { c: 'c3', r: 4, layer: 'main' });
      st.fb = fb;
      st.dot = (tm) => {
        if (!st.fb) return;
        const P = missionAt(m, tm);
        st.fb.clear('over');
        st.fb.dot(xs(P.r), P.v, { c: 'hl', r: 5.5, layer: 'over' });
        const days = m.tof > 72 * 3600, tt = days ? fmt(tm / 86400, 2) : fmt(tm / 3600, 2);
        st.fb.text(xr, vmax, T(tx`\(t=${tt}\) ${days ? 'days' : 'h'}, \(v=${fmt(P.v, 2)}\) km/s`, tx`\(t=${tt}\) ${days ? '日' : '時間'}、\(v=${fmt(P.v, 2)}\) km/s`), { anchor: 'end', small: true, dx: -6, dy: 14, layer: 'over' });
      };
      st.tStatic = 0.42 * m.tof;
      st.dot(st.tStatic);
      L.legend(st.leg, [{ c: 'c1', label: T('initial orbit; Hohmann cost', '最初の軌道、ホーマン遷移の費用') }, { c: 'c3', label: T('target orbit', '目標の軌道') }, { c: 'c4', label: T('transfer ellipse', '遷移楕円') }, { c: 'c2', label: T(tx`burns; bi-elliptic cost at \(r_b/r_2=${fmt(kb, 2)}\)`, tx`噴射、\(r_b/r_2=${fmt(kb, 2)}\) の二楕円遷移の費用`) }, { c: 'muted', dash: true, label: T(tx`bi-elliptic with \(r_b\to\infty\); circular speed`, tx`\(r_b\to\infty\) の二楕円遷移、円軌道速度`) }, { kind: 'dot', c: 'hl', label: T('spacecraft; target handle', '宇宙機、目標のハンドル') }]);
      const prop = 1 - 1 / massRatio(m.dv, 320);
      const items = [
        { k: T(tx`circular speeds \(v_{c1},\ v_{c2}\)`, tx`円軌道速度 \(v_{c1},\ v_{c2}\)`), v: tx`\(${fmt(h.vc1, 3)},\ ${fmt(h.vc2, 3)}\ \mathrm{km/s}\)` },
        { k: T(tx`Hohmann \(\Delta v_1+\Delta v_2\)`, tx`ホーマン遷移 \(\Delta v_1+\Delta v_2\)`), v: tx`\(${fmt(h.dv1, 3)}+${fmt(h.dv2, 3)}=${fmt(h.dv, 3)}\ \mathrm{km/s}\)`, tone: bi ? undefined : 'key' },
        { k: T('Hohmann transfer time', 'ホーマン遷移の所要時間'), v: hrs(h.tof) },
      ];
      if (bi) items.push(
        { k: T(tx`bi-elliptic \(\Delta v_1+\Delta v_2+\Delta v_3\)`, tx`二楕円遷移 \(\Delta v_1+\Delta v_2+\Delta v_3\)`), v: tx`\(${fmt(m.b.dv1, 3)}+${fmt(m.b.dv2, 3)}+${fmt(m.b.dv3, 3)}=${fmt(m.dv, 3)}\ \mathrm{km/s}\)`, tone: 'key' },
        { k: T('bi-elliptic saving, and its time', '二楕円遷移の節約量と所要時間'), v: T(tx`\(${fmt(1000 * (h.dv - m.dv), 0)}\ \mathrm{m/s}\), `, tx`\(${fmt(1000 * (h.dv - m.dv), 0)}\ \mathrm{m/s}\)、`) + hrs(m.tof), tone: h.dv - m.dv > 0 ? 'good' : 'warn' });
      items.push({ k: T(tx`propellant share at \(I_{sp}=320\) s, \(1-e^{-\Delta v/I_{sp}g_0}\)`, tx`\(I_{sp}=320\) s での推進剤の割合 \(1-e^{-\Delta v/I_{sp}g_0}\)`), v: tx`\(${fmt(100 * prop, 1)}\%\)` });
      ctx.readout(items, T(`R = ${fmt(R, 2)}. ${R < 11.94 ? 'Below 11.94 the Hohmann transfer is the cheapest two-impulse route.' : R < 15.58 ? 'Between 11.94 and 15.58 a bi-elliptic transfer wins only if it goes out far enough.' : 'Above 15.58 every bi-elliptic transfer beats Hohmann, but it takes far longer.'}`, `R = ${fmt(R, 2)}。${R < 11.94 ? '11.94 未満では、ホーマン遷移が 2 回噴射の経路の中で最も安くなります。' : R < 15.58 ? '11.94 から 15.58 の間では、二楕円遷移は十分遠くまで出たときだけ安くなります。' : '15.58 を超えると、どの二楕円遷移もホーマン遷移より安くなりますが、ずっと時間がかかります。'}`));
      // 3D
      const ph = narrow(ctx);
      L.view3d(ctx, v, {
        host: st.v3, aspect: ph ? 0.8 : 0.66, maxH: 540, camera: ph ? [3.2, -8.6, 5.6] : [2.7, -7.0, 4.3], target: [-0.2, 0, 0], fov: 30, minDistance: 1, maxDistance: 60,
        label: T('3D orbit transfer around the Earth. Drag the gold point to change the target orbit; drag elsewhere to rotate.', '地球のまわりの 3D 軌道遷移。金色の点をドラッグすると目標の軌道が変わり、他の場所をドラッグすると回転します。'),
        init(S) {
          st.flat = false; st.S = S; st.t = 0; st.dragT = 0;
          S.space();
          st.earth = S.earth([0, 0, 0], 1, { tilt: 0 });
          st.o1 = S.polyline([[0, 0, 0], [1, 0, 0]], { c: 'c1', w: 2.4, opacity: 1 });
          st.o2 = S.polyline([[0, 0, 0], [1, 0, 0]], { c: 'c3', w: 2.4, opacity: 1 });
          st.tr = S.lines([[[0, 0, 0], [1, 0, 0]]], { c: 'c4', w: 3.2, opacity: 1 });
          st.trG = S.lines([[[0, 0, 0], [1, 0, 0]]], { c: 'c4', w: 1.3, opacity: 0.4 });
          st.arr = [0, 1, 2].map(() => S.arrow([0, 0, 0], [0, 0.1, 0], { c: 'c2', r: 0.022, glow: 0.3, noShadow: true }));
          st.sc = spacecraft(S, 0.06);
          st.lb = [0, 1, 2].map(() => S.label('', [0, 0, 0], { small: true, c: 'c2' }));
          st.lT = S.label('', [0, 0, 0], { small: true, c: 'c3', align: 'end' });
          st.lI = S.label('', [0, 0, 0], { small: true, c: 'c1' });
          st.hdl = S.handle([2, -1, 0], { r: 0.08, plane: [[0, 0, 1], [0, 0, 0]], onDrag: (q) => {
            const kk = st.k, rr = clamp(Math.round(Math.hypot(q.x, q.y) / kk), Math.ceil(st.r1 * 1.01), 200000);
            st.dragT = performance.now(); clearTimeout(st.relax); st.relax = setTimeout(() => ctx.redraw(), 450);
            ctx.set('r2', Math.max(8000, rr));
            const a = Math.atan2(q.y, q.x); return [Math.cos(a) * rr * kk, Math.sin(a) * rr * kk, 0];
          } });
          st.hAng = -1.15;
          st.place = (tm) => {
            const P = missionAt(st.m, tm), k = st.k, vn = Math.hypot(P.vx, P.vy);
            st.sc.place([P.x * k, P.y * k, 0], [P.vx / vn, P.vy / vn]);
          };
          S.animate((dt) => {
            if (S.reduced()) { st.place(st.tStatic); st.dot?.(st.tStatic); return false; }
            st.t += Math.min(dt, 0.05);
            const dur = st.m.bi ? 9 : 6, cyc = dur + 1.6, u = Math.min(1, (st.t % cyc) / dur), tm = u * st.m.tof;
            st.place(tm); st.dot?.(tm); return true;
          });
        },
        update(S) {
          const mm = st.m;
          if (!st.k || performance.now() - st.dragT > 400) st.k = 2.4 / mm.extent;
          const k = st.k, circ = (r) => L.seq(181, (i) => [r * k * Math.cos((TAU * i) / 180), r * k * Math.sin((TAU * i) / 180), 0]);
          st.earth.scale.setScalar(RE * k);
          st.o1.update(circ(st.r1)); st.o2.update(circ(st.r2));
          const act = [], ghost = [];
          mm.legs.forEach((lg, i) => {
            const nu0 = i === 0 ? 0 : PI, pr = lg.a * (1 - lg.e * lg.e), at = (nu) => { const r = pr / (1 + lg.e * Math.cos(nu)); return [r * k * Math.cos(nu), r * k * Math.sin(nu), 0]; };
            const A = L.seq(121, (j) => at(nu0 + (PI * j) / 120)), G = L.seq(121, (j) => at(nu0 + PI + (PI * j) / 120));
            for (let j = 0; j < 120; j++) { act.push([A[j], A[j + 1]]); ghost.push([G[j], G[j + 1]]); }
          });
          st.tr.update(act); st.trG.update(ghost);
          st.arr.forEach((a, i) => {
            const b = mm.burns[i];
            if (!b || Math.abs(b.dv) < 0.005) { a.visible = false; st.lb[i].show(false); return; }
            a.visible = true;
            const px = b.r * k * Math.cos(b.th), py = b.r * k * Math.sin(b.th), dir = Math.cos(b.th) > 0 ? 1 : -1, len = Math.max(0.04, Math.abs(b.dv) * ARROW), sgn = Math.sign(b.dv);
            a.set([px, py, 0], [0, dir * sgn * len, 0]);
            st.lb[i].show(true).set([px, py + dir * sgn * len, 0.05], tx`\(\Delta v_{${i + 1}}\)`);
          });
          st.hdl.at([st.r2 * k * Math.cos(st.hAng), st.r2 * k * Math.sin(st.hAng), 0]);
          st.lT.set([st.r2 * k * Math.cos(-2.3), st.r2 * k * Math.sin(-2.3), 0.04], T(tx`target \(r_2\)`, tx`目標 \(r_2\)`));
          st.lI.set([st.r1 * k * 1.02 * Math.cos(-0.5), st.r1 * k * 1.02 * Math.sin(-0.5), 0.02], tx`\(r_1\)`);
          st.place(S.reduced() ? st.tStatic : 0.0);
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const mm = st.m, E = mm.extent * 1.12;
          const f = L.fig(st.v3, { x: [-E, E], y: [-E, E], equal: true, axes: false, grid: false, maxH: 380 });
          f.circle(0, 0, RE, { c: 'c1', fill: true, fo: 0.35 });
          f.circle(0, 0, st.r1, { c: 'c1', w: 1.8 }); f.circle(0, 0, st.r2, { c: 'c3', w: 1.8 });
          mm.legs.forEach((lg, i) => { const nu0 = i === 0 ? 0 : PI, pr = lg.a * (1 - lg.e * lg.e); f.line(L.sample(nu0, nu0 + PI, 120, (nu) => { const r = pr / (1 + lg.e * Math.cos(nu)); return [r * Math.cos(nu), r * Math.sin(nu)]; }), { c: 'c4', w: 2.4 }); });
          mm.burns.forEach((b) => { const px = b.r * Math.cos(b.th), dir = Math.cos(b.th) > 0 ? 1 : -1; f.arrow([px, 0], [px, dir * Math.sign(b.dv) * Math.abs(b.dv) * E * 0.09], { c: 'c2', w: 2.6 }); });
          const P = missionAt(mm, st.tStatic); f.dot(P.x, P.y, { c: 'hl', r: 5 });
          f.handle(0, -st.r2, { c: 'hl', axis: 'y', bounds: [0, 0, -E, -st.r1 * 1.02], label: T('target', '目標'), onDrag: (x, y) => ctx.set('r2', clamp(Math.round(-y), 8000, 200000)) });
          L.h('p', 'lab-cap', st.v3, T('Top view of the orbital plane, to scale.', '軌道面を上から見た図で、実寸です。'));
        },
      });
    },
  };

  /* ================= 2. plane changes and the geostationary transfer (3D) ================= */
  D['plane-change'] = {
    three: true,
    render(ctx, v) {
      const st = frame(ctx);
      const phi = v.lat * DEG, iDeg = Math.max(v.inc, v.lat), i = iDeg * DEG, aDeg = Math.min(v.alpha, iDeg), al = aDeg * DEG;
      const r1 = RE + 300, r2 = RGEO, g = gto(r1, r2, i, al), g0 = gto(r1, r2, i, 0), aBest = bestSplit(r1, r2, i), gB = gto(r1, r2, i, aBest);
      const beta = azimuth(i, phi), boost = rotBoost(phi, beta);
      st.pc = { phi, i, al, r1, r2, g, beta };
      L.setText(st.cap1, T(tx`A launch from latitude \(\varphi=${fmt(v.lat, 1)}^\circ\) puts the parking orbit (blue) at inclination \(i=${fmt(iDeg, 1)}^\circ\). The transfer ellipse (violet) is tilted by \(${fmt(iDeg - aDeg, 1)}^\circ\) after the perigee burn and meets the equatorial geostationary orbit (teal) at its apogee, on the line of nodes. There the burn (orange) turns and speeds up the velocity at once. Drag the gold launch site over the globe; Earth and orbits to scale, arrows in km/s.`, tx`緯度 \(\varphi=${fmt(v.lat, 1)}^\circ\) から打ち上げると、待機軌道（青）の傾斜角は \(i=${fmt(iDeg, 1)}^\circ\) になります。遷移楕円（紫）は近地点での噴射の後 \(${fmt(iDeg - aDeg, 1)}^\circ\) 傾いており、遠地点で、交点線の上で赤道上の静止軌道（青緑）に出会います。そこで噴射（橙）が速度の向きと大きさを一度に変えます。金色の発射場を地球の上でドラッグしてください。地球と軌道は実寸で、矢印は km/s に比例します。`));
      L.setText(st.cap2, T(tx`Total \(\Delta v\) of the two burns against \(\alpha\), the part of the plane change done at perigee. A small share at perigee lowers the total, because the apogee burn's triangle gets thinner. Drag the gold point.`, tx`2 回の噴射の総 \(\Delta v\) を、近地点で行う面変更の量 \(\alpha\) に対して描いています。近地点で少しだけ面を変えると、遠地点での噴射の三角形が細くなり、総量が下がります。金色の点をドラッグしてください。`));
      L.setText(st.cap3, T(tx`The apogee burn as a vector triangle: the transfer orbit's apogee speed \(v_a\), the geostationary speed \(v_{c2}\), and the burn \(\Delta v_a\) that joins their tips, with the angle \(i-\alpha\) between them.`, tx`遠地点の噴射をベクトルの三角形で示します。遷移軌道の遠地点速度 \(v_a\)、静止軌道速度 \(v_{c2}\)、その先端を結ぶ噴射 \(\Delta v_a\) で、その間の角は \(i-\alpha\) です。`));
      st.g2.replaceChildren(); st.g3.replaceChildren(); st.leg.replaceChildren();
      // (a) total against alpha
      const aMax = Math.max(1, Math.min(15, iDeg, Math.max(3.2 * bestSplit(r1, r2, i) / DEG, aDeg + 0.6))), tot = (a) => gto(r1, r2, i, Math.min(a, iDeg) * DEG).total;
      const pts = L.sample(0, aMax, 160, (a) => [a, tot(a)]), ys = pts.map((p) => p[1]), yMin = Math.min(...ys), yMax = Math.max(...ys), pad = Math.max(0.02, 0.18 * (yMax - yMin));
      const fa = L.fig(st.g2, { x: [0, aMax], y: [yMin - pad, yMax + pad * 1.6], aspect: 0.56, maxH: 240, xlabel: T(tx`\(\alpha\), inclination removed at perigee (°)`, tx`\(\alpha\)、近地点で減らす傾斜角（°）`), ylabel: T(tx`total \(\Delta v\) (km/s)`, tx`総 \(\Delta v\)（km/s）`) });
      fa.line(pts, { c: 'c2', w: 2.6 });
      fa.dot(0, tot(0), { c: 'muted', r: 4, layer: 'main' });
      if (iDeg > 0.05) { fa.dot(aBest / DEG, gB.total, { c: 'c4', r: 4.5, layer: 'main' }); fa.text(aBest / DEG, gB.total, T('best', '最小'), { anchor: 'middle', small: true, dy: 16, c: 'c4', layer: 'main' }); }
      fa.handle(aDeg, tot(aDeg), { c: 'hl', axis: 'x', bounds: [0, aMax, yMin - pad, yMax + pad], label: tx`\(\alpha\)`, onDrag: (x) => ctx.set('alpha', clamp(Math.round(x * 10) / 10, 0, 15)) });
      // (b) the apogee triangle
      const da = i - al, va = g.va, v2 = g.vc2, tip1 = [va * Math.cos(da), va * Math.sin(da)], tip2 = [v2, 0];
      const yT = Math.max(1.1, tip1[1] + 0.5);
      const fb = L.fig(st.g3, { x: [Math.min(-0.35, tip1[0] - 1.15), v2 + 0.6], y: [-0.45, yT], equal: true, axes: false, grid: false, maxH: 220 });
      fb.arrow([0, 0], tip2, { c: 'c3', w: 3 }); fb.arrow([0, 0], tip1, { c: 'c4', w: 3 });
      if (g.dva > 1e-3) fb.arrow(tip1, tip2, { c: 'c2', w: 3 });
      if (da > 0.01) fb.line(L.sample(0, da, 30, (t) => [0.55 * Math.cos(t), 0.55 * Math.sin(t)]), { c: 'muted', w: 1.2 });
      fb.text(v2 / 2, 0, tx`\(v_{c2}=${fmt(v2, 2)}\)`, { anchor: 'middle', small: true, dy: 16, c: 'c3', layer: 'main' });
      tagSeg(fb, [0, 0], tip1, tx`\(v_a=${fmt(va, 2)}\)`, 'c4', [(tip1[0] + tip2[0]) / 3, (tip1[1] + tip2[1]) / 3]);
      fb.text((tip1[0] + tip2[0]) / 2, (tip1[1] + tip2[1]) / 2, tx`\(\Delta v_a=${fmt(g.dva, 2)}\)`, { anchor: 'start', small: true, dx: 8, dy: -4, c: 'c2', layer: 'main' });
      if (da > 0.01) fb.text(0.62 * Math.cos(da / 2), 0.62 * Math.sin(da / 2), tx`\(${fmt(da / DEG, 1)}^\circ\)`, { anchor: 'start', small: true, dx: 4, c: 'muted', layer: 'main' });
      L.legend(st.leg, [{ c: 'c1', label: T('parking orbit', '待機軌道') }, { c: 'c4', label: T('transfer ellipse; apogee speed', '遷移楕円、遠地点速度') }, { c: 'c3', label: T('geostationary orbit and speed', '静止軌道とその速度') }, { c: 'c2', label: T(tx`burns; total \(\Delta v\)`, tx`噴射、総 \(\Delta v\)`) }, { kind: 'dot', c: 'hl', label: T('launch site; split', '発射場、配分') }]);
      const lowWarn = v.inc < v.lat - 0.05;
      ctx.readout([
        { k: T(tx`inclination \(i\), launch azimuth \(\beta\) (\(\sin\beta=\cos i/\cos\varphi\))`, tx`傾斜角 \(i\)、打ち上げ方位角 \(\beta\)（\(\sin\beta=\cos i/\cos\varphi\)）`), v: tx`\(${fmt(iDeg, 1)}^\circ,\ ${fmt(beta / DEG, 1)}^\circ\)`, tone: lowWarn ? 'warn' : undefined },
        { k: T(tx`Earth's rotation gives \(0.4651\cos\varphi\sin\beta\)`, tx`地球の自転による \(0.4651\cos\varphi\sin\beta\)`), v: tx`\(${fmt(1000 * boost, 0)}\ \mathrm{m/s}\)` },
        { k: T(tx`perigee burn \(\Delta v_p\), apogee burn \(\Delta v_a\)`, tx`近地点の噴射 \(\Delta v_p\)、遠地点の噴射 \(\Delta v_a\)`), v: tx`\(${fmt(g.dvp, 3)},\ ${fmt(g.dva, 3)}\ \mathrm{km/s}\)` },
        { k: T('total to geostationary orbit', '静止軌道までの総量'), v: tx`\(${fmt(g.total, 3)}\ \mathrm{km/s}\)`, tone: 'key' },
        { k: T(tx`all at apogee; best split (\(\alpha=${fmt(aBest / DEG, 1)}^\circ\))`, tx`すべて遠地点で、最良の配分（\(\alpha=${fmt(aBest / DEG, 1)}^\circ\)）`), v: tx`\(${fmt(g0.total, 3)},\ ${fmt(gB.total, 3)}\ \mathrm{km/s}\)`, tone: 'good' },
        { k: T(tx`the same plane change alone in LEO, \(2v_{c1}\sin(i/2)\)`, tx`同じ面変更を低軌道だけで行うと \(2v_{c1}\sin(i/2)\)`), v: tx`\(${fmt(planeChange(g.vc1, i), 3)}\ \mathrm{km/s}\)`, tone: 'warn' },
      ], lowWarn ? T('A launch cannot reach an inclination below the site latitude, so i is raised to the latitude here.', '発射場の緯度より小さな傾斜角には打ち上げられないので、ここでは i を緯度まで引き上げています。') : T('Turning a velocity costs 2v sin(Δi/2), so the turn is made where the spacecraft is slowest, at apogee, and folded into the circularisation burn: the two changes share one triangle.', '速度の向きを変える費用は 2v sin(Δi/2) なので、宇宙機が最も遅い遠地点で、円軌道化の噴射と一緒に向きを変えます。2 つの変更が 1 つの三角形を共有します。'));
      const ph = narrow(ctx);
      L.view3d(ctx, v, {
        host: st.v3, aspect: ph ? 0.82 : 0.66, maxH: 540, camera: ph ? [-8.6, 2.4, 4.4] : [-7.4, 1.9, 3.4], target: [-0.9, 0, 0], fov: 30, minDistance: 1, maxDistance: 40,
        label: T('3D geostationary transfer with a plane change. Drag the gold launch site to change its latitude; drag elsewhere to rotate.', '面変更を含む静止トランスファーの 3D 図。金色の発射場をドラッグすると緯度が変わり、他の場所をドラッグすると回転します。'),
        init(S) {
          st.flat = false; st.S = S;
          const k = (st.k = 2.4 / RGEO);
          S.space();
          st.earth = S.earth([0, 0, 0], RE * k, { tilt: 0, lon: -1.6 });
          st.geo = S.polyline(L.seq(181, (j) => [RGEO * k * Math.cos((TAU * j) / 180), RGEO * k * Math.sin((TAU * j) / 180), 0]), { c: 'c3', w: 2.4, opacity: 1 });
          st.park = S.polyline([[0, 0, 0], [1, 0, 0]], { c: 'c1', w: 2.2, opacity: 1 });
          st.gtoL = S.polyline([[0, 0, 0], [1, 0, 0]], { c: 'c4', w: 3, opacity: 1 });
          st.gtoG = S.polyline([[0, 0, 0], [1, 0, 0]], { c: 'c4', w: 1.2, opacity: 0.4 });
          st.nodes = S.lines([[[-RGEO * k * 1.08, 0, 0], [RGEO * k * 0.5, 0, 0]]], { c: 'muted', w: 1.2, opacity: 0.7 });
          st.aVa = S.arrow([0, 0, 0], [0, 0.1, 0], { c: 'c4', r: 0.02, noShadow: true });
          st.aV2 = S.arrow([0, 0, 0], [0, 0.1, 0], { c: 'c3', r: 0.02, noShadow: true });
          st.aDa = S.arrow([0, 0, 0], [0, 0.1, 0], { c: 'c2', r: 0.022, glow: 0.3, noShadow: true });
          st.aDp = S.arrow([0, 0, 0], [0, 0.1, 0], { c: 'c2', r: 0.018, glow: 0.3, noShadow: true });
          st.aAz = S.arrow([0, 0, 0], [0, 0.1, 0], { c: 'hl', r: 0.008, noShadow: true });
          st.lGeo = S.label(T('geostationary orbit', '静止軌道'), [0, 0, 0], { small: true, c: 'c3' });
          st.lDa = S.label(tx`\(\Delta v_a\)`, [0, 0, 0], { small: true, c: 'c2' });
          st.lDp = S.label(tx`\(\Delta v_p\)`, [0, 0, 0], { small: true, c: 'c2' });
          st.lNode = S.label(T('line of nodes', '交点線'), [0, 0, 0], { small: true, c: 'muted', align: 'end' });
          st.lSite = S.label(T('launch site', '発射場'), [0, 0, 0], { small: true, c: 'hl' });
          st.hdl = S.handle([0, RE * k, 0], { r: 0.05, sphere: [[0, 0, 0], RE * k * 1.01], onDrag: (q) => {
            const lat = clamp(Math.round((Math.asin(clamp(q.z / Math.hypot(q.x, q.y, q.z), -1, 1)) / DEG) * 10) / 10, 0, 60);
            ctx.set('inc', lat, true); ctx.set('lat', lat);
            const R0 = RE * k * 1.01; return [0, R0 * Math.cos(lat * DEG), R0 * Math.sin(lat * DEG)];
          } });
        },
        update(S) {
          const P = st.pc, k = st.k, ci = Math.cos(P.i), si = Math.sin(P.i), j = P.i - P.al, cj = Math.cos(j), sj = Math.sin(j);
          st.park.update(L.seq(181, (q) => { const u = (TAU * q) / 180, r = P.r1 * k; return [r * Math.cos(u), r * Math.sin(u) * ci, r * Math.sin(u) * si]; }));
          const a = (P.r1 + P.r2) / 2, e = (P.r2 - P.r1) / (P.r2 + P.r1), pr = a * (1 - e * e), at = (nu) => { const r = (pr / (1 + e * Math.cos(nu))) * k; return [r * Math.cos(nu), r * Math.sin(nu) * cj, r * Math.sin(nu) * sj]; };
          st.gtoL.update(L.seq(121, (q) => at((PI * q) / 120))); st.gtoG.update(L.seq(121, (q) => at(PI + (PI * q) / 120)));
          const A = [-P.r2 * k, 0, 0], va = P.g.va * ARROW2, v2 = P.g.vc2 * ARROW2, tva = [0, -va * cj, -va * sj], tv2 = [0, -v2, 0];
          st.aVa.set(A, tva); st.aV2.set(A, tv2);
          const dvec = [0, tv2[1] - tva[1], tv2[2] - tva[2]];
          st.aDa.set([A[0], tva[1], tva[2]], dvec); st.aDa.visible = Math.hypot(...dvec) > 0.01;
          st.lDa.set([A[0], (tva[1] + tv2[1]) / 2, (tva[2] + tv2[2]) / 2 - 0.06]);
          const Pp = [P.r1 * k, 0, 0], dpl = P.g.dvp * ARROW2; st.aDp.set(Pp, [0, dpl * Math.cos(P.al), dpl * Math.sin(P.al)]);
          st.lDp.set([Pp[0], dpl * 0.9, 0.08]);
          st.lGeo.set([P.r2 * k * Math.cos(2.0), P.r2 * k * Math.sin(2.0), 0.05]);
          st.lNode.set([-P.r2 * k * 1.08, 0, 0.04]);
          // the launch site where the parking orbit crosses its latitude heading north-east, and its heading
          const su = P.i > 1e-6 ? clamp(Math.sin(P.phi) / si, -1, 1) : 1, u = Math.asin(su), R0 = RE * k * 1.01;
          const site = [R0 * Math.cos(u), R0 * Math.sin(u) * ci, R0 * Math.sin(u) * si], hd = [-Math.sin(u), Math.cos(u) * ci, Math.cos(u) * si];
          st.hdl.at(site); st.lSite.set(site.map((q) => q * 1.12));
          st.aAz.set(site, hd.map((q) => q * 0.22));
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const P = st.pc, f = L.fig(st.v3, { x: [-1.7, 1.7], y: [-1.05, 1.15], equal: true, axes: false, grid: false, maxH: 340 });
          f.circle(0, 0, 1, { c: 'c1', fill: true, fo: 0.25 });
          f.seg([-1.6, 0], [1.6, 0], { c: 'c3', w: 2 }); f.seg([-1.6 * Math.cos(P.i), -1.6 * Math.sin(P.i)], [1.6 * Math.cos(P.i), 1.6 * Math.sin(P.i)], { c: 'c1', w: 2 });
          f.text(1.6, 0, T('equator, GEO plane', '赤道、静止軌道面'), { anchor: 'end', small: true, dy: 16, c: 'c3' });
          f.text(1.6 * Math.cos(P.i), 1.6 * Math.sin(P.i), T('parking orbit plane', '待機軌道面'), { anchor: 'end', small: true, dy: -8, c: 'c1' });
          f.handle(Math.cos(P.phi), Math.sin(P.phi), { c: 'hl', label: T('launch site', '発射場'), onDrag: (x, y) => { const lat = clamp(Math.round((Math.atan2(y, Math.max(0.05, x)) / DEG) * 10) / 10, 0, 60); ctx.set('inc', lat, true); ctx.set('lat', lat); } });
          L.h('p', 'lab-cap', st.v3, T('The Earth seen along the line of nodes: the equatorial plane and the parking orbit plane.', '交点線の方向から見た地球です。赤道面と待機軌道面を示します。'));
        },
      });
    },
  };

  /* ================= 3. gravity assist (2D) ================= */
  D['gravity-assist'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const vinf = v.vinf, phi = v.phi * DEG, rpR = v.rp, s = Math.round(v.side) === 0 ? 1 : -1, rp = rpR * RJ;
      const H = hyperbola(vinf, rp, phi, s), A = assist(VJ, vinf, phi, rp, s);
      const behind = H.peri[0] < 0, esc = Math.SQRT2 * VJ;
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      // planet frame
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Jupiter's frame: the spacecraft follows a hyperbola with \(e=${fmt(H.e, 3)}\) and leaves at the same speed \(v_\infty\) it came in with, turned through \(\delta=${fmt(H.delta / DEG, 1)}^\circ\). Jupiter moves to the right at \(V_p\). Drag the gold periapsis point to change the closest approach or the side. Distances in Jupiter radii.`, tx`木星の座標系です。宇宙機は \(e=${fmt(H.e, 3)}\) の双曲線を通り、入ってきたときと同じ速さ \(v_\infty\) で、\(\delta=${fmt(H.delta / DEG, 1)}^\circ\) だけ向きを変えて出ていきます。木星は右向きに \(V_p\) で動いています。金色の近点をドラッグすると最接近距離や通る側が変わります。距離は木星半径単位です。`));
      const W = Math.max(7, 2.6 * rpR + 3);
      const fp = L.fig(c1, { x: [-W, W], y: [-W, W], equal: true, axes: false, grid: false, maxH: 340 });
      const tMax = H.tOfR(W * 1.6 * RJ), toR = (q) => [q[0] / RJ, q[1] / RJ];
      const path = L.sample(-tMax, tMax, 400, (t) => toR(H.at(t)));
      const C = toR(H.centre), Lx = Math.hypot(C[0], C[1]) + 3 * W;
      fp.seg([C[0] - Lx * Math.cos(phi), C[1] - Lx * Math.sin(phi)], C, { c: 'muted', w: 1, dash: '4 4' });
      fp.seg(C, [C[0] + Lx * Math.cos(H.dirOut), C[1] + Lx * Math.sin(H.dirOut)], { c: 'muted', w: 1, dash: '4 4' });
      fp.circle(0, 0, 1, { c: 'c2', fill: true, fo: 0.55, w: 1.2 });
      for (const yb of [-0.55, -0.2, 0.25, 0.6]) { const hw = Math.sqrt(1 - yb * yb); fp.seg([-hw, yb], [hw, yb], { c: 'c2', w: 2, op: 0.5 }); }
      fp.arrow([0, 0], [Math.min(W * 0.55, 1 + VJ * 0.25), 0], { c: 'c1', w: 2.4 });
      fp.text(Math.min(W * 0.55, 1 + VJ * 0.25), 0, tx`\(V_p\)`, { anchor: 'start', dx: 6, small: true, c: 'c1', layer: 'main' });
      fp.line(path, { c: 'c4', w: 2.6 });
      const ad = 0.12 * W, inside = path.filter((q) => Math.hypot(q[0], q[1]) < 0.62 * W);
      const pin = inside[0], pout = inside[inside.length - 1];
      fp.arrow(pin, [pin[0] + ad * Math.cos(phi) * 1.4, pin[1] + ad * Math.sin(phi) * 1.4], { c: 'c3', w: 2.6 });
      fp.arrow(pout, [pout[0] + ad * Math.cos(H.dirOut) * 1.4, pout[1] + ad * Math.sin(H.dirOut) * 1.4], { c: 'c3', w: 2.6 });
      fp.seg(pout, [pout[0] + ad * Math.cos(phi) * 1.4, pout[1] + ad * Math.sin(phi) * 1.4], { c: 'c3', w: 1.4, dash: '3 3', op: 0.7 });
      const a0 = phi, a1 = H.dirOut, arc = ad * 0.9;
      fp.line(L.sample(0, 1, 40, (u) => { const t = a0 + (a1 - a0) * u; return [pout[0] + arc * Math.cos(t), pout[1] + arc * Math.sin(t)]; }), { c: 'ink', w: 1.2 });
      const am = (a0 + a1) / 2;
      fp.text(pout[0] + (arc + 0.06 * W) * Math.cos(am), pout[1] + (arc + 0.06 * W) * Math.sin(am), tx`\(\delta\)`, { small: true, layer: 'main' });
      fp.text(pin[0], pin[1], tx`\(v_\infty\)`, { anchor: 'middle', small: true, dy: -12, c: 'c3', layer: 'main' });
      const Pp = toR(H.peri);
      fp.handle(Pp[0], Pp[1], { c: 'hl', label: tx`\(r_p\)`, onDrag: (x, y) => {
        const r = clamp(Math.round(Math.hypot(x, y) * 10) / 10, 1.1, 30), side = Math.cos(phi) * y - Math.sin(phi) * x < 0 ? 0 : 1;
        if (side !== Math.round(v.side)) ctx.set('side', side, true);
        ctx.set('rp', r);
      } });
      // velocity diagram in the Sun's frame
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The Sun's frame: velocities add, \(\mathbf v=\mathbf V_p+\mathbf v_\infty\). The flyby only turns \(\mathbf v_\infty\) round the dashed circle, but that changes the length of \(\mathbf v\). Drag the gold tip to set \(\mathbf v_\infty\) on arrival (km/s).`, tx`太陽の座標系です。速度は足し合わされ \(\mathbf v=\mathbf V_p+\mathbf v_\infty\) となります。フライバイは \(\mathbf v_\infty\) を破線の円の上で回すだけですが、それによって \(\mathbf v\) の長さが変わります。金色の先端をドラッグして到着時の \(\mathbf v_\infty\) を決めてください（km/s）。`));
      const xa = Math.min(-1, VJ - vinf) - 1.5, xb = VJ + vinf + 1.5, yr = vinf + 1.5;
      const fv = L.fig(c2, { x: [xa, xb], y: [-yr, yr], equal: true, axes: false, grid: false, maxH: 340 });
      fv.line(L.sample(-PI, PI, 400, (t) => [esc * Math.cos(t), esc * Math.sin(t)]), { c: 'c2', w: 1.2, dash: '2 4', op: 0.8 });
      fv.circle(VJ, 0, vinf, { c: 'muted', w: 1.2, dash: '4 4' });
      fv.dot(0, 0, { c: 'ink', r: 3, layer: 'main' });
      fv.arrow([0, 0], [VJ, 0], { c: 'c1', w: 2.6 });
      fv.arrow([VJ, 0], A.Vin, { c: 'c3', w: 2, op: 0.55, dash: '5 3' });
      fv.arrow([VJ, 0], A.Vout, { c: 'c3', w: 2.6 });
      fv.arrow([0, 0], A.Vin, { c: 'muted', w: 2 });
      fv.arrow([0, 0], A.Vout, { c: 'hl', w: 3 });
      const cen = [(VJ + A.Vin[0] + A.Vout[0]) / 4, (A.Vin[1] + A.Vout[1]) / 4];
      tagSeg(fv, [0, 0], [VJ, 0], tx`\(V_p\)`, 'c1', cen);
      tagSeg(fv, [0, 0], A.Vout, tx`\(v_{\rm out}=${fmt(A.sout, 2)}\)`, 'hl', cen, 0.3);
      tagSeg(fv, [0, 0], A.Vin, tx`\(v_{\rm in}=${fmt(A.sin, 2)}\)`, 'muted', cen, 0.4);
      fv.text(xb, -yr, T('solar escape speed', '太陽系脱出速度'), { anchor: 'end', small: true, dx: -4, dy: -6, c: 'c2', layer: 'main' });
      fv.handle(A.Vin[0], A.Vin[1], { c: 'hl', label: tx`\(\mathbf v_\infty\)`, onDrag: (x, y) => {
        const vv = clamp(Math.round(Math.hypot(x - VJ, y) * 10) / 10, 1, 15), pd = ((Math.round(Math.atan2(y, x - VJ) / DEG) % 360) + 360) % 360;
        ctx.set('phi', pd, true); ctx.set('vinf', vv);
      } });
      // the same flyby in the Sun's frame
      L.setText(L.h('p', 'lab-cap', ctx.host), T(tx`The same flyby in the Sun's frame, to scale in millions of km, with Jupiter (the orange dot) carried along at \(V_p\) (the Sun's pull, which bends both paths over months, is left out of these few days). Press Play to watch the spacecraft fall in behind or ahead of the moving planet.`, tx`同じフライバイを太陽の座標系で、百万 km 単位の実寸で描いています。木星（橙の点）は \(V_p\) で運ばれます（数か月かけて両方の経路を曲げる太陽の引力は、この数日間については省いています）。再生を押すと、動く惑星の後ろや前に宇宙機が落ち込む様子を見られます。`));
      const tE = H.tOfR(Math.max(120, 8 * W) * RJ), Vk = VJ / 1e6, sp = L.sample(-tE, tE, 400, (t) => { const q = H.at(t); return [q[0] / 1e6 + Vk * t, q[1] / 1e6]; });
      const xsA = sp.map((q) => q[0]), ysA = sp.map((q) => q[1]);
      const sx0 = Math.min(...xsA, -Vk * tE) , sx1 = Math.max(...xsA, Vk * tE), yA = Math.min(0, ...ysA), yB = Math.max(0, ...ysA), py = 0.12 * (yB - yA) + 0.3, mx = 0.04 * (sx1 - sx0);
      const fs = L.fig(ctx.host, { x: [sx0 - mx, sx1 + mx], y: [yA - py, yB + py * 1.6], equal: true, maxH: 260, grid: false, xlabel: T('million km', '百万 km') });
      fs.seg([-Vk * tE, 0], [Vk * tE, 0], { c: 'muted', w: 1, dash: '4 4' });
      fs.line(sp, { c: 'c4', w: 2.4 });
      const drawAt = (t) => {
        fs.clear('over'); fp.clear('over');
        const q = H.at(t), xj = Vk * t;
        fs.dot(xj, 0, { c: 'c2', r: 6, layer: 'over' });
        fs.dot(q[0] / 1e6 + xj, q[1] / 1e6, { c: 'hl', r: 4.5, layer: 'over' });
        fp.dot(q[0] / RJ, q[1] / RJ, { c: 'hl', r: 4.5, layer: 'over' });
        fs.text(sx1 + mx, yB + py * 1.6, T(`t = ${t >= 0 ? '+' : '−'}${fmt(Math.abs(t) / 86400, 2)} days from periapsis`, `近点通過から t = ${t >= 0 ? '+' : '−'}${fmt(Math.abs(t) / 86400, 2)} 日`), { anchor: 'end', small: true, dx: -6, dy: 14, layer: 'over' });
      };
      const DUR = 6;
      ctx.state.anim = L.animator(ctx.host, (dt, t) => { const u = Math.min(1, t / DUR); drawAt(-tE + 2 * tE * u); return u < 1; }, { autoplay: false, once: true, initialT: 999, playLabel: T('Play the flyby', 'フライバイを再生') });
      drawAt(0);
      L.legend(ctx.host, [{ c: 'c4', label: T('spacecraft path', '宇宙機の経路') }, { c: 'c3', label: T(tx`\(\mathbf v_\infty\) in (faint) and out`, tx`到着時（薄い線）と出発時の \(\mathbf v_\infty\)`) }, { c: 'c1', label: T(tx`Jupiter's orbital velocity \(V_p\)`, tx`木星の公転速度 \(V_p\)`) }, { c: 'hl', label: T(tx`heliocentric velocity after the flyby`, tx`フライバイ後の太陽中心の速度`) }, { c: 'c2', dash: true, label: T(tx`solar escape speed at Jupiter, \(\sqrt2V_p\)`, tx`木星軌道での太陽系脱出速度 \(\sqrt2V_p\)`) }]);
      ctx.readout([
        { k: T(tx`\(e=1+r_pv_\infty^2/\mu\), turn \(\delta=2\arcsin(1/e)\)`, tx`\(e=1+r_pv_\infty^2/\mu\)、曲がる角 \(\delta=2\arcsin(1/e)\)`), v: tx`\(${fmt(H.e, 3)},\ ${fmt(H.delta / DEG, 1)}^\circ\)` },
        { k: T(tx`aim point \(b\), speed at periapsis`, tx`狙いの距離 \(b\)、近点での速さ`), v: tx`\(${fmt(H.b / RJ, 2)}\,R_J,\ ${fmt(H.vp, 1)}\ \mathrm{km/s}\)` },
        { k: T(tx`heliocentric speed \(v_{\rm in}\to v_{\rm out}\)`, tx`太陽中心の速さ \(v_{\rm in}\to v_{\rm out}\)`), v: tx`\(${fmt(A.sin, 2)}\to${fmt(A.sout, 2)}\ \mathrm{km/s}\)`, tone: 'key' },
        { k: T(tx`energy change \(\mathbf V_p\cdot\Delta\mathbf v_\infty\) and \(\tfrac12(v_{\rm out}^2-v_{\rm in}^2)\)`, tx`エネルギー変化 \(\mathbf V_p\cdot\Delta\mathbf v_\infty\) と \(\tfrac12(v_{\rm out}^2-v_{\rm in}^2)\)`), v: tx`\(${fmt(A.dE, 2)},\ ${fmt(A.dKE, 2)}\ \mathrm{km^2/s^2}\)`, tone: A.dE > 0 ? 'good' : 'warn' },
        { k: T('passes', '通る側'), v: behind ? T("behind Jupiter (its trailing side)", '木星の後ろ（進行方向の後ろ側）') : T('ahead of Jupiter (its leading side)', '木星の前（進行方向の前側）') },
        { k: T('after the flyby', 'フライバイの後'), v: A.sout > esc ? T(tx`escapes the Sun (\(>${fmt(esc, 2)}\) km/s)`, tx`太陽系を脱出（\(>${fmt(esc, 2)}\) km/s）`) : T('still bound to the Sun', 'まだ太陽に束縛'), tone: A.sout > esc ? 'good' : undefined },
      ], T('In Jupiter’s frame nothing is gained: the speed is the same in and out. The gain is Jupiter’s: passing behind the planet, the spacecraft is pulled along and takes a tiny share of its orbital momentum.', '木星の座標系では何も得られません。速さは入るときと出るときで同じです。得をするのは木星との関係によるもので、惑星の後ろを通ると宇宙機は引っ張られ、木星の公転の運動量をごくわずかに受け取ります。'));
    },
  };
})();
