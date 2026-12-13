// Multiple integrals: the three solids have the closed-form volumes 8 pi, 16 pi / 3 and 2496/105, confirmed by an
// independent iterated Simpson integral whose inner limits depend on x; midpoint Riemann sums converge to them and
// beat corner sums on average over the discs; the finite-difference Jacobian determinants of the polar, elliptic and meridian
// maps are r, 1.44 r and r; exact cell areas agree with the shoelace area of the image outline; cell volumes swept per
// radian summed over the half-disc and times 2 pi give the ball 4 pi R^3 / 3; the exact-over-estimate ratio tends to 1,
// linearly at the corner and quadratically at the center, and the polar centre estimate is exact; erf matches published
// values; the square's Gaussian mass is squeezed between the inscribed and circumscribed discs and tends to pi / k.
module.exports = (M, { ok, near }) => {
  const PI = Math.PI, DEG = PI / 180;
  // 1. closed-form volumes against iterated integrals
  near(M.exactVolume(0), 8 * PI, 1e-12); near(M.exactVolume(1), 16 * PI / 3, 1e-12); near(M.exactVolume(2), 64 / 3 + 256 / 105, 1e-12);
  near(M.iterated(0), 8 * PI, 2e-5);          // the outer integrand has a square-root end point
  near(M.iterated(1), 16 * PI / 3, 2e-3);          // sqrt singularity of the slope at the rim slows Simpson
  near(M.iterated(2), 2496 / 105, 1e-8);
  // 2. Riemann sums converge; the midpoint rule beats the lower-left corner on the lens
  for (let mode = 0; mode < 3; mode++) {
    const V = M.exactVolume(mode), e20 = Math.abs(M.riemann(mode, 20).sum - V), e320 = Math.abs(M.riemann(mode, 320).sum - V);
    ok(e320 < 0.004 * V, `midpoint sum at n = 320 within 0.4% (mode ${mode})`);
    ok(e320 < e20, `refining reduces the error (mode ${mode})`);
  }
  // averaged over n = 10..60, midpoint sampling beats corner sampling on the two discs (the lens's ragged boundary
  // error dominates there, so it is left out)
  for (const mode of [0, 1]) { const V = M.exactVolume(mode); let eMid = 0, eCor = 0; for (let n = 10; n <= 60; n++) { eMid += Math.abs(M.riemann(mode, n).sum - V); eCor += Math.abs(M.riemann(mode, n, 0, 0).sum - V); } ok(eMid < 0.75 * eCor, `midpoint beats corner sampling (mode ${mode})`); }
  // the counted cells cover about the area of the disc
  { const R = M.riemann(0, 40); near(R.dA, 0.01, 1e-15); ok(Math.abs(R.count * R.dA - 4 * PI) < 0.2, 'cells inside the disc cover about its area'); }
  // 3. Jacobians by finite differences
  for (const [r, t] of [[0.4, 0.3], [1.3, 2.2], [2.1, 4.0]]) {
    near(M.jacobianFD(0, r, t), r, 1e-7); near(M.jacobianFD(1, r, t), 1.44 * r, 1e-7); near(M.jacobianFD(2, r, Math.min(t, 3)), r, 1e-7);
  }
  // 4. exact cell areas against the shoelace area of the image outline
  for (const mode of [0, 1, 2]) for (const [r, t, dr, dt] of [[0.5, 0.4, 0.3, 0.5], [1.2, 1.1, 0.6, 0.9], [0.2, 2.0, 1.0, 0.3]]) {
    near(M.shoelace(M.cellOutline(mode, r, t, dr, dt, 600)), M.cellArea(mode, r, t, dr, dt), 2e-5 * (1 + M.cellArea(mode, r, t, dr, dt)));
  }
  // 5. the meridian cells, revolved, fill a ball of radius 2
  { let s = 0; const nr = 40, nt = 60; for (let i = 0; i < nr; i++) for (let j = 0; j < nt; j++) s += M.cellVolume((2 * i) / nr, (PI * j) / nt, 2 / nr, PI / nt); near(2 * PI * s, (4 * PI * 8) / 3, 1e-9); }
  // 6. ratio exact / estimate: corner error linear, center error quadratic, polar centre exact
  for (const mode of [0, 1, 2]) {
    const r = 1.1, t = 50 * DEG, dr = 0.5, dt = 30 * DEG;
    const c1 = M.ratio(mode, r, t, dr, dt, 0.02, false) - 1, c2 = M.ratio(mode, r, t, dr, dt, 0.01, false) - 1;
    near(c1 / c2, 2, 0.02);
    if (mode === 2) { const m1 = M.ratio(mode, r, t, dr, dt, 0.01, true) - 1, m2 = M.ratio(mode, r, t, dr, dt, 0.005, true) - 1; near(m1 / m2, 4, 0.04); }
    else near(M.ratio(mode, r, t, dr, dt, 1, true), 1, 1e-12);
  }
  near(M.ratio(0, 1.2, 0.3, 0.4, 0.5, 1, false), 1 + 0.4 / 2.4, 1e-12);
  // 7. erf against published values (Abramowitz and Stegun table 7.1)
  near(M.erf(0.5), 0.5204998778130465, 1e-14); near(M.erf(1), 0.8427007929497149, 1e-14); near(M.erf(2), 0.9953222650189527, 1e-14); near(M.erf(-1.5), -0.9661051464753108, 1e-14);
  // 8. the squeeze and its limit
  for (const k of [0.5, 1, 2]) {
    for (const a of [0.1, 0.5, 1, 1.7, 2.6]) { const s = M.squareMass(k, a); ok(M.discMass(k, a) < s && s < M.discMass(k, Math.SQRT2 * a), `squeeze at k = ${k}, a = ${a}`); }
    near(M.squareMass(k, 12), PI / k, 1e-12); near(M.lineMass(k, 12) ** 2, M.discMass(k, 60), 1e-12);
    // the radial integrand integrates to the disc mass
    near(M.simpson((r) => M.radial(k, r), 0, 1.3, 400), M.discMass(k, 1.3), 1e-9);
  }
  near(M.lineMass(1, 30), Math.sqrt(PI), 1e-14);
};
