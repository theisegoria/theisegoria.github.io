// Checks for the information theory models (topics/information-theory.js): binary entropy, Huffman codes and the
// Kraft equality, the source-coding bounds, channel capacity (BSC, Z channel, Blahut-Arimoto), and the tangent plane
// of entropy on the simplex (cross-entropy, Gibbs' inequality).
module.exports = (M, { ok, near }) => {
  near(M.H2(0.5), 1, 1e-15); near(M.H2(0.11), 0.4999162, 1e-6);
  near(M.Hs([0.5, 0.25, 0.125, 0.125]), 1.75, 1e-15);
  // a dyadic source: Huffman lengths equal the surprises, so the average length equals the entropy
  const dy = M.huffman([0.5, 0.25, 0.125, 0.125]);
  ok(dy.len.join() === '1,2,3,3', 'dyadic Huffman lengths');
  // the textbook example (Cover and Thomas, Example 5.6.1): lengths 2,2,2,3,3 and average 2.3 bits
  const ct = [0.25, 0.25, 0.2, 0.15, 0.15], hc = M.huffman(ct);
  near(M.avgLen(ct, hc.len), 2.3, 1e-12); near(M.kraft(hc.len), 1, 1e-15);
  // codewords are prefix-free
  const cw = hc.code; ok(cw.every((a, i) => cw.every((b, j) => i === j || !b.startsWith(a))), 'prefix-free code');
  // source-coding theorem: H <= L_n / n < H + 1/n for Zipf sources and block lengths 1..3
  for (const s of [0, 0.7, 1.5, 3]) {
    const ps = M.zipf(s), H = M.Hs(ps);
    for (const n of [1, 2, 3]) { const Ln = M.perSymbol(ps, n); ok(Ln >= H - 1e-12 && Ln < H + 1 / n, `source coding s=${s} n=${n}`); }
  }
  near(M.perSymbol(M.zipf(0), 2), 3, 1e-12);
  // binary symmetric channel: capacity 1 - H(f) at the uniform input; at f = 1/2 nothing gets through
  for (const f of [0, 0.05, 0.1, 0.3]) { const c = M.capacity(f, f); near(c.C, 1 - M.H2(f), 1e-9); near(c.q, 0.5, 1e-4); }
  near(M.capacity(0.5, 0.5).C, 0, 1e-12);
  // Z channel closed form, and the capacity-achieving input below one half
  for (const b of [0.1, 0.5, 0.8]) { const c = M.capacity(0, b); near(c.C, M.zCap(b), 1e-9); ok(c.q < 0.5, 'Z channel sends fewer ones'); }
  near(M.zCap(0.5), Math.log2(1.25), 1e-12);
  // Blahut-Arimoto: bounds bracket the capacity and close in
  const ba = M.blahut(0.05, 0.4, 60), cz = M.capacity(0.05, 0.4).C;
  ok(ba.every((it) => it.lower <= cz + 1e-12 && it.upper >= cz - 1e-12), 'BA bounds bracket C');
  near(ba[60].lower, cz, 1e-7); near(ba[60].upper, cz, 1e-6);
  // I = H(X) + H(Y) - H(X,Y)
  const ch = M.chan(0.1, 0.3, 0.4); near(ch.I, ch.HX + ch.HY - ch.HXY, 1e-14);
  // simplex: barycentric round trip, cross-entropy = H + D, tangent plane above the surface
  const p = [0.2, 0.3, 0.5], xy = M.toXY(p), back = M.toBary(xy[0], xy[1]);
  near(back[0], 0.2, 1e-12); near(back[1], 0.3, 1e-12);
  const P = [0.6, 0.25, 0.15], Q = [0.2, 0.3, 0.5];
  near(M.cross(Q, P), M.Hs(Q) + M.dkl(Q, P), 1e-12);
  // the tangent plane of H at P, from a numerical gradient, evaluated at Q, equals the cross-entropy H(Q, P)
  const h = 1e-6, dir = Q.map((x, i) => x - P[i]);
  const slope = (M.Hs(P.map((x, i) => x + h * dir[i])) - M.Hs(P.map((x, i) => x - h * dir[i]))) / (2 * h);
  near(M.Hs(P) + slope, M.cross(Q, P), 1e-6);
  ok(M.dkl(Q, P) > 0 && Math.abs(M.dkl(P, P)) < 1e-15, "Gibbs' inequality");
  const cl = M.clampBary([0.97, 0.02, 0.01]); ok(cl.every((x) => x >= M.PMIN - 1e-12) && Math.abs(cl[0] + cl[1] + cl[2] - 1) < 1e-12, 'clamped to the simplex');
};
