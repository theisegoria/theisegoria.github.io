'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * Drude: relaxation time from the room-temperature resistivity, tau = m / (rho n e^2); drift, mobility, Hall coefficient -1/(n e).
   * Sommerfeld: free electrons fill a sphere in k-space; k_F = (3 pi^2 n)^(1/3); electronic heat capacity gamma T with
   * gamma = (pi^2/2) z R / T_F per mole of atoms; lattice beta T^3 from the Debye temperature.
   * Metal data: conduction-electron densities and observed gamma from Kittel (Tables 6.1 and 6.3), resistivities at 293 K.
   */
  const E = 1.602176634e-19, ME = 9.1093837015e-31, HB = 1.054571817e-34, KB = 1.380649e-23, RG = 8.314462618;
  const METALS = [
    { en: 'Sodium', ja: 'ナトリウム', n: 2.65e28, z: 1, rho: 4.77e-8, th: 158, gObs: 1.38 },
    { en: 'Potassium', ja: 'カリウム', n: 1.40e28, z: 1, rho: 7.20e-8, th: 91, gObs: 2.08 },
    { en: 'Copper', ja: '銅', n: 8.47e28, z: 1, rho: 1.678e-8, th: 343, gObs: 0.695 },
    { en: 'Silver', ja: '銀', n: 5.86e28, z: 1, rho: 1.587e-8, th: 225, gObs: 0.646 },
    { en: 'Gold', ja: '金', n: 5.90e28, z: 1, rho: 2.214e-8, th: 165, gObs: 0.729 },
    { en: 'Aluminum', ja: 'アルミニウム', n: 18.1e28, z: 3, rho: 2.65e-8, th: 428, gObs: 1.35 },
  ];
  const tau = (m) => ME / (m.rho * m.n * E * E);
  const kF = (n) => Math.cbrt(3 * PI * PI * n);
  const EF = (n) => (HB * HB * kF(n) ** 2) / (2 * ME);
  const vF = (n) => (HB * kF(n)) / ME;
  const TF = (n) => EF(n) / KB;
  const drift = (m, Ef) => (E * Ef * tau(m)) / ME;
  const mobility = (m) => (E * tau(m)) / ME;
  const RH = (m) => -1 / (m.n * E);
  const gammaFree = (m) => ((PI * PI) / 2) * m.z * RG / TF(m.n) * 1000;     // mJ/(mol K^2)
  const betaLat = (m) => (((12 * PI ** 4) / 5) * RG) / m.th ** 3 * 1000;      // mJ/(mol K^4)
  const fermi = (e, mu, kT) => (kT <= 0 ? (e < mu ? 1 : e > mu ? 0 : 0.5) : 1 / (1 + Math.exp((e - mu) / kT)));
  function countSphere(R) {   // lattice points (nx, ny, nz) with |n| <= R
    let c = 0; const m = Math.floor(R);
    for (let x = -m; x <= m; x++) for (let y = -m; y <= m; y++) for (let z = -m; z <= m; z++) if (x * x + y * y + z * z <= R * R + 1e-9) c++;
    return c;
  }
  // Drude trajectories in reduced units (tau = 1, thermal speed 1): field acceleration a, cyclotron rate w, steady Hall field
  function drudePaths(a, w, seed, nE = 8, steps = 360, dt = 0.05, W = 2) {
    let s = seed >>> 0; const u = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const vd = -a, out = [];
    let mean = 0;
    for (let k = 0; k < nE; k++) {
      let x = u() * 10, y = (u() - 0.5) * W, th = 2 * PI * u(), vx = Math.cos(th), vy = Math.sin(th); const P = [[x, y]];
      for (let i = 0; i < steps; i++) {
        if (u() < dt) { th = 2 * PI * u(); vx = Math.cos(th); vy = Math.sin(th); }
        const ax = -a - w * vy, ay = w * vx + w * vd;   // electrons: force opposite to E; -(v x B) for B along +z; Hall field cancels the mean
        vx += ax * dt; vy += ay * dt; x += vx * dt; y += vy * dt;
        if (y > W / 2) { y = W - y; vy = -vy; } if (y < -W / 2) { y = -W - y; vy = -vy; }
        P.push([x, y]); mean += vx;
      }
      out.push(P);
    }
    return { paths: out, meanVx: mean / (nE * steps) };
  }
  const M = { E, ME, HB, KB, RG, METALS, tau, kF, EF, vF, TF, drift, mobility, RH, gammaFree, betaLat, fermi, countSphere, drudePaths };
  (window.LabModels = window.LabModels || {})['electrons-in-metals'] = M;

  /* ================= 1. Drude: drift and the Hall effect ================= */
  D['drude-hall'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const m = METALS[Math.round(v.mat)], Ef = v.Ef, B = v.B, tt = tau(m), vd = drift(m, Ef), sig = 1 / m.rho, j = sig * Ef, EH = Math.abs(RH(m)) * j * B, wc = (E * B) / ME;
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Electrons in a strip of metal, with the field \(\mathbf E\) pointing right and \(\mathbf B\) out of the page. Each runs freely, is knocked in a random direction at random times (on average every \(\tau\)), and between knocks is pushed left by the field and curved by \(\mathbf B\). Drift and curvature are enormously exaggerated: in copper the drift is about \(10^{-10}\) of the electrons’ speed.`, tx`右向きの電場 \(\mathbf E\) と、紙面から手前向きの磁場 \(\mathbf B\) のもとにある金属の帯の中の電子です。電子は自由に走り、でたらめな時刻（平均すると \(\tau\) ごと）にでたらめな向きにはね飛ばされ、その間に電場で左へ押され、\(\mathbf B\) で曲げられます。ドリフトと曲がりは非常に誇張しています。銅ではドリフトは電子の速さの約 \(10^{-10}\) です。`));
      const f = L.fig(c1, { x: [0, 10], y: [-1.25, 1.25], equal: true, axes: false, grid: false, maxH: 340 });
      f.rect(0, -1, 10, 2, { c: 'muted', fo: 0.08, w: 1.2, layer: 'under' });
      const aRed = 0.35 * (Ef / 1), wRed = 0.9 * (B / 2), D0 = drudePaths(aRed, wRed, 7 + Math.round(v.mat), 5, 300);
      if (B > 0) for (let i = 0; i < 9; i++) { f.text(0.6 + i * 1.1, 1.12, '+', { c: 'c2', layer: 'main' }); f.text(0.6 + i * 1.1, -1.18, '−', { c: 'c1', layer: 'main' }); }
      f.arrow([3.8, -0.05], [6.2, -0.05], { c: 'ink', w: 2, layer: 'under' }); f.text(6.3, -0.05, tx`\(\mathbf E\)`, { small: true, anchor: 'start', layer: 'main' });
      f.text(9.85, -0.05, tx`\(\mathbf B\odot\)`, { small: true, anchor: 'end', layer: 'main' });
      const wrap = (P, n) => { const segs = [[]]; let off = 0; P.slice(0, n).forEach(([x, y], i) => { const xx = (((x % 10) + 10) % 10); if (i && Math.abs(xx - segs.at(-1).at(-1)?.[0]) > 5) segs.push([]); segs.at(-1).push([xx, y]); }); return segs; };
      const draw = (n) => { f.clear('over'); D0.paths.forEach((P, k) => { for (const sg of wrap(P, n)) if (sg.length > 1) f.line(sg, { c: k % 2 ? 'c1' : 'c3', w: 1.3, op: 0.8, layer: 'over' }); const q = P[Math.min(n, P.length) - 1]; f.dot((((q[0] % 10) + 10) % 10), q[1], { c: 'hl', r: 3.5 }); }); };
      draw(400);
      L.h('p', 'lab-cap', c2, T(tx`Hall field against magnetic field at this current density. Its slope is the Hall coefficient \(R_H=-1/ne\), which counts the carriers and gives their sign. Drag the point.`, tx`この電流密度での、磁場に対するホール電場です。傾きはホール係数 \(R_H=-1/ne\) で、キャリアを数え、その符号を教えます。点をドラッグしてください。`));
      const EHmax = Math.abs(RH(m)) * j * 2 * 1.15;
      const g = L.fig(c2, { x: [0, 2], y: [0, EHmax * 1e3], aspect: 0.8, maxH: 320, xlabel: tx`\(B\) (T)`, ylabel: tx`\(E_H\) (mV/m)` });
      g.line([[0, 0], [2, Math.abs(RH(m)) * j * 2 * 1e3]], { c: 'c2', w: 2.6 });
      g.handle(B, EH * 1e3, { c: 'hl', axis: 'x', bounds: [0, 2, 0, EHmax * 1e3], label: T('magnetic field', '磁場'), onDrag: (x) => ctx.set('B', clamp(Math.round(x / 0.05) * 0.05, 0, 2)) });
      L.legend(ctx.host, [{ c: 'c1', label: T('electron paths', '電子の軌跡') }, { c: 'c2', label: T(tx`Hall field \(E_H=|R_H|\,jB\)`, tx`ホール電場 \(E_H=|R_H|\,jB\)`) }]);
      ctx.readout([
        { k: T(tx`relaxation time \(\tau=m/\rho ne^2\)`, tx`緩和時間 \(\tau=m/\rho ne^2\)`), v: tx`\(${fmt(tt * 1e14, 3)}\times10^{-14}\ \mathrm{s}\)` },
        { k: T(tx`drift speed \(v_d=eE\tau/m\)`, tx`ドリフト速度 \(v_d=eE\tau/m\)`), v: tx`\(${fmt(vd, 3)}\ \mathrm{m/s}\)`, tone: 'key' },
        { k: T(tx`current density \(j=\sigma E\)`, tx`電流密度 \(j=\sigma E\)`), v: tx`\(${fmt(j, 3)}\ \mathrm{A/m^2}\)` },
        { k: T(tx`mobility \(\mu=e\tau/m\)`, tx`移動度 \(\mu=e\tau/m\)`), v: tx`\(${fmt(mobility(m) * 1e4, 3)}\ \mathrm{cm^2/(V\,s)}\)` },
        { k: T(tx`Hall coefficient, Hall field`, tx`ホール係数、ホール電場`), v: tx`\(${fmt(RH(m) * 1e11, 3)}\times10^{-11}\ \mathrm{m^3/C},\ ${fmt(EH * 1e3, 3)}\ \mathrm{mV/m}\)` },
        { k: tx`\(\omega_c\tau\)`, v: fmt(wc * tt, 3) },
      ], m.z === 3
        ? T('Aluminum is the warning: its measured Hall coefficient is positive at high field, as if the carriers were positive. Drude cannot explain it; band theory, with holes, can.', 'アルミニウムは警告です。測定されたホール係数は強磁場で正で、キャリアが正であるかのようです。ドルーデには説明できませんが、正孔を含むバンド理論なら説明できます。')
        : T('The drift is a fraction of a millimeter per second, yet the current is enormous, because there are some 10²⁸ electrons in every cubic meter.', 'ドリフトは毎秒 1 ミリメートルにも満たないのに電流は巨大です。1 立方メートルあたり約 10²⁸ 個の電子があるからです。'));
      ctx.state.anim = L.animator(ctx.host, (dt, t, lab) => { const n = Math.min(301, Math.floor(t * 50) + 2); draw(n); lab.textContent = T(`${fmt((n * 0.05), 1)} relaxation times`, `緩和時間の ${fmt((n * 0.05), 1)} 倍`); return n < 301; }, { autoplay: false, once: true, initialT: 1e6, playLabel: T('Run the electrons', '電子を走らせる') });
    },
  };

  /* ================= 2. the Fermi sphere (3D) ================= */
  D['fermi-sphere'] = {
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
      const R = v.R, m = METALS[Math.round(v.mat)], cnt = countSphere(R), cont = (4 / 3) * PI * R ** 3;
      st.R = R;
      L.setText(st.cap1, T(tx`The allowed wavevectors of electrons in a cube of side \(L\) form a lattice with spacing \(2\pi/L\). At zero temperature the electrons fill the states with the lowest energy \(\hbar^2k^2/2m\), two per point (spin up and down), and so fill a sphere: the Fermi sphere. Filled states are gold, a few empty ones beyond are grey. Drag the gold handle to change the radius.`, tx`一辺 \(L\) の立方体の中の電子の許される波数ベクトルは、間隔 \(2\pi/L\) の格子をつくります。絶対零度では、電子はエネルギー \(\hbar^2k^2/2m\) の低い状態から、1 点に 2 個（上向きと下向きのスピン）ずつ埋めていくので、球を満たします。これがフェルミ球です。埋まった状態は金色、その外の空の状態の一部は灰色です。金色のハンドルをドラッグすると半径が変わります。`));
      L.setText(st.cap2, T(tx`Number of points inside radius \(k\) (in units of \(2\pi/L\)): the exact count is a staircase that hugs the volume \(\tfrac43\pi k^3\) more closely as the sphere grows. For a real piece of metal \(k_F\) is about \(10^8\) lattice spacings. Drag the point.`, tx`半径 \(k\)（\(2\pi/L\) 単位）の内側の点の数です。正確な数は階段状で、球が大きくなるほど体積 \(\tfrac43\pi k^3\) によく沿います。実際の金属片では \(k_F\) は格子間隔の約 \(10^8\) 倍です。点をドラッグしてください。`));
      st.g2.replaceChildren();
      const g = L.fig(st.g2, { x: [0, 5.5], y: [0, 750], aspect: 0.85, maxH: 380, xlabel: T(tx`\(k\) (units of \(2\pi/L\))`, tx`\(k\)（\(2\pi/L\) 単位）`), ylabel: T('points inside', '内側の点の数') });
      const stairs = []; let prev = 0; for (let k = 0; k <= 5.5; k += 0.01) { const c = countSphere(k); if (c !== prev) { stairs.push([k, prev]); prev = c; } stairs.push([k, c]); }
      g.line(L.sample(0, 5.5, 120, (k) => [k, (4 / 3) * PI * k ** 3]), { c: 'c3', w: 1.6, dash: '5 4' });
      g.line(stairs, { c: 'c1', w: 2.2 });
      g.handle(R, cnt, { c: 'hl', axis: 'x', bounds: [1, 5.5, 0, 750], label: T('Fermi radius', 'フェルミ半径'), onDrag: (x) => ctx.set('R', clamp(Math.round(x * 10) / 10, 1, 5.5)) });
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c1', label: T('exact count of lattice points', '格子点の正確な数') }, { c: 'c3', dash: true, label: tx`\(\tfrac43\pi k^3\)` }]);
      ctx.readout([
        { k: T('filled points, electrons', '埋まった点、電子の数'), v: tx`\(${cnt},\ ${2 * cnt}\)`, tone: 'key' },
        { k: T(tx`ratio to \(\tfrac43\pi k_F^3\)`, tx`\(\tfrac43\pi k_F^3\) との比`), v: fmt(cnt / cont, 3) },
        { k: T(tx`${m.en.toLowerCase()}: \(k_F\), \(E_F\)`, tx`${m.ja}：\(k_F\)、\(E_F\)`), v: tx`\(${fmt(kF(m.n) * 1e-10, 3)}\ \text{\AA}^{-1},\ ${fmt(EF(m.n) / E, 3)}\ \mathrm{eV}\)` },
        { k: T(tx`Fermi speed \(v_F\), temperature \(T_F\)`, tx`フェルミ速度 \(v_F\)、温度 \(T_F\)`), v: tx`\(${fmt(vF(m.n), 3)}\ \mathrm{m/s},\ ${fmt(TF(m.n), 3)}\ \mathrm{K}\)` },
      ], T(`Even at absolute zero the fastest electrons in ${m.en.toLowerCase()} move at ${fmt(vF(m.n) / 1000, 0)} km/s: the Pauli principle forces them up the ladder of states, and the Fermi temperature, ${fmt(TF(m.n) / 1000, 0)} thousand kelvin, measures how high.`, `絶対零度でも、${m.ja}の最も速い電子は毎秒 ${fmt(vF(m.n) / 1000, 0)} km で動きます。パウリの原理が電子を状態のはしごの上へ押し上げるからで、フェルミ温度 ${fmt(TF(m.n) / 1000, 0)} 千ケルビンがその高さを表します。`));
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.95 : 0.85, maxH: 520, camera: [13.5, -16.5, 11], target: [0, 0, 0], fov: 30,
        label: T('3D view of the Fermi sphere among the allowed wavevectors. Drag to rotate; drag the gold handle to change the radius.', '許される波数ベクトルの中のフェルミ球の 3D 表示。ドラッグで回転し、金色のハンドルをドラッグすると半径が変わります。'),
        init(S) {
          st.flat = false;
          const TH = S.THREE, gold = new TH.Color('#d6a737'), grey = new TH.Color('#8d939a');
          st.pts = S.points([[0, 0, 0]], { max: 1100, r: 0.13, colours: [gold], rough: 0.35, coat: 0.6 });
          st.shell = S.sphere([0, 0, 0], 1, { c: '#cfe3f5', glass: true, thickness: 0.05, ior: 1.2, rough: 0.05 });
          S.axes({ len: 6.2, names: [tx`\(k_x\)`, tx`\(k_y\)`, tx`\(k_z\)`] });
          st.h = S.handle([R, 0, 0], { r: 0.2, plane: [[0, 0, 1], [0, 0, 0]], onDrag: (q) => { const r2 = clamp(Math.round(Math.hypot(q.x, q.y) * 10) / 10, 1, 5.5); ctx.set('R', r2); return [r2, 0, 0]; } });
          st.lab = S.label(tx`\(k_F\)`, [R, 0, 0.4], {});
          st.fill = () => {
            const Rr = st.R, P = [], C = [], m2 = Math.floor(Rr + 1.2);
            for (let x = -m2; x <= m2; x++) for (let y = -m2; y <= m2; y++) for (let z = -m2; z <= m2; z++) {
              const d2 = x * x + y * y + z * z;
              if (d2 <= Rr * Rr + 1e-9) { if (!(x > 0 && y < 0 && z > 0)) { P.push([x, y, z]); C.push(gold); } }
              else if (d2 <= (Rr + 1.2) ** 2 && x <= 0 && y >= 0 && z <= 0) { P.push([x, y, z]); C.push(grey); }
            }
            st.pts.update(P.slice(0, 1100), C.slice(0, 1100));
            st.shell.scale.setScalar(Rr); st.h.at([Rr, 0, 0]); st.lab.set([Rr, 0, 0.45]); S.invalidate();
          };
          S.settle(3000);
        },
        update() { st.fill(); },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const f = L.fig(st.v3, { x: [-6, 6], y: [-6, 6], equal: true, axes: false, grid: false, maxH: 380 });
          for (let x = -5; x <= 5; x++) for (let y = -5; y <= 5; y++) f.dot(x, y, { c: x * x + y * y <= R * R ? 'hl' : 'muted', r: 3.5 });
          f.circle(0, 0, R, { c: 'c1', w: 2 }); f.text(0, 5.7, T(tx`the plane \(k_z=0\)`, tx`\(k_z=0\) の平面`), { small: true });
        },
      });
    },
  };

  /* ================= 3. the electronic heat capacity ================= */
  D['electron-heat'] = {
    render(ctx, v) {
      const m = METALS[Math.round(v.mat)], Th = v.Th, Tl = v.T, ef = EF(m.n) / E, kT = (KB * Th) / E, gF = gammaFree(m), bL = betaLat(m);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Occupied states near the Fermi energy of ${m.en.toLowerCase()} (\(E_F=${fmt(ef, 2)}\) eV), drawn as the density of states \(g(E)\propto\sqrt E\) times the Fermi function. Heating moves electrons only from a sliver about \(k_BT\) below \(E_F\) to a sliver above it; everything deeper is frozen by the Pauli principle.`, tx`${m.ja}のフェルミエネルギー（\(E_F=${fmt(ef, 2)}\) eV）付近の占有された状態を、状態密度 \(g(E)\propto\sqrt E\) とフェルミ関数の積として描いています。加熱で電子が動くのは、\(E_F\) の下の幅約 \(k_BT\) の薄い層から上の薄い層へだけで、それより深いところはパウリの原理で凍結しています。`));
      const w = 0.6, f = L.fig(c1, { x: [ef - w, ef + w], y: [0, 1.15], aspect: 0.75, maxH: 360, xlabel: T('energy (eV)', 'エネルギー（eV）'), ylabel: tx`\(g(E)f(E)/g(E_F)\)` });
      const gN = (e) => Math.sqrt(Math.max(0, e) / ef);
      f.line(L.sample(ef - w, ef + w, 200, (e) => [e, gN(e)]), { c: 'muted', w: 1.2, dash: '4 4' });
      f.area(L.sample(ef - w, ef + w, 300, (e) => [e, gN(e) * fermi(e, ef, kT)]), { c: 'c1', fo: 0.25, base: 0 });
      f.area(L.sample(ef, ef + w, 150, (e) => [e, gN(e) * fermi(e, ef, kT)]), { c: 'c2', fo: 0.55, base: 0 });
      f.poly([...L.sample(ef - w, ef, 150, (e) => [e, gN(e)]), ...L.sample(ef, ef - w, 150, (e) => [e, gN(e) * fermi(e, ef, kT)])], { c: 'c4', fo: 0.55, w: 0.5 });
      f.line(L.sample(ef - w, ef + w, 300, (e) => [e, gN(e) * fermi(e, ef, kT)]), { c: 'c1', w: 2.4 });
      f.vline(ef, { c: 'ink', w: 1, dash: '3 3' }); f.text(ef, 1.1, tx`\(E_F\)`, { small: true, dx: 4, anchor: 'start', layer: 'main' });
      f.seg([ef, 0.12], [ef + kT, 0.12], { c: 'hl', w: 4 }); f.text(ef + kT, 0.12, tx`\(k_BT\)`, { small: true, dx: 4, anchor: 'start', layer: 'main' });
      L.h('p', 'lab-cap', c2, T(tx`Low-temperature heat capacity plotted as \(C/T\) against \(T^2\): electrons give the intercept \(\gamma\), phonons the slope \(\beta\). Solid: the measured \(\gamma\); dashed: the free-electron value. Drag the point.`, tx`低温の比熱を \(C/T\) として \(T^2\) に対して描いています。電子が切片 \(\gamma\) を、フォノンが傾き \(\beta\) を与えます。実線は測定された \(\gamma\)、破線は自由電子の値です。点をドラッグしてください。`));
      const ymax = Math.max(m.gObs, gF) + bL * 25 * 1.05;
      const g = L.fig(c2, { x: [0, 25], y: [0, ymax * 1.08], aspect: 0.8, maxH: 360, xlabel: tx`\(T^2\) (K²)`, ylabel: tx`\(C/T\) (mJ/mol K²)` });
      g.line([[0, gF], [25, gF + bL * 25]], { c: 'c3', w: 1.6, dash: '5 4' });
      g.line([[0, m.gObs], [25, m.gObs + bL * 25]], { c: 'c2', w: 2.6 });
      g.hline(m.gObs, { c: 'muted', w: 1, dash: '3 3' });
      g.handle(Tl * Tl, m.gObs + bL * Tl * Tl, { c: 'hl', axis: 'x', bounds: [0.04, 25, 0, ymax * 1.08], label: T('temperature', '温度'), onDrag: (x) => ctx.set('T', clamp(Math.round(Math.sqrt(Math.max(0.04, x)) / 0.05) * 0.05, 0.2, 5)) });
      L.legend(ctx.host, [{ c: 'c1', label: T('occupied states', '占有された状態') }, { c: 'c2', kind: 'fill', label: T('excited electrons', '励起された電子') }, { c: 'c4', kind: 'fill', label: T('holes left behind', '残された正孔') }, { c: 'c2', label: T(tx`\(\gamma_{\rm obs}+\beta T^2\)`, tx`\(\gamma_{\rm obs}+\beta T^2\)`) }, { c: 'c3', dash: true, label: T('free-electron γ', '自由電子の γ') }]);
      const cEl = m.gObs * Tl, cPh = bL * Tl ** 3, Tx = Math.sqrt(m.gObs / bL);
      ctx.readout([
        { k: T(tx`Fermi temperature \(T_F\); \(T/T_F\) at ${fmt(Th, 0)} K`, tx`フェルミ温度 \(T_F\)、${fmt(Th, 0)} K での \(T/T_F\)`), v: tx`\(${fmt(TF(m.n), 3)}\ \mathrm{K},\ ${fmt(Th / TF(m.n), 3)}\)` },
        { k: T(tx`\(\gamma\): free electrons, measured`, tx`\(\gamma\)：自由電子、測定値`), v: tx`\(${fmt(gF, 3)},\ ${fmt(m.gObs, 3)}\ \mathrm{mJ/(mol\,K^2)}\)`, tone: 'key' },
        { k: T(tx`thermal mass ratio \(\gamma_{\rm obs}/\gamma_{\rm free}\)`, tx`熱的有効質量比 \(\gamma_{\rm obs}/\gamma_{\rm free}\)`), v: fmt(m.gObs / gF, 3) },
        { k: T(tx`at ${fmt(Tl, 2)} K: electrons, phonons`, tx`${fmt(Tl, 2)} K で：電子、フォノン`), v: tx`\(${fmt(cEl, 3)},\ ${fmt(cPh, 3)}\ \mathrm{mJ/(mol\,K)}\)` },
        { k: T('electrons and phonons equal at', '電子とフォノンが等しくなる温度'), v: tx`\(${fmt(Tx, 3)}\ \mathrm{K}\)` },
      ], T(`Classically each electron would add 3k/2 to the heat capacity, as much as half the lattice. In fact only a fraction about T/T_F of them can be excited, so at room temperature the electrons add about 1% of the total, and they win only below ${fmt(Tx, 2)} K.`, `古典的には、各電子は比熱に 3k/2 を加え、格子の半分ほどにもなるはずです。実際に励起できるのは約 T/T_F の割合の電子だけなので、室温では電子の寄与は全体の約 1% で、電子が勝つのは ${fmt(Tx, 2)} K 以下だけです。`));
    },
  };
})();
