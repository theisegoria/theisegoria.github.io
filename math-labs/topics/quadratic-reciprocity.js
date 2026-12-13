'use strict';
(() => {
  const L = window.Lab, T = L.T, D = (window.LabDefs = window.LabDefs || {}), tx = String.raw;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------------- models (no DOM) ----------------
   * 1. Legendre symbols of odd primes three ways: Euler's criterion a^((p-1)/2) mod p, a brute-force search for a square
   *    root, and Gauss's lemma (the number mu of the residues of a, 2a, ..., ((p-1)/2)a that exceed p/2).
   * 2. Eisenstein's lattice count: the points (x, y) with 1 <= x <= (p-1)/2, 1 <= y <= (q-1)/2 split by the diagonal
   *    y = qx/p into S1 = sum floor(qx/p) below it and S2 = sum floor(py/q) above it, S1 + S2 = ((p-1)/2)((q-1)/2), and
   *    Eisenstein's lemma (q/p) = (-1)^S1, (p/q) = (-1)^S2.
   * 3. Zagier's involution on S(p) = {(x, y, z) in N^3 : x^2 + 4yz = p} for a prime p = 1 mod 4, its unique fixed point
   *    (1, 1, (p-1)/4), the swap (x, y, z) -> (x, z, y), and the path that alternates the swap and Zagier's map from that
   *    fixed point to a fixed point of the swap, where p = x^2 + (2y)^2. Windmills: a central x by x square with four
   *    y by z rectangles in a pinwheel, area x^2 + 4yz; Zagier's map keeps the set of unit cells and changes the square
   *    (in its middle case the pinwheel turns the other way).
   */
  const isPrime = (n) => { if (n < 2 || n % 1) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
  const PR = []; for (let n = 3; n <= 400; n += 2) if (isPrime(n)) PR.push(n);
  const mod = (a, m) => ((a % m) + m) % m;
  const powmod = (b, e, m) => { let r = 1; b = mod(b, m); while (e > 0) { if (e & 1) r = (r * b) % m; b = (b * b) % m; e = Math.floor(e / 2); } return r; };
  const euler = (a, p) => { const r = powmod(a, (p - 1) / 2, p); return r === 0 ? 0 : r === 1 ? 1 : r === p - 1 ? -1 : NaN; };
  const eulerPow = (a, p) => powmod(a, (p - 1) / 2, p);
  const legendreBrute = (a, p) => { a = mod(a, p); if (!a) return 0; for (let x = 1; x <= (p - 1) / 2; x++) if ((x * x) % p === a) return 1; return -1; };
  const gauss = (a, p) => { const h = (p - 1) / 2, res = []; let mu = 0; for (let k = 1; k <= h; k++) { const r = mod(k * a, p); res.push(r); if (r > p / 2) mu++; } return { res, mu, h }; };
  const recipSign = (p, q) => ((((p - 1) / 2) * ((q - 1) / 2)) % 2 ? -1 : 1);
  const eisenstein = (p, q) => {
    const hp = (p - 1) / 2, hq = (q - 1) / 2, col = [], row = [];
    let S1 = 0, S2 = 0, on = 0;
    for (let x = 1; x <= hp; x++) { const c = Math.floor((q * x) / p); col.push(c); S1 += c; }
    for (let y = 1; y <= hq; y++) { const c = Math.floor((p * y) / q); row.push(c); S2 += c; }
    for (let x = 1; x <= hp; x++) for (let y = 1; y <= hq; y++) if (y * p === q * x) on++;
    return { hp, hq, col, row, S1, S2, on };
  };
  const latticeBelow = (p, q) => { let n = 0; for (let x = 1; x <= (p - 1) / 2; x++) for (let y = 1; y <= (q - 1) / 2; y++) if (y * p < q * x) n++; return n; };
  const twoSquares = (p) => { for (let a = 1; a * a < p; a += 2) { const b2 = p - a * a, b = Math.round(Math.sqrt(b2)); if (b * b === b2) return [a, b]; } return null; };
  const r2 = (n) => { let c = 0; const m = Math.floor(Math.sqrt(n)); for (let a = -m; a <= m; a++) for (let b = -m; b <= m; b++) if (a * a + b * b === n) c++; return c; };
  // Zagier
  const zagCase = ([x, y, z]) => (x < y - z ? 0 : x < 2 * y ? 1 : 2);
  const zag = (v) => { const [x, y, z] = v, c = zagCase(v); return c === 0 ? [x + 2 * z, z, y - x - z] : c === 1 ? [2 * y - x, y, x - y + z] : [x - 2 * y, x - y + z, y]; };
  const swap = ([x, y, z]) => [x, z, y];
  const same3 = (a, b) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
  const triples = (p) => { const S = []; for (let x = 1; x * x < p; x += 2) { const m = p - x * x; if (m % 4) continue; const n = m / 4; for (let y = 1; y <= n; y++) if (n % y === 0) S.push([x, y, n / y]); } return S; };
  // the path: v0 = (1, 1, k); apply the swap, then Zagier's map, alternately, until the next map would fix the point.
  // chi records which way the pinwheel turns, so that Zagier's map keeps the very same cells.
  function zagPath(p) {
    let v = [1, 1, (p - 1) / 4], chi = 1, useSwap = true;
    const pts = [v], ops = [], chis = [1];
    for (let i = 0; i < 4000; i++) {
      const w = useSwap ? swap(v) : zag(v);
      if (same3(w, v)) return { pts, ops, chis, endBy: useSwap ? 'swap' : 'zag' };
      if (useSwap) ops.push({ kind: 'swap' }); else { const c = zagCase(v); ops.push({ kind: 'zag', c }); if (c === 1) chi = -chi; }
      pts.push(w); chis.push(chi); v = w; useSwap = !useSwap;
    }
    return null;
  }
  // windmill rectangles [u0, v0, u1, v1, kind] centred at the origin; kind 0 = square, 1 = arm
  function windmill([x, y, z], chi = 1) {
    const h = x / 2, out = [[-h, -h, h, h, 0]];
    let a = [-h, h], b = [-h + y, h + z];
    for (let k = 0; k < 4; k++) {
      out.push([Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), 1]);
      a = [-a[1], a[0]]; b = [-b[1], b[0]];
    }
    return chi > 0 ? out : out.map(([u0, v0, u1, v1, k]) => [-u1, v0, -u0, v1, k]);
  }
  // unit cells (integer centres) of a windmill with odd x: [i, j, kind]
  function cells(v, chi = 1) {
    const out = [];
    for (const [u0, v0, u1, v1, k] of windmill(v, chi)) for (let i = u0 + 0.5; i < u1; i++) for (let j = v0 + 0.5; j < v1; j++) out.push([Math.round(i), Math.round(j), k]);
    return out;
  }
  const P41 = PR.filter((n) => n % 4 === 1 && n <= 197), TP = PR.filter((n) => n <= 67), EP = PR.filter((n) => n <= 31);

  const M = { isPrime, PR, mod, powmod, euler, eulerPow, legendreBrute, gauss, recipSign, eisenstein, latticeBelow, twoSquares, r2, zagCase, zag, swap, triples, zagPath, windmill, cells, P41, TP, EP };
  (window.LabModels = window.LabModels || {})['quadratic-reciprocity'] = M;

  /* ---------------- shared helpers ---------------- */
  // A slider over odd integers that only ever rests on a prime from the list: move on in the direction of travel.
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
  const nearestIn = (val, list) => list.reduce((b, n) => (Math.abs(n - val) < Math.abs(b - val) ? n : b), list[0]);
  const sg = (s) => (s > 0 ? '+1' : s < 0 ? '-1' : '0');
  const lg = (a, b) => tx`\left(\frac{${a}}{${b}}\right)`;
  const half = (m) => String(m / 2);

  /* ================= 1. the table of Legendre symbols ================= */
  const ORDERS = [TP.slice(), [...TP.filter((n) => n % 4 === 1), ...TP.filter((n) => n % 4 === 3)]];
  const N1 = TP.filter((n) => n % 4 === 1).length;
  const leg = (a, b) => (a === b ? 0 : euler(a, b));
  function gaussFig(host, a, m) {
    if (a === m) {
      const f = L.fig(host, { x: [0, 1], y: [0, 1], aspect: 0.42, maxH: 230, axes: false, grid: false });
      f.text(0.5, 0.5, T(tx`\(${lg(a, m)}=0\): every multiple of \(${a}\) is \(0\) modulo \(${m}\).`, tx`\(${lg(a, m)}=0\)：\(${a}\) の倍数はどれも \(${m}\) を法として \(0\) です。`), { anchor: 'middle' });
      return { mu: 0 };
    }
    const G = gauss(a, m);
    const f = L.fig(host, { x: [0.3, G.h + 0.7], y: [0, m], aspect: 0.5, maxH: 250, xlabel: tx`\(k\)`, ylabel: tx`\(${a}k\bmod ${m}\)`, ...(G.h <= 10 ? { ticksX: Array.from({ length: G.h }, (_, i) => [i + 1, String(i + 1)]) } : {}), ticksY: [[0, '0'], [m / 2, half(m)], [m, String(m)]] });
    f.rect(0.3, m / 2, G.h + 0.4, m / 2, { fill: 'c2', fo: 0.08, nostroke: true, layer: 'under' });
    f.hline(m / 2, { c: 'c2', dash: '5 4', w: 1.3 });
    G.res.forEach((r, k) => f.dot(k + 1, r, { c: r > m / 2 ? 'c2' : 'c1', r: G.h > 20 ? 3.4 : 4.4, layer: 'main' }));
    return G;
  }
  D['qr-legendre-table'] = {
    render(ctx, v) {
      const st = ctx.state;
      const p = snapKey(ctx, st, 'p', v.p, TP), q = snapKey(ctx, st, 'q', v.q, TP);
      const view = clamp(Math.round(v.view), 0, 1), ord = clamp(Math.round(v.order), 0, 1), O = ORDERS[ord], N = O.length;
      ctx.host.replaceChildren();
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.setText(L.h('p', 'lab-cap', c1), view
        ? T(tx`The product \(\left(\frac pq\right)\left(\frac qp\right)\) for the odd primes up to 67. It is \(-1\) (orange) exactly when both primes are \(3\bmod 4\): ordered by residue class, the orange cells fill one block. That block is quadratic reciprocity. Drag the gold handle to choose a pair.`, tx`67 以下の奇素数について、積 \(\left(\frac pq\right)\left(\frac qp\right)\) を示しています。これが \(-1\)（橙）になるのは、両方の素数が \(4\) を法として \(3\) のときちょうどです。剰余類ごとに並べると、橙のセルは一つのブロックを埋めます。このブロックが平方剰余の相互法則です。金色のハンドルをドラッグして組を選んでください。`)
        : T(tx`The Legendre symbol \(\left(\frac pq\right)\) for the odd primes up to 67: row \(p\), column \(q\), blue when \(p\) is a square modulo \(q\) and orange when it is not. The table looks random, yet it is symmetric about the diagonal except where both primes are \(3\bmod 4\) (violet labels), where it is antisymmetric. Drag the gold handle to choose a pair; the dashed cell is its mirror image.`, tx`67 以下の奇素数についてのルジャンドル記号 \(\left(\frac pq\right)\) です。行が \(p\)、列が \(q\) で、\(p\) が \(q\) を法として平方数なら青、そうでなければ橙です。表は不規則に見えますが、対角線について対称で、例外は両方の素数が \(4\) を法として \(3\)（紫のラベル）の場合だけで、そこでは反対称になります。金色のハンドルをドラッグして組を選んでください。破線のセルはその鏡像です。`));
      const g1 = L.h('div', '', c1);
      const top = ord ? 2.2 : 1.2;
      const f = L.fig(g1, { x: [-1.9, N + 0.15], y: [-0.15, N + top], equal: true, axes: false, grid: false, maxH: 560 });
      const cy = (i) => N - 1 - i;
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        const a = O[i], b = O[j], s = view ? leg(a, b) * leg(b, a) : leg(a, b);
        f.rect(j + 0.05, cy(i) + 0.05, 0.9, 0.9, { fill: s > 0 ? 'c1' : s < 0 ? 'c2' : 'muted', fo: s ? 0.8 : 0.2, nostroke: true, layer: 'under' });
      }
      for (let k = 0; k < N; k++) {
        const c = O[k] % 4 === 3 ? 'c4' : 'ink';
        f.text(k + 0.5, N + 0.22, String(O[k]), { anchor: 'middle', small: true, c });
        f.text(-0.2, cy(k) + 0.5, String(O[k]), { anchor: 'end', dy: 4, small: true, c });
      }
      f.text(-0.2, N + 0.22, tx`\(p\,\backslash\,q\)`, { anchor: 'end', small: true });
      if (ord) {
        f.seg([N1, 0], [N1, N], { c: 'ink', w: 1.6 }); f.seg([0, N - N1], [N, N - N1], { c: 'ink', w: 1.6 });
        f.text(N1 / 2, N + 1.25, tx`\(q\equiv1\ (\mathrm{mod}\ 4)\)`, { anchor: 'middle', small: true });
        f.text((N1 + N) / 2, N + 1.25, tx`\(q\equiv3\ (\mathrm{mod}\ 4)\)`, { anchor: 'middle', small: true, c: 'c4' });
      }
      const i0 = O.indexOf(p), j0 = O.indexOf(q);
      if (i0 !== j0) f.rect(i0, cy(j0), 1, 1, { c: 'hl', w: 1.8, dash: '3 2', fill: false, layer: 'main' });
      f.rect(j0, cy(i0), 1, 1, { c: 'hl', w: 2.8, fill: false, layer: 'main' });
      f.handle(j0 + 0.5, cy(i0) + 0.5, { c: 'hl', r: 6, label: T('the selected pair (p, q)', '選んだ組 (p, q)'), bounds: [0.02, N - 0.02, 0.02, N - 0.02], onDrag: (x, y) => {
        const jj = clamp(Math.floor(x), 0, N - 1), ii = clamp(N - 1 - Math.floor(y), 0, N - 1), np = O[ii], nq = O[jj];
        if (np === st.prev_p && nq === st.prev_q) return;
        st.prev_p = np; st.prev_q = nq; ctx.set('p', np, true); ctx.set('q', nq);
      } });

      const capA = L.h('p', 'lab-cap', c2), gA = L.h('div', '', c2), capB = L.h('p', 'lab-cap', c2), gB = L.h('div', '', c2);
      const GA = gaussFig(gA, p, q), GB = gaussFig(gB, q, p);
      const s1 = leg(p, q), s2 = leg(q, p);
      L.setText(capA, T(tx`Gauss's lemma for \(${lg(p, q)}\): the residues of \(${p}k\) modulo \(${q}\) for \(k=1,\dots,${(q - 1) / 2}\). The ${p === q ? '' : `\\(\\mu=${GA.mu}\\) `}points above \(${half(q)}\) are orange, and \(${lg(p, q)}=(-1)^{\mu}\).`, tx`\(${lg(p, q)}\) についてのガウスの補題です。\(k=1,\dots,${(q - 1) / 2}\) に対する \(${p}k\) の \(${q}\) を法とする剰余を描いています。\(${half(q)}\) より上の点${p === q ? '' : ` \\(\\mu=${GA.mu}\\) 個`}は橙で、\(${lg(p, q)}=(-1)^{\mu}\) です。`));
      L.setText(capB, T(tx`The same for \(${lg(q, p)}\): the residues of \(${q}k\) modulo \(${p}\)${p === q ? '' : `, with \\(\\mu=${GB.mu}\\) above \\(${half(p)}\\)`}.`, tx`\(${lg(q, p)}\) についても同じです。\(${q}k\) の \(${p}\) を法とする剰余${p === q ? 'です' : `で、\\(${half(p)}\\) より上に \\(\\mu=${GB.mu}\\) 個あります`}。`));

      L.legend(ctx.host, [{ c: 'c1', kind: 'fill', label: T(tx`\(+1\): a nonzero square (a quadratic residue)`, tx`\(+1\)：0 でない平方数（平方剰余）`) }, { c: 'c2', kind: 'fill', label: T(tx`\(-1\): not a square (a nonresidue)`, tx`\(-1\)：平方数でない（平方非剰余）`) }, { c: 'hl', kind: 'dot', label: T('the selected pair, drag to move', '選んだ組（ドラッグで移動）') }]);

      if (p === q) {
        ctx.readout([{ k: tx`\(${lg(p, p)}\)`, v: tx`\(0\)`, tone: 'warn' }], T(tx`On the diagonal \(p=q\) the symbol is \(0\), because \(p\equiv0\pmod p\). Reciprocity is a statement about two different primes.`, tx`対角線 \(p=q\) 上では \(p\equiv0\pmod p\) なので記号は \(0\) です。相互法則は異なる二つの素数についての主張です。`));
        return;
      }
      const e1 = eulerPow(p, q), e2 = eulerPow(q, p), both3 = p % 4 === 3 && q % 4 === 3;
      ctx.readout([
        { k: tx`\(${lg(p, q)}\)`, v: tx`\(${sg(s1)}\)`, tone: 'key' },
        { k: T(tx`Euler: \(${p}^{${(q - 1) / 2}}\bmod ${q}\)`, tx`オイラー：\(${p}^{${(q - 1) / 2}}\bmod ${q}\)`), v: tx`\(${e1}${e1 === q - 1 ? '\\equiv-1' : ''}\)` },
        { k: tx`\(${lg(q, p)}\)`, v: tx`\(${sg(s2)}\)`, tone: 'key' },
        { k: T(tx`Euler: \(${q}^{${(p - 1) / 2}}\bmod ${p}\)`, tx`オイラー：\(${q}^{${(p - 1) / 2}}\bmod ${p}\)`), v: tx`\(${e2}${e2 === p - 1 ? '\\equiv-1' : ''}\)` },
        { k: tx`\((-1)^{\frac{p-1}2\cdot\frac{q-1}2}\)`, v: tx`\((-1)^{${(p - 1) / 2}\cdot${(q - 1) / 2}}=${sg(recipSign(p, q))}\)`, tone: both3 ? 'warn' : 'good' },
      ], both3
        ? T(tx`Both \(${p}\) and \(${q}\) are \(3\bmod 4\), so the two symbols are opposite: exactly one of the two primes is a square modulo the other. Here ${s1 > 0 ? `\\(${p}\\) is a square modulo \\(${q}\\) but \\(${q}\\) is not a square modulo \\(${p}\\)` : `\\(${q}\\) is a square modulo \\(${p}\\) but \\(${p}\\) is not a square modulo \\(${q}\\)`}.`, tx`\(${p}\) と \(${q}\) はどちらも \(4\) を法として \(3\) なので、二つの記号は逆になります。つまり、ちょうど一方だけが他方を法として平方数です。ここでは${s1 > 0 ? `\\(${p}\\) は \\(${q}\\) を法として平方数ですが、\\(${q}\\) は \\(${p}\\) を法として平方数ではありません` : `\\(${q}\\) は \\(${p}\\) を法として平方数ですが、\\(${p}\\) は \\(${q}\\) を法として平方数ではありません`}。`)
        : T(tx`At least one of \(${p}\) and \(${q}\) is \(1\bmod 4\), so \(${lg(p, q)}=${lg(q, p)}\): ${s1 > 0 ? 'each is a square modulo the other' : 'neither is a square modulo the other'}. Euler's criterion and Gauss's lemma compute the two symbols independently and agree.`, tx`\(${p}\) と \(${q}\) の少なくとも一方は \(4\) を法として \(1\) なので、\(${lg(p, q)}=${lg(q, p)}\) です。${s1 > 0 ? 'どちらも他方を法として平方数です' : 'どちらも他方を法として平方数ではありません'}。オイラーの規準とガウスの補題は二つの記号を独立に計算し、結果は一致します。`));
    },
  };

  /* ================= 2. Eisenstein's lattice-point proof ================= */
  const EW = 16;
  D['qr-eisenstein-lattice'] = {
    render(ctx, v) {
      const st = ctx.state;
      st.anim?.stop();
      const p = snapKey(ctx, st, 'p', v.p, EP), q = snapKey(ctx, st, 'q', v.q, EP);
      ctx.host.replaceChildren();
      L.setText(L.h('p', 'lab-cap', ctx.host), T(tx`The rectangle \(0<x<\tfrac p2\), \(0<y<\tfrac q2\) holds \(\tfrac{p-1}2\cdot\tfrac{q-1}2\) lattice points, and the diagonal \(y=\tfrac qp\,x\) passes through none of them because \(p\neq q\) are prime. Column \(x\) has \(\lfloor qx/p\rfloor\) points below the diagonal (blue counts under the axis) and row \(y\) has \(\lfloor py/q\rfloor\) points left of it (orange counts beside the axis). Drag the gold corner to change \(p\) and \(q\); press Play to count column by column, then row by row.`,
        tx`長方形 \(0<x<\tfrac p2\)、\(0<y<\tfrac q2\) には \(\tfrac{p-1}2\cdot\tfrac{q-1}2\) 個の格子点があり、\(p\neq q\) は素数なので、対角線 \(y=\tfrac qp\,x\) はそのどれも通りません。列 \(x\) には対角線より下に \(\lfloor qx/p\rfloor\) 個（軸の下の青い数）、行 \(y\) には対角線より左に \(\lfloor py/q\rfloor\) 個（軸の横の橙の数）の点があります。金色の角をドラッグすると \(p\) と \(q\) が変わります。再生すると、列ごとに、次に行ごとに数えます。`));
      const g = L.h('div', '', ctx.host), ah = L.h('div', '', ctx.host), leg = L.h('div', '', ctx.host);
      const E = eisenstein(p, q), { hp, hq } = E, X = p / 2, Y = q / 2;
      const Wx = p <= 17 ? 9.6 : EW + 0.6, Hy = q <= 17 ? 9.6 : EW + 0.6;
      const f = L.fig(g, { x: [-2.3, Wx], y: [-1.35, Hy], equal: true, axes: false, grid: false, maxH: 560 });
      f.arrow([-0.3, 0], [Wx - 0.2, 0], { c: 'muted', w: 1.3 }); f.arrow([0, -0.3], [0, Hy - 0.2], { c: 'muted', w: 1.3 });
      f.text(Wx - 0.2, 0, tx`\(x\)`, { anchor: 'end', dy: -8, math: true, layer: 'main' });
      f.text(0, Hy - 0.2, tx`\(y\)`, { anchor: 'start', dx: 8, dy: 6, math: true, layer: 'main' });
      if (p !== q) {
        f.poly([[0, 0], [X, 0], [X, Y]], { c: 'c1', fill: 'c1', fo: 0.12, w: 0, layer: 'under' });
        f.poly([[0, 0], [0, Y], [X, Y]], { c: 'c2', fill: 'c2', fo: 0.12, w: 0, layer: 'under' });
      }
      f.rect(0, 0, X, Y, { c: 'ink', w: 1.4, fill: false });
      f.seg([0, 0], [X, Y], { c: 'ink', w: 2.2 });
      E.col.forEach((c, i) => f.text(i + 1, -0.62, String(c), { anchor: 'middle', dy: 5, small: true, c: 'c1', layer: 'main' }));
      E.row.forEach((c, i) => f.text(-0.45, i + 1, String(c), { anchor: 'end', dy: 4, small: true, c: 'c2', layer: 'main' }));
      f.text(-0.45, -0.62, tx`\(\lfloor qx/p\rfloor\)`, { anchor: 'end', dy: 5, small: true, c: 'c1', layer: 'main' });
      f.text(-0.45, hq + 0.85, tx`\(\lfloor py/q\rfloor\)`, { anchor: 'end', dy: 4, small: true, c: 'c2', layer: 'main' });
      const cornerEnd = X > Wx - 4;
      f.text(X, Y, tx`\((\tfrac{${p}}{2},\tfrac{${q}}{2})\)`, { anchor: cornerEnd ? 'end' : 'start', dx: cornerEnd ? -14 : 12, dy: Y > Hy - 1.2 ? 22 : -10, layer: 'main' });
      f.handle(X, Y, { c: 'hl', r: 7, label: T('corner (p/2, q/2): drag to change p and q', '角 (p/2, q/2)：ドラッグで p と q を変えます'), bounds: [1.5, Math.min(EW - 0.4, Wx - 0.3), 1.5, Math.min(EW - 0.4, Hy - 0.3)], onDrag: (x, y) => {
        const np = nearestIn(2 * x, EP), nq = nearestIn(2 * y, EP);
        if (np === st.prev_p && nq === st.prev_q) return;
        st.prev_p = np; st.prev_q = nq; ctx.set('p', np, true); ctx.set('q', nq);
      } });
      const U = hp + hq;
      const draw = (u) => {
        f.clear('over');
        for (let x = 1; x <= hp; x++) for (let y = 1; y <= hq; y++) {
          const below = y * p < q * x, onD = y * p === q * x, lit = !onD && (below ? x <= u : y <= u - hp);
          if (onD) f.dot(x, y, { c: 'ink', r: 4.6, layer: 'over' });
          else if (lit) f.dot(x, y, { c: below ? 'c1' : 'c2', r: 4.6, layer: 'over' });
          else f.dot(x, y, { c: 'muted', r: 3.4, hollow: true, layer: 'over' });
        }
        if (u > 0 && u < hp) f.seg([u + 0.5, 0], [u + 0.5, Y], { c: 'c1', w: 1.6, dash: '4 3', layer: 'over' });
        else if (u >= hp && u < U) f.seg([0, u - hp + 0.5], [X, u - hp + 0.5], { c: 'c2', w: 1.6, dash: '4 3', layer: 'over' });
      };
      draw(U);
      L.legend(leg, [{ c: 'c1', kind: 'dot', label: T(tx`below the diagonal: \(S_1=\sum_{x}\lfloor qx/p\rfloor\)`, tx`対角線の下：\(S_1=\sum_{x}\lfloor qx/p\rfloor\)`) }, { c: 'c2', kind: 'dot', label: T(tx`above the diagonal: \(S_2=\sum_{y}\lfloor py/q\rfloor\)`, tx`対角線の上：\(S_2=\sum_{y}\lfloor py/q\rfloor\)`) }, { c: 'hl', kind: 'dot', label: T(tx`the corner \((\tfrac p2,\tfrac q2)\)`, tx`角 \((\tfrac p2,\tfrac q2)\)`) }]);
      st.anim = L.animator(ah, (dt, tt, lab) => {
        const rate = 1.1, u = Math.min(U, tt * rate), done = tt * rate >= U + 0.6;
        draw(done ? U : Math.floor(u));
        const cs = E.col.slice(0, Math.min(hp, Math.floor(u))).reduce((s, c) => s + c, 0), rs = E.row.slice(0, Math.max(0, Math.min(hq, Math.floor(u) - hp))).reduce((s, c) => s + c, 0);
        L.setText(lab, done ? tx`\(S_1=${E.S1},\ S_2=${E.S2}\)` : u < hp ? T(tx`columns: \(${cs}\)`, tx`列：\(${cs}\)`) : T(tx`\(S_1=${E.S1}\), rows: \(${rs}\)`, tx`\(S_1=${E.S1}\)、行：\(${rs}\)`));
        return !done;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Count the points', '点を数える') });

      if (p === q) {
        ctx.readout([{ k: T('points on the diagonal', '対角線上の点'), v: tx`\(${E.on}\)`, tone: 'warn' }], T(tx`With \(p=q\) the diagonal \(y=x\) runs through lattice points, and the count no longer splits into two triangles. Choose two different primes.`, tx`\(p=q\) では対角線 \(y=x\) が格子点を通り、数え上げが二つの三角形に分かれません。異なる二つの素数を選んでください。`));
        return;
      }
      const s1 = (E.S1 % 2 ? -1 : 1), s2 = (E.S2 % 2 ? -1 : 1);
      ctx.readout([
        { k: T(tx`points in the rectangle \(\tfrac{p-1}2\cdot\tfrac{q-1}2\)`, tx`長方形の点 \(\tfrac{p-1}2\cdot\tfrac{q-1}2\)`), v: tx`\(${hp}\cdot${hq}=${hp * hq}\)` },
        { k: T(tx`below, \(S_1\)`, tx`下、\(S_1\)`), v: tx`\(${E.S1}\)` },
        { k: T(tx`above, \(S_2\)`, tx`上、\(S_2\)`), v: tx`\(${E.S2}\)` },
        { k: tx`\(${lg(q, p)}=(-1)^{S_1}\)`, v: tx`\(${sg(s1)}\)`, tone: 'key' },
        { k: tx`\(${lg(p, q)}=(-1)^{S_2}\)`, v: tx`\(${sg(s2)}\)`, tone: 'key' },
        { k: tx`\((-1)^{S_1+S_2}\)`, v: tx`\((-1)^{${hp * hq}}=${sg(s1 * s2)}\)`, tone: s1 * s2 < 0 ? 'warn' : 'good' },
      ], T(tx`Eisenstein's lemma gives \(${lg(q, p)}=(-1)^{S_1}\) and \(${lg(p, q)}=(-1)^{S_2}\), and Euler's criterion confirms both (\(${sg(euler(q, p))}\) and \(${sg(euler(p, q))}\)). Every point of the rectangle is on exactly one side of the diagonal, so \(S_1+S_2=${hp}\cdot${hq}\), which is ${(hp * hq) % 2 ? 'odd: the two symbols differ' : 'even: the two symbols agree'}. That is the law of quadratic reciprocity.`,
        tx`アイゼンシュタインの補題により \(${lg(q, p)}=(-1)^{S_1}\)、\(${lg(p, q)}=(-1)^{S_2}\) で、オイラーの規準でもどちらも確かめられます（\(${sg(euler(q, p))}\) と \(${sg(euler(p, q))}\)）。長方形のどの点も対角線のちょうど一方の側にあるので \(S_1+S_2=${hp}\cdot${hq}\) で、これは${(hp * hq) % 2 ? '奇数です。二つの記号は異なります' : '偶数です。二つの記号は一致します'}。これが平方剰余の相互法則です。`));
    },
  };

  /* ================= 3. Zagier's involution and the windmills (3D) ================= */
  const H3 = 2.9;
  const geom = (p) => { const Lm = Math.log(p / 4), sc = 3.4 / Math.max(Math.log((p - 1) / 4), Math.log(3)), hz = H3 / Math.sqrt(p - 4); return { Lm, sc, hz }; };
  const pos3 = (g, [x, y, z]) => [g.sc * Math.log(y), g.sc * Math.log(z), g.hz * x];
  const densify = (pts, k = 8) => { const out = []; for (let i = 0; i + 1 < pts.length; i++) for (let s = 0; s < k; s++) { const t = s / k; out.push(pts[i].map((c, d) => c + (pts[i + 1][d] - c) * t)); } if (pts.length) out.push(pts[pts.length - 1]); return out; };
  const triTeX = (v) => tx`(${v[0]},${v[1]},${v[2]})`;
  const CASE = [[tx`x<y-z`, tx`x<y-z`], [tx`y-z<x<2y`, tx`y-z<x<2y`], [tx`x>2y`, tx`x>2y`]];
  function windmillFig(host, p, v, chi) {
    const R = windmill(v, chi);
    let E = 0; for (const [u0, v0, u1, v1] of R) E = Math.max(E, Math.abs(u0), Math.abs(u1), Math.abs(v0), Math.abs(v1));
    const lim = E + 0.4 + E * 0.12;
    const f = L.fig(host, { x: [-lim, lim], y: [-lim, lim], equal: true, axes: false, grid: false, maxH: 440 });
    const thin = E > 30 ? 0.6 : 1.1;
    for (const [i, j, k] of cells(v, chi)) f.rect(i - 0.5, j - 0.5, 1, 1, { fill: k ? 'c1' : 'c4', fo: k ? 0.62 : 0.85, c: 'plate', w: thin, layer: 'under' });
    for (const [u0, v0, u1, v1, k] of R) f.rect(u0, v0, u1 - u0, v1 - v0, { c: k ? 'c1' : 'c4', w: 1.6, fill: false });
    f.text(-lim, lim, tx`\(${v[0]}^2+4\cdot${v[1]}\cdot${v[2]}=${p}\)`, { anchor: 'start', dx: 4, dy: 16 });
    return f;
  }
  D['qr-zagier-windmill'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state;
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1); st.v3 = L.h('div', '', st.c1); st.ah = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2); st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const p = snapKey(ctx, st, 'p', v.p, P41);
      if (st.pKey !== p) { st.pKey = p; st.path = zagPath(p); st.S = triples(p); st.g = geom(p); st.dirty = true; }
      const P = st.path, N = P.pts.length - 1, g = st.g;
      const step = clamp(Math.round(v.step), 0, 46);
      const jSet = Math.min(step, N);
      if (step > N) setTimeout(() => ctx.set('step', N, true), 0);
      st.cur = { p, j: jSet };
      const jNow = () => st.jDraw ?? st.cur.j;
      const end = P.pts[N], ab = [end[0], 2 * end[1]];

      L.setText(st.cap1, T(tx`The solutions of \(x^2+4yz=${p}\) in positive integers, drawn on the surface they lie on, with \(y\) and \(z\) on logarithmic scales (on those scales each level \(x=\) const of the surface is a straight line). The swap \((x,y,z)\mapsto(x,z,y)\) is the reflection in the violet plane \(y=z\). The teal path starts at the fixed point \((1,1,${(p - 1) / 4})\) of Zagier's map (orange) and alternates the swap and Zagier's map until it lands on the plane (violet point). Drag the gold point along the path, or press Play.`,
        tx`\(x^2+4yz=${p}\) の正の整数解を、それらが乗る曲面の上に描いています。\(y\) と \(z\) は対数目盛で、この目盛では曲面の各水平面 \(x=\) 一定 による切り口は直線になります。入れ替え \((x,y,z)\mapsto(x,z,y)\) は紫の平面 \(y=z\) についての鏡映です。青緑の道は、ザギエの写像の固定点 \((1,1,${(p - 1) / 4})\)（橙）から出発し、入れ替えとザギエの写像を交互に施して、平面上の点（紫）にたどり着きます。金色の点を道に沿ってドラッグするか、再生してください。`));

      const draw2D = () => {
        const j = jNow(), vv = P.pts[j], op = j > 0 ? P.ops[j - 1] : null;
        st.g2.replaceChildren();
        windmillFig(st.g2, p, vv, P.chis[j]);
        let c;
        const fin = j === N && vv[1] === vv[2];
        const endEn = fin ? tx` The arms are \(${vv[1]}\times${vv[1]}\) squares, which the swap fixes, and four of them make a \(${2 * vv[1]}\times${2 * vv[1]}\) square: \(${p}=${vv[0]}^2+${2 * vv[1]}^2\).` : '';
        const endJa = fin ? tx`腕は \(${vv[1]}\times${vv[1]}\) の正方形で入れ替えで固定され、4 枚で \(${2 * vv[1]}\times${2 * vv[1]}\) の正方形になります。\(${p}=${vv[0]}^2+${2 * vv[1]}^2\) です。` : '';
        if (!op) c = T(tx`The windmill of \(${triTeX(vv)}\): a \(${vv[0]}\times${vv[0]}\) square (violet) and four \(${vv[1]}\times${vv[2]}\) rectangles (blue), \(${p}\) unit cells in all. This is the fixed point of Zagier's map: reading these cells with a new square gives back the same windmill.` + endEn, tx`\(${triTeX(vv)}\) の風車です。\(${vv[0]}\times${vv[0]}\) の正方形（紫）と \(${vv[1]}\times${vv[2]}\) の長方形 4 枚（青）からなり、単位セルは全部で \(${p}\) 個です。これはザギエの写像の固定点で、これらのセルを新しい正方形で読み直しても同じ風車に戻ります。` + endJa);
        else if (op.kind === 'zag') c = T(tx`Step ${j}, Zagier's map (case \(${CASE[op.c][0]}\)): the same \(${p}\) cells as the previous windmill, read with a new central square. Now \(${triTeX(vv)}\): a \(${vv[0]}\times${vv[0]}\) square and four \(${vv[1]}\times${vv[2]}\) arms.${op.c === 1 ? ' In this case the arms turn the other way.' : ''}` + endEn, tx`ステップ ${j}、ザギエの写像（場合 \(${CASE[op.c][1]}\)）です。一つ前の風車と同じ \(${p}\) 個のセルを、新しい中央の正方形で読み直しています。いまは \(${triTeX(vv)}\)、つまり \(${vv[0]}\times${vv[0]}\) の正方形と \(${vv[1]}\times${vv[2]}\) の腕 4 本です。${op.c === 1 ? 'この場合は腕の向きが逆回りになります。' : ''}` + endJa);
        else c = T(tx`Step ${j}, the swap: the square stays and each arm changes from \(${vv[2]}\times${vv[1]}\) to \(${vv[1]}\times${vv[2]}\). Now \(${triTeX(vv)}\).` + endEn, tx`ステップ ${j}、入れ替えです。正方形はそのままで、各腕が \(${vv[2]}\times${vv[1]}\) から \(${vv[1]}\times${vv[2]}\) に変わります。いまは \(${triTeX(vv)}\) です。` + endJa);
        L.setText(st.cap2, c);
      };
      draw2D();

      L.legend(st.leg, [{ c: 'c3', label: T('the path: swap, Zagier, swap, ...', '道：入れ替え、ザギエ、入れ替え、…') }, { c: 'c2', kind: 'dot', label: T(tx`fixed point of Zagier's map \((1,1,k)\)`, tx`ザギエの写像の固定点 \((1,1,k)\)`) }, { c: 'c4', kind: 'dot', label: T(tx`fixed point of the swap: \(y=z\)`, tx`入れ替えの固定点：\(y=z\)`) }, { c: 'hl', kind: 'dot', label: T('the current triple', '現在の三つ組') }]);

      const jr = jNow(), vr = P.pts[jr], nextOp = jr < N ? (jr % 2 === 0 ? T('the swap', '入れ替え') : T(tx`Zagier's map, case \(${CASE[zagCase(vr)][0]}\)`, tx`ザギエの写像、場合 \(${CASE[zagCase(vr)][1]}\)`)) : T('none: the swap fixes this triple', 'なし（入れ替えでこの三つ組は固定されます）');
      ctx.readout([
        { k: T(tx`prime \(p\)`, tx`素数 \(p\)`), v: tx`\(${p}=4\cdot${(p - 1) / 4}+1\)` },
        { k: T(tx`solutions \(|S|\)`, tx`解の個数 \(|S|\)`), v: tx`\(${st.S.length}\)` },
        { k: T(tx`step \(j\) of \(${N}\)`, tx`ステップ \(j\)（全 \(${N}\)）`), v: tx`\(${jr}:\ ${triTeX(vr)}\)` },
        { k: T('next move', '次の操作'), v: nextOp },
        { k: T('sum of two squares', '二つの平方数の和'), v: tx`\(${p}=${ab[0]}^2+${ab[1]}^2\)`, tone: jr === N ? 'key' : undefined },
      ], jr === N
        ? T(tx`The path ends on the plane \(y=z\) at \(${triTeX(end)}\), so \(${p}=${end[0]}^2+4\cdot${end[1]}^2=${ab[0]}^2+${ab[1]}^2\). Both maps are involutions of the finite set \(S\); Zagier's has the single fixed point \((1,1,${(p - 1) / 4})\), so \(|S|=${st.S.length}\) is odd and the swap must have a fixed point too. The path finds it.`, tx`道は平面 \(y=z\) 上の \(${triTeX(end)}\) で終わるので、\(${p}=${end[0]}^2+4\cdot${end[1]}^2=${ab[0]}^2+${ab[1]}^2\) です。二つの写像はどちらも有限集合 \(S\) の対合で、ザギエの写像の固定点は \((1,1,${(p - 1) / 4})\) ただ一つなので、\(|S|=${st.S.length}\) は奇数です。したがって入れ替えにも固定点があり、道がそれを見つけます。`)
        : T(tx`Each move is an involution, so the path never turns back on itself, and it cannot return to the start, which the swap does not fix. It must stop at a point that the next map fixes, and the only point Zagier's map fixes is where it began: the path ends on the plane \(y=z\).`, tx`各操作は対合なので、道は引き返さず、入れ替えで固定されない出発点にも戻れません。道は次の写像で固定される点で止まるしかなく、ザギエの写像が固定するのは出発点だけなので、道は平面 \(y=z\) 上で終わります。`));

      const drawFallback = () => {
        st.v3.replaceChildren();
        const j = jNow(), Lm = Math.log((p - 1) / 4) + 0.3;
        const ff = L.fig(st.v3, { x: [-0.3, Lm], y: [-0.3, Lm], equal: true, maxH: 440, xlabel: tx`\(\ln y\)`, ylabel: tx`\(\ln z\)` });
        ff.seg([0, 0], [Lm, Lm], { c: 'c4', dash: '5 4', w: 1.4 });
        for (const s of st.S) ff.dot(Math.log(s[1]), Math.log(s[2]), { c: 'muted', r: 3.5 });
        const pl = P.pts.map((s) => [Math.log(s[1]), Math.log(s[2])]);
        ff.line(pl, { c: 'c3', w: 1.4, op: 0.45 }); ff.line(pl.slice(0, j + 1), { c: 'c3', w: 2.6 });
        ff.dot(pl[0][0], pl[0][1], { c: 'c2', r: 6, layer: 'main' }); ff.dot(pl[N][0], pl[N][1], { c: 'c4', r: 6, layer: 'main' });
        ff.dot(pl[j][0], pl[j][1], { c: 'hl', r: 6.5, layer: 'main' });
        L.setText(st.cap1, T(tx`The solutions of \(x^2+4yz=${p}\) seen from above, at \((\ln y,\ln z)\); the dashed diagonal is the mirror \(y=z\) of the swap, and the teal path runs from the orange fixed point of Zagier's map to the violet point on the mirror.`, tx`\(x^2+4yz=${p}\) の解を上から見て \((\ln y,\ln z)\) に描いています。破線の対角線は入れ替えの鏡 \(y=z\) で、青緑の道は橙のザギエの写像の固定点から鏡の上の紫の点へ進みます。`));
      };

      const apply = () => {
        const S = st.S3; if (!S || st.flat) return;
        const j = jNow();
        if (st.built !== p) {
          st.built = p;
          const xm = Math.sqrt(p - 4);
          st.surf.update((a, b) => { const x = a * xm, Lx = Math.log((p - x * x) / 4); return [g.sc * b * Lx, g.sc * (1 - b) * Lx, g.hz * x]; });
          st.mirrorCurve.update(L.seq(121, (k) => { const x = (k / 120) * xm, Lx = Math.log((p - x * x) / 4); return [g.sc * Lx / 2, g.sc * Lx / 2, g.hz * x]; }));
          const R = g.sc * g.Lm / 2 + 0.35;
          st.plane.update((a, b) => [a * R, a * R, b * (H3 + 0.25)]);
          st.dots.update(st.S.map((s) => pos3(g, s)));
          const ext = g.sc * g.Lm + 0.55;
          st.axes.update([[[0, 0, 0], [ext, 0, 0]], [[0, 0, 0], [0, ext, 0]], [[0, 0, 0], [0, 0, H3 + 0.45]]]);
          st.lY.set([ext - 0.1, -0.3, 0]); st.lZ.set([-0.3, ext - 0.1, 0]); st.lX.set([0, 0, H3 + 0.6]);
          const t10 = g.sc * Math.log(10), tk = [];
          if (t10 < ext - 0.2) { tk.push([[t10, -0.08, 0], [t10, 0.08, 0]], [[-0.08, t10, 0], [0.08, t10, 0]]); st.l10y.show(true); st.l10z.show(true); st.l10y.set([t10, -0.22, 0]); st.l10z.set([-0.22, t10, 0]); } else { st.l10y.show(false); st.l10z.show(false); }
          st.ticks.update(tk.length ? tk : [[[0, 0, 0], [0, 0, 0.001]]]);
          st.path3 = P.pts.map((s) => pos3(g, s));
          const full = densify(st.path3);
          if (full.length >= 2) st.pathAll.update(full); else st.pathAll.visible = false;
          st.start.at(st.path3[0]); st.end.at(st.path3[N]);
          st.lStart.set(st.path3[0], tx`\((1,1,${(p - 1) / 4})\)`);
          st.lEnd.set(st.path3[N], tx`\(${triTeX(end)}\)`); st.lEnd.show(N > 0);
        }
        const part = densify(st.path3.slice(0, j + 1));
        if (part.length >= 2) st.pathNow.update(part); else st.pathNow.visible = false;
        st.hdl.at(st.path3[j]);
        S.invalidate();
      };

      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.92, maxH: 560, camera: [10.6, 8.2, 6.4], target: [1.2, 1.2, 1.25], fov: 33,
        label: T('The solutions of x^2 + 4yz = p on their surface, with the path between the fixed points of the two involutions. Drag to rotate, drag the gold point along the path.', 'x^2 + 4yz = p の解とそれらが乗る曲面、二つの対合の固定点を結ぶ道の 3D 図。ドラッグで回転、金色の点を道に沿ってドラッグできます。'),
        init(S) {
          st.flat = false; st.S3 = S; st.built = null;
          st.surf = S.surface(() => [0, 0, 0], { u: [0, 1], v: [0, 1], nu: 90, nv: 40, c: '#dfe3e8', opacity: 0.5, rough: 0.5, metal: 0.05, coat: 0.2 });
          st.plane = S.surface(() => [0, 0, 0], { u: [0, 1], v: [0, 1], nu: 2, nv: 2, c: 'c4', opacity: 0.13, rough: 0.6 });
          st.mirrorCurve = S.tube([[0, 0, 0], [0, 0, 0.01]], { r: 0.014, c: 'c4', opacity: 0.8 });
          st.axes = S.lines([[[0, 0, 0], [1, 0, 0]]], { c: 'muted', w: 1.6, opacity: 0.9 });
          st.ticks = S.lines([[[0, 0, 0], [0, 0, 0.001]]], { c: 'muted', w: 1.6, opacity: 0.9 });
          st.lY = S.label(T(tx`\(y\) (log)`, tx`\(y\)（対数）`), [1, 0, 0], { small: true });
          st.lZ = S.label(T(tx`\(z\) (log)`, tx`\(z\)（対数）`), [0, 1, 0], { small: true });
          st.lX = S.label(tx`\(x\)`, [0, 0, 1], { math: true });
          st.l10y = S.label('10', [1, 0, 0], { small: true, c: 'muted' }); st.l10z = S.label('10', [0, 1, 0], { small: true, c: 'muted' });
          S.label('1', [-0.18, -0.18, 0], { small: true, c: 'muted' });
          st.dots = S.points([], { c: 'ink', r: 0.06, max: 64 });
          st.pathAll = S.tube([[0, 0, 0], [0, 0, 0.01]], { r: 0.022, c: 'c3', opacity: 0.4 });
          st.pathNow = S.tube([[0, 0, 0], [0, 0, 0.01]], { r: 0.04, c: 'c3', glow: 0.25 });
          st.start = S.sphere([0, 0, 0], 0.1, { c: 'c2' }); st.end = S.sphere([0, 0, 0], 0.1, { c: 'c4' });
          st.hdl = S.handle([0, 0, 0], { c: 'hl', r: 0.12, facing: true, onDrag: (q) => {
            let best = 0, bd = Infinity;
            st.path3.forEach((s, k) => { const d = (s[0] - q.x) ** 2 + (s[1] - q.y) ** 2 + (s[2] - q.z) ** 2; if (d < bd) { bd = d; best = k; } });
            st.jDraw = null; if (best !== st.cur.j) ctx.set('step', best);
            return st.path3[best];
          } });
          st.hdl.castShadow = false;
          st.lStart = S.label('', [0, 0, 0], { math: true, small: true, dx: 12, dy: -8 });
          st.lEnd = S.label('', [0, 0, 0], { math: true, small: true, dx: 12, dy: 14 });
          apply(); S.fitStage?.();
        },
        update() { apply(); },
        fallback() { st.flat = true; setTimeout(() => drawFallback(), 0); },
      });
      if (st.flat) drawFallback();
      if (st.S3 && !st.flat) apply();

      st.anim?.stop(); st.ah.replaceChildren();
      let played = false;
      st.anim = L.animator(st.ah, (dt, tt, lab) => {
        const per = 0.85, done = tt >= per * (N + 0.6);
        if (!done) played = true;
        st.jDraw = done ? null : Math.min(N, Math.floor(tt / per));
        apply(); draw2D(); if (st.flat) drawFallback();
        L.setText(lab, T(tx`step \(${done ? st.cur.j : st.jDraw}\) of \(${N}\)`, tx`ステップ \(${done ? st.cur.j : st.jDraw}\)／\(${N}\)`));
        if (done && played) { played = false; if (st.cur.j < N) setTimeout(() => ctx.set('step', N), 0); }
        return !done;
      }, { autoplay: false, once: true, initialT: 999, playLabel: T('Walk the path', '道をたどる') });
    },
  };
})();
