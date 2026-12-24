'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * Exact integer linear algebra: rank by fraction-free elimination over BigInt, so rank (A - lambda I)^k is exact.
   * 1. The Weyr / dot-diagram rule: with r_k = rank (A - lambda I)^k, the number of Jordan blocks of size >= k is
   *    r_{k-1} - r_k, so the block sizes are the conjugate partition of those differences.
   * 2. A nilpotent N on R^3 in a chain basis v_1, v_2, v_3 (N v_3 = v_2, N v_2 = v_1, N v_1 = 0 for one block).
   * 3. Polynomials as ascending coefficient arrays. From the Jordan data: chi = prod (t - lambda)^{a(lambda)},
   *    m = prod (t - lambda)^{largest block}, invariant factors from the i-th largest blocks, companion matrices,
   *    the rational canonical form, Horner evaluation p(A), and Faddeev-LeVerrier as an independent char poly.
   */
  const zeros = (m, n) => Array.from({ length: m }, () => new Array(n).fill(0));
  const eye = (n) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
  const mmul = (A, B) => A.map((r) => B[0].map((_, j) => r.reduce((s, x, k) => s + x * B[k][j], 0)));
  const madd = (A, B, s = 1) => A.map((r, i) => r.map((x, j) => x + s * B[i][j]));
  const shift = (A, lam) => A.map((r, i) => r.map((x, j) => (i === j ? x - lam : x)));
  const mpow = (A, k) => { let P = eye(A.length); for (let i = 0; i < k; i++) P = mmul(P, A); return P; };
  const isZero = (A) => A.every((r) => r.every((x) => x === 0));
  const bgcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
  function rank(M) {
    const A = M.map((r) => r.map((x) => BigInt(Math.round(x)))), m = A.length, n = m ? A[0].length : 0;
    let rk = 0;
    for (let c = 0; c < n && rk < m; c++) {
      let p = rk; while (p < m && A[p][c] === 0n) p++;
      if (p === m) continue;
      [A[rk], A[p]] = [A[p], A[rk]];
      for (let i = rk + 1; i < m; i++) {
        if (A[i][c] === 0n) continue;
        const a = A[rk][c], b = A[i][c];
        let g = 0n;
        for (let j = 0; j < n; j++) { A[i][j] = a * A[i][j] - b * A[rk][j]; g = bgcd(g, A[i][j]); }
        if (g > 1n) for (let j = 0; j < n; j++) A[i][j] /= g;
      }
      rk++;
    }
    return rk;
  }
  // r_0 = n, r_k = rank (A - lambda I)^k for k = 1..n
  function rankSeq(A, lam) {
    const n = A.length, N = shift(A, lam), r = [n]; let P = eye(n);
    for (let k = 1; k <= n; k++) { P = mmul(P, N); r.push(rank(P)); }
    return r;
  }
  const colCounts = (r) => r.slice(1).map((x, k) => r[k] - x);              // d_k = r_{k-1} - r_k, blocks of size >= k
  const conjugate = (d) => { const out = []; for (let i = 1; i <= (d[0] || 0); i++) out.push(d.filter((x) => x >= i).length); return out; };
  const blocksFromRanks = (r) => conjugate(colCounts(r).filter((x) => x > 0));
  const ranksFromBlocks = (b, n) => Array.from({ length: n + 1 }, (_, k) => n - b.reduce((s, x) => s + Math.min(x, k), 0));
  // upper triangular A: its eigenvalues are its diagonal entries
  function jordanType(A) {
    const lams = [...new Set(A.map((r, i) => r[i]))].sort((a, b) => a - b);
    return lams.map((lam) => { const r = rankSeq(A, lam); return { lam, r, blocks: blocksFromRanks(r), alg: A.length - r[A.length] }; });
  }
  function partitions(n, max = n) {
    if (n === 0) return [[]];
    const out = [];
    for (let k = Math.min(n, max); k >= 1; k--) for (const p of partitions(n - k, k)) out.push([k, ...p]);
    return out;
  }

  /* chains on R^3: chain coordinates (c1, c2, c3) in the basis v1, v2, v3 */
  const CHAIN = [[1, 0.32, 0.12], [-0.34, 1, 0.22], [0.18, -0.26, 1]];   // v1, v2, v3 (the columns of P)
  const STRUCT = [[3], [2, 1], [1, 1, 1]];
  const nilChain = (blk) => (blk === 0 ? [[0, 1, 0], [0, 0, 1], [0, 0, 0]] : blk === 1 ? [[0, 1, 0], [0, 0, 0], [0, 0, 0]] : zeros(3, 3));
  const applyN = (blk, c) => (blk === 0 ? [c[1], c[2], 0] : blk === 1 ? [c[1], 0, 0] : [0, 0, 0]);
  const applyNk = (blk, c, k) => { let x = c; for (let i = 0; i < k; i++) x = applyN(blk, x); return x; };
  const toSpace = (c) => [0, 1, 2].map((i) => c[0] * CHAIN[0][i] + c[1] * CHAIN[1][i] + c[2] * CHAIN[2][i]);
  const height = (blk, c, eps = 1e-12) => { for (let k = 0; k <= 3; k++) if (applyNk(blk, c, k).every((x) => Math.abs(x) < eps)) return k; return 4; };
  const binom = (m, j) => { let b = 1; for (let i = 0; i < j; i++) b = (b * (m - i)) / (i + 1); return b; };
  // A^m c = sum_j C(m, j) lambda^{m-j} N^j c
  const powA = (blk, lam, c, m) => { const out = [0, 0, 0]; for (let j = 0; j <= Math.min(m, 2); j++) { const w = applyNk(blk, c, j), s = binom(m, j) * lam ** (m - j); for (let i = 0; i < 3; i++) out[i] += s * w[i]; } return out; };

  /* polynomials, ascending coefficients */
  const pmul = (p, q) => { const r = new Array(p.length + q.length - 1).fill(0); p.forEach((a, i) => q.forEach((b, j) => { r[i + j] += a * b; })); return r.map((x) => x + 0); };
  const ppow = (p, k) => { let r = [1]; for (let i = 0; i < k; i++) r = pmul(r, p); return r; };
  const lin = (lam) => [-lam, 1];
  const peval = (p, t) => p.reduceRight((s, a) => s * t + a, 0);
  const fromFactors = (fs) => fs.reduce((acc, [lam, e]) => pmul(acc, ppow(lin(lam), e)), [1]);
  // Jordan data: [{lam, blocks:[sizes, descending]}], one entry per distinct eigenvalue
  function mergeData(list) {
    const map = new Map();
    for (const { lam, blocks } of list) { if (!blocks.length) continue; map.set(lam, [...(map.get(lam) || []), ...blocks]); }
    return [...map.entries()].sort((a, b) => a[0] - b[0]).map(([lam, b]) => ({ lam, blocks: b.sort((x, y) => y - x) }));
  }
  const charFactors = (jd) => jd.map(({ lam, blocks }) => [lam, blocks.reduce((s, x) => s + x, 0)]);
  const minFactors = (jd) => jd.map(({ lam, blocks }) => [lam, blocks[0]]);
  // invariant factors d_1 | d_2 | ... | d_s, each as a factor list; d_s = m and the product is chi
  function invariantFactors(jd) {
    const s = Math.max(...jd.map((e) => e.blocks.length)), out = [];
    for (let i = 0; i < s; i++) out.push(jd.filter((e) => e.blocks[i]).map((e) => [e.lam, e.blocks[i]]));
    return out.reverse();
  }
  function companion(p) {
    const d = p.length - 1, C = zeros(d, d);
    for (let i = 0; i < d; i++) { if (i + 1 < d) C[i + 1][i] = 1; C[i][d - 1] = -p[i] + 0; }
    return C;
  }
  function blockDiag(ms) {
    const n = ms.reduce((s, m) => s + m.length, 0), A = zeros(n, n); let o = 0;
    for (const m of ms) { m.forEach((r, i) => r.forEach((x, j) => { A[o + i][o + j] = x; })); o += m.length; }
    return A;
  }
  const jblock = (lam, k) => Array.from({ length: k }, (_, i) => Array.from({ length: k }, (_, j) => (i === j ? lam : j === i + 1 ? 1 : 0)));
  const jordanMatrix = (jd) => blockDiag(jd.flatMap(({ lam, blocks }) => blocks.map((b) => jblock(lam, b))));
  const rcf = (jd) => blockDiag(invariantFactors(jd).map((fs) => companion(fromFactors(fs))));
  // H_0 = I, H_j = H_{j-1} A + p_{d-j} I: the last one is p(A)
  function horner(p, A) {
    const n = A.length, I = eye(n), d = p.length - 1; let H = I.map((r) => r.map((x) => x * p[d])); const out = [H];
    for (let i = d - 1; i >= 0; i--) { H = madd(mmul(H, A), I, p[i]); out.push(H); }
    return out;
  }
  const polyAt = (p, A) => horner(p, A).at(-1);
  // Faddeev-LeVerrier: det(tI - A), independent of the Jordan data
  function charPolyFL(A) {
    const n = A.length, c = new Array(n + 1).fill(0); c[n] = 1; let Mk = zeros(n, n);
    for (let k = 1; k <= n; k++) {
      Mk = madd(mmul(A, Mk), eye(n), c[n - k + 1]);
      const AM = mmul(A, Mk); let tr = 0; for (let i = 0; i < n; i++) tr += AM[i][i];
      c[n - k] = -tr / k + 0;
    }
    return c;
  }
  // dim span{I, A, ..., A^k} for k = 0..n: it grows by one until k = deg m - 1, then stops
  function krylovDims(A) {
    const n = A.length, rows = [], out = []; let P = eye(n);
    for (let k = 0; k <= n; k++) { rows.push(P.flat()); out.push(rank(rows)); P = mmul(P, A); }
    return out;
  }
  const PARTS_A = [[1], [2], [1, 1], [3], [2, 1], [1, 1, 1], [4], [3, 1], [2, 2], [2, 1, 1], [1, 1, 1, 1]];
  const PARTS_B = [[], [1], [2], [1, 1], [3], [2, 1], [1, 1, 1]];
  const LAMS = [-1, 0, 1, 2];
  const labData = (v) => mergeData([{ lam: LAMS[v.la], blocks: PARTS_A[v.pa].slice() }, { lam: LAMS[v.lb], blocks: PARTS_B[v.pb].slice() }]);

  const inv3 = (m) => {
    const d = m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
    const c = (i, j) => { const r = [0, 1, 2].filter((x) => x !== i), s = [0, 1, 2].filter((x) => x !== j); return ((i + j) % 2 ? -1 : 1) * (m[r[0]][s[0]] * m[r[1]][s[1]] - m[r[0]][s[1]] * m[r[1]][s[0]]); };
    return [0, 1, 2].map((i) => [0, 1, 2].map((j) => c(j, i) / d));
  };
  // space -> chain coordinates: the rows of P^{-1}, where P has columns v1, v2, v3
  const PM = [0, 1, 2].map((i) => [CHAIN[0][i], CHAIN[1][i], CHAIN[2][i]]), PINV = inv3(PM);
  const toChain = (p) => PINV.map((r) => r[0] * p[0] + r[1] * p[1] + r[2] * p[2]);

  const PRESETS = [
    [[1, 0, -1, 0, 3, -1], [0, 1, 1, 0, 0, 0], [0, 0, 1, 0, 0, 0], [0, 0, 0, 1, 2, -1], [0, 0, 0, 0, 1, 1], [0, 0, 0, 0, 0, 1]],
    [[1, 0, -1, 1, -1, -1], [0, 1, 0, 3, 0, 0], [0, 0, 1, 0, 0, -1], [0, 0, 0, 1, 0, 0], [0, 0, 0, 0, 1, 1], [0, 0, 0, 0, 0, 1]],
    [[0, 3, 0, 1, 0, 0], [0, 0, 2, 1, 0, -1], [0, 0, 0, 3, 0, 0], [0, 0, 0, 0, 1, 0], [0, 0, 0, 0, 0, 1], [0, 0, 0, 0, 0, 0]],
    [[1, 0, -1, -1, 0, 0], [0, 2, 3, 0, 0, 2], [0, 0, 1, 3, 3, 0], [0, 0, 0, 2, 1, 0], [0, 0, 0, 0, 2, 0], [0, 0, 0, 0, 0, 1]],
    [[2, -1, 1, 0, 0, 1], [0, 2, 0, 0, 1, 0], [0, 0, 2, 0, 0, 2], [0, 0, 0, 2, 0, 3], [0, 0, 0, 0, 2, 1], [0, 0, 0, 0, 0, 2]],
    [[0, -1, 1, 1, 0, 1], [0, 1, 0, 0, 0, 0], [0, 0, 1, 1, -1, 0], [0, 0, 0, 2, -1, 1], [0, 0, 0, 0, 1, 1], [0, 0, 0, 0, 0, 0]],
  ];
  const facTeX = (lam, e) => { const b = lam === 0 ? 't' : lam > 0 ? `(t-${lam})` : `(t+${-lam})`; return e === 1 ? b : `${b}^{${e}}`; };
  const factorsTeX = (fs) => fs.filter(([, e]) => e > 0).map(([l, e]) => facTeX(l, e)).join('') || '1';
  const jordanTeX = (jd) => jd.flatMap(({ lam, blocks }) => blocks.map((b) => `J_{${b}}(${lam})`)).join('\\oplus ');

  const M = {
    eye, mmul, madd, mpow, shift, isZero, rank, rankSeq, colCounts, conjugate, blocksFromRanks, ranksFromBlocks, jordanType, partitions,
    CHAIN, STRUCT, nilChain, applyN, applyNk, toSpace, toChain, height, powA, binom,
    pmul, ppow, peval, fromFactors, mergeData, charFactors, minFactors, invariantFactors, companion, blockDiag, jblock, jordanMatrix, rcf,
    horner, polyAt, charPolyFL, krylovDims, PARTS_A, PARTS_B, LAMS, labData, PRESETS,
  };
  (window.LabModels = window.LabModels || {})['canonical-forms'] = M;

  /* ================= shared drawing ================= */
  const numTxt = (x) => (x < 0 ? '−' + -x : String(x));
  // a matrix in a stage: top-left corner (x0, yTop), square cells of side cs; o.tone(i, j, x) -> token or null
  function drawMatrix(f, Mx, x0, yTop, cs, o = {}) {
    const n = Mx.length, m = Mx[0].length, W = m * cs, H = n * cs, b = Math.min(1.4, cs * 0.16);
    f.line([[x0 + b, yTop], [x0, yTop], [x0, yTop - H], [x0 + b, yTop - H]], { c: 'ink', w: 1.3, layer: o.layer });
    f.line([[x0 + W - b, yTop], [x0 + W, yTop], [x0 + W, yTop - H], [x0 + W - b, yTop - H]], { c: 'ink', w: 1.3, layer: o.layer });
    Mx.forEach((r, i) => r.forEach((x, j) => {
      const x1 = x0 + j * cs, y1 = yTop - (i + 1) * cs, tone = o.tone ? o.tone(i, j, x) : null;
      if (tone) f.rect(x1 + cs * 0.07, y1 + cs * 0.07, cs * 0.86, cs * 0.86, { c: tone, fill: tone, fo: o.fo ? o.fo(i, j, x) : 0.16, w: 0.8, rx: 2, layer: o.layer });
      const t = f.text(x1 + cs / 2, y1 + cs / 2, numTxt(x), { dy: 4, small: true, c: x === 0 ? 'muted' : 'ink', layer: o.layer });
      if (t && t.style) { t.style.pointerEvents = 'none'; const len = numTxt(x).length; if (len > 3) t.style.fontSize = `${Math.max(6.5, 11.5 - 1.3 * len)}px`; }
      if (o.click && o.clickable(i, j)) {
        const hit = f.rect(x1, y1, cs, cs, { c: 'ink', fill: 'ink', fo: 0, w: 0, nostroke: true, layer: o.layer });
        hit.style.cursor = 'pointer'; hit.setAttribute('tabindex', '0'); hit.setAttribute('role', 'button');
        hit.setAttribute('aria-label', o.aria(i, j, x));
        hit.addEventListener('click', () => o.click(i, j));
        hit.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); o.click(i, j); } });
      }
    }));
  }

  /* ================= 1. Jordan structure from ranks ================= */
  const CYCLE_OFF = [0, 1, 2, 3, -1], CYCLE_DIAG = [0, 1, 2];
  const EVT = ['c3', 'c1', 'c4'];   // eigenvalues 0, 1, 2 on the diagonal
  D['cnf-ranks'] = {
    render(ctx, v) {
      const st = ctx.state, n = 6;
      const pre = clamp(Math.round(v.preset), 0, PRESETS.length - 1), lam = clamp(Math.round(v.lam), 0, 2), k = clamp(Math.round(v.k), 0, n), AI = lam === 1 ? 'A-I' : `A-${lam}I`;
      if (st.pre !== pre || !st.A) { st.pre = pre; st.A = PRESETS[pre].map((r) => r.slice()); }
      const A = st.A, jt = jordanType(A), r = rankSeq(A, lam), d = colCounts(r), blocks = blocksFromRanks(r), Nk = mpow(shift(A, lam), k);
      const jd = jt.map((e) => ({ lam: e.lam, blocks: e.blocks })), kerK = n - r[k], edited = A.some((row, i) => row.some((x, j) => x !== PRESETS[pre][i][j]));
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1), g1 = L.h('div', '', c1);
      const cap2 = L.h('p', 'lab-cap', c2), g2 = L.h('div', '', c2), g3 = L.h('div', '', c2), leg = L.h('div', '', ctx.host);
      L.setText(cap1, T(tx`Left: an upper triangular matrix \(A\), so its eigenvalues are its diagonal entries (every complex matrix is similar to one like this). Click an entry to change it: above the diagonal it cycles through \(0,1,2,3,-1\), on the diagonal through the eigenvalues \(0,1,2\). Right: the power \((${AI})${k === 1 ? '' : `^{${k}}`}\), computed exactly.`, tx`左は上三角行列 \(A\) で、固有値は対角成分です（どの複素行列もこの形の行列と相似です）。成分をクリックすると値が変わります。対角より上では \(0,1,2,3,-1\) を、対角では固有値 \(0,1,2\) を順に回ります。右はべき \((${AI})${k === 1 ? '' : `^{${k}}`}\) で、厳密に計算しています。`));
      const fs = L.stage(g1, { w: 142, h: 80, y: [-5, 80], maxH: 400 }), cs = 10.4;
      fs.text(3 + 3 * cs, 75, tx`\(A\)`, { dy: 4 });
      fs.text(76 + 3 * cs, 75, tx`\((${AI})${k === 1 ? '' : `^{${k}}`}\)`, { dy: 4 });
      drawMatrix(fs, A, 3, 69, cs, {
        tone: (i, j, x) => (i === j ? (x === lam ? 'hl' : EVT[x] || 'muted') : j > i && x !== 0 ? 'c1' : null),
        fo: (i, j, x) => (i === j ? (x === lam ? 0.45 : 0.16) : 0.1),
        clickable: (i, j) => j >= i,
        aria: (i, j, x) => T(`entry ${i + 1},${j + 1} of A, now ${x}`, `A の (${i + 1},${j + 1}) 成分、現在 ${x}`),
        click: (i, j) => {
          const cyc = i === j ? CYCLE_DIAG : CYCLE_OFF, cur = cyc.indexOf(st.A[i][j]);
          st.A[i][j] = cyc[(cur + 1) % cyc.length]; ctx.redraw();
        },
      });
      drawMatrix(fs, Nk, 76, 69, cs, { tone: (i, j, x) => (x !== 0 ? 'c2' : null), fo: () => 0.16 });
      fs.text(3 + 3 * cs, -1.5, edited ? T('edited; Reset restores the preset', '編集済み。リセットで元に戻ります') : T('click an entry to edit', '成分をクリックして編集'), { dy: 0, small: true, c: 'muted' });
      fs.text(76 + 3 * cs, -1.5, tx`\(\operatorname{rank}=${r[k]}\)`, { dy: 4, small: true, c: 'c2' });

      L.setText(cap2, T(tx`The ranks \(r_k=\operatorname{rank}(${AI})^k\) fall and then stop. Each drop \(r_{k-1}-r_k\) (orange) counts the Jordan blocks of size at least \(k\), and these counts are the columns of the dot diagram below; its rows are the blocks. Drag the gold point to change \(k\): the teal gap \(n-r_k\) is \(\dim\ker(${AI})^k\), the gold dots.`, tx`階数 \(r_k=\operatorname{rank}(${AI})^k\) は減っていき、やがて止まります。各段の落差 \(r_{k-1}-r_k\)（オレンジ）は大きさ \(k\) 以上のジョルダン細胞の数で、これが下の点図形の列の長さになります。点図形の各行が一つの細胞です。金色の点をドラッグすると \(k\) が変わります。青緑の幅 \(n-r_k\) が \(\dim\ker(${AI})^k\) で、金色の点の数です。`));
      const f = L.fig(g2, { x: [-0.5, 6.5], y: [-0.4, 6.7], aspect: 0.56, maxH: 300, xlabel: tx`\(k\)`, ylabel: tx`\(r_k\)`, ticksX: L.seq(7, (i) => [i, String(i)]), ticksY: L.seq(7, (i) => [i, String(i)]) });
      f.seg([k, r[k]], [k, n], { c: 'c3', w: 5, op: 0.75 });
      if (kerK > 0) f.text(k, (r[k] + n) / 2, String(kerK), { c: 'c3', anchor: k > 5 ? 'end' : 'start', dx: k > 5 ? -8 : 8, dy: 4, small: true, layer: 'main' });
      f.line(r.map((y, i) => [i, y]), { c: 'c1', w: 2.2 });
      for (let j = 1; j <= n; j++) if (d[j - 1] > 0) {
        f.seg([j - 0.5, r[j]], [j - 0.5, r[j - 1]], { c: 'c2', w: 3 });
        f.text(j - 0.5, (r[j] + 3 * r[j - 1]) / 4, String(d[j - 1]), { c: 'c2', anchor: 'start', dx: 6, dy: 4, small: true, layer: 'main' });
      }
      r.forEach((y, i) => f.dot(i, y, { c: 'c1', r: 3.6 }));
      f.handle(k, r[k], { c: 'hl', axis: 'x', label: T('power k', 'べき k'), bounds: [0, n, -1, 8], onDrag: (x) => { const kk = clamp(Math.round(x), 0, n); if (kk !== Math.round(v.k)) ctx.set('k', kk); } });

      // the dot diagram: row i is block i, column j holds d_j dots
      const rows = Math.max(1, blocks.length), cw = 11, rh = 9.5, fd = L.stage(g3, { w: 100, h: 14 + rows * rh, maxH: 250 });
      const top = 14 + rows * rh - 5;
      for (let j = 1; j <= n; j++) fd.text(26 + (j - 1) * cw, top, String(j), { c: 'muted', small: true, dy: 4 });
      if (!blocks.length) fd.text(50, top - rh, T(tx`\(${lam}\) is not an eigenvalue: every \(r_k=6\), no blocks`, tx`\(${lam}\) は固有値ではありません。すべての \(r_k=6\) で、細胞はありません`), { small: true, dy: 4 });
      blocks.forEach((b, i) => {
        const y = top - (i + 1) * rh;
        fd.text(12, y, tx`\(J_{${b}}(${lam})\)`, { small: true, dy: 9 });
        for (let j = 1; j <= b; j++) fd.dot(26 + (j - 1) * cw, y, { c: j <= k ? 'hl' : 'c1', r: 5.2 });
        for (let j = 1; j < b; j++) fd.seg([26 + (j - 1) * cw + 2.2, y], [26 + j * cw - 2.2, y], { c: 'muted', w: 1 });
      });
      if (blocks.length && k > 0 && k < n) fd.seg([26 + (k - 0.5) * cw, top - 3], [26 + (k - 0.5) * cw, top - rows * rh - 3], { c: 'c3', w: 1.6, dash: '4 3' });
      L.legend(leg, [{ c: 'c1', label: T(tx`ranks \(r_k\)`, tx`階数 \(r_k\)`) }, { c: 'c2', label: T(tx`drops \(r_{k-1}-r_k\)`, tx`落差 \(r_{k-1}-r_k\)`) }, { c: 'hl', kind: 'dot', label: T(tx`a basis of \(\ker(A-\lambda I)^k\)`, tx`\(\ker(A-\lambda I)^k\) の基底`) }]);

      const evs = jt.map((e) => `${e.lam}\\,(\\times${e.alg})`).join(',\\ ');
      ctx.readout([
        { k: T('eigenvalues', '固有値'), v: tx`\(${evs}\)` },
        { k: T(tx`ranks \(r_0,\dots,r_6\)`, tx`階数 \(r_0,\dots,r_6\)`), v: tx`\(${r.join(',')}\)` },
        { k: T(tx`blocks for \(\lambda=${lam}\)`, tx`\(\lambda=${lam}\) の細胞`), v: blocks.length ? tx`\((${blocks.join(',')})\)` : T('none', 'なし'), tone: 'key' },
        { k: T('geometric multiplicity', '幾何的重複度'), v: tx`\(6-r_1=${n - r[1]}\)` },
        { k: tx`\(\dim\ker(${AI})${k === 1 ? '' : `^{${k}}`}\)`, v: tx`\(${kerK}\)` },
        { k: T('Jordan form', 'ジョルダン標準形'), v: tx`\(${jordanTeX(jd)}\)`, tone: 'good' },
        { k: T('minimal polynomial', '最小多項式'), v: tx`\(${factorsTeX(minFactors(jd))}\)` },
      ], blocks.length
        ? T(`The drops ${d.filter((x) => x > 0).join(', ')} say how many blocks reach lengths 1, 2, 3, ...; reading the diagram by rows gives the block sizes ${blocks.join(', ')}. No entry of A is needed beyond these ranks: similar matrices have the same ranks, so the ranks decide the Jordan form.`, `落差 ${d.filter((x) => x > 0).join('、')} は、長さ 1, 2, 3, ... に届く細胞の数です。点図形を行ごとに読むと細胞の大きさ ${blocks.join('、')} が得られます。必要なのはこれらの階数だけです。相似な行列は同じ階数をもつので、階数がジョルダン標準形を決めます。`)
        : T(tx`Choose a diagonal value with the \(\lambda\) control to see its blocks.`, tx`\(\lambda\) の設定で対角の値を選ぶと、その細胞が見えます。`));
    },
  };

  /* ================= 2. A Jordan chain in space (3D) ================= */
  const CUBE_C = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
  const CUBE_E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const CUBE_Q = [[0, 2, 3, 1], [4, 5, 7, 6], [0, 1, 5, 4], [2, 6, 7, 3], [0, 4, 6, 2], [1, 3, 7, 5]];
  const GTONE = ['hl', 'c2', 'c4', 'muted'];
  const STRUCT_TEX = ['J_3', 'J_2\\oplus J_1', 'J_1\\oplus J_1\\oplus J_1'];
  const IMG_WORD = [['a solid', '立体'], ['a parallelogram', '平行四辺形'], ['a segment', '線分'], ['the origin', '原点']];
  const r1 = (x) => Math.round(x * 10) / 10;
  const vecTeX = (c) => `(${c.map((x) => String(r1(x) + 0)).join(',\\ ')})`;
  const cornersK = (blk, k) => CUBE_C.map((c) => toSpace(applyNk(blk, c, k)));
  const lerp3 = (a, b, s) => a.map((p, i) => p.map((x, j) => x + s * (b[i][j] - x)));

  // the shift register: x, Nx, N^2x, N^3x as bars of chain coordinates, with handles on x
  function drawShift(ctx, host, cur) {
    host.replaceChildren();
    const { blk, c } = cur, f = L.fig(host, { x: [0, 13.4], y: [-2.35, 2.2], axes: false, aspect: 0.62, maxH: 420 });
    const X = (g) => 1.75 + g * 3.3, bx = (g, i) => X(g) + (i - 1) * 0.86;
    f.hline(0, { c: 'muted', w: 1 });
    const vs = [0, 1, 2, 3].map((g) => applyNk(blk, c, g));
    vs.forEach((w, g) => {
      w.forEach((y, i) => { if (Math.abs(y) > 1e-9) f.rect(bx(g, i) - 0.3, Math.min(0, y), 0.6, Math.abs(y), { c: GTONE[g], fill: GTONE[g], fo: 0.55, w: 1.2 }); });
      [0, 1, 2].forEach((i) => f.text(bx(g, i), -2.0, tx`\(v_${i + 1}\)`, { small: true, c: 'muted', dy: 4 }));
      f.text(X(g), 1.95, [tx`\(x\)`, tx`\(Nx\)`, tx`\(N^2x\)`, tx`\(N^3x\)`][g], { c: g === 3 ? 'muted' : GTONE[g], dy: 4 });
      if (g < 3) {
        f.arrow([X(g) + 1.25, 1.95], [X(g + 1) - 1.25, 1.95], { c: 'ink', w: 1.3 });
        // each coordinate slides one slot toward v_1
        w.forEach((y, i) => {
          const tgt = blk === 0 ? i - 1 : blk === 1 && i === 1 ? 0 : -1;
          if (tgt >= 0 && Math.abs(y) > 1e-9) f.line([[bx(g, i) + 0.3, y], [bx(g + 1, tgt) - 0.3, y]], { c: GTONE[g], w: 1.1, dash: '3 3', op: 0.8 });
        });
      }
    });
    [0, 1, 2].forEach((i) => f.handle(bx(0, i), c[i], { c: 'hl', axis: 'y', label: T(`coordinate ${i + 1} of x`, `x の第 ${i + 1} 座標`), bounds: [0, 13.4, -1.5, 1.5], onDrag: (x, y) => ctx.set('c' + (i + 1), clamp(r1(y), -1.5, 1.5)) }));
  }

  // a cavalier projection of the scene when there is no 3D
  function drawFlat(ctx, st) {
    const cur = st.cur, { blk, c, k } = cur;
    st.v3.replaceChildren();
    const pr = (p) => [p[0] + 0.5 * p[1], p[2] + 0.36 * p[1]];
    const f = L.fig(st.v3, { x: [-3.2, 4.0], y: [-3.0, 3.8], equal: true, axes: false, maxH: 440 });
    const v1 = CHAIN[0], v2 = CHAIN[1], v3 = CHAIN[2];
    if (blk < 2) {
      const a = blk === 0 ? v2 : v3, Q = [[-1.6, -1.6], [1.6, -1.6], [1.6, 1.6], [-1.6, 1.6]].map(([s, t]) => pr(v1.map((x, j) => s * x + t * a[j])));
      f.poly(Q, { c: 'c3', fill: 'c3', fo: 0.12, w: 0.8 });
    }
    if (blk < 2) f.seg(pr(v1.map((x) => -2.2 * x)), pr(v1.map((x) => 2.2 * x)), { c: 'c3', w: 2.6 });
    const P = cornersK(blk, k).map(pr);
    for (const [a, b] of CUBE_E) f.seg(P[a], P[b], { c: 'c1', w: 1.6 });
    [v1, v2, v3].forEach((w, i) => { f.arrow([0, 0], pr(w), { c: 'muted', w: 1.2 }); f.text(...pr(w), tx`\(v_${i + 1}\)`, { c: 'muted', dx: 6, dy: -4, small: true, anchor: 'start' }); });
    [0, 1, 2].forEach((g) => { const p = toSpace(applyNk(blk, c, g)); if (Math.hypot(...p) > 1e-6) f.arrow([0, 0], pr(p), { c: GTONE[g], w: g ? 2.4 : 3 }); });
    L.setText(st.cap1, T(tx`The chain drawn in an oblique projection (the 3D view is not available here). Blue: the image of the unit cell under \(N^{${k}}\).${blk < 2 ? tx` Teal: \(\ker N\) and the plane of the chain.` : ''} Drag the bars on the right to move \(x\).`, tx`斜投影で描いた鎖です（ここでは 3D 表示が使えません）。青は単位胞の \(N^{${k}}\) による像です。${blk < 2 ? tx`青緑は \(\ker N\) と鎖の平面です。` : ''}右の棒をドラッグすると \(x\) が動きます。`));
  }

  // a camera along direction dir, set back and centered so that the points fill the given share of the frame (on a phone the frame is taller)
  function fitView(pts, dir, fov, aspect, fill = 0.86) {
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); };
    const n = unit(dir), r = unit(cross([0, 0, 1], n)), u = cross(n, r), asp = window.innerWidth <= 600 ? Math.max(aspect, 0.8) : aspect, ty = Math.tan(fov * Math.PI / 360), txx = ty / asp;
    let c = [0, 1, 2].map((i) => pts.reduce((s, p) => s + p[i], 0) / pts.length), d = 3 * Math.max(...pts.map((p) => Math.hypot(...p.map((x, i) => x - c[i]))), 1e-3);
    for (let k = 0; k < 60; k++) {
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (const p of pts) { const q = p.map((x, i) => x - c[i]), z = Math.max(0.05 * d, d - dot(q, n)), X = dot(q, r) / (z * txx), Y = dot(q, u) / (z * ty); x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
      const cx = (x0 + x1) / 2 * d * txx, cy = (y0 + y1) / 2 * d * ty; c = c.map((x, i) => x + 0.8 * (r[i] * cx + u[i] * cy));
      d *= 1 + 0.8 * (Math.max(x1 - x0, y1 - y0) / 2 / fill - 1);
    }
    return { camera: c.map((x, i) => x + n[i] * d), target: c };
  }
  D['cnf-chain'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const blk = clamp(Math.round(v.blk), 0, 2), k = clamp(Math.round(v.k), 0, 3), c = [v.c1, v.c2, v.c3].map((x) => clamp(x, -1.5, 1.5));
      const ranks = [0, 1, 2, 3].map((j) => rank(mpow(nilChain(blk), j))), h = height(blk, c), prev = st.cur;
      st.cur = { blk, k, c, ranks, h, kPrev: prev ? prev.k : k, blkPrev: prev ? prev.blk : blk };
      const Nx = applyN(blk, c), N2x = applyNk(blk, c, 2), imgDim = ranks[k];
      L.setText(st.cap1, T(tx`The nilpotent part \(N=A-\lambda I\) of \(A=${STRUCT_TEX[blk].replace(/J_(\d)/g, 'J_$1(\\lambda)')}\), in the chain basis \(v_1,v_2,v_3\) (gray). Gold is \(x\), orange \(Nx\), violet \(N^2x\). Teal: ${blk === 0 ? tx`the eigenvector line \(\ker N\) and the plane \(\ker N^2\)` : blk === 1 ? tx`the plane \(\ker N\) and the line \(\operatorname{im}N\)` : tx`nothing, since \(N=0\) and every vector is an eigenvector`}. Blue: the unit cell spanned by the chain, and its image under \(N^{${k}}\), ${IMG_WORD[3 - imgDim][0]}. Drag the gold handle to move \(x\); drag elsewhere to turn the view.`, tx`\(A=${STRUCT_TEX[blk].replace(/J_(\d)/g, 'J_$1(\\lambda)')}\) の冪零部分 \(N=A-\lambda I\) を、鎖の基底 \(v_1,v_2,v_3\)（灰色）で描いています。金色が \(x\)、オレンジが \(Nx\)、紫が \(N^2x\) です。青緑は${blk === 0 ? tx`固有ベクトルの直線 \(\ker N\) と平面 \(\ker N^2\)` : blk === 1 ? tx`平面 \(\ker N\) と直線 \(\operatorname{im}N\)` : tx`ありません。\(N=0\) で、すべてのベクトルが固有ベクトルだからです`}。青は鎖が張る単位胞と、その \(N^{${k}}\) による像（${IMG_WORD[3 - imgDim][1]}）です。金色のハンドルをドラッグすると \(x\) が動き、それ以外の場所をドラッグすると視点が回ります。`));
      L.setText(st.cap2, T(tx`In chain coordinates \(N\) is a shift: each coordinate of \(x\) slides one place toward \(v_1\) (dashed), and the one at \(v_1\) falls off. ${blk === 0 ? tx`So \(N(c_1,c_2,c_3)=(c_2,c_3,0)\) and \(N^3=0\).` : blk === 1 ? tx`With blocks of sizes 2 and 1 only \(c_2\) moves: \(N(c_1,c_2,c_3)=(c_2,0,0)\), and \(N^2=0\).` : tx`With three blocks of size 1 nothing moves on: \(N=0\).`} Drag the gold bars to set \(x\).`, tx`鎖の座標では \(N\) はずらしです。\(x\) の各座標は一つずつ \(v_1\) の側へずれ（破線）、\(v_1\) にあった座標は消えます。${blk === 0 ? tx`したがって \(N(c_1,c_2,c_3)=(c_2,c_3,0)\) で、\(N^3=0\) です。` : blk === 1 ? tx`大きさ 2 と 1 の細胞では動くのは \(c_2\) だけで、\(N(c_1,c_2,c_3)=(c_2,0,0)\)、\(N^2=0\) です。` : tx`大きさ 1 の細胞が三つなら何も動かず、\(N=0\) です。`}金色の棒をドラッグすると \(x\) を決められます。`));
      drawShift(ctx, st.g2, st.cur);
      st.leg.replaceChildren();
      L.legend(st.leg, [{ c: 'hl', label: tx`\(x\)` }, { c: 'c2', label: tx`\(Nx\)` }, { c: 'c4', label: tx`\(N^2x\)` }, { c: 'c3', kind: 'fill', label: T(tx`\(\ker N\), \(\ker N^2\)`, tx`\(\ker N\)、\(\ker N^2\)`) }, { c: 'c1', kind: 'fill', label: T(tx`unit cell under \(N^k\)`, tx`単位胞の \(N^k\) による像`) }]);
      ctx.readout([
        { k: T('structure', '構造'), v: tx`\(A=${STRUCT_TEX[blk].replace(/J_(\d)/g, 'J_$1(\\lambda)')}\)` },
        { k: tx`\(x\)`, v: tx`\(${vecTeX(c)}\)` },
        { k: tx`\(Nx\)`, v: tx`\(${vecTeX(Nx)}\)` },
        { k: tx`\(N^2x\)`, v: tx`\(${vecTeX(N2x)}\)` },
        { k: T(tx`height of \(x\)`, tx`\(x\) の高さ`), v: h === 0 ? tx`\(0\ (x=0)\)` : tx`\(${h}\)`, tone: 'key' },
        { k: T(tx`\(\dim\ker N^k\), \(k=0..3\)`, tx`\(\dim\ker N^k\)、\(k=0..3\)`), v: tx`\(${ranks.map((r) => 3 - r).join(',')}\)` },
        { k: tx`\(\operatorname{rank}N^{${k}}\)`, v: tx`\(${imgDim}\)`, tone: 'good' },
      ], h === 0 ? T('x is the zero vector.', 'x は零ベクトルです。')
        : T(tx`\(N^{${h}}x=0\) but \(N^{${h - 1}}x\neq0\), so \(x\) has height ${h}: the vectors \(${['', 'x', 'x,\\ Nx', 'x,\\ Nx,\\ N^2x'][h]}\) are independent and form a chain of length ${h} ending in an eigenvector. Every \(\lambda\) gives the same picture, because only \(N=A-\lambda I\) enters.`, tx`\(N^{${h}}x=0\) ですが \(N^{${h - 1}}x\neq0\) なので、\(x\) の高さは ${h} です。\(${['', 'x', 'x,\\ Nx', 'x,\\ Nx,\\ N^2x'][h]}\) は一次独立で、固有ベクトルで終わる長さ ${h} の鎖をなします。関わるのは \(N=A-\lambda I\) だけなので、どの \(\lambda\) でも同じ図になります。`));

      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.8, maxH: 520, ...fitView([...[-1, 1].flatMap((s) => [-1, 1].flatMap((t) => [1, 2].map((q) => CHAIN[0].map((x, j) => 1.35 * (s * x + t * CHAIN[q][j]))))), [1.2, -1, 1.82]], [-0.34, -1, 0.56], 28, 0.8, 0.84), fov: 28,
        label: T('The Jordan chain in 3D. Drag to turn the view; drag the gold handle to move x.', '3D のジョルダン鎖。ドラッグで視点が回り、金色のハンドルをドラッグすると x が動きます。'),
        init(S) {
          st.flat = false; const THREE = S.THREE;
          S.floor({ size: 5, n: 10, z: -2 });
          st.chainArrows = CHAIN.map((w) => S.arrow([0, 0, 0], w, { c: 'muted', r: 0.022 }));
          st.chainLabs = CHAIN.map((w, i) => S.label(tx`\(v_${i + 1}\)`, w.map((x, j) => x * (i ? 1.16 : 1) + (i ? 0 : [0.05, 0, -0.42][j])), { small: true, c: 'muted', align: 'middle', to: w }));
          st.line = S.tube([[0, 0, -1], [0, 0, 1]], { r: 0.03, c: 'c3' });
          st.sheet = S.surface((u, w) => [u, w, 0], { u: [-1, 1], v: [-1, 1], nu: 2, nv: 2, c: 'c3', opacity: 0.2 });
          st.lineLab = S.label('', [0, 0, 0], { small: true, c: 'c3', align: 'middle', to: [0, 0, 0] });
          st.sheetLab = S.label('', [0, 0, 0], { small: true, c: 'c3', align: 'middle', to: [0, 0, 0] });
          const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(36 * 3), 3));
          st.cell = new THREE.Mesh(geo, S.mat('c1', { opacity: 0.3 })); st.cell.castShadow = false; S.add(st.cell);
          st.cellEdges = S.lines(CUBE_E.map(() => [[0, 0, 0], [0, 0, 0]]), { c: 'c1', opacity: 0.95, w: 1.8 });
          st.arr = [0, 1, 2].map((g) => S.arrow([0, 0, 0], [0, 0, 1], { c: GTONE[g], r: g ? 0.035 : 0.045 }));
          st.arrLab = [0, 1, 2].map((g) => S.label([tx`\(x\)`, tx`\(Nx\)`, tx`\(N^2x\)`][g], [0, 0, 0], { c: GTONE[g], align: 'middle', to: [0, 0, 0] }));
          st.hdl = S.handle(toSpace(c), { c: 'hl', r: 0.09, facing: true, onDrag: (q) => {
            const cc = toChain([q.x, q.y, q.z]).map((x) => clamp(r1(x), -1.5, 1.5));
            ctx.set('c1', cc[0], true); ctx.set('c2', cc[1], true); ctx.set('c3', cc[2]);
            return toSpace(cc);
          } });
          st.shown = null;
          S.fitStage();
        },
        update(S) {
          const cu = st.cur, { blk } = cu, THREE = S.THREE;
          const setCell = (P) => {
            const pos = st.cell.geometry.attributes.position; let t = 0;
            for (const q of CUBE_Q) for (const i of [q[0], q[1], q[2], q[0], q[2], q[3]]) pos.setXYZ(t++, P[i][0], P[i][1], P[i][2]);
            pos.needsUpdate = true; st.cell.geometry.computeVertexNormals(); st.cell.geometry.computeBoundingSphere();
            st.cellEdges.update(CUBE_E.map(([a, b]) => [P[a], P[b]]));
          };
          // subspaces
          const v1 = CHAIN[0], other = blk === 0 ? CHAIN[1] : CHAIN[2];
          st.line.visible = blk < 2; st.sheet.visible = blk < 2; st.lineLab.show(blk < 2); st.sheetLab.show(blk < 2);
          if (blk < 2) {
            st.line.update([v1.map((x) => -1.7 * x), v1.map((x) => 1.7 * x)]);
            st.sheet.update((u, w) => v1.map((x, j) => 1.35 * (u * x + w * other[j])));
            st.lineLab.point(v1.map((x) => -1.5 * x)).set(v1.map((x, j) => -1.5 * x + [0, 0, -0.5][j]), blk === 0 ? tx`\(\ker N\)` : tx`\(\operatorname{im}N\)`);
            st.sheetLab.point(v1.map((x, j) => 1.35 * (0.86 * x + 0.86 * other[j]))).set(v1.map((x, j) => 1.35 * (0.9 * x + other[j]) + [0, 0, blk ? 0.16 : 0.42][j]), blk === 0 ? tx`\(\ker N^2\)` : tx`\(\ker N\)`);
          }
          // the vectors of the chain through x
          [0, 1, 2].forEach((g) => {
            const p = toSpace(applyNk(blk, cu.c, g)), on = Math.hypot(...p) > 1e-6;
            st.arr[g].set([0, 0, 0], p); st.arr[g].visible = on; const l = Math.hypot(...p) || 1; st.arrLab[g].point(p).set(p.map((x, j) => x + (x / l) * 0.12 + [0, 0, 0.2][j])); st.arrLab[g].show(on);
          });
          st.hdl.at(toSpace(cu.c));
          // the unit cell under N^k, tweened from the last power shown
          const key = blk + ':' + cu.k, P1 = cornersK(blk, cu.k);
          if (!st.shown || S.reduced() || st.shown.blk !== blk) { setCell(P1); st.shown = { key, P: P1, blk }; S.invalidate(); return; }
          if (st.shown.key !== key) {
            const P0 = st.shown.P, t0 = performance.now(); st.shown = { key, P: P1, blk };
            S.animate(() => { const s = Math.min(1, (performance.now() - t0) / 700), e = s < 0.5 ? 2 * s * s : 1 - (-2 * s + 2) ** 2 / 2; setCell(lerp3(P0, P1, e)); return s < 1; });
          }
          S.invalidate();
        },
        fallback() { st.flat = true; drawFlat(ctx, st); },
      });
      if (st.flat) drawFlat(ctx, st);
    },
  };

  /* ================= 3. Cayley-Hamilton, the minimal polynomial and the rational canonical form ================= */
  const POLY_TEX = ['\\chi', 'm', 'm/(t-\\lambda_1)'];
  const STEP = 0.8;
  function hornerFrame(st, j) {
    const { H, d, Mx, vmax, mxName, pTeX } = st.h3, n = Mx.length, Hj = H[j];
    st.hm.replaceChildren();
    const cs = 9, f = L.stage(st.hm, { w: n * cs + 30, h: n * cs + 15, maxH: Math.min(260, 60 + 30 * n) });
    f.text(15 + (n * cs) / 2, n * cs + 9, j < d ? tx`\(H_{${j}}\)` : tx`\(H_{${d}}=${pTeX}(${mxName})\)`, { dy: 4, small: true, c: j === d ? 'hl' : 'ink' });
    const sc = Math.log1p(vmax) || 1;
    drawMatrix(f, Hj, 15, n * cs + 2, cs, { tone: (i, k, x) => (x > 0 ? 'pos' : x < 0 ? 'neg' : null), fo: (i, k, x) => 0.12 + 0.62 * Math.log1p(Math.abs(x)) / sc });
    st.hb.replaceChildren();
    const sizes = H.map((Mk) => Math.log10(1 + Math.max(...Mk.flat().map(Math.abs)))), ymax = Math.max(0.5, ...sizes) * 1.24;
    const g = L.fig(st.hb, { x: [-0.6, d + 0.6], y: [0, ymax], aspect: 0.7, maxH: 300, xlabel: tx`\(j\)`, ylabel: tx`\(\log_{10}(1+\max|h_{ik}|)\)`, ticksX: L.seq(d + 1, (i) => [i, String(i)]) });
    sizes.forEach((s, i) => {
      if (i > j) { g.rect(i - 0.32, 0, 0.64, s, { c: 'muted', fill: 'muted', fo: 0.08, w: 0.6, dash: '3 2' }); return; }
      const tone = i === j ? 'hl' : 'c1';
      if (s > 1e-9) g.rect(i - 0.32, 0, 0.64, s, { c: tone, fill: tone, fo: i === j ? 0.6 : 0.35, w: 1 });
    });
    if (j === d) g.text(d, sizes[d], sizes[d] < 1e-9 ? tx`\(=0\)` : T('not 0', '0 でない'), { c: sizes[d] < 1e-9 ? 'c3' : 'c2', dy: -5, small: true });
  }

  D['cnf-minpoly'] = {
    render(ctx, v) {
      const st = ctx.state; st.anim?.stop();
      const la = clamp(Math.round(v.la), 0, 3), pa = clamp(Math.round(v.pa), 0, PARTS_A.length - 1), lb = clamp(Math.round(v.lb), 0, 3), pb = clamp(Math.round(v.pb), 0, PARTS_B.length - 1);
      const on = clamp(Math.round(v.on), 0, 1), pi = clamp(Math.round(v.poly), 0, 2);
      const jd = labData({ la, pa, lb, pb }), lam1 = LAMS[la], n = jd.reduce((s, e) => s + e.blocks.reduce((a, b) => a + b, 0), 0);
      const chiF = charFactors(jd), mF = minFactors(jd), divF = mF.map(([l, e]) => [l, l === lam1 ? e - 1 : e]);
      const pF = [chiF, mF, divF][pi], p = fromFactors(pF), d = p.length - 1;
      const J = jordanMatrix(jd), R = rcf(jd), Mx = on ? R : J, mxName = on ? 'R' : 'J', invs = invariantFactors(jd);
      const H = horner(p, Mx), vmax = Math.max(1, ...H.flatMap((Mk) => Mk.flat().map(Math.abs))), zero = isZero(H[d]);
      const pTeX = ['\\chi', 'm', 'q'][pi];
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const cap1 = L.h('p', 'lab-cap', c1), g1 = L.h('div', '', c1), cap2 = L.h('p', 'lab-cap', c2), g2 = L.h('div', '', c2);
      const row2 = L.h('div', 'lab-row', ctx.host), c3 = L.h('div', 'lab-col', row2), c4 = L.h('div', 'lab-col', row2);
      const cap3 = L.h('p', 'lab-cap', c3); st.hm = L.h('div', '', c3); const cap4 = L.h('p', 'lab-cap', c4); st.hb = L.h('div', '', c4);
      const leg = L.h('div', '', ctx.host);

      // the two polynomials, each scaled to peak 1 on the window
      const lams = jd.map((e) => e.lam), lo = Math.min(...lams) - 1.15, hi = Math.max(...lams) + 1.15;
      const chi = fromFactors(chiF), m = fromFactors(mF);
      const peak = (q) => Math.max(...L.sample(lo, hi, 400, (t) => Math.abs(peval(q, t)))) || 1;
      const sc = peak(chi), sm = peak(m);
      L.setText(cap1, T(tx`The characteristic polynomial \(\chi\) (blue) and the minimal polynomial \(m\) (orange), each scaled to peak 1 on this window. They have the same roots, the eigenvalues. At \(\lambda\) the exponent in \(\chi\) is the total size of the blocks for \(\lambda\), in \(m\) the size of the largest one; a higher exponent makes the graph flatter at the root.`, tx`特性多項式 \(\chi\)（青）と最小多項式 \(m\)（オレンジ）です。どちらもこの範囲で最大値が 1 になるよう縮めています。根はどちらも固有値です。\(\lambda\) での指数は、\(\chi\) では \(\lambda\) の細胞の大きさの合計、\(m\) では最大の細胞の大きさです。指数が高いほどグラフは根の近くで平らになります。`));
      const f = L.fig(g1, { x: [lo, hi], y: [-1.35, 1.4], aspect: 0.62, maxH: 330, xlabel: tx`\(t\)`, ticksY: [[-1, '−1'], [0, '0'], [1, '1']] });
      f.hline(0, { c: 'muted', w: 1 });
      jd.forEach((e, i) => {
        f.seg([e.lam, -1.04], [e.lam, 1.06], { c: 'muted', w: 0.8, dash: '3 3' });
        f.text(e.lam, 1.24, tx`\(${facTeX(e.lam, chiF[i][1])}\)`, { c: 'c1', small: true, dy: 9 });
        f.text(e.lam, -1.2, tx`\(${facTeX(e.lam, mF[i][1])}\)`, { c: 'c2', small: true, dy: 9 });
      });
      f.line(L.sample(lo, hi, 300, (t) => [t, peval(chi, t) / sc]), { c: 'c1', w: 2.4 });
      f.line(L.sample(lo, hi, 300, (t) => [t, peval(m, t) / sm]), { c: 'c2', w: 2.2, dash: chiF.every((x, i) => x[1] === mF[i][1]) ? '7 5' : false });
      jd.forEach((e) => f.dot(e.lam, 0, { c: 'ink', r: 4 }));

      // J and R side by side, with their blocks outlined
      L.setText(cap2, T(tx`Two normal forms of the same matrix. \(J\) has one Jordan block per chain; \(R\), the rational canonical form, has one companion block per invariant factor \(d_1\mid d_2\mid\cdots\), built from the \(i\)-th largest block of every eigenvalue, with the last one \(=m\). ${invs.length === 1 ? tx`Here there is one: \(m=\chi\), so \(R\) is the companion matrix \(C(\chi)\) and the matrix is cyclic.` : tx`Here there are ${invs.length}, so \(m\neq\chi\) and no single companion matrix \(C(\chi)\) is similar to \(J\).`}`, tx`同じ行列の二つの標準形です。\(J\) は鎖ごとに一つのジョルダン細胞をもち、\(R\)（有理標準形）は不変因子 \(d_1\mid d_2\mid\cdots\) ごとに一つのコンパニオン行列のブロックをもちます。不変因子は各固有値の \(i\) 番目に大きい細胞から作られ、最後のものが \(m\) です。${invs.length === 1 ? tx`ここでは一つだけで \(m=\chi\) なので、\(R\) はコンパニオン行列 \(C(\chi)\) そのもので、行列は巡回的です。` : tx`ここでは ${invs.length} 個あるので \(m\neq\chi\) で、\(J\) と相似な単独のコンパニオン行列 \(C(\chi)\) はありません。`}`));
      const cs = 9, gap = 12, fs = L.stage(g2, { w: 2 * n * cs + gap + 4, h: n * cs + 13, maxH: Math.min(330, 60 + 40 * n) });
      const yT = n * cs + 2;
      fs.text(2 + (n * cs) / 2, yT + 6, tx`\(J\)`, { dy: 4, small: true });
      fs.text(2 + n * cs + gap + (n * cs) / 2, yT + 6, tx`\(R\)`, { dy: 4, small: true });
      drawMatrix(fs, J, 2, yT, cs, { tone: (i, k, x) => (x !== 0 ? 'c1' : null), fo: () => 0.12 });
      drawMatrix(fs, R, 2 + n * cs + gap, yT, cs, { tone: (i, k, x) => (x !== 0 ? 'c2' : null), fo: () => 0.12 });
      let o = 0;
      jd.forEach((e) => e.blocks.forEach((b) => { fs.rect(2 + o * cs, yT - (o + b) * cs, b * cs, b * cs, { c: 'c1', w: 1.6 }); o += b; }));
      o = 0;
      invs.forEach((fsx) => { const b = fsx.reduce((s, x) => s + x[1], 0); fs.rect(2 + n * cs + gap + o * cs, yT - (o + b) * cs, b * cs, b * cs, { c: 'c2', w: 1.6 }); o += b; });

      // Horner evaluation of p at J or R, animated
      L.setText(cap3, T(tx`Horner's rule evaluates \(${pTeX}(${mxName})\) one coefficient at a time: \(H_0=I\), \(H_j=H_{j-1}${mxName}+c_jI\), where \(${pTeX}(t)=${factorsTeX(pF)}\)${d ? tx` has coefficients \(1,c_1,\dots,c_{${d}}\)` : ''}. Warm cells are positive, cool negative. ${zero ? tx`The last step is the zero matrix.` : tx`The last step is not zero: this polynomial is too small to kill the matrix.`}`, tx`ホーナー法では \(${pTeX}(${mxName})\) を係数一つずつ計算します。\(H_0=I\)、\(H_j=H_{j-1}${mxName}+c_jI\) で、${d ? tx`\(${pTeX}(t)=${factorsTeX(pF)}\) の係数を \(1,c_1,\dots,c_{${d}}\) とします。` : tx`ここでは \(${pTeX}(t)=1\) です。`}暖色のセルは正、寒色のセルは負です。${zero ? tx`最後の段は零行列になります。` : tx`最後の段は零になりません。この多項式は行列を消すには小さすぎます。`}`));
      L.setText(cap4, T(tx`The size of each step \(H_j\). Cayley-Hamilton says \(\chi(A)=0\) for every square matrix; the minimal polynomial is the monic polynomial of least degree with \(m(A)=0\), and it divides every polynomial that kills \(A\).`, tx`各段 \(H_j\) の大きさです。ケイリー・ハミルトンの定理によれば、どの正方行列でも \(\chi(A)=0\) です。最小多項式は \(m(A)=0\) となる最小次数のモニック多項式で、\(A\) を消すすべての多項式を割り切ります。`));
      st.h3 = { H, d, Mx, vmax, mxName, pTeX };
      st.j = -1;
      st.anim = L.animator(c3, (dt, t, lab) => {
        const j = Math.min(d, Math.floor(t / STEP));
        if (j !== st.j) { st.j = j; hornerFrame(st, j); }
        if (lab) L.setText(lab, tx`\(j=${j}\)`);
        return t < (d + 1) * STEP;
      }, { initialT: 1e6, once: true, playLabel: T('Run Horner', 'ホーナー法を実行') });
      L.legend(leg, [{ c: 'c1', label: T(tx`\(\chi\), Jordan blocks`, tx`\(\chi\)、ジョルダン細胞`) }, { c: 'c2', label: T(tx`\(m\), companion blocks`, tx`\(m\)、コンパニオン行列のブロック`) }, { c: 'hl', kind: 'fill', label: T(tx`current step \(H_j\)`, tx`現在の段 \(H_j\)`) }]);

      const kd = krylovDims(J);
      ctx.readout([
        { k: T('Jordan form', 'ジョルダン標準形'), v: tx`\(${jordanTeX(jd)}\)` },
        { k: tx`\(\chi(t)\)`, v: tx`\(${factorsTeX(chiF)}\)` },
        { k: tx`\(m(t)\)`, v: tx`\(${factorsTeX(mF)}\)`, tone: 'key' },
        { k: T('invariant factors', '不変因子'), v: tx`\(${invs.map(factorsTeX).join(',\\ ')}\)` },
        { k: tx`\(\dim\operatorname{span}\{I,A,A^2,\dots\}\)`, v: tx`\(${kd[n]}=\deg m\)` },
        { k: tx`\(${pTeX}(${mxName})\)`, v: zero ? tx`\(0\)` : T(tx`\(\neq0\), largest entry \(${Math.max(...H[d].flat().map(Math.abs))}\)`, tx`\(\neq0\)、最大の成分 \(${Math.max(...H[d].flat().map(Math.abs))}\)`), tone: zero ? 'good' : 'warn' },
      ], pi === 2
        ? T(tx`Lowering the exponent of \((t-\lambda_1)\) by one leaves a polynomial that does not vanish on the largest block for \(\lambda_1=${lam1}\): on a block \(J_k(\lambda)\), \((t-\lambda)^e\) is zero exactly when \(e\ge k\).`, tx`\((t-\lambda_1)\) の指数を一つ下げると、\(\lambda_1=${lam1}\) の最大の細胞の上で消えない多項式になります。細胞 \(J_k(\lambda)\) の上で \((t-\lambda)^e\) が零になるのは、ちょうど \(e\ge k\) のときです。`)
        : T(tx`On a block \(J_k(\lambda)\) the factor \((t-\lambda)^e\) vanishes exactly when \(e\ge k\), so \(p(A)=0\) exactly when each eigenvalue's exponent reaches its largest block. That is why \(m\) uses the largest blocks and divides \(\chi\).`, tx`細胞 \(J_k(\lambda)\) の上で因子 \((t-\lambda)^e\) が消えるのは、ちょうど \(e\ge k\) のときです。したがって \(p(A)=0\) となるのは、各固有値の指数が最大の細胞の大きさに達しているときに限ります。これが \(m\) が最大の細胞を使い、\(\chi\) を割り切る理由です。`));
    },
  };
})();
