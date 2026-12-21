'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = window.LabDefs = window.LabDefs || {};
  const tx0 = String.raw;
  const sup = (n) => String(n).split('').map((c) => ({ '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' })[c] ?? c).join('');

  /* ---------- 1. accuracy and stability on y' = -5y ---------- */
  const lam = -5, TEND = 2;
  const RE = (z) => 1 + z, RK = (z) => 1 + z + z * z / 2 + z ** 3 / 6 + z ** 4 / 24, RB = (z) => 1 / (1 - z);
  const RK4_LIMIT = 2.785293563405282 / 5; // |R(z)| = 1 on the negative real axis

  D.ode = {
    render(ctx, v) {
      const h = v.h, n = Math.floor(TEND / h + 1e-9), z = lam * h;
      const run = (R) => L.seq(n + 1, (k) => [k * h, R(z) ** k]);
      const eu = run(RE), rk = run(RK), be = run(RB);
      const err = (s) => Math.max(...s.map(([t, y]) => Math.abs(y - Math.exp(lam * t))));
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx0`Numerical solutions on \([0,2]\) against the exact \(e^{-5t}\). Values beyond \(\pm1.6\) leave the frame.`, tx0`\([0,2]\) 上の数値解と厳密解 \(e^{-5t}\)。\(\pm1.6\) を超える値は枠の外に出ます。`));
      L.h('p', 'lab-cap', c2, T(tx0`Growth factor per step, \(y_{n+1}=R(-5h)\,y_n\). Stable where \(|R|<1\) (shaded band). Drag \(h\).`, tx0`1ステップあたりの増幅率 \(y_{n+1}=R(-5h)\,y_n\)。\(|R|<1\) の帯で安定です。\(h\) をドラッグできます。`));
      const all = eu.concat(rk).map((p) => p[1]);
      const ylo = Math.max(-1.6, Math.min(-0.25, ...all) - 0.1), yhi = Math.min(1.6, Math.max(1.1, ...all) + 0.1);
      const f = L.fig(c1, { x: [0, TEND], y: [ylo, yhi], aspect: 0.78, maxH: 360, xlabel: tx0`\(t\)`, ylabel: tx0`\(y\)` });
      f.line(L.sample(0, TEND, 300, (t) => Math.exp(lam * t)), { c: 'ink', w: 2.6, op: 0.75 });
      const draw = (s, c, dash) => { f.line(s, { c, w: 1.6, dash, op: 0.85 }); s.forEach(([t, y]) => { if (y > ylo && y < yhi) f.dot(t, y, { c, r: 3.6 }); }); };
      draw(be, 'c3', '2 3'); draw(eu, 'c2'); draw(rk, 'c1');
      const g = L.fig(c2, { x: [0, 0.6], y: [-2.2, 1.3], aspect: 0.78, maxH: 360, xlabel: T(tx0`step size \(h\)`, tx0`刻み幅 \(h\)`), ylabel: tx0`\(R(-5h)\)` });
      g.rect(0, -1, 0.6, 2, { c: 'c3', fo: 0.1, nostroke: true, layer: 'under' });
      g.hline(1, { c: 'c3', w: 1, dash: '3 3' }); g.hline(-1, { c: 'c3', w: 1, dash: '3 3' });
      g.line(L.sample(0, 0.6, 200, (x) => Math.exp(lam * x)), { c: 'ink', w: 2, op: 0.7 });
      g.line(L.sample(0, 0.6, 200, (x) => RE(lam * x)), { c: 'c2', w: 2.2 });
      g.line(L.sample(0, 0.6, 200, (x) => RK(lam * x)), { c: 'c1', w: 2.2 });
      g.line(L.sample(0, 0.6, 200, (x) => RB(lam * x)), { c: 'c3', w: 2.2, dash: '5 3' });
      g.vline(0.4, { c: 'c2', w: 1, dash: '2 3' }); g.vline(RK4_LIMIT, { c: 'c1', w: 1, dash: '2 3' });
      g.text(0.4, 1.3, tx0`\(h=0.4\)`, { dx: -4, dy: 12, anchor: 'end', small: true, c: 'c2' });
      g.text(RK4_LIMIT, -2.2, tx0`\(h\approx${fmt(RK4_LIMIT, 3)}\)`, { dx: -4, dy: -6, anchor: 'end', small: true, c: 'c1' });
      g.vline(h, { c: 'hl', w: 1.6, dash: false, op: 0.8 });
      [[RE, 'c2'], [RK, 'c1'], [RB, 'c3']].forEach(([R, c]) => { const y = R(z); if (y > -2.2 && y < 1.3) g.dot(h, y, { c, r: 5 }); });
      g.handle(h, -1.85, { c: 'hl', axis: 'x', bounds: [0.025, 0.6, -2, 1], label: tx0`\(h\)`, onDrag: (x) => ctx.set('h', x) });
      L.legend(ctx.host, [{ c: 'ink', label: T(tx0`exact \(e^{-5t}\), factor \(e^{-5h}\)`, tx0`厳密解 \(e^{-5t}\)・増幅率 \(e^{-5h}\)`) }, { c: 'c2', label: T(tx0`explicit Euler, \(1-5h\)`, tx0`陽的オイラー \(1-5h\)`) }, { c: 'c1', label: T('RK4, degree-4 Taylor polynomial', 'RK4（4次テイラー多項式）') }, { c: 'c3', dash: true, label: T(tx0`implicit Euler, \(1/(1+5h)\)`, tx0`陰的オイラー \(1/(1+5h)\)`) }]);
      const tone = (R) => (Math.abs(R(z)) < 1 ? 'good' : 'warn');
      ctx.readout([
        { k: T('Euler factor', 'オイラーの倍率'), v: fmt(RE(z), 3), tone: tone(RE) },
        { k: T('RK4 factor', 'RK4 の倍率'), v: fmt(RK(z), 3), tone: tone(RK) },
        { k: T('max error, Euler', '最大誤差（オイラー）'), v: fmt(err(eu), 3) },
        { k: T('max error, RK4', '最大誤差（RK4）'), v: fmt(err(rk), 3), tone: 'key' },
      ], h >= RK4_LIMIT ? T(tx0`Past \(h\approx0.557\) even RK4 grows; only the implicit method still decays.`, tx0`\(h\approx0.557\) を超えると RK4 でも増大し、減衰し続けるのは陰解法だけです。`)
        : h > 0.4 ? T(tx0`Euler's factor is below \(-1\), so the numerical solution flips sign and grows with each step.`, tx0`オイラーの倍率が \(-1\) 未満なので、数値解は符号を変えながら毎ステップ増大します。`)
          : h > 0.2 ? T(tx0`Euler is stable but oscillates, because \(1-5h\) is negative.`, tx0`オイラーは安定ですが、\(1-5h\) が負なので振動します。`) : '');
    },
  };

  /* ---------- 2. cancellation ---------- */
  const direct = (x) => (Math.sqrt(1 + x) - 1) / x;
  const stable = (x) => 1 / (Math.sqrt(1 + x) + 1);
  const relErr = (x) => Math.abs(direct(x) - stable(x)) / stable(x);
  const EPS = 2.220446049250313e-16;
  D.cancellation = {
    render(ctx, v) {
      const e = Math.round(v.exponent), x = 10 ** -e;
      const lg = (r) => Math.max(-17.5, Math.log10(Math.max(r, 1e-18)));
      L.h('p', 'lab-cap', ctx.host, T(tx0`Relative error of the direct formula, computed in binary64, as \(x=10^{-e}\) shrinks. Drag \(e\).`, tx0`\(x=10^{-e}\) を小さくしたときの直接計算の相対誤差（倍精度で計算）。\(e\) をドラッグできます。`));
      const f = L.fig(ctx.host, { x: [1, 17], y: [-17.5, 1], aspect: 0.42, maxH: 330, xlabel: T(tx0`\(e\), where \(x=10^{-e}\)`, tx0`\(e\)（\(x=10^{-e}\)）`), ylabel: T('relative error', '相対誤差'), ticksY: [-16, -12, -8, -4, 0].map((k) => [k, k === 0 ? '1' : '10' + sup(k)]), ticksX: L.seq(9, (i) => [1 + 2 * i, String(1 + 2 * i)]) });
      f.rect(15.65, -17.5, 1.35, 18.5, { c: 'c2', fo: 0.08, nostroke: true, layer: 'under' });
      f.line(L.sample(1, 17, 200, (s) => Math.log10(EPS * 10 ** s)), { c: 'muted', w: 1.4, dash: '6 4' });
      f.text(2.6, -6.2, T(tx0`rounding model \(\varepsilon/x\)`, tx0`丸めのモデル \(\varepsilon/x\)`), { anchor: 'start', small: true, c: 'muted' });
      f.line(L.sample(1, 17, 900, (s) => lg(relErr(10 ** -s))), { c: 'c2', w: 1.4, op: 0.75 });
      for (let k = 1; k <= 17; k++) f.dot(k, lg(relErr(10 ** -k)), { c: 'c2', r: 3.2 });
      f.text(16.33, -8, tx0`\(1+x=1\)`, { small: true, c: 'c2' });
      const r = relErr(x);
      f.vline(e, { c: 'hl', w: 1.4, dash: '2 3' });
      f.dot(e, lg(r), { c: 'hl', r: 6.5 });
      f.handle(e, -16.4, { c: 'hl', axis: 'x', snap: 1, bounds: [1, 17, -17, 1], label: tx0`\(e\)`, onDrag: (s) => ctx.set('exponent', s) });
      f.hover((s) => { const k = Math.round(s); if (k < 1 || k > 17) return null; return { x: k, y: lg(relErr(10 ** -k)), text: `x = 10${sup(-k)}: ${relErr(10 ** -k).toExponential(1)}` }; });
      L.legend(ctx.host, [{ c: 'c2', label: T(tx0`direct \((\sqrt{1+x}-1)/x\)`, tx0`直接計算 \((\sqrt{1+x}-1)/x\)`) }, { c: 'muted', dash: true, label: T(tx0`rounding model \(\varepsilon/x\), \(\varepsilon=2^{-52}\)`, tx0`丸めのモデル \(\varepsilon/x\)（\(\varepsilon=2^{-52}\)）`) }]);
      // digit table: what the machine actually holds
      const s1 = Math.sqrt(1 + x), num = s1 - 1, trueNum = x * stable(x);
      const good = r > 0 ? Math.max(0, Math.min(17, Math.floor(-Math.log10(r)))) : 17;
      const tbl = L.h('div', '', ctx.host);
      tbl.style.cssText = 'font-family:var(--f-mono,ui-monospace,monospace);font-size:.8rem;display:grid;grid-template-columns:auto 1fr;gap:3px 12px;margin:10px 4px;overflow-x:auto';
      const rowT = (k, val, hi) => {
        L.h('span', '', tbl, k).style.color = 'var(--lab-muted)'; // L.h typesets TeX keys
        const cell = L.h('span', '', tbl);
        if (hi === undefined) { cell.textContent = val; return; }
        const [m, ex] = val.split('e');
        const digits = m.replace('-', '').replace('.', '');
        let seen = 0, out = '';
        const a = L.h('b', '', cell), bb = L.h('span', '', cell);
        for (const ch of m) { if (/\d/.test(ch) && (seen > 0 || ch !== '0')) seen++; if (seen <= hi || !/\d/.test(ch)) out += ch; else break; }
        a.textContent = out; a.style.color = 'var(--lab-c3)';
        bb.textContent = m.slice(out.length) + (ex ? 'e' + ex : ''); bb.style.color = 'var(--lab-c2)';
        void digits;
      };
      rowT(T(tx0`\(\sqrt{1+x}\) in binary64`, tx0`倍精度の \(\sqrt{1+x}\)`), s1.toPrecision(17));
      rowT(T(tx0`direct numerator \(\sqrt{1+x}-1\)`, tx0`直接計算の分子 \(\sqrt{1+x}-1\)`), num.toExponential(16), num === 0 ? 0 : good);
      rowT(T(tx0`stable numerator \(x/(\sqrt{1+x}+1)\)`, tx0`安定な分子 \(x/(\sqrt{1+x}+1)\)`), trueNum.toExponential(16), 17);
      L.h('p', 'lab-cap', ctx.host, T('Teal digits agree with the stable value; orange digits are rounding noise.', '青緑の桁は安定な値と一致し、橙の桁は丸めの雑音です。'));
      ctx.readout([
        { k: tx0`\(x\)`, v: tx0`\(10^{-${e}}\)` },
        { k: T('direct', '直接計算'), v: fmt(direct(x), 6), tone: r > 1e-3 ? 'warn' : undefined },
        { k: T('stable', '安定な式'), v: fmt(stable(x), 6), tone: 'good' },
        { k: T('relative error', '相対誤差'), v: r === 0 ? '0' : r < 1e-3 ? (() => { const [m, x] = r.toExponential(1).split('e'); return tx0`\(${m}\times10^{${Number(x)}}\)`; })() : fmt(r, 3), tone: 'key' },
        { k: T('correct digits', '正しい桁数'), v: String(good) },
      ], e >= 16 ? T(tx0`\(1+x\) rounds to \(1\), so the direct numerator is exactly \(0\) and every digit is lost.`, tx0`\(1+x\) が \(1\) に丸められるため、直接計算の分子はちょうど \(0\) になり、すべての桁が失われます。`) : T(tx0`\(\sqrt{1+x}\) and \(1\) share about \(e+1\) leading digits, so the subtraction keeps only about \(16-e\) correct ones.`, tx0`\(\sqrt{1+x}\) と \(1\) は先頭の約 \(e+1\) 桁が一致するため、引き算の後に正しい桁は約 \(16-e\) 桁しか残りません。`));
    },
  };

  /* ---------- 3. Runge's phenomenon ---------- */
  const runge = (x) => 1 / (1 + 25 * x * x);
  const nodes = (n, cheb) => L.seq(n + 1, (j) => (cheb ? Math.cos(j * Math.PI / n) : -1 + 2 * j / n));
  function interp(n, cheb) {
    const xs = nodes(n, cheb), ys = xs.map(runge);
    const w = xs.map((x, i) => 1 / xs.reduce((a, y, j) => (i === j ? a : a * (x - y)), 1));
    return (x) => { let num = 0, den = 0; for (let i = 0; i <= n; i++) { const d = x - xs[i]; if (Math.abs(d) < 1e-14) return ys[i]; const q = w[i] / d; num += q * ys[i]; den += q; } return num / den; };
  }
  const maxErr = (p) => { let m = 0; for (let i = 0; i <= 2000; i++) { const x = -1 + i / 1000; m = Math.max(m, Math.abs(p(x) - runge(x))); } return m; };
  D.interpolation = {
    render(ctx, v) {
      const n = Math.round(v.n), cheb = Math.round(v.cheb) === 1, st = ctx.state;
      if (!st.errs) st.errs = [0, 1].map((c) => L.seq(19, (i) => [i + 2, maxErr(interp(i + 2, c))]));
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx0`Degree \(${n}\) interpolants of \(1/(1+25x^2)\). Dots are the nodes in use; the other node family's interpolant is dashed.`, tx0`\(1/(1+25x^2)\) の \(${n}\) 次補間多項式。点は使用中の節点で、もう一方の節点による補間は破線です。`));
      L.h('p', 'lab-cap', c2, T(tx0`Maximum error on \([-1,1]\) against degree (log scale). Drag \(n\).`, tx0`\([-1,1]\) 上の最大誤差と次数（対数目盛）。\(n\) をドラッグできます。`));
      const f = L.fig(c1, { x: [-1, 1], y: [-0.7, 1.5], aspect: 0.8, maxH: 380, xlabel: tx0`\(x\)` });
      const pe = interp(n, false), pc = interp(n, true);
      f.line(L.sample(-1, 1, 400, runge), { c: 'ink', w: 3, op: 0.55 });
      f.line(L.sample(-1, 1, 800, cheb ? pe : pc), { c: cheb ? 'c2' : 'c1', w: 1.4, dash: '5 4', op: 0.6 });
      f.line(L.sample(-1, 1, 800, cheb ? pc : pe), { c: cheb ? 'c1' : 'c2', w: 2.4 });
      const p = cheb ? pc : pe;
      let wx = 0, wm = 0; for (let i = 0; i <= 2000; i++) { const x = -1 + i / 1000, d = Math.abs(p(x) - runge(x)); if (d > wm) { wm = d; wx = x; } }
      if (Math.abs(p(wx)) < 1.5) f.seg([wx, runge(wx)], [wx, p(wx)], { c: 'hl', w: 2.5 });
      nodes(n, cheb).forEach((x) => f.dot(x, runge(x), { c: 'hl', r: 4.5 }));
      nodes(n, cheb).forEach((x) => f.seg([x, -0.7], [x, -0.62], { c: 'hl', w: 2, layer: 'over' }));
      f.hover((x) => ({ x, text: `f = ${fmt(runge(x), 3)}, p = ${fmt(p(x), 3)}` }));
      const ylo = -16, g = L.fig(c2, { x: [2, 20], y: [-4, 2], aspect: 0.8, maxH: 380, xlabel: T(tx0`degree \(n\)`, tx0`次数 \(n\)`), ticksY: [-4, -3, -2, -1, 0, 1, 2].map((k) => [k, k === 0 ? '1' : '10' + sup(k)]), ticksX: [2, 5, 10, 15, 20].map((k) => [k, String(k)]) });
      void ylo;
      const lgE = (e) => Math.log10(e);
      g.line(st.errs[0].map(([k, e]) => [k, lgE(e)]), { c: 'c2', w: 2.2 });
      g.line(st.errs[1].map(([k, e]) => [k, lgE(e)]), { c: 'c1', w: 2.2 });
      st.errs.forEach((s, c) => s.forEach(([k, e]) => g.dot(k, lgE(e), { c: c ? 'c1' : 'c2', r: 2.8 })));
      g.vline(n, { c: 'hl', w: 1.4, dash: '2 3' });
      const cur = st.errs[cheb ? 1 : 0][n - 2][1];
      g.dot(n, lgE(cur), { c: 'hl', r: 6.5 });
      g.handle(n, -3.6, { c: 'hl', axis: 'x', snap: 1, bounds: [2, 20, -4, 2], label: tx0`\(n\)`, onDrag: (k) => ctx.set('n', k) });
      L.legend(ctx.host, [{ c: 'ink', label: tx0`\(f(x)=1/(1+25x^2)\)` }, { c: 'c2', label: T('equally spaced nodes', '等間隔点') }, { c: 'c1', label: T('Chebyshev–Lobatto nodes', 'チェビシェフ・ロバット点') }, { c: 'hl', label: T('largest error, and the nodes', '最大誤差の位置と節点') }]);
      const other = st.errs[cheb ? 0 : 1][n - 2][1];
      ctx.readout([
        { k: T('max error, this node set', '最大誤差（この点）'), v: fmt(cur, 3), tone: 'key' },
        { k: T('max error, the other set', '最大誤差（もう一方）'), v: fmt(other, 3) },
        { k: T('where', '位置'), v: tx0`\(x=${fmt(wx, 3).replace('−', '-')}\)` },
      ], cheb ? T(tx0`Chebyshev errors fall geometrically with \(n\): for this \(f\) roughly like \(\rho^{-n}\) with \(\rho=(1+\sqrt{26})/5\approx1.22\).`, tx0`チェビシェフ点の誤差は \(n\) に対して幾何級数的に減少します。この \(f\) ではおよそ \(\rho^{-n}\)（\(\rho=(1+\sqrt{26})/5\approx1.22\)）です。`) : T(tx0`Equally spaced errors grow with \(n\) near the ends, even though every node is matched exactly.`, tx0`等間隔点ではすべての節点で一致していても、端点付近の誤差は \(n\) とともに増大します。`));
    },
  };

  /* ---------- models for the new experiments ---------- */
  const tx = String.raw;
  // a toy binary floating-point system: p significand bits, round to nearest, ties to even, no overflow
  function fl(x, p) {
    if (x === 0) return 0;
    const s = Math.sign(x), a = Math.abs(x), e = Math.floor(Math.log2(a)), q = 2 ** (e - p + 1); // spacing in [2^e, 2^(e+1))
    let m = a / q; const fm = Math.floor(m), d = m - fm;
    m = d > 0.5 ? fm + 1 : d < 0.5 ? fm : (fm % 2 ? fm + 1 : fm);
    return s * m * q;
  }
  const ulpAt = (x, p) => 2 ** (Math.floor(Math.log2(Math.abs(x))) - p + 1);
  const floatsIn = (lo, hi, p) => { const out = []; for (let e = Math.floor(Math.log2(lo)); 2 ** e < hi; e++) for (let m = 2 ** (p - 1); m < 2 ** p; m++) { const x = m * 2 ** (e - p + 1); if (x >= lo - 1e-12 && x <= hi + 1e-12) out.push(x); } return out; };
  // root finding: three test functions with known roots
  const RF = [
    { f: (x) => x * x * x - 2 * x - 5, df: (x) => 3 * x * x - 2, r: 2.0945514815423265, br: [2, 3], tex: tx`x^3-2x-5`, mult: 1 },
    { f: (x) => Math.cos(x) - x, df: (x) => -Math.sin(x) - 1, r: 0.7390851332151607, br: [0, 1], tex: tx`\cos x-x`, mult: 1 },
    { f: (x) => (x - 1) ** 3, df: (x) => 3 * (x - 1) ** 2, r: 1, br: [0, 2.5], tex: tx`(x-1)^3`, mult: 3 },
  ];
  function bisection(F, K) { let [a, b] = F.br; const xs = []; for (let k = 0; k < K; k++) { const m = (a + b) / 2; xs.push(m); if (F.f(m) === 0) break; if (Math.sign(F.f(m)) === Math.sign(F.f(a))) a = m; else b = m; } return xs; }
  function newton(F, x0, K) { const xs = [x0]; let x = x0; for (let k = 0; k < K; k++) { const d = F.df(x); if (d === 0 || !Number.isFinite(x)) break; x = x - F.f(x) / d; if (!Number.isFinite(x) || Math.abs(x) > 1e6) break; xs.push(x); if (F.f(x) === 0) break; } return xs; }
  function secant(F, x0, x1, K) { const xs = [x0, x1]; let a = x0, b = x1; for (let k = 0; k < K; k++) { const fa = F.f(a), fb = F.f(b); if (fb === fa) break; const c = b - fb * (b - a) / (fb - fa); if (!Number.isFinite(c) || Math.abs(c) > 1e6) break; xs.push(c); a = b; b = c; if (F.f(c) === 0) break; } return xs; }
  const errs = (xs, r) => xs.map((x) => Math.abs(x - r));
  // estimated order of convergence from the last three errors above the rounding floor
  function orderEst(e) { const g = e.filter((x) => x > 1e-13 && x < 0.5); if (g.length < 3) return NaN; const [a, b, c] = g.slice(-3); return Math.log(c / b) / Math.log(b / a); }
  // Gauss-Legendre nodes and weights by Newton's method on P_n
  function legendre(n, x) { let p0 = 1, p1 = x; if (n === 0) return [1, 0]; for (let k = 2; k <= n; k++) { const p2 = ((2 * k - 1) * x * p1 - (k - 1) * p0) / k; p0 = p1; p1 = p2; } return [p1, n * (x * p1 - p0) / (x * x - 1)]; }
  function gaussLegendre(n) {
    const xs = [], ws = [];
    for (let i = 1; i <= n; i++) { let x = Math.cos(Math.PI * (i - 0.25) / (n + 0.5)); for (let it = 0; it < 100; it++) { const [p, dp] = legendre(n, x), dx = p / dp; x -= dx; if (Math.abs(dx) < 1e-16) break; } const dp = legendre(n, x)[1]; xs.push(x); ws.push(2 / ((1 - x * x) * dp * dp)); }
    const o = xs.map((x, i) => i).sort((a, b) => xs[a] - xs[b]); return { x: o.map((i) => xs[i]), w: o.map((i) => ws[i]) };
  }
  const gaussQ = (f, n) => { const G = gaussLegendre(n); return G.x.reduce((s, x, i) => s + G.w[i] * f(x), 0); };
  const trapQ = (f, n) => { const h = 2 / (n - 1); let s = 0; for (let i = 0; i < n; i++) s += (i === 0 || i === n - 1 ? 0.5 : 1) * f(-1 + i * h); return s * h; };
  const QF = [
    { f: Math.exp, I: Math.E - 1 / Math.E, tex: tx`e^x` },
    { f: (x) => x ** 6, I: 2 / 7, tex: tx`x^6` },
    { f: (x) => 1 / (1 + 25 * x * x), I: 0.4 * Math.atan(5), tex: tx`\frac{1}{1+25x^2}` },
    { f: (x) => Math.sqrt(Math.max(0, 1 - x * x)), I: Math.PI / 2, tex: tx`\sqrt{1-x^2}` },
  ];
  const lg10 = (x) => Math.log10(Math.max(x, 1e-16));
  const NOTE_CAP = (o) => (Number.isFinite(o) ? fmt(o, 2) : '–');

  /* ---------- 4. floating point and backward error ---------- */
  D['na-float'] = {
    render(ctx, v) {
      const p = Math.round(v.p), x = v.x, fx = fl(x, p), u = 2 ** -p, del = (fx - x) / x, XMAX = 8;
      L.h('p', 'lab-cap', ctx.host, T(tx`Every number a \(p=${p}\)-bit binary format can hold between \(\tfrac14\) and \(8\): \(2^{${p - 1}}=${2 ** (p - 1)}\) per binade, evenly spaced inside it, the spacing doubling at each power of two. Drag \(x\) and see where it rounds.`, tx`\(p=${p}\) ビットの2進形式が \(\tfrac14\) から \(8\) の間で表せるすべての数。2のべきの区間ごとに \(2^{${p - 1}}=${2 ** (p - 1)}\) 個が等間隔に並び、2のべきを越えるたびに間隔が倍になります。\(x\) をドラッグして、どこに丸められるかを見てください。`));
      const F = floatsIn(0.25, XMAX, p);
      const f = L.fig(ctx.host, { x: [0, XMAX], y: [-1, 1.3], aspect: 0.2, minH: 130, maxH: 190, ticksX: [0, 1, 2, 4, 8].map((k) => [k, String(k)]), ticksY: [], grid: false });
      [0.25, 0.5, 1, 2, 4].forEach((b) => f.vline(b, { c: 'muted', w: 0.8, dash: '2 4', op: 0.6 }));
      f.hline(0, { c: 'ink', w: 1.2 });
      F.forEach((y) => f.seg([y, -0.35], [y, 0.35], { c: 'c1', w: Math.log2(y) % 1 === 0 ? 2.2 : 1.3 }));
      f.seg([x, 0], [fx, 0], { c: 'c2', w: 4 });
      f.dot(fx, 0, { c: 'c1', r: 6.5 });
      f.text(fx, 0.6, tx`\(\operatorname{fl}(x)\)`, { c: 'c1', small: true });
      f.handle(x, 0, { c: 'hl', axis: 'x', bounds: [0.26, 7.99, -1, 1], label: tx`\(x\)`, onDrag: (q) => ctx.set('x', q) });
      // relative rounding error across the range
      L.h('p', 'lab-cap', ctx.host, T(tx`Relative error \(|\delta|=|\operatorname{fl}(x)-x|/|x|\) over the same range: a sawtooth that never exceeds the unit roundoff \(u=2^{-p}\).`, tx`同じ範囲での相対誤差 \(|\delta|=|\operatorname{fl}(x)-x|/|x|\)。のこぎり状で、単位丸め誤差 \(u=2^{-p}\) を決して超えません。`));
      const g = L.fig(ctx.host, { x: [0, XMAX], y: [0, u * 1.25], aspect: 0.3, minH: 160, maxH: 250, xlabel: tx`\(x\)`, ticksX: [0, 1, 2, 4, 8].map((k) => [k, String(k)]), ticksY: [[0, '0'], [u / 2, 'u/2'], [u, 'u']] });
      g.line(L.sample(0.25, XMAX, 4000, (t) => Math.abs(fl(t, p) - t) / t), { c: 'c2', w: 1.4 });
      g.hline(u, { c: 'ink', w: 1.2, dash: '5 4' });
      g.vline(x, { c: 'hl', w: 1.2, dash: '2 3' });
      g.dot(x, Math.abs(del), { c: 'hl', r: 6 });
      L.legend(ctx.host, [{ c: 'c1', label: T('representable numbers', '表せる数') }, { c: 'c2', label: T(tx`rounding error \(|\delta|\)`, tx`丸め誤差 \(|\delta|\)`) }, { c: 'ink', dash: true, label: tx`\(u=2^{-p}\)` }, { kind: 'dot', c: 'hl', label: tx`\(x\)` }]);
      const sp = ulpAt(x, p);
      ctx.readout([
        { k: tx`\(x\)`, v: fmt(x, 4) },
        { k: tx`\(\operatorname{fl}(x)\)`, v: String(fx), tone: 'key' },
        { k: T(tx`spacing near \(x\)`, tx`\(x\) 付近の間隔`), v: String(sp) },
        { k: tx`\(\delta=(\operatorname{fl}(x)-x)/x\)`, v: fmt(del, 4) },
        { k: tx`\(u=2^{-${p}}\)`, v: String(u), tone: Math.abs(del) <= u ? 'good' : 'warn' },
      ], T(tx`Every result of \(+,-,\times,\div\) is the exact result times \(1+\delta\) with \(|\delta|\le u\). Binary64 has \(p=53\), so \(u=2^{-53}\approx1.1\times10^{-16}\).`, tx`\(+,-,\times,\div\) の結果はどれも、正確な結果に \(|\delta|\le u\) の \(1+\delta\) を掛けたものです。倍精度では \(p=53\) なので \(u=2^{-53}\approx1.1\times10^{-16}\) です。`));
    },
  };

  /* ---------- 5. root finding: bisection, Newton and secant ---------- */
  D['na-roots'] = {
    render(ctx, v) {
      const F = RF[L.clamp(Math.round(v.fn), 0, 2)], x0 = v.x0, K = 40;
      const xb = bisection(F, K), xn = newton(F, x0, K), xsc = secant(F, x0, x0 + 0.1, K);
      const eb = errs(xb, F.r), en = errs(xn, F.r), es = errs(xsc, F.r);
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`\(f(x)=${F.tex}\) and Newton's steps from \(x_0\): follow the tangent down to the axis, then up to the curve. Drag \(x_0\).`, tx`\(f(x)=${F.tex}\) と \(x_0\) からのニュートン法の反復。接線に沿って軸まで下り、曲線まで戻ります。\(x_0\) をドラッグできます。`));
      const lo = Math.min(x0, F.r, F.br[0]) - 0.4, hi = Math.max(x0, F.r, F.br[1]) + 0.4;
      const ys = L.sample(lo, hi, 300, F.f).map((q) => q[1]), ymin = Math.max(-12, Math.min(...ys)), ymax = Math.min(Math.max(12, Math.abs(F.f(x0)) * 1.05), 40, Math.max(...ys));
      const pad = (ymax - ymin) * 0.08;
      const f = L.fig(c1, { x: [lo, hi], y: [ymin - pad, ymax + pad], aspect: 0.8, maxH: 360, xlabel: tx`\(x\)`, ylabel: tx`\(f(x)\)` });
      f.hline(0, { c: 'ink', w: 1 });
      f.line(L.sample(lo, hi, 400, F.f), { c: 'ink', w: 2.4, op: 0.8 });
      f.dot(F.r, 0, { c: 'c3', r: 5 });
      xn.slice(0, 6).forEach((x, k) => { const nx = xn[k + 1]; if (nx === undefined) return; const y = F.f(x); if (Math.abs(y) < 40 && nx > lo - 0.5 && nx < hi + 0.5) { f.seg([x, 0], [x, y], { c: 'c1', w: 1, dash: '2 3', op: 0.7 }); f.seg([x, y], [nx, 0], { c: 'c1', w: 1.8 }); f.dot(x, y, { c: 'c1', r: 3.5 }); } });
      f.handle(x0, 0, { c: 'hl', axis: 'x', bounds: [0.5, 3.5, ymin, ymax], label: tx`\(x_0\)`, onDrag: (q) => ctx.set('x0', q) });
      // right: errors against iteration number
      L.h('p', 'lab-cap', c2, T(tx`Error \(|x_k-r|\) against step \(k\), log scale. A straight line is linear convergence; a curve that bends down ever faster is superlinear.`, tx`誤差 \(|x_k-r|\) とステップ \(k\)（対数目盛）。直線は1次収束、どんどん速く下に曲がる曲線は超1次収束です。`));
      const KM = 30, g = L.fig(c2, { x: [0, KM], y: [-16, 1], aspect: 0.8, maxH: 360, xlabel: tx`\(k\)`, ticksY: [-16, -12, -8, -4, 0].map((k) => [k, k === 0 ? '1' : `1e${k}`]) });
      const ser = (e, c, dash) => { const z = e.findIndex((x) => x < 1e-16); const pts = e.slice(0, z < 0 ? KM + 1 : Math.min(KM + 1, z + 1)).map((x, k) => [k, Math.max(-16, lg10(x))]); g.line(pts, { c, w: 2, dash }); pts.forEach(([k, y]) => g.dot(k, y, { c, r: 2.6 })); };
      ser(eb, 'c2'); ser(es, 'c3', '5 3'); ser(en, 'c1');
      g.hline(Math.log10(2.2e-16 * Math.max(1, F.r)), { c: 'muted', w: 1, dash: '2 4' });
      const on = orderEst(en), os = orderEst(es), eb2 = eb.filter((x) => x > 1e-13), bisRatio = eb2.length > 2 ? (eb2[eb2.length - 1] / eb2[0]) ** (1 / (eb2.length - 1)) : NaN;
      L.legend(ctx.host, [{ c: 'c2', label: T('bisection', '二分法') }, { c: 'c1', label: T("Newton's method", 'ニュートン法') }, { c: 'c3', dash: true, label: T('secant method', 'セカント法') }, { kind: 'dot', c: 'c3', label: T(tx`root \(r\)`, tx`根 \(r\)`) }, { c: 'muted', dash: true, label: T('rounding floor', '丸めの下限') }]);
      const steps = (e) => { const i = e.findIndex((x) => x < 1e-10); return i < 0 ? '–' : String(i); };
      ctx.readout([
        { k: tx`\(r\)`, v: fmt(F.r, 10) },
        { k: T('order: Newton, secant', '次数：ニュートン法、セカント法'), v: `${NOTE_CAP(on)}, ${NOTE_CAP(os)}`, tone: 'key' },
        { k: T('bisection: mean error ratio per step', '二分法：1ステップあたりの平均誤差比'), v: NOTE_CAP(bisRatio) },
        { k: T(tx`steps to \(10^{-10}\)`, tx`\(10^{-10}\) までのステップ`), v: `${steps(eb)}, ${steps(en)}, ${steps(es)}` },
      ], F.mult > 1 ? T(tx`At a root of multiplicity \(${F.mult}\), \(f'(r)=0\) and Newton's method is only linear, with ratio \(1-1/${F.mult}=${fmt(1 - 1 / F.mult, 3)}\).`, tx`重複度 \(${F.mult}\) の根では \(f'(r)=0\) なので、ニュートン法は比 \(1-1/${F.mult}=${fmt(1 - 1 / F.mult, 3)}\) の1次収束しかしません。`)
        : en.slice(-1)[0] > 1e-6 ? T(tx`From this \(x_0\) Newton's method has not converged: a tangent near a flat spot of \(f\) throws it far away.`, tx`この \(x_0\) からはニュートン法は収束していません。\(f\) の平らな所の接線が遠くへ飛ばしてしまいます。`)
          : T(tx`Bisection halves the error each step (order \(1\)); Newton's method squares it (order \(2\)); the secant method has order \(\tfrac{1+\sqrt5}{2}\approx1.618\) with one function value per step.`, tx`二分法は毎ステップ誤差を半分にし（次数 \(1\)）、ニュートン法は2乗し（次数 \(2\)）、セカント法は1ステップに関数値1つで次数 \(\tfrac{1+\sqrt5}{2}\approx1.618\) です。`));
    },
  };

  /* ---------- 6. Gaussian quadrature ---------- */
  D['na-gauss'] = {
    render(ctx, v) {
      const n = Math.round(v.n), Fq = QF[L.clamp(Math.round(v.fn), 0, 3)], G = gaussLegendre(n), est = gaussQ(Fq.f, n), err = Math.abs(est - Fq.I);
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, T(tx`\(f(x)=${Fq.tex}\) and the \(${n}\)-point Gauss rule. Each rectangle has width \(w_i\) and height \(f(x_i)\), so their total area is the estimate; each one contains its node.`, tx`\(f(x)=${Fq.tex}\) と \(${n}\) 点ガウス則。各長方形は幅 \(w_i\)、高さ \(f(x_i)\) なので、面積の合計が近似値です。各長方形はその節点を含みます。`));
      const ys = L.sample(-1, 1, 200, Fq.f).map((q) => q[1]), ymax = Math.max(...ys) * 1.12;
      const f = L.fig(c1, { x: [-1, 1], y: [0, ymax], aspect: 0.75, maxH: 360, xlabel: tx`\(x\)` });
      let left = -1;
      G.x.forEach((x, i) => { const w = G.w[i]; f.rect(left, 0, w, Fq.f(x), { c: i % 2 ? 'c1' : 'c3', fo: 0.22, w: 1, layer: 'under' }); left += w; });
      f.area(L.sample(-1, 1, 300, Fq.f), { c: 'muted', fo: 0.12, base: 0 });
      f.line(L.sample(-1, 1, 300, Fq.f), { c: 'ink', w: 2.4 });
      G.x.forEach((x) => { f.seg([x, 0], [x, Fq.f(x)], { c: 'hl', w: 1.2, dash: '2 3' }); f.dot(x, Fq.f(x), { c: 'hl', r: 5.5 }); });
      // right: error against the number of points, Gauss and trapezoid
      L.h('p', 'lab-cap', c2, T(tx`Error against the number of function values \(n\), log scale. Drag the marker to change \(n\).`, tx`関数値の個数 \(n\) と誤差（対数目盛）。印をドラッグすると \(n\) が変わります。`));
      const NM = 12, g = L.fig(c2, { x: [1, NM], y: [-16, 1], aspect: 0.8, maxH: 360, xlabel: tx`\(n\)`, ticksX: [1, 2, 4, 6, 8, 10, 12].map((k) => [k, String(k)]), ticksY: [-16, -12, -8, -4, 0].map((k) => [k, k === 0 ? '1' : `1e${k}`]) });
      const eg = L.seq(NM, (i) => [i + 1, lg10(Math.abs(gaussQ(Fq.f, i + 1) - Fq.I))]);
      const et = L.seq(NM - 1, (i) => [i + 2, lg10(Math.abs(trapQ(Fq.f, i + 2) - Fq.I))]);
      g.line(et, { c: 'c2', w: 2, dash: '5 3' }); et.forEach(([k, y]) => g.dot(k, y, { c: 'c2', r: 2.6 }));
      g.line(eg, { c: 'c1', w: 2.2 }); eg.forEach(([k, y]) => g.dot(k, y, { c: 'c1', r: 2.8 }));
      g.vline(n, { c: 'hl', w: 1.2, dash: '2 3' }); g.dot(n, lg10(err), { c: 'hl', r: 6.5 });
      g.handle(n, -15, { c: 'hl', axis: 'x', snap: 1, bounds: [1, 10, -16, 1], label: tx`\(n\)`, onDrag: (k) => ctx.set('n', Math.round(k)) });
      L.legend(ctx.host, [{ c: 'ink', label: tx`\(f(x)\)` }, { kind: 'dot', c: 'hl', label: T(tx`nodes \(x_i\), roots of \(P_n\)`, tx`節点 \(x_i\)（\(P_n\) の根）`) }, { c: 'c1', label: T('Gauss–Legendre', 'ガウス・ルジャンドル') }, { c: 'c2', dash: true, label: T(tx`trapezoid rule, same \(n\)`, tx`台形則（同じ \(n\)）`) }]);
      ctx.readout([
        { k: T('estimate', '近似値'), v: fmt(est, 10), tone: 'key' },
        { k: T('exact', '厳密値'), v: fmt(Fq.I, 10) },
        { k: T('error', '誤差'), v: err < 1e-15 ? tx`\(<10^{-15}\)` : (() => { const [m, e] = err.toExponential(2).split('e'); return tx`\(${m}\times10^{${Number(e)}}\)`; })() },
        { k: T('exact up to degree', '正確な次数'), v: tx`\(2n-1=${2 * n - 1}\)` },
      ], Fq.tex === 'x^6' ? (n >= 4 ? T(tx`With \(n\ge4\) the rule is exact for \(x^6\), since \(6\le2n-1\); the remaining error is rounding.`, tx`\(n\ge4\) では \(6\le2n-1\) なので \(x^6\) に対して正確で、残る誤差は丸めです。`) : T(tx`\(6>2n-1=${2 * n - 1}\), so \(x^6\) is beyond the degree this rule integrates exactly.`, tx`\(6>2n-1=${2 * n - 1}\) なので、\(x^6\) はこの規則が正確に積分できる次数を超えています。`))
        : Fq.tex === tx`\sqrt{1-x^2}` ? T(tx`The square root is not smooth at \(\pm1\), so Gauss converges only algebraically here, like \(n^{-3}\).`, tx`平方根は \(\pm1\) で滑らかでないので、ここではガウス則も \(n^{-3}\) 程度の代数的な収束しかしません。`)
          : T(tx`For a smooth \(f\) the Gauss error falls geometrically with \(n\); the trapezoid rule's falls like \(n^{-2}\).`, tx`滑らかな \(f\) では、ガウス則の誤差は \(n\) に対して幾何級数的に減り、台形則の誤差は \(n^{-2}\) のように減ります。`));
    },
  };

  window.LabModels = window.LabModels || {};
  window.LabModels['numerical-analysis'] = { RE, RK, RB, RK4_LIMIT, direct, stable, relErr, runge, nodes, interp, maxErr, fl, ulpAt, floatsIn, RF, bisection, newton, secant, orderEst, legendre, gaussLegendre, gaussQ, trapQ, QF };
})();
