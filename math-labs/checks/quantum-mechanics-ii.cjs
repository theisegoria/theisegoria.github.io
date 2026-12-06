// Quantum mechanics II: the finite-well roots satisfy both matching conditions and the circle, agree with an independent
// finite-difference diagonalisation, number ceil(2 z0/pi), tend to the infinite well as z0 grows and to eta = z0^2 for a
// weak well; the eigenfunctions are normalised, continuous with continuous slope, and orthogonal. The barrier amplitudes
// conserve probability and match the closed-form T(E) below and above the barrier, with T = 1 at the resonances; the exact
// packet starts as the prescribed Gaussian, keeps its norm, transmits int |phi|^2 T dk, and a split-step Fourier evolution
// on a grid gives the same split. The oscillator diagonalisation reproduces the exact spectra for x and x^2 and the published
// anharmonic ground state; perturbation coefficients match their closed forms and approach the exact curves as lambda -> 0.
module.exports = (M, { ok, near }) => {
  const PI = Math.PI;
  // 1. finite well
  for (const z0 of [0.3, 1, 2.5, 3.62, 7.9, 15.2]) {
    const lv = M.wellLevels(z0);
    ok(lv.length === M.boundCount(z0), `bound states for z0 = ${z0}`);
    for (const s of lv) {
      near(s.z * s.z + s.eta * s.eta, z0 * z0, 1e-9 * z0 * z0);
      near(M.branch(s.n, s.z), s.eta, 1e-7 * Math.max(1, s.eta));
      ok(s.z > (s.n * PI) / 2 && s.z < ((s.n + 1) * PI) / 2, 'root in its branch');
    }
  }
  for (const z0 of [0.3, 1, 2.5, 3.62, 7, 13]) {
    const lv = M.wellLevels(z0), fd = M.fdLevels(z0, 6000, 1 + 10 / lv[lv.length - 1].eta);
    ok(fd.length === lv.length, `finite differences find ${lv.length} states at z0 = ${z0}`);
    fd.forEach((e, i) => near(Math.sqrt(-e), lv[i].eta, 2e-3 * z0 + 2e-3));
  }
  { const z0 = 400, lv = M.wellLevels(z0); for (const n of [0, 1, 2, 5]) near(lv[n].z / (((n + 1) * PI) / 2), z0 / (z0 + 1), 2e-5); }
  { const z0 = 0.01, s = M.wellLevels(z0)[0]; near(s.eta / (z0 * z0), 1, 1e-3); }
  { const a = 0.5, lv = M.wellLevels(3.62), st = lv.map((s) => M.wellState(s, a)); const h = 1e-4, X = 8;
    const ip = (i, j) => { let sum = 0; for (let x = -X; x < X; x += h) sum += st[i].psi(x + h / 2) * st[j].psi(x + h / 2) * h; return sum; };
    for (let i = 0; i < st.length; i++) for (let j = i; j < st.length; j++) near(ip(i, j), i === j ? 1 : 0, 2e-6);
    for (const s of st) { const e = 1e-7; near(s.psi(a - e), s.psi(a + e), 1e-5); near((s.psi(a) - s.psi(a - 1e-6)) / 1e-6, (s.psi(a + 1e-6) - s.psi(a)) / 1e-6, 2e-3 * Math.abs(s.psi(a)) * s.kap + 1e-3); }
    let out = 0; for (let x = a; x < X; x += h) out += 2 * st[2].psi(x + h / 2) ** 2 * h; near(out, st[2].pOut, 1e-6); }
  // 2. barrier
  for (const [E, V0, a] of [[1.5, 2, 0.5], [0.4, 5, 0.3], [3, 2, 0.8], [7.5, 1, 1.4], [2, 2.0000001, 0.6]]) {
    const b = M.barrierAmp(E, V0, a); near(b.T + b.R, 1, 1e-9); near(b.T, M.transmission(E, V0, a), 1e-8 * Math.max(1, b.T));
  }
  for (const E of M.resonances(1.2, 0.9, 9)) near(M.transmission(E, 1.2, 0.9), 1, 1e-12);
  ok(M.resonances(1.2, 0.9, 9).length === 4, 'four resonances below 9 eV');
  near(M.transmission(1e-6, 2, 0.5), 0, 1e-5);
  { const E = 1.6, V0 = 2, a = 0.4, s = 2.5, P = M.makePacket(E, V0, a, s);
    // t = 0: the free Gaussian left of the barrier
    const xs = []; for (let x = P.x0 - 6 * s; x <= P.x0 + 2.5 * s; x += 0.02) xs.push(x);
    const tab = M.packetTable(P, xs), f0 = M.packetFrame(P, tab, 0);
    let err = 0, nrm = 0; xs.forEach((x, i) => { const g = Math.pow(2 * PI * s * s, -0.25) * Math.exp(-((x - P.x0) ** 2) / (4 * s * s)), re = g * Math.cos(P.k0 * x), im = g * Math.sin(P.k0 * x); err = Math.max(err, Math.hypot(f0.re[i] - re, f0.im[i] - im)); nrm += (f0.re[i] ** 2 + f0.im[i] ** 2) * 0.02; });
    ok(err < 1e-5, 'packet starts as the Gaussian'); near(nrm, 0.9937903347, 1e-4);
    // at the final time: norm and the transmitted share
    const ys = []; const dx = 0.01; for (let x = -P.X - 15; x <= P.X + P.a + 15; x += dx) ys.push(x);
    const t2 = M.packetTable(P, ys), f = M.packetFrame(P, t2, P.tf); let tot = 0, right = 0;
    ys.forEach((x, i) => { const p = (f.re[i] ** 2 + f.im[i] ** 2) * dx; tot += p; if (x > P.a) right += p; });
    near(tot, 1, 2e-4); near(right, P.Tavg, 2e-3); ok(P.Tavg - M.transmission(E, V0, a) > 1e-3, 'energy spread raises the average transmission');
    // split-step Fourier on a grid aligned with the barrier
    const n = 4096, h = a / 32, xmin = -2048 * h, re = new Float64Array(n), im = new Float64Array(n), V = new Float64Array(n);
    for (let j = 0; j < n; j++) { const x = xmin + j * h, g = Math.pow(2 * PI * s * s, -0.25) * Math.exp(-((x - P.x0) ** 2) / (4 * s * s)); re[j] = g * Math.cos(P.k0 * x); im[j] = g * Math.sin(P.k0 * x); V[j] = x >= 0 && x < a - 1e-9 ? V0 : 0; }
    const steps = Math.ceil(P.tf / 0.01); M.splitStep(re, im, V, h, P.tf / steps, steps);
    let st = 0, sr = 0; for (let j = 0; j < n; j++) { const x = xmin + j * h, p = (re[j] ** 2 + im[j] ** 2) * h; st += p; if (x > a / 2) sr += p; }
    near(st, 1, 1e-6); near(sr / P.Tavg, 1, 0.03); }
  { const fr = new Float64Array([1, 2, 3, 4, 0, 0, 0, 0]), fi = new Float64Array(8); M.fft(fr, fi, false); near(fr[0], 10, 1e-12); M.fft(fr, fi, true); near(fr[2], 3, 1e-12); near(fi[3], 0, 1e-12); }
  // 3. oscillator
  for (const lam of [0.1, 0.4, 1]) {
    const s1 = M.oscLevels(1, lam, 5), s2 = M.oscLevels(2, lam, 5);
    for (let n = 0; n < 5; n++) { near(s1[n].e, M.exactClosed(1, n, lam), 1e-8); near(s2[n].e, M.exactClosed(2, n, lam), 1e-8); }
  }
  near(M.oscLevels(0, 0.5, 1)[0].e, 1.392351641530 / 2, 1e-8);
  near(M.oscLevels(0, 0.05, 1)[0].e, 1.065285509543 / 2, 1e-8);
  for (const mode of [0, 1, 2]) for (let n = 0; n < 5; n++) { const a = M.ptCoeffs(mode, n), b = M.ptClosed(mode, n); near(a.e1, b.e1, 1e-10); near(a.e2, b.e2, 1e-9); }
  { const lam = 1e-3, e = M.oscLevels(0, lam, 3); for (let n = 0; n < 3; n++) { const c = M.ptClosed(0, n), r = e[n].e - (n + 0.5 + lam * c.e1 + lam * lam * c.e2); ok(Math.abs(r) < 40 * lam ** 3 * (n + 1) ** 4, `third-order remainder n = ${n}`); } }
  { const lam = 0.3, s = M.oscLevels(0, lam, 3)[0]; let nn = 0; s.v.forEach((c, i) => { nn += c * c; if (i % 2) ok(Math.abs(c) < 1e-12, 'x^4 keeps parity'); }); near(nn, 1, 1e-10); }
  { let s = 0; const h = 0.002; for (let x = -9; x < 9; x += h) { const H = M.hermiteFns(6, x + h / 2); s += H[6] * H[6] * h; } near(s, 1, 1e-8); }
};
