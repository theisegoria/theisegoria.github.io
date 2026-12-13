'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  // numbers for TeX: fixed decimals, no exponent, no negative zero
  const fmt = (x, d = 3) => { if (!Number.isFinite(x)) return x < 0 ? '-\\infty' : '\\infty'; const a = Number(x.toFixed(d)); return a === 0 ? '0' : (a < 0 ? '-' : '') + String(Math.abs(a)); };
  // significant figures with a TeX power of ten for very small or large values
  const sci = (x, s = 3) => {
    if (x === 0) return '0';
    if (!Number.isFinite(x)) return x < 0 ? '-\\infty' : '\\infty';
    const e = Math.floor(Math.log10(Math.abs(x)));
    if (e >= -3 && e < 5) return fmt(x, Math.max(0, s - 1 - e));
    let m = x / 10 ** e, ee = e; if (Math.abs(Number(m.toFixed(s - 1))) >= 10) { m /= 10; ee += 1; }
    return `${fmt(m, s - 1)}\\times10^{${ee}}`;
  };

  /* ---------------- models (no DOM) ----------------
   * 1. Dedekind cuts. A cut of the rationals is a split Q = A u B with every element of A below every element of B and
   *    A without a largest element. The cut of sqrt m (m not a square) is A = {x < 0 or x^2 < m}. Membership is decided
   *    exactly in integers: a/b (b > 0) lies in A iff a < 0 or a^2 < m b^2. For x >= 0 the map f(x) = m(x + 1)/(x + m)
   *    satisfies f(x) - x = (m - x^2)/(x + m) and m - f(x)^2 = m(m - 1)(m - x^2)/(x + m)^2, so it sends every element of A
   *    to a strictly larger element of A, and every element of B to a strictly smaller element of B: neither side has an
   *    extreme element. f(x) - sqrt m = sqrt m (sqrt m - 1)(x - sqrt m)/(x + m), so the iterates close in by the factor
   *    (sqrt m - 1)/(sqrt m + 1). For the rational cut at p/q the midpoint (x + p/q)/2 plays the same part, and B has
   *    the smallest element p/q. Distances to the cut are computed without cancellation as (m b^2 - a^2)/(b (b sqrt m + a)).
   * 2. Supremum. For a bounded sequence a_n with sup s, u is an upper bound iff s - u <= 0, and u = sup iff in addition
   *    for every eps some a_n > u - eps. All tests use the exact gap g(n) = s - a_n: 1/n, (n - 2)^2/(n^2 + 4), 1 - sin n,
   *    and sqrt 2 - floor(10^(n-1) sqrt 2)/10^(n-1) from a 60-digit integer square root.
   * 3. Nested closed intervals. Bisection for sqrt m keeps a^2 <= m < b^2 with dyadic endpoints held as BigInt numerators;
   *    decimal intervals [d_k, d_k + 10^-k] with d_k = floor(10^k sqrt m)/10^k; the intervals [(1 + 1/n)^n, (1 + 1/n)^(n+1)],
   *    n = 2^k, which are nested and close on e; and the open intervals (0, 2^-k), whose intersection is empty. The
   *    distance from the endpoint sequence c_k to the limit is exact to about 10^-60 (60-digit square root) or uses
   *    n ln(1 + 1/n) - 1 = -t/2 + t^2/3 - t^3/4 + t^4/5 - ..., t = 1/n, for e. A monotone sequence c_k -> x* is Cauchy with
   *    sup_{j,k >= N} |c_j - c_k| = |x* - c_N|, so N(eps) is the first N with |x* - c_N| <= eps (the sup is not attained).
   */
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const gcdB = (a, b) => { if (a < 0n) a = -a; if (b < 0n) b = -b; while (b) [a, b] = [b, a % b]; return a; };
  const red = (a, b) => { const g = gcdB(a, b) || 1n; return b < 0n ? [-a / g, -b / g] : [a / g, b / g]; };
  // floor of the square root of a non-negative BigInt, by Newton's method from above
  function isqrt(n) {
    n = BigInt(n); if (n < 0n) throw new RangeError('isqrt of a negative number'); if (n < 2n) return n;
    let x = 1n << BigInt(Math.ceil(n.toString(2).length / 2));
    for (;;) { const y = (x + n / x) >> 1n; if (y >= x) return x; x = y; }
  }
  const P10 = (k) => 10n ** BigInt(k);

  /* ---- 1. cuts ---- */
  const TGT = [{ kind: 'sqrt', m: 2 }, { kind: 'sqrt', m: 3 }, { kind: 'sqrt', m: 5 }, { kind: 'rat', p: 7, q: 5 }];
  const tval = (t) => (t.kind === 'sqrt' ? Math.sqrt(t.m) : t.p / t.q);
  function inA(t, a, b) {
    a = BigInt(a); b = BigInt(b);
    if (t.kind === 'sqrt') return a < 0n || a * a < BigInt(t.m) * b * b;
    return a * BigInt(t.q) < BigInt(t.p) * b;
  }
  // signed distance (cut - a/b), b > 0, free of cancellation
  function gap(t, a, b) {
    a = BigInt(a); b = BigInt(b);
    if (t.kind === 'sqrt') {
      if (a < 0n) return Math.sqrt(t.m) - Number(a) / Number(b);
      return Number(BigInt(t.m) * b * b - a * a) / (Number(b) * (Number(b) * Math.sqrt(t.m) + Number(a)));
    }
    return Number(BigInt(t.p) * b - a * BigInt(t.q)) / (t.q * Number(b));
  }
  // one step toward the cut on the same side: m(x + 1)/(x + m) for sqrt m (x >= 0), the midpoint with p/q otherwise
  function step(t, a, b) {
    a = BigInt(a); b = BigInt(b);
    if (t.kind === 'sqrt') { const m = BigInt(t.m); return red(m * (a + b), a + m * b); }
    return red(a * BigInt(t.q) + BigInt(t.p) * b, 2n * b * BigInt(t.q));
  }
  function climb(t, a, b, k) { const out = [red(BigInt(a), BigInt(b))]; for (let i = 0; i < k; i++) { const [x, y] = out[out.length - 1]; out.push(step(t, x, y)); } return out; }
  // the largest numerator a with a/b in A (then a + 1 over b is the smallest in B)
  function bracket(t, b) {
    if (t.kind === 'sqrt') { const mb2 = BigInt(t.m) * BigInt(b) * BigInt(b), r = isqrt(mb2); return Number(r * r < mb2 ? r : r - 1n); }
    return Math.floor((t.p * b - 1) / t.q);
  }
  // the best fractions below and above the cut with denominator at most D, for D = 1..Dmax
  function best(t, Dmax) {
    const out = []; let lo = null, hi = null;
    for (let b = 1; b <= Dmax; b++) {
      const k = bracket(t, b);
      if (!lo || k * lo[1] > lo[0] * b) lo = [k, b];
      if (!hi || (k + 1) * hi[1] < hi[0] * b) hi = [k + 1, b];
      out.push({ D: b, lo: lo.slice(), hi: hi.slice(), dLo: gap(t, lo[0], lo[1]), dHi: -gap(t, hi[0], hi[1]) });
    }
    return out;
  }

  /* ---- 2. supremum of a bounded sequence ---- */
  const SQ2 = isqrt(2n * P10(120)); // floor(sqrt 2 * 10^60)
  const decK = (n) => clamp(n - 1, 0, 60);
  const dec2 = (n) => { const k = decK(n); return Number(SQ2 / P10(60 - k)) / 10 ** k; };
  const dec2gap = (n) => { const k = decK(n), v = SQ2 / P10(60 - k); return Number(SQ2 - v * P10(60 - k)) / 1e60; };
  const SUPS = [
    { val: (n) => 1 - 1 / n, g: (n) => 1 / n, sup: 1, max: false, irr: false, y: [-0.08, 1.2] },
    { val: (n) => (4 * n) / (n * n + 4), g: (n) => ((n - 2) * (n - 2)) / (n * n + 4), sup: 1, max: true, arg: 2, irr: false, y: [-0.08, 1.2] },
    { val: (n) => Math.sin(n), g: (n) => 1 - Math.sin(n), sup: 1, max: false, irr: false, y: [-1.12, 1.22] },
    { val: dec2, g: dec2gap, sup: Math.SQRT2, max: false, irr: true, y: [0.9, 1.52] },
  ];
  function firstWhere(s, test, cap) { for (let n = 1; n <= cap; n++) if (test(s.g(n))) return n; return Infinity; }
  // u against the definition: the first a_n above u, and the first a_n in (u - eps, u]
  function supTest(s, u, eps, cap = 2e6) {
    const du = s.sup - u;
    const viol = du > 0 ? firstWhere(s, (g) => g < du, cap) : Infinity;
    const band = du + eps <= 0 ? Infinity : firstWhere(s, (g) => g < du + eps && g >= du, du > 0 ? 2e5 : cap);
    return { du, ub: du <= 0, viol, band };
  }

  /* ---- 3. nested intervals and Cauchy sequences ---- */
  const PREC = 60, KMAX = 40;
  function nested(fam, m) {
    const A = [], B = [], dist = [];
    let x, rational, open = false, left = true;
    if (fam <= 1) {
      const M = BigInt(m), r = isqrt(M), S = isqrt(M * P10(2 * PREC));
      x = Math.sqrt(m); rational = r * r === M;
      if (fam === 0) {
        let pa = r, pb = r + 1n;
        for (let k = 0; k <= KMAX; k++) {
          const den = 2 ** k;
          A.push(Number(pa) / den); B.push(Number(pb) / den);
          dist.push(Number(S * (1n << BigInt(k)) - pa * P10(PREC)) / (1e60 * den));
          const mid = pa + pb; pa *= 2n; pb *= 2n;
          if (mid * mid <= M * (1n << BigInt(2 * (k + 1)))) pa = mid; else pb = mid;
        }
      } else {
        for (let k = 0; k <= KMAX; k++) {
          const a = isqrt(M * P10(2 * k));
          A.push(Number(a) / 10 ** k); B.push(Number(a + 1n) / 10 ** k);
          dist.push(Number(S - a * P10(PREC - k)) / 1e60);
        }
      }
    } else if (fam === 2) {
      x = Math.E; rational = false;
      for (let k = 0; k <= KMAX; k++) {
        const n = 2 ** k, t = 1 / n;
        const lm1 = t < 1e-4 ? -t / 2 + (t * t) / 3 - t ** 3 / 4 + t ** 4 / 5 : n * Math.log1p(t) - 1; // ln (1 + 1/n)^n - 1
        const Lk = Math.E * Math.exp(lm1);
        A.push(Lk); B.push(Lk * (1 + t)); dist.push(-Math.E * Math.expm1(lm1));
      }
    } else {
      x = 0; rational = true; open = true; left = false;
      for (let k = 0; k <= KMAX; k++) { A.push(0); B.push(2 ** -k); dist.push(2 ** -k); }
    }
    // positions relative to the limit, free of cancellation: the Cauchy end sits at distance dist from x*
    const W = A.map((a, k) => (fam === 0 ? 2 ** -k : fam === 1 ? 10 ** -k : B[k] - a));
    const RA = A.map((a, k) => (left ? -dist[k] : a - x)), RB = RA.map((r, k) => r + W[k]);
    return { A, B, W, RA, RB, dist, x, rational, open, left };
  }
  // the first N with sup_{j,k >= N} |c_j - c_k| = |x* - c_N| <= eps
  function cauchyN(R, eps) { for (let N = 0; N <= KMAX; N++) if (R.dist[N] <= eps) return N; return Infinity; }
  // is the intersection of the intervals non-empty in the chosen number system (0 = R, 1 = Q)?
  const meets = (R, field) => !R.open && (field === 0 || R.rational);

  const M = { gcd, gcdB, red, isqrt, TGT, tval, inA, gap, step, climb, bracket, best, SUPS, dec2, dec2gap, supTest, nested, cauchyN, meets, KMAX };
  (window.LabModels = window.LabModels || {})['real-numbers'] = M;
  if (!L.fig) return; // model-only load (checks)

  const TGT_TEX = [tx`\sqrt2`, tx`\sqrt3`, tx`\sqrt5`, tx`\tfrac75`];
  const fracTeX = (a, b) => { a = BigInt(a); b = BigInt(b); if (b === 1n) return String(a); const s = `${a}`, t = `${b}`; return s.length + t.length > 22 ? null : tx`\tfrac{${s}}{${t}}`; };
  const fracOr = (a, b) => fracTeX(a, b) || tx`${fmt(Number(a) / Number(b), 9)}\ldots`;
  const rowTicks = (top) => { const out = [[-1, '1']]; for (let b = 5; b <= top; b += 5) out.push([-b, String(b)]); return out; };

  /* ================= 1. Dedekind cuts ================= */
  D['rn-cuts'] = {
    render(ctx, v) {
      ctx.host.replaceChildren();
      const t = TGT[v.tgt], c = tval(t), Dm = v.D, isRat = t.kind === 'rat';
      const [ar, br] = red(BigInt(v.a), BigInt(v.b)), A0 = Number(ar), B0 = Number(br), q = A0 / B0, qA = inA(t, ar, br);
      const tex = TGT_TEX[v.tgt];
      L.setText(L.h('p', 'lab-cap', ctx.host), isRat
        ? T(tx`Every fraction \(a/b\) in lowest terms with \(b\le${Dm}\), placed at height \(b\). Blue fractions lie below \(${tex}\) (the lower set \(A\)), orange ones at or above it (the upper set \(B\)). Here the cut is made by a rational number, and \(B\) has a smallest element, \(\tfrac75\) itself. Drag the gold point to any fraction.`, tx`\(b\le${Dm}\) の既約分数 \(a/b\) をすべて高さ \(b\) の位置に置きました。青い分数は \(${tex}\) より小さく（下の集合 \(A\)）、オレンジの分数は \(${tex}\) 以上です（上の集合 \(B\)）。ここでは切断が有理数でつくられ、\(B\) には最小元 \(\tfrac75\) そのものがあります。金色の点を好きな分数までドラッグしてください。`)
        : T(tx`Every fraction \(a/b\) in lowest terms with \(b\le${Dm}\), placed at height \(b\). Blue fractions have \(a^2<${t.m}b^2\) (the lower set \(A\)), orange ones \(a^2>${t.m}b^2\) (the upper set \(B\)). No fraction lands on the dashed line: \(${tex}\) is not rational, yet \(A\) and \(B\) split the rationals cleanly. Drag the gold point to any fraction.`, tx`\(b\le${Dm}\) の既約分数 \(a/b\) をすべて高さ \(b\) の位置に置きました。青い分数は \(a^2<${t.m}b^2\)（下の集合 \(A\)）、オレンジの分数は \(a^2>${t.m}b^2\)（上の集合 \(B\)）を満たします。破線の上に乗る分数は一つもありません。\(${tex}\) は有理数ではないのに、\(A\) と \(B\) は有理数をきれいに二つに分けます。金色の点を好きな分数までドラッグしてください。`));
      const row = L.h('div', 'lab-row', ctx.host), cA = L.h('div', 'lab-col', row), cB = L.h('div', 'lab-col', row);

      // left: the rationals by denominator
      const span = 0.62, cap = c + 1.25;
      const lo = Math.min(c - span, q - 0.08), hi = Math.min(cap, Math.max(c + span, q + 0.08)), qOff = q > hi;
      const top = Math.max(Dm, Math.min(B0, 30));
      L.setText(L.h('p', 'lab-cap', cA), T(tx`Fractions by denominator. The larger dots in each row are the two fractions with that denominator nearest to the cut on either side.`, tx`分母ごとに並べた分数です。各行の大きな点は、その分母で切断の両側に最も近い二つの分数です。`));
      const f = L.fig(cA, { x: [lo, hi], y: [-top - 0.8, -0.2], aspect: 0.92, maxH: 470, xlabel: tx`\(a/b\)`, ylabel: T(tx`denominator \(b\)`, tx`分母 \(b\)`), ticksY: rowTicks(top) });
      const rs = Dm > 22 ? 1.7 : Dm > 12 ? 2.2 : 2.8;
      for (let b = 1; b <= Dm; b++) {
        const k = bracket(t, b);
        for (let a = Math.ceil(lo * b); a <= Math.floor(hi * b); a++) {
          if (gcd(a, b) !== 1) continue;
          const inLow = a <= k, near = a === k || a === k + 1;
          f.dot(a / b, -b, { c: inLow ? 'c1' : 'c2', r: near ? rs + 1.6 : rs, op: near ? 1 : 0.78 });
        }
      }
      f.vline(c, { c: 'ink', w: 1.5, dash: '6 4', layer: 'under' });
      f.text(c, -0.2, tx`\(${tex}\)`, { anchor: 'start', dx: 6, dy: 14, c: 'ink' });
      if (isRat && Dm >= 5) f.dot(c, -5, { c: 'c2', r: rs + 4.5, hollow: true, w: 2 });

      // the chosen fraction and its step toward the cut
      const path = climb(t, ar, br, 9), q1 = Number(path[1][0]) / Number(path[1][1]);
      const yq = -Math.min(B0, 30);
      if (!qOff) {
        if (Math.abs(q1 - q) > (hi - lo) * 0.012) f.arrow([q, yq], [q1, yq], { c: 'hl', w: 2.2, layer: 'over' });
        f.dot(q1, yq, { c: 'hl', r: 4.5, hollow: true, w: 2, layer: 'over' });
        const right = q1 > q;
        f.text(q1, yq, tx`\(f(q)\)`, { anchor: right ? 'start' : 'end', dx: right ? 8 : -8, dy: -8, small: true, c: 'ink' });
      } else {
        f.arrow([hi - (hi - lo) * 0.16, yq], [hi, yq], { c: 'hl', w: 2.2 });
        f.text(hi - (hi - lo) * 0.16, yq, tx`\(q=${fracOr(ar, br)}\)`, { anchor: 'end', dx: -6, dy: 5, small: true, c: 'ink' });
      }
      f.handle(clamp(q, lo, hi), yq, { c: 'hl', bounds: [lo, hi, -30, -1], label: T('The fraction q = a/b', '分数 q = a/b'),
        onDrag: (x, y) => { const b = clamp(Math.round(-y), 1, 30), a = clamp(Math.round(x * b), 0, 80); ctx.set('b', b, true); ctx.set('a', a); } });

      // right: the climb toward the cut
      const K = 8, dist = path.slice(0, K + 1).map(([a, b]) => Math.abs(gap(t, a, b)));
      const lg = dist.map((d) => (d > 0 ? Math.log10(d) : null));
      const fin = lg.filter((x) => x !== null), yMin = fin.length ? Math.floor(Math.min(...fin)) - 0.6 : -2, yMax = fin.length ? Math.max(0.3, Math.ceil(Math.max(...fin) + 0.4)) : 0.5;
      L.setText(L.h('p', 'lab-cap', cB), qA || !isRat || q !== c
        ? T(tx`Apply \(f\) again and again. Each \(f^k(q)\) is a fraction on the same side as \(q\), strictly nearer to \(${tex}\). The distance falls by a fixed factor each time but never reaches \(0\).`, tx`\(f\) をくり返し当てはめます。どの \(f^k(q)\) も \(q\) と同じ側の分数で、\(${tex}\) に真に近づきます。距離は毎回一定の割合で縮みますが、\(0\) にはなりません。`)
        : T(tx`\(q=\tfrac75\) is the smallest element of \(B\): \(f\) leaves it where it is, and the distance is \(0\).`, tx`\(q=\tfrac75\) は \(B\) の最小元です。\(f\) はそれを動かさず、距離は \(0\) です。`));
      const tks = []; for (let e = Math.ceil(yMin); e <= Math.floor(yMax); e++) tks.push([e, e === 0 ? '1' : `10${String(e).replace('-', '⁻').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}`]);
      const g = L.fig(cB, { x: [-0.4, K + 0.4], y: [yMin, yMax], aspect: 0.92, maxH: 470, xlabel: tx`\(k\)`, ylabel: T(tx`distance \(|f^k(q)-${tex}|\)`, tx`距離 \(|f^k(q)-${tex}|\)`), ticksY: tks.length > 9 ? tks.filter((_, i) => i % 2 === 0) : tks });
      const pts = []; lg.forEach((y, k) => { if (y !== null) pts.push([k, y]); });
      if (pts.length > 1) g.line(pts, { c: qA ? 'c1' : 'c2', w: 2 });
      pts.forEach(([k, y]) => g.dot(k, y, { c: k === 0 ? 'hl' : qA ? 'c1' : 'c2', r: k === 0 ? 5.5 : 4 }));
      for (let k = 0; k <= 3; k++) {
        if (lg[k] === null) continue; const s = fracTeX(path[k][0], path[k][1]); if (!s) continue;
        g.text(k, lg[k], tx`\(${s}\)`, { anchor: 'start', dx: 8, dy: -6, small: true, c: 'ink' });
      }
      if (!fin.length) g.text(K / 2, (yMin + yMax) / 2, T(tx`\(q\) is the cut itself`, tx`\(q\) は切断そのもの`), { c: 'c2' });

      L.legend(ctx.host, [{ c: 'c1', kind: 'dot', label: T(tx`in \(A\)`, tx`\(A\) の元`) }, { c: 'c2', kind: 'dot', label: T(tx`in \(B\)`, tx`\(B\) の元`) }, { c: 'ink', dash: true, label: T(tx`the cut \(${tex}\)`, tx`切断 \(${tex}\)`) }, { c: 'hl', kind: 'dot', label: T(tx`\(q\) and \(f(q)\)`, tx`\(q\) と \(f(q)\)`) }]);

      const bst = best(t, Dm).at(-1);
      const sideK = qA ? 'A' : 'B';
      const cmp = isRat ? tx`${A0}\cdot5${qA ? '<' : '\\ge'}7\cdot${B0}` : tx`${A0}^2=${A0 * A0}${qA ? '<' : '>'}${t.m}\cdot${B0}^2=${t.m * B0 * B0}`;
      const fmap = isRat ? tx`f(x)=\tfrac12\bigl(x+\tfrac75\bigr)` : tx`f(x)=\frac{${t.m}(x+1)}{x+${t.m}}`;
      ctx.readout([
        { k: tx`\(q\)`, v: tx`\(${fracOr(ar, br)}\in ${sideK}\)`, tone: 'key' },
        { k: T('test', '判定'), v: tx`\(${cmp}\)` },
        { k: tx`\(${fmap}\)`, v: tx`\(f(q)=${fracOr(path[1][0], path[1][1])}\)` },
        { k: tx`\(|q-${tex}|\to|f(q)-${tex}|\)`, v: tx`\(${sci(dist[0])}\to${sci(dist[1])}\)` },
        { k: T(tx`best with \(b\le${Dm}\)`, tx`\(b\le${Dm}\) で最良`), v: tx`\(${fracOr(bst.lo[0], bst.lo[1])}<${tex}${isRat && bst.dHi === 0 ? '=' : '<'}${fracOr(bst.hi[0], bst.hi[1])}\)` },
        { k: T(tx`largest in \(A\), smallest in \(B\)`, tx`\(A\) の最大元、\(B\) の最小元`), v: isRat ? T(tx`none, \(\tfrac75\)`, tx`なし、\(\tfrac75\)`) : T('none, none', 'なし、なし'), tone: isRat ? 'key' : 'warn' },
      ], isRat
        ? T(tx`A rational number \(r\) gives the cut \(A=\{x<r\}\), \(B=\{x\ge r\}\), and \(r\) is the smallest element of \(B\). A real number that is not rational is exactly a cut where \(B\) has no smallest element either. In both cases \(A\) has no largest element: halfway to \(r\) is always further up.`, tx`有理数 \(r\) は切断 \(A=\{x<r\}\)、\(B=\{x\ge r\}\) を与え、\(r\) は \(B\) の最小元です。有理数でない実数とは、ちょうど \(B\) にも最小元がない切断のことです。どちらの場合も \(A\) には最大元がありません。\(r\) との中点はいつもさらに上にあるからです。`)
        : T(tx`Why \(f\) works: \(f(x)-x=\frac{${t.m}-x^2}{x+${t.m}}\) and \(${t.m}-f(x)^2=\frac{${t.m * (t.m - 1)}(${t.m}-x^2)}{(x+${t.m})^2}\), so \(f\) moves every element of \(A\) up and every element of \(B\) down without crossing the cut. Neither side has an extreme element, so the gap between \(A\) and \(B\) contains no rational. Dedekind defined \(${tex}\) to be this cut. The distances shrink by the factor \(\frac{\sqrt{${t.m}}-1}{\sqrt{${t.m}}+1}=${fmt((Math.sqrt(t.m) - 1) / (Math.sqrt(t.m) + 1), 4)}\) per step.`, tx`\(f\) がうまくいく理由：\(f(x)-x=\frac{${t.m}-x^2}{x+${t.m}}\) かつ \(${t.m}-f(x)^2=\frac{${t.m * (t.m - 1)}(${t.m}-x^2)}{(x+${t.m})^2}\) なので、\(f\) は \(A\) のどの元も上へ、\(B\) のどの元も下へ、切断を越えずに動かします。どちらの側にも端の元がないので、\(A\) と \(B\) のすきまには有理数がありません。デデキントは \(${tex}\) をこの切断そのものと定義しました。距離は 1 回ごとに \(\frac{\sqrt{${t.m}}-1}{\sqrt{${t.m}}+1}=${fmt((Math.sqrt(t.m) - 1) / (Math.sqrt(t.m) + 1), 4)}\) 倍に縮みます。`));
    },
  };

  /* ================= 2. the least upper bound ================= */
  const SUP_TEX = [tx`S=\{1-\tfrac1n\}`, tx`S=\bigl\{\tfrac{4n}{n^2+4}\bigr\}`, tx`S=\{\sin n\}`, tx`S=\{1,\ 1.4,\ 1.41,\ 1.414,\dots\}`];
  const SUPV_TEX = ['1', '1', '1', tx`\sqrt2`];
  D['rn-sup'] = {
    render(ctx, v) {
      ctx.host.replaceChildren();
      const s = SUPS[v.set], u = v.u, eps = v.eps, n = v.n, inQ = v.field === 1, noSup = inQ && s.irr;
      const R = supTest(s, u, eps), isSup = R.ub && Math.abs(R.du) < 1e-9;
      const y0 = Math.min(s.y[0], u - eps - 0.08), y1a = Math.max(s.y[1], u + 0.1), y1 = Math.max(y1a, s.sup + 0.16 * (y1a - y0));
      L.setText(L.h('p', 'lab-cap', ctx.host), T(tx`The set \(${SUP_TEX[v.set]}\), its terms as dots. The gold line is a candidate upper bound \(u\); the teal band below it has width \(\varepsilon\). The supremum is the number \(u\) that passes two tests: no element lies above \(u\), and for every \(\varepsilon>0\) some element lies in the band. Drag the gold handle to move \(u\) and the teal handle to change \(\varepsilon\).`, tx`集合 \(${SUP_TEX[v.set]}\) の元を点で示します。金色の線は上界の候補 \(u\)、その下の青緑の帯は幅 \(\varepsilon\) です。上限とは、二つの判定に合格する数 \(u\) のことです。\(u\) より上に元がないこと、そしてどんな \(\varepsilon>0\) に対しても帯の中に元があることです。金色のハンドルで \(u\) を、青緑のハンドルで \(\varepsilon\) を動かしてください。`));
      const row = L.h('div', 'lab-row', ctx.host), cA = L.h('div', 'lab-col', row), cB = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', cA), T(tx`Terms \(a_1,\dots,a_{${n}}\). Orange terms lie above \(u\); the gold ring marks the first term in the band \(u-\varepsilon<a_n\le u\).`, tx`項 \(a_1,\dots,a_{${n}}\) です。オレンジの項は \(u\) より上にあり、金色の輪は帯 \(u-\varepsilon<a_n\le u\) に入る最初の項です。`));
      const f = L.fig(cA, { x: [0, n + 1], y: [y0, y1], aspect: 0.78, maxH: 440, xlabel: tx`\(n\)`, ylabel: tx`\(a_n\)` });
      f.rect(0, u - eps, n + 1, eps, { c: 'c3', fill: 'c3', fo: 0.2, nostroke: true, layer: 'under' });
      f.hline(u - eps, { c: 'c3', w: 1.2, dash: '4 3' });
      f.hline(s.sup, { c: noSup ? 'c2' : 'ink', w: 1.3, dash: '2 4', layer: 'under' });
      const r = n > 120 ? 2.1 : n > 60 ? 2.7 : 3.5;
      for (let k = 1; k <= n; k++) {
        const g = s.g(k), above = g < R.du, inBand = !above && g < R.du + eps;
        f.dot(k, s.val(k), { c: above ? 'c2' : inBand ? 'c3' : 'c1', r });
      }
      if (Number.isFinite(R.band) && R.band <= n) f.dot(R.band, s.val(R.band), { c: 'hl', r: r + 4, hollow: true, w: 2.2, layer: 'over' });
      f.hline(u, { c: 'hl', w: 2.2 });
      f.text(n + 1, u, tx`\(u\)`, { anchor: 'end', dx: -26, dy: -7, small: true, c: 'ink' });
      f.text(n + 1, u - eps, tx`\(u-\varepsilon\)`, { anchor: 'end', dx: -26, dy: 15, small: true, c: 'c3' });
      f.handle(0.5, u, { c: 'hl', axis: 'y', bounds: [0, n, -1.2, 2], label: T('Candidate upper bound u', '上界の候補 u'), onDrag: (_, y) => ctx.set('u', Math.round(y * 1000) / 1000) });
      f.handle(n + 0.55, u - eps, { c: 'c3', axis: 'y', bounds: [0, n + 1, u - 0.5, u - 0.001], label: T('Band width epsilon', '帯の幅 ε'), onDrag: (_, y) => ctx.set('eps', Math.round((u - y) * 1000) / 1000) });

      // the number line: the set, its upper bounds and the least one
      L.setText(L.h('p', 'lab-cap', cB), noSup
        ? T(tx`The same values on the line of rationals. The rational upper bounds are the rationals above \(\sqrt2\); they have no least element, because \(\sqrt2\) itself is missing from \(\mathbb Q\).`, tx`同じ値を有理数の直線上に置きました。有理数の上界は \(\sqrt2\) より大きい有理数で、最小のものはありません。\(\sqrt2\) そのものが \(\mathbb Q\) にないからです。`)
        : T(tx`The same values on the number line. The upper bounds form the ray \([\sup S,\infty)\), and its endpoint is the least upper bound.`, tx`同じ値を数直線上に置きました。上界全体は半直線 \([\sup S,\infty)\) をなし、その端点が最小上界です。`));
      const g = L.fig(cB, { x: [0, 1], y: [y0, y1], aspect: 1.3, maxH: 440, ylabel: T('value', '値'), axes: true, ticksX: [] });
      g.seg([0.22, y0], [0.22, y1], { c: 'muted', w: 1.4 });
      for (let k = 1; k <= Math.max(n, 400); k++) { const yv = s.val(k); g.seg([0.16, yv], [0.28, yv], { c: 'c1', w: 1.1, op: 0.55 }); }
      g.rect(0.36, s.sup, 0.16, y1 - s.sup, { c: 'c3', fill: 'c3', fo: 0.28, nostroke: true });
      g.seg([0.36, s.sup], [0.52, s.sup], { c: noSup ? 'c2' : 'ink', w: 2, dash: noSup ? '3 3' : false });
      g.text(0.44, (s.sup + y1) / 2, T('upper bounds', '上界'), { dy: 5, small: true, c: 'ink' });
      if (noSup) {
        g.dot(0.44, s.sup, { c: 'c2', r: 5.5, hollow: true, w: 2 });
        g.text(0.56, s.sup, T(tx`\(\sqrt2\notin\mathbb Q\): no least one`, tx`\(\sqrt2\notin\mathbb Q\)：最小のものはない`), { anchor: 'start', dy: Math.abs(u - s.sup) < 0.07 * (y1 - y0) ? -9 : 5, small: true, c: 'c2' });
      } else {
        g.dot(0.44, s.sup, { c: 'ink', r: 5 });
        g.text(0.56, s.sup, tx`\(\sup S=${SUPV_TEX[v.set]}\)${s.max ? T(' (a maximum)', '（最大値）') : ''}`, { anchor: 'start', dy: Math.abs(u - s.sup) < 0.07 * (y1 - y0) ? -9 : 5, small: true, c: 'ink' });
      }
      g.arrow([0.98, u], [0.6, u], { c: 'hl', w: 2.2 });
      g.text(0.98, u, tx`\(u=${fmt(u, 3)}\)`, { anchor: 'end', dy: Math.abs(u - s.sup) < 0.07 * (y1 - y0) ? 17 : u > s.sup ? -8 : 17, small: true, c: 'ink' });

      L.legend(ctx.host, [{ c: 'c1', kind: 'dot', label: T('element below the band', '帯より下の元') }, { c: 'c3', kind: 'dot', label: T(tx`element in the band \((u-\varepsilon,u]\)`, tx`帯 \((u-\varepsilon,u]\) の元`) }, { c: 'c2', kind: 'dot', label: T(tx`element above \(u\)`, tx`\(u\) より上の元`) }, { c: 'hl', label: T(tx`candidate \(u\)`, tx`候補 \(u\)`) }]);

      const at = (k) => tx`a_{${k}}=${fmt(s.val(k), 4)}`;
      const items = [
        { k: tx`\(\sup S\)`, v: noSup ? T(tx`none in \(\mathbb Q\)`, tx`\(\mathbb Q\) にはない`) : tx`\(${SUPV_TEX[v.set]}\)`, tone: noSup ? 'warn' : 'key' },
        { k: T('attained', '最大値か'), v: s.max ? T(tx`yes, \(a_2=1\)`, tx`はい、\(a_2=1\)`) : T('no', 'いいえ') },
        { k: tx`\(u\)`, v: tx`\(${fmt(u, 3)}\)` },
        { k: T('upper bound?', '上界か'), v: R.ub ? T('yes', 'はい') : Number.isFinite(R.viol) ? T(tx`no: \(${at(R.viol)}>u\)`, tx`いいえ：\(${at(R.viol)}>u\)`) : T('no', 'いいえ'), tone: R.ub ? 'good' : 'warn' },
        { k: tx`\(\varepsilon\)`, v: tx`\(${fmt(eps, 3)}\)` },
        { k: T('element in the band', '帯の中の元'), v: Number.isFinite(R.band) ? tx`\(${at(R.band)}\)` : T('none', 'なし'), tone: Number.isFinite(R.band) ? 'good' : 'warn' },
      ];
      let note;
      if (!R.ub) note = T(tx`\(u\) fails the first test: an element lies above it. Every number below \(\sup S\) fails this way, which is why the supremum cannot be smaller.`, tx`\(u\) は第一の判定で不合格です。\(u\) より上に元があります。\(\sup S\) より小さい数はすべてこうして不合格になるので、上限はそれより小さくなれません。`);
      else if (!Number.isFinite(R.band)) note = T(tx`\(u\) is an upper bound, but not the least: no element lies in the band, so \(u-\varepsilon=${fmt(u - eps, 3)}\) is a smaller upper bound.`, tx`\(u\) は上界ですが、最小ではありません。帯の中に元がないので、\(u-\varepsilon=${fmt(u - eps, 3)}\) がもっと小さい上界です。`);
      else if (isSup) note = s.max ? T(tx`\(u=\sup S\), and here the supremum is an element of \(S\): it is the maximum. Every band contains \(a_2\).`, tx`\(u=\sup S\) で、ここでは上限が \(S\) の元、つまり最大値です。どの帯も \(a_2\) を含みます。`) : T(tx`\(u=\sup S\). No element equals it, yet every band, however thin, contains elements. Shrink \(\varepsilon\) and the first one moves further out.`, tx`\(u=\sup S\) です。それに等しい元はありませんが、どれほど細い帯にも元が入ります。\(\varepsilon\) を小さくすると、最初の元はさらに先に移ります。`);
      else note = noSup ? T(tx`\(u\) passes at this \(\varepsilon\), but take \(\varepsilon<u-\sqrt2\) and the band is empty. Every rational upper bound fails for some \(\varepsilon\), and every rational below \(\sqrt2\) is not an upper bound. In \(\mathbb Q\) this bounded set has no least upper bound; completeness of \(\mathbb R\) is exactly the promise that one always exists.`, tx`この \(\varepsilon\) では \(u\) は合格しますが、\(\varepsilon<u-\sqrt2\) とすると帯は空になります。有理数の上界はどれも、ある \(\varepsilon\) で不合格になり、\(\sqrt2\) より小さい有理数は上界ではありません。\(\mathbb Q\) では、この有界な集合に最小上界がありません。\(\mathbb R\) の完備性とは、それがいつも存在するという保証そのものです。`)
        : T(tx`\(u\) passes at this \(\varepsilon\), but it exceeds \(\sup S\) by \(${fmt(-R.du, 3)}\): any \(\varepsilon\) smaller than that leaves the band empty. Only \(u=\sup S\) passes for every \(\varepsilon\).`, tx`この \(\varepsilon\) では \(u\) は合格しますが、\(\sup S\) を \(${fmt(-R.du, 3)}\) だけ超えています。それより小さい \(\varepsilon\) では帯は空になります。すべての \(\varepsilon\) で合格するのは \(u=\sup S\) だけです。`);
      if (!noSup && inQ && R.ub) note += T(tx` Here \(\sup S\) is rational, so working in \(\mathbb Q\) changes nothing.`, tx`ここでは \(\sup S\) が有理数なので、\(\mathbb Q\) で考えても何も変わりません。`);
      ctx.readout(items, note);
    },
  };

  /* ================= 3. nested intervals and Cauchy sequences ================= */
  const supDigits = (e) => String(e).replace('-', '⁻').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
  const pow10Tick = (e) => [e, e === 0 ? '1' : `10${supDigits(e)}`];
  D['rn-nested'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop(); ctx.host.replaceChildren();
      const fam = v.fam, m = v.m, K = v.K, inQ = v.field === 1, eps = 10 ** -v.j;
      const R = nested(fam, m), x = R.x, hit = meets(R, v.field), N = cauchyN(R, eps);
      const xTeX = fam <= 1 ? (R.rational ? String(Math.round(Math.sqrt(m))) : tx`\sqrt{${m}}`) : fam === 2 ? 'e' : '0';
      const famCap = [
        [tx`Bisection for \(\sqrt{${m}}\): halve the interval and keep the half whose left end \(a\) still has \(a^2\le${m}\).`, tx`\(\sqrt{${m}}\) の二分法：区間を半分にし、左端 \(a\) が \(a^2\le${m}\) を満たすほうの半分を残します。`],
        [tx`Decimal intervals for \(\sqrt{${m}}\): \([d_k,\,d_k+10^{-k}]\), where \(d_k\) is \(\sqrt{${m}}\) cut off after \(k\) decimal places.`, tx`\(\sqrt{${m}}\) の小数の区間：\([d_k,\,d_k+10^{-k}]\)。\(d_k\) は \(\sqrt{${m}}\) を小数第 \(k\) 位で切り捨てた数です。`],
        [tx`The intervals \(\bigl[(1+\tfrac1n)^n,(1+\tfrac1n)^{n+1}\bigr]\) with \(n=2^k\): the left ends increase, the right ends decrease, and both close on \(e\).`, tx`\(n=2^k\) とした区間 \(\bigl[(1+\tfrac1n)^n,(1+\tfrac1n)^{n+1}\bigr]\)。左端は増加し右端は減少して、どちらも \(e\) に迫ります。`],
        [tx`The open intervals \((0,2^{-k})\): nested, with lengths tending to \(0\), but every point \(x>0\) eventually drops out, and \(0\) was never in.`, tx`開区間 \((0,2^{-k})\)：入れ子になっていて長さは \(0\) に近づきますが、どの点 \(x>0\) もいずれ外れ、\(0\) は初めから入っていません。`],
      ][fam];
      L.setText(L.h('p', 'lab-cap', ctx.host), T(tx`${famCap[0]} Each interval lies inside the one before. In \(\mathbb R\) the intersection of nested closed bounded intervals is never empty; in \(\mathbb Q\) it can be. Play zooms in step by step; the static picture shows step \(K=${K}\).`, tx`${famCap[1]} どの区間も一つ前の区間の中にあります。\(\mathbb R\) では、有界な閉区間の入れ子の共通部分は決して空になりませんが、\(\mathbb Q\) では空になりえます。再生すると一段ずつ拡大し、静止画は段階 \(K=${K}\) を示します。`));
      const posT = R.open ? 'x' : `x-${xTeX}`;
      const row = L.h('div', 'lab-row', ctx.host), cA = L.h('div', 'lab-col', row), cB = L.h('div', 'lab-col', row);
      const capA = L.h('p', 'lab-cap', cA), hostA = L.h('div', '', cA), animHost = L.h('div', '', ctx.host);

      // the zoom window: row kz spans most of it, later rows sit inside
      const win = (k) => { const kz = Math.max(0, k - 5), a = R.RA[kz], b = R.RB[kz], w = b - a; return [a - 0.16 * w, b + 0.16 * w]; };
      const winAt = (kr) => { const k0 = Math.floor(kr), fr = kr - k0, [a0, b0] = win(k0), [a1, b1] = win(Math.min(k0 + 1, KMAX)); const w = (b0 - a0) ** (1 - fr) * (b1 - a1) ** fr, c = ((a0 + b0) / 2) * (1 - fr) + ((a1 + b1) / 2) * fr; return [c - w / 2, c + w / 2]; };
      const draw = (Kf, kr) => {
        hostA.replaceChildren();
        const [lo, hi] = winAt(kr), s = 10 ** Math.min(0, Math.floor(Math.log10(hi - lo)) - 1);
        const X = (xx) => xx / s;
        L.setText(capA, s < 1
          ? T(tx`The intervals \(I_0\supset I_1\supset\dots\supset I_{${Kf}}\), magnified: positions are \(${posT}\) in units of \(10^{${Math.round(Math.log10(s))}}\).`, tx`区間 \(I_0\supset I_1\supset\dots\supset I_{${Kf}}\) を拡大したものです。位置は \(${posT}\) を \(10^{${Math.round(Math.log10(s))}}\) 単位で表しています。`)
          : T(tx`The intervals \(I_0\supset I_1\supset\dots\supset I_{${Kf}}\); positions are \(${posT}\).`, tx`区間 \(I_0\supset I_1\supset\dots\supset I_{${Kf}}\) です。位置は \(${posT}\) で表しています。`));
        const f = L.fig(hostA, { x: [X(lo), X(hi)], y: [-K - 0.8, 0.8], aspect: 0.86, maxH: 450, xlabel: tx`\(${posT}\)`, ylabel: tx`\(k\)`, ticksY: [[0, '0']].concat(L.seq(Math.floor(K / 5), (i) => [-(i + 1) * 5, String((i + 1) * 5)])) });
        const bw = K > 20 ? 4 : K > 10 ? 6 : 8;
        for (let k = 0; k <= Kf; k++) {
          const a = R.RA[k], b = R.RB[k], cur = k === Kf, cl = cur ? 'hl' : 'c1';
          const xa = Math.max(a, lo), xb = Math.min(b, hi);
          if (xb > xa) f.seg([X(xa), -k], [X(xb), -k], { c: cl, w: bw, op: cur ? 1 : 0.8 });
          else f.dot(X(a), -k, { c: cl, r: bw / 2 });
          for (const [p, isA] of [[a, true], [b, false]]) {
            if (p < lo || p > hi) continue;
            if (R.open) f.dot(X(p), -k, { c: cl, r: bw / 2 + 2.5, hollow: true, w: 1.8 });
            else f.seg([X(p), -k - 0.32], [X(p), -k + 0.32], { c: cl, w: 2 });
          }
        }
        f.vline(0, { c: 'ink', w: 1.2, dash: '5 4', layer: 'under' });
        if (!hit) {
          f.dot(0, -Kf - 0.55, { c: 'c2', r: 5.5, hollow: true, w: 2.2, layer: 'over' });
          f.text(0, -Kf - 0.55, R.open ? T(tx`\(0\) is in no \(I_k\)`, tx`\(0\) はどの \(I_k\) にもない`) : T(tx`\(${xTeX}\notin\mathbb Q\)`, tx`\(${xTeX}\notin\mathbb Q\)`), { anchor: 'start', dx: 10, dy: 5, small: true, c: 'c2' });
        } else {
          f.dot(0, -Kf - 0.55, { c: 'ink', r: 4.5, layer: 'over' });
          f.text(0, -Kf - 0.55, tx`\(\bigcap I_k=\{${xTeX}\}\)`, { anchor: 'start', dx: 10, dy: 5, small: true, c: 'ink' });
        }
      };

      // right: lengths, distances and the Cauchy tolerance
      const lgW = R.W.map((w) => Math.log10(w)), lgD = R.dist.map((d) => (d > 0 ? Math.log10(d) : null));
      const lows = lgW.slice(0, K + 1).concat(lgD.slice(0, K + 1).filter((y) => y !== null), [-v.j]);
      const yMin = Math.floor(Math.min(...lows)) - 0.4, yMax = Math.max(0.6, Math.ceil(Math.max(...lgW.slice(0, K + 1))) + 0.3);
      L.setText(L.h('p', 'lab-cap', cB), T(tx`Length of \(I_k\) and the distance from the ${R.left ? 'left' : 'right'} end \(c_k\) to \(${xTeX}\), on a logarithmic scale. From \(N(\varepsilon)\) on, all the \(c_k\) lie within \(\varepsilon\) of each other: the ends form a Cauchy sequence. Drag the gold line to set \(\varepsilon\).`, tx`\(I_k\) の長さと、${R.left ? '左' : '右'}端 \(c_k\) から \(${xTeX}\) までの距離を対数目盛りで示します。\(N(\varepsilon)\) 以降、すべての \(c_k\) は互いに \(\varepsilon\) 以内にあり、端点はコーシー列をなします。金色の線をドラッグして \(\varepsilon\) を決めてください。`));
      const tk = []; for (let e2 = Math.ceil(yMin); e2 <= Math.floor(yMax); e2++) tk.push(pow10Tick(e2));
      const g = L.fig(cB, { x: [-0.5, Math.max(K, 4) + 0.5], y: [yMin, yMax], aspect: 0.86, maxH: 450, xlabel: tx`\(k\)`, ticksY: tk.filter((p) => p[0] % Math.max(1, Math.ceil(tk.length / 8)) === 0) });
      g.line(L.seq(K + 1, (k) => [k, lgW[k]]), { c: 'c1', w: 2.2 });
      const dp = []; for (let k = 0; k <= K; k++) if (lgD[k] !== null) dp.push([k, lgD[k]]);
      if (dp.length > 1) g.line(dp, { c: 'c3', w: 2.2 });
      dp.forEach(([k, y]) => g.dot(k, y, { c: 'c3', r: K > 20 ? 2.2 : 3 }));
      g.hline(-v.j, { c: 'hl', w: 1.8, dash: '6 4' });
      g.text(-0.5, -v.j, tx`\(\varepsilon=10^{-${v.j}}\)`, { anchor: 'start', dx: 24, dy: -7, small: true, c: 'ink' });
      if (Number.isFinite(N) && N <= K) { g.vline(N, { c: 'hl', w: 1.4 }); g.text(N, yMax, tx`\(N(\varepsilon)=${N}\)`, { anchor: N > K * 0.6 ? 'end' : 'start', dx: N > K * 0.6 ? -6 : 6, dy: 16, small: true, c: 'ink' }); if (lgD[N] !== null) g.dot(N, lgD[N], { c: 'hl', r: 6 }); }
      else if (Number.isFinite(N)) g.text(K + 0.5, yMax, T(tx`\(N(\varepsilon)=${N}>K\) \(\rightarrow\)`, tx`\(N(\varepsilon)=${N}>K\) \(\rightarrow\)`), { anchor: 'end', dx: -6, dy: 16, small: true, c: 'ink' });
      g.handle(K + 0.2, -v.j, { c: 'hl', axis: 'y', bounds: [0, K + 0.5, -8, -1], label: T('Tolerance epsilon', '許容誤差 ε'), onDrag: (_, y) => ctx.set('j', clamp(Math.round(-y * 2) / 2, 1, 8)) });

      L.legend(ctx.host, [{ c: 'c1', label: T(tx`interval \(I_k\) and its length`, tx`区間 \(I_k\) とその長さ`) }, { c: 'c3', label: T(tx`\(|c_k-${xTeX}|\)`, tx`\(|c_k-${xTeX}|\)`) }, { c: 'hl', label: T(tx`current \(I_K\); tolerance \(\varepsilon\)`, tx`現在の \(I_K\)、許容誤差 \(\varepsilon\)`) }].concat(hit ? [] : [{ c: 'c2', kind: 'dot', label: T('the missing point', '欠けている点') }]));

      const dg = clamp(Math.ceil(K * (fam === 1 ? 1 : 0.31)) + 2, 3, 13);
      const ends = (p) => (R.open && p === 0 ? '0' : fmt(p, dg));
      const items = [
        { k: tx`\(I_{${K}}\)`, v: R.open ? tx`\((0,\,2^{-${K}})\)` : R.W[K] < 1e-10 ? tx`\([a,\,a+${sci(R.W[K])}],\ a=${fmt(R.A[K], 11)}\ldots\)` : tx`\([${ends(R.A[K])},\ ${ends(R.B[K])}]\)`, tone: 'key' },
        { k: T('length', '長さ'), v: tx`\(${sci(R.W[K])}\)` },
        { k: tx`\(|c_{${K}}-${xTeX}|\)`, v: tx`\(${sci(R.dist[K])}\)` },
        { k: tx`\(N(\varepsilon)\)`, v: Number.isFinite(N) ? tx`\(${N}\)` : T('beyond 40', '40 より先'), tone: 'good' },
        { k: inQ ? tx`\(\bigcap I_k\cap\mathbb Q\)` : tx`\(\bigcap I_k\)`, v: hit ? tx`\(\{${xTeX}\}\)` : tx`\(\varnothing\)`, tone: hit ? 'good' : 'warn' },
      ];
      let note;
      if (R.open) note = T(tx`Completeness does not rescue open intervals: \(\bigcap_k(0,2^{-k})=\varnothing\) even in \(\mathbb R\), since any \(x>0\) is outside \((0,2^{-k})\) once \(2^{-k}\le x\). The ends \(2^{-k}\) still form a Cauchy sequence; its limit \(0\) is simply not in the intervals. The theorem needs closed and bounded intervals.`, tx`開区間には完備性の助けが届きません。\(x>0\) は \(2^{-k}\le x\) となれば \((0,2^{-k})\) の外にあるので、\(\mathbb R\) でも \(\bigcap_k(0,2^{-k})=\varnothing\) です。端点 \(2^{-k}\) はやはりコーシー列ですが、その極限 \(0\) が区間に入っていないだけです。定理には有界な閉区間が必要です。`);
      else if (!hit) note = T(tx`In \(\mathbb Q\) these are nested closed intervals of rationals, with lengths tending to \(0\), and their only candidate common point \(${xTeX}\) is not rational: the intersection is empty. Their ends are a Cauchy sequence of rationals with no rational limit. Completeness of \(\mathbb R\) says exactly that this cannot happen there; switch to \(\mathbb R\).`, tx`\(\mathbb Q\) では、これらは有理数の有界閉区間の入れ子で長さは \(0\) に近づきますが、共通点の唯一の候補 \(${xTeX}\) は有理数ではないので、共通部分は空です。端点は、有理数の極限をもたない有理数のコーシー列です。\(\mathbb R\) の完備性とは、\(\mathbb R\) ではこれが起こらないということそのものです。\(\mathbb R\) に切り替えてみてください。`);
      else if (fam <= 1 && R.rational) note = T(tx`\(${m}\) is a perfect square, so the common point \(${xTeX}\) is rational and the intervals meet even in \(\mathbb Q\). Completeness matters only when the point the intervals close on is missing.`, tx`\(${m}\) は平方数なので、共通点 \(${xTeX}\) は有理数で、\(\mathbb Q\) でも区間は共通点をもちます。完備性が効くのは、区間が迫っていく点が欠けているときだけです。`);
      else note = T(tx`In \(\mathbb R\) the left ends increase and are bounded by every right end, so they have a supremum \(s\), which lies in every \(I_k\). The lengths tend to \(0\), so no second point fits: \(\bigcap I_k=\{${xTeX}\}\). The least upper bound property, nested closed intervals and convergence of Cauchy sequences are three faces of one axiom.`, tx`\(\mathbb R\) では左端は増加し、どの右端によっても上から抑えられるので上限 \(s\) をもち、\(s\) はすべての \(I_k\) に入ります。長さは \(0\) に近づくので二つ目の点は入りえず、\(\bigcap I_k=\{${xTeX}\}\) となります。上限性質、閉区間の入れ子、コーシー列の収束は、一つの公理の三つの顔です。`);
      ctx.readout(items, note);

      const DUR = 1.0 + 0.32 * K;
      st.anim = L.animator(animHost, (dt, t, lb) => {
        const kr = Math.min(K, (t / DUR) * K), Kf = Math.floor(kr + 1e-9);
        draw(Kf, kr); L.setText(lb, T(tx`step \(${Kf}\) of \(${K}\)`, tx`\(${K}\) 段階のうち \(${Kf}\)`));
        return kr < K;
      }, { autoplay: false, once: true, initialT: 999, duration: DUR, playLabel: T('Play: zoom in step by step', '再生：一段ずつ拡大') });
    },
  };
})();
