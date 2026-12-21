'use strict';
(() => {
  const L = window.Lab, T = L.T, clamp = L.clamp, tx = String.raw;
  const D = (window.LabDefs = window.LabDefs || {});
  const PI = Math.PI, TAU = 2 * PI;
  const nt = (x, d = 3) => (Math.abs(x) < 0.5 * 10 ** -d ? (0).toFixed(d) : x.toFixed(d));

  /* ================= 1. Baire category ================= */
  // f: the natural cubic spline through six knots at x = 0, 0.2, ..., 1
  const KX = [0, 0.2, 0.4, 0.6, 0.8, 1];
  function spline(ys) {
    const n = KX.length - 1, h = 0.2, a = ys.slice(), alpha = new Array(n + 1).fill(0), l = new Array(n + 1).fill(1), mu = new Array(n + 1).fill(0), z = new Array(n + 1).fill(0), c = new Array(n + 1).fill(0), b = new Array(n).fill(0), d = new Array(n).fill(0);
    for (let i = 1; i < n; i++) alpha[i] = (3 / h) * (a[i + 1] - a[i]) - (3 / h) * (a[i] - a[i - 1]);
    for (let i = 1; i < n; i++) { l[i] = 4 * h - h * mu[i - 1]; mu[i] = h / l[i]; z[i] = (alpha[i] - h * z[i - 1]) / l[i]; }
    for (let j = n - 1; j >= 0; j--) { c[j] = z[j] - mu[j] * c[j + 1]; b[j] = (a[j + 1] - a[j]) / h - (h * (c[j + 1] + 2 * c[j])) / 3; d[j] = (c[j + 1] - c[j]) / (3 * h); }
    const f = (x) => { const j = clamp(Math.floor(x / h), 0, n - 1), u = x - KX[j]; return a[j] + b[j] * u + c[j] * u * u + d[j] * u * u * u; };
    const fp = (x) => { const j = clamp(Math.floor(x / h), 0, n - 1), u = x - KX[j]; return b[j] + 2 * c[j] * u + 3 * d[j] * u * u; };
    return { f, fp };
  }
  // the triangle wave of amplitude A and period P (slopes +-4A/P), zero at x = 0
  const tri = (x, A, P) => { const u = (((x / P) % 1) + 1) % 1; return A * (u < 0.25 ? 4 * u : u < 0.75 ? 2 - 4 * u : 4 * u - 4); };
  // E_n = {f : some x has |f(x + h) - f(x)| <= n|h| for all h}. Given f, eps and n, build g with ||g - f|| < eps and g outside E_n:
  // p = the piecewise linear interpolant of f within eps/2, plus a triangle wave of amplitude 0.45 eps steep enough to beat n.
  function escape(ys, eps, n) {
    const S = spline(ys);
    let M = 4, err = Infinity, Lp = 0;
    const lin = (m) => (x) => { const j = clamp(Math.floor(x * m), 0, m - 1), x0 = j / m, x1 = (j + 1) / m; return S.f(x0) + ((S.f(x1) - S.f(x0)) * (x - x0)) / (x1 - x0); };
    for (; M <= 4096; M *= 2) { const p = lin(M); err = 0; for (let i = 0; i <= 2000; i++) { const x = i / 2000; err = Math.max(err, Math.abs(p(x) - S.f(x))); } if (err <= eps / 2) break; }
    const p = lin(M); for (let j = 0; j < M; j++) Lp = Math.max(Lp, Math.abs(S.f((j + 1) / M) - S.f(j / M)) * M);
    const A = 0.45 * eps, P0 = (2 * A) / (n + Lp), K = Math.ceil(1 / P0), P = 1 / K; // slope 4A/P >= 2(n + Lp)
    const g = (x) => p(x) + tri(x, A, P);
    let Lf = 0; for (let i = 0; i <= 2000; i++) Lf = Math.max(Lf, Math.abs(S.fp(i / 2000)));
    return { S, p, g, A, P, M, Lp, Lf, pErr: err };
  }
  // the smallest over x of the largest difference quotient at scale delta = P/8 (one side of x is always free of corners)
  function escapeQuotient(E, N = 4000) {
    const del = E.P / 8, qs = [];
    let mn = Infinity;
    for (let i = 0; i <= N; i++) {
      const x = i / N, a = x + del <= 1 ? Math.abs(E.g(x + del) - E.g(x)) / del : 0, b = x - del >= 0 ? Math.abs(E.g(x) - E.g(x - del)) / del : 0, q = Math.max(a, b);
      qs.push(q); mn = Math.min(mn, q);
    }
    return { qs, min: mn, del };
  }
  const supDist = (u, v, N = 6000) => { let m = 0; for (let i = 0; i <= N; i++) { const x = i / N; m = Math.max(m, Math.abs(u(x) - v(x))); } return m; };
  // the Baire argument on [0, 1]: F_k = fractions p/q with q <= 2^k (finite, closed, nowhere dense); I_k is the middle third
  // of the gap of F_k inside I_{k-1} that holds the midpoint of I_{k-1}. The limit point lies in no F_k: it is irrational.
  function fracs(k) { const s = new Set(), out = []; for (let q = 1; q <= k; q++) for (let p = 0; p <= q; p++) { const v = p / q, key = v.toFixed(12); if (!s.has(key)) { s.add(key); out.push({ v, p, q }); } } return out.sort((a, b) => a.v - b.v); }
  function nested(K = 8, I0 = [0, 1]) {
    const I = [I0];
    for (let k = 1; k <= K; k++) {
      const [a, b] = I[k - 1], m = (a + b) / 2, pts = fracs(2 ** k).map((o) => o.v).filter((v) => v > a && v < b);
      // the gap of F_k containing the midpoint; if the midpoint itself is in F_k, the gap just left of it
      const hit = pts.some((v) => Math.abs(v - m) < 1e-14);
      let lo = a, hi = hit ? m : b;
      for (const v of pts) { if (v < m - 1e-14) lo = Math.max(lo, v); if (!hit && v > m) hi = Math.min(hi, v); }
      I.push([lo + (hi - lo) / 3, hi - (hi - lo) / 3]);
    }
    return I;
  }

  /* ================= 2. uniform boundedness: Lebesgue constants ================= */
  const dirichlet = (n, t) => { const s = Math.sin(t / 2); return Math.abs(s) < 1e-12 ? 2 * n + 1 : Math.sin((n + 0.5) * t) / s; };
  // L_n = (1/2 pi) int_{-pi}^{pi} |D_n(t)| dt, integrated exactly between the zeros t = 2 pi j/(2n+1) with Gauss-Legendre
  const GL = [[-0.9739065285171717, 0.0666713443086881], [-0.8650633666889845, 0.1494513491505806], [-0.6794095682990244, 0.2190863625159820], [-0.4333953941292472, 0.2692667193099963], [-0.1488743389816312, 0.2955242247147529], [0.1488743389816312, 0.2955242247147529], [0.4333953941292472, 0.2692667193099963], [0.6794095682990244, 0.2190863625159820], [0.8650633666889845, 0.1494513491505806], [0.9739065285171717, 0.0666713443086881]];
  const gauss = (fn, a, b) => { const m = (a + b) / 2, r = (b - a) / 2; let s = 0; for (const [x, w] of GL) s += w * fn(m + r * x); return s * r; };
  function lebesgue(n) {
    const z = (j) => (TAU * j) / (2 * n + 1), J = n; let s = 0;
    for (let j = 0; j <= J; j++) { const a = j ? z(j) : 0, b = j < J ? z(j + 1) : PI; s += Math.abs(gauss((t) => dirichlet(n, t), a, b)); }
    return s / PI; // twice the integral over [0, pi], divided by 2 pi
  }
  const lebesgueAsym = (n) => (4 / (PI * PI)) * Math.log(n) + 1.2703;
  // a continuous f_n with |f_n| <= 1 that follows sign(D_n), ramping linearly across each zero over a width w
  function signSmooth(n, w) {
    return (t) => { const u = Math.abs(t), d = dirichlet(n, t), j = Math.round((u * (2 * n + 1)) / TAU), z = (TAU * j) / (2 * n + 1), dist = Math.abs(u - z); return j >= 1 && j <= n && dist < w / 2 ? Math.sign(d) * ((2 * dist) / w) : Math.sign(d) || 1; };
  }
  // the partial sum at 0: S_n f(0) = (1/2 pi) int f D_n
  function partialAt0(n, f) {
    let s = 0; const z = (j) => (TAU * j) / (2 * n + 1);
    for (let j = 0; j <= n; j++) { const a = j ? z(j) : 0, b = j < n ? z(j + 1) : PI, k = 6; for (let i = 0; i < k; i++) { const u = a + ((b - a) * i) / k, v = a + ((b - a) * (i + 1)) / k; s += gauss((t) => f(t) * dirichlet(n, t), u, v); } }
    return s / PI;
  }

  /* ================= 3. Hahn-Banach in l^p(R^3) ================= */
  const pnorm = (x, p) => (p === Infinity ? Math.max(...x.map(Math.abs)) : Math.pow(x.reduce((s, v) => s + Math.abs(v) ** p, 0), 1 / p));
  const conj = (p) => (p === 1 ? Infinity : p === Infinity ? 1 : p / (p - 1));
  // the norming functionals of x: f with ||f||_q = 1 and f(x) = ||x||_p; unique for 1 < p < infinity (x != 0),
  // otherwise the extreme ones are listed
  function norming(x, p, tol = 1e-9) {
    const nx = pnorm(x, p);
    if (p > 1 && p < Infinity) return [x.map((v) => (Math.sign(v) * Math.abs(v) ** (p - 1)) / nx ** (p - 1))];
    if (p === 1) {
      const free = x.map((v, i) => (Math.abs(v) < tol * nx ? i : -1)).filter((i) => i >= 0), base = x.map((v) => (Math.abs(v) < tol * nx ? 0 : Math.sign(v)));
      if (!free.length) return [base];
      const out = []; for (let m = 0; m < 1 << free.length; m++) { const f = base.slice(); free.forEach((i, b) => { f[i] = (m >> b) & 1 ? 1 : -1; }); out.push(f); }
      return out;
    }
    const top = x.map((v, i) => (Math.abs(Math.abs(v) - nx) < tol * nx ? i : -1)).filter((i) => i >= 0);
    return top.map((i) => x.map((v, j) => (j === i ? Math.sign(v) : 0)));
  }
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

  const M = { KX, spline, tri, escape, escapeQuotient, supDist, fracs, nested, dirichlet, lebesgue, lebesgueAsym, signSmooth, partialAt0, pnorm, conj, norming, dot3 };
  (window.LabModels = window.LabModels || {})['banach-spaces'] = M;

  /* ================= lab 1: Baire category ================= */
  const YS0 = [0.3, 0.62, 0.45, 0.72, 0.38, 0.55], KN = 7;
  D['bs-baire'] = {
    render(ctx, v) {
      const st = ctx.state, n = clamp(Math.round(v.n), 1, 60), eps = clamp(v.eps, 0.02, 0.3);
      if (!st.ys) st.ys = YS0.slice();
      st.anim?.stop();
      const E = escape(st.ys, eps, n), Qe = escapeQuotient(E, 2400), dist = supDist(E.g, E.S.f, 4000);
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1), g1 = L.h('div', '', c1), cap2 = L.h('p', 'lab-cap', c2), g2 = L.h('div', '', c2);
      const cap3 = L.h('p', 'lab-cap', ctx.host), g3 = L.h('div', '', ctx.host), ah = L.h('div', '', ctx.host), leg = L.h('div', '', ctx.host);
      L.setText(cap1, T(tx`A continuous \(f\) (drag its six knots) and the ball \(\|g-f\|_\infty<\varepsilon=${nt(eps, 2)}\) around it. The blue \(g\) is the polygon through \(${E.M + 1}\) points of \(f\) plus a triangle wave of amplitude \(${nt(E.A, 3)}\) and period \(1/${Math.round(1 / E.P)}\): it lies in the ball but outside \(E_{${n}}\).`,
        tx`連続関数 \(f\)（6 つの節点をドラッグできます）と、そのまわりの球 \(\|g-f\|_\infty<\varepsilon=${nt(eps, 2)}\) です。青い \(g\) は、\(f\) 上の \(${E.M + 1}\) 点を結ぶ折れ線に、振幅 \(${nt(E.A, 3)}\)、周期 \(1/${Math.round(1 / E.P)}\) の三角波を足したものです。球の中にありますが、\(E_{${n}}\) の外にあります。`));
      L.setText(cap2, T(tx`At every \(x\), the larger of the two difference quotients \(|g(x\pm\delta)-g(x)|/\delta\) at scale \(\delta=${nt(Qe.del, 5)}\) (blue): it never drops to \(n=${n}\), so no point of \(g\) has all its difference quotients bounded by \(n\). Dashed: \(|f'|\), which stays below \(${nt(E.Lf, 2)}\).`,
        tx`各 \(x\) で、尺度 \(\delta=${nt(Qe.del, 5)}\) での 2 つの差分商 \(|g(x\pm\delta)-g(x)|/\delta\) の大きい方（青）です。決して \(n=${n}\) まで下がらないので、\(g\) のどの点でも差分商がすべて \(n\) 以下になることはありません。破線は \(|f'|\) で、\(${nt(E.Lf, 2)}\) より下にとどまります。`));
      L.setText(cap3, T(tx`Baire's argument on \([0,1]\). \(F_k\) is the finite, closed, nowhere dense set of fractions \(p/q\) with \(q\le2^k\). Each row magnifies the previous interval \(I_{k-1}\) (gray), marks the points of \(F_k\) in it (orange), and chooses a closed interval \(I_k\) (gold) inside a gap. The nested \(I_k\) shrink to a point in no \(F_k\): an irrational number. Each row is scaled to fit.`,
        tx`\([0,1]\) 上のベールの議論です。\(F_k\) は \(q\le2^k\) の分数 \(p/q\) からなる、有限で閉じた、どこでも稠密でない集合です。各行は前の区間 \(I_{k-1}\)（灰色）を拡大し、その中の \(F_k\) の点（オレンジ）を示し、すき間の中に閉区間 \(I_k\)（金色）を選びます。入れ子の \(I_k\) は、どの \(F_k\) にも属さない 1 点、つまり無理数へ縮みます。各行は収まるように拡大しています。`));

      const f = L.fig(g1, { x: [0, 1], y: [-0.05, 1.05], aspect: 0.75, maxH: 360, xlabel: tx`\(x\)`, ylabel: tx`\(y\)` });
      f.poly([...L.sample(0, 1, 200, (x) => [x, E.S.f(x) + eps]), ...L.sample(1, 0, 200, (x) => [x, E.S.f(x) - eps])], { c: 'c4', fill: 'c4', fo: 0.14, w: 0, layer: 'under' });
      f.line(L.sample(0, 1, 1600, (x) => [x, E.g(x)]), { c: 'c1', w: 1.1 });
      f.line(L.sample(0, 1, 300, (x) => [x, E.S.f(x)]), { c: 'ink', w: 2.4 });
      KX.forEach((x, i) => f.handle(x, st.ys[i], { c: 'hl', axis: 'y', bounds: [x, x, 0.05, 0.95], label: T(`knot ${i + 1} of f`, `f の節点 ${i + 1}`), onDrag: (X, Y) => { st.ys[i] = Math.round(clamp(Y, 0.05, 0.95) * 100) / 100; ctx.redraw(); } }));
      const qmax = Math.max(n * 1.4, ...Qe.qs.map((q) => Math.min(q, 4 * n))) * 1.05;
      const fq = L.fig(g2, { x: [0, 1], y: [0, qmax], aspect: 0.75, maxH: 360, xlabel: tx`\(x\)`, ylabel: T('difference quotient', '差分商') });
      fq.area(Qe.qs.map((q, i) => [i / (Qe.qs.length - 1), Math.min(q, qmax)]), { base: 0, c: 'c1', fo: 0.12 });
      fq.line(Qe.qs.map((q, i) => [i / (Qe.qs.length - 1), Math.min(q, qmax)]), { c: 'c1', w: 1.4 });
      fq.line(L.sample(0, 1, 300, (x) => [x, Math.abs(E.S.fp(x))]), { c: 'ink', w: 1.6, dash: '5 4' });
      fq.hline(n, { c: 'c2', w: 2.2 });
      fq.text(0.02, n, tx`\(n=${n}\)`, { anchor: 'start', dy: -7, c: 'c2', layer: 'main' });

      // the nested intervals
      const I = nested(KN), fs = L.stage(g3, { w: 100, h: 9 * KN + 3, maxH: 460 });
      const drawRows = (upto) => {
        fs.clear('over');
        for (let k = 1; k <= KN; k++) {
          const [a, b] = I[k - 1], y = 6 + (k - 1) * 9, X = (t) => 8 + ((t - a) / (b - a)) * 88;
          fs.seg([8, y], [96, y], { c: 'muted', w: 1.2, layer: 'over' });
          fs.text(1, y, tx`\(k=${k}\)`, { anchor: 'start', dy: 4, small: true, c: 'muted', layer: 'over' });
          if (k > upto) continue;
          const inside = fracs(2 ** k).filter((o) => o.v >= a - 1e-12 && o.v <= b + 1e-12);
          for (const o of inside) { fs.seg([X(o.v), y - 2.2], [X(o.v), y + 2.2], { c: 'c2', w: 2, layer: 'over' }); if (inside.length <= 6) fs.text(X(o.v), y, tx`\(\tfrac{${o.p}}{${o.q}}\)`, { anchor: 'middle', dy: -9, small: true, c: 'c2', layer: 'over' }); }
          const [c0, d0] = I[k];
          fs.seg([X(c0), y], [X(d0), y], { c: 'hl', w: 5, layer: 'over' });
          if (k < KN && k < upto) { fs.seg([X(c0), y + 1], [8, y + 8], { c: 'muted', w: 0.8, dash: '2 2', op: 0.6, layer: 'over' }); fs.seg([X(d0), y + 1], [96, y + 8], { c: 'muted', w: 0.8, dash: '2 2', op: 0.6, layer: 'over' }); }
          if (k > 1) { fs.text(8, y, tx`\(${nt(a, k > 3 ? 6 : 4)}\)`, { anchor: 'start', dy: 12, small: true, c: 'muted', layer: 'over' }); fs.text(96, y, tx`\(${nt(b, k > 3 ? 6 : 4)}\)`, { anchor: 'end', dy: 12, small: true, c: 'muted', layer: 'over' }); }
        }
      };
      drawRows(KN);
      st.anim = L.animator(ah, (dt, t, lab) => { const k = Math.min(KN, 1 + Math.floor(t / 0.9)); drawRows(k); lab.textContent = T(`step ${k}: the interval avoids every fraction with denominator at most ${2 ** k}`, `段階 ${k}：区間は分母が ${2 ** k} 以下の分数をすべて避けます`); return k < KN; }, { autoplay: false, once: true, initialT: 999, playLabel: T('Run the nested intervals', '入れ子の区間を進める') });

      L.legend(leg, [{ c: 'ink', label: tx`\(f\)` }, { c: 'c4', kind: 'fill', label: T(tx`the ball \(\|g-f\|_\infty<\varepsilon\)`, tx`球 \(\|g-f\|_\infty<\varepsilon\)`) }, { c: 'c1', label: T(tx`\(g\notin E_n\), and its difference quotients`, tx`\(g\notin E_n\) とその差分商`) }, { c: 'c2', label: T(tx`the bound \(n\); the closed sets \(F_k\)`, tx`上限 \(n\)、閉集合 \(F_k\)`) }, { c: 'hl', label: T(tx`knots of \(f\); intervals \(I_k\)`, tx`\(f\) の節点、区間 \(I_k\)`) }]);
      const [ia, ib] = I[KN];
      ctx.readout([
        { k: tx`\(\|g-f\|_\infty\)`, v: tx`\(${nt(dist, 4)}<\varepsilon=${nt(eps, 2)}\)`, tone: dist < eps ? 'good' : 'warn' },
        { k: T(tx`Lipschitz constant of the polygon`, tx`折れ線のリプシッツ定数`), v: tx`\(${nt(E.Lp, 3)}\)` },
        { k: T(tx`slope of the triangle wave \(4A/P\)`, tx`三角波の傾き \(4A/P\)`), v: tx`\(${nt((4 * E.A) / E.P, 2)}\)` },
        { k: T(tx`smallest escape quotient over \(x\)`, tx`\(x\) についての脱出差分商の最小値`), v: tx`\(${nt(Qe.min, 2)}>n=${n}\)`, tone: Qe.min > n ? 'good' : 'warn' },
        { k: tx`\(I_{${KN}}\)`, v: tx`\([${nt(ia, 6)},\ ${nt(ib, 6)}]\)`, tone: 'key' },
      ], T(tx`So every ball meets the complement of \(E_n\): \(E_n\), which is closed, is nowhere dense. A function differentiable at even one point lies in some \(E_n\), so by Baire's theorem the nowhere differentiable functions form a dense \(G_\delta\) in \(C[0,1]\), the complement of a meager set.`, tx`したがってどの球も \(E_n\) の補集合と交わり、閉集合 \(E_n\) はどこでも稠密ではありません。1 点でも微分可能な関数はどれかの \(E_n\) に入るので、ベールの定理により、いたるところ微分不可能な関数は \(C[0,1]\) の稠密な \(G_\delta\) 集合、つまりやせた集合の補集合をなします。`));
    },
  };

  /* ================= lab 2: uniform boundedness and Lebesgue constants ================= */
  const NMAX = 200;
  D['bs-lebesgue'] = {
    render(ctx, v) {
      const st = ctx.state, n = clamp(Math.round(v.n), 1, NMAX), w = clamp(v.w, 0.002, 0.2);
      if (!st.Ls) st.Ls = Array.from({ length: NMAX + 1 }, (_, k) => lebesgue(k));
      const Ln = st.Ls[n], fn = signSmooth(n, w), Sn = partialAt0(n, fn);
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1), g1 = L.h('div', '', c1), g1b = L.h('div', '', c1), cap2 = L.h('p', 'lab-cap', c2), g2 = L.h('div', '', c2), leg = L.h('div', '', ctx.host);
      L.setText(cap1, T(tx`The Dirichlet kernel \(D_{${n}}(t)=\sin\big((n+\tfrac12)t\big)/\sin(t/2)\), whose integral against \(f\) gives the partial sum \(S_nf(0)=\tfrac1{2\pi}\int f\,D_n\). The shaded area is \(\int|D_n|\). Below it, a continuous \(f_n\) with \(|f_n|\le1\) that follows the sign of \(D_n\), ramping across each zero over a width \(${nt(w, 3)}\).`,
        tx`ディリクレ核 \(D_{${n}}(t)=\sin\big((n+\tfrac12)t\big)/\sin(t/2)\) です。\(f\) との積分が部分和 \(S_nf(0)=\tfrac1{2\pi}\int f\,D_n\) を与えます。影の面積が \(\int|D_n|\) です。下は \(D_n\) の符号に従う \(|f_n|\le1\) の連続関数 \(f_n\) で、各零点を幅 \(${nt(w, 3)}\) で直線的に横切ります。`));
      L.setText(cap2, T(tx`The Lebesgue constants \(L_n=\|S_n\|=\tfrac1{2\pi}\int_{-\pi}^{\pi}|D_n|\), the norms of the functionals \(f\mapsto S_nf(0)\) on \(C(\mathbb T)\), for \(n\le${NMAX}\), against \(\tfrac4{\pi^2}\ln n+1.2703\) (dashed). Drag the gold point to choose \(n\). They are unbounded, so by the uniform boundedness principle \(\sup_n|S_nf(0)|=\infty\) for some continuous \(f\).`,
        tx`\(n\le${NMAX}\) についてのルベーグ定数 \(L_n=\|S_n\|=\tfrac1{2\pi}\int_{-\pi}^{\pi}|D_n|\)、つまり \(C(\mathbb T)\) 上の汎関数 \(f\mapsto S_nf(0)\) のノルムを、\(\tfrac4{\pi^2}\ln n+1.2703\)（破線）と比べています。金色の点をドラッグして \(n\) を選んでください。これは有界でないので、一様有界性原理により、ある連続関数 \(f\) で \(\sup_n|S_nf(0)|=\infty\) となります。`));
      const H = 2 * n + 1, f1 = L.fig(g1, { x: [-PI, PI], y: [-0.3 * H, 1.08 * H], aspect: 0.55, maxH: 280, piX: true, xlabel: tx`\(t\)`, ylabel: tx`\(D_n(t)\)` });
      const NS = Math.min(2400, 60 * n + 400), pts = L.sample(-PI, PI, NS, (t) => [t, dirichlet(n, t)]);
      f1.area(pts.map(([t, y]) => [t, Math.abs(y)]), { base: 0, c: 'c2', fo: 0.22 });
      f1.hline(0, { c: 'muted', w: 1 });
      f1.line(pts, { c: 'c1', w: 1.5 });
      const f2 = L.fig(g1b, { x: [-PI, PI], y: [-1.3, 1.3], aspect: 0.22, maxH: 120, piX: true, xlabel: tx`\(t\)`, ylabel: tx`\(f_n\)` });
      f2.hline(0, { c: 'muted', w: 1 });
      f2.line(L.sample(-PI, PI, NS, (t) => [t, fn(t)]), { c: 'c3', w: 1.8 });
      const Lmax = st.Ls[NMAX] * 1.1, fl = L.fig(g2, { x: [0, NMAX], y: [0, Lmax], aspect: 0.75, maxH: 380, xlabel: tx`\(n\)`, ylabel: tx`\(L_n\)` });
      fl.line(L.sample(1, NMAX, 300, (k) => [k, lebesgueAsym(k)]), { c: 'muted', w: 1.6, dash: '5 4' });
      fl.line(st.Ls.map((y, k) => [k, y]), { c: 'c1', w: 2 });
      for (let k = 0; k <= 10; k++) fl.dot(k, st.Ls[k], { c: 'c1', r: 2.6, layer: 'main' });
      fl.handle(n, Ln, { c: 'hl', axis: 'x', bounds: [1, NMAX, 0, Lmax], label: T('the degree n', '次数 n'), onDrag: (X) => { const k = clamp(Math.round(X), 1, NMAX); ctx.set('n', k); return [k, st.Ls[k]]; } });
      fl.text(n, Ln, tx`\(L_{${n}}=${nt(Ln, 3)}\)`, { anchor: n > NMAX * 0.6 ? 'end' : 'start', dx: n > NMAX * 0.6 ? -10 : 10, dy: 18, c: 'hl', layer: 'main' });
      L.legend(leg, [{ c: 'c1', label: T(tx`\(D_n\) and \(L_n\)`, tx`\(D_n\) と \(L_n\)`) }, { c: 'c2', kind: 'fill', label: tx`\(|D_n|\)` }, { c: 'c3', label: T(tx`\(f_n\), continuous, \(|f_n|\le1\)`, tx`\(f_n\)（連続、\(|f_n|\le1\)）`) }, { c: 'muted', dash: true, label: tx`\(\tfrac{4}{\pi^2}\ln n+1.2703\)` }]);
      ctx.readout([
        { k: tx`\(L_{${n}}=\tfrac1{2\pi}\int|D_n|\)`, v: tx`\(${nt(Ln, 4)}\)`, tone: 'key' },
        { k: tx`\(\tfrac4{\pi^2}\ln n+1.2703\)`, v: tx`\(${nt(lebesgueAsym(n), 4)}\)` },
        { k: tx`\(S_nf_n(0)=\tfrac1{2\pi}\int f_nD_n\)`, v: tx`\(${nt(Sn, 4)}\)`, tone: 'good' },
        { k: tx`\(\|f_n\|_\infty\)`, v: tx`\(1\)` },
        { k: T(tx`\(L_1\) exactly: \(\tfrac13+\tfrac{2\sqrt3}{\pi}\)`, tx`\(L_1\) の正確な値：\(\tfrac13+\tfrac{2\sqrt3}{\pi}\)`), v: tx`\(${nt(1 / 3 + (2 * Math.sqrt(3)) / PI, 4)}\)` },
      ], T(tx`The continuous \(f_n\) has norm \(1\) and \(S_nf_n(0)\) comes within \(${nt(Ln - Sn, 4)}\) of \(L_n\): the norm of the functional is attained in the limit \(w\to0\). Since \(L_n\to\infty\), Banach–Steinhaus forbids \(\sup_n|S_nf(0)|<\infty\) for every continuous \(f\); the functions whose Fourier series diverge at \(0\) form a dense \(G_\delta\).`, tx`連続な \(f_n\) のノルムは \(1\) で、\(S_nf_n(0)\) は \(L_n\) との差が \(${nt(Ln - Sn, 4)}\) 以内です。汎関数のノルムは \(w\to0\) の極限で達成されます。\(L_n\to\infty\) なので、バナッハ–シュタインハウスの定理により、すべての連続関数 \(f\) で \(\sup_n|S_nf(0)|<\infty\) となることはありえません。フーリエ級数が \(0\) で発散する関数は稠密な \(G_\delta\) 集合をなします。`));
    },
  };

  /* ================= lab 3: Hahn-Banach as a supporting plane (3D) ================= */
  const PK = [1, 1.5, 2, 3, 4, Infinity], PN = ['1', '1.5', '2', '3', '4', '\\infty'], QN = ['\\infty', '3', '2', '1.5', '4/3', '1'];
  const sgnp = (v, e) => Math.sign(v) * Math.abs(v) ** e;
  // the unit sphere of l^p as a superellipsoid: |x|^p + |y|^p + |z|^p = 1
  const ballPt = (p, u, w) => { const e = p === Infinity ? 0.04 : 2 / p, cw = Math.cos(w), sw = Math.sin(w); return [sgnp(cw * Math.cos(u), e), sgnp(cw * Math.sin(u), e), sgnp(sw, e)]; };
  const unit3 = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  D['bs-hahn-banach'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, pk = clamp(Math.round(v.pk), 0, 5), p = PK[pk];
      let x = [clamp(v.x1, -2, 2), clamp(v.x2, -2, 2), clamp(v.x3, -2, 2)];
      if (pnorm(x, p) < 1e-6) x = [1.2, 0.6, 0.9];
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const nx = pnorm(x, p), Fs = norming(x, p), f = Fs[0], q = conj(p), touch = x.map((c) => c / nx), out = nx > 1;
      st.cur = { p, x, nx, Fs, touch };
      L.setText(st.cap1, T(tx`The closed unit ball of \(\ell^{${PN[pk]}}(\mathbb R^3)\) and a point \(x\) (gold; drag it). The plane \(\{y:f(y)=1\}\) (orange) is given by a norming functional \(f\): \(\|f\|_{${QN[pk]}}=1\) and \(f(x)=\|x\|_{${PN[pk]}}\). It touches the ball at \(x/\|x\|\) and${out ? ' separates the ball from \\(x\\)' : ' supports the ball; here \\(x\\) is inside it'}.${Fs.length > 1 ? T(tx` At this point the ball has a corner or an edge, and \(${Fs.length}\) extreme supporting planes are drawn: the Hahn–Banach extension is not unique.`, '') : ''}`,
        tx`\(\ell^{${PN[pk]}}(\mathbb R^3)\) の閉単位球と点 \(x\)（金色、ドラッグできます）です。平面 \(\{y:f(y)=1\}\)（オレンジ）は、\(\|f\|_{${QN[pk]}}=1\)、\(f(x)=\|x\|_{${PN[pk]}}\) を満たすノルム付け汎関数 \(f\) で与えられます。この平面は球に \(x/\|x\|\) で接し、${out ? '球と \\(x\\) を分離します' : '球を支えます。ここでは \\(x\\) は球の内側です'}。${Fs.length > 1 ? tx`この点では球に角や稜があり、端にあたる \(${Fs.length}\) 枚の支持平面を描いています。ハーン–バナッハの拡張は一意ではありません。` : ''}`));
      L.setText(st.cap2, T(tx`The section through the origin, \(x\) and the normal of the plane: the ball's boundary (blue), the line \(f=1\) where the plane cuts it (orange), and the parallel line \(f=\|x\|\) through \(x\) (dashed). Every \(y\) in the ball has \(f(y)\le\|f\|\,\|y\|\le1\) (Hölder).`,
        tx`原点、\(x\)、平面の法線を通る断面です。球の境界（青）、平面がこの断面を切る直線 \(f=1\)（オレンジ）、\(x\) を通る平行な直線 \(f=\|x\|\)（破線）を描いています。球の中のどの \(y\) も \(f(y)\le\|f\|\,\|y\|\le1\) を満たします（ヘルダーの不等式）。`));

      // the plane section
      const draw2 = () => {
        st.g2.replaceChildren();
        const e1 = unit3(x); let e2 = f.map((c, i) => c - Fs[0].reduce((s, cc, j) => s + cc * e1[j], 0) * e1[i]);
        if (Math.hypot(...e2) < 1e-6) e2 = unit3(cross3(e1, Math.abs(e1[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])); else e2 = unit3(e2);
        const R = Math.max(1.7, Math.hypot(...x) * 1.18), fg = L.fig(st.g2, { x: [-R, R], y: [-R, R], equal: true, maxH: 420, xlabel: T('along x', 'x の方向'), ylabel: T('along the normal', '法線の方向') });
        const curve = L.sample(0, TAU, 360, (t) => { const d = [0, 1, 2].map((i) => Math.cos(t) * e1[i] + Math.sin(t) * e2[i]), r = 1 / pnorm(d, p); return [r * Math.cos(t), r * Math.sin(t)]; });
        fg.poly(curve, { c: 'c1', fill: 'c1', fo: 0.14, w: 2.4 });
        for (const [k, F] of Fs.entries()) {
          const a = F.reduce((s, c, i) => s + c * e1[i], 0), b = F.reduce((s, c, i) => s + c * e2[i], 0), Ln = (lev) => (Math.abs(b) > 1e-9 ? [[-R, (lev + a * R) / b], [R, (lev - a * R) / b]] : [[lev / a, -R], [lev / a, R]]);
          fg.line(Ln(1), { c: 'c2', w: k ? 1.4 : 2.6, op: k ? 0.55 : 1 });
          if (!k) fg.line(Ln(nx), { c: 'c2', w: 1.4, dash: '5 4' });
        }
        const X = Math.hypot(...x);
        fg.dot(0, 0, { c: 'ink', r: 3, layer: 'main' });
        fg.seg([0, 0], [X, 0], { c: 'muted', w: 1.2, dash: '3 3' });
        fg.dot(X / nx, 0, { c: 'c2', r: 5, layer: 'main' });
        fg.dot(X, 0, { c: 'hl', r: 6.5, layer: 'main' });
        fg.text(X, 0, tx`\(x\)`, { anchor: 'start', dx: 9, dy: -8, c: 'hl', layer: 'main' });
        fg.text(X / nx, 0, tx`\(x/\|x\|\)`, { anchor: 'end', dx: -8, dy: 16, small: true, c: 'c2', layer: 'main' });
      };
      draw2();
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c1', kind: 'fill', label: T(tx`unit ball of \(\ell^{${PN[pk]}}\)`, tx`\(\ell^{${PN[pk]}}\) の単位球`) }, { c: 'hl', kind: 'dot', label: tx`\(x\)` }, { c: 'c2', label: T(tx`supporting plane \(f=1\) and the touching point`, tx`支持平面 \(f=1\) と接点`) }]);
      const fmtv = (a) => tx`(${a.map((c) => nt(c, 3)).join(',\ ')})`;
      ctx.readout([
        { k: tx`\(\|x\|_{${PN[pk]}}\)`, v: tx`\(${nt(nx, 4)}\)`, tone: 'key' },
        { k: T(tx`norming functional \(f\)`, tx`ノルム付け汎関数 \(f\)`), v: tx`\(${fmtv(f)}\)` },
        { k: tx`\(\|f\|_{${QN[pk]}}\)`, v: tx`\(${nt(pnorm(f, q), 4)}\)`, tone: 'good' },
        { k: tx`\(f(x)\)`, v: tx`\(${nt(dot3(f, x), 4)}\)` },
        { k: T('supporting planes at the touching point', '接点での支持平面'), v: Fs.length > 1 ? T(`${Fs.length} extreme ones (not unique)`, `端のものが ${Fs.length} 枚（一意でない）`) : T('exactly one', 'ちょうど 1 枚'), tone: Fs.length > 1 ? 'warn' : undefined },
      ], p > 1 && p < Infinity
        ? T(tx`For \(1<p<\infty\) the ball is smooth and strictly convex, and the norming functional \(f_i=\operatorname{sgn}(x_i)|x_i|^{p-1}/\|x\|_p^{p-1}\) is unique: it is the gradient of the norm. Hahn–Banach says such an \(f\) exists in every normed space, however large.`, tx`\(1<p<\infty\) では球は滑らかで狭義凸であり、ノルム付け汎関数 \(f_i=\operatorname{sgn}(x_i)|x_i|^{p-1}/\|x\|_p^{p-1}\) は一意で、ノルムの勾配です。ハーン–バナッハの定理は、どれほど大きなノルム空間でもこうした \(f\) が存在することを保証します。`)
        : T(tx`The \(\ell^{${PN[pk]}}\) ball has flat faces, edges and corners. Where \(x/\|x\|\) lies on an edge or at a corner, many planes support the ball there: the functional extending \(\|x\|\) from the line through \(x\) exists, as Hahn–Banach promises, but it is not unique.`, tx`\(\ell^{${PN[pk]}}\) の球には平らな面、稜、角があります。\(x/\|x\|\) が稜や角にあると、そこで球を支える平面はたくさんあります。\(x\) を通る直線から \(\|x\|\) を拡張する汎関数は、ハーン–バナッハの定理が約束するとおり存在しますが、一意ではありません。`));

      const planeFn = (F) => { const nn = unit3(F), c0 = nn.map((c) => c / Math.hypot(...F)), a = unit3(cross3(nn, Math.abs(nn[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])), b = cross3(nn, a), S = 1.05; return (u, w) => [0, 1, 2].map((i) => c0[i] + S * ((2 * u - 1) * a[i] + (2 * w - 1) * b[i])); };
      const apply = () => {
        const Sc = st.S3; if (!Sc || st.flat) return;
        const c = st.cur;
        if (st.mp !== c.p) { st.mp = c.p; st.ball.update((u, w) => ballPt(c.p, u, w)); }
        st.planes.forEach((pl, i) => { const F = c.Fs[i]; pl.visible = !!F; if (F) { pl.update(planeFn(F)); pl.material.opacity = i ? 0.22 : 0.45; } });
        st.hdl.at(c.x); st.ray.update([[0, 0, 0], c.x]); st.tp.at(c.touch);
        st.lbX.set(c.x);
        Sc.invalidate();
      };
      const drawFallback = () => { st.v3.replaceChildren(); L.h('p', 'lab-cap', st.v3).textContent = T('The 3D view is not available here; the section on the right shows the same separation.', 'ここでは 3D 表示が使えません。右の断面が同じ分離を示しています。'); };
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.86, maxH: 520, camera: [4.2, -5.4, 3.4], target: [0, 0, 0], fov: 32,
        label: T('The unit ball of an l^p norm in three dimensions, a point outside it and a supporting plane separating them. Drag the gold point; drag elsewhere to rotate.', '3 次元の l^p ノルムの単位球と、その外の点と、両者を分離する支持平面の 3D 図。金色の点をドラッグでき、それ以外のドラッグで回転します。'),
        init(Sc) {
          st.flat = false; st.S3 = Sc; st.mp = null;
          Sc.axes({ len: 2.1, names: [tx`\(x_1\)`, tx`\(x_2\)`, tx`\(x_3\)`] });
          st.ball = Sc.surface(() => [0, 0, 0], { u: [-PI, PI], v: [-PI / 2, PI / 2], nu: 120, nv: 80, c: 'c1', rough: 0.34, coat: 0.5 });
          st.planes = Array.from({ length: 4 }, (_, i) => Sc.surface(() => [0, 0, 0], { u: [0, 1], v: [0, 1], nu: 2, nv: 2, c: 'c2', opacity: i ? 0.22 : 0.45, rough: 0.3 }));
          st.ray = Sc.tube([[0, 0, 0], [1, 0, 0]], { c: 'muted', r: 0.012 });
          st.tp = Sc.sphere([0, 0, 0], 0.055, { c: 'c2' });
          st.lbX = Sc.label(tx`\(x\)`, [0, 0, 0], { math: true });
          st.hdl = Sc.handle([0, 0, 0], { c: 'hl', r: 0.08, facing: true, onDrag: (qq) => {
            const r = (t) => Math.round(clamp(t, -2, 2) * 20) / 20, y = [r(qq.x), r(qq.y), r(qq.z)];
            if (pnorm(y, st.cur.p) < 0.05) return st.cur.x;
            ctx.set('x1', y[0], true); ctx.set('x2', y[1], true); ctx.set('x3', y[2]);
            return y;
          } });
          st.hdl.castShadow = false;
          apply(); Sc.fitStage?.();
        },
        update() { apply(); },
        fallback() { st.flat = true; setTimeout(() => drawFallback(), 0); },
      });
      if (st.flat) drawFallback();
    },
  };
})();
