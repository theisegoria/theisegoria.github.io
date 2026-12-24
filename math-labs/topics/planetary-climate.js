'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const tm = (x, d) => String(fmt(x, d)).replace(/−/g, '-');   // a number inside TeX
  const FLAT = () => /[?&]flat\b/.test(window.location?.search ?? '');
  const lcg = (seed) => { let s = seed >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };

  /* ================= models (no DOM), SI units ================= */
  /* ---- 1. energy balance of a planet: S(1 - a)/4 in, (1 - g) sigma T^4 out; g is the share of the surface's glow kept by the air ---- */
  const SIG = 5.670374e-8, S0 = 1361, YEAR = 3.156e7, HEAT = 2.1e8 /* J per m2 and kelvin: 50 m of ocean */;
  const absorbed = (d, a) => (S0 / (d * d)) * (1 - a) / 4, emitted = (Ts, g) => (1 - g) * SIG * Ts ** 4;
  const balanceT = (d, a, g) => Math.pow(absorbed(d, a) / ((1 - g) * SIG), 0.25);
  const relax = (Ts, d, a, g, yr) => { const n = Math.max(1, Math.ceil(yr / 0.02)), h = (yr * YEAR) / n; for (let i = 0; i < n; i++) Ts += (h * (absorbed(d, a) - emitted(Ts, g))) / HEAT / (1 + (h * 4 * emitted(Ts, g)) / Ts / HEAT); return Ts; };
  const PLANETS = [['Venus', '金星', 0.723, 0.76, 737], ['Earth', '地球', 1, 0.3, 288], ['Mars', '火星', 1.524, 0.25, 208]];

  /* ---- 2. infrared through CO2: standard atmosphere, absorption falling off exponentially on both sides of the 667 per cm band ---- */
  const AT = { Ts: 288.15, G: 6.5, zt: 11, Tt: 216.65, p0: 101325, g: 9.80665, nu0: 667.5, l: 10.2, kap: 60, pref: 1e4, Dif: 1.66 };
  const airT = (z) => (z < AT.zt ? AT.Ts - AT.G * z : AT.Tt), airP = (z) => (z < AT.zt ? AT.p0 * (airT(z) / AT.Ts) ** 5.25588 : 22632 * Math.exp(-(z - AT.zt) / 6.3416));
  const heightOf = (p) => (p >= AT.p0 ? 0 : p > 22632 ? (AT.Ts - AT.Ts * (p / AT.p0) ** (1 / 5.25588)) / AT.G : AT.zt - 6.3416 * Math.log(p / 22632));
  // Planck flux per wavenumber (cm^-1), W/m2 per cm^-1
  const planck = (nu, Tk) => (PI * 1.1910429e-8 * nu ** 3) / (Math.exp((1.4387769 * nu) / Tk) - 1);
  // optical depth from space down to pressure p, for C in ppm (line broadening makes the absorption grow with pressure)
  const depth = (nu, C, p) => (AT.Dif * AT.kap * Math.exp(-Math.abs(nu - AT.nu0) / AT.l) * C * 1e-6 * (44.01 / 28.97) * p * p) / (2 * AT.g * AT.pref);
  const emitP = (nu, C) => AT.p0 / Math.sqrt(depth(nu, C, AT.p0)), emitZ = (nu, C) => heightOf(Math.min(AT.p0, emitP(nu, C)));
  function escaping(nu, C) { // what leaves to space at nu: the surface seen through the air, plus each layer seen through the air above it
    const t0 = depth(nu, C, AT.p0); let F = planck(nu, AT.Ts) * Math.exp(-t0); const N = 90; let q = 1;
    for (let i = 1; i <= N; i++) { const u = Math.exp(-(i / N) * Math.min(t0, 14)), tau = -Math.log((q + u) / 2); F += (q - u) * planck(nu, airT(heightOf(AT.p0 * Math.sqrt(tau / t0)))); q = u; } return F;
  }
  const BAND = [500, 835]; const total = (C, n = 170) => { let s = 0; const h = (BAND[1] - BAND[0]) / n; for (let i = 0; i < n; i++) s += escaping(BAND[0] + (i + 0.5) * h, C) * h; return s; };
  const force = (C) => total(280) - total(C), PLK = 3.2;

  /* ---- 3. ice and albedo: Budyko's model, y = sine of latitude, ice poleward of eta ---- */
  const IC = { Q: 343, A: 202, B: 1.9, C: 3.04, aw: 0.32, as: 0.62, Tc: -10, s2: -0.482 };
  const sun = (y) => 1 + (IC.s2 * (3 * y * y - 1)) / 2;
  const meanT = (eta, Q) => (Q * (1 - IC.as + (IC.as - IC.aw) * (eta + (IC.s2 / 2) * (eta ** 3 - eta))) - IC.A) / IC.B;
  const tempAt = (y, eta, Q) => (Q * sun(y) * (1 - (Math.abs(y - eta) < 1e-9 ? (IC.aw + IC.as) / 2 : y < eta ? IC.aw : IC.as)) - IC.A + IC.C * meanT(eta, Q)) / (IC.B + IC.C);
  const edgeT = (eta, Q) => tempAt(eta, eta, Q);
  const balanceQ = (eta) => { const a = edgeT(eta, 0), b = edgeT(eta, 1) - a; return (IC.Tc - a) / b; };       // the edge temperature is linear in Q
  const fold = (() => { let b = [0, 1e9]; for (let e = 0; e <= 1; e += 0.0005) { const q = balanceQ(e); if (q < b[1]) b = [e, q]; } return { eta: b[0], Q: b[1] }; })();
  const iceStep = (eta, Q, dt) => clamp(eta + dt * 0.03 * (edgeT(eta, Q) - IC.Tc), 0, 1);
  const settle = (eta, Q) => { for (let i = 0; i < 6000; i++) { const e = iceStep(eta, Q, 0.05); if (Math.abs(e - eta) < 1e-9) return e; eta = e; } return eta; };
  (window.LabModels = window.LabModels || {})['planetary-climate'] = { SIG, S0, absorbed, emitted, balanceT, relax, PLANETS, HEAT, YEAR, AT, airT, airP, heightOf, planck, depth, emitP, emitZ, escaping, total, force, IC, sun, meanT, tempAt, edgeT, balanceQ, fold, settle, iceStep };

  /* ---------------- a globe with a night side ---------------- */
  function globe(S, r, o = {}) {
    const g = S.earth([0, 0, 0], r, { tilt: o.tilt ?? 23.44, lon: o.lon ?? -1.2, rim: 0.8 }), sd = o.sun ?? [-1, 0, 0];
    const tex = S.canvasTexture(256, 128, (u, v, x, y, z) => [4, 6, 14, 255 * 0.86 * smooth(0.12, -0.22, x * sd[0] + y * sd[1] + z * sd[2])]);
    const m = new S.THREE.Mesh(new S.THREE.SphereGeometry(r * 1.045, 96, 48).rotateX(PI / 2), new S.THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })); m.renderOrder = 4; m.userData.noOcclude = true; S.scene.add(m); return { g, night: m };
  }

  /* ================= 1. sunlight in, heat out ================= */
  const R1 = 1.45, sunX = (d) => -(2.75 + 0.92 * d);
  D['pc-balance'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, narrow = (ctx.host.clientWidth || 900) < 560, Te = balanceT(v.d, v.a, v.g), In = absorbed(v.d, v.a); st.v = v; st.In = In;
      if (!st.frame || !st.frame.isConnected) {
        st.anim?.stop(); st.anim = null; ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame); st.bar = L.h('div', '', st.frame);
        const row = L.h('div', 'lab-row', st.frame); st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row); st.cap2 = L.h('p', 'lab-cap', st.c1); st.g2 = L.h('div', '', st.c1); st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2); st.leg = L.h('div', '', st.frame); st.Ts = Te; st.yr = 0; st.key = '';
      }
      const key = [v.d, v.a, v.g].join('|'); if (st.key !== key) { st.key = key; st.yr = 0; if (L.reduced()) st.Ts = Te; }
      L.setText(st.cap1, FLAT() ? T('Sunlight (gold) arrives from one side; part of it bounces off. Infrared (red) leaves in every direction. In balance the two are equal.', '日射（金色）は一方から届き、一部は跳ね返ります。赤外線（赤）はあらゆる方向へ出ていきます。つり合いでは 2 つが等しくなります。')
        : T('Every bead carries the same amount of energy. Gold beads are sunlight: they arrive from one side, and some bounce off. Red beads are infrared: they leave in every direction, day side and night side. In balance as many red beads leave as gold ones are absorbed. Drag the gold handle under the Sun to move the planet nearer or further. Sizes and distances are not to scale; frost and haze only hint at the temperature.', 'どの粒も同じ量のエネルギーを運びます。金色の粒は日射で、一方から届き、一部は跳ね返ります。赤い粒は赤外線で、昼側からも夜側からも、あらゆる方向へ出ていきます。つり合いでは、吸収される金色の粒と同じ数の赤い粒が出ていきます。太陽の下の金色の持ち手をドラッグすると、惑星との距離が変わります。大きさと距離は縮尺どおりではなく、霜やかすみは温度の目安です。'));
      L.setText(st.cap2, T('Energy in and energy out, for each square meter, against the surface temperature. Drag the gold point to heat or cool the planet, and let it go.', '1 平方メートルあたりの入るエネルギーと出るエネルギーを、地表の温度に対して示しています。金色の点をドラッグして惑星を温めたり冷やしたりし、放してください。'));
      L.setText(st.cap3, T('Balance temperature against distance from the Sun. Dashed: with no greenhouse effect. Dots: measured mean surface temperatures.', 'つり合う温度と太陽からの距離です。破線は温室効果がない場合、点は実測の平均地表温度です。'));
      st.g3.replaceChildren(); const h = L.fig(st.g3, { x: [0.3, 3], y: [0, 860], aspect: 0.64, maxH: 280, xlabel: T('distance (AU)', '距離（天文単位）'), ylabel: 'K' });
      h.line(L.sample(0.3, 3, 120, (x) => balanceT(x, v.a, 0)), { c: 'muted', w: 1.8, dash: '6 4' }); h.line(L.sample(0.3, 3, 160, (x) => balanceT(x, v.a, v.g)), { c: 'c1', w: 2.4 }); PLANETS.forEach(([e, j, x, , t]) => { h.dot(x, t, { c: 'c2', r: 5, layer: 'main' }); h.text(x, t, T(e, j), { small: true, dx: 9, dy: e === 'Mars' ? 16 : -8, anchor: 'start', layer: 'main' }); }); if (Te < 850) h.handle(v.d, Te, { c: 'hl', axis: 'x', bounds: [0.3, 3, 0, 860], label: T('distance from the Sun', '太陽からの距離'), onDrag: (x) => ctx.set('d', x) });
      const Tm = clamp(Math.max(Te, st.Ts) * 1.45, 340, 2400), ym = Math.max(In * 2.1, 60); st.g2.replaceChildren(); const f = L.fig(st.g2, { x: [0, Tm], y: [0, ym], aspect: 0.64, maxH: 280, xlabel: T('surface temperature (K)', '地表の温度（K）'), ylabel: tx`\(\mathrm{W/m^2}\)` });
      f.line(L.sample(0, Tm, 140, (x) => emitted(x, v.g)), { c: 'c2', w: 2.4 }); f.hline(In, { c: 'hl', dash: false, w: 2.4 }); f.dot(Te, In, { c: 'ink', r: 4, layer: 'main' });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'hl', label: T('sunlight absorbed', '吸収される日射') }, { c: 'c2', label: T('infrared to space', '宇宙へ出る赤外線') }, { c: 'c1', label: T('balance temperature', 'つり合う温度') }]);
      const info = () => { const out = emitted(st.Ts, v.g), net = In - out; ctx.readout([
        { k: T('sunlight absorbed', '吸収される日射'), v: tx`\(${tm(In, 0)}\ \mathrm{W/m^2}\)` }, { k: T('infrared to space', '宇宙へ出る赤外線'), v: tx`\(${tm(out, 0)}\ \mathrm{W/m^2}\)` },
        { k: T('surface temperature now', '現在の地表の温度'), v: tx`\(${tm(st.Ts, 0)}\ \mathrm{K}\)`, tone: 'key' }, { k: T('balance temperature', 'つり合う温度'), v: tx`\(${tm(Te, 0)}\ \mathrm{K}=${tm(Te - 273.15, 0)}\,^\circ\mathrm{C}\)` },
        { k: T('without the greenhouse effect', '温室効果がなければ'), v: tx`\(${tm(balanceT(v.d, v.a, 0), 0)}\ \mathrm{K}\)` },
      ], Math.abs(net) < 0.01 * In ? T('Energy in equals energy out. Nothing forces this: a planet that is out of balance warms or cools until it holds.', '入るエネルギーと出るエネルギーが等しくなっています。外れれば惑星は温まるか冷えるかして、自然にここへ落ち着きます。') : net > 0 ? T('More comes in than goes out, so the planet warms. As it warms it glows more strongly, and the gap closes.', '入る方が多いので惑星は温まります。温まるほど強く赤外線を出し、差は縮まります。') : T('More goes out than comes in, so the planet cools, glows more faintly, and settles back.', '出る方が多いので惑星は冷え、赤外線が弱まって、もとのつり合いに戻ります。')); };
      const hd = f.handle(clamp(st.Ts, 0, Tm), clamp(emitted(st.Ts, v.g), 0, ym), { c: 'hl', axis: 'x', bounds: [20, Tm, 0, ym], label: T('surface temperature', '地表の温度'), onDrag: (x) => { st.Ts = x; st.held = performance.now(); st.draw(); st.pose?.(0); info(); } }); void hd;
      const ui = f.layers.ui.lastElementChild; st.draw = () => { const X = f.X(clamp(st.Ts, 0, Tm)), Y = f.Y(clamp(emitted(st.Ts, v.g), 0, ym)); ui?.querySelectorAll('circle').forEach((c) => { c.setAttribute('cx', X); c.setAttribute('cy', Y); }); f.clear('over'); f.line([[st.Ts, Math.min(ym, emitted(st.Ts, v.g))], [st.Ts, In]], { c: 'c1', w: 2, dash: '3 3', layer: 'over' }); }; st.draw(); info();
      st.tick = (dt) => { if (performance.now() - (st.held || 0) > 350) { const b = st.Ts; st.Ts = relax(st.Ts, v.d, v.a, v.g, dt * 0.9); if (Math.abs(b - st.Ts) > 0.004) { st.yr += dt * 0.9; st.draw(); if ((st.n = (st.n || 0) + 1) % 8 === 0) info(); } } st.pose?.(dt); };
      if (!st.anim) st.anim = L.animator(st.bar, (dt, t, lab) => { if (dt > 0) st.tick(dt); L.setText(lab, tx`\(${tm(st.Ts, 0)}\) K`); }, { autoplay: true });
      L.view3d(ctx, v, {
        host: st.v3, aspect: narrow ? 0.8 : 0.54, maxH: 540, camera: narrow ? [1.2, -12.6, 3.0] : [1.0, -9.6, 2.5], target: [narrow ? -1.0 : -1.15, 0, 0], fov: 32, shadows: false,
        label: T('3D view of a planet lit from one side and glowing in infrared. Drag to rotate.', '一方から照らされ、赤外線を放つ惑星の 3D 表示。ドラッグで回転します。'),
        init(S) { st.flat = false; S.space(); buildBalance(S, st, ctx); }, update(S, vv) { st.place(vv); st.pose(0); S.invalidate(); },
        fallback() { st.flat = true; st.pose = () => flatBalance(st, narrow); st.pose(); },
      });
    },
  };
  function buildBalance(S, st, ctx) {
    const TH3 = S.THREE; const G = globe(S, R1); st.G = G;
    const veil = (c, k) => { const m = new TH3.Mesh(new TH3.SphereGeometry(R1 * k, 80, 40), new TH3.MeshStandardMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false, roughness: 0.8 })); m.renderOrder = 2; S.scene.add(m); return m; }; st.frost = veil('#f4f8fc', 1.02); st.haze = veil('#d9a35c', 1.03);
    st.glow = S.corona([0, 0, 0], R1, '#ff3a1e', { size: 1.42, strength: 0.6, falloff: 3.4 }); st.glow.material.side = TH3.BackSide;
    st.star = S.sphere([-4, 0, 0], 0.62, { c: '#ffe2a8', limb: 0.55, map: S.starMap(), bloom: 0.7, gain: 1.15 }); st.halo = S.corona([-4, 0, 0], 0.62, '#ffc65a', { size: 1.9, strength: 0.5, falloff: 4 }); st.halo.material.side = TH3.BackSide;
    const N = 260; st.sunB = S.points(L.seq(N, () => [0, 0, 99]), { c: '#ffd45e', r: 0.036, max: N, glow: 1.2, rough: 0.5 }); st.irB = S.points(L.seq(320, () => [0, 0, 99]), { c: '#ff5533', r: 0.036, max: 320, glow: 1.2, rough: 0.5 });
    const r = lcg(12), A = [], B = [];
    // a sunbeam bead crosses the planet's disc at a random place, meets the globe, and is absorbed or thrown back
    const born = (x) => { const q = Math.sqrt(r()) * R1 * 0.985, a = r() * TAU, y = q * Math.cos(a), z = q * Math.sin(a); return { p: [x, y, z], v: [1, 0, 0], hit: -Math.sqrt(Math.max(0, (R1 * 1.03) ** 2 - y * y - z * z)), back: false }; };
    const leave = () => { const c = 2 * r() - 1, a = r() * TAU, s = Math.sqrt(1 - c * c), n = [s * Math.cos(a), s * Math.sin(a), c]; return { p: n.map((x) => x * R1 * 1.03), v: n }; };
    const SP = 1.5; let ea = 0, eb = 0; const lim = 3.1;
    const rate = (Wm2) => 2 * Wm2 ** 0.5;                                      // beads per second for a flux averaged over the globe (compressed scale, the same for both colors)
    const run = (dt) => { const v = st.v, x0 = sunX(v.d) + 0.75; ea += dt * rate(S0 / v.d ** 2 / 4) * 1; while (ea > 1) { ea--; if (A.length < N - 1) A.push(born(x0)); }
      // the share thrown back is the albedo; red beads leave in the ratio of energy out to energy in
      eb += dt * rate(S0 / v.d ** 2 / 4) * (1 - v.a) * clamp(emitted(st.Ts, v.g) / st.In, 0, 6); while (eb > 1) { eb--; if (B.length < 319) B.push(leave()); }
      for (let i = A.length - 1; i >= 0; i--) { const q = A[i]; for (let k = 0; k < 3; k++) q.p[k] += q.v[k] * SP * dt; if (!q.back && q.p[0] >= q.hit) { if (r() < v.a) { const n = [q.hit, q.p[1], q.p[2]].map((x) => x / (R1 * 1.03)); let w; do { w = [2 * r() - 1, 2 * r() - 1, 2 * r() - 1]; } while (Math.hypot(...w) > 1); const e = n.map((x, k) => x + 0.95 * w[k]), l = Math.hypot(...e); q.v = e.map((x) => x / l); q.back = true; q.p[0] = q.hit; } else { A.splice(i, 1); continue; } } if (q.back && Math.hypot(...q.p) > lim) A.splice(i, 1); }
      for (let i = B.length - 1; i >= 0; i--) { const q = B[i]; for (let k = 0; k < 3; k++) q.p[k] += q.v[k] * SP * dt; if (Math.hypot(...q.p) > lim) B.splice(i, 1); } };
    st.h = S.handle([-4, 0, -1.05], { r: 0.13, c: 'hl', plane: [[0, 1, 0], [0, 0, 0]], onDrag: (q) => { const d = clamp((-q.x - 2.75) / 0.92, 0.3, 3); ctx.set('d', d); return [sunX(st.v.d), 0, -1.05]; } });
    st.lb = S.label('', [-4, 0, 1.0], { small: true, align: 'middle' }); S.label(T('sunlight', '日射'), [-2.3, -1.2, 1.75], { small: true, align: 'middle', to: [-2.1, -0.7, 1.1] }); S.label(T('infrared', '赤外線'), [2.5, -0.6, 1.95], { small: true, to: [1.75, -0.5, 1.15] });
    st.place = (v) => { const x = sunX(v.d); st.star.at([x, 0, 0]); st.halo.at([x, 0, 0]); st.h.at([x, 0, -1.05]); st.lb.set([x, 0, 0.95], T(`Sun, ${fmt(v.d, 2)} AU away`, `太陽：${fmt(v.d, 2)} 天文単位`)); if (st.d0 !== v.d + '|' + v.a) { st.d0 = v.d + '|' + v.a; if (S.reduced()) { A.length = B.length = 0; for (let i = 0; i < 260; i++) run(0.02); } } };
    for (let i = 0; i < 200; i++) { run(0.025); }
    st.pose = (dt) => { if (dt) { run(dt); G.g.spin.rotation.y += dt * 0.12; } st.sunB.update(A.map((q) => q.p)); st.irB.update(B.map((q) => q.p)); st.frost.material.opacity = 0.8 * smooth(272, 245, st.Ts); st.haze.material.opacity = 0.85 * smooth(325, 480, st.Ts); const k = clamp(emitted(st.Ts, st.v.g) / 240, 0.12, 2.4) ** 0.6; st.glow.material.color.setRGB(Math.min(1, 1 * k), 0.12 * k, 0.05 * k); S.invalidate(); };
  }
  function flatBalance(st, narrow) {
    st.v3.replaceChildren(); const f = L.fig(st.v3, { x: [-5.6, 3.2], y: [-2.6, 2.6], equal: true, axes: false, grid: false, maxH: narrow ? 260 : 380 }), v = st.v, x = sunX(v.d); f.circle(0, 0, R1, { c: 'c1', fill: true, fo: 0.35 }); f.circle(x, 0, 0.6, { c: 'hl', fill: true, fo: 0.8 });
    for (let i = 0; i < 7; i++) { const y = -1.2 + i * 0.4, h = -Math.sqrt(R1 * R1 - y * y); f.arrow([x + 0.7, y], [h - 0.05, y], { c: 'hl', w: 2 }); if ((i + 0.5) / 7 < v.a) f.arrow([h, y], [h - 0.7, y * 1.7], { c: 'hl', w: 1.6, dash: '4 3' }); } const k = clamp(emitted(st.Ts, v.g) / st.In, 0.2, 2); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU + 0.2, c = Math.cos(a), s = Math.sin(a); f.arrow([1.5 * c, 1.5 * s], [(1.5 + 0.75 * k) * c, (1.5 + 0.75 * k) * s], { c: 'c2', w: 2 }); }
  }

  /* ================= 2. the height that heat escapes from ================= */
  const HK = 0.2, TOP = 24;                                             // units per kilometer, height of the slab in km
  D['pc-emission-height'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, narrow = (ctx.host.clientWidth || 900) < 560, C = 280 * 2 ** v.lc, z = emitZ(v.nu, C), z0 = emitZ(v.nu, 280), clear = depth(v.nu, C, AT.p0) < 1; st.v = v; st.C = C; st.z = z;
      if (!st.frame || !st.frame.isConnected) {
        st.anim?.stop(); st.anim = null; ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); const row = L.h('div', 'lab-row is-wide', st.frame); st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row); st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1); st.bar = L.h('div', '', st.c1); st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2); st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2); st.leg = L.h('div', '', st.frame); st.F = L.sample(-2, 4, 48, (x) => force(280 * 2 ** x)); st.key = '';
      }
      L.setText(st.cap1, FLAT() ? T(tx`The lowest ${TOP} km of the atmosphere, colored by the temperature of the air. Dark lines are infrared at the chosen wavenumber that is caught again after a short hop; gold lines escape to space. The gold level marks the height where the air above has optical depth 1.`, tx`大気の下から ${TOP} km までを、気温で色分けした図です。暗い線は、選んだ波数の赤外線のうち、少し飛ぶとまた吸収されるもの、金色の線は宇宙へ逃げるものです。金色の水平線は、上にある空気の光学的厚さが 1 になる高さです。`) : T(tx`A slice of air from the sea to ${TOP} km, to scale; the mountain is as tall as Everest. The walls are colored by the temperature of the air. Beads are infrared at the chosen wavenumber: gray ones are caught again after a short hop, gold ones escape to space. The gold sheet marks the height where the air above has optical depth 1.`, tx`海面から ${TOP} km までの空気の切り出しで、縮尺どおりです。山の高さはエベレストと同じです。壁の色は空気の温度を表します。粒は、選んだ波数の赤外線です。灰色の粒は少し飛ぶとまた吸収され、金色の粒は宇宙へ逃げます。金色の面は、上にある空気の光学的厚さが 1 になる高さです。`));
      L.setText(st.cap2, T(tx`Infrared leaving to space around the CO₂ band. Dotted: a surface at 288 K and one at 217 K. Drag the gold point to choose a wavenumber.`, tx`CO₂ の吸収帯のまわりで宇宙へ出ていく赤外線です。点線は 288 K と 217 K の面が出す赤外線です。金色の点をドラッグすると波数を選べます。`));
      L.setText(st.cap3, T('Heat held back, compared with 280 ppm. Dashed: the standard fit used in climate reports. Drag the gold point.', '280 ppm のときと比べて引き止められる熱です。破線は、気候の報告書で使われてきた標準的な近似式です。金色の点をドラッグしてください。'));
      const key = v.lc.toFixed(3); if (st.key !== key) { st.key = key; st.sp = L.sample(540, 800, 130, (n) => escaping(n, C)); } st.sp0 = st.sp0 || L.sample(540, 800, 130, (n) => escaping(n, 280));
      st.g2.replaceChildren(); const f = L.fig(st.g2, { x: [540, 800], y: [0, 0.46], aspect: 0.62, maxH: 250, xlabel: T(tx`wavenumber \(\nu\) (\(\mathrm{cm^{-1}}\))`, tx`波数 \(\nu\)（\(\mathrm{cm^{-1}}\)）`), ylabel: tx`\(\mathrm{W/m^2}\) per \(\mathrm{cm^{-1}}\)` });
      for (const Tk of [AT.Ts, AT.Tt]) f.line(L.sample(540, 800, 40, (n) => planck(n, Tk)), { c: 'muted', w: 1.4, dash: '2 4' }); if (Math.abs(v.lc) > 0.02) f.area(st.sp.map((p) => p).concat([...st.sp0].reverse()), { c: v.lc > 0 ? 'c2' : 'c1', fo: 0.35, base: st.sp0[0][1] }); f.line(st.sp0, { c: 'c1', w: 1.7, dash: '6 4' }); f.line(st.sp, { c: 'c2', w: 2.4 }); f.text(792, planck(792, AT.Ts), '288 K', { small: true, anchor: 'end', dy: -7, layer: 'main' }); f.text(792, planck(792, AT.Tt), '217 K', { small: true, anchor: 'end', dy: 16, layer: 'main' });
      f.handle(v.nu, escaping(v.nu, C), { c: 'hl', axis: 'x', bounds: [560, 790, 0, 1], label: T('wavenumber', '波数'), onDrag: (x) => ctx.set('nu', x) });
      st.g3.replaceChildren(); const h = L.fig(st.g3, { x: [-2, 4], y: [-10, 18], aspect: 0.6, maxH: 240, xlabel: T('CO₂ (ppm, each step a doubling)', 'CO₂（ppm、目盛りごとに 2 倍）'), ylabel: tx`\(\mathrm{W/m^2}\)`, ticksX: [[-2, '70'], [-1, '140'], [0, '280'], [1, '560'], [2, '1120'], [3, '2240'], [4, '4480']] }); h.line(L.sample(-2, 4, 2, (x) => 5.35 * Math.LN2 * x), { c: 'muted', w: 1.8, dash: '6 4' }); h.line(st.F, { c: 'c2', w: 2.4 }); const Fc = force(C); h.handle(v.lc, Fc, { c: 'hl', axis: 'x', bounds: [-2, 4, -10, 18], label: T('amount of CO₂', 'CO₂ の量'), onDrag: (x) => ctx.set('lc', x) });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c2', label: T('with the chosen amount of CO₂', '選んだ CO₂ の量') }, { c: 'c1', dash: true, label: T('with 280 ppm', '280 ppm') }, { c: 'hl', label: T('infrared that escapes', '逃げていく赤外線') }]);
      ctx.readout([
        { k: 'CO₂', v: `${fmt(C, 0)} ppm` }, { k: T('height the infrared escapes from', '赤外線が逃げ出す高さ'), v: clear ? T('the ground', '地表') : tx`\(${tm(z, 1)}\ \mathrm{km}\)`, tone: 'key' }, { k: T('air temperature there', 'そこの気温'), v: tx`\(${tm(airT(clear ? 0 : z), 0)}\ \mathrm{K}\)` },
        { k: T('height at 280 ppm', '280 ppm のときの高さ'), v: tx`\(${tm(z0, 1)}\ \mathrm{km}\)` }, { k: T('heat held back', '引き止められる熱'), v: tx`\(${tm(Fc, 1)}\ \mathrm{W/m^2}\)` }, { k: T('warming that would restore the balance, nothing else changing', 'ほかが変わらないとして、つり合いを取り戻す昇温'), v: tx`\(${tm(Fc / PLK, 1)}\ \mathrm{K}\)` },
      ], clear ? T('The air is transparent here: the ground shines straight out to space, and adding a little CO₂ hardly matters yet.', 'この波数では空気は透明です。地表の赤外線はそのまま宇宙へ出ていき、CO₂ を少し加えてもまだほとんど変わりません。')
        : z >= AT.zt ? T('At the center of the band the air is opaque up into the stratosphere, where it no longer gets colder with height. Raising the escape height changes nothing here. This is the part of the spectrum that is saturated.', '吸収帯の中心では、空気は成層圏まで不透明です。成層圏では高いほど冷たくなるわけではないので、逃げ出す高さが上がっても何も変わりません。飽和しているのは、スペクトルのこの部分です。')
          : T('Here the escape height lies in the part of the air that cools with height. More CO₂ lifts it to colder air, which glows more faintly, so less heat leaves. That happens on both flanks of the band, however full its center is.', 'ここでは、逃げ出す高さが、上ほど冷たい層の中にあります。CO₂ が増えるとその高さがより冷たい空気へ上がり、放射が弱まって、出ていく熱が減ります。中心がどれほど飽和していても、吸収帯の両側でこれが起こります。'));
      makePhotons(st);
      if (!st.anim) st.anim = L.animator(st.bar, (dt, t, lab) => { if (dt > 0) st.pose?.(dt); L.setText(lab, T(tx`infrared at \(${tm(st.v.nu, 0)}\ \mathrm{cm^{-1}}\)`, tx`\(${tm(st.v.nu, 0)}\ \mathrm{cm^{-1}}\) の赤外線`)); }, { autoplay: true });
      L.view3d(ctx, v, {
        host: st.v3, aspect: narrow ? 1.05 : 0.98, maxH: 640, camera: [8.0, -12.2, 5.6], target: [0, 0, 2.05], fov: 28,
        label: T('3D slice of the atmosphere from the sea to 24 kilometers with infrared escaping. Drag to rotate.', '海面から 24 km までの大気の切り出しと、逃げていく赤外線の 3D 表示。ドラッグで回転します。'),
        init(S) { st.flat = false; S.backdrop(); buildSlab(S, st); }, update(S) { st.lift(); st.pose(0); S.invalidate(); },
        fallback() { st.flat = true; st.pose = () => { st.v3.replaceChildren(); const q = L.fig(st.v3, { x: [0, 26], y: [0, TOP], aspect: 0.9, maxH: 480, xlabel: 'km', ylabel: 'km' }); q.raster((x, y) => { const c = airCol(airT(y)); return [c[0] * 255, c[1] * 255, c[2] * 255]; }, { refine: false }); const zz = st.z; q.hline(zz, { c: 'hl', dash: false, w: 3 }); for (const p of st.ph) { const a = p.a, b = p.b, X = (w) => ((w + 2.6) / 5.2) * 26; q.seg([X(a[0]), a[2] / HK], [X(b[0]), b[2] / HK], { c: p.free ? 'hl' : 'ink', w: p.free ? 1.6 : 1.1, op: p.free ? 0.9 : 0.6 }); } }; st.pose(); },
      });
    },
  };
  const airCol = (Tk) => { const t = clamp((Tk - 214) / 74, 0, 1), A = [0.23, 0.36, 0.66], B = [0.66, 0.77, 0.86], C = [0.93, 0.62, 0.42]; return t < 0.5 ? A.map((x, i) => lerp(x, B[i], t * 2)) : B.map((x, i) => lerp(x, C[i], t * 2 - 1)); };
  // heights are drawn from the exact weighting: the chance that infrared from a height escapes is exp(-optical depth above it)
  function makePhotons(st) {
    const { nu } = st.v, C = st.C, t0 = depth(nu, C, AT.p0), r = lcg(31), P = [], W = 2.45, X = () => (2 * r() - 1) * W, Y = () => (2 * r() - 1) * 1.35;
    for (let i = 0; i < 34; i++) { const t = -Math.log(1 - r()), z = t >= t0 ? 0 : heightOf(AT.p0 * Math.sqrt(t / t0)), x = X(), y = Y(), k = 0.18; const zz = Math.min(z, TOP - 0.5) * HK; P.push({ a: [x, y, Math.max(zz, 0.02)], b: [x + (r() - 0.5) * k * (TOP * HK - zz), y + (r() - 0.5) * k * (TOP * HK - zz), TOP * HK + 0.5], free: true, ph: r(), w: 0.55 }); }
    if (t0 > 1) for (let i = 0; i < 46; i++) { const p = AT.p0 * Math.sqrt(1 / t0 + (1 - 1 / t0) * r()), z = heightOf(p), t = depth(nu, C, p), up = r() < 0.5 ? 1 : -1, s = -Math.log(1 - r()), t2 = clamp(t - up * s, 0.35, t0), z2 = heightOf(AT.p0 * Math.sqrt(t2 / t0)), x = X(), y = Y(), dz = clamp(z2 - z, -2.2, 2.2), h = 0.5 * Math.min(1.2, Math.abs(dz) + 0.35) * HK * 3; const q = r() * TAU; P.push({ a: [x, y, z * HK + 0.02], b: [clamp(x + h * Math.cos(q), -2.55, 2.55), clamp(y + h * Math.sin(q), -1.45, 1.45), clamp((z + dz) * HK, 0.03, TOP * HK)], free: false, ph: r(), w: 1.0 }); }
    st.ph = P;
  }
  function buildSlab(S, st) {
    const TH3 = S.THREE, X = 2.6, Y = 1.5, H = TOP * HK, n3 = S.noise.fbm3, col = (z) => { const c = airCol(airT(z / HK)); return new TH3.Color().setRGB(...c, TH3.SRGBColorSpace).lerp(new TH3.Color(S.dark ? '#141820' : '#ffffff'), S.dark ? 0.25 : 0.08); };
    // the two far walls, colored by the temperature of the standard atmosphere
    S.surface((u, w) => [u, Y, w], { u: [-X, X], v: [0, H], nu: 2, nv: 120, colour: (u, w) => col(w), rough: 0.9, coat: 0 }); S.surface((u, w) => [-X, u, w], { u: [-Y, Y], v: [0, H], nu: 2, nv: 120, colour: (u, w) => col(w), rough: 0.9, coat: 0 });
    for (const [a, b] of [[[-X, Y, 0], [-X, Y, H]], [[X, Y, 0], [X, Y, H]], [[-X, -Y, 0], [-X, -Y, H]], [[-X, Y, H], [X, Y, H]], [[-X, -Y, H], [-X, Y, H]]]) S.tube([a, b], { r: 0.022, c: S.dark ? '#8d949e' : '#6c737c', metal: 0.7, rough: 0.4 });
    // land and sea: one mountain 8.8 km tall, foothills, a coast
    const land = (x, y) => { const mx = x + 1.25, my = y - 0.45, r = Math.hypot(mx, my * 1.15), ridge = 1 - Math.abs(2 * n3(x * 1.7 + 4, y * 1.7, 0.3, 4) - 1); const m = 8.85 * Math.exp(-((r / 0.62) ** 1.35)) * lerp(0.8 + 0.28 * ridge, 1, Math.exp(-((r / 0.09) ** 2))), hills = 2.7 * Math.max(0, n3(x * 1.3 + 9, y * 1.3 + 2, 1.7, 5) - 0.36) * smooth(1.4, -0.7, x + 0.35 * y), coast = smooth(1.35, 0.55, x + 0.4 * y + 0.7 * (n3(x * 1.8, y * 1.8, 5, 3) - 0.5)); return ((m + hills * 1.6) * coast + 0.35 * (coast - 0.35)) * HK; };
    const C = (h) => new TH3.Color(h), rock = C('#7d6f60'), grass = C('#6f8450'), forest = C('#48663c'), snow = C('#f5f8fb'), sand = C('#cdb98d');
    S.surface((u, w) => [u, w, Math.max(-0.05, land(u, w))], { u: [-X, X], v: [-Y, Y], nu: 190, nv: 120, rough: 0.85, coat: 0, colour: (u, w, p) => { const z = p[2] / HK, q = n3(u * 6, w * 6, 2, 4), c = sand.clone().lerp(grass, smooth(0.05, 0.4, z)).lerp(forest, smooth(0.45, 0.6, q) * smooth(0.1, 0.5, z)).lerp(rock, smooth(1.8, 3.4, z + 1.6 * (q - 0.5))).lerp(snow, smooth(4.6, 5.8, z + 2.2 * (q - 0.5))); return c; } });
    const soil = C('#6b5a48'); S.surface((u, w) => [u, -Y, w * Math.max(0, land(u, -Y))], { u: [-X, X], v: [0, 1], nu: 190, nv: 1, c: soil, rough: 0.95, coat: 0 }); S.surface((u, w) => [X, u, w * Math.max(0, land(X, u))], { u: [-Y, Y], v: [0, 1], nu: 120, nv: 1, c: soil, rough: 0.95, coat: 0 });
    const sea = S.box([2 * X, 2 * Y, 0.3], [0, 0, -0.15 + 0.0], { c: '#2c6f94', rough: 0.12, coat: 1, coatRough: 0.05 }); sea.receiveShadow = true; S._floorZ = -0.32;
    st.sheet = new TH3.Mesh(new TH3.PlaneGeometry(2 * X, 2 * Y), new TH3.MeshBasicMaterial({ color: S.colour('hl'), transparent: true, opacity: S.dark ? 0.32 : 0.36, depthWrite: false, side: TH3.DoubleSide })); st.sheet.renderOrder = 4; S.scene.add(st.sheet); st.rim = S.lines([], { c: 'hl', opacity: 1, w: 2.4 }); st.rim0 = S.lines([], { c: 'c1', opacity: 0.95, w: 1.8 });
    st.fr = S.points([[0, 0, 0]], { c: 'hl', r: 0.05, max: 40, glow: 0.8, rough: 0.4 }); st.tr = S.points([[0, 0, 0]], { c: S.dark ? '#d3d8de' : '#4a5058', r: 0.036, max: 60, rough: 0.5 }); st.fr.castShadow = st.tr.castShadow = false; st.fl = S.lines([], { c: 'hl', opacity: 0.75, w: 1.6 }); st.tl = S.lines([], { c: S.dark ? '#d3d8de' : '#4a5058', opacity: 0.45, w: 1.2 });
    for (const z of [0, 5, 10, 15, 20]) { S.lines([[[X, -Y, z * HK], [X + 0.12, -Y, z * HK]]], { c: 'ink', opacity: 0.8, w: 1.4 }); S.label(z === 0 ? T('sea level', '海面') : `${z} km`, [X + 0.16, -Y, z * HK], { small: true, dy: 8 }); } S.tube([[X, -Y, 0], [X, -Y, H]], { r: 0.016, c: S.dark ? '#8d949e' : '#6c737c', metal: 0.7, rough: 0.4 });
    st.lz = S.label('', [0, 0, 0], { small: true, align: 'end' });
    const ring = (z) => [[[-X, -Y, z], [X, -Y, z]], [[X, -Y, z], [X, Y, z]], [[X, Y, z], [-X, Y, z]], [[-X, Y, z], [-X, -Y, z]]];
    st.lift = () => { const z = Math.min(st.z, TOP) * HK + 0.015; st.sheet.position.z = z; st.rim.update(ring(z)); const z0 = emitZ(st.v.nu, 280) * HK + 0.012; st.rim0.update(Math.abs(z0 - z) > 0.02 && z0 < TOP * HK ? ring(z0) : []); st.lz.set([-X - 0.15, -Y, z], st.z < 0.01 ? T('escapes from the ground', '地表から逃げる') : T(`${fmt(st.z, 1)} km, ${fmt(airT(st.z), 0)} K`, `${fmt(st.z, 1)} km、${fmt(airT(st.z), 0)} K`)); };
    st.pose = (dt) => { const F = [], G = [], fl = [], tl = []; for (const p of st.ph) { if (dt) p.ph = (p.ph + dt * p.w * 0.55) % 1; const s = p.free ? p.ph : smooth(0, 1, p.ph), q = [0, 1, 2].map((i) => lerp(p.a[i], p.b[i], s)); if (q[2] < land(q[0], q[1]) + 0.03) continue; if (p.free) { F.push(q); const e = Math.max(0, s - 0.22); fl.push([[0, 1, 2].map((i) => lerp(p.a[i], p.b[i], e)), q]); } else { G.push(q); tl.push([p.a, q]); } } st.fr.update(F); st.tr.update(G); st.fl.update(fl); st.tl.update(tl); S.invalidate(); };
  }

  /* ================= 3. ice and sunlight ================= */
  const R3 = 1.75, latOf = (eta) => Math.asin(clamp(eta, 0, 1)) / DEG;
  D['pc-ice-albedo'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, narrow = (ctx.host.clientWidth || 900) < 560, Q = IC.Q * v.q; st.v = v; st.Q = Q;
      if (!st.frame || !st.frame.isConnected) {
        st.anim?.stop(); st.anim = null; ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); const row = L.h('div', 'lab-row is-wide', st.frame); st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row); st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1); st.bar = L.h('div', '', st.c1); st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2); st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2); st.leg = L.h('div', '', st.frame); st.eta = Math.sin(v.lat * DEG); st.lat0 = v.lat; st.tr = [];
        if (L.reduced()) st.eta = settle(st.eta, Q);
      }
      if (v.lat !== st.lat0) { st.lat0 = v.lat; st.eta = Math.sin(v.lat * DEG); st.tr = []; } if (st.q0 !== v.q) { if (st.q0 !== undefined && L.reduced()) st.eta = settle(st.eta, Q); st.q0 = v.q; }
      L.setText(st.cap1, T('A globe whose ice reaches from the poles to the latitude where the yearly mean temperature is −10 °C.' + (FLAT() ? '' : ' Drag the gold ball to push the ice edge, let go, and see where it settles.') + (FLAT() ? '' : ' Continents are drawn for orientation only: the model knows only latitude, and the same surface everywhere.'), '年平均気温が −10 °C になる緯度まで、両極から氷が広がる地球です。' + (FLAT() ? '' : '金色の球をドラッグして氷の縁を動かし、放して、どこに落ち着くかを見てください。') + (FLAT() ? '' : '大陸は目印として描いているだけです。モデルが扱うのは緯度だけで、地表はどこも同じとしています。')));
      L.setText(st.cap2, T('Ice edge against the strength of the Sun. Solid: stable states. Dashed: unstable ones, from which the ice runs away. Drag the gold point sideways to change the Sun.', '太陽の強さと氷の縁の緯度です。実線は安定な状態、破線は不安定な状態で、そこから氷は離れていきます。金色の点を横にドラッグすると太陽の強さが変わります。'));
      L.setText(st.cap3, T('Yearly mean temperature against latitude. It jumps at the ice edge, where the ground turns white.', '年平均気温と緯度です。地面が白くなる氷の縁で段差ができます。'));
      const q0 = 0.9, q1 = 1.158; st.g2.replaceChildren(); const f = L.fig(st.g2, { x: [q0, q1], y: [-3, 93], aspect: 0.74, maxH: 300, xlabel: T('Sun’s strength (today = 1)', '太陽の強さ（現在 = 1）'), ylabel: T('ice edge (°)', '氷の縁（°）'), ticksY: [[0, '0'], [30, '30'], [60, '60'], [90, '90']] });
      const curve = (a, b) => L.sample(a, b, 200, (e) => [balanceQ(e) / IC.Q, latOf(e)]); f.line(curve(fold.eta, 1), { c: 'c1', w: 2.6 }); f.line(curve(0, fold.eta), { c: 'c1', w: 2, dash: '6 5' }); const qs = balanceQ(0) / IC.Q, qf = balanceQ(1) / IC.Q; f.seg([q0, 0], [Math.min(q1, qs), 0], { c: 'c1', w: 2.6 }); f.seg([Math.max(q0, qf), 90], [q1, 90], { c: 'c1', w: 2.6 });
      f.text(0.935, 6, T('snowball', '全球凍結'), { small: true, layer: 'main' }); f.text(1.11, 82, T('no ice', '氷なし'), { small: true, layer: 'main' });
      f.handle(v.q, latOf(st.eta), { c: 'hl', axis: 'x', bounds: [0.9, 1.15, -3, 93], label: T('strength of the Sun', '太陽の強さ'), onDrag: (x) => ctx.set('q', x) }); const ui = f.layers.ui.lastElementChild;
      st.g3.replaceChildren(); const g = L.fig(st.g3, { x: [0, 90], y: [-90, 60], aspect: 0.62, maxH: 250, xlabel: T('latitude (°)', '緯度（°）'), ylabel: '°C' }); g.hline(IC.Tc, { c: 'c1', w: 1.4, dash: '5 4' });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('balanced ice edge; −10 °C', 'つり合う氷の縁、−10 °C') }, { c: 'c2', label: T('temperature; path of the ice edge', '気温、氷の縁の動き') }]);
      const info = () => { const e = st.eta, dT = edgeT(e, Q) - IC.Tc, snow = e < 0.002, free = e > 0.998, still = Math.abs(dT) < 0.05 || (snow && dT < 0) || (free && dT > 0); ctx.readout([
        { k: T('ice edge', '氷の縁'), v: snow ? T('the equator', '赤道') : free ? T('no ice', '氷なし') : tx`\(${tm(latOf(e), 0)}^\circ\)`, tone: snow ? 'warn' : 'key' }, { k: T('global mean temperature', '全球平均気温'), v: tx`\(${tm(meanT(e, Q), 1)}\,^\circ\mathrm{C}\)` }, { k: T('sunlight absorbed', '吸収される日射'), v: tx`\(${tm(IC.A + IC.B * meanT(e, Q), 0)}\ \mathrm{W/m^2}\)` },
        { k: T('point of no return: Sun at', '引き返せなくなる太陽の強さ'), v: tx`\(${tm(fold.Q / IC.Q, 3)}\)` }, { k: T('point of no return: ice at', '引き返せなくなる氷の縁'), v: tx`\(${tm(latOf(fold.eta), 0)}^\circ\)` }, { k: T('Sun needed to thaw a snowball', '全球凍結を溶かすのに必要な太陽'), v: tx`\(${tm(qs, 3)}\)` },
      ], snow && dT < 0 ? T('A white planet reflects most of its sunlight and stays frozen. Bringing the Sun back to today’s strength does not help: it has to become about a tenth stronger than that before the equator thaws.', '真っ白な惑星は日射の大部分を反射し、凍ったままです。太陽を現在の強さに戻しても溶けません。赤道が溶け始めるには、それより約 1 割強くならなければなりません。') : still ? T('A small push now dies away. More ice means less sunlight absorbed, but heat carried from the tropics still holds the edge in place.', '小さく押しても、元に戻ります。氷が増えると吸収される日射は減りますが、熱帯から運ばれる熱が、まだ氷の縁を支えています。') : dT < 0 ? T('The edge is colder than −10 °C, so the ice advances. Each new strip of ice reflects more sunlight and cools the planet further.', '氷の縁は −10 °C より冷たく、氷は前進しています。新しい氷の帯がさらに日射を反射し、惑星をいっそう冷やします。') : T('The edge is warmer than −10 °C, so the ice retreats, and the dark ground it uncovers absorbs more sunlight.', '氷の縁は −10 °C より暖かく、氷は後退しています。現れた暗い地面がより多くの日射を吸収します。')); };
      st.draw = () => { const X = f.X(v.q), Y = f.Y(latOf(st.eta)); ui?.querySelectorAll('circle').forEach((c) => { c.setAttribute('cx', X); c.setAttribute('cy', Y); }); f.clear('over'); if (st.tr.length > 1) f.line(st.tr, { c: 'c2', w: 2, layer: 'over' }); g.clear('main'); g.hline(IC.Tc, { c: 'c1', w: 1.4, dash: '5 4' }); const la = latOf(st.eta), seg = (a, b, k) => L.sample(a, b, 60, (x) => { const y = Math.sin(x * DEG); return (Q * sun(y) * (1 - k) - IC.A + IC.C * meanT(st.eta, Q)) / (IC.B + IC.C); }); if (la > 0.2) g.line(seg(0, la, IC.aw), { c: 'c2', w: 2.5 }); if (la < 89.8) g.line(seg(la, 90, IC.as), { c: 'c2', w: 2.5 }); };
      st.draw(); info();
      st.tick = (dt) => { if (performance.now() - (st.held || 0) > 300) { const b = st.eta; st.eta = iceStep(st.eta, st.Q, dt * 0.9); if (Math.abs(b - st.eta) > 2e-6) { st.tr.push([st.v.q, latOf(st.eta)]); if (st.tr.length > 500) st.tr.shift(); st.draw(); if ((st.n = (st.n || 0) + 1) % 8 === 0) st.info(); st.pose?.(0); } } st.spin?.(dt); }; st.info = info;
      if (!st.anim) st.anim = L.animator(st.bar, (dt, t, lab) => { if (dt > 0) st.tick(dt); L.setText(lab, T('one second stands for about two thousand years', '1 秒が約 2000 年にあたります')); }, { autoplay: true });
      L.view3d(ctx, v, {
        host: st.v3, aspect: narrow ? 0.95 : 0.86, maxH: 560, camera: [1.5, -6.5, 4.5], target: [0, 0, 0], fov: 32, shadows: false,
        label: T('3D globe with polar ice whose edge moves with the Sun. Drag to rotate.', '太陽の強さとともに氷の縁が動く地球の 3D 表示。ドラッグで回転します。'),
        init(S) { st.flat = false; S.space(); buildIce(S, st); }, update(S) { st.pose(); S.invalidate(); },
        fallback() { st.flat = true; st.pose = () => { st.v3.replaceChildren(); const q = L.fig(st.v3, { x: [-1.2, 1.2], y: [-1.2, 1.2], equal: true, axes: false, grid: false, maxH: 400 }); q.circle(0, 0, 1, { c: 'c1', fill: true, fo: 0.4, w: 2 }); for (const s of [1, -1]) { const e = st.eta, a0 = Math.asin(e); if (e < 0.999) q.poly(L.sample(a0, PI - a0, 50, (a) => [Math.cos(a), s * Math.sin(a)]), { c: 'ink', fo: 0.12, w: 1.8 }); } q.text(0, 0, `${fmt(latOf(st.eta), 0)}°`, {}); }; st.pose(); },
      });
    },
  };
  function buildIce(S, st) {
    const G = S.earth([0, 0, 0], R3, { tilt: 0, lon: -0.6, rim: 0.85 }), n3 = S.noise.fbm3; G.clouds.material.opacity = 0.75;
    const white = S.colour('#f6fafd').clone(), blue = S.colour('#bcd9ea').clone(), deep = S.colour('#6fa6c8').clone(), edge = (lon, la) => { const x = Math.cos(lon), y = Math.sin(lon), w = Math.min(1, la / 8, (90 - la) / 6 + 0.02); return clamp(la + w * (9 * (n3(x * 2.4 + 3, y * 2.4, la * 0.02, 5) - 0.5)), 0, 90); };
    const cap = (s) => (u, w) => { const la = latOf(st.eta), lo = lerp(edge(u, la), 90, w ** 1.25) * DEG, r = R3 * (1.004 + 0.02 * Math.max(smooth(0, 0.05, w), 1 - Math.min(1, la / 4))); return [r * Math.cos(lo) * Math.cos(u), r * Math.cos(lo) * Math.sin(u), s * r * Math.sin(lo)]; };
    const colf = (u, w, p) => { const q = n3(p[0] * 3.2, p[1] * 3.2, p[2] * 3.2, 4), k = Math.abs(2 * n3(p[0] * 2.1 + 7, p[1] * 2.1, p[2] * 2.6, 5) - 1); return deep.clone().lerp(blue, smooth(0, 0.09, k)).lerp(white, clamp(smooth(0, 0.06, w) * 0.35 + smooth(0.03, 0.2, k) * 0.45 + 0.35 * q, 0, 1)); };
    st.caps = [1, -1].map((s) => S.surface(cap(s), { u: [0, TAU], v: [0, 1], nu: 190, nv: 46, colour: colf, rough: 0.55, coat: 0.25 }));
    const az = -72 * DEG, at = () => { const la = Math.asin(clamp(st.eta, 0, 1)), r = R3 * 1.05; return [r * Math.cos(la) * Math.cos(az), r * Math.cos(la) * Math.sin(az), r * Math.sin(la)]; };
    st.h = S.handle(at(), { r: 0.1, c: 'hl', sphere: [[0, 0, 0], R3 * 1.05], onDrag: (q) => { st.held = performance.now(); st.tr = []; st.eta = clamp(q.z / (R3 * 1.05), 0, 1); st.draw(); st.info(); st.pose(); return at(); } });
    st.lb = S.label('', [-2.3, 0, 1.4], { small: true, to: [0, 0, 0] }); let was = -1;
    st.pose = () => { if (Math.abs(st.eta - was) > 1e-5) { was = st.eta; const show = st.eta < 0.9985; st.caps.forEach((m, i) => { m.visible = show; if (show) m.update(cap(i ? -1 : 1)); }); } const p = at(); st.h.at(p); st.lb.point(p); st.lb.set(null, st.eta < 0.002 ? T('ice to the equator', '赤道まで氷') : st.eta > 0.998 ? T('no ice', '氷なし') : T(`ice edge ${fmt(latOf(st.eta), 0)}°`, `氷の縁 ${fmt(latOf(st.eta), 0)}°`)); S.invalidate(); };
    st.spin = (dt) => { G.spin.rotation.y += dt * 0.08; S.invalidate(); };
  }
})();
