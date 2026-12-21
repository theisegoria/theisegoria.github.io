'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * Diatomic chain: masses M1 = 1 (light) at x = s a and M2 = mu at x = (s + 1/2) a, springs C = 1 between neighbors.
   * Frequencies in units of omega0 = sqrt(C/M1), wavenumber as q = k a.
   * Einstein and Debye heat capacities per mole of atoms, as fractions of 3R; Debye thermal energy; Planck integrals.
   * Phonon gas energy density n k theta_D U(T/theta_D); photon gas a T^4.
   */
  const KB = 1.380649e-23, HBAR = 1.054571817e-34, RGAS = 8.314462618, C0 = 299792458;
  const A_RAD = (PI ** 2 * KB ** 4) / (15 * HBAR ** 3 * C0 ** 3);
  const MATS = [
    { en: 'Lead', ja: '鉛', th: 105, n: 3.30e28, melt: 600.6 },
    { en: 'Gold', ja: '金', th: 165, n: 5.90e28, melt: 1337.3 },
    { en: 'Silver', ja: '銀', th: 225, n: 5.85e28, melt: 1234.9 },
    { en: 'Copper', ja: '銅', th: 343, n: 8.45e28, melt: 1357.8 },
    { en: 'Aluminum', ja: 'アルミニウム', th: 428, n: 6.02e28, melt: 933.5 },
    { en: 'Silicon', ja: 'ケイ素', th: 645, n: 4.99e28, melt: 1687 },
    { en: 'Diamond', ja: 'ダイヤモンド', th: 2230, n: 17.6e28, melt: null },
  ];
  const TH_E = Math.sqrt(3 / 5);   // Einstein temperature matched to Debye's at high temperature

  function disp(q, mu) {
    const s = 1 + 1 / mu, d = Math.sqrt(Math.max(0, s * s - (4 * Math.sin(q / 2) ** 2) / mu));
    return { wa: Math.sqrt(Math.max(0, s - d)), wo: Math.sqrt(s + d) };
  }
  // complex amplitudes [re, im] of the light (u) and heavy (v) atoms in cell 0, normalized so the larger is 1
  function mode(q, mu, br) {
    const w = br ? disp(q, mu).wo : disp(q, mu).wa, w2 = w * w;
    const o1 = { u: [1 + Math.cos(q), -Math.sin(q)], v: [2 - w2, 0] };
    const o2 = { u: [2 - mu * w2, 0], v: [1 + Math.cos(q), Math.sin(q)] };
    const nrm = (o) => Math.hypot(...o.u) + Math.hypot(...o.v), o = nrm(o1) >= nrm(o2) ? o1 : o2;
    const au = Math.hypot(...o.u), av = Math.hypot(...o.v), ref = au > 1e-9 ? o.u : o.v, ph = Math.atan2(ref[1], ref[0]), sc = 1 / Math.max(au, av);
    const rot = (z) => [sc * (z[0] * Math.cos(ph) + z[1] * Math.sin(ph)), sc * (z[1] * Math.cos(ph) - z[0] * Math.sin(ph))];
    const u = rot(o.u), v = rot(o.v);
    return { w, u, v, ratio: au > 1e-12 ? av / au : Infinity, phase: Math.atan2(v[1], v[0]) - Math.atan2(u[1], u[0]) };
  }
  const groupV = (q, mu, br) => { const h = 1e-4, a = clamp(q - h, 0, PI), b = clamp(q + h, 0, PI), f = (x) => (br ? disp(x, mu).wo : disp(x, mu).wa); return (f(b) - f(a)) / (b - a); };
  // residuals of the equations of motion for a mode (both should vanish)
  function residual(q, mu, br) {
    const m = mode(q, mu, br), w2 = m.w * m.w, e = [Math.cos(q), Math.sin(q)];
    const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], cj = (a) => [a[0], -a[1]];
    const r1 = [-w2 * m.u[0] - (m.v[0] + mul(m.v, cj(e))[0] - 2 * m.u[0]), -w2 * m.u[1] - (m.v[1] + mul(m.v, cj(e))[1] - 2 * m.u[1])];
    const r2 = [-mu * w2 * m.v[0] - (m.u[0] + mul(m.u, e)[0] - 2 * m.v[0]), -mu * w2 * m.v[1] - (m.u[1] + mul(m.u, e)[1] - 2 * m.v[1])];
    return Math.hypot(...r1) + Math.hypot(...r2);
  }

  function simpson(f, a, b, n = 600) {
    if (b <= a) return 0;
    const h = (b - a) / n; let s = f(a) + f(b);
    for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h);
    return (s * h) / 3;
  }
  const fC = (x) => (x < 1e-8 ? 0 : (x ** 4 * Math.exp(-x)) / (-Math.expm1(-x)) ** 2);
  const fU = (x) => (x < 1e-8 ? 0 : (x ** 3 * Math.exp(-x)) / -Math.expm1(-x));
  const I_C = (4 * PI ** 4) / 15, I_U = PI ** 4 / 15;
  // heat capacities as fractions of 3R; t = T / theta
  const cEin = (t) => { if (t <= 0) return 0; const x = 1 / t; if (x > 700) return 0; const e = Math.exp(-x); return (x * x * e) / (1 - e) ** 2; };
  const cDeb = (t) => { if (t <= 0) return 0; const xd = 1 / t; return 3 * t ** 3 * (xd > 60 ? I_C : simpson(fC, 0, xd)); };
  // Debye thermal energy per atom in units of k theta
  const uDeb = (t) => { if (t <= 0) return 0; const xd = 1 / t; return 9 * t ** 4 * (xd > 60 ? I_U : simpson(fU, 0, xd)); };
  const planckFrac = (xd) => (xd > 60 ? 1 : Math.min(1, simpson(fU, 0, xd) / I_U));
  const uPhonon = (T, m) => m.n * KB * m.th * uDeb(T / m.th);   // J/m^3
  const uPhoton = (T) => A_RAD * T ** 4;
  const vDebye = (m) => ((KB * m.th) / HBAR) * Math.pow(6 * PI * PI * m.n, -1 / 3);
  function crossT(m) {   // temperature where a photon gas would hold as much energy as the phonon gas
    let lo = Math.log(1e3), hi = Math.log(1e10);
    for (let i = 0; i < 80; i++) { const mid = (lo + hi) / 2; if (uPhonon(Math.exp(mid), m) > uPhoton(Math.exp(mid))) lo = mid; else hi = mid; }
    return Math.exp((lo + hi) / 2);
  }
  const M = { disp, mode, groupV, residual, cEin, cDeb, uDeb, planckFrac, uPhonon, uPhoton, vDebye, crossT, simpson, MATS, TH_E, A_RAD, KB, HBAR, RGAS, C0 };
  (window.LabModels = window.LabModels || {})['phonons-heat-capacity'] = M;

  /* ================= 1. the diatomic chain (3D) ================= */
  const NC = 10, Z0 = 0.4, AMP = 0.08;
  D['phonon-chain'] = {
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
        st.leg = L.h('div', '', st.frame);
      }
      const mu = v.mu, br = Math.round(v.br), kk = v.k, q = kk * PI, md = mode(q, mu, br), dd = disp(q, mu), lam = 2 / kk;
      st.md = md; st.q = q; st.mu = mu;
      L.setText(st.cap1, T(tx`Ten cells of a chain of light (pale) and heavy (dark) atoms joined by identical springs, vibrating in one normal mode. Displacements are along the chain, enlarged for visibility; atoms are drawn with volume proportional to mass. Drag the gold marker to set the wavelength \(\lambda\).`, tx`軽い原子（淡い色）と重い原子（濃い色）が同じばねでつながった鎖の 10 個のセルが、一つの基準振動で振動しています。変位は鎖に沿った向きで、見やすいように拡大しています。原子は体積が質量に比例するように描いています。金色の目印をドラッグすると波長 \(\lambda\) が変わります。`));
      L.setText(st.cap2, T(tx`The two branches \(\omega(k)\) across the first Brillouin zone. Drag the point along a branch, or up and down to change branch. Between \(\sqrt{2C/M_2}\) and \(\sqrt{2C/M_1}\) no wave can travel.`, tx`第 1 ブリルアンゾーン全体での 2 本の分枝 \(\omega(k)\) です。点を分枝に沿ってドラッグするか、上下にドラッグして分枝を切り替えてください。\(\sqrt{2C/M_2}\) と \(\sqrt{2C/M_1}\) の間では、どんな波も伝わりません。`));
      // dispersion
      st.g2.replaceChildren();
      const wTop = Math.sqrt(2 * (1 + 1 / mu));
      const f = L.fig(st.g2, { x: [-1, 1], y: [0, 2.1], aspect: 0.95, maxH: 420, xlabel: tx`\(ka/\pi\)`, ylabel: tx`\(\omega/\sqrt{C/M_1}\)`, ticksX: [[-1, '−1'], [-0.5, '−0.5'], [0, '0'], [0.5, '0.5'], [1, '1']] });
      if (mu > 1.0001) f.rect(-1, Math.sqrt(2 / mu), 2, Math.sqrt(2) - Math.sqrt(2 / mu), { c: 'muted', fo: 0.12, nostroke: true, layer: 'under' });
      f.line(L.sample(-1, 1, 241, (x) => [x, disp(x * PI, mu).wa]), { c: 'c1', w: 2.6 });
      f.line(L.sample(-1, 1, 241, (x) => [x, disp(x * PI, mu).wo]), { c: 'c2', w: 2.6 });
      f.line([[0, 0], [0.45, 0.45 * PI * Math.sqrt(1 / (2 * (1 + mu)))]], { c: 'muted', dash: '4 4', w: 1.2 });
      if (Math.sqrt(2) - Math.sqrt(2 / mu) > 0.12) f.text(-0.5, (Math.sqrt(2 / mu) + Math.sqrt(2)) / 2, T('gap', 'ギャップ'), { small: true, c: 'muted', dy: 4, layer: 'main' });
      f.text(0.02, wTop, T('optical', '光学'), { small: true, anchor: 'start', dy: -6, c: 'c2', layer: 'main' });
      f.text(0.6, disp(0.6 * PI, mu).wa, T('acoustic', '音響'), { small: true, anchor: 'start', dx: 4, dy: 14, c: 'c1', layer: 'main' });
      f.handle(kk, md.w, { c: 'hl', bounds: [0.2, 1, 0, 2.1], label: T('mode', 'モード'), onDrag: (x, y) => {
        const k2 = clamp(Math.round(Math.abs(x) / 0.005) * 0.005, 0.2, 1), d2 = disp(k2 * PI, mu), b2 = Math.abs(y - d2.wo) < Math.abs(y - d2.wa) ? 1 : 0;
        ctx.set('br', b2, true); ctx.set('k', k2);
      } });
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c1', label: T('acoustic branch', '音響分枝') }, { c: 'c2', label: T('optical branch', '光学分枝') }, { c: 'muted', dash: true, label: T(tx`sound line \(\omega=v_sk\)`, tx`音波の直線 \(\omega=v_sk\)`) }]);
      const vg = groupV(q, mu, br), inPhase = Math.cos(md.phase) > 0;
      ctx.readout([
        { k: tx`\(\omega/\sqrt{C/M_1}\)`, v: fmt(md.w, 3), tone: 'key' },
        { k: T(tx`wavelength \(\lambda=2\pi/k\)`, tx`波長 \(\lambda=2\pi/k\)`), v: tx`\(${fmt(lam, 2)}\,a\)` },
        { k: T(tx`phase velocity \(\omega/k\), group velocity \(d\omega/dk\)`, tx`位相速度 \(\omega/k\)、群速度 \(d\omega/dk\)`), v: tx`\(${fmt(md.w / q, 3)},\ ${fmt(vg, 3)}\)` },
        { k: T(tx`heavy to light amplitude \(|v|/|u|\)`, tx`重い原子と軽い原子の振幅比 \(|v|/|u|\)`), v: Number.isFinite(md.ratio) ? fmt(md.ratio, 3) : '∞' },
        { k: T('gap', 'ギャップ'), v: tx`\(${fmt(Math.sqrt(2 / mu), 3)}<\omega<${fmt(Math.sqrt(2), 3)}\)` },
      ], br
        ? T(`Optical branch: the two kinds of atom move against each other${kk > 0.95 ? ', and at the zone edge only the light atoms move' : ''}. In an ionic crystal this oscillating dipole couples to infrared light, hence the name.`, `光学分枝です。2 種類の原子が互いに逆向きに動きます${kk > 0.95 ? '。ゾーンの端では軽い原子だけが動きます' : ''}。イオン結晶ではこの振動する双極子が赤外線と結合するので、この名前があります。`)
        : T(`Acoustic branch: neighbors move ${inPhase ? 'together' : 'apart'}${kk > 0.95 ? ', and at the zone edge only the heavy atoms move' : ''}. At long wavelength this is ordinary sound, with speed ${fmt(Math.sqrt(1 / (2 * (1 + mu))), 3)} in units of \\(a\\sqrt{C/M_1}\\).`, `音響分枝です。隣り合う原子は${inPhase ? '一緒に' : '逆向きに'}動きます${kk > 0.95 ? '。ゾーンの端では重い原子だけが動きます' : ''}。長い波長では普通の音波で、その速さは \\(a\\sqrt{C/M_1}\\) を単位として ${fmt(Math.sqrt(1 / (2 * (1 + mu))), 3)} です。`));
      const narrow = (ctx.host.clientWidth || 900) < 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: narrow ? 0.8 : 0.55, maxH: 520, camera: narrow ? [-4.6, -10.2, 7.4] : [4.0, -13.2, 4.4], target: narrow ? [4.9, 0, 0.2] : [4.75, 0, 0.75], fov: 28,
        label: T('3D view of a vibrating diatomic chain. Drag to rotate; drag the gold marker to change the wavelength.', '振動する 2 原子鎖の 3D 表示。ドラッグで回転し、金色の目印をドラッグすると波長が変わります。'),
        init(S) {
          st.flat = false; st.ph = 0;
          const N = 2 * NC, base = L.seq(N, (i) => [i * 0.5, 0, Z0]);
          st.atoms = S.points(base, { colours: L.seq(N, (i) => new S.THREE.Color(i % 2 ? '#6b4f3a' : '#d4d8de')), radii: L.seq(N, () => 0.12), max: N, rough: 0.3, coat: 0.8 });
          const springM = { c: '#a3a9b1', metal: 0.85, rough: 0.3, r: 0.014, radial: 6 };
          st.springs = L.seq(N - 1, () => S.tube([[0, 0, Z0], [0.5, 0, Z0]], springM));
          const hz = Z0 + 0.62;
          st.bracket = S.lines([[[0, 0, hz], [2, 0, hz]], [[0, 0, hz - 0.12], [0, 0, hz + 0.12]]], { c: 'hl', w: 2, opacity: 0.95 });
          st.lamLab = S.label(tx`\(\lambda\)`, [1, 0, hz + 0.1], { align: 'middle' });
          st.h = S.handle([2, 0, hz], { r: 0.13, plane: [[0, 1, 0], [0, 0, hz]], onDrag: (p) => { const k2 = clamp(Math.round((2 / Math.max(2, p.x)) / 0.005) * 0.005, 0.2, 1); ctx.set('k', k2); return [2 / k2, 0, hz]; } });
          st.place = () => {
            const m = st.md, qq = st.q, ph = st.ph, P = [], R = [], rl = 0.12, rh = 0.12 * Math.cbrt(st.mu);
            for (let s = 0; s < NC; s++) {
              const c = Math.cos(s * qq - ph), sn = Math.sin(s * qq - ph);
              const du = AMP * (m.u[0] * c - m.u[1] * sn), dv = AMP * (m.v[0] * c - m.v[1] * sn);
              P.push([s + du, 0, Z0], [s + 0.5 + dv, 0, Z0]); R.push(rl, rh);
            }
            st.atoms.update(P, null, R);
            for (let i = 0; i < P.length - 1; i++) {
              const a = P[i][0] + R[i] * 0.85, b = P[i + 1][0] - R[i + 1] * 0.85, n = 44, turns = 5, pts = [];
              for (let j = 0; j <= n; j++) { const t = j / n, th = 2 * PI * turns * t, rr = j === 0 || j === n ? 0 : 0.05; pts.push([a + (b - a) * t, rr * Math.cos(th), Z0 + rr * Math.sin(th)]); }
              st.springs[i].update(pts);
            }
            S.invalidate();
          };
          S.animate((dt) => { if (S.reduced()) return false; st.ph += Math.min(dt, 0.05) * 2.4 * st.md.w; st.place(); return true; });
          S.settle(3000);
        },
        update(S) {
          const lamW = 2 / kk, hz = Z0 + 0.62;
          st.bracket.update([[[0, 0, hz], [lamW, 0, hz]], [[0, 0, hz - 0.12], [0, 0, hz + 0.12]], [[lamW, 0, hz - 0.12], [lamW, 0, hz + 0.12]]]);
          st.lamLab.set([lamW / 2, 0, hz + 0.08]); st.h.at([lamW, 0, hz]);
          st.place();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const g = L.fig(st.v3, { x: [-0.5, NC], y: [-1.2, 1.2], equal: true, axes: false, grid: false, maxH: 200 });
          g.seg([-0.4, 0], [NC - 0.4, 0], { c: 'muted', w: 1.2 });
          for (let s = 0; s < NC; s++) {
            const du = 2 * AMP * md.u[0] * Math.cos(s * q) - 2 * AMP * md.u[1] * Math.sin(s * q), dv = 2 * AMP * md.v[0] * Math.cos(s * q) - 2 * AMP * md.v[1] * Math.sin(s * q);
            g.circle(s + du, 0, 0.13, { c: 'muted', fill: true, fo: 0.35 }); g.circle(s + 0.5 + dv, 0, 0.13 * Math.cbrt(mu), { c: 'ink', fill: true, fo: 0.85 });
          }
          g.seg([0, 0.75], [Math.min(NC, lam), 0.75], { c: 'hl', w: 2.4 }); g.text(Math.min(NC, lam) / 2, 0.75, tx`\(\lambda\)`, { small: true, dy: -6 });
        },
      });
    },
  };

  /* ================= 2. Einstein and Debye heat capacities ================= */
  D['einstein-debye'] = {
    render(ctx, v) {
      const m = MATS[Math.round(v.mat)], t = v.t, Tk = t * m.th, R3 = 3 * RGAS;
      const cD = cDeb(t) * R3, cE = cEin(t / TH_E) * R3, cL = ((12 * PI ** 4) / 5) * RGAS * t ** 3;
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Molar heat capacity of ${m.en.toLowerCase()} against temperature in units of its Debye temperature \(\theta_D=${m.th}\) K. The Einstein curve uses one frequency, with \(\theta_E=\sqrt{3/5}\,\theta_D\) so that both agree at high temperature. Drag the gold point.`, tx`${m.ja}のモル比熱を、デバイ温度 \(\theta_D=${m.th}\) K を単位とした温度に対して描いています。アインシュタインの曲線は一つの振動数だけを使い、高温で両者が一致するように \(\theta_E=\sqrt{3/5}\,\theta_D\) としています。金色の点をドラッグしてください。`));
      const f = L.fig(c1, { x: [0, 2], y: [0, 27], aspect: 0.72, maxH: 420, xlabel: tx`\(T/\theta_D\)`, ylabel: tx`\(C\) (J/mol K)` });
      f.hline(R3, { c: 'muted', dash: '4 4', w: 1.2 });
      f.text(1.98, R3, T(tx`Dulong and Petit, \(3R\)`, tx`デュロン・プティ \(3R\)`), { small: true, anchor: 'end', dy: 14, c: 'muted', layer: 'main' });
      f.line(L.sample(0.002, 2, 260, (x) => [x, cEin(x / TH_E) * R3]), { c: 'c2', w: 2.2 });
      f.line(L.sample(0.002, 2, 260, (x) => [x, cDeb(x) * R3]), { c: 'c1', w: 2.6 });
      f.line(L.sample(0.002, 0.3, 80, (x) => [x, Math.min(27, ((12 * PI ** 4) / 5) * RGAS * x ** 3)]), { c: 'c3', w: 1.6, dash: '5 4' });
      f.vline(t, { c: 'muted', w: 1, op: 0.6 });
      f.dot(t, cE, { c: 'c2', r: 4.5 });
      f.handle(t, cD, { c: 'hl', axis: 'x', bounds: [0.01, 2, 0, 27], label: T('temperature', '温度'), onDrag: (x) => ctx.set('t', clamp(Math.round(x / 0.005) * 0.005, 0.01, 2)) });
      L.h('p', 'lab-cap', c2, T(tx`The same curves on logarithmic axes. A power law is a straight line: the Debye curve settles onto slope 3, while the Einstein curve falls off a cliff, because a single frequency freezes out exponentially.`, tx`同じ曲線を対数軸で描いたものです。べき乗則は直線になります。デバイの曲線は傾き 3 に落ち着きますが、アインシュタインの曲線は崖のように落ちます。振動数が一つだけだと、指数関数的に凍結するからです。`));
      const lg = (x) => Math.log10(Math.max(x, 1e-30));
      const g = L.fig(c2, { x: [-2, 0.3], y: [-4, 1.6], aspect: 0.8, maxH: 380, xlabel: tx`\(T/\theta_D\)`, ylabel: tx`\(C\) (J/mol K)`, ticksX: [[-2, '0.01'], [-1, '0.1'], [0, '1']], ticksY: [[-4, '10⁻⁴'], [-3, '10⁻³'], [-2, '10⁻²'], [-1, '0.1'], [0, '1'], [1, '10']] });
      g.line(L.sample(-2, 0.3, 200, (x) => [x, Math.max(-4.2, lg(cEin(10 ** x / TH_E) * R3))]), { c: 'c2', w: 2.2 });
      g.line(L.sample(-2, 0.3, 200, (x) => [x, lg(cDeb(10 ** x) * R3)]), { c: 'c1', w: 2.6 });
      g.line(L.sample(-2, -0.55, 40, (x) => [x, lg(((12 * PI ** 4) / 5) * RGAS * 10 ** (3 * x))]), { c: 'c3', w: 1.6, dash: '5 4' });
      if (cE > 1e-4) g.dot(lg(t), lg(cE), { c: 'c2', r: 4.5 });
      g.dot(lg(t), lg(cD), { c: 'hl', r: 5.5 });
      L.legend(ctx.host, [{ c: 'c1', label: T('Debye', 'デバイ') }, { c: 'c2', label: T('Einstein', 'アインシュタイン') }, { c: 'c3', dash: true, label: T(tx`\(T^3\) law \(\tfrac{12\pi^4}{5}R\,(T/\theta_D)^3\)`, tx`\(T^3\) 則 \(\tfrac{12\pi^4}{5}R\,(T/\theta_D)^3\)`) }]);
      ctx.readout([
        { k: T('temperature', '温度'), v: tx`\(${fmt(Tk, Tk < 10 ? 2 : 1)}\ \mathrm{K}\)` },
        { k: T('Debye heat capacity', 'デバイの比熱'), v: tx`\(${fmt(cD, cD < 0.1 ? 4 : 3)}\ \mathrm{J/(mol\,K)}\)`, tone: 'key' },
        { k: T('Einstein heat capacity', 'アインシュタインの比熱'), v: tx`\(${fmt(cE, cE < 0.1 ? 4 : 3)}\ \mathrm{J/(mol\,K)}\)` },
        { k: T(tx`\(T^3\) law`, tx`\(T^3\) 則`), v: tx`\(${fmt(cL, cL < 0.1 ? 4 : 3)}\ \mathrm{J/(mol\,K)}\)`, tone: t < 0.08 ? 'good' : 'warn' },
        { k: T(tx`fraction of \(3R\)`, tx`\(3R\) に対する割合`), v: fmt(cD / R3, 3) },
      ], t < 0.08
        ? T('Deep in the cold, only long-wavelength sound waves are excited, their number grows as the cube of the temperature, and the Debye curve follows the cubic law closely.', '十分低温では、波長の長い音波だけが励起され、その数は温度の 3 乗で増えるので、デバイの曲線は 3 乗則によく従います。')
        : t > 1
          ? T('Above the Debye temperature every mode holds its classical share kT and the heat capacity sits near 3R, whatever the model.', 'デバイ温度より上では、すべてのモードが古典的な取り分 kT をもち、比熱はモデルによらず 3R の近くにあります。')
          : T('In between, high-frequency modes are partly frozen: kT is smaller than their energy quantum, so they cannot take their classical share.', '中間の温度では、高い振動数のモードは一部凍結しています。kT がそのエネルギー量子より小さいので、古典的な取り分を受け取れません。'));
    },
  };

  /* ================= 3. phonon gas and photon gas ================= */
  D['phonon-photon-gas'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const m = MATS[Math.round(v.mat)], lT1 = v.lT;
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Energy per unit frequency in both gases, each scaled to its own Planck peak, against \(x=\hbar\omega/k_BT\). Photons fill the whole Planck curve. Sound waves in a crystal stop at the Debye frequency \(\omega_D\), so the phonon gas holds only the shaded part, and less of it the hotter it gets.`, tx`両方の気体の、振動数あたりのエネルギーを、それぞれのプランクのピークで規格化し、\(x=\hbar\omega/k_BT\) に対して描いています。光子はプランク曲線全体を満たします。結晶中の音波はデバイ振動数 \(\omega_D\) で終わるので、フォノン気体がもつのは影を付けた部分だけで、熱いほどその割合は小さくなります。`));
      const peak = (2.8214 ** 3) / Math.expm1(2.8214);
      const f = L.fig(c1, { x: [0, 12], y: [0, 1.12], aspect: 0.72, maxH: 380, xlabel: tx`\(x=\hbar\omega/k_BT\)`, ylabel: T('spectrum (scaled)', 'スペクトル（規格化）') });
      const pl = (x) => (x < 1e-6 ? 0 : x ** 3 / Math.expm1(x) / peak);
      f.line(L.sample(0, 12, 200, (x) => [x, pl(x)]), { c: 'c2', w: 2.4 });
      L.h('p', 'lab-cap', c2, T(tx`Energy density against temperature on logarithmic axes. Both grow as \(T^4\) at first; the phonons are about \(\tfrac32(c/v)^3\) times denser, because sound is so much slower than light. Above \(\theta_D\) the phonon gas runs out of modes and grows only as \(T\). Dashed beyond the melting point. Drag the gold point.`, tx`エネルギー密度を、対数軸で温度に対して描いています。どちらも最初は \(T^4\) で増えますが、音は光よりずっと遅いので、フォノンの方が約 \(\tfrac32(c/v)^3\) 倍密です。\(\theta_D\) より上ではフォノン気体のモードが尽き、\(T\) に比例してしか増えません。融点より先は破線です。金色の点をドラッグしてください。`));
      const lg = Math.log10;
      const g = L.fig(c2, { x: [0, 3.5], y: [-16, 11], aspect: 0.86, maxH: 400, xlabel: tx`\(T\) (K)`, ylabel: T(tx`\(\log_{10}\,u\), \(u\) in J/m³`, tx`\(\log_{10}\,u\)（\(u\) は J/m³）`), ticksX: [[0, '1'], [1, '10'], [2, '100'], [3, '1000']], ticksY: [[-15, '−15'], [-10, '−10'], [-5, '−5'], [0, '0'], [5, '5'], [10, '10']] });
      const lmelt = m.melt ? lg(m.melt) : 3.5;
      g.line(L.sample(0, 3.5, 160, (x) => [x, lg(uPhoton(10 ** x))]), { c: 'c2', w: 2.4 });
      g.line(L.sample(0, Math.min(3.5, lmelt), 160, (x) => [x, lg(uPhonon(10 ** x, m))]), { c: 'c1', w: 2.6 });
      if (lmelt < 3.5) g.line(L.sample(lmelt, 3.5, 30, (x) => [x, lg(uPhonon(10 ** x, m))]), { c: 'c1', w: 1.6, dash: '5 4' });
      g.vline(lg(m.th), { c: 'muted', dash: '4 4', w: 1 });
      g.text(lg(m.th), -15.2, tx`\(\theta_D\)`, { small: true, dx: 4, anchor: 'start', c: 'muted', layer: 'main' });
      const draw = (lT) => {
        const Tk = 10 ** lT, xd = m.th / Tk;
        f.clear('over');
        f.area(L.sample(0, Math.min(12, xd), 120, (x) => [x, pl(x)]), { c: 'c1', fo: 0.32, base: 0, layer: 'over' });
        f.line(L.sample(0, Math.min(12, xd), 120, (x) => [x, pl(x)]), { c: 'c1', w: 2.2, layer: 'over' });
        if (xd < 12) { f.seg([xd, 0], [xd, Math.max(0.08, pl(xd))], { c: 'c1', w: 2.2, layer: 'over' }); f.text(xd, Math.max(0.08, pl(xd)) + 0.08, tx`\(\hbar\omega_D/k_BT\)`, { small: true, dx: xd > 9 ? -4 : 4, anchor: xd > 9 ? 'end' : 'start', layer: 'over' }); }
        g.clear('over');
        g.dot(lT, lg(uPhonon(Tk, m)), { c: 'hl', r: 5.5 }); g.dot(lT, lg(uPhoton(Tk)), { c: 'c2', r: 4.5 });
      };
      draw(lT1);
      g.handle(lT1, lg(uPhonon(10 ** lT1, m)), { c: 'hl', axis: 'x', bounds: [0, 3.5, -16, 11], label: T('temperature', '温度'), onDrag: (x) => ctx.set('lT', clamp(Math.round(x / 0.01) * 0.01, 0, 3.5)) });
      L.legend(ctx.host, [{ c: 'c1', label: T(`phonon gas in ${m.en.toLowerCase()}`, `${m.ja}のフォノン気体`) }, { c: 'c2', label: T('photon gas (black-body radiation)', '光子気体（黒体放射）') }]);
      const Tk = 10 ** lT1, uP = uPhonon(Tk, m), uG = uPhoton(Tk), vs = vDebye(m);
      ctx.readout([
        { k: T('temperature', '温度'), v: tx`\(${fmt(Tk, Tk < 10 ? 2 : 0)}\ \mathrm{K}\)` },
        { k: T('phonon, photon energy density', 'フォノン、光子のエネルギー密度'), v: tx`\(${fmt(uP, 3)},\ ${fmt(uG, 3)}\ \mathrm{J/m^3}\)`, tone: 'key' },
        { k: T('ratio, and its low-temperature limit', '比とその低温極限'), v: tx`\(${fmt(uP / uG, 3)},\ ${fmt(1.5 * (C0 / vs) ** 3, 3)}\)` },
        { k: T(tx`Debye sound speed \(v\)`, tx`デバイ音速 \(v\)`), v: tx`\(${fmt(vs, 0)}\ \mathrm{m/s}\)` },
        { k: T('share of the Planck spectrum kept', 'プランクスペクトルのうち残る割合'), v: fmt(planckFrac(m.th / Tk), 3) },
        { k: T('photons would catch up at', '光子が追いつく温度'), v: tx`\(${fmt(crossT(m), 2)}\ \mathrm{K}\)` },
      ], Tk < 0.1 * m.th
        ? T('Cold: the cutoff is far to the right of the Planck peak, so the phonon gas behaves exactly like light in a box, with sound instead of light: energy density proportional to the fourth power of temperature.', '低温です。切断はプランクのピークのはるか右にあるので、フォノン気体は、光の代わりに音を入れた箱の中の光とまったく同じように振る舞います。エネルギー密度は温度の 4 乗に比例します。')
        : T('Warm: the cutoff has moved into the Planck curve and removes most of it. Every mode the crystal has is now excited, so its energy can only grow in proportion to T.', '高温です。切断がプランク曲線の中に入り込み、その大部分を取り除いています。結晶のもつすべてのモードがすでに励起されているので、エネルギーは T に比例してしか増えられません。'));
      ctx.state.anim = L.animator(ctx.host, (dt, t, lab) => { const lT = Math.min(lT1, (t / 5) * 3.5); draw(lT); lab.textContent = T(`heating from 1 K: ${fmt(10 ** lT, 0)} K`, `1 K から加熱：${fmt(10 ** lT, 0)} K`); return lT < lT1; }, { autoplay: false, once: true, initialT: 1e6, playLabel: T('Heat from 1 K', '1 K から加熱') });
    },
  };
})();
