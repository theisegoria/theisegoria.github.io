'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ---------------- models (no DOM) ----------------
   * Masonry after Heyman: no tensile strength, no sliding, crushing stresses negligible. An arch is safe if some line of
   * thrust in equilibrium with its loads lies inside it (the safe theorem); it collapses when no line fits, by forming
   * four hinges where the line touches the edges. The arch is a chain of thin annular sectors (radial joints), each with its
   * own centre, so semicircular, segmental and pointed arches are treated alike. For given thrust H and the points where the
   * line crosses the two springing joints, statics fixes the reactions; the line's crossing of every joint follows from the
   * moment of everything to one side of it. The line used is the one that keeps furthest from the edges (minimax
   * eccentricity), found by Nelder-Mead.
   * Domes: membrane theory of a spherical shell under self-weight w per unit area and a lantern on an oculus.
   * Buttress: a rectangular pier pushed at its top by a flying buttress, loaded by its own weight and a pinnacle.
   */
  const GAMMA = 22;   // kN/m^3, limestone or sandstone masonry
  // centreline pieces of the arch, each [cx, cy, R, a0, a1] (angles of the centreline point about the piece's centre)
  function shape(kind, span) {
    if (kind === 1) { const a = 60 * DEG, R = span / (2 * Math.sin(a)), cy = -R * Math.cos(a); return { pieces: [[0, cy, R, PI / 2 + a, PI / 2 - a]], R, rise: R - R * Math.cos(a) }; }
    if (kind === 2) { const s = span, R = s, h = s * Math.sin(PI / 3); return { pieces: [[s / 2, 0, R, PI, 2 * PI / 3], [-s / 2, 0, R, PI / 3, 0]], R, rise: h }; }
    const R = span / 2; return { pieces: [[0, 0, R, PI, 0]], R, rise: R };
  }
  /* the arch as K sectors: for each joint j = 0..K its intrados and extrados points; for each sector its weight and centroid */
  function build(kind, span, tR, depth = 1.5, K = 240) {
    const S = shape(kind, span), t = tR * S.R, P = S.pieces, n = P.length, J = [], sec = [];
    for (let p = 0; p < n; p++) {
      const [cx, cy, R, a0, a1] = P[p], m = Math.round(K / n), ri = R - t / 2, ro = R + t / 2;
      for (let i = 0; i <= m; i++) {
        const a = a0 + ((a1 - a0) * i) / m, c = Math.cos(a), s = Math.sin(a);
        if (!(p > 0 && i === 0)) J.push({ I: [cx + ri * c, cy + ri * s], E: [cx + ro * c, cy + ro * s], a, p });
        if (i < m) {
          const b = a0 + ((a1 - a0) * (i + 1)) / m, h = Math.abs(b - a) / 2, mid = (a + b) / 2, area = 0.5 * (ro * ro - ri * ri) * Math.abs(b - a);
          const rb = ((2 / 3) * (ro ** 3 - ri ** 3) / (ro * ro - ri * ri)) * (Math.sin(h) / h);
          sec.push({ w: GAMMA * depth * area, x: cx + rb * Math.cos(mid), y: cy + rb * Math.sin(mid) });
        }
      }
    }
    return { ...S, kind, span, t, tR, depth, J, sec, W: sec.reduce((s, q) => s + q.w, 0) };
  }
  // loads: the sectors' weights plus a point load P (kN) standing on the extrados at horizontal position xP
  function loads(A, P = 0, xP = 0) {
    const Ld = A.sec.map((q, i) => ({ w: q.w, x: q.x, y: q.y, i }));
    if (P > 0) {
      let best = 0; for (let j = 0; j < A.J.length; j++) if (Math.abs(A.J[j].E[0] - xP) < Math.abs(A.J[best].E[0] - xP)) best = j;
      const j0 = clamp(best, 1, A.J.length - 2), E = A.J[j0].E; Ld.push({ w: P, x: xP, y: E[1], i: Math.min(j0, A.sec.length - 1), point: true, j: j0 });
    }
    return Ld;
  }
  /* the line of thrust for thrust H and crossing parameters eL, eR on the springing joints (-1 intrados, +1 extrados):
     returns e for every joint and the reactions */
  function thrustLine(A, Ld, H, eL, eR) {
    const J = A.J, K = J.length - 1, at = (j, e) => { const s = (e + 1) / 2; return [lerp(J[j].I[0], J[j].E[0], s), lerp(J[j].I[1], J[j].E[1], s)]; };
    const Pa = at(0, eL), Pb = at(K, eR); let Wt = 0, Mb = 0;
    for (const q of Ld) { Wt += q.w; Mb += q.w * (q.x - Pb[0]); }
    const VL = ((Pa[1] - Pb[1]) * H + Mb) / (Pa[0] - Pb[0]);
    // sweep left to right: the force carried across joint j by the part to its left
    const byI = new Map(); for (const q of Ld) { if (!byI.has(q.i)) byI.set(q.i, []); byI.get(q.i).push(q); }
    const e = new Float64Array(K + 1), pts = []; let Fx = H, Fy = VL, M0 = Pa[0] * VL - Pa[1] * H;
    e[0] = eL; pts.push(Pa);
    for (let j = 1; j <= K; j++) {
      for (const q of byI.get(j - 1) || []) { Fy -= q.w; M0 -= q.x * q.w; }
      const I = J[j].I, dx = J[j].E[0] - I[0], dy = J[j].E[1] - I[1], den = dx * Fy - dy * Fx, s = (M0 - I[0] * Fy + I[1] * Fx) / den;
      e[j] = 2 * s - 1; pts.push([I[0] + s * dx, I[1] + s * dy]);
    }
    return { e, pts, H, VL, VR: Wt - VL, Wt };
  }
  // Nelder-Mead on f(x) for x in R^n
  function nm(f, x0, step, iters = 400) {
    const n = x0.length; let P = [x0.slice()]; for (let i = 0; i < n; i++) { const x = x0.slice(); x[i] += step[i]; P.push(x); }
    let F = P.map(f);
    for (let it = 0; it < iters; it++) {
      const o = F.map((v, i) => i).sort((a, b) => F[a] - F[b]); P = o.map((i) => P[i]); F = o.map((i) => F[i]);
      const c = new Array(n).fill(0); for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) c[k] += P[i][k] / n;
      const pt = (a) => c.map((v, k) => v + a * (P[n][k] - v)), xr = pt(-1), fr = f(xr);
      if (fr < F[0]) { const xe = pt(-2), fe = f(xe); if (fe < fr) { P[n] = xe; F[n] = fe; } else { P[n] = xr; F[n] = fr; } }
      else if (fr < F[n - 1]) { P[n] = xr; F[n] = fr; }
      else { const xc = pt(0.5), fc = f(xc); if (fc < F[n]) { P[n] = xc; F[n] = fc; } else { for (let i = 1; i <= n; i++) { P[i] = P[i].map((v, k) => P[0][k] + 0.5 * (v - P[0][k])); F[i] = f(P[i]); } } }
      if (Math.abs(F[n] - F[0]) < 1e-10 && it > 60) break;
    }
    const b = F.indexOf(Math.min(...F)); return { x: P[b], f: F[b] };
  }
  const squash = (u) => Math.tanh(u);
  // the line of thrust that keeps furthest from the edges
  function bestLine(A, Ld, warm, every = 1) {
    const W = Ld.reduce((s, q) => s + q.w, 0);
    const f = (x) => { const T2 = thrustLine(A, Ld, W * Math.exp(x[0]), squash(x[1]), squash(x[2])); let m = 0; for (let j = 0; j < T2.e.length; j += every) { const v = T2.e[j]; if (!(Math.abs(v) <= m)) m = Number.isFinite(v) ? Math.max(m, Math.abs(v)) : 1e9; } return m; };
    let best = null;
    const starts = warm ? [warm, [-1.4, 0, 0]] : [-2.2, -1.4, -0.6, 0.3].flatMap((h0) => [[h0, 0, 0], [h0, 0.8, 0.8]]);
    for (const x0 of starts) { const r = nm(f, x0, [0.4, 0.5, 0.5], 300); if (!best || r.f < best.f) best = r; }
    const r = nm(f, best.x, [0.05, 0.1, 0.1], 400); if (r.f < best.f) best = r;
    const TL = thrustLine(A, Ld, W * Math.exp(best.x[0]), squash(best.x[1]), squash(best.x[2]));
    return { ...TL, emax: best.f, x: best.x };
  }
  const hingePt = (A, j, s) => (s > 0 ? A.J[j].E : A.J[j].I);
  /* collapse by the upper-bound (kinematic) theorem: try every four-hinge mechanism on the given joints, with the hinges
     alternating between extrados and intrados; for each, the small-displacement angular velocities follow from the
     four-bar linkage, and the load that makes the total work of gravity vanish is an upper bound on the collapse load.
     A mechanism counts only if every hinge opens on the side away from it. Returns the least such load (kN) for a point
     load at xP, with its hinges. */
  function collapse(A, Ld, xP, joints) {
    const dead = Ld.filter((q) => !q.point), J = A.J, K = J.length - 1;
    let jP = 0; for (let j = 0; j < J.length; j++) if (Math.abs(J[j].E[0] - xP) < Math.abs(J[jP].E[0] - xP)) jP = j;
    jP = clamp(jP, 1, K - 1); const pP = [xP, J[jP].E[1]], iP = Math.min(jP, A.sec.length - 1);
    const tan = J.map((q, j) => { const a = J[Math.max(0, j - 1)], b = J[Math.min(K, j + 1)], mx = (b.I[0] + b.E[0] - a.I[0] - a.E[0]) / 2, my = (b.I[1] + b.E[1] - a.I[1] - a.E[1]) / 2, l = Math.hypot(mx, my); return [mx / l, my / l]; });
    const n = joints.length; let best = { P: Infinity };
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let c = b + 1; c < n; c++) for (let d = c + 1; d < n; d++) for (const s0 of [1, -1]) {
      const h = [joints[a], joints[b], joints[c], joints[d]], sd = [s0, -s0, s0, -s0], H = h.map((j, k) => hingePt(A, j, sd[k]));
      const r12 = [H[1][0] - H[0][0], H[1][1] - H[0][1]], v2 = [-r12[1], r12[0]];   // velocity of H2 for unit crank rate
      const r23 = [H[2][0] - H[1][0], H[2][1] - H[1][1]], r43 = [H[2][0] - H[3][0], H[2][1] - H[3][1]];
      // v2 + w2 x r23 = w3 x r43
      const det = -r23[1] * r43[0] + r23[0] * r43[1]; if (Math.abs(det) < 1e-9) continue;
      const A11 = -r23[1], A12 = r43[1], A21 = r23[0], A22 = -r43[0], b1 = -v2[0], b2 = -v2[1], dd = A11 * A22 - A12 * A21; if (Math.abs(dd) < 1e-12) continue;
      const om2 = (b1 * A22 - A12 * b2) / dd, om3 = (A11 * b2 - b1 * A21) / dd, om = [1, om2, om3];
      const vy = (i, x) => (i < h[0] || i >= h[3] ? 0 : i < h[1] ? x - H[0][0] : i < h[2] ? v2[1] + om2 * (x - H[1][0]) : om3 * (x - H[3][0]));
      let WD = 0; for (const q of dead) WD -= q.w * vy(q.i, q.x);
      let WP = -vy(iP, pP[0]), sg = 1; if (Math.abs(WP) < 1e-9) continue; if (WP < 0) { sg = -1; WP = -WP; WD = -WD; }
      // every hinge must open: the far edge of the joint moves away from the part before it
      const rel = [sg * om[0], sg * (om[1] - om[0]), sg * (om[2] - om[1]), sg * (0 - om[2])]; let okH = true;
      for (let k = 0; k < 4 && okH; k++) { const j = h[k], far = sd[k] > 0 ? J[j].I : J[j].E, r = [far[0] - H[k][0], far[1] - H[k][1]], v = [-rel[k] * r[1], rel[k] * r[0]]; if (v[0] * tan[j][0] + v[1] * tan[j][1] <= 1e-12) okH = false; }
      if (!okH) continue;
      const P = -WD / WP; if (P < best.P) best = { P, h, sd, sg };
    }
    return best;
  }
  /* finite motion of the four-bar through hinge points H (the crank turns by d about H[0]): rigid motions of the three
     moving pieces, each as a rotation th about a point 'from' followed by a translation that takes 'from' to 'to' */
  function mechanism(H, d) {
    const [H1, H2, H3, H4] = H, rot = (p, c, a) => [c[0] + (p[0] - c[0]) * Math.cos(a) - (p[1] - c[1]) * Math.sin(a), c[1] + (p[0] - c[0]) * Math.sin(a) + (p[1] - c[1]) * Math.cos(a)];
    const H2n = rot(H2, H1, d), b = Math.hypot(H3[0] - H2[0], H3[1] - H2[1]), c = Math.hypot(H3[0] - H4[0], H3[1] - H4[1]);
    const dx = H4[0] - H2n[0], dy = H4[1] - H2n[1], L2 = Math.hypot(dx, dy); if (L2 > b + c || L2 < Math.abs(b - c)) return null;
    const a = (b * b - c * c + L2 * L2) / (2 * L2), hh = Math.sqrt(Math.max(0, b * b - a * a)), mx = H2n[0] + (a * dx) / L2, my = H2n[1] + (a * dy) / L2;
    const cands = [[mx + (hh * dy) / L2, my - (hh * dx) / L2], [mx - (hh * dy) / L2, my + (hh * dx) / L2]];
    const H3n = cands.sort((p, q) => Math.hypot(p[0] - H3[0], p[1] - H3[1]) - Math.hypot(q[0] - H3[0], q[1] - H3[1]))[0];
    const ang = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]);
    return { pieces: [{ from: H1, to: H1, th: d }, { from: H2, to: H2n, th: ang(H2n, H3n) - ang(H2, H3) }, { from: H4, to: H4, th: ang(H4, H3n) - ang(H4, H3) }], H: [H1, H2n, H3n, H4] };
  }
  function minThickness(kind, span = 10, lo = 0.01, hi = 0.3, K = 240) {
    for (let it = 0; it < 30; it++) { const m = (lo + hi) / 2, A = build(kind, span, m, 1, K), TL = bestLine(A, loads(A)); if (TL.emax > 1) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }
  // hinges of the minimax line: joints where it touches (within tol) the edges
  function touching(TL, joints, tol = 0.985) { return joints.filter((j) => Math.abs(TL.e[j]) >= tol * TL.emax).map((j) => ({ j, s: Math.sign(TL.e[j]) })); }

  // dome: membrane forces (kN/m, negative = compression) at polar angle phi for an oculus at phi0 and a lantern of total weight PL
  function dome(phi, phi0, w, R, PL = 0) {
    const s0 = Math.sin(phi0), Q = phi0 > 1e-6 ? PL / (TAU * R * s0) : 0, s = Math.sin(phi);
    const Nphi = -(w * R * (Math.cos(phi0) - Math.cos(phi)) + Q * s0) / (s * s), Nth = -w * R * Math.cos(phi) - Nphi;
    return { Nphi, Nth };
  }
  // every angle between the oculus and the base where the hoop force changes sign
  function hoopZeros(phi0, w, R, PL, phiB) {
    const f = (p) => dome(p, phi0, w, R, PL).Nth, a0 = Math.max(phi0 + 1e-4, 1e-4), out = [], N = 400;
    for (let i = 0; i < N; i++) {
      let a = a0 + ((phiB - a0) * i) / N, b = a0 + ((phiB - a0) * (i + 1)) / N;
      if (f(a) * f(b) > 0 || f(a) === 0) continue;
      for (let k = 0; k < 60; k++) { const m = (a + b) / 2; if (f(a) * f(m) <= 0) b = m; else a = m; }
      out.push((a + b) / 2);
    }
    return out;
  }
  const domeWeight = (phi0, phiB, w, R) => TAU * R * R * w * (Math.cos(phi0) - Math.cos(phiB));

  /* buttress pier: where the resultant crosses a horizontal bed at depth z below the flyer's thrust (from the inner face),
     and the ratio of horizontal to vertical force there, which friction (coefficient about 0.6) must resist */
  function pier(o) {
    const { H, b, dpt = 2, hp = 0, hf = 16, ap = 1.4, ztop = 1 } = o, Wp = GAMMA * ap * ap * hp, wz = GAMMA * b * dpt;
    const at = (z) => { const V = Wp + wz * z; return V > 0 ? b / 2 + (H * z) / V : Infinity; };
    const base = at(hf), slide = H / (Wp + wz * ztop), Vb = Wp + wz * hf, FS = (Vb * (b / 2)) / (H * hf);
    return { Wp, wz, at, base, slide, Vb, FS };
  }
  const vaultThrust = (Wv, span, f) => (Wv * span) / (8 * f);

  const M = { GAMMA, shape, build, loads, thrustLine, nm, bestLine, collapse, mechanism, minThickness, touching, dome, hoopZeros, domeWeight, pier, vaultThrust };
  (window.LabModels = window.LabModels || {})['masonry-arches'] = M;

  /* ================= 1. a stone arch under a moving load: the line of thrust and the hinges (3D) ================= */
  const SPAN = 10, DEPTH = 1.5, NV = [21, 15, 22], SUB = 8;
  const SHAPES = [['semicircular', '半円'], ['segmental', '欠円'], ['pointed', '尖頭']];
  function archState(v, warm) {
    const kind = clamp(Math.round(v.shape), 0, 2), A = build(kind, SPAN, v.tR, DEPTH, NV[kind] * SUB), Pk = v.P * A.W, xP = v.xp * (SPAN / 2) * 0.96;
    const Ld = loads(A, Pk, xP), joints = A.J.map((_, i) => i).filter((i) => i % SUB === 0), TL = bestLine(A, Ld, warm, SUB), C = collapse(A, loads(A), xP, joints);
    let hs = [], mech = null;
    if (TL.emax > 0.97 && C.h) { hs = C.h.map((j, k) => ({ j, s: C.sd[k] })); if (TL.emax > 1) mech = { h: C.h, H: hs.map((q) => hingePt(A, q.j, q.s)), sg: C.sg }; }
    let jb = 0; for (let j = 0; j < A.J.length; j++) if (Math.abs(A.J[j].E[0] - xP) < Math.abs(A.J[jb].E[0] - xP)) jb = j;
    return { kind, A, Ld, TL, Pk, xP, hs, mech, Pc: C.P, lp: { x: xP, y: A.J[jb].E[1] } };
  }
  // the arch in elevation, with the line of thrust, the middle third and the hanging chain below (flip: 1 shows the arch's line)
  function drawElevation(f, X, o = {}) {
    const { A, TL } = X, J = A.J, K = J.length - 1;
    f.hline(0, { c: 'muted', w: 1, layer: 'under' });
    f.poly([...J.map((q) => q.E), ...J.slice().reverse().map((q) => q.I)], { c: 'ink', w: 1.4, fill: 'muted', fo: 0.18 });
    for (let j = SUB; j < K; j += SUB) f.seg(J[j].I, J[j].E, { c: 'ink', w: 0.7, op: 0.5 });
    const third = (s) => J.map((q) => [lerp(q.I[0], q.E[0], s), lerp(q.I[1], q.E[1], s)]);
    f.line(third(1 / 3), { c: 'c3', w: 1.1, dash: '4 3' }); f.line(third(2 / 3), { c: 'c3', w: 1.1, dash: '4 3' });
    f.line(TL.pts, { c: 'c2', w: 2.6 });
    for (const h of X.hs) { const p = h.s > 0 ? J[h.j].E : J[h.j].I; f.dot(p[0], p[1], { c: 'hl', r: 5.5, layer: 'main' }); }
    if (X.Pk > 0) { const q = X.Ld[X.Ld.length - 1]; f.arrow([q.x, q.y + 1.6], [q.x, q.y + 0.15], { c: 'ink', w: 2.6, layer: 'main' }); f.text(q.x, q.y + 1.75, tx`\(P\)`, { small: true, layer: 'main' }); }
  }
  function chainPts(X, k) { return X.TL.pts.map(([x, y]) => [x, y * k]); }
  D['thrust-line-arch'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; ctx.state.anim?.stop();
      const X = archState(v, st.warm && st.warmKind === Math.round(v.shape) ? st.warm : null); st.warm = X.TL.x; st.warmKind = X.kind; st.X = X; st.v = v;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame); st.anHost = L.h('div', '', st.frame);
      }
      const { A, TL } = X, ok = TL.emax <= 1, third = TL.emax <= 1 / 3 + 1e-9;
      L.setText(st.cap1, T(tx`A ${SHAPES[X.kind][0]} stone arch, \(10\) m across, built of dry voussoirs with no mortar strength, carrying a cast-iron weight. The orange line is a line of thrust: the path of the compressive force through the stones, here the one that stays furthest from the edges. Drag the gold knob on the weight along the arch. If no line can be found inside the stone, the arch turns into a mechanism on four hinges and falls, and the hinges open here.`, tx`幅 \(10\) m の${SHAPES[X.kind][1]}の石造アーチです。目地に強度のない迫石だけで組み、鋳鉄のおもりを載せています。オレンジの線は推力線、つまり石の中を通る圧縮力の経路で、ここでは縁から最も遠く離れたものを描いています。おもりの金色のつまみをアーチに沿ってドラッグしてください。石の中に収まる推力線が見つからなければ、アーチは 4 つのヒンジをもつ機構になって崩れ、ここではそのヒンジが開きます。`));
      L.setText(st.cap2, T(tx`The arch in elevation with the same line of thrust (orange), the middle third of every joint (teal dashes) and the hinges (gold). Below hangs Hooke's chain: the same loads hung from a string take the same shape upside down. Play turns the chain over into the arch.`, tx`同じ推力線（オレンジ）、各目地の中央 3 分の 1（青緑の破線）、ヒンジ（金色）とともに描いたアーチの立面です。下にはフックの鎖が垂れています。同じ荷重を糸に吊るすと、上下逆さまの同じ形になります。再生すると、鎖がひっくり返ってアーチになります。`));
      L.setText(st.cap3, T(tx`Where the line crosses each joint, from the left springing to the right, as a fraction of the half-thickness: \(+1\) on the extrados, \(-1\) on the intrados. Inside the teal band the whole joint is in compression; at \(\pm1\) the joint opens into a hinge.`, tx`左の起拱点から右の起拱点まで、各目地を推力線が横切る位置を、厚さの半分に対する割合で表しています。\(+1\) が外輪、\(-1\) が内輪です。青緑の帯の中では目地全体が圧縮されていて、\(\pm1\) では目地が開いてヒンジになります。`));
      const yTop = A.rise + A.t + 2;
      st.g2.replaceChildren();
      const f = L.fig(st.g2, { x: [-SPAN / 2 - 1.2, SPAN / 2 + 1.2], y: [-A.rise - A.t - 1.6, yTop], equal: true, axes: false, grid: false, maxH: 360 });
      drawElevation(f, X);
      st.g3.replaceChildren();
      const K = A.J.length - 1, g = L.fig(st.g3, { x: [-0.04, 1.04], y: [-1.6, 1.6], aspect: 0.45, maxH: 190, xlabel: T('position along the arch', 'アーチに沿った位置'), ylabel: tx`\(e/(t/2)\)`, ticksX: [[0, T('left', '左')], [0.5, T('crown', '頂部')], [1, T('right', '右')]] });
      g.rect(0, -1 / 3, 1, 2 / 3, { c: 'c3', fill: 'c3', fo: 0.12, nostroke: true, layer: 'under' }); g.hline(1, { c: 'ink', w: 1.2 }); g.hline(-1, { c: 'ink', w: 1.2 });
      g.line(Array.from(TL.e, (e, j) => [j / K, clamp(e, -1.6, 1.6)]).filter((q, j) => j % SUB === 0), { c: 'c2', w: 2.4 });
      for (const h of X.hs) g.dot(h.j / K, clamp(TL.e[h.j], -1.6, 1.6), { c: 'hl', r: 5 });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c2', label: T('line of thrust', '推力線') }, { c: 'c3', dash: true, label: T('middle third', '中央 3 分の 1') }, { c: 'hl', kind: 'dot', label: T('hinges', 'ヒンジ') }]);
      ctx.readout([
        { k: T(tx`horizontal thrust \(H\), arch weight \(W\)`, tx`水平推力 \(H\)、アーチの重さ \(W\)`), v: tx`\(${fmt(TL.H, 0)},\ ${fmt(A.W, 0)}\ \mathrm{kN}\)` },
        { k: T(tx`springing reactions \(V_L,\ V_R\)`, tx`起拱点の反力 \(V_L,\ V_R\)`), v: tx`\(${fmt(TL.VL, 0)},\ ${fmt(TL.VR, 0)}\ \mathrm{kN}\)` },
        { k: T(tx`load \(P\); collapse load here \(P_c\)`, tx`荷重 \(P\)、この位置での崩壊荷重 \(P_c\)`), v: X.Pc > 0 && Number.isFinite(X.Pc) ? tx`\(${fmt(X.Pk, 0)},\ ${fmt(X.Pc, 0)}\ \mathrm{kN}\)` : tx`\(${fmt(X.Pk, 0)}\ \mathrm{kN}\)` + T(', unstable under its own weight', '、自重だけで不安定') },
        { k: T(tx`largest eccentricity \(\max|e|/(t/2)\)`, tx`最大偏心 \(\max|e|/(t/2)\)`), v: fmt(TL.emax, 3), tone: ok ? (third ? 'good' : 'key') : 'warn' },
      ], !ok
        ? T('No line of thrust fits inside the stone: the arch has become a mechanism. It cracks open at four joints, alternately at the intrados and the extrados, and the three pieces between them rotate.', '石の中に収まる推力線がありません。アーチは機構になりました。4 つの目地で、内輪側と外輪側に交互に割れ目が開き、その間の 3 つの部分が回転します。')
        : third ? T('The line stays inside the middle third everywhere: every joint is compressed across its whole width, the condition Rankine set for an arch with no cracks.', '推力線はどこでも中央 3 分の 1 の内側にあります。すべての目地が幅全体で圧縮されていて、ランキンがひび割れのないアーチの条件とした状態です。')
          : T('The line leaves the middle third, so some joints carry the load on only part of their width and hairline cracks may open, but it is still inside the stone: by the safe theorem the arch stands.', '推力線は中央 3 分の 1 を外れるので、一部の目地は幅の一部だけで荷重を受け、細い割れ目が開くかもしれません。しかしまだ石の中にあるので、安全定理によりアーチは立っています。'));
      // Play: Hooke's chain turned over into the arch; the static frame is the finished picture
      const DUR = 3;
      ctx.state.anim = L.animator(st.anHost, (dt, t) => {
        f.clear('over'); const u = clamp(t / DUR, 0, 1), k = -Math.cos(TAU * u);
        const C = chainPts(X, k); f.line(C, { c: 'c4', w: 2, layer: 'over' });
        X.Ld.filter((q) => q.point).forEach((q) => { const p = C[q.j]; f.circle(p[0], p[1], 0.22, { c: 'c4', fill: 'c4', fo: 0.8, layer: 'over' }); });
        for (let j = SUB; j < C.length - 1; j += SUB) f.circle(C[j][0], C[j][1], 0.06, { c: 'c4', fill: 'c4', fo: 1, layer: 'over' });
        return u < 1;
      }, { autoplay: false, once: true, initialT: DUR, duration: DUR, playLabel: T("Turn Hooke's chain over", 'フックの鎖をひっくり返す') });
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.9 : 0.72, maxH: 520, camera: [-6.5, -15.5, 6.5], target: [0, 0, 2.6], fov: 32,
        label: T('3D stone arch on two piers with a weight on it and its line of thrust. Drag the gold knob to move the weight.', '2 本の橋脚に載り、おもりを載せた 3D の石造アーチとその推力線。金色のつまみをドラッグするとおもりが動きます。'),
        init(S) {
          st.flat = false; st.built = -1; st.ph = 0;
          st.tick = (dt) => { if (!st.X.mech || S.reduced()) return false; st.ph += Math.min(dt, 0.05); st.pose?.(0.5 - 0.5 * Math.cos(st.ph * 1.6)); return true; };
        },
        update(S) {
          const TH = S.THREE, Xs = st.X, A2 = Xs.A, J = A2.J, K2 = J.length - 1, yF = -DEPTH / 2 - 0.02;
          // rebuild the masonry when the shape or the thickness changes
          const key = `${Xs.kind},${st.v.tR}`;
          if (st.built !== key) {
            st.built = key; if (st.grp) S.scene.remove(st.grp); st.grp = new TH.Group(); S.add(st.grp);
            const stone = (tone) => S.mat(new TH.Color('#cdbfa5').offsetHSL(0, 0, tone), { rough: 0.88, coat: 0.04 });
            const extrude = (poly, mat) => { const sh = new TH.Shape(poly.map(([x, y]) => new TH.Vector2(x, y))); const gm = new TH.ExtrudeGeometry(sh, { depth: DEPTH, bevelEnabled: false }).rotateX(PI / 2).translate(0, DEPTH / 2, 0); const m = new TH.Mesh(gm, mat); m.castShadow = true; m.receiveShadow = true; return m; };
            st.vous = [];
            for (let j0 = 0, k = 0; j0 < K2; j0 += SUB, k++) {
              const poly = [], j1 = Math.min(K2, j0 + SUB);
              for (let j = j0; j <= j1; j++) poly.push(J[j].I); for (let j = j1; j >= j0; j--) poly.push(J[j].E);
              const cx = poly.reduce((s, p) => s + p[0], 0) / poly.length, cy = poly.reduce((s, p) => s + p[1], 0) / poly.length, gap = 0.985;
              const m = extrude(poly.map(([x, y]) => [cx + (x - cx) * gap, cy + (y - cy) * gap]), stone(((k * 37) % 9 - 4) * 0.012));
              const outer = new TH.Group(), inner = new TH.Group(); inner.add(m); outer.add(inner); st.grp.add(outer); st.vous.push({ outer, inner, j0, j1 });
            }
            // piers under the springings, down to the ground at z = -rise - 1
            const zg = -3.2, pierM = stone(-0.05);
            for (const side of [0, K2]) { const q = J[side], sg = side ? 1 : -1, ox = q.E[0] + sg * 1.0; st.grp.add(extrude([q.I, q.E, [ox, q.E[1]], [ox, zg], [q.I[0], zg]], pierM)); }
            const ground = new TH.Mesh(new TH.BoxGeometry(SPAN + 9, DEPTH + 5, 0.2), S.mat('#7d7566', { rough: 0.95, coat: 0 })); ground.position.set(0, 0, zg - 0.1); ground.receiveShadow = true; st.grp.add(ground);
            st.zg = zg;
            if (!st.tl) {
              st.tl = S.tube([[0, yF, 0], [0.1, yF, 0]], { c: 'c2', r: 0.05, glow: 0.6 });
              st.mid = S.fatLines('c3', 0.9, 1.6); S.add(st.mid);
              st.hingeP = L.seq(4, () => S.sphere([0, yF, 0], 0.14, { c: 'hl', glow: 0.5 }));
              const iron = S.mat('#3b3d40', { metal: 0.75, rough: 0.45 });
              st.wt = new TH.Mesh(new TH.BoxGeometry(1, 1, 1), iron); st.wt.castShadow = true; S.add(st.wt);
              st.hd = S.handle([0, yF - 0.6, 0], { c: 'hl', r: 0.17, plane: [[0, 1, 0], [0, yF - 0.6, 0]], label: T('move the weight', 'おもりを動かす'), onDrag: (p) => { const xp = clamp(Math.round((p.x / (SPAN / 2 * 0.96)) * 100) / 100, -1, 1); ctx.set('xp', xp); return null; } });
            }
            S.settle?.(1500);
          }
          // thrust line on the front face, the middle third and the hinges
          st.tl.update(Xs.TL.pts.map(([x, y]) => [x, yF - 0.03, y]));
          const segs = []; for (const s of [1 / 3, 2 / 3]) for (let j = 0; j < K2; j++) { const a = J[j], b = J[j + 1]; segs.push(lerp(a.I[0], a.E[0], s), yF, lerp(a.I[1], a.E[1], s), lerp(b.I[0], b.E[0], s), yF, lerp(b.I[1], b.E[1], s)); }
          st.mid.seg(segs);
          st.hingeP.forEach((m, i) => { const h = Xs.hs[i]; m.visible = !!h; if (h) { const p = h.s > 0 ? J[h.j].E : J[h.j].I; m.at([p[0], yF - 0.05, p[1]]); } });
          // the weight: a block whose size grows with the load, sitting on the extrados
          const q = Xs.lp, side = 0.35 + 1.1 * Math.cbrt(st.v.P / 1.5);
          let y0 = q.y; for (const jj of J) if (Math.abs(jj.E[0] - q.x) < side / 2) y0 = Math.max(y0, jj.E[1]);
          st.wt.visible = Xs.Pk > 0; st.wt.scale.set(side, DEPTH * 0.7, side); st.wt.position.set(q.x, 0, y0 + side / 2);
          st.hd.at([q.x, yF - 0.6, y0 + side + 0.25]);
          // the collapse mechanism: each segment between hinges turns rigidly
          st.pose = (u) => {
            const me = Xs.mech, d = me ? me.sg * 0.07 * u : 0, mm = me ? mechanism(me.H, d) : null;
            for (const vo of st.vous) {
              let piv = [0, 0], to = [0, 0], th = 0;
              if (mm) { const h = me.h, j = vo.j0, k = j >= h[0] && j < h[1] ? 0 : j >= h[1] && j < h[2] ? 1 : j >= h[2] && j < h[3] ? 2 : -1; if (k >= 0) { piv = mm.pieces[k].from; to = mm.pieces[k].to; th = mm.pieces[k].th; } }
              vo.outer.position.set(to[0], 0, to[1]); vo.outer.rotation.y = -th; vo.inner.position.set(-piv[0], 0, -piv[1]);
            }
            S.invalidate();
          };
          st.pose(Xs.mech && S.reduced() ? 1 : 0); st.ph = 0;
          if (Xs.mech && !S.reduced()) S.animate(st.tick);
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const f2 = L.fig(st.v3, { x: [-SPAN / 2 - 1.2, SPAN / 2 + 1.2], y: [-0.5, yTop], equal: true, axes: false, grid: false, maxH: 340 });
          drawElevation(f2, X);
          const q = X.lp;
          f2.handle(q.x, q.y + 0.6, { c: 'hl', axis: 'x', bounds: [-SPAN / 2, SPAN / 2, 0, yTop], label: T('move the weight', 'おもりを動かす'), onDrag: (x) => ctx.set('xp', clamp(Math.round((x / (SPAN / 2 * 0.96)) * 100) / 100, -1, 1)) });
        },
      });
    },
  };

  /* ================= 2. a dome: meridians, hoops and the angle where the hoops go into tension (3D) ================= */
  const DR = 20, DT = 1.2, DW = GAMMA * DT;   // radius (m), shell thickness (m), weight per unit area (kN/m^2)
  function domeState(v) {
    const phi0 = v.phi0 * DEG, phiB = v.phiB * DEG, Wd = domeWeight(phi0, phiB, DW, DR), PL = phi0 > 0.5 * DEG ? v.PL * Wd : 0;
    const zs = hoopZeros(phi0, DW, DR, PL, phiB), z0 = zs.length ? zs[zs.length - 1] : null, Nb = dome(phiB, phi0, DW, DR, PL), ring = -Nb.Nphi * Math.cos(phiB) * DR * Math.sin(phiB);
    let tmax = 0, cmax = 0; for (let i = 0; i <= 200; i++) { const p = lerp(Math.max(phi0, 1e-3), phiB, i / 200), N = dome(p, phi0, DW, DR, PL); tmax = Math.max(tmax, N.Nth); cmax = Math.min(cmax, N.Nphi, N.Nth); }
    const oc = phi0 > 0.5 * DEG ? (PL / TAU) / Math.tan(phi0) : 0;
    return { phi0, phiB, Wd, PL, zs, z0, ring, tmax, cmax, oc };
  }
  D['dome-hoops'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, X = domeState(v); st.X = X; st.v = v;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const cracked = Math.round(v.mode) === 1;
      L.setText(st.cap1, T(tx`A masonry dome \(40\) m across and \(1.2\) m thick, a quarter cut away, its stones coloured by the hoop force they carry: blue in compression, orange in tension. Below the gold line the hoops are stretched. ${cracked ? 'Masonry cannot resist that, so here it has cracked along the meridians, and the lower dome stands as a ring of separate arches.' : 'Switch to the cracked dome to see what masonry does about it.'} Drag the gold knob down the meridian to open an oculus.`, tx`直径 \(40\) m、厚さ \(1.2\) m の石造ドームで、4 分の 1 を切り取り、石を周方向の力で色分けしています。圧縮は青、引張はオレンジです。金色の線より下では、周方向の輪が引き伸ばされています。${cracked ? '石積みはそれに耐えられないので、ここでは子午線に沿って割れ、ドームの下部は互いに離れたアーチの輪として立っています。' : 'ひび割れたドームに切り替えると、石積みがそれにどう対処するかがわかります。'}金色のつまみを子午線に沿って下へドラッグすると、頂部に天窓（オクルス）が開きます。`));
      L.setText(st.cap2, T(tx`Membrane forces per metre along a meridian, from the oculus to the base: \(N_\varphi\) down the meridians, always compressive, and \(N_\theta\) round the hoops, which changes sign at the gold line. With no oculus and no lantern it does so at \(\varphi=51.8^\circ\) from the crown, whatever the dome's size or weight.`, tx`天窓から基部まで、子午線に沿った 1 m あたりの膜力です。子午線方向の \(N_\varphi\) は常に圧縮で、周方向の \(N_\theta\) は金色の線で符号が変わります。天窓もランタンもなければ、ドームの大きさや重さによらず、頂部から \(\varphi=51.8^\circ\) のところで変わります。`));
      st.g2.replaceChildren();
      const lo = Math.max(X.phi0, 0.2 * DEG), ymin = Math.min(-DW * DR * 1.05, X.cmax * 1.05), ymax = Math.max(DW * DR * 1.05, X.tmax * 1.1);
      const f = L.fig(st.g2, { x: [0, 90], y: [ymin, ymax], aspect: 0.78, maxH: 360, xlabel: T(tx`angle from the crown \(\varphi\) (°)`, tx`頂部からの角度 \(\varphi\)（°）`), ylabel: 'kN/m', ticksX: [[0, '0'], [30, '30'], [51.8, '51.8'], [90, '90']] });
      f.rect(lo / DEG, 0, (X.phiB - lo) / DEG, ymax, { c: 'c2', fill: 'c2', fo: 0.06, nostroke: true, layer: 'under' });
      f.hline(0, { c: 'ink', w: 1.2 });
      f.line(L.sample(lo, X.phiB, 160, (p) => [p / DEG, clamp(dome(p, X.phi0, DW, DR, X.PL).Nphi, ymin, ymax)]), { c: 'c1', w: 2.6 });
      f.line(L.sample(lo, X.phiB, 160, (p) => [p / DEG, clamp(dome(p, X.phi0, DW, DR, X.PL).Nth, ymin, ymax)]), { c: 'c2', w: 2.6 });
      for (const z of X.zs) { f.vline(z / DEG, { c: 'hl', w: 2.2 }); f.dot(z / DEG, 0, { c: 'hl', r: 5 }); }
      if (X.phi0 > 0) f.vline(X.phi0 / DEG, { c: 'muted', dash: '4 4' });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: tx`\(N_\varphi\)` + T(' (meridians)', '（子午線方向）') }, { c: 'c2', label: tx`\(N_\theta\)` + T(' (hoops)', '（周方向）') }, { c: 'hl', label: T('hoop force changes sign', '周方向の力の符号が変わる') }]);
      ctx.readout([
        { k: T('weight of the dome, lantern', 'ドームとランタンの重さ'), v: tx`\(${fmt(X.Wd / 1000, 1)},\ ${fmt(X.PL / 1000, 1)}\ \mathrm{MN}\)` },
        { k: T('hoop force changes sign at', '周方向の力の符号が変わる角度'), v: X.zs.length ? tx`\(\varphi=${X.zs.map((z) => fmt(z / DEG, 1) + '^\\circ').join(',\\ ')}\)` : T('nowhere', 'どこにもない'), tone: 'key' },
        { k: T(tx`largest hoop tension, as stress \(N_\theta/t\)`, tx`周方向の最大引張力と応力 \(N_\theta/t\)`), v: tx`\(${fmt(X.tmax, 0)}\ \mathrm{kN/m},\ ${fmt(X.tmax / DT / 1000, 2)}\ \mathrm{MPa}\)`, tone: X.tmax > 0 ? 'warn' : 'good' },
        { k: T('base tension ring, oculus compression ring', '基部の引張リング、天窓の圧縮リング'), v: tx`\(${fmt(X.ring / 1000, 2)},\ ${fmt(X.oc / 1000, 2)}\ \mathrm{MN}\)` },
      ], X.tmax > 0
        ? T('Stone and mortar take perhaps a tenth of a megapascal in tension, often nothing once they have settled, so the lower hoops crack. Builders answered with iron chains round the base (St Peter\'s in Rome needed new ones in 1743), with heavy haunches, or by stopping the dome above the tension zone.', '石とモルタルが引張で耐えられるのはせいぜい 0.1 MPa 程度で、落ち着いてしまえばまったく耐えないことも多いので、下部の輪はひび割れます。建設者たちは、基部に鉄の鎖を回す（ローマのサン・ピエトロ大聖堂は 1743 年に新しい鎖を必要としました）、腰を重くする、引張域より上でドームを終える、といった方法で応えました。')
        : T('Every hoop is in compression: a shallow dome that stops above the tension zone pushes outward at its base instead, and that thrust has to be taken by a ring or by buttresses.', 'すべての輪が圧縮されています。引張域より上で終わる浅いドームは、代わりに基部で外向きに押すので、その推力はリングかバットレスで受けなければなりません。'));
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.95 : 0.78, maxH: 520, camera: [34, -50, 30], target: [0, 0, 7], fov: 32,
        label: T('3D masonry dome with a quarter cut away, its stones coloured by hoop force. Drag the gold knob to open an oculus.', '4 分の 1 を切り取った 3D の石造ドームで、石を周方向の力で色分けしています。金色のつまみをドラッグすると天窓が開きます。'),
        init(S) {
          st.flat = false; const TH = S.THREE;
          st.mesh = new TH.Mesh(new TH.BufferGeometry(), S.mat('#ffffff', { vertexColors: true, rough: 0.85, coat: 0.05 })); st.mesh.castShadow = true; st.mesh.receiveShadow = true; S.add(st.mesh);
          const drum = new TH.Mesh(new TH.CylinderGeometry(DR + DT / 2 + 0.1, DR + DT / 2 + 0.3, 2, 96, 1, true, 0, 1.5 * PI).rotateX(PI / 2), S.mat('#c9bda4', { rough: 0.9, coat: 0.03 })); drum.rotation.z = PI / 2; st.drum = drum; S.add(drum);
          st.zlines = [0, 1].map(() => S.tube([[0, 0, 0], [0, 0, 0.1]], { c: 'hl', r: 0.22, glow: 0.6 }));
          st.ringB = new TH.Mesh(new TH.TorusGeometry(1, 0.28, 12, 96, 1.5 * PI), S.mat('#4a4c50', { metal: 0.8, rough: 0.4 })); S.add(st.ringB);
          st.ringO = new TH.Mesh(new TH.TorusGeometry(1, 0.45, 12, 64), S.mat('#bfb39b', { rough: 0.8 })); S.add(st.ringO);
          st.lant = new TH.Group(); S.add(st.lant);
          const lm = S.mat('#d6ccb7', { rough: 0.8, coat: 0.05 });
          for (let i = 0; i < 8; i++) { const c = new TH.Mesh(new TH.CylinderGeometry(0.25, 0.25, 4, 12).rotateX(PI / 2), lm); c.position.set(Math.cos((i / 8) * TAU), Math.sin((i / 8) * TAU), 2); st.lant.add(c); }
          const cup = new TH.Mesh(new TH.SphereGeometry(1, 32, 12, 0, TAU, 0, PI / 2).rotateX(PI / 2), lm); cup.position.z = 4; st.lant.add(cup); st.lantCols = st.lant.children;
          st.hd = S.handle([0, 0, DR + 1.5], { c: 'hl', r: 0.9, sphere: [[0, 0, 0], DR + DT / 2 + 0.9], label: T('oculus', '天窓'), onDrag: (p) => { const ph = Math.acos(clamp(p.z / p.length(), -1, 1)) / DEG; ctx.set('phi0', clamp(Math.round(ph * 2) / 2, 0, 30)); return null; } });
        },
        update(S) {
          const TH = S.THREE, Xs = st.X, vv = st.v, ri = DR - DT / 2, ro = DR + DT / 2, crk = Math.round(vv.mode) === 1;
          // the drum the dome stands on, below its base
          const zb = DR * Math.cos(Xs.phiB), rb = DR * Math.sin(Xs.phiB);
          st.drum.scale.set(rb / DR, rb / DR, 1); st.drum.position.z = zb - 1;
          // blocks: courses between phi0 and phiB, 32 meridians on three quarters of the circle
          const nC = Math.max(4, Math.round((Xs.phiB - Xs.phi0) / (5.5 * DEG))), nM = 24, th0 = 0, th1 = 1.5 * PI, pos = [], col = [], c = new TH.Color();
          const scale = Math.max(Math.abs(Xs.cmax), Xs.tmax, 1);
          const V = (r, ph, th) => [r * Math.sin(ph) * Math.cos(th), r * Math.sin(ph) * Math.sin(th), r * Math.cos(ph)];
          for (let i = 0; i < nC; i++) {
            const pa = lerp(Xs.phi0, Xs.phiB, i / nC), pb = lerp(Xs.phi0, Xs.phiB, (i + 1) / nC), pm = (pa + pb) / 2, N = dome(Math.max(pm, 1e-3), Xs.phi0, DW, DR, Xs.PL);
            const tension = N.Nth > 0, gapT = crk && tension ? 0.035 * Math.min(1, N.Nth / Math.max(Xs.tmax, 1)) + 0.006 : 0.006, gapP = 0.004;
            c.copy(S.cmap.div(N.Nth / scale)).lerp(new TH.Color('#cdbfa5'), 0.18);
            const nk = Math.max(3, Math.min(nM, Math.round((nM * Math.sin(pm)) / 0.6)));
            for (let k = 0; k < nk; k++) {
              const ta = lerp(th0, th1, k / nk) + gapT / Math.max(0.2, Math.sin(pm)), tb = lerp(th0, th1, (k + 1) / nk) - gapT / Math.max(0.2, Math.sin(pm)), a = pa + gapP, b = pb - gapP;
              const q = [V(ri, a, ta), V(ri, a, tb), V(ri, b, tb), V(ri, b, ta), V(ro, a, ta), V(ro, a, tb), V(ro, b, tb), V(ro, b, ta)];
              for (const [p0, p1, p2, p3] of [[4, 5, 6, 7], [3, 2, 1, 0], [0, 1, 5, 4], [2, 3, 7, 6], [1, 2, 6, 5], [3, 0, 4, 7]]) for (const t of [p0, p1, p2, p0, p2, p3]) { pos.push(...q[t]); col.push(c.r, c.g, c.b); }
            }
          }
          const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new TH.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
          st.mesh.geometry.dispose(); st.mesh.geometry = g;
          // the line where the hoops go into tension
          st.zlines.forEach((tb, i) => { const z = Xs.zs[i]; tb.visible = z != null; if (z != null) tb.update(L.sample(th0, th1, 80, (t) => V(ro + 0.25, z, t))); });
          st.ringB.geometry.dispose(); st.ringB.geometry = new TH.TorusGeometry(rb + DT / 2 + 0.3, 0.25 + Math.min(0.5, Xs.ring / 20000), 12, 96, 1.5 * PI); st.ringB.position.z = zb - 0.2; st.ringB.visible = Xs.ring > 1;
          const r0 = DR * Math.sin(Xs.phi0), z0 = DR * Math.cos(Xs.phi0); st.ringO.visible = Xs.phi0 > 0.5 * DEG; if (st.ringO.visible) { st.ringO.geometry.dispose(); st.ringO.geometry = new TH.TorusGeometry(r0, 0.5, 12, 64); } st.ringO.position.z = z0 + 0.2;
          st.lant.visible = Xs.PL > 0; st.lant.position.z = z0 + 0.5; st.lantCols.forEach((m, i) => { if (i < 8) m.position.set(r0 * 0.85 * Math.cos((i / 8) * TAU), r0 * 0.85 * Math.sin((i / 8) * TAU), 2); else { const k = Math.min(r0, 4.5); m.scale.set(r0 * 0.95, r0 * 0.95, k * 0.6); } });
          const ph = Math.max(Xs.phi0, 0.0001); st.hd.at(V(ro + 0.9, ph, 1.5 * PI - 0.02));
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const f2 = L.fig(st.v3, { x: [-23, 23], y: [-2, 23], equal: true, axes: false, grid: false, maxH: 320 });
          const arcPts = (r) => L.sample(-X.phiB, X.phiB, 120, (p) => [r * Math.sin(p), r * Math.cos(p)]);
          f2.poly([...arcPts(DR + DT / 2), ...arcPts(DR - DT / 2).reverse()], { c: 'ink', fill: 'muted', fo: 0.25, w: 1.2 });
          for (const zz of X.zs) for (const s of [-1, 1]) f2.dot(s * (DR + 0.6) * Math.sin(zz), (DR + 0.6) * Math.cos(zz), { c: 'hl', r: 6 });
          f2.handle((DR + 1.5) * Math.sin(X.phi0), (DR + 1.5) * Math.cos(X.phi0), { c: 'hl', label: T('oculus', '天窓'), onDrag: (x, y) => ctx.set('phi0', clamp(Math.round((Math.atan2(Math.abs(x), y) / DEG) * 2) / 2, 0, 30)) });
        },
      });
    },
  };

  /* ================= 3. vault, flying buttress and pinnacle ================= */
  const WV = 600, NAVE = 12, HF = 16, AP = 1.4;
  D['flying-buttress'] = {
    render(ctx, v) {
      const H = vaultThrust(WV, NAVE, v.f), b = v.b, Pr = pier({ H, b, hp: v.hp, hf: HF, ap: AP }), PX = 5;
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Half the cross-section of a Gothic church (schematic proportions). The nave vault pushes outward on the top of the wall; a flying buttress carries that thrust \(H\) across the aisle to a tall pier. Inside the pier, the orange line is where the combined force crosses each horizontal bed of stones. Drag the gold knob to build the pinnacle higher.`, tx`ゴシック聖堂の断面の半分です（比率は模式的です）。身廊のヴォールトは壁の頂部を外向きに押し、フライング・バットレスがその推力 \(H\) を側廊の上を越えて高い控え壁へ運びます。控え壁の中のオレンジの線は、合わさった力が石の各水平目地を横切る位置です。金色のつまみをドラッグすると、ピナクルが高くなります。`));
      const f = L.fig(c1, { x: [-8, PX + 6.5], y: [-1, HF + 13.2], equal: true, axes: false, grid: false, maxH: 540 });
      f.hline(0, { c: 'ink', w: 1.5 });
      const stone = { c: 'ink', fill: 'muted', fo: 0.3, w: 1.1 };
      f.rect(-0.6, 0, 1.2, HF + 3, stone);                                   // clerestory wall
      const rho = (36 + v.f * v.f) / 12, xc = -0.6 - rho, ac = Math.atan2(v.f, -6.6 - xc), vault = (r) => L.sample(0, ac, 30, (a) => [xc + (rho + r) * Math.cos(a), HF + 2 + (rho + r) * Math.sin(a)]);
      f.poly([...vault(0), ...vault(0.45).reverse()], stone);
      f.text(-5.5, HF + 2 + v.f + 1.2, T('nave vault', '身廊のヴォールト'), { small: true, layer: 'main' });
      const fy = (x) => HF + 2.2 - ((x - 0.6) / (PX - 0.6)) * 1.6, fl = L.sample(0.6, PX, 30, (x) => [x, fy(x)]), fu = L.sample(0.6, PX, 30, (x) => [x, fy(x) - 0.9 - 1.1 * Math.sin((PI * (x - 0.6)) / (PX - 0.6))]);
      f.poly([...fl, ...fu.reverse()], stone); f.text((0.6 + PX) / 2, HF + 2.6, T('flying buttress', 'フライング・バットレス'), { small: true, layer: 'main' });
      f.rect(PX, 0, b, HF + 0.6, stone);                                      // pier
      if (v.hp > 0) { const cx = PX + b / 2; f.poly([[cx - AP / 2, HF + 0.6], [cx + AP / 2, HF + 0.6], [cx + AP / 2, HF + 0.6 + v.hp * 0.75], [cx, HF + 0.6 + v.hp], [cx - AP / 2, HF + 0.6 + v.hp * 0.75]], stone); }
      f.seg([PX + b / 3, 0], [PX + b / 3, HF], { c: 'c3', w: 1.1, dash: '4 3' }); f.seg([PX + (2 * b) / 3, 0], [PX + (2 * b) / 3, HF], { c: 'c3', w: 1.1, dash: '4 3' });
      f.arrow([PX - 2.2, HF], [PX - 0.1, HF], { c: 'c2', w: 2.6, layer: 'main' }); f.text(PX - 1.2, HF, tx`\(H\)`, { small: true, dy: -8, layer: 'main' });
      const tl = L.sample(0.02, HF, 120, (z) => [PX + Math.min(Pr.at(z), b + 3), HF - z]);
      f.line(tl, { c: 'c2', w: 2.6 });
      const xb = Pr.base; f.dot(PX + Math.min(xb, b + 3), 0, { c: xb <= b ? 'c2' : 'neg', r: 5 });
      f.handle(PX + b / 2, HF + 0.6 + v.hp, { c: 'hl', axis: 'y', bounds: [PX, PX + b, HF + 0.6, HF + 12.6], label: T('pinnacle', 'ピナクル'), onDrag: (x, y) => ctx.set('hp', clamp(Math.round((y - HF - 0.6) * 4) / 4, 0, 12)) });
      const MU = 0.6;
      L.h('p', 'lab-cap', c2, T(tx`Overturning: where the resultant crosses the base of the pier, as a fraction \(x/b\) of its width from the inner face, as the pinnacle grows. Beyond 1 the pier tips over; beyond the teal line, \(2/3\), part of the base lifts.`, tx`転倒：ピナクルを高くしていったときに、合力が控え壁の基部を横切る位置を、内側の面からの幅に対する割合 \(x/b\) で表しています。1 を超えると控え壁は倒れ、青緑の線 \(2/3\) を超えると基部の一部が浮き上がります。`));
      const g = L.fig(c2, { x: [0, 12], y: [0.4, 1.4], aspect: 0.5, maxH: 220, xlabel: T('pinnacle height (m)', 'ピナクルの高さ（m）'), ylabel: tx`\(x/b\)` });
      g.rect(0, 1, 12, 0.4, { c: 'neg', fill: 'neg', fo: 0.08, nostroke: true, layer: 'under' }); g.hline(1, { c: 'ink', w: 1.4 }); g.hline(2 / 3, { c: 'c3', dash: '5 4' });
      g.line(L.sample(0, 12, 80, (hp) => [hp, clamp(pier({ H, b, hp, hf: HF, ap: AP }).base / b, 0.4, 1.4)]), { c: 'c1', w: 2.4 }); g.dot(v.hp, clamp(Pr.base / b, 0.4, 1.4), { c: 'hl', r: 5.5 });
      L.h('p', 'lab-cap', c2, T(tx`Sliding: the ratio of horizontal to vertical force on the bed a metre below where the flyer pushes. Stone on stone holds only while it stays below the friction coefficient, about \(0.6\). With little weight above, this is where the pinnacle earns its keep.`, tx`滑り：フライング・バットレスが押す位置から 1 m 下の目地での、水平力と鉛直力の比です。石と石は、この比が摩擦係数、約 \(0.6\) より小さい間だけ滑らずにいられます。上からの重さが小さいこの場所でこそ、ピナクルが役に立ちます。`));
      const h2 = L.fig(c2, { x: [0, 12], y: [0, 2], aspect: 0.5, maxH: 220, xlabel: T('pinnacle height (m)', 'ピナクルの高さ（m）'), ylabel: tx`\(H/V\)` });
      h2.rect(0, MU, 12, 2 - MU, { c: 'neg', fill: 'neg', fo: 0.08, nostroke: true, layer: 'under' }); h2.hline(MU, { c: 'c4', w: 1.6, dash: '5 4' });
      h2.line(L.sample(0, 12, 80, (hp) => [hp, clamp(pier({ H, b, hp, hf: HF, ap: AP }).slide, 0, 2)]), { c: 'c2', w: 2.4 }); h2.dot(v.hp, clamp(Pr.slide, 0, 2), { c: 'hl', r: 5.5 });
      L.legend(ctx.host, [{ c: 'c2', label: T('line of thrust in the pier; sliding demand', '控え壁の推力線、滑りの要求') }, { c: 'c1', label: T('resultant at the base', '基部での合力の位置') }, { c: 'c3', dash: true, label: T('middle third', '中央 3 分の 1') }, { c: 'c4', dash: true, label: T(tx`friction coefficient \(\mu=0.6\)`, tx`摩擦係数 \(\mu=0.6\)`) }]);
      const tip = Pr.base > b, slip = Pr.slide > MU;
      ctx.readout([
        { k: T(tx`vault thrust \(H=W_vs/8f\)`, tx`ヴォールトの推力 \(H=W_vs/8f\)`), v: tx`\(${fmt(H, 0)}\ \mathrm{kN}\)` },
        { k: T('pinnacle weight, pier weight', 'ピナクルの重さ、控え壁の重さ'), v: tx`\(${fmt(Pr.Wp, 0)},\ ${fmt(Pr.wz * HF, 0)}\ \mathrm{kN}\)` },
        { k: T(tx`resultant at the base \(x/b\); overturning safety factor`, tx`基部での合力の位置 \(x/b\)、転倒の安全率`), v: tx`\(${fmt(Pr.base / b, 3)},\ ${fmt(Pr.FS, 2)}\)`, tone: tip ? 'warn' : 'key' },
        { k: T(tx`\(H/V\) on the top bed`, tx`頂部の目地での \(H/V\)`), v: fmt(Pr.slide, 2), tone: slip ? 'warn' : 'good' },
      ], tip
        ? T('The resultant falls outside the base: the pier would rotate about its outer toe. Widen the pier or raise the vault to cut its thrust.', '合力が基部の外に出ています。控え壁は外側の端を中心に回転して倒れます。控え壁を広げるか、ヴォールトを高くして推力を減らしてください。')
        : slip ? T('The upper courses carry the full thrust with hardly any weight on them, so they would slide off the pier. A taller pinnacle adds the weight that friction needs.', '上の段は、ほとんど重さが載らないまま推力をすべて受けるので、控え壁から滑り出してしまいます。ピナクルを高くすると、摩擦に必要な重さが加わります。')
          : T(tx`The pier stands: the line of thrust stays inside it and friction holds the top. A pointed vault with more rise pushes less, \(H\propto1/f\), so the same pier could be slimmer.`, tx`控え壁は立っています。推力線は内側にとどまり、摩擦が頂部を支えています。ライズの大きい尖頭ヴォールトほど押す力は小さく、\(H\propto1/f\) なので、同じ控え壁をもっと細くできます。`));
    },
  };
})();
