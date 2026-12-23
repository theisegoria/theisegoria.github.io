'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = window.LabDefs = window.LabDefs || {};
  const PI = Math.PI, tx = String.raw;

  /* ---------- model (pure, checked by checks/elliptic-curves.cjs) ---------- */
  // real curve y^2 = x^3 + a x + b
  const cub = (x, a, b) => x * x * x + a * x + b;
  const discriminant = (a, b) => -16 * (4 * a * a * a + 27 * b * b);
  // real roots of x^3 + p x + q, ascending (trigonometric form when there are three)
  function cubicRoots(p, q) {
    const s = -(4 * p * p * p + 27 * q * q);
    if (Math.abs(p) < 1e-14) return [Math.cbrt(-q)];
    if (s > 0) {
      const m = 2 * Math.sqrt(-p / 3), th = Math.acos(Math.max(-1, Math.min(1, 3 * q / (p * m)))) / 3;
      return [0, 1, 2].map((k) => m * Math.cos(th - 2 * PI * k / 3)).sort((u, v) => u - v);
    }
    const r = Math.sqrt(Math.max(0, q * q / 4 + p * p * p / 27));
    return [Math.cbrt(-q / 2 + r) + Math.cbrt(-q / 2 - r)];
  }
  // group law on the real points; null is the point at infinity O
  function addR(P, Q, a) {
    if (!P) return Q; if (!Q) return P;
    const [x1, y1] = P, [x2, y2] = Q; let lam;
    if (Math.abs(x1 - x2) < 1e-9 * (1 + Math.abs(x1))) {
      if (Math.abs(y1 + y2) < 1e-9 * (1 + Math.abs(y1))) return null;
      lam = (3 * x1 * x1 + a) / (2 * y1);
    } else lam = (y2 - y1) / (x2 - x1);
    const x3 = lam * lam - x1 - x2;
    return [x3, lam * (x1 - x3) - y1];
  }
  const negR = (P) => P && [P[0], -P[1]];
  const slopeR = (P, Q, a) => (Math.abs(P[0] - Q[0]) < 1e-9 * (1 + Math.abs(P[0])) ? (Math.abs(P[1] + Q[1]) < 1e-9 * (1 + Math.abs(P[1])) ? Infinity : (3 * P[0] * P[0] + a) / (2 * P[1])) : (Q[1] - P[1]) / (Q[0] - P[0]));
  // curve point for an x coordinate and a branch sign, snapping x to the nearest end of the real locus if needed
  function onCurve(x, s, a, b) {
    if (cub(x, a, b) >= 0) return [x, s * Math.sqrt(cub(x, a, b))];
    const rs = cubicRoots(a, b); let best = rs[0];
    for (const r of rs) if (Math.abs(r - x) < Math.abs(best - x)) best = r;
    return [best, 0];
  }

  // curves over F_p
  const mod = (x, p) => ((x % p) + p) % p;
  function inv(x, p) { let a = mod(x, p), b = p, u = 1, v = 0; while (b) { const q = Math.floor(a / b); [a, b] = [b, a - q * b]; [u, v] = [v, u - q * v]; } return mod(u, p); }
  function addP(P, Q, a, p) {
    if (!P) return Q; if (!Q) return P;
    const [x1, y1] = P, [x2, y2] = Q; let lam;
    if (x1 === x2) { if (mod(y1 + y2, p) === 0) return null; lam = mod((3 * x1 * x1 + a) * inv(2 * y1, p), p); }
    else lam = mod((y2 - y1) * inv(x2 - x1, p), p);
    const x3 = mod(lam * lam - x1 - x2, p);
    return [x3, mod(lam * (x1 - x3) - y1, p)];
  }
  function mulP(k, P, a, p) { let R = null, S = P; while (k > 0) { if (k & 1) R = addP(R, S, a, p); S = addP(S, S, a, p); k >>= 1; } return R; }
  const singularP = (a, b, p) => mod(4 * a * a * a + 27 * b * b, p) === 0;
  function chiTable(p) { const c = new Int8Array(p).fill(-1); c[0] = 0; for (let y = 1; y < p; y++) c[(y * y) % p] = 1; return c; }
  function countPoints(a, b, p, chi = chiTable(p)) { let s = p + 1; for (let x = 0; x < p; x++) s += chi[mod(x * x * x + a * x + b, p)]; return s; }
  function pointsModP(a, b, p) {
    const roots = Array.from({ length: p }, () => []);
    for (let y = 0; y < p; y++) roots[(y * y) % p].push(y);
    const out = [];
    for (let x = 0; x < p; x++) for (const y of roots[mod(x * x * x + a * x + b, p)]) out.push([x, y]);
    return out;
  }
  function orderOf(P, a, p) { let k = 1, R = P; while (R) { R = addP(R, P, a, p); k++; if (k > 4 * p + 10) return -1; } return k; }
  // traces a_p = p + 1 - #E over every non-singular curve y^2 = x^3 + a x + b over F_p
  function traceHistogram(p) {
    const chi = chiTable(p), h = new Map(); let n = 0;
    for (let a = 0; a < p; a++) for (let b = 0; b < p; b++) {
      if (singularP(a, b, p)) continue;
      const t = p + 1 - countPoints(a, b, p, chi); h.set(t, (h.get(t) || 0) + 1); n++;
    }
    return { h, n };
  }

  // complex numbers as [re, im]
  const cadd = (u, w) => [u[0] + w[0], u[1] + w[1]];
  const csub = (u, w) => [u[0] - w[0], u[1] - w[1]];
  const cmul = (u, w) => [u[0] * w[0] - u[1] * w[1], u[0] * w[1] + u[1] * w[0]];
  const cdiv = (u, w) => { const d = w[0] * w[0] + w[1] * w[1]; return [(u[0] * w[0] + u[1] * w[1]) / d, (u[1] * w[0] - u[0] * w[1]) / d]; };
  const cscale = (u, s) => [u[0] * s, u[1] * s];
  const csin = ([x, y]) => [Math.sin(x) * Math.cosh(y), Math.cos(x) * Math.sinh(y)];
  const ccos = ([x, y]) => [Math.cos(x) * Math.cosh(y), -Math.sin(x) * Math.sinh(y)];
  // Jacobi theta functions for the lattice Z + i t Z (nome e^{-pi t})
  const thetaConst = (t) => { const q = Math.exp(-PI * t); let t2 = 0, t3 = 1; for (let n = 0; n < 14; n++) { t2 += 2 * Math.pow(q, (n + 0.5) * (n + 0.5)); if (n) t3 += 2 * Math.pow(q, n * n); } return [t2, t3]; };
  function thetaPack(v, t) {
    const q = Math.exp(-PI * t);
    let t1 = [0, 0], t1d = [0, 0], t4 = [1, 0], t4d = [0, 0];
    for (let n = 0; n < 14; n++) {
      const s = n % 2 ? -1 : 1, qa = Math.pow(q, (n + 0.5) * (n + 0.5)), k = 2 * n + 1, arg = cscale(v, k);
      t1 = cadd(t1, cscale(csin(arg), 2 * s * qa)); t1d = cadd(t1d, cscale(ccos(arg), 2 * s * qa * k));
      if (n) { const qb = Math.pow(q, n * n), a2 = cscale(v, 2 * n); t4 = cadd(t4, cscale(ccos(a2), 2 * s * qb)); t4d = cadd(t4d, cscale(csin(a2), -4 * n * s * qb)); }
    }
    return { t1, t1d, t4, t4d };
  }
  // Weierstrass p and p' for the lattice Z + i t Z (DLMF 23.6.2 with 2 omega_1 = 1); null at lattice points
  function wp(z, t) {
    let [x, y] = z; y -= t * Math.round(y / t); x -= Math.round(x);
    if (Math.hypot(x, y) < 1e-12) return null;
    const [t2, t3] = thetaConst(t), A = PI * PI * t2 * t2 * t3 * t3;
    const { t1, t1d, t4, t4d } = thetaPack([PI * x, PI * y], t);
    const r = cdiv(t4, t1);
    const val = csub(cscale(cmul(r, r), A), [PI * PI / 3 * (t2 ** 4 + t3 ** 4), 0]);
    const dr = cscale(cdiv(csub(cmul(t4d, t1), cmul(t4, t1d)), cmul(t1, t1)), PI);
    return [val, cscale(cmul(r, dr), 2 * A)];
  }
  // invariants from Eisenstein series: g2 = 60 G4, g3 = 140 G6, q = e^{2 pi i tau} = e^{-2 pi t}
  function g2g3(t) {
    const q = Math.exp(-2 * PI * t); let s3 = 0, s5 = 0;
    for (let n = 1; n <= 40; n++) { let d3 = 0, d5 = 0; for (let d = 1; d <= n; d++) if (n % d === 0) { d3 += d ** 3; d5 += d ** 5; } const qn = q ** n; s3 += d3 * qn; s5 += d5 * qn; }
    return [4 * PI ** 4 / 3 * (1 + 240 * s3), 8 * PI ** 6 / 27 * (1 - 504 * s5)];
  }
  const eRoots = (t) => [wp([0.5, 0], t)[0][0], wp([0.5, t / 2], t)[0][0], wp([0, t / 2], t)[0][0]];
  // direct lattice sum, only for checking
  function wpDirect(z, t, N) {
    let s = cdiv([1, 0], cmul(z, z));
    for (let m = -N; m <= N; m++) for (let n = -N; n <= N; n++) { if (!m && !n) continue; const w = [m, n * t], d = csub(z, w); s = cadd(s, csub(cdiv([1, 0], cmul(d, d)), cdiv([1, 0], cmul(w, w)))); }
    return s;
  }
  // chord-and-tangent law for y^2 = 4x^3 - g2 x - g3 (real points)
  function addW(P, Q, g2) {
    if (!P) return Q; if (!Q) return P;
    const [x1, y1] = P, [x2, y2] = Q; let lam;
    if (Math.abs(x1 - x2) < 1e-9 * (1 + Math.abs(x1))) { if (Math.abs(y1 + y2) < 1e-7 * (1 + Math.abs(y1))) return null; lam = (12 * x1 * x1 - g2) / (2 * y1); }
    else lam = (y2 - y1) / (x2 - x1);
    const x3 = lam * lam / 4 - x1 - x2;
    return [x3, -(y1 + lam * (x3 - x1))];
  }
  (window.LabModels = window.LabModels || {})['elliptic-curves'] = { cub, discriminant, cubicRoots, addR, negR, onCurve, mod, inv, addP, mulP, singularP, chiTable, countPoints, pointsModP, orderOf, traceHistogram, cadd, csub, cmul, cdiv, wp, g2g3, eRoots, wpDirect, addW };

  /* ---------- drawing helpers ---------- */
  // polylines of the real locus y^2 = F(x) between X0 and X1, cut where |y| exceeds Ymax
  function locus(F, roots, X0, X1, Ymax) {
    let xr = X1;
    if (F(X1) > Ymax * Ymax) { let lo = Math.max(X0, roots[roots.length - 1]), hi = X1; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (F(m) > Ymax * Ymax) hi = m; else lo = m; } xr = lo; }
    const cuts = [X0, ...roots.filter((r) => r > X0 && r < xr), xr], out = [];
    for (let i = 0; i < cuts.length - 1; i++) {
      const l = cuts[i], r = cuts[i + 1];
      if (r - l < 1e-9 || F((l + r) / 2) < 0) continue;
      const lr = i > 0, rr = i < cuts.length - 2, w = Math.min(0.25 * (r - l), 0.3), xs = [];
      for (let k = 0; k <= 240; k++) xs.push(l + (r - l) * k / 240);
      for (let k = 1; k <= 24; k++) { if (lr) xs.push(l + w * (k / 24) ** 2); if (rr) xs.push(r - w * (k / 24) ** 2); }
      xs.sort((u, v) => u - v);
      const up = xs.map((x) => [x, Math.sqrt(Math.max(0, F(x)))]), dn = up.map(([x, y]) => [x, -y]);
      if (rr) out.push([...up, ...dn.reverse()]);
      else if (lr) out.push([...up.reverse(), ...dn]);
      else { out.push(up); out.push(dn); }
    }
    return out;
  }
  // Liang-Barsky: the part of the line through (x, y) with direction (dx, dy) inside the box
  function clipLine(x, y, dx, dy, [x0, x1, y0, y1]) {
    let t0 = -1e9, t1 = 1e9;
    for (const [p, q] of [[-dx, x - x0], [dx, x1 - x], [-dy, y - y0], [dy, y1 - y]]) {
      if (Math.abs(p) < 1e-15) { if (q < 0) return null; continue; }
      const r = q / p; if (p < 0) t0 = Math.max(t0, r); else t1 = Math.min(t1, r);
    }
    return t0 > t1 ? null : [[x + t0 * dx, y + t0 * dy], [x + t1 * dx, y + t1 * dy]];
  }
  const inBox = (P, [x0, x1, y0, y1]) => P && P[0] >= x0 && P[0] <= x1 && P[1] >= y0 && P[1] <= y1;
  const pt = (P, d = 2) => (P ? `(${fmt(P[0], d)}, ${fmt(P[1], d)})` : tx`\(\mathcal O\)`);
  function nearest(pieces, x, y, sx, sy) {
    let best = null, bd = Infinity;
    for (const pc of pieces) for (const q of pc) { const d = ((q[0] - x) / sx) ** 2 + ((q[1] - y) / sy) ** 2; if (d < bd) { bd = d; best = q; } }
    return best;
  }
  // labels: each takes the spot beside its point that covers the fewest curve samples, dots and earlier labels.
  // polys are polylines and dots points, in figure coordinates; the returned function draws a label about w pixels wide.
  function placer(f, polys, dots = []) {
    const pts = dots.map(([x, y]) => [f.X(x), f.Y(y)]), taken = [], x0 = f.pad.l, x1 = f.W - f.pad.r, y0 = f.pad.t, y1 = f.H - f.pad.b;
    for (const pl of polys) for (let i = 0; i + 1 < pl.length; i++) {
      const ax = f.X(pl[i][0]), ay = f.Y(pl[i][1]), bx = f.X(pl[i + 1][0]), by = f.Y(pl[i + 1][1]), n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 4));
      for (let k = 0; k < n; k++) { const px = ax + (bx - ax) * k / n, py = ay + (by - ay) * k / n; if (px >= x0 && px <= x1 && py >= y0 && py <= y1) pts.push([px, py]); }
    }
    return (P0, s, w, o = {}) => {
      const X = f.X(P0[0]), Y0 = f.Y(P0[1]), g = o.gap ?? 12; let best = null;
      for (const [dx, dy, anchor] of [[g, -g + 2, 'start'], [-g, -g + 2, 'end'], [g, g + 8, 'start'], [-g, g + 8, 'end'], [g + 2, 5, 'start'], [-g - 2, 5, 'end'], [0, -g - 3, 'middle'], [0, g + 13, 'middle'], [g + 8, -g - 8, 'start'], [-g - 8, -g - 8, 'end'], [g + 8, g + 18, 'start'], [-g - 8, g + 18, 'end'], [0, -g - 16, 'middle'], [0, g + 27, 'middle'], [g + 20, -g - 20, 'start'], [-g - 20, -g - 20, 'end'], [g + 20, g + 30, 'start'], [-g - 20, g + 30, 'end']]) {
        const l = X + dx - (anchor === 'start' ? 0 : anchor === 'end' ? w : w / 2), b = Y0 + dy + 4, r = l + w, t = b - 17;
        if (l < x0 + 2 || r > x1 - 2 || t < y0 + 1 || b > y1 - 1) continue;
        const cost = 0.08 * Math.hypot(dx, dy) + pts.filter(([u, q]) => u > l - 3 && u < r + 3 && q > t - 2 && q < b + 2).length + 40 * taken.filter((q) => q[0] < r + 2 && q[1] > l - 2 && q[2] < b + 2 && q[3] > t - 2).length;
        if (!best || cost < best.cost) best = { cost, dx, dy, anchor, box: [l, r, t, b] };
      }
      if (!best) return;
      taken.push(best.box); f.text(P0[0], P0[1], s, { small: o.small, dx: best.dx, dy: best.dy, anchor: best.anchor, c: o.c, layer: o.layer });
    };
  }
  const mixc = (x, y, t) => [0, 1, 2].map((i) => x[i] + (y[i] - x[i]) * t);
  // text that stands on a filled cell needs no paper-colored halo
  const bare = (t) => { if (t) { t.style.stroke = 'none'; const s = t.querySelector?.('.lab-svgtex-in'); if (s) s.style.textShadow = 'none'; } return t; };

  /* ---------- 1. chord and tangent ---------- */
  D['chord-tangent'] = {
    render(ctx, v) {
      const a = v.a, b = v.b, dbl = v.op === 1;
      const X0 = -3, X1 = 3.4, Y = 6, box = [X0, X1, -Y, Y];
      const roots = cubicRoots(a, b), F = (x) => cub(x, a, b);
      const pieces = locus(F, roots, X0, X1, Y);
      const P = onCurve(v.px, v.ps ? -1 : 1, a, b), Q = dbl ? P : onCurve(v.qx, v.qs ? -1 : 1, a, b);
      const S = addR(P, Q, a), R3 = negR(S), lam = slopeR(P, Q, a);
      const sing = Math.abs(4 * a * a * a + 27 * b * b) < 0.02;
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, dbl ? T(tx`Drag \(P\) along the curve. The tangent at \(P\) meets the curve once more; reflect that point in the \(x\) axis to get \(2P\).`, tx`\(P\) を曲線に沿ってドラッグしてください。\(P\) での接線は曲線ともう一度交わります。その点を \(x\) 軸で折り返すと \(2P\) です。`) : T(tx`Drag \(P\) and \(Q\) along the curve. The line through them meets the curve in exactly one more point; reflect it in the \(x\) axis to get \(P+Q\).`, tx`\(P\) と \(Q\) を曲線に沿ってドラッグしてください。2点を通る直線は曲線とちょうどもう1点で交わります。それを \(x\) 軸で折り返すと \(P+Q\) です。`));
      const f = L.fig(c1, { x: [X0, X1], y: [-Y, Y], aspect: 0.92, maxH: 500, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
      pieces.forEach((pc) => f.line(pc, { c: 'c1', w: 2.8 }));
      // the chord (or tangent), or a vertical line when the sum is O
      const seg = Number.isFinite(lam) ? clipLine(P[0], P[1], 1, lam, box) : clipLine(P[0], P[1], 0, 1, box);
      if (seg) f.line(seg, { c: 'c2', w: 1.8 });
      const put = placer(f, [...pieces, ...(seg ? [seg] : []), ...(S ? [[R3, S]] : [])], [P, Q, ...(S ? [R3, S] : [])]);
      if (S) {
        if (inBox(R3, box) && inBox(S, box)) f.line([R3, S], { c: 'muted', w: 1.3, dash: '4 3' });
        if (inBox(R3, box)) f.dot(R3[0], R3[1], { c: 'c2', r: 5.5, hollow: true });
        if (inBox(S, box)) { f.dot(S[0], S[1], { c: 'hl', r: 7.5, layer: 'over' }); put(S, dbl ? tx`\(2P\)` : tx`\(P+Q\)`, dbl ? 22 : 44, { gap: 14 }); }
        if (inBox(R3, box)) put(R3, dbl ? tx`\(-2P\)` : tx`\(-(P+Q)\)`, dbl ? 26 : 50, { small: true, c: 'c2' });
      }
      const drag = (kx, ks) => (x, y) => { const q = nearest(pieces, x, y, X1 - X0, 2 * Y); if (!q) return; ctx.set(kx, q[0], true); ctx.set(ks, q[1] < 0 ? 1 : 0, true); ctx.redraw(); };
      f.handle(P[0], P[1], { c: 'c3', label: T('Point P on the curve', '曲線上の点 P'), onDrag: drag('px', 'ps') });
      put(P, tx`\(P\)`, 14, { gap: 14 });
      if (!dbl) { f.handle(Q[0], Q[1], { c: 'c3', label: T('Point Q on the curve', '曲線上の点 Q'), onDrag: drag('qx', 'qs') }); put(Q, tx`\(Q\)`, 14, { gap: 14 }); }

      // the (a, b) plane and the discriminant
      L.h('p', 'lab-cap', c2, T(tx`Choose the curve: drag the gold point in the \((a,b)\) plane. On the cusp-shaped curve \(4a^3+27b^2=0\) the discriminant vanishes and the curve is singular.`, tx`曲線を選ぶ：\((a,b)\) 平面の金色の点をドラッグしてください。尖点状の曲線 \(4a^3+27b^2=0\) の上では判別式が \(0\) になり、曲線は特異になります。`));
      const g = L.fig(c2, { x: [-3, 2], y: [-2, 3], aspect: 1, maxH: 380, xlabel: tx`\(a\)`, ylabel: tx`\(b\)` });
      g.raster((A, B) => (4 * A * A * A + 27 * B * B < 0 ? -0.22 : 0.16), { res: 4 });
      const cusp = L.sample(-3, 0, 160, (A) => Math.sqrt(-4 * A * A * A / 27));
      g.line(cusp, { c: 'ink', w: 2.2 }); g.line(cusp.map(([A, B]) => [A, -B]), { c: 'ink', w: 2.2 });
      g.text(-1.85, 0.15, T('two components', '二つの成分'), { small: true, c: 'ink' });
      g.text(0.6, 1.9, T('one component', '一つの成分'), { small: true, c: 'ink' });
      g.text(0, 0, T('cusp', '尖点'), { small: true, dx: 8, dy: 16, anchor: 'start', c: 'muted' });
      g.handle(a, b, { c: 'hl', label: T('Coefficients a and b', '係数 a と b'), onDrag: (x, y) => { ctx.set('a', x, true); ctx.set('b', y, true); ctx.redraw(); } });
      L.legend(ctx.host, [{ c: 'c1', label: tx`\(y^2=x^3+ax+b\)` }, { c: 'c2', label: dbl ? T(tx`tangent at \(P\)`, tx`\(P\) での接線`) : T(tx`line through \(P\) and \(Q\)`, tx`\(P\) と \(Q\) を通る直線`) }, { c: 'muted', dash: true, label: T(tx`reflection in the \(x\) axis`, tx`\(x\) 軸での折り返し`) }, { kind: 'dot', c: 'hl', label: dbl ? tx`\(2P\)` : tx`\(P+Q\)` }]);
      const dsc = discriminant(a, b);
      ctx.readout([{ k: tx`\(\Delta=-16(4a^3+27b^2)\)`, v: fmt(dsc, 3), tone: sing ? 'warn' : 'key' }, { k: tx`\(P\)`, v: pt(P) }, ...(dbl ? [] : [{ k: tx`\(Q\)`, v: pt(Q) }]), { k: T(tx`slope \(\lambda\)`, tx`傾き \(\lambda\)`), v: Number.isFinite(lam) ? fmt(lam, 3) : tx`\(\infty\)` }, { k: dbl ? tx`\(2P\)` : tx`\(P+Q\)`, v: pt(S), tone: 'good' }],
        sing ? T('The discriminant is zero: the curve has a node or a cusp, so it is not an elliptic curve and the tangent at that point is undefined.', '判別式が 0 です。曲線に結節点か尖点があるので楕円曲線ではなく、その点での接線は定まりません。')
          : !S ? T(tx`The line is vertical, so its third point is the point at infinity \(\mathcal O\): the sum is \(\mathcal O\), the identity of the group.`, tx`直線が垂直なので、3つ目の点は無限遠点 \(\mathcal O\) です。和は群の単位元 \(\mathcal O\) になります。`)
            : !inBox(S, box) ? T('The sum lies off the chart: a steep line meets the curve again far out. Its coordinates are in the readout.', '和は図の外にあります。急な直線は遠くで曲線ともう一度交わります。座標は読み取り欄にあります。')
              : T(tx`Three collinear points always add to \(\mathcal O\). Reflecting the third point is what turns this rule into an associative group law, with \(\mathcal O\) as identity and \((x,-y)\) as the inverse of \((x,y)\).`, tx`一直線上の3点の和は常に \(\mathcal O\) です。3つ目の点を折り返すことで、この規則は結合法則を満たす群の演算になり、\(\mathcal O\) が単位元、\((x,-y)\) が \((x,y)\) の逆元になります。`));
    },
  };

  /* ---------- 2. curves over a finite field ---------- */
  const eqT = (a, b) => `y^2=x^3${a ? `+${a === 1 ? '' : a}x` : ''}${b ? `+${b}` : ''}`;
  const PRIMES = [7, 13, 23, 31, 47, 61, 83, 97];
  D['curves-mod-p'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const p = PRIMES[Math.round(v.pk)] || 47, a = mod(Math.round(v.a), p), b = mod(Math.round(v.b), p);
      const sing = singularP(a, b, p), pts = pointsModP(a, b, p), N = pts.length + 1;
      let G = null, ord = 1;
      if (!sing) for (const q of pts) { const o = orderOf(q, a, p); if (o > ord) { ord = o; G = q; } }
      const mult = [G]; for (let k = 2; k < ord; k++) mult.push(addP(mult[k - 2], G, a, p));
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`All solutions of \(${eqT(a, b)}\) with \(x\) and \(y\) taken modulo \(${p}\). The button walks \(G,2G,3G,\dots\) through the group.`, tx`\(x\) と \(y\) を \(${p}\) を法として考えた \(${eqT(a, b)}\) のすべての解です。ボタンを押すと \(G,2G,3G,\dots\) が群の中を歩きます。`));
      const tk = [0, Math.round((p - 1) / 2), p - 1].map((k) => [k, String(k)]);
      const f = L.fig(c1, { x: [-1.5, p + 0.5], y: [-1.5, p + 0.5], equal: true, maxH: 470, grid: false, xlabel: tx`\(x\)`, ylabel: tx`\(y\)`, ticksX: tk, ticksY: tk });
      f.hline(p / 2, { c: 'muted', dash: '3 4', w: 1 });
      const r = L.clamp(230 / p, 2.2, 7.5);
      const draw = (k) => {
        f.clear('main'); f.clear('over');
        // the solutions sit above the axis lines, so points with y = 0 or x = 0 are not cut by them
        pts.forEach(([x, y]) => f.dot(x, y, { c: 'c1', r, op: 0.9, layer: 'over' }));
        if (!G) return;
        for (let i = 1; i <= k && i < mult.length; i++) f.seg(mult[i - 1], mult[i], { c: 'c2', w: 1, op: 0.3 });
        for (let i = 0; i <= k && i < mult.length; i++) f.dot(mult[i][0], mult[i][1], { c: 'c2', r: r * 0.75, layer: 'over' });
        const cur = mult[Math.min(k, mult.length - 1)];
        f.dot(G[0], G[1], { c: 'ink', r: r + 2.5, hollow: true, layer: 'over' });
        f.text(G[0], G[1], tx`\(G\)`, { dx: 10, dy: -10, layer: 'over' });
        f.dot(cur[0], cur[1], { c: 'hl', r: r + 3, layer: 'over' });
        f.text(cur[0], cur[1], tx`\(${Math.min(k, mult.length - 1) + 1}G\)`, { small: true, dx: cur[0] > p * 0.8 ? -10 : 10, anchor: cur[0] > p * 0.8 ? 'end' : 'start', dy: 18, layer: 'over' });
      };
      if (G) ctx.state.anim = L.animator(c1, (dt, t) => { const k = Math.min(mult.length - 1, Math.floor(t * Math.max(4, mult.length / 7))); draw(k); if (k >= mult.length - 1) return false; }, { autoplay: false, once: true, initialT: 1e6, playLabel: T('Walk the multiples of G', 'G の倍数をたどる') });
      else draw(0);
      // traces over all curves for this p
      const { h, n } = traceHistogram(p), H = 2 * Math.sqrt(p), tr = p + 1 - N;
      L.h('p', 'lab-cap', c2, T(tx`How far \(\#E\) strays from \(p+1\), over all \(${n}\) non-singular curves modulo \(${p}\)`, tx`\(${p}\) を法とする特異でない \(${n}\) 本すべての曲線で、\(\#E\) が \(p+1\) からどれだけずれるか`));
      const maxc = Math.max(...h.values());
      const g = L.fig(c2, { x: [-H - 2, H + 2], y: [0, maxc * 1.22], aspect: 0.72, maxH: 360, xlabel: T(tx`trace \(t=p+1-\#E\)`, tx`トレース \(t=p+1-\#E\)`), ticksY: [] });
      for (const [t, c] of h) g.rect(t - 0.42, 0, 0.84, c, { c: t === tr && !sing ? 'hl' : 'c1', fo: t === tr && !sing ? 0.95 : 0.55, w: 0 });
      g.line(L.sample(-H, H, 200, (x) => n * 2 / (PI * H) * Math.sqrt(Math.max(0, 1 - (x / H) ** 2))), { c: 'c2', w: 2 });
      [-H, H].forEach((x) => g.vline(x, { c: 'ink', dash: '4 3', w: 1.3 }));
      g.text(H, maxc * 1.12, tx`\(2\sqrt p\)`, { small: true, anchor: 'end', dx: -4 });
      g.text(-H, maxc * 1.12, tx`\(-2\sqrt p\)`, { small: true, anchor: 'start', dx: 4 });
      L.legend(ctx.host, [{ kind: 'dot', c: 'c1', label: T('points of the curve', '曲線の点') }, { kind: 'dot', c: 'c2', label: T(tx`multiples of \(G\)`, tx`\(G\) の倍数`) }, { c: 'c2', label: T(tx`semicircle law (large \(p\))`, tx`半円則（\(p\) が大きいとき）`) }, { c: 'ink', dash: true, label: T(tx`Hasse bound \(|t|\le2\sqrt p\)`, tx`ハッセの限界 \(|t|\le2\sqrt p\)`) }]);
      ctx.readout([{ k: tx`\(p\)`, v: String(p) }, { k: tx`\(\#E\)`, v: String(N), tone: 'key' }, { k: tx`\(p+1\)`, v: String(p + 1) }, { k: T(tx`trace \(t\)`, tx`トレース \(t\)`), v: String(tr), tone: Math.abs(tr) <= H ? 'good' : 'warn' }, { k: tx`\(2\sqrt p\)`, v: fmt(H, 2) }, { k: T(tx`order of \(G\)`, tx`\(G\) の位数`), v: sing ? '−' : String(ord) }, { k: T(tx`\(\#E\) divided by the order`, tx`\(\#E\) を位数で割った値`), v: sing ? '−' : String(N / ord) }],
        sing ? T(tx`\(4a^3+27b^2\equiv0\pmod{${p}}\): this cubic has a repeated root, so the curve is singular. Change \(a\) or \(b\).`, tx`\(4a^3+27b^2\equiv0\pmod{${p}}\) なので三次式が重根をもち、曲線は特異です。\(a\) か \(b\) を変えてください。`)
          : T(tx`The count \(${N}\) includes the point at infinity. The order of \(G\) divides \(\#E\), as Lagrange's theorem demands. The walk looks random: recovering \(k\) from \(kG\) is the discrete logarithm problem that elliptic-curve cryptography relies on.`, tx`個数 \(${N}\) には無限遠点が含まれます。\(G\) の位数はラグランジュの定理どおり \(\#E\) を割り切ります。この歩みは無秩序に見えます。\(kG\) から \(k\) を求めることは離散対数問題で、楕円曲線暗号はその難しさに依拠しています。`));
    },
  };

  /* ---------- 3. the complex torus ---------- */
  // everything the lab shows for one setting of the controls
  function latticeData(v) {
    const t = v.t, lineY = (k) => (k ? t / 2 : 0);
    const u = [v.ux, lineY(v.ul)], w = [v.vx, lineY(v.vl)];
    let sx = u[0] + w[0]; sx -= Math.round(sx);
    const sl = (v.ul + v.vl) % 2, s = [sx, lineY(sl)];
    let rx = -sx; rx -= Math.round(rx); if (rx < -0.5 + 1e-9) rx += 1;
    const r3 = [rx, lineY(sl)];
    const isO = (z) => Math.abs(z[0]) < 0.004 && z[1] === 0;
    const [g2, g3] = g2g3(t), e = eRoots(t);
    const toPt = (z) => { if (isO(z)) return null; const W = wp(z, t); return [W[0][0], W[1][0]]; };
    const P = toPt(u), Q = toPt(w), S = addW(P, Q, g2), Wz = toPt(s);
    return { t, u, w, s, sl, r3, isO, g2, g3, e, P, Q, S, Wz };
  }
  // the old flat picture: the plane coloured by the phase of p, with the period rectangle (also the no-3D fallback)
  function latticeFlat(ctx, host, d) {
    const { t, u, w, s, isO } = d;
    const f = L.fig(host, { x: [-0.56, 0.56], y: [-0.24 * t, 1.08 * t], equal: true, axes: false, grid: false, maxH: 460 });
    const col = L.colours();
    f.raster((x, y) => { const W = wp([x, y], t); if (!W) return col.plate; const val = W[0]; return mixc(L.cmaps.phase(Math.atan2(val[1], val[0]), Math.hypot(val[0], val[1])), col.plate, 0.28); }, { res: 3 });
    f.line([[-0.5, 0], [0.5, 0], [0.5, t], [-0.5, t], [-0.5, 0]], { c: 'ink', w: 1.6, dash: '5 4' });
    f.line([[-0.56, 0], [0.56, 0]], { c: 'c1', w: 3 });
    f.line([[-0.56, t / 2], [0.56, t / 2]], { c: 'c3', w: 3 });
    [[0, 0], [-0.5, 0], [0.5, 0], [0, t], [-0.5, t], [0.5, t]].forEach(([x, y]) => f.dot(x, y, { c: 'ink', r: 3.5 }));
    f.text(0, 0, tx`\(0\)`, { dx: -9, dy: 16 });
    f.text(0, t, tx`\(\tau\)`, { dx: -9, dy: -8 });
    if (!isO(s)) { f.dot(s[0], s[1], { c: 'hl', r: 7.5, layer: 'over' }); f.text(s[0], s[1], tx`\(u+v\)`, { dx: s[0] > 0.3 ? -10 : 10, dy: -12, anchor: s[0] > 0.3 ? 'end' : 'start' }); }
    if (!isO(d.r3)) f.dot(d.r3[0], d.r3[1], { c: 'c2', r: 5.5, hollow: true, layer: 'over' });
    const drag = (kx, kl) => (x, y) => { ctx.set(kx, L.clamp(x, -0.5, 0.5), true); const m = ((y % t) + t) % t; ctx.set(kl, Math.abs(m - t / 2) < t / 4 ? 1 : 0, true); ctx.redraw(); };
    f.handle(u[0], u[1], { c: 'c4', label: T('Point u of the torus', 'トーラスの点 u'), bounds: [-0.5, 0.5, -0.2 * t, 1.05 * t], onDrag: drag('ux', 'ul') });
    f.handle(w[0], w[1], { c: 'c4', label: T('Point v of the torus', 'トーラスの点 v'), bounds: [-0.5, 0.5, -0.2 * t, 1.05 * t], onDrag: drag('vx', 'vl') });
    f.text(u[0], u[1], tx`\(u\)`, { dx: -12, dy: -12 });
    f.text(w[0], w[1], tx`\(v\)`, { dx: -12, dy: -12 });
  }
  // the real curve y^2 = 4x^3 - g2 x - g3 with the chord, the third point and the sum
  function latticeCurve(host, d) {
    const { e, g2, g3, P, Q, S, Wz } = d, [e1, e2, e3] = e;
    const span = e1 - e3, X0 = e3 - 0.25 * span, X1 = e1 + 0.5 * span;
    const Fw = (x) => 4 * x * x * x - g2 * x - g3, Y = 1.08 * Math.sqrt(Math.max(1e-9, Fw(X1))), box = [X0, X1, -Y, Y];
    const g = L.fig(host, { x: [X0, X1], y: [-Y, Y], aspect: 0.95, maxH: 440, xlabel: tx`\(x=\wp(z)\)`, ylabel: tx`\(y=\wp'(z)\)` });
    locus(Fw, [e3, e2, e1], X0, X1, Y).forEach((pc) => g.line(pc, { c: pc[0][0] < e2 + 1e-9 && pc.every((q) => q[0] <= e2 + 1e-6) ? 'c3' : 'c1', w: 2.8 }));
    if (P && Q) {
      const lam = S && Math.abs(P[0] - Q[0]) > 1e-9 * (1 + Math.abs(P[0])) ? (Q[1] - P[1]) / (Q[0] - P[0]) : S ? (12 * P[0] * P[0] - g2) / (2 * P[1]) : Infinity;
      const seg = Number.isFinite(lam) ? clipLine(P[0], P[1], 1, lam, box) : clipLine(P[0], P[1], 0, 1, box);
      if (seg) g.line(seg, { c: 'c2', w: 1.8 });
      if (S && inBox(S, box) && inBox([S[0], -S[1]], box)) g.line([[S[0], -S[1]], S], { c: 'muted', w: 1.2, dash: '4 3' });
      if (S && inBox([S[0], -S[1]], box)) g.dot(S[0], -S[1], { c: 'c2', r: 5.5, hollow: true });
    }
    [[P, 'P'], [Q, 'Q']].forEach(([X, lb]) => { if (X && inBox(X, box)) { g.dot(X[0], X[1], { c: 'c4', r: 6.5 }); g.text(X[0], X[1], `\\(${lb}\\)`, { dx: -13, dy: X[1] >= 0 ? -11 : 21 }); } });
    if (Wz && inBox(Wz, box)) g.dot(Wz[0], Wz[1], { c: 'ink', r: 12, hollow: true });
    if (S && inBox(S, box)) { g.dot(S[0], S[1], { c: 'hl', r: 6.5, layer: 'over' }); g.text(S[0], S[1], tx`\(P+Q\)`, { dx: 14, dy: -14, anchor: 'start' }); }
  }
  function latticeReadout(ctx, d) {
    const { t, g2, g3, P, Q, S, Wz } = d;
    const agree = S && Wz ? Math.abs(S[0] - Wz[0]) / (1 + Math.abs(Wz[0])) : (!S && !Wz ? 0 : 1);
    const box = (() => { const [e1, , e3] = d.e, span = e1 - e3, X0 = e3 - 0.25 * span, X1 = e1 + 0.5 * span, Y = 1.08 * Math.sqrt(Math.max(1e-9, 4 * X1 ** 3 - g2 * X1 - g3)); return [X0, X1, -Y, Y]; })();
    ctx.readout([{ k: tx`\(\tau\)`, v: tx`\(${fmt(t, 2)}\,i\)` }, { k: tx`\(g_2\)`, v: fmt(g2, 4) }, { k: tx`\(g_3\)`, v: fmt(g3, 4) }, { k: T(tx`\(P+Q\) from the chord`, tx`弦から求めた \(P+Q\)`), v: pt(S, 3), tone: 'key' }, { k: tx`\((\wp(u+v),\wp'(u+v))\)`, v: pt(Wz, 3), tone: agree < 1e-6 ? 'good' : 'warn' }],
      !P || !Q ? T(tx`A point at a lattice point of the torus maps to \(\mathcal O\), the point at infinity. Move \(u\) or \(v\) off the corner.`, tx`格子点にあるトーラスの点は無限遠点 \(\mathcal O\) に写ります。\(u\) か \(v\) を角から離してください。`)
        : !S ? T(tx`\(u+v\) is a lattice point, so \(P+Q=\mathcal O\): the vertical line through \(P\) and \(Q\) meets the curve only at infinity.`, tx`\(u+v\) が格子点なので \(P+Q=\mathcal O\) です。\(P\) と \(Q\) を通る垂直な直線は無限遠でしか曲線と交わりません。`)
          : !inBox(S, box) ? T(tx`Here \(u+v\) lies near a lattice point, where \(\wp\) has a double pole, so \(P+Q\) is far off the chart. Both computations still agree, as the readout shows.`, tx`ここでは \(u+v\) が格子点の近くにあり、\(\wp\) はそこで二位の極をもつので、\(P+Q\) は図のはるか外です。読み取り欄のとおり、2つの計算はそれでも一致します。`)
            : T(tx`Adding \(u\) and \(v\) on the torus and adding \(P\) and \(Q\) with a ruler give the same point: the gold dot sits inside the ring. The third point of the line is the image of \(-(u+v)\), because three points on a line add to \(\mathcal O\). Two points on the oval add to a point on the branch, and a branch point plus an oval point lands on the oval, matching \(\operatorname{Im}(u+v)\) on the torus.`, tx`トーラス上で \(u\) と \(v\) を足すことと、定規で \(P\) と \(Q\) を足すことは同じ点を与えます。金色の点が輪の中に収まっています。直線の3つ目の点は \(-(u+v)\) の像です。一直線上の3点の和は \(\mathcal O\) だからです。楕円形上の2点の和は枝の上に、枝の点と楕円形の点の和は楕円形の上に来て、トーラス上の \(\operatorname{Im}(u+v)\) と対応します。`));
  }
  // the doughnut is conformally the torus C/(Z + tiZ): Re z goes round the tube and Im z round the axis. On a torus of
  // revolution ds^2 = (R + r cos th)^2 (dph^2 + dps^2) with dps = r dth/(R + r cos th), whose period is 2 pi r/sqrt(R^2 - r^2),
  // so the shape tau = ti needs r/R = 1/sqrt(1 + t^2). Im z = 0 and Im z = t/2 are the two circles round the tube in the plane y = 0.
  const TOR_OUT = 2.15;
  const torShape = (t) => { const s = Math.hypot(1, t), R = TOR_OUT * s / (s + 1); return { R, r: R / s, k: Math.sqrt((s + 1) / (s - 1)) }; };
  const torTheta = (x, k) => { x -= Math.round(x); return Math.abs(x) > 0.5 - 1e-12 ? Math.sign(x) * PI : 2 * Math.atan(k * Math.tan(PI * x)); };
  const torusPt = (x, y, t, lift = 0) => { const { R, r, k } = torShape(t), ph = -2 * PI * y / t, th = torTheta(x, k), rr = r + lift, q = R + rr * Math.cos(th); return [q * Math.cos(ph), q * Math.sin(ph), rr * Math.sin(th)]; };
  // the point of the two real circles nearest to (px, pz) in the plane y = 0: [Re z, which circle]
  const torusUnpt = (px, pz, t) => { const { R, k } = torShape(t), th = Math.atan2(pz, Math.abs(px) - R); return [L.clamp(Math.atan(Math.tan(th / 2) / k) / PI, -0.5, 0.5), px < 0 ? 1 : 0]; };
  Object.assign(window.LabModels['elliptic-curves'], { torShape, torusPt, torusUnpt });
  const flatPath = (a, b, t, lift, n = 90) => L.seq(n + 1, (i) => torusPt(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, t, lift));
  // a flat band painted on the torus along the image of the segment from a to b: half width w, height h above the surface
  function torusBand(a, b, t, w, h, n) {
    const x = (s) => [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s], P = L.seq(n + 1, (i) => {
      const [p, q] = x(i / n), c = torusPt(p, q, t, h), up = torusPt(p, q, t, 1).map((y, k) => y - torusPt(p, q, t, 0)[k]);
      const e = torusPt(...x(i / n + 1e-4), t, 0), d = torusPt(...x(i / n - 1e-4), t, 0), g = e.map((y, k) => y - d[k]);
      const s = [up[1] * g[2] - up[2] * g[1], up[2] * g[0] - up[0] * g[2], up[0] * g[1] - up[1] * g[0]], m = Math.hypot(...s) || 1;
      return [c, s.map((y) => y / m)];
    });
    return (u, v) => { const [c, s] = P[Math.round(u * n)]; return [c[0] + v * w * s[0], c[1] + v * w * s[1], c[2] + v * w * s[2]]; };
  }
  D['lattice-torus'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1, T(tx`The torus \(\mathbb C/\Lambda\), colored by the value of \(\wp\) (hue is the argument). \(\operatorname{Re}z\) runs round the tube and \(\operatorname{Im}z\) round the axis; \(\wp\) is real on the blue and teal circles, where you can drag \(u\) and \(v\). The doughnut has the exact shape \(r/R=1/\sqrt{1+t^2}\) that preserves all angles of \(\mathbb C/\Lambda\).`, tx`\(\wp\) の値で色づけしたトーラス \(\mathbb C/\Lambda\) です（色相が偏角）。\(\operatorname{Re}z\) は管のまわりを、\(\operatorname{Im}z\) は軸のまわりを回ります。青と青緑の円の上で \(\wp\) は実数になり、\(u\) と \(v\) をその上でドラッグできます。ドーナツは \(\mathbb C/\Lambda\) の角度をすべて保つ正確な形 \(r/R=1/\sqrt{1+t^2}\) です。`));
        st.v3 = L.h('div', '', st.c1);
        L.h('p', 'lab-cap', st.c2, T(tx`Its image under \(z\mapsto(\wp(z),\wp'(z))\): the curve \(y^2=4x^3-g_2x-g_3\)`, tx`\(z\mapsto(\wp(z),\wp'(z))\) による像：曲線 \(y^2=4x^3-g_2x-g_3\)`));
        st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const panels = (d) => {
        st.g2.replaceChildren(); st.leg.replaceChildren();
        if (st.flat) {
          st.v3.replaceChildren();
          L.setText(st.cap1, T(tx`The plane colored by the value of \(\wp\) (hue is the argument). The pattern repeats across the dashed period rectangle: this is the torus \(\mathbb C/\Lambda\). Drag \(u\) and \(v\) along the two lines where \(\wp\) is real.`, tx`\(\wp\) の値で色づけした平面です（色相が偏角）。模様は点線の周期長方形ごとに繰り返し、これがトーラス \(\mathbb C/\Lambda\) です。\(\wp\) が実数になる2本の線に沿って \(u\) と \(v\) をドラッグしてください。`));
          latticeFlat(ctx, st.v3, d);
        }
        latticeCurve(st.g2, d);
        L.legend(st.leg, [{ c: 'c1', label: T(tx`\(\operatorname{Im}z=0\) and its image, the unbounded branch`, tx`\(\operatorname{Im}z=0\) とその像（非有界な枝）`) }, { c: 'c3', label: T(tx`\(\operatorname{Im}z=t/2\) and its image, the oval`, tx`\(\operatorname{Im}z=t/2\) とその像（楕円形の閉曲線）`) }].concat(st.flat ? [] : [{ c: 'c4', label: T(tx`\(u\), \(v\) and the parallelogram \(0,u,u+v,v\)`, tx`\(u\)、\(v\) と平行四辺形 \(0,u,u+v,v\)`) }]).concat([{ kind: 'dot', c: 'hl', label: T(tx`\(u+v\), and \(P+Q\) by chord and tangent`, tx`\(u+v\) と、弦と接線による \(P+Q\)`) }, { kind: 'dot', c: 'c2', label: T(tx`third point on the line: \(-(u+v)\)`, tx`直線上の3つ目の点：\(-(u+v)\)`) }, { kind: 'dot', c: 'ink', label: T(tx`ring: \((\wp(u+v),\wp'(u+v))\) computed directly`, tx`輪：直接計算した \((\wp(u+v),\wp'(u+v))\)`) }]));
        latticeReadout(ctx, d);
      };
      const d0 = latticeData(v);
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.8, maxH: 470, camera: [1.25, -4.75, 4.9], target: [0, 0, -0.2], fov: 34.5,
        label: T('3D torus colored by the Weierstrass p function. Drag to rotate.', 'ワイエルシュトラスのペー関数で色づけした 3D のトーラス。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; S.backdrop();                       // opaque paper behind the scene: a moving shadow leaves no trail
          const ink = S.colour('ink').clone(), plate = S.colour('plate');
          st.colour = (tt) => (a, b) => { const W = wp([a, b * tt], tt); if (!W) return ink; const val = W[0]; const h = ((Math.atan2(val[1], val[0]) / (2 * PI)) % 1 + 1) % 1, m = Math.hypot(val[0], val[1]), band = m > 0 ? 0.5 - 0.5 * Math.cos(2 * PI * Math.log2(m)) : 0; return new S.THREE.Color().setHSL(h, 0.62, (S.dark ? 0.42 : 0.46) + 0.14 * band, S.THREE.SRGBColorSpace).lerp(plate, 0.2); };
          st.tCol = d0.t;
          st.surf = S.surface((a, b) => torusPt(a, b * d0.t, d0.t), { u: [-0.5, 0.5], v: [0, 1], nu: 180, nv: 120, colour: st.colour(d0.t), rough: 0.62, coat: 0.12 });

          // the two real circles are painted bands, and every line has a paper-colored edge, as roads have on a map, so that it
          // stands out from any hue under it
          const paint = (c, n) => S.surface(() => [0, 0, 0], { u: [0, 1], v: [-1, 1], nu: n, nv: 2, c, rough: 0.6, coat: 0.1 });
          st.bandR = [0, 1].map((k) => [[paint(plate, 180), 0.07, 0.003], [paint(k ? 'c3' : 'c1', 180), 0.05, 0.0065]]);
          st.bandE = [0, 1, 2, 3].map(() => paint(plate, 90));
          st.rings = (tt) => st.bandR.forEach((B, k) => B.forEach(([m, w, h]) => m.update(torusBand([-0.5, k * tt / 2], [0.5, k * tt / 2], tt, w, h, 180))));
          st.rings(d0.t);
          st.edges = [0, 1, 2, 3].map(() => S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'c4', r: 0.018 }));
          st.zero = S.sphere(torusPt(0, 0, d0.t, 0.02), 0.055, { c: 'ink' });
          st.zeroLab = S.label(tx`\(0\)`, torusPt(0, 0, d0.t, 0.2));
          st.sum = S.sphere([0, 0, 0], 0.075, { c: 'hl', glow: 0.35 });
          st.sumLab = S.label(tx`\(u+v\)`, [0, 0, 0], { align: 'end', dx: -9, dy: -6 });
          st.third = S.sphere([0, 0, 0], 0.055, { c: 'c2' });
          const drag = (kx, kl) => (q) => {
            const t = st.d ? st.d.t : d0.t, [x, line] = torusUnpt(q.x, q.z, t);
            ctx.set(kx, x, true); ctx.set(kl, line, true); ctx.redraw();
            return torusPt(Math.round(x / 0.005) * 0.005, line ? t / 2 : 0, t, 0.03);
          };
          st.hu = S.handle(torusPt(d0.u[0], d0.u[1], d0.t, 0.03), { c: 'c4', r: 0.075, plane: [[0, 1, 0], [0, 0, 0]], label: tx`\(u\)`, onDrag: drag('ux', 'ul') });
          st.hv = S.handle(torusPt(d0.w[0], d0.w[1], d0.t, 0.03), { c: 'c4', r: 0.075, plane: [[0, 1, 0], [0, 0, 0]], label: tx`\(v\)`, onDrag: drag('vx', 'vl') });
          // labels are HTML over the canvas, so hide each one while its point is on the far side of the torus
          for (const it of [st.zeroLab, st.sumLab, st.hu.labelItem, st.hv.labelItem]) Object.assign(it.el.style, { background: 'color-mix(in srgb, var(--lab-plate) 74%, transparent)', borderRadius: '6px', padding: '0 4px' });
          st.occl = [[st.zeroLab, () => [0, 0]], [st.hu.labelItem, () => st.d.u], [st.hv.labelItem, () => st.d.w], [st.sumLab, () => st.d.s]];
          st.occlude = () => {
            if (!st.d) return;
            const c = S.camera.position, t = st.d.t;
            for (const [item, at] of st.occl) {
              const [x, y] = at(), ph = -2 * PI * y / t, th = torTheta(x, torShape(t).k), q = torusPt(x, y, t, 0), nn = [Math.cos(th) * Math.cos(ph), Math.cos(th) * Math.sin(ph), Math.sin(th)];
              const dv = [c.x - q[0], c.y - q[1], c.z - q[2]], dl = Math.hypot(...dv);
              item.el.dataset.hidden = (dv[0] * nn[0] + dv[1] * nn[1] + dv[2] * nn[2]) / dl < 0.08 ? '1' : '';
            }
          };
          S.controls.addEventListener('change', st.occlude);
        },
        update(S, vv) {
          const d = latticeData(vv), t = d.t;
          if (st.tCol !== t) { st.tCol = t; st.surf.update((a, b) => torusPt(a, b * t, t), st.colour(t)); st.rings(t); st.zero.position.set(...torusPt(0, 0, t, 0.02)); st.zeroLab.set(torusPt(0, 0, t, 0.2)); }
          const uu = [d.u[0] + d.w[0], d.u[1] + d.w[1]], lift = 0.02;
          [[[0, 0], d.u], [d.u, uu], [[0, 0], d.w], [d.w, uu]].forEach(([p, q], k) => { st.edges[k].update(flatPath(p, q, t, lift)); st.bandE[k].update(torusBand(p, q, t, 0.036, 0.005, 90)); });
          st.hu.at(torusPt(d.u[0], d.u[1], t, 0.03)); st.hv.at(torusPt(d.w[0], d.w[1], t, 0.03));
          const sp = torusPt(d.s[0], d.s[1], t, 0.035);
          st.sum.visible = st.third.visible = !d.isO(d.s);
          st.sum.position.set(...sp); st.sumLab.set(sp, d.isO(d.s) ? '' : tx`\(u+v\)`);
          st.third.position.set(...torusPt(d.r3[0], d.r3[1], t, 0.03));
          st.d = d; st.occlude();
          S.invalidate();
          panels(d);
        },
        fallback(c, vv) { st.flat = true; panels(latticeData(vv)); },
      });
      if (!st.__v3 && !st.flat) panels(d0);
    },
  };

  /* ---------- model for experiments 4 to 6 (pure, checked by checks/elliptic-curves.cjs) ---------- */
  // exact rationals [num, den] with BigInt, den > 0
  const bgcd = (x, y) => { x = x < 0n ? -x : x; y = y < 0n ? -y : y; while (y) [x, y] = [y, x % y]; return x; };
  const Rq = (n, d = 1n) => { if (d < 0n) { n = -n; d = -d; } const g = bgcd(n, d) || 1n; return [n / g, d / g]; };
  const qadd = (x, y) => Rq(x[0] * y[1] + y[0] * x[1], x[1] * y[1]);
  const qsub = (x, y) => Rq(x[0] * y[1] - y[0] * x[1], x[1] * y[1]);
  const qmul = (x, y) => Rq(x[0] * y[0], x[1] * y[1]);
  const qdiv = (x, y) => Rq(x[0] * y[1], x[1] * y[0]);
  const qeq = (x, y) => x[0] === y[0] && x[1] === y[1];
  // P + Q on y^2 = x^3 + a x + b over Q (a an integer); points are [[n, d], [n, d]], null is O
  function addQ(P, Q, a) {
    if (!P) return Q; if (!Q) return P;
    let lam;
    if (qeq(P[0], Q[0])) {
      if (qadd(P[1], Q[1])[0] === 0n) return null;
      lam = qdiv(qadd(qmul(Rq(3n), qmul(P[0], P[0])), Rq(BigInt(a))), qmul(Rq(2n), P[1]));
    } else lam = qdiv(qsub(Q[1], P[1]), qsub(Q[0], P[0]));
    const x3 = qsub(qsub(qmul(lam, lam), P[0]), Q[0]);
    return [x3, qsub(qmul(lam, qsub(P[0], x3)), P[1])];
  }
  const ptQ = (x, y) => [Rq(BigInt(x)), Rq(BigInt(y))];
  function multiplesQ(G, a, n) { const out = []; let R = null; for (let k = 1; k <= n; k++) { R = addQ(R, G, a); out.push(R); } return out; }
  // natural log of a BigInt of any size
  const blog = (b) => { const s = (b < 0n ? -b : b).toString(); if (s === '0') return -Infinity; return s.length > 15 ? Math.log(Number(s.slice(0, 15))) + (s.length - 15) * Math.LN10 : Math.log(Number(s)); };
  const heightQ = (P) => (P ? Math.max(blog(P[0][0]), blog(P[0][1]), 0) : 0);
  const qnum = (x) => Number(x[0]) / Number(x[1]);
  // the Mordell-Weil example: y^2 = x^3 - 16x + 16 (the curve 37a1), generator G = (0, 4)
  const MW = { a: -16, b: 16, G: [0, 4] };
  // canonical height of G, the regulator of 37a1 (LMFDB); the checks compare it with h(nG)/n^2
  const mwHhat = () => 0.0511114082399688;

  // Nagell-Lutz: integer points with y = 0 or y^2 | 4a^3 + 27b^2, each with its order (0 = infinite)
  function nlOrder(x, y, a) {
    const P = ptQ(x, y); let R = P;
    for (let k = 2; k <= 13; k++) {
      R = addQ(R, P, a);
      if (!R) return { order: k, bad: null };
      if (R[0][1] !== 1n || R[1][1] !== 1n) return { order: 0, bad: R, k };
    }
    return { order: 0, bad: null, k: 13 };
  }
  function nagellLutz(a, b) {
    const D = 4 * a * a * a + 27 * b * b, ys = [0];
    for (let y = 1; y * y <= Math.abs(D); y++) if (D % (y * y) === 0) ys.push(y);
    const pts = [], seen = new Set();
    for (const y of ys) {
      const c = b - y * y, xs = new Set();
      if (c === 0) { xs.add(0); const r = Math.round(Math.sqrt(Math.max(0, -a))); if (r * r === -a) { xs.add(r); xs.add(-r); } }
      else { const m = Math.abs(c); for (let d = 1; d * d <= m; d++) if (m % d === 0) for (const e of [d, m / d]) if (e <= 2e5) { xs.add(e); xs.add(-e); } }
      for (const x of xs) {
        if (x * x * x + a * x + c !== 0) continue;
        for (const s of y ? [1, -1] : [1]) {
          const key = `${x},${s * y}`; if (seen.has(key)) continue; seen.add(key);
          const o = y === 0 ? { order: 2, bad: null } : nlOrder(x, s * y, a);
          pts.push({ x, y: s * y, order: o.order, bad: o.bad, k: o.k });
        }
      }
    }
    pts.sort((p, q) => p.x - q.x || q.y - p.y);
    const tors = pts.filter((q) => q.order > 0), size = tors.length + 1, two = tors.filter((q) => q.order === 2).length;
    return { D, ys, pts, size, group: two === 3 ? [2, size / 2] : [size] };
  }
  const MAZUR = [[1], [2], [3], [4], [5], [6], [7], [8], [9], [10], [12], [2, 2], [2, 4], [2, 6], [2, 8]];
  const TOR_CURVES = [[0, 1], [-1, 0], [0, 4], [4, 0], [-432, 8208], [-43, 166], [0, 8], [0, -2]];

  // ECDH on y^2 = x^3 + 2x + 3 over F_p: G is the first point of largest order
  const ECDH_PRIMES = [47, 61, 83, 97, 101, 151, 199, 263];
  function ecdhSetup(p, a = 2, b = 3) {
    const pts = pointsModP(a, b, p); let G = null, n = 1;
    for (const q of pts) { const o = orderOf(q, a, p); if (o > n) { n = o; G = q; } }
    return { p, a, b, G, n, N: pts.length + 1, pts };
  }
  const hasseMultiples = (n, p) => { const lo = p + 1 - 2 * Math.sqrt(p), hi = p + 1 + 2 * Math.sqrt(p), out = []; for (let k = Math.ceil(lo / n); k * n <= hi; k++) if (k > 0) out.push(k * n); return out; };
  Object.assign(window.LabModels['elliptic-curves'], { Rq, addQ, ptQ, multiplesQ, heightQ, mwHhat, MW, nagellLutz, MAZUR, TOR_CURVES, ecdhSetup, hasseMultiples });

  /* ---------- 4. associativity and the Mordell-Weil group ---------- */
  // the line through A and B (a tangent if A = B, vertical through the other point if one is O), clipped to the box
  function chordSeg(A, B, a, box) {
    if (!A && !B) return null;
    if (!A || !B) { const X = A || B; return clipLine(X[0], X[1], 0, 1, box); }
    const lam = slopeR(A, B, a);
    return Number.isFinite(lam) ? clipLine(A[0], A[1], 1, lam, box) : clipLine(A[0], A[1], 0, 1, box);
  }
  const fracT = (q) => (q[1] === 1n ? q[0].toString() : `${q[0] < 0n ? '-' : ''}\\tfrac{${(q[0] < 0n ? -q[0] : q[0]).toString()}}{${q[1].toString()}}`);
  D['ec-mordell-weil'] = {
    render(ctx, v) {
      const { a, b } = MW, X0 = -5.6, X1 = 9.6, Y = 27, box = [X0, X1, -Y, Y];
      const roots = cubicRoots(a, b), F = (x) => cub(x, a, b), pieces = locus(F, roots, X0, X1, Y);
      const P = onCurve(v.px, v.ps ? -1 : 1, a, b), Q = onCurve(v.qx, v.qs ? -1 : 1, a, b), R = onCurve(v.rx, v.rs ? -1 : 1, a, b);
      const PQ = addR(P, Q, a), QR = addR(Q, R, a), S1 = addR(PQ, R, a), S2 = addR(P, QR, a), S = S1;
      const agree = (!S1 && !S2) ? 0 : (S1 && S2 ? Math.hypot(S1[0] - S2[0], S1[1] - S2[1]) / (1 + Math.hypot(...S1)) : 1);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`On \(y^2=x^3-16x+16\) the blue lines build \((P+Q)+R\) and the teal lines build \(P+(Q+R)\) instead. Drag \(P\), \(Q\) and \(R\) along the curve.`, tx`曲線 \(y^2=x^3-16x+16\) の上で、青の直線が \((P+Q)+R\) を、青緑の直線が \(P+(Q+R)\) を作ります。\(P\)、\(Q\)、\(R\) を曲線に沿ってドラッグしてください。`));
      const f = L.fig(c1, { x: [X0, X1], y: [-Y, Y], aspect: 0.95, maxH: 500, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
      pieces.forEach((pc) => f.line(pc, { c: 'ink', w: 2.4, op: 0.75 }));
      const line = (A, B, c, dash) => { const s = chordSeg(A, B, a, box); if (s) f.line(s, { c, w: 1.7, dash, op: 0.9 }); };
      const refl = (X, c) => { if (X && inBox(X, box) && inBox([X[0], -X[1]], box)) f.line([[X[0], -X[1]], X], { c, w: 1.1, dash: '3 3', op: 0.8 }); };
      line(P, Q, 'c1'); refl(PQ, 'c1'); line(PQ, R, 'c1');
      line(Q, R, 'c3'); refl(QR, 'c3'); line(P, QR, 'c3');
      const lines4 = [[P, Q], [PQ, R], [Q, R], [P, QR]].map(([A, B]) => chordSeg(A, B, a, box)).filter(Boolean);
      const put = placer(f, [...pieces, ...lines4], [P, Q, R, PQ, QR, S, negR(S)].filter((X) => X && inBox(X, box)));
      const marks = [];
      if (S) { const mS = negR(S); if (inBox(mS, box)) { f.dot(mS[0], mS[1], { c: 'ink', r: 9, hollow: true }); marks.push([mS, tx`\(-S\)`, 22, { small: true }]); } refl(S, 'muted'); }
      if (PQ && inBox(PQ, box)) { f.dot(PQ[0], PQ[1], { c: 'c1', r: 5.5 }); marks.push([PQ, tx`\(P+Q\)`, 36, { small: true, c: 'c1', gap: 9 }]); }
      if (QR && inBox(QR, box)) { f.dot(QR[0], QR[1], { c: 'c3', r: 5.5 }); marks.push([QR, tx`\(Q+R\)`, 36, { small: true, c: 'c3', gap: 9 }]); }
      if (S && inBox(S, box)) { f.dot(S[0], S[1], { c: 'hl', r: 7.5, layer: 'over' }); marks.unshift([S, tx`\(S\)`, 14, {}]); }
      const drag = (kx, ks) => (x, y) => { const q = nearest(pieces, x, y, X1 - X0, 2 * Y); if (!q) return; ctx.set(kx, q[0], true); ctx.set(ks, q[1] < 0 ? 1 : 0, true); ctx.redraw(); };
      [[P, 'px', 'ps', 'P'], [Q, 'qx', 'qs', 'Q'], [R, 'rx', 'rs', 'R']].forEach(([X, kx, ks, nm]) => {
        f.handle(X[0], X[1], { c: 'c4', label: T(`Point ${nm} on the curve`, `曲線上の点 ${nm}`), onDrag: drag(kx, ks) });
        put(X, `\\(${nm}\\)`, 14, { gap: 13 });
      });
      marks.forEach(([X, s, w, o]) => put(X, s, w, o));
      // right: heights of the multiples of the generator
      const N = Math.round(v.n), M = multiplesQ(ptQ(0, 4), a, N), H = M.map(heightQ), hh = mwHhat();
      L.h('p', 'lab-cap', c2, T(tx`Every rational point is a multiple \(nG\) of \(G=(0,4)\). Height \(h(nG)\) of \(x(nG)=m/d\), the logarithm of \(\max(|m|,d)\), against \(n\), with the parabola \(\hat h\,n^2\).`, tx`有理点はどれも \(G=(0,4)\) の倍数 \(nG\) です。\(x(nG)=m/d\) の高さ \(h(nG)\)、つまり \(\max(|m|,d)\) の対数を \(n\) に対して描き、放物線 \(\hat h\,n^2\) を重ねます。`));
      const ymax = Math.max(hh * 30 * 30, ...H) * 1.14;
      const g = L.fig(c2, { x: [0, 31], y: [0, ymax], aspect: 0.82, maxH: 420, xlabel: tx`\(n\)`, ylabel: tx`\(h(nG)\)` });
      g.line(L.sample(0, 30.5, 160, (x) => hh * x * x), { c: 'c2', w: 2, dash: '6 4' });
      for (let k = 1; k <= 30; k++) g.rect(k - 0.36, 0, 0.72, k <= N ? H[k - 1] : 0, { c: k === N ? 'hl' : 'c1', fo: k === N ? 0.95 : 0.6, w: 0 });
      g.text(N, H[N - 1], tx`\(${N}G\)`, { small: true, dy: -10 });
      g.hover((x) => { const k = Math.round(x); if (k < 1 || k > N) return null; return { x: k, y: H[k - 1], text: `n = ${k}, h = ${fmt(H[k - 1], 3)}` }; });
      L.legend(ctx.host, [{ c: 'ink', label: tx`\(y^2=x^3-16x+16\)` }, { c: 'c1', label: T(tx`lines for \((P+Q)+R\)`, tx`\((P+Q)+R\) の直線`) }, { c: 'c3', label: T(tx`lines for \(P+(Q+R)\)`, tx`\(P+(Q+R)\) の直線`) }, { kind: 'dot', c: 'hl', label: T(tx`\(S\), the common sum`, tx`共通の和 \(S\)`) }, { c: 'c2', dash: true, label: T(tx`\(\hat h\,n^2\), \(\hat h\approx${fmt(hh, 4)}\)`, tx`\(\hat h\,n^2\)、\(\hat h\approx${fmt(hh, 4)}\)`) }]);
      const XN = M[N - 1], dig = XN ? XN[0][1].toString().length : 0;
      const xs = XN ? (fracT(XN[0]).length < 30 ? tx`\(${fracT(XN[0])}\)` : T(`denominator of ${dig} digits`, `分母は ${dig} 桁`)) : tx`\(\mathcal O\)`;
      ctx.readout([{ k: tx`\((P+Q)+R\)`, v: pt(S1), tone: 'key' }, { k: tx`\(P+(Q+R)\)`, v: pt(S2), tone: agree < 1e-6 ? 'good' : 'warn' }, { k: tx`\(x(${N}G)\)`, v: xs }, { k: tx`\(h(${N}G)/${N}^2\)`, v: fmt(H[N - 1] / (N * N), 4) }],
        !S ? T(tx`Here \(P+Q+R=\mathcal O\): the last line is vertical on both sides.`, tx`ここでは \(P+Q+R=\mathcal O\) で、どちらの側でも最後の直線は垂直です。`)
          : !inBox(S, box) ? T('The sum lies off the chart, but the two constructions still agree, as the readout shows.', '和は図の外にありますが、読み取り欄のとおり2つの作図はやはり一致します。')
            : T(tx`The two last lines cross the curve at the same point \(-S\), as the Cayley–Bacharach argument predicts. On the right, the number of digits of \(x(nG)\) grows like \(n^2\): rational points of a curve of positive rank get complicated very fast.`, tx`ケイリー・バカラックの議論が予言するとおり、最後の2本の直線は同じ点 \(-S\) で曲線と交わります。右の図では \(x(nG)\) の桁数が \(n^2\) のように増えます。正の階数の曲線の有理点は、すぐにとても複雑になります。`));
    },
  };

  /* ---------- 5. torsion points: Nagell-Lutz and Mazur ---------- */
  const NL_CACHE = new Map();
  const nlFor = (i) => { if (!NL_CACHE.has(i)) NL_CACHE.set(i, nagellLutz(...TOR_CURVES[i])); return NL_CACHE.get(i); };
  const groupT = (g) => (g.length === 2 ? tx`\mathbb Z/${g[0]}\times\mathbb Z/${g[1]}` : (g[0] === 1 ? '0' : tx`\mathbb Z/${g[0]}`));
  const curveTx = (a, b) => `y^2=x^3${a ? (a < 0 ? `-${a === -1 ? '' : -a}x` : `+${a === 1 ? '' : a}x`) : ''}${b ? (b < 0 ? `-${-b}` : `+${b}`) : ''}`;
  D['ec-torsion'] = {
    render(ctx, v) {
      const ci = L.clamp(Math.round(v.cv), 0, TOR_CURVES.length - 1), [a, b] = TOR_CURVES[ci], NL = nlFor(ci), pts = NL.pts;
      const sel = pts.length ? pts[L.clamp(Math.round(v.pt), 1, pts.length) - 1] : null;
      const roots = cubicRoots(a, b), F = (x) => cub(x, a, b);
      const xsAll = roots.concat(pts.map((q) => q.x)), lo = Math.min(...xsAll), hi = Math.max(...xsAll), span = Math.max(4, hi - lo);
      const X0 = lo - 0.18 * span, X1 = hi + 0.3 * span, Y = 1.06 * Math.max(Math.sqrt(Math.max(1e-9, F(X1))), ...pts.map((q) => Math.abs(q.y))), box = [X0, X1, -Y, Y];
      const pieces = locus(F, roots, X0, X1, Y);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Nagell–Lutz candidates on \(${curveTx(a, b)}\), with \(D=4a^3+27b^2=${NL.D}\). Filled points have finite order (the number beside each); hollow ones pass the test but have infinite order.`, tx`\(${curveTx(a, b)}\) 上のナゲル・ルッツの候補です（\(D=4a^3+27b^2=${NL.D}\)）。塗りつぶした点は有限位数（横の数）、白抜きの点は判定を通過しても位数が無限です。`));
      const f = L.fig(c1, { x: [X0, X1], y: [-Y, Y], aspect: 0.92, maxH: 480, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
      pieces.forEach((pc) => f.line(pc, { c: 'ink', w: 2.2, op: 0.7 }));
      // the cycle P -> 2P -> ... of the chosen candidate
      if (sel) {
        const P0 = [sel.x, sel.y], cyc = [P0];
        if (sel.order > 0) { let Rr = P0; for (let k = 2; k < sel.order; k++) { Rr = addR(Rr, P0, a); cyc.push(Rr); } }
        // shorten each arrow by the dot radius (in pixels) so that its head stays visible
        const arrow = (A, B, o) => { const ax = f.X(A[0]), ay = f.Y(A[1]), bx = f.X(B[0]), by = f.Y(B[1]), len = Math.hypot(bx - ax, by - ay) || 1, k0 = Math.min(0.3, 8 / len), k1 = Math.min(0.3, 10 / len); f.arrow([f.IX(ax + (bx - ax) * k0), f.IY(ay + (by - ay) * k0)], [f.IX(bx - (bx - ax) * k1), f.IY(by - (by - ay) * k1)], o); };
        for (let k = 0; k + 1 < cyc.length; k++) arrow(cyc[k], cyc[k + 1], { c: 'c4', w: 1.8 });
        if (sel.order === 0 && sel.bad) { const B2 = [qnum(sel.bad[0]), qnum(sel.bad[1])]; if (inBox(B2, box)) { arrow(P0, B2, { c: 'c2', w: 1.8, dash: '5 3' }); f.dot(B2[0], B2[1], { c: 'c2', r: 5 }); f.text(B2[0], B2[1], tx`\(${sel.k}P\)`, { small: true, dx: 9, dy: -8, anchor: 'start', c: 'c2' }); } }
        f.dot(sel.x, sel.y, { c: 'hl', r: 11, hollow: true, layer: 'over' });
      }
      pts.forEach((q, i) => {
        const tor = q.order > 0;
        f.dot(q.x, q.y, { c: tor ? 'c1' : 'c2', r: 6, hollow: !tor, layer: 'over' });
        f.text(q.x, q.y, tor ? `\\(${q.order}\\)` : tx`\(\infty\)`, { small: true, dx: q.y === 0 && F(q.x + 1e-3 * span) < 0 ? 12 : -11, dy: q.y === 0 ? 5 : q.y > 0 ? -9 : 18, anchor: q.y === 0 && F(q.x + 1e-3 * span) < 0 ? 'start' : 'end', c: tor ? 'c1' : 'c2' });
      });
      // Mazur's fifteen groups
      L.h('p', 'lab-cap', c2, T(tx`Mazur's theorem: the torsion of \(E(\mathbb Q)\) is one of these fifteen groups. The gold one, \(${groupT(NL.group)}\), belongs to this curve.`, tx`メイザーの定理：\(E(\mathbb Q)\) のねじれはこの15個の群のどれかです。この曲線では金色の \(${groupT(NL.group)}\) です。`));
      const g = L.fig(c2, { x: [0, 5], y: [0, 3], equal: true, axes: false, grid: false, maxH: 300 });
      const dark = L.colours().plate[0] < 128;
      MAZUR.forEach((G, i) => {
        const col = i < 10 ? i % 5 : (i === 10 ? 0 : i - 10), rowY = i < 5 ? 2 : i < 10 ? 1 : 0;
        const hit = G.length === NL.group.length && G.every((x, k) => x === NL.group[k]);
        g.rect(col + 0.06, rowY + 0.1, 0.88, 0.8, { c: hit ? 'hl' : 'c1', fill: true, fo: hit ? 0.85 : 0.12, w: hit ? 2 : 1 });
        if (G.length === 2 && g.small) { [`\\mathbb Z/${G[0]}`, `\\times\\mathbb Z/${G[1]}`].forEach((s, k) => bare(g.text(col + 0.5, rowY + 0.5, `\\(${s}\\)`, { small: true, dy: k ? 15 : -2, c: hit && dark ? 'plate' : 'ink' }))); return; }   // a phone's cell takes the product on two lines
        bare(g.text(col + 0.5, rowY + 0.5, `\\(${G.length === 2 ? `\\mathbb Z/${G[0]}\\times\\mathbb Z/${G[1]}` : (G[0] === 1 ? '0' : `\\mathbb Z/${G[0]}`)}\\)`, { small: G.length === 2, dy: 6, c: hit && dark ? 'plate' : 'ink' }));
      });
      L.legend(ctx.host, [{ kind: 'dot', c: 'c1', label: T('torsion point, with its order', 'ねじれ点と位数') }, ...(pts.some((q) => !q.order) ? [{ kind: 'dot', c: 'c2', label: T('candidate of infinite order (hollow)', '位数が無限の候補（白抜き）') }] : []), ...(sel && sel.order > 2 ? [{ c: 'c4', label: tx`\(P\to2P\to3P\to\cdots\)` }] : []), { kind: 'fill', c: 'hl', label: T('the torsion group', 'ねじれ群') }]);
      const yl = NL.ys.length <= 9 ? NL.ys.join(', ') : `${NL.ys.slice(0, 8).join(', ')}, …`;
      ctx.readout([{ k: tx`\(D=4a^3+27b^2\)`, v: String(NL.D) }, { k: T(tx`\(y=0\) or \(y^2\mid D\)`, tx`\(y=0\) または \(y^2\mid D\)`), v: tx`\(y\in\{${yl}\}\)` }, { k: T('candidates', '候補'), v: String(pts.length) }, ...(sel ? [{ k: T('chosen point', '選んだ点'), v: `(${sel.x}, ${sel.y})` }, { k: T('order', '位数'), v: sel.order ? String(sel.order) : tx`\(\infty\)`, tone: sel.order ? 'good' : 'warn' }] : []), { k: T('torsion group', 'ねじれ群'), v: tx`\(${groupT(NL.group)}\)`, tone: 'key' }],
        !pts.length ? T(tx`No \(y\) in the list gives an integer \(x\), so the only torsion point is \(\mathcal O\). The rational point \((3,5)\) exists, but \(25\nmid108\), so it has infinite order.`, tx`リストのどの \(y\) からも整数の \(x\) は得られないので、ねじれ点は \(\mathcal O\) だけです。有理点 \((3,5)\) はありますが、\(25\nmid108\) なので位数は無限です。`)
          : sel && sel.order === 0 ? T(tx`This point passes the divisibility test, but \(${sel.k}P=(${fracT(sel.bad[0])},\,${fracT(sel.bad[1])})\) is not integral, so by Nagell–Lutz \(${sel.k}P\) is not torsion, and neither is \(P\).`, tx`この点は割り算の判定を通過しますが、\(${sel.k}P=(${fracT(sel.bad[0])},\,${fracT(sel.bad[1])})\) は整数点でないので、ナゲル・ルッツの定理により \(${sel.k}P\) はねじれ点でなく、\(P\) もねじれ点ではありません。`)
            : T(tx`Every multiple of the chosen point stays integral until it reaches \(\mathcal O\) after \(${sel.order}\) steps; the arrows trace the cycle.`, tx`選んだ点の倍数は、\(${sel.order}\) 歩で \(\mathcal O\) に達するまでずっと整数点のままです。矢印がその巡回をたどります。`));
    },
  };

  /* ---------- 6. elliptic-curve Diffie-Hellman, checked by Hasse ---------- */
  const ECDH_CACHE = new Map();
  const ecdhFor = (p) => { if (!ECDH_CACHE.has(p)) ECDH_CACHE.set(p, ecdhSetup(p)); return ECDH_CACHE.get(p); };
  D['ec-ecdh'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const p = ECDH_PRIMES[L.clamp(Math.round(v.pk), 0, ECDH_PRIMES.length - 1)], E = ecdhFor(p), { G, n, a: A0 } = E;
      const sa = Math.round(v.a), sb = Math.round(v.b), ra = ((sa % n) + n) % n, rb = ((sb % n) + n) % n;
      const walk = (k) => { const out = [G]; for (let i = 2; i <= k; i++) out.push(addP(out[i - 2], G, A0, p)); return out; };
      const WA = walk(Math.max(1, sa)), WB = walk(Math.max(1, sb));
      const PA = mulP(sa, G, A0, p), PB = mulP(sb, G, A0, p), SAB = mulP(sa, PB, A0, p), SBA = mulP(sb, PA, A0, p);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`The \(${E.N - 1}\) points of \(y^2=x^3+2x+3\) over \(\mathbb F_{${p}}\). Alice walks \(G,2G,\dots,aG\) (blue) and Bob \(G,\dots,bG\) (teal); both reach the gold shared point \(abG\). The button replays the walks.`, tx`\(\mathbb F_{${p}}\) 上の \(y^2=x^3+2x+3\) の \(${E.N - 1}\) 個の点です。アリスは \(G,2G,\dots,aG\)（青）、ボブは \(G,\dots,bG\)（青緑）とたどり、どちらも金色の共有点 \(abG\) に着きます。ボタンを押すと歩みを再生します。`));
      const tk = [0, Math.round((p - 1) / 2), p - 1].map((k) => [k, String(k)]);
      const f = L.fig(c1, { x: [-1.5, p + 0.5], y: [-1.5, p + 0.5], equal: true, maxH: 470, grid: false, xlabel: tx`\(x\)`, ylabel: tx`\(y\)`, ticksX: tk, ticksY: tk });
      const r = L.clamp(260 / p, 2.2, 6);
      E.pts.forEach(([x, y]) => f.dot(x, y, { c: 'muted', r, op: 0.85, layer: 'main' }));
      const legs = (W) => W.slice(1).flatMap((X, i) => (X && W[i] ? [[W[i], X]] : []));
      const lab = placer(f, [...legs(WA), ...legs(WB)], E.pts);
      const draw = (k) => {
        f.clear('over');
        const ka = Math.min(k, WA.length), kb = Math.min(k, WB.length);
        // both walks start G, 2G, ...: the longer one is a wide band, so the shorter one shows on top of it
        const wideB = WB.length >= WA.length;
        const leg = (W, m, c, wide) => { for (let i = 1; i < m; i++) if (W[i - 1] && W[i]) f.seg(W[i - 1], W[i], { c, w: wide ? 4.5 : 1.4, op: wide ? 0.28 : 0.85, layer: 'over' }); };
        (wideB ? [[WB, kb, 'c3', true], [WA, ka, 'c1', false]] : [[WA, ka, 'c1', true], [WB, kb, 'c3', false]]).forEach((q) => leg(...q));
        f.dot(G[0], G[1], { c: 'ink', r: r + 4, hollow: true });
        if (ka >= 1 && WA[ka - 1]) f.dot(WA[ka - 1][0], WA[ka - 1][1], { c: 'c1', r: r + 2.5 });
        if (kb >= 1 && WB[kb - 1]) f.dot(WB[kb - 1][0], WB[kb - 1][1], { c: 'c3', r: r + 2.5 });
        const done = ka >= WA.length && kb >= WB.length;
        if (done && SAB) f.dot(SAB[0], SAB[1], { c: 'hl', r: r + 4.5 });
        return done;
      };
      lab(G, tx`\(G\)`, 14, { small: true, layer: 'main' });
      if (PA) lab(PA, tx`\(A=aG\)`, 46, { small: true, c: 'c1', layer: 'main' });
      if (PB) lab(PB, tx`\(B=bG\)`, 46, { small: true, c: 'c3', layer: 'main' });
      if (SAB) lab(SAB, tx`\(abG\)`, 28, { small: true, layer: 'main' });
      const steps = Math.max(WA.length, WB.length);
      ctx.state.anim = L.animator(c1, (dt, t) => !draw(1 + Math.floor(t * Math.max(3, steps / 6))), { autoplay: false, once: true, initialT: 1e6, playLabel: T('Walk both secrets', '2つの秘密をたどる') });
      // the Hasse interval and the multiples of n
      const s2 = 2 * Math.sqrt(p), lo = p + 1 - s2, hi = p + 1 + s2, mults = hasseMultiples(n, p);
      L.h('p', 'lab-cap', c2, T(tx`The order \(n=${n}\) of \(G\) divides \(\#E\), and \(\#E\) lies in the Hasse interval \(p+1\pm2\sqrt p\), so only the gold multiple of \(n\) is possible.`, tx`\(G\) の位数 \(n=${n}\) は \(\#E\) を割り切り、\(\#E\) はハッセの区間 \(p+1\pm2\sqrt p\) にあります。したがって可能なのは金色の \(n\) の倍数だけです。`));
      const W = Math.max(n * 1.25, 2.6 * s2), x0 = p + 1 - W, x1 = p + 1 + W;
      const ks = []; for (let k = Math.max(1, Math.ceil(x0 / n)); k * n <= x1; k++) ks.push(k * n);
      const g = L.fig(c2, { x: [x0, x1], y: [0, 1], aspect: 0.42, maxH: 260, grid: false, ticksY: [], xlabel: T('number of points', '点の個数'), ticksX: ks.map((m) => [m, String(m)]).concat([[p + 1, '']]) });
      g.rect(lo, 0.12, hi - lo, 0.62, { c: 'c1', fill: true, fo: 0.16, w: 1.2 });
      g.vline(p + 1, { c: 'muted', dash: '4 3', w: 1.2 });
      // the name of the center stands at the top, across the dashed line from the count
      { const left = mults.some((m) => m < p + 1), right = mults.some((m) => m >= p + 1), both = left && right; g.text(p + 1, both ? 0.04 : 0.9, tx`\(p+1\)`, { small: true, c: 'muted', anchor: left ? 'start' : 'end', dx: left ? 6 : -6, dy: both ? -2 : 0 }); }
      ks.forEach((m) => { const inside = m >= lo && m <= hi; g.seg([m, 0.04], [m, 0.82], { c: inside ? 'hl' : 'c2', w: inside ? 3.5 : 1.6, op: inside ? 1 : 0.7 }); });
      mults.forEach((m) => g.text(m, 0.9, tx`\(\#E=${m}\)`, { small: true, anchor: m < p + 1 ? 'end' : 'start', dx: m < p + 1 ? -6 : 6 }));
      L.legend(ctx.host, [{ kind: 'dot', c: 'c1', label: T(tx`Alice: \(A=aG\)`, tx`アリス：\(A=aG\)`) }, { kind: 'dot', c: 'c3', label: T(tx`Bob: \(B=bG\)`, tx`ボブ：\(B=bG\)`) }, { kind: 'dot', c: 'hl', label: T(tx`shared point \(abG\)`, tx`共有点 \(abG\)`) }, { kind: 'fill', c: 'c1', label: T('Hasse interval', 'ハッセの区間') }]);
      const bits = (k) => (k > 0 ? Math.floor(Math.log2(k)) + k.toString(2).split('').filter((d) => d === '1').length - 1 : 0);
      ctx.readout([{ k: tx`\(G\)`, v: `(${G[0]}, ${G[1]})` }, { k: tx`\(n=\operatorname{ord}G\)`, v: String(n) }, { k: tx`\(A=aG\)`, v: PA ? `(${PA[0]}, ${PA[1]})` : tx`\(\mathcal O\)`, tone: 'key' }, { k: tx`\(B=bG\)`, v: PB ? `(${PB[0]}, ${PB[1]})` : tx`\(\mathcal O\)`, tone: 'key' }, { k: tx`\(aB=bA\)`, v: SAB ? `(${SAB[0]}, ${SAB[1]})` : tx`\(\mathcal O\)`, tone: JSON.stringify(SAB) === JSON.stringify(SBA) ? 'good' : 'warn' }, { k: T(tx`\(\#E\) from Hasse`, tx`ハッセから決まる \(\#E\)`), v: mults.length === 1 ? String(mults[0]) : mults.join(T(' or ', ' または ')) }, { k: T('counted', '数えた値'), v: String(E.N) }, { k: T(tx`steps to compute \(aG\)`, tx`\(aG\) の計算の手数`), v: String(bits(sa)) }],
        !ra || !rb ? T(tx`A secret that is a multiple of \(n=${n}\) gives \(\mathcal O\): the key would be worthless. Secrets are taken between \(1\) and \(n-1\).`, tx`\(n=${n}\) の倍数の秘密は \(\mathcal O\) を与え、鍵として役に立ちません。秘密は \(1\) から \(n-1\) の範囲でとります。`)
          : T(tx`Both orders of computation give the same point. Double and add needs only ${bits(sa)} group operations for \(a=${sa}\), while an attacker without \(a\) must search a group of \(${n}\) multiples; for a real curve that is about \(2^{256}\).`, tx`どちらの順に計算しても同じ点になります。2倍と加算なら \(a=${sa}\) に必要な群演算は ${bits(sa)} 回だけですが、\(a\) を知らない攻撃者は \(${n}\) 個の倍数からなる群を探さなければなりません。実際の曲線ではこれが約 \(2^{256}\) 個です。`));
    },
  };
})();
