'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, RAD = PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(a[0], a[1], a[2]), unit = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

  /* ---------------- models (no DOM) ----------------
   * Body frame in millimeters: x to the patient's left, y to the back, z up; the origin lies in the middle of the ventricles.
   * The heart is a solid given by signed distances. Its muscle is cut into 3 mm cubes; excitation runs through them by the
   * shortest travel time from the places where the conducting fibers deliver it. Every cube then follows the same action
   * potential, and the heart vector is the sum of the potential steps between neighboring cubes: D = -(sum of grad V) dv.
   * Times in ms, areas in mm2; MV turns mm2 of front into millivolts in a lead.
   */
  const W = unit([0.598, -0.487, -0.615]);                                  // long axis, from base to apex: left, forward and down
  const R = (() => { const a = [-0.45, -0.756, 0.3], k = dot(a, W); return unit(a.map((c, i) => c - k * W[i])); })();   // from the left ventricle toward the right one
  const Q = cross(W, R), B0 = [0, 1, 2].map((i) => -35 * W[i] - 6 * R[i]);    // Q points down and to the right; B0 is the middle of the base
  const heart = (x, y, z) => { const a = x - B0[0], b = y - B0[1], c = z - B0[2]; return [a * R[0] + b * R[1] + c * R[2], a * Q[0] + b * Q[1] + c * Q[2], a * W[0] + b * W[1] + c * W[2]]; };
  const body = (r, p, w) => [0, 1, 2].map((i) => B0[i] + r * R[i] + p * Q[i] + w * W[i]);
  const ell = (r, p, w, c, s) => { const a = (r - c[0]) / s[0], b = (p - c[1]) / s[1], d = (w - c[2]) / s[2], k = Math.hypot(a, b, d), g = Math.hypot(a / s[0], b / s[1], d / s[2]); return g < 1e-9 ? -Math.min(s[0], s[1], s[2]) : (k * (k - 1)) / g; };
  const cap = (q, a, b, r1, r2 = r1) => { const u = b[0] - a[0], v = b[1] - a[1], w = b[2] - a[2], x = q[0] - a[0], y = q[1] - a[1], z = q[2] - a[2], t = clamp((x * u + y * v + z * w) / (u * u + v * v + w * w), 0, 1); return Math.hypot(x - u * t, y - v * t, z - w * t) - lerp(r1, r2, t); };
  const smin = (a, b, k) => { const h = clamp(0.5 + (0.5 * (b - a)) / k, 0, 1); return lerp(b, a, h) - k * h * (1 - h); };
  const lvIn = (r, p, w) => ell(r, p, w, [0, 0, 14], [24.5, 24.5, 66]), lvOut = (r, p, w) => ell(r, p, w, [0, 0, 14], [34, 34, 74]);
  const rvIn = (r, p, w) => Math.min(ell(r, p, w, [24, 4, 10], [27, 38, 56]), cap([r, p, w], [34, -14, 14], [36, -34, -16], 13, 11.5)), RVT = 4;

  /* travel times: Dijkstra with quarter-millisecond buckets on the cubes of one chamber */
  const NEAR = []; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) if (a || b || c) NEAR.push([a, b, c, Math.hypot(a, b, c)]);
  function travel(g, seeds, speed) {
    const { n, h, list, id } = g, t = new Float32Array(n * n * n).fill(1e9), bk = [], step = NEAR.map(([a, b, c, l]) => [a + b * n + c * n * n, l * h]);
    const push = (s, m) => { const b = Math.floor(s * 4); (bk[b] ||= []).push(m); };
    for (const [q, s] of seeds) { let best = -1, bd = 1e9; for (const m of list) { const p = g.at[id[m]], d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2; if (d < bd) { bd = d; best = m; } } if (s < t[best]) { t[best] = s; push(s, best); } }
    for (let b = 0; b < bk.length; b++) { const q = bk[b]; if (!q) continue; for (let i = 0; i < q.length; i++) { const m = q[i], s = t[m]; if (Math.floor(s * 4) !== b) continue; for (const [d, l] of step) { const k = m + d; if (!g.cell[k]) continue; const u = s + l / speed(m, k); if (u < t[k] - 1e-6) { t[k] = u; push(u, k); } } } }
    return t;
  }
  const pairsOf = (g, ok) => { const { n, list } = g, out = []; for (const m of list) if (ok(m)) for (const [d, a] of [[1, 0], [n, 1], [n * n, 2]]) if (g.cell[m + d] && ok(m + d)) out.push(m, m + d, a); return out; };

  const SPEED = { wall: 0.475, layer: 1.375, blocked: [0, 0.54, 0.585] };               // mm/ms = m/s: inside the wall, along the inner layer fed by Purkinje fibers, and along that layer when its own bundle is cut (1 right, 2 left). With the right branch cut, the right face of the septum keeps the fast speed: the front reaches it through the wall and is still over with the left ventricle, as the narrow, early R wave of V6 asks
  let VG = null;
  function ventricles() {                                                   // the cubes of both ventricles, once
    if (VG) return VG; const h = 3, n = 56, o = -84, cell = new Uint8Array(n ** 3), id = new Int32Array(n ** 3).fill(-1), list = [], at = [], q = [];
    for (let k = 0; k < n; k++) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const p = [o + i * h, o + j * h, o + k * h], [r, s, w] = heart(...p); if (w < -18 || w > 92 || Math.abs(r) > 66 || Math.abs(s) > 58) continue;
      const li = lvIn(r, s, w); if (li < 0) continue; const ri = rvIn(r, s, w), outflow = s < -10 && w > -16; if (w < 0 && !outflow) continue; const lo = lvOut(r, s, w), t = lo < 0 && w >= 0 ? 1 : ri < 0 ? 0 : ri < RVT ? 2 : 0; if (!t) continue;
      const m = (k * n + j) * n + i; cell[m] = t; id[m] = list.length; list.push(m); at.push(p); q.push([r, s, w, li, lo, ri]);
    }
    const fast = new Uint8Array(n ** 3), A = new Float32Array(n ** 3);
    for (const m of list) {
      const [r, , w, li, lo, ri] = q[id[m]], rv = cell[m] === 2; if (li < 3.2 && li < ri && w > 3) fast[m] = 1; if (ri < 3.2 && ri < li && w > 3) fast[m] = 2;
      const septum = !rv && ri < 9 && r > 0, depth = rv ? clamp(ri / RVT, 0, 1) : clamp(li / Math.max(1, li - lo), 0, 1);
      A[m] = 305.5 - (rv ? 10 : 0) - 0.05 * (w - 40) - 25.4 * (septum ? 0.2 : 1) * depth;      // how long each cube stays excited at 60 beats a minute: longest under the inner surface
    }
    return (VG = { h, n, o, cell, id, list, at, q, fast, A, runs: {} });
  }
  const BLOCKS = ['none', 'right', 'left'];
  function activation(block = 0) {
    const g = ventricles(); if (g.runs[block]) return g.runs[block]; const seeds = [];
    if (block !== 2) seeds.push([body(25, 0, 25), 0], [body(8, -24, 35), 1], [body(6, 24, 24.6), 1]); if (block !== 1) seeds.push([body(49, 6, 35), 9.4]);
    const cut = block === 1 ? 2 : block === 2 ? 1 : 0, t = travel(g, seeds, (a, b) => (g.fast[a] && g.fast[a] === g.fast[b] ? (g.fast[a] === cut && !(block === 1 && g.cell[a] === 1 && g.cell[b] === 1) ? SPEED.blocked[block] : SPEED.layer) : SPEED.wall));
    const ok = (m) => t[m] < 1e8, list = g.list.filter(ok), s = list.map((m) => t[m]).sort((a, b) => a - b); let last = list[0]; for (const m of list) if (t[m] > t[last]) last = m;
    return (g.runs[block] = { t, list, pairs: pairsOf(g, ok), qrs: s[Math.floor(s.length * 0.995)], last: g.q[g.id[last]].slice(0, 3), seeds });
  }
  const TAU = 14;                                                           // ms, how sharply an action potential ends
  const ap = (u, a) => (u <= 0 ? 0 : (u < 3 ? u / 3 : 1) / (1 + Math.exp((u - a) / TAU)));
  // how the duration follows the beat: with the cube root of the time between beats, as Fridericia found for the QT interval
  const stretch = (hr) => Math.cbrt(60 / hr);
  const soften = (out, N) => { for (let k = 1; k < 4; k++) for (let pass = 0; pass < 2; pass++) { const c = out.map((r) => r[k]), e = (i) => c[clamp(i, 0, c.length - 1)]; for (let i = 0; i < N; i++) out[i][k] = (e(i - 2) + 4 * e(i - 1) + 6 * c[i] + 4 * e(i + 1) + e(i + 2)) / 16; } return out; };
  const vecRuns = {};
  function ventricleVector(block = 0, hr = 60) {                             // [t, Dx, Dy, Dz] in mm2, t from the first excited cube
    const key = block + '|' + hr; if (vecRuns[key]) return vecRuns[key]; const g = ventricles(), a = activation(block), v = new Float32Array(g.n ** 3), f = stretch(hr), out = [], end = 470 * Math.max(f, 0.75) + (block ? 60 : 0), h2 = g.h * g.h;
    for (let t = 0; t <= end; t += t < a.qrs + 30 ? 2 : 6) { for (const m of a.list) v[m] = ap(t - a.t[m], g.A[m] * f); const d = [0, 0, 0], p = a.pairs; for (let i = 0; i < p.length; i += 3) d[p[i + 2]] -= (v[p[i + 1]] - v[p[i]]) * h2; out.push([t, d[0], d[1], d[2]]); }
    // a cube takes a few milliseconds to be crossed, so its step is spread over the same time (binomial weights, 2.8 ms wide)
    return (vecRuns[key] = soften(out, out.findIndex((r, i) => i && r[0] - out[i - 1][0] > 2) - 4));
  }
  /* atria: two thin-walled bags behind and to the right of the base */
  const SA = [-62, 6, 50], AVN = [-36, 20, 16];
  const laIn = (x, y, z) => ell(x, y, z, [-20, 45, 36], [27, 19, 23]), raIn = (x, y, z) => ell(x, y, z, [-58, 14, 22], [19, 22, 28]);
  let AG = null;
  function atria() {
    if (AG) return AG; const h = 2.5, n = 56, off = [-92, -20, -22], cell = new Uint8Array(n ** 3), id = new Int32Array(n ** 3).fill(-1), list = [], at = [], TH = 2.6;
    for (let k = 0; k < n; k++) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const p = [off[0] + i * h, off[1] + j * h, off[2] + k * h], a = laIn(...p), b = raIn(...p); if (Math.min(a, b) > TH || (a < 0 || b < 0) && !(Math.abs(a - b) < TH && a < TH && b < TH)) continue; const w = heart(...p)[2]; if (w > -1) continue; const m = (k * n + j) * n + i; cell[m] = 1; id[m] = list.length; list.push(m); at.push(p); }
    const g = { h, n, off, cell, id, list, at }, t = travel(g, [[SA, 0]], () => ATRIA), ok = (m) => t[m] < 1e8, s = list.filter(ok).map((m) => t[m]).sort((a, b) => a - b); let av = 1e9, bd = 1e9; for (const m of list) if (ok(m)) { const p = at[id[m]], d = Math.hypot(p[0] - AVN[0], p[1] - AVN[1], p[2] - AVN[2]); if (d < bd) { bd = d; av = t[m]; } }
    return (AG = { ...g, t, list: list.filter(ok), pairs: pairsOf(g, ok), total: s[Math.floor(s.length * 0.995)], av });
  }
  const ATRIA = 1.15;                                                       // m/s
  let atVec = null;
  function atrialVector() { if (atVec) return atVec; const g = atria(), v = new Float32Array(g.n ** 3), out = []; for (let t = 0; t <= g.total + 16; t += 2) { for (const m of g.list) v[m] = clamp((t - g.t[m]) / 3, 0, 1); const d = [0, 0, 0], p = g.pairs; for (let i = 0; i < p.length; i += 3) d[p[i + 2]] -= (v[p[i + 1]] - v[p[i]]) * g.h * g.h; out.push([t, d[0], d[1], d[2]]); } return (atVec = soften(soften(out, out.length), out.length)); }
  const sampleVec = (a, t) => { if (t <= a[0][0] || t >= a[a.length - 1][0]) return [0, 0, 0]; let lo = 0, hi = a.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (a[m][0] <= t) lo = m; else hi = m; } const f = (t - a[lo][0]) / (a[hi][0] - a[lo][0]); return [1, 2, 3].map((k) => lerp(a[lo][k], a[hi][k], f)); };
  const meanOver = (a, t0, t1) => { const s = [0, 0, 0]; for (let i = 1; i < a.length; i++) if (a[i][0] > t0 && a[i][0] <= t1) for (let k = 0; k < 3; k++) s[k] += (a[i][0] - a[i - 1][0]) * a[i][k + 1]; return s.map((c) => c / (t1 - t0)); };
  // one constant for the whole page: the mean vector of the normal QRS is 0.45 mV, between the means measured in women (0.405) and men (0.499)
  let mvK = null; const MV = () => (mvK ??= 0.45 / len(meanOver(ventricleVector(0, 60), 0, activation(0).qrs)));
  const HV = 45;                                                            // ms, from the bundle of His to the first ventricular muscle
  function beat(o = {}) {
    const block = o.block ?? 0, hr = o.hr ?? 60, ah = o.ah ?? 80, a = atria(), rr = 60000 / hr, pr = a.av + ah + HV, V = ventricleVector(block, hr), P = atrialVector(), qrs = activation(block).qrs, k = MV();
    const at = (t) => { const p = sampleVec(P, t), v = sampleVec(V, t - pr); return [0, 1, 2].map((i) => k * (p[i] + v[i])); };
    let peak = 0; for (const c of V) if (c[0] > qrs + 60) peak = Math.max(peak, Math.hypot(c[1], c[2], c[3])); let te = 0; for (let i = V.length - 2, z = (c) => Math.hypot(c[1], c[2], c[3]); i > 0; i--) if (z(V[i]) > 0.05 * peak) { te = lerp(V[i][0], V[i + 1][0], (z(V[i]) - 0.05 * peak) / (z(V[i]) - z(V[i + 1]) || 1)); break; }
    const p99 = a.total; return { at, rr, pr, qrs, qt: te, p: p99, avArrive: a.av, his: a.av + ah, block, hr, ah };
  }
  /* leads: unit directions in the body; the limb leads by Einthoven's equilateral triangle, the chest leads from the middle of the heart to each electrode */
  const S3 = Math.sqrt(3) / 2;
  const LEADS = { I: [1, 0, 0], II: [0.5, 0, -S3], III: [-0.5, 0, -S3], aVR: [-0.75, 0, S3 / 2], aVL: [0.75, 0, S3 / 2], aVF: [0, 0, -S3] };
  const CHEST = { V1: [-20, -85, 25], V2: [25, -87, 25], V3: [50, -83, 5], V4: [80, -72, -15], V5: [110, -45, -15], V6: [125, 0, -15] };
  for (const k in CHEST) LEADS[k] = unit(CHEST[k]);
  const lead = (d, u) => dot(d, u);
  const turn = (d, deg) => { const c = Math.cos(deg * RAD), s = Math.sin(deg * RAD); return [c * d[0] + s * d[2], d[1], -s * d[0] + c * d[2]]; };   // clockwise as seen from the front, about the axis from chest to back
  const axisOf = (I, F) => Math.atan2((2 * F) / Math.sqrt(3), I) / RAD;       // degrees, from lead I and lead aVF
  const zone = (a) => (a >= -30 && a <= 90 ? 0 : a < -30 && a >= -90 ? 1 : a > 90 ? 2 : 3);
  const bazett = (qt, rr) => qt / Math.sqrt(rr / 1000), fridericia = (qt, rr) => qt / Math.cbrt(rr / 1000);
  // a flat front of area A (mm2) and potential step dV (mV) seen from distance r (mm) in a uniform medium
  const frontAt = (A, dV, r) => (dV * A) / (4 * PI * r * r);
  const M = { W, R, Q, B0, heart, body, lvIn, lvOut, rvIn, ventricles, activation, ventricleVector, atria, atrialVector, beat, LEADS, CHEST, lead, turn, axisOf, zone, bazett, fridericia, meanOver, sampleVec, MV, ap, stretch, frontAt, HV, SPEED, dot, len, unit };
  (window.LabModels = window.LabModels || {})['electrocardiogram'] = M;

  /* ---------------- solids for the scenes: signed distances, meshed once ---------------- */
  const ventSolid = (x, y, z) => { const [r, s, w] = heart(x, y, z), li = lvIn(r, s, w), lo = lvOut(r, s, w), ri = rvIn(r, s, w); return Math.max(Math.min(lo, ri - RVT), -li, Math.min(ri, 9) === ri ? -Math.max(ri, -lo) : -9, Math.min(-w, Math.max(s + 10, -16 - w))); };
  const path = (P) => (x, y, z) => { let d = 1e9; for (let i = 0; i + 1 < P.length; i++) d = Math.min(d, cap([x, y, z], P[i], P[i + 1], P[i][3], P[i + 1][3])); return d; };
  const spline = (P, n = 6) => { const out = [], at = (i) => P[clamp(i, 0, P.length - 1)]; for (let i = 0; i + 1 < P.length; i++) for (let k = 0; k < n; k++) { const t = k / n, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); out.push(b.map((_, q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t))); } out.push(P[P.length - 1].slice()); return out; };
  // great vessels as centerlines [x, y, z, radius of the channel]
  const AORTA = spline([[-15, 12, 24, 12], [-19, 9, 40, 15], [-27, 7, 62, 14], [-23, 14, 86, 13.5], [-4, 34, 97, 12.5], [14, 52, 84, 11.5], [18, 58, 60, 11], [15, 60, 20, 10.5], [8, 60, -30, 10], [4, 60, -62, 9.5]]);
  const PULM = spline([[-19, -9, 56, 12], [-12, -4, 66, 12.5], [2, 12, 75, 12], [6, 26, 74, 11]]), PL = spline([[6, 26, 74, 10], [26, 38, 74, 9], [48, 46, 68, 8]]), PR_ = spline([[4, 24, 72, 9.5], [-22, 34, 70, 9], [-52, 38, 64, 8], [-68, 40, 60, 7.5]]);
  const SVC = spline([[-58, 12, 98, 9.5], [-60, 10, 74, 9.5], [-60, 11, 46, 10]]), IVC = spline([[-54, 18, 4, 12], [-50, 22, -16, 11.5], [-46, 26, -40, 11.5]]);
  const PVS = [[[2, 52, 46, 6], [30, 60, 50, 5.5]], [[2, 54, 30, 6], [30, 64, 26, 5.5]], [[-40, 52, 42, 6], [-66, 58, 44, 5.5]], [[-40, 54, 28, 6], [-64, 62, 24, 5.5]]];
    const veins = PVS.map(path), laAll = (x, y, z) => smin(Math.min(laIn(x, y, z), cap([x, y, z], [2, 34, 40], [22, 14, 40], 8, 5)), Math.min(...veins.map((f) => f(x, y, z))), 5);
  const svcF = path(SVC), ivcF = path(IVC), raAll = (x, y, z) => smin(smin(raIn(x, y, z), cap([x, y, z], [-50, 4, 38], [-34, -10, 46], 9, 5), 6), Math.min(svcF(x, y, z), ivcF(x, y, z)), 7);
  const offVent = (x, y, z) => { const [r, s, w] = heart(x, y, z); return Math.min(lvOut(r, s, w), rvIn(r, s, w) - RVT, w > 60 ? 1e9 : 1e9); };
  const atriaSolid = (x, y, z) => { const a = laAll(x, y, z), b = raAll(x, y, z), w = heart(x, y, z)[2], inn = Math.min(a, b), wall = Math.abs(a - b) < 2.4 && a < 2.4 && b < 2.4 ? -Math.max(a, b) * 0 - 0.6 : 1e9; return Math.max(Math.min(Math.max(inn - 2.4, -inn - 1), wall), w + 0.4 > 0 ? w + 0.4 : -1e9, -offVent(x, y, z) - 1.5); };
  // vessels are drawn from the outside, cut square at their ends, with the blood showing there
  const ends = (...L2) => L2.map(([P, i]) => { const e = P[i ? P.length - 1 : 0], q = P[i ? P.length - 2 : 1]; return { c: e.slice(0, 3), n: unit([e[0] - q[0], e[1] - q[1], e[2] - q[2]]), r: e[3] }; });
  const square = (f, t, E) => (x, y, z) => { let d = f(x, y, z) - t; for (const e of E) { const a = x - e.c[0], b = y - e.c[1], c = z - e.c[2]; if (a * a + b * b + c * c < 900) d = Math.max(d, a * e.n[0] + b * e.n[1] + c * e.n[2]); } return d; };
  const ROOT = AORTA.slice(0, 15), pulmF = [PULM, PL, PR_].map(path), ENDS = { aorta: ends([AORTA, 1]), root: ends([ROOT, 1]), pulm: ends([PL, 1], [PR_, 1]), veins: ends([SVC, 0], [IVC, 1], ...PVS.map((P) => [P, 1])) };
  const aortaSolid = square(path(AORTA), 2, ENDS.aorta), rootSolid = square(path(ROOT), 2, ENDS.root), pulmSolid = square((x, y, z) => smin(pulmF[0](x, y, z), Math.min(pulmF[1](x, y, z), pulmF[2](x, y, z)), 4), 1.8, ENDS.pulm);

  /* surface nets on a grid of step h, then two Newton steps onto the surface */
  function mesh(f, lo, hi, h) {
    const n = lo.map((a, i) => Math.ceil((hi[i] - a) / h) + 1), [A, B, C] = n, F = new Float32Array(A * B * C), id = (i, j, k) => i + A * (j + B * k), P = (i, j, k) => [lo[0] + i * h, lo[1] + j * h, lo[2] + k * h], q = 4;
    for (let k = 0; k < C; k += q) for (let j = 0; j < B; j += q) for (let i = 0; i < A; i += q) { const c = f(...P(i + 1.5, j + 1.5, k + 1.5)), far = Math.abs(c) > q * h * 1.5; for (let c2 = k; c2 < Math.min(C, k + q); c2++) for (let b2 = j; b2 < Math.min(B, j + q); b2++) for (let a2 = i; a2 < Math.min(A, i + q); a2++) F[id(a2, b2, c2)] = far ? c : f(...P(a2, b2, c2)); }
    const vi = new Int32Array(A * B * C).fill(-1), pos = [], idx = [], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], v = new Float32Array(8);
    for (let k = 0; k < C - 1; k++) for (let j = 0; j < B - 1; j++) for (let i = 0; i < A - 1; i++) {
      let neg = 0; for (let c = 0; c < 8; c++) { v[c] = F[id(i + (c & 1), j + ((c >> 1) & 1), k + (c >> 2))]; if (v[c] < 0) neg++; } if (neg === 0 || neg === 8) continue;
      let x = 0, y = 0, z = 0, m = 0; for (const [a, b] of E) if (v[a] < 0 !== v[b] < 0) { const t = v[a] / (v[a] - v[b]); x += (a & 1) + t * ((b & 1) - (a & 1)); y += ((a >> 1) & 1) + t * (((b >> 1) & 1) - ((a >> 1) & 1)); z += (a >> 2) + t * ((b >> 2) - (a >> 2)); m++; }
      vi[id(i, j, k)] = pos.length / 3; pos.push(lo[0] + (i + x / m) * h, lo[1] + (j + y / m) * h, lo[2] + (k + z / m) * h);
    }
    const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) idx.push(a, c, b, a, d, c); else idx.push(a, b, c, a, c, d); };
    for (let k = 1; k < C - 1; k++) for (let j = 1; j < B - 1; j++) for (let i = 1; i < A - 1; i++) { const s = F[id(i, j, k)] < 0;
      if (s !== F[id(i + 1, j, k)] < 0) quad(vi[id(i, j - 1, k - 1)], vi[id(i, j, k - 1)], vi[id(i, j, k)], vi[id(i, j - 1, k)], !s);
      if (s !== F[id(i, j + 1, k)] < 0) quad(vi[id(i - 1, j, k - 1)], vi[id(i, j, k - 1)], vi[id(i, j, k)], vi[id(i - 1, j, k)], s);
      if (s !== F[id(i, j, k + 1)] < 0) quad(vi[id(i - 1, j - 1, k)], vi[id(i, j - 1, k)], vi[id(i, j, k)], vi[id(i - 1, j, k)], !s); }
    const e = 0.4; for (let m = 0; m < pos.length; m += 3) for (let it = 0; it < 2; it++) { const p = [pos[m], pos[m + 1], pos[m + 2]], d = f(...p), g = [0, 1, 2].map((a) => { const u = p.slice(); u[a] += e; return (f(...u) - d) / e; }), l2 = dot(g, g); if (l2 < 0.2) break; const s = clamp(d / l2, -0.6 * h, 0.6 * h); for (let a = 0; a < 3; a++) pos[m + a] -= s * g[a]; }
    // even out the grid pattern along cut edges: pairs of a smoothing step and a slightly larger step back, which keep the size
    const N = pos.length / 3, sum = new Float32Array(3 * N), num = new Uint16Array(N); for (let it = 0; it < 10; it++) { sum.fill(0); num.fill(0); for (let i = 0; i < idx.length; i += 3) for (let e2 = 0; e2 < 3; e2++) { const p = idx[i + e2], q = idx[i + ((e2 + 1) % 3)]; for (let a = 0; a < 3; a++) sum[3 * p + a] += pos[3 * q + a]; num[p]++; } const w = it % 2 ? -0.53 : 0.5; for (let i = 0; i < N; i++) if (num[i]) for (let a = 0; a < 3; a++) pos[3 * i + a] += w * (sum[3 * i + a] / num[i] - pos[3 * i + a]); }
    return { pos, idx };
  }
  const U = 0.05;                                                           // scene units per millimeter
  const CUT = { n: unit([0.6, -0.42, 0.68]), c: [0, 5, -1] }, beyond = (p) => (p[0] - CUT.c[0]) * CUT.n[0] + (p[1] - CUT.c[1]) * CUT.n[1] + (p[2] - CUT.c[2]) * CUT.n[2];
  const BOX = { vent: [[-62, -66, -52], [62, 54, 74]], atria: [[-86, -20, -30], [34, 72, 84]], aorta: [[-46, -12, -70], [36, 78, 114]], root: [[-46, -12, 10], [36, 78, 114]], pulm: [[-80, -26, 40], [56, 58, 94]] };
  const solids = {};
  function solid(name, cut) { const key = name + (cut ? 1 : 0); if (solids[key]) return solids[key]; const f0 = { vent: ventSolid, atria: atriaSolid, aorta: aortaSolid, root: rootSolid, pulm: pulmSolid }[name], f = cut ? (x, y, z) => -smin(-f0(x, y, z), -beyond([x, y, z]), 2.2) : f0; return (solids[key] = mesh(f, ...BOX[name], name === 'vent' ? (cut ? 1.6 : 2.2) : name === 'atria' ? 1.7 : 2.6)); }
  function meshOf(S, g, m) { const TH = S.THREE, b = new TH.BufferGeometry(), p = new Float32Array(m.pos.length); for (let i = 0; i < p.length; i++) p[i] = m.pos[i] * U; b.setAttribute('position', new TH.BufferAttribute(p, 3)); b.setIndex(m.idx); b.computeVertexNormals(); const o = new TH.Mesh(b, g); o.castShadow = o.receiveShadow = true; return o; }
  // for every vertex of the ventricles: when it is excited and for how long, from the nearest cubes
  function vertexTimes(m, block) { const key = 't' + block; if (m[key]) return m[key]; const g = ventricles(), a = activation(block), n = m.pos.length / 3, t = new Float32Array(n), A = new Float32Array(n); for (let i = 0; i < n; i++) { const c = [0, 1, 2].map((k) => Math.round((m.pos[3 * i + k] - g.o) / g.h)); let w = 0, st = 0, sa = 0; for (let R0 = 1; R0 < 4 && !w; R0++) for (let z = -R0; z <= R0; z++) for (let y = -R0; y <= R0; y++) for (let x = -R0; x <= R0; x++) { const q = ((c[2] + z) * g.n + c[1] + y) * g.n + c[0] + x; if (!g.cell[q] || a.t[q] > 1e8) continue; const d = (g.o + (c[0] + x) * g.h - m.pos[3 * i]) ** 2 + (g.o + (c[1] + y) * g.h - m.pos[3 * i + 1]) ** 2 + (g.o + (c[2] + z) * g.h - m.pos[3 * i + 2]) ** 2, k = 1 / (d * d + 2); w += k; st += k * a.t[q]; sa += k * g.A[q]; } t[i] = w ? st / w : 0; A[i] = w ? sa / w : 300; } return (m[key] = { t, A }); }
  // atria: travel time from the sinus node, straight from the cubes
  function atrialTimes(m) { if (m.ta) return m.ta; const g = atria(), n = m.pos.length / 3, t = new Float32Array(n); for (let i = 0; i < n; i++) { const p = [0, 1, 2].map((k) => m.pos[3 * i + k]); let b = 1e9, bt = 200; const c = p.map((x, k) => Math.round((x - g.off[k]) / g.h)); for (let z = -3; z <= 3; z++) for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) { const i0 = c[0] + x, j0 = c[1] + y, k0 = c[2] + z; if (i0 < 0 || j0 < 0 || k0 < 0 || i0 >= g.n || j0 >= g.n || k0 >= g.n) continue; const q = (k0 * g.n + j0) * g.n + i0; if (!g.cell[q] || g.t[q] > 1e8) continue; const d = x * x + y * y + z * z; if (d < b) { b = d; bt = g.t[q]; } } t[i] = b < 1e9 ? bt : 1e6; } return (m.ta = t); }
  const paint = (S, o, fn) => { const g = o.geometry, n = g.attributes.position.count; let c = g.attributes.color; if (!c) { c = new S.THREE.BufferAttribute(new Float32Array(3 * n), 3); g.setAttribute('color', c); } const a = c.array; for (let i = 0; i < n; i++) { const f = clamp(fn(i), 0, 1), r = o.rest, h = o.lit; a[3 * i] = lerp(r.r, h.r, f); a[3 * i + 1] = lerp(r.g, h.g, f); a[3 * i + 2] = lerp(r.b, h.b, f); } c.needsUpdate = true; };

  /* the heart as an object: cut or whole, painted by the state of its cells */
  function buildHeart(S, st, o = {}) {
    const TH = S.THREE, g = new TH.Group(), col = (c) => new TH.Color(c); st.hv = meshOf(S, S.mat('#ffffff', { vertexColors: true, rough: 0.55, coat: 0.3, coatRough: 0.4 }), solid('vent', o.cut)); st.hv.rest = col('#8b2f2a'); st.hv.lit = col('#ffc24a'); st.vm = solid('vent', o.cut);
    st.ha = meshOf(S, S.mat('#ffffff', { vertexColors: true, rough: 0.45, coat: 0.45, coatRough: 0.25 }), solid('atria', o.cut)); st.ha.rest = col('#a8574c'); st.ha.lit = col('#ffc24a'); st.am = solid('atria', o.cut);
    g.add(st.hv, st.ha); const stub = (e, c) => { const m = new TH.Mesh(new TH.CircleGeometry(e.r * U, 36), S.mat(c, { rough: 0.25, coat: 0.8 })); m.position.set(...e.c.map((x, k) => (x + 0.35 * e.n[k]) * U)); m.quaternion.setFromUnitVectors(new TH.Vector3(0, 0, 1), new TH.Vector3(...e.n)); g.add(m); };
    // the opened heart keeps only the root of the aorta, so that the atria can be seen
    g.add(meshOf(S, S.mat('#d79a88', { rough: 0.4, coat: 0.5 }), solid(o.cut ? 'root' : 'aorta'))); ENDS[o.cut ? 'root' : 'aorta'].forEach((e) => stub(e, '#a8231c')); if (!o.cut) { g.add(meshOf(S, S.mat('#a9acc4', { rough: 0.4, coat: 0.5 }), solid('pulm'))); ENDS.pulm.forEach((e) => stub(e, '#4a3a63')); }
    // coronary arteries: in the groove between the ventricles, front and back, and round the base
    const surf = (dirW, side) => { const out = []; for (let w = dirW[0]; w <= dirW[1]; w += 4) { let best = null; for (let a = 0; a < 180; a += 1) { const f = a * RAD * side, c = Math.cos(f), s = Math.sin(f); let r = 60; for (let k = 0; k < 40; k++) { const d = Math.min(lvOut(r * c, r * s, w), rvIn(r * c, r * s, w) - RVT); if (Math.abs(d) < 0.05) break; r -= d * 0.8; } if (lvOut(r * c, r * s, w) < rvIn(r * c, r * s, w) - RVT) { best = [r * c, r * s, w]; break; } } if (best) { const l = Math.hypot(best[0], best[1]); out.push(body(best[0] * (1 + 1 / l), best[1] * (1 + 1 / l), w)); } } return out; };
    for (const [w, side] of [[[8, 78], -1], [[8, 70], 1]]) { const P = surf(w, side).filter((p) => !o.cut || beyond(p) < -1); if (P.length > 4) { const c = new TH.CatmullRomCurve3(P.map((p) => new TH.Vector3(p[0] * U, p[1] * U, p[2] * U))), m = new TH.Mesh(new TH.TubeGeometry(c, 60, 1.5 * U, 10), S.mat('#c8412f', { rough: 0.3, coat: 0.7 })); m.castShadow = true; g.add(m); } }
    st.paintHeart = (t, B) => { const V = vertexTimes(st.vm, B.block), f = stretch(B.hr), ta = atrialTimes(st.am), u = t - B.pr; paint(S, st.hv, (i) => { const x = u - V.t[i]; return x <= 0 ? 0 : (x < 3 ? x / 3 : 1) / (1 + Math.exp((x - V.A[i] * f) / TAU)); }); paint(S, st.ha, (i) => { const x = t - ta[i]; return x <= 0 ? 0 : (x < 3 ? x / 3 : 1) / (1 + Math.exp((x - 170 * f) / 18)); }); S.invalidate(); };
    return g;
  }

  /* ---------------- shared drawing ---------------- */
  const P3 = (p) => [p[0] * U, p[1] * U, p[2] * U], ORIGIN = [0, 0, 0], MVL = 62;       // millimeters of arrow per millivolt
  const angleOf = (d) => Math.atan2(-d[2], d[0]) / RAD, mv = (x, d = 2) => fmt(Math.abs(x) < 0.5 * 10 ** -d ? 0 : x, d);
  const onTop = (S, a) => { a.traverse((m) => { if (m.isMesh) { m.material.depthTest = false; m.material.transparent = true; m.renderOrder = 20; m.castShadow = false; } }); return a; };
  const trace = (B, u, t0, t1, n) => L.seq(n + 1, (i) => { const t = lerp(t0, t1, i / n); return [t, dot(B.at(t), u)]; });
  const tidy = (d, eps = 0.012) => (len(d) < eps ? [0, 0, 0] : d);
  // electrocardiograph paper: one small square is 40 ms by 0.1 mV, one large square five of them
  function paper(f, x0, x1, y0, y1, sx = 0.04) { for (let i = Math.ceil(x0 / sx - 1e-6); i * sx <= x1 + 1e-9; i++) f.seg([i * sx, y0], [i * sx, y1], { c: 'c2', w: i % 5 ? 0.5 : 1, op: i % 5 ? 0.22 : 0.42, layer: 'under' }); for (let j = Math.ceil(y0 / 0.1 - 1e-6); j * 0.1 <= y1 + 1e-9; j++) f.seg([x0, j * 0.1], [x1, j * 0.1], { c: 'c2', w: j % 5 ? 0.5 : 1, op: j % 5 ? 0.22 : 0.42, layer: 'under' }); }
  const columns = (ctx, st, n) => { ctx.host.replaceChildren(); st.frame = L.h('div', '', ctx.host); const row = L.h('div', 'lab-row is-wide', st.frame); st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row); st.cap = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1); st.caps = []; st.figs = []; for (let i = 0; i < n; i++) { st.caps.push(L.h('p', 'lab-cap', st.c2)); st.figs.push(L.h('div', '', st.c2)); } st.bar = L.h('div', '', st.frame); st.leg = L.h('div', '', st.frame); };
  const HEARTVIEW = { camera: [8.0, -14.6, 9.4], target: [-0.3, 0.3, 0.35], fov: 32 };
  const ring = (S, c, u, v, r, o) => S.polyline(L.seq(97, (i) => { const a = (2 * PI * i) / 96; return [0, 1, 2].map((k) => c[k] + r * (Math.cos(a) * u[k] + Math.sin(a) * v[k])); }), o);

  /* ================= 1. a front makes a vector, a lead takes its shadow ================= */
  const dirOf = (plane, a) => (plane ? [Math.cos(a * RAD), -Math.sin(a * RAD), 0] : [Math.cos(a * RAD), 0, -Math.sin(a * RAD)]);
  const flat = (plane, d) => (plane ? [d[0], -d[1]] : [d[0], -d[2]]);          // coordinates in the plane: toward the left, and toward the feet or the chest
  const NAMED = [[['I', 0], ['II', 60], ['aVF', 90], ['III', 120], ['aVL', -30], ['aVR', -150]], Object.keys(CHEST).map((k) => [k, Math.atan2(-CHEST[k][1], CHEST[k][0]) / RAD])];
  const nearLead = (plane, a) => { let b = null, bd = 11; for (const [k, x] of NAMED[plane]) { const d = Math.abs(((a - x + 540) % 360) - 180); if (d < bd) { bd = d; b = k; } } return b; };
  const excited = (B, t) => { const a = activation(B.block); let n = 0; for (const m of a.list) if (a.t[m] <= t - B.pr) n++; return n / a.list.length; };
  D['ecg-vector'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, B = (st.B = beat({ hr: 60 })), u = dirOf(v.plane, v.a), END = 640; st.anim?.stop();
      if (!st.frame || !st.frame.isConnected) columns(ctx, st, 2);
      st.v = v; L.setText(st.cap, T('The heart cut open, seen from above and to the left of the chest, with excited muscle in gold. The arrow is the heart vector. The ring lies in the plane of the leads; drag the ball on it, the electrode, to look from another side. The great vessels are cut short, the arrow is enlarged, and the ring is drawn close to the heart instead of on the skin.', '切り開いた心臓を、胸の左上から見ています。興奮した筋肉は金色です。矢印は心臓ベクトルです。輪は誘導の面にあり、その上の球が電極です。球をドラッグすると、別の側から見られます。大きな血管は短く切ってあります。矢印は拡大してあり、輪は皮膚の上ではなく、心臓の近くに描いています。'));
      L.setText(st.caps[0], v.plane ? T('The path of the tip of the vector in the horizontal plane, seen from the feet: left of the body on the right, chest at the top. The dashed line points to the electrode.', '水平面でのベクトルの先端の道筋です。足の側から見ていて、右が体の左側、上が胸です。破線は電極の方向です。') : T('The path of the tip of the vector in the frontal plane, seen from the front: left of the body on the right. The dashed line points to the electrode.', '前額面でのベクトルの先端の道筋です。正面から見ていて、右が体の左側です。破線は電極の方向です。'));
      L.setText(st.caps[1], T('The shadow of the vector on that line, over one beat: the trace this electrode draws. Drag the gold point through the beat.', '破線の上に落ちるベクトルの影を、1 拍にわたって描いたものです。これがこの電極の描く波形です。金色の点をドラッグすると、拍の中を移動できます。'));
      st.figs[0].replaceChildren(); st.figs[1].replaceChildren();
      const loop = (t0, t1) => L.seq(Math.round((t1 - t0) / 2) + 1, (i) => { const [x, y] = flat(v.plane, B.at(t0 + 2 * i)); return [x, v.plane ? y : -y]; });
      const f = (st.f = L.fig(st.figs[0], { x: [-1.35, 1.75], y: [-1.45, 1.15], equal: true, maxH: 300, xlabel: T('toward the left (mV)', '左向き（mV）') })), [ux, uy0] = flat(v.plane, u), uy = v.plane ? uy0 : -uy0;
      f.seg([0, 0], [ux * 1.9, uy * 1.9], { c: 'muted', w: 1.6, dash: '6 5' }); f.line(loop(0, B.p + 8), { c: 'c3', w: 2 }); f.line(loop(B.pr, B.pr + B.qrs + 8), { c: 'c2', w: 2.4 }); f.line(loop(B.pr + B.qrs + 8, B.pr + B.qt + 30), { c: 'c1', w: 2 });
      const tr = trace(B, u, 0, END, 320), g = (st.g = L.fig(st.figs[1], { x: [0, END], y: [-1.8, 1.8], aspect: 0.5, maxH: 230, xlabel: T('time (ms)', '時間（ms）'), ylabel: 'mV' })); g.line(tr.filter((p) => p[0] <= B.pr + 1), { c: 'c3', w: 2.2 }); g.line(tr.filter((p) => p[0] >= B.pr - 1 && p[0] <= B.pr + B.qrs + 9), { c: 'c2', w: 2.4 }); g.line(tr.filter((p) => p[0] >= B.pr + B.qrs + 7), { c: 'c1', w: 2.2 });
      for (const [s, x, y] of [['P', 50, 0.42], ['QRS', B.pr + 42, -1.62], ['T', B.pr + 312, 0.62]]) g.text(x, y, s, { small: true, layer: 'main' });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c3', label: T('P: the atria are being excited', 'P：心房が興奮していく') }, { c: 'c2', label: T('QRS: the ventricles are being excited', 'QRS：心室が興奮していく') }, { c: 'c1', label: T('T: the ventricles recover', 'T：心室が回復する') }]);
      const name = nearLead(v.plane, v.a);
      st.show = (t) => {
        const d = tidy(B.at(t)), x = dot(d, u), [px, py0] = flat(v.plane, d), py = v.plane ? py0 : -py0, s = px * ux + py * uy, un = Math.hypot(ux, uy) || 1; st.t = t; f.clear('over'); g.clear('over'); if (len(d) > 0) { f.arrow([0, 0], [px, py], { c: 'hl', w: 3, layer: 'over' }); f.seg([px, py], [(s * ux) / un, (s * uy) / un], { c: 'hl', w: 1.2, dash: '3 3', layer: 'over' }); } f.dot(ux * 1.02, uy * 1.02, { c: 'ink', r: 6 }); f.text(ux * 1.02, uy * 1.02, name ? name : T('electrode', '電極'), { small: true, dx: uy > 0.9 ? 16 : 0, dy: uy > 0.9 ? 4 : uy < -0.6 ? 20 : -11, anchor: uy > 0.9 ? 'start' : 'middle' });
        g.handle(t, x, { c: 'hl', axis: 'x', bounds: [0, 600, -2, 2], label: T('time in the beat', '拍の中の時刻'), onDrag: (q) => ctx.set('t', Math.round(clamp(q, 0, 600) / 2) * 2) });
        const phase = t < B.p + 4 ? T('the atria are being excited', '心房が興奮していく') : t < B.pr ? T('the signal waits in the AV node', '信号が房室結節で待っている') : t < B.pr + B.qrs ? T('the ventricles are being excited', '心室が興奮していく') : len(d) < 0.1 ? (t < B.pr + 200 ? T('all of the ventricles are excited', '心室全体が興奮している') : T('rest', '休止')) : T('the ventricles recover', '心室が回復する');
        ctx.readout([{ k: T('now', '現在'), v: phase }, { k: T('lead reads', '誘導の読み'), v: tx`\(${mv(x)}\ \mathrm{mV}\)`, tone: 'key' }, { k: T('length of the vector', 'ベクトルの長さ'), v: tx`\(${mv(len(d))}\ \mathrm{mV}\)` }, { k: T('net front', '正味の前線'), v: tx`\(${fmt(len(d) / MV() / 100, 1)}\ \mathrm{cm^2}\)` }, { k: T('ventricles excited', '興奮した心室'), v: tx`\(${fmt(100 * excited(B, t), 0)}\%\)` }],
          len(d) < 0.1 && t > B.pr + B.qrs && t < B.pr + 200 ? T('Every cell of the ventricles is excited, so there is no front and no vector, and every lead is flat. The heart is at its busiest while the trace shows almost nothing.', '心室のすべての細胞が興奮しているので、前線もベクトルもなく、どの誘導も平らです。波形がほとんど何も示さないこの時期に、心臓は最も激しく働いています。')
            : Math.abs(x) < 0.12 * len(d) && len(d) > 0.3 ? T('The vector is at right angles to this lead, so the lead misses it. Another electrode sees it in full.', 'ベクトルがこの誘導と直角なので、この誘導にはほとんど写りません。別の電極からははっきり見えます。') : name ? T(`This direction is close to lead ${name}. The trace rises while the vector points toward the electrode and falls while it points away.`, `この方向は ${name} 誘導に近い方向です。ベクトルが電極の方を向く間は波形が上がり、反対を向く間は下がります。`) : T('The trace rises while the vector points toward the electrode and falls while it points away.', 'ベクトルが電極の方を向く間は波形が上がり、反対を向く間は下がります。'));
        st.scene?.(t, d);
      };
      if (!st.play) { st.play = L.h('div', '', st.bar); } st.play.replaceChildren(); st.anim = L.animator(st.play, (dt, t, lab) => { const x = Math.min(600, t * 120); st.show(x); if (lab) lab.textContent = `${Math.round(x)} ms`; if (x >= 600) return false; }, { autoplay: false, once: true, initialT: v.t / 120, playLabel: T('Play one beat, slowed 8 times', '1 拍を 8 分の 1 の速さで再生') });
      st.show(v.t);
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.98, maxH: 600, ...HEARTVIEW, label: T('3D model of a human heart cut open, with the wave of excitation and the heart vector. Drag to rotate.', '切り開いたヒトの心臓の 3D 模型。興奮の波と心臓ベクトルを示します。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; S.backdrop(); S.add(buildHeart(S, st, { cut: true })); st.arrow = onTop(S, S.arrow([0, 0, 0], [1, 0, 0], { c: '#1f5fd0', r: 0.11, head: 0.62 })); st.path = S.polyline([[0, 0, 0], [0, 0, 1e-3]], { c: 'ink', w: 1.6, opacity: 0.55 }); st.lg = [];
          st.ring = S.polyline([[0, 0, 0], [0, 0, 1e-3]], { c: 'muted', w: 2, opacity: 0.8 }); st.ray = S.polyline([[0, 0, 0], [0, 0, 1e-3]], { c: 'ink', w: 1.8, opacity: 0.75 });
          st.names = L.seq(6, () => S.label('', [0, 0, 0], { small: true, align: 'middle', c: 'muted' })); const RR = 4.2; st.RR = RR;
          st.h = S.handle([RR, 0, 0], { plane: [[0, 1, 0], [0, 0, 0]], c: 'hl', label: T('electrode', '電極'), onDrag: (p) => { const w = st.v, a = w.plane ? Math.atan2(-p.y, p.x) : Math.atan2(-p.z, p.x), k = Math.round(a / RAD / 5) * 5; ctx.set('a', k); const q = dirOf(w.plane, k); return new S.THREE.Vector3(q[0] * RR, q[1] * RR, q[2] * RR); } });
          S.label(T('left ventricle', '左心室'), P3([66, 6, 24]), { small: true, to: P3(body(-30, -4, 34)) }); S.label(T('right ventricle', '右心室'), P3([-22, -78, -34]), { small: true, align: 'middle', to: P3(body(50, 14, 34)) }); S.label(T('atria', '心房'), P3([-88, 0, 62]), { small: true, align: 'middle', to: P3([-62, 4, 40]) });
        },
        update(S, w) {
          const pl = w.plane; st.h.setPlane(pl ? [0, 0, 1] : [0, 1, 0], [0, 0, 0]); const e = dirOf(pl, w.a), RR = st.RR; st.h.at(e.map((c) => c * RR)); st.ring.update(L.seq(97, (i) => dirOf(pl, i * 3.75).map((c) => c * RR))); st.ray.update([[0, 0, 0], e.map((c) => c * RR)]);
          st.names.forEach((n, i) => { const [k, a] = NAMED[pl][i], q = dirOf(pl, a).map((c) => c * RR * 1.12); n.set(q, k); });
          st.scene = (t, d) => { st.paintHeart(t, st.B); st.arrow.set([0, 0, 0], d.map((c) => c * MVL * U)); }; st.scene(st.t, tidy(st.B.at(st.t)));
        },
        fallback(c, w) { st.flat = true; st.scene = null; L.setText(st.cap, T('The heart vector at this moment, with the path of its tip through the QRS. The dashed line points to the electrode.', 'この瞬間の心臓ベクトルと、QRS のあいだにその先端が描く道筋です。破線は電極の方向です。')); st.v3.replaceChildren(); const k = L.fig(st.v3, { x: [-1.35, 1.75], y: [-1.45, 1.15], equal: true, maxH: 420 }); k.line(loop(B.pr, B.pr + B.qrs + 8), { c: 'c2', w: 2.6 }); const d = B.at(w.t), [x, y] = flat(w.plane, d); k.arrow([0, 0], [x, w.plane ? y : -y], { c: 'hl', w: 3 }); k.seg([0, 0], [ux * 1.9, uy * 1.9], { c: 'muted', dash: '6 5' }); },
      });
    },
  };

  /* ================= 2. three electrodes, a triangle, and the axis ================= */
  // a trunk by its horizontal sections, blended with neck and shoulders; adult male proportions
  const trunk = (x, y, z) => { const k = [[-230, 158, 104], [-150, 146, 100], [-60, 152, 110], [30, 164, 116], [90, 160, 104], [135, 120, 82], [165, 70, 66]]; let i = 0; while (i < k.length - 2 && z > k[i + 1][0]) i++; const f = clamp((z - k[i][0]) / (k[i + 1][0] - k[i][0]), 0, 1), s = f * f * (3 - 2 * f), a = lerp(k[i][1], k[i + 1][1], s), b = lerp(k[i][2], k[i + 1][2], s), e = 2.5, yc = 22; const q = Math.pow(Math.pow(Math.abs(x) / a, e) + Math.pow(Math.abs(y - yc) / b, e), 1 / e), side = (q - 1) * Math.min(a, b); return Math.max(side, z - 172); };
  const torso = (x, y, z) => { let d = trunk(x, y, z); const ax = Math.abs(x); d = smin(d, cap([ax, y, z], [40, 34, 150], [186, 32, 122], 44, 50), 34); d = smin(d, cap([ax, y, z], [190, 32, 118], [232, 30, -40], 50, 42), 12); d = smin(d, cap([x, y, z], [0, 30, 150], [0, 24, 250], 60, 56), 26); d = smin(d, ell(ax, y, z, [72, -58, 44], [74, 34, 56]), 26); return Math.max(d, -228 - z, z - 226, ax * 0.96 + z * 0.28 - 246 > -400 ? cap([ax, y, z], [232, 30, -40], [232, 30, -41], 0) * 0 - 400 : -400, -(z + 20) - (ax > 176 ? 0 : 1e9)); };
  let TORSO = null; const torsoMesh = () => (TORSO ??= mesh(torso, [-300, -110, -240], [300, 160, 240], 9));
  const skinAt = (dir, from = [0, 0, 0]) => { let s = 10; for (let i = 0; i < 80; i++) { const p = from.map((c, k) => c + s * dir[k]), d = torso(...p); if (Math.abs(d) < 0.3) break; s -= d * 0.8; } return from.map((c, k) => c + s * dir[k]); };
  const netArea = (B, u, rot) => { const a = meanOver(ventricleVector(B.block, B.hr), 0, B.qrs), k = MV(); return dot(turn(a.map((c) => c * k), rot), u) * B.qrs; };   // mV ms under the QRS
  const ZONES = [['normal axis', '正常軸', 'good'], ['left axis deviation', '左軸偏位', 'warn'], ['right axis deviation', '右軸偏位', 'warn'], ['extreme axis', '高度の軸偏位', 'warn']];
  D['ecg-leads'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, B = (st.B = beat({ hr: 60 })), end = 660; if (!st.frame || !st.frame.isConnected) columns(ctx, st, 2); st.v = v;
      const I = netArea(B, LEADS.I, v.rot), F = netArea(B, LEADS.aVF, v.rot), ax = axisOf(I, F), z = zone(ax), Dm = turn(meanOver(ventricleVector(0, 60), 0, B.qrs).map((c) => c * MV()), v.rot), names = v.view ? Object.keys(CHEST) : ['I', 'aVR', 'II', 'aVL', 'III', 'aVF'];
      L.setText(st.cap, T('Limb electrodes on the shoulders and the hip, chest electrodes in their standard places, and the heart at its true size inside. The blue arrow is the mean vector of the QRS, enlarged. The triangle joins the three limb electrodes as Einthoven idealized them, with equal sides.', '四肢の電極を両肩と腰に、胸の電極を標準の位置に置き、中の心臓は実際の大きさです。青い矢印は QRS の平均ベクトルで、拡大してあります。三角形は 3 つの四肢電極を、アイントホーフェンの理想化に従って等しい辺で結んだものです。'));
      L.setText(st.caps[0], T('The six limb leads as directions in the frontal plane. The green sector is the normal range of the axis, from −30 to 90 degrees. Drag the gold point to turn the heart.', '前額面での 6 つの肢誘導の方向です。緑の扇形は軸の正常範囲で、−30 度から 90 度です。金色の点をドラッグすると心臓が回ります。'));
      L.setText(st.caps[1], v.view ? T('The six chest leads. A small square is 40 ms by 0.1 mV. The upward wave grows from V1 to V6 and the downward one shrinks.', '6 つの胸部誘導です。小さなマスは 40 ms × 0.1 mV です。V1 から V6 へ、上向きの波が大きくなり、下向きの波が小さくなります。') : T('The six limb leads. A small square is 40 ms by 0.1 mV. At every instant lead I plus lead III equals lead II.', '6 つの肢誘導です。小さなマスは 40 ms × 0.1 mV です。どの瞬間にも、I 誘導と III 誘導の和は II 誘導に等しくなります。'));
      st.figs.forEach((q) => q.replaceChildren());
      const f = L.fig(st.figs[0], { x: [-1.5, 1.5], y: [-1.32, 1.32], equal: true, axes: false, maxH: 300 }), pt = (a, r) => [r * Math.cos(a * RAD), -r * Math.sin(a * RAD)]; f.poly([[0, 0], ...L.seq(41, (i) => pt(-30 + 3 * i, 1))], { c: 'c3', fill: 'c3', fo: 0.2, w: 0.5 }); f.circle(0, 0, 1, { c: 'grid', w: 1.4 });
      for (const [k, a] of NAMED[0]) { f.seg(pt(a + 180, 1), pt(a, 1), { c: 'muted', w: 1, op: 0.7 }); const [x, y] = pt(a, 1.17); f.text(x, y, k, { small: true, dy: 4, layer: 'main' }); }
      const [hx, hy] = pt(ax, 0.86); f.arrow([0, 0], [hx * 0.97, hy * 0.97], { c: 'c1', w: 4 }); f.handle(hx, hy, { c: 'hl', label: T('axis of the QRS', 'QRS の軸'), bounds: [-1.3, 1.3, -1.3, 1.3], onDrag: (x, y) => { let a = Math.atan2(-y, x) / RAD - st.ax0; a = ((a + 540) % 360) - 180; ctx.set('rot', clamp(Math.round(a / 5) * 5, -90, 90)); } }); st.ax0 = axisOf(netArea(B, LEADS.I, 0), netArea(B, LEADS.aVF, 0));
      const wd = 0.72, g = L.fig(st.figs[1], { x: [0, 3 * wd], y: [-3.8, 1.8], aspect: (5.6 / 0.1) / ((3 * wd) / 0.04), axes: false, maxH: 480 }); paper(g, 0, 3 * wd, -3.8, 1.8);
      names.forEach((k, i) => { const col = v.view ? i % 3 : i >> 1, row = v.view ? Math.floor(i / 3) : i % 2, x0 = col * wd, y0 = -2.6 * row, u = LEADS[k]; const P = []; for (let t = 0; t <= end; t += 4) P.push([x0 + 0.03 + t / 1000, y0 + dot(turn(B.at(t), v.rot), u)]); g.line(P, { c: 'ink', w: 1.7 }); g.text(x0 + 0.06, y0 + 1.42, k, { anchor: 'start', layer: 'main' }); });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('mean QRS vector', 'QRS の平均ベクトル') }, { c: 'c3', kind: 'fill', label: T('normal axis', '正常軸') }]);
      ctx.readout([{ k: T('axis', '軸'), v: tx`\(${fmt(ax, 1)}^\circ\)`, tone: 'key' }, { k: T('reading', '判定'), v: T(ZONES[z][0], ZONES[z][1]), tone: ZONES[z][2] }, { k: T('net area in I, aVF', 'I、aVF の正味の面積'), v: tx`\(${fmt(I, 1)},\ ${fmt(F, 1)}\ \mathrm{mV\,ms}\)` }, { k: T('without the factor', '係数を忘れると'), v: tx`\(${fmt(Math.atan2(F, I) / RAD, 1)}^\circ\)` }],
        z ? T('Only the direction of the heart has changed here. In practice a shifted axis can also come from thicker muscle or a changed path of excitation, so the axis says where to look, not what is wrong.', 'ここで変えたのは心臓の向きだけです。実際には、厚くなった筋肉や興奮の経路の変化でも軸がずれるので、軸は原因そのものではなく、どこを調べるかを教えます。') : T('Lead aVF is only 0.87 times as long as lead I in the triangle, so the axis needs the factor two over root three before the arctangent.', '三角形の中で aVF 誘導は I 誘導の 0.87 倍の長さしかないので、逆正接を取る前に 2 / √3 を掛ける必要があります。'.replace('2 / √3', tx`\(2/\sqrt3\)`)));
      L.view3d(ctx, v, {
        host: st.v3, aspect: 1.02, maxH: 620, camera: [5, -47, 6], target: [0, 1, 0.2], fov: 32, label: T('3D model of a trunk with ECG electrodes and the heart inside. Drag to rotate.', '心電図の電極をつけた胴体と、中の心臓の 3D 模型。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; S.backdrop(); const TH = S.THREE, sk = meshOf(S, S.mat(S.dark ? '#dc9f7c' : '#b06a45', { opacity: S.dark ? 0.32 : 0.42, rough: 0.6, coat: 0.15, side: TH.FrontSide }), torsoMesh()); sk.castShadow = false; sk.renderOrder = 5; S.add(sk);
          const spin = (st.spin = new TH.Group()); spin.add(buildHeart(S, st, { cut: false })); S.add(spin); st.paintHeart(B.pr + 34, B); st.arrow = onTop(S, S.arrow([0, 0, 0], [1, 0, 0], { c: '#1f5fd0', r: 0.2, head: 1.1 }));
          const el = [['RA', skinAt(unit([-186, -70, 118]))], ['LA', skinAt(unit([186, -70, 118]))], ['LL', skinAt(unit([92, -60, -196]))]]; st.tri = []; 
          const pad = (p, c, r) => { const e = 1, d = torso(...p), n = unit([0, 1, 2].map((a) => { const q = p.slice(); q[a] += e; return torso(...q) - d; })), m = new TH.Mesh(new TH.CylinderGeometry(r, r * 1.08, 0.32, 28), S.mat(c, { rough: 0.35, coat: 0.7 })), b = new TH.Mesh(new TH.SphereGeometry(r * 0.4, 18, 12), S.mat('#d5d9dd', { metal: 0.9, rough: 0.25 })); const o = new TH.Group(); o.add(m, b); b.position.y = 0.26; o.position.set(...P3(p.map((x, k) => x + 1.5 * n[k]))); o.quaternion.setFromUnitVectors(new TH.Vector3(0, 1, 0), new TH.Vector3(...n)); o.renderOrder = 8; S.add(o); return o; };
          st.pads = { limb: el.map(([, p]) => pad(p, '#e8e4da', 0.72)), chest: Object.keys(CHEST).map((k, i) => pad(skinAt(LEADS[k]), ['#c0392b', '#d9b21c', '#3a8a4f', '#7a5234', '#2b2b2b', '#6c4aa0'][i], 0.5)) };
          st.lb = { limb: el.map(([k, p]) => S.label(k, P3([p[0] * 1.02, p[1] - 14, p[2] + 16]), { align: 'middle' })), chest: Object.keys(CHEST).map((k) => { const p = skinAt(LEADS[k]); return S.label(k, P3([p[0], p[1] - 10, p[2] - 28]), { small: true, align: 'middle' }); }) };
          const A = [-150, -112, 88], Bq = [150, -112, 88], C = [0, -112, 88 - 300 * S3]; st.triL = S.polyline([A, Bq, C, A].map(P3), { c: 'ink', w: 2.2, opacity: 0.8 }); st.triN = [['I', [0, -112, 100]], ['II', [-92, -112, -46]], ['III', [92, -112, -46]]].map(([k, p]) => S.label(k, P3(p), { align: 'middle' }));
        },
        update(S, w) { const lm = !w.view; st.pads.limb.forEach((o) => (o.visible = true)); st.lb.limb.forEach((o) => o.show(true)); st.pads.chest.forEach((o) => (o.visible = !lm)); st.lb.chest.forEach((o) => o.show(!lm)); st.triL.visible = lm; st.triN.forEach((o) => o.show(lm)); st.spin.rotation.set(0, w.rot * RAD, 0); const Dq = turn(meanOver(ventricleVector(0, 60), 0, st.B.qrs).map((c) => c * MV()), w.rot); st.arrow.set([0, 0, 0], Dq.map((c) => c * 250 * U)); S.invalidate(); },
        fallback() { st.flat = true; L.setText(st.cap, T('Einthoven’s triangle: the three limb electrodes at its corners and the mean vector of the QRS in the middle. RA is the right arm, LA the left arm and LL the left leg.', 'アイントホーフェンの三角形です。3 つの四肢の電極を頂点に、QRS の平均ベクトルを中央に描いています。RA は右腕、LA は左腕、LL は左脚です。')); st.v3.replaceChildren(); const k = L.fig(st.v3, { x: [-1.4, 1.4], y: [-1.5, 1], equal: true, axes: false, maxH: 420 }), A = [-1, 0.7], Bq = [1, 0.7], C = [0, 0.7 - 2 * S3]; k.poly([A, Bq, C], { c: 'muted', w: 2 }); for (const [s, p] of [['RA', A], ['LA', Bq], ['LL', C]]) { k.dot(p[0], p[1], { c: 'ink', r: 5 }); k.text(p[0], p[1], s, { dy: p[1] > 0 ? -10 : 20 }); } const c = [0, 0.7 - (2 * S3) / 3], e = pt(ax, 0.55); k.arrow(c, [c[0] + e[0], c[1] + e[1]], { c: 'c1', w: 4 }); },
      });
    },
  };

  /* ================= 3. the path of the beat ================= */
  // the conducting system as centerlines with the time the signal enters and leaves each one, as fractions of the stages
  const onLV = (a, w, k = 0.985) => { const r = 24.5 * Math.sqrt(Math.max(0, 1 - ((w - 14) / 66) ** 2)) * k; return body(r * Math.cos(a), r * Math.sin(a), w); };
  const onRV = (a, w, k = 0.96) => { let r = 60; const c = Math.cos(a), s = Math.sin(a); for (let i = 0; i < 60; i++) { const d = rvIn(r * c, r * s, w); if (Math.abs(d) < 0.05) break; r -= 0.7 * d; } return body(r * c * k, r * s * k, w); };
  let NET = null;
  function wires() {
    if (NET) return NET; const out = [], add = (P, r0, r1, a, b, side = 0) => out.push({ P: spline(P, 5), r0, r1, a, b, side }), septum = (w) => body(24.0, 0, w), rs = (w) => body(35.5, 2, w);
    // stage 0: sinus node to AV node over the inside of the right atrium; 1: AV node; 2: bundle, branches and fibers
    add([SA, [-52, -4, 40], [-42, 2, 26], AVN], 1.2, 1.1, 0, 1, 10); add([SA, [-66, 16, 38], [-56, 30, 24], AVN], 1.2, 1.1, 0, 1, 10); add([SA, [-44, 22, 52], [-37, 26, 34], AVN], 1.2, 1.1, 0, 1, 10); add([SA, [-40, 24, 56], [-20, 28, 57], [2, 36, 54]], 1.2, 0.8, 0, 1.4, 10);
    const top = body(20, 2, -4), split = body(27, 1, 8); add([AVN, top, split], 1.9, 1.7, 0, 0.18, 5);
    add([split, septum(16), onLV(0, 24)], 1.7, 1.4, 0.18, 0.34, 1); add([split, rs(18), rs(34), body(37, 5, 50), body(47, 7, 48), body(50.5, 6, 37)], 1.5, 1.0, 0.18, 0.95, 2);
    const fan = (a0, w0, list, side, t0, f) => { for (const [a, w, t] of list) { const P = L.seq(5, (i) => f(lerp(a0, a, i / 4) + 0.09 * Math.sin(i * 2.1 + w), lerp(w0, w, i / 4))); add(P, side === 2 ? 0.75 : 0.95, 0.4, t0, t, side); } };
    fan(0, 24, [[-0.75, 40, 0.75], [-1.5, 46, 0.86], [-2.3, 40, 0.98], [-1.0, 60, 0.9], [-2.0, 64, 1.0], [-1.4, 24, 0.95]], 1, 0.34, onLV); fan(0, 24, [[0.8, 38, 0.75], [1.6, 44, 0.86], [2.4, 40, 0.98], [1.0, 60, 0.9], [2.1, 62, 1.0], [1.4, 22, 0.95]], 1, 0.34, onLV); fan(0, 24, [[0.05, 46, 0.7], [0.1, 66, 0.9], [-0.35, 34, 0.7]], 1, 0.34, onLV); fan(3.1, 50, [[2.6, 34, 1.05], [3.6, 32, 1.05]], 1, 0.98, onLV);
    fan(0.12, 37, [[0.55, 26, 1.1], [-0.4, 28, 1.1], [0.5, 44, 1.08], [-0.45, 42, 1.08], [0.1, 18, 1.12]], 2, 0.95, onRV); return (NET = out);
  }
  function wireMesh(S) {                                               // all fibers in one mesh, each vertex knowing its place on the path
    const TH = S.THREE, pos = [], idx = [], meta = [], K = 7; for (const w of wires()) { const P = w.P, n = P.length; let N = null, base = pos.length / 3; for (let i = 0; i < n; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], t = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]); N = N ? unit(N.map((c, k) => c - dot(N, t) * t[k])) : unit(cross(t, Math.abs(t[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])); const Bn = cross(t, N), u = i / (n - 1), r = lerp(w.r0, w.r1, u); for (let j = 0; j < K; j++) { const f = (2 * PI * j) / K; pos.push(...[0, 1, 2].map((k) => (P[i][k] + r * (Math.cos(f) * N[k] + Math.sin(f) * Bn[k])) * U)); meta.push([w.side, lerp(w.a, w.b, u)]); } if (i) for (let j = 0; j < K; j++) { const p = base + (i - 1) * K + j, q = base + (i - 1) * K + ((j + 1) % K); idx.push(p, q, p + K, q, q + K, p + K); } } }
    const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.BufferAttribute(new Float32Array(pos), 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new TH.Mesh(g, S.mat('#ffffff', { vertexColors: true, rough: 0.4, coat: 0.6 })); m.rest = new TH.Color('#f1e6bd'); m.lit = new TH.Color('#2f7bff'); m.meta = meta; return m;
  }
  const qtLine = (block) => { const a = beat({ hr: 60, block }).qt, b = beat({ hr: 150, block }).qt, f = stretch(150), k = (a - b) / (1 - f); return (hr) => a - k * (1 - stretch(hr)); };
  const PRMAX = 0.2;                                                        // s, the usual upper limit of the PR interval
  D['ecg-timing'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, B = (st.B = beat({ hr: v.hr, ah: v.ah, block: v.block })), N0 = beat({ hr: v.hr, ah: v.ah }); st.anim?.stop(); if (!st.frame || !st.frame.isConnected) columns(ctx, st, 3); st.v = v;
      const wrap = (t, u) => { let s = 0; for (let k = -1; k < 2; k++) { const x = (t % B.rr) + k * B.rr; if (x >= 0) s += dot(B.at(x), u); } return s; };
      L.setText(st.cap, T('The conducting system inside the opened heart: the sinus node at the top of the right atrium, the AV node at its floor, the bundle that crosses into the septum, its two branches and the fibers that spread them. The signal is blue and excited muscle is gold. The fibers are drawn thicker than they are, and their fine branching is schematic.', '切り開いた心臓の中の刺激伝導系です。右心房の上の洞結節、その底の房室結節、中隔へ渡る束、2 本の脚、それを広げる線維を示しています。信号は青、興奮した筋肉は金色です。線維は実際より太く描き、細かい枝分かれは模式的です。'));
      L.setText(st.caps[0], T('Lead II on moving paper, 25 mm for each second. Drag the gold point to change the delay in the AV node.', '毎秒 25 mm で動く紙に描いた II 誘導です。金色の点をドラッグすると、房室結節での遅れが変わります。'));
      L.setText(st.caps[1], T('One beat in V1, over the right side of the heart, and in V6, over the left. The pale line is the beat without a block.', '心臓の右側にある V1 と、左側にある V6 での 1 拍です。薄い線はブロックがないときの拍です。'));
      L.setText(st.caps[2], T('The same QT interval corrected in two ways, for this heart at every rate. The action potentials shorten as the cube root of the time between beats, but the 80 ms or so of excitation does not, so neither correction is flat. Bazett’s drifts far more.', 'この心臓の QT 間隔を、各心拍数で 2 通りに補正したものです。活動電位は拍の間隔の立方根に従って短くなりますが、興奮にかかる約 80 ms は短くならないので、どちらの補正も一定にはなりません。ずれはバゼットの方がずっと大きくなります。'));
      st.figs.forEach((q) => q.replaceChildren()); const X1 = 2.4, f = (st.f = L.fig(st.figs[0], { x: [0, X1], y: [-0.7, 1.9], aspect: (2.6 / 0.1) / (X1 / 0.04), axes: false, maxH: 300 })); paper(f, 0, X1, -0.7, 1.9); f.line(L.seq(601, (i) => { const t = (X1 * i) / 600; return [t, wrap(t * 1000, LEADS.II)]; }), { c: 'ink', w: 1.8 });
      const br = (a, b, y, s, c) => { f.seg([a, y], [b, y], { c, w: 2 }); f.seg([a, y - 0.05], [a, y + 0.05], { c, w: 2 }); f.seg([b, y - 0.05], [b, y + 0.05], { c, w: 2 }); f.text((a + b) / 2, y, s, { small: true, dy: 15, layer: 'main' }); }; br(0, B.pr / 1000, -0.28, 'PR', 'c3'); br(B.pr / 1000, (B.pr + B.qt) / 1000, -0.42, 'QT', 'c1'); br(B.pr / 1000, (B.pr + B.qrs) / 1000, 1.62, 'QRS', 'c2');
      f.handle(B.pr / 1000, 0, { c: 'hl', axis: 'x', bounds: [0.1, 0.5, -1, 2], label: T('delay in the AV node', '房室結節での遅れ'), onDrag: (x) => ctx.set('ah', clamp(Math.round((x * 1000 - B.avArrive - HV) / 5) * 5, 50, 300)) });
      const wd = 0.72, g = L.fig(st.figs[1], { x: [0, 2 * wd], y: [-1.8, 1.7], aspect: (3.5 / 0.1) / ((2 * wd) / 0.04), axes: false, maxH: 330 }); paper(g, 0, 2 * wd, -1.8, 1.7); ['V1', 'V6'].forEach((k, i) => { const t0 = B.pr - 60, x0 = i * wd + 0.02, line = (b, o) => { const P = []; for (let t = t0; t <= t0 + 670 && t < t0 + b.rr - 20; t += 3) P.push([x0 + (t - t0) / 1000, dot(b.at(t), LEADS[k])]); g.line(P, o); }; if (v.block) line(N0, { c: 'muted', w: 1.5, op: 0.55 }); line(B, { c: 'ink', w: 1.9 }); g.text(x0 + 0.04, 1.36, k, { anchor: 'start', layer: 'main' }); });
      const h = L.fig(st.figs[2], { x: [40, 150], y: [340, 540], aspect: 0.42, maxH: 190, xlabel: T('heart rate (beats per minute)', '心拍数（毎分）'), ylabel: T('corrected QT (ms)', '補正 QT（ms）') }), qtAt = qtLine(v.block), cv = (fn) => L.seq(56, (i) => { const r = 40 + 2 * i; return [r, fn(qtAt(r), 60000 / r)]; }).filter((p) => p[1] < 540); h.line(cv(bazett), { c: 'c2', w: 2.4 }); h.line(cv(fridericia), { c: 'c1', w: 2.4 }); h.hline(450, { c: 'muted', dash: '5 4' }); h.text(v.block ? 148 : 42, 450, T('450, upper limit for men', '450、男性の上限'), { small: true, anchor: v.block ? 'end' : 'start', dy: v.block ? 15 : -7, layer: 'main' }); const qb = bazett(B.qt, B.rr), qf = fridericia(B.qt, B.rr); if (qb < 540) h.dot(v.hr, qb, { c: 'hl', r: 5.5 }); if (qf < 540) h.dot(v.hr, qf, { c: 'hl', r: 5.5 });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c3', label: T('PR: atria and AV node', 'PR：心房と房室結節') }, { c: 'c2', label: T('QRS; Bazett', 'QRS、バゼット') }, { c: 'c1', label: T('QT; Fridericia', 'QT、フリデリシア') }]);
      ctx.readout([{ k: 'PR', v: tx`\(${fmt(B.pr, 0)}\ \mathrm{ms}\)`, tone: B.pr > PRMAX * 1000 ? 'warn' : 'good' }, { k: 'QRS', v: tx`\(${fmt(B.qrs, 0)}\ \mathrm{ms}\)`, tone: B.qrs > 110 ? 'warn' : 'good' }, { k: 'QT', v: tx`\(${fmt(B.qt, 0)}\ \mathrm{ms}\)` }, { k: T('corrected, Bazett', '補正、バゼット'), v: tx`\(${fmt(qb, 0)}\ \mathrm{ms}\)` }, { k: T('corrected, Fridericia', '補正、フリデリシア'), v: tx`\(${fmt(qf, 0)}\ \mathrm{ms}\)` }, { k: T('time between beats', '拍の間隔'), v: tx`\(${fmt(B.rr / 1000, 2)}\ \mathrm{s}\)` }],
        v.block === 1 ? T('The right branch is cut. The left ventricle is excited as usual and the wave then has to creep through the septum and round the right ventricle, muscle cell to muscle cell. The last part of the QRS is the right side alone, so it points to the right: a second upward wave in V1 and a broad downward one in V6.', '右脚が切れています。左心室はいつもどおり興奮し、そのあと波は中隔を抜けて右心室を回り、筋細胞から筋細胞へゆっくり進まなければなりません。QRS の最後の部分は右側だけなので右を向き、V1 に 2 つ目の上向きの波、V6 に幅の広い下向きの波が出ます。')
          : v.block === 2 ? T('The left branch is cut. The septum is now crossed from right to left, and the big left ventricle is excited late and slowly: broad and downward in V1, broad and upward in V6.', '左脚が切れています。波は中隔を右から左へ渡り、大きな左心室は遅れてゆっくり興奮します。V1 では幅広く下向き、V6 では幅広く上向きです。')
            : B.pr > PRMAX * 1000 ? T('The PR interval is above 200 ms, but every P wave is still followed by a QRS. The shape of the QRS has not changed, because the delay sits above the point where the bundle divides.', 'PR 間隔が 200 ms を超えていますが、どの P 波のあとにも QRS が続きます。遅れは束が分かれる点より上にあるので、QRS の形は変わりません。') : T('Most of the PR interval is spent in a few millimeters of tissue, the AV node. The pause lets the atria finish filling the ventricles.', 'PR 間隔の大部分は、わずか数ミリの組織、房室結節で費やされます。この間に、心房は心室を満たし終えます。'));
      st.show = (t) => { st.t = t; f.clear('over'); const x = t / 1000; f.dot(x, wrap(t, LEADS.II), { c: 'c2', r: 5 }); st.scene?.(t); };
      st.bar.replaceChildren(); st.anim = L.animator(st.bar, (dt, t, lab) => { const x = (t * 160) % B.rr; st.show(x); if (lab) lab.textContent = `${Math.round(x)} ms`; }, { autoplay: false, initialT: (B.pr + 22) / 160, playLabel: T('Play, slowed 6 times', '6 分の 1 の速さで再生') }); st.show(B.pr + 22);
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.98, maxH: 600, ...HEARTVIEW, camera: [7.0, -12.8, 8.3], label: T('3D model of the opened heart with its conducting system. Drag to rotate.', '切り開いた心臓と刺激伝導系の 3D 模型。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; S.backdrop(); S.add(buildHeart(S, st, { cut: true })); st.wires = onTop(S, wireMesh(S)); st.wires.Sref = S; S.add(st.wires); const nd = (p, s) => { const m = S.sphere(P3(p), 1, { c: '#f1e6bd' }); m.scale.set(...s.map((x) => x * U)); onTop(S, m); return m; }; st.sa = nd(SA, [3, 3, 8]); st.av = nd(AVN, [5, 3, 3]); st.sever = [1, 2].map((s) => { const p = s === 1 ? body(35.5, 2, 24) : body(24, 0, 17), m = onTop(S, S.sphere(P3(p), 3.4 * U, { c: '#d8342a' })); m.visible = false; return m; });
          const lab = (s, p, to, al = 'middle') => S.label(s, P3(p), { small: true, align: al, to: P3(to) }); lab(T('sinus node', '洞結節'), [-98, 0, 74], SA); lab(T('AV node', '房室結節'), [-104, 10, 6], AVN); lab(T('bundle of His', 'ヒス束'), [-92, -30, -22], body(22, 2, 0)); lab(T('left branch', '左脚'), [70, 10, 34], body(24, 0, 20)); lab(T('right branch', '右脚'), [-34, -80, -38], rsAt(30)); st.nodeC = [new S.THREE.Color('#f1e6bd'), new S.THREE.Color('#2f7bff')];
        },
        update() {
          st.sever[0].visible = st.v.block === 1; st.sever[1].visible = st.v.block === 2;
          st.scene = (t) => { const b = st.B; st.paintHeart(t, b); const m = st.wires, his = b.his, FL = 26; paint(S0(st), m, (i) => { const [side, u] = m.meta[i], a = side === 10 ? u * b.avArrive : his + u * HV; if ((side === 1 && b.block === 2 && u > 0.24) || (side === 2 && b.block === 1 && u > 0.3)) return 0; const x = t - a; return x < 0 ? 0 : x < 60 ? 1 : Math.exp(-(x - 60) / FL); }); const on = (o, k) => o.material.color.copy(st.nodeC[0]).lerp(st.nodeC[1], k); on(st.sa, t < 60 ? 1 : 0); on(st.av, t >= b.avArrive && t <= b.his ? 1 : 0); S0(st).invalidate(); }; st.scene(st.t);
        },
        fallback() { st.flat = true; st.scene = null; L.setText(st.cap, T('The path of the signal, from the sinus node to the two branches. A cut branch is drawn pale.', '洞結節から 2 本の脚までの、信号の道筋です。切れた脚は薄く描いています。')); st.v3.replaceChildren(); const k = L.fig(st.v3, { x: [0, 8], y: [2.6, 5.2], axes: false, aspect: 0.36 }), row = [[1, 4, T('sinus node', '洞結節')], [3, 4, T('AV node', '房室結節')], [5, 4, T('bundle', 'ヒス束')], [7, 4.4, T('right branch', '右脚')], [7, 3.4, T('left branch', '左脚')]]; for (const [a, b] of [[0, 1], [1, 2], [2, 3], [2, 4]]) k.arrow([row[a][0], row[a][1]], [row[b][0], row[b][1]], { c: (b === 3 && v.block === 1) || (b === 4 && v.block === 2) ? 'grid' : 'c1', w: 2.4 }); for (const [x, y, s] of row) { k.dot(x, y, { c: 'hl', r: 6 }); k.text(x, y, s, { small: true, dy: -12 }); } },
      });
    },
  };
  const rsAt = (w) => body(35.5, 2, w), S0 = (st) => st.wires.Sref;
})();
