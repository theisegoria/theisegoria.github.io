/* Rainbows and halos: light through a water drop, the bow in the sky, and light through an ice crystal.
 * Angles in degrees at the interface, radians inside. Refractive indices: R. Stull, Practical Meteorology, table 22-1. */
(() => {
  'use strict';
  const L = window.Lab, { clamp, T } = L, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, rad = (d) => (d * PI) / 180, deg = (x) => (x * 180) / PI;
  const nt = (x, d = 2) => (Number.isFinite(x) ? Number(x.toFixed(d)).toFixed(d) : '\\infty');
  const add = (a, b) => a.map((x, i) => x + b[i]), sub = (a, b) => a.map((x, i) => x - b[i]), mul = (a, k) => a.map((x) => x * k), dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = (a) => Math.sqrt(dot(a, a)), unit = (a) => mul(a, 1 / (norm(a) || 1));

  /* ================= models ================= */
  const LAM = [0.4, 0.45, 0.5, 0.55, 0.6, 0.65, 0.7];
  const NW = [1.3446, 1.3406, 1.3378, 1.3357, 1.334, 1.3326, 1.3315], NI = [1.3192, 1.3155, 1.3128, 1.3108, 1.3092, 1.3078, 1.3067];
  const interp = (tab) => (l) => { const t = clamp((l - 0.4) / 0.05, 0, 6), i = Math.min(5, Math.floor(t)); return tab[i] + (tab[i + 1] - tab[i]) * (t - i); };
  const nWater = interp(NW), nIce = interp(NI);
  // the drop: entry height b (drop radius 1), index n, k inner reflections; total deflection in radians
  const deflect = (b, n, k) => { const i = Math.asin(clamp(b, -1, 1)), r = Math.asin(clamp(b / n, -1, 1)); return 2 * (i - r) + k * (PI - 2 * r); };
  const fromAnti = (d) => { const m = ((d % TAU) + TAU) % TAU; return Math.abs(m - PI); };      // angle from the point opposite the Sun
  const bowAngle = (b, n, k) => fromAnti(deflect(Math.abs(b), n, k));
  const bowI = (n, k) => Math.acos(Math.sqrt((n * n - 1) / (k * (k + 2))));                         // angle of incidence of the turning ray
  const bow = (n, k) => bowAngle(Math.sin(bowI(n, k)), n, k);
  // unpolarized Fresnel reflectance at incidence i from index 1 into n
  const fres = (i, n) => { const r = Math.asin(Math.sin(i) / n); if (i < 1e-6) return ((n - 1) / (n + 1)) ** 2; const s = Math.sin(i - r) / Math.sin(i + r), p = Math.tan(i - r) / Math.tan(i + r); return (s * s + p * p) / 2; };
  const through = (b, n, k) => { const R = fres(Math.asin(clamp(Math.abs(b), 0, 0.99999)), n); return (1 - R) ** 2 * R ** k; };
  // the ray in its plane: far point, entry, reflections, exit, far point
  function path(b, n, k, L0 = 3, L1 = 4) {
    const s = b < 0 ? -1 : 1, i = Math.asin(Math.abs(b)), r = Math.asin(Math.abs(b) / n), P = [[-L0, Math.abs(b)]]; let f = PI - i;
    for (let j = 0; j <= k + 1; j++) { P.push([Math.cos(f), Math.sin(f)]); f -= PI - 2 * r; }
    const d = -deflect(Math.abs(b), n, k), e = P[P.length - 1]; P.push([e[0] + L1 * Math.cos(d), e[1] + L1 * Math.sin(d)]);
    return P.map(([x, y]) => [x, s * y]);
  }
  // color of light: fits to the CIE 1931 color matching functions by Wyman, Sloan and Shirley (2013), then linear sRGB
  const g2 = (l, m, a, b) => Math.exp(-0.5 * ((l - m) / (l < m ? a : b)) ** 2);
  const xyz = (l) => { l *= 1000; return [1.056 * g2(l, 599.8, 37.9, 31) + 0.362 * g2(l, 442, 16, 26.7) - 0.065 * g2(l, 501.1, 20.4, 26.2), 0.821 * g2(l, 568.8, 46.9, 40.5) + 0.286 * g2(l, 530.9, 16.3, 31.1), 1.217 * g2(l, 437, 11.8, 36) + 0.681 * g2(l, 459, 26, 13.8)]; };
  const toRGB = ([X, Y, Z]) => [3.2406 * X - 1.5372 * Y - 0.4986 * Z, -0.9689 * X + 1.8758 * Y + 0.0415 * Z, 0.0557 * X - 0.204 * Y + 1.057 * Z];
  const gam = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.max(v, 0) ** (1 / 2.4) - 0.055);
  const to8 = (c) => c.map((v) => Math.round(255 * clamp(gam(Math.max(0, v)), 0, 1)));
  const WL = L.seq(31, (i) => 0.4 + i * 0.01), WRGB = WL.map((l) => toRGB(xyz(l))), WSUM = [0, 1, 2].map((j) => WRGB.reduce((s, c) => s + c[j], 0));
  function lamRGB(l) { const c = toRGB(xyz(Math.min(l, 0.65))), lo = Math.min(...c), m = c.map((v) => (l > 0.59 ? Math.max(0, v) : v - Math.min(0, lo))), hi = Math.max(...m), edge = l < 0.42 ? 0.55 + 22 * (l - 0.4) : l > 0.68 ? 1 - 14 * (l - 0.68) : 1; return m.map((v) => (v / hi) * clamp(edge, 0.4, 1)); }
  // brightness of a rain curtain against the angle from the antisolar point, for one color, averaged over the Sun's disc
  const BIN = 0.1, NB = 1800, SUN = 0.53;
  function profile(n, k, N = 6000, sun = SUN) {
    const h = new Float64Array(NB);
    for (let j = 0; j < N; j++) { const b = Math.sqrt((j + 0.5) / N), q = Math.min(NB - 1, Math.floor(deg(bowAngle(b, n, k)) / BIN)); h[q] += through(b, n, k) / N; }
    for (let q = 0; q < NB; q++) h[q] /= 2 * (Math.cos(rad(q * BIN)) - Math.cos(rad((q + 1) * BIN)));
    if (!sun) return h;
    const m = Math.round(sun / 2 / BIN), w = [], out = new Float64Array(NB); let W = 0; for (let j = -m; j <= m; j++) { const a = Math.sqrt(Math.max(0.02, 1 - ((j * BIN) / (sun / 2)) ** 2)); w.push(a); W += a; }
    for (let q = 0; q < NB; q++) { let s = 0; for (let j = -m; j <= m; j++) s += w[j + m] * h[clamp(q + j, 0, NB - 1)]; out[q] = s / W; }
    return out;
  }
  let skyTab = null;
  // the same for sunlight: linear rgb for every bin, white when all colors are equally strong
  function skyProfile() {
    if (skyTab) return skyTab; const t = L.seq(3, () => new Float64Array(NB));
    WL.forEach((l, i) => { const a = profile(nWater(l), 1, 2600), b = profile(nWater(l), 2, 2600); for (let q = 0; q < NB; q++) { const I = a[q] + b[q]; for (let j = 0; j < 3; j++) t[j][q] += (I * WRGB[i][j]) / WSUM[j]; } });
    return (skyTab = t);
  }
  const skyAt = (th) => { const t = skyProfile(), x = clamp(th / BIN - 0.5, 0, NB - 1.001), i = Math.floor(x), f = x - i; return t.map((a) => a[i] * (1 - f) + a[i + 1] * f); };
  // share of the full circle of radius th (rad) seen above altitude -dip, Sun at altitude h
  const share = (th, h, dip = 0) => { const c = (Math.sin(-dip) + Math.sin(h) * Math.cos(th)) / (Math.cos(h) * Math.sin(th)); return c >= 1 ? 0 : c <= -1 ? 1 : Math.acos(c) / PI; };
  // the ice prism: faces at angle A, incidence i
  const devIce = (i, n, A) => { const r2 = A - Math.asin(Math.sin(i) / n), s = n * Math.sin(r2); return Math.abs(s) > 1 ? NaN : i + Math.asin(s) - A; };
  const devMin = (n, A) => { const s = n * Math.sin(A / 2); return s > 1 ? NaN : 2 * Math.asin(s) - A; };
  const iMin = (n, A) => Math.asin(clamp(n * Math.sin(A / 2), -1, 1));
  const iTIR = (n, A) => Math.asin(clamp(n * Math.sin(A - Math.asin(1 / n)), -1, 1));                // below this incidence no light leaves the second face
  const nEff = (n, h) => Math.sqrt((n * n - Math.sin(h) ** 2)) / Math.cos(h);                         // plates seen from below: the index for the horizontal part of the ray
  const sundog = (n, h) => { const m = nEff(n, h); const s = m * 0.5; if (s > 1) return NaN; const az = 2 * Math.asin(s) - PI / 3; return Math.acos(Math.sin(h) ** 2 + Math.cos(h) ** 2 * Math.cos(az)); };   // angle from the Sun at the same height
  // vector refraction; null on total reflection
  function refract(d, n, eta) { const c = -dot(d, n), k = 1 - eta * eta * (1 - c * c); return k < 0 ? null : unit(add(mul(d, eta), mul(n, eta * c - Math.sqrt(k)))); }
  const R3 = Math.sqrt(3) / 2;
  // one sunbeam through one hexagonal prism (axis e3, columns e1, e2, e3 of the crystal frame; half height c); returns the outgoing direction or null
  function crystalRay(dir, E, c, n, rnd) {
    const d = E.map((e) => dot(dir, e)), F = []; let W = 0;
    for (let q = 0; q < 8; q++) { const N = q < 6 ? [Math.cos((q * PI) / 3 + PI / 6), Math.sin((q * PI) / 3 + PI / 6), 0] : [0, 0, q === 6 ? 1 : -1], cs = -dot(d, N), area = q < 6 ? 2 * c : 3 * R3, w = cs > 0 ? cs * area : 0; W += w; F.push([N, w]); }
    let t = rnd() * W, f = 0; while (f < 7 && t > F[f][1]) { t -= F[f][1]; f++; } const N = F[f][0]; let P;
    if (f < 6) { const s = rnd() - 0.5; P = [R3 * N[0] - s * N[1], R3 * N[1] + s * N[0], (2 * rnd() - 1) * c]; } else { do P = [2 * rnd() - 1, 2 * rnd() - 1, N[2] * c]; while (F.slice(0, 6).some(([m]) => m[0] * P[0] + m[1] * P[1] > R3)); }
    const R1 = fres(Math.acos(clamp(-dot(d, N), 0, 1)), n); if (rnd() < R1) { const o = add(d, mul(N, -2 * dot(d, N))); return { out: add(add(mul(E[0], o[0]), mul(E[1], o[1])), mul(E[2], o[2])), hits: 0 }; }
    let u = refract(d, N, 1 / n), at = f;
    for (let hit = 0; hit < 6; hit++) {
      let best = 1e9, g = -1; for (let q = 0; q < 8; q++) { if (q === at) continue; const M = F[q][0], v = dot(u, M); if (v <= 1e-9) continue; const s = ((q < 6 ? R3 : c) - dot(P, M)) / v; if (s < best) { best = s; g = q; } } if (g < 0) return null;
      P = add(P, mul(u, best)); const M = F[g][0], o = refract(u, mul(M, -1), n), inc = Math.acos(clamp(dot(u, M), 0, 1));
      if (o && rnd() >= fres(Math.asin(clamp(n * Math.sin(inc), 0, 1)), n)) return { out: add(add(mul(E[0], o[0]), mul(E[1], o[1])), mul(E[2], o[2])), hits: hit + 1 };
      u = add(u, mul(M, -2 * dot(u, M))); at = g;
    }
    return null;
  }
  const rng = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  // a crystal frame: random turn about its axis, axis tilted from the vertical by a random angle up to about `wob` (rad); wob = PI/2 is fully random
  function crystalFrame(wob, rnd) {
    let ax; if (wob > 1.5) { const z = 2 * rnd() - 1, f = TAU * rnd(), s = Math.sqrt(1 - z * z); ax = [s * Math.cos(f), s * Math.sin(f), z]; }
    else { const t = Math.min(PI / 2, wob * Math.sqrt(-2 * Math.log(1 - rnd())) * 0.7), f = TAU * rnd(); ax = [Math.sin(t) * Math.cos(f), Math.sin(t) * Math.sin(f), Math.cos(t)]; }
    const a = Math.abs(ax[2]) < 0.9 ? unit(cross(ax, [0, 0, 1])) : unit(cross(ax, [1, 0, 0])), b = cross(ax, a), q = TAU * rnd();
    return [add(mul(a, Math.cos(q)), mul(b, Math.sin(q))), add(mul(a, -Math.sin(q)), mul(b, Math.cos(q))), ax];
  }
  (window.LabModels = window.LabModels || {})['rainbows-halos'] = { nWater, nIce, deflect, bowAngle, bowI, bow, fres, through, path, profile, skyAt, share, devIce, devMin, iMin, iTIR, nEff, sundog, refract, crystalRay, crystalFrame, rng, lamRGB, xyz, toRGB, BIN };

  /* ================= shared drawing ================= */
  const isFlat = () => /[?&]flat\b/.test(location.search);
  function frame(ctx, wide) {
    const st = ctx.state; if (st.frame && st.frame.isConnected) return;
    ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host);
    st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame); st.ah = L.h('div', '', st.frame);
    if (wide) { st.cap2 = L.h('p', 'lab-cap', st.frame); st.g2 = L.h('div', '', st.frame); st.cap3 = L.h('p', 'lab-cap', st.frame); st.g3 = L.h('div', '', st.frame); }
    else { const row = L.h('div', 'lab-row', st.frame), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row); st.cap2 = L.h('p', 'lab-cap', c1); st.g2 = L.h('div', '', c1); st.cap3 = L.h('p', 'lab-cap', c2); st.g3 = L.h('div', '', c2); }
    st.leg = L.h('div', '', st.frame);
  }
  function rods(S, max, mat, k = 10) {
    const TH = S.THREE, im = new TH.InstancedMesh(new TH.CylinderGeometry(1, 1, 1, k), mat, max), M = new TH.Matrix4(), q = new TH.Quaternion(), up = new TH.Vector3(0, 1, 0), d = new TH.Vector3(), c = new TH.Vector3(), sc = new TH.Vector3();
    im.frustumCulled = false; im.castShadow = false;
    im.lay = (list) => { im.count = Math.min(max, list.length); for (let i = 0; i < im.count; i++) { const [a, b, r, col] = list[i]; d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const l = d.length() || 1e-6; c.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); q.setFromUnitVectors(up, d.divideScalar(l)); M.compose(c, q, sc.set(r, l, r)); im.setMatrixAt(i, M); if (col) im.setColorAt(i, col); } im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; S.invalidate(); };
    S.add(im); return im;
  }
  const beamMat = (S, op = 1) => new S.THREE.MeshBasicNodeMaterial({ color: 0xffffff, transparent: op < 1, opacity: op, toneMapped: false });
  const linCol = (S, c, k = 1) => new S.THREE.Color(c[0] * k, c[1] * k, c[2] * k);
  function solid(S, geo, mat, p) { const m = new S.THREE.Mesh(geo, mat); if (p) m.position.set(...p); m.castShadow = m.receiveShadow = true; S.add(m); return m; }
  const css = (c) => `rgb(${to8(c).join(',')})`;

  /* ================= 1. one drop (3D) ================= */
  D['rh-drop'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, k = Math.round(v.k), show = Math.round(v.show), lam = clamp(v.lam, 0.4, 0.7), b = clamp(v.b, 0, 0.995), n = nWater(lam); frame(ctx);
      const flat = st.flat || isFlat(), phone = (ctx.host.clientWidth || 900) < 560, col = lamRGB(lam), B = Math.sin(bowI(n, k)), sg = k === 2 ? -1 : 1, th = bowAngle(b, n, k), thB = bow(n, k);
      (st.capA = () => { const flat = st.flat || isFlat(); L.setText(st.cap1, [
        T(tx`One ray of sunlight meets a falling drop of water, enters, reflects ${k === 1 ? 'once' : 'twice'} inside and leaves again. The dashed line points away from the Sun. ${flat ? '' : 'Drag the gold knob to move the ray.'}`, tx`太陽の光線 1 本が水滴に入り、中で ${k} 回反射して出ていきます。破線は太陽と反対の方向です。${flat ? '' : '金色のつまみで光線を動かせます。'}`),
        T(tx`A whole beam of one color meets the drop, with equal spacing between the rays. On the way out they crowd together at one angle. The gold ray is the one that turns back.`, tx`1 色の光の束が等しい間隔で水滴に入ります。出ていく光線は 1 つの角度に集まります。金色の光線が折り返しの光線です。`),
        T(tx`The drop is round, so the crowded direction is a whole cone about the line through the Sun and the drop. An eye anywhere on this cone sees the drop shine in this color.`, tx`水滴は丸いので、光線が集まる方向は、太陽と水滴を結ぶ線のまわりの円錐になります。この円錐の上に目があれば、水滴がこの色に光って見えます。`)][show]); })();
      L.setText(st.cap2, T(tx`Angle between the outgoing ray and the direction away from the Sun, for every place of entry, for red (0.70 µm) and violet (0.40 µm) light. Both curves turn back: that is the bow. Drag the point.`, tx`光線が入る高さごとに、出ていく光線と太陽の反対方向との角度を、赤（0.70 µm）と紫（0.40 µm）について表したものです。どちらの曲線も折り返し、そこが虹になります。点をドラッグできます。`));
      L.setText(st.cap3, T(tx`How bright a curtain of rain looks at each angle from the point opposite the Sun: red, violet, and below the color that all sunlight gives together. The Sun's disc, ${SUN}° wide, blurs the edges.`, tx`太陽の反対側の点からの角度ごとの、雨の幕の明るさです。赤と紫の線、その下は太陽光全体が作る色です。直径 ${SUN}° の太陽の円盤が縁をぼかしています。`));
      const lo = k === 1 ? 0 : 0, hi = k === 1 ? 50 : 180;
      { st.g2.replaceChildren(); const f = L.fig(st.g2, { x: [0, 1], y: [lo, hi], aspect: 0.78, maxH: 360, xlabel: T(tx`height of entry \(b\) (drop radius 1)`, tx`入る高さ \(b\)（水滴の半径を 1）`), ylabel: T('angle (°)', '角度（°）') });
        for (const [l, c] of [[0.7, 'c2'], [0.4, 'c4']]) { const m = nWater(l); f.line(L.sample(0, 0.9999, 260, (x) => [x, deg(bowAngle(x, m, k))]), { c, w: 2.6 }); f.hline(deg(bow(m, k)), { c, w: 1, dash: '3 4' }); }
        f.handle(b, deg(th), { c: 'hl', r: 8, bounds: [0, 0.995, lo, hi], label: T('height of entry', '入る高さ'), onDrag: (x) => ctx.set('b', x) }); }
      { st.g3.replaceChildren(); const a0 = k === 1 ? 36 : 46, a1 = k === 1 ? 46 : 60, pr = st.pr || (st.pr = {}); const get = (l) => pr[l + '|' + k] || (pr[l + '|' + k] = profile(nWater(l), k, 20000)); const R = get(0.7), V = get(0.4); let mx = 0; for (let q = 0; q < NB; q++) if (q * BIN > a0 && q * BIN < a1) mx = Math.max(mx, R[q], V[q]);
        const f = L.fig(st.g3, { x: [a0, a1], y: [-0.28, 1.08], aspect: 0.78, maxH: 360, xlabel: T('angle from the point opposite the Sun (°)', '太陽の反対側の点からの角度（°）'), ylabel: T('brightness', '明るさ'), ticksY: [[0, '0'], [0.5, ''], [1, '']] });
        const tab = [0, 1, 2].map(() => 0); let top = 0; for (let x = a0; x < a1; x += 0.05) top = Math.max(top, ...skyAt(x)); const bg = L.colours().plate; void tab; f.raster((x, y) => (y > -0.05 ? bg : to8(skyAt(x).map((c) => (c / top) * 0.95))), { res: 2 });
        for (const [h, c] of [[R, 'c2'], [V, 'c4']]) f.line(L.sample(a0, a1, 400, (x) => { const u = clamp(x / BIN - 0.5, 0, NB - 1.01), i = Math.floor(u); return [x, (h[i] + (h[i + 1] - h[i]) * (u - i)) / mx]; }), { c, w: 2.4 });
        if (deg(th) > a0 && deg(th) < a1) f.vline(deg(th), { c: 'hl', w: 1.4, dash: '3 3' }); }
      ctx.readout([
        { k: T('this ray leaves at', 'この光線の出る角度'), v: `\\(${nt(deg(th))}^\\circ\\)`, tone: 'key' },
        { k: T(`the bow for ${lam.toFixed(2)} µm`, `${lam.toFixed(2)} µm の光の虹の角度`), v: `\\(${nt(deg(thB))}^\\circ\\)`, tone: 'good' },
        { k: T(tx`turning ray enters at \(b\)`, tx`折り返す光線の入る高さ \(b\)`), v: `\\(${nt(B, 3)}\\)` },
        { k: T('refractive index of water', '水の屈折率'), v: `\\(${n.toFixed(4)}\\)` },
        { k: T('light that gets through', '通り抜ける光'), v: `\\(${nt(100 * through(b, n, k), 1)}\\%\\)` },
      ], Math.abs(b - B) < 0.03 ? T('Near the turning ray: neighboring rays leave in almost the same direction, and their light adds up.', '折り返しの近くです。隣り合う光線がほとんど同じ向きに出て、光が重なります。') : k === 2 ? T('Away from the turning ray the light is spread over a wide range of angles, all of them larger.', '折り返しの光線から離れると、光はそれより大きい広い範囲の角度に散らばります。') : b < B ? T('Rays below the turning one leave closer to the line and spread out.', '折り返しより低く入る光線は、線に近い向きへ散らばって出ていきます。') : T('Rays above the turning one come back over the same angles.', '折り返しより高く入る光線は、同じ角度の範囲を戻っていきます。'));
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c2', label: T('red light, 0.70 µm', '赤い光 0.70 µm') }, { c: 'c4', label: T('violet light, 0.40 µm', '紫の光 0.40 µm') }, { c: 'hl', label: T('the chosen ray', '選んだ光線') }]);
      st.pp = { b, k, n, show, lam, col, B, sg };
      const flatDraw = () => { st.v3.replaceChildren(); const f = L.fig(st.v3, { x: [-3.6, 3.2], y: [-2.6, 1.8], equal: true, axes: false, grid: false, maxH: 420 }); f.circle(0, 0, 1, { c: 'c1', fill: 'c1', fillOp: 0.12, w: 2 }); f.seg([-3.6, 0], [3.2, 0], { c: 'muted', w: 1.2, dash: '5 5' }); const list = show ? L.seq(24, (i) => (i + 0.5) / 24) : [b]; for (const q of list) f.line(path(sg * q, n, k, 3.4, 4), { c: 'c2', w: show ? 1.1 : 2.4, op: show ? 0.6 : 1 }); f.line(path(sg * (show ? B : b), n, k, 3.4, 4), { c: 'hl', w: 2.4 }); };
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 1.0 : 0.6, maxH: 540, camera: phone ? [0.4, -9.6, 1.2] : [0.5, -7.6, 1.3], target: phone ? [-0.35, 0, -0.45] : [-0.35, 0, -0.4], fov: 32, shadows: false,
        label: T('3D water drop with rays of sunlight passing through it. Drag to rotate; drag the gold knob to move the ray.', '太陽の光線が通り抜ける水滴の 3D 図。ドラッグで回転、金色のつまみで光線を動かせます。'),
        init(S) {
          st.flat = false; st.S3 = S; const TH = S.THREE;
          st.drop = S.sphere([0, 0, 0], 1, { c: '#bcdcf5', opacity: S.dark ? 0.2 : 0.3, rough: 0.05, coat: 1, coatRough: 0.03 }); st.drop.geometry = new TH.SphereGeometry(1, 96, 64); st.drop.renderOrder = 5;
          st.rim = S.polyline(L.seq(129, (i) => [Math.cos((TAU * i) / 128), 0, Math.sin((TAU * i) / 128)]), { c: 'c1', opacity: 0.55, w: 1.6 });
          st.ray = rods(S, 900, beamMat(S), 8); st.axis = S.lines([], { c: 'muted', opacity: 0.8, w: 1.4 }); st.cone = S.surface(() => [0, 0, 0], { nu: 96, nv: 4, c: '#ffffff', opacity: 0.26, rough: 1, coat: 0 }); st.cone.renderOrder = 4;
          st.sun = S.label(T('from the Sun', '太陽から'), [-3.2, 0, 1.22], { small: true }); st.eye = S.label(T('to your eye', '目へ'), [0, 0, 0], { small: true }); st.anti = S.label(T('away from the Sun', '太陽の反対'), [phone ? 1.75 : 2.4, 0, 0.12], { small: true });
          st.arc = S.polyline([[0, 0, 0], [0, 0, 1]], { c: 'hl', opacity: 1, w: 2.4 }); st.al = S.label('', [0, 0, 0], { c: 'hl' });
          st.kn = S.handle([-2.4, 0, 0.5], { c: 'hl', r: 0.09, plane: [[0, 1, 0], [0, 0, 0]], onDrag: (q) => { const x = clamp(st.pp.sg * q.z, 0, 0.995); ctx.set('b', x); return [-2.4, 0, st.pp.sg * x]; } });
        },
        update(S) {
          const c = st.pp, list = [], P3 = (p) => [p[0], 0, p[1]], put = (q, m, r, colr, dim) => { const P = path(c.sg * q, m, c.k, 3.4, 3.4), T0 = 1; for (let i = 0; i + 1 < P.length; i++) { const far = i === P.length - 2; void T0; list.push([P3(P[i]), P3(P[i + 1]), i === 0 ? r * 1.15 : far ? r : r * 0.9, i === 0 ? S._white : colr]); } void dim; };
          S._white = S.dark ? linCol(S, [1, 0.97, 0.88]) : linCol(S, [0.86, 0.62, 0.16]); const cc = linCol(S, c.col), hl = S.colour('hl');
          if (c.show === 0) { put(c.b, c.n, 0.026, cc); if (c.lam > 0.41) put(c.b, nWater(0.4), 0.016, linCol(S, lamRGB(0.4))); if (c.lam < 0.69) put(c.b, nWater(0.7), 0.016, linCol(S, lamRGB(0.7))); }
          else if (c.show === 1) { for (let i = 0; i < 34; i++) put((i + 0.5) / 34, c.n, 0.0085, cc); put(c.B, c.n, 0.02, hl); }
          else for (let j = 0; j < 36; j++) { const f = (TAU * j) / 36, P = path(c.sg * c.B, c.n, c.k, 3.4, 3.4); for (let i = 0; i + 1 < P.length; i++) { const R = (p) => [p[0], p[1] * Math.sin(f), p[1] * Math.cos(f)]; list.push([R(P[i]), R(P[i + 1]), 0.0085, i === 0 ? S._white : cc]); } }
          st.ray.lay(list); st.axis.update(L.seq(22, (i) => [[-3.3 + i * 0.3, 0, 0], [-3.16 + i * 0.3, 0, 0]]));
          const Pq = path(c.sg * (c.show ? c.B : c.b), c.n, c.k, 3.4, 3.0), e = Pq[Pq.length - 2], end = Pq[Pq.length - 1], thq = bowAngle(c.show ? c.B : c.b, c.n, c.k);
          st.cone.visible = c.show === 2; if (c.show === 2) { st.cone.material.color.copy(cc); const w = Math.hypot(end[1] - e[1], end[0] - e[0]); void w; st.cone.update((x, y) => { const p = [e[0] + (end[0] - e[0]) * y * 1.12, e[1] + (end[1] - e[1]) * y * 1.12], f = TAU * x; return [p[0], p[1] * Math.sin(f), p[1] * Math.cos(f)]; }); }
          // the angle at the drop, measured from the axis on the Sun's side
          const X = e[1] === end[1] ? 0 : e[0] - (e[1] * (end[0] - e[0])) / (end[1] - e[1]), dz = Math.sign(end[1] - e[1]) || -1, back = end[0] < e[0], ang = thq, ra = 1.9, ok = back && Number.isFinite(X) && Math.abs(X) < 1.4;
          st.arc.visible = ok; st.al.show(ok); if (ok) { st.arc.update(L.seq(41, (i) => { const f = (ang * i) / 40; return [X - ra * Math.cos(f), 0, dz * ra * Math.sin(f)]; })); st.al.set([X - (ra + 0.22) * Math.cos(ang * 0.5), 0, dz * (ra + 0.22) * Math.sin(ang * 0.5)], `\\(${nt(deg(ang), 1)}^\\circ\\)`); }
          st.eye.show(back).set([e[0] + (end[0] - e[0]) * 0.72 - 0.45, 0, e[1] + (end[1] - e[1]) * 0.72 + (dz < 0 ? 0.2 : -0.1)]); st.kn.at([-2.4, 0, c.sg * c.b]); st.kn.visible = c.show === 0; st.sun.set([-3.1, 0, c.sg > 0 ? 1.2 : 0.35]); S.invalidate();
        },
        fallback() { st.flat = true; st.capA(); flatDraw(); },
      });
    },
  };

  /* ================= 2. the bow in the sky (3D) ================= */
  const DIP = [0, rad(25), PI / 2], SKYW = 58;
  D['rh-sky'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, h = rad(clamp(v.h, 0, 60)), view = Math.round(v.view), dip = DIP[view]; frame(ctx, true);
      const flat = st.flat || isFlat(), phone = (ctx.host.clientWidth || 900) < 560, nr = nWater(0.7), nv = nWater(0.4), r1 = bow(nr, 1), v1 = bow(nv, 1), r2 = bow(nr, 2), v2 = bow(nv, 2);
      const where = [T('on a flat field', '平らな野原'), T('on a hilltop, looking 25° down into a valley', '丘の上で、谷を 25° 下まで見下ろせる場所'), T('in an aircraft above the rain', '雨の上を飛ぶ飛行機の中')][view];
      (st.capA = () => { const flat = st.flat || isFlat(); L.setText(st.cap1, T(tx`You stand ${where}, with the Sun behind you. The gold line runs from the Sun through your eye to the shadow of your head. Every drop that sends you red light lies on the cone at 42° round that line. ${flat ? '' : 'Drag the Sun.'}`, tx`あなたは${where}にいて、太陽は背中側にあります。金色の線は太陽から目を通り、頭の影へ向かう線です。赤い光を届ける水滴はどれも、この線から 42° 開いた円錐の上にあります。${flat ? '' : '太陽をドラッグできます。'}`)); })();
      L.setText(st.cap2, T(tx`What you see, looking away from the Sun. The colors are computed from the refractive index of water, not painted; the bow is drawn stronger than an average one. ${view === 0 && deg(h) > 8 ? 'The point opposite the Sun lies below the ground.' : 'The gold dot marks the point opposite the Sun.'}`, tx`太陽と反対の方を見たときの景色です。色は塗ったものではなく、水の屈折率から計算したものです（虹は普通より濃く描いています）。${view === 0 && deg(h) > 8 ? '太陽の反対側の点は地面の下にあります。' : '金色の点は太陽の反対側の点です。'}`));
      L.setText(st.cap3, T(tx`Height of the top of the bow above the horizon against the height of the Sun. Above 42.3° a person on level ground sees no main bow at all. Drag the point.`, tx`太陽の高さに対する、虹の頂上の地平線からの高さです。太陽が 42.3° より高いと、平らな地面の上では主虹はまったく見えません。点をドラッグできます。`));
      { st.g2.replaceChildren(); const y0 = view === 0 ? -8 : view === 1 ? -32 : -SKYW, y1 = 58, f = L.fig(st.g2, { x: [-SKYW, SKYW], y: [y0, y1], equal: true, maxH: phone ? 300 : 430, grid: false, xlabel: view === 2 ? T('degrees from the point opposite the Sun', '太陽の反対側の点からの角度（°）') : T('left and right (°); height up the side', '左右の角度（°）。縦は高さ（°）') });
        const A = [Math.cos(-h), 0, Math.sin(-h)];   // direction of the antisolar point: straight ahead, down by h
        const sky = [0.2, 0.25, 0.33], land = [0.075, 0.11, 0.055];
        const UP = [Math.sin(h), 0, Math.cos(h)], ring = (x, y) => { const t = rad(Math.hypot(x, y)), k = t ? Math.sin(t) / Math.hypot(x, y) : 0; return [Math.cos(t) * A[0] + k * y * UP[0], k * x, Math.cos(t) * A[2] + k * y * UP[2]]; };   // from the air: centered on the shadow of the aircraft
        f.raster((x, y) => { const az = rad(x), al = rad(y), d = view === 2 ? ring(x, y) : [Math.cos(al) * Math.cos(az), Math.cos(al) * Math.sin(az), Math.sin(al)], t = view === 2 ? Math.hypot(x, y) : deg(Math.acos(clamp(dot(d, A), -1, 1))), below = d[2] < 0;
          const seen = al > -dip || view === 2, base = below ? (view === 2 ? [0.17, 0.2, 0.25] : land.map((c) => c * (view === 1 && seen ? 1.5 : 1))) : sky.map((c) => c * (1 - 0.004 * deg(Math.asin(clamp(d[2], -1, 1))))), I = seen ? skyAt(t) : [0, 0, 0], g = below && view === 1 ? 1.5 : 1.75; return to8(base.map((c, i) => c * 0.92 + g * I[i])); }, { res: phone ? 2 : 3 });
        if (view < 2) f.hline(0, { c: 'plate', w: 1, dash: '1 0' }); const yA = view === 2 ? 0 : -deg(h); if (yA > y0) f.dot(0, yA, { c: 'hl', r: 4 }); if (yA > y0 + 3) f.text(0, yA, T('opposite the Sun', '太陽の反対'), { dy: 18, small: true }); }
      { st.g3.replaceChildren(); const f = L.fig(st.g3, { x: [0, 60], y: [-20, 56], aspect: 0.42, maxH: 280, xlabel: T(tx`height of the Sun \(h\) (°)`, tx`太陽の高さ \(h\)（°）`), ylabel: T('top of the bow (°)', '虹の頂上（°）') });
        f.line([[0, deg(r1)], [60, deg(r1) - 60]], { c: 'c2', w: 2.8 }); f.line([[0, deg(r2)], [60, deg(r2) - 60]], { c: 'c1', w: 2.2, dash: '6 4' }); f.hline(0, { c: 'ink', w: 1.4, dash: '1 0' });
        f.text(4, deg(r1) - 4, T('main bow', '主虹'), { anchor: 'start', dy: 20, small: true }); f.text(14, deg(r2) - 14, T('second bow', '副虹'), { anchor: 'start', dx: 8, dy: -8, small: true });
        f.handle(deg(h), deg(r1 - h), { c: 'hl', r: 8, bounds: [0, 60, -20, 56], label: T('height of the Sun', '太陽の高さ'), onDrag: (x) => ctx.set('h', x) }); }
      const s1 = share(r1, h, dip);
      ctx.readout([
        { k: T('top of the main bow, red edge', '主虹の頂上（赤い縁）'), v: `\\(${nt(deg(r1 - h), 1)}^\\circ\\)`, tone: 'key' },
        { k: T('share of its circle in view', '円のうち見える割合'), v: `\\(${nt(100 * s1, 1)}\\%\\)`, tone: 'good' },
        { k: T('width of the main bow', '主虹の幅'), v: `\\(${nt(deg(r1 - v1), 2)}^\\circ\\)` },
        { k: T('top of the second bow, red edge', '副虹の頂上（赤い縁）'), v: `\\(${nt(deg(r2 - h), 1)}^\\circ\\)` },
        { k: T('dark band between them', '間の暗い帯'), v: `\\(${nt(deg(r2 - r1), 1)}^\\circ\\)` },
      ], s1 <= 0 ? T('The Sun is too high: the whole circle lies below the horizon.', '太陽が高すぎて、円はすべて地平線の下にあります。') : s1 >= 1 ? T('Nothing cuts the circle: from the air a rainbow is a ring round the shadow of the aircraft.', '円をさえぎるものがありません。空からは、虹は飛行機の影を囲む輪に見えます。') : deg(h) < 3 ? T('At sunset the bow is at its tallest: half a circle.', '日没のころ、虹は最も高く、ちょうど半円になります。') : T('Walk sideways and the bow walks with you: it belongs to your eye, not to a place.', '横に歩くと虹もついてきます。虹は場所にあるのではなく、あなたの目に対して決まるものです。'));
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c2', label: T('main bow, red edge at 42.3°', '主虹（赤い縁 42.3°）') }, { c: 'c1', label: T('second bow, red edge at 50.5°', '副虹（赤い縁 50.5°）') }, { c: 'hl', label: T('Sun, eye and shadow of the head', '太陽・目・頭の影を結ぶ線') }]);
      const RB = 3.6, EYE = [-1.7, 0, view === 0 ? 0 : view === 1 ? 0.9 : 1.55]; st.pp = { h, view, dip, r1, v1, r2, v2, EYE, RB };
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.95 : 0.56, maxH: 540, camera: phone ? [-7.6, -13.6, 6.9] : [-5.4, -8.2, 4.4], target: phone ? [-0.35, 0, 0.7] : [0.35, 0, 0.75], fov: 32,
        label: T('3D landscape with an observer, the Sun behind, and the cone of directions in which the rainbow is seen. Drag to rotate; drag the Sun.', '観察者と背後の太陽、虹の見える方向の円錐を描いた 3D の景色。ドラッグで回転、太陽もドラッグできます。'),
        init(S) {
          st.flat = false; st.S3 = S; const TH = S.THREE;
          st.ground = S.surface((x, y) => [0, 0, 0], { nu: 120, nv: 48, c: '#7f9a5b', rough: 0.95, coat: 0 });
          const skin = S.mat('#3a4a66', { rough: 0.7 }), g = new TH.Group(); const body = new TH.Mesh(new TH.CapsuleGeometry(0.07, 0.22, 8, 20).rotateX(PI / 2), skin); body.position.z = -0.24; const head = new TH.Mesh(new TH.SphereGeometry(0.075, 28, 20), S.mat('#d9a066', { rough: 0.7 })); const legs = new TH.Mesh(new TH.CylinderGeometry(0.055, 0.05, 0.24, 16).rotateX(PI / 2), S.mat('#59493c', { rough: 0.8 })); legs.position.z = -0.5; g.add(body, head, legs); g.traverse((o) => { o.castShadow = true; }); st.man = g; S.add(g);
          { const p = new TH.Group(), al = S.mat('#dfe3e8', { metal: 0.6, rough: 0.3 }); const fu = new TH.Mesh(new TH.CapsuleGeometry(0.09, 0.75, 10, 24).rotateZ(PI / 2), al); const wi = new TH.Mesh(new TH.BoxGeometry(0.2, 1.25, 0.022), al); wi.position.set(0.02, 0, -0.02); const ti = new TH.Mesh(new TH.BoxGeometry(0.12, 0.42, 0.018), al); ti.position.set(-0.4, 0, 0.03); const fi = new TH.Mesh(new TH.BoxGeometry(0.14, 0.02, 0.2), al); fi.position.set(-0.41, 0, 0.12); p.add(fu, wi, ti, fi); p.traverse((o) => { o.castShadow = true; }); st.plane = p; S.add(p); }
          st.sun = S.handle([-3, 0, 1], { c: '#ffcf4a', r: 0.17, plane: [[0, 1, 0], [0, 0, 0]], onDrag: (q) => { const E = st.pp.EYE, a = clamp(Math.atan2(q.z - E[2], E[0] - q.x), 0, PI / 3); ctx.set('h', Math.round(deg(a))); return st.sunAt(rad(Math.round(deg(a)))); } });
          st.axis = S.tube([[0, 0, 0], [1, 0, 0]], { c: 'hl', r: 0.013, glow: 0.4 }); st.beam = rods(S, 60, beamMat(S, 0.9), 6);
          st.bow = [0, 1].map(() => { const m = S.surface(() => [0, 0, 0], { nu: 160, nv: 24, colour: () => null, opacity: 0.93, rough: 1, coat: 0 }); m.castShadow = false; return m; });
          st.cone = S.surface(() => [0, 0, 0], { nu: 90, nv: 3, c: '#e2623b', opacity: 0.13, rough: 1, coat: 0 }); st.cone.castShadow = false;
          st.lb = [S.label(T('you', 'あなた'), [0, 0, 0], { small: true, align: 'right', dx: -12 }), S.label(T('shadow of your head', '頭の影'), [0, 0, 0], { small: true, dx: 10 }), S.label('42°', [0, 0, 0], { small: true })];
        },
        update(S) {
          const c = st.pp, E = c.EYE, A = [Math.cos(c.h), 0, -Math.sin(c.h)], U = [Math.sin(c.h), 0, Math.cos(c.h)], W = [0, 1, 0], zg = c.view === 0 ? -0.62 : c.view === 1 ? -0.95 : -1.3;
          const hill = (x, y) => (c.view === 1 ? zg + 1.23 * Math.exp(-(((x - E[0] + 0.55) / 1.15) ** 2) - (y / 1.7) ** 2) : zg); st.ground.update((a, b) => { const R = 3.9 * Math.sqrt(a), f = TAU * b, x = R * Math.cos(f) + 0.35, y = R * Math.sin(f); return [x, y, hill(x, y)]; });
          st.sunAt = (a) => [E[0] - 2.6 * Math.cos(a), 0, E[2] + 2.6 * Math.sin(a)]; st.sun.setPlane([0, 1, 0], [0, 0, 0]); st.sun.at(st.sunAt(c.h));
          st.man.visible = c.view < 2; st.plane.visible = c.view === 2; st.man.position.set(...E); st.plane.position.set(...E); if (c.view === 1) { st.man.position.z = hill(E[0], 0) + 0.62; }
          const dir = (t, f) => add(mul(A, Math.cos(t)), add(mul(U, Math.sin(t) * Math.cos(f)), mul(W, Math.sin(t) * Math.sin(f)))), floorAt = (p) => p[2] > hill(p[0], p[1]) + 0.004;
          let ts = 0; for (let s = 0.2; s < 9; s += 0.02) { const p = add(E, mul(A, s)); if (p[2] < hill(p[0], p[1])) { ts = s; break; } } const len = ts && ts < 5.2 ? ts : 5.2; st.axis.update([st.sunAt(c.h), add(E, mul(A, len))]);
          // each bow is a strip of drops at the same distance; the part under the ground is cut away
          const TH = S.THREE, lim = (t) => { let f = PI; for (let i = 0; i <= 240; i++) { const g = (PI * i) / 240, p = add(E, mul(dir(t, g), c.RB)); if (!floorAt(p)) { f = g; break; } } return f; };
          [[c.v1, c.r1, 1], [c.r2, c.v2, 2]].forEach(([a, b, kk], i) => { const F = lim(b), M = st.bow[i]; M.visible = F > 0.01; if (M.visible) M.update((x, y) => add(E, mul(dir(a + (b - a) * y, F * (2 * x - 1)), c.RB)), (x, y) => { const rgb = lamRGB(kk === 1 ? 0.4 + 0.3 * y : 0.7 - 0.3 * y); return new TH.Color(rgb[0], rgb[1], rgb[2]).lerp(new TH.Color(0.9, 0.9, 0.9), kk === 2 ? 0.5 : 0.08); }); });
          const F1 = lim(c.r1); st.cone.visible = F1 > 0.01; if (st.cone.visible) st.cone.update((x, y) => add(E, mul(dir(c.r1, F1 * (2 * x - 1)), c.RB * (0.06 + 0.94 * y))));
          const list = []; if (F1 > 0.01) for (const q of [-0.8, -0.4, 0, 0.4, 0.8]) { const p = add(E, mul(dir(c.r1, F1 * q), c.RB)); list.push([p, add(E, mul(sub(p, E), 0.05)), 0.0085, linCol(S, lamRGB(0.68))]); const s = add(p, mul(A, -2.6)); list.push([s, p, 0.0085, S.dark ? linCol(S, [1, 0.95, 0.8]) : linCol(S, [0.8, 0.55, 0.12])]); } st.beam.lay(list);
          st.lb[0].set([E[0], 0, st.man.visible ? st.man.position.z : E[2]]); st.lb[1].show(!!ts).set(add(E, mul(A, len)), c.view === 2 ? T('shadow of the aircraft', '飛行機の影') : T('shadow of your head', '頭の影')); st.lb[2].show(F1 > 0.01).set(add(E, mul(unit(add(A, dir(c.r1, 0))), 1.35)));
          S._floorZ = zg - 0.03; S.fitStage?.(); S.invalidate();
        },
        fallback() { st.flat = true; st.capA(); st.v3.replaceChildren(); const f = L.fig(st.v3, { x: [-3.4, 4.6], y: [-0.7, 3.6], equal: true, axes: false, grid: false, maxH: 380 }), d = (t) => [Math.cos(t - h), Math.sin(t - h)]; f.seg([-3.4, 0], [4.6, 0], { c: 'ink', w: 2 }); const E = [0, 0.5]; f.seg([E[0] - 3 * Math.cos(h), E[1] + 3 * Math.sin(h)], h > 0.02 ? [0.5 / Math.tan(h), 0] : [4.6, 0.5], { c: 'hl', w: 2 }); f.dot(E[0] - 3 * Math.cos(h), Math.min(3.4, E[1] + 3 * Math.sin(h)), { c: 'hl', r: 11 }); f.dot(E[0], E[1], { c: 'ink', r: 6 }); for (const [t, c] of [[r1, 'c2'], [v1, 'c4'], [r2, 'c2'], [v2, 'c4']]) if (t > h) { const q = d(t); f.seg(E, [E[0] + 3.6 * q[0], E[1] + 3.6 * q[1]], { c, w: 2.2 }); } },
      });
    },
  };

  /* ================= 3. the ice crystal (3D) ================= */
  const HX = 0.95, FOV = 52, NG = 150, RAYS = 60000;
  D['rh-halo'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, pick = Math.round(v.faces), A = pick ? PI / 2 : PI / 3, inc = rad(clamp(v.i, 5, 89)), h = rad(clamp(v.h, 0, 50)), wob = clamp(v.w, 1, 90); frame(ctx);
      const flat = st.flat || isFlat(), phone = (ctx.host.clientWidth || 900) < 560, nr = nIce(0.65), nv = nIce(0.4), d0 = devIce(inc, nr, A), dm = devMin(nr, A);
      (st.capA = () => { const flat = st.flat || isFlat(); L.setText(st.cap1, pick ? T(tx`A ray of sunlight enters the flat top of an ice crystal and leaves through a side face. The two faces make an angle of \(90^\circ\). ${flat ? '' : 'Drag the gold knob to turn the crystal.'}`, tx`太陽の光線が氷の結晶の平らな上面から入り、側面から出ます。2 つの面のなす角は \(90^\circ\) です。${flat ? '' : '金色のつまみで結晶を回せます。'}`)
        : T(tx`An ice crystal is a six-sided prism. A ray of sunlight enters one side face, skips the next and leaves through the one after. Those two faces make an angle of \(60^\circ\). ${flat ? '' : 'Drag the gold knob to turn the crystal.'}`, tx`氷の結晶は六角柱です。太陽の光線は 1 つの側面から入り、隣を 1 つ飛ばした側面から出ます。この 2 つの面のなす角は \(60^\circ\) です。${flat ? '' : '金色のつまみで結晶を回せます。'}`)); })();
      L.setText(st.cap2, T(tx`How far the ray is bent aside, against its angle of incidence. The curve has a lowest point, and near it a turn of the crystal hardly changes the direction. Drag the point.`, tx`入射角に対する、光線の曲がる角度です。曲線には最も低い点があり、その近くでは結晶が回っても向きがほとんど変わりません。点をドラッグできます。`));
      L.setText(st.cap3, wob > 88 ? T(tx`The sky round the Sun, ${FOV}° to each side: 60,000 crystals lying every which way, each traced ray by ray. The dashed circles are at 21.7° and 45.3°.`, tx`太陽のまわりの空（左右 ${FOV}° まで）です。あらゆる向きの 6 万個の結晶に光線を通しました。破線の円は 21.7° と 45.3° です。`) : T(tx`The same sky when the crystals are plates that fall flat and wobble by about ${Math.round(wob)}°. Dashed: 21.7° and 45.3° from the Sun.`, tx`平らな板状の結晶が水平に落ち、約 ${Math.round(wob)}° だけ揺れているときの空です。破線は太陽から 21.7° と 45.3° の円です。`));
      const ti = iTIR(nr, A);
      { st.g2.replaceChildren(); const yM = pick ? [44, 60] : [20, 45], f = L.fig(st.g2, { x: [0, 90], y: yM, aspect: 0.85, maxH: 360, xlabel: T(tx`angle of incidence \(i\) (°)`, tx`入射角 \(i\)（°）`), ylabel: T('bent by (°)', '曲がる角度（°）'), ticksX: [0, 15, 30, 45, 60, 75, 90].map((q) => [q, String(q)]) });
        for (const [m, c] of [[nr, 'c2'], [nv, 'c4']]) { const t = iTIR(m, A); f.line(L.sample(deg(t) + 0.0005, 89.99, 400, (x) => [x, deg(devIce(rad(x), m, A))]), { c, w: 2.6 }); }
        f.rect(0, yM[0], Math.max(0, deg(ti)), yM[1] - yM[0], { c: 'muted', fillOp: 0.1, nostroke: true, layer: 'under' }); f.text(deg(ti) / 2, (yM[0] + yM[1]) / 2, T('no way out', '出られない'), { small: true, c: 'muted' });
        f.hline(deg(dm), { c: 'hl', w: 1.3, dash: '3 3' }); f.handle(clamp(deg(inc), 5, 89), Number.isFinite(d0) ? clamp(deg(d0), ...yM) : yM[0], { c: 'hl', r: 8, bounds: [5, 89, ...yM], label: T('angle of incidence', '入射角'), onDrag: (x) => ctx.set('i', x) }); }
      { const key = [Math.round(deg(h)), Math.round(wob)].join('|'); if (st.key !== key) { st.key = key; st.mc?.stop(); const rnd = rng(7), w0 = rad(wob >= 88 ? 100 : wob), sunDir = [-Math.cos(h), 0, -Math.sin(h)], Sx = mul(sunDir, -1), Rt = [0, 1, 0], Up = cross(Sx, Rt), raw = L.seq(3, () => new Float32Array(NG * NG)); let done = 0;   // Sx looks at the Sun
          const see = (dir) => { const l = mul(dir, -1), t = deg(Math.acos(clamp(dot(l, Sx), -1, 1))), x = dot(l, Rt), y = dot(l, Up), s = Math.hypot(x, y) || 1; return [(t * x) / s, (t * y) / s, t]; };
          // each crystal is traced with the reddest and the bluest light and the same random choices; the colors between lie between
          const batch = (N) => { for (let q = 0; q < N; q++) { const E = crystalFrame(w0, rnd), sd = Math.floor(rnd() * 1e9), cc = w0 > 1.5 ? 1.1 : 0.4, o0 = crystalRay(sunDir, E, cc, NI[0], rng(sd)), o1 = crystalRay(sunDir, E, cc, NI[6], rng(sd)); if (!o0 || !o1 || o0.hits !== o1.hits) continue; const p0 = see(o0.out), p1 = see(o1.out); if (p0[2] < 0.6 || p0[2] > FOV * 1.45 || Math.hypot(p0[0] - p1[0], p0[1] - p1[1]) > 9) continue;
              for (let li = 0; li < 7; li++) { const f = (NI[li] - NI[6]) / (NI[0] - NI[6]), X = p1[0] + (p0[0] - p1[0]) * f, Y = p1[1] + (p0[1] - p1[1]) * f, j = Math.floor(((Y + FOV) / (2 * FOV)) * NG); if (j < 0 || j >= NG) continue; const wgt = rad(p0[2]) / Math.sin(rad(p0[2])); for (const sg of [1, -1]) { const i = Math.floor(((sg * X + FOV) / (2 * FOV)) * NG); if (i >= 0 && i < NG) for (let m = 0; m < 3; m++) raw[m][j * NG + i] += (wgt * CC[li][m]) / LSUM[m] / 7; } } }
            done += N; const kk = RAYS / done;   // a light blur, about the width of the Sun
            st.grid = raw.map((g) => { const o = new Float32Array(NG * NG); for (let j = 1; j < NG - 1; j++) for (let i = 1; i < NG - 1; i++) { let s = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) s += g[(j + a) * NG + i + b] * (a && b ? 0.075 : a || b ? 0.125 : 0.2); o[j * NG + i] = s * kk; } return o; }); };
          batch(RAYS / 6); let dead = false; st.mc = { stop() { dead = true; } }; const go = () => { if (dead || !st.g3.isConnected) return; batch(RAYS / 6); st.drawSky(); if (done < RAYS) setTimeout(go, 30); }; setTimeout(go, 60); }
        st.gain = wob > 88 ? 0.036 : 0.042 * Math.max(0.12, (wob / 90) ** 0.75); st.drawSky = () => { st.g3.replaceChildren(); const G = st.grid, f = L.fig(st.g3, { x: [-FOV, FOV], y: [-FOV, FOV], equal: true, maxH: 400, grid: false, xlabel: T('degrees from the Sun', '太陽からの角度（°）'), ticksX: [-40, -20, 0, 20, 40].map((q) => [q, String(Math.abs(q))]), ticksY: [-40, -20, 0, 20, 40].map((q) => [q, String(Math.abs(q))]) });
        const sky = [0.11, 0.2, 0.37], land = [0.05, 0.06, 0.05], hz = -deg(h);
        f.raster((x, y) => { const r = Math.hypot(x, y), sx = r ? Math.sin(rad(r)) * (x / r) : 0, sy = r ? Math.sin(rad(r)) * (y / r) : 0, up = Math.sin(h) * Math.cos(rad(r)) + Math.cos(h) * sy; void sx; if (up < 0) return to8(land); const u = clamp(((x + FOV) / (2 * FOV)) * NG - 0.5, 0, NG - 1.001), w = clamp(((y + FOV) / (2 * FOV)) * NG - 0.5, 0, NG - 1.001), i = Math.floor(u), j = Math.floor(w), a = u - i, b = w - j, get = (g) => (g[j * NG + i] * (1 - a) + g[j * NG + i + 1] * a) * (1 - b) + (g[(j + 1) * NG + i] * (1 - a) + g[(j + 1) * NG + i + 1] * a) * b; const gl = 0.9 * Math.exp(-r / 4.5) + (r < 1.2 ? 3 : 0); return to8(sky.map((c, m) => { const I = Math.max(0, get(G[m])); return c + gl + st.gain * I; })); }, { res: 2 });
        void hz; for (const t of [devMin(nr, PI / 3), devMin(nr, PI / 2)]) f.circle(0, 0, deg(t), { c: 'hl', w: 1.1, dash: '3 5' }); }; st.drawSky(); }
      const dog = sundog(nr, h);
      ctx.readout([
        { k: T('this ray is bent by', 'この光線の曲がる角度'), v: Number.isFinite(d0) ? `\\(${nt(deg(d0))}^\\circ\\)` : T('no way out', '出られない'), tone: 'key' },
        { k: T('least possible bend, red', '最小の曲がり（赤）'), v: `\\(${nt(deg(dm))}^\\circ\\)`, tone: 'good' },
        { k: T('least possible bend, violet', '最小の曲がり（紫）'), v: `\\(${nt(deg(devMin(nv, A)))}^\\circ\\)` },
        { k: T('reached at incidence', 'そのときの入射角'), v: `\\(${nt(deg(iMin(nr, A)))}^\\circ\\)` },
        { k: T('sun dogs from the Sun', '幻日の太陽からの角度'), v: Number.isFinite(dog) ? `\\(${nt(deg(dog), 1)}^\\circ\\)` : T('none', 'なし') },
      ], !Number.isFinite(d0) ? T('The ray meets the second face too steeply and is reflected back into the ice.', '光線は 2 つ目の面に斜めに当たりすぎ、氷の中へ反射されます。') : wob <= 12 ? T('Plates that fall flat put bright spots beside the Sun, level with it: sun dogs. Raise the Sun and they move outward.', '水平に落ちる板状の結晶は、太陽の左右の同じ高さに明るい点、幻日を作ります。太陽を高くすると外側へ離れます。') : wob > 88 ? T('No light is bent by less than the least angle, so the sky inside the ring looks darker and its inner edge is red.', '最小の角度より小さく曲がる光はないので、輪の内側の空は暗く、輪の内縁は赤くなります。') : T('Between the two extremes the ring is strongest beside the Sun.', '2 つの場合の中間では、輪は太陽の左右で最も明るくなります。'));
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c2', label: T('red light, 0.65 µm', '赤い光 0.65 µm') }, { c: 'c4', label: T('violet light, 0.40 µm', '紫の光 0.40 µm') }, { c: 'hl', label: T('least bend', '最小の曲がり') }]);
      st.pp = { inc, A, pick, nr, nv, d0 };
      const poly = (c) => (c.pick ? [[-R3, -HX], [R3, -HX], [R3, HX], [-R3, HX]] : L.seq(6, (j) => [Math.cos((j * PI) / 3), Math.sin((j * PI) / 3)]));
      // light travels along +x; the crystal is turned so that its entry face is met at incidence i
      const trace = (c, n) => {
        const nIn = c.pick ? [0, 1] : [Math.cos((5 * PI) / 6), Math.sin((5 * PI) / 6)], nOut = c.pick ? [-1, 0] : [0, -1];
        const turn = PI + c.inc - Math.atan2(nIn[1], nIn[0]), rot = ([x, y]) => [x * Math.cos(turn) - y * Math.sin(turn), x * Math.sin(turn) + y * Math.cos(turn)];
        const V = poly(c), NI2 = rot(nIn), NO = rot(nOut), face = (N) => { for (let j = 0; j < V.length; j++) { const a = V[j], b = V[(j + 1) % V.length], m = unit([b[1] - a[1], a[0] - b[0]]); if (dot(m, N) > 0.999) return [a, b]; } return null; }, [a, b] = face(nIn), [p, q] = face(nOut);
        const u = refract([1, 0, 0], [NI2[0], NI2[1], 0], 1 / n), cand = []; for (let s = 1; s < 40; s++) { const P = rot([a[0] + ((b[0] - a[0]) * s) / 40, a[1] + ((b[1] - a[1]) * s) / 40]), den = dot(u, [NO[0], NO[1], 0]); if (den <= 0) continue; const Q0 = rot(p), k = dot(sub(Q0, P), NO) / den, X = [P[0] + k * u[0], P[1] + k * u[1]], q1 = rot(q), t = dot(sub(X, Q0), sub(q1, Q0)) / dot(sub(q1, Q0), sub(q1, Q0)); if (t > 0.02 && t < 0.98) cand.push([P, X]); }
        const m = cand[Math.floor(cand.length / 2)] || [rot(mul(add(a, b), 0.5)), null], out = m[1] ? refract(u, [-NO[0], -NO[1], 0], n) : null; return { turn, P: m[0], X: m[1], out, u, rot, NI2, NO };
      };
      st.trace = trace;
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.95 : 0.52, maxH: 500, camera: phone ? [0.9, -7.6, 5.2] : [0.8, -5.7, 3.9], target: [0.15, 0, -0.05], fov: 32,
        label: T('3D six-sided ice crystal with a ray of sunlight passing through two of its faces. Drag to rotate; drag the gold knob to turn the crystal.', '太陽の光線が 2 つの面を通り抜ける六角柱の氷の結晶の 3D 図。ドラッグで回転、金色のつまみで結晶を回せます。'),
        init(S) {
          st.flat = false; st.S3 = S; const TH = S.THREE;
          st.cr = new TH.Group(); st.in = new TH.Group(); st.cr.add(st.in); const g = new TH.CylinderGeometry(1, 1, 2 * HX, 6, 1).rotateX(PI / 2).toNonIndexed(); g.computeVertexNormals(); g.rotateZ(PI / 2);
          st.ice = new TH.Mesh(g, S.mat('#cfe6f7', { opacity: S.dark ? 0.26 : 0.38, rough: 0.04, coat: 1, coatRough: 0.02, flat: true })); st.ice.renderOrder = 5; st.in.add(st.ice);
          const e = L.seq(6, (j) => [Math.cos((j * PI) / 3), Math.sin((j * PI) / 3)]), seg = []; e.forEach((p, j) => { const q = e[(j + 1) % 6]; seg.push([[...p, HX], [...q, HX]], [[...p, -HX], [...q, -HX]], [[...p, -HX], [...p, HX]]); }); st.ed = S.lines(seg, { c: 'c1', opacity: 0.85, w: 2, add: false }); st.in.add(st.ed); S.add(st.cr);
          st.ray = rods(S, 40, beamMat(S), 12); st.dash = S.lines([], { c: 'muted', opacity: 0.85, w: 1.4 }); st.arc = S.polyline([[0, 0, 0], [0, 0, 1]], { c: 'hl', opacity: 1, w: 2.6 }); st.al = S.label('', [0, 0, 0], { c: 'hl' });
          st.sl = S.label(T('from the Sun', '太陽から'), [-2.4, 0, 0], { small: true });
          st.kn = S.handle([0, 1.35, 0], { c: 'hl', r: 0.085, plane: [[0, 0, 1], [0, 0, 0]], onDrag: (q) => { const a = Math.atan2(q.y, q.x), i = clamp(((((a - st.k0) % TAU) + TAU + PI) % TAU) - PI, rad(5), rad(89)); ctx.set('i', Math.round(deg(i) * 2) / 2); return [1.45 * Math.cos(st.k0 + i), 1.45 * Math.sin(st.k0 + i), 0]; } });
        },
        update(S) {
          const c = st.pp, list = [], t = trace(c, c.nr), w = S.dark ? linCol(S, [1, 0.97, 0.88]) : linCol(S, [0.86, 0.62, 0.16]), P3 = (p) => [p[0], p[1], 0];
          // in-plane trace lies in z = 0. Side faces: the crystal's axis is z. Top and side: the axis lies in the plane.
          st.cr.rotation.z = t.turn; st.in.rotation.set(0, 0, 0); if (c.pick) st.in.rotation.set(-PI / 2, 0, 0); if (c.pick) st.in.children.forEach((m) => { m.rotation.z = PI / 6; }); else st.in.children.forEach((m) => { m.rotation.z = 0; });
          list.push([P3([-2.9, t.P[1]]), P3(t.P), 0.026, w]);
          for (const [n, l, r] of [[c.nr, 0.65, 0.024], [c.nv, 0.42, 0.018]]) { const q = trace(c, n), col = linCol(S, lamRGB(l)); if (!q.X) { const u = q.u, X = add(q.P, [u[0] * 0.9, u[1] * 0.9]); list.push([P3(q.P), P3(X), r * 0.8, col]); continue; } const u = refract([1, 0, 0], [q.NI2[0], q.NI2[1], 0], 1 / n), den = dot(u, [q.NO[0], q.NO[1], 0]), k = dot(sub(t.X || q.X, t.P), q.NO) / den, X = [t.P[0] + k * u[0], t.P[1] + k * u[1]]; list.push([P3(t.P), P3(X), r * 0.85, col]); if (q.out) list.push([P3(X), P3([X[0] + 2.4 * q.out[0], X[1] + 2.4 * q.out[1]]), r, col]); else { const m = add(u, mul([q.NO[0], q.NO[1], 0], -2 * dot(u, [q.NO[0], q.NO[1], 0]))); list.push([P3(X), P3([X[0] + 0.5 * m[0], X[1] + 0.5 * m[1]]), r * 0.8, col]); } }
          st.ray.lay(list); const ok = t.X && t.out; st.arc.visible = !!ok; st.al.show(!!ok); st.dash.visible = !!ok;
          if (ok) { const a = Math.atan2(t.out[1], t.out[0]); st.dash.update(L.seq(12, (i) => [P3([t.X[0] + i * 0.2, t.X[1]]), P3([t.X[0] + i * 0.2 + 0.1, t.X[1]])])); st.arc.update(L.seq(31, (i) => P3([t.X[0] + 1.35 * Math.cos((a * i) / 30), t.X[1] + 1.35 * Math.sin((a * i) / 30)]))); st.al.set(P3([t.X[0] + 1.66 * Math.cos(a * 0.42), t.X[1] + 1.66 * Math.sin(a * 0.42)]), `\\(${nt(deg(c.d0), 1)}^\\circ\\)`); }
          st.k0 = PI / 2 + 0.35; const ka = st.k0 + c.inc; st.kn.setPlane([0, 0, 1], [0, 0, 0]); st.kn.at([1.45 * Math.cos(ka), 1.45 * Math.sin(ka), 0]); st.sl.set([-2.45, t.P[1] + 0.16, 0]); S._floorZ = c.pick ? -1.25 : -HX - 0.08; S.fitStage?.(); S.invalidate();
        },
        fallback() { st.flat = true; st.capA(); st.v3.replaceChildren(); const c = st.pp, f = L.fig(st.v3, { x: [-3, 3.2], y: [-1.7, 1.7], equal: true, axes: false, grid: false, maxH: 380 }), t = trace(c, c.nr); f.poly(poly(c).map((p) => t.rot(p)), { c: 'c1', fillOp: 0.12, w: 2 }); f.seg([-3, t.P[1]], t.P, { c: 'hl', w: 2.6 }); if (t.X) { f.seg(t.P, t.X, { c: 'c2', w: 2.2 }); if (t.out) f.arrow(t.X, [t.X[0] + 2 * t.out[0], t.X[1] + 2 * t.out[1]], { c: 'c2', w: 2.4 }); } },
      });
    },
  };
  const CC = LAM.map((l) => toRGB(xyz(l))), LSUM = [0, 1, 2].map((m) => LAM.reduce((s, l) => s + toRGB(xyz(l))[m], 0) / 7);
})();
