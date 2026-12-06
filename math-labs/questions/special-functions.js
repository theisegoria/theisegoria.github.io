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
        hint: ['Look for solutions $(1+\\kappa x)^s$; the condition at $x = 1$ quantises the imaginary part of $s$.', '$(1+\\kappa x)^s$ の形の解を探します。$x = 1$ での条件が $s$ の虚部を量子化します。'],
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
        q: [`Find the straight line $S_1(x) = a + bx$ that minimises $\\int_{-1}^1 (x^{${d}} - S_1)^2\\,dx$, as an expression in $x$.`, `$\\int_{-1}^1 (x^{${d}} - S_1)^2\\,dx$ を最小にする直線 $S_1(x) = a + bx$ を、$x$ の式で求めてください。`],
        a: { type: 'expr', v: even ? `1/${d + 1}+0*x` : `${3}/${d + 2}*x`, vars: ['x'], lhs: ['$S_1(x) =$', '$S_1(x) =$'] },
        hint: ['The best fit is the Legendre partial sum $a_0P_0 + a_1P_1$, with $a_k = \\tfrac{2k+1}{2}\\int_{-1}^1 x^dP_k\\,dx$.', '最良の近似はルジャンドル部分和 $a_0P_0 + a_1P_1$ で、$a_k = \\tfrac{2k+1}{2}\\int_{-1}^1 x^dP_k\\,dx$ です。'],
        sol: [[`$a_0 = \\tfrac12\\int_{-1}^1 x^{${d}}\\,dx = ${toFrac(A)}$ and $a_1 = \\tfrac32\\int_{-1}^1 x^{${d + 1}}\\,dx = ${toFrac(B)}$.`, `$a_0 = \\tfrac12\\int_{-1}^1 x^{${d}}\\,dx = ${toFrac(A)}$、$a_1 = \\tfrac32\\int_{-1}^1 x^{${d + 1}}\\,dx = ${toFrac(B)}$ です。`],
          [`So $S_1(x) = ${even ? toFrac(A) : `${toFrac(B)}\\,x`}$. Least squares with weight 1 is projection onto $P_0, P_1$; with the Chebyshev weight the answer would differ, because the norm being minimised differs.`, `したがって $S_1(x) = ${even ? toFrac(A) : `${toFrac(B)}\\,x`}$ です。重み 1 の最小二乗法は $P_0, P_1$ への射影です。チェビシェフの重みでは最小化するノルムが違うので、答えも変わります。`]],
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
          hint: ['At a zero of $J_m$ the normalisation integral is $\\tfrac12 J_{m+1}(j)^2$.', '$J_m$ の零点では、規格化の積分は $\\tfrac12 J_{m+1}(j)^2$ です。'],
          sol: [['Multiply Bessel\'s equation by $r^2R\'$ and integrate: at a zero of $J_m$ this gives $\\int_0^1 J_m(jr)^2 r\\,dr = \\tfrac12 J_m\'(j)^2 = \\tfrac12 J_{m+1}(j)^2$.', 'ベッセルの方程式に $r^2R\'$ を掛けて積分すると、$J_m$ の零点では $\\int_0^1 J_m(jr)^2 r\\,dr = \\tfrac12 J_m\'(j)^2 = \\tfrac12 J_{m+1}(j)^2$ が得られます。'],
            [`$\\tfrac12(${n(J1, 5)})^2 = ${n(v, 5)}$. This is the diagonal of the Gram matrix in the experiment; the weight $r$ is what makes the off-diagonal entries vanish.`, `$\\tfrac12(${n(J1, 5)})^2 = ${n(v, 5)}$ です。実験のグラム行列の対角成分にあたり、非対角成分を 0 にするのは重み $r$ です。`]],
          set: { kind: 1, m },
        };
      }
      const l = r.int(0, 6), pole = r.chance(0.6), th = pole ? 0 : r.pick([30, 45, 60, 90]), x = Math.cos((th * PI) / 180), v = Math.sqrt((2 * l + 1) / (4 * PI)) * assocP(l, 0, x);
      return {
        q: [`Evaluate the normalised zonal harmonic $Y_${l}^0(\\theta) = \\sqrt{\\tfrac{${2 * l + 1}}{4\\pi}}\\,P_${l}(\\cos\\theta)$ at $\\theta = ${th}^\\circ$. Four decimals.`, `規格化された帯球調和関数 $Y_${l}^0(\\theta) = \\sqrt{\\tfrac{${2 * l + 1}}{4\\pi}}\\,P_${l}(\\cos\\theta)$ を $\\theta = ${th}^\\circ$ で求めてください。小数第 4 位まで答えてください。`],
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
})();
