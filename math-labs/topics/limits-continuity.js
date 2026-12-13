'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  // numbers for TeX: fixed decimals, no exponent, no negative zero
  const fmt = (x, d = 3) => { if (!Number.isFinite(x)) return x < 0 ? '-\\infty' : '\\infty'; const a = Number(x.toFixed(d)); return a === 0 ? '0' : (a < 0 ? '-' : '') + String(Math.abs(a)); };
  // significant figures with a TeX power of ten for very small or large values
  const sci = (x, s = 3) => {
    if (x === 0) return '0';
    if (!Number.isFinite(x)) return x < 0 ? '-\\infty' : '\\infty';
    const e = Math.floor(Math.log10(Math.abs(x)));
    if (e >= -3 && e < 5) return fmt(x, Math.max(0, s - 1 - e));
    let m = x / 10 ** e, ee = e; if (Math.abs(Number(m.toFixed(s - 1))) >= 10) { m /= 10; ee += 1; }
    return `${fmt(m, s - 1)}\\times10^{${ee}}`;
  };
  const same = (x, y) => Math.abs(x - y) < 1e-9;

  /* ---------------- models (no DOM) ----------------
   * 1. Images of intervals. For f on an interval I (closed [a,b] or open (a,b)) the image f(I) is computed exactly as a
   *    union of intervals {lo, hi, lc, hc} (lc, hc: endpoint attained), from the pieces on which f is continuous and the
   *    finitely many candidates where a continuous piece can take its extreme values (endpoints, critical points).
   *    Solutions of f(x) = c are closed forms: the trigonometric and hyperbolic formulas for the cubic x^3 - 3x = c,
   *    x = k + c for the fractional part, x = 1/c, and x = 1/(arcsin c + 2 pi k), 1/(pi - arcsin c + 2 pi k).
   * 2. Uniform continuity. delta(eps, x0) = inf{|x - x0| : x in D, |f(x) - f(x0)| >= eps} (infinite when no such x).
   *    Closed forms for the monotone functions; for sin(x^2) a scan whose steps are pruned with the Lipschitz bound
   *    |f'| <= 2R, so no crossing can be missed. f is uniformly continuous on D iff inf over x0 of delta is positive
   *    for every eps.
   * 3. Darboux sums on the uniform partition of [0,1] into n pieces: exact sup and inf on each piece (critical points
   *    for the smooth function, the jump for the step, the smallest denominator of a rational in [k/n,(k+1)/n] for
   *    Thomae's function, 1 and 0 for Dirichlet's).
   */
  const frac = (x) => x - Math.floor(x);
  const FE = [
    { f: (x) => x * x * x - 3 * x, y: [-2.7, 2.7] },
    { f: frac, y: [-0.3, 1.25] },
    { f: (x) => (x === 0 ? 0 : 1 / x), y: [-4.5, 4.5] },
    { f: (x) => (x === 0 ? 0 : Math.sin(1 / x)), y: [-1.35, 1.35] },
  ];
  // extreme values of a continuous piece from its candidate points [x, included]
  function contRange(f, cands) {
    let lo = Infinity, hi = -Infinity, xl = null, xh = null;
    for (const [x] of cands) { const y = f(x); if (y > hi) hi = y; if (y < lo) lo = y; }
    let lc = false, hc = false;
    for (const [x, inc] of cands) {
      const y = f(x);
      if (inc && Math.abs(y - hi) < 1e-12) { hc = true; if (xh === null) xh = x; }
      if (inc && Math.abs(y - lo) < 1e-12) { lc = true; if (xl === null) xl = x; }
    }
    return { lo, hi, lc, hc, xl, xh };
  }
  // union of intervals {lo, hi, lc, hc, xl, xh}, merged where they overlap or touch at an attained endpoint
  function ivUnion(list) {
    const s = list.slice().sort((p, q) => p.lo - q.lo || (q.lc ? 1 : 0) - (p.lc ? 1 : 0)), out = [];
    for (const iv of s) {
      const c = out[out.length - 1];
      if (c && (iv.lo < c.hi - 1e-12 || (Math.abs(iv.lo - c.hi) < 1e-12 && (c.hc || iv.lc)))) {
        if (Math.abs(iv.lo - c.lo) < 1e-12 && iv.lc && !c.lc) { c.lc = true; c.xl = iv.xl; }
        if (iv.hi > c.hi + 1e-12) { c.hi = iv.hi; c.hc = iv.hc; c.xh = iv.xh; }
        else if (Math.abs(iv.hi - c.hi) < 1e-12 && iv.hc && !c.hc) { c.hc = true; c.xh = iv.xh; }
      } else out.push({ ...iv });
    }
    return out;
  }
  const pt = (y, x) => ({ lo: y, hi: y, lc: true, hc: true, xl: x, xh: x });
  // the image f(I) of I = [a,b] (open = false) or (a,b) (open = true), a < b
  function image(fi, a, b, open) {
    const ca = !open, cb = !open, f = FE[fi].f, out = [];
    if (fi === 0) {
      const cands = [[a, ca], [b, cb]];
      for (const c of [-1, 1]) if (c > a && c < b) cands.push([c, true]);
      return [contRange(f, cands)];
    }
    if (fi === 1) {
      for (let k = Math.floor(a); k <= b; k++) {
        const x0 = Math.max(a, k), x1 = Math.min(b, k + 1), inc0 = same(x0, a) ? ca : true;
        if (x1 < x0 - 1e-12) continue;
        if (same(x0, x1)) { if (inc0 && (same(x1, b) ? cb : true)) out.push(pt(f(x0), x0)); continue; }
        const top = same(x1, k + 1);
        out.push({ lo: x0 - k, hi: x1 - k, lc: inc0, hc: top ? false : cb, xl: inc0 ? x0 : null, xh: top ? null : cb ? x1 : null });
      }
      return ivUnion(out);
    }
    // 1/x and sin(1/x): continuous on each side of 0
    const zeroIn = (a < 0 && b > 0) || (same(a, 0) && ca) || (same(b, 0) && cb);
    if (zeroIn) out.push(pt(0, 0));
    const sides = [];
    if (a < -1e-12) sides.push([a, Math.min(b, 0), ca, same(Math.min(b, 0), b) ? cb : false]);
    if (b > 1e-12) sides.push([Math.max(a, 0), b, same(Math.max(a, 0), a) ? ca : false, cb]);
    for (const [x0, x1, c0, c1] of sides) {
      const touches0 = same(x0, 0) || same(x1, 0);
      if (fi === 2) {
        if (same(x1, 0)) out.push({ lo: -Infinity, hi: 1 / x0, lc: false, hc: c0, xl: null, xh: c0 ? x0 : null });
        else if (same(x0, 0)) out.push({ lo: 1 / x1, hi: Infinity, lc: c1, hc: false, xl: c1 ? x1 : null, xh: null });
        else out.push({ lo: 1 / x1, hi: 1 / x0, lc: c1, hc: c0, xl: c1 ? x1 : null, xh: c0 ? x0 : null });
      } else if (touches0) {
        // infinitely many oscillations: every value in [-1,1] is taken
        // the attained points nearest the far end: 1/x = base + 2 pi k on the right side of 0, or on the left side
        const pos = x0 + x1 > 0, far = pos ? x1 : x0;
        const hit = (base) => { const k = pos ? Math.ceil((1 / far - base) / (2 * Math.PI) + 1e-12) : Math.floor((1 / far - base) / (2 * Math.PI) - 1e-12); return 1 / (base + 2 * Math.PI * k); };
        out.push({ lo: -1, hi: 1, lc: true, hc: true, xl: hit(-Math.PI / 2), xh: hit(Math.PI / 2) });
      } else {
        const cands = [[x0, c0], [x1, c1]], t0 = Math.min(1 / x0, 1 / x1), t1 = Math.max(1 / x0, 1 / x1);
        for (let k = Math.ceil((t0 - Math.PI / 2) / Math.PI); Math.PI / 2 + k * Math.PI <= t1; k++) {
          const t = Math.PI / 2 + k * Math.PI; if (t > t0 + 1e-12 && t < t1 - 1e-12) cands.push([1 / t, true]);
        }
        out.push(contRange(f, cands));
      }
    }
    return ivUnion(out);
  }
  const inI = (x, a, b, open) => (x > a + 1e-9 && x < b - 1e-9) || (!open && (Math.abs(x - a) <= 1e-9 || Math.abs(x - b) <= 1e-9));
  // all solutions of f(x) = c in I; n is Infinity when they accumulate (sin(1/x) near 0)
  function solve(fi, c, a, b, open) {
    let xs = [], n;
    if (fi === 0) {
      if (Math.abs(c) <= 2) { const th = Math.acos(clamp(c / 2, -1, 1)); for (let k = 0; k < 3; k++) xs.push(2 * Math.cos((th + 2 * Math.PI * k) / 3)); }
      else { const u = Math.cbrt(Math.abs(c) / 2 + Math.sqrt(c * c / 4 - 1)); xs.push(Math.sign(c) * (u + 1 / u)); }
      xs = xs.filter((x, i) => xs.findIndex((y) => Math.abs(x - y) < 1e-7) === i);
    } else if (fi === 1) {
      if (c >= 0 && c < 1) for (let k = Math.floor(a) - 1; k <= Math.ceil(b); k++) xs.push(k + c);
    } else if (fi === 2) xs.push(c === 0 ? 0 : 1 / c);
    else if (Math.abs(c) <= 1) {
      const near0 = (a < 0 && b > 0) || same(a, 0) || same(b, 0);
      if (c === 0 && inI(0, a, b, open)) xs.push(0);
      const s = Math.asin(c), tl = 1 / 2.2;
      // |t| = 1/|x|: enumerate the branches with |x| >= cut (all of them when I stays away from 0)
      const cut = near0 ? 0.004 : Math.max(1e-4, Math.min(Math.abs(a), Math.abs(b)) - 1e-9), tm = 1 / cut;
      for (const base of [s, Math.PI - s]) for (let k = Math.floor((-tm - base) / (2 * Math.PI)) - 1; base + 2 * Math.PI * k <= tm + 7; k++) {
        const t = base + 2 * Math.PI * k; if (Math.abs(t) >= tl && Math.abs(t) <= tm) xs.push(1 / t);
      }
      xs = xs.filter((x, i) => xs.findIndex((y) => Math.abs(x - y) < 1e-12) === i);
      if (near0) n = Infinity;
    }
    xs = xs.filter((x) => inI(x, a, b, open)).sort((p, q) => p - q);
    return { xs, n: n ?? xs.length };
  }

  /* 2. uniform continuity */
  const FU = [
    { f: (x) => x * x, dom: (R) => [0, R] },
    { f: (x) => 1 / x, dom: (R) => [1 / R, 3] },
    { f: Math.sqrt, dom: (R) => [0, R] },
    { f: (x) => Math.sin(x * x), dom: (R) => [0, R], lip: (R) => 2 * R },
  ];
  // first x on one side of x0 (dir = +1 or -1) with |f(x) - f(x0)| >= eps, by Lipschitz-pruned scanning
  function scanSide(f, x0, eps, end, dir, Lip) {
    const f0 = f(x0), g = (x) => Math.abs(f(x) - f0);
    const first = (u, w, gu, gw, d) => {
      if (gw < eps && Math.max(gu, gw) + (Lip * Math.abs(w - u)) / 2 < eps) return null;
      if (d > 48 || Math.abs(w - u) < 1e-14) return gw >= eps ? w : null;
      const m = (u + w) / 2, gm = g(m);
      if (gm >= eps) return first(u, m, gu, gm, d + 1) ?? m;
      return first(u, m, gu, gm, d + 1) ?? first(m, w, gm, gw, d + 1);
    };
    const h = Math.min(0.05, eps / (2 * Lip)) || 0.05;
    let u = x0, gu = 0;
    while (dir > 0 ? u < end - 1e-15 : u > end + 1e-15) {
      const w = dir > 0 ? Math.min(end, u + h) : Math.max(end, u - h), gw = g(w), r = first(u, w, gu, gw, 0);
      if (r !== null) return r;
      u = w; gu = gw;
    }
    return null;
  }
  function deltaAt(fi, x0, eps, R) {
    const F = FU[fi], [lo, hi] = F.dom(R), f0 = F.f(x0);
    let xr = null, xl = null;
    if (fi === 0) { const q = Math.sqrt(f0 + eps); if (q <= hi + 1e-12) xr = q; if (f0 >= eps) xl = Math.sqrt(f0 - eps); }
    else if (fi === 1) { if (f0 > eps) { const q = 1 / (f0 - eps); if (q <= hi + 1e-12) xr = q; } const p = 1 / (f0 + eps); if (p >= lo - 1e-12) xl = p; }
    else if (fi === 2) { const q = (Math.sqrt(x0) + eps) ** 2; if (q <= hi + 1e-12) xr = q; if (Math.sqrt(x0) >= eps) xl = (Math.sqrt(x0) - eps) ** 2; }
    else { const Lip = F.lip(R); xr = scanSide(F.f, x0, eps, hi, 1, Lip); xl = scanSide(F.f, x0, eps, lo, -1, Lip); }
    const dr = xr === null ? Infinity : xr - x0, dl = xl === null ? Infinity : x0 - xl;
    return { d: Math.min(dr, dl), dr, dl, xr, xl };
  }
  // closed forms of the uniform delta, inf over x0 in D (Infinity when every delta works)
  function uniformDelta(fi, eps, R) {
    if (fi === 0) return R * R >= eps ? R - Math.sqrt(R * R - eps) : Infinity;
    if (fi === 1) return R - eps >= 1 / 3 ? 1 / (R - eps) - 1 / R : Infinity;
    if (fi === 2) return Math.sqrt(R) >= eps ? eps * eps : Infinity;
    return null;
  }
  // the curve x0 -> delta(eps, x0) and its infimum (closed form where there is one, else sampled and refined)
  function deltaCurve(fi, eps, R, N = 320) {
    const [lo, hi] = FU[fi].dom(R), pts = [];
    let best = Infinity, bx = lo;
    for (let i = 0; i <= N; i++) { const x = lo + ((hi - lo) * i) / N, d = deltaAt(fi, x, eps, R).d; pts.push([x, d]); if (d < best) { best = d; bx = x; } }
    let inf = uniformDelta(fi, eps, R), exact = inf !== null;
    if (!exact) {
      const w = (hi - lo) / N;
      for (let i = -40; i <= 40; i++) { const x = clamp(bx + (w * i) / 40, lo, hi), d = deltaAt(fi, x, eps, R).d; if (d < best) { best = d; bx = x; } }
      inf = best;
    } else if (Number.isFinite(inf)) {
      // where the infimum is attained
      if (fi === 0) bx = Math.sqrt(R * R - eps); else if (fi === 1) bx = 1 / R; else bx = 0;
    }
    return { pts, inf, at: bx, exact };
  }

  /* 3. Darboux sums */
  const C_STEP = Math.SQRT1_2;
  const FD = [
    { f: (x) => 0.5 + 0.4 * Math.sin(2 * Math.PI * x), I: 0.5 },
    { f: (x) => (x < C_STEP ? 0.3 : 0.8), I: 0.3 * C_STEP + 0.8 * (1 - C_STEP) },
    { I: 0 },
    { I: null },
  ];
  const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
  // smallest q with a fraction p/q in [k/n, (k+1)/n] (exact integer arithmetic)
  function minDen(k, n) { for (let q = 1; q <= n; q++) { const p = Math.floor((q * k + n - 1) / n); if (p * n <= q * (k + 1)) return q; } return n; }
  // sup and inf of f on [k/n, (k+1)/n]
  function supInf(fi, k, n) {
    const u = k / n, w = (k + 1) / n;
    if (fi === 0) { const f = FD[0].f, c = [f(u), f(w)]; if (u < 0.25 && w > 0.25) c.push(0.9); if (u < 0.75 && w > 0.75) c.push(0.1); return [Math.max(...c), Math.min(...c)]; }
    if (fi === 1) { const f = FD[1].f; return [Math.max(f(u), f(w)), Math.min(f(u), f(w))]; }
    if (fi === 2) return [1 / minDen(k, n), 0];
    return [1, 0];
  }
  const memo = new Map();
  function darboux(fi, n) {
    const key = fi + ':' + n; if (memo.has(key)) return memo.get(key);
    let U = 0, Lo = 0; const bars = [];
    for (let k = 0; k < n; k++) { const [M, m] = supInf(fi, k, n); U += M / n; Lo += m / n; bars.push([M, m]); }
    const r = { U, L: Lo, bars }; memo.set(key, r); return r;
  }
  // Thomae's function at a rational p/q
  const thomae = (p, q) => 1 / (q / gcd(p, q));

  const M = { FE, FU, FD, frac, contRange, ivUnion, image, solve, inI, scanSide, deltaAt, uniformDelta, deltaCurve, minDen, supInf, darboux, thomae, C_STEP };
  (window.LabModels = window.LabModels || {})['limits-continuity'] = M;
  if (!L.fig) return; // model-only load (checks)

  const r2 = (x) => Math.round(x * 100) / 100;
  // linear interpolation points inserted where a polyline crosses x = cut, so runs split exactly there
  function addCuts(pts, cuts) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[i - 1];
      if (p && q) for (const x of cuts) if ((q[0] - x) * (p[0] - x) < 0) out.push([x, q[1] + ((p[1] - q[1]) * (x - q[0])) / (p[0] - q[0])]);
      out.push(p);
    }
    return out;
  }
  // split a polyline (with null breaks) into runs inside and outside a predicate on x
  function runs(pts, inside) {
    const out = []; let cur = null, st = null;
    for (const p of pts) {
      if (!p) { cur = null; continue; }
      const s = inside(p[0]);
      if (cur && s === st) cur.push(p);
      else { if (cur) cur.push(p); cur = [p]; st = s; out.push({ s, pts: cur }); }
    }
    return out;
  }
  const ivTeX = (list) => list.map((iv) => (iv.lo === iv.hi ? tx`\{${fmt(iv.lo, 3)}\}` : `${iv.lc ? '[' : '('}${fmt(iv.lo, 3)},\\,${fmt(iv.hi, 3)}${iv.hc ? ']' : ')'}`)).join('\\cup');

  /* ================= 1. continuous images of intervals ================= */
  const FE_TEX = [tx`f(x)=x^3-3x`, tx`f(x)=x-\lfloor x\rfloor`, tx`f(x)=\tfrac1x,\ f(0)=0`, tx`f(x)=\sin\tfrac1x,\ f(0)=0`];
  function imageCurve(fi) {
    const f = FE[fi].f, pts = [];
    if (fi === 0) return L.sample(-2, 2, 400, (x) => [x, f(x)]);
    if (fi === 1) { for (let k = -2; k < 2; k++) { pts.push([k, 0], [k + 1 - 1e-9, 1 - 1e-9], null); } return pts; }
    if (fi === 2) { for (const s of [-1, 1]) { for (let i = 0; i <= 200; i++) { const x = s * (1 / 4.5 + ((2 - 1 / 4.5) * i) / 200); pts.push([x, f(x)]); } pts.push(null); } return pts; }
    const N = 1500, u0 = 0.0035, q = 2 / u0;
    for (let i = N; i >= 0; i--) { const x = -u0 * q ** (i / N); pts.push([x, f(x)]); }
    pts.push(null);
    for (let i = 0; i <= N; i++) { const x = u0 * q ** (i / N); pts.push([x, f(x)]); }
    return pts;
  }
  // bracket marks for a closed end '[' or an open end '(' at (x, y), in pixel-like data offsets
  function bracket(f, x, y, left, closed, hx, hy, o) {
    const s = left ? 1 : -1;
    if (closed) f.line([[x + s * hx, y - hy], [x, y - hy], [x, y + hy], [x + s * hx, y + hy]], o);
    else f.line(L.sample(-1, 1, 14, (u) => [x + s * hx * 1.2 * (1 - Math.cos(u * 1.1)) / (1 - Math.cos(1.1)), y + hy * u]), o);
  }
  D['lc-image'] = {
    render(ctx, v) {
      ctx.host.replaceChildren();
      const fi = v.fn, F = FE[fi], open = v.ends === 1;
      let a = Math.min(v.a, v.b), b = Math.max(v.a, v.b);
      if (b - a < 0.01) { if (b < 2) b = r2(a + 0.01); else a = r2(b - 0.01); }
      const [y0, y1] = F.y, c = clamp(v.c, y0 + 0.05, y1 - 0.05);
      const img = image(fi, a, b, open), S = solve(fi, c, a, b, open);
      const sup = img[img.length - 1], inf = img[0];
      L.setText(L.h('p', 'lab-cap', ctx.host), T(tx`Left: \(${FE_TEX[fi]}\) on the ${open ? 'open' : 'closed'} interval \(I\) (blue, between the brackets); drag the blue handles to move its ends. The gold bar on the far left is the image \(f(I)\), the set of all values \(f\) takes on \(I\): a filled end is a value that is attained, a hollow end one that is only approached. Drag the violet handle to move the level \(c\); the orange dots solve \(f(x)=c\) in \(I\). Right: the number of solutions for every level.`, tx`左：${open ? '開' : '閉'}区間 \(I\)（括弧の間の青い部分）上の \(${FE_TEX[fi]}\) です。青いハンドルで端を動かしてください。左端の金色の棒は像 \(f(I)\)、つまり \(f\) が \(I\) でとる値全体の集合です。塗りつぶした端は実際にとる値、白抜きの端は近づくだけの値です。紫のハンドルで水準 \(c\) を動かすと、オレンジの点が \(I\) の中で \(f(x)=c\) を解きます。右：すべての水準についての解の個数です。`));
      const row = L.h('div', 'lab-row', ctx.host), cA = L.h('div', 'lab-col', row), cB = L.h('div', 'lab-col', row);
      const ysp = y1 - y0, xBar = -2.38;
      const tY = fi === 1 ? [[0, '0'], [0.5, '0.5'], [1, '1']] : fi === 2 ? [[-4, '−4'], [-2, '−2'], [0, '0'], [2, '2'], [4, '4']] : fi === 0 ? [[-2, '−2'], [-1, '−1'], [0, '0'], [1, '1'], [2, '2']] : [[-1, '−1'], [0, '0'], [1, '1']];
      L.setText(L.h('p', 'lab-cap', cA), T(tx`\(I=${open ? '(' : '['}${fmt(a, 2)},\,${fmt(b, 2)}${open ? ')' : ']'}\) and its image \(f(I)=${ivTeX(img)}\).`, tx`\(I=${open ? '(' : '['}${fmt(a, 2)},\,${fmt(b, 2)}${open ? ')' : ']'}\) とその像 \(f(I)=${ivTeX(img)}\) です。`));
      const f = L.fig(cA, { x: [-2.66, 2.12], y: [y0, y1], aspect: 0.86, maxH: 460, xlabel: tx`\(x\)`, ylabel: tx`\(f(x)\)`, ticksX: [[-2, '−2'], [-1, '−1'], [0, '0'], [1, '1'], [2, '2']], ticksY: tY });
      f.rect(-2.66, y0, 0.52, ysp, { c: 'plate', fill: 'plate', fo: 1, nostroke: true, layer: 'under' });
      f.vline(-2.14, { c: 'muted', w: 0.8 });
      f.rect(a, y0, b - a, ysp, { c: 'c1', fill: 'c1', fo: 0.07, nostroke: true, layer: 'under' });
      const inside = (x) => x >= a - 1e-9 && x <= b + 1e-9;
      for (const run of runs(addCuts(imageCurve(fi), [a, b]), inside)) if (run.pts.length > 1) f.line(run.pts.map(([x, y]) => [x, clamp(y, y0 - 0.5, y1 + 0.5)]), { c: run.s ? 'c1' : 'muted', w: run.s ? 2.6 : 1.4 });
      if (fi === 3) { const inz = a < 0.0035 && b > -0.0035; f.rect(-0.0035, -1, 0.007, 2, { c: inz ? 'c1' : 'muted', fill: inz ? 'c1' : 'muted', fo: 0.75, nostroke: true }); }
      // the points where f is discontinuous: filled = the value there, hollow = a value only approached
      if (fi === 1) for (let k = -2; k <= 2; k++) { const ins = inI(k, a, b, open); f.dot(k, 0, { c: ins ? 'c1' : 'muted', r: 3.6 }); if (k > -2) f.dot(k, 1, { c: (k - 0.001 > a && k - 0.001 < b) ? 'c1' : 'muted', r: 3.6, hollow: true }); }
      if (fi >= 2) f.dot(0, 0, { c: inI(0, a, b, open) ? 'c1' : 'muted', r: 3.8 });
      // the level c and its solutions
      f.seg([-2.14, c], [2.12, c], { c: 'c4', w: 1.3, dash: '6 4' });
      for (const x of S.xs.slice(0, 300)) f.dot(x, c, { c: 'c2', r: Math.abs(x) < 0.02 ? 2 : 4, layer: 'over' });
      // sup and inf of f on I
      for (const [iv, top] of [[sup, true], [inf, false]]) {
        const y = top ? iv.hi : iv.lo, att = top ? iv.hc : iv.lc, xa = top ? iv.xh : iv.xl;
        if (!Number.isFinite(y) || y < y0 || y > y1) continue;
        f.seg([-2.14, y], [2.12, y], { c: 'hl', w: 1, dash: '2 3' });
        if (att && xa !== null) f.dot(xa, y, { c: 'hl', r: 5.5, layer: 'over' });
      }
      // the image bar
      for (const iv of img) {
        const lo = Math.max(iv.lo, y0 + 0.01 * ysp), hi = Math.min(iv.hi, y1 - 0.01 * ysp);
        if (iv.lo > y1 || iv.hi < y0) { const up = iv.lo > y1; f.arrow([xBar, up ? y1 - 0.12 * ysp : y0 + 0.19 * ysp], [xBar, up ? y1 - 0.005 * ysp : y0 + 0.075 * ysp], { c: 'hl', w: 6 }); continue; }
        if (iv.lo === iv.hi) { f.dot(xBar, iv.lo, { c: 'hl', r: 4.5 }); continue; }
        if (Number.isFinite(iv.lo) && iv.lo >= y0) f.seg([xBar, lo], [xBar, hi], { c: 'hl', w: 6 }); 
        else f.arrow([xBar, hi], [xBar, y0 + 0.075 * ysp], { c: 'hl', w: 6 });
        if (!Number.isFinite(iv.hi) || iv.hi > y1) f.arrow([xBar, lo], [xBar, y1 - 0.005 * ysp], { c: 'hl', w: 6 });
        if (Number.isFinite(iv.lo) && iv.lo >= y0) f.dot(xBar, iv.lo, { c: 'hl', r: 5, hollow: !iv.lc });
        if (Number.isFinite(iv.hi) && iv.hi <= y1) f.dot(xBar, iv.hi, { c: 'hl', r: 5, hollow: !iv.hc });
      }
      f.text(xBar, y0, tx`\(f(I)\)`, { anchor: 'middle', dy: -5, small: true, c: 'ink' });
      // the interval I, its brackets and handles
      const yb = y0 + 0.055 * ysp, hx = 0.06, hy = 0.03 * ysp;
      f.seg([a, yb], [b, yb], { c: 'c1', w: 3 });
      bracket(f, a, yb, true, !open, hx, hy, { c: 'c1', w: 2.4 }); bracket(f, b, yb, false, !open, hx, hy, { c: 'c1', w: 2.4 });
      f.text(-2.14, c, tx`\(c\)`, { anchor: 'start', dx: 5, dy: -6, small: true, c: 'c4' });
      f.handle(a, yb, { c: 'c1', axis: 'x', bounds: [-2, 2, y0, y1], label: T('Left end a', '左端 a'), onDrag: (x) => ctx.set('a', r2(Math.min(x, b - 0.01))) });
      f.handle(b, yb, { c: 'c1', axis: 'x', bounds: [-2, 2, y0, y1], label: T('Right end b', '右端 b'), onDrag: (x) => ctx.set('b', r2(Math.max(x, a + 0.01))) });
      f.handle(1.96, c, { c: 'c4', axis: 'y', bounds: [-2, 2, y0 + 0.05, y1 - 0.05], label: T('Level c', '水準 c'), onDrag: (_, y) => ctx.set('c', r2(y)) });

      /* number of solutions for every level */
      const NL = 360, nCap = 6, cnt = [];
      for (let i = 0; i < NL; i++) { const cc = y0 + ((i + 0.5) * ysp) / NL; const s = solve(fi, cc, a, b, open); cnt.push(Number.isFinite(s.n) ? Math.min(s.n, nCap - 1) : nCap); }
      L.setText(L.h('p', 'lab-cap', cB), T(tx`\(N(c)\), the number of \(x\in I\) with \(f(x)=c\). The shaded levels are the image \(f(I)\).`, tx`\(N(c)\) は \(f(x)=c\) となる \(x\in I\) の個数です。色のついた水準が像 \(f(I)\) です。`));
      const g = L.fig(cB, { x: [0, nCap + 0.6], y: [y0, y1], aspect: 0.86, maxH: 460, xlabel: tx`\(N(c)\)`, ylabel: tx`\(c\)`, ticksX: [[0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5'], [nCap, '∞']], ticksY: tY });
      for (let i = 0; i < NL;) {
        let j = i; while (j < NL && cnt[j] === cnt[i]) j++;
        if (cnt[i] > 0) g.rect(0, y0 + (i * ysp) / NL, cnt[i], ((j - i) * ysp) / NL, { c: cnt[i] === nCap ? 'c4' : 'c3', fill: cnt[i] === nCap ? 'c4' : 'c3', fo: 0.4, w: 0.8 });
        i = j;
      }
      for (const iv of img) if (iv.lo === iv.hi) g.dot(1, iv.lo, { c: 'c3', r: 4 });
      const nc = S.n, ncx = Number.isFinite(nc) ? Math.min(nc, nCap - 1) : nCap;
      g.seg([0, c], [nCap + 0.6, c], { c: 'c4', w: 1.3, dash: '6 4' });
      g.dot(ncx, c, { c: 'hl', r: 5.5, layer: 'over' });
      g.text(ncx, c, Number.isFinite(nc) ? tx`\(N(c)=${nc}\)` : tx`\(N(c)=\infty\)`, { anchor: ncx > 3.5 ? 'end' : 'start', dx: ncx > 3.5 ? -9 : 9, dy: c > (y0 + y1) / 2 ? 16 : -8, small: true, c: 'ink' });

      L.legend(ctx.host, [{ c: 'c1', label: T(tx`\(f\) on \(I\)`, tx`\(I\) 上の \(f\)`) }, { c: 'hl', label: T(tx`image \(f(I)\), \(\sup\) and \(\inf\)`, tx`像 \(f(I)\)、\(\sup\) と \(\inf\)`) }, { c: 'c2', kind: 'dot', label: T(tx`solutions of \(f(x)=c\)`, tx`\(f(x)=c\) の解`) }, { c: 'c3', kind: 'fill', label: T(tx`levels with \(N(c)\ge1\)`, tx`\(N(c)\ge1\) となる水準`) }]);

      const fa = F.f(a), fb = F.f(b), between = Math.min(fa, fb) < c && c < Math.max(fa, fb);
      const supS = Number.isFinite(sup.hi) ? tx`\(${fmt(sup.hi, 3)}\)` + (sup.hc ? T(', attained', '、とる') : T(', not attained', '、とらない')) : tx`\(+\infty\)`;
      const infS = Number.isFinite(inf.lo) ? tx`\(${fmt(inf.lo, 3)}\)` + (inf.lc ? T(', attained', '、とる') : T(', not attained', '、とらない')) : tx`\(-\infty\)`;
      const items = [
        { k: tx`\(I\)`, v: tx`\(${open ? '(' : '['}${fmt(a, 2)},\,${fmt(b, 2)}${open ? ')' : ']'}\)` },
        { k: tx`\(\sup_I f\)`, v: supS, tone: sup.hc ? 'good' : 'warn' },
        { k: tx`\(\inf_I f\)`, v: infS, tone: inf.lc ? 'good' : 'warn' },
        { k: tx`\(f(a),\ f(b)\)`, v: tx`\(${fmt(fa, 3)},\ ${fmt(fb, 3)}\)` },
        { k: T(tx`\(N(c)\) at \(c=${fmt(c, 2)}\)`, tx`\(c=${fmt(c, 2)}\) での \(N(c)\)`), v: Number.isFinite(nc) ? String(nc) : tx`\(\infty\)`, tone: nc > 0 ? 'key' : between ? 'warn' : undefined },
      ];
      let note;
      const gap = img.length > 1 && img.some((iv, i) => i > 0 && iv.lo > img[i - 1].hi + 1e-12);
      if (fi === 0 && !open) note = T(tx`A continuous function on a closed bounded interval attains a maximum and a minimum (the extreme value theorem), and takes every value between them (the intermediate value theorem), so \(f(I)\) is the closed interval \([\min,\max]\). Here \(\max=${fmt(sup.hi, 3)}\) at \(x=${fmt(sup.xh, 3)}\) and \(\min=${fmt(inf.lo, 3)}\) at \(x=${fmt(inf.xl, 3)}\).`, tx`閉じた有界区間上の連続関数は最大値と最小値をとり（最大値・最小値の定理）、その間のすべての値をとります（中間値の定理）。そのため \(f(I)\) は閉区間 \([\min,\max]\) です。ここでは \(x=${fmt(sup.xh, 3)}\) で \(\max=${fmt(sup.hi, 3)}\)、\(x=${fmt(inf.xl, 3)}\) で \(\min=${fmt(inf.lo, 3)}\) です。`);
      else if (fi === 0) note = (!sup.hc || !inf.lc) ? T(tx`On the open interval the image is still an interval, because \(f\) is continuous, but an extreme value that the closed interval reaches only at an end is now approached and never attained. The extreme value theorem needs the interval to be closed.`, tx`開区間でも \(f\) は連続なので像は区間のままですが、閉区間では端でしかとらなかった極端な値は、近づくだけでとられなくなります。最大値・最小値の定理には区間が閉じていることが必要です。`) : T(tx`This open interval contains both turning points \(x=\pm1\), so the maximum \(2\) and the minimum \(-2\) are attained inside it. An open interval does not forbid extreme values, it only stops guaranteeing them.`, tx`この開区間は極値をとる点 \(x=\pm1\) を両方含むので、最大値 \(2\) と最小値 \(-2\) は内部でとられます。開区間は最大値や最小値を禁じるのではなく、保証しなくなるだけです。`);
      else if (fi === 1) note = gap || (between && nc === 0) ? T(tx`The fractional part jumps from \(1\) down to \(0\) at each integer. ${between && nc === 0 ? tx`Here \(c=${fmt(c, 2)}\) lies between \(f(a)\) and \(f(b)\), yet no \(x\in I\) solves \(f(x)=c\): the intermediate value theorem fails without continuity.` : tx`The image has a gap, so it is not an interval.`}`, tx`小数部分は整数ごとに \(1\) から \(0\) へ跳びます。${between && nc === 0 ? tx`ここで \(c=${fmt(c, 2)}\) は \(f(a)\) と \(f(b)\) の間にあるのに、\(f(x)=c\) を満たす \(x\in I\) はありません。連続性がなければ中間値の定理は成り立ちません。` : tx`像にすき間があるので、区間になっていません。`}`) : !sup.hc ? T(tx`The supremum \(1\) is approached just left of each integer but never attained, even on a closed interval: the extreme value theorem needs continuity as well as a closed bounded interval.`, tx`上限 \(1\) には各整数のすぐ左で近づきますが、閉区間であっても決してとられません。最大値・最小値の定理には、閉じた有界区間に加えて連続性が必要です。`) : T(tx`On this piece the fractional part is \(x-k\), a continuous increasing function, so the image is an interval. Move \(I\) across an integer to see a jump.`, tx`この部分では小数部分は \(x-k\) という連続な増加関数なので、像は区間です。\(I\) を整数をまたぐように動かすと跳びが見えます。`);
      else if (fi === 2) note = (a < 0 && b > 0) || (!open && (same(a, 0) || same(b, 0))) || (open && (same(a, 0) || same(b, 0))) ? T(tx`\(I\) reaches \(0\), where \(\tfrac1x\) blows up, so \(f\) is unbounded on \(I\) and has no maximum even though \(${open ? 'I' : tx`I\text{ is closed and}`}\) bounded. The value \(f(0)=0\) does not help: \(f\) is not continuous at \(0\).`, tx`\(I\) は \(\tfrac1x\) が発散する \(0\) に達しているので、\(I\) が${open ? '' : '閉じていて'}有界でも \(f\) は \(I\) で有界でなく、最大値をもちません。値 \(f(0)=0\) は役に立ちません。\(f\) は \(0\) で連続ではないからです。`) : T(tx`Away from \(0\), \(\tfrac1x\) is continuous and decreasing, so \(f(I)\) is an interval running from \(f(b)\) to \(f(a)\). Drag an end onto \(0\) to see the extreme value theorem fail.`, tx`\(0\) から離れたところでは \(\tfrac1x\) は連続で減少するので、\(f(I)\) は \(f(b)\) から \(f(a)\) までの区間です。端を \(0\) までドラッグすると、最大値・最小値の定理が成り立たなくなるのが見えます。`);
      else note = !Number.isFinite(nc) || (a < 0 && b > 0) || same(a, 0) || same(b, 0) ? T(tx`\(\sin\tfrac1x\) is discontinuous at \(0\), yet every level in \([-1,1]\) is taken infinitely often near \(0\), so \(f(I)=[-1,1]\) is an interval and the conclusion of the intermediate value theorem still holds. The converse of the theorem is false: taking intermediate values (the Darboux property) does not imply continuity.`, tx`\(\sin\tfrac1x\) は \(0\) で不連続ですが、\([-1,1]\) のどの水準も \(0\) の近くで無限回とられるので、\(f(I)=[-1,1]\) は区間となり、中間値の定理の結論は成り立ったままです。定理の逆は偽です。中間の値をとる性質（ダルブーの性質）は連続性を意味しません。`) : T(tx`Away from \(0\) the function is continuous, with ${S.xs.length} solutions of \(f(x)=c\) in \(I\). Their number grows without bound as \(I\) approaches \(0\), where the oscillations crowd together.`, tx`\(0\) から離れたところでは関数は連続で、\(I\) の中に \(f(x)=c\) の解が ${S.xs.length} 個あります。振動が密集する \(0\) に \(I\) が近づくと、その個数は限りなく増えます。`);
      ctx.readout(items, note);
    },
  };

  /* ================= 2. uniform continuity: the best delta as x0 moves ================= */
  const FU_TEX = [tx`f(x)=x^2`, tx`f(x)=\tfrac1x`, tx`f(x)=\sqrt x`, tx`f(x)=\sin(x^2)`];
  const DOM_TEX = (fi, R) => (fi === 1 ? tx`[${fmt(1 / R, 3)},\,3]` : tx`[0,\,${fmt(R, 1)}]`);
  D['lc-uniform'] = {
    render(ctx, v) {
      ctx.host.replaceChildren();
      const fi = v.fn, F = FU[fi], R = v.R, eps = v.eps, [lo, hi] = F.dom(R), x0 = clamp(v.x0, lo, hi), f0 = F.f(x0);
      const P = deltaAt(fi, x0, eps, R), C = deltaCurve(fi, eps, R), dd = P.d, fin = Number.isFinite(dd), uni = C.inf;
      L.setText(L.h('p', 'lab-cap', ctx.host), T(tx`Continuity at \(x_0\) promises a \(\delta\) for each \(\varepsilon\); uniform continuity promises one \(\delta\) that serves every \(x_0\) in the domain at once. Left: \(${FU_TEX[fi]}\) on \(D=${DOM_TEX(fi, R)}\). The teal band is \(|f(x)-f(x_0)|<\varepsilon\), the gold strip the largest \(\delta\) that keeps the graph inside it. Drag the gold point along the graph. Right: that best \(\delta\) for every \(x_0\in D\); its lowest value is the best uniform \(\delta\).`, tx`\(x_0\) での連続性は、各 \(\varepsilon\) に対して \(\delta\) を約束します。一様連続性は、定義域のすべての \(x_0\) に同時に使える一つの \(\delta\) を約束します。左：\(D=${DOM_TEX(fi, R)}\) 上の \(${FU_TEX[fi]}\) です。青緑の帯は \(|f(x)-f(x_0)|<\varepsilon\)、金色の帯はグラフをその中にとどめる最大の \(\delta\) です。金色の点をグラフに沿ってドラッグしてください。右：各 \(x_0\in D\) でのその最良の \(\delta\) です。その最小値が最良の一様な \(\delta\) です。`));
      const row = L.h('div', 'lab-row', ctx.host), cA = L.h('div', 'lab-col', row), cB = L.h('div', 'lab-col', row);
      const X1 = hi + 0.04 * hi, yr = fi === 0 ? [-0.06 * R * R, 1.08 * R * R] : fi === 1 ? [-0.25, R + 0.5] : fi === 2 ? [-0.12, 1.15 * Math.sqrt(R)] : [-1.3, 1.3];
      const y0 = Math.min(yr[0], f0 - eps - 0.05), y1 = Math.max(yr[1], f0 + eps + 0.05);
      L.setText(L.h('p', 'lab-cap', cA), T(fin ? tx`At \(x_0=${fmt(x0, 2)}\) the largest \(\delta\) is \(${sci(dd, 3)}\): the graph leaves the band at the orange point.` : tx`At \(x_0=${fmt(x0, 2)}\) every \(\delta\) works: the graph never leaves the band inside \(D\).`, fin ? tx`\(x_0=${fmt(x0, 2)}\) での最大の \(\delta\) は \(${sci(dd, 3)}\) です。グラフはオレンジの点で帯を出ます。` : tx`\(x_0=${fmt(x0, 2)}\) ではどの \(\delta\) でもかまいません。\(D\) の中でグラフは帯を出ません。`));
      const f = L.fig(cA, { x: [0, X1], y: [y0, y1], aspect: 0.8, maxH: 440, xlabel: tx`\(x\)`, ylabel: tx`\(f(x)\)` });
      f.rect(0, f0 - eps, X1, 2 * eps, { c: 'c3', fill: 'c3', fo: 0.17, nostroke: true, layer: 'under' });
      const wl = fin ? Math.max(lo, x0 - dd) : lo, wr = fin ? Math.min(hi, x0 + dd) : hi;
      f.rect(wl, y0, wr - wl, y1 - y0, { c: 'hl', fill: 'hl', fo: 0.13, nostroke: true, layer: 'under' });
      f.rect(wl, f0 - eps, wr - wl, 2 * eps, { c: 'hl', w: 1.6, layer: 'under' });
      if (lo > 0) f.rect(0, y0, lo, y1 - y0, { c: 'muted', fill: 'muted', fo: 0.1, nostroke: true, layer: 'under' });
      // the graph: outside D muted, inside D blue within the delta window
      const xa = fi === 1 ? 1 / (y1 + 0.2) : 0, all = L.sample(xa, X1, 700, (x) => [x, F.f(x)]);
      for (const run of runs(addCuts(all, [lo, hi]), (x) => x >= lo - 1e-9 && x <= hi + 1e-9)) if (!run.s && run.pts.length > 1) f.line(run.pts, { c: 'muted', w: 1.3, dash: '4 3' });
      const dom = addCuts(L.sample(lo, hi, 700, (x) => [x, F.f(x)]), [wl, wr]);
      for (const run of runs(dom, (x) => x >= wl - 1e-9 && x <= wr + 1e-9)) if (run.pts.length > 1) f.line(run.pts, { c: run.s ? 'c1' : 'ink', w: run.s ? 2.7 : 1.8 });
      for (const xc of [P.xl, P.xr]) if (xc !== null) f.dot(xc, F.f(xc), { c: 'c2', r: 5, layer: 'over' });
      const lft = x0 > 0.62 * X1, xt = lft ? 0 : X1, an = lft ? 'start' : 'end', dxt = lft ? 6 : -4;
      f.text(xt, f0 + eps, tx`\(f(x_0)+\varepsilon\)`, { anchor: an, dx: dxt, dy: -5, small: true, c: 'c3' });
      f.text(xt, f0 - eps, tx`\(f(x_0)-\varepsilon\)`, { anchor: an, dx: dxt, dy: 14, small: true, c: 'c3' });
      if (fin) f.text((wl + wr) / 2, y1, tx`\(2\delta\)`, { anchor: 'middle', dy: 15, small: true, c: 'ink' });
      f.handle(x0, f0, { c: 'hl', axis: 'x', bounds: [lo, hi, y0, y1], label: T('The point x0', '点 x0'), onDrag: (x) => ctx.set('x0', r2(clamp(x, lo, hi))) });

      /* delta as a function of x0 */
      const finite = C.pts.filter((p) => Number.isFinite(p[1])).map((p) => p[1]);
      const ymax = (finite.length ? Math.max(...finite) : 1) * 1.14 || 1;
      L.setText(L.h('p', 'lab-cap', cB), T(Number.isFinite(uni) ? tx`The best \(\delta(\varepsilon,x_0)\) across \(D\). Its infimum, the dashed line, is the best uniform \(\delta=${sci(uni, 3)}\)${C.exact ? '' : tx` (computed by sampling and refining)`}.` : tx`The best \(\delta(\varepsilon,x_0)\) across \(D\): here every \(\delta\) works at every \(x_0\), because the range of \(f\) on \(D\) is narrower than \(\varepsilon\).`, Number.isFinite(uni) ? tx`\(D\) 全体での最良の \(\delta(\varepsilon,x_0)\) です。その下限（破線）が最良の一様な \(\delta=${sci(uni, 3)}\) です${C.exact ? '' : tx`（標本をとって細かく求めた値）`}。` : tx`\(D\) 全体での最良の \(\delta(\varepsilon,x_0)\) です。ここでは \(D\) 上の \(f\) の値域が \(\varepsilon\) より狭いので、どの \(x_0\) でもどの \(\delta\) でもかまいません。`));
      const g = L.fig(cB, { x: [0, X1], y: [0, ymax], aspect: 0.8, maxH: 440, xlabel: tx`\(x_0\)`, ylabel: tx`\(\delta(\varepsilon,x_0)\)` });
      if (lo > 0) g.rect(0, 0, lo, ymax, { c: 'muted', fill: 'muted', fo: 0.1, nostroke: true, layer: 'under' });
      let seg = []; const flush = () => { if (seg.length > 1) g.area(seg, { c: 'c3', fo: 0.16, base: 0 }); if (seg.length > 1) g.line(seg, { c: 'c3', w: 2.3 }); seg = []; };
      let infRun = []; const flushInf = () => { if (infRun.length > 1) { g.seg([infRun[0], ymax * 0.965], [infRun[infRun.length - 1], ymax * 0.965], { c: 'c3', w: 2, dash: '2 4' }); } infRun = []; };
      for (const [x, d] of C.pts) { if (Number.isFinite(d)) { flushInf(); seg.push([x, Math.min(d, ymax)]); } else { flush(); infRun.push(x); } }
      flush(); flushInf();
      { const inf = C.pts.filter((p) => !Number.isFinite(p[1])); if (inf.length > 1) { const xm = (inf[0][0] + inf[inf.length - 1][0]) / 2; g.text(xm, ymax * 0.965, T(tx`every \(\delta\)`, tx`どの \(\delta\) でも`), { anchor: 'middle', dy: 16, small: true, c: 'c3' }); } }
      if (Number.isFinite(uni)) {
        g.hline(uni, { c: 'c2', w: 1.6, dash: '6 4' });
        g.dot(C.at, uni, { c: 'c2', r: 4.5 });
        { const rt = C.at < (lo + hi) / 2; g.text(rt ? X1 : 0, uni, T(tx`uniform \(\delta\)`, tx`一様な \(\delta\)`), { anchor: rt ? 'end' : 'start', dx: rt ? -4 : 6, dy: uni > ymax * 0.8 ? 15 : -6, small: true, c: 'c2' }); }
      }
      g.vline(x0, { c: 'hl', w: 1, dash: '3 3' });
      g.dot(x0, fin ? Math.min(dd, ymax * 0.965) : ymax * 0.965, { c: 'hl', r: 5.5, layer: 'over' });

      L.legend(ctx.host, [{ c: 'c3', kind: 'fill', label: T(tx`band \(|f(x)-f(x_0)|<\varepsilon\), and \(\delta(\varepsilon,x_0)\)`, tx`帯 \(|f(x)-f(x_0)|<\varepsilon\) と \(\delta(\varepsilon,x_0)\)`) }, { c: 'hl', kind: 'fill', label: T(tx`\(|x-x_0|<\delta\)`, tx`\(|x-x_0|<\delta\)`) }, { c: 'c2', dash: true, label: T(tx`best uniform \(\delta=\inf_{x_0}\delta(\varepsilon,x_0)\)`, tx`最良の一様な \(\delta=\inf_{x_0}\delta(\varepsilon,x_0)\)`) }, { c: 'muted', kind: 'fill', label: T('outside the domain', '定義域の外') }]);

      const items = [
        { k: tx`\(D\)`, v: tx`\(${DOM_TEX(fi, R)}\)` },
        { k: tx`\(\varepsilon\)`, v: tx`\(${fmt(eps, 2)}\)` },
        { k: tx`\(\delta(\varepsilon,x_0)\)`, v: fin ? tx`\(${sci(dd, 4)}\)` : T('any', 'どれでも'), tone: 'key' },
        { k: T(tx`uniform \(\delta\)`, tx`一様な \(\delta\)`), v: Number.isFinite(uni) ? tx`\(${sci(uni, 4)}\)` : T('any', 'どれでも'), tone: 'good' },
        { k: T(tx`attained at \(x_0\)`, tx`とる点 \(x_0\)`), v: Number.isFinite(uni) ? tx`\(${fmt(C.at, 3)}\)` : '' },
      ];
      let note;
      if (fi === 0) note = T(tx`For \(x^2\) the best \(\delta\) shrinks as \(x_0\) grows, because the graph gets steeper, and the worst case on \([0,R]\) is \(R-\sqrt{R^2-\varepsilon}\approx\varepsilon/(2R)\). It is positive for each \(R\), as the Heine and Cantor theorem promises on a closed bounded interval, but it tends to \(0\) as \(R\to\infty\): \(x^2\) is not uniformly continuous on \([0,\infty)\).`, tx`\(x^2\) では、\(x_0\) が大きくなるほどグラフが急になるので最良の \(\delta\) は小さくなり、\([0,R]\) での最悪の場合は \(R-\sqrt{R^2-\varepsilon}\approx\varepsilon/(2R)\) です。閉じた有界区間ではハイネ・カントールの定理が約束するとおり、どの \(R\) でも正ですが、\(R\to\infty\) で \(0\) に近づきます。\(x^2\) は \([0,\infty)\) で一様連続ではありません。`);
      else if (fi === 1) note = T(tx`For \(\tfrac1x\) the worst point is the left end \(x_0=\tfrac1R\), where the uniform \(\delta\) is \(\frac{\varepsilon}{R(R-\varepsilon)}\). Increase \(R\) to push the domain towards \(0\): the uniform \(\delta\) collapses like \(\varepsilon/R^2\), so \(\tfrac1x\) is continuous at every point of \((0,3]\) but not uniformly continuous there.`, tx`\(\tfrac1x\) で最悪となるのは左端 \(x_0=\tfrac1R\) で、一様な \(\delta\) は \(\frac{\varepsilon}{R(R-\varepsilon)}\) です。\(R\) を大きくして定義域を \(0\) に近づけると、一様な \(\delta\) は \(\varepsilon/R^2\) のようにつぶれます。\(\tfrac1x\) は \((0,3]\) のすべての点で連続ですが、そこで一様連続ではありません。`);
      else if (fi === 2) note = T(tx`\(\sqrt x\) has an infinite slope at \(0\), yet the worst \(\delta\) is \(\varepsilon^2\) for every \(R\), attained at \(x_0=0\) and \(x_0=\varepsilon^2\): the inequality \(|\sqrt x-\sqrt y|\le\sqrt{|x-y|}\) gives it directly. So \(\sqrt x\) is uniformly continuous on \([0,\infty)\) without being Lipschitz.`, tx`\(\sqrt x\) は \(0\) で傾きが無限大ですが、最悪の \(\delta\) はどの \(R\) でも \(\varepsilon^2\) で、\(x_0=0\) と \(x_0=\varepsilon^2\) でとられます。不等式 \(|\sqrt x-\sqrt y|\le\sqrt{|x-y|}\) から直接わかります。\(\sqrt x\) はリプシッツ連続ではありませんが、\([0,\infty)\) で一様連続です。`);
      else note = T(tx`\(\sin(x^2)\) is bounded, but it oscillates faster and faster: its slope \(2x\cos(x^2)\) reaches \(2R\) on \([0,R]\), and the uniform \(\delta\) falls roughly like \(1/R\). Boundedness does not give uniform continuity; \(\sin(x^2)\) is not uniformly continuous on \([0,\infty)\).`, tx`\(\sin(x^2)\) は有界ですが、どんどん速く振動します。その傾き \(2x\cos(x^2)\) は \([0,R]\) で \(2R\) に達し、一様な \(\delta\) はおよそ \(1/R\) のように小さくなります。有界であっても一様連続とは限りません。\(\sin(x^2)\) は \([0,\infty)\) で一様連続ではありません。`);
      ctx.readout(items, note);
    },
  };

  /* ================= 3. Darboux sums ================= */
  const FD_TEX = [tx`f(x)=\tfrac12+\tfrac25\sin2\pi x`, tx`f(x)=0.3\ (x<\tfrac{1}{\sqrt2}),\ 0.8\ (x\ge\tfrac{1}{\sqrt2})`, tx`\text{Thomae's }f`, tx`\text{Dirichlet's }f=\mathbf 1_{\mathbb Q}`];
  const FD_TEXJ = [FD_TEX[0], FD_TEX[1], tx`\text{トマエの関数}`, tx`\text{ディリクレの関数 }\mathbf 1_{\mathbb Q}`];
  const NMAX = 120;
  D['lc-darboux'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop(); ctx.host.replaceChildren();
      const fi = v.fn, N = v.n, R = darboux(fi, N), I = FD[fi].I;
      L.setText(L.h('p', 'lab-cap', ctx.host), T(tx`Cut \([0,1]\) into \(n\) equal pieces. On each piece the lower sum uses the infimum of \(f\) (blue) and the upper sum the supremum; the orange boxes between them have total area \(U-L\). A bounded \(f\) is Riemann integrable exactly when refining can make \(U-L\) as small as you like. Left: \(${FD_TEX[fi]}\). Right: \(U_n\) and \(L_n\) for every \(n\) up to ${NMAX}.`, tx`\([0,1]\) を \(n\) 等分します。各区間で下の和は \(f\) の下限（青）を、上の和は上限を使い、その間のオレンジの箱の面積の合計が \(U-L\) です。有界な \(f\) がリーマン積分可能であるのは、分割を細かくして \(U-L\) をいくらでも小さくできるときで、そのときに限ります。左：\(${T(FD_TEX[fi], FD_TEXJ[fi])}\)。右：${NMAX} までのすべての \(n\) での \(U_n\) と \(L_n\) です。`));
      const row = L.h('div', 'lab-row', ctx.host), cA = L.h('div', 'lab-col', row), cB = L.h('div', 'lab-col', row);
      const capA = L.h('p', 'lab-cap', cA);
      const f = L.fig(cA, { x: [0, 1], y: [-0.06, 1.1], aspect: 0.8, maxH: 440, xlabel: tx`\(x\)`, ylabel: tx`\(f(x)\)` });
      const G = f.group('main');
      const frame = (n) => {
        while (G.firstChild) G.removeChild(G.firstChild);
        const Rn = darboux(fi, n), w = 1 / n;
        Rn.bars.forEach(([Mk, mk], k) => {
          if (mk > 0) G.appendChild(f.rect(k * w, 0, w, mk, { c: 'c1', fill: 'c1', fo: 0.32, w: n > 60 ? 0 : 0.8 }));
          if (Mk > mk) G.appendChild(f.rect(k * w, mk, w, Mk - mk, { c: 'c2', fill: 'c2', fo: 0.24, w: n > 60 ? 0 : 0.8 }));
        });
        L.setText(capA, T(tx`\(n=${n}\): \(U-L=${sci(Rn.U - Rn.L, 3)}\).`, tx`\(n=${n}\)：\(U-L=${sci(Rn.U - Rn.L, 3)}\)。`));
      };
      frame(N);
      // the function itself, over the boxes
      if (fi === 0) f.line(L.sample(0, 1, 300, (x) => [x, FD[0].f(x)]), { c: 'ink', w: 2.2, layer: 'over' });
      if (fi === 1) { const c = C_STEP; f.seg([0, 0.3], [c, 0.3], { c: 'ink', w: 2.2, layer: 'over' }); f.seg([c, 0.8], [1, 0.8], { c: 'ink', w: 2.2, layer: 'over' }); f.dot(c, 0.3, { c: 'ink', r: 3.8, hollow: true, layer: 'over' }); f.dot(c, 0.8, { c: 'ink', r: 3.8, layer: 'over' }); }
      if (fi === 2) {
        f.seg([0, 0], [1, 0], { c: 'ink', w: 1.6, dash: '1 3', layer: 'over' });
        for (let q = 1; q <= 36; q++) for (let p = 0; p <= q; p++) if (gcd(p, q) === 1) f.dot(p / q, 1 / q, { c: 'ink', r: Math.max(1.3, 4.2 / Math.sqrt(q)), layer: 'over' });
        f.text(0.5, 0.5, tx`\(f(\tfrac12)=\tfrac12\)`, { anchor: 'start', dx: 8, dy: -4, small: true, c: 'ink' });
      }
      if (fi === 3) {
        f.seg([0, 1], [1, 1], { c: 'ink', w: 2, dash: '1 3', layer: 'over' }); f.seg([0, 0], [1, 0], { c: 'ink', w: 2, dash: '1 3', layer: 'over' });
        f.text(0.5, 1, T(tx`\(x\in\mathbb Q\)`, tx`\(x\in\mathbb Q\)`), { anchor: 'middle', dy: -7, small: true, c: 'ink' });
        f.text(0.5, 0, T(tx`\(x\notin\mathbb Q\)`, tx`\(x\notin\mathbb Q\)`), { anchor: 'middle', dy: 15, small: true, c: 'ink' });
      }
      const animHost = L.h('div', '', cA);

      /* U_n and L_n against n */
      L.setText(L.h('p', 'lab-cap', cB), T(I === null ? tx`Upper sums (orange) stay at \(1\) and lower sums (blue) at \(0\): the upper and lower integrals differ, so there is no Riemann integral.` : tx`Upper sums (orange) and lower sums (blue) squeeze the integral \(${fmt(I, 4)}\) (dashed).`, I === null ? tx`上の和（オレンジ）は \(1\) に、下の和（青）は \(0\) にとどまります。上積分と下積分が異なるので、リーマン積分はありません。` : tx`上の和（オレンジ）と下の和（青）が積分 \(${fmt(I, 4)}\)（破線）をはさみこみます。`));
      const g = L.fig(cB, { x: [0, NMAX + 2], y: [-0.06, 1.1], aspect: 0.8, maxH: 440, xlabel: tx`\(n\)`, ylabel: tx`\(U_n,\ L_n\)` });
      const Us = [], Ls = [];
      for (let n = 1; n <= NMAX; n++) { const r = darboux(fi, n); Us.push([n, r.U]); Ls.push([n, r.L]); }
      g.poly(Us.concat(Ls.slice().reverse()), { c: 'c2', fill: 'c2', fo: 0.12, w: 0 });
      g.line(Us, { c: 'c2', w: 2 }); g.line(Ls, { c: 'c1', w: 2 });
      if (I !== null) g.hline(I, { c: 'c3', w: 1.5, dash: '6 4' });
      const Gc = g.group('over');
      const mark = (n) => {
        while (Gc.firstChild) Gc.removeChild(Gc.firstChild);
        const r = darboux(fi, n);
        Gc.appendChild(g.seg([n, r.L], [n, r.U], { c: 'hl', w: 2.4 }));
        Gc.appendChild(g.dot(n, r.U, { c: 'c2', r: 5 })); Gc.appendChild(g.dot(n, r.L, { c: 'c1', r: 5 }));
      };
      mark(N);
      g.text(NMAX, Us[NMAX - 1][1], tx`\(U_n\)`, { anchor: 'end', dy: -8, small: true, c: 'c2' });
      g.text(NMAX, Ls[NMAX - 1][1], tx`\(L_n\)`, { anchor: 'end', dy: Ls[NMAX - 1][1] < 0.05 && Us[NMAX - 1][1] < 0.3 ? 14 : Ls[NMAX - 1][1] < 0.05 ? -8 : 16, small: true, c: 'c1' });

      const dur = Math.min(6, 0.9 + 0.12 * N);
      st.anim = L.animator(animHost, (dt, t, lb) => {
        const n = clamp(Math.ceil((t / dur) * N), 1, N); frame(n); mark(n);
        lb.textContent = T(`n = ${n} of ${N}`, `n = ${n}（${N} まで）`);
        return n < N;
      }, { autoplay: false, once: true, initialT: 999, duration: dur + 0.3, playLabel: T('Play: refine the partition', '再生：分割を細かくする') });

      L.legend(ctx.host, [{ c: 'c1', kind: 'fill', label: T(tx`lower sum \(L(P)=\sum m_k\,\Delta x_k\)`, tx`下の和 \(L(P)=\sum m_k\,\Delta x_k\)`) }, { c: 'c2', kind: 'fill', label: T(tx`\(U(P)-L(P)=\sum(M_k-m_k)\,\Delta x_k\)`, tx`\(U(P)-L(P)=\sum(M_k-m_k)\,\Delta x_k\)`) }, { c: 'c3', dash: true, label: T(tx`\(\int_0^1f\)`, tx`\(\int_0^1f\)`) }]);

      const items = [
        { k: tx`\(n\)`, v: String(N) },
        { k: tx`\(U(P_n)\)`, v: tx`\(${fmt(R.U, 5)}\)` },
        { k: tx`\(L(P_n)\)`, v: tx`\(${fmt(R.L, 5)}\)` },
        { k: tx`\(U-L\)`, v: tx`\(${sci(R.U - R.L, 4)}\)`, tone: I === null ? 'warn' : 'key' },
        { k: tx`\(\int_0^1f\)`, v: I === null ? T('does not exist', '存在しない') : tx`\(${fmt(I, 5)}\)`, tone: I === null ? 'warn' : 'good' },
      ];
      let note;
      if (fi === 0) note = T(tx`On each piece \(M_k-m_k\) is at most the variation of \(f\) there, so \(U-L\le V/n\) with total variation \(V=1.6\); when \(4\mid n\) every piece is monotone and \(U-L=1.6/n\) exactly (here \(${fmt(R.U - R.L, 5)}\)). Every continuous function on \([a,b]\) is integrable, by uniform continuity.`, tx`各区間で \(M_k-m_k\) はそこでの \(f\) の変動以下なので、全変動 \(V=1.6\) を使って \(U-L\le V/n\) です。\(4\mid n\) のときはどの区間でも単調なので、ちょうど \(U-L=1.6/n\) となります（ここでは \(${fmt(R.U - R.L, 5)}\)）。\([a,b]\) 上の連続関数は一様連続性によりすべて積分可能です。`);
      else if (fi === 1) note = T(tx`Only the one piece that contains the jump at \(\tfrac1{\sqrt2}\) has \(M_k\ne m_k\), so \(U-L=0.5/n\) exactly. A jump costs one box whose width shrinks to \(0\): a function with finitely many (even countably many) discontinuities can still be integrable.`, tx`\(\tfrac1{\sqrt2}\) での跳びを含む一つの区間だけで \(M_k\ne m_k\) となるので、ちょうど \(U-L=0.5/n\) です。跳びは幅が \(0\) に縮む箱一つ分の代償にすぎません。有限個（可算個でも）の不連続点をもつ関数でも積分可能でありえます。`);
      else if (fi === 2) note = T(tx`Thomae's function is \(\tfrac1q\) at \(\tfrac pq\) in lowest terms and \(0\) at irrationals: it is discontinuous at every rational and continuous at every irrational. Every piece contains irrationals, so \(L=0\); the supremum on a piece is \(\tfrac1q\) for the smallest denominator in it, and only a few pieces hold small denominators. \(U_n\to0\), so \(\int_0^1f=0\).`, tx`トマエの関数は、既約分数 \(\tfrac pq\) で \(\tfrac1q\)、無理数で \(0\) です。すべての有理数で不連続で、すべての無理数で連続です。どの区間にも無理数があるので \(L=0\) です。区間での上限はそこに含まれる最小の分母 \(q\) についての \(\tfrac1q\) で、小さな分母を含む区間はわずかしかありません。\(U_n\to0\) なので \(\int_0^1f=0\) です。`);
      else note = T(tx`Every piece contains rationals and irrationals, so \(M_k=1\) and \(m_k=0\) for every partition, not just these: \(U=1\) and \(L=0\) always. Dirichlet's function is discontinuous everywhere and not Riemann integrable. It is Lebesgue integrable, with integral \(0\), because the rationals have measure zero.`, tx`どの区間にも有理数と無理数があるので、これらの分割に限らずどの分割でも \(M_k=1\)、\(m_k=0\) で、いつも \(U=1\)、\(L=0\) です。ディリクレの関数はいたるところ不連続で、リーマン積分可能ではありません。有理数全体は測度 \(0\) なので、ルベーグ積分は可能で、その値は \(0\) です。`);
      ctx.readout(items, note);
    },
  };
})();
