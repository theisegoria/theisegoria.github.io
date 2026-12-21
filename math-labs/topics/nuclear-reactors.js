'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ---------------- models (no DOM) ----------------
   * Core: one-group diffusion in a finite cylinder, radial shape J0(2.405 r / R), axial shape solved numerically with
   * a control-rod bank inserted from the top (extra absorption in the rodded part) and boron dissolved in the water.
   * Kinetics: point kinetics with Keepin's six delayed-neutron groups for thermal fission of U-235, solved exactly
   * for a reactivity step as a sum of seven exponentials whose rates are the roots of the inhour equation.
   * Lattice: homogenized six-factor formula per uranium atom for UO2 fuel (4% U-235) in light water at 15.5 MPa, with
   * Doppler broadening of the U-238 resonance integral and the water density read from the NIST table.
   */
  const BETA_I = [0.000215, 0.001424, 0.001274, 0.002568, 0.000748, 0.000273], LAMBDA_I = [0.0124, 0.0305, 0.111, 0.301, 1.14, 3.01];
  const BETA = BETA_I.reduce((a, b) => a + b, 0);
  const CORE = { H: 366, R: 180, D: 1.0, nuSf: 0.0207, sa: 0.0175, sB: 2.07e-6, dRod: 0.0004, N: 150 };
  const Br2 = (2.405 / CORE.R) ** 2;
  // axial eigenproblem: -D phi'' + (D Br2 + Sa(z)) phi = (nuSf / k) phi, phi(0) = phi(H) = 0; ins = rodded fraction from the top
  function core(ins, ppm, o = {}) {
    const C = { ...CORE, ...o }, n = C.N, h = C.H / (n + 1), tip = C.H * (1 - ins), sa0 = C.sa + C.sB * ppm;
    const diag = new Float64Array(n), off = -C.D / (h * h);
    for (let i = 0; i < n; i++) {
      const z0 = (i + 0.5) * h, z1 = (i + 1.5) * h, frac = clamp((z1 - tip) / (z1 - z0), 0, 1);
      diag[i] = (2 * C.D) / (h * h) + C.D * (o.Br2 ?? Br2) + sa0 + C.dRod * frac;
    }
    // inverse iteration for the smallest eigenvalue of the tridiagonal operator (Thomas algorithm)
    let x = new Float64Array(n).fill(1), lam = 0;
    const cp = new Float64Array(n), dp = new Float64Array(n);
    for (let it = 0; it < 300; it++) {
      cp[0] = off / diag[0]; dp[0] = x[0] / diag[0];
      for (let i = 1; i < n; i++) { const m = diag[i] - off * cp[i - 1]; cp[i] = off / m; dp[i] = (x[i] - off * dp[i - 1]) / m; }
      const y = new Float64Array(n); y[n - 1] = dp[n - 1];
      for (let i = n - 2; i >= 0; i--) y[i] = dp[i] - cp[i] * y[i + 1];
      let num = 0, den = 0; for (let i = 0; i < n; i++) { num += x[i] * y[i]; den += y[i] * y[i]; }
      const lamNew = num / den, nrm = Math.sqrt(den);
      for (let i = 0; i < n; i++) x[i] = y[i] / nrm;
      if (Math.abs(lamNew - lam) < 1e-14 * lamNew) { lam = lamNew; break; }
      lam = lamNew;
    }
    let avg = 0; for (let i = 0; i < n; i++) avg += x[i]; avg /= n;
    const phi = Array.from(x, (q) => q / avg), zs = Array.from({ length: n }, (_, i) => (i + 1) * h);
    const k = C.nuSf / lam;
    return { k, rho: 1 - 1 / k, phi, zs, peak: Math.max(...phi), tip, kinf: C.nuSf / sa0 };
  }
  function critPPM(ins) {   // boron that makes the core exactly critical at this rod position
    let lo = 0, hi = 5000;
    for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (core(ins, m).k > 1) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }

  // point kinetics
  const fRho = (s, Lam) => s * Lam + BETA_I.reduce((a, b, i) => a + (b * s) / (s + LAMBDA_I[i]), 0);
  function roots(rho, Lam) {
    const ls = [...LAMBDA_I].sort((a, b) => a - b), poles = ls.map((l) => -l).sort((a, b) => a - b);   // most negative first
    const iv = [[-1e7, poles[0]]]; for (let i = 0; i < poles.length - 1; i++) iv.push([poles[i], poles[i + 1]]); iv.push([poles[poles.length - 1], 1e7]);
    return iv.map(([a, b]) => {
      let lo = a + 1e-12 * Math.max(1, Math.abs(a)), hi = b - 1e-12 * Math.max(1, Math.abs(b));
      for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (fRho(m, Lam) < rho) lo = m; else hi = m; }
      return (lo + hi) / 2;
    });
  }
  function response(rho, Lam) {   // n(t)/n0 after a reactivity step from steady state
    const ws = roots(rho, Lam), G = (s) => Lam + BETA_I.reduce((a, b, i) => a + b / (s + LAMBDA_I[i]), 0), Gp = (s) => -BETA_I.reduce((a, b, i) => a + b / (s + LAMBDA_I[i]) ** 2, 0);
    const A = ws.map((w) => G(w) / (G(w) + w * Gp(w)));
    return { ws, A, n: (t) => ws.reduce((s, w, j) => s + A[j] * Math.exp(w * t), 0), omega: ws[ws.length - 1] };
  }
  const period = (rho, Lam = 2e-5) => 1 / roots(rho, Lam).at(-1);

  // lattice: per uranium atom, cross sections in barns at 2200 m/s
  const NA = 6.02214076e23, E5 = 0.04, S_F5 = 585.1, S_A5 = 680.9, NU5 = 2.43, S_A8 = 2.68, S_AH = 0.332, XS_H = 20.23, EPS = 1.03;
  const RHO_UO2 = 10.4, M_UO2 = 270.03, VMVF = 2.0, I300 = 22.7, BETA_D = 0.0083;
  const WTAB = [[270, 781.08], [275, 772.83], [280, 764.29], [285, 755.43], [290, 746.21], [295, 736.59], [300, 726.51], [305, 715.93], [310, 704.76], [315, 692.89], [320, 680.2], [325, 666.51], [330, 651.55], [335, 634.92], [340, 615.95]];
  function water(Tc) {   // kg/m^3 at 15.5 MPa, NIST, linear between 5 K points
    const t = clamp(Tc, 270, 340), i = Math.min(WTAB.length - 2, Math.floor((t - 270) / 5)), [a, ra] = WTAB[i], [, rb] = WTAB[i + 1];
    return lerp(ra, rb, (t - a) / 5);
  }
  const hPerU = (rhoW) => ((2 * (rhoW / 1000)) / 18.015) / (RHO_UO2 / M_UO2) * VMVF;
  const resInt = (Tf) => I300 * (1 + BETA_D * (Math.sqrt(Tf) - Math.sqrt(300)));
  function lattice(r, Tf, ppm, rhoW = 726.51) {
    const sB = 0.5 * ppm * 1e-6 * (18.015 / 10.81) * 767, sU = E5 * S_A5 + (1 - E5) * S_A8;
    const eta = (NU5 * S_F5 * E5) / sU, f = sU / (sU + r * (S_AH + sB)), p = Math.exp(-((1 - E5) * resInt(Tf)) / (r * XS_H));
    const kinf = eta * EPS * p * f, g = rhoW / 1000, tau = 27 / (g * g), L2 = (8.1 / (g * g)) * (1 - f), B2 = Br2 + (PI / CORE.H) ** 2;
    const pf = Math.exp(-B2 * tau), pt = 1 / (1 + B2 * L2);
    return { eta, eps: EPS, p, f, kinf, pf, pt, k: kinf * pf * pt };
  }
  const state = (Tm, Tf, ppm) => { const w = water(Tm); return { ...lattice(hPerU(w), Tf, ppm, w), r: hPerU(w), rhoW: w }; };
  const reac = (k) => 1 - 1 / k;
  const mtc = (Tm, Tf, ppm) => (reac(state(Tm + 0.5, Tf, ppm).k) - reac(state(Tm - 0.5, Tf, ppm).k)) * 1e5;   // pcm/K
  const dtc = (Tm, Tf, ppm) => (reac(state(Tm, Tf + 0.5, ppm).k) - reac(state(Tm, Tf - 0.5, ppm).k)) * 1e5;
  const ALPHA = (A) => ((A - 1) / (A + 1)) ** 2, XI = (A) => (A === 1 ? 1 : 1 + (ALPHA(A) * Math.log(ALPHA(A))) / (1 - ALPHA(A)));
  function slow(A, seed, E0 = 2e6, Eth = 0.025) {   // energies after each elastic collision with a nucleus of mass A (isotropic in the CM frame)
    let s = seed >>> 0; const u = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const a = ALPHA(A), E = [E0]; while (E.at(-1) > Eth && E.length < 400) E.push(E.at(-1) * (a + (1 - a) * u()));
    return E;
  }
  const M = { BETA_I, LAMBDA_I, BETA, CORE, Br2, core, critPPM, fRho, roots, response, period, water, hPerU, resInt, lattice, state, mtc, dtc, ALPHA, XI, slow, NA };
  (window.LabModels = window.LabModels || {})['nuclear-reactors'] = M;

  /* ---------------- geometry of a four-loop PWR core: 193 assemblies on a 21.5 cm pitch ---------------- */
  const PITCH = 0.215, HC = CORE.H / 100, ROWS = [7, 11, 13, 13, 15, 15, 15, 15, 15, 15, 15, 13, 13, 11, 7];
  const ASM = []; ROWS.forEach((w, r) => { const j = r - 7; for (let i = -(w - 1) / 2; i <= (w - 1) / 2; i++) ASM.push([i, j]); });
  const cutAway = (i, j) => i >= 1 && j <= -1;
  const hasRod = (i, j) => i % 2 === 0 && j % 2 === 0 && !(Math.abs(i) === 6 && Math.abs(j) === 6);
  const J0 = (x) => { const y = (x / 3) ** 2; return 1 + y * (-2.2499997 + y * (1.2656208 + y * (-0.3163866 + y * (0.0444479 + y * (-0.0039444 + y * 0.00021))))); };
  M.ASM = ASM; M.hasRod = hasRod; M.J0 = J0;
  const nRods = ASM.filter(([i, j]) => hasRod(i, j)).length;
  M.nRods = nRods;

  function buildPWR(S) {
    const TH = S.THREE, root = new TH.Group(), dbl = (m) => { m.side = TH.DoubleSide; return m; };
    const vesM = dbl(S.mat('#6f7780', { metal: 0.75, rough: 0.42 })), cladM = dbl(S.mat('#b9bec4', { metal: 0.9, rough: 0.28 })), cutM = dbl(S.mat('#b6563f', { rough: 0.55, coat: 0.2 }));
    const zircM = S.mat('#c9ccd0', { metal: 0.8, rough: 0.32 }), nozM = S.mat('#9ea4ab', { metal: 0.9, rough: 0.3 }), rodM = S.mat('#3f444a', { metal: 0.6, rough: 0.4 }), crdmM = S.mat('#a4aab1', { metal: 0.9, rough: 0.25 });
    // surfaces of revolution about z with the quarter facing the camera (x > 0, y < 0) removed
    const lathe = (pts, mat, cut = true) => { const g = new TH.LatheGeometry(pts.map(([r, z]) => new TH.Vector2(Math.max(r, 1e-4), z)), 64, cut ? PI / 2 : 0, cut ? 1.5 * PI : 2 * PI).rotateX(PI / 2); const m = new TH.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; root.add(m); return m; };
    const caps = (poly) => {
      const sh = new TH.Shape(poly.map(([r, z]) => new TH.Vector2(r, z)));
      root.add(new TH.Mesh(new TH.ShapeGeometry(sh).rotateX(PI / 2), cutM));
      root.add(new TH.Mesh(new TH.ShapeGeometry(sh).rotateX(PI / 2).rotateZ(-PI / 2), cutM));
    };
    const arc = (r, zc, a0, a1, n = 24) => L.seq(n + 1, (k) => { const a = a0 + ((a1 - a0) * k) / n; return [r * Math.cos(a), zc + r * Math.sin(a)]; });
    // pressure vessel: cylinder with hemispherical heads, 22 cm wall, stainless cladding inside
    const RI = 2.2, RO = 2.42, ZB = -0.9, ZT = 5.2;
    const outer = [...arc(RO, ZB, -PI / 2, 0), ...arc(RO, ZT, 0, PI / 2)], inner = [...arc(RI, ZB, -PI / 2, 0), ...arc(RI, ZT, 0, PI / 2)];
    lathe(outer, vesM); lathe(inner, cladM); caps([...outer, ...[...inner].reverse()]);
    // closure flange and two coolant nozzles on the far side
    const fl = [[RO, ZT - 0.35], [2.75, ZT - 0.35], [2.75, ZT + 0.25], [RO, ZT + 0.25]]; lathe(fl, vesM); caps(fl);
    for (const a of [PI * 0.8, PI * 1.25]) { const m = new TH.Mesh(new TH.CylinderGeometry(0.42, 0.42, 1.1, 40, 1, true), vesM); m.rotation.z = a + PI / 2; m.position.set(Math.cos(a) * (RO + 0.45), Math.sin(a) * (RO + 0.45), 4.3); m.material.side = TH.DoubleSide; root.add(m); }
    // core barrel, lower and upper core plates
    const barrel = [[1.88, -0.55], [1.93, -0.55], [1.93, 4.55], [1.88, 4.55]]; lathe([[1.93, -0.55], [1.93, 4.55]], cladM); lathe([[1.88, -0.55], [1.88, 4.55]], cladM); caps(barrel);
    for (const [z0, z1] of [[-0.32, -0.16], [3.86, 3.98]]) { const pl = [[0, z0], [1.88, z0], [1.88, z1], [0, z1]]; lathe([[0, z1], [1.88, z1], [1.88, z0], [0, z0]], cladM); caps(pl); }
    // fuel assemblies, top and bottom nozzles, spacer grids
    const kept = ASM.filter(([i, j]) => !cutAway(i, j)), mx = new TH.Matrix4();
    const inst = (geo, mat, list, fn) => { const im = new TH.InstancedMesh(geo, mat, list.length); list.forEach((q, k) => { fn(q, mx); im.setMatrixAt(k, mx); }); im.instanceMatrix.needsUpdate = true; im.castShadow = true; im.receiveShadow = true; root.add(im); return im; };
    inst(new TH.BoxGeometry(0.205, 0.205, HC), zircM, kept, ([i, j], m) => m.makeTranslation(i * PITCH, j * PITCH, HC / 2));
    inst(new TH.BoxGeometry(0.205, 0.205, 0.12), nozM, kept, ([i, j], m) => m.makeTranslation(i * PITCH, j * PITCH, HC + 0.08));
    inst(new TH.BoxGeometry(0.205, 0.205, 0.1), nozM, kept, ([i, j], m) => m.makeTranslation(i * PITCH, j * PITCH, -0.07));
    const grids = []; kept.forEach((q) => { for (let g = 0; g < 8; g++) grids.push([q[0], q[1], 0.2 + (g * (HC - 0.4)) / 7]); });
    inst(new TH.BoxGeometry(0.212, 0.212, 0.04), nozM, grids, ([i, j, z], m) => m.makeTranslation(i * PITCH, j * PITCH, z));
    // control-rod clusters (each drawn as one bundle), drive shafts and the drive-mechanism housings on the head
    const rods = kept.filter(([i, j]) => hasRod(i, j));
    const rodIM = new TH.InstancedMesh(new TH.CylinderGeometry(0.075, 0.075, 1, 16).rotateX(PI / 2), rodM, rods.length);
    const shaftIM = new TH.InstancedMesh(new TH.CylinderGeometry(0.022, 0.022, 1, 10).rotateX(PI / 2), nozM, rods.length);
    rodIM.castShadow = shaftIM.castShadow = true; root.add(rodIM); root.add(shaftIM);
    inst(new TH.CylinderGeometry(0.1, 0.1, 2.0, 18).rotateX(PI / 2), crdmM, rods, ([i, j], m) => { const x = i * PITCH, y = j * PITCH, zh = ZT + Math.sqrt(RO * RO - x * x - y * y); m.makeTranslation(x, y, zh + 0.75); });
    const setRods = (tip) => {
      const sc = new TH.Vector3(), q = new TH.Quaternion(), p = new TH.Vector3();
      rods.forEach(([i, j], k) => {
        rodIM.setMatrixAt(k, mx.compose(p.set(i * PITCH, j * PITCH, tip + HC / 2), q, sc.set(1, 1, HC)));
        const top = tip + HC, zEnd = ZT + 2.2; shaftIM.setMatrixAt(k, mx.compose(p.set(i * PITCH, j * PITCH, (top + zEnd) / 2), q, sc.set(1, 1, Math.max(0.01, zEnd - top))));
      });
      rodIM.instanceMatrix.needsUpdate = true; shaftIM.instanceMatrix.needsUpdate = true; S.invalidate();
    };
    S.add(root);
    return { root, setRods };
  }

  /* ================= 1. the core (3D) ================= */
  D['pwr-core'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const ins = v.ins / 100, ppm = v.ppm, C = core(ins, ppm); st.C = C;
      L.setText(st.cap1, T(tx`A pressurized-water reactor vessel with a quarter cut away: 193 fuel assemblies 3.66 m tall, the control-rod clusters above them, and their drive shafts rising through the head. The cut faces show the neutron flux \(\phi(r,z)\) (bright is high), with the rodded assemblies dark. Drag the gold handle on a drive shaft to move the rods.`, tx`4 分の 1 を切り取った加圧水型原子炉の圧力容器です。高さ 3.66 m の 193 体の燃料集合体、その上の制御棒クラスタ、そして上蓋を貫いて上へ伸びる駆動軸が見えます。切断面には中性子束 \(\phi(r,z)\)（明るいほど高い）を描き、制御棒の入った集合体は暗くしています。駆動軸の金色のハンドルをドラッグすると制御棒が動きます。`));
      L.setText(st.cap2, T(tx`Axial flux, scaled to an average of 1, against height in the core. The rods push the flux, and the power, down into the unrodded part.`, tx`平均を 1 とした軸方向の中性子束を、炉心の高さに対して描いています。制御棒は中性子束を、したがって出力を、制御棒の入っていない部分へ押し下げます。`));
      L.setText(st.cap3, T(tx`\(k_{\rm eff}\) against rod insertion at this boron concentration: the integral rod worth. Drag the point.`, tx`このホウ素濃度での、制御棒挿入量に対する \(k_{\rm eff}\) です。これが積分制御棒価値です。点をドラッグしてください。`));
      // axial flux, height vertical to match the vessel
      st.g2.replaceChildren();
      const fz = L.fig(st.g2, { x: [0, 2.8], y: [0, 3.66], aspect: 0.62, maxH: 260, xlabel: tx`\(\phi(z)/\bar\phi\)`, ylabel: T('height (m)', '高さ（m）') });
      if (ins > 0) fz.rect(0, C.tip / 100, 2.8, 3.66 - C.tip / 100, { c: 'muted', fo: 0.14, nostroke: true, layer: 'under' });
      const cos0 = core(0, ppm);
      fz.line(cos0.phi.map((q, i) => [q, cos0.zs[i] / 100]), { c: 'muted', w: 1.4, dash: '4 4' });
      fz.line(C.phi.map((q, i) => [q, C.zs[i] / 100]), { c: 'c2', w: 2.6 });
      if (ins > 0) { fz.hline(C.tip / 100, { c: 'ink', w: 1.2 }); fz.text(2.75, C.tip / 100, T('rod tips', '制御棒の先端'), { small: true, anchor: 'end', dy: ins > 0.9 ? -6 : 14, layer: 'main' }); }
      // integral worth
      st.g3.replaceChildren();
      if (!st.curve || st.curvePPM !== ppm) { st.curve = L.sample(0, 1, 41, (x) => [x * 100, core(x, ppm).k]); st.curvePPM = ppm; }
      const ks = st.curve.map((q) => q[1]), y0 = Math.min(0.995, Math.min(...ks) - 0.004), y1 = Math.max(1.005, Math.max(...ks) + 0.004);
      const fk = L.fig(st.g3, { x: [0, 100], y: [y0, y1], aspect: 0.55, maxH: 230, xlabel: T('rod insertion (%)', '制御棒挿入量（%）'), ylabel: tx`\(k_{\rm eff}\)` });
      fk.hline(1, { c: 'muted', dash: '4 4', w: 1.2 }); fk.line(st.curve, { c: 'c1', w: 2.4 });
      fk.handle(v.ins, C.k, { c: 'hl', axis: 'x', bounds: [0, 100, y0, y1], label: T('rod insertion', '制御棒挿入量'), onDrag: (x) => ctx.set('ins', clamp(Math.round(x), 0, 100)) });
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c2', label: T('axial flux with these rods', 'この制御棒位置での軸方向中性子束') }, { c: 'muted', dash: true, label: T('rods withdrawn (cosine)', '制御棒全引き抜き（余弦）') }, { c: 'c1', label: T(tx`\(k_{\rm eff}\) against insertion`, tx`挿入量に対する \(k_{\rm eff}\)`) }]);
      const rho = C.rho, pcm = rho * 1e5, crit = Math.abs(pcm) < 5, Tp = crit ? Infinity : period(rho);
      ctx.readout([
        { k: tx`\(k_{\rm eff}\)`, v: fmt(C.k, 5), tone: 'key' },
        { k: T(tx`reactivity \(\rho=1-1/k\)`, tx`反応度 \(\rho=1-1/k\)`), v: tx`\(${fmt(Math.abs(pcm) < 0.5 ? 0 : pcm, 0)}\ \mathrm{pcm}=${fmt(Math.abs(pcm) < 0.5 ? 0 : rho / BETA, 2)}\,\$\)`, tone: Math.abs(pcm) < 5 ? 'good' : rho > BETA ? 'warn' : undefined },
        { k: T('stable period', '安定ペリオド'), v: crit ? '∞' : tx`\(${fmt(Tp, Math.abs(Tp) < 10 ? 2 : 0)}\ \mathrm{s}\)`, tone: !crit && Tp > 0 && Tp < 20 ? 'warn' : undefined },
        { k: T('axial peaking factor', '軸方向ピーキング係数'), v: fmt(C.peak, 2) },
        { k: T('boron for criticality here', 'ここで臨界となるホウ素濃度'), v: tx`\(${fmt(critPPM(ins), 0)}\ \mathrm{ppm}\)` },
      ], crit
        ? T('Critical: each generation of neutrons exactly replaces itself, and the power holds steady at whatever level it has.', '臨界です。中性子の各世代がちょうど自分自身を置き換え、出力はその時の値のまま一定に保たれます。')
        : rho > BETA
          ? T('Above one dollar the reactor is critical on prompt neutrons alone, and the power would grow in milliseconds. In a real plant, limits on boron and rod withdrawal keep the reactivity far below this.', '1 ドルを超えると、原子炉は即発中性子だけで臨界になり、出力はミリ秒単位で増えます。実際のプラントでは、ホウ素濃度と制御棒の引き抜きの制限によって、反応度はこれよりはるかに低く保たれます。')
          : rho > 0
            ? T('Supercritical: the power grows on the stable period shown, set by the delayed neutrons. Insert the rods or add boron to bring k back to 1.', '超臨界です。出力は、遅発中性子が決める上の安定ペリオドで増えていきます。制御棒を挿入するかホウ素を加えて、k を 1 に戻してください。')
            : T('Subcritical: the chain reaction dies away, at best as fast as the longest-lived delayed-neutron precursors allow, a period near minus 80 seconds.', '未臨界です。連鎖反応は減衰していきますが、最も寿命の長い遅発中性子先行核が許す速さが限界で、ペリオドは約マイナス 80 秒に近づきます。'));
      const narrow = (ctx.host.clientWidth || 900) < 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: narrow ? 1.05 : 1.0, maxH: 640, camera: [14.5, -18, 9.5], target: [0, 0, 3.0], fov: 31,
        label: T('3D cutaway of a pressurized-water reactor vessel and core. Drag to rotate; drag the gold handle to move the control rods.', '加圧水型原子炉の圧力容器と炉心の 3D 断面模型。ドラッグで回転し、金色のハンドルをドラッグすると制御棒が動きます。'),
        init(S) {
          st.flat = false; st.pwr = buildPWR(S);
          const colour = (r, z, rodCol) => {
            const C2 = st.C, i = clamp(Math.round((z * 100) / (CORE.H / (CORE.N + 1))) - 1, 0, CORE.N - 1), q = (C2.phi[i] * J0((2.405 * r) / (CORE.R / 100))) / 2.6;
            const c = S.cmap.warm(clamp(q, 0, 1)).clone(); if (rodCol && z * 100 > C2.tip) c.lerp(new S.THREE.Color('#2b2f34'), 0.82); return c;
          };
          const memo = new Map(), mem = (key, f) => (memo.has(key) ? memo.get(key) : (memo.set(key, f()), memo.get(key)));
          const rodX = (x) => mem("x" + x, () => ASM.some(([i, j]) => j === 0 && i >= 1 && hasRod(i, j) && Math.abs(x - i * PITCH) < 0.075));
          const rodY = (y) => mem("y" + y, () => ASM.some(([i, j]) => i === 0 && j <= -1 && hasRod(i, j) && Math.abs(y - j * PITCH) < 0.075));
          const X1 = 7.5 * PITCH;
          st.face1 = S.surface((u, w) => [0.112 + u * (X1 - 0.112), -0.112, w * HC], { u: [0, 1], v: [0, 1], nu: 90, nv: 110, colour: (u, w) => colour(0.112 + u * (X1 - 0.112), w * HC, rodX(0.112 + u * (X1 - 0.112))), rough: 0.6 });
          st.face2 = S.surface((u, w) => [0.112, -0.112 - u * (X1 - 0.112), w * HC], { u: [0, 1], v: [0, 1], nu: 90, nv: 110, colour: (u, w) => colour(0.112 + u * (X1 - 0.112), w * HC, rodY(-0.112 - u * (X1 - 0.112))), rough: 0.6 });
          st.recolour = () => {
            st.face1.update((u, w) => [0.112 + u * (X1 - 0.112), -0.112, w * HC], (u, w) => colour(0.112 + u * (X1 - 0.112), w * HC, rodX(0.112 + u * (X1 - 0.112))));
            st.face2.update((u, w) => [0.112, -0.112 - u * (X1 - 0.112), w * HC], (u, w) => colour(0.112 + u * (X1 - 0.112), w * HC, rodY(-0.112 - u * (X1 - 0.112))));
          };
          const hx = 4 * PITCH;
          st.h = S.handle([hx, 0, 2 * HC + 0.3], { r: 0.16, plane: [[0, 1, 0], [hx, 0, 0]], onDrag: (q) => { const z = clamp(q.z, HC + 0.3, 2 * HC + 0.3), i2 = clamp(Math.round((2 - (z - 0.3) / HC) * 100), 0, 100); ctx.set('ins', i2); return [hx, 0, HC * (2 - i2 / 100) + 0.3]; } });
          S.label(T('control-rod drives', '制御棒駆動装置'), [-0.6, 1.0, 8.9], { small: true });
          S.label(T('fuel assemblies', '燃料集合体'), [0.15, -1.7, 3.9], { small: true });
          S.label(T('pressure vessel', '圧力容器'), [-1.6, -2.4, 5.6], { small: true });
          S.settle(3000);
        },
        update(S) {
          st.pwr.setRods(st.C.tip / 100); st.h.at([4 * PITCH, 0, st.C.tip / 100 + HC + 0.3]); st.recolour(); S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const g = L.fig(st.v3, { x: [-1.62, 1.62], y: [0, HC], equal: true, axes: false, grid: false, maxH: 380 });
          g.raster((x, y) => S0(x, y), { cmap: 'warm', res: 3 });
          function S0(x, y) { const i = clamp(Math.round((y * 100) / (CORE.H / (CORE.N + 1))) - 1, 0, CORE.N - 1); return clamp((st.C.phi[i] * J0((2.405 * Math.abs(x)) / 1.8)) / 2.6, 0, 1); }
          for (let i = -6; i <= 6; i += 2) g.rect(i * PITCH - 0.06, st.C.tip / 100, 0.12, HC - st.C.tip / 100, { c: 'ink', fill: true, fo: 0.8, nostroke: true });
          g.rect(-1.62, 0, 3.24, HC, { c: 'ink', w: 1.4 });
        },
      });
    },
  };

  /* ================= 2. point kinetics ================= */
  D['point-kinetics'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const rho = v.rho * 1e-5, Lam = v.Lam * 1e-6, R = response(rho, Lam), tEnd = 60;
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Power after a step of reactivity at \(t=0\), on a logarithmic scale. With delayed neutrons the power jumps promptly by \(\beta/(\beta-\rho)\), then grows or decays on a period of seconds or minutes. The dashed curve is the same reactor if every neutron were prompt.`, tx`\(t=0\) で反応度を階段状に加えたあとの出力を、対数目盛で描いています。遅発中性子があると、出力はまず \(\beta/(\beta-\rho)\) 倍に即座に跳び、そのあと秒から分の単位のペリオドで増加または減衰します。破線は、すべての中性子が即発だった場合の同じ原子炉です。`));
      const f = L.fig(c1, { x: [0, tEnd], y: [-1, 3], aspect: 0.7, maxH: 400, xlabel: T('time after the step (s)', '階段のあとの時間（s）'), ylabel: tx`\(P/P_0\)`, ticksY: [[-1, '0.1'], [0, '1'], [1, '10'], [2, '100'], [3, '1000']] });
      f.hline(0, { c: 'muted', w: 1 });
      if (rho < BETA) f.hline(Math.log10(BETA / (BETA - rho)), { c: 'c3', dash: '3 4', w: 1.2 });
      const lg = (x) => clamp(Math.log10(Math.max(x, 1e-9)), -1.2, 3.2);
      const curve = (t1) => L.sample(0, t1, 300, (t) => [t, lg(R.n(t))]);
      const prompt = (t1) => L.sample(0, t1, 300, (t) => [t, lg(Math.exp((rho * t) / Lam))]);
      const draw = (t1) => { f.clear('over'); f.line([[0, 0], ...prompt(t1)], { c: 'c2', w: 1.8, dash: '6 4', layer: 'over' }); f.line([[0, 0], ...curve(t1)], { c: 'c1', w: 2.6, layer: 'over' }); f.dot(t1, lg(R.n(t1)), { c: 'hl', r: 5 }); };
      draw(tEnd);
      L.h('p', 'lab-cap', c2, T(tx`Stable period against reactivity, from the inhour equation. Delayed neutrons hold it to tens of seconds until \(\rho\) approaches \(\beta=650\) pcm; prompt neutrons alone would give \(\Lambda/\rho\), hundredths of a second. Drag the point.`, tx`インアワー方程式から求めた、反応度に対する安定ペリオドです。遅発中性子は、\(\rho\) が \(\beta=650\) pcm に近づくまで、ペリオドを数十秒に保ちます。即発中性子だけなら \(\Lambda/\rho\) で、100 分の 1 秒程度になります。点をドラッグしてください。`));
      const g = L.fig(c2, { x: [0, 800], y: [-4, 4], aspect: 0.8, maxH: 380, xlabel: T(tx`reactivity \(\rho\) (pcm)`, tx`反応度 \(\rho\)（pcm）`), ylabel: T('period (s)', 'ペリオド（s）'), ticksY: [[-4, '10⁻⁴'], [-2, '0.01'], [0, '1'], [2, '100'], [4, '10⁴']] });
      g.vline(BETA * 1e5, { c: 'muted', dash: '4 4', w: 1.2 });
      g.text(BETA * 1e5, 3.6, T('prompt critical', '即発臨界'), { small: true, anchor: 'end', dx: -4, c: 'muted', layer: 'main' });
      g.line(L.sample(5, 800, 200, (x) => [x, clamp(Math.log10(period(x * 1e-5, Lam)), -4.2, 4.2)]), { c: 'c1', w: 2.6 });
      g.line(L.sample(5, 800, 120, (x) => [x, clamp(Math.log10(Lam / (x * 1e-5)), -4.2, 4.2)]), { c: 'c2', w: 1.8, dash: '6 4' });
      if (rho > 0) g.handle(v.rho, Math.log10(period(rho, Lam)), { c: 'hl', axis: 'x', bounds: [10, 800, -4, 4], label: T('reactivity', '反応度'), onDrag: (x) => ctx.set('rho', clamp(Math.round(x / 10) * 10, -1000, 800)) });
      L.legend(ctx.host, [{ c: 'c1', label: T('with delayed neutrons', '遅発中性子あり') }, { c: 'c2', dash: true, label: T('if all neutrons were prompt', 'すべて即発中性子だった場合') }, { c: 'c3', dash: true, label: T('prompt jump', '即発跳躍') }]);
      const Tp = 1 / R.omega;
      ctx.readout([
        { k: T('reactivity', '反応度'), v: tx`\(${fmt(v.rho, 0)}\ \mathrm{pcm}=${fmt(rho / BETA, 3)}\,\$\)` },
        { k: T(tx`prompt jump \(\beta/(\beta-\rho)\)`, tx`即発跳躍 \(\beta/(\beta-\rho)\)`), v: rho < BETA ? fmt(BETA / (BETA - rho), 3) : T('none: prompt critical', 'なし（即発臨界）') },
        { k: T('stable period', '安定ペリオド'), v: Math.abs(rho) < 1e-9 ? '∞' : tx`\(${fmt(Tp, Math.abs(Tp) < 1 ? 4 : 1)}\ \mathrm{s}\)`, tone: 'key' },
        { k: T('power after 10 s', '10 秒後の出力'), v: tx`\(${fmt(R.n(10), 3)}\,P_0\)` },
        { k: T(tx`prompt-only period \(\Lambda/\rho\)`, tx`即発中性子だけのペリオド \(\Lambda/\rho\)`), v: rho !== 0 ? tx`\(${fmt(Lam / rho, 4)}\ \mathrm{s}\)` : '∞' },
      ], rho >= BETA
        ? T('Prompt critical: the delayed neutrons no longer matter, the period is set by the neutron generation time, and no control system could follow it.', '即発臨界です。遅発中性子はもう効かず、ペリオドは中性子の世代時間で決まり、どんな制御系も追従できません。')
        : rho > 0
          ? T('Only 0.65% of fission neutrons are delayed, but they arrive seconds to a minute later, and that stretches the average generation from tens of microseconds to about a tenth of a second.', '核分裂中性子のうち遅発中性子は 0.65% だけですが、数秒から 1 分ほど遅れて現れるので、平均の世代時間は数十マイクロ秒から約 0.1 秒に引き延ばされます。')
          : T('After a negative step the power drops at once, then decays no faster than the longest-lived precursor group allows: a period that tends to about minus 80 seconds.', '負の階段のあと、出力は一度に下がり、その後は寿命の最も長い先行核群が許すより速くは減衰しません。ペリオドは約マイナス 80 秒に近づきます。'));
      ctx.state.anim = L.animator(ctx.host, (dt, t, lab) => { const t1 = Math.min(tEnd, t * 10); draw(Math.max(0.05, t1)); lab.textContent = T(`t = ${fmt(t1, 1)} s`, `t = ${fmt(t1, 1)} s`); return t1 < tEnd; }, { autoplay: false, once: true, initialT: 1e6, playLabel: T('Step the reactivity', '反応度を加える') });
    },
  };

  /* ================= 3. moderation and feedback ================= */
  D['moderation-feedback'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const Tm = v.Tm, Tf = v.Tf, ppm = v.ppm, Sx = state(Tm, Tf, ppm), rhoW = Sx.rhoW;
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`The six-factor formula against the number of hydrogen atoms per uranium atom. More water lets neutrons escape the uranium-238 resonances (\(p\) rises) but absorbs more of them (\(f\) falls). A PWR sits on the rising, undermoderated side, so hotter, thinner water lowers \(k\). Drag the gold point to change the water temperature.`, tx`ウラン原子 1 個あたりの水素原子の数に対して、6 因子公式を描いています。水が多いと、中性子はウラン 238 の共鳴を逃れやすくなります（\(p\) が上がる）が、水に吸収される中性子も増えます（\(f\) が下がる）。PWR は上り坂の減速不足側にあるので、水が熱く薄くなると \(k\) が下がります。金色の点をドラッグすると水温が変わります。`));
      const f = L.fig(c1, { x: [0, 16], y: [0.6, 1.6], aspect: 0.72, maxH: 400, xlabel: T(tx`hydrogen atoms per uranium atom \(N_H/N_U\)`, tx`ウラン原子 1 個あたりの水素原子の数 \(N_H/N_U\)`), ylabel: T('factor', '因子') });
      const at = (r) => lattice(r, Tf, ppm, rhoW);
      f.line(L.sample(0.5, 16, 200, (r) => [r, at(r).kinf]), { c: 'c1', w: 2.6 });
      f.line(L.sample(0.5, 16, 200, (r) => [r, at(r).p]), { c: 'c3', w: 1.8, dash: '6 4' });
      f.line(L.sample(0.5, 16, 200, (r) => [r, at(r).f]), { c: 'c2', w: 1.8, dash: '6 4' });
      let best = [0, 0]; for (let r = 0.5; r <= 16; r += 0.02) { const k = at(r).kinf; if (k > best[1]) best = [r, k]; }
      f.vline(best[0], { c: 'muted', dash: '3 4', w: 1 });
      f.text(best[0], 0.64, T('best moderation', '最適減速'), { small: true, dx: 4, anchor: 'start', c: 'muted', layer: 'main' });
      f.text(15.8, at(15.8).p, tx`\(p\)`, { small: true, anchor: 'end', dy: -6, layer: 'main' }); f.text(15.8, at(15.8).f, tx`\(f\)`, { small: true, anchor: 'end', dy: 14, layer: 'main' }); f.text(15.8, at(15.8).kinf, tx`\(k_\infty\)`, { small: true, anchor: 'end', dy: -6, layer: 'main' });
      const rOf = (t) => hPerU(water(t)), r330 = rOf(330), r280 = rOf(280);
      f.seg([r330, 0.62], [r280, 0.62], { c: 'hl', w: 4 });
      f.handle(Sx.r, Sx.kinf, { c: 'hl', axis: 'x', bounds: [r330, r280, 0.6, 1.6], label: T('water temperature', '水温'), onDrag: (x) => { let bt = 280, bd = 1e9; for (let t = 280; t <= 330; t++) { const d = Math.abs(rOf(t) - x); if (d < bd) { bd = d; bt = t; } } ctx.set('Tm', bt); } });
      L.h('p', 'lab-cap', c2, T(tx`Neutron energy, collision by collision, from 2 MeV at birth to thermal energy (0.025 eV). Hydrogen, as heavy as the neutron, can take all its energy in one collision and needs about 18 on average; carbon needs about 115. The straight lines are the averages \(\ln(E_0/E)/\xi\).`, tx`生まれたときの 2 MeV から熱エネルギー（0.025 eV）まで、衝突ごとの中性子のエネルギーです。中性子と同じ重さの水素は、1 回の衝突で全エネルギーを奪うこともでき、平均で約 18 回で足ります。炭素では約 115 回が必要です。直線は平均 \(\ln(E_0/E)/\xi\) です。`));
      const g = L.fig(c2, { x: [0, 120], y: [-2, 7], aspect: 0.78, maxH: 380, xlabel: T('collisions', '衝突回数'), ylabel: T('energy (eV)', 'エネルギー（eV）'), ticksY: [[-1, '0.1'], [1, '10'], [3, '10³'], [5, '10⁵'], [7, '10⁷']] });
      g.hline(Math.log10(0.025), { c: 'muted', dash: '4 4', w: 1 });
      const E0 = Math.log10(2e6);
      g.line([[0, E0], [Math.log(2e6 / 0.025) / XI(1), Math.log10(0.025)]], { c: 'c1', w: 1.2, op: 0.6, dash: '3 3' });
      g.line([[0, E0], [Math.log(2e6 / 0.025) / XI(12), Math.log10(0.025)]], { c: 'c2', w: 1.2, op: 0.6, dash: '3 3' });
      const hist = [[1, 11, 'c1'], [1, 23, 'c1'], [1, 37, 'c1'], [12, 5, 'c2']].map(([A, s, c]) => ({ c, E: slow(A, s) }));
      const draw = (n) => { g.clear('over'); for (const h of hist) { const pts = []; h.E.slice(0, Math.floor(n) + 1).forEach((e, i) => { if (i) pts.push([i, Math.log10(h.E[i - 1])]); pts.push([i, Math.log10(e)]); }); g.line(pts, { c: h.c, w: 2, layer: 'over' }); } };
      draw(400);
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`\(k_\infty\); neutrons in hydrogen`, tx`\(k_\infty\)、水素中の中性子`) }, { c: 'c3', dash: true, label: T(tx`resonance escape \(p\)`, tx`共鳴を逃れる確率 \(p\)`) }, { c: 'c2', dash: true, label: T(tx`thermal utilization \(f\); neutrons in carbon`, tx`熱中性子利用率 \(f\)、炭素中の中性子`) }]);
      const a = mtc(Tm, Tf, ppm), d = dtc(Tm, Tf, ppm);
      ctx.readout([
        { k: T('water density, H per U', '水の密度、U あたりの H'), v: tx`\(${fmt(rhoW, 0)}\ \mathrm{kg/m^3},\ ${fmt(Sx.r, 2)}\)` },
        { k: tx`\(\eta,\ \varepsilon,\ p,\ f\)`, v: tx`\(${fmt(Sx.eta, 3)},\ ${fmt(Sx.eps, 2)},\ ${fmt(Sx.p, 3)},\ ${fmt(Sx.f, 3)}\)` },
        { k: tx`\(k_\infty,\ P_{FNL}P_{TNL},\ k\)`, v: tx`\(${fmt(Sx.kinf, 4)},\ ${fmt(Sx.pf * Sx.pt, 4)},\ ${fmt(Sx.k, 4)}\)`, tone: 'key' },
        { k: T('moderator temperature coefficient', '減速材温度係数'), v: tx`\(${fmt(a, 1)}\ \mathrm{pcm/K}\)`, tone: a < 0 ? 'good' : 'warn' },
        { k: T('fuel (Doppler) temperature coefficient', '燃料（ドップラー）温度係数'), v: tx`\(${fmt(d, 2)}\ \mathrm{pcm/K}\)`, tone: d < 0 ? 'good' : 'warn' },
      ], T(`Both coefficients are negative: if the core heats up, k falls by itself. Boron in the water adds absorption that hotter, thinner water partly removes, so ${ppm > 1000 ? 'at this high concentration' : 'more boron'} makes the moderator coefficient less negative.`, `どちらの係数も負なので、炉心が熱くなると k はひとりでに下がります。水に溶けたホウ素は吸収を増やしますが、水が熱く薄くなるとその一部が取り除かれるので、${ppm > 1000 ? 'この高い濃度では' : 'ホウ素が多いほど'}減速材温度係数の負の値は小さくなります。`));
      ctx.state.anim = L.animator(ctx.host, (dt, t, lab) => { const n = t * 12; draw(n); lab.textContent = T(`${Math.floor(Math.min(n, 120))} collisions`, `衝突 ${Math.floor(Math.min(n, 120))} 回`); return n < 120; }, { autoplay: false, once: true, initialT: 1e6, playLabel: T('Slow the neutrons down', '中性子を減速させる') });
    },
  };

})();
