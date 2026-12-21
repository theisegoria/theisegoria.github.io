'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), rad = (d) => (d * PI) / 180;

  /* ---------------- models (no DOM) ---------------- */
  const MC2 = 0.51099895;                 // electron rest energy, MeV
  const ALPHA = 7.2973525643e-3, MC2eV = 510998.95, H_EV = 4.135667696e-15;
  // mass shell (units: MeV, c = 1 in the formulas below)
  const energy = (px, py, m = MC2, sgn = 1) => sgn * Math.sqrt(px * px + py * py + m * m);
  const boost = (E, px, eta) => [E * Math.cosh(eta) - px * Math.sinh(eta), px * Math.cosh(eta) - E * Math.sinh(eta)];
  const invariant = (E, px, py) => E * E - px * px - py * py;
  const vGroup = (E, px, py) => Math.hypot(px, py) / Math.abs(E);
  const vPhase = (E, px, py) => Math.abs(E) / Math.hypot(px, py);
  const kgDensity = (E, m = MC2) => E / m;     // rho / |phi|^2 for a plane wave

  // complex 4 x 4 matrices, entries [re, im]
  const Z0 = () => Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => [0, 0]));
  const cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  function mm(A, B) { const C = Z0(); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let r = 0, m = 0; for (let k = 0; k < 4; k++) { const p = cmul(A[i][k], B[k][j]); r += p[0]; m += p[1]; } C[i][j] = [r, m]; } return C; }
  const madd = (A, B, s = 1) => A.map((row, i) => row.map((z, j) => [z[0] + s * B[i][j][0], z[1] + s * B[i][j][1]]));
  const mscale = (A, s) => A.map((row) => row.map((z) => cmul(z, s)));
  const eye = (s = 1) => { const A = Z0(); for (let i = 0; i < 4; i++) A[i][i] = [s, 0]; return A; };
  const SIG = [null, [[[0, 0], [1, 0]], [[1, 0], [0, 0]]], [[[0, 0], [0, -1]], [[0, 1], [0, 0]]], [[[1, 0], [0, 0]], [[0, 0], [-1, 0]]]];
  const block = (a, b, c, d) => { const A = Z0(); const put = (B, r, s) => { if (!B) return; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) A[r + i][s + j] = B[i][j].slice(); }; put(a, 0, 0); put(b, 0, 2); put(c, 2, 0); put(d, 2, 2); return A; };
  const I2 = [[[1, 0], [0, 0]], [[0, 0], [1, 0]]], neg2 = (B) => B.map((r) => r.map((z) => [-z[0], -z[1]]));
  function gammas(rep) {
    const g0 = rep === 1 ? block(null, I2, I2, null) : block(I2, null, null, neg2(I2));
    return [g0, ...[1, 2, 3].map((k) => block(null, SIG[k], neg2(SIG[k]), null))];
  }
  const ETA = [1, -1, -1, -1];
  const anti = (A, B) => madd(mm(A, B), mm(B, A));
  const maxAbs = (A) => Math.max(...A.flat().map((z) => Math.hypot(z[0], z[1])));
  function gamma5(rep) { const g = gammas(rep); return mscale(mm(mm(g[0], g[1]), mm(g[2], g[3])), [0, 1]); }
  // rotation by theta about z acting on Dirac spinors: S = cos(theta/2) I + sin(theta/2) gamma^1 gamma^2
  function spinRot(theta, rep = 0) { const g = gammas(rep); return madd(eye(Math.cos(theta / 2)), mscale(mm(g[1], g[2]), [Math.sin(theta / 2), 0])); }
  const trace = (A) => [0, 1, 2, 3].reduce((s, i) => [s[0] + A[i][i][0], s[1] + A[i][i][1]], [0, 0]);

  // Dirac hydrogen-like levels (point nucleus, infinite mass)
  function diracE(n, j, Z) { const za = Z * ALPHA, k = j + 0.5, d = k - Math.sqrt(k * k - za * za); return MC2eV / Math.sqrt(1 + (za / (n - d)) ** 2); }
  const bohrE = (n, Z) => MC2eV * (1 - (Z * ALPHA) ** 2 / (2 * n * n));
  const pauliShift = (n, j, Z) => -MC2eV * (Z * ALPHA) ** 4 / (2 * n ** 4) * (n / (j + 0.5) - 0.75);
  const binding = (n, j, Z) => MC2eV - diracE(n, j, Z);
  const split2p = (Z) => diracE(2, 1.5, Z) - diracE(2, 0.5, Z);
  const M = { MC2, ALPHA, MC2eV, H_EV, energy, boost, invariant, vGroup, vPhase, kgDensity, gammas, gamma5, anti, mm, madd, maxAbs, eye, spinRot, trace, ETA, diracE, bohrE, pauliShift, binding, split2p };
  (window.LabModels = window.LabModels || {})['dirac-equation'] = M;

  /* ================= 1. the mass shell (3D) ================= */
  const PM = 2.5, SMAX = Math.asinh(PM / MC2);
  D['dirac-mass-shell'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx;
      const sg = v.sgn >= 0.5 ? -1 : 1;
      let px = v.px, py = v.py; const r0 = Math.hypot(px, py); if (r0 > PM) { px *= PM / r0; py *= PM / r0; }
      const E = energy(px, py, MC2, sg), [Eb, pxb] = boost(E, px, v.eta);
      st.cur = { px, py, E, Eb, pxb, eta: v.eta, sg };
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      L.setText(st.cap1, T(tx`The mass shell \(E^2=p^2c^2+m^2c^4\) of the electron in \((p_xc,\,p_yc,\,E)\), in MeV: the upper sheet (blue) holds the positive-energy plane waves, the lower (orange) the negative-energy ones, and the faint cone is light, \(E=\pm|\mathbf p|c\). The green curve is the orbit of the gold point under boosts along \(x\), and the black segment on the energy axis is the gap \(2mc^2\). Drag the gold point.`, tx`\((p_xc,\,p_yc,\,E)\) 空間（MeV 単位）での電子の質量殻 \(E^2=p^2c^2+m^2c^4\) です。上の葉（青）は正のエネルギーの平面波、下の葉（オレンジ）は負のエネルギーの平面波で、淡い円錐は光 \(E=\pm|\mathbf p|c\) です。緑の曲線は、金色の点の \(x\) 方向のブーストによる軌道で、エネルギー軸上の黒い線分は隙間 \(2mc^2\) です。金色の点をドラッグしてください。`));
      L.setText(st.cap2, T(tx`The slice at \(p_yc=${fmt(py, 2)}\ \mathrm{MeV}\): \(E=\pm\sqrt{p_x^2c^2+p_y^2c^2+m^2c^4}\), with the light lines dashed. The gold point and its boosted image (green) stay on one branch; the tangent at the gold point has slope \(dE/d(p_xc)\), the group velocity along \(x\) in units of \(c\). Drag the gold point.`, tx`\(p_yc=${fmt(py, 2)}\ \mathrm{MeV}\) での切り口 \(E=\pm\sqrt{p_x^2c^2+p_y^2c^2+m^2c^4}\) で、光の線は破線です。金色の点とそのブーストした像（緑）は 1 つの分枝にとどまります。金色の点での接線の傾き \(dE/d(p_xc)\) は、\(c\) を単位とした \(x\) 方向の群速度です。金色の点をドラッグしてください。`));
      const draw2D = () => {
        st.g2.replaceChildren();
        const c = st.cur, mEff = Math.sqrt(c.py * c.py + MC2 * MC2), Y = 3.2;
        const g = L.fig(st.g2, { x: [-PM, PM], y: [-Y, Y], aspect: 0.95, maxH: 420, xlabel: T(tx`\(p_xc\) (MeV)`, tx`\(p_xc\)（MeV）`), ylabel: T(tx`\(E\) (MeV)`, tx`\(E\)（MeV）`) });
        g.line(L.sample(-PM, PM, 2, (x) => [x, x]), { c: 'muted', w: 1.2, dash: '5 4' });
        g.line(L.sample(-PM, PM, 2, (x) => [x, -x]), { c: 'muted', w: 1.2, dash: '5 4' });
        g.line(L.sample(-PM, PM, 200, (x) => [x, Math.sqrt(x * x + mEff * mEff)]), { c: 'c1', w: 2.6 });
        g.line(L.sample(-PM, PM, 200, (x) => [x, -Math.sqrt(x * x + mEff * mEff)]), { c: 'c2', w: 2.6 });
        g.arrow([-1.9, -mEff], [-1.9, mEff], { c: 'ink', w: 1.2, layer: 'under' }); g.arrow([-1.9, mEff], [-1.9, -mEff], { c: 'ink', w: 1.2, layer: 'under' });
        g.text(-1.85, 0, Math.abs(c.py) < 0.005 ? tx`\(2mc^2\)` : tx`\(2\sqrt{m^2c^4+p_y^2c^2}\)`, { small: true, anchor: 'start', dx: 6, layer: 'main' });
        // tangent at the point
        const s = c.px / c.E, tl = 0.7;
        g.seg([c.px - tl, c.E - tl * s], [c.px + tl, c.E + tl * s], { c: 'hl', w: 1.6, dash: '3 3' });
        // orbit under x boosts, and the boosted point
        g.line(L.sample(-2.5, 2.5, 160, (h) => { const [e1, p1] = boost(c.E, c.px, h); return [clamp(p1, -PM * 1.2, PM * 1.2), clamp(e1, -Y * 1.2, Y * 1.2)]; }), { c: 'c3', w: 1.4, op: 0.6 });
        if (Math.abs(c.pxb) <= PM && Math.abs(c.Eb) <= Y) g.dot(c.pxb, c.Eb, { c: 'c3', r: 6 });
        g.handle(c.px, c.E, { c: 'hl', label: tx`\(p\)`, onDrag: (x) => ctx.set('px', clamp(Math.round(x * 100) / 100, -PM, PM)) });
      };
      draw2D();
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('positive-energy sheet', '正のエネルギーの葉') }, { c: 'c2', label: T('negative-energy sheet', '負のエネルギーの葉') }, { c: 'muted', dash: true, label: T(tx`light cone \(E=\pm|\mathbf p|c\)`, tx`光円錐 \(E=\pm|\mathbf p|c\)`) }, { c: 'c3', label: T('boost orbit and the boosted point', 'ブーストの軌道とブーストした点') }, { c: 'hl', kind: 'dot', label: T('the plane wave you choose', '選んだ平面波') }]);
      const p = Math.hypot(px, py);
      ctx.readout([
        { k: T(tx`energy \(E\)`, tx`エネルギー \(E\)`), v: tx`\(${fmt(E, 4)}\ \mathrm{MeV}\)`, tone: 'key' },
        { k: T(tx`invariant \(\sqrt{E^2-p^2c^2}\)`, tx`不変量 \(\sqrt{E^2-p^2c^2}\)`), v: tx`\(${fmt(Math.sqrt(Math.max(0, invariant(E, px, py))), 5)}\ \mathrm{MeV}\)` },
        { k: T(tx`group and phase velocity \(/c\)`, tx`群速度と位相速度 \(/c\)`), v: p > 1e-6 ? tx`\(${fmt(vGroup(E, px, py), 4)},\ ${fmt(vPhase(E, px, py), 4)}\)` : tx`\(0,\ \infty\)` },
        { k: T(tx`after the boost \(\eta=${fmt(v.eta, 2)}\): \(E'\), \(p_x'c\)`, tx`ブースト \(\eta=${fmt(v.eta, 2)}\) の後：\(E'\)、\(p_x'c\)`), v: tx`\(${fmt(Eb, 4)},\ ${fmt(pxb, 4)}\ \mathrm{MeV}\)` },
        { k: T(tx`Klein–Gordon density \(\rho/|\phi|^2=E/mc^2\)`, tx`クライン＝ゴルドン密度 \(\rho/|\phi|^2=E/mc^2\)`), v: tx`\(${fmt(kgDensity(E), 4)}\)`, tone: E < 0 ? 'warn' : 'good' },
      ], E < 0
        ? T(tx`A negative-energy solution: its Klein–Gordon density is negative, so it cannot be a probability. Boosting never brings it to the upper sheet; in field theory it describes a positron of energy \(${fmt(-E, 3)}\ \mathrm{MeV}\).`, tx`負のエネルギーの解です。クライン＝ゴルドン密度が負なので、確率にはなりえません。ブーストしても上の葉には移らず、場の量子論ではエネルギー \(${fmt(-E, 3)}\ \mathrm{MeV}\) の陽電子を記述します。`)
        : T(tx`The boosted point keeps \(E^2-p^2c^2=m^2c^4\) and stays on the upper sheet. A boost with \(\tanh\eta=p_xc/E\) would bring \(p_x\) to zero.`, tx`ブーストした点は \(E^2-p^2c^2=m^2c^4\) を保ち、上の葉にとどまります。\(\tanh\eta=p_xc/E\) のブーストをすれば \(p_x\) は 0 になります。`));

      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 1.05 : 0.95, maxH: 520, camera: [8.4, -9.3, 3.4], target: [0, 0, 0], fov: 33,
        label: T('The two-sheeted mass shell of the electron with the light cone. Drag to rotate; drag the gold point over a sheet.', '電子の 2 葉の質量殻と光円錐。ドラッグで回転でき、金色の点を葉の上でドラッグできます。'),
        init(S) {
          st.flat = false;
          const sheet = (sgn) => (u, w) => { const s = w * SMAX, pr = MC2 * Math.sinh(s); return [pr * Math.cos(u), pr * Math.sin(u), sgn * MC2 * Math.cosh(s)]; };
          st.up = S.surface(sheet(1), { u: [-PI, PI], v: [0, 1], nu: 96, nv: 40, c: 'c1', opacity: 0.72, rough: 0.3, wire: true, wireEvery: 8 });
          st.dn = S.surface(sheet(-1), { u: [-PI, PI], v: [0, 1], nu: 96, nv: 40, c: 'c2', opacity: 0.72, rough: 0.3, wire: true, wireEvery: 8 });
          const cone = (sgn) => (u, w) => [PM * w * Math.cos(u), PM * w * Math.sin(u), sgn * PM * w];
          st.cu = S.surface(cone(1), { u: [-PI, PI], v: [0, 1], nu: 64, nv: 8, c: 'muted', opacity: 0.12, rough: 0.6 });
          st.cd = S.surface(cone(-1), { u: [-PI, PI], v: [0, 1], nu: 64, nv: 8, c: 'muted', opacity: 0.12, rough: 0.6 });
          [st.cu, st.cd].forEach((m) => { m.castShadow = false; });
          S.axes({ len: 2.9, names: [tx`\(p_xc\)`, tx`\(p_yc\)`, tx`\(E\)`], neg: true });
          st.orbit = S.tube([[0, 0, 1], [0, 0, 1.01]], { c: 'c3', r: 0.022 });
          st.pb = S.sphere([0, 0, 1], 0.08, { c: 'c3' });
          st.gap = S.lines([[[0, 0, -MC2], [0, 0, MC2]]], { c: 'ink', opacity: 0.9 });
          st.h = S.handle([0, 0, 1], { c: 'hl', r: 0.09, facing: true, label: tx`\(p\)`, onDrag: (q) => {
            let x = q.x, y = q.y; const r = Math.hypot(x, y); if (r > PM) { x *= PM / r; y *= PM / r; }
            x = Math.round(x * 100) / 100; y = Math.round(y * 100) / 100;
            st.ctx.set('px', x, true); st.ctx.set('py', y);
            return [x, y, energy(x, y, MC2, st.cur.sg)];
          } });
        },
        update(S) {
          const c = st.cur;
          st.h.at([c.px, c.py, c.E]);
          const pts = L.sample(-2.6, 2.6, 140, (h) => { const [e1, p1] = boost(c.E, c.px, h); return [p1, c.py, e1 + 0.025 * Math.sign(e1)]; }).filter((q) => Math.hypot(q[0], q[1]) <= PM && Math.abs(q[2]) <= 2.62);
          if (pts.length > 1) st.orbit.update(pts);
          st.pb.at([c.pxb, c.py, c.Eb]); st.pb.visible = Math.hypot(c.pxb, c.py) <= PM;
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const c = st.cur, f = L.fig(st.v3, { x: [-PM, PM], y: [-3.2, 3.2], aspect: 1, maxH: 420, xlabel: T(tx`\(p_xc\) (MeV), at \(p_y=0\)`, tx`\(p_xc\)（MeV）、\(p_y=0\)`), ylabel: tx`\(E\)` });
          for (const s of [1, -1]) f.line(L.sample(-PM, PM, 160, (x) => [x, s * Math.sqrt(x * x + MC2 * MC2)]), { c: s > 0 ? 'c1' : 'c2', w: 2.4 });
          f.dot(c.px, energy(c.px, 0, MC2, c.sg), { c: 'hl', r: 6 });
          L.setText(st.cap1, T('The mass shell cut at zero transverse momentum: the two branches of the hyperbola.', '横方向の運動量 0 での質量殻の切り口で、双曲線の 2 つの分枝です。'));
        },
      });
    },
  };

  /* ================= 2. Dirac matrices ================= */
  const cellTex = (z) => {
    const re = Math.abs(z[0]) < 1e-9 ? 0 : z[0], im = Math.abs(z[1]) < 1e-9 ? 0 : z[1];
    const num = (x) => (Math.abs(x - Math.round(x)) < 1e-9 ? String(Math.round(x)) : fmt(x, 2));
    if (!re && !im) return '0';
    if (!im) return tx`\(${num(re)}\)`;
    const ims = Math.abs(im) === 1 ? 'i' : `${num(Math.abs(im))}i`;
    if (!re) return tx`\(${im < 0 ? '-' : ''}${ims}\)`;
    const mag = Math.hypot(re, im), ph = Math.round((Math.atan2(im, re) * 180) / PI);
    return tx`\(${Math.abs(mag - 1) < 1e-9 ? '' : num(mag)}e^{${ph < 0 ? '-' : ''}i${Math.abs(ph)}^\circ}\)`;
  };
  const cellCol = (z) => { if (Math.hypot(z[0], z[1]) < 1e-9) return null; return Math.abs(z[0]) >= Math.abs(z[1]) ? (z[0] > 0 ? 'c1' : 'c2') : (z[1] > 0 ? 'c3' : 'c4'); };
  function drawGrid(f, A, x0, y0, s, title) {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const z = A[i][j], col = cellCol(z), x = x0 + j * s, y = y0 + (3 - i) * s;
      f.rect(x, y, s * 0.94, s * 0.94, col ? { c: col, fill: col, fo: 0.16 + 0.3 * Math.min(1, Math.hypot(z[0], z[1]) / 2), w: 1 } : { c: 'muted', fill: 'plate', fo: 0.4, w: 0.6, op: 0.4 });
      f.text(x + s * 0.47, y + s * 0.47, cellTex(z), { small: true, anchor: 'middle', dy: 4, c: col ? 'ink' : 'muted', layer: 'main' });
    }
    f.seg([x0 + 2 * s - 0.03 * s, y0 - 0.05 * s], [x0 + 2 * s - 0.03 * s, y0 + 4 * s], { c: 'muted', w: 1, dash: '2 3' });
    f.seg([x0 - 0.05 * s, y0 + 2 * s - 0.03 * s], [x0 + 4 * s, y0 + 2 * s - 0.03 * s], { c: 'muted', w: 1, dash: '2 3' });
    f.text(x0 + 2 * s, y0 + 4 * s + 0.18, title, { anchor: 'middle', dy: -2, layer: 'main' });
  }
  D['dirac-clifford'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const mu = Math.round(v.mu), nu = Math.round(v.nu), rep = Math.round(v.rep), th = rad(v.th), g = gammas(rep);
      const A = anti(g[mu], g[nu]), target = mu === nu ? eye(2 * ETA[mu]) : eye(0), err = maxAbs(madd(A, target, -1));
      L.h('p', 'lab-cap', ctx.host, T(tx`The ${rep ? 'Weyl' : 'Dirac'} representation: \(\gamma^{${mu}}\), \(\gamma^{${nu}}\) and their anticommutator, entry by entry. Blue cells are \(+\), orange \(-\), teal \(+i\), violet \(-i\); dashed lines mark the \(2\times2\) blocks.`, tx`${rep ? 'ワイル' : 'ディラック'}表示での \(\gamma^{${mu}}\)、\(\gamma^{${nu}}\) とその反交換子を成分ごとに示しています。青のマスは \(+\)、オレンジは \(-\)、青緑は \(+i\)、紫は \(-i\) で、破線は \(2\times2\) のブロックの境目です。`));
      const s = 1, W = 14.6;
      const f = L.fig(ctx.host, { x: [-0.2, W], y: [-0.2, 4.9], equal: true, axes: false, grid: false, maxH: 300 });
      drawGrid(f, g[mu], 0, 0, s, tx`\(\gamma^{${mu}}\)`);
      drawGrid(f, g[nu], 5.2, 0, s, tx`\(\gamma^{${nu}}\)`);
      drawGrid(f, A, 10.4, 0, s, tx`\(\{\gamma^{${mu}},\gamma^{${nu}}\}\)`);
      f.text(4.6, 2, tx`\(\times\)`, { anchor: 'middle', dy: 5, c: 'muted', layer: 'main' });
      f.text(9.8, 2, tx`\(\to\)`, { anchor: 'middle', dy: 5, c: 'muted', layer: 'main' });

      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`A rotation by \(\theta\) about \(z\) multiplies the spin-up components of \(\psi\) by \(e^{-i\theta/2}\): its real part (blue) and imaginary part (orange) against \(\theta\), with a vector component \(\cos\theta\) (dashed) for comparison. Drag the gold point.`, tx`\(z\) 軸のまわりの角 \(\theta\) の回転は、\(\psi\) のスピン上向きの成分に \(e^{-i\theta/2}\) を掛けます。その実部（青）と虚部（オレンジ）を \(\theta\) に対して描き、比較のためにベクトルの成分 \(\cos\theta\)（破線）も示しています。金色の点をドラッグしてください。`));
      L.h('p', 'lab-cap', c2, T(tx`The spinor rotation \(S(\theta)=\cos\tfrac\theta2\,I+\sin\tfrac\theta2\,\gamma^1\gamma^2\) at the angle shown.`, tx`表示している角度でのスピノルの回転 \(S(\theta)=\cos\tfrac\theta2\,I+\sin\tfrac\theta2\,\gamma^1\gamma^2\) です。`));
      const TH = 4 * PI;
      const gp = L.fig(c1, { x: [0, TH], y: [-1.25, 1.5], aspect: 0.62, maxH: 320, xlabel: T(tx`\(\theta\)`, tx`\(\theta\)`), ylabel: T('component', '成分'), ticksX: [[0, '0'], [PI, 'π'], [2 * PI, '2π'], [3 * PI, '3π'], [4 * PI, '4π']] });
      gp.vline(2 * PI, { c: 'muted', w: 1, dash: '2 4' });
      gp.line(L.sample(0, TH, 300, (t) => [t, Math.cos(t)]), { c: 'muted', w: 1.4, dash: '6 4' });
      gp.line(L.sample(0, TH, 300, (t) => [t, Math.cos(t / 2)]), { c: 'c1', w: 2.6 });
      gp.line(L.sample(0, TH, 300, (t) => [t, -Math.sin(t / 2)]), { c: 'c2', w: 2.2 });
      gp.text(2 * PI, 1.24, T(tx`\(2\pi\): \(S=-I\)`, tx`\(2\pi\)：\(S=-I\)`), { small: true, anchor: 'end', dx: -8, layer: 'main' });
      const sh = L.h('div', '', c2);
      const drawS = (t) => {
        sh.replaceChildren();
        const fs = L.fig(sh, { x: [-0.2, 4.2], y: [-0.2, 4.9], equal: true, axes: false, grid: false, maxH: 280 });
        drawGrid(fs, spinRot(t, rep), 0, 0, 1, tx`\(S(${fmt((t * 180) / PI, 0)}^\circ)\)`);
      };
      const mark = (t) => {
        gp.clear('over');
        gp.vline(t, { c: 'hl', w: 1.4, layer: 'over' });
        gp.dot(t, Math.cos(t / 2), { c: 'c1', r: 5, layer: 'over' }); gp.dot(t, -Math.sin(t / 2), { c: 'c2', r: 5, layer: 'over' });
      };
      mark(th); drawS(th);
      gp.handle(th, -1.15, { c: 'hl', axis: 'x', bounds: [0, TH, -1.15, -1.15], label: tx`\(\theta\)`, onDrag: (x) => ctx.set('th', clamp(Math.round((x * 180) / PI), 0, 720)) });
      ctx.state.anim = L.animator(ctx.host, (dt, t, lb) => {
        const tt = Math.min(TH, t * 1.6), done = tt >= TH;
        const show = done ? th : tt; mark(show); drawS(show);
        lb.textContent = done ? '' : T(`${Math.round((tt * 180) / PI)}°`, `${Math.round((tt * 180) / PI)}°`);
        return !done;
      }, { autoplay: false, once: true, initialT: 1e6, playLabel: T('Play: two full turns', '再生：2 回転') });
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`\(\mathrm{Re}\,e^{-i\theta/2}\), and \(+\) entries`, tx`\(\mathrm{Re}\,e^{-i\theta/2}\)、\(+\) の成分`) }, { c: 'c2', label: T(tx`\(\mathrm{Im}\,e^{-i\theta/2}\), and \(-\) entries`, tx`\(\mathrm{Im}\,e^{-i\theta/2}\)、\(-\) の成分`) }, { c: 'muted', dash: true, label: T(tx`a vector component \(\cos\theta\)`, tx`ベクトルの成分 \(\cos\theta\)`) }, { c: 'c3', kind: 'fill', label: tx`\(+i\)` }, { c: 'c4', kind: 'fill', label: tx`\(-i\)` }]);
      const S = spinRot(th, rep), isMinus = maxAbs(madd(S, eye(-1), -1)) < 1e-9, isPlus = maxAbs(madd(S, eye(1), -1)) < 1e-9;
      const tr = trace(g[mu]), g5 = gamma5(rep);
      ctx.readout([
        { k: tx`\(\max|\{\gamma^{${mu}},\gamma^{${nu}}\}-2\eta^{${mu}${nu}}I|\)`, v: tx`\(${err < 1e-12 ? '0' : fmt(err, 3)}\)`, tone: err < 1e-12 ? 'good' : 'warn' },
        { k: tx`\(2\eta^{${mu}${nu}}\)`, v: tx`\(${mu === nu ? 2 * ETA[mu] : 0}\)`, tone: 'key' },
        { k: T(tx`\(\operatorname{tr}\gamma^{${mu}}\), \((\gamma^5)^2\)`, tx`\(\operatorname{tr}\gamma^{${mu}}\)、\((\gamma^5)^2\)`), v: tx`\(${fmt(tr[0], 3)},\ ${maxAbs(madd(mm(g5, g5), eye(1), -1)) < 1e-12 ? 'I' : '?'}\)` },
        { k: T(tx`spinor phases at \(\theta=${Math.round(v.th)}^\circ\)`, tx`\(\theta=${Math.round(v.th)}^\circ\) でのスピノルの位相`), v: (() => { const cc = Math.abs(Math.cos(th / 2)) < 5e-4 ? 0 : Math.cos(th / 2), ss = Math.abs(Math.sin(th / 2)) < 5e-4 ? 0 : Math.sin(th / 2); return !ss ? tx`\(e^{\mp i\theta/2}=${fmt(cc, 3)}\)` : !cc ? tx`\(e^{\mp i\theta/2}=\mp${fmt(ss, 3)}i\)` : tx`\(e^{\mp i\theta/2}=${fmt(cc, 3)}\mp${fmt(ss, 3)}i\)`; })() },
        { k: T('rotation of a spinor', 'スピノルの回転'), v: isMinus ? tx`\(S=-I\)` : isPlus ? tx`\(S=I\)` : T('neither', 'どちらでもない'), tone: isMinus ? 'warn' : isPlus ? 'good' : undefined },
      ], T(tx`Spin along \(z\): \(\tfrac{\hbar}{2}\Sigma_3\) has eigenvalues \(\pm\tfrac{\hbar}{2}\), and \(\tfrac{i}{2}\gamma^1\gamma^2=\tfrac12\Sigma_3\). A vector returns at \(2\pi\); a spinor needs \(4\pi\).`, tx`\(z\) 方向のスピン \(\tfrac{\hbar}{2}\Sigma_3\) の固有値は \(\pm\tfrac{\hbar}{2}\) で、\(\tfrac{i}{2}\gamma^1\gamma^2=\tfrac12\Sigma_3\) です。ベクトルは \(2\pi\) で戻りますが、スピノルには \(4\pi\) が必要です。`));
    },
  };

  /* ================= 3. fine structure ================= */
  const LEVELS = [[1, 0, 0.5], [2, 0, 0.5], [2, 1, 0.5], [2, 1, 1.5], [3, 0, 0.5], [3, 1, 0.5], [3, 1, 1.5], [3, 2, 1.5], [3, 2, 2.5]];
  const LET = ['s', 'p', 'd'], JC = { 0.5: 'c1', 1.5: 'c2', 2.5: 'c3' }, JT = { 0.5: '1/2', 1.5: '3/2', 2.5: '5/2' };
  const colX = (n, l) => (n === 1 ? 0.6 : n === 2 ? 2 + l * 1.05 : 4.5 + l * 1.05);
  D['dirac-fine-structure'] = {
    render(ctx, v) {
      const Z = Math.round(v.Z), za = Z * ALPHA, unit = MC2eV * za ** 4;
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Shift of each level \(n l_j\) from its Bohr energy, in units of \((Z\alpha)^4mc^2\) and multiplied by \(n^3\) so that every shell fits one scale, for \(Z=${Z}\): solid bars from the exact Dirac formula, dashed ticks from the leading-order fine-structure term. Levels with the same \(n\) and \(j\) sit at the same height.`, tx`\(Z=${Z}\) で、各準位 \(n l_j\) のボーアのエネルギーからのずれを \((Z\alpha)^4mc^2\) を単位とし、すべての殻が 1 つの目盛りに収まるように \(n^3\) を掛けて示しています。実線の棒は厳密なディラックの公式、破線の目盛りは最低次の微細構造項です。\(n\) と \(j\) が同じ準位は同じ高さにあります。`));
      const ys = LEVELS.map(([n, l, j]) => (n ** 3 * (diracE(n, j, Z) - bohrE(n, Z))) / unit), yp = LEVELS.map(([n, l, j]) => (n ** 3 * pauliShift(n, j, Z)) / unit);
      const ylo = Math.min(...ys, ...yp) * 1.1, yhi = -ylo * 0.06;
      const f = L.fig(c1, { x: [0, 7.3], y: [ylo, yhi - ylo * 0.05], aspect: 0.85, maxH: 430, xlabel: T('level', '準位'), ylabel: tx`\(n^3\Delta E/(Z\alpha)^4mc^2\)`, ticksX: [[0.6, '1s'], [2, '2s'], [3.05, '2p'], [4.5, '3s'], [5.55, '3p'], [6.6, '3d']], grid: false });
      f.hline(0, { c: 'muted', w: 1, dash: '2 4' });
      f.text(1.3, 0, T('Bohr level', 'ボーアの準位'), { small: true, anchor: 'middle', dy: -6, c: 'muted', layer: 'main' });
      LEVELS.forEach(([n, l, j], i) => {
        const x = colX(n, l), w = 0.3, jo = 0;
        f.seg([x - w + jo, yp[i]], [x + w + jo, yp[i]], { c: 'muted', w: 1.4, dash: '3 3' });
        f.seg([x - w + jo, ys[i]], [x + w + jo, ys[i]], { c: JC[j], w: 3.4 });
        f.text(x, ys[i], tx`\(${n}${LET[l]}_{${JT[j]}}\)`, { small: true, anchor: 'middle', dy: -7, c: JC[j], layer: 'main' });
      });
      L.h('p', 'lab-cap', c2, T(tx`The \(n=2\) splitting \(E(2p_{3/2})-E(2p_{1/2})\) against \(Z\), on a log scale: exact (violet) and the leading-order \(mc^2(Z\alpha)^4/32\) (dashed). They part company at large \(Z\). Drag the gold point.`, tx`\(n=2\) の分裂 \(E(2p_{3/2})-E(2p_{1/2})\) を \(Z\) に対して対数目盛で示しています。厳密な値（紫）と最低次の \(mc^2(Z\alpha)^4/32\)（破線）で、大きな \(Z\) で食い違います。金色の点をドラッグしてください。`));
      const g = L.fig(c2, { x: [0, 140], y: [-5, 5.5], aspect: 0.78, maxH: 400, xlabel: tx`\(Z\)`, ylabel: T(tx`\(\log_{10}\) splitting (eV)`, tx`分裂の \(\log_{10}\)（eV）`) });
      g.line(L.sample(1, 137, 272, (z) => [z, Math.log10(MC2eV * (z * ALPHA) ** 4 / 32)]), { c: 'muted', w: 1.8, dash: '6 4' });
      g.line(L.sample(1, 137, 272, (z) => [z, Math.log10(split2p(z))]), { c: 'c4', w: 2.6 });
      for (const [zz, nm] of [[1, 'H'], [26, 'Fe'], [92, 'U']]) { g.dot(zz, Math.log10(split2p(zz)), { c: 'ink', r: 3.2 }); g.text(zz, Math.log10(split2p(zz)), nm, { small: true, anchor: 'end', dx: -6, dy: -6, layer: 'main' }); }
      g.vline(Z, { c: 'hl', w: 1.4 });
      g.dot(Z, Math.log10(split2p(Z)), { c: 'c4', r: 5 });
      g.handle(Z, -4.4, { c: 'hl', axis: 'x', bounds: [1, 137, -4.4, -4.4], label: tx`\(Z\)`, onDrag: (x) => ctx.set('Z', clamp(Math.round(x), 1, 137)) });
      L.legend(ctx.host, [{ c: 'c1', label: tx`\(j=\tfrac12\)` }, { c: 'c2', label: tx`\(j=\tfrac32\)` }, { c: 'c3', label: tx`\(j=\tfrac52\)` }, { c: 'muted', dash: true, label: T('leading-order formula', '最低次の公式') }, { c: 'c4', label: T('exact splitting', '厳密な分裂') }]);
      const sp = split2p(Z), b1 = binding(1, 0.5, Z), bb = MC2eV * za * za / 2;
      const eu = (x) => (x >= 1e3 ? tx`\(${fmt(x / 1e3, 4)}\ \mathrm{keV}\)` : tx`\(${fmt(x, 4)}\ \mathrm{eV}\)`);
      ctx.readout([
        { k: tx`\(Z\alpha\)`, v: tx`\(${fmt(za, 4)}\)`, tone: 'key' },
        { k: T(tx`splitting \(2p_{3/2}-2p_{1/2}\)`, tx`分裂 \(2p_{3/2}-2p_{1/2}\)`), v: eu(sp) },
        { k: T('as a frequency', '周波数にすると'), v: sp / H_EV >= 1e18 ? tx`\(${fmt(sp / H_EV / 1e18, 4)}\ \mathrm{EHz}\)` : sp / H_EV >= 1e15 ? tx`\(${fmt(sp / H_EV / 1e15, 4)}\ \mathrm{PHz}\)` : sp / H_EV >= 1e12 ? tx`\(${fmt(sp / H_EV / 1e12, 4)}\ \mathrm{THz}\)` : tx`\(${fmt(sp / H_EV / 1e9, 4)}\ \mathrm{GHz}\)` },
        { k: T(tx`leading order \(mc^2(Z\alpha)^4/32\)`, tx`最低次 \(mc^2(Z\alpha)^4/32\)`), v: eu(MC2eV * za ** 4 / 32) },
        { k: T(tx`\(1s\) binding: Dirac, Bohr`, tx`\(1s\) の束縛エネルギー：ディラック、ボーア`), v: tx`${eu(b1)},\ ${eu(bb)}`, tone: b1 / bb > 1.05 ? 'warn' : undefined },
      ], Z === 1
        ? T(tx`Hydrogen: the fine structure is a few parts in \(10^5\) of the Bohr energies, and the leading-order formula agrees with the exact one to about \(3\times10^{-5}\) of the splitting.`, tx`水素では、微細構造はボーアのエネルギーの \(10^5\) 分の数程度で、最低次の公式は分裂の約 \(3\times10^{-5}\) の精度で厳密な公式と一致します。`)
        : T(tx`At \(Z\alpha=${fmt(za, 3)}\) the exact splitting is ${fmt(sp / (MC2eV * za ** 4 / 32), 3)} times the leading-order value. Higher orders in \((Z\alpha)^2\) matter in heavy ions, and at \(Z\alpha=1\) the \(j=\tfrac12\) levels of a point nucleus cease to exist.`, tx`\(Z\alpha=${fmt(za, 3)}\) では、厳密な分裂は最低次の値の ${fmt(sp / (MC2eV * za ** 4 / 32), 3)} 倍です。重いイオンでは \((Z\alpha)^2\) の高次が効き、\(Z\alpha=1\) で点状の原子核の \(j=\tfrac12\) の準位は存在しなくなります。`));
    },
  };
})();
