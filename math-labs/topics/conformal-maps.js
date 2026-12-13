'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * 1. Riemann maps of the unit disc onto six simply connected domains: the upper half-plane (Cayley), the strip
   *    |Im w| < pi/2 (a logarithm), the plane slit along (-inf, -1/4] (the Koebe function) and the regular triangle,
   *    square and hexagon (Schwarz-Christoffel, f(z) = int_0^z (1 - s^n)^(-2/n) ds, summed as a power series).
   *    Each is normalized by a disc automorphism phi so that F(0) = w0 and F'(0) > 0; F'(0) is the conformal radius,
   *    and Koebe's quarter theorem with Schwarz's lemma give R/4 <= dist(w0, boundary) <= R.
   * 2. Potential flow carried by a conformal map. A known flow in the zeta-plane (uniform flow in the upper half-plane,
   *    or flow past a circle with circulation) is moved to the z-plane by z = F(zeta): the corner map zeta^(theta/pi)
   *    or the Joukowski map zeta + 1/zeta. Streamlines map to streamlines; speeds divide by |F'(zeta)|.
   * 3. Analytic continuation by a chain of discs. For log z and z^p the element at c is f(c) + Log(1 + h/c) or
   *    f(c) (1 + h/c)^p, a power series in h with radius |c|; the chain sums these series term by term. For the
   *    lacunary series sum z^(2^k) the unit circle is a natural boundary and the chain cannot leave the disc.
   */
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const div = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
  const scl = (a, s) => [a[0] * s, a[1] * s], conj = (a) => [a[0], -a[1]];
  const abs = (a) => Math.hypot(a[0], a[1]), arg = (a) => Math.atan2(a[1], a[0]);
  const cexp = (a) => { const m = Math.exp(a[0]); return [m * Math.cos(a[1]), m * Math.sin(a[1])]; };
  const clog = (a) => [Math.log(abs(a)), arg(a)];
  const cpow = (a, p) => { const r = abs(a); if (r === 0) return [0, 0]; const m = Math.pow(r, p), t = arg(a) * p; return [m * Math.cos(t), m * Math.sin(t)]; };
  const csqrt = (a) => cpow(a, 0.5);
  const ONE = [1, 0], I = [0, 1];
  const ipow = (z, n) => { let r = ONE; for (let i = 0; i < n; i++) r = mul(r, z); return r; };
  const finite = (a) => Number.isFinite(a[0]) && Number.isFinite(a[1]);
  // Lanczos gamma (g = 7), for the Schwarz-Christoffel vertex distance
  const LG = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  function gamma(x) {
    if (x < 0.5) return PI / (Math.sin(PI * x) * gamma(1 - x));
    x -= 1; let a = LG[0]; const t = x + 7.5;
    for (let i = 1; i < 9; i++) a += LG[i] / (x + i);
    return Math.sqrt(TAU) * Math.pow(t, x + 0.5) * Math.exp(-t) * a;
  }
  const beta = (a, b) => (gamma(a) * gamma(b)) / gamma(a + b);

  /* 1. Schwarz-Christoffel for the regular n-gon: f(z) = z sum_k c_k z^(nk) / (nk + 1), c_k = (2/n)_k / k! */
  const SCC = {};
  function scCoefs(n) {
    if (SCC[n]) return SCC[n];
    const out = new Float64Array(9000); let c = 1;
    for (let k = 0; k < out.length; k++) { out[k] = c / (n * k + 1); c *= (k + 2 / n) / (k + 1); }
    return (SCC[n] = out);
  }
  function scMap(n, z) {
    const r = abs(z); if (r < 1e-15) return [0, 0];
    const a = scCoefs(n), zn = ipow(z, n), rn = Math.pow(r, n);
    const K = rn < 1e-12 ? 1 : Math.min(a.length - 1, Math.ceil(Math.log(1e-11) / Math.log(rn)) + 2);
    let s0 = 0, s1 = 0;
    for (let k = K; k >= 0; k--) { const t0 = s0 * zn[0] - s1 * zn[1] + a[k], t1 = s0 * zn[1] + s1 * zn[0]; s0 = t0; s1 = t1; }
    return mul(z, [s0, s1]);
  }
  const scDeriv = (n, z) => cpow(sub(ONE, ipow(z, n)), -2 / n);
  const scVertex = (n) => beta(1 / n, 1 - 2 / n) / n; // f(1) = int_0^1 (1 - t^n)^(-2/n) dt
  function scInv(n, w) {
    let z = scl(w, 0.8 / scVertex(n)); if (abs(z) > 0.95) z = scl(z, 0.95 / abs(z));
    for (let i = 0; i < 80; i++) {
      const F = sub(scMap(n, z), w); if (abs(F) < 1e-13) break;
      let s = div(F, scDeriv(n, z)), zn = sub(z, s), k = 0;
      while ((abs(zn) >= 0.99995 || !finite(zn)) && k++ < 30) { s = scl(s, 0.5); zn = sub(z, s); }
      z = zn;
    }
    return z;
  }
  const polyVerts = (n) => { const R = scVertex(n); return Array.from({ length: n }, (_, k) => [R * Math.cos((TAU * k) / n), R * Math.sin((TAU * k) / n)]); };
  function segDist(p, a, b) {
    const d = sub(b, a), t = clamp(((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1]), 0, 1);
    return abs(sub(p, add(a, scl(d, t))));
  }
  function inPoly(V, p) {
    for (let k = 0; k < V.length; k++) { const a = V[k], b = V[(k + 1) % V.length]; if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) <= 0) return false; }
    return true;
  }
  const polyDom = (n, tex, en, ja) => {
    const V = polyVerts(n), R = scVertex(n);
    return {
      n, tex, en, ja, f: (z) => scMap(n, z), df: (z) => scDeriv(n, z), inv: (w) => scInv(n, w), verts: V,
      inside: (w) => inPoly(V, w), dist: (w) => Math.min(...V.map((a, k) => segDist(w, a, V[(k + 1) % n]))),
      view: { x: [-1.12 * R, 1.12 * R], y: [-1.12 * R, 1.12 * R] },
    };
  };
  const DOMS = [
    { tex: tx`\{\operatorname{Im}w>0\}`, en: 'the upper half-plane', ja: '上半平面',
      f: (z) => mul(I, div(add(ONE, z), sub(ONE, z))), df: (z) => { const q = sub(ONE, z); return div([0, 2], mul(q, q)); },
      inv: (w) => div(sub(w, I), add(w, I)), inside: (w) => w[1] > 0, dist: (w) => w[1], view: { x: [-3.6, 3.6], y: [-0.5, 4.9] } },
    { tex: tx`\{|\operatorname{Im}w|<\pi/2\}`, en: 'the strip', ja: '帯領域',
      f: (z) => clog(div(add(ONE, z), sub(ONE, z))), df: (z) => div([2, 0], sub(ONE, mul(z, z))),
      inv: (w) => { const e = cexp(w); return div(sub(e, ONE), add(e, ONE)); }, inside: (w) => Math.abs(w[1]) < PI / 2, dist: (w) => PI / 2 - Math.abs(w[1]),
      view: { x: [-4.4, 4.4], y: [-2.2, 2.2] } },
    { tex: tx`\mathbb C\setminus(-\infty,-\tfrac14]`, en: 'the slit plane', ja: '切れ目の入った平面',
      f: (z) => { const q = sub(ONE, z); return div(z, mul(q, q)); }, df: (z) => div(add(ONE, z), ipow(sub(ONE, z), 3)),
      inv: (w) => { const s = csqrt(add(ONE, scl(w, 4))); return div(sub(s, ONE), add(s, ONE)); },
      inside: (w) => !(Math.abs(w[1]) < 1e-12 && w[0] <= -0.25), dist: (w) => (w[0] <= -0.25 ? Math.abs(w[1]) : abs(sub(w, [-0.25, 0]))),
      view: { x: [-2.4, 2.8], y: [-2.6, 2.6] } },
    polyDom(3, tx`\triangle`, 'the equilateral triangle', '正三角形'),
    polyDom(4, tx`\square`, 'the square', '正方形'),
    polyDom(6, tx`\text{hexagon}`, 'the regular hexagon', '正六角形'),
  ];
  // the Riemann map onto domain di with F(0) = f(a), F'(0) > 0: F = f o phi, phi(z) = (e^{it} z + a) / (1 + conj(a) e^{it} z)
  function riemannMap(di, a) {
    const Dm = DOMS[di], dfa = Dm.df(a), th = -arg(dfa), e = [Math.cos(th), Math.sin(th)], ab = conj(a), s = 1 - (a[0] * a[0] + a[1] * a[1]);
    const phi = (z) => { const ez = mul(e, z); return div(add(ez, a), add(ONE, mul(ab, ez))); };
    const dphi = (z) => { const den = add(ONE, mul(ab, mul(e, z))); return div(scl(e, s), mul(den, den)); };
    const w0 = Dm.f(a);
    return { F: (z) => Dm.f(phi(z)), dF: (z) => mul(Dm.df(phi(z)), dphi(z)), phi, w0, R: abs(dfa) * s, d: Dm.dist(w0), a };
  }

  /* 2. potential flow */
  const jouk = (z) => add(z, div(ONE, z));
  const djouk = (z) => sub(ONE, div(ONE, mul(z, z)));
  function flowModel(mode, p) {
    if (mode === 0) {
      const th = clamp(p.wedge, 10, 360) * PI / 180, k = th / PI;
      const F = (q) => cpow(q, k), dF = (q) => scl(cpow(q, k - 1), k);
      const inv = (z) => { let a = arg(z); if (a < -1e-9) a += TAU; if (a > th + 1e-9) return null; const r = abs(z); return [Math.pow(r, 1 / k) * Math.cos(a / k), Math.pow(r, 1 / k) * Math.sin(a / k)]; };
      const dW = () => ONE;
      return { mode, th, k, F, dF, inv, dW, inBody: (q) => q[1] < 0, fix: (q) => (q[1] < 1e-6 ? [q[0], 1e-6] : q), stag: [] };
    }
    const mu = [p.mux, p.muy], rho = abs(sub(ONE, mu)), al = (p.aoa * PI) / 180, ths = arg(sub(ONE, mu));
    const GK = 4 * PI * rho * Math.sin(al - ths), G = GK * p.gam;
    const ea = [Math.cos(al), -Math.sin(al)], eb = [Math.cos(al), Math.sin(al)];
    // W = e^{-ia} s + rho^2 e^{ia} / s + (i G / 2 pi) log s, s = zeta - mu (G clockwise)
    const dW = (q) => { const s = sub(q, mu); return add(sub(ea, div(scl(eb, rho * rho), mul(s, s))), div([0, G / TAU], s)); };
    const inv = (z) => { const r = csqrt(sub(mul(z, z), [4, 0])), z1 = scl(add(z, r), 0.5), z2 = scl(sub(z, r), 0.5); const q = abs(sub(z1, mu)) >= abs(sub(z2, mu)) ? z1 : z2; return abs(sub(q, mu)) < rho * (1 - 1e-9) ? null : q; };
    // stagnation points: e^{-ia} s^2 + (i G / 2 pi) s - rho^2 e^{ia} = 0
    const A = ea, B = [0, G / TAU], Cc = scl(eb, -rho * rho), disc = csqrt(sub(mul(B, B), scl(mul(A, Cc), 4)));
    const stag = [div(add(scl(B, -1), disc), scl(A, 2)), div(sub(scl(B, -1), disc), scl(A, 2))].map((s) => add(s, mu));
    const circ = L.seq(361, (i) => add(mu, [rho * Math.cos((TAU * i) / 360), rho * Math.sin((TAU * i) / 360)]));
    const foil = circ.map(jouk), xs = foil.map((q) => q[0]), chord = Math.max(...xs) - Math.min(...xs);
    return {
      mode, mu, rho, al, ths, GK, G, chord, CL: (2 * G) / chord, F: jouk, dF: djouk, inv, dW, stag, circ, foil,
      inBody: (q) => abs(sub(q, mu)) < rho, fix: (q) => { const s = sub(q, mu), r = abs(s); return r < rho * 1.0005 ? add(mu, scl(s, (rho * 1.0005) / r)) : q; },
    };
  }
  // velocity (u, v) = conj(dW/dzeta) in the zeta-plane; for the z-plane, in zeta-coordinates, conj(dW) / |F'|^2
  const velZeta = (fm, q) => conj(fm.dW(q));
  const velPhys = (fm, q) => { const d = fm.dF(q), m = d[0] * d[0] + d[1] * d[1]; return scl(conj(fm.dW(q)), 1 / m); };
  const speedZ = (fm, q) => abs(fm.dW(q)) / abs(fm.dF(q));
  function advance(fm, q, dt, phys) {
    const vel = phys ? (x) => velPhys(fm, x) : (x) => velZeta(fm, x);
    let t = 0, guard = 0;
    while (t < dt - 1e-12 && guard++ < 400) {
      const v1 = vel(q); if (!finite(v1)) return q;
      const h = Math.min(dt - t, (0.03 * Math.max(1, 0.15 * abs(q))) / Math.max(abs(v1), 1e-6));
      const v2 = vel(fm.fix(add(q, scl(v1, h / 2)))), v3 = vel(fm.fix(add(q, scl(v2, h / 2)))), v4 = vel(fm.fix(add(q, scl(v3, h))));
      const step = scl(add(add(v1, scl(v2, 2)), add(scl(v3, 2), v4)), h / 6);
      if (!finite(step)) return q;
      q = fm.fix(add(q, step)); t += h;
    }
    return q;
  }
  // a streamline traced at unit speed from q (dir = +1 downstream, -1 upstream)
  function trace(fm, q, dir, box, n = 700, h = 0.035) {
    const out = [q];
    for (let i = 0; i < n; i++) {
      const f = (x) => { const v = velZeta(fm, x), m = abs(v); return m < 1e-9 ? [0, 0] : scl(v, dir / m); };
      const k1 = f(q), k2 = f(add(q, scl(k1, h / 2))), k3 = f(add(q, scl(k2, h / 2))), k4 = f(add(q, scl(k3, h)));
      const nq = fm.fix(add(q, scl(add(add(k1, scl(k2, 2)), add(scl(k3, 2), k4)), h / 6)));
      if (!finite(nq) || abs(sub(nq, q)) < 1e-7) break;
      q = nq; out.push(q);
      if (q[0] < box[0] || q[0] > box[1] || q[1] < box[2] || q[1] > box[3]) break;
    }
    return out;
  }

  /* 3. analytic continuation by a chain of discs */
  const KIND = [{ p: 0, tex: tx`\log z` }, { p: 1 / 2, tex: tx`\sqrt z` }, { p: 1 / 3, tex: tx`\sqrt[3]z` }, { p: -1, tex: tx`\sum_k z^{2^k}` }];
  // value at c + h of the element (c, fc): the power series in u = h / c, summed term by term
  function elementStep(kind, c, fc, h) {
    const u = div(h, c), q = abs(u);
    if (q >= 1) return { ok: false, ratio: q };
    const p = KIND[kind].p;
    let s = kind === 0 ? [0, 0] : [1, 0], un = ONE, b = 1, n = 0;
    for (n = 1; n < 20000; n++) {
      un = mul(un, u);
      let term;
      if (kind === 0) term = scl(un, (n % 2 ? 1 : -1) / n);
      else { b *= (p - n + 1) / n; term = scl(un, b); }
      s = add(s, term);
      if (abs(term) < 1e-17 * Math.max(1, abs(s)) && n > 2) break;
    }
    return { ok: true, ratio: q, terms: n, val: kind === 0 ? add(fc, s) : mul(fc, s) };
  }
  // closed form of the element (c, fc) at z, for drawing it: f(c) + Log(1 + u) or f(c) (1 + u)^p
  const elementAt = (kind, c, fc, z) => { const u = div(sub(z, c), c); return kind === 0 ? add(fc, clog(add(ONE, u))) : mul(fc, cpow(add(ONE, u), KIND[kind].p)); };
  function lacunary(z, N = 60) { let s = [0, 0], w = z; for (let k = 0; k < N; k++) { s = add(s, w); w = mul(w, w); if (abs(w) < 1e-17) break; } return s; }
  function chain(kind, angDeg, rad, stepDeg) {
    const Th = (angDeg * PI) / 180, dl = (stepDeg * PI) / 180;
    if (kind === 3) {
      const u = [Math.cos(Th), Math.sin(Th)], target = rad, discs = [];
      let r = 0;
      for (let k = 0; k < 40; k++) {
        const c = scl(u, r), R = 1 - r;
        discs.push({ c, R, val: lacunary(c) });
        if (r >= target - 1e-12) break;
        const nr = Math.min(target, r + 0.5 * R);
        if (target >= 1 && R < 2e-3) break;
        r = nr;
      }
      const last = discs[discs.length - 1];
      return { kind, Th, rad, discs, reached: abs(last.c) >= target - 1e-9, end: last.c, val: last.val, broken: -1, maxRatio: 0.5, terms: 0 };
    }
    const K = Math.abs(Th) < 1e-12 ? 0 : Math.max(1, Math.ceil(Math.abs(Th) / dl - 1e-9));
    const cAt = (k) => { const t = K ? k / K : 0, r = Math.pow(rad, t), a = Th * t; return [r * Math.cos(a), r * Math.sin(a)]; };
    const discs = [];
    let c = [1, 0], val = kind === 0 ? [0, 0] : [1, 0], broken = -1, maxRatio = 0, terms = 0, nextC = null;
    if (K === 0 && Math.abs(rad - 1) > 1e-12) {
      // a straight step along the positive axis from 1 to rad
      discs.push({ c, R: 1, val });
      const st = elementStep(kind, c, val, sub([rad, 0], c));
      if (!st.ok) { broken = 0; nextC = [rad, 0]; maxRatio = st.ratio; } else { c = [rad, 0]; val = st.val; maxRatio = st.ratio; terms = st.terms; }
    }
    for (let k = 0; k <= K; k++) {
      if (broken >= 0) break;
      if (k > 0) {
        const nc = cAt(k), st = elementStep(kind, c, val, sub(nc, c));
        maxRatio = Math.max(maxRatio, st.ratio);
        if (!st.ok) { broken = k - 1; nextC = nc; break; }
        c = nc; val = st.val; terms = Math.max(terms, st.terms);
      }
      if (K > 0 || discs.length === 0 || abs(sub(discs[discs.length - 1].c, c)) > 1e-12) discs.push({ c, R: abs(c), val });
    }
    const p = KIND[kind].p, end = cAt(K === 0 ? 0 : K), endR = abs(end);
    const exact = kind === 0 ? [Math.log(rad), Th] : [Math.pow(rad, p) * Math.cos(p * Th), Math.pow(rad, p) * Math.sin(p * Th)];
    const principal = kind === 0 ? clog(end) : cpow(end, p);
    const sheet = Math.round((Th - arg(end)) / TAU);
    return { kind, Th, rad, K, discs, broken, nextC, maxRatio, terms, end: K === 0 ? [rad, 0] : end, endR, val, exact, principal, sheet, reached: broken < 0 };
  }

  const M = {
    add, sub, mul, div, abs, arg, cexp, clog, cpow, csqrt, gamma, beta,
    scMap, scDeriv, scVertex, scInv, DOMS, riemannMap,
    jouk, djouk, flowModel, velZeta, velPhys, speedZ, advance, trace,
    KIND, elementStep, elementAt, lacunary, chain,
  };
  (window.LabModels = window.LabModels || {})['conformal-maps'] = M;

  /* ---------------- shared drawing helpers ---------------- */
  const num = (x, d = 3) => { let s = (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d); if (s.includes('.')) s = s.replace(/0+$/, '').replace(/\.$/, ''); return s === '-0' ? '0' : s; };
  const cTeX = (z, d = 3) => { const re = num(z[0], d), im = num(Math.abs(z[1]), d); if (im === '0') return re; const s = z[1] < 0 ? '-' : '+'; return re === '0' ? `${z[1] < 0 ? '-' : ''}${im === '1' ? '' : im}i` : `${re}${s}${im === '1' ? '' : im}i`; };
  const deg = (r) => (r * 180) / PI;
  // draw a polyline in w-plane coordinates, breaking it where the points leave a generous box or are not finite
  function drawImage(f, pts, box, o) {
    let run = [];
    const flush = () => { if (run.length > 1) f.line(run, o); run = []; };
    for (const p of pts) {
      if (!p || !finite(p) || p[0] < box[0] || p[0] > box[1] || p[1] < box[2] || p[1] > box[3]) { flush(); continue; }
      if (run.length && Math.hypot(p[0] - run[run.length - 1][0], p[1] - run[run.length - 1][1]) > 0.35 * (box[1] - box[0])) flush();
      run.push(p);
    }
    flush();
  }

  // the image of a sampled curve under F, with extra samples wherever consecutive images are far apart
  function imageCurve(F, src, tol, cap = 2400) {
    const out = [], fs = src.map(F);
    let budget = cap;
    const seg = (p, fp, q, fq, d) => {
      if (d < 9 && budget > 0 && finite(fp) && finite(fq) && Math.hypot(fq[0] - fp[0], fq[1] - fp[1]) > tol) {
        const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], fm = F(m); budget--;
        seg(p, fp, m, fm, d + 1); out.push(fm); seg(m, fm, q, fq, d + 1);
      }
    };
    for (let i = 0; i < src.length; i++) { if (i) seg(src[i - 1], fs[i - 1], src[i], fs[i], 0); out.push(fs[i]); }
    return out;
  }

  /* ================= 1. the Riemann mapping theorem by example ================= */
  const RINGS = [0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 0.97], NRAYS = 24;
  D['cm-riemann'] = {
    render(ctx, v) {
      const st = ctx.state, di = clamp(Math.round(v.dom), 0, DOMS.length - 1), Dm = DOMS[di];
      const ar = clamp(v.ar, 0, 0.9), at = (v.ath * PI) / 180, a = [ar * Math.cos(at), ar * Math.sin(at)];
      const RM = riemannMap(di, a), F = RM.F;
      if (!st.z) st.z = [0.46, 0.3];
      const z = st.z;
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1), cap2 = L.h('p', 'lab-cap', c2);
      L.setText(cap1, T(tx`The unit disc \(\mathbb D\) with a polar grid: circles \(|z|=r\) in blue, rays \(\arg z=\text{const}\) in teal. Drag the orange point \(z\).`, tx`極座標の格子を描いた単位円板 \(\mathbb D\) です。円 \(|z|=r\) が青、半直線 \(\arg z=\text{一定}\) が青緑です。オレンジの点 \(z\) をドラッグできます。`));
      L.setText(cap2, T(tx`The image of the same grid under the Riemann map \(F:\mathbb D\to\Omega\) onto ${Dm.en}, normalized by \(F(0)=w_0\), \(F'(0)>0\). Drag \(w_0\): the grid re-centers on it.`, tx`同じ格子の、${Dm.ja}へのリーマン写像 \(F:\mathbb D\to\Omega\) による像です。\(F(0)=w_0\)、\(F'(0)>0\) で正規化しています。\(w_0\) をドラッグすると、格子がそこを中心に描き直されます。`));
      const fa = L.fig(c1, { x: [-1.12, 1.12], y: [-1.12, 1.12], equal: true, axes: false, maxH: 400 });
      const vw = Dm.view, fb = L.fig(c2, { x: vw.x, y: vw.y, equal: true, maxH: 400, xlabel: tx`\(\operatorname{Re}w\)`, ylabel: tx`\(\operatorname{Im}w\)` });
      const W = vw.x[1] - vw.x[0], tol = W / 120, box = [vw.x[0] - W, vw.x[1] + W, vw.y[0] - W, vw.y[1] + W];
      // the domain
      fa.circle(0, 0, 1, { c: 'c1', fill: 'c1', fo: 0.05, w: 2.2, layer: 'under' });
      if (di === 0) { fb.rect(vw.x[0] - 1, 0, W + 2, vw.y[1] + 1, { c: 'c1', fill: 'c1', fo: 0.06, nostroke: true, layer: 'under' }); fb.seg([vw.x[0] - 1, 0], [vw.x[1] + 1, 0], { c: 'ink', w: 2.2 }); }
      else if (di === 1) { fb.rect(vw.x[0] - 1, -PI / 2, W + 2, PI, { c: 'c1', fill: 'c1', fo: 0.06, nostroke: true, layer: 'under' }); for (const s of [-1, 1]) fb.seg([vw.x[0] - 1, (s * PI) / 2], [vw.x[1] + 1, (s * PI) / 2], { c: 'ink', w: 2.2 }); }
      else if (di === 2) { fb.rect(vw.x[0] - 1, vw.y[0] - 1, W + 2, vw.y[1] - vw.y[0] + 2, { c: 'c1', fill: 'c1', fo: 0.05, nostroke: true, layer: 'under' }); fb.seg([vw.x[0] - 1, 0], [-0.25, 0], { c: 'ink', w: 2.6 }); fb.dot(-0.25, 0, { c: 'ink', r: 3.5 }); }
      else { fb.poly(Dm.verts, { c: 'ink', fill: 'c1', fo: 0.06, w: 2.2, layer: 'under' }); }
      // the polar grid and its image
      const ringPts = RINGS.map((r) => L.seq(241, (i) => [r * Math.cos((TAU * i) / 240), r * Math.sin((TAU * i) / 240)]));
      const rayPts = L.seq(NRAYS, (j) => { const t = (TAU * j) / NRAYS; return L.seq(91, (i) => { const s = 0.985 * (1 - (1 - i / 90) ** 2); return [s * Math.cos(t), s * Math.sin(t)]; }); });
      ringPts.forEach((pts, k) => { const o = { c: 'c1', w: k === RINGS.length - 1 ? 1.1 : 1.4, op: 0.75 }; fa.line(pts, o); drawImage(fb, imageCurve(F, pts, tol), box, o); });
      rayPts.forEach((pts, j) => { const o = { c: 'c3', w: j % 6 === 0 ? 1.6 : 1.1, op: j % 6 === 0 ? 0.85 : 0.6 }; fa.line(pts, o); drawImage(fb, imageCurve(F, pts, tol), box, o); });
      // Koebe's quarter disc and the largest disc in the domain, both about w0
      const w0 = RM.w0;
      fb.circle(w0[0], w0[1], RM.d, { c: 'muted', w: 1.4, dash: '5 4' });
      fb.circle(w0[0], w0[1], RM.R / 4, { c: 'c4', w: 2, dash: '2 3' });
      // the probe: a short radial segment and a short arc through z, and their images
      const rz = abs(z), tz = arg(z), dl = 0.14;
      const radial = L.sample(-dl, dl, 30, (s) => [(rz + s) * Math.cos(tz), (rz + s) * Math.sin(tz)]);
      const circ = L.sample(-dl / Math.max(rz, 0.2), dl / Math.max(rz, 0.2), 30, (s) => [rz * Math.cos(tz + s), rz * Math.sin(tz + s)]);
      const Fz = F(z), dFz = RM.dF(z);
      for (const [pts, c] of [[radial, 'c2'], [circ, 'c2']]) { fa.line(pts, { c, w: 3.2 }); drawImage(fb, pts.map(F), box, { c, w: 3.2 }); }
      fa.dot(0, 0, { c: 'hl', r: 5.5 });
      fa.text(0, 0, tx`\(0\)`, { dx: -10, dy: 14, small: true });
      fb.dot(Fz[0], Fz[1], { c: 'c2', r: 5 });
      fb.text(Fz[0], Fz[1], tx`\(F(z)\)`, { dx: 10, dy: -10, anchor: 'start', small: true });
      fa.handle(z[0], z[1], { c: 'c2', label: T('the point z', '点 z'), bounds: [-0.95, 0.95, -0.95, 0.95], onDrag: (x, y) => { const r = Math.hypot(x, y); st.z = r > 0.95 ? [(0.95 * x) / r, (0.95 * y) / r] : [x, y]; ctx.redraw(); } });
      fb.handle(w0[0], w0[1], { c: 'hl', label: T('the center w0 = F(0)', '中心 w0 = F(0)'), onDrag: (x, y) => {
        let w = [x, y];
        if (di >= 3) { let k = 0; while (!Dm.inside(w) && k++ < 60) w = scl(w, 0.97); }
        let q = Dm.inside(w) ? Dm.inv(w) : scl(a, 1);
        if (!finite(q)) return;
        const r = abs(q); if (r > 0.9) q = scl(q, 0.9 / r);
        ctx.set('ar', abs(q), true); if (abs(q) > 0.004) ctx.set('ath', Math.round(deg(arg(q))), true); ctx.redraw();
      } });
      fb.text(w0[0], w0[1], tx`\(w_0\)`, { dx: -13, dy: -11, anchor: 'end', small: true });
      L.legend(ctx.host, [
        { c: 'c1', label: T(tx`circles \(|z|=r\) and their images`, tx`円 \(|z|=r\) とその像`) }, { c: 'c3', label: T('rays and their images', '半直線とその像') },
        { c: 'c4', dash: true, label: T(tx`Koebe disc, radius \(F'(0)/4\)`, tx`ケーベの円板（半径 \(F'(0)/4\)）`) }, { c: 'muted', dash: true, label: T(tx`largest disc about \(w_0\) in \(\Omega\)`, tx`\(\Omega\) に入る \(w_0\) 中心の最大の円板`) },
      ]);
      // the angle between the images of the two probe curves, measured from the images themselves
      const h = 1e-5, e1 = [Math.cos(tz), Math.sin(tz)], e2 = [-Math.sin(tz), Math.cos(tz)];
      const d1 = sub(F(add(z, scl(e1, h))), F(sub(z, scl(e1, h)))), d2 = sub(F(add(z, scl(e2, h))), F(sub(z, scl(e2, h))));
      const angOut = deg(Math.acos(clamp((d1[0] * d2[0] + d1[1] * d2[1]) / (abs(d1) * abs(d2)), -1, 1)));
      const ratio = RM.d / RM.R;
      ctx.readout([
        { k: T('domain', '領域'), v: tx`\(\Omega=${Dm.tex}\)` },
        { k: tx`\(w_0=F(0)\)`, v: tx`\(${cTeX(w0)}\)`, tone: 'key' },
        { k: T(tx`conformal radius \(R=F'(0)\)`, tx`等角半径 \(R=F'(0)\)`), v: tx`\(${num(RM.R, 4)}\)`, tone: 'key' },
        { k: T(tx`distance \(d\) to \(\partial\Omega\)`, tx`\(\partial\Omega\) までの距離 \(d\)`), v: tx`\(${num(RM.d, 4)}\)` },
        { k: tx`\(d/R\)`, v: tx`\(${num(ratio, 4)}\in[\tfrac14,1]\)`, tone: 'good' },
        { k: tx`\(|F'(z)|,\ \arg F'(z)\)`, v: tx`\(${num(abs(dFz), 3)},\ ${num(deg(arg(dFz)), 1)}^\circ\)` },
        { k: T('angle of the image curves', '像の曲線のなす角'), v: tx`\(90^\circ\to${num(angOut, 2)}^\circ\)`, tone: 'good' },
      ], Math.abs(ratio - 0.25) < 1e-3
        ? T(tx`Here \(d=R/4\) exactly: the Koebe function attains the quarter bound, which is why \(\tfrac14\) cannot be improved.`, tx`ここでは \(d=R/4\) がちょうど成り立ちます。ケーベ関数は 4 分の 1 の評価で等号を達成するので、\(\tfrac14\) はこれ以上改良できません。`)
        : di >= 3
          ? T(tx`Every small square of the grid lands as a small square, turned by \(\arg F'\) and scaled by \(|F'|\). At a corner of interior angle \(\alpha\pi\) the map behaves like \((z-z_k)^{\alpha}\), so \(|F'|\to0\) there and the grid crowds in.`, tx`格子の小さな正方形は、\(\arg F'\) だけ回り \(|F'|\) 倍された小さな正方形に移ります。内角 \(\alpha\pi\) の角の近くでは写像は \((z-z_k)^{\alpha}\) のようにふるまうので、そこで \(|F'|\to0\) となり、格子が詰まっていきます。`)
          : T(tx`Every small square of the grid lands as a small square, turned by \(\arg F'\) and scaled by \(|F'|\). Points of the unit circle go to the boundary; one of them (two for the strip) goes to infinity, and the grid spreads out towards it.`, tx`格子の小さな正方形は、\(\arg F'\) だけ回り \(|F'|\) 倍された小さな正方形に移ります。単位円の点は境界へ移り、そのうち一点（帯領域では二点）は無限遠へ移るので、格子はそちらへ向かって広がっていきます。`));
    },
  };

  /* ================= 2. potential flow carried by a conformal map ================= */
  const TREL = 0.8, TMAX = 9.6, T0 = 7.2;
  // seeds of one row of particles, in zeta-coordinates. In the corner the z-plane row is an arc |z| = 2.5 across the
  // inflow half of the corner, so that it enters the view at once whatever the angle.
  function flowSeeds(fm, dense, phys) {
    const out = [];
    if (fm.mode === 0 && phys) { const Rs = Math.pow(fm.th <= PI / 2 + 1e-9 ? 1.55 : 2.5, 1 / fm.k); for (let j = 1; j <= 12; j++) { const a = PI - (j * PI) / 26; out.push([Rs * Math.cos(a), Rs * Math.sin(a)]); } return out; }
    if (fm.mode === 0) { for (let y = dense ? 0.2 : 0.3; y < 2.95; y += dense ? 0.2 : 0.3) out.push([-3.6, y]); return out; }
    const e = [Math.cos(fm.al), Math.sin(fm.al)];
    for (let s = dense ? -2.4 : -2.1; s <= (dense ? 2.41 : 2.11); s += 0.3) {
      const z = mul(e, [-3.5, s]), q = fm.inv(z); if (q) out.push(q);
    }
    return out;
  }
  function simTo(st, fm, t) {
    const sim = st.sim;
    if (t < sim.t - 1e-9) { sim.t = 0; sim.rows = []; sim.next = 0; }
    while (sim.t < t - 1e-9) {
      const dt = Math.min(0.04, t - sim.t);
      while (sim.next <= sim.t + 1e-9) { sim.rows.push({ t0: sim.next, a: flowSeeds(fm, false, false), b: flowSeeds(fm, false, true) }); sim.next += TREL; }
      for (const r of sim.rows) { r.a = r.a.map((q) => (q && abs(q) < 8 ? advance(fm, q, dt, false) : null)); r.b = r.b.map((q) => (q && abs(fm.F(q)) < 8 ? advance(fm, q, dt, true) : null)); }
      sim.t += dt;
      sim.rows = sim.rows.filter((r) => sim.t - r.t0 < (fm.mode === 0 ? 1.6 : 1) * TMAX);
    }
  }
  function drawParticles(f, pts, view, c, blocked) {
    const inView = (p) => p && finite(p) && p[0] > view.x[0] && p[0] < view.x[1] && p[1] > view.y[0] && p[1] < view.y[1];
    let run = [];
    const flush = () => { if (run.length > 1) f.line(run, { c, w: 1.6, op: 0.85, layer: 'over' }); run = []; };
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (!inView(p)) { flush(); continue; }
      if (run.length && (Math.hypot(p[0] - run[run.length - 1][0], p[1] - run[run.length - 1][1]) > 0.9 || blocked(run[run.length - 1], p))) flush();
      run.push(p); f.dot(p[0], p[1], { c, r: 2.6, layer: 'over' });
    }
    flush();
  }
  D['cm-flow'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const mode = clamp(Math.round(v.mode), 0, 1);
      const fm = flowModel(mode, { wedge: v.wedge, mux: v.mux, muy: v.muy, aoa: v.aoa, gam: v.gam });
      const VZ = mode === 0 ? { x: [-3.4, 3.4], y: [-0.35, 3.05] } : { x: [-3.2, 3.2], y: [-2.3, 2.3] };
      const Rv = fm.th <= PI / 2 + 1e-9 ? 1.4 : 2.3, VW = mode === 0 ? { x: [-Rv, Rv], y: [-Rv, Rv] } : { x: [-3.4, 3.4], y: [-2.3, 2.3] };
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1), cap2 = L.h('p', 'lab-cap', c2);
      if (mode === 0) {
        L.setText(cap1, T(tx`The \(\zeta\)-plane: uniform flow \(W=\zeta\) over a wall, the upper half-plane. Streamlines are the lines \(\operatorname{Im}\zeta=\text{const}\).`, tx`\(\zeta\) 平面です。壁の上の一様流 \(W=\zeta\) で、領域は上半平面です。流線は直線 \(\operatorname{Im}\zeta=\text{一定}\) です。`));
        L.setText(cap2, T(tx`The \(z\)-plane: \(z=\zeta^{\theta/\pi}\) opens the half-plane into a corner of angle \(\theta=${Math.round(v.wedge)}^\circ\), and the same streamlines become the flow in the corner. Drag the gold point on the wall.`, tx`\(z\) 平面です。\(z=\zeta^{\theta/\pi}\) は上半平面を角度 \(\theta=${Math.round(v.wedge)}^\circ\) の角に開き、同じ流線が角の中の流れになります。壁の上の金色の点をドラッグできます。`));
      } else {
        L.setText(cap1, T(tx`The \(\zeta\)-plane: flow past a circle through \(\zeta=1\) with circulation \(\Gamma\). Shading is the speed \(|W'(\zeta)|\). Drag the center \(\mu\).`, tx`\(\zeta\) 平面です。\(\zeta=1\) を通る円を過ぎる、循環 \(\Gamma\) をもつ流れです。濃淡は速さ \(|W'(\zeta)|\) です。中心 \(\mu\) をドラッグできます。`));
        L.setText(cap2, T(tx`The \(z\)-plane: the Joukowski map \(z=\zeta+1/\zeta\) turns the circle into an airfoil and carries the streamlines with it. Speeds are divided by \(|dz/d\zeta|\).`, tx`\(z\) 平面です。ジューコフスキー写像 \(z=\zeta+1/\zeta\) は円を翼形に変え、流線も一緒に運びます。速さは \(|dz/d\zeta|\) で割られます。`));
      }
      const fz = L.fig(c1, { x: VZ.x, y: VZ.y, equal: true, maxH: 380, xlabel: tx`\(\operatorname{Re}\zeta\)`, ylabel: tx`\(\operatorname{Im}\zeta\)` });
      const fw = L.fig(c2, { x: VW.x, y: VW.y, equal: true, maxH: 380, xlabel: tx`\(\operatorname{Re}z\)`, ylabel: tx`\(\operatorname{Im}z\)` });
      const SMAX = mode === 0 ? 2.4 * Math.max(1, PI / fm.th) : 2.4;
      fz.raster((x, y) => (fm.inBody([x, y]) ? 0 : Math.min(1, abs(fm.dW([x, y])) / SMAX)), { cmap: 'seq', res: 3 });
      fw.raster((x, y) => { const q = fm.inv([x, y]); if (!q || fm.inBody(q)) return 0; const s = speedZ(fm, q); return Number.isFinite(s) ? Math.min(1, s / SMAX) : 1; }, { cmap: 'seq', res: 3 });
      const boxZ = [VZ.x[0] - 2, VZ.x[1] + 2, VZ.y[0] - 2, VZ.y[1] + 2], boxW = [VW.x[0] - 3, VW.x[1] + 3, VW.y[0] - 3, VW.y[1] + 3];
      const sline = { c: 'ink', w: 1.05, op: 0.55 };
      if (mode === 0) {
        for (let y = 0.25; y < 3; y += 0.25) { const pts = L.sample(-6, 6, 260, (x) => [x, y]); fz.line(pts, sline); drawImage(fw, pts.map(fm.F), boxW, sline); }
        fz.rect(VZ.x[0] - 1, VZ.y[0] - 1, VZ.x[1] - VZ.x[0] + 2, 1 - VZ.y[0], { c: 'muted', fill: 'muted', fo: 0.35, nostroke: true });
        fz.seg([VZ.x[0] - 1, 0], [VZ.x[1] + 1, 0], { c: 'ink', w: 2.6 });
        const th = fm.th;
        if (th < TAU - 1e-6) fw.poly([[0, 0], ...L.seq(61, (i) => { const a = th + ((TAU - th) * i) / 60; return [5 * Math.cos(a), 5 * Math.sin(a)]; })], { c: 'muted', fill: 'muted', fo: 0.35, nostroke: true });
        fw.seg([0, 0], [5, 0], { c: 'ink', w: 2.6 }); fw.seg([0, 0], [5 * Math.cos(th), 5 * Math.sin(th)], { c: 'ink', w: 2.6 });
        fw.dot(0, 0, { c: 'ink', r: 3.5 });
        const hp = [0.76 * Rv * Math.cos(th), 0.76 * Rv * Math.sin(th)];
        fw.handle(hp[0], hp[1], { c: 'hl', label: T('the wall of the corner', '角の壁'), onDrag: (x, y) => { let a = Math.atan2(y, x); if (a <= 0.02) a += TAU; ctx.set('wedge', clamp(Math.round(deg(a) / 5) * 5, 30, 360)); } });
      } else {
        const seeds = flowSeeds(fm, true), box = [-4.5, 4.5, -3.5, 3.5];
        for (const q of seeds) { const pts = trace(fm, q, 1, box); fz.line(pts, sline); drawImage(fw, pts.map(jouk), boxW, sline); }
        // the dividing streamlines through the stagnation points
        const ea = [Math.cos(fm.al), Math.sin(fm.al)], dot = (p) => (p[0] - fm.mu[0]) * ea[0] + (p[1] - fm.mu[1]) * ea[1];
        const [front, rear] = [...fm.stag].sort((p, q) => dot(p) - dot(q));
        for (const [s, dir] of [[front, -1], [rear, 1]]) {
          const off = add(fm.mu, scl(sub(s, fm.mu), 1.004)), pts = trace(fm, off, dir, box, 500, 0.025);
          const o = { c: 'c2', w: 2.2, op: 0.95 }; fz.line(pts, o); drawImage(fw, pts.map(jouk), boxW, o);
        }
        fz.poly(fm.circ, { c: 'ink', fill: 'muted', fo: 0.55, w: 2 });
        fw.poly(fm.foil, { c: 'ink', fill: 'muted', fo: 0.55, w: 2 });
        for (const s of [front, rear]) { fz.dot(s[0], s[1], { c: 'c2', r: 4.5 }); const w = jouk(s); fw.dot(w[0], w[1], { c: 'c2', r: 4.5 }); }
        fz.dot(1, 0, { c: 'ink', r: 3 }); fz.dot(-1, 0, { c: 'ink', r: 2.5, hollow: true });
        fz.text(1, 0, tx`\(1\)`, { dx: 8, dy: 16, anchor: 'start', small: true });
        fz.handle(fm.mu[0], fm.mu[1], { c: 'hl', label: T('the center of the circle', '円の中心'), bounds: [-0.3, 0, -0.25, 0.25], onDrag: (x, y) => { ctx.set('mux', Math.round(x * 100) / 100, true); ctx.set('muy', Math.round(y * 100) / 100); } });
        fz.text(fm.mu[0], fm.mu[1], tx`\(\mu\)`, { dx: -12, dy: 16, small: true });
      }
      L.legend(ctx.host, [
        { c: 'ink', label: T('streamlines', '流線') },
        ...(mode === 1 ? [{ c: 'c2', label: T('dividing streamlines and stagnation points', '分岐流線とよどみ点') }] : []),
        { c: 'c2', kind: 'dot', label: T('marked fluid particles, released in rows', '列にして放した流体粒子の目印') },
        { c: 'c1', kind: 'fill', label: T('speed (darker is faster)', '速さ（濃いほど速い）') },
      ]);
      // particles: one set moves with the zeta-flow, the other with the true z-flow
      st.sim = { t: 0, rows: [], next: 0 };
      const draw = () => {
        fz.clear('over'); fw.clear('over');
        const cuts = (inside) => (p, q) => [0.25, 0.5, 0.75].some((t) => inside([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]));
        const inZ = cuts((x) => fm.inBody(x)), inW = cuts((x) => { const q = fm.inv(x); return !q || fm.inBody(q); });
        for (const r of st.sim.rows) { drawParticles(fz, r.a, VZ, 'c2', inZ); drawParticles(fw, r.b.map((q) => q && fm.F(q)), VW, 'c2', inW); }
      };
      st.anim = L.animator(ctx.host, (dt, t) => { simTo(st, fm, t); draw(); return true; }, { initialT: T0, playLabel: T('Release the particles', '粒子を流す') });
      if (mode === 0) {
        const n = PI / fm.th, e = n - 1;
        ctx.readout([
          { k: T(tx`corner angle \(\theta\)`, tx`角の角度 \(\theta\)`), v: tx`\(${Math.round(v.wedge)}^\circ\)` },
          { k: T('complex potential', '複素速度ポテンシャル'), v: tx`\(W=z^{\pi/\theta}=z^{${num(n, 3)}}\)`, tone: 'key' },
          { k: T('speed', '速さ'), v: tx`\(|W'(z)|=${num(n, 3)}\,r^{${num(e, 3)}}\)` },
          { k: T(tx`speed at \(r=0.5\)`, tx`\(r=0.5\) での速さ`), v: tx`\(${num(n * 0.5 ** e, 3)}\)` },
          { k: T('at the corner', '角では'), v: Math.abs(e) < 1e-9 ? T('speed 1 (a flat wall)', '速さ 1（平らな壁）') : e > 0 ? T('speed 0: a stagnation point', '速さ 0：よどみ点') : T(tx`speed \(\to\infty\)`, tx`速さ \(\to\infty\)`), tone: e < -1e-9 ? 'warn' : 'good' },
        ], e > 1e-9 ? T(tx`In a concave corner the map \(\zeta^{\theta/\pi}\) has \(|dz/d\zeta|\to\infty\) at the vertex, so the fluid there slows to rest.`, tx`へこんだ角では写像 \(\zeta^{\theta/\pi}\) の \(|dz/d\zeta|\) が頂点で \(\infty\) になるので、そこで流体は止まります。`)
          : Math.abs(e) < 1e-9 ? T(tx`At \(\theta=180^\circ\) the map is the identity and the flow is uniform: no corner, no change of speed.`, tx`\(\theta=180^\circ\) では写像は恒等写像で、流れは一様です。角はなく、速さも変わりません。`)
          : T(tx`Round a convex corner \(|dz/d\zeta|\to0\) at the vertex, so the ideal speed there is infinite; real fluid separates instead.`, tx`出っ張った角のまわりでは頂点で \(|dz/d\zeta|\to0\) となるので、理想流体の速さはそこで無限大になります。実際の流体はそこで剥離します。`));
      } else {
        const kut = Math.abs(v.gam - 1) < 1e-9;
        ctx.readout([
          { k: T(tx`circle: \(\mu\), \(\rho=|1-\mu|\)`, tx`円：\(\mu\)、\(\rho=|1-\mu|\)`), v: tx`\(${cTeX(fm.mu, 2)},\ ${num(fm.rho, 3)}\)` },
          { k: T(tx`Kutta circulation \(\Gamma_K\)`, tx`クッタの循環 \(\Gamma_K\)`), v: tx`\(${num(fm.GK, 3)}\)` },
          { k: tx`\(\Gamma\)`, v: tx`\(${num(fm.G, 3)}=${num(v.gam, 2)}\,\Gamma_K\)`, tone: kut ? 'good' : 'warn' },
          { k: T(tx`chord \(c\)`, tx`翼弦 \(c\)`), v: tx`\(${num(fm.chord, 3)}\)` },
          { k: T(tx`lift coefficient \(C_L=2\Gamma/Uc\)`, tx`揚力係数 \(C_L=2\Gamma/Uc\)`), v: tx`\(${num(fm.CL, 3)}\)`, tone: 'key' },
          { k: T('speed at the trailing edge', '後縁での速さ'), v: kut ? T('finite', '有限') : tx`\(\infty\)`, tone: kut ? 'good' : 'warn' },
        ], kut ? T(tx`With \(\Gamma=\Gamma_K\) the rear stagnation point sits at \(\zeta=1\), where \(dz/d\zeta=0\): the flow leaves the sharp trailing edge smoothly (the Kutta condition).`, tx`\(\Gamma=\Gamma_K\) のとき後ろのよどみ点は \(dz/d\zeta=0\) となる \(\zeta=1\) にあり、流れは鋭い後縁から滑らかに離れます（クッタ条件）。`)
          : T(tx`The rear stagnation point is not at \(\zeta=1\), so the flow must turn round the sharp trailing edge, where \(dz/d\zeta=0\) makes the ideal speed infinite.`, tx`後ろのよどみ点が \(\zeta=1\) にないので、流れは鋭い後縁を回り込まなければなりません。そこでは \(dz/d\zeta=0\) なので、理想流体の速さは無限大になります。`));
      }
    },
  };

  /* ================= 3. analytic continuation by a chain of discs (3D) ================= */
  const HL = 0.75 / PI, HP = 0.95, HQ = 0.42, NPOOL = 44;
  // the height of the lifted point: Im of the continued value (scaled), or log(1 + |f|) for the lacunary series
  const liftH = (kind, w) => (kind === 0 ? w[1] * HL : kind === 3 ? HQ * Math.log1p(abs(w)) : w[1] * HP);
  // the path as a dense list of [z, w] with w continued continuously along it
  function pathLift(C) {
    const out = [];
    if (C.kind === 3) { const u = [Math.cos(C.Th), Math.sin(C.Th)], r1 = Math.min(C.rad, 0.995); for (let i = 0; i <= 160; i++) { const z = scl(u, (r1 * i) / 160); out.push([z, lacunary(z)]); } return out; }
    const p = KIND[C.kind].p, N = Math.max(40, Math.ceil(Math.abs(C.Th) / 0.03));
    for (let i = 0; i <= N; i++) {
      const t = i / N, r = Math.pow(C.rad, t), th = C.Th * t, z = Math.abs(C.Th) < 1e-12 ? [1 + (C.rad - 1) * t, 0] : [r * Math.cos(th), r * Math.sin(th)];
      const rr = abs(z), aa = Math.abs(C.Th) < 1e-12 ? 0 : th;
      out.push([z, C.kind === 0 ? [Math.log(rr), aa] : [Math.pow(rr, p) * Math.cos(p * aa), Math.pow(rr, p) * Math.sin(p * aa)]]);
    }
    return out;
  }
  const unwrapTo = (prev, a) => { while (a - prev > PI) a -= TAU; while (a - prev < -PI) a += TAU; return a; };
  function chainPanel(ctx, st, host, C) {
    host.replaceChildren();
    const f = L.fig(host, { x: [-2.3, 2.3], y: [-2.3, 2.3], equal: true, maxH: 420, xlabel: tx`\(\operatorname{Re}z\)`, ylabel: tx`\(\operatorname{Im}z\)` });
    if (C.kind === 3) f.circle(0, 0, 1, { c: 'c2', w: 3, dash: '6 4' });
    C.discs.forEach((d, k) => { f.circle(d.c[0], d.c[1], d.R, { c: 'c1', fill: 'c1', fo: 0.045, w: 1.3, op: 0.8, layer: 'under' }); f.dot(d.c[0], d.c[1], { c: 'c1', r: k === 0 ? 4 : 3 }); });
    const pts = pathLift(C).map((q) => q[0]);
    f.line(pts, { c: 'hl', w: 2.8 });
    if (C.broken >= 0 && C.nextC) { const c = C.discs[C.discs.length - 1].c; f.seg(c, C.nextC, { c: 'c2', w: 2, dash: '4 3' }); f.dot(C.nextC[0], C.nextC[1], { c: 'c2', r: 5 }); }
    if (C.kind !== 3) { f.dot(0, 0, { c: 'ink', r: 4 }); f.text(0, 0, tx`\(0\)`, { dx: -10, dy: 15, small: true }); }
    const s0 = C.kind === 3 ? [0, 0] : [1, 0]; f.dot(s0[0], s0[1], { c: 'ink', r: 3.5, hollow: true });
    const e = C.kind === 3 ? scl([Math.cos(C.Th), Math.sin(C.Th)], C.rad) : C.end;
    f.handle(e[0], e[1], { c: 'hl', label: T('the end of the path', '道の終点'), onDrag: (x, y) => {
      const r = clamp(Math.hypot(x, y), 0.3, 2), a = unwrapTo(st.cur.Th, Math.atan2(y, x));
      st.cur.Th = a; ctx.set('rad', Math.round(r * 20) / 20, true); ctx.set('ang', clamp(Math.round(deg(a) / 5) * 5, -360, 720));
    } });
  }
  function liftPanel(host, C) {
    host.replaceChildren();
    const vals = C.discs.map((d) => d.val);
    if (C.kind === 0) {
      const ys = vals.map((w) => w[1]), y0 = Math.min(-PI, ...ys) - 0.6, y1 = Math.max(PI, ...ys) + 0.6;
      const f = L.fig(host, { x: [-1.6, 1.4], y: [y0, y1], aspect: 0.9, maxH: 420, xlabel: tx`\(\operatorname{Re}w=\ln|z|\)`, ylabel: tx`\(\operatorname{Im}w\)` });
      for (let k = Math.ceil((y0 - PI) / TAU); k <= Math.floor((y1 + PI) / TAU); k++) f.rect(-1.6, -PI + TAU * k, 3, TAU, { c: k % 2 ? 'c3' : 'c1', fill: k % 2 ? 'c3' : 'c1', fo: 0.07, nostroke: true, layer: 'under' });
      f.line(pathLift(C).map((q) => q[1]), { c: 'hl', w: 2.6 });
      vals.forEach((w) => f.dot(w[0], w[1], { c: 'c1', r: 3.5 }));
    } else {
      const f = L.fig(host, { x: [-1.6, 1.6], y: [-1.6, 1.6], equal: true, maxH: 420, xlabel: tx`\(\operatorname{Re}w\)`, ylabel: tx`\(\operatorname{Im}w\)` });
      f.line(pathLift(C).map((q) => q[1]), { c: 'hl', w: 2.6 });
      vals.forEach((w) => f.dot(w[0], w[1], { c: 'c1', r: 3.5 }));
    }
  }
  D['cm-continuation'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const kind = clamp(Math.round(v.fn), 0, 3), C = chain(kind, v.ang, v.rad, v.step);
      st.cur = { kind, C, Th: C.Th };
      const K = KIND[kind];
      L.setText(st.cap1, kind === 3
        ? T(tx`The graph of \(\log(1+|f|)\) for \(f=\sum_k z^{2^k}\) (first seven terms), colored by \(\arg f\). Each disc of the chain is lifted onto the graph.`, tx`\(f=\sum_k z^{2^k}\)（最初の 7 項）について \(\log(1+|f|)\) のグラフを描き、\(\arg f\) で色をつけています。鎖の各円板をグラフの上に持ち上げています。`)
        : T(tx`The Riemann surface of \(${K.tex}\), drawn as the graph of \(\operatorname{Im}w\) over the \(z\)-plane, one color per sheet. Each disc of the chain, lifted by its own power series, is a patch of the surface. Drag the gold end point.`, tx`\(${K.tex}\) のリーマン面を、\(z\) 平面の上の \(\operatorname{Im}w\) のグラフとして、シートごとに色を変えて描いています。鎖の各円板は、それぞれのべき級数で持ち上げると面の一片になります。金色の終点をドラッグできます。`));
      L.setText(st.cap2, kind === 3
        ? T(tx`The chain in the \(z\)-plane. Every point of \(|z|=1\) is singular, so the disc at \(c\) has radius exactly \(1-|c|\) and the chain cannot cross the circle.`, tx`\(z\) 平面の鎖です。\(|z|=1\) のすべての点が特異点なので、\(c\) での円板の半径はちょうど \(1-|c|\) で、鎖は円を越えられません。`)
        : T(tx`The chain in the \(z\)-plane, from \(z=1\). The disc at \(c\) has radius \(|c|\), the distance to the branch point \(0\); each next center must lie inside the current disc.`, tx`\(z=1\) から始まる \(z\) 平面の鎖です。\(c\) での円板の半径は分岐点 \(0\) までの距離 \(|c|\) で、次の中心はいまの円板の内側になければなりません。`));
      chainPanel(ctx, st, st.g2, C);
      st.leg.replaceChildren();
      L.legend(st.leg, [
        { c: 'c1', label: T('discs of convergence and their centers', '収束円板とその中心') }, { c: 'hl', label: T('the path and its lift', '道とその持ち上げ') },
        ...(C.broken >= 0 ? [{ c: 'c2', dash: true, label: T('a next center not inside the disc of convergence', '収束円板の内側にない次の中心') }] : []),
        ...(kind === 3 ? [{ c: 'c2', dash: true, label: T(tx`the natural boundary \(|z|=1\)`, tx`自然境界 \(|z|=1\)`) }] : []),
      ]);
      // readout
      if (kind === 3) {
        const last = C.discs[C.discs.length - 1];
        ctx.readout([
          { k: T('discs', '円板の数'), v: tx`\(${C.discs.length}\)` },
          { k: T(tx`last center \(|c|\)`, tx`最後の中心 \(|c|\)`), v: tx`\(${num(abs(last.c), 6)}\)` },
          { k: T(tx`its radius \(1-|c|\)`, tx`その半径 \(1-|c|\)`), v: tx`\(${num(last.R, 6)}\)`, tone: 'key' },
          { k: tx`\(f(c)\)`, v: tx`\(${cTeX(last.val, 3)}\)` },
          { k: T('end point reached', '終点に到達'), v: C.reached ? T('yes', 'はい') : T('never', '決して届きません'), tone: C.reached ? 'good' : 'warn' },
        ], C.reached ? T(tx`Inside the unit disc the chain reaches any point; the radii shrink only as the centers approach \(|z|=1\).`, tx`単位円板の内側なら、鎖はどの点にも届きます。中心が \(|z|=1\) に近づくほど半径は小さくなります。`)
          : T(tx`The radii halve at every step, \(1-|c_k|=2^{-k}\), so the centers pile up against \(|z|=1\). By Hadamard's gap theorem no element of \(f\) extends past any point of the circle: \(f\) cannot be continued at all.`, tx`半径は一歩ごとに半分になり、\(1-|c_k|=2^{-k}\) なので、中心は \(|z|=1\) に積み重なっていきます。アダマールの間隙定理により、\(f\) のどの要素も円のどの点も越えて延びません。\(f\) はまったく接続できないのです。`));
      } else {
        const stepDeg = C.K ? deg(Math.abs(C.Th) / C.K) : 0;
        const diff = sub(C.val, C.principal);
        const change = kind === 0 ? tx`\(${C.sheet === 0 ? '0' : `${C.sheet === 1 ? '' : C.sheet === -1 ? '-' : C.sheet}2\pi i`}\)` : tx`\(\times\,e^{2\pi i\cdot${C.sheet}/${kind === 1 ? 2 : 3}}\)`;
        const items = [
          { k: T('discs', '円板の数'), v: tx`\(${C.discs.length}\)` + (C.K ? T(tx`, step \(${num(stepDeg, 1)}^\circ\)`, tx`、刻み \(${num(stepDeg, 1)}^\circ\)`) : '') },
          { k: T(tx`largest \(|h|/|c|\)`, tx`最大の \(|h|/|c|\)`), v: tx`\(${num(C.maxRatio, 3)}\)`, tone: C.reached ? 'good' : 'warn' },
        ];
        if (C.reached) items.push(
          { k: T('terms summed per step', '一歩で足した項数'), v: tx`\(\le ${C.terms}\)` },
          { k: T('continued value', '接続した値'), v: tx`\(${cTeX(C.val, 4)}\)`, tone: 'key' },
          { k: T('principal value at the end', '終点での主値'), v: tx`\(${cTeX(C.principal, 4)}\)` },
          { k: T('change from the principal value', '主値からの変化'), v: change, tone: Math.abs(diff[0]) + Math.abs(diff[1]) < 1e-9 ? 'good' : 'warn' },
        );
        else items.push({ k: T('the chain', '鎖'), v: T(tx`breaks after disc \(${C.broken + 1}\)`, tx`円板 \(${C.broken + 1}\) の後で切れます`), tone: 'warn' });
        ctx.readout(items, !C.reached
          ? T(tx`The next center is at distance \(|h|\ge|c|\) from the current one, so it is not inside the open disc of convergence (strictly outside, the series diverges). The continuation along the path still exists; the discs are just too far apart. On a circle \(|z|=r\) the step must stay below \(60^\circ\).`, tx`次の中心は今の中心から \(|h|\ge|c|\) だけ離れていて、開いた収束円板の内側にありません（円板の真に外側では級数は発散します）。道に沿った接続そのものは存在し、円板の間隔が広すぎるだけです。円 \(|z|=r\) の上では、刻みは \(60^\circ\) より小さくなければなりません。`)
          : kind === 0 ? T(tx`Each turn round \(0\) adds \(2\pi i\): the sum of the series knows nothing of a branch cut, it simply keeps going up the helicoid.`, tx`\(0\) を一回まわるごとに \(2\pi i\) が加わります。級数の和は切れ目のことを何も知らず、ただらせん面をのぼり続けます。`)
            : T(tx`Each turn round \(0\) multiplies the value by \(e^{2\pi i p}\); after ${kind === 1 ? 'two' : 'three'} turns the chain is back on the first sheet.`, tx`\(0\) を一回まわるごとに値は \(e^{2\pi i p}\) 倍になり、${kind === 1 ? '2' : '3'} 回まわると鎖は最初のシートに戻ります。`));
      }
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.78, maxH: 520, camera: [5.4, -5.6, 2.7], target: [0, 0, 0.45], fov: 34,
        label: T('The Riemann surface in 3D. Drag to turn the view; drag the gold sphere to move the end of the path.', '3D のリーマン面。ドラッグで視点が回り、金色の球をドラッグすると道の終点が動きます。'),
        init(S) {
          st.flat = false; const THREE = S.THREE;
          const sheetCol = (k, q) => S.colour(['c1', 'c3', 'c4'][((k % q) + q) % q]);
          st.surf = [
            S.surface((u, w) => [0, 0, 0], { u: [0.05, 2.25], v: [0, 1], nu: 36, nv: 200, colour: () => sheetCol(0, 3), rough: 0.5, coat: 0.3, opacity: 0.88 }),
            S.surface((r, t) => [r * Math.cos(t), r * Math.sin(t), HP * Math.sqrt(r) * Math.sin(t / 2)], { u: [0.02, 2.25], v: [0, 4 * PI], nu: 34, nv: 200, rough: 0.5, coat: 0.3, opacity: 0.88, colour: (r, t) => sheetCol(Math.floor((t + PI) / TAU), 2) }),
            S.surface((r, t) => [r * Math.cos(t), r * Math.sin(t), HP * Math.cbrt(r) * Math.sin(t / 3)], { u: [0.02, 2.25], v: [0, 6 * PI], nu: 34, nv: 288, rough: 0.5, coat: 0.3, opacity: 0.88, colour: (r, t) => sheetCol(Math.floor((t + PI) / TAU), 3) }),
            S.surface((r, t) => { const w = lacunary([r * Math.cos(t), r * Math.sin(t)], 7); return [r * Math.cos(t), r * Math.sin(t), HQ * Math.log1p(abs(w))]; }, { u: [0, 0.995], v: [0, TAU], nu: 90, nv: 420, rough: 0.5, coat: 0.3, opacity: 0.88,
              colour: (r, t) => { const w = lacunary([r * Math.cos(t), r * Math.sin(t)], 7); return S.cmap.phase(arg(w), abs(w)); } }),
          ];
          st.axis = S.lines([[[0, 0, -1.6], [0, 0, 2.6]]], { c: 'ink', opacity: 0.5, w: 1.4 });
          st.rims = L.seq(NPOOL, () => S.polyline([[0, 0, 0], [0, 0, 0]], { c: 'c1', w: 2.6, opacity: 1 }));
          st.path = S.tube([[1, 0, 0], [1.01, 0, 0]], { r: 0.022, c: 'hl', glow: 0.25 });
          st.ctrs = S.points([[1, 0, 0]], { c: 'c1', r: 0.04, max: NPOOL });
          st.bad = S.sphere([0, 0, 0], 0.06, { c: 'c2' });
          st.unit = S.polyline(L.seq(181, (i) => [Math.cos((TAU * i) / 180), Math.sin((TAU * i) / 180), 0]), { c: 'c2', w: 3, opacity: 0.9 });
          st.hdl = S.handle([1, 0, 0], { c: 'hl', r: 0.09, plane: [[0, 0, 1], [0, 0, 0]], onDrag: (q) => {
            const r = clamp(Math.hypot(q.x, q.y), 0.3, 2), a = unwrapTo(st.cur.Th, Math.atan2(q.y, q.x));
            st.cur.Th = a; ctx.set('rad', Math.round(r * 20) / 20, true); ctx.set('ang', clamp(Math.round(deg(a) / 5) * 5, -360, 720));
            return st.endP;
          } });
          S.fitStage();
        },
        update(S) {
          const { kind: kd, C: Cc } = st.cur;
          st.surf.forEach((m, i) => { m.visible = i === kd; });
          if (st.lastKind !== kd && (st.lastKind === 3 || kd === 3)) S.look(kd === 3 ? [2.5, -2.7, 1.9] : [5.4, -5.6, 2.7], kd === 3 ? [0, 0, 0.25] : [0, 0, 0.45], true);
          st.lastKind = kd;
          if (kd === 0) {
            const lo = Math.min(0, Cc.Th) - 0.8 * PI, hi = Math.max(0, Cc.Th) + 0.8 * PI;
            st.surf[0].update((r, s) => { const t = lo + (hi - lo) * s; return [r * Math.cos(t), r * Math.sin(t), t * HL]; }, (r, s) => S.colour(['c1', 'c3', 'c4'][(((Math.floor((lo + (hi - lo) * s + PI) / TAU)) % 3) + 3) % 3]));
          }
          st.axis.visible = kd !== 3; st.unit.visible = kd === 3;
          const lifted = pathLift(Cc).map(([z, w]) => [z[0], z[1], liftH(kd, w) + 0.02]);
          st.path.update(lifted);
          const disc = Cc.discs;
          st.rims.forEach((ln, k) => {
            if (k >= disc.length) { ln.visible = false; return; }
            const d = disc[k], pts = L.seq(97, (i) => {
              const z = add(d.c, [0.97 * d.R * Math.cos((TAU * i) / 96), 0.97 * d.R * Math.sin((TAU * i) / 96)]);
              const w = kd === 3 ? lacunary(z, 7) : elementAt(kd, d.c, d.val, z);
              return [z[0], z[1], liftH(kd, w) + 0.035];
            });
            ln.update(pts); ln.visible = true;
          });
          st.ctrs.update(disc.map((d) => [d.c[0], d.c[1], liftH(kd, kd === 3 ? lacunary(d.c, 7) : d.val) + 0.02]));
          st.bad.visible = Cc.broken >= 0 && !!Cc.nextC;
          if (st.bad.visible) {
            // the lift of the unreachable center, continued along the path itself
            const nc = Cc.nextC, s = Cc.K ? (Cc.broken + 1) / Cc.K : 1, th = Cc.Th * s, r = abs(nc), p = KIND[kd].p;
            const w = kd === 0 ? [Math.log(r), th] : [Math.pow(r, p) * Math.cos(p * th), Math.pow(r, p) * Math.sin(p * th)];
            st.bad.at([nc[0], nc[1], liftH(kd, w) + 0.02]);
          }
          st.endP = lifted[lifted.length - 1];
          st.hdl.setPlane([0, 0, 1], [0, 0, st.endP[2]]); st.hdl.at(st.endP);
          S.invalidate();
        },
        fallback() { st.flat = true; liftPanel(st.v3, C); L.setText(st.cap1, T(tx`The continued values \(w\) at the centers of the discs (the 3D view is not available here), with the lifted path in gold.`, tx`円板の中心で接続した値 \(w\) です（ここでは 3D 表示が使えません）。持ち上げた道を金色で描いています。`)); },
      });
      if (st.flat) { liftPanel(st.v3, C); L.setText(st.cap1, T(tx`The continued values \(w\) at the centers of the discs (the 3D view is not available here), with the lifted path in gold.`, tx`円板の中心で接続した値 \(w\) です（ここでは 3D 表示が使えません）。持ち上げた道を金色で描いています。`)); }
    },
  };
})();
