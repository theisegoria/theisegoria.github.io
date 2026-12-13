'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;

  /* ---------- shared mathematics (independent of the topic module) ---------- */
  function partitions(m, max = m) {
    if (m === 0) return [[]];
    const out = [];
    for (let k = Math.min(m, max); k >= 1; k--) for (const p of partitions(m - k, k)) out.push([k, ...p]);
    return out;
  }
  const sum = (a) => a.reduce((s, x) => s + x, 0);
  const ranksOf = (blocks, N, K = N) => Array.from({ length: K + 1 }, (_, k) => N - sum(blocks.map((b) => Math.min(b, k))));
  const kerDim = (blocks, k) => sum(blocks.map((b) => Math.min(b, k)));
  const jTeX = (lam, blocks) => blocks.map((b) => `J_{${b}}(${lam})`).join('\\oplus ');
  const fac = (lam, e) => { const b = lam === 0 ? 't' : lam > 0 ? `(t-${lam})` : `(t+${-lam})`; return e === 1 ? b : `${b}^{${e}}`; };
  const facE = (lam, e) => { const b = lam === 0 ? 't' : lam > 0 ? `(t-${lam})` : `(t+${-lam})`; return e === 1 ? b : `${b}^${e}`; };
  const partTeX = (p) => `(${p.join(',')})`;
  const PW = (lam, e) => (lam === 0 ? `A^{${e}}` : `(${lam > 0 ? `A-${lam}I` : `A+${-lam}I`})^{${e}}`);
  const AL = (lam) => (lam === 0 ? 'A' : lam > 0 ? `A-${lam}I` : `A+${-lam}I`);
  const mmul = (A, B) => A.map((r) => B[0].map((_, j) => r.reduce((s, x, k) => s + x * B[k][j], 0)));
  const bgcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
  function rank(M) {
    const A = M.map((r) => r.map((x) => BigInt(x))), m = A.length, w = A[0].length; let rk = 0;
    for (let c = 0; c < w && rk < m; c++) {
      let p = rk; while (p < m && A[p][c] === 0n) p++;
      if (p === m) continue;
      [A[rk], A[p]] = [A[p], A[rk]];
      for (let i = rk + 1; i < m; i++) {
        if (A[i][c] === 0n) continue;
        const a = A[rk][c], b = A[i][c]; let g = 0n;
        for (let j = 0; j < w; j++) { A[i][j] = a * A[i][j] - b * A[rk][j]; g = bgcd(g, A[i][j]); }
        if (g > 1n) for (let j = 0; j < w; j++) A[i][j] /= g;
      }
      rk++;
    }
    return rk;
  }
  const rankSeq = (A, lam) => { const N = A.map((r, i) => r.map((x, j) => (i === j ? x - lam : x))), out = [A.length]; let Pw = N; for (let k = 1; k <= A.length; k++) { out.push(rank(Pw)); Pw = mmul(Pw, N); } return out; };
  const blocksFromRanks = (r) => { const d = r.slice(1).map((x, k) => r[k] - x).filter((x) => x > 0), out = []; for (let i = 1; i <= (d[0] || 0); i++) out.push(d.filter((x) => x >= i).length); return out; };
  const PRESETS = [
    [[1, 0, -1, 0, 3, -1], [0, 1, 1, 0, 0, 0], [0, 0, 1, 0, 0, 0], [0, 0, 0, 1, 2, -1], [0, 0, 0, 0, 1, 1], [0, 0, 0, 0, 0, 1]],
    [[1, 0, -1, 1, -1, -1], [0, 1, 0, 3, 0, 0], [0, 0, 1, 0, 0, -1], [0, 0, 0, 1, 0, 0], [0, 0, 0, 0, 1, 1], [0, 0, 0, 0, 0, 1]],
    [[0, 3, 0, 1, 0, 0], [0, 0, 2, 1, 0, -1], [0, 0, 0, 3, 0, 0], [0, 0, 0, 0, 1, 0], [0, 0, 0, 0, 0, 1], [0, 0, 0, 0, 0, 0]],
    [[1, 0, -1, -1, 0, 0], [0, 2, 3, 0, 0, 2], [0, 0, 1, 3, 3, 0], [0, 0, 0, 2, 1, 0], [0, 0, 0, 0, 2, 0], [0, 0, 0, 0, 0, 1]],
    [[2, -1, 1, 0, 0, 1], [0, 2, 0, 0, 1, 0], [0, 0, 2, 0, 0, 2], [0, 0, 0, 2, 0, 3], [0, 0, 0, 0, 2, 1], [0, 0, 0, 0, 0, 2]],
    [[0, -1, 1, 1, 0, 1], [0, 1, 0, 0, 0, 0], [0, 0, 1, 1, -1, 0], [0, 0, 0, 2, -1, 1], [0, 0, 0, 0, 1, 1], [0, 0, 0, 0, 0, 0]],
  ];
  const PRE_NAME = [['the first preset', '1 番目のプリセット'], ['the second preset', '2 番目のプリセット'], ['the third preset', '3 番目のプリセット'], ['the fourth preset', '4 番目のプリセット'], ['the fifth preset', '5 番目のプリセット'], ['the sixth preset', '6 番目のプリセット']];
  // a random preset and one of its eigenvalues
  const presetCase = (r) => { const pre = r.int(0, 5), A = PRESETS[pre], lams = [...new Set(A.map((row, i) => row[i]))], lam = r.pick(lams), rs = rankSeq(A, lam); return { pre, lam, rs, blocks: blocksFromRanks(rs) }; };
  const randPart = (r, lo, hi) => { const N = r.int(lo, hi), ps = partitions(N).filter((p) => p.length > 1 || N <= 4); return r.pick(ps); };

  /* ---------------- cnf-ranks ---------------- */
  Q['cnf-ranks'] = [
    (r) => {
      const form = r.int(0, 3);
      if (form === 3) {
        const c = presetCase(r);
        return {
          q: [`In ${PRE_NAME[c.pre][0]} of the experiment, how many Jordan blocks belong to the eigenvalue $\\lambda=${c.lam}$? (The figure shows $\\operatorname{rank}(${AL(c.lam)})=${c.rs[1]}$.)`, `実験の${PRE_NAME[c.pre][1]}で、固有値 $\\lambda=${c.lam}$ に属するジョルダン細胞はいくつありますか。（図には $\\operatorname{rank}(${AL(c.lam)})=${c.rs[1]}$ と出ています。）`],
          a: { type: 'int', v: 6 - c.rs[1] },
          hint: ['Each block contributes exactly one eigenvector, so count $\\dim\\ker(A-\\lambda I)$.', '各細胞はちょうど 1 本の固有ベクトルを与えるので、$\\dim\\ker(A-\\lambda I)$ を数えます。'],
          sol: [[`The number of blocks equals the geometric multiplicity $\\dim\\ker(${AL(c.lam)})=6-r_1$.`, `細胞の数は幾何的重複度 $\\dim\\ker(${AL(c.lam)})=6-r_1$ に等しくなります。`], [`Here $6-${c.rs[1]}=${6 - c.rs[1]}$, so $\\lambda=${c.lam}$ has ${6 - c.rs[1]} block${6 - c.rs[1] > 1 ? 's' : ''}, of sizes $${partTeX(c.blocks)}$.`, `ここでは $6-${c.rs[1]}=${6 - c.rs[1]}$ なので、$\\lambda=${c.lam}$ の細胞は ${6 - c.rs[1]} 個で、大きさは $${partTeX(c.blocks)}$ です。`]],
          set: { preset: c.pre, lam: c.lam, k: 1 },
        };
      }
      const p = randPart(r, 3, 7), N = sum(p), lam = r.int(-2, 3);
      if (form === 0) return {
        q: [`A ${N}×${N} matrix has Jordan form $${jTeX(lam, p)}$. What is $\\operatorname{rank}(${AL(lam)})$?`, `${N}×${N} 行列のジョルダン標準形が $${jTeX(lam, p)}$ です。$\\operatorname{rank}(${AL(lam)})$ はいくつですか。`],
        a: { type: 'int', v: N - p.length },
        hint: ['On a block $J_b(\\lambda)$, $J_b(\\lambda)-\\lambda I$ is a shift of rank $b-1$.', '細胞 $J_b(\\lambda)$ の上で、$J_b(\\lambda)-\\lambda I$ は階数 $b-1$ のずらしです。'],
        sol: [[`Each block of size $b$ loses one dimension: $\\operatorname{rank}=\\sum(b-1)=${N}-${p.length}$.`, `大きさ $b$ の細胞ごとに次元が 1 つ減るので、$\\operatorname{rank}=\\sum(b-1)=${N}-${p.length}$ です。`], [`So the rank is ${N - p.length}: one eigenvector per block disappears into the kernel.`, `したがって階数は ${N - p.length} です。細胞ごとに 1 本の固有ベクトルが核に入ります。`]],
      };
      if (form === 1) {
        const r1 = N - p.length;
        return {
          q: [`A ${N}×${N} matrix has the single eigenvalue $${lam}$, and $\\operatorname{rank}(${AL(lam)})=${r1}$. How many Jordan blocks does it have?`, `${N}×${N} 行列の固有値は $${lam}$ だけで、$\\operatorname{rank}(${AL(lam)})=${r1}$ です。ジョルダン細胞はいくつありますか。`],
          a: { type: 'int', v: p.length },
          hint: ['Blocks are counted by eigenvectors.', '細胞の数は固有ベクトルの数で数えます。'],
          sol: [[`The number of blocks is $\\dim\\ker(${AL(lam)})=${N}-${r1}$.`, `細胞の数は $\\dim\\ker(${AL(lam)})=${N}-${r1}$ です。`], [`So there are ${p.length} blocks, whatever their sizes.`, `したがって、大きさにかかわらず細胞は ${p.length} 個です。`]],
        };
      }
      const k = r.int(1, Math.max(1, p[0] - 1)), kd = kerDim(p, k);
      return {
        q: [`A matrix has Jordan form $${jTeX(lam, p)}$. What is $\\dim\\ker ${PW(lam, k)}$?`, `ある行列のジョルダン標準形が $${jTeX(lam, p)}$ です。$\\dim\\ker ${PW(lam, k)}$ はいくつですか。`],
        a: { type: 'int', v: kd },
        hint: [`A block of size $b$ contributes $\\min(b,${k})$.`, `大きさ $b$ の細胞は $\\min(b,${k})$ を与えます。`],
        sol: [[`On $J_b$, the kernel of $N^{${k}}$ is spanned by the first $\\min(b,${k})$ chain vectors.`, `$J_b$ の上では、$N^{${k}}$ の核は鎖の最初の $\\min(b,${k})$ 本のベクトルで張られます。`], [`Adding over the blocks: $${p.map((b) => Math.min(b, k)).join('+')}=${kd}$, the number of dots in the first ${k} column${k > 1 ? 's' : ''} of the dot diagram.`, `細胞について足すと $${p.map((b) => Math.min(b, k)).join('+')}=${kd}$ で、点図形の最初の ${k} 列の点の数です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 2) {
        const c = presetCase(r), big = c.blocks[0];
        return {
          q: [`In ${PRE_NAME[c.pre][0]}, the ranks of $${PW(c.lam, 'k')}$ for $k=0,\\dots,6$ are $${c.rs.join(',')}$. What is the size of the largest Jordan block for $\\lambda=${c.lam}$?`, `${PRE_NAME[c.pre][1]}で、$k=0,\\dots,6$ に対する $${PW(c.lam, 'k')}$ の階数は $${c.rs.join(',')}$ です。$\\lambda=${c.lam}$ の最大のジョルダン細胞の大きさはいくつですか。`],
          a: { type: 'int', v: big },
          hint: ['The ranks keep falling exactly as long as some block is still longer than $k$.', 'ある細胞がまだ $k$ より長い間だけ、階数は減り続けます。'],
          sol: [[`The drops $r_{k-1}-r_k$ are $${c.rs.slice(1).map((x, k) => c.rs[k] - x).join(',')}$; the drop at step $k$ counts the blocks of size at least $k$.`, `落差 $r_{k-1}-r_k$ は $${c.rs.slice(1).map((x, k) => c.rs[k] - x).join(',')}$ で、$k$ 段目の落差は大きさ $k$ 以上の細胞の数です。`], [`The last positive drop is at $k=${big}$, so the largest block has size ${big}, and the blocks are $${partTeX(c.blocks)}$.`, `最後に正になる落差は $k=${big}$ なので、最大の細胞の大きさは ${big} で、細胞は $${partTeX(c.blocks)}$ です。`]],
          set: { preset: c.pre, lam: c.lam, k: big },
        };
      }
      const p = randPart(r, 4, 8), N = sum(p), lam = r.int(-2, 3), rs = ranksOf(p, N, p[0] + 1);
      if (form === 0) {
        const sizes = [...new Set(p)], j = r.pick(sizes), cnt = p.filter((b) => b === j).length;
        return {
          q: [`A ${N}×${N} matrix has the single eigenvalue $${lam}$, and $r_k=\\operatorname{rank}${PW(lam, 'k')}$ is $${rs.join(',')}$ for $k=0,1,2,\\dots$. How many Jordan blocks of size exactly ${j} does it have?`, `${N}×${N} 行列の固有値は $${lam}$ だけで、$r_k=\\operatorname{rank}${PW(lam, 'k')}$ は $k=0,1,2,\\dots$ に対して $${rs.join(',')}$ です。大きさがちょうど ${j} のジョルダン細胞はいくつありますか。`],
          a: { type: 'int', v: cnt },
          hint: ['Blocks of size at least $k$: $r_{k-1}-r_k$. Subtract consecutive counts.', '大きさ $k$ 以上の細胞の数は $r_{k-1}-r_k$ です。隣どうしの差をとります。'],
          sol: [[`Blocks of size $\\ge${j}$: $r_{${j - 1}}-r_{${j}}=${rs[j - 1] - rs[j]}$; of size $\\ge${j + 1}$: $r_{${j}}-r_{${j + 1}}=${rs[j] - rs[j + 1]}$.`, `大きさ $${j}$ 以上の細胞は $r_{${j - 1}}-r_{${j}}=${rs[j - 1] - rs[j]}$ 個、$${j + 1}$ 以上は $r_{${j}}-r_{${j + 1}}=${rs[j] - rs[j + 1]}$ 個です。`], [`So exactly $r_{${j - 1}}-2r_{${j}}+r_{${j + 1}}=${cnt}$ blocks have size ${j}; the full list is $${partTeX(p)}$.`, `したがって大きさがちょうど ${j} の細胞は $r_{${j - 1}}-2r_{${j}}+r_{${j + 1}}=${cnt}$ 個で、全体は $${partTeX(p)}$ です。`]],
        };
      }
      const k = r.int(2, 3), rk = ranksOf(p, N, k)[k];
      return {
        q: [`A matrix has Jordan form $${jTeX(lam, p)}$. What is $\\operatorname{rank}${PW(lam, k)}$?`, `ある行列のジョルダン標準形が $${jTeX(lam, p)}$ です。$\\operatorname{rank}${PW(lam, k)}$ はいくつですか。`],
        a: { type: 'int', v: rk },
        hint: [`On a block of size $b$, the $${k}$-th power of the shift has rank $\\max(b-${k},0)$.`, `大きさ $b$ の細胞の上で、ずらしの ${k} 乗の階数は $\\max(b-${k},0)$ です。`],
        sol: [[`Each block $J_b$ contributes $\\max(b-${k},0)$: $${p.map((b) => Math.max(b - k, 0)).join('+')}$.`, `各細胞 $J_b$ は $\\max(b-${k},0)$ を与えるので $${p.map((b) => Math.max(b - k, 0)).join('+')}$ です。`], [`The rank is ${rk}, so $\\dim\\ker ${PW(lam, k)}=${N - rk}$.`, `階数は ${rk} で、$\\dim\\ker ${PW(lam, k)}=${N - rk}$ です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        // Jordan forms with a given chi, m and geometric multiplicity
        let N, e, g, ps;
        do { N = r.int(5, 9); e = r.int(2, N - 2); g = r.int(2, N - e + 1); ps = partitions(N).filter((p) => p[0] === e && p.length === g); } while (!ps.length);
        const lam = r.int(-2, 3);
        return {
          q: [`A ${N}×${N} matrix has $\\chi(t)=${fac(lam, N)}$, minimal polynomial $${fac(lam, e)}$, and $\\dim\\ker(${AL(lam)})=${g}$. How many Jordan forms are possible?`, `${N}×${N} 行列で、$\\chi(t)=${fac(lam, N)}$、最小多項式は $${fac(lam, e)}$、$\\dim\\ker(${AL(lam)})=${g}$ です。ジョルダン標準形は何通り考えられますか。`],
          a: { type: 'int', v: ps.length },
          hint: ['Translate each condition into the block sizes: their sum, the largest one, and how many there are.', '各条件を細胞の大きさについての条件（合計、最大値、個数）に直します。'],
          sol: [[`The block sizes form a partition of ${N} (from $\\chi$) whose largest part is ${e} (from $m$) and which has ${g} parts (one eigenvector per block).`, `細胞の大きさは ${N} の分割で（$\\chi$ より）、最大の部分は ${e}（$m$ より）、部分の数は ${g}（細胞ごとに固有ベクトル 1 本）です。`], [`Listing them: ${ps.map((p) => `$${partTeX(p)}$`).join(', ')}.`, `列挙すると ${ps.map((p) => `$${partTeX(p)}$`).join('、')} です。`], [`So ${ps.length} Jordan form${ps.length > 1 ? 's are' : ' is'} possible, and ${ps.length > 1 ? 'these three invariants do not decide the matrix up to similarity' : 'here the invariants decide it'}.`, `したがって ${ps.length} 通りです。${ps.length > 1 ? 'この三つの不変量だけでは相似類は決まりません。' : 'ここでは不変量で相似類が決まります。'}`]],
        };
      }
      if (form === 1) {
        const N = r.int(4, 9), sq = r.chance(0.5), v = sq ? Math.floor(N / 2) + 1 : partitions(N).length;
        return {
          q: [sq ? `How many similarity classes of ${N}×${N} complex matrices $A$ satisfy $A^2=0$?` : `How many similarity classes of nilpotent ${N}×${N} complex matrices are there?`, sq ? `$A^2=0$ を満たす ${N}×${N} 複素行列の相似類はいくつありますか。` : `${N}×${N} の冪零な複素行列の相似類はいくつありますか。`],
          a: { type: 'int', v },
          hint: [sq ? 'Every block has size 1 or 2.' : 'A nilpotent matrix has only the eigenvalue 0; its Jordan form is a partition of $n$.', sq ? 'どの細胞も大きさ 1 か 2 です。' : '冪零行列の固有値は 0 だけで、ジョルダン標準形は $n$ の分割で決まります。'],
          sol: sq
            ? [[`$A^2=0$ means the minimal polynomial divides $t^2$, so every block is $J_1(0)$ or $J_2(0)$.`, `$A^2=0$ は最小多項式が $t^2$ を割り切ることを意味するので、どの細胞も $J_1(0)$ か $J_2(0)$ です。`], [`The class is fixed by the number $j$ of blocks $J_2(0)$, with $0\\le 2j\\le ${N}$: that gives $\\lfloor ${N}/2\\rfloor+1=${v}$ classes, told apart by $\\operatorname{rank}A=j$.`, `相似類は $J_2(0)$ の個数 $j$（$0\\le 2j\\le ${N}$）で決まるので、$\\lfloor ${N}/2\\rfloor+1=${v}$ 通りです。これらは $\\operatorname{rank}A=j$ で区別されます。`]]
            : [[`Similar nilpotent matrices have the same Jordan form, and every list of block sizes adding up to ${N} occurs.`, `相似な冪零行列は同じジョルダン標準形をもち、合計が ${N} になる細胞の大きさのどの組も実際に現れます。`], [`So the classes correspond to the partitions of ${N}, and $p(${N})=${v}$.`, `したがって相似類は ${N} の分割と対応し、$p(${N})=${v}$ です。`]],
        };
      }
      const p = randPart(r, 3, 7), lam = r.int(-2, 3), use = r.chance(0.3) ? p.map(() => 1).concat([1]) : p, N2 = sum(use), rs2 = ranksOf(use, N2, 2), dg = use[0] === 1;
      return {
        q: [`For a ${N2}×${N2} matrix with the single eigenvalue $${lam}$, $\\operatorname{rank}(${AL(lam)})=${rs2[1]}$ and $\\operatorname{rank}${PW(lam, 2)}=${rs2[2]}$. Is $A$ diagonalizable?`, `固有値が $${lam}$ だけの ${N2}×${N2} 行列で、$\\operatorname{rank}(${AL(lam)})=${rs2[1]}$、$\\operatorname{rank}${PW(lam, 2)}=${rs2[2]}$ です。$A$ は対角化可能ですか。`],
        a: { type: 'choice', fixed: true, v: dg ? 0 : 1, opts: [['Yes, every block has size 1', 'はい。どの細胞も大きさ 1 です'], ['No, some block has size at least 2', 'いいえ。大きさ 2 以上の細胞があります'], ['It cannot be decided from these ranks', 'これらの階数からは決まりません']] },
        hint: ['$r_1-r_2$ counts the blocks of size at least 2.', '$r_1-r_2$ は大きさ 2 以上の細胞の数です。'],
        sol: [[`The number of blocks of size at least 2 is $r_1-r_2=${rs2[1] - rs2[2]}$.`, `大きさ 2 以上の細胞の数は $r_1-r_2=${rs2[1] - rs2[2]}$ です。`], [dg ? `It is 0, so all blocks have size 1 and $A=${lam}I$ is diagonal already; indeed $r_1=0$.` : `It is positive, so some Jordan block is not $1\\times1$ and $A$ is not diagonalizable.`, dg ? `これは 0 なので、すべての細胞の大きさは 1 で、$A=${lam}I$ はすでに対角です。実際 $r_1=0$ です。` : `これは正なので、$1\\times1$ でない細胞があり、$A$ は対角化できません。`]],
      };
    },
  ];

  /* ---------------- cnf-chain ---------------- */
  const STR = [['one block $J_3$', '細胞 $J_3$ が一つ'], ['blocks $J_2\\oplus J_1$', '細胞 $J_2\\oplus J_1$'], ['three blocks $J_1$', '細胞 $J_1$ が三つ']];
  const Nc = (blk, c) => (blk === 0 ? [c[1], c[2], 0] : blk === 1 ? [c[1], 0, 0] : [0, 0, 0]);
  const Nk = (blk, c, k) => { let x = c; for (let i = 0; i < k; i++) x = Nc(blk, x); return x; };
  const heightOf = (blk, c) => { for (let k = 0; k <= 3; k++) if (Nk(blk, c, k).every((x) => x === 0)) return k; return 4; };
  const vT = (c) => `(${c.map((x) => n(x)).join(',')})`;
  const VALS = [-1.5, -1, -0.5, 0, 0.5, 1, 1.5];
  const vecC = (r) => { let c; do c = [r.pick(VALS), r.pick(VALS), r.pick(VALS)]; while (c.every((x) => x === 0)); return c; };
  const setC = (blk, c, k = 1) => ({ blk, k, c1: c[0], c2: c[1], c3: c[2] });
  const SHIFT = [['$N(c_1,c_2,c_3)=(c_2,c_3,0)$', '$N(c_1,c_2,c_3)=(c_2,c_3,0)$'], ['$N(c_1,c_2,c_3)=(c_2,0,0)$', '$N(c_1,c_2,c_3)=(c_2,0,0)$'], ['$N=0$', '$N=0$']];
  Q['cnf-chain'] = [
    (r) => {
      const form = r.int(0, 2), blk = r.int(0, 2), c = vecC(r);
      if (form === 0) {
        const b = r.int(0, 1), y = Nc(b, c);
        return {
          q: [`$N$ is nilpotent with ${STR[b][0]}, and $x$ has chain coordinates $${vT(c)}$ in the basis $v_1,v_2,v_3$ (so $Nv_1=0$, $Nv_2=v_1$${b === 0 ? ', $Nv_3=v_2$' : ', $Nv_3=0$'}). Find the chain coordinates of $Nx$.`, `$N$ は${STR[b][1]}の冪零行列で、$x$ の基底 $v_1,v_2,v_3$ に関する鎖の座標は $${vT(c)}$ です（$Nv_1=0$、$Nv_2=v_1$${b === 0 ? '、$Nv_3=v_2$' : '、$Nv_3=0$'}）。$Nx$ の鎖の座標を求めてください。`],
          a: { type: 'tuple', v: y, labels: ['$c_1$', '$c_2$', '$c_3$'] },
          hint: ['Apply $N$ to $c_1v_1+c_2v_2+c_3v_3$ term by term.', '$c_1v_1+c_2v_2+c_3v_3$ に項ごとに $N$ を当てます。'],
          sol: [[`$Nx=c_1Nv_1+c_2Nv_2+c_3Nv_3=${b === 0 ? `${n(c[1])}v_1+${n(c[2])}v_2` : `${n(c[1])}v_1`}$.`.replace(/\+-/g, '-'), `$Nx=c_1Nv_1+c_2Nv_2+c_3Nv_3=${b === 0 ? `${n(c[1])}v_1+${n(c[2])}v_2` : `${n(c[1])}v_1`}$ です。`.replace(/\+-/g, '-')], [`So $Nx=${vT(y)}$: ${SHIFT[b][0]}, a shift toward $v_1$.`, `したがって $Nx=${vT(y)}$ です。${SHIFT[b][1]} で、$v_1$ の側へのずらしです。`]],
          set: setC(b, c, 1),
        };
      }
      if (form === 1) {
        const h = heightOf(blk, c);
        return {
          q: [`$N$ is nilpotent on $\\mathbb R^3$ with ${STR[blk][0]}, and $x$ has chain coordinates $${vT(c)}$. What is the height of $x$, the least $k$ with $N^kx=0$?`, `$N$ は $\\mathbb R^3$ 上の${STR[blk][1]}の冪零行列で、$x$ の鎖の座標は $${vT(c)}$ です。$N^kx=0$ となる最小の $k$、つまり $x$ の高さはいくつですか。`],
          a: { type: 'int', v: h },
          hint: [`Use ${SHIFT[blk][0]} repeatedly.`, `${SHIFT[blk][1]} をくり返し使います。`],
          sol: [[`$Nx=${vT(Nk(blk, c, 1))}$, $N^2x=${vT(Nk(blk, c, 2))}$, $N^3x=${vT(Nk(blk, c, 3))}$.`, `$Nx=${vT(Nk(blk, c, 1))}$、$N^2x=${vT(Nk(blk, c, 2))}$、$N^3x=${vT(Nk(blk, c, 3))}$ です。`], [`The first zero is $N^{${h}}x$, so the height is ${h}: $x$ starts a chain of length ${h}.`, `最初に零になるのは $N^{${h}}x$ なので、高さは ${h} です。$x$ から長さ ${h} の鎖が始まります。`]],
          set: setC(blk, c, Math.max(0, Math.min(3, h))),
        };
      }
      const k = r.int(1, 2), kd = [[0, 1, 2, 3], [0, 2, 3, 3], [0, 3, 3, 3]][blk][k];
      return {
        q: [`A nilpotent $3\\times3$ matrix $N$ has ${STR[blk][0]}. What is $\\dim\\ker N^{${k}}$?`, `$3\\times3$ の冪零行列 $N$ が${STR[blk][1]}をもちます。$\\dim\\ker N^{${k}}$ はいくつですか。`],
        a: { type: 'int', v: kd },
        hint: [`A block of size $b$ contributes $\\min(b,${k})$.`, `大きさ $b$ の細胞は $\\min(b,${k})$ を与えます。`],
        sol: [[`The blocks have sizes $${['3', '2,1', '1,1,1'][blk]}$, giving $${[[3], [2, 1], [1, 1, 1]][blk].map((b) => Math.min(b, k)).join('+')}=${kd}$.`, `細胞の大きさは $${['3', '2,1', '1,1,1'][blk]}$ なので $${[[3], [2, 1], [1, 1, 1]][blk].map((b) => Math.min(b, k)).join('+')}=${kd}$ です。`], [`So $\\operatorname{rank}N^{${k}}=${3 - kd}$, and the unit cell is squashed to dimension ${3 - kd} in the figure.`, `したがって $\\operatorname{rank}N^{${k}}=${3 - kd}$ で、図の単位胞は ${3 - kd} 次元につぶれます。`]],
        set: { blk, k, c1: 0, c2: 0, c3: 1 },
      };
    },
    (r) => {
      const form = r.int(0, 2), lam = r.pick([-2, -1, 2, 3]), c = vecC(r);
      if (form === 0) {
        const y = [lam * c[0] + c[1], lam * c[1] + c[2], lam * c[2]];
        return {
          q: [`$A=J_3(${lam})=${lam}I+N$, and $x$ has chain coordinates $${vT(c)}$. Find the coordinates of $Ax$.`, `$A=J_3(${lam})=${lam}I+N$ で、$x$ の鎖の座標は $${vT(c)}$ です。$Ax$ の座標を求めてください。`],
          a: { type: 'tuple', v: y, labels: ['$c_1$', '$c_2$', '$c_3$'] },
          hint: ['$Ax=\\lambda x+Nx$, and $N$ shifts the coordinates toward $v_1$.', '$Ax=\\lambda x+Nx$ で、$N$ は座標を $v_1$ の側へずらします。'],
          sol: [[`$${lam}x=${vT(c.map((x) => lam * x))}$ and $Nx=${vT(Nc(0, c))}$.`, `$${lam}x=${vT(c.map((x) => lam * x))}$、$Nx=${vT(Nc(0, c))}$ です。`], [`Adding, $Ax=${vT(y)}$: the eigenvalue scales, the nilpotent part shears.`, `足すと $Ax=${vT(y)}$ です。固有値は拡大縮小し、冪零部分はずらします。`]],
          set: setC(0, c, 1),
        };
      }
      if (form === 1) {
        const y = [lam * lam * c[0] + 2 * lam * c[1] + c[2], lam * lam * c[1] + 2 * lam * c[2], lam * lam * c[2]];
        return {
          q: [`$A=J_3(${lam})$, and $x$ has chain coordinates $${vT(c)}$. Find the coordinates of $A^2x$.`, `$A=J_3(${lam})$ で、$x$ の鎖の座標は $${vT(c)}$ です。$A^2x$ の座標を求めてください。`],
          a: { type: 'tuple', v: y, labels: ['$c_1$', '$c_2$', '$c_3$'] },
          hint: ['$\\lambda I$ and $N$ commute, so $A^2=\\lambda^2I+2\\lambda N+N^2$.', '$\\lambda I$ と $N$ は可換なので $A^2=\\lambda^2I+2\\lambda N+N^2$ です。'],
          sol: [[`$A^2x=${lam * lam}x+${2 * lam}Nx+N^2x$ with $Nx=${vT(Nc(0, c))}$ and $N^2x=${vT(Nk(0, c, 2))}$.`.replace(/\+-/g, '-'), `$A^2x=${lam * lam}x+${2 * lam}Nx+N^2x$ で、$Nx=${vT(Nc(0, c))}$、$N^2x=${vT(Nk(0, c, 2))}$ です。`.replace(/\+-/g, '-')], [`So $A^2x=${vT(y)}$; the binomial expansion stops after $N^2$ because $N^3=0$.`, `したがって $A^2x=${vT(y)}$ です。$N^3=0$ なので、二項展開は $N^2$ で止まります。`]],
          set: setC(0, c, 2),
        };
      }
      const m = r.int(3, 7), corner = r.chance(0.5), lam2 = r.pick([2, 3, -1, -2]), v = corner ? (m * (m - 1) / 2) * lam2 ** (m - 2) : m * lam2 ** (m - 1);
      return {
        q: [`What is the $(1,${corner ? 3 : 2})$ entry of $J_3(${lam2})^{${m}}$?`, `$J_3(${lam2})^{${m}}$ の $(1,${corner ? 3 : 2})$ 成分はいくつですか。`],
        a: { type: 'int', v },
        hint: ['Expand $(\\lambda I+N)^m$ by the binomial theorem; $N^j$ has ones on the $j$-th superdiagonal.', '$(\\lambda I+N)^m$ を二項定理で展開します。$N^j$ は $j$ 番目の優対角に 1 が並ぶ行列です。'],
        sol: [[`$J_3(\\lambda)^m=\\lambda^mI+m\\lambda^{m-1}N+\\binom m2\\lambda^{m-2}N^2$.`, `$J_3(\\lambda)^m=\\lambda^mI+m\\lambda^{m-1}N+\\binom m2\\lambda^{m-2}N^2$ です。`], [corner ? `The $(1,3)$ entry comes from $N^2$: $\\binom{${m}}{2}(${lam2})^{${m - 2}}=${m * (m - 1) / 2}\\cdot${lam2 ** (m - 2)}=${n(v)}$.` : `The $(1,2)$ entry comes from $N$: $${m}\\cdot(${lam2})^{${m - 1}}=${n(v)}$.`, corner ? `$(1,3)$ 成分は $N^2$ から来て、$\\binom{${m}}{2}(${lam2})^{${m - 2}}=${m * (m - 1) / 2}\\cdot${lam2 ** (m - 2)}=${n(v)}$ です。` : `$(1,2)$ 成分は $N$ から来て、$${m}\\cdot(${lam2})^{${m - 1}}=${n(v)}$ です。`], ['The polynomial factor in $m$ is the trace of the block: a diagonal matrix would have 0 there.', '$m$ の多項式の因子が細胞の痕跡です。対角行列ならここは 0 になります。']],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const lam = r.pick([-1, 1, 2, -2]), c = vecC(r);
        const ex = lam === 1 ? 'exp(t)' : `exp(${lam}*t)`, poly = `(${c[0]}+(${c[1]})*t+(${c[2]})*t^2/2)`;
        return {
          q: [`Solve $x'=Ax$ with $A=J_3(${lam})$ and $x(0)$ with chain coordinates $${vT(c)}$. Give the first coordinate $x_1(t)$.`, `$A=J_3(${lam})$、$x(0)$ の鎖の座標を $${vT(c)}$ として $x'=Ax$ を解き、第 1 座標 $x_1(t)$ を答えてください。`],
          a: { type: 'expr', v: `${ex}*${poly}`, vars: ['t'], dom: { t: [0.1, 1.6] }, lhs: ['$x_1(t)=$', '$x_1(t)=$'] },
          hint: ['$e^{tA}=e^{\\lambda t}(I+tN+\\tfrac{t^2}{2}N^2)$, since $\\lambda I$ and $N$ commute.', '$\\lambda I$ と $N$ は可換なので $e^{tA}=e^{\\lambda t}(I+tN+\\tfrac{t^2}{2}N^2)$ です。'],
          sol: [[`$e^{tA}x(0)=e^{${lam}t}\\bigl(x(0)+tNx(0)+\\tfrac{t^2}{2}N^2x(0)\\bigr)$, and the series for $e^{tN}$ stops because $N^3=0$.`, `$e^{tA}x(0)=e^{${lam}t}\\bigl(x(0)+tNx(0)+\\tfrac{t^2}{2}N^2x(0)\\bigr)$ です。$N^3=0$ なので $e^{tN}$ の級数は止まります。`], [`The first coordinates of $x(0)$, $Nx(0)$, $N^2x(0)$ are $${c[0]}$, $${c[1]}$, $${c[2]}$.`, `$x(0)$、$Nx(0)$、$N^2x(0)$ の第 1 座標はそれぞれ $${c[0]}$、$${c[1]}$、$${c[2]}$ です。`], [`So $x_1(t)=e^{${lam}t}\\bigl(${c[0]}+(${c[1]})t+(${c[2]})\\tfrac{t^2}{2}\\bigr)$: the powers of $t$ are the signature of the Jordan block.`, `したがって $x_1(t)=e^{${lam}t}\\bigl(${c[0]}+(${c[1]})t+(${c[2]})\\tfrac{t^2}{2}\\bigr)$ です。$t$ のべきがジョルダン細胞の印です。`]],
        };
      }
      if (form === 1) {
        const lam = r.pick([2, 3]);
        return {
          q: [`Let $A=J_3(${lam})$ and $x=v_3$, the top of the chain. Give the first chain coordinate of $A^mx$ as a function of $m\\ge2$.`, `$A=J_3(${lam})$、$x=v_3$（鎖の先頭）とします。$A^mx$ の第 1 座標を $m\\ge2$ の関数として答えてください。`],
          a: { type: 'expr', v: `m*(m-1)/2*(${lam})^(m-2)`, vars: ['m'], dom: { m: [2, 6] }, lhs: ['$c_1(m)=$', '$c_1(m)=$'] },
          hint: ['Only the $N^2$ term of $(\\lambda I+N)^m$ reaches $v_1$ from $v_3$.', '$(\\lambda I+N)^m$ のうち、$v_3$ から $v_1$ に届くのは $N^2$ の項だけです。'],
          sol: [[`$A^mv_3=\\lambda^mv_3+m\\lambda^{m-1}v_2+\\binom m2\\lambda^{m-2}v_1$.`, `$A^mv_3=\\lambda^mv_3+m\\lambda^{m-1}v_2+\\binom m2\\lambda^{m-2}v_1$ です。`], [`So $c_1(m)=\\frac{m(m-1)}{2}(${lam})^{m-2}$: exponential growth times a polynomial of degree one less than the block size.`, `したがって $c_1(m)=\\frac{m(m-1)}{2}(${lam})^{m-2}$ です。指数的な増大に、細胞の大きさより 1 小さい次数の多項式が掛かります。`]],
          set: { blk: 0, k: 2, c1: 0, c2: 0, c3: 1 },
        };
      }
      const a = r.pick(VALS), b = r.pick([-1.5, -1, -0.5, 0.5, 1, 1.5]);
      return {
        q: [`$N$ has one block $J_3$. Find the vector $x$ with first chain coordinate $0$ and $Nx=(${a},${b},0)$.`, `$N$ は細胞 $J_3$ を一つもちます。第 1 座標が $0$ で $Nx=(${a},${b},0)$ となるベクトル $x$ を求めてください。`],
        a: { type: 'tuple', v: [0, a, b], labels: ['$c_1$', '$c_2$', '$c_3$'] },
        hint: ['$N(c_1,c_2,c_3)=(c_2,c_3,0)$: undo the shift.', '$N(c_1,c_2,c_3)=(c_2,c_3,0)$ です。ずらしを逆にたどります。'],
        sol: [[`$Nx=(c_2,c_3,0)$ must equal $(${a},${b},0)$, so $c_2=${a}$ and $c_3=${b}$.`, `$Nx=(c_2,c_3,0)$ が $(${a},${b},0)$ に等しいので、$c_2=${a}$、$c_3=${b}$ です。`], [`$c_1$ is free because $v_1\\in\\ker N$; fixing $c_1=0$ gives $x=(0,${a},${b})$. Any solution of $Nx=y$ is one step higher in the chain than $y$.`, `$v_1\\in\\ker N$ なので $c_1$ は自由で、$c_1=0$ とすると $x=(0,${a},${b})$ です。$Nx=y$ の解は、鎖の中で $y$ より一段高い位置にあります。`]],
        set: setC(0, [0, a, b], 1),
      };
    },
  ];

  /* ---------------- cnf-minpoly ---------------- */
  const PARTS_A = [[1], [2], [1, 1], [3], [2, 1], [1, 1, 1], [4], [3, 1], [2, 2], [2, 1, 1], [1, 1, 1, 1]];
  const PARTS_B = [[], [1], [2], [1, 1], [3], [2, 1], [1, 1, 1]];
  const LAMS = [-1, 0, 1, 2];
  // a lab setting with two different eigenvalues
  function labCase(r, needB = true) {
    const la = r.int(0, 3); let lb; do lb = r.int(0, 3); while (lb === la);
    const pa = r.int(0, PARTS_A.length - 1), pb = needB ? r.int(1, PARTS_B.length - 1) : r.int(0, PARTS_B.length - 1);
    const data = [{ lam: LAMS[la], blocks: PARTS_A[pa] }, { lam: LAMS[lb], blocks: PARTS_B[pb] }].filter((e) => e.blocks.length).sort((x, y) => x.lam - y.lam);
    const chiF = data.map((e) => [e.lam, sum(e.blocks)]), mF = data.map((e) => [e.lam, e.blocks[0]]);
    return { la, pa, lb, pb, data, chiF, mF, N: sum(chiF.map((x) => x[1])), jt: data.map((e) => jTeX(e.lam, e.blocks)).join('\\oplus '), set: { la, pa, lb, pb, on: 1, poly: 1 } };
  }
  const prodTeX = (fs) => fs.map(([l, e]) => fac(l, e)).join('');
  const prodE = (fs) => fs.map(([l, e]) => facE(l, e)).join('*');
  Q['cnf-minpoly'] = [
    (r) => {
      const form = r.int(0, 2), C = labCase(r, r.chance(0.7));
      if (form === 0) {
        const dm = sum(C.mF.map((x) => x[1]));
        return {
          q: [`A matrix has Jordan form $${C.jt}$. What is the degree of its minimal polynomial?`, `ある行列のジョルダン標準形が $${C.jt}$ です。最小多項式の次数はいくつですか。`],
          a: { type: 'int', v: dm },
          hint: ['For each eigenvalue take the size of its largest block.', '各固有値について、最大の細胞の大きさをとります。'],
          sol: [[`$m(t)=${prodTeX(C.mF)}$, one factor per eigenvalue with the largest block as exponent.`, `$m(t)=${prodTeX(C.mF)}$ で、各固有値ごとに最大の細胞の大きさを指数とする因子が一つずつあります。`], [`Its degree is $${C.mF.map((x) => x[1]).join('+')}=${dm}$, against $\\deg\\chi=${C.N}$.`, `次数は $${C.mF.map((x) => x[1]).join('+')}=${dm}$ で、$\\deg\\chi=${C.N}$ と比べられます。`]],
          set: C.set,
        };
      }
      if (form === 1) {
        const e = r.pick(C.data), a = sum(e.blocks);
        return {
          q: [`A matrix has Jordan form $${C.jt}$. What is the exponent of $${fac(e.lam, 1)}$ in its characteristic polynomial?`, `ある行列のジョルダン標準形が $${C.jt}$ です。特性多項式における $${fac(e.lam, 1)}$ の指数はいくつですか。`],
          a: { type: 'int', v: a },
          hint: ['The characteristic polynomial counts every diagonal entry.', '特性多項式は対角成分をすべて数えます。'],
          sol: [[`$J$ is triangular, so $\\chi(t)=\\prod(t-J_{ii})$, and $${e.lam}$ sits on the diagonal once for each row of its blocks.`, `$J$ は三角行列なので $\\chi(t)=\\prod(t-J_{ii})$ で、$${e.lam}$ は細胞の行の数だけ対角に現れます。`], [`That is $${e.blocks.join('+')}=${a}$, the algebraic multiplicity.`, `それは $${e.blocks.join('+')}=${a}$ で、代数的重複度です。`]],
          set: C.set,
        };
      }
      const diag = C.mF.every((x) => x[1] === 1);
      return {
        q: [`The minimal polynomial of a matrix is $${prodTeX(C.mF)}$. Is the matrix diagonalizable?`, `ある行列の最小多項式は $${prodTeX(C.mF)}$ です。この行列は対角化可能ですか。`],
        a: { type: 'choice', fixed: true, v: diag ? 0 : 1, opts: [['Yes', 'はい'], ['No', 'いいえ']] },
        hint: ['A matrix is diagonalizable exactly when its minimal polynomial has no repeated root.', '行列が対角化可能なのは、最小多項式が重根をもたないときに限ります。'],
        sol: [[diag ? 'Every factor appears to the first power, so every Jordan block has size 1.' : 'Some factor is squared or higher, so some Jordan block has size at least 2.', diag ? 'どの因子も 1 乗なので、どのジョルダン細胞も大きさ 1 です。' : '2 乗以上の因子があるので、大きさ 2 以上のジョルダン細胞があります。'], [diag ? 'So the Jordan form is diagonal: yes.' : 'A block of size at least 2 has only one eigenvector, so the matrix is not diagonalizable.', diag ? 'したがってジョルダン標準形は対角行列で、対角化可能です。' : '大きさ 2 以上の細胞には固有ベクトルが 1 本しかないので、対角化できません。']],
        set: C.set,
      };
    },
    (r) => {
      const form = r.int(0, 2), C = labCase(r, true);
      if (form === 0) return {
        q: [`A matrix has Jordan form $${C.jt}$. Find its minimal polynomial.`, `ある行列のジョルダン標準形が $${C.jt}$ です。最小多項式を求めてください。`],
        a: { type: 'expr', v: prodE(C.mF), vars: ['t'], dom: { t: [-2.6, 3.6] }, lhs: ['$m(t)=$', '$m(t)=$'] },
        hint: ['On $J_k(\\lambda)$, $(t-\\lambda)^e$ vanishes exactly when $e\\ge k$.', '$J_k(\\lambda)$ の上で $(t-\\lambda)^e$ が消えるのは、ちょうど $e\\ge k$ のときです。'],
        sol: [[`Each eigenvalue needs the exponent of its largest block: ${C.data.map((e) => `$${e.blocks[0]}$ for $\\lambda=${e.lam}$`).join(', ')}.`, `各固有値には最大の細胞の大きさの指数が必要です。${C.data.map((e) => `$\\lambda=${e.lam}$ では $${e.blocks[0]}$`).join('、')}です。`], [`So $m(t)=${prodTeX(C.mF)}$, of degree ${sum(C.mF.map((x) => x[1]))}; any lower exponent leaves the largest block alive.`, `したがって $m(t)=${prodTeX(C.mF)}$ で、次数は ${sum(C.mF.map((x) => x[1]))} です。指数を一つでも下げると最大の細胞が残ります。`]],
        set: C.set,
      };
      if (form === 1) return {
        q: [`A matrix has Jordan form $${C.jt}$. Find its characteristic polynomial $\\chi(t)=\\det(tI-A)$.`, `ある行列のジョルダン標準形が $${C.jt}$ です。特性多項式 $\\chi(t)=\\det(tI-A)$ を求めてください。`],
        a: { type: 'expr', v: prodE(C.chiF), vars: ['t'], dom: { t: [-2.6, 3.6] }, lhs: ['$\\chi(t)=$', '$\\chi(t)=$'] },
        hint: ['Similar matrices share $\\chi$, and $J$ is triangular.', '相似な行列は同じ $\\chi$ をもち、$J$ は三角行列です。'],
        sol: [[`The exponent of each eigenvalue is the total size of its blocks: ${C.data.map((e) => `$${e.blocks.join('+')}=${sum(e.blocks)}$ for $\\lambda=${e.lam}$`).join(', ')}.`, `各固有値の指数は細胞の大きさの合計で、${C.data.map((e) => `$\\lambda=${e.lam}$ では $${e.blocks.join('+')}=${sum(e.blocks)}$`).join('、')}です。`], [`So $\\chi(t)=${prodTeX(C.chiF)}$, of degree ${C.N}, and $m$ divides it.`, `したがって $\\chi(t)=${prodTeX(C.chiF)}$ で、次数は ${C.N} です。$m$ はこれを割り切ります。`]],
        set: { ...C.set, poly: 0 },
      };
      const big = r.chance(0.5), nb = Math.max(...C.data.map((e) => e.blocks.length)), dm = sum(C.mF.map((x) => x[1]));
      return {
        q: [big ? `A matrix has Jordan form $${C.jt}$. What is the size of the largest companion block in its rational canonical form?` : `A matrix has Jordan form $${C.jt}$. How many companion blocks does its rational canonical form have?`, big ? `ある行列のジョルダン標準形が $${C.jt}$ です。有理標準形の最大のコンパニオン行列のブロックの大きさはいくつですか。` : `ある行列のジョルダン標準形が $${C.jt}$ です。有理標準形にはコンパニオン行列のブロックがいくつありますか。`],
        a: { type: 'int', v: big ? dm : nb },
        hint: ['The $i$-th invariant factor collects the $i$-th largest block of every eigenvalue.', '$i$ 番目の不変因子は、各固有値の $i$ 番目に大きい細胞を集めたものです。'],
        sol: [[`The largest invariant factor collects the largest blocks: it is $m(t)=${prodTeX(C.mF)}$, of degree ${dm}.`, `最大の不変因子は最大の細胞を集めたもので、$m(t)=${prodTeX(C.mF)}$、次数は ${dm} です。`], [`There is one invariant factor for each $i$ up to the largest number of blocks of one eigenvalue, here ${nb}.`, `不変因子は、一つの固有値がもつ細胞の最大個数（ここでは ${nb}）まで、$i$ ごとに一つあります。`], [big ? `So the largest companion block is ${dm}×${dm}.` : `So $R$ has ${nb} companion block${nb > 1 ? 's' : ''}${nb === 1 ? ', and the matrix is cyclic: $R=C(\\chi)$' : ''}.`, big ? `したがって最大のブロックは ${dm}×${dm} です。` : `したがって $R$ のブロックは ${nb} 個です${nb === 1 ? '。行列は巡回的で $R=C(\\chi)$ です' : ''}。`]],
        set: C.set,
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        // the number of Jordan forms with given chi and m
        let lams, ex, ms;
        do { lams = r.sample([-1, 0, 1, 2, 3], 2).sort((a, b) => a - b); ex = lams.map(() => r.int(2, 5)); ms = ex.map((a) => r.int(1, a)); } while (sum(ex) > 9);
        const counts = ex.map((a, i) => partitions(a).filter((p) => p[0] === ms[i]).length), tot = counts[0] * counts[1];
        return {
          q: [`A matrix has $\\chi(t)=${lams.map((l, i) => fac(l, ex[i])).join('')}$ and $m(t)=${lams.map((l, i) => fac(l, ms[i])).join('')}$. How many Jordan forms are possible (up to the order of the blocks)?`, `ある行列で $\\chi(t)=${lams.map((l, i) => fac(l, ex[i])).join('')}$、$m(t)=${lams.map((l, i) => fac(l, ms[i])).join('')}$ です。ジョルダン標準形は（細胞の順序を除いて）何通り考えられますか。`],
          a: { type: 'int', v: tot },
          hint: ['Treat each eigenvalue separately: a partition of its exponent in $\\chi$ whose largest part is its exponent in $m$.', '固有値ごとに考えます。$\\chi$ での指数の分割で、最大の部分が $m$ での指数になるものです。'],
          sol: lams.map((l, i) => [`For $\\lambda=${l}$: partitions of ${ex[i]} with largest part ${ms[i]}: ${partitions(ex[i]).filter((p) => p[0] === ms[i]).map((p) => `$${partTeX(p)}$`).join(', ')}, so ${counts[i]}.`, `$\\lambda=${l}$ では、最大の部分が ${ms[i]} である ${ex[i]} の分割は ${partitions(ex[i]).filter((p) => p[0] === ms[i]).map((p) => `$${partTeX(p)}$`).join('、')} で、${counts[i]} 通りです。`]).concat([[`The choices are independent, so there are $${counts[0]}\\times${counts[1]}=${tot}$ Jordan forms.`, `選び方は独立なので、ジョルダン標準形は $${counts[0]}\\times${counts[1]}=${tot}$ 通りです。`]]),
        };
      }
      if (form === 1) {
        let a, b, c, d, det;
        do { a = r.int(-3, 4); b = r.nz(-3, 3); c = r.nz(-3, 3); d = r.int(-3, 4); det = a * d - b * c; } while (det === 0 || Math.abs(det) > 6);
        const tr = a + d;
        return {
          q: [`Use Cayley-Hamilton to write $A^{-1}=\\alpha A+\\beta I$ for $A=\\begin{pmatrix}${a}&${b}\\\\${c}&${d}\\end{pmatrix}$. Find $(\\alpha,\\beta)$.`, `ケイリー・ハミルトンの定理を使って、$A=\\begin{pmatrix}${a}&${b}\\\\${c}&${d}\\end{pmatrix}$ について $A^{-1}=\\alpha A+\\beta I$ と表してください。$(\\alpha,\\beta)$ を求めてください。`],
          a: { type: 'tuple', v: [-1 / det, tr / det], labels: ['$\\alpha$', '$\\beta$'] },
          hint: ['$\\chi(A)=A^2-(\\operatorname{tr}A)A+(\\det A)I=0$; multiply by $A^{-1}$.', '$\\chi(A)=A^2-(\\operatorname{tr}A)A+(\\det A)I=0$ に $A^{-1}$ を掛けます。'],
          sol: [[`$\\operatorname{tr}A=${tr}$ and $\\det A=${det}$, so $A^2-(${tr})A+(${det})I=0$.`, `$\\operatorname{tr}A=${tr}$、$\\det A=${det}$ なので $A^2-(${tr})A+(${det})I=0$ です。`], [`Multiplying by $A^{-1}$: $A-(${tr})I+(${det})A^{-1}=0$, so $A^{-1}=\\frac{(${tr})I-A}{${det}}$.`, `$A^{-1}$ を掛けると $A-(${tr})I+(${det})A^{-1}=0$ なので $A^{-1}=\\frac{(${tr})I-A}{${det}}$ です。`], [`Hence $\\alpha=${n(-1 / det)}$ and $\\beta=${n(tr / det)}$: the inverse is a polynomial in $A$.`, `したがって $\\alpha=${n(-1 / det)}$、$\\beta=${n(tr / det)}$ です。逆行列は $A$ の多項式です。`]],
        };
      }
      const three = r.chance(0.5), roots = r.sample([-3, -2, -1, 1, 2, 3, 4], three ? 3 : 2).sort((x, y) => x - y);
      const p = roots.reduce((acc, x) => { const o = new Array(acc.length + 1).fill(0); acc.forEach((a, i) => { o[i + 1] += a; o[i] -= x * a; }); return o; }, [1]);
      const d = roots.length, col = p.slice(0, d).map((x) => -x + 0);
      const rowsTeX = Array.from({ length: d }, (_, i) => Array.from({ length: d }, (_, j) => (j === d - 1 ? col[i] : i === j + 1 ? 1 : 0)).join('&')).join('\\\\');
      return {
        q: [`Find the eigenvalues of the companion matrix $\\begin{pmatrix}${rowsTeX}\\end{pmatrix}$, in increasing order.`, `コンパニオン行列 $\\begin{pmatrix}${rowsTeX}\\end{pmatrix}$ の固有値を小さい順に求めてください。`],
        a: { type: 'tuple', v: roots, labels: roots.map((_, i) => `$\\lambda_${i + 1}$`) },
        hint: ['The last column of $C(p)$ holds $-a_0,-a_1,\\dots$ for $p(t)=t^d+a_{d-1}t^{d-1}+\\dots+a_0$, and $\\chi_{C(p)}=p$.', '$p(t)=t^d+a_{d-1}t^{d-1}+\\dots+a_0$ のとき、$C(p)$ の最後の列は $-a_0,-a_1,\\dots$ で、$\\chi_{C(p)}=p$ です。'],
        sol: [[`Reading the last column, $p(t)=t^{${d}}${p.slice(0, d).map((a, i) => [a, i]).reverse().filter(([a]) => a !== 0).map(([a, i]) => `${a > 0 ? '+' : '-'}${Math.abs(a) === 1 && i > 0 ? '' : Math.abs(a)}${i === 0 ? '' : i === 1 ? 't' : `t^{${i}}`}`).join('')}$.`, `最後の列から $p(t)=t^{${d}}${p.slice(0, d).map((a, i) => [a, i]).reverse().filter(([a]) => a !== 0).map(([a, i]) => `${a > 0 ? '+' : '-'}${Math.abs(a) === 1 && i > 0 ? '' : Math.abs(a)}${i === 0 ? '' : i === 1 ? 't' : `t^{${i}}`}`).join('')}$ です。`], [`It factors as $${roots.map((x) => fac(x, 1)).join('')}$, so the eigenvalues are $${roots.join(',')}$. A companion matrix is always cyclic: its minimal polynomial is $p$ itself.`, `これは $${roots.map((x) => fac(x, 1)).join('')}$ と因数分解できるので、固有値は $${roots.join(',')}$ です。コンパニオン行列はいつも巡回的で、最小多項式は $p$ そのものです。`]],
      };
    },
  ];
})();
