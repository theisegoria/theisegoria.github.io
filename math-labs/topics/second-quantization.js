'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * Occupation-number states on a few modes; bosonic a, a† with sqrt factors; fermionic c, c† with the
   * Jordan-Wigner sign (-1)^(occupied modes before k). Truncated matrices of a for the commutator.
   * Photon statistics of number, coherent and thermal states; Wigner functions in the quadratures
   * x = (a + a†)/sqrt2, p = (a - a†)/(i sqrt2). Casimir pressure between ideal plates.
   */
  const HBARC = 1.054571817e-34 * 299792458;          // J m
  function apply(ns, k, op, fermion) {                 // op 'c' (create) or 'a' (annihilate); k is 0-based
    const m = ns.slice(), n = m[k];
    let sign = 1;
    if (fermion) { for (let i = 0; i < k; i++) if (m[i] % 2) sign = -sign; }
    if (op === 'a') { if (n === 0) return { amp: 0, ns: null }; m[k] = n - 1; return { amp: fermion ? sign : Math.sqrt(n), ns: m }; }
    if (fermion && n >= 1) return { amp: 0, ns: null };
    m[k] = n + 1; return { amp: fermion ? sign : Math.sqrt(n + 1), ns: m };
  }
  const truncA = (N) => L.seq(N + 1, (i) => L.seq(N + 1, (j) => (i === j - 1 ? Math.sqrt(j) : 0)));
  const tr = (A) => A[0].map((_, j) => A.map((r) => r[j]));
  const mul = (A, B) => A.map((r) => B[0].map((_, j) => r.reduce((s, x, k) => s + x * B[k][j], 0)));
  const comm = (A, B) => { const P = mul(A, B), Q = mul(B, A); return P.map((r, i) => r.map((x, j) => x - Q[i][j])); };
  let lf = [0];
  const logFact = (n) => { while (lf.length <= n) lf.push(lf[lf.length - 1] + Math.log(lf.length)); return lf[n]; };
  const poisson = (m, n) => (m <= 0 ? (n === 0 ? 1 : 0) : Math.exp(-m + n * Math.log(m) - logFact(n)));
  const thermal = (m, n) => (m <= 0 ? (n === 0 ? 1 : 0) : Math.exp(n * Math.log(m) - (n + 1) * Math.log(m + 1)));
  const fockN = (m) => Math.max(0, Math.round(m));
  function dist(kind, m, n) { return kind === 0 ? (n === fockN(m) ? 1 : 0) : kind === 1 ? poisson(m, n) : thermal(m, n); }
  function stats(kind, m) {
    if (kind === 0) { const n = fockN(m); return { mean: n, var: 0, Q: n ? -1 : 0, g2: n ? 1 - 1 / n : 0 }; }
    if (kind === 1) return { mean: m, var: m, Q: 0, g2: m > 0 ? 1 : 0 };
    return { mean: m, var: m + m * m, Q: m, g2: m > 0 ? 2 : 0 };
  }
  function laguerre(n, x) { let a = 1, b = 1 - x; if (n === 0) return a; for (let k = 1; k < n; k++) { const c = ((2 * k + 1 - x) * b - k * a) / (k + 1); a = b; b = c; } return b; }
  function wigner(kind, m, ph) {
    if (kind === 0) { const n = fockN(m), s = n % 2 ? -1 : 1; return (x, p) => { const r2 = x * x + p * p; return (s / PI) * Math.exp(-r2) * laguerre(n, 2 * r2); }; }
    if (kind === 1) { const r = Math.sqrt(2 * Math.max(0, m)), x0 = r * Math.cos(ph), p0 = r * Math.sin(ph); return (x, p) => Math.exp(-((x - x0) ** 2) - (p - p0) ** 2) / PI; }
    const w = 2 * m + 1; return (x, p) => Math.exp(-(x * x + p * p) / w) / (PI * w);
  }
  const sdX = (kind, m) => Math.sqrt(kind === 0 ? fockN(m) + 0.5 : kind === 1 ? 0.5 : m + 0.5);
  const casimirP = (a) => (PI * PI * HBARC) / (240 * a ** 4);     // Pa, attractive, a in meters
  const casimirE = (a) => -(PI * PI * HBARC) / (720 * a ** 3);    // J/m^2
  const regSum = (e) => Math.exp(-e) / (1 - Math.exp(-e)) ** 2;   // sum n e^{-e n}
  const M = { HBARC, apply, truncA, tr, mul, comm, poisson, thermal, dist, stats, laguerre, wigner, sdX, casimirP, casimirE, regSum, fockN };
  (window.LabModels = window.LabModels || {})['second-quantization'] = M;

  /* ================= 1. creation and annihilation on occupation-number states ================= */
  const ket = (ns) => tx`|${ns.join(',')}\rangle`;
  const ampTeX = (a, fermion) => (fermion ? (a < 0 ? '-' : '') : Math.abs(a - Math.round(a)) < 1e-9 ? (Math.round(a) === 1 ? '' : String(Math.round(a))) : tx`\sqrt{${Math.round(a * a)}}\,`);
  function stacks(f, ns, x0, dx, y0, h, r, o = {}) {
    const rp = Math.max(3, Math.min(Math.abs(f.Y(0) - f.Y(r)), Math.abs(f.X(r) - f.X(0))));
    ns.forEach((n, k) => {
      const x = x0 + k * dx;
      f.rect(x - dx * 0.36, y0, dx * 0.72, (o.cap ?? 6.4) * h, { c: k === o.j ? 'hl' : 'muted', fill: k === o.j ? 'hl' : 'plate', fo: k === o.j ? 0.1 : 0.4, w: 1, op: 0.7, layer: 'under' });
      for (let i = 0; i < n; i++) {
        const fresh = k === o.j && o.mark === 'add' && i === n - 1;
        f.dot(x, y0 + (i + 0.5) * h, { c: fresh ? 'hl' : o.c ?? 'c1', r: rp, layer: 'main' });
      }
      if (k === o.j && o.mark === 'remove') f.dot(x, y0 + (n + 0.5) * h, { c: 'c2', r: rp, hollow: true, layer: 'main' });
      if (o.labels) f.text(x, y0, tx`\(k=${k + 1}\)`, { small: true, dy: 20, layer: 'main' });
    });
  }
  D['sq-fock-ladder'] = {
    render(ctx, v) {
      const fermion = Math.round(v.stat) === 1, j = Math.round(v.j) - 1;
      const raw = [v.n1, v.n2, v.n3, v.n4].map((x) => Math.round(x)), ns = raw.map((n) => (fermion ? Math.min(1, n) : n));
      const up = apply(ns, j, 'c', fermion), dn = apply(ns, j, 'a', fermion);
      const op = fermion ? 'c' : 'a', N = ns.reduce((s, x) => s + x, 0);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`The state as occupation numbers: one column per mode, one ball per quantum. Drag the gold point on top of a column to add or remove quanta; the column the operators act on is tinted.`, tx`占有数で表した状態です。モードごとに 1 列、量子ごとに 1 つの球を描いています。列の上の金色の点をドラッグすると量子が増減します。演算子が作用する列は色付きです。`));
      const f = L.fig(c1, { x: [0.35, 4.65], y: fermion ? [-1.1, 2.9] : [-1.1, 7.6], axes: false, grid: false, aspect: fermion ? 0.5 : 0.95, maxH: 360 });
      stacks(f, ns, 1, 1, 0, 1, 0.34, { j, labels: true, cap: fermion ? 1.25 : 6.4 });
      f.text(2.5, fermion ? 2.35 : 7.0, tx`\(${ket(ns)}\)`, { layer: 'main' });
      ns.forEach((n, k) => f.handle(k + 1, n + 0.3, { c: 'hl', axis: 'y', bounds: [0, 5, 0, fermion ? 1.3 : 6.3], label: T(tx`occupation of mode ${k + 1}`, tx`モード ${k + 1} の占有数`), onDrag: (x, y) => ctx.set('n' + (k + 1), clamp(Math.round(y - 0.3), 0, fermion ? 1 : 6)) }));
      L.h('p', 'lab-cap', c2, T(tx`What the two operators do to it. The amplitude in front is the whole content of the algebra: \(\sqrt{n+1}\) and \(\sqrt n\) for bosons, a sign for fermions, and zero when the move is forbidden.`, tx`2 つの演算子がこの状態に何をするかです。前に付く振幅が代数の中身のすべてです。ボース粒子では \(\sqrt{n+1}\) と \(\sqrt n\)、フェルミ粒子では符号、許されない操作では 0 になります。`));
      const g = L.fig(c2, { x: [0, 10], y: [0, 10.4], axes: false, grid: false, aspect: fermion ? 0.6 : 0.95, maxH: 360 });
      const bh = fermion ? 1.5 : 0.52, capH = (fermion ? 1.25 : 6.6) * bh;
      const show = (res, y0, name, mark) => {
        const head = tx`${op}_{${j + 1}}${name === 'c' ? tx`^\dagger` : ''}${ket(ns)}`;
        if (!res.ns) { g.text(5, y0 + capH + 0.7, tx`\(${head}=0\)`, { layer: 'main' }); g.text(5, y0 + capH / 2, name === 'c' ? T('Pauli: the mode is already full', 'パウリの原理：モードはすでに埋まっています') : T('nothing to remove: the mode is empty', '取り去るものがありません：モードは空です'), { small: true, c: 'muted', layer: 'main' }); return; }
        g.text(5, y0 + capH + 0.9, tx`\(${head}=${ampTeX(res.amp, fermion)}${ket(res.ns)}\)`, { layer: 'main' });
        stacks(g, res.ns, 2.6, 1.6, y0, bh, 0.2, { j, mark, cap: fermion ? 1.25 : 6.6, c: name === 'c' ? 'c1' : 'c3' });
      };
      show(up, 5.4, 'c', 'add'); show(dn, 0.2, 'a', 'remove');
      L.h('p', 'lab-cap', ctx.host, fermion
        ? T(tx`Matrix elements of \(c^\dagger\) on one mode (bars) and the diagonal of \(cc^\dagger+c^\dagger c\) (dots): a fermionic mode has only two states, and the anticommutator is exactly 1 on both.`, tx`1 つのモードでの \(c^\dagger\) の行列要素（棒）と、\(cc^\dagger+c^\dagger c\) の対角成分（点）です。フェルミ粒子のモードには状態が 2 つしかなく、反交換子はその両方でちょうど 1 です。`)
        : T(tx`Matrix elements \(\langle n+1|a^\dagger|n\rangle=\sqrt{n+1}\) (bars) and the diagonal of \(aa^\dagger-a^\dagger a\) computed with matrices cut off at \(n=6\) (dots). The commutator is 1 everywhere except on the last state kept, where the cut-off shows: in the true infinite space it is 1 on every state.`, tx`行列要素 \(\langle n+1|a^\dagger|n\rangle=\sqrt{n+1}\)（棒）と、\(n=6\) で切り詰めた行列で計算した \(aa^\dagger-a^\dagger a\) の対角成分（点）です。交換子は、残した最後の状態を除いてどこでも 1 で、そこにだけ切り詰めの影響が出ます。本当の無限次元の空間では、すべての状態で 1 です。`));
      const NM = fermion ? 1 : 6, A = fermion ? [[0, 1], [0, 0]] : truncA(6), Ad = tr(A);
      const CC = fermion ? mul(A, Ad).map((r, i) => r.map((x, k) => x + mul(Ad, A)[i][k])) : comm(A, Ad);
      const h = L.fig(ctx.host, { x: [-0.6, NM + 0.6], y: fermion ? [-0.2, 1.5] : [-6.6, 3.2], aspect: 0.32, maxH: 220, xlabel: T(tx`occupation \(n\) before the operator`, tx`演算子を作用させる前の占有数 \(n\)`), ticksX: L.seq(NM + 1, (n) => [n, String(n)]) });
      h.hline(0, { c: 'muted', w: 1 }); h.hline(1, { c: 'muted', w: 1, dash: '3 3' });
      for (let n = 0; n <= NM; n++) {
        const me = n < NM ? Ad[n + 1][n] : fermion ? 0 : Math.sqrt(n + 1);
        h.rect(n - 0.3, 0, 0.6, me, { c: n === ns[j] ? 'hl' : 'c1', fill: n === ns[j] ? 'hl' : 'c1', fo: 0.55, w: 1 });
        h.dot(n, CC[n][n], { c: 'c2', r: 4.5 });
      }
      L.legend(ctx.host, [{ c: 'c1', kind: 'fill', label: fermion ? T(tx`\(\langle n+1|c^\dagger|n\rangle\)`, tx`\(\langle n+1|c^\dagger|n\rangle\)`) : T(tx`\(\langle n+1|a^\dagger|n\rangle=\sqrt{n+1}\)`, tx`\(\langle n+1|a^\dagger|n\rangle=\sqrt{n+1}\)`) }, { c: 'c2', kind: 'dot', label: fermion ? T('anticommutator, diagonal', '反交換子の対角成分') : T('commutator, truncated matrices', '交換子（切り詰めた行列）') }, { c: 'hl', kind: 'fill', label: T(tx`this state's \(n_k\)`, tx`この状態の \(n_k\)`) }]);
      const nj = ns[j], cv = fermion ? 1 : (nj + 1) - nj;
      ctx.readout([
        { k: T('state, total number', '状態と全粒子数'), v: tx`\(${ket(ns)},\ N=${N}\)`, tone: 'key' },
        { k: T(tx`\(${op}_k^\dagger\), \(${op}_k\) amplitudes`, tx`\(${op}_k^\dagger\)、\(${op}_k\) の振幅`), v: tx`\(${up.ns ? (fermion ? (up.amp > 0 ? '+1' : '-1') : fmt(up.amp, 3)) : '0'},\ ${dn.ns ? (fermion ? (dn.amp > 0 ? '+1' : '-1') : fmt(dn.amp, 3)) : '0'}\)` },
        { k: fermion ? T(tx`\(c_kc_k^\dagger+c_k^\dagger c_k\) on this state`, tx`この状態での \(c_kc_k^\dagger+c_k^\dagger c_k\)`) : T(tx`\(a_ka_k^\dagger-a_k^\dagger a_k\) on this state`, tx`この状態での \(a_ka_k^\dagger-a_k^\dagger a_k\)`), v: fermion ? tx`\(${1 - nj}+${nj}=1\)` : tx`\(${nj + 1}-${nj}=${cv}\)`, tone: 'good' },
        { k: T('sign from modes in front', '手前のモードによる符号'), v: fermion ? tx`\((-1)^{${ns.slice(0, j).reduce((s, x) => s + x, 0)}}\)` : T('none for bosons', 'ボース粒子ではなし') },
      ], fermion
        ? (raw.some((n) => n > 1) ? T('A fermionic mode holds 0 or 1: occupations set above 1 are read as 1.', 'フェルミ粒子のモードに入るのは 0 か 1 です。1 より大きく設定した占有数は 1 として読みます。') : T('Swap the order of two occupied modes and the state changes sign: that sign is the antisymmetry of the many-fermion wavefunction, kept by the operators instead of by a determinant.', '占有された 2 つのモードの順序を入れ替えると、状態の符号が変わります。この符号が多フェルミ粒子の波動関数の反対称性で、行列式ではなく演算子がそれを保っています。'))
        : T(tx`Adding a boson to a mode that already holds \(n\) has amplitude \(\sqrt{n+1}\), so its probability grows as \(n+1\): crowded modes fill faster. That is stimulated emission, and the reason a laser works.`, tx`すでに \(n\) 個を含むモードにボース粒子を加える振幅は \(\sqrt{n+1}\) なので、その確率は \(n+1\) に比例して増えます。混み合ったモードほど速く埋まります。これが誘導放出であり、レーザーが動作する理由です。`));
    },
  };

  /* ================= 2. number, coherent and thermal light ================= */
  D['sq-photon-statistics'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const kind = Math.round(v.kind), m = v.nbar, ph = v.phase * DEG, S = stats(kind, m), W = wigner(kind, m, ph), R = 7.2;
      const r0 = Math.sqrt(2 * m), x0 = r0 * Math.cos(ph), p0 = r0 * Math.sin(ph);
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, [
        T(tx`Wigner function of the number state \(|${fockN(m)}\rangle\): rings, with negative values (blue) that no classical distribution can have. It does not rotate, so the mean field is zero.`, tx`数状態 \(|${fockN(m)}\rangle\) のウィグナー関数です。輪の形で、古典的な分布にはあり得ない負の値（青）をもちます。回転しないので、場の平均は 0 です。`),
        T(tx`Wigner function of the coherent state: the vacuum blob displaced to \(\alpha\). It circles the origin at the field frequency (gold point), like a classical wave with a little noise.`, tx`コヒーレント状態のウィグナー関数です。真空の塊を \(\alpha\) まで平行移動したもので、場の振動数で原点の周りを回ります（金色の点）。少し雑音のある古典的な波のようです。`),
        T(tx`Wigner function of thermal light: a broad Gaussian about the origin, with no phase and a spread of \(\bar n+\tfrac12\) in each quadrature.`, tx`熱的な光のウィグナー関数です。原点を中心とする幅の広いガウス分布で、位相をもたず、各直交成分の広がりは \(\bar n+\tfrac12\) です。`),
      ][kind]);
      const f = L.fig(c1, { x: [-R, R], y: [-R, R], equal: true, maxH: 380, xlabel: tx`\(x\)`, ylabel: tx`\(p\)` });
      const wmax = kind === 2 ? 1 / (PI * (2 * m + 1)) : 1 / PI;
      f.raster((x, y) => clamp(W(x, y) / wmax, -1, 1), { cmap: 'div', res: 3 });
      if (kind === 1) f.circle(0, 0, r0, { c: 'muted', dash: '4 4', w: 1.2, fo: 0 });
      f.handle(x0, p0, { c: 'hl', bounds: [-6.2, 6.2, -6.2, 6.2], label: T(tx`amplitude \(\alpha\)`, tx`振幅 \(\alpha\)`), onDrag: (x, y) => { const nb = clamp(Math.round(((x * x + y * y) / 2) * 2) / 2, 0, 12); ctx.set('nbar', nb, true); ctx.set('phase', ((Math.round(Math.atan2(y, x) / DEG / 5) * 5) % 360 + 360) % 360); } });
      L.h('p', 'lab-cap', c2, T(tx`Photon-number distribution of the chosen light (bars) against the other two kinds with the same mean \(\bar n=${fmt(m, 1)}\).`, tx`選んだ光の光子数分布（棒）と、同じ平均 \(\bar n=${fmt(m, 1)}\) をもつ他の 2 種類の光の比較です。`));
      const nmax = Math.max(8, Math.ceil(m + 4 * Math.sqrt(m + m * m * (kind === 2 ? 1 : 0.15)) + 2)), nM = Math.min(40, nmax);
      const Ps = L.seq(nM + 1, (n) => dist(kind, m, n)), ymax = Math.min(1.05, Math.max(0.12, ...Ps, ...L.seq(nM + 1, (n) => Math.max(poisson(m, n), thermal(m, n)))) * 1.15);
      const g = L.fig(c2, { x: [-0.7, nM + 0.7], y: [0, ymax], aspect: 0.55, maxH: 230, xlabel: T(tx`photon number \(n\)`, tx`光子数 \(n\)`), ylabel: tx`\(P(n)\)` });
      Ps.forEach((P, n) => { if (P > 1e-6) g.rect(n - 0.38, 0, 0.76, P, { c: 'c1', fill: 'c1', fo: 0.55, w: 1 }); });
      const other = [0, 1, 2].filter((k) => k !== kind && k !== 0), cols = { 1: 'c3', 2: 'c2' };
      for (const k of other) g.line(L.seq(nM + 1, (n) => [n, dist(k, m, n)]), { c: cols[k], w: 1.8, dash: '5 3' });
      if (kind !== 0) g.vline(fockN(m), { c: 'c4', w: 1.6, dash: '2 3' });
      g.vline(m, { c: 'muted', w: 1 });
      L.h('p', 'lab-cap', c2, T(tx`The field quadrature \(x\) over two periods: its mean (line) and one standard deviation either side (band). Only the coherent state has a field that oscillates on average.`, tx`2 周期分の場の直交成分 \(x\) です。平均（線）と、その両側に標準偏差 1 つ分（帯）を描いています。平均として振動する場をもつのはコヒーレント状態だけです。`));
      const sd = sdX(kind, m), amp = kind === 1 ? r0 : 0, xm = (t) => amp * Math.cos(ph - t), yr = Math.max(1.5, amp + sd) * 1.15;
      const h = L.fig(c2, { x: [0, 2 * TAU], y: [-yr, yr], aspect: 0.45, maxH: 200, xlabel: T(tx`phase \(\omega t\)`, tx`位相 \(\omega t\)`), ylabel: tx`\(x\)`, piX: true });
      h.area([...L.sample(0, 2 * TAU, 120, (t) => [t, xm(t) + sd]), ...L.sample(2 * TAU, 0, 120, (t) => [t, xm(t) - sd])], { c: 'c1', fo: 0.18 });
      h.line(L.sample(0, 2 * TAU, 200, (t) => [t, xm(t)]), { c: 'c1', w: 2.2 }); h.hline(0, { c: 'muted', w: 1 });
      L.legend(ctx.host, [{ c: 'c1', kind: 'fill', label: [T('number state', '数状態'), T('coherent', 'コヒーレント'), T('thermal', '熱的')][kind] }, ...other.map((k) => ({ c: cols[k], dash: true, label: [null, T('coherent (Poisson)', 'コヒーレント（ポアソン）'), T('thermal (geometric)', '熱的（幾何分布）')][k] })), ...(kind !== 0 ? [{ c: 'c4', dash: true, label: tx`\(|${fockN(m)}\rangle\)` }] : []), { c: 'hl', kind: 'dot', label: T('field now', '現在の場') }]);
      ctx.readout([
        { k: T(tx`mean \(\bar n\), variance`, tx`平均 \(\bar n\)、分散`), v: tx`\(${fmt(S.mean, 2)},\ ${fmt(S.var, 2)}\)` },
        { k: T(tx`Mandel \(Q=(\mathrm{Var}\,n-\bar n)/\bar n\)`, tx`マンデルの \(Q=(\mathrm{Var}\,n-\bar n)/\bar n\)`), v: fmt(S.Q, 2), tone: S.Q < 0 ? 'good' : undefined },
        { k: tx`\(g^{(2)}(0)\)`, v: S.mean > 0 ? fmt(S.g2, 3) : T('undefined', '定義されない'), tone: 'key' },
        { k: T(tx`\(W(0,0)\)`, tx`\(W(0,0)\)`), v: tx`\(${fmt(W(0, 0) * PI, 3)}/\pi\)`, tone: W(0, 0) < 0 ? 'warn' : undefined },
        { k: T(tx`field spread \(\Delta x\)`, tx`場の広がり \(\Delta x\)`), v: fmt(sd, 3) },
      ], S.mean === 0 ? T(tx`This is the vacuum: no photons at all, yet the field still fluctuates, with \(\Delta x=1/\sqrt2\) in every quadrature.`, tx`これは真空です。光子はまったくありませんが、場はそれでもゆらぎ、どの直交成分でも \(\Delta x=1/\sqrt2\) です。`) : [
        T(tx`Sub-Poissonian (\(Q<0\)) and antibunched (\(g^{(2)}<1\)): a detector that has just clicked is less likely to click again at once. No classical field can do this.`, tx`サブポアソン（\(Q<0\)）でアンチバンチング（\(g^{(2)}<1\)）です。検出器が反応した直後には、すぐにまた反応する確率が下がります。古典的な場にはこれはできません。`),
        T(tx`Poissonian: photon arrivals are independent, \(g^{(2)}(0)=1\). This is the boundary between classical and nonclassical light.`, tx`ポアソン分布です。光子の到着は互いに独立で、\(g^{(2)}(0)=1\) です。ここが古典的な光と非古典的な光の境目です。`),
        T(tx`Bunched: \(g^{(2)}(0)=2\), the Hanbury Brown and Twiss effect. Zero photons is always the single most likely count.`, tx`集群しています。\(g^{(2)}(0)=2\) で、ハンブリー・ブラウンとトウィスの効果です。光子 0 個が常に最も起こりやすい計数です。`),
      ][kind]);
      const om = 0.9;
      ctx.state.anim = L.animator(ctx.host, (dt, t, lab) => {
        const th = om * t, tt = th % (2 * TAU);
        f.clear('over'); h.clear('over');
        if (kind === 1) f.dot(r0 * Math.cos(ph - th), r0 * Math.sin(ph - th), { c: 'hl', r: 6 });
        else f.dot(0, 0, { c: 'hl', r: 5 });
        h.vline(tt, { c: 'hl', w: 1.2, dash: '3 3', layer: 'over' }); h.dot(tt, xm(th), { c: 'hl', r: 6 });
        lab.textContent = T('field frequency slowed for viewing', '場の振動数は見やすいように遅くしています');
      }, { initialT: 0, autoplay: false });
    },
  };

  /* ================= 3. the Casimir effect (3D) ================= */
  const sci = (x, k) => { const a = Math.abs(x); if (a >= 0.01 && a < 1e4) return String(Number(x.toPrecision(k))); const [m, e] = x.toExponential(k - 1).split('e'); return tx`${m.replace('-', '-')}\times10^{${Number(e)}}`; };
  const GAP = (a) => 0.45 + 1.05 * a;               // scene gap for a gap of a micrometers (not to scale)
  const PT = 0.14, HW = 2.0;                        // plate thickness and half-width in scene units
  function sidePanels(st, a, side) {
    const P = casimirP(a * 1e-6);
    st.g2.replaceChildren(); st.g3.replaceChildren();
    const f = L.fig(st.g2, { x: [-1.35, 0.5], y: [-5.6, 3.4], aspect: 0.62, maxH: 260, xlabel: T(tx`gap \(a\) (\(\mu\)m)`, tx`すき間 \(a\)（\(\mu\)m）`), ylabel: tx`\(P\) (Pa)`,
      ticksX: [[-1.301, '0.05'], [-1, '0.1'], [-0.699, '0.2'], [-0.301, '0.5'], [0, '1'], [0.301, '2']], ticksY: [[-2, '0.01'], [0, '1'], [2, '100']] });
    f.line(L.sample(-1.35, 0.5, 80, (u) => [u, Math.log10(casimirP(10 ** u * 1e-6))]), { c: 'c1', w: 2.6 });
    f.hline(0, { c: 'muted', dash: '4 4', w: 1 }); f.text(0.45, 0, T('1 Pa', '1 Pa'), { small: true, anchor: 'end', dy: -6, c: 'muted', layer: 'main' });
    f.vline(Math.log10(a), { c: 'hl', dash: '3 3', w: 1.2 }); f.dot(Math.log10(a), Math.log10(P), { c: 'hl', r: 6 });
    f.handle(Math.log10(a), Math.log10(P), { c: 'hl', axis: 'x', bounds: [-1, 0.301, -6, 3], label: T('gap', 'すき間'), onDrag: (u) => st.ctx.set('a', clamp(Math.round(10 ** u * 100) / 100, 0.1, 2)) });
    f.text(-0.6, Math.log10(casimirP(10 ** -0.6 * 1e-6)), tx`\(\propto a^{-4}\)`, { small: true, dx: 8, dy: -4, layer: 'main' });
    const g = L.fig(st.g3, { x: [0, 1.6], y: [-0.1, 0.02], aspect: 0.62, maxH: 260, xlabel: T(tx`cutoff \(\varepsilon\)`, tx`切断 \(\varepsilon\)`), ylabel: tx`\(\sum n e^{-\varepsilon n}-\varepsilon^{-2}\)`, ticksY: [[-0.1, '−0.10'], [-1 / 12, '−1/12'], [-0.05, '−0.05'], [0, '0']] });
    g.hline(-1 / 12, { c: 'c2', dash: '5 4', w: 1.4 }); g.hline(0, { c: 'muted', w: 1 });
    g.line(L.sample(0.02, 1.6, 120, (e) => [e, regSum(e) - 1 / (e * e)]), { c: 'c3', w: 2.4 });
    g.hover((x) => (x > 0.02 ? { x, y: regSum(x) - 1 / (x * x), text: tx`\(\varepsilon=${fmt(x, 2)}\): \(${fmt(regSum(x), 1)}-${fmt(1 / (x * x), 1)}=${fmt(regSum(x) - 1 / (x * x), 4)}\)` } : null));
    return P;
  }
  function buildPlates(S, st) {
    const TH = S.THREE, gold = S.mat('#d9b04c', { metal: 1, rough: 0.16 }), base = S.mat('#3b3f45', { rough: 0.55, coat: 0.3 }), steel = S.mat('#b9bfc6', { metal: 0.9, rough: 0.28 }), si = S.mat('#5d6670', { metal: 0.6, rough: 0.3 });
    const box = (sx, sy, sz, mat) => { const m = new TH.Mesh(new TH.BoxGeometry(sx, sy, sz), mat); m.castShadow = true; m.receiveShadow = true; S.add(m); return m; };
    const plinth = box(5.6, 5.0, 0.5, base); plinth.position.set(-0.3, 0, -PT - 0.25);
    st.low = box(2 * HW, 2 * HW, PT, gold); st.low.position.set(0, 0, -PT / 2);
    st.up = box(2 * HW, 2 * HW, PT, gold);
    st.col = box(0.36, 0.36, 3.75, steel); st.col.position.set(-2.75, 0, 3.75 / 2 - PT);
    st.beam = box(2.75, 0.5, 0.12, si); st.rod = box(0.12, 0.12, 1, steel);
    st.waves = [1, 2, 3].map((n, i) => S.tube([[0, 0, 0], [0, 0, 1]], { r: 0.035, c: ['c1', 'c3', 'c4'][i] }));
    st.aU = S.arrow([0, 0, 0], [0, 0, -1], { c: 'c2', r: 0.06 });
    st.lab = S.label('', [0, 0, 0], { small: true });
    st.h = S.handle([HW - 0.35, -HW + 0.35, 1], { c: 'hl', r: 0.16, plane: [[0, 1, 0], [0, -HW + 0.35, 0]], label: T('drag the plate', '板をドラッグ'), onDrag: (q) => {
      const a = clamp(Math.round(((q.z - PT - 0.3 - 0.45) / 1.05) * 100) / 100, 0.1, 2); st.ctx.set('a', a); return [HW - 0.35, -HW + 0.35, GAP(a) + PT + 0.3];
    } });
    S.settle(2500);
  }
  function placePlates(S, st, a) {
    const g = GAP(a), P = casimirP(a * 1e-6);
    st.up.position.set(0, 0, g + PT / 2);
    st.rod.scale.z = Math.max(0.05, 3.3 - g); st.rod.position.set(0, 0, g + PT + (3.3 - g) / 2);
    st.beam.position.set(-1.38, 0, 3.3 + PT + 0.06);
    st.waves.forEach((w, i) => { const n = i + 1, x0 = -1.0 + i * 1.0; w.update(L.seq(64, (k) => { const z = (k / 63) * g; return [x0 + 0.32 * Math.sin((n * PI * z) / g), -HW - 0.12, z]; })); });
    const len = 0.35 + 0.32 * Math.log10(P / casimirP(2e-6));
    st.aU.set([0.9, 0.6, g + PT + len + 0.05], [0, 0, -len]);
    st.lab.set([HW + 0.15, -HW, g / 2], tx`\(a=${fmt(a, 2)}\ \mu\mathrm m\)`);
    st.h.at([HW - 0.35, -HW + 0.35, g + PT + 0.3]);
    S.invalidate();
  }
  D['sq-casimir'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state; st.ctx = ctx;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        st.cap1 = L.h('p', 'lab-cap', st.frame); st.v3 = L.h('div', '', st.frame);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap2 = L.h('p', 'lab-cap', st.c1); st.g2 = L.h('div', '', st.c1);
        st.cap3 = L.h('p', 'lab-cap', st.c2); st.g3 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const a = v.a, Ar = (v.side * 1e-3) ** 2;
      L.setText(st.cap1, T(tx`Two gold-coated plates, the upper one hung from a cantilever. Between them only standing waves with \(k_z=n\pi/a\) fit (the first three are drawn in front of the gap); outside, every wavelength is allowed. The orange arrow shows the pull on the movable plate, on a logarithmic scale. Drag the gold handle to move the upper plate. The gap is drawn hundreds of times larger than the plates allow.`, tx`金をコーティングした 2 枚の板で、上の板はカンチレバーから吊られています。板の間には \(k_z=n\pi/a\) の定在波だけが収まり（すき間の手前にはじめの 3 つを描いています）、外側ではどの波長も許されます。オレンジの矢印は、動く板にはたらく引力を対数目盛で示します。金色のハンドルをドラッグすると上の板が動きます。すき間は、板の大きさとの比よりも何百倍も大きく描いています。`));
      L.setText(st.cap2, T(tx`Casimir pressure \(\pi^2\hbar c/240a^4\) against the gap, on logarithmic scales: a straight line of slope \(-4\). Drag the point along it.`, tx`すき間に対するカシミール圧 \(\pi^2\hbar c/240a^4\) を両対数目盛で描くと、傾き \(-4\) の直線になります。点をその上でドラッグできます。`));
      L.setText(st.cap3, T(tx`The one-dimensional mode sum with a smooth cutoff. Remove the \(1/\varepsilon^2\) that the continuum outside would give as well, and what is left tends to \(-\tfrac1{12}\) as the cutoff goes away.`, tx`滑らかな切断を付けた 1 次元のモードの和です。外側の連続体も同じように与える \(1/\varepsilon^2\) を取り除くと、残りは切断を外すにつれて \(-\tfrac1{12}\) に近づきます。`));
      const P = sidePanels(st, a, v.side);
      st.leg.replaceChildren(); L.legend(st.leg, [{ c: 'c1', label: T('pressure; first mode', '圧力、第 1 モード') }, { c: 'c3', label: T('regulated sum; second mode', '切断付きの和、第 2 モード') }, { c: 'c4', label: T('third mode', '第 3 モード') }, { c: 'c2', dash: true, label: tx`\(-\tfrac1{12}\)` }]);
      ctx.readout([
        { k: T(tx`pressure \(P\)`, tx`圧力 \(P\)`), v: tx`\(${sci(P, 3)}\ \mathrm{Pa}\)`, tone: 'key' },
        { k: T(tx`force on \(${fmt(v.side, 0)}\times${fmt(v.side, 0)}\) mm plates`, tx`\(${fmt(v.side, 0)}\times${fmt(v.side, 0)}\) mm の板にはたらく力`), v: tx`\(${sci(P * Ar, 3)}\ \mathrm{N}\)` },
        { k: T(tx`energy per area \(E/A\)`, tx`単位面積あたりのエネルギー \(E/A\)`), v: tx`\(${sci(casimirE(a * 1e-6), 3)}\ \mathrm{J/m^2}\)` },
        { k: T(tx`lowest mode \(\lambda=2a\)`, tx`最低モード \(\lambda=2a\)`), v: tx`\(${fmt(2 * a, 2)}\ \mu\mathrm m\)` },
      ], a < 0.3
        ? T('Below a few hundred nanometers real metals no longer reflect the shortest of these modes, so a measured force falls short of the ideal-conductor value by tens of percent.', '数百ナノメートルより狭いと、実際の金属はこれらのモードのうち最も短いものを反射しなくなるので、測定される力は理想導体の値より数十パーセント小さくなります。')
        : T(tx`The force is tiny at this gap, but it grows as \(a^{-4}\): halving the gap multiplies it by sixteen. In micromachined devices it can pull moving parts together and make them stick.`, tx`このすき間では力はごく小さいのですが、\(a^{-4}\) のように増えます。すき間を半分にすると 16 倍になります。微細加工した装置では、動く部品どうしを引き寄せて貼り付かせることがあります。`));
      L.view3d(ctx, v, {
        host: st.v3, aspect: (ctx.host.clientWidth || 900) < 560 ? 0.85 : 0.5, maxH: 520, camera: [6.4, -8.2, 4.6], target: [0, 0, 1.2], fov: 30,
        label: T('3D model of two parallel plates attracted by the Casimir force. Drag to rotate; drag the gold handle to change the gap.', 'カシミール力で引き合う 2 枚の平行な板の 3D 模型。ドラッグで回転でき、金色のハンドルをドラッグするとすき間が変わります。'),
        init(S) { st.flat = false; buildPlates(S, st); },
        update(S) { placePlates(S, st, a); },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          const g = GAP(a), f2 = L.fig(st.v3, { x: [-3, 3], y: [-0.8, 3.4], equal: true, axes: false, grid: false, maxH: 300 });
          f2.rect(-HW, -PT, 2 * HW, PT, { c: 'hl', fill: 'hl', fo: 0.6 }); f2.rect(-HW, g, 2 * HW, PT, { c: 'hl', fill: 'hl', fo: 0.6 });
          [1, 2, 3].forEach((n, i) => f2.line(L.sample(0, g, 60, (z) => [-1 + i + 0.32 * Math.sin((n * PI * z) / g), z]), { c: ['c1', 'c3', 'c4'][i], w: 2 }));
          f2.text(HW + 0.1, g / 2, tx`\(a=${fmt(a, 2)}\ \mu\mathrm m\)`, { small: true, anchor: 'start', layer: 'main' });
        },
      });
    },
  };
})();
