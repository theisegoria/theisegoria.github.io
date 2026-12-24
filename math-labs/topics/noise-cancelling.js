'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * Cancellation: noise 1 plus anti-noise -g e^{-j phi} leaves |1 - g e^{-j phi}| = sqrt(1 + g^2 - 2 g cos phi). A time
   * error tau is a phase error phi = 2 pi f tau, so a fixed delay costs more as frequency rises.
   * Feedback loop: the microphone at the ear drives the speaker through a gain K; the speaker, the air in the canal and the
   * electronics are modelled as a first-order roll-off at F1 and a pure delay tau: L(jw) = K e^{-j w tau} / (1 + j f/F1).
   * Noise at the ear is multiplied by the sensitivity S = 1/(1 + L). The loop is stable while |L| < 1 at the frequency
   * where its phase reaches -180 degrees.
   * Passive isolation of a sealed ear tip, the two active systems and A-weighting are combined in earAttenuation().
   */
  const C0 = 343, F1 = 100;
  const residual = (g, phi) => Math.sqrt(Math.max(0, 1 + g * g - 2 * g * Math.cos(phi)));
  const attDb = (g, phi) => -20 * Math.log10(Math.max(1e-9, residual(g, phi)));
  const fLimit = (tau, A) => Math.asin(Math.min(1, 10 ** (-A / 20) / 2)) / (PI * tau);       // highest f with A dB, gain exact
  const loop = (f, K, tau, f1 = F1) => { const mag = K / Math.hypot(1, f / f1), ph = -Math.atan(f / f1) - TAU * f * tau; return { re: mag * Math.cos(ph), im: mag * Math.sin(ph), mag, ph }; };
  const sens = (f, K, tau, f1 = F1) => { const l = loop(f, K, tau, f1); return 1 / Math.hypot(1 + l.re, l.im); };
  function f180(tau, f1 = F1) { let a = 1, b = 1 / (2 * tau); for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (Math.atan(m / f1) + TAU * m * tau < PI) a = m; else b = m; } return (a + b) / 2; }
  const kMax = (tau, f1 = F1) => Math.hypot(1, f180(tau, f1) / f1);
  const gainMarginDb = (K, tau, f1 = F1) => 20 * Math.log10(kMax(tau, f1) / K);
  function sensPeak(K, tau) { let best = 0, bf = 0; for (let i = 0; i <= 600; i++) { const f = 20 * 1000 ** (i / 600), s = sens(f, K, tau); if (s > best) { best = s; bf = f; } } return { f: bf, db: 20 * Math.log10(best) }; }
  const aWeight = (f) => { const f2 = f * f; return 20 * Math.log10((12194 ** 2 * f2 * f2) / ((f2 + 20.6 ** 2) * Math.sqrt((f2 + 107.7 ** 2) * (f2 + 737.9 ** 2)) * (f2 + 12194 ** 2))) + 2.0; };
  const passiveDb = (f, leak = 0) => Math.min(38, 6 * (1 - leak) + 10 * Math.log10(1 + (f / (600 * (1 + 2 * leak))) ** 2));
  const FB = { K: 8, tau: 60e-6 }, FF = { g: 1.06, tau: 60e-6, cap: 15 };
  function activeDb(f, leak = 0) {
    const fb = -20 * Math.log10(sens(f, FB.K * (1 - 0.85 * leak), FB.tau));
    const gf = (FF.g - 0.6 * leak) / Math.sqrt(1 + (f / 1500) ** 4);                                   // the anti-noise filter is band-limited
    const ff = -20 * Math.log10(residual(gf, TAU * f * FF.tau) + 10 ** (-FF.cap / 20));
    return fb + ff;
  }
  const earAttenuation = (f, leak, anc) => passiveDb(f, leak) + (anc ? activeDb(f, leak) : 0);
  const SOURCES = [
    (f) => 82 - (f > 200 ? 5.5 * Math.log2(f / 200) : 0) - (f < 50 ? 4 * Math.log2(50 / f) : 0),          // aircraft cabin: broadband rumble
    (f) => 76 - 3 * Math.abs(Math.log2(f / 125)) - (f > 2000 ? 4 * Math.log2(f / 2000) : 0),               // train: low and mid
    (f) => 62 - 7 * Math.abs(Math.log2(f / 700)),                                                          // office voices
  ];
  const BANDS = Array.from({ length: 61 }, (_, i) => 20 * 800 ** (i / 60));                                // 20 Hz to 16 kHz
  function levelA(src, leak, anc, worn = true) { let s = 0; for (const f of BANDS) s += 10 ** ((SOURCES[src](f) + aWeight(f) - (worn ? earAttenuation(f, leak, anc) : 0)) / 10); return 10 * Math.log10(s); }
  const M = { C0, F1, residual, attDb, fLimit, loop, sens, f180, kMax, gainMarginDb, sensPeak, aWeight, passiveDb, activeDb, earAttenuation, SOURCES, BANDS, levelA, FB, FF };
  (window.LabModels = window.LabModels || {})['noise-cancelling'] = M;

  const FT = [[Math.log10(20), '20'], [Math.log10(50), '50'], [2, '100'], [Math.log10(200), '200'], [Math.log10(500), '500'], [3, '1k'], [Math.log10(2000), '2k'], [Math.log10(5000), '5k'], [4, '10k']];
  const hz = (f) => (f >= 1000 ? fmt(f / 1000, f >= 10000 ? 1 : 2) + ' kHz' : fmt(f, 0) + ' Hz');

  /* ================= 1. anti-noise: how exact the copy must be ================= */
  D['anti-noise'] = {
    render(ctx, v) {
      const g = 10 ** (v.gdb / 20), tau = v.tau * 1e-6, f = 10 ** v.lf, phi = TAU * f * tau, res = residual(g, phi), att = attDb(g, phi);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c3 = L.h('div', 'lab-col', row), c2 = L.h('div', '', ctx.host);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Two cycles of a \(${fmt(f, 0)}\) Hz tone at the eardrum: the noise, the anti-noise the earbud plays (the same wave turned upside down, here ${v.gdb === 0 ? 'at exactly the right size' : fmt(Math.abs(v.gdb), 1) + ' dB too ' + (v.gdb > 0 ? 'strong' : 'weak')} and \(${v.tau}\) µs late), and what is left when the two add.`, tx`鼓膜での \(${fmt(f, 0)}\) Hz の音の 2 周期です。騒音、イヤホンが出す逆位相の音（同じ波を上下逆さにしたもので、ここでは大きさが${v.gdb === 0 ? 'ちょうど合っていて' : fmt(Math.abs(v.gdb), 1) + ' dB ' + (v.gdb > 0 ? '強すぎ' : '弱すぎ') + 'て'}、\(${v.tau}\) µs 遅れています）、そして二つを足して残る音です。`));
      const a = L.fig(c1, { x: [0, 2], y: [-1.6, 1.6], aspect: 0.62, maxH: 320, xlabel: T('time (periods)', '時間（周期）'), ylabel: T('sound pressure', '音圧') });
      a.line(L.sample(0, 2, 240, (t) => Math.sin(TAU * t)), { c: 'c2', w: 2.2 });
      a.line(L.sample(0, 2, 240, (t) => -g * Math.sin(TAU * t - phi)), { c: 'c1', w: 2.2 });
      a.area(L.sample(0, 2, 240, (t) => Math.sin(TAU * t) - g * Math.sin(TAU * t - phi)), { c: 'hl', fo: 0.25, base: 0 });
      a.line(L.sample(0, 2, 240, (t) => Math.sin(TAU * t) - g * Math.sin(TAU * t - phi)), { c: 'hl', w: 2.8 });
      L.setText(L.h('p', 'lab-cap', c3), T(tx`The same sum as arrows: length for size, direction for phase. The anti-noise, turned by \(\varphi=${fmt((phi * 180) / PI, 1)}^\circ\), is added at the tip of the noise, and the gold arrow is what is left. While it ends inside the shaded circle, the sound is quieter than the noise alone.`, tx`同じ足し算を矢印で表したものです。長さが大きさ、向きが位相です。\(\varphi=${fmt((phi * 180) / PI, 1)}^\circ\) だけ回った逆位相の音を騒音の矢印の先に足すと、金色の矢印が残る音になります。その先が色の付いた円の中にある間は、騒音だけのときより静かです。`));
      const e = [1 - g * Math.cos(phi), g * Math.sin(phi)], q = L.fig(c3, { x: [-1.42, 2.55], y: [-1.5, 1.5], equal: true, maxH: 330, axes: false, grid: false });
      q.circle(0, 0, 1, { c: 'c3', fill: 'c3', fo: 0.12, w: 1.2, dash: '4 4', layer: 'under' }); q.circle(1, 0, g, { c: 'c1', w: 1, dash: '2 5', op: 0.6, layer: 'under' });
      q.arrow([0, 0], [1, 0], { c: 'c2', w: 3 }); q.arrow([1, 0], e, { c: 'c1', w: 3 }); if (res > 0.16) q.arrow([0, 0], e, { c: 'hl', w: 3.6 }); q.dot(e[0], e[1], { c: 'hl', r: 5 }); q.dot(0, 0, { c: 'ink', r: 2.6 });
      { const n = Math.max(2, Math.round(Math.min(phi, TAU) * 24)), r = 0.42; if (phi * r > 0.05) { q.line(Array.from({ length: n + 1 }, (_, i) => { const t = PI - (Math.min(phi, TAU) * i) / n; return [1 + r * Math.cos(t), r * Math.sin(t)]; }), { c: 'ink', w: 1.3 }); const t = PI - Math.min(phi, TAU) / 2; if (phi > 0.3) q.text(1 + 0.6 * Math.cos(t), 0.6 * Math.sin(t), tx`\(\varphi\)`, { small: true, dy: 5 }); } }
      q.text(0.5, 0, T('noise', '騒音'), { small: true, dy: 18 }); q.text(-0.45, -0.7, T('quieter', '静か'), { small: true, c: 'c3' }); q.text(1.9, -1.32, T('louder', 'うるさい'), { small: true, c: 'c2' });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Cancellation against frequency for this size and timing error. A delay that is nothing at 100 Hz is a large part of a cycle at 5 kHz, where the anti-noise arrives so late that it adds to the noise instead. Drag the gold point.`, tx`この大きさと時間の誤差での、周波数に対する打ち消しの量です。100 Hz では無視できる遅れも、5 kHz では 1 周期のかなりの部分になり、逆位相の音は遅れすぎて、かえって騒音を強めます。金色の点をドラッグしてください。`));
      const b = L.fig(c2, { x: [1.5, 4], y: [-8, 50], aspect: 0.4, maxH: 340, xlabel: T('frequency (Hz)', '周波数（Hz）'), ylabel: T('noise removed (dB)', '消えた騒音（dB）'), ticksX: FT.filter((q) => q[0] >= 1.5 && !((ctx.host.clientWidth || 900) < 560 && q[0] === 4)) });
      b.rect(1.5, -8, 2.5, 8, { c: 'c2', fill: 'c2', fo: 0.1, nostroke: true, layer: 'under' });
      b.text(1.54, -4, T('louder than doing nothing', '何もしないよりうるさい'), { small: true, anchor: 'start', dy: 4 });
      b.line(L.sample(1.5, 4, 300, (x) => clamp(attDb(1, TAU * 10 ** x * tau), -20, 49)), { c: 'c3', w: 1.6, dash: '5 4' });
      b.line(L.sample(1.5, 4, 300, (x) => clamp(attDb(g, TAU * 10 ** x * tau), -20, 49)), { c: 'c1', w: 2.8 });
      b.handle(v.lf, clamp(att, -8, 49), { c: 'hl', axis: 'x', bounds: [1.5, 4, -8, 49], label: T('frequency', '周波数'), onDrag: (x) => ctx.set('lf', clamp(Math.round(x * 50) / 50, 1.5, 4)) });
      L.legend(ctx.host, [{ c: 'c2', label: T('noise', '騒音') }, { c: 'c1', label: T('anti-noise; cancellation with this error', '逆位相の音、この誤差での打ち消し') }, { c: 'hl', label: T('what is left', '残る音') }, { c: 'c3', dash: true, label: T('timing error alone', '時間の誤差だけの場合') }]);
      ctx.readout([
        { k: T('what is left', '残る音'), v: tx`\(${fmt(res * 100, 1)}\,\%\)`, tone: 'key' },
        { k: T('noise removed', '消えた騒音'), v: tx`\(${fmt(att, 1)}\ \mathrm{dB}\)`, tone: att > 0 ? 'good' : 'warn' },
        { k: T(tx`timing error as phase \(2\pi f\tau\)`, tx`時間の誤差を位相で表すと \(2\pi f\tau\)`), v: tx`\(${fmt((phi * 180) / PI, 1)}^\circ\)` },
        { k: T('20 dB is possible up to (size exact)', '20 dB 消せる上限（大きさが正確なとき）'), v: tau > 0 ? hz(fLimit(tau, 20)) : '∞' },
        { k: T('distance sound travels in that delay', 'その遅れの間に音が進む距離'), v: tx`\(${fmt(C0 * tau * 1000, 1)}\ \mathrm{mm}\)` },
      ], T('Removing 20 dB means matching the noise to within a tenth: about 1 dB in size or 6 degrees in phase. Sound crosses the 10 to 15 mm from an outer microphone to the eardrum side of the speaker in about 40 µs, and that head start is all the time the electronics have.', '20 dB 消すには、騒音と 10 分の 1 以内で一致させる必要があります。大きさで約 1 dB、位相で約 6 度です。音は、外側のマイクからスピーカーの鼓膜側までの 10 から 15 mm を約 40 µs で進みます。この先行分が、電子回路に与えられた時間のすべてです。'));
    },
  };

  /* ================= 2. the feedback loop and its limit ================= */
  D['anc-feedback'] = {
    render(ctx, v) {
      const K = 10 ** (v.kdb / 20), tau = v.tau * 1e-6, fx = f180(tau), gm = gainMarginDb(K, tau), stable = gm > 0, pk = sensPeak(K, tau), lf = Math.log10, xf = ctx.state.xf ?? 2.6, ff = 10 ** xf, Lf = loop(ff, K, tau), sf = 20 * Math.log10(sens(ff, K, tau));
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`A microphone beside the speaker hears what reaches the ear and the amplifier drives the speaker against it. Noise at the ear is divided by \(|1+L|\), where \(L\) is the gain once round the loop. Below the line the loop removes noise; above it, it adds some. Raising the gain deepens the quiet band and raises the hump beside it. Drag the gold point along the curve.`, tx`スピーカーのそばのマイクが耳に届く音を聞き、アンプがそれを打ち消す向きにスピーカーを駆動します。耳での騒音は \(|1+L|\) で割られます。\(L\) はループを一周したときの利得です。線より下ではループが騒音を減らし、上では少し増やします。利得を上げると、静かな帯域は深くなり、その隣のこぶは高くなります。金色の点を曲線に沿ってドラッグしてください。`));
      const a0 = (ctx.host.clientWidth || 900) < 560, xe = a0 ? 3.3 : 3.75;
      const a = L.fig(c1, { x: [lf(20), 4.3], y: [-40, 20], aspect: 0.954, maxH: 400, xlabel: T('frequency (Hz)', '周波数（Hz）'), ylabel: T('noise at the ear (dB)', '耳での騒音（dB）'), ticksX: a0 ? FT : [...FT, [lf(20000), '20k']] });
      a.rect(lf(20), 0, 4.3 - lf(20), 20, { c: 'c2', fill: 'c2', fo: 0.08, nostroke: true, layer: 'under' });
      a.hline(0, { c: 'ink' });
      const S = L.sample(lf(20), 4.3, 500, (x) => clamp(20 * Math.log10(sens(10 ** x, K, tau)), -40, 20));
      a.area(S.map((q) => [q[0], Math.min(0, q[1])]), { c: 'c1', fo: 0.22, base: 0 }); a.area(S.map((q) => [q[0], Math.max(0, q[1])]), { c: 'c2', fo: 0.3, base: 0 });
      a.line(S, { c: stable ? 'c1' : 'c2', w: 2.8 });
      a.vline(lf(fx), { c: 'c4', dash: '4 3' }); a.text(lf(fx), -36, T(tx`phase \(-180^\circ\)`, tx`位相 \(-180^\circ\)`), { small: true, anchor: lf(fx) > xe ? 'end' : 'start', dx: lf(fx) > xe ? -6 : 6 });
      a.handle(xf, clamp(sf, -40, 20), { c: 'hl', axis: 'x', bounds: [lf(20), 4.3, -40, 20], label: T('frequency', '周波数'), onDrag: (x) => { ctx.state.xf = x; ctx.redraw(); } });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The same loop gain as a point in the plane, moving inward along the curve as frequency rises; low frequencies lie outside the frame. Its distance from the point \(-1\), the gold line, is \(|1+L|\): outside the shaded circle the loop quiets the noise, inside it amplifies, and if the curve passes to the left of \(-1\) the earbud howls.`, tx`同じループ利得を平面上の点として描いたものです。周波数が上がるにつれて、点は曲線に沿って内側へ動きます。低い周波数は枠の外にあります。点 \(-1\) からの距離（金色の線）が \(|1+L|\) です。色を付けた円の外ではループは騒音を減らし、内側では増やします。曲線が \(-1\) の左を通ると、イヤホンは発振して鳴り出します。`));
      const b = L.fig(c2, { x: [-3.2, 4.3], y: [-4.1, 1.9], equal: true, maxH: 400, xlabel: T(tx`real part of \(L\)`, tx`\(L\) の実部`), ylabel: T('imaginary part', '虚部') }), inb = (l) => l.re > -3.2 && l.re < 4.3 && l.im > -4.1 && l.im < 1.9;
      b.circle(-1, 0, 1, { c: 'c2', fill: 'c2', fo: 0.14, w: 1 });
      b.line(L.sample(lf(20), 4.3, 900, (x) => { const l = loop(10 ** x, K, tau); return [l.re, l.im]; }), { c: stable ? 'c1' : 'c2', w: 2.6 });
      let qx = -9, qy = -9;
      for (const f of [100, 200, 500, 1000, 2000, 5000]) { const l = loop(f, K, tau); if (Math.abs(l.im - qy) < 0.32 && Math.abs(l.re - qx) < 1.2) continue; if (inb(l) && l.mag > 0.75 && Math.hypot(l.re - Lf.re, l.im - Lf.im) > 0.35) { b.dot(l.re, l.im, { c: 'c1', r: 3 }); b.text(l.re, l.im, hz(f), { small: true, anchor: 'start', dx: 8, dy: 12 }); qx = l.re; qy = l.im; } }
      { const l = loop(fx, K, tau); b.dot(l.re, l.im, { c: 'c4', r: 5 }); }
      b.seg([-1, 0], [Lf.re, Lf.im], { c: 'hl', w: 2.4 }); b.dot(-1, 0, { c: 'ink', r: 5 }); b.text(-1, 0, tx`\(-1\)`, { small: true, anchor: 'end', dx: -8, dy: 4 });
      if (inb(Lf)) b.dot(Lf.re, Lf.im, { c: 'hl', r: 7 });
      L.legend(ctx.host, [{ c: 'c1', label: T('noise at the ear; loop gain', '耳での騒音、ループ利得') }, { c: 'c2', kind: 'fill', label: T('noise made louder', '騒音が大きくなる領域') }, { c: 'c4', kind: 'dot', label: T(tx`where the phase reaches \(-180^\circ\)`, tx`位相が \(-180^\circ\) になる点`) }, { c: 'hl', kind: 'dot', label: tx`\(${fmt(ff, 0)}\) Hz` }]);
      ctx.readout([
        { k: T('quiet at low frequency', '低い周波数での静かさ'), v: tx`\(${fmt(20 * Math.log10(1 + K), 1)}\ \mathrm{dB}\)`, tone: 'key' },
        { k: T(tx`noise at \(${fmt(ff, 0)}\) Hz`, tx`\(${fmt(ff, 0)}\) Hz での騒音`), v: tx`\(${sf > 0 ? '+' : ''}${fmt(sf, 1)}\ \mathrm{dB}\)`, tone: sf > 0 ? 'warn' : undefined },
        { k: T('cancels up to about', '打ち消しが効く上限のめやす'), v: hz(Math.min(K * F1, fx)) },
        { k: T('worst amplification', '最も増える量'), v: stable ? T(tx`\(+${fmt(Math.max(0, pk.db), 1)}\ \mathrm{dB}\) at \(${fmt(pk.f, 0)}\ \mathrm{Hz}\)`, tx`\(${fmt(pk.f, 0)}\ \mathrm{Hz}\) で \(+${fmt(Math.max(0, pk.db), 1)}\ \mathrm{dB}\)`) : T('no limit', '際限なし'), tone: pk.db > 6 ? 'warn' : undefined },
        { k: T(tx`gain margin at \(${fmt(fx, 0)}\) Hz`, tx`\(${fmt(fx, 0)}\) Hz でのゲイン余裕`), v: tx`\(${fmt(gm, 1)}\ \mathrm{dB}\)`, tone: stable ? (gm > 6 ? 'good' : 'warn') : 'bad' },
        { k: T('state', '状態'), v: stable ? T('stable', '安定') : T('unstable: it howls', '不安定：発振して鳴る'), tone: stable ? 'good' : 'bad' },
      ], T('Delay sets the ceiling. Each extra microsecond brings the point where the phase is half a cycle down in frequency, where the loop gain is still large, so the gain must come down with it. This is why the feedback microphone sits within a few millimeters of the speaker, and why feedback cancels the rumble of an engine but not a voice.', '上限を決めるのは遅れです。遅れが 1 マイクロ秒増えるごとに、位相が半周期ずれる点はループ利得がまだ大きい低い周波数へ下がるので、利得も下げなければなりません。フィードバック用のマイクがスピーカーから数ミリメートル以内に置かれるのも、フィードバックがエンジンの低い音は消せても人の声は消せないのも、そのためです。'));
    },
  };

  /* ================= 3. the whole earbud (3D) ================= */
  /* A solid given by a signed distance f(x, y, z) < 0, meshed by surface nets on a grid of step h, each vertex then pulled
     onto f = 0 by Newton steps with the normal taken from the gradient. `cut` lists box faces ('y0', 'y1', 'z1') where the
     solid runs on and is sliced flat; the open edge left there is chained into loops, which cap() fills. */
  function isoSolid(TH, f, lo, hi, h, cut = [], tint, eps = 0.35, relax = 0) {
    const n = [0, 1, 2].map((a) => Math.round((hi[a] - lo[a]) / h)), N = n.map((q) => q + 3), at = (i, j, k) => (i + 1) + N[0] * ((j + 1) + N[1] * (k + 1));
    const has = [0, 1, 2].map((a) => ['xyz'[a] + '0', 'xyz'[a] + '1'].map((s) => cut.includes(s))), F = new Float32Array(N[0] * N[1] * N[2]);
    const P = (a, i) => lo[a] + clamp(i, 0, n[a]) * h, out = (a, i) => (i < 0 && !has[a][0]) || (i > n[a] && !has[a][1]);
    const Q = 4, far = Q * h * 1.15;
    for (let k0 = -1; k0 <= n[2] + 1; k0 += Q) for (let j0 = -1; j0 <= n[1] + 1; j0 += Q) for (let i0 = -1; i0 <= n[0] + 1; i0 += Q) {
      const m = f(lo[0] + (i0 + 1.5) * h, lo[1] + (j0 + 1.5) * h, lo[2] + (k0 + 1.5) * h), skip = Math.abs(m) > far;      // a block far from the surface is filled without sampling
      for (let k = k0; k < Math.min(k0 + Q, n[2] + 2); k++) for (let j = j0; j < Math.min(j0 + Q, n[1] + 2); j++) for (let i = i0; i < Math.min(i0 + Q, n[0] + 2); i++) F[at(i, j, k)] = out(0, i) || out(1, j) || out(2, k) ? h : skip ? m : f(P(0, i), P(1, j), P(2, k));
    }
    const id = new Int32Array(F.length).fill(-1), pos = [], lock = [];
    for (let k = -1; k <= n[2]; k++) for (let j = -1; j <= n[1]; j++) for (let i = -1; i <= n[0]; i++) {
      let m = 0, x = 0, y = 0, z = 0; const v = (a, b, c) => F[at(i + a, j + b, k + c)];
      for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) {
        let p = v(0, a, b), q = v(1, a, b); if (p < 0 !== q < 0) { m++; x += p / (p - q); y += a; z += b; }
        p = v(a, 0, b); q = v(a, 1, b); if (p < 0 !== q < 0) { m++; y += p / (p - q); x += a; z += b; }
        p = v(a, b, 0); q = v(a, b, 1); if (p < 0 !== q < 0) { m++; z += p / (p - q); x += a; y += b; }
      }
      if (!m) continue;
      id[at(i, j, k)] = pos.length / 3; const c = [i, j, k], g = [i + x / m, j + y / m, k + z / m]; let L0 = 0;
      for (let a = 0; a < 3; a++) { if (c[a] < 0 && has[a][0]) L0 |= 1 << a; if (c[a] >= n[a] && has[a][1]) L0 |= 1 << a; pos.push(lo[a] + clamp(g[a], 0, n[a]) * h); }
      lock.push(L0);
    }
    const nor = [], e = h * eps, grad = (x, y, z) => [f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)].map((q) => q / (2 * e));
    for (let v = 0; v < lock.length; v++) {
      const p = [pos[3 * v], pos[3 * v + 1], pos[3 * v + 2]]; let g;
      for (let s = 0; s < 3; s++) { const d = f(...p); g = grad(...p); const w = g.map((q, a) => (lock[v] & (1 << a) ? 0 : q)), l = w[0] ** 2 + w[1] ** 2 + w[2] ** 2; if (s === 2 || l < 0.02) break; const t = clamp(d / l, -h, h); for (let a = 0; a < 3; a++) p[a] = clamp(p[a] - t * w[a], lo[a], hi[a]); }
      const l = Math.hypot(...g) || 1; for (let a = 0; a < 3; a++) { pos[3 * v + a] = p[a]; nor.push(g[a] / l); }
    }
    const idx = [], quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) idx.push(a, d, c, a, c, b); else idx.push(a, b, c, a, c, d); };
    const C = (i, j, k) => (i < -1 || j < -1 || k < -1 || i > n[0] || j > n[1] || k > n[2] ? -1 : id[at(i, j, k)]);
    for (let k = -1; k <= n[2] + 1; k++) for (let j = -1; j <= n[1] + 1; j++) for (let i = -1; i <= n[0] + 1; i++) {
      const p = F[at(i, j, k)] < 0;
      if (i <= n[0] && p !== F[at(i + 1, j, k)] < 0) quad(C(i, j - 1, k - 1), C(i, j, k - 1), C(i, j, k), C(i, j - 1, k), !p);
      if (j <= n[1] && p !== F[at(i, j + 1, k)] < 0) quad(C(i - 1, j, k - 1), C(i - 1, j, k), C(i, j, k), C(i, j, k - 1), !p);
      if (k <= n[2] && p !== F[at(i, j, k + 1)] < 0) quad(C(i - 1, j - 1, k), C(i, j - 1, k), C(i, j, k), C(i - 1, j, k), !p);
    }
    // `relax` rounds of Taubin smoothing (a shrinking step, then a slightly larger growing one) take the grid's faint steps out of the silhouette; the cut edge stays put
    for (let q = 0; q < 2 * relax; q++) {
      const w = q % 2 ? -0.53 : 0.5, m = lock.length, sum = new Float32Array(3 * m), cnt = new Uint16Array(m);
      for (let t = 0; t < idx.length; t += 3) for (let s = 0; s < 3; s++) { const a = idx[t + s], b = idx[t + ((s + 1) % 3)]; for (let c = 0; c < 3; c++) { sum[3 * a + c] += pos[3 * b + c]; sum[3 * b + c] += pos[3 * a + c]; } cnt[a]++; cnt[b]++; }
      for (let v = 0; v < m; v++) if (!lock[v] && cnt[v]) for (let c = 0; c < 3; c++) pos[3 * v + c] += w * (sum[3 * v + c] / cnt[v] - pos[3 * v + c]);
    }
    if (relax) for (let v = 0; v < lock.length; v++) { const g = grad(pos[3 * v], pos[3 * v + 1], pos[3 * v + 2]), l = Math.hypot(...g) || 1; for (let c = 0; c < 3; c++) nor[3 * v + c] = g[c] / l; }
    const geo = new TH.BufferGeometry(); geo.setIndex(idx); geo.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new TH.Float32BufferAttribute(nor, 3));
    if (tint) { const c = []; for (let v = 0; v < lock.length; v++) c.push(...tint(pos[3 * v], pos[3 * v + 1], pos[3 * v + 2], nor[3 * v], nor[3 * v + 1], nor[3 * v + 2])); geo.setAttribute('color', new TH.Float32BufferAttribute(c, 3)); }
    // the open edge on the face normal to axis a, as loops of [u, w] in the other two axes
    const loops = (a) => {
      const E = new Map(), key = (p, q) => p * 1e6 + q, all = new Set(); for (let t = 0; t < idx.length; t += 3) for (let s = 0; s < 3; s++) all.add(key(idx[t + s], idx[t + ((s + 1) % 3)]));
      const on = (v) => lock[v] & (1 << a); for (const q of all) { const p1 = Math.floor(q / 1e6), p2 = q - p1 * 1e6; if (on(p1) && on(p2) && !all.has(key(p2, p1))) E.set(p1, p2); }
      const res = [], [ua, wa] = [0, 1, 2].filter((q) => q !== a), ends = new Set(E.values()), starts = [...E.keys()].sort((p, q) => ends.has(p) - ends.has(q));
      for (const s of starts) { if (!E.has(s)) continue; const loop = []; let c = s; while (E.has(c)) { loop.push(new TH.Vector2(pos[3 * c + ua], pos[3 * c + wa])); const nx = E.get(c); E.delete(c); c = nx; } if (loop.length > 5) res.push(loop); }
      return res;
    };
    return { geo, loops };
  }
  // flat faces from loops in the plane axis a = c, with uv from box [u0, u1, w0, w1]; `side` is the direction they face
  function capGeo(TH, loops, c, side = -1, uvb, a = 1) {
    const A = loops.map((l) => ({ l, s: TH.ShapeUtils.area(l) })).sort((p, q) => Math.abs(q.s) - Math.abs(p.s)), pos = [], nor = [], uv = [], idx = [], solids = [];
    const inside = (p, l) => { let r = false; for (let i = 0, j = l.length - 1; i < l.length; j = i++) if ((l[i].y > p.y) !== (l[j].y > p.y) && p.x < ((l[j].x - l[i].x) * (p.y - l[i].y)) / (l[j].y - l[i].y) + l[i].x) r = !r; return r; };
    for (const q of A) { const d = A.filter((o) => o !== q && Math.abs(o.s) > Math.abs(q.s) && inside(q.l[0], o.l)); if (d.length % 2 === 0) solids.push({ c: q.l, h: [] }); else solids.filter((o) => inside(q.l[0], o.c)).pop()?.h.push(q.l); }
    for (const s of solids) {
      const c0 = TH.ShapeUtils.isClockWise(s.c) ? s.c.slice().reverse() : s.c, hs = s.h.map((l) => (TH.ShapeUtils.isClockWise(l) ? l : l.slice().reverse())), b = pos.length / 3;
      for (const p of [c0, ...hs].flat()) { pos.push(...(a === 1 ? [p.x, c, p.y] : [p.x, p.y, c])); nor.push(...(a === 1 ? [0, side, 0] : [0, 0, side])); uv.push(uvb ? (p.x - uvb[0]) / (uvb[1] - uvb[0]) : 0, uvb ? (p.y - uvb[2]) / (uvb[3] - uvb[2]) : 0); }
      for (const t of TH.ShapeUtils.triangulateShape(c0, hs)) idx.push(b + t[0], b + t[1], b + t[2]);
    }
    const g = new TH.BufferGeometry(); g.setIndex(idx); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new TH.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); return g;
  }
  const smin = (a, b, k) => { const q = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - (q * q * k) / 4; }, smax = (a, b, k) => -smin(-a, -b, k), sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  // piecewise-smooth interpolation through (x, y) knots
  const spline = (kn) => (x) => { let i = 0; while (i < kn.length - 2 && x > kn[i + 1][0]) i++; const p = (j) => kn[clamp(j, 0, kn.length - 1)], [x1, y1] = p(i), [x2, y2] = p(i + 1), t = clamp((x - x1) / (x2 - x1), 0, 1), d = x2 - x1, m1 = i > 0 ? ((y2 - p(i - 1)[1]) / (x2 - p(i - 1)[0])) * d : y2 - y1, m2 = i < kn.length - 2 ? ((p(i + 2)[1] - y1) / (p(i + 2)[0] - x1)) * d : y2 - y1; return y1 + t * (m1 + t * (3 * (y2 - y1) - 2 * m1 - m2 + t * (m1 + m2 - 2 * (y2 - y1)))); };
  const smooth2 = (pts, closed, per = 8) => { const o = [], n = pts.length, q = (i) => pts[closed ? (i + n) % n : clamp(i, 0, n - 1)]; for (let i = 0; i < (closed ? n : n - 1); i++) for (let s = 0; s < per; s++) { const t = s / per, [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; o.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3))); } if (!closed) o.push(pts[n - 1]); return o; };

  /* The ear, in millimetres: x runs into the head from the mouth of the canal, y backwards, z up, and everything in front of
     the plane y = 0 is cut away. The canal is 25 mm long on its upper wall and 31 mm on its lower, S-shaped, 9 mm across at
     the mouth and 7 at its narrowest, and ends at an eardrum leaning 55 degrees; the auricle is 63 mm tall. */
  const EAR = (() => {
    const zc = spline([[-4, -0.8], [0, 0.2], [5, 1.3], [11, 2.1], [17, 1.5], [24, -0.2], [30, -1], [34, -1]]), rc = spline([[-3, 7], [0, 5.5], [3, 4.75], [7, 4.3], [13, 3.75], [18, 3.4], [24, 3.65], [30, 3.95], [34, 3.9]]);
    const drum = { c: [27.3, 0, -0.75], e: [5.6 / 9.77, 0, -8 / 9.77], n: [8 / 9.77, 0, 5.6 / 9.77], a: 4.95, b: 3.95, deep: 1.7 };
    return { zc, rc, drum, box: [-27, 44, -33, 38] };
  })();
  function earField() {
    const { zc, rc } = EAR, g = 0.5, y0 = -3, z0 = -34, ny = 70, nz = 146, S = ny * nz, L = new Float32Array(S), th = new Float32Array(S), dO = new Float32Array(S), dH = new Float32Array(S), lH = new Float32Array(S), rH = new Float32Array(S), G = new Float32Array(S);
    const outline = smooth2([[-7, 12], [-7.5, 22], [-2, 31], [8, 34.4], [18.5, 31.6], [25.6, 23], [27.8, 11.5], [25.6, -1], [20, -11.5], [15, -19], [9.5, -26], [3.5, -28.8], [-3.5, -27], [-6, -20], [-6, -8], [-6, 2]], true, 6);
    const helix = smooth2([[-5, 11], [-4.6, 22], [-0.2, 28.8], [8, 31.8], [17.2, 29.2], [23.2, 21.6], [25.1, 11.5], [22.9, 0], [18.4, -9.5]], false, 6), anti = smooth2([[7.5, 27], [13, 22], [17.6, 13.5], [18.6, 4], [16.4, -5], [11.5, -11.5]], false, 6), lower = smooth2([[-3, 16.4], [4, 17.4], [10, 17.6], [16, 16]], false, 5);
    const near = (pl, y, z, cl) => { let b = 1e9, u = 0; const n = pl.length; for (let i = 0; i < (cl ? n : n - 1); i++) { const [ay, az] = pl[i], [by, bz] = pl[(i + 1) % n], vy = by - ay, vz = bz - az, t = clamp(((y - ay) * vy + (z - az) * vz) / (vy * vy + vz * vz || 1), 0, 1), d = (y - ay - t * vy) ** 2 + (z - az - t * vz) ** 2; if (d < b) { b = d; u = (i + t) / (n - 1); } } return [Math.sqrt(b), u]; };
    const inP = (y, z) => { let r = false; for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) if ((outline[i][1] > z) !== (outline[j][1] > z) && y < ((outline[j][0] - outline[i][0]) * (z - outline[i][1])) / (outline[j][1] - outline[i][1]) + outline[i][0]) r = !r; return r; };
    const gs = (d, w) => Math.exp(-((d / w) ** 2)), base = (y, z) => 7.5 + 0.42 * y + 0.09 * z;
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) {
      const y = y0 + j * g, z = z0 + k * g, q = k * ny + j, o = near(outline, y, z, true)[0], [h, u] = near(helix, y, z), ah = near(anti, y, z)[0], lc = near(lower, y, z)[0];
      dO[q] = inP(y, z) ? -o : o; dH[q] = h; rH[q] = 2.2 + 0.7 * sstep(0, 0.35, u) - 0.9 * sstep(0.75, 1, u);
      const cav = 1 - sstep(0.8, 1.16, Math.hypot((y - 6.5) / 11.6, (z + 1.8) / 12)), cym = 1 - sstep(0.7, 1.2, Math.hypot((y - 8) / 10.5, (z - 11.2) / 5.2));
      let l = base(y, z) + 3.2 * gs(ah, 2.7) + 2.2 * gs(lc, 2.2) - 2.2 * gs(h - 5.4, 2) * (dO[q] < 0 ? 1 : 0) + 3.2 * gs(Math.hypot(y - 10.5, z + 13), 3.6) - 5 * Math.exp(-(((y - 0.2) / 3.6) ** 2) - ((z + 12.6) / 3.4) ** 2);
      l += (2.4 + 0.12 * y - l) * cym; l += (0.2 + 0.05 * y - l) * cav; l += 4.2 * gs(z - 7 - 0.12 * y, 1.9) * (1 - sstep(3, 13, y));
      L[q] = l; { const f = Math.min(u * (helix.length - 1), helix.length - 1.001), i = Math.floor(f), t = f - i, a = helix[i], b = helix[i + 1]; lH[q] = base(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) + 1.9; } th[q] = 4.2 + 1.9 * sstep(-13, -21, z);
    }
    for (const A of [L, L, L, L, L, dO, dO, lH, lH, lH]) { const c = A.slice(); for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) { const q = k * ny + j; A[q] = 0.25 * c[q] + 0.125 * (c[q - 1] + c[q + 1] + c[q - ny] + c[q + ny]) + 0.0625 * (c[q - ny - 1] + c[q - ny + 1] + c[q + ny - 1] + c[q + ny + 1]); } }
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) { const q = k * ny + j, a = k * ny + Math.min(j, ny - 2), b = Math.min(k, nz - 2) * ny + j; G[q] = 1 / Math.sqrt(1 + 0.8 * (((L[a + 1] - L[a]) / g) ** 2 + ((L[b + ny] - L[b]) / g) ** 2)); }
    for (let s = 0; s < 4; s++) { const c = G.slice(); for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) { const q = k * ny + j; G[q] = 0.4 * c[q] + 0.15 * (c[q - 1] + c[q + 1] + c[q - ny] + c[q + ny]); } }
    let J = 0, U = 0, W = 0; const look = (A) => { const a = A[J] + (A[J + 1] - A[J]) * U, b = A[J + ny] + (A[J + ny + 1] - A[J + ny]) * U; return a + (b - a) * W; };
    // the auricle's front skin, the sheet behind it, the head it grows from, the canal and the middle ear
    const parts = (x, y, z) => {
      const fy = clamp((y - y0) / g, 0, ny - 1.001), fz = clamp((z - z0) / g, 0, nz - 1.001), j = Math.floor(fy), k = Math.floor(fz); J = k * ny + j; U = fy - j; W = fz - k;
      const fr = (x + look(L)) * look(G), t = look(th), sheet = smax(Math.max(-fr, fr - t), look(dO), 4);
      const hel = Math.hypot(look(dH), x + look(lH)) - look(rH), head = 3.2 + 0.0042 * (z - 2) ** 2 - 2.4 * Math.exp(-((z / 12) ** 2) - (y / 15) ** 2) - x;
      const canal = Math.max(Math.hypot(y * 1.02, z - zc(x)) - rc(x), -3.5 - x, x - 31), mid = smin(Math.hypot((x - 31.9) / 4.1, (y - 3.2) / 6.5, (z + 0.4) / 7.4) * 4.1 - 4.1, Math.hypot((x - 30.4) / 4.4, (y - 3) / 5.5, (z - 8.4) / 4.3) * 4.3 - 4.3, 1.5);
      return { fr, t, sheet, hel, head, canal, mid, dO: look(dO) };
    };
    const block = (x, y, z) => { const a = Math.max(Math.abs(x - 17) - 20, 0), b = Math.max(y - 15, 0), c = Math.max(Math.abs(z - 0.5) - 18.5, 0); return Math.hypot(a, b, c) - 5; };
    const skin = (p) => smax(smin(smin(p.sheet, p.hel, 2.2), p.head, 6), -p.canal, 1.2);
    const solid = (x, y, z) => { const p = parts(x, y, z), ear = smin(p.sheet, p.hel, 2.2), head = smax(p.head, block(x, y, z), 1.6); return Math.max(smax(smin(ear, head, 6), -p.canal, 1.2), -p.mid); };
    return { parts, block, skin, solid };
  }
  // the cut face: skin over fat, elastic cartilage in the auricle and round the outer third of the canal, temporal bone beyond
  function earSection(S, E) {
    const TH = S.THREE, [x0, x1, z0, z1] = EAR.box, W = 1408, H = Math.round((W * (z1 - z0)) / (x1 - x0)), cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d'), im = g.createImageData(W, H), d = im.data, NT = 256, tile = new Float32Array(NT * NT); for (let i = 0; i < NT * NT; i++) tile[i] = S.noise.fbm3((i % NT) * 0.11, Math.floor(i / NT) * 0.11, 3.7, 4);
    const nz = (x, z, s) => { const t = (v) => { v = Math.abs(v * s * 9) % (2 * NT - 2); return v < NT ? v : 2 * NT - 2 - v; }, a = t(x + 40), b = t(z + 60), i = Math.min(NT - 2, a | 0), j = Math.min(NT - 2, b | 0), u = a - i, w = b - j, q = j * NT + i; return (tile[q] * (1 - u) + tile[q + 1] * u) * (1 - w) + (tile[q + NT] * (1 - u) + tile[q + NT + 1] * u) * w; };
    // distance to the nearest and second nearest of one jittered point per cell
    const J = new Float32Array(8192); for (let i = 0; i < 4096; i++) { J[2 * i] = 0.12 + 0.76 * ((i * 0.8191725 + 0.31 * Math.sin(i * 7.13)) % 1 + 1) % 1; J[2 * i + 1] = 0.12 + 0.76 * (((i * 0.5497005 + 0.37 * Math.cos(i * 3.7)) % 1 + 1) % 1); }
    const cell = (x, z, s, o) => { x = x / s + 50; z = z / s + 50; const ix = Math.floor(x), iz = Math.floor(z); let a = 9, b = 9, w = 0; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const h = (((ix + p) * 73 + (iz + q) * 151 + o) * 31) & 4095, dx = ix + p + J[2 * h] - x, dz = iz + q + J[2 * h + 1] - z, d = dx * dx + dz * dz; if (d < a) { b = a; a = d; w = h; } else if (d < b) b = d; } return [Math.sqrt(a), Math.sqrt(b), w / 4096]; };
    const col = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)], mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    const C = { epi: col('#a9654e'), derm: col('#e0a48b'), fat: col('#ecc987'), fat2: col('#d9a45f'), cart: col('#cfdcdc'), cart2: col('#a9bcc0'), cort: col('#f1e6cd'), trab: col('#e6d3ab'), marrow: col('#a05a45'), marrow2: col('#c4836a'), sept: col('#c98a5c'), musc: col('#a94a40'), musc2: col('#c56a5b'), muc: col('#cc7d74') };
    // fields on a 0.5 mm lattice, read back smoothly for every pixel
    const gs = 0.25, nx = Math.ceil((x1 - x0) / gs) + 2, nk = Math.ceil((z1 - z0) / gs) + 2, A = Array.from({ length: 6 }, () => new Float32Array(nx * nk));
    for (let k = 0; k < nk; k++) for (let i = 0; i < nx; i++) { const x = x0 + i * gs, z = z0 + k * gs, p = E.parts(x, 0, z), q = k * nx + i; A[0][q] = E.skin(p); A[1][q] = p.canal; A[2][q] = p.mid; A[3][q] = p.fr / p.t; A[4][q] = p.dO; A[5][q] = p.head; }
    
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const x = x0 + ((i + 0.5) / W) * (x1 - x0), z = z1 - ((j + 0.5) / H) * (z1 - z0), fx = (x - x0) / gs, fz = (z - z0) / gs, a = fx | 0, b = fz | 0, u = fx - a, w = fz - b, q = b * nx + a;
      const get = (B) => (B[q] * (1 - u) + B[q + 1] * u) * (1 - w) + (B[q + nx] * (1 - u) + B[q + nx + 1] * u) * w, sk = get(A[0]); if (sk > 0.6) continue;
      const dep = -sk, can = get(A[1]), mid = get(A[2]), fr = get(A[3]), rim = get(A[4]), hd = -get(A[5]), n1 = nz(x, z, 1), n2 = nz(x + 13, z - 7, 3.1);
      let c; { const [a1, a2, id] = cell(x + 0.6 * n1, z - 0.6 * n2, 1.5, 0); c = mix(mix(C.fat, C.fat2, 0.1 + 0.35 * id + 0.35 * a1), C.sept, 0.55 * sstep(0.16, 0.02, a2 - a1)); }
      const bone = Math.min(hd - 7.5 - 0.9 * Math.sin(z * 0.35) - (z > 11 ? (z - 11) * 0.35 : 0) + (z < -13 ? (z + 13) * 0.5 : 0), dep - 2 + 1.25 * sstep(9, 13, x)), msc = sstep(0, 0.6, Math.min(hd - 3.2, z - 9 + 0.2 * hd, 0.4 - bone, can - 3.2));
      c = mix(c, mix(C.musc, C.musc2, sstep(0.4, 0.62, nz(x * 0.35, z * 2.2, 2.4))), msc);
      if (bone > 0) {
        const wall = Math.min(bone, can - 0.5, mid - 0.15), [a1, a2, id] = cell(x + 1.2 * n1, z + 1.2 * n2, 1.25 + 0.35 * sstep(2, 7, wall), 7), cells = sstep(0.1, 0.24, a2 - a1 - 0.12 * sstep(2.6, 1, wall)) * sstep(0.12, 0.2, id), dense = sstep(32.5, 39, x + 3 * n1);
        c = mix(mix(C.trab, C.cort, 0.3 + 0.7 * n2), mix(C.marrow, C.marrow2, id), cells * (0.8 - 0.35 * a1) * (1 - dense)); c = mix(c, C.cort, 1 - sstep(0.7, 1.25, wall)); c = mix(c, mix(C.cort, C.trab, n1 * 0.5), dense * (1 - cells * 0.1));
        if (mid < 0.35) c = mix(C.muc, c, sstep(0.12, 0.35, mid));
      }
      // cartilage: the plate inside the auricle and the trough round the outer third of the canal
      const plate = Math.min(0.17 - Math.abs(fr - 0.5), (-rim - 2.6) * 0.3, (z + 14 + 2 * n1) * 0.2, (4.5 - hd) * 0.2) * 4, tube = Math.min(0.75 - Math.abs(can - 2.35), x + 1.5, 9.2 + (z > 2 ? -1.5 : 0) - x, dep - 1);
      const gap = Math.min(Math.abs(x - 4.2 - 0.25 * (z - 2)), Math.abs(x - 7.6 + 0.2 * z)) - 0.35, cart = Math.max(plate, z > 2 ? tube : Math.min(tube, gap)); if (cart > 0) c = mix(c, mix(C.cart2, mix(C.cart, C.cart2, n2 * 0.5), sstep(0, 0.35, cart)), sstep(0, 0.12, cart));
      const ds = x > 9 && can < dep + 1.5 ? 0.75 - 0.35 * sstep(9, 14, x) : 1.35; if (dep < ds) c = mix(C.derm, c, sstep(ds - 0.18, ds, dep)); if (dep < 0.42) c = mix(C.epi, c, sstep(0.16, 0.42, dep));
      const k = 4 * (j * W + i), sh = 0.94 + 0.12 * n1; d[k] = Math.min(255, c[0] * sh); d[k + 1] = Math.min(255, c[1] * sh); d[k + 2] = Math.min(255, c[2] * sh); d[k + 3] = 255;
    }
    g.putImageData(im, 0, 0); const t = new TH.CanvasTexture(cv); t.colorSpace = TH.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  // half a turned part (y > 0) from a closed profile of [u, r], turned about the u axis, with its two flat faces at y = 0
  function halfTurn(TH, prof, n = 56) {
    const P = prof.slice(), m = P.length; let area = 0; for (let i = 0; i < m; i++) { const [a, b] = P[i], [c, d] = P[(i + 1) % m]; area += a * d - c * b; } if (area < 0) P.reverse();
    const nrm = P.map((p, i) => { const q = P[(i + 1) % m], du = q[0] - p[0], dr = q[1] - p[1], l = Math.hypot(du, dr) || 1; return [dr / l, -du / l]; }), pos = [], nor = [], idx = [];
    for (let i = 0; i < m; i++) {
      const p = P[i], q = P[(i + 1) % m]; if (p[1] < 1e-4 && q[1] < 1e-4) continue;
      const N = nrm[i], pre = nrm[(i + m - 1) % m], nxt = nrm[(i + 1) % m], mixN = (a, b) => { if (a[0] * b[0] + a[1] * b[1] < 0.75) return a; const x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y); return [x / l, y / l]; }, na = mixN(N, pre), nb = mixN(N, nxt), b = pos.length / 3;
      for (let k = 0; k <= n; k++) { const f = (PI * k) / n, s = Math.sin(f), c = Math.cos(f); pos.push(p[0], p[1] * s, p[1] * c, q[0], q[1] * s, q[1] * c); nor.push(na[0], na[1] * s, na[1] * c, nb[0], nb[1] * s, nb[1] * c); if (k < n) { const o = b + 2 * k; idx.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); } }
    }
    const geo = new TH.BufferGeometry(); geo.setIndex(idx); geo.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new TH.Float32BufferAttribute(nor, 3));
    const lp = (s) => P.map((p) => new TH.Vector2(p[0], s * p[1])), us = P.map((p) => p[0]), R = Math.max(...P.map((p) => p[1]));
    return { geo, cap: capGeo(TH, [lp(1), lp(-1)], 0, -1, [Math.min(...us), Math.max(...us), -R, R]) };
  }
  const BUD = { ang: 0.192, o: [0, 0.3] };                                    // the nozzle's axis rises 11 degrees into the canal
  function budField() {
    const c = Math.cos(BUD.ang), s = Math.sin(BUD.ang), [ox, oz] = BUD.o;
    const loc = (x, z) => [c * (x - ox) + s * (z - oz), -s * (x - ox) + c * (z - oz)];
    const outer = (x, y, z) => {
      const [u, w] = loc(x, z), pod = (((Math.abs(u + 9.6) / 8) ** 2.3 + (Math.abs(y) / 8.4) ** 2.3 + (Math.abs(w) / 8.6) ** 2.3) ** (1 / 2.3) - 1) * 8.2, rad = Math.hypot(y, w), noz = Math.max(rad - 2.72, u - 6.4, -7 - u);
      const ax = -14.4, az = -3, bx = -16, bz = -21, t = clamp(((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2), 0, 1), stem = Math.hypot(x - ax - t * (bx - ax), y * 1.05, z - az - t * (bz - az)) - 2.9;
      return smin(smin(pod, noz, 4.5), stem, 3.6);
    };
    const shell = (x, y, z) => { const o = outer(x, y, z), [u, w] = loc(x, z); return Math.max(Math.abs(o + 0.5) - 0.5, -Math.max(Math.hypot(y, w) - 1.95, -4 - u)); };
    return { outer, shell, loc };
  }
  function buildEar(S) {
    const TH = S.THREE, root = new TH.Group(); root.scale.setScalar(0.1);
    const add = (geo, mat, parent = root, shadow = true) => { const m = new TH.Mesh(geo, mat); m.castShadow = shadow; m.receiveShadow = true; parent.add(m); return m; };
    /* tissue */
    const E = earField(), rgb = (h) => { const c = new TH.Color(h); return [c.r, c.g, c.b]; }, mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    const K = { skin: rgb('#e9bba2'), warm: rgb('#d99a83'), deep: rgb('#ecc2ac'), muc: rgb('#c9746c'), fat: rgb('#e3bd80'), musc: rgb('#a94c42'), bone: rgb('#e9d9b6'), derm: rgb('#dca089') };
    const tint = (x, y, z) => {
      const p = E.parts(x, y, z), b = E.block(x, y, z), n = S.noise.fbm3(x * 0.55 + 20, y * 0.55, z * 0.55, 3) - 0.5; let c;
      if (b > -0.45 && x > 3.4) { const dep = -E.skin(p), hd = -p.head; c = mix(K.fat, K.musc, sstep(2, 4.6, hd)); c = mix(c, K.bone, sstep(6.6, 9.2, hd)); c = mix(K.derm, c, sstep(0.6, 2, dep)); }
      else { c = mix(K.skin, K.warm, sstep(6, 1, x + 8) * 0.35 + sstep(2.2, 0, p.canal) * 0.5 * sstep(12, 3, x)); c = mix(c, K.deep, sstep(8, 14, x)); c = mix(c, K.muc, sstep(1.4, 0.1, p.mid)); }
      const k = 1 + 0.16 * n; return [c[0] * k, c[1] * k, c[2] * k];
    };
    const [bx0, bx1, bz0, bz1] = EAR.box, ear = isoSolid(TH, E.solid, [bx0, 0, bz0], [bx1, 32, bz1], 0.8, ['y0'], tint, 1.2, 4);
    const skin = S.mat('#ffffff', { rough: 0.62, coat: 0.06, coatRough: 0.5, vertexColors: true, sheen: 0.25, sheenColour: '#ffb8a0' }); add(ear.geo, skin);
    add(capGeo(TH, ear.loops(1), 0, -1, [bx0, bx1, bz0, bz1]), S.mat('#ffffff', { map: earSection(S, E), rough: 0.55, coat: 0.25, coatRough: 0.35 }));
    // eardrum: a shallow cone drawn in at its middle, on its fibrous ring, and the three ossicles behind it
    const D = EAR.drum, dp = (r, t, k = 1) => { const a = r * D.a * Math.cos(t), b = r * D.b * Math.sin(t), q = D.deep * k * (1 - r) ** 1.7; return [D.c[0] + a * D.e[0] + q * D.n[0], b, D.c[2] + a * D.e[2] + q * D.n[2]]; };
    const drum = new TH.Group(); root.add(drum); { const nr = 14, nt = 40, pos = [], idx = []; for (let i = 0; i <= nr; i++) for (let j = 0; j <= nt; j++) { pos.push(...dp(i / nr, (PI * j) / nt)); if (i < nr && j < nt) { const a = i * (nt + 1) + j; idx.push(a, a + nt + 1, a + 1, a + 1, a + nt + 1, a + nt + 2); } } const g = new TH.BufferGeometry(); g.setIndex(idx); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); add(g, S.mat('#f1ded0', { rough: 0.34, coat: 0.5, opacity: 0.93 }), drum, false); }
    const line = (f, r, mat, n = 40, parent = drum) => { const c = new TH.CatmullRomCurve3(Array.from({ length: n + 1 }, (_, i) => new TH.Vector3(...f(i / n)))); return add(new TH.TubeGeometry(c, n, r, 8), mat, parent); };
    const bone = S.mat('#f0e6cf', { rough: 0.42, coat: 0.3 }), fibro = S.mat('#f3e6d6', { rough: 0.5 });
    line((t) => dp(1, PI * t), 0.32, fibro); line((t) => dp(Math.abs(1 - 2 * t), t < 0.5 ? 0 : PI), 0.14, fibro);
    const limb = (pts, r0, r1, parent) => { const m = S.sweep((u) => { const f = u * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), q = f - i, [a, b, c, d] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]]; return [0, 1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * q + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * q * q + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * q ** 3)); }, (u) => S.ring(r0 + (r1 - r0) * u, 14), { n: 24, caps: true, add: false }); m.material.dispose(); m.material = bone; m.castShadow = true; parent.add(m); return m; };
    const blob = (p, r, s, parent) => { const m = add(new TH.SphereGeometry(1, 28, 18), bone, parent); m.position.set(...p); m.scale.set(r * s[0], r * s[1], r * s[2]); return m; };
    const oss = new TH.Group(); root.add(oss); const um = dp(0, 0);
    limb([[um[0] + 0.1, 0.5, um[2] - 0.2], [27.6, 0.7, 1.4], [27.3, 0.9, 3.6], [28.3, 1.4, 5.6], [29.4, 1.8, 7.4]], 0.42, 0.78, oss); blob([29.6, 1.9, 8], 1.35, [1, 0.95, 1.15], oss);
    blob([31.4, 3, 7.8], 1.45, [1, 0.8, 1.15], oss); limb([[31.8, 3, 7.2], [32.5, 2.7, 5], [32.9, 2.3, 3], [33.1, 2.1, 1.7], [33.6, 2.1, 1.3]], 0.75, 0.36, oss);
    limb([[33.7, 2.1, 1.3], [34.4, 1.3, 1.55], [35.7, 1.1, 1.7]], 0.32, 0.26, oss); limb([[33.7, 2.1, 1.3], [34.5, 3, 1.55], [35.7, 3.2, 1.7]], 0.32, 0.26, oss); blob([35.9, 2.15, 1.75], 1.5, [0.2, 1, 0.52], oss);

    /* the earbud */
    const B = budField(), bud = new TH.Group(), ax = new TH.Group(); bud.position.y = -0.05; root.add(bud); bud.add(ax); ax.position.set(BUD.o[0], -0.02, BUD.o[1]); ax.rotation.y = -BUD.ang;
    const white = S.mat('#f3f3f1', { rough: 0.2, coat: 1, coatRough: 0.05 }), cutW = S.mat('#d3d2ce', { rough: 0.6, coat: 0.1 }), steel = S.mat('#ccd0d6', { metal: 1, rough: 0.26 }), dark = S.mat('#1c1d20', { rough: 0.55, coat: 0.2 }), black = S.mat('#2a2c30', { rough: 0.45, coat: 0.3 }), copper = S.mat('#c37a45', { metal: 0.95, rough: 0.3 }), gold = S.mat('#d4ab4f', { metal: 1, rough: 0.28 }), pcb = S.mat('#1c5a3e', { rough: 0.45, coat: 0.6 }), neo = S.mat('#80858e', { metal: 0.95, rough: 0.35 }), film = S.mat('#dfe3ea', { metal: 0.6, rough: 0.3 }), flex = S.mat('#d07f2a', { rough: 0.4, coat: 0.5 }), sili = S.mat('#e2e0dc', { rough: 0.5, coat: 0.15, sheen: 0.4, sheenColour: '#ffffff' }), siliC = S.mat('#bfc3c6', { rough: 0.7, coat: 0 });
    const zs = -10.4, rear = isoSolid(TH, B.shell, [-21, 0, -25.4], [7.4, 9.4, 9.4], 0.5, ['y0']); add(rear.geo, white, bud); add(capGeo(TH, rear.loops(1), 0), cutW, bud);
    const front = isoSolid(TH, B.outer, [-20.5, -4, -25.4], [-9, 0, zs], 0.5, ['y1', 'z1']); add(front.geo, white, bud); add(capGeo(TH, front.loops(2), zs, 1, null, 2), cutW, bud);
    const foot = isoSolid(TH, (x, y, z) => B.outer(x, y, z) - 0.05, [-20.5, -4, -25.4], [-11.5, 4, -22.6], 0.5, ['z1']); add(foot.geo, steel, bud);
    const turn = (prof, mat, parent = ax, capMat = mat) => { const h = halfTurn(TH, prof), g = new TH.Group(); add(h.geo, mat, g); add(h.cap, capMat, g); parent.add(g); return g; }, bar = (u, y, w, su, sy, sw, mat, parent = ax) => { const m = add(new TH.BoxGeometry(su, sy, sw), mat, parent); m.position.set(u, y + sy / 2, w); return m; };
    // silicone tip: a sleeve on the nozzle turned back into a dome that presses on the canal wall
    { const mid = smooth2([[0.4, 3.02], [3.5, 3.02], [6.4, 3.04], [7.5, 3.2], [7.6, 3.62], [6.5, 3.98], [4.4, 4.24], [2, 4.62], [0, 5.02], [-1.5, 5.22]], false, 6), a = [], b = []; mid.forEach((p, i) => { const q = mid[Math.min(mid.length - 1, i + 1)], o = mid[Math.max(0, i - 1)], dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy), t = 0.3 - 0.13 * sstep(0.6, 1, i / mid.length); a.push([p[0] - (dy / l) * t, p[1] + (dx / l) * t]); b.push([p[0] + (dy / l) * t, p[1] - (dx / l) * t]); }); S.state.tip = turn([...a, ...b.reverse()], sili, ax, siliC); }
    turn([[6.02, 0], [6.02, 1.95], [6.2, 1.95], [6.35, 0]], S.mat('#6f747b', { metal: 0.9, rough: 0.5 }));
    // 11 mm dynamic driver: frame, steel cup and plate, magnet, and the moving film, dome and coil
    turn([[-8.7, 4.6], [-8.7, 5.5], [-5.1, 5.5], [-5.1, 4.9], [-5.7, 4.9], [-5.9, 4.6]], black); turn([[-8.9, 0], [-8.9, 3], [-6.3, 3], [-6.3, 2.62], [-8.4, 2.62], [-8.4, 0]], steel); turn([[-8.38, 0], [-8.38, 1.75], [-6.85, 1.75], [-6.85, 0]], neo); turn([[-6.83, 0], [-6.83, 1.86], [-6.35, 1.86], [-6.35, 0]], steel); turn([[-8.9, 3], [-8.6, 4.6], [-8.35, 4.6], [-8.6, 3]], black);
    const move = new TH.Group(); ax.add(move); { const m = smooth2([[-5.05, 0.001], [-5.18, 0.9], [-5.6, 1.7], [-5.92, 2.2], [-5.78, 2.7], [-5.35, 3.45], [-5.45, 4.2], [-5.78, 4.75]], false, 6); turn([...m.map((p) => [p[0] + 0.07, p[1]]), ...m.slice().reverse().map((p) => [p[0] - 0.07, p[1]])], film, move); turn([[-7.75, 2.05], [-7.75, 2.42], [-5.95, 2.42], [-5.95, 2.05]], copper, move); }
    // coin cell, 10 mm by 5.4 mm: a steel can round a wound strip of electrodes
    { const cv = document.createElement('canvas'); cv.width = 8; cv.height = 512; const g = cv.getContext('2d'), wr = ['#b8723f', '#33363b', '#e8e6df', '#c9ced4', '#25282c', '#e8e6df']; for (let j = 0; j < 512; j++) { const r = Math.abs((j + 0.5) / 256 - 1) * 4.62; g.fillStyle = r < 0.5 ? '#8c9097' : wr[Math.floor(((r - 0.5) / 0.66) * 6) % 6]; g.fillRect(0, j, 8, 1); } const t = new TH.CanvasTexture(cv); t.colorSpace = TH.SRGBColorSpace; t.anisotropy = 8;
      turn([[-14.4, 0], [-14.4, 5.05], [-9.05, 5.05], [-9.05, 4.7], [-14.05, 4.7], [-14.05, 0]], steel); turn([[-9.3, 0], [-9.3, 4.55], [-9, 4.55], [-9, 0]], steel); turn([[-13.95, 0], [-13.95, 4.62], [-9.45, 4.62], [-9.45, 0]], black, ax, S.mat('#ffffff', { map: t, rough: 0.45, metal: 0.35, coat: 0 })); }
    // circuit board with the processor package, a few passives and the outer microphone behind its mesh
    bar(-15, 0, -1.5, 0.36, 3.4, 11.6, pcb); bar(-15.72, 0, -5.1, 1.05, 2.5, 4.2, dark); [[-2.1, 0.5], [-1.5, 0.5], [-0.9, 0.5], [3.3, 0.6]].forEach(([w, s]) => bar(-15.36, 0.35, w, 0.34, 0.6, s * 0.7, S.mat('#b39a78', { rough: 0.5 })));
    const wm = 1.5; bar(-15.66, 0, wm, 0.95, 1.4, 2, gold); { const cs = Math.cos(BUD.ang), sn = Math.sin(BUD.ang); const slot = isoSolid(TH, (x, y, z) => { const [u, w] = B.loc(x, z), o = B.outer(x, y, z); return Math.max(o - 0.07, -o - 0.7, Math.hypot(Math.max(y - 1.5, 0), w - wm) - 0.62, u + 12); }, [-19, 0, -3.4], [-15.5, 2.6, 0.8], 0.1, ['y0']); add(slot.geo, black, bud); add(capGeo(TH, slot.loops(1), -0.01), black, bud); let u = -19; const wx = (q) => [BUD.o[0] + cs * q - sn * wm, BUD.o[1] + sn * q + cs * wm]; while (u < -14 && B.outer(wx(u)[0], 0, wx(u)[1]) > 0) u += 0.02; bar(u + 0.55, 0, wm, 1.02, 0.5, 0.7, dark); }
    // inner microphone in the front chamber, and the ribbon cables
    bar(-3.6, 0, 2.55, 1.9, 1.3, 0.85, gold); const rib = (pts, w0, y) => { const m = S.sweep((q) => { const f = q * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), t = f - i, [a, b, c, d] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]], h = (k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3); return [h(0), y, h(1)]; }, () => [[-0.07, -w0], [0.07, -w0], [0.07, w0], [-0.07, w0]], { n: 48, add: false, up: [0, 0, 1], flat: true }); m.material.dispose(); m.material = flex; ax.add(m); };
    rib([[-14.8, 4], [-14.2, 5.5], [-12, 5.75], [-9.5, 5.65], [-7, 5.85], [-5, 5.35], [-4.2, 3.6], [-4.3, 2.9]], 0.55, 0.62); rib([[-14.8, 3.2], [-14.3, 5.35], [-11, 5.4], [-9, 5.2], [-8.75, 4.2]], 0.5, 2.1);
    S.add(root); return { root, bud, move, drum, oss, zc: EAR.zc };
  }
  const SRC = [['aircraft cabin', '飛行機の客室'], ['train', '電車'], ['office voices', 'オフィスの話し声']];
  D['earbud-attenuation'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame);
        const row = L.h('div', 'lab-row', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap2 = L.h('p', 'lab-cap', st.c1); st.g2 = L.h('div', '', st.c1);
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const leak = v.leak, anc = v.anc === 1, src = v.src, lf = Math.log10, out = levelA(src, leak, anc, false), tip = levelA(src, leak, false), inn = levelA(src, leak, anc);
      st.amp = { p: 10 ** (-passiveDb(200, leak) / 20), t: 10 ** (-earAttenuation(200, leak, anc) / 20), anc, leak };
      L.setText(st.cap1, T(tx`An earbud in a right ear, both cut open and seen from the front; the lengths are those of an average ear. Noise (red) reaches the canal weakened by the soft tip that seals it. The outer microphone hears it on the way in and the inner one hears what is left; the processor drives the speaker with the opposite wave (blue), and the gold wave is what the eardrum receives. The waves show the pressure of a 200 Hz tone and are not to scale: a real one is 1.7 m long. The movements of the speaker and the eardrum are exaggerated.`, tx`右耳に入れたイヤホンを、耳ごと切り開いて正面から見たものです。寸法は平均的な耳に合わせています。騒音（赤）は、外耳道をふさぐ柔らかいイヤーピースで弱められて届きます。外側のマイクが入ってくる騒音を聞き、内側のマイクが残った音を聞きます。プロセッサーは逆の波（青）でスピーカーを駆動し、金色の波が鼓膜に届く音です。波は 200 Hz の音の圧力を表したもので、縮尺は合っていません。実際の波長は 1.7 m です。スピーカーと鼓膜の動きは誇張しています。`));
      L.setText(st.cap2, T(tx`Noise removed at each frequency: the tip alone, and tip plus electronics. The tip works best on high sounds, the electronics only on low ones, and between them near 1 kHz is the weakest region. A loose fit takes away both.`, tx`各周波数で消える騒音の量です。イヤーピースだけの場合と、イヤーピースに電子回路を加えた場合です。イヤーピースは高い音に最もよく効き、電子回路は低い音にしか効かないので、その間の 1 kHz 付近が最も弱い領域です。装着がゆるいと両方とも失われます。`));
      st.g2.replaceChildren();
      const a = L.fig(st.g2, { x: [lf(20), 4.2], y: [-5, 50], aspect: 0.56, maxH: 290, xlabel: T('frequency (Hz)', '周波数（Hz）'), ylabel: T('noise removed (dB)', '消えた騒音（dB）'), ticksX: FT });
      const P = L.sample(lf(20), 4.2, 240, (x) => passiveDb(10 ** x, leak)), A = L.sample(lf(20), 4.2, 240, (x) => clamp(earAttenuation(10 ** x, leak, anc), -5, 50));
      a.area(P, { c: 'c3', fo: 0.25, base: 0 }); a.line(P, { c: 'c3', w: 2 });
      if (anc) { a.poly([...A, ...P.slice().reverse()], { c: 'c1', fill: 'c1', fo: 0.2, w: 0.5 }); a.line(A, { c: 'c1', w: 2.8 }); }
      L.setText(st.cap3, T(tx`The ${SRC[src][0]} noise as the ear weighs it (A-weighted), outside and at the eardrum.`, tx`耳の感度で重みを付けた（A 特性）${SRC[src][1]}の騒音です。外と、鼓膜の位置での値です。`));
      st.g3.replaceChildren();
      const b = L.fig(st.g3, { x: [lf(20), 4.2], y: [0, 85], aspect: 0.56, maxH: 290, xlabel: T('frequency (Hz)', '周波数（Hz）'), ylabel: T('level (dBA)', 'レベル（dBA）'), ticksX: FT });
      const lev = (worn, an) => L.sample(lf(20), 4.2, 240, (x) => { const f = 10 ** x; return clamp(SOURCES[src](f) + aWeight(f) - (worn ? earAttenuation(f, leak, an) : 0), 0, 85); });
      b.area(lev(false), { c: 'c2', fo: 0.14, base: 0 }); b.line(lev(false), { c: 'c2', w: 2.2 }); b.line(lev(true, false), { c: 'c3', w: 2 }); if (anc) b.line(lev(true, true), { c: 'c1', w: 2.8 });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c2', label: T('noise outside', '外の騒音') }, { c: 'c3', label: T('ear tip alone', 'イヤーピースだけ') }, { c: 'c1', label: T('with noise canceling', 'ノイズキャンセリングあり') }, { c: 'hl', label: T('what the eardrum receives', '鼓膜に届く音') }]);
      ctx.readout([
        { k: T('level outside', '外でのレベル'), v: tx`\(${fmt(out, 0)}\ \mathrm{dBA}\)` },
        { k: T('at the eardrum', '鼓膜でのレベル'), v: tx`\(${fmt(inn, 0)}\ \mathrm{dBA}\)`, tone: 'key' },
        { k: T('removed: tip, electronics', '消えた量：イヤーピース、電子回路'), v: tx`\(${fmt(out - tip, 1)},\ ${fmt(tip - inn, 1)}\ \mathrm{dB}\)`, tone: 'good' },
        { k: T('removed at 100 Hz, 1 kHz, 5 kHz', '100 Hz、1 kHz、5 kHz で消えた量'), v: tx`\(${fmt(earAttenuation(100, leak, anc), 0)},\ ${fmt(earAttenuation(1000, leak, anc), 0)},\ ${fmt(earAttenuation(5000, leak, anc), 0)}\ \mathrm{dB}\)` },
      ], T('Ten decibels sounds about half as loud. Canceling helps most where the noise is low and steady, as in an aircraft, and least with voices, whose energy sits where neither the tip nor the electronics is strong.', '10 デシベル下がると、およそ半分の大きさに聞こえます。ノイズキャンセリングが最も役に立つのは、飛行機の中のように騒音が低く一定のときです。話し声にはあまり効きません。声のエネルギーは、イヤーピースも電子回路も強くない帯域にあるからです。'));
      const phone = (ctx.host.clientWidth || 900) < 560;
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.95 : 0.56, maxH: 600, keyDir: [-0.45, -0.85, 1.15], camera: phone ? [-2.5, -15.6, 5] : [-2.9, -13.4, 4.3], target: phone ? [0.35, 0.6, 0.5] : [0.05, 0.6, 0.05], fov: 30,
        label: T('3D cutaway of an earbud seated in the ear canal. Drag to rotate.', '外耳道に収まったイヤホンの 3D 断面。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; const e = buildEar(S), tip = S.state.tip; st.t = 0.657;
          const px = Math.min(2, window.devicePixelRatio || 1), pl = (c, w) => S.polyline([[0, 0, 0], [0, 0, 0]], { c, opacity: 1, w: w * px });
          st.wOut = pl('c2', 3); st.wIn = pl('c2', 2.6); st.wAnti = pl('c1', 2.6); st.wRes = pl('hl', 3.4);
          st.lb = [];
          const lab = (en, jp, p, to, o = {}) => { const l = S.label(T(en, jp), p.map((q) => q / 10), { small: true, to: to.map((q) => q / 10), ...o }); if (to[0] < 5) st.lb.push([l, to]); return l; };
          lab('outer microphone', '外側のマイク', phone ? [-37, 0, -29] : [-31, 0, 7], [-16.6, 0, -1.4], phone ? {} : { align: 'end' });
          if (!phone) lab('processor', 'プロセッサー', [-28, 0, -16], [-15.2, 0, -7.6], { align: 'end' });
          lab('battery', '電池', [-29, 0, 13.5], [-12.6, 0, 1.2], { align: 'end' }); lab('speaker', 'スピーカー', [-27, 0, 20], [-7.4, 0, 1], { align: 'end' }); lab('inner microphone', '内側のマイク', [4, 0, 30], [-4.2, 0, 2.2]); lab('ear tip', 'イヤーピース', [9, 0, -29], [2.8, 0, -3.9]);
          lab('ear canal', '外耳道', [23, 0, -29], [16, 0, -1.6]); lab('eardrum', '鼓膜', [27, 0, 27.5], [25.6, 0, 1.8]);
          // a displacement y(x) drawn across the path of the sound: straight outside, along the canal's axis inside
          const k = TAU / 13, A0 = 3.7, zc = e.zc;
          const draw = () => {
            const A = st.amp, ph = st.t * 5, wave = (x0, x1, a, axis) => { const p = [], n = Math.round((x1 - x0) * 3); for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n, dz = (zc(x + 0.1) - zc(x - 0.1)) / 0.2, w = a * A0 * Math.sin(k * x - ph), l = axis ? Math.hypot(1, dz) : 1; p.push([(x - (axis ? (w * dz) / l : 0)) / 10, -0.03, ((axis ? zc(x) : -1.6) + w / l) / 10]); } return p; };
            const x0 = 8.6 - 1.9 * A.leak; st.wOut.update(wave(phone ? -40 : -52, -19.2 - 1.9 * A.leak, 1)); st.wIn.update(wave(x0, 25.6, A.p, 1));
            st.wAnti.update(A.anc ? wave(x0, 25.6, -Math.max(0, A.p - A.t), 1) : [[0, 0, -90], [0, 0, -90]]); st.wRes.update(wave(x0, 25.6, A.t, 1));
            e.bud.position.set(-1.9 * A.leak, -0.05, -0.8 * A.leak); e.bud.rotation.y = 0.05 * A.leak; tip.scale.set(1, 1 - 0.14 * A.leak, 1 - 0.14 * A.leak);
            e.move.position.x = A.anc ? 0.35 * Math.sin(ph) * (A.p - A.t) : 0; const q = 0.5 * A.t * Math.sin(k * 26 - ph); e.drum.position.x = q; e.oss.position.x = q * 0.8;
          };
          st.draw = draw; draw();
          const face = () => { const on = S.camera.position.y < -1.2 ? '' : '1'; if (on === st.back) return; st.back = on; for (const l of S.labels) l.el.dataset.hidden = on; }; S.controls.addEventListener('change', face);      // the parts are named only while the cut face is in view
          S.animate((dt) => { if (S.reduced()) return false; st.t += Math.min(0.05, dt || 0.016); draw(); return true; });
        },
        update(S) { for (const [l, q] of st.lb) l.point([(q[0] - 1.9 * leak) / 10, 0, (q[2] - 0.8 * leak) / 10]); st.draw(); S.invalidate(); },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const f2 = L.fig(st.v3, { x: [-52, 46], y: [-28, 26], equal: true, maxH: 420, axes: false, grid: false }), { zc, rc } = EAR, sw = (y) => [y[0], y[1]];
          const wall = (s) => L.sample(0, s > 0 ? 24.4 : 30, 60, (x) => [x, zc(x) + s * rc(x)]);
          for (const s of [1, -1]) { const w = wall(s); f2.poly([[-1, s * 24], [s > 0 ? -8 : -7, s * 14], [-1.5, s * 8], ...w, [w[w.length - 1][0], s * 24]], { c: 'c2', fill: 'c2', fo: 0.16, w: 1.4 }); }
          f2.line([[24.4, 3.3], [28.6, -0.2], [30.1, -4.9]], { c: 'ink', w: 3 });
          f2.poly(smooth2([[-17.6, -3], [-16, 4.2], [-10, 6.6], [-4, 4.4], [0, 3.1], [6, 4.2], [6.6, -1.2], [0, -2.5], [-4, -7], [-11, -9.6], [-12.6, -20], [-16, -24], [-19, -20], [-18, -9]], true, 8).map(sw), { c: 'ink', fill: 'plate', fo: 1, w: 1.8 });
          f2.poly([[-14.6, 2.4], [-9.3, 3.4], [-8.2, -6.4], [-13.5, -7.4]], { c: 'c4', fill: 'c4', fo: 0.3, w: 1.2 }); f2.poly([[-8.4, 3.8], [-5, 4.5], [-3.6, -5.8], [-7.2, -6.6]], { c: 'c1', fill: 'c1', fo: 0.3, w: 1.2 });
          const A = st.amp, wv = (x0, x1, a) => L.sample(x0, x1, 90, (x) => (x < 0 ? -1.6 : zc(x)) + 3.7 * a * Math.sin((TAU * x) / 13));
          f2.line(wv(-52, -20, 1), { c: 'c2', w: 2.6 }); f2.line(wv(8, 25, A.p), { c: 'c2', w: 2 }); if (anc) f2.line(wv(8, 25, A.t - A.p), { c: 'c1', w: 2 }); f2.line(wv(8, 25, A.t), { c: 'hl', w: 2.8 });
          f2.text(-11.5, 13, T('battery', '電池'), { small: true, anchor: 'end' }); f2.text(-5, 13, T('speaker', 'スピーカー'), { small: true }); f2.text(36, 6, T('eardrum', '鼓膜'), { small: true });
        },
      });
    },
  };
})();
