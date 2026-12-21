// Fluctuations and Brownian motion: the Vogel viscosity of water at 20 C is 1.002 mPa s; the Einstein relation D gamma = kT and
// the worked example D = 0.429 um^2/s, tau_p = 58 ns; the Langevin MSD has the ballistic and diffusive limits; simulated paths
// diffuse with 6D dt per step; the OU trap samples have variance kT/kappa, give kappa back by equipartition and decorrelate as
// exp(-t/tau); Johnson noise of 1 kOhm at 300 K is 4.07 nV/sqrt(Hz); the quantum spectrum tends to 4kTR and halves at
// hf/kT = 1.2564; the Rice sum has the right variance; the Johnson fit recovers Boltzmann's constant.
module.exports = (M, { ok, near }) => {
  near(M.eta(293.15) * 1e3, 1.002, 0.002); near(M.eta(373.15) * 1e3, 0.282, 0.005);
  const B = M.bead(0.5, 20, 0);
  near(B.D * B.gamma, M.KB * 293.15, 1e-30); near(B.Dum, 0.4287, 5e-4); near(B.taup * 1e9, 58.2, 0.1); near(Math.sqrt(6 * B.Dum), 1.604, 0.002);
  { const t = 1e-3 * B.taup; near(M.msd(t, B.D, B.taup) / (3 * (M.KB * 293.15 / B.m) * t * t), 1, 1e-3);
    const t2 = 1e4 * B.taup; near(M.msd(t2, B.D, B.taup) / (6 * B.D * (t2 - B.taup)), 1, 1e-9); }
  { let s = 0; for (let seed = 1; seed <= 20; seed++) s += M.taMSD(M.path(seed, 0.5), 1); near(s / 20 / (6 * 0.5 * 0.01), 1, 0.03); }
  { const P = M.path(3, 1.2); let s = 0; for (let seed = 1; seed <= 20; seed++) s += M.taMSD(M.path(seed, 1.2), 50); near(s / 20 / (6 * 1.2 * 0.5), 1, 0.1); ok(P.length === 1001, 'a path has 1000 steps'); }
  const tr = M.trap(100, 20);
  near(tr.kpn, 0.1, 1e-12); near(tr.sdnm, 6.362, 0.002); near(tr.fc, 1685.7, 0.5); near(tr.tau * 1e6, 94.4, 0.1);
  { const X = M.ou(4, tr, 200000), m = M.moments(X); near(m.var / tr.sdnm ** 2, 1, 0.03); near(M.kappaEst(X, tr.Tk) / tr.kpn, 1, 0.03); near(m.mean, 0, 0.3);
    const k = 2, rho = Math.exp(-k * M.DT / tr.tau); let c = 0; for (let i = 0; i + k < X.length; i++) c += X[i] * X[i + k]; near(c / (X.length - k) / m.var, rho, 0.02); }
  near(Math.sqrt(M.vrms2(300, 1e3, 1e4)), 4.0704e-7, 1e-10); near(Math.sqrt(4 * M.KB * 300 * 1e3) * 1e9, 4.070, 0.001);
  near(M.SV(1e3, 300, 1e3) / (4 * M.KB * 300 * 1e3), 1, 1e-6);
  { const x = 1.256431, f = (x * M.KB * 4) / M.H; near(M.SV(f, 4, 1e3) / (4 * M.KB * 4 * 1e3), 0.5, 1e-4); ok(M.SV(1e14, 300, 1) < 1e-4 * 4 * M.KB * 300, 'quantum cut-off above kT/h'); }
  { const v = M.riceNoise(7, 2.5, 1e4); let s = 0, n = 0; for (let i = 0; i < 20000; i++) { const y = v(i * 3.7e-5); s += y * y; n++; } near(s / n / 2.5, 1, 0.08); }
  { let s = 0; for (let seed = 1; seed <= 30; seed++) s += M.johnsonFit(seed, 1e4, 1e5).kB; near(s / 30 / M.KB, 1, 0.01); }
};
