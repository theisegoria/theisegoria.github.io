'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI;

  /* ---------- model (pure, checked by checks/twisty-cube-group.cjs) ----------
   * 26 pieces, each with a home place h, a present place p (coordinates -1, 0, 1) and a turn Q (a 3 x 3 integer rotation).
   * Axes: R = +x, L = -x, B = +y, F = -y, U = +z, D = -z. A letter is a quarter turn clockwise seen from outside. */
  const FACE = { R: [0, 1], L: [0, -1], B: [1, 1], F: [1, -1], U: [2, 1], D: [2, -1], M: [0, 0], E: [2, 0], S: [1, 0] };
  const HOME = []; for (const z of [-1, 0, 1]) for (const y of [-1, 0, 1]) for (const x of [-1, 0, 1]) if (x || y || z) HOME.push([x, y, z]);
  const kind = (h) => Math.abs(h[0]) + Math.abs(h[1]) + Math.abs(h[2]);                  // 3 corner, 2 edge, 1 center
  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const mv = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]].map((x) => x + 0);
  const mm = (A, B) => { const o = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o.push(A[3 * i] * B[j] + A[3 * i + 1] * B[3 + j] + A[3 * i + 2] * B[6 + j] + 0); return o; };
  const quarter = (ax, q) => { let M = ID; const R = [[1, 0, 0, 0, 0, -1, 0, 1, 0], [0, 0, 1, 0, 1, 0, -1, 0, 0], [0, -1, 0, 1, 0, 0, 0, 0, 1]][ax]; for (let i = 0; i < ((q % 4) + 4) % 4; i++) M = mm(R, M); return M; };
  // a move is {f: letter, n: clockwise quarter turns 1..3}; M turns with L, E with D, S with F
  const spin = (m) => { const [ax, lay] = FACE[m.f], out = lay || (m.f === 'M' || m.f === 'E' || m.f === 'S' ? -1 : 1); return { ax, lay, q: -out * m.n }; };
  const parse = (s) => s.split(/\s+/).filter(Boolean).map((t) => ({ f: t[0], n: t[1] === '2' ? 2 : t[1] === "'" ? 3 : 1 }));
  const text = (w) => w.map((m) => m.f + ['', '', '2', "'"][m.n]).join(' ');
  const inverse = (w) => [...w].reverse().map((m) => ({ f: m.f, n: (4 - m.n) % 4 }));
  // add a move to a word, joining turns of the same layer
  const push = (w, m) => { const o = [...w], e = o[o.length - 1]; if (e && e.f === m.f) { const n = (e.n + m.n) % 4; o.pop(); if (n) o.push({ f: m.f, n }); } else o.push(m); return o; };
  const solved = () => HOME.map((h) => ({ p: h, Q: ID }));
  const apply = (S, m) => { const { ax, lay, q } = spin(m), R = quarter(ax, q); return S.map((c) => (c.p[ax] === lay ? { p: mv(R, c.p), Q: mm(R, c.Q) } : c)); };
  const run = (S, w) => w.reduce(apply, S);
  const then = (A, B) => { const at = new Map(HOME.map((h, i) => [h.join(), i])); return A.map((c) => { const b = B[at.get(c.p.join())]; return { p: b.p, Q: mm(b.Q, c.Q) }; }); };      // first A, then B
  const power = (S, k) => { let R = solved(), P = S; while (k > 0) { if (k & 1) R = then(R, P); P = then(P, P); k >>= 1; } return R; };
  const home = (c, i) => c.p.join() === HOME[i].join() && (kind(HOME[i]) === 1 || c.Q.join() === ID.join());
  const displaced = (S) => HOME.map((h, i) => i).filter((i) => kind(HOME[i]) > 1 || S[i].p.join() !== HOME[i].join() ? !home(S[i], i) : false);
  const name = (h) => (h[2] > 0 ? 'U' : h[2] < 0 ? 'D' : '') + (h[1] < 0 ? 'F' : h[1] > 0 ? 'B' : '') + (h[0] > 0 ? 'R' : h[0] < 0 ? 'L' : '');
  // cycles of corners and edges; back = how often a cycle must run before its pieces also face the right way
  const cycles = (S) => {
    const at = new Map(HOME.map((h, i) => [h.join(), i])), seen = new Set(), out = [];
    HOME.forEach((h, i) => {
      if (kind(h) < 2 || seen.has(i)) return; const ids = []; let j = i, R = ID;
      do { seen.add(j); ids.push(j); R = mm(S[j].Q, R); j = at.get(S[j].p.join()); } while (j !== i);
      let back = 1, W = R; while (W.join() !== ID.join()) { W = mm(R, W); back++; }
      if (ids.length > 1 || back > 1) out.push({ kind: kind(h), ids, len: ids.length, back, period: ids.length * back });
    });
    return out.sort((a, b) => b.kind - a.kind || b.period - a.period);
  };
  const gcd = (a, b) => (b ? gcd(b, a % b) : a), lcm = (a, b) => a / gcd(a, b) * b;
  const order = (S) => cycles(S).reduce((a, c) => lcm(a, c.period), 1);
  /* the three quantities no turn can change. Corner twist: follow the U or D color of the piece; 0 if it still faces up or
     down, else 1 or 2 clockwise thirds. Edge flip: follow the U/D color, or F/B color for edges without one. */
  const twist = (c, i) => { const h = HOME[i], d = mv(c.Q, [0, 0, h[2]]), a = d.findIndex((x) => x !== 0); if (a === 2) return 0; const s = c.p[0] * c.p[1] * c.p[2]; return (a === 0) === (s > 0) ? 2 : 1; };
  const ref = (h) => (h[2] ? 2 : 1);
  const flip = (c, i) => { const h = HOME[i], r = ref(h), v = [0, 0, 0]; v[r] = h[r]; const d = mv(c.Q, v); return d[ref(c.p)] ? 0 : 1; };
  const parity = (S, k) => { const at = new Map(HOME.map((h, i) => [h.join(), i])), seen = new Set(); let s = 0; HOME.forEach((h, i) => { if (kind(h) !== k || seen.has(i)) return; let j = i, n = 0; while (!seen.has(j)) { seen.add(j); j = at.get(S[j].p.join()); n++; } s += n - 1; }); return s % 2; };
  const invariants = (S) => { let t = 0, f = 0; S.forEach((c, i) => { if (kind(HOME[i]) === 3) t += twist(c, i); else if (kind(HOME[i]) === 2) f += flip(c, i); }); return { t: t % 3, f: f % 2, s: (parity(S, 3) + parity(S, 2)) % 2, tsum: t, fsum: f }; };
  const idAt = (S, p) => S.findIndex((c) => c.p.join() === p.join());
  const TH = PI / 180;
  const turnAbout = (n, a) => { const l = Math.hypot(...n), [x, y, z] = n.map((v) => v / l), c = Math.cos(a), s = Math.sin(a), k = 1 - c; return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k]; };
  const ease = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  /* taking pieces out by hand: s runs 0 (seated) to 1 (seated again). Returns, for each piece handled, its place and turn.
     UFR corner: out along the diagonal, a third of a turn per twist, back. UF edge: up, half a turn if flipped. UF and UR
     edges: up to two heights, past each other round the vertical axis, down into each other's place. */
  const tamper = (S, o, s) => {
    const out = new Map(), away = ease(s / 0.32) * (1 - ease((s - 0.68) / 0.32)), mid = ease((s - 0.34) / 0.32);
    if (o.tw) { const i = idAt(S, [1, -1, 1]), R = turnAbout([1, -1, 1], -o.tw * TAU / 3 * mid); out.set(i, { p: [1 + 1.5 * away, -1 - 1.5 * away, 1 + 0.5 * away], Q: mm(R, S[i].Q) }); }
    if (o.fl || o.sw) {
      const i = idAt(S, [0, -1, 1]), W = o.sw ? turnAbout([0, 0, 1], PI / 2 * mid) : ID, F = o.fl ? turnAbout([0, -1, 1], PI * mid) : ID;
      out.set(i, { p: mv(W, [0, -1, 1 + 1.45 * away]), Q: mm(W, mm(F, S[i].Q)) });
      if (o.sw) { const j = idAt(S, [1, 0, 1]), V = turnAbout([0, 0, 1], -PI / 2 * mid); out.set(j, { p: mv(V, [1, 0, 1 + 3.05 * away]), Q: mm(V, S[j].Q) }); }
    }
    return out;
  };
  const settle = (S, o) => { const m = tamper(S, o, 1), r = (v) => v.map((x) => Math.round(x) + 0); return S.map((c, i) => (m.has(i) ? { p: r(m.get(i).p), Q: r(m.get(i).Q) } : c)); };
  const TOTAL = 43252003274489856000n;
  const M0 = { FACE, HOME, ID, kind, mv, mm, parse, text, inverse, push, solved, apply, run, then, power, displaced, name, cycles, order, lcm, twist, flip, invariants, idAt, tamper, settle, TOTAL, spin, turnAbout };
  (window.LabModels = window.LabModels || {})['twisty-cube-group'] = M0;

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
    st.keys = L.h('div', '', st.frame); st.bar = L.h('div', '', st.frame); st.leg = L.h('div', '', st.frame);
    return st;
  }
  const phone = (ctx) => ctx.host.clientWidth < 520;
  // six inlay colors of our own: up, down, front, back, right, left
  const INLAY = { '0,0,1': '#f4f0e4', '0,0,-1': '#23262d', '0,-1,0': '#f0a818', '0,1,0': '#17a39c', '1,0,0': '#c2317c', '-1,0,0': '#3a46a8' };
  // the cube in wood: 26 rounded blocks round a core, enamel discs let into the outside, small steel magnets on every inner face
  function wooden(S) {
    const TH = S.THREE, half = 0.485, rad = 0.085, n = 7, pos = [], nor = [], uvs = [], idx = [];
    for (let a = 0; a < 3; a++) for (const s of [1, -1]) {
      const b = (a + 1) % 3, c = (a + 2) % 3, base = pos.length / 3;
      for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) {
        const g = (k) => { const e = Math.tan((k / n - 0.5) * 2 * 0.95) / Math.tan(0.95); return e * half; }, p = [0, 0, 0]; p[a] = s * half; p[b] = g(i); p[c] = g(j);
        const q = p.map((x) => Math.max(-half + rad, Math.min(half - rad, x))), d = p.map((x, k) => x - q[k]), l = Math.hypot(...d), u = d.map((x) => x / l);
        pos.push(...q.map((x, k) => x + rad * u[k])); nor.push(...u); uvs.push(0.5 + p[b] * 0.9, 0.5 + p[c] * 0.9);
      }
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = base + i * (n + 1) + j, w = v + n + 1; if (s > 0) idx.push(v, w, w + 1, v, w + 1, v + 1); else idx.push(v, w + 1, w, v, v + 1, w + 1); }
    }
    const geo = new TH.BufferGeometry(); geo.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new TH.Float32BufferAttribute(nor, 3)); geo.setAttribute('uv', new TH.Float32BufferAttribute(uvs, 2)); geo.setIndex(idx);
    const grain = S.canvasTexture(256, 256, (u, v) => { const w = S.noise.fbm3(u * 2, v * 7, 1.7, 4), r = 0.5 + 0.5 * Math.sin((v * 7 + 2.4 * w) * TAU), f = S.noise.noise3(u * 7, v * 130, 5), t = 0.62 * r + 0.38 * f; return [246 - 34 * t, 238 - 42 * t, 226 - 50 * t]; });
    const body = new TH.InstancedMesh(geo, S.mat('#ffffff', { map: grain, rough: 0.5, coat: 0.28, side: TH.FrontSide }), 27);
    const disc = (r, h, m, count) => { const e = 0.012, g = new TH.LatheGeometry([[0, h], [r - e, h], [r - e * 0.3, h - e * 0.3], [r, h - e], [r, 0]].map(([x, y]) => new TH.Vector2(x, y)), 40).rotateX(PI / 2); return new TH.InstancedMesh(g, m, count); };
    const inlays = disc(0.335, 0.05, S.mat('#ffffff', { rough: 0.2, coat: 0.9, coatRough: 0.08 }), 54), magnets = disc(0.1, 0.05, S.mat('#c9ced4', { metal: 0.95, rough: 0.22 }), 162);
    for (const m of [body, inlays, magnets]) { m.frustumCulled = false; m.receiveShadow = true; S.add(m); } body.castShadow = true;
    const D6 = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], out = [], inn = [], ALL = [...HOME, [0, 0, 0]];
    ALL.forEach((h, i) => D6.forEach((d) => { const face = h[0] * d[0] + h[1] * d[1] + h[2] * d[2] === 1; (face ? out : inn).push({ i, d }); }));
    const Z = new TH.Vector3(0, 0, 1), loc = (o, at) => { const q = new TH.Quaternion().setFromUnitVectors(Z, new TH.Vector3(...o.d)); return new TH.Matrix4().makeRotationFromQuaternion(q).setPosition(o.d[0] * at, o.d[1] * at, o.d[2] * at); };
    out.forEach((o, k) => { o.m = loc(o, 0.449); inlays.setColorAt(k, new TH.Color(INLAY[o.d.join()])); }); inn.forEach((o) => { o.m = loc(o, 0.4375); });
    // turn each block's grain a different way, so that no two neighbors match
    const base = ALL.map((h, i) => { const q = quarter(i % 3, (i * 7) % 4), r = mm(q, quarter((i + 1) % 3, (i * 5) % 4)); return new TH.Matrix4().set(r[0], r[1], r[2], 0, r[3], r[4], r[5], 0, r[6], r[7], r[8], 0, 0, 0, 0, 1); });
    const W = ALL.map(() => new TH.Matrix4()), tmp = new TH.Matrix4(), wood = new TH.Color('#c99a63');
    const cube = { body, wood, W };
    // S state; o.turn {ax, lay, a} a layer part-way round; o.over Map(piece -> {p, Q}); o.tint(i) color of the wood; o.pop(i) outward shift
    cube.pose = (state, o = {}) => {
      const t = o.turn, R = t ? turnAbout([0, 1, 2].map((k) => (k === t.ax ? 1 : 0)), t.a) : null;
      ALL.forEach((h, i) => {
        let c = i < 26 ? state[i] : { p: h, Q: ID }; const lay = t && c.p[t.ax] === t.lay; if (o.over?.has(i)) c = o.over.get(i);
        let p = c.p, Q = c.Q; if (lay) { p = mv(R, p); Q = mm(R, Q); }
        const e = o.pop ? o.pop(i) : 0; if (e) p = p.map((x) => x * (1 + e));
        W[i].set(Q[0], Q[1], Q[2], p[0], Q[3], Q[4], Q[5], p[1], Q[6], Q[7], Q[8], p[2], 0, 0, 0, 1);
        body.setMatrixAt(i, tmp.multiplyMatrices(W[i], base[i])); body.setColorAt(i, o.tint?.(i) || wood);
      });
      out.forEach((k, j) => inlays.setMatrixAt(j, tmp.multiplyMatrices(W[k.i], k.m))); inn.forEach((k, j) => magnets.setMatrixAt(j, tmp.multiplyMatrices(W[k.i], k.m)));
      body.instanceMatrix.needsUpdate = inlays.instanceMatrix.needsUpdate = magnets.instanceMatrix.needsUpdate = true; body.instanceColor.needsUpdate = inlays.instanceColor.needsUpdate = true;
      body.boundingSphere = null; S.invalidate();
    };
    // a finger on a block turns the outer layer it lies in; api: state(), busy(), show(turn), done(move), cancel()
    cube.touch = (api) => {
      const cv = S.canvas, ray = new TH.Raycaster(), P = new TH.Vector2(); let g = null;
      const px = (v) => { const q = new TH.Vector3(...v).project(S.camera), r = cv.getBoundingClientRect(); return [(q.x + 1) / 2 * r.width, (1 - q.y) / 2 * r.height]; };
      const pick = (ev) => { const r = cv.getBoundingClientRect(); P.set((ev.clientX - r.left) / r.width * 2 - 1, 1 - (ev.clientY - r.top) / r.height * 2); ray.setFromCamera(P, S.camera); body.boundingSphere = null; body.computeBoundingSphere(); return ray.intersectObject(body)[0]; };
      cv.addEventListener('pointerdown', (ev) => {
        if (ev.button || api.busy()) return; const hit = pick(ev); if (!hit || hit.instanceId > 25) return;
        const q = [hit.point.x, hit.point.y, hit.point.z], a = q.reduce((m, x, k) => (Math.abs(x) > Math.abs(q[m]) ? k : m), 0), nn = [0, 0, 0]; nn[a] = Math.sign(q[a]);
        g = { x: ev.clientX, y: ev.clientY, q, n: nn, p: api.state()[hit.instanceId].p, axis: null }; S.controls.enabled = false; cv.setPointerCapture(ev.pointerId); ev.preventDefault();
      }, { capture: true });
      cv.addEventListener('pointermove', (ev) => {
        if (!g) { if (ev.pointerType === 'mouse' && !ev.buttons) cv.style.cursor = !api.busy() && pick(ev) ? 'grab' : ''; return; }
        const dx = ev.clientX - g.x, dy = ev.clientY - g.y;
        if (!g.axis) {
          if (Math.hypot(dx, dy) < 7) return; const o = px(g.q); let best = null;
          for (let k = 0; k < 3; k++) if (!g.n[k]) for (const s of [1, -1]) { const t = [0, 0, 0]; t[k] = s; const e = px(g.q.map((x, i) => x + t[i])), v = [e[0] - o[0], e[1] - o[1]], l = Math.hypot(...v), c = (dx * v[0] + dy * v[1]) / l; if (!best || c > best.c) best = { c, v, l, t }; }
          const w = [g.n[1] * best.t[2] - g.n[2] * best.t[1], g.n[2] * best.t[0] - g.n[0] * best.t[2], g.n[0] * best.t[1] - g.n[1] * best.t[0]]; let ax = w.findIndex((x) => x), sg = w[ax];
          if (!g.p[ax]) {                                                       // the middle slice does not turn alone: turn the touched face instead
            ax = g.n.findIndex((x) => x); const r = g.p.map((x, k) => (k === ax ? 0 : x)), u = [0, 0, 0]; u[ax] = 1; const t = [u[1] * r[2] - u[2] * r[1], u[2] * r[0] - u[0] * r[2], u[0] * r[1] - u[1] * r[0]];
            if (!t.some((x) => x)) t.splice(0, 3, ...best.t); const e = px(g.q.map((x, i) => x + t[i])); const w2 = [e[0] - o[0], e[1] - o[1]], l2 = Math.hypot(...w2); if (Math.abs(dx * w2[0] + dy * w2[1]) > 0.35 * l2 * Math.hypot(dx, dy)) { best.v = w2; best.l = l2; } sg = 1;
          }
          Object.assign(g, { axis: ax, lay: g.p[ax], sg, v: best.v, l: best.l });
        }
        g.a = L.clamp(g.sg * (dx * g.v[0] + dy * g.v[1]) / (g.l * g.l) * 0.95, -PI, PI); api.show({ ax: g.axis, lay: g.lay, a: g.a });
      });
      const end = (ev) => {
        if (!g) return; const d = g; g = null; S.controls.enabled = true; try { cv.releasePointerCapture(ev.pointerId); } catch (e) { /* released */ }
        if (d.axis === null) return; const q = Math.round(d.a / (PI / 2)), f = Object.keys(FACE).find((k) => FACE[k][0] === d.axis && FACE[k][1] === d.lay), nq = ((-d.lay * q) % 4 + 4) % 4;
        api.done(nq ? { f, n: nq } : null, { ax: d.axis, lay: d.lay, a: d.a, to: q * PI / 2 });
      };
      cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    };
    return cube;
  }
  // finish a turn smoothly from angle a to angle to, then call after()
  const finish = (S, st, cube, state, t, o, after) => {
    if (S.reduced()) { after(); return; } st.moving = true; let u = 0; const T1 = Math.max(0.1, Math.abs(t.to - t.a) / (PI / 2) * 0.3);
    S.animate((dt) => { u += Math.min(dt, 0.05) / T1; if (u >= 1) { S.tick = null; st.moving = false; after(); return false; } cube.pose(state, { ...o, turn: { ax: t.ax, lay: t.lay, a: t.a + (t.to - t.a) * ease(u) } }); return true; });
  };
  // the flat figure: the six faces unfolded, F in the middle, with an optional outline color per piece
  function net(host, state, mark) {
    host.replaceChildren(); const f = L.fig(host, { x: [-5.1, 8.1], y: [-5.1, 5.1], equal: true, axes: false, maxH: 380 });
    const N = { '0,-1,0': [0, 0, (p) => [p[0], p[2]]], '0,0,1': [0, 3.15, (p) => [p[0], p[1]]], '0,0,-1': [0, -3.15, (p) => [p[0], -p[1]]], '1,0,0': [3.15, 0, (p) => [p[1], p[2]]], '-1,0,0': [-3.15, 0, (p) => [-p[1], p[2]]], '0,1,0': [6.3, 0, (p) => [-p[0], p[2]]] };
    state.forEach((c, i) => HOME[i].forEach((x, k) => { if (!x) return; const v = [0, 0, 0]; v[k] = x; const d = mv(c.Q, v), [ox, oy, g] = N[d.join()], [a, b] = g(c.p), m = mark?.(i); f.rect(ox + a - 0.48, oy + b - 0.48, 0.96, 0.96, { c: m || 'muted', fo: m ? 0.35 : 0.12, w: m ? 2.4 : 1 }); const e = f.circle(ox + a, oy + b, 0.33, { c: 'ink', w: 0.8, fo: 1 }); if (e?.style) { e.style.fill = INLAY[v.join()]; e.style.fillOpacity = 1; } }));
    for (const [k, l] of [['0,-1,0', 'F'], ['0,0,1', 'U'], ['0,0,-1', 'D'], ['1,0,0', 'R'], ['-1,0,0', 'L'], ['0,1,0', 'B']]) f.text(N[k][0] - (k === '0,0,1' || k === '0,0,-1' ? 2 : 0), N[k][1] + (k === '0,0,1' ? 1 : k === '0,0,-1' ? -1.2 : 1.75) * (k === '0,-1,0' ? 0 : 1), k === '0,-1,0' ? '' : l, { small: true, c: 'muted' });
  }
  const faceLabels = (S) => [['U', [-0.75, 2.0, 1.75]], ['F', [-0.35, -1.75, -1.72]], ['R', [1.75, 0.35, -1.72]]].map(([t, p]) => S.label(t, p, { small: true, c: 'muted', align: 'middle' }));

  /* ---------- 1. words, cycles and orders ---------- */
  const WORDS = ['R', 'R U', "R U R' U'", 'R2 U2', "R U2 D' B D'"].map(parse);
  const long = (w) => (w.length === 0 ? T('(no turns yet)', '（まだ回していません）') : w.length > 14 ? '… ' + text(w.slice(-14)) : text(w));
  const cycleText = (cs) => { const full = cs.map((c) => '(' + c.ids.map((i) => name(HOME[i])).join(' ') + ')' + (c.back > 1 ? (c.kind === 3 ? '*' : '⁺') : '')); return full.slice(0, 6).join(' ') + (full.length > 6 ? ' …' : ''); };
  function clocks(g, cs, k) {
    g.replaceChildren(); const n = Math.max(1, cs.length), cols = n <= 3 ? 3 : 4, rows = Math.ceil(n / cols), H = 3.3;
    const f = L.fig(g, { x: [0, cols * 2.5], y: [-rows * H, 0], equal: true, axes: false, maxH: 330 });
    if (!cs.length) { f.text(cols * 1.25, -H / 2, T('Nothing moves', '何も動きません'), { c: 'muted' }); return; }
    cs.slice(0, 12).forEach((c, i) => {
      const x = (i % cols) * 2.5 + 1.25, y = -Math.floor(i / cols) * H - 1.15, r = 0.95, col = c.kind === 3 ? 'c1' : 'c3', h = k % c.period, at = (q, s) => [x + s * r * Math.sin(TAU * q / c.period), y + s * r * Math.cos(TAU * q / c.period)], up = h === 0;
      f.circle(x, y, r, { c: up ? 'hl' : col, w: up ? 3 : 1.8, fill: up ? 'hl' : col, fo: up ? 0.2 : 0.07 });
      for (let q = 0; q < c.period; q++) f.seg(at(q, q % c.len ? 0.9 : 0.78), at(q, 1), { c: q === 0 ? 'ink' : col, w: q % c.len ? 1 : 2.2 });
      f.seg([x, y], at(h, 0.72), { c: up ? 'hl' : 'ink', w: 3 }); f.dot(x, y, { c: up ? 'hl' : 'ink', r: 3.5 });
      const who = c.kind === 3 ? T(c.len > 1 ? 'corners' : 'corner', '頂点') : T(c.len > 1 ? 'edges' : 'edge', '辺');
      f.text(x, y - 1.36, T(`${c.len} ${who}`, `${who} ${c.len} 個`), { small: true, c: col, dy: 2 }); f.text(x, y - 1.36, c.back > 1 ? tx`\(${c.len}\times${c.back}=${c.period}\)` : tx`\(${c.period}\)`, { small: true, dy: 23 });
    });
  }
  function awayGraph(g, W, ord, k) {
    g.replaceChildren(); const n = ord, st2 = n > 210 ? null : 1, f = L.fig(g, { x: [0, Math.max(n, 1)], y: [0, 25], aspect: 0.42, maxH: 210, xlabel: T(tx`times the word is repeated, \(k\)`, tx`語を繰り返した回数 \(k\)`), ylabel: T('pieces not home', '定位置にないピース') });
    const seq = []; { let S = solved(); for (let i = 0; i <= n; i++) { seq.push(displaced(S).filter((q) => kind(HOME[q]) > 1).length); S = then(S, W); } }
    if (st2) seq.forEach((y, x) => { f.seg([x, 0], [x, y], { c: 'c1', w: n > 60 ? 1.6 : n > 12 ? 3 : 8, op: 0.55 }); if (n <= 130) f.dot(x, y, { c: 'c1', r: n > 60 ? 1.8 : 3.4 }); }); else f.line(seq.map((y, x) => [x, y]), { c: 'c1', w: 1, op: 0.75 });
    const q = ord ? k % ord : 0; f.dot(q, seq[q], { c: 'hl', r: 7 }); f.hover((x) => { const i = Math.round(x); return i >= 0 && i <= n ? { x: i, y: seq[i], text: `k = ${i}: ${seq[i]}` } : null; });
  }
  D['tc-moves'] = {
    three: true,
    render(ctx, v) {
      const st = frame(ctx, T('A cube of wooden blocks held together by small magnets. Drag a block to turn its layer; drag beside the cube to look round it. U, F and R name the top, front and right faces.', '小さな磁石でつながった木のブロックの立方体。ブロックをドラッグするとその層が回り、立方体の外をドラッグすると視点が動きます。U・F・R は上・前・右の面です。'),
        [T(tx`One clock for each cycle of the word. Its hand moves one tick per repetition, and longer ticks show the pieces back in place but turned. The cube is solved when every hand points up.`, tx`語の巡回ごとに 1 つの時計。1 回繰り返すと針が 1 目盛り進み、長い目盛りは位置は戻ったが向きの違う時点です。すべての針が真上を向くと、立方体は完成形に戻ります。`), T('How far the cube is from solved, over one full period of the word.', '語の 1 周期の間に、立方体が完成形からどれだけ離れているか。')]);
      st.anim?.stop(); st.bar.replaceChildren(); st.own ||= [];
      const w = v.word === 5 ? st.own : WORDS[v.word], W = run(solved(), w), cs = cycles(W), ord = order(W), k = Math.round(v.k); st.v = v; st.w = w; st.cur = power(W, k);
      const side = (kk) => { clocks(st.g[0], cs, kk); awayGraph(st.g[1], W, ord, kk); };
      const read = (kk, S) => { const away = displaced(S).length; ctx.readout([{ k: T('word', '語'), v: long(w), tone: 'key' }, { k: T('order', '位数'), v: cs.length ? tx`\(\mathrm{lcm}(${[...new Set(cs.map((c) => c.period))].join(',')})=${ord}\)` : '1', tone: 'good' }, { k: T('pieces not home', '定位置にないピース'), v: String(away) }], cs.length ? T(`Cycles: ${cycleText(cs)}. A star marks a cycle that brings its pieces home turned.`, `巡回：${cycleText(cs)}。* や ⁺ は、位置は戻っても向きが変わる巡回です。`) : T('Turn a layer, or pick a word.', '層を回すか、語を選んでください。')); };
      side(k); read(k, st.cur);
      const expand = () => { if (v.word === 5 && k === 1) return [...st.own]; let o = []; for (let i = 0; i < k % ord; i++) for (const m of w) o = push(o, m); return o; };
      const commit = (own) => { st.own = own; ctx.set('k', 1, true); ctx.set('word', 5); };
      const turn = (m) => { if (st.moving) return; const own = push(expand(), m), from = st.cur, s = spin(m); if (!st.S || st.flat) { commit(own); return; } finish(st.S, st, st.cube, from, { ax: s.ax, lay: s.lay, a: 0, to: (s.q === -3 ? 1 : s.q === 3 ? -1 : s.q) * PI / 2 }, {}, () => commit(own)); };
      st.turn = turn; st.commit = commit; st.expand = expand;
      if (!st.kb || !st.kb.isConnected) {
        st.kb = L.h('div', '', st.keys); st.kb.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;margin:8px 0';
        for (const f of 'ULFRBD') for (const n of [1, 3]) { const b = L.h('button', 'lab-sym', st.kb, f + (n === 3 ? "'" : '')); b.type = 'button'; b.style.minWidth = b.style.height = '44px'; b.setAttribute('aria-label', T(`turn ${f} ${n === 3 ? 'counterclockwise' : 'clockwise'}`, `${f} 面を${n === 3 ? '反時計' : '時計'}回りに回す`)); b.addEventListener('click', () => st.turn({ f, n })); }
        const c = L.h('button', 'lab-sym is-wide', st.kb, T('Solve and clear', '完成形に戻す')); c.type = 'button'; c.style.height = '44px'; c.addEventListener('click', () => { if (!st.moving) st.commit([]); });
      }
      st.leg.replaceChildren(); L.legend(st.leg, [{ kind: 'fill', c: 'c1', label: T('corner cycles', '頂点の巡回') }, { kind: 'fill', c: 'c3', label: T('edge cycles', '辺の巡回') }, { kind: 'fill', c: 'hl', label: T('back to the start', '元に戻った') }]);
      if (w.length) {
        let i = 0, u = 0, kk = k, S = st.cur, dn = 0;
        st.anim = L.animator(st.bar, (dt) => {
          if (dt <= 0) return true; st.moving = true; const T1 = Math.max(0.035, 0.34 * Math.pow(0.965, dn)); u += dt / T1;
          while (u >= 1) { u -= 1; S = apply(S, w[i]); i++; dn++; if (i === w.length) { i = 0; kk++; ctx.set('k', kk, true); side(kk); read(kk, S); if (kk % ord === 0 || kk >= 1260) { st.moving = false; st.cur = S; st.cube?.pose(S); if (st.flat) net(st.v3, S); return false; } } }
          const s = spin(w[i]), q = s.q === -3 ? 1 : s.q === 3 ? -1 : s.q; if (st.flat) net(st.v3, S); else st.cube?.pose(S, { turn: { ax: s.ax, lay: s.lay, a: q * PI / 2 * ease(u) } }); return true;
        }, { autoplay: false, initialT: 0, playLabel: T('Repeat until solved', '完成形に戻るまで繰り返す') });
      }
      st.moving = false;
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone(ctx) ? 0.98 : 0.84, maxH: 520, camera: [4.75, -7.3, 4.95], target: [0, 0, -0.12], fov: 32,
        init(S) {
          st.flat = false; st.S = S; S.backdrop(); S._floorZ = -1.5; st.cube = wooden(S); faceLabels(S);
          st.cube.touch({ state: () => st.cur, busy: () => !!st.moving, show: (t) => { st.anim?.pause(); st.cube.pose(st.cur, { turn: t }); }, done: (m, t) => { const from = st.cur, own = m ? push(st.expand(), m) : null; finish(S, st, st.cube, from, t, {}, () => { if (own) st.commit(own); else st.cube.pose(st.cur); }); } });
        },
        update() { if (!st.moving) st.cube.pose(st.cur); },
        fallback() { st.flat = true; L.setText(st.cap, T('The six faces of the cube, unfolded, with F in the middle. Turn layers with the buttons.', '立方体の 6 つの面を開いた図。中央が F です。ボタンで層を回せます。')); net(st.v3, st.cur); },
      });
    },
  };

  /* ---------- 2. what cannot be done ---------- */
  const SCR = parse("R U F' L D2 B R' U2 F L' D B' U R2 F' D' L U' B2 R");
  function tally(g, S, o) {
    g.replaceChildren(); const f = L.fig(g, { x: [0, 12], y: [0, 5.6], equal: true, axes: false, maxH: 250 }), iv = invariants(S);
    const C = HOME.map((h, i) => i).filter((i) => kind(HOME[i]) === 3), E = HOME.map((h, i) => i).filter((i) => kind(HOME[i]) === 2);
    f.text(0.1, 5.25, T('corner twists (thirds of a turn)', '頂点のねじれ（3 分の 1 回転単位）'), { small: true, anchor: 'start', c: 'c1' });
    C.forEach((i, n) => { const t = twist(S[i], i), x = 0.75 + n * 1.13, y = 4.1, hot = o.tw && S[i].p.join() === '1,-1,1'; f.circle(x, y, 0.46, { c: hot ? 'hl' : 'c1', w: hot ? 3 : 1.4, fill: t ? 'c1' : undefined, fo: t ? 0.18 : 0 }); f.seg([x, y], [x + 0.36 * Math.sin(TAU * t / 3), y + 0.36 * Math.cos(TAU * t / 3)], { c: hot ? 'hl' : 'c1', w: 3 }); f.text(x, y - 0.46, String(t), { small: true, c: 'muted', dy: 14 }); });
    f.text(9.75, 4.1, tx`\(${iv.tsum}\equiv${iv.t}\)`, { c: iv.t ? 'c2' : 'c1', anchor: 'start', dy: 5 });
    f.text(0.1, 2.35, T('edge flips', '辺の反転'), { small: true, anchor: 'start', c: 'c3' });
    E.forEach((i, n) => { const t = flip(S[i], i), x = 0.55 + n * 0.77, y = 1.35, hot = o.fl && S[i].p.join() === (o.sw ? '1,0,1' : '0,-1,1'); f.rect(x - 0.26, y - 0.5, 0.52, 1, { c: hot ? 'hl' : 'c3', w: hot ? 3 : 1.3, fo: 0.05 }); f.rect(x - 0.17, t ? y - 0.41 : y + 0.03, 0.34, 0.38, { c: hot ? 'hl' : 'c3', fo: t ? 0.95 : 0.35, w: 0 }); });
    f.text(9.75, 1.35, tx`\(${iv.fsum}\equiv${iv.f}\)`, { c: iv.f ? 'c2' : 'c3', anchor: 'start', dy: 5 });
    f.text(9.75, 3.25, T('(mod 3)', '（mod 3）'), { small: true, c: 'muted', anchor: 'start' }); f.text(9.75, 0.5, T('(mod 2)', '（mod 2）'), { small: true, c: 'muted', anchor: 'start' });
  }
  function rooms(g, iv) {
    g.replaceChildren(); const f = L.fig(g, { x: [-1.7, 6.2], y: [-0.75, 4.75], equal: true, axes: false, maxH: 270 });
    for (let t = 0; t < 3; t++) for (let r = 0; r < 4; r++) { const fl = r >> 1, s = r & 1, here = t === iv.t && fl === iv.f && s === iv.s, ok = !t && !r; f.rect(t * 2.05, 3 - r, 1.95, 0.9, { c: here ? (ok ? 'c3' : 'c2') : ok ? 'c3' : 'muted', fo: here ? 0.4 : ok ? 0.14 : 0.05, w: here ? 2.6 : 1 }); if (ok) f.text(t * 2.05 + 0.97, 3.45, T('solvable', '解ける'), { small: true, c: 'c3', dy: here ? -7 : 4 }); if (here) f.dot(t * 2.05 + 0.97, 3.45 - r, { c: 'hl', r: 7 }), ok && 0; }
    for (let t = 0; t < 3; t++) f.text(t * 2.05 + 0.97, 4.2, T(`twist ${t}`, `ねじれ ${t}`), { small: true, c: 'c1' });
    [[0, 0], [0, 1], [1, 0], [1, 1]].forEach(([a, s], r) => f.text(-0.12, 3.45 - r, T(`flip ${a}, ${s ? 'odd' : 'even'}`, `反転 ${a}・${s ? '奇' : '偶'}`), { small: true, anchor: 'end', dy: 4, c: 'muted' }));
  }
  D['tc-invariants'] = {
    three: true,
    render(ctx, v) {
      const st = frame(ctx, T('The blocks come off, so a corner can be pulled out, turned and put back, which no layer turn can do. Drag a block to turn its layer once the pieces are seated.', 'ブロックは取り外せるので、頂点を引き抜いて回し、戻せます。層を回すだけでは決してできない操作です。ピースがはまった状態なら、ブロックをドラッグして層を回せます。'),
        [T(tx`How each corner is twisted and each edge flipped, and what the totals leave after division by 3 and by 2. Gold marks the piece you handled.`, tx`各頂点のねじれと各辺の反転、およびその合計を 3 と 2 で割った余り。金色は手で動かしたピースです。`), T('All assemblies fall into twelve rooms. Turning layers never leaves a room; taking pieces out does.', 'すべての組み立て方は 12 の部屋に分かれます。層を回しても部屋から出ることはなく、ピースを抜くと別の部屋へ移ります。')]);
      st.anim?.stop(); st.bar.replaceChildren(); const o = { tw: v.tw, fl: v.fl, sw: v.sw }, any = o.tw || o.fl || o.sw, key = [v.tw, v.fl, v.sw, v.scr, v.s].join(); if (st.key !== key) { st.key = key; st.extra = []; }
      const S0 = run(solved(), SCR.slice(0, v.scr)), draw = (s) => {
        const seated = !any || s >= 0.999 || s <= 0.001, after = any && s >= 0.5, S = run(after ? settle(S0, o) : S0, seated ? st.extra : []), iv = invariants(S), over = seated ? null : tamper(S0, o, s); st.cur = S; st.seated = seated;
        tally(st.g[0], S, after ? o : {}); rooms(st.g[1], iv);
        ctx.readout([{ k: T('corner twist sum mod 3', '頂点のねじれの和 mod 3'), v: String(iv.t), tone: iv.t ? 'warn' : 'good' }, { k: T('edge flip sum mod 2', '辺の反転の和 mod 2'), v: String(iv.f), tone: iv.f ? 'warn' : 'good' }, { k: T('permutation', '置換'), v: iv.s ? T('odd', '奇') : T('even', '偶'), tone: iv.s ? 'warn' : 'good' }],
          iv.t || iv.f || iv.s ? T('No sequence of turns solves this cube: it is in another room. Twist, flip or swap back by hand first.', 'どの手順で回しても、この立方体は完成しません。別の部屋にあるからです。先に手でねじれ・反転・交換を元に戻す必要があります。') : T('All three quantities are zero, so some sequence of turns solves this cube, and 20 face turns are always enough.', '3 つの量がすべて 0 なので、回すだけで完成形に戻せます。どの配置でも 20 手以内で足ります。'));
        st.posing = () => { if (st.flat) net(st.v3, S, (i) => (any && after && (o.tw && S[i].p.join() === '1,-1,1' || o.fl && S[i].p.join() === (o.sw ? '1,0,1' : '0,-1,1') || o.sw && ['1,0,1', '0,-1,1'].includes(S[i].p.join())) ? 'hl' : null)); else st.cube?.pose(seated ? S : S0, over ? { over } : {}); }; st.posing();
      };
      st.moving = false; draw(v.s / 100);
      if (any) st.anim = L.animator(st.bar, (dt, t) => { if (dt <= 0) return true; const s = Math.min(1, t / 4); ctx.set('s', Math.round(s * 100), true); st.key = [v.tw, v.fl, v.sw, v.scr, Math.round(s * 100)].join(); draw(s); return s < 1; }, { autoplay: false, once: true, duration: 0, initialT: 0, playLabel: T('Take out, change, put back', '抜いて、変えて、戻す') });
      st.leg.replaceChildren(); L.legend(st.leg, [{ kind: 'fill', c: 'c1', label: T('corners', '頂点') }, { kind: 'fill', c: 'c3', label: T('edges', '辺') }, { kind: 'dot', c: 'hl', label: T('where this cube is', 'この立方体の位置') }]);
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone(ctx) ? 1.02 : 0.9, maxH: 560, camera: [5.0, -7.4, 5.3], target: [0.35, -0.35, 0.35], fov: 33,
        init(S) {
          st.flat = false; st.S = S; S.backdrop(); S._floorZ = -1.5; st.cube = wooden(S);
          st.cube.touch({ state: () => st.cur, busy: () => st.moving || !st.seated, show: (t) => { st.anim?.pause(); st.cube.pose(st.cur, { turn: t }); }, done: (m, t) => finish(S, st, st.cube, st.cur, t, {}, () => { if (m) st.extra = push(st.extra, m); ctx.redraw(); }) });
        },
        update(S, w) { if (st.tall !== w.sw) { st.tall = w.sw; if (w.sw) S.look([7.1, -10.5, 6.6], [0.3, -0.3, 1.35], true); else S.look([5.0, -7.4, 5.3], [0.35, -0.35, 0.35], true); } st.posing(); },
        fallback() { st.flat = true; L.setText(st.cap, T('The six faces of the cube, unfolded, with F in the middle. Gold marks the pieces changed by hand.', '立方体の 6 つの面を開いた図。中央が F です。金色は手で変えたピースです。')); st.posing(); },
      });
    },
  };

  /* ---------- 3. commutators ---------- */
  const PAIRS = [["R", "U"], ["R' D' R", "U"], ["R E R'", "U"], ["F", "B"]].map((p) => p.map(parse));
  const commutator = (X, Y) => [X, Y, inverse(X), inverse(Y)];
  const support = (w) => new Set(displaced(run(solved(), w)));
  Object.assign(M0, { PAIRS, commutator, support });
  D['tc-commutators'] = {
    three: true,
    render(ctx, v) {
      const st = frame(ctx, T(tx`Blue blocks are moved by \(X\) only, teal by \(Y\) only, gold by both, pale by neither. When the four parts are done, the blocks that did not come home step out.`, tx`青は \(X\) だけ、青緑は \(Y\) だけ、金色は両方が動かすブロックで、淡い色はどちらも動かしません。4 つの操作が終わると、戻らなかったブロックが外へ飛び出します。`),
        [T(tx`One column for each place on the cube's 20 movable pieces and 6 centers, one row for each part of the word. A filled square is a piece away from home after that part.`, tx`20 個の動くピースと 6 個の中心が 1 列ずつ、語の各部分が 1 行ずつ。塗られたマスは、その部分が終わった時点で定位置にないピースです。`), T('The number of blocks away from home, turn by turn.', '1 手ごとの、定位置にないブロックの数。')]);
      st.anim?.stop(); st.bar.replaceChildren(); const [X, Y] = PAIRS[v.pair], parts = commutator(X, Y), all = parts.flat(), A = support(X), B = support(Y), both = [...A].filter((i) => B.has(i)), cls = (i) => (A.has(i) ? (B.has(i) ? 'hl' : 'c1') : B.has(i) ? 'c3' : null);
      const states = [solved()]; all.forEach((m) => states.push(apply(states[states.length - 1], m))); const cum = [0]; parts.forEach((p) => cum.push(cum[cum.length - 1] + p.length)); const cnt = states.map((S) => displaced(S).length), end = displaced(states[states.length - 1]);
      const pos = (t) => { t = L.clamp(t, 0, 4); const k = Math.min(3, Math.floor(t)), u = (t - k) * parts[k].length; return cum[k] + u; };
      const nm = [tx`\(X\)`, tx`\(Y\)`, tx`\(X^{-1}\)`, tx`\(Y^{-1}\)`];
      const side = (t) => {
        const g = st.g[0]; g.replaceChildren(); const ids = HOME.map((h, i) => i), key = (i) => ({ c1: 0, hl: 1, c3: 2 }[cls(i)] ?? 3); ids.sort((a, b) => key(a) - key(b) || kind(HOME[b]) - kind(HOME[a]));
        const f = L.fig(g, { x: [-4.4, 26.2], y: [-4.95, 1.25], aspect: phone(ctx) ? 0.5 : 0.42, axes: false, maxH: 210 }), x = pos(t);
        ids.forEach((i, c) => { f.rect(c + 0.08, 0.1, 0.84, 0.84, { c: cls(i) || 'muted', fo: cls(i) ? 0.95 : 0.25, w: 0 }); for (let r = 0; r < 4; r++) { const done = x >= cum[r + 1] - 1e-9, off = displaced(states[cum[r + 1]]).includes(i); f.rect(c + 0.08, -1.2 * (r + 1), 0.84, 1.04, { c: done && off ? 'c2' : 'muted', fo: done && off ? 0.95 : done ? 0.1 : 0.03, w: done ? 0.6 : 0.4 }); } });
        parts.forEach((p, r) => f.text(-0.4, -1.2 * (r + 1) + 0.5, nm[r], { anchor: 'end', dy: 5, c: x >= cum[r] && x < cum[r + 1] ? 'hl' : 'ink' }));
        const g2 = st.g[1]; g2.replaceChildren(); const n = all.length, h = L.fig(g2, { x: [0, n], y: [0, Math.max(...cnt) * 1.32], aspect: 0.42, maxH: 210, xlabel: T('turns made', '回した回数'), ylabel: T('blocks away from home', '定位置にないブロック') });
        cum.slice(1, 4).forEach((c) => h.vline(c, { c: 'muted', w: 1 })); parts.forEach((p, r) => h.text((cum[r] + cum[r + 1]) / 2, 0, nm[r], { small: true, dy: -8, c: 'muted', layer: 'main' }));
        h.line(cnt.map((y, i) => [i, y]), { c: 'c2', w: 2.6 }); cnt.forEach((y, i) => h.dot(i, y, { c: 'c2', r: 3.6 })); const i = Math.min(n - 1, Math.floor(x)), y = cnt[i] + (x - i) * (cnt[i + 1] - cnt[i]); h.dot(x, y, { c: 'hl', r: 7 });
        const done = Math.floor(x + 1e-9);
        ctx.readout([{ k: tx`\(X,\ Y\)`, v: text(X) + ',  ' + text(Y), tone: 'key' }, { k: T('blocks in both', '両方に入るブロック'), v: String(both.length) }, { k: T('away from home now', 'いま定位置にないもの'), v: String(cnt[done]) }, { k: T(tx`moved by \([X,Y]\) in all`, tx`\([X,Y]\) が動かす総数`), v: tx`\(${end.length}\le3\cdot${both.length}\)`, tone: 'good' }],
          t < 0.001 ? T('Two sets of blocks, lit before anything moves.', '動かす前の 2 つのブロックの集まりです。') : t < 3.999 ? T(tx`Undoing \(X\) and \(Y\) in the same order as they were done leaves a trace only near the overlap.`, tx`\(X\) と \(Y\) を行った順のまま取り消すと、重なりの近くにだけ跡が残ります。`) : end.length === 0 ? T('The two sets share nothing, so the turns commute and everything is home.', '2 つの集まりは何も共有しないので、操作は可換で、すべて元に戻ります。') : both.length === 1 ? T('One shared block, so exactly three blocks have changed places in a cycle and the other seventeen movable ones are untouched.', '共有するブロックが 1 つなので、ちょうど 3 個のブロックが巡回し、残り 17 個の動くピースはそのままです。') : T(`${end.length} blocks have changed, all from the overlap or one step from it.`, `${end.length} 個のブロックが変わりました。どれも重なりの中か、その 1 歩先のものです。`));
      };
      const pose = (t) => {
        const x = pos(t), i = Math.min(all.length - 1, Math.floor(x + 1e-9)), u = x - i, s = spin(all[i]), q = s.q === -3 ? 1 : s.q === 3 ? -1 : s.q, fin = t >= 3.999, on = new Set(end);
        if (st.flat) { net(st.v3, states[Math.min(all.length, Math.round(x))], cls); return; }
        st.cube?.pose(fin ? states[all.length] : states[i], { tint: st.tint(cls), pop: fin ? (k) => (on.has(k) ? 0.2 : 0) : null, turn: fin ? null : { ax: s.ax, lay: s.lay, a: q * PI / 2 * ease(u) } });
      };
      side(v.t); st.now = () => pose(v.t);
      st.anim = L.animator(st.bar, (dt, t) => { if (dt <= 0) return true; const p = Math.min(4, t / (0.42 * all.length + 1) * 4); ctx.set('t', p, true); side(p); pose(p); return p < 4; }, { autoplay: false, once: true, duration: v.t >= 3.99 ? 0 : 99, initialT: v.t >= 3.99 ? 0 : v.t / 4 * (0.42 * all.length + 1), playLabel: T(tx`Run X, Y, undo X, undo Y`, 'X、Y、X の逆、Y の逆を行う') });
      st.leg.replaceChildren(); L.legend(st.leg, [{ kind: 'fill', c: 'c1', label: T(tx`moved by \(X\) only`, tx`\(X\) だけが動かす`) }, { kind: 'fill', c: 'hl', label: T('moved by both', '両方が動かす') }, { kind: 'fill', c: 'c3', label: T(tx`moved by \(Y\) only`, tx`\(Y\) だけが動かす`) }, { kind: 'fill', c: 'c2', label: T('away from home', '定位置にない') }]);
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone(ctx) ? 0.98 : 0.86, maxH: 520, camera: [5.1, -7.8, 5.3], target: [0.05, -0.05, -0.1], fov: 32,
        init(S) {
          st.flat = false; S.backdrop(); S._floorZ = -1.62; st.cube = wooden(S); faceLabels(S);
          const pale = new S.THREE.Color(S.dark ? '#8d8272' : '#e6d9c4'), tone = (c) => S.colour(c).clone().lerp(new S.THREE.Color(1, 1, 1), S.dark ? 0 : 0.12), C = { c1: tone('c1'), c3: tone('c3'), hl: tone('hl') };
          st.tint = (f) => (i) => (i > 25 ? pale : C[f(i)] || pale);
        },
        update() { st.now(); },
        fallback() { st.flat = true; L.setText(st.cap, T(tx`The six faces unfolded, with F in the middle. Blue pieces are moved by \(X\) only, teal by \(Y\) only, gold by both.`, tx`6 つの面を開いた図。中央が F です。青は \(X\) だけ、青緑は \(Y\) だけ、金色は両方が動かすピースです。`)); st.now(); },
      });
    },
  };
})();
