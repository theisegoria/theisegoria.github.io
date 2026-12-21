'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = window.LabDefs = window.LabDefs || {};
  const PI = Math.PI, TAU = 2 * Math.PI, tx = String.raw;
  const nm = (x, d = 3) => fmt(x, d).replace(/−/g, '-');
  const GIBBS = 1.1789797444721672; // (2/π) Si(π), the limiting peak of the partial sums

  /* ================= models (pure mathematics, no DOM) ================= */
  const simpson = (f, a, b, n = 400) => { if (n % 2) n++; const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; };
  const sinc = (t) => (Math.abs(t) < 1e-6 ? 1 - t * t / 6 : Math.sin(t) / t);
  const Si = (x) => simpson(sinc, 0, x, Math.max(40, 2 * Math.ceil(Math.abs(x) * 24)));
  const wrap = (x) => ((x + PI) % TAU + TAU) % TAU - PI;   // into [-π, π)
  // three 2π-periodic functions with their Fourier coefficients f ~ a0/2 + Σ (a_k cos kx + b_k sin kx)
  const FNS = [
    { a0: 0, a: () => 0, b: (k) => (k % 2 ? 4 / (PI * k) : 0), f: (x) => { const y = wrap(x); return Math.abs(y) < 1e-12 || Math.abs(Math.abs(y) - PI) < 1e-12 ? 0 : Math.sign(y); }, E: 1, jump: 0, side: 1, J: 2, yr: [-1.45, 1.45] },
    { a0: 0, a: () => 0, b: (k) => 2 * (k % 2 ? 1 : -1) / k, f: (x) => { const y = wrap(x); return Math.abs(Math.abs(y) - PI) < 1e-12 ? 0 : y; }, E: PI * PI / 3, jump: PI, side: -1, J: 2 * PI, yr: [-4.3, 4.3] },
    { a0: PI, a: (k) => (k % 2 ? -4 / (PI * k * k) : 0), b: () => 0, f: (x) => Math.abs(wrap(x)), E: PI * PI / 3, jump: null, side: 1, J: 0, yr: [-0.35, 3.55] },
  ];
  // partial sum S_N f, or the Fejér mean σ_N f = (S_0 + … + S_N)/(N + 1)
  const partial = (fi, N, x, fej = false) => {
    const F = FNS[fi]; let s = F.a0 / 2;
    for (let k = 1; k <= N; k++) { const ak = F.a(k), bk = F.b(k); if (!ak && !bk) continue; const w = fej ? 1 - k / (N + 1) : 1; s += w * (ak * Math.cos(k * x) + bk * Math.sin(k * x)); }
    return s;
  };
  // Parseval: (1/2π)∫|f|² = a0²/4 + ½ Σ (a_k² + b_k²); energy(fi, N) is the part carried by frequencies up to N
  const energy = (fi, N) => { const F = FNS[fi]; let s = F.a0 * F.a0 / 4; for (let k = 1; k <= N; k++) s += (F.a(k) ** 2 + F.b(k) ** 2) / 2; return s; };
  const dirichlet = (N, x) => { const s = Math.sin(x / 2); return Math.abs(s) < 1e-9 ? 2 * N + 1 : Math.sin((N + 0.5) * x) / s; };
  const fejer = (N, x) => { const s = Math.sin(x / 2); return Math.abs(s) < 1e-9 ? N + 1 : (Math.sin((N + 1) * x / 2) / s) ** 2 / (N + 1); };
  const LEB = {};
  const lebesgue = (N) => (LEB[N] ??= simpson((x) => Math.abs(dirichlet(N, x)), 0, PI, 1600 * (N + 1)) / PI);
  // discrete Fourier transform, directly from the definition, and the radix-2 FFT (n a power of two)
  const dft = (re, im = re.map(() => 0)) => {
    const n = re.length, R = [], I = [];
    for (let k = 0; k < n; k++) { let sr = 0, si = 0; for (let j = 0; j < n; j++) { const a = -TAU * k * j / n, c = Math.cos(a), s = Math.sin(a); sr += re[j] * c - im[j] * s; si += re[j] * s + im[j] * c; } R.push(sr); I.push(si); }
    return [R, I];
  };
  function fft(re0, im0) {
    const n = re0.length, re = re0.slice(), im = (im0 || re0.map(() => 0)).slice(); let ops = 0;
    for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
    for (let len = 2; len <= n; len <<= 1) {
      const ang = -TAU / len;
      for (let i = 0; i < n; i += len) for (let k = 0; k < len / 2; k++) {
        const c = Math.cos(ang * k), s = Math.sin(ang * k), a = i + k, b = a + len / 2;
        const tr = re[b] * c - im[b] * s, ti = re[b] * s + im[b] * c;
        re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti; ops++;
      }
    }
    return [re, im, ops];
  }
  const hann = (n) => Array.from({ length: n }, (_, j) => 0.5 - 0.5 * Math.cos(TAU * j / n));
  const signal = (n, f, win) => { const w = win ? hann(n) : null; return Array.from({ length: n }, (_, j) => Math.cos(TAU * f * j / n) * (w ? w[j] : 1)); };
  const bitrev = (i, m) => { let r = 0; for (let b = 0; b < m; b++) r = (r << 1) | ((i >> b) & 1); return r; };

  window.LabModels = window.LabModels || {};
  window.LabModels['fourier-analysis'] = { simpson, Si, GIBBS, FNS, partial, energy, dirichlet, fejer, lebesgue, dft, fft, hann, signal, bitrev, wrap };

  /* ---------- 1. square wave from odd harmonics ---------- */
  const bk = (k) => 4 / (PI * (2 * k + 1));
  const SN = (x, N) => { let s = 0; for (let k = 0; k < N; k++) s += Math.sin((2 * k + 1) * x) / (2 * k + 1); return 4 * s / PI; };

  D.harmonics = {
    render(ctx, v) {
      const N = Math.round(v.n), xp = PI / (2 * N), peak = SN(xp, N);
      const f = L.fig(ctx.host, { x: [-PI, PI], y: [-1.5, 1.5], piX: true, aspect: 0.46, maxH: 360, xlabel: tx`\(x\)` });
      f.line([[-PI, -1], [0, -1]], { c: 'ink', w: 1.6, op: 0.45 });
      f.line([[0, 1], [PI, 1]], { c: 'ink', w: 1.6, op: 0.45 });
      f.line([[0, -1], [0, 1]], { c: 'ink', w: 1, op: 0.3, dash: '3 3' });
      const kLast = 2 * N - 1;
      f.line(L.sample(-PI, PI, 900, (x) => 4 / PI * Math.sin(kLast * x) / kLast), { c: 'c2', w: 1.3, op: 0.7 });
      f.line(L.sample(-PI, PI, 1400, (x) => SN(x, N)), { c: 'c1', w: 2.4 });
      f.hline(GIBBS, { c: 'hl', w: 1.1, dash: '4 4' });
      f.dot(xp, peak, { c: 'hl', r: 5.5 });
      f.dot(-xp, -peak, { c: 'hl', r: 4, op: 0.8 });
      f.dot(0, 0, { c: 'ink', r: 4.5 });
      f.text(xp, peak, T(`peak ${fmt(peak, 4)}`, `山 ${fmt(peak, 4)}`), { anchor: 'start', dx: 9, dy: -8, small: true });
      // Label sits below the last-term ripple (amplitude 4/(πk) ≤ 0.42), to the right of the jump where S_N is positive.
      f.seg([0.03, -0.09], [0.14, -0.48], { c: 'ink', w: 0.9, op: 0.5 });
      f.text(0.14, -0.5, T(tx`\(S_{${N}}(0)=0\), the midpoint`, tx`\(S_{${N}}(0)=0\)（中点）`), { anchor: 'start', dx: 4, dy: 12, small: true });
      f.text(-PI / 2, GIBBS, T('limit peak 1.179', '極限の山 1.179'), { dy: -6, small: true, c: 'hl' });
      f.hover((x) => ({ x, y: SN(x, N), text: `S(${fmt(x, 3)}) = ${fmt(SN(x, N), 4)}` }));
      L.legend(ctx.host, [{ c: 'ink', label: T('square wave', '矩形波') }, { c: 'c1', label: T(tx`partial sum \(S_{${N}}\)`, tx`部分和 \(S_{${N}}\)`) }, { c: 'c2', label: T(tx`last term added, \(k=${kLast}\)`, tx`最後に加えた項 \(k=${kLast}\)`) }, { c: 'hl', dash: true, label: T(tx`Gibbs limit \(\tfrac2\pi\operatorname{Si}(\pi)\)`, tx`ギブスの極限 \(\tfrac2\pi\operatorname{Si}(\pi)\)`) }]);

      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Zoom on the jump at \(x=0\): the overshoot keeps its height but its width shrinks like \(\pi/2N\).`, tx`\(x=0\) の跳躍を拡大：行き過ぎの高さは残り、幅は \(\pi/2N\) のように縮みます。`));
      const z = L.fig(c1, { x: [0, 1.2], y: [0.5, 1.3], aspect: 0.62, maxH: 280, xlabel: tx`\(x\)` });
      z.hline(1, { c: 'ink', dash: false, w: 1.4, op: 0.45 });
      z.hline(GIBBS, { c: 'hl', w: 1.1, dash: '4 4' });
      for (const M of [Math.max(1, Math.round(N / 4)), Math.max(1, Math.round(N / 2))]) if (M < N) z.line(L.sample(0, 1.2, 300, (x) => SN(x, M)), { c: 'c1', w: 1.2, op: 0.3 });
      z.line(L.sample(0, 1.2, 600, (x) => SN(x, N)), { c: 'c1', w: 2.4 });
      z.seg([0, 0.62], [xp, 0.62], { c: 'hl', w: 2 });
      z.seg([xp, 0.58], [xp, peak], { c: 'hl', w: 1, dash: '2 3' });
      z.dot(xp, peak, { c: 'hl', r: 5 });
      z.text(xp, 0.62, tx`\(\pi/2N=${nm(xp, 3)}\)`, { anchor: 'start', dx: 6, dy: 4, small: true });

      L.setText(L.h('p', 'lab-cap', c2), T(tx`Sine coefficients \(b_k=4/\pi k\): only odd \(k\) occur, and they decay like \(1/k\).`, tx`正弦係数 \(b_k=4/\pi k\)：奇数 \(k\) だけが現れ、\(1/k\) のように減衰します。`));
      const K = Math.max(21, 2 * N + 3);
      const g = L.fig(c2, { x: [0, K], y: [0, 1.4], aspect: 0.62, maxH: 280, xlabel: T(tx`harmonic \(k\)`, tx`調和波の次数 \(k\)`), ylabel: tx`\(b_k\)` });
      for (let k = 1; k <= K; k += 2) {
        const on = k <= kLast;
        g.seg([k, 0], [k, 4 / (PI * k)], { c: on ? (k === kLast ? 'c2' : 'c1') : 'muted', w: g.small ? 2.5 : 4, op: on ? 0.95 : 0.35 });
      }
      g.line(L.sample(1, K, 200, (k) => 4 / (PI * k)), { c: 'muted', w: 1, dash: '3 3' });
      let s2 = 0; for (let k = 0; k < N; k++) s2 += bk(k) ** 2;
      const rel = Math.sqrt(Math.max(0, 1 - s2 / 2));
      ctx.readout([
        { k: T('highest harmonic', '最高次数'), v: String(kLast) },
        { k: T(tx`peak of \(S_{${N}}\)`, tx`\(S_{${N}}\) の山`), v: fmt(peak, 4), tone: 'key' },
        { k: T('overshoot / jump', '行き過ぎ／跳躍幅'), v: fmt((peak - 1) / 2 * 100, 2) + '%' },
        { k: T(tx`relative \(L^2\) error`, tx`相対 \(L^2\) 誤差`), v: fmt(rel, 4), tone: 'good' },
      ], T(tx`The \(L^2\) error tends to \(0\) while the overshoot tends to about \(8.95\%\) of the jump: convergence in mean, not uniform.`, tx`\(L^2\) 誤差は \(0\) に近づきますが、行き過ぎは跳躍幅の約 \(8.95\%\) に近づきます。平均収束であって一様収束ではありません。`));
    },
  };

  /* ---------- 2. convolution ---------- */
  // f is the unit pulse on [-1/2, 1/2]; g is chosen. G is an antiderivative of g, so (f*g)(t) = G(t+1/2) - G(t-1/2).
  const SHAPES = [
    { g: (s) => (Math.abs(s) <= 0.5 ? 1 : 0), G: (s) => L.clamp(s + 0.5, 0, 1), lo: -0.5, hi: 0.5, top: 1.3, name: [tx`unit pulse`, tx`単位パルス`] },
    { g: (s) => (s >= 0 && s <= 1 ? 2 * s : 0), G: (s) => L.clamp(s, 0, 1) ** 2, lo: 0, hi: 1, top: 2.3, name: [tx`ramp \(2s\) on \([0,1]\)`, tx`\([0,1]\) 上の傾斜 \(2s\)`] },
    { g: (s) => (s >= 0 ? Math.exp(-s) : 0), G: (s) => (s > 0 ? 1 - Math.exp(-s) : 0), lo: 0, hi: 8, top: 1.3, name: [tx`decay \(e^{-s}\) for \(s\ge0\)`, tx`\(s\ge0\) で減衰 \(e^{-s}\)`] },
  ];
  D.convolution = {
    render(ctx, v) {
      const S = SHAPES[Math.round(v.shape ?? 0)] || SHAPES[0], t = v.t;
      const conv = (tt) => S.G(tt + 0.5) - S.G(tt - 0.5);
      const X0 = -2.2, X1 = 3.2;
      L.setText(L.h('p', 'lab-cap', ctx.host), T(tx`Top: \(f(\tau)\) and the reflected, shifted \(g(t-\tau)\). The shaded product has area \((f*g)(t)\).`, tx`上：\(f(\tau)\) と反転して移動した \(g(t-\tau)\)。塗られた積の面積が \((f*g)(t)\) です。`));
      const a = L.fig(ctx.host, { x: [X0, X1], y: [0, S.top], aspect: 0.34, maxH: 250, minH: 180, xlabel: tx`\(\tau\)` });
      const gs = (tau) => S.g(t - tau);
      const fr = (tau) => (Math.abs(tau) <= 0.5 ? 1 : 0);
      if (v.shape > 0) a.line(L.sample(X0, X1, 900, (tau) => S.g(tau)), { c: 'muted', w: 1.2, dash: '4 4', op: 0.8 });
      a.area(L.sample(X0, X1, 1100, (tau) => fr(tau) * gs(tau)), { c: 'hl', fo: 0.5 });
      a.line(L.sample(X0, X1, 1100, fr), { c: 'c1', w: 2.4 });
      a.line(L.sample(X0, X1, 1100, gs), { c: 'c2', w: 2.4 });
      a.vline(t, { c: 'c2', w: 1, dash: '2 3' });
      a.text(-0.5, 1, tx`\(f(\tau)\)`, { dy: -7, dx: -4, anchor: 'end', c: 'c1' });
      const gl = v.shape === 1 ? [t - 1, 2, 'end', -6] : v.shape === 2 ? [t, 1, 'start', 6] : [t + 0.5, 1, 'start', 4];
      a.text(L.clamp(gl[0], X0 + 0.2, X1 - 0.2), gl[1], tx`\(g(t-\tau)\)`, { dy: -7, dx: gl[3], anchor: gl[2], c: 'c2' });
      a.handle(t, S.top * 0.08, { c: 'c2', axis: 'x', bounds: [-1.5, 2.5, 0, S.top], label: T('Shift t', 'ずれ t'), onDrag: (x) => ctx.set('t', x) });

      L.setText(L.h('p', 'lab-cap', ctx.host), T(tx`Bottom: the convolution as a function of the shift \(t\).`, tx`下：ずれ \(t\) の関数としての畳み込み。`));
      const b = L.fig(ctx.host, { x: [X0, X1], y: [0, 1.15], aspect: 0.3, maxH: 230, minH: 170, xlabel: tx`\(t\)` });
      b.area(L.sample(X0, X1, 800, conv), { c: 'c4', fo: 0.12 });
      b.line(L.sample(X0, X1, 800, conv), { c: 'c4', w: 2.4 });
      b.seg([t, 0], [t, conv(t)], { c: 'hl', w: 2 });
      b.dot(t, conv(t), { c: 'hl', r: 6 });
      b.text(t, conv(t), fmt(conv(t), 3), { anchor: 'start', dx: 10, dy: -4, small: true });
      b.handle(t, 0.06, { c: 'c2', axis: 'x', bounds: [-1.5, 2.5, 0, 1], label: T('Shift t', 'ずれ t'), onDrag: (x) => ctx.set('t', x) });
      b.hover((x) => ({ x, y: conv(x), text: `(f * g)(${fmt(x, 2)}) = ${fmt(conv(x), 3)}` }));
      const leg = [{ c: 'c1', label: T(tx`\(f\): unit pulse`, tx`\(f\)：単位パルス`) }, { c: 'c2', label: tx`\(g\): ` + T(S.name[0], S.name[1]) }, { kind: 'fill', c: 'hl', label: T(tx`product \(f(\tau)g(t-\tau)\)`, tx`積 \(f(\tau)g(t-\tau)\)`) }, { c: 'c4', label: tx`\(f*g\)` }];
      if (v.shape > 0) leg.splice(2, 0, { c: 'muted', dash: true, label: T(tx`\(g(\tau)\) before reflection`, tx`反転前の \(g(\tau)\)`) });
      L.legend(ctx.host, leg);
      ctx.readout([{ k: tx`\(t\)`, v: fmt(t, 2) }, { k: T(tx`\((f*g)(t)\) = shaded area`, tx`\((f*g)(t)\) = 塗られた面積`), v: fmt(conv(t), 4), tone: 'key' }, { k: tx`\(\int f*g=\int f\cdot\int g\)`, v: '1' }],
        v.shape > 0 ? T(tx`Drag either orange handle. The dashed \(g(\tau)\) is flipped before it slides, so the output leans the other way.`, tx`橙のハンドルをドラッグできます。破線の \(g(\tau)\) は移動の前に反転されるため、出力の傾きの向きが変わります。`) : T(tx`Drag either orange handle. For two unit pulses the overlap length is \(1-|t|\), a triangle.`, tx`橙のハンドルをドラッグできます。2つの単位パルスでは重なりの長さは \(1-|t|\) で、三角形になります。`));
    },
  };

  /* ---------- 3. sampling and aliasing ---------- */
  D.sampling = {
    render(ctx, v) {
      const fq = v.f, fs = v.fs, nyq = fs / 2;
      const al = Math.abs((((fq + nyq) % fs) + fs) % fs - nyq);
      const aliased = Math.abs(al - fq) > 1e-9;
      L.h('p', 'lab-cap', ctx.host, T('One second of signal. Every sample of the fast cosine also lies on the slow dashed cosine.', '1秒間の信号。速い余弦波の標本はすべて、遅い破線の余弦波の上にもあります。'));
      const a = L.fig(ctx.host, { x: [0, 1], y: [-1.35, 1.35], aspect: 0.36, maxH: 280, minH: 190, xlabel: T(tx`time \(t\) (s)`, tx`時間 \(t\)（秒）`) });
      a.line(L.sample(0, 1, 1200, (x) => Math.cos(TAU * fq * x)), { c: 'c1', w: 1.8 });
      if (aliased) a.line(L.sample(0, 1, 600, (x) => Math.cos(TAU * al * x)), { c: 'c2', w: 2.4, dash: '6 4' });
      for (let n = 0; n <= fs; n++) {
        const tt = n / fs, y = Math.cos(TAU * fq * tt);
        a.seg([tt, 0], [tt, y], { c: 'hl', w: 1.4, op: 0.8 });
        a.dot(tt, y, { c: 'hl', r: a.small ? 3.5 : 4.5 });
      }
      a.hover((x) => ({ x, text: `t = ${fmt(x, 3)}: cos(2πft) = ${fmt(Math.cos(TAU * fq * x), 3)}` }));
      L.legend(ctx.host, [{ c: 'c1', label: T(`signal, ${fmt(fq)} Hz`, `信号 ${fmt(fq)} Hz`) }, { kind: 'dot', c: 'hl', label: T(`samples, ${fs} per second`, `標本（毎秒 ${fs} 個）`) }].concat(aliased ? [{ c: 'c2', dash: true, label: T(`alias, ${fmt(al)} Hz`, `エイリアス ${fmt(al)} Hz`) }] : []));

      L.setText(L.h('p', 'lab-cap', ctx.host), T(tx`Frequency axis: sampling copies the spectrum to \(kf_s\pm f\). Only the copy inside \([0,f_s/2]\) is seen.`, tx`周波数軸：標本化はスペクトルを \(kf_s\pm f\) に複製します。見えるのは \([0,f_s/2]\) 内の複製だけです。`));
      const F1 = Math.max(fs + fq, fq + 2, 2 * fs) + 1;
      const b = L.fig(ctx.host, { x: [0, F1], y: [0, 1.35], aspect: 0.26, maxH: 210, minH: 170, xlabel: T('frequency (Hz)', '周波数（Hz）'), ticksY: [] });
      b.rect(0, 0, nyq, 1.35, { c: 'c3', fo: 0.12, nostroke: true, layer: 'under' });
      b.vline(nyq, { c: 'c3', w: 1.4, dash: '4 3' });
      b.text(nyq, 1.35, tx`\(f_s/2\)`, { dy: 14, dx: 4, anchor: 'start', small: true, c: 'c3' });
      for (let k = 1; k * fs <= F1 + fq; k++) {
        b.vline(k * fs, { c: 'muted', w: 1, dash: '2 4' });
        b.text(k * fs, 1.35, k === 1 ? tx`\(f_s\)` : tx`\(${k}f_s\)`, { dy: 14, dx: 4, anchor: 'start', small: true, c: 'muted' });
        for (const s of [-1, 1]) { const x = k * fs + s * fq; if (x > 1e-9 && x < F1) { b.seg([x, 0], [x, 0.55], { c: 'muted', w: 2.4, op: 0.7 }); b.dot(x, 0.55, { c: 'muted', r: 3 }); } }
      }
      b.seg([fq, 0], [fq, 1], { c: 'c1', w: 3 }); b.dot(fq, 1, { c: 'c1', r: 4.5 });
      b.text(fq, 1, tx`\(f\)`, { dy: -8, c: 'c1' });
      if (aliased) {
        b.seg([al, 0], [al, 0.8], { c: 'c2', w: 3 }); b.dot(al, 0.8, { c: 'c2', r: 4.5 });
        b.text(al, 0.8, T('seen', '見える'), { dy: -8, c: 'c2', small: true });
        b.arrow([fq, 0.22], [al + (fq > al ? 0.25 : -0.25), 0.22], { c: 'c2', w: 1.5, dash: '4 3' });
      }
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`signal line at \(f\)`, tx`信号の線 \(f\)`) }, { c: 'muted', label: T(tx`copies at \(kf_s\pm f\)`, tx`\(kf_s\pm f\) にある複製`) }, { kind: 'fill', c: 'c3', label: T(tx`visible band \([0,f_s/2]\)`, tx`見える帯域 \([0,f_s/2]\)`) }].concat(aliased ? [{ c: 'c2', label: T('the copy that is seen', '見える複製') }] : []));
      ctx.readout([
        { k: T(tx`Nyquist frequency \(f_s/2\)`, tx`ナイキスト周波数 \(f_s/2\)`), v: fmt(nyq) + ' Hz' },
        { k: T('apparent frequency', '見かけの周波数'), v: fmt(al) + ' Hz', tone: aliased ? 'warn' : 'good' },
        { k: T('samples per period', '1周期あたりの標本数'), v: fmt(fs / fq, 2) },
      ], Math.abs(fq - nyq) < 1e-9 ? T(tx`Exactly at \(f_s/2\) the samples alternate \(\pm1\); a sine of this frequency would give all zeros, so this case is already ambiguous.`, tx`ちょうど \(f_s/2\) では標本は \(\pm1\) を交互に取ります。同じ周波数の正弦波なら標本はすべて \(0\) になるので、この場合もすでに曖昧です。`)
        : aliased ? T(tx`\(f\) is above \(f_s/2\), so it folds back into the band and masquerades as the dashed cosine.`, tx`\(f\) が \(f_s/2\) を超えているため、帯域内に折り返され、破線の余弦波に化けます。`)
          : T(tx`\(f\) is below \(f_s/2\): the samples determine this cosine among all band-limited signals.`, tx`\(f\) は \(f_s/2\) 未満です。帯域制限された信号の中で、標本がこの余弦波を決定します。`));
    },
  };

  /* ---------- shared: the three test functions drawn without false vertical lines at the jumps ---------- */
  const FNAME = [[tx`square wave \(\operatorname{sgn}x\)`, tx`矩形波 \(\operatorname{sgn}x\)`], [tx`sawtooth \(f(x)=x\)`, tx`のこぎり波 \(f(x)=x\)`], [tx`triangle wave \(f(x)=|x|\)`, tx`三角波 \(f(x)=|x|\)`]];
  const drawTarget = (g, fi, o = {}) => {
    const st = { c: 'ink', w: 1.6, op: 0.45, ...o };
    if (fi === 0) { g.line([[-PI, -1], [0, -1]], st); g.line([[0, 1], [PI, 1]], st); }
    else if (fi === 1) g.line([[-PI, -PI], [PI, PI]], st);
    else g.line([[-PI, PI], [0, 0], [PI, PI]], st);
  };

  /* ---------- 4. Dirichlet and Fejér kernels ---------- */
  D['fa-dirichlet'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const N = Math.round(v.N), fi = Math.round(v.fn), F = FNS[fi], x0 = v.x0, top = 2 * N + 1;
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`The kernels \(D_N\) and \(F_N\), each with mean \(1\) over a period: \(S_Nf=f*D_N\), \(\sigma_Nf=f*F_N\).`, tx`核 \(D_N\) と \(F_N\)。どちらも1周期の平均は \(1\) で、\(S_Nf=f*D_N\)、\(\sigma_Nf=f*F_N\) です。`));
      const k = L.fig(c1, { x: [-PI, PI], y: [-0.3 * top, 1.1 * top], piX: true, aspect: 0.8, maxH: 340, xlabel: tx`\(t\)` });
      k.hline(0, { c: 'ink', w: 1, op: 0.4, layer: 'under' });
      k.area(L.sample(-PI, PI, 700, (t) => fejer(N, t)), { c: 'c2', fo: 0.16 });
      k.line(L.sample(-PI, PI, 700, (t) => fejer(N, t)), { c: 'c2', w: 2.2 });
      k.line(L.sample(-PI, PI, 1400, (t) => dirichlet(N, t)), { c: 'c1', w: 2 });
      k.text(0, top, tx`\(2N+1=${top}\)`, { anchor: 'start', dx: 9, dy: 6, small: true, c: 'c1', layer: 'main' });
      k.text(-0.55, N + 1, tx`\(N+1\)`, { anchor: 'end', dx: -6, dy: 4, small: true, c: 'c2', layer: 'main' });

      L.setText(L.h('p', 'lab-cap', c2), T(tx`${FNAME[fi][0]} with \(S_Nf\) and \(\sigma_Nf\). Drag the gold point \(x\).`, tx`${FNAME[fi][1]} と \(S_Nf\)、\(\sigma_Nf\)。金色の点 \(x\) をドラッグできます。`));
      const g = L.fig(c2, { x: [-PI, PI], y: F.yr, piX: true, aspect: 0.8, maxH: 340, xlabel: tx`\(x\)` });
      drawTarget(g, fi);
      g.vline(x0, { c: 'hl', w: 1.1, dash: '2 3', layer: 'under' });
      g.handle(x0, F.yr[0] + 0.07 * (F.yr[1] - F.yr[0]), { c: 'hl', axis: 'x', bounds: [-3.1, 3.1, F.yr[0], F.yr[1]], label: T('Point x', '点 x'), onDrag: (x) => ctx.set('x0', x) });
      const drawAt = (M) => {
        g.clear('over');
        g.line(L.sample(-PI, PI, 900, (x) => partial(fi, M, x)), { c: 'c1', w: 2, layer: 'over' });
        g.line(L.sample(-PI, PI, 700, (x) => partial(fi, M, x, true)), { c: 'c2', w: 2.4, layer: 'over' });
        g.dot(x0, partial(fi, M, x0), { c: 'c1', r: 5 });
        g.dot(x0, partial(fi, M, x0, true), { c: 'c2', r: 5 });
        g.dot(x0, F.f(x0), { c: 'hl', r: 4, hollow: true });
      };
      const bar = L.h('div', '', ctx.host);
      const DUR = 4;
      st.anim = L.animator(bar, (dt, t, lab) => {
        const M = Math.min(N, Math.floor((t / DUR) * (N + 1)));
        drawAt(M); lab.textContent = t < DUR ? `N = ${M}` : '';
        return t < DUR;
      }, { autoplay: false, once: true, duration: DUR, initialT: DUR, playLabel: T('Play N from 0', 'N を 0 から再生') });
      L.legend(ctx.host, [{ c: 'c1', label: T(tx`Dirichlet kernel \(D_N\) and partial sum \(S_Nf\)`, tx`ディリクレ核 \(D_N\) と部分和 \(S_Nf\)`) }, { c: 'c2', label: T(tx`Fejér kernel \(F_N\) and Cesàro mean \(\sigma_Nf\)`, tx`フェイエール核 \(F_N\) とチェザロ平均 \(\sigma_Nf\)`) }, { c: 'ink', label: T(tx`the function \(f\)`, tx`関数 \(f\)`) }]);
      const sN = partial(fi, N, x0), sig = partial(fi, N, x0, true);
      let mx = -Infinity, mn = Infinity; for (let i = 0; i <= 600; i++) { const y = partial(fi, N, -PI + TAU * i / 600, true); mx = Math.max(mx, y); mn = Math.min(mn, y); }
      const fmax = fi === 0 ? 1 : PI, fmin = fi === 0 ? -1 : fi === 1 ? -PI : 0;
      ctx.readout([
        { k: tx`\(S_{${N}}f(x)\)`, v: fmt(sN, 4), tone: 'key' },
        { k: tx`\(\sigma_{${N}}f(x)\)`, v: fmt(sig, 4) },
        { k: T(tx`Dirichlet limit \(\tfrac12(f(x^+)+f(x^-))\)`, tx`ディリクレの極限 \(\tfrac12(f(x^+)+f(x^-))\)`), v: fmt(F.f(x0), 4) },
        { k: T(tx`Lebesgue constant \(L_{${N}}=\tfrac1{2\pi}\int|D_{${N}}|\)`, tx`ルベーグ定数 \(L_{${N}}=\tfrac1{2\pi}\int|D_{${N}}|\)`), v: fmt(lebesgue(N), 4) },
        { k: T(tx`range of \(\sigma_{${N}}f\)`, tx`\(\sigma_{${N}}f\) の値域`), v: tx`\([${nm(mn, 3)},\ ${nm(mx, 3)}]\)`, tone: mx <= fmax + 1e-9 && mn >= fmin - 1e-9 ? 'good' : 'warn' },
      ], T(tx`\(F_N\ge0\), so \(\sigma_Nf\) never leaves \([\min f,\max f]\); \(D_N\) changes sign and \(\int|D_N|\) grows like \(\tfrac4{\pi^2}\ln N\), which is what lets \(S_Nf\) overshoot.`, tx`\(F_N\ge0\) なので \(\sigma_Nf\) は \([\min f,\max f]\) の外に出ません。\(D_N\) は符号を変え、\(\int|D_N|\) は \(\tfrac4{\pi^2}\ln N\) のように増えるので、\(S_Nf\) は行き過ぎることができます。`));
    },
  };

  /* ---------- 5. Gibbs overshoot and Parseval's identity ---------- */
  const SICURVE = (() => { const n = 480, T1 = 4 * PI, out = [[0, 0]]; let s = 0; for (let i = 1; i <= n; i++) { const a = T1 * (i - 1) / n, b = T1 * i / n; s += (b - a) / 6 * (sinc(a) + 4 * sinc((a + b) / 2) + sinc(b)); out.push([b, s / PI]); } return out; })();
  const ZETA = [
    [tx`\(\sum_{k\ \mathrm{odd}}\frac1{k^2}=\frac{\pi^2}8\)`, PI * PI / 8, (N) => { let s = 0; for (let k = 1; k <= N; k += 2) s += 1 / (k * k); return s; }],
    [tx`\(\sum_{k\ge1}\frac1{k^2}=\frac{\pi^2}6\)`, PI * PI / 6, (N) => { let s = 0; for (let k = 1; k <= N; k++) s += 1 / (k * k); return s; }],
    [tx`\(\sum_{k\ \mathrm{odd}}\frac1{k^4}=\frac{\pi^4}{96}\)`, PI ** 4 / 96, (N) => { let s = 0; for (let k = 1; k <= N; k += 2) s += 1 / k ** 4; return s; }],
  ];
  D['fa-gibbs'] = {
    render(ctx, v) {
      const N = Math.round(v.N), fi = Math.round(v.fn), F = FNS[fi];
      L.setText(L.h('p', 'lab-cap', ctx.host), T(tx`${FNAME[fi][0]} and its partial sum \(S_{${N}}f\) with frequencies up to \(N=${N}\).`, tx`${FNAME[fi][1]} と、周波数 \(N=${N}\) までの部分和 \(S_{${N}}f\)。`));
      const top = L.fig(ctx.host, { x: [-PI, PI], y: F.yr, piX: true, aspect: 0.34, maxH: 250, minH: 170, xlabel: tx`\(x\)` });
      drawTarget(top, fi);
      top.line(L.sample(-PI, PI, 1600, (x) => partial(fi, N, x)), { c: 'c1', w: 2 });
      if (F.jump !== null) { top.vline(F.jump === 0 ? 0 : PI - 0.004, { c: 'c2', w: 1.2, dash: '3 3' }); }
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      let peakN = null, errMax = 0;
      if (F.jump !== null) {
        L.setText(L.h('p', 'lab-cap', c1), T(tx`The error next to the jump, \((S_Nf-f)/J\), against \(u=N\times\)distance from the jump: for every function it approaches \(\operatorname{Si}(u)/\pi-\tfrac12\).`, tx`跳躍の隣の誤差 \((S_Nf-f)/J\) を、跳躍からの距離の \(N\) 倍 \(u\) に対して描いたもの。どの関数でも \(\operatorname{Si}(u)/\pi-\tfrac12\) に近づきます。`));
        const z = L.fig(c1, { x: [0, 4 * PI], y: [-0.52, 0.15], aspect: 0.82, maxH: 320, xlabel: tx`\(u\)`, ticksX: [[PI, 'π'], [2 * PI, '2π'], [3 * PI, '3π'], [4 * PI, '4π']] });
        z.hline(0, { c: 'ink', w: 1.3, op: 0.45 });
        z.hline(GIBBS / 2 - 0.5, { c: 'hl', w: 1.1, dash: '4 4' });
        z.line(SICURVE.map(([u, y]) => [u, y - 0.5]), { c: 'c2', w: 2.2, dash: '6 4' });
        const curve = (M) => L.sample(0.001, Math.min(4 * PI, 0.98 * PI * M), 500, (u) => { const x = F.jump + F.side * u / M; return (partial(fi, M, x) - F.f(x)) / F.J; });
        for (const M of [Math.max(1, Math.round(N / 4)), Math.max(1, Math.round(N / 2))]) if (M < N) z.line(curve(M), { c: 'c1', w: 1.1, op: 0.3 });
        const cv = curve(N); z.line(cv, { c: 'c1', w: 2.4 });
        peakN = cv.reduce((m, p) => Math.max(m, p[1]), -Infinity);
        z.text(4 * PI, GIBBS / 2 - 0.5, tx`\(\operatorname{Si}(\pi)/\pi-\tfrac12=0.0895\)`, { anchor: 'end', dy: -7, small: true, c: 'hl', layer: 'main' });
      } else {
        L.setText(L.h('p', 'lab-cap', c1), T(tx`No jump, no Gibbs: the error \(S_Nf-f\) stays inside \(\pm\sum_{k>N}|a_k|\), which tends to \(0\).`, tx`跳躍がなければギブス現象もありません。誤差 \(S_Nf-f\) は \(\pm\sum_{k>N}|a_k|\) の中にとどまり、それは \(0\) に近づきます。`));
        let tail = 0; for (let k = N + 1; k < 20000; k++) tail += Math.abs(F.a(k));
        const yy = Math.max(0.02, tail * 1.25);
        const z = L.fig(c1, { x: [-PI, PI], y: [-yy, yy], piX: true, aspect: 0.82, maxH: 320, xlabel: tx`\(x\)` });
        z.hline(tail, { c: 'hl', w: 1.1, dash: '4 4' }); z.hline(-tail, { c: 'hl', w: 1.1, dash: '4 4' });
        z.hline(0, { c: 'ink', w: 1, op: 0.4, layer: 'under' });
        const err = L.sample(-PI, PI, 900, (x) => partial(fi, N, x) - F.f(x));
        errMax = err.reduce((m, p) => Math.max(m, Math.abs(p[1])), 0);
        z.line(err, { c: 'c1', w: 2.2 });
        z.text(PI, tail, tx`\(\sum_{k>N}|a_k|=${nm(tail, 4)}\)`, { anchor: 'end', dy: -7, small: true, c: 'hl', layer: 'main' });
      }
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Parseval: the energy \(\tfrac1{2\pi}\int|f|^2\) split by frequency. Bars: share in each \(k\); line: running total.`, tx`パーセバル：エネルギー \(\tfrac1{2\pi}\int|f|^2\) を周波数ごとに分けたもの。棒は各 \(k\) の割合、線は累計です。`));
      const K = 40;
      const p = L.fig(c2, { x: [-0.6, K + 0.6], y: [0, 1.08], aspect: 0.82, maxH: 320, xlabel: T(tx`frequency \(k\)`, tx`周波数 \(k\)`) });
      p.hline(1, { c: 'ink', w: 1.3, dash: '5 4' });
      const cum = [];
      for (let kk = 0; kk <= K; kk++) {
        const e = kk === 0 ? F.a0 * F.a0 / 4 : (F.a(kk) ** 2 + F.b(kk) ** 2) / 2;
        if (e > 0) p.rect(kk - 0.32, 0, 0.64, e / F.E, { c: kk <= N ? 'c1' : 'muted', fo: kk <= N ? 0.55 : 0.2, w: 0.6 });
        cum.push([kk, energy(fi, kk) / F.E]);
      }
      p.line(cum, { c: 'c3', w: 2 });
      if (N <= K) p.dot(N, energy(fi, N) / F.E, { c: 'hl', r: 5.5 });
      p.handle(Math.min(N, K), 0.04, { c: 'hl', axis: 'x', snap: 1, bounds: [1, K, 0.04, 0.04], label: T('Frequency N', '周波数 N'), onDrag: (x) => ctx.set('N', x) });
      L.legend(ctx.host, [{ c: 'ink', label: tx`\(f\)` }, { c: 'c1', label: T(tx`partial sum \(S_Nf\)`, tx`部分和 \(S_Nf\)`) }].concat(F.jump !== null ? [{ c: 'c2', dash: true, label: T(tx`universal limit \(\operatorname{Si}(u)/\pi-\tfrac12\)`, tx`普遍的な極限 \(\operatorname{Si}(u)/\pi-\tfrac12\)`) }] : []).concat([{ c: 'c3', label: T('energy captured', '取り込まれたエネルギー') }]));
      const EN = energy(fi, N), Z = ZETA[fi];
      ctx.readout([
        F.jump !== null ? { k: T('overshoot / jump', '行き過ぎ／跳躍幅'), v: fmt(peakN * 100, 2) + '%', tone: 'key' } : { k: T(tx`\(\max|S_Nf-f|\)`, tx`\(\max|S_Nf-f|\)`), v: fmt(errMax, 4), tone: 'key' },
        { k: tx`\(\tfrac1{2\pi}\int|f|^2\)`, v: fmt(F.E, 5) },
        { k: T(tx`energy up to \(N\)`, tx`\(N\) までのエネルギー`), v: fmt(EN, 5) },
        { k: T(tx`mean square error \(\tfrac1{2\pi}\int|f-S_Nf|^2\)`, tx`平均2乗誤差 \(\tfrac1{2\pi}\int|f-S_Nf|^2\)`), v: fmt(F.E - EN, 4), tone: 'good' },
        { k: Z[0], v: `${fmt(Z[2](Math.max(N, 1)), 5)} → ${fmt(Z[1], 5)}` },
      ], F.jump !== null ? T(tx`The mean square error tends to \(0\) like \(1/N\) while the overshoot tends to \(\operatorname{Si}(\pi)/\pi-\tfrac12\approx8.95\%\) of the jump, whatever the function and whatever the size of the jump.`, tx`平均2乗誤差は \(1/N\) のように \(0\) に近づきますが、行き過ぎは関数や跳躍の大きさによらず、跳躍幅の \(\operatorname{Si}(\pi)/\pi-\tfrac12\approx8.95\%\) に近づきます。`)
        : T(tx`For a continuous, piecewise smooth \(f\) the coefficients decay like \(1/k^2\), the series converges uniformly, and Parseval turns the energy into \(\sum_{k\ \mathrm{odd}}k^{-4}=\pi^4/96\).`, tx`連続で区分的に滑らかな \(f\) では係数が \(1/k^2\) のように減衰し、級数は一様収束します。パーセバルの等式はエネルギーを \(\sum_{k\ \mathrm{奇数}}k^{-4}=\pi^4/96\) に変えます。`));
    },
  };

  /* ---------- 6. the discrete Fourier transform and the FFT ---------- */
  D['fa-dft'] = {
    render(ctx, v) {
      const m = Math.round(v.logn), n = 2 ** m, fq = v.freq, win = Math.round(v.win) === 1;
      const x = signal(n, fq, win), [Re, Im, ops] = fft(x), mag = Re.map((r, k) => Math.hypot(r, Im[k]));
      L.setText(L.h('p', 'lab-cap', ctx.host), T(tx`\(n=${n}\) samples \(x_j=\cos(2\pi fj/n)\)${win ? tx` times the Hann window` : ''}, \(j=0,\dots,n-1\). The faded copy is what the DFT assumes comes next: it treats the block as one period.`, tx`\(n=${n}\) 個の標本 \(x_j=\cos(2\pi fj/n)\)${win ? tx`（ハン窓を掛けたもの）` : ''}、\(j=0,\dots,n-1\)。薄い複製は DFT が次に来ると仮定するもので、DFT はこの区間を1周期として扱います。`));
      const a = L.fig(ctx.host, { x: [-0.5, 2 * n - 0.5], y: [-1.3, 1.3], aspect: 0.3, maxH: 230, minH: 170, xlabel: T(tx`sample \(j\)`, tx`標本 \(j\)`) });
      a.hline(0, { c: 'ink', w: 1, op: 0.35, layer: 'under' });
      a.vline(n - 0.5, { c: 'c2', w: 1.2, dash: '4 3', layer: 'under' });
      if (win) a.line(L.sample(0, n, 300, (t) => 0.5 - 0.5 * Math.cos(TAU * t / n)), { c: 'muted', w: 1.2, dash: '4 4' });
      a.line(L.sample(0, n - 1, 600, (t) => Math.cos(TAU * fq * t / n) * (win ? 0.5 - 0.5 * Math.cos(TAU * t / n) : 1)), { c: 'c1', w: 1.4, op: 0.7 });
      for (let j = 0; j < 2 * n; j++) {
        const y = x[j % n], first = j < n;
        a.seg([j, 0], [j, y], { c: first ? 'hl' : 'muted', w: n > 32 ? 1 : 1.6, op: first ? 0.9 : 0.45 });
        a.dot(j, y, { c: first ? 'hl' : 'muted', r: n > 32 ? 2.2 : 3.4, op: first ? 1 : 0.5 });
      }
      a.text(n - 0.5, 1.3, T('next period', '次の周期'), { anchor: 'start', dx: 6, dy: 14, small: true, c: 'c2', layer: 'main' });
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`\(|X_k|\) for \(k=0,\dots,n-1\). Drag the orange marker to change \(f\); a whole number of cycles gives two clean lines at \(k=f\) and \(n-f\).`, tx`\(k=0,\dots,n-1\) の \(|X_k|\)。橙の目印をドラッグすると \(f\) が変わります。周期がちょうど整数個なら、\(k=f\) と \(n-f\) の2本だけになります。`));
      const sp = L.fig(c1, { x: [-0.7, n - 0.3], y: [0, n * 0.58], aspect: 0.8, maxH: 320, xlabel: T(tx`frequency bin \(k\)`, tx`周波数ビン \(k\)`), ylabel: tx`\(|X_k|\)` });
      const fm = ((fq % n) + n) % n;
      sp.vline(fm, { c: 'c2', w: 1.2, dash: '4 3', layer: 'under' });
      if (fm > 1e-9) sp.vline(n - fm, { c: 'c2', w: 1, dash: '2 4', op: 0.6, layer: 'under' });
      const bw = Math.min(0.7, 0.8);
      mag.forEach((M, k) => sp.rect(k - bw / 2, 0, bw, M, { c: 'c1', fo: 0.55, w: n > 32 ? 0 : 0.8, nostroke: n > 32 }));
      sp.hline(n / 2, { c: 'muted', w: 1, dash: '5 4' });
      sp.text(n - 0.3, n / 2, tx`\(n/2\)`, { anchor: 'end', dy: -6, small: true, c: 'muted', layer: 'main' });
      sp.handle(Math.min(fq, n - 0.3), n * 0.04, { c: 'c2', axis: 'x', snap: 0.25, bounds: [0, Math.min(12, n - 0.5), 0, n], label: T('Frequency f', '周波数 f'), onDrag: (xx) => ctx.set('freq', xx) });
      sp.hover((xx) => { const k = Math.round(xx); if (k < 0 || k >= n) return null; return { x: k, y: mag[k], text: `|X_${k}| = ${fmt(mag[k], 3)}` }; });
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Cost in complex multiplications: \(n^2\) for the definition, \(\tfrac n2\log_2n\) for the FFT (log scales).`, tx`複素数の掛け算の回数：定義どおりなら \(n^2\)、FFT なら \(\tfrac n2\log_2n\)（対数目盛）。`));
      const cst = L.fig(c2, { x: [2.5, 20.5], y: [0, 12.6], aspect: 0.8, maxH: 320, xlabel: tx`\(\log_2n\)`, ticksX: [[4, '4'], [8, '8'], [12, '12'], [16, '16'], [20, '20']], ticksY: [[0, '1'], [3, '10³'], [6, '10⁶'], [9, '10⁹'], [12, '10¹²']] });
      const LG = Math.log10(2);
      cst.line(L.sample(3, 20, 60, (mm) => 2 * mm * LG), { c: 'c2', w: 2.2 });
      cst.line(L.sample(3, 20, 60, (mm) => Math.log10(mm / 2) + (mm) * LG), { c: 'c3', w: 2.2 });
      cst.dot(m, 2 * m * LG, { c: 'c2', r: 5.5 }); cst.dot(m, Math.log10(ops), { c: 'c3', r: 5.5 });
      cst.text(16, 32 * LG, tx`\(n^2\)`, { anchor: 'end', dx: -6, dy: -8, small: true, c: 'c2', layer: 'main' });
      cst.text(16, Math.log10(8) + 16 * LG, tx`\(\tfrac n2\log_2n\)`, { anchor: 'start', dx: 4, dy: 18, small: true, c: 'c3', layer: 'main' });
      L.setText(L.h('p', 'lab-cap', ctx.host), T(tx`The radix-2 FFT as a data-flow graph for \(n=8\): inputs in bit-reversed order, \(\log_28=3\) stages of \(4\) butterflies, each \((a,b)\mapsto(a+W^eb,\ a-W^eb)\) with \(W=e^{-2\pi i/8}\). The same pattern with \(m\) stages computes \(n=2^m\) points.`, tx`\(n=8\) の基数2の FFT をデータの流れとして描いたもの。入力はビット反転順に並び、\(\log_28=3\) 段のそれぞれに \(4\) 個のバタフライ \((a,b)\mapsto(a+W^eb,\ a-W^eb)\)（\(W=e^{-2\pi i/8}\)）があります。同じ形を \(m\) 段重ねると \(n=2^m\) 点を計算できます。`));
      const bf = L.fig(ctx.host, { axes: false, x: [-0.75, 3.75], y: [-0.6, 7.9], aspect: 0.44, maxH: 300, minH: 220 });
      const SC = ['c1', 'c3', 'c4'], Y = (i) => 7 - i;
      for (let s = 1; s <= 3; s++) {
        const len = 2 ** s, half = len / 2;
        for (let i = 0; i < 8; i += len) for (let k = 0; k < half; k++) {
          const p = i + k, q = p + half, c = SC[s - 1];
          bf.seg([s - 1, Y(p)], [s, Y(p)], { c, w: 1.4, op: 0.8 }); bf.seg([s - 1, Y(q)], [s, Y(q)], { c, w: 1.4, op: 0.8 });
          bf.seg([s - 1, Y(q)], [s, Y(p)], { c, w: 1.4, op: 0.8 }); bf.seg([s - 1, Y(p)], [s, Y(q)], { c, w: 1.4, op: 0.8 });
        }
      }
      [tx`\(W^{0}\)`, tx`\(W^{0},\ W^{2}\)`, tx`\(W^{0},\dots,W^{3}\)`].forEach((lab, i) => bf.text(i + 0.5, 7.42, lab, { small: true, c: SC[i], layer: 'main' }));
      for (let s = 0; s <= 3; s++) for (let i = 0; i < 8; i++) bf.dot(s, Y(i), { c: s === 0 ? 'hl' : 'ink', r: 3.6 });
      for (let i = 0; i < 8; i++) { bf.text(-0.12, Y(i), tx`\(x_{${bitrev(i, 3)}}\)`, { anchor: 'end', dy: 5, small: true }); bf.text(3.12, Y(i), tx`\(X_{${i}}\)`, { anchor: 'start', dy: 5, small: true }); }
      L.legend(ctx.host, [{ kind: 'dot', c: 'hl', label: T('samples in this block', 'この区間の標本') }, { kind: 'fill', c: 'c1', label: tx`\(|X_k|\)` }, { c: 'c2', dash: true, label: T(tx`true frequency \(f\) and its mirror \(n-f\)`, tx`本当の周波数 \(f\) とその鏡像 \(n-f\)`) }, { c: 'c3', label: T('FFT cost', 'FFT の計算量') }]);
      const kmax = mag.indexOf(Math.max(...mag.slice(0, n / 2 + 1))), E1 = x.reduce((s, y) => s + y * y, 0), E2 = mag.reduce((s, y) => s + y * y, 0) / n;
      const near = mag.reduce((s, y, k) => s + (Math.min(Math.abs(k - fm), Math.abs(k - (n - fm)), Math.abs(k - fm - n)) <= 1.01 ? y * y : 0), 0) / n;
      ctx.readout([
        { k: T('largest bin', '最大のビン'), v: tx`\(k=${kmax}\), \(|X_{${kmax}}|=${nm(mag[kmax], 3)}\)`, tone: 'key' },
        { k: T('energy outside the bins next to f', 'f の隣のビン以外のエネルギー'), v: fmt(100 * Math.max(0, 1 - near / E1), 2) + '%', tone: Math.abs(fq - Math.round(fq)) < 1e-9 ? 'good' : 'warn' },
        { k: tx`\(\sum|x_j|^2=\tfrac1n\sum|X_k|^2\)`, v: `${fmt(E1, 4)} = ${fmt(E2, 4)}` },
        { k: T('multiplications: definition, FFT', '掛け算：定義、FFT'), v: `${n * n}, ${ops}` },
      ], Math.abs(fq - Math.round(fq)) < 1e-9 ? T(tx`A whole number of cycles fits the block, so the periodic extension is smooth and all the energy sits in bins \(f\) and \(n-f\).`, tx`区間にちょうど整数個の周期が入るので、周期的な延長は滑らかで、エネルギーはすべてビン \(f\) と \(n-f\) に入ります。`)
        : win ? T(tx`The Hann window tapers both ends to \(0\), hiding the seam: the main peak widens to about three bins but the far leakage drops sharply.`, tx`ハン窓は両端を \(0\) に絞り、継ぎ目を隠します。主な山は約3ビンに広がりますが、遠くへの漏れは大きく減ります。`)
          : T(tx`\(f\) is not a whole number of cycles, so the periodic extension has a jump at the seam and the energy leaks into every bin. Try the Hann window.`, tx`\(f\) が整数個の周期になっていないので、周期的な延長は継ぎ目で跳び、エネルギーがすべてのビンに漏れます。ハン窓を試してください。`));
    },
  };
})();
