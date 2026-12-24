'use strict';
(() => {
  /* ---------- models (pure, checked by verify.cjs) ---------- */
  const PI = Math.PI, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

  /* 1. Ridges of sand on a line, each of total mass 1. */
  const X0 = -1, X1 = 11, NG = 2400, DX = (X1 - X0) / NG;
  const tent = (x, c, w) => { const u = (x - c) / w; return Math.abs(u) >= 1 ? 0 : (1 + Math.cos(PI * u)) / (2 * w); };
  const SRC = { c: 2.4, w: 1.9 };
  const source = (x) => tent(x, SRC.c, SRC.w);
  const target = (v) => (v.two ? (x) => 0.5 * tent(x, v.c - 0.95 * v.w, 0.8 * v.w) + 0.5 * tent(x, v.c + 0.95 * v.w, 0.8 * v.w) : (x) => tent(x, v.c, v.w));
  // quantiles of a density given on the grid: positions below which a fraction u of its mass lies
  function quantile(f) {
    const F = new Float64Array(NG + 1); for (let i = 0; i < NG; i++) F[i + 1] = F[i] + f(X0 + (i + 0.5) * DX) * DX; const m = F[NG];
    return { mass: m, q: (u) => { const t = clamp(u, 0, 1) * m; let lo = 0, hi = NG; if (t <= 0) { while (F[lo + 1] <= 0) lo++; return X0 + lo * DX; } while (hi - lo > 1) { const k = (lo + hi) >> 1; F[k] < t ? (lo = k) : (hi = k); } const d = F[hi] - F[lo]; return X0 + (lo + (d > 0 ? (t - F[lo]) / d : 1)) * DX; } };
  }
  const NS = 14, NC = 10;            // slices, and columns inside a slice
  /* A plan as slices. Slice k holds columns whose sides run from x0[j] to x1[j]; each column keeps its mass on the way.
     plan 0: keep the order. plan 1: reverse the order of the slices. plan 2: leave the shared sand, reverse the rest. */
  function planOf(plan, v) {
    const f = source, g = target(v), stay = plan === 2 ? (x) => Math.min(f(x), g(x)) : () => 0;
    const A = quantile((x) => f(x) - stay(x)), B = quantile((x) => g(x) - stay(x)), slices = [];
    for (let k = 0; k < NS; k++) {
      const l = plan === 0 ? k : NS - 1 - k, x0 = [], x1 = []; for (let j = 0; j <= NC; j++) { x0.push(A.q((k + j / NC) / NS + (j === 0 ? 1e-9 : j === NC ? -1e-9 : 0))); x1.push(B.q((l + j / NC) / NS + (j === 0 ? 1e-9 : j === NC ? -1e-9 : 0))); }
      slices.push({ k, l, x0, x1, dm: A.mass / (NS * NC) });
    }
    return { plan, slices, stay, moved: A.mass };
  }
  const cost = (P, p) => P.slices.reduce((s, c) => { for (let j = 0; j < NC; j++) s += c.dm * Math.pow(Math.abs((c.x1[j] + c.x1[j + 1] - c.x0[j] - c.x0[j + 1]) / 2), p); return s; }, 0);
  const wasserstein = (v, p) => { const A = quantile(source), B = quantile(target(v)); let s = 0; const N = 4000; for (let i = 0; i < N; i++) s += Math.pow(Math.abs(A.q((i + 0.5) / N) - B.q((i + 0.5) / N)), p) / N; return s; };
  /* Where slice c is at time t. Order-keeping slices slide together along the table. In the other plans each slice is
     lifted over the rest in its own turn, the farthest first, so that its new place is already clear. In plan 1 a slice
     that lands before the last of the old ridge has gone rests on what is left there. */
  const WIN = 1 / NS, LIFT = 2.1;
  function sliceAt(P, c, t) {
    const e = (x) => x * x * (3 - 2 * x), mean = (a) => a.reduce((x, y) => x + y) / a.length, dist = Math.abs(mean(c.x1) - mean(c.x0));
    let s = t, z = 0;
    if (P.plan) { const a = (1 - WIN) * c.k / (NS - 1); s = clamp((t - a) / WIN, 0, 1); z = LIFT * Math.pow(Math.max(0, Math.sin(PI * s)), 0.4) * (dist > 1e-6 ? 1 : 0); s = e(clamp((s - 0.12) / 0.76, 0, 1)); }
    const x = c.x0.map((a, j) => a + (c.x1[j] - a) * s), h = [], b = [];
    for (let j = 0; j < NC; j++) { h.push(c.dm / Math.max(1e-4, x[j + 1] - x[j])); const m0 = (c.x0[j] + c.x0[j + 1]) / 2, m1 = (c.x1[j] + c.x1[j + 1]) / 2; b.push(P.stay(m0) + (P.stay(m1) - P.stay(m0)) * s); }
    if (P.plan === 1 && s > 0.5) for (let j = 0; j < NC; j++) { const m = (x[j] + x[j + 1]) / 2; for (const o of P.slices) if (o.k > c.k && m > o.x0[0] && m < o.x0[NC]) b[j] += source(m) * clamp(1 - (t - (1 - WIN) * o.k / (NS - 1)) / (0.3 * WIN), 0, 1); }
    return { x, h, b, z, s };
  }

  /* 2. Factories and shops: the transport problem as a linear program, solved by cheapest augmenting paths. */
  const SUP = [9, 6, 8, 7], DEM = [5, 8, 4, 7, 6];
  const FAC = [[1.2, 5.8], [2.2, 1.4], [6.0, 3.4], [8.8, 6.0]], SHOP = [[3.4, 3.6], [4.6, 6.2], [5.0, 1.0], [8.2, 1.8], [7.2, 5.2]];
  const costs = (F, S) => F.map((a) => S.map((b) => Math.hypot(a[0] - b[0], a[1] - b[1])));
  function solveLP(c, sup, dem) {
    const m = sup.length, n = dem.length, x = c.map((r) => r.map(() => 0)), s = sup.slice(), d = dem.slice(); let guard = 0;
    while (s.some((v) => v > 1e-9) && guard++ < 500) {
      const D = s.map((v) => (v > 1e-9 ? 0 : Infinity)).concat(new Array(n).fill(Infinity)), prev = new Array(m + n).fill(-1);
      for (let it = 0, ch = true; ch && it <= m + n; it++) { ch = false; for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { if (D[i] + c[i][j] < D[m + j] - 1e-11) { D[m + j] = D[i] + c[i][j]; prev[m + j] = i; ch = true; } if (x[i][j] > 1e-9 && D[m + j] - c[i][j] < D[i] - 1e-11) { D[i] = D[m + j] - c[i][j]; prev[i] = m + j; ch = true; } } }
      let j = -1; for (let k = 0; k < n; k++) if (d[k] > 1e-9 && (j < 0 || D[m + k] < D[m + j])) j = k;
      let q = d[j], v = m + j; const path = []; while (prev[v] >= 0) { path.push([prev[v], v]); v = prev[v]; } q = Math.min(q, s[v]);
      path.forEach(([a, b]) => { if (a >= m) q = Math.min(q, x[b][a - m]); });
      path.forEach(([a, b]) => { if (a < m) x[a][b - m] += q; else x[b][a - m] -= q; }); s[v] -= q; d[j] -= q;
    }
    // prices: u_i + v_j <= c_ij everywhere, with equality wherever something is shipped
    const u = new Array(m).fill(0), w = new Array(n).fill(0); for (let it = 0; it < 60; it++) for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { w[j] = Math.min(w[j], u[i] + c[i][j]); if (x[i][j] > 1e-9) u[i] = Math.min(u[i], w[j] - c[i][j]); }
    return { x, u: u.map((a) => -a), v: w };
  }
  function sinkhorn(c, sup, dem, eps, iters = 4000) {
    const m = sup.length, n = dem.length, f = new Array(m).fill(0), g = new Array(n).fill(0), lse = (a) => { const M = Math.max(...a); return M + Math.log(a.reduce((s, z) => s + Math.exp(z - M), 0)); }; let k = 0;
    for (; k < iters; k++) { let e = 0; for (let i = 0; i < m; i++) { const z = eps * (Math.log(sup[i]) - lse(g.map((b, j) => (b - c[i][j]) / eps))); e = Math.max(e, Math.abs(z - f[i])); f[i] = z; } for (let j = 0; j < n; j++) g[j] = eps * (Math.log(dem[j]) - lse(f.map((a, i) => (a - c[i][j]) / eps))); if (e < 1e-9) break; }
    return { x: c.map((r, i) => r.map((z, j) => Math.exp((f[i] + g[j] - z) / eps))), u: f, v: g, iters: k };
  }
  const planCost = (x, c) => x.reduce((s, r, i) => s + r.reduce((a, z, j) => a + z * c[i][j], 0), 0);
  const independent = (sup, dem) => { const N = sup.reduce((a, b) => a + b); return sup.map((a) => dem.map((b) => a * b / N)); };
  const solve = (c, eps) => (eps < 0.05 ? solveLP(c, SUP, DEM) : sinkhorn(c, SUP, DEM, eps));

  /* 3. A city of NB by NB blocks and four bakeries. Block b goes to the bakery with the least c(b, j) + price j. */
  const NB = 44, SIDE = 10, blockAt = (i) => [(i % NB + 0.5) * SIDE / NB, (Math.floor(i / NB) + 0.5) * SIDE / NB];
  const density = (x, y) => 0.25 + 2.1 * Math.exp(-((x - 3.4) ** 2 + (y - 6.2) ** 2) / 3.2) + 1.1 * Math.exp(-((x - 7.4) ** 2 + (y - 3.0) ** 2) / 4.5) + 0.5 * Math.exp(-((x - 1.8) ** 2 + (y - 1.8) ** 2) / 2);
  const CITY = (() => { const m = Array.from({ length: NB * NB }, (_, i) => density(...blockAt(i))), s = m.reduce((a, b) => a + b); return m.map((x) => x / s); })();
  const BAK = [[2.6, 7.6], [4.6, 5.6], [7.6, 6.8], [6.6, 2.0]];
  const caps = (first) => [first, ...[1, 2, 3].map(() => (1 - first) / 3)];
  const ground = (sq, b, y) => { const d2 = (b[0] - y[0]) ** 2 + (b[1] - y[1]) ** 2; return sq ? d2 : Math.sqrt(d2); };
  function assign(C, w) { const own = new Uint8Array(CITY.length), load = w.map(() => 0); let tot = 0; for (let i = 0; i < own.length; i++) { let b = 0; for (let j = 1; j < w.length; j++) if (C[j][i] + w[j] < C[b][i] + w[b]) b = j; own[i] = b; load[b] += CITY[i]; tot += CITY[i] * C[b][i]; } return { own, load, tot }; }
  /* One round: each bakery in turn sets the price at which exactly its share of the city comes to it. */
  function balance(Y, cap, sq, rounds) {
    const C = Y.map((y) => CITY.map((_, i) => ground(sq, blockAt(i), y))), w = Y.map(() => 0), hist = [], idx = CITY.map((_, i) => i);
    const snap = () => { const a = assign(C, w), lo = Math.min(...w); hist.push({ ...a, w: w.map((x) => x - lo), off: a.load.reduce((s, l, j) => s + Math.abs(l - cap[j]), 0) / 2 }); }; snap();
    for (let r = 0; r < rounds; r++) {
      for (let j = 0; j < Y.length; j++) { const key = CITY.map((_, i) => { let o = Infinity; for (let k = 0; k < Y.length; k++) if (k !== j) o = Math.min(o, C[k][i] + w[k]); return o - C[j][i]; }); idx.sort((a, b) => key[b] - key[a]); let s = 0, k = 0; while (k < idx.length && s + CITY[idx[k]] / 2 < cap[j]) s += CITY[idx[k++]]; w[j] = k >= idx.length ? key[idx[idx.length - 1]] - 1 : k ? (key[idx[k - 1]] + key[idx[k]]) / 2 : key[idx[0]] + 1; }
      snap();
    }
    return { C, hist, cap };
  }
  // the dual value: what the prices prove about the least possible cost
  const dual = (B, r) => { const h = B.hist[r]; let s = 0; for (let i = 0; i < CITY.length; i++) s += CITY[i] * Math.min(...B.C.map((c, j) => c[i] + h.w[j])); return s - h.w.reduce((a, w, j) => a + w * B.cap[j], 0); };

  (window.LabModels = window.LabModels || {})['optimal-transport'] = { rng, tent, SRC, source, target, quantile, NS, NC, planOf, cost, wasserstein, sliceAt, SUP, DEM, FAC, SHOP, costs, solveLP, sinkhorn, planCost, independent, solve, NB, SIDE, blockAt, density, CITY, BAK, caps, ground, balance, dual };
})();

