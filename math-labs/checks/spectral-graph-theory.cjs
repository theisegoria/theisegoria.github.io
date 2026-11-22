// Spectral graph theory: the Jacobi solver reproduces the closed-form spectra of the path, the ring, the complete graph
// and the hypercube (with binomial multiplicities); trace = 2|E|; eigenvectors satisfy L u = lambda u and are orthonormal;
// zero eigenvalues count components; the buckyball and dodecahedron have a triple lambda_1 (0.2434 and 3 - sqrt 5);
// Cheeger's inequality holds, the sweep cut matches exhaustive search on a small graph; Hall's energy is minimal at the
// spectral drawing and never below lambda_1 + lambda_2 + lambda_3.
module.exports = (M, { ok, near }) => {
  const spec = (G) => M.eigSym(M.laplacian(G));
  for (const n of [5, 12]) { const E = spec(M.path(n)); for (let k = 0; k < n; k++) near(E.val[k], 2 - 2 * Math.cos((Math.PI * k) / n), 1e-9); }
  { const n = 12, E = spec(M.ring(n)), exact = Array.from({ length: n }, (_, j) => 2 - 2 * Math.cos((2 * Math.PI * j) / n)).sort((a, b) => a - b); exact.forEach((x, k) => near(E.val[k], x, 1e-9)); }
  { const E = spec(M.complete(7)); near(E.val[0], 0, 1e-9); for (let k = 1; k < 7; k++) near(E.val[k], 7, 1e-9); }
  { const E = spec(M.hypercube(4)), mult = [1, 4, 6, 4, 1]; let i = 0; mult.forEach((m, k) => { for (let j = 0; j < m; j++) near(E.val[i++], 2 * k, 1e-9); }); }
  for (const G of [M.grid(5, 5), M.twoClusters(), M.buckyball(), M.planted(14, 0.5, 0.06, 2)]) {
    const E = spec(G), A = M.laplacian(G);
    near(E.val.reduce((a, b) => a + b, 0), 2 * G.edges.length, 1e-7);
    for (const k of [1, 2, G.n - 1]) {
      const u = E.vec[k]; let res = 0, nr = 0, dot = 0;
      for (let i = 0; i < G.n; i++) { let s = 0; for (let j = 0; j < G.n; j++) s += A[i][j] * u[j]; res = Math.max(res, Math.abs(s - E.val[k] * u[i])); nr += u[i] * u[i]; dot += u[i] * E.vec[0][i]; }
      near(res, 0, 1e-8); near(nr, 1, 1e-9); near(dot, 0, 1e-9); near(M.rayleigh(G, u), E.val[k], 1e-8);
    }
  }
  { const E = spec(M.grid(5, 5)); near(E.val[1], 2 - 2 * Math.cos(Math.PI / 5), 1e-9); near(E.val[2], E.val[1], 1e-9); near(E.val[3], 2 * E.val[1], 1e-9); }
  // two disjoint triangles: two zero eigenvalues, nu_2 = 0
  { const G = { n: 6, edges: [[0, 1], [1, 2], [0, 2], [3, 4], [4, 5], [3, 5]], pos: [] }, E = spec(G); near(E.val[1], 0, 1e-9); ok(E.val[2] > 1, 'third eigenvalue positive'); near(M.fiedler(G).best.phi, 0, 1e-12); }
  { const E = spec(M.buckyball()); ok(M.buckyball().n === 60 && M.buckyball().edges.length === 90, 'C60 has 60 nodes and 90 edges'); near(E.val[1], 0.243402, 1e-5); near(E.val[3], E.val[1], 1e-8); ok(E.val[4] - E.val[3] > 0.3, 'lambda_1 is exactly triple'); }
  { const G = M.dodecahedron(), E = spec(G); ok(G.n === 20 && G.edges.length === 30, 'dodecahedron 20 nodes 30 edges'); near(E.val[1], 3 - Math.sqrt(5), 1e-9); near(E.val[3], 3 - Math.sqrt(5), 1e-9); }
  // Courant: the Fiedler vector of a connected graph has exactly two nodal domains
  for (const G of [M.path(12), M.twoClusters(), M.planted(14, 0.5, 0.06, 2)]) ok(M.nodalDomains(G, spec(G).vec[1]) === 2, 'Fiedler vector has two nodal domains');
  ok(M.signChanges(M.path(12), spec(M.path(12)).vec[11]) === 11, 'top mode of the path alternates on every edge');
  // Cheeger
  for (const [pin, pout, seed] of [[0.5, 0.06, 2], [0.5, 0.3, 1], [0.3, 0.02, 7], [0.8, 0.5, 4]]) {
    const F = M.fiedler(M.planted(14, pin, pout, seed)); ok(F.best.phi >= F.nu2 / 2 - 1e-9 && F.best.phi <= Math.sqrt(2 * F.nu2) + 1e-9, 'Cheeger inequality');
  }
  { const F = M.fiedler(M.planted(14, 0.5, 0.06, 2)); near(F.nu2, 0.1039, 1e-4); ok(F.best.cut === 7 && F.best.volS === 109 && F.best.volT === 121, 'default cut: 7 edges, volumes 109 and 121'); }
  { const G = M.twoClusters(), F = M.fiedler(G), h = M.cheegerExact(G); near(h, 1 / 25, 1e-12); near(F.best.phi, h, 1e-12); ok(h >= F.nu2 / 2 && h <= Math.sqrt(2 * F.nu2), 'exact Cheeger constant within the bounds'); }
  { const K = M.complete(6), E = M.eigSym(M.normLaplacian(K)); near(E.val[1], 6 / 5, 1e-9); }
  // Hall energy
  for (const gi of [0, 1, 2, 3]) {
    const e1 = M.drawingEnergy(gi, 1); near(e1.e, e1.emin, 1e-7);
    let prev = Infinity; for (const s of [0, 0.25, 0.5, 0.75, 1]) { const e = M.drawingEnergy(gi, s); ok(e.e >= e.emin - 1e-9, 'energy never below the eigenvalue sum'); ok(e.e <= prev + 1e-9, 'energy falls as the drawing relaxes'); prev = e.e; }
  }
  near(M.drawingEnergy(0, 1).emin, 0.730205, 1e-5); near(M.drawingEnergy(3, 1).emin, 6, 1e-8); near(M.drawingEnergy(2, 1).emin, 2 * (2 - 2 * Math.cos(Math.PI / 6)) + (2 - Math.sqrt(3)) * 2, 1e-8);
};
