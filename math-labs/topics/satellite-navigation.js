/* Satellite navigation: four or more timed signals, good and bad skies, and clocks in orbit.
 * Units: ranging in Earth radii in the scene and km in the model; the street in meters; the clocks in km and hours.
 * Constants of the clock model from N. Ashby, Relativity in the Global Positioning System. */
(() => {
  'use strict';
  const L = window.Lab, { clamp, T } = L, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, rad = (d) => (d * PI) / 180, deg = (x) => (x * 180) / PI, mod = (x, m) => ((x % m) + m) % m;
  const nt = (x, d = 2) => (Number.isFinite(x) ? Number(x.toFixed(d)).toFixed(d) : '\\infty');
  const add = (a, b) => a.map((x, i) => x + b[i]), sub = (a, b) => a.map((x, i) => x - b[i]), mul = (a, k) => a.map((x) => x * k), dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0), len = (a) => Math.hypot(...a), unit = (a) => mul(a, 1 / len(a));
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

  /* ================= models ================= */
  const C = 0.299792458, RE = 6371, RS = 26560;                          // light in km per microsecond; km
  function inv(A) {                                                    // Gauss-Jordan with pivoting; null when singular
    const n = A.length, M = A.map((r, i) => [...r, ...r.map((_, j) => (i === j ? 1 : 0))]);
    for (let c = 0; c < n; c++) { let p = c; for (let i = c + 1; i < n; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i; [M[c], M[p]] = [M[p], M[c]]; const d = M[c][c]; if (Math.abs(d) < 1e-13) return null; for (let j = 0; j < 2 * n; j++) M[c][j] /= d; for (let i = 0; i < n; i++) if (i !== c) { const f = M[i][c]; if (f) for (let j = 0; j < 2 * n; j++) M[i][j] -= f * M[c][j]; } }
    return M.map((r) => r.slice(n));
  }
  const normal = (G) => G[0].map((_, i) => G[0].map((_, j) => G.reduce((s, r) => s + r[i] * r[j], 0)));
  const lsq = (G, y) => { const Q = inv(normal(G)); return Q && Q.map((r) => dot(r, G[0].map((_, j) => G.reduce((s, g, i) => s + g[j] * y[i], 0)))); };
  // east, north, up at a point x (measured from the center of the Earth)
  const local = (x) => { const u = unit(x), e0 = cross([0, 1, 0.001], u), e = unit(e0), n = cross(u, e); return [e, n, u]; };
  const aim = (az, el) => [Math.sin(rad(az)) * Math.cos(rad(el)), Math.cos(rad(az)) * Math.cos(rad(el)), Math.sin(rad(el))];
  const elev = (x, s) => deg(Math.asin(clamp(dot(unit(sub(s, x)), unit(x)), -1, 1)));
  // the point at the orbit radius R seen from x in the direction az, el
  function satAt(x, az, el, R = RS) { const [e, n, u] = local(x), a = aim(az, el), d = add(add(mul(e, a[0]), mul(n, a[1])), mul(u, a[2])), b = dot(x, d), r = -b + Math.sqrt(b * b + R * R - dot(x, x)); return add(x, mul(d, r)); }
  const ranges = (x, sats, dt) => sats.map((s) => len(sub(x, s)) + C * dt);      // what the receiver measures (km), its clock dt microseconds ahead
  // position and clock error by Newton's method, starting at the center of the Earth
  function solve(sats, rho, it = 12) { let x = [0, 0, 0], b = 0, k = 0; for (; k < it; k++) { const d = sats.map((s) => sub(x, s)), r = d.map(len), G = d.map((q, i) => [...mul(q, 1 / r[i]), 1]), st = lsq(G, rho.map((p, i) => p - r[i] - b)); if (!st) return null; x = add(x, st.slice(0, 3)); b += st[3]; if (len(st) < 1e-9) break; } return { x, dt: b / C, k }; }
  // the best place when the clock is taken as right: position only, and how badly the spheres miss each other (rms, km)
  function place(sats, rho, x0) { let x = x0.slice(); for (let k = 0; k < 14; k++) { const d = sats.map((s) => sub(x, s)), r = d.map(len), st = lsq(d.map((q, i) => mul(q, 1 / r[i])), rho.map((p, i) => p - r[i])); if (!st) return null; const l = len(st); x = add(x, mul(st, Math.min(1, 900 / l))); if (l < 1e-9) break; } const e = sats.map((s, i) => len(sub(x, s)) - rho[i]); return { x, miss: Math.sqrt(dot(e, e) / e.length) }; }
  // dilution of precision from unit vectors toward the satellites (east, north, up)
  function dop(U) { if (U.length < 4) return null; const Q = inv(normal(U.map((u) => [-u[0], -u[1], -u[2], 1]))); if (!Q || Q.some((r, i) => !(r[i] > 0))) return null; const h = Q[0][0] + Q[1][1], z = Q[2][2]; return { Q, p: Math.sqrt(h + z), h: Math.sqrt(h), v: Math.sqrt(z), t: Math.sqrt(Q[3][3]) }; }
  function eig(S) {                                                    // symmetric 3 by 3, Jacobi rotations
    const n = 3, A = S.map((r) => r.slice()), V = A.map((r, i) => r.map((_, j) => (i === j ? 1 : 0)));
    for (let s = 0; s < 30; s++) for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) { if (Math.abs(A[p][q]) < 1e-300) continue; const th = 0.5 * Math.atan2(2 * A[p][q], A[q][q] - A[p][p]), c = Math.cos(th), t = Math.sin(th); for (let k = 0; k < n; k++) { const a = A[k][p], b = A[k][q]; A[k][p] = c * a - t * b; A[k][q] = t * a + c * b; } for (let k = 0; k < n; k++) { const a = A[p][k], b = A[q][k]; A[p][k] = c * a - t * b; A[q][k] = t * a + c * b; } for (let k = 0; k < n; k++) { const a = V[k][p], b = V[k][q]; V[k][p] = c * a - t * b; V[k][q] = t * a + c * b; } }
    return A.map((r, i) => ({ l: r[i], v: V.map((row) => row[i]) })).sort((a, b) => b.l - a.l);
  }
  // the three places: boxes [x0, x1, y0, y1, height] in meters around the phone, which is held 1.4 m up
  const EYE = 1.4, BOX = [[], [[6, 16, -9, 10, 19]], [[-16, -7, 9, 22, 13], [-16, -7, -7, 7, 17], [-16, -7, -22, -9, 11], [7, 16, 10, 22, 16], [7, 16, -6, 8, 19], [7, 16, -22, -8, 13]]];
  function skyline(kind, az) { const dx = Math.sin(rad(az)), dy = Math.cos(rad(az)); let m = 0; for (const [x0, x1, y0, y1, h] of BOX[kind]) { let a = 0, b = 1e9; for (const [d, p, q] of [[dx, x0, x1], [dy, y0, y1]]) { if (Math.abs(d) < 1e-12) { if (p > 0 || q < 0) b = -1; continue; } const s = p / d, t = q / d; a = Math.max(a, Math.min(s, t)); b = Math.min(b, Math.max(s, t)); } if (b > a && a > 0) m = Math.max(m, deg(Math.atan((h - EYE) / a))); } return m; }
  const seen = (sky, kind, mask) => sky.map(([az, el]) => el >= mask - 1e-9 && el > skyline(kind, az));
  // clocks. PHI0: potential of the rotating geoid over c^2; rates as fractions
  const GM = 398600.4418, CK = 299792.458, PHI0 = 6.969290134e-10, DAY = 86400;
  const speed = (a) => Math.sqrt(GM / a), period = (a) => (TAU * Math.sqrt(a ** 3 / GM)) / 3600;      // km/s, hours
  const rate = (a) => ({ height: PHI0 - GM / (a * CK * CK), speed: -GM / (2 * a * CK * CK), net: PHI0 - (1.5 * GM) / (a * CK * CK) });
  const perDay = (f) => f * DAY * 1e6;                                       // microseconds a day
  const drift = (a, h) => rate(a).net * h * 3600 * CK;                        // km of range after h hours
  const cancel = (1.5 * GM) / (PHI0 * CK * CK), wobble = (a, e) => (2 * e * Math.sqrt(GM * a) * 1e9) / (CK * CK);      // km; amplitude in ns for the eccentricity e
  (window.LabModels = window.LabModels || {})['satellite-navigation'] = { C, RE, RS, inv, lsq, local, aim, elev, satAt, ranges, solve, place, dop, eig, BOX, EYE, skyline, seen, GM, CK, PHI0, speed, period, rate, perDay, drift, cancel, wobble };

  /* ================= shared drawing ================= */
  const G = { gold: '#ffc857', blue: '#7fb2ff', orange: '#ff9d6e', teal: '#66d6c0', violet: '#cfa6ff', gray: '#8e98ac', pale: '#d5dceb', red: '#ff6f61' };
  const isFlat = () => /[?&]flat\b/.test(location.search);
  function frame(ctx) {
    const st = ctx.state; if (st.frame && st.frame.isConnected) return;
    st.anim?.stop(); st.anim = null; ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host);
    st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame); st.bar = L.h('div', '', st.frame);
    const row = L.h('div', 'lab-row', st.frame), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row); st.cap2 = L.h('p', 'lab-cap', c1); st.g2 = L.h('div', '', c1); st.cap3 = L.h('p', 'lab-cap', c2); st.g3 = L.h('div', '', c2);
    st.leg = L.h('div', '', st.frame);
  }
  const put = (S, g, geo, mat, p, rot) => { const m = new S.THREE.Mesh(geo, mat); if (p) m.position.set(...p); if (rot) m.rotation.set(...rot); m.castShadow = false; (g || S.scene).add(m); return m; };
  const part = (S, g, geo, mat, p, rot) => { const m = put(S, g, geo, mat, p, rot); m.castShadow = (mat.opacity ?? 1) > 0.6; m.receiveShadow = true; return m; };
  const glow = (S, c, o = 1, side) => new S.THREE.MeshBasicMaterial({ color: new S.THREE.Color(c), transparent: o < 1, opacity: o, depthWrite: o >= 1, side: side ?? S.THREE.FrontSide });
  const ringPts = (r, n = 160) => L.seq(n + 1, (i) => [r * Math.cos((i / n) * TAU), r * Math.sin((i / n) * TAU), 0]);
  // small sharp stars on a far sphere: magnitudes from a steep power law, blackbody tints
  function stars(S) {
    const TH = S.THREE, N = 1500, R = S.camera.far * 0.82, im = new TH.InstancedMesh(new TH.CircleGeometry(1, 6), new TH.MeshBasicMaterial({ color: 0xffffff, side: TH.DoubleSide }), N), tint = ['#aabfff', '#cad7ff', '#f8f7ff', '#fff4ea', '#ffe1bd', '#ffd2a1'].map((h) => new TH.Color(h)), M = new TH.Matrix4(), Q = new TH.Quaternion(), P = new TH.Vector3(), Sc = new TH.Vector3(), Z = new TH.Vector3(0, 0, 1), d = new TH.Vector3(), c = new TH.Color();
    let seed = 40817; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < N; i++) { const z = 2 * rnd() - 1, a = TAU * rnd(), q = Math.sqrt(1 - z * z), b = rnd() ** 5; d.set(q * Math.cos(a), q * Math.sin(a), z); P.copy(d).multiplyScalar(R); Q.setFromUnitVectors(Z, d.negate()); Sc.setScalar(R * (0.00075 + 0.0012 * b)); im.setMatrixAt(i, M.compose(P, Q, Sc)); im.setColorAt(i, c.copy(tint[Math.floor(rnd() * tint.length)]).multiplyScalar(0.3 + 0.7 * Math.sqrt(b))); }
    im.frustumCulled = false; im.castShadow = false; im.raycast = () => {}; im.userData.noOcclude = true; S.add(im);
  }
  function space(S, sun) { const TH = S.THREE; S.wrap.classList.add('is-space'); S._space = true; if (S.studio?.floor) S.studio.floor.visible = false; S.scene.background = new TH.Color(0x020306); S.scene.backgroundNode = null; S.scene.environmentIntensity = 0.3; stars(S); if (S.key) { S.key.intensity *= 1.7; S.key.position.copy(S.key.target.position).addScaledVector(new TH.Vector3(...unit(sun)), 40); } }
  // a navigation satellite: gold body, antenna farm facing the Earth, two solar wings. Local z points at the Earth
  function craft(S, size) {
    const TH = S.THREE, g = new TH.Group(), lit = (m, k) => { m.emissive.copy(m.color); m.emissiveIntensity = k; return m; };
    const foil = lit(S.mat('#c79f4c', { metal: 0.35, rough: 0.4 }), 0.2), cell = lit(S.mat('#20387c', { rough: 0.6, coat: 0.1 }), 0.4), white = lit(S.mat('#eceae4', { rough: 0.5 }), 0.2), steel = lit(S.mat('#868c95', { metal: 0.5, rough: 0.4 }), 0.2);
    const q = (geo, m, p, r) => put(S, g, geo, m, p, r); q(new TH.BoxGeometry(0.9, 0.9, 1.1), foil); q(new TH.BoxGeometry(0.98, 0.98, 0.06), white, [0, 0, 0.57]);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, r = i % 3 ? 0.36 : 0.16; q(new TH.CylinderGeometry(0.045, 0.06, 0.3, 10).rotateX(PI / 2), white, [r * Math.cos(a), r * Math.sin(a), 0.74]); }
    for (const s of [-1, 1]) { q(new TH.CylinderGeometry(0.035, 0.035, 0.5, 8), steel, [0, s * 0.68, 0]); for (let k = 0; k < 2; k++) { q(new TH.BoxGeometry(0.035, 1.15, 0.95), cell, [0, s * (1.5 + 1.2 * k), 0], [0, 0.5, 0]); q(new TH.BoxGeometry(0.03, 0.04, 1.0), steel, [0, s * (0.9 + 1.2 * k), 0], [0, 0.5, 0]); } }
    g.scale.setScalar(size); S.add(g); const Z = new TH.Vector3(0, 0, 1), v = new TH.Vector3(); g.face = (p, to) => { g.position.set(...p); v.set(...sub(to, p)).normalize(); g.quaternion.setFromUnitVectors(Z, v); }; return g;
  }

  /* ================= 1. spheres from a stopwatch (3D) ================= */
  const KX = 25, RO = RS / RE, HCOL = [G.blue, G.orange, G.teal, G.violet, G.pale, G.pale, G.pale, G.pale], FCOL = ['c1', 'c2', 'c3', 'c4', 'muted', 'muted', 'muted', 'muted'], LOW = 5;
  const HOME = unit([0.1, -0.5, 0.86]), START = [[20, 64], [118, 30], [236, 26], [318, 40], [70, 14], [172, 46], [280, 58], [350, 16]];
  D['gn-ranging'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, phone = (ctx.host.clientWidth || 900) < 560, dt = clamp(v.dt, -200, 200), n = Math.round(clamp(v.n, 3, 8)); frame(ctx);
      st.x ??= mul(HOME, RE); st.sat ??= START.map(([a, e]) => satAt(mul(HOME, RE), a, e)); st.b ??= 0; st.f ??= 1;
      const up = st.sat.map((s, i) => i < n && elev(st.x, s) >= LOW), S0 = st.sat.filter((_, i) => up[i]), rho = ranges(st.x, S0, dt), m = S0.length, e = dt - st.b, sol = m >= 4 ? solve(S0, rho) : null, fix = m >= 3 ? place(S0, rho.map((r) => r - C * st.b), st.x) : null;
      (st.capA = () => { const flat = st.flat || isFlat(); L.setText(st.cap1, flat ? T(tx`The view from the side, flattened. Each circle is centered on a satellite and has the measured range as its radius. The clock error is drawn 25 times too large.`, tx`横から見て平らに描いた図です。円の中心は衛星、半径は測った距離です。時計の誤差は 25 倍に誇張しています。`)
        : T(tx`Each satellite says "this signal left me at noon exactly". The delay gives a distance, so you stand on a sphere around that satellite. The colored rings show where the spheres cut the globe. Drag a satellite, or yourself (gold). The clock error is drawn 25 times too large.`, tx`それぞれの衛星が「この信号は正午ちょうどに出た」と知らせます。遅れから距離がわかり、あなたは衛星を中心とする球面の上にいるとわかります。色の輪は、球面が地球を切るところです。衛星や、自分の位置（金色）をドラッグできます。時計の誤差は 25 倍に誇張しています。`)); })();
      L.setText(st.cap2, T(tx`The ground around you at its true scale: each line is where one sphere meets the ground. Your true place is in the middle.`, tx`あなたのまわりの地面を、本当の縮尺で描いた図です。線はそれぞれの球面が地面と交わるところ、中央が本当の位置です。`));
      L.setText(st.cap3, T(tx`Try to correct the clock by hand. The curve shows by how much the spheres still miss each other. Drag the point to the lowest place.`, tx`時計を手で直してみましょう。曲線は、球面どうしがまだどれだけ食い違っているかを表します。点をいちばん低いところまで動かしてください。`));
      const missAt = (b) => { const p = place(S0, rho.map((r) => r - C * b), st.x); return p ? p.miss : NaN; };
      { st.g2.replaceChildren(); const R = 90, f = L.fig(st.g2, { x: [-R, R], y: [-R, R], equal: true, maxH: 320, xlabel: T('east (km)', '東（km）'), ylabel: T('north (km)', '北（km）') }), [E, N] = local(st.x);
        st.sat.forEach((s, i) => { if (!up[i]) return; const u = unit(sub(s, st.x)), h = [dot(u, E), dot(u, N)], q = Math.hypot(...h); if (q < 0.03) return; const w = [h[0] / q, h[1] / q], o = (-C * e) / q, c = [w[0] * o, w[1] * o], t = [-w[1], w[0]]; f.seg([c[0] - 400 * t[0], c[1] - 400 * t[1]], [c[0] + 400 * t[0], c[1] + 400 * t[1]], { c: FCOL[i], w: i < 4 ? 2.4 : 1.4 }); }); f.dot(0, 0, { c: 'hl', r: 7 }); f.text(0, 0, T('you', 'あなた'), { small: true, dy: 22, layer: 'over' }); }
      { st.g3.replaceChildren(); const c = m >= 3 ? L.seq(81, (i) => [-200 + 5 * i, missAt(-200 + 5 * i)]) : [], top = Math.max(4, 1.12 * Math.max(0, ...c.map((p) => p[1] || 0))), f = L.fig(st.g3, { x: [-200, 200], y: [0, top], aspect: 0.86, maxH: 320, xlabel: T('correction tried (µs)', '試す修正（µs）'), ylabel: T('mismatch (km)', '食い違い（km）') }); if (c.length) f.line(c, { c: 'c1', w: 2.6 }); if (m < 4) f.text(0, top / 2, T('three spheres always meet', '3 つの球面はいつでも交わる'), { small: true, layer: 'main' }); f.handle(st.b, clamp(m >= 3 ? missAt(st.b) : 0, 0, top), { c: 'hl', axis: 'x', bounds: [-200, 200, 0, top], label: T('correction of the clock', '時計の修正'), onDrag: (x) => { st.b = Math.round(x); if (Math.abs(st.b - dt) < 3) st.b = dt; ctx.redraw(); } }); }
      st.leg.replaceChildren(); L.legend(st.leg, ['c1', 'c2', 'c3', 'c4'].slice(0, Math.min(4, n)).map((c, i) => ({ c, label: T(`satellite ${i + 1}`, `衛星 ${i + 1}`) })).concat(n > 4 ? [{ c: 'muted', label: T('the others', 'その他') }] : []));
      const d0 = len(sub(st.x, st.sat[0])), off = fix ? sub(fix.x, st.x) : null, rise = off ? dot(off, unit(st.x)) : 0, side = off ? Math.sqrt(Math.max(0, dot(off, off) - rise * rise)) : 0;
      st.info = () => ctx.readout([
        { k: T('clock error left', '残っている時計の誤差'), v: `\\(${nt(e, 0)}\\ \\mu\\mathrm{s}\\)` },
        { k: T('every range is wrong by', 'どの距離も同じだけずれる'), v: `\\(${nt(C * e, 1)}\\ \\mathrm{km}\\)`, tone: 'key' },
        { k: T('signal from satellite 1 takes', '衛星 1 からの信号の時間'), v: `\\(${nt(d0 / C / 1000, 1)}\\ \\mathrm{ms}\\)` },
        { k: T('the spheres miss each other by', '球面どうしの食い違い'), v: fix ? `\\(${nt(fix.miss, 2)}\\ \\mathrm{km}\\)` : T('fewer than three', '3 機未満') },
        { k: T('the equations give the clock error', '方程式から求めた時計の誤差'), v: sol ? `\\(${nt(sol.dt, 3)}\\ \\mu\\mathrm{s}\\)` : T('needs four satellites', '4 機必要'), tone: sol ? 'good' : 'warn' },
      ], m < 3 ? T('Fewer than three satellites are above the horizon.', '地平線の上に 3 機未満しか見えません。') : m === 3 ? (Math.abs(e) < 0.5 ? T('Three spheres meet in your true place, but nothing in the numbers tells you that the clock is right.', '3 つの球面は本当の位置で交わっています。しかし、時計が合っているかどうかは数字からはわかりません。') : T(`Three spheres still meet, but in a wrong place: ${nt(Math.abs(rise), 0)} km too ${rise > 0 ? 'high' : 'low'} and ${nt(side, 0)} km to the side. Nothing warns you.`, `3 つの球面は交わりますが、場所が違います。${nt(Math.abs(rise), 0)} km ${rise > 0 ? '高く' : '低く'}、横に ${nt(side, 0)} km ずれています。それに気づく手がかりはありません。`)) : Math.abs(e) < 0.5 ? T('All the spheres meet in one point. That can only happen when the clock is right.', 'すべての球面が 1 点で交わりました。これは時計が合っているときにしか起こりません。') : T('No point lies on all the spheres. The clock must be wrong, and the size of the mismatch tells by how much.', 'すべての球面の上にある点はありません。時計が狂っているはずで、食い違いの大きさがその量を教えてくれます。'));
      st.info(); st.pp = { up, e, n };
      if (!st.anim) st.anim = L.animator(st.bar, (q) => { if (!q) return; st.clk = (st.clk ?? 0) + q; const c = st.clk % 5.2; st.f = Math.min(1, c / 3.6); st.pose?.(); }, { autoplay: false, playLabel: T('Send the signals', '信号を送る') });
      const flatDraw = () => { st.v3.replaceChildren(); const f = L.fig(st.v3, { x: [-6, 6], y: [-1.6, 4.6], equal: true, axes: false, grid: false, maxH: 420 }), [E, , U] = local(st.x), P = (s) => { const a = dot(s, E) / RE, z = dot(s, U) / RE, q = Math.sqrt(Math.max(0, dot(s, s) / RE / RE - z * z)); return [a < 0 ? -q : q, z]; }; f.circle(0, 0, 1, { c: 'c1', fill: 'c1', fo: 0.2, w: 2 }); st.sat.forEach((s, i) => { if (!up[i]) return; const p = P(s), r = Math.hypot(p[0], p[1] - 1) + (KX * C * e) / RE, a0 = Math.atan2(1 - p[1], -p[0]); f.line(L.seq(41, (k) => [p[0] + r * Math.cos(a0 - 0.32 + (0.64 * k) / 40), p[1] + r * Math.sin(a0 - 0.32 + (0.64 * k) / 40)]), { c: FCOL[i], w: i < 4 ? 2.2 : 1.3 }); f.dot(p[0], p[1], { c: FCOL[i], r: 6 }); }); f.dot(0, 1, { c: 'hl', r: 7 }); st.pose = null; };
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.95 : 0.55, maxH: 520, camera: phone ? [2.6, -14.2, 4.6] : [2.2, -11.4, 3.6], target: phone ? [0, -0.8, 1.75] : [0, -0.8, 1.72], fov: phone ? 37 : 34, shadows: false, exposure: 1.05, minDistance: 2.4, maxDistance: 40,
        label: T('3D view of the globe, navigation satellites and the spheres of equal distance around them. Drag to rotate; drag a satellite or the gold point.', '地球と測位衛星、衛星のまわりの等しい距離の球面の 3D 図。ドラッグで回転、衛星や金色の点もドラッグできます。'),
        init(S) {
          st.flat = false; const TH = S.THREE; space(S, [-3, -5, 4]); const er = S.earth([0, 0, 0], 0.966, { tilt: -28, lon: 2.6 }); void er;
          st.un = st.sat.map((_, i) => { const c = HCOL[i], big = i < 4, o = {}; o.cr = craft(S, 0.12); o.k = S.handle([0, 0, 0], { c, r: 0.062, sphere: [[0, 0, 0], RO], onDrag: (q) => { const s = mul(unit([q.x, q.y, q.z]), RS); if (elev(st.x, s) >= LOW) { st.sat[i] = s; ctx.redraw(); } return st.hat(i); } });
            o.dish = put(S, S.scene, new TH.SphereGeometry(1, 56, 14, 0, TAU, 0, 0.262), glow(S, c, big ? 0.085 : 0.03, TH.DoubleSide)); o.dish.renderOrder = 4; o.dish.raycast = () => {}; o.ring = S.tube([[0, 0, 0], [0, 0, 1], [0, 1, 0]], { c, r: big ? 0.0115 : 0.006, glow: 0.9, closed: true, segments: 150, radial: 8 }); o.ray = S.polyline([[0, 0, 0], [0, 0, 1]], { c, opacity: big ? 0.75 : 0.4, w: big ? 1.8 : 1.2 }); o.lb = big ? S.label(String(i + 1), [0, 0, 0], { small: true, c }) : null; return o; });
          st.hat = (i) => { const p = mul(st.sat[i], 1 / RE); return add(p, mul(unit(p), 0.24)); };
          st.kx = S.handle([0, 0, 1], { c: G.gold, r: 0.042, sphere: [[0, 0, 0], 1], onDrag: (q) => { const p = unit([q.x, q.y, q.z]); if (st.sat.filter((s, i) => i < st.pp.n && elev(mul(p, RE), s) >= LOW).length >= 3) { st.x = mul(p, RE); ctx.redraw(); } return mul(st.x, 1 / RE); } }); st.ly = S.label(T('you', 'あなた'), [0, 0, 0], { small: true, c: G.gold });
        },
        update(S) {
          const TH = S.THREE, Y = new TH.Vector3(0, 1, 0), W = new TH.Vector3(); const x = mul(st.x, 1 / RE); st.kx.at(mul(x, 1.004)); st.ly.set(add(mul(x, 1.05), [0.07, -0.02, -0.12]));
          const max = Math.max(...st.sat.map((s, i) => (st.pp.up[i] ? len(sub(s, st.x)) / RE : 0))) + 0.3;
          st.pose = () => { const { up: on, e: er, n: nn } = st.pp; st.un.forEach((o, i) => {
            const have = i < nn, ok = on[i], p = mul(st.sat[i], 1 / RE), full = len(sub(p, x)) + (KX * C * er) / RE, r = Math.min(full, max * st.f), d = len(p), cs = (1 + d * d - r * r) / (2 * d); o.cr.visible = have; o.k.enable(have); o.lb?.show(have); if (!have) { o.dish.visible = o.ring.visible = o.ray.visible = false; return; }
            o.cr.face(p, [0, 0, 0]); o.k.at(st.hat(i)); o.lb?.set(add(st.hat(i), [0.1, 0, 0.06])); o.dish.visible = ok; o.dish.position.set(...p); o.dish.scale.setScalar(Math.max(r, 0.01)); o.dish.quaternion.setFromUnitVectors(Y, W.set(...p).negate().normalize()); o.ray.visible = ok; o.ray.update([p, add(p, mul(unit(sub(x, p)), Math.min(r, len(sub(p, x)))))]);
            const cut = ok && Math.abs(cs) < 1; o.ring.visible = cut; if (cut) { const [a, b, c] = local(p), sn = Math.sqrt(1 - cs * cs); o.ring.update(L.seq(72, (k) => { const t = (k / 72) * TAU; return add(mul(c, cs * 1.002), add(mul(a, sn * 1.002 * Math.cos(t)), mul(b, sn * 1.002 * Math.sin(t)))); })); } }); S.invalidate(); };
          st.pose();
        },
        fallback() { st.flat = true; st.capA(); st.bar.style.display = 'none'; flatDraw(); },
      });
    },
  };

  /* ================= 2. good and bad skies (3D) ================= */
  const U = 0.1, DR = 26, SKY = [[12, 63], [176, 36], [262, 74], [96, 44], [140, 21], [318, 27], [226, 47], [52, 17], [353, 20]], CAP = 34;
  D['gn-dop'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, phone = (ctx.host.clientWidth || 900) < 560, mask = clamp(v.mask, 0, 60), sig = clamp(v.sig, 0.5, 10), kind = Math.round(clamp(v.place, 0, 2)); frame(ctx); st.sky ??= SKY.map((p) => p.slice());
      const on = seen(st.sky, kind, mask), dirs = st.sky.map(([a, e]) => aim(a, e)), d = dop(dirs.filter((_, i) => on[i])), m = on.filter(Boolean).length;
      (st.capA = () => { const flat = st.flat || isFlat(); L.setText(st.cap1, flat ? T(tx`The error cloud from above (left) and from the side, facing north (right), in meters. The outline is one standard deviation.`, tx`誤差の雲を、真上から（左）と、北を向いて横から（右）見た図です。単位はメートル、輪郭は標準偏差 1 つ分です。`)
        : T(tx`You stand with a phone in the middle. Teal lines: signals that arrive. Red lines stop at a wall or lie below the mask angle. The gold cloud is the error of the fix, one standard deviation at true scale. Drag a satellite across the sky.`, tx`中央に、スマートフォンを持ったあなたが立っています。青緑の線は届く信号です。赤い線は壁で止まるか、マスク角より下にあります。金色の雲は測位の誤差で、標準偏差 1 つ分を本当の縮尺で描いています。衛星は空の上でドラッグできます。`)); })();
      L.setText(st.cap2, T(tx`The whole sky: overhead in the middle, the horizon at the edge. Shaded areas are blocked. Drag the points.`, tx`空全体の図です。中央が真上、縁が地平線で、色のついた部分はさえぎられています。点をドラッグできます。`));
      L.setText(st.cap3, T(tx`Dilution of precision when everything below the mask angle is ignored. It climbs in jumps, one for each satellite lost. Drag the point.`, tx`マスク角より低い衛星を使わないときの精度低下率です。衛星を 1 機失うたびに跳ね上がります。点をドラッグできます。`));
      { st.g2.replaceChildren(); const f = L.fig(st.g2, { x: [-1.18, 1.18], y: [-1.15, 1.15], equal: true, axes: false, grid: false, maxH: 320 }), rr = (e) => (90 - e) / 90, P = (a, e) => [Math.sin(rad(a)) * rr(e), Math.cos(rad(a)) * rr(e)]; if (mask > 0 || kind) f.poly(L.seq(361, (i) => P(i, 0)).concat(L.seq(1441, (i) => P(360 - i / 4, Math.max(mask, skyline(kind, 360 - i / 4))))), { c: 'muted', fo: 0.42, nostroke: true, w: 0 });
        for (const e of [0, 30, 60]) f.circle(0, 0, rr(e), { c: 'muted', w: 1 }); [['N', '北', 0], ['E', '東', 90], ['S', '南', 180], ['W', '西', 270]].forEach(([a, b, az]) => f.text(1.09 * Math.sin(rad(az)), 1.09 * Math.cos(rad(az)), T(a, b), { small: true, dy: 4, layer: 'main' })); [30, 60].forEach((e) => f.text(0, rr(e), `${e}°`, { small: true, dy: -3, layer: 'main' }));
        st.sky.forEach(([a, e], i) => { const p = P(a, e); f.handle(p[0], p[1], { c: on[i] ? 'c3' : 'c2', r: 7, label: T(`satellite ${i + 1}`, `衛星 ${i + 1}`), bounds: [-1, 1, -1, 1], onDrag: (x, y) => { st.sky[i] = [mod(deg(Math.atan2(x, y)), 360), clamp(90 - 90 * Math.hypot(x, y), 1, 90)]; ctx.redraw(); } }); }); }
      { st.g3.replaceChildren(); const at = (k) => dop(dirs.filter((_, i) => seen([st.sky[i]], kind, k)[0]))?.p ?? NaN, top = 12, f = L.fig(st.g3, { x: [0, 60], y: [0, top], aspect: 0.86, maxH: 320, xlabel: T('mask angle (°)', 'マスク角（°）'), ylabel: T('PDOP', 'PDOP') }), c = L.seq(121, (i) => [i / 2, at(i / 2)]); const end = c.find((p) => !(p[1] < 1e6)); if (end) { f.rect(end[0], 0, 60 - end[0], top, { c: 'muted', fo: 0.14, nostroke: true, layer: 'under' }); if (end[0] < 44) f.text((60 + end[0]) / 2, top * 0.55, T('no fix', '測位できない'), { small: true, layer: 'main' }); } f.line(c.map(([x, y]) => [x, y < top * 1.4 ? y : NaN]), { c: 'c1', w: 2.6 }); f.handle(mask, clamp(d?.p ?? top, 0, top), { c: 'hl', axis: 'x', bounds: [0, 60, 0, top], label: T('mask angle', 'マスク角'), onDrag: (x) => ctx.set('mask', 5 * Math.round(x / 5)) }); }
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c3', label: T('in use', '使っている衛星'), kind: 'dot' }, { c: 'c2', label: T('blocked or below the mask', 'さえぎられた、またはマスク角より下'), kind: 'dot' }, { c: 'muted', label: T('blocked sky', '見えない空'), kind: 'fill' }]);
      ctx.readout([
        { k: T('satellites in use', '使っている衛星'), v: `\\(${m}\\)` },
        { k: 'PDOP', v: d ? `\\(${nt(d.p)}\\)` : T('no fix', '測位できない'), tone: 'key' },
        { k: T('expected error of the position', '位置の誤差の目安'), v: d ? `\\(${nt(sig * d.p, 1)}\\ \\mathrm{m}\\)` : T('none', 'なし'), tone: d && d.p < 3 ? 'good' : 'warn' },
        { k: T('on the map', '水平方向'), v: d ? `\\(${nt(sig * d.h, 1)}\\ \\mathrm{m}\\)` : T('none', 'なし') },
        { k: T('in height', '高さ方向'), v: d ? `\\(${nt(sig * d.v, 1)}\\ \\mathrm{m}\\)` : T('none', 'なし') },
      ], !d ? T('Fewer than four usable directions: position and clock cannot be found together.', '使える方向が 4 つに足りないので、位置と時計を同時に求めることができません。') : d.p > 6 ? T('The satellites crowd together, so small errors of range turn into large errors of place.', '衛星が固まっているので、距離の小さな誤差が位置の大きな誤差になります。') : d.v > d.h ? T('Height is the weak side: there are satellites above you but none below.', '弱いのは高さです。衛星は上にはありますが、下には 1 機もないからです。') : T('Here the map suffers more than the height, because a whole side of the sky is missing.', 'ここでは高さよりも水平方向の誤差が大きくなります。空の片側が見えないからです。'));
      st.pp = { on, d, sig, kind, dirs, mask };
      const flatDraw = () => { st.v3.replaceChildren(); const R = d ? clamp(1.5 * sig * Math.max(d.h, d.v), 4, 40) : 10, f = L.fig(st.v3, { x: [-2.2 * R, 2.2 * R], y: [-1.15 * R, 1.15 * R], equal: true, maxH: 360, xlabel: T('meters', 'メートル') }); if (d) { const el = (a, b, c, o) => { const t = (a + b) / 2, q = Math.hypot((a - b) / 2, c), th = 0.5 * Math.atan2(2 * c, a - b), l1 = sig * Math.sqrt(t + q), l2 = sig * Math.sqrt(Math.max(0, t - q)); f.poly(L.seq(72, (i) => { const s = (i / 72) * TAU, X = l1 * Math.cos(s), Z = l2 * Math.sin(s); return [o + X * Math.cos(th) - Z * Math.sin(th), X * Math.sin(th) + Z * Math.cos(th)]; }), { c: 'hl', fo: 0.3, w: 2 }); f.dot(o, 0, { c: 'ink', r: 4 }); }; el(d.Q[0][0], d.Q[1][1], d.Q[0][1], -1.1 * R); el(d.Q[0][0], d.Q[2][2], d.Q[0][2], 1.1 * R); } f.text(-1.1 * R, R, T('from above', '上から'), { small: true, layer: 'main' }); f.text(1.1 * R, R, T('from the side', '横から'), { small: true, layer: 'main' }); };
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.98 : 0.58, maxH: 540, camera: phone ? [1.7, -9.3, 4.9] : [1.35, -6.9, 3.5], target: phone ? [0, 0, 0.95] : [0, 0, 0.98], fov: 36, minDistance: 1.5, maxDistance: 26,
        label: T('3D scene: a person with a phone, buildings, satellites on the dome of the sky and the error ellipsoid of the fix. Drag to rotate; drag a satellite.', 'スマートフォンを持つ人、建物、空の丸天井の上の衛星、測位の誤差楕円体の 3D 図。ドラッグで回転、衛星もドラッグできます。'),
        init(S) {
          st.flat = false; const TH = S.THREE, fb = S.noise.fbm3; S._floorZ = -0.08; const RG = (DR + 2) * U;
          const grass = S.canvasTexture(640, 640, (u, w) => { const n = fb(u * 60, w * 60, 1, 5), q = fb(u * 7, w * 7, 4, 4), k = 0.84 + 0.4 * (n - 0.5); return [118 * k + 30 * (q - 0.5), 148 * k + 12 * (q - 0.5), 84 * k]; });
          const pave = S.canvasTexture(640, 640, (u, w) => { const x = (u - 0.5) * 2 * (DR + 2), y = (w - 0.5) * 2 * (DR + 2), n = fb(u * 160, w * 160, 2, 4), a = Math.abs(x); let c = [96, 98, 102]; if (a > 4.2) c = [176, 172, 164]; else if (a > 3.95) c = [140, 138, 134]; else if (a < 0.09 && mod(y, 6) < 3) c = [232, 230, 220]; if (a > 4.2 && (mod(x, 1.5) < 0.05 || mod(y, 1.5) < 0.05)) c = [150, 146, 140]; const k = 0.9 + 0.22 * (n - 0.5) * 2; return c.map((e) => e * k); });
          const disc = (tex) => { const m = part(S, S.scene, new TH.CylinderGeometry(RG, RG, 0.08, 96).rotateX(PI / 2), S.mat('#b9b2a2', { rough: 0.95, coat: 0 }), [0, 0, -0.045]); void m; const t = part(S, S.scene, new TH.CircleGeometry(RG, 96), S.mat('#ffffff', { map: tex, rough: 0.96, coat: 0 }), [0, 0, 0]); t.castShadow = false; return t; }; st.gr = [disc(grass), disc(pave)]; st.gr[1].position.z = 0.002;
          const face = (base, glass, nx, nz) => S.canvasTexture(384, 384, (u, w) => { const a = mod(u * nx, 1), b = mod(w * nz, 1), r = Math.floor(u * nx) * 7 + Math.floor(w * nz) * 13, g = 0.94 + 0.12 * (fb(u * 40, w * 40, 3, 3) - 0.5); if (w < 0.06) return base.map((c) => c * 0.62); if (a > 0.24 && a < 0.76 && b > 0.24 && b < 0.8) { const t = 0.7 + 0.5 * ((r * 0.377) % 1) + 0.25 * (b - 0.5); return Math.abs(a - 0.5) < 0.018 ? base.map((c) => c * 0.86) : glass.map((c) => c * t); } if (b > 0.17 && b < 0.23 && a > 0.2 && a < 0.8) return base.map((c) => Math.min(255, c * 1.1)); return base.map((c) => c * g); });
          const tone = [[203, 178, 150], [186, 120, 96], [212, 206, 194], [168, 158, 146], [196, 152, 118], [176, 184, 190]], pane = [92, 116, 138]; st.town = BOX.map((list, k) => { const g = new TH.Group(); S.add(g); list.forEach(([x0, x1, y0, y1, h], i) => { const c = tone[(i + 2 * k) % 6], nz = Math.round(h / 3.3), mx = S.mat('#ffffff', { map: face(c, pane, Math.round((y1 - y0) / 3), nz), rough: 0.7, coat: 0.1 }), my = S.mat('#ffffff', { map: face(c, pane, Math.round((x1 - x0) / 3), nz), rough: 0.7, coat: 0.1 }), hz = h * U, cx = ((x0 + x1) / 2) * U, cy = ((y0 + y1) / 2) * U, wx = (x1 - x0) * U, wy = (y1 - y0) * U;
            for (const s of [-1, 1]) { part(S, g, new TH.PlaneGeometry(wy, hz), mx, [cx + (s * wx) / 2, cy, hz / 2], [PI / 2, (s * PI) / 2, 0]); part(S, g, new TH.PlaneGeometry(wx, hz), my, [cx, cy + (s * wy) / 2, hz / 2], [PI / 2, s > 0 ? PI : 0, 0]); } const rf = S.mat('#8d8a86', { rough: 0.85, coat: 0 }); part(S, g, new TH.BoxGeometry(wx + 0.05, wy + 0.05, 0.05), rf, [cx, cy, hz - 0.01]); part(S, g, new TH.BoxGeometry(wx * 0.24, wy * 0.2, 0.14), S.mat('#b4b0a8', { rough: 0.8, coat: 0 }), [cx + wx * 0.12, cy - wy * 0.14, hz + 0.07]); }); return g; });
          { const g = (st.trees = new TH.Group()); S.add(g); const leaf = [S.mat('#4d7a3c', { rough: 0.9, coat: 0 }), S.mat('#5f8a43', { rough: 0.9, coat: 0 })], bark = S.mat('#6d5640', { rough: 0.9, coat: 0 }), geo = new TH.SphereGeometry(1, 24, 16), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.78 + 0.45 * S.noise.noise3(x * 2.5 + 9, y * 2.5 + 9, z * 2.5 + 9); p.setXYZ(i, x * k, y * k, z * k); } geo.computeVertexNormals(); for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU + 0.21 * Math.sin(5 * i), r = (22.6 + 2.8 * Math.sin(i * 2.7)) * U, h = 0.3 + 0.12 * Math.sin(i * 1.9), x = r * Math.cos(a), y = r * Math.sin(a); part(S, g, new TH.CylinderGeometry(0.018, 0.03, h * 0.6, 8).rotateX(PI / 2), bark, [x, y, h * 0.3]); for (let k = 0; k < 2; k++) part(S, g, geo, leaf[(i + k) % 2], [x, y, h * (0.75 + 0.3 * k)], [i, k, 0]).scale.setScalar(h * (0.42 - 0.1 * k)); } }
          { const g = new TH.Group(); S.add(g); g.scale.setScalar(U); const skin = S.mat('#c98f6b', { rough: 0.6, coat: 0 }), coat = S.mat('#2f5f8f', { rough: 0.85, coat: 0 }), jean = S.mat('#2b3444', { rough: 0.9, coat: 0 }), hair = S.mat('#33241b', { rough: 0.8, coat: 0 }), cap = (r, h, m, p, rot) => part(S, g, new TH.CapsuleGeometry(r, h, 6, 16).rotateX(PI / 2), m, p, rot); cap(0.095, 0.66, jean, [-0.11, 0, 0.43]); cap(0.095, 0.66, jean, [0.11, 0, 0.43]); const t = cap(0.19, 0.4, coat, [0, 0, 1.13]); t.scale.set(1.12, 0.78, 1); cap(0.055, 0.1, skin, [0, 0, 1.5]); part(S, g, new TH.SphereGeometry(0.125, 24, 18), skin, [0, -0.015, 1.65]).scale.set(0.9, 1, 1.12); part(S, g, new TH.SphereGeometry(0.133, 24, 14, 0, TAU, 0, PI * 0.52).rotateX(PI / 2), hair, [0, 0.02, 1.67], [-0.35, 0, 0]); cap(0.052, 0.26, coat, [-0.25, -0.08, 1.2], [0.5, 0, 0]); cap(0.052, 0.26, coat, [0.25, -0.08, 1.2], [0.5, 0, 0]); cap(0.045, 0.22, skin, [-0.15, -0.26, 1.18], [1.7, 0, 0.5]); cap(0.045, 0.22, skin, [0.15, -0.26, 1.18], [1.7, 0, -0.5]); part(S, g, new TH.BoxGeometry(0.1, 0.012, 0.19), S.mat('#11151b', { rough: 0.2, coat: 1 }), [0, -0.41, 1.28], [-0.6, 0, 0]); }
          for (const e of [0, 30, 60]) S.polyline(ringPts(DR * U * Math.cos(rad(e)), 96).map((p) => [p[0], p[1], DR * U * Math.sin(rad(e)) + 0.004]), { c: 'muted', opacity: e ? 0.42 : 0.8, w: 1.2 }); for (let k = 0; k < 4; k++) S.polyline(L.seq(61, (i) => { const t = (i / 60) * PI, a = (k * PI) / 4; return [DR * U * Math.cos(t) * Math.cos(a), DR * U * Math.cos(t) * Math.sin(a), DR * U * Math.sin(t)]; }), { c: 'muted', opacity: 0.28, w: 1 });
          [['N', '北', 0, 1], ['E', '東', 1, 0], ['S', '南', 0, -1], ['W', '西', -1, 0]].forEach(([a, b, x, y]) => S.label(T(a, b), [x * DR * U * 1.05, y * DR * U * 1.05, 0.05], { small: true, align: 'middle' }));
          st.ok = S.lines([], { c: 'c3', opacity: 0.95, w: 2.2 }); st.no = S.lines([], { c: '#c9503f', opacity: 0.75, w: 1.6 });
          st.sc = st.sky.map(() => craft(S, 0.085)); st.sk = st.sky.map((_, i) => S.handle([0, 0, 0], { c: 'c3', r: 0.062, sphere: [[0, 0, 0], DR * U], onDrag: (q) => { const p = [q.x, q.y, Math.max(q.z, 0.06)]; st.sky[i] = [mod(deg(Math.atan2(p[0], p[1])), 360), clamp(deg(Math.asin(clamp(p[2] / len(p), 0, 1))), 1, 90)]; ctx.redraw(); return st.hat(i); } }));
          { const g = (st.bl = new TH.Group()), m = new TH.Mesh(new TH.SphereGeometry(1, 56, 36), S.mat('hl', { opacity: 0.3, rough: 0.35, coat: 0.3 })); m.castShadow = false; m.renderOrder = 5; g.add(m); for (const h of [(a) => [Math.cos(a), Math.sin(a), 0], (a) => [Math.cos(a), 0, Math.sin(a)], (a) => [0, Math.cos(a), Math.sin(a)]]) g.add(S.polyline(L.seq(65, (i) => h((i / 64) * TAU)), { c: 'hl', opacity: 0.9, w: 1.6, add: false })); g.matrixAutoUpdate = false; S.add(g); }
          st.hat = (i) => { const [a, e] = st.sky[i]; return mul(aim(a, e), DR * U + 0.17); };
        },
        update(S) {
          const TH = S.THREE, c = st.pp, eye = [0, 0, EYE * U]; st.town.forEach((g, i) => { g.visible = i === c.kind; }); st.trees.visible = c.kind < 2; st.gr[0].visible = c.kind < 2; st.gr[1].visible = c.kind === 2; const ok = [], no = [];
          c.dirs.forEach((u, i) => { const p = mul(u, DR * U); st.sc[i].face(p, eye); st.sk[i].at(st.hat(i)); st.sk[i].setColour(c.on[i] ? 'c3' : 'c2'); if (c.on[i]) ok.push([p, eye]); else { const [az, el] = st.sky[i], hide = el <= skyline(c.kind, az); let end = eye; if (hide) { let t = 1e9; for (const [x0, x1, y0, y1, h] of BOX[c.kind]) { const q = [[u[0], x0, x1], [u[1], y0, y1], [u[2], -EYE, h - EYE]]; let a = 0, b = 1e9; for (const [d2, lo, hi] of q) { if (Math.abs(d2) < 1e-12) continue; a = Math.max(a, Math.min(lo / d2, hi / d2)); b = Math.min(b, Math.max(lo / d2, hi / d2)); } if (b > a) t = Math.max(t === 1e9 ? 0 : t, b); } if (t < 1e9) end = add(eye, mul(u, t * U)); } if (len(end) < DR * U) no.push([p, end]); } });
          st.ok.update(ok); st.no.update(no);
          st.bl.visible = !!c.d; if (c.d) { const e = eig(c.d.Q.slice(0, 3).map((r) => r.slice(0, 3))), ax = e.map((q) => new TH.Vector3(...mul(q.v, Math.min(CAP, c.sig * Math.sqrt(Math.max(q.l, 1e-12))) * U))); if (ax[0].clone().cross(ax[1]).dot(ax[2]) < 0) ax[2].negate(); st.bl.matrix.makeBasis(...ax).setPosition(...eye); st.bl.matrixWorldNeedsUpdate = true; } S.invalidate();
        },
        fallback() { st.flat = true; st.capA(); flatDraw(); },
      });
      if (!st.sc && (st.flat || isFlat())) flatDraw();
    },
  };

  /* ================= 3. clocks in orbit (3D) ================= */
  const RB = 0.44, KM = RB / RE, OX = -2.15, DX = 3.55, DZ = 0.35, DRR = 1.42, TURN = 60;
  D['gn-clocks'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, phone = (ctx.host.clientWidth || 900) < 560, a = clamp(v.a, 6600, 45000); frame(ctx); if (st.hSet !== v.hrs) { st.hrs = clamp(v.hrs, 0, 24); st.hSet = v.hrs; }
      const r = rate(a), P = { height: perDay(r.height), speed: perDay(r.speed), net: perDay(r.net) };
      (st.capA = () => { const flat = st.flat || isFlat(); L.setText(st.cap1, flat ? T(tx`The dial shows how far the orbiting clock has moved ahead of a clock on the ground, in microseconds. Blue: the part lost by speed. Orange: the part gained by height. Gold: the sum.`, tx`文字盤は、軌道の時計が地上の時計よりどれだけ進んだかをマイクロ秒で示します。青は速さによる遅れ、オレンジは高さによる進み、金色はその合計です。`)
        : T(tx`Left: a satellite on its orbit, at true scale; drag the gold knob to change the height. Right: how far its clock has moved ahead of one on the ground, in microseconds. Blue arc: lost by speed. Orange arc: gained by height. Gold hand: the sum.`, tx`左：軌道を回る衛星です。軌道と地球の比は実際どおりで、金色のつまみで高さを変えられます。右：衛星の時計が地上の時計よりどれだけ進んだかをマイクロ秒で示します。青い弧は速さによる遅れ、オレンジの弧は高さによる進み、金色の針はその合計です。`)); })();
      L.setText(st.cap2, T(tx`Gain per day against the radius of the orbit. The two effects cancel at one height. Drag the point.`, tx`軌道の半径と、1 日あたりの進みです。ある高さで 2 つの効果が打ち消し合います。点をドラッグできます。`));
      L.setText(st.cap3, T(tx`Error of a distance measured with a clock that nobody corrects. Drag the point.`, tx`時計を直さないまま測った距離の誤差です。点をドラッグできます。`));
      const setH = (x) => { st.hrs = clamp(x, 0, 24); st.hSet = Math.round(2 * st.hrs) / 2; ctx.set('hrs', st.hSet, true); st.tick(); };
      { st.g2.replaceChildren(); const f = L.fig(st.g2, { x: [6.4, 45], y: [-36, 62], aspect: 0.8, maxH: 320, xlabel: T('orbit radius (thousand km)', '軌道の半径（千 km）'), ylabel: T('µs a day', '1 日あたり µs') }), cv = (k) => L.sample(6.4, 45, 160, (x) => perDay(rate(1000 * x)[k])); f.hline(0, { c: 'muted', w: 1.2 }); f.vline(cancel / 1000, { c: 'muted', w: 1.2, dash: '3 4' }); f.vline(26.56, { c: 'muted', w: 1.2, dash: '3 4' }); f.text(26.56, -32, 'GPS', { small: true, anchor: 'start', dx: 5, layer: 'main' }); f.text(cancel / 1000, -32, '9545 km', { small: true, anchor: 'start', dx: 5, layer: 'main' }); f.line(cv('height'), { c: 'c2', w: 2 }); f.line(cv('speed'), { c: 'c1', w: 2 }); f.line(cv('net'), { c: 'hl', w: 3 }); f.handle(a / 1000, P.net, { c: 'hl', axis: 'x', bounds: [6.6, 45, -36, 62], label: T('orbit radius', '軌道の半径'), onDrag: (x) => ctx.set('a', 10 * Math.round(100 * x)) }); }
      { st.g3.replaceChildren(); const end = drift(a, 24), top = Math.max(2, 1.12 * Math.abs(end)), f = (st.f3 = L.fig(st.g3, { x: [0, 24], y: end >= 0 ? [0, top] : [-top, 0], aspect: 0.8, maxH: 320, xlabel: T('hours without correction', '直さない時間（時間）'), ylabel: T('range error (km)', '距離の誤差（km）') })); f.line([[0, 0], [24, end]], { c: 'hl', w: 3 }); f.handle(st.hrs, drift(a, st.hrs), { c: 'hl', axis: 'x', bounds: [0, 24, -top, top], label: T('hours', '時間'), onDrag: (x) => { st.anim?.pause(); setH(x); } }); st.ui = f.layers.ui.lastElementChild; }
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('speed', '速さ') }, { c: 'c2', label: T('height', '高さ') }, { c: 'hl', label: T('both together', '合計') }]);
      const T0 = period(a), hm = `${Math.floor(Math.round(T0 * 60) / 60)} h ${Math.round(T0 * 60) % 60} min`;
      st.info = () => ctx.readout([
        { k: T('speed', '速さ'), v: `\\(${nt(speed(a), 2)}\\ \\mathrm{km/s}\\)` },
        { k: T('one orbit', '1 周'), v: T(hm, hm.replace(' h ', ' 時間 ').replace(' min', ' 分')) },
        { k: T('speed, height', '速さ、高さ'), v: `\\(${nt(P.speed, 1)},\\ +${nt(P.height, 1)}\\ \\mu\\mathrm{s/d}\\)` },
        { k: T('gain per day', '1 日の進み'), v: `\\(${nt(P.net, 1)}\\ \\mu\\mathrm{s}\\)`, tone: 'key' },
        { k: T(`range error after ${nt(st.hrs, 1)} h`, `${nt(st.hrs, 1)} 時間後の距離の誤差`), v: `\\(${nt(drift(a, st.hrs), 2)}\\ \\mathrm{km}\\)`, tone: 'warn' },
      ], Math.abs(P.net) < 0.4 ? T('Here speed and height cancel, and the clock keeps pace with the ground.', 'ここでは速さと高さの効果が打ち消し合い、時計は地上と同じ速さで進みます。') : P.net < 0 ? T('Low and fast: speed wins, and the clock falls behind.', '低くて速い軌道では速さの効果が勝ち、時計は遅れます。') : T('High up, height wins, and the clock runs ahead.', '高いところでは高さの効果が勝ち、時計は進みます。'));
      st.tick = () => { const f = st.f3, X = f.X(st.hrs), Y = f.Y(drift(st.pp.a, st.hrs)); st.ui?.querySelectorAll('circle').forEach((c) => { c.setAttribute('cx', X); c.setAttribute('cy', Y); }); st.info(); st.pose?.(); };
      st.pp = { a, P, T0 }; if (!st.anim) st.anim = L.animator(st.bar, (dt) => { if (dt) setH(st.hrs + 2.2 * dt > 24 ? 0 : st.hrs + 2.2 * dt); }, { autoplay: false, playLabel: T('Run for a day', '1 日進める') });
      const ang = (us) => PI / 2 - (us / TURN) * TAU;
      const flatDraw = () => { st.v3.replaceChildren(); const f = L.fig(st.v3, { x: [-2.6, 2.6], y: [-1.32, 1.32], equal: true, axes: false, grid: false, maxH: 380 }); f.circle(0, 0, 1.15, { c: 'muted', w: 2 }); for (let k = 0; k < 60; k += 5) { const t = ang(k), q = k % 10 ? 1.08 : 1.03; f.seg([q * Math.cos(t), q * Math.sin(t)], [1.15 * Math.cos(t), 1.15 * Math.sin(t)], { c: 'ink', w: k % 10 ? 1 : 2 }); if (!(k % 10)) f.text(0.9 * Math.cos(t), 0.9 * Math.sin(t), String(k), { small: true, dy: 4, layer: 'main' }); } st.pose = () => { f.clear('over'); const h = st.hrs / 24, w = [st.pp.P.speed * h, st.pp.P.height * h, st.pp.P.net * h], arc = (to, rr, c) => f.line(L.seq(61, (i) => [rr * Math.cos(ang((to * i) / 60)), rr * Math.sin(ang((to * i) / 60))]), { c, w: 5, layer: 'over' }); arc(w[1], 0.72, 'c2'); arc(w[0], 0.6, 'c1'); f.seg([0, 0], [0.98 * Math.cos(ang(w[2])), 0.98 * Math.sin(ang(w[2]))], { c: 'hl', w: 4, layer: 'over' }); f.dot(0, 0, { c: 'ink', r: 5 }); }; };
      const cam = phone ? [[-0.5, -13.2, 9.2], [-0.1, 0, -0.9]] : [[0.55, -9.9, 4.6], [0.55, 0, 0.02]];
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.98 : 0.5, maxH: 480, camera: cam[0], target: cam[1], fov: phone ? 30 : 33, shadows: false, exposure: 1.05,
        label: T('3D view of a satellite in orbit and a dial that shows how far its clock has moved ahead. Drag to rotate; drag the gold knob to change the orbit.', '軌道を回る衛星と、その時計の進みを示す文字盤の 3D 図。ドラッグで回転、金色のつまみで軌道を変えられます。'),
        init(S) {
          st.flat = false; const TH = S.THREE; space(S, [-2, -5, 4]); st.O = phone ? [0, 0, 1.2] : [OX, 0, 0]; const dc = (st.dc = phone ? [0, -1.2, -2.9] : [DX, -0.2, DZ]);
          S.earth(st.O, RB, { tilt: 23.44, lon: 2.6 }); st.ring = S.polyline(ringPts(1), { c: G.pale, opacity: 0.9, w: 2 }); const g1 = S.polyline(ringPts(26560 * KM).map((p) => add(p, st.O)), { c: G.gray, opacity: 0.55, w: 1.2 }); void g1; st.cr = craft(S, 0.11); st.va = S.arrow([0, 0, 0], [0.1, 0, 0], { c: G.blue, r: 0.018, glow: 0.8, noShadow: true }); st.lv = S.label('', [0, 0, 0], { small: true, c: G.blue }); st.la = S.label('', [0, 0, 0], { small: true });
          st.k = S.handle([0, 0, 0], { c: G.gold, r: 0.085, plane: [[0, 0, 1], st.O], onDrag: (q) => { ctx.set('a', 10 * Math.round(clamp(Math.hypot(q.x - st.O[0], q.y - st.O[1]) / KM, 6600, 45000) / 10)); return st.kat(); } });
          // the dial stands facing the first camera position
          const g = (st.dial = new TH.Group()); g.position.set(...dc); S.add(g); const w = unit(sub(cam[0], dc)); g.quaternion.setFromUnitVectors(new TH.Vector3(0, 0, 1), new TH.Vector3(...w)); { const e = unit(cross([0, 0, 1], w)), n = cross(w, e); g.quaternion.setFromRotationMatrix(new TH.Matrix4().makeBasis(new TH.Vector3(...e), new TH.Vector3(...n), new TH.Vector3(...w))); }
          const R0 = DRR, tex = S.canvasTexture(1024, 1024, (u, y) => { const X = 2 * u - 1, Y = 2 * y - 1, r2 = Math.hypot(X, Y), t = mod(PI / 2 - Math.atan2(Y, X), TAU) / TAU, m5 = Math.abs(mod(t * 12 + 0.5, 1) - 0.5) / 12, m1 = Math.abs(mod(t * 60 + 0.5, 1) - 0.5) / 60, lw = (d) => d * TAU * r2; let k = 246 - 10 * r2; if (r2 > 0.86 && r2 < 0.95 && lw(m1) < 0.0035) k = 90; if (r2 > (Math.round(t * 12) % 2 ? 0.86 : 0.82) && r2 < 0.95 && lw(m5) < 0.0095) k = 26; if (Math.abs(r2 - 0.955) < 0.003) k = 90; return [k, k * 0.985, k * 0.95]; }); const fc = put(S, g, new TH.CircleGeometry(R0, 96), new TH.MeshBasicMaterial({ map: tex, color: 0xd9d6cf })); void fc;
          const brass = S.mat('#b8bec8', { metal: 0.85, rough: 0.25 }); put(S, g, new TH.TorusGeometry(R0 * 1.02, 0.07, 24, 120), brass); put(S, g, new TH.CylinderGeometry(R0 * 1.02, R0 * 1.02, 0.26, 96, 1, true).rotateX(PI / 2), brass, [0, 0, -0.13]); put(S, g, new TH.CylinderGeometry(0.075, 0.075, 0.06, 32).rotateX(PI / 2), S.mat('#3a3f47', { metal: 0.6, rough: 0.35 }), [0, 0, 0.09]);
          const loc = (x, y, z) => { const q = new TH.Vector3(x, y, z).applyQuaternion(g.quaternion).add(g.position); return [q.x, q.y, q.z]; }; st.num = [0, 10, 20, 30, 40, 50].map((k) => { const t = ang(k); return S.label(String(k), loc(0.67 * R0 * Math.cos(t), 0.67 * R0 * Math.sin(t), 0.03), { align: 'middle', small: phone, c: '#20242b' }); }); st.num.forEach((l) => { l.el.style.textShadow = 'none'; l.el.style.background = 'none'; }); S.label(T('µs ahead of the ground', '地上の時計からの進み（µs）'), loc(0, (phone ? -1.42 : -1.27) * R0, 0), { small: true, align: 'middle' });
          st.arc = [['c1', '#3f73c9', 0.44], ['c2', '#d9692f', 0.55]].map(([, c, q]) => { const m = put(S, g, new TH.BufferGeometry(), glow(S, c, 1, TH.DoubleSide), [0, 0, 0.012]); m.to = (us) => { m.geometry.dispose(); const n = 90, p = [], ix = [], a0 = ang(0), a1 = ang(us); for (let i = 0; i <= n; i++) { const t = a0 + ((a1 - a0) * i) / n; for (const s of [q - 0.045, q + 0.045]) p.push(s * R0 * Math.cos(t), s * R0 * Math.sin(t), 0); if (i) { const b = 2 * i; ix.push(b - 2, b - 1, b, b - 1, b + 1, b); } } const ge = new TH.BufferGeometry(); ge.setAttribute('position', new TH.Float32BufferAttribute(p, 3)); ge.setIndex(ix); ge.computeVertexNormals(); m.geometry = ge; }; return m; });
          { const sh = new TH.Shape([[-0.045, -0.2], [0.045, -0.2], [0.03, 1.06], [0, 1.14], [-0.03, 1.06]].map((p) => new TH.Vector2(...p))); st.hand = put(S, g, new TH.ExtrudeGeometry(sh, { depth: 0.025, bevelEnabled: false }), S.mat('#c98a12', { metal: 0.3, rough: 0.35, glow: 0.12 }), [0, 0, 0.05]); }
        },
        update(S) {
          const c = st.pp, O = st.O, R = c.a * KM; st.ring.update(ringPts(R).map((p) => add(p, O))); st.kat = () => add(O, [R * Math.cos(-0.62), R * Math.sin(-0.62), 0]); st.k.at(st.kat()); st.la.set(add(st.kat(), [0.1, 0, -0.17]), T(`${Math.round(c.a).toLocaleString('en-US')} km`, `${Math.round(c.a).toLocaleString('en-US')} km`));
          st.pose = () => { const t = 3.75 + (TAU * st.hrs) / c.T0, p = add(O, [R * Math.cos(t), R * Math.sin(t), 0]), d = [-Math.sin(t), Math.cos(t), 0], vv = speed(c.a); st.cr.face(p, O); st.va.set(add(p, mul(d, 0.16)), mul(d, 0.13 * vv)); st.lv.set(add(p, add(mul(d, 0.3 + 0.13 * vv), [0, 0, 0.12])), `${nt(vv, 1)} km/s`); const h = st.hrs / 24; st.arc[0].to(c.P.speed * h); st.arc[1].to(c.P.height * h); st.hand.rotation.z = ang(c.P.net * h) - PI / 2; S.invalidate(); };
          st.tick();
        },
        fallback() { st.flat = true; st.capA(); flatDraw(); st.tick(); },
      });
      if (!st.pose) st.info();
    },
  };
})();
