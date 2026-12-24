'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;

  /* ---------- model (pure, checked by checks/origami-mathematics.cjs) ---------- */
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], add = (a, b, k = 1) => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = (a) => Math.hypot(a[0], a[1], a[2]), unit = (a) => mul(a, 1 / (len(a) || 1)), cl = (x) => Math.max(-1, Math.min(1, x));
  const about = (n, a, v) => { const c = Math.cos(a), s = Math.sin(a), x = cross(n, v), d = dot(n, v) * (1 - c); return [v[0] * c + x[0] * s + n[0] * d, v[1] * c + x[1] * s + n[1] * d, v[2] * c + x[2] * s + n[2] * d]; };

  /* 1. one vertex. Sector i lies between crease i and crease i + 1; fold angle rho > 0 is a mountain (paper drops away on
     both sides, seen from the colored side), rho < 0 a valley. walk() lays the sectors down one after another. */
  const walk = (al, rho) => {                                       // returns crease directions u_0..u_n and sector normals; closes when u_n = u_0 and the last fold fits
    let u = [1, 0, 0], n = [0, 0, 1]; const U = [u], N = [];
    al.forEach((a, i) => { N.push(n); u = about(n, a, u); U.push(u); n = about(u, -rho[(i + 1) % al.length], n); });
    return { U, N, last: n };
  };
  const gap = (al, rho) => { const w = walk(al, rho); return [...add(w.U[al.length], w.U[0], -1), ...add(w.last, w.N[0], -1)]; };
  const solveSmall = (A, b) => { const n = b.length, M = A.map((r, i) => [...r, b[i]]); for (let i = 0; i < n; i++) { let p = i; for (let k = i + 1; k < n; k++) if (Math.abs(M[k][i]) > Math.abs(M[p][i])) p = k; [M[i], M[p]] = [M[p], M[i]]; if (Math.abs(M[i][i]) < 1e-14) continue; for (let k = 0; k < n; k++) if (k !== i) { const f = M[k][i] / M[i][i]; for (let j = i; j <= n; j++) M[k][j] -= f * M[i][j]; } } return M.map((r, i) => (Math.abs(r[i]) < 1e-14 ? 0 : r[n] / r[i])); };
  // a closed position near r: damped Gauss-Newton on the closing condition, smallest change of the fold angles
  const close = (al, r0, W = al.map(() => 1)) => {
    let r = [...r0], g = gap(al, r), e = Math.hypot(...g), lam = 1e-4; const h = 1e-6;
    for (let it = 0; it < 80 && e > 1e-12; it++) {
      const J = r.map((x, j) => { const q = [...r], w = [...r]; q[j] += h; w[j] -= h; const a = gap(al, q), b = gap(al, w); return a.map((y, i) => (y - b[i]) / (2 * h)); }), m = g.length;
      let ok = false; for (let k = 0; k < 12 && !ok; k++) { const A = Array.from({ length: m }, (_, i) => Array.from({ length: m }, (_, c) => J.reduce((s, v, j) => s + W[j] * v[i] * v[c], 0) + (i === c ? lam * e * e + 1e-13 : 0))), y = solveSmall(A, g), q = r.map((x, j) => x - W[j] * J[j].reduce((s, c, i) => s + c * y[i], 0)), g2 = gap(al, q), e2 = Math.hypot(...g2); if (e2 < e) { r = q; g = g2; e = e2; lam = Math.max(1e-9, lam / 10); ok = true; } else lam = Math.min(1e12, lam * 20 + 1e-6); }
      if (!ok) break;
    }
    return { r, err: e };
  };
  const kawasaki = (al) => al.reduce((s, a, i) => s + (i % 2 ? -a : a), 0);
  // every mountain/valley choice that can be pressed flat without the paper crossing itself: fold away smallest sectors in turn
  const layerOK = (al, mv) => {
    if (Math.abs(kawasaki(al)) > 1e-6) return false; let a = [...al], s = [...mv];
    while (a.length > 2) {
      const n = a.length, m = Math.min(...a); let i = -1, hit = false;
      // a run of k equal smallest sectors between larger ones: its creases must balance
      for (let q = 0; q < n && !hit; q++) { if (Math.abs(a[q] - m) > 1e-9) continue; if (s[q] !== s[(q + 1) % n]) { i = q; hit = true; } }
      const allEq = a.every((x) => Math.abs(x - m) < 1e-9);
      if (allEq) return Math.abs(s.reduce((x, y) => x + y, 0)) === 2;
      for (let q = 0; q < n; q++) { if (Math.abs(a[q] - m) > 1e-9 || Math.abs(a[(q + n - 1) % n] - m) < 1e-9) continue; let k = 0; while (Math.abs(a[(q + k) % n] - m) < 1e-9) k++; let t = 0; for (let j = 0; j <= k; j++) t += s[(q + j) % n]; if (k % 2 ? t !== 0 : Math.abs(t) !== 1) return false; }
      if (!hit) return false;
      // crimp sector i: its two neighbors and it become one sector
      const p = (i + n - 1) % n, x = (i + 1) % n, na = [], ns = []; for (let k = 0; k < n; k++) { if (k === i || k === x) continue; na.push(k === p ? a[p] - a[i] + a[x] : a[k]); ns.push(s[k]); } a = na; s = ns;
    }
    return s[0] === s[1];
  };
  const assignments = (al) => { const n = al.length, out = []; for (let b = 0; b < 1 << n; b++) { const s = al.map((_, i) => (b >> i & 1 ? 1 : -1)); if (layerOK(al, s)) out.push(s); } return out; };
  // do two sectors pass through each other? they do exactly when their arcs on a small sphere round the vertex cross
  const arcs = (U) => { const n = U.length - 1; let bad = 0; const ang = (a, b) => Math.acos(cl(dot(a, b))); for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) { if (i === 0 && j === n - 1) continue; let x = cross(cross(U[i], U[i + 1]), cross(U[j], U[j + 1])); if (len(x) < 1e-9) continue; x = unit(x); for (const y of [x, mul(x, -1)]) { const on = (a, b) => { const t = ang(a, b), p = ang(a, y), q = ang(y, b); return Math.abs(p + q - t) < 1e-9 && p > 2e-3 && q > 2e-3; }; if (on(U[i], U[i + 1]) && on(U[j], U[j + 1])) bad++; } } return bad; };
  /* one sweep from flat paper to the flattest state the angles allow. Every crease is asked for the same turn t * 180 degrees
     and a closed position near it is taken, starting half way, where the fold is well determined, and working out to both ends.
     The sweep stops where a crease reaches 180 degrees or the paper meets itself. */
  const fair = (al, r, mv) => r.every((x, i) => x * mv[i] > -1e-6 && Math.abs(x) < PI) && arcs(walk(al, r).U) === 0;
  const sweepOne = (al, mv, n, lead) => {
    const mid = n / 2, F = [], put = (k, r) => { const w = walk(al, r); F[k] = { t: k / n, r, U: w.U, N: w.N }; };
    let s = null; for (const a of [0.5, 0.42, 0.58, 0.35, 0.3]) { const c = close(al, mv.map((x, i) => x * a * PI * lead[i])); if (c.err < 1e-9 && fair(al, c.r, mv)) { s = c.r; break; } }
    if (!s) return null;
    put(mid, s); let r = s; for (let k = mid - 1; k > 0; k--) { const f = k / (k + 1), c = close(al, r.map((x) => x * f)); if (c.err > 1e-9 || !fair(al, c.r, mv)) return null; r = c.r; put(k, r); }
    put(0, al.map(() => 0)); r = s; let top = mid;
    for (let k = mid + 1; k <= n; k++) { const t = k / n * 0.985, left = PI * (1 - (k - 1) / n * 0.985), go = PI * 0.985 / n / left, c = close(al, r.map((x, i) => x + (mv[i] * PI - x) * go), r.map((x) => ((PI - Math.abs(x)) / left) ** 2 + 1e-9)); if (c.err > 1e-9 || !fair(al, c.r, mv)) break; r = c.r; put(k, r); top = k; }
    return { frames: F.slice(0, top + 1), top: top / n, flat: top === n && Math.min(...r.map(Math.abs)) > 0.94 * PI };
  };
  // six creases leave a choice of path: if the even one jams, let some creases lead
  const sweep = (al, mv, n = 60) => {
    let best = sweepOne(al, mv, n, al.map(() => 1)); if (best?.flat || Math.abs(kawasaki(al)) > 1e-6) return best;
    let q = 5; const rnd = () => (q = (q * 48271) % 2147483647) / 2147483647;
    for (let k = 0; k < 14; k++) { const s = sweepOne(al, mv, n, al.map(() => 0.45 + 1.1 * rnd())); if (s && (!best || s.top > best.top)) best = s; if (best?.flat) break; }
    return best;
  };
  const sectors = (n, a, b, off) => (n === 4 ? [a, b, 180 - a + off, 180 - b - off] : [a, b, 42, 78, 138 - a + off, 102 - b - off]).map((x) => x * DEG);
  // the valid mountain/valley choices for the angles (or, when the angle condition fails, for the nearest angles that satisfy it)
  const plans = (() => {
    const memo = new Map();
    return (n, a, b, off) => {
      const key = [n, a, b, off].join(); if (memo.has(key)) return memo.get(key);
      const al = sectors(n, a, b, off), good = assignments(sectors(n, a, b, 0)), list = []; for (const mv of good) { if (mv.reduce((s, x) => s + x, 0) < 0) continue; const s = sweep(al, mv); if (s) list.push({ mv, ...s }); }
      list.sort((x, y) => y.flat - x.flat || y.top - x.top); const out = { al, count: Math.abs(kawasaki(al)) < 1e-6 ? good.length : 0, list }; if (memo.size > 60) memo.clear(); memo.set(key, out); return out;
    };
  })();

  /* 2. the Miura fold. Parallelograms with sides a (across the zigzag) and b (along it) and acute angle g; th is the tilt of
     every panel. Half cells measure S by L in plan, with zigzag offset V and pleat height H. */
  const miura = (a, b, g, th) => { const c = Math.cos(th), t = Math.tan(g), q = Math.sqrt(1 + c * c * t * t); return { H: a * Math.sin(th) * Math.sin(g), S: b * c * t / q, L: a * Math.cos(g) * q, V: b / q, nu: -1 / (c * c * t * t) }; };
  const miuraPt = (m, i, j) => [i * m.S, j * m.L + (i % 2 ? m.V : 0), j % 2 ? m.H : 0];
  const packed = (g, th) => { const m = miura(1, 1, g, th), f = miura(1, 1, g, 0); return { w: m.S / f.S, l: m.L / f.L, area: Math.cos(th) }; };

  /* 3. one vertex as a machine. Sectors a, b, 180 - a, 180 - b. Two ways to move, each with a fixed ratio of half-angle tangents. */
  const ratio = (a, b, mode) => (mode ? -Math.cos((a + b) / 2) / Math.cos((a - b) / 2) : Math.sin((a - b) / 2) / Math.sin((a + b) / 2));        // slow / fast
  const rigid = (a, b, mode, fast) => { const slow = 2 * Math.atan(ratio(a, b, mode) * Math.tan(fast / 2)); return mode ? [fast, slow, fast, -slow] : [slow, fast, -slow, fast]; };
  const M0 = { walk, gap, close, kawasaki, layerOK, assignments, arcs, sweep, sectors, plans, miura, miuraPt, packed, ratio, rigid, dot, add, len, unit, cross };
  (window.LabModels = window.LabModels || {})['origami-mathematics'] = M0;

  /* ---------- shared pieces of the figures ---------- */
  function frame(ctx, cap, side) {
    const st = ctx.state;
    if (st.frame && st.frame.isConnected) return st;
    ctx.host.replaceChildren();
    st.frame = L.h('div', '', ctx.host);
    const row = L.h('div', 'lab-row is-wide', st.frame);
    st.colA = L.h('div', 'lab-col', row); st.colB = L.h('div', 'lab-col', row);
    st.cap = L.h('p', 'lab-cap', st.colA); L.setText(st.cap, cap); st.v3 = L.h('div', '', st.colA);
    st.g = side.map((c) => { const d = L.h('div', '', st.colB), p = L.h('p', 'lab-cap', d); L.setText(p, c); const g = L.h('div', '', d); g.capEl = p; return g; });
    st.bar = L.h('div', '', st.frame); st.leg = L.h('div', '', st.frame);
    return st;
  }
  const phone = (ctx) => ctx.host.clientWidth < 520;
  const fill = (S, p, k) => { const l = new S.THREE.DirectionalLight(0xffffff, S.dark ? k * 0.7 : k); l.position.set(...p); S.scene.add(l); };
  const camera = (st, a0, e0) => { st.view ||= { a: a0, e: e0 }; const { a, e } = st.view, R = [-Math.sin(a), Math.cos(a), 0], U = [-Math.cos(a) * Math.sin(e), -Math.sin(a) * Math.sin(e), Math.cos(e)], N = [Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e)]; return { P: (p) => [dot(p, R), dot(p, U)], z: (p) => dot(p, N), N }; };
  const orbit = (f, ctx) => {
    f.svg.style.cursor = 'grab'; f.svg.style.touchAction = 'pan-y';
    f.svg.addEventListener('pointerdown', (ev) => { const x0 = ev.clientX, y0 = ev.clientY, v0 = { ...ctx.state.view }, move = (m) => { ctx.state.view = { a: v0.a - (m.clientX - x0) * 0.01, e: L.clamp(v0.e + (m.clientY - y0) * 0.01, -1.4, 1.4) }; ctx.redraw(); }, end = () => { document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', end); document.removeEventListener('pointercancel', end); }; document.addEventListener('pointermove', move); document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end); });
  };
  // polygons drawn back to front; [points, normal, front color, back color]
  const paint = (f, cam, polys) => polys.map((q) => ({ q, z: q[0].reduce((s, p) => s + cam.z(p), 0) / q[0].length })).sort((a, b) => a.z - b.z).forEach(({ q }) => { const k = dot(q[1], cam.N); f.poly(q[0].map(cam.P), { c: 'ink', w: 0.7, fill: k > 0 ? q[2] : q[3], fo: 0.35 + 0.6 * Math.abs(k) }); });
  // drag in 3D along a known track: the parameter whose track point is nearest on the screen
  const nearest = (S, track, q) => { const sc = (p) => { const x = S.V(p).clone().project(S.camera); return [x.x * S.camera.aspect, x.y]; }, m = sc([q.x, q.y, q.z]); let best = 0, bd = 1e9; track.forEach((p, i) => { const s = sc(p), d = Math.hypot(s[0] - m[0], s[1] - m[1]); if (d < bd) { bd = d; best = i; } }); return best; };
  const washi = (S) => S.canvasTexture(512, 512, (u, v) => { const n = S.noise.fbm3(u * 9, v * 9, 2.2, 4), f = Math.pow(S.noise.noise3(u * 26 + 9 * n, v * 150, 4), 8) + Math.pow(S.noise.noise3(u * 150, v * 26 + 9 * n, 8), 8), t = 236 + 16 * (n - 0.5) + 19 * f; return [t, t, t]; });

  /* ---------- 1. one vertex: when does it fold flat? ---------- */
  const ROT1 = -120 * DEG, ROT3 = PI;                                  // turns each figure so that the part to watch faces the reader
  const dirs = (al) => { const o = [0]; al.forEach((a) => o.push(o[o.length - 1] + a)); return o; };
  function vertexPose(plan, frac) {
    // the reached state, carried so that the widest sector lies level and the lowest point touches the table
    const s = plan.list[plan.sel], F = s.frames, x = frac * (F.length - 1), i = Math.min(F.length - 1, Math.round(x)), k = plan.al.indexOf(Math.max(...plan.al)), c = dirs(plan.al), { U, N, r } = F[i], ex = U[k], ez = N[k], ey = cross(ez, ex), ca = Math.cos(c[k] + ROT1), sa = Math.sin(c[k] + ROT1);
    const mv = (p) => { const a = dot(p, ex), b = dot(p, ey), h = dot(p, ez); return [a * ca - b * sa, a * sa + b * ca, h]; };
    return { U: U.map(mv), N: N.map(mv), r, i, of: F.length - 1, flat: s.flat, mv: s.mv };
  }
  function vertexSide(ctx, st, v, P, plan) {
    const { al } = plan, n = al.length, c = dirs(al), g = st.g[0]; g.replaceChildren();
    const f = L.fig(g, { x: [-1.55, 1.55], y: [-1.3, 1.3], equal: true, axes: false, maxH: 290 }), at = (a, r = 1) => [r * Math.cos(a + ROT1), r * Math.sin(a + ROT1)];
    al.forEach((a, i) => f.poly([[0, 0], ...L.seq(25, (k) => at(c[i] + a * k / 24))], { c: i % 2 ? 'c3' : 'hl', fo: 0.2, w: 0, nostroke: true })); f.circle(0, 0, 1, { c: 'ink', w: 1.4 });
    al.forEach((a, i) => { f.line([[0, 0], at(c[i])], { c: P.mv[i] > 0 ? 'c2' : 'c1', w: 2.6, dash: P.mv[i] > 0 ? '10 3 2 3' : '6 4' }); f.text(...at(c[i] + a / 2, a < 0.5 ? 0.76 : 0.58), `${fmt(a / DEG, 0)}°`, { small: true, dy: 4 }); f.text(...at(c[i], 1.2), P.mv[i] > 0 ? T('M', '山') : T('V', '谷'), { small: true, c: P.mv[i] > 0 ? 'c2' : 'c1', dy: 4 }); });
    const deg = (x, y) => (((Math.atan2(y, x) - ROT1) / DEG) % 360 + 360) % 360, h = (i, lab, fn) => f.handle(...at(c[i]), { c: 'hl', r: 7, label: lab, onDrag: (x, y) => { st.anim?.stop(); fn(Math.round(deg(x, y))); } }), a = v.a, b = v.b;
    h(1, T('crease 2', '折り目 2'), (d) => { const na = L.clamp(d, 30, 85), nb = L.clamp(a + b - na, 45, 85); ctx.set('a', na, true); ctx.set('b', nb); });
    h(2, T('crease 3', '折り目 3'), (d) => ctx.set('b', L.clamp(d - a, 45, 85)));
    h(n - 1, T('last crease', '最後の折り目'), (d) => { let o = d - (n === 4 ? 180 + b : 258 + b); if (Math.abs(o) <= 2) o = 0; ctx.set('off', L.clamp(o, -25, 25)); });
    // a walk round the rim: folded flat, each sector turns the walker back
    const g2 = st.g[1]; g2.replaceChildren(); let y = 0; const pts = [[0, 0]]; al.forEach((x, i) => { y += (i % 2 ? -1 : 1) * x / DEG; pts.push([c[i + 1] / DEG, y]); }); const ys = pts.map((q) => q[1]), lo = Math.min(...ys, 0), hi = Math.max(...ys, 0), sp = hi - lo;
    const z = L.fig(g2, { x: [0, 372], y: [lo - 0.14 * sp, hi + 0.3 * sp], aspect: 0.5, maxH: 230, xlabel: T('angle walked round the rim (°)', '縁に沿って歩いた角（°）'), ylabel: T('place on the folded rim (°)', '折った縁の上の位置（°）'), ticksX: [0, 90, 180, 270, 360].map((x) => [x, String(x)]) });
    z.hline(0, { c: 'ink', w: 1, op: 0.6 }); al.forEach((x, i) => z.line([pts[i], pts[i + 1]], { c: i % 2 ? 'c3' : 'hl', w: 3.4 })); pts.slice(1, -1).forEach((q, i) => z.dot(...q, { c: P.mv[i + 1] > 0 ? 'c2' : 'c1', r: 4.5 }));
    if (Math.abs(y) > 0.01) { z.line([[360, 0], [360, y]], { c: 'c2', w: 4 }); z.text(352, y / 2, T(`miss ${fmt(Math.abs(y), 0)}°`, `${fmt(Math.abs(y), 0)}° ずれる`), { c: 'c2', small: true, anchor: 'end', dy: 4 }); } z.dot(360, y, { c: Math.abs(y) > 0.01 ? 'c2' : 'ink', r: 6, hollow: Math.abs(y) < 0.01 });
  }
  function vertexReadout(ctx, v, plan, P) {
    const { al } = plan, o = al.filter((_, i) => i % 2 === 0).map((x) => fmt(x / DEG, 0)), e = al.filter((_, i) => i % 2).map((x) => fmt(x / DEG, 0)), sum = (q) => q.reduce((s, x) => s + Number(x), 0), m = P.mv.filter((x) => x > 0).length, ok = Math.abs(kawasaki(al)) < 1e-6, tight = P.r.reduce((s, x) => Math.min(s, Math.abs(x)), 9) / DEG;
    ctx.readout([{ k: T('odd sectors', '奇数番目の角の和'), v: tx`\(${o.join('+')}=${sum(o)}^\circ\)`, tone: ok ? 'good' : 'warn' }, { k: T('even sectors', '偶数番目の角の和'), v: tx`\(${e.join('+')}=${sum(e)}^\circ\)`, tone: ok ? 'good' : 'warn' }, { k: tx`\(M-V\)`, v: tx`\(${m}-${al.length - m}=${2 * m - al.length}\)` }, { k: T('ways to choose mountains and valleys', '山と谷の選び方'), v: String(plan.count), tone: 'key' }],
      ok ? T(`Both sums are 180°, so the corner folds flat. The creases stand at ${P.r.map((x) => fmt(Math.abs(x) / DEG, 0) + '°').join(', ')}.`, `どちらの和も 180° なので、頂点は平らに折れます。いまの折り角は ${P.r.map((x) => fmt(Math.abs(x) / DEG, 0) + '°').join('、')} です。`)
        : T(`The sums differ, so the last sector cannot come home. Pushed as far as it goes, the tightest creases close but others stay open; the least folded crease now stands at ${fmt(tight, 0)}°.`, `和が違うので、最後の角が元の位置に戻れません。限界まで折ると、閉じる折り目がある一方で、開いたままの折り目が残ります。いま最も浅い折り角は ${fmt(tight, 0)}° です。`));
  }
  const DISC = 1.35;
  D['or-flat-vertex'] = {
    three: true,
    render(ctx, v) {
      const st = frame(ctx, T('A disc of paper, colored on one side, folding along creases that meet at its center. The sectors stay perfectly flat. The last degrees are left open so that the layers can be told apart.', '片面に色のついた紙の円板が、中心で出会う折り目に沿って折れていきます。各扇形は完全に平らなままです。層が見分けられるよう、最後の数度は開いたままにしています。'),
        [T('The crease pattern. Drag the gold points. The last crease is the one that can break the angle condition; it snaps back when it is close.', '展開図。金色の点をドラッグできます。最後の折り目を動かすと角の条件が破れ、近づけると元の位置に吸い付きます。'), T('A walk round the rim of the disc once it is folded flat: forward on gold sectors, back on teal ones. The paper closes only if the walker ends where the walk began.', '平らに折った円板の縁をひと回り歩いた様子。金色の扇形では前へ、青緑では後ろへ進みます。出発点に戻るときだけ、紙は閉じます。')]);
      st.anim?.stop(); st.bar.replaceChildren(); st.v = v; const n = v.n ? 6 : 4, plan = { ...plans(n, v.a, v.b, v.off) }; plan.sel = Math.min(plan.list.length - 1, Math.round(v.pick) % Math.max(1, plan.list.length)); st.plan = plan;
      const show = (f) => { const P = vertexPose(plan, f / 100); st.P = P; if (st.flat) st.flatDraw(); else st.paint?.(P, plan); return P; };
      const P = show(v.fold); vertexSide(ctx, st, v, P, plan); vertexReadout(ctx, v, plan, P);
      st.anim = L.animator(st.bar, (dt, t) => { if (dt <= 0) return true; const e = Math.min(1, t / 4), q = 100 * e * e * (3 - 2 * e); ctx.set('fold', q, true); vertexReadout(ctx, v, plan, show(q)); return e < 1; }, { autoplay: false, once: true, duration: v.fold > 99 ? 0 : 4, initialT: v.fold > 99 ? 0 : 4 * (0.5 - Math.sin(Math.asin(1 - 2 * v.fold / 100) / 3)), playLabel: T('Fold it', '折る') });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c2', dash: true, label: T('mountain fold', '山折り') }, { c: 'c1', dash: true, label: T('valley fold', '谷折り') }, { kind: 'fill', c: 'hl', label: T('odd sectors', '奇数番目の扇形') }, { kind: 'fill', c: 'c3', label: T('even sectors', '偶数番目の扇形') }]);
      st.flatDraw = () => { st.v3.replaceChildren(); const f = L.fig(st.v3, { x: [-1.5, 1.5], y: [-1.25, 1.35], equal: true, axes: false, maxH: 430 }); orbit(f, ctx); const cam = camera(st, -1.2, 0.75), Q = st.P, al = plan.al; paint(f, cam, al.map((a, i) => [[[0, 0, 0], ...L.seq(17, (k) => { const t = a * k / 16, w = cross(Q.N[i], Q.U[i]); return add(mul(Q.U[i], Math.cos(t)), w, Math.sin(t)); })], Q.N[i], 'c2', 'plate'])); };
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone(ctx) ? 0.98 : 0.84, maxH: 520, camera: [1.0, -4.55, 3.5], target: [0, 0, 0.46], fov: 32,
        init(S) {
          st.flat = false; S.backdrop(); S._floorZ = 0; fill(S, [0.5, -4, 3], 0.8); const TH = S.THREE, tex = washi(S);
          const K = 40, make = (c, side) => { const m = new TH.Mesh(new TH.BufferGeometry(), S.mat(c, { rough: 0.85, coat: 0, side, map: tex })); m.material.color = new TH.Color(c); m.castShadow = side === TH.FrontSide; m.receiveShadow = true; m.frustumCulled = false; S.add(m); return m; };
          st.face = make('#d9452f', TH.FrontSide); st.back = make('#f6f1e6', TH.BackSide); st.back.castShadow = true;
          st.cr = S.lines([], { c: 'ink', opacity: 1, w: 2.2, colours: [] }); st.rim = S.lines([], { c: 'ink', opacity: 1, w: 1.2 }); st.cr.material.polygonOffsetFactor = -0.5; st.cr.material.polygonOffsetUnits = -1; st.rim.material.color.set(S.dark ? '#5a2a20' : '#7d2a1c');
          const cm = S.colour('c2').clone().lerp(new TH.Color(1, 1, 1), 0.35), cv = S.colour('c1').clone();
          st.paint = (Q, pl) => {
            const pos = [], nor = [], uv = [], idx = [], al = pl.al, c = dirs(al), low = Math.min(0, ...Q.U.map((u) => u[2] * DISC), ...al.flatMap((a, i) => L.seq(9, (k) => add(mul(Q.U[i], Math.cos(a * k / 8)), cross(Q.N[i], Q.U[i]), Math.sin(a * k / 8))[2] * DISC))), pts = al.flatMap((a, i) => L.seq(9, (k) => mul(add(mul(Q.U[i], Math.cos(a * k / 8)), cross(Q.N[i], Q.U[i]), Math.sin(a * k / 8)), DISC))).concat([[0, 0, 0]]), mid = (k) => (Math.min(...pts.map((p) => p[k])) + Math.max(...pts.map((p) => p[k]))) / 2, lift = [-mid(0), -mid(1), -low + 0.012], rim = [];
            al.forEach((a, i) => { const e = cross(Q.N[i], Q.U[i]), b = pos.length / 3, put = (p, q) => { pos.push(...add(p, lift)); nor.push(...Q.N[i]); uv.push(0.5 + q[0] * 0.36, 0.5 + q[1] * 0.36); }; put([0, 0, 0], [0, 0]); let pr = null; for (let k = 0; k <= K; k++) { const t = a * k / K, p = mul(add(mul(Q.U[i], Math.cos(t)), e, Math.sin(t)), DISC); put(p, [DISC * Math.cos(c[i] + t), DISC * Math.sin(c[i] + t)]); if (k) { idx.push(b, b + k, b + k + 1); rim.push([add(pr, lift), add(p, lift)]); } pr = p; } });
            const geo = new TH.BufferGeometry(); geo.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new TH.Float32BufferAttribute(nor, 3)); geo.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); st.face.geometry.dispose(); st.face.geometry = geo; st.back.geometry = geo;
            st.cr.update(al.map((_, i) => [add([0, 0, 0], lift), add(mul(Q.U[i], DISC), lift)]), al.map((_, i) => (Q.mv[i] > 0 ? cm : cv))); st.rim.update(rim); S.invalidate();
          };
        },
        update() { st.paint(st.P, st.plan); },
        fallback() { st.flat = true; L.setText(st.cap, T('A disc of paper, orange on one side, folding along creases that meet at its center. Drag to look round it.', '片面が橙色の紙の円板が、中心で出会う折り目に沿って折れていきます。ドラッグで見る向きを変えられます。')); st.flatDraw(); },
      });
    },
  };

  /* ---------- 2. the Miura fold ---------- */
  const NX = 12, NY = 8, SIDE = 0.4;
  const sheetPts = (g, th) => { const m = miura(SIDE, SIDE, g, th), P = []; for (let i = 0; i <= NX; i++) for (let j = 0; j <= NY; j++) P.push(miuraPt(m, i, j)); const cx = NX * m.S / 2, cy = (NY * m.L + m.V) / 2; return { m, P: P.map((p) => [p[0] - cx, p[1] - cy, p[2] + 0.012]), at: (i, j) => i * (NY + 1) + j, w: NX * m.S, l: NY * m.L + m.V }; };
  function miuraSide(ctx, st, v) {
    const g = v.g * DEG, th = v.th * DEG, F = sheetPts(g, 0), Q = sheetPts(g, th), a = st.g[0]; a.replaceChildren(); const X = F.w / 2 + 0.35, Y = F.l / 2 + 0.35, f = L.fig(a, { x: [-X, X], y: [-Y, Y], equal: true, axes: false, maxH: 230 });
    const out = (R) => { const o = []; for (let i = 0; i <= NX; i++) o.push(R.P[R.at(i, 0)]); for (let j = 1; j <= NY; j++) o.push(R.P[R.at(NX, j)]); for (let i = NX - 1; i >= 0; i--) o.push(R.P[R.at(i, NY)]); for (let j = NY - 1; j > 0; j--) o.push(R.P[R.at(0, j)]); return o.map((p) => [p[0], p[1]]); };
    f.poly(out(F), { c: 'muted', w: 1.4, dash: '4 4', fo: 0.05 }); f.poly(out(Q), { c: 'hl', w: 2.4, fo: 0.3 });
    const zig = (R, o) => { for (let j = 1; j < NY; j++) f.line(L.seq(NX + 1, (i) => R.P[R.at(i, j)].slice(0, 2)), o); }; zig(Q, { c: 'c2', w: 1, op: 0.6 });
    const b = st.g[1]; b.replaceChildren(); const pk = packed(g, th), h = L.fig(b, { x: [0, 1.06], y: [0, 1.26], aspect: 0.62, maxH: 270, xlabel: T('width / flat width', '幅 / 広げた幅'), ylabel: T('length / flat length', '長さ / 広げた長さ') });
    h.line([[0, 1], [1, 1]], { c: 'muted', w: 1.4, dash: '5 4' }); h.text(0.03, 1, T('ordinary pleats: only the width shrinks', 'ふつうの蛇腹：幅だけが縮む'), { small: true, c: 'muted', anchor: 'start', dy: 16 });
    for (const d of [50, 65, 80]) if (Math.abs(d - v.g) > 3) { h.line(L.sample(0, 89.9, 90, (t) => { const q = packed(d * DEG, t * DEG); return [q.w, q.l]; }), { c: 'c1', w: 1.2, op: 0.4 }); h.text(0, packed(d * DEG, PI / 2 - 1e-6).l, `${d}°`, { small: true, c: 'c1', anchor: 'start', dx: 5, dy: -5 }); }
    h.line(L.sample(0, 89.9, 120, (t) => { const q = packed(g, t * DEG); return [q.w, q.l]; }), { c: 'hl', w: 3.2 }); h.dot(1, 1, { c: 'ink', r: 4, hollow: true });
    h.handle(pk.w, pk.l, { c: 'hl', label: T('fold', '折り具合'), onDrag: (x, y) => { st.anim?.stop(); let bt = 0, bd = 9; for (let t = 0; t <= 86; t++) { const q = packed(g, t * DEG), d = Math.hypot(q.w - x, q.l - y); if (d < bd) { bd = d; bt = t; } } ctx.set('th', bt); } });
  }
  function miuraReadout(ctx, v) {
    const g = v.g * DEG, th = v.th * DEG, k = packed(g, th), m = miura(1, 1, g, th);
    ctx.readout([{ k: T('footprint', '占める面積'), v: tx`\(\cos\theta=${fmt(100 * k.area, 1)}\%\)`, tone: 'key' }, { k: T('width', '幅'), v: `${fmt(100 * k.w, 1)}%` }, { k: T('length', '長さ'), v: `${fmt(100 * k.l, 1)}%` }, { k: T("Poisson's ratio in the plane", '面内のポアソン比'), v: fmt(m.nu, 2), tone: 'good' }],
      v.th < 1 ? T('Fully open: a flat sheet, ready to move in one way only.', '完全に開いた状態：平らなシートで、動き方は 1 通りだけです。') : T('Width and length shrink together, so one pull on a corner opens or shuts the whole sheet, and no panel bends on the way.', '幅と長さが同時に縮むので、角を 1 回引くだけで全体が開閉します。途中で板が曲がることはありません。'));
  }
  D['or-miura'] = {
    three: true,
    render(ctx, v) {
      const st = frame(ctx, T(tx`One sheet, twelve panels by eight, folding as rigid panels. Drag the gold corner. Every panel tilts by the same angle \(\theta\); no other motion is possible.`, tx`12 枚×8 枚の平行四辺形からなる 1 枚のシート。どの板もかたいまま折れます。金色の角をドラッグしてください。すべての板が同じ角 \(\theta\) だけ傾き、ほかの動き方はありません。`),
        [T('Seen from above: the outline now, inside the outline of the flat sheet. Orange lines are the zigzag creases.', '真上から見た図。いまの輪郭と、広げたときの輪郭（破線）。橙の線はジグザグの折り目です。'), T(tx`Width against length, each as a fraction of its flat value. Curves for other panel angles are faint. Drag the gold point along its curve.`, tx`幅と長さを、広げたときとの比で表した図。薄い線は板の角がほかの値のとき。金色の点を曲線に沿ってドラッグできます。`)]);
      st.anim?.stop(); st.bar.replaceChildren(); st.v = v; const draw = (w) => { st.v = w; miuraSide(ctx, st, w); miuraReadout(ctx, w); if (st.flat) st.flatDraw(); else st.paint?.(w); };
      st.flatDraw = () => { st.v3.replaceChildren(); const w = st.v, Q = sheetPts(w.g * DEG, w.th * DEG), f = L.fig(st.v3, { x: [-2.6, 2.6], y: [-1.7, 1.7], equal: true, axes: false, maxH: 420 }); orbit(f, ctx); const cam = camera(st, -1.1, 0.8), out = []; for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) { const p = [Q.at(i, j), Q.at(i + 1, j), Q.at(i + 1, j + 1), Q.at(i, j + 1)].map((k) => Q.P[k]); out.push([p, unit(cross(add(p[1], p[0], -1), add(p[3], p[0], -1))), v.skin ? 'c1' : 'c3', 'plate']); } paint(f, cam, out); };
      draw(v); const t0 = v.th, up = v.th < 45;
      st.anim = L.animator(st.bar, (dt, t) => { if (dt <= 0) return true; const e = Math.min(1, t / 3.5), q = t0 + ((up ? 80 : 0) - t0) * e * e * (3 - 2 * e); ctx.set('th', q, true); draw({ ...v, th: q }); return e < 1; }, { autoplay: false, once: true, duration: 99, initialT: 0, playLabel: up ? T('Fold it up', 'たたむ') : T('Pull it open', '引いて広げる') });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'muted', dash: true, label: T('flat sheet', '広げたシート') }, { c: 'hl', label: T('now', 'いま') }, { c: 'c1', label: T('other panel angles', 'ほかの板の角') }]);
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone(ctx) ? 0.94 : 0.78, maxH: 520, camera: [1.6, -6.3, 5.2], target: [0, -0.12, 0], fov: 33,
        init(S) {
          st.flat = false; S.backdrop(); S._floorZ = 0; fill(S, [-2, -4, 3], 0.7); const TH = S.THREE;
          // a printed map of an imaginary coast: sea, shelf, contour lines, woods, a river and a road
          const nz = S.noise.fbm3, H = (x, y) => nz(x * 3.1 + 4, y * 3.1, 1.3, 6) - 0.10 + 0.32 * (x - 0.42) + 0.1 * Math.sin(y * 5), mix = (a, b, t) => a.map((q, i) => q + (b[i] - q) * t);
          const map = S.canvasTexture(1536, 1024, (u, w) => {
            const x = u, y = w * 0.67, h = H(x, y), s = h - 0.46; let c;
            if (s < 0) c = s > -0.035 ? [190, 224, 232] : s > -0.09 ? [160, 207, 224] : [134, 190, 214]; else { const t = Math.min(1, s / 0.34); c = t < 0.35 ? mix([222, 232, 200], [205, 219, 168], t / 0.35) : t < 0.7 ? mix([205, 219, 168], [233, 214, 160], (t - 0.35) / 0.35) : mix([233, 214, 160], [214, 176, 128], (t - 0.7) / 0.3); if (nz(x * 9, y * 9, 7, 4) > 0.56 && t < 0.6) c = mix(c, [150, 186, 128], 0.6); const q = (s * 34) % 1, d = Math.min(q, 1 - q); if (d < 0.07) c = mix(c, [150, 108, 70], Math.floor(s * 34 + 0.5) % 5 === 0 ? 0.75 : 0.38); }
            if (Math.abs(s) < 0.0032) c = [60, 100, 130]; const r = Math.abs(y - 0.31 - 0.05 * Math.sin(x * 11) - 0.02 * Math.sin(x * 29)); if (s > 0 && r < 0.0034) c = [92, 160, 204]; const ro = Math.abs(y - 0.44 + 0.2 * (x - 0.7) - 0.03 * Math.sin(x * 14 + 1)); if (s > 0 && ro < 0.0036) c = ro < 0.0019 ? [232, 96, 60] : [120, 50, 36];
            const gx = (x * 12) % 1, gy = (y * 12) % 1; if (gx < 0.012 || gy < 0.012) c = mix(c, [90, 110, 140], 0.28); return u < 0.012 || u > 0.988 || w < 0.018 || w > 0.982 ? [250, 247, 238] : c;
          });
          // a panel of solar cells: dark blue cells, silver bus lines, a pale frame
          const cells = S.canvasTexture(256, 256, (u, w) => { const e = Math.min(u, 1 - u, w, 1 - w); if (e < 0.035) return [206, 200, 184]; const x = ((u - 0.035) / 0.93 * 3) % 1, y = ((w - 0.035) / 0.93 * 3) % 1, g = Math.min(x, 1 - x, y, 1 - y); if (g < 0.03) return [186, 190, 196]; if (Math.abs(x - 0.33) < 0.02 || Math.abs(x - 0.67) < 0.02) return [170, 178, 190]; const f = (y * 16) % 1 < 0.14 ? 16 : 0; return [22 + f, 38 + f, 92 + 1.4 * f + 14 * S.noise.noise3(u * 9, w * 9, 3)]; });
          st.mats = [S.mat('#ffffff', { map, rough: 0.78, coat: 0.06, side: TH.FrontSide }), S.mat('#ffffff', { map: cells, rough: 0.28, coat: 0.8, side: TH.FrontSide }), S.mat('#f4f0e6', { rough: 0.85, coat: 0, side: TH.BackSide }), S.mat('#c9a34a', { metal: 0.6, rough: 0.42, side: TH.BackSide })];
          st.sheet = new TH.Mesh(new TH.BufferGeometry(), st.mats[0]); st.under = new TH.Mesh(st.sheet.geometry, st.mats[2]); for (const m of [st.sheet, st.under]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; S.add(m); }
          st.edge = S.lines([], { c: 'ink', opacity: 1, w: 1 }); st.box = S.lines([], { c: 'muted', opacity: 1, w: 1.6 }); st.box.material.color.copy(S.colour('muted').clone().lerp(S.colour('plate'), 0.3));
          st.paint = (w) => {
            const g = w.g * DEG, Q = sheetPts(g, w.th * DEG), F = sheetPts(g, 0), pos = [], nor = [], uv = [], ed = [];
            for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) { const id = [Q.at(i, j), Q.at(i + 1, j), Q.at(i + 1, j + 1), Q.at(i, j + 1)], p = id.map((k) => Q.P[k]), n = unit(cross(add(p[1], p[0], -1), add(p[3], p[0], -1))), t = w.skin ? [[0, 0], [1, 0], [1, 1], [0, 1]] : id.map((k) => [0.5 + F.P[k][0] / F.w, 0.5 + F.P[k][1] / F.l]); for (const k of [0, 1, 2, 0, 2, 3]) { pos.push(...p[k]); nor.push(...n); uv.push(...t[k]); } }
            const geo = new TH.BufferGeometry(); geo.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new TH.Float32BufferAttribute(nor, 3)); geo.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); st.sheet.geometry.dispose(); st.sheet.geometry = st.under.geometry = geo; st.sheet.material = st.mats[w.skin]; st.under.material = st.mats[2 + w.skin];
            for (let i = 0; i <= NX; i++) for (const j of [0, NY]) if (i < NX) ed.push([Q.P[Q.at(i, j)], Q.P[Q.at(i + 1, j)]]); for (let j = 0; j < NY; j++) for (const i of [0, NX]) ed.push([Q.P[Q.at(i, j)], Q.P[Q.at(i, j + 1)]]); st.edge.update(ed);
            const X = F.w / 2, Y = F.l / 2, c = [[-X, -Y], [X, -Y], [X, Y], [-X, Y]].map((q) => [...q, 0.004]); st.box.update(c.map((q, i) => [q, c[(i + 1) % 4]])); st.knob.at(Q.P[Q.at(NX, 0)]); S.invalidate();
          };
          st.knob = S.handle([0, 0, 0], { r: 0.07, facing: true, onDrag: (q) => { const w = st.v, tr = L.seq(87, (t) => { const Q = sheetPts(w.g * DEG, t * DEG); return Q.P[Q.at(NX, 0)]; }); st.anim?.stop(); ctx.set('th', nearest(S, tr, q)); const Q = sheetPts(st.v.g * DEG, st.v.th * DEG); return Q.P[Q.at(NX, 0)]; } });
        },
        update() { st.paint(st.v); },
        fallback() { st.flat = true; L.setText(st.cap, T(tx`One sheet, twelve panels by eight, folding as rigid panels that all tilt by the same angle \(\theta\). Drag to look round it.`, tx`12 枚×8 枚のかたい平行四辺形からなる 1 枚のシート。すべての板が同じ角 \(\theta\) だけ傾きます。ドラッグで見る向きを変えられます。`)); st.flatDraw(); },
      });
    },
  };

  /* ---------- 3. four stiff plates round a point ---------- */
  const PR = 1.3, HOLE = 0.2, GAP = 0.05, THK = 0.024;
  // plate 4 is held; everything else follows from its frame
  function rigidPose(v) {
    const a = v.a * DEG, b = v.b * DEG, al = [a, b, PI - a, PI - b], r = rigid(a, b, v.mode, v.drive * DEG), w = walk(al, r), c = dirs(al), k = 3, ex = w.U[k], ez = w.N[k], ey = cross(ez, ex), ca = Math.cos(c[k] + ROT3), sa = Math.sin(c[k] + ROT3), mv = (p) => { const x = dot(p, ex), y = dot(p, ey), z = dot(p, ez); return [x * ca - y * sa, x * sa + y * ca, z]; };
    return { al, r, c, U: w.U.map(mv), N: w.N.map(mv) };
  }
  Object.assign(M0, { rigidPose, PR, HOLE, GAP, THK });
  function rigidSide(ctx, st, v, P) {
    const g = st.g[0], a = v.a * DEG, b = v.b * DEG; g.replaceChildren(); const f = L.fig(g, { x: [-150, 150], y: [-150, 182], equal: true, maxH: 340, xlabel: T('fold at crease 1 (°)', '折り目 1 の折り角（°）'), ylabel: T('fold at crease 2 (°)', '折り目 2 の折り角（°）'), ticksX: [-120, -60, 0, 60, 120].map((x) => [x, String(x)]), ticksY: [-120, -60, 0, 60, 120].map((x) => [x, String(x)]) });
    const curve = (m) => L.seq(121, (i) => { const r = rigid(a, b, m, (-150 + 2.5 * i) * DEG); return [r[0] / DEG, r[1] / DEG]; }); f.hline(0, { c: 'grid', w: 1 }); f.vline(0, { c: 'grid', w: 1 });
    for (const m of [0, 1]) { f.line(curve(m), { c: m === v.mode ? 'hl' : 'muted', w: m === v.mode ? 3.4 : 1.8, op: m === v.mode ? 1 : 0.6 }); }
    f.dot(0, 0, { c: 'ink', r: 4, hollow: true, layer: 'main' }); f.text(0, 0, T('flat', '平ら'), { small: true, anchor: 'start', dx: 9, dy: 18, layer: 'main' });
    f.handle(P.r[0] / DEG, P.r[1] / DEG, { c: 'hl', label: T('state of the vertex', '頂点の状態'), onDrag: (x, y) => { st.anim?.stop(); let bm = v.mode, bd = 1e9, bi = 0; for (const m of Math.abs(v.drive) < 12 ? [0, 1] : [v.mode]) curve(m).forEach((q, i) => { const d = Math.hypot(q[0] - x, q[1] - y); if (d < bd - 1e-6) { bd = d; bi = i; bm = m; } }); ctx.set('mode', bm, true); ctx.set('drive', -150 + 2.5 * bi); } });
    // the four creases from above
    const g2 = st.g[1]; g2.replaceChildren(); const h = L.fig(g2, { x: [-2, 2], y: [-1.25, 1.25], equal: true, axes: false, maxH: 210 }), at = (t, r = 1) => [r * Math.cos(t + ROT3), r * Math.sin(t + ROT3)]; h.circle(0, 0, 1, { c: 'muted', w: 1.2 }); const nm = [tx`\(\alpha\)`, tx`\(\beta\)`, tx`\(\pi-\alpha\)`, tx`\(\pi-\beta\)`];
    P.al.forEach((x, i) => { const up = P.r[i] > 1e-4, dn = P.r[i] < -1e-4; h.line([at(P.c[i], 0.1), at(P.c[i])], { c: up ? 'c2' : dn ? 'c1' : 'muted', w: 1.5 + 4 * Math.abs(P.r[i]) / (150 * DEG), dash: up ? '10 3 2 3' : dn ? '6 4' : false }); h.text(...at(P.c[i] + x / 2, 0.56), nm[i], { small: true, dy: 4 }); const e = at(P.c[i], 1.1); h.text(...e, `${i + 1}: ${fmt(Math.abs(P.r[i]) / DEG, 0)}°`, { small: true, c: up ? 'c2' : dn ? 'c1' : 'muted', anchor: Math.abs(e[0]) < 0.3 ? 'middle' : e[0] > 0 ? 'start' : 'end', dy: e[1] > 0.6 ? 0 : e[1] < -0.6 ? 10 : 4 }); });
  }
  function rigidReadout(ctx, v, P) {
    const k = ratio(v.a * DEG, v.b * DEG, v.mode), s = Math.abs(v.mode ? P.r[1] : P.r[0]) / DEG, f = Math.abs(v.drive);
    ctx.readout([{ k: T('fast pair', '速い組'), v: `${fmt(f, 0)}°` }, { k: T('slow pair', '遅い組'), v: `${fmt(s, 1)}°` }, { k: T(tx`ratio \(k\) of \(\tan(\rho/2)\)`, tx`\(\tan(\rho/2)\) の比 \(k\)`), v: fmt(Math.abs(k), 3), tone: 'key' }, { k: T('degrees of freedom', '自由度'), v: '1', tone: 'good' }],
      Math.abs(v.drive) < 1 ? T('Flat is the one place where the vertex can choose: two different motions start here.', '平らな状態は、頂点が動き方を選べるただ 1 つの場所です。2 つの異なる動きがここから始まります。') : v.mode === 0 && Math.abs(v.a - v.b) < 0.5 ? T('With equal sectors this motion is a plain fold along one straight line: creases 1 and 3 stay flat.', '2 つの角が等しいと、この動きは 1 本の直線に沿ったただの二つ折りで、折り目 1 と 3 は平らなままです。') : T(`Creases ${v.mode ? '1 and 3' : '2 and 4'} turn together in the same sense, creases ${v.mode ? '2 and 4' : '1 and 3'} by equal amounts in opposite senses. Set one crease and the other three have no choice.`, `折り目 ${v.mode ? '1 と 3' : '2 と 4'} は同じ向きに等しく、折り目 ${v.mode ? '2 と 4' : '1 と 3'} は逆向きに等しく折れます。1 本を決めると、残りの 3 本は選べません。`));
  }
  D['or-rigid-vertex'] = {
    three: true,
    render(ctx, v) {
      const st = frame(ctx, T('Four aluminum plates joined by hinges whose axes meet at one point. One plate is clamped; drag the gold knob on the opposite one. The hole is there because thick plates cannot meet at a point.', '軸が 1 点で交わるちょうつがいでつないだ 4 枚のアルミ板。1 枚は固定してあります。向かいの板の金色のつまみをドラッグしてください。厚みのある板は 1 点に集まれないので、中央に穴を開けています。'),
        [T('Every position the plates can reach, as folds at creases 1 and 2. It is two curves, not a region: one degree of freedom. Drag the point through flat to change branch.', '板がとりうるすべての位置を、折り目 1 と 2 の折り角で表した図。領域ではなく 2 本の曲線なので、自由度は 1 です。平らな点を通ってドラッグすると、別の枝に移れます。'), T('The hinges seen from above: orange mountain, blue valley, thicker when folded further.', '真上から見たちょうつがい。橙は山折り、青は谷折りで、深く折れるほど太くなります。')]);
      st.anim?.stop(); st.bar.replaceChildren(); const draw = (w) => { st.v = w; const P = st.P = rigidPose(w); rigidSide(ctx, st, w, P); rigidReadout(ctx, w, P); if (st.flat) st.flatDraw(); else st.paint?.(P); };
      st.flatDraw = () => { st.v3.replaceChildren(); const f = L.fig(st.v3, { x: [-1.5, 1.5], y: [-1.35, 1.35], equal: true, axes: false, maxH: 430 }); orbit(f, ctx); const Q = st.P, cam = camera(st, -1.2, 0.7); paint(f, cam, Q.al.map((x, i) => [L.seq(17, (k) => { const t = x * k / 16; return mul(add(mul(Q.U[i], Math.cos(t)), cross(Q.N[i], Q.U[i]), Math.sin(t)), PR); }).concat([[0, 0, 0]]), Q.N[i], i === 3 ? 'muted' : 'c1', i === 3 ? 'muted' : 'c3'])); };
      draw(v); const t0 = Math.asin(v.drive / 140 > 1 ? 1 : Math.max(-1, v.drive / 140));
      st.anim = L.animator(st.bar, (dt, t) => { if (dt <= 0) return true; const q = 140 * Math.sin(t0 + 0.8 * t); ctx.set('drive', q, true); draw({ ...v, drive: q }); return true; }, { autoplay: false, initialT: 0, playLabel: T('Work the hinges', '動かす') });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'hl', label: T('this motion', 'この動き') }, { c: 'muted', label: T('the other motion', 'もう 1 つの動き') }, { c: 'c2', dash: true, label: T('mountain', '山折り') }, { c: 'c1', dash: true, label: T('valley', '谷折り') }]);
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone(ctx) ? 1 : 0.88, maxH: 540, camera: [1.5, -4.9, 3.0], target: [-0.1, 0.1, -0.22], fov: 35,
        init(S) {
          st.flat = false; S.backdrop(); S._floorZ = -1.5; fill(S, [-1, -4, 3], 0.9); const TH = S.THREE;
          const brush = S.canvasTexture(512, 512, (x, y) => { const t = 150 + 30 * S.noise.noise3(x * 5, y * 210, 1) + 10 * S.noise.noise3(x * 30, y * 420, 6); return [t, t, t]; });
          const alu = S.mat('#ffffff', { map: brush, metal: 0.8, rough: 0.46, coat: 0 }), brass = S.mat('#cfa13a', { metal: 0.92, rough: 0.26 }), steel = S.mat('#aeb5bd', { metal: 0.95, rough: 0.24 }), dark = S.mat(S.dark ? '#6b717a' : '#3b3f46', { metal: 0.7, rough: 0.4 });
          const add3 = (m, p) => { m.castShadow = m.receiveShadow = true; p.add(m); return m; };
          st.plates = L.seq(4, () => { const g = new TH.Group(); g.matrixAutoUpdate = false; S.add(g); return g; });
          // plate i in its own frame: x along crease i, y into the sector, z the colored side
          st.build = (P) => {
            st.plates.forEach((g) => { g.traverse((m) => m.geometry?.dispose()); g.clear(); });
            P.al.forEach((al, i) => {
              const g = st.plates[i], ins = (R) => Math.asin(GAP / R), arc = (R, n) => L.seq(n + 1, (k) => { const t = ins(R) + (al - 2 * ins(R)) * k / n; return [R * Math.cos(t), R * Math.sin(t)]; }), sh = new TH.Shape([...arc(PR, 48), ...(ins(HOLE) * 2 < al ? arc(HOLE, 10).reverse() : [[GAP / Math.sin(al / 2) * Math.cos(al / 2), GAP / Math.sin(al / 2) * Math.sin(al / 2)]])].map((q) => new TH.Vector2(...q)));
              const e = new TH.ExtrudeGeometry(sh, { depth: THK - 0.008, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2, curveSegments: 1 }); e.translate(0, 0, -(THK - 0.008) / 2); add3(new TH.Mesh(e, alu), g);
              // knuckles: along each hinge the segments belong to the two plates in turn
              const n = 11, x0 = HOLE + 0.06, w = (PR - 0.07 - x0) / n, r = 0.021, leaf = 0.17;
              for (const [ang, par] of [[0, 1], [al, 0]]) {
                const h = new TH.Group(); h.rotation.z = ang; if (par === 0) h.scale.y = -1; g.add(h);
                for (let k = 0; k < n; k++) if (k % 2 === par) { const x = x0 + (k + 0.5) * w; const c = add3(new TH.Mesh(new TH.CylinderGeometry(r, r, w - 0.006, 20), brass), h); c.rotation.z = PI / 2; c.position.x = x; add3(new TH.Mesh(new TH.BoxGeometry(w - 0.006, GAP + 0.004, 0.012), brass), h).position.set(x, (GAP + 0.004) / 2 + 0.006, 0); }
                const lf = new TH.Shape([[x0, GAP + 0.012], [PR - 0.07, GAP + 0.012], [PR - 0.12, leaf], [x0 + 0.1, leaf]].filter(() => al > 0.75).map((q) => new TH.Vector2(...q)));
                if (al > 0.75) for (const z of [1]) { const m = new TH.ExtrudeGeometry(lf, { depth: 0.006, bevelEnabled: false }); add3(new TH.Mesh(m, brass), h).position.z = z * THK / 2; for (const x of [0.3, 0.62, 0.94]) { const s = add3(new TH.Mesh(new TH.SphereGeometry(0.017, 16, 8, 0, TAU, 0, PI / 2), steel), h); s.rotation.x = PI / 2; s.position.set(x0 + x * (PR - 0.07 - x0), 0.125, THK / 2 + 0.006); } }
              }
              if (i === 1) { const pin = add3(new TH.Mesh(new TH.CylinderGeometry(0.012, 0.012, 0.1, 16), steel), g); pin.rotation.x = PI / 2; pin.position.set(1.12 * Math.cos(al / 2), 1.12 * Math.sin(al / 2), 0.06); }
            });
            // the pins through the knuckles go with the first plate of each hinge
            P.al.forEach((al, i) => { const c = add3(new TH.Mesh(new TH.CylinderGeometry(0.009, 0.009, PR - 0.02 - HOLE, 12), steel), st.plates[i]); c.rotation.z = PI / 2; c.position.x = (PR + HOLE + 0.04) / 2; });
            // the clamp that holds plate 4, outside the circle that the others sweep
            st.stand?.removeFromParent(); const sd = st.stand = new TH.Group(), m = P.c[3] + P.al[3] / 2 + ROT3; sd.rotation.z = m; const cyl = (rr, h, mt, x, z) => { const c = add3(new TH.Mesh(new TH.CylinderGeometry(rr, rr, h, 48), mt), sd); c.rotation.x = PI / 2; c.position.set(x, 0, z); return c; }, box = (sx, sy, sz, mt, x, z) => { const b = add3(new TH.Mesh(new TH.BoxGeometry(sx, sy, sz), mt), sd); b.position.set(x, 0, z); };
            for (const s of [1, -1]) box(0.19, 0.2, 0.03, steel, PR + 0.045, s * (THK / 2 + 0.015)); box(0.07, 0.2, THK, steel, PR + 0.105, 0); cyl(0.02, 0.05, dark, PR + 0.105, 0.05); cyl(0.032, 1.42, steel, PR + 0.105, -0.74); cyl(0.34, 0.05, dark, PR + 0.105, -1.475); S.add(sd);
          };
          st.knob = S.handle([0, 0, 0], { r: 0.062, facing: true, onDrag: (q) => { const w = st.v, D2 = L.seq(121, (i) => -150 + 2.5 * i); st.anim?.stop(); ctx.set('drive', D2[nearest(S, D2.map((d) => knobAt(rigidPose({ ...w, drive: d }))), q)]); return knobAt(st.P); } });
          const knobAt = (P) => { const t = P.al[1] / 2, u = P.U[1], e = cross(P.N[1], u); return add(mul(add(mul(u, Math.cos(t)), e, Math.sin(t)), 1.12), P.N[1], 0.13); };
          st.paint = (P) => { const key = st.v.a + ',' + st.v.b; if (st.bk !== key) { st.bk = key; st.build(P); } st.plates.forEach((g, i) => { const x = P.U[i], z = P.N[i], y = cross(z, x); g.matrix.set(x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, 0, 0, 0, 1); g.matrixWorldNeedsUpdate = true; }); st.knob.at(knobAt(P)); S.invalidate(); };
        },
        update() { st.paint(st.P); },
        fallback() { st.flat = true; L.setText(st.cap, T('Four rigid plates hinged round a point. The gray one is held still. Drag to look round them.', '1 点のまわりにちょうつがいでつないだ 4 枚のかたい板。灰色の板は固定です。ドラッグで見る向きを変えられます。')); st.flatDraw(); },
      });
    },
  };
})();
