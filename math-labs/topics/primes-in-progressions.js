'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * 1. Prime races: the primes up to 10^6 by a sieve, the counts pi(x; q, a) of primes p <= x with p = a (mod q), the
   *    exact step functions binned into min/max envelopes, the intervals where a square class is strictly ahead of a
   *    non-square class (for q = 4 the first is [26861, 26863)), and the share of [2, X] on which every square class
   *    trails every non-square class (Chebyshev's bias).
   * 2. Dirichlet characters mod q: (Z/qZ)^x split by the Chinese remainder theorem into cyclic factors (a primitive
   *    root mod p^k, and -1, 5 mod 2^k), discrete logarithms, and every character as exact exponents t with
   *    chi(a) = exp(2 pi i t / E), E the exponent of the group. Orthogonality sum_chi conj(chi(a)) chi(n) = phi(q)[n = a].
   * 3. L(1, chi) = -(1/q) sum_a chi(a) psi(a/q) (digamma), the partial sums S_N = sum_{n<=N} chi(n)/n, closed forms
   *    from the class number formula, and the sums of 1/p over p <= x in each class, which grow like ln ln x / phi(q).
   */
  const NMAX = 1000000;
  let PR = null;
  const primes = () => {
    if (PR) return PR;
    const s = new Uint8Array(NMAX + 1), out = [];
    for (let i = 2; i <= NMAX; i++) if (!s[i]) { out.push(i); for (let j = i * i; j <= NMAX; j += i) s[j] = 1; }
    return (PR = Int32Array.from(out));
  };
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const units = (q) => { const u = []; for (let a = 1; a < q; a++) if (gcd(a, q) === 1) u.push(a); return u; };
  const phi = (q) => units(q).length;
  const isSquare = (a, q) => { for (let x = 1; x < q; x++) if ((x * x) % q === ((a % q) + q) % q) return true; return false; };
  const countLE = (arr, x) => { let lo = 0, hi = arr.length; while (lo < hi) { const m = (lo + hi) >> 1; if (arr[m] <= x) lo = m + 1; else hi = m; } return lo; };
  const mulOrder = (b, q) => { if (gcd(b, q) !== 1) return 0; let x = b % q, o = 1; while (x !== 1 % q) { x = (x * b) % q; o++; } return o; };
  const inverse = (a, q) => { for (let x = 1; x < q; x++) if ((a * x) % q === 1) return x; return 0; };

  // counts of primes <= x in each unit class mod q; tot counts the primes not dividing q
  function piq(x, q) {
    const P = primes(), n = countLE(P, x), U = units(q), c = {};
    U.forEach((a) => (c[a] = 0));
    let tot = 0;
    for (let k = 0; k < n; k++) { const r = P[k] % q; if (r in c) { c[r]++; tot++; } }
    return { pi: n, tot, c };
  }

  // the race up to X: envelopes per bin, reversal intervals, share of the bias
  function race(q, X, bins) {
    const P = primes(), U = units(q), ph = U.length, sq = U.map((a) => isSquare(a, q)), two = ph === 2;
    const idx = new Int32Array(q).fill(-1); U.forEach((a, i) => (idx[a] = i));
    const nsI = sq.indexOf(false), sqI = sq.indexOf(true);
    const cnt = new Float64Array(ph); let tot = 0;
    const ns = two ? 1 : ph;
    const val = (s) => (two ? cnt[nsI] - cnt[sqI] : cnt[s] - tot / ph);
    const mn = Array.from({ length: ns }, () => new Float64Array(bins).fill(Infinity));
    const mx = Array.from({ length: ns }, () => new Float64Array(bins).fill(-Infinity));
    const state = () => {
      let a = -Infinity, b = Infinity;
      for (let i = 0; i < ph; i++) if (sq[i]) a = Math.max(a, cnt[i]); else b = Math.min(b, cnt[i]);
      return a < b ? 1 : a > b ? -1 : 0;   // 1: every square class trails; -1: some square class is strictly ahead
    };
    const n = countLE(P, X), runs = [];
    let k = 0, last = 2, cur = state(), biasLen = 0, runStart = null;
    for (let b = 0; b < bins; b++) {
      const hiX = (X * (b + 1)) / bins;
      for (let s = 0; s < ns; s++) { const v = val(s); if (v < mn[s][b]) mn[s][b] = v; if (v > mx[s][b]) mx[s][b] = v; }
      while (k < n && (P[k] < hiX || b === bins - 1)) {
        const p = P[k], i = idx[p % q];
        if (cur === 1) biasLen += p - last;
        last = p;
        if (i >= 0) { cnt[i]++; tot++; }
        const nx = state();
        if (nx === -1 && cur !== -1) runStart = p;
        if (nx !== -1 && cur === -1) runs.push([runStart, p]);
        cur = nx;
        for (let s = 0; s < ns; s++) { const v = val(s); if (v < mn[s][b]) mn[s][b] = v; if (v > mx[s][b]) mx[s][b] = v; }
        k++;
      }
    }
    if (cur === 1) biasLen += X - last;
    if (cur === -1) runs.push([runStart, X]);
    return { q, X, bins, U, ph, sq, two, nsI, sqI, mn, mx, runs, share: biasLen / (X - 2), cnt: Array.from(cnt), tot };
  }
  // the first x at which a square class is strictly ahead (null if none up to the limit)
  const firstReversal = (q, X = NMAX) => { const R = race(q, X, 16); return R.runs.length ? R.runs[0][0] : null; };

  // Dirichlet characters
  const CG = {};
  function charGroup(q) {
    if (CG[q]) return CG[q];
    const comps = []; let m = q;
    for (let p = 2; p <= m; p++) if (m % p === 0) { let pk = 1; while (m % p === 0) { m /= p; pk *= p; } comps.push([p, pk]); }
    const ords = [], logs = [], gens = [];
    for (const [p, pk] of comps) {
      if (p === 2) {
        if (pk === 2) continue;
        if (pk === 4) { ords.push(2); gens.push([pk, -1]); logs.push((a) => [a % 4 === 3 ? 1 : 0]); continue; }
        const n = pk / 4, tab = new Map(); let x = 1;
        for (let j = 0; j < n; j++) { tab.set(x, j); x = (x * 5) % pk; }
        ords.push(2, n); gens.push([pk, -1], [pk, 5]);
        logs.push((a) => { const r = a % pk, s = r % 4 === 3 ? 1 : 0; return [s, tab.get(s ? pk - r : r)]; });
      } else {
        const ph = (pk / p) * (p - 1);
        let g = 2;
        for (; g < pk; g++) { if (gcd(g, pk) !== 1) continue; let x = g % pk, o = 1; while (x !== 1) { x = (x * g) % pk; o++; } if (o === ph) break; }
        const tab = new Map(); let x = 1;
        for (let j = 0; j < ph; j++) { tab.set(x, j); x = (x * g) % pk; }
        ords.push(ph); gens.push([pk, g]); logs.push((a) => [tab.get(a % pk)]);
      }
    }
    const U = units(q), E = ords.reduce((a, b) => (a * b) / gcd(a, b), 1);
    const ind = new Map(U.map((a) => [a, logs.flatMap((fn) => fn(a))]));
    let tuples = [[]];
    for (const n of ords) { const nt = []; for (const t of tuples) for (let c = 0; c < n; c++) nt.push([...t, c]); tuples = nt; }
    const chars = tuples.map((c) => {
      const t = new Int32Array(q).fill(-1);
      for (const a of U) { const e = ind.get(a); let s = 0; for (let i = 0; i < ords.length; i++) s += c[i] * e[i] * (E / ords[i]); t[a] = ((s % E) + E) % E; }
      let ord = 1;
      for (; ord <= E; ord++) if (U.every((a) => (t[a] * ord) % E === 0)) break;
      return { c, t, ord, real: ord <= 2 };
    });
    chars.sort((x, y) => x.ord - y.ord);
    return (CG[q] = { q, U, phi: U.length, E, ords, gens, chars });
  }
  const chiVal = (G, j, a) => { const t = G.chars[j].t[((a % G.q) + G.q) % G.q]; return t < 0 ? [0, 0] : [Math.cos((2 * Math.PI * t) / G.E), Math.sin((2 * Math.PI * t) / G.E)]; };
  // sum over all characters of conj(chi(a)) chi(n)
  function orthoSum(q, a, n) {
    const G = charGroup(q); let re = 0, im = 0;
    for (let j = 0; j < G.phi; j++) { const u = chiVal(G, j, a), w = chiVal(G, j, n); re += u[0] * w[0] + u[1] * w[1]; im += u[0] * w[1] - u[1] * w[0]; }
    return [re, im];
  }
  // sum over residues of chi(a) conj(psi(a))
  function rowInner(q, j, k) {
    const G = charGroup(q); let re = 0, im = 0;
    for (const a of G.U) { const u = chiVal(G, j, a), w = chiVal(G, k, a); re += u[0] * w[0] + u[1] * w[1]; im += u[1] * w[0] - u[0] * w[1]; }
    return [re, im];
  }

  // L(1, chi)
  const digamma = (x) => { let r = 0; while (x < 12) { r -= 1 / x; x += 1; } const x2 = 1 / (x * x); return r + Math.log(x) - 0.5 / x - x2 * (1 / 12 - x2 * (1 / 120 - x2 * (1 / 252 - x2 * (1 / 240 - x2 / 132)))); };
  function L1(q, j) {
    const G = charGroup(q); let re = 0, im = 0;
    for (const a of G.U) { const [c, s] = chiVal(G, j, a), d = digamma(a / q); re += c * d; im += s * d; }
    return [-re / q, -im / q];
  }
  function partialSums(q, j, N) {
    const G = charGroup(q), re = new Float64Array(N + 1), im = new Float64Array(N + 1);
    for (let n = 1; n <= N; n++) { const [c, s] = chiVal(G, j, n); re[n] = re[n - 1] + c / n; im[n] = im[n - 1] + s / n; }
    return { re, im };
  }
  const SQ5 = Math.sqrt(5), GOLD = Math.log((1 + SQ5) / 2);
  const CF = [
    [tx`\frac{\pi}{4}`, Math.PI / 4], [tx`\frac{\pi}{3\sqrt3}`, Math.PI / (3 * Math.sqrt(3))], [tx`\frac{\pi}{2\sqrt3}`, Math.PI / (2 * Math.sqrt(3))],
    [tx`\frac{2}{\sqrt5}\ln\frac{1+\sqrt5}{2}`, (2 * GOLD) / SQ5], [tx`\frac{3}{\sqrt5}\ln\frac{1+\sqrt5}{2}`, (3 * GOLD) / SQ5], [tx`\frac{8}{3\sqrt5}\ln\frac{1+\sqrt5}{2}`, (8 * GOLD) / (3 * SQ5)],
    [tx`\frac{\pi}{2\sqrt2}`, Math.PI / (2 * Math.SQRT2)], [tx`\frac{\ln(1+\sqrt2)}{\sqrt2}`, Math.log(1 + Math.SQRT2) / Math.SQRT2],
    [tx`\frac{\pi}{\sqrt7}`, Math.PI / Math.sqrt(7)], [tx`\frac{\pi}{2\sqrt7}`, Math.PI / (2 * Math.sqrt(7))], [tx`\frac{\pi}{\sqrt{11}}`, Math.PI / Math.sqrt(11)],
    [tx`\frac{\pi}{3}`, Math.PI / 3], [tx`\frac{\ln(2+\sqrt3)}{\sqrt3}`, Math.log(2 + Math.sqrt(3)) / Math.sqrt(3)],
    [tx`\frac{2}{\sqrt{13}}\ln\frac{3+\sqrt{13}}{2}`, (2 * Math.log((3 + Math.sqrt(13)) / 2)) / Math.sqrt(13)],
    [tx`\frac{2\pi}{\sqrt{15}}`, (2 * Math.PI) / Math.sqrt(15)], [tx`\frac{2\pi}{5\sqrt3}`, (2 * Math.PI) / (5 * Math.sqrt(3))],
  ];
  const closedForm = (z) => (Math.abs(z[1]) > 1e-9 ? null : (CF.find((c) => Math.abs(c[1] - z[0]) < 1e-9) || null));
  // sums of 1/p over p <= x in each unit class, at log-spaced x from 10 to 10^6
  const RS = {};
  function recipSums(q, m = 240) {
    if (RS[q]) return RS[q];
    const P = primes(), U = units(q), idx = new Int32Array(q).fill(-1); U.forEach((a, i) => (idx[a] = i));
    const acc = new Float64Array(U.length), xs = [], ys = U.map(() => []);
    let k = 0, all = 0;
    const tot = [];
    for (let i = 0; i <= m; i++) {
      const x = 10 * Math.pow(1e5, i / m);
      while (k < P.length && P[k] <= x * (1 + 1e-12)) { const j = idx[P[k] % q]; all += 1 / P[k]; if (j >= 0) acc[j] += 1 / P[k]; k++; }
      xs.push(x); U.forEach((_, j) => ys[j].push(acc[j])); tot.push(all);
    }
    return (RS[q] = { U, xs, ys, tot });
  }

  const M = { NMAX, primes, gcd, units, phi, isSquare, countLE, mulOrder, inverse, piq, race, firstReversal, charGroup, chiVal, orthoSum, rowInner, digamma, L1, partialSums, CF, closedForm, recipSums };
  (window.LabModels = window.LabModels || {})['primes-in-progressions'] = M;

  /* ---------------- shared helpers ---------------- */
  const commas = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const texInt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '{,}');
  const nf = (x, d = 5) => { const s = x.toFixed(d); return s === (-0).toFixed(d) ? (0).toFixed(d) : s; };
  const cfmt = (z, d = 5) => (Math.abs(z[1]) < 5e-12 ? nf(z[0], d) : `${nf(z[0], d)}${z[1] < 0 ? '-' : '+'}${nf(Math.abs(z[1]), d)}\\,i`);
  function snapTo(val, prev, list) {
    if (list.includes(val)) return val;
    const up = list.filter((n) => n > val), dn = list.filter((n) => n < val);
    if (val >= prev && up.length) return up[0];
    if (val < prev && dn.length) return dn[dn.length - 1];
    return up.length ? up[0] : dn[dn.length - 1];
  }
  function snapKey(ctx, st, key, val, list) {
    const v0 = Math.round(val), prev = st['prev_' + key] ?? v0, s = snapTo(v0, prev, list);
    st['prev_' + key] = s;
    if (s !== v0) setTimeout(() => ctx.set(key, s, true), 0);
    return s;
  }
  const COLS = ['c1', 'c2', 'c3', 'c4'];

  /* ================= 1. prime races and Chebyshev's bias ================= */
  const QS = [3, 4, 5, 8];
  const xTicks = (X) => L.ticks(0, X, 4).filter((v) => v <= X * 0.9).map((v) => [v, commas(v)]);
  D['pap-prime-race'] = {
    render(ctx, v) {
      const st = ctx.state;
      st.anim?.stop();
      const q = QS[clamp(Math.round(v.q), 0, 3)], X = Math.round(Math.pow(10, clamp(v.X, 2, 6)));
      const bins = 360, R = race(q, X, bins), U = R.U, ph = R.ph, two = R.two;
      const key = q + ':' + X;
      if (st.key !== key) { st.key = key; st.cx = q === 4 && R.runs.length ? R.runs[0][0] : X; }
      const cx = clamp(Math.round(st.cx), 2, X), C = piq(cx, q);
      const nsA = U[R.nsI];
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1), g1 = L.h('div', '', c1), ah = L.h('div', '', c1);
      const cap2 = L.h('p', 'lab-cap', c2), g2 = L.h('div', '', c2);
      const lg = L.h('div', '', ctx.host);

      L.setText(cap1, two
        ? T(tx`The lead of the non-squares, \(\pi(x;${q},${nsA})-\pi(x;${q},1)\), as an exact step function of \(x\) (each pixel column shows its least and greatest value). Orange: primes \(\equiv ${nsA}\) are ahead. Blue, below the axis: primes \(\equiv1\) are ahead${q === 4 ? ', which happens first at the gold mark' : ''}. Drag the gold cursor; press Play to run the race from the start.`,
          tx`非平方類のリード \(\pi(x;${q},${nsA})-\pi(x;${q},1)\) を、\(x\) の正確な階段関数として描いています（各ピクセル列にはその範囲の最小値と最大値を示します）。橙は \(${nsA}\) と合同な素数が先行している区間、軸より下の青は \(1\) と合同な素数が先行している区間で、${q === 4 ? '最初に起こるのは金色の印の位置です' : 'この範囲では一度も起こりません'}。金色のカーソルをドラッグするか、再生して競争を最初から見てください。`)
        : T(tx`Each class \(a\) modulo \(${q}\) against the average: \(\pi(x;${q},a)-\tfrac1{${ph}}\pi^{*}(x)\), where \(\pi^{*}(x)\) counts the primes up to \(x\) that do not divide \(${q}\). The square class${U.filter((a, i) => R.sq[i]).length > 1 ? 'es' : ''} \(${U.filter((a, i) => R.sq[i]).join(',')}\) run${U.filter((a, i) => R.sq[i]).length > 1 ? '' : 's'} below the others. Drag the gold cursor; press Play to run the race.`,
          tx`\(${q}\) を法とする各剰余類 \(a\) を平均と比べた \(\pi(x;${q},a)-\tfrac1{${ph}}\pi^{*}(x)\) です。\(\pi^{*}(x)\) は \(x\) 以下で \(${q}\) を割らない素数の個数です。平方類 \(${U.filter((a, i) => R.sq[i]).join(',')}\) はほかの類より下を走ります。金色のカーソルをドラッグするか、再生して競争を見てください。`));

      let lo = Infinity, hi = -Infinity;
      for (let s = 0; s < R.mn.length; s++) for (let b = 0; b < bins; b++) { lo = Math.min(lo, R.mn[s][b]); hi = Math.max(hi, R.mx[s][b]); }
      const span = Math.max(4, hi - lo), ylo = two ? Math.min(lo, 0) - 0.14 * span : lo - 0.1 * span, yhi = hi + 0.16 * span;
      const f = L.fig(g1, { x: [0, X], y: [ylo, yhi], aspect: 0.62, maxH: 470, xlabel: tx`\(x\)`, ylabel: two ? tx`\(\pi(x;${q},${nsA})-\pi(x;${q},1)\)` : tx`\(\pi(x;${q},a)-\tfrac1{${ph}}\pi^{*}(x)\)`, ticksX: xTicks(X) });
      f.hline(0, { c: 'ink', w: 1.1 });
      if (two) {
        // reversal markers: group the intervals where the square class leads
        const groups = [];
        for (const [s, e] of R.runs) { const g = groups[groups.length - 1]; if (g && s - g[1] < X / 30) g[1] = e; else groups.push([s, e]); }
        groups.slice(0, 4).forEach(([s]) => {
          f.vline(s, { c: 'hl', w: 1.2, dash: '3 3', layer: 'under' });
          const right = s > X * 0.62, b0 = Math.floor((s / X) * bins), w0 = Math.ceil(bins * 0.05);
          let top = 0; for (let b = Math.max(0, b0 - w0); b <= Math.min(bins - 1, b0 + w0); b++) top = Math.max(top, R.mx[0][b]);
          f.text(s, Math.min(top + 0.05 * span, yhi - 0.13 * span), tx`\(${texInt(s)}\)`, { anchor: right ? 'end' : 'start', dx: right ? -5 : 5, dy: -4, small: true, layer: 'main' });
        });
      }
      const draw = (kb) => {
        f.clear('over');
        const xe = (X * kb) / bins;
        if (two) {
          const pos = [[0, 0]], neg = [[0, 0]], top = [];
          for (let b = 0; b < kb; b++) {
            const x0 = (X * b) / bins, x1 = (X * (b + 1)) / bins, M1 = Math.max(0, R.mx[0][b]), m1 = Math.min(0, R.mn[0][b]);
            pos.push([x0, M1], [x1, M1]); neg.push([x0, m1], [x1, m1]); top.push([(x0 + x1) / 2, R.mx[0][b]]);
          }
          pos.push([xe, 0]); neg.push([xe, 0]);
          if (kb > 0) {
            f.poly(pos, { c: 'c2', fill: 'c2', fo: 0.3, w: 0.01, layer: 'over' });
            f.poly(neg, { c: 'c1', fill: 'c1', fo: 0.95, w: 0.01, layer: 'over' });
            f.line(top, { c: 'c2', w: 1.5, layer: 'over' });
          }
          for (const [s0, e0] of R.runs) if (s0 <= xe) { const m0 = Math.min(-1, ...R.mn[0].slice(Math.floor((s0 / X) * bins), Math.min(bins, Math.floor((e0 / X) * bins) + 1))); f.seg([s0, 0], [s0, m0], { c: 'c1', w: 3.2, layer: 'over' }); f.dot(s0, m0, { c: 'c1', r: 6.5, hollow: true, layer: 'over' }); }
        } else {
          for (let s = 0; s < R.mn.length; s++) {
            const pts = [];
            for (let b = 0; b < kb; b++) { const xb = (X * (b + 0.5)) / bins; pts.push([xb, R.mn[s][b]], [xb, R.mx[s][b]]); }
            if (pts.length > 1) f.line(pts, { c: COLS[s], w: R.sq[s] ? 1.9 : 1.2, layer: 'over' });
          }
        }
        return xe;
      };
      draw(bins);
      const cy = two ? C.c[nsA] - C.c[1] : 0, hy = ylo + 0.05 * (yhi - ylo);
      f.vline(cx, { c: 'hl', w: 1.6, layer: 'main' });
      if (two) f.dot(cx, cy, { c: 'hl', r: 4.5, layer: 'main' });
      f.handle(cx, hy, { c: 'hl', r: 7, axis: 'x', bounds: [2, X, ylo, yhi], label: T('cursor x: drag along the race', 'カーソル x：競争に沿ってドラッグ'), onDrag: (x) => {
        const nx = clamp(Math.round(x), 2, X); if (nx === st.cx) return; st.cx = nx; ctx.redraw();
      } });
      st.anim = L.animator(ah, (dt, t, lab) => {
        const dur = 5, done = t >= dur + 0.3, kb = done ? bins : Math.min(bins, Math.floor((t / dur) * bins));
        const xe = draw(kb);
        L.setText(lab, tx`\(x\le ${texInt(Math.min(X, xe))}\)`);
        return !done;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Run the race', '競争を再生') });

      // the classes at the cursor
      const dev = U.map((a) => C.c[a] - C.tot / ph), yr = Math.max(1.5, ...dev.map(Math.abs)) * 1.45;
      L.setText(cap2, T(tx`At the cursor \(x=${texInt(cx)}\): each bar is the count \(\pi(x;${q},a)\) (written on it) minus the average \(\tfrac1{${ph}}\pi^{*}(x)=${nf(C.tot / ph, 2)}\). ${R.sq.filter(Boolean).length > 1 ? 'Squares' : 'The square'} modulo \(${q}\): \(${U.filter((a, i) => R.sq[i]).join(',')}\).`,
        tx`カーソル \(x=${texInt(cx)}\) での各剰余類です。棒は個数 \(\pi(x;${q},a)\)（棒に記した数）から平均 \(\tfrac1{${ph}}\pi^{*}(x)=${nf(C.tot / ph, 2)}\) を引いたものです。\(${q}\) を法とする平方類は \(${U.filter((a, i) => R.sq[i]).join(',')}\) です。`));
      const f2 = L.fig(g2, { x: [0.3, ph + 0.7], y: [-yr, yr], aspect: 0.95, maxH: 430, xlabel: T(tx`class \(a\bmod ${q}\)`, tx`剰余類 \(a\bmod ${q}\)`), ticksX: U.map((a, i) => [i + 1, String(a)]), grid: false });
      f2.hline(0, { c: 'ink', w: 1.1 });
      U.forEach((a, i) => {
        const d = dev[i], col = two ? (R.sq[i] ? 'c1' : 'c2') : COLS[i];
        f2.rect(i + 0.62, Math.min(0, d), 0.76, Math.max(Math.abs(d), yr * 0.004), { fill: col, fo: 0.85, nostroke: true });
        f2.text(i + 1, d, String(C.c[a]), { anchor: 'middle', dy: d >= 0 ? -6 : 15, small: true, layer: 'main' });
        if (R.sq[i]) f2.text(i + 1, -yr, T('square', '平方'), { anchor: 'middle', dy: -6, small: true, c: 'muted', layer: 'main' });
      });

      L.legend(lg, two
        ? [{ c: 'c2', kind: 'fill', label: T(tx`primes \(\equiv ${nsA}\pmod ${q}\) ahead (a non-square)`, tx`\(${nsA}\pmod ${q}\) の素数が先行（非平方）`) }, { c: 'c1', kind: 'fill', label: T(tx`primes \(\equiv 1\pmod ${q}\) ahead (a square)`, tx`\(1\pmod ${q}\) の素数が先行（平方）`) }, { c: 'hl', kind: 'dot', label: T('cursor, drag to move', 'カーソル（ドラッグで移動）') }]
        : [...U.map((a, i) => ({ c: COLS[i], label: R.sq[i] ? T(tx`\(a=${a}\), a square`, tx`\(a=${a}\)（平方）`) : T(tx`\(a=${a}\)`, tx`\(a=${a}\)`) })), { c: 'hl', kind: 'dot', label: T('cursor', 'カーソル') }]);

      const items = [{ k: T('cursor', 'カーソル'), v: tx`\(x=${texInt(cx)}\)` }, { k: tx`\(\pi(x)\)`, v: tx`\(${texInt(C.pi)}\)` }];
      U.forEach((a, i) => items.push({ k: tx`\(\pi(x;${q},${a})\)`, v: tx`\(${texInt(C.c[a])}\)`, tone: R.sq[i] ? undefined : 'key' }));
      items.push({ k: T(tx`share of \(2\le x\le ${texInt(X)}\) with every square class behind`, tx`\(2\le x\le ${texInt(X)}\) のうち平方類がすべて後れをとる割合`), v: tx`\(${(100 * R.share).toFixed(2)}\%\)`, tone: 'good' });
      const fr = q === 4 ? 26861 : null;
      ctx.readout(items, q === 3
        ? T(tx`Primes \(\equiv2\pmod 3\) lead at every \(x\le ${texInt(X)}\). The lead does change hands, infinitely often by Littlewood's theorem, but the first time is at \(x=608{,}981{,}813{,}029\) (Bays and Hudson).`, tx`\(x\le ${texInt(X)}\) のすべてで \(2\pmod 3\) の素数が先行しています。リトルウッドの定理によりリードは無限回入れ替わりますが、最初の入れ替わりは \(x=608{,}981{,}813{,}029\) です（ベイズとハドソン）。`)
        : q === 4
          ? (X < fr
            ? T(tx`Up to \(${texInt(X)}\) the primes \(\equiv3\pmod 4\) are never behind. Raise the range past \(26{,}861\) to see the first reversal.`, tx`\(${texInt(X)}\) までは \(3\pmod 4\) の素数が後れをとることはありません。範囲を \(26{,}861\) より大きくすると最初の逆転が見えます。`)
            : T(tx`The first reversal: \(\pi(26861;4,1)=1473>\pi(26861;4,3)=1472\), and the tie returns at the next prime \(26863\). Below \(10^6\) the lead changes hands again only in a cluster of 52 short intervals between \(616{,}841\) and \(633{,}799\).`, tx`最初の逆転は \(\pi(26861;4,1)=1473>\pi(26861;4,3)=1472\) で、次の素数 \(26863\) で再び同数になります。\(10^6\) 未満では、そのあと \(616{,}841\) から \(633{,}799\) の間の短い区間の群でしかリードは入れ替わりません。`))
          : T(tx`Every class gets its share \(1/${ph}\) of the primes in the long run (Dirichlet), but the non-squares are ahead most of the time. The classes are balanced, up to oscillating terms, only when each prime square \(p^2\) is counted with weight \(\tfrac12\) along with the primes, and every \(p^2\) lands in a square class, so the primes alone lag there.`, tx`長い目で見ればどの類も素数の \(1/${ph}\) を得ます（ディリクレ）が、ほとんどの時間は非平方類が先行します。振動する項を除いて類が釣り合うのは、素数の平方 \(p^2\) を重み \(\tfrac12\) で素数と一緒に数えたときだけで、どの \(p^2\) も平方類に入るので、素数だけを数えると平方類が遅れるのです。`));
    },
  };

  /* ================= 2. Dirichlet characters and orthogonality ================= */
  const valCol = (t, E) => (t === 0 ? 'c1' : 2 * t === E ? 'c2' : 'c3');
  D['pap-characters'] = {
    render(ctx, v) {
      const st = ctx.state;
      const q = clamp(Math.round(v.q), 3, 16), G = charGroup(q), ph = G.phi, E = G.E;
      const aIn = clamp(Math.round(v.a), 1, q - 1);
      const a = snapKey(ctx, st, 'a', aIn, G.U);
      if (aIn !== Math.round(v.a) && a === aIn) setTimeout(() => ctx.set('a', a, true), 0);
      const n = clamp(Math.round(v.n), 1, q - 1);
      if (n !== Math.round(v.n)) setTimeout(() => ctx.set('n', n, true), 0);
      st.lastN = n;
      const sorted = Math.round(v.order) === 1, nUnit = gcd(n, q) === 1;
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row is-wide', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1), g1 = L.h('div', '', c1), cap2 = L.h('p', 'lab-cap', c2), g2 = L.h('div', '', c2), lg = L.h('div', '', ctx.host);
      L.setText(cap1, T(tx`The ${ph} Dirichlet characters modulo \(${q}\), one per row, evaluated at \(n=1,\dots,${q - 1}\). Each value is a root of unity, drawn as a needle on a small unit circle (blue \(1\), orange \(-1\), teal any other root); at an \(n\) sharing a factor with \(${q}\) the value is \(0\). Rows with orange labels are the real characters. The violet column is \(a=${a}\); drag the gold handle to choose the column \(n\).`,
        tx`\(${q}\) を法とする ${ph} 個のディリクレ指標を 1 行に一つずつ、\(n=1,\dots,${q - 1}\) で評価したものです。値はどれも 1 の冪根で、小さな単位円上の針で描いています（青は \(1\)、橙は \(-1\)、青緑はそれ以外の冪根）。\(${q}\) と共通因数をもつ \(n\) では値は \(0\) です。ラベルが橙の行は実指標です。紫の列が \(a=${a}\) で、金色のハンドルをドラッグすると列 \(n\) を選べます。`));
      const Wc = q - 1, small = ph > 8 || q > 12;
      const f = L.fig(g1, { x: [-1.3, Wc + 0.1], y: [-1.2, ph + 0.8], equal: true, axes: false, grid: false, maxH: 540 });
      for (let k = 1; k <= Wc; k++) f.text(k - 0.5, ph + 0.28, String(k), { anchor: 'middle', small: true, c: gcd(k, q) === 1 ? 'ink' : 'muted', layer: 'main' });
      f.rect(a - 1, 0, 1, ph, { c: 'c4', w: 2.2, fill: 'c4', fo: 0.08, layer: 'under' });
      f.rect(n - 1, 0, 1, ph, { c: 'hl', w: 2.6, fill: false, layer: 'main' });
      G.chars.forEach((ch, j) => {
        const cy = ph - 0.5 - j;
        f.text(-0.18, cy, tx`\(\chi_{${j}}\)`, { anchor: 'end', dy: 5, small, c: ch.real ? 'c2' : 'ink', layer: 'main' });
        for (let k = 1; k <= Wc; k++) {
          const t = ch.t[k], x0 = k - 0.5;
          if (t < 0) { f.text(x0, cy, '0', { anchor: 'middle', dy: 4, small: true, c: 'muted', layer: 'main' }); continue; }
          const th = (2 * Math.PI * t) / E, col = valCol(t, E), tip = [x0 + 0.33 * Math.cos(th), cy + 0.33 * Math.sin(th)];
          f.circle(x0, cy, 0.36, { c: 'muted', w: 0.8, fill: false });
          f.seg([x0, cy], tip, { c: col, w: 2 });
          f.dot(tip[0], tip[1], { c: col, r: small ? 1.8 : 2.4, layer: 'main' });
        }
      });
      f.text(a - 0.5, -0.62, tx`\(a\)`, { anchor: 'middle', dy: 5, c: 'c4', layer: 'main' });
      f.handle(n - 0.5, -0.62, { c: 'hl', r: 7, axis: 'x', bounds: [0.02, Wc - 0.02, -0.62, -0.62], label: T('column n: drag to choose', '列 n：ドラッグで選ぶ'), onDrag: (x) => {
        const nn = clamp(Math.floor(x) + 1, 1, q - 1); if (nn === st.lastN) return; st.lastN = nn; ctx.set('n', nn);
      } });

      // the walk of conj(chi(a)) chi(n) over all characters
      let steps = nUnit ? G.chars.map((ch) => (((ch.t[n] - ch.t[a]) % E) + E) % E) : [];
      if (sorted) steps = steps.slice().sort((x, y) => x - y);
      const pts = [[0, 0]];
      for (const t of steps) { const p = pts[pts.length - 1], th = (2 * Math.PI * t) / E; pts.push([p[0] + Math.cos(th), p[1] + Math.sin(th)]); }
      const end = pts[pts.length - 1], b = nUnit ? (n * inverse(a, q)) % q : 0, d = nUnit ? mulOrder(b, q) : 0, hit = nUnit && b === 1;
      L.setText(cap2, nUnit
        ? T(tx`The ${ph} numbers \(\overline{\chi(${a})}\chi(${n})=\chi(${n}\cdot${a}^{-1})=\chi(${b})\), one for each character, added head to tail${sorted ? ' in order of angle' : ' in the order of the rows'}. ${hit ? tx`Since \(${n}\equiv${a}\), every term is \(1\) and the walk runs straight out to \(\varphi(${q})=${ph}\).` : tx`Since \(${b}\) has order \(${d}\), the terms are the roots of \(z^{${d}}=1\), each taken \(${ph / d}\) time${ph / d > 1 ? 's' : ''}, and the walk closes up at \(0\).`}`,
          tx`\(\overline{\chi(${a})}\chi(${n})=\chi(${n}\cdot${a}^{-1})=\chi(${b})\) を指標ごとに ${ph} 個、${sorted ? '偏角の順に' : '行の順に'}つなげて足しています。${hit ? tx`\(${n}\equiv${a}\) なのですべての項が \(1\) で、歩みはまっすぐ \(\varphi(${q})=${ph}\) まで進みます。` : tx`\(${b}\) の位数は \(${d}\) なので、項は \(1\) の \(${d}\) 乗根がそれぞれ \(${ph / d}\) 回ずつで、歩みは \(0\) で閉じます。`}`)
        : T(tx`\(${n}\) shares a factor with \(${q}\), so \(\chi(${n})=0\) for every character and the sum is \(0\): the classes that can contain infinitely many primes are the ${ph} units.`, tx`\(${n}\) は \(${q}\) と共通因数をもつので、どの指標でも \(\chi(${n})=0\) となり、和は \(0\) です。素数を無限に含みうる類は ${ph} 個の単元の類だけです。`));
      const Rr = ph / 2 + 0.7;
      const f2 = L.fig(g2, { x: [-Rr, ph + 0.8], y: [-Rr, Rr], equal: true, maxH: 460, xlabel: tx`\(\operatorname{Re}\)`, ylabel: tx`\(\operatorname{Im}\)` });
      f2.dot(ph, 0, { c: 'c4', r: 6, hollow: true, layer: 'main' });
      f2.text(ph, 0, tx`\(\varphi(${q})\)`, { anchor: 'end', dx: -4, dy: -12, small: true, c: 'c4', layer: 'main' });
      for (let i = 0; i + 1 < pts.length; i++) {
        const t = steps[i];
        f2.arrow(pts[i], pts[i + 1], { c: valCol(t, E), w: 2 });
      }
      f2.dot(0, 0, { c: 'ink', r: 4, layer: 'main' });
      f2.dot(end[0], end[1], { c: 'hl', r: 6.5, layer: 'main' });

      L.legend(lg, [{ c: 'c1', label: T(tx`\(\chi=1\)`, tx`\(\chi=1\)`) }, { c: 'c2', label: T(tx`\(\chi=-1\)`, tx`\(\chi=-1\)`) }, { c: 'c3', label: T('another root of unity', 'そのほかの 1 の冪根') }, { c: 'c4', kind: 'fill', label: T(tx`target class \(a\)`, tx`目標の類 \(a\)`) }, { c: 'hl', kind: 'dot', label: T(tx`column \(n\) and the end of the walk`, tx`列 \(n\) と歩みの終点`) }]);
      const sum = [end[0], end[1]];
      ctx.readout([
        { k: tx`\(\varphi(${q})\)`, v: tx`\(${ph}\)` },
        { k: T('group structure', '群の構造'), v: G.ords.length ? tx`\(${G.ords.map((o) => `C_{${o}}`).join('\\times ')}\)` : tx`\(1\)` },
        { k: tx`\(n\,a^{-1}\bmod ${q}\)`, v: nUnit ? tx`\(${b}\)` : T('not a unit', '単元ではない') },
        { k: T('its order', 'その位数'), v: nUnit ? tx`\(${d}\)` : tx`\(-\)` },
        { k: tx`\(\sum_\chi\overline{\chi(${a})}\chi(${n})\)`, v: tx`\(${nf(Math.abs(sum[0]) < 1e-9 ? 0 : sum[0], 0)}\)`, tone: hit ? 'key' : undefined },
        { k: tx`\(\tfrac1{\varphi(q)}\sum_\chi\overline{\chi(a)}\chi(n)\)`, v: tx`\(${hit ? 1 : 0}\)`, tone: 'good' },
      ], T(tx`Orthogonality: \(\tfrac1{\varphi(q)}\sum_\chi\overline{\chi(a)}\chi(n)\) is \(1\) when \(n\equiv a\pmod q\) and \(0\) otherwise. Multiplying the sum over all primes \(\sum_p\chi(p)p^{-s}\) by \(\overline{\chi(a)}\) and averaging over \(\chi\) therefore keeps exactly the primes \(p\equiv a\): this is the finite Fourier analysis that isolates one residue class.`,
        tx`直交性：\(\tfrac1{\varphi(q)}\sum_\chi\overline{\chi(a)}\chi(n)\) は \(n\equiv a\pmod q\) なら \(1\)、そうでなければ \(0\) です。したがって、すべての素数にわたる和 \(\sum_p\chi(p)p^{-s}\) に \(\overline{\chi(a)}\) を掛けて \(\chi\) について平均すると、ちょうど \(p\equiv a\) の素数だけが残ります。これが一つの剰余類を取り出す有限フーリエ解析です。`));
    },
  };

  /* ================= 3. L(1, chi) is not zero, so the sum of 1/p over a class diverges ================= */
  const NMAXS = 10000;
  const LL = (x) => Math.log(Math.log(x));
  D['pap-l-one'] = {
    render(ctx, v) {
      const st = ctx.state;
      const q = clamp(Math.round(v.q), 3, 16), G = charGroup(q), ph = G.phi;
      const jIn = clamp(Math.round(v.j), 1, ph - 1);
      if (jIn !== Math.round(v.j)) setTimeout(() => ctx.set('j', jIn, true), 0);
      const j = jIn, ch = G.chars[j];
      const aIn = clamp(Math.round(v.a), 1, q - 1), a = snapKey(ctx, st, 'a', aIn, G.U);
      if (aIn !== Math.round(v.a) && a === aIn) setTimeout(() => ctx.set('a', a, true), 0);
      const lgN = clamp(v.logN, 1, 4), N = Math.round(Math.pow(10, lgN));
      const key = q + ':' + j;
      if (st.key !== key) { st.key = key; st.S = partialSums(q, j, NMAXS); st.L = L1(q, j); }
      const S = st.S, Lv = st.L, cf = closedForm(Lv), cplx = !ch.real;
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1), g1 = L.h('div', '', c1), cap2 = L.h('p', 'lab-cap', c2), g2 = L.h('div', '', c2), lg = L.h('div', '', ctx.host);

      L.setText(cap1, T(tx`The partial sums \(S_N=\sum_{n\le N}\chi_{${j}}(n)/n\) for the ${ch.real ? 'real' : 'complex'} character \(\chi_{${j}}\) modulo \(${q}\) (order \(${ch.ord}\)), on a logarithmic \(N\) axis${cplx ? ': real part blue, imaginary part teal' : ''}. They settle on the dashed level${cplx ? 's' : ''} \(L(1,\chi_{${j}})\), well away from the zero line. Drag the gold point along the curve.`,
        tx`${ch.real ? '実' : '複素'}指標 \(\chi_{${j}}\)（\(${q}\) を法とし、位数 \(${ch.ord}\)）について、部分和 \(S_N=\sum_{n\le N}\chi_{${j}}(n)/n\) を対数目盛の \(N\) 軸上に描いています${cplx ? '（実部は青、虚部は青緑）' : ''}。部分和は破線の値 \(L(1,\chi_{${j}})\) に落ち着き、それはゼロの線から十分離れています。金色の点を曲線に沿ってドラッグしてください。`));
      // envelopes on the log axis
      const bins = 420, env = (arr) => {
        const pts = []; let cur = -1, mn = 0, mx = 0, mi = 0, Mi = 0, cnt = 0, firstX = 0;
        const flush = () => { if (cur < 0) return; if (cnt === 1) pts.push([firstX, mn]); else { const xc = (4 * (cur + 0.5)) / bins; if (mi < Mi) pts.push([xc, mn], [xc, mx]); else pts.push([xc, mx], [xc, mn]); } };
        for (let n = 1; n <= NMAXS; n++) {
          const x = Math.log10(n), b = Math.min(bins - 1, Math.floor((x / 4) * bins)), y = arr[n];
          if (b !== cur) { flush(); cur = b; mn = mx = y; mi = Mi = n; cnt = 1; firstX = x; } else { cnt++; if (y < mn) { mn = y; mi = n; } if (y > mx) { mx = y; Mi = n; } }
        }
        flush();
        return pts;
      };
      const eRe = env(S.re), eIm = cplx ? env(S.im) : [];
      let lo = Math.min(0, Lv[0], Lv[1]), hi = Math.max(1, Lv[0], Lv[1]);
      for (const p of eRe.concat(eIm)) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
      const pad = (hi - lo) * 0.1;
      const f = L.fig(g1, { x: [0, 4.14], y: [lo - pad, hi + pad], aspect: 0.72, maxH: 440, xlabel: T(tx`\(N\) (log scale)`, tx`\(N\)（対数目盛）`), ylabel: tx`\(S_N\)`, ticksX: [[0, '1'], [1, '10'], [2, '100'], [3, '1000'], [4, '10000']] });
      f.hline(0, { c: 'ink', w: 1.6 });
      f.hline(Lv[0], { c: 'c1', w: 1.3, dash: '5 4' });
      if (cplx) {
        f.hline(Lv[1], { c: 'c3', w: 1.3, dash: '5 4' });
        f.line(eIm, { c: 'c3', w: 1.3 });
      }
      f.line(eRe, { c: 'c1', w: 1.3 });
      const xN = Math.log10(N);
      f.vline(xN, { c: 'hl', w: 1.2, dash: '3 3' });
      if (cplx) f.dot(xN, S.im[N], { c: 'c3', r: 5, layer: 'main' });
      f.handle(xN, S.re[N], { c: 'hl', r: 7, axis: 'x', bounds: [1, 4, lo - pad, hi + pad], label: T('N: drag along the partial sums', 'N：部分和に沿ってドラッグ'), onDrag: (x) => {
        const nv = Math.round(clamp(x, 1, 4) * 20) / 20; if (Math.abs(nv - v.logN) < 1e-9) return; ctx.set('logN', nv);
      } });

      // sums of 1/p by class
      const RSq = recipSums(q), ia = RSq.U.indexOf(a), xs = RSq.xs.map(LL), x0 = xs[0], x1 = xs[xs.length - 1];
      let ylo = Infinity, yhi = -Infinity;
      RSq.ys.forEach((ys) => ys.forEach((y) => { ylo = Math.min(ylo, y); yhi = Math.max(yhi, y); }));
      ylo = Math.min(0, ylo); const ypad = (yhi - ylo) * 0.2;
      L.setText(cap2, T(tx`For every class \(a\) modulo \(${q}\), the sum \(\sum_{p\le x,\ p\equiv a}1/p\) against \(\ln\ln x\), for \(10\le x\le 10^6\). The class \(a=${a}\) is orange. All ${ph} curves climb at the same slope \(1/\varphi(${q})=1/${ph}\) (dashed), so each sum diverges, as slowly as \(\ln\ln x\).`,
        tx`\(${q}\) を法とする各剰余類 \(a\) について、和 \(\sum_{p\le x,\ p\equiv a}1/p\) を \(\ln\ln x\) に対して描いています（\(10\le x\le 10^6\)）。橙が類 \(a=${a}\) です。${ph} 本の曲線はどれも同じ傾き \(1/\varphi(${q})=1/${ph}\)（破線）で上がっていくので、どの和も \(\ln\ln x\) の速さでゆっくりと発散します。`));
      const f2 = L.fig(g2, { x: [x0, x1 + 0.02], y: [ylo - 0.04 * (yhi - ylo), yhi + ypad], aspect: 0.72, maxH: 440, xlabel: tx`\(\ln\ln x\)`, ylabel: tx`\(\sum_{p\le x,\,p\equiv a}1/p\)` });
      for (let e = 2; e <= 6; e++) {
        const xe = LL(Math.pow(10, e));
        f2.vline(xe, { c: 'muted', w: 0.8, dash: '2 4', op: 0.6, layer: 'under' });
        if (e !== 5) f2.text(xe, yhi + ypad, tx`\(10^{${e}}\)`, { anchor: e === 6 ? 'end' : 'middle', dx: e === 6 ? -3 : 0, dy: 14, small: true, c: 'muted', layer: 'main' });
      }
      RSq.ys.forEach((ys, i) => { if (i !== ia) f2.line(xs.map((x, k) => [x, ys[k]]), { c: 'muted', w: 1.1, op: 0.85 }); });
      const ya = RSq.ys[ia], yEnd = ya[ya.length - 1];
      f2.line([[x0, yEnd - (x1 - x0) / ph], [x1, yEnd]], { c: 'c4', w: 1.6, dash: '6 4' });
      f2.line(xs.map((x, k) => [x, ya[k]]), { c: 'c2', w: 2.6 });
      f2.dot(x1, yEnd, { c: 'c2', r: 4.5, layer: 'main' });

      L.legend(lg, [
        { c: 'c1', label: cplx ? T(tx`\(\operatorname{Re}S_N\)`, tx`\(\operatorname{Re}S_N\)`) : tx`\(S_N\)` },
        ...(cplx ? [{ c: 'c3', label: tx`\(\operatorname{Im}S_N\)` }] : []),
        { c: 'c1', dash: true, label: cplx ? tx`\(\operatorname{Re}L(1,\chi_{${j}})\)` : tx`\(L(1,\chi_{${j}})\)` },
        ...(cplx ? [{ c: 'c3', dash: true, label: tx`\(\operatorname{Im}L(1,\chi_{${j}})\)` }] : []),
        { c: 'hl', kind: 'dot', label: T(tx`current \(N\), drag to move`, tx`現在の \(N\)（ドラッグで移動）`) },
        { c: 'c2', label: T(tx`primes \(p\equiv ${a}\pmod{${q}}\)`, tx`\(p\equiv ${a}\pmod{${q}}\) の素数`) },
        { c: 'muted', label: T('the other classes', 'ほかの類') },
        { c: 'c4', dash: true, label: T(tx`slope \(1/\varphi(q)\)`, tx`傾き \(1/\varphi(q)\)`) },
      ]);
      const k3 = RSq.xs.findIndex((x) => x >= 1000), slope = (yEnd - ya[k3]) / (x1 - xs[k3]);
      const SN = [S.re[N], S.im[N]], err = Math.hypot(SN[0] - Lv[0], SN[1] - Lv[1]);
      ctx.readout([
        { k: T('character', '指標'), v: T(tx`\(\chi_{${j}}\bmod ${q}\), order \(${ch.ord}\)`, tx`\(\chi_{${j}}\bmod ${q}\)、位数 \(${ch.ord}\)`) },
        { k: tx`\(L(1,\chi_{${j}})\)`, v: cf ? tx`\(${cf[0]}=${cfmt(Lv)}\)` : tx`\(${cfmt(Lv)}\)`, tone: 'key' },
        { k: tx`\(|L(1,\chi_{${j}})|\)`, v: tx`\(${nf(Math.hypot(Lv[0], Lv[1]), 5)}\)`, tone: 'good' },
        { k: tx`\(S_{${N}}\)`, v: tx`\(${cfmt(SN)}\)` },
        { k: tx`\(|S_N-L(1,\chi)|\)`, v: tx`\(${err < 1e-4 ? err.toExponential(1).replace(/e([+-]\d+)/, (m, e) => `\\times10^{${Number(e)}}`) : nf(err, 5)}\)` },
        { k: T(tx`slope of class \(${a}\), \(10^3\) to \(10^6\)`, tx`類 \(${a}\) の傾き（\(10^3\) から \(10^6\)）`), v: tx`\(${nf(slope, 3)}\ \ (1/${ph}=${nf(1 / ph, 3)})\)` },
      ], T(tx`Near \(s=1\), \(\sum_{p\equiv a}p^{-s}=\tfrac1{\varphi(q)}\ln\tfrac1{s-1}+\tfrac1{\varphi(q)}\sum_{\chi\ne\chi_0}\overline{\chi(a)}\ln L(s,\chi)+O(1)\). The first term comes from the principal character and blows up. The others stay bounded exactly because every \(L(1,\chi)\ne0\); a zero would put \(-\infty\) into a logarithm and could cancel the divergence.`,
        tx`\(s=1\) の近くでは \(\sum_{p\equiv a}p^{-s}=\tfrac1{\varphi(q)}\ln\tfrac1{s-1}+\tfrac1{\varphi(q)}\sum_{\chi\ne\chi_0}\overline{\chi(a)}\ln L(s,\chi)+O(1)\) です。第 1 項は単位指標から来て発散します。ほかの項が有界にとどまるのは、すべての \(L(1,\chi)\) が \(0\) でないからにほかなりません。零点があれば対数に \(-\infty\) が入り、発散を打ち消してしまうかもしれません。`));
    },
  };
})();
