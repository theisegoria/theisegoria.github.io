'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const EPS0 = 8.8541878128e-12, MU0 = 1.25663706212e-6, C = 299792458, QE = 1.602176634e-19, ME = 9.1093837015e-31, HBAR = 1.054571817e-34;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const fmt = (x, d = 3) => { if (!Number.isFinite(x)) return '\\infty'; const a = Number(x.toFixed(d)); return a === 0 ? '0' : (a < 0 ? '-' : '') + String(Math.abs(a)); };
  const sci = (x, d = 2) => { if (!Number.isFinite(x)) return '\\infty'; if (x === 0) return '0'; const e = Math.floor(Math.log10(Math.abs(x))); if (e >= -2 && e <= 3) return fmt(x, Math.max(0, d + 1 - Math.max(e, 0))); return `${fmt(x / 10 ** e, d)}\\times10^{${e}}`; };

  /* ---------------- complex arithmetic, [re, im] ---------------- */
  const cx = (re, im = 0) => [re, im];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const div = (a, b) => { const m = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / m, (a[1] * b[0] - a[0] * b[1]) / m]; };
  const abs = (a) => Math.hypot(a[0], a[1]), arg = (a) => Math.atan2(a[1], a[0]);
  // principal square root with non-negative imaginary part (the decaying branch for e^{i(kz - wt)})
  const csqrt = (a) => { const r = abs(a), re = Math.sqrt(Math.max(0, (r + a[0]) / 2)), im = Math.sqrt(Math.max(0, (r - a[0]) / 2)); return a[1] < 0 ? [re, -im] : [re, im]; };

  /* ---------------- models (no DOM) ----------------
   * 1. Fresnel coefficients for a plane wave from medium n1 onto n2 at angle th. Convention: r_s = E_r/E_i for E normal to
   *    the plane of incidence; r_p with E in the plane, signed so that r_p = (n2 - n1)/(n2 + n1) = -r_s at normal incidence.
   *    Beyond the critical angle cos(th_t) is imaginary and |r| = 1.
   * 2. A Lorentz oscillator: eps(w) = 1 + wp^2/(w0^2 - w^2 - i g w), frequencies in units of w0; n + i kappa = sqrt(eps).
   * 3. A Drude metal: eps(w) = 1 - wp^2/(w (w + i g)), with wp from the free-electron density and g = eps0 wp^2/sigma0 from
   *    the d.c. conductivity. Skin depth (amplitude) delta = c/(w kappa); normal-incidence reflectance |(1 - N)/(1 + N)|^2. */
  function fresnel(n1, n2, th) {
    const ci = Math.cos(th), s = (n1 / n2) * Math.sin(th), ct = csqrt(cx(1 - s * s)), tir = s > 1;
    const a = cx(n1 * ci), b = mul(cx(n2), ct), c2 = cx(n2 * ci), d2 = mul(cx(n1), ct);
    const rs = div(sub(a, b), add(a, b)), rp = div(sub(c2, d2), add(c2, d2));
    const ts = div(cx(2 * n1 * ci), add(a, b)), tp = div(cx(2 * n1 * ci), add(c2, d2));
    const Rs = abs(rs) ** 2, Rp = abs(rp) ** 2;
    const fac = tir ? 0 : (n2 * ct[0]) / (n1 * ci);   // transmitted power per incident power
    return { rs, rp, ts, tp, Rs, Rp, Ts: fac * abs(ts) ** 2, Tp: fac * abs(tp) ** 2, tir, tht: tir ? NaN : Math.asin(Math.min(1, s)), ct };
  }
  const brewster = (n1, n2) => Math.atan(n2 / n1);
  const critical = (n1, n2) => (n1 > n2 ? Math.asin(n2 / n1) : NaN);

  function lorentzEps(w, wp, g) { return add(cx(1), div(cx(wp * wp), cx(1 - w * w, -g * w))); }
  function lorentzN(w, wp, g) { const e = lorentzEps(w, wp, g), N = csqrt(e); return { eps: e, n: N[0], k: N[1] }; }
  // steady-state response of the bound electron to E = cos wt: x = |alpha| cos(wt - phi), alpha = 1/(1 - w^2 - i g w) in units of the static response
  function oscillator(w, g) { const a = div(cx(1), cx(1 - w * w, -g * w)); return { amp: abs(a), phi: arg(a) }; }

  const METALS = [
    { key: 'cu', n: 8.47e28, sigma: 5.96e7 },
    { key: 'al', n: 18.1e28, sigma: 3.77e7 },
    { key: 'na', n: 2.65e28, sigma: 2.1e7 },
  ];
  for (const m of METALS) { m.wp = Math.sqrt((m.n * QE * QE) / (EPS0 * ME)); m.g = (EPS0 * m.wp * m.wp) / m.sigma; m.fp = m.wp / TAU; m.Ep = (HBAR * m.wp) / QE; }
  function drude(m, f) {
    const w = TAU * f, e = sub(cx(1), div(cx(m.wp * m.wp), cx(w * w, w * m.g))), N = csqrt(e);
    const r = div(sub(cx(1), N), add(cx(1), N));
    return { w, eps: e, n: N[0], k: N[1], R: abs(r) ** 2, r, delta: C / (w * N[1]), lam: C / f, deltaGood: Math.sqrt(2 / (MU0 * m.sigma * w)) };
  }

  const M = { EPS0, MU0, C, csqrt, mul, div, add, sub, abs, arg, fresnel, brewster, critical, lorentzEps, lorentzN, oscillator, METALS, drude };
  (window.LabModels = window.LabModels || {})['em-waves-in-media'] = M;

  /* ================= 1. Fresnel equations ================= */
  const LB = 2.1, LT = 1.35, LAM = 0.34, A0 = 0.3;
  const unit = (v) => { const m = Math.hypot(...v); return v.map((x) => x / m); };
  // the beams and their field oscillations, in scene units (z up, plane of incidence x-z)
  function fresnelScene(n1, n2, th, pol) {
    const F = fresnel(n1, n2, th), r = pol ? F.rp : F.rs, t = pol ? F.tp : F.ts, R = pol ? F.Rp : F.Rs, Tt = pol ? F.Tp : F.Ts;
    const di = [Math.sin(th), 0, -Math.cos(th)], dr = [Math.sin(th), 0, Math.cos(th)], dt = F.tir ? null : [Math.sin(F.tht), 0, -Math.cos(F.tht)];
    const pe = (d) => (pol ? unit([d[2], 0, -d[0]]) : [0, 1, 0]);      // p: in the plane, normal to the beam; s: along y
    const wave = (o, d, len, amp, ph, k) => L.seq(181, (i) => { const s = (len * i) / 180, e = pe(d), a = amp * Math.sin(k * s + ph); return [o[0] + s * d[0] + a * e[0], o[1] + s * d[1] + a * e[1], o[2] + s * d[2] + a * e[2]]; });
    const k1 = TAU / LAM, start = di.map((x) => -LB * x);
    return {
      F, R, T: Tt, r, t, di, dr, dt, start,
      inc: wave(start, di, LB, A0, -k1 * LB, k1),
      ref: wave([0, 0, 0], dr, LB, A0 * abs(r), arg(r), k1),
      tra: dt ? wave([0, 0, 0], dt, LT, Math.min(0.45, A0 * abs(t)), arg(t), (k1 * n2) / n1) : [],
    };
  }
  D['emw-fresnel'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, pol = Math.round(v.pol), th = v.th * DEG, n1 = v.n1, n2 = v.n2;
      st.cur = { pol, th, n1, n2, sc: fresnelScene(n1, n2, th, pol) };
      const F = st.cur.sc.F, tB = brewster(n1, n2), tC = critical(n1, n2);
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      L.setText(st.cap1, T(tx`A laser beam in a medium of index \(n_1=${fmt(n1, 2)}\) strikes a flat surface of index \(n_2=${fmt(n2, 2)}\). The thickness of each beam shows its power; the thin wave along it is its electric field, ${pol ? 'in the plane of incidence (p)' : 'perpendicular to the plane of incidence (s)'}, drawn with its true relative amplitude and phase, so a reflection that flips the field shows as a wave turned upside down. Drag the gold source to change the angle.`, tx`屈折率 \(n_1=${fmt(n1, 2)}\) の媒質を進むレーザー光が、屈折率 \(n_2=${fmt(n2, 2)}\) の平らな面に当たります。光線の太さはその強さを、それに沿った細い波は電場を表します。電場は${pol ? '入射面内（p 偏光）' : '入射面に垂直（s 偏光）'}で、本当の相対的な振幅と位相で描いているので、反射で電場が反転すると波が上下逆さまに見えます。金色の光源をドラッグすると角度が変わります。`));
      L.setText(st.cap2, T(tx`Reflectance against the angle of incidence for both polarizations. \(R_p\) falls to zero at Brewster's angle \(\theta_B=\arctan(n_2/n_1)\)${Number.isFinite(tC) ? tx`; beyond the critical angle \(\theta_c=\arcsin(n_2/n_1)\) both reflect totally` : ''}. Drag the gold point.`, tx`両方の偏光について、反射率を入射角に対して描いています。\(R_p\) はブルースター角 \(\theta_B=\arctan(n_2/n_1)\) で 0 になります${Number.isFinite(tC) ? tx`。臨界角 \(\theta_c=\arcsin(n_2/n_1)\) を超えると、どちらも全反射します` : ''}。金色の点をドラッグしてください。`));
      // ---- reflectance graph ----
      st.g2.replaceChildren();
      const g = L.fig(st.g2, { x: [0, 90], y: [0, 1.02], aspect: 0.78, maxH: 400, xlabel: T(tx`angle of incidence \(\theta_i\) (°)`, tx`入射角 \(\theta_i\)（°）`), ylabel: T('reflectance', '反射率'), ticksX: [0, 15, 30, 45, 60, 75, 90].map((a) => [a, String(a)]) });
      const curve = (k) => L.sample(0, 89.9, 360, (a) => fresnel(n1, n2, a * DEG)[k]);
      g.line(L.sample(0, 89.9, 360, (a) => { const q = fresnel(n1, n2, a * DEG); return 0.5 * (q.Rs + q.Rp); }), { c: 'muted', w: 1.4, dash: '4 4' });
      g.line(curve('Rs'), { c: 'c1', w: pol ? 1.6 : 2.8, op: pol ? 0.6 : 1 });
      g.line(curve('Rp'), { c: 'c2', w: pol ? 2.8 : 1.6, op: pol ? 1 : 0.6 });
      g.vline(tB / DEG, { c: 'c3', dash: '5 4', w: 1.4 });
      g.text(tB / DEG, 1.02, tx`\(\theta_B\)`, { c: 'c3', anchor: 'middle', dy: 14, layer: 'main' });
      if (Number.isFinite(tC)) { g.vline(tC / DEG, { c: 'c4', dash: '5 4', w: 1.4 }); g.text(tC / DEG, 0.5, tx`\(\theta_c\)`, { c: 'c4', anchor: 'start', dx: 4, layer: 'main' }); }
      const Rnow = pol ? F.Rp : F.Rs;
      g.handle(v.th, Rnow, { c: 'hl', axis: 'x', bounds: [0, 89, 0, 1], label: T('angle of incidence', '入射角'), onDrag: (x) => ctx.set('th', clamp(Math.round(x * 2) / 2, 0, 89)) });
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'hl', label: T('laser beams, thickness showing power', 'レーザー光（太さが強さ）') }, { c: 'c3', label: T('electric field', '電場') }, { c: 'c1', label: tx`\(R_s\)` }, { c: 'c2', label: tx`\(R_p\)` }, { c: 'muted', dash: true, label: T('unpolarized', '非偏光') }]);
      const r = pol ? F.rp : F.rs;
      ctx.readout([
        { k: T(tx`refraction angle \(\theta_t\)`, tx`屈折角 \(\theta_t\)`), v: F.tir ? T('none: total internal reflection', 'なし（全反射）') : tx`\(${fmt(F.tht / DEG, 2)}^\circ\)` },
        { k: tx`\(r_s,\ r_p\)`, v: F.tir ? tx`\(e^{${fmt(arg(F.rs), 3)}i},\ e^{${fmt(arg(F.rp), 3)}i}\)` : tx`\(${fmt(F.rs[0], 4)},\ ${fmt(F.rp[0], 4)}\)` },
        { k: tx`\(R_s,\ R_p\)`, v: tx`\(${fmt(F.Rs, 4)},\ ${fmt(F.Rp, 4)}\)`, tone: 'key' },
        { k: T(tx`transmitted \(T=1-R\)`, tx`透過率 \(T=1-R\)`), v: tx`\(${fmt(pol ? F.Tp : F.Ts, 4)}\)` },
        { k: T(tx`Brewster \(\theta_B\), critical \(\theta_c\)`, tx`ブルースター角 \(\theta_B\)、臨界角 \(\theta_c\)`), v: tx`\(${fmt(tB / DEG, 2)}^\circ,\ ${Number.isFinite(tC) ? fmt(tC / DEG, 2) + '^\\circ' : '\\text{none}'}\)` },
      ], F.tir
        ? T(tx`Past \(\theta_c\) all the power is reflected, but the field still reaches a fraction of a wavelength into medium 2 as an evanescent wave, and the reflected wave comes back with a phase shift (here \(${fmt(arg(r) / DEG, 1)}^\circ\)) that differs between s and p.`, tx`\(\theta_c\) を超えると光はすべて反射しますが、場は減衰波として媒質 2 に波長の何分の 1 かだけしみ込み、反射波は位相のずれ（ここでは \(${fmt(arg(r) / DEG, 1)}^\circ\)）をもって戻ります。そのずれは s と p で異なります。`)
        : T(tx`Energy is conserved: \(R+T=1\), where \(T=\frac{n_2\cos\theta_t}{n_1\cos\theta_i}|t|^2\) counts the change in beam width and speed.`, tx`エネルギーは保存され、\(R+T=1\) です。ここで \(T=\frac{n_2\cos\theta_t}{n_1\cos\theta_i}|t|^2\) は、光線の幅と速さの変化を勘定に入れたものです。`));

      L.view3d(ctx, v, {
        host: st.v3, aspect: ctx.host.clientWidth < 520 ? 0.95 : 0.78, maxH: 520, camera: [3.4, -5.0, 2.3], target: [0.1, 0, 0.1], fov: 34,
        label: T('3D view of a laser beam reflecting from and refracting into a block, with its electric field drawn along each beam. Drag the gold source to change the angle; drag elsewhere to turn the view.', 'ブロックで反射・屈折するレーザー光と、それぞれの光線に沿った電場の 3D 表示。金色の光源で角度を変え、それ以外の場所をドラッグすると視点が回ります。'),
        init(S) {
          st.flat = false; st.S = S;
          st.lower = S.box([4.6, 2.3, 1.55], [0, 0, -0.78], { c: '#d6e9f2', opacity: 0.3, rough: 0.08, coat: 0.9 });
          st.upper = S.box([4.6, 2.3, 1.7], [0, 0, 0.86], { c: '#d6e9f2', opacity: 0.22, rough: 0.08, coat: 0.9 });
          st.lower.castShadow = st.upper.castShadow = false;
          const nl = S.fatLines('muted', 0.8, 1.2); nl.seg([0, 0, -1.4, 0, 0, 1.6]); S.add(nl);
          st.bi = S.tube([[0, 0, 1], [0, 0, 0]], { r: 0.035, c: 'hl', glow: 0.7, opacity: 0.85 });
          st.br = S.tube([[0, 0, 0], [0, 0, 1]], { r: 0.035, c: 'hl', glow: 0.7, opacity: 0.85 });
          st.bt = S.tube([[0, 0, 0], [0, 0, -1]], { r: 0.035, c: 'hl', glow: 0.7, opacity: 0.85 });
          st.wi = S.polyline([[0, 0, 0], [0, 0, 1]], { c: 'c3', w: 2, opacity: 0.95 });
          st.wr = S.polyline([[0, 0, 0], [0, 0, 1]], { c: 'c3', w: 2, opacity: 0.95 });
          st.wt = S.polyline([[0, 0, 0], [0, 0, 1]], { c: 'c3', w: 2, opacity: 0.95 });
          st.spot = S.sphere([0, 0, 0], 0.05, { c: 'hl', glow: 0.9 });
          st.lR = S.label('', [1, 0, 1], { c: 'ink', small: true }); st.lT = S.label('', [1, 0, -1], { c: 'ink', small: true });
          st.l1 = S.label('', [-2.1, 0, 1.45], { c: 'muted', small: true }); st.l2 = S.label('', [-2.1, 0, -1.25], { c: 'muted', small: true });
          st.lTIR = S.label(T('total internal reflection', '全反射'), [0.15, 0, -0.25], { c: 'c2', small: true });
          st.hdl = S.handle([0, 0, LB], { c: 'hl', r: 0.085, plane: [[0, 1, 0], [0, 0, 0]], onDrag: (q) => {
            const a = clamp(Math.round((Math.atan2(-q.x, q.z) / DEG) * 2) / 2, 0, 89); ctx.set('th', a); return [-LB * Math.sin(a * DEG), 0, LB * Math.cos(a * DEG)];
          } });
        },
        update(S) {
          const c = st.cur, sc = c.sc, w = (p) => 0.008 + 0.024 * Math.sqrt(Math.max(0, p));
          st.upper.visible = c.n1 > 1.005; st.lower.visible = c.n2 > 1.005;
          st.upper.material.opacity = 0.12 + 0.18 * Math.min(1, c.n1 - 1); st.lower.material.opacity = 0.12 + 0.18 * Math.min(1, c.n2 - 1);
          const rebuild = (m, a, b, p) => { m.geometry.dispose(); m.geometry = new S.THREE.TubeGeometry(new S.THREE.LineCurve3(S.V(a), S.V(b)), 2, w(p), 18, false); m.visible = p > 1e-4; };
          rebuild(st.bi, sc.start, [0, 0, 0], 1);
          rebuild(st.br, [0, 0, 0], sc.dr.map((x) => LB * x), sc.R);
          if (sc.dt) rebuild(st.bt, [0, 0, 0], sc.dt.map((x) => LT * x), sc.T); else st.bt.visible = false;
          st.wi.update(sc.inc); st.wr.update(sc.ref); if (sc.tra.length) { st.wt.visible = true; st.wt.update(sc.tra); } else st.wt.visible = false;
          if (!S.wrap.classList.contains('is-dragging')) st.hdl.at(sc.start);
          st.lR.set(sc.dr.map((x) => LB * x * 0.92), tx`\(R=${fmt(sc.R, 3)}\)`);
          st.lT.set(sc.dt ? sc.dt.map((x) => LT * x * 0.92) : [0, 0, -1], sc.dt ? tx`\(T=${fmt(sc.T, 3)}\)` : ''); st.lT.show(!!sc.dt);
          st.l1.set(null, tx`\(n_1=${fmt(c.n1, 2)}\)`); st.l2.set(null, tx`\(n_2=${fmt(c.n2, 2)}\)`);
          st.lTIR.show(sc.F.tir);
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const sc = st.cur.sc, f = L.fig(st.v3, { x: [-2.4, 2.4], y: [-1.5, 2.2], equal: true, axes: false, grid: false, maxH: 420 });
          f.rect(-2.4, -1.5, 4.8, 1.5, { c: 'c1', fill: true, fo: 0.1 * Math.min(1, st.cur.n2 - 0.6), nostroke: true });
          f.seg([-2.4, 0], [2.4, 0], { c: 'ink', w: 1.2 }); f.seg([0, -1.4], [0, 2], { c: 'muted', dash: '3 3' });
          f.line(sc.inc.map((p) => [p[0], p[2]]), { c: 'c1', w: 1.4 }); f.line(sc.ref.map((p) => [p[0], p[2]]), { c: 'c1', w: 1.4 }); if (sc.tra.length) f.line(sc.tra.map((p) => [p[0], p[2]]), { c: 'c1', w: 1.4 });
          f.arrow(sc.start.filter((_, i) => i !== 1), [0, 0], { c: 'hl', w: 3 }); f.arrow([0, 0], [LB * sc.dr[0], LB * sc.dr[2]], { c: 'hl', w: 1 + 3 * sc.R });
          if (sc.dt) f.arrow([0, 0], [LT * sc.dt[0], LT * sc.dt[2]], { c: 'hl', w: 1 + 3 * sc.T });
          f.handle(sc.start[0], sc.start[2], { c: 'hl', label: T('source', '光源'), onDrag: (x, y) => ctx.set('th', clamp(Math.round((Math.atan2(-x, y) / DEG) * 2) / 2, 0, 89)) });
          L.h('p', 'lab-cap', st.v3, T('The plane of incidence, seen face on, with the field oscillations drawn in it.', '入射面を正面から見た図で、電場の振動をその中に描いています。'));
        },
      });
    },
  };

  /* ================= 2. Lorentz oscillator ================= */
  D['emw-lorentz'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const w = v.w, g = v.g, wp = v.wp, here = lorentzN(w, wp, g), osc = oscillator(w, g), wL = Math.sqrt(1 + wp * wp);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The refractive index \(n\) and the extinction coefficient \(\kappa\) of a medium of bound electrons with one resonance at \(\omega_0\). Below it \(n>1\) and rises with frequency (normal dispersion); through the resonance \(n\) falls (anomalous dispersion, shaded) while \(\kappa\) peaks and the medium absorbs; between \(\omega_0\) and \(\omega_L=\sqrt{\omega_0^2+\omega_p^2}\) the real permittivity is negative and the medium reflects. Drag the gold point.`, tx`共鳴 \(\omega_0\) を一つもつ束縛電子の媒質の、屈折率 \(n\) と消衰係数 \(\kappa\) です。共鳴より下では \(n>1\) で、周波数とともに増えます（正常分散）。共鳴を通るところでは \(n\) が減り（異常分散、陰の部分）、\(\kappa\) が山になって媒質は吸収します。\(\omega_0\) と \(\omega_L=\sqrt{\omega_0^2+\omega_p^2}\) の間では誘電率の実部が負になり、媒質は反射します。金色の点をドラッグしてください。`));
      L.setText(L.h('p', 'lab-cap', c2), T(tx`One bound electron driven by the light's field \(E=E_0\cos\omega t\). Its dipole moment \(p=-ex\) oscillates at the driving frequency but lags behind the field by \(\phi\): almost in step well below resonance, a quarter cycle behind at \(\omega_0\), and half a cycle behind (opposite) above it. Both traces are scaled to the same height; the readout gives the true amplitude. Press Play to run three cycles.`, tx`光の場 \(E=E_0\cos\omega t\) に駆動される一つの束縛電子です。その双極子モーメント \(p=-ex\) は駆動の周波数で振動しますが、場より \(\phi\) だけ遅れます。共鳴よりずっと下ではほぼそろい、\(\omega_0\) では 4 分の 1 周期遅れ、その上では半周期遅れ（逆向き）になります。二つの波形は同じ高さにそろえて描き、本当の振幅は読み取り欄に示します。再生すると 3 周期動きます。`));
      // ---- n and kappa ----
      const W1 = 2.4, pts = L.seq(481, (i) => (W1 * i) / 480).map((x) => ({ x, ...lorentzN(Math.max(1e-6, x), wp, g) }));
      let hi = 0, lo = 0; for (const p of pts) { hi = Math.max(hi, p.n, p.k); lo = Math.min(lo, p.n); }
      hi = Math.min(hi, 8) * 1.08 + 0.1;
      const f = L.fig(c1, { x: [0, W1], y: [lo, hi], aspect: 0.75, maxH: 400, xlabel: T(tx`frequency \(\omega/\omega_0\)`, tx`周波数 \(\omega/\omega_0\)`), ylabel: tx`\(n,\ \kappa\)` });
      let a0 = null; for (let i = 1; i < pts.length; i++) { const dec = pts[i].n < pts[i - 1].n; if (dec && a0 === null) a0 = pts[i - 1].x; if (!dec && a0 !== null) { f.rect(a0, lo, pts[i].x - a0, hi - lo, { c: 'c4', fill: true, fo: 0.1, nostroke: true }); a0 = null; } }
      f.hline(1, { c: 'muted', w: 1, dash: '2 4' });
      f.vline(1, { c: 'muted', w: 1.2, dash: '4 4' }); f.text(1, hi, tx`\(\omega_0\)`, { anchor: 'start', dx: 4, dy: 14, c: 'muted', layer: 'main' });
      if (wL < W1) { f.vline(wL, { c: 'c3', w: 1.2, dash: '4 4' }); f.text(wL, hi, tx`\(\omega_L\)`, { anchor: 'start', dx: 4, dy: 14, c: 'c3', layer: 'main' }); }
      const clipY = (y) => Math.min(y, hi);
      f.line(pts.map((p) => [p.x, clipY(p.n)]), { c: 'c1', w: 2.6 });
      f.line(pts.map((p) => [p.x, clipY(p.k)]), { c: 'c2', w: 2.4 });
      f.handle(w, clipY(here.n), { c: 'hl', axis: 'x', bounds: [0.2, 2.2, lo, hi], label: T('frequency', '周波数'), onDrag: (x) => ctx.set('w', clamp(Math.round(x * 100) / 100, 0.2, 2.2)) });
      f.dot(w, clipY(here.k), { c: 'hl', r: 4, layer: 'main' });
      L.legend(c1, [{ c: 'c1', label: T(tx`index \(n\)`, tx`屈折率 \(n\)`) }, { c: 'c2', label: T(tx`extinction \(\kappa\)`, tx`消衰係数 \(\kappa\)`) }, { c: 'c4', kind: 'fill', label: T('anomalous dispersion', '異常分散') }]);
      // ---- the driven electron ----
      const atom = L.fig(c2, { x: [-1.7, 1.7], y: [-0.55, 0.55], equal: true, axes: false, grid: false, maxH: 130 });
      const tr = L.fig(c2, { x: [0, 3], y: [-1.3, 1.3], aspect: 0.55, maxH: 270, xlabel: T(tx`time \(t\) (periods of the light)`, tx`時間 \(t\)（光の周期）`), ylabel: '', ticksY: [[-1, '−1'], [0, '0'], [1, '1']] });
      tr.hline(0, { c: 'muted', w: 1 });
      const Et = (t) => Math.cos(TAU * t), Xt = (t) => Math.cos(TAU * t - osc.phi);
      tr.line(L.sample(0, 3, 400, Et), { c: 'c3', w: 2.2 });
      tr.line(L.sample(0, 3, 400, Xt), { c: 'c1', w: 2.2 });
      atom.seg([-1.6, -0.32], [-1.6, 0.08], { c: 'ink', w: 3 });
      atom.seg([0, -0.3], [0, 0.06], { c: 'muted', w: 1, dash: '2 3' });
      atom.text(0, -0.3, T('equilibrium', 'つり合いの位置'), { anchor: 'middle', dy: 12, c: 'muted', small: true, layer: 'main' });
      st.ah = L.h('div', '', c2);
      const frame = (t) => {
        atom.clear('over'); tr.clear('over');
        const xe = -0.75 * Xt(t), e = Et(t);
        const zig = L.seq(41, (i) => { const s = i / 40, x = -1.6 + s * (xe - 0.07 + 1.6), y = -0.12 + (i > 2 && i < 38 ? 0.07 * (i % 2 ? 1 : -1) : 0); return [x, y]; });
        atom.line(zig, { c: 'muted', w: 1.4, layer: 'over' });
        atom.circle(xe, -0.12, 0.07, { c: 'c1', fill: true, fo: 1, layer: 'over' });
        atom.text(xe, -0.12, '−', { anchor: 'middle', dy: 4, c: 'plate', small: true, layer: 'over' });
        if (Math.abs(e) > 0.03) atom.arrow([-1.2 * e * 0.5, 0.36], [1.2 * e * 0.5, 0.36], { c: 'c3', w: 2.4, layer: 'over' });
        atom.text(0, 0.36, tx`\(\mathbf E\)`, { anchor: 'middle', dy: -8, c: 'c3', small: true, layer: 'over' });
        tr.vline(t, { c: 'hl', w: 1.4, layer: 'over' }); tr.dot(t, Et(t), { c: 'c3', r: 4.5, layer: 'over' }); tr.dot(t, Xt(t), { c: 'c1', r: 4.5, layer: 'over' });
      };
      st.anim = L.animator(st.ah, (dt, t, lab) => { const tt = Math.min(3, t / 2); frame(tt); lab.textContent = `t = ${tt.toFixed(2)}`; return tt < 3; }, { autoplay: false, once: true, initialT: 99, playLabel: T('Drive the electron', '電子を駆動する') });
      L.legend(c2, [{ c: 'c3', label: T(tx`field \(E(t)\)`, tx`場 \(E(t)\)`) }, { c: 'c1', label: T(tx`induced dipole \(p(t)=-ex(t)\), scaled`, tx`誘起された双極子 \(p(t)=-ex(t)\)（縮尺をそろえたもの）`) }]);
      ctx.readout([
        { k: tx`\(n,\ \kappa\)`, v: tx`\(${fmt(here.n, 4)},\ ${fmt(here.k, 4)}\)`, tone: 'key' },
        { k: tx`\(\varepsilon=\varepsilon'+i\varepsilon''\)`, v: tx`\(${fmt(here.eps[0], 4)}+${fmt(here.eps[1], 4)}\,i\)` },
        { k: T(tx`phase lag \(\phi\)`, tx`位相の遅れ \(\phi\)`), v: tx`\(${fmt(osc.phi / DEG, 1)}^\circ\)` },
        { k: T('amplitude relative to a static field', '静的な場に対する振幅'), v: tx`\(${fmt(osc.amp, 3)}\)` },
        { k: T(tx`intensity falls by \(e\) in`, tx`強度が \(1/e\) になる距離`), v: here.k > 1e-9 ? tx`\(${sci(1 / (4 * PI * here.k), 3)}\,\lambda_0\)` : '\\(\\infty\\)' },
      ], T(tx`Frequencies in units of \(\omega_0\); \(\omega_p^2=Ne^2/\varepsilon_0m\) sets the strength. With \(\omega_0\) in the ultraviolet this is why glass has \(n\approx1.5\) and slowly rising across the visible.`, tx`周波数の単位は \(\omega_0\) で、強さは \(\omega_p^2=Ne^2/\varepsilon_0m\) で決まります。\(\omega_0\) が紫外にあるとすると、これがガラスの \(n\approx1.5\) が可視域でゆっくり増えていく理由です。`));
    },
  };

  /* ================= 3. skin depth and the plasma frequency ================= */
  const MNAME = [['copper', '銅'], ['aluminium', 'アルミニウム'], ['sodium', 'ナトリウム']];
  const lenTeX = (x) => { const u = [[1e-9, 'nm'], [1e-6, '\\mu m'], [1e-3, 'mm'], [1, 'm'], [1e3, 'km']]; let k = 0; while (k < u.length - 1 && x >= 1000 * u[k][0]) k++; return `${fmt(x / u[k][0], x / u[k][0] < 10 ? 2 : 1)}\\ \\mathrm{${u[k][1]}}`; };
  const lenUnit = (x) => { const u = [[1e-9, 'nm'], [1e-6, 'μm'], [1e-3, 'mm'], [1, 'm']]; let k = 0; while (k < u.length - 1 && x >= 1000 * u[k][0]) k++; return u[k]; };
  const FTICKS = [[6, '1 MHz'], [9, '1 GHz'], [12, '1 THz'], [15, '1 PHz']], DTICKS = [[-9, '1 nm'], [-6, '1 μm'], [-3, '1 mm'], [0, '1 m']];
  D['emw-skin'] = {
    render(ctx, v) {
      const m = METALS[Math.round(v.metal)], nm = MNAME[Math.round(v.metal)], f0 = 10 ** v.lf, d = drude(m, f0), lgp = Math.log10(m.fp);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`How far a wave gets into ${nm[0]}: the skin depth \(\delta\), where the field has fallen by \(1/e\), against frequency (both axes logarithmic). At low frequency it follows the good-conductor law \(\delta=\sqrt{2/\mu_0\sigma\omega}\) (dashed); in the infrared it levels off near \(c/\omega_p\), a few tens of nanometres; above the plasma frequency \(f_p\) the metal stops screening and the wave goes through. Drag the gold point.`, tx`波が${nm[1]}にどこまで入るか、すなわち場が \(1/e\) になる表皮深さ \(\delta\) を周波数に対して描いています（両対数）。低い周波数では良導体の法則 \(\delta=\sqrt{2/\mu_0\sigma\omega}\)（破線）に従い、赤外では数十ナノメートル、\(c/\omega_p\) の近くで平らになります。プラズマ周波数 \(f_p\) を超えると金属は場を遮れなくなり、波は通り抜けます。金色の点をドラッグしてください。`));
      const X = [6, 17], lgs = L.seq(551, (i) => X[0] + ((X[1] - X[0]) * i) / 550), rows = lgs.map((x) => ({ x, ...drude(m, 10 ** x) }));
      const Y = [-9, 0];
      const f = L.fig(c1, { x: X, y: Y, aspect: 0.72, maxH: 400, xlabel: T('frequency (log scale)', '周波数（対数目盛り）'), ylabel: T(tx`skin depth \(\delta\)`, tx`表皮深さ \(\delta\)`), ticksX: FTICKS, ticksY: DTICKS });
      f.rect(Math.log10(4e14), Y[0], Math.log10(7.9e14) - Math.log10(4e14), Y[1] - Y[0], { c: 'hl', fill: true, fo: 0.12, nostroke: true });
      f.text(Math.log10(5.6e14), Y[1], T('visible', '可視光'), { anchor: 'middle', dy: 14, small: true, c: 'muted', layer: 'main' });
      f.vline(lgp, { c: 'c4', w: 1.4, dash: '5 4' }); f.text(lgp, Y[0], tx`\(f_p\)`, { anchor: 'start', dx: 4, dy: -6, c: 'c4', layer: 'main' });
      f.hline(Math.log10(C / m.wp), { c: 'muted', w: 1.2, dash: '2 4' });
      f.text(X[0], Math.log10(C / m.wp), tx`\(c/\omega_p\)`, { anchor: 'start', dx: 4, dy: -5, c: 'muted', small: true, layer: 'main' });
      const cl = (y) => clamp(y, Y[0], Y[1]);
      f.line(rows.filter((r) => r.x < lgp - 1).map((r) => [r.x, cl(Math.log10(r.deltaGood))]), { c: 'c2', w: 1.8, dash: '6 4' });
      f.line(rows.map((r) => [r.x, cl(Math.log10(r.delta))]), { c: 'c1', w: 2.6 });
      f.handle(v.lf, cl(Math.log10(d.delta)), { c: 'hl', axis: 'x', bounds: [X[0], X[1], Y[0], Y[1]], label: T('frequency', '周波数'), onDrag: (x) => ctx.set('lf', clamp(Math.round(x * 50) / 50, 6, 17)) });
      L.legend(c1, [{ c: 'c1', label: T(tx`\(\delta=c/\omega\kappa\), Drude model`, tx`ドルーデ模型の \(\delta=c/\omega\kappa\)`) }, { c: 'c2', dash: true, label: T('good-conductor law', '良導体の法則') }]);
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Reflectance at normal incidence. Below \(f_p\) the metal reflects almost everything, which is why metals shine; above it \(R\) collapses and the metal turns transparent. Below: the field inside the surface at one instant (solid) and its envelope \(e^{-z/\delta}\) (dashed), at the chosen frequency.`, tx`垂直入射での反射率です。\(f_p\) より下では金属はほとんどすべてを反射し、金属が光る理由はここにあります。それより上では \(R\) が急に下がり、金属は透明になります。下の図は、選んだ周波数での、表面の内側のある瞬間の場（実線）とその包絡線 \(e^{-z/\delta}\)（破線）です。`));
      const g = L.fig(c2, { x: X, y: [0, 1.04], aspect: 0.46, maxH: 230, xlabel: T('frequency (log scale)', '周波数（対数目盛り）'), ylabel: tx`\(R\)`, ticksX: FTICKS });
      g.rect(Math.log10(4e14), 0, Math.log10(7.9e14) - Math.log10(4e14), 1.04, { c: 'hl', fill: true, fo: 0.12, nostroke: true });
      g.vline(lgp, { c: 'c4', w: 1.4, dash: '5 4' });
      g.line(rows.map((r) => [r.x, r.R]), { c: 'c3', w: 2.4 });
      g.dot(v.lf, d.R, { c: 'hl', r: 5.5, layer: 'main' });
      const lamIn = d.lam / Math.max(d.n, 1e-12), zmax = Math.min(4 * d.delta, 3 * lamIn), [us, un] = lenUnit(zmax);
      const h = L.fig(c2, { x: [0, zmax / us], y: [-1.15, 1.15], aspect: 0.42, maxH: 210, xlabel: T(tx`depth \(z\) into the metal (${un})`, tx`金属の中への深さ \(z\)（${un}）`), ylabel: '', ticksY: [[-1, '−1'], [0, '0'], [1, '1']] });
      const kz = (TAU / d.lam) * d.n, env = (z) => Math.exp(-z / d.delta);
      h.hline(0, { c: 'muted', w: 1 });
      h.line(L.sample(0, zmax, 300, (z) => [z / us, env(z)]), { c: 'muted', w: 1.3, dash: '4 3' });
      h.line(L.sample(0, zmax, 300, (z) => [z / us, -env(z)]), { c: 'muted', w: 1.3, dash: '4 3' });
      h.line(L.sample(0, zmax, 500, (z) => [z / us, env(z) * Math.cos(kz * z)]), { c: 'c1', w: 2.2 });
      if (4 * d.delta <= zmax * 1.0001) h.vline(d.delta / us, { c: 'c2', w: 1.2, dash: '3 3' });
      L.legend(c2, [{ c: 'c3', label: T(tx`reflectance \(R\)`, tx`反射率 \(R\)`) }, { c: 'c1', label: T('field inside, one instant', '内部の場（ある瞬間）') }, { c: 'hl', kind: 'fill', label: T('visible light', '可視光') }]);
      const regime = v.lf < Math.log10(m.g / TAU) - 0.5 ? T(tx`good conductor: \(\omega\ll\gamma\)`, tx`良導体：\(\omega\ll\gamma\)`) : f0 < m.fp ? T(tx`reflecting: \(\gamma<\omega<\omega_p\)`, tx`反射：\(\gamma<\omega<\omega_p\)`) : T(tx`transparent: \(\omega>\omega_p\)`, tx`透明：\(\omega>\omega_p\)`);
      ctx.readout([
        { k: T(tx`frequency, vacuum wavelength \(\lambda_0\)`, tx`周波数、真空中の波長 \(\lambda_0\)`), v: tx`\(${sci(f0, 3)}\ \mathrm{Hz},\ ${lenTeX(d.lam)}\)` },
        { k: T(tx`skin depth \(\delta\)`, tx`表皮深さ \(\delta\)`), v: tx`\(${lenTeX(d.delta)}\)`, tone: 'key' },
        { k: T('reflectance', '反射率'), v: tx`\(R=${fmt(d.R, 4)}\)` },
        { k: tx`\(n,\ \kappa\)`, v: tx`\(${sci(d.n, 3)},\ ${sci(d.k, 3)}\)` },
        { k: T(tx`plasma frequency \(f_p\), \(\hbar\omega_p\)`, tx`プラズマ周波数 \(f_p\)、\(\hbar\omega_p\)`), v: tx`\(${sci(m.fp, 3)}\ \mathrm{Hz},\ ${fmt(m.Ep, 2)}\ \mathrm{eV}\)` },
        { k: T('regime', '領域'), v: regime, tone: 'good' },
      ], T(tx`Free-electron (Drude) model for ${nm[0]}: electron density \(${sci(m.n, 3)}\ \mathrm{m^{-3}}\), conductivity \(${sci(m.sigma, 3)}\ \mathrm{S/m}\), collision rate \(\gamma=\varepsilon_0\omega_p^2/\sigma=${sci(m.g, 3)}\ \mathrm{s^{-1}}\). Real copper and gold are coloured by interband absorption that this model leaves out.`, tx`${nm[1]}の自由電子（ドルーデ）模型です。電子密度 \(${sci(m.n, 3)}\ \mathrm{m^{-3}}\)、伝導率 \(${sci(m.sigma, 3)}\ \mathrm{S/m}\)、衝突率 \(\gamma=\varepsilon_0\omega_p^2/\sigma=${sci(m.g, 3)}\ \mathrm{s^{-1}}\) です。本物の銅や金の色はバンド間吸収によるもので、この模型には入っていません。`));
    },
  };
})();
