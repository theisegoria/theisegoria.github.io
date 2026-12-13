'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  // numbers for TeX: fixed decimals, no exponent, no negative zero
  const fmt = (x, d = 3) => { if (!Number.isFinite(x)) return '\\infty'; const a = Number(x.toFixed(d)); return a === 0 ? '0' : (a < 0 ? '-' : '') + String(Math.abs(a)); };
  const sci = (x, d = 2) => { if (x === 0) return '0'; if (x >= 1e-3) return fmt(x, 4); const e = Math.floor(Math.log10(x)), m = x / 10 ** e; return `${m.toFixed(d)}\\times10^{${e}}`; };

  /* ---------------- models (no DOM) ----------------
   * 1. Heine-Borel. The cover of a subset of [0, 1] by the open intervals U_x = (x - d(x), x + d(x)), d(x) = s x + eps,
   *    one for each point x of the set. A finite subfamily is extracted by walking leftward from the right end: each new
   *    member contains the left end L_k of the previous one and overlaps it by a fifth of its radius,
   *    R_{k+1} = L_k + d_k / 5. That gives the affine recurrence x_{k+1} = rho x_k - (9/5) eps / (1 + s),
   *    rho = (1 - 4s/5) / (1 + s). With eps > 0 it reaches 0 after finitely many steps; with eps = 0 it is geometric,
   *    x_k = x_0 rho^k, and every finite subfamily leaves (0, min L) uncovered (open set) or misses 0 (closed set).
   * 2. The topologist's sine curve: G = {(x, sin 1/x) : 0 < x <= 1} together with the bar {0} x [-1, 1]. Crossings of a
   *    level y0 sit at 1/x = asin y0 + 2 pi m or pi - asin y0 + 2 pi m; the path t -> (1 - t, sin(1/(1 - t))) has
   *    peaks y = +-1 at 1/(1 - t) = pi/2 + pi m, accumulating at t = 1.
   * 3. Quotients of the square [0,1]^2: the left and right edges glued straight (u = +1) or with a flip v -> 1 - v
   *    (u = -1); the bottom and top edges glued straight (v = 1) or left free (v = 0). The polygon word gives V, E, F,
   *    the Euler characteristic, orientability and the number of boundary circles. The 3D picture bends a spine (the u
   *    direction) into a circle and the cross-section (the v direction) into a circle or a figure eight, with a half
   *    twist when the u gluing flips.
   */

  /* ---- 1. Heine-Borel ---- */
  const MU = 0.2;
  const hbRho = (s) => (1 - s + MU * s) / (1 + s);
  const hbStart = (closed, s) => (closed ? 1 : 1 / (1 + s / 2));
  const hbShift = (s, eps) => ((2 - MU) * eps) / (1 + s);          // x_{k+1} = rho x_k - shift
  const hbClosedForm = (closed, s, eps, k) => { const r = hbRho(s), xs = -hbShift(s, eps) / (1 - r), x0 = hbStart(closed, s); return xs + r ** k * (x0 - xs); };
  function hbChain(closed, s, eps, maxN = 240) {
    const iv = []; let x = hbStart(closed, s), done = false, clamped = false;
    for (let k = 0; k < maxN; k++) {
      const d = s * x + eps, Lk = x - d, Rk = x + d;
      iv.push({ x, L: Lk, R: Rk, d });
      if (closed ? Lk < 0 : Lk <= 0) { done = true; break; }
      let xn = (Lk + MU * d - eps) / (1 + s);
      if (xn <= 0) { xn = closed ? 0 : Lk / 2; clamped = true; }
      x = xn;
    }
    return { iv, n: iv.length, finite: done, clamped, rho: hbRho(s) };
  }
  // is the point y inside the union of the open intervals?
  const hbCovers = (iv, y) => iv.some((I) => I.L < y && y < I.R);
  /* Lebesgue number of a finite cover of [a, b] by open intervals: the minimum over x of
     max_k min(x - L_k, R_k - x). The minimum of this upper envelope of tents is at a or b or where a falling side
     R_j - x meets a rising side x - L_i, at x = (L_i + R_j) / 2. */
  function lebesgue(iv, a = 0, b = 1) {
    const f = (x) => { let m = -Infinity; for (const I of iv) { const v = Math.min(x - I.L, I.R - x); if (v > m) m = v; } return m; };
    const cand = [a, b];
    for (const I of iv) cand.push(I.L, I.R);
    for (const I of iv) for (const J of iv) cand.push((I.L + J.R) / 2);
    let best = Infinity, at = a;
    for (const x of cand) if (x >= a && x <= b) { const v = f(x); if (v < best) { best = v; at = x; } }
    return { lambda: Math.max(0, best), at, f };
  }

  /* ---- 2. the topologist's sine curve ---- */
  const sineY = (x) => Math.sin(1 / x);
  // the graph for xlo <= x <= xhi, evenly spaced in theta = 1/x, with the x step capped at dxMax
  function sinePts(xlo, xhi, perOsc = 22, dxMax = 0.004, maxPts = 9000) {
    const out = []; let th = 1 / xhi; const th1 = 1 / xlo;
    while (th < th1 && out.length < maxPts) { out.push([1 / th, Math.sin(th)]); th += Math.min(TAU / perOsc, dxMax * th * th); }
    out.push([xlo, Math.sin(th1)]);
    return out;
  }
  // the largest k values x < xmax (xmax <= 1) at which the graph crosses the level y0, largest first
  function crossings(y0, xmax, k = 8) {
    const a = Math.asin(clamp(y0, -1, 1)), th0 = 1 / xmax, out = [];
    const bases = Math.abs(Math.abs(y0) - 1) < 1e-12 ? [a] : [a, PI - a];
    for (const base of bases) {
      let m = Math.ceil((th0 - base) / TAU); if (base + TAU * m <= th0) m++;
      for (let i = 0; i < k; i++) out.push(1 / (base + TAU * (m + i)));
    }
    return out.sort((p, q) => q - p).slice(0, k);
  }
  // local maxima of sin(1/x) on [a, 1]: theta = pi/2 + 2 pi k in [1, 1/a]
  const peaksOn = (a) => (1 / a < PI / 2 ? 0 : Math.floor((1 / a - PI / 2) / TAU) + 1);
  const pathAt = (t) => [1 - t, Math.sin(1 / (1 - t))];
  // times t > 1 - r at which the path is at height +-1 outside the band |y - y0| < r, first k
  function escapes(y0, r, k = 10) {
    const out = [], th0 = 1 / r;
    let m = Math.ceil((th0 - PI / 2) / PI); if (m < 0) m = 0;
    while (out.length < k && m < 4000) {
      const th = PI / 2 + PI * m, y = m % 2 === 0 ? 1 : -1;
      if (th > th0 && Math.abs(y - y0) >= r) out.push({ t: 1 - 1 / th, y, th });
      m++;
    }
    return out;
  }

  /* ---- 3. quotients of the square ---- */
  const SQ = 2.4;
  const SURF = [
    { key: 'cylinder', u: 1, v: 0, Rf: 0.95, hf: 1.2, word: [['c', 1], ['a', 1], ['d', 1], ['a', -1]] },
    { key: 'mobius', u: -1, v: 0, Rf: 1.25, hf: 0.55, word: [['c', 1], ['a', 1], ['d', 1], ['a', 1]] },
    { key: 'torus', u: 1, v: 1, Rf: 1.3, word: [['b', 1], ['a', 1], ['b', -1], ['a', -1]] },
    { key: 'klein', u: -1, v: 1, Rf: 1.4, A: 0.62, B: 0.4, word: [['b', 1], ['a', 1], ['b', -1], ['a', 1]] },
  ];
  /* V, E, F, Euler characteristic, orientability and boundary circles of a polygon with edge word [[letter, +-1], ...]
     read counterclockwise. Edge i runs from corner i to corner i + 1; a letter used twice is glued, once is free. */
  function wordInvariants(word) {
    const n = word.length, par = Array.from({ length: n }, (_, i) => i);
    const find = (i) => (par[i] === i ? i : (par[i] = find(par[i])));
    const uni = (a, b) => { a = find(a); b = find(b); if (a !== b) par[a] = b; };
    const ends = (i) => (word[i][1] > 0 ? [i, (i + 1) % n] : [(i + 1) % n, i]);
    const occ = {}; word.forEach(([l], i) => (occ[l] = occ[l] || []).push(i));
    let orientable = true; const free = [];
    for (const l of Object.keys(occ)) {
      const o = occ[l];
      if (o.length === 2) { const [s1, e1] = ends(o[0]), [s2, e2] = ends(o[1]); uni(s1, s2); uni(e1, e2); if (word[o[0]][1] === word[o[1]][1]) orientable = false; }
      else free.push(o[0]);
    }
    const corner = Array.from({ length: n }, (_, i) => find(i)), cls = [...new Set(corner)];
    const V = cls.length, E = Object.keys(occ).length, F = 1, chi = V - E + F;
    const bp = new Map(); const bf = (x) => { if (!bp.has(x)) bp.set(x, x); const p = bp.get(x); if (p === x) return x; const r = bf(p); bp.set(x, r); return r; };
    for (const i of free) { const a = bf(find(i)), b = bf(find((i + 1) % n)); if (a !== b) bp.set(a, b); }
    const b = new Set(free.map((i) => bf(find(i)))).size;
    const k = orientable ? (2 - chi - b) / 2 : 2 - chi - b;
    return { V, E, F, chi, orientable, b, genus: k, corner: corner.map((c) => cls.indexOf(c)) };
  }
  // a point of the plane carried into the square by the identifications (free edges clamp)
  function reduceUV(si, x, y) {
    const S = SURF[si]; let u = x, v = y;
    const k = Math.floor(u);
    if (k !== 0 && !(k === 1 && u === 1)) { u -= k; if (S.u < 0 && (k & 1)) v = 1 - v; }
    if (S.v) { const j = Math.floor(v); if (j !== 0 && !(j === 1 && v === 1)) v -= j; } else v = clamp(v, 0, 1);
    return [u, v];
  }
  // the images of p under the gluing group that lie near the square
  function lifts(si, pu, pv) {
    const S = SURF[si], out = [];
    for (let i = -1; i <= 1; i++) {
      const vv = S.u < 0 && (i & 1) ? 1 - pv : pv;
      for (const j of S.v ? [-1, 0, 1] : [0]) out.push([pu + i, vv + j]);
    }
    return out;
  }
  // bend a straight piece of length len, arc parameter tau in [-len/2, len/2], through total angle phi:
  // returns [bulge, along], centered so the shape stays balanced about the origin
  function curl2(tau, phi, len) {
    if (phi < 1e-7) return [0, tau];
    const R = len / phi, a = tau / R, mid = (phi <= PI ? R * (1 - Math.cos(phi / 2)) : 2 * R) / 2;
    return [R * (1 - Math.cos(a)) - mid, R * Math.sin(a)];
  }
  // stages of the gluing: section curl a, figure-eight pinch k (Klein bottle only), spine bend b
  function stages(si, g) {
    const S = SURF[si];
    if (!S.v) return { a: 0, k: 0, b: ease(clamp(g, 0, 1)) };
    if (si === 3) return { a: ease(clamp(g / 0.3, 0, 1)), k: ease(clamp((g - 0.3) / 0.2, 0, 1)), b: ease(clamp((g - 0.5) / 0.5, 0, 1)) };
    return { a: ease(clamp(g / 0.5, 0, 1)), k: 0, b: ease(clamp((g - 0.5) / 0.5, 0, 1)) };
  }
  function embed(si, g, u, v) {
    const S = SURF[si], st = stages(si, g);
    let p, q;
    if (!S.v) { p = 0; q = lerp(SQ / 2, S.hf, st.b) * (2 * v - 1); }
    else {
      const c = curl2(SQ * (v - 0.5), TAU * st.a, SQ); p = c[0]; q = c[1];
      if (st.k > 0) { const ph = TAU * (v - 0.5); p = lerp(p, S.A * Math.sin(ph), st.k); q = lerp(q, S.B * Math.sin(2 * ph), st.k); }
    }
    if (S.u < 0) { const al = PI * st.b * (u - 0.5), ca = Math.cos(al), sa = Math.sin(al); const p2 = p * ca - q * sa; q = p * sa + q * ca; p = p2; }
    const len = lerp(SQ, TAU * S.Rf, st.b), phi = TAU * st.b, sp = curl2(len * (u - 0.5), phi, len), th = phi * (u - 0.5);
    // spine point (x = along, y = bulge), outward normal (sin th, -cos th, 0), section plane spanned by it and z
    return [sp[1] + p * Math.sin(th), sp[0] - p * Math.cos(th), q];
  }

  const M = { MU, hbRho, hbStart, hbShift, hbClosedForm, hbChain, hbCovers, lebesgue,
    sineY, sinePts, crossings, peaksOn, pathAt, escapes,
    SQ, SURF, wordInvariants, reduceUV, lifts, curl2, stages, embed };
  (window.LabModels = window.LabModels || {})['point-set-topology'] = M;

  /* ================= 1. Heine-Borel: finite subcovers ================= */
  const LOGMIN = -4.2, LOGMAX = 0.35;
  D['top-heine-borel'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const closed = Math.round(v.cl) === 0, s = Math.round(v.s * 100) / 100, eps = Math.round(v.eps * 1e4) / 1e4;
      const ch = hbChain(closed, s, eps), iv = ch.iv, rho = ch.rho;
      const X0 = -0.15, X1 = 1.15;
      const shown = ch.finite ? iv : iv.filter((I) => I.R - I.L > 0.014);
      const logShown = ch.finite ? iv : iv.filter((I) => Math.log10(I.R) > LOGMIN + 0.05);
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The set ${closed ? tx`\([0,1]\)` : tx`\((0,1)\)`} (black) and the members of the cover that the walk picks, from right to left. Each bar is an open interval \(U_x\) with its center \(x\) marked; hollow ends are not included. ${ch.finite ? 'The gold member is the one that finally reaches 0.' : 'The walk never reaches 0.'}`,
        tx`集合 ${closed ? tx`\([0,1]\)` : tx`\((0,1)\)`}（黒）と、右から左へ進む手順が選んだ被覆の開集合です。各棒は開区間 \(U_x\) で、中心 \(x\) に印をつけています。白抜きの端は含まれません。${ch.finite ? '金色の開集合が最後に 0 まで届くものです。' : 'この手順は決して 0 に届きません。'}`));
      const g1 = L.h('div', '', c1), ah = L.h('div', '', c1);
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The same members on a logarithmic scale, member \(k\) on row \(k\). With \(\varepsilon=0\) every bar has the same length \(\log\frac{1+s}{1-s}\), so the staircase marches left forever. With \(\varepsilon>0\) the bars widen below \(x=\varepsilon/s\) and one of them swallows 0.`,
        tx`同じ開集合を対数目盛りで描き、\(k\) 番目を \(k\) 行目に置いています。\(\varepsilon=0\) ではどの棒も同じ長さ \(\log\frac{1+s}{1-s}\) なので、階段はどこまでも左へ進みます。\(\varepsilon>0\) なら \(x=\varepsilon/s\) より左で棒が広がり、そのうちの一本が 0 を飲み込みます。`));
      const g2 = L.h('div', '', c2), leg = L.h('div', '', ctx.host);

      const YS = 0.07, lev = (k) => 0.24 + 0.165 * (k % 5);
      const f = L.fig(g1, { x: [X0, X1], y: [0, 1.04], aspect: 0.66, maxH: 430, xlabel: tx`\(x\)`, ticksY: [], grid: false });
      f.seg([0, YS], [1, YS], { c: 'ink', w: 4 });
      for (const e of [0, 1]) f.dot(e, YS, { c: 'ink', r: 5, hollow: !closed, layer: 'main' });
      if (!ch.finite && closed) { f.dot(0, YS, { c: 'c2', r: 6.5, layer: 'main' }); f.text(0, YS, T('in no member', 'どの開集合にも入らない'), { anchor: 'start', dx: 10, dy: -12, small: true, c: 'c2', layer: 'main' }); }
      if (!ch.finite && !closed) { const Lm = shown[shown.length - 1].L; f.seg([0, YS], [Lm, YS], { c: 'c2', w: 6 }); f.text(0, YS, T('never covered by finitely many', '有限個では覆えない部分'), { anchor: 'start', dx: 10, dy: -12, small: true, c: 'c2', layer: 'main' }); }

      const K2 = Math.max(1, logShown.length - 1);
      const f2 = L.fig(g2, { x: [LOGMIN, LOGMAX], y: [-0.8, K2 + Math.max(1.6, 0.09 * K2)], aspect: 0.66, maxH: 430, xlabel: T(tx`\(x\), logarithmic scale`, tx`\(x\)（対数目盛り）`), ylabel: T(tx`member \(k\)`, tx`開集合の番号 \(k\)`),
        ticksX: [[-4, '0.0001'], [-3, '0.001'], [-2, '0.01'], [-1, '0.1'], [0, '1']] });
      if (eps > 0 && Math.log10(eps / s) > LOGMIN + 0.1) { const xe = Math.log10(eps / s); f2.vline(xe, { c: 'c2', dash: '5 4', w: 1.4 }); f2.text(xe, K2 + Math.max(1.6, 0.09 * K2), tx`\(x=\varepsilon/s\)`, { anchor: 'end', dx: -6, dy: 16, small: true, c: 'c2', layer: 'main' }); }
      f2.vline(0, { c: 'muted', w: 1, dash: '2 3' });
      if (!ch.finite) f2.text(LOGMIN, -0.8, T('and so on, forever', 'この先もずっと続きます'), { anchor: 'start', dx: 8, dy: -10, small: true, c: 'c2', layer: 'main' });

      const drawIv = (m) => {
        f.clear('over'); f2.clear('over');
        for (let k = 0; k < Math.min(m, shown.length); k++) {
          const I = shown[k], y = lev(k), last = ch.finite && k === iv.length - 1, c = last ? 'hl' : 'c1';
          const a = Math.max(I.L, X0), b = Math.min(I.R, X1);
          if (I.R > X1) f.arrow([a, y], [X1, y], { c, w: 3.4, layer: 'over' }); else f.seg([a, y], [b, y], { c, w: 3.4, layer: 'over' });
          if (f.X(b) - f.X(a) > 12) { f.dot(I.L, y, { c, r: 3.8, hollow: true, layer: 'over' }); if (I.R <= X1) f.dot(I.R, y, { c, r: 3.8, hollow: true, layer: 'over' }); }
          if (f.X(b) - f.X(a) > 5) f.dot(I.x, y, { c, r: 2.6, layer: 'over' });
          if (last) f.text(Math.max(I.R, X0), y, T('contains 0', '0 を含む'), { anchor: 'start', dx: 8, dy: 4, small: true, c: 'hl', layer: 'over' });
        }
        for (let k = 0; k < Math.min(m, logShown.length); k++) {
          const I = logShown[k], last = ch.finite && k === iv.length - 1, b = Math.min(Math.log10(I.R), LOGMAX);
          if (I.L <= 0) f2.arrow([b, k], [LOGMIN, k], { c: 'hl', w: 3.2, layer: 'over' });
          else { const a = Math.max(Math.log10(I.L), LOGMIN); f2.seg([a, k], [b, k], { c: last ? 'hl' : 'c1', w: 3.2, layer: 'over' }); }
        }
      };
      const total = Math.max(shown.length, logShown.length), dur = clamp(total * 0.12, 2, 7);
      st.anim = L.animator(ah, (dt, t, lab) => {
        const m = Math.min(total, 1 + Math.floor((t / dur) * total));
        drawIv(m);
        lab.textContent = ch.finite ? T(`${Math.min(m, iv.length)} of ${iv.length} members`, `${iv.length} 個中 ${Math.min(m, iv.length)} 個`) : T(`${m} members, and the walk goes on`, `${m} 個、手順はまだ続きます`);
        return m < total;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Build the cover', '被覆を組み立てる') });

      L.legend(leg, [{ c: 'ink', label: T('the set', '集合') }, { c: 'c1', label: tx`\(U_x=(x-\delta(x),\,x+\delta(x))\)` }, ...(ch.finite ? [{ c: 'hl', label: T('the member that contains 0', '0 を含む開集合') }, { c: 'c2', dash: true, label: T(tx`\(x=\varepsilon/s\): below it the floor \(\varepsilon\) dominates the radius`, tx`\(x=\varepsilon/s\)：これより左では半径の大部分が下限 \(\varepsilon\) です`) }] : [{ c: 'c2', label: closed ? T('the point 0, in no member', 'どの開集合にも入らない点 0') : T('what finitely many members miss', '有限個の開集合では取りこぼす部分') }])]);
      const items = [
        { k: T('set', '集合'), v: closed ? tx`\([0,1]\)` : tx`\((0,1)\)` },
        { k: T('radius', '半径'), v: tx`\(\delta(x)=${fmt(s, 2)}\,x+${fmt(eps, 4)}\)` },
        { k: T('members of the finite subcover', '有限部分被覆の個数'), v: ch.finite ? tx`\(${iv.length}\)` : T('none exists', '存在しない'), tone: ch.finite ? 'key' : 'warn' },
        { k: tx`\(\rho=\frac{1-0.8s}{1+s}\)`, v: tx`\(${fmt(rho, 4)}\)` },
      ];
      let note;
      if (ch.finite) {
        const lb = lebesgue(iv, closed ? 0 : 1e-12, 1);
        items.push({ k: T('Lebesgue number', 'ルベーグ数'), v: tx`\(${sci(lb.lambda)}\)`, tone: 'good' });
        note = T(tx`Finitely many members suffice. Every subset of ${closed ? tx`\([0,1]\)` : tx`\((0,1)\)`} of diameter less than the Lebesgue number lies inside one of them. Make \(\varepsilon\) smaller and the count grows like \(\log(1/\varepsilon)/\log(1/\rho)\), but it stays finite as long as the member around 0 has positive radius.`,
          tx`有限個の開集合で足ります。直径がルベーグ数より小さい部分集合は、どれもそのうちの一つに含まれます。\(\varepsilon\) を小さくすると個数は \(\log(1/\varepsilon)/\log(1/\rho)\) 程度で増えますが、0 のまわりの開集合が正の半径をもつかぎり有限のままです。`);
      } else if (closed) {
        items.push({ k: T('is it a cover?', '被覆になっているか'), v: T(tx`no: \(U_0=(0,0)=\varnothing\)`, tx`いいえ：\(U_0=(0,0)=\varnothing\)`), tone: 'warn' });
        note = T(tx`With \(\varepsilon=0\) the interval at \(x=0\) is empty, so the point 0 lies in no member: this family does not cover \([0,1]\) at all. Heine-Borel is not contradicted. Any genuine cover of \([0,1]\) must contain some open set around 0, and that set already holds an interval \([0,r)\), after which finitely many members finish the job.`,
          tx`\(\varepsilon=0\) では \(x=0\) の区間は空なので、点 0 はどの開集合にも入りません。この族はそもそも \([0,1]\) の被覆ではないので、ハイネ・ボレルの定理とは矛盾しません。\([0,1]\) の本物の被覆は 0 のまわりの開集合を必ず含み、それは区間 \([0,r)\) を含むので、あとは有限個で覆い尽くせます。`);
      } else {
        const Lm = shown[shown.length - 1].L;
        items.push({ k: T(tx`still uncovered after ${shown.length} members`, tx`${shown.length} 個のあとに残る部分`), v: tx`\((0,\,${sci(Lm)}]\)`, tone: 'warn' });
        note = T(tx`Every point of \((0,1)\) is inside its own \(U_x\), so this is an open cover. But any finite subfamily \(U_{x_1},\dots,U_{x_n}\) misses \((0,\min_i x_i(1-s)]\): an open cover with no finite subcover, so \((0,1)\) is not compact. The missing ingredient is the limit point 0, which is not in the set.`,
          tx`\((0,1)\) のどの点も自分の \(U_x\) に入るので、これは開被覆です。しかし有限個の \(U_{x_1},\dots,U_{x_n}\) は \((0,\min_i x_i(1-s)]\) を取りこぼします。有限部分被覆をもたない開被覆があるので、\((0,1)\) はコンパクトではありません。欠けているのは、集合に入っていない極限点 0 です。`);
      }
      ctx.readout(items, note);
    },
  };

  /* ================= 2. the topologist's sine curve ================= */
  // Liang-Barsky clipping of a polyline to a box, returning the visible pieces
  function clipSeg(p, q, B) {
    let t0 = 0, t1 = 1; const dx = q[0] - p[0], dy = q[1] - p[1];
    const P = [-dx, dx, -dy, dy], Q = [p[0] - B[0], B[1] - p[0], p[1] - B[2], B[3] - p[1]];
    for (let k = 0; k < 4; k++) {
      if (P[k] === 0) { if (Q[k] < 0) return null; continue; }
      const r = Q[k] / P[k];
      if (P[k] < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; }
    }
    return { a: [p[0] + t0 * dx, p[1] + t0 * dy], b: [p[0] + t1 * dx, p[1] + t1 * dy], t0, t1 };
  }
  function clipLine(pts, B) {
    const out = []; let cur = null;
    for (let i = 0; i + 1 < pts.length; i++) {
      const c = clipSeg(pts[i], pts[i + 1], B);
      if (!c) { if (cur) { out.push(cur); cur = null; } continue; }
      if (cur && c.t0 === 0) cur.push(c.b); else { if (cur) out.push(cur); cur = [c.a, c.b]; }
      if (c.t1 < 1) { out.push(cur); cur = null; }
    }
    if (cur) out.push(cur);
    return out;
  }
  const XLO = 1 / 700;
  D['top-sine-curve'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const y0 = clamp(Math.round(v.y0 * 100) / 100, -1, 1), r = clamp(Math.round(v.r * 100) / 100, 0.02, 0.5), t = clamp(Math.round(v.t * 1000) / 1000, 0, 0.995), xt = 1 - t, yt = sineY(xt);
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The topologist's sine curve: the graph \(G\) of \(\sin(1/x)\), \(0<x\le1\) (blue), and the bar \(\{0\}\times[-1,1]\) (orange). The teal stretch is a path that starts at \((1,\sin1)\) and runs left along \(G\). Drag its gold tip toward the bar, and drag the orange point up and down the bar.`,
        tx`位相幾何学者の正弦曲線です。\(\sin(1/x)\)（\(0<x\le1\)）のグラフ \(G\)（青）と棒 \(\{0\}\times[-1,1]\)（オレンジ）からなります。青緑の部分は \((1,\sin1)\) から出て \(G\) に沿って左へ進む道です。金色の先端を棒に向かってドラッグし、オレンジの点を棒に沿って上下に動かしてください。`));
      const g1 = L.h('div', '', c1);
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Zoom on the square neighborhood of side \(2r\) around the bar point \((0,y_0)\). However small the square, infinitely many arcs of \(G\) pass through it, so \((0,y_0)\) is in the closure of \(G\). The shaded strip on the left is where the arcs are too dense to draw.`,
        tx`棒の点 \((0,y_0)\) のまわりの一辺 \(2r\) の正方形近傍を拡大した図です。正方形をどれだけ小さくしても \(G\) の弧が無限個通り抜けるので、\((0,y_0)\) は \(G\) の閉包に入ります。左端の陰をつけた帯は、弧が密すぎて描けない部分です。`));
      const g2 = L.h('div', '', c2);
      const cap3 = L.h('p', 'lab-cap', ctx.host), g3 = L.h('div', '', ctx.host), leg = L.h('div', '', ctx.host);
      L.setText(cap3, T(tx`The height of the path \(\gamma(t)=(1-t,\ \sin\frac1{1-t})\) against \(t\). To end at \((0,y_0)\) it would have to stay inside the gold band \(|y-y_0|<r\) for all \(t\) close to 1, but it keeps returning to \(\pm1\) (orange dots) arbitrarily close to \(t=1\). No choice of \(\gamma(1)\) on the bar makes it continuous.`,
        tx`道 \(\gamma(t)=(1-t,\ \sin\frac1{1-t})\) の高さを \(t\) に対して描いたものです。\((0,y_0)\) で終わるには、1 に近いすべての \(t\) で金色の帯 \(|y-y_0|<r\) の中にとどまる必要がありますが、道は \(t=1\) のいくらでも近くで \(\pm1\)（オレンジの点）に戻ってきます。棒の上のどの点を \(\gamma(1)\) に選んでも連続にはなりません。`));

      // main picture
      const f = L.fig(g1, { x: [-0.07, 1.03], y: [-1.3, 1.3], aspect: 0.7, maxH: 440, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
      f.rect(0, -1, XLO, 2, { c: 'c1', fill: 'c1', fo: 0.55, nostroke: true, layer: 'under' });
      f.line(sinePts(XLO, 1, 22, 0.004), { c: 'c1', w: 1.5 });
      f.line(sinePts(xt, 1, 22, 0.004), { c: 'c3', w: 3.6 });
      f.seg([0, -1], [0, 1], { c: 'c2', w: 3.6 });
      const bx = [-r, Math.min(r, 1.03), Math.max(-1.3, y0 - r), Math.min(1.3, y0 + r)];
      f.rect(bx[0], bx[2], bx[1] - bx[0], bx[3] - bx[2], { c: 'hl', w: 1.8, dash: '4 3', fill: 'hl', fo: 0.12 });
      f.handle(xt, yt, { c: 'hl', axis: 'x', label: T('tip of the path', '道の先端'), bounds: [0.005, 1, -1.3, 1.3], onDrag: (x) => ctx.set('t', clamp(Math.round((1 - x) * 1000) / 1000, 0, 0.995)) });
      f.handle(0, y0, { c: 'c2', axis: 'y', label: T('point of the bar', '棒の点'), bounds: [0, 0, -1, 1], onDrag: (x, y) => ctx.set('y0', clamp(Math.round(y * 100) / 100, -1, 1)) });

      // zoom
      const B = [-r, r, y0 - r, y0 + r], pad = 0.06 * r;
      const tk = (a) => [a, (Math.abs(a) < 1e-9 ? 0 : a).toFixed(2).replace(/\.?0+$/, '').replace('-', '\u2212')];
      const fz = L.fig(g2, { x: [-r - pad, r + pad], y: [y0 - r - pad, y0 + r + pad], equal: true, maxH: 440, xlabel: tx`\(x\)`, ylabel: tx`\(y\)`, ticksX: [tk(-r), tk(0), tk(r)], ticksY: [tk(y0 - r), tk(y0), tk(y0 + r)] });
      const per = Math.min(140, Math.max(20, Math.ceil(TAU / (0.5 * Math.sqrt(r))))), th0 = 1 / r, xlo = 1 / (th0 + (11000 / per) * TAU), yb0 = Math.max(B[2], -1), yb1 = Math.min(B[3], 1);
      if (yb1 > yb0) fz.rect(0, yb0, xlo, yb1 - yb0, { c: 'c1', fill: 'c1', fo: 0.55, nostroke: true, layer: 'under' });
      for (const piece of clipLine(sinePts(xlo, r, per, 0.004 * r, 12000), B)) fz.line(piece, { c: 'c1', w: 1.4 });
      if (xt < r) for (const piece of clipLine(sinePts(Math.max(xt, xlo), r, per, 0.004 * r, 12000), B)) fz.line(piece, { c: 'c3', w: 3 });
      fz.seg([0, yb0], [0, yb1], { c: 'c2', w: 3.6 });
      fz.rect(-r, y0 - r, 2 * r, 2 * r, { c: 'hl', w: 1.8, dash: '4 3' });
      const cr = crossings(y0, r, 6);
      for (const x of cr) fz.dot(x, y0, { c: 'hl', r: 3.6, layer: 'main' });
      fz.dot(0, y0, { c: 'c2', r: 5, layer: 'main' });

      // the path's height
      const f3 = L.fig(g3, { x: [0, 1], y: [-1.3, 1.3], aspect: 0.32, maxH: 260, xlabel: tx`\(t\)`, ylabel: tx`\(y(t)\)` });
      { const lo = Math.max(y0 - r, -1.3), hi = Math.min(y0 + r, 1.3); f3.rect(1 - r, lo, r, hi - lo, { c: 'hl', fill: 'hl', fo: 0.2, w: 1.2 }); }
      f3.hline(y0, { c: 'c2', w: 1, dash: '3 3' });
      f3.vline(1, { c: 'muted', w: 1.2, dash: '4 3' });
      f3.line(sinePts(XLO, 1, 22, 0.0025).map(([x, y]) => [1 - x, y]), { c: 'c1', w: 1.3 });
      f3.line(sinePts(xt, 1, 22, 0.0025).map(([x, y]) => [1 - x, y]), { c: 'c3', w: 3 });
      for (const e of escapes(y0, r, 14)) f3.dot(e.t, e.y, { c: 'c2', r: 3.4, layer: 'main' });
      f3.dot(t, yt, { c: 'hl', r: 5.5, layer: 'main' });

      L.legend(leg, [{ c: 'c1', label: tx`\(G=\{(x,\sin\frac1x):0<x\le1\}\)` }, { c: 'c2', label: T(tx`the bar \(\{0\}\times[-1,1]\)`, tx`棒 \(\{0\}\times[-1,1]\)`) }, { c: 'c3', label: T('the path so far', 'ここまでの道') }, { c: 'hl', kind: 'fill', label: T(tx`neighborhood \(|x|<r,\ |y-y_0|<r\)`, tx`近傍 \(|x|<r,\ |y-y_0|<r\)`) }]);
      const pk = peaksOn(xt);
      ctx.readout([
        { k: T(tx`tip \(\gamma(t)\)`, tx`先端 \(\gamma(t)\)`), v: tx`\((${fmt(xt, 3)},\ ${fmt(yt, 3)})\)` },
        { k: T(tx`peaks \(y=1\) passed on \([x,1]\)`, tx`\([x,1]\) で通過した山 \(y=1\)`), v: tx`\(${pk}\)` },
        { k: T(tx`largest \(x<r\) with \(\sin\frac1x=y_0\)`, tx`\(\sin\frac1x=y_0\) となる \(x<r\) の最大値`), v: tx`\(${sci(cr[0], 3)}\)`, tone: 'key' },
        { k: T(tx`distance from \((0,y_0)\) to \(G\)`, tx`\((0,y_0)\) と \(G\) の距離`), v: tx`\(0\)`, tone: 'good' },
      ], T(tx`\(G\) is connected, being the continuous image of the interval \((0,1]\), and every point of the bar is a limit of points of \(G\), so the whole curve lies between \(G\) and its closure and is connected. It is not path connected: a path from \(G\) to the bar would have to pass through the oscillations in finite time, and its height would have no limit.`,
        tx`\(G\) は区間 \((0,1]\) の連続像なので連結です。棒のどの点も \(G\) の点の極限なので、曲線全体は \(G\) とその閉包のあいだにあり、連結です。しかし弧状連結ではありません。\(G\) から棒への道は有限の時間で振動を通り抜けなければならず、その高さには極限がないからです。`));
    },
  };

  /* ================= 3. quotient spaces: gluing the square (3D) ================= */
  const SNAME = [['cylinder', '円柱面'], ['Möbius band', 'メビウスの帯'], ['torus', 'トーラス'], ['Klein bottle', 'クラインの壺']];
  const NB = 0.14;
  const wordTeX = (w) => w.map(([l, e]) => (e > 0 ? l : `${l}^{-1}`)).join('\\,');
  // Sutherland-Hodgman clip of a polygon to the unit square
  function clipSquare(poly) {
    const edges = [[(p) => p[0] >= 0, (p, q) => { const s = (0 - p[0]) / (q[0] - p[0]); return [0, p[1] + s * (q[1] - p[1])]; }],
      [(p) => p[0] <= 1, (p, q) => { const s = (1 - p[0]) / (q[0] - p[0]); return [1, p[1] + s * (q[1] - p[1])]; }],
      [(p) => p[1] >= 0, (p, q) => { const s = (0 - p[1]) / (q[1] - p[1]); return [p[0] + s * (q[0] - p[0]), 0]; }],
      [(p) => p[1] <= 1, (p, q) => { const s = (1 - p[1]) / (q[1] - p[1]); return [p[0] + s * (q[0] - p[0]), 1]; }]];
    let out = poly;
    for (const [inside, cut] of edges) {
      const inp = out; out = [];
      for (let i = 0; i < inp.length; i++) {
        const p = inp[i], q = inp[(i + 1) % inp.length], pi = inside(p), qi = inside(q);
        if (pi) out.push(p);
        if (pi !== qi) out.push(cut(p, q));
      }
      if (!out.length) return out;
    }
    return out;
  }
  const inNb = (lf, u, w) => lf.some((c) => (u - c[0]) ** 2 + (w - c[1]) ** 2 < NB * NB);
  // nearest square parameter to a 3D point: coarse grid, then two local refinements
  function nearestUV(si, g, q, prev) {
    const d2 = (u, w) => { const p = embed(si, g, u, w); return (p[0] - q.x) ** 2 + (p[1] - q.y) ** 2 + (p[2] - q.z) ** 2 + 0.02 * ((u - prev[0]) ** 2 + (w - prev[1]) ** 2); };
    let best = [prev[0], prev[1]], bd = d2(prev[0], prev[1]);
    for (let i = 0; i <= 48; i++) for (let j = 0; j <= 48; j++) { const u = i / 48, w = j / 48, d = d2(u, w); if (d < bd) { bd = d; best = [u, w]; } }
    for (const h of [1 / 96, 1 / 400]) {
      const [u0, w0] = best;
      for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const u = clamp(u0 + i * h, 0, 1), w = clamp(w0 + j * h, 0, 1), d = d2(u, w); if (d < bd) { bd = d; best = [u, w]; } }
    }
    return best;
  }
  const CAM = [2.6, -5.6, 3.0];
  D['top-quotient-gluing'] = {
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
      const si = clamp(Math.round(v.surf), 0, 3), g = clamp(Math.round(v.g * 100) / 100, 0, 1), pu = clamp(v.pu, 0, 1), pv = clamp(v.pv, 0, 1), S0 = SURF[si];
      const inv = wordInvariants(S0.word), lf = lifts(si, pu, pv);
      st.cur = { si, g, pu, pv, lf };
      const nm = SNAME[si];
      L.setText(st.cap1, T(tx`The square being glued into a ${nm[0]}. Blue and teal are the two faces of the paper; matching arrows meet when the gluing is complete. The gold patch is the set of points at distance less than ${NB} from the gold point in the quotient. Drag the gold point over the seam, and drag elsewhere to turn the view. Lengths are stretched to make room: only the identifications matter.`,
        tx`正方形を貼り合わせて${nm[1]}を作っているところです。青と青緑は紙の表と裏で、貼り合わせが終わると対応する矢印が重なります。金色の部分は、商空間で金色の点からの距離が ${NB} 未満の点の集合です。金色の点を継ぎ目の向こうへドラッグし、それ以外の場所をドラッグすると視点が回ります。場所を空けるために長さは伸び縮みさせています。意味があるのは貼り合わせ方だけです。`));
      L.setText(st.cap2, T(tx`The square \([0,1]^2\) with its gluing pattern \(${wordTeX(S0.word)}\), read counterclockwise from the bottom edge. Edges with the same letter are identified so that their arrows agree; black edges stay free and form the boundary. Corners of the same style become one point. The gold disc is cut by the edges and continues on the glued edge.`,
        tx`正方形 \([0,1]^2\) とその貼り合わせの規則 \(${wordTeX(S0.word)}\) です。下の辺から反時計回りに読みます。同じ文字の辺は矢印の向きがそろうように同一視し、黒い辺は貼られずに境界になります。同じ印の角は一つの点になります。金色の円板は辺で切れ、貼り合わされた辺の側に続きます。`));

      // the square
      st.g2.replaceChildren();
      const f = L.fig(st.g2, { x: [-0.22, 1.22], y: [-0.22, 1.22], equal: true, axes: false, grid: false, maxH: 400 });
      f.rect(0, 0, 1, 1, { c: 'c1', fill: 'c1', fo: 0.1, nostroke: true, layer: 'under' });
      for (const c of lf) {
        const poly = clipSquare(L.sample(0, TAU, 56, (w) => [c[0] + NB * Math.cos(w), c[1] + NB * Math.sin(w)]).slice(0, -1));
        if (poly.length > 2) f.poly(poly, { c: 'hl', fill: 'hl', fo: 0.35, w: 1.2 });
      }
      const edge = (a, b, glued, col, dir, lab, side) => {
        f.seg(a, b, { c: glued ? col : 'ink', w: glued ? 3.2 : 2.6 });
        if (!glued) return;
        const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d = [(b[0] - a[0]) * 0.1 * dir, (b[1] - a[1]) * 0.1 * dir];
        f.arrow([m[0] - d[0], m[1] - d[1]], [m[0] + d[0], m[1] + d[1]], { c: col, w: 4.2 });
        f.text(m[0], m[1], tx`\(${lab}\)`, side);
      };
      edge([1, 0], [1, 1], true, 'c2', 1, 'a', { anchor: 'start', dx: 12, dy: 5 });
      edge([0, 0], [0, 1], true, 'c2', S0.u < 0 ? -1 : 1, 'a', { anchor: 'end', dx: -12, dy: 5 });
      edge([0, 0], [1, 0], !!S0.v, 'c4', 1, 'b', { dy: 22 });
      edge([0, 1], [1, 1], !!S0.v, 'c4', 1, 'b', { dy: -12 });
      [[0, 0], [1, 0], [1, 1], [0, 1]].forEach((p, i) => f.dot(p[0], p[1], { c: 'ink', r: 5.5, hollow: inv.corner[i] === 1, layer: 'main' }));
      f.handle(pu, pv, { c: 'hl', label: T('point of the surface', '曲面の点'), bounds: [-0.16, 1.16, -0.16, 1.16], onDrag: (x, y) => {
        const [uu, vv] = reduceUV(si, x, y); ctx.set('pu', clamp(Math.round(uu * 100) / 100, 0, 1), true); ctx.set('pv', clamp(Math.round(vv * 100) / 100, 0, 1));
      } });

      L.legend(st.leg, [{ c: 'c1', kind: 'fill', label: T('front face', '表の面') }, { c: 'c3', kind: 'fill', label: T('back face', '裏の面') }, { c: 'c2', label: T(tx`edges \(a\), glued`, tx`辺 \(a\)（貼り合わせる）`) }, { c: S0.v ? 'c4' : 'ink', label: S0.v ? T(tx`edges \(b\), glued`, tx`辺 \(b\)（貼り合わせる）`) : T('free edges: the boundary', '貼らない辺：境界') }, { c: 'hl', kind: 'fill', label: T('a small disc around the point', '点のまわりの小さな円板') }]);

      // readout
      const twins = lf.filter((c) => c[0] >= -1e-9 && c[0] <= 1 + 1e-9 && c[1] >= -1e-9 && c[1] <= 1 + 1e-9);
      const notes = [
        T(tx`A cylinder: one pair of edges glued straight. Two boundary circles, orientable, \(\chi=0\). Drag the point across the seam: it leaves through \(a\) on the right and comes back through \(a\) on the left at the same height.`, tx`円柱面です。一組の辺をまっすぐ貼り合わせます。境界の円は 2 本で、向き付け可能、\(\chi=0\) です。点を継ぎ目の向こうへドラッグすると、右の \(a\) から出て、左の \(a\) から同じ高さで戻ってきます。`),
        T(tx`A Möbius band: the same pair glued with a flip, \((0,v)\sim(1,1-v)\). Carry the point once around and it returns at height \(1-v\), on the other face of the paper. The top and bottom edges join end to end into a single boundary circle, and the band is not orientable.`, tx`メビウスの帯です。同じ一組の辺を反転して \((0,v)\sim(1,1-v)\) と貼ります。点を一周させると高さ \(1-v\) に、しかも紙の裏側に戻ってきます。上と下の辺は端どうしがつながって 1 本の境界の円になり、帯は向き付け不可能です。`),
        T(tx`A torus: both pairs glued straight. All four corners become one point, so \(V-E+F=1-2+1=0\). A small disc around any point, even a corner, is a whole disc in the quotient: the gold pieces fit together into one.`, tx`トーラスです。二組の辺をどちらもまっすぐ貼ります。4 つの角はすべて 1 点になるので \(V-E+F=1-2+1=0\) です。どの点のまわりの小さな円板も、角であっても、商空間では一枚の円板になります。金色の切れ端はつながって一つになります。`),
        T(tx`A Klein bottle: \(b\) glued straight, \(a\) with a flip. In space it can only be drawn passing through itself; here the self-crossing is the circle where the violet edge lies. In the quotient there is no crossing: the two sheets there are different points. Closed, non-orientable, \(\chi=0\).`, tx`クラインの壺です。\(b\) はまっすぐ、\(a\) は反転して貼ります。空間では自分自身を通り抜ける形でしか描けません。ここでは紫の辺がある円が自己交差の部分です。商空間には交差はなく、そこで重なる二枚の面は別々の点です。閉じた向き付け不可能な曲面で、\(\chi=0\) です。`),
      ];
      ctx.readout([
        { k: T('surface', '曲面'), v: T(nm[0], nm[1]) },
        { k: T('gluing word', '貼り合わせの語'), v: tx`\(${wordTeX(S0.word)}\)` },
        { k: tx`\(\chi=V-E+F\)`, v: tx`\(${inv.V}-${inv.E}+${inv.F}=${inv.chi}\)`, tone: 'key' },
        { k: T('orientable', '向き付け可能'), v: inv.orientable ? T('yes', 'はい') : T('no', 'いいえ'), tone: inv.orientable ? 'good' : 'warn' },
        { k: T('boundary circles', '境界の円'), v: tx`\(${inv.b}\)` },
        { k: T('the point and its copies', '点とその写し'), v: twins.map((c) => tx`\((${fmt(c[0], 2)},${fmt(c[1], 2)})\)`).join(tx` \(\sim\) `) },
      ], g < 1 ? T(tx`Gluing ${Math.round(g * 100)}% done: the arrows show which edges will be identified. The quotient topology is fixed by the final step alone: a set is open when its preimage in the square is open.`, tx`貼り合わせは ${Math.round(g * 100)}% まで進んでいます。矢印は、どの辺が同一視されるかを示しています。商位相を決めるのは最後の段階だけで、正方形での逆像が開集合であるとき、その集合を開集合とします。`) : notes[si]);

      const drawFallback = () => {
        st.v3.replaceChildren();
        const ff = L.fig(st.v3, { x: [-2.5, 2.5], y: [-1.9, 1.9], equal: true, axes: false, grid: false, maxH: 460 });
        const d = [CAM[0], CAM[1], CAM[2]], dl = Math.hypot(...d); d[0] /= dl; d[1] /= dl; d[2] /= dl;
        const rt = [-d[1], d[0], 0], rl = Math.hypot(rt[0], rt[1]); rt[0] /= rl; rt[1] /= rl;
        const up = [d[1] * rt[2] - d[2] * rt[1], d[2] * rt[0] - d[0] * rt[2], d[0] * rt[1] - d[1] * rt[0]];
        const pr = (p) => [p[0] * rt[0] + p[1] * rt[1] + p[2] * rt[2], p[0] * up[0] + p[1] * up[1] + p[2] * up[2]];
        for (let i = 0; i <= 16; i++) { ff.line(L.sample(0, 1, 64, (w) => pr(embed(si, g, i / 16, w))), { c: 'c1', w: 1 }); ff.line(L.sample(0, 1, 64, (u) => pr(embed(si, g, u, i / 16))), { c: 'c1', w: 1, op: 0.6 }); }
        ff.line(L.sample(0, 1, 64, (w) => pr(embed(si, g, 0, w))), { c: 'c2', w: 2.6 }); ff.line(L.sample(0, 1, 64, (w) => pr(embed(si, g, 1, w))), { c: 'c2', w: 2.6 });
        const p = pr(embed(si, g, pu, pv)); ff.dot(p[0], p[1], { c: 'hl', r: 6, layer: 'main' });
        L.setText(st.cap1, T(tx`A wire-frame drawing of the square being glued into a ${nm[0]}, seen from a fixed direction, with the glued edges \(a\) in orange and the point in gold.`, tx`正方形を貼り合わせて${nm[1]}を作っているところを、決まった方向から見た線画です。貼り合わせる辺 \(a\) はオレンジ、点は金色です。`));
      };

      const apply = () => {
        const S = st.S; if (!S || st.flat) return;
        const c = st.cur, gg = st.gDraw ?? c.g, si2 = c.si, Sx = SURF[si2];
        const fn = (u, w) => embed(si2, gg, u, w);
        const hl = S.colour('hl'), cf = S.colour('c1'), cb = S.colour('c3');
        st.front.update(fn, (u, w) => (inNb(c.lf, u, w) ? hl : cf));
        st.back.update(fn, (u, w) => (inNb(c.lf, u, w) ? hl : cb));
        const line = (fu) => L.sample(0, 1, 90, fu);
        st.eA0.update(line((w) => fn(0, w))); st.eA1.update(line((w) => fn(1, w)));
        st.eB0.update(line((u) => fn(u, 0))); st.eB1.update(line((u) => fn(u, 1)));
        for (const e of [st.eB0, st.eB1]) e.visible = !!Sx.v;
        for (const e of [st.eF0, st.eF1]) e.visible = !Sx.v;
        if (!Sx.v) { st.eF0.update(line((u) => fn(u, 0))); st.eF1.update(line((u) => fn(u, 1))); }
        const arr = (a, u0, w0, du, dw, sgn) => {
          const p = fn(u0, w0), q = fn(clamp(u0 + du, 0, 1), clamp(w0 + dw, 0, 1)), o = fn(clamp(u0 - du, 0, 1), clamp(w0 - dw, 0, 1));
          let dv = [q[0] - o[0], q[1] - o[1], q[2] - o[2]]; const l = Math.hypot(...dv) || 1; dv = dv.map((x) => (sgn * 0.34 * x) / l);
          a.set([p[0] - dv[0] / 2, p[1] - dv[1] / 2, p[2] - dv[2] / 2], dv);
        };
        arr(st.arA1, 1, 0.5, 0, 0.01, 1); arr(st.arA0, 0, 0.5, 0, 0.01, Sx.u < 0 ? -1 : 1);
        arr(st.arB0, 0.5, 0, 0.01, 0, 1); arr(st.arB1, 0.5, 1, 0.01, 0, 1);
        st.arB0.visible = st.arB1.visible = !!Sx.v;
        st.hdl.at(fn(c.pu, c.pv));
        S.invalidate();
      };
      st.apply = apply;

      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.86, maxH: 560, camera: CAM, target: [0, 0, 0], fov: 34,
        label: T('3D gluing of a square. Drag to rotate, drag the gold point across the seam.', '正方形を貼り合わせる 3D 図。ドラッグで回転、金色の点を継ぎ目の向こうへドラッグできます。'),
        init(S) {
          st.flat = false; st.S = S;
          const THREE = S.THREE, o = { u: [0, 1], v: [0, 1], nu: 120, nv: 120, rough: 0.5, coat: 0.35 };
          st.front = S.surface((u, w) => embed(0, 0, u, w), { ...o, c: 'c1', side: THREE.FrontSide, colour: () => S.colour('c1') });
          st.back = S.surface((u, w) => embed(0, 0, u, w), { ...o, c: 'c3', side: THREE.BackSide, colour: () => S.colour('c3') });
          const tb = (c) => S.tube([[0, 0, 0], [0, 0, 0.01]], { r: 0.026, c });
          st.eA0 = tb('c2'); st.eA1 = tb('c2'); st.eB0 = tb('c4'); st.eB1 = tb('c4'); st.eF0 = tb('ink'); st.eF1 = tb('ink');
          st.arA0 = S.arrow([0, 0, 0], [0, 0, 0.3], { c: 'c2', r: 0.04 }); st.arA1 = S.arrow([0, 0, 0], [0, 0, 0.3], { c: 'c2', r: 0.04 });
          st.arB0 = S.arrow([0, 0, 0], [0.3, 0, 0], { c: 'c4', r: 0.04 }); st.arB1 = S.arrow([0, 0, 0], [0.3, 0, 0], { c: 'c4', r: 0.04 });
          st.hdl = S.handle(embed(si, g, pu, pv), { c: 'hl', r: 0.09, facing: true, onDrag: (q) => {
            const c = st.cur, gg = st.gDraw ?? c.g, [u, w] = nearestUV(c.si, gg, q, [c.pu, c.pv]);
            const uu = Math.round(u * 100) / 100, ww = Math.round(w * 100) / 100;
            ctx.set('pu', uu, true); ctx.set('pv', ww);
            return embed(c.si, gg, uu, ww);
          } });
          st.hdl.castShadow = false;
          apply(); S.fitStage?.();
        },
        update() { apply(); },
        fallback() { st.flat = true; setTimeout(() => drawFallback(), 0); },
      });
      if (st.flat) drawFallback();

      st.anim?.stop(); st.ah.replaceChildren();
      st.anim = L.animator(st.ah, (dt, tt, lab) => {
        const target = st.cur.g, gg = Math.min(target, tt / 5);
        st.gDraw = gg >= target ? null : gg; apply();
        if (st.flat && gg < target) { /* the wire frame shows the finished state */ }
        lab.textContent = T(`glued ${Math.round(gg * 100)}%`, `貼り合わせ ${Math.round(gg * 100)}%`);
        return gg < target;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Glue the square', '正方形を貼り合わせる') });
    },
  };
})();
