// Nuclear reactors: the unrodded axial solution is the bare-cylinder cosine with k = nuSf/(Sa + D B^2); rods and
// boron only lower k; criticality search; 193 assemblies; delayed fraction 0.0065; the inhour roots satisfy the
// equation, the step response starts at 1, shows the prompt jump beta/(beta - rho) and grows on the stable period;
// 100 pcm gives the textbook 55 s; negative periods tend to -1/lambda_1; NIST water densities; six-factor product,
// undermoderated lattice (negative moderator coefficient), negative Doppler coefficient; xi for H, D, C; ~18 collisions.
module.exports = (M, { ok, near }) => {
  const C = M.CORE, PI = Math.PI;
  { const c = M.core(0, 1000), H = C.H, h = H / (C.N + 1), kAn = C.nuSf / (C.sa + C.sB * 1000 + C.D * (M.Br2 + (PI / H) ** 2));
    near(c.k, kAn, 2e-4); const mid = c.phi[Math.floor(C.N / 2)], q = c.phi[Math.floor(C.N / 4)]; near(q / mid, Math.sin((PI * (Math.floor(C.N / 4) + 1) * h) / H) / Math.sin((PI * (Math.floor(C.N / 2) + 1) * h) / H), 2e-3);
    near(c.peak, PI / 2, 0.015); }
  ok(M.core(0.5, 1200).k < M.core(0.2, 1200).k && M.core(0.2, 1200).k < M.core(0, 1200).k, 'rods lower k');
  ok(M.core(0.3, 1500).k < M.core(0.3, 1000).k, 'boron lowers k');
  ok(M.core(0.5, 1375).peak > M.core(0, 1375).peak, 'rods tilt the flux');
  { const p = M.critPPM(0.5); near(M.core(0.5, p).k, 1, 1e-6); near(p, 1375, 2); }
  near(M.core(1, 1375).rho * 1e5, -1441.8, 1); near(M.core(0, 1375).rho * 1e5, 490.6, 1);
  ok(M.ASM.length === 193, '193 assemblies');
  near(M.BETA, 0.0065, 1e-5); near(M.J0(2.404826), 0, 1e-6); near(M.J0(1), 0.7651977, 1e-6);
  for (const rho of [-0.004, -0.001, 0.0003, 0.001, 0.004]) {
    const R = M.response(rho, 2e-5);
    R.ws.forEach((w) => near(M.fRho(w, 2e-5), rho, 1e-9));
    near(R.n(0), 1, 1e-9);
    if (Math.abs(rho) <= 0.001) near(R.n(0.05), M.BETA / (M.BETA - rho), 0.02 * M.BETA / (M.BETA - rho));
    ok(rho > 0 ? R.omega > 0 : R.omega < 0, 'stable period has the sign of the reactivity');
    const t = 40; near(R.n(t + 1) / R.n(t), Math.exp(R.omega), 0.01 * Math.exp(R.omega));
  }
  near(M.period(0.001), 54.92, 0.05); near(M.period(-0.08), -1 / 0.0124, 1.5);
  ok(M.period(0.008) < 0.02 && M.period(0.006) > 0.1, 'beyond prompt critical the period collapses');
  near(M.water(300), 726.51, 1e-9); near(M.water(312.5), (704.76 + 692.89) / 2, 1e-9);
  { const s = M.state(300, 900, 0); near(s.kinf, s.eta * s.eps * s.p * s.f, 1e-12); near(s.eta, 1.9079, 1e-4); near(s.kinf, 1.413, 1e-3); near(s.r, 4.188, 1e-3); }
  ok(M.mtc(300, 900, 0) < 0 && M.mtc(300, 900, 0) < M.mtc(300, 900, 2000), 'negative moderator coefficient, weakened by boron');
  ok(M.dtc(300, 900, 0) < 0 && M.dtc(300, 900, 0) > -5, 'small negative Doppler coefficient');
  { let best = 0, bk = 0; for (let r = 1; r < 20; r += 0.01) { const k = M.lattice(r, 900, 0).kinf; if (k > bk) { bk = k; best = r; } } ok(best > M.state(300, 900, 0).r * 2, 'PWR is undermoderated'); }
  near(M.XI(1), 1, 1e-12); near(M.XI(2), 0.7253, 1e-4); near(M.XI(12), 0.1578, 1e-4);
  near(Math.log(2e6 / 0.025) / M.XI(1), 18.2, 0.05);
  { let tot = 0; for (let s = 1; s <= 200; s++) tot += M.slow(1, s).length - 1; near(tot / 200, 18.7, 1.2); }
};
