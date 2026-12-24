'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * H2+ in the LCAO approximation (atomic units: lengths in a0, energies in hartree), with the closed-form overlap S,
   * Coulomb integral J and resonance integral K of two hydrogen 1s orbitals a distance R apart.
   * Morse oscillators fitted to the spectroscopic constants omega_e and omega_e x_e of real molecules (Huber and Herzberg),
   * with the exact classical motion at each level energy.
   * Vibration-rotation band v = 0 -> 1 of a heteronuclear diatomic: term values with B_v = B_e - alpha_e (v + 1/2) and the
   * centrifugal constant D = 4 B_e^3 / omega_e^2, Boltzmann populations and Honl-London factors J + 1 (R) and J (P).
   */
  const A0 = 0.529177210903, EH = 27.211386246, C2 = 1.438776877, EVCM = 1.239841984e-4;
  const AMU = 1.66053906660e-27, HP = 6.62607015e-34, CL = 2.99792458e10;
  function lcao(R) {
    const e1 = Math.exp(-R), S = e1 * (1 + R + (R * R) / 3), J = (1 - (1 + R) * Math.exp(-2 * R)) / R, K = (1 + R) * e1;
    const dEb = 1 / R - (J + K) / (1 + S), dEa = 1 / R - (J - K) / (1 - S);
    return { S, J, K, dEb, dEa, Eb: -0.5 + dEb, Ea: -0.5 + dEa };
  }
  const phi1s = (r) => Math.exp(-r) / Math.sqrt(PI);
  function psi(x, y, z, R, anti) {
    const ra = Math.hypot(x + R / 2, y, z), rb = Math.hypot(x - R / 2, y, z), S = lcao(R).S;
    return anti ? (phi1s(ra) - phi1s(rb)) / Math.sqrt(2 * (1 - S)) : (phi1s(ra) + phi1s(rb)) / Math.sqrt(2 * (1 + S));
  }
  function bondMin() {   // golden-section search for the bonding minimum
    let a = 1, b = 5; const g = (Math.sqrt(5) - 1) / 2;
    for (let i = 0; i < 120; i++) { const c = b - g * (b - a), d = a + g * (b - a); if (lcao(c).dEb < lcao(d).dEb) b = d; else a = c; }
    const R = (a + b) / 2; return { R, De: -lcao(R).dEb };
  }
  function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  // points drawn from |psi|^2: propose from the mean of the two atomic densities (radius ~ Gamma(3, 1/2)), accept with
  // probability (phiA +- phiB)^2 / (2 (phiA^2 + phiB^2)), which is never above one
  function cloud(R, anti, n, seed = 7) {
    const u = rng(seed), P = [], sg = [];
    let tries = 0;
    while (P.length < n && tries < 40 * n) {
      tries++;
      const r = -(Math.log(u() + 1e-12) + Math.log(u() + 1e-12) + Math.log(u() + 1e-12)) / 2; if (r > 5.5) continue; const ct = 2 * u() - 1, st = Math.sqrt(1 - ct * ct), ph = TAU * u();
      const cx = u() < 0.5 ? -R / 2 : R / 2, x = cx + r * st * Math.cos(ph), y = r * st * Math.sin(ph), z = r * ct;
      const a = phi1s(Math.hypot(x + R / 2, y, z)), b = phi1s(Math.hypot(x - R / 2, y, z)), s = anti ? a - b : a + b;
      if (u() < (s * s) / (2 * (a * a + b * b))) { P.push([x, y, z]); sg.push(s >= 0 ? 1 : -1); }
    }
    return { P, sg, tries };
  }
  // spectroscopic constants in cm^-1, r_e in angstrom, atomic masses in u, D0 in eV (NIST / Huber and Herzberg)
  const MOL = [
    { key: 'H2', tex: tx`\mathrm{H_2}`, m1: 1.00782503207, m2: 1.00782503207, we: 4401.21, wexe: 121.34, Be: 60.853, ae: 3.062, re: 0.74144, D0: 4.478 },
    { key: 'HCl', tex: tx`\mathrm{H^{35}Cl}`, m1: 1.00782503207, m2: 34.96885268, we: 2990.946, wexe: 52.8186, Be: 10.5934, ae: 0.3072, re: 1.27455, D0: 4.434 },
    { key: 'CO', tex: tx`\mathrm{^{12}C^{16}O}`, m1: 12, m2: 15.99491462, we: 2169.81358, wexe: 13.28831, Be: 1.93128087, ae: 0.01750441, re: 1.128323, D0: 11.09 },
    { key: 'I2', tex: tx`\mathrm{^{127}I_2}`, m1: 126.904473, m2: 126.904473, we: 214.5, wexe: 0.614, Be: 0.03737, ae: 0.000114, re: 2.666, D0: 1.542 },
  ];
  const redMass = (m) => (m.m1 * m.m2) / (m.m1 + m.m2);
  function morse(m) {
    const mu = redMass(m) * AMU, DeCm = (m.we * m.we) / (4 * m.wexe), De = DeCm * EVCM, DeJ = DeCm * HP * CL;
    const w = TAU * CL * m.we, a = w * Math.sqrt(mu / (2 * DeJ)) * 1e-10;   // per angstrom
    const G = (v) => m.we * (v + 0.5) - m.wexe * (v + 0.5) ** 2;          // cm^-1 above the well bottom
    const vmax = Math.floor(m.we / (2 * m.wexe) - 0.5);
    const V = (r) => De * (1 - Math.exp(-a * (r - m.re))) ** 2;          // eV
    const turn = (E) => { const s = Math.sqrt(clamp(E / De, 0, 1 - 1e-12)); return [m.re - Math.log(1 + s) / a, m.re - Math.log(1 - s) / a]; };
    const period = (E) => TAU / (w * Math.sqrt(1 - E / De));             // seconds
    const rAt = (E, t) => { const l = clamp(E / De, 0, 1 - 1e-12); return m.re + Math.log((1 - Math.sqrt(l) * Math.cos(w * Math.sqrt(1 - l) * t)) / (1 - l)) / a; };
    const harm = (r) => 0.5 * (mu * w * w) * ((r - m.re) * 1e-10) ** 2 / 1.602176634e-19;
    return { mu, De, DeCm, a, w, G, vmax, V, turn, period, rAt, harm, D0: (DeCm - G(0)) * EVCM, dG: (v) => G(v + 1) - G(v) };
  }
  const ISO = { HCl: [{ m2: 34.96885268, ab: 0.7576, tex: tx`\mathrm{H^{35}Cl}` }, { m2: 36.96590259, ab: 0.2424, tex: tx`\mathrm{H^{37}Cl}` }], CO: [{ m2: 15.99491462, ab: 1, tex: tx`\mathrm{^{12}C^{16}O}` }] };
  function constants(m, m2) {   // isotopic scaling with rho = sqrt(mu / mu')
    const rho = Math.sqrt(redMass(m) / redMass({ m1: m.m1, m2 })), we = m.we * rho, wexe = m.wexe * rho ** 2, Be = m.Be * rho ** 2, ae = m.ae * rho ** 3;
    const Dc = (4 * Be ** 3) / we ** 2, B = (v) => Be - ae * (v + 0.5), F = (v, J) => B(v) * J * (J + 1) - Dc * (J * (J + 1)) ** 2;
    return { rho, we, wexe, Be, ae, Dc, B, F, nu0: we - 2 * wexe, mu: redMass({ m1: m.m1, m2 }) };
  }
  function rovib(m, Tk, Jmax = 60) {
    const lines = [], pops = [];
    (ISO[m.key] || [{ m2: m.m2, ab: 1, tex: m.tex }]).forEach((iso, k) => {
      const c = constants(m, iso.m2); let Q = 0;
      for (let J = 0; J <= Jmax; J++) Q += (2 * J + 1) * Math.exp((-C2 * c.F(0, J)) / Tk);
      for (let J = 0; J <= Jmax; J++) {
        const w = Math.exp((-C2 * c.F(0, J)) / Tk) / Q;
        if (k === 0) pops.push((2 * J + 1) * w);
        lines.push({ br: 'R', J, iso: k, nu: c.nu0 + c.F(1, J + 1) - c.F(0, J), I: iso.ab * (J + 1) * w });
        if (J >= 1) lines.push({ br: 'P', J, iso: k, nu: c.nu0 + c.F(1, J - 1) - c.F(0, J), I: iso.ab * J * w });
      }
    });
    return { lines, pops };
  }
  const Jpeak = (B, Tk) => Math.sqrt(Tk / (2 * C2 * B)) - 0.5;
  const bondLength = (B, mu) => Math.sqrt(HP / (8 * PI * PI * CL * mu * AMU * B)) * 1e10;   // angstrom
  const M = { A0, EH, C2, EVCM, lcao, psi, phi1s, bondMin, cloud, MOL, morse, constants, rovib, Jpeak, bondLength, redMass, ISO };
  (window.LabModels = window.LabModels || {})['molecular-physics'] = M;

  /* ================= 1. H2+ : bonding and antibonding orbitals (3D) ================= */
  const NPTS = 3000;
  function axisPanels(st, ctx, v) {
    const R = v.R, anti = Math.round(v.orb) === 1, E = lcao(R), bm = bondMin();
    st.g2.replaceChildren(); st.g3.replaceChildren();
    const f = L.fig(st.g2, { x: [-6, 6], y: [-0.75, 0.75], aspect: 0.62, maxH: 270, xlabel: T(tx`position along the axis \(x\) (\(a_0\))`, tx`軸に沿った位置 \(x\)（\(a_0\)）`), ylabel: tx`\(\psi\)` });
    f.hline(0, { c: 'muted', w: 1 });
    const pa = (x) => phi1s(Math.abs(x + R / 2)), pb = (x) => phi1s(Math.abs(x - R / 2));
    f.line(L.sample(-6, 6, 400, (x) => [x, pa(x)]), { c: 'muted', w: 1.3, dash: '4 3' });
    f.line(L.sample(-6, 6, 400, (x) => [x, anti ? -pb(x) : pb(x)]), { c: 'muted', w: 1.3, dash: '4 3' });
    const ps = L.sample(-6, 6, 600, (x) => [x, psi(x, 0, 0, R, anti)]);
    f.area(ps, { c: anti ? 'c2' : 'c1', fo: 0.14, base: 0 }); f.line(ps, { c: anti ? 'c2' : 'c1', w: 2.4 });
    for (const s of [-1, 1]) f.dot((s * R) / 2, 0, { c: 'ink', r: 4.5 });
    f.text(-R / 2, 0, 'A', { small: true, dy: 16, layer: 'main' }); f.text(R / 2, 0, 'B', { small: true, dy: 16, layer: 'main' });
    const g = L.fig(st.g3, { x: [0, 8], y: [-0.12, 0.3], aspect: 0.62, maxH: 270, xlabel: T(tx`separation \(R\) (\(a_0\))`, tx`核間距離 \(R\)（\(a_0\)）`), ylabel: tx`\(\Delta E\) (\(E_h\))` });
    g.hline(0, { c: 'muted', w: 1 });
    g.line(L.sample(0.95, 8, 300, (r) => [r, Math.min(0.32, lcao(r).dEb)]), { c: 'c1', w: 2.4 });
    g.line(L.sample(0.95, 8, 300, (r) => [r, Math.min(0.32, lcao(r).dEa)]), { c: 'c2', w: 2.4 });
    g.vline(bm.R, { c: 'c1', dash: '4 4', w: 1 });
    g.dot(2.0, -0.1026, { c: 'c3', r: 5, hollow: true });
    g.text(2.0, -0.1026, T('exact', '厳密解'), { small: true, dx: 8, dy: 4, anchor: 'start', layer: 'main' });
    g.handle(R, anti ? Math.min(0.3, E.dEa) : E.dEb, { c: 'hl', axis: 'x', bounds: [0.6, 7, -1, 1], label: T('separation', '核間距離'), onDrag: (x) => ctx.set('R', clamp(Math.round(x * 20) / 20, 0.6, 7)) });
  }
  /* The nearest camera that looks along -dir and keeps every point of pts inside a box of the frame, in normalized
     device coordinates [left, right, bottom, top]; it becomes the Reset view too. With `live` the reader's own
     direction is kept (and nothing moves once the reader has zoomed). */
  const frame = (S, pts, dir, box = [-0.86, 0.86, -0.78, 0.82], live = false) => {
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); };
    const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], cam = S.camera, C = S.controls;
    const cur = [0, 1, 2].map((i) => cam.position.getComponent(i) - C.target.getComponent(i)), zoomed = S._fitD && Math.abs(Math.hypot(...cur) / S._fitD - 1) > 0.01;
    const ty = Math.tan((cam.fov * Math.PI) / 360), tw = (ty * (S.canvas.clientWidth || 5)) / (S.canvas.clientHeight || 4);
    if (S.canvas.clientHeight) { cam.aspect = S.canvas.clientWidth / S.canvas.clientHeight; cam.updateProjectionMatrix(); }
    const fit = (d, keep) => {
      const f = nrm(d.map((x) => -x)), r = nrm(crs(f, [0, 0, 1])), u = crs(r, f), q = pts.map((p) => [dot(p, r), dot(p, u), dot(p, f)]);
      const side = (k, lo, hi, t) => { let A = -Infinity, B = Infinity; for (const p of q) { A = Math.max(A, p[k] - hi * t * p[2]); B = Math.min(B, p[k] - lo * t * p[2]); } return { cz: (B - A) / ((hi - lo) * t), at: (z) => (A + hi * t * z + B + lo * t * z) / 2 }; };
      const X = side(0, box[0], box[1], tw), Y = side(1, box[2], box[3], ty), cz = Math.min(X.cz, Y.cz), cx = X.at(cz), cy = Y.at(cz), zs = q.map((p) => p[2]);
      const mid = (Math.min(...zs) + Math.max(...zs)) / 2, D = mid - cz, at = (z) => [0, 1, 2].map((i) => cx * r[i] + cy * u[i] + z * f[i]);
      C.minDistance = D * 0.35; C.maxDistance = D * 2.4; S._fitD = D; S.look(at(cz), at(mid), keep); cam.updateMatrixWorld();
    };
    const own = live && S._fitD, pos = cam.position.clone(), tgt = C.target.clone();
    fit(dir, true);
    if (own) { if (zoomed) S.look(pos, tgt); else fit(cur, false); }
    for (const t of [400, 1500, 4000]) setTimeout(() => S.invalidate(), t);      // labels are placed before each drawing: draw again once the view has settled
  };
  // the point level with the subject that appears at (nx, ny) of the present view: where a label can stand clear of the figure
  const spot = (S, nx, ny) => {
    const cam = S.camera, t = S.controls.target; cam.updateMatrixWorld(); const d = t.clone().project(cam).z, p = new S.THREE.Vector3(nx, ny, d).unproject(cam); return [p.x, p.y, p.z];
  };

  D['mol-h2plus'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx; st.v = v;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap2 = L.h('p', 'lab-cap', st.c1); st.g2 = L.h('div', '', st.c1);
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const R = v.R, anti = Math.round(v.orb) === 1, E = lcao(R), bm = bondMin();
      L.setText(st.cap1, T(tx`The electron of \(\mathrm{H_2^+}\) drawn as ${NPTS} sample positions from \(|\psi|^2\), colored by the sign of \(\psi\). The two protons are the steel and gold spheres, drawn far larger than life. Drag the gold proton along the axis to change the separation \(R\). In the bonding orbital the cloud fills the space between the nuclei; in the antibonding orbital a nodal plane cuts it in two and the lobes have opposite signs.`, tx`\(\mathrm{H_2^+}\) の電子を、\(|\psi|^2\) から抜き出した ${NPTS} 個の位置として描き、\(\psi\) の符号で色分けしています。鋼色と金色の球が 2 つの陽子で、実際よりはるかに大きく描いています。金色の陽子を軸に沿ってドラッグすると、核間距離 \(R\) が変わります。結合性軌道では電子雲が原子核の間を満たし、反結合性軌道では節面が電子雲を 2 つに切り分け、2 つのローブは逆の符号をもちます。`));
      L.setText(st.cap2, T(tx`The wavefunction along the internuclear axis. Dashed: the two hydrogen 1s orbitals; solid: their normalized ${anti ? 'difference' : 'sum'}. ${anti ? 'Subtracting them forces a zero half-way between the nuclei.' : 'Adding them piles amplitude up between the nuclei.'}`, tx`核間軸に沿った波動関数です。破線は 2 つの水素の 1s 軌道、実線はその${anti ? '差' : '和'}を規格化したものです。${anti ? '引き算をすると、原子核の中間で必ず 0 になります。' : '足し合わせると、原子核の間で振幅が積み上がります。'}`));
      L.setText(st.cap3, T(tx`The energy \(\Delta E=E-E_{1s}\) against separation, measured from a hydrogen atom and a far-away proton, including the repulsion \(1/R\) of the nuclei. Blue: bonding, a well at \(R=${fmt(bm.R, 2)}\,a_0\). Orange: antibonding, repulsive everywhere. The hollow dot is the exact minimum of \(\mathrm{H_2^+}\). Drag the gold point to change \(R\).`, tx`エネルギー \(\Delta E=E-E_{1s}\) を核間距離に対して描いたものです。水素原子と遠くの陽子の状態を基準にし、原子核どうしの反発 \(1/R\) を含めています。青は結合性で、\(R=${fmt(bm.R, 2)}\,a_0\) に谷があります。オレンジは反結合性で、どこでも反発的です。白抜きの点は \(\mathrm{H_2^+}\) の厳密な最小点です。金色の点をドラッグすると \(R\) が変わります。`));
      axisPanels(st, ctx, v);
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T(tx`bonding \(\sigma_g\)`, tx`結合性 \(\sigma_g\)`) }, { c: 'c2', label: T(tx`antibonding \(\sigma_u^*\)`, tx`反結合性 \(\sigma_u^*\)`) }, { c: 'muted', dash: true, label: T('hydrogen 1s orbitals', '水素の 1s 軌道') }]);
      const dE = anti ? E.dEa : E.dEb;
      ctx.readout([
        { k: T(tx`separation \(R\)`, tx`核間距離 \(R\)`), v: tx`\(${fmt(R, 2)}\,a_0=${fmt(R * A0, 3)}\ \mathring{\mathrm A}\)` },
        { k: T(tx`overlap \(S\)`, tx`重なり積分 \(S\)`), v: fmt(E.S, 4) },
        { k: T(tx`Coulomb and resonance integrals \(J\), \(K\)`, tx`クーロン積分と共鳴積分 \(J\)、\(K\)`), v: tx`\(${fmt(E.J, 4)},\ ${fmt(E.K, 4)}\ E_h\)` },
        { k: T(tx`energy \(E-E_{1s}\)`, tx`エネルギー \(E-E_{1s}\)`), v: tx`\(${fmt(dE, 4)}\ E_h=${fmt(dE * EH, 3)}\ \mathrm{eV}\)`, tone: 'key' },
        { k: T('bonding minimum (LCAO)', '結合の最小点（LCAO）'), v: tx`\(${fmt(bm.R * A0, 3)}\ \mathring{\mathrm A},\ D_e=${fmt(bm.De * EH, 2)}\ \mathrm{eV}\)` },
      ], anti
        ? T(tx`The antibonding orbital raises the energy more than the bonding one lowers it, because its denominator is \(1-S\). An electron excited into it pulls the molecule apart.`, tx`反結合性軌道は、結合性軌道がエネルギーを下げる以上にエネルギーを上げます。分母が \(1-S\) だからです。電子がこの軌道に励起されると、分子は引き離されます。`)
        : R < bm.R - 0.3
          ? T('Pushed closer than the minimum, the repulsion of the two protons wins.', '最小点より近づけると、2 つの陽子の反発が勝ちます。')
          : T('One shared electron is enough for a bond: the energy dips below that of a separate atom and proton. The simple sum of two atomic orbitals gets the depth about two thirds right; the exact molecule binds by 2.79 eV at 1.06 Å.', '共有された電子 1 個だけで結合ができます。エネルギーは、離れた原子と陽子の場合より低くなります。原子軌道 2 つの単純な和は、谷の深さを約 3 分の 2 まで正しく与えます。厳密な分子は 1.06 Å で 2.79 eV の結合エネルギーをもちます。'));
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.85 : 0.5, maxH: 520, camera: [2.6, -14, 4.2], target: [0, 0, 0], fov: 26,
        label: T('3D electron cloud of the hydrogen molecular ion. Drag to rotate; drag the gold proton to change the bond length.', '水素分子イオンの 3D 電子雲。ドラッグで回転でき、金色の陽子をドラッグすると結合距離が変わります。'),
        init(S) {
          st.flat = false; st.fk = null;
          st.pts = S.points([[0, 0, 0]], { max: NPTS, r: 0.04, colours: [S.colour('c1')], rough: 0.5, coat: 0.2 }); st.pts.castShadow = false;
          st.pA = S.sphere([-1.25, 0, 0], 0.26, { c: '#c9ced4', metal: 0.95, rough: 0.2, coat: 0.4 });
          S.canvas.addEventListener('pointerup', () => setTimeout(() => { if (st.refit) st.ctx.redraw(); }, 0));   // refit the view once a drag ends
          st.axis = S.lines([[[-7.5, 0, 0], [7.5, 0, 0]]], { c: 'muted', opacity: 0.55 });
          st.node = S.disc([0, 0, 0], [1, 0, 0], 3.4, { c: 'c2', opacity: 0.16 }); st.node.castShadow = false;
          st.hB = S.handle([1.25, 0, 0], { c: 'hl', r: 0.26, plane: [[0, 0, 1], [0, 0, 0]], onDrag: (p) => {
            const Rn = clamp(Math.round(Math.max(0.6, 2 * p.x) * 20) / 20, 0.6, 7); st.ctx.set('R', Rn); return [Rn / 2, 0, 0];
          } });
          st.lab = { A: S.label(T('proton', '陽子'), [0, 0, 0], { align: 'middle', dy: 8, to: [0, 0, 0] }), B: S.label(T('proton (drag)', '陽子（ドラッグ）'), [0, 0, 0], { align: 'middle', dy: 8, to: [0, 0, 0] }), node: S.label(T('nodal plane', '節面'), [0, 0, 0], { align: 'middle', dy: 8, to: [0, 0, 0] }) };
          st.key = '';
        },
        update(S) {
          const vv = st.v, Rv = vv.R, an = Math.round(vv.orb) === 1, key = Rv.toFixed(3) + (an ? 'a' : 'b');
          if (key !== st.key) {
            st.key = key;
            const c = cloud(Rv, an, NPTS), cp = S.colour('c1'), cn = S.colour('c2');
            st.pts.update(c.P, c.sg.map((s) => (s > 0 ? cp : cn)));
          }
          st.pA.at([-Rv / 2, 0, 0]); st.hB.at([Rv / 2, 0, 0]);
          st.node.visible = an; st.lab.node.show(an);
          const fk = Rv.toFixed(3), drag = S.wrap.classList.contains('is-dragging');
          if (st.fk !== fk && !drag) { const w = Rv / 2 + 3.6, h = 3.0, P = []; for (const x of [-w, w]) for (const y of [-1.6, 1.6]) for (const z of [-1.6, 1.6]) P.push([x, y, z]); for (const y of [-h, h]) P.push([0, y, 0], [0, 0, y]); frame(S, P, [2.6, -14, 4.2], [-0.95, 0.95, -0.9, 0.9], st.fk !== null); st.fk = fk; }
          st.refit = drag;
          S.camera.updateMatrixWorld();
          const beside = (it, q, dx, ny) => { const n = new S.THREE.Vector3(...q).project(S.camera); it.set(spot(S, clamp(n.x + dx, -0.85, 0.85), ny)).point(q); };
          const ny = (S.canvas.clientWidth || 900) < 560 ? 0.66 : 0.84; beside(st.lab.A, [-Rv / 2, 0, 0.1], -0.16, ny); beside(st.lab.B, [Rv / 2, 0, 0.1], 0.16, ny); beside(st.lab.node, [0, 0, -2.4], 0, -0.9);
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const f2 = L.fig(st.v3, { x: [-7, 7], y: [-3.6, 3.6], equal: true, axes: false, grid: false, maxH: 340 });
          const pm = Math.abs(psi(-R / 2, 0, 0, R, anti)) || 1;
          f2.raster((x, y) => { const p = psi(x, y, 0, R, anti) / pm; return Math.sign(p) * Math.min(1, p * p); }, { cmap: 'div', res: 4 });
          f2.dot(-R / 2, 0, { c: 'ink', r: 5 });
          f2.handle(R / 2, 0, { c: 'hl', axis: 'x', bounds: [0.3, 3.5, -1, 1], label: T('proton B', '陽子 B'), onDrag: (x) => ctx.set('R', clamp(Math.round(2 * x * 20) / 20, 0.6, 7)) });
        },
      });
    },
  };

  /* ================= 2. the Morse oscillator ================= */
  const WIN = [[0.25, 2.6], [0.6, 3.4], [0.75, 2.9], [2.2, 5.6]];   // r windows (angstrom) for H2, HCl, CO, I2
  D['mol-morse'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const k = Math.round(v.mol), m = MOL[k], O = morse(m), vv = Math.min(Math.round(v.v), O.vmax);
      const Ev = O.G(vv) * EVCM, tp = O.turn(Ev), per = O.period(Ev), [r0, r1] = WIN[k];
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`The Morse potential of \(${m.tex}\) fitted to its measured \(\omega_e\) and \(\omega_ex_e\), with every bound vibrational level drawn between its classical turning points. The dashed parabola is the harmonic approximation with the same curvature at the bottom. Drag the gold level up and down; Play runs the exact classical vibration at that energy (the atoms are the two dots above).`, tx`\(${m.tex}\) のモース・ポテンシャルを、測定された \(\omega_e\) と \(\omega_ex_e\) に合わせて描き、束縛された振動準位をすべて古典的な折り返し点の間に引いています。破線の放物線は、底で同じ曲率をもつ調和近似です。金色の準位を上下にドラッグしてください。再生すると、そのエネルギーでの厳密な古典的振動が動きます（上の 2 つの点が原子です）。`));
      const ymax = O.De * 1.18;
      const f = L.fig(c1, { x: [r0, r1], y: [-0.04 * O.De, ymax], aspect: 0.82, maxH: 470, xlabel: T(tx`bond length \(r\) (Å)`, tx`結合距離 \(r\)（Å）`), ylabel: T(tx`\(E\) (eV)`, tx`\(E\)（eV）`) });
      f.hline(O.De, { c: 'muted', dash: '6 4', w: 1.2 });
      f.text(r1, O.De, T('dissociation', '解離'), { small: true, anchor: 'end', dy: -6, layer: 'main' });
      f.line(L.sample(r0, r1, 300, (r) => [r, Math.min(ymax * 1.05, O.harm(r))]), { c: 'c3', w: 1.6, dash: '5 4' });
      f.line(L.sample(Math.max(r0, m.re - Math.log(1 + Math.sqrt(1.2)) / O.a), r1, 400, (r) => [r, Math.min(ymax * 1.05, O.V(r))]), { c: 'c1', w: 2.6 });
      const step = O.vmax > 60 ? Math.ceil(O.vmax / 40) : 1;
      for (let i = 0; i <= O.vmax; i += step) { const E = O.G(i) * EVCM, t = O.turn(E); f.seg([t[0], E], [Math.min(r1, t[1]), E], { c: 'muted', w: i === vv ? 0 : 1, op: 0.8, layer: 'under' }); }
      f.seg([tp[0], Ev], [Math.min(r1, tp[1]), Ev], { c: 'hl', w: 3 });
      f.text(Math.min(r1, tp[1]), Ev, tx`\(v=${vv}\)`, { small: true, anchor: tp[1] > r1 - 0.25 ? 'end' : 'start', dx: tp[1] > r1 - 0.25 ? -4 : 10, dy: -7, layer: 'main' });
      f.handle(Math.min(r1 - 0.02, (tp[0] + Math.min(r1, tp[1])) / 2), Ev, { c: 'hl', axis: 'y', bounds: [r0, r1, 0, O.De], label: T('level', '準位'), onDrag: (x, y) => {
        let best = 0, bd = Infinity; for (let i = 0; i <= O.vmax; i++) { const d = Math.abs(O.G(i) * EVCM - y); if (d < bd) { bd = d; best = i; } } ctx.set('v', best);
      } });
      L.h('p', 'lab-cap', c2, T(tx`The level spacing \(\Delta G_{v+1/2}=G(v+1)-G(v)\), the photon energy of each one-quantum step. For a Morse oscillator it falls on a straight line, \(\omega_e-2\omega_ex_e(v+1)\), and reaches zero at the last bound level: adding up the steps gives the dissociation energy \(D_0\) (a Birge–Sponer plot).`, tx`準位の間隔 \(\Delta G_{v+1/2}=G(v+1)-G(v)\) で、1 量子ずつの遷移の光子エネルギーです。モース振動子では、これが直線 \(\omega_e-2\omega_ex_e(v+1)\) に乗り、最後の束縛準位で 0 になります。段差を足し合わせると解離エネルギー \(D_0\) が得られます（バージ＝スポナーのプロット）。`));
      const g = L.fig(c2, { x: [0, O.vmax + 1], y: [0, m.we * 1.05], aspect: 0.62, maxH: 280, xlabel: tx`\(v\)`, ylabel: tx`\(\Delta G\) (\(\mathrm{cm^{-1}}\))` });
      const pts = L.seq(O.vmax, (i) => [i + 0.5, O.dG(i)]);
      g.area([[0, m.we - m.wexe], ...pts, [O.vmax + 1, Math.max(0, O.dG(O.vmax))]], { c: 'c1', fo: 0.14, base: 0 });
      g.line([[0, m.we - m.wexe], [m.we / (2 * m.wexe) - 0.5, 0]], { c: 'c1', w: 1.4, dash: '4 3' });
      if (O.vmax <= 60) pts.forEach(([x, y]) => g.dot(x, y, { c: 'c1', r: 2.6 }));
      g.hline(m.we, { c: 'c3', dash: '5 4', w: 1.3 });
      g.text(O.vmax + 1, m.we, T('harmonic', '調和振動子'), { small: true, anchor: 'end', dy: 14, layer: 'main' });
      if (vv < O.vmax) g.dot(vv + 0.5, O.dG(vv), { c: 'hl', r: 5.5 });
      L.h('p', 'lab-cap', c2, T(tx`Above the well, the two atoms at the current bond length, drawn at 0.4 times the scale of the axis about their center of mass. The vibration is lopsided: the atoms linger at the stretched end, where the potential is shallow.`, tx`井戸の上の 2 つの点は、現在の結合距離での原子で、重心のまわりに横軸の 0.4 倍の縮尺で描いています。振動は非対称で、ポテンシャルが浅い、伸びた側で原子がゆっくりになります。`));
      L.legend(ctx.host, [{ c: 'c1', label: T('Morse potential; level spacing', 'モース・ポテンシャル、準位の間隔') }, { c: 'c3', dash: true, label: T('harmonic approximation', '調和近似') }, { c: 'hl', label: T('selected level', '選んだ準位') }]);
      const yA = O.De * 1.1, xc = r0 + 0.55 * (r1 - r0), drawAtoms = (r) => { f.clear('over'); const xa = xc - 0.4 * r * (m.m2 / (m.m1 + m.m2)), xb = xc + 0.4 * r * (m.m1 / (m.m1 + m.m2)); f.seg([xa, yA], [xb, yA], { c: 'muted', w: 2, layer: 'over' }); f.dot(xa, yA, { c: 'ink', r: 4 + 2.5 * Math.cbrt(m.m1 / 10), layer: 'over' }); f.dot(xb, yA, { c: 'ink', r: 4 + 2.5 * Math.cbrt(m.m2 / 10), layer: 'over' }); f.dot(r, Ev, { c: 'hl', r: 4.5, layer: 'over' }); };
      drawAtoms(tp[0]);
      ctx.readout([
        { k: T(tx`well depth \(D_e=\omega_e^2/4\omega_ex_e\)`, tx`井戸の深さ \(D_e=\omega_e^2/4\omega_ex_e\)`), v: tx`\(${fmt(O.DeCm, 0)}\ \mathrm{cm^{-1}}=${fmt(O.De, 3)}\ \mathrm{eV}\)` },
        { k: T(tx`range parameter \(a\)`, tx`範囲パラメータ \(a\)`), v: tx`\(${fmt(O.a, 3)}\ \mathring{\mathrm A}^{-1}\)` },
        { k: T(tx`level \(G(v)\)`, tx`準位 \(G(v)\)`), v: tx`\(${fmt(O.G(vv), 1)}\ \mathrm{cm^{-1}}=${fmt(Ev, 4)}\ \mathrm{eV}\)`, tone: 'key' },
        { k: T('turning points', '折り返し点'), v: T(tx`\(${fmt(tp[0], 3)}\) to \(${fmt(tp[1], 3)}\) Å`, tx`\(${fmt(tp[0], 3)}\) から \(${fmt(tp[1], 3)}\) Å`) },
        { k: T('classical period', '古典的な周期'), v: tx`\(${fmt(per * 1e15, 2)}\ \mathrm{fs}\)` },
        { k: T(tx`bound levels; \(D_0\) Morse, measured`, tx`束縛準位の数、\(D_0\)（モース、実測）`), v: tx`\(${O.vmax + 1};\ ${fmt(O.D0, 2)},\ ${fmt(m.D0, 2)}\ \mathrm{eV}\)` },
      ], T(tx`The spacing shrinks by \(2\omega_ex_e=${fmt(2 * m.wexe, 1)}\ \mathrm{cm^{-1}}\) per level, so overtones fall short of whole multiples of the fundamental. A Morse fit to the two lowest constants ${O.D0 > m.D0 * 1.08 ? 'overestimates' : 'roughly matches'} the measured dissociation energy: the true potential flattens out differently near the top.`, tx`間隔は準位ごとに \(2\omega_ex_e=${fmt(2 * m.wexe, 1)}\ \mathrm{cm^{-1}}\) ずつ縮むので、倍音は基音のちょうど整数倍より低くなります。最も低い 2 つの定数に合わせたモース関数は、実測の解離エネルギーを${O.D0 > m.D0 * 1.08 ? '過大に見積もります' : 'おおむね再現します'}。本当のポテンシャルは、頂上付近で違う形で平らになるからです。`));
      st.anim = L.animator(ctx.host, (dt, t, lab) => { drawAtoms(O.rAt(Ev, (t / 2) * per)); lab.textContent = T('one vibration every 2 s; real period ' + fmt(per * 1e15, 1) + ' fs', '2 秒で 1 回の振動、実際の周期は ' + fmt(per * 1e15, 1) + ' fs'); }, { autoplay: false, initialT: 0 });
    },
  };

  /* ================= 3. the vibration-rotation band ================= */
  const SPEC = [MOL[1], MOL[2]];
  D['mol-rovib'] = {
    render(ctx, v) {
      const k = Math.round(v.mol), m = SPEC[k], Tk = v.T, S = rovib(m, Tk), c0 = constants(m, m.m2), iso = ISO[m.key];
      const B0 = c0.B(0), B1 = c0.B(1), jp = Jpeak(B0, Tk);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`The fundamental absorption band of ${m.key === 'HCl' ? tx`hydrogen chloride (\(\mathrm{H^{35}Cl}\) blue, \(\mathrm{H^{37}Cl}\) teal, in their natural 3 : 1 ratio)` : tx`carbon monoxide`} at ${fmt(Tk, 0)} K. Each line is one jump \(v=0\to1\) with \(\Delta J=+1\) (R branch, right) or \(\Delta J=-1\) (P branch, left). There is no line at the band origin \(\nu_0\), because \(\Delta J=0\) is forbidden; the lines crowd together in R and spread apart in P because the bond is longer, and \(B\) smaller, in \(v=1\).`, tx`${Tk.toFixed(0)} K での${m.key === 'HCl' ? tx`塩化水素（\(\mathrm{H^{35}Cl}\) は青、\(\mathrm{H^{37}Cl}\) は青緑で、天然の 3 : 1 の比）` : '一酸化炭素'}の基本吸収帯です。各線は \(v=0\to1\) の 1 回の遷移で、\(\Delta J=+1\)（R 枝、右）か \(\Delta J=-1\)（P 枝、左）です。\(\Delta J=0\) は禁制なので、バンド原点 \(\nu_0\) には線がありません。\(v=1\) では結合が長く \(B\) が小さいので、R 枝では線が詰まり、P 枝では広がります。`));
      const lo = m.key === 'HCl' ? 2580 : 2020, hi = m.key === 'HCl' ? 3120 : 2280;
      const Imax = Math.max(...S.lines.map((l) => l.I));
      const f = L.fig(c1, { x: [lo, hi], y: [0, 1.15], aspect: 0.55, maxH: 320, xlabel: T(tx`wavenumber \(\tilde\nu\) (\(\mathrm{cm^{-1}}\))`, tx`波数 \(\tilde\nu\)（\(\mathrm{cm^{-1}}\)）`), ylabel: T('relative absorption', '相対的な吸収') });
      const cols = ['c1', 'c3'];
      for (const l of S.lines) if (l.nu > lo && l.nu < hi && l.I > 1e-4 * Imax) f.seg([l.nu, 0], [l.nu, l.I / Imax], { c: cols[l.iso], w: l.iso ? 1.4 : 2 });
      f.vline(c0.nu0, { c: 'muted', dash: '4 4', w: 1 });
      f.text(c0.nu0, 1.07, tx`\(\nu_0\)`, { small: true, layer: 'main' });
      f.text(c0.nu0 - 0.03 * (hi - lo), 1.07, T('P branch', 'P 枝'), { small: true, anchor: 'end', layer: 'main' }); f.text(c0.nu0 + 0.03 * (hi - lo), 1.07, T('R branch', 'R 枝'), { small: true, anchor: 'start', layer: 'main' });
      const big = S.lines.filter((l) => l.iso === 0).reduce((a, l) => (l.I > a.I ? l : a));
      f.hover((x) => { const near = S.lines.filter((l) => l.iso === 0).reduce((a, l) => (Math.abs(l.nu - x) < Math.abs(a.nu - x) ? l : a)); return { x: near.nu, text: `${near.br}(${near.J}) ${fmt(near.nu, 2)} cm⁻¹` }; });
      L.h('p', 'lab-cap', c1, T(tx`A close-up ${fmt(16, 0)} \(\mathrm{cm^{-1}}\) wide around the strongest line, ${big.br}(${big.J}).${m.key === 'HCl' ? tx` Every line is a doublet: the heavier chlorine isotope vibrates more slowly and sits about \(2\ \mathrm{cm^{-1}}\) lower.` : ''}`, tx`最も強い線 ${big.br}(${big.J}) のまわり、幅 ${fmt(16, 0)} \(\mathrm{cm^{-1}}\) の拡大図です。${m.key === 'HCl' ? tx`どの線も二重線です。重い方の塩素同位体はゆっくり振動し、約 \(2\ \mathrm{cm^{-1}}\) 低い位置にきます。` : ''}`));
      const z = L.fig(c1, { x: [big.nu - 10, big.nu + 6], y: [0, 1.1], aspect: 0.3, maxH: 150, xlabel: T(tx`\(\tilde\nu\) (\(\mathrm{cm^{-1}}\))`, tx`\(\tilde\nu\)（\(\mathrm{cm^{-1}}\)）`) });
      for (const l of S.lines) if (l.nu > big.nu - 10 && l.nu < big.nu + 6) { const sh = L.sample(l.nu - 0.6, l.nu + 0.6, 40, (x) => [x, (l.I / big.I) * Math.exp(-(((x - l.nu) / 0.12) ** 2))]); z.area(sh, { c: cols[l.iso], fo: 0.25, base: 0 }); z.line(sh, { c: cols[l.iso], w: 1.6 }); }
      L.h('p', 'lab-cap', c2, T(tx`How the molecules are shared among the rotational levels of \(v=0\): degeneracy \(2J+1\) times the Boltzmann factor. The peak sets which lines are strongest. Drag the gold peak to change the temperature.`, tx`\(v=0\) の回転準位に分子がどう分布しているかを表します。縮退度 \(2J+1\) とボルツマン因子の積です。ピークの位置で、どの線が最も強くなるかが決まります。金色のピークをドラッグすると温度が変わります。`));
      const Jn = Math.min(S.pops.length - 1, m.key === 'HCl' ? 16 : 40), pm = Math.max(...S.pops.slice(0, Jn + 1));
      const g = L.fig(c2, { x: [-0.8, Jn + 0.8], y: [0, pm * 1.25], aspect: 0.72, maxH: 330, xlabel: tx`\(J\)`, ylabel: T('fraction of molecules', '分子の割合') });
      for (let J = 0; J <= Jn; J++) g.rect(J - 0.35, 0, 0.7, S.pops[J], { c: 'c1', fill: 'c1', fo: 0.55, w: 1 });
      const pr = (J) => (2 * J + 1) * Math.exp((-C2 * B0 * J * (J + 1)) / Tk), Q0 = L.seq(200, pr).reduce((a, b) => a + b, 0);
      g.line(L.sample(0, Jn, 200, (J) => [J, pr(J) / Q0]), { c: 'c2', w: 1.6, dash: '5 4' });
      const yPk = pr(Math.max(0, jp)) / Q0;
      g.handle(clamp(jp, 0, Jn), yPk, { c: 'hl', axis: 'x', bounds: [0, Jn, 0, 2], label: T('temperature', '温度'), onDrag: (x) => ctx.set('T', clamp(Math.round((2 * C2 * B0 * (x + 0.5) ** 2) / 10) * 10, 20, 1500)) });
      L.legend(ctx.host, [{ c: 'c1', label: m.key === 'HCl' ? tx`\(\mathrm{H^{35}Cl}\)` : tx`\(\mathrm{^{12}C^{16}O}\)` }, ...(m.key === 'HCl' ? [{ c: 'c3', label: tx`\(\mathrm{H^{37}Cl}\)` }] : []), { c: 'c2', dash: true, label: T(tx`\((2J+1)e^{-hcBJ(J+1)/kT}\) as a smooth curve`, tx`\((2J+1)e^{-hcBJ(J+1)/kT}\) を滑らかな曲線で`) }]);
      ctx.readout([
        { k: T(tx`band origin \(\nu_0=\omega_e-2\omega_ex_e\)`, tx`バンド原点 \(\nu_0=\omega_e-2\omega_ex_e\)`), v: tx`\(${fmt(c0.nu0, 1)}\ \mathrm{cm^{-1}}\)` },
        { k: tx`\(B_0,\ B_1\)`, v: tx`\(${fmt(B0, 4)},\ ${fmt(B1, 4)}\ \mathrm{cm^{-1}}\)` },
        { k: T(tx`bond length \(r_0\), \(r_1\) from \(B=h/8\pi^2c\mu r^2\)`, tx`\(B=h/8\pi^2c\mu r^2\) から求めた結合距離 \(r_0\)、\(r_1\)`), v: tx`\(${fmt(bondLength(B0, c0.mu), 4)},\ ${fmt(bondLength(B1, c0.mu), 4)}\) Å` },
        { k: T(tx`gap at the origin, \(R(0)-P(1)\)`, tx`原点の隙間 \(R(0)-P(1)\)`), v: tx`\(${fmt(S.lines.find((l) => l.iso === 0 && l.br === 'R' && l.J === 0).nu - S.lines.find((l) => l.iso === 0 && l.br === 'P' && l.J === 1).nu, 2)}\ \mathrm{cm^{-1}}\approx 4B\)` },
        { k: T(tx`most populated \(J\) and strongest line`, tx`最も占有数の多い \(J\) と最も強い線`), v: tx`\(J\approx${fmt(jp, 1)}\); ${big.br}(${big.J})`, tone: 'key' },
      ], Tk < 80
        ? T('In a very cold gas almost every molecule sits in the lowest rotational levels, and only the lines nearest the gap survive.', '非常に冷たい気体では、ほとんどの分子が最も低い回転準位にあり、隙間に近い線しか残りません。')
        : T(tx`The spectrum is a thermometer and a ruler at once: the envelope gives the temperature, the line spacing gives \(B\) and therefore the bond length to a few parts in ten thousand.`, tx`このスペクトルは温度計であると同時に物差しでもあります。包絡線から温度が、線の間隔から \(B\) が、したがって結合距離が 1 万分の数の精度でわかります。`));
    },
  };
})();
