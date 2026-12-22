'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;

  /* ---- partitions, computed here from first principles (the topic module loads separately) ---- */
  // all partitions of m, parts decreasing, in reverse lexicographic order: the order the experiment steps through
  function parts(m) {
    const out = [], cur = [];
    const rec = (rem, max) => { if (rem === 0) { out.push(cur.slice()); return; } for (let k = Math.min(rem, max); k >= 1; k--) { cur.push(k); rec(rem - k, k); cur.pop(); } };
    rec(m, m); return out;
  }
  const distinct = (m) => parts(m).filter((l) => l.every((x, i) => i === 0 || x < l[i - 1]));
  const conj = (l) => { const o = []; for (let j = 1; j <= l[0]; j++) o.push(l.filter((x) => x >= j).length); return o; };
  const durfee = (l) => { let d = 0; while (d < l.length && l[d] >= d + 1) d++; return d; };
  const tup = (l) => `(${l.join(',')})`;
  const slope = (l) => { let s = 1; while (s < l.length && l[s] === l[0] - s) s++; return s; };
  function franklin(l) {
    const r = l.length, s = l[r - 1], sig = slope(l);
    if (sig === r && (s === sig || s === sig + 1)) return { image: null, s, sig };
    if (s <= sig) return { image: l.slice(0, r - 1).map((x, i) => (i < s ? x + 1 : x)), s, sig, kind: 'A' };
    return { image: l.map((x, i) => (i < sig ? x - 1 : x)).concat([sig]), s, sig, kind: 'B' };
  }
  const pent = (j) => (j * (3 * j - 1)) / 2;
  function pTab(N) {
    const p = [1];
    for (let m = 1; m <= N; m++) { let s = 0; for (let k = 1; pent(k) <= m; k++) { const sg = k % 2 ? 1 : -1; s += sg * p[m - pent(k)]; if (pent(-k) <= m) s += sg * p[m - pent(-k)]; } p.push(s); }
    return p;
  }
  const bounded = (K, N) => { const c = new Array(N + 1).fill(0); c[0] = 1; for (let k = 1; k <= K; k++) for (let m = k; m <= N; m++) c[m] += c[m - k]; return c; };
  const parity = (N) => { const e = new Array(N + 1).fill(0), o = new Array(N + 1).fill(0); e[0] = 1; for (let k = 1; k <= N; k++) for (let m = N; m >= k; m--) { e[m] += o[m - k]; o[m] += e[m - k]; } return { e, o }; };
  const distinctOdd = (N) => { const c = new Array(N + 1).fill(0); c[0] = 1; for (let k = 1; k <= N; k += 2) for (let m = N; m >= k; m--) c[m] += c[m - k]; return c; };
  const hr = (m) => Math.exp(Math.PI * Math.sqrt((2 * m) / 3)) / (4 * m * Math.sqrt(3));
  const idxOf = (list, l) => list.findIndex((q) => q.join() === l.join()) + 1;
  // plane partitions
  const macmahon = (a, b, c) => { let num = 1, den = 1; for (let i = 1; i <= a; i++) for (let j = 1; j <= b; j++) { num *= i + j + c - 1; den *= i + j - 1; } return Math.round(num / den); };
  const macQ = (a, b, c) => { const D = a * b * c, p = new Array(D + 1).fill(0); p[0] = 1; for (let i = 1; i <= a; i++) for (let j = 1; j <= b; j++) { const m = i + j - 1, M = m + c; for (let k = D; k >= M; k--) p[k] -= p[k - M]; for (let k = m; k <= D; k++) p[k] += p[k - m]; } return p; };
  const binom = (x, y) => { let r = 1; for (let i = 1; i <= y; i++) r = (r * (x - y + i)) / i; return Math.round(r); };
  const pp = (N) => { const c = new Array(N + 1).fill(0); c[0] = 1; for (let k = 1; k <= N; k++) for (let rep = 0; rep < k; rep++) for (let m = k; m <= N; m++) c[m] += c[m - k]; return c; };
  const prodTeX = (a, b, c) => { const f = []; for (let i = 1; i <= a; i++) for (let j = 1; j <= b; j++) f.push(`\\tfrac{${i + j + c - 1}}{${i + j - 1}}`); return f.join('\\cdot '); };

  /* ---------------- partn-young ---------------- */
  // a partition of m with at least two parts and largest part at least 2, chosen by the seed
  const pickPart = (r, m, f = () => true) => { const L = parts(m).filter((l) => l.length > 1 && l[0] > 1 && f(l)); return r.pick(L); };
  Q['partn-young'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.int(7, 13), l = pickPart(r, m), j = r.int(1, l[0]), c = conj(l);
        return {
          q: [`Let $\\lambda = ${tup(l)}$. What is the part $\\lambda'_{${j}}$ of the conjugate partition?`, `$\\lambda = ${tup(l)}$ とします。共役分割の部分 $\\lambda'_{${j}}$ はいくつですか。`],
          a: { type: 'int', v: c[j - 1] },
          hint: ['Column $j$ of the Young diagram becomes row $j$ of the conjugate: count the parts that are at least $j$.', 'ヤング図形の第 $j$ 列が共役の第 $j$ 行になります。$j$ 以上の部分を数えます。'],
          sol: [[`The parts of $\\lambda$ that are at least $${j}$ are ${l.filter((x) => x >= j).map((x) => `$${x}$`).join(', ')}.`, `$\\lambda$ の部分のうち $${j}$ 以上のものは ${l.filter((x) => x >= j).map((x) => `$${x}$`).join('、')} です。`],
            [`So column $${j}$ has $${c[j - 1]}$ boxes, and $\\lambda' = ${tup(c)}$ in full.`, `したがって第 $${j}$ 列には $${c[j - 1]}$ 個の箱があり、全体では $\\lambda' = ${tup(c)}$ です。`]],
          set: { n: m, k: idxOf(parts(m), l), op: 0 },
        };
      }
      if (form === 1) {
        const m = r.int(4, 9), p = pTab(m)[m];
        return {
          q: [`How many partitions does $${m}$ have? (Order does not matter: $3+1$ and $1+3$ are the same partition.)`, `$${m}$ の分割はいくつありますか。（順序は区別しません。$3+1$ と $1+3$ は同じ分割です。）`],
          a: { type: 'int', v: p },
          hint: ['List them by largest part, from the single part down to all ones.', '最大の部分ごとに、1 個だけの分割からすべて 1 の分割まで書き出します。'],
          sol: [[`By largest part: ${Array.from({ length: m }, (_, i) => m - i).map((k) => `$${parts(m).filter((l) => l[0] === k).length}$`).join(' + ')} partitions with largest part $${m}, ${m - 1}, \\dots, 1$.`, `最大の部分 $${m}, ${m - 1}, \\dots, 1$ ごとに ${Array.from({ length: m }, (_, i) => m - i).map((k) => `$${parts(m).filter((l) => l[0] === k).length}$`).join(' + ')} 個です。`],
            [`In total $p(${m}) = ${p}$. Step through all of them in the figure with the second slider.`, `合計で $p(${m}) = ${p}$ です。図では二つ目のスライダーで全部をたどれます。`]],
          set: { n: m, k: 1, op: 0 },
        };
      }
      const m = r.int(8, 16), l = pickPart(r, m), d = durfee(l);
      return {
        q: [`What is the side of the Durfee square of $\\lambda = ${tup(l)}$, the largest square of boxes that fits in its Young diagram?`, `$\\lambda = ${tup(l)}$ のダーフィー正方形、つまりヤング図形に収まる箱の最大の正方形の一辺はいくつですか。`],
        a: { type: 'int', v: d },
        hint: ['It is the largest $d$ with $\\lambda_d \\ge d$.', '$\\lambda_d \\ge d$ を満たす最大の $d$ です。'],
        sol: [[`Compare $\\lambda_i$ with $i$: ${l.slice(0, Math.min(l.length, d + 1)).map((x, i) => `$\\lambda_${i + 1} = ${x} ${x >= i + 1 ? '\\ge' : '<'} ${i + 1}$`).join(', ')}.`, `$\\lambda_i$ と $i$ を比べます：${l.slice(0, Math.min(l.length, d + 1)).map((x, i) => `$\\lambda_${i + 1} = ${x} ${x >= i + 1 ? '\\ge' : '<'} ${i + 1}$`).join('、')}。`],
          [`So $d = ${d}$. Conjugation keeps the Durfee square, since it is symmetric about the diagonal.`, `したがって $d = ${d}$ です。ダーフィー正方形は対角線について対称なので、共役で変わりません。`]],
        set: { n: m, k: idxOf(parts(m), l), op: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.int(6, 14), k = r.int(2, Math.min(4, m - 2)), L = parts(m), cnt = L.filter((l) => l.length === k).length;
        return {
          q: [`How many partitions of $${m}$ have exactly $${k}$ parts?`, `$${m}$ の分割のうち、部分がちょうど $${k}$ 個のものはいくつありますか。`],
          a: { type: 'int', v: cnt },
          hint: ['By conjugation this is also the number of partitions of $n$ whose largest part is $k$; or use $p(n,k) = p(n-1,k-1) + p(n-k,k)$.', '共役により、これは最大の部分が $k$ である分割の数でもあります。$p(n,k) = p(n-1,k-1) + p(n-k,k)$ を使うこともできます。'],
          sol: [[`Either the smallest part is $1$ (remove it: a partition of $${m - 1}$ into $${k - 1}$ parts) or every part is at least $2$ (subtract $1$ from each: a partition of $${m - k}$ into $${k}$ parts).`, `最小の部分が $1$ なら、それを除くと $${m - 1}$ の $${k - 1}$ 個への分割になります。すべての部分が $2$ 以上なら、各部分から $1$ を引くと $${m - k}$ の $${k}$ 個への分割になります。`],
            [`Counting gives $p(${m}, ${k}) = ${cnt}$, the height of the blue bar at $k = ${k}$, equal to the orange bar beside it.`, `数えると $p(${m}, ${k}) = ${cnt}$ で、$k = ${k}$ の青い棒の高さです。隣のオレンジの棒と等しくなっています。`]],
          set: { n: m, k: L.findIndex((l) => l.length === k) + 1, op: 0 },
        };
      }
      if (form === 1) {
        const m = r.int(7, 16), L = distinct(m).filter((l) => franklin(l).image && l.length > 1), l = r.pick(L), f = franklin(l), sm = f.image[f.image.length - 1];
        return {
          q: [`Apply Franklin's involution to $\\lambda = ${tup(l)}$. What is the smallest part of the image?`, `$\\lambda = ${tup(l)}$ にフランクリンの対合を施します。像の最小の部分はいくつですか。`],
          a: { type: 'int', v: sm },
          hint: ['Find $s$, the smallest part, and $\\sigma$, the length of the run $\\lambda_1, \\lambda_1 - 1, \\dots$ at the top. If $s \\le \\sigma$ move the bottom row onto the slope, otherwise move the slope down.', '最小の部分 $s$ と、上から続く $\\lambda_1, \\lambda_1 - 1, \\dots$ の長さ $\\sigma$ を求めます。$s \\le \\sigma$ なら最下行を斜辺へ、そうでなければ斜辺を下へ移します。'],
          sol: [[`Here $s = ${f.s}$ and $\\sigma = ${f.sig}$, so $s ${f.kind === 'A' ? '\\le' : '>'} \\sigma$.`, `ここでは $s = ${f.s}$、$\\sigma = ${f.sig}$ なので、$s ${f.kind === 'A' ? '\\le' : '>'} \\sigma$ です。`],
            f.kind === 'A' ? [`Remove the part $${f.s}$ and add $1$ to each of the first $${f.s}$ parts: $${tup(f.image)}$.`, `部分 $${f.s}$ を取り除き、最初の $${f.s}$ 個の部分に $1$ ずつ加えます：$${tup(f.image)}$。`]
              : [`Subtract $1$ from each of the first $${f.sig}$ parts and add a new part $${f.sig}$: $${tup(f.image)}$.`, `最初の $${f.sig}$ 個の部分から $1$ ずつ引き、新しい部分 $${f.sig}$ を加えます：$${tup(f.image)}$。`],
            [`The smallest part is now $${sm}$, and the number of parts changed from $${l.length}$ to $${f.image.length}$, so the two partitions have opposite parity.`, `最小の部分は $${sm}$ になり、部分の個数は $${l.length}$ から $${f.image.length}$ に変わったので、二つの分割の偶奇は逆です。`]],
          set: { n: m, k: idxOf(distinct(m), l), op: 1 },
        };
      }
      const m = r.int(6, 15), q = distinct(m).length;
      return {
        q: [`How many partitions of $${m}$ into distinct parts are there? (By Euler's theorem this is also the number of partitions of $${m}$ into odd parts.)`, `$${m}$ を相異なる部分に分ける分割はいくつありますか。（オイラーの定理により、これは $${m}$ を奇数の部分に分ける分割の数でもあります。）`],
        a: { type: 'int', v: q },
        hint: ['Count by the number of parts, or expand $\\prod_k (1 + x^k)$ up to the term you need.', '部分の個数ごとに数えるか、$\\prod_k (1 + x^k)$ を必要な項まで展開します。'],
        sol: [[`One part: $1$. Then ${[2, 3, 4, 5].map((t) => [t, distinct(m).filter((l) => l.length === t).length]).filter(([, c]) => c > 0).map(([t, c]) => `$${c}$ with ${t} parts`).join(', ')}.`, `部分が 1 個のものは $1$ 個です。続いて ${[2, 3, 4, 5].map((t) => [t, distinct(m).filter((l) => l.length === t).length]).filter(([, c]) => c > 0).map(([t, c]) => `部分 ${t} 個が $${c}$ 個`).join('、')}です。`],
          [`In total $q(${m}) = ${q}$; the odd-part partitions of $${m}$ number the same, because $\\prod(1 + x^k) = \\prod(1 - x^{2k})/(1 - x^k) = \\prod 1/(1 - x^{2k-1})$.`, `合計で $q(${m}) = ${q}$ です。$\\prod(1 + x^k) = \\prod(1 - x^{2k})/(1 - x^k) = \\prod 1/(1 - x^{2k-1})$ なので、奇数の部分への分割も同じ個数です。`]],
        set: { n: m, k: 1, op: 1 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.chance(0.5) ? r.pick([5, 7, 12, 15, 22, 26, 35, 40]) : r.int(3, 40), par = parity(m), d = par.e[m] - par.o[m];
        let jj = 0; for (let k = 1; k <= 8; k++) { if (pent(k) === m) jj = k; if (pent(-k) === m) jj = -k; }
        return {
          q: [`Let $e(m)$ and $o(m)$ count the partitions of $m$ into distinct parts with an even and an odd number of parts. What is $e(${m}) - o(${m})$?`, `$e(m)$ と $o(m)$ を、$m$ を相異なる部分に分ける分割のうち、部分の個数が偶数のものと奇数のものの数とします。$e(${m}) - o(${m})$ はいくつですか。`],
          a: { type: 'int', v: d },
          hint: ['Franklin\'s involution pairs off almost everything. Is $m$ a pentagonal number $j(3j - 1)/2$ with $j = \\pm1, \\pm2, \\dots$?', 'フランクリンの対合でほとんどすべてが組になります。$m$ は五角数 $j(3j - 1)/2$（$j = \\pm1, \\pm2, \\dots$）ですか。'],
          sol: [[`Franklin's involution changes the number of parts by one, so it pairs even with odd, except for the one partition $(2k-1, \\dots, k)$ or $(2k, \\dots, k+1)$ that exists when $m = k(3k \\mp 1)/2$.`, `フランクリンの対合は部分の個数を 1 だけ変えるので、偶数と奇数を組にします。例外は、$m = k(3k \\mp 1)/2$ のときにある一つの分割 $(2k-1, \\dots, k)$ または $(2k, \\dots, k+1)$ だけです。`],
            jj ? [`$${m} = j(3j - 1)/2$ with $j = ${jj}$; the leftover partition has $${Math.abs(jj)}$ parts, so $e - o = (-1)^{${Math.abs(jj)}} = ${d}$.`, `$${m} = j(3j - 1)/2$、$j = ${jj}$ です。残る分割の部分は $${Math.abs(jj)}$ 個なので、$e - o = (-1)^{${Math.abs(jj)}} = ${d}$ です。`]
              : [`$${m}$ is not a generalized pentagonal number ($1, 2, 5, 7, 12, 15, 22, 26, 35, 40, \\dots$), so everything is paired and $e - o = 0$.`, `$${m}$ は一般五角数（$1, 2, 5, 7, 12, 15, 22, 26, 35, 40, \\dots$）ではないので、すべてが組になり $e - o = 0$ です。`],
            [`Indeed $e(${m}) = ${par.e[m]}$ and $o(${m}) = ${par.o[m]}$. This is Euler's pentagonal number theorem, coefficient by coefficient.`, `実際 $e(${m}) = ${par.e[m]}$、$o(${m}) = ${par.o[m]}$ です。これは係数ごとに見たオイラーの五角数定理です。`]],
          set: m <= 20 ? { n: m, op: 1 } : undefined,
        };
      }
      if (form === 1) {
        const m = r.int(8, 20), sc = parts(m).filter((l) => conj(l).join() === l.join()), cnt = distinctOdd(m)[m];
        return {
          q: [`How many partitions of $${m}$ are self-conjugate, $\\lambda' = \\lambda$?`, `$${m}$ の分割のうち自己共役（$\\lambda' = \\lambda$）なものはいくつありますか。`],
          a: { type: 'int', v: cnt },
          hint: ['Peel a self-conjugate diagram into hooks centered on the diagonal: each hook has an odd number of boxes, and they shrink.', '自己共役な図形を、対角線上に角をもつかぎ形に分けます。各かぎ形の箱の数は奇数で、だんだん小さくなります。'],
          sol: [['The hook through the $i$-th diagonal box has $2(\\lambda_i - i) + 1$ boxes, an odd number, and these numbers strictly decrease, so self-conjugate partitions of $n$ correspond to partitions of $n$ into distinct odd parts.', '$i$ 番目の対角の箱を通るかぎ形には $2(\\lambda_i - i) + 1$ 個の箱があり、これは奇数で、しかも真に減少します。したがって $n$ の自己共役分割は、$n$ を相異なる奇数に分ける分割と一対一に対応します。'],
            [`For $${m}$ there are $${cnt}$ of them${sc.length <= 4 ? ': ' + sc.map((l) => `$${tup(l)}$`).join(', ') : ''}.`, `$${m}$ ではその数は $${cnt}$ です${sc.length <= 4 ? '：' + sc.map((l) => `$${tup(l)}$`).join('、') : ''}。`]],
          set: { n: m, k: idxOf(parts(m), sc[0]), op: 0 },
        };
      }
      const k = r.int(2, 4), plus = r.chance(0.5), m = plus ? (k * (3 * k + 1)) / 2 : (k * (3 * k - 1)) / 2, l = Array.from({ length: k }, (_, i) => (plus ? 2 * k - i : 2 * k - 1 - i));
      return {
        q: [`Exactly one partition of $${m}$ into distinct parts is left unpaired by Franklin's involution. What is its largest part?`, `$${m}$ を相異なる部分に分ける分割のうち、フランクリンの対合で組にならないものがちょうど一つあります。その最大の部分はいくつですか。`],
        a: { type: 'int', v: l[0] },
        hint: ['The map fails only when the bottom row is the last box of the slope: all parts consecutive, with smallest part $s = \\sigma$ or $s = \\sigma + 1$.', '写像がうまくいかないのは、最下行が斜辺の最後の箱を含むときだけです。部分がすべて連続していて、最小の部分が $s = \\sigma$ または $s = \\sigma + 1$ のときです。'],
        sol: [[`With $k$ consecutive parts the slope is the whole right edge, $\\sigma = k$. The exceptions are $(2k - 1, \\dots, k)$ of size $k(3k-1)/2$ and $(2k, \\dots, k+1)$ of size $k(3k+1)/2$.`, `$k$ 個の連続した部分なら斜辺は右端全体で、$\\sigma = k$ です。例外は大きさ $k(3k-1)/2$ の $(2k - 1, \\dots, k)$ と、大きさ $k(3k+1)/2$ の $(2k, \\dots, k+1)$ です。`],
          [`$${m} = ${k}(3\\cdot ${k} ${plus ? '+' : '-'} 1)/2$, so the partition is $${tup(l)}$ and its largest part is $${l[0]}$.`, `$${m} = ${k}(3\\cdot ${k} ${plus ? '+' : '-'} 1)/2$ なので、分割は $${tup(l)}$ で、最大の部分は $${l[0]}$ です。`]],
        set: m <= 20 ? { n: m, k: idxOf(distinct(m), l), op: 1 } : undefined,
      };
    },
  ];

  /* ---------------- partn-generating ---------------- */
  Q['partn-generating'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const N = r.int(5, 40), v = Math.floor(N / 2) + 1;
        return {
          q: [`What is the coefficient of $x^{${N}}$ in $\\dfrac{1}{(1-x)(1-x^2)}$?`, `$\\dfrac{1}{(1-x)(1-x^2)}$ の $x^{${N}}$ の係数はいくつですか。`],
          a: { type: 'int', v },
          hint: ['It counts partitions of $N$ into parts $1$ and $2$: choose how many $2$s.', 'これは $N$ を $1$ と $2$ に分ける分割の数です。$2$ をいくつ使うかを選びます。'],
          sol: [[`A partition of $${N}$ into $1$s and $2$s is fixed by its number of $2$s, which can be $0, 1, \\dots, ${Math.floor(N / 2)}$.`, `$${N}$ を $1$ と $2$ に分ける分割は、$2$ の個数で決まり、その個数は $0, 1, \\dots, ${Math.floor(N / 2)}$ です。`],
            [`So the coefficient is $\\lfloor ${N}/2 \\rfloor + 1 = ${v}$: the bar at $m = ${N}$ with $K = 2$.`, `したがって係数は $\\lfloor ${N}/2 \\rfloor + 1 = ${v}$ で、$K = 2$ のときの $m = ${N}$ の棒です。`]],
          set: { K: 2, N },
        };
      }
      if (form === 1) {
        const k = r.int(1, 7), j = r.chance(0.5) ? k : -k, g = pent(j);
        return {
          q: [`Euler's recurrence uses the generalized pentagonal numbers $g_j = j(3j-1)/2$. What is $g_{${j}}$?`, `オイラーの漸化式は一般五角数 $g_j = j(3j-1)/2$ を使います。$g_{${j}}$ はいくつですか。`],
          a: { type: 'int', v: g },
          hint: ['Substitute; negative $j$ gives the second family $k(3k+1)/2$.', '代入します。負の $j$ はもう一つの系列 $k(3k+1)/2$ を与えます。'],
          sol: [[`$g_{${j}} = ${j < 0 ? `(${j})` : j}\\,(3\\cdot ${j < 0 ? `(${j})` : j} - 1)/2 = ${j < 0 ? `(${j})` : j}\\cdot ${3 * j - 1}/2 = ${g}$.`, `$g_{${j}} = ${j < 0 ? `(${j})` : j}\\,(3\\cdot ${j < 0 ? `(${j})` : j} - 1)/2 = ${j < 0 ? `(${j})` : j}\\cdot ${3 * j - 1}/2 = ${g}$ です。`],
            [`In $\\prod(1 - x^k)$ the term $x^{${g}}$ has coefficient $(-1)^{${Math.abs(j)}} = ${Math.abs(j) % 2 ? -1 : 1}$, and $p(N - ${g})$ enters $p(N)$ with sign $${Math.abs(j) % 2 ? '+' : '-'}$.`, `$\\prod(1 - x^k)$ で $x^{${g}}$ の係数は $(-1)^{${Math.abs(j)}} = ${Math.abs(j) % 2 ? -1 : 1}$ で、$p(N - ${g})$ は符号 $${Math.abs(j) % 2 ? '+' : '-'}$ で $p(N)$ に入ります。`]],
          set: { view: 0, N: Math.max(1, g) },
        };
      }
      const N = r.int(4, 30), v = Math.floor(N / 3) + 1;
      return {
        q: [`How many partitions of $${N}$ use only the parts $1$ and $3$? (This is the coefficient of $x^{${N}}$ in $1/((1-x)(1-x^3))$.)`, `$${N}$ の分割のうち、部分として $1$ と $3$ だけを使うものはいくつありますか。（これは $1/((1-x)(1-x^3))$ の $x^{${N}}$ の係数です。）`],
        a: { type: 'int', v },
        hint: ['The number of $3$s decides everything.', '$3$ の個数ですべてが決まります。'],
        sol: [[`Choose the number of $3$s, from $0$ to $\\lfloor ${N}/3 \\rfloor = ${Math.floor(N / 3)}$; the rest is $1$s.`, `$3$ の個数を $0$ から $\\lfloor ${N}/3 \\rfloor = ${Math.floor(N / 3)}$ まで選べば、残りは $1$ です。`],
          [`So there are $${v}$ such partitions: one factor $1/(1-x^k)$ per allowed part size.`, `したがってそのような分割は $${v}$ 個です。使ってよい部分の大きさごとに因子 $1/(1-x^k)$ が一つずつ対応します。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const N = r.int(9, 26), p = pTab(N), terms = [];
        for (let k = 1; pent(k) <= N; k++) { terms.push([pent(k), k % 2 ? 1 : -1]); if (pent(-k) <= N) terms.push([pent(-k), k % 2 ? 1 : -1]); }
        const given = terms.map(([g]) => `p(${N - g}) = ${p[N - g]}`).join(',\\ ');
        const expr = terms.map(([g, s], i) => (i === 0 ? '' : s > 0 ? '+' : '-') + p[N - g]).join(' ');
        return {
          q: [`Given $${given}$, use Euler's recurrence to find $p(${N})$.`, `$${given}$ のとき、オイラーの漸化式を使って $p(${N})$ を求めてください。`],
          a: { type: 'int', v: p[N] },
          hint: ['$p(N) = p(N-1) + p(N-2) - p(N-5) - p(N-7) + p(N-12) + p(N-15) - \\cdots$: signs come in pairs.', '$p(N) = p(N-1) + p(N-2) - p(N-5) - p(N-7) + p(N-12) + p(N-15) - \\cdots$ で、符号は二つずつ組になっています。'],
          sol: [[`The generalized pentagonal numbers up to $${N}$ are $${terms.map(([g]) => g).join(', ')}$, with signs $${terms.map(([, s]) => (s > 0 ? '+' : '-')).join('\\,')}$.`, `$${N}$ 以下の一般五角数は $${terms.map(([g]) => g).join(', ')}$ で、符号は $${terms.map(([, s]) => (s > 0 ? '+' : '-')).join('\\,')}$ です。`],
            [`$p(${N}) = ${expr} = ${p[N]}$.`, `$p(${N}) = ${expr} = ${p[N]}$ です。`],
            [`Only ${terms.length} earlier values were needed, because $\\prod(1-x^k)$ is so sparse.`, `$\\prod(1-x^k)$ がとても疎なので、必要な前の値は ${terms.length} 個だけでした。`]],
          set: { view: 0, N },
        };
      }
      if (form === 1) {
        const N = r.int(6, 40), v = bounded(3, N)[N];
        return {
          q: [`How many partitions of $${N}$ have every part at most $3$?`, `$${N}$ の分割のうち、すべての部分が $3$ 以下のものはいくつありますか。`],
          a: { type: 'int', v },
          hint: ['Count the choices of the number of $3$s and then of $2$s; or use the closed form, the integer nearest to $(N+3)^2/12$.', '$3$ の個数、次に $2$ の個数の選び方を数えます。$(N+3)^2/12$ に最も近い整数という公式もあります。'],
          sol: [[`With $t$ threes, the remaining $${N} - 3t$ splits into $1$s and $2$s in $\\lfloor (${N} - 3t)/2 \\rfloor + 1$ ways.`, `$3$ が $t$ 個なら、残りの $${N} - 3t$ を $1$ と $2$ に分ける方法は $\\lfloor (${N} - 3t)/2 \\rfloor + 1$ 通りです。`],
            [`Summing over $t = 0, \\dots, ${Math.floor(N / 3)}$ gives $${v}$, which is the integer nearest $(${N}+3)^2/12 = ${n(((N + 3) ** 2) / 12, 3)}$.`, `$t = 0, \\dots, ${Math.floor(N / 3)}$ について足すと $${v}$ で、これは $(${N}+3)^2/12 = ${n(((N + 3) ** 2) / 12, 3)}$ に最も近い整数です。`]],
          set: { K: 3, N },
        };
      }
      const N = r.pick([10, 20, 30, 40, 50, 60, 80, 100, 120]), v = hr(N), p = pTab(N)[N];
      return {
        q: [`Evaluate the Hardy and Ramanujan estimate $\\frac{1}{4N\\sqrt3}\\,e^{\\pi\\sqrt{2N/3}}$ at $N = ${N}$.`, `ハーディとラマヌジャンの評価式 $\\frac{1}{4N\\sqrt3}\\,e^{\\pi\\sqrt{2N/3}}$ を $N = ${N}$ で計算してください。`],
        a: { type: 'num', v, rel: 0.005 },
        hint: ['Compute the exponent $\\pi\\sqrt{2N/3}$ first.', 'まず指数 $\\pi\\sqrt{2N/3}$ を計算します。'],
        sol: [[`$\\pi\\sqrt{2\\cdot ${N}/3} = ${n(Math.PI * Math.sqrt((2 * N) / 3), 4)}$ and $4\\cdot ${N}\\sqrt3 = ${n(4 * N * Math.sqrt(3), 3)}$.`, `$\\pi\\sqrt{2\\cdot ${N}/3} = ${n(Math.PI * Math.sqrt((2 * N) / 3), 4)}$、$4\\cdot ${N}\\sqrt3 = ${n(4 * N * Math.sqrt(3), 3)}$ です。`],
          [`So the estimate is $${n(v, 4)}$, against the true $p(${N}) = ${p}$: a ratio of $${n(p / v, 4)}$, already within ${Math.round((1 - p / v) * 1000) / 10}%.`, `したがって評価値は $${n(v, 4)}$ で、真の値 $p(${N}) = ${p}$ との比は $${n(p / v, 4)}$ です。誤差はすでに ${Math.round((1 - p / v) * 1000) / 10}% 以内です。`]],
        set: { view: 1, N },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const N = r.pick([10, 25, 50, 100]);
        return {
          q: ['Give the natural logarithm of the Hardy and Ramanujan estimate $p(n) \\approx \\frac{1}{4n\\sqrt3}e^{\\pi\\sqrt{2n/3}}$ as a function of $n$.', 'ハーディとラマヌジャンの評価 $p(n) \\approx \\frac{1}{4n\\sqrt3}e^{\\pi\\sqrt{2n/3}}$ の自然対数を $n$ の関数として答えてください。'],
          a: { type: 'expr', v: 'pi*sqrt(2*n/3) - ln(4*n*sqrt(3))', vars: ['n'], dom: { n: [1, 200] }, lhs: ['$\\ln \\mathrm{HR}(n) =$', '$\\ln \\mathrm{HR}(n) =$'] },
          hint: ['The logarithm of a product is a sum, and of a quotient a difference.', '積の対数は和、商の対数は差です。'],
          sol: [['$\\ln \\mathrm{HR}(n) = \\pi\\sqrt{2n/3} - \\ln(4n\\sqrt3)$.', '$\\ln \\mathrm{HR}(n) = \\pi\\sqrt{2n/3} - \\ln(4n\\sqrt3)$ です。'],
            [`The first term dominates: $\\ln p(n)$ grows like $\\sqrt n$, so on the log scale $p(n)$ bends over, slower than any $e^{cn}$. At $n = ${N}$ it gives $${n(Math.PI * Math.sqrt((2 * N) / 3) - Math.log(4 * N * Math.sqrt(3)), 3)}$ against $\\ln p(${N}) = ${n(Math.log(pTab(N)[N]), 3)}$.`, `第 1 項が支配的です。$\\ln p(n)$ は $\\sqrt n$ のように増えるので、対数目盛で見ると $p(n)$ は曲がっていき、どんな $e^{cn}$ よりも遅く増えます。$n = ${N}$ では $${n(Math.PI * Math.sqrt((2 * N) / 3) - Math.log(4 * N * Math.sqrt(3)), 3)}$ で、$\\ln p(${N}) = ${n(Math.log(pTab(N)[N]), 3)}$ と比べられます。`]],
          set: { view: 1, N },
        };
      }
      if (form === 1) {
        const which = r.int(0, 3), Kc = which === 0 ? 2 : which === 1 ? 3 : which === 2 ? 2 : 3;
        const gen = which < 2 ? Array.from({ length: Kc }, (_, i) => (i ? `(1-x^${i + 1})` : '(1-x)')).join('*') : Array.from({ length: Kc }, (_, i) => (i ? `(1+x^${i + 1})` : '(1+x)')).join('*');
        const v = which < 2 ? `1/(${gen})` : gen;
        const words = which < 2 ? [`every part is at most $${Kc}$`, `すべての部分が $${Kc}$ 以下`] : [`the parts are distinct and at most $${Kc}$`, `部分が相異なり、すべて $${Kc}$ 以下`];
        return {
          q: [`Write the generating function $\\sum_m a_m x^m$, where $a_m$ counts the partitions of $m$ in which ${words[0]}, as a product of simple factors.`, `$a_m$ を、${words[1]}である $m$ の分割の数とします。母関数 $\\sum_m a_m x^m$ を簡単な因子の積として書いてください。`],
          a: { type: 'expr', v, vars: ['x'], dom: { x: [0.1, 0.7] }, lhs: ['$\\sum_m a_m x^m =$', '$\\sum_m a_m x^m =$'] },
          hint: [which < 2 ? 'Each allowed part size $k$ may be used any number of times: $1 + x^k + x^{2k} + \\cdots$.' : 'Each allowed part size $k$ is used at most once: $1 + x^k$.', which < 2 ? '使ってよい部分の大きさ $k$ は何回でも使えます：$1 + x^k + x^{2k} + \\cdots$。' : '使ってよい部分の大きさ $k$ は高々 1 回しか使えません：$1 + x^k$。'],
          sol: [[which < 2 ? `Choosing $m_k \\ge 0$ copies of each $k \\le ${Kc}$ contributes $x^{k m_k}$, and $\\sum_{m_k} x^{k m_k} = 1/(1 - x^k)$.` : `Each $k \\le ${Kc}$ is either absent or used once, contributing $1 + x^k$.`, which < 2 ? `各 $k \\le ${Kc}$ を $m_k \\ge 0$ 個選ぶと $x^{k m_k}$ が寄与し、$\\sum_{m_k} x^{k m_k} = 1/(1 - x^k)$ です。` : `各 $k \\le ${Kc}$ は使わないか 1 回使うかなので、$1 + x^k$ が寄与します。`],
            [`Multiplying over $k = 1, \\dots, ${Kc}$ multiplies the choices, so the answer is the product of the ${Kc} factors; each partition appears once as a product of monomials.`, `$k = 1, \\dots, ${Kc}$ について掛け合わせると選び方が掛け合わされるので、答えは ${Kc} 個の因子の積です。各分割は単項式の積としてちょうど 1 回現れます。`]],
          set: which < 2 ? { K: Kc, N: 20 } : undefined,
        };
      }
      const mi = r.int(0, 2), [mod, res] = [[5, 4], [7, 5], [11, 6]][mi];
      return {
        q: [`Ramanujan found a residue $r$ with $0 \\le r < ${mod}$ such that $p(${mod}k + r)$ is divisible by $${mod}$ for every $k \\ge 0$. What is $r$?`, `ラマヌジャンは、すべての $k \\ge 0$ について $p(${mod}k + r)$ が $${mod}$ で割り切れるような剰余 $r$（$0 \\le r < ${mod}$）を見つけました。$r$ はいくつですか。`],
        a: { type: 'int', v: res },
        hint: [`Look for the column of zeros in the table of $p(n) \\bmod ${mod}$; note that $24r \\equiv 1 \\pmod{${mod}}$.`, `$p(n) \\bmod ${mod}$ の表で 0 が並ぶ列を探します。$24r \\equiv 1 \\pmod{${mod}}$ にも注目してください。`],
        sol: [[`From the table: $p(${res}) = ${pTab(res)[res]}$, $p(${mod + res}) = ${pTab(mod + res)[mod + res]}$, $p(${2 * mod + res}) = ${pTab(2 * mod + res)[2 * mod + res]}$, all divisible by $${mod}$.`, `表から $p(${res}) = ${pTab(res)[res]}$、$p(${mod + res}) = ${pTab(mod + res)[mod + res]}$、$p(${2 * mod + res}) = ${pTab(2 * mod + res)[2 * mod + res]}$ で、すべて $${mod}$ で割り切れます。`],
          [`So $r = ${res}$, and indeed $24\\cdot ${res} = ${24 * res} \\equiv 1 \\pmod{${mod}}$: the three congruences share the form $24r \\equiv 1$, a trace of the modular form $\\eta(24\\tau)$ behind $\\sum p(n)q^{24n-1}$.`, `したがって $r = ${res}$ です。実際 $24\\cdot ${res} = ${24 * res} \\equiv 1 \\pmod{${mod}}$ で、三つの合同式はどれも $24r \\equiv 1$ の形をしています。これは $\\sum p(n)q^{24n-1}$ の背後にあるモジュラー形式 $\\eta(24\\tau)$ の名残です。`]],
        set: { view: 2, mod: mi, N: 3 * mod + res },
      };
    },
  ];

  /* ---------------- partn-plane ---------------- */
  const matTeX = (h, a, b) => `\\begin{smallmatrix}${Array.from({ length: a }, (_, i) => Array.from({ length: b }, (_, j) => h[i * b + j]).join(' & ')).join(' \\\\ ')}\\end{smallmatrix}`;
  // a random plane partition: decreasing heights built row by row
  const randPP = (r, a, b, c) => { const h = new Array(a * b).fill(0); for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) { let hi = c; if (i) hi = Math.min(hi, h[(i - 1) * b + j]); if (j) hi = Math.min(hi, h[i * b + j - 1]); h[i * b + j] = r.int(0, hi); } return h; };
  Q['partn-plane'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const b = r.int(1, 6), c = r.int(1, 6), v = binom(b + c, b);
        return {
          q: [`How many plane partitions fit in a $1 \\times ${b} \\times ${c}$ box?`, `$1 \\times ${b} \\times ${c}$ の箱に入る平面分割はいくつありますか。`],
          a: { type: 'int', v },
          hint: ['With one row, a plane partition is a decreasing sequence of $b$ heights between $0$ and $c$: a lattice path.', '1 行だけなら、平面分割は $0$ から $c$ の間の $b$ 個の高さの減少列で、格子路と同じです。'],
          sol: [[`The heights $c \\ge h_1 \\ge \\dots \\ge h_{${b}} \\ge 0$ trace a staircase path from one corner of a $${b} \\times ${c}$ rectangle to the other, made of $${b}$ steps one way and $${c}$ the other.`, `高さ $c \\ge h_1 \\ge \\dots \\ge h_{${b}} \\ge 0$ は、$${b} \\times ${c}$ の長方形の一方の角から他方の角への階段状の経路で、一方向に $${b}$ 歩、他方向に $${c}$ 歩からなります。`],
            [`There are $\\binom{${b + c}}{${b}} = ${v}$ such paths, and MacMahon's product with $a = 1$ gives the same: $\\prod_{j \\le ${b}} \\frac{j + ${c}}{j} = ${v}$.`, `そのような経路は $\\binom{${b + c}}{${b}} = ${v}$ 本で、$a = 1$ のマクマホンの積 $\\prod_{j \\le ${b}} \\frac{j + ${c}}{j} = ${v}$ も同じ値になります。`]],
          set: { a: 1, b, c, mode: 0 },
        };
      }
      if (form === 1) {
        const a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 9), t = r.int(0, 2), names = [['horizontal (blue)', '水平な（青い）'], ['orange, facing $+x$', '$+x$ 向きの（オレンジの）'], ['teal, facing $+y$', '$+y$ 向きの（青緑の）']], v = [a * b, b * c, c * a][t];
        return {
          q: [`A stack of cubes in an $${a} \\times ${b} \\times ${c}$ box is seen along $(1,1,1)$ as a lozenge tiling of a hexagon. How many ${names[t][0]} lozenges does it contain?`, `$${a} \\times ${b} \\times ${c}$ の箱の中の立方体の積み重ねを $(1,1,1)$ の方向から見ると、六角形のひし形による敷き詰めになります。${names[t][1]}ひし形は何枚ありますか。`],
          a: { type: 'int', v },
          hint: ['The visible surface (cube tops and sides, floor, walls) is a graph over each coordinate plane: a line parallel to an axis crosses it in exactly one face perpendicular to that axis.', '見えている面（立方体の上面と側面、床、壁）は、どの座標平面の上でもグラフになっています。軸に平行な直線は、その軸に垂直な面をちょうど一つ通ります。'],
          sol: [[`Project along the ${['$z$', '$x$', '$y$'][t]} axis: each of the $${v}$ unit squares of the ${['floor', 'wall $x = 0$', 'wall $y = 0$'][t]} sees exactly one face perpendicular to that axis.`, `${['$z$', '$x$', '$y$'][t]} 軸に沿って射影すると、${['床', '壁 $x = 0$', '壁 $y = 0$'][t]}の $${v}$ 個の単位正方形のそれぞれに、その軸に垂直な面がちょうど一つ見えます。`],
            [`So every stack in this box, whatever its shape, uses exactly $${v}$ of these lozenges; the three counts $${a * b}, ${b * c}, ${c * a}$ never change.`, `したがってこの箱のどの積み重ねも、形によらず、このひし形をちょうど $${v}$ 枚使います。三つの枚数 $${a * b}, ${b * c}, ${c * a}$ は決して変わりません。`]],
          set: { a, b, c },
        };
      }
      const a = 2, b = r.int(2, 3), c = r.int(2, 4), h = randPP(r, a, b, c), v = h.reduce((s, x) => s + x, 0);
      return {
        q: [`The heights of a plane partition are $${matTeX(h, a, b)}$. How many cubes does the stack contain?`, `平面分割の高さが $${matTeX(h, a, b)}$ です。積み重ねに含まれる立方体はいくつですか。`],
        a: { type: 'int', v },
        hint: ['The volume is the sum of the heights.', '体積は高さの和です。'],
        sol: [[`Each entry is the height of one column of cubes, and the rows and columns decrease, so the stack is pushed into the corner.`, `各成分は立方体の柱一本の高さで、行と列が減少しているので、積み重ねは隅に押し込まれています。`],
          [`The volume is $${h.join(' + ')} = ${v}$.`, `体積は $${h.join(' + ')} = ${v}$ です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.int(2, 3), b = r.int(2, 3), c = r.int(1, 4), v = macmahon(a, b, c);
        return {
          q: [`Use MacMahon's formula $\\prod_{i \\le a,\\, j \\le b} \\frac{i + j + c - 1}{i + j - 1}$ to count the plane partitions in a $${a} \\times ${b} \\times ${c}$ box.`, `マクマホンの公式 $\\prod_{i \\le a,\\, j \\le b} \\frac{i + j + c - 1}{i + j - 1}$ を使って、$${a} \\times ${b} \\times ${c}$ の箱に入る平面分割を数えてください。`],
          a: { type: 'int', v },
          hint: ['There is one factor for each cell $(i, j)$ of the $a \\times b$ floor.', '$a \\times b$ の床のマス $(i, j)$ ごとに因子が一つあります。'],
          sol: [[`The ${a * b} factors are $${prodTeX(a, b, c)}$.`, `${a * b} 個の因子は $${prodTeX(a, b, c)}$ です。`],
            [`Their product is $${v}$, the number shown in the readout for this box.`, `その積は $${v}$ で、この箱について読み取り欄に表示される数です。`]],
          set: { a, b, c },
        };
      }
      if (form === 1) {
        const a = r.int(2, 12), b = r.int(2, 12), c = r.int(2, 12), v = (a * b * c) / 2;
        return {
          q: [`A plane partition is chosen uniformly at random from all those in an $${a} \\times ${b} \\times ${c}$ box. What is its expected volume?`, `$${a} \\times ${b} \\times ${c}$ の箱に入る平面分割全体から一つを一様ランダムに選びます。体積の期待値はいくつですか。`],
          a: { type: 'num', v, tol: 0.01 },
          hint: ['Look at the empty space in the box: turned upside down it is another plane partition in the same box.', '箱の中の空いた部分を見ます。逆さにすると、同じ箱の別の平面分割になります。'],
          sol: [[`The complement $h'_{ij} = ${c} - h_{${a}+1-i,\\,${b}+1-j}$ is again a plane partition in the box, and $|\\pi| + |\\pi'| = abc = ${a * b * c}$.`, `補集合 $h'_{ij} = ${c} - h_{${a}+1-i,\\,${b}+1-j}$ も箱の中の平面分割で、$|\\pi| + |\\pi'| = abc = ${a * b * c}$ です。`],
            [`Complementing is a bijection, so the volume distribution is symmetric about $abc/2$ and the mean is $${n(v)}$, the dashed line in the volume chart.`, `補集合をとる操作は全単射なので、体積の分布は $abc/2$ について対称で、平均は $${n(v)}$ です。体積の図の破線です。`]],
          set: { a, b, c, mode: 1 },
        };
      }
      const vv = r.int(0, 8), q = macQ(2, 2, 2);
      return {
        q: [`Of the $20$ plane partitions in the $2 \\times 2 \\times 2$ box, how many have volume $${vv}$?`, `$2 \\times 2 \\times 2$ の箱に入る $20$ 個の平面分割のうち、体積が $${vv}$ のものはいくつありますか。`],
        a: { type: 'int', v: q[vv] },
        hint: ['Expand MacMahon\'s $q$-product $\\frac{(1-q^3)(1-q^4)^2(1-q^5)}{(1-q)(1-q^2)^2(1-q^3)}$, or list the $2 \\times 2$ matrices with entries in $\\{0,1,2\\}$ decreasing along rows and columns.', 'マクマホンの $q$ 積 $\\frac{(1-q^3)(1-q^4)^2(1-q^5)}{(1-q)(1-q^2)^2(1-q^3)}$ を展開するか、成分が $\\{0,1,2\\}$ で行と列に沿って減少する $2 \\times 2$ 行列を書き出します。'],
        sol: [[`The volume generating function is $${q.map((x, k) => (k === 0 ? '1' : `${x === 1 ? '' : x}q${k > 1 ? `^${k}` : ''}`)).join(' + ')}$.`, `体積の母関数は $${q.map((x, k) => (k === 0 ? '1' : `${x === 1 ? '' : x}q${k > 1 ? `^${k}` : ''}`)).join(' + ')}$ です。`],
          [`The coefficient of $q^{${vv}}$ is $${q[vv]}$; the coefficients add up to $20$ and read the same backwards, because of the complement symmetry.`, `$q^{${vv}}$ の係数は $${q[vv]}$ です。係数の和は $20$ で、補集合の対称性により逆から読んでも同じです。`]],
        set: { a: 2, b: 2, c: 2 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        return {
          q: ['Find the number of plane partitions in a $2 \\times 2 \\times c$ box as a polynomial in $c$.', '$2 \\times 2 \\times c$ の箱に入る平面分割の数を、$c$ の多項式として求めてください。'],
          a: { type: 'expr', v: '(c+1)*(c+2)^2*(c+3)/12', vars: ['c'], dom: { c: [1, 8] }, lhs: ['$N(c) =$', '$N(c) =$'] },
          hint: ['MacMahon\'s product has four factors, for $(i, j) = (1,1), (1,2), (2,1), (2,2)$.', 'マクマホンの積には $(i, j) = (1,1), (1,2), (2,1), (2,2)$ の四つの因子があります。'],
          sol: [['The factors are $\\frac{c+1}{1}$, $\\frac{c+2}{2}$, $\\frac{c+2}{2}$, $\\frac{c+3}{3}$.', '因子は $\\frac{c+1}{1}$、$\\frac{c+2}{2}$、$\\frac{c+2}{2}$、$\\frac{c+3}{3}$ です。'],
            ['So $N(c) = \\frac{(c+1)(c+2)^2(c+3)}{12}$: $6, 20, 50, 105$ for $c = 1, 2, 3, 4$. A degree-4 polynomial, one degree per cell of the floor.', 'したがって $N(c) = \\frac{(c+1)(c+2)^2(c+3)}{12}$ で、$c = 1, 2, 3, 4$ では $6, 20, 50, 105$ です。床のマス一つにつき次数が一つの、4 次多項式です。']],
          set: { a: 2, b: 2, c: r.int(1, 6) },
        };
      }
      if (form === 1) {
        const m = r.int(3, 10), c = pp(m);
        return {
          q: [`How many plane partitions of $${m}$ are there (stacks of $${m}$ cubes in the corner of a room, with no box)?`, `$${m}$ の平面分割（箱のない部屋の隅に積んだ $${m}$ 個の立方体の積み重ね）はいくつありますか。`],
          a: { type: 'int', v: c[m] },
          hint: ['MacMahon\'s generating function is $\\prod_{k \\ge 1} (1 - q^k)^{-k}$: expand it up to $q^{' + m + '}$.', 'マクマホンの母関数は $\\prod_{k \\ge 1} (1 - q^k)^{-k}$ です。$q^{' + m + '}$ まで展開します。'],
          sol: [[`Letting the box grow in every direction, MacMahon's product becomes $\\prod_{k \\ge 1}(1-q^k)^{-k}$: the factor $1/(1-q^k)$ appears once for each of the $k$ cells with $i + j - 1 = k$.`, `箱をあらゆる方向に大きくすると、マクマホンの積は $\\prod_{k \\ge 1}(1-q^k)^{-k}$ になります。因子 $1/(1-q^k)$ は $i + j - 1 = k$ となる $k$ 個のマスごとに一つずつ現れます。`],
            [`Its coefficients begin $${c.join(', ')}$, so there are $${c[m]}$ plane partitions of $${m}$, against only $p(${m}) = ${pTab(m)[m]}$ ordinary ones.`, `係数は $${c.join(', ')}$ と始まるので、$${m}$ の平面分割は $${c[m]}$ 個です。通常の分割 $p(${m}) = ${pTab(m)[m]}$ よりずっと多いのです。`]],
        };
      }
      const c = r.int(1, 8), N = ((c + 1) * (c + 2) ** 2 * (c + 3)) / 12;
      return {
        q: [`A $2 \\times 2 \\times c$ box holds exactly $${N}$ plane partitions. What is $c$?`, `$2 \\times 2 \\times c$ の箱にちょうど $${N}$ 個の平面分割が入ります。$c$ はいくつですか。`],
        a: { type: 'int', v: c },
        hint: ['The count $\\frac{(c+1)(c+2)^2(c+3)}{12}$ increases with $c$; try values, or note that it is close to $(c + 2)^4/12$.', '個数 $\\frac{(c+1)(c+2)^2(c+3)}{12}$ は $c$ とともに増えます。値を試すか、$(c + 2)^4/12$ に近いことを使います。'],
        sol: [[`$(c+2)^4 \\approx 12\\cdot ${N} = ${12 * N}$ suggests $c + 2 \\approx ${n(Math.pow(12 * N, 0.25), 2)}$.`, `$(c+2)^4 \\approx 12\\cdot ${N} = ${12 * N}$ から $c + 2 \\approx ${n(Math.pow(12 * N, 0.25), 2)}$ と見当がつきます。`],
          [`Check: $\\frac{${c + 1}\\cdot ${c + 2}^2\\cdot ${c + 3}}{12} = ${N}$, so $c = ${c}$. The count grows strictly, so no other $c$ works.`, `確かめると $\\frac{${c + 1}\\cdot ${c + 2}^2\\cdot ${c + 3}}{12} = ${N}$ なので $c = ${c}$ です。個数は真に増加するので、他の $c$ はありません。`]],
        set: { a: 2, b: 2, c },
      };
    },
  ];
})();
