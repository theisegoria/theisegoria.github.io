// Hydrogen atom: radial functions are normalized and orthogonal, have n-l-1 nodes, give <r> = (3n^2 - l(l+1))/2,
// <r^2>, the virial theorem <V> = 2E; shooting finds the Bohr levels by node counting, also with a beta/r^2 term
// (exact l' formula); semiclassical orbits close for beta = 0 with semi-major axis n^2 and precess otherwise;
// spherical harmonics are normalized; the 1s and 2p cumulative probabilities match closed forms; samples follow |psi|^2.
module.exports = (M, { ok, near }) => {
  const integ = (f, a, b, N = 20000) => { const h = (b - a) / N; let s = 0; for (let i = 0; i <= N; i++) s += (i === 0 || i === N ? 0.5 : 1) * f(a + i * h); return s * h; };
  for (const [n, l] of [[1, 0], [2, 0], [2, 1], [3, 1], [4, 2], [5, 4]]) {
    const top = 8 * n * n + 40;
    near(integ((r) => r * r * M.R(n, l, r) ** 2, 0, top), 1, 1e-6);
    near(integ((r) => r * r * r * M.R(n, l, r) ** 2, 0, top), M.rMean(n, l), 1e-5);
    near(integ((r) => r ** 4 * M.R(n, l, r) ** 2, 0, top), M.r2Mean(n, l), 1e-4);
    near(integ((r) => -r * M.R(n, l, r) ** 2, 0, top), 2 * M.energy(n), 2e-5);     // virial: <V> = 2E
    ok(M.radialNodes(n, l).length === n - l - 1, `R_${n}${l} has n-l-1 radial nodes`);
  }
  near(integ((r) => r * r * M.R(3, 1, r) * M.R(2, 1, r), 0, 120), 0, 1e-7);
  near(integ((r) => r * r * M.R(4, 0, r) * M.R(1, 0, r), 0, 200), 0, 1e-7);
  near(M.R(1, 0, 0), 2, 1e-12); near(M.R(2, 1, 1), Math.exp(-0.5) / (2 * Math.sqrt(6)), 1e-12);
  // Bohr levels from shooting and node counting
  for (const [l, k] of [[0, 0], [0, 1], [1, 0], [2, 0], [1, 2]]) near(M.eigen(l, k), M.energy(k + l + 1), 2e-5 * (k + l + 1));
  near(M.eV(1), -13.6057, 1e-3);
  // beta/r^2: exact eigenvalues and quantum defects
  for (const [l, k, b] of [[0, 0, -0.1], [1, 1, 0.2], [2, 0, -0.08]]) near(M.eigen(l, k, b) / M.energyB(k + l + 1, l, b), 1, 3e-3);
  near(M.defect(0, 0), 0, 1e-15); near(M.defect(1, -0.05), 1.5 - Math.sqrt(2.15), 1e-12);
  ok(M.defect(0, -0.05) > M.defect(1, -0.05) && M.defect(1, -0.05) > M.defect(2, -0.05) && M.defect(2, -0.05) > 0, 'attraction lowers small l most');
  ok(M.energyB(3, 0, 0.1) > M.energy(3), 'repulsion raises the level');
  // orbits: closed Kepler ellipse for beta = 0, a = n^2, precession sign
  { const O = M.orbit(4, 2, 0); near(O.a, 16, 1e-12); near(O.r(0), O.r(2 * Math.PI), 1e-12); near(O.prec, 0, 1e-12); near(O.p / (1 - O.e * O.e), 16, 1e-9); near(O.e, Math.sqrt(1 - 6.25 / 16), 1e-12); }
  { const O = M.orbit(3, 0, -0.05); ok(O.prec > 0, 'extra attraction advances the perihelion'); near(O.prec * 180 / Math.PI, 104.758, 1e-3); near(O.r(0), O.r(2 * Math.PI / O.g), 1e-12); ok(M.orbit(3, 0, 0.1).prec < 0, 'repulsion makes it regress'); }
  // spherical harmonics: normalization and orthogonality on the sphere
  const sph = (f) => { let s = 0; const nt = 120, np = 240; for (let i = 0; i < nt; i++) { const th = ((i + 0.5) * Math.PI) / nt; for (let j = 0; j < np; j++) { const ph = ((j + 0.5) * 2 * Math.PI) / np; s += f(th, ph) * Math.sin(th); } } return (s * Math.PI * 2 * Math.PI) / (nt * np); };
  for (const [l, m] of [[0, 0], [1, 1], [2, -2], [3, 0], [3, -1]]) near(sph((t, p) => M.Y(l, m, t, p) ** 2), 1, 1e-3);
  near(sph((t, p) => M.Y(2, 1, t, p) * M.Y(2, -1, t, p)), 0, 1e-9); near(sph((t, p) => M.Y(1, 0, t, p) * M.Y(3, 0, t, p)), 0, 1e-3);
  // cumulative probabilities against closed forms
  { const t = M.radialTable(1, 0); for (const R of [0.5, 1, 2.6]) near(t.cdf(R), 1 - Math.exp(-2 * R) * (1 + 2 * R + 2 * R * R), 5e-5); near(t.inv(0.5), 1.3370, 2e-3); }
  { const t = M.radialTable(2, 1); near(t.cdf(5), 1 - Math.exp(-5) * (1 + 5 + 12.5 + 125 / 6 + 625 / 24), 5e-5); }
  near(M.radialNodes(3, 1)[0], 6, 0.01);
  // samples: mean radius and the 3p_z angular node (cos^2 theta weighting gives <cos^2> = 3/5)
  { const S = M.sample(3, 1, 0, 3000), mr = S.reduce((a, p) => a + p.r, 0) / S.length, sd = Math.sqrt(M.r2Mean(3, 1) - M.rMean(3, 1) ** 2) / Math.sqrt(S.length);
    ok(Math.abs(mr - M.rMean(3, 1)) < 4 * sd, 'sample mean radius within four standard errors');
    near(S.reduce((a, p) => a + (p.z / p.r) ** 2, 0) / S.length, 0.6, 0.03); ok(S.every((p) => p.s === Math.sign(p.z * (6 - p.r)) || Math.abs(p.z) < 1e-9), 'colour sign follows the nodes of psi'); }
};
