// Special functions and Sturm-Liouville problems. The shooting/Pruefer eigenvalues of -y'' = lam rho y reproduce the closed
// forms n^2 pi^2 (fixed end), (n - 1/2)^2 pi^2 (free end), the roots of k cos k + h sin k = 0 (spring) and
// kap^2/4 + (n pi kap / ln(1 + kap))^2 for the inverse-square density; the n-th eigenfunction has n - 1 interior zeros
// and meets its boundary condition; eigenfunctions are orthogonal with the weight rho and not without it; the WKB law
// lam_n ~ (n pi / int sqrt rho)^2 is approached. The orthonormal Legendre, Chebyshev and Hermite bases are orthonormal
// under their weights; known coefficients of |x| and sign x come out; Parseval holds and the error falls with N.
// Bessel zeros match published values, J_m satisfies Bessel's equation and the norm J_{m+1}(j)^2 / 2; spherical
// harmonics are orthonormal on the sphere and P_l^m(cos theta) has l - m interior zeros. Y_m matches published values and the
// Wronskian 2/(pi x); J_{1/2}, J_{3/2} match their closed forms; the asymptotic form and the zero spacing pi are approached;
// the zero curves j_{nu,n} pass through the integer-order zeros; J_m(j_{mn} r) are orthogonal with weight r only.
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
};
