'use strict';
// Ordinary differential equations: solving the linear ones. Three experiments:
// 1. y'' + p y' + q y = F cos(wt): characteristic roots, constants from initial conditions, undetermined coefficients.
// 2. x' = A x in the plane: the matrix exponential in closed form, eigenvector lines, the trace-determinant plane.
// 3. The Laplace transform: step, impulse and pulse forcing, poles in the s-plane, convolution with the impulse response.
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, clamp = L.clamp, D = window.LabDefs = window.LabDefs || {};
  const tx = String.raw, TAU = 2 * Math.PI;

  /* ======================= the mathematics (no DOM) ======================= */
  const EPS = 1e-9;
  const snap9 = (x) => { const r = Math.round(x * 1e9) / 1e9; return r === 0 ? 0 : r; };
  // roots of s^2 + p s + q
  function rootsPQ(p, q) {
    const disc = snap9(p * p - 4 * q), a = -p / 2;
    if (disc < -EPS) return { kind: 'complex', a, b: Math.sqrt(-disc) / 2, p, q };
    if (disc > EPS) { const s = Math.sqrt(disc) / 2; return { kind: 'real', r1: a + s, r2: a - s, a, p, q }; }
    return { kind: 'double', r: a, a, p, q };
  }
  // experiment 1 is parametrised by the roots: sr is their mean; si > 0 is the imaginary part of a conjugate pair,
  // si < 0 is minus half the gap between two real roots, si = 0 is a double root
  function rootsSR(sr, si) {
    if (si > 0) return { kind: 'complex', a: sr, b: si, p: -2 * sr, q: sr * sr + si * si };
    if (si < 0) return { kind: 'real', r1: sr - si, r2: sr + si, a: sr, p: -2 * sr, q: sr * sr - si * si };
    return { kind: 'double', r: sr, a: sr, p: -2 * sr, q: sr * sr };
  }
  // the fundamental pair: phi(0) = 1, phi'(0) = 0 and psi(0) = 0, psi'(0) = 1. psi is the impulse response.
  // [[phi, psi], [phi', psi']] = exp(tC) for the companion matrix C, and C commutes with it, so phi' = -q psi, psi' = phi - p psi.
  function basis(R) {
    let phi, psi;
    if (R.kind === 'complex') { const { a, b } = R; phi = (t) => Math.exp(a * t) * (Math.cos(b * t) - a / b * Math.sin(b * t)); psi = (t) => Math.exp(a * t) * Math.sin(b * t) / b; }
    else if (R.kind === 'real') { const { r1, r2 } = R, d = r1 - r2; phi = (t) => (r1 * Math.exp(r2 * t) - r2 * Math.exp(r1 * t)) / d; psi = (t) => (Math.exp(r1 * t) - Math.exp(r2 * t)) / d; }
    else { const r = R.r; phi = (t) => (1 - r * t) * Math.exp(r * t); psi = (t) => t * Math.exp(r * t); }
    const { p, q } = R;
    return { phi, psi, dphi: (t) => -q * psi(t), dpsi: (t) => phi(t) - p * psi(t) };
  }
  // a particular solution of y'' + p y' + q y = F cos(wt) by undetermined coefficients
  function particular(p, q, F, w) {
    if (F === 0) return { kind: 'none', A: 0, B: 0, amp: 0, yp: () => 0, dyp: () => 0 };
    if (w > 0) {
      const re = q - w * w, im = p * w, m2 = re * re + im * im;
      if (m2 < 1e-12) { const k = F / (2 * w); return { kind: 'resonant', k, amp: Infinity, yp: (t) => k * t * Math.sin(w * t), dyp: (t) => k * (Math.sin(w * t) + w * t * Math.cos(w * t)) }; }
      const A = F * re / m2, B = F * im / m2;
      return { kind: 'sinusoid', A, B, amp: Math.abs(F) / Math.sqrt(m2), lag: Math.atan2(B, A), yp: (t) => A * Math.cos(w * t) + B * Math.sin(w * t), dyp: (t) => w * (B * Math.cos(w * t) - A * Math.sin(w * t)) };
    }
    if (Math.abs(q) > 1e-12) return { kind: 'constant', A: F / q, amp: Math.abs(F / q), yp: () => F / q, dyp: () => 0 };
    if (Math.abs(p) > 1e-12) return { kind: 'ramp', A: F / p, amp: Infinity, yp: (t) => F * t / p, dyp: () => F / p };
    return { kind: 'parabola', A: F / 2, amp: Infinity, yp: (t) => F * t * t / 2, dyp: (t) => F * t };
  }
  // the initial value problem y(0) = y0, y'(0) = v0; c1, c2 are the constants in the usual real basis
  function solve(R, F, w, y0, v0) {
    const B = basis(R), P = particular(R.p, R.q, F, w);
    const Y = y0 - P.yp(0), V = v0 - P.dyp(0);
    const yh = (t) => Y * B.phi(t) + V * B.psi(t), dyh = (t) => Y * B.dphi(t) + V * B.dpsi(t);
    let c1, c2;
    if (R.kind === 'complex') { c1 = Y; c2 = (V - R.a * Y) / R.b; }
    else if (R.kind === 'real') { c1 = (V - R.r2 * Y) / (R.r1 - R.r2); c2 = (R.r1 * Y - V) / (R.r1 - R.r2); }
    else { c1 = Y; c2 = V - R.r * Y; }
    const yhStd = R.kind === 'complex' ? (t) => Math.exp(R.a * t) * (c1 * Math.cos(R.b * t) + c2 * Math.sin(R.b * t))
      : R.kind === 'real' ? (t) => c1 * Math.exp(R.r1 * t) + c2 * Math.exp(R.r2 * t) : (t) => (c1 + c2 * t) * Math.exp(R.r * t);
    return { R, B, P, Y, V, c1, c2, yh, dyh, yhStd, yp: P.yp, y: (t) => yh(t) + P.yp(t), dy: (t) => dyh(t) + P.dyp(t) };
  }
  // classical RK4 for x' = fn(t, x), used only by the checks
  function rk4(fn, x0, t0, t1, n) {
    let x = x0.slice(), t = t0; const h = (t1 - t0) / n;
    const add = (u, v, s) => u.map((ui, i) => ui + s * v[i]);
    for (let i = 0; i < n; i++) {
      const k1 = fn(t, x), k2 = fn(t + h / 2, add(x, k1, h / 2)), k3 = fn(t + h / 2, add(x, k2, h / 2)), k4 = fn(t + h, add(x, k3, h));
      x = x.map((xi, j) => xi + h * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]) / 6); t += h;
    }
    return x;
  }
  function caseKey(R) {
    if (R.kind === 'complex') return R.a < -EPS ? 'under' : R.a > EPS ? 'grow-osc' : 'undamped';
    if (R.kind === 'double') return R.r < -EPS ? 'critical' : R.r > EPS ? 'grow' : 'double-zero';
    if (R.r1 > EPS) return 'grow';
    if (R.r1 > -EPS) return 'zero-root';
    return 'over';
  }

  /* ---- 2. x' = A x ---- */
  const mv = (M, v) => [M[0][0] * v[0] + M[0][1] * v[1], M[1][0] * v[0] + M[1][1] * v[1]];
  const mm = (P, Q) => [[P[0][0] * Q[0][0] + P[0][1] * Q[1][0], P[0][0] * Q[0][1] + P[0][1] * Q[1][1]], [P[1][0] * Q[0][0] + P[1][1] * Q[1][0], P[1][0] * Q[0][1] + P[1][1] * Q[1][1]]];
  // e^{tA} = e^{mu t} (C(t) I + S(t) (A - mu I)), since (A - mu I)^2 = delta I with mu = tr/2, delta = mu^2 - det (Cayley-Hamilton)
  function expm2(A, t) {
    const [[a, b], [c, d]] = A, mu = (a + d) / 2, del = mu * mu - (a * d - b * c);
    let C, S;
    if (del > 1e-12) { const s = Math.sqrt(del); C = Math.cosh(s * t); S = Math.sinh(s * t) / s; }
    else if (del < -1e-12) { const s = Math.sqrt(-del); C = Math.cos(s * t); S = Math.sin(s * t) / s; }
    else { C = 1 + del * t * t / 2; S = t * (1 + del * t * t / 6); }
    const e = Math.exp(mu * t);
    return [[e * (C + S * (a - mu)), e * S * b], [e * S * c, e * (C + S * (d - mu))]];
  }
  // the defining series, for the checks
  function expmSeries(A, t, n = 60) {
    let term = [[1, 0], [0, 1]], sum = [[1, 0], [0, 1]];
    for (let k = 1; k <= n; k++) { term = mm(term, A).map((r) => r.map((x) => x * t / k)); sum = sum.map((r, i) => r.map((x, j) => x + term[i][j])); }
    return sum;
  }
  function eig2(A) {
    const [[a, b], [c, d]] = A, tr = snap9(a + d), det = snap9(a * d - b * c), disc = snap9(tr * tr - 4 * det);
    const out = { tr, det, disc };
    if (disc < 0) return Object.assign(out, { complex: true, re: tr / 2, im: Math.sqrt(-disc) / 2, vecs: [] });
    const s = Math.sqrt(disc) / 2, lam = [tr / 2 + s, tr / 2 - s];
    const star = Math.abs(b) < EPS && Math.abs(c) < EPS && Math.abs(a - d) < EPS;
    const vec = (l) => {
      const v = Math.abs(b) > EPS ? [b, l - a] : Math.abs(c) > EPS ? [l - d, c] : (Math.abs(a - l) < EPS ? [1, 0] : [0, 1]);
      const m = Math.hypot(v[0], v[1]); return [v[0] / m, v[1] / m];
    };
    const vecs = star ? [] : disc === 0 ? [vec(lam[0])] : [vec(lam[0]), vec(lam[1])];
    return Object.assign(out, { complex: false, lam, vecs, star });
  }
  function classify(tr, det, star) {
    if (det < 0) return 'saddle';
    if (det === 0) return tr === 0 ? 'zero' : 'line';
    const disc = snap9(tr * tr - 4 * det);
    if (disc < 0) return tr < 0 ? 'spiral-s' : tr > 0 ? 'spiral-u' : 'centre';
    if (disc === 0) return star ? (tr < 0 ? 'star-s' : 'star-u') : (tr < 0 ? 'degen-s' : 'degen-u');
    return tr < 0 ? 'node-s' : 'node-u';
  }

  /* ---- 3. the Laplace transform ---- */
  const PULSE = 1;   // width of the rectangular pulse
  function laplaceSolve(p, q, kind, K, c, y0, v0) {
    const R = rootsPQ(p, q), B = basis(R), g = B.psi, h = (t) => (1 - B.phi(t)) / q;
    const yzi = (t) => y0 * B.phi(t) + v0 * B.psi(t);
    let yzs, f;
    if (kind === 0) { yzs = (t) => (t > c ? K * h(t - c) : 0); f = (t) => (t >= c ? K : 0); }
    else if (kind === 1) { yzs = (t) => (t > c ? K * g(t - c) : 0); f = null; }
    else { yzs = (t) => (t > c ? K * h(t - c) : 0) - (t > c + PULSE ? K * h(t - c - PULSE) : 0); f = (t) => (t >= c && t < c + PULSE ? K : 0); }
    // F(s) and Y(s) for real s to the right of every pole
    const Fs = (s) => (kind === 0 ? K * Math.exp(-c * s) / s : kind === 1 ? K * Math.exp(-c * s) : K * Math.exp(-c * s) * (1 - Math.exp(-PULSE * s)) / s);
    const Ys = (s) => (y0 * s + p * y0 + v0 + Fs(s)) / (s * s + p * s + q);
    // the convolution integral (g * f)(t), by Simpson's rule on the interval where f is not zero
    const conv = (t, n = 400) => {
      if (kind === 1) return t > c ? K * g(t - c) : 0;
      const lo = c, hi = Math.min(t, kind === 0 ? Infinity : c + PULSE);
      if (!(hi > lo)) return 0;
      const hh = (hi - lo) / n; let s = 0;
      for (let i = 0; i <= n; i++) { const tau = lo + i * hh, wgt = i === 0 || i === n ? 1 : i % 2 ? 4 : 2; s += wgt * g(t - tau) * K; }
      return s * hh / 3;
    };
    return { R, B, g, h, yzi, yzs, f, Fs, Ys, conv, y: (t) => yzi(t) + yzs(t), final: kind === 0 ? K / q : 0 };
  }
  // the Laplace transform of a function on [0, inf), numerically, for the checks
  function laplaceNum(fn, s, T1 = 60, n = 24000, breaks = []) {
    const pts = [0, ...breaks.filter((b) => b > 0 && b < T1).sort((x, y) => x - y), T1]; let tot = 0;
    for (let k = 0; k + 1 < pts.length; k++) {
      const lo = pts[k], hi = pts[k + 1], m = Math.max(2, 2 * Math.round(n * (hi - lo) / T1 / 2)), hh = (hi - lo) / m;
      let acc = 0;
      for (let i = 0; i <= m; i++) { const t = lo + i * hh, tt = i === 0 ? t + 1e-12 : i === m ? t - 1e-12 : t, wgt = i === 0 || i === m ? 1 : i % 2 ? 4 : 2; acc += wgt * Math.exp(-s * tt) * fn(tt); }
      tot += acc * hh / 3;
    }
    return tot;
  }

  const M = { rootsPQ, rootsSR, basis, particular, solve, rk4, caseKey, mv, mm, expm2, expmSeries, eig2, classify, PULSE, laplaceSolve, laplaceNum };
  (window.LabModels = window.LabModels || {})['ordinary-differential-equations'] = M;

  /* ======================= drawing helpers ======================= */
  const nf = (x, d = 2) => { if (!Number.isFinite(x)) return x > 0 ? '\\infty' : '-\\infty'; const s = Number(x.toFixed(d)); return String(s === 0 ? 0 : s); };
  // a TeX linear combination of [coefficient, monomial] pairs
  function lc(list, d = 2) {
    let out = '';
    for (const [c, m] of list) {
      if (Math.abs(c) < 0.5 * 10 ** -d) continue;
      const mag = Math.abs(c), body = m === '' ? nf(mag, d) : Math.abs(mag - 1) < 1e-12 ? m : nf(mag, d) + m;
      out += out ? (c < 0 ? '-' : '+') + body : (c < 0 ? '-' : '') + body;
    }
    return out || '0';
  }
  const wt = (w) => (nf(w) === '1' ? 't' : `${nf(w)}t`);
  const im = (b) => (nf(b) === '1' ? 'i' : `${nf(b)}i`);
  const ex = (r, d = 2) => { if (Math.abs(r) < 1e-12) return ''; const k = nf(r, d); return k === '1' ? 'e^{t}' : k === '-1' ? 'e^{-t}' : `e^{${k}t}`; };
  // clip a polyline to a box with Liang-Barsky on each segment, leaving nulls where it leaves
  function clipPoly(pts, x0, x1, y0, y1) {
    const out = []; let last = null;
    for (let i = 0; i + 1 < pts.length; i++) {
      const P = pts[i], Q = pts[i + 1];
      if (!P || !Q || !isFinite(P[1]) || !isFinite(Q[1]) || !isFinite(P[0]) || !isFinite(Q[0])) { if (last) out.push(null); last = null; continue; }
      let t0 = 0, t1 = 1, inside = true; const dx = Q[0] - P[0], dy = Q[1] - P[1];
      for (const [pp, qq] of [[-dx, P[0] - x0], [dx, x1 - P[0]], [-dy, P[1] - y0], [dy, y1 - P[1]]]) {
        if (pp === 0) { if (qq < 0) { inside = false; break; } continue; }
        const r = qq / pp;
        if (pp < 0) { if (r > t1) { inside = false; break; } if (r > t0) t0 = r; } else { if (r < t0) { inside = false; break; } if (r < t1) t1 = r; }
      }
      if (!inside) { if (last) out.push(null); last = null; continue; }
      const A = [P[0] + t0 * dx, P[1] + t0 * dy], B = [P[0] + t1 * dx, P[1] + t1 * dy];
      if (!last || last[0] !== A[0] || last[1] !== A[1]) { if (last) out.push(null); out.push(A); }
      out.push(B); last = B;
      if (t1 < 1) { out.push(null); last = null; }
    }
    return out;
  }
  const NICE = [1.5, 2, 3, 4, 6, 8, 12, 16, 24, 32, 48];
  const niceMax = (m) => NICE.find((x) => x >= m) || NICE[NICE.length - 1];
  const cross = (f, x, y, s, o) => { f.seg([x - s, y - s], [x + s, y + s], o); f.seg([x - s, y + s], [x + s, y - s], o); };

  /* ======================= 1. characteristic roots ======================= */
  const CASE = {
    under: ['underdamped: a decaying oscillation', '不足減衰：減衰する振動'],
    'grow-osc': ['a growing oscillation', '増大する振動'],
    undamped: ['undamped: a pure oscillation', '減衰なし：純粋な振動'],
    critical: ['critically damped', '臨界減衰'],
    grow: ['growing: a root with positive real part', '増大：実部が正の根があります'],
    'double-zero': ['a double root at 0', '0 が重根'],
    'zero-root': ['a root at 0: tends to a constant', '0 が根：定数に近づく'],
    over: ['overdamped', '過減衰'],
  };
  function homTeX(S) {
    const R = S.R, c1 = S.c1, c2 = S.c2;
    if (R.kind === 'complex') { const inner = lc([[c1, tx`\cos ${wt(R.b)}`], [c2, tx`\sin ${wt(R.b)}`]]), e = ex(R.a); return e && inner !== '0' ? tx`${e}\left(${inner}\right)` : inner; }
    if (R.kind === 'real') return lc([[c1, ex(R.r1)], [c2, ex(R.r2)]]);
    const inner = lc([[c1, ''], [c2, 't']]), e = ex(R.r); return e && inner !== '0' ? tx`\left(${inner}\right)${e}` : inner;
  }
  function eqTeX(p, q, F, w) {
    const rhs = F === 0 ? '0' : w > 0 ? tx`${F === 1 ? '' : nf(F)}\cos ${wt(w)}` : nf(F);
    return lc([[1, "y''"], [p, "y'"], [q, 'y']]) + '=' + rhs;
  }
  function partTeX(P, w) {
    if (P.kind === 'sinusoid') return lc([[P.A, tx`\cos ${wt(w)}`], [P.B, tx`\sin ${wt(w)}`]], 3);
    if (P.kind === 'resonant') return tx`${nf(P.k, 3)}\,t\sin ${wt(w)}`;
    if (P.kind === 'constant') return nf(P.A, 3);
    if (P.kind === 'ramp') return tx`${nf(P.A, 3)}\,t`;
    if (P.kind === 'parabola') return tx`${nf(P.A, 3)}\,t^2`;
    return '0';
  }
  function rootsTeX(R) {
    if (R.kind === 'complex') return tx`r=${nf(R.a)}\pm ${im(R.b)}`;
    if (R.kind === 'real') return tx`r_1=${nf(R.r1)},\ r_2=${nf(R.r2)}`;
    return tx`r=${nf(R.r)}\ \text{(double)}`;
  }
  D['odes-characteristic-roots'] = {
    render(ctx, v) {
      const R = rootsSR(v.sr, v.si), F = v.F, w = v.w, y0 = v.y0, v0 = v.v0, S = solve(R, F, w, y0, v0), key = caseKey(R);
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), col1 = L.h('div', 'lab-col', row), col2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', col1), T(tx`Roots of the characteristic polynomial \(r^2+pr+q\) in the complex plane. Drag a root: complex roots come in conjugate pairs, and pulling the pair down onto the real axis splits it into two real roots, which then slide along the axis.`, tx`特性多項式 \(r^2+pr+q\) の根を複素平面に描いています。根をドラッグしてください。複素数の根は共役な対で現れ、対を実軸まで引き下げると二つの実根に分かれ、そのあとは軸に沿って動かせます。`));
      const g1 = L.h('div', '', col1);
      L.setText(L.h('p', 'lab-cap', col2), T(tx`The solution \(y(t)\) of \(${eqTeX(R.p, R.q, F, w)}\). Drag the gold point on the vertical axis to set \(y(0)\) and the gold point on the tangent to set \(y'(0)\).` + (F ? tx` Dashed: the transient \(y_h\) and the steady state \(y_p\); their sum is the solution.` : ''), tx`\(${eqTeX(R.p, R.q, F, w)}\) の解 \(y(t)\) です。縦軸上の金色の点で \(y(0)\) を、接線上の金色の点で \(y'(0)\) を設定できます。` + (F ? tx`破線は過渡解 \(y_h\) と定常解 \(y_p\) で、その和が解です。` : '')));
      const g2 = L.h('div', '', col2), leg = L.h('div', '', ctx.host);

      // ---- the root plane
      const X0 = -4.3, X1 = 3.3, YM = 3.4;
      const f = L.fig(g1, { x: [X0, X1], y: [-YM, YM], equal: true, maxH: 440, xlabel: tx`\(\operatorname{Re} r\)`, ylabel: tx`\(\operatorname{Im} r\)` });
      f.rect(0, -YM, X1, 2 * YM, { c: 'c2', fill: 'c2', fo: 0.08, nostroke: true, layer: 'under' });
      f.text(-2.2, YM - 0.35, T('decay', '減衰'), { small: true, c: 'muted', layer: 'main' });
      f.text(1.65, YM - 0.35, T('growth', '増大'), { small: true, c: 'muted', layer: 'main' });
      if (F > 0) {
        if (w > 0) { for (const s of [1, -1]) f.dot(0, s * w, { c: 'c3', r: 5.5, hollow: true }); f.text(0, w, tx`\(i\omega\)`, { anchor: 'end', dx: -10, dy: -6, small: true, c: 'c3', layer: 'main' }); }
        else { f.dot(0, 0, { c: 'c3', r: 5.5, hollow: true }); f.text(0, 0, tx`\(\omega=0\)`, { anchor: 'end', dx: -10, dy: 22, small: true, c: 'c3', layer: 'main' }); }
      }
      const freeDrag = (x, y) => { const si = Math.abs(y) < 0.06 ? 0 : y; ctx.set('sr', x, true); ctx.set('si', si); };
      if (R.kind === 'complex') {
        f.dot(R.a, -R.b, { c: 'c1', r: 6.5 });
        f.text(R.a, R.b, tx`\(r\)`, { anchor: 'start', dx: 12, dy: -8, small: true, layer: 'main' });
        f.text(R.a, -R.b, tx`\(\bar r\)`, { anchor: 'start', dx: 12, dy: 6, small: true, layer: 'main' });
        f.seg([R.a, -R.b], [R.a, R.b], { c: 'c1', w: 1, dash: '3 4', op: 0.6 });
        f.handle(R.a, R.b, { c: 'c1', label: T('root of the characteristic polynomial', '特性多項式の根'), bounds: [-2, 1, -2, 3], onDrag: freeDrag });
      } else if (R.kind === 'double') {
        f.text(R.r, 0, T('double root', '重根'), { dy: -18, small: true, layer: 'main' });
        f.handle(R.r, 0, { c: 'c1', label: T('double root', '重根'), bounds: [-2, 1, -2, 3], onDrag: freeDrag });
      } else {
        const setReal = (x, other) => {
          const k = Math.round((x - other) / 0.1), sr = other + 0.05 * k, si = -Math.abs(0.05 * k);
          ctx.set('sr', sr, true); ctx.set('si', Math.abs(si) < 0.06 ? 0 : si);
        };
        const r1 = R.r1, r2 = R.r2;
        f.text(r1, 0, tx`\(r_1\)`, { dy: -18, small: true, layer: 'main' }); f.text(r2, 0, tx`\(r_2\)`, { dy: -18, small: true, layer: 'main' });
        f.handle(r1, 0, { c: 'c1', axis: 'x', label: T('first real root', '一つ目の実根'), bounds: [-4.2, 3.2, -1, 1], onDrag: (x) => setReal(x, r2) });
        f.handle(r2, 0, { c: 'c1', axis: 'x', label: T('second real root', '二つ目の実根'), bounds: [-4.2, 3.2, -1, 1], onDrag: (x) => setReal(x, r1) });
      }

      // ---- the solution
      const T1 = 12, t1 = 0.8, N = 700;
      const pts = L.sample(0, T1, N, (t) => [t, S.y(t)]);
      let m = Math.max(Math.abs(y0) + 0.3, Math.abs(y0 + v0 * t1) + 0.3, 1.2);
      for (const p of pts) if (Number.isFinite(p[1])) m = Math.max(m, Math.min(Math.abs(p[1]) * 1.08, 16));
      const YT = niceMax(m);
      const fs = L.fig(g2, { x: [0, T1], y: [-YT, YT], aspect: 0.86, maxH: 440, xlabel: tx`\(t\)`, ylabel: tx`\(y\)` });
      const cp = (q) => clipPoly(q, 0, T1, -YT, YT);
      if (F > 0) {
        fs.line(cp(L.sample(0, T1, N, (t) => [t, S.yh(t)])), { c: 'c2', w: 1.6, dash: '6 4' });
        fs.line(cp(L.sample(0, T1, N, (t) => [t, S.yp(t)])), { c: 'c3', w: 1.8, dash: '6 4' });
      } else if (R.kind === 'complex') {
        const amp = Math.hypot(S.c1, S.c2);
        for (const s of [1, -1]) fs.line(cp(L.sample(0, T1, 200, (t) => [t, s * amp * Math.exp(R.a * t)])), { c: 'muted', w: 1.2, dash: '4 4' });
      }
      fs.line(cp(pts), { c: 'c1', w: 2.7 });
      const ys = clamp(y0 + v0 * t1, -YT, YT);
      fs.seg([0, y0], [1.5 * t1, y0 + 1.5 * v0 * t1], { c: 'hl', w: 1.6, dash: '5 4' });
      fs.handle(0, y0, { c: 'hl', axis: 'y', label: tx`\(y(0)\)`, bounds: [0, 0, -2, 2], snap: 0.05, onDrag: (x, y) => ctx.set('y0', y) });
      fs.handle(t1, ys, { c: 'hl', axis: 'y', r: 6, label: tx`\(y'(0)\)`, bounds: [t1, t1, -YT, YT], onDrag: (x, y) => ctx.set('v0', (y - y0) / t1) });

      const items = [{ c: 'c1', kind: 'dot', label: T('roots, drag them', '根（ドラッグできます）') }, { c: 'c1', label: tx`\(y(t)\)` }];
      if (F > 0) items.push({ c: 'c3', kind: 'dot', label: T(tx`forcing exponent \(\pm i\omega\)`, tx`外力の指数 \(\pm i\omega\)`) }, { c: 'c2', dash: true, label: T(tx`transient \(y_h\)`, tx`過渡解 \(y_h\)`) }, { c: 'c3', dash: true, label: T(tx`steady state \(y_p\)`, tx`定常解 \(y_p\)`) });
      else if (R.kind === 'complex') items.push({ c: 'muted', dash: true, label: T(tx`envelope \(\pm Ce^{\alpha t}\)`, tx`包絡線 \(\pm Ce^{\alpha t}\)`) });
      items.push({ c: 'hl', kind: 'dot', label: T('initial conditions', '初期条件') });
      L.legend(leg, items);

      const out = [
        { k: T('roots', '根'), v: tx`\(${rootsTeX(R)}\)` },
        { k: T('behaviour', '振る舞い'), v: T(...CASE[key]), tone: 'key' },
        { k: F ? T(tx`transient \(y_h\)`, tx`過渡解 \(y_h\)`) : T(tx`solution \(y\)`, tx`解 \(y\)`), v: tx`\(${homTeX(S)}\)` },
      ];
      if (F) out.push({ k: T(tx`steady state \(y_p\)`, tx`定常解 \(y_p\)`), v: tx`\(${partTeX(S.P, w)}\)`, tone: S.P.kind === 'resonant' ? 'warn' : undefined });
      if (S.P.kind === 'sinusoid') out.push({ k: T(tx`amplitude \(F/|P(i\omega)|\)`, tx`振幅 \(F/|P(i\omega)|\)`), v: tx`\(${nf(S.P.amp, 3)}\)` });
      let note;
      if (S.P.kind === 'resonant') note = T(tx`Resonance: \(i\omega\) is itself a root, so \(A\cos\omega t+B\sin\omega t\) solves the homogeneous equation and cannot produce the forcing. The trial solution gains a factor \(t\), and the amplitude grows without bound.`, tx`共振です。\(i\omega\) 自身が根なので、\(A\cos\omega t+B\sin\omega t\) は同次方程式の解になり、外力を生み出せません。試す解に \(t\) を掛ける必要があり、振幅は限りなく大きくなります。`);
      else if (F && (S.P.kind === 'ramp' || S.P.kind === 'parabola')) note = T(tx`The constant forcing has exponent \(0\), and \(0\) is a root, so the trial constant must be multiplied by \(t\)${S.P.kind === 'parabola' ? tx` twice, since \(0\) is a double root` : ''}.`, tx`定数の外力の指数は \(0\) で、\(0\) が根なので、試す定数に \(t\) を掛けなければなりません${S.P.kind === 'parabola' ? tx`。\(0\) は重根なので 2 回掛けます` : ''}。`);
      else if (F && (key === 'under' || key === 'over' || key === 'critical')) note = T(tx`Every root has negative real part, so the transient dies away and only the steady state, a response at the forcing frequency, remains. The initial conditions only change the transient.`, tx`どの根も実部が負なので、過渡解は消え、外力と同じ振動数の応答である定常解だけが残ります。初期条件が変えるのは過渡解だけです。`);
      else if (key === 'under') note = T(tx`Complex roots \(\alpha\pm i\beta\) with \(\alpha<0\): the real solutions are \(e^{\alpha t}\cos\beta t\) and \(e^{\alpha t}\sin\beta t\), an oscillation of angular frequency \(\beta\) inside the envelope \(e^{\alpha t}\).`, tx`\(\alpha<0\) の複素数の根 \(\alpha\pm i\beta\) です。実数解は \(e^{\alpha t}\cos\beta t\) と \(e^{\alpha t}\sin\beta t\) で、包絡線 \(e^{\alpha t}\) の内側で角振動数 \(\beta\) の振動をします。`);
      else if (key === 'critical') note = T(tx`A double root \(r\): \(e^{rt}\) gives only one solution, and the second is \(te^{rt}\). For a fixed \(q\) this choice of \(p\) gives the fastest decay, at the rate \(r=-\sqrt q\).`, tx`重根 \(r\) です。\(e^{rt}\) からは解が一つしか得られず、もう一つは \(te^{rt}\) です。\(q\) を固定したとき、この \(p\) で減衰が最も速くなり、その速さは \(r=-\sqrt q\) です。`);
      else if (key === 'over') note = T(tx`Two negative real roots: a sum of two decaying exponentials, which can cross zero at most once. The slower root \(r_1\) sets how long the return takes.`, tx`二つの負の実根です。減衰する二つの指数関数の和で、0 を横切るのは高々 1 回です。戻るまでの時間を決めるのは遅いほうの根 \(r_1\) です。`);
      else if (key === 'undamped') note = T(tx`Purely imaginary roots \(\pm i\beta\): no damping, so the oscillation keeps the same amplitude forever.`, tx`純虚数の根 \(\pm i\beta\) です。減衰がないので、振動は同じ振幅のまま続きます。`);
      else if (key === 'zero-root' || key === 'double-zero') note = T(tx`A root at \(0\) contributes the constant solution \(e^{0t}=1\)${key === 'double-zero' ? tx`, and as a double root also \(t\)` : ''}.`, tx`根 \(0\) からは定数解 \(e^{0t}=1\) が得られます${key === 'double-zero' ? tx`。重根なので \(t\) も解です` : ''}。`);
      else note = T(tx`A root with positive real part makes the solution grow exponentially unless the initial conditions give that mode exactly zero weight.`, tx`実部が正の根があると、初期条件がその成分の係数をちょうど 0 にしない限り、解は指数関数的に増大します。`);
      ctx.readout(out, note);
    },
  };

  /* ======================= 2. x' = Ax and the matrix exponential ======================= */
  const TYPE2 = {
    saddle: ['saddle', '鞍点'], 'node-s': ['stable node', '安定結節点'], 'node-u': ['unstable node', '不安定結節点'],
    'spiral-s': ['stable spiral', '安定渦状点'], 'spiral-u': ['unstable spiral', '不安定渦状点'], centre: ['centre', '中心'],
    'degen-s': ['stable degenerate node', '安定な退化結節点'], 'degen-u': ['unstable degenerate node', '不安定な退化結節点'],
    'star-s': ['stable star', '安定な星状結節点'], 'star-u': ['unstable star', '不安定な星状結節点'],
    line: ['a line of equilibria', '平衡点の直線'], zero: [tx`degenerate: \(\operatorname{tr}A=\det A=0\)`, tx`退化：\(\operatorname{tr}A=\det A=0\)`],
  };
  const matTeX = (Mx, d = 2) => tx`\begin{pmatrix}${nf(Mx[0][0], d)}&${nf(Mx[0][1], d)}\\${nf(Mx[1][0], d)}&${nf(Mx[1][1], d)}\end{pmatrix}`;
  D['odes-matrix-exponential'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const A = [[v.a, v.b], [v.c, v.d]], E = eig2(A), x0 = [v.x0, v.y0], tEnd = v.t, type = classify(E.tr, E.det, E.star);
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), col1 = L.h('div', 'lab-col', row), col2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', col1), T(tx`The phase plane of \(x'=Ax\). Grey curves are solutions; dashed lines are eigenvector directions, along which solutions move straight in or out. Drag the orange point to choose \(x(0)\). The gold point is \(x(t)=e^{tA}x(0)\), and the teal curve is the image of the unit circle under \(e^{tA}\).`, tx`\(x'=Ax\) の相平面です。灰色の曲線は解で、破線は固有ベクトルの方向です。その上では解はまっすぐ出入りします。オレンジの点をドラッグして \(x(0)\) を選んでください。金色の点は \(x(t)=e^{tA}x(0)\)、青緑の曲線は単位円の \(e^{tA}\) による像です。`));
      const g1 = L.h('div', '', col1), ah = L.h('div', '', col1);
      L.setText(L.h('p', 'lab-cap', col2), T(tx`The trace-determinant plane. The point \((\tau,\Delta)\) decides the type of the origin; the parabola \(\Delta=\tau^2/4\) separates real eigenvalues from complex ones. Dragging the gold point replaces \(A\) by the companion matrix \(\begin{pmatrix}0&1\\-\Delta&\tau\end{pmatrix}\), the system of \(y''-\tau y'+\Delta y=0\).`, tx`トレース・行列式平面です。点 \((\tau,\Delta)\) が原点の型を決め、放物線 \(\Delta=\tau^2/4\) が実固有値と複素固有値を分けます。金色の点をドラッグすると、\(A\) はコンパニオン行列 \(\begin{pmatrix}0&1\\-\Delta&\tau\end{pmatrix}\)、つまり \(y''-\tau y'+\Delta y=0\) を表す系に置き換わります。`));
      const g2 = L.h('div', '', col2), leg = L.h('div', '', ctx.host);

      const B = 3.2, cp = (q) => clipPoly(q, -B, B, -B, B);
      const f = L.fig(g1, { x: [-B, B], y: [-B, B], equal: true, maxH: 460, xlabel: tx`\(x_1\)`, ylabel: tx`\(x_2\)` });
      const seeds = [];
      for (const sx of [-2.4, -0.8, 0.8, 2.4]) for (const sy of [-2.4, -0.8, 0.8, 2.4]) seeds.push([sx, sy]);
      f.stream((x, y) => mv(A, [x, y]), seeds, { c: 'muted', op: 0.42, w: 1.1, steps: 420 });
      E.vecs.forEach((u, i) => {
        const s = B * 1.5 / Math.max(Math.abs(u[0]), Math.abs(u[1]));
        f.seg([-s * u[0], -s * u[1]], [s * u[0], s * u[1]], { c: 'c2', w: 1.8, dash: '7 5' });
        const k = 0.72 * B / Math.max(Math.abs(u[0]), Math.abs(u[1])), sg = u[0] < -1e-9 || (Math.abs(u[0]) < 1e-9 && u[1] < 0) ? -1 : 1;
        const px = sg * k * u[0], py = sg * k * u[1];
        const lab = E.vecs.length === 1 ? tx`\(\lambda=${nf(E.lam[0])}\)` : tx`\(\lambda_${i + 1}=${nf(E.lam[i])}\)`;
        let ox = u[1], oy = u[0]; if (ox < 0 || (Math.abs(ox) < 1e-9 && oy < 0)) { ox = -ox; oy = -oy; }
        f.text(px, py, lab, { small: true, c: 'c2', anchor: Math.abs(ox) < 0.2 ? 'middle' : 'start', dx: 12 * ox, dy: 12 * oy + 4, layer: 'main' });
      });
      f.circle(0, 0, 1, { c: 'muted', w: 1.2, dash: '3 4' });
      f.line(cp(L.sample(-6, 6, 900, (s) => mv(expm2(A, s), x0))), { c: 'c1', w: 1.4, op: 0.35 });
      const circ = L.sample(0, TAU, 160, (th) => [Math.cos(th), Math.sin(th)]);
      const drawAt = (s) => {
        f.clear('over');
        const Es = expm2(A, s);
        f.line(cp(circ.map((p) => mv(Es, p))), { c: 'c3', w: 2, layer: 'over' });
        const seg = L.sample(0, s, Math.max(2, Math.round(200 * Math.min(1, s / 3)) + 2), (u) => mv(expm2(A, u), x0));
        if (s > 0) f.line(cp(seg), { c: 'c1', w: 2.7, layer: 'over' });
        const xt = mv(Es, x0);
        if (Math.abs(xt[0]) <= B && Math.abs(xt[1]) <= B) f.dot(xt[0], xt[1], { c: 'hl', r: 6.5 });
        return xt;
      };
      f.handle(x0[0], x0[1], { c: 'c2', label: tx`\(x(0)\)`, bounds: [-3, 3, -3, 3], snap: 0.1, onDrag: (x, y) => { ctx.set('x0', x, true); ctx.set('y0', y); } });
      const xt = drawAt(tEnd);
      st.anim = L.animator(ah, (dt, tt, lab) => {
        const fr = Math.min(1, tt / 5), s = tEnd * fr;
        drawAt(s);
        lab.textContent = `t = ${fmt(s, 2)}`;
        return fr < 1;
      }, { autoplay: false, once: true, initialT: 99, playLabel: T('Run the flow', '流れを動かす') });

      // the trace-determinant plane
      const fd = L.fig(g2, { x: [-4, 4], y: [-3.5, 5], aspect: 0.95, maxH: 460, xlabel: tx`\(\tau=\operatorname{tr}A\)`, ylabel: tx`\(\Delta=\det A\)` });
      fd.rect(-4, -3.5, 8, 3.5, { c: 'c4', fill: 'c4', fo: 0.07, nostroke: true, layer: 'under' });
      fd.area(L.sample(-4, 4, 200, (x) => [x, Math.min(5, x * x / 4)]), { base: 5, c: 'c3', fill: 'c3', fo: 0.08 });
      fd.line(L.sample(-4, 4, 200, (x) => [x, x * x / 4]), { c: 'c3', w: 2.2 });
      fd.seg([0, 0], [0, 5], { c: 'c3', w: 2.2, dash: '6 4' });
      fd.seg([-4, 0], [4, 0], { c: 'c4', w: 2 });
      const lbl = (x, y, en, ja) => fd.text(x, y, T(en, ja), { small: true, c: 'muted', layer: 'main' });
      lbl(0, -2.2, 'saddles', '鞍点'); lbl(-2.1, 3.6, 'stable spirals', '安定渦状点'); lbl(2.1, 3.6, 'unstable spirals', '不安定渦状点');
      lbl(-2.75, 0.45, 'stable nodes', '安定結節点'); lbl(2.75, 0.45, 'unstable nodes', '不安定結節点');
      fd.text(0, 4.55, T('centres', '中心'), { small: true, c: 'muted', anchor: 'start', dx: 7, layer: 'main' });
      if (!fd.small) fd.text(3.9, 4.55, tx`\(\Delta=\tau^2/4\)`, { small: true, c: 'c3', anchor: 'end', layer: 'main' });
      const inside = Math.abs(E.tr) <= 4 && E.det >= -3.5 && E.det <= 5;
      const pt = [clamp(E.tr, -3.9, 3.9), clamp(E.det, -3.4, 4.9)];
      if (inside) fd.handle(E.tr, E.det, { c: 'hl', label: tx`\((\tau,\Delta)\)`, bounds: [-3, 3, -3, 3], snap: 0.1, onDrag: (x, y) => { ctx.set('a', 0, true); ctx.set('b', 1, true); ctx.set('c', -y, true); ctx.set('d', x); } });
      else fd.dot(pt[0], pt[1], { c: 'hl', r: 6.5, hollow: true });

      L.legend(leg, [{ c: 'c1', label: tx`\(x(t)=e^{tA}x(0)\)` }, { c: 'c2', dash: true, label: T('eigenvector lines', '固有ベクトルの直線') }, { c: 'c3', label: T(tx`image of the unit circle under \(e^{tA}\)`, tx`単位円の \(e^{tA}\) による像`) }, { c: 'hl', kind: 'dot', label: T(tx`\(x(t)\) and \((\tau,\Delta)\)`, tx`\(x(t)\) と \((\tau,\Delta)\)`) }]);

      const Et = expm2(A, tEnd), detE = Et[0][0] * Et[1][1] - Et[0][1] * Et[1][0];
      const lamTeX = E.complex ? tx`\lambda=${nf(E.re)}\pm ${im(E.im)}` : E.disc === 0 ? tx`\lambda=${nf(E.lam[0])}\ \text{(double)}` : tx`\lambda_1=${nf(E.lam[0])},\ \lambda_2=${nf(E.lam[1])}`;
      const out = [
        { k: tx`\(A\)`, v: tx`\(${matTeX(A, 1)}\)` },
        { k: tx`\(\tau,\ \Delta,\ \tau^2-4\Delta\)`, v: tx`\(${nf(E.tr)},\ ${nf(E.det)},\ ${nf(E.disc)}\)` },
        { k: T('eigenvalues', '固有値'), v: tx`\(${lamTeX}\)` },
        { k: T('the origin is', '原点の型'), v: T(...TYPE2[type]), tone: 'key' },
        { k: tx`\(e^{tA}\), \(t=${nf(tEnd)}\)`, v: tx`\(${matTeX(Et, 3)}\)` },
        { k: tx`\(\det e^{tA}=e^{\tau t}\)`, v: tx`\(${nf(detE, 4)}=${nf(Math.exp(E.tr * tEnd), 4)}\)`, tone: 'good' },
      ];
      if (Math.hypot(xt[0], xt[1]) > B * Math.SQRT2) out.push({ k: tx`\(x(t)\)`, v: T(tx`\((${nf(xt[0])},\,${nf(xt[1])})\), outside the frame`, tx`\((${nf(xt[0])},\,${nf(xt[1])})\)、図の外`), tone: 'warn' });
      let note;
      if (type === 'saddle') note = T(tx`Eigenvalues of opposite signs. \(x(t)=c_1e^{\lambda_1t}v_1+c_2e^{\lambda_2t}v_2\): the \(\lambda_2\) part dies and the \(\lambda_1\) part grows, so solutions come in along one dashed line and leave along the other. Only starts exactly on the incoming line reach the origin.`, tx`符号の異なる固有値です。\(x(t)=c_1e^{\lambda_1t}v_1+c_2e^{\lambda_2t}v_2\) の \(\lambda_2\) の部分は消え、\(\lambda_1\) の部分は増えるので、解は一方の破線に沿って入ってきて、もう一方に沿って出ていきます。原点に達するのは、入ってくる直線のちょうど上から出発した解だけです。`);
      else if (type === 'node-s' || type === 'node-u') note = T(tx`Two real eigenvalues of the same sign: \(x(t)=c_1e^{\lambda_1t}v_1+c_2e^{\lambda_2t}v_2\). Near the origin the term whose eigenvalue is nearer zero dominates, so solutions meet the origin tangent to that eigenvector.`, tx`同じ符号の二つの実固有値です。\(x(t)=c_1e^{\lambda_1t}v_1+c_2e^{\lambda_2t}v_2\) で、原点の近くでは 0 に近い固有値の項が支配的になるので、解はその固有ベクトルに接して原点に出入りします。`);
      else if (type === 'spiral-s' || type === 'spiral-u' || type === 'centre') note = T(tx`Complex eigenvalues \(\alpha\pm i\beta\): \(e^{tA}=e^{\alpha t}\bigl(\cos\beta t\,I+\tfrac{\sin\beta t}{\beta}(A-\alpha I)\bigr)\). The bracket is periodic with period \(2\pi/\beta=${nf(TAU / E.im)}\), and \(e^{\alpha t}\) ${type === 'centre' ? 'is 1, so every solution is a closed ellipse' : type === 'spiral-s' ? 'shrinks it, so solutions spiral in' : 'enlarges it, so solutions spiral out'}.`, tx`複素固有値 \(\alpha\pm i\beta\) です。\(e^{tA}=e^{\alpha t}\bigl(\cos\beta t\,I+\tfrac{\sin\beta t}{\beta}(A-\alpha I)\bigr)\) の括弧の中は周期 \(2\pi/\beta=${nf(TAU / E.im)}\) の周期関数で、\(e^{\alpha t}\) は${type === 'centre' ? '常に 1 なので、どの解も閉じた楕円になります' : type === 'spiral-s' ? 'それを縮めるので、解は渦を巻いて入っていきます' : 'それを広げるので、解は渦を巻いて出ていきます'}。`);
      else if (type === 'degen-s' || type === 'degen-u') note = T(tx`A repeated eigenvalue with only one eigenvector: \(e^{tA}=e^{\lambda t}\bigl(I+t(A-\lambda I)\bigr)\). The factor \(t\) is the same one that a double root of \(r^2+pr+q\) produces.`, tx`固有ベクトルが一つしかない重複固有値です。\(e^{tA}=e^{\lambda t}\bigl(I+t(A-\lambda I)\bigr)\) で、この \(t\) の因子は \(r^2+pr+q\) の重根が生むものと同じです。`);
      else if (type === 'star-s' || type === 'star-u') note = T(tx`\(A=\lambda I\): every vector is an eigenvector, \(e^{tA}=e^{\lambda t}I\), and every solution is a straight ray.`, tx`\(A=\lambda I\) です。すべてのベクトルが固有ベクトルで、\(e^{tA}=e^{\lambda t}I\)、どの解もまっすぐな半直線です。`);
      else if (type === 'line') note = T(tx`\(\det A=0\), so \(0\) is an eigenvalue and every point of its eigenvector line is an equilibrium. Other solutions move parallel to the second eigenvector.`, tx`\(\det A=0\) なので \(0\) が固有値で、その固有ベクトルの直線上の点はすべて平衡点です。ほかの解はもう一つの固有ベクトルに平行に動きます。`);
      else note = T(tx`Both eigenvalues are \(0\). Then \(A^2=0\) by Cayley-Hamilton, so \(e^{tA}=I+tA\): solutions move along straight lines at constant velocity.`, tx`二つの固有値がともに \(0\) です。ケーリー・ハミルトンの定理から \(A^2=0\) なので \(e^{tA}=I+tA\) となり、解は直線に沿って一定の速度で動きます。`);
      ctx.readout(out, note);
    },
  };

  /* ======================= 3. the Laplace transform ======================= */
  const den = (p, q) => lc([[1, 's^2'], [p, 's'], [q, '']]);
  const shiftTeX = (c) => (c === 0 ? '' : tx`e^{-${nf(c)}s}`);
  const tShift = (c) => (c === 0 ? 't' : tx`t-${nf(c)}`);
  function phiTeX(R) {
    if (R.kind === 'complex') { const r = -R.a / R.b; return tx`${ex(R.a)}\left(${lc([[1, tx`\cos ${wt(R.b)}`], [r, tx`\sin ${wt(R.b)}`]], 3)}\right)`; }
    if (R.kind === 'real') { const d = R.r1 - R.r2; return lc([[R.r1 / d, ex(R.r2)], [-R.r2 / d, ex(R.r1)]], 3); }
    return tx`(${lc([[1, ''], [-R.r, 't']])})${ex(R.r)}`;
  }
  function psiTeX(R) {
    if (R.kind === 'complex') return tx`${nf(1 / R.b, 3)}\,${ex(R.a)}\sin ${wt(R.b)}`;
    if (R.kind === 'real') { const d = R.r1 - R.r2; return lc([[1 / d, ex(R.r1)], [-1 / d, ex(R.r2)]], 3); }
    return tx`t\,${ex(R.r)}`;
  }
  const FORCE = [['step', 'ステップ'], ['impulse', 'インパルス'], ['pulse', 'パルス']];
  D['odes-laplace'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const kind = clamp(Math.round(v.kind), 0, 2), p = v.p, q = v.q, K = v.K, c = v.c, y0 = v.y0, v0 = v.v0;
      const Md = laplaceSolve(p, q, kind, K, c, y0, v0), R = Md.R, T1 = 12;
      if (st.tstar == null) st.tstar = 7;
      const ts = clamp(st.tstar, 0, T1);
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), col1 = L.h('div', 'lab-col', row), col2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', col1), T(tx`The \(s\)-plane. Crosses are the poles of \(Y(s)\): blue from \(s^2+ps+q\), orange from the forcing. Each pole becomes one term of \(y(t)\), written beside it. The delay factor \(e^{-cs}\) is not a pole: it only shifts the forced part to start at \(t=c\).`, tx`\(s\) 平面です。× は \(Y(s)\) の極で、青は \(s^2+ps+q\) から、オレンジは外力から来ます。それぞれの極が \(y(t)\) の一つの項になり、その横に書いてあります。遅れの因子 \(e^{-cs}\) は極ではなく、強制された部分の始まりを \(t=c\) にずらすだけです。`));
      const g1 = L.h('div', '', col1), alg = L.h('div', 'odes-alg', col1);
      L.setText(L.h('p', 'lab-cap', col2), T(tx`Top: the forcing \(f(t)\). Middle: the solution \(y\) (blue) is the response to the initial values (teal, dashed) plus the response to the forcing (violet, dashed). Bottom: that second part at time \(t^*\) is the area under \(f(\tau)\,g(t^*-\tau)\), the convolution with the impulse response \(g\). Drag the gold point to move \(t^*\).`, tx`上は外力 \(f(t)\) です。中央の解 \(y\)（青）は、初期値への応答（青緑の破線）と外力への応答（紫の破線）の和です。下の図は、時刻 \(t^*\) での後者が \(f(\tau)\,g(t^*-\tau)\) の下の面積、つまりインパルス応答 \(g\) とのたたみこみであることを示します。金色の点をドラッグすると \(t^*\) が動きます。`));
      const gF = L.h('div', '', col2), gY = L.h('div', '', col2), gI = L.h('div', '', col2), ah = L.h('div', '', col2), leg = L.h('div', '', ctx.host);

      // ---- s-plane
      const fs = L.fig(g1, { x: [-4.4, 1.4], y: [-3.7, 3.7], equal: true, maxH: 420, xlabel: tx`\(\operatorname{Re} s\)`, ylabel: tx`\(\operatorname{Im} s\)` });
      fs.rect(0, -3.7, 1.4, 7.4, { c: 'c2', fill: 'c2', fo: 0.07, nostroke: true, layer: 'under' });
      const xo = { c: 'c1', w: 2.6, layer: 'main' };
      if (R.kind === 'complex') {
        for (const s of [1, -1]) cross(fs, R.a, s * R.b, 0.13, xo);
        fs.text(R.a, R.b, tx`\(${ex(R.a)}\cos ${wt(R.b)}\)`, { anchor: 'end', dx: -12, dy: -10, small: true, layer: 'main' });
        fs.text(R.a, -R.b, tx`\(${ex(R.a)}\sin ${wt(R.b)}\)`, { anchor: 'end', dx: -12, dy: 18, small: true, layer: 'main' });
      } else if (R.kind === 'real') {
        cross(fs, R.r1, 0, 0.13, xo); cross(fs, R.r2, 0, 0.13, xo);
        fs.text(R.r1, 0, tx`\(${ex(R.r1)}\)`, { anchor: 'end', dx: -4, dy: -14, small: true, layer: 'main' });
        fs.text(R.r2, 0, tx`\(${ex(R.r2)}\)`, { dy: 24, small: true, layer: 'main' });
      } else {
        cross(fs, R.r, 0, 0.13, xo); fs.circle(R.r, 0, 0.27, { c: 'c1', w: 1.6, layer: 'main' });
        fs.text(R.r, 0, tx`\(${ex(R.r)},\ t${ex(R.r)}\)`, { anchor: 'end', dx: -6, dy: -16, small: true, layer: 'main' });
      }
      if (kind === 0) { cross(fs, 0, 0, 0.13, { c: 'c2', w: 2.6, layer: 'main' }); fs.text(0, 0, tx`\(K/q\)`, { anchor: 'start', dx: 9, dy: -10, small: true, c: 'c2', layer: 'main' }); }
      if (kind === 2) { fs.dot(0, 0, { c: 'c2', r: 6, hollow: true }); fs.text(0, 0, T('no pole', '極なし'), { anchor: 'end', dx: -10, dy: 24, small: true, c: 'c2', layer: 'main' }); }

      // ---- the algebra, with the numbers put in
      const D2 = den(p, q), zi = lc([[y0, 's'], [p * y0 + v0, '']]);
      const Ftex = kind === 0 ? tx`\dfrac{${nf(K)}${shiftTeX(c)}}{s}` : kind === 1 ? tx`${nf(K)}${shiftTeX(c)}` : tx`\dfrac{${nf(K)}${shiftTeX(c)}\bigl(1-e^{-s}\bigr)}{s}`;
      const ziT = lc([[y0, tx`\varphi(t)`], [v0, tx`g(t)`]]), Kabs = Math.abs(K) === 1 ? '' : nf(Math.abs(K));
      const fpT = kind === 1 ? tx`u(${tShift(c)})\,g(${tShift(c)})` : kind === 0 ? tx`u(${tShift(c)})\,h(${tShift(c)})` : tx`\bigl[u(${tShift(c)})h(${tShift(c)})-u(${tShift(c + 1)})h(${tShift(c + 1)})\bigr]`;
      const yTeX = (ziT === '0' ? (K < 0 ? '-' : '') : ziT + (K < 0 ? '-' : '+')) + Kabs + (Kabs ? '\\,' : '') + fpT;
      const iq = nf(1 / q, 3) === '1' ? '' : nf(1 / q, 3);
      const lines = [
        T(tx`Transform: \(\mathcal L\{y''\}=s^2Y-sy_0-v_0\), \(\mathcal L\{y'\}=sY-y_0\), and \(F(s)=${Ftex}\).`, tx`変換します。\(\mathcal L\{y''\}=s^2Y-sy_0-v_0\)、\(\mathcal L\{y'\}=sY-y_0\)、\(F(s)=${Ftex}\) です。`),
        T(tx`Solve for \(Y\): \(Y(s)=\dfrac{${zi}}{${D2}}+\dfrac{F(s)}{${D2}}\).`, tx`\(Y\) について解きます。\(Y(s)=\dfrac{${zi}}{${D2}}+\dfrac{F(s)}{${D2}}\)`),
        kind === 1 ? T(tx`No partial fractions needed: \(\dfrac{1}{${D2}}\) is the transform of \(g(t)=${psiTeX(R)}\).`, tx`部分分数分解は不要です。\(\dfrac{1}{${D2}}\) は \(g(t)=${psiTeX(R)}\) の変換です。`)
          : T(tx`Partial fractions: \(\dfrac{1}{s(${D2})}=\dfrac{${nf(1 / q, 3)}}{s}-\dfrac{${iq}(${lc([[1, 's'], [p, '']])})}{${D2}}\), the transform of \(h(t)=${nf(1 / q, 3)}\bigl(1-\varphi(t)\bigr)\), with \(\varphi(t)=${phiTeX(R)}\).`, tx`部分分数に分解します。\(\dfrac{1}{s(${D2})}=\dfrac{${nf(1 / q, 3)}}{s}-\dfrac{${iq}(${lc([[1, 's'], [p, '']])})}{${D2}}\) は \(h(t)=${nf(1 / q, 3)}\bigl(1-\varphi(t)\bigr)\) の変換で、\(\varphi(t)=${phiTeX(R)}\) です。`),
        T(tx`Invert: \(y(t)=${yTeX}\), where \(e^{-cs}\) became the shift \(t\mapsto t-c\).`, tx`逆変換します。\(y(t)=${yTeX}\) です。\(e^{-cs}\) は平行移動 \(t\mapsto t-c\) になりました。`),
      ];
      lines.forEach((s, i) => L.setText(L.h('p', 'lab-cap', alg), `${i + 1}. ${s}`));

      // ---- time domain
      const N = 600, tsamp = L.seq(N + 1, (i) => i * T1 / N);
      const yv = tsamp.map((t) => [t, Md.y(t)]), zv = tsamp.map((t) => [t, Md.yzi(t)]), sv = tsamp.map((t) => [t, Md.yzs(t)]);
      let m = 0.8; for (const arr of [yv, zv, sv]) for (const pt of arr) if (Number.isFinite(pt[1])) m = Math.max(m, Math.abs(pt[1]) * 1.1);
      const YT = niceMax(m);
      const fF = L.fig(gF, { x: [0, T1], y: [Math.min(0, K) - 0.25 * Math.max(1, Math.abs(K)), Math.max(0, K) + 0.35 * Math.max(1, Math.abs(K))], aspect: 0.2, maxH: 120, ylabel: tx`\(f\)` });
      if (kind === 1) { fF.seg([0, 0], [T1, 0], { c: 'c2', w: 2.2 }); if (K !== 0) fF.arrow([c, 0], [c, K], { c: 'c2', w: 2.4 }); fF.text(c, K, tx`\(${nf(K)}\,\delta(${tShift(c)})\)`, { anchor: 'start', dx: 8, dy: K > 0 ? 12 : -4, small: true, c: 'c2', layer: 'main' }); }
      else { const e = kind === 0 ? T1 : Math.min(T1, c + 1); fF.line([[0, 0], [c, 0], [c, K], [e, K], [e, kind === 0 ? K : 0], [T1, kind === 0 ? K : 0]], { c: 'c2', w: 2.4 }); }
      const fy = L.fig(gY, { x: [0, T1], y: [-YT, YT], aspect: 0.5, maxH: 300, ylabel: tx`\(y\)` });
      const cpy = (q2) => clipPoly(q2, 0, T1, -YT, YT);
      if (kind === 0 && Math.abs(K / q) < YT) fy.hline(K / q, { c: 'muted', w: 1, dash: '2 4' });
      fy.line(cpy(zv), { c: 'c3', w: 1.7, dash: '6 4' });
      fy.line(cpy(sv), { c: 'c4', w: 1.7, dash: '6 4' });
      fy.line(cpy(yv), { c: 'c1', w: 2.7 });
      // the integrand panel: f(tau) g(t* - tau) over tau
      let gm = 0.2; for (let i = 0; i <= 400; i++) gm = Math.max(gm, Math.abs(K * Md.g(i * T1 / 400)));
      const GI = gm * 1.25;
      const fI = L.fig(gI, { x: [0, T1], y: [-GI, GI], aspect: 0.3, maxH: 180, xlabel: tx`\(t,\ \tau\)`, ylabel: tx`\(f\,g\)` });
      const drawStar = (tq) => {
        fy.clear('over'); fI.clear('over');
        const yz = Md.yzs(tq);
        fy.line([[tq, -YT], [tq, YT]], { c: 'hl', w: 1.2, dash: '3 3', layer: 'over' });
        if (Math.abs(yz) <= YT) fy.dot(tq, yz, { c: 'hl', r: 5.5 });
        // K g(t* - tau), the flipped and shifted impulse response, dashed
        const flip = L.sample(0, tq, Math.max(2, Math.round(300 * tq / T1)), (tau) => [tau, K * Md.g(tq - tau)]);
        if (tq > 0) fI.line(clipPoly(flip, 0, T1, -GI, GI), { c: 'c4', w: 1.3, dash: '4 3', layer: 'over' });
        if (kind === 1) {
          if (tq > c) { const hgt = clamp(K * Md.g(tq - c), -GI, GI); if (Math.abs(hgt) > 1e-9) fI.arrow([c, 0], [c, hgt], { c: 'c4', w: 2.6, layer: 'over' }); }
        } else {
          const hi = Math.min(tq, kind === 0 ? T1 : c + 1);
          if (hi > c) {
            const prod = L.sample(c, hi, 160, (tau) => [tau, clamp(K * Md.g(tq - tau), -GI, GI)]);
            fI.poly([[c, 0], ...prod, [hi, 0]], { c: 'c4', fill: 'c4', fo: 0.32, w: 1.6, layer: 'over' });
          }
        }
        fI.line([[tq, -GI], [tq, GI]], { c: 'hl', w: 1.2, dash: '3 3', layer: 'over' });
        return yz;
      };
      const yzs = drawStar(ts);
      fy.handle(ts, clamp(yzs, -YT, YT), { c: 'hl', label: tx`\(t^*\)`, bounds: [0, T1, -YT, YT], onDrag: (x) => { st.tstar = Math.round(x * 20) / 20; ctx.redraw(); } });
      st.anim = L.animator(ah, (dt, tt, lab) => {
        const fr = Math.min(1, tt / 9), tq = fr < 1 ? T1 * fr : ts;
        drawStar(tq);
        lab.textContent = `t* = ${fmt(tq, 2)}`;
        return fr < 1;
      }, { autoplay: false, once: true, initialT: 99, playLabel: T('Sweep t*', 't* を動かす') });

      L.legend(leg, [{ c: 'c1', label: tx`\(y(t)\)` }, { c: 'c3', dash: true, label: T('response to the initial values', '初期値への応答') }, { c: 'c4', dash: true, label: T(tx`response to the forcing, \((g*f)(t)\)`, tx`外力への応答 \((g*f)(t)\)`) }, { c: 'c2', label: T('forcing and its pole', '外力とその極') }, { c: 'hl', kind: 'dot', label: tx`\(t^*\)` }]);
      const conv = Md.conv(ts);
      const poleTeX = (R.kind === 'complex' ? tx`${nf(R.a)}\pm ${im(R.b)}` : R.kind === 'real' ? tx`${nf(R.r1)},\ ${nf(R.r2)}` : tx`${nf(R.r)}\ (\times2)`) + (kind === 0 ? tx`,\ 0` : '');
      const out = [
        { k: T('forcing', '外力'), v: T(...FORCE[kind]) + tx` \(F(s)=${Ftex}\)` },
        { k: T('poles of \\(Y(s)\\)', '\\(Y(s)\\) の極'), v: tx`\(${poleTeX}\)` },
        { k: T(tx`\(\int_0^{t^*}f(\tau)g(t^*-\tau)\,d\tau\), numerically`, tx`\(\int_0^{t^*}f(\tau)g(t^*-\tau)\,d\tau\)（数値積分）`), v: tx`\(${nf(conv, 4)}\)` },
        { k: T(tx`closed form at \(t^*=${nf(ts)}\)`, tx`\(t^*=${nf(ts)}\) での閉じた式`), v: tx`\(${nf(yzs, 4)}\)`, tone: 'good' },
        { k: tx`\(y(${nf(T1)})\)`, v: tx`\(${nf(Md.y(T1), 4)}\)` },
      ];
      if (kind === 0) out.push({ k: T(tx`final value \(\lim_{s\to0}sY(s)=K/q\)`, tx`最終値 \(\lim_{s\to0}sY(s)=K/q\)`), v: tx`\(${nf(K / q, 4)}\)`, tone: 'key' });
      const note = kind === 0 ? T(tx`The pole at \(s=0\) from \(1/s\) becomes the constant \(K/q\) that the solution settles to; the poles of \(s^2+ps+q\) give the transient, which dies because both lie in the left half-plane.`, tx`\(1/s\) から来る \(s=0\) の極が、解が落ち着く定数 \(K/q\) になります。\(s^2+ps+q\) の極は過渡的な部分を与え、どちらも左半平面にあるので消えていきます。`)
        : kind === 1 ? T(tx`An impulse has \(F(s)=Ke^{-cs}\), with no pole at all, so the response is the impulse response itself, scaled by \(K\) and delayed to \(t=c\): at that instant \(y'\) jumps by \(K\) while \(y\) stays continuous.`, tx`インパルスでは \(F(s)=Ke^{-cs}\) で、極はまったくありません。応答はインパルス応答そのものを \(K\) 倍して \(t=c\) まで遅らせたものです。その瞬間、\(y\) は連続のまま \(y'\) が \(K\) だけ跳びます。`)
          : T(tx`A pulse is a step up at \(t=c\) and a step down at \(t=c+1\). The two \(1/s\) poles cancel, since \((1-e^{-s})/s\) is finite at \(s=0\), so no constant survives and the solution returns to rest.`, tx`パルスは \(t=c\) での上向きのステップと \(t=c+1\) での下向きのステップです。\((1-e^{-s})/s\) は \(s=0\) で有限なので二つの \(1/s\) の極は打ち消し合い、定数は残らず、解は静止状態に戻ります。`);
      ctx.readout(out, note);
    },
  };
})();
