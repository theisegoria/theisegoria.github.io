'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const nt = (x, d = 3) => { const s = (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d); return s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s; };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

  /* ---------------- models (no DOM) ----------------
   * Two-level atom driven near resonance, rotating-wave approximation, hbar = 1, angular frequencies in rad/us.
   * Rotating-frame Hamiltonian H = (Omega/2) sigma_x - (Delta/2) sigma_z with |e> up; the Bloch vector obeys
   * dr/dt = W x r with W = (Omega, 0, -Delta), so it turns about W at the generalized Rabi frequency |W|.
   * From the ground state (0,0,-1): P_e(t) = (Omega^2/W^2) sin^2(W t/2).
   */
  const rabiW = (Om, De) => Math.hypot(Om, De);
  const rabiP = (Om, De, t) => { const W = rabiW(Om, De); return W ? ((Om * Om) / (W * W)) * Math.sin((W * t) / 2) ** 2 : 0; };
  function bloch(Om, De, t, r0 = [0, 0, -1]) {
    const W = rabiW(Om, De); if (!W) return r0.slice();
    const n = [Om / W, 0, -De / W], th = W * t, c = Math.cos(th), s = Math.sin(th), k = cross(n, r0), d = dot(n, r0);
    return [0, 1, 2].map((i) => r0[i] * c + k[i] * s + n[i] * d * (1 - c));
  }
  // exact amplitudes by RK4 on the Schrodinger equation, for the checks: i c' = H c
  function rabiRK4(Om, De, t, steps = 4000) {
    let g = [1, 0], e = [0, 0]; const h = t / steps;   // complex as [re, im]
    const f = (g, e) => {   // i dg/dt = (De/2) g + (Om/2) e ; i de/dt = (Om/2) g - (De/2) e
      const Hg = [(De / 2) * g[0] + (Om / 2) * e[0], (De / 2) * g[1] + (Om / 2) * e[1]], He = [(Om / 2) * g[0] - (De / 2) * e[0], (Om / 2) * g[1] - (De / 2) * e[1]];
      return [[Hg[1], -Hg[0]], [He[1], -He[0]]];   // -i H c
    };
    const ax = (a, b, s) => [a[0] + s * b[0], a[1] + s * b[1]];
    for (let i = 0; i < steps; i++) {
      const k1 = f(g, e), k2 = f(ax(g, k1[0], h / 2), ax(e, k1[1], h / 2)), k3 = f(ax(g, k2[0], h / 2), ax(e, k2[1], h / 2)), k4 = f(ax(g, k3[0], h), ax(e, k3[1], h));
      g = [0, 1].map((j) => g[j] + (h / 6) * (k1[0][j] + 2 * k2[0][j] + 2 * k3[0][j] + k4[0][j])); e = [0, 1].map((j) => e[j] + (h / 6) * (k1[1][j] + 2 * k2[1][j] + 2 * k3[1][j] + k4[1][j]));
    }
    return { pg: g[0] ** 2 + g[1] ** 2, pe: e[0] ** 2 + e[1] ** 2 };
  }

  /* A discrete state |0> at energy 0 coupled with strength V to a ladder of levels eps_n = (n + 1/2) delta, |eps_n| < B.
   * First order: P1(t) = sum_n V^2 sin^2(eps_n t/2)/(eps_n/2)^2. Golden rule: Gamma = 2 pi V^2 rho, rho = 1/delta.
   * Exact: eigenvalues E of the bordered matrix solve E = sum_n V^2/(E - eps_n); the weight of |0> in eigenstate k is
   * w_k = 1/(1 + sum_n V^2/(E_k - eps_n)^2), and the survival amplitude is A(t) = sum_k w_k e^{-i E_k t}.
   */
  const BAND = 4;
  function ladder(delta, B = BAND) { const out = []; const N = Math.floor(B / delta - 0.5); for (let n = -N - 1; n <= N; n++) out.push((n + 0.5) * delta); return out; }
  const sinc2 = (w, t) => (Math.abs(w) < 1e-9 ? t * t : (Math.sin((w * t) / 2) / (w / 2)) ** 2);
  const firstOrder = (V, eps, t) => eps.reduce((s, e) => s + V * V * sinc2(e, t), 0);
  const gamma = (V, delta) => (TAU * V * V) / delta;
  function spectrum(V, eps) {
    const V2 = V * V, f = (E) => { let s = E; for (const e of eps) s -= V2 / (E - e); return s; };
    const poles = [-1e3 - 10, ...eps, 1e3 + 10], E = [], w = [];
    for (let k = 0; k + 1 < poles.length; k++) {
      let lo = poles[k], hi = poles[k + 1];
      if (k > 0) lo += 1e-12 * (1 + Math.abs(lo)); if (k + 1 < poles.length - 1) hi -= 1e-12 * (1 + Math.abs(hi));
      for (let it = 0; it < 90; it++) { const m = 0.5 * (lo + hi); if (f(m) < 0) lo = m; else hi = m; }
      const x = 0.5 * (lo + hi); E.push(x); let s = 1; for (const e of eps) s += V2 / (x - e) ** 2; w.push(1 / s);
    }
    return { E, w };
  }
  function survival(sp, t) { let re = 0, im = 0; for (let k = 0; k < sp.E.length; k++) { re += sp.w[k] * Math.cos(sp.E[k] * t); im -= sp.w[k] * Math.sin(sp.E[k] * t); } return re * re + im * im; }

  /* Hydrogen electric-dipole transitions (spinless, reduced mass). R_nl in units of the reduced Bohr radius a_mu.
   * A(nl -> n'l') = (4 alpha omega^3 / 3 c^2) (l_> / (2l + 1)) |<R_n'l'| r |R_nl>|^2, with l' = l +- 1 and l_> = max(l, l').
   */
  const ALPHA = 7.2973525693e-3, C = 299792458, HBAR_EV = 6.582119569e-16, A0 = 5.29177210903e-11, MU = 1 / (1 + 1 / 1836.15267343);
  const RY = 13.605693122994 * MU;                      // eV, reduced-mass Rydberg energy
  const energy = (n) => -RY / (n * n);
  const omega = (n, n2) => (energy(n) - energy(n2)) / HBAR_EV;   // rad/s
  const wavelength = (n, n2) => (TAU * C) / omega(n, n2) * 1e9;   // nm (vacuum)
  const fact = (k) => { let f = 1; for (let i = 2; i <= k; i++) f *= i; return f; };
  function laguerre(k, a, x) { if (k === 0) return 1; let p0 = 1, p1 = 1 + a - x; for (let j = 1; j < k; j++) { const p2 = ((2 * j + 1 + a - x) * p1 - (j + a) * p0) / (j + 1); p0 = p1; p1 = p2; } return p1; }
  function radial(n, l, r) { const rho = (2 * r) / n, N = Math.sqrt((2 / n) ** 3 * fact(n - l - 1) / (2 * n * fact(n + l))); return N * rho ** l * Math.exp(-rho / 2) * laguerre(n - l - 1, 2 * l + 1, rho); }
  // <R_n'l'| r |R_nl> = int R R r^3 dr, Simpson's rule
  function radialIntegral(n, l, n2, l2, N = 6000) {
    const rmax = 12 * Math.max(n, n2) ** 2 + 30, h = rmax / N; let s = 0;
    for (let i = 0; i <= N; i++) { const r = i * h, w = i === 0 || i === N ? 1 : i % 2 ? 4 : 2; s += w * radial(n, l, r) * radial(n2, l2, r) * r ** 3; }
    return (s * h) / 3;
  }
  const allowed = (l, l2) => Math.abs(l - l2) === 1;
  function einsteinA(n, l, n2, l2) {
    if (!allowed(l, l2) || n2 >= n || l2 >= n2) return 0;
    const I = radialIntegral(n, l, n2, l2) * (A0 / MU), w = omega(n, n2);
    return ((4 * ALPHA * w ** 3) / (3 * C * C)) * (Math.max(l, l2) / (2 * l + 1)) * I * I;
  }
  function decays(n, l) { const out = []; for (let n2 = 1; n2 < n; n2++) for (const l2 of [l - 1, l + 1]) if (l2 >= 0 && l2 < n2) out.push({ n2, l2, A: einsteinA(n, l, n2, l2) }); return out; }
  const lifetime = (n, l) => { const s = decays(n, l).reduce((a, d) => a + d.A, 0); return s ? 1 / s : Infinity; };
  const M = { rabiW, rabiP, bloch, rabiRK4, BAND, ladder, sinc2, firstOrder, gamma, spectrum, survival, energy, omega, wavelength, laguerre, radial, radialIntegral, allowed, einsteinA, decays, lifetime };
  (window.LabModels = window.LabModels || {})['time-dependent-perturbation'] = M;

  /* ================= 1. Rabi oscillations on the Bloch sphere (3D) ================= */
  const TMAX = 4;   // microseconds
  D['tdp-rabi'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2); st.ah = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const Om = TAU * v.om, De = TAU * v.det, W = rabiW(Om, De), Pmax = (Om * Om) / (W * W);
      st.cur = { Om, De, W, Pmax };
      L.setText(st.cap1, T(tx`The Bloch sphere of a two-level atom in the frame rotating with the drive: ground state \(|g\rangle\) at the south pole, excited state \(|e\rangle\) at the north. The state vector (gold) precesses about the drive vector \(\vec\Omega=(\Omega,0,-\Delta)\) (orange), tracing a cone. On resonance the cone passes through both poles; detuning tilts it and the atom never fully inverts. Drag the orange tip to set the detuning.`, tx`駆動とともに回転する座標系で見た二準位原子のブロッホ球です。基底状態 \(|g\rangle\) が南極、励起状態 \(|e\rangle\) が北極にあります。状態ベクトル（金色）は駆動ベクトル \(\vec\Omega=(\Omega,0,-\Delta)\)（橙）のまわりを歳差運動し、円錐を描きます。共鳴ではこの円錐が両極を通りますが、離調があると傾き、原子は完全には反転しません。橙の先端をドラッグすると離調が変わります。`));
      L.setText(st.cap2, T(tx`The excited-state probability \(P_e(t)=\frac{\Omega^2}{\Omega^2+\Delta^2}\sin^2\!\big(\tfrac12\sqrt{\Omega^2+\Delta^2}\,t\big)\) against pulse length. Detuning lowers the amplitude and raises the frequency. Drag the gold point along the curve, or Play.`, tx`励起状態の確率 \(P_e(t)=\frac{\Omega^2}{\Omega^2+\Delta^2}\sin^2\!\big(\tfrac12\sqrt{\Omega^2+\Delta^2}\,t\big)\) をパルスの長さに対して描いています。離調は振幅を下げ、振動数を上げます。金色の点を曲線に沿ってドラッグするか、再生してください。`));
      const draw2 = (t) => {
        st.g2.replaceChildren();
        const f = L.fig(st.g2, { x: [0, TMAX], y: [0, 1.08], aspect: 0.74, maxH: 360, xlabel: T(tx`pulse length \(t\) (\(\mu\)s)`, tx`パルスの長さ \(t\)（\(\mu\)s）`), ylabel: tx`\(P_e\)` });
        f.line(L.sample(0, TMAX, 400, (x) => [x, Math.sin((Om * x) / 2) ** 2]), { c: 'muted', w: 1.3, dash: '4 3' });
        f.hline(Pmax, { c: 'c3', dash: '5 4', w: 1.3 });
        f.text(TMAX, Pmax, tx`\(\Omega^2/(\Omega^2+\Delta^2)\)`, { anchor: 'end', dy: Pmax > 0.9 ? 14 : -6, small: true, c: 'c3', layer: 'main' });
        f.line(L.sample(0, TMAX, 400, (x) => [x, rabiP(Om, De, x)]), { c: 'c1', w: 2.6 });
        f.vline(t, { c: 'hl', w: 1.2, dash: '3 3' });
        f.handle(t, rabiP(Om, De, t), { c: 'hl', axis: 'x', bounds: [0, TMAX, 0, 1], label: T('pulse length', 'パルスの長さ'), onDrag: (x) => ctx.set('t', clamp(Math.round(x * 100) / 100, 0, TMAX)) });
      };
      st.show = (t) => {
        const r = bloch(Om, De, t); st.tNow = t;
        if (st.S3 && !st.flat) { st.vecA.set([0, 0, 0], r); st.tip.at(r); st.trail.update(L.sample(0, Math.max(t, 1e-3), Math.max(2, Math.ceil(120 * Math.min(1, t / (TAU / W)))) + 1, (s) => bloch(Om, De, s).map((q) => q * 1.004))); st.S3.invalidate(); }
      };
      st.tNow = v.t; st.anim?.stop(); st.ah.replaceChildren();
      st.anim = L.animator(st.ah, (dt, t, lab) => {
        const tt = t >= 999 ? v.t : Math.min(TMAX, t * 0.8); draw2(tt); st.show(tt);
        lab.textContent = T(`t = ${tt.toFixed(2)} μs`, `t = ${tt.toFixed(2)} μs`);
        return t < 999 && tt < TMAX;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Apply the pulse', 'パルスをかける') });
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'hl', label: T('state (Bloch vector) and pulse length', '状態（ブロッホベクトル）とパルスの長さ') }, { c: 'c2', label: T(tx`drive vector \(\vec\Omega\); path so far`, tx`駆動ベクトル \(\vec\Omega\)、これまでの軌跡`) }, { c: 'c1', label: T(tx`\(P_e(t)\) at this detuning`, tx`この離調での \(P_e(t)\)`) }, { c: 'muted', dash: true, label: T('on resonance', '共鳴のとき') }]);
      const r = bloch(Om, De, v.t);
      ctx.readout([
        { k: T(tx`generalized Rabi frequency \(\sqrt{\Omega^2+\Delta^2}/2\pi\)`, tx`一般化ラビ振動数 \(\sqrt{\Omega^2+\Delta^2}/2\pi\)`), v: tx`\(${nt(W / TAU, 3)}\ \mathrm{MHz}\)` },
        { k: T(tx`largest inversion \(\Omega^2/(\Omega^2+\Delta^2)\)`, tx`最大の反転 \(\Omega^2/(\Omega^2+\Delta^2)\)`), v: tx`\(${nt(Pmax, 4)}\)`, tone: 'key' },
        { k: T(tx`\(P_e(t)\) now`, tx`現在の \(P_e(t)\)`), v: tx`\(${nt(rabiP(Om, De, v.t), 4)}\)`, tone: 'key' },
        { k: T(tx`\(\pi\)-pulse on resonance, \(\pi/\Omega\)`, tx`共鳴での \(\pi\) パルス \(\pi/\Omega\)`), v: tx`\(${nt(PI / Om, 3)}\ \mu\mathrm{s}\)` },
        { k: T(tx`Bloch vector \((u,v,w)\)`, tx`ブロッホベクトル \((u,v,w)\)`), v: tx`\((${nt(r[0], 3)},\,${nt(r[1], 3)},\,${nt(r[2], 3)})\)` },
      ], T(tx`First-order perturbation theory would give \(P_e\approx\frac{\Omega^2}{4}\,\frac{\sin^2(\Delta t/2)}{(\Delta/2)^2}\), which agrees with the exact formula only while \(P_e\ll1\). The exact answer keeps the probability bounded by \(\Omega^2/(\Omega^2+\Delta^2)\).`, tx`一次の摂動論では \(P_e\approx\frac{\Omega^2}{4}\,\frac{\sin^2(\Delta t/2)}{(\Delta/2)^2}\) となり、厳密な式と一致するのは \(P_e\ll1\) のあいだだけです。厳密な答えでは確率は \(\Omega^2/(\Omega^2+\Delta^2)\) を超えません。`));
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.95 : 0.86, maxH: 500, camera: [3.6, -2.4, 1.6], target: [0, 0, 0], fov: 32,
        label: T('3D Bloch sphere with the state vector precessing about the drive vector. Drag to rotate; drag the orange tip to change the detuning.', '状態ベクトルが駆動ベクトルのまわりを歳差運動する 3D のブロッホ球。ドラッグで回転、橙の先端をドラッグすると離調が変わります。'),
        init(S) {
          st.flat = false; st.S3 = S;
          const TH = S.THREE;
          const glass = new TH.Mesh(new TH.SphereGeometry(1, 64, 48), S.mat('#eef3f7', { glass: true, thickness: 0.05, ior: 1.45, rough: 0.05 })); glass.castShadow = false; S.add(glass);
          S.lines([...L.seq(96, (i) => [[Math.cos((i * TAU) / 96), Math.sin((i * TAU) / 96), 0], [Math.cos(((i + 1) * TAU) / 96), Math.sin(((i + 1) * TAU) / 96), 0]]), ...L.seq(96, (i) => [[Math.cos((i * TAU) / 96), 0, Math.sin((i * TAU) / 96)], [Math.cos(((i + 1) * TAU) / 96), 0, Math.sin(((i + 1) * TAU) / 96)]])], { c: 'muted', opacity: 0.9, w: 1.1 });
          S.axes({ len: 1.25, names: [tx`\(u\)`, tx`\(v\)`, tx`\(w\)`] });
          S.label(tx`\(|e\rangle\)`, [0, 0, 1.12], { math: true });
          S.label(tx`\(|g\rangle\)`, [0, 0, -1.18], { math: true });
          st.orbit = S.tube([[0, 0, -1], [0, 0, -1.001]], { r: 0.008, c: 'c1' });
          st.trail = S.tube([[0, 0, -1], [0, 0, -1.001]], { r: 0.018, c: 'c2', glow: 0.25 });
          st.vecA = S.arrow([0, 0, 0], [0, 0, -1], { c: 'hl', r: 0.03 });
          st.tip = S.sphere([0, 0, -1], 0.05, { c: 'hl' });
          st.drive = S.arrow([0, 0, 0], [1.3, 0, 0], { c: 'c2', r: 0.022 });
          st.hdl = S.handle([1.38, 0, 0], { c: 'c2', r: 0.07, plane: [[0, 1, 0], [0, 0, 0]], label: tx`\(\vec\Omega\)`, onDrag: (q) => {
            const cu = st.cur, x = Math.max(0.08, q.x), z = q.z, de = clamp(Math.round((-(z / x) * (cu.Om / TAU)) * 20) / 20, -3, 3);
            ctx.set('det', de); const n = [cu.Om, 0, -TAU * de], l = Math.hypot(n[0], n[2]); return [(1.38 * n[0]) / l, 0, (1.38 * n[2]) / l];
          } });
          st.hdl.castShadow = false;
        },
        update(S) {
          const cu = st.cur, n = [cu.Om / cu.W, 0, -cu.De / cu.W];
          st.drive.set([0, 0, 0], n.map((q) => q * 1.3)); st.hdl.at(n.map((q) => q * 1.38));
          st.orbit.update(L.sample(0, TAU / cu.W, 160, (s) => bloch(cu.Om, cu.De, s)));
          st.show(st.tNow ?? v.t);
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const cu = st.cur, f = L.fig(st.v3, { x: [-1.3, 1.3], y: [-1.3, 1.3], equal: true, axes: false, grid: false, maxH: 360 });
          f.circle(0, 0, 1, { c: 'muted', w: 1.4 });
          f.line(L.sample(0, TAU / cu.W, 160, (s) => { const p = bloch(cu.Om, cu.De, s); return [p[0], p[2]]; }), { c: 'c1', w: 1.6 });
          const p = bloch(cu.Om, cu.De, v.t); f.arrow([0, 0], [p[0], p[2]], { c: 'hl', w: 2.6 });
          f.arrow([0, 0], [1.2 * cu.Om / cu.W, -1.2 * cu.De / cu.W], { c: 'c2', w: 2 });
          f.text(0, 1.08, tx`\(|e\rangle\)`, { anchor: 'middle' }); f.text(0, -1.2, tx`\(|g\rangle\)`, { anchor: 'middle' });
          L.setText(st.cap1, T(tx`The Bloch sphere seen along \(v\): the state (gold) and the drive vector (orange).`, tx`\(v\) 方向から見たブロッホ球：状態（金色）と駆動ベクトル（橙）です。`));
        },
      });
    },
  };

  /* ================= 2. from oscillation to a rate: Fermi's golden rule ================= */
  D['tdp-golden-rule'] = {
    render(ctx, v) {
      const st = ctx.state; ctx.state.anim?.stop();
      const V = v.V, del = v.delta, eps = ladder(del), G = gamma(V, del), tH = TAU / del, sp = spectrum(V, eps), TM = 1.2 * tH;
      const exactCurve = L.sample(0, TM, 360, (t) => [t, 1 - survival(sp, t)]);
      const foCurve = []; for (const [t] of exactCurve) { const p = firstOrder(V, eps, t); foCurve.push([t, p]); if (p > 1.12) break; }
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`What each final level receives at first order: \(|V|^2\,\sin^2(\omega t/2)/(\omega/2)^2\) as a function of its detuning \(\omega\) (blue), sampled at the levels \(\varepsilon_n\) spaced \(\delta\) apart (orange). The peak grows as \(t^2\) and narrows as \(1/t\), so its area grows as \(t\).`, tx`一次の摂動で各終状態の準位が受け取るもの：離調 \(\omega\) の関数としての \(|V|^2\,\sin^2(\omega t/2)/(\omega/2)^2\)（青）を、間隔 \(\delta\) で並ぶ準位 \(\varepsilon_n\)（橙）で標本化しています。山の高さは \(t^2\) で増え、幅は \(1/t\) で狭まるので、面積は \(t\) に比例して増えます。`));
      L.h('p', 'lab-cap', c2, T(tx`Total probability of having left the initial state. First order (blue) grows as \(\Gamma t\) with \(\Gamma=2\pi|V|^2\rho\) (orange dashed) while many levels lie under the peak; the exact solution (teal) bends into \(1-e^{-\Gamma t}\) (gray dashed) and, at the Heisenberg time \(t_H=2\pi\hbar\rho\), partly revives because the levels are discrete. Drag the gold point.`, tx`始めの状態を離れた確率の合計です。一次の結果（青）は、山の下に多くの準位があるあいだ、\(\Gamma=2\pi|V|^2\rho\)（橙の破線）として \(\Gamma t\) で増えます。厳密解（青緑）は \(1-e^{-\Gamma t}\)（灰色の破線）へ曲がり、ハイゼンベルク時間 \(t_H=2\pi\hbar\rho\) では準位が離散的なので一部が戻ってきます。金色の点をドラッグしてください。`));
      const h1 = L.h('div', '', c1), h2 = L.h('div', '', c2), ah = L.h('div', '', ctx.host);
      const draw = (frac) => {
        const t = Math.max(0.01, frac) * tH, Wv = clamp((8 * PI) / t, 6 * del, BAND), peak = V * V * t * t;
        h1.replaceChildren(); h2.replaceChildren();
        const f = L.fig(h1, { x: [-Wv, Wv], y: [0, peak * 1.12], aspect: 0.8, maxH: 340, xlabel: T(tx`detuning \(\omega=\varepsilon_n-\varepsilon_0\) (units \(E_0/\hbar\))`, tx`離調 \(\omega=\varepsilon_n-\varepsilon_0\)（単位 \(E_0/\hbar\)）`), ylabel: tx`\(|c_n^{(1)}(t)|^2\)` });
        f.area(L.sample(-Wv, Wv, 600, (w) => [w, V * V * sinc2(w, t)]), { c: 'c1', fo: 0.12 });
        f.line(L.sample(-Wv, Wv, 600, (w) => [w, V * V * sinc2(w, t)]), { c: 'c1', w: 2.2 });
        for (const e of eps) if (Math.abs(e) <= Wv) { const y = V * V * sinc2(e, t); f.seg([e, 0], [e, y], { c: 'c2', w: 1.6 }); f.dot(e, y, { c: 'c2', r: 2.6, layer: 'main' }); }
        const w0 = TAU / t; if (w0 < Wv) { f.seg([-w0, peak * 1.04], [w0, peak * 1.04], { c: 'muted', w: 1.2 }); f.text(0, peak * 1.04, tx`\(4\pi/t\)`, { anchor: 'middle', dy: -5, small: true, c: 'muted', layer: 'main' }); }
        const g = L.fig(h2, { x: [0, TM], y: [0, 1.1], aspect: 0.8, maxH: 340, xlabel: T(tx`time \(t\) (units \(\hbar/E_0\))`, tx`時間 \(t\)（単位 \(\hbar/E_0\)）`), ylabel: T('probability of decay', '遷移した確率') });
        g.vline(tH, { c: 'muted', dash: '3 3', w: 1 }); g.text(tH, 1.04, tx`\(t_H\)`, { anchor: 'start', dx: 4, small: true, c: 'muted', layer: 'main' });
        g.line(L.sample(0, TM, 200, (x) => [x, 1 - Math.exp(-G * x)]), { c: 'muted', dash: '5 4', w: 1.4 });
        g.line([[0, 0], [Math.min(TM, 1.1 / G), Math.min(1.1, G * TM)]], { c: 'c2', dash: '6 4', w: 1.6 });
        g.line(foCurve.filter((p) => p[1] <= 1.1), { c: 'c1', w: 2 });
        g.line(exactCurve, { c: 'c3', w: 2.6 });
        g.handle(t, 1 - survival(sp, t), { c: 'hl', axis: 'x', bounds: [0, TM, 0, 1.1], label: T('time', '時間'), onDrag: (x) => ctx.set('tt', clamp(Math.round((x / tH) * 100) / 100, 0.01, 1.2)) });
        return t;
      };
      ctx.state.anim = L.animator(ah, (dt, tm, lab) => {
        const fr = tm >= 999 ? v.tt : Math.min(1.2, 0.01 + tm * 0.12), t = draw(fr);
        lab.textContent = T(`t = ${fmt(t, 3)}, ${fmt(fr, 2)} of the Heisenberg time`, `t = ${fmt(t, 3)}、ハイゼンベルク時間の ${fmt(fr, 2)} 倍`);
        return tm < 999 && fr < 1.2;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Let time run', '時間を進める') });
      L.legend(ctx.host, [{ c: 'c1', label: T('first-order perturbation theory', '一次の摂動論') }, { c: 'c2', dash: true, label: T(tx`golden rule \(\Gamma t\); individual levels`, tx`黄金律 \(\Gamma t\)、個々の準位`) }, { c: 'c3', label: T('exact (all orders)', '厳密解（全次数）') }, { c: 'muted', dash: true, label: tx`\(1-e^{-\Gamma t}\)` }]);
      const t = Math.max(0.01, v.tt) * tH, pe = 1 - survival(sp, t), p1 = firstOrder(V, eps, t);
      ctx.readout([
        { k: T(tx`golden-rule rate \(\Gamma=2\pi|V|^2\rho\)`, tx`黄金律の遷移率 \(\Gamma=2\pi|V|^2\rho\)`), v: tx`\(${nt(G, 4)}\ E_0/\hbar\)`, tone: 'key' },
        { k: T(tx`Heisenberg time \(t_H=2\pi\hbar\rho\)`, tx`ハイゼンベルク時間 \(t_H=2\pi\hbar\rho\)`), v: tx`\(${nt(tH, 2)}\)` },
        { k: T(tx`at this \(t\): \(\Gamma t\), first order, exact`, tx`この \(t\) で：\(\Gamma t\)、一次、厳密`), v: tx`\(${nt(G * t, 3)},\ ${nt(p1, 3)},\ ${nt(pe, 3)}\)` },
        { k: T('levels under the central peak', '中央の山の下の準位の数'), v: String(eps.filter((e) => Math.abs(e) < TAU / t).length) },
        { k: T(tx`decay width against spacing \(\Gamma/\delta\)`, tx`減衰幅と準位間隔の比 \(\Gamma/\delta\)`), v: tx`\(${nt(G / del, 3)}\)`, tone: G / del > 1 ? 'good' : 'warn' },
      ], T(tx`The golden rule needs three things at once: \(t\) long enough that the peak \(4\pi/t\) is narrow compared with the band, short enough that it still covers many levels (\(t\ll t_H\)), and \(\Gamma t\ll1\) for first order to hold. The exact curve shows what lies beyond the last condition: exponential decay.`, tx`黄金律には三つの条件が同時に必要です。山の幅 \(4\pi/t\) がバンドより狭くなるほど \(t\) が長いこと、山がまだ多くの準位を覆うほど短いこと（\(t\ll t_H\)）、そして一次の近似が成り立つよう \(\Gamma t\ll1\) であることです。厳密な曲線は最後の条件の先にあるもの、つまり指数関数的な減衰を示しています。`));
    },
  };

  /* ================= 3. selection rules for hydrogen ================= */
  const LL = 'spdf', Y = (n) => -1 / n, lab = (n, l) => `${n}${LL[l]}`;
  const sci = (x) => { if (!x) return '0'; const e = Math.floor(Math.log10(Math.abs(x))), m = x / 10 ** e; return `${m.toFixed(3)}\\times10^{${e}}`; };
  D['tdp-selection'] = {
    render(ctx, v) {
      const nu = v.nu, lu = Math.min(v.lu, nu - 1), nl = Math.min(v.nl, nu - 1), ll = Math.min(v.ll, nl - 1);
      const ok = allowed(lu, ll), A = einsteinA(nu, lu, nl, ll), dec = decays(nu, lu), Atot = dec.reduce((s, d) => s + d.A, 0), I = radialIntegral(nu, lu, nl, ll, 3000);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`The levels of hydrogen by \(n\) and \(\ell\) (a Grotrian diagram; vertical scale \(-1/n\), energies on the axis). From the gold upper state, every electric-dipole decay is drawn, thicker for faster ones; all of them change \(\ell\) by exactly one. Drag the gold upper state and the teal lower state.`, tx`水素の準位を \(n\) と \(\ell\) で並べた図（グロトリアン図。縦軸は \(-1/n\) の目盛りで、エネルギーを軸に記しています）です。金色の上の状態からのすべての電気双極子崩壊を、速いものほど太く描いています。どれも \(\ell\) をちょうど 1 だけ変えます。金色の上の状態と青緑の下の状態をドラッグしてください。`));
      const f = L.fig(c1, { x: [-0.6, 3.6], y: [-1.08, -0.1], aspect: 0.95, maxH: 400, xlabel: T(tx`orbital angular momentum \(\ell\)`, tx`軌道角運動量 \(\ell\)`), ylabel: T('energy (eV)', 'エネルギー（eV）'), grid: false, ticksX: [[0, 's'], [1, 'p'], [2, 'd'], [3, 'f']], ticksY: [1, 2, 3, 4, 5].map((n) => [Y(n), (-RY / (n * n)).toFixed(n === 1 ? 1 : 2).replace('-', '−')]) });
      for (let n = 1; n <= 5; n++) for (let l = 0; l < Math.min(n, 4); l++) { f.seg([l - 0.3, Y(n)], [l + 0.3, Y(n)], { c: 'ink', w: 2 }); if (l === 0 || n === l + 1) f.text(l - 0.3, Y(n), `${n}${LL[l]}`, { anchor: 'end', dx: -4, dy: 4, small: true, c: 'muted', layer: 'main' }); }
      const amax = Math.max(...dec.map((d) => d.A), 1);
      for (const d of dec) f.seg([lu, Y(nu)], [d.l2, Y(d.n2)], { c: 'c1', w: 0.8 + 3.6 * Math.max(0, 1 + Math.log10(d.A / amax) / 3), op: 0.85 });
      if (ok) f.seg([lu, Y(nu)], [ll, Y(nl)], { c: 'hl', w: 4.2 });
      else { f.seg([lu, Y(nu)], [ll, Y(nl)], { c: 'c2', w: 2, dash: '6 4' }); f.text((lu + ll) / 2, (Y(nu) + Y(nl)) / 2, T('forbidden', '禁制'), { anchor: 'middle', dy: -6, small: true, c: 'c2', layer: 'main' }); }
      const near = (x, y, nmin, nmax) => { let best = null, bd = Infinity; for (let n = nmin; n <= nmax; n++) for (let l = 0; l < Math.min(n, 4); l++) { const dd = (x - l) ** 2 + (3 * (y - Y(n))) ** 2; if (dd < bd) { bd = dd; best = [n, l]; } } return best; };
      f.handle(lu, Y(nu), { c: 'hl', label: T('upper state', '上の状態'), onDrag: (x, y) => { const [n, l] = near(x, y, 2, 5); ctx.set('nu', n, true); ctx.set('lu', l); } });
      f.handle(ll, Y(nl), { c: 'c3', label: T('lower state', '下の状態'), onDrag: (x, y) => { const [n, l] = near(x, y, 1, nu - 1); ctx.set('nl', n, true); ctx.set('ll', l); } });
      L.h('p', 'lab-cap', c2, T(tx`The radial integrand \(R_{n'\ell'}(r)\,R_{n\ell}(r)\,r^3\) for the chosen pair, \(r\) in Bohr radii. Its area is the radial matrix element; warm shading counts positive, cool negative. The angular integral \(\int Y^*_{\ell'm'}\,\hat r\,Y_{\ell m}\,d\Omega\) multiplies it, and vanishes unless \(\ell'=\ell\pm1\).`, tx`選んだ組の動径の被積分関数 \(R_{n'\ell'}(r)\,R_{n\ell}(r)\,r^3\) で、\(r\) はボーア半径単位です。その面積が動径の行列要素で、暖色は正、寒色は負の寄与です。角度の積分 \(\int Y^*_{\ell'm'}\,\hat r\,Y_{\ell m}\,d\Omega\) がこれに掛かり、\(\ell'=\ell\pm1\) でなければ 0 になります。`));
      const rmax = 2.4 * nu * nu + 8, fn = (r) => radial(nl, ll, r) * radial(nu, lu, r) * r ** 3, pts = L.sample(0, rmax, 500, (r) => [r, fn(r)]);
      const ym = Math.max(0.05, ...pts.map((p) => Math.abs(p[1]))) * 1.12;
      const g = L.fig(c2, { x: [0, rmax], y: [-ym, ym], aspect: 0.95, maxH: 400, xlabel: T(tx`radius \(r/a_0\)`, tx`半径 \(r/a_0\)`), ylabel: tx`\(R_{n'\ell'}R_{n\ell}\,r^3\)` });
      g.area(pts.map(([r, y]) => [r, Math.max(0, y)]), { c: 'pos', fo: 0.35 });
      g.area(pts.map(([r, y]) => [r, Math.min(0, y)]), { c: 'neg', fo: 0.35 });
      g.line(pts, { c: 'ink', w: 1.8 }); g.hline(0, { c: 'muted', w: 1 });
      g.text(rmax * 0.97, ym * 0.86, tx`\(${lab(nu, lu)}\to${lab(nl, ll)}\)`, { anchor: 'end', c: ok ? 'ink' : 'c2', layer: 'main' });
      L.legend(ctx.host, [{ c: 'c1', label: T('allowed decays of the upper state (width grows with the rate)', '上の状態の許される崩壊（太さは遷移率とともに増す）') }, { c: 'hl', label: T('the chosen transition', '選んだ遷移') }, { c: 'pos', kind: 'fill', label: T('positive part of the radial integrand', '動径の被積分関数の正の部分') }, { c: 'neg', kind: 'fill', label: T('negative part', '負の部分') }]);
      const br = Atot ? A / Atot : 0;
      ctx.readout([
        { k: T('transition', '遷移'), v: tx`\(${lab(nu, lu)}\to${lab(nl, ll)}\), \(\Delta\ell=${ll - lu}\)`, tone: ok ? 'good' : 'warn' },
        { k: T('wavelength (vacuum)', '波長（真空）'), v: tx`\(${nt(wavelength(nu, nl), 2)}\ \mathrm{nm}\)` },
        { k: T(tx`radial integral \(\langle R_{n'\ell'}|r|R_{n\ell}\rangle\)`, tx`動径積分 \(\langle R_{n'\ell'}|r|R_{n\ell}\rangle\)`), v: tx`\(${nt(I, 4)}\ a_0\)` },
        { k: T(tx`Einstein \(A\) of this channel`, tx`この経路のアインシュタインの \(A\)`), v: ok ? tx`\(${sci(A)}\ \mathrm{s^{-1}}\)` : T('0 (forbidden)', '0（禁制）'), tone: 'key' },
        { k: T(tx`lifetime of \(${lab(nu, lu)}\); this branch`, tx`\(${lab(nu, lu)}\) の寿命、この経路の割合`), v: Atot ? tx`\(${nt(lifetime(nu, lu) * 1e9, 3)}\ \mathrm{ns}\); \(${nt(100 * br, 2)}\%\)` : T('no dipole decay', '双極子崩壊なし') },
      ], ok ? T(tx`Allowed: \(\Delta\ell=\pm1\), and for each polarization \(\Delta m=0\) or \(\pm1\). The rate grows as \(\omega^3\) times the squared dipole, which is why the far-ultraviolet Lyman lines dominate the decays of \(p\) states.`, tx`許容：\(\Delta\ell=\pm1\) で、偏光ごとに \(\Delta m=0\) または \(\pm1\) です。遷移率は \(\omega^3\) と双極子の 2 乗の積に比例するので、\(p\) 状態の崩壊では遠紫外のライマン線が支配的になります。`) : T(tx`Forbidden for a single photon in the dipole approximation: the photon carries one unit of angular momentum and the dipole operator is odd under parity, so \(\ell\) must change by one. Such states decay far more slowly, by quadrupole or two-photon emission; \(2s\) lives about \(0.12\) s.`, tx`双極子近似では光子一つでの遷移は禁制です。光子は角運動量を 1 単位運び、双極子演算子はパリティについて奇なので、\(\ell\) は 1 だけ変わらなければなりません。このような状態は四重極放射や二光子放射によってはるかにゆっくり崩壊します。\(2s\) の寿命は約 \(0.12\) 秒です。`));
    },
  };
})();
