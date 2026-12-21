'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, C = 299792458;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const fmt = (x, d = 3) => { if (!Number.isFinite(x)) return '\\infty'; const a = Number(x.toFixed(d)); return a === 0 ? '0' : (a < 0 ? '-' : '') + String(Math.abs(a)); };

  /* ---------------- models (no DOM) ----------------
   * 1. A lossless line of impedance Z0 = 50 ohm and one-way delay 1, driven at x = 0 by a source of impedance Zs and
   *    terminated at x = 1 by Z_L. A pulse g launched with amplitude Z0/(Z0 + Zs) bounces between the ends, multiplied by
   *    Gamma_L at the load and Gamma_S at the source: V(x, t) = V+ sum_k (G_L G_S)^k [g(t - x - 2k) + G_L g(t - 2 + x - 2k)].
   * 2. A rectangular waveguide a x b (WR-90: 22.86 mm x 10.16 mm). TE_mn cutoff f_c = (c/2) sqrt((m/a)^2 + (n/b)^2);
   *    beta = sqrt(k^2 - k_c^2); below cutoff the field decays as exp(-alpha z), alpha = sqrt(k_c^2 - k^2).
   * 3. A rectangular cavity a x b x d: f_mnp = (c/2) sqrt((m/a)^2 + (n/b)^2 + (p/d)^2); TE_mnp needs p >= 1 and (m, n) not
   *    both 0, TM_mnp needs m, n >= 1. */
  const Z0 = 50;
  const gamma = (Z, open) => (open ? 1 : (Z - Z0) / (Z + Z0));
  const gauss = (s, w = 0.055) => Math.exp(-0.5 * (s / w) ** 2);
  const unitStep = (s) => (s >= 0 ? 1 : 0);
  function lineV(x, t, GL, GS, Vp, shape = gauss, kmax = 60) {
    let f = 0, b = 0, m = 1;
    for (let k = 0; k <= kmax; k++) { const t0 = 2 * k; if (t0 > t + 1) break; f += m * shape(t - x - t0); b += m * GL * shape(t - (2 - x) - t0); m *= GL * GS; if (Math.abs(m) < 1e-9) break; }
    return { fwd: Vp * f, bwd: Vp * b, V: Vp * (f + b) };
  }
  const launch = (Zs) => Z0 / (Z0 + Zs);

  const WR90 = { a: 22.86e-3, b: 10.16e-3 };
  const MODES = [[1, 0], [2, 0], [0, 1], [1, 1], [2, 1]];
  const cutoff = (m, n, a = WR90.a, b = WR90.b) => (C / 2) * Math.hypot(m / a, n / b);
  function guide(f, m, n, a = WR90.a, b = WR90.b) {
    const fc = cutoff(m, n, a, b), k = (TAU * f) / C, kc = (TAU * fc) / C, prop = f > fc;
    const beta = prop ? Math.sqrt(k * k - kc * kc) : 0, alpha = prop ? 0 : Math.sqrt(kc * kc - k * k);
    const r = prop ? Math.sqrt(1 - (fc / f) ** 2) : 0;
    return { fc, k, kc, prop, beta, alpha, lg: prop ? TAU / beta : Infinity, vp: prop ? C / r : Infinity, vg: C * r };
  }
  // transverse E of TE_mn at (y, z) across the guide (y along a, z along b): [Ey, Ez], unnormalized
  const teE = (m, n, y, z, a = 1, b = 1) => [(n / b) * Math.cos((m * PI * y) / a) * Math.sin((n * PI * z) / b), -(m / a) * Math.sin((m * PI * y) / a) * Math.cos((n * PI * z) / b)];

  function cavityModes(a, b, d, fmax, N = 6) {
    const out = [];
    for (let m = 0; m <= N; m++) for (let n = 0; n <= N; n++) for (let p = 0; p <= N; p++) {
      const f = (C / 2) * Math.sqrt((m / a) ** 2 + (n / b) ** 2 + (p / d) ** 2);
      if (f > fmax || f === 0) continue;
      if (p >= 1 && (m || n)) out.push({ type: 'TE', m, n, p, f });
      if (m >= 1 && n >= 1) out.push({ type: 'TM', m, n, p, f });
    }
    return out.sort((u, v) => u.f - v.f || (u.type < v.type ? -1 : 1));
  }
  const weyl = (a, b, d, f) => (8 * PI * a * b * d * f ** 3) / (3 * C ** 3) - ((a + b + d) * f) / C;
  // E field of a cavity mode at (x, y, z) inside [0,a]x[0,b]x[0,d] (standing wave, one instant)
  function cavityE(md, a, b, d, x, y, z) {
    const { m, n, p } = md, kx = (m * PI) / a, ky = (n * PI) / b, kz = (p * PI) / d;
    const cx = Math.cos(kx * x), sx = Math.sin(kx * x), cy = Math.cos(ky * y), sy = Math.sin(ky * y), cz = Math.cos(kz * z), sz = Math.sin(kz * z);
    if (md.type === 'TE') return [ky * cx * sy * sz, -kx * sx * cy * sz, 0];
    return [-kx * kz * cx * sy * sz, -ky * kz * sx * cy * sz, (kx * kx + ky * ky) * sx * sy * cz];
  }

  const M = { Z0, C, gamma, gauss, unitStep, lineV, launch, WR90, MODES, cutoff, guide, teE, cavityModes, weyl, cavityE };
  (window.LabModels = window.LabModels || {})['waveguides-transmission-lines'] = M;

  /* ================= 1. a pulse on a transmission line ================= */
  const TMAX = 6;
  D['wg-tline'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const open = Math.round(v.open) === 1, GL = gamma(v.RL, open), GS = gamma(v.RS, false), Vp = launch(v.RS);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`A 50 Ω coaxial line, one transit time long, at time \(t=${fmt(v.t, 2)}\). A pulse from the source (left) travels right; at the load (right) a fraction \(\Gamma_L=${fmt(GL, 3)}\) comes back, and at the source a fraction \(\Gamma_S=${fmt(GS, 3)}\) of that returns again. The black curve is the voltage on the line, the sum of the forward wave (blue) and the backward wave (orange). Press Play to run the pulse up to this moment.`, tx`特性インピーダンス 50 Ω、伝搬時間 1 の同軸線路の、時刻 \(t=${fmt(v.t, 2)}\) の様子です。電源（左）からのパルスは右へ進み、負荷（右）でその \(\Gamma_L=${fmt(GL, 3)}\) 倍が戻り、電源ではさらにその \(\Gamma_S=${fmt(GS, 3)}\) 倍が再び戻ります。黒い曲線は線路上の電圧で、前進波（青）と後退波（橙）の和です。再生すると、この瞬間までパルスが進みます。`));
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The whole history at once: voltage along the line (across) against time (up), warm for positive and cool for negative. Each bounce is a diagonal of slope one, the lattice diagram engineers draw by hand. Drag the gold line to choose the moment shown on the left.`, tx`全体の履歴を一度に示しています。横が線路上の位置、縦が時間で、電圧が正なら暖色、負なら寒色です。反射のたびに傾き 1 の斜めの線が現れ、技術者が手で描く格子図になります。金色の線をドラッグすると、左に示す時刻を選べます。`));
      const yr = Math.max(0.6, Vp * (1 + Math.abs(GL)) * 1.15);
      const f = L.fig(c1, { x: [-0.12, 1.12], y: [-yr, yr], aspect: 0.62, maxH: 330, xlabel: T(tx`position \(x/\ell\)`, tx`位置 \(x/\ell\)`), ylabel: T(tx`\(V/V_s\)`, tx`\(V/V_s\)`) });
      f.hline(0, { c: 'muted', w: 1 });
      f.rect(-0.12, -0.18 * yr, 0.1, 0.36 * yr, { c: 'ink', fill: true, fo: 0.08 }); f.text(-0.12, 0.18 * yr, T('source', '電源'), { anchor: 'start', dy: -6, small: true, layer: 'main' });
      f.rect(1.02, -0.18 * yr, 0.1, 0.36 * yr, { c: 'ink', fill: true, fo: 0.08 }); f.text(1.12, 0.18 * yr, open ? T('open', '開放') : `${fmt(v.RL, 0)} Ω`, { anchor: 'end', dy: -6, small: true, layer: 'main' });
      const xs = L.seq(401, (i) => i / 400);
      const draw = (t) => {
        f.clear('over');
        const vals = xs.map((x) => lineV(x, t, GL, GS, Vp));
        f.line(xs.map((x, i) => [x, vals[i].fwd]), { c: 'c1', w: 1.6, dash: '5 3', layer: 'over' });
        f.line(xs.map((x, i) => [x, vals[i].bwd]), { c: 'c2', w: 1.6, dash: '5 3', layer: 'over' });
        f.line(xs.map((x, i) => [x, vals[i].V]), { c: 'ink', w: 2.6, layer: 'over' });
      };
      // space-time picture
      const g = L.fig(c2, { x: [0, 1], y: [0, TMAX], aspect: 0.95, maxH: 380, xlabel: T(tx`position \(x/\ell\)`, tx`位置 \(x/\ell\)`), ylabel: T(tx`time \(t\) (transit times)`, tx`時間 \(t\)（伝搬時間）`) });
      g.raster((x, t) => clamp(lineV(x, t, GL, GS, Vp).V / (0.7 * Math.max(Vp, 0.2)), -1, 1), { cmap: 'div', res: 3 });
      // lattice lines
      let amp = 1; for (let k = 0; k < 4 && Math.abs(amp) > 0.01; k++) { g.seg([0, 2 * k], [1, 2 * k + 1], { c: 'ink', w: 0.8, op: 0.35, dash: '3 3' }); if (Math.abs(GL) > 0.01) g.seg([1, 2 * k + 1], [0, 2 * k + 2], { c: 'ink', w: 0.8, op: 0.35, dash: '3 3' }); amp *= GL * GS; }
      g.hline(v.t, { c: 'hl', w: 2 });
      g.handle(0.5, v.t, { c: 'hl', axis: 'y', bounds: [0, 1, 0, TMAX], label: T('time', '時刻'), onDrag: (x, y) => ctx.set('t', clamp(Math.round(y * 100) / 100, 0, TMAX)) });
      st.ah = L.h('div', '', c1);
      st.anim = L.animator(st.ah, (dt, t, lab) => { const tt = Math.min(v.t, t * 0.8); draw(tt); lab.textContent = `t = ${tt.toFixed(2)}`; return tt < v.t; }, { autoplay: false, once: true, initialT: 99, playLabel: T('Launch the pulse', 'パルスを送る') });
      L.legend(ctx.host, [{ c: 'ink', label: T('voltage on the line', '線路上の電圧') }, { c: 'c1', dash: true, label: T('forward wave', '前進波') }, { c: 'c2', dash: true, label: T('backward wave', '後退波') }, { c: 'pos', kind: 'fill', label: T('positive voltage', '正の電圧') }, { c: 'neg', kind: 'fill', label: T('negative voltage', '負の電圧') }]);
      const stepEnd = open ? 1 : v.RL / (v.RL + v.RS);
      ctx.readout([
        { k: T(tx`load reflection \(\Gamma_L=\frac{Z_L-Z_0}{Z_L+Z_0}\)`, tx`負荷での反射係数 \(\Gamma_L=\frac{Z_L-Z_0}{Z_L+Z_0}\)`), v: tx`\(${fmt(GL, 4)}\)`, tone: 'key' },
        { k: T(tx`source reflection \(\Gamma_S\)`, tx`電源での反射係数 \(\Gamma_S\)`), v: tx`\(${fmt(GS, 4)}\)` },
        { k: T(tx`launched amplitude \(Z_0/(Z_0+Z_s)\)`, tx`送り出す振幅 \(Z_0/(Z_0+Z_s)\)`), v: tx`\(${fmt(Vp, 4)}\,V_s\)` },
        { k: T('VSWR', '電圧定在波比'), v: Math.abs(GL) < 1 ? tx`\(${fmt((1 + Math.abs(GL)) / (1 - Math.abs(GL)), 3)}\)` : tx`\(\infty\)` },
        { k: T(tx`fraction of power reflected \(|\Gamma_L|^2\)`, tx`反射される電力の割合 \(|\Gamma_L|^2\)`), v: tx`\(${fmt(GL * GL, 4)}\)` },
      ], T(tx`A step would settle, after all the bounces, at \(V=V_s\,Z_L/(Z_L+Z_s)=${fmt(stepEnd, 4)}\,V_s\): the d.c. answer is the sum of a geometric series of reflections. A matched load, \(Z_L=Z_0\), absorbs everything at the first arrival.`, tx`ステップ入力なら、すべての反射のあとに \(V=V_s\,Z_L/(Z_L+Z_s)=${fmt(stepEnd, 4)}\,V_s\) に落ち着きます。直流の答えは、反射の等比級数の和なのです。整合した負荷 \(Z_L=Z_0\) は、最初の到着ですべてを吸収します。`));
    },
  };

  /* ================= 2. rectangular waveguide ================= */
  const MODENAME = ['TE_{10}', 'TE_{20}', 'TE_{01}', 'TE_{11}', 'TE_{21}'];
  const LG = 6.4, BB = WR90.b / WR90.a, NX = 44;
  const copper = (S, o = {}) => S.mat('#b87333', { metal: 0.92, rough: 0.3, coat: 0.2, ...o });
  // E-field segments of TE_mn inside the guide at phase ph; scene units: 1 = a, guide along x
  function guideField(md, f, ph) {
    const [m, n] = MODES[md], g = guide(f * 1e9, m, n), segs = [], tips = [];
    const ys = [0.1, 0.3, 0.5, 0.7, 0.9], zs = n ? [0.12, 0.5, 0.88].map((t) => t * BB) : [0.5 * BB];
    let peak = 0; for (const y of ys) for (const z of zs) peak = Math.max(peak, Math.hypot(...teE(m, n, y, z, 1, BB)));
    for (let i = 0; i <= NX; i++) {
      const x = (LG * i) / NX, xm = x * WR90.a, amp = g.prop ? Math.cos(g.beta * xm - ph) : Math.exp(-g.alpha * xm) * Math.cos(ph);
      for (const y of ys) for (const z of zs) {
        const E = teE(m, n, y, z, 1, BB), s = (0.2 * amp) / (peak || 1), ey = E[0] * s, ez = E[1] * s;
        if (Math.hypot(ey, ez) < 0.006) continue;
        segs.push([[x, y - ey / 2, z - ez / 2], [x, y + ey / 2, z + ez / 2]]); tips.push([x, y + ey / 2, z + ez / 2]);
      }
    }
    return { g, segs, tips };
  }
  D['wg-rect'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, md = Math.round(v.mode), [m, n] = MODES[md], f = v.f, g = guide(f * 1e9, m, n);
      st.cur = { md, f }; st.ph = st.ph || 0;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      L.setText(st.cap1, T(tx`A copper WR-90 waveguide, 22.86 mm by 10.16 mm inside, with the near wall and the top cut away. The orange strokes are the electric field of the \(\mathrm{${MODENAME[md]}}\) mode at one instant, ${g.prop ? 'travelling along the guide' : 'below cutoff, dying away along the guide without travelling'}. The field must vanish along every wall it runs parallel to, which is what quantizes the patterns across the guide.`, tx`内寸 22.86 mm × 10.16 mm の銅の WR-90 導波管で、手前の壁と上面を切り取っています。橙色の線は \(\mathrm{${MODENAME[md]}}\) モードのある瞬間の電場で、${g.prop ? '導波管に沿って進みます' : 'しゃ断周波数より下なので、進まずに導波管に沿って減衰していきます'}。場は平行に走る壁の上で 0 にならなければならず、それが断面での模様を量子化します。`));
      L.setText(st.cap2, T(tx`Dispersion of the guide's modes: frequency against the propagation constant \(\beta\). Each mode starts at its cutoff \(f_c\) with \(\beta=0\) and bends toward the light line \(f=c\beta/2\pi\) (dashed). Between the first two cutoffs (shaded) only \(\mathrm{TE_{10}}\) propagates. The slope of the curve is the group velocity; the line from the origin to the point is the phase velocity. Drag the gold point.`, tx`導波管のモードの分散です。周波数を伝搬定数 \(\beta\) に対して描いています。各モードはしゃ断周波数 \(f_c\) で \(\beta=0\) から始まり、光の直線 \(f=c\beta/2\pi\)（破線）に近づくように曲がります。最初の二つのしゃ断周波数の間（陰の部分）では \(\mathrm{TE_{10}}\) だけが伝わります。曲線の傾きが群速度、原点から点への直線の傾きが位相速度です。金色の点をドラッグしてください。`));
      st.g2.replaceChildren();
      const FMAX = 25, BMAX = (TAU * FMAX * 1e9) / C;
      const gr = L.fig(st.g2, { x: [0, BMAX], y: [0, FMAX], aspect: 0.85, maxH: 400, xlabel: T(tx`\(\beta\) (rad/m)`, tx`\(\beta\)（rad/m）`), ylabel: T('frequency (GHz)', '周波数（GHz）') });
      const f10 = cutoff(1, 0) / 1e9, f20 = cutoff(2, 0) / 1e9;
      gr.rect(0, f10, BMAX, f20 - f10, { c: 'c3', fill: true, fo: 0.1, nostroke: true });
      gr.line([[0, 0], [BMAX, FMAX]], { c: 'muted', dash: '5 4', w: 1.2 });
      MODES.forEach(([mm, nn], i) => {
        const fc = cutoff(mm, nn) / 1e9, kc = (TAU * fc * 1e9) / C;
        if (fc >= FMAX) return;
        gr.line(L.sample(0, BMAX, 200, (b) => [b, (C * Math.hypot(b, kc)) / TAU / 1e9]).filter((p) => p[1] <= FMAX), { c: i === md ? 'c2' : 'c1', w: i === md ? 2.8 : 1.4, op: i === md ? 1 : 0.6 });
        gr.text(0, fc, tx`\(\mathrm{${MODENAME[i]}}\)`, { anchor: 'start', dx: 6, dy: -4, small: true, c: i === md ? 'c2' : 'c1', layer: 'main' });
      });
      gr.handle(g.beta, f, { c: 'hl', axis: 'y', bounds: [0, BMAX, 4, FMAX], label: T('frequency', '周波数'), onDrag: (x, y) => ctx.set('f', clamp(Math.round(y * 20) / 20, 4, FMAX)) });
      if (g.prop) gr.seg([0, 0], [g.beta, f], { c: 'hl', w: 1, dash: '3 3' });
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c2', label: T(tx`electric field, and the chosen mode`, tx`電場と選んだモード`) }, { c: 'c1', label: T('other modes', 'ほかのモード') }, { c: 'muted', dash: true, label: T('light line', '光の直線') }, { c: 'c3', kind: 'fill', label: T('single-mode band', '単一モードの帯域') }]);
      const mm2 = (x) => `${fmt(x * 1000, 2)}\\ \\mathrm{mm}`;
      ctx.readout([
        { k: T(tx`cutoff \(f_c\)`, tx`しゃ断周波数 \(f_c\)`), v: tx`\(${fmt(g.fc / 1e9, 3)}\ \mathrm{GHz}\)`, tone: 'key' },
        { k: g.prop ? T(tx`guide wavelength \(\lambda_g=2\pi/\beta\)`, tx`管内波長 \(\lambda_g=2\pi/\beta\)`) : T(tx`decay length \(1/\alpha\)`, tx`減衰長 \(1/\alpha\)`), v: tx`\(${g.prop ? mm2(g.lg) : mm2(1 / g.alpha)}\)` },
        { k: T(tx`free-space wavelength \(\lambda_0\)`, tx`自由空間の波長 \(\lambda_0\)`), v: tx`\(${mm2(C / (f * 1e9))}\)` },
        { k: T(tx`phase velocity \(v_p/c\), group velocity \(v_g/c\)`, tx`位相速度 \(v_p/c\)、群速度 \(v_g/c\)`), v: g.prop ? tx`\(${fmt(g.vp / C, 4)},\ ${fmt(g.vg / C, 4)}\)` : T('no propagation', '伝わらない'), tone: g.prop ? 'good' : 'warn' },
      ], T(tx`\(v_pv_g=c^2\): the pattern of crests moves faster than light but carries nothing; energy travels at \(v_g<c\), as a wave bouncing between the side walls at an angle whose cosine is \(v_g/c\).`, tx`\(v_pv_g=c^2\) です。山の模様は光より速く動きますが何も運ばず、エネルギーは \(v_g<c\) で進みます。側壁の間を、余弦が \(v_g/c\) になる角度で反射しながら進む波だからです。`));

      L.view3d(ctx, v, {
        host: st.v3, aspect: ctx.host.clientWidth < 520 ? 0.85 : 0.66, maxH: 500, camera: [-1.2, -3.9, 2.9], target: [LG / 2 - 0.3, 0.5, 0.15], fov: 40,
        label: T('3D view of a rectangular waveguide cut open, with the electric field of the chosen mode inside. Drag to turn the view.', '切り開いた方形導波管と、その中の選んだモードの電場の 3D 表示。ドラッグで視点が回ります。'),
        init(S) {
          st.flat = false; st.S = S;
          const w = 0.05;
          const bot = new S.THREE.Mesh(new S.THREE.BoxGeometry(LG, 1 + 2 * w, w), copper(S)); bot.position.set(LG / 2, 0.5, -w / 2); S.add(bot);
          const back = new S.THREE.Mesh(new S.THREE.BoxGeometry(LG, w, BB + 2 * w), copper(S)); back.position.set(LG / 2, 1 + w / 2, BB / 2); S.add(back);
          
          // flange at the far end
          const fl = new S.THREE.Mesh(new S.THREE.BoxGeometry(0.06, 1.7, BB + 0.7), copper(S)); fl.position.set(LG + 0.03, 0.5, BB / 2); S.add(fl);
          st.lines = S.lines([], { c: 'c2', w: 2.2, opacity: 0.95 });
          st.tips = S.points([], { c: 'c2', r: 0.018, max: 2000 });
          S.label(tx`\(a\)`, [0, 0.5, -0.12], { c: 'muted', math: true, align: 'middle' });
          S.label(tx`\(b\)`, [0, 1.08, BB / 2], { c: 'muted', math: true });
          st.lblP = S.label('', [LG * 0.55, 0.5, BB + 0.25], { c: 'c2', align: 'middle' });
          if (!S.reduced()) { st.t0 = performance.now(); S.animate((dt) => { st.ph = (st.ph + dt * 2.2) % TAU; st.upd(S); return performance.now() - st.t0 < 12000; }); }
          st.upd = (S2) => {
            const fld = guideField(st.cur.md, st.cur.f, st.ph);
            st.lines.update(fld.segs); st.tips.update(fld.tips);
            st.lblP.set(null, fld.g.prop ? tx`\(\lambda_g=${fmt(fld.g.lg * 1000, 1)}\ \mathrm{mm}\)` : T('below cutoff', 'しゃ断'));
            S2.invalidate();
          };
        },
        update(S) { st.t0 = performance.now(); if (!S.reduced()) S.animate((dt) => { st.ph = (st.ph + dt * 2.2) % TAU; st.upd(S); return performance.now() - st.t0 < 12000; }); st.upd(S); },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const fl = L.fig(st.v3, { x: [-0.1, 1.1], y: [-0.1, BB + 0.1], equal: true, axes: false, grid: false, maxH: 300 });
          fl.rect(0, 0, 1, BB, { c: 'c2', fill: true, fo: 0.05 });
          fl.field((y, z) => (y < 0 || y > 1 || z < 0 || z > BB ? [0, 0] : teE(m, n, y, z, 1, BB)), { n: 14, c: 'c2' });
          L.h('p', 'lab-cap', st.v3, T('The cross-section of the guide, with the transverse electric field of the mode.', '導波管の断面と、モードの横方向の電場です。'));
        },
      });
    },
  };

  /* ================= 3. cavity resonator ================= */
  const FCAV = 30e9, CA = WR90.a, CB = WR90.b;
  const modeTeX = (md) => tx`\(\mathrm{${md.type}}_{${md.m}${md.n}${md.p}}\)`;
  function cavityField(md, d) {
    const du = d / CA, bu = CB / CA, nx = 7, ny = 3, nz = Math.max(3, Math.min(14, Math.round(du / 0.13) + 1)), pts = [];
    let peak = 0;
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) for (let k = 0; k < nz; k++) {
      const x = (i + 0.5) / nx, y = ((j + 0.5) / ny) * bu, z = ((k + 0.5) / nz) * du, E = cavityE(md, 1, bu, du, x, y, z);
      const e = Math.hypot(...E); peak = Math.max(peak, e); pts.push({ p: [x, y, z], E, e });
    }
    const segs = [], tips = [], sc = 0.16 / (peak || 1);
    for (const q of pts) { if (q.e < 0.04 * peak) continue; const h = q.E.map((c) => (c * sc) / 2); segs.push([[q.p[0] - h[0], q.p[1] - h[1], q.p[2] - h[2]], [q.p[0] + h[0], q.p[1] + h[1], q.p[2] + h[2]]]); tips.push([q.p[0] + h[0], q.p[1] + h[1], q.p[2] + h[2]]); }
    return { segs, tips };
  }
  D['wg-cavity'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, d = v.d / 1000, modes = cavityModes(CA, CB, d, FCAV), sel = clamp(Math.round(v.sel), 0, modes.length - 1), md = modes[sel];
      st.cur = { d, md };
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      L.setText(st.cap1, T(tx`A copper box 22.86 mm by 10.16 mm by \(d=${fmt(v.d, 1)}\) mm, a length of WR-90 guide closed at both ends, with two walls cut away and the lid drawn faint. The orange strokes are the electric field of the ${modeTeX(md)} standing wave at its peak, at \(${fmt(md.f / 1e9, 3)}\) GHz. Drag the gold handle on the lid to change the length \(d\).`, tx`22.86 mm × 10.16 mm × \(d=${fmt(v.d, 1)}\) mm の銅の箱で、WR-90 導波管の両端をふさいだものです。二つの壁を切り取り、ふたを薄く描いています。橙色の線は ${modeTeX(md)} の定在波の最大時の電場で、周波数は \(${fmt(md.f / 1e9, 3)}\) GHz です。ふたの金色のハンドルをドラッグすると長さ \(d\) が変わります。`));
      L.setText(st.cap2, T(tx`Every mode below 30 GHz as a tick on the frequency axis (blue TE, orange TM), and the number of modes below each frequency (staircase) against Weyl's law \(N(f)\approx\frac{8\pi V}{3c^3}f^3-\frac{(a+b+d)}{c}f\) (dashed), which depends only on the box's volume and edges. Drag the gold point along the axis to pick a mode.`, tx`30 GHz より下のすべてのモードを周波数軸上の目盛り（青が TE、橙が TM）で示し、各周波数より下にあるモードの数（階段）をワイルの法則 \(N(f)\approx\frac{8\pi V}{3c^3}f^3-\frac{(a+b+d)}{c}f\)（破線）と比べています。この法則は箱の体積と辺の長さだけで決まります。金色の点を軸に沿ってドラッグすると、モードを選べます。`));
      st.g2.replaceChildren();
      const Nmax = Math.max(4, modes.length + 1), gr = L.fig(st.g2, { x: [0, 30], y: [-0.12 * Nmax, Nmax], aspect: 0.8, maxH: 400, xlabel: T('frequency (GHz)', '周波数（GHz）'), ylabel: T(tx`modes below \(f\)`, tx`\(f\) より下のモードの数`) });
      const stair = [[0, 0]]; modes.forEach((q, i) => { stair.push([q.f / 1e9, i], [q.f / 1e9, i + 1]); }); stair.push([30, modes.length]);
      gr.line(stair, { c: 'ink', w: 2 });
      gr.line(L.sample(0, 30, 200, (f) => Math.max(0, weyl(CA, CB, d, f * 1e9))), { c: 'c3', w: 1.8, dash: '6 4' });
      modes.forEach((q, i) => gr.seg([q.f / 1e9, -0.1 * Nmax], [q.f / 1e9, -0.02 * Nmax], { c: i === sel ? 'hl' : q.type === 'TE' ? 'c1' : 'c2', w: i === sel ? 3 : 1.6 }));
      gr.text(md.f / 1e9, Math.min(sel + 1, Nmax * 0.9), modeTeX(md), { anchor: 'end', dx: -6, dy: -4, small: true, layer: 'main' });
      gr.handle(md.f / 1e9, -0.06 * Nmax, { c: 'hl', axis: 'x', bounds: [0, 30, -Nmax, Nmax], label: T('mode', 'モード'), onDrag: (x) => { let bi = 0, bd = Infinity; modes.forEach((q, i) => { const dd = Math.abs(q.f / 1e9 - x); if (dd < bd) { bd = dd; bi = i; } }); if (bi !== sel) ctx.set('sel', bi); } });
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'c2', label: T('electric field; TM modes', '電場、TM モード') }, { c: 'c1', label: T('TE modes', 'TE モード') }, { c: 'ink', label: T('number of modes', 'モードの数') }, { c: 'c3', dash: true, label: T("Weyl's law", 'ワイルの法則') }]);
      const wl = weyl(CA, CB, d, FCAV);
      ctx.readout([
        { k: T('mode', 'モード'), v: modeTeX(md) },
        { k: T('resonant frequency', '共振周波数'), v: tx`\(${fmt(md.f / 1e9, 4)}\ \mathrm{GHz}\)`, tone: 'key' },
        { k: T('lowest mode', '最低次のモード'), v: tx`${modeTeX(modes[0])}\(\ ${fmt(modes[0].f / 1e9, 3)}\ \mathrm{GHz}\)` },
        { k: T('modes below 30 GHz, Weyl estimate', '30 GHz より下のモードの数、ワイルの見積もり'), v: tx`\(${modes.length},\ ${fmt(wl, 1)}\)`, tone: 'good' },
      ], T(tx`\(f_{mnp}=\frac c2\sqrt{(m/a)^2+(n/b)^2+(p/d)^2}\). The modes crowd together as \(f^2\) at high frequency: in a large box they become the continuum of black-body radiation, which is where Weyl's law was first needed.`, tx`\(f_{mnp}=\frac c2\sqrt{(m/a)^2+(n/b)^2+(p/d)^2}\) です。高い周波数ではモードは \(f^2\) に比例して密集し、大きな箱では黒体放射の連続体になります。ワイルの法則が最初に必要とされたのはそこでした。`));

      const du = d / CA, bu = CB / CA;
      L.view3d(ctx, v, {
        host: st.v3, aspect: ctx.host.clientWidth < 520 ? 1.0 : 0.85, maxH: 520, camera: [3.3, -0.9, 2.1], target: [0.5, 0.22, 0.65], fov: 38,
        label: T('3D view of a rectangular cavity cut open, with the electric field of the chosen mode. Drag the gold handle to change the length; drag elsewhere to turn the view.', '切り開いた方形空洞と、選んだモードの電場の 3D 表示。金色のハンドルで長さを変え、それ以外の場所をドラッグすると視点が回ります。'),
        init(S) {
          st.flat = false;
          const THREE = S.THREE, w = 0.04;
          st.bot = new THREE.Mesh(new THREE.BoxGeometry(1 + w, bu + w, w), copper(S)); st.bot.position.set(0.5 - w / 2, bu / 2 + w / 2, -w / 2); S.add(st.bot);
          st.back = new THREE.Mesh(new THREE.BoxGeometry(1 + w, w, 1), copper(S)); S.add(st.back);
          st.left = new THREE.Mesh(new THREE.BoxGeometry(w, bu + w, 1), copper(S)); S.add(st.left);
          st.lid = new THREE.Mesh(new THREE.BoxGeometry(1 + w, bu + w, w), copper(S, { opacity: 0.3 })); S.add(st.lid);
          st.lines = S.lines([], { c: 'c2', w: 2.2, opacity: 0.95 });
          st.tips = S.points([], { c: 'c2', r: 0.016, max: 400 });
          st.la = S.label(tx`\(a\)`, [0.5, -0.06, -0.08], { c: 'muted', math: true, align: 'middle' });
          st.ld = S.label(tx`\(d\)`, [1.06, -0.04, 0.5], { c: 'muted', math: true });
          st.hdl = S.handle([0.5, 0, du], { c: 'hl', r: 0.06, plane: [[0, 1, 0], [0, 0, 0]], onDrag: (q) => { const dm = clamp(Math.round(q.z * CA * 1000 * 2) / 2, 10, 60); ctx.set('d', dm); return [0.5, 0, dm / 1000 / CA]; } });
        },
        update(S) {
          const c = st.cur, H = c.d / CA, fld = cavityField(c.md, c.d);
          st.back.scale.set(1, 1, H); st.back.position.set(0.5, bu + 0.02, H / 2);
          st.left.scale.set(1, 1, H); st.left.position.set(-0.02, bu / 2, H / 2);
          st.lid.position.set(0.5 - 0.02, bu / 2 + 0.02, H + 0.02);
          st.lines.update(fld.segs); st.tips.update(fld.tips);
          st.ld.set([1.06, -0.04, H / 2]);
          if (!S.wrap.classList.contains('is-dragging')) st.hdl.at([0.5, 0, H]);
          S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const c = st.cur, H = c.d / CA, fl = L.fig(st.v3, { x: [-0.1, 1.1], y: [-0.1, H + 0.1], equal: true, axes: false, grid: false, maxH: 380 });
          fl.rect(0, 0, 1, H, { c: 'c2', fill: true, fo: 0.05 });
          fl.field((x, z) => { if (x < 0 || x > 1 || z < 0 || z > H) return [0, 0]; const E = cavityE(c.md, 1, bu, H, x, bu / 2, z); return [E[0], E[2]]; }, { n: 12, c: 'c2' });
          fl.handle(0.5, H, { c: 'hl', axis: 'y', bounds: [0, 1, 10 / 22.86, 60 / 22.86], label: T('lid', 'ふた'), onDrag: (x, y) => ctx.set('d', clamp(Math.round(y * CA * 1000 * 2) / 2, 10, 60)) });
          L.h('p', 'lab-cap', st.v3, T('A section through the middle of the box, with the field in that plane.', '箱の中央を通る断面と、その面内の場です。'));
        },
      });
    },
  };
})();