/* ---------- the three experiments ---------- */
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = window.LabDefs = window.LabDefs || {};
  const PI = Math.PI, TAU = 2 * PI, tx = String.raw, M = window.LabModels['optimal-transport'];
  const { NS, NC } = M;

  function frame3(ctx, cap1, cap2, cap3) {
    const st = ctx.state;
    if (!st.frame || !st.frame.isConnected) {
      ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host);
      const row = L.h('div', 'lab-row is-wide', st.frame); st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
      st.cap1 = L.h('p', 'lab-cap', st.c1, cap1); st.v3 = L.h('div', '', st.c1); st.bar = L.h('div', '', st.c1);
      st.cap2 = L.h('p', 'lab-cap', st.c2, cap2); st.g2 = L.h('div', '', st.c2);
      st.cap3 = L.h('p', 'lab-cap', st.c2, cap3); st.g3 = L.h('div', '', st.c2); st.leg = L.h('div', '', st.frame);
    } else { L.setText(st.cap1, cap1); L.setText(st.cap2, cap2); L.setText(st.cap3, cap3); }
    return st;
  }
  const woodTex = (S, base, amp) => S.canvasTexture(512, 512, (a, b) => { const n = S.noise.fbm3(a * 1.6, b * 7, 3.1, 4), r = 0.5 + 0.5 * Math.sin((b * 6 + 2.4 * n) * TAU), f = S.noise.noise3(a * 9, b * 150, 7), t = 0.7 * r + 0.3 * f; return base.map((x, i) => x - amp[i] * t); });
  // one shape in many places, one draw call: places are [x, y, z, sx, sy, sz, turn]
  function inst(S, geo, mat, max) {
    const TH = S.THREE, im = new TH.InstancedMesh(geo, mat, max), m = new TH.Matrix4(), q = new TH.Quaternion(), p = new TH.Vector3(), s = new TH.Vector3(), up = new TH.Vector3(0, 0, 1);
    im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; im.count = 0; S.add(im);
    im.put = (list) => { im.count = Math.min(max, list.length); for (let i = 0; i < im.count; i++) { const [x, y, z, a = 1, b = 1, c = 1, r = 0] = list[i]; m.compose(p.set(x, y, z), q.setFromAxisAngle(up, r), s.set(a, b, c)); im.setMatrixAt(i, m); } im.instanceMatrix.needsUpdate = true; S.invalidate(); return im; };
    return im;
  }

  /* ---------- 1. moving a ridge of sand ---------- */
  const HZ = 2.4, HY = 0.72, PV = [T('Keep the order', '順序を保つ'), T('Reverse the order', '順序を逆にする'), T('Leave the shared sand', '共通の砂を残す')], PP = [0.5, 1, 2];
  const plansFor = (st, v) => { const key = `${v.c}|${v.w}|${v.two}`; if (st.pk !== key) { st.pk = key; st.plans = [0, 1, 2].map((k) => M.planOf(k, v)); } return st.plans; };
  function sandSide(ctx, st, v) {
    const P = plansFor(st, v), p = PP[v.pow], C = P.map((q) => M.cost(q, p)), best = Math.min(...C); st.g2.replaceChildren(); st.g3.replaceChildren();
    const f = L.fig(st.g2, { x: [0, 5], y: [0, 10.5], aspect: 0.78, maxH: 300, xlabel: T('position before', '動かす前の位置'), ylabel: T('position after', '動かした後の位置') });
    f.line([[0, 0], [5, 5]], { c: 'muted', w: 1.2, dash: '5 4' });
    P[v.plan].slices.forEach((s) => { const pts = s.x0.map((x, j) => [x, s.x1[j]]); f.line(pts, { c: 'c1', w: 3.4 }); });
    if (v.plan === 2) { const g = M.target(v), xs = L.seq(200, (i) => 0.5 + i * 0.02).filter((x) => Math.min(M.source(x), g(x)) > 0.004); if (xs.length > 1) f.line(xs.map((x) => [x, x]), { c: 'c3', w: 3.4 }); }
    const g = L.fig(st.g3, { x: [0.4, 3.6], y: [0, Math.max(...C) * 1.22], aspect: 0.52, maxH: 220, ticksX: [[1, T('order kept', '順序を保つ')], [2, T('reversed', '逆順')], [3, T('shared left', '共通を残す')]] });
    C.forEach((c, i) => { g.rect(i + 0.67, 0, 0.66, c, { c: i === v.plan ? 'c1' : 'muted', fill: i === v.plan ? 'c1' : 'muted', fo: i === v.plan ? 0.75 : 0.35, w: 1.2 }); g.text(i + 1, c, fmt(c, 3), { small: true, dy: -6, c: c < best * 1.004 ? 'hl' : 'ink' }); });
    st.leg.replaceChildren();
    L.legend(st.leg, [{ c: 'c1', label: T('where each slice goes', '各切れ端の行き先') }, ...(v.plan === 2 ? [{ c: 'c3', label: T('sand that stays', '動かない砂') }] : []), { c: 'muted', dash: true, label: T('no movement', '動かない場合') }, { c: 'hl', kind: 'dot', label: T('cheapest of the three', '三つの中で最も安い') }]);
    const mean = M.cost(P[v.plan], 1);
    ctx.readout([{ k: T('cost of this plan', 'この計画の費用'), v: fmt(C[v.plan], 3), tone: C[v.plan] < best * 1.004 ? 'good' : 'warn' }, { k: T('cheapest of the three', '三つの中の最小'), v: fmt(best, 3), tone: 'key' }, { k: T('mean distance moved', '平均の移動距離'), v: fmt(mean, 3) }, { k: T(tx`\(W_2\)`, tx`\(W_2\)`), v: fmt(Math.sqrt(M.cost(P[0], 2)), 3) }],
      p === 2 ? T('Long hauls cost more than their share, so the best plan never lets two loads cross.', '長い運搬ほど割高なので、最良の計画では二つの荷が追い越し合うことはありません。') : p === 1 ? T('At a fixed price per meter, every plan that only moves sand to the right costs the same.', '1メートルあたりの値段が一定なら、砂を右へ動かすだけの計画はどれも同じ費用です。') : T('Here distance gets cheaper the farther you go. One long haul beats many short ones, so sand that is already in place should stay.', 'ここでは遠くへ運ぶほど距離あたりが安くなります。短い運搬をたくさんするより長い運搬を一つする方が得なので、すでに良い場所にある砂は動かしません。'));
  }
  const outline = (f, n = 160) => L.seq(n + 1, (i) => { const x = 11 * i / n; return [x, f(x)]; });
  function sandFlat(st, v) {
    const P = plansFor(st, v)[v.plan]; st.v3.replaceChildren(); const f = L.fig(st.v3, { x: [0, 10.5], y: [0, 3.2], aspect: 0.46, maxH: 320, grid: false });
    f.line(outline(M.source), { c: 'muted', w: 1.2, dash: '4 4' }); f.line(outline(M.target(v)), { c: 'hl', w: 1.8 });
    if (v.plan === 2) f.area(outline(P.stay), { base: 0, c: 'c3' });
    P.slices.forEach((c, k) => { const s = M.sliceAt(P, c, v.t), up = [], lo = []; for (let j = 0; j < NC; j++) { const z = s.z / HZ + s.b[j]; up.push([s.x[j], z + s.h[j]], [s.x[j + 1], z + s.h[j]]); lo.push([s.x[j], z], [s.x[j + 1], z]); } f.poly([...up, ...lo.reverse()], { c: 'c1', fill: 'c1', fo: 0.3 + 0.5 * k / NS, w: 0.8 }); });
  }
  D['ot-monge'] = {
    three: true,
    render(ctx, v0) {
      const v = { ...v0, two: v0.shape };
      const st = frame3(ctx, T('A ridge of damp sand cut into 14 slices of equal mass, colored from left to right, on its way to the shape marked by the brass wire. Drag the gold knob to move or widen the target.', '湿った砂の山を、同じ質量の14枚に切って左から順に色を付け、真鍮の線で示した形へ運びます。金色のつまみをドラッグすると、目標の位置と幅が変わります。'), T('The plan as a graph: where the sand at each position ends up', '計画のグラフ：それぞれの位置の砂がどこへ行くか'), T(tx`Cost of the three plans when moving 1 unit of sand a distance \(r\) costs \(r^{${PP[v.pow]}}\)`, tx`単位量の砂を距離 \(r\) だけ運ぶ費用が \(r^{${PP[v.pow]}}\) のときの、三つの計画の費用`));
      st.anim?.stop(); st.bar.replaceChildren(); st.v = v;
      st.anim = L.animator(st.bar, (dt) => {
        if (dt <= 0) return true; let t = st.v.t + dt / (st.v.plan ? 9 : 4); if (st.rest) { st.rest -= dt; if (st.rest > 0) return true; st.rest = 0; t = 0; } if (t >= 1) { t = 1; st.rest = 1.2; }
        st.v = { ...st.v, t }; ctx.set('t', t, true); if (st.flat) sandFlat(st, st.v); else st.pose?.(st.v); return true;
      }, { autoplay: false, playLabel: T('Move the sand', '砂を運ぶ') });
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.58, maxH: 440, camera: ctx.host.clientWidth < 520 ? [0.8, -13.6, 5.6] : [0.8, -10.9, 4.6], target: [0, 0, 1.2], fov: 36,
        init(S) {
          st.flat = false; S.backdrop(); const TH = S.THREE;
          S.box([11.8, 3.5, 0.2], [0, 0, -0.1], { c: '#ffffff', map: woodTex(S, [176, 128, 84], [52, 42, 32]), rough: 0.5, coat: 0.3 }).receiveShadow = true;
          // a steel rule along the front edge, one long tick to the unit
          S.box([10.6, 0.34, 0.03], [0, -1.42, 0.015], { c: '#c7ccd1', metal: 0.92, rough: 0.35 }); const tk = []; for (let i = 0; i <= 100; i++) tk.push([[i / 10 - 5, -1.27, 0.032], [i / 10 - 5, i % 10 ? -1.33 : -1.44, 0.032]]); S.lines(tk, { c: '#23272c', opacity: 1, w: 1.1 }); L.seq(6, (i) => S.label(String(2 * i), [2 * i - 5, -1.62, 0.03], { small: true, align: 'middle', dy: 10 }));
          const grain = S.canvasTexture(256, 256, (a, b, x, y, z, i, j) => { const n = S.noise.noise3(i * 0.9, j * 0.9, 2), m = S.noise.noise3(i * 0.37, j * 0.37, 9), c = 196 + 52 * n + 22 * (m - 0.5); return [c, c, c]; }); grain.wrapT = TH.RepeatWrapping;
          const sand = S.mat('#ffffff', { map: grain, bumpMap: grain, bumpScale: 1.5, rough: 1, coat: 0 }); sand.vertexColors = true;
          // blocks of n columns: outer faces only, vertices rewritten in place
          const block = (count, n) => {
            const per = 4 * (n + 1) * 2 + 8, N = count * per, pos = new Float32Array(3 * N), nor = new Float32Array(3 * N), uv = new Float32Array(2 * N), col = new Float32Array(3 * N).fill(1), id = []; for (let i = 0; i < pos.length; i++) pos[i] = (i % 11) * 0.01;
            for (let b = 0; b < count; b++) { const o = b * per; for (let s = 0; s < 4; s++) for (let j = 0; j < n; j++) { const a = o + (s * (n + 1) + j) * 2; id.push(a, a + 2, a + 3, a, a + 3, a + 1); } const e = o + 8 * (n + 1); id.push(e, e + 1, e + 2, e, e + 2, e + 3, e + 4, e + 5, e + 6, e + 4, e + 6, e + 7); }
            const g = new TH.BufferGeometry(), at = (k, a, d) => g.setAttribute(k, new TH.BufferAttribute(a, d)); at('position', pos, 3); at('normal', nor, 3); at('uv', uv, 2); at('color', col, 3); g.setIndex(id);
            const m = new TH.Mesh(g, sand); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; S.add(m);
            m.fill = (b, xs, lo, hi, c) => {
              let k = b * per; const put = (x, y, z, nx, ny, nz, u, w) => { pos.set([x - 5, y, z], 3 * k); nor.set([nx, ny, nz], 3 * k); uv.set([u, w], 2 * k); col.set([c.r, c.g, c.b], 3 * k); k++; };
              const sl = (A, j) => { const a = Math.max(0, j - 1), q = Math.min(n, j + 1), d = Math.max(1e-4, xs[q] - xs[a]), s = L.clamp((A[q] - A[a]) / d, -6, 6), l = Math.hypot(1, s); return [-s / l, 1 / l]; };
              for (let j = 0; j <= n; j++) { put(xs[j], -HY, lo[j], 0, -1, 0, xs[j] / 2, lo[j] / 2); put(xs[j], -HY, hi[j], 0, -1, 0, xs[j] / 2, hi[j] / 2); }
              for (let j = 0; j <= n; j++) { const [a, z] = sl(hi, j); put(xs[j], -HY, hi[j], a, 0, z, xs[j] / 2, 0.3); put(xs[j], HY, hi[j], a, 0, z, xs[j] / 2, 0.3 + HY); }
              for (let j = 0; j <= n; j++) { put(xs[j], HY, hi[j], 0, 1, 0, xs[j] / 2, hi[j] / 2); put(xs[j], HY, lo[j], 0, 1, 0, xs[j] / 2, lo[j] / 2); }
              for (let j = 0; j <= n; j++) { put(xs[j], HY, lo[j], 0, 0, -1, xs[j] / 2, 0.8); put(xs[j], -HY, lo[j], 0, 0, -1, xs[j] / 2, 0.1); }
              for (const [j, s] of [[0, -1], [n, 1]]) [[HY, lo], [-HY, lo], [-HY, hi], [HY, hi]].forEach(([y, A], q, a) => { const [yy, AA] = s < 0 ? [y, A] : a[3 - q]; put(xs[j], yy, AA[j], s, 0, 0, yy / 2, AA[j] / 2); });
            };
            m.done = () => { for (const k of ['position', 'normal', 'uv', 'color']) g.attributes[k].needsUpdate = true; g.computeBoundingSphere(); S.invalidate(); }; return m;
          };
          st.sl = block(NS, NC); st.st = block(1, 140); const base = new TH.Color('#e0c48f'), dye = [new TH.Color('#2f6fae'), new TH.Color('#ecd39a'), new TH.Color('#c4502f')], cols = L.seq(NS, (k) => { const u = 2 * k / (NS - 1); return (u < 1 ? dye[0].clone().lerp(dye[1], u) : dye[1].clone().lerp(dye[2], u - 1)).multiplyScalar(k % 2 ? 1.12 : 0.9); });
          const brass = S.mat('#c9a14a', { metal: 0.92, rough: 0.26 }), wire = () => { const n = 240, k = 10, P = new Float32Array((n + 1) * k * 3), N = new Float32Array(P.length), id = []; for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = i * k + j, b = i * k + (j + 1) % k; id.push(a, b + k, b, a, a + k, b + k); } for (let i = 0; i < P.length; i++) P[i] = (i % 7) * 0.01; const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.BufferAttribute(P, 3)); g.setAttribute('normal', new TH.BufferAttribute(N, 3)); g.setIndex(id); const m = new TH.Mesh(g, brass); m.castShadow = true; m.frustumCulled = false; S.add(m); m.to = (f, y, r) => { for (let i = 0; i <= n; i++) { const x = 0.1 + 10.3 * i / n, d = 0.01, s = HZ * (f(x + d) - f(x - d)) / (2 * d), l = Math.hypot(1, s); for (let j = 0; j < k; j++) { const a = TAU * j / k, c = Math.cos(a), e = Math.sin(a), o = 3 * (i * k + j), nx = -c * s / l, nz = c / l; N.set([nx, e, nz], o); P.set([x - 5 + r * nx, y + r * e, HZ * f(x) + 0.03 + r * nz], o); } } g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; g.computeBoundingSphere(); }; return m; };
          st.wires = [wire(), wire()];
          st.knob = S.handle([0, 0, 0], { r: 0.13, plane: [[0, 1, 0], [0, -HY - 0.12, 0]], onDrag: (q) => { const two = st.v.two, w = L.clamp((two ? 0.625 : 1) * HZ / Math.max(0.2, q.z - 0.16), 0.9, 1.7), c = L.clamp(q.x + 5, 4.6, 8); ctx.set('w', w, true); ctx.set('c', c); return st.at?.(); } });
          st.at = () => { const { c, w, two } = st.v; return [c - 5, -HY - 0.12, HZ * (two ? 0.625 : 1) / w + 0.16]; };
          st.goal = (w) => { const g = M.target(w); st.wires[0].to(g, -HY - 0.12, 0.032); st.wires[1].to(g, HY + 0.12, 0.032); st.knob.at(st.at()); };
          st.pose = (w) => {
            const P = plansFor(st, w)[w.plan], xs = L.seq(141, (i) => 0.45 + 4.6 * i / 140);
            P.slices.forEach((c, k) => { const s = M.sliceAt(P, c, w.t), mid = (A) => L.seq(NC + 1, (j) => (A[Math.max(0, j - 1)] + A[Math.min(NC - 1, j)]) / 2), h = mid(s.h), b = mid(s.b); st.sl.fill(k, s.x, b.map((x) => HZ * x + s.z + 0.004), h.map((x, j) => HZ * (x + b[j]) + s.z + 0.004), cols[k]); });
            st.st.visible = w.plan === 2; if (w.plan === 2) { st.st.fill(0, xs, xs.map(() => 0.002), xs.map((x) => HZ * P.stay(x) + 0.003), base); st.st.done(); } st.sl.done();
          };
        },
        update(S, vv0) { const vv = { ...vv0, two: vv0.shape }; st.v = vv; st.goal(vv); st.pose(vv); sandSide(ctx, st, vv); },
        fallback(c, vv0) { const vv = { ...vv0, two: vv0.shape }; st.flat = true; st.v = vv; L.setText(st.cap1, T('A ridge of sand cut into 14 slices of equal mass, on its way to the shape outlined in gold.', '同じ質量の14枚に切った砂の山を、金色の線の形へ運びます。')); sandFlat(st, vv); sandSide(c, st, vv); },
      });
      if (!st.__v3 && !st.flat) sandSide(ctx, st, v);
    },
  };

  /* ---------- 2. factories and shops ---------- */
  const MF = 4, NSH = 5, UH = 0.17, CR = 0.46, CX = (j) => j - 2, CY = (i) => 1.5 - i;
  const EPS = [0, 0.1, 0.2, 0.35, 0.5, 0.75, 1, 1.4, 2, 2.6, 3.3, 4, 5];
  function planData(st, v) {
    st.F ||= M.FAC.map((p) => p.slice()); const key = JSON.stringify(st.F); if (st.fk !== key) { st.fk = key; st.c = M.costs(st.F, M.SHOP); st.curve = EPS.map((e) => { const R = M.solve(st.c, e); return [e, M.planCost(R.x, st.c), R.x.reduce((s, r) => s - r.reduce((a, z) => a + (z > 1e-12 ? z / 30 * Math.log(z / 30) : 0), 0), 0)]; }); st.ind = M.planCost(M.independent(M.SUP, M.DEM), st.c); }
    const e = v.eps; if (st.ek !== key + e) { st.ek = key + e; st.R = M.solve(st.c, e); } return { ...st.R, c: st.c };
  }
  const FC = ['c1', 'c2', 'c3', 'c4'], letter = (i) => 'ABCD'[i];
  function planSide(ctx, st, v) {
    const R = planData(st, v), z = M.planCost(R.x, R.c); st.g2.replaceChildren(); st.g3.replaceChildren();
    const f = L.fig(st.g2, { x: [0, 10], y: [0, 7.4], equal: true, axes: false, maxH: 300 });
    st.F.forEach((a, i) => M.SHOP.forEach((b, j) => { if (R.x[i][j] > 0.03) f.seg(a, b, { c: FC[i], w: 0.8 + 1.15 * R.x[i][j], op: 0.75, layer: 'under' }); }));
    M.SHOP.forEach((b, j) => { f.rect(b[0] - 0.2, b[1] - 0.2, 0.4, 0.4, { c: 'ink', fill: 'plate', fo: 1, w: 1.8 }); f.text(b[0], b[1], `${j + 1}`, { small: true, dy: 4 }); f.text(b[0], b[1], `−${M.DEM[j]}`, { small: true, c: 'muted', dx: 20, dy: 4 }); });
    st.F.forEach((a, i) => { f.text(a[0], a[1], `${letter(i)}  +${M.SUP[i]}`, { small: true, c: FC[i], dy: a[1] > 6.6 ? 24 : -14 }); f.handle(a[0], a[1], { c: FC[i], r: 8, bounds: [0.4, 9.6, 0.4, 7], label: T(`factory ${letter(i)}`, `工場 ${letter(i)}`), onDrag: (x, y) => { st.F[i] = [x, y]; ctx.redraw(); } }); });
    const top = Math.max(st.ind, ...st.curve.map((q) => q[1])), lo = st.curve[0][1], pad = Math.max(1, (top - lo) * 0.14), g = L.fig(st.g3, { x: [-0.12, 5.12], y: [lo - pad, top + pad], aspect: 0.46, maxH: 220, xlabel: tx`\(\varepsilon\)` });
    g.hline(st.ind, { c: 'muted', w: 1.3, dash: '5 4' }); g.line(st.curve.map((q) => [q[0], q[1]]), { c: 'c2', w: 2.6 }); g.dot(v.eps, z, { c: 'hl', r: 7 });
    st.leg.replaceChildren(); L.legend(st.leg, [...FC.map((c, i) => ({ c, label: T(`from ${letter(i)}`, `${letter(i)} から`) })), { c: 'c2', label: T('cost of the plan', '計画の費用') }, { c: 'muted', dash: true, label: T('shops share every factory alike', 'どの工場も店に同じ割合で送る場合') }]);
    const used = R.x.flat().filter((q) => q > 0.05).length;
    ctx.readout([{ k: T('total cost', '総費用'), v: fmt(z, 2), tone: 'key' }, { k: T('least possible', '最小の費用'), v: fmt(lo, 2), tone: 'good' }, { k: T('routes in use', '使う道の数'), v: `${used} / 20` }, ...(v.eps < 0.05 ? [{ k: T('proved by prices', '価格による下限'), v: fmt(M.SUP.reduce((s, a, i) => s + a * R.u[i], 0) + M.DEM.reduce((s, a, j) => s + a * R.v[j], 0), 2) }] : [])],
      v.eps < 0.05 ? T('The best plan ships whole crates along few routes, at most 4 + 5 − 1 = 8 of the 20.', '最良の計画は、箱を割らずに少ない道だけで運びます。20本のうち、多くても 4 + 5 − 1 = 8 本です。') : T('A little randomness spreads every shipment over all routes. The plan is smoother and cheaper to compute, and it costs more to carry out.', '少しでたらめさを加えると、荷がすべての道に広がります。計画はなめらかになって計算も楽になりますが、運ぶ費用は増えます。'));
  }
  function planFlat(st, v) {
    const R = planData(st, v); st.v3.replaceChildren(); const f = L.fig(st.v3, { x: [-1.2, 5.2], y: [-1.1, 4.4], equal: true, axes: false, maxH: 420 });
    R.x.forEach((r, i) => r.forEach((q, j) => { f.rect(j, 3 - i, 0.94, 0.94, { c: 'muted', w: 0.8, fill: 'c1', fo: 0.03 + 0.045 * R.c[i][j] }); const s = 0.86 * Math.sqrt(q / 9); if (q > 0.03) f.rect(j + 0.47 - s / 2, 3.47 - i - s / 2, s, s, { c: 'c2', fill: 'c2', fo: 0.8, w: 0 }); f.text(j + 0.47, 3.47 - i, q > 0.05 ? fmt(q, 1) : '', { small: true, dy: 4 }); }));
    M.SUP.forEach((s, i) => f.text(-0.4, 3.47 - i, `${letter(i)}  ${s}`, { small: true, dy: 4 })); M.DEM.forEach((s, j) => f.text(j + 0.47, -0.4, `${j + 1}: ${s}`, { small: true, dy: 4 }));
  }
  D['ot-plan'] = {
    three: true,
    render(ctx, v) {
      const st = frame3(ctx, v.tiles === 0 ? T('Rows are factories, columns are shops, and each stack is what one factory sends to one shop. The tiles are redder where a crate costs more to send.', '行が工場、列が店で、箱の山は一つの工場から一つの店へ送る量です。タイルは、1箱を送る費用が高いほど赤くなります。') : T(tx`Now a tile is redder the more its road costs beyond the prices, \(c_{ij}-u_i-v_j\). In the best plan every stack stands on a tile where this is zero.`, tx`タイルは、道の費用が価格の和をどれだけ上回るか \(c_{ij}-u_i-v_j\) を赤さで示します。最良の計画では、どの箱の山もこの値が0のタイルの上にあります。`), T('The same plan on the map. Drag a factory; a wider line carries more crates.', '同じ計画を地図で見た図。工場をドラッグできます。線が太いほど多くの箱を運びます。'), T(tx`Cost as the plan is made more random`, tx`計画をでたらめに近づけたときの費用`));
      st.v = v;
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.84, maxH: 520, camera: [2.6, -8.6, 6.9], target: [-0.95, -0.6, 0.1], fov: 38.5,
        init(S) {
          st.flat = false; S.backdrop(); const TH = S.THREE, bx = (a, b, c) => new TH.BoxGeometry(a, b, c);
          S.box([6.65, 5.3, 0.16], [-0.675, -0.5, -0.13], { c: '#ffffff', map: woodTex(S, [128, 90, 60], [44, 34, 24]), rough: 0.5, coat: 0.3 }).receiveShadow = true;
          st.tiles = inst(S, bx(0.94, 0.94, 0.05), S.mat('#ffffff', { rough: 0.6, coat: 0.2 }), 20).put(L.seq(20, (k) => [CX(k % 5), CY(Math.floor(k / 5)), -0.025])); const tc = new TH.Color(); st.tiles.setColorAt(0, tc);
          for (let k = 0; k < 20; k++) st.tiles.setColorAt(k, tc.set('#ffffff'));
          const plank = S.canvasTexture(128, 128, (a, b) => { const e = a < 0.09 || a > 0.91 || b < 0.14 || b > 0.86, gap = !e && ((b - 0.14) / 0.24) % 1 < 0.09, n = S.noise.fbm3(a * 3, b * 26, 4, 3), k = (e ? 1.04 : 0.93) * (gap ? 0.52 : 1) * (0.86 + 0.26 * n); return [214 * k, 170 * k, 112 * k]; });
          st.crates = inst(S, bx(1, 1, 1), S.mat('#ffffff', { map: plank, rough: 0.75, coat: 0.05 }), 220);
          // factories along the left edge
          const fx = -3.45, fy = L.seq(4, CY), roof = new TH.ExtrudeGeometry(new TH.Shape([[-0.45, 0], [0.45, 0], [0.45, 0.02], [0.15, 0.2], [0.15, 0.02], [-0.15, 0.2], [-0.15, 0.02], [-0.45, 0.2]].map((p) => new TH.Vector2(...p))), { depth: 0.6, bevelEnabled: false }).rotateX(PI / 2).translate(0, 0.3, 0), brickT = S.canvasTexture(128, 128, (a, b) => { const r = Math.floor(b * 14), u = (a * 9 + (r % 2) / 2) % 1, m = (b * 14) % 1 < 0.14 || u < 0.08, n = S.noise.noise3(Math.floor(a * 9 + (r % 2) / 2), r, 3); return m ? [196, 186, 172] : [158 + 30 * n, 82 + 20 * n, 62 + 14 * n]; });
          inst(S, bx(0.9, 0.6, 0.42), S.mat('#ffffff', { map: brickT, rough: 0.9, coat: 0 }), 4).put(fy.map((y) => [fx, y, 0.16])); inst(S, roof, S.mat('#5d666e', { metal: 0.4, rough: 0.5 }), 4).put(fy.map((y) => [fx, y, 0.37]));
          inst(S, new TH.CylinderGeometry(0.055, 0.075, 0.75, 24).rotateX(PI / 2), S.mat('#a85a43', { rough: 0.85, coat: 0 }), 4).put(fy.map((y) => [fx - 0.3, y + 0.42, 0.325])); inst(S, bx(0.13, 0.02, 0.14), S.mat('#2a3946', { rough: 0.15, coat: 0.8 }), 12).put(fy.flatMap((y) => [-0.28, 0, 0.28].map((d) => [fx + d, y - 0.305, 0.2])));
          // shops along the front edge: a plastered front, a glass window, a door, and a striped awning
          const sy = -2.75, sx = L.seq(5, CX); inst(S, bx(0.78, 0.5, 0.5), S.mat('#eee3cf', { rough: 0.85, coat: 0 }), 5).put(sx.map((x) => [x, sy, 0.2])); inst(S, bx(0.84, 0.56, 0.05), S.mat('#5d666e', { rough: 0.6 }), 5).put(sx.map((x) => [x, sy, 0.475]));
          inst(S, bx(0.4, 0.02, 0.22), S.mat('#2a3946', { rough: 0.12, coat: 0.9 }), 5).put(sx.map((x) => [x - 0.12, sy - 0.255, 0.14])); inst(S, bx(0.16, 0.02, 0.32), S.mat('#7a4b2c', { rough: 0.5 }), 5).put(sx.map((x) => [x + 0.24, sy - 0.255, 0.11]));
          const flap = bx(0.09, 0.25, 0.015).rotateX(0.5).translate(0, -0.36, 0.33); [['#f6f2e8', 1], ['#3f7a6b', 0]].forEach(([c, o]) => inst(S, flap, S.mat(c, { rough: 0.8, coat: 0 }), 25).put(sx.flatMap((x) => L.seq(o ? 4 : 5, (k) => [x - 0.36 + 0.18 * k + 0.09 * o, sy, 0]))));
          M.SUP.forEach((s, i) => S.label(T(`${letter(i)}: ${s} crates`, `${letter(i)}：${s}箱`), [fx - 0.74, CY(i), 0.1], { small: true, align: 'end', dy: 4, c: FC[i] })); M.DEM.forEach((s, j) => S.label(T(`${j + 1}: wants ${s}`, `${j + 1}：${s}箱`), [CX(j), -3.35, -0.3], { small: true, align: 'middle', dy: 14 }));
          st.num = L.seq(20, () => S.label('', [0, 0, 0], { small: true, align: 'middle', dy: -4 }));
          st.pose = (w) => {
            const R = planData(st, w), cr = [], pale = new TH.Color('#f2ead9'), red = new TH.Color('#c2452d');
            R.x.forEach((r, i) => r.forEach((q, j) => { const k = 5 * i + j, val = w.tiles ? Math.max(0, R.c[i][j] - R.u[i] - R.v[j]) / 5 : R.c[i][j] / 8.5; st.tiles.setColorAt(k, tc.copy(pale).lerp(red, L.clamp(val, 0, 1) * 0.85)); for (let h = 0; h < q - 0.02; h++) { const p = Math.min(1, q - h), t = 0.05 * Math.sin(7 * k + 3 * h); cr.push([CX(j), CY(i), (h + p / 2) * UH, CR, CR, p * UH - 0.004, t]); } st.num[k].show(q > 0.45); st.num[k].set([CX(j), CY(i), q * UH + 0.03], fmt(q, 1)); }));
            st.tiles.instanceColor.needsUpdate = true; st.crates.put(cr); S.invalidate();
          };
        },
        update(S, vv) { st.v = vv; st.pose(vv); planSide(ctx, st, vv); },
        fallback(c, vv) { st.flat = true; L.setText(st.cap1, T('Rows are factories, columns are shops. The area of each orange square is the number of crates sent; darker tiles cost more.', '行が工場、列が店です。橙の正方形の面積が送る箱の数で、濃いタイルほど費用が高くなります。')); planFlat(st, vv); planSide(c, st, vv); },
      });
      if (!st.__v3 && !st.flat) planSide(ctx, st, v);
    },
  };

  /* ---------- 3. bakeries and their streets ---------- */
  const BC = ['c1', 'c2', 'c3', 'c4'], RMAX = 6;
  function cityData(st, v) { st.Y ||= M.BAK.map((p) => p.slice()); const key = `${JSON.stringify(st.Y)}|${v.cap}|${v.dist}`; if (st.ck !== key) { st.ck = key; st.B = M.balance(st.Y, M.caps(v.cap / 100), v.dist === 0, RMAX); st.low = null; } return st.B; }
  function citySide(ctx, st, v) {
    const B = cityData(st, v), h = B.hist[v.rounds], pc = (x) => 100 * x; st.g2.replaceChildren(); st.g3.replaceChildren();
    const top = Math.max(55, ...B.hist[0].load.map(pc), ...B.cap.map(pc)) * 1.12, f = L.fig(st.g2, { x: [0.4, 4.6], y: [0, top], aspect: 0.58, maxH: 250, ticksX: L.seq(4, (j) => [j + 1, T(`bakery ${j + 1}`, `店${j + 1}`)]) });
    h.load.forEach((l, j) => { f.rect(j + 0.68, 0, 0.64, pc(l), { c: BC[j], fill: BC[j], fo: 0.7, w: 1.2 }); f.seg([j + 0.58, pc(B.cap[j])], [j + 1.42, pc(B.cap[j])], { c: 'ink', w: 2.6 }); f.text(j + 1, pc(Math.max(l, B.cap[j])), `${fmt(pc(l), 1)}%`, { small: true, dy: -7 }); });
    const off = B.hist.map((q) => pc(q.off)), g = L.fig(st.g3, { x: [-0.2, RMAX + 0.2], y: [0, Math.max(5, ...off) * 1.15], aspect: 0.46, maxH: 210, xlabel: T('rounds of price changes', '値段を変えた回数'), ticksX: L.seq(RMAX + 1, (k) => [k, String(k)]) });
    g.line(off.map((y, k) => [k, y]), { c: 'c2', w: 2.4 }); off.forEach((y, k) => g.dot(k, y, { c: k === v.rounds ? 'hl' : 'c2', r: k === v.rounds ? 7 : 4 }));
    st.leg.replaceChildren(); L.legend(st.leg, [...BC.map((c, j) => ({ c, kind: 'fill', label: T(`streets of bakery ${j + 1}`, `店${j + 1}の街区`) })), { c: 'ink', label: T('what the bakery can bake', '焼ける量') }]);
    st.low ??= M.dual(B, RMAX); const u = v.dist === 0 ? T(' km²', ' km²') : ' km';
    ctx.readout([{ k: T('customers in the wrong queue', '行き先を変えるべき客'), v: `${fmt(off[v.rounds], 1)}%`, tone: off[v.rounds] < 1 ? 'good' : 'warn' }, { k: T('mean cost of walking', '歩く費用の平均'), v: fmt(h.tot, 2) + u, tone: 'key' }, { k: T('least with full ovens', '定員を守るときの最小'), v: fmt(st.low, 2) + u }, { k: T('prices', '値段'), v: h.w.map((x) => fmt(x, 1)).join(', ') }],
      v.rounds === 0 ? T('Everybody walks to the nearest bakery, and some ovens are swamped while others stand idle.', '全員がいちばん近い店へ行くので、手が足りない店と暇な店が出ます。') : off[v.rounds] < 1 ? T('No plan that fills the ovens exactly makes people walk less: the prices prove it.', '定員をちょうど守る計画で、これより歩く費用が少ないものはありません。値段がその証明になっています。') : T('A crowded bakery raises its price until just enough customers go elsewhere, and the borders shift.', '混んだ店は、ちょうどよい数の客がほかへ行くまで値段を上げます。そのたびに境界が動きます。'));
  }
  function cityFlat(st, v) {
    const B = cityData(st, v), h = B.hist[v.rounds]; st.v3.replaceChildren(); const f = L.fig(st.v3, { x: [0, 10], y: [0, 10], equal: true, axes: false, maxH: 460 }), c = L.colours(), mx = Math.max(...M.CITY);
    f.raster((x, y) => { const i = Math.min(M.NB - 1, Math.floor(x / 10 * M.NB)), j = Math.min(M.NB - 1, Math.floor(y / 10 * M.NB)), k = j * M.NB + i, a = c[BC[h.own[k]]], s = 0.25 + 0.75 * M.CITY[k] / mx; return [0, 1, 2].map((q) => c.plate[q] + (a[q] - c.plate[q]) * s); }, { pixel: true });
    st.Y.forEach((p, j) => { f.dot(p[0], p[1], { c: 'ink', r: 7 }); f.text(p[0], p[1], String(j + 1), { dy: -12 }); });
  }
  D['ot-semidiscrete'] = {
    three: true,
    render(ctx, v) {
      const st = frame3(ctx, T('A town 10 km across, in 1936 blocks, taller where more people live, colored by the bakery they go to. Each bakery flies its price: the higher the gold knob, the dearer. Drag a knob to move its bakery.', '1936の街区からなる、一辺10 kmの町。人が多いところほど建物が高く、色は通うパン屋を示します。旗ざおが高い店ほど値段が高くなっています。金色のつまみをドラッグすると店が動きます。'), T('Share of the town that comes to each bakery, against what it can bake', '各店に来る人の割合と、焼ける量'), T('Share of customers who still have to be sent elsewhere (%)', 'まだほかの店へ回すべき客の割合（%）'));
      st.anim?.stop(); st.bar.replaceChildren(); st.v = v; let acc = 0;
      st.anim = L.animator(st.bar, (dt) => {
        if (dt <= 0) return true; acc += dt; if (acc < 0.9) return true; acc = 0; const r = st.v.rounds >= RMAX ? 0 : st.v.rounds + 1; st.v = { ...st.v, rounds: r }; ctx.set('rounds', r, true);
        if (st.flat) cityFlat(st, st.v); else st.pose?.(st.v); citySide(ctx, st, st.v); return r < RMAX;
      }, { autoplay: false, once: false, playLabel: T('Let prices adjust', '値段を動かす') });
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.86, maxH: 540, camera: [2.4, -11.6, 9.4], target: [0, -0.35, 0.2], fov: 39,
        init(S) {
          st.flat = false; S.backdrop(); const TH = S.THREE, bx = (a, b, c) => new TH.BoxGeometry(a, b, c), r = M.rng(77), cell = M.SIDE / M.NB;
          S.box([10.5, 10.5, 0.22], [0, 0, -0.125], { c: '#8d8a83', rough: 0.9, coat: 0 }).receiveShadow = true; S.box([10.7, 10.7, 0.16], [0, 0, -0.32], { c: '#6b4d35', rough: 0.55, coat: 0.3 });
          const N = M.NB ** 2, mx = Math.max(...M.CITY); st.hts = M.CITY.map((m) => (0.08 + 1.5 * m / mx) * (0.6 + 0.8 * r())); const wd = M.CITY.map(() => [cell * (0.66 + 0.18 * r()), cell * (0.66 + 0.18 * r()), 0.88 + 0.24 * r()]);
          st.town = inst(S, bx(1, 1, 1), S.mat('#ffffff', { rough: 0.7, coat: 0.08 }), N); const tc = new TH.Color(), pal = BC.map((c) => S.colour(c).clone().lerp(new TH.Color('#ffffff'), S.dark ? 0.12 : 0.3)); for (let i = 0; i < N; i++) st.town.setColorAt(i, tc.set('#ffffff'));
          st.shop = [inst(S, bx(0.62, 0.42, 0.4), S.mat('#f3ead8', { rough: 0.8, coat: 0 }), 4), inst(S, bx(0.68, 0.48, 0.05), S.mat('#7b4a2e', { rough: 0.6 }), 4), inst(S, bx(0.4, 0.02, 0.2), S.mat('#2a3946', { rough: 0.12, coat: 0.9 }), 4), inst(S, bx(0.62, 0.2, 0.02).rotateX(0.45), S.mat('#d8a03c', { rough: 0.7 }), 4)];
          st.pole = inst(S, new TH.CylinderGeometry(0.03, 0.03, 1, 18).rotateX(PI / 2), S.mat('#c5cad0', { metal: 0.95, rough: 0.25 }), 4); st.flag = L.seq(4, (j) => { const m = new TH.Mesh(bx(0.5, 0.015, 0.28), S.mat(BC[j], { rough: 0.7, coat: 0 })); m.castShadow = true; S.add(m); return m; }); st.tag = L.seq(4, (j) => S.label('', [0, 0, 0], { small: true, align: 'middle', dy: -10 }));
          const top = (w, j) => { const h = cityData(st, w).hist[w.rounds]; return 1.35 + 1.5 * Math.min(1, h.w[j] / (w.dist === 0 ? 14 : 3)); };
          st.knobs = L.seq(4, (j) => S.handle([0, 0, 1], { r: 0.13, plane: [[0, 0, 1], [0, 0, 1]], onDrag: (q) => { st.Y[j] = [L.clamp(q.x + 5, 0.5, 9.5), L.clamp(q.y + 5, 0.5, 9.5)]; st.pose(st.v); citySide(ctx, st, st.v); return st.kp(j); } })); st.kp = (j) => [st.Y[j][0] - 5, st.Y[j][1] - 5, top(st.v, j)];
          st.pose = (w) => {
            st.v = w; const h = cityData(st, w).hist[w.rounds], list = []; for (let i = 0; i < N; i++) { const p = M.blockAt(i), free = st.Y.some((y) => Math.abs(p[0] - y[0]) < 0.68 && p[1] - y[1] < 0.5 && p[1] - y[1] > -0.95), z = free ? 0.002 : st.hts[i]; list.push([p[0] - 5, p[1] - 5, z / 2 - 0.014, wd[i][0], wd[i][1], z]); st.town.setColorAt(i, tc.copy(pal[h.own[i]]).multiplyScalar(wd[i][2])); }
            st.town.put(list); st.town.instanceColor.needsUpdate = true; const Y = st.Y.map((y) => [y[0] - 5, y[1] - 5]);
            const q = 1.55; st.shop[0].put(Y.map(([x, y]) => [x, y, 0.2 * q - 0.014, q, q, q])); st.shop[1].put(Y.map(([x, y]) => [x, y, 0.42 * q, q, q, q])); st.shop[2].put(Y.map(([x, y]) => [x, y - 0.215 * q, 0.15 * q, q, q, q])); st.shop[3].put(Y.map(([x, y]) => [x, y - 0.3 * q, 0.31 * q, q, q, q]));
            st.pole.put(Y.map(([x, y], j) => { const z = top(w, j); return [x, y, (z + 0.68) / 2, 1, 1, z - 0.68]; })); Y.forEach(([x, y], j) => { const z = top(w, j); st.flag[j].position.set(x + 0.28, y, z - 0.28); st.knobs[j].at([x, y, z]); st.knobs[j].setPlane([0, 0, 1], [0, 0, z]); st.tag[j].set([x, y, z + 0.12], T(`${j + 1}: price ${fmt(h.w[j], 1)}`, `${j + 1}：値段 ${fmt(h.w[j], 1)}`)); }); S.invalidate();
          };
        },
        update(S, vv) { st.pose(vv); citySide(ctx, st, vv); },
        fallback(c, vv) { st.flat = true; st.v = vv; L.setText(st.cap1, T('A town 10 km across, seen from above: stronger color where more people live, colored by the bakery they go to.', '一辺10 kmの町を上から見た図。人が多いところほど色が強く、色は通うパン屋を示します。')); cityFlat(st, vv); citySide(c, st, vv); },
      });
      if (!st.__v3 && !st.flat) citySide(ctx, st, v);
    },
  };
})();
