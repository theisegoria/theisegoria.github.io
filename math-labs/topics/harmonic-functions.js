'use strict';
(() => {
  const W = typeof window !== 'undefined' ? window : globalThis;
  const L = W.Lab, T = L ? L.T : (a) => a, D = (W.LabDefs = W.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const fm = (x, d = 3) => (L ? L.fmt(x, d) : String(x));

  /* ---------------- models (no DOM) ----------------
   * 1. Mean value property. For u harmonic near the closed disc |z - a| <= r, the average of u over the circle equals
   *    u(a). Closed forms used as checks: log|z - s| has circle mean log max(r, |a - s|) (Jensen); x^2 + y^2 has mean
   *    |a|^2 + r^2, and in general mean - u(a) = (Delta u) r^2 / 4 for constant Laplacian.
   * 2. Dirichlet problem on the unit disc. Boundary data from 8 control values g_k at theta_k = 2 pi k / 8, either
   *    (smooth) the trigonometric interpolant of degree 4, whose harmonic extension multiplies the n-th harmonic by r^n,
   *    or (piecewise) the step function equal to g_k on the arc |theta - theta_k| < pi / 8, whose extension is
   *    sum_k g_k omega(z, arc_k). omega(z, (al, be)) = arg((e^{i be} - z)/(e^{i al} - z)) / pi - (be - al) / (2 pi), the
   *    argument taken in [0, 2 pi): the harmonic measure of the arc. Both equal the Poisson integral
   *    u(z) = (1 / 2 pi) int P(z, t) g(t) dt with P = (1 - rho^2) / (1 - 2 rho cos(t - phi) + rho^2).
   * 3. Random walks. A walker started at z0 exits the disc at a point whose law is harmonic measure, density
   *    P(z0, t) / (2 pi), so the fraction of walkers exiting on a hot arc estimates omega(z0, arc). Two walks: the simple
   *    lattice walk with step h = 0.05 (it computes the discrete harmonic measure, within O(h) of the continuous one) and
   *    the walk on circles, which jumps to a uniform point of the largest circle about the current point inside the disc
   *    and stops within eps = 1e-3 of the boundary: an exact sampler of Brownian exit points up to eps.
   */

  /* ---- 1. mean value ---- */
  const SRC = [0.9, 0.6];
  const FUN = [
    { u: (x, y) => x * x - y * y, lap: 0, tex: tx`x^2-y^2`, s: 2, step: 0.5, cap: 6 },
    { u: (x, y) => x * x * x - 3 * x * y * y, lap: 0, tex: tx`x^3-3xy^2`, s: 3, step: 1, cap: 9 },
    { u: (x, y) => Math.exp(x) * Math.cos(y), lap: 0, tex: tx`e^x\cos y`, s: 2, step: 0.5, cap: 6 },
    { u: (x, y) => 0.5 * Math.log((x - SRC[0]) ** 2 + (y - SRC[1]) ** 2), lap: 0, tex: tx`\log|z-s|`, s: 1, step: 0.25, cap: 3 },
    { u: (x, y) => x * x + y * y, lap: 4, tex: tx`x^2+y^2`, s: 3, step: 0.5, cap: 6 },
  ];
  const circleMean = (i, ax, ay, r, n = 720) => {
    const u = FUN[i].u; let s = 0;
    for (let k = 0; k < n; k++) { const t = TAU * (k + 0.5) / n; s += u(ax + r * Math.cos(t), ay + r * Math.sin(t)); }
    return s / n;
  };
  const meanClosed = (i, ax, ay, r) => (i === 3 ? Math.log(Math.max(r, Math.hypot(ax - SRC[0], ay - SRC[1]))) : i === 4 ? ax * ax + ay * ay + r * r : FUN[i].u(ax, ay));
  // extremes over the closed disc (polar sampling) and over its boundary circle
  function discExtremes(i, ax, ay, r, nr = 30, nt = 240) {
    const u = FUN[i].u, out = { max: -Infinity, min: Infinity, bmax: -Infinity, bmin: Infinity, pmax: null, pmin: null, bpmax: null, bpmin: null };
    for (let a = 0; a <= nr; a++) {
      const rho = r * a / nr, m = a === 0 ? 1 : nt;
      for (let k = 0; k < m; k++) {
        const t = TAU * k / nt, x = ax + rho * Math.cos(t), y = ay + rho * Math.sin(t), w = u(x, y);
        if (w > out.max) { out.max = w; out.pmax = [x, y]; }
        if (w < out.min) { out.min = w; out.pmin = [x, y]; }
        if (a === nr) { if (w > out.bmax) { out.bmax = w; out.bpmax = [x, y]; } if (w < out.bmin) { out.bmin = w; out.bpmin = [x, y]; } }
      }
    }
    return out;
  }

  /* ---- 2. the Dirichlet problem on the disc ---- */
  const NC = 8, NODES = Array.from({ length: NC }, (_, k) => TAU * k / NC), HALF = PI / NC;
  const G0 = [0.75, 0.35, -0.35, -0.8, -0.25, 0.5, 0.9, 0.2];
  const PRESETS = [
    null,
    (t) => Math.cos(t),
    (t) => Math.cos(t) ** 2,
    (t) => Math.sin(t) * Math.cos(t),
    (t) => Math.cos(3 * t),
    (t) => (Math.abs(t - PI / 2) < 1e-9 ? 1 : 0),
  ];
  const presetValues = (d) => NODES.map((t) => { const v = PRESETS[d](t); return Math.abs(v) < 1e-12 ? 0 : v; });
  function trig(g) {
    const a = [], b = [];
    for (let n = 0; n <= NC / 2; n++) {
      let sa = 0, sb = 0;
      for (let k = 0; k < NC; k++) { sa += g[k] * Math.cos(n * NODES[k]); sb += g[k] * Math.sin(n * NODES[k]); }
      a[n] = 2 * sa / NC; b[n] = 2 * sb / NC;
    }
    b[NC / 2] = 0;
    return { a, b };
  }
  // harmonic extension of the trigonometric interpolant, at polar (r, t); r = 1 gives the boundary data
  const smoothExt = (c, r, t) => {
    let s = c.a[0] / 2, rn = 1;
    for (let n = 1; n < NC / 2; n++) { rn *= r; s += rn * (c.a[n] * Math.cos(n * t) + c.b[n] * Math.sin(n * t)); }
    return s + rn * r * c.a[NC / 2] / 2 * Math.cos(NC / 2 * t);
  };
  // harmonic measure of the counterclockwise arc from al to be (0 < be - al < 2 pi), at z = (x, y) in the open disc
  function arcMeasure(x, y, al, be) {
    const ax = Math.cos(be) - x, ay = Math.sin(be) - y, bx = Math.cos(al) - x, by = Math.sin(al) - y;
    let t = Math.atan2(bx * ay - by * ax, bx * ax + by * ay);
    if (t < 0) t += TAU;
    return t / PI - (be - al) / TAU;
  }
  const inArc = (t, al, be) => { let d = (t - al) % TAU; if (d < 0) d += TAU; return d < be - al; };
  const pieceArc = (t) => { let k = Math.round(t / (TAU / NC)) % NC; if (k < 0) k += NC; return k; };
  const pieceBoundary = (g, t) => g[pieceArc(t)];
  const pieceExt = (g, x, y) => {
    if (x * x + y * y >= 1 - 1e-12) return pieceBoundary(g, Math.atan2(y, x));
    let s = 0; for (let k = 0; k < NC; k++) if (g[k]) s += g[k] * arcMeasure(x, y, NODES[k] - HALF, NODES[k] + HALF);
    return s;
  };
  const poissonK = (rho, phi, t) => (1 - rho * rho) / (1 - 2 * rho * Math.cos(t - phi) + rho * rho);
  const poissonInt = (gfn, rho, phi, n = 4096) => { let s = 0; for (let k = 0; k < n; k++) { const t = TAU * (k + 0.5) / n; s += poissonK(rho, phi, t) * gfn(t); } return s / n; };
  // the solution u(x, y) and boundary data g(t) for a mode and node values
  function dirichlet(mode, g) {
    if (mode === 0) { const c = trig(g); return { c, u: (x, y) => smoothExt(c, Math.min(1, Math.hypot(x, y)), Math.atan2(y, x)), g: (t) => smoothExt(c, 1, t) }; }
    return { u: (x, y) => pieceExt(g, x, y), g: (t) => pieceBoundary(g, t) };
  }

  /* ---- 3. random walks ---- */
  const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const HL = 0.05, EPS = 1e-3;
  const arcOf = (wDeg) => { const w = wDeg * PI / 180; return [PI / 2 - w / 2, PI / 2 + w / 2]; };
  function walks(mode, x0, y0, al, be, N, seed, keep = 10) {
    const R = rng(seed * 7919 + mode * 131 + 17), hot = new Uint8Array(N), ang = new Float64Array(N), paths = [];
    let steps = 0;
    for (let w = 0; w < N; w++) {
      const path = w < keep ? [] : null, circ = w === 0 ? [] : null;
      let ex, ey;
      if (mode === 0) {
        let i = Math.round(x0 / HL), j = Math.round(y0 / HL); const R2 = (1 / HL) ** 2;
        if (path) path.push([i * HL, j * HL]);
        let n = 0;
        while (i * i + j * j < R2 && n < 1e6) {
          const d = (R() * 4) | 0;
          if (d === 0) i++; else if (d === 1) i--; else if (d === 2) j++; else j--;
          n++; if (path) path.push([i * HL, j * HL]);
        }
        steps += n; ex = i * HL; ey = j * HL;
      } else {
        let x = x0, y = y0, n = 0;
        if (path) path.push([x, y]);
        for (;;) {
          const d = 1 - Math.hypot(x, y);
          if (d < EPS || n > 10000) break;
          if (circ) circ.push([x, y, d]);
          const t = R() * TAU; x += d * Math.cos(t); y += d * Math.sin(t); n++;
          if (path) path.push([x, y]);
        }
        steps += n; ex = x; ey = y;
      }
      const t = Math.atan2(ey, ex);
      ang[w] = t; hot[w] = inArc(t, al, be) ? 1 : 0;
      if (path) paths.push({ pts: path, hot: hot[w], circ });
    }
    return { hot, ang, paths, steps };
  }

  const M = { SRC, FUN, circleMean, meanClosed, discExtremes, NC, NODES, G0, PRESETS, presetValues, trig, smoothExt, arcMeasure, inArc, pieceBoundary, pieceExt, poissonK, poissonInt, dirichlet, rng, walks, arcOf, HL, EPS };
  (W.LabModels = W.LabModels || {})['harmonic-functions'] = M;
  if (!L) return;

  // marching squares: one point list with null breaks
  function contours(fn, x0, x1, y0, y1, nx, ny, levels, cap) {
    const g = new Float64Array((nx + 1) * (ny + 1));
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) g[j * (nx + 1) + i] = fn(x0 + (x1 - x0) * i / nx, y0 + (y1 - y0) * j / ny);
    const out = [], dx = (x1 - x0) / nx, dy = (y1 - y0) / ny;
    for (const c of levels) {
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const v = [g[j * (nx + 1) + i], g[j * (nx + 1) + i + 1], g[(j + 1) * (nx + 1) + i + 1], g[(j + 1) * (nx + 1) + i]];
        if (v.some((q) => !Number.isFinite(q) || Math.abs(q) > cap)) continue;
        const X = x0 + i * dx, Y = y0 + j * dy, P = [[X, Y], [X + dx, Y], [X + dx, Y + dy], [X, Y + dy]], pts = [];
        for (let e = 0; e < 4; e++) {
          const p = v[e] - c, q = v[(e + 1) % 4] - c;
          if ((p < 0) !== (q < 0)) { const t = p / (p - q); pts.push([P[e][0] + t * (P[(e + 1) % 4][0] - P[e][0]), P[e][1] + t * (P[(e + 1) % 4][1] - P[e][1])]); }
        }
        if (pts.length >= 2) { out.push(pts[0], pts[1], null); if (pts.length === 4) out.push(pts[2], pts[3], null); }
      }
    }
    return out;
  }
  const yRange = (vals, pad = 0.12) => {
    const f = vals.filter(Number.isFinite); let lo = Math.min(...f), hi = Math.max(...f);
    if (hi - lo < 1e-6) { lo -= 0.5; hi += 0.5; }
    const p = pad * (hi - lo); return [lo - p, hi + p];
  };

  /* ---------------- hf-mean-value ---------------- */
  const BX = 2.4, RIM = PI / 4;
  D['hf-mean-value'] = {
    render(ctx, v) {
      const i = clamp(Math.round(v.fn ?? 2), 0, FUN.length - 1), F = FUN[i];
      const ax = v.ax, ay = v.ay, r = v.r, u = F.u, ua = u(ax, ay);
      const mean = circleMean(i, ax, ay, r), ex = discExtremes(i, ax, ay, r);
      const ds = Math.hypot(ax - SRC[0], ay - SRC[1]), pole = i === 3 && ds < r;
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), i === 4
        ? T(tx`\(u=x^2+y^2\) is not harmonic (\(\Delta u=4\)). Drag the gold center \(a\) and the teal rim point.`, tx`\(u=x^2+y^2\) は調和ではありません（\(\Delta u=4\)）。金色の中心 \(a\) と青緑の縁の点をドラッグできます。`)
        : T(tx`The harmonic function \(u=${F.tex}\) with its level curves. Drag the gold center \(a\) and the teal rim point.`, tx`調和関数 \(u=${F.tex}\) とその等高線です。金色の中心 \(a\) と青緑の縁の点をドラッグできます。`));
      const f = L.fig(c1, { x: [-BX, BX], y: [-BX, BX], equal: true, maxH: 440, xlabel: 'x', ylabel: 'y' });
      f.raster((x, y) => 0.88 * Math.tanh(u(x, y) / F.s), { cmap: 'div', res: 3 });
      const lv = []; for (let c = -F.cap; c <= F.cap + 1e-9; c += F.step) lv.push(c);
      const n = f.small ? 70 : 110;
      f.line(contours(u, -BX, BX, -BX, BX, n, n, lv, F.cap * 1.3), { c: 'ink', w: 0.8, op: 0.35, layer: 'under' });
      f.circle(ax, ay, r, { c: 'hl', w: 2.4, fill: 'hl', fo: 0.07 });
      if (i === 3) { f.dot(SRC[0], SRC[1], { c: 'ink', r: 4 }); f.text(SRC[0], SRC[1], tx`\(s\)`, { dx: 9, dy: -6, anchor: 'start' }); }
      f.dot(ex.bpmax[0], ex.bpmax[1], { c: 'c2', r: 5.5, layer: 'over' });
      f.dot(ex.bpmin[0], ex.bpmin[1], { c: 'c1', r: 5.5, layer: 'over' });
      const inner = (p) => Math.hypot(p[0] - ax, p[1] - ay) < r * 0.98;
      if (inner(ex.pmin) && !pole) f.dot(ex.pmin[0], ex.pmin[1], { c: 'c1', r: 5, hollow: true, layer: 'over' });
      f.handle(ax, ay, { c: 'hl', snap: 0.05, bounds: [-1.2, 1.2, -1.2, 1.2], label: T('Centre a', '中心 a'), onDrag: (x, y) => { ctx.set('ax', x, true); ctx.set('ay', y); } });
      f.handle(ax + r * Math.cos(RIM), ay + r * Math.sin(RIM), { c: 'c3', r: 7, label: T('Radius', '半径'), onDrag: (x, y) => ctx.set('r', clamp(Math.hypot(x - ax, y - ay), 0.1, 1.2)) });

      // u around the circle
      L.setText(L.h('p', 'lab-cap', c2), T(tx`\(u\) around the circle: the shaded areas above and below the mean are equal`, tx`円周に沿った \(u\)：平均より上と下の塗られた面積は等しくなります`));
      const pts = L.sample(0, TAU, 361, (t) => [t, u(ax + r * Math.cos(t), ay + r * Math.sin(t))]);
      const yr = yRange(pts.map((p) => p[1]).concat([ua, mean]));
      const g = L.fig(c2, { x: [0, TAU], y: yr, piX: true, aspect: 0.5, maxH: 220, xlabel: T(tx`angle \(\theta\) on the circle`, tx`円周上の角度 \(\theta\)`) });
      g.area(pts, { base: mean, c: 'c3', fo: 0.22 });
      g.line(pts, { c: 'c1', w: 2.4 });
      g.hline(mean, { c: 'c2', w: 1.6, dash: true });
      if (!Number.isFinite(ua)) g.text(TAU, mean, T('mean', '平均'), { anchor: 'end', dx: -4, dy: -6, small: true, c: 'c2' });
      else if (Math.abs(ua - mean) > 0.04 * (yr[1] - yr[0])) {
        g.hline(ua, { c: 'hl', w: 1.8 });
        const up = ua > mean;
        g.text(TAU, ua, tx`\(u(a)\)`, { anchor: 'end', dx: -4, dy: up ? -6 : 15, small: true });
        g.text(TAU, mean, T('mean', '平均'), { anchor: 'end', dx: -4, dy: up ? 15 : -6, small: true, c: 'c2' });
      } else g.text(TAU, mean, T(tx`mean \(=u(a)\)`, tx`平均 \(=u(a)\)`), { anchor: 'end', dx: -4, dy: -6, small: true });

      // mean against radius
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Circle mean \(M(\rho)\) against the radius \(\rho\), same center`, tx`同じ中心での円周平均 \(M(\rho)\) と半径 \(\rho\)`));
      const mr = L.sample(0.0, 1.2, 97, (q) => [q, q === 0 ? ua : circleMean(i, ax, ay, q, 360)]);
      const yr2 = yRange(mr.map((p) => p[1]).filter((y) => y > -6).concat(Number.isFinite(ua) ? [ua] : []));
      const h = L.fig(c2, { x: [0, 1.2], y: yr2, aspect: 0.5, maxH: 220, xlabel: T(tx`radius \(\rho\)`, tx`半径 \(\rho\)`), ylabel: tx`\(M(\rho)\)` });
      if (Number.isFinite(ua)) h.hline(ua, { c: 'hl', w: 1.4, dash: '4 3' });
      if (i === 3 && ds < 1.2) h.vline(ds, { c: 'muted', w: 1, dash: '2 3' });
      h.line(mr.map((p) => [p[0], Math.max(p[1], yr2[0])]), { c: 'c4', w: 2.4 });
      h.dot(r, mean, { c: 'hl', r: 5 });
      L.legend(ctx.host, [{ kind: 'fill', c: 'pos', label: T('u > 0', 'u > 0') }, { kind: 'fill', c: 'neg', label: T('u < 0', 'u < 0') }, { kind: 'dot', c: 'c2', label: T('largest value on the circle', '円周上の最大値') }, { kind: 'dot', c: 'c1', label: T('smallest value on the circle', '円周上の最小値') }, { c: 'c2', dash: true, label: T('mean over the circle', '円周上の平均') }, { c: 'c4', label: tx`\(M(\rho)\)` }]);
      const fmtM = (x) => (Number.isFinite(x) && x > -1e6 ? fm(x, 4) : '−∞');
      ctx.readout([
        { k: tx`\(u(a)\)`, v: Number.isFinite(ua) ? fm(ua, 4) : '−∞', tone: 'key' },
        { k: T('mean on the circle', '円周上の平均'), v: fm(mean, 4), tone: Math.abs(mean - ua) < 1e-6 ? 'good' : 'warn' },
        { k: T('max on circle, max on disc', '円周上の最大、円板上の最大'), v: `${fm(ex.bmax, 3)}, ${fm(ex.max, 3)}` },
        { k: T('min on circle, min on disc', '円周上の最小、円板上の最小'), v: `${fm(ex.bmin, 3)}, ${pole ? '−∞' : fmtM(ex.min)}`, tone: (pole || (i === 4 && inner(ex.pmin))) ? 'warn' : undefined },
      ], pole ? T(tx`The circle encloses \(s\), where \(\log|z-s|\) is not harmonic: the mean is \(\log r\), not \(u(a)\), and the minimum, \(-\infty\), is inside.`, tx`円が \(s\) を囲んでいます。そこで \(\log|z-s|\) は調和ではないので、平均は \(u(a)\) ではなく \(\log r\) になり、最小値 \(-\infty\) は内部にあります。`)
        : i === 4 ? T(tx`Subharmonic: the mean exceeds \(u(a)\) by \(\Delta u\,r^2/4=r^2\). The maximum is still on the circle, but the minimum can sit inside (hollow dot).`, tx`劣調和です。平均は \(u(a)\) より \(\Delta u\,r^2/4=r^2\) だけ大きくなります。最大値は今も円周上にありますが、最小値は内部に来ることがあります（白抜きの点）。`)
          : T(tx`Mean value property: the circle average equals \(u(a)\) for every radius, so \(M(\rho)\) is flat. Maximum principle: the largest and smallest values on the disc lie on the circle.`, tx`平均値の性質：どの半径でも円周平均は \(u(a)\) に等しいので、\(M(\rho)\) は平らです。最大値原理：円板上の最大値と最小値は円周上にあります。`));
    },
  };

  /* ---------------- hf-poisson ---------------- */
  const HZ = 0.62, ZB = -0.95;
  function poissonState(ctx, v) {
    const st = ctx.state, mode = Math.round(v.mode ?? 0), data = Math.round(v.data ?? 0);
    if (!st.g) st.g = G0.slice();
    const g = data === 0 ? st.g : presetValues(data);
    const sol = dirichlet(mode, g), rho = v.rho, phi = v.phi * PI / 180;
    const x0 = rho * Math.cos(phi), y0 = rho * Math.sin(phi);
    return { mode, data, g, sol, rho, phi, x0, y0, u0: sol.u(x0, y0), pint: poissonInt(sol.g, rho, phi), center: sol.u(0, 0) };
  }
  // drag one node value: a preset is first copied into the reader's own data
  function setNode(ctx, P, k, val) {
    const st = ctx.state;
    if (P.data !== 0) st.g = P.g.slice();
    st.g[k] = clamp(Math.round(val * 20) / 20, -1, 1);
    if (P.data !== 0) ctx.set('data', 0); else ctx.redraw();
  }
  function wirePoints(P) {
    const pts = [];
    if (P.mode === 0) { for (let k = 0; k < 336; k++) { const t = TAU * k / 336; pts.push([Math.cos(t), Math.sin(t), HZ * P.sol.g(t)]); } return pts; }
    for (let k = 0; k < NC; k++) {
      const a = NODES[k] - HALF, nxt = P.g[(k + 1) % NC];
      const last = Math.abs(nxt - P.g[k]) > 1e-9 ? 20 : 19;   // equal neighbors: the next arc's first point closes the gap
      for (let j = 0; j <= last; j++) { const t = a + 2 * HALF * j / 20; pts.push([Math.cos(t), Math.sin(t), HZ * P.g[k]]); }
    }
    return pts;
  }
  function poissonSide(ctx, P, st) {
    st.g2.replaceChildren();
    const f = L.fig(st.g2, { x: [0, TAU], y: [-1.2, 1.2], piX: true, aspect: 0.52, maxH: 240, xlabel: T(tx`boundary angle \(\theta\)`, tx`境界の角度 \(\theta\)`), ylabel: tx`\(g(\theta)\)` });
    f.hline(0, { c: 'muted', w: 1, layer: 'under' });
    f.vline(P.phi, { c: 'hl', w: 1.2, dash: '2 3', layer: 'under' });
    f.line(L.sample(0, TAU, 721, (t) => [t, P.sol.g(t)]), { c: 'c1', w: 2.4 });
    f.hline(P.center, { c: 'muted', w: 1.3, dash: '5 4' });
    f.hline(P.u0, { c: 'hl', w: 1.8 });
    NODES.forEach((t, k) => f.handle(t, P.g[k], { c: 'c2', r: 7, axis: 'y', snap: 0.05, bounds: [t, t, -1, 1], label: T(`Boundary value ${k + 1}`, `境界値 ${k + 1}`), onDrag: (x, y) => setNode(ctx, P, k, y) }));
    const ker = L.sample(0, TAU, 721, (t) => [t, poissonK(P.rho, P.phi, t)]), kmax = (1 + P.rho) / (1 - P.rho);
    const h = L.fig(st.g2, { x: [0, TAU], y: [0, Math.max(2, kmax * 1.1)], piX: true, aspect: 0.4, maxH: 180, xlabel: tx`\(\theta\)`, ylabel: tx`\(P(z_0,\theta)\)` });
    h.area(ker, { c: 'c3', fo: 0.3 });
    h.line(ker, { c: 'c3', w: 2 });
    h.hline(1, { c: 'muted', w: 1.2, dash: '5 4' });
    h.vline(P.phi, { c: 'hl', w: 1.2, dash: '2 3' });
  }
  function poissonFlat(ctx, P, st) {
    st.v3.replaceChildren();
    const f = L.fig(st.v3, { x: [-1.15, 1.15], y: [-1.15, 1.15], equal: true, maxH: 440, axes: false, grid: false });
    f.raster((x, y) => (x * x + y * y <= 1 ? 0.9 * clamp(P.sol.u(x, y), -1, 1) : 0), { cmap: 'div', res: 3 });
    f.line(contours((x, y) => (x * x + y * y < 0.999 ? P.sol.u(x, y) : NaN), -1, 1, -1, 1, 90, 90, L.seq(19, (k) => -0.9 + 0.1 * k), 2), { c: 'ink', w: 0.8, op: 0.35, layer: 'under' });
    f.line(L.sample(0, TAU, 361, (t) => [Math.cos(t), Math.sin(t)]), { c: 'ink', w: 2 });
    NODES.forEach((t) => f.dot(Math.cos(t), Math.sin(t), { c: 'c2', r: 4.5 }));
    f.handle(P.x0, P.y0, { c: 'hl', label: T('Probe z0', '調べる点 z0'), bounds: [-0.95, 0.95, -0.95, 0.95], onDrag: (x, y) => moveProbe(ctx, x, y) });
  }
  function moveProbe(ctx, x, y) {
    const rr = Math.min(0.95, Math.round(Math.hypot(x, y) * 20) / 20);
    let ph = Math.round(Math.atan2(y, x) * 180 / PI / 5) * 5; if (ph < 0) ph += 360; if (ph >= 360) ph -= 360;
    ctx.set('rho', rr, true); ctx.set('phi', ph);
    return rr;
  }
  D['hf-poisson'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1);
        st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2);
        L.setText(st.cap2, T(tx`Top: the boundary data \(g\); drag the orange points. Bottom: the Poisson weights for the probe \(z_0\). \(u(z_0)\) is the average of the top curve with these weights.`, tx`上：境界値 \(g\)。オレンジの点をドラッグできます。下：調べる点 \(z_0\) に対するポアソンの重み。\(u(z_0)\) は上の曲線をこの重みで平均したものです。`));
        st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const P = poissonState(ctx, v); st.P = P;
      poissonSide(ctx, P, st);
      st.leg.replaceChildren();
      L.legend(st.leg, [{ kind: 'fill', c: 'pos', label: T('u > 0', 'u > 0') }, { kind: 'fill', c: 'neg', label: T('u < 0', 'u < 0') }, { c: 'c1', label: tx`\(g(\theta)\)` }, { kind: 'dot', c: 'c2', label: T('control values', '制御値') }, { c: 'c3', label: T('Poisson kernel', 'ポアソン核') }, { c: 'hl', label: tx`\(u(z_0)\)` }, { c: 'muted', dash: true, label: T(tx`\(u(0)\), the mean of \(g\)`, tx`\(u(0)\)、\(g\) の平均`) }]);
      const gmax = Math.max(...P.g), gmin = Math.min(...P.g);
      ctx.readout([
        { k: tx`\(z_0=\rho e^{i\varphi}\)`, v: `(${fm(P.x0, 2)}, ${fm(P.y0, 2)})` },
        { k: tx`\(u(z_0)\)`, v: fm(P.u0, 4), tone: 'key' },
        { k: T('Poisson integral', 'ポアソン積分'), v: fm(P.pint, 4), tone: Math.abs(P.pint - P.u0) < 2e-3 ? 'good' : 'warn' },
        { k: T(tx`\(u(0)\), mean of \(g\)`, tx`\(u(0)\)、\(g\) の平均`), v: fm(P.center, 4) },
        { k: T('range of the data', '境界値の範囲'), v: `[${fm(gmin, 2)}, ${fm(gmax, 2)}]` },
      ], P.mode === 0
        ? T(tx`Smooth data: the trigonometric polynomial through the 8 control values. Each harmonic \(\cos n\theta,\ \sin n\theta\) is damped by \(r^n\) on the way in, so the film is smoothest at the center, where it equals the mean of \(g\).`, tx`滑らかな境界値：8 個の制御値を通る三角多項式です。各調和成分 \(\cos n\theta,\ \sin n\theta\) は内側へ進むにつれて \(r^n\) 倍に減衰するので、膜は中心で最も滑らかになり、そこでの値は \(g\) の平均です。`)
        : T(tx`Piecewise constant data: \(u\) is the sum of the control values times the harmonic measures of their arcs. It jumps on the wire but is smooth inside, and never leaves the range of the data.`, tx`区分的に定数の境界値：\(u\) は各制御値とその弧の調和測度の積の和です。針金の上では跳びますが内部では滑らかで、境界値の範囲から外へ出ることはありません。`));
      const narrow = ctx.host.clientWidth < 560;
      const cap = () => L.setText(st.cap1, st.flat
        ? T(tx`The solution \(u\) on the disc with its level curves. Drag the gold probe \(z_0\).`, tx`円板上の解 \(u\) とその等高線です。金色の調べる点 \(z_0\) をドラッグできます。`)
        : T(tx`A film spanning a wire bent to the boundary data: its height is the harmonic extension \(u\). Drag the orange posts up and down, or the gold probe \(z_0\) across the film. Heights are scaled by ${HZ}.`, tx`境界値の形に曲げた針金に張った膜です。その高さが調和拡張 \(u\) です。オレンジの支柱を上下に、金色の調べる点 \(z_0\) を膜の上でドラッグできます。高さは ${HZ} 倍に縮めています。`));
      cap();
      L.view3d(ctx, v, {
        host: st.v3, aspect: narrow ? 0.92 : 0.8, maxH: 480, camera: narrow ? [1.45, -2.8, 3.7] : [1.6, -2.75, 3.4], target: [0, 0, -0.18], fov: 34,
        label: T('3D film over the unit disc. Drag to rotate; drag the orange posts or the gold probe.', '単位円板上の膜の 3D 図。ドラッグで回転、オレンジの支柱か金色の点をドラッグできます。'),
        init(S) {
          st.flat = false; cap();
          const R = (u, t) => { const p = st.P, x = u * Math.cos(t), y = u * Math.sin(t); return [x, y, HZ * (u >= 1 ? p.sol.g(t) : p.sol.u(x, y))]; };
          const col = (u, t, p) => S.cmap.div(clamp(1.4 * p[2] / HZ, -1, 1));
          st.film = S.surface(R, { u: [0, 1], v: [0, TAU], nu: 52, nv: 168, colour: col, rough: 0.62, coat: 0.05 });
          S.light?.(1.25);
          st.filmUpd = () => st.film.update(R, col);
          const steel = { metal: 0.92, rough: 0.26, coat: 0.2 };
          st.wire = S.tube(wirePoints(st.P), { closed: true, r: 0.016, c: '#b9bec5', ...steel });
          S.disc([0, 0, ZB], [0, 0, 1], 1.16, { c: '#c3c8ce', opacity: 1, rough: 0.42, metal: 0.55 });
          st.posts = NODES.map(() => S.tube([[0, 0, ZB], [0, 0, 0]], { r: 0.012, c: '#9aa0a8', ...steel }));
          st.hd = NODES.map((t, k) => {
            const hd = S.handle([Math.cos(t), Math.sin(t), HZ * st.P.g[k]], { c: 'c2', r: 0.05, facing: true, onDrag: (q) => { const P0 = st.P; setNode(ctx, P0, k, q.z / HZ); const z = HZ * clamp(Math.round(q.z / HZ * 20) / 20, -1, 1); return [Math.cos(t), Math.sin(t), z]; } });
            hd.castShadow = false; return hd;
          });
          st.stem = S.lines([[[0, 0, ZB], [0, 0, 0]]], { c: 'hl', opacity: 0.8 });
          st.probe = S.handle([st.P.x0, st.P.y0, HZ * st.P.u0], { c: 'hl', r: 0.06, facing: true, label: tx`\(z_0\)`, onDrag: (q) => {
            moveProbe(ctx, q.x, q.y); const p = st.P; return [p.x0, p.y0, HZ * p.u0 + 0.02];
          } });
          st.probe.castShadow = false;
          st.apply = () => {
            const p = st.P;
            st.filmUpd(); st.wire.update(wirePoints(p));
            NODES.forEach((t, k) => { const top = [Math.cos(t), Math.sin(t), HZ * p.g[k]]; st.posts[k].update([[top[0], top[1], ZB], top]); st.hd[k].at(top); });
            st.probe.at([p.x0, p.y0, HZ * p.u0 + 0.02]);
            st.stem.update([[[p.x0, p.y0, ZB], [p.x0, p.y0, HZ * p.u0]]]);
            S.invalidate();
          };
          st.apply();
          S.fitStage?.();
        },
        update() { st.apply?.(); },
        fallback() { st.flat = true; setTimeout(() => { cap(); poissonFlat(ctx, st.P, st); }, 0); },
      });
      if (st.flat) poissonFlat(ctx, P, st);
    },
  };

  /* ---------------- hf-random-walk ---------------- */
  const NB = 36, KEEP = 10, DOTS = 360;
  D['hf-random-walk'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const mode = Math.round(v.mode ?? 0), N = Math.round(v.N), seed = Math.round(v.seed);
      let x0 = v.x0, y0 = v.y0; const rr = Math.hypot(x0, y0); if (rr > 0.9) { x0 *= 0.9 / rr; y0 *= 0.9 / rr; }
      const [al, be] = arcOf(v.w), exact = arcMeasure(x0, y0, al, be);
      const key = [mode, x0, y0, v.w, N, seed].join('|');
      if (st.key !== key) { st.key = key; st.run = walks(mode, x0, y0, al, be, N, seed, KEEP); }
      const run = st.run, cum = new Uint32Array(N + 1);
      for (let k = 0; k < N; k++) cum[k + 1] = cum[k] + run.hot[k];
      const rho0 = Math.hypot(x0, y0), phi0 = Math.atan2(y0, x0);

      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), mode === 0
        ? T(tx`Lattice walks of step \(h=${HL}\) from \(z_0\) until they leave the disc. Orange arc: \(g=1\); blue: \(g=0\). Thin curves: level sets of the exact solution, every 0.1. Drag the gold start point.`, tx`\(z_0\) から出発し、円板を出るまで続く刻み \(h=${HL}\) の格子上のランダムウォークです。オレンジの弧で \(g=1\)、青の弧で \(g=0\) です。細い曲線は厳密解の等高線（0.1 ごと）です。金色の出発点をドラッグできます。`)
        : T(tx`Walk on circles: each step jumps to a uniform point on the largest circle about the walker inside the disc (dashed, first walker), stopping within ${EPS} of the edge. Drag the gold start point.`, tx`円上のウォーク：各ステップで、円板に収まる最大の円（破線、最初のウォーカー）の上の一様な点へ跳び、縁から ${EPS} 以内に来たら止まります。金色の出発点をドラッグできます。`));
      const B = 1.14, f = L.fig(c1, { x: [-B, B], y: [-B, B], equal: true, maxH: 440, axes: false, grid: false });
      const lv = L.seq(9, (k) => 0.1 * (k + 1));
      f.line(contours((x, y) => (x * x + y * y < 0.9995 ? arcMeasure(x, y, al, be) : NaN), -1, 1, -1, 1, f.small ? 70 : 100, f.small ? 70 : 100, lv, 2), { c: 'muted', w: 0.9, op: 0.55, layer: 'under' });
      f.line(L.sample(be, al + TAU, 240, (t) => [Math.cos(t), Math.sin(t)]), { c: 'c1', w: 4 });
      f.line(L.sample(al, be, 240, (t) => [Math.cos(t), Math.sin(t)]), { c: 'c2', w: 5 });
      f.handle(x0, y0, { c: 'hl', label: T('Start z0', '出発点 z0'), snap: 0.01, bounds: [-0.9, 0.9, -0.9, 0.9], onDrag: (x, y) => { const q = Math.hypot(x, y), s = q > 0.9 ? 0.9 / q : 1; ctx.set('x0', x * s, true); ctx.set('y0', y * s); } });

      L.setText(L.h('p', 'lab-cap', c2), T(tx`Running fraction of walkers that end on the orange arc, against the exact \(u(z_0)\) with a \(\pm2\sigma\) band`, tx`オレンジの弧で止まったウォーカーの割合の推移と、厳密な \(u(z_0)\) および \(\pm2\sigma\) の帯`));
      const lN = Math.log10(N), ticks = [[0, '1'], [1, '10'], [2, '100'], [3, '1000']].filter((t) => t[0] <= lN);
      const g = L.fig(c2, { x: [0, lN], y: [0, 1], aspect: 0.5, maxH: 230, ticksX: ticks, xlabel: T('walkers n (log scale)', 'ウォーカー数 n（対数目盛）'), ylabel: T('fraction', '割合') });
      const sd = Math.sqrt(exact * (1 - exact));
      const band = L.sample(0.3, lN, 120, (q) => [q, Math.min(1, exact + 2 * sd / Math.sqrt(10 ** q))]);
      const bandLo = L.sample(lN, 0.3, 120, (q) => [q, Math.max(0, exact - 2 * sd / Math.sqrt(10 ** q))]);
      g.poly(band.concat(bandLo), { c: 'c3', fill: 'c3', fo: 0.16, w: 0, layer: 'under' });
      g.hline(exact, { c: 'hl', w: 1.8, dash: '6 4', layer: 'over' });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Where the walkers leave: histogram of exit angles against the Poisson kernel density \(P(z_0,\theta)/2\pi\)`, tx`ウォーカーが出ていく場所：出口の角度のヒストグラムと、ポアソン核の密度 \(P(z_0,\theta)/2\pi\)`));
      const kmax = (1 + rho0) / (1 - rho0) / TAU;
      const h = L.fig(c2, { x: [0, TAU], y: [0, kmax * 1.35], piX: true, aspect: 0.45, maxH: 210, xlabel: T(tx`exit angle \(\theta\)`, tx`出口の角度 \(\theta\)`), ylabel: T('density', '密度') });
      const shade = (a, b) => h.rect(a, 0, b - a, kmax * 1.35, { c: 'c2', fo: 0.12, nostroke: true, layer: 'under' });
      if (al >= 0) shade(al, be); else { shade(0, be); shade(al + TAU, TAU); }
      h.line(L.sample(0, TAU, 361, (t) => [t, poissonK(rho0, phi0, t) / TAU]), { c: 'c4', w: 2.2, layer: 'over' });

      const draw = (k) => {
        f.clear('over'); g.clear('main'); h.clear('main');
        run.paths.slice(0, Math.min(k, KEEP)).forEach((p, j) => {
          if (j === 0 && p.circ) p.circ.forEach(([cx, cy, d]) => f.circle(cx, cy, d, { c: 'muted', w: 0.9, dash: '3 3', op: 0.6, layer: 'over' }));
          f.line(p.pts, { c: p.hot ? 'c2' : 'c1', w: mode === 0 ? 1 : 1.4, op: 0.6, layer: 'over' });
        });
        for (let j = 0; j < Math.min(k, DOTS); j++) { const t = run.ang[j]; f.dot(1.06 * Math.cos(t), 1.06 * Math.sin(t), { c: run.hot[j] ? 'c2' : 'c1', r: 2.2, layer: 'over' }); }
        f.dot(x0, y0, { c: 'hl', r: 4, layer: 'over' });
        if (k > 0) {
          const pts = []; const m = Math.min(k, 400);
          for (let s = 0; s < m; s++) { const n = Math.max(1, Math.round(10 ** (lN * Math.log10(k) / lN * (s + 1) / m))); pts.push([Math.log10(n), cum[n] / n]); }
          g.line(pts, { c: 'c1', w: 2 });
          g.dot(Math.log10(k), cum[k] / k, { c: 'c1', r: 4.5 });
          const bins = new Float64Array(NB), dw = TAU / NB;
          for (let j = 0; j < k; j++) { let t = run.ang[j]; if (t < 0) t += TAU; bins[Math.min(NB - 1, Math.floor(t / dw))]++; }
          bins.forEach((c, b) => { if (c) h.rect(b * dw, 0, dw, Math.min(c / (k * dw), kmax * 1.35), { c: 'c1', fo: 0.35, w: 0.6 }); });
        }
        const est = k ? cum[k] / k : NaN, se = k ? Math.sqrt(exact * (1 - exact) / k) : NaN;
        ctx.readout([
          { k: T('walkers released', '放したウォーカー'), v: String(k) },
          { k: T('fraction on the orange arc', 'オレンジの弧に着いた割合'), v: k ? fm(est, 4) : '-', tone: 'key' },
          { k: T(tx`\(u(z_0)=\omega(z_0,\text{arc})\)`, tx`\(u(z_0)=\omega(z_0,\text{弧})\)`), v: fm(exact, 4) },
          { k: tx`\(\sigma=\sqrt{u(1-u)/n}\)`, v: k ? fm(se, 4) : '-', tone: k && Math.abs(est - exact) <= 2 * se + (mode === 0 ? 0.02 : 0) ? 'good' : 'warn' },
          { k: T('mean steps per walker', 'ウォーカー 1 人あたりの平均ステップ数'), v: fm(run.steps / N, 1) },
        ], mode === 0
          ? T(tx`Each lattice point's value is the average of its four neighbors, so the hitting probability is discrete harmonic; the error shrinks like \(1/\sqrt n\) down to an \(O(h)\) lattice bias.`, tx`格子点の値は 4 つの隣接点の平均なので、到達確率は離散調和関数です。誤差は \(1/\sqrt n\) のように小さくなり、最後に格子の \(O(h)\) のずれが残ります。`)
          : T(tx`By the mean value property each jump keeps \(u\) on average, so \(u(z_0)\) is the expected boundary value where the walk stops. Few steps are needed: about \(\log(1/\varepsilon)\).`, tx`平均値の性質により各ジャンプは \(u\) を平均として保つので、\(u(z_0)\) はウォークが止まる場所の境界値の期待値です。必要なステップは少なく、およそ \(\log(1/\varepsilon)\) 回です。`));
      };
      L.legend(ctx.host, [{ c: 'c2', label: T('paths ending on the orange arc', 'オレンジの弧で終わる道') }, { c: 'c1', label: T('paths ending on the blue arc', '青の弧で終わる道') }, { c: 'muted', label: T('level sets of the exact solution', '厳密解の等高線') }, { c: 'hl', dash: true, label: T('exact value', '厳密な値') }, { kind: 'fill', c: 'c3', label: tx`\(\pm2\sigma\)` }, { c: 'c4', label: tx`\(P(z_0,\theta)/2\pi\)` }]);
      const DUR = 6;
      st.anim = L.animator(ctx.host, (dt, t, lab) => {
        const k = Math.min(N, Math.max(1, Math.round(N * (Math.min(t, DUR) / DUR) ** 2)));
        draw(k);
        lab.textContent = T(`${k} of ${N} walkers`, `${N} 人中 ${k} 人`);
        return t < DUR;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Release the walkers', 'ウォーカーを放す') });
    },
  };
})();
