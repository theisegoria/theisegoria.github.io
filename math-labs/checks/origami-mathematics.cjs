// Checks for the origami models (topics/origami-mathematics.js): counts of flat foldings, rigid closing of the vertex along the
// whole sweep, the Miura formulas against rigid panels and numerical derivatives, and the two motions of a four-crease vertex.
module.exports = (M, { ok, near }) => {
  const { dot, add, len, cross } = M, PI = Math.PI, R = PI / 180, dist = (a, b) => len(add(a, b, -1)), rad = (q) => q.map((x) => x * R);
  // 1. mountain-valley counts: 4 in general, 8 for four right angles, 30 for six equal angles, 2 C(2n, n-1); Maekawa always
  ok(M.assignments(rad([60, 75, 120, 105])).length === 4 && M.assignments(rad([90, 90, 90, 90])).length === 8 && M.assignments(rad([60, 60, 60, 60, 60, 60])).length === 30, 'counts');
  ok(M.assignments(Array(8).fill(45 * R)).length === 112, 'eight equal angles'); ok(M.assignments(rad([60, 75, 130, 95])).length === 0, 'Kawasaki fails, nothing folds');
  for (const al of [[60, 75, 120, 105], [40, 75, 50, 60, 90, 45], [42, 60, 78, 50, 60, 70]]) for (const s of M.assignments(rad(al))) ok(Math.abs(s.reduce((x, y) => x + y, 0)) === 2, 'Maekawa');
  ok(M.assignments(rad([60, 60, 120, 120])).length === 6, 'two equal smallest sectors');
  // the smallest sector of a general corner has one mountain and one valley
  for (const s of M.assignments(rad([60, 75, 120, 105]))) ok(s[0] !== s[1], 'smallest sector');
  // 2. the sweep: closed at every step, no sector through another, flat at the end exactly when the angle condition holds
  for (const [n, a, b] of [[4, 60, 75], [4, 30, 85], [4, 85, 45], [4, 70, 70], [6, 60, 75], [6, 30, 50], [6, 85, 85], [6, 70, 45]]) {
    const P = M.plans(n, a, b, 0); ok(P.list[0].flat, `folds flat: ${n}, ${a}, ${b}`); for (const f of P.list[0].frames) { near(Math.hypot(...M.gap(P.al, f.r)), 0, 1e-8); ok(M.arcs(f.U) === 0, 'sectors stay clear'); }
  }
  for (const [n, o] of [[4, 10], [4, -20], [6, 15]]) { const P = M.plans(n, 60, 75, o); ok(P.count === 0 && P.list.length > 0 && !P.list[0].flat, 'does not close'); const e = P.list[0].frames[P.list[0].frames.length - 1]; ok(Math.min(...Array.from(e.r, Math.abs)) < 165 * R, 'some crease stays open'); }
  // 3. Miura: rigid parallelograms at every fold, footprint cos(theta), Poisson's ratio from differences, flat panels
  for (const g of [50, 62, 80]) for (const th of [0, 20, 48, 86]) {
    const m = M.miura(1, 1.4, g * R, th * R), p = (i, j) => M.miuraPt(m, i, j); near(dist(p(0, 0), p(1, 0)), 1.4, 1e-12); near(dist(p(0, 0), p(0, 1)), 1, 1e-12); near(Math.abs(dot(add(p(1, 0), p(0, 0), -1), add(p(0, 1), p(0, 0), -1))), 1.4 * Math.cos(g * R), 1e-12); near(Math.abs(dot(add(p(2, 0), p(1, 0), -1), add(p(1, 1), p(1, 0), -1))), 1.4 * Math.cos(g * R), 1e-12);
    const q = M.packed(g * R, th * R); near(q.w * q.l, Math.cos(th * R), 1e-12); near(q.area, q.w * q.l, 1e-12);
    const n = cross(add(p(1, 0), p(0, 0), -1), add(p(0, 1), p(0, 0), -1)); near(Math.abs(n[2]) / len(n), Math.cos(th * R), 1e-12);
    if (th) { const h = 1e-5, A = M.miura(1, 1, g * R, th * R + h), B = M.miura(1, 1, g * R, th * R - h); near(-Math.log(A.S / B.S) / Math.log(A.L / B.L) / m.nu, 1, 1e-6); ok(m.nu < 0, 'auxetic'); }
  }
  // 4. four stiff plates: both motions close exactly, opposite folds agree in size, and the swept vertex of experiment 1 obeys the same ratio
  for (const [a, b] of [[60, 75], [50, 85], [85, 52], [70, 70]]) for (const mode of [0, 1]) for (const d of [-150, -61, 12, 90, 150]) { const r = M.rigid(a * R, b * R, mode, d * R); near(Math.hypot(...M.gap(rad([a, b, 180 - a, 180 - b]), r)), 0, 1e-12); near(Math.abs(r[0]), Math.abs(r[2]), 1e-15); near(Math.abs(r[1]), Math.abs(r[3]), 1e-15); ok(Math.max(...Array.from(r, Math.abs)) <= 150 * R + 1e-9, 'the driven pair is the fast one'); }
  { const P = M.plans(4, 60, 75, 0); for (const s of P.list) for (const k of [15, 40, 55]) { const r = s.frames[k].r, t = Math.tan(r[0] / 2) / Math.tan(r[1] / 2), c = [M.ratio(60 * R, 75 * R, 0), 1 / M.ratio(60 * R, 75 * R, 1)]; ok(c.some((x) => Math.abs(x - t) < 1e-6), 'fixed half-angle ratio'); } }
  // the plates have room: neighbors at the hinge gap, others by the distance of their arcs beyond the hole
  ok(Math.tan(15 * R) * M.GAP > M.THK / 2, 'hinge gap clears the plate thickness at 150 degrees');
  { let low = 9; for (const [a, b] of [[60, 75], [50, 85], [85, 50], [50, 50], [85, 85], [50, 60]]) for (const mode of [0, 1]) for (let d = -150; d <= 150; d += 5) { const Q = M.rigidPose({ a, b, mode, drive: d }), arc = (i) => Array.from({ length: 41 }, (_, k) => { const w = 0.12 + (Q.al[i] - 0.24) * k / 40, e = cross(Q.N[i], Q.U[i]); return add(Q.U[i].map((x) => x * Math.cos(w)), e, Math.sin(w)); }); for (const [i, j] of [[0, 2], [1, 3]]) for (const p of arc(i)) for (const q of arc(j)) low = Math.min(low, dist(p, q)); } ok(low * M.HOLE > M.THK, `opposite plates stay apart: ${low}`); }
};
