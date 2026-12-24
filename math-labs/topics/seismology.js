'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180, RE = 6371;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, seqOf = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const tm = (x, d) => String(fmt(x, d)).replace(/−/g, '-');

  /* ---------------- models (no DOM) ----------------
   * Plane waves in an elastic solid; the Rayleigh wave of a half-space (exact, any Poisson ratio); the Love wave of a soft
   * layer on a stiffer half-space (exact dispersion relation). Rays in a spherical Earth: speeds from the PREM polynomials
   * (Dziewonski and Anderson 1981, isotropic mean near the surface, crust in place of the ocean), cut into thin shells in
   * which v = a r^b, where distance and time have closed forms. Location by trilateration on the sphere.
   */
  /* ---------- surface waves ---------- */
  // c/beta from the Rayleigh equation, xi = (beta/alpha)^2
  function rayleighRatio(xi) { const f = (g) => g ** 3 - 8 * g * g + (24 - 16 * xi) * g - 16 * (1 - xi); let lo = 0.2, hi = 0.99999; for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (f(m) > 0 === f(hi) > 0) hi = m; else lo = m; } return Math.sqrt((lo + hi) / 2); }
  // amplitudes at depth z (positive down) for wavenumber k: horizontal U (times sin(kx - wt)) and upward W (times cos)
  function rayleigh(z, k, xi = 1 / 3) { const g = rayleighRatio(xi), q = Math.sqrt(1 - g * g * xi), s = Math.sqrt(1 - g * g), a = Math.exp(-q * k * z), b = Math.exp(-s * k * z); return { U: a - ((2 * q * s) / (1 + s * s)) * b, W: -q * (a - (2 / (1 + s * s)) * b), g, q, s }; }
  const rayleighFlip = (xi = 1 / 3) => { const { q, s } = rayleigh(0, 1, xi); return Math.log((1 + s * s) / (2 * q * s)) / (q - s) / TAU; };   // depth over wavelength where U changes sign
  // Love wave, fundamental mode: layer thickness H, speeds b1 < b2, rigidity ratio m = mu2/mu1; phase speed for wavelength lam
  function love(lam, H, b1, b2, m) {
    const k = TAU / lam, f = (c) => { const p = Math.sqrt(Math.max(0, (c * c) / (b1 * b1) - 1)), q = Math.sqrt(Math.max(0, 1 - (c * c) / (b2 * b2))); return p * Math.sin(k * H * p) - m * q * Math.cos(k * H * p); };
    // the fundamental root lies where the layer phase k H p is below pi/2
    let lo = b1 * (1 + 1e-12), hi = Math.min(b2, b1 * Math.sqrt(1 + (PI / (2 * k * H)) ** 2)); for (let i = 0; i < 120; i++) { const c = (lo + hi) / 2; if (f(c) > 0) hi = c; else lo = c; }
    const c = (lo + hi) / 2, p = Math.sqrt((c * c) / (b1 * b1) - 1), q = Math.sqrt(1 - (c * c) / (b2 * b2));
    return { c, k, p, q, amp: (z) => (z <= H ? Math.cos(k * p * z) : Math.cos(k * p * H) * Math.exp(-k * q * (z - H))) };
  }
  /* ---------- the Earth ---------- */
  const P3 = (a, x) => a.reduceRight((s, c) => s * x + c, 0);
  const PREM = [      // outer radius (km), Vp, Vs, density: polynomials in r/6371
    [1221.5, [11.2622, 0, -6.364], [3.6678, 0, -4.4475], [13.0885, 0, -8.8381]],
    [3480, [11.0487, -4.0362, 4.8023, -13.5732], [0], [12.5815, -1.2638, -3.6426, -5.5281]],
    [3630, [15.3891, -5.3181, 5.5242, -2.5514], [6.9254, 1.4672, -2.0834, 0.9783], [7.9565, -6.4761, 5.5283, -3.0807]],
    [5600, [24.952, -40.4673, 51.4832, -26.6419], [11.1671, -13.7818, 17.4575, -9.2777], [7.9565, -6.4761, 5.5283, -3.0807]],
    [5701, [29.2766, -23.6027, 5.5242, -2.5514], [22.3459, -17.2473, -2.0834, 0.9783], [7.9565, -6.4761, 5.5283, -3.0807]],
    [5771, [19.0957, -9.8672], [9.9839, -4.9324], [5.3197, -1.4836]],
    [5971, [39.7027, -32.6166], [22.3512, -18.5856], [11.2494, -8.0298]],
    [6151, [20.3926, -12.2569], [8.9496, -4.4597], [7.1089, -3.8045]],
    [6346.6, [4.1875, 3.9382], [2.1519, 2.3481], [2.691, 0.6924]],
    [6356, [6.8], [3.9], [2.9]],
    [RE, [5.8], [3.2], [2.6]],
  ];
  const RCMB = 3480, RICB = 1221.5;
  function prem(r, below = false) { const i = PREM.findIndex((q) => (below ? r <= q[0] : r < q[0])), q = PREM[i < 0 ? PREM.length - 1 : i], x = r / RE; return { vp: P3(q[1], x), vs: P3(q[2], x), rho: P3(q[3], x) }; }
  // thin shells, outermost first: [top, bottom, slowness radius at top, at bottom, b]
  function shells(which) {
    const out = []; let lo = 0;
    for (const q of PREM) { const n = Math.ceil((q[0] - lo) / 12), v = (r) => P3(q[which === 'P' ? 1 : 2], r / RE); for (let i = 0; i < n; i++) { const a = Math.max(1, lo + ((q[0] - lo) * i) / n), b = lo + ((q[0] - lo) * (i + 1)) / n, va = v(a), vb = v(b); out.push({ top: b, bot: a, et: vb > 0 ? b / vb : 0, eb: va > 0 ? a / va : 0, b: vb > 0 ? Math.log(vb / va) / Math.log(b / a) : 0 }); } lo = q[0]; }
    return out.reverse();
  }
  const SH = { P: shells('P'), S: shells('S') };
  /* a ray leaving radius rs downward with parameter p (s/rad): follows it to its turning point (or to a stop, for S at the core)
     and back to the surface. path = [r, angle, time]. In each shell: dDelta = [acos(p/eta)]/(1-b), dT = [sqrt(eta^2-p^2)]/(1-b). */
  function ray(p, which = 'P', rs = RE, keep = true) {
    const pts = [[rs, 0, 0]], up = []; let d = 0, t = 0, stop = false, deep = rs; const S = SH[which], ac = (e) => Math.acos(Math.min(1, p / e)), sq = (e) => Math.sqrt(Math.max(0, e * e - p * p));
    // the part of the shell containing the source
    const inner = S.map((s) => (s.top <= rs + 1e-9 ? s : s.bot < rs ? { ...s, top: rs, et: (s.et / 1) * Math.pow(rs / s.top, 1 - s.b) } : null)).filter(Boolean);
    if (inner[0].et < p) return null;
    for (const s of inner) {
      if (s.et === 0) { stop = true; break; }                       // S reaches liquid
      if (s.et < p) break;                                            // reflected at the top of a faster shell (grazing): turn here
      if (s.eb >= p) { d += (ac(s.et) - ac(s.eb)) / (1 - s.b); t += (sq(s.et) - sq(s.eb)) / (1 - s.b); deep = s.bot; if (keep) pts.push([deep, d, t]); }
      else { d += ac(s.et) / (1 - s.b); t += sq(s.et) / (1 - s.b); deep = s.top * Math.pow(p / s.et, 1 / (1 - s.b)); if (keep) pts.push([deep, d, t]); break; }
    }
    if (stop) return { p, stop: true, path: pts, deep, delta: d, time: t };
    // the way up mirrors the way down as far as rs, then goes on to the surface
    let d2 = 0, t2 = 0; const over = []; for (const s of S) if (s.top > rs + 1e-9) { const bt = s.bot < rs ? { eb: s.eb * Math.pow(rs / s.bot, 1 - s.b), bot: rs } : s; if (Math.min(s.et, bt.eb) < p) return null; over.push([s, bt]); }
    if (keep) for (let i = pts.length - 2; i >= 0; i--) up.push([pts[i][0], 2 * d - pts[i][1], 2 * t - pts[i][2]]);
    for (const [s, bt] of over.reverse()) { d2 += (ac(s.et) - ac(bt.eb)) / (1 - s.b); t2 += (sq(s.et) - sq(bt.eb)) / (1 - s.b); if (keep) up.push([s.top, 2 * d + d2, 2 * t + t2]); }
    const phase = which === 'S' ? 'S' : deep >= RCMB - 1e-6 ? 'P' : deep > RICB ? 'PKP' : 'PKIKP';
    return { p, phase, path: keep ? [...pts, ...up] : null, deep, delta: 2 * d + d2, time: 2 * t + t2 };
  }
  // travel-time branches: every ray parameter, sorted into phases, for a source at depth h (km)
  const brCache = new Map();
  function branches(which = 'P', h = 0) {
    const key = which + h; if (brCache.has(key)) return brCache.get(key);
    const rs = RE - h, v = which === 'P' ? prem(rs, true).vp : prem(rs, true).vs, pm = rs / v, out = { P: [], PKP: [], PKIKP: [], S: [] };
    const add = (p) => { const r = ray(p, which, rs, false); if (r && !r.stop) out[r.phase].push({ p, delta: r.delta / DEG, time: r.time, deep: r.deep }); };
    const n = 2600; for (let i = 1; i < n; i++) add((pm * i) / n);
    if (which === 'P') { const e1 = RCMB / prem(RCMB, true).vp, e2 = RCMB / prem(RCMB).vp; for (let i = 0; i <= 200; i++) { add(e2 + 1e-7 + (0.02 * e2 * i * i) / 4e4); add(e1 - 1e-7 - (0.02 * e1 * i * i) / 4e4); add(e2 - 1e-7 - (0.02 * e2 * i * i) / 4e4); } } else { const e = RCMB / prem(RCMB).vs; for (let i = 0; i <= 200; i++) add(e + 1e-7 + (0.02 * e * i * i) / 4e4); }
    for (const k in out) out[k].sort((a, b) => a.p - b.p);
    brCache.set(key, out); return out;
  }
  // first arrival at an angular distance (degrees); null where no ray of that kind comes up
  function arrivals(delta, which = 'P', h = 0) {
    const B = branches(which, h), out = [];
    for (const ph of which === 'P' ? ['P', 'PKP', 'PKIKP'] : ['S']) { let best = null; const b = B[ph]; for (let i = 1; i < b.length; i++) { const a = b[i - 1], c = b[i]; if (Math.abs(c.delta - a.delta) > 6 || (a.delta - delta) * (c.delta - delta) > 0) continue; const u = c.delta === a.delta ? 0 : (delta - a.delta) / (c.delta - a.delta), t = lerp(a.time, c.time, u), p = lerp(a.p, c.p, u); if (!best || t < best.time) best = { phase: ph, time: t, p }; } if (best) out.push(best); }
    return out.sort((a, b) => a.time - b.time);
  }
  const first = (delta, which, h = 0) => { const a = arrivals(delta, which, h); return a.length ? a[0].time : null; };
  // where direct P ends, and where the PKP rays begin again
  function shadow(which = 'P') { const B = branches(which), end = Math.max(...B[which].map((q) => q.delta)); if (which === 'S') return [end, 180]; return [end, Math.min(...B.PKP.map((q) => q.delta))]; }
  const massOf = () => { let m = 0, lo = 0; for (const q of PREM) { for (let i = 0; i < 400; i++) { const a = lo + ((q[0] - lo) * (i + 0.5)) / 400, dr = (q[0] - lo) / 400; m += 4 * PI * a * a * P3(q[3], a / RE) * dr * 1e12; } lo = q[0]; } return m; };
  /* ---------- location ---------- */
  const vec = (lat, lon) => [Math.cos(lat * DEG) * Math.cos(lon * DEG), Math.cos(lat * DEG) * Math.sin(lon * DEG), Math.sin(lat * DEG)];
  const latlon = (v) => { const r = Math.hypot(...v); return [Math.asin(v[2] / r) / DEG, Math.atan2(v[1], v[0]) / DEG]; };
  const angle = (a, b) => { const c = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; return Math.atan2(Math.hypot(...c), a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / DEG; };
  let spT = null;
  const spTable = () => (spT = spT || seqOf(191, (i) => { const d = 1 + i * 0.5; return [d, first(d, 'S') - first(d, 'P')]; }).filter((q) => Number.isFinite(q[1])));
  function distanceOf(sp) { const t = spTable(); if (sp <= t[0][1]) return t[0][0]; for (let i = 1; i < t.length; i++) if (sp <= t[i][1]) return lerp(t[i - 1][0], t[i][0], (sp - t[i - 1][1]) / (t[i][1] - t[i - 1][1])); return t[t.length - 1][0]; }
  const spOf = (d) => { const t = spTable(); for (let i = 1; i < t.length; i++) if (d <= t[i][0]) return lerp(t[i - 1][1], t[i][1], (d - t[i - 1][0]) / (t[i][0] - t[i - 1][0])); return t[t.length - 1][1]; };
  const circle = (c, d, n = 96) => { const u = Math.abs(c[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], e = [c[1] * u[2] - c[2] * u[1], c[2] * u[0] - c[0] * u[2], c[0] * u[1] - c[1] * u[0]], l = Math.hypot(...e), a = e.map((x) => x / l), b = [c[1] * a[2] - c[2] * a[1], c[2] * a[0] - c[0] * a[2], c[0] * a[1] - c[1] * a[0]]; return seqOf(n + 1, (i) => { const t = (TAU * i) / n, s = Math.sin(d * DEG), k = Math.cos(d * DEG); return [0, 1, 2].map((j) => k * c[j] + s * (Math.cos(t) * a[j] + Math.sin(t) * b[j])); }); };
  // the point whose distances to the stations fit best (least squares), by a coarse search and then Newton-like shrinking steps
  function locate(st, dist) {
    const miss = (v) => st.reduce((s, c, i) => s + (angle(v, c) - dist[i]) ** 2, 0); let best = null, bm = Infinity;
    for (let la = -88; la <= 88; la += 4) for (let lo = -180; lo < 180; lo += 4 / Math.max(0.1, Math.cos(la * DEG))) { const v = vec(la, lo), m = miss(v); if (m < bm) { bm = m; best = [la, lo]; } }
    for (let h = 3; h > 1e-5; ) { let moved = false; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const q = [clamp(best[0] + a * h, -90, 90), best[1] + (b * h) / Math.max(0.05, Math.cos(best[0] * DEG))], m = miss(vec(...q)); if (m < bm) { bm = m; best = q; moved = true; } } if (!moved) h /= 2; }
    return { lat: best[0], lon: ((best[1] + 540) % 360) - 180, rms: Math.sqrt(bm / st.length) };
  }
  const M = { RE, RCMB, RICB, rayleighRatio, rayleigh, rayleighFlip, love, prem, ray, branches, arrivals, first, shadow, massOf, vec, latlon, angle, circle, distanceOf, spOf, locate };
  (window.LabModels = window.LabModels || {}).seismology = M;

  // columns of a lab, built once and kept between renders
  const isFlat = (st) => !!st.flat || !!st.__v3fallback || /[?&]flat\b/.test(location.search);
  function frameOf(ctx, make) { const st = ctx.state; if (!st.frame || !st.frame.isConnected) { st.anim?.stop(); st.anim = null; ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); make(st); } return st; }
  const sideBySide = (s) => {
    const row = L.h('div', 'lab-row is-wide', s.frame); s.c1 = L.h('div', 'lab-col', row); s.c2 = L.h('div', 'lab-col', row);
    s.cap1 = L.h('p', 'lab-cap', s.c1); s.v3 = L.h('div', '', s.c1); s.bar = L.h('div', '', s.c1);
    s.cap2 = L.h('p', 'lab-cap', s.c2); s.g2 = L.h('div', '', s.c2); s.cap3 = L.h('p', 'lab-cap', s.c2); s.g3 = L.h('div', '', s.c2); s.leg = L.h('div', '', s.frame);
  };

  /* ================= 1. four ways for rock to shake (scene unit: 10 m) ================= */
  const VS = 400, VP = VS * Math.sqrt(3), H1 = 15, VS1 = 200, MR = (2000 * VS * VS) / (1800 * VS1 * VS1), LX = 16, LY = 6, LZ = 6, AMPU = 0.36;
  // displacement of the point (x, y, depth z), in scene units, at phase ph; lam in metres
  function motion(kind, lam, z10, lv) {
    const k = (TAU / lam) * 10;
    if (kind === 0) return { k, c: VP, f: (x, ph) => [AMPU * Math.sin(k * x - ph), 0, 0], amp: () => [1, 0, 0] };
    if (kind === 1) return { k, c: VS, f: (x, ph) => [0, 0, AMPU * Math.sin(k * x - ph)], amp: () => [0, 0, 1] };
    if (kind === 2) { const g = rayleighRatio(1 / 3), w0 = rayleigh(0, 1).W, at = (z) => { const r = rayleigh(z, k); return [r.U / w0, r.W / w0]; }; return { k, c: g * VS, f: (x, ph, z) => { const [u, w] = at(z); return [AMPU * u * Math.sin(k * x - ph), 0, AMPU * w * Math.cos(k * x - ph)]; }, amp: (z) => { const [u, w] = at(z); return [u, 0, w]; } }; }
    const v = lv ?? love(lam, H1, VS1, VS, MR); return { k, c: v.c, f: (x, ph, z) => [0, AMPU * v.amp(z * 10) * Math.sin(k * x - ph), 0], amp: (z) => [0, v.amp(z * 10), 0] };
  }
  M.motion = motion; M.WAVE = { VS, VP, H1, VS1, MR, AMPU };
  D['se-waves'] = {
    three: true,
    render(ctx, v) {
      const st = frameOf(ctx, sideBySide), kind = Math.round(v.wave), lam = v.lam, dep = v.depth / 10, m = motion(kind, lam), fr = m.c / lam, a = m.amp(dep), surf = kind >= 2;
      const NAME = [T('P wave', 'P 波'), T('S wave', 'S 波'), T('Rayleigh wave', 'レイリー波'), T('Love wave', 'ラブ波')][kind];
      const slow = fr * 2.4;       // one period drawn in 2.4 s
      L.setText(st.cap1, [
        T(tx`A P wave crossing a block of rock deep underground, 160 m long. The painted squares are 10 m wide: they bunch up and spread out along the line of travel. The motion is exaggerated many thousands of times.`, tx`地下深くの、長さ 160 m の岩の塊を P 波が横切るところです。描かれたます目は 10 m で、進む向きに沿って縮んだり広がったりします。動きは何千倍にも誇張しています。`),
        T(tx`An S wave in the same block. Every square becomes a leaning diamond of the same area: the rock is sheared, not squeezed. The motion is exaggerated many thousands of times.`, tx`同じ岩の塊の中の S 波です。どのます目も、面積を変えずに傾いたひし形になります。岩は押し縮められるのではなく、ずらされているのです。動きは何千倍にも誇張しています。`),
        T(tx`A Rayleigh wave along the surface of firm ground, moving to the right. ${isFlat(st) ? '' : 'Each gold loop is the path of one point of the ground. '}The motion is exaggerated many thousands of times${isFlat(st) ? '.' : ', the houses are not.'}`, tx`硬い地盤の表面を右へ進むレイリー波です。${isFlat(st) ? '動きは何千倍にも誇張しています。' : '金色の輪の一つ一つは、地面の 1 点がたどる道筋です。動きは何千倍にも誇張していますが、家の大きさは実際のとおりです。'}`),
        T(tx`A Love wave: the ground snakes from side to side${isFlat(st) ? ' (seen here from above)' : ''}. It needs a slow layer on top, here 15 m of soft soil${isFlat(st) ? '' : ' (paler)'} over firm ground, which traps it. The motion is exaggerated many thousands of times.`, tx`ラブ波です。地面が左右に蛇行します${isFlat(st) ? '（ここでは上から見ています）' : ''}。波を閉じ込めるための遅い層が上に必要で、ここでは硬い地盤の上に、15 m の軟らかい土${isFlat(st) ? '' : '（淡い色）'}が載っています。動きは何千倍にも誇張しています。`)][kind]);
      L.setText(st.cap2, T(tx`What an instrument at the marked point records: motion forward, sideways and up, over two periods.`, tx`印を付けた点に置いた計器の記録です。前後、左右、上下の動きを、2 周期分示しています。`));
      L.setText(st.cap3, surf ? T(tx`Size of the motion at each depth, relative to the ${kind === 2 ? 'vertical ' : ''}motion of the surface. Drag the point to move the instrument.`, tx`それぞれの深さでの動きの大きさを、地表の${kind === 2 ? '上下の' : ''}動きに対する比で示しています。点をドラッグすると計器が動きます。`) : T(tx`A plane wave shakes every depth alike. Drag the point, then compare with the two surface waves.`, tx`平面波は、どの深さも同じように揺らします。点をドラッグしてから、2 つの表面波と比べてください。`));
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const P = 1 / fr, g = L.fig(st.g2, { x: [0, 2 * P * 1000], y: [-1.2, 5.9], aspect: 0.62, maxH: 260, grid: false, xlabel: T('time (ms)', '時間（ms）'), ticksY: [] });
      [T('forward', '前後'), T('sideways', '左右'), T('up', '上下')].forEach((q, i) => g.text(0, 2 * i + 1.02, q, { small: true, anchor: 'start', dx: 6, c: ['c1', 'c3', 'c2'][i], layer: 'main' }));
      const xp = -1, comp = (t) => m.f(xp, TAU * t, dep).map((q) => q / AMPU);
      [[0, 0, 'c1'], [1, 2, 'c3'], [2, 4, 'c2']].forEach(([i, y, c]) => { g.hline(y, { c: 'muted', w: 0.7, op: 0.5, layer: 'under' }); g.line(L.sample(0, 2, 160, (t) => [t * P * 1000, y + 0.82 * comp(t)[i]]), { c, w: 2.4 }); });
      const h = L.fig(st.g3, { x: [-0.62, 1.12], y: [-57, 3], aspect: 0.86, maxH: 320, xlabel: T('size of the motion', '動きの大きさ'), ylabel: 'm', ticksY: [[0, '0'], [-10, '10'], [-20, '20'], [-30, '30'], [-40, '40'], [-50, '50']] });
      if (kind === 3) { h.rect(-0.62, -H1, 1.74, H1, { c: 'hl', fo: 0.1, nostroke: true, layer: 'under' }); h.hline(-H1, { c: 'muted', dash: '4 4', layer: 'under' }); h.text(1.08, -H1 + 2.2, T('soft soil', '軟らかい土'), { small: true, anchor: 'end', c: 'muted', layer: 'main' }); }
      const dl = L.seq(121, (i) => (57 * i) / 120), pr = [[0, 'c1'], [1, 'c3'], [2, 'c2']].filter(([i]) => (kind === 0 ? i === 0 : kind === 1 ? i === 2 : kind === 2 ? i !== 1 : i === 1));
      pr.forEach(([i, c]) => h.line(dl.map((d) => [m.amp(d / 10)[i], -d]), { c, w: 2.6 }));
      if (kind === 2) { const zf = rayleighFlip() * lam; if (zf < 56) { h.hline(-zf, { c: 'muted', dash: '4 4', w: 1.1 }); h.text(1.08, -zf, T('loops reverse', '回る向きが逆になる'), { small: true, anchor: 'end', dy: -6, c: 'muted', layer: 'main' }); } }
      const hv = m.amp(dep)[pr[pr.length - 1][0]]; h.handle(clamp(hv, -0.6, 1.1), -v.depth, { c: 'hl', axis: 'y', bounds: [-0.62, 1.12, -55, 0], label: T('depth of the instrument', '計器の深さ'), onDrag: (x, y) => ctx.set('depth', clamp(Math.round(-y), 0, 55)) });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('along the direction of travel', '進む向き') }, { c: 'c3', label: T('sideways', '左右') }, { c: 'c2', label: T('up and down', '上下') }, { c: 'hl', label: T('the instrument', '計器') }]);
      const sg = Math.sign(a[0]) || 1;
      ctx.readout([
        { k: T('speed', '速さ'), v: tx`\(${tm(m.c, 0)}\ \mathrm{m/s}\)`, tone: 'key' },
        { k: T('frequency', '振動数'), v: tx`\(${tm(fr, 1)}\ \mathrm{Hz}\)` },
        { k: T('speed over the S speed of the firm ground', '硬い地盤の S 波に対する速さの比'), v: tx`\(${tm(m.c / VS, 3)}\)` },
        ...(surf ? [{ k: T('motion at the instrument, relative to the surface', '計器の位置での動き（地表との比）'), v: tx`\(${tm(kind === 2 ? Math.abs(a[2]) : a[1], 2)}\)` }] : []),
        ...(kind === 2 ? [{ k: T('loop at this depth', 'この深さでの回り方'), v: Math.abs(a[0]) < 0.012 ? T('straight up and down', '真っすぐ上下') : sg > 0 ? T('backward at the top', '上で後ろ向き') : T('forward at the top', '上で前向き') }] : []),
      ], [
        T(tx`The P wave is always the fastest, because squeezing rock is harder than shearing it: here it is \(\sqrt3\) times as fast as the S wave.`, tx`P 波はいつも最も速い波です。岩は、ずらすより押し縮める方が硬いからです。ここでは S 波の \(\sqrt3\) 倍の速さです。`),
        T('A liquid cannot be sheared, so an S wave cannot enter one. That single fact revealed the Earth’s liquid core.', '液体はずらしても元に戻ろうとしないので、S 波は液体に入れません。この事実だけから、地球の核が液体であることがわかりました。'),
        T('At the crest of the wave the ground moves backward, against the direction of travel, the opposite of a wave at sea. Below about a fifth of a wavelength the loops turn the other way.', '波の山では、地面は進む向きと逆の後ろ向きに動きます。海の波とは反対です。波長の約 5 分の 1 より深いところでは、輪を回る向きが逆になります。'),
        T(tx`Long waves reach down into the firm ground and travel nearly at its speed, ${VS} m/s. Short ones stay in the soil and travel nearly at its speed, ${VS1} m/s. So a Love wave spreads out as it goes, the long waves arriving first.`, tx`長い波は硬い地盤まで届き、その速さ ${VS} m/s 近くで進みます。短い波は土の中にとどまり、土の速さ ${VS1} m/s 近くで進みます。そのためラブ波は進むにつれて広がり、長い波が先に着きます。`)][kind]);
      st.show = (ph) => {
        g.clear('over'); const tt = ((ph / TAU) % 2 + 2) % 2; g.vline(tt * P * 1000, { c: 'hl', w: 1.6, layer: 'over' }); comp(tt).forEach((q, i) => g.dot(tt * P * 1000, i * 2 + 0.82 * q, { c: ['c1', 'c3', 'c2'][i], r: 4.5, layer: 'over' }));
        st.block?.(ph, m, kind, dep);
        if (st.stick) { const s = st.stick; s.clear('over'); const top = kind === 3; for (let i = 0; i <= LX; i++) s.line(L.sample(0, LZ, 16, (z) => { const x = i - LX / 2, d = m.f(x, ph, top ? 0 : z); return top ? [x + d[0], z - LZ + d[1]] : [x + d[0], -z + d[2]]; }), { c: 'muted', w: 1.1, layer: 'over' }); for (let j = 0; j <= LZ; j++) s.line(L.sample(-LX / 2, LX / 2, 90, (x) => { const d = m.f(x, ph, top ? 0 : j); return top ? [x + d[0], j - LZ + d[1]] : [x + d[0], -j + d[2]]; }), { c: j ? 'muted' : 'c1', w: j ? 1.1 : 2.4, layer: 'over' }); const d = m.f(xp, ph, top ? 0 : dep); s.dot(xp + d[0], (top ? -LZ / 2 : -dep) + (top ? d[1] : d[2]), { c: 'hl', r: 7, layer: 'over' }); }
      };
      st.setDepth = (d) => ctx.set('depth', d);
      let ph = st.ph ?? 1.1; st.anim?.stop(); st.bar.replaceChildren();
      st.anim = L.animator(st.bar, (dt, t, lab) => { ph += (TAU * dt) / 2.4; st.ph = ph; st.show(ph); lab.textContent = T(`${NAME}, slowed ${fmt(slow, 0)} times`, `${NAME}、${fmt(slow, 0)} 倍に遅くして表示`); return true; }, { autoplay: true });
      const phone = (ctx.host.clientWidth || 900) < 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.86 : 0.8, maxH: 520, camera: phone ? [-10, -30, 12.5] : [-8, -23.6, 10], target: [0.1, 0, -2.2], fov: 33, maxPolar: 1.62,
        label: T('3D block of ground crossed by a seismic wave. Drag to rotate.', '地震波が横切る地盤の塊の 3D 模型。ドラッグで回転できます。'),
        init(S) { st.flat = false; S.backdrop(); buildBlock(S, st, xp); },
        update() { st.show(ph); },
        fallback() { st.flat = true; if (!st.stick || !st.stickHost?.isConnected) { st.v3.replaceChildren(); st.stickHost = L.h('div', '', st.v3); st.stick = L.fig(st.stickHost, { x: [-8.8, 8.8], y: [-6.8, 0.9], equal: true, axes: false, grid: false, maxH: 340 }); } st.show(ph); },
      });
    },
  };
  function buildBlock(S, st, xp) {
    const TH = S.THREE, { fbm3 } = S.noise, mixc = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
    // painted lines every 10 m; w and h in squares
    const grid = (u, v, w, h, px) => { const a = u * w, b = v * h, da = Math.abs(a - Math.round(a)), db = Math.abs(b - Math.round(b)); return Math.min(da, db) < px; };
    const line = (c, on) => (on ? mixc(c, [250, 246, 236], 0.72) : c), W = 1280;
    const rock = (w, h, o = 0) => S.canvasTexture(W * (w / LX), W * (h / LX), (u, v) => { const x = u * w, z = v * h, q = fbm3(x * 0.55 + o, z * 2.4 + 1.2 * fbm3(x * 0.3, z * 0.4 + o, 2, 2), o, 4), s = fbm3(x * 5, z * 6, 3 + o, 2); return line(mixc(mixc([116, 104, 95], [168, 151, 132], q * 1.5 - 0.25), [70, 62, 58], clamp((s - 0.62) * 2, 0, 0.5)), grid(u, v, w, h, 0.022)); });
    const ground = (w, h, soft, o = 0) => S.canvasTexture(W * (w / LX), W * (h / LX), (u, v) => {
      const x = u * w, z = v * h, q = fbm3(x * 0.6 + o, z * 2.2, o + 5, 4), s = fbm3(x * 6 + o, z * 6, 9, 2), wob = 0.06 * (fbm3(x * 0.8 + o, 3, 1, 3) - 0.5);
      let c = mixc([128, 110, 92], [172, 150, 122], q * 1.5 - 0.25); if (soft && z < H1 / 10 + wob) c = mixc([198, 168, 120], [222, 198, 152], q); if (z < 0.16 + wob) c = [78, 58, 40]; if (z < 0.05) c = [92, 128, 62]; if (s > 0.68 && z > 0.2) c = mixc(c, [90, 80, 72], 0.4); return line(c, grid(u, v, w, h, 0.022)); });
    const grassT = S.canvasTexture(W, W * (LY / LX), (u, v) => { const x = u * LX, y = v * LY, q = fbm3(x * 0.8, y * 0.8, 7, 4), s = fbm3(x * 14, y * 14, 2, 2); return line(mixc(mixc([96, 132, 62], [142, 160, 84], q * 1.4 - 0.2), [66, 98, 44], s * 0.55), grid(u, v, LX, LY, 0.022)); });
    const tex = { rock: [rock(LX, LY, 4), rock(LX, LZ), rock(LY, LZ, 11)], firm: [grassT, ground(LX, LZ, false), ground(LY, LZ, false, 7)], soft: [grassT, ground(LX, LZ, true), ground(LY, LZ, true, 7)] };
    Object.values(tex).flat().forEach((t) => { t.anisotropy = 8; });
    // five faces, each a sheet of vertices that the wave moves; [u, v] in 0..1 to a rest position
    const faces = [
      { k: 0, nu: 72, nv: 16, p: (u, w) => [(u - 0.5) * LX, (0.5 - w) * LY, 0] },
      { k: 1, nu: 72, nv: 22, p: (u, w) => [(u - 0.5) * LX, -LY / 2, -w * LZ] },
      { k: 1, nu: 72, nv: 22, p: (u, w) => [(0.5 - u) * LX, LY / 2, -w * LZ] },
      { k: 2, nu: 18, nv: 22, p: (u, w) => [LX / 2, (u - 0.5) * LY, -w * LZ] },
      { k: 2, nu: 18, nv: 22, p: (u, w) => [-LX / 2, (0.5 - u) * LY, -w * LZ] },
      { k: 1, nu: 72, nv: 16, p: (u, w) => [(u - 0.5) * LX, (w - 0.5) * LY, -LZ] },
    ].map((f) => {
      const n = (f.nu + 1) * (f.nv + 1), pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), rest = [], idx = []; let q = 0;
      for (let i = 0; i <= f.nu; i++) for (let j = 0; j <= f.nv; j++) { const p = f.p(i / f.nu, j / f.nv); rest.push(p); uv[2 * q] = i / f.nu; uv[2 * q + 1] = 1 - j / f.nv; q++; }
      for (let i = 0; i < f.nu; i++) for (let j = 0; j < f.nv; j++) { const a = i * (f.nv + 1) + j, b = a + f.nv + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
      const geo = new TH.BufferGeometry(); geo.setIndex(idx); geo.setAttribute('position', new TH.BufferAttribute(pos, 3)); geo.setAttribute('uv', new TH.BufferAttribute(uv, 2)); geo.setAttribute('normal', new TH.BufferAttribute(new Float32Array(n * 3), 3));
      const mat = S.mat('#ffffff', { map: tex.rock[f.k], rough: 0.92, coat: 0 }), mesh = new TH.Mesh(geo, mat); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; S.add(mesh); return { ...f, rest, pos, geo, mat };
    });
    // houses and trees riding on the surface
    const town = new TH.Group(); S.add(town); const wall = S.mat('#e9e2d3', { rough: 0.7, coat: 0 }), roofM = ['#a5533c', '#6d7680', '#8a5a3c'].map((c) => S.mat(c, { rough: 0.65, coat: 0.1 })), door = S.mat('#4d5a66', { rough: 0.3, coat: 0.6 }), leaf = S.mat('#47713a', { rough: 0.9, coat: 0 }), bark = S.mat('#6b4c34', { rough: 0.9, coat: 0 });
    const riders = [], add = (o, x, y, r = 0) => { town.add(o); riders.push({ o, x, y, r }); };
    const mesh = (g, m, x, y, z, p) => { const q = new TH.Mesh(g, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; p.add(q); return q; };
    const gable = (w, d, h) => new TH.ExtrudeGeometry(new TH.Shape([[-w / 2, 0], [w / 2, 0], [0, h]].map(([a, b]) => new TH.Vector2(a, b))), { depth: d, bevelEnabled: false }).rotateX(PI / 2).translate(0, d / 2, 0);
    [[-6.2, -1.4, 0, 0.1], [-3.4, 0.7, 1, -0.15], [1.2, -1.2, 2, 0.05], [3.5, 1.0, 0, 0.2], [6.3, -1.0, 1, -0.05]].forEach(([x, y, c, r]) => { const o = new TH.Group(), w = 0.8, d = 1.0, h = 0.5; mesh(new TH.BoxGeometry(w, d, h + 0.12), wall, 0, 0, h / 2 - 0.06, o); mesh(gable(w + 0.16, d + 0.16, 0.36), roofM[c], 0, 0, h, o); mesh(new TH.BoxGeometry(0.17, 0.02, 0.3), door, -0.15, -d / 2 - 0.006, 0.15, o); mesh(new TH.BoxGeometry(0.2, 0.02, 0.16), door, 0.18, -d / 2 - 0.006, 0.3, o); mesh(new TH.BoxGeometry(0.02, 0.3, 0.16), door, -w / 2 - 0.006, 0.05, 0.3, o); mesh(new TH.BoxGeometry(0.12, 0.12, 0.3), roofM[1], 0.2, 0.25, h + 0.28, o); add(o, x, y, r); });
    [[-7.2, 1.6, 1], [-5.0, 2.0, 0.8], [-4.9, -2.2, 0.7], [-1.9, 1.9, 1.1], [-0.4, 2.3, 0.85], [2.5, 2.1, 0.9], [2.7, -2.3, 0.75], [5.2, 2.2, 1.05], [7.2, 1.3, 0.9], [4.7, -2.0, 0.8], [-2.3, -2.3, 0.6]].forEach(([x, y, s]) => { const o = new TH.Group(); mesh(new TH.CylinderGeometry(0.045, 0.06, 0.34, 10).rotateX(PI / 2), bark, 0, 0, 0.13, o); for (const [r, z, k] of [[0.3, 0.52, 0], [0.24, 0.74, 1], [0.16, 0.95, 2]]) mesh(new TH.ConeGeometry(r, 0.42, 18).rotateX(PI / 2), leaf, 0, 0, z, o); o.scale.setScalar(s); add(o, x, y); });
    // loops traced by points under one another on the front face, and the moving points themselves
    const DS = [0, 1, 2, 3, 4, 5], YF = -LY / 2 - 0.05, loops = S.lines([], { c: 'hl', w: 2.6, opacity: 1 }), dots = S.points(DS.map(() => [0, 0, 0]), { c: 'hl', r: 0.09, rough: 0.4 });
    const probe = S.handle([xp, YF - 0.1, 0], { c: 'hl', r: 0.17, plane: [[0, 1, 0], [0, YF - 0.1, 0]], bounds: [xp, xp, -9, 9, -5.5, 0], onDrag: (q) => { st.setDepth?.(clamp(Math.round(-q.z * 10), 0, 55)); return probe.position.clone(); } });
    const lab = S.label(T('instrument', '計器'), [xp + 1.4, YF, -0.6], { small: true, c: 'hl', to: [xp, YF, 0] }), way = S.arrow([-1.6, 0.6, 2.5], [3.4, 0, 0], { c: 'c1', r: 0.06, noShadow: true }); S.label(T('the wave travels this way', '波の進む向き'), [0.1, 0.6, 2.75], { small: true, align: 'middle' }); void way;
    let last = '';
    st.block = (ph, m, kind, dep) => {
      const set = kind < 2 ? tex.rock : kind === 2 ? tex.firm : tex.soft, key = `${kind}|${m.k}`;
      if (faces[0].mat.map !== set[0]) { faces.forEach((f) => { f.mat.map = set[f.k]; f.mat.needsUpdate = true; }); } town.visible = kind >= 2;
      if (key !== last) { last = key; const segs = []; DS.forEach((d) => { let p = null; for (let i = 0; i <= 40; i++) { const u = m.f(xp, (TAU * i) / 40, d), q = [xp + u[0], YF + (kind === 3 ? u[1] : 0) - (kind === 3 ? 0.02 : 0), -d + u[2]]; if (p) segs.push([p, q]); p = q; } }); loops.update(segs); }
      for (const f of faces) { let q = 0; for (const p of f.rest) { const u = m.f(p[0], ph, -p[2]); f.pos[q] = p[0] + u[0]; f.pos[q + 1] = p[1] + u[1]; f.pos[q + 2] = p[2] + u[2]; q += 3; } f.geo.attributes.position.needsUpdate = true; f.geo.computeVertexNormals(); }
      if (kind >= 2) for (const { o, x, y, r } of riders) { const u = m.f(x, ph, 0), a = m.f(x + 0.1, ph, 0), b = m.f(x - 0.1, ph, 0); o.position.set(x + u[0], y + u[1], u[2]); o.rotation.set(0, -Math.atan((a[2] - b[2]) / 0.2), r + Math.atan((a[1] - b[1]) / 0.2)); }
      const at = (d) => { const u = m.f(xp, ph, d); return [xp + u[0], YF + u[1], -d + u[2]]; }; dots.update(DS.map(at)); const q = at(dep); probe.at([q[0], q[1] - 0.06, q[2]]); lab.point([q[0], q[1] - 0.06, q[2]]); lab.set([xp + 1.5, YF, -dep - 0.75]); S.invalidate();
    };
  }

  /* ================= 2. rays through a cutaway Earth (scene unit: one Earth radius) ================= */
  const EV = [
    { en: 'Japan, 2011', ja: '日本、2011 年', lat: 38.3, lon: 142.37, M: 9.1, g: 160, st: [['Anchorage', 'アンカレジ', 61.22, -149.9], ['Honolulu', 'ホノルル', 21.31, -157.86], ['Bangkok', 'バンコク', 13.76, 100.5]] },
    { en: 'Chile, 2010', ja: 'チリ、2010 年', lat: -36.12, lon: -72.9, M: 8.8, g: 60, st: [['Rio de Janeiro', 'リオデジャネイロ', -22.91, -43.17], ['Bogotá', 'ボゴタ', 4.71, -74.07], ['Easter Island', 'イースター島', -27.13, -109.35]] },
    { en: 'Sumatra, 2004', ja: 'スマトラ、2004 年', lat: 3.3, lon: 95.98, M: 9.1, g: 150, st: [['Nairobi', 'ナイロビ', -1.29, 36.82], ['Tokyo', '東京', 35.68, 139.69], ['Perth', 'パース', -31.95, 115.86]] },
    { en: 'Alaska, 1964', ja: 'アラスカ、1964 年', lat: 60.91, lon: -147.34, M: 9.2, g: -40, st: [['Tokyo', '東京', 35.68, 139.69], ['Denver', 'デンバー', 39.74, -104.99], ['Reykjavik', 'レイキャビク', 64.15, -21.94]] },
  ];
  M.EV = EV;
  const PHC = { P: 'c1', PKP: 'c3', PKIKP: 'c4', S: 'c2' }, F1 = -162 * DEG, F2 = -56 * DEG, MIN = 60;      // the two cut faces, azimuths about the axis through the earthquake
  // a fan of rays, evenly spread over the surface where they come up; [phase, path as (r/R, angle, time)]
  const fanCache = {};
  function fan(which) {
    if (fanCache[which]) return fanCache[which]; const B = branches(which), out = [], pick = (b, step, ph) => { let d0 = -99; for (const q of b) if (Math.abs(q.delta - d0) >= step) { d0 = q.delta; const r = ray(q.p, which); if (r) out.push([ph, r.path.map(([a, d, t]) => [a / RE, d, t]), false]); } };
    pick(B[which], 7, which); if (which === 'P') { pick(B.PKP, 4, 'PKP'); pick(B.PKIKP, 9, 'PKIKP'); } else { const pc = RCMB / prem(RCMB).vs; for (let i = 1; i < 9; i++) { const r = ray((pc * i) / 9, 'S'); out.push(['S', r.path.map(([a, d, t]) => [a / RE, d, t]), true]); } }
    return (fanCache[which] = out);
  }
  const posAt = (path, t) => { if (t >= path[path.length - 1][2]) return null; let lo = 0, hi = path.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (path[m][2] > t) hi = m; else lo = m; } const u = (t - path[lo][2]) / Math.max(1e-9, path[hi][2] - path[lo][2]); return [lerp(path[lo][0], path[hi][0], u), lerp(path[lo][1], path[hi][1], u)]; };
  M.fan = fan; M.posAt = posAt;
  const mmss = (t) => (t === null ? '' : `${Math.floor(Math.round(t) / 60)}:${String(Math.round(t) % 60).padStart(2, '0')}`);
  const PHN = { P: T('direct P', '直達 P 波'), PKP: T('P through the outer core', '外核を通った P 波'), PKIKP: T('P through the inner core', '内核を通った P 波'), S: T('direct S', '直達 S 波') };
  D['se-globe'] = {
    three: true,
    render(ctx, v) {
      const st = frameOf(ctx, sideBySide), which = Math.round(v.wave) === 1 ? 'S' : 'P', ev = EV[Math.round(v.site)], del = clamp(v.delta, 1, 179), sh = shadow(which), arr = arrivals(del, which), hit = arr[0] || null, r0 = hit ? ray(hit.p, which) : null, fp = first(del, 'P'), fs = first(del, 'S');
      L.setText(st.cap1, T(tx`The Earth cut open along the line from an earthquake at the top (${ev.en}). ${isFlat(st) ? '' : 'Drag the gold station round the rim. '}Each line is a ray, bent by the increasing speed of the rock. ${isFlat(st) ? '' : `The gray band on the globe is where no direct ${which} wave comes up. `}The layers are to scale.`, tx`一番上の震源（${ev.ja}）を通る線で切り開いた地球です。${isFlat(st) ? '' : '金色の観測点を縁に沿ってドラッグしてください。'}線の一本一本が地震波の経路で、深いほど速くなる岩の中で曲がります。${isFlat(st) ? '' : `地球の表面の灰色の帯は、直達 ${which} 波が届かない所です。`}層の厚さは実際の比率です。`));
      L.setText(st.cap2, T(tx`When the waves arrive, against distance round the Earth. Drag the point. In the gray band the direct ${which} wave is missing.`, tx`地球の表面に沿った距離に対する、波の到着時刻です。点をドラッグしてください。灰色の帯では直達 ${which} 波が届きません。`));
      L.setText(st.cap3, T(tx`Wave speed at each depth. The gold line is the deepest point of the ray to the station. In the liquid outer core the P wave drops from 13.7 to 8.1 km/s and the S wave stops.`, tx`それぞれの深さでの波の速さです。金色の線は、観測点へ届く波が通る最も深い所です。液体の外核では、P 波は 13.7 km/s から 8.1 km/s に下がり、S 波は進めなくなります。`));
      st.g2.replaceChildren(); st.g3.replaceChildren();
      const f = L.fig(st.g2, { x: [0, 180], y: [0, 27], aspect: 0.72, maxH: 300, xlabel: T('distance (degrees)', '距離（度）'), ylabel: T('min', '分'), ticksX: [0, 30, 60, 90, 120, 150, 180].map((q) => [q, String(q)]) });
      f.rect(sh[0], 0, sh[1] - sh[0], 27, { c: 'muted', fo: 0.2, nostroke: true, layer: 'under' });
      const BP = branches('P'), BS = branches('S'), curve = (b, c, on) => { const run = []; let cur = []; for (const q of b) { if (cur.length && Math.abs(q.delta - cur[cur.length - 1][0]) > 6) { run.push(cur); cur = []; } cur.push([q.delta, q.time / MIN]); } run.push(cur); run.forEach((r) => r.length > 1 && f.line(r, { c, w: on ? 2.6 : 1.6, op: on ? 1 : 0.55 })); };
      curve(BP.P, 'c1', which === 'P'); curve(BP.PKP, 'c3', which === 'P'); curve(BP.PKIKP, 'c4', which === 'P'); curve(BS.S, 'c2', which === 'S');
      f.text(62, 8.6, 'P', { small: true, c: 'c1', layer: 'main' }); f.text(56, 20.6, 'S', { small: true, c: 'c2', layer: 'main' });
      f.handle(del, hit ? hit.time / MIN : 1.2, { c: 'hl', axis: 'x', bounds: [1, 179, 0, 27], label: T('distance of the station', '観測点までの距離'), onDrag: (x) => ctx.set('delta', clamp(Math.round(x), 1, 179)) });
      const g = L.fig(st.g3, { x: [0, 15], y: [-6371, 0], aspect: 0.72, maxH: 280, xlabel: 'km/s', ylabel: T('1000 km', '千 km'), ticksY: [[0, '0'], [-2891, '2.9'], [-5150, '5.1'], [-6371, '6.4']] });
      g.rect(0, -5150, 15, 2259, { c: 'c2', fo: 0.08, nostroke: true, layer: 'under' }); const rs = L.seq(320, (i) => 1 + (6369 * i) / 319);
      g.line(rs.map((r) => [prem(r).vp, r - RE]), { c: 'c1', w: which === 'P' ? 2.6 : 1.7 }); g.line(rs.filter((r) => r > RCMB).map((r) => [prem(r).vs, r - RE]), { c: 'c2', w: which === 'S' ? 2.6 : 1.7 }); g.line(rs.filter((r) => r < RICB).map((r) => [prem(r).vs, r - RE]), { c: 'c2', w: 1.7 });
      g.text(14.7, -4100, T('liquid outer core', '液体の外核'), { small: true, anchor: 'end', c: 'muted', layer: 'main' }); if (r0) g.hline(r0.deep - RE, { c: 'hl', w: 2 });
      st.leg.replaceChildren(); L.legend(st.leg, [...(which === 'P' ? ['P', 'PKP', 'PKIKP'] : ['S']).map((k) => ({ c: PHC[k], label: PHN[k] })), { c: 'hl', label: T('to the station', '観測点へ') }, { c: 'muted', kind: 'fill', label: T('shadow', '影') }]);
      ctx.readout([
        { k: T('distance', '距離'), v: tx`\(${tm(del, 0)}^\circ=${tm(Math.round(del * DEG * RE), 0)}\ \mathrm{km}\)` },
        { k: T('first arrival here', '最初に届く波'), v: hit ? PHN[hit.phase] : T('none', 'なし'), tone: hit ? undefined : 'warn' },
        { k: T('travel time (min:s)', '到着までの時間（分:秒）'), v: hit ? mmss(hit.time) : T('none', 'なし'), tone: 'key' },
        { k: T('deepest point of the ray', '経路の最も深い所'), v: r0 ? tx`\(${tm(Math.round(RE - r0.deep), 0)}\ \mathrm{km}\)` : T('none', 'なし') },
        ...(fp !== null && fs !== null && del < 98 ? [{ k: T('S minus P (min:s)', 'S 波と P 波の時間差（分:秒）'), v: mmss(fs - fp) }] : []),
      ], which === 'S' ? (del > sh[0] ? T('Past about 103° no direct S wave arrives at all. Its rays would have to cross the outer core, and a liquid does not carry shear.', '約 103° より遠くには、直達 S 波はまったく届きません。経路は外核を横切らなければなりませんが、液体はせん断の波を伝えないからです。') : T('S rays bend like P rays but travel at little more than half the speed. The ones that would go deeper stop at the core.', 'S 波の経路も P 波と同じように曲がりますが、速さは P 波の半分あまりです。もっと深く進もうとする波は、核で止まります。'))
        : del > sh[0] && del < sh[1] ? (hit ? T('Inside the shadow of the core only a faint wave arrives, one that touched the inner core. In 1936 Inge Lehmann found the inner core from these unexpected arrivals.', '核の影の中には、内核に触れた弱い波だけが届きます。1936 年、インゲ・レーマンは、この予想外の波から内核を発見しました。') : T('Nothing direct comes up here. Rays that just miss the core surface before this point, and rays that enter it are bent down and come up beyond.', 'ここには直達波が届きません。核をかすめる波はここより手前に現れ、核に入った波は下向きに曲げられて、もっと遠くに現れます。'))
          : del >= sh[1] ? T('Beyond the shadow the waves have crossed the core. Slowed there, they are focused, and near 145° they arrive strongly.', '影の向こう側に届くのは、核を横切った波です。核で遅くなって集められるので、145° 付近には強い波が届きます。') : T('Rock stiffens with depth, so the lower part of a wave runs ahead and the ray turns back up. The farther the station, the deeper its ray has been.', '岩は深いほど硬くなるので、波の下側が先に進み、経路は上向きに戻ります。観測点が遠いほど、波は深い所を通っています。'));
      const rays = fan(which); st.show = (t) => {
        st.globe?.beads(rays, t); f.clear('over'); f.hline(Math.min(27, t / MIN), { c: 'hl', w: 1.2, dash: '4 3', layer: 'over' });
        if (st.stick) { const s = st.stick, at = (r, a, sg) => [sg * r * Math.sin(a), r * Math.cos(a)]; s.clear('over'); for (const [ph, path] of rays) for (const sg of [-1, 1]) s.line(path.map(([r, a]) => at(r, a, sg)), { c: PHC[ph], w: 1.2, layer: 'over' }); if (r0) s.line(r0.path.map(([r, a]) => at(r / RE, a, 1)), { c: 'hl', w: 3.2, layer: 'over' }); s.dot(...at(1, del * DEG, 1), { c: 'hl', r: 7, layer: 'over' }); s.dot(0, 1, { c: 'c2', r: 7, layer: 'over' }); for (const [ph, path] of rays) { const q = posAt(path, t); if (q) for (const sg of [-1, 1]) s.dot(...at(q[0], q[1], sg), { c: PHC[ph], r: 3.5, layer: 'over' }); } }
      };
      let clock = st.clock ?? 500; st.anim?.stop(); st.bar.replaceChildren();
      st.anim = L.animator(st.bar, (dt, t, lab) => { clock += 100 * dt; if (clock > 1500) clock = 0; st.clock = clock; st.show(clock); lab.textContent = T(`${mmss(clock)} after the earthquake`, `地震発生から ${mmss(clock)}`); return true; }, { autoplay: true });
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.98, maxH: 600, camera: [0.9, -4.9, 1.05], target: [0.02, 0, 0], fov: 27, maxPolar: 2.2, shadows: false,
        label: T('3D cutaway of the Earth with seismic rays. Drag to rotate.', '地震波の経路を示す地球の 3D 断面模型。ドラッグで回転できます。'),
        init(S) { st.flat = false; S.backdrop(); buildGlobe(S, st, (d) => ctx.set('delta', d)); },
        update() { st.globe.set(ev, which, rays, r0, del, sh); st.show(clock); },
        fallback() { st.flat = true; if (!st.stick || !st.stickHost?.isConnected) { st.v3.replaceChildren(); st.stickHost = L.h('div', '', st.v3); const s = st.stick = L.fig(st.stickHost, { x: [-1.1, 1.1], y: [-1.1, 1.1], equal: true, axes: false, grid: false, maxH: 460 }); s.circle(0, 0, 1, { c: 'ink', w: 2, layer: 'under' }); s.circle(0, 0, RCMB / RE, { c: 'c2', fill: 'c2', fo: 0.18, layer: 'under' }); s.circle(0, 0, RICB / RE, { c: 'hl', fill: 'hl', fo: 0.3, layer: 'under' }); } st.show(clock); },
      });
    },
  };
  function buildGlobe(S, st, setDelta) {
    const TH = S.THREE, { fbm3 } = S.noise, U1 = [Math.cos(F1), Math.sin(F1)], U2 = [Math.cos(F2), Math.sin(F2)], N1 = [-U1[1], U1[0]], N2 = [U2[1], -U2[0]];   // directions along the faces and normals out into the notch
    const at = (r, a, [ux, uy], [nx, ny], h = 0.004) => [r * Math.sin(a) * ux + h * nx, r * Math.sin(a) * uy + h * ny, r * Math.cos(a)];
    // outside: the globe's skin with the notch left out; texture coordinates from the direction of the epicenter
    const src = S.earth([0, 0, 0], 1, { add: false, tilt: 0, lon: 0 }); let map = null; src.traverse((o) => { if (!map && o.material?.roughnessMap) map = o.material.map; });
    const nt = 90, np = 128, p0 = F2, p1 = F1 + TAU, pos = [], nor = [], dirs = []; const P = (i, j) => { const t = (PI * i) / nt, f = lerp(p0, p1, j / np); return [Math.sin(t) * Math.cos(f), Math.sin(t) * Math.sin(f), Math.cos(t)]; };
    for (let i = 0; i < nt; i++) for (let j = 0; j < np; j++) { const a = P(i, j), b = P(i + 1, j), c = P(i, j + 1), d = P(i + 1, j + 1); for (const q of [a, b, c, c, b, d]) { pos.push(...q); nor.push(...q); dirs.push(q); } }
    const geo = new TH.BufferGeometry(), uv = new Float32Array(dirs.length * 2); geo.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new TH.Float32BufferAttribute(nor, 3)); geo.setAttribute('uv', new TH.BufferAttribute(uv, 2));
    const skin = new TH.Mesh(geo, S.mat('#ffffff', { map, rough: 0.6, coat: 0.2, coatRough: 0.4 })); skin.castShadow = skin.receiveShadow = true; S.add(skin);
    const aim = (ev) => { const tw = (ev.g + 12) * DEG, ct = Math.cos(tw), sn = Math.sin(tw);        // turned about the axis so that land shows on the uncut side
      const z = vec(ev.lat, ev.lon), e = [-Math.sin(ev.lon * DEG), Math.cos(ev.lon * DEG), 0], n = [z[1] * e[2] - z[2] * e[1], z[2] * e[0] - z[0] * e[2], z[0] * e[1] - z[1] * e[0]];
      for (let k = 0; k < dirs.length; k += 3) { const u = [0, 1, 2].map((m) => { const o = dirs[k + m], q = [ct * o[0] - sn * o[1], sn * o[0] + ct * o[1], o[2]], w = [0, 1, 2].map((c) => q[0] * e[c] + q[1] * n[c] + q[2] * z[c]); return [Math.atan2(w[1], w[0]) / TAU + 0.5, Math.asin(clamp(w[2], -1, 1)) / PI + 0.5]; }); const mx = Math.max(...u.map((q) => q[0])); u.forEach((q, m) => { uv[2 * (k + m)] = mx - q[0] > 0.5 ? q[0] + 1 : q[0]; uv[2 * (k + m) + 1] = q[1]; }); }
      geo.attributes.uv.needsUpdate = true;
    };
    // the cut faces: one painted half disk, crust, mantle, liquid and solid core
    const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)], mix = (a, b, t) => a.map((x, i) => lerp(x, b[i], clamp(t, 0, 1)));
    const rock = S.canvasTexture(640, 1280, (u, v) => {
      const x = u, y = 1 - 2 * v, r = Math.hypot(x, y) * RE, n = fbm3(x * 9, y * 9, 1.5, 4), s = fbm3(x * 34, y * 34, 6, 2), k = (n - 0.5) * 0.5 + (s - 0.5) * 0.18;
      let c = r > 6330 ? hex('#5a4636') : r > 5961 ? mix(hex('#8c7a5c'), hex('#a08a66'), 0.5 + k) : r > 5711 ? mix(hex('#8a6a52'), hex('#9a7558'), 0.5 + k) : r > RCMB ? mix(mix(hex('#a8705a'), hex('#8f5546'), (5711 - r) / 2231), hex('#c08a70'), 0.35 + k) : r > RICB ? mix(mix(hex('#e3a548'), hex('#f0bd62'), (RCMB - r) / 2258), hex('#cf8832'), 0.4 + 1.3 * k) : mix(hex('#f3e3b8'), hex('#dcc48c'), 0.4 + k);
      for (const b of [RCMB, RICB]) if (Math.abs(r - b) < 14) c = mix(c, hex('#4a2f22'), 0.7); for (const b of [5961, 5711]) if (Math.abs(r - b) < 7) c = mix(c, hex('#4a3a2c'), 0.45);
      return c;
    }); rock.wrapS = TH.ClampToEdgeWrapping;
    for (const [d, n] of [[U1, N1], [U2, N2]]) { const m = 120, vp = [], vu = [], id = []; vp.push(0, 0, 0); vu.push(0, 0.5); for (let i = 0; i <= m; i++) { const a = (PI * i) / m, x = Math.sin(a), y = Math.cos(a); vp.push(x * d[0], x * d[1], y); vu.push(x, (y + 1) / 2); if (i) id.push(0, i, i + 1); } const g = new TH.BufferGeometry(); g.setIndex(id); g.setAttribute('position', new TH.Float32BufferAttribute(vp, 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(vu, 2)); g.setAttribute('normal', new TH.Float32BufferAttribute(Array.from({ length: m + 2 }, () => [n[0], n[1], 0]).flat(), 3)); const fm = S.mat('#ffffff', { map: rock, rough: 0.85, coat: 0 }); fm.emissive.set(0xffffff); fm.emissiveMap = rock; fm.emissiveIntensity = n === N2 ? 0.55 : 0.18; S.add(new TH.Mesh(g, fm)); }
    const halo = S.lines([], { c: '#fffaf0', w: 4.2, opacity: 0.55 }), lines = {}; for (const k of ['P', 'PKP', 'PKIKP', 'S']) { lines[k] = S.lines([], { c: PHC[k], w: 2, opacity: 1 }); lines[k].renderOrder = 3; } halo.renderOrder = 2;
    const mine = S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'hl', r: 0.013, glow: 0.2 }), beads = {}; for (const k of ['P', 'PKP', 'PKIKP', 'S']) beads[k] = S.points([[0, 0, 9]], { c: PHC[k], r: 0.02, max: 160 });
    const stops = S.points([[0, 0, 9]], { c: 'c2', r: 0.017, max: 40 });
    let band = null, edge = S.lines([], { c: 'ink', w: 2, opacity: 0.75 });
    S.sphere([0, 0, 1.012], 0.04, { c: 'c2', glow: 0.5 }); const src0 = S.label(T('earthquake', '震源'), [0.2, -0.1, 1.12], { small: true, to: [0, 0, 1.03] }); void src0;
    const hd = S.handle([0, 0, 1], { c: 'hl', r: 0.05, plane: [[N1[0], N1[1], 0], [0, 0, 0]], onDrag: (q) => { const x = q.x * U1[0] + q.y * U1[1], d = clamp(Math.round(Math.atan2(Math.max(0, x), q.z) / DEG), 1, 179); setDelta(d); return at(1.02, d * DEG, U1, N1, 0.02); } });
    const sl = S.label(T('station', '観測点'), [0, 0, 1], { small: true, align: 'end' }), bl = S.label('', [0, 0, 0], { small: true, occlude: true });
    S.label(T('mantle', 'マントル'), at(0.76, 2.72, U1, N1, 0.02), { small: true, align: 'middle', occlude: true, occludeSlack: 0.06 }); S.label(T('outer core', '外核'), at(0.38, 2.2, U1, N1, 0.02), { small: true, align: 'middle', occlude: true, occludeSlack: 0.06 }); S.label(T('inner core', '内核'), at(0.08, 1.57, U1, N1, 0.02), { small: true, align: 'middle', occlude: true, occludeSlack: 0.06 });
    let last = '', site = '';
    st.globe = {
      set(ev, which, rays, r0, del, sh) {
        if (site !== ev.en) { site = ev.en; aim(ev); }
        if (last !== which) {
          last = which; const by = { P: [], PKP: [], PKIKP: [], S: [] }, all = [], ends = []; for (const [ph, path, dead] of rays) for (const [d, n] of [[U1, N1], [U2, N2]]) { const pts = path.filter((_, i) => i % 3 === 0 || i === path.length - 1); for (let i = 1; i < pts.length; i++) { const a = at(pts[i - 1][0], pts[i - 1][1], d, n, 0.006), b = at(pts[i][0], pts[i][1], d, n, 0.006); by[ph].push([a, b]); all.push([at(pts[i - 1][0], pts[i - 1][1], d, n, 0.003), at(pts[i][0], pts[i][1], d, n, 0.003)]); } if (dead) { const e = path[path.length - 1]; ends.push(at(e[0], e[1], d, n, 0.008)); } }
          const lap = (q) => q.map(([a, b]) => { const e = 0.004 / Math.max(0.004, Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])), s = (p, r) => p.map((x, i) => x + e * (x - r[i])); return [s(a, b), s(b, a)]; });      // neighbors overlap a little, so no gap shows at the joints
          for (const k in lines) lines[k].update(lap(by[k])); halo.update(all); stops.update(ends);
          if (band) { S.scene.remove(band); band.geometry.dispose(); } band = S.surface((t, f) => [1.004 * Math.sin(t) * Math.cos(f), 1.004 * Math.sin(t) * Math.sin(f), 1.004 * Math.cos(t)], { u: [sh[0] * DEG, sh[1] * DEG], v: [p0, p1], nu: 24, nv: 120, c: '#d3d7dd', opacity: 0.45, rough: 0.9, coat: 0 });
          edge.update(sh.filter((a) => a < 179).flatMap((a) => seqOf(100, (i) => { const q = (j) => { const f = lerp(p0, p1, j / 100); return [1.007 * Math.sin(a * DEG) * Math.cos(f), 1.007 * Math.sin(a * DEG) * Math.sin(f), 1.007 * Math.cos(a * DEG)]; }; return [q(i), q(i + 1)]; })));
          const mid = (sh[0] + Math.min(sh[1], 150)) / 2 * DEG, fz = -22 * DEG; bl.set([1.25 * Math.sin(mid), -0.6, 1.2 * Math.cos(mid)], T(`shadow of the core for ${which}`, `${which} 波の影`)); bl.point([1.01 * Math.sin(mid) * Math.cos(fz), 1.01 * Math.sin(mid) * Math.sin(fz), 1.01 * Math.cos(mid)]);
        }
        mine.update(r0 ? r0.path.map(([r, a]) => at(r / RE, a, U1, N1, 0.014)) : []); hd.at(at(1.02, del * DEG, U1, N1, 0.02)); sl.set(at(1.1, del * DEG, U1, N1, 0.02));
      },
      beads(rays, t) { const by = { P: [], PKP: [], PKIKP: [], S: [] }; for (const [ph, path] of rays) { const q = posAt(path, t); if (q) for (const [d, n] of [[U1, N1], [U2, N2]]) by[ph].push(at(q[0], q[1], d, n, 0.012)); } for (const k in beads) beads[k].update(by[k]); S.invalidate(); },
    };
  }

  /* ================= 3. three stations find an earthquake ================= */
  const spTrue = (e) => EV[e].st.map((s) => spOf(angle(vec(EV[e].lat, EV[e].lon), vec(s[2], s[3]))));
  // a synthetic seismogram: noise, a P burst at time 0, a larger S burst at sp, then long surface waves at 3.8 km/s; t in seconds after P
  function trace(e, i, t) {
    const s = EV[e].st[i], d = angle(vec(EV[e].lat, EV[e].lon), vec(s[2], s[3])), sp = spOf(d), tp = first(d, 'P'), sf = (d * DEG * RE) / 3.8 - tp, q = e * 7 + i * 3 + 1;
    const nz = 0.018 * (Math.sin(0.9 * t + q) + Math.sin(1.37 * t + 2 * q) + Math.sin(2.23 * t + 3 * q)), burst = (t0, a, rise, fall, w) => (t < t0 ? 0 : a * (1 - Math.exp(-(t - t0) / rise)) * Math.exp(-(t - t0) / fall) * Math.sin(w * (t - t0) + 0.35 * Math.sin(0.21 * t + q)));
    return nz + burst(0, 0.45, 2, 45, 0.62) + burst(sp, 0.85, 3, 60, 0.36) + burst(sf, 1, 60, 190, 0.17);
  }
  M.spTrue = spTrue; M.trace = trace;
  D['se-locate'] = {
    three: true,
    render(ctx, v) {
      const st = frameOf(ctx, (s) => {
        const row = L.h('div', 'lab-row is-wide', s.frame); s.c2 = L.h('div', 'lab-col', row); s.c1 = L.h('div', 'lab-col', row); s.cap2 = L.h('p', 'lab-cap', s.c2); s.g2 = L.h('div', '', s.c2); s.cap1 = L.h('p', 'lab-cap', s.c1); s.v3 = L.h('div', '', s.c1); s.leg = L.h('div', '', s.frame);
      });
      const e = Math.round(v.event), ev = EV[e], sp = [v.s1, v.s2, v.s3], tr = spTrue(e), dist = sp.map(distanceOf), S3 = ev.st.map((s) => vec(s[2], s[3])), loc = locate(S3, dist), best = vec(loc.lat, loc.lon), off = angle(best, vec(ev.lat, ev.lon)) * DEG * RE, good = sp.every((x, i) => Math.abs(x - tr[i]) < 9);
      const col = ['c1', 'c3', 'c4'], name = (i) => T(ev.st[i][0], ev.st[i][1]);
      L.setText(st.cap2, T(tx`Three seismograms of one great earthquake, each starting at its P wave. Drag each marker to the moment when the larger S wave begins.`, tx`1 つの大地震を記録した 3 つの地震波形です。どれも P 波の到着から始まります。それぞれの印を、振れの大きい S 波が始まる瞬間までドラッグしてください。`));
      L.setText(st.cap1, T(tx`Each S minus P time puts the earthquake somewhere on a circle around that station. The gold point is the best fit to all three.`, tx`S 波と P 波の時間差から、震源はその観測点を囲む円の上のどこかにあるとわかります。金色の点は、3 つの円に最もよく合う位置です。`));
      st.g2.replaceChildren(); const Tm = 760, f = L.fig(st.g2, { x: [-40, Tm], y: [-1.15, 5.95], aspect: 0.8, maxH: 520, grid: false, xlabel: T('seconds after the P wave', 'P 波からの秒数'), ticksY: [] });
      for (let i = 0; i < 3; i++) { const y = 4.8 - 2.4 * i; f.hline(y, { c: 'muted', w: 0.6, op: 0.4, layer: 'under' }); f.line(L.sample(-40, Tm, 1300, (t) => [t, y + clamp(trace(e, i, t), -1.05, 1.05)]), { c: 'ink', w: 1.1 }); f.seg([0, y - 0.9], [0, y + 0.9], { c: col[i], w: 1.4, dash: '3 3' }); f.text(-6, y + 0.78, 'P', { small: true, c: col[i], anchor: 'end', layer: 'main' }); f.seg([sp[i], y - 1], [sp[i], y + 1], { c: col[i], w: 2.4 }); f.text(Tm - 6, y + 0.93, name(i), { small: true, anchor: 'end', c: col[i], layer: 'main' }); f.handle(sp[i], y - 1, { c: col[i], axis: 'x', bounds: [40, 720, -2, 6], label: T(`start of S at ${ev.st[i][0]}`, `${ev.st[i][1]}での S 波の始まり`), onDrag: (x) => ctx.set('s' + (i + 1), clamp(Math.round(x / 2) * 2, 40, 720)) }); }
      st.leg.replaceChildren(); L.legend(st.leg, [...[0, 1, 2].map((i) => ({ c: col[i], label: name(i) })), { c: 'hl', label: T('best fit', '最もよく合う位置') }]);
      ctx.readout([...[0, 1, 2].map((i) => ({ k: name(i), v: tx`\(${tm(sp[i], 0)}\ \mathrm{s}\to${tm(dist[i], 1)}^\circ=${tm(Math.round(dist[i] * DEG * RE), 0)}\ \mathrm{km}\)` })),
        { k: T('best fit (latitude, longitude)', '最もよく合う位置（緯度、経度）'), v: tx`\(${tm(loc.lat, 1)}^\circ,\ ${tm(loc.lon, 1)}^\circ\)`, tone: 'key' }, { k: T('how far the circles miss it', '円とのずれ'), v: tx`\(${tm(Math.round(loc.rms * DEG * RE), 0)}\ \mathrm{km}\)`, tone: loc.rms < 1 ? 'good' : 'warn' }],
      good ? T(`The circles meet ${fmt(Math.round(off), 0)} km from the published epicenter: ${ev.en}, magnitude ${ev.M}.`, `3 つの円は、公表されている震央から ${fmt(Math.round(off), 0)} km の所で交わります。${ev.ja}、マグニチュード ${ev.M} の地震です。`) : T('The three circles do not yet meet in one point, so at least one S wave has been picked at the wrong moment.', '3 つの円がまだ 1 点で交わりません。少なくとも 1 つは、S 波の始まりの読み取りが違っています。'));
      const ctr = S3.reduce((a, b) => a.map((x, i) => x + b[i]), vec(ev.lat, ev.lon).map((x) => x * 1.2)), cl = Math.hypot(...ctr), dir = ctr.map((x) => x / cl), cam = dir.map((x) => x * 5.4); cam[2] = clamp(cam[2], -4.4, 4.4);
      L.view3d(ctx, v, {
        host: st.v3, aspect: 1.0, maxH: 520, camera: cam, target: [0, 0, 0], fov: 25, shadows: false,
        label: T('3D globe with three stations and their distance circles. Drag to rotate.', '3 つの観測点と距離の円を示す 3D の地球儀。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; S.space(); S.earth([0, 0, 0], 1, { tilt: 0, lon: 0 });
          st.circ = col.map((c) => S.tube([[0, 0, 1], [0, 0, 1.01]], { c, r: 0.011, glow: 0.25, closed: true, segments: 220 }));
          st.pins = col.map((c) => { const g = new S.THREE.Group(), m = S.mat(c, { rough: 0.3 }), k = new S.THREE.Mesh(new S.THREE.ConeGeometry(0.055, 0.11, 24).rotateX(PI), m); k.position.y = 0.065; g.add(k); S.add(g); return g; });
          st.fit = S.sphere([0, 0, 1], 0.034, { c: 'hl', glow: 0.5 }); st.nl = col.map((c) => S.label('', [0, 0, 1], { small: true, occlude: true, occludeSlack: 0.12 }));
        },
        update(S) {
          if (st.ev !== e) { if (st.ev !== undefined) S.look(cam, [0, 0, 0], true); st.ev = e; }
          const up = new S.THREE.Vector3(0, 1, 0); S3.forEach((c, i) => { st.circ[i].update(circle(c, dist[i], 110).slice(0, -1).map((q) => q.map((x) => x * 1.02))); st.pins[i].position.set(...c.map((x) => x * 1.014)); st.pins[i].quaternion.setFromUnitVectors(up, new S.THREE.Vector3(...c)); st.nl[i].set(c.map((x) => x * 1.12), name(i)); }); st.fit.at(best.map((x) => x * 1.02));
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren(); const s = L.fig(st.v3, { x: [-1.1, 1.1], y: [-1.1, 1.1], equal: true, axes: false, grid: false, maxH: 420 }), h = Math.hypot(dir[0], dir[1]), ex = [-dir[1] / h, dir[0] / h, 0], ey = [-dir[2] * ex[1], dir[2] * ex[0], dir[0] * ex[1] - dir[1] * ex[0]], pr = (q) => [q[0] * ex[0] + q[1] * ex[1], q[0] * ey[0] + q[1] * ey[1] + q[2] * ey[2]], vis = (q) => q[0] * dir[0] + q[1] * dir[1] + q[2] * dir[2] > 0;
          s.circle(0, 0, 1, { c: 'ink', fill: 'c1', fo: 0.07, w: 2 }); for (let a = -60; a <= 60; a += 30) seg3(circle([0, 0, 1], 90 - a, 80), 'muted', 0.8); for (let a = 0; a < 180; a += 30) seg3(circle([Math.cos(a * DEG), Math.sin(a * DEG), 0], 90, 80), 'muted', 0.8);
          function seg3(p, c, w) { let r = []; for (const q of p) { if (vis(q)) r.push(pr(q)); else { if (r.length > 1) s.line(r, { c, w }); r = []; } } if (r.length > 1) s.line(r, { c, w }); }
          S3.forEach((c, i) => { seg3(circle(c, dist[i], 160), col[i], 2.6); s.dot(...pr(c), { c: col[i], r: 6 }); }); s.dot(...pr(best), { c: 'hl', r: 7 });
        },
      });
    },
  };
})();
