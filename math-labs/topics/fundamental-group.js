'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  // numbers for TeX: fixed decimals, no exponent, no negative zero
  const fmt = (x, d = 3) => { if (!Number.isFinite(x)) return '\\infty'; const a = Number(x.toFixed(d)); return a === 0 ? '0' : (a < 0 ? '-' : '') + String(Math.abs(a)); };

  /* ---------------- models (no DOM) ----------------
   * Words in the free group F(a, b) are strings over a, b and their inverses A = a^{-1}, B = b^{-1}.
   * 1. The plane with two holes p = (-1, 0), q = (1, 0). Cut it along the upward rays from p and from q: what is left is
   *    simply connected, so a loop at the base point x0 = (0, -1.45) is determined up to homotopy by the order in which it
   *    crosses the cuts. Crossing the cut above p from right to left (counterclockwise about p) reads a, left to right reads
   *    A; likewise b, B for q. The freely reduced word is the class of the loop in pi_1 = F(a, b). Winding numbers come
   *    independently from the accumulated angle seen from each hole, and equal the exponent sums of the word.
   * 2. The universal cover R -> S^1, x -> e^{2 pi i x}, drawn as a helix over a circle. The loop
   *    gamma_s(t) = exp(2 pi i phi_s(t)), phi_s(t) = n t + (1 - s) A sin(4 pi t), is a homotopy rel endpoints from a wiggling
   *    loop (s = 0) to the uniform loop of degree n (s = 1). phi_s is the lift starting at 0 and phi_s(1) = n for every s.
   * 3. Loops on the torus (universal cover R^2, pi_1 = Z^2) and on the figure-eight (universal cover the 4-valent tree,
   *    pi_1 = F(a, b)). On the torus a word lifts to a lattice path from (0, 0) to its exponent sums (p, q); the straight-line
   *    homotopy H_s = (1 - s) path + s (p, q) t keeps both ends, so the loop deforms to the straight (p, q) curve: ab and ba
   *    meet there. On the tree a word lifts to a walk; cancelling pairs x x^{-1} (found by free reduction, innermost first)
   *    retract along their edge, which is a homotopy, and the walk ends at the vertex of the reduced word.
   */
  const inv = (c) => (c === c.toLowerCase() ? c.toUpperCase() : c.toLowerCase());
  const reduce = (w) => { const s = []; for (const c of w) { if (s.length && s[s.length - 1] === inv(c)) s.pop(); else s.push(c); } return s.join(''); };
  const invWord = (w) => [...w].reverse().map(inv).join('');
  const abel = (w) => { let p = 0, q = 0; for (const c of w) { if (c === 'a') p++; else if (c === 'A') p--; else if (c === 'b') q++; else if (c === 'B') q--; } return [p, q]; };
  const wordTeX = (w) => {
    if (!w.length) return 'e';
    let out = '', i = 0;
    while (i < w.length) { const c = w[i]; let k = 1; while (i + k < w.length && w[i + k] === c) k++; const e = c === c.toLowerCase() ? k : -k, l = c.toLowerCase(); out += e === 1 ? l : `${l}^{${e}}`; i += k; }
    return out;
  };
  const reducedCount = (len) => (len === 0 ? 1 : 4 * 3 ** (len - 1));

  /* ---- 1. the twice-punctured plane ---- */
  const HOLES = [[-1, 0], [1, 0]], BASE = [0, -1.45], NLOOP = 360, NH = 8;
  const W1 = ['', 'a', 'ab', 'ba', 'abAB', 'aaB'];
  function resample(pts, N) {
    const P = [pts[0]];
    for (let i = 1; i < pts.length; i++) { const a = P[P.length - 1], b = pts[i]; if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 1e-9) P.push(b); }
    const cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const Ltot = cum[cum.length - 1], out = []; let j = 0;
    for (let k = 0; k <= N; k++) {
      const s = (Ltot * k) / N; while (j < P.length - 2 && cum[j + 1] < s) j++;
      const u = cum[j + 1] > cum[j] ? (s - cum[j]) / (cum[j + 1] - cum[j]) : 0;
      out.push([P[j][0] + u * (P[j + 1][0] - P[j][0]), P[j][1] + u * (P[j + 1][1] - P[j][1])]);
    }
    out[N] = [BASE[0], BASE[1]]; out[0] = [BASE[0], BASE[1]];
    return out;
  }
  function loopFromWord(w) {
    const pts = [BASE.slice()], used = [0, 0];
    const lineTo = (q, n) => { const p = pts[pts.length - 1]; for (let k = 1; k <= n; k++) pts.push([p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n]); };
    if (!w.length) { for (let k = 1; k <= 160; k++) { const th = -PI / 2 + (TAU * k) / 160; pts.push([0.62 * Math.cos(th), -0.83 + 0.62 * Math.sin(th)]); } return resample(pts, NLOOP); }
    for (const c of w) {
      const i = c.toLowerCase() === 'a' ? 0 : 1, e = c === c.toLowerCase() ? 1 : -1, r = 0.5 + 0.15 * used[i]++, [hx, hy] = HOLES[i];
      lineTo([hx, hy - r], 30);
      for (let k = 1; k <= 140; k++) { const th = -PI / 2 + (e * TAU * k) / 140; pts.push([hx + r * Math.cos(th), hy + r * Math.sin(th)]); }
      lineTo(BASE, 30);
    }
    return resample(pts, NLOOP);
  }
  // every crossing of the cut above each hole, in order along the loop
  function crossings(pts) {
    const out = [], N = pts.length - 1;
    for (let k = 0; k < N; k++) {
      const [x0, y0] = pts[k], [x1, y1] = pts[k + 1];
      HOLES.forEach(([hx, hy], i) => {
        if ((x0 < hx) === (x1 < hx)) return;
        const s = (hx - x0) / (x1 - x0), y = y0 + s * (y1 - y0);
        if (y > hy) out.push({ t: (k + s) / N, i, e: x1 < x0 ? 1 : -1, x: hx, y });
      });
    }
    return out.sort((a, b) => a.t - b.t);
  }
  const crossWord = (pts) => crossings(pts).map((c) => (c.e > 0 ? 'ab' : 'AB')[c.i]).join('');
  // the angle seen from a hole, in turns, measured from the cut (so the cut sits at the integers)
  function angleLift(pts, h) {
    const out = []; let prev = Math.atan2(pts[0][1] - h[1], pts[0][0] - h[0]), acc = prev;
    out.push((acc - PI / 2) / TAU);
    for (let k = 1; k < pts.length; k++) { const a = Math.atan2(pts[k][1] - h[1], pts[k][0] - h[0]); let d = a - prev; d -= TAU * Math.round(d / TAU); acc += d; prev = a; out.push((acc - PI / 2) / TAU); }
    return out;
  }
  const winding = (pts, h) => { const l = angleLift(pts, h); return l[l.length - 1] - l[0]; };
  const minDist = (pts, h) => { let m = Infinity; for (let k = 0; k + 1 < pts.length; k++) { const [x0, y0] = pts[k], [x1, y1] = pts[k + 1], dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1e-18, s = clamp(((h[0] - x0) * dx + (h[1] - y0) * dy) / l2, 0, 1); m = Math.min(m, Math.hypot(x0 + s * dx - h[0], y0 + s * dy - h[1])); } return m; };
  const handleIdx = (N = NLOOP, K = NH) => Array.from({ length: K }, (_, k) => Math.round((N * (k + 0.5)) / K));
  // pull the loop at index idx by (dx, dy): a smooth bump, the base point held fixed
  function deform(pts, idx, dx, dy, K = NH) {
    const N = pts.length - 1, W = (1.15 * N) / K;
    return pts.map((p, j) => {
      if (j === 0 || j === N) return p;
      const d = Math.abs(j - idx); if (d >= W) return p;
      const w = Math.cos((PI * d) / (2 * W)) ** 2 * Math.min(1, j / 14, (N - j) / 14);
      return [p[0] + w * dx, p[1] + w * dy];
    });
  }

  /* ---- 2. the helix over the circle ---- */
  const phi = (n, A, s, t) => n * t + (1 - s) * A * Math.sin(2 * TAU * t);
  const dphi = (n, A, s, t) => n + (1 - s) * A * 2 * TAU * Math.cos(2 * TAU * t);
  // path lifting by accumulating angle increments of the projected loop, starting at x0 = 0
  function liftByAngles(n, A, s, N = 800) {
    const out = [0]; let prev = 0, acc = 0;
    for (let k = 1; k <= N; k++) { const th = TAU * phi(n, A, s, k / N), a = Math.atan2(Math.sin(th), Math.cos(th)); let d = a - prev; d -= TAU * Math.round(d / TAU); acc += d; prev = a; out.push(acc / TAU); }
    return out;
  }
  const phiRange = (n, A, s) => { let lo = 0, hi = 0; for (let k = 0; k <= 400; k++) { const y = phi(n, A, s, k / 400); lo = Math.min(lo, y); hi = Math.max(hi, y); } return [lo, hi]; };
  const R2 = 1.5, Z0 = 2.3, HH = 0.5, LANE = 0.12;
  const laneR = (t) => R2 + LANE * (2 * t - 1);
  const helixAt = (sig, t, c = 0) => { const r = laneR(t); return [r * Math.cos(TAU * sig), r * Math.sin(TAU * sig), Z0 + HH * (sig - c) + 0.05]; };
  // the stretch of the line that is drawn: the range of the lift for s = 0, with a margin
  const helixRange = (n, A) => { const [lo, hi] = phiRange(n, A, 0), r = { lo: Math.min(lo, 0) - 0.55, hi: Math.max(hi, n) + 0.55 }; r.c = (r.lo + r.hi) / 2; return r; };
  const circleAt = (sig, t) => { const r = laneR(t); return [r * Math.cos(TAU * sig), r * Math.sin(TAU * sig), 0.045]; };

  /* ---- 3. torus and figure-eight ---- */
  const W3 = ['ab', 'ba', 'abAB', 'baB', 'abBA', 'abBaB'];
  const RT = 1.55, RS = 0.62, ZT = 0.95;
  const torusAt = (u, v, off = 0) => { const c = Math.cos(TAU * v), r = RT + (RS + off) * c; return [r * Math.cos(TAU * u), r * Math.sin(TAU * u), ZT + (RS + off) * Math.sin(TAU * v)]; };
  // lattice path of a word in R^2 (a = +u, b = +v) at parameter tau, deformed by the straight-line homotopy
  function latticeAt(w, s, tau) {
    const l = w.length; if (!l) return [0, 0];
    const k = Math.min(l - 1, Math.floor(tau * l)), fr = tau * l - k; let u = 0, v = 0;
    for (let i = 0; i <= k; i++) { const c = w[i], f = i < k ? 1 : fr; if (c === 'a') u += f; else if (c === 'A') u -= f; else if (c === 'b') v += f; else v -= f; }
    const [p, q] = abel(w);
    return [(1 - s) * u + s * p * tau, (1 - s) * v + s * q * tau];
  }
  // cancelling pairs of a word (free reduction with a stack) and their nesting level, innermost = 1
  function pairLevels(w) {
    const partner = Array(w.length).fill(-1), level = Array(w.length).fill(0), stack = []; let Lm = 0;
    for (let i = 0; i < w.length; i++) {
      const top = stack[stack.length - 1];
      if (top && w[top.i] === inv(w[i])) {
        stack.pop(); const lv = top.inner + 1; partner[top.i] = i; partner[i] = top.i; level[top.i] = level[i] = lv; Lm = Math.max(Lm, lv);
        if (stack.length) stack[stack.length - 1].inner = Math.max(stack[stack.length - 1].inner, lv);
      } else stack.push({ i, inner: 0 });
    }
    return { partner, level, Lm };
  }
  const DIRS = { a: [1, 0], A: [-1, 0], b: [0, 1], B: [0, -1] }, TR = 0.47;
  // the walk on the tree (and on the figure-eight) at homotopy time s: moves {x, a, b, v, len}
  function treeMoves(w, s) {
    const { partner, level, Lm } = pairLevels(w), moves = [];
    const rec = (i0, i1, v, d) => {
      let i = i0;
      while (i < i1) {
        const x = w[i], dir = DIRS[x], len = TR ** d, v2 = [v[0] + len * dir[0], v[1] + len * dir[1]], j = partner[i];
        if (j > i) {
          const f = 1 - clamp(s * Lm - (level[i] - 1), 0, 1);
          if (f > 1e-9) moves.push({ x, a: 0, b: f, v, dir, len });
          if (f >= 1 - 1e-9) rec(i + 1, j, v2, d + 1);
          if (f > 1e-9) moves.push({ x, a: f, b: 0, v, dir, len });
          i = j + 1;
        } else { moves.push({ x, a: 0, b: 1, v, dir, len }); v = v2; d++; i++; }
      }
    };
    rec(0, w.length, [0, 0], 0);
    return moves;
  }
  const treeEnd = (w) => { let v = [0, 0], d = 0; for (const x of reduce(w)) { const len = TR ** d; v = [v[0] + len * DIRS[x][0], v[1] + len * DIRS[x][1]]; d++; } return v; };
  const RF = 1.12, ZF = 0.42;
  // position on the figure-eight after going a fraction f of the way round the circle of letter x
  const eightAt = (x, f) => {
    const sg = x === x.toLowerCase() ? 1 : -1, th = TAU * f * sg;
    return x.toLowerCase() === 'a' ? [-RF + RF * Math.cos(th), RF * Math.sin(th)] : [RF - RF * Math.cos(th), -RF * Math.sin(th)];
  };
  // sample the moves: tree point, figure-eight point, cumulative length
  function sampleMoves(moves) {
    const out = [{ tr: [0, 0], f8: [0, 0], c: 0 }]; let c = 0;
    for (const m of moves) {
      const k = Math.max(2, Math.ceil(Math.abs(m.b - m.a) * 60));
      for (let i = 1; i <= k; i++) {
        const f = m.a + ((m.b - m.a) * i) / k; c += Math.abs(m.b - m.a) / k;
        out.push({ tr: [m.v[0] + f * m.len * m.dir[0], m.v[1] + f * m.len * m.dir[1]], f8: eightAt(m.x, f), c });
      }
    }
    return out;
  }

  const M = { inv, reduce, invWord, abel, wordTeX, reducedCount, HOLES, BASE, NLOOP, W1, loopFromWord, crossings, crossWord, angleLift, winding, minDist, deform, handleIdx,
    phi, dphi, liftByAngles, phiRange, W3, latticeAt, pairLevels, treeMoves, treeEnd, eightAt, sampleMoves, torusAt, TR };
  (window.LabModels = window.LabModels || {})['fundamental-group'] = M;

  /* ================= 1. loops in the plane with two holes ================= */
  const HN = [tx`\(p\)`, tx`\(q\)`], HC = ['c1', 'c2'];
  const letterTeX = (c) => (c === c.toLowerCase() ? c : `${c.toLowerCase()}^{-1}`);
  D['fg-punctured-plane'] = {
    render(ctx, v) {
      const st = ctx.state, wi = clamp(Math.round(v.w), 0, W1.length - 1), w0 = W1[wi];
      if (st.wi !== wi || !st.pts) { st.wi = wi; st.pts = loopFromWord(w0); }
      const pts = st.pts, N = pts.length - 1;
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The plane with two holes, \(X=\mathbb R^2\setminus\{p,q\}\), and a loop (teal) at the base point \(x_0\). Drag the gold handles to pull the loop around. The dashed rays are cuts: each time the loop crosses the cut above \(p\) from right to left it writes \(a\), from left to right \(a^{-1}\), and likewise \(b\) for \(q\).`,
        tx`2 点を除いた平面 \(X=\mathbb R^2\setminus\{p,q\}\) と、基点 \(x_0\) を通るループ（青緑）です。金色のハンドルをドラッグしてループを引っぱってください。破線の半直線は切れ目です。ループが \(p\) の上の切れ目を右から左へ横切るたびに \(a\)、左から右へ横切るたびに \(a^{-1}\) を書き、\(q\) についても同様に \(b\) を書きます。`));
      const g1 = L.h('div', '', c1);
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The angle at which each hole sees the moving point, in turns, counted from its cut, as the loop is traversed from \(t=0\) to \(t=1\). The curve passes an integer exactly when the loop crosses that cut, and its net change is the winding number. These two curves are lifts to the universal cover of a circle, the subject of the next experiment.`,
        tx`ループを \(t=0\) から \(t=1\) までたどるとき、各穴から動く点を見る角度を、切れ目から測って回転数の単位で描いたものです。曲線が整数を通過するのは、ループがその切れ目を横切るときちょうどで、正味の変化が回転数です。この 2 本の曲線は円の普遍被覆への持ち上げで、次の実験の主題です。`));
      const g2 = L.h('div', '', c2), leg = L.h('div', '', ctx.host);

      const cr = crossings(pts), raw = cr.map((c) => (c.e > 0 ? 'ab' : 'AB')[c.i]).join(''), red = reduce(raw), [ep, eq] = abel(red);
      const lifts = HOLES.map((h) => angleLift(pts, h)), wn = lifts.map((l) => l[N] - l[0]);
      const dmin = Math.min(minDist(pts, HOLES[0]), minDist(pts, HOLES[1]));

      // the plane
      const f = L.fig(g1, { x: [-2.4, 2.4], y: [-1.9, 1.6], equal: true, maxH: 440, axes: false, grid: false });
      HOLES.forEach(([hx, hy], i) => {
        f.seg([hx, hy], [hx, 1.6], { c: HC[i], dash: '5 4', w: 1.3, op: 0.75, layer: 'under' });
        f.text(hx, 1.6, T('cut', '切れ目'), { anchor: 'start', dx: 6, dy: 14, small: true, c: HC[i] });
      });
      f.line(pts, { c: 'c3', w: 2.6 });
      for (let k = 1; k <= 6; k++) { const j = Math.round((k * N) / 7); f.arrow(pts[j - 5], pts[j + 5], { c: 'c3', w: 2.6 }); }
      for (const c of cr) f.dot(c.x, c.y, { c: HC[c.i], r: 4.2, layer: 'main' });
      HOLES.forEach(([hx, hy], i) => { f.dot(hx, hy, { c: HC[i], r: 6.5, hollow: true, layer: 'main' }); f.text(hx, hy, HN[i], { anchor: 'start', dx: 9, dy: 16, c: HC[i], math: true }); });
      f.dot(BASE[0], BASE[1], { c: 'ink', r: 5, layer: 'main' });
      f.text(BASE[0], BASE[1], tx`\(x_0\)`, { anchor: 'start', dx: 9, dy: 14 });
      handleIdx(N).forEach((idx, k) => {
        const p = pts[idx];
        f.handle(p[0], p[1], { c: 'hl', r: 6.5, label: T(`point ${k + 1} of the loop`, `ループの点 ${k + 1}`), bounds: [-2.35, 2.35, -1.85, 1.55], onDrag: (x, y) => {
          const cur = st.pts[idx]; st.pts = deform(st.pts, idx, x - cur[0], y - cur[1]); ctx.redraw();
        } });
      });

      // the angle lifts
      let lo = 0, hi = 0; for (const l of lifts) for (const y of l) { lo = Math.min(lo, y); hi = Math.max(hi, y); }
      lo = Math.floor(lo - 0.2); hi = Math.ceil(hi + 0.2);
      const ticks = []; for (let k = lo; k <= hi; k++) ticks.push([k, String(k).replace('-', '−')]);
      const f2 = L.fig(g2, { x: [0, 1], y: [lo, hi], aspect: 0.86, maxH: 440, xlabel: tx`\(t\)`, ylabel: T('angle from the cut, turns', '切れ目からの角度（回転）'), ticksY: ticks });
      for (let k = lo + 1; k < hi; k++) f2.hline(k, { c: 'muted', w: 1, dash: '3 4' });
      const ts = lifts[0].map((_, j) => j / N);
      lifts.forEach((l, i) => f2.line(l.map((y, j) => [ts[j], y]), { c: HC[i], w: 2.6 }));
      const shown = cr.length <= 14;
      for (const c of cr) {
        const l = lifts[c.i], j = Math.min(N - 1, Math.floor(c.t * N)), y = Math.round(l[j] + (l[j + 1] - l[j]) * (c.t * N - j));
        f2.dot(c.t, y, { c: HC[c.i], r: 4, layer: 'main' });
        if (shown) f2.text(c.t, y, tx`\(${letterTeX((c.e > 0 ? 'ab' : 'AB')[c.i])}\)`, { dy: c.e > 0 ? -9 : 20, small: true, c: HC[c.i], math: true });
      }

      L.legend(leg, [{ c: 'c3', label: T(tx`the loop \(\gamma\) at \(x_0\)`, tx`\(x_0\) を基点とするループ \(\gamma\)`) }, { c: 'c1', label: T(tx`hole \(p\), its cut and the generator \(a\)`, tx`穴 \(p\)、その切れ目と生成元 \(a\)`) }, { c: 'c2', label: T(tx`hole \(q\), its cut and the generator \(b\)`, tx`穴 \(q\)、その切れ目と生成元 \(b\)`) }, { c: 'hl', kind: 'dot', label: T('handles: drag to deform', 'ハンドル：ドラッグで変形') }]);

      const items = [
        { k: T('cuts crossed, in order', '横切った切れ目の順'), v: tx`\(${wordTeX(raw)}\)` },
        { k: T(tx`class \([\gamma]\in\pi_1(X,x_0)\)`, tx`類 \([\gamma]\in\pi_1(X,x_0)\)`), v: tx`\(${wordTeX(red)}\)`, tone: 'key' },
        { k: T(tx`winding numbers \((n_p,n_q)\)`, tx`回転数 \((n_p,n_q)\)`), v: tx`\((${fmt(wn[0], 0)},\ ${fmt(wn[1], 0)})\)` },
        { k: T(tx`image in \(\mathbb Z^2\)`, tx`\(\mathbb Z^2\) での像`), v: tx`\((${ep},\ ${eq})\)` },
      ];
      const notes = [
        T(tx`This loop bounds a disc that misses both holes, so it shrinks to \(x_0\): its class is the identity \(e\). Pull a handle across a hole and the class changes.`, tx`このループは両方の穴を避けた円板の縁なので、\(x_0\) まで縮められます。類は単位元 \(e\) です。ハンドルを穴の向こうへ引っぱると類が変わります。`),
        T(tx`Once counterclockwise around \(p\): the generator \(a\). It crosses the cut above \(p\) once, from right to left. Drag it about as much as you like without touching a hole; the word stays \(a\).`, tx`\(p\) のまわりを反時計回りに 1 周するループで、生成元 \(a\) です。\(p\) の上の切れ目を右から左へ 1 回横切ります。穴に触れないかぎり、どれだけ動かしても語は \(a\) のままです。`),
        T(tx`First around \(p\), then around \(q\). Compare \(ba\): the winding numbers are the same, \((1,1)\), but the reduced words differ, and in the free group \(ab\neq ba\). No deformation that avoids the holes turns one loop into the other.`, tx`まず \(p\) のまわり、次に \(q\) のまわりを回ります。\(ba\) と比べてください。回転数は同じ \((1,1)\) ですが、簡約語が異なり、自由群では \(ab\neq ba\) です。穴を避ける変形では、一方のループを他方に変えられません。`),
        T(tx`First around \(q\), then around \(p\). The winding numbers \((1,1)\) agree with those of \(ab\), but the order of the cuts does not, and the order is what \(\pi_1\) records.`, tx`まず \(q\) のまわり、次に \(p\) のまわりを回ります。回転数 \((1,1)\) は \(ab\) と同じですが、切れ目を横切る順序が違い、\(\pi_1\) が記録するのはその順序です。`),
        T(tx`The commutator \(aba^{-1}b^{-1}\). Its winding number about each hole is 0, yet the reduced word is not empty, so the loop cannot be shrunk without crossing a hole. Winding numbers see only the abelianization \(\mathbb Z^2\); the fundamental group sees more.`, tx`交換子 \(aba^{-1}b^{-1}\) です。どちらの穴のまわりの回転数も 0 ですが、簡約語は空ではないので、穴を横切らずにループを縮めることはできません。回転数が見ているのはアーベル化 \(\mathbb Z^2\) だけで、基本群はそれ以上のものを見ています。`),
        T(tx`Twice counterclockwise around \(p\), then once clockwise around \(q\): the word \(a^2b^{-1}\) and winding numbers \((2,-1)\).`, tx`\(p\) のまわりを反時計回りに 2 周し、次に \(q\) のまわりを時計回りに 1 周します。語は \(a^2b^{-1}\)、回転数は \((2,-1)\) です。`),
      ];
      let note;
      if (dmin < 0.03) { items.push({ k: T('distance to a hole', '穴までの距離'), v: tx`\(${fmt(dmin, 3)}\)`, tone: 'warn' }); note = T(tx`The loop runs (almost) through a hole. A loop in \(X\) must avoid both holes; pull it clear on one side or the other.`, tx`ループが穴をほぼ通っています。\(X\) のループは両方の穴を避けなければなりません。どちらかの側へ引き離してください。`); }
      else if (red !== reduce(w0)) { items.push({ k: T('started as', '最初の類'), v: tx`\(${wordTeX(reduce(w0))}\)`, tone: 'warn' }); note = T(tx`The loop has been pulled across a hole: the class changed from \(${wordTeX(reduce(w0))}\) to \(${wordTeX(red)}\). A deformation that never touches a hole is a homotopy and leaves the reduced word unchanged; only passing through a hole can change it. Reset the experiment, or pick another loop, to start again.`, tx`ループが穴の向こうへ引っぱられ、類が \(${wordTeX(reduce(w0))}\) から \(${wordTeX(red)}\) に変わりました。穴に触れない変形はホモトピーで、簡約語を変えません。変えられるのは穴を通り抜けることだけです。実験をリセットするか、別のループを選ぶとやり直せます。`); }
      else note = notes[wi];
      ctx.readout(items, note);
    },
  };

  /* shared 3D helpers */
  const dedupe = (pts, eps = 1e-4) => { const out = []; for (const p of pts) { const q = out[out.length - 1]; if (!q || Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) > eps) out.push(p); } return out; };
  const setTube = (tube, pts) => { const d = dedupe(pts); if (d.length < 2) { tube.visible = false; return; } tube.update(d); };
  const nearestT = (fn, q, N = 300) => { let best = 0, bd = Infinity; for (let k = 0; k <= N; k++) { const p = fn(k / N), d = (p[0] - q.x) ** 2 + (p[1] - q.y) ** 2 + (p[2] - q.z) ** 2; if (d < bd) { bd = d; best = k / N; } } return best; };
  const ints = (lo, hi) => { const o = []; for (let k = lo; k <= hi; k++) o.push([k, String(k).replace('-', '\u2212')]); return o; };

  /* ================= 2. the universal cover of the circle (3D) ================= */
  D['fg-helix-cover'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1); st.ah = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const n = clamp(Math.round(v.n), -3, 3), A = clamp(Math.round(v.A * 100) / 100, 0, 0.6), s = clamp(Math.round(v.s * 100) / 100, 0, 1), t = clamp(Math.round(v.t * 100) / 100, 0, 1);
      st.cur = { n, A, s, t }; st.rng = helixRange(n, A);
      const tNow = () => st.tDraw ?? st.cur.t;
      L.setText(st.cap1, T(tx`The covering map \(p:\mathbb R\to S^1\), \(p(x)=e^{2\pi ix}\): a stretch of the real line wound into a helix (the steel ramp) above the circle \(S^1\) (the ring). The loop \(\gamma\) runs on the ring (blue) and its lift \(\tilde\gamma\) climbs the ramp (teal), starting at \(0\). The fiber over the base point is the set of integers, marked by the dark bars. Across the width of both strips the position records the time \(t\), so that passes back and forth can be told apart. Drag the gold point along the lift.`,
        tx`被覆写像 \(p:\mathbb R\to S^1\)、\(p(x)=e^{2\pi ix}\) です。実数直線の一部を、円 \(S^1\)（リング）の上の螺旋（鋼のスロープ）に巻いて描いています。ループ \(\gamma\) はリングの上を走り（青）、その持ち上げ \(\tilde\gamma\) は \(0\) から出発してスロープを登ります（青緑）。基点の上のファイバーは整数の集合で、濃い横棒で示しています。どちらの帯でも、幅方向の位置は時刻 \(t\) を表しているので、行きと帰りの通過を見分けられます。金色の点を持ち上げに沿ってドラッグしてください。`));
      L.setText(st.cap2, T(tx`The lift as a function, \(\tilde\gamma(t)=n t+(1-s)A\sin 4\pi t\). The dashed horizontal lines are the fiber \(p^{-1}(1)=\mathbb Z\): the lift starts at \(0\) and must end on one of them. The homotopy parameter \(s\) straightens the loop toward the uniform loop of degree \(n\) (violet), and the endpoint never moves.`,
        tx`持ち上げを関数として描いたものです。\(\tilde\gamma(t)=n t+(1-s)A\sin 4\pi t\) です。破線の水平線はファイバー \(p^{-1}(1)=\mathbb Z\) で、持ち上げは \(0\) から出発し、そのどれかの上で終わります。ホモトピーのパラメータ \(s\) はループを次数 \(n\) の一様なループ（紫）へまっすぐにしていきますが、終点は決して動きません。`));

      const [lo0, hi0] = phiRange(n, A, 0), ylo = Math.floor(Math.min(lo0, 0, n) - 0.35), yhi = Math.ceil(Math.max(hi0, 0, n) + 0.35);
      const draw2D = () => {
        const tn = tNow(), c = st.cur;
        st.g2.replaceChildren();
        const f = L.fig(st.g2, { x: [0, 1], y: [ylo, yhi], aspect: 0.95, maxH: 470, xlabel: tx`\(t\)`, ylabel: tx`\(\tilde\gamma(t)\)`, ticksY: ints(ylo, yhi) });
        for (let k = ylo; k <= yhi; k++) f.hline(k, { c: 'muted', w: 1, dash: '3 4' });
        if (c.s > 0 && c.A > 0) f.line(L.sample(0, 1, 300, (x) => phi(c.n, c.A, 0, x)), { c: 'c3', w: 1.4, op: 0.45, dash: '4 3' });
        f.line([[0, 0], [1, c.n]], { c: 'c4', w: 1.8, dash: '7 4' });
        f.line(L.sample(0, 1, 300, (x) => phi(c.n, c.A, c.s, x)), { c: 'c3', w: 1.6, op: 0.35 });
        if (tn > 0) f.line(L.sample(0, tn, Math.max(2, Math.round(300 * tn)), (x) => phi(c.n, c.A, c.s, x)), { c: 'c3', w: 3.2 });
        f.dot(0, 0, { c: 'c3', r: 5, layer: 'main' });
        f.dot(1, c.n, { c: 'c2', r: 6.5, layer: 'main' });
        f.text(1, c.n, tx`\(\tilde\gamma(1)=${c.n}\)`, { anchor: 'end', dx: -12, dy: c.n >= 0 ? -12 : 32, c: 'c2' });
        f.handle(tn, phi(c.n, c.A, c.s, tn), { c: 'hl', axis: 'x', bounds: [0, 1, ylo, yhi], label: T('time t along the loop', 'ループに沿った時刻 t'), onDrag: (x) => { st.tDraw = null; ctx.set('t', clamp(Math.round(x * 100) / 100, 0, 1)); } });
      };
      draw2D();

      L.legend(st.leg, [{ c: 'c1', label: T(tx`the loop \(\gamma\) in \(S^1\)`, tx`\(S^1\) の中のループ \(\gamma\)`) }, { c: 'c3', label: T(tx`its lift \(\tilde\gamma\) in \(\mathbb R\), from \(0\)`, tx`\(0\) から出発する持ち上げ \(\tilde\gamma\)`) }, { c: 'c4', dash: true, label: T(tx`the uniform loop \(t\mapsto nt\) (\(s=1\))`, tx`一様なループ \(t\mapsto nt\)（\(s=1\)）`) }, { c: 'c2', kind: 'dot', label: T(tx`the endpoint \(\tilde\gamma(1)\), the degree`, tx`終点 \(\tilde\gamma(1)\)、つまり次数`) }, { c: 'hl', kind: 'dot', label: T(tx`the point at time \(t\)`, tx`時刻 \(t\) の点`) }]);

      const tn0 = tNow(), y0 = phi(n, A, s, tn0), [lo, hi] = phiRange(n, A, s), ang = (((Math.round(y0 * 1e6) / 1e6) % 1) + 1) % 1;
      ctx.readout([
        { k: T(tx`degree \(n=\tilde\gamma(1)-\tilde\gamma(0)\)`, tx`次数 \(n=\tilde\gamma(1)-\tilde\gamma(0)\)`), v: tx`\(${n}\)`, tone: 'key' },
        { k: tx`\(\tilde\gamma(t)\)`, v: tx`\(\tilde\gamma(${fmt(tn0, 2)})=${fmt(y0, 3)}\)` },
        { k: tx`\(\gamma(t)=e^{2\pi i\tilde\gamma(t)}\)`, v: tx`\(${fmt(360 * ang, 1)}^\circ\)` },
        { k: T('range of the lift', '持ち上げの範囲'), v: tx`\([${fmt(lo, 3)},\ ${fmt(hi, 3)}]\)` },
        { k: T(tx`homotopy \(s\)`, tx`ホモトピー \(s\)`), v: tx`\(${fmt(s, 2)}\)` },
      ], n === 0 ? T(tx`Degree 0: however far the loop wanders back and forth, its lift comes back to \(0\), and the straight-line homotopy in \(\mathbb R\) pushed down by \(p\) shrinks the loop to the base point. This is why \(\pi_1(S^1)\to\mathbb Z\), \([\gamma]\mapsto\tilde\gamma(1)\), is injective.`, tx`次数 0 です。ループがどれだけ行ったり来たりしても持ち上げは \(0\) に戻り、\(\mathbb R\) での直線ホモトピーを \(p\) で押し下げると、ループは基点まで縮みます。これが \(\pi_1(S^1)\to\mathbb Z\)、\([\gamma]\mapsto\tilde\gamma(1)\) が単射である理由です。`)
        : T(tx`The lift is the only path in \(\mathbb R\) that starts at \(0\) and lies over \(\gamma\). It ends at \(\tilde\gamma(1)=${n}\) for every \(s\): a homotopy of the loop lifts to a homotopy of lifts, and the endpoint, confined to the discrete fiber \(\mathbb Z\), cannot move continuously. So \(n\) is an invariant of the class \([\gamma]\), and \(\pi_1(S^1,1)\cong\mathbb Z\).`, tx`持ち上げは、\(0\) から出発して \(\gamma\) の上にある \(\mathbb R\) の道としてただ一つに決まります。どの \(s\) でも終点は \(\tilde\gamma(1)=${n}\) です。ループのホモトピーは持ち上げのホモトピーに持ち上がり、離散的なファイバー \(\mathbb Z\) に閉じ込められた終点は連続的に動けないからです。したがって \(n\) は類 \([\gamma]\) の不変量で、\(\pi_1(S^1,1)\cong\mathbb Z\) です。`));

      const drawFallback = () => {
        st.v3.replaceChildren();
        const c = st.cur, tn = tNow();
        const ff = L.fig(st.v3, { x: [-2, 2], y: [-2, 2], equal: true, axes: false, grid: false, maxH: 440 });
        ff.circle(0, 0, R2, { c: 'muted', w: 1.4 });
        ff.line(L.sample(0, 1, 400, (x) => circleAt(phi(c.n, c.A, c.s, x), x).slice(0, 2)), { c: 'c1', w: 1.4, op: 0.4 });
        if (tn > 0) ff.line(L.sample(0, tn, Math.max(2, Math.round(400 * tn)), (x) => circleAt(phi(c.n, c.A, c.s, x), x).slice(0, 2)), { c: 'c1', w: 2.8 });
        ff.dot(R2, 0, { c: 'ink', r: 5, layer: 'main' }); ff.text(R2, 0, tx`\(1\)`, { anchor: 'start', dx: 10, dy: 5 });
        const q = circleAt(phi(c.n, c.A, c.s, tn), tn); ff.dot(q[0], q[1], { c: 'hl', r: 6, layer: 'main' });
        L.setText(st.cap1, T(tx`The loop \(\gamma\) on the circle, drawn with its radius growing slowly with \(t\) so that the passes can be told apart. The graph beside it is the lift.`, tx`円の上のループ \(\gamma\) です。通過を見分けられるよう、半径を \(t\) とともに少しずつ大きくして描いています。隣のグラフが持ち上げです。`));
      };

      const apply = () => {
        const S = st.S; if (!S || st.flat) return;
        const c = st.cur, tn = tNow(), NS = 420, rg = st.rng, key = `${rg.lo},${rg.hi}`;
        if (st.rngKey !== key) {
          st.rngKey = key;
          const at = (u, w) => { const sg = rg.lo + (rg.hi - rg.lo) * u, r = R2 + w; return [r * Math.cos(TAU * sg), r * Math.sin(TAU * sg), Z0 + HH * (sg - rg.c)]; };
          st.ribbon.update(at);
          [-0.16, 0.16].forEach((e, i) => st.rims[i].update(L.seq(601, (k) => at(k / 600, e))));
          const segs = []; for (let k = Math.ceil(rg.lo); k <= Math.floor(rg.hi); k++) segs.push([[R2 - 0.19, 0, Z0 + HH * (k - rg.c) + 0.05], [R2 + 0.19, 0, Z0 + HH * (k - rg.c) + 0.05]]);
          segs.push([[R2 - 0.19, 0, 0.04], [R2 + 0.19, 0, 0.04]]);
          st.bars.update(segs);
          st.fiber.update([[[R2, 0, 0], [R2, 0, Z0 + HH * (rg.hi - rg.c) + 0.25]]]);
          st.lR.set(at(1, -0.16).map((x, i) => (i === 2 ? x + 0.15 : x)));
        }
        const lift = (x) => helixAt(phi(c.n, c.A, c.s, x), x, st.rng.c), down = (x) => circleAt(phi(c.n, c.A, c.s, x), x);
        const full = L.seq(NS + 1, (k) => lift(k / NS)), base = L.seq(NS + 1, (k) => down(k / NS));
        setTube(st.liftAll, full); setTube(st.baseAll, base);
        const m = Math.round(tn * NS);
        if (tn > 0.004) { setTube(st.liftNow, [...full.slice(0, m), lift(tn)]); setTube(st.baseNow, [...base.slice(0, m), down(tn)]); } else { st.liftNow.visible = false; st.baseNow.visible = false; }
        const P = lift(tn), Q = down(tn);
        st.start.at(lift(0)); st.end.at(lift(1)); st.bdot.at(Q); st.hdl.at(P);
        st.proj.update([[P, Q]]);
        st.lEnd.set(lift(1), tx`\(\tilde\gamma(1)=${c.n}\)`); st.lStart.set(lift(0));
        st.lP.set([(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2, (P[2] + Q[2]) / 2]);
        S.invalidate();
      };

      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.9, maxH: 560, camera: [6.4, -7.6, 5.0], target: [0, 0, 2.0], fov: 32,
        label: T('A helix over a circle: the universal cover of the circle. Drag to rotate, drag the gold point along the lift.', '円の上の螺旋、つまり円の普遍被覆の 3D 図。ドラッグで回転、金色の点を持ち上げに沿ってドラッグできます。'),
        init(S) {
          st.flat = false; st.S = S;
          const steel = { metal: 0.88, rough: 0.3, coat: 0.25 };
          st.ribbon = S.surface(() => [0, 0, 0], { u: [0, 1], v: [-0.16, 0.16], nu: 560, nv: 2, c: '#c3c8ce', ...steel });
          st.rims = [-0.16, 0.16].map(() => S.tube([[0, 0, 0], [0, 0, 0.01]], { r: 0.014, c: '#9aa1a8', metal: 0.9, rough: 0.28 }));
          S.surface((u, w) => { const r = R2 + w; return [r * Math.cos(TAU * u), r * Math.sin(TAU * u), 0]; }, { u: [0, 1], v: [-0.16, 0.16], nu: 180, nv: 2, c: '#8f959c', metal: 0.55, rough: 0.42, coat: 0.1 });
          for (const e of [-0.16, 0.16]) S.tube((u) => [(R2 + e) * Math.cos(TAU * u), (R2 + e) * Math.sin(TAU * u), 0], { t: [0, 1], n: 200, r: 0.014, c: '#6f757c', metal: 0.8, rough: 0.35, closed: true });
          st.bars = S.lines([[[0, 0, 0], [0, 0, 0.01]]], { c: 'ink', w: 3.2, opacity: 0.9 });
          st.fiber = S.lines([[[0, 0, 0], [0, 0, 0.01]]], { c: 'muted', w: 1.2, opacity: 0.55 });
          st.lR = S.label(tx`\(\mathbb R\)`, [0, 0, 0], { math: true, align: 'end' });
          st.liftAll = S.tube([[0, 0, 0], [0, 0, 0.01]], { r: 0.026, c: 'c3', opacity: 0.4 });
          st.liftNow = S.tube([[0, 0, 0], [0, 0, 0.01]], { r: 0.046, c: 'c3', glow: 0.3 });
          st.baseAll = S.tube([[0, 0, 0], [0, 0, 0.01]], { r: 0.022, c: 'c1', opacity: 0.4 });
          st.baseNow = S.tube([[0, 0, 0], [0, 0, 0.01]], { r: 0.034, c: 'c1', glow: 0.2 });
          st.start = S.sphere([0, 0, 0], 0.075, { c: 'c3' }); st.end = S.sphere([0, 0, 0], 0.09, { c: 'c2' });
          st.bdot = S.sphere([0, 0, 0], 0.06, { c: 'hl' });
          st.proj = S.lines([[[0, 0, 0], [0, 0, 1]]], { c: 'hl', w: 2, opacity: 0.85 });
          st.hdl = S.handle([0, 0, 0], { c: 'hl', r: 0.1, facing: true, onDrag: (q) => {
            const c = st.cur, tt = Math.round(nearestT((x) => helixAt(phi(c.n, c.A, c.s, x), x, st.rng.c), q) * 100) / 100;
            st.tDraw = null; ctx.set('t', tt);
            return helixAt(phi(c.n, c.A, c.s, tt), tt, st.rng.c);
          } });
          st.hdl.castShadow = false;
          st.lStart = S.label(tx`\(\tilde\gamma(0)=0\)`, [0, 0, 0], { math: true, small: true, align: 'end', dx: -14, dy: 4 });
          st.lEnd = S.label(tx`\(\tilde\gamma(1)\)`, [0, 0, 0], { math: true, small: true, dx: 18, dy: -10 });
          st.lP = S.label(tx`\(p\)`, [0, 0, 1], { math: true, small: true, dx: 8 });
          S.label(tx`\(S^1\)`, [-R2 - 0.3, -0.3, 0], { math: true, align: 'end' });
          apply(); S.fitStage?.();
        },
        update() { apply(); },
        fallback() { st.flat = true; setTimeout(() => drawFallback(), 0); },
      });
      if (st.flat) drawFallback();

      st.anim?.stop(); st.ah.replaceChildren();
      let played = false;
      st.anim = L.animator(st.ah, (dt, tt, lab) => {
        const dur = 4.5, done = tt >= dur;
        if (!done) played = true;
        st.tDraw = done ? null : tt / dur;
        apply(); draw2D(); if (st.flat) drawFallback();
        lab.textContent = T(`t = ${(done ? st.cur.t : tt / dur).toFixed(2)}`, `t = ${(done ? st.cur.t : tt / dur).toFixed(2)}`);
        if (done && played) { played = false; if (st.cur.t < 1) setTimeout(() => ctx.set('t', 1), 0); }
        return !done;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Lift the loop', 'ループを持ち上げる') });
    },
  };

  /* ================= 3. the torus and the figure-eight (3D) ================= */
  const SPN = [['torus', 'トーラス'], ['figure-eight', '8 の字']];
  const NP3 = 320;
  // a tree of depth dmax: edges [from, to, letter]
  function treeEdges(dmax) {
    const out = [];
    const rec = (v, last, d) => { if (d >= dmax) return; for (const x of 'aAbB') { if (last && x === inv(last)) continue; const len = TR ** d, u = [v[0] + len * DIRS[x][0], v[1] + len * DIRS[x][1]]; out.push([v, u, x]); rec(u, x, d + 1); } };
    rec([0, 0], '', 0);
    return out;
  }
  const TREE = treeEdges(4);
  // the path at homotopy time s, as samples {d2: point of the 2D picture, d3: point in space, c: arclength fraction}
  function path3(sp, w, s) {
    if (sp === 0) {
      const l = Math.max(1, w.length);
      return L.seq(NP3 + 1, (k) => { const tau = k / NP3, [u, vv] = latticeAt(w, s, tau); return { d2: [u, vv], d3: torusAt(u, vv, 0.03 + (0.16 * tau * l) / 4), c: tau }; });
    }
    const sm = sampleMoves(treeMoves(w, s)), tot = sm[sm.length - 1].c || 1;
    return sm.map((q) => ({ d2: q.tr, d3: [q.f8[0], q.f8[1], ZF + 0.075 + 0.065 * q.c], c: q.c / tot, f8: q.f8 }));
  }
  const cutAt = (P, t) => { const out = []; for (const q of P) { if (q.c <= t + 1e-9) out.push(q); else break; } return out; };
  D['fg-torus-eight'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1); st.ah = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const sp = clamp(Math.round(v.space), 0, 1), wi = clamp(Math.round(v.w), 0, W3.length - 1), w = W3[wi], s = clamp(Math.round(v.s * 100) / 100, 0, 1), t = clamp(Math.round(v.t * 100) / 100, 0, 1);
      st.cur = { sp, wi, w, s, t };
      const sNow = () => st.sDraw ?? st.cur.s, red = reduce(w), [p, q] = abel(w), wt = wordTeX(w);
      L.setText(st.cap1, sp === 0
        ? T(tx`A torus with its two generating circles through the base point \(x_0\): \(a\) around the hole (blue) and \(b\) through it (orange). The teal loop is the word \(${wt}\), deformed by the homotopy \(s\). Successive passes are drawn slightly further from the surface so that they can be told apart. Drag the gold point along the loop; drag elsewhere to turn the torus.`, tx`基点 \(x_0\) を通る 2 本の生成元の円をもつトーラスです。\(a\) は穴のまわり（青）、\(b\) は穴を通る円（オレンジ）です。青緑のループは語 \(${wt}\) で、ホモトピー \(s\) で変形していきます。何度も通る部分を見分けられるよう、後の通過ほど表面から少し離して描いています。金色の点をループに沿ってドラッグし、それ以外の場所をドラッグするとトーラスが回ります。`)
        : T(tx`A figure-eight made of wire: two circles \(a\) (blue) and \(b\) (orange) joined at the base point \(x_0\). The teal loop is the word \(${wt}\); successive passes are stacked above the wire so that they can be told apart. The homotopy \(s\) pulls back every stretch that goes out along a circle and returns the same way, innermost first. Drag the gold point along the loop.`, tx`針金で作った 8 の字です。2 つの円 \(a\)（青）と \(b\)（オレンジ）が基点 \(x_0\) でつながっています。青緑のループは語 \(${wt}\) で、何度も通る部分を見分けられるよう、後の通過ほど針金の上に積み重ねて描いています。ホモトピー \(s\) は、円に沿って出ていって同じ道を戻ってくる部分を、内側のものから順に引き戻します。金色の点をループに沿ってドラッグしてください。`));
      L.setText(st.cap2, sp === 0
        ? T(tx`The lift to the universal cover \(\mathbb R^2\), starting at the origin. The lattice points \(\mathbb Z^2\) form the fiber over \(x_0\), and the shaded square is one copy of the torus. Each \(a\) steps right, each \(b\) steps up, so the lift ends at the exponent sums \((${p},${q})\), and the straight-line homotopy (teal) slides it onto the segment to that point (violet).`, tx`原点から出発する、普遍被覆 \(\mathbb R^2\) への持ち上げです。格子点 \(\mathbb Z^2\) が \(x_0\) の上のファイバーで、陰をつけた正方形がトーラス 1 枚分です。\(a\) ごとに右へ、\(b\) ごとに上へ 1 歩進むので、持ち上げは指数の和 \((${p},${q})\) で終わり、直線ホモトピー（青緑）がそれをその点への線分（紫）へ滑らせます。`)
        : T(tx`The lift to the universal cover of the figure-eight, the tree in which every vertex has four edges: \(a\) right, \(a^{-1}\) left, \(b\) up, \(b^{-1}\) down, each level drawn at \(0.47\) times the length of the one before. The vertices are the fiber over \(x_0\), one for each reduced word. The lift ends at the vertex of the reduced word \(${wordTeX(red)}\).`, tx`8 の字の普遍被覆への持ち上げです。普遍被覆は、どの頂点からも 4 本の辺が出る木で、\(a\) は右、\(a^{-1}\) は左、\(b\) は上、\(b^{-1}\) は下へ進み、各段の長さは一つ前の \(0.47\) 倍で描いています。頂点が \(x_0\) の上のファイバーで、簡約語と一対一に対応します。持ち上げは簡約語 \(${wordTeX(red)}\) の頂点で終わります。`));

      const draw2D = () => {
        const c = st.cur, sn = sNow(), P = path3(c.sp, c.w, sn), Pn = cutAt(P, c.t), here = Pn[Pn.length - 1];
        st.g2.replaceChildren();
        let f;
        if (c.sp === 0) {
          const P0 = path3(0, c.w, 0); let x0 = 0, x1 = 1, y0 = 0, y1 = 1;
          for (const r of P0) { x0 = Math.min(x0, r.d2[0]); x1 = Math.max(x1, r.d2[0]); y0 = Math.min(y0, r.d2[1]); y1 = Math.max(y1, r.d2[1]); }
          x0 = Math.floor(x0) - 0.6; x1 = Math.ceil(x1) + 0.6; y0 = Math.floor(y0) - 0.6; y1 = Math.ceil(y1) + 0.6;
          f = L.fig(st.g2, { x: [x0, x1], y: [y0, y1], equal: true, maxH: 470, xlabel: tx`\(u\)`, ylabel: tx`\(v\)`, ticksX: ints(Math.ceil(x0), Math.floor(x1)), ticksY: ints(Math.ceil(y0), Math.floor(y1)) });
          f.rect(0, 0, 1, 1, { c: 'muted', fill: 'muted', fo: 0.12, w: 1, layer: 'under' });
          for (let i = Math.ceil(x0); i <= x1; i++) for (let j = Math.ceil(y0); j <= y1; j++) f.dot(i, j, { c: 'muted', r: 2.6, layer: 'under' });
          let u = 0, vv = 0; for (const x of c.w) { const d = DIRS[x], u2 = u + d[0], v2 = vv + d[1]; f.seg([u, vv], [u2, v2], { c: x.toLowerCase() === 'a' ? 'c1' : 'c2', w: 2.2, op: 0.55 }); u = u2; vv = v2; }
          f.line([[0, 0], [p, q]], { c: 'c4', w: 1.8, dash: '7 4' });
          f.line(P.map((r) => r.d2), { c: 'c3', w: 1.6, op: 0.4 });
          if (Pn.length > 1) f.line(Pn.map((r) => r.d2), { c: 'c3', w: 3.2 });
          f.dot(0, 0, { c: 'ink', r: 5, layer: 'main' });
          f.dot(p, q, { c: 'c2', r: 6.5, layer: 'main' });
          f.text(p, q, tx`\((${p},${q})\)`, { anchor: 'start', dx: 10, dy: p === 0 && q === 0 ? 20 : -10, c: 'c2' });
        } else {
          f = L.fig(st.g2, { x: [-2.05, 2.05], y: [-2.05, 2.05], equal: true, maxH: 470, axes: false, grid: false });
          for (const [a, b, x] of TREE) f.seg(a, b, { c: x.toLowerCase() === 'a' ? 'c1' : 'c2', w: 1.4, op: 0.45 });
          if (P.length > 1) f.line(P.map((r) => r.d2), { c: 'c3', w: 1.6, op: 0.4 });
          if (Pn.length > 1) f.line(Pn.map((r) => r.d2), { c: 'c3', w: 3.4 });
          const e = treeEnd(c.w);
          f.dot(0, 0, { c: 'ink', r: 5, layer: 'main' });
          f.dot(e[0], e[1], { c: 'c2', r: 6.5, layer: 'main' });
          f.text(e[0], e[1], tx`\(${wordTeX(reduce(c.w))}\)`, { anchor: 'start', dx: 9, dy: -9, c: 'c2' });
        }
        f.handle(here.d2[0], here.d2[1], { c: 'hl', r: 6.5, label: T('point moving along the loop', 'ループに沿って動く点'), onDrag: (x, y) => {
          const PP = path3(st.cur.sp, st.cur.w, sNow()); let best = PP[0], bd = Infinity;
          for (const r of PP) { const d = (r.d2[0] - x) ** 2 + (r.d2[1] - y) ** 2; if (d < bd) { bd = d; best = r; } }
          ctx.set('t', clamp(Math.round(best.c * 100) / 100, 0, 1));
        } });
      };
      draw2D();

      L.legend(st.leg, [{ c: 'c1', label: T(tx`generator \(a\)`, tx`生成元 \(a\)`) }, { c: 'c2', label: T(tx`generator \(b\); the end of the lift`, tx`生成元 \(b\)、持ち上げの終点`) }, { c: 'c3', label: T(tx`the loop \(${wt}\) and its lift`, tx`ループ \(${wt}\) とその持ち上げ`) }, ...(sp === 0 ? [{ c: 'c4', dash: true, label: T(tx`the straight loop of class \((${p},${q})\)`, tx`類 \((${p},${q})\) のまっすぐなループ`) }] : []), { c: 'hl', kind: 'dot', label: T('the moving point', '動く点') }]);

      const notes = sp === 0
        ? (p === 0 && q === 0
          ? T(tx`The lift of \(${wt}\) is a closed path in \(\mathbb R^2\), so the straight-line homotopy shrinks it to the origin, and pushed down to the torus it shrinks the loop to \(x_0\). For \(aba^{-1}b^{-1}\) the lift is the boundary of the shaded square, and the homotopy sweeps across the square: on the torus the commutator bounds the whole surface. Hence \(ab=ba\) in \(\pi_1(T^2)\cong\mathbb Z^2\).`, tx`\(${wt}\) の持ち上げは \(\mathbb R^2\) の閉じた道なので、直線ホモトピーで原点まで縮み、トーラスへ押し下げるとループは \(x_0\) まで縮みます。\(aba^{-1}b^{-1}\) の持ち上げは陰をつけた正方形の周で、ホモトピーはその正方形を掃いていきます。トーラスの上では、交換子は曲面全体の縁になっているのです。したがって \(\pi_1(T^2)\cong\mathbb Z^2\) で \(ab=ba\) です。`)
          : T(tx`The lift ends at \((${p},${q})\), and so does the lift of every word with the same exponent sums. Two loops whose lifts end at the same point are homotopic: the straight-line homotopy in \(\mathbb R^2\) keeps both ends fixed, and here it carries \(${wt}\) onto the straight loop of slope \((${p},${q})\). Both \(ab\) and \(ba\) end at \((1,1)\), so they are homotopic and the generators commute.`, tx`持ち上げは \((${p},${q})\) で終わり、指数の和が同じどの語の持ち上げもそこで終わります。持ち上げの終点が同じ二つのループはホモトピックです。\(\mathbb R^2\) の直線ホモトピーは両端を固定したまま動き、ここでは \(${wt}\) を傾き \((${p},${q})\) のまっすぐなループへ運びます。\(ab\) と \(ba\) はどちらも \((1,1)\) で終わるので、ホモトピックであり、生成元は可換です。`))
        : (!red.length
          ? T(tx`Every letter of \(${wt}\) is cancelled by a later inverse, so the walk on the tree returns to the root. Retracting the backtracks, innermost first, is a homotopy that shrinks the loop to \(x_0\): the class is trivial.`, tx`\(${wt}\) のどの文字も後の逆元と打ち消し合うので、木の上の歩みは根に戻ります。後戻りを内側から順に引き戻すことはホモトピーで、ループは \(x_0\) まで縮みます。類は自明です。`)
          : red === w
            ? T(tx`The word \(${wt}\) is already reduced: it never goes out along a circle and straight back, so there is nothing to retract, and \(s\) changes nothing. Its lift ends at a vertex at distance ${red.length} from the root, not at the root, so the loop is not trivial. Compare \(ab\) and \(ba\): on the torus their lifts meet, on the tree they end at different vertices, so on the figure-eight \(ab\neq ba\).`, tx`語 \(${wt}\) はすでに簡約されています。円に沿って出ていってそのまま戻る部分がないので引き戻すものはなく、\(s\) を変えても何も起こりません。持ち上げは根ではなく、根から距離 ${red.length} の頂点で終わるので、ループは自明ではありません。\(ab\) と \(ba\) を比べてください。トーラスでは持ち上げの終点が一致しますが、木では別の頂点で終わるので、8 の字では \(ab\neq ba\) です。`)
            : T(tx`Retracting the cancelling pairs of \(${wt}\), innermost first, is a homotopy, and at \(s=1\) the loop has become the reduced word \(${wordTeX(red)}\). Nothing further can be retracted, and its lift ends at a vertex at distance ${red.length} from the root.`, tx`\(${wt}\) の打ち消し合う組を内側から順に引き戻すことはホモトピーで、\(s=1\) でループは簡約語 \(${wordTeX(red)}\) になります。それ以上引き戻せるものはなく、持ち上げは根から距離 ${red.length} の頂点で終わります。`));
      ctx.readout([
        { k: T('space', '空間'), v: T(SPN[sp][0], SPN[sp][1]) },
        { k: T('loop', 'ループ'), v: tx`\(${wt}\)` },
        { k: sp === 0 ? T(tx`class in \(\pi_1(T^2)=\mathbb Z^2\)`, tx`\(\pi_1(T^2)=\mathbb Z^2\) での類`) : T(tx`class in \(\pi_1=F(a,b)\)`, tx`\(\pi_1=F(a,b)\) での類`), v: sp === 0 ? tx`\((${p},${q})\)` : tx`\(${wordTeX(red)}\)`, tone: 'key' },
        { k: T('lift ends at', '持ち上げの終点'), v: sp === 0 ? tx`\((${p},${q})\)` : T(tx`vertex \(${wordTeX(red)}\), distance ${red.length}`, tx`頂点 \(${wordTeX(red)}\)、距離 ${red.length}`) },
        { k: T('trivial?', '自明か'), v: (sp === 0 ? p === 0 && q === 0 : !red.length) ? T('yes', 'はい') : T('no', 'いいえ'), tone: (sp === 0 ? p === 0 && q === 0 : !red.length) ? 'good' : 'warn' },
      ], notes);

      const drawFallback = () => {
        st.v3.replaceChildren();
        const c = st.cur, P = path3(c.sp, c.w, sNow()), Pn = cutAt(P, c.t);
        if (c.sp === 0) {
          const ff = L.fig(st.v3, { x: [-0.08, 1.08], y: [-0.08, 1.08], equal: true, axes: false, grid: false, maxH: 420 });
          ff.rect(0, 0, 1, 1, { c: 'muted', fill: 'muted', fo: 0.12, w: 1.4 });
          ff.seg([0, 0], [1, 0], { c: 'c1', w: 2.4 }); ff.seg([0, 1], [1, 1], { c: 'c1', w: 2.4 }); ff.seg([0, 0], [0, 1], { c: 'c2', w: 2.4 }); ff.seg([1, 0], [1, 1], { c: 'c2', w: 2.4 });
          let seg = [];
          const flush = () => { if (seg.length > 1) ff.line(seg, { c: 'c3', w: 2.8 }); seg = []; };
          let prev = null;
          for (const r of Pn) { const m = [r.d2[0] - Math.floor(r.d2[0] + 1e-9), r.d2[1] - Math.floor(r.d2[1] + 1e-9)]; if (prev && Math.hypot(m[0] - prev[0], m[1] - prev[1]) > 0.5) flush(); seg.push(m); prev = m; }
          flush();
          L.setText(st.cap1, T(tx`The torus as the unit square with opposite sides glued (blue to blue, orange to orange), and the loop drawn in it; it leaves through a side and comes back through the opposite one.`, tx`向かい合う辺を貼り合わせた単位正方形としてのトーラス（青と青、オレンジとオレンジ）と、その中に描いたループです。ループは辺から出て、向かいの辺から戻ってきます。`));
        } else {
          const ff = L.fig(st.v3, { x: [-2.5, 2.5], y: [-1.4, 1.4], equal: true, axes: false, grid: false, maxH: 420 });
          ff.circle(-RF, 0, RF, { c: 'c1', w: 2.4 }); ff.circle(RF, 0, RF, { c: 'c2', w: 2.4 });
          if (Pn.length > 1) ff.line(Pn.map((r) => { const k = 1 + 0.06 * r.c * 4; return [r.f8[0] * k, r.f8[1] * k]; }), { c: 'c3', w: 2.8 });
          ff.dot(0, 0, { c: 'ink', r: 5, layer: 'main' });
          L.setText(st.cap1, T(tx`The figure-eight, two circles \(a\) and \(b\) joined at \(x_0\), with the loop drawn slightly enlarged as it goes on so that the passes can be told apart.`, tx`2 つの円 \(a\) と \(b\) を \(x_0\) でつないだ 8 の字と、そのループです。通過を見分けられるよう、進むにつれて少し拡大して描いています。`));
        }
      };

      const apply = () => {
        const S = st.S; if (!S || st.flat) return;
        const c = st.cur, P = path3(c.sp, c.w, sNow()), Pn = cutAt(P, c.t), here = Pn[Pn.length - 1];
        for (const o of st.torusObjs) o.visible = c.sp === 0;
        for (const o of st.eightObjs) o.visible = c.sp === 1;
        for (const l of st.torusLabels) l.show(c.sp === 0);
        for (const l of st.eightLabels) l.show(c.sp === 1);
        setTube(st.pathAll, P.map((r) => r.d3));
        if (Pn.length > 1) setTube(st.pathNow, Pn.map((r) => r.d3)); else st.pathNow.visible = false;
        st.hdl.at(here.d3);
        st.base.at(c.sp === 0 ? torusAt(0, 0, 0) : [0, 0, ZF]);
        S.invalidate();
      };

      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.8, maxH: 540, camera: [3.6, -6.4, 4.6], target: [0, 0, 0.7], fov: 34,
        label: T('A torus or a figure-eight with a loop on it. Drag to rotate, drag the gold point along the loop.', 'ループをのせたトーラスまたは 8 の字の 3D 図。ドラッグで回転、金色の点をループに沿ってドラッグできます。'),
        init(S) {
          st.flat = false; st.S = S;
          const torus = S.surface((u, w2) => torusAt(u, w2, 0), { u: [0, 1], v: [0, 1], nu: 144, nv: 64, c: '#d9d3c7', rough: 0.34, coat: 0.6, wire: true, wireEvery: 12, wireEveryV: 8 });
          const ga = S.tube((x) => torusAt(x, 0, 0.012), { t: [0, 1], n: 200, r: 0.026, c: 'c1', closed: true });
          const gb = S.tube((x) => torusAt(0, x, 0.012), { t: [0, 1], n: 120, r: 0.026, c: 'c2', closed: true });
          st.torusObjs = [torus, ga, gb];
          const wire = { metal: 0.9, rough: 0.28, coat: 0.2 };
          const ea = S.tube((x) => [-RF + RF * Math.cos(TAU * x), RF * Math.sin(TAU * x), ZF], { t: [0, 1], n: 160, r: 0.05, c: '#c3c8ce', ...wire, closed: true });
          const eb = S.tube((x) => [RF - RF * Math.cos(TAU * x), RF * Math.sin(TAU * x), ZF], { t: [0, 1], n: 160, r: 0.05, c: '#c3c8ce', ...wire, closed: true });
          const ta = S.tube((x) => [-RF + (RF + 0.075) * Math.cos(TAU * x), (RF + 0.075) * Math.sin(TAU * x), ZF], { t: [0.04, 0.96], n: 140, r: 0.016, c: 'c1' });
          const tb = S.tube((x) => [RF - (RF + 0.075) * Math.cos(TAU * x), (RF + 0.075) * Math.sin(TAU * x), ZF], { t: [0.04, 0.96], n: 140, r: 0.016, c: 'c2' });
          st.eightObjs = [ea, eb, ta, tb];
          st.pathAll = S.tube([[0, 0, 0], [0, 0, 0.01]], { r: 0.022, c: 'c3', opacity: 0.4 });
          st.pathNow = S.tube([[0, 0, 0], [0, 0, 0.01]], { r: 0.034, c: 'c3', glow: 0.25 });
          st.base = S.sphere([0, 0, 0], 0.07, { c: 'ink' });
          st.hdl = S.handle([0, 0, 0], { c: 'hl', r: 0.1, facing: true, onDrag: (qq) => {
            const c = st.cur, P = path3(c.sp, c.w, sNow()); let best = P[0], bd = Infinity;
            for (const r of P) { const d = (r.d3[0] - qq.x) ** 2 + (r.d3[1] - qq.y) ** 2 + (r.d3[2] - qq.z) ** 2; if (d < bd) { bd = d; best = r; } }
            ctx.set('t', clamp(Math.round(best.c * 100) / 100, 0, 1));
            return best.d3;
          } });
          st.hdl.castShadow = false;
          st.torusLabels = [S.label(tx`\(a\)`, torusAt(0.36, 0, 0.12), { math: true, c: 'c1' }), S.label(tx`\(b\)`, torusAt(0, 0.3, 0.12), { math: true, c: 'c2', dx: 10 }), S.label(tx`\(x_0\)`, torusAt(0, 0, 0.1), { math: true, small: true, dx: 16, dy: 26 })];
          st.eightLabels = [S.label(tx`\(a\)`, [-2 * RF - 0.15, 0, ZF], { math: true, c: 'c1', align: 'end' }), S.label(tx`\(b\)`, [2 * RF + 0.15, 0, ZF], { math: true, c: 'c2' }), S.label(tx`\(x_0\)`, [0, 0, ZF], { math: true, small: true, dx: 8, dy: 18 })];
          apply(); S.fitStage?.();
        },
        update() { apply(); },
        fallback() { st.flat = true; setTimeout(() => drawFallback(), 0); },
      });
      if (st.flat) drawFallback();

      st.anim?.stop(); st.ah.replaceChildren();
      let played = false;
      st.anim = L.animator(st.ah, (dt, tt, lab) => {
        const dur = 4, done = tt >= dur;
        if (!done) played = true;
        st.sDraw = done ? null : tt / dur;
        apply(); draw2D(); if (st.flat) drawFallback();
        lab.textContent = T(`s = ${(done ? st.cur.s : tt / dur).toFixed(2)}`, `s = ${(done ? st.cur.s : tt / dur).toFixed(2)}`);
        if (done && played) { played = false; if (st.cur.s < 1) setTimeout(() => ctx.set('s', 1), 0); }
        return !done;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Run the homotopy', 'ホモトピーを動かす') });
    },
  };
})();
