// Checks for the group theory models (topics/group-theory.js): dihedral cosets, homomorphisms, polyhedral rotation groups.
module.exports = (M, { ok, near }) => {
  // D_n: srs = r^{-1}, and the relation s r^k = r^{-k} s
  for (const n of [3, 4, 7]) { const G = M.dih(n), r = 1, s = n; ok(G.mul(G.mul(s, r), s) === n - 1, `srs = r^-1 in D_${n}`); ok(G.mul(s, 2 % n) === G.mul(M.mod(-2, n), s), `s r^2 = r^-2 s in D_${n}`); }
  // associativity of the multiplication in D_5, checked on every triple
  { const G = M.dih(5); let good = true; for (let a = 0; a < 10; a++) for (let b = 0; b < 10; b++) for (let c = 0; c < 10; c++) if (G.mul(G.mul(a, b), c) !== G.mul(a, G.mul(b, c))) good = false; ok(good, 'D_5 multiplication is associative'); }
  // Lagrange: every subgroup's order divides |G| and its cosets partition G into equal blocks
  for (const n of [3, 4, 6, 8]) for (const kind of [0, 1, 2]) for (const d of [1, 2, 3, 4]) {
    const G = M.dih(n), H = M.subgroup(G, kind, d), C = M.cosets(G, H, 'left');
    ok(G.order % H.length === 0 && C.length * H.length === G.order && C.every((c) => c.length === H.length), `Lagrange in D_${n}`);
  }
  // normality: rotation subgroups always normal, <s> never for n >= 3, <r^2, s> normal exactly for even n
  ok([3, 4, 5, 6, 7, 8].every((n) => M.isNormal(M.dih(n), M.subgroup(M.dih(n), 0, 2))), 'rotation subgroups are normal');
  ok([3, 4, 5, 6, 7, 8].every((n) => !M.isNormal(M.dih(n), M.subgroup(M.dih(n), 2, 1))), '<s> is not normal for n >= 3');
  ok([4, 6, 8].every((n) => M.isNormal(M.dih(n), M.subgroup(M.dih(n), 1, 2))) && [3, 5, 7].every((n) => M.subgroup(M.dih(n), 1, 2).length === 2 * n), '<r^2, s> has index 2 for even n and is all of D_n for odd n');
  // for <s> in D_4, left and right cosets of r differ: rH = {r, rs}, Hr = {r, r^3 s}
  { const G = M.dih(4), H = M.subgroup(G, 2, 1); ok(M.leftCoset(G, H, 1).join() === '1,5' && M.rightCoset(G, H, 1).join() === '1,7', 'rH != Hr for H = <s> in D_4'); }
  // homomorphisms Z_n -> Z_m: well defined iff m | a n, and |ker| |im| = n (first isomorphism theorem)
  { let good = true, wd = 0; for (let n = 2; n <= 18; n++) for (let m = 2; m <= 18; m++) for (let a = 0; a < m; a++) { const h = M.hom(n, m, a); if (h.wellDefined !== ((a * n) % m === 0)) good = false; if (h.wellDefined) { wd++; if (h.ker.length * h.im.length !== n) good = false; let hm = true; for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) if (h.phi((x + y) % n) !== (h.phi(x) + h.phi(y)) % m) hm = false; if (!hm) good = false; } }
    ok(good && wd > 100, 'well-defined maps x -> ax are homomorphisms with |ker| |im| = n'); }
  near(M.hom(12, 8, 2).ker.length, 3, 0.5); near(M.hom(12, 8, 2).im.length, 4, 0.5);
  // rotation groups: orders 12 and 24, face orbits and stabilizers
  const Gt = M.rotGroup(0), Gc = M.rotGroup(1);
  near(Gt.length, 12, 0.5); near(Gc.length, 24, 0.5);
  near(new Set(Gc.map((g) => g[0])).size, 6, 0.5); near(Gc.filter((g) => g[0] === 0).length, 4, 0.5);
  near(new Set(Gt.map((g) => g[0])).size, 4, 0.5); near(Gt.filter((g) => g[0] === 0).length, 3, 0.5);
  // conjugacy classes of the cube's rotations: 1 + 6 + 3 + 8 + 6
  { const sizes = new Map(); for (const g of Gc) { const s = M.classSize(1, g); sizes.set(s, (sizes.get(s) || 0) + 1); }
    ok(sizes.get(1) === 1 && sizes.get(3) === 3 && sizes.get(6) === 12 && sizes.get(8) === 8, 'cube rotation classes 1, 6, 3, 8, 6'); }
  // a quarter turn about the z axis cycles the four side faces and fixes top and bottom
  { const R = M.rotation(1, 0, 1), p = M.facePerm(1, R.axis, R.angle), cyc = M.cycles(p).map((c) => c.length).sort(); ok(cyc.join() === '1,1,4', 'quarter turn: cycle type (4)(1)(1)'); }
  // Burnside: face colorings of the cube with 2 and 3 colors, of the tetrahedron with 2 and 3
  near(M.burnside(1, 2), 10, 1e-12); near(M.burnside(1, 3), 57, 1e-12); near(M.burnside(0, 2), 5, 1e-12); near(M.burnside(0, 3), 15, 1e-12);
  // rotations preserve the set of face normals and are orthogonal
  { const v = M.rotate([0.3, -0.7, 0.2], [1, 1, 1], 2 * Math.PI / 3); near(Math.hypot(...v), Math.hypot(0.3, -0.7, 0.2), 1e-12); const w = M.rotate([1, 0, 0], [1, 1, 1], 2 * Math.PI / 3); near(w[1], 1, 1e-12); }
};
