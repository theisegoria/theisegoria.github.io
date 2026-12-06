// Modular forms: the reduction algorithm lands in F with a matrix of determinant 1 that really maps tau there; Im(g tau)
// = Im tau / |c tau + d|^2; the reflection parity is invariant under SL2(Z). The q-series reproduce the published values
// E4(i) = 3 Gamma(1/4)^8 / (2 pi)^6, E6(i) = 0, E4(rho) = 0, j(i) = 1728, j(rho) = 0, the coefficients 240 sigma3,
// -504 sigma5, Ramanujan's tau(n) (OEIS A000594) and j = 1/q + 744 + 196884 q + ... (OEIS A000521); E4^3 - E6^2 = 1728 Delta;
// direct sums at tau and -1/tau obey the weight-k law; the lattice invariants agree with brute-force lattice sums, are
// unchanged by a change of basis and scale with the right weights; the torus map is conformal for rectangular lattices.
module.exports = (M, { ok, near }) => {
  const PI = Math.PI;
  let seed = 107; const rnd = () => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return seed / 4294967296; };
  const cnear = (a, b, tol, msg) => { const d = Math.hypot(a[0] - b[0], a[1] - b[1]) / Math.max(1, Math.hypot(b[0], b[1])); ok(d < tol, `${msg}: ${a} vs ${b}`); };

  // 1. reduction
  for (let i = 0; i < 60; i++) {
    const z = [6 * rnd() - 3, 0.01 + 2 * rnd()], r = M.reduce(z), g = r.g;
    ok(M.inF(r.tau, 1e-9), 'reduced point lies in F');
    ok(g.every(Number.isInteger) && g[0] * g[3] - g[1] * g[2] === 1, 'the reducing matrix is in SL2(Z)');
    const w = M.mob(g, z); near(w[0], r.tau[0], 1e-8); near(w[1], r.tau[1], 1e-8);
    near(r.tau[1], z[1] / ((g[2] * z[0] + g[3]) ** 2 + (g[2] * z[1]) ** 2), 1e-8);
    // replaying the steps, and the S steps run along circles about i (the hyperbolic rotation is an isometry fixing i)
    let p = z; for (const s of r.steps) { const e = M.stepAt(s, 1); near(e[0], s.to[0], 1e-9); near(e[1], s.to[1], 1e-9); p = s.to; }
    near(p[0], r.tau[0], 1e-12);
  }
  // the worked example: tau = 0.38 + 0.12 i reduces by T^-1 S T^2 S
  { const r = M.reduce([0.38, 0.12]); ok(M.wordTeX(r.steps) === 'T^{-1}\\,S\\,T^{2}\\,S', 'worked example word ' + M.wordTeX(r.steps)); near(r.tau[0], -11 / 24, 1e-12); near(r.tau[1], 25 / 24, 1e-12); }
  // the parity colouring is invariant under T and swaps under the reflection in Re = 0 (away from tile edges)
  for (let i = 0; i < 200; i++) { const x = 4 * rnd() - 2, y = 0.05 + 2 * rnd(); ok(M.parity(x, y) === M.parity(x + 1, y), 'T preserves parity'); const e = M.parity(x, y) !== M.parity(-x, y); ok(e, 'reflection swaps parity'); }

  // 2. q-series values
  const G = 3.6256099082219083119, E4i = (3 * G ** 8) / (64 * PI ** 6);
  near(M.direct(0, [0, 1])[0], E4i, 1e-13);
  near(M.cabs(M.direct(1, [0, 1])), 0, 1e-13);
  const rho = [-0.5, Math.sqrt(3) / 2];
  near(M.cabs(M.direct(0, rho)), 0, 1e-13);
  near(M.direct(3, [0, 1])[0], 1728, 1e-8);
  near(M.cabs(M.direct(3, rho)), 0, 1e-10);
  near(M.direct(3, [0, Math.sqrt(2)])[0], 8000, 1e-6);            // j(i sqrt 2) = 20^3
  near(M.direct(3, [0.5, Math.sqrt(7) / 2])[0], -3375, 1e-6);     // j((1 + sqrt -7)/2) = -15^3
  // coefficients
  const tau = M.ramanujanTau(12), pub = [1, -24, 252, -1472, 4830, -6048, -16744, 84480, -113643, -115920, 534612, -370944];
  for (let n = 1; n <= 12; n++) ok(tau[n] === pub[n - 1], `tau(${n}) = ${tau[n]}`);
  ok(tau[6] === tau[2] * tau[3] && tau[10] === tau[2] * tau[5] && tau[4] === tau[2] ** 2 - 2 ** 11, 'Ramanujan tau is multiplicative with the Hecke relation at 2');
  const jc = M.qCoeffs(3, 4); ok(jc[0] === 1 && jc[1] === 744 && jc[2] === 196884 && jc[3] === 21493760 && jc[4] === 864299970, 'j coefficients ' + jc);
  const e4 = M.qCoeffs(0, 6), e6 = M.qCoeffs(1, 6); ok(e4[1] === 240 && e4[2] === 2160 && e4[5] === 30240 && e6[1] === -504 && e6[2] === -16632 && e6[3] === -122976, 'Eisenstein coefficients');
  // E4^2 = E8 = 1 + 480 sum sigma7(n) q^n, since the space of weight 8 is one-dimensional
  { const sq = M.pmul(e4, e4, 6); for (let n = 1; n <= 6; n++) ok(sq[n] === 480 * M.sigma(7, n), 'E4^2 = E8 at q^' + n); }
  // 3. identities at random points, and the transformation law from independent sums
  for (let i = 0; i < 25; i++) {
    const z = [2 * rnd() - 1, 0.35 + 1.5 * rnd()], E4 = M.direct(0, z), E6 = M.direct(1, z), Dl = M.direct(2, z);
    cnear(M.csub(M.cpow(E4, 3), M.cmul(E6, E6)), M.cscale(Dl, 1728), 1e-9, 'E4^3 - E6^2 = 1728 Delta');
    const zS = M.mob([0, -1, 1, 0], z);
    for (const f of [0, 1, 2, 3]) {
      const lhs = M.direct(f, zS), rhs = M.cmul(M.cpow(z, M.WT[f]), M.direct(f, z));
      ok(M.cabs(M.csub(lhs, rhs)) <= 1e-8 * (M.cabs(lhs) + M.cabs(rhs)) + 1e-14, `weight ${M.WT[f]} law under S`);
      cnear(M.value(f, z), M.direct(f, z), 1e-8, 'value via reduction agrees with the direct sum');
      cnear(M.direct(f, [z[0] + 1, z[1]]), M.direct(f, z), 1e-10, 'periodic under T');
    }
  }
  { const z = [0.17, 2], q = M.qOf(z), j = M.direct(3, z), rest = M.cdiv(M.csub(M.csub(j, M.cdiv([1, 0], q)), [744, 0]), q); cnear(rest, M.cadd([196884, 0], M.cscale(q, 21493760)), 1e-6, 'j expansion'); }

  // 4. lattices
  for (const [w1, w2] of [[[1, 0], [1.3, 0.9]], [[0.7, 0.4], [-1.1, 2.3]], [[1.2, -0.5], [0.3, 1.9]]]) {
    const lt = M.latticeInv(w1, w2);
    cnear(lt.G4, M.latticeSum(w1, w2, 4, 90), 3e-3, 'G4 against the brute-force lattice sum');
    cnear(lt.G6, M.latticeSum(w1, w2, 6, 40), 2e-5, 'G6 against the brute-force lattice sum');
    cnear(lt.disc, M.cmul(M.cscale(lt.delta, (2 * PI) ** 12), M.cpow(lt.w1r, -12)), 1e-9, 'disc = (2 pi)^12 Delta / w1^12');
    const g = [2, 3, 1, 2], v2 = M.cadd(M.cscale(w2, g[0]), M.cscale(w1, g[1])), v1 = M.cadd(M.cscale(w2, g[2]), M.cscale(w1, g[3])), lb = M.latticeInv(v1, v2);
    cnear(lb.j, lt.j, 1e-8, 'j does not depend on the basis'); cnear(lb.G4, lt.G4, 1e-9, 'G4 does not depend on the basis');
    const lam = [0.8, 0.6], ls = M.latticeInv(M.cmul(lam, w1), M.cmul(lam, w2));
    cnear(ls.j, lt.j, 1e-8, 'j is scale invariant'); cnear(ls.G4, M.cmul(lt.G4, M.cpow(lam, -4)), 1e-9, 'G4 has weight 4'); cnear(ls.G6, M.cmul(lt.G6, M.cpow(lam, -6)), 1e-9, 'G6 has weight 6');
    const wd = [lt.g[0], -lt.g[2], -lt.g[1], lt.g[3]];  // w1 = a w1' - c w2', w2 = -b w1' + d w2'
    cnear(M.cadd(M.cscale(lt.w1r, wd[0]), M.cscale(lt.w2r, wd[1])), w1, 1e-12, 'w1 in the reduced basis');
  }
  // the square lattice: G4(Z[i]) = Gamma(1/4)^8 / (960 pi^2), G6 = 0, j = 1728
  { const lt = M.latticeInv([1, 0], [0, 1]); near(lt.G4[0], G ** 8 / (960 * PI * PI), 1e-10); near(M.cabs(lt.G6), 0, 1e-12); near(lt.j[0], 1728, 1e-8); }

  // 5. the torus of revolution with R/r = sqrt(1 + y^2) is conformal to C/(Z + iyZ): the metric r^2 dtheta^2 + (R + r cos theta)^2 dphi^2
  // in the coordinates (s, t) is a multiple of ds^2 + y^2 dt^2
  for (const y of [0.9, 1, 1.7, 3]) {
    const sh = M.torusShape(y), h = 1e-6;
    for (const s of [0.05, 0.3, 0.5, 0.81]) {
      const th = M.thetaOf(s, sh.kk), dth = (M.thetaOf(s + h, sh.kk) - M.thetaOf(s - h, sh.kk)) / (2 * h);
      const gss = (sh.r * dth) ** 2, gtt = (2 * PI * (sh.R + sh.r * Math.cos(th))) ** 2;
      near(gtt / gss, y * y, 1e-5);
      near(M.sOfTheta(th, sh.kk), s, 1e-12);
      const p = M.torusPt(sh, s, 0.37), st = M.torusST(sh, p); near(st[0], s, 1e-9); near(st[1], 0.37, 1e-9);
    }
  }
};
