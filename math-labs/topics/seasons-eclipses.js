/* Earth, Moon and Sun: the seasons, the phases of the Moon, and eclipses for every new Moon from 2026 to 2030.
 * Lengths in thousands of km unless said otherwise. New Moons and gamma: J. Meeus, Astronomical Algorithms, chapters 49 and 54.
 * Radii and distances: NASA planetary fact sheets. */
(() => {
  'use strict';
  const L = window.Lab, { clamp, T } = L, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, rad = (d) => (d * PI) / 180, deg = (x) => (x * 180) / PI, sd = (d) => Math.sin(rad(d)), cd = (d) => Math.cos(rad(d)), mod = (x, m) => ((x % m) + m) % m;
  const nt = (x, d = 2) => (Number.isFinite(x) ? Number(x.toFixed(d)).toFixed(d) : '\\infty');
  const add = (a, b) => a.map((x, i) => x + b[i]), mul = (a, k) => a.map((x) => x * k), dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => mul(a, 1 / Math.hypot(...a));

  /* ================= models ================= */
  const EPS = 23.44, S0 = 1361, SID = 27.321661, YEAR = 365.25636, SYN = 1 / (1 / SID - 1 / YEAR);
  // apparent longitude of the Sun (deg), n days from J2000.0: the low-precision formula of the Astronomical Almanac, good to 0.01 deg
  const sunLong = (n) => { const g = 357.529 + 0.98560028 * n, q = 280.459 + 0.98564736 * n; return mod(q + 1.915 * sd(g) + 0.02 * sd(2 * g), 360); };
  const dayLong = (d) => sunLong(9496 + d);                              // day d of 2026, at noon UT
  const decl = (eps, lam) => Math.asin(Math.sin(eps) * Math.sin(lam));
  const halfDay = (phi, del) => { const c = -Math.tan(phi) * Math.tan(del); return c <= -1 ? PI : c >= 1 ? 0 : Math.acos(c); };
  const dayLen = (phi, del) => (Math.abs(phi) > PI / 2 - 1e-9 ? (phi * del > 0 ? 24 : phi * del < 0 ? 0 : 12) : (24 / PI) * halfDay(phi, del));
  const noonAlt = (phi, del) => PI / 2 - Math.abs(phi - del);
  const daily = (phi, del) => { const H = Math.abs(phi) > PI / 2 - 1e-9 ? (phi * del > 0 ? PI : 0) : halfDay(phi, del); return (S0 / PI) * (H * Math.sin(phi) * Math.sin(del) + Math.cos(phi) * Math.cos(del) * Math.sin(H)); };
  // direction of the Sun in the sky at hour angle H: [east, north, up]
  const skyDir = (phi, del, H) => [-Math.cos(del) * Math.sin(H), Math.cos(phi) * Math.sin(del) - Math.sin(phi) * Math.cos(del) * Math.cos(H), Math.sin(phi) * Math.sin(del) + Math.cos(phi) * Math.cos(del) * Math.cos(H)];
  const elong = (t) => (360 * t) / SYN, lit = (psi) => (1 - cd(psi)) / 2;
  // new Moon number k (0 = January 6, 2000): instant (JDE), gamma, u, the Moon's argument of latitude, its anomaly and distance
  function newMoon(k) {
    const t = k / 1236.85, E = 1 - 0.002516 * t, M = 2.5534 + 29.1053567 * k, m = 201.5643 + 385.81693528 * k + 0.0107582 * t * t, F = 160.7108 + 390.67050284 * k - 0.0016118 * t * t, O = 124.7746 - 1.56375588 * k, F1 = F - 0.02665 * sd(O), A = 299.77 + 0.107408 * k;
    const J = 2451550.09766 + 29.530588861 * k + 0.00015437 * t * t - 0.4075 * sd(m) + 0.1721 * E * sd(M) + 0.0161 * sd(2 * m) - 0.0097 * sd(2 * F1) + 0.0073 * E * sd(m - M) - 0.005 * E * sd(m + M) - 0.0023 * sd(m - 2 * F1) + 0.0021 * E * sd(2 * M) + 0.0012 * sd(m + 2 * F1) + 0.0006 * E * sd(2 * m + M) - 0.0004 * sd(3 * m) - 0.0003 * E * sd(M + 2 * F1) + 0.0003 * sd(A) - 0.0002 * E * sd(M - 2 * F1) - 0.0002 * E * sd(2 * m - M) - 0.0002 * sd(O);
    const P = 0.207 * E * sd(M) + 0.0024 * E * sd(2 * M) - 0.0392 * sd(m) + 0.0116 * sd(2 * m) - 0.0073 * E * sd(m + M) + 0.0067 * E * sd(m - M) + 0.0118 * sd(2 * F1);
    const Q = 5.2207 - 0.0048 * E * cd(M) + 0.002 * E * cd(2 * M) - 0.3299 * cd(m) - 0.006 * E * cd(m + M) + 0.0041 * E * cd(m - M);
    const gamma = (P * cd(F1) + Q * sd(F1)) * (1 - 0.0048 * Math.abs(cd(F1))), u = 0.0059 + 0.0046 * E * cd(M) - 0.0182 * cd(m) + 0.0004 * cd(2 * m) - 0.0005 * cd(m + M);
    const dist = (385000.56 - 25037 * cd(m) - 2847 - 324 * cd(2 * m) - 156 * cd(M) - 47 * cd(m + M) - 130 * cd(m - M) - 23 * cd(3 * m)) / 1000;
    return { J, gamma, u, F: mod(F1, 360), M: mod(M, 360), m: mod(m, 360), dist };
  }
  const LIM = 1.5433;
  const kind = (g, u) => { const a = Math.abs(g); if (a > LIM + u) return 'none'; if (a > 0.9972) return 'partial'; if (u < 0) return 'total'; return u > 0.0047 || u >= 0.00464 * Math.sqrt(1 - g * g) ? 'annular' : 'hybrid'; };
  function date(J) { J += 0.5; const Z = Math.floor(J), f = J - Z, a = Math.floor((Z - 1867216.25) / 36524.25), B = Z + 1 + a - Math.floor(a / 4) + 1524, c = Math.floor((B - 122.1) / 365.25), d = Math.floor(365.25 * c), e = Math.floor((B - d) / 30.6001), m = e < 14 ? e - 1 : e - 13; return { y: m > 2 ? c - 4716 : c - 4715, m, d: B - d - Math.floor(30.6001 * e), h: 24 * f }; }
  // shadows. rS, rM, rE: radii of Sun, Moon, Earth; AU: the mean distance of the Sun
  const RS = 695.7, RM = 1.7374, RE = 6.378, AU = 149597.87, K0 = 322, NN = 62;
  const umbraLen = (d, sun = AU) => (RM * (sun - d)) / (RS - RM);
  const umbraAt = (s, d) => RM - (s * (RS - RM)) / (AU - d), penAt = (s, d) => RM + (s * (RS + RM)) / (AU - d);     // radii at the distance s behind the Moon; negative: past the tip
  const size = (r, d) => 2 * deg(Math.asin(r / d));
  // where the axis of the shadow meets the Earth, t hours from greatest eclipse. Frame: x to the Sun, z ecliptic north, unit one Earth radius
  function shadow(k, o = {}) {
    const N = newMoon(k), inc = o.inc ?? 5.145, d = o.dist ?? N.dist, g = (N.gamma * Math.tan(rad(inc))) / Math.tan(rad(5.145)), n = N.J - 2451545, lam = rad(sunLong(n)), e = rad(EPS), up = Math.cos(rad(N.F)) >= 0 ? 1 : -1;
    const tilt = up * rad(inc) * 1.11, v = (0.0088666 * 384.4 ** 2) / (d * RE), ax = [Math.sin(e) * Math.sin(lam), Math.sin(e) * Math.cos(lam), Math.cos(e)];
    const X = unit(add([1, 0, 0], mul(ax, -ax[0]))), Y = cross(ax, X), del = Math.asin(ax[0]), ra = Math.atan2(Math.cos(e) * Math.sin(lam), Math.cos(lam)), eot = mod(rad(280.459 + 0.98564736 * n) - ra + PI, TAU) - PI, ut = mod(N.J - 0.0008 + 0.5, 1) * 24, sub = -rad(15 * (ut - 12)) - eot;
    const at = (t) => { const y = -g * Math.sin(tilt) + v * t * Math.cos(tilt), z = g * Math.cos(tilt) + v * t * Math.sin(tilt), r2 = y * y + z * z; return { y, z, hit: r2 < 1, p: r2 < 1 ? [Math.sqrt(1 - r2), y, z] : null }; };
    const geo = (p, t) => ({ lat: deg(Math.asin(clamp(dot(p, ax), -1, 1))), lon: mod(deg(Math.atan2(dot(p, Y), dot(p, X)) + sub - rad(15.041 * t)) + 180, 360) - 180 });
    return { ...N, g, d, v, tilt, ax, X, Y, del, sub, ut, at, geo, inc };
  }
  (window.LabModels = window.LabModels || {})['seasons-eclipses'] = { EPS, SID, YEAR, SYN, sunLong, dayLong, decl, dayLen, noonAlt, daily, skyDir, elong, lit, newMoon, kind, date, umbraLen, umbraAt, penAt, size, shadow, K0, NN, RS, RM, RE, AU, LIM };

  /* ================= shared drawing ================= */
  const MON = T('January February March April May June July August September October November December', '1月 2月 3月 4月 5月 6月 7月 8月 9月 10月 11月 12月').split(' '), DM = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const dayName = (d) => { let m = 0, x = Math.round(clamp(d, 1, 365)); while (x > DM[m]) x -= DM[m++]; return T(`${MON[m]} ${x}`, `${MON[m]}${x}日`); };
  const dateName = (q) => T(`${MON[q.m - 1]} ${q.d}, ${q.y}`, `${q.y}年${q.m}月${q.d}日`);
  const isFlat = () => /[?&]flat\b/.test(location.search);
  const G = { gold: '#ffc857', blue: '#7fb2ff', orange: '#ff9d6e', teal: '#66d6c0', gray: '#8e98ac', pale: '#d5dceb' };
  function frame(ctx) {
    const st = ctx.state; if (st.frame && st.frame.isConnected) return;
    st.anim?.stop(); st.anim = null; ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host);
    st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame); st.bar = L.h('div', '', st.frame);
    const row = L.h('div', 'lab-row', st.frame), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row); st.cap2 = L.h('p', 'lab-cap', c1); st.g2 = L.h('div', '', c1); st.cap3 = L.h('p', 'lab-cap', c2); st.g3 = L.h('div', '', c2);
    st.leg = L.h('div', '', st.frame);
  }
  const put = (S, g, geo, mat, p, rot) => { const m = new S.THREE.Mesh(geo, mat); if (p) m.position.set(...p); if (rot) m.rotation.set(...rot); m.castShadow = false; (g || S.scene).add(m); return m; };
  const glow = (S, c, o = 1, side) => new S.THREE.MeshBasicMaterial({ color: new S.THREE.Color(c), transparent: o < 1, opacity: o, depthWrite: o >= 1, side: side ?? S.THREE.FrontSide });
  // small sharp stars on a far sphere: magnitudes from a steep power law, blackbody tints
  function stars(S) {
    const TH = S.THREE, N = 1500, R = S.camera.far * 0.82, im = new TH.InstancedMesh(new TH.CircleGeometry(1, 6), new TH.MeshBasicMaterial({ color: 0xffffff, side: TH.DoubleSide }), N), tint = ['#aabfff', '#cad7ff', '#f8f7ff', '#fff4ea', '#ffe1bd', '#ffd2a1'].map((h) => new TH.Color(h)), M = new TH.Matrix4(), Q = new TH.Quaternion(), P = new TH.Vector3(), Sc = new TH.Vector3(), Z = new TH.Vector3(0, 0, 1), d = new TH.Vector3(), c = new TH.Color();
    let seed = 20261; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < N; i++) { const z = 2 * rnd() - 1, a = TAU * rnd(), q = Math.sqrt(1 - z * z), b = rnd() ** 5; d.set(q * Math.cos(a), q * Math.sin(a), z); P.copy(d).multiplyScalar(R); Q.setFromUnitVectors(Z, d.negate()); Sc.setScalar(R * (0.00075 + 0.0012 * b)); im.setMatrixAt(i, M.compose(P, Q, Sc)); im.setColorAt(i, c.copy(tint[Math.floor(rnd() * tint.length)]).multiplyScalar(0.3 + 0.7 * Math.sqrt(b))); }
    im.frustumCulled = false; im.castShadow = false; im.raycast = () => {}; im.userData.noOcclude = true; S.add(im);
  }
  // space with one lamp: the Sun. S.sun(dir) turns it
  function night(S) {
    const TH = S.THREE; S.wrap.classList.add('is-space'); S._space = true; if (S.studio?.floor) S.studio.floor.visible = false; S.scene.background = new TH.Color(0x020306); S.scene.backgroundNode = null; S.scene.environmentIntensity = 0.05; stars(S); const v = new TH.Vector3(1, 0, 0); let un = null; try { un = TH.TSL.uniform(new TH.Vector3(1, 0, 0)); } catch (e) { un = null; }
    if (S.key) S.key.intensity *= 2.4;
    S.sun = (d) => { v.set(...d).normalize(); if (un) un.value.copy(v); if (S.key) { S.key.position.copy(S.key.target.position).addScaledVector(v, 40); } };
    // the unlit half of a ball: a dark shell whose edge is the edge of night, w wide (as a sine)
    S.dark2 = (g, k, w, o) => { if (!un) return; try { const t = TH.TSL, m = new TH.MeshBasicNodeMaterial({ color: 0x000000, transparent: true, depthWrite: false }); m.colorNode = t.vec3(0.004, 0.004, 0.005); m.opacityNode = t.float(1).sub(t.smoothstep(-w, w, t.normalWorld.dot(un))).mul(o); const q = put(S, g, new TH.SphereGeometry(k, 96, 48), m); q.renderOrder = 3; q.raycast = () => {}; } catch (err) { /* the lamp alone then makes the night */ } };
    S.rim = (e) => { if (!un) return e; try { const t = TH.TSL, at = e.children[1].material, mu = t.normalView.dot(t.positionView.normalize().negate()).clamp(0, 1); at.opacityNode = t.float(1).sub(mu).pow(2.6).mul(0.9).mul(t.smoothstep(-0.25, 0.35, t.normalWorld.dot(un))); at.needsUpdate = true; S.dark2(e, 1.018, 0.07, 0.82); } catch (err) { /* the even rim stays */ } return e; };
  }
  // the Moon: highlands, dark plains on the side that faces the Earth (toward -x), craters
  function moonBall(S) {
    const TH = S.THREE, { noise3, fbm3 } = S.noise, cr = L.seq(210, (i) => { const z = 1 - 2 * ((i * 0.8191725 + 0.13) % 1), a = TAU * ((i * 0.5497005 + 0.31) % 1), r = Math.sqrt(1 - z * z); return [r * Math.cos(a), r * Math.sin(a), z, 0.02 + 0.13 * ((i * 0.6710436) % 1) ** 5]; });
    const map = S.canvasTexture(768, 384, (u, w, x, y, z) => { const mare = clamp((fbm3(x * 2.1 + 5, y * 2.1, z * 2.1 + 1, 4) - 0.5) * 6 + 1.6 * -x - 0.9, 0, 1); let k = 0.74 - 0.27 * mare + 0.24 * (fbm3(x * 14, y * 14, z * 14, 4) - 0.5) + 0.06 * (noise3(x * 90, y * 90, z * 90) - 0.5); for (const c of cr) { const d = x * c[0] + y * c[1] + z * c[2]; if (d < 0.985) continue; const q = Math.acos(Math.min(1, d)) / c[3]; if (q < 1.5) k += q < 0.82 ? -0.09 * (1 - 0.4 * q) : 0.17 * Math.exp(-(((q - 1) / 0.16) ** 2)); } return [238 * k, 233 * k, 226 * k]; });
    const g = new TH.Group(); put(S, g, new TH.SphereGeometry(1, 80, 48), S.mat('#ffffff', { map, rough: 0.95, coat: 0 }), null, [PI / 2, 0, 0]); S.dark2(g, 1.006, 0.025, 0.97); return g;
  }
  const sunBall = (S, p, r) => { const m = S.sphere(p, r, { c: '#ffe2a0', limb: 0.45, gain: 1.35, map: S.starMap(), bloom: 0.8 }); m.geometry = new S.THREE.SphereGeometry(1, 64, 40); const h = S.corona(p, r, '#ffc35a', { size: 1.75, strength: 0.5, falloff: 3 }); return { m, h, at(q) { m.at(q); h.at(q); } }; };
  const ringPts = (r, n = 160) => L.seq(n + 1, (i) => [r * Math.cos((i / n) * TAU), r * Math.sin((i / n) * TAU), 0]);

  /* ================= 1. the seasons (3D) ================= */
  const RO = 2.4, RG = 0.66, RD = 1.32, MEL = 145;
  // the scene's x axis is the direction in which the Earth's axis leans; the Sun is seen from the Earth in the direction (sin lam, -cos lam)
  const sunFrom = (lam) => [Math.sin(lam), -Math.cos(lam), 0];
  D['ec-seasons'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; frame(ctx); const phi = rad(clamp(v.lat, -90, 90)), eps = rad(clamp(v.eps, 0, 45)), phone = (ctx.host.clientWidth || 900) < 560; if (st.dSet !== v.d) { st.day = v.d; st.dSet = v.d; }
      (st.capA = () => { const flat = st.flat || isFlat(); L.setText(st.cap1, flat ? T(tx`The sky over the chosen town, flattened: the center is overhead and the edge is the horizon. Gold: the path of the Sun on this day. Blue: the June solstice. Orange: the December solstice.`, tx`選んだ町の空を平らに描いた図です。中心が真上、縁が地平線です。金色はこの日の太陽の通り道、青は 6 月の至、オレンジは 12 月の至の通り道です。`)
        : T(tx`Left: the Earth on its yearly path, at noon in the chosen town (gold dot). The small sticks show the axis on the first of each month: it never turns. Right: the sky over that town, with the path of the Sun today (gold), at the June solstice (blue) and at the December solstice (orange). Drag the Earth along its path, or the gold dot to another latitude. Sizes and distances are not to scale.`, tx`左は 1 年の道を回る地球で、選んだ町（金色の点）が正午のときの姿です。小さな棒は毎月 1 日の地軸を表し、向きはいつも同じです。右はその町の空で、今日の太陽の通り道（金色）と、6 月の至（青）、12 月の至（オレンジ）の通り道です。地球を道に沿って、また金色の点を別の緯度へドラッグできます。大きさと距離は縮尺どおりではありません。`)); })();
      L.setText(st.cap2, T('Hours of daylight through the year at this latitude, before refraction. Drag the point.', 'この緯度での 1 年の昼の長さです（大気による屈折を除く）。点をドラッグできます。'));
      L.setText(st.cap3, T(tx`Sunlight that reaches one level square meter above the air, averaged over the whole day. Dashed: the equator.`, tx`大気の上で水平な 1 平方メートルが受ける日光を、1 日を通して平均したものです。破線は赤道です。`));
      const del = (d) => decl(eps, rad(dayLong(d))), tick0 = [1, 91, 182, 274], ticksX = tick0.map((d) => [d, T(['Jan', 'Apr', 'Jul', 'Oct'][tick0.indexOf(d)], ['1月', '4月', '7月', '10月'][tick0.indexOf(d)])]);
      st.setDay = (x) => { st.day = clamp(x, 1, 365); st.dSet = Math.round(st.day); ctx.set('d', st.dSet, true); st.tick(); };
      { st.g2.replaceChildren(); const f = (st.f2 = L.fig(st.g2, { x: [1, 365], y: [0, 24.6], aspect: 0.72, maxH: 320, ticksX, ticksY: [0, 6, 12, 18, 24].map((h) => [h, String(h)]), ylabel: T('hours', '時間') })); f.hline(12, { c: 'muted', w: 1, dash: '3 4' }); f.line(L.sample(1, 365, 182, (d) => dayLen(phi, del(d))), { c: 'c1', w: 2.6 }); f.handle(st.day, dayLen(phi, del(st.day)), { c: 'hl', axis: 'x', bounds: [1, 365, 0, 24], label: T('date', '日付'), onDrag: (x) => { st.anim?.pause(); st.setDay(x); } }); st.ui = f.layers.ui.lastElementChild; }
      { st.g3.replaceChildren(); const f = (st.f3 = L.fig(st.g3, { x: [1, 365], y: [0, Math.max(560, 1.05 * Math.max(...L.seq(74, (i) => daily(phi, del(1 + 5 * i)))))], aspect: 0.72, maxH: 320, ticksX, ylabel: tx`\(\mathrm{W/m^2}\)` })); f.line(L.sample(1, 365, 182, (d) => daily(0, del(d))), { c: 'muted', w: 1.6, dash: '5 4' }); f.line(L.sample(1, 365, 182, (d) => daily(phi, del(d))), { c: 'c2', w: 2.6 }); }
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'hl', label: T('this day', 'この日') }, { c: 'c1', label: T('June solstice; daylight', '6 月の至、昼の長さ') }, { c: 'c2', label: T('December solstice; sunlight', '12 月の至、日光の強さ') }]);
      st.info = () => { const e = del(st.day), a = noonAlt(phi, e), h = dayLen(phi, e); ctx.readout([
        { k: T('date', '日付'), v: dayName(st.day) }, { k: T('daylight', '昼の長さ'), v: T(`\\(${nt(h)}\\) h`, `\\(${nt(h)}\\) 時間`), tone: 'key' },
        { k: T('height of the Sun at noon', '正午の太陽の高さ'), v: `\\(${nt(deg(a), 1)}^\\circ\\)`, tone: 'good' },
        { k: T(tx`declination of the Sun \(\delta\)`, tx`太陽の赤緯 \(\delta\)`), v: `\\(${nt(deg(e))}^\\circ\\)` },
        { k: T('mean sunlight over the day', '1 日の平均の日光'), v: `\\(${nt(daily(phi, e), 0)}\\ \\mathrm{W/m^2}\\)` },
      ], deg(eps) < 1 ? T('With no tilt there are no seasons: every day everywhere has 12 hours of light.', '傾きがなければ季節はありません。どこでも毎日、昼は 12 時間です。') : h >= 23.99 ? T('The Sun does not set today: this latitude stays inside the lit half for the whole turn.', '今日は太陽が沈みません。この緯度は 1 回転の間、ずっと光の当たる側にあります。') : h <= 0.01 ? T('The Sun does not rise today.', '今日は太陽が昇りません。') : Math.abs(phi) < rad(3) ? T('At the equator every day is 12 hours long, whatever the date.', '赤道では、いつでも昼は 12 時間です。') : (phi * e > 0) ? T('This half of the Earth leans toward the Sun: long days, a high Sun, summer.', '地球のこちら側は太陽の方へ傾いています。昼が長く、太陽が高い、夏の側です。') : T('This half of the Earth leans away from the Sun: short days, a low Sun, winter.', '地球のこちら側は太陽と反対へ傾いています。昼が短く、太陽が低い、冬の側です。')); };
      st.tick = () => { const e = del(st.day), f = st.f2, X = f.X(st.day), Y = f.Y(dayLen(phi, e)); st.ui?.querySelectorAll('circle').forEach((c) => { c.setAttribute('cx', X); c.setAttribute('cy', Y); }); st.f3.clear('over'); st.f3.dot(st.day, daily(phi, e), { c: 'hl', r: 6 }); st.info(); st.pose?.(); };
      if (!st.anim) st.anim = L.animator(st.bar, (dt) => { if (dt) st.setDay(st.day + 18 * dt > 365 ? 1 : st.day + 18 * dt); }, { autoplay: false, playLabel: T('Play a year', '1 年を再生') });
      st.pp = { phi, eps };
      const DC = phone ? [0, 0, -4.1] : [4.75, 0, -0.35], paths = () => [[rad(90), 'c1'], [rad(270), 'c2']];
      const flatDraw = () => { st.v3.replaceChildren(); const f = L.fig(st.v3, { x: [-1.25, 1.25], y: [-1.16, 1.16], equal: true, axes: false, grid: false, maxH: 400 }), pr = ([x, y, z]) => { const r = Math.acos(clamp(z, -1, 1)) / (PI / 2), q = Math.hypot(x, y) || 1; return z < -0.02 ? null : [(-x / q) * r, (y / q) * r]; }; for (const r of [1, 2 / 3, 1 / 3]) f.circle(0, 0, r, { c: 'grid', w: 1.4 }); [['N', '北', 0, 1.06], ['E', '東', -1.08, 0], ['S', '南', 0, -1.12], ['W', '西', 1.08, 0]].forEach(([a, b, x, y]) => f.text(x, y, T(a, b), { small: true, layer: 'main', dy: 4 })); for (const [lam, c] of paths()) f.line(L.seq(121, (i) => pr(skyDir(phi, decl(eps, lam), -PI + (i / 120) * TAU)) || [NaN, NaN]), { c, w: 1.8 }); st.pose = () => { f.clear('over'); const e = del(st.day), n = pr(skyDir(phi, e, 0)); f.line(L.seq(121, (i) => pr(skyDir(phi, e, -PI + (i / 120) * TAU)) || [NaN, NaN]), { c: 'hl', w: 3.4, layer: 'over' }); if (n) f.dot(n[0], n[1], { c: 'hl', r: 9 }); }; };
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 1.42 : 0.52, maxH: phone ? 620 : 520, camera: phone ? [0, -14.6, 6.6] : [1.55, -9.4, 5.1], target: phone ? [0, 0, -1.55] : [1.72, 0, -0.12], fov: phone ? 32 : 33, shadows: false, exposure: 1.1,
        label: T('3D model of the Earth going round the Sun with its axis always pointing the same way, and the sky over a town with the path of the Sun. Drag to rotate; drag the Earth or the gold dot.', '地軸をいつも同じ方向に向けて太陽を回る地球と、町の空と太陽の通り道の 3D 図。ドラッグで回転、地球または金色の点もドラッグできます。'),
        init(S) {
          st.flat = false; const TH = S.THREE; night(S); st.tn = sunBall(S, [0, 0, 0], 0.34);
          S.polyline(ringPts(RO), { c: G.gray, opacity: 0.75, w: 1.6 }); st.sticks = S.lines([], { c: G.pale, opacity: 0.6, w: 1.6 });
          st.e = S.rim(S.earth([RO, 0, 0], RG, { tilt: EPS, lon: 0 })); st.axis = S.tube([[0, 0, 0], [0, 0, 1]], { c: G.pale, r: 0.014, glow: 0.5 }); st.day2 = S.polyline([[0, 0, 0], [0, 0, 1]], { c: G.gold, opacity: 1, w: 3.2 }); st.ngt = S.polyline([[0, 0, 0], [0, 0, 1]], { c: G.blue, opacity: 0.9, w: 2.2 });
          // the sky over the town: a disc of ground, a dome, and three paths of the Sun
          const g = (st.sky = new TH.Group()); g.position.set(...DC); S.add(g); const fb = S.noise.fbm3, tex = S.canvasTexture(256, 256, (u, w) => { const k = 0.8 + 0.4 * (fb(u * 26, w * 26, 1, 4) - 0.5); return [98 * k, 132 * k, 74 * k]; });
          put(S, g, new TH.CylinderGeometry(RD, RD * 0.96, 0.1, 96).rotateX(PI / 2), glow(S, '#4e4538'), [0, 0, -0.056]); put(S, g, new TH.CircleGeometry(RD, 96), new TH.MeshBasicMaterial({ map: tex }));
          const dome = put(S, g, new TH.SphereGeometry(RD, 64, 24, 0, TAU, 0, PI / 2).rotateX(PI / 2), glow(S, '#6aa6f0', 0.3, TH.BackSide)); dome.renderOrder = 1;
          for (const a of [30, 60]) g.add(S.polyline(ringPts(RD * cd(a), 96).map((p) => [p[0], p[1], RD * sd(a)]), { c: '#a9c6f2', opacity: 0.35, w: 1.1, add: false })); g.add(S.polyline(ringPts(RD, 128), { c: '#cfe0fa', opacity: 0.8, w: 1.6, add: false }));
          { const w1 = glow(S, '#e9dfcb'), w2 = glow(S, '#c9bda6'), rf = glow(S, '#a8523d'), rf2 = glow(S, '#8a4131'), h = new TH.Group(); put(S, h, new TH.BoxGeometry(0.2, 0.15, 0.1), [w2, w2, w1, w1, w1, w1], [0, 0, 0.05]); const q = new TH.ExtrudeGeometry(new TH.Shape([[-0.1, 0], [0.1, 0], [0, 0.085]].map((p) => new TH.Vector2(...p))), { depth: 0.23, bevelEnabled: false }).rotateX(PI / 2).rotateZ(PI / 2); put(S, h, q, [rf2, rf], [-0.115, 0, 0.1]); put(S, h, new TH.BoxGeometry(0.04, 0.004, 0.06), glow(S, '#5a4632'), [0.04, -0.077, 0.03]); g.add(h); for (const [x, y, k] of [[-0.25, 0.12, 1], [0.24, 0.16, 0.8], [0.3, -0.1, 0.6]]) { put(S, g, new TH.CylinderGeometry(0.008, 0.012, 0.08 * k, 8).rotateX(PI / 2), glow(S, '#5a4632'), [x, y, 0.04 * k]); put(S, g, new TH.SphereGeometry(0.055 * k, 16, 12), glow(S, '#4b7a3a'), [x, y, 0.12 * k]); } }
          const pl = (c, w) => S.polyline([[0, 0, 0], [0, 0, 1]], { c, opacity: 0.95, w, add: false }); st.pj = pl(G.blue, 2.4); st.pd = pl(G.orange, 2.4); st.pt = S.tube([[0, 0, 0], [0, 0, 1]], { c: G.gold, r: 0.022, glow: 0.9, add: false }); g.add(st.pj, st.pd, st.pt); st.noon = put(S, g, new TH.SphereGeometry(0.1, 32, 20), glow(S, '#ffe08a'));
          for (const [a, b, x, y] of [['N', '北', 0, 1], ['E', '東', 1, 0], ['S', '南', 0, -1], ['W', '西', -1, 0]]) S.label(T(a, b), add(DC, [x * RD * 1.13, y * RD * 1.13, 0]), { small: true, align: 'middle' });
          S.label(T('Sun', '太陽'), [0, 0, 0.5], { small: true, align: 'middle' }); st.ld = S.label('', [0, 0, 0], { c: G.gold }); st.lt = S.label(T('the sky over the town', '町の空'), add(DC, [0, 0, RD * 1.12]), { small: true, align: 'middle' });
          const rel = (q) => { const a = Math.atan2(q.y, q.x), l = mod(deg(a) - 90 + 180 + 180, 360); return l; }; void rel;
          st.kE = S.handle([RO, 0, 0], { c: G.gold, r: 0.075, plane: [[0, 0, 1], [0, 0, 0]], onDrag: (q) => { // position -> longitude of the Sun -> nearest date
            const lam = mod(deg(Math.atan2(-q.x, q.y)), 360); let best = 1, bd = 999; for (let d = 1; d <= 365; d++) { const e = Math.abs(mod(dayLong(d) - lam + 180, 360) - 180); if (e < bd) { bd = e; best = d; } } st.anim?.pause(); st.setDay(best); return st.knobAt(); } });
          st.kT = S.handle([0, 0, 0], { c: G.gold, r: 0.055, sphere: [[0, 0, 0], RG], onDrag: (q) => { const c = st.center, a = [Math.sin(st.pp.eps), 0, Math.cos(st.pp.eps)], p = unit([q.x - c[0], q.y - c[1], q.z - c[2]]); ctx.set('lat', Math.round(2 * deg(Math.asin(clamp(dot(p, a), -1, 1)))) / 2); return st.town; } });
        },
        update(S) {
          const c = st.pp, sE = Math.sin(c.eps), cE = Math.cos(c.eps), ax = [sE, 0, cE], eq = (la, az) => { const x = Math.cos(la) * Math.cos(az), y = Math.cos(la) * Math.sin(az), z = Math.sin(la); return [x * cE + z * sE, y, -x * sE + z * cE]; };
          let acc = 0; st.sticks.update(DM.map((n) => { const s = sunFrom(rad(dayLong(acc + 1))); acc += n; const p = mul(s, -RO); return [add(p, mul(ax, -0.2)), add(p, mul(ax, 0.2))]; }));
          st.e.children[0].rotation.y = c.eps; const sky = (dl) => { const out = []; for (let i = 0; i <= 160; i++) { const d = skyDir(c.phi, dl, -PI + (i / 160) * TAU); if (d[2] >= -0.004) out.push(mul(d, RD)); else if (out.length > 1 && i > 80) break; else out.length = 0; } return out; };
          const long = (p) => { if (p.length > 1) return p; return [[0, 0, -9], [0, 0, -9.01]]; }; st.pj.update(long(sky(decl(c.eps, rad(90))))); st.pd.update(long(sky(decl(c.eps, rad(270)))));
          st.knobAt = () => { const q = sunFrom(rad(dayLong(st.day))); return mul(q, -(RO + RG + 0.3)); };
          st.pose = () => {
            const lam = rad(dayLong(st.day)), s = sunFrom(lam), p = mul(s, -RO), dl = decl(c.eps, lam); st.center = p; S.sun(s); st.e.at(p); const se = [s[0] * cE, s[1], s[0] * sE], az = Math.atan2(se[1], se[0]); st.e.children[0].children[0].rotation.y = az - rad(MEL); st.e.clouds.rotation.y = 0.4;
            st.axis.update([add(p, mul(ax, -RG * 1.42)), add(p, mul(ax, RG * 1.42))]); const H = Math.abs(c.phi) > PI / 2 - 1e-9 ? (c.phi * dl > 0 ? PI : 0) : halfDay(c.phi, dl), arc = (a, b) => L.seq(81, (i) => add(p, mul(eq(c.phi, az + a + ((b - a) * i) / 80), RG * 1.022))); st.day2.visible = H > 0.001; if (H > 0.001) st.day2.update(arc(-H, H)); st.ngt.visible = H < PI - 0.001; if (H < PI - 0.001) st.ngt.update(arc(H, TAU - H));
            st.town = add(p, mul(eq(c.phi, az), RG * 1.03)); st.kT.userData.handle.sphere = [p, RG]; st.kT.at(st.town); st.kE.at(st.knobAt()); st.ld.set(add(p, [0.1, 0, RG * 1.5]), dayName(st.day));
            const t = sky(dl); st.pt.visible = t.length > 2; if (t.length > 2) st.pt.update(t); const n = skyDir(c.phi, dl, 0); st.noon.visible = n[2] > 0; st.noon.position.set(...mul(n, RD)); S.invalidate(); };
          st.tick();
        },
        fallback() { st.flat = true; st.capA(); flatDraw(); st.tick(); },
      });
      if (!st.pose) { st.f3.dot(st.day, daily(phi, del(st.day)), { c: 'hl', r: 6 }); st.info(); }
    },
  };

  /* ================= 2. phases (3D) ================= */
  const RP = 3.1, EP = 0.72, MP = EP * 0.2725;
  const phaseName = (p) => { p = mod(p, 360); const w = 6.5; if (p < w || p > 360 - w) return T('new Moon', '新月'); if (Math.abs(p - 90) < w) return T('first quarter', '上弦の月'); if (Math.abs(p - 180) < w) return T('full Moon', '満月'); if (Math.abs(p - 270) < w) return T('last quarter', '下弦の月'); return p < 90 ? T('waxing crescent', '満ちていく細い月') : p < 180 ? T('waxing, more than half', '満ちていくふくらんだ月') : p < 270 ? T('waning, more than half', '欠けていくふくらんだ月') : T('waning crescent', '欠けていく細い月'); };
  D['ec-phases'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; frame(ctx); const view = Math.round(v.view), phone = (ctx.host.clientWidth || 900) < 560; if (st.dSet !== v.day) { st.day = v.day; st.dSet = v.day; }
      (st.capA = () => { const flat = st.flat || isFlat(); L.setText(st.cap1, flat ? T('Seen from above the north pole. Sunlight comes along the gold arrow, and one half of the Moon is always lit. The dashed line points to a fixed star, where the first new Moon stood.', '北極の上から見た図です。日光は金色の矢印の向きに届き、月はいつも半分が照らされています。破線は、最初の新月があった方向の恒星を指します。')
        : [T('The Moon goes round the Earth, and the Sun always lights one half of it. The dashed line points to a fixed star. The gold line points to the Sun, which moves on by about one degree a day because the Earth travels. Drag the Moon. Its size is right against the Earth, but its distance is shortened 14 times.', '月は地球を回り、太陽はいつもその半分を照らします。破線はある恒星の方向です。金色の線は太陽の方向で、地球が動くので 1 日に約 1 度ずつ進みます。月をドラッグできます。月と地球の大きさの比は正しく、距離は 14 分の 1 に縮めています。'),
          T('The view from the Earth. Only the part of the lit half that faces you is visible. North is up; from Australia or Argentina the picture is turned upside down.', '地球からの眺めです。照らされた半分のうち、こちらを向いた部分だけが見えます。上が北です。オーストラリアやアルゼンチンからは上下が逆さまに見えます。'),
          T('The view from the Moon. The Earth shows phases too, always the opposite ones: a full Earth at new Moon.', '月からの眺めです。地球にも満ち欠けがあり、いつも月と反対です。新月のときには満地球になります。')][view]); })();
      L.setText(st.cap2, T('The Moon as it looks from the northern half of the Earth.', '北半球から見た月の姿です。'));
      L.setText(st.cap3, T('Lit share of the disc from day to day. After 27.32 days the Moon is back at the same star, but the next new Moon comes only after 29.53 days. Drag the point.', '月の円盤の照らされた割合です。27.32 日で月は同じ恒星の方向に戻りますが、次の新月は 29.53 日たってからです。点をドラッグできます。'));
      st.setDay = (x) => { st.day = clamp(x, 0, 59); st.dSet = Math.round(st.day * 10) / 10; ctx.set('day', st.dSet, true); st.tick(); };
      { st.g2.replaceChildren(); st.f2 = L.fig(st.g2, { x: [-1.25, 1.25], y: [-1.12, 1.12], equal: true, axes: false, grid: false, maxH: 300 }); }
      { st.g3.replaceChildren(); const f = (st.f3 = L.fig(st.g3, { x: [0, 59], y: [0, 1.14], aspect: 0.74, maxH: 310, xlabel: T('days since the first new Moon', '最初の新月からの日数'), ylabel: T('lit share', '照らされた割合'), ticksY: [[0, '0'], [0.5, '0.5'], [1, '1']] })); f.vline(SID, { c: 'muted', w: 1.4, dash: '5 4' }); f.vline(SYN, { c: 'c2', w: 1.8, dash: false }); f.text(SID, 1.06, '27.32', { small: true, anchor: 'end', dx: -5, layer: 'main' }); f.text(SYN, 1.06, '29.53', { small: true, anchor: 'start', dx: 5, layer: 'main', c: 'c2' }); f.line(L.sample(0, 59, 240, (t) => lit(elong(t))), { c: 'c1', w: 2.6 }); f.handle(st.day, lit(elong(st.day)), { c: 'hl', axis: 'x', bounds: [0, 59, 0, 1], label: T('day', '日'), onDrag: (x) => { st.anim?.pause(); st.setDay(x); } }); st.ui = f.layers.ui.lastElementChild; }
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('lit share', '照らされた割合') }, { c: 'muted', label: T('back at the same star', '同じ恒星に戻る'), dash: true }, { c: 'c2', label: T('next new Moon', '次の新月') }]);
      st.info = () => { const p = elong(st.day), q = mod(p, 360), hr = mod(6 + q / 15, 24); ctx.readout([
        { k: T('phase', '月の形'), v: phaseName(p), tone: 'key' }, { k: T('lit share', '照らされた割合'), v: `\\(${nt(100 * lit(p), 1)}\\%\\)`, tone: 'good' },
        { k: T(tx`angle from the Sun \(\psi\)`, tx`太陽からの角度 \(\psi\)`), v: `\\(${nt(q, 1)}^\\circ\\)` }, { k: T('turned against the stars', '恒星に対して回った角度'), v: `\\(${nt((360 * st.day) / SID, 1)}^\\circ\\)` },
        { k: T('rises at about', '月の出（およその時刻）'), v: T(`${Math.floor(hr)}:${String(Math.floor((hr % 1) * 60)).padStart(2, '0')} sun time`, `太陽時で ${Math.floor(hr)}:${String(Math.floor((hr % 1) * 60)).padStart(2, '0')}`) },
      ], st.day > SID - 0.4 && st.day < SYN - 0.3 ? T('The Moon has finished its turn against the stars, but the Sun has moved on by 27 degrees. The Moon needs two more days to catch up.', '月は恒星に対して 1 周しましたが、その間に太陽が 27 度進んでいます。追いつくのにあと 2 日かかります。') : T('The phase says nothing about the shadow of the Earth. It only shows how much of the lit half you can see.', '満ち欠けは地球の影とは関係ありません。照らされた半分のうち、どれだけが見えるかを表しているだけです。')); };
      const face = () => { const f = st.f2, p = rad(mod(elong(st.day), 360)), s = Math.sin(p), c = -Math.cos(p), n = st.noise || (st.noise = (x, y, z) => { let a = 0, m = 0.5, q = 2.1; for (let i = 0; i < 4; i++) { a += m * Math.sin(q * x + 1.7 * i + 1.3 * Math.sin(q * y + i)) * Math.cos(q * z * 0.9 - 2.1 * i + q * y * 0.6); m *= 0.55; q *= 1.9; } return a; }), pl = L.colours().plate; f.raster((x, y) => { const r = x * x + y * y; if (r > 1.02) { const dx = Math.max(0, Math.abs(x) - 1.17), dy = Math.max(0, Math.abs(y) - 1.06); return dx || dy ? pl : [7, 9, 16]; } const z = Math.sqrt(Math.max(0, 1 - r)), l = Math.max(0, x * s + z * c), mare = clamp(1.7 * n(x + 0.4, y, z) + 0.45 - 0.5 * r, 0, 1), k = (0.93 - 0.36 * mare + 0.08 * n(5 * x, 5 * y, 5 * z)) * Math.min(1, 1.5 * Math.sqrt(l)), e = 14 * (0.9 - 0.4 * mare); return [e + 236 * k, e + 231 * k, e * 1.15 + 222 * k]; }, { res: 2 }); };
      st.tick = () => { const f = st.f3, X = f.X(st.day), Y = f.Y(lit(elong(st.day))); st.ui?.querySelectorAll('circle').forEach((c) => { c.setAttribute('cx', X); c.setAttribute('cy', Y); }); face(); st.info(); st.pose?.(); };
      if (!st.anim) st.anim = L.animator(st.bar, (dt) => { if (dt) st.setDay(st.day + 3 * dt > 59 ? 0 : st.day + 3 * dt); }, { autoplay: false, playLabel: T('Play two months', '2 か月を再生') });
      const ang = () => ({ m: (TAU * st.day) / SID, s: (TAU * st.day) / YEAR });
      const flatDraw = () => { st.v3.replaceChildren(); const f = L.fig(st.v3, { x: [-5.4, 5.4], y: [-3.7, 3.7], equal: true, axes: false, grid: false, maxH: 400 }); f.circle(0, 0, RP, { c: 'muted', w: 1.3 }); f.seg([0, 0], [4.9, 0], { c: 'muted', w: 1.4, dash: '6 5' }); f.text(4.9, 0, T('a star', '恒星'), { small: true, anchor: 'end', dy: 16, layer: 'main' }); const half = (x, y, r, a) => { f.circle(x, y, r, { c: 'ink', fill: 'ink', fo: 0.75, w: 1.2, layer: 'over' }); f.poly(L.seq(41, (i) => [x + r * Math.cos(a - PI / 2 + (PI * i) / 40), y + r * Math.sin(a - PI / 2 + (PI * i) / 40)]), { c: 'hl', fo: 0.95, w: 0.6, layer: 'over' }); }; st.pose = () => { const a = ang(); f.clear('over'); const u = [Math.cos(a.s), Math.sin(a.s)]; f.arrow([5 * u[0], 5 * u[1]], [3.7 * u[0], 3.7 * u[1]], { c: 'hl', w: 3, layer: 'over' }); f.text(4.4 * u[0], 4.4 * u[1], T('sunlight', '日光'), { small: true, dy: -10 }); half(0, 0, EP, a.s); half(RP * Math.cos(a.m), RP * Math.sin(a.m), 0.34, a.s); }; };
      L.view3d(ctx, v, {
        host: st.v3, minDistance: 0.6, maxDistance: 40, aspect: phone ? 0.96 : 0.54, maxH: 500, camera: phone ? [0.3, -9.6, 8.2] : [0.6, -7.1, 5.4], target: [0.25, 0, -0.1], fov: 34, shadows: false, exposure: 1.1,
        label: T('3D view of the Moon going round the Earth, half lit by the Sun. Drag to rotate; drag the Moon along its path.', '太陽に半分を照らされながら地球を回る月の 3D 図。ドラッグで回転、月を軌道に沿ってドラッグできます。'),
        init(S) {
          st.flat = false; night(S); st.home = phone ? [[0.3, -9.6, 8.2], [0.25, 0, -0.1]] : [[0.6, -7.1, 5.4], [0.25, 0, -0.1]]; st.e = S.rim(S.earth([0, 0, 0], EP, { tilt: 0, lon: 0.6 })); st.e.rotation.y = 0; st.mo = moonBall(S); st.mo.scale.setScalar(MP); S.add(st.mo);
          st.orb = S.polyline(ringPts(RP), { c: G.gray, opacity: 0.8, w: 1.6 }); st.star = S.lines(L.seq(22, (i) => [[0.9 + i * 0.2, 0, 0], [1 + i * 0.2, 0, 0]]), { c: G.pale, opacity: 0.8, w: 1.6 }); st.sl = S.polyline([[0, 0, 0], [1, 0, 0]], { c: G.gold, opacity: 0.95, w: 2.4 }); st.arc = S.polyline([[0, 0, 0], [1, 0, 0]], { c: G.orange, opacity: 1, w: 3 });
          st.rays = L.seq(5, () => S.arrow([0, 0, 0], [0.1, 0, 0], { c: G.gold, r: 0.022, glow: 0.7, noShadow: true })); st.ls = S.label(T('to a star', '恒星の方向'), [5.1, 0, -0.25], { small: true, align: 'middle' }); st.lg = S.label(T('sunlight', '日光'), [5, 0, 0.3], { small: true, c: G.gold, align: 'middle' });
          st.kM = S.handle([RP, 0, 0], { c: G.gold, r: 0.09, plane: [[0, 0, 1], [0, 0, 0]], onDrag: (q) => { const now = ang().m, a = Math.atan2(q.y, q.x), da = mod(a - now + PI, TAU) - PI; st.anim?.pause(); st.setDay(st.day + (da / TAU) * SID); return st.kAt(); } }); st.kAt = () => { const a = ang().m; return [(RP + 0.42) * Math.cos(a), (RP + 0.42) * Math.sin(a), 0]; };
        },
        update(S) {
          const space = view === 0; for (const o of [st.orb, st.star, st.sl, st.arc, ...st.rays]) o.visible = space; st.ls.show(space); st.lg.show(space); st.kM.enable(space); if (st.was !== view) { st.was = view; if (space) S.look(...st.home); }
          st.pose = () => { const a = ang(), u = [Math.cos(a.s), Math.sin(a.s), 0], w = [-u[1], u[0], 0], m = [RP * Math.cos(a.m), RP * Math.sin(a.m), 0]; S.sun(u); st.mo.position.set(...m); st.mo.rotation.z = a.m; st.e.children[0].children[0].rotation.y = 0.6 + a.s + 0.35 * st.day;
            if (space) { st.sl.update([mul(u, EP * 1.15), mul(u, 5.2)]); const n = Math.max(2, Math.ceil(deg(a.s) / 2)); st.arc.update(L.seq(n + 1, (i) => [2.1 * Math.cos((a.s * i) / n), 2.1 * Math.sin((a.s * i) / n), 0])); st.arc.visible = a.s > 0.01; st.rays.forEach((r, i) => r.set(add(mul(u, 5.5), mul(w, (i - 2) * 0.62)), mul(u, -0.8))); st.lg.set(add(mul(u, 5.1), mul(w, 1.7))); st.ls.set([4.7, phone ? -0.7 : -0.5, 0]); st.kM.at(st.kAt()); }
            else if (view === 1) S.look(mul(m, 1.95 / RP), m); else S.look(mul(m, (RP - 0.05) / RP), [0, 0, 0]); S.invalidate(); };
          st.mo.visible = view !== 2; st.e.visible = view !== 1; st.tick();
        },
        fallback() { st.flat = true; st.capA(); flatDraw(); st.tick(); },
      });
      if (!st.pose) { face(); st.info(); }
    },
  };

  /* ================= 3. eclipses (3D) ================= */
  const KN = { none: ['no eclipse', '食なし'], partial: ['partial', '部分食'], total: ['total', '皆既食'], annular: ['ring', '金環食'], hybrid: ['total and ring', '金環皆既食'] };
  const DM0 = 2.95, RB = 0.5, SQ = ((384.4 / RE) * RB) / DM0;           // the month view: how many times distances along the plane are shortened
  const R1 = 1.55, MX = 3.5, TS = 48;                                     // the close view; the true-scale view: thousands of km per unit
  D['ec-eclipse'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; frame(ctx); const n = Math.round(clamp(v.n, 0, NN - 1)), d = clamp(v.dist, 356, 407), inc = clamp(v.inc, 0, 10), view = Math.round(v.view), phone = (ctx.host.clientWidth || 900) < 560, s = shadow(K0 + n, { inc, dist: d }), q = date(s.J), real = Math.abs(inc - 5.15) < 0.01;
      st.hr ??= 0; if (st.nWas !== n) { st.nWas = n; st.hr = 0; st.m = n; }
      const a = Math.abs(s.g), near = d - RE * Math.sqrt(Math.max(0, 1 - Math.min(1, s.g * s.g))), hitA = a < 0.9972, hitP = a < penAt(near, d) / RE + 1, ru = umbraAt(near, d), what = !hitP ? 'none' : !hitA ? 'partial' : ru > 0 ? 'total' : 'annular', truth = kind(s.gamma, s.u);
      (st.capA = () => { const flat = st.flat || isFlat(); L.setText(st.cap1, flat ? T('Seen from the Sun: the disc of the Earth and the shadow of the Moon crossing it. Gray: the half-shadow. Dark: where the axis of the shadow points.', '太陽から見た図です。地球の円盤の上を月の影が横切ります。灰色は半影、濃い点は影の軸が向かう場所です。')
        : [T('One month. The path of the Moon is tilted, so most new Moons pass above or below the line from the Sun to the Earth. Heights, bodies and shadows share one scale; distances along the plane are shortened 10 times, which makes the tilt look larger. Drag the gold knob to change the tilt.', '1 か月のようすです。月の道は傾いているので、ほとんどの新月は太陽と地球を結ぶ線の上か下を通ります。高さ、天体の大きさ、影は同じ縮尺で、面に沿った距離だけを 10 分の 1 に縮めています。そのため傾きが大きく見えます。金色のつまみで傾きを変えられます。'),
          T('The shadow on the Earth at this new Moon. The wide gray patch is the half-shadow, where part of the Sun is covered. The black spot, drawn a little larger than life, is where all of it is covered, or all but a ring; the orange cone is the full shadow on its way there. Drag the gold knob through the hours. The distance to the Moon is shortened.', 'この新月のときの地球上の影です。広い灰色の部分は半影で、太陽の一部が隠れます。黒い点は太陽がすべて、または輪を残して隠れる場所で、実際より少し大きく描いています。オレンジの円錐は、そこへ向かう本影です。金色のつまみで時刻を動かせます。月までの距離は縮めています。'),
          T('Everything to one scale: the Earth, the Moon and the distance between them. The full shadow is a needle that only just reaches the Earth. At this scale the Sun is about 300 pictures away to the right. Drag the gold knob to change the distance.', 'すべてを同じ縮尺で描いた図です。地球と月、その間の距離です。本影は、地球にかろうじて届く針のように細い影です。この縮尺では、太陽はこの図の約 300 枚分も右に離れています。金色のつまみで距離を変えられます。')][view]); })();
      L.setText(st.cap2, T('Every new Moon from 2026 to 2030: how far the shadow passes from the center of the Earth, in Earth radii. Inside the band it touches the Earth. Drag the point.', '2026 年から 2030 年までのすべての新月について、影が地球の中心からどれだけ離れて通るかを、地球の半径を単位に示しています。帯の中では影が地球に触れます。点をドラッグできます。'));
      L.setText(st.cap3, T('Apparent width of the Moon seen from right below it, against its distance. Above the line it covers the whole Sun; below it a ring is left.', '月の真下から見た月の見かけの大きさと、月までの距離です。線より上なら太陽をすべて隠し、下なら輪が残ります。'));
      const all = L.seq(NN, (i) => { const w = newMoon(K0 + i), g = (w.gamma * Math.tan(rad(inc))) / Math.tan(rad(5.145)); return { i, g, y: 2000 + (w.J - 2451544.5) / 365.25, c: Math.abs(g) < 0.9972 ? 'c2' : Math.abs(g) < LIM + w.u ? 'c1' : 'muted', w }; }), cnt = all.filter((p) => p.c !== 'muted').length;
      { st.g2.replaceChildren(); const top = Math.max(2.2, 5.6 * Math.max(0.25, Math.tan(rad(inc)) / Math.tan(rad(5.145)))), f = L.fig(st.g2, { x: [2026, 2031.02], y: [-top, top], aspect: 0.74, maxH: 330, ylabel: T('miss (Earth radii)', '外れ（地球半径）'), ticksX: [2026, 2027, 2028, 2029, 2030].map((y) => [y, String(y)]) }); f.rect(2026, -LIM, 5.02, 2 * LIM, { c: 'c1', fo: 0.1, nostroke: true, layer: 'under' }); f.rect(2026, -1, 5.02, 2, { c: 'c2', fo: 0.12, nostroke: true, layer: 'under' }); f.line(all.map((p) => [p.y, p.g]), { c: 'muted', w: 1, op: 0.45 }); all.forEach((p) => f.dot(p.y, p.g, { c: p.c, r: p.c === 'muted' ? 2.8 : 5, layer: 'main' })); f.handle(all[n].y, all[n].g, { c: 'hl', axis: 'x', bounds: [2026, 2031, -top, top], label: T('new Moon', '新月'), onDrag: (x) => { const b = all.reduce((o, p) => (Math.abs(p.y - x) < Math.abs(o.y - x) ? p : o)); ctx.set('n', b.i); } });
        f.hover((x) => { const b = all.reduce((o, p) => (Math.abs(p.y - x) < Math.abs(o.y - x) ? p : o)); return { x: b.y, y: b.g, text: dateName(date(b.w.J)) + (real ? ', ' + T(...KN[kind(b.w.gamma, b.w.u)]) : '') }; }); }
      { st.g3.replaceChildren(); const w = (x) => size(RM, x - RE), sun = size(RS, AU), f = L.fig(st.g3, { x: [354, 409], y: [0.485, 0.58], aspect: 0.74, maxH: 330, xlabel: T('distance of the Moon (thousand km)', '月までの距離（千 km）'), ylabel: T('width (°)', '見かけの大きさ（°）') }); f.hline(sun, { c: 'hl', w: 2.2, dash: false }); f.text(356, sun, T('the Sun', '太陽'), { small: true, anchor: 'start', dy: 16, layer: 'main' }); f.line(L.sample(354, 409, 60, w), { c: 'c1', w: 2.6 }); f.text(400, 0.522, T('ring', '輪が残る'), { small: true, layer: 'main' }); f.text(373, 0.556, T('total', '皆既'), { small: true, layer: 'main', anchor: 'start' }); f.handle(d, w(d), { c: 'hl', axis: 'x', bounds: [356, 407, 0.48, 0.6], label: T('distance of the Moon', '月までの距離'), onDrag: (x) => ctx.set('dist', x) }); }
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c2', label: T('total or ring somewhere', 'どこかで皆既か金環'), kind: 'dot' }, { c: 'c1', label: T('partial only; width of the Moon', '部分食のみ、月の大きさ'), kind: 'dot' }, { c: 'muted', label: T('the shadow misses', '影が外れる'), kind: 'dot' }]);
      const g0 = hitA ? s.geo(s.at(0).p, 0) : null, place = g0 ? `\\(${nt(Math.abs(g0.lat), 0)}^\\circ\\)${T(g0.lat < 0 ? 'S' : 'N', g0.lat < 0 ? 'S' : 'N')}, \\(${nt(Math.abs(g0.lon), 0)}^\\circ\\)${g0.lon < 0 ? 'W' : 'E'}` : T('nowhere', 'なし');
      ctx.readout([
        { k: T('new Moon', '新月'), v: dateName(q) + T(`, ${String(Math.floor(s.ut)).padStart(2, '0')}:${String(Math.floor((s.ut % 1) * 60)).padStart(2, '0')} UT`, `、世界時 ${String(Math.floor(s.ut)).padStart(2, '0')}:${String(Math.floor((s.ut % 1) * 60)).padStart(2, '0')}`) },
        { k: T('with these settings', 'この設定では'), v: T(...KN[what]), tone: what === 'none' ? undefined : 'key' },
        { k: T('shadow passes the center at', '影と地球の中心の距離'), v: T(`\\(${nt(a)}\\) Earth radii`, `地球半径の \\(${nt(a)}\\) 倍`) },
        { k: T('length of the full shadow', '本影の長さ'), v: T(`\\(${nt(umbraLen(d), 1)}\\) thousand km`, `\\(${nt(umbraLen(d), 1)}\\) 千 km`), tone: 'good' },
        { k: T('darkest place', '最も暗い場所'), v: place },
        { k: T('eclipses in these 62 months', 'この 62 か月の日食'), v: `\\(${cnt}\\)` },
      ], real ? (truth === 'none' ? T(`On this date the shadow missed the Earth. The Moon really stood ${nt(s.dist, 0)} thousand km away.`, `この日、影は地球を外れます。実際の月までの距離は ${nt(s.dist, 0)} 千 km です。`) : T(`The real eclipse of this date is ${{ partial: 'partial', total: 'total', annular: 'a ring eclipse', hybrid: 'total in some places and a ring in others' }[truth]}. The Moon is then ${nt(s.dist, 0)} thousand km away.`, `この日の実際の食は${T(...KN[truth])}です。そのときの月までの距離は ${nt(s.dist, 0)} 千 km です。`)) : inc < 1.4 ? T('With so little tilt every new Moon brings an eclipse.', '傾きがこれほど小さいと、新月のたびに日食が起こります。') : T('A steeper path misses the Earth more often. The real tilt is 5.145 degrees.', '道の傾きが大きいほど、影は地球を外れやすくなります。実際の傾きは 5.145 度です。'));
      st.pp = { n, d, inc, s, what, view }; st.reps = 0;
      if (!st.anim) st.anim = L.animator(st.bar, (dt) => { if (!dt) return; const c = st.pp; if (c.view === 1) { st.hr += dt * 0.9; if (st.hr > 3.2) st.hr = -3.2; st.pose?.(); } else if (c.view === 0) { const b = Math.floor(st.m + 1e-9); st.m += dt * 0.45; if (st.m >= NN - 1) st.m = 0; const e = Math.floor(st.m + 1e-9); if (e !== b) { const keep = st.m; st.nWas = e; ctx.set('n', e); st.m = keep; } st.pose?.(); } }, { autoplay: false, playLabel: T('Play', '再生') });
      st.bar.style.display = view === 2 ? 'none' : '';
      const flatDraw = () => { st.v3.replaceChildren(); const f = L.fig(st.v3, { x: [-3.4, 3.4], y: [-2.1, 2.1], equal: true, axes: false, grid: false, maxH: 380 }); f.circle(0, 0, 1, { c: 'c1', fill: 'c1', fo: 0.22, w: 2 }); st.pose = () => { const c = st.pp.s, p = c.at(st.hr), rp = penAt(st.pp.d - RE, st.pp.d) / RE; f.clear('over'); f.seg([c.at(-6).y, c.at(-6).z], [c.at(6).y, c.at(6).z], { c: 'hl', w: 1.8, dash: '6 4', layer: 'over' }); f.circle(p.y, p.z, rp, { c: 'muted', fill: 'muted', fo: 0.26, w: 1.2, layer: 'over' }); f.dot(p.y, p.z, { c: 'ink', r: 5 }); }; };
      const cams = phone ? [[[1.4, -11.6, 4.6], [0.6, 0, 0]], [[7.6, -4.6, 5.4], [0.8, 0, 0.1]], [[0, -14.6, 3.4], [0, 0, 0]]] : [[[1.6, -9.2, 3.5], [1.05, 0, 0]], [[6.3, -3.7, 4.3], [0.95, 0, 0.05]], [[0, -9.4, 2.1], [0, 0, 0]]];
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.9 : 0.5, maxH: 500, camera: cams[view][0], target: cams[view][1], fov: 33, shadows: false, exposure: 1.1, minDistance: 2, maxDistance: 60,
        label: T('3D view of the shadow of the Moon and the Earth. Drag to rotate; drag the gold knob.', '月の影と地球の 3D 図。ドラッグで回転、金色のつまみもドラッグできます。'),
        init(S) {
          st.flat = false; const TH = S.THREE; night(S); S.sun([1, 0, 0]); const A = (st.A = new TH.Group()), B = (st.B = new TH.Group()), C = (st.C = new TH.Group()); S.add(A); S.add(B); S.add(C); const cone = (c, o) => new TH.MeshBasicMaterial({ color: new TH.Color(c), transparent: true, opacity: o, side: TH.DoubleSide, depthWrite: false }), tube = (g, m) => { const q = put(S, g, new TH.BufferGeometry(), m); q.lay = (x0, r0, x1, r1) => { q.geometry.dispose(); const len = Math.abs(x1 - x0); q.geometry = new TH.CylinderGeometry(r0, Math.max(r1, 1e-4), len, 48, 1, true).rotateZ(-PI / 2); q.offX = (x0 + x1) / 2; }; return q; };
          // the month
          st.sunA = sunBall(S, [5.3, 0, 0], 0.62); A.add(st.sunA.m, st.sunA.h); st.eA = S.rim(S.earth([0, 0, 0], RB, { tilt: EPS, lon: -0.9, add: false })); A.add(st.eA); st.mA = moonBall(S); st.mA.scale.setScalar(RB * 0.2725); A.add(st.mA); A.add(S.polyline(ringPts(DM0), { c: G.gray, opacity: 0.5, w: 1.3, add: false })); st.orb = S.polyline(ringPts(DM0), { c: G.pale, opacity: 0.95, w: 2.4, add: false }); st.nod = S.lines([], { c: G.teal, opacity: 1, w: 2.2, add: false }); A.add(st.orb, st.nod); st.uE = tube(A, cone('#7a8fc4', 0.14)); { const rf = RB * 0.742; st.uE.lay(0, RB, -DM0 * 1.12, rf - (RB - rf) * 0.12); st.uE.position.x = st.uE.offX; } st.uM = tube(A, cone('#ffb765', 0.32)); A.add(S.lines([[[4.6, 0, 0], [0.55, 0, 0]]], { c: G.gold, opacity: 0.55, w: 1.4, add: false }));
          st.la = [S.label(T('Sun', '太陽'), [5.3, 0, 0.8], { small: true, align: 'middle' }), S.label(T('Earth', '地球'), [0, 0, -0.72], { small: true, align: 'middle' }), (st.lm = S.label(T('Moon', '月'), [0, 0, 0], { small: true, align: 'middle' })), (st.ln = S.label(T('crossing point', '交点'), [0, 0, 0], { small: true, c: G.teal }))];
          st.kA = S.handle([0, 0, 0], { c: G.gold, r: 0.085, plane: [[0, 1, 0], [0, 0, 0]], onDrag: (p) => { const t = clamp(deg(Math.atan(Math.abs(p.dot(new TH.Vector3(0, 0, 1))) / DM0 / SQ)), 0, 10); ctx.set('inc', Math.round(t * 20) / 20); return st.topAt(); } });
          // the shadow on the Earth
          st.fr = new TH.Group(); st.eB = S.rim(S.earth([0, 0, 0], R1, { tilt: 0, lon: 0, add: false, rim: 0.8 })); st.eB.clouds.material = st.eB.clouds.material.clone(); st.eB.clouds.material.opacity = 0.55; st.fr.add(st.eB); st.fr.matrixAutoUpdate = false; B.add(st.fr); st.mB = moonBall(S); st.mB.scale.setScalar(R1 * 0.2725); B.add(st.mB); st.pB = tube(B, cone('#8f9cc0', 0.045)); st.uB = tube(B, cone('#ffb765', 0.3)); st.tr = S.tube([[0, 0, 0], [0, 0, 1]], { c: G.gold, r: 0.011, glow: 0.8, add: false }); B.add(st.tr);
          { const t = TH.TSL; st.un = { c: t.uniform(new TH.Vector2(0, 0)), rp: t.uniform(0.5), ru: t.uniform(0.03), on: t.uniform(1) }; const m = new TH.MeshBasicNodeMaterial({ color: 0x000000, transparent: true, depthWrite: false }), rho = t.length(t.positionWorld.yz.sub(st.un.c)), soft = t.clamp(st.un.rp.sub(rho).div(st.un.rp.sub(st.un.ru)), 0, 1); m.colorNode = t.vec3(0, 0, 0); m.opacityNode = t.max(t.float(1).sub(t.float(1).sub(soft).pow(2.6)).mul(0.985), t.float(1).sub(t.smoothstep(st.un.ru, st.un.ru.add(0.012), rho)).mul(st.un.on)).mul(t.smoothstep(0, 0.02, t.positionWorld.x)); st.sh = put(S, B, new TH.SphereGeometry(R1 * 1.038, 160, 96), m); st.sh.renderOrder = 6; }
          st.lb = [S.label(T('Moon', '月'), [0, 0, 0], { small: true, align: 'middle' }), S.label('', [0, 0, 0], { small: true, c: G.gold })];
          st.kB = S.handle([0, 0, 0], { c: G.gold, r: 0.075, plane: [[1, 0, 0], [MX, 0, 0]], onDrag: (p) => { const c = st.pp.s; st.anim?.pause(); st.hr = clamp((p.y / R1 + c.g * Math.sin(c.tilt)) / (c.v * Math.cos(c.tilt)), -3.2, 3.2); st.pose(); return st.kBat(); } });
          // true scale
          st.eC = S.rim(S.earth([0, 0, 0], RE / TS, { tilt: EPS, lon: -0.9, add: false })); C.add(st.eC); st.mC = moonBall(S); st.mC.scale.setScalar(RM / TS); C.add(st.mC); st.uC = tube(C, cone('#ffb765', 0.75)); st.pC = S.lines([], { c: '#9fb0d8', opacity: 0.7, w: 1.2, add: false }); st.oC = S.polyline(ringPts(8), { c: G.pale, opacity: 0.55, w: 1.3, add: false }); st.dC = S.lines([], { c: G.gray, opacity: 0.8, w: 1.3, add: false }); C.add(st.pC, st.oC, st.dC);
          st.lc = [S.label(T('Earth', '地球'), [0, 0, 0], { small: true, align: 'middle' }), S.label(T('Moon', '月'), [0, 0, 0], { small: true, align: 'middle' }), S.label('', [0, 0, 0], { small: true, align: 'middle' })]; st.kC = S.handle([0, 0, 0], { c: G.gold, r: 0.13, plane: [[0, 1, 0], [0, 0, 0]], onDrag: (p) => { ctx.set('dist', Math.round(clamp((p.x + 4) * TS, 356, 407))); return st.kCat(); } });
        },
        update(S) {
          const c = st.pp, tl = Math.atan(SQ * Math.tan(rad(c.inc))), h = DM0 * Math.tan(tl), H0 = DM0 * SQ * Math.tan(rad(5.145)); [st.A, st.B, st.C].forEach((g, i) => { g.visible = c.view === i; }); st.la.forEach((l) => l.show(c.view === 0)); st.lb.forEach((l) => l.show(c.view === 1)); st.lc.forEach((l) => l.show(c.view === 2)); st.kA.enable(c.view === 0); st.kB.enable(c.view === 1); st.kC.enable(c.view === 2); if (st.was !== c.view) { st.was = c.view; S.look(cams[c.view][0], cams[c.view][1], true); }
          const u0 = (() => { const w = Math.asin(clamp((c.s.gamma * RB) / H0, -1, 1)); return Math.cos(rad(c.s.F)) >= 0 ? w : PI - w; })();
          if (c.view === 0) {
            st.topAt = () => { const u = st.uNow, l = PI / 2 - u; return [DM0 * Math.cos(l), DM0 * Math.sin(l), h]; };
            st.pose = () => { const fr = st.m - c.n, u = u0 + rad(30.6705) * fr, l = TAU * fr; st.uNow = u; const at = (x) => [DM0 * Math.cos(x), DM0 * Math.sin(x), h * Math.sin(x + u)], m = at(l); st.orb.update(L.seq(161, (i) => at((i / 160) * TAU))); st.mA.position.set(...m); st.mA.rotation.z = l; const nd = [DM0 * Math.cos(-u), DM0 * Math.sin(-u), 0]; st.nod.update([[mul(nd, -1), nd]]); const face = nd[1] < 0 ? nd : mul(nd, -1); st.ln.set(add(face, [0.08, 0, -0.18])); st.lm.set(add(m, [0, 0, 0.2]));
              const show = Math.cos(l) > 0.985; st.uM.visible = show; if (show) { const x0 = m[0], x1 = Math.abs(m[2]) < RB ? Math.sqrt(RB * RB - m[2] * m[2]) : 0, sN = c.d - RE, full = umbraLen(c.d), end = Math.min(1.25, full / sN), xe = x0 - (x0 - x1) * end; st.uM.lay(x0, RB * 0.2725, xe, end >= 1.25 ? 0.01 : 0); st.uM.position.set(st.uM.offX, m[1], m[2]); }
              const dk = clamp((RB * (0.742 + 0.2725) - Math.hypot(m[1], m[2])) / (2 * RB * 0.2725), 0, 1) * (m[0] < 0 ? 1 : 0); st.mA.children[0].material.color.setRGB(1 - 0.35 * dk, 1 - 0.78 * dk, 1 - 0.86 * dk); const top = st.topAt(), a2 = [-top[0], -top[1], -top[2]]; void a2; st.kA.setPlane([0, 1, 0], [0, top[1], 0]); st.kA.at(top); S.invalidate(); };
          } else if (c.view === 1) {
            const s2 = c.s, w = new S.THREE.Matrix4(), V = (p) => new S.THREE.Vector3(...p), ground = c.d - RE, rp = (penAt(ground, c.d) / RE) * R1, ru = (umbraAt(ground, c.d) / RE) * R1; st.un.rp.value = rp; st.un.ru.value = Math.max(Math.abs(ru), 0.02 * R1); st.un.on.value = ru > 0 ? 0.97 : 0.9; st.fr.matrix.copy(w.makeBasis(V(s2.X), V(s2.Y), V(s2.ax))); st.fr.matrixWorldNeedsUpdate = true;
            const rot = (p, th) => { const k = s2.ax, co = Math.cos(th), si = Math.sin(th), cr = cross(k, p), dd = dot(k, p); return p.map((x, i) => x * co + cr[i] * si + k[i] * dd * (1 - co)); }; st.kBat = () => { const p = s2.at(st.hr); return [MX, p.y * R1 - R1 * 0.3, p.z * R1 - R1 * 0.3]; };
            st.pB.lay(MX, R1 * 0.2725, 0.05, rp); st.pose = () => { const p = s2.at(st.hr), y = p.y * R1, z = p.z * R1, om = rad(15.041); st.un.c.value.set(y, z); st.eB.children[0].children[0].rotation.y = -s2.sub + om * st.hr; st.mB.position.set(MX, y, z); st.pB.position.set(st.pB.offX, y, z); const x1 = p.hit ? p.p[0] * R1 : 0; st.uB.lay(MX, R1 * 0.2725, x1, Math.max(Math.abs(ru), 0.006)); st.uB.position.set(st.uB.offX, y, z);
              const tk = []; for (let i = 0; i <= 120; i++) { const t = -3.2 + (6.4 * i) / 120, o = s2.at(t); if (o.hit) tk.push(mul(rot(o.p, om * (st.hr - t)), R1 * 1.045)); } st.tr.visible = tk.length > 2; if (tk.length > 2) st.tr.update(tk); st.lb[0].set([MX, y, z + R1 * 0.2725 + 0.08]); st.lb[1].show(p.hit); if (p.hit) { const g1 = s2.geo(p.p, st.hr); st.lb[1].set([x1 + 0.1, y - 0.15, z - 0.3], T(`${c.what === 'total' ? 'total' : 'ring'} at ${nt(Math.abs(g1.lat), 0)}°${g1.lat < 0 ? 'S' : 'N'}, ${nt(Math.abs(g1.lon), 0)}°${g1.lon < 0 ? 'W' : 'E'}`, `${c.what === 'total' ? '皆既' : '金環'} ${nt(Math.abs(g1.lat), 0)}°${g1.lat < 0 ? 'S' : 'N'}, ${nt(Math.abs(g1.lon), 0)}°${g1.lon < 0 ? 'W' : 'E'}`)); } st.kB.at(st.kBat()); S.invalidate(); };
          } else {
            st.pose = () => { const X = -4, D8 = c.d / TS, z = (c.s.g * RE) / TS, xm = X + D8, L8 = umbraLen(c.d) / TS, rp = penAt(c.d, c.d) / TS, ti = rad(c.inc); st.eC.position.set(X, 0, 0); st.mC.position.set(xm, 0, z); st.uC.lay(xm, RM / TS, xm - L8, 0); st.uC.position.set(st.uC.offX, 0, z); st.pC.update([[[xm, 0, z + RM / TS], [X, 0, z + rp]], [[xm, 0, z - RM / TS], [X, 0, z - rp]]]); const u = u0; st.oC.update(L.seq(81, (i) => { const l = -0.62 + (1.24 * i) / 80; return [X + D8 * Math.cos(l), D8 * Math.sin(l), D8 * Math.tan(ti) * (Math.sin(l + u) - Math.sin(u)) + z]; })); st.dC.update([[[X, 0, -0.62], [xm, 0, -0.62]], [[X, 0, -0.7], [X, 0, -0.54]], [[xm, 0, -0.7], [xm, 0, -0.54]]]); st.lc[0].set([X, 0, 0.24]); st.lc[1].set([xm, 0, z + 0.13]); st.lc[2].set([(X + xm) / 2, 0, -0.78], T(`${Math.round(c.d)},000 km`, `${Math.round(c.d)},000 km`)); st.kCat = () => [X + D8, 0, -0.62]; st.kC.at(st.kCat()); S.invalidate(); };
          }
          st.pose();
        },
        fallback() { st.flat = true; st.capA(); st.bar.style.display = 'none'; flatDraw(); st.pose(); },
      });
    },
  };
})();
