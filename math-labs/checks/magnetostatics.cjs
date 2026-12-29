// Magnetostatics. (1) The sum over pieces agrees with the closed formulas for a straight piece, the axis of a loop and the axis of a
// coil, with the exact off-axis field of a loop (elliptic integrals), and each contribution is square to its piece and to the line of sight.
// (2) Round any path of any shape the circulation is mu0 times the enclosed current, also when the path cuts through a rod.
// (3) curl A = B inside and 0 outside, div A = 0, circulation of A = flux. The numbers of the three worked examples.
module.exports = (M, { ok, near }) => {
  const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0), len = (a) => Math.sqrt(dot(a, a)), PI = Math.PI, rel = (a, b, t) => near(a / b, 1, t);
  for (const x of [-1.5, 0, 1.5, 5]) for (const z of [-5, 0, 2.5]) { const B = M.biot(0, 5, [x, 0, z]); rel(B[1], M.straight(5, x + 2, z), 0.002); near(B[0], 0, 1e-9); near(B[2], 0, 1e-9); }
  for (const z of [-5, -1.5, 0, 4]) { const B = M.biot(1, 5, [0, 0, z]); rel(B[2], M.loopAxis(5, 3, z), 1e-3); near(B[0], 0, 1e-9); }
  const KE = (m) => { let a = 1, b = Math.sqrt(1 - m), s = m / 2, p = 0.5; for (let i = 0; i < 30; i++) { const c = (a - b) / 2, n = (a + b) / 2; b = Math.sqrt(a * b); a = n; p *= 2; s += p * c * c; } const K = PI / (2 * a); return [K, K * (1 - s)]; };
  for (const [x, z] of [[1.5, 1.5], [-1, 0], [2.4, 0.5], [4.2, -2], [5, 5]]) { const q = Math.abs(x), S = (3 + q) ** 2 + z * z, T = (3 - q) ** 2 + z * z, [K, E] = KE((12 * q) / S), k = (20 * 5) / Math.sqrt(S), Bz = k * (K + ((9 - q * q - z * z) / T) * E), Br = ((k * z) / q) * (-K + ((9 + q * q + z * z) / T) * E), B = M.biot(1, 5, [x, 0, z]); near(B[2], Bz, 2e-3 * Math.hypot(Bz, Br)); near(B[0], Math.sign(x) * Br, 2e-3 * Math.hypot(Bz, Br)); }
  for (const z of [-4, 0, 1.5]) rel(M.biot(2, 5, [0, 0, z])[2], M.coilAxis(5, 2, 12, 6, z), 0.012); // a real spiral, compared with a smooth current sheet
  rel(len(M.biot(2, 5, [0, 0, 0])) / len(M.biot(1, 5, [0, 0, 0])), 10, 0.04); ok(len(M.biot(2, 5, [5, 0, 0])) < 0.06 * len(M.biot(2, 5, [0, 0, 0])), 'weak outside the coil');
  for (const sh of [0, 1, 2]) for (const i of [3, 77, 200]) { const P = [1.1, 0, 0.7], pc = M.PIECES[sh][i], d = M.dB(5, pc, P); near(dot(d, pc[1]), 0, 1e-9); near(dot(d, P.map((x, j) => x - pc[0][j])), 0, 1e-9); }
  for (const [s, x, z] of [[1, 3, 0], [1, 3.1, 0.1], [2, 2, 1], [2, 1.9, -3]]) { const q = M.off(s, x, z); let m = 9; for (const [p] of M.PIECES[s]) m = Math.min(m, len(p.map((c, i) => c - q[i]))); ok(m > 0.29, 'kept off the wire'); }
  { const r = M.biot(1, 5, [1.5, 0, 1.5], true); near(r.run.at(-1)[2], r.B[2], 1e-12); }
  // worked example 1
  near(M.loopAxis(5, 3, 0), 104.7, 0.05); near(M.loopAxis(5, 3, 4), 22.6, 0.05); near(0.6 ** 3, 0.216, 1e-12); near(M.straight(10, 2, 0, 1e6), 100, 1e-6);
  // Ampere
  for (const k of [0, 1, 2]) for (const [cx, cy, R, w1, w2] of [[-2, -0.3, 1.6, 1, 0], [-2.7, 0.4, 1.7, 1, 0], [0, 0, 1, 0, 0], [3, 0.1, 1.5, 0, 1], [0, 2.5, 0.8, 0, 0], [0, 0.1, 4.6, 1, 1]]) for (const [a, b] of [[10, -6], [20, 13], [-7, 7]]) { const C = M.circulation(a, b, k, cx, cy, R); near(C.C, 4e-1 * PI * (w1 * a + w2 * b), 2e-3 * (Math.abs(a) + Math.abs(b))); near(M.share(-M.XW, k, cx, cy, R), w1, 1e-9); near(M.share(M.XW, k, cx, cy, R), w2, 1e-9); }
  for (const k of [0, 1, 2]) for (const [cx, cy, R] of [[-2.5, 0, 0.3], [-2.3, 0.1, 0.4], [-1, 0.2, 1.4], [2.2, 0, 0.6]]) { const e = M.share(-M.XW, k, cx, cy, R) * 10 - M.share(M.XW, k, cx, cy, R) * 6; near(M.circulation(10, -6, k, cx, cy, R).C, 0.4 * PI * e, 0.03); }
  // worked example 2
  near(M.rodB(10, 0, 2, 0)[1], 100, 1e-9); near(M.rodB(10, 0, 0.5, 0)[1], 400, 1e-9); near(M.rodB(10, 0, 0.25, 0)[1], 200, 1e-9); near(M.circulation(10, 0, 0, -2.5, 0, 2).C, 12.57, 0.005);
  // vector potential, with lengths in cm: curl in microtesla m / cm = 0.1 mT
  const A = (x, y) => { const r = Math.hypot(x, y), q = M.solA(3, 1.2, r); return [(-q * y) / r, (q * x) / r]; }, h = 1e-4;
  for (const [x, y, B] of [[0.5, 0.3, M.solB(3)], [-0.2, 0.9, M.solB(3)], [2, 1, 0], [-1, -3, 0]]) { near(((A(x + h, y)[1] - A(x - h, y)[1] - A(x, y + h)[0] + A(x, y - h)[0]) / (2 * h)) * 0.1, B, 1e-6); near(A(x + h, y)[0] - A(x - h, y)[0] + A(x, y + h)[1] - A(x, y - h)[1], 0, 1e-9); }
  for (const [a, cx, cy, R] of [[1.2, 0.8, -0.4, 2.4], [1.2, 3.7, 0.4, 2.4], [2, 0.3, 0.5, 1], [1, 1.5, 0, 1.2], [0.8, 2, 1, 2.1]]) near(M.circA(3, a, cx, cy, R), M.flux(3, a, R, Math.hypot(cx, cy)), 2e-4);
  { let c = 0; const n = 600; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = -1.2 + (2.4 * (i + 0.5)) / n, y = -1.2 + (2.4 * (j + 0.5)) / n; if (x * x + y * y < 1.44 && (x - 1.5) ** 2 + y * y < 1.69) c++; } near(M.lens(1.2, 1.3, 1.5), (c * 5.76) / n / n, 5e-3); }
  // A from the pieces of a wire: mu0 I / 4 pi times the integral of dl / r, for a tall stack of loops
  { let s = 0; for (let z = -300; z < 300; z += 0.1) for (let i = 0; i < 24; i++) { const q = (2 * PI * (i + 0.5)) / 24; s += (Math.cos(q) * 1.2 * ((2 * PI) / 24)) / Math.sqrt((3 - 1.2 * Math.cos(q)) ** 2 + (1.2 * Math.sin(q)) ** 2 + (z + 0.05) ** 2); } rel(1e-7 * 3 * s * 1e6, M.solA(3, 1.2, 3), 2e-3); }
  // worked example 3
  near(M.solB(3), 3.77, 0.001); near(M.flux(3, 1.2, 9, 0), 1.705, 0.001); near(M.solA(3, 1.2, 3), 9.05, 0.005); near(PI * 1.44, 4.524, 0.0005);
};
