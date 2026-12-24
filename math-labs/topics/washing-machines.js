'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, G = 9.80665, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), rad = (d) => (d * PI) / 180, smooth = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  /* ---------------- models (no DOM) ----------------
   * Tumbling: a garment on the wall of a drum of radius r turning at omega stays on while omega^2 r > g sin(alpha),
   * alpha being its angle above the horizontal on the rising side. It leaves at sin(alpha) = omega^2 r / g and flies
   * as a projectile until it meets the wall again. At omega^2 r >= g it never leaves.
   * Spin: g-factor = omega^2 r / g. Moisture left after spinning is an empirical fit to energy-label spin classes,
   * RMC = 0.38 + 0.55 exp(-G / 300) (kg of water per kg of dry cotton).
   * Balance: tub of mass M on springs k with damping ratio zeta, unbalanced mass m at radius e.
   * X = (m e / M) r^2 / sqrt((1 - r^2)^2 + (2 zeta r)^2), r = omega / omega_n.
   */
  const KS = 14800;
  const omega = (rpm) => (rpm * TAU) / 60;
  const critRpm = (r) => (60 / TAU) * Math.sqrt(G / r);
  const gFactor = (rpm, r) => (omega(rpm) ** 2 * r) / G;
  function tumble(rpm, r) { const w = omega(rpm), s = (w * w * r) / G; if (s >= 1) return { pinned: true, s }; const al = Math.asin(s), x0 = r * Math.cos(al), z0 = r * Math.sin(al), vx = -w * r * Math.sin(al), vz = w * r * Math.cos(al);
    const pos = (t) => [x0 + vx * t, z0 + vz * t - 0.5 * G * t * t]; let t = 1e-4, dt = 1e-4; while (t < 3) { const p = pos(t + dt); if (p[0] * p[0] + p[1] * p[1] >= r * r) break; t += dt; } const tl = t + dt, pl = pos(tl), vl = [vx, vz - G * tl], top = z0 + (vz * vz) / (2 * G);
    return { pinned: false, s, al, x0, z0, tl, land: pl, drop: top - pl[1], vImp: Math.hypot(vl[0], vl[1]), top, pos }; }
  const rmc = (g) => 0.38 + 0.55 * Math.exp(-g / 300);
  const fn = (M) => Math.sqrt(KS / M) / TAU;                                                         // Hz
  function shake(rpm, m, M, zeta, e = 0.24) { const wn = Math.sqrt(KS / M), w = omega(rpm), r = w / wn, den = Math.sqrt((1 - r * r) ** 2 + (2 * zeta * r) ** 2), X = ((m * e) / M) * (r * r) / den, phase = Math.atan2(2 * zeta * r, 1 - r * r), F0 = m * e * w * w, FT = X * KS * Math.sqrt(1 + (2 * zeta * r) ** 2); return { r, X, phase, F0, FT, lim: (m * e) / M }; }
  const M = { KS, omega, critRpm, gFactor, tumble, rmc, fn, shake, G };
  (window.LabModels = window.LabModels || {})['washing-machines'] = M;

  /* ================= 1. tumbling ================= */
  D['drum-tumble'] = {
    render(ctx, v) {
      const r = v.dia / 200, tb = tumble(v.rpm, r), rc = critRpm(r);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`A drum \(${fmt(v.dia, 0)}\) cm across seen from the front, turning anticlockwise at \(${fmt(v.rpm, 0)}\) rpm. A garment rides up the wall (blue) until the wall can no longer hold it in a circle, then flies free (red) and lands in the water. ${tb.pinned ? 'At this speed that never happens: the washing is carried round and round and is not washed at all.' : 'The washing is done by that fall, over and over.'} Eight garments follow the same path, at one third of the real speed.`, tx`直径 \(${fmt(v.dia, 0)}\) cm のドラムを正面から見た図で、毎分 \(${fmt(v.rpm, 0)}\) 回転で反時計回りに回っています。洗濯物は、壁に沿って上がり（青）、壁が円運動を保てなくなったところで離れて飛び（赤）、水の中に落ちます。${tb.pinned ? 'この速さではそれが起こらず、洗濯物は回り続けるだけで、洗浄は行われません。' : '洗浄は、この落下の繰り返しで行われます。'}8 枚の洗濯物が同じ道筋をたどり、動きは実際の 3 分の 1 の速さです。`));
      ctx.state.anim?.stop();
      const R = r * 100, a = L.fig(c1, { x: [-R * 1.16, R * 1.16], y: [-R * 1.16, R * 1.16], equal: true, aspect: 1, maxH: 420, axes: false, grid: false }), w = omega(v.rpm), px = Math.abs(a.X(1) - a.X(0)), lev = -0.86 * R;
      a.circle(0, 0, R * 1.115, { c: 'muted', fill: 'grid', fo: 0.35, w: 1.6 });                                                     // the tub, with its water
      { const q = Math.acos(-lev / (R * 1.1)), pts = L.seq(41, (i) => { const u = -q + (2 * q * i) / 40; return [R * 1.1 * Math.sin(u), -R * 1.1 * Math.cos(u)]; }); a.poly(pts, { c: 'c1', fill: 'c1', fo: 0.2, w: 0, layer: 'main' }); a.line([pts[0], pts[40]], { c: 'c1', w: 1.4, op: 0.6 }); }
      if (tb.pinned) a.circle(0, 0, R * 0.93, { c: 'c1', w: 2.4 });
      else { const la = Math.atan2(tb.land[1], tb.land[0]) - (tb.land[1] < 0 || tb.land[0] < 0 ? 0 : TAU), a0 = la > tb.al ? la - TAU : la; a.line(L.seq(70, (i) => { const u = a0 + ((tb.al - a0) * i) / 69; return [R * 0.93 * Math.cos(u), R * 0.93 * Math.sin(u)]; }), { c: 'c1', w: 2.4, op: 0.8 }); a.line(L.seq(60, (i) => { const p = tb.pos((tb.tl * i) / 59); return [p[0] * 93, p[1] * 93]; }), { c: 'c2', w: 2.6 }); a.dot(tb.x0 * 93, tb.z0 * 93, { c: 'hl', r: 6, layer: 'main' }); a.dot(tb.land[0] * 93, tb.land[1] * 93, { c: 'c2', r: 5, layer: 'main' }); }
      const wall = a.group('over'), items = a.group('over'), poly = (pts, st) => L.el('path', { d: pts.map((p, i) => (i ? 'L' : 'M') + a.X(p[0]).toFixed(1) + ' ' + a.Y(p[1]).toFixed(1)).join('') + 'Z', style: st }, items);
      { const n = 48, st = 'fill:none;stroke:var(--lab-ink);stroke-width:3.4;stroke-dasharray:' + ((TAU * R * px) / n - 3).toFixed(2) + ' 3'; L.el('circle', { cx: a.X(0), cy: a.Y(0), r: R * px, style: st }, wall); for (let k = 0; k < 3; k++) { const c = (k / 3) * TAU, q = (rr, d) => { const e = c + d; return `${(a.X(0) + rr * R * px * Math.cos(e)).toFixed(1)} ${(a.Y(0) - rr * R * px * Math.sin(e)).toFixed(1)}`; }; L.el('path', { d: `M${q(0.99, -0.12)}Q${q(0.93, -0.05)} ${q(0.83, -0.035)}Q${q(0.8, 0)} ${q(0.83, 0.035)}Q${q(0.93, 0.05)} ${q(0.99, 0.12)}Z`, style: 'fill:var(--lab-muted);stroke:var(--lab-ink);stroke-width:1.2;stroke-linejoin:round' }, wall); } }      // perforated drum with three lifters
      const N = 8, a0 = tb.pinned ? 0 : (() => { const la = Math.atan2(tb.land[1], tb.land[0]); return la > tb.al ? la - TAU : la; })(), ride = tb.pinned ? TAU / w : (tb.al - a0) / w, period = tb.pinned ? ride : ride + tb.tl;
      const cloth = (k, c, ang, flat) => { const s = 0.105 * R * (0.88 + 0.24 * ((k * 0.618) % 1)); return L.seq(28, (i) => { const u = (i / 28) * TAU, q = s * (1 + 0.17 * Math.sin(3 * u + k * 2.1) + 0.1 * Math.sin(5 * u + k)), x = q * Math.cos(u) * (1 - 0.42 * flat), y = q * Math.sin(u) * (1 + 0.28 * flat); return [c[0] + x * Math.cos(ang) - y * Math.sin(ang), c[1] + x * Math.sin(ang) + y * Math.cos(ang)]; }); };
      const draw = (t) => { const turn = w * t; wall.setAttribute('transform', `rotate(${((-turn * 180) / PI).toFixed(2)} ${a.X(0).toFixed(1)} ${a.Y(0).toFixed(1)})`); items.replaceChildren(); for (let k = 0; k < N; k++) { const q = (((t + (k * period) / N) % period) + period) % period, on = q <= ride, ang = a0 + w * q, p = on ? [0.88 * R * Math.cos(ang), 0.88 * R * Math.sin(ang)] : tb.pos(q - ride).map((z) => z * 88); poly(cloth(k, p, on ? ang : tb.al + 2.4 * (q - ride) * w, on ? 1 : 0), `fill:var(--lab-${on ? 'c1' : 'c2'});fill-opacity:0.72;stroke:var(--lab-${on ? 'c1' : 'c2'});stroke-width:1.3;stroke-linejoin:round`); } };
      ctx.state.anim = L.animator(c1, (dt, t) => { ctx.state.t = t; draw(t / 3); }, { initialT: ctx.state.t ?? 0.4 });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Height of the fall against speed. Too slow and the washing only rolls about at the bottom; faster and it is carried higher before it lets go. At \(${fmt(rc, 0)}\) rpm the wall pushes inward all the way round, nothing falls, and the washing stops. The fall is longest at about three quarters of that speed, which is where machines wash. Drag the gold point.`, tx`落下の高さを、回転の速さに対して描いています。遅すぎると、洗濯物は底で転がるだけです。速くすると、離れる前に高く運ばれます。毎分 \(${fmt(rc, 0)}\) 回転では、壁が一周ずっと内向きに押し続け、何も落ちなくなり、洗浄は止まります。落下が最も長くなるのは、この速さの約 4 分の 3 のときで、洗濯機はそこで洗います。金色の点をドラッグしてください。`));
      const b = L.fig(c2, { x: [20, 80], y: [0, v.dia], aspect: 0.75, maxH: 380, xlabel: T('drum speed (rpm)', 'ドラムの回転数（rpm）'), ylabel: T('height of the fall (cm)', '落下の高さ（cm）') });
      b.line(L.sample(20, Math.min(80, rc - 0.01), 90, (q) => tumble(q, r).drop * 100), { c: 'c1', w: 2.8 }); if (rc < 80) { b.vline(rc, { c: 'c2', dash: '5 4' }); b.seg([rc, 0], [80, 0], { c: 'c1', w: 2.8 }); }
      b.handle(v.rpm, tb.pinned ? 0 : tb.drop * 100, { c: 'hl', axis: 'x', bounds: [20, 80, 0, v.dia], label: T('drum speed', 'ドラムの回転数'), onDrag: (x) => ctx.set('rpm', clamp(Math.round(x), 20, 80)) });
      L.legend(ctx.host, [{ c: 'c1', label: T('carried by the wall; fall height', '壁に運ばれる、落下の高さ') }, { c: 'c2', label: T('in flight; speed at which nothing falls', '飛んでいる間、何も落ちなくなる速さ') }]);
      ctx.readout([
        { k: T('speed at which the washing is pinned', '洗濯物が張り付く回転数'), v: tx`\(${fmt(rc, 1)}\ \mathrm{rpm}\)` },
        { k: T('pull at the wall, in units of gravity', '壁での力（重力の何倍か）'), v: tx`\(${fmt(gFactor(v.rpm, r), 2)}\,g\)`, tone: 'key' },
        { k: T('leaves the wall at', '壁を離れる位置'), v: tb.pinned ? T('never', '離れない') : tx`\(${fmt((tb.al * 180) / PI, 0)}^\circ\ \text{${T('above the horizontal', '水平より上')}}\)` },
        { k: T('falls through', '落下の高さ'), v: tb.pinned ? tx`\(0\ \mathrm{cm}\)` : tx`\(${fmt(tb.drop * 100, 0)}\ \mathrm{cm}\)`, tone: tb.pinned ? 'warn' : 'good' },
        { k: T('lands at', '着水の速さ'), v: tb.pinned ? T('does not land', '落ちない') : tx`\(${fmt(tb.vImp, 2)}\ \mathrm{m/s}\)` },
      ], T(tb.pinned ? 'Pinned to the wall. This is how the machine begins its spin: it speeds up through this point so that the load spreads itself round the drum.' : 'The lifters on the wall stop the washing sliding back before this point; without them wet cloth would slip and never climb.', tb.pinned ? '壁に張り付いています。洗濯機は、脱水をこうして始めます。この速さを通過して加速し、洗濯物をドラムの周りに広げます。' : '壁のリフターは、この位置より前に洗濯物が滑り落ちるのを防ぎます。リフターがないと、ぬれた布は滑って上がれません。'));
    },
  };

  /* ================= 2. spinning the water out ================= */
  D['spin-extraction'] = {
    render(ctx, v) {
      const r = v.dia / 200, g = gFactor(v.rpm, r), m = rmc(g), water = m * v.load, kwh = (water * 2.6e6) / 3.6e6;
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The pull on the washing at the drum wall, in multiples of gravity, against spin speed, for this drum (blue) and for ones 10 cm smaller and larger. It rises with the square of the speed, so going from 1000 to 1400 rpm nearly doubles it. Drag the gold point.`, tx`ドラムの壁で洗濯物にかかる力を、重力の何倍かで表し、脱水の回転数に対して描いています。青はこのドラム、灰色は 10 cm 小さい場合と大きい場合です。力は回転数の 2 乗で増えるので、毎分 1000 回転から 1400 回転にすると、ほぼ 2 倍になります。金色の点をドラッグしてください。`));
      const a = L.fig(c1, { x: [400, 1800], y: [0, 1000], aspect: 0.7, maxH: 350, xlabel: T('spin speed (rpm)', '脱水の回転数（rpm）'), ylabel: T('pull at the wall (× gravity)', '壁での力（重力の倍数）') });
      [v.dia - 10, v.dia + 10].forEach((d) => a.line(L.sample(400, 1800, 60, (q) => gFactor(q, d / 200)), { c: 'muted', w: 1.3 })); a.line(L.sample(400, 1800, 60, (q) => gFactor(q, r)), { c: 'c1', w: 2.8 });
      a.handle(v.rpm, Math.min(1000, g), { c: 'hl', axis: 'x', bounds: [400, 1800, 0, 1000], label: T('spin speed', '脱水の回転数'), onDrag: (x) => ctx.set('rpm', clamp(Math.round(x / 50) * 50, 400, 1800)) });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Water left in cotton after spinning, as a percentage of its dry weight, against the pull. The first few hundred \(g\) remove most of what will come out. What remains is held in the fine spaces inside the yarn by surface tension, and no practical speed shifts it; that water has to be evaporated.`, tx`脱水後に綿に残る水を、乾いた重さに対する割合で、力に対して描いています。最初の数百 \(g\) で、出る水のほとんどが出ます。残りは、糸の中の細かいすき間に表面張力で保持されていて、現実的な回転数では動きません。その水は、蒸発させるしかありません。`));
      const b = L.fig(c2, { x: [0, 1000], y: [0, 100], aspect: 0.7, maxH: 350, xlabel: T('pull at the wall (× gravity)', '壁での力（重力の倍数）'), ylabel: T('water left (% of dry weight)', '残る水（乾いた重さの %）') });
      b.hline(38, { c: 'muted', dash: '5 4' }); b.line(L.sample(0, 1000, 100, (q) => 100 * rmc(q)), { c: 'c2', w: 2.8 }); b.dot(Math.min(1000, g), 100 * m, { c: 'hl', r: 6 });
      L.legend(ctx.host, [{ c: 'c1', label: T('this drum', 'このドラム') }, { c: 'muted', label: T('other drums; water that never spins out', 'ほかのドラム、脱水では出ない水') }, { c: 'c2', label: T('water left', '残る水') }]);
      ctx.readout([
        { k: T('speed of the drum wall', 'ドラムの壁の速さ'), v: tx`\(${fmt(omega(v.rpm) * r * 3.6, 0)}\ \mathrm{km/h}\)` },
        { k: T('pull at the wall', '壁での力'), v: tx`\(${fmt(g, 0)}\,g\)`, tone: 'key' },
        { k: T('a 1 kg wet towel presses on the wall like', '1 kg のぬれたタオルが壁を押す力'), v: tx`\(${fmt(g, 0)}\ \mathrm{kg}\)` },
        { k: T('water left in ' + fmt(v.load, 1) + ' kg of cotton', fmt(v.load, 1) + ' kg の綿に残る水'), v: tx`\(${fmt(100 * m, 0)}\ \%,\ ${fmt(water, 1)}\ \mathrm{kg}\)`, tone: 'good' },
        { k: T('heat to evaporate it', 'それを蒸発させる熱'), v: tx`\(${fmt(kwh, 1)}\ \mathrm{kWh}\)` },
      ], T('Spinning costs about a tenth of a kilowatt-hour. Every kilogram of water it removes saves about 0.7 kWh of heat in a dryer, which is why a fast spin is the cheapest part of drying.', '脱水に使うのは、約 0.1 kWh です。脱水で取り除いた水 1 kg ごとに、乾燥機の熱を約 0.7 kWh 節約できます。高速の脱水が、乾燥の中で最も安上がりなのはこのためです。'));
    },
  };

  /* ---------------- modeling helpers for the 3D scenes ----------------
   * Outlines are lists of [a, b]. extY draws one in the x-z plane and extrudes it along y, extX in the y-z plane along x,
   * extZ in the x-y plane along z. crease() smooths an extrusion except across real edges. bake() welds all the parts of a
   * group that share a material into one mesh, so a machine of a hundred parts costs a handful of draw calls.
   */
  const tools = (S) => {
    const TH = S.THREE, V = (x, y, z) => new TH.Vector3(x, y, z);
    const arc = (cx, cz, r, a0, a1, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [cx + r * Math.cos(a), cz + r * Math.sin(a)]; });
    const circ = (r, n = 64, cx = 0, cz = 0) => arc(cx, cz, r, 0, TAU, n).slice(0, n);
    const rrect = (x0, z0, x1, z1, r, n = 10) => [...arc(x1 - r, z0 + r, r, -PI / 2, 0, n), ...arc(x1 - r, z1 - r, r, 0, PI / 2, n), ...arc(x0 + r, z1 - r, r, PI / 2, PI, n), ...arc(x0 + r, z0 + r, r, PI, 1.5 * PI, n)];
    const shape = (pts, holes = []) => { const s = new TH.Shape(pts.map((p) => new TH.Vector2(p[0], p[1]))); for (const h of holes) s.holes.push(new TH.Path(h.map((p) => new TH.Vector2(p[0], p[1])))); return s; };
    const crease = (geo, deg = 32) => {
      const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position.array, n = p.length / 9, fn = new Float32Array(n * 3), at = new Map(), out = new Float32Array(p.length), lim = Math.cos((deg * PI) / 180);
      const key = (i) => `${Math.round(p[i] * 2e4)},${Math.round(p[i + 1] * 2e4)},${Math.round(p[i + 2] * 2e4)}`, keys = new Array(n * 3);
      for (let f = 0; f < n; f++) { const o = f * 9, ax = p[o + 3] - p[o], ay = p[o + 4] - p[o + 1], az = p[o + 5] - p[o + 2], bx = p[o + 6] - p[o], by = p[o + 7] - p[o + 1], bz = p[o + 8] - p[o + 2]; fn[3 * f] = ay * bz - az * by; fn[3 * f + 1] = az * bx - ax * bz; fn[3 * f + 2] = ax * by - ay * bx; for (let k = 0; k < 3; k++) { const q = key(o + 3 * k); keys[3 * f + k] = q; const l = at.get(q); if (l) l.push(f); else at.set(q, [f]); } }
      const len = (f) => Math.hypot(fn[3 * f], fn[3 * f + 1], fn[3 * f + 2]) || 1e-12;
      for (let f = 0; f < n; f++) { const lf = len(f); for (let k = 0; k < 3; k++) { let x = 0, y = 0, z = 0; for (const h of at.get(keys[3 * f + k])) { const d = (fn[3 * f] * fn[3 * h] + fn[3 * f + 1] * fn[3 * h + 1] + fn[3 * f + 2] * fn[3 * h + 2]) / (lf * len(h)); if (d >= lim) { x += fn[3 * h]; y += fn[3 * h + 1]; z += fn[3 * h + 2]; } } const l = Math.hypot(x, y, z) || 1, o = 9 * f + 3 * k; out[o] = x / l; out[o + 1] = y / l; out[o + 2] = z / l; } }
      g.setAttribute('normal', new TH.BufferAttribute(out, 3)); return g;
    };
    const extrude = (pts, d, holes, bev) => { const s = pts.isShape ? pts : shape(pts, holes), b = bev || 0; return new TH.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: b > 0, bevelSize: b, bevelOffset: -b, bevelThickness: b, bevelSegments: b > 0 ? 2 : 0, curveSegments: 1 }).translate(0, 0, b); };
    const cyc = new TH.Matrix4().makeBasis(V(0, 1, 0), V(0, 0, 1), V(1, 0, 0));
    const extY = (pts, y0, y1, holes, bev) => crease(extrude(pts, y1 - y0, holes, bev).rotateX(PI / 2).translate(0, y1, 0), 19);
    const extX = (pts, x0, x1, holes, bev) => crease(extrude(pts, x1 - x0, holes, bev).applyMatrix4(cyc).translate(x0, 0, 0), 19);
    const extZ = (pts, z0, z1, holes, bev) => crease(extrude(pts, z1 - z0, holes, bev).translate(0, 0, z0), 19);
    const faceY = (pts, y, holes) => new TH.ShapeGeometry(shape(pts, holes)).rotateX(PI / 2).translate(0, y, 0);
    const lathe = (prof, n = 64, a0 = 0, da = TAU) => crease(new TH.LatheGeometry(prof.map((p) => new TH.Vector2(p[0], p[1])), n, a0, da).rotateX(PI / 2), 28);            // [radius, z] about the z axis
    const latheY = (prof, n = 64) => lathe(prof, n).rotateX(-PI / 2);                                                          // [radius, y] about the y axis
    const cylZ = (r, z0, z1, x = 0, y = 0, n = 40, r1 = r) => new TH.CylinderGeometry(r1, r, z1 - z0, n).rotateX(PI / 2).translate(x, y, (z0 + z1) / 2);
    const cylY = (r, y0, y1, x = 0, z = 0, n = 48, r1 = r) => new TH.CylinderGeometry(r1, r, y1 - y0, n).translate(x, (y0 + y1) / 2, z);                                // r at y0, r1 at y1
    const cylX = (r, x0, x1, y = 0, z = 0, n = 40, r1 = r) => new TH.CylinderGeometry(r, r1, x1 - x0, n).rotateZ(PI / 2).translate((x0 + x1) / 2, y, z);
    const box = (x0, y0, z0, x1, y1, z1) => new TH.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    // a surface through fn(i, j), i = 0..n, j = 0..m, creased
    const grid = (n, m, fn, deg) => { const g = new TH.BufferGeometry(), pos = [], idx = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) pos.push(...fn(i, j)); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); } g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return crease(g, deg); };
    const hex = (af) => arc(0, 0, af / Math.sqrt(3), 0, TAU, 6).slice(0, 6);
    const put = (parent, geo, mat) => { const m = new TH.Mesh(geo, mat); parent.add(m); return m; };
    const solid = (m) => { const o = (m.material.opacity ?? 1) >= 0.6 && !(m.material.transmission > 0.5); m.castShadow = o; m.receiveShadow = o; return m; };
    const bake = (group) => {
      group.updateMatrixWorld(true); const inv = group.matrixWorld.clone().invert(), by = new Map(), kids = [];
      group.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && !o.userData.keep) { kids.push(o); const l = by.get(o.material); if (l) l.push(o); else by.set(o.material, [o]); } });
      for (const [mat, list] of by) {
        const gs = list.map((o) => { const c = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()); return c.applyMatrix4(inv.clone().multiply(o.matrixWorld)); }), n = gs.reduce((s, q) => s + q.attributes.position.count, 0), out = new TH.BufferGeometry();
        const uv = gs.every((q) => q.attributes.uv); for (const [k, w] of [['position', 3], ['normal', 3], ...(uv ? [['uv', 2]] : [])]) { const a = new Float32Array(n * w); let at = 0; for (const q of gs) { a.set(q.attributes[k].array, at); at += q.attributes[k].array.length; } out.setAttribute(k, new TH.BufferAttribute(a, w)); }
        gs.forEach((q) => q.dispose()); const m = solid(new TH.Mesh(out, mat)); list.forEach((o) => { o.parent.remove(o); o.geometry.dispose(); }); group.add(m);
      }
      for (const o of [...group.children]) if (o.isGroup && !o.children.length) group.remove(o);
      return group;
    };
    /* a round cord of fixed topology through a list of points: smooth, and cheap enough to move every frame */
    const cord = (r, mat, max = 400, k = 8) => {
      const pos = new Float32Array(max * k * 3), nor = new Float32Array(max * k * 3), idx = []; for (let i = 0; i + 1 < max; i++) for (let j = 0; j < k; j++) { const a = i * k + j, b = i * k + ((j + 1) % k); idx.push(a, b, a + k, b, b + k, a + k); }
      const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.BufferAttribute(pos, 3)); g.setAttribute('normal', new TH.BufferAttribute(nor, 3)); g.setIndex(idx); const m = solid(new TH.Mesh(g, mat)); m.frustumCulled = false; m.userData.keep = true;
      const T0 = V(), N = V(), B = V(), P = [];
      m.set = (pts, sub = 4) => {                                                                    // pts: [x, y, z]; centripetal-like rounding through every point
        P.length = 0; const q = pts.filter((p, i) => i === 0 || Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1], p[2] - pts[i - 1][2]) > 1e-4), n = q.length;
        const tan = q.map((p, i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(n - 1, i + 1)], la = Math.hypot(p[0] - a[0], p[1] - a[1], p[2] - a[2]), lb = Math.hypot(b[0] - p[0], b[1] - p[1], b[2] - p[2]), l = Math.min(la || lb, lb || la); let d = [0, 1, 2].map((c) => (la ? (p[c] - a[c]) / la : 0) + (lb ? (b[c] - p[c]) / lb : 0)); const dl = Math.hypot(...d) || 1; return { d: d.map((c) => c / dl), l }; });
        for (let i = 0; i + 1 < n; i++) { const a = q[i], b = q[i + 1], L0 = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), ma = Math.min(tan[i].l, L0) , mb = Math.min(tan[i + 1].l, L0); for (let s = 0; s < sub; s++) { const u = s / sub, u2 = u * u, u3 = u2 * u, h0 = 2 * u3 - 3 * u2 + 1, h1 = u3 - 2 * u2 + u, h2 = 3 * u2 - 2 * u3, h3 = u3 - u2; P.push([0, 1, 2].map((c) => h0 * a[c] + h1 * ma * tan[i].d[c] + h2 * b[c] + h3 * mb * tan[i + 1].d[c])); } }
        P.push(q[n - 1]); const M = Math.min(P.length, max); N.set(0, 0, 0);
        for (let i = 0; i < M; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)]; T0.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); if (i === 0) N.set(Math.abs(T0.x) < 0.8 ? 1 : 0, Math.abs(T0.x) < 0.8 ? 0 : 1, 0); N.addScaledVector(T0, -N.dot(T0)); if (N.lengthSq() < 1e-9) N.set(T0.y, T0.z, T0.x).addScaledVector(T0, -(T0.y * T0.x + T0.z * T0.y + T0.x * T0.z)); N.normalize(); B.crossVectors(T0, N);
          for (let j = 0; j < k; j++) { const t = (j / k) * TAU, c = Math.cos(t), s = Math.sin(t), o = (i * k + j) * 3, x = c * N.x + s * B.x, y = c * N.y + s * B.y, z = c * N.z + s * B.z; pos[o] = P[i][0] + r * x; pos[o + 1] = P[i][1] + r * y; pos[o + 2] = P[i][2] + r * z; nor[o] = x; nor[o + 1] = y; nor[o + 2] = z; } }
        g.setDrawRange(0, Math.max(0, M - 1) * k * 6); g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true; m.visible = M > 1; return m;
      };
      return m;
    };
    return { TH, V, arc, circ, rrect, shape, crease, extY, extX, extZ, faceY, lathe, latheY, cylX, cylY, cylZ, box, grid, hex, put, solid, bake, cord };
  };
  /* ================= 3. balance (3D) =================
   * 1 unit = 100 mm; x across, the drum axis along y with the door at -y, z up from the floor. A 60 x 60 x 85 cm cabinet
   * and a 48 cm drum. Everything in `tub` hangs on the springs and moves together; the drum turns inside it.
   */
  const ZT = 4.32, RD = 2.4, RT = 2.68, FIT = 0.25;                                                   // FIT: how far the tub can be drawn off center before it would touch the cabinet
  function buildWasher(S) {
    const K = tools(S), { TH, V, arc, circ, rrect, extX, extY, extZ, faceY, lathe, latheY, cylX, cylY, cylZ, box, grid, put, bake, cord, crease } = K, g = new TH.Group();
    const white = S.mat('#eef0f0', { rough: 0.3, coat: 0.6 }), inside = S.mat('#dfe2e3', { rough: 0.7, coat: 0 }), cut = S.mat('#b4553c', { rough: 0.8, coat: 0 }), steel = S.mat('#dde1e5', { metal: 1, rough: 0.2, coat: 0 }), satin = S.mat('#aeb4ba', { metal: 1, rough: 0.36, coat: 0 }), pp = S.mat('#b9c0c6', { rough: 0.55, coat: 0.1 }), dark = S.mat('#2b2e33', { rough: 0.6, coat: 0.1 }), rubber = S.mat('#202226', { rough: 0.85, coat: 0 }), copper = S.mat('#b8683c', { metal: 1, rough: 0.35, coat: 0 }), paddle = S.mat('#8f989f', { rough: 0.45, coat: 0.2 }), chrome = S.mat('#eef0f2', { metal: 1, rough: 0.1, coat: 0 }), screen = S.mat('#101418', { rough: 0.12, coat: 1 });
    const speck = S.canvasTexture(256, 256, (u, w, x, y, z, i, j) => { const n = S.noise.noise3(i * 0.55, j * 0.55, 3), q = S.noise.fbm3(i * 0.06, j * 0.06, 9, 4), k = (n > 0.78 ? 26 : n < 0.2 ? -30 : 0) + 30 * (q - 0.5); return [158 + k, 154 + k, 146 + k]; }); speck.wrapT = TH.RepeatWrapping;
    const concrete = S.mat('#ffffff', { rough: 0.95, coat: 0, map: speck });
    /* ---- cabinet, with windows cut in its front, right side and top ---- */
    const cab = new TH.Group(); g.add(cab); const W = 3, H0 = 0.2, H1 = 8.5, t = 0.05;
    const win = (ext, outer, hole, a, b) => { put(cab, ext(outer, a, b, [hole]), white); const c = hole.reduce((s, p) => [s[0] + p[0] / hole.length, s[1] + p[1] / hole.length], [0, 0]), k = hole.map((p) => { const dx = p[0] - c[0], dy = p[1] - c[1], l = Math.hypot(dx, dy); return [p[0] - (dx / l) * 0.055, p[1] - (dy / l) * 0.055]; }); put(cab, ext(hole, a - 0.006, b + 0.006, [k]), cut); };
    win(extY, rrect(-W, H0, W, H1, 0.12), rrect(-2.72, 0.5, 2.72, 7.12, 0.55), -W, -W + t);
    win(extX, rrect(-W, H0, W, H1, 0.12), rrect(-2.6, 0.55, 2.6, 8.05, 0.55), W - t, W);
    win(extZ, rrect(-W - 0.02, -W - 0.02, W + 0.02, W + 0.02, 0.14), rrect(-2.7, -2.6, 2.7, 2.6, 0.45), H1, H1 + 0.18);
    put(cab, box(-W, -W + 0.02, H0, -W + t, W, H1), white); put(cab, box(-W + t + 0.001, -W + 0.06, H0, -W + t + 0.012, W - 0.06, H1), inside); put(cab, box(-W, W - t, H0, W, W, H1), white); put(cab, box(-W + 0.06, W - t - 0.012, H0, W - 0.06, W - t - 0.001, H1), inside);
    for (const z of [2.4, 4.6, 6.8]) put(cab, extX([[-2.4, z - 0.12], [2.4, z - 0.12], [2.34, z + 0.12], [-2.34, z + 0.12]], -W + t, -W + t + 0.05, [], 0.02), inside);                                     // pressed stiffeners
    put(cab, box(-W + 0.02, -W + 0.04, H0 + 0.01, W - 0.02, W - 0.02, H0 + 0.08), satin); for (const x of [-2.45, 2.45]) for (const y of [-2.45, 2.45]) { put(cab, cylZ(0.27, 0, 0.12, x, y, 28, 0.24), rubber); put(cab, cylZ(0.09, 0.1, 0.3, x, y, 16), satin); }
    for (const sx of [-1, 1]) { put(cab, box(sx * 2.42 - 0.17, -W + t, 8.02, sx * 2.42 + 0.17, W - t, 8.08), satin); put(cab, box(sx * 2.59 - 0.02, -W + t, 7.85, sx * 2.59 + 0.02, W - t, 8.08), satin); }                          // rails that carry the springs
    /* fascia: drawer, dial, display, buttons */
    put(cab, extY(rrect(-2.75, 7.3, -0.95, 8.2, 0.12), -3.07, -2.98, [], 0.03), white); put(cab, extY(rrect(-2.35, 7.42, -1.35, 7.56, 0.06), -3.076, -3.06), dark); put(cab, latheY([[0, -3.32], [0.33, -3.32], [0.37, -3.27], [0.39, -3.0], [0, -3.0]], 56).translate(0.15, 0, 7.75), chrome); put(cab, latheY([[0.4, -3.02], [0.47, -3.02], [0.47, -2.99], [0.4, -2.99]], 56).translate(0.15, 0, 7.75), dark); put(cab, box(0.135, -3.327, 7.92, 0.165, -3.3, 8.08), dark);
    put(cab, extY(rrect(1.0, 7.45, 2.15, 8.05, 0.06), -3.02, -2.98, [], 0.01), screen); for (let k = 0; k < 2; k++) put(cab, cylY(0.11, -3.05, -2.98, 2.45, 7.58 + 0.34 * k, 28), chrome);
    bake(cab);
    /* ---- the hung assembly: plastic tub, concrete, motor ---- */
    const tub = new TH.Group(); tub.position.z = ZT; g.add(tub); const Y0 = -1.85, Y1 = 1.8;
    { const prof = [[RT - 0.09, Y0], [RT, Y0], [RT, Y0 + 0.12]]; for (let k = 0; k < 6; k++) { const y = -1.45 + 0.56 * k; prof.push([RT, y - 0.05], [RT + 0.1, y - 0.04], [RT + 0.1, y + 0.04], [RT, y + 0.05]); } prof.push([RT, Y1 - 0.1], [RT - 0.1, Y1], [0.45, Y1 + 0.02], [0.45, 2.02], [0.2, 2.02], [0.2, Y1 - 0.1], [RT - 0.16, Y1 - 0.1], [RT - 0.09, Y1 - 0.2], [RT - 0.09, Y0]); put(tub, latheY(prof, 112), pp); put(tub, extY(circ(RT, 112), Y0 - 0.012, Y0 - 0.002, [circ(RT - 0.09, 112)]), cut);
      for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU; put(tub, box(0.45, Y1, -0.035, 2.45, Y1 + 0.12, 0.035).rotateY(-a), pp); } }                                    // ribs of the back wall
    const block = (pts, y0, y1) => { const q = extY(pts, y0, y1, [], 0.05), p = q.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[2 * i] = (p.getX(i) + p.getY(i) * 0.7) * 0.45; uv[2 * i + 1] = (p.getZ(i) + p.getY(i) * 0.7) * 0.45; } q.setAttribute('uv', new TH.BufferAttribute(uv, 2)); put(tub, q, concrete); };
    const sad = (h) => [...arc(0, 0, RT + 0.12, rad(62), rad(118), 24), [-1.33, h - 0.25], ...arc(-1.13, h - 0.2, 0.2, PI, PI / 2, 6), ...arc(1.13, h - 0.2, 0.2, PI / 2, 0, 6), [1.33, h - 0.25]]; block(sad(3.42), -1.5, 0.95);
    block([...arc(0, 0, 3.2, rad(236), rad(304), 30), ...arc(0, 0, RT + 0.12, rad(304), rad(236), 30)], -1.75, -0.55);
    for (const [x, y] of [[-0.95, -1.15], [0.95, -1.15], [-0.95, 0.6], [0.95, 0.6]]) { put(tub, cylZ(0.19, 3.42, 3.45, x, y, 28), steel); put(tub, extZ(K.hex(0.24).map((p) => [p[0] + x, p[1] + y]), 3.45, 3.56, [], 0.01), satin); put(tub, cylZ(0.07, 3.56, 3.66, x, y, 14), satin); } for (const a of [-0.36, 0.36]) { const c = [3.2 * Math.sin(a), -3.2 * Math.cos(a)]; put(tub, cylZ(0.17, -0.04, 0.06, 0, 0, 24).rotateY(-a).translate(c[0], -1.15, c[1]), steel); }
    const lugT = [1.62, 2.28], lugB = [1.75, -2.2]; for (const s of [-1, 1]) { put(tub, extY([[s * 1.32, 2.2], [s * 1.75, 1.95], [s * (lugT[0] + 0.12), lugT[1] + 0.08], [s * (lugT[0] - 0.08), lugT[1] + 0.12]], -0.32, -0.08, [], 0.02), pp); put(tub, cylY(0.05, -0.34, -0.06, s * lugT[0], lugT[1], 14), steel); for (const y of [-0.42, -0.14]) put(tub, extY([[s * 1.42, -2.12], [s * 1.98, -1.62], [s * (lugB[0] + 0.14), lugB[1] - 0.02], [s * lugB[0], lugB[1] - 0.14], [s * (lugB[0] - 0.14), lugB[1] - 0.06]], y, y + 0.08), pp); put(tub, cylY(0.05, -0.46, -0.02, s * lugB[0], lugB[1], 14), steel); }
    const MX = 0.62, MZ = -3.28, YP = 2.3, RP = 1.45, RM = 0.12;                                            // motor, drum pulley and belt
    put(tub, latheY([[0, 0.45], [0.3, 0.45], [0.47, 0.55], [0.47, 0.7], [0.5, 0.72], [0.5, 1.6], [0.47, 1.62], [0.47, 1.78], [0.3, 1.88], [0, 1.88]], 56).translate(MX, 0, MZ), dark); for (let k = 0; k < 24; k++) put(tub, box(-0.012, 0.74, 0.495, 0.012, 1.58, 0.53).rotateY((k / 24) * TAU).translate(MX, 0, MZ), satin); put(tub, cylY(0.05, 1.85, 2.42, MX, MZ, 18), steel); put(tub, extX([[0.8, -2.78], [1.5, -2.78], [1.5, -2.6], [0.8, -2.6]].map((p) => p), MX - 0.12, MX + 0.12), pp);
    bake(tub);
    const belt = (() => { const dx = MX, dz = MZ, D = Math.hypot(dx, dz), a0 = Math.atan2(dz, dx), al = Math.acos((RP - RM) / D), P = [...arc(0, 0, RP + 0.03, a0 + al, a0 + TAU - al, 80), ...arc(dx, dz, RM + 0.03, a0 - al, a0 + al, 24)], I = [...arc(0, 0, RP - 0.03, a0 + al, a0 + TAU - al, 80), ...arc(dx, dz, RM - 0.0, a0 - al, a0 + al, 24)]; return extY(P, YP - 0.09, YP + 0.09, [I]); })(); K.solid(put(tub, belt, rubber));
    const mp = new TH.Group(); mp.position.set(MX, 0, MZ); tub.add(mp); put(mp, cylY(RM, YP - 0.12, YP + 0.12, 0, 0, 28), steel); put(mp, box(-0.02, YP - 0.14, -0.1, 0.02, YP + 0.14, 0.1), dark); bake(mp);
    /* ---- drum: perforated steel, three paddles, the pulley behind ---- */
    const drum = new TH.Group(); tub.add(drum); const U = 0.26, holes = S.canvasTexture(128, 128, (u, w) => { let d = 9; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1], [0.5, 0.5]]) d = Math.min(d, Math.hypot(u - a, w - b)); const k = clamp((d - 0.115) / 0.02, 0, 1), r = clamp((d - 0.15) / 0.05, 0, 1); return [34 + (196 + 20 * r) * k, 38 + (198 + 20 * r) * k, 44 + (201 + 20 * r) * k]; }); holes.wrapT = TH.RepeatWrapping;
    const perf = S.mat('#ffffff', { metal: 0.92, rough: 0.27, coat: 0, map: holes }); { const n = 144, m = 1, geo = new TH.BufferGeometry(), pos = [], uv = [], nor = [], idx = [], nu = Math.round((TAU * RD) / U); for (const [r, sg] of [[RD - 0.02, -1], [RD, 1]]) { const b = pos.length / 3; for (let i = 0; i <= n; i++) for (const y of [-1.55, 1.55]) { const a = (i / n) * TAU; pos.push(r * Math.cos(a), y, r * Math.sin(a)); nor.push(sg * Math.cos(a), 0, sg * Math.sin(a)); uv.push((i / n) * nu, y / U); } for (let i = 0; i < n; i++) { const a = b + 2 * i; if (sg > 0) idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); else idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } } geo.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new TH.Float32BufferAttribute(nor, 3)); geo.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); K.solid(put(drum, geo, perf)).userData.keep = true; }
    put(drum, latheY([[RD - 0.06, -1.58], [RD + 0.03, -1.6], [RD + 0.05, -1.55], [RD + 0.03, -1.5], [RD - 0.06, -1.52], [RD - 0.06, -1.58]], 112), steel);
    { const bw = []; for (const [r, y] of [[RD, 1.5], [2.28, 1.56], [2.1, 1.55], [2.02, 1.45], [1.25, 1.42], [1.17, 1.5], [0.72, 1.5], [0.64, 1.36], [0.3, 1.33], [0, 1.33]]) bw.push([r, y]); put(drum, latheY(bw, 112), steel); for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU + PI / 6; put(drum, new TH.SphereGeometry(1, 28, 14).scale(0.36, 0.05, 0.19).translate(1.63, 1.43, 0).rotateY(-a), steel); for (const [r, d] of [[0.94, 0], [0.94, 0.26], [0.94, -0.26]]) put(drum, cylY(0.05, 1.485, 1.497, r, 0, 14).rotateY(-a - d), rubber); } }
    for (let k = 0; k < 3; k++) { const a = PI / 3 + (k * TAU) / 3, sec = [[-0.42, 0], [0.42, 0], [0.3, 0.1], ...arc(0.02, 0.42, 0.13, 0.5, PI - 0.5, 8), [-0.3, 0.1]]; const q = extY(sec, -1.34, 1.34, [], 0.05).applyMatrix4(new TH.Matrix4().makeBasis(V(-Math.sin(a), 0, Math.cos(a)), V(0, 1, 0), V(-Math.cos(a), 0, -Math.sin(a)))).translate((RD - 0.03) * Math.cos(a), 0, (RD - 0.03) * Math.sin(a)); put(drum, crease(q), paddle); }
    { const hub = extY(circ(RP, 96), YP - 0.11, YP + 0.11, [circ(RP - 0.14, 96)]); put(drum, hub, satin); for (let k = 0; k < 5; k++) put(drum, box(0.2, YP - 0.05, -0.09, RP - 0.12, YP + 0.05, 0.09).rotateY(-(k / 5) * TAU), satin); put(drum, cylY(0.28, YP - 0.12, YP + 0.12, 0, 0, 32), satin); put(drum, cylY(0.16, 1.33, YP + 0.2, 0, 0, 24), steel); }
    bake(drum);
    /* the lump: a wet towel wrung into folds and pressed against the wall */
    const terry = S.canvasTexture(128, 128, (u, w, x, y, z, i, j) => { const c = S.colour('c1'), n = 0.78 + 0.42 * S.noise.noise3(i * 0.42, j * 0.42, 1); return [c.r, c.g, c.b].map((q) => 255 * Math.min(1, q ** 0.4545 * n)); }); terry.wrapT = TH.RepeatWrapping;
    const lump = new TH.Mesh(new TH.BufferGeometry(), S.mat('#ffffff', { rough: 1, coat: 0, map: terry, side: TH.DoubleSide })); drum.add(lump); K.solid(lump);
    const setLump = (m) => { const k = Math.cbrt(m / 0.5), A = 0.4 * k, B = Math.min(1.25, 0.92 * k), Hh = 0.52 * k, n = 72, q = 40, geo = new TH.BufferGeometry(), pos = [], uv = [], idx = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= q; j++) { const a = (i / n) * TAU, r = j / q, c = Math.cos(a), s = Math.sin(a), wob = 1 + 0.1 * Math.sin(3 * a + 1) + 0.06 * Math.sin(5 * a), u = r * c * wob, w = r * s * wob, fold = 0.5 + 0.5 * Math.cos(9 * u + 2.6 * Math.sin(2.4 * w + 0.6) + 1.1), f2 = 0.5 + 0.5 * Math.cos(6.5 * w - 3 * u + 2 * Math.sin(3 * u)), h = Hh * Math.pow(Math.max(0, 1 - r ** 3.2), 0.55) * (0.62 + 0.28 * fold + 0.14 * f2) + 0.02, R = RD - 0.03 - h, an = (u * A) / RD; pos.push(R * Math.cos(an), w * B, R * Math.sin(an)); uv.push(u * A * 1.6, w * B * 1.6); } for (let i = 0; i < n; i++) for (let j = 0; j < q; j++) { const a = i * (q + 1) + j, b = a + q + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); } geo.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals(); lump.geometry.dispose(); lump.geometry = geo; };
    /* ---- springs, dampers and the drain hose: one end on the cabinet, the other on the tub ---- */
    const link = (len, build) => { const o = new TH.Group(); g.add(o); build(o); return o; }, aim = (o, a, b) => { o.position.set(...a); o.quaternion.setFromUnitVectors(V(0, 0, 1), V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize()); return Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); };
    const springs = [-1, 1].map((s) => { const o = link(1, (q) => { const pts = [], n = 340; for (let i = 0; i <= n; i++) { const u = i / n, r = 0.15 * smooth(0, 0.05, u) * smooth(1, 0.95, u); pts.push(V(r * Math.cos(u * TAU * 15), r * Math.sin(u * TAU * 15), 0.16 + 0.68 * u)); } const m = put(q, new TH.TubeGeometry(new TH.CatmullRomCurve3(pts), 700, 0.034, 7), satin); K.solid(m); for (const [z0, z1] of [[0, 0.17], [0.83, 1]]) K.solid(put(q, cylZ(0.034, z0, z1, 0, 0, 10), satin)); }); o.userData.s = s; return o; });
    const dampers = [-1, 1].map((s) => { const body = link(1, (q) => { put(q, lathe([[0, 0.12], [0.17, 0.14], [0.18, 0.2], [0.18, 1.12], [0.2, 1.14], [0.2, 1.24], [0.1, 1.27], [0.078, 1.27]], 36), dark); put(q, cylY(0.14, -0.13, 0.13, 0, 0, 26), rubber); put(q, cylY(0.05, -0.2, 0.2, 0, 0, 16), steel); bake(q); }), rod = link(1, (q) => { put(q, cylZ(0.075, 0.1, 1.15, 0, 0, 24), steel); put(q, cylY(0.13, -0.09, 0.09, 0, 0, 26), rubber); bake(q); }); return { s, body, rod }; });
    const feet = new TH.Group(); g.add(feet); for (const s of [-1, 1]) for (const y of [-0.46, -0.16]) put(feet, extY([[s * 2.05, 0.28], [s * 2.55, 0.28], [s * 2.42, 0.62], [s * 2.18, 0.62]], y, y + 0.06), satin); put(feet, latheY([[0, -1.35], [0.42, -1.35], [0.45, -1.28], [0.45, -0.95], [0.32, -0.9], [0.32, -0.45], [0, -0.45]], 40).translate(-1.05, 0, 0.78), dark); put(feet, cylZ(0.18, 1.15, 1.35, -1.05, -1.12, 24), dark); bake(feet);
    const hose = cord(0.15, rubber, 90, 14); g.add(hose);
    const mark = new TH.Mesh(new TH.SphereGeometry(0.1, 24, 16), S.mat('hl', { glow: 0.5 })); mark.position.y = -0.9; mark.userData.noOcclude = true; tub.add(mark); const ghost = S.lines([], { c: 'c3', opacity: 1, w: 2.4 }), arrow = S.arrow([0, 0, 0], [1, 0, 0], { c: 'c3', r: 0.05 });
    S.add(g); let mass = 0, turn = 0;
    /* th: angle of the lump; q: the model's response; A: the swing as drawn */
    const set = (th, q, A, m) => {
      if (m !== mass) { setLump(m); mass = m; } const dx = A * Math.cos(th - q.phase), dz = A * Math.sin(th - q.phase); tub.position.set(dx, 0, ZT + dz); drum.rotation.y = -th; mp.rotation.y = -(th * RP) / RM;
      for (const o of springs) { const s = o.userData.s, a = [s * 2.42, -0.2, 8.02], b = [s * lugT[0] + dx, -0.2, ZT + lugT[1] + dz]; o.scale.z = 1; o.scale.z = aim(o, a, b); }
      for (const d of dampers) { const a = [d.s * 2.3, -0.28, 0.5], b = [d.s * lugB[0] + dx, -0.28, ZT + lugB[1] + dz]; aim(d.body, a, b); aim(d.rod, b, a); }
      hose.set([[-0.35 + dx, -1.12, ZT - RT + 0.05 + dz], [-0.45 + dx * 0.8, -1.12, ZT - RT - 0.2 + dz * 0.8], [-0.95 + dx * 0.2, -1.12, 1.42], [-1.05, -1.12, 1.2]].map((p) => p), 7);
      const rr = Math.max(0.012, A), gs = []; for (let k = 0; k < 48; k++) { const a0 = (k / 48) * TAU, a1 = ((k + 1) / 48) * TAU; gs.push([[rr * Math.cos(a0), -0.98, ZT + rr * Math.sin(a0)], [rr * Math.cos(a1), -0.98, ZT + rr * Math.sin(a1)]]); } ghost.update(gs);
      arrow.set([dx + 0.16 * Math.cos(th - q.phase), -0.9, ZT + dz + 0.16 * Math.sin(th - q.phase)], q.X > 1e-7 ? [0.95 * Math.cos(th - q.phase), 0, 0.95 * Math.sin(th - q.phase)] : [0, 0, 0]);
    };
    return { set, tub };
  }
  D['spin-balance'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx;
      if (!st.frame || !st.frame.isConnected) { ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); const row = L.h('div', 'lab-row is-wide', st.frame); st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row); st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1); st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2); st.leg = L.h('div', '', st.frame); }
      const sh = shake(v.rpm, v.m, v.M, v.z), f0 = fn(v.M) * 60, mm = sh.X * 1000, hits = mm > 100 * FIT, times = hits ? 1 : Math.min(10, Math.floor((100 * FIT) / Math.max(1e-6, mm))); st.sh = sh; st.A = hits ? FIT : (mm * times) / 100; st.m = v.m;
      L.setText(st.cap1, T(tx`A washing machine with windows cut in its cabinet and the front of its tub taken off. The gray tub hangs from two springs and stands on two dampers, with concrete blocks bolted to it; the steel drum turns inside. A lump of washing of \(${fmt(v.m, 1)}\) kg (blue) has stuck to one side. The motion is slowed down${hits ? ', and at this setting the tub would strike the cabinet, so it is drawn only as far as it can go' : times > 1 ? tx`, and the shaking is drawn \(${times}\) times too large` : ', and the shaking is drawn to scale'}. The gold bead marks the center of the tub, the green circle its path and the arrow the way it is swung.`, tx`キャビネットに窓を開け、外槽の前面を外した洗濯機です。灰色の外槽は、2 本のばねでつり下げられ、2 本のダンパーに支えられ、コンクリートのおもりがボルトで固定されています。その中で鋼のドラムが回ります。\(${fmt(v.m, 1)}\) kg の洗濯物のかたまり（青）が、片側に張り付いています。動きは遅くしてあり、${hits ? 'この設定では外槽がキャビネットに当たるので、動ける範囲までしか描いていません' : times > 1 ? tx`揺れは \(${times}\) 倍に拡大して描いています` : '揺れは実際の大きさです'}。金色の玉は外槽の中心、緑の円はその軌跡、矢印は振られている向きです。`));
      L.setText(st.cap2, T(tx`How far the tub swings against drum speed. Near \(${fmt(f0, 0)}\) rpm the drum turns in step with the natural bounce of the tub on its springs and the swing peaks. Far above that the tub cannot keep up: the swing settles to a small fixed size and the lump ends up on the inside of the orbit. Drag the gold point.`, tx`外槽の揺れ幅を、ドラムの回転数に対して描いています。毎分 \(${fmt(f0, 0)}\) 回転の付近では、ドラムの回転が、ばねの上で外槽が自然に揺れる周期と一致し、揺れが最大になります。それよりずっと速くなると、外槽は追いつけなくなり、揺れは小さな一定の大きさに落ち着き、かたまりは軌道の内側に来ます。金色の点をドラッグしてください。`));
      st.g2.replaceChildren();
      const pk = (sh.lim * 1000) / (2 * v.z * Math.sqrt(1 - Math.min(0.9, v.z * v.z))), ymax = Math.max(1.5 * sh.lim * 1000, pk * 1.32), g = L.fig(st.g2, { x: [0, 1600], y: [0, ymax], aspect: 0.8, maxH: 400, xlabel: T('drum speed (rpm)', 'ドラムの回転数（rpm）'), }); g.text(1570, ymax * 0.925, T('swing of the tub (mm)', '外槽の揺れ幅（mm）'), { math: true, c: 'muted', anchor: 'end', layer: 'main' });
      g.hline(sh.lim * 1000, { c: 'muted', dash: '5 4' }); g.seg([f0, 0], [f0, pk * 1.08], { c: 'c3', w: 1.2, dash: '4 3' }); g.text(f0 + 40, pk * 1.1, T('in step with the springs', 'ばねの揺れと一致'), { c: 'c3', small: true, anchor: 'start' }); g.line(L.sample(0, 1600, 320, (q) => shake(q, v.m, v.M, 0.05).X * 1000), { c: 'muted', w: 1.2 }); g.line(L.sample(0, 1600, 320, (q) => shake(q, v.m, v.M, v.z).X * 1000), { c: 'c1', w: 2.8 });
      g.handle(v.rpm, sh.X * 1000, { c: 'hl', axis: 'x', bounds: [0, 1600, 0, ymax], label: T('drum speed', 'ドラムの回転数'), onDrag: (x) => ctx.set('rpm', clamp(Math.round(x / 10) * 10, 0, 1600)) });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('with these dampers', 'このダンパーの場合') }, { c: 'muted', label: T('with weak dampers; high-speed limit', '弱いダンパーの場合、高速での極限') }]);
      ctx.readout([
        { k: T('tub bounces on its springs at', '外槽がばねの上で揺れる速さ'), v: tx`\(${fmt(fn(v.M), 2)}\ \mathrm{Hz}\ (${fmt(f0, 0)}\ \mathrm{rpm})\)` },
        { k: T('swing of the tub', '外槽の揺れ幅'), v: tx`\(\pm${fmt(sh.X * 1000, 1)}\ \mathrm{mm}\)`, tone: 'key' },
        { k: T('lump leads the swing by', 'かたまりが揺れより先行する角度'), v: tx`\(${fmt((sh.phase * 180) / PI, 0)}^\circ\)` },
        { k: T('force of the lump on the drum', 'かたまりがドラムに及ぼす力'), v: tx`\(${fmt(sh.F0, 0)}\ \mathrm{N}\)`, tone: sh.F0 > 1000 ? 'warn' : undefined },
        { k: T('force passed to the cabinet and floor', 'キャビネットと床に伝わる力'), v: tx`\(${fmt(sh.FT, 0)}\ \mathrm{N}\)`, tone: 'good' },
      ], T('A heavier tub swings less for the same lump, because the swing at speed is the lump’s mass times its radius divided by the mass of the tub. That is all the concrete is for.', '同じかたまりでも、外槽が重いほど揺れは小さくなります。高速での揺れ幅は、かたまりの質量に半径を掛け、外槽の質量で割ったものだからです。コンクリートの役目は、それだけです。'));
      const phone = (ctx.host.clientWidth || 900) < 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 1.2 : 1.16, maxH: 640, camera: [8.3, -28.6, 24.6], target: [0.05, 0, 4.3], fov: 18, keyDir: [0.45, -1.15, 1.25],
        label: T('3D washing machine cut open to show its tub hung on springs. Drag to rotate.', 'ばねでつられた外槽が見えるように切り開いた洗濯機の 3D 表示。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; S.backdrop(); st.wm = buildWasher(S); st.t = 1.62;
          for (const [t, p, to, o] of [[T('spring', 'ばね'), [-3.15, -1, 9.15], [-2.1, -0.32, 7.5], { align: 'end' }], [T('concrete', 'コンクリート'), [0.1, 2.6, 8.2], [0.5, 0.2, 7.74]], [T('tub', '外槽'), [3.9, -3, 5.6], [2.79, -1.2, 4.75]], [T('drum', 'ドラム'), [-3.4, -3, 5.4], [-2.3, -1.2, 4.9], { align: 'end' }], [T('damper', 'ダンパー'), [-3.6, -3, 1.5], [-2.1, -0.46, 1.1], { align: 'end' }]]) S.label(t, p, { small: true, to, ...o });
          const draw = (dt) => { st.t += dt; st.wm.set(st.t * 2.2, st.sh, st.A, st.m); };
          st.draw = draw; draw(0);
          S.animate((dt) => { if (S.reduced()) return false; draw(Math.min(0.05, dt || 0.016)); return true; });
        },
        update(S) { st.draw(0); S.invalidate(); },
        fallback() { st.flat = true; st.v3.replaceChildren(); const f2 = L.fig(st.v3, { x: [-4, 4], y: [-0.5, 9], equal: true, maxH: 340, axes: false, grid: false }); f2.rect(-3, 0, 6, 8.5, { c: 'ink', fill: 'none', w: 1.6 }); f2.circle(0, 4.3, 2.6, { c: 'ink', fill: 'grid', fo: 0.4, w: 1.6 }); f2.circle(0, 4.3, 2.3, { c: 'muted', fill: 'none', w: 1.2 }); f2.circle(1.8, 4.3, 0.5, { c: 'c1', fill: 'c1', fo: 0.6 }); f2.seg([-2.4, 8.4], [-1.6, 6.3], { c: 'ink', w: 2 }); f2.seg([2.4, 8.4], [1.6, 6.3], { c: 'ink', w: 2 }); f2.seg([-2.5, 0.2], [-1.5, 2.2], { c: 'c2', w: 3 }); f2.seg([2.5, 0.2], [1.5, 2.2], { c: 'c2', w: 3 }); },
      });
    },
  };
})();
