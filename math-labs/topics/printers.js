'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * Inkjet: a drop of volume V picoliters is a sphere of diameter (6000 V / pi)^(1/3) micrometres; on paper it spreads to
   * beta times that. Dots sit on a square grid of pitch 25400/dpi micrometres; the covered fraction of the page is the
   * area of the union of the discs. A drop fired at speed v from a head moving at speed u across a gap h lands u h / v
   * downstream of where it was fired.
   * Laser: the photoconductor is charged to V0, and light of exposure E discharges it towards a residual Vr:
   * V = Vr + (V0 - Vr) exp(-E/E0). A scanning Gaussian spot of 1/e^2 radius w writes each pixel; toner develops wherever the
   * surface potential is below the developer bias. (Magnitudes of negative voltages are used throughout.)
   * Engine: process speed = pages per minute times (page length + gap); scan lines per second = speed x dpi / 25.4 mm;
   * polygon speed = 60 x lines per second / facets; fuser power = speed x width x paper mass per area x c x temperature rise.
   */
  const dropDiameter = (V) => Math.cbrt((6000 * V) / PI);
  const pitch = (dpi) => 25400 / dpi;
  function coverage(r, p) { if (r <= p / 2) return (PI * r * r) / (p * p); if (r >= p / Math.SQRT2) return 1; return (PI * r * r - 4 * (r * r * Math.acos(p / (2 * r)) - (p / 2) * Math.sqrt(r * r - (p * p) / 4))) / (p * p); }
  const landingOffset = (u, h, v) => (u * h) / v;                      // metres if u, v in m/s and h in metres
  const V0 = 600, VR = 60;
  const discharge = (E) => VR + (V0 - VR) * Math.exp(-E);              // E in units of E0
  const PATTERNS = [[0, 0, 0, 1, 0, 0, 0], [0, 1, 0, 1, 0, 1, 0], [0, 1, 1, 0, 0, 1, 1], [1, 1, 0, 1, 1, 0, 1]];   // on = exposed = printed black
  function exposureAt(x, pat, w, p, E) { let s = 0; for (let i = 0; i < pat.length; i++) if (pat[i]) { const c = (i + 0.5) * p; s += 0.5 * (erf((Math.SQRT2 * (x - c + p / 2)) / w) - erf((Math.SQRT2 * (x - c - p / 2)) / w)); } return E * s; }
  function erf(x) { const s = Math.sign(x), a = Math.abs(x), t = 1 / (1 + 0.3275911 * a); return s * (1 - (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t) * Math.exp(-a * a)); }
  function develop(pat, w, p, E, bias, n = 700) { const W = pat.length * p, dx = W / n, xs = [], vs = []; let toner = 0, width = 0, gapMin = Infinity, last = null, pv = null; for (let i = 0; i <= n; i++) { const x = i * dx, v = discharge(exposureAt(x, pat, w, p, E)); xs.push(x); vs.push(v); if (v < bias) toner += (bias - v) * dx; if (pv !== null) { const on = v < bias, was = pv < bias, f = on !== was ? (bias - pv) / (v - pv) : 0, xc = x - dx + f * dx; if (on && was) width += dx; else if (on) { width += (1 - f) * dx; if (last !== null) gapMin = Math.min(gapMin, xc - last); } else if (was) { width += f * dx; last = xc; } } pv = v; } const lines = pat.filter((q, i) => q && !pat[i - 1]).length; return { xs, vs, toner, width, meanWidth: lines ? width / lines : 0, gapMin, W }; }
  const PAGE = 297, GAP = 40, WIDTH = 210;
  function engine(ppm, dpi, facets) { const v = (ppm * (PAGE + GAP)) / 60, lines = (v / 25.4) * dpi, rpm = (60 * lines) / facets, px = (216 / 25.4) * dpi, clock = (lines * px) / 0.7, fuser = (v / 1000) * (WIDTH / 1000) * 0.08 * 1340 * 160, drumRpm = (v / (PI * 30)) * 60; return { v, lines, rpm, px, clock, fuser, drumRpm, energy: (fuser * 60) / ppm }; }
  const M = { dropDiameter, pitch, coverage, landingOffset, V0, VR, discharge, PATTERNS, exposureAt, erf, develop, engine, PAGE, GAP, WIDTH };
  (window.LabModels = window.LabModels || {})['printers'] = M;

  const DPI = [300, 600, 1200, 2400];

  /* ================= 1. inkjet: drops and dots ================= */
  D['inkjet-dots'] = {
    render(ctx, v) {
      const dpi = DPI[v.dpi], p = pitch(dpi), dd = dropDiameter(v.vol), dot = dd * v.beta, cov = coverage(dot / 2, p), off = landingOffset(v.u, v.h * 1e-3, v.vd) * 1e6, need = Math.SQRT2 * p;
      ctx.state.anim?.stop();
      const mm = off / 1000, tf = v.h / v.vd, rd = (dd / 2000) * 5, c0 = L.h('div', '', ctx.host);                 // millimetres and milliseconds; drops drawn 5 times too large
      L.setText(L.h('p', 'lab-cap', c0), T(tx`One drop from each pass, seen from the side and to scale, except that the drops are drawn five times too large. The dots along the path are equal steps of time. A drop keeps the head’s sideways speed, so it stays under its nozzle all the way down and lands \(\Delta x=uh/v=${fmt(off, 0)}\ \mu\mathrm{m}\) from where it was fired. ${v.al === 1 ? 'Fired early by that distance, both drops hit the mark.' : 'Fired over the mark, the two passes miss it on opposite sides.'}`, tx`行きと戻りの液滴を 1 滴ずつ横から見たものです。縮尺は正確ですが、液滴だけは 5 倍に拡大しています。軌道上の点は等しい時間の間隔を表します。液滴はヘッドの横向きの速さを保つので、落ちる間ずっとノズルの真下にあり、打ち出した位置から \(\Delta x=uh/v=${fmt(off, 0)}\ \mu\mathrm{m}\) 離れて着弾します。${v.al === 1 ? 'その距離だけ早く打てば、どちらの液滴も目標に当たります。' : '目標の真上で打つと、行きと戻りで反対側に外れます。'}`));
      // the heads keep their height and the paper moves with the gap, so the picture stays full and nothing jumps
      const HM = 2.5, g0 = HM - v.h, tight = (ctx.host.clientWidth || 900) < 560, XW = tight ? 3.1 : 4.7, XC = tight ? 1.62 : 2.35, hw = tight ? 0.6 : 0.72, y0 = -0.5, y1 = tight ? 4 : 3.62;
      const F = L.fig(c0, { x: [-XW, XW], y: [y0, y1], equal: true, maxH: 430, axes: false, grid: false });
      F.rect(-XW, y0, 2 * XW, g0 - 0.1 - y0, { c: 'muted', fill: 'muted', fo: 0.2, nostroke: true, layer: 'under' }); F.rect(-XW, g0 - 0.1, 2 * XW, 0.1, { c: 'muted', fill: 'plate', fo: 1, nostroke: true }); F.seg([-XW, g0 - 0.1], [XW, g0 - 0.1], { c: 'muted', w: 1 }); F.seg([-XW, g0], [XW, g0], { c: 'ink', w: 1.8 });
      const PASS = [[-XC, 1, 'ink', T('outward pass', '行き')], [XC, -1, 'c1', T('return pass', '戻り')]];
      for (const [cx, sg, c, name] of PASS) {
        const xf = v.al === 1 ? cx - sg * mm : cx, xl = xf + sg * mm;
        F.seg([cx, g0 - 0.1], [cx, HM], { c: 'c2', w: 1.2, dash: '4 4' }); F.poly([[cx, g0 - 0.1], [cx - 0.07, g0 - 0.24], [cx + 0.07, g0 - 0.24]], { c: 'c2', fill: 'c2', fo: 1, w: 0.5 });
        F.line([[xf, HM], [xl, g0]], { c, w: 1, op: 0.45 }); for (let i = 1; i < 6; i++) F.circle(xf + (sg * mm * i) / 6, HM - (v.h * i) / 6, rd, { c, fill: c, fo: 0.3, w: 0.6, op: 0.75 });
        F.text(cx, y1, name, { small: true, dy: 15, layer: 'main' });
        if (v.al === 0 && mm > 0.02) { F.seg([cx, g0 - 0.32], [xl, g0 - 0.32], { c: 'c2', w: 1.8 }); F.text(Math.max(cx, xl), g0 - 0.32, tx`\(\Delta x\)`, { small: true, anchor: 'start', dx: 8, dy: 4, c: 'c2', layer: 'main' }); }
      }
      F.arrow([0, g0 + 0.03], [0, HM], { c: 'muted', w: 1.2 }); F.arrow([0, HM], [0, g0 + 0.03], { c: 'muted', w: 1.2 }); F.text(0, (HM + g0) / 2, tx`\(h\)`, { small: true, anchor: 'start', dx: 8, dy: 4, layer: 'main' });
      F.text(-XW, g0 - 0.1, T('paper', '紙'), { small: true, anchor: 'start', dx: 8, dy: 17, layer: 'main' });
      ctx.state.anim = L.animator(c0, (dt, t, lab) => {
        F.clear('over'); const ms = t * 0.11 - 0.35 * tf, end = 1.25 * tf;
        for (const [cx, sg, c] of PASS) {
          const xf = v.al === 1 ? cx - sg * mm : cx, m = Math.min(ms, end), xh = xf + sg * v.u * m, o = { layer: 'over' }, at = (q) => q.map(([a, b]) => [xh + a, HM + b]);
          // the head in section: a body with its ink channel narrowing to the nozzle, and the thin plate the nozzle is cut in
          F.poly(at([[-hw, 0.08], [-0.05, 0.08], [-0.13, 0.2], [-hw + 0.16, 0.26], [-hw + 0.16, 0.42], [hw - 0.16, 0.42], [hw - 0.16, 0.26], [0.13, 0.2], [0.05, 0.08], [hw, 0.08], [hw, 0.54], [-hw, 0.54]]), { c: 'ink', fill: 'muted', fo: 0.42, w: 1.3, ...o });
          F.poly(at([[-0.05, 0.02], [0.05, 0.02], [0.05, 0.08], [0.13, 0.2], [hw - 0.16, 0.26], [hw - 0.16, 0.42], [-hw + 0.16, 0.42], [-hw + 0.16, 0.26], [-0.13, 0.2], [-0.05, 0.08]]), { c, fill: c, fo: 0.62, w: 0.6, ...o });
          for (const e of [-1, 1]) F.poly(at([[e * 0.05, 0.02], [e * hw, 0.02], [e * hw, 0.08], [e * 0.05, 0.08]]), { c: 'ink', fill: 'ink', fo: 0.85, w: 0.6, ...o });
          const al = 0.45 + 0.35 * v.u; F.arrow([xh - (sg * al) / 2, HM + 0.71], [xh + (sg * al) / 2, HM + 0.71], { c, w: 2, ...o }); F.text(xh + (sg * al) / 2, HM + 0.71, tx`\(u\)`, { small: true, anchor: sg > 0 ? 'start' : 'end', dx: sg * 7, dy: 4 });
          if (m >= 0 && m < tf) F.circle(xf + sg * v.u * m, HM - v.vd * m, rd * 1.15 + 0.008, { c, fill: c, fo: 1, w: 0.5, ...o });
          else if (m >= tf) { const q = Math.min(1, (m - tf) / (0.12 * tf)), r = rd * (1 + (v.beta - 1) * q); F.poly(L.sample(0, PI, 24, (a) => [xf + sg * mm + r * Math.cos(a), g0 + Math.max(0.012, (rd * 1.3 * Math.sin(a)) / (1 + 1.6 * q))]), { c, fill: c, fo: 1, w: 0.5, ...o }); }
        }
        lab.textContent = T('time since firing: ', '打ち出してからの時間：') + fmt(clamp(ms, 0, tf) * 1000, 0) + ' µs';
        return ms < end;
      }, { autoplay: false, initialT: (1.25 * tf + 0.35 * tf) / 0.11 + 0.01, playLabel: T('Play: fire a drop', '再生：液滴を打つ') });
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`A patch of paper \(${fmt(6 * p, 0)}\) µm across printed solid at \(${dpi}\) dots per inch: one \(${fmt(v.vol, 1)}\) pL drop at every grid point. Rows printed on the head’s return pass are drawn in blue. ${v.al === 1 ? 'The printer is firing each drop early by the distance it drifts in flight, so the two passes line up.' : 'With no correction they land ' + fmt(2 * off, 0) + ' µm out of step with the rows printed on the outward pass.'}`, tx`\(${dpi}\) dpi でベタ塗りした、幅 \(${fmt(6 * p, 0)}\) µm の紙の一部です。格子の各点に \(${fmt(v.vol, 1)}\) pL の液滴を一つずつ打っています。ヘッドが戻るときに印刷した行は青で描いています。${v.al === 1 ? 'プリンターは、飛んでいる間にずれる距離の分だけ早く液滴を打っているので、行きと戻りがそろいます。' : '補正しないと、行きに印刷した行から ' + fmt(2 * off, 0) + ' µm ずれて着弾します。'}`));
      const f = L.fig(c1, { x: [0, 6 * p], y: [0, 6 * p], equal: true, aspect: 1, maxH: 400, xlabel: T('µm', 'µm'), grid: false });
      for (let i = 0; i <= 6; i++) { f.line([[i * p, 0], [i * p, 6 * p]], { c: 'grid', w: 0.8 }); f.line([[0, i * p], [6 * p, i * p]], { c: 'grid', w: 0.8 }); }
      const sh = v.al === 1 ? 0 : off % p; for (let j = 0; j < 6; j++) for (let i = -8; i < 14; i++) { const back = j % 2 === 1, x = (i + 0.5) * p + (back ? -sh : sh), y = (j + 0.5) * p; if (x < -dot / 2 || x > 6 * p + dot / 2) continue; f.circle(x, y, dot / 2, { c: back ? 'c1' : 'ink', fill: back ? 'c1' : 'ink', fo: 0.72, w: 0.4 }); }
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Diameter of the dot on paper against the volume of the drop (blue), and the dot needed to leave no white between neighbors at each resolution (dashed). A sphere’s diameter grows only as the cube root of its volume, so halving the dot takes an eighth of the ink. Drag the gold point.`, tx`液滴の体積に対する紙の上のドットの直径（青）と、各解像度で隣どうしの間に白を残さないために必要なドットの大きさ（破線）です。球の直径は体積の立方根でしか大きくならないので、ドットを半分にするにはインクは 8 分の 1 で済みます。金色の点をドラッグしてください。`));
      const lv = Math.log10, g = L.fig(c2, { x: [-0.3, 1.7], y: [0, 140], aspect: 1.04, maxH: 402, xlabel: T('drop volume (pL)', '液滴の体積（pL）'), ylabel: T('dot on paper (µm)', '紙の上のドット（µm）'), ticksX: [[lv(0.5), '0.5'], [0, '1'], [lv(2), '2'], [lv(5), '5'], [1, '10'], [lv(20), '20'], [lv(50), '50']] });
      DPI.forEach((d) => { const y = Math.SQRT2 * pitch(d); if (y < 140) { g.hline(y, { c: d === dpi ? 'c2' : 'muted', dash: '5 4', w: d === dpi ? 1.8 : 1 }); g.text(1.68, y, `${d} dpi`, { small: true, anchor: 'end', dy: -5 }); } });
      g.line(L.sample(-0.3, 1.7, 120, (x) => dropDiameter(10 ** x) * v.beta), { c: 'c1', w: 2.8 });
      g.handle(lv(v.vol), Math.min(140, dot), { c: 'hl', axis: 'x', bounds: [-0.3, 1.7, 0, 140], label: T('drop volume', '液滴の体積'), onDrag: (x) => ctx.set('vol', clamp(Math.round(10 ** x * 2) / 2, 0.5, 50)) });
      L.legend(ctx.host, [{ c: 'ink', kind: 'fill', label: T('outward pass', '行きに印刷') }, { c: 'c1', kind: 'fill', label: T('return pass; dot size', '戻りに印刷、ドットの大きさ') }, { c: 'c2', dash: true, label: T('needed for solid cover', 'ベタ塗りに必要な大きさ') }]);
      ctx.readout([
        { k: T('drop in flight, dot on paper', '飛行中の液滴、紙の上のドット'), v: tx`\(${fmt(dd, 1)},\ ${fmt(dot, 1)}\ \mu\mathrm{m}\)` },
        { k: T('grid spacing, dot needed', '格子の間隔、必要なドット'), v: tx`\(${fmt(p, 1)},\ ${fmt(need, 1)}\ \mu\mathrm{m}\)` },
        { k: T('paper covered', '紙が覆われる割合'), v: tx`\(${fmt(100 * cov, 1)}\,\%\)`, tone: cov >= 0.999 ? 'good' : 'warn' },
        { k: T('time of flight, sideways drift each way', '飛行時間、片道の横ずれ'), v: tx`\(${fmt((v.h / v.vd) * 1000, 0)}\ \mu\mathrm{s},\ ${fmt(off, 0)}\ \mu\mathrm{m}\)`, tone: v.al === 0 && 2 * off > p / 4 ? 'warn' : undefined },
        { k: T('ink for an A4 page at 5 % cover', '5 % の印字率で A4 1 枚に使うインク'), v: tx`\(${fmt((0.05 * 62370 * (dpi / 25.4) ** 2 * v.vol) / 1e9, 3)}\ \mathrm{mL}\)`, tone: 'key' },
      ], T('Printers fire the return-pass drops early by exactly the drift, which is what the alignment page you are asked to print sets. Photo printers use drops of one or two picoliters, too small to see singly, and build tones from how many are placed.', 'プリンターは、戻りの液滴をずれの分だけ早く打ちます。印刷するよう求められる位置合わせ用のページは、この量を決めるためのものです。写真用のプリンターは 1 から 2 ピコリットルの液滴を使います。一つ一つは見えないほど小さく、打つ数で濃淡を作ります。'));
    },
  };

  /* ================= 2. laser: writing with light on a charged drum ================= */
  D['laser-latent-image'] = {
    render(ctx, v) {
      const p = 42.3, pat = PATTERNS[v.pat], d = develop(pat, v.w, p, v.e, v.bias);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Voltage on the drum’s surface across seven pixels at 600 dpi after the laser has passed. The drum starts evenly charged; where the beam was on (orange blocks) the light-sensitive layer conducts and the charge leaks away. Toner is attracted wherever the surface has fallen below the developer’s voltage (dashed), shaded here; the strip at the bottom is the line as printed.`, tx`レーザーが通った後の、600 dpi で 7 画素分のドラム表面の電圧です。ドラムは最初、一様に帯電しています。ビームが点灯したところ（橙色のブロック）では、感光層が電気を通し、電荷が逃げます。表面の電圧が現像器の電圧（破線）より下がったところにトナーが引き付けられます。その部分に色を付けています。下の帯は、印刷された結果です。`));
      const a = L.fig(c1, { x: [0, d.W], y: [-190, 720], aspect: 0.8, maxH: 380, ticksY: [[0, '0'], [200, '200'], [400, '400'], [600, '600']], xlabel: T('position across the page (µm)', 'ページを横切る位置（µm）'), ylabel: T('surface voltage (V, magnitude)', '表面電圧（V、大きさ）') });
      pat.forEach((q, i) => { if (q) a.rect(i * p, -72, p, 40, { c: 'c2', fill: 'c2', fo: 0.75, w: 0 }); a.seg([i * p, -72], [i * p, -32], { c: 'muted', w: 0.8, op: 0.6 }); }); a.rect(0, -172, d.W, 72, { c: 'muted', fill: 'plate', fo: 1, w: 1 });
      { const id = 'toner' + Math.random().toString(36).slice(2, 8), G = L.el('linearGradient', { id, x1: 0, x2: 1, y1: 0, y2: 0 }, a.svg.querySelector('defs')), n = d.xs.length - 1; for (let i = 0; i <= n; i += 5) L.el('stop', { offset: (i / n).toFixed(4), style: `stop-color:var(--lab-ink);stop-opacity:${clamp((v.bias - d.vs[i]) / 60, 0, 1).toFixed(3)}` }, G); a.rect(0, -172, d.W, 72, { c: 'muted', fill: 'plate', w: 1 }).setAttribute('style', `fill:url(#${id});stroke:var(--lab-muted);stroke-width:1`); }
      const pts = d.xs.map((x, i) => [x, d.vs[i]]); a.poly([...pts.map((q) => [q[0], Math.min(q[1], v.bias)]), [d.W, v.bias], [0, v.bias]], { c: 'ink', fill: 'ink', fo: 0.3, w: 0 });
      a.hline(v.bias, { c: 'c3', dash: '5 4', w: 1.6 }); a.text(d.W * 0.64, V0, T('charged', '帯電'), { small: true, dy: -6 }); a.hline(V0, { c: 'muted', dash: '2 4' }); a.line(pts, { c: 'c1', w: 2.8 });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Width of the printed line, per line of the pattern, against laser exposure. One pixel is 42 µm. Too little light and thin lines vanish; too much and the edges of the spot, which is wider than a pixel, discharge the neighbors, so lines fatten and the gaps between them close. Drag the gold point.`, tx`レーザーの露光量に対する、パターンの線 1 本あたりの印刷される線の幅です。1 画素は 42 µm です。光が少なすぎると細い線が消えます。多すぎると、画素より広いスポットの縁が隣の画素まで放電させるので、線が太り、線の間のすき間が埋まります。金色の点をドラッグしてください。`));
      const b = L.fig(c2, { x: [0, 6], y: [0, 140], aspect: 0.8, maxH: 380, xlabel: T('exposure (units of the layer’s sensitivity)', '露光量（感光層の感度を単位として）'), ylabel: T('line width (µm)', '線の幅（µm）') });
      let run = 0, best = 0; pat.forEach((q) => { run = q ? run + 1 : 0; best = Math.max(best, run); });
      b.hline(best * p, { c: 'muted', dash: '5 4' }); b.text(5.9, best * p, T('intended', '本来の幅'), { small: true, anchor: 'end', dy: -5 });
      b.line(L.sample(0.05, 6, 150, (e) => Math.min(170, develop(pat, v.w, p, e, v.bias, 260).meanWidth)), { c: 'c1', w: 2.8 });
      b.handle(v.e, Math.min(140, d.meanWidth), { c: 'hl', axis: 'x', bounds: [0.1, 6, 0, 140], label: T('exposure', '露光量'), onDrag: (x) => ctx.set('e', clamp(Math.round(x * 10) / 10, 0.1, 6)) });
      L.legend(ctx.host, [{ c: 'c1', label: T('surface voltage; line width', '表面電圧、線の幅') }, { c: 'c3', dash: true, label: T('developer voltage', '現像器の電圧') }, { c: 'ink', kind: 'fill', label: T('toner', 'トナー') }, { c: 'c2', kind: 'fill', label: T('laser on', 'レーザー点灯') }]);
      ctx.readout([
        { k: T('lowest surface voltage', '表面電圧の最小値'), v: tx`\(${fmt(Math.min(...d.vs), 0)}\ \mathrm{V}\)` },
        { k: T('printed line width (intended)', '印刷される線の幅（本来の幅）'), v: tx`\(${fmt(d.meanWidth, 0)}\ \mu\mathrm{m}\ (${fmt(best * p, 0)})\)`, tone: Math.abs(d.meanWidth - best * p) < 8 ? 'good' : 'warn' },
        { k: T('narrowest white gap', '最も狭い白のすき間'), v: d.gapMin === Infinity ? (d.toner > 0 && pat.filter((q, i) => q && !pat[i - 1]).length > 1 ? T('closed up', '埋まった') : T('none', 'なし')) : tx`\(${fmt(d.gapMin, 0)}\ \mu\mathrm{m}\)`, tone: d.gapMin < 15 || (d.gapMin === Infinity && d.toner > 0 && pat.filter((q, i) => q && !pat[i - 1]).length > 1) ? 'bad' : undefined },
        { k: T('toner laid down (relative)', 'のったトナーの量（相対値）'), v: tx`\(${fmt(d.toner / 1000, 1)}\)` },
      ], T('The whole process is electrostatic: charge the drum, erase the charge with light, let charged powder find the erased places, pull the powder onto paper with a stronger field, and melt it in. It is the method of the photocopier, with a laser in place of the reflected image.', 'この過程はすべて静電気によるものです。ドラムを帯電させ、光で電荷を消し、帯電した粉に電荷の消えた場所を見つけさせ、より強い電場で粉を紙へ引き寄せ、溶かして定着させます。これは複写機の方法で、反射した像の代わりにレーザーを使っています。'));
    },
  };

  /* ================= 3. the print engine (3D) ================= */
  /* Everything is drawn in section, in millimetres: x along the paper (which runs towards -x), z up, y across the page.
     prism() stretches closed outlines (the first loop, then any holes) along y or z, with smooth sides and flat ends. */
  function prism(TH, loops, lo, hi, axis = 'y') {
    const V2 = TH.Vector2, cw = (l) => TH.ShapeUtils.isClockWise(l), pts = loops.map((l, i) => { const p = l.map((q) => new V2(q[0], q[1])); return cw(p) === (i === 0) ? p.reverse() : p; });
    const side = { pos: [], nor: [], idx: [] }, ends = { pos: [], nor: [], idx: [] }, put = (o, u, w, t, nu, nw, nt) => { if (axis === 'y') { o.pos.push(u, t, w); o.nor.push(nu, nt, nw); } else { o.pos.push(u, w, t); o.nor.push(nu, nw, nt); } };
    for (const p of pts) {
      const m = p.length, n = p.map((a, i) => { const b = p[(i + 1) % m], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1; return [dy / l, -dx / l]; }), mx = (a, b) => { if (a[0] * b[0] + a[1] * b[1] < 0.8) return a; const x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y); return [x / l, y / l]; };
      for (let i = 0; i < m; i++) { const a = p[i], b = p[(i + 1) % m], na = mx(n[i], n[(i + m - 1) % m]), nb = mx(n[i], n[(i + 1) % m]), k = side.pos.length / 3; put(side, a.x, a.y, lo, na[0], na[1], 0); put(side, b.x, b.y, lo, nb[0], nb[1], 0); put(side, a.x, a.y, hi, na[0], na[1], 0); put(side, b.x, b.y, hi, nb[0], nb[1], 0); if (axis === 'y') side.idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); else side.idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    }
    const tris = TH.ShapeUtils.triangulateShape(pts[0], pts.slice(1)), all = pts.flat(); for (const [t, s] of [[lo, -1], [hi, 1]]) { const k = ends.pos.length / 3; for (const q of all) put(ends, q.x, q.y, t, 0, 0, s); const front = (axis === 'y') === (s < 0); for (const [a, b, c] of tris) ends.idx.push(...(front ? [k + a, k + b, k + c] : [k + a, k + c, k + b])); }
    const geo = (o) => { const g = new TH.BufferGeometry(); g.setIndex(o.idx); g.setAttribute('position', new TH.Float32BufferAttribute(o.pos, 3)); g.setAttribute('normal', new TH.Float32BufferAttribute(o.nor, 3)); return g; };
    return { side: geo(side), ends: geo(ends) };
  }
  const circ = (x, z, r, n = 72) => Array.from({ length: n }, (_, i) => [x + r * Math.cos((TAU * i) / n), z + r * Math.sin((TAU * i) / n)]);
  // a smooth curve through points, and a wall of thickness t that follows one
  const curve = (p, per = 8) => { const o = [], n = p.length, q = (i) => p[clamp(i, 0, n - 1)]; for (let i = 0; i < n - 1; i++) for (let s = 0; s < per; s++) { const t = s / per, [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; o.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3))); } o.push(p[n - 1]); return o; };
  const round = (p, r, n = 5) => { const o = [p[0]]; for (let i = 1; i < p.length - 1; i++) { const [a, b, c] = [p[i - 1], p[i], p[i + 1]], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), q = Math.min(r, la * 0.45, lc * 0.45), s = [b[0] + ((a[0] - b[0]) / la) * q, b[1] + ((a[1] - b[1]) / la) * q], e = [b[0] + ((c[0] - b[0]) / lc) * q, b[1] + ((c[1] - b[1]) / lc) * q]; for (let k = 0; k <= n; k++) { const t = k / n; o.push([(1 - t) ** 2 * s[0] + 2 * t * (1 - t) * b[0] + t * t * e[0], (1 - t) ** 2 * s[1] + 2 * t * (1 - t) * b[1] + t * t * e[1]]); } } o.push(p[p.length - 1]); return o; };
  const wall = (p, t) => { const a = [], b = []; p.forEach((q, i) => { const u = p[Math.max(0, i - 1)], w = p[Math.min(p.length - 1, i + 1)], dx = w[0] - u[0], dz = w[1] - u[1], l = Math.hypot(dx, dz) || 1; a.push([q[0] - (dz / l) * t * 0.5, q[1] + (dx / l) * t * 0.5]); b.push([q[0] + (dz / l) * t * 0.5, q[1] - (dx / l) * t * 0.5]); }); return [...a, ...b.reverse()]; };
  // the paper's path: up from the tray, round to the registration rollers, under the drum, through the fuser and up to the exit
  const PATH = (() => { const c = curve([[99.4, -18], [99.25, -8], [99.16, 2], ...[0, 16, 32, 48, 61.6].map((a) => [90 + 9.16 * Math.cos((a * PI) / 180), 8.5 + 9.16 * Math.sin((a * PI) / 180)]), ...[61.6, 76, 90].map((a) => [77 + 5.76 * Math.cos((a * PI) / 180), 19.4 + 5.76 * Math.sin((a * PI) / 180)]), [40, 25.2], [12, 25], [0, 24.95], [-12, 25], [-40, 25.2], [-72, 25.2], [-85, 25.3], [-97, 26.2], [-108, 31], [-115, 41], [-117.65, 53], [-116, 65], [-110, 76]], 14), s = [0]; for (let i = 1; i < c.length; i++) s.push(s[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1])); let nip = 0; c.forEach((q, i) => { if (Math.abs(q[0]) < Math.abs(c[nip][0]) || nip === 0) nip = i; }); return { c, s, nip }; })();
  // optics of the scanner, seen from above: laser at LAS, mirror facet at POLY, lens, folding mirror over the drum
  const POLY = [86, 0], LAS = [70, -88], ZB = 86.5, XF = 1.5, XL = 27, FAN = (42 * PI) / 180, HALF = 104;
  function scanRay(th) { const y2 = (POLY[0] - XL) * Math.tan(th), yd = HALF * (th / FAN), a = XL - XF, b = ZB - 55; return { y2, yf: y2 + ((yd - y2) * a) / (a + b), yd }; }
  // the way a facet must face to send the beam out at angle th from -x: halfway between the two directions
  const facetAngle = (th) => { const l = Math.hypot(POLY[0] - LAS[0], POLY[1] - LAS[1]), i = [(POLY[0] - LAS[0]) / l, (POLY[1] - LAS[1]) / l], o = [-Math.cos(th), Math.sin(th)]; return Math.atan2(o[1] - i[1], o[0] - i[0]); };
  function pageTexture(S, printed) {
    const TH = S.THREE, k = 4.6, W = Math.round(337 * k), H = Math.round(210 * k), cv = document.createElement('canvas'); cv.width = H; cv.height = W; const g = cv.getContext('2d');   // drawn upright, 40 mm of gap below the sheet
    g.clearRect(0, 0, H, W); g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, H, 297 * k);
    if (printed) {
      g.fillStyle = '#17171a'; const serif = L.ja ? '"Hiragino Mincho ProN", serif' : 'Newsreader, Georgia, serif', mm = (q) => q * k, lines = (txt, x, y, w, size, lead) => { g.font = `${mm(size)}px ${serif}`; const u = L.ja ? [...txt] : txt.split(' '), sep = L.ja ? '' : ' '; let cur = '', n = 0; for (const q of u) { const t = cur ? cur + sep + q : q; if (g.measureText(t).width > mm(w) && cur) { g.fillText(cur, mm(x), mm(y + n * lead)); n++; cur = q; } else cur = t; } g.fillText(cur, mm(x), mm(y + n * lead)); return y + (n + 1) * lead; };
      const P = T('A drum is charged in the dark. A beam of light writes the page upon it as a pattern of lost charge, and a fine black powder settles only where the light has been. Paper carries the powder away, and heat makes it stay.', 'ドラムを暗いところで帯電させます。光のビームが、電荷の抜けた模様としてページを書き込みます。細かい黒い粉は、光の当たったところにだけ付きます。紙がその粉を受け取り、熱がそれを定着させます。');
      g.fillStyle = '#17171a'; let y = lines(T('Writing with light', '光で書く'), 22, 38, 170, 13, 15) + 2; g.fillRect(mm(22), mm(y - 8), mm(166), mm(0.7)); y += 3;
      for (let i = 0; i < 2; i++) y = lines(P, 22, y, 166, 5.6, 8) + 4;
      const x0 = 22, w = 166, h = 58, y0 = y + h; g.lineWidth = mm(0.7); g.strokeStyle = '#17171a'; g.strokeRect(mm(x0), mm(y0 - h), mm(w), mm(h)); [0.35, 0.62, 0.9, 0.74, 0.5, 0.28, 0.16].forEach((q, i) => { g.globalAlpha = 0.45 + 0.08 * i; g.fillRect(mm(x0 + 9 + i * 22), mm(y0 - h * q), mm(15), mm(h * q)); }); g.globalAlpha = 1; y = y0 + 12;
      for (let i = 0; i < 2 && y < 270; i++) y = lines(P, 22, y, 166, 5.6, 8) + 4;
    }
    const t = new TH.CanvasTexture(cv); t.colorSpace = TH.SRGBColorSpace; t.wrapS = t.wrapT = TH.RepeatWrapping; t.anisotropy = 8; return t;
  }
  function buildEngine(S) {
    const TH = S.THREE, g = new TH.Group(), Y0 = -112, Y1 = 112; g.scale.setScalar(0.05);                  // 1 unit = 20 mm
    const m = {
      steel: S.mat('#c9cdd3', { metal: 1, rough: 0.3 }), al: S.mat('#d7dade', { metal: 1, rough: 0.36 }), opc: S.mat('#2f9c86', { rough: 0.16, coat: 1, coatRough: 0.04 }), rub: S.mat('#34363b', { rough: 0.8, coat: 0 }), rubC: S.mat('#4a4d54', { rough: 0.85, coat: 0 }), foam: S.mat('#5d6068', { rough: 0.95, coat: 0 }),
      sil: S.mat('#c06a4c', { rough: 0.62, coat: 0.1 }), pfa: S.mat('#3a2c26', { rough: 0.22, coat: 0.8 }), abs: S.mat('#43474f', { rough: 0.5, coat: 0.15 }), cut: S.mat('#a7adb6', { rough: 0.7, coat: 0 }), pps: S.mat('#5b4d41', { rough: 0.55, coat: 0.1 }), ppsC: S.mat('#b9a58f', { rough: 0.7, coat: 0 }),
      lsu: S.mat('#33363c', { rough: 0.55, coat: 0.1 }), zinc: S.mat('#8b9199', { metal: 0.85, rough: 0.55 }), toner: S.mat('#29292d', { rough: 1, coat: 0 }), mag: S.mat('#6b7078', { metal: 0.7, rough: 0.5 }), mir: S.mat('#eef1f4', { metal: 1, rough: 0.05 }), pcb: S.mat('#1f6b48', { rough: 0.45, coat: 0.6 }), brass: S.mat('#c9a14a', { metal: 1, rough: 0.28 }), pu: S.mat('#d9b25a', { rough: 0.45, coat: 0.4 }),
      lens: S.mat('#cfe3f2', { rough: 0.06, coat: 1, coatRough: 0.02, opacity: 0.42 }), mark: S.mat('#f4f3ee', { rough: 0.6, coat: 0 }), quartz: S.mat('#ffe9cf', { rough: 0.08, coat: 1, opacity: 0.35 }), fil: S.mat('#ff9a3c', { glow: 3.4, glowColour: '#ff8a2a', coat: 0 }),
    };
    const mesh = (geo, mat, par = g, sh = true) => { const q = new TH.Mesh(geo, mat); q.castShadow = sh && !((mat.opacity ?? 1) < 0.6); q.receiveShadow = true; par.add(q); return q; };
    const solid = (loops, y0, y1, side, end = side, par = g, axis = 'y') => { const p = prism(TH, loops, y0, y1, axis), a = mesh(p.side, side, par); mesh(p.ends, end, par, false); return a; };
    const box = (w, d, h, x, y, z, mat, par = g) => { const q = mesh(new TH.BoxGeometry(w, d, h), mat, par); q.position.set(x, y, z); return q; };
    // rollers: concentric layers [r inner, r outer, side, section], a steel shaft, and a painted tick that shows the turning
    const roller = (x, z, layers, shaft = 0, out = 0) => { const y0 = Y0 - out, y1 = Y1, q = new TH.Group(); q.position.set(x, 0, z); g.add(q); for (const [a, b, s, e] of layers) solid(a > 0 ? [circ(0, 0, b, 96), circ(0, 0, a, 72)] : [circ(0, 0, b, 96)], y0, y1, s, e ?? s, q); if (shaft) solid([circ(0, 0, shaft, 32)], y0 - 5, y1 + 6, m.steel, m.steel, q); const [a, b] = layers[layers.length - 1]; if (b - a > 1.2) { const t = box(b - Math.max(a, shaft) - 1.2, 0.3, 0.9, (Math.max(a, shaft) + b) / 2, y0 - 0.12, 0, m.mark, q); t.castShadow = false; } return q; };
    const OUT = 22, drum = roller(0, 40, [[13.4, 14.4, m.al], [14.4, 15, m.opc]], 3, OUT); for (let k = 0; k < 3; k++) { const t = new TH.Group(); t.rotation.y = (k * TAU) / 3; drum.add(t); box(11.4, 2, 1.8, 8.4, Y0 - OUT + 5, 0, m.mark, t); } solid([circ(0, 0, 5, 40), circ(0, 0, 3, 32)], Y0 - OUT + 3, Y0 - OUT + 8, m.mark, m.mark, drum);
    const charge = roller(-12.5, 57, [[2.6, 6, m.rub, m.rubC]], 2.6, 14), transfer = roller(0, 16.9, [[2.8, 8, m.foam]], 2.8, 14), dev = roller(24.2, 40, [[8.1, 9, m.mag, m.al]], 0, 14), press = roller(-85, 14.2, [[5, 6, m.steel], [6, 11, m.sil]], 0, 12), heat = roller(-85, 37.4, [[10.2, 11.5, m.al], [11.5, 12, m.pfa]], 0, 12);
    for (const q of [press]) solid([circ(0, 0, 5, 40)], Y0 - 17, Y1 + 6, m.steel, m.steel, q);
    { const t = box(1.1, 0.3, 0.9, 10.85, Y0 - 12.12, 0, m.mark, heat); t.castShadow = false; }
    // the magnet inside the developer sleeve stands still: four poles
    for (let k = 0; k < 4; k++) { const a0 = (k * PI) / 2 + 0.3, seg = Array.from({ length: 15 }, (_, i) => { const a = a0 + (PI / 2) * (i / 14); return [24.2 + 7.3 * Math.cos(a), 40 + 7.3 * Math.sin(a)]; }); solid([[...seg, [24.2, 40]]], Y0 - 13.6, Y1, k % 2 ? m.rub : m.mag, k % 2 ? S.mat('#7c4a44', { rough: 0.7, coat: 0 }) : S.mat('#4f6076', { rough: 0.7, coat: 0 })); }
    // halogen lamp in the fuser roller: a quartz tube round a glowing coil
    solid([circ(-85, 37.4, 3.4, 40), circ(-85, 37.4, 2.7, 40)], Y0 - 18, Y1 + 3, m.quartz); { const c = new TH.CatmullRomCurve3(Array.from({ length: 521 }, (_, i) => new TH.Vector3(-85 + 1.1 * Math.cos(i * 0.9), Y0 - 15 + ((Y1 - Y0 + 12) * i) / 520, 37.4 + 1.1 * Math.sin(i * 0.9)))); mesh(new TH.TubeGeometry(c, 1040, 0.32, 5), m.fil, g, false); }
    const reg1 = roller(77, 31, [[3, 5.7, m.rub, m.rubC]], 3), reg2 = roller(77, 19.4, [[2, 5.7, m.steel]], 0), feed = roller(90, 8.5, [[3, 9, m.rub, m.rubC]], 3), ex1 = roller(-110.8, 53, [[2.4, 6.8, m.rub, m.rubC]], 2.4), ex2 = roller(-122.3, 53, [[0, 4.6, m.mark]]);
    /* toner cartridge, left half: cleaning blade and waste bin; right half: hopper, blade that meters the toner, stirrer */
    solid([wall(round([[-1.5, 66.5], [-22, 67.5], [-44, 65], [-51, 54], [-50, 36], [-42, 30], [-24, 29.6], [-17.2, 32]], 6), 2)], Y0, Y1, m.abs, m.cut); solid([wall(round([[-22, 66.5], [-22, 53], [-25, 48]], 4), 1.8)], Y0, Y1, m.abs, m.cut);
    solid([wall([[-24.6, 48.6], [-14.4, 43.6]], 1.9)], Y0, Y1, m.pu);
    solid([wall(round([[12.5, 61.5], [21, 62.5], [30, 66.5], [92, 66.5], [106, 60], [106, 49], [96, 42], [76, 40], [58, 30.5], [36, 28], [25.5, 28.4]], 6), 2)], Y0, Y1, m.abs, m.cut);
    solid([wall([[34.5, 60.5], [31.5, 53], [27.4, 48.9]], 0.9)], Y0, Y1, m.steel); solid([wall(round([[34, 65.5], [36.5, 60], [33, 57.5]], 2), 2.4)], Y0, Y1, m.abs, m.cut);
    // the toner's surface: a powder heaped by the stirrer, uneven in both directions
    const heap = (x0, x1, z, lumps, under) => { const n = 60, h = (x, y) => z(x) + lumps * Math.min(1, (x - x0) / 6, (x1 - x) / 6) * (S.noise.fbm3(x * 0.09 + 9, y * 0.05, 2.5, 4) - 0.5) * 2, top = Array.from({ length: n + 1 }, (_, i) => { const x = x1 + ((x0 - x1) * i) / n; return [x, h(x, Y0)]; }); solid([[...under, ...top]], Y0 + 0.3, Y0 + 0.6, m.toner); const s = S.surface((u, w) => [u, w, h(u, w)], { u: [x0, x1], v: [Y0 + 0.3, Y1], nu: n, nv: 90, rough: 1, coat: 0, add: false }); s.material.dispose(); s.material = m.toner; s.receiveShadow = true; g.add(s); };
    heap(30.3, 104.4, (x) => 49.5 + 3.6 * Math.sin(x * 0.07), 4.5, [...Array.from({ length: 11 }, (_, i) => { const a = 0.84 - (1.9 * i) / 10; return [24.2 + 9.25 * Math.cos(a), 40 + 9.25 * Math.sin(a)]; }), [30.6, 29.6], [36, 29.2], [57.3, 31.8], [75.6, 41.2], [95.6, 43.2], [104.4, 49.6]]); heap(-48.9, -21.4, (x) => 41.6 - 0.035 * (x + 39) ** 2, 2.5, [[-48.9, 36.6], [-48.4, 35], [-46.4, 33.2], [-43.6, 31.5], [-41, 30.9], [-24, 30.6]]);
    const stir = new TH.Group(); stir.position.set(70, 0, 53.5); g.add(stir); solid([circ(0, 0, 1.6, 24)], Y0 - 2, Y1, m.steel, m.steel, stir); solid([wall([[1.4, 0], [10.6, 0.8]], 0.5)], Y0, Y1, m.pu, m.pu, stir);
    /* fuser housing, guides and base */
    solid([wall(round([[-68.5, 29.5], [-68.5, 46], [-76, 54.5], [-95, 54.5], [-102, 46], [-102, 35]], 5), 2.2)], Y0, Y1, m.pps, m.ppsC); solid([wall(round([[-68.5, 21], [-68.5, 3], [-71, 0.6], [-99, 0.6], [-101.5, 3], [-101.5, 21.5]], 3), 2.2)], Y0, Y1, m.pps, m.ppsC);
    solid([wall(curve([[-103.5, 24.8], [-111, 28], [-119.5, 38], [-122.6, 47]]), 1.4)], Y0, Y1, m.pps, m.ppsC); solid([wall(curve([[103.2, -18], [103.2, -6], [102.8, 9.5], [98.6, 18.6], [92.6, 23.6], [87, 26.2]]), 1.4)], Y0, Y1, m.abs, m.cut);
    for (const [a, b] of [[-66, -10], [10, 69]]) solid([wall([[a, 23.4], [b, 23.4]], 1.2)], Y0, Y1, m.zinc); solid([wall([[-124, -6], [98, -6]], 1.6)], Y0, Y1 + 5, m.zinc);
    /* laser scanner: tray, motor and mirror, lenses, folding mirror, laser with its collimator */
    solid([wall(round([[-13, 101], [-13, 76], [-3, 76]], 3), 2.2)], Y0, Y1 + 2, m.lsu, m.cut); solid([wall(round([[6, 76], [109, 76], [109, 101]], 3), 2.2)], Y0, Y1 + 2, m.lsu, m.cut); box(124, 2, 25, 48, Y1 + 1, 88.5, m.lsu);
    box(26, 60, 1.2, 94, 14, 78, m.pcb); [[88, 34, 6], [98, 36, 5], [94, 26, 8]].forEach(([x, y, w]) => box(w, 4, 2, x, y, 79.6, m.rub));
    const IN = 12.4, spin = new TH.Group(), a0 = facetAngle(0), MC = [POLY[0] - IN * Math.cos(a0), POLY[1] - IN * Math.sin(a0)]; spin.position.set(MC[0], MC[1], 0); g.add(spin); const polys = [4, 6, 8].map((n) => { const R = IN / Math.cos(PI / n), p = new TH.Group(); solid([Array.from({ length: n }, (_, i) => [R * Math.cos(((i + 0.5) * TAU) / n), R * Math.sin(((i + 0.5) * TAU) / n)])], 83.6, 89.4, m.mir, m.al, p, 'z'); spin.add(p); return p; }); solid([circ(0, 0, 3.4, 32)], 89.4, 90.6, m.steel, m.steel, spin, 'z'); solid([circ(0, 0, 9.5, 48)], 78.6, 83.4, m.al, m.al, spin, 'z');
    const lens = (x, h, c0, c1, t) => { const n = 24, a = [], b = []; for (let i = 0; i <= n; i++) { const y = -h + (2 * h * i) / n, q = 1 - (y / h) ** 2; a.push([x - t / 2 - c0 * q, y]); b.push([x + t / 2 + c1 * q, y]); } const s = solid([[...a, ...b.reverse()]], 80.5, 92.5, m.lens, m.lens, g, 'z'); s.castShadow = false; for (const e of [-1, 1]) box(7, 4, 12, x, e * (h + 2.4), 83, m.lsu); };
    lens(58, 32, 3.2, -1.6, 5); lens(XL, 60, 3.6, 0.6, 3.6);
    { const q = box(1.6, 2 * 82, 13, XF + 0.4, 0, ZB, m.mir); q.rotation.y = -PI / 4; for (const e of [-1, 1]) box(8, 3, 14, XF, e * 84, 82.5, m.lsu); }
    { const d = Math.atan2(POLY[1] - LAS[1], POLY[0] - LAS[0]), q = new TH.Group(); q.position.set(LAS[0], LAS[1], ZB); q.rotation.z = d; g.add(q); const cyl = (r, l, x, mat) => { const c = mesh(new TH.CylinderGeometry(r, r, l, 40).rotateZ(PI / 2), mat, q); c.position.x = x; }; cyl(4, 9, -3, m.brass); cyl(5, 2.4, -8.6, m.steel); box(1.4, 15, 11.5, -10.8, 0, 0, m.pcb, q); box(10, 9, 5, -3, 0, -6.2, m.lsu, q); box(3, 9, 8, 26, 0, 0, m.lens, q); }
    /* paper: two ribbons on one path, blank up to the drum and printed after it, carrying a sheet texture that slides */
    const ribbon = (i0, i1, tex, side = TH.DoubleSide) => { const pos = [], uv = [], idx = []; for (let i = i0; i <= i1; i++) { const [x, z] = PATH.c[i], u = PATH.s[i] / 337; for (const e of [0, 1]) { pos.push(x, -105 + 210 * e, z); uv.push(e, u); } if (i < i1) { const k = 2 * (i - i0); idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } } const q = new TH.BufferGeometry(); q.setIndex(idx); q.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); q.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); q.computeVertexNormals(); const mat = S.mat('#ffffff', { map: tex, rough: 0.9, coat: 0, side }); mat.alphaTest = 0.5; mesh(q, mat); };
    const t0 = pageTexture(S, false), t1 = pageTexture(S, true); ribbon(0, PATH.nip, t0); ribbon(PATH.nip, PATH.c.length - 1, t1, TH.FrontSide); ribbon(PATH.nip, PATH.c.length - 1, t0, TH.BackSide);
    /* light: the fan of all directions, the line it draws on the drum, and the ray of the moment */
    const E = scanRay(FAN), fanMat = S.mat('c2', { opacity: 0.16, coat: 0 }), tri = (p, ix) => { const q = new TH.BufferGeometry(); q.setAttribute('position', new TH.Float32BufferAttribute(p.flat(), 3)); q.setIndex(ix); q.computeVertexNormals(); mesh(q, fanMat, g, false); };
    tri([[POLY[0], 0, ZB], [XL, E.y2, ZB], [XL, -E.y2, ZB], [XF, E.yf, ZB], [XF, -E.yf, ZB]], [0, 1, 2, 1, 3, 2, 2, 3, 4]); tri([[XF, E.yf, ZB], [XF, -E.yf, ZB], [XF, E.yd, 55], [XF, -E.yd, 55]], [0, 2, 1, 1, 2, 3]);
    bake(TH, g, { of: new Set([m.steel, m.al, m.mag, m.rub, m.rubC, m.foam, m.sil, m.mark]), metal: S.mat('#ffffff', { metal: 1, rough: 0.32, vertexColors: true }), matte: S.mat('#ffffff', { rough: 0.74, coat: 0, vertexColors: true }) }); S.add(g); const px = Math.min(2, window.devicePixelRatio || 1), sc = (p) => p.map((q) => q * 0.05), beam = S.lines([], { c: 'c2', opacity: 1, w: 2.2 * px }), line = S.lines([[sc([XF, -HALF, 55.3]), sc([XF, HALF, 55.3])]], { c: 'c2', opacity: 0.55, w: 1.6 * px });
    const spot = S.sphere([0, 0, 0], 0.045, { c: 'c2', glow: 1.6 });
    return { g, drum, charge, transfer, dev, press, heat, reg1, reg2, feed, ex1, ex2, stir, spin, polys, t0, t1, beam, spot, sc };
  }
  /* The parts of one group that share a material become one mesh: the same picture in far fewer draw calls. */
  function bake(TH, g, duo, turning = false) {
    const own = (m) => turning && duo.of.has(m.material), sets = new Map(); for (const m of g.children) if (m.isMesh && m.visible && !m.material.map && m.geometry.index && m.geometry.attributes.normal) { const k = own(m) ? (m.material.metalness > 0.5 ? 'metal' : 'matte') : m.material.uuid + m.castShadow; if (!sets.has(k)) sets.set(k, []); sets.get(k).push(m); }
    const v = new TH.Vector3(), nm = new TH.Matrix3();
    for (const ms of sets.values()) {
      if (ms.length < 2) continue; const pos = [], nor = [], idx = [], col = [], two = own(ms[0]);
      for (const m of ms) {
        m.updateMatrix(); nm.getNormalMatrix(m.matrix); const b = pos.length / 3, P = m.geometry.attributes.position, N = m.geometry.attributes.normal, I = m.geometry.index;
        for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m.matrix); pos.push(v.x, v.y, v.z); if (two) col.push(m.material.color.r, m.material.color.g, m.material.color.b); v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z); }
        for (let i = 0; i < I.count; i++) idx.push(b + I.getX(i)); g.remove(m); m.geometry.dispose();
      }
      const q = new TH.BufferGeometry(); q.setIndex(idx); q.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); q.setAttribute('normal', new TH.Float32BufferAttribute(nor, 3));
      if (two) q.setAttribute('color', new TH.Float32BufferAttribute(col, 3));
      const one = new TH.Mesh(q, two ? (ms[0].material.metalness > 0.5 ? duo.metal : duo.matte) : ms[0].material); one.castShadow = two || ms[0].castShadow; one.receiveShadow = true; g.add(one);
    }
    for (const c of g.children) if (c.isGroup) bake(TH, c, duo, true);
  }
  const FAC = [4, 6, 8];
  D['laser-engine'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame);
        st.cap2 = L.h('p', 'lab-cap', st.frame); st.g2 = L.h('div', '', st.frame);
        st.leg = L.h('div', '', st.frame);
      }
      const dpi = DPI[v.dpi], fac = FAC[v.fac], e = engine(v.ppm, dpi, fac), phone = (ctx.host.clientWidth || 900) < 560; st.e = e; st.fac = fac;
      L.setText(st.cap1, T(tx`The engine of a laser printer, cut open just inside its near side: covers, side frame and gears are off. It runs twenty times slower than the real one, and the mirror a few thousand times. The green drum turns once for every 94 mm of paper. Round it, in order: a roller that charges it, the laser line that writes on it, a roller with magnets inside that carries toner to it, and a roller under the paper that pulls the toner off; a blade then scrapes the drum clean. The paper goes on between a roller heated by a lamp and a soft one, which melt the toner into it. The laser is really infrared and invisible.`, tx`レーザープリンターのエンジンを、手前の側板のすぐ内側で切り開いたものです。カバー、側板、歯車は外してあります。実物の 20 分の 1 の速さで動き、鏡だけは数千分の 1 です。緑のドラムは、紙が 94 mm 進むごとに 1 回転します。その周りには順に、ドラムを帯電させるローラー、ドラムに書き込むレーザーの線、中に磁石が入ったトナーを運ぶローラー、紙の下からトナーを引きはがすローラーがあり、最後にブレードがドラムをきれいにします。紙はその後、ランプで熱したローラーと柔らかいローラーの間を通り、トナーが溶けて紙に定着します。実際のレーザーは赤外線で、目には見えません。`));
      L.setText(st.cap2, T(tx`What the mirror must do to print at a given speed. Every scan line needs one of its faces, so it must turn faster as the paper speeds up and as the lines get finer. Writing two or four lines at once with beams side by side divides the speed. Drag the gold point.`, tx`ある速さで印刷するために、鏡に求められる回転数です。走査線 1 本ごとに鏡の面が一つ必要なので、紙が速くなるほど、また線が細かくなるほど、速く回らなければなりません。ビームを並べて 2 本または 4 本の線を同時に書けば、その分だけ回転数を下げられます。金色の点をドラッグしてください。`));
      st.g2.replaceChildren();
      const g = L.fig(st.g2, { x: [5, 70], y: [0, 100], aspect: 0.38, maxH: 330, xlabel: T('pages per minute', '毎分の印刷枚数'), ylabel: T('mirror speed (thousand rpm)', '鏡の回転数（千 rpm）') });
      g.rect(5, 50, 65, 50, { c: 'c2', fill: 'c2', fo: 0.08, nostroke: true, layer: 'under' }); g.hline(50, { c: 'c2', dash: '4 4' }); g.text(69, 50, g.small ? T('air-bearing limit', '空気軸受の限界') : T('about the limit of an air-bearing motor', '空気軸受モーターの限界のめやす'), { small: true, anchor: 'end', dy: -7 });
      [[4, 'c3'], [2, 'c4'], [1, 'c1']].forEach(([nb, c]) => g.line(L.sample(5, 70, 40, (q) => engine(q, dpi, fac).rpm / nb / 1000), { c, w: nb === 1 ? 2.8 : 2 }));
      g.handle(v.ppm, Math.min(100, e.rpm / 1000), { c: 'hl', axis: 'x', bounds: [5, 70, 0, 100], label: T('pages per minute', '毎分の印刷枚数'), onDrag: (x) => ctx.set('ppm', clamp(Math.round(x), 5, 70)) });
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('one beam', 'ビーム 1 本') }, { c: 'c4', label: T('two beams', 'ビーム 2 本') }, { c: 'c3', label: T('four beams', 'ビーム 4 本') }]);
      ctx.readout([
        { k: T('paper speed, drum speed', '紙の速さ、ドラムの回転数'), v: tx`\(${fmt(e.v, 0)}\ \mathrm{mm/s},\ ${fmt(e.drumRpm, 0)}\ \mathrm{rpm}\)` },
        { k: T('scan lines per second', '毎秒の走査線の数'), v: tx`\(${fmt(e.lines, 0)}\)` },
        { k: T('mirror speed', '鏡の回転数'), v: tx`\(${fmt(Math.round(e.rpm / 100) * 100, 0)}\ \mathrm{rpm}\)`, tone: e.rpm > 50000 ? 'warn' : 'key' },
        { k: T('laser switched at up to', 'レーザーの切り替えの速さ'), v: tx`\(${fmt(e.clock / 1e6, 0)}\ \mathrm{MHz}\)` },
        { k: T('fuser heat, energy per page', '定着器の熱、1 枚あたりのエネルギー'), v: tx`\(${fmt(e.fuser, 0)}\ \mathrm{W},\ ${fmt(e.energy / 1000, 2)}\ \mathrm{kJ}\)` },
      ], T('Fast printers avoid impossible mirror speeds by writing two or four lines per face with several laser beams side by side. The fuser is why a laser printer dims the lights when it starts: it is a heater of the better part of a kilowatt.', '高速のプリンターは、複数のレーザービームを並べて鏡の 1 面で 2 本から 4 本の線を書くことで、実現できない回転数を避けています。レーザープリンターが動き始めると照明が暗くなるのは、定着器のためです。定着器は 1 キロワット近いヒーターです。'));
      L.view3d(ctx, v, {
        host: st.v3, aspect: phone ? 0.84 : 0.6, maxH: 620, camera: phone ? [-6.8, -28.4, 11.9] : [-5.9, -23, 9.6], target: phone ? [-0.6, -1, 2.3] : [-0.3, -1, 2], fov: 30,
        label: T('3D cutaway of a laser printer engine. Drag to rotate.', 'レーザープリンターのエンジンの 3D 断面。ドラッグで回転できます。'),
        init(S) {
          st.flat = false; const k = (st.eng = buildEngine(S)); st.ph = (PATH.s[PATH.s.length - 1] - 16) % 337; st.th = 0.22;
          const cut = [], lab = (en, jp, p, to, o = {}) => { const l = S.label(T(en, jp), k.sc(p), { small: true, to: k.sc(to), ...o }); if (to[2] < 80) cut.push(l); return l; }, f = -126;
          lab('spinning mirror', '回転する鏡', [116, 0, 128], [92, -2, 90]); if (!phone) lab('laser', 'レーザー', [126, -112, 104], [70, -92, 90]);
          lab('drum', 'ドラム', phone ? [-60, f, 126] : [-62, f, 125], [4, f, 54.4], { align: 'end' }); lab('charge roller', '帯電ローラー', phone ? [-76, f, 108] : [-80, f, 109], [-14, f, 61.5], { align: 'end' });
          lab('fuser', '定着器', [-118, f, 91], [-88, -124, 48.9], { align: 'end' }); lab('transfer roller', '転写ローラー', [-8, f, -22], [0, f, 12], { align: 'end' });
          lab('developer roller', '現像ローラー', [40, f, -22], [26, f, 35]); if (!phone) lab('toner', 'トナー', [116, f, 30], [88, -112, 50]);
          const draw = (dt) => {
            const q = st.e, s = (q.v / 20) * dt; st.ph += s; const turn = (r, R, d) => { r.rotation.y += (d * s) / R; };
            turn(k.drum, 15, 1); turn(k.transfer, 8, -1); turn(k.charge, 6, -1); turn(k.dev, 9, -1.2); turn(k.heat, 12, 1); turn(k.press, 11, -1); turn(k.reg1, 5.7, 1); turn(k.reg2, 5.7, -1); turn(k.feed, 9, -1); turn(k.ex1, 6.8, 1); turn(k.ex2, 4.6, -1); turn(k.stir, 40, -1);
            k.t0.offset.y = k.t1.offset.y = -(st.ph % 337) / 337;
            const A = (4 * PI) / st.fac; st.th += 2 * dt * (q.rpm / 39800) * 1.2; const th = ((((st.th + A / 2) % A) + A) % A) - A / 2; k.spin.rotation.z = facetAngle(0) - st.th / 2; k.polys.forEach((p, i) => { p.visible = FAC[i] === st.fac; });
            const on = Math.abs(th) <= FAN, r = scanRay(th), P = [POLY[0], POLY[1], ZB];
            k.beam.update(on ? [[[LAS[0], LAS[1], ZB], P], [P, [XL, r.y2, ZB]], [[XL, r.y2, ZB], [XF, r.yf, ZB]], [[XF, r.yf, ZB], [XF, r.yd, 55.2]]].map((z) => z.map(k.sc)) : []); k.spot.visible = on; k.spot.at(k.sc([XF, r.yd, 55.2]));
          };
          st.draw = draw; draw(0);
          let hid = ''; S.controls.addEventListener('change', () => { const h = S.camera.position.y < -8 ? '' : '1'; if (h !== hid) { hid = h; for (const l of cut) l.el.dataset.hidden = h; } });      // parts of the section are named only while it is in view
          S.animate((dt) => { if (S.reduced()) return false; draw(Math.min(0.05, dt || 0.016)); return true; });
        },
        update(S) { st.draw(0); S.invalidate(); },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const f2 = L.fig(st.v3, { x: [-130, 116], y: [-24, 108], equal: true, maxH: 420, axes: false, grid: false });
          for (const [x, z, r, c] of [[0, 40, 15, 'c3'], [-12.5, 57, 6, 'ink'], [24.2, 40, 9, 'ink'], [0, 17, 8, 'ink'], [-85, 37.4, 12, 'c2'], [-85, 14, 11, 'ink'], [77, 31, 5.7, 'ink'], [77, 19.4, 5.7, 'ink'], [90, 8.5, 9, 'ink'], [-110.5, 53, 6.8, 'ink']]) f2.circle(x, z, r, { c, w: 2, fill: c, fo: 0.14 });
          f2.poly([[30, 66], [92, 66], [106, 60], [106, 49], [76, 40], [58, 30.5], [36, 28]], { c: 'ink', fill: 'ink', fo: 0.18, w: 1.6 }); f2.line(PATH.c, { c: 'ink', w: 1.6 });
          f2.line([[POLY[0], ZB], [XF, ZB], [XF, 55]], { c: 'c2', w: 2 }); f2.poly([[POLY[0], ZB + 4], [POLY[0] + 22, ZB + 4], [POLY[0] + 22, ZB - 4], [POLY[0], ZB - 4]], { c: 'ink', fill: 'muted', fo: 0.3, w: 1.6 }); f2.seg([XF - 5, ZB - 5], [XF + 5, ZB + 5], { c: 'ink', w: 3 });
          for (const [x, z, s] of [[0, 40, T('drum', 'ドラム')], [70, 55, T('toner', 'トナー')], [-85, 58, T('fuser', '定着器')], [96, 97, T('spinning mirror', '回転する鏡')], [0, 2, T('transfer roller', '転写ローラー')]]) f2.text(x, z, s, { small: true });
        },
      });
    },
  };
})();
