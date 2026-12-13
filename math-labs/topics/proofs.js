'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  // numbers for TeX: fixed decimals, no exponent, no negative zero
  const fmt = (x, d = 3) => { if (!Number.isFinite(x)) return '\\infty'; const a = Number(x.toFixed(d)); return a === 0 ? '0' : (a < 0 ? '-' : '') + String(Math.abs(a)); };

  /* ---------------- models (no DOM) ----------------
   * 1. Statements P(n), Q(n) about positive integers. "For all n, P(n) => Q(n)" fails exactly at the n with P(n) true and
   *    Q(n) false. The contrapositive not Q => not P fails at the same n, so the two are equivalent; the converse Q => P
   *    and the inverse not P => not Q both fail at the n with Q true and P false.
   * 2. Ordinary induction: a 2^n x 2^n board with one square removed is tiled by L-trominoes. The inductive step splits
   *    the board into four quarter boards and puts one tromino at the center, covering one square of each quarter that
   *    does not hold the hole; each quarter is then a board of side 2^(n-1) with one square missing.
   *    Strong induction: amounts paid with stamps of a and b. If n - a can be paid, so can n; with a consecutive base
   *    cases n0, ..., n0 + a - 1 the chain reaches every n >= n0. For coprime a, b the largest amount that cannot be
   *    paid is ab - a - b (Sylvester), and (a - 1)(b - 1)/2 amounts cannot be paid at all.
   * 3. Infinite descent. If a^2 = k b^2 with k not a square and m = floor(sqrt k), then a' = kb - ma, b' = a - mb give
   *    a'^2 - k b'^2 = (m^2 - k)(a^2 - k b^2) = 0 and 0 < b' < b, an endless decreasing chain of positive integers.
   *    For k = 2 the step is Tennenbaum's picture: two squares of side b inside a square of side a overlap in a square of
   *    side 2b - a and leave two squares of side a - b uncovered.
   */
  const isqrt = (n) => { if (n < 0) return NaN; let r = Math.floor(Math.sqrt(n)); while (r * r > n) r--; while ((r + 1) * (r + 1) <= n) r++; return r; };
  const isSquare = (n) => n >= 0 && isqrt(n) ** 2 === n;
  const isPrime = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
  const divisorCount = (n) => { let c = 0; for (let d = 1; d * d <= n; d++) if (n % d === 0) c += d * d === n ? 1 : 2; return c; };
  const twoSquares = (n) => { for (let x = 0; 2 * x * x <= n; x++) if (isSquare(n - x * x)) return [x, isqrt(n - x * x)]; return null; };
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };

  const PAIRS = [
    { P: (n) => n % 4 === 0, Q: (n) => n % 2 === 0,
      pE: tx`\(4\mid n\)`, pJ: tx`\(4\mid n\)`, qE: tx`\(n\) is even`, qJ: tx`\(n\) は偶数` },
    { P: (n) => (n * n) % 2 === 0, Q: (n) => n % 2 === 0,
      pE: tx`\(n^2\) is even`, pJ: tx`\(n^2\) は偶数`, qE: tx`\(n\) is even`, qJ: tx`\(n\) は偶数` },
    { P: isPrime, Q: (n) => n % 2 === 1,
      pE: tx`\(n\) is prime`, pJ: tx`\(n\) は素数`, qE: tx`\(n\) is odd`, qJ: tx`\(n\) は奇数` },
    { P: (n) => n % 2 === 1, Q: (n) => (n * n - 1) % 8 === 0,
      pE: tx`\(n\) is odd`, pJ: tx`\(n\) は奇数`, qE: tx`\(8\mid n^2-1\)`, qJ: tx`\(8\mid n^2-1\)` },
    { P: isSquare, Q: (n) => divisorCount(n) % 2 === 1,
      pE: tx`\(n\) is a perfect square`, pJ: tx`\(n\) は平方数`, qE: tx`\(n\) has an odd number of divisors`, qJ: tx`\(n\) の約数の個数は奇数` },
    { P: (n) => n % 4 === 3, Q: (n) => twoSquares(n) === null,
      pE: tx`\(n\equiv3\pmod 4\)`, pJ: tx`\(n\equiv3\pmod 4\)`, qE: tx`\(n\) is not a sum of two squares`, qJ: tx`\(n\) は二つの平方数の和でない` },
  ];
  const implies = (p, q) => !p || q;
  // the four forms: statement, converse, contrapositive, inverse
  const FORMS = [(p, q) => implies(p, q), (p, q) => implies(q, p), (p, q) => implies(!q, !p), (p, q) => implies(!p, !q)];
  const FORM_TEX = [tx`P\Rightarrow Q`, tx`Q\Rightarrow P`, tx`\neg Q\Rightarrow\neg P`, tx`\neg P\Rightarrow\neg Q`];
  const FORM_NAME = [['statement', '元の命題'], ['converse', '逆'], ['contrapositive', '対偶'], ['inverse', '裏']];
  const PARTNER = [2, 3, 0, 1];
  function regions(pi, N) {
    const R = { tt: [], tf: [], ft: [], ff: [] }, Pr = PAIRS[pi];
    for (let n = 1; n <= N; n++) { const p = Pr.P(n), q = Pr.Q(n); R[(p ? 't' : 'f') + (q ? 't' : 'f')].push(n); }
    return R;
  }
  function counterexamples(pi, form, N) {
    const out = [], Pr = PAIRS[pi];
    for (let n = 1; n <= N; n++) if (!FORMS[form](Pr.P(n), Pr.Q(n))) out.push(n);
    return out;
  }
  // truth table rows (P, Q) = TT, TF, FT, FF, and the value of each form
  const truthTable = () => [[true, true], [true, false], [false, true], [false, false]].map(([p, q]) => ({ p, q, v: FORMS.map((F) => F(p, q)) }));

  // tromino tiling of a 2^n board with the square (hx, hy) removed; pieces carry their recursion level and the quadrant
  // q (0..3, q = qx + 2 qy) of their 2 x 2 box that they leave out
  function tromino(n, hx, hy) {
    const out = [];
    const rec = (x0, y0, s, ux, uy, lev) => {
      if (s === 1) return;
      const h = s / 2, mx = x0 + h, my = y0 + h, qx = ux >= mx ? 1 : 0, qy = uy >= my ? 1 : 0, cells = [], sub = [];
      for (const [ix, iy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
        const cx = mx - 1 + ix, cy = my - 1 + iy;
        if (ix === qx && iy === qy) sub.push([ix, iy, ux, uy]); else { cells.push([cx, cy]); sub.push([ix, iy, cx, cy]); }
      }
      out.push({ cells, level: lev, q: qx + 2 * qy, mx, my, x0, y0, s });
      for (const [ix, iy, sx, sy] of sub) rec(x0 + ix * h, y0 + iy * h, h, sx, sy, lev + 1);
    };
    rec(0, 0, 2 ** n, hx, hy, 0);
    return out;
  }
  // outline of the L-shaped piece: the 2 x 2 box around (mx, my) with quadrant q cut out, counter-clockwise
  function trominoPoly(p) {
    const { mx, my, q } = p, C = [[mx - 1, my - 1], [mx + 1, my - 1], [mx + 1, my + 1], [mx - 1, my + 1]], miss = [0, 1, 3, 2][q], pts = [];
    for (let i = 0; i < 4; i++) {
      if (i !== miss) { pts.push(C[i]); continue; }
      const pr = C[(i + 3) % 4], nx = C[(i + 1) % 4], c = C[i];
      pts.push([(pr[0] + c[0]) / 2, (pr[1] + c[1]) / 2], [mx, my], [(nx[0] + c[0]) / 2, (nx[1] + c[1]) / 2]);
    }
    return pts;
  }

  // stamps: a representation n = i a + j b with i, j >= 0 and as many b stamps as possible, or null
  function pay(a, b, n) {
    if (n < 0) return null;
    for (let j = Math.floor(n / b); j >= 0; j--) if ((n - j * b) % a === 0) return [(n - j * b) / a, j];
    return null;
  }
  const frobenius = (a, b) => (gcd(a, b) === 1 ? a * b - a - b : Infinity);
  // the strong-induction proof with base cases n0 .. n0 + a - 1 and step n - a -> n, for n0 <= n <= M
  function strongProof(a, b, n0, M) {
    const rows = [];
    for (let n = n0; n <= M; n++) {
      const base = n0 + ((n - n0) % a);
      rows.push({ n, base, isBase: n < n0 + a, proved: pay(a, b, base) !== null, truth: pay(a, b, n) !== null });
    }
    return rows;
  }
  const firstFailingBase = (a, b, n0) => { for (let n = n0; n < n0 + a; n++) if (!pay(a, b, n)) return n; return null; };

  // infinite descent for sqrt k
  function descent(k, a, b, cap = 40) {
    const m = isqrt(k), steps = [{ a, b, d: a * a - k * b * b }];
    let reason = 'cap';
    while (steps.length <= cap) {
      const s = steps[steps.length - 1], b2 = s.a - m * s.b, a2 = k * s.b - m * s.a;
      if (b2 <= 0) { reason = b2 === 0 ? 'zero' : 'neg'; break; }
      if (b2 >= s.b) { reason = 'big'; break; }
      steps.push({ a: Math.abs(a2), b: b2, d: a2 * a2 - k * b2 * b2 });
    }
    return { m, steps, reason };
  }
  // the same step on real numbers: if a = sqrt(k) b exactly, then a' = sqrt(k) b' and 0 < b' < b
  const descentReal = (k, b) => { const m = isqrt(k), a = Math.sqrt(k) * b; return { a: k * b - m * a, b: a - m * b }; };
  // Tennenbaum's squares for k = 2: level j is a square of side a_j at o_j with squares of side b_j in two corners
  function tennenbaum(a, b, cap = 40) {
    const lv = []; let o = [0, 0];
    while (lv.length < cap) {
      lv.push({ o: o.slice(), a, b, overlap: 2 * b - a, gap: a - b });
      if (!(b < a && a < 2 * b)) break;
      o = [o[0] + a - b, o[1] + a - b]; [a, b] = [2 * b - a, a - b];
    }
    return lv;
  }

  const M = { isqrt, isSquare, isPrime, divisorCount, twoSquares, gcd, PAIRS, FORMS, PARTNER, implies, regions, counterexamples, truthTable,
    tromino, trominoPoly, pay, frobenius, strongProof, firstFailingBase, descent, descentReal, tennenbaum };
  (window.LabModels = window.LabModels || {})['proofs'] = M;

  /* ================= 1. implication, converse, contrapositive ================= */
  const REG = { tt: 'c1', tf: 'c2', ft: 'c3', ff: null };
  const TF = (x) => (x ? T('T', '真') : T('F', '偽'));
  D['pf-implication'] = {
    render(ctx, v) {
      const pi = clamp(v.pair | 0, 0, PAIRS.length - 1), form = clamp(v.form | 0, 0, 3), N = clamp(Math.round(v.N), 10, 200), Pr = PAIRS[pi];
      const R = regions(pi, N), bad = counterexamples(pi, form, N), badSet = new Set(bad);
      const failCell = form === 0 || form === 2 ? 'tf' : 'ft';
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), T(tx`Every \(n\) from 1 to ${N}, colored by which of the two statements hold. \(P(n)\): ${Pr.pE}. \(Q(n)\): ${Pr.qE}. A gold frame marks a counterexample to the ${FORM_NAME[form][0]} \(${FORM_TEX[form]}\).`,
        tx`1 から ${N} までのすべての \(n\) を、二つの命題のどちらが成り立つかで色分けしています。\(P(n)\)：${Pr.pJ}。\(Q(n)\)：${Pr.qJ}。金色の枠は、${FORM_NAME[form][1]} \(${FORM_TEX[form]}\) の反例です。`));
      const g1 = L.h('div', '', c1);
      L.setText(L.h('p', 'lab-cap', c2), T(tx`The same ${N} numbers sorted by truth values. An implication \(A\Rightarrow B\) is false only when \(A\) is true and \(B\) is false, so each of the four forms is broken by one cell of this table, and the gold cell is the one that breaks \(${FORM_TEX[form]}\).`,
        tx`同じ ${N} 個の数を真偽で分けた表です。含意 \(A\Rightarrow B\) が偽になるのは \(A\) が真で \(B\) が偽のときだけなので、四つの形はそれぞれ表の一つのマスでだけ破れます。金色のマスが \(${FORM_TEX[form]}\) を破るマスです。`));
      const g2 = L.h('div', '', c2);
      const g3 = L.h('div', '', ctx.host), leg = L.h('div', '', ctx.host);

      // the numbers
      const rows = Math.ceil(N / 10);
      const f = L.fig(g1, { x: [0, 10], y: [0, rows], equal: true, axes: false, grid: false, maxH: 460 });
      for (let n = 1; n <= N; n++) {
        const x = (n - 1) % 10, y = rows - 1 - Math.floor((n - 1) / 10), p = Pr.P(n), q = Pr.Q(n), tok = REG[(p ? 't' : 'f') + (q ? 't' : 'f')];
        f.rect(x + 0.05, y + 0.05, 0.9, 0.9, tok ? { c: tok, w: 1, fill: tok, fo: 0.42 } : { c: 'muted', w: 0.8, op: 0.45 });
        if (badSet.has(n)) f.rect(x + 0.02, y + 0.02, 0.96, 0.96, { c: 'hl', w: 3.2, layer: 'over' });
        f.text(x + 0.5, y + 0.5, String(n), { small: N > 60, dy: 4, c: tok ? 'ink' : 'muted', layer: 'main' });
      }

      // the 2 x 2 table of truth values with counts
      const fc = L.fig(g2, { x: [0, 3.1], y: [0, 2.65], equal: true, axes: false, grid: false, maxH: 340 });
      const cell = { tt: [1, 1], tf: [2, 1], ft: [1, 0], ff: [2, 0] };
      for (const key of ['tt', 'tf', 'ft', 'ff']) {
        const [x, y] = cell[key], tok = REG[key];
        fc.rect(x + 0.04, y + 0.04, 0.92, 0.92, tok ? { c: tok, w: 1.2, fill: tok, fo: 0.42 } : { c: 'muted', w: 1, op: 0.6 });
        if (key === failCell) fc.rect(x + 0.01, y + 0.01, 0.98, 0.98, { c: 'hl', w: 4, layer: 'over' });
        fc.text(x + 0.5, y + 0.56, String(R[key].length), { dy: 4, c: 'ink', layer: 'main' });
        fc.text(x + 0.5, y + 0.22, R[key].length ? T(tx`e.g. ${R[key][0]}`, tx`例 ${R[key][0]}`) : T('none', 'なし'), { small: true, dy: 4, c: 'muted', layer: 'main' });
      }
      fc.text(1.5, 2.3, tx`\(Q\) ${T('true', '真')}`, { dy: 4 }); fc.text(2.5, 2.3, tx`\(Q\) ${T('false', '偽')}`, { dy: 4 });
      fc.text(0.5, 1.5, tx`\(P\) ${T('true', '真')}`, { dy: 4 }); fc.text(0.5, 0.5, tx`\(P\) ${T('false', '偽')}`, { dy: 4 });

      // truth table of the four forms
      const narrow = (ctx.host.clientWidth || 640) < 560;
      const ft = L.fig(g3, { x: [0, narrow ? 7.5 : 8], y: [0, 5.2], aspect: narrow ? 0.62 : 0.3, axes: false, grid: false, maxH: 260 });
      const cols = [tx`\(P\)`, tx`\(Q\)`, ...FORM_TEX.map((s) => tx`\(${s}\)`), T('how many', '個数')];
      const cx = narrow ? [0.55, 1.1, 2.1, 3.5, 5.0, 6.6, 7.9] : [0.55, 1.45, 2.65, 3.95, 5.25, 6.55, 7.5];
      ft.rect(cx[2 + form] - 0.6, 0.08, 1.2, 5.0, { c: 'hl', w: 0, fill: 'hl', fo: 0.18, nostroke: true, layer: 'under' });
      ft.rect(cx[2 + PARTNER[form]] - 0.6, 0.08, 1.2, 5.0, { c: 'hl', w: 1.6, dash: '5 4', layer: 'under' });
      cols.forEach((s, i) => { if (!(narrow && i === 6)) ft.text(cx[i], 4.55, s, { dy: 4, small: i > 1 }); });
      ft.seg([0.1, 4.05], [7.9, 4.05], { c: 'muted', w: 1 });
      const keys = ['tt', 'tf', 'ft', 'ff'];
      truthTable().forEach((r, i) => {
        const y = 3.5 - i * 0.98, key = keys[i], tok = REG[key];
        if (tok) ft.rect(0.12, y - 0.38, 0.12, 0.76, { c: tok, fill: tok, fo: 0.6, nostroke: true });
        ft.text(cx[0], y, TF(r.p), { dy: 4 }); ft.text(cx[1], y, TF(r.q), { dy: 4 });
        r.v.forEach((val, j) => ft.text(cx[2 + j], y, TF(val), { dy: 4, c: val ? 'ink' : 'c2' }));
        if (!narrow) ft.text(cx[6], y, String(R[key].length), { dy: 4, c: 'muted' });
      });

      L.legend(leg, [{ c: 'c1', kind: 'fill', label: T(tx`\(P\) and \(Q\) both true`, tx`\(P\) も \(Q\) も真`) }, { c: 'c2', kind: 'fill', label: T(tx`\(P\) true, \(Q\) false`, tx`\(P\) が真で \(Q\) が偽`) },
        { c: 'c3', kind: 'fill', label: T(tx`\(Q\) true, \(P\) false`, tx`\(Q\) が真で \(P\) が偽`) }, { c: 'hl', kind: 'fill', label: T(tx`counterexample to \(${FORM_TEX[form]}\); dashed: the equivalent form`, tx`\(${FORM_TEX[form]}\) の反例。破線は同値な形`) }]);

      const items = FORMS.map((F, j) => {
        const ce = counterexamples(pi, j, N);
        return { k: T(tx`${FORM_NAME[j][0]} \(${FORM_TEX[j]}\)`, tx`${FORM_NAME[j][1]} \(${FORM_TEX[j]}\)`),
          v: ce.length ? T(tx`fails: \(n=${ce[0]}\)${ce.length > 1 ? `, ${ce.length} counterexamples` : ''}`, tx`偽：\(n=${ce[0]}\)${ce.length > 1 ? `、反例 ${ce.length} 個` : ''}`) : T(tx`true for \(n\le ${N}\)`, tx`\(n\le ${N}\) で真`),
          tone: j === form ? 'key' : ce.length ? 'warn' : 'good' };
      });
      const ok0 = bad.length === 0;
      ctx.readout(items, ok0
        ? T(tx`No counterexample up to ${N}. A finite check is evidence, not a proof: the proof has to work for every \(n\). The ${FORM_NAME[PARTNER[form]][0]} has exactly the same counterexamples, so proving either one proves both.`,
          tx`${N} までに反例はありません。有限個の確認は証拠であって証明ではありません。証明はすべての \(n\) について通用しなければなりません。${FORM_NAME[PARTNER[form]][1]}の反例はまったく同じなので、どちらか一方を証明すれば両方が証明されます。`)
        : T(tx`One counterexample is enough to refute a statement about all \(n\): \(n=${bad[0]}\) has ${failCell === 'tf' ? tx`\(P\) true and \(Q\) false` : tx`\(Q\) true and \(P\) false`}. The ${FORM_NAME[PARTNER[form]][0]} fails at exactly the same numbers.`,
          tx`すべての \(n\) についての命題を否定するには、反例が一つあれば十分です。\(n=${bad[0]}\) では ${failCell === 'tf' ? tx`\(P\) が真で \(Q\) が偽` : tx`\(Q\) が真で \(P\) が偽`}です。${FORM_NAME[PARTNER[form]][1]}もまったく同じ数で破れます。`));
    },
  };

  /* ================= 2. induction: dominoes, trominoes and stamps ================= */
  const ORI = ['c1', 'c3', 'c4', 'c2'];
  const W_DOM = 0.34, H_DOM = 1.5, LEAN = Math.asin((1 - W_DOM) / H_DOM);
  // a domino standing at x (tilt 0) or leaning right about its bottom right corner
  const dominoPts = (x, tilt, h = H_DOM) => {
    const px = x + W_DOM / 2, c = Math.cos(tilt), s = Math.sin(tilt);
    return [[-W_DOM, 0], [0, 0], [0, h], [-W_DOM, h]].map(([dx, dy]) => [px + dx * c + dy * s, -dx * s + dy * c]);
  };
  const arcPts = (x0, x1, y, hgt) => L.sample(0, 1, 16, (u) => [x0 + (x1 - x0) * u, y + 4 * hgt * u * (1 - u)]);

  function tiling(ctx, v) {
    const st = ctx.state, n = clamp(v.n | 0, 1, 5), S = 2 ** n, hx = clamp(v.hx | 0, 0, S - 1), hy = clamp(v.hy | 0, 0, S - 1);
    const pieces = tromino(n, hx, hy), count = pieces.length;
    const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
    L.setText(L.h('p', 'lab-cap', c1), T(tx`A \(${S}\times${S}\) board with one square removed, tiled by ${count} L-shaped trominoes. The gold tromino is the inductive step: the dashed lines cut the board into four \(${S / 2}\times${S / 2}\) boards, the gold piece covers one square of each quarter that has no hole, and each quarter is then a smaller board with one square missing. Drag the black square anywhere.`,
      tx`1 マスを取り除いた \(${S}\times${S}\) の盤を、${count} 個の L 字形トロミノで敷き詰めています。金色のトロミノが帰納段階です。破線で盤を四つの \(${S / 2}\times${S / 2}\) の盤に分け、穴のない三つの区画から 1 マスずつを金色の駒でふさぐと、どの区画も 1 マス欠けた小さな盤になります。黒いマスはどこへでもドラッグできます。`));
    const g1 = L.h('div', '', c1), ah = L.h('div', '', c1);
    L.setText(L.h('p', 'lab-cap', c2), T(tx`The statements \(P(k)\): every \(2^k\times2^k\) board with one square removed can be tiled. \(P(0)\) is true because a \(1\times1\) board with its square removed is empty. Each arrow is the step \(P(k)\Rightarrow P(k+1)\), proved once for all \(k\). Together they knock down every domino up to \(P(${n})\).`,
      tx`命題 \(P(k)\) は「1 マス欠けた \(2^k\times2^k\) の盤はどれも敷き詰められる」です。\(1\times1\) の盤から 1 マス除くと何も残らないので、\(P(0)\) は真です。矢印はそれぞれ段階 \(P(k)\Rightarrow P(k+1)\) で、これはすべての \(k\) について一度に証明されます。合わせると \(P(${n})\) までのドミノがすべて倒れます。`));
    const g2 = L.h('div', '', c2), leg = L.h('div', '', ctx.host);

    const f = L.fig(g1, { x: [0, S], y: [0, S], equal: true, axes: false, grid: false, maxH: 470 });
    f.rect(0, 0, S, S, { c: 'muted', w: 1.4, fill: 'plate', fo: 1, layer: 'under' });
    if (S <= 16) for (let i = 1; i < S; i++) { f.seg([i, 0], [i, S], { c: 'muted', w: 0.6, op: 0.35, layer: 'under' }); f.seg([0, i], [S, i], { c: 'muted', w: 0.6, op: 0.35, layer: 'under' }); }
    f.rect(hx, hy, 1, 1, { c: 'ink', fill: 'ink', fo: 0.9, w: 1, layer: 'main' });
    const wPiece = S >= 32 ? 0.9 : S >= 16 ? 1.3 : 2;
    let shown = -1;
    const draw = (lv) => {
      f.clear('over');
      const vis = pieces.filter((p) => p.level < lv);
      for (const p of vis) f.poly(trominoPoly(p), { c: p.level === 0 ? 'hl' : ORI[p.q], w: 0, nostroke: true, fill: p.level === 0 ? 'hl' : ORI[p.q], fo: p.level === 0 ? 0.95 : 0.78, layer: 'over' });
      for (const p of vis) f.line([...trominoPoly(p), trominoPoly(p)[0]], { c: 'plate', w: wPiece, layer: 'over' });
      f.seg([S / 2, 0], [S / 2, S], { c: 'ink', w: 1.8, dash: '6 5', layer: 'over' }); f.seg([0, S / 2], [S, S / 2], { c: 'ink', w: 1.8, dash: '6 5', layer: 'over' });
    };
    f.handle(hx + 0.5, hy + 0.5, { c: 'hl', label: T('missing square', '欠けたマス'), bounds: [0.5, S - 0.5, 0.5, S - 0.5], onDrag: (x, y) => {
      const ux = clamp(Math.floor(x), 0, S - 1), uy = clamp(Math.floor(y), 0, S - 1);
      if (ux !== hx || uy !== hy) { ctx.set('hx', ux, true); ctx.set('hy', uy); }
    } });
    st.anim = L.animator(ah, (dt, t, lab) => {
      const lv = Math.min(n, Math.floor(t / 1.1) + 1);
      if (lv !== shown) { shown = lv; draw(lv); }
      const placed = pieces.filter((p) => p.level < lv).length;
      lab.textContent = lv >= n ? T(`All ${count} trominoes placed`, `${count} 個すべて配置`) : T(`Level ${lv} of ${n}: ${placed} placed`, `段階 ${lv} / ${n}：${placed} 個配置`);
      return lv < n;
    }, { autoplay: false, once: true, initialT: 99, playLabel: T('Unfold the recursion', '再帰をたどる') });

    // the domino chain P(0), ..., P(5)
    const fd = L.fig(g2, { x: [-0.75, 5.85], y: [-1.15, 2.55], aspect: 0.62, axes: false, grid: false, maxH: 300 });
    fd.seg([-0.7, 0], [5.8, 0], { c: 'muted', w: 1.4 });
    for (let k = 0; k <= 5; k++) {
      const down = k <= n, tok = k === n ? 'hl' : down ? 'c1' : 'muted';
      fd.poly(dominoPts(k, down && k < 5 ? LEAN : 0), { c: tok, w: 1.4, fill: tok, fo: down ? 0.75 : 0.18 });
      fd.text(k, -0.42, tx`\(P(${k})\)`, { dy: 4, small: true });
      fd.text(k, -0.88, tx`\(${2 ** k}\)`, { dy: 4, small: true, c: 'muted' });
      if (k < 5) fd.line(arcPts(k + 0.05, k + 0.95, 1.75, 0.32), { c: k < n ? 'c1' : 'muted', w: 1.4, arrow: true, op: k < n ? 1 : 0.5 });
    }
    fd.text(0, 2.3, T('base case', '基底'), { dy: 4, small: true, c: 'muted' });
    fd.text(2.6, 2.3, T(tx`inductive steps \(P(k)\Rightarrow P(k+1)\)`, tx`帰納段階 \(P(k)\Rightarrow P(k+1)\)`), { dy: 4, small: true, c: 'muted' });

    L.legend(leg, [{ c: 'hl', kind: 'fill', label: T('the inductive step at the top level', '最上段の帰納段階') }, { c: 'c1', kind: 'fill', label: T('trominoes from the smaller boards, colored by which corner they leave open', '小さな盤から来たトロミノ（欠けた角の向きで色分け）') }, { c: 'ink', kind: 'fill', label: T('missing square', '欠けたマス') }]);
    ctx.readout([
      { k: T('board', '盤'), v: tx`\(${S}\times${S}=${S * S}\)` },
      { k: T(tx`trominoes \((4^n-1)/3\)`, tx`トロミノの数 \((4^n-1)/3\)`), v: tx`\(${count}\)`, tone: 'key' },
      { k: T('missing square', '欠けたマス'), v: tx`\((${hx},\,${hy})\)` },
      { k: T('hole in quarter', '穴のある区画'), v: T(['lower left', 'lower right', 'upper left', 'upper right'][pieces[0].q], ['左下', '右下', '左上', '右上'][pieces[0].q]) },
    ], T(tx`\(4^n-1\) is divisible by 3 for every \(n\) (itself a one-line induction: \(4^{n+1}-1=4(4^n-1)+3\)), so the count is always a whole number, and the proof never needs to know where the hole is.`,
      tx`\(4^n-1\) はどの \(n\) でも 3 で割り切れます（これも 1 行の帰納法です：\(4^{n+1}-1=4(4^n-1)+3\)）。したがって個数はいつも整数で、証明は穴の位置を知る必要がありません。`));
  }

  function postage(ctx, v) {
    const st = ctx.state, a = clamp(v.a | 0, 3, 7), b = clamp(v.b | 0, 4, 9), gg = gcd(a, b), g = frobenius(a, b);
    const Mx = gg === 1 ? clamp(g + 2 * a + 6, 24, 72) : 40, n0 = clamp(v.n0 | 0, 0, Mx - a);
    const rows = strongProof(a, b, n0, Mx), fail = firstFailingBase(a, b, n0);
    const cap = L.h('p', 'lab-cap', ctx.host);
    L.setText(cap, T(tx`Claim: every amount \(n\ge n_0=${n0}\) can be paid with stamps of ${a} and ${b}. Strong induction: if \(n-${a}\) can be paid, add one ${a} stamp. That step reaches back ${a} places, so the proof needs ${a} base cases (gold bracket). Blue dominoes are knocked down by the proof, orange ones are amounts that cannot be paid, teal ones can be paid but this proof does not reach them. Drag the gold handle to move \(n_0\).`,
      tx`主張：\(n\ge n_0=${n0}\) のどの金額も、${a} と ${b} の切手で払えます。強い帰納法：\(n-${a}\) が払えるなら、${a} の切手を 1 枚足せばよいのです。この段階は ${a} 個前までさかのぼるので、証明には基底が ${a} 個必要です（金色の括弧）。青いドミノは証明で倒れるもの、オレンジは払えない金額、青緑は払えるのにこの証明が届かない金額です。金色のハンドルをドラッグして \(n_0\) を動かしてください。`));
    const g1 = L.h('div', '', ctx.host), ah = L.h('div', '', ctx.host), leg = L.h('div', '', ctx.host);
    const f = L.fig(g1, { x: [-1, Mx + 1], y: [-1.75, 3.05], aspect: 0.34, axes: false, grid: false, maxH: 380 });
    f.seg([-1, 0], [Mx + 1, 0], { c: 'muted', w: 1.2 });
    const step = Mx > 40 ? 10 : 5;
    for (let n = 0; n <= Mx; n += step) f.text(n, -0.38, String(n), { dy: 4, small: true, c: 'muted', layer: 'main' });
    if (Number.isFinite(g) && g <= Mx) {
      f.vline(g + 0.5, { c: 'c2', w: 1.2, dash: '4 4' });
      f.text(g + 0.5, 2.78, T(tx`\(ab-a-b=${g}\)`, tx`\(ab-a-b=${g}\)`), { anchor: g > Mx * 0.75 ? 'end' : 'start', dx: g > Mx * 0.75 ? -6 : 6, dy: 4, small: true, c: 'c2', layer: 'main' });
    }
    f.seg([n0 - 0.4, -0.85], [n0 + a - 1 + 0.4, -0.85], { c: 'hl', w: 4 });
    f.text(n0 + (a - 1) / 2, -1.35, T('base cases', '基底'), { dy: 4, small: true, layer: 'main' });
    for (const r of rows) if (!r.isBase) f.line(arcPts(r.n - a, r.n, H_DOM + 0.2, 0.28 + 0.06 * a), { c: r.proved ? 'c1' : 'muted', w: 1.1, op: r.proved ? 0.75 : 0.35, arrow: true });
    f.handle(n0, -0.85, { c: 'hl', axis: 'x', label: tx`\(n_0\)`, bounds: [0, Mx - a, -0.85, -0.85], onDrag: (x) => { const u = clamp(Math.round(x), 0, Mx - a); if (u !== n0) ctx.set('n0', u); } });
    const T_N = 0.14, last = Mx - n0;
    st.anim = L.animator(ah, (dt, t, lab) => {
      f.clear('over');
      for (let n = 0; n <= Mx; n++) {
        const truth = pay(a, b, n) !== null, inClaim = n >= n0, r = inClaim ? rows[n - n0] : null;
        if (!inClaim) { f.poly(dominoPts(n, 0), { c: 'muted', w: 1, fill: truth ? 'muted' : 'c2', fo: truth ? 0.12 : 0.22, op: 0.6, layer: 'over' }); continue; }
        const fallen = r.proved && t >= (n - n0) * T_N;
        const tok = r.proved ? 'c1' : truth ? 'c3' : 'c2';
        f.poly(dominoPts(n, fallen ? LEAN : 0), { c: tok, w: 1.1, fill: tok, fo: fallen || !r.proved ? 0.78 : 0.2, layer: 'over' });
      }
      const k = Math.min(last, Math.floor(t / T_N));
      lab.textContent = t >= (last + 1) * T_N ? T(`n = ${n0} to ${Mx}`, `n = ${n0} から ${Mx}`) : T(`n = ${n0 + k}`, `n = ${n0 + k}`);
      return t < (last + 1) * T_N;
    }, { autoplay: false, once: true, initialT: 999, playLabel: T('Knock them down', 'ドミノを倒す') });

    L.legend(leg, [{ c: 'c1', kind: 'fill', label: T('proved by this induction', 'この帰納法で証明される') }, { c: 'c2', kind: 'fill', label: T('cannot be paid', '払えない') }, { c: 'c3', kind: 'fill', label: T('can be paid, not reached by this proof', '払えるがこの証明は届かない') }, { c: 'hl', kind: 'fill', label: T(tx`base cases \(n_0,\dots,n_0+a-1\)`, tx`基底 \(n_0,\dots,n_0+a-1\)`) }]);
    const reps = [];
    for (let n = n0; n < n0 + a; n++) { const r = pay(a, b, n); reps.push(r ? tx`${n}=${r[0] ? r[0] + '\\cdot ' + a : ''}${r[0] && r[1] ? '+' : ''}${r[1] ? r[1] + '\\cdot ' + b : ''}${!r[0] && !r[1] ? '0' : ''}` : tx`${n}\ \times`); }
    let unpaid = 0; if (gg === 1) for (let n = 0; n <= g; n++) if (!pay(a, b, n)) unpaid++;
    ctx.readout([
      { k: tx`\(\gcd(a,b)\)`, v: tx`\(${gg}\)` },
      { k: T(tx`largest unpayable \(ab-a-b\)`, tx`払えない最大の額 \(ab-a-b\)`), v: Number.isFinite(g) ? tx`\(${g}\)` : T('none: infinitely many fail', 'なし：無限に多く払えない'), tone: 'key' },
      ...(gg === 1 ? [{ k: T(tx`unpayable amounts \((a-1)(b-1)/2\)`, tx`払えない額の個数 \((a-1)(b-1)/2\)`), v: tx`\(${unpaid}\)` }] : []),
      { k: T('base cases', '基底'), v: tx`\(${reps.join(',\\ ')}\)`, tone: fail === null ? 'good' : 'warn' },
    ], fail === null
      ? T(tx`All ${a} base cases hold, so the induction proves the claim for every \(n\ge${n0}\). The smallest starting point that works is \(n_0=${Number.isFinite(g) ? g + 1 : '?'}\).`,
        tx`${a} 個の基底がすべて成り立つので、帰納法により \(n\ge${n0}\) のすべてで主張が証明されます。うまくいく最小の出発点は \(n_0=${Number.isFinite(g) ? g + 1 : '?'}\) です。`)
      : T(tx`The base case \(n=${fail}\) fails, and with it every amount \(${fail}+${a}j\) is left standing. ${gg > 1 ? tx`Since \(\gcd=${gg}\), no amount outside the multiples of ${gg} can ever be paid, so no choice of \(n_0\) works.` : tx`Move \(n_0\) past ${g}.`}`,
        tx`基底 \(n=${fail}\) が成り立たず、そのため \(${fail}+${a}j\) の金額はすべて立ったまま残ります。${gg > 1 ? tx`\(\gcd=${gg}\) なので、${gg} の倍数以外の金額はけっして払えず、どの \(n_0\) でもうまくいきません。` : tx`\(n_0\) を ${g} より先へ動かしてください。`}`));
  }

  D['pf-induction'] = {
    render(ctx, v) {
      ctx.state.anim?.stop(); ctx.host.replaceChildren();
      if ((v.mode | 0) === 0) tiling(ctx, v); else postage(ctx, v);
    },
  };

  /* ================= 3. contradiction by infinite descent ================= */
  const KS = [2, 3, 5, 7, 4];
  const REASON = {
    zero: [tx`\(b'=a-mb=0\)`, tx`\(b'=a-mb=0\)`],
    neg: [tx`\(b'=a-mb<0\)`, tx`\(b'=a-mb<0\)`],
    big: [tx`\(b'=a-mb\ge b\)`, tx`\(b'=a-mb\ge b\)`],
    cap: ['40 steps', '40 段'],
  };
  // clip an axis-aligned square of the world to the unit view window; returns [x, y, w, h] or null
  const clipRect = (x, y, w, h) => {
    const x0 = Math.max(0, x), y0 = Math.max(0, y), x1 = Math.min(1, x + w), y1 = Math.min(1, y + h);
    return x1 - x0 > 1e-6 && y1 - y0 > 1e-6 ? [x0, y0, x1 - x0, y1 - y0] : null;
  };
  D['pf-descent'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop(); ctx.host.replaceChildren();
      const ki = clamp(v.k | 0, 0, KS.length - 1), k = KS[ki], a = clamp(Math.round(v.a), 1, 99), b = clamp(Math.round(v.b), 1, 70);
      const ch = descent(k, a, b), m = ch.m, J = ch.steps.length, d0 = ch.steps[0].d, sq = isSquare(k), cm = m === 1 ? '' : String(m);
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1), g1 = L.h('div', '', c1), ah = L.h('div', '', c1);
      L.setText(L.h('p', 'lab-cap', c2), T(tx`Pairs \((b,a)\) as lattice points. A solution of \(a^2=${k}b^2\) would lie on the dashed line \(a=\sqrt{${k}}\,b\), inside the shaded wedge \(${cm}b<a<${m + 1}b\). The step \((a,b)\mapsto(${k}b-${cm}a,\ a-${cm}b)\) sends a point of the wedge to a smaller one and keeps it on the line. Drag the gold point.`,
        tx`組 \((b,a)\) を格子点として描いています。\(a^2=${k}b^2\) の解があれば、破線 \(a=\sqrt{${k}}\,b\) の上、つまり影をつけたくさび形 \(${cm}b<a<${m + 1}b\) の中にあるはずです。段階 \((a,b)\mapsto(${k}b-${cm}a,\ a-${cm}b)\) はくさびの点をより小さな点へ移し、しかも直線の上に保ちます。金色の点をドラッグしてください。`));
      const g2 = L.h('div', '', c2), leg = L.h('div', '', ctx.host);

      // lattice view
      const amax = Math.max(108, ...ch.steps.map((s) => s.a * 1.08)), bmax = Math.max(84, ...ch.steps.map((s) => s.b * 1.2));
      const fl = L.fig(g2, { x: [0, bmax], y: [0, amax], aspect: 1.05, maxH: 460, xlabel: tx`\(b\)`, ylabel: tx`\(a\)` });
      const lineEnd = (s) => (s * bmax <= amax ? [bmax, s * bmax] : [amax / s, amax]);
      const lo = lineEnd(m), hi = lineEnd(m + 1), wedge = [[0, 0], lo];
      if (lo[1] < amax && hi[0] < bmax) wedge.push([bmax, amax]);
      wedge.push(hi);
      fl.poly(wedge, { c: 'c3', w: 0, fill: 'c3', fo: 0.14, nostroke: true, layer: 'under' });
      fl.line([[0, 0], lineEnd(m)], { c: 'c3', w: 1.2, op: 0.7 }); fl.line([[0, 0], lineEnd(m + 1)], { c: 'c3', w: 1.2, op: 0.7 });
      fl.line([[0, 0], lineEnd(Math.sqrt(k))], { c: 'c2', w: 2, dash: '7 5' });
      const le = lineEnd(Math.sqrt(k));
      fl.text(le[0] * 0.62, le[1] * 0.62, tx`\(a=\sqrt{${k}}\,b\)`, { anchor: 'end', dx: -10, dy: -4, small: true, c: 'c2' });
      for (let j = 0; j + 1 < J; j++) fl.arrow([ch.steps[j].b, ch.steps[j].a], [ch.steps[j + 1].b, ch.steps[j + 1].a], { c: 'c1', w: 1.6 });
      ch.steps.forEach((s, j) => {
        if (j) fl.dot(s.b, s.a, { c: 'c1', r: 4.5, layer: 'main' });
        if (j < 4) fl.text(s.b, s.a, tx`\((${s.a},${s.b})\)`, { anchor: 'start', dx: 9, dy: 14, small: true, layer: 'main' });
      });
      fl.handle(b, a, { c: 'hl', label: tx`\((a,b)\)`, bounds: [1, 70, 1, 99], onDrag: (x, y) => {
        const nb = clamp(Math.round(x), 1, 70), na = clamp(Math.round(y), 1, 99);
        if (nb !== b || na !== a) { ctx.set('b', nb, true); ctx.set('a', na); }
      } });

      // left view
      let drawLeft, levels = null, fs = null;
      if (k === 2) {
        levels = tennenbaum(a, b);
        L.setText(cap1, T(tx`Tennenbaum's picture of the step for \(\sqrt2\). Two blue squares of side \(b=${b}\) sit in opposite corners of a square of side \(a=${a}\). If \(a^2=2b^2\), the doubly covered square in the middle (side \(2b-a\)) would have exactly the area of the two uncovered orange squares (side \(a-b\)): a smaller solution, drawn again inside it.`,
          tx`\(\sqrt2\) の場合の段階を描いたテネンバウムの図です。一辺 \(a=${a}\) の正方形の向かい合う隅に、一辺 \(b=${b}\) の青い正方形を二つ置きます。もし \(a^2=2b^2\) なら、中央で二重に覆われた正方形（一辺 \(2b-a\)）の面積は、覆われずに残るオレンジの二つの正方形（一辺 \(a-b\)）の面積の和にちょうど等しくなります。つまりより小さな解ができ、それを内側にもう一度描いています。`));
        fs = L.fig(g1, { x: [0, 1], y: [0, 1], equal: true, axes: false, grid: false, maxH: 440 });
        const S0 = Math.max(a, b);
        drawLeft = (view, focus) => {
          fs.clear('main'); fs.clear('over');
          const R = (x, y, w, h, o) => { const c = clipRect((x - view.x) / view.s, (y - view.y) / view.s, w / view.s, h / view.s); if (c) fs.rect(c[0], c[1], c[2], c[3], o); };
          levels.forEach((lv, j) => {
            const [ox, oy] = lv.o, A = lv.a, B = lv.b, Gp = A - B;
            R(ox, oy, A, A, { c: 'ink', w: j === focus ? 2.2 : 1.2, fill: 'plate', fo: 1, layer: 'main' });
            if (Gp > 0 && B > 0 && Gp <= B) { R(ox, oy + B, Gp, A - B, { c: 'c2', w: 0, fill: 'c2', fo: 0.55, nostroke: true, layer: 'main' }); R(ox + B, oy, A - B, Gp, { c: 'c2', w: 0, fill: 'c2', fo: 0.55, nostroke: true, layer: 'main' }); }
            R(ox, oy, B, B, { c: 'c1', w: 1.2, fill: 'c1', fo: 0.3, layer: 'main' });
            R(ox + A - B, oy + A - B, B, B, { c: 'c1', w: 1.2, fill: 'c1', fo: 0.3, layer: 'main' });
            if (j === focus) {
              const X = (x) => (x - view.x) / view.s, Y = (y) => (y - view.y) / view.s;
              fs.text(X(ox + A / 2), Y(oy), tx`\(a=${A}\)`, { dy: 16, small: true, layer: 'over' });
              if (B < A) fs.text(X(ox + B / 2), Y(oy + B / 2), tx`\(b=${B}\)`, { dy: 4, small: true, layer: 'over' });
              if (Gp > 0 && 2 * B > A) fs.text(X(ox + Gp / 2), Y(oy + B + Gp / 2), tx`\(a-b=${Gp}\)`, { dy: 4, small: true, layer: 'over' });
            }
          });
        };
        const win = (j) => { const lv = levels[j], pad = 0.04 * lv.a; return { x: lv.o[0] - pad, y: lv.o[1] - pad, s: lv.a + 2 * pad }; };
        const full = { x: -0.04 * S0, y: -0.04 * S0, s: 1.08 * S0 };
        st.anim = L.animator(ah, (dt, t, lab) => {
          const per = 1.6, nL = levels.length, u = t / per;
          if (u >= nL) { drawLeft(full, 0); lab.textContent = T(`${nL} levels`, `${nL} 段`); return false; }
          const j = Math.floor(u), w = u - j, A0 = j === 0 ? full : win(j - 1), A1 = win(j), e = w < 0.5 ? 0 : (w - 0.5) * 2, ss = e * e * (3 - 2 * e);
          const s = Math.exp(Math.log(A0.s) * (1 - ss) + Math.log(A1.s) * ss), cx = (A0.x + A0.s / 2) * (1 - ss) + (A1.x + A1.s / 2) * ss, cy = (A0.y + A0.s / 2) * (1 - ss) + (A1.y + A1.s / 2) * ss;
          drawLeft({ x: cx - s / 2, y: cy - s / 2, s }, j);
          lab.textContent = `(a, b) = (${levels[j].a}, ${levels[j].b})`;
          return true;
        }, { autoplay: false, once: true, initialT: 999, playLabel: T('Descend', '降下する') });
      } else {
        L.setText(cap1, T(tx`The sizes \(b_0>b_1>b_2>\dots\) produced by the step, with \(a_j/b_j\) above each bar and the defect \(a_j^2-${k}b_j^2\) below. Each step multiplies the defect by \(m^2-k=${m * m - k}\), so a defect of 0 would stay 0 forever while the positive integers \(b_j\) kept falling, which is impossible.`,
          tx`段階が作る大きさ \(b_0>b_1>b_2>\dots\) です。棒の上に \(a_j/b_j\)、下に欠損 \(a_j^2-${k}b_j^2\) を示します。一段ごとに欠損は \(m^2-k=${m * m - k}\) 倍されるので、欠損が 0 ならいつまでも 0 のままで、正の整数 \(b_j\) が限りなく減り続けることになります。それは不可能です。`));
        const nB = Math.min(J, 12);
        fs = L.fig(g1, { x: [-0.7, Math.max(5, nB) - 0.3], y: [-0.16 * b, 1.18 * b], aspect: 0.9, axes: false, grid: false, maxH: 440 });
        drawLeft = (focus) => {
          fs.clear('main'); fs.clear('over');
          fs.seg([-0.7, 0], [Math.max(5, nB) - 0.3, 0], { c: 'muted', w: 1.2, layer: 'main' });
          for (let j = 0; j < nB; j++) {
            const s = ch.steps[j], tok = j === focus ? 'hl' : 'c1';
            fs.rect(j - 0.32, 0, 0.64, s.b, { c: tok, w: 1.2, fill: tok, fo: 0.55, layer: 'main' });
            fs.text(j, s.b, tx`\(${s.a}/${s.b}\)`, { dy: -8, small: true, layer: 'over' });
            fs.text(j, 0, tx`\(${s.d}\)`, { dy: 16, small: true, c: s.d === 0 ? 'c2' : 'muted', layer: 'over' });
          }
        };
        st.anim = L.animator(ah, (dt, t, lab) => {
          const j = Math.floor(t / 0.9);
          if (j >= nB) { drawLeft(-1); lab.textContent = T(`${nB} step${nB === 1 ? '' : 's'} shown`, `${nB} 段を表示`); return false; }
          drawLeft(j); lab.textContent = `(a, b) = (${ch.steps[j].a}, ${ch.steps[j].b})`; return true;
        }, { autoplay: false, once: true, initialT: 999, playLabel: T('Descend', '降下する') });
      }

      L.legend(leg, [{ c: 'c1', label: T('descent steps', '降下の段階') }, { c: 'c2', dash: true, label: T(tx`the line \(a=\sqrt{k}\,b\)`, tx`直線 \(a=\sqrt{k}\,b\)`) }, { c: 'c3', kind: 'fill', label: T(tx`wedge \(mb<a<(m+1)b\) where the step shrinks \(b\)`, tx`段階が \(b\) を縮めるくさび \(mb<a<(m+1)b\)`) }, ...(k === 2 ? [{ c: 'c2', kind: 'fill', label: T(tx`uncovered squares, side \(a-b\)`, tx`覆われない正方形（一辺 \(a-b\)）`) }] : [])]);
      const last = ch.steps[J - 1];
      ctx.readout([
        { k: tx`\(m=\lfloor\sqrt{${k}}\rfloor\)`, v: tx`\(${m}\)` },
        { k: T('start', '出発点'), v: tx`\(a/b=${a}/${b}=${fmt(a / b, 4)}\)`, tone: 'key' },
        { k: tx`\(\sqrt{${k}}\)`, v: tx`\(${fmt(Math.sqrt(k), 4)}\)` },
        { k: T(tx`defect \(a^2-${k}b^2\)`, tx`欠損 \(a^2-${k}b^2\)`), v: tx`\(${d0}\)`, tone: d0 === 0 ? 'warn' : 'good' },
        { k: T('steps before it stops', '止まるまでの段数'), v: T(tx`\(${J - 1}\), at \((${last.a},${last.b})\): ${REASON[ch.reason][0]}`, tx`\(${J - 1}\)、\((${last.a},${last.b})\) で ${REASON[ch.reason][1]}`) },
      ], sq && d0 === 0
        ? T(tx`Here \(${a}^2=${k}\cdot${b}^2\) really holds, because \(\sqrt{${k}}=${m}\) is an integer. The descent stops at once: \(b'=a-${m}b=0\) is not a positive integer. The proof for non-squares used exactly the strict inequality \(m<\sqrt k<m+1\).`,
          tx`ここでは \(${a}^2=${k}\cdot${b}^2\) が本当に成り立ちます。\(\sqrt{${k}}=${m}\) が整数だからです。降下はすぐに止まります。\(b'=a-${m}b=0\) は正の整数ではありません。平方数でない場合の証明は、まさに厳密な不等式 \(m<\sqrt k<m+1\) を使っていたのです。`)
        : T(tx`The chain stops after ${J - 1} step${J - 1 === 1 ? '' : 's'} only because the defect is \(${d0}\ne0\). If \(a^2=${k}b^2\) had a solution in positive integers, it would lie on the dashed line, every step would stay on it and inside the wedge, and \(b\) would decrease forever. No infinite decreasing sequence of positive integers exists, so \(\sqrt{${k}}\) is irrational.`,
          tx`鎖が ${J - 1} 段で止まるのは、欠損が \(${d0}\ne0\) だからにすぎません。もし \(a^2=${k}b^2\) に正の整数解があれば、それは破線の上にあり、各段階でも直線の上とくさびの中にとどまり、\(b\) は限りなく減り続けます。正の整数の無限減少列は存在しないので、\(\sqrt{${k}}\) は無理数です。`));
    },
  };
})();
