'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig, frac, terms } = P.util;
  const PI = Math.PI, TAU = 2 * PI;
  const ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'];
  const ORDJ = ['1', '2', '3', '4', '5', '6'];

  /* ---------- shared mathematics, from first principles ---------- */
  // root of g on [a, b] by bisection (g(a), g(b) of opposite signs)
  const bisect = (g, a, b, it = 200) => { let ga = g(a); for (let i = 0; i < it; i++) { const m = (a + b) / 2, gm = g(m); if ((gm < 0) === (ga < 0)) { a = m; ga = gm; } else b = m; } return (a + b) / 2; };
  // the uniform string with a spring at x = 1: k cos k + h sin k = 0 on ((n - 1/2) pi, n pi)
  const robinK = (nn, h) => (h === 0 ? (nn - 0.5) * PI : bisect((k) => k * Math.cos(k) + h * Math.sin(k), (nn - 0.5) * PI, nn * PI));
  const invSq = (nn, kap) => (kap * kap) / 4 + Math.pow((nn * PI * kap) / Math.log(1 + kap), 2);
  // Bessel J_m from the periodic integral (trapezoid rule, exact to rounding for these arguments)
  const besselJ = (m, x) => { let s = 0; const N = 96; for (let i = 0; i < N; i++) { const t = (TAU * i) / N; s += Math.cos(m * t - x * Math.sin(t)); } return s / N; };
  const zeroCache = {};
  const besselZeros = (m, count) => {
    const key = m + ':' + count; if (zeroCache[key]) return zeroCache[key];
    const z = []; let a = m === 0 ? 0.5 : m, fa = besselJ(m, a);
    for (let x = a + 0.05; z.length < count; x += 0.05) { const fb = besselJ(m, x); if (fa * fb < 0) z.push(bisect((y) => besselJ(m, y), x - 0.05, x, 60)); fa = fb; }
    return (zeroCache[key] = z);
  };
  // classical polynomials as coefficient arrays, lowest power first
  const padd = (a, b) => { const o = new Array(Math.max(a.length, b.length)).fill(0); a.forEach((x, i) => (o[i] += x)); b.forEach((x, i) => (o[i] += x)); return o; };
  const pscale = (a, s) => a.map((x) => x * s);
  const pshift = (a) => [0, ...a];
  const polys = (kind, nmax) => {
    const out = [[1], kind === 2 ? [0, 2] : [0, 1]];
    for (let k = 1; k < nmax; k++) {
      const a = out[k], b = out[k - 1];
      out.push(kind === 0 ? padd(pscale(pshift(a), (2 * k + 1) / (k + 1)), pscale(b, -k / (k + 1))) : kind === 1 ? padd(pscale(pshift(a), 2), pscale(b, -1)) : padd(pscale(pshift(a), 2), pscale(b, -2 * k)));
    }
    return out;
  };
  const peval = (c, x) => c.reduceRight((s, q) => s * x + q, 0);
  const ptex = (c) => terms(c.map((q, i) => [q, i === 0 ? '' : i === 1 ? 'x' : `x^{${i}}`]).reverse());
  const pexpr = (c) => c.map((q, i) => [q, i]).filter(([q]) => Math.abs(q) > 1e-12).map(([q, i]) => `${q < 0 ? '-' : '+'}${Math.abs(q)}${i === 0 ? '' : i === 1 ? '*x' : `*x^${i}`}`).join('').replace(/^\+/, '');
  const BN = [['Legendre', 'ルジャンドル'], ['Chebyshev', 'チェビシェフ'], ['Hermite', 'エルミート']];
  const PS = ['P', 'T', 'H'];
  const kx = (k) => (k === 1 ? 'x' : `${n(k)}x`);
  // real spherical harmonic normalisation and associated Legendre functions
  const assocP = (l, m, x) => { let pmm = 1; const s = Math.sqrt(Math.max(0, 1 - x * x)); for (let i = 1; i <= m; i++) pmm *= (2 * i - 1) * s; if (l === m) return pmm; let p1 = x * (2 * m + 1) * pmm; if (l === m + 1) return p1; let p0 = pmm; for (let ll = m + 2; ll <= l; ll++) { const p2 = ((2 * ll - 1) * x * p1 - (ll + m - 1) * p0) / (ll - m); p0 = p1; p1 = p2; } return p1; };

  /* ---------------- 1. Sturm-Liouville by shooting ---------------- */
  Q['specfn-sturm-shooting'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const L0 = r.pick([1, 2, 0.5, 3]), k = r.int(1, 5), lam = Math.pow((k * PI) / L0, 2), cf = (k * k) / (L0 * L0);
        return {
          q: [`A uniform string of length $L = ${n(L0)}$ is fixed at both ends, so $-y'' = \\lambda y$, $y(0) = y(L) = 0$. What is the eigenvalue $\\lambda_{${k}}$?`, `長さ $L = ${n(L0)}$ の一様な弦の両端を固定します。つまり $-y'' = \\lambda y$、$y(0) = y(L) = 0$ です。固有値 $\\lambda_{${k}}$ はいくらですか。`],
          a: { type: 'num', v: lam, show: `${n(cf)}\\pi^2` },
          hint: ['Try $y = \\sin(\\sqrt\\lambda\\,x)$, which already vanishes at $x = 0$.', '$x = 0$ で 0 になる $y = \\sin(\\sqrt\\lambda\\,x)$ を試します。'],
          sol: [[`$y = \\sin(\\sqrt\\lambda\\,x)$ satisfies the equation and $y(0) = 0$; $y(${n(L0)}) = 0$ needs $\\sqrt\\lambda\\,${n(L0)} = ${k}\\pi$.`, `$y = \\sin(\\sqrt\\lambda\\,x)$ は方程式と $y(0) = 0$ を満たし、$y(${n(L0)}) = 0$ には $\\sqrt\\lambda\\,${n(L0)} = ${k}\\pi$ が必要です。`],
            [`So $\\lambda_{${k}} = (${k}\\pi/${n(L0)})^2 = ${n(cf)}\\pi^2 \\approx ${n(lam, 3)}$: the eigenvalues grow like $n^2$, and a longer string has lower ones.`, `したがって $\\lambda_{${k}} = (${k}\\pi/${n(L0)})^2 = ${n(cf)}\\pi^2 \\approx ${n(lam, 3)}$ です。固有値は $n^2$ のように増え、弦が長いほど小さくなります。`]],
          set: L0 === 1 ? { dens: 0, bc: 0, n: k } : undefined,
        };
      }
      if (form === 1) {
        const inv = r.chance(0.5), k = r.int(1, 8), dens = r.int(0, 2);
        const dn = [['a uniform string', '一様な弦'], ['a string whose density rises linearly', '密度が直線的に増える弦'], ['a string with density $(1+\\kappa x)^{-2}$', '密度が $(1+\\kappa x)^{-2}$ の弦']][dens];
        return inv ? {
          q: [`For ${dn[0]} fixed at $x = 0$, one eigenfunction has exactly ${k - 1} zero${k - 1 === 1 ? '' : 's'} strictly inside $(0, 1)$. Which mode number $n$ is it?`, `${dn[1]}を $x = 0$ で固定します。ある固有関数は $(0, 1)$ の内部にちょうど ${k - 1} 個の零点をもちます。それはモード番号 $n$ がいくつのものですか。`],
          a: { type: 'int', v: k },
          hint: ['Sturm oscillation: the eigenfunctions, ordered by eigenvalue, have $0, 1, 2, \\dots$ interior zeros.', 'スツルムの振動定理：固有値の順に並べた固有関数は、内部に $0, 1, 2, \\dots$ 個の零点をもちます。'],
          sol: [['The $n$-th eigenfunction has exactly $n - 1$ zeros inside the interval, whatever the density and the boundary conditions.', '密度や境界条件によらず、第 $n$ 固有関数は区間の内部にちょうど $n - 1$ 個の零点をもちます。'],
            [`$n - 1 = ${k - 1}$ gives $n = ${k}$: the Prüfer angle has passed $${k - 1}$ multiples of $\\pi$ before $x = 1$.`, `$n - 1 = ${k - 1}$ から $n = ${k}$ です。プリューファー角は $x = 1$ までに $\\pi$ の倍数を $${k - 1}$ 個通過しています。`]],
          set: { dens, n: k },
        } : {
          q: [`For ${dn[0]} fixed at $x = 0$, how many zeros does the eigenfunction $y_{${k}}$ have strictly inside $(0, 1)$?`, `${dn[1]}を $x = 0$ で固定します。固有関数 $y_{${k}}$ は $(0, 1)$ の内部に零点をいくつもちますか。`],
          a: { type: 'int', v: k - 1 },
          hint: ['Count how often the Prüfer angle can pass a multiple of $\\pi$ before it reaches its target.', 'プリューファー角が目標に届くまでに $\\pi$ の倍数を何回通過できるかを数えます。'],
          sol: [['The angle $\\theta$ with $y = r\\sin\\theta$ increases through $x$, and each zero of $y$ is a crossing of a multiple of $\\pi$.', '$y = r\\sin\\theta$ で定まる角 $\\theta$ は $x$ とともに増え、$y$ の零点は $\\pi$ の倍数の通過です。'],
            [`For the ${ORD[k - 1] || k + 'th'} eigenvalue $\\theta(1)$ lies between $${k - 1}\\pi$ and $${k}\\pi$, so there are $${k - 1}$ interior zeros.`, `第 ${k} 固有値では $\\theta(1)$ は $${k - 1}\\pi$ と $${k}\\pi$ のあいだにあるので、内部の零点は $${k - 1}$ 個です。`]],
          set: { dens, n: k },
        };
      }
      const k = r.int(1, 6), v = (k - 0.5) ** 2;
      return {
        q: [`A uniform string is fixed at $x = 0$ and free at $x = 1$: $-y'' = \\lambda y$, $y(0) = 0$, $y'(1) = 0$. What is $\\lambda_{${k}}/\\pi^2$?`, `一様な弦を $x = 0$ で固定し、$x = 1$ を自由端にします。$-y'' = \\lambda y$、$y(0) = 0$、$y'(1) = 0$ です。$\\lambda_{${k}}/\\pi^2$ はいくらですか。`],
        a: { type: 'num', v, tol: 1e-6, show: frac((2 * k - 1) ** 2, 4) },
        hint: ['$y = \\sin(\\sqrt\\lambda\\,x)$; a free end needs $\\cos\\sqrt\\lambda = 0$.', '$y = \\sin(\\sqrt\\lambda\\,x)$ です。自由端の条件は $\\cos\\sqrt\\lambda = 0$ です。'],
        sol: [['$y\'(1) = \\sqrt\\lambda\\cos\\sqrt\\lambda = 0$, so $\\sqrt\\lambda = (n - \\tfrac12)\\pi$.', '$y\'(1) = \\sqrt\\lambda\\cos\\sqrt\\lambda = 0$ なので $\\sqrt\\lambda = (n - \\tfrac12)\\pi$ です。'],
          [`For $n = ${k}$: $\\lambda_{${k}}/\\pi^2 = (${k} - \\tfrac12)^2 = ${frac((2 * k - 1) ** 2, 4)}$. A free end lets the string fit a quarter wave more cheaply, so every eigenvalue is below the fixed-end value $${k * k}\\pi^2$.`, `$n = ${k}$ では $\\lambda_{${k}}/\\pi^2 = (${k} - \\tfrac12)^2 = ${frac((2 * k - 1) ** 2, 4)}$ です。自由端では 4 分の 1 波長ぶん安く収まるので、どの固有値も固定端の値 $${k * k}\\pi^2$ より小さくなります。`]],
        set: { dens: 0, bc: 1, n: k },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const h = r.pick([0.5, 1, 1.5, 2, 3, 4, 5]), k = r.int(1, 3), kk = robinK(k, h), lam = kk * kk;
        return {
          q: [`A uniform string is fixed at $x = 0$ and attached to a spring at $x = 1$: $y'(1) + ${n(h)}\\,y(1) = 0$. Find $\\lambda_{${k}}$ to three decimals.`, `一様な弦を $x = 0$ で固定し、$x = 1$ をばねにつなぎます。$y'(1) + ${n(h)}\\,y(1) = 0$ です。$\\lambda_{${k}}$ を小数第 3 位まで求めてください。`],
          a: { type: 'num', v: lam, tol: 0.002 },
          hint: [`With $y = \\sin kx$ the condition is $k\\cos k + ${n(h)}\\sin k = 0$; the $n$-th root lies in $((n-\\tfrac12)\\pi, n\\pi)$.`, `$y = \\sin kx$ とすると条件は $k\\cos k + ${n(h)}\\sin k = 0$ で、第 $n$ 根は $((n-\\tfrac12)\\pi, n\\pi)$ にあります。`],
          sol: [[`Put $y = \\sin kx$, $\\lambda = k^2$: $y'(1) + ${n(h)}y(1) = k\\cos k + ${n(h)}\\sin k = 0$, that is $\\tan k = -k/${n(h)}$.`, `$y = \\sin kx$、$\\lambda = k^2$ とおくと、$y'(1) + ${n(h)}y(1) = k\\cos k + ${n(h)}\\sin k = 0$、つまり $\\tan k = -k/${n(h)}$ です。`],
            [`The ${ORD[k - 1]} root, between $${n((k - 0.5) * PI, 3)}$ and $${n(k * PI, 3)}$, is $k = ${n(kk, 5)}$ (bisection or Newton).`, `第 ${k} 根は $${n((k - 0.5) * PI, 3)}$ と $${n(k * PI, 3)}$ のあいだにあり、$k = ${n(kk, 5)}$ です（二分法またはニュートン法）。`],
            [`So $\\lambda_{${k}} = ${n(lam, 4)}$, between the free-end value $${n(((k - 0.5) * PI) ** 2, 3)}$ and the fixed-end value $${n((k * PI) ** 2, 3)}$: a spring is partly each.`, `したがって $\\lambda_{${k}} = ${n(lam, 4)}$ で、自由端の値 $${n(((k - 0.5) * PI) ** 2, 3)}$ と固定端の値 $${n((k * PI) ** 2, 3)}$ のあいだにあります。ばねはその両方の性質を少しずつもちます。`]],
          set: { dens: 0, bc: 2, h, n: k },
        };
      }
      if (form === 1) {
        const kap = r.pick([0.5, 1, 1.5, 2, 3, 4]), k = r.int(1, 4), lam = invSq(k, kap), mu = (k * PI) / Math.log(1 + kap);
        return {
          q: [`A string fixed at both ends has density $\\rho(x) = (1 + ${kx(kap)})^{-2}$: $-y'' = \\lambda\\rho y$. Trying $y = (1+${kx(kap)})^s$ solves the equation. Find $\\lambda_{${k}}$.`, `両端を固定した弦の密度が $\\rho(x) = (1 + ${kx(kap)})^{-2}$ で、$-y'' = \\lambda\\rho y$ です。$y = (1+${kx(kap)})^s$ とおくと方程式が解けます。$\\lambda_{${k}}$ を求めてください。`],
          a: { type: 'num', v: lam, rel: 1e-4 },
          hint: ['Substituting gives $\\kappa^2 s(s-1) = -\\lambda$, so $s = \\tfrac12 \\pm i\\mu$; the real solutions are $\\sqrt{1+\\kappa x}\\,\\sin(\\mu\\ln(1+\\kappa x))$.', '代入すると $\\kappa^2 s(s-1) = -\\lambda$ なので $s = \\tfrac12 \\pm i\\mu$ で、実の解は $\\sqrt{1+\\kappa x}\\,\\sin(\\mu\\ln(1+\\kappa x))$ です。'],
          sol: [[`With $\\kappa = ${n(kap)}$: $s = \\tfrac12 \\pm i\\mu$ where $\\lambda = \\kappa^2(\\tfrac14 + \\mu^2)$, and $y = \\sqrt{1+\\kappa x}\\,\\sin(\\mu\\ln(1+\\kappa x))$ vanishes at $x = 0$.`, `$\\kappa = ${n(kap)}$ とすると、$\\lambda = \\kappa^2(\\tfrac14 + \\mu^2)$ として $s = \\tfrac12 \\pm i\\mu$ で、$y = \\sqrt{1+\\kappa x}\\,\\sin(\\mu\\ln(1+\\kappa x))$ は $x = 0$ で 0 です。`],
            [`$y(1) = 0$ needs $\\mu\\ln(1+${n(kap)}) = ${k}\\pi$, so $\\mu = ${n(mu, 4)}$.`, `$y(1) = 0$ には $\\mu\\ln(1+${n(kap)}) = ${k}\\pi$ が必要なので、$\\mu = ${n(mu, 4)}$ です。`],
            [`$\\lambda_{${k}} = ${n(kap * kap)}(\\tfrac14 + ${n(mu, 4)}^2) = ${n(lam, 3)}$. Compare the uniform string's $${k * k}\\pi^2 \\approx ${n((k * PI) ** 2, 2)}$: a lighter string needs a larger $\\lambda$ to fit the same number of half waves.`, `$\\lambda_{${k}} = ${n(kap * kap)}(\\tfrac14 + ${n(mu, 4)}^2) = ${n(lam, 3)}$ です。一様な弦の $${k * k}\\pi^2 \\approx ${n((k * PI) ** 2, 2)}$ と比べてください。軽い弦が同じ数の半波長を収めるには、より大きな $\\lambda$ が必要です。`]],
          set: { dens: 2, kap, bc: 0, n: k },
        };
      }
      const sub = r.int(0, 2);
      if (sub === 2) {
        const e = r.pick([0.1, 0.2, 0.25, 0.3, 0.5]), R = (PI * PI * (1 + 4 * e * e)) / (1 + e * e);
        return {
          q: [`For the uniform string fixed at both ends, the Rayleigh quotient is $R[y] = \\int_0^1 y'^2\\,dx \\big/ \\int_0^1 y^2\\,dx$. Compute $R$ for $y = \\sin\\pi x + ${n(e)}\\sin 2\\pi x$.`, `両端を固定した一様な弦について、レイリー商は $R[y] = \\int_0^1 y'^2\\,dx \\big/ \\int_0^1 y^2\\,dx$ です。$y = \\sin\\pi x + ${n(e)}\\sin 2\\pi x$ に対する $R$ を計算してください。`],
          a: { type: 'num', v: R },
          hint: ['The two sines are orthogonal, and so are their derivatives; each has $\\int\\sin^2 = \\tfrac12$.', '二つの正弦は直交し、その導関数も直交します。どちらも $\\int\\sin^2 = \\tfrac12$ です。'],
          sol: [[`$\\int y^2 = \\tfrac12(1 + ${n(e * e)})$ and $\\int y'^2 = \\tfrac12(\\pi^2 + ${n(e * e)}\\cdot 4\\pi^2)$, the cross terms vanishing by orthogonality.`, `直交性により交差項は消え、$\\int y^2 = \\tfrac12(1 + ${n(e * e)})$、$\\int y'^2 = \\tfrac12(\\pi^2 + ${n(e * e)}\\cdot 4\\pi^2)$ です。`],
            [`$R = \\pi^2(1 + ${n(4 * e * e)})/(1 + ${n(e * e)}) = ${n(R, 4)}$, above $\\lambda_1 = \\pi^2 \\approx 9.8696$: any admixture of a higher mode raises the quotient, which is why its minimum is the lowest eigenvalue.`, `$R = \\pi^2(1 + ${n(4 * e * e)})/(1 + ${n(e * e)}) = ${n(R, 4)}$ で、$\\lambda_1 = \\pi^2 \\approx 9.8696$ より大きくなります。高いモードが少しでも混ざると商は上がるので、その最小値が最低の固有値です。`]],
          set: { dens: 0, bc: 0, n: 1 },
        };
      }
      const free = sub === 1, R = free ? 2.5 : 10, ex = free ? PI * PI / 4 : PI * PI;
      return {
        q: [free ? 'A uniform string is fixed at $x = 0$ and free at $x = 1$. Compute the Rayleigh quotient $R = \\int_0^1 y\'^2\\,dx \\big/ \\int_0^1 y^2\\,dx$ for the trial function $y = x(2 - x)$, which satisfies both end conditions.' : 'A uniform string is fixed at both ends. Compute the Rayleigh quotient $R = \\int_0^1 y\'^2\\,dx \\big/ \\int_0^1 y^2\\,dx$ for the trial function $y = x(1 - x)$.',
          free ? '一様な弦を $x = 0$ で固定し、$x = 1$ を自由端にします。両端の条件を満たす試行関数 $y = x(2 - x)$ について、レイリー商 $R = \\int_0^1 y\'^2\\,dx \\big/ \\int_0^1 y^2\\,dx$ を計算してください。' : '一様な弦の両端を固定します。試行関数 $y = x(1 - x)$ について、レイリー商 $R = \\int_0^1 y\'^2\\,dx \\big/ \\int_0^1 y^2\\,dx$ を計算してください。'],
        a: { type: 'num', v: R, tol: 1e-6 },
        hint: ['Expand the polynomials and integrate term by term.', '多項式を展開して項ごとに積分します。'],
        sol: free ? [['$y\' = 2 - 2x$, so $\\int_0^1 y\'^2 = \\int_0^1 4(1-x)^2 = \\tfrac43$; $\\int_0^1 x^2(2-x)^2 = \\tfrac43 - 1 + \\tfrac15 = \\tfrac{8}{15}$.', '$y\' = 2 - 2x$ なので $\\int_0^1 y\'^2 = \\int_0^1 4(1-x)^2 = \\tfrac43$、$\\int_0^1 x^2(2-x)^2 = \\tfrac43 - 1 + \\tfrac15 = \\tfrac{8}{15}$ です。'],
          ['$R = \\tfrac43 \\big/ \\tfrac{8}{15} = \\tfrac52 = 2.5$, just above the true $\\lambda_1 = \\pi^2/4 \\approx 2.467$: a good trial function gives an upper bound accurate to about 1 per cent.', '$R = \\tfrac43 \\big/ \\tfrac{8}{15} = \\tfrac52 = 2.5$ で、真の $\\lambda_1 = \\pi^2/4 \\approx 2.467$ のわずかに上です。よい試行関数は約 1 % の精度の上界を与えます。']]
          : [['$y\' = 1 - 2x$, so $\\int_0^1 y\'^2 = \\tfrac13$; $\\int_0^1 x^2(1-x)^2 = \\tfrac13 - \\tfrac12 + \\tfrac15 = \\tfrac1{30}$.', '$y\' = 1 - 2x$ なので $\\int_0^1 y\'^2 = \\tfrac13$、$\\int_0^1 x^2(1-x)^2 = \\tfrac13 - \\tfrac12 + \\tfrac15 = \\tfrac1{30}$ です。'],
            [`$R = \\tfrac13 \\big/ \\tfrac1{30} = 10$, just above $\\lambda_1 = \\pi^2 \\approx ${n(ex, 4)}$: the Rayleigh quotient of any admissible function bounds the lowest eigenvalue from above.`, `$R = \\tfrac13 \\big/ \\tfrac1{30} = 10$ で、$\\lambda_1 = \\pi^2 \\approx ${n(ex, 4)}$ のわずかに上です。許される関数のレイリー商は、どれも最低固有値の上界になります。`]],
        set: { dens: 0, bc: free ? 1 : 0, n: 1 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const kap = r.pick([3, 8, 15, 24]), s = (2 * (Math.pow(1 + kap, 1.5) - 1)) / (3 * kap), lim = (PI * PI) / (s * s);
        return {
          q: [`A string fixed at both ends has density $\\rho(x) = 1 + ${kx(kap)}$. Using the asymptotic law for high modes, find $\\lim_{n\\to\\infty} \\lambda_n/n^2$.`, `両端を固定した弦の密度が $\\rho(x) = 1 + ${kx(kap)}$ です。高いモードの漸近則を使って、$\\lim_{n\\to\\infty} \\lambda_n/n^2$ を求めてください。`],
          a: { type: 'num', v: lim, rel: 1e-4, show: `\\pi^2/(${frac(Math.round(s * 3 * kap), 3 * kap)})^2` },
          hint: ['For large $\\lambda$ the local wavenumber is $\\sqrt{\\lambda\\rho(x)}$, and the phase gathered across the string is $\\sqrt\\lambda\\int_0^1\\sqrt\\rho\\,dx \\approx n\\pi$.', '$\\lambda$ が大きいと局所的な波数は $\\sqrt{\\lambda\\rho(x)}$ で、弦全体で積み重なる位相は $\\sqrt\\lambda\\int_0^1\\sqrt\\rho\\,dx \\approx n\\pi$ です。'],
          sol: [[`$\\int_0^1\\sqrt{1+${kx(kap)}}\\,dx = \\tfrac{2}{3\\cdot${kap}}\\bigl((1+${kap})^{3/2} - 1\\bigr) = ${frac(Math.round(s * 3 * kap), 3 * kap)}$.`, `$\\int_0^1\\sqrt{1+${kx(kap)}}\\,dx = \\tfrac{2}{3\\cdot${kap}}\\bigl((1+${kap})^{3/2} - 1\\bigr) = ${frac(Math.round(s * 3 * kap), 3 * kap)}$ です。`],
            [`The WKB law $\\sqrt{\\lambda_n}\\int_0^1\\sqrt\\rho \\approx n\\pi$ gives $\\lambda_n/n^2 \\to \\pi^2/(${n(s, 4)})^2 = ${n(lim, 4)}$.`, `WKB 則 $\\sqrt{\\lambda_n}\\int_0^1\\sqrt\\rho \\approx n\\pi$ から $\\lambda_n/n^2 \\to \\pi^2/(${n(s, 4)})^2 = ${n(lim, 4)}$ です。`],
            ['Only the integral of $\\sqrt\\rho$ matters at high frequency, not where the mass sits: two strings with equal optical length have the same high-mode spectrum to leading order.', '高い振動数では、質量がどこにあるかではなく $\\sqrt\\rho$ の積分だけが効きます。光学的な長さが等しい二本の弦は、高いモードのスペクトルが主要項まで一致します。']],
          set: kap === 3 ? { dens: 1, kap: 3, bc: 0, n: 8 } : undefined,
        };
      }
      if (form === 1) {
        const k = r.int(1, 5), toInf = r.chance(0.5);
        const opts = [[`$${k * k}\\pi^2$, the fixed-end value`, `$${k * k}\\pi^2$（固定端の値）`], [`$${frac((2 * k - 1) ** 2, 4)}\\pi^2$, the free-end value`, `$${frac((2 * k - 1) ** 2, 4)}\\pi^2$（自由端の値）`], [`$${frac((2 * k + 1) ** 2, 4)}\\pi^2$`, `$${frac((2 * k + 1) ** 2, 4)}\\pi^2$`], ['It grows without bound', '限りなく大きくなる']];
        return {
          q: [`A uniform string is fixed at $x = 0$ with a spring $y'(1) + h\\,y(1) = 0$ at $x = 1$. What does $\\lambda_{${k}}$ tend to as $h \\to ${toInf ? '\\infty' : '0'}$?`, `一様な弦を $x = 0$ で固定し、$x = 1$ にばね $y'(1) + h\\,y(1) = 0$ をつけます。$h \\to ${toInf ? '\\infty' : '0'}$ のとき $\\lambda_{${k}}$ は何に近づきますか。`],
          a: { type: 'choice', opts, v: toInf ? 0 : 1 },
          hint: ['Divide the condition by $h$, or set $h = 0$, and see which classical end condition is left.', '条件を $h$ で割るか $h = 0$ とおいて、どの古典的な端の条件が残るかを見ます。'],
          sol: [[toInf ? 'Dividing by $h$: $y(1) + y\'(1)/h = 0$ tends to $y(1) = 0$, an infinitely stiff spring holds the end fixed.' : 'At $h = 0$ the condition is $y\'(1) = 0$: a spring of zero stiffness leaves the end free.', toInf ? '$h$ で割ると $y(1) + y\'(1)/h = 0$ は $y(1) = 0$ に近づきます。無限に硬いばねは端を固定します。' : '$h = 0$ では条件は $y\'(1) = 0$ です。硬さ 0 のばねは端を自由にします。'],
            [`The root of $k\\cos k + h\\sin k = 0$ in $((n-\\tfrac12)\\pi, n\\pi)$ moves continuously, so $\\lambda_{${k}} \\to ${toInf ? `${k * k}\\pi^2` : `${frac((2 * k - 1) ** 2, 4)}\\pi^2`}$. In between it increases with $h$: a stiffer spring raises every eigenvalue.`, `$((n-\\tfrac12)\\pi, n\\pi)$ にある $k\\cos k + h\\sin k = 0$ の根は連続的に動くので、$\\lambda_{${k}} \\to ${toInf ? `${k * k}\\pi^2` : `${frac((2 * k - 1) ** 2, 4)}\\pi^2`}$ です。そのあいだでは $h$ とともに増えます。ばねが硬いほど、どの固有値も上がります。`]],
          set: { dens: 0, bc: 2, h: toInf ? 10 : 0, n: k },
        };
      }
      const kap = r.pick([1, 2, 3]), L1 = Math.log(1 + kap), c0 = (kap * kap) / 4, c1 = (PI * kap) / L1;
      return {
        q: [`For the string with density $\\rho(x) = (1 + ${kx(kap)})^{-2}$, fixed at both ends, give the eigenvalue $\\lambda_n$ as a formula in $n$.`, `密度 $\\rho(x) = (1 + ${kx(kap)})^{-2}$ で両端を固定した弦について、固有値 $\\lambda_n$ を $n$ の式で表してください。`],
        a: { type: 'expr', v: `${c0}+(${kap}*pi*n/ln(${1 + kap}))^2`, vars: ['n'], dom: { n: [1, 6] }, lhs: ['$\\lambda_n =$', '$\\lambda_n =$'] },
        hint: ['Look for solutions $(1+\\kappa x)^s$; the condition at $x = 1$ quantizes the imaginary part of $s$.', '$(1+\\kappa x)^s$ の形の解を探します。$x = 1$ での条件が $s$ の虚部を量子化します。'],
        sol: [[`$y = (1+${kx(kap)})^s$ gives $${kap * kap}s(s-1) = -\\lambda$, so $s = \\tfrac12 \\pm i\\mu$ with $\\lambda = ${kap * kap}(\\tfrac14 + \\mu^2)$.`, `$y = (1+${kx(kap)})^s$ から $${kap * kap}s(s-1) = -\\lambda$ なので、$\\lambda = ${kap * kap}(\\tfrac14 + \\mu^2)$ として $s = \\tfrac12 \\pm i\\mu$ です。`],
          [`The solution vanishing at $0$ is $\\sqrt{1+${kx(kap)}}\\,\\sin(\\mu\\ln(1+${kx(kap)}))$; vanishing at $1$ needs $\\mu = n\\pi/\\ln ${1 + kap}$.`, `$0$ で 0 になる解は $\\sqrt{1+${kx(kap)}}\\,\\sin(\\mu\\ln(1+${kx(kap)}))$ で、$1$ で 0 になるには $\\mu = n\\pi/\\ln ${1 + kap}$ が必要です。`],
          [`$\\lambda_n = ${n(c0)} + \\bigl(${kap}\\pi n/\\ln ${1 + kap}\\bigr)^2$, exactly the WKB law $\\bigl(n\\pi/\\int\\sqrt\\rho\\bigr)^2$ (here $\\int_0^1\\sqrt\\rho = \\ln ${1 + kap}/${kap}$) plus the constant $${n(c0)}$.`, `$\\lambda_n = ${n(c0)} + \\bigl(${kap}\\pi n/\\ln ${1 + kap}\\bigr)^2$ です。これは WKB 則 $\\bigl(n\\pi/\\int\\sqrt\\rho\\bigr)^2$（ここでは $\\int_0^1\\sqrt\\rho = \\ln ${1 + kap}/${kap}$）に定数 $${n(c0)}$ を加えたものにちょうど一致します。`]],
        set: { dens: 2, kap, bc: 0, n: 3 },
      };
    },
  ];

  /* ---------------- 2. orthogonal polynomials and series ---------------- */
  // exact Legendre coefficient a_k of x^d in x^d = sum a_k P_k: a_k = (2k+1)/2 int_{-1}^1 x^d P_k dx
  const LEG = polys(0, 8);
  const momentInt = (j) => (j % 2 ? 0 : 2 / (j + 1));
  const legCoefOfPower = (d, k) => ((2 * k + 1) / 2) * LEG[k].reduce((s, c, i) => s + c * momentInt(d + i), 0);
  const toFrac = (x) => { for (let q = 1; q <= 400; q++) { const p = Math.round(x * q); if (Math.abs(p / q - x) < 1e-10) return frac(p, q); } return n(x, 5); };
  Q['specfn-orthogonal-series'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const b = r.int(0, 2), deg = r.int(2, 4), x0 = b === 1 ? r.pick([0.5, -0.5, 0, 1, -1]) : r.pick([0.5, -0.5, 1, 2, -1, 0.25]);
        const xx = b === 2 ? x0 : Math.max(-1, Math.min(1, x0)), c = polys(b, 5)[deg], val = peval(c, xx);
        return {
          q: [`The ${BN[b][0]} polynomials satisfy ${b === 0 ? '$(k+1)P_{k+1} = (2k+1)xP_k - kP_{k-1}$' : b === 1 ? '$T_{k+1} = 2xT_k - T_{k-1}$' : '$H_{k+1} = 2xH_k - 2kH_{k-1}$'}, starting from $${PS[b]}_0 = 1$, $${PS[b]}_1 = ${b === 2 ? '2x' : 'x'}$. Evaluate $${PS[b]}_{${deg}}(${n(xx)})$.`, `${BN[b][1]}多項式は ${b === 0 ? '$(k+1)P_{k+1} = (2k+1)xP_k - kP_{k-1}$' : b === 1 ? '$T_{k+1} = 2xT_k - T_{k-1}$' : '$H_{k+1} = 2xH_k - 2kH_{k-1}$'} を満たし、$${PS[b]}_0 = 1$、$${PS[b]}_1 = ${b === 2 ? '2x' : 'x'}$ から始まります。$${PS[b]}_{${deg}}(${n(xx)})$ を求めてください。`],
          a: { type: 'num', v: val, tol: 1e-6 },
          hint: ['Run the recurrence at the number itself; there is no need to find the polynomial first.', '数値のまま漸化式を回します。先に多項式を求める必要はありません。'],
          sol: [[`The recurrence gives $${PS[b]}_{${deg}}(x) = ${ptex(c)}$.`, `漸化式から $${PS[b]}_{${deg}}(x) = ${ptex(c)}$ です。`],
            [`At $x = ${n(xx)}$: $${PS[b]}_{${deg}}(${n(xx)}) = ${n(val, 6)}$.${b === 1 ? ` As a check, $T_n(\\cos\\theta) = \\cos n\\theta$.` : b === 0 ? ' Legendre polynomials never exceed 1 in size on $[-1,1]$, and equal 1 at $x = 1$.' : ''}`, `$x = ${n(xx)}$ では $${PS[b]}_{${deg}}(${n(xx)}) = ${n(val, 6)}$ です。${b === 1 ? '確かめとして、$T_n(\\cos\\theta) = \\cos n\\theta$ が使えます。' : b === 0 ? 'ルジャンドル多項式の大きさは $[-1,1]$ で 1 を超えず、$x = 1$ で 1 になります。' : ''}`]],
          set: { basis: b },
        };
      }
      if (form === 1) {
        const b = r.int(0, 2), opts = [['$w(x) = 1$ on $[-1,1]$', '$[-1,1]$ 上で $w(x) = 1$'], ['$w(x) = 1/\\sqrt{1-x^2}$ on $[-1,1]$', '$[-1,1]$ 上で $w(x) = 1/\\sqrt{1-x^2}$'], ['$w(x) = e^{-x^2}$ on the whole line', '実数全体で $w(x) = e^{-x^2}$'], ['$w(x) = \\sqrt{1-x^2}$ on $[-1,1]$', '$[-1,1]$ 上で $w(x) = \\sqrt{1-x^2}$']];
        return {
          q: [`With respect to which weight are the ${BN[b][0]} polynomials orthogonal, $\\int ${PS[b]}_j ${PS[b]}_k\\,w\\,dx = 0$ for $j \\ne k$?`, `${BN[b][1]}多項式は、どの重みについて直交しますか。つまり $j \\ne k$ で $\\int ${PS[b]}_j ${PS[b]}_k\\,w\\,dx = 0$ となる重みはどれですか。`],
          a: { type: 'choice', opts, v: b },
          hint: [b === 1 ? 'Substitute $x = \\cos\\theta$: $T_k$ becomes $\\cos k\\theta$.' : b === 2 ? 'These are the polynomials of the quantum harmonic oscillator, whose ground state is a Gaussian.' : 'Rodrigues: $P_n$ is a derivative of $(x^2-1)^n$, and integration by parts needs no weight.', b === 1 ? '$x = \\cos\\theta$ とおくと $T_k$ は $\\cos k\\theta$ になります。' : b === 2 ? '量子調和振動子の多項式で、その基底状態はガウス関数です。' : 'ロドリゲスの公式で $P_n$ は $(x^2-1)^n$ の導関数で、部分積分に重みは要りません。'],
          sol: [[b === 1 ? 'With $x = \\cos\\theta$, $dx/\\sqrt{1-x^2} = -d\\theta$ and $\\int T_jT_k\\,dx/\\sqrt{1-x^2} = \\int_0^\\pi \\cos j\\theta\\cos k\\theta\\,d\\theta = 0$ for $j \\ne k$.' : b === 2 ? 'Hermite polynomials come from $H_n = (-1)^ne^{x^2}\\tfrac{d^n}{dx^n}e^{-x^2}$, and integrating by parts against $e^{-x^2}$ moves every derivative onto the lower-degree factor.' : 'With $P_n \\propto \\tfrac{d^n}{dx^n}(x^2-1)^n$, integrating by parts $n$ times moves the derivatives onto $P_j$, $j < n$, which dies.', b === 1 ? '$x = \\cos\\theta$ とすると $dx/\\sqrt{1-x^2} = -d\\theta$ で、$j \\ne k$ なら $\\int T_jT_k\\,dx/\\sqrt{1-x^2} = \\int_0^\\pi \\cos j\\theta\\cos k\\theta\\,d\\theta = 0$ です。' : b === 2 ? 'エルミート多項式は $H_n = (-1)^ne^{x^2}\\tfrac{d^n}{dx^n}e^{-x^2}$ から得られ、$e^{-x^2}$ に対して部分積分すると、すべての微分が低い次数の因子に移ります。' : '$P_n \\propto \\tfrac{d^n}{dx^n}(x^2-1)^n$ なので、$n$ 回部分積分すると微分が $P_j$（$j < n$）に移り、それは消えます。'],
            ['Each family is the eigenfunction family of a Sturm-Liouville operator, and the weight in its orthogonality is the weight in that operator.', 'どの族もあるスツルム・リウヴィル作用素の固有関数の族で、直交性の重みはその作用素の重みです。']],
          set: { basis: b },
        };
      }
      const d = r.int(2, 7), b = r.int(0, 1), cnt = Math.floor(d / 2) + 1;
      return {
        q: [`Expand $f(x) = x^{${d}}$ in ${BN[b][0]} polynomials on $[-1,1]$. How many of the coefficients are non-zero?`, `$f(x) = x^{${d}}$ を $[-1,1]$ 上の${BN[b][1]}多項式で展開します。0 でない係数はいくつありますか。`],
        a: { type: 'int', v: cnt },
        hint: ['A polynomial of degree $d$ needs no basis polynomial above degree $d$, and parity kills half of the rest.', '$d$ 次の多項式には $d$ 次より高い基底は要らず、偶奇性で残りの半分が消えます。'],
        sol: [[`$x^{${d}}$ is a combination of $${PS[b]}_0, \\dots, ${PS[b]}_{${d}}$, since each $${PS[b]}_k$ has degree exactly $k$; orthogonality makes every coefficient past $${d}$ zero.`, `各 $${PS[b]}_k$ はちょうど $k$ 次なので、$x^{${d}}$ は $${PS[b]}_0, \\dots, ${PS[b]}_{${d}}$ の一次結合です。直交性から $${d}$ より先の係数はすべて 0 です。`],
          [`$x^{${d}}$ is ${d % 2 ? 'odd' : 'even'} and $${PS[b]}_k(-x) = (-1)^k${PS[b]}_k(x)$, so only the ${d % 2 ? 'odd' : 'even'} $k \\le ${d}$ survive: $${cnt}$ coefficients.`, `$x^{${d}}$ は${d % 2 ? '奇' : '偶'}関数で $${PS[b]}_k(-x) = (-1)^k${PS[b]}_k(x)$ なので、残るのは $${d}$ 以下の${d % 2 ? '奇数' : '偶数'}の $k$ だけで、係数は $${cnt}$ 個です。`]],
        set: { basis: b, N: d },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const d = r.int(2, 5), ks = []; for (let k = d % 2; k <= d; k += 2) ks.push(k);
        const k = r.pick(ks), a = legCoefOfPower(d, k);
        return {
          q: [`Write $x^{${d}} = \\sum_k a_kP_k(x)$ in Legendre polynomials. Find $a_{${k}}$, using $a_k = \\tfrac{2k+1}{2}\\int_{-1}^1 x^{${d}}P_k(x)\\,dx$.`, `$x^{${d}} = \\sum_k a_kP_k(x)$ とルジャンドル多項式で表します。$a_k = \\tfrac{2k+1}{2}\\int_{-1}^1 x^{${d}}P_k(x)\\,dx$ を使って $a_{${k}}$ を求めてください。`],
          a: { type: 'num', v: a, tol: 1e-6, show: toFrac(a) },
          hint: ['Multiply out $x^d P_k$ and use $\\int_{-1}^1 x^j\\,dx = 2/(j+1)$ for even $j$, and $0$ for odd $j$.', '$x^d P_k$ を展開し、$j$ が偶数なら $\\int_{-1}^1 x^j\\,dx = 2/(j+1)$、奇数なら $0$ を使います。'],
          sol: [[`$P_{${k}}(x) = ${ptex(LEG[k])}$, so $x^{${d}}P_{${k}}(x) = ${ptex([...new Array(d).fill(0), ...LEG[k]])}$.`, `$P_{${k}}(x) = ${ptex(LEG[k])}$ なので、$x^{${d}}P_{${k}}(x) = ${ptex([...new Array(d).fill(0), ...LEG[k]])}$ です。`],
            [`Integrating over $[-1,1]$ and multiplying by $\\tfrac{${2 * k + 1}}{2}$ gives $a_{${k}} = ${toFrac(a)}$.`, `$[-1,1]$ で積分して $\\tfrac{${2 * k + 1}}{2}$ を掛けると、$a_{${k}} = ${toFrac(a)}$ です。`],
            [`The full expansion has only ${d % 2 ? 'odd' : 'even'} terms, and its coefficients add up to $1$, since every $P_k(1) = 1$ and $1^{${d}} = 1$.`, `展開全体は${d % 2 ? '奇数' : '偶数'}番目の項だけからなり、すべての $P_k(1) = 1$ で $1^{${d}} = 1$ なので、係数の和は $1$ です。`]],
          set: { basis: 0, N: d },
        };
      }
      if (form === 1) {
        const step = r.chance(0.4), j = r.int(step ? 0 : 1, 4), k = step ? 2 * j + 1 : 2 * j;
        const a = step ? ((j % 2 ? -1 : 1) * 4) / (PI * k) : j === 0 ? 2 / PI : ((j % 2 ? 1 : -1) * 4) / (PI * (4 * j * j - 1));
        const f = step ? '\\operatorname{sign}x' : '|x|';
        return {
          q: [`Expand $f(x) = ${f}$ in Chebyshev polynomials, $f = \\sum_k a_kT_k$, with $a_k = \\tfrac{2}{\\pi}\\int_0^\\pi f(\\cos\\theta)\\cos k\\theta\\,d\\theta$ for $k \\ge 1$ (and half that for $k = 0$). Find $a_{${k}}$ to four decimals.`, `$f(x) = ${f}$ をチェビシェフ多項式で $f = \\sum_k a_kT_k$ と展開します。$k \\ge 1$ では $a_k = \\tfrac{2}{\\pi}\\int_0^\\pi f(\\cos\\theta)\\cos k\\theta\\,d\\theta$（$k = 0$ ではその半分）です。$a_{${k}}$ を小数第 4 位まで求めてください。`],
          a: { type: 'num', v: a, tol: 6e-5, show: step ? `${a < 0 ? '-' : ''}\\tfrac{4}{${k}\\pi}` : j === 0 ? '\\tfrac{2}{\\pi}' : `${a < 0 ? '-' : ''}\\tfrac{4}{${4 * j * j - 1}\\pi}` },
          hint: ['Split the $\\theta$ integral at $\\pi/2$, where $\\cos\\theta$ changes sign.', '$\\cos\\theta$ の符号が変わる $\\pi/2$ で $\\theta$ の積分を分けます。'],
          sol: [[step ? `$f(\\cos\\theta) = 1$ on $(0, \\pi/2)$ and $-1$ on $(\\pi/2, \\pi)$, so $a_k = \\tfrac{2}{\\pi}\\cdot\\tfrac{2\\sin(k\\pi/2)}{k}$.` : `$f(\\cos\\theta) = |\\cos\\theta|$; on $(0,\\pi/2)$, $\\int\\cos\\theta\\cos k\\theta\\,d\\theta$ gives, for even $k = 2j$, $a_{2j} = \\tfrac{4(-1)^{j+1}}{\\pi(4j^2-1)}$.`, step ? `$f(\\cos\\theta)$ は $(0, \\pi/2)$ で $1$、$(\\pi/2, \\pi)$ で $-1$ なので、$a_k = \\tfrac{2}{\\pi}\\cdot\\tfrac{2\\sin(k\\pi/2)}{k}$ です。` : `$f(\\cos\\theta) = |\\cos\\theta|$ です。$(0,\\pi/2)$ で $\\int\\cos\\theta\\cos k\\theta\\,d\\theta$ を計算すると、偶数 $k = 2j$ について $a_{2j} = \\tfrac{4(-1)^{j+1}}{\\pi(4j^2-1)}$ となります。`],
            [`For $k = ${k}$: $a_{${k}} = ${n(a, 5)}$. The coefficients fall like ${step ? '$1/k$ for the jump' : '$1/k^2$ for the kink'}, which is the decay the experiment shows on its logarithmic chart.`, `$k = ${k}$ では $a_{${k}} = ${n(a, 5)}$ です。係数は${step ? '跳びのために $1/k$' : '折れ目のために $1/k^2$'} のように減ります。実験の対数目盛りの図に現れる減り方です。`]],
          set: { basis: 1, tgt: step ? 2 : 1, N: Math.max(k, 6) },
        };
      }
      const nr = r.pick([1, 2, 3]), cs = [r.real(0.3, 0.9, 2), r.real(-0.6, 0.6, 2), r.real(-0.4, 0.4, 2), r.real(-0.25, 0.25, 2)];
      const N = r.int(1, 3), used = cs.slice(0, N + 1), s = used.reduce((a, q) => a + q * q, 0), nrm2 = Math.round((s + r.real(0.02, 0.3, 2)) * 100) / 100, err = Math.sqrt(nrm2 - s);
      return {
        q: [`A function has $\\|f\\|_w^2 = ${n(nrm2)}$ and orthonormal coefficients ${used.map((q, i) => `$c_${i} = ${n(q)}$`).join(', ')}. What is the weighted error $\\|f - S_${N}\\|_w$ of the partial sum $S_${N} = \\sum_{k\\le${N}} c_k\\varphi_k$?`, `ある関数は $\\|f\\|_w^2 = ${n(nrm2)}$ で、正規直交基底での係数は ${used.map((q, i) => `$c_${i} = ${n(q)}$`).join('、')} です。部分和 $S_${N} = \\sum_{k\\le${N}} c_k\\varphi_k$ の重みつき誤差 $\\|f - S_${N}\\|_w$ はいくらですか。`],
        a: { type: 'num', v: err, rel: 1e-3 },
        hint: ['$f - S_N$ is orthogonal to every $\\varphi_k$ with $k \\le N$, so Pythagoras applies.', '$f - S_N$ は $k \\le N$ のすべての $\\varphi_k$ に直交するので、三平方の定理が使えます。'],
        sol: [[`$\\|f\\|_w^2 = \\|S_${N}\\|_w^2 + \\|f - S_${N}\\|_w^2$ and $\\|S_${N}\\|_w^2 = ${used.map((q) => n(q) + '^2').join(' + ')} = ${n(s, 5)}$.`, `$\\|f\\|_w^2 = \\|S_${N}\\|_w^2 + \\|f - S_${N}\\|_w^2$ で、$\\|S_${N}\\|_w^2 = ${used.map((q) => n(q) + '^2').join(' + ')} = ${n(s, 5)}$ です。`],
          [`$\\|f - S_${N}\\|_w = \\sqrt{${n(nrm2)} - ${n(s, 5)}} = ${n(err, 4)}$. No other combination of $\\varphi_0, \\dots, \\varphi_${N}$ does better: the partial sum is the orthogonal projection.`, `$\\|f - S_${N}\\|_w = \\sqrt{${n(nrm2)} - ${n(s, 5)}} = ${n(err, 4)}$ です。$\\varphi_0, \\dots, \\varphi_${N}$ のほかのどんな組み合わせもこれより良くはなりません。部分和は直交射影だからです。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const b = r.int(0, 2), deg = r.int(3, 5), c = polys(b, 6)[deg];
        const rod = b === 0 ? `P_n(x) = \\tfrac{1}{2^nn!}\\tfrac{d^n}{dx^n}(x^2-1)^n` : b === 1 ? `T_n(\\cos\\theta) = \\cos n\\theta` : `H_n(x) = (-1)^ne^{x^2}\\tfrac{d^n}{dx^n}e^{-x^2}`;
        return {
          q: [`Using $${rod}$ (or the three-term recurrence), find the polynomial $${PS[b]}_{${deg}}(x)$.`, `$${rod}$（または三項漸化式）を使って、多項式 $${PS[b]}_{${deg}}(x)$ を求めてください。`],
          a: { type: 'expr', v: pexpr(c), vars: ['x'], dom: { x: [-0.9, 0.9] }, lhs: [`$${PS[b]}_{${deg}}(x) =$`, `$${PS[b]}_{${deg}}(x) =$`] },
          hint: [b === 1 ? 'Expand $\\cos n\\theta$ in powers of $\\cos\\theta$, or run $T_{k+1} = 2xT_k - T_{k-1}$.' : 'The recurrence is quickest: build up from the two lowest polynomials.', b === 1 ? '$\\cos n\\theta$ を $\\cos\\theta$ のべきで展開するか、$T_{k+1} = 2xT_k - T_{k-1}$ を回します。' : '漸化式が最も速いです。最低次の二つから積み上げます。'],
          sol: [[`From $${PS[b]}_{${deg - 2}} = ${ptex(polys(b, 6)[deg - 2])}$ and $${PS[b]}_{${deg - 1}} = ${ptex(polys(b, 6)[deg - 1])}$ the recurrence gives the next one.`, `$${PS[b]}_{${deg - 2}} = ${ptex(polys(b, 6)[deg - 2])}$ と $${PS[b]}_{${deg - 1}} = ${ptex(polys(b, 6)[deg - 1])}$ から、漸化式で次が得られます。`],
            [`$${PS[b]}_{${deg}}(x) = ${ptex(c)}$. It has exactly $${deg}$ real zeros, all ${b === 2 ? 'real and simple' : 'inside $(-1,1)$'}, as the zeros of orthogonal polynomials always are.`, `$${PS[b]}_{${deg}}(x) = ${ptex(c)}$ です。直交多項式の零点はいつもそうであるように、ちょうど $${deg}$ 個の実零点をもち、それらは${b === 2 ? 'すべて単純な実根' : 'すべて $(-1,1)$ の内部'}にあります。`]],
          set: { basis: b, N: deg },
        };
      }
      if (form === 1) {
        const a = r.pick([1, 2, 3, 4, 5]), rho = (1 + Math.sqrt(1 + a * a)) / a;
        return {
          q: [`The Chebyshev coefficients of $f(x) = 1/(1 + ${a * a}x^2)$ decay like $\\varrho^{-k}$. Find $\\varrho$ from the poles of $f$, using $\\varrho = |z_0 + \\sqrt{z_0^2 - 1}|$ for the pole $z_0$ (taking the root that makes it larger than 1).`, `$f(x) = 1/(1 + ${a * a}x^2)$ のチェビシェフ係数は $\\varrho^{-k}$ のように減ります。$f$ の極 $z_0$ から、$\\varrho = |z_0 + \\sqrt{z_0^2 - 1}|$（1 より大きくなる根をとります）を使って $\\varrho$ を求めてください。`],
          a: { type: 'num', v: rho, rel: 1e-4, show: `\\tfrac{1+\\sqrt{${1 + a * a}}}{${a}}` },
          hint: ['The poles are at $z_0 = \\pm i/a$. For $z_0 = i/a$, $\\sqrt{z_0^2-1} = i\\sqrt{1+1/a^2}$.', '極は $z_0 = \\pm i/a$ にあります。$z_0 = i/a$ なら $\\sqrt{z_0^2-1} = i\\sqrt{1+1/a^2}$ です。'],
          sol: [[`$1 + ${a * a}z^2 = 0$ at $z_0 = \\pm i/${a}$. Then $z_0 + \\sqrt{z_0^2 - 1} = i\\bigl(\\tfrac1{${a}} + \\sqrt{1 + \\tfrac1{${a * a}}}\\bigr)$.`, `$1 + ${a * a}z^2 = 0$ となるのは $z_0 = \\pm i/${a}$ です。すると $z_0 + \\sqrt{z_0^2 - 1} = i\\bigl(\\tfrac1{${a}} + \\sqrt{1 + \\tfrac1{${a * a}}}\\bigr)$ です。`],
            [`$\\varrho = \\tfrac{1 + \\sqrt{${1 + a * a}}}{${a}} = ${n(rho, 4)}$. The ellipse with foci $\\pm1$ through the pole sets the rate: the nearer the pole to $[-1,1]$, the slower the coefficients fall${a === 5 ? ', and $a = 5$ is Runge\'s function' : ''}.`, `$\\varrho = \\tfrac{1 + \\sqrt{${1 + a * a}}}{${a}} = ${n(rho, 4)}$ です。焦点 $\\pm1$ で極を通る楕円が速さを決めます。極が $[-1,1]$ に近いほど係数はゆっくり減ります${a === 5 ? '。$a = 5$ がルンゲ関数です' : ''}。`]],
          set: a === 5 ? { basis: 1, tgt: 3, N: 30 } : { basis: 1 },
        };
      }
      const d = r.int(2, 6), even = d % 2 === 0, A = even ? 1 / (d + 1) : 0, B = even ? 0 : 3 / (d + 2);
      return {
        q: [`Find the straight line $S_1(x) = a + bx$ that minimizes $\\int_{-1}^1 (x^{${d}} - S_1)^2\\,dx$, as an expression in $x$.`, `$\\int_{-1}^1 (x^{${d}} - S_1)^2\\,dx$ を最小にする直線 $S_1(x) = a + bx$ を、$x$ の式で求めてください。`],
        a: { type: 'expr', v: even ? `1/${d + 1}+0*x` : `${3}/${d + 2}*x`, vars: ['x'], lhs: ['$S_1(x) =$', '$S_1(x) =$'] },
        hint: ['The best fit is the Legendre partial sum $a_0P_0 + a_1P_1$, with $a_k = \\tfrac{2k+1}{2}\\int_{-1}^1 x^dP_k\\,dx$.', '最良の近似はルジャンドル部分和 $a_0P_0 + a_1P_1$ で、$a_k = \\tfrac{2k+1}{2}\\int_{-1}^1 x^dP_k\\,dx$ です。'],
        sol: [[`$a_0 = \\tfrac12\\int_{-1}^1 x^{${d}}\\,dx = ${toFrac(A)}$ and $a_1 = \\tfrac32\\int_{-1}^1 x^{${d + 1}}\\,dx = ${toFrac(B)}$.`, `$a_0 = \\tfrac12\\int_{-1}^1 x^{${d}}\\,dx = ${toFrac(A)}$、$a_1 = \\tfrac32\\int_{-1}^1 x^{${d + 1}}\\,dx = ${toFrac(B)}$ です。`],
          [`So $S_1(x) = ${even ? toFrac(A) : `${toFrac(B)}\\,x`}$. Least squares with weight 1 is projection onto $P_0, P_1$; with the Chebyshev weight the answer would differ, because the norm being minimized differs.`, `したがって $S_1(x) = ${even ? toFrac(A) : `${toFrac(B)}\\,x`}$ です。重み 1 の最小二乗法は $P_0, P_1$ への射影です。チェビシェフの重みでは最小化するノルムが違うので、答えも変わります。`]],
        set: { basis: 0, N: 1 },
      };
    },
  ];

  /* ---------------- 3. spherical harmonics and Bessel functions ---------------- */
  const besselAsym = (m, x) => Math.sqrt(2 / (PI * x)) * Math.cos(x - (m * PI) / 2 - PI / 4);
  const cphi = (m) => (m === 0 ? '' : m === 1 ? '\\cos\\varphi' : `\\cos ${m}\\varphi`);
  const fact = (k) => { let f = 1; for (let i = 2; i <= k; i++) f *= i; return f; };
  Q['specfn-harmonics-bessel'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const l = r.int(0, 6), m = r.int(0, l);
        return {
          q: [`The spherical harmonic $Y_${l}^${m}$ is an eigenfunction of the Laplacian on the unit sphere, $\\Delta_{S^2}Y = \\mu Y$. What is $\\mu$?`, `球面調和関数 $Y_${l}^${m}$ は単位球面上のラプラシアンの固有関数で、$\\Delta_{S^2}Y = \\mu Y$ です。$\\mu$ はいくらですか。`],
          a: { type: 'int', v: -l * (l + 1) },
          hint: ['The eigenvalue depends on $l$ only, not on $m$.', '固有値は $l$ だけで決まり、$m$ にはよりません。'],
          sol: [['$\\Delta_{S^2}Y_l^m = -l(l+1)\\,Y_l^m$ for every $m$ with $|m| \\le l$.', '$|m| \\le l$ のどの $m$ についても $\\Delta_{S^2}Y_l^m = -l(l+1)\\,Y_l^m$ です。'],
            [`With $l = ${l}$: $\\mu = -${l}\\cdot${l + 1} = ${-l * (l + 1)}$. The eigenvalue is shared by all $${2 * l + 1}$ functions with this $l$, the degeneracy that rotation symmetry forces.`, `$l = ${l}$ では $\\mu = -${l}\\cdot${l + 1} = ${-l * (l + 1)}$ です。この固有値は同じ $l$ をもつ $${2 * l + 1}$ 個の関数すべてに共通で、回転対称性が強いる縮退です。`]],
          set: { kind: 1, l, m },
        };
      }
      if (form === 1) {
        const m = r.int(0, 3), x0 = r.pick([0.05, 0.1, 0.2, 0.3, 0.4]), v = Math.pow(x0 / 2, m) / fact(m);
        return {
          q: [`Near $x = 0$, $J_${m}(x) \\approx (x/2)^{${m}}/${m}!$. Use this to estimate $J_${m}(${n(x0)})$.`, `$x = 0$ の近くでは $J_${m}(x) \\approx (x/2)^{${m}}/${m}!$ です。これを使って $J_${m}(${n(x0)})$ を見積もってください。`],
          a: { type: 'num', v, rel: 1e-3 },
          hint: ['This is the first term of the power series; the next is smaller by a factor of about $x^2/4(m+1)$.', 'べき級数の第 1 項です。次の項はおよそ $x^2/4(m+1)$ 倍だけ小さくなります。'],
          sol: [[`$(${n(x0)}/2)^{${m}}/${m}! = ${n(v, 6)}$.`, `$(${n(x0)}/2)^{${m}}/${m}! = ${n(v, 6)}$ です。`],
            [`The true value differs by about the relative amount $${n((x0 * x0) / (4 * (m + 1)), 4)}$. ${m === 0 ? 'Only $J_0$ is non-zero at the origin.' : `$J_${m}$ starts flat, like $x^{${m}}$: higher orders hug zero until $x \\approx m$.`}`, `真の値との相対的な差はおよそ $${n((x0 * x0) / (4 * (m + 1)), 4)}$ です。${m === 0 ? '原点で 0 でないのは $J_0$ だけです。' : `$J_${m}$ は $x^{${m}}$ のように平らに始まります。高い次数ほど $x \\approx m$ まで 0 に張りつきます。`}`]],
          set: { kind: 1, m },
        };
      }
      const l = r.int(1, 6), m = r.int(0, l), lat = r.chance(0.5);
      return {
        q: [`How many nodal ${lat ? 'circles of latitude (excluding the poles)' : 'great circles through the poles'} does the real spherical harmonic $Y_${l}^${m} \\propto P_${l}^${m}(\\cos\\theta)${cphi(m)}$ have?`, `実球面調和関数 $Y_${l}^${m} \\propto P_${l}^${m}(\\cos\\theta)${cphi(m)}$ には、${lat ? '節線となる緯線（極を除く）' : '両極を通る節線の大円'}がいくつありますか。`],
        a: { type: 'int', v: lat ? l - m : m },
        hint: [lat ? 'Count the zeros of $P_l^m(\\cos\\theta)$ for $0 < \\theta < \\pi$.' : '$\\cos m\\varphi$ vanishes on $2m$ meridians.', lat ? '$0 < \\theta < \\pi$ での $P_l^m(\\cos\\theta)$ の零点を数えます。' : '$\\cos m\\varphi$ は $2m$ 本の経線上で 0 になります。'],
        sol: [[lat ? '$P_l^m(x) = (1-x^2)^{m/2}\\,\\tfrac{d^m}{dx^m}P_l(x)$, and the $m$-th derivative of $P_l$ is a polynomial of degree $l - m$ with all its zeros in $(-1,1)$.' : 'The $2m$ meridians where $\\cos m\\varphi = 0$ pair up into $m$ great circles through both poles.', lat ? '$P_l^m(x) = (1-x^2)^{m/2}\\,\\tfrac{d^m}{dx^m}P_l(x)$ で、$P_l$ の $m$ 階導関数は $l - m$ 次の多項式で、零点はすべて $(-1,1)$ にあります。' : '$\\cos m\\varphi = 0$ となる $2m$ 本の経線が組になり、両極を通る $m$ 本の大円になります。'],
          [`For $(l,m) = (${l},${m})$ that gives $${lat ? l - m : m}$. In all there are $l = ${l}$ nodal lines, ${l - m} of latitude and ${m} through the poles.`, `$(l,m) = (${l},${m})$ では $${lat ? l - m : m}$ です。節線は全部で $l = ${l}$ 本あり、緯線が ${l - m} 本、極を通るものが ${m} 本です。`]],
        set: { kind: 1, l, m },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.int(0, 4), x = r.int(10, 20), v = besselAsym(m, x);
        return {
          q: [`For large $x$, $J_${m}(x) \\approx \\sqrt{2/(\\pi x)}\\,\\cos(x - ${m}\\pi/2 - \\pi/4)$. Evaluate this approximation at $x = ${x}$, four decimals.`, `$x$ が大きいとき $J_${m}(x) \\approx \\sqrt{2/(\\pi x)}\\,\\cos(x - ${m}\\pi/2 - \\pi/4)$ です。この近似を $x = ${x}$ で、小数第 4 位まで求めてください。`],
          a: { type: 'num', v, tol: 6e-5 },
          hint: ['Work in radians: compute the phase $x - m\\pi/2 - \\pi/4$ first.', 'ラジアンで計算します。まず位相 $x - m\\pi/2 - \\pi/4$ を求めます。'],
          sol: [[`The phase is $${x} - ${n((m * PI) / 2 + PI / 4, 4)} = ${n(x - (m * PI) / 2 - PI / 4, 4)}$ and the amplitude $\\sqrt{2/(${x}\\pi)} = ${n(Math.sqrt(2 / (PI * x)), 4)}$.`, `位相は $${x} - ${n((m * PI) / 2 + PI / 4, 4)} = ${n(x - (m * PI) / 2 - PI / 4, 4)}$、振幅は $\\sqrt{2/(${x}\\pi)} = ${n(Math.sqrt(2 / (PI * x)), 4)}$ です。`],
            [`So $J_${m}(${x}) \\approx ${n(v, 4)}$; the true value is $${n(besselJ(m, x), 4)}$. The error falls like $x^{-3/2}$, so the formula is good once $x$ is several times $m$.`, `したがって $J_${m}(${x}) \\approx ${n(v, 4)}$ で、真の値は $${n(besselJ(m, x), 4)}$ です。誤差は $x^{-3/2}$ のように減るので、$x$ が $m$ の数倍あればよく合います。`]],
          set: { kind: 1, m, xq: x },
        };
      }
      if (form === 1) {
        const m = r.int(0, 3), k = r.int(1, 3), j = besselZeros(m, 3)[k - 1], J1 = besselJ(m + 1, j), v = (J1 * J1) / 2;
        return {
          q: [`With $j = j_{${m}${k}} = ${n(j, 4)}$, a zero of $J_${m}$, and $J_${m + 1}(j) = ${n(J1, 5)}$, find $\\int_0^1 J_${m}(jr)^2\\,r\\,dr$.`, `$J_${m}$ の零点 $j = j_{${m}${k}} = ${n(j, 4)}$ と $J_${m + 1}(j) = ${n(J1, 5)}$ を使って、$\\int_0^1 J_${m}(jr)^2\\,r\\,dr$ を求めてください。`],
          a: { type: 'num', v, rel: 2e-3 },
          hint: ['At a zero of $J_m$ the normalization integral is $\\tfrac12 J_{m+1}(j)^2$.', '$J_m$ の零点では、規格化の積分は $\\tfrac12 J_{m+1}(j)^2$ です。'],
          sol: [['Multiply Bessel\'s equation by $r^2R\'$ and integrate: at a zero of $J_m$ this gives $\\int_0^1 J_m(jr)^2 r\\,dr = \\tfrac12 J_m\'(j)^2 = \\tfrac12 J_{m+1}(j)^2$.', 'ベッセルの方程式に $r^2R\'$ を掛けて積分すると、$J_m$ の零点では $\\int_0^1 J_m(jr)^2 r\\,dr = \\tfrac12 J_m\'(j)^2 = \\tfrac12 J_{m+1}(j)^2$ が得られます。'],
            [`$\\tfrac12(${n(J1, 5)})^2 = ${n(v, 5)}$. This is the diagonal of the Gram matrix in the experiment; the weight $r$ is what makes the off-diagonal entries vanish.`, `$\\tfrac12(${n(J1, 5)})^2 = ${n(v, 5)}$ です。実験のグラム行列の対角成分にあたり、非対角成分を 0 にするのは重み $r$ です。`]],
          set: { kind: 1, m },
        };
      }
      const l = r.int(0, 6), pole = r.chance(0.6), th = pole ? 0 : r.pick([30, 45, 60, 90]), x = Math.cos((th * PI) / 180), v = Math.sqrt((2 * l + 1) / (4 * PI)) * assocP(l, 0, x);
      return {
        q: [`Evaluate the normalized zonal harmonic $Y_${l}^0(\\theta) = \\sqrt{\\tfrac{${2 * l + 1}}{4\\pi}}\\,P_${l}(\\cos\\theta)$ at $\\theta = ${th}^\\circ$. Four decimals.`, `規格化された帯球調和関数 $Y_${l}^0(\\theta) = \\sqrt{\\tfrac{${2 * l + 1}}{4\\pi}}\\,P_${l}(\\cos\\theta)$ を $\\theta = ${th}^\\circ$ で求めてください。小数第 4 位まで答えてください。`],
        a: { type: 'num', v, tol: 6e-5 },
        hint: [pole ? 'Every Legendre polynomial has $P_l(1) = 1$.' : `Compute $\\cos ${th}^\\circ$ and run the Legendre recurrence.`, pole ? 'どのルジャンドル多項式も $P_l(1) = 1$ です。' : `$\\cos ${th}^\\circ$ を計算してルジャンドルの漸化式を回します。`],
        sol: [[`$\\cos ${th}^\\circ = ${n(x, 4)}$ and $P_${l}(${n(x, 4)}) = ${n(assocP(l, 0, x), 5)}$.`, `$\\cos ${th}^\\circ = ${n(x, 4)}$、$P_${l}(${n(x, 4)}) = ${n(assocP(l, 0, x), 5)}$ です。`],
          [`$Y_${l}^0 = \\sqrt{${2 * l + 1}/4\\pi}\\times${n(assocP(l, 0, x), 5)} = ${n(v, 4)}$. The factor makes $\\int|Y|^2\\,d\\Omega = 1$ over the sphere.`, `$Y_${l}^0 = \\sqrt{${2 * l + 1}/4\\pi}\\times${n(assocP(l, 0, x), 5)} = ${n(v, 4)}$ です。この係数で球面全体の $\\int|Y|^2\\,d\\Omega = 1$ になります。`]],
        set: { kind: 1, l, m: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const m = r.int(0, 2), K = 3, cf = []; for (let s = 0; s < K; s++) { let f = 1; for (let i = 1; i <= s; i++) f *= i; let g = 1; for (let i = 1; i <= s + m; i++) g *= i; cf.push(((s % 2 ? -1 : 1) / (f * g)) / Math.pow(2, 2 * s + m)); }
        const ex = cf.map((c, s) => `${c < 0 ? '-' : '+'}${Math.abs(c)}*x^${2 * s + m}`).join('').replace(/^\+/, '');
        const tex = terms(cf.map((c, s) => [c, `x^{${2 * s + m}}`]), { d: 8 });
        return {
          q: [`Bessel's equation $x^2y'' + xy' + (x^2 - ${m * m})y = 0$ has the solution $J_${m}(x) = \\sum_{s\\ge0} a_sx^{2s+${m}}$, regular at $0$, with $a_0 = 1/(2^${m}\\,${m}!)$. Find the series up to the $x^{${2 * K - 2 + m}}$ term.`, `ベッセルの方程式 $x^2y'' + xy' + (x^2 - ${m * m})y = 0$ には、$0$ で正則な解 $J_${m}(x) = \\sum_{s\\ge0} a_sx^{2s+${m}}$（$a_0 = 1/(2^${m}\\,${m}!)$）があります。$x^{${2 * K - 2 + m}}$ の項までの級数を求めてください。`],
          a: { type: 'expr', v: ex, vars: ['x'], dom: { x: [0.2, 1.5] }, lhs: [`$J_${m}(x) \\approx$`, `$J_${m}(x) \\approx$`] },
          hint: ['Substituting gives the recurrence $a_s = -a_{s-1}/\\bigl(4s(s+m)\\bigr)$.', '代入すると漸化式 $a_s = -a_{s-1}/\\bigl(4s(s+m)\\bigr)$ が得られます。'],
          sol: [[`The coefficient of $x^{2s+${m}}$ in the equation is $\\bigl((2s+${m})^2 - ${m * m}\\bigr)a_s + a_{s-1} = 4s(s+${m})a_s + a_{s-1} = 0$.`, `方程式の $x^{2s+${m}}$ の係数は $\\bigl((2s+${m})^2 - ${m * m}\\bigr)a_s + a_{s-1} = 4s(s+${m})a_s + a_{s-1} = 0$ です。`],
            [`From $a_0 = ${n(cf[0], 6)}$: $J_${m}(x) \\approx ${tex}$. The terms alternate and their ratio falls like $x^2/4s^2$, so the series converges for every $x$; the zeros $j_{mn}$ are where the full sum crosses zero.`, `$a_0 = ${n(cf[0], 6)}$ から $J_${m}(x) \\approx ${tex}$ です。項は符号が交互に変わり、比は $x^2/4s^2$ のように小さくなるので、級数はどの $x$ でも収束します。零点 $j_{mn}$ は、和全体が 0 を横切るところです。`]],
          set: { kind: 1, m },
        };
      }
      if (form === 1) {
        const half = r.chance(0.5);
        return {
          q: [half ? 'The series for $J_{1/2}(x)$ sums to an elementary function. Find $J_{1/2}(x)$ in closed form.' : 'The functions of half-integer order are elementary: $J_{1/2}(x) = \\sqrt{2/(\\pi x)}\\sin x$. Use the recurrence $J_{\\nu+1} = \\tfrac{2\\nu}{x}J_\\nu - J_{\\nu-1}$ with $J_{-1/2}(x) = \\sqrt{2/(\\pi x)}\\cos x$ to find $J_{3/2}(x)$.',
            half ? '$J_{1/2}(x)$ の級数は初等関数になります。$J_{1/2}(x)$ を閉じた形で求めてください。' : '半整数次の関数は初等関数です。$J_{1/2}(x) = \\sqrt{2/(\\pi x)}\\sin x$ です。漸化式 $J_{\\nu+1} = \\tfrac{2\\nu}{x}J_\\nu - J_{\\nu-1}$ と $J_{-1/2}(x) = \\sqrt{2/(\\pi x)}\\cos x$ を使って $J_{3/2}(x)$ を求めてください。'],
          a: { type: 'expr', v: half ? 'sqrt(2/(pi*x))*sin(x)' : 'sqrt(2/(pi*x))*(sin(x)/x-cos(x))', vars: ['x'], dom: { x: [0.5, 3] }, lhs: [half ? '$J_{1/2}(x) =$' : '$J_{3/2}(x) =$', half ? '$J_{1/2}(x) =$' : '$J_{3/2}(x) =$'] },
          hint: [half ? 'Write $\\Gamma(k + \\tfrac32)$ with double factorials; the sum becomes the sine series divided by $\\sqrt x$.' : 'Take $\\nu = \\tfrac12$ in the recurrence.', half ? '$\\Gamma(k + \\tfrac32)$ を二重階乗で書くと、和は正弦の級数を $\\sqrt x$ で割ったものになります。' : '漸化式で $\\nu = \\tfrac12$ とおきます。'],
          sol: half ? [['$J_{1/2}(x) = \\sum_k \\frac{(-1)^k (x/2)^{2k+1/2}}{k!\\,\\Gamma(k+3/2)}$ and $k!\\,\\Gamma(k+\\tfrac32) = \\frac{(2k+1)!\\sqrt\\pi}{2^{2k+1}}$.', '$J_{1/2}(x) = \\sum_k \\frac{(-1)^k (x/2)^{2k+1/2}}{k!\\,\\Gamma(k+3/2)}$ で、$k!\\,\\Gamma(k+\\tfrac32) = \\frac{(2k+1)!\\sqrt\\pi}{2^{2k+1}}$ です。'],
            ['So $J_{1/2}(x) = \\sqrt{\\tfrac{2}{\\pi x}}\\sum_k \\frac{(-1)^kx^{2k+1}}{(2k+1)!} = \\sqrt{\\tfrac{2}{\\pi x}}\\sin x$: here the asymptotic form is exact, and the zeros are exactly $n\\pi$.', 'したがって $J_{1/2}(x) = \\sqrt{\\tfrac{2}{\\pi x}}\\sum_k \\frac{(-1)^kx^{2k+1}}{(2k+1)!} = \\sqrt{\\tfrac{2}{\\pi x}}\\sin x$ です。この場合は漸近形が厳密に成り立ち、零点はちょうど $n\\pi$ です。']]
            : [['With $\\nu = \\tfrac12$: $J_{3/2} = \\tfrac1x J_{1/2} - J_{-1/2}$.', '$\\nu = \\tfrac12$ とすると $J_{3/2} = \\tfrac1x J_{1/2} - J_{-1/2}$ です。'],
              ['$J_{3/2}(x) = \\sqrt{\\tfrac{2}{\\pi x}}\\bigl(\\tfrac{\\sin x}{x} - \\cos x\\bigr)$, which is $\\sqrt{2x/\\pi}$ times the spherical Bessel function $j_1(x)$ of the radial Schrödinger equation.', '$J_{3/2}(x) = \\sqrt{\\tfrac{2}{\\pi x}}\\bigl(\\tfrac{\\sin x}{x} - \\cos x\\bigr)$ で、これは動径方向のシュレーディンガー方程式に現れる球ベッセル関数 $j_1(x)$ の $\\sqrt{2x/\\pi}$ 倍です。']],
          set: { kind: 1 },
        };
      }
      if (form === 2) {
        const m = r.int(0, 4), k = r.int(2, 5), est = (k + m / 2 - 0.25) * PI, j = besselZeros(m, 5)[k - 1];
        return {
          q: [`The asymptotic form predicts the zeros of $J_${m}$. Use it to estimate $j_{${m}${k}}$, the ${ORD[k - 1]} positive zero.`, `漸近形から $J_${m}$ の零点が予測できます。それを使って、第 ${k} 正零点 $j_{${m}${k}}$ を見積もってください。`],
          a: { type: 'num', v: est, rel: 1e-4, show: `${frac(4 * k + 2 * m - 1, 4)}\\pi` },
          hint: ['The cosine vanishes when its phase is an odd multiple of $\\pi/2$; count which one is the $n$-th positive zero.', '余弦は位相が $\\pi/2$ の奇数倍のとき 0 になります。どれが第 $n$ 正零点にあたるかを数えます。'],
          sol: [[`$\\cos(x - ${m}\\pi/2 - \\pi/4) = 0$ when $x = (n + ${m}/2 - \\tfrac14)\\pi$, $n = 1, 2, \\dots$ (McMahon's leading term).`, `$\\cos(x - ${m}\\pi/2 - \\pi/4) = 0$ となるのは $x = (n + ${m}/2 - \\tfrac14)\\pi$（$n = 1, 2, \\dots$）のときです（マクマホンの主要項）。`],
            [`For $n = ${k}$: $j_{${m}${k}} \\approx ${frac(4 * k + 2 * m - 1, 4)}\\pi = ${n(est, 4)}$, against the true $${n(j, 4)}$. McMahon's next term, $-(4m^2-1)/(8x)$, accounts for most of the difference, and it shrinks as the zeros move out.`, `$n = ${k}$ では $j_{${m}${k}} \\approx ${frac(4 * k + 2 * m - 1, 4)}\\pi = ${n(est, 4)}$ で、真の値は $${n(j, 4)}$ です。差の大部分はマクマホンの展開の次の項 $-(4m^2-1)/(8x)$ で説明でき、零点が遠くなるほどこの項は小さくなります。`]],
          set: { kind: 1, m },
        };
      }
      const l = r.int(1, 6), m = r.int(0, l), dom = m === 0 ? l + 1 : 2 * m * (l - m + 1);
      return {
        q: [`Into how many regions do the nodal lines of the real spherical harmonic $Y_${l}^${m} \\propto P_${l}^${m}(\\cos\\theta)${cphi(m)}$ cut the sphere?`, `実球面調和関数 $Y_${l}^${m} \\propto P_${l}^${m}(\\cos\\theta)${cphi(m)}$ の節線は、球面をいくつの領域に分けますか。`],
        a: { type: 'int', v: dom },
        hint: ['There are $l - m$ nodal latitudes and $2m$ nodal meridians; count the bands and the slices of each band.', '節線は $l - m$ 本の緯線と $2m$ 本の経線です。帯の数と、それぞれの帯の切れ目の数を数えます。'],
        sol: [[`The $${l - m}$ nodal latitudes cut the sphere into $${l - m + 1}$ bands${m === 0 ? '; with $m = 0$ there are no meridians' : `, and the $${2 * m}$ nodal meridians cut each band into $${2 * m}$ pieces`}.`, `$${l - m}$ 本の節線の緯線は球面を $${l - m + 1}$ 個の帯に分け${m === 0 ? 'ます。$m = 0$ では経線はありません' : `、$${2 * m}$ 本の節線の経線がそれぞれの帯を $${2 * m}$ 個に分けます`}。`],
          [`So there are $${dom}$ regions, with the sign of $Y$ alternating across every nodal line, like a chessboard on the sphere. Compare Courant's theorem: the eigenfunction for the $k$-th eigenvalue has at most $k$ nodal domains.`, `したがって領域は $${dom}$ 個で、どの節線を越えても $Y$ の符号が変わり、球面上の市松模様のようになります。クーランの定理と比べてください。第 $k$ 固有値の固有関数の節領域は高々 $k$ 個です。`]],
        set: { kind: 1, l, m },
      };
    },
  ];

  /* ---------- helpers for experiments 4 to 6 ---------- */
  // a string plucked to height 1 at a: b_n = 2 sin(n pi a) / (n^2 pi^2 a (1 - a)); the share of the energy in mode n
  const pluckB = (nn, a) => (2 * Math.sin(nn * PI * a)) / (nn * nn * PI * PI * a * (1 - a));
  const pluckShare = (nn, a) => (2 * Math.sin(nn * PI * a) ** 2) / (nn * nn * PI * PI * a * (1 - a));
  const pluckShape = (a, x) => { let y = ((x % 2) + 2) % 2; const s = y > 1 ? -1 : 1; if (y > 1) y = 2 - y; return s * (y <= a ? y / a : (1 - y) / (1 - a)); };   // odd, period 2
  const NOTE = [[82.41, 'E2'], [110, 'A2'], [146.8, 'D3'], [196, 'G3'], [246.9, 'B3'], [329.6, 'E4'], [440, 'A4'], [659.3, 'E5']];
  // Gamma on the real axis (Lanczos, g = 7) with the reflection formula
  const LAN = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  const gam = (x) => { if (x < 0.5) return PI / (Math.sin(PI * x) * gam(1 - x)); let s = LAN[0]; for (let i = 1; i < 9; i++) s += LAN[i] / (x - 1 + i); const t = x + 6.5; return Math.sqrt(TAU) * Math.pow(t, x - 0.5) * Math.exp(-t) * s; };
  // Gamma(m + 1/2) = (p / q) sqrt(pi), p / q in lowest terms (both are powers of 2 against odd products)
  const halfGam = (m) => { let p = 1, q = 1; for (let k = 0; k < m; k++) { p *= 2 * k + 1; q *= 2; } for (let k = 0; k > m; k--) { p *= -2; q *= 1 - 2 * k; } return [p, q]; };
  const rootPi = ([p, q]) => (q === 1 ? `${p === 1 ? '' : p === -1 ? '-' : p}\\sqrt{\\pi}` : `${frac(p, q)}\\sqrt{\\pi}`);
  const halfTeX = (m) => frac(2 * m + 1, 2);
  // Ai(x) from its Maclaurin series (good to about 1e-5 at x = -11 and far better nearer 0) and its zeros; WKB levels of the bouncer
  const airy = (x) => { let f = 1, g = x, sf = 1, sg = x; for (let k = 1; k < 90; k++) { f *= (x * x * x) / ((3 * k - 1) * (3 * k)); g *= (x * x * x) / ((3 * k) * (3 * k + 1)); sf += f; sg += g; } return 0.355028053887817239 * sf - 0.258819403792806798 * sg; };
  const wkbLev = (nn) => Math.pow(1.5 * PI * (nn - 0.25), 2 / 3);
  const airyLev = (nn) => { const w = wkbLev(nn); return bisect((e) => airy(-e), w - 0.05, w + 0.05, 80); };
  const PEV = 0.6016, L0 = 5.87, PLANCK = 4.13567e-15;    // neutron: m g l0 in peV, l0 in micrometers, h in eV s

  /* ---------------- 4. the plucked string ---------------- */
  Q['specfn-plucked-string'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [p, q] = r.pick([[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [3, 10], [7, 10], [1, 3], [2, 3], [1, 6], [5, 6], [1, 7], [2, 7], [1, 8], [3, 8]]), a = p / q, on = Math.abs(a * 100 - Math.round(a * 100)) < 1e-9;
        return {
          q: [`A string of length $1$ is plucked at $a = ${frac(p, q)}$. What is the lowest harmonic number $n$ that does not sound at all?`, `長さ $1$ の弦を $a = ${frac(p, q)}$ ではじきます。まったく鳴らない倍音のうち、最も低いものの番号 $n$ を求めてください。`],
          a: { type: 'int', v: q },
          hint: ['Mode $n$ is silent when it has a node at the plucking point, $\\sin(n\\pi a) = 0$.', 'はじいた点に節があるとき、つまり $\\sin(n\\pi a) = 0$ のとき、第 $n$ モードは鳴りません。'],
          sol: [['The coefficient is $b_n \\propto \\sin(n\\pi a)/n^2$, which vanishes exactly when $na$ is a whole number.', '係数は $b_n \\propto \\sin(n\\pi a)/n^2$ で、$na$ が整数のときにちょうど 0 になります。'],
            [`$n\\cdot${frac(p, q)}$ is a whole number first at $n = ${q}$. Its multiples $${2 * q}, ${3 * q}, \\dots$ are missing too, and that gap is what the ear hears as the color of this plucking position.`, `$n\\cdot${frac(p, q)}$ が初めて整数になるのは $n = ${q}$ です。その倍数 $${2 * q}, ${3 * q}, \\dots$ も欠け、この欠け方がこのはじく位置の音色になります。`]],
          set: on ? { kind: 0, a: Math.round(a * 100) / 100, t: 0 } : undefined,
        };
      }
      if (form === 1) {
        const [f0, nm] = r.pick(NOTE), k = r.int(2, 9), v = k * f0;
        return {
          q: [`An ideal string sounds the note ${nm} with fundamental $${n(f0)}\\ \\text{Hz}$. At what frequency does its mode $\\sin(${k}\\pi x)$ vibrate?`, `理想的な弦が ${nm}（基本音 $${n(f0)}\\ \\text{Hz}$）で鳴っています。モード $\\sin(${k}\\pi x)$ の振動数はいくつですか。`],
          a: { type: 'num', v, rel: 2e-3, unit: ['Hz', 'Hz'] },
          hint: ['Mode $n$ oscillates as $\\cos(n\\pi t)$: its frequency is $n$ times the fundamental.', '第 $n$ モードは $\\cos(n\\pi t)$ で振動するので、振動数は基本音の $n$ 倍です。'],
          sol: [[`The eigenvalue is $\\lambda_{${k}} = (${k}\\pi)^2$ and the frequency goes with $\\sqrt{\\lambda}$, so it is $${k}$ times the fundamental.`, `固有値は $\\lambda_{${k}} = (${k}\\pi)^2$ で、振動数は $\\sqrt{\\lambda}$ に比例するので、基本音の $${k}$ 倍です。`],
            [`$${k}\\times${n(f0)} = ${n(v)}\\ \\text{Hz}$. Whole-number ratios are what make a string sound pitched; a drum, whose eigenvalues are Bessel zeros, has none.`, `$${k}\\times${n(f0)} = ${n(v)}\\ \\text{Hz}$ です。整数比だから弦の音には高さがはっきり聞こえます。固有値がベッセル関数の零点である太鼓には、この整数比がありません。`]],
          set: { kind: 0, N: k },
        };
      }
      const kind = r.int(0, 2), P3 = [2, 1, 3], nm = [['a triangular pluck, with one corner', '角が一つある三角形のはじき'], ['a block, with two jumps', '跳びが二つある箱形'], ['a smooth bump whose slope is continuous but whose curvature jumps', '傾きは連続で曲率が跳ぶ滑らかなこぶ']][kind];
      return {
        q: [`The initial shape is ${nm[0]}. How fast do its sine coefficients $b_n$ fall for large $n$?`, `初期の形は${nm[1]}です。正弦の係数 $b_n$ は、大きな $n$ でどのくらい速く減りますか。`],
        a: { type: 'choice', opts: [['like $n^{-1}$', '$n^{-1}$ のように'], ['like $n^{-2}$', '$n^{-2}$ のように'], ['like $n^{-3}$', '$n^{-3}$ のように'], ['like $e^{-n}$', '$e^{-n}$ のように']], v: P3[kind] - 1, fixed: true },
        hint: ['Integrate $\\int f\\sin(n\\pi x)\\,dx$ by parts until a jump appears; each step gains a factor $1/n$.', '$\\int f\\sin(n\\pi x)\\,dx$ を跳びが現れるまで部分積分します。1 回ごとに $1/n$ がつきます。'],
        sol: [['Integrating by parts moves the derivative onto $f$ and brings out a factor $1/(n\\pi)$ each time; the process stops at the first derivative that jumps.', '部分積分のたびに微分が $f$ に移り、$1/(n\\pi)$ が前に出ます。初めて跳びをもつ導関数のところで止まります。'],
          [['Here $f$ is continuous and $f\'$ jumps at the corner, so $b_n\\sim n^{-2}$.', 'ここでは $f$ は連続で、$f\'$ が角で跳ぶので $b_n\\sim n^{-2}$ です。'], ['Here $f$ itself jumps, so $b_n\\sim n^{-1}$ and the partial sums overshoot at the edges (Gibbs).', 'ここでは $f$ 自身が跳ぶので $b_n\\sim n^{-1}$ で、部分和は縁で行き過ぎます（ギブス現象）。'], ['Here $f$ and $f\'$ are continuous and $f\'\'$ jumps, so $b_n\\sim n^{-3}$: a few modes are enough.', 'ここでは $f$ と $f\'$ が連続で $f\'\'$ が跳ぶので $b_n\\sim n^{-3}$ で、少ないモードで足ります。']][kind]],
        set: { kind, N: 20, t: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2), a = r.int(2, 18) * 0.05, A = n(a, 2), aS = Math.round(a * 100) / 100;
      if (form === 0) {
        let k; do { k = r.int(1, 7); } while (Math.abs(Math.sin(k * PI * a)) < 1e-9);
        const v = pluckB(k, a);
        return {
          q: [`A string is plucked to height $1$ at $a = ${A}$. Find the coefficient $b_{${k}}$ in $u(x,0) = \\sum b_n\\sin(n\\pi x)$, to four decimals.`, `弦を $a = ${A}$ で高さ $1$ まではじきます。$u(x,0) = \\sum b_n\\sin(n\\pi x)$ の係数 $b_{${k}}$ を小数第 4 位まで求めてください。`],
          a: { type: 'num', v, tol: 1.01e-4 },
          hint: ['$b_n = \\dfrac{2\\sin(n\\pi a)}{n^2\\pi^2\\,a(1-a)}$.', '$b_n = \\dfrac{2\\sin(n\\pi a)}{n^2\\pi^2\\,a(1-a)}$ です。'],
          sol: [[`Two integrations by parts leave only the corner, where the slope drops from $1/a$ to $-1/(1-a)$, so $b_n = 2\\sin(n\\pi a)/\\bigl(n^2\\pi^2a(1-a)\\bigr)$.`, `部分積分を 2 回行うと、傾きが $1/a$ から $-1/(1-a)$ へ落ちる角だけが残り、$b_n = 2\\sin(n\\pi a)/\\bigl(n^2\\pi^2a(1-a)\\bigr)$ です。`],
            [`$\\sin(${n(k * a, 2)}\\pi) = ${n(Math.sin(k * PI * a), 4)}$ and $${k * k}\\pi^2\\cdot${A}\\cdot${n(1 - a, 2)} = ${n(k * k * PI * PI * a * (1 - a), 4)}$.`, `$\\sin(${n(k * a, 2)}\\pi) = ${n(Math.sin(k * PI * a), 4)}$、$${k * k}\\pi^2\\cdot${A}\\cdot${n(1 - a, 2)} = ${n(k * k * PI * PI * a * (1 - a), 4)}$ です。`],
            [`$b_{${k}} = ${n(v, 4)}$. ${v < 0 ? 'The minus sign means this mode starts with its first loop below the axis.' : 'A positive sign means this mode starts with its first loop above the axis.'}`, `$b_{${k}} = ${n(v, 4)}$ です。${v < 0 ? '負の符号は、このモードの最初の山が軸の下から始まることを表します。' : '正の符号は、このモードの最初の山が軸の上から始まることを表します。'}`]],
          set: { kind: 0, a: aS, N: k, t: 0 },
        };
      }
      if (form === 1) {
        let k; do { k = r.int(1, 4); } while (Math.abs(Math.sin(k * PI * a)) < 1e-9);
        const v = 100 * pluckShare(k, a);
        return {
          q: [`A string is plucked at $a = ${A}$. What percentage of its energy is in mode $${k}$?`, `弦を $a = ${A}$ ではじきます。エネルギーの何パーセントが第 $${k}$ モードにありますか。`],
          a: { type: 'num', v, tol: Math.max(0.02, 0.005 * v), unit: ['%', '%'] },
          hint: ['Mode $n$ holds $(n\\pi b_n)^2/4$; the whole string holds $\\tfrac12\\int f\'^2\\,dx = \\dfrac{1}{2a(1-a)}$.', '第 $n$ モードは $(n\\pi b_n)^2/4$ を、弦全体は $\\tfrac12\\int f\'^2\\,dx = \\dfrac{1}{2a(1-a)}$ をもちます。'],
          sol: [[`$b_{${k}} = ${n(pluckB(k, a), 4)}$, so the mode holds $(${k}\\pi b_{${k}})^2/4 = ${n(Math.pow(k * PI * pluckB(k, a), 2) / 4, 4)}$.`, `$b_{${k}} = ${n(pluckB(k, a), 4)}$ なので、このモードは $(${k}\\pi b_{${k}})^2/4 = ${n(Math.pow(k * PI * pluckB(k, a), 2) / 4, 4)}$ をもちます。`],
            [`The total is $\\dfrac{1}{2\\cdot${A}\\cdot${n(1 - a, 2)}} = ${n(1 / (2 * a * (1 - a)), 4)}$, the work done in pulling the string aside.`, `全体は $\\dfrac{1}{2\\cdot${A}\\cdot${n(1 - a, 2)}} = ${n(1 / (2 * a * (1 - a)), 4)}$ で、弦を引くのにした仕事です。`],
            [`The share is $${n(v, 2)}\\%$. It stays there forever: in the ideal string the modes never exchange energy.`, `割合は $${n(v, 2)}\\%$ です。理想的な弦ではモードはエネルギーをやりとりしないので、この割合はずっと変わりません。`]],
          set: { kind: 0, a: aS, N: k, t: 0 },
        };
      }
      const x = r.int(2, 18) * 0.05, t = r.int(1, 19) * 0.05, p = pluckShape(a, x - t), q = pluckShape(a, x + t), v = 0.5 * (p + q), xm = Math.round((x - t) * 100) / 100, xp = Math.round((x + t) * 100) / 100;
      return {
        q: [`A string is plucked to height $1$ at $a = ${A}$ and released at $t = 0$ (wave speed $1$, length $1$). Where is the point $x = ${n(x, 2)}$ at time $t = ${n(t, 2)}$? Give $u$ to three decimals.`, `弦を $a = ${A}$ で高さ $1$ まではじき、$t = 0$ に放します（波の速さ $1$、長さ $1$）。時刻 $t = ${n(t, 2)}$ での点 $x = ${n(x, 2)}$ の変位 $u$ を小数第 3 位まで求めてください。`],
        a: { type: 'num', v, tol: 1.1e-3 },
        hint: ['Use $u = \\tfrac12\\bigl(F(x-t)+F(x+t)\\bigr)$, where $F$ continues the shape as an odd function of period $2$.', '$u = \\tfrac12\\bigl(F(x-t)+F(x+t)\\bigr)$ を使います。$F$ は形を周期 $2$ の奇関数として延ばしたものです。'],
        sol: [[`The two copies are read at $x-t = ${n(xm, 2)}$ and $x+t = ${n(xp, 2)}$${xm < 0 || xp > 1 ? '; outside $[0,1]$ use $F(-x) = -F(x)$ and $F(2-x) = -F(x)$' : ''}.`, `二つのコピーを $x-t = ${n(xm, 2)}$ と $x+t = ${n(xp, 2)}$ で読みます。${xm < 0 || xp > 1 ? '$[0,1]$ の外では $F(-x) = -F(x)$ と $F(2-x) = -F(x)$ を使います。' : ''}`],
          [`$F(${n(xm, 2)}) = ${n(p, 4)}$ and $F(${n(xp, 2)}) = ${n(q, 4)}$.`, `$F(${n(xm, 2)}) = ${n(p, 4)}$、$F(${n(xp, 2)}) = ${n(q, 4)}$ です。`],
          [`$u = ${n(v, 4)}$. The infinite sum $\\sum b_n\\sin(n\\pi x)\\cos(n\\pi t)$ gives exactly this number, because $\\sin A\\cos B$ is half a sum of two sines.`, `$u = ${n(v, 4)}$ です。$\\sin A\\cos B$ は二つの正弦の和の半分なので、無限和 $\\sum b_n\\sin(n\\pi x)\\cos(n\\pi t)$ もちょうどこの値になります。`]],
        set: { kind: 0, a: aS, t: Math.round(t * 100) / 100, N: 40 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.pick([0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.6, 0.65, 0.7, 0.75, 0.8, 0.85, 0.9]), rat = Math.cos(PI * a) / 2, R = Number(rat.toFixed(4)), v = Math.acos(2 * R) / PI;
        return {
          q: [`A recording of an ideal plucked string gives $b_2/b_1 = ${n(R, 4)}$. Where was it plucked? Give $a$ to two decimals.`, `理想的な弦をはじいた録音から $b_2/b_1 = ${n(R, 4)}$ がわかりました。はじいた位置 $a$ を小数第 2 位まで求めてください。`],
          a: { type: 'num', v, tol: 5.1e-3 },
          hint: ['Take the ratio of the two coefficients and use $\\sin2\\theta = 2\\sin\\theta\\cos\\theta$.', '二つの係数の比をとり、$\\sin2\\theta = 2\\sin\\theta\\cos\\theta$ を使います。'],
          sol: [['$\\dfrac{b_2}{b_1} = \\dfrac{\\sin(2\\pi a)}{4\\sin(\\pi a)} = \\tfrac12\\cos(\\pi a)$: the unknown height of the pluck cancels.', '$\\dfrac{b_2}{b_1} = \\dfrac{\\sin(2\\pi a)}{4\\sin(\\pi a)} = \\tfrac12\\cos(\\pi a)$ で、未知のはじきの高さは消えます。'],
            [`So $\\cos(\\pi a) = ${n(2 * R, 4)}$ and $a = \\arccos(${n(2 * R, 4)})/\\pi = ${n(v, 3)}$.`, `したがって $\\cos(\\pi a) = ${n(2 * R, 4)}$、$a = \\arccos(${n(2 * R, 4)})/\\pi = ${n(v, 3)}$ です。`],
            [`${a < 0.5 ? 'A positive ratio means the pluck was nearer $x = 0$.' : 'A negative ratio means the pluck was nearer $x = 1$.'} The sign is lost if only loudness $|b_n|$ is recorded, and then $a$ and $1-a$ sound the same.`, `${a < 0.5 ? '比が正なので、はじいた位置は $x = 0$ の側です。' : '比が負なので、はじいた位置は $x = 1$ の側です。'}音の大きさ $|b_n|$ だけを録ると符号は失われ、$a$ と $1-a$ は同じ音になります。`]],
          set: { kind: 0, a, N: 2, t: 0 },
        };
      }
      if (form === 1) {
        const c = r.int(1, 9);
        return {
          q: [`The string starts from the parabola $f(x) = ${c === 1 ? '' : c}x(1-x)$. Find $b_n$ for odd $n$, as a formula in $n$.`, `弦が放物線 $f(x) = ${c === 1 ? '' : c}x(1-x)$ から動き始めます。奇数の $n$ に対する $b_n$ を $n$ の式で求めてください。`],
          a: { type: 'expr', v: `${8 * c}/(n^3*pi^3)`, vars: ['n'], dom: { n: [1, 9] }, lhs: ['$b_n =$', '$b_n =$'] },
          hint: ['Integrate by parts twice: $f$ vanishes at both ends and $f\'\'$ is constant.', '部分積分を 2 回行います。$f$ は両端で 0、$f\'\'$ は定数です。'],
          sol: [[`Since $f(0) = f(1) = 0$, two integrations by parts give $b_n = -\\dfrac{2}{n^2\\pi^2}\\int_0^1 f\'\'\\sin(n\\pi x)\\,dx$ with $f\'\' = ${-2 * c}$.`, `$f(0) = f(1) = 0$ なので、部分積分を 2 回行うと $f\'\' = ${-2 * c}$ として $b_n = -\\dfrac{2}{n^2\\pi^2}\\int_0^1 f\'\'\\sin(n\\pi x)\\,dx$ です。`],
            [`$\\int_0^1\\sin(n\\pi x)\\,dx = \\dfrac{1-\\cos n\\pi}{n\\pi}$, which is $\\dfrac{2}{n\\pi}$ for odd $n$ and $0$ for even $n$.`, `$\\int_0^1\\sin(n\\pi x)\\,dx = \\dfrac{1-\\cos n\\pi}{n\\pi}$ で、奇数の $n$ では $\\dfrac{2}{n\\pi}$、偶数では $0$ です。`],
            [`So $b_n = \\dfrac{${8 * c}}{n^3\\pi^3}$. The cube comes from the ends: continued as an odd function, the parabola has a jump in curvature at $x = 0$ and $x = 1$.`, `したがって $b_n = \\dfrac{${8 * c}}{n^3\\pi^3}$ です。3 乗になるのは端のためです。奇関数として延ばすと、放物線の曲率は $x = 0$ と $x = 1$ で跳びます。`]],
        };
      }
      let a, pct, N, s0, s1;
      do { a = r.int(2, 18) * 0.05; pct = r.pick([75, 80, 85, 90, 92, 94, 95, 96]); let s = 0; N = 0; s1 = 0; while (100 * s1 < pct) { N++; s0 = s1; s1 += pluckShare(N, a); } } while (100 * s1 - pct < 0.08 || pct - 100 * s0 < 0.08 || N > 30);
      return {
        q: [`A string is plucked at $a = ${n(a, 2)}$. What is the smallest $N$ for which the first $N$ modes hold at least $${pct}\\%$ of the energy?`, `弦を $a = ${n(a, 2)}$ ではじきます。最初の $N$ 個のモードがエネルギーの $${pct}\\%$ 以上をもつ、最小の $N$ を求めてください。`],
        a: { type: 'int', v: N },
        hint: ['The share of mode $n$ is $\\dfrac{2\\sin^2(n\\pi a)}{n^2\\pi^2a(1-a)}$; add the shares up.', '第 $n$ モードの割合は $\\dfrac{2\\sin^2(n\\pi a)}{n^2\\pi^2a(1-a)}$ です。これを足していきます。'],
        sol: [[`Dividing $(n\\pi b_n)^2/4$ by the total $\\dfrac{1}{2a(1-a)}$ gives the share $\\dfrac{2\\sin^2(n\\pi a)}{n^2\\pi^2a(1-a)}$, and Parseval says the shares add up to $1$.`, `$(n\\pi b_n)^2/4$ を全体 $\\dfrac{1}{2a(1-a)}$ で割ると割合 $\\dfrac{2\\sin^2(n\\pi a)}{n^2\\pi^2a(1-a)}$ になり、パーセバルの等式から割合の和は $1$ です。`],
          [N > 1 ? `The first $${N - 1}$ mode${N === 2 ? ' holds' : 's hold'} $${n(100 * s0, 2)}\\%$, and adding mode $${N}$ makes it $${n(100 * s1, 2)}\\%$.` : `The fundamental alone holds $${n(100 * s1, 2)}\\%$.`, N > 1 ? `最初の $${N - 1}$ 個で $${n(100 * s0, 2)}\\%$、第 $${N}$ モードを加えると $${n(100 * s1, 2)}\\%$ になります。` : `基本音だけで $${n(100 * s1, 2)}\\%$ をもちます。`],
          [`So $N = ${N}$. The missing energy falls only like $1/N$, more slowly than the mean error, because energy weighs each mode by $n^2$.`, `したがって $N = ${N}$ です。エネルギーは各モードに $n^2$ の重みをつけるので、足りない分は $1/N$ のようにしか減らず、平均誤差より遅くなります。`]],
        set: { kind: 0, a: Math.round(a * 100) / 100, N, t: 0 },
      };
    },
  ];

  /* ---------------- 5. the Gamma function ---------------- */
  Q['specfn-gamma'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.int(2, 8), v = fact(m - 1);
        return {
          q: [`What is $\\Gamma(${m})$?`, `$\\Gamma(${m})$ はいくつですか。`],
          a: { type: 'int', v },
          hint: ['$\\Gamma(n+1) = n!$, so the argument is one more than the factorial.', '$\\Gamma(n+1) = n!$ なので、引数は階乗より 1 大きくなります。'],
          sol: [['Starting from $\\Gamma(1) = 1$, the recurrence $\\Gamma(z+1) = z\\,\\Gamma(z)$ gives $\\Gamma(n) = (n-1)!$.', '$\\Gamma(1) = 1$ から漸化式 $\\Gamma(z+1) = z\\,\\Gamma(z)$ を使うと $\\Gamma(n) = (n-1)!$ です。'],
            [`$\\Gamma(${m}) = ${m - 1}! = ${v}$. The shift by one is a convention, but it puts the first pole of $\\Gamma$ at $0$.`, `$\\Gamma(${m}) = ${m - 1}! = ${v}$ です。1 だけずれるのは慣習ですが、そのおかげで $\\Gamma$ の最初の極が $0$ に来ます。`]],
          set: m <= 4 ? { view: 0, zx: m, zy: 0 } : undefined,
        };
      }
      if (form === 1) {
        const x = r.pick([1.2, 1.3, 1.4, 1.6, 1.7, 1.8, 2.2, 2.3, 2.4, 2.6, 2.7, 3.2]), G = Number(gam(x).toFixed(4)), v = x * G;
        return {
          q: [`Given $\\Gamma(${n(x)}) = ${n(G, 4)}$, find $\\Gamma(${n(x + 1)})$ to three decimals.`, `$\\Gamma(${n(x)}) = ${n(G, 4)}$ を使って、$\\Gamma(${n(x + 1)})$ を小数第 3 位まで求めてください。`],
          a: { type: 'num', v, tol: 1.2e-3 },
          hint: ['Use $\\Gamma(z+1) = z\\,\\Gamma(z)$.', '$\\Gamma(z+1) = z\\,\\Gamma(z)$ を使います。'],
          sol: [[`$\\Gamma(${n(x + 1)}) = ${n(x)}\\cdot\\Gamma(${n(x)})$.`, `$\\Gamma(${n(x + 1)}) = ${n(x)}\\cdot\\Gamma(${n(x)})$ です。`],
            [`$${n(x)}\\cdot${n(G, 4)} = ${n(v, 4)}$. A table of $\\Gamma$ on one interval of length $1$ is therefore a table for the whole real line.`, `$${n(x)}\\cdot${n(G, 4)} = ${n(v, 4)}$ です。長さ $1$ の区間の数表があれば、実数全体の値がわかることになります。`]],
          set: x + 1 <= 4.5 ? { view: 0, zx: Math.round((x + 1) * 20) / 20, zy: 0 } : undefined,
        };
      }
      const k = r.int(0, 4), wrong = r.shuffle([[k + 1, ''], [-(2 * k + 1) / 2, ''], [k + 1.5, '']]).map(([x]) => x);
      return {
        q: ['At which of these points does $\\Gamma$ have a pole?', '次のうち、$\\Gamma$ が極をもつ点はどれですか。'],
        a: { type: 'choice', opts: [[`$z = ${-k}$`, `$z = ${-k}$`], ...wrong.map((x) => [`$z = ${n(x)}$`, `$z = ${n(x)}$`])], v: 0 },
        hint: ['Run $\\Gamma(z) = \\Gamma(z+1)/z$ backward and see where a division by zero happens.', '$\\Gamma(z) = \\Gamma(z+1)/z$ を逆向きに使い、0 で割ることになる場所を探します。'],
        sol: [['$\\Gamma(z) = \\Gamma(z+1)/z$ is infinite at $z = 0$, and each step to the left repeats the pole at $-1, -2, \\dots$.', '$\\Gamma(z) = \\Gamma(z+1)/z$ は $z = 0$ で無限大になり、左へ 1 進むごとに $-1, -2, \\dots$ で極がくり返されます。'],
          [`So $z = ${-k}$ is a pole, with residue $(-1)^{${k}}/${k}! = ${frac(k % 2 ? -1 : 1, fact(k))}$. Halfway between two poles the value is finite, and at positive integers it is a factorial.`, `したがって $z = ${-k}$ が極で、留数は $(-1)^{${k}}/${k}! = ${frac(k % 2 ? -1 : 1, fact(k))}$ です。二つの極の中間では有限で、正の整数では階乗です。`]],
        set: { view: 0, zx: -k, zy: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const m = r.pick([-4, -3, -2, -1, 1, 2, 3, 4]), c = halfGam(m), v = (c[0] / c[1]) * Math.sqrt(PI), x = m + 0.5;
        const steps = m > 0 ? Array.from({ length: m }, (_, i) => frac(2 * (m - i) - 1, 2)).join('\\cdot') : null;
        return {
          q: [`Find $\\Gamma\\bigl(${halfTeX(m)}\\bigr)$ exactly.`, `$\\Gamma\\bigl(${halfTeX(m)}\\bigr)$ の厳密な値を求めてください。`],
          a: { type: 'num', v, rel: 2e-3, show: rootPi(c) },
          hint: ['Start from $\\Gamma(\\tfrac12) = \\sqrt\\pi$ and use the recurrence.', '$\\Gamma(\\tfrac12) = \\sqrt\\pi$ から始めて漸化式を使います。'],
          sol: [m > 0 ? [`Step down with $\\Gamma(z) = (z-1)\\,\\Gamma(z-1)$: $\\Gamma\\bigl(${halfTeX(m)}\\bigr) = ${steps}\\cdot\\sqrt\\pi$.`, `$\\Gamma(z) = (z-1)\\,\\Gamma(z-1)$ で下がると $\\Gamma\\bigl(${halfTeX(m)}\\bigr) = ${steps}\\cdot\\sqrt\\pi$ です。`]
            : [`Step to the left with $\\Gamma(z) = \\Gamma(z+1)/z$, dividing by $${Array.from({ length: -m }, (_, i) => frac(-2 * i - 1, 2)).join('$, $')}$ in turn.`, `$\\Gamma(z) = \\Gamma(z+1)/z$ で左へ進み、$${Array.from({ length: -m }, (_, i) => frac(-2 * i - 1, 2)).join('$、$')}$ で順に割ります。`],
          [`This is $${rootPi(c)} \\approx ${n(v, 4)}$. ${m > 0 ? 'Half-integer values like this give the volumes of balls in odd dimensions.' : `The sign is $(-1)^{${-m}}$, because each pole passed on the way flips it.`}`, `これは $${rootPi(c)} \\approx ${n(v, 4)}$ です。${m > 0 ? 'このような半整数での値から、奇数次元の球の体積が求まります。' : `極を一つ越えるごとに符号が変わるので、符号は $(-1)^{${-m}}$ です。`}`]],
          set: Math.abs(x) <= 4.5 ? { view: 0, zx: x, zy: 0 } : undefined,
        };
      }
      if (form === 1) {
        const y = r.int(4, 30) * 0.05, v = Math.sqrt(PI / (y * Math.sinh(PI * y)));
        return {
          q: [`Find $|\\Gamma(${n(y, 2)}\\,i)|$ from $|\\Gamma(iy)|^2 = \\dfrac{\\pi}{y\\sinh\\pi y}$, to three decimals.`, `$|\\Gamma(iy)|^2 = \\dfrac{\\pi}{y\\sinh\\pi y}$ を使って、$|\\Gamma(${n(y, 2)}\\,i)|$ を小数第 3 位まで求めてください。`],
          a: { type: 'num', v, tol: Math.max(1.1e-3, 1e-3 * v) },
          hint: ['$\\sinh x = \\tfrac12(e^x - e^{-x})$. Do not forget the square root.', '$\\sinh x = \\tfrac12(e^x - e^{-x})$ です。平方根を忘れないでください。'],
          sol: [[`$\\sinh(${n(PI * y, 4)}) = ${n(Math.sinh(PI * y), 4)}$, so $|\\Gamma|^2 = \\pi/${n(y * Math.sinh(PI * y), 4)} = ${n(v * v, 4)}$.`, `$\\sinh(${n(PI * y, 4)}) = ${n(Math.sinh(PI * y), 4)}$ なので $|\\Gamma|^2 = \\pi/${n(y * Math.sinh(PI * y), 4)} = ${n(v * v, 4)}$ です。`],
            [`$|\\Gamma(${n(y, 2)}\\,i)| = ${n(v, 4)}$. Near $0$ this is $1/y$, the pole; far up the axis it dies like $e^{-\\pi y/2}$.`, `$|\\Gamma(${n(y, 2)}\\,i)| = ${n(v, 4)}$ です。$0$ の近くでは極の $1/y$ で、軸を上へ進むと $e^{-\\pi y/2}$ のように消えます。`]],
          set: { view: 0, zx: 0, zy: Math.round(y * 100) / 100 },
        };
      }
      if (form === 2) {
        const s = r.int(2, 6), k = r.int(2, 5), v = fact(s - 1) / Math.pow(k, s);
        return {
          q: [`Evaluate $\\displaystyle\\int_0^\\infty t^{${s - 1}}e^{-${k}t}\\,dt$.`, `$\\displaystyle\\int_0^\\infty t^{${s - 1}}e^{-${k}t}\\,dt$ を求めてください。`],
          a: { type: 'num', v, rel: 2e-3, show: frac(fact(s - 1), Math.pow(k, s)) },
          hint: ['Substitute $u = at$ to bring the integral to the definition of $\\Gamma$.', '$u = at$ と置換して $\\Gamma$ の定義に直します。'],
          sol: [[`With $u = ${k}t$ the integral becomes $${k}^{-${s}}\\int_0^\\infty u^{${s - 1}}e^{-u}\\,du = \\Gamma(${s})/${k}^{${s}}$.`, `$u = ${k}t$ とおくと、積分は $${k}^{-${s}}\\int_0^\\infty u^{${s - 1}}e^{-u}\\,du = \\Gamma(${s})/${k}^{${s}}$ になります。`],
            [`$\\Gamma(${s}) = ${fact(s - 1)}$, so the value is $${frac(fact(s - 1), Math.pow(k, s))}$. This is the Laplace transform of $t^{${s - 1}}$ at $${k}$, and the constant that normalizes a gamma distribution.`, `$\\Gamma(${s}) = ${fact(s - 1)}$ なので、値は $${frac(fact(s - 1), Math.pow(k, s))}$ です。これは $t^{${s - 1}}$ のラプラス変換の $${k}$ での値で、ガンマ分布を規格化する定数でもあります。`]],
        };
      }
      const k = r.int(0, 5), v = (k % 2 ? -1 : 1) / fact(k);
      return {
        q: [`What is the residue of $\\Gamma$ at its pole $z = ${-k}$?`, `極 $z = ${-k}$ での $\\Gamma$ の留数を求めてください。`],
        a: { type: 'num', v, rel: 2e-3, show: frac(k % 2 ? -1 : 1, fact(k)) },
        hint: ['Write $\\Gamma(z) = \\dfrac{\\Gamma(z+k+1)}{z(z+1)\\cdots(z+k)}$ and look at the last factor.', '$\\Gamma(z) = \\dfrac{\\Gamma(z+k+1)}{z(z+1)\\cdots(z+k)}$ と書いて、最後の因子に注目します。'],
        sol: [[`Applying the recurrence $${k + 1}$ time${k ? 's' : ''} isolates the factor that vanishes at $z = ${-k}$; the numerator there is $\\Gamma(1) = 1$.`, `漸化式を $${k + 1}$ 回使うと、$z = ${-k}$ で 0 になる因子が分離できます。そこでの分子は $\\Gamma(1) = 1$ です。`],
          [k ? `The other factors are $(-${k})(-${k}+1)\\cdots(-1) = (-1)^{${k}}\\,${k}!$, so the residue is $${frac(k % 2 ? -1 : 1, fact(k))}$. The towers in the figure get thinner to the left because of this factorial.` : 'No other factor is left, so the residue is $1$: near the origin $\\Gamma(z)\\approx1/z$.', k ? `残りの因子は $(-${k})(-${k}+1)\\cdots(-1) = (-1)^{${k}}\\,${k}!$ なので、留数は $${frac(k % 2 ? -1 : 1, fact(k))}$ です。図の塔が左へ行くほど細くなるのは、この階乗のためです。` : 'ほかの因子はないので、留数は $1$ です。原点の近くでは $\\Gamma(z)\\approx1/z$ です。']],
        set: k <= 4 ? { view: 0, zx: -k, zy: 0 } : undefined,
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const m = r.int(0, 3), [p, q] = halfGam(m), c = p / (2 * q);
        return {
          q: [`For $a > 0$, find $\\displaystyle\\int_0^\\infty ${m === 0 ? '' : `x^{${2 * m}}`}e^{-ax^2}\\,dx$ as a formula in $a$.`, `$a > 0$ とします。$\\displaystyle\\int_0^\\infty ${m === 0 ? '' : `x^{${2 * m}}`}e^{-ax^2}\\,dx$ を $a$ の式で求めてください。`],
          a: { type: 'expr', v: `${p}/${2 * q}*sqrt(pi)/a^(${2 * m + 1}/2)`, vars: ['a'] },
          hint: ['Substitute $t = ax^2$; the integral becomes a Gamma function at a half-integer.', '$t = ax^2$ と置換すると、半整数でのガンマ関数になります。'],
          sol: [[`With $t = ax^2$, $dx = \\dfrac{dt}{2\\sqrt{at}}$, so the integral is $\\dfrac{1}{2a^{${frac(2 * m + 1, 2)}}}\\,\\Gamma\\bigl(${halfTeX(m)}\\bigr)$.`, `$t = ax^2$、$dx = \\dfrac{dt}{2\\sqrt{at}}$ なので、積分は $\\dfrac{1}{2a^{${frac(2 * m + 1, 2)}}}\\,\\Gamma\\bigl(${halfTeX(m)}\\bigr)$ です。`],
            [`$\\Gamma\\bigl(${halfTeX(m)}\\bigr) = ${rootPi([p, q])}$ gives $${frac(p, 2 * q)}\\,\\sqrt\\pi\\;a^{-${2 * m + 1}/2}$; at $a = 1$ it is $${n(c * Math.sqrt(PI), 4)}$. ${m === 0 ? 'The bell curve integrates to $\\sqrt\\pi$ over the whole line because $\\Gamma(\\tfrac12) = \\sqrt\\pi$.' : 'At $a = \\tfrac12$ these integrals give the even moments of the normal distribution.'}`, `$\\Gamma\\bigl(${halfTeX(m)}\\bigr) = ${rootPi([p, q])}$ から $${frac(p, 2 * q)}\\,\\sqrt\\pi\\;a^{-${2 * m + 1}/2}$ で、$a = 1$ では $${n(c * Math.sqrt(PI), 4)}$ です。${m === 0 ? '釣鐘形の曲線の実数全体での積分が $\\sqrt\\pi$ になるのは、$\\Gamma(\\tfrac12) = \\sqrt\\pi$ だからです。' : '$a = \\tfrac12$ とすると、正規分布の偶数次のモーメントが求まります。'}`]],
        };
      }
      if (form === 1) {
        let N, lg; do { N = r.int(15, 200); lg = 0; for (let k = 2; k <= N; k++) lg += Math.log10(k); } while (lg % 1 < 0.05 || lg % 1 > 0.95);
        const st = (N * Math.log(N) - N + 0.5 * Math.log(TAU * N)) / Math.LN10, v = Math.floor(lg) + 1;
        return {
          q: [`Use Stirling's formula to find how many decimal digits $${N}!$ has.`, `スターリングの公式を使って、$${N}!$ が 10 進法で何桁の数かを求めてください。`],
          a: { type: 'int', v },
          hint: ['$N! \\approx \\sqrt{2\\pi N}\\,(N/e)^N$. Take $\\log_{10}$; the number of digits is one more than its integer part.', '$N! \\approx \\sqrt{2\\pi N}\\,(N/e)^N$ の $\\log_{10}$ をとります。桁数はその整数部分に 1 を足したものです。'],
          sol: [[`$\\log_{10}(${N}/e) = ${n(Math.log10(N / Math.E), 5)}$ and $${N}$ times that is $${n(N * Math.log10(N / Math.E), 3)}$.`, `$\\log_{10}(${N}/e) = ${n(Math.log10(N / Math.E), 5)}$ で、その $${N}$ 倍は $${n(N * Math.log10(N / Math.E), 3)}$ です。`],
            [`Adding $\\tfrac12\\log_{10}(2\\pi\\cdot${N}) = ${n(0.5 * Math.log10(TAU * N), 3)}$ gives $\\log_{10}${N}! \\approx ${n(st, 3)}$, so $${N}!$ has $${v}$ digits.`, `$\\tfrac12\\log_{10}(2\\pi\\cdot${N}) = ${n(0.5 * Math.log10(TAU * N), 3)}$ を加えると $\\log_{10}${N}! \\approx ${n(st, 3)}$ なので、$${N}!$ は $${v}$ 桁です。`],
            [`The formula is low by a factor of about $1 + \\tfrac{1}{12\\cdot${N}}$, which moves the logarithm by only $${sig(1 / (12 * N * Math.LN10), 2)}$: far too little to change the digit count.`, `公式はおよそ $1 + \\tfrac{1}{12\\cdot${N}}$ 倍だけ小さい値を与えますが、対数のずれは $${sig(1 / (12 * N * Math.LN10), 2)}$ にすぎず、桁数は変わりません。`]],
        };
      }
      if (form === 2) {
        const x = r.pick([0.2, 0.3, 0.4, 0.6, 0.7, 0.8, 1.2, 1.3, 1.4, 1.6, 1.7, 2.3, 2.4, 2.6]), G = Number(gam(1 + x).toFixed(4)), v = -PI / (Math.sin(PI * x) * G);
        return {
          q: [`Given $\\Gamma(${n(1 + x)}) = ${n(G, 4)}$, use the reflection formula to find $\\Gamma(${n(-x)})$, to three significant figures.`, `$\\Gamma(${n(1 + x)}) = ${n(G, 4)}$ と反転公式を使って、$\\Gamma(${n(-x)})$ を有効数字 3 桁で求めてください。`],
          a: { type: 'num', v, rel: 6e-3 },
          hint: [`Put $z = ${n(-x)}$ in $\\Gamma(z)\\,\\Gamma(1-z) = \\pi/\\sin\\pi z$.`, `$\\Gamma(z)\\,\\Gamma(1-z) = \\pi/\\sin\\pi z$ に $z = ${n(-x)}$ を入れます。`],
          sol: [[`$1 - z = ${n(1 + x)}$ and $\\sin(${n(-x)}\\pi) = ${n(-Math.sin(PI * x), 4)}$.`, `$1 - z = ${n(1 + x)}$、$\\sin(${n(-x)}\\pi) = ${n(-Math.sin(PI * x), 4)}$ です。`],
            [`So $\\Gamma(${n(-x)}) = \\dfrac{\\pi}{(${n(-Math.sin(PI * x), 4)})(${n(G, 4)})} = ${n(v, 4)}$.`, `したがって $\\Gamma(${n(-x)}) = \\dfrac{\\pi}{(${n(-Math.sin(PI * x), 4)})(${n(G, 4)})} = ${n(v, 4)}$ です。`],
            [`The sign agrees with the picture: $\\Gamma$ is ${v < 0 ? 'negative' : 'positive'} on $(${-Math.ceil(x)},${-Math.floor(x)})$, and it changes sign at every pole.`, `符号も図と合います。$\\Gamma$ は $(${-Math.ceil(x)},${-Math.floor(x) || 0})$ で${v < 0 ? '負' : '正'}で、極を越えるたびに符号が変わります。`]],
          set: { view: 0, zx: -x, zy: 0 },
        };
      }
      const a = r.int(2, 6), b = r.int(2, 6), num = fact(a - 1) * fact(b - 1), den = fact(a + b - 1);
      return {
        q: [`Evaluate $\\displaystyle\\int_0^1 x^{${a - 1}}(1-x)^{${b - 1}}\\,dx$ with Gamma functions.`, `ガンマ関数を使って $\\displaystyle\\int_0^1 x^{${a - 1}}(1-x)^{${b - 1}}\\,dx$ を求めてください。`],
        a: { type: 'num', v: num / den, rel: 2e-3, show: frac(num, den) },
        hint: ['This is the Beta function: $B(a,b) = \\dfrac{\\Gamma(a)\\,\\Gamma(b)}{\\Gamma(a+b)}$.', 'これはベータ関数で、$B(a,b) = \\dfrac{\\Gamma(a)\\,\\Gamma(b)}{\\Gamma(a+b)}$ です。'],
        sol: [[`Compare the exponents: $a = ${a}$, $b = ${b}$, so the integral is $\\dfrac{\\Gamma(${a})\\,\\Gamma(${b})}{\\Gamma(${a + b})}$.`, `指数を比べると $a = ${a}$、$b = ${b}$ なので、積分は $\\dfrac{\\Gamma(${a})\\,\\Gamma(${b})}{\\Gamma(${a + b})}$ です。`],
          [`$= \\dfrac{${a - 1}!\\,${b - 1}!}{${a + b - 1}!} = ${frac(num, den)} \\approx ${n(num / den, 5)}$.`, `$= \\dfrac{${a - 1}!\\,${b - 1}!}{${a + b - 1}!} = ${frac(num, den)} \\approx ${n(num / den, 5)}$ です。`],
          ['The formula comes from writing $\\Gamma(a)\\,\\Gamma(b)$ as a double integral over the quarter plane and integrating first along the lines $s + t = \\text{const}$.', 'この公式は、$\\Gamma(a)\\,\\Gamma(b)$ を四分平面での 2 重積分と見て、直線 $s + t = \\text{一定}$ に沿って先に積分すると得られます。']],
      };
    },
  ];

  /* ---------------- 6. Airy functions and the quantum bouncer ---------------- */
  const E2 = (x) => Math.round(clampE(x) * 100) / 100;
  function clampE(x) { return Math.min(10, Math.max(0.2, x)); }
  Q['specfn-airy'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(1, 6), e = airyLev(k);
        return {
          q: [`The quantum bouncer is in its level $E_{${k}} = ${n(e, 3)}$ (in units of $mg\\ell_0$). How many nodes does $\\psi$ have above the mirror, not counting $z = 0$?`, `量子バウンサーが準位 $E_{${k}} = ${n(e, 3)}$（単位は $mg\\ell_0$）にあります。鏡より上に $\\psi$ の節はいくつありますか（$z = 0$ は数えません）。`],
          a: { type: 'int', v: k - 1 },
          hint: ['This is a Sturm–Liouville problem on the half line: use the oscillation theorem.', '半直線上のスツルム・リウヴィル問題です。振動定理を使います。'],
          sol: [['By Sturm\'s oscillation theorem the $n$-th eigenfunction has $n-1$ zeros inside the interval.', 'スツルムの振動定理により、第 $n$ 固有関数は区間の内部に $n-1$ 個の零点をもちます。'],
            [`So level $${k}$ has $${k - 1}$ node${k === 2 ? '' : 's'}. In terms of $\\operatorname{Ai}(z - E_{${k}})$: the mirror sits at the zero number $${k}$ of $\\operatorname{Ai}$, and the $${k - 1}$ earlier zeros lie above it.`, `したがって第 $${k}$ 準位の節は $${k - 1}$ 個です。$\\operatorname{Ai}(z - E_{${k}})$ で見ると、鏡は $\\operatorname{Ai}$ の第 $${k}$ 零点にあり、それより前の $${k - 1}$ 個の零点が鏡の上に来ます。`]],
          set: { E: E2(e) },
        };
      }
      if (form === 1) {
        const k = r.int(1, 6), e = Number(airyLev(k).toFixed(3)), v = e * L0;
        return {
          q: [`A neutron above a mirror has energy $E_{${k}} = ${n(e, 3)}\\,mg\\ell_0$, with $\\ell_0 = ${L0}\\ \\mu\\text{m}$. How high would a classical particle with this energy rise?`, `鏡の上の中性子がエネルギー $E_{${k}} = ${n(e, 3)}\\,mg\\ell_0$ をもち、$\\ell_0 = ${L0}\\ \\mu\\text{m}$ です。同じエネルギーの古典的な粒子はどの高さまで上がりますか。`],
          a: { type: 'num', v, rel: 6e-3, unit: ['μm', 'μm'] },
          hint: ['At the turning point all the energy is potential: $mgz = E$.', '折り返し点ではエネルギーがすべて位置エネルギーです。$mgz = E$ とおきます。'],
          sol: [[`$mgz = ${n(e, 3)}\\,mg\\ell_0$ gives $z = ${n(e, 3)}\\,\\ell_0$.`, `$mgz = ${n(e, 3)}\\,mg\\ell_0$ から $z = ${n(e, 3)}\\,\\ell_0$ です。`],
            [`$${n(e, 3)}\\cdot${L0} = ${n(v, 1)}\\ \\mu\\text{m}$, far larger than a bacterium: gravity quantizes the motion on a scale that a microscope can show.`, `$${n(e, 3)}\\cdot${L0} = ${n(v, 1)}\\ \\mu\\text{m}$ で、細菌よりずっと大きい長さです。重力による量子化が、顕微鏡で見えるほどの長さに現れます。`]],
          set: { E: E2(e) },
        };
      }
      const x = r.pick([-9, -7, -6, -5, -4, 3, 4, 5, 6, 8]), osc = x < 0;
      return {
        q: [`Near $x = ${x}$, how do the solutions of $y'' = xy$ behave?`, `$x = ${x}$ の近くで、$y'' = xy$ の解はどうふるまいますか。`],
        a: { type: 'choice', opts: [[`They oscillate with wavenumber about $${n(Math.sqrt(Math.abs(x)), 2)}$`, `波数およそ $${n(Math.sqrt(Math.abs(x)), 2)}$ で振動します`], [`They grow or decay like $e^{\\pm${n(Math.sqrt(Math.abs(x)), 2)}x}$`, `$e^{\\pm${n(Math.sqrt(Math.abs(x)), 2)}x}$ のように増えるか減ります`], [`They oscillate with wavenumber about $${Math.abs(x)}$`, `波数およそ $${Math.abs(x)}$ で振動します`], ['They are nearly straight lines', 'ほとんど直線です']], v: osc ? 0 : 1 },
        hint: ['Freeze the coefficient: compare with $y\'\' = cy$ for a constant $c$.', '係数を固定して、定数 $c$ の $y\'\' = cy$ と比べます。'],
        sol: [[`Over a short stretch the equation is $y'' \\approx ${x}\\,y$ with a constant coefficient.`, `短い区間では、方程式は定数係数の $y'' \\approx ${x}\\,y$ です。`],
          osc ? [`The coefficient is negative, so the solutions are sines and cosines of wavenumber $\\sqrt{${-x}} = ${n(Math.sqrt(-x), 2)}$. The farther left, the faster they wiggle.`, `係数が負なので、解は波数 $\\sqrt{${-x}} = ${n(Math.sqrt(-x), 2)}$ の正弦と余弦です。左へ行くほど細かく振動します。`]
            : [`The coefficient is positive, so the solutions are $e^{\\pm${n(Math.sqrt(x), 2)}x}$. $\\operatorname{Ai}$ is the one combination that only decays.`, `係数が正なので、解は $e^{\\pm${n(Math.sqrt(x), 2)}x}$ です。$\\operatorname{Ai}$ は、減衰だけをするただ一つの組み合わせです。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(1, 8), v = wkbLev(k), ex = airyLev(k);
        return {
          q: [`Estimate the bouncer level $E_{${k}}$ from the WKB rule $E_n \\approx \\bigl(\\tfrac{3\\pi}{2}(n-\\tfrac14)\\bigr)^{2/3}$, to three decimals.`, `WKB の規則 $E_n \\approx \\bigl(\\tfrac{3\\pi}{2}(n-\\tfrac14)\\bigr)^{2/3}$ で、量子バウンサーの準位 $E_{${k}}$ を小数第 3 位まで見積もってください。`],
          a: { type: 'num', v, tol: 1.2e-3 },
          hint: ['Compute the bracket first, then square it and take the cube root.', 'まずかっこの中を計算し、2 乗して 3 乗根をとります。'],
          sol: [[`$\\tfrac{3\\pi}{2}\\cdot${n(k - 0.25, 2)} = ${n(1.5 * PI * (k - 0.25), 4)}$.`, `$\\tfrac{3\\pi}{2}\\cdot${n(k - 0.25, 2)} = ${n(1.5 * PI * (k - 0.25), 4)}$ です。`],
            [`$${n(1.5 * PI * (k - 0.25), 4)}^{2/3} = ${n(v, 4)}$.`, `$${n(1.5 * PI * (k - 0.25), 4)}^{2/3} = ${n(v, 4)}$ です。`],
            [`The exact level is $${n(ex, 4)}$, so the rule is only $${sig((100 * (ex - v)) / ex, 2)}\\%$ low, and it gets better as $n$ grows.`, `厳密な準位は $${n(ex, 4)}$ なので、規則のずれは $${sig((100 * (ex - v)) / ex, 2)}\\%$ だけ小さい側で、$n$ が大きいほどよくなります。`]],
          set: v <= 10 ? { E: E2(v), wkb: 1 } : undefined,
        };
      }
      if (form === 1) {
        const s = r.int(4, 18) / 2, ph = (2 / 3) * Math.pow(s, 1.5) + PI / 4, v = Math.sin(ph) / (Math.sqrt(PI) * Math.pow(s, 0.25));
        return {
          q: [`Use the WKB form $\\operatorname{Ai}(-s) \\approx \\dfrac{\\sin(\\tfrac23 s^{3/2} + \\tfrac\\pi4)}{\\sqrt\\pi\\,s^{1/4}}$ to estimate $\\operatorname{Ai}(${n(-s)})$, to three decimals.`, `WKB の形 $\\operatorname{Ai}(-s) \\approx \\dfrac{\\sin(\\tfrac23 s^{3/2} + \\tfrac\\pi4)}{\\sqrt\\pi\\,s^{1/4}}$ を使って、$\\operatorname{Ai}(${n(-s)})$ を小数第 3 位まで見積もってください。`],
          a: { type: 'num', v, tol: 1.2e-3 },
          hint: ['Work in radians and compute the phase first.', 'ラジアンで計算し、まず位相を求めます。'],
          sol: [[`The phase is $\\tfrac23\\cdot${n(s)}^{3/2} + \\tfrac\\pi4 = ${n(ph, 4)}$, whose sine is $${n(Math.sin(ph), 4)}$.`, `位相は $\\tfrac23\\cdot${n(s)}^{3/2} + \\tfrac\\pi4 = ${n(ph, 4)}$ で、その正弦は $${n(Math.sin(ph), 4)}$ です。`],
            [`The amplitude is $\\pi^{-1/2}\\cdot${n(s)}^{-1/4} = ${n(1 / (Math.sqrt(PI) * Math.pow(s, 0.25)), 4)}$, so the estimate is $${n(v, 4)}$.`, `振幅は $\\pi^{-1/2}\\cdot${n(s)}^{-1/4} = ${n(1 / (Math.sqrt(PI) * Math.pow(s, 0.25)), 4)}$ なので、見積もりは $${n(v, 4)}$ です。`],
            [`The true value is $${n(airy(-s), 4)}$. This number is also the miss at the mirror when the bouncer has energy $E = ${n(s)}$.`, `真の値は $${n(airy(-s), 4)}$ です。これは、バウンサーのエネルギーが $E = ${n(s)}$ のときの鏡でのずれでもあります。`]],
          set: { E: s, wkb: 1 },
        };
      }
      const i = r.int(1, 4), j = r.int(i + 1, 6), ei = Number(airyLev(i).toFixed(3)), ej = Number(airyLev(j).toFixed(3)), dE = (ej - ei) * PEV, v = (dE * 1e-12) / PLANCK;
      return {
        q: [`For neutrons $mg\\ell_0 = ${PEV}\\ \\text{peV}$. The levels are $E_{${i}} = ${n(ei, 3)}$ and $E_{${j}} = ${n(ej, 3)}$ in these units. At what frequency must the mirror shake to drive the transition $${i}\\to${j}$? Take $h = 4.1357\\times10^{-15}\\ \\text{eV s}$.`, `中性子では $mg\\ell_0 = ${PEV}\\ \\text{peV}$ です。この単位で準位は $E_{${i}} = ${n(ei, 3)}$、$E_{${j}} = ${n(ej, 3)}$ です。遷移 $${i}\\to${j}$ を起こすには、鏡をどの振動数で揺らせばよいですか。$h = 4.1357\\times10^{-15}\\ \\text{eV s}$ とします。`],
        a: { type: 'num', v, rel: 6e-3, unit: ['Hz', 'Hz'] },
        hint: ['Resonance: $hf = E_j - E_i$. One peV is $10^{-12}$ eV.', '共鳴の条件は $hf = E_j - E_i$ です。1 peV は $10^{-12}$ eV です。'],
        sol: [[`The gap is $(${n(ej, 3)} - ${n(ei, 3)})\\cdot${PEV} = ${n(dE, 4)}\\ \\text{peV}$.`, `準位の差は $(${n(ej, 3)} - ${n(ei, 3)})\\cdot${PEV} = ${n(dE, 4)}\\ \\text{peV}$ です。`],
          [`$f = \\Delta E/h = ${n(v, 1)}\\ \\text{Hz}$, an audible frequency. Experiments with vibrating mirrors use exactly this resonance to measure gravity with neutrons.`, `$f = \\Delta E/h = ${n(v, 1)}\\ \\text{Hz}$ で、耳に聞こえる振動数です。鏡を振動させる実験では、この共鳴を使って中性子で重力を測っています。`]],
        set: { E: E2(ej) },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const [en, ja, g] = r.pick([['the Moon', '月', 1.625], ['Mars', '火星', 3.728], ['Jupiter', '木星', 24.79], ['Saturn', '土星', 10.44], ['Venus', '金星', 8.87], ['Mercury', '水星', 3.703], ['Neptune', '海王星', 11.15]]), up = r.chance(0.5), q0 = g / 9.807, v = up ? Math.pow(q0, 2 / 3) : Math.pow(q0, -1 / 3);
        return {
          q: [`The neutron bouncer is moved to ${en}, where $g = ${g}\\ \\text{m/s}^2$ instead of $9.807$. By what factor does ${up ? 'the ground-state energy $E_1$' : 'the length scale $\\ell_0$'} change?`, `中性子のバウンサーを${ja}へ運びます。$g$ は $9.807$ から $${g}\\ \\text{m/s}^2$ に変わります。${up ? '基底状態のエネルギー $E_1$' : '長さの尺度 $\\ell_0$'} は何倍になりますか。`],
          a: { type: 'num', v, rel: 6e-3 },
          hint: ['$\\ell_0 = (\\hbar^2/2m^2g)^{1/3}$ and $E_1 = 2.338\\,mg\\ell_0$. Which power of $g$ is left?', '$\\ell_0 = (\\hbar^2/2m^2g)^{1/3}$、$E_1 = 2.338\\,mg\\ell_0$ です。$g$ の何乗が残りますか。'],
          sol: [[`$\\ell_0\\propto g^{-1/3}$, and so $E_1\\propto g\\cdot g^{-1/3} = g^{2/3}$.`, `$\\ell_0\\propto g^{-1/3}$ なので $E_1\\propto g\\cdot g^{-1/3} = g^{2/3}$ です。`],
            [`The ratio is $${g}/9.807 = ${n(q0, 4)}$, and $${n(q0, 4)}^{${up ? '2/3' : '-1/3'}} = ${n(v, 4)}$.`, `比は $${g}/9.807 = ${n(q0, 4)}$ で、$${n(q0, 4)}^{${up ? '2/3' : '-1/3'}} = ${n(v, 4)}$ です。`],
            [`${q0 < 1 ? 'Weaker gravity makes a taller, lower-energy state' : 'Stronger gravity squeezes the state against the mirror and raises its energy'}; the shape $\\operatorname{Ai}$ and the ratios between the levels do not change.`, `${q0 < 1 ? '重力が弱いと、状態は高く広がり、エネルギーは下がります' : '重力が強いと、状態は鏡に押しつけられ、エネルギーは上がります'}。$\\operatorname{Ai}$ の形と準位どうしの比は変わりません。`]],
        };
      }
      if (form === 1) {
        let e, N, fr; do { e = r.int(4, 60); fr = (2 / (3 * PI)) * Math.pow(e, 1.5) + 0.25; N = Math.floor(fr); } while (fr % 1 < 0.06 || fr % 1 > 0.94);
        return {
          q: [`About how many bouncer levels lie below $E = ${e}$ (in units of $mg\\ell_0$)? Use the WKB rule.`, `量子バウンサーの準位は、$E = ${e}$（単位は $mg\\ell_0$）より下にいくつありますか。WKB の規則を使ってください。`],
          a: { type: 'int', v: N },
          hint: ['Solve $\\bigl(\\tfrac{3\\pi}{2}(n-\\tfrac14)\\bigr)^{2/3} \\le E$ for $n$.', '$\\bigl(\\tfrac{3\\pi}{2}(n-\\tfrac14)\\bigr)^{2/3} \\le E$ を $n$ について解きます。'],
          sol: [[`The condition is $n \\le \\tfrac{2}{3\\pi}E^{3/2} + \\tfrac14$, and $E^{3/2} = ${n(Math.pow(e, 1.5), 3)}$.`, `条件は $n \\le \\tfrac{2}{3\\pi}E^{3/2} + \\tfrac14$ で、$E^{3/2} = ${n(Math.pow(e, 1.5), 3)}$ です。`],
            [`The right side is $${n(fr, 3)}$, so there are $${N}$ levels.`, `右辺は $${n(fr, 3)}$ なので、準位は $${N}$ 個です。`],
            ['The count grows like $E^{3/2}$, faster than the $E^{1/2}$ of a box, because the region the particle can reach grows with its energy.', '個数は $E^{3/2}$ のように増え、箱の $E^{1/2}$ より速く増えます。粒子が届く領域がエネルギーとともに広がるからです。']],
          set: e <= 10 ? { E: e, wkb: 1 } : undefined,
        };
      }
      if (form === 2) {
        const k = r.int(1, 3), A = Number(airyLev(k).toFixed(3));
        return {
          q: [`For a linear potential of slope $F > 0$, solve $-\\psi'' + Fz\\,\\psi = E\\psi$ with $\\psi(0) = 0$ and $\\psi\\to0$ as $z\\to\\infty$. With $a_{${k}} = ${n(-A, 3)}$, give level $${k}$ as a formula in $F$.`, `傾き $F > 0$ の線形ポテンシャルで、$\\psi(0) = 0$、$z\\to\\infty$ で $\\psi\\to0$ として $-\\psi'' + Fz\\,\\psi = E\\psi$ を解きます。$a_{${k}} = ${n(-A, 3)}$ を使って、第 $${k}$ 準位を $F$ の式で表してください。`],
          a: { type: 'expr', v: `${A}*F^(2/3)`, vars: ['F'], lhs: [`$E_{${k}} =$`, `$E_{${k}} =$`] },
          hint: ['Rescale $z = s\\,\\zeta$ and choose $s$ so that the equation becomes $\\psi\'\' = (\\zeta - \\varepsilon)\\psi$.', '$z = s\\,\\zeta$ と置き換え、方程式が $\\psi\'\' = (\\zeta - \\varepsilon)\\psi$ になるように $s$ を選びます。'],
          sol: [['With $z = s\\zeta$ the equation is $\\psi_{\\zeta\\zeta} = (Fs^3\\zeta - Es^2)\\psi$. The choice $s = F^{-1/3}$ makes the first coefficient $1$.', '$z = s\\zeta$ とすると $\\psi_{\\zeta\\zeta} = (Fs^3\\zeta - Es^2)\\psi$ です。$s = F^{-1/3}$ と選ぶと最初の係数が $1$ になります。'],
            [`Then $\\varepsilon = Es^2 = E\\,F^{-2/3}$ must equal $-a_{${k}} = ${n(A, 3)}$.`, `このとき $\\varepsilon = Es^2 = E\\,F^{-2/3}$ が $-a_{${k}} = ${n(A, 3)}$ に等しくなければなりません。`],
            [`So $E_{${k}} = ${n(A, 3)}\\,F^{2/3}$. The same formula gives the levels of an electron pressed against a semiconductor surface by an electric field.`, `したがって $E_{${k}} = ${n(A, 3)}\\,F^{2/3}$ です。電場で半導体の表面に押しつけられた電子の準位も、同じ式で与えられます。`]],
          set: { E: E2(A) },
        };
      }
      const c = r.int(2, 9);
      return {
        q: [`A particle of energy $E$ moves in $V(z) = ${c}z$ above a mirror, with $-\\psi'' + V\\psi = E\\psi$. Find the action $\\displaystyle\\int_0^{z_t}\\sqrt{E - ${c}z}\\,dz$ up to the turning point, as a formula in $E$.`, `エネルギー $E$ の粒子が鏡の上のポテンシャル $V(z) = ${c}z$ の中を動き、$-\\psi'' + V\\psi = E\\psi$ に従います。折り返し点までの作用 $\\displaystyle\\int_0^{z_t}\\sqrt{E - ${c}z}\\,dz$ を $E$ の式で求めてください。`],
        a: { type: 'expr', v: `2/${3 * c}*E^(3/2)`, vars: ['E'] },
        hint: [`The turning point is where $E = ${c}z_t$; substitute $u = E - ${c}z$.`, `折り返し点は $E = ${c}z_t$ となるところです。$u = E - ${c}z$ と置換します。`],
        sol: [[`$z_t = E/${c}$, and with $u = E - ${c}z$ the integral is $\\tfrac{1}{${c}}\\int_0^E\\sqrt u\\,du$.`, `$z_t = E/${c}$ で、$u = E - ${c}z$ とおくと積分は $\\tfrac{1}{${c}}\\int_0^E\\sqrt u\\,du$ です。`],
          [`This equals $${frac(2, 3 * c)}\\,E^{3/2}$.`, `これは $${frac(2, 3 * c)}\\,E^{3/2}$ に等しくなります。`],
          ['Setting the action equal to $(n - \\tfrac14)\\pi$ gives the WKB levels. A reflection costs the wave a phase of $\\pi$ at the hard mirror but only $\\tfrac\\pi2$ at the soft turning point, and that is where the $\\tfrac14$ comes from.', '作用を $(n - \\tfrac14)\\pi$ とおくと WKB の準位が得られます。反射で失う位相は、硬い鏡では $\\pi$、緩やかな折り返し点では $\\tfrac\\pi2$ だけで、これが $\\tfrac14$ の由来です。']],
      };
    },
  ];
})();
