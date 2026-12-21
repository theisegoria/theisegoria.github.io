'use strict';
(() => {
  const L = window.Lab, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * 1. A spin 1/2 whose Bloch vector precesses about a field n(t) at the Larmor rate w0, while the field turns about z at
   *    rate w on a cone of half-angle theta. In the frame turning with the field the problem is static, so the motion is
   *    exact: precession about n' - eps z (eps = w/w0), then a turn back by w t. Berry phase of the aligned state:
   *    gamma = -Omega/2 with Omega = 2 pi (1 - cos theta); checked by a discrete Wilson loop.
   * 2. Integer quantum Hall effect in a GaAs two-dimensional electron gas (m* = 0.067 m_e, spin degenerate levels):
   *    Landau levels E_n = (n + 1/2) hbar w_c broadened into Gaussians of width G; the Fermi energy holds the density
   *    fixed; only a narrow core (width G/4) of each level is extended. sigma_xy counts filled extended states, so
   *    R_xy = h/(e^2 i) on every plateau; rho_xx is proportional to the extended density of states at E_F.
   * 3. Su-Schrieffer-Heeger chain: hoppings v (inside a cell) and w (between cells). Bulk d(k) = (v + w cos k, w sin k),
   *    E = +-|d|, winding number 1 when v < w. Open chains diagonalised by the implicit QL method.
   */
  const ERFC = (x) => { // Abramowitz and Stegun 7.1.26, |error| < 1.5e-7
    const z = Math.abs(x), t = 1 / (1 + 0.3275911 * z);
    const y = t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) * Math.exp(-z * z);
    return x >= 0 ? y : 2 - y;
  };
  const Phi = (x) => 0.5 * ERFC(-x / Math.SQRT2);

  // ---- 1. Berry phase
  const solidAngle = (th) => TAU * (1 - Math.cos(th));
  const berryPhase = (th) => -solidAngle(th) / 2;
  const wrap = (a) => { let x = ((a + PI) % TAU + TAU) % TAU - PI; if (x <= -PI) x += TAU; return x; };
  // the spin-up state along n(theta, phi): (cos theta/2, e^{i phi} sin theta/2), as [re0, im0, re1, im1]
  const spinor = (th, ph) => [Math.cos(th / 2), 0, Math.sin(th / 2) * Math.cos(ph), Math.sin(th / 2) * Math.sin(ph)];
  const inner = (a, b) => [a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], a[0] * b[1] - a[1] * b[0] + a[2] * b[3] - a[3] * b[2]]; // <a|b>
  function wilsonPhase(states) { // -arg of the product of overlaps round a closed loop
    let re = 1, im = 0;
    for (let i = 0; i < states.length; i++) { const [a, b] = inner(states[i], states[(i + 1) % states.length]); [re, im] = [re * a - im * b, re * b + im * a]; }
    return -Math.atan2(im, re);
  }
  const berryWilson = (th, N = 400) => wilsonPhase(Array.from({ length: N }, (_, k) => spinor(th, (TAU * k) / N)));
  // Chern number of the aligned spin-1/2 over the sphere of field directions (lattice field strength)
  function chernSphere(nt = 30, np = 40) {
    let sum = 0;
    const st = (i, j) => spinor((PI * i) / nt, (TAU * j) / np);
    for (let i = 0; i < nt; i++) for (let j = 0; j < np; j++) sum += wilsonPhase([st(i, j), st(i + 1, j), st(i + 1, j + 1), st(i, j + 1)]);
    return sum / TAU;
  }
  const rot = (v, k, a) => { // Rodrigues: rotate v about unit k by a
    const c = Math.cos(a), s = Math.sin(a), d = k[0] * v[0] + k[1] * v[1] + k[2] * v[2];
    const x = [k[1] * v[2] - k[2] * v[1], k[2] * v[0] - k[0] * v[2], k[0] * v[1] - k[1] * v[0]];
    return [0, 1, 2].map((i) => v[i] * c + x[i] * s + k[i] * d * (1 - c));
  };
  function spinFrame(th, eps) {
    const n = [Math.sin(th), 0, Math.cos(th)], O = [n[0], 0, n[2] - eps], q = Math.hypot(O[0], O[2]);
    return { n, m: [O[0] / q, 0, O[2] / q], q, sinA: (eps * Math.sin(th)) / q };
  }
  // spin direction after a fraction s of one turn of the field (s in [0, 1])
  function spinAt(th, eps, s, F = spinFrame(th, eps)) {
    const tau = (TAU * s) / eps, Sp = rot(F.n, F.m, F.q * tau), a = TAU * s, c = Math.cos(a), si = Math.sin(a);
    return [Sp[0] * c - Sp[1] * si, Sp[0] * si + Sp[1] * c, Sp[2]];
  }
  const fieldAt = (th, s) => [Math.sin(th) * Math.cos(TAU * s), Math.sin(th) * Math.sin(TAU * s), Math.cos(th)];
  function spinTrack(th, eps, n) {
    const F = spinFrame(th, eps), N = n ?? clamp(Math.round(60 * (F.q / eps)), 400, 2400);
    return Array.from({ length: N + 1 }, (_, i) => spinAt(th, eps, i / N, F));
  }
  const flipMax = (th, eps) => spinFrame(th, eps).sinA ** 2;   // largest probability of finding the spin reversed

  // ---- 2. quantum Hall effect
  const HBAR_E_ME = 1.15767636e-4;       // hbar e / m_e in eV per tesla
  const MSTAR = 0.067, E_H = 2.417989242e14, RK = 25812.80745, QE = 1.602176634e-19;
  const hwc = (B) => (1000 * HBAR_E_ME * B) / MSTAR;   // meV
  const fillingOf = (n15, B) => (n15 * 1e15) / (E_H * B);
  function hall(B, n15, G) {
    const hw = hwc(B), deg = 2 * E_H * B / 1e15, nu = fillingOf(n15, B), se = G / 4;
    const count = (EF) => { let s = 0; for (let k = 0; ; k++) { const En = (k + 0.5) * hw; if (En - EF > 9 * G) break; s += Phi((EF - En) / G); } return deg * s; };
    let lo = -10 * G, hi = (nu / 2 + 2) * hw + 10 * G;
    for (let i = 0; i < 56; i++) { const mid = (lo + hi) / 2; if (count(mid) < n15) lo = mid; else hi = mid; }
    const EF = (lo + hi) / 2;
    let sxy = 0, sxx = 0;
    for (let k = 0; ; k++) { const En = (k + 0.5) * hw, x = (EF - En) / se; if (x < -12) break; sxy += 2 * Phi(x); sxx += Math.exp(-x * x / 2); }
    return { B, hw, deg, nu, EF, sxy, sxx, Rxy: RK / Math.max(1e-9, sxy), rxx: sxx / Math.max(1e-9, sxy * sxy), Rcl: B / (n15 * 1e15 * QE) };
  }
  // density of states (units: 10^15 m^-2 per meV) at energy E
  function dos(E, B, G) { const hw = hwc(B), deg = 2 * E_H * B / 1e15; let s = 0; for (let k = 0; k < 400; k++) { const En = (k + 0.5) * hw; if (En - E > 8 * G) break; s += Math.exp(-((E - En) ** 2) / (2 * G * G)); } return (deg * s) / (G * Math.sqrt(TAU)); }

  // ---- 3. SSH chain
  const dvec = (v, w, k) => [v + w * Math.cos(k), w * Math.sin(k)];
  const bulkE = (v, w, k) => Math.hypot(v + w * Math.cos(k), w * Math.sin(k));
  function winding(v, w, N = 720) {
    let tot = 0, prev = Math.atan2(...dvec(v, w, -PI).reverse());
    for (let i = 1; i <= N; i++) { const d = dvec(v, w, -PI + (TAU * i) / N), a = Math.atan2(d[1], d[0]); tot += wrap(a - prev); prev = a; }
    return tot / TAU;
  }
  function zak(v, w, N = 400) {   // Wilson loop of the lower band, eigenvector (1, -e^{i phi(k)})/sqrt2
    const st = Array.from({ length: N }, (_, i) => { const k = -PI + (TAU * i) / N, d = dvec(v, w, k), r = Math.hypot(d[0], d[1]) || 1; return [Math.SQRT1_2, 0, -d[0] / r * Math.SQRT1_2, -d[1] / r * Math.SQRT1_2]; });
    return wrap(wilsonPhase(st));
  }
  // implicit QL with shifts for a symmetric tridiagonal matrix: d diagonal, e[i] couples i and i+1 (e[n-1] = 0); z rows or null
  function tqli(d, e, z) {
    const n = d.length;
    for (let l = 0; l < n; l++) {
      let iter = 0, m;
      do {
        for (m = l; m < n - 1; m++) { const dd = Math.abs(d[m]) + Math.abs(d[m + 1]); if (Math.abs(e[m]) <= 1e-16 * dd || e[m] === 0) break; }
        if (m !== l) {
          if (iter++ === 80) break;
          let g = (d[l + 1] - d[l]) / (2 * e[l]), r = Math.hypot(g, 1);
          g = d[m] - d[l] + e[l] / (g + (g >= 0 ? r : -r));
          let s = 1, c = 1, p = 0, i;
          for (i = m - 1; i >= l; i--) {
            let f = s * e[i]; const b = c * e[i];
            e[i + 1] = r = Math.hypot(f, g);
            if (r === 0) { d[i + 1] -= p; e[m] = 0; break; }
            s = f / r; c = g / r; g = d[i + 1] - p; r = (d[i] - g) * s + 2 * c * b; p = s * r; d[i + 1] = g + p; g = c * r - b;
            if (z) for (let k = 0; k < n; k++) { f = z[k][i + 1]; z[k][i + 1] = s * z[k][i] + c * f; z[k][i] = c * z[k][i] - s * f; }
          }
          if (r === 0 && i >= l) continue;
          d[l] -= p; e[l] = g; e[m] = 0;
        }
      } while (m !== l);
    }
    return d;
  }
  const hops = (v, w, N) => Array.from({ length: 2 * N }, (_, i) => (i === 2 * N - 1 ? 0 : i % 2 === 0 ? v : w));
  const sshEnergies = (v, w, N) => tqli(new Array(2 * N).fill(0), hops(v, w, N), null).slice().sort((a, b) => a - b);
  function sshStates(v, w, N) {
    const n = 2 * N, z = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))), d = new Array(n).fill(0);
    tqli(d, hops(v, w, N), z);
    const idx = d.map((E, i) => i).sort((a, b) => d[a] - d[b]);
    return { E: idx.map((i) => d[i]), vec: idx.map((i) => z.map((row) => row[i])) };
  }
  const M = { Phi, solidAngle, berryPhase, berryWilson, chernSphere, wrap, spinFrame, spinAt, fieldAt, spinTrack, flipMax, hwc, fillingOf, hall, dos, RK, E_H, QE, MSTAR, dvec, bulkE, winding, zak, tqli, sshEnergies, sshStates };
  (window.LabModels = window.LabModels || {})['topological-matter'] = M;
  if (!L.fig) return; // model-only load (checks)
  const T = L.T, fmt = L.fmt;

  /* ================= 1. Berry phase of a spin following a turning field (3D) ================= */
  D['berry-phase-spin'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g1 = L.h('div', '', st.c2);
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const th = v.theta * DEG, eps = v.eps, Om = solidAngle(th), gam = berryPhase(th), F = spinFrame(th, eps), pf = F.sinA ** 2;
      st.th = th; st.eps = eps; st.track = spinTrack(th, eps);
      L.setText(st.cap1, T(tx`The field direction \(\mathbf n\) (orange) turns once round a cone of half-angle \(\theta\). The spin (gold) precesses about it and, when the field turns slowly, rides along with it; its path (blue) wobbles round the cone. The teal cap is the solid angle \(\Omega\) the field sweeps out. Drag the orange knob to tilt the cone.`, tx`磁場の向き \(\mathbf n\)（オレンジ）が、半頂角 \(\theta\) の円錐を 1 周します。スピン（金色）はその周りを歳差運動し、磁場がゆっくり回るときには一緒についていきます。その軌跡（青）は円錐の周りで小さく揺れます。青緑の帽子は、磁場が掃く立体角 \(\Omega\) です。オレンジのつまみをドラッグすると円錐が傾きます。`));
      L.setText(st.cap2, T(tx`The Berry phase after one turn, \(\gamma=-\Omega/2\), against the cone angle. It depends only on the geometry of the loop, not on how fast or how strongly the field turns.`, tx`1 周した後のベリー位相 \(\gamma=-\Omega/2\) を円錐の角度に対して描いています。これはループの幾何だけで決まり、磁場の回る速さや強さにはよりません。`));
      L.setText(st.cap3, T(tx`How faithfully the spin follows: the largest probability of finding it reversed during the turn, against the ratio \(\varepsilon=\omega/\omega_0\) of the turning rate to the Larmor frequency. The adiabatic theorem needs \(\varepsilon\ll1\).`, tx`スピンがどれだけ忠実についていくかを示します。1 周の間にスピンが反転して見つかる確率の最大値を、回転の速さとラーモア周波数の比 \(\varepsilon=\omega/\omega_0\) に対して描いています。断熱定理が成り立つには \(\varepsilon\ll1\) が必要です。`));
      st.g1.replaceChildren(); st.g2.replaceChildren(); st.leg.replaceChildren();
      const f = L.fig(st.g1, { x: [0, PI], y: [-TAU, 0], aspect: 0.55, maxH: 230, xlabel: tx`\(\theta\)`, ylabel: tx`\(\gamma\)`, piX: true, ticksY: [[0, '0'], [-PI, '−π'], [-TAU, '−2π']] });
      f.line(L.sample(0, PI, 120, (x) => [x, berryPhase(x)]), { c: 'c3', w: 2.4 });
      f.hline(-PI, { c: 'muted', dash: '4 4', w: 1 });
      f.dot(th, gam, { c: 'hl', r: 5.5 });
      f.handle(th, gam, { c: 'hl', axis: 'x', bounds: [5 * DEG, 175 * DEG, -TAU, 0], label: T('cone angle', '円錐の角度'), onDrag: (x) => ctx.set('theta', clamp(Math.round(x / DEG), 5, 175)) });
      const g = L.fig(st.g2, { x: [0, 1], y: [0, 1], aspect: 0.55, maxH: 230, xlabel: tx`\(\varepsilon=\omega/\omega_0\)`, ylabel: T('largest flip probability', '反転確率の最大値') });
      g.line(L.sample(0, 1, 160, (x) => [x, flipMax(th, x)]), { c: 'c1', w: 2.4 });
      g.line(L.sample(0, 1, 160, (x) => [x, Math.min(1, (x * Math.sin(th)) ** 2)]), { c: 'muted', w: 1.2, dash: '4 4' });
      g.dot(eps, pf, { c: 'hl', r: 5.5 });
      L.legend(st.leg, [{ c: 'c2', label: T(tx`field direction \(\mathbf n\)`, tx`磁場の向き \(\mathbf n\)`) }, { c: 'hl', label: T('spin', 'スピン') }, { c: 'c1', label: T('path of the spin; flip probability', 'スピンの軌跡、反転確率') }, { c: 'c3', label: T(tx`solid angle \(\Omega\); Berry phase`, tx`立体角 \(\Omega\)、ベリー位相`) }, { c: 'muted', dash: true, label: T(tx`small-\(\varepsilon\) estimate \(\varepsilon^2\sin^2\theta\)`, tx`小さい \(\varepsilon\) での見積もり \(\varepsilon^2\sin^2\theta\)`) }]);
      ctx.readout([
        { k: T(tx`solid angle \(\Omega=2\pi(1-\cos\theta)\)`, tx`立体角 \(\Omega=2\pi(1-\cos\theta)\)`), v: tx`\(${fmt(Om, 3)}\ \mathrm{sr}\)` },
        { k: T(tx`Berry phase \(\gamma=-\Omega/2\)`, tx`ベリー位相 \(\gamma=-\Omega/2\)`), v: tx`\(${fmt(gam, 3)}=${fmt(gam / PI, 3)}\pi\)`, tone: 'key' },
        { k: T(tx`precessions per turn \(\sqrt{1-2\varepsilon\cos\theta+\varepsilon^2}/\varepsilon\)`, tx`1 周あたりの歳差回数 \(\sqrt{1-2\varepsilon\cos\theta+\varepsilon^2}/\varepsilon\)`), v: fmt(F.q / eps, 1) },
        { k: T('largest flip probability', '反転確率の最大値'), v: fmt(pf, 4), tone: pf < 0.01 ? 'good' : 'warn' },
      ], pf < 0.01
        ? T('The spin stays aligned to within a few degrees: the adiabatic limit. After one turn it is back where it started, carrying a phase that remembers only the area the field enclosed.', 'スピンは数度以内でそろったままです。断熱極限です。1 周するともとの状態に戻り、磁場が囲んだ面積だけを覚えている位相を持ち帰ります。')
        : T('The field turns too fast for the spin to keep up: it lags and swings well away from the field, and the clean geometric phase is lost. Lower the ratio of turning rate to Larmor frequency.', '磁場の回転が速すぎてスピンがついていけません。遅れて磁場から大きく外れ、きれいな幾何学的位相は失われます。回転の速さとラーモア周波数の比を下げてください。'));
      const coneFn = (t) => (u, w) => { const r = u * 1.0; return [r * Math.sin(t) * Math.cos(TAU * w), r * Math.sin(t) * Math.sin(TAU * w), r * Math.cos(t)]; };
      const capFn = (t) => (u, w) => { const a = u * t, r = 1.006; return [r * Math.sin(a) * Math.cos(TAU * w), r * Math.sin(a) * Math.sin(TAU * w), r * Math.cos(a)]; };
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.92, maxH: 500, camera: [3.3, -3.9, 2.3], target: [0, 0, 0.05], fov: 31,
        label: T('3D Bloch sphere with a turning field and the spin that follows it. Drag to rotate; drag the orange knob to tilt the field.', '回る磁場とそれに従うスピンを示す 3D のブロッホ球。ドラッグで回転、オレンジのつまみで磁場を傾けられます。'),
        init(S) {
          st.flat = false; st.ph = 0;
          const TH = S.THREE;
          S.add(new TH.Mesh(new TH.SphereGeometry(1, 72, 48), S.mat('c1', { opacity: 0.1, rough: 0.2, coat: 0.6 })));
          const segs = [];
          for (let k = 1; k < 6; k++) { const a = (k * PI) / 6, z = Math.cos(a), r = Math.sin(a); for (let i = 0; i < 96; i++) segs.push([[r * Math.cos((TAU * i) / 96), r * Math.sin((TAU * i) / 96), z], [r * Math.cos((TAU * (i + 1)) / 96), r * Math.sin((TAU * (i + 1)) / 96), z]]); }
          for (let k = 0; k < 6; k++) { const p = (k * PI) / 6; for (let i = 0; i < 48; i++) { const a = (TAU * i) / 96, b = (TAU * (i + 1)) / 96; segs.push([[Math.sin(a) * Math.cos(p), Math.sin(a) * Math.sin(p), Math.cos(a)], [Math.sin(b) * Math.cos(p), Math.sin(b) * Math.sin(p), Math.cos(b)]]); } }
          S.lines(segs, { c: 'muted', opacity: 0.28, w: 1 });
          S.arrow([0, 0, -1.35], [0, 0, 2.85], { c: 'muted', r: 0.01, noShadow: true });
          S.label('z', [0, 0, 1.6], { math: true, c: 'muted' });
          st.cap = S.surface(capFn(th), { u: [0, 1], v: [0, 1], nu: 28, nv: 96, c: 'c3', opacity: 0.42, rough: 0.5 });
          st.cone = S.surface(coneFn(th), { u: [0, 1], v: [0, 1], nu: 2, nv: 96, c: 'c2', opacity: 0.1, rough: 0.6 });
          st.rim = S.tube(L.sample(0, 1, 97, (w) => coneFn(th)(1, w)), { r: 0.008, c: 'c2', closed: true });
          st.path = S.tube(st.track, { r: 0.011, c: 'c1' });
          st.fA = S.arrow([0, 0, 0], fieldAt(th, 0).map((x) => x * 1.25), { c: 'c2', r: 0.028 });
          st.sA = S.arrow([0, 0, 0], st.track[0], { c: 'hl', r: 0.032, glow: 0.2 });
          st.knob = S.handle(fieldAt(th, 0).map((x) => x * 1.25), { c: 'c2', r: 0.075, sphere: [[0, 0, 0], 1.25], onDrag: (q) => { const t = clamp(Math.round(Math.acos(clamp(q.z / q.length(), -1, 1)) / DEG), 5, 175); ctx.set('theta', t); const p = fieldAt(t * DEG, st.ph); return p.map((x) => x * 1.25); } });
          st.lOm = S.label(tx`\(\Omega\)`, [0, 0, 1.1], { c: 'c3' });
          st.lB = S.label(tx`\(\mathbf n\)`, [0, 0, 0], { c: 'c2' });
          S.animate((dt) => {
            if (S.reduced()) return false;
            st.ph = (st.ph + Math.min(dt, 0.05) / 9) % 1;
            st.pose?.(); return true;
          });
          S.settle(3000);
        },
        update(S) {
          const t = st.th;
          st.cap.update(capFn(t)); st.cone.update(coneFn(t)); st.rim.update(L.sample(0, 1, 97, (w) => coneFn(t)(1, w))); st.path.update(st.track);
          st.lOm.set([0.0, 0.0, 1.12]);
          st.pose = () => {
            const s = st.ph, n = fieldAt(t, s).map((x) => x * 1.25), Sp = spinAt(t, st.eps, s);
            st.fA.set([0, 0, 0], n); st.sA.set([0, 0, 0], Sp); st.knob.at(n); st.lB.set(n.map((x) => x * 1.08)); S.invalidate();
          };
          st.pose();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const f2 = L.fig(st.v3, { x: [-1.45, 1.45], y: [-1.45, 1.45], equal: true, axes: false, maxH: 420 });
          f2.circle(0, 0, 1, { c: 'muted', w: 1.2 });
          f2.line(st.track.map((p) => [p[0], p[2]]), { c: 'c1', w: 1.4 });
          f2.seg([0, 0], [1.25 * Math.sin(th), 1.25 * Math.cos(th)], { c: 'c2', w: 2.4 }); f2.seg([0, 0], [-1.25 * Math.sin(th), 1.25 * Math.cos(th)], { c: 'c2', w: 1.2, dash: '4 3' });
          f2.seg([-Math.sin(th), Math.cos(th)], [Math.sin(th), Math.cos(th)], { c: 'c3', w: 3 });
          f2.text(0, Math.cos(th), tx`\(\Omega\)`, { dy: -10, c: 'c3' });
        },
      });
    },
  };

  /* ================= 2. Landau levels and Hall plateaus ================= */
  const B0 = 0.3, B1 = 14;
  D['quantum-hall-plateaus'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const key = `${v.n},${v.G}`;
      if (st.key !== key) { st.key = key; st.tr = L.sample(B0, B1, 360, (B) => B).map(([B]) => hall(B, v.n, v.G)); st.rmax = Math.max(1e-12, ...st.tr.filter((h) => h.sxy >= 1.9).map((h) => h.rxx)); }
      const H = hall(v.B, v.n, v.G), tr = st.tr, kOhm = 1e-3, ymax = 16;
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`Hall resistance \(R_{xy}\) (blue) and longitudinal resistivity \(\rho_{xx}\) (orange, relative scale) of a GaAs electron sheet against magnetic field. Where \(\rho_{xx}\) vanishes, \(R_{xy}\) sits exactly on \(h/(ie^2)\), whatever the disorder; the dashed line is the classical \(B/(ne)\). Drag the gold point along the field axis.`, tx`GaAs の電子シートのホール抵抗 \(R_{xy}\)（青）と縦抵抗率 \(\rho_{xx}\)（オレンジ、相対的な目盛り）を磁場に対して描いています。\(\rho_{xx}\) が消える所では、乱れの強さによらず \(R_{xy}\) が正確に \(h/(ie^2)\) に乗ります。破線は古典的な \(B/(ne)\) です。金色の点を磁場の軸に沿ってドラッグしてください。`));
      const f = L.fig(c1, { x: [0, B1], y: [0, ymax], aspect: 0.72, maxH: 420, xlabel: T(tx`magnetic field \(B\) (T)`, tx`磁場 \(B\)（T）`), ylabel: tx`\(R_{xy}\) (k\(\Omega\))` });
      for (const i of [2, 4, 6, 8]) { const R = (RK / i) * kOhm; if (R < ymax) { f.hline(R, { c: 'muted', w: 1, dash: '3 4', layer: 'under' }); f.text(B1, R, tx`\(i=${i}\)`, { small: true, anchor: 'end', dy: -4, c: 'muted', layer: 'main' }); } }
      { const slope = (H.Rcl / H.B) * kOhm, Bend = Math.min(B1, ymax / slope); f.line([[0, 0], [Bend, slope * Bend]], { c: 'muted', w: 1.2, dash: '6 4', layer: 'under' }); }
      const runs = (pts) => { const out = []; let cur = []; for (const p of pts) { if (p[1] <= ymax) cur.push(p); else if (cur.length) { out.push(cur); cur = []; } } if (cur.length) out.push(cur); return out; };
      const gT = f.group('main');
      const draw = (Bupto) => {
        gT.replaceChildren();
        const sel = tr.filter((h) => h.B <= Bupto);
        for (const run of runs(sel.map((h) => [h.B, h.Rxy * kOhm]))) if (run.length > 1) gT.appendChild(f.line(run, { c: 'c1', w: 2.4, layer: 'main' }));
        for (const run of runs(sel.map((h) => [h.B, (0.3 * ymax * h.rxx) / st.rmax]).map(([b, y]) => [b, y > 0.42 * ymax ? ymax + 1 : y]))) if (run.length > 1) gT.appendChild(f.line(run, { c: 'c2', w: 1.8, layer: 'main' }));
      };
      draw(B1);
      f.vline(v.B, { c: 'hl', w: 1.2, dash: '4 3', layer: 'under' });
      f.handle(v.B, Math.min(ymax, H.Rxy * kOhm), { c: 'hl', axis: 'x', bounds: [B0, B1, 0, ymax], label: T('field', '磁場'), onDrag: (x) => ctx.set('B', clamp(Math.round(x / 0.05) * 0.05, 0.5, B1)) });
      L.h('p', 'lab-cap', c2, T(tx`The density of states at this field: Landau levels \(E_n=(n+\tfrac12)\hbar\omega_c\), each holding \(2eB/h\) electrons per unit area and broadened by disorder (\(g\) in units of \(10^{15}\,\mathrm{m^{-2}\,meV^{-1}}\)). Electrons fill up to the Fermi energy \(E_F\) (gold). Only the dark core of each level carries current across the sample; the tails are localized.`, tx`この磁場での状態密度です。ランダウ準位 \(E_n=(n+\tfrac12)\hbar\omega_c\) は、それぞれ単位面積あたり \(2eB/h\) 個の電子を収め、乱れによって広がっています（\(g\) の単位は \(10^{15}\,\mathrm{m^{-2}\,meV^{-1}}\)）。電子はフェルミエネルギー \(E_F\)（金色）まで詰まります。試料を横切って電流を運ぶのは各準位の濃い芯だけで、すその状態は局在しています。`));
      const Emax = Math.max(4 * H.hw, H.EF + 2.2 * H.hw + 3 * v.G), gmax = Math.max(...L.sample(0, Emax, 300, (E) => dos(E, v.B, v.G)).map((p) => p[1])) * 1.12;
      const g = L.fig(c2, { x: [0, Emax], y: [0, gmax], aspect: 0.8, maxH: 400, xlabel: T(tx`energy \(E\) (meV)`, tx`エネルギー \(E\)（meV）`), ylabel: tx`\(g(E)\)` });
      const nP = 420, dosPts = L.sample(0, Emax, nP, (E) => dos(E, v.B, v.G));
      g.area(dosPts.filter((p) => p[0] <= H.EF), { c: 'c1', fo: 0.3, base: 0 });
      const se = v.G / 4;
      for (let k = 0; (k + 0.5) * H.hw < Emax; k++) { const En = (k + 0.5) * H.hw, lo = Math.max(0, En - 1.2 * se), hi = Math.min(Emax, En + 1.2 * se); g.area(dosPts.filter((p) => p[0] >= lo && p[0] <= hi), { c: 'c4', fo: 0.55, base: 0 }); if (k < 6) g.text(En, gmax, tx`\(n=${k}\)`, { small: true, dy: 14, dx: 8, anchor: 'start', c: 'muted' }); }
      g.line(dosPts, { c: 'c1', w: 2 });
      g.vline(H.EF, { c: 'hl', w: 2 }); g.text(H.EF, gmax * 0.82, tx`\(E_F\)`, { small: true, dx: 6, anchor: 'start', c: 'hl' });
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`\(R_{xy}\); filled states`, tx`\(R_{xy}\)、詰まった状態`) }, { c: 'c2', label: T(tx`\(\rho_{xx}\) (relative)`, tx`\(\rho_{xx}\)（相対値）`) }, { c: 'c4', kind: 'fill', label: T('extended states', '広がった状態') }, { c: 'hl', label: T(tx`field cursor; \(E_F\)`, tx`磁場のカーソル、\(E_F\)`) }]);
      const i = RK / H.Rxy, onPlateau = Math.abs(i - Math.round(i)) < 1e-4 && H.rxx / st.rmax < 1e-4;
      ctx.readout([
        { k: T(tx`filling factor \(\nu=nh/(eB)\)`, tx`占有率 \(\nu=nh/(eB)\)`), v: fmt(H.nu, 3) },
        { k: T(tx`cyclotron energy \(\hbar\omega_c\)`, tx`サイクロトロンエネルギー \(\hbar\omega_c\)`), v: tx`\(${fmt(H.hw, 3)}\ \mathrm{meV}\)` },
        { k: T(tx`Fermi energy \(E_F\)`, tx`フェルミエネルギー \(E_F\)`), v: tx`\(${fmt(H.EF, 3)}\ \mathrm{meV}\)` },
        { k: T(tx`Hall resistance \(R_{xy}\)`, tx`ホール抵抗 \(R_{xy}\)`), v: tx`\(${fmt(H.Rxy * kOhm, 4)}\ \mathrm{k\Omega}\)`, tone: 'key' },
        { k: T(tx`\(h/(e^2R_{xy})\)`, tx`\(h/(e^2R_{xy})\)`), v: fmt(i, onPlateau ? 6 : 3), tone: onPlateau ? 'good' : undefined },
      ], onPlateau
        ? T(tx`The Fermi energy lies among localized states between two levels. Below it, the extended cores of ${Math.round(i) / 2} levels are full, each counted twice for the two spins, so the Hall conductance is exactly \(${Math.round(i)}\,e^2/h\) and no current is dissipated along the sample.`, tx`フェルミエネルギーは 2 つの準位の間の局在した状態の中にあります。その下では ${Math.round(i) / 2} 個の準位の広がった芯が満たされていて、2 つのスピンでそれぞれ 2 回数えるので、ホール伝導度は正確に \(${Math.round(i)}\,e^2/h\) で、試料に沿って電流が散逸することはありません。`)
        : T('The Fermi energy is passing through the extended core of a level: the Hall resistance steps to the next plateau and the longitudinal resistivity spikes.', 'フェルミエネルギーが準位の広がった芯を通り過ぎています。ホール抵抗は次のプラトーへ移り、縦抵抗率は鋭く立ち上がります。'));
      st.anim = L.animator(ctx.host, (dt, t, lab) => { const Bc = Math.min(B1, B0 + t * 2.2); draw(Bc); lab.textContent = T(`sweeping the field: ${fmt(Bc, 1)} T`, `磁場を掃引中：${fmt(Bc, 1)} T`); return Bc < B1; }, { autoplay: false, once: true, initialT: 100, playLabel: T('Sweep the field', '磁場を掃引する') });
    },
  };

  /* ================= 3. SSH chain: winding number and edge states ================= */
  D['ssh-edge-states'] = {
    render(ctx, v) {
      const st = ctx.state, w = 1, vv = v.v, N = Math.round(v.N);
      if (st.N !== N) { st.N = N; st.spec = L.sample(0, 2, 101, (x) => x).map(([x]) => [x, sshEnergies(x, w, N)]); }
      const W = winding(vv, w), Z = zak(vv, w), sol = sshStates(vv, w, N), E = sol.E, nz = E.reduce((b, e, i) => (Math.abs(e) < Math.abs(E[b]) ? i : b), 0);
      const ipos = E.findIndex((e) => e >= 0), mode = ipos >= 0 ? ipos : nz, psi = sol.vec[mode], gap = Math.abs(w - vv), Emin = Math.abs(E[mode]);
      const top = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', top), c2 = L.h('div', 'lab-col', top);
      L.h('p', 'lab-cap', c1, T(tx`The bulk Hamiltonian at each momentum is a vector \(\mathbf d(k)=(v+w\cos k,\ w\sin k)\). As \(k\) runs once round the Brillouin zone it traces a circle of radius \(w\) centered at \(v\). The winding number counts how often it goes round the origin (gold cross). Drag the center.`, tx`各運動量でのバルクのハミルトニアンは、ベクトル \(\mathbf d(k)=(v+w\cos k,\ w\sin k)\) です。\(k\) がブリルアン域を 1 周すると、中心 \(v\)、半径 \(w\) の円を描きます。巻き数は、それが原点（金色の十字）の周りを何回回るかを数えます。中心をドラッグしてください。`));
      const f = L.fig(c1, { x: [-1.25, 3.25], y: [-1.35, 1.35], equal: true, maxH: 300, xlabel: tx`\(d_x\)`, ylabel: tx`\(d_y\)` });
      f.poly(L.sample(0, TAU, 160, (k) => dvec(vv, w, k)), { c: W > 0.5 ? 'c3' : 'muted', fo: 0.14, w: 0.01, layer: 'under' });
      const loop = L.sample(-PI, PI, 200, (k) => dvec(vv, w, k));
      f.line(loop, { c: 'c1', w: 2.4 });
      for (const k of [-PI / 2, 0, PI / 2]) { const a = dvec(vv, w, k), b = dvec(vv, w, k + 0.08); f.arrow(a, b, { c: 'c1', w: 2.4 }); }
      f.seg([-0.12, 0], [0.12, 0], { c: 'hl', w: 3 }); f.seg([0, -0.12], [0, 0.12], { c: 'hl', w: 3 });
      { const k0 = 2.2, d0 = dvec(vv, w, k0); f.arrow([0, 0], d0, { c: 'c2', w: 1.8 }); f.text(d0[0], d0[1], tx`\(\mathbf d(k)\)`, { small: true, dx: 6, dy: -6, anchor: 'start', c: 'c2' }); }
      f.handle(vv, 0, { c: 'c1', axis: 'x', bounds: [0, 2, -1, 1], label: T(tx`center \(v\)`, tx`中心 \(v\)`), onDrag: (x) => ctx.set('v', clamp(Math.round(x / 0.01) * 0.01, 0, 2)) });
      L.h('p', 'lab-cap', c1, T(tx`Bulk bands \(E=\pm|\mathbf d(k)|\). The gap \(2|w-v|\) closes only at \(v=w\), the one place the winding number can change.`, tx`バルクのバンド \(E=\pm|\mathbf d(k)|\) です。ギャップ \(2|w-v|\) が閉じるのは \(v=w\) のときだけで、巻き数が変わりうるのはそこだけです。`));
      const b = L.fig(c1, { x: [-PI, PI], y: [-3.2, 3.2], aspect: 0.5, maxH: 200, piX: true, xlabel: tx`\(k\)`, ylabel: tx`\(E/w\)` });
      b.line(L.sample(-PI, PI, 160, (k) => [k, bulkE(vv, w, k)]), { c: 'c1', w: 2.2 }); b.line(L.sample(-PI, PI, 160, (k) => [k, -bulkE(vv, w, k)]), { c: 'c1', w: 2.2 });
      b.rect(-PI, -gap, TAU, 2 * gap, { c: 'hl', fill: true, fo: 0.14, nostroke: true, layer: 'under' });
      L.h('p', 'lab-cap', c2, T(tx`Energies of an open chain of \(N\) cells as \(v\) changes. For \(v<w\) two states sit at zero energy, pinned there by chiral symmetry; at \(v>w\) they are gone.`, tx`\(N\) 個のセルからなる両端の開いた鎖のエネルギーを、\(v\) を変えながら描いています。\(v<w\) では 2 つの状態がゼロエネルギーにあり、カイラル対称性によってそこに固定されています。\(v>w\) ではそれらは消えます。`));
      const s = L.fig(c2, { x: [0, 2], y: [-3.2, 3.2], aspect: 0.62, maxH: 260, xlabel: T(tx`intracell hopping \(v/w\)`, tx`セル内ホッピング \(v/w\)`), ylabel: tx`\(E/w\)` });
      for (let j = 0; j < 2 * N; j++) { const edge = j === N - 1 || j === N; s.line(st.spec.map(([x, Es]) => [x, Es[j]]), { c: edge ? 'c2' : 'c1', w: edge ? 2.4 : 1, op: edge ? 1 : 0.55 }); }
      s.vline(vv, { c: 'hl', w: 1.6, dash: '4 3' }); s.vline(1, { c: 'muted', w: 1, dash: '2 4', layer: 'under' });
      L.h('p', 'lab-cap', c2, T(tx`Probability on each site, \(|\psi_j|^2\), for the state closest to zero energy (A sites blue, B sites orange). In the topological phase it lives at the two ends, on A sites at the left and B sites at the right.`, tx`ゼロエネルギーに最も近い状態の、各サイトでの確率 \(|\psi_j|^2\) です（A サイトは青、B サイトはオレンジ）。トポロジカル相では両端にあり、左端では A サイトに、右端では B サイトにいます。`));
      const pm = Math.max(...psi.map((x) => x * x)) * 1.15 || 1, h = L.fig(c2, { x: [-0.8, 2 * N - 0.2], y: [0, pm], aspect: 0.32, maxH: 150, xlabel: T('site', 'サイト'), ylabel: tx`\(|\psi_j|^2\)`, grid: false });
      psi.forEach((x, j) => h.rect(j - 0.35, 0, 0.7, x * x, { c: j % 2 === 0 ? 'c1' : 'c2', fill: true, fo: 0.85, nostroke: true }));
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`\(\mathbf d(k)\) loop, bulk bands, A sites`, tx`\(\mathbf d(k)\) のループ、バルクのバンド、A サイト`) }, { c: 'c2', label: T('the two states nearest zero, B sites', 'ゼロに最も近い 2 つの状態、B サイト') }, { c: 'hl', label: T(tx`origin, current \(v\)`, tx`原点、現在の \(v\)`) }]);
      const topo = W > 0.5, xi = vv > 0 && vv < w ? 1 / Math.log(w / vv) : vv === 0 ? 0 : Infinity;
      ctx.readout([
        { k: T('winding number', '巻き数'), v: String(Math.round(W)), tone: 'key' },
        { k: T(tx`Zak phase of the lower band`, tx`下のバンドのザック位相`), v: topo ? tx`\(\pi\)` : '0' },
        { k: T(tx`bulk gap \(2|w-v|\)`, tx`バルクのギャップ \(2|w-v|\)`), v: tx`\(${fmt(2 * gap, 2)}\,w\)` },
        { k: T('smallest open-chain energy', '開いた鎖の最小エネルギー'), v: tx`\(${Emin < 1e-12 ? '<10^{-12}' : fmt(Emin, 4)}\,w\)`, tone: topo ? 'good' : undefined },
        { k: T(tx`edge decay length \(1/\ln(w/v)\)`, tx`端の減衰長 \(1/\ln(w/v)\)`), v: topo ? (xi === 0 ? '0' : T(`${fmt(xi, 2)} cells`, `${fmt(xi, 2)} セル`)) : T('no edge state', '端状態なし') },
      ], Math.abs(vv - w) < 0.015
        ? T(tx`At \(v=w\) the gap closes and the chain is a plain metal: this is the only point where the winding number can jump.`, tx`\(v=w\) ではギャップが閉じ、鎖はただの金属になります。巻き数が飛びうるのはこの点だけです。`)
        : topo
          ? T('The loop encircles the origin, so the winding number is 1 and the open chain carries one zero-energy state at each end. Small changes in the hoppings, even random ones, cannot remove them without closing the gap.', 'ループが原点を囲んでいるので巻き数は 1 で、開いた鎖の両端にゼロエネルギーの状態が 1 つずつあります。ホッピングを少し変えても、たとえでたらめに変えても、ギャップを閉じない限りそれらは消えません。')
          : T('The loop misses the origin: winding number 0, and the open chain has no states inside the gap. The electrons sit in dimers within each cell.', 'ループは原点を囲んでいません。巻き数は 0 で、開いた鎖のギャップの中に状態はありません。電子は各セルの中で 2 量体を作っています。'));
    },
  };
})();
