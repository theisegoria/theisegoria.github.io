'use strict';
(() => {
  const L = window.Lab, T = L.T, clamp = L.clamp, tx = String.raw;
  const D = (window.LabDefs = window.LabDefs || {});
  const PI = Math.PI, TAU = 2 * PI;
  // phones see the wide scenes from farther away
  const narrow = () => typeof window !== 'undefined' && window.innerWidth && window.innerWidth < 560;
  const nt = (x, d = 3) => (Math.abs(x) < 0.5 * 10 ** -d ? (0).toFixed(d) : x.toFixed(d));

  /* ================= 1. beads on a string and the continuum limit ================= */
  // a guitar's high E string: length 0.648 m, tension 70.3 N, linear density 0.385 g/m, so c = sqrt(T/mu) and f1 = c/2l = 329.6 Hz
  const STR = { l: 0.648, T: 70.3, mu: 0.385e-3 };
  STR.c = Math.sqrt(STR.T / STR.mu);
  // N beads of mass m = mu a, spacing a = l/(N+1), joined by massless segments under tension T, ends fixed
  function beads(N, s = STR) {
    const a = s.l / (N + 1), m = s.mu * a, w = [], f = [];
    for (let k = 1; k <= N; k++) { w.push(((2 * s.c) / a) * Math.sin((k * PI) / (2 * (N + 1)))); f.push((k * PI * s.c) / s.l); }
    return { N, a, m, omega: w, omegaC: f };
  }
  // the stiffness operator (K y)_j = (T/a)(2 y_j - y_{j-1} - y_{j+1}) with y_0 = y_{N+1} = 0
  const stiff = (N, y, s = STR) => { const a = s.l / (N + 1); return y.map((v, j) => (s.T / a) * (2 * v - (j ? y[j - 1] : 0) - (j < N - 1 ? y[j + 1] : 0))); };
  const modeShape = (N, k) => Array.from({ length: N }, (_, j) => Math.sin(((j + 1) * k * PI) / (N + 1)));
  // the plucked shape: straight from the fixed ends to height h at x = xp (a fraction of the length)
  const pluckAt = (x, xp, h) => (x <= xp ? (h * x) / xp : (h * (1 - x)) / (1 - xp));
  // modal amplitudes of the beads' initial displacement, and the motion released from rest
  function beadMotion(N, xp, h, s = STR) {
    const B = beads(N, s), y0 = Array.from({ length: N }, (_, j) => pluckAt((j + 1) / (N + 1), xp, h));
    const A = [];
    for (let k = 1; k <= N; k++) { let q = 0; for (let j = 0; j < N; j++) q += y0[j] * Math.sin(((j + 1) * k * PI) / (N + 1)); A.push((2 / (N + 1)) * q); }
    const at = (t) => { const y = new Array(N).fill(0), v = new Array(N).fill(0); for (let k = 0; k < N; k++) { const c = Math.cos(B.omega[k] * t), sn = Math.sin(B.omega[k] * t); for (let j = 0; j < N; j++) { const S = Math.sin(((j + 1) * (k + 1) * PI) / (N + 1)); y[j] += A[k] * S * c; v[j] -= A[k] * B.omega[k] * S * sn; } } return { y, v }; };
    return { ...B, y0, A, at };
  }
  // energy of the beads: kinetic sum m v^2/2 plus the stretching T/(2a) sum (y_{j+1} - y_j)^2
  function beadEnergy(N, y, v, s = STR) {
    const a = s.l / (N + 1), m = s.mu * a; let K = 0, U = 0;
    for (let j = 0; j < N; j++) K += 0.5 * m * v[j] * v[j];
    for (let j = 0; j <= N; j++) { const d = (j < N ? y[j] : 0) - (j ? y[j - 1] : 0); U += (s.T / (2 * a)) * d * d; }
    return { K, U, E: K + U };
  }
  // the continuum string released from the same pluck: d'Alembert with the odd 2l-periodic extension (x in units of l, t in seconds)
  function stringAt(x, t, xp, h, s = STR) {
    const F = (u) => { let w = ((u % 2) + 2) % 2; return w <= 1 ? pluckAt(w, xp, h) : -pluckAt(2 - w, xp, h); };
    const ct = (s.c * t) / s.l;
    return 0.5 * (F(x - ct) + F(x + ct));
  }
  // the energy of the plucked continuum string, T h^2 / (2 l xp (1 - xp))
  const pluckEnergy = (xp, h, s = STR) => (s.T * h * h) / (2 * s.l * xp * (1 - xp));

  /* ================= 2. Noether currents of the string ================= */
  // the field y = f(x - ct) + g(x + ct) built from Gaussian pulses or sine trains; x in meters, t in seconds
  const NOE = { T: 70.3, mu: 0.385e-3, X: 1.2 };
  NOE.c = Math.sqrt(NOE.T / NOE.mu);
  function noetherField(mode, A, sig) {
    const c = NOE.c, k = PI / (8 * sig);
    const G = (u) => A * Math.exp(-(u * u) / (2 * sig * sig)), Gp = (u) => (-u / (sig * sig)) * G(u);
    let f, fp, g, gp;
    if (mode === 0) { f = (u) => G(u - 0.3); fp = (u) => Gp(u - 0.3); g = () => 0; gp = () => 0; }
    else if (mode === 1) { f = (u) => G(u - 0.3); fp = (u) => Gp(u - 0.3); g = (u) => -0.6 * G(u - 0.9); gp = (u) => -0.6 * Gp(u - 0.9); }
    else { f = (u) => 0.5 * A * Math.sin(k * u); fp = (u) => 0.5 * A * k * Math.cos(k * u); g = (u) => 0.5 * A * Math.sin(k * u); gp = (u) => 0.5 * A * k * Math.cos(k * u); }
    const y = (x, t) => f(x - c * t) + g(x + c * t), yx = (x, t) => fp(x - c * t) + gp(x + c * t), yt = (x, t) => -c * fp(x - c * t) + c * gp(x + c * t);
    // energy density, energy flux (power carried to the right), momentum density along the string, momentum flux
    const eps = (x, t) => 0.5 * NOE.mu * yt(x, t) ** 2 + 0.5 * NOE.T * yx(x, t) ** 2;
    const S = (x, t) => -NOE.T * yt(x, t) * yx(x, t);
    const P = (x, t) => -NOE.mu * yt(x, t) * yx(x, t);
    const Pi = (x, t) => 0.5 * NOE.mu * yt(x, t) ** 2 + 0.5 * NOE.T * yx(x, t) ** 2;
    return { c, y, yx, yt, eps, S, P, Pi, k };
  }
  // Simpson's rule with n (even) panels
  const integ = (fn, a, b, n = 800) => { const h = (b - a) / n; let s = fn(a) + fn(b); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * fn(a + i * h); return (s * h) / 3; };
  // the balance in a window [x1, x2]: d/dt of the energy inside against the flux in minus the flux out
  function balance(F, x1, x2, t, dt = 1e-7) {
    const E = (tt) => integ((x) => F.eps(x, tt), x1, x2), Pm = (tt) => integ((x) => F.P(x, tt), x1, x2);
    return { E: E(t), dEdt: (E(t + dt) - E(t - dt)) / (2 * dt), flux: F.S(x1, t) - F.S(x2, t), P: Pm(t), dPdt: (Pm(t + dt) - Pm(t - dt)) / (2 * dt), pflux: F.Pi(x1, t) - F.Pi(x2, t) };
  }

  /* ================= 3. the Klein-Gordon chain: pendulums on a torsion wire ================= */
  // theta_n'' = wc^2 (theta_{n+1} - 2 theta_n + theta_{n-1}) - w0^2 theta_n; spacing a; continuum: theta_tt = c^2 theta_xx - w0^2 theta, c = a wc
  const KG = { a: 0.05, N: 44 };
  const kgOmega = (k, w0, wc) => Math.sqrt(w0 * w0 + 4 * wc * wc * Math.sin(k / 2) ** 2); // k per site, in (0, pi)
  const kgBand = (w0, wc) => [w0, Math.sqrt(w0 * w0 + 4 * wc * wc)];
  // steady response of the semi-infinite chain driven at site 0 by theta_0 = A cos(Omega t), with no wave coming back
  function kgSolve(Om, w0, wc) {
    const beta = 1 + (w0 * w0 - Om * Om) / (2 * wc * wc);
    if (Math.abs(beta) <= 1) { const k = Math.acos(beta); return { kind: 'wave', beta, k, zr: Math.cos(k), zi: Math.sin(k), mod: 1 }; }
    const z = beta - Math.sign(beta) * Math.sqrt(beta * beta - 1);
    return { kind: beta > 1 ? 'below' : 'above', beta, k: beta > 1 ? 0 : PI, zr: z, zi: 0, mod: Math.abs(z) };
  }
  // theta_n(t) = A Re[z^n e^{-i Omega t}] for the traveling wave z = e^{ik}, or A z^n cos(Omega t) when z is real
  function kgTheta(sol, n, t, Om, A) {
    if (sol.kind === 'wave') return A * Math.cos(sol.k * n - Om * t);
    return A * Math.pow(sol.zr, n) * Math.cos(Om * t);
  }
  const kgVg = (k, w0, wc) => (wc * wc * Math.sin(k)) / kgOmega(k, w0, wc); // d omega / dk per site
  // the residual of the equation of motion at site n, by second differences in time
  function kgResidual(Om, w0, wc, A = 0.3, n = 5, t = 0.37, h = 1e-4) {
    const s = kgSolve(Om, w0, wc), th = (m, tt) => kgTheta(s, m, tt, Om, A);
    const acc = (th(n, t + h) - 2 * th(n, t) + th(n, t - h)) / (h * h);
    return acc - (wc * wc * (th(n + 1, t) - 2 * th(n, t) + th(n - 1, t)) - w0 * w0 * th(n, t));
  }

  const M = { STR, beads, stiff, modeShape, pluckAt, beadMotion, beadEnergy, stringAt, pluckEnergy, NOE, noetherField, integ, balance, KG, kgOmega, kgBand, kgSolve, kgTheta, kgVg, kgResidual };
  (window.LabModels = window.LabModels || {})['classical-field-theory'] = M;

  /* ================= lab 1: beads on a string (3D) ================= */
  const XL = 2.0, ZS = 0.11; // the string runs from x = -XL to XL; 1 mm of displacement is ZS units (exaggerated)
  const STEEL = '#c9cdd2', BRASS = '#c9a14a', WOOD = '#6e4527', BONE = '#ece6d6';
  D['cft-continuum'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, N = clamp(Math.round(v.N), 1, 40), xp = clamp(v.xp, 0.05, 0.95), h = clamp(v.h, -6, 6);
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2);
        st.ah = L.h('div', '', st.frame); st.leg = L.h('div', '', st.frame);
      }
      const key = N + ',' + xp + ',' + h;
      if (st.key !== key) { st.key = key; st.B = beadMotion(N, xp, h / 1000); }
      const B = st.B, T1 = (2 * STR.l) / STR.c, f1b = B.omega[0] / TAU, f1c = B.omegaC[0] / TAU;
      st.cur = { N, xp, h, B };
      if (st.tau == null) st.tau = 2;
      L.setText(st.cap1, T(tx`A guitar's high E string (\(\ell=0.648\) m, \(T=70.3\) N, \(\mu=0.385\) g/m) modeled as \(N=${N}\) brass beads of mass \(m=\mu a\) on a massless steel thread, spaced \(a=\ell/(N+1)\). Drag the gold bead up or down to pluck the string at that point; Play releases it. The teal curve is the continuous string released from the same pluck. Displacements are exaggerated about 100 times.`,
        tx`ギターの 1 弦（\(\ell=0.648\) m、\(T=70.3\) N、\(\mu=0.385\) g/m）を、質量のない鋼の糸に間隔 \(a=\ell/(N+1)\) で並べた質量 \(m=\mu a\) の \(N=${N}\) 個の真鍮のビーズでモデル化しています。金色のビーズを上下にドラッグすると、その点で弦をはじきます。再生すると離します。青緑の曲線は、同じようにはじいた連続な弦です。変位は約 100 倍に誇張しています。`));
      L.setText(st.cap2, T(tx`The same instant drawn flat: bead displacements \(y_j\) (dots) and the continuous string \(y(x,t)\) (teal), at \(t=${nt(st.tau, 2)}\,T_1\), where \(T_1=2\ell/c\) is the period of the string's fundamental.`, tx`同じ瞬間を平面に描いたものです。点はビーズの変位 \(y_j\)、青緑は連続な弦 \(y(x,t)\) で、時刻は \(t=${nt(st.tau, 2)}\,T_1\) です。\(T_1=2\ell/c\) は弦の基本振動の周期です。`));
      L.setText(st.cap3, T(tx`Normal-mode frequencies of the beads, \(\omega_k=\tfrac{2c}{a}\sin\tfrac{k\pi}{2(N+1)}\) (dots), against the string's \(\omega_k=k\pi c/\ell\) (line), in units of \(\pi c/\ell\). The beads have only \(N\) modes, and the high ones fall below the line: the chain is dispersive.`, tx`ビーズの基準振動数 \(\omega_k=\tfrac{2c}{a}\sin\tfrac{k\pi}{2(N+1)}\)（点）と、弦の \(\omega_k=k\pi c/\ell\)（直線）を、\(\pi c/\ell\) を単位にして比べています。ビーズの振動は \(N\) 個しかなく、高い振動ほど直線の下に落ちます。鎖は分散性をもつのです。`));

      const shapeAt = (tau) => B.at(tau * T1);
      const drawShape = (tau) => {
        st.g2.replaceChildren();
        const f = L.fig(st.g2, { x: [0, STR.l * 100], y: [-6.6, 6.6], aspect: 0.5, maxH: 250, xlabel: T('x (cm)', 'x（cm）'), ylabel: T('y (mm)', 'y（mm）') });
        f.hline(0, { c: 'muted', w: 1 });
        f.line(L.sample(0, 1, 300, (s) => [s * STR.l * 100, stringAt(s, tau * T1, xp, h)]), { c: 'c3', w: 2.4 });
        const sh = shapeAt(tau), pts = [[0, 0], ...sh.y.map((y, j) => [((j + 1) / (N + 1)) * STR.l * 100, y * 1000]), [STR.l * 100, 0]];
        f.line(pts, { c: 'ink', w: 1.2, op: 0.7 });
        sh.y.forEach((y, j) => f.dot(((j + 1) / (N + 1)) * STR.l * 100, y * 1000, { c: Math.abs((j + 1) / (N + 1) - xp) < 0.5 / (N + 1) ? 'hl' : 'c1', r: N > 24 ? 3 : 4.5, layer: 'main' }));
      };
      const drawDisp = () => {
        st.g3.replaceChildren();
        const K = Math.max(N, 4) + 1, f = L.fig(st.g3, { x: [0, K], y: [0, K], aspect: 0.6, maxH: 230, xlabel: T('mode number k', 'モード番号 k'), ylabel: tx`\(\omega_k\,\ell/\pi c\)` });
        f.line([[0, 0], [K, K]], { c: 'c3', w: 2 });
        B.omega.forEach((w, k) => f.dot(k + 1, (w * STR.l) / (PI * STR.c), { c: 'c1', r: N > 24 ? 2.6 : 4, layer: 'main' }));
        f.hline((2 * (N + 1)) / PI, { c: 'c1', w: 1, dash: '4 3' });
        f.text(0.3, (2 * (N + 1)) / PI, T(tx`highest bead frequency \(2c/a\)`, tx`ビーズの最高振動数 \(2c/a\)`), { anchor: 'start', dy: -6, small: true, c: 'c1', layer: 'main' });
      };
      drawDisp();

      const apply = () => {
        const Sc = st.S3; if (!Sc || st.flat) return;
        const c = st.cur, sh = c.B.at(st.tau * T1), xs = sh.y.map((_, j) => -XL + (2 * XL * (j + 1)) / (c.N + 1));
        const P = [[-XL, 0, 0], ...sh.y.map((y, j) => [xs[j], 0, y * 1000 * ZS]), [XL, 0, 0]];
        st.thread.update(P);
        st.beads.update(P.slice(1, -1), null, P.slice(1, -1).map(() => clamp(0.55 / (c.N + 1) + 0.02, 0.035, 0.11)));
        st.ghost.update(L.sample(0, 1, 240, (s) => [-XL + 2 * XL * s, 0.0, stringAt(s, st.tau * T1, c.xp, c.h) * ZS]));
        const jp = clamp(Math.round(c.xp * (c.N + 1)) - 1, 0, c.N - 1);
        st.hdl.at([xs[jp], 0, sh.y[jp] * 1000 * ZS]);
        Sc.invalidate();
      };
      const step = (tau) => { st.tau = tau; drawShape(tau); apply(); };
      drawShape(st.tau);

      st.anim?.stop(); st.ah.replaceChildren();
      const fresh = st.plucked;
      st.anim = L.animator(st.ah, (dt, t, lab) => {
        const tau = Math.min(2, t / 2.5); if (t > 0) st.plucked = false; step(tau);
        lab.textContent = T(`t = ${tau.toFixed(2)} T1 (slowed about ${Math.round(2.5 * f1c)} times)`, `t = ${tau.toFixed(2)} T1（約 ${Math.round(2.5 * f1c)} 倍のスローモーション）`);
        return tau < 2;
      }, { autoplay: false, once: true, initialT: fresh ? 0 : 999, playLabel: T('Release the string', '弦を離す') });

      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c1', kind: 'dot', label: T('beads', 'ビーズ') }, { c: 'hl', kind: 'dot', label: T('the plucked bead', 'はじいたビーズ') }, { c: 'c3', label: T('continuous string, same pluck', '同じようにはじいた連続な弦') }]);
      const e0 = beadEnergy(N, B.y0, new Array(N).fill(0)).E, sh = shapeAt(st.tau), e1 = beadEnergy(N, sh.y, sh.v).E;
      ctx.readout([
        { k: T(tx`fundamental of the beads \(f_1\)`, tx`ビーズの基本振動数 \(f_1\)`), v: tx`\(${nt(f1b, 1)}\) Hz`, tone: 'key' },
        { k: T(tx`fundamental of the string \(c/2\ell\)`, tx`弦の基本振動数 \(c/2\ell\)`), v: tx`\(${nt(f1c, 1)}\) Hz` },
        { k: T(tx`ratio \(\tfrac{2(N+1)}{\pi}\sin\tfrac{\pi}{2(N+1)}\)`, tx`比 \(\tfrac{2(N+1)}{\pi}\sin\tfrac{\pi}{2(N+1)}\)`), v: tx`\(${nt(f1b / f1c, 5)}\)` },
        { k: T(tx`bead mass \(m=\mu a\)`, tx`ビーズの質量 \(m=\mu a\)`), v: tx`\(${nt(B.m * 1e6, 2)}\) mg` },
        { k: T(tx`energy \(\sum\tfrac12m\dot y_j^2+\sum\tfrac{T}{2a}(y_{j+1}-y_j)^2\)`, tx`エネルギー \(\sum\tfrac12m\dot y_j^2+\sum\tfrac{T}{2a}(y_{j+1}-y_j)^2\)`), v: tx`\(${nt(e1 * 1000, 4)}\) mJ`, tone: Math.abs(e1 - e0) < 1e-9 + 1e-6 * e0 ? 'good' : 'warn' },
        { k: T(tx`string: \(\dfrac{Th^2}{2\ell\,\xi(1-\xi)}\), \(\xi=x_p/\ell\)`, tx`弦：\(\dfrac{Th^2}{2\ell\,\xi(1-\xi)}\)、\(\xi=x_p/\ell\)`), v: tx`\(${nt(pluckEnergy(xp, h / 1000) * 1000, 4)}\) mJ` },
      ], N <= 4
        ? T(tx`With so few beads the motion is a sum of only \(${N}\) incommensurate modes, and after two of the string's periods the beads are nowhere near the triangle the string has returned to.`, tx`ビーズがこれだけ少ないと、運動は互いに整数比でない \(${N}\) 個の振動の和にすぎず、弦の周期 2 回分たっても、弦が戻った三角形の形からはほど遠いままです。`)
        : T(tx`As \(N\) grows with \(\mu\) and \(T\) fixed, \(a\sum\big[\tfrac12\mu\dot y_j^2-\tfrac12T\big(\tfrac{y_{j+1}-y_j}{a}\big)^2\big]\to\int_0^\ell\big(\tfrac12\mu y_t^2-\tfrac12Ty_x^2\big)\,dx\), and the low modes approach \(k\pi c/\ell\) with relative error about \(\tfrac{1}{24}\big(\tfrac{k\pi}{N+1}\big)^2\).`, tx`\(\mu\) と \(T\) を固定して \(N\) を増やすと \(a\sum\big[\tfrac12\mu\dot y_j^2-\tfrac12T\big(\tfrac{y_{j+1}-y_j}{a}\big)^2\big]\to\int_0^\ell\big(\tfrac12\mu y_t^2-\tfrac12Ty_x^2\big)\,dx\) となり、低い振動は相対誤差およそ \(\tfrac{1}{24}\big(\tfrac{k\pi}{N+1}\big)^2\) で \(k\pi c/\ell\) に近づきます。`));

      const drawFallback = () => { st.v3.replaceChildren(); L.h('p', 'lab-cap', st.v3).textContent = T('The 3D view is not available here; the panel on the right shows the same string.', 'ここでは 3D 表示が使えません。右の図が同じ弦を示しています。'); };
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.62, maxH: 480, camera: narrow() ? [2.4, -8.6, 3.0] : [1.5, -5.3, 1.9], target: [0, 0, -0.3], fov: 34,
        label: T('A string of brass beads between two saddles on a wooden base. Drag the gold bead to pluck the string; drag elsewhere to rotate.', '木の台の上の 2 つのサドルの間に張った真鍮のビーズの弦の 3D 図。金色のビーズをドラッグして弦をはじき、それ以外のドラッグで回転します。'),
        init(Sc) {
          st.flat = false; st.S3 = Sc; const TH = Sc.THREE;
          const board = new TH.Mesh(new TH.BoxGeometry(2 * XL + 0.9, 0.95, 0.14), Sc.mat(WOOD, { rough: 0.55, coat: 0.6, coatRough: 0.2 })); board.position.set(0, 0, -0.95); board.castShadow = board.receiveShadow = true; Sc.add(board);
          for (const sx of [-1, 1]) {
            const post = new TH.Mesh(new TH.BoxGeometry(0.1, 0.42, 0.88), Sc.mat(BONE, { rough: 0.4, coat: 0.3 })); post.position.set(sx * (XL + 0.05), 0, -0.44); post.castShadow = true; Sc.add(post);
            const peg = new TH.Mesh(new TH.CylinderGeometry(0.05, 0.05, 0.5, 24), Sc.mat(STEEL, { metal: 0.95, rough: 0.25 })); peg.rotation.x = PI / 2; peg.position.set(sx * (XL + 0.3), 0, -0.82); peg.castShadow = true; Sc.add(peg);
          }
          st.thread = Sc.tube([[-XL, 0, 0], [XL, 0, 0]], { c: STEEL, r: 0.009, metal: 0.95, rough: 0.2 });
          st.beads = Sc.points([], { c: BRASS, r: 0.06, max: 40, metal: 0.9, rough: 0.22 });
          st.ghost = Sc.tube([[-XL, 0, 0], [XL, 0, 0]], { c: 'c3', r: 0.012, opacity: 0.75 });
          st.hdl = Sc.handle([0, 0, 0], { c: 'hl', r: 0.075, plane: [[0, 1, 0], [0, 0, 0]], onDrag: (q) => {
            const c = st.cur, j = clamp(Math.round(((q.x + XL) / (2 * XL)) * (c.N + 1)), 1, c.N), x = clamp(j / (c.N + 1), 0.05, 0.95), hh = clamp(Math.round((q.z / ZS) * 10) / 10, -6, 6);
            st.plucked = true; st.tau = 0;
            ctx.set('xp', Math.round(x * 100) / 100, true); ctx.set('h', hh);
            return [-XL + 2 * XL * (j / (c.N + 1)), 0, hh * ZS];
          } });
          st.hdl.castShadow = false;
          apply(); Sc.fitStage?.();
        },
        update() { apply(); },
        fallback() { st.flat = true; setTimeout(() => drawFallback(), 0); },
      });
      if (st.flat) drawFallback();
      if (fresh) step(0);
    },
  };

  /* ================= lab 2: Noether currents on a traveling wave ================= */
  const NMODE = [['one pulse moving right', '右へ進む 1 つのパルス'], ['two pulses passing through each other', 'すれ違う 2 つのパルス'], ['a standing wave', '定在波']];
  D['cft-noether'] = {
    render(ctx, v) {
      const st = ctx.state, mode = clamp(Math.round(v.mode), 0, 2), A = clamp(v.A, 0.5, 4) / 1000, sig = clamp(v.sig, 1, 6) / 100;
      let x1 = clamp(v.x1, 0, NOE.X), x2 = clamp(v.x2, 0, NOE.X); if (x2 < x1 + 0.05) x2 = Math.min(NOE.X, x1 + 0.05);
      const F = noetherField(mode, A, sig), tEnd = 1.3e-3;
      st.anim?.stop();
      ctx.host.replaceChildren();
      const cap1 = L.h('p', 'lab-cap', ctx.host), g1 = L.h('div', '', ctx.host), cap2 = L.h('p', 'lab-cap', ctx.host), g2 = L.h('div', '', ctx.host), ah = L.h('div', '', ctx.host), leg = L.h('div', '', ctx.host);
      L.setText(cap1, T(tx`${NMODE[mode][0][0].toUpperCase() + NMODE[mode][0].slice(1)} on the same string (\(T=70.3\) N, \(\mu=0.385\) g/m, \(c=${nt(F.c, 1)}\) m/s)${mode === 2 ? tx`, wavelength \(\lambda=16\sigma\)` : ''}: \(y(x,t)=f(x-ct)+g(x+ct)\). The shaded window \([x_1,x_2]\) is a control volume; drag its edges. Vertical scale exaggerated.`,
        tx`同じ弦（\(T=70.3\) N、\(\mu=0.385\) g/m、\(c=${nt(F.c, 1)}\) m/s）の上の${NMODE[mode][1]}${mode === 2 ? tx`（波長 \(\lambda=16\sigma\)）` : ''}です。\(y(x,t)=f(x-ct)+g(x+ct)\) です。影をつけた区間 \([x_1,x_2]\) が検査体積で、その端をドラッグできます。縦方向は誇張しています。`));
      L.setText(cap2, T(tx`The Noether densities at the same instant: energy density \(\varepsilon=\tfrac12\mu y_t^2+\tfrac12Ty_x^2\) (orange, filled) and \(c\) times the momentum density \(\mathcal P=-\mu\,y_ty_x\) (blue). On a wave moving right they coincide, \(\varepsilon=c\mathcal P\); on a wave moving left \(\mathcal P\) changes sign.`,
        tx`同じ瞬間のネーター密度です。エネルギー密度 \(\varepsilon=\tfrac12\mu y_t^2+\tfrac12Ty_x^2\)（オレンジ、塗りつぶし）と、運動量密度 \(\mathcal P=-\mu\,y_ty_x\) の \(c\) 倍（青）です。右へ進む波では 2 つは一致し \(\varepsilon=c\mathcal P\)、左へ進む波では \(\mathcal P\) の符号が変わります。`));
      const fy = L.fig(g1, { x: [0, NOE.X], y: [-1.15 * A * 1000 * (mode === 1 ? 1 : 1), 1.15 * A * 1000], aspect: 0.32, maxH: 230, xlabel: T('x (m)', 'x（m）'), ylabel: T('y (mm)', 'y（mm）') });
      let emax = 0; for (let x = 0; x <= NOE.X; x += 0.004) for (const tt of [0, tEnd / 2, tEnd]) emax = Math.max(emax, F.eps(x, tt), Math.abs(F.c * F.P(x, tt)));
      const fe = L.fig(g2, { x: [0, NOE.X], y: [-0.55 * emax, 1.08 * emax], aspect: 0.32, maxH: 230, xlabel: T('x (m)', 'x（m）'), ylabel: T('J/m', 'J/m') });
      for (const f of [fy, fe]) { f.rect(x1, f === fy ? -1.15 * A * 1000 : -0.55 * emax, x2 - x1, f === fy ? 2.3 * A * 1000 : 1.63 * emax, { c: 'c4', fill: 'c4', fo: 0.09, w: 0, nostroke: true, layer: 'under' }); f.vline(x1, { c: 'c4', w: 1.4, dash: '4 3' }); f.vline(x2, { c: 'c4', w: 1.4, dash: '4 3' }); f.hline(0, { c: 'muted', w: 1 }); }
      const draw = (t) => {
        fy.clear('over'); fe.clear('over');
        fy.line(L.sample(0, NOE.X, 500, (x) => [x, F.y(x, t) * 1000]), { c: 'ink', w: 2.4, layer: 'over' });
        fe.area(L.sample(0, NOE.X, 500, (x) => [x, F.eps(x, t)]), { base: 0, c: 'c2', fo: 0.4, layer: 'over' });
        fe.line(L.sample(0, NOE.X, 500, (x) => [x, F.eps(x, t)]), { c: 'c2', w: 1.6, layer: 'over' });
        fe.line(L.sample(0, NOE.X, 500, (x) => [x, F.c * F.P(x, t)]), { c: 'c1', w: 2, layer: 'over' });
        for (const [x, s] of [[x1, F.S(x1, t)], [x2, F.S(x2, t)]]) {
          const len = clamp(Math.abs(s) / (F.c * emax), 0, 1) * 0.12;
          if (len > 0.004) fe.arrow([x - (s > 0 ? len / 2 : -len / 2), 0.92 * emax], [x + (s > 0 ? len / 2 : -len / 2), 0.92 * emax], { c: 'c4', w: 2.4, layer: 'over' });
        }
        const b = balance(F, x1, x2, t);
        ctx.readout([
          { k: T(tx`energy in the window \(\int_{x_1}^{x_2}\varepsilon\,dx\)`, tx`区間内のエネルギー \(\int_{x_1}^{x_2}\varepsilon\,dx\)`), v: tx`\(${nt(b.E * 1000, 4)}\) mJ` },
          { k: T(tx`rate of change \(\tfrac{d}{dt}\int\varepsilon\,dx\)`, tx`変化率 \(\tfrac{d}{dt}\int\varepsilon\,dx\)`), v: tx`\(${nt(b.dEdt, 3)}\) W`, tone: 'key' },
          { k: T(tx`flux in minus flux out \(S(x_1)-S(x_2)\), \(S=-Ty_ty_x\)`, tx`流入と流出の差 \(S(x_1)-S(x_2)\)、\(S=-Ty_ty_x\)`), v: tx`\(${nt(b.flux, 3)}\) W`, tone: Math.abs(b.dEdt - b.flux) < 1e-3 * (Math.abs(b.flux) + 1e-3) + 1e-6 ? 'good' : 'warn' },
          { k: T(tx`momentum in the window \(\int\mathcal P\,dx\)`, tx`区間内の運動量 \(\int\mathcal P\,dx\)`), v: tx`\(${nt(b.P * 1e6, 3)}\) μN·s` },
          { k: T(tx`\(\tfrac{d}{dt}\int\mathcal P\,dx\) and \(\Pi(x_1)-\Pi(x_2)\)`, tx`\(\tfrac{d}{dt}\int\mathcal P\,dx\) と \(\Pi(x_1)-\Pi(x_2)\)`), v: tx`\(${nt(b.dPdt * 1000, 3)},\ ${nt(b.pflux * 1000, 3)}\) mN`, tone: Math.abs(b.dPdt - b.pflux) < 1e-3 * (Math.abs(b.pflux) + 1e-3) + 1e-8 ? 'good' : 'warn' },
        ], mode === 0
          ? T(tx`For a wave moving right \(y=f(x-ct)\): \(\varepsilon=Tf'^2\), \(S=c\varepsilon\), \(\mathcal P=\varepsilon/c\). Energy flows at speed \(c\), and the pulse carries momentum \(E/c\), like light in a fiber.`, tx`右へ進む波 \(y=f(x-ct)\) では \(\varepsilon=Tf'^2\)、\(S=c\varepsilon\)、\(\mathcal P=\varepsilon/c\) です。エネルギーは速さ \(c\) で流れ、パルスは光ファイバーの中の光のように運動量 \(E/c\) を運びます。`)
          : mode === 1
            ? T(tx`The pulses pass through each other unchanged, the wave equation being linear. While they overlap the energy density is not the sum of the two, but the totals are: energy adds, momenta of opposite sign partly cancel.`, tx`波動方程式は線形なので、パルスは変わらずにすれ違います。重なっている間のエネルギー密度は 2 つの和ではありませんが、全体量は和になります。エネルギーは足し合わさり、逆符号の運動量は一部打ち消し合います。`)
            : T(tx`A standing wave is two equal waves moving opposite ways: its total momentum is zero and no energy crosses a node, \(S=0\) where \(y\equiv0\). Energy sloshes between kinetic and stretching within each half wavelength.`, tx`定在波は逆向きに進む 2 つの等しい波です。全運動量は 0 で、節（\(y\equiv0\) のところ）ではエネルギーは横切らず \(S=0\) です。エネルギーは半波長ごとに運動と伸びの間を行き来します。`));
      };
      draw(tEnd);
      fy.handle(x1, 0, { c: 'c4', axis: 'x', bounds: [0, NOE.X - 0.05, 0, 0], label: T('the left edge x1 of the window', '区間の左端 x1'), onDrag: (X) => ctx.set('x1', Math.round(Math.min(X, x2 - 0.05) * 100) / 100) });
      fy.handle(x2, 0, { c: 'c4', axis: 'x', bounds: [0.05, NOE.X, 0, 0], label: T('the right edge x2 of the window', '区間の右端 x2'), onDrag: (X) => ctx.set('x2', Math.round(Math.max(X, x1 + 0.05) * 100) / 100) });
      fy.text(x1, 1.15 * A * 1000, tx`\(x_1\)`, { anchor: 'middle', dy: -4, small: true, c: 'c4', layer: 'main' });
      fy.text(x2, 1.15 * A * 1000, tx`\(x_2\)`, { anchor: 'middle', dy: -4, small: true, c: 'c4', layer: 'main' });
      st.anim = L.animator(ah, (dt, t, lab) => {
        const tt = Math.min(tEnd, (t / 4) * tEnd); draw(tt);
        lab.textContent = T(`t = ${(tt * 1000).toFixed(3)} ms`, `t = ${(tt * 1000).toFixed(3)} ms`);
        return tt < tEnd;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Run the wave', '波を走らせる') });
      L.legend(leg, [{ c: 'ink', label: T(tx`the field \(y(x,t)\)`, tx`場 \(y(x,t)\)`) }, { c: 'c2', kind: 'fill', label: T(tx`energy density \(\varepsilon\)`, tx`エネルギー密度 \(\varepsilon\)`) }, { c: 'c1', label: T(tx`momentum density \(\times c\)`, tx`運動量密度 \(\times c\)`) }, { c: 'c4', label: T(tx`window and energy flux \(S\)`, tx`区間とエネルギー流 \(S\)`) }]);
    },
  };

  /* ================= lab 3: the Klein-Gordon chain (3D) ================= */
  const XS = 0.1, PL = 0.62, WZ = 0.75, ALU = '#c7ccd2'; // spacing in scene units (a = 5 cm), pendulum length, wire height
  D['cft-klein-gordon'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, Om = clamp(v.Om, 0.5, 30), w0 = clamp(v.w0, 0, 12), wc = clamp(v.wc, 2, 20), Ad = clamp(v.A, 5, 30), A = (Ad * PI) / 180;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2);
        st.ah = L.h('div', '', st.frame); st.leg = L.h('div', '', st.frame);
      }
      const sol = kgSolve(Om, w0, wc), [wlo, whi] = kgBand(w0, wc), N = KG.N, a = KG.a, c = a * wc;
      st.cur = { Om, w0, wc, A, sol };
      if (st.t == null) st.t = 1.25;
      L.setText(st.cap1, T(tx`\(${N}\) pendulums hung from a taut steel wire, \(a=5\) cm apart. Gravity pulls each back with \(\omega_0^2\theta_n\); the wire's twist couples neighbors with \(\omega_c^2(\theta_{n+1}-2\theta_n+\theta_{n-1})\). The gold pendulum is driven at \(\theta_0=A\cos\Omega t\); drag its bob sideways to set \(A\). The chain is taken to continue to the right without reflection.`,
        tx`張った鋼の線から \(a=5\) cm おきに吊るした \(${N}\) 個の振り子です。重力がそれぞれを \(\omega_0^2\theta_n\) で引き戻し、線のねじれが隣どうしを \(\omega_c^2(\theta_{n+1}-2\theta_n+\theta_{n-1})\) で結びます。金色の振り子を \(\theta_0=A\cos\Omega t\) で駆動します。おもりを横にドラッグすると \(A\) が変わります。鎖は右へ反射なしに続いているとしています。`));
      L.setText(st.cap2, T(tx`The dispersion relation \(\omega^2=\omega_0^2+4\omega_c^2\sin^2(k/2)\) (blue), with the continuum Klein–Gordon law \(\omega^2=\omega_0^2+c^2\kappa^2\) dashed (\(\kappa=k/a\)). Waves exist only in the band between \(\omega_0\), the mass gap, and \(\sqrt{\omega_0^2+4\omega_c^2}\). Gold: the drive frequency \(\Omega\).`,
        tx`分散関係 \(\omega^2=\omega_0^2+4\omega_c^2\sin^2(k/2)\)（青）と、連続極限のクライン–ゴルドンの法則 \(\omega^2=\omega_0^2+c^2\kappa^2\)（破線、\(\kappa=k/a\)）です。波は、質量ギャップ \(\omega_0\) と \(\sqrt{\omega_0^2+4\omega_c^2}\) の間の帯の中にしかありません。金色は駆動周波数 \(\Omega\) です。`));
      L.setText(st.cap3, T(tx`The angles \(\theta_n\) along the chain at this instant, with the envelope \(\pm A|z|^n\): \(|z|=1\) inside the band, \(|z|<1\) outside, where the drive cannot launch a wave.`, tx`この瞬間の鎖に沿った角度 \(\theta_n\) と、包絡線 \(\pm A|z|^n\) です。帯の中では \(|z|=1\)、帯の外では \(|z|<1\) で、駆動しても波は生まれません。`));

      // dispersion
      st.g2.replaceChildren();
      const ymax = Math.max(32, whi * 1.08), fd = L.fig(st.g2, { x: [0, PI], y: [0, ymax], aspect: 0.62, maxH: 260, xlabel: T('k (rad per site)', 'k（サイトあたりの rad）'), ylabel: T('ω (rad/s)', 'ω（rad/s）'), piX: true });
      fd.rect(0, wlo, PI, whi - wlo, { c: 'c1', fill: 'c1', fo: 0.08, w: 0, nostroke: true, layer: 'under' });
      fd.line(L.sample(0, PI, 200, (k) => [k, kgOmega(k, w0, wc)]), { c: 'c1', w: 2.6 });
      fd.line(L.sample(0, PI, 200, (k) => [k, Math.min(ymax, Math.sqrt(w0 * w0 + wc * wc * k * k))]), { c: 'c1', w: 1.4, dash: '5 4' });
      fd.hline(Om, { c: 'hl', w: 1.6, dash: '3 3' });
      fd.text(0.05, wlo, tx`\(\omega_0\)`, { anchor: 'start', dy: 14, small: true, c: 'c1', layer: 'main' });
      if (sol.kind === 'wave') {
        const k = sol.k, w = Om, vg = kgVg(k, w0, wc);
        fd.seg([0, 0], [k, w], { c: 'c4', w: 1.4, dash: '4 3' });
        fd.seg([Math.max(0, k - 0.5), w - vg * 0.5], [Math.min(PI, k + 0.5), w + vg * 0.5], { c: 'c2', w: 2 });
        fd.dot(k, w, { c: 'hl', r: 6, layer: 'main' });
      } else fd.dot(sol.k, Om, { c: 'hl', r: 6, hollow: true, layer: 'main' });
      // snapshot along the chain
      const drawSnap = (t) => {
        st.g3.replaceChildren();
        const f = L.fig(st.g3, { x: [-1, N], y: [-1.15 * Ad, 1.15 * Ad], aspect: 0.42, maxH: 200, xlabel: T('site n', 'サイト n'), ylabel: T('θ (°)', 'θ（°）') });
        f.hline(0, { c: 'muted', w: 1 });
        const env = (n) => Ad * Math.pow(sol.mod, n);
        f.line(L.sample(0, N - 1, 200, (n) => [n, env(n)]), { c: 'c3', w: 1.2, dash: '4 3' }); f.line(L.sample(0, N - 1, 200, (n) => [n, -env(n)]), { c: 'c3', w: 1.2, dash: '4 3' });
        for (let n = 0; n < N; n++) { const th = (kgTheta(sol, n, t, Om, A) * 180) / PI; f.seg([n, 0], [n, th], { c: n ? 'c1' : 'hl', w: 1.6 }); f.dot(n, th, { c: n ? 'c1' : 'hl', r: 2.8, layer: 'main' }); }
      };
      const apply = () => {
        const Sc = st.S3; if (!Sc || st.flat) return;
        const cu = st.cur, segs = [], bobs = [];
        for (let n = 0; n < N; n++) {
          const th = kgTheta(cu.sol, n, st.t, cu.Om, cu.A), x = -((N - 1) * XS) / 2 + n * XS, p = [x, PL * Math.sin(th), WZ - PL * Math.cos(th)];
          if (n) { segs.push([[x, 0, WZ], p]); bobs.push(p); } else { st.rod0.update([[x, 0, WZ], p]); st.hdl.at(p); }
        }
        st.rods.update(segs); st.bobs.update(bobs);
        Sc.invalidate();
      };
      const step = (t) => { st.t = t; drawSnap(t); apply(); };
      drawSnap(st.t);
      st.anim?.stop(); st.ah.replaceChildren();
      st.anim = L.animator(st.ah, (dt, t, lab) => { step(t); lab.textContent = T(`t = ${t.toFixed(2)} s`, `t = ${t.toFixed(2)} s`); return t < 60; }, { autoplay: false, initialT: 1.25, playLabel: T('Run the drive', '駆動する') });

      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c1', label: T('dispersion relation of the chain', '鎖の分散関係') }, { c: 'c4', dash: true, label: T(tx`phase velocity \(\omega/k\)`, tx`位相速度 \(\omega/k\)`) }, { c: 'c2', label: T(tx`group velocity \(d\omega/dk\)`, tx`群速度 \(d\omega/dk\)`) }, { c: 'hl', label: T(tx`drive \(\Omega\) and the driven pendulum`, tx`駆動 \(\Omega\) と駆動される振り子`) }, { c: 'c3', dash: true, label: T(tx`envelope \(A|z|^n\)`, tx`包絡線 \(A|z|^n\)`) }]);
      const rows = [
        { k: T(tx`band \([\omega_0,\sqrt{\omega_0^2+4\omega_c^2}]\)`, tx`帯 \([\omega_0,\sqrt{\omega_0^2+4\omega_c^2}]\)`), v: tx`\([${nt(wlo, 2)},\ ${nt(whi, 2)}]\) rad/s` },
        { k: T(tx`\(\cos k=1+\dfrac{\omega_0^2-\Omega^2}{2\omega_c^2}\)`, tx`\(\cos k=1+\dfrac{\omega_0^2-\Omega^2}{2\omega_c^2}\)`), v: tx`\(${nt(sol.beta, 4)}\)`, tone: 'key' },
      ];
      if (sol.kind === 'wave') {
        const vp = (Om / sol.k) * a, vg = kgVg(sol.k, w0, wc) * a;
        rows.push({ k: T(tx`wavelength \(2\pi a/k\)`, tx`波長 \(2\pi a/k\)`), v: tx`\(${nt((TAU * a * 100) / sol.k, 1)}\) cm` },
          { k: T(tx`phase velocity \(a\Omega/k\)`, tx`位相速度 \(a\Omega/k\)`), v: tx`\(${nt(vp, 3)}\) m/s` },
          { k: T(tx`group velocity \(a\,d\omega/dk\)`, tx`群速度 \(a\,d\omega/dk\)`), v: tx`\(${nt(vg, 3)}\) m/s`, tone: 'good' },
          { k: T(tx`\(v_pv_g\) and \(c^2=(a\omega_c)^2\)`, tx`\(v_pv_g\) と \(c^2=(a\omega_c)^2\)`), v: tx`\(${nt(vp * vg, 4)},\ ${nt(c * c, 4)}\) m²/s²` });
      } else rows.push({ k: T(tx`decay per site \(|z|\)`, tx`サイトごとの減衰 \(|z|\)`), v: tx`\(${nt(sol.mod, 4)}\)`, tone: 'warn' }, { k: T(tx`decay length \(a/\ln(1/|z|)\)`, tx`減衰長 \(a/\ln(1/|z|)\)`), v: tx`\(${nt((a * 100) / Math.log(1 / sol.mod), 2)}\) cm` });
      ctx.readout(rows, sol.kind === 'wave'
        ? T(tx`Inside the band the drive launches a wave that carries energy away at the group velocity, always less than \(c\); the crests move at the phase velocity, faster than \(c\) near the gap. In the continuum limit \(v_pv_g=c^2\) exactly, the relation of a relativistic particle's \(c^2/v\) and \(v\).`, tx`帯の中では、駆動は群速度でエネルギーを運び去る波を生みます。群速度は常に \(c\) より小さく、波の山は位相速度で動き、ギャップの近くでは \(c\) より速くなります。連続極限ではちょうど \(v_pv_g=c^2\) で、相対論的粒子の \(c^2/v\) と \(v\) の関係です。`)
        : sol.kind === 'below'
          ? T(tx`Below the mass gap \(\Omega<\omega_0\) the chain cannot carry a wave: the response decays as \(|z|^n\), in phase, and no energy is radiated on average. In a quantum field this gap is the rest energy \(mc^2=\hbar\omega_0\) of the particle.`, tx`質量ギャップより下 \(\Omega<\omega_0\) では鎖は波を運べません。応答は同位相のまま \(|z|^n\) で減衰し、平均してエネルギーは放射されません。量子場ではこのギャップが粒子の静止エネルギー \(mc^2=\hbar\omega_0\) です。`)
          : T(tx`Above the band the neighbors swing in opposite directions and the response again decays, \(z<0\): a lattice has a highest frequency, which a true continuum does not.`, tx`帯より上では隣どうしが逆向きに振れ、応答は再び減衰します（\(z<0\)）。格子には最高の振動数がありますが、本当の連続体にはありません。`));

      const drawFallback = () => { st.v3.replaceChildren(); L.h('p', 'lab-cap', st.v3).textContent = T('The 3D view is not available here; the lower panel on the right shows the chain.', 'ここでは 3D 表示が使えません。右下の図が鎖を示しています。'); };
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.62, maxH: 480, camera: narrow() ? [1.5, -6.6, 6.4] : [0.9, -3.9, 3.9], target: [0.1, 0, 0.3], fov: 36,
        label: T('A chain of pendulums on a torsion wire, driven at one end. Drag the gold bob to set the drive amplitude; drag elsewhere to rotate.', '一端を駆動する、ねじれ線に吊るした振り子の鎖の 3D 図。金色のおもりをドラッグすると駆動の振幅が変わり、それ以外のドラッグで回転します。'),
        init(Sc) {
          st.flat = false; st.S3 = Sc; const TH = Sc.THREE, x0 = -((N - 1) * XS) / 2, x1 = -x0;
          const base = new TH.Mesh(new TH.BoxGeometry(x1 - x0 + 0.8, 1.2, 0.08), Sc.mat('#2b2f34', { metal: 0.3, rough: 0.5, coat: 0.5 })); base.position.set(0, 0, -0.04); base.castShadow = base.receiveShadow = true; Sc.add(base);
          for (const sx of [x0 - 0.25, x1 + 0.25]) { const post = new TH.Mesh(new TH.CylinderGeometry(0.035, 0.045, WZ + 0.06, 24), Sc.mat(ALU, { metal: 0.95, rough: 0.24 })); post.rotation.x = PI / 2; post.position.set(sx, 0, WZ / 2); post.castShadow = true; Sc.add(post); }
          Sc.tube([[x0 - 0.25, 0, WZ], [x1 + 0.25, 0, WZ]], { c: STEEL, r: 0.008, metal: 0.95, rough: 0.2 });
          const motor = new TH.Mesh(new TH.CylinderGeometry(0.11, 0.11, 0.14, 32), Sc.mat('#3b4047', { metal: 0.6, rough: 0.35 })); motor.rotation.z = PI / 2; motor.position.set(x0 - 0.42, 0, WZ); motor.castShadow = true; Sc.add(motor);
          st.rods = Sc.lines([], { c: '#9aa1a8', opacity: 1, w: 2.4 });
          st.bobs = Sc.points([], { c: BRASS, r: 0.045, max: N, metal: 0.9, rough: 0.22 });
          st.rod0 = Sc.tube([[0, 0, WZ], [0, 0, 0.2]], { c: 'hl', r: 0.01 });
          st.hdl = Sc.handle([0, 0, 0], { c: 'hl', r: 0.05, plane: [[1, 0, 0], [x0, 0, 0]], onDrag: (q) => {
            const ang = Math.atan2(Math.abs(q.y), WZ - q.z), dd = clamp(Math.round((ang * 180) / PI), 5, 30);
            ctx.set('A', dd);
            const th = kgTheta(st.cur.sol, 0, st.t, st.cur.Om, (dd * PI) / 180);
            return [x0, PL * Math.sin(th), WZ - PL * Math.cos(th)];
          } });
          st.hdl.castShadow = false;
          apply(); Sc.fitStage?.();
        },
        update() { apply(); },
        fallback() { st.flat = true; setTimeout(() => drawFallback(), 0); },
      });
      if (st.flat) drawFallback();
    },
  };
})();
