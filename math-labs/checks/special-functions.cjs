// Special functions and Sturm-Liouville problems. The shooting/Pruefer eigenvalues of -y'' = lam rho y reproduce the closed
// forms n^2 pi^2 (fixed end), (n - 1/2)^2 pi^2 (free end), the roots of k cos k + h sin k = 0 (spring) and
// kap^2/4 + (n pi kap / ln(1 + kap))^2 for the inverse-square density; the n-th eigenfunction has n - 1 interior zeros
// and meets its boundary condition; eigenfunctions are orthogonal with the weight rho and not without it; the WKB law
// lam_n ~ (n pi / int sqrt rho)^2 is approached. The orthonormal Legendre, Chebyshev and Hermite bases are orthonormal
// under their weights; known coefficients of |x| and sign x come out; Parseval holds and the error falls with N.
// Bessel zeros match published values, J_m satisfies Bessel's equation and the norm J_{m+1}(j)^2 / 2; spherical
// harmonics are orthonormal on the sphere and P_l^m(cos theta) has l - m interior zeros. Y_m matches published values and the
// Wronskian 2/(pi x); J_{1/2}, J_{3/2} match their closed forms; the asymptotic form and the zero spacing pi are approached;
// the zero curves j_{nu,n} pass through the integer-order zeros; J_m(j_{mn} r) are orthogonal with weight r only. Plucked string,
// Gamma in the complex plane and Airy functions: see their sections below.
module.exports = (M, { ok, near }) => {
  const PI = Math.PI;
  const rel = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol * Math.abs(b), `${msg}: ${a} vs ${b}`);

  // 1. Sturm-Liouville eigenvalues against closed forms
  const U = { dens: 0, kap: 0, bc: 0, h: 0 };
  M.slEigenvalues(U, 8).forEach((l, i) => rel(l, ((i + 1) * PI) ** 2, 1e-8, 'fixed-fixed uniform string'));
  M.slEigenvalues({ ...U, bc: 1 }, 6).forEach((l, i) => rel(l, ((i + 0.5) * PI) ** 2, 1e-8, 'fixed-free uniform string'));
  for (const h of [0.5, 2, 7]) M.slEigenvalues({ ...U, bc: 2, h }, 5).forEach((l, i) => { const k = Math.sqrt(l); near(k * Math.cos(k) + h * Math.sin(k), 0, 1e-7); ok(k > (i + 0.5) * PI && k < (i + 1) * PI, 'spring root in its interval'); });
  for (const kap of [0.5, 1.5, 3, 4]) M.slEigenvalues({ dens: 2, kap, bc: 0, h: 0 }, 8).forEach((l, i) => rel(l, M.invSqEigen(i + 1, kap), 1e-6, `inverse-square density kap=${kap}`));
  // the spring interpolates between free (h = 0) and fixed (h -> infinity)
  { const a = M.slEigen(2, { ...U, bc: 2, h: 0 }), b = M.slEigen(2, { ...U, bc: 2, h: 1e6 }); rel(a, (1.5 * PI) ** 2, 1e-7, 'h = 0 is the free end'); rel(b, (2 * PI) ** 2, 1e-4, 'large h is the fixed end'); }

  // node counting and boundary conditions on the eigenfunctions
  for (const P of [{ dens: 1, kap: 3, bc: 0, h: 0 }, { dens: 2, kap: 2, bc: 1, h: 0 }, { dens: 1, kap: 1, bc: 2, h: 3 }]) {
    const e = M.slEigenvalues(P, 8);
    for (let i = 1; i < e.length; i++) ok(e[i] > e[i - 1], 'eigenvalues increase');
    e.forEach((l, i) => {
      const sh = M.shoot(l, P.dens, P.kap, 400), amp = Math.max(...sh.map((q) => Math.abs(q[1])));
      ok(M.interiorZeros(sh).length === i, `mode ${i + 1} has ${i} interior zeros`);
      const scale = P.bc === 0 ? amp : P.bc === 1 ? Math.max(...sh.map((q) => Math.abs(q[2]))) : Math.max(...sh.map((q) => Math.abs(q[2]))) + P.h * amp;
      near(M.missOf(sh, P.bc, P.h) / scale, 0, 2e-6);
    });
  }
  // a trial value between two eigenvalues misses: the boundary condition is violated
  { const e = M.slEigenvalues(U, 3), sh = M.shoot((e[0] + e[1]) / 2, 0, 0, 200); ok(Math.abs(M.missOf(sh, 0, 0)) > 0.05, 'a non-eigenvalue misses the target'); }

  // orthogonality with the weight, and not without it
  { const P = { dens: 1, kap: 3, bc: 0, h: 0 }, G = M.slGram(P, M.slEigenvalues(P, 6));
    let offW = 0, offU = 0; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) if (i !== j) { offW = Math.max(offW, Math.abs(G.W[i][j])); offU = Math.max(offU, Math.abs(G.U[i][j])); }
    ok(offW < 1e-5, `weighted overlaps vanish (${offW})`); ok(offU > 0.05, `unweighted overlaps do not (${offU})`); }
  { const G = M.slGram(U, M.slEigenvalues(U, 6)); for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) near(G.U[i][j], i === j ? 1 : 0, 1e-6); }

  // WKB: lam_n (int sqrt rho)^2 / (n pi)^2 -> 1, monotonically for the ramp
  { const P = { dens: 1, kap: 4, bc: 0, h: 0 }, S = M.sqrtRhoInt(1, 4), e = M.slEigenvalues(P, 8), r = e.map((l, i) => (l * S * S) / ((i + 1) * PI) ** 2);
    ok(Math.abs(r[7] - 1) < 0.005 && Math.abs(r[0] - 1) > Math.abs(r[7] - 1), `WKB ratio tends to 1 (${r[0]}, ${r[7]})`);
    for (let i = 1; i < 8; i++) ok(Math.abs(r[i] - 1) < Math.abs(r[i - 1] - 1), 'WKB error shrinks with n'); }
  near(M.sqrtRhoInt(1, 3), 14 / 9, 1e-12); near(M.sqrtRhoInt(2, Math.E - 1), 1 / (Math.E - 1), 1e-12);

  // 2. orthonormal polynomial bases
  const GL = M.gaussLegendre(60);
  near(GL.w.reduce((s, w) => s + w, 0), 2, 1e-13);
  { let s = 0; for (let i = 0; i < 60; i++) s += GL.w[i] * GL.x[i] ** 10; near(s, 2 / 11, 1e-13); }
  const gram = (b) => {
    const K = 12, G = Array.from({ length: K + 1 }, () => new Float64Array(K + 1)), phi = new Float64Array(41);
    const acc = (x, w) => { M.basisVals(b, x, K, phi, false); for (let i = 0; i <= K; i++) for (let j = 0; j <= K; j++) G[i][j] += w * phi[i] * phi[j]; };
    if (b === 0) for (let i = 0; i < 60; i++) acc(GL.x[i], GL.w[i]);
    else if (b === 1) for (let i = 0; i < 60; i++) { const th = (PI * (GL.x[i] + 1)) / 2; acc(Math.cos(th), (GL.w[i] * PI) / 2); }
    else { const G2 = M.gaussLegendre(140); for (let i = 0; i < 140; i++) { const x = 8 * G2.x[i]; acc(x, 8 * G2.w[i] * Math.exp(-x * x)); } }
    return G;
  };
  for (const b of [0, 1, 2]) { const G = gram(b); for (let i = 0; i <= 12; i++) for (let j = 0; j <= 12; j++) near(G[i][j], i === j ? 1 : 0, 1e-9); }
  // the classical polynomials and the recurrences agree
  for (const x of [-0.7, 0.2, 0.9]) { near(M.legendreP(3, x), (5 * x ** 3 - 3 * x) / 2, 1e-14); near(M.chebT(4, x), Math.cos(4 * Math.acos(x)), 1e-13); near(M.hermiteH(3, x), 8 * x ** 3 - 12 * x, 1e-13); }
  // known coefficients: |x| in Legendre has c_2 = sqrt(5/2)/4; in Chebyshev a_0 = 2/pi, a_{2j} = (-1)^{j+1} 4 / (pi (4j^2 - 1))
  { const r = M.coeffs(0, 1, [0, 0, 0, 0, 0]); near(r.c[2], Math.sqrt(2.5) / 4, 1e-12); near(r.c[0], Math.SQRT1_2, 1e-12); near(r.c[3], 0, 1e-12); near(r.nrm, 2 / 3, 1e-12); }
  { const r = M.coeffs(1, 1, [0, 0, 0, 0, 0]); near(r.c[0], (2 / PI) * Math.sqrt(PI), 1e-11); for (let j = 1; j <= 6; j++) near(r.c[2 * j], ((j % 2 ? 1 : -1) * 4) / (PI * (4 * j * j - 1)) * Math.sqrt(PI / 2), 1e-11); }
  { const r = M.coeffs(1, 2, [0, 0, 0, 0, 0]); for (let j = 0; j < 6; j++) near(r.c[2 * j + 1], ((j % 2 ? -1 : 1) * 4) / (PI * (2 * j + 1)) * Math.sqrt(PI / 2), 1e-11); }
  // a piecewise linear target that is a straight line is reproduced exactly by N = 1
  for (const b of [0, 1]) { const r = M.coeffs(b, 0, [-1, -0.5, 0, 0.5, 1]); near(M.l2Error(r.c, r.nrm, 1), 0, 1e-7); near(M.partialSum(b, r.c, 1, 0.37), 0.37, 1e-12); }
  // Parseval: the error falls with N and the partial sums converge in the weighted norm
  for (const b of [0, 1, 2]) for (const t of [0, 1, 2, 3]) { const r = M.coeffs(b, t, [0.15, -0.55, 0.85, 0.05, 0.6]); let prev = Infinity; for (let N = 0; N <= 40; N += 4) { const e = M.l2Error(r.c, r.nrm, N); ok(e <= prev + 1e-12, 'error does not grow'); prev = e; } ok(prev < 0.2 * M.l2Error(r.c, r.nrm, 0) || t === 2, `converges (b=${b}, t=${t})`); }
  // the Runge function in Chebyshev: coefficients fall like rho^-k with rho = (1 + sqrt 26)/5
  { const r = M.coeffs(1, 3, []), R = (1 + Math.sqrt(26)) / 5, q = Math.pow(Math.abs(r.c[30] / r.c[20]), 1 / 10); near(q, 1 / R, 0.01); }

  // 3. Bessel functions: published zeros (Abramowitz and Stegun, table 9.5)
  const Z = { 0: [2.404825557695773, 5.520078110286311, 8.653727912911012], 1: [3.831705970207512, 7.015586669815619, 10.17346813506272], 2: [5.135622301840683, 8.417244140399865], 3: [6.380161895923984], 5: [8.771483815959954] };
  for (const m of Object.keys(Z)) Z[m].forEach((z, i) => near(M.besselZeros(+m, 3)[i], z, 1e-10));
  // Bessel's equation x^2 J'' + x J' + (x^2 - m^2) J = 0, by finite differences, and J_0(1)
  near(M.besselJ(0, 1), 0.7651976865579666, 1e-14); near(M.besselJ(1, 2.5), 0.4970941024642741, 1e-14);
  for (const m of [0, 2, 5]) for (const x of [1.3, 7.1, 15]) { const h = 1e-3, J = (y) => M.besselJ(m, y), d1 = (J(x + h) - J(x - h)) / (2 * h), d2 = (J(x + h) - 2 * J(x) + J(x - h)) / (h * h); near(x * x * d2 + x * d1 + (x * x - m * m) * J(x), 0, 2e-5); }
  // orthogonality in r dr and the norm J_{m+1}(j)^2 / 2
  for (const m of [0, 3]) { const z = M.besselZeros(m, 3), ip = (a, b) => { let s = 0; for (let i = 0; i < 60; i++) { const r = (GL.x[i] + 1) / 2; s += 0.5 * GL.w[i] * r * M.besselJ(m, a * r) * M.besselJ(m, b * r); } return s; };
    near(ip(z[0], z[1]), 0, 1e-12); near(ip(z[1], z[2]), 0, 1e-12); near(ip(z[1], z[1]), M.besselJ(m + 1, z[1]) ** 2 / 2, 1e-12); }
  // Y_m: published values, the Wronskian J_{m+1}Y_m - J_mY_{m+1} = 2/(pi x), and the zeros of J and Y interlace
  near(M.besselY(0, 1), 0.08825696421567696, 1e-13); near(M.besselY(1, 1), -0.7812128213002887, 1e-13); near(M.besselY(0, 2.5), 0.4980703596152316, 1e-12);
  for (const m of [0, 1, 3, 6]) for (const x of [0.7, 4.2, 11, 19.5]) near((M.besselJ(m + 1, x) * M.besselY(m, x) - M.besselJ(m, x) * M.besselY(m + 1, x)) * PI * x / 2, 1, 1e-9);
  ok(M.besselY(6, 0.3) < -1e6, 'Y_m diverges at the origin');
  // non-integer order: J_{1/2}(x) = sqrt(2/(pi x)) sin x, J_{3/2} = sqrt(2/(pi x)) (sin x / x - cos x), and the series agrees with the integral at integers
  for (const x of [0.4, 3.7, 12.5, 19]) { near(M.besselJnu(0.5, x), Math.sqrt(2 / (PI * x)) * Math.sin(x), 2e-9); near(M.besselJnu(1.5, x), Math.sqrt(2 / (PI * x)) * (Math.sin(x) / x - Math.cos(x)), 2e-9); near(M.besselJnu(2 + 1e-9, x), M.besselJ(2, x), 1e-7); }
  near(M.lgamma(6), Math.log(120), 1e-12); near(M.lgamma(0.5), 0.5 * Math.log(PI), 1e-12);
  // the asymptotic form improves with x, and zero spacing tends to pi
  for (const m of [0, 2, 4]) { const e1 = Math.abs(M.besselAsym(m, 6) - M.besselJ(m, 6)), e2 = Math.abs(M.besselAsym(m, 60) - M.besselJ(m, 60)); ok(e2 < e1 && e2 < 0.01, `asymptotic form converges (m=${m}: ${e1}, ${e2})`); const z = M.besselZeros(m, 8); ok(Math.abs(z[7] - z[6] - PI) < Math.abs(z[1] - z[0] - PI) && Math.abs(z[7] - z[6] - PI) < 0.06, 'zero spacing tends to pi'); }
  // the zero curves pass through the integer-order zeros, and each zero increases with the order
  { const zc = M.zeroCurves(6, 20, 0.5); for (const m of [0, 2, 4, 6]) { const row = zc.find((q) => Math.abs(q.nu - m) < 1e-9); M.besselZeros(m, 3).forEach((z, i) => near(row.zs[i], z, 1e-9)); }
    for (let k = 1; k < zc.length; k++) ok(zc[k].zs[0] > zc[k - 1].zs[0], 'j_{nu,1} increases with nu'); near(zc[1].zs[0], PI, 1e-9); }
  // Gram matrices with weight r and without
  for (const m of [0, 2, 5]) { const G = M.besselGram(m, 6); let offW = 0, offU = 0; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) if (i !== j) { offW = Math.max(offW, Math.abs(G.W[i][j])); offU = Math.max(offU, Math.abs(G.U[i][j])); } ok(offW < 1e-12, 'orthogonal with weight r'); ok(offU > 0.05, 'not orthogonal without it'); }
  near(M.modeNorm(0, M.besselZeros(0, 1)[0]), PI * M.besselJ(1, 2.404825557695773) ** 2, 1e-12);

  // spherical harmonics: orthonormal on the sphere, l - m nodal latitudes
  const sph = (f) => { let s = 0; for (let i = 0; i < 60; i++) { const th = (PI * (GL.x[i] + 1)) / 2, wt = (PI / 2) * GL.w[i] * Math.sin(th); for (let k = 0; k < 64; k++) s += wt * (2 * PI / 64) * f(th, (2 * PI * k) / 64); } return s; };
  for (const [l, m] of [[0, 0], [2, 1], [3, 3], [5, 2], [6, 0]]) near(sph((t, p) => M.ylm(l, m, t, p) ** 2), 1, 1e-10);
  near(sph((t, p) => M.ylm(2, 1, t, p) * M.ylm(4, 1, t, p)), 0, 1e-12); near(sph((t, p) => M.ylm(3, 1, t, p) * M.ylm(3, 2, t, p)), 0, 1e-12);
  near(M.ylm(1, 0, 0, 0), Math.sqrt(3 / (4 * PI)), 1e-14); near(M.ylm(2, 2, PI / 2, 0), Math.sqrt(15 / (16 * PI)), 1e-12);
  for (let l = 0; l <= 6; l++) for (let m = 0; m <= l; m++) ok(M.legendreZeros(l, m).length === l - m, `P_${l}^${m}(cos theta) has ${l - m} interior zeros`);
  // 4. the plucked string: closed-form coefficients against quadrature, the silent harmonics, Parseval for f and for f'
  // (the energy), and the eigenfunction series against d'Alembert's traveling waves
  {
    const quad = (kind, a, n) => { let s = 0; const K = 20000; for (let i = 0; i < K; i++) { const x = (i + 0.5) / K; s += M.profile(kind, a, x) * Math.sin(n * PI * x); } return (2 * s) / K; };
    for (const [kind, a] of [[0, 0.3], [1, 0.45], [2, 0.6]]) { const b = M.stringCoeffs(kind, a, 12); for (const n of [1, 2, 5, 12]) near(b[n], quad(kind, a, n), kind === 1 ? 2e-4 : 2e-7); }
    const b3 = M.stringCoeffs(0, 1 / 3, 30); for (const n of [3, 6, 9, 30]) near(b3[n], 0, 1e-14); ok(Math.abs(b3[4]) > 0.01, 'n = 4 is excited by a pluck at 1/3');
    const b2 = M.stringCoeffs(0, 0.5, 20); for (const n of [2, 4, 20]) near(b2[n], 0, 1e-14);
    near(b3[1], (9 * Math.sin(PI / 3)) / (PI * PI), 1e-14);
    for (const [kind, a] of [[0, 0.3], [2, 0.5]]) { const b = M.stringCoeffs(kind, a, 4000); let s = 0, e = 0; for (let n = 1; n <= 4000; n++) { s += b[n] * b[n] / 2; e += M.modeEnergy(b, n); } rel(s, M.stringNorm2(kind, a), 1e-5, 'Parseval for f'); rel(e, M.stringEnergy(kind, a), kind === 0 ? 2e-4 : 1e-6, 'mode energies add up to the energy'); }
    near(M.stringEnergy(0, 1 / 3), 9 / 4, 1e-14);
    const b = M.stringCoeffs(0, 0.3, 4000); for (const [x, t] of [[0.37, 0.41], [0.8, 1.3], [0.1, 1.9]]) near(M.stringSum(b, 4000, x, t), M.stringExact(0, 0.3, x, t), 2e-4);
    near(M.stringExact(0, 0.3, 0.6, 2), M.profile(0, 0.3, 0.6), 1e-14);   // period 2
    near(M.stringExact(0, 0.3, 0.6, 1), -M.profile(0, 0.3, 0.4), 1e-14);  // half a period later the shape is reflected and inverted
    ok(M.stringL2Err(b, 40, 0, 0.3) < M.stringL2Err(b, 10, 0, 0.3), 'the mean error falls with N');
  }

  // 5. Gamma: factorials, Gamma(1/2), reflection, the imaginary axis, a published complex value, Stirling, |Gamma(x+iy)| <= Gamma(x)
  {
    for (let n = 1; n <= 10; n++) { let f = 1; for (let k = 2; k < n; k++) f *= k; rel(M.gammaR(n), f, 1e-13, `Gamma(${n}) = (${n} - 1)!`); }
    rel(M.gammaR(0.5), Math.sqrt(PI), 1e-14, 'Gamma(1/2)'); rel(M.gammaR(-1.5), (4 / 3) * Math.sqrt(PI), 1e-13, 'Gamma(-3/2)'); rel(M.gammaR(-0.5), -2 * Math.sqrt(PI), 1e-13, 'Gamma(-1/2)');
    const g = M.cgamma([1, 1]); near(g[0], 0.4980156681183560, 1e-13); near(g[1], -0.1549498283018106, 1e-13);
    for (const y of [0.3, 1, 2.5]) { rel(Math.hypot(...M.cgamma([0, y])) ** 2, PI / (y * Math.sinh(PI * y)), 1e-12, '|Gamma(iy)|^2'); rel(Math.hypot(...M.cgamma([0.5, y])) ** 2, PI / Math.cosh(PI * y), 1e-12, '|Gamma(1/2 + iy)|^2'); }
    for (const z of [[0.3, 0.7], [-2.6, 1.1], [3.2, -2]]) { const p = M.cmul(M.cmul(M.cgamma(z), M.cgamma([1 - z[0], -z[1]])), [Math.sin(PI * z[0]) * Math.cosh(PI * z[1]), Math.cos(PI * z[0]) * Math.sinh(PI * z[1])]); near(p[0], PI, 1e-11); near(p[1], 0, 1e-11); }
    const zp = [2.3, 1.4], a = M.cgamma([zp[0] + 1, zp[1]]), b = M.cmul(zp, M.cgamma(zp)); near(a[0], b[0], 1e-12); near(a[1], b[1], 1e-12);
    for (const x of [5, 20, 60]) { const r = Math.hypot(...M.cdiv(M.cstirling([x, 1]), M.cgamma([x, 1]))); ok(Math.abs(r - 1) < 1 / (10 * x), `Stirling at ${x} + i`); }
    for (const [x, y] of [[0.4, 0.5], [2, 1.7], [4, 3]]) ok(Math.hypot(...M.cgamma([x, y])) < M.gammaR(x), '|Gamma(x+iy)| < Gamma(x)');
    ok(!Number.isFinite(M.cgamma([-2, 0])[0]), 'pole at -2');
  }

  // 5b. the solid in the 3D view: exact normals need psi = Gamma'/Gamma; every tower must reach the cut with radius about 1 / (6 k!)
  {
    const EUL = 0.5772156649015329, { GSX, GSY, GCLIP, gcut, gsz } = M.GAMMA3D;
    near(M.cdigamma([1, 0])[0], -EUL, 1e-9); near(M.cdigamma([0.5, 0])[0], -EUL - 2 * Math.LN2, 1e-9);   // the series stops at 1 / (252 z^6), so about 2.5e-10 is left out
    for (const z of [[0.7, 1.1], [-2.4, 0.3], [3.1, -2.2]]) {
      const h = 1e-5, g = M.cgamma(z), p = M.cgamma([z[0] + h, z[1]]), q = M.cgamma([z[0] - h, z[1]]), d = M.cdiv([(p[0] - q[0]) / (2 * h), (p[1] - q[1]) / (2 * h)], g), e = M.cdigamma(z);
      near(e[0], d[0], 1e-7); near(e[1], d[1], 1e-7);
    }
    const R = M.relief(false, () => ({ r: 0, g: 0, b: 0 })), area = [0, 0, 0, 0, 0];
    for (let i = 0; i < R.cap.p.length; i += 9) {
      const p = R.cap.p, x = (p[i] + p[i + 3] + p[i + 6]) / 3 / GSX, k = Math.round(-x); if (x > 0.5) continue;
      area[k] += Math.abs((p[i + 3] - p[i]) * (p[i + 7] - p[i + 1]) - (p[i + 6] - p[i]) * (p[i + 4] - p[i + 1])) / 2 / (GSX * GSY);
      near(p[i + 2], GCLIP * gsz(false), 1e-12);
    }
    [1, 1, 2, 6, 24].forEach((f, k) => rel(Math.sqrt(area[k] / PI), 1 / (GCLIP * f), 0.03, `radius of the tower at -${k}`));
    for (const rec of [false, true]) {
      const S = M.relief(rec, () => ({ r: 0, g: 0, b: 0 })).surf.p; let worst = 0;
      for (let i = 0; i < S.length; i += 3 * 97) { const m = Math.hypot(...M.cgamma([S[i] / GSX, S[i + 1] / GSY])), h = rec ? (Number.isFinite(m) ? 1 / m : 0) : m; worst = Math.max(worst, Math.abs(Math.min(h, gcut(rec)) * gsz(rec) - S[i + 2])); }
      ok(worst < 0.012, `surface vertices sit on |${rec ? '1/' : ''}Gamma|, worst ${worst}`);
    }
    ok(M.sliceRuns(false, 0).length === 6, 'the real axis is cut into six pieces by the five poles');
  }

  // 6. Airy: values and slopes at 0, published zeros, the equation y'' = x y, the integral over the half line, WKB levels
  {
    near(M.airyAi(0), 0.355028053887817, 1e-9); near(M.airyAiP(0), -0.258819403792807, 1e-9);
    near(M.airyAi(2), 0.0349241304232744, 1e-10); near(M.airyAi(-5), 0.3507610090241142, 1e-8);
    const pub = [-2.338107410459767, -4.087949444130970, -5.520559828095551, -6.786708090071759, -7.944133587120853, -9.022650853340980];
    M.airyZeros(6).forEach((z, i) => near(z, pub[i], 1e-8));
    for (const x of [-6.3, -1.2, 0.7, 3.4]) { const h = 1e-3, d2 = (M.airyAi(x + h) - 2 * M.airyAi(x) + M.airyAi(x - h)) / (h * h); near(d2, x * M.airyAi(x), 1e-5); }
    { let s = 0; const K = 16000, X = 16; for (let i = 0; i < K; i++) s += M.airyAi(((i + 0.5) * X) / K); near((s * X) / K, 1 / 3, 1e-6); }
    for (let n = 1; n <= 6; n++) { const e = M.bouncerE(n), w = M.wkbE(n); ok(Math.abs(w - e) / e < 0.01 / n, `WKB level ${n}`); }
    for (const s of [6, 9]) { near(M.airyWKB(-s), M.airyAi(-s), 4e-3); near(M.airyWKB(s) / M.airyAi(s), 1, 0.02); }
    rel(M.NL0, 5.87e-6, 2e-3, 'neutron length scale'); rel((M.bouncerE(1) * M.NE0) / M.EV, 1.407e-12, 3e-3, 'neutron ground level in eV');
  }
};
