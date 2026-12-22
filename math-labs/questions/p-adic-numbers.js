'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;

  /* ---------- small exact helpers (generators must not depend on the topic module) ---------- */
  const PR = [2, 3, 5, 7], HP = [2, 3, 5, 7, 11, 13];
  const mod = (a, m) => ((a % m) + m) % m;
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const vp = (x, p) => { if (x === 0) return Infinity; let v = 0; while (x % p === 0) { x /= p; v++; } return v; };
  const digitsOf = (x, p, K) => { const d = []; for (let k = 0; k < K; k++) { const r = mod(x, p); d.push(r); x = (x - r) / p; } return d; };
  const dstr = (ds) => ds.slice().reverse().join('');
  const invp = (a, p) => { for (let x = 1; x < p; x++) if (mod(a * x, p) === 1) return x; return 0; };
  const pw = (p, e) => (e === 0 ? '1' : `${p}^{-${e}}`);
  const fr = (a, b) => { if (b < 0) { a = -a; b = -b; } const g = gcd(a, b) || 1; a /= g; b /= g; return b === 1 ? `${a}` : `${a < 0 ? '-' : ''}\\frac{${Math.abs(a)}}{${b}}`; };
  const red = (a, b) => { if (b < 0) { a = -a; b = -b; } const g = gcd(a, b) || 1; return [a / g, b / g]; };
  const ord = (p, b) => { let x = p % b, k = 1; while (x !== 1) { x = (x * p) % b; k++; } return k; };
  function expand(a, b, p, N) {   // digits of a/b in Z_p (p not dividing b), with preperiod and period
    [a, b] = red(a, b); const ib = invp(mod(b, p), p), seen = new Map(), d = []; let A = a, pre = -1, per = 0;
    for (let k = 0; k < 400; k++) {
      if (pre < 0) { if (seen.has(A)) { pre = seen.get(A); per = k - pre; } else seen.set(A, k); }
      if (k >= N && pre >= 0) break;
      const x = mod(A * ib, p); d.push(x); A = (A - x * b) / p;
    }
    return { d, pre, per, a, b };
  }
  const sqrtsModP = (u, p) => { const r = []; for (let x = 1; x < p; x++) if (mod(x * x - u, p) === 0) r.push(x); return r; };
  function liftSqrt(u, p, K, x0) {   // the root mod p^K of x^2 = u that is x0 mod p (p odd)
    let x = x0, pk = p;
    for (let k = 1; k < K; k++) { for (let t = 0; t < p; t++) { const y = x + t * pk; if (mod(y * y - u, pk * p) === 0) { x = y; break; } } pk *= p; }
    return x;
  }
  const QD = (en, ja) => [en, ja];

  /* ---------------- padic-ultrametric ---------------- */
  Q['padic-ultrametric'] = [
    (r) => {
      const form = r.int(0, 2), pi = r.int(0, 3), p = PR[pi];
      const e = r.int(1, p === 2 ? 6 : p === 3 ? 4 : 2), m = r.pick([1, 2, 3, 4, 6, 7, 8, 11, 13].filter((x) => x % p)) * r.sign(), N = m * p ** e;
      if (form === 0) return {
        q: QD(`What is $v_{${p}}(${N})$, the exponent of ${p} in $${N}$?`, `$${N}$ に含まれる ${p} の指数 $v_{${p}}(${N})$ はいくらですか。`),
        a: { type: 'int', v: e },
        hint: QD(`Divide by ${p} until the quotient is no longer divisible.`, `割り切れなくなるまで ${p} で割ります。`),
        sol: [QD(`$${N} = ${p}^{${e}} \\cdot ${m < 0 ? `(${m})` : m}$ and $${p} \\nmid ${Math.abs(m)}$.`, `$${N} = ${p}^{${e}} \\cdot ${m < 0 ? `(${m})` : m}$ で、$${p} \\nmid ${Math.abs(m)}$ です。`), QD(`So $v_{${p}}(${N}) = ${e}$: on the tree, $${N}$ and $0$ travel together down to level ${e}.`, `したがって $v_{${p}}(${N}) = ${e}$ です。木の上では $${N}$ と $0$ が段 ${e} まで同じ道を進みます。`)],
        ...(Math.abs(N) <= 999 ? { set: { p: pi, x: N, y: 0 } } : {}),
      };
      if (form === 1) return {
        q: QD(`Find the ${p}-adic absolute value $|${N}|_{${p}}$.`, `${p} 進絶対値 $|${N}|_{${p}}$ を求めてください。`),
        a: { type: 'num', v: p ** -e, show: `${p}^{-${e}}` },
        hint: QD(`$|x|_p = p^{-v_p(x)}$: more factors of $p$ make a number smaller.`, `$|x|_p = p^{-v_p(x)}$ です。$p$ の因数が多いほど小さくなります。`),
        sol: [QD(`$${N} = ${p}^{${e}} \\cdot ${m < 0 ? `(${m})` : m}$, so $v_{${p}}(${N}) = ${e}$.`, `$${N} = ${p}^{${e}} \\cdot ${m < 0 ? `(${m})` : m}$ なので $v_{${p}}(${N}) = ${e}$ です。`), QD(`$|${N}|_{${p}} = ${p}^{-${e}} = ${n(p ** -e, 6)}$; the sign and the factor $${Math.abs(m)}$ do not matter.`, `$|${N}|_{${p}} = ${p}^{-${e}} = ${n(p ** -e, 6)}$ です。符号や因数 $${Math.abs(m)}$ は関係しません。`)],
        ...(Math.abs(N) <= 999 ? { set: { p: pi, x: N, y: 0 } } : {}),
      };
      const x = r.int(-200, 400), d0 = mod(x, p);
      return {
        q: QD(`On level 1 of the tree of $\\mathbb Z_{${p}}$ there are ${p} discs, one for each last digit $0, \\dots, ${p - 1}$. Which last digit does the disc containing $${x}$ have?`, `$\\mathbb Z_{${p}}$ の木の段 1 には、末尾の桁 $0, \\dots, ${p - 1}$ ごとに ${p} 個の円板があります。$${x}$ を含む円板の末尾の桁はいくつですか。`),
        a: { type: 'int', v: d0 },
        hint: QD(`The last ${p}-adic digit is the remainder in $0, \\dots, ${p - 1}$, also for negative numbers.`, `${p} 進の末尾の桁は $0, \\dots, ${p - 1}$ の範囲の余りで、負の数でも同じです。`),
        sol: [QD(`$${x} = ${p} \\cdot ${(x - d0) / p} + ${d0}$ with $0 \\le ${d0} < ${p}$.`, `$${x} = ${p} \\cdot ${(x - d0) / p} + ${d0}$ で、$0 \\le ${d0} < ${p}$ です。`), QD(`So $${x}$ lies in the disc $${d0} + ${p}\\mathbb Z_{${p}}$, of radius $${p}^{-1}$.`, `したがって $${x}$ は半径 $${p}^{-1}$ の円板 $${d0} + ${p}\\mathbb Z_{${p}}$ にあります。`)],
        set: { p: pi, x },
      };
    },
    (r) => {
      const form = r.int(0, 2), pi = r.int(0, 3), p = PR[pi], K = { 2: 5, 3: 4, 5: 3, 7: 3 }[p];
      const x = r.int(-60, 120), e = r.int(0, K), m = r.pick([1, 2, -1, -2].filter((t) => t % p)), y = x + m * p ** e;
      if (form === 0) return {
        q: QD(`Compute $|x - y|_{${p}}$ for $x = ${x}$ and $y = ${y}$.`, `$x = ${x}$、$y = ${y}$ のとき、$|x - y|_{${p}}$ を求めてください。`),
        a: { type: 'num', v: p ** -e, show: pw(p, e) },
        hint: QD('Factor the difference and count the factors of $p$.', '差を因数分解し、$p$ の因数を数えます。'),
        sol: [QD(`$x - y = ${x - y} = ${p}^{${e}} \\cdot ${-m < 0 ? `(${-m})` : -m}$.`, `$x - y = ${x - y} = ${p}^{${e}} \\cdot ${-m < 0 ? `(${-m})` : -m}$ です。`), QD(`So $|x - y|_{${p}} = ${pw(p, e)}$: the two paths part at level ${e}.`, `したがって $|x - y|_{${p}} = ${pw(p, e)}$ で、二つの道は段 ${e} で分かれます。`)],
        set: { p: pi, x, y },
      };
      if (form === 1) {
        const dx = dstr(digitsOf(x, p, K + 1)), dy = dstr(digitsOf(y, p, K + 1));
        return {
          q: QD(`In base ${p} the last ${K + 1} digits of $x$ and $y$ are $\\dots ${dx}$ and $\\dots ${dy}$. At which level of the tree do their paths part?`, `${p} 進法で $x$ と $y$ の末尾 ${K + 1} 桁は $\\dots ${dx}$ と $\\dots ${dy}$ です。木のどの段で二つの道は分かれますか。`),
          a: { type: 'int', v: e },
          hint: QD('Read from the right and find the first digit where they differ.', '右から読み、最初に異なる桁を探します。'),
          sol: [e === 0 ? QD('The last digits, in position 0, already differ.', '位置 0 の末尾の桁がすでに異なります。') : QD(`Counting from position 0 on the right, the digits agree in positions $0$ to $${e - 1}$ and first differ in position ${e}.`, `右端を位置 0 として数えると、位置 $0$ から $${e - 1}$ までは一致し、位置 ${e} で初めて異なります。`), QD(`So the paths part at level ${e}, and $|x - y|_{${p}} = ${pw(p, e)}$.`, `したがって道は段 ${e} で分かれ、$|x - y|_{${p}} = ${pw(p, e)}$ です。`)],
          set: { p: pi, x, y },
        };
      }
      const f = r.int(0, K); let c = r.pick([1, 2, -1].filter((t) => t % p)); if (f === e && c === m) c = -c;
      const z = x + c * p ** f, dd = [vp(x - y, p), vp(y - z, p), vp(x - z, p)];
      const big = Math.min(...dd);
      return {
        q: QD(`For $x = ${x}$, $y = ${y}$, $z = ${z}$, what is the largest of $|x-y|_{${p}}$, $|y-z|_{${p}}$, $|x-z|_{${p}}$?`, `$x = ${x}$、$y = ${y}$、$z = ${z}$ のとき、$|x-y|_{${p}}$、$|y-z|_{${p}}$、$|x-z|_{${p}}$ のうち最大のものはいくらですか。`),
        a: { type: 'num', v: p ** -big, show: pw(p, big) },
        hint: QD('Compute the three valuations; the largest distance has the smallest valuation, and it appears twice.', '三つの付値を計算します。最大の距離は付値が最小のもので、二回現れます。'),
        sol: [QD(`$v_{${p}}(x-y) = ${dd[0]}$, $v_{${p}}(y-z) = ${dd[1]}$, $v_{${p}}(x-z) = ${dd[2]}$.`, `$v_{${p}}(x-y) = ${dd[0]}$、$v_{${p}}(y-z) = ${dd[1]}$、$v_{${p}}(x-z) = ${dd[2]}$ です。`), QD(`The largest distance is $${pw(p, big)}$, and it occurs at least twice: the triangle is isosceles, as every ${p}-adic triangle is.`, `最大の距離は $${pw(p, big)}$ で、少なくとも二回現れます。${p} 進の三角形はどれも二等辺三角形です。`)],
        set: { p: pi, x, y, z },
      };
    },
    (r) => {
      const form = r.int(0, 3), pi = r.int(0, 3), p = PR[pi];
      if (form === 0) {
        const maxe = p === 7 ? 2 : 3, a = r.int(0, maxe), b = r.pick([0, 1, 2, 3].filter((t) => t <= maxe && t !== a));
        const c = Math.min(a, b), x = r.int(-30, 60), y = x + p ** a, z = y + (p === 2 ? 1 : r.pick([1, 2])) * p ** b;
        return {
          q: QD(`In $\\mathbb Z_{${p}}$, $|x - y|_{${p}} = ${pw(p, a)}$ and $|y - z|_{${p}} = ${pw(p, b)}$. What is $|x - z|_{${p}}$?`, `$\\mathbb Z_{${p}}$ で $|x - y|_{${p}} = ${pw(p, a)}$、$|y - z|_{${p}} = ${pw(p, b)}$ です。$|x - z|_{${p}}$ はいくらですか。`),
          a: { type: 'num', v: p ** -c, show: pw(p, c) },
          hint: QD('When two sides differ, the strong triangle inequality is an equality.', '2 辺が異なるとき、強い三角不等式は等式になります。'),
          sol: [QD(`$x - z = (x - y) + (y - z)$, and the two terms have different valuations $${a}$ and $${b}$.`, `$x - z = (x - y) + (y - z)$ で、二つの項の付値 $${a}$ と $${b}$ は異なります。`), QD(`Then the valuation of the sum is the smaller one, $${c}$, so $|x - z|_{${p}} = ${pw(p, c)} = \\max(${pw(p, a)}, ${pw(p, b)})$.`, `このとき和の付値は小さい方の $${c}$ なので、$|x - z|_{${p}} = ${pw(p, c)} = \\max(${pw(p, a)}, ${pw(p, b)})$ です。`), QD(`For example $x = ${x}$, $y = ${y}$, $z = ${z}$ on the figure.`, `たとえば図の $x = ${x}$、$y = ${y}$、$z = ${z}$ がその例です。`)],
          set: { p: pi, x, y, z },
        };
      }
      if (form === 1) {
        const Nn = r.int(3, 6), k = r.int(1, Nn - 1), x = r.int(0, 50);
        return {
          q: QD(`How many integers $t$ with $0 \\le t < ${p}^{${Nn}}$ satisfy $|t - ${x}|_{${p}} \\le ${p}^{-${k}}$?`, `$0 \\le t < ${p}^{${Nn}}$ の整数 $t$ のうち、$|t - ${x}|_{${p}}  \\le ${p}^{-${k}}$ を満たすものはいくつですか。`),
          a: { type: 'int', v: p ** (Nn - k) },
          hint: QD(`The condition says $t \\equiv ${x} \\pmod{${p}^{${k}}}$.`, `条件は $t \\equiv ${x} \\pmod{${p}^{${k}}}$ ということです。`),
          sol: [QD(`$|t - ${x}|_{${p}} \\le ${p}^{-${k}}$ means $${p}^{${k}} \\mid t - ${x}$: one residue class mod $${p}^{${k}}$, a disc on level ${k}.`, `$|t - ${x}|_{${p}} \\le ${p}^{-${k}}$ は $${p}^{${k}} \\mid t - ${x}$ を意味します。$${p}^{${k}}$ を法とする一つの剰余類、つまり段 ${k} の円板です。`), QD(`Each class meets $[0, ${p}^{${Nn}})$ in $${p}^{${Nn - k}} = ${p ** (Nn - k)}$ integers: the leaves below that disc after ${Nn} levels.`, `各類は $[0, ${p}^{${Nn}})$ と $${p}^{${Nn - k}} = ${p ** (Nn - k)}$ 個の整数で交わります。${Nn} 段目でその円板の下にある葉の数です。`)],
        };
      }
      if (form === 2) {
        const N = r.int(10, 80); let v = 0, s = []; for (let q = p; q <= N; q *= p) { v += Math.floor(N / q); s.push(`\\lfloor ${N}/${q} \\rfloor`); }
        return {
          q: QD(`Find $|${N}!|_{${p}}$ as a power of ${p}.`, `$|${N}!|_{${p}}$ を ${p} のべきとして求めてください。`),
          a: { type: 'num', v: p ** -v, show: `${p}^{-${v}}` },
          hint: QD(`Legendre: $v_p(N!) = \\sum_{i \\ge 1} \\lfloor N/p^i \\rfloor$, counting multiples of $p$, then of $p^2$, and so on.`, `ルジャンドルの公式 $v_p(N!) = \\sum_{i \\ge 1} \\lfloor N/p^i \\rfloor$ を使います。$p$ の倍数、$p^2$ の倍数、と順に数えます。`),
          sol: [QD(`$v_{${p}}(${N}!) = ${s.join(' + ')} = ${v}$.`, `$v_{${p}}(${N}!) = ${s.join(' + ')} = ${v}$ です。`), QD(`So $|${N}!|_{${p}} = ${p}^{-${v}}$: factorials are ${p}-adically small, and $N! \\to 0$ in $\\mathbb Q_{${p}}$.`, `したがって $|${N}!|_{${p}} = ${p}^{-${v}}$ です。階乗は ${p} 進的に小さく、$\\mathbb Q_{${p}}$ で $N! \\to 0$ となります。`)],
        };
      }
      const rad = r.int(1, 3);
      return {
        q: QD(`Two closed discs in $\\mathbb Z_{${p}}$, one of radius $${p}^{-${rad}}$ and one of radius $${p}^{-${rad + 1}}$, have a point in common. What follows?`, `$\\mathbb Z_{${p}}$ の二つの閉円板（半径 $${p}^{-${rad}}$ と $${p}^{-${rad + 1}}$）が共通の点をもちます。何が言えますか。`),
        a: { type: 'choice', v: 0, opts: [QD('The smaller disc lies inside the larger one.', '小さい円板は大きい円板の中に含まれる。'), QD('They overlap in a lens, as discs in the plane do.', '平面の円板のように、レンズ形に重なる。'), QD('They meet in exactly one point.', 'ちょうど 1 点で交わる。'), QD('Their centers must be the same point.', '中心は同じ点でなければならない。')] },
        hint: QD('Every point of a disc is a center of it.', '円板のどの点も、その円板の中心です。'),
        sol: [QD(`Let $c$ be a common point. Since every point of a ${p}-adic disc is a center, both discs are centered at $c$.`, `共通の点を $c$ とします。${p} 進の円板ではどの点も中心なので、二つの円板はどちらも $c$ を中心とします。`), QD(`Two discs with the same center are nested, so the smaller lies in the larger. Their given centers can still differ, since any point inside works.`, `中心が同じ二つの円板は入れ子になるので、小さい方が大きい方に含まれます。内部のどの点も中心になれるので、与えられた中心は異なっていてもかまいません。`)],
      };
    },
  ];

  /* ---------------- padic-hensel ---------------- */
  // a unit square u in the slider range [-40, 60] with root x0 mod p (the smaller root, so branch 0)
  const unitSquare = (r, p) => {
    for (let t = 0; t < 50; t++) { const u = r.int(-40, 60); if (u % p === 0) continue; const rt = sqrtsModP(u, p); if (rt.length) return { u, x0: rt[0], x1: rt[1] }; }
    return { u: 1 + p, x0: 1, x1: p - 1 };
  };
  Q['padic-hensel'] = [
    (r) => {
      const form = r.int(0, 2), pi = r.int(1, 5), p = HP[pi];
      if (form === 0) {
        const a = r.int(1, p - 1), yes = sqrtsModP(a, p).length > 0, sq = [...new Set(Array.from({ length: p - 1 }, (_, i) => mod((i + 1) ** 2, p)))].sort((x, y) => x - y);
        return {
          q: QD(`Is $${a}$ a square modulo $${p}$, so that $x^2 \\equiv ${a} \\pmod{${p}}$ has a solution to start lifting from?`, `$${a}$ は $${p}$ を法として平方数ですか。つまり、持ち上げの出発点となる $x^2 \\equiv ${a} \\pmod{${p}}$ の解がありますか。`),
          a: { type: 'choice', v: yes ? 0 : 1, opts: [QD('Yes', 'はい'), QD('No', 'いいえ')], fixed: true },
          hint: QD(`Square $1, 2, \\dots, ${(p - 1) / 2}$ modulo ${p}; the others give the same squares.`, `$1, 2, \\dots, ${(p - 1) / 2}$ を ${p} を法として 2 乗します。残りは同じ平方を与えます。`),
          sol: [QD(`The nonzero squares mod ${p} are $${sq.join(', ')}$.`, `${p} を法とする 0 でない平方は $${sq.join(', ')}$ です。`), QD(yes ? `$${a}$ is among them, so a root mod ${p} exists and Hensel's lemma lifts it to $\\mathbb Z_{${p}}$.` : `$${a}$ is not among them, so $\\sqrt{${a}}$ is not in $\\mathbb Z_{${p}}$: there is nothing to lift.`, yes ? `$${a}$ はその中にあるので ${p} を法とする根があり、ヘンゼルの補題でそれを $\\mathbb Z_{${p}}$ へ持ち上げられます。` : `$${a}$ はその中にないので、$\\sqrt{${a}}$ は $\\mathbb Z_{${p}}$ にありません。持ち上げるものがありません。`)],
          set: { p: pi, a },
        };
      }
      if (form === 1) {
        const { u, x0 } = unitSquare(r, p);
        return {
          q: QD(`Find the smallest positive solution of $x^2 \\equiv ${u} \\pmod{${p}}$.`, `$x^2 \\equiv ${u} \\pmod{${p}}$ の最小の正の解を求めてください。`),
          a: { type: 'int', v: x0 },
          hint: QD(`First reduce: $${u} \\equiv ${mod(u, p)} \\pmod{${p}}$.`, `まず $${u} \\equiv ${mod(u, p)} \\pmod{${p}}$ と簡単にします。`),
          sol: [QD(`$${x0}^2 = ${x0 * x0} \\equiv ${mod(u, p)} \\pmod{${p}}$, and no smaller positive $x$ works.`, `$${x0}^2 = ${x0 * x0} \\equiv ${mod(u, p)} \\pmod{${p}}$ で、これより小さい正の $x$ は解ではありません。`), QD(`The other root is $${p} - ${x0} = ${p - x0}$; each is the first digit of one of the two square roots of $${u}$ in $\\mathbb Z_{${p}}$.`, `もう一つの根は $${p} - ${x0} = ${p - x0}$ です。どちらも $\\mathbb Z_{${p}}$ での $${u}$ の二つの平方根の、それぞれ最初の桁です。`)],
          set: { p: pi, a: u, root: 0 },
        };
      }
      const { u, x0 } = unitSquare(r, p), d = mod(2 * x0, p);
      return {
        q: QD(`$x_0 = ${x0}$ solves $x^2 \\equiv ${u} \\pmod{${p}}$. For $f(x) = x^2 - ${u < 0 ? `(${u})` : u}$, what is $f'(x_0) \\bmod ${p}$?`, `$x_0 = ${x0}$ は $x^2 \\equiv ${u} \\pmod{${p}}$ の解です。$f(x) = x^2 - ${u < 0 ? `(${u})` : u}$ について、$f'(x_0) \\bmod ${p}$ はいくらですか。`),
        a: { type: 'int', v: d },
        hint: QD(`$f'(x) = 2x$.`, `$f'(x) = 2x$ です。`),
        sol: [QD(`$f'(${x0}) = ${2 * x0} \\equiv ${d} \\pmod{${p}}$.`, `$f'(${x0}) = ${2 * x0} \\equiv ${d} \\pmod{${p}}$ です。`), QD(`It is not $0$ mod ${p}, so the root is simple and Hensel's lemma applies: it lifts to exactly one root in $\\mathbb Z_{${p}}$.`, `${p} を法として $0$ ではないので単根で、ヘンゼルの補題が使えます。$\\mathbb Z_{${p}}$ のただ一つの根へ持ち上がります。`)],
        set: { p: pi, a: u, root: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2), pi = r.int(1, 3), p = HP[pi];
      if (form === 0) {
        const { u, x0 } = unitSquare(r, p), x2 = liftSqrt(u, p, 2, x0), t = (x2 - x0) / p, c = (x0 * x0 - u) / p;
        return {
          q: QD(`$x_1 = ${x0}$ solves $x^2 \\equiv ${u} \\pmod{${p}}$. Find the solution $x_2$ of $x^2 \\equiv ${u} \\pmod{${p * p}}$ with $0 \\le x_2 < ${p * p}$ and $x_2 \\equiv ${x0} \\pmod{${p}}$.`, `$x_1 = ${x0}$ は $x^2 \\equiv ${u} \\pmod{${p}}$ の解です。$x^2 \\equiv ${u} \\pmod{${p * p}}$ の解 $x_2$ で、$0 \\le x_2 < ${p * p}$ かつ $x_2 \\equiv ${x0} \\pmod{${p}}$ となるものを求めてください。`),
          a: { type: 'int', v: x2 },
          hint: QD(`Write $x_2 = ${x0} + ${p}t$ and expand; only the terms up to $${p}^1$ matter mod $${p * p}$.`, `$x_2 = ${x0} + ${p}t$ とおいて展開します。$${p * p}$ を法とすると $${p}^1$ の項までしか効きません。`),
          sol: [QD(`$(${x0} + ${p}t)^2 - ${u < 0 ? `(${u})` : u} \\equiv ${x0 * x0 - u} + ${2 * x0 * p}t \\pmod{${p * p}}$, and $${x0 * x0 - u} = ${p} \\cdot ${c}$.`, `$(${x0} + ${p}t)^2 - ${u < 0 ? `(${u})` : u} \\equiv ${x0 * x0 - u} + ${2 * x0 * p}t \\pmod{${p * p}}$ で、$${x0 * x0 - u} = ${p} \\cdot ${c}$ です。`), QD(`Dividing by ${p}: $${c} + ${2 * x0}t \\equiv 0 \\pmod{${p}}$, so $t \\equiv ${t}$.`, `${p} で割ると $${c} + ${2 * x0}t \\equiv 0 \\pmod{${p}}$ なので、$t \\equiv ${t}$ です。`), QD(`$x_2 = ${x0} + ${p} \\cdot ${t} = ${x2}$, and indeed $${x2}^2 - ${u < 0 ? `(${u})` : u} = ${x2 * x2 - u}$ is divisible by $${p * p}$.`, `$x_2 = ${x0} + ${p} \\cdot ${t} = ${x2}$ で、実際 $${x2}^2 - ${u < 0 ? `(${u})` : u} = ${x2 * x2 - u}$ は $${p * p}$ で割り切れます。`)],
          set: { p: pi, a: u, root: 0, n: 2 },
        };
      }
      if (form === 1) {
        const { u, x0 } = unitSquare(r, p), x2 = liftSqrt(u, p, 2, x0), x3 = liftSqrt(u, p, 3, x0), t = (x3 - x2) / (p * p);
        return {
          q: QD(`$x_2 = ${x2}$ solves $x^2 \\equiv ${u} \\pmod{${p * p}}$. Its square root in $\\mathbb Z_{${p}}$ continues with which digit $t$ in position 2, so that $x_3 = ${x2} + ${p * p}t$ solves the congruence mod $${p ** 3}$?`, `$x_2 = ${x2}$ は $x^2 \\equiv ${u} \\pmod{${p * p}}$ の解です。$\\mathbb Z_{${p}}$ の平方根は位置 2 でどの桁 $t$ に続き、$x_3 = ${x2} + ${p * p}t$ が $${p ** 3}$ を法として解になりますか。`),
          a: { type: 'int', v: t },
          hint: QD(`Solve $\\frac{x_2^2 - ${u < 0 ? `(${u})` : u}}{${p * p}} + 2x_2 t \\equiv 0 \\pmod{${p}}$.`, `$\\frac{x_2^2 - ${u < 0 ? `(${u})` : u}}{${p * p}} + 2x_2 t \\equiv 0 \\pmod{${p}}$ を解きます。`),
          sol: [QD(`$\\frac{${x2}^2 - ${u < 0 ? `(${u})` : u}}{${p * p}} = ${(x2 * x2 - u) / (p * p)}$ and $2x_2 = ${2 * x2} \\equiv ${mod(2 * x2, p)} \\pmod{${p}}$.`, `$\\frac{${x2}^2 - ${u < 0 ? `(${u})` : u}}{${p * p}} = ${(x2 * x2 - u) / (p * p)}$、$2x_2 = ${2 * x2} \\equiv ${mod(2 * x2, p)} \\pmod{${p}}$ です。`), QD(`The congruence gives $t = ${t}$, so $x_3 = ${x3}$; the two digits found before are untouched.`, `合同式から $t = ${t}$ で、$x_3 = ${x3}$ です。前に求めた 2 桁はそのまま残ります。`)],
          set: { p: pi, a: u, root: 0, n: 3 },
        };
      }
      const c0 = r.int(1, 4), s = r.int(2, 5);
      return {
        q: QD(`For an odd prime $p$, Newton's step $x \\mapsto x - \\frac{x^2 - a}{2x}$ starts from a guess correct to $${c0}$ ${p}-adic digit${c0 > 1 ? 's' : ''}. How many digits are guaranteed correct after $${s}$ steps?`, `奇素数 $p$ について、ニュートン法の一歩 $x \\mapsto x - \\frac{x^2 - a}{2x}$ を、${p} 進で $${c0}$ 桁正しい初期値から始めます。$${s}$ 歩後に正しいと保証される桁数はいくつですか。`),
        a: { type: 'int', v: c0 * 2 ** s },
        hint: QD('If $x = \\alpha + e$ with $|e|_p = p^{-c}$, the new error is $e^2/(2x)$.', '$x = \\alpha + e$、$|e|_p = p^{-c}$ なら、新しい誤差は $e^2/(2x)$ です。'),
        sol: [QD('With $x = \\alpha + e$, $x - \\frac{x^2 - \\alpha^2}{2x} - \\alpha = \\frac{e^2}{2x}$, and $2x$ is a unit, so the valuation of the error doubles.', '$x = \\alpha + e$ とすると $x - \\frac{x^2 - \\alpha^2}{2x} - \\alpha = \\frac{e^2}{2x}$ で、$2x$ は単数なので誤差の付値は 2 倍になります。'), QD(`After $${s}$ steps: $${c0} \\cdot 2^{${s}} = ${c0 * 2 ** s}$ digits, against $${c0 + s}$ for digit by digit.`, `$${s}$ 歩後は $${c0} \\cdot 2^{${s}} = ${c0 * 2 ** s}$ 桁で、1 桁ずつなら $${c0 + s}$ 桁です。`)],
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const m = r.int(0, 1), uu = r.pick([1, 3, 5, 7, 9, 11, -1, -3, -5, -7, 13, -15]), a = uu * 4 ** m, yes = mod(uu, 8) === 1;
        return {
          q: QD(`Does $${a}$ have a square root in $\\mathbb Z_2$?`, `$${a}$ は $\\mathbb Z_2$ に平方根をもちますか。`),
          a: { type: 'choice', v: yes ? 0 : 1, opts: [QD('Yes', 'はい'), QD('No', 'いいえ')], fixed: true },
          hint: QD('Strip factors of 4, then look at the odd part modulo 8, not modulo 2.', '4 の因数を取り除き、奇数部分を 2 ではなく 8 を法として見ます。'),
          sol: [QD(`$${a} = ${m ? '4 \\cdot ' : ''}${uu < 0 ? `(${uu})` : uu}$ and $${uu} \\equiv ${mod(uu, 8)} \\pmod 8$.`, `$${a} = ${m ? '4 \\cdot ' : ''}${uu < 0 ? `(${uu})` : uu}$ で、$${uu} \\equiv ${mod(uu, 8)} \\pmod 8$ です。`), QD(yes ? 'Every odd $u \\equiv 1 \\pmod 8$ is a 2-adic square: a root mod 4 lifts, one power of 2 higher at each step.' : 'Every odd square is $1 \\bmod 8$, so there is no root, although a root mod 2 exists: for $p = 2$ the derivative $2x$ is never a unit and one digit decides nothing.', yes ? '奇数 $u \\equiv 1 \\pmod 8$ はどれも 2 進の平方数です。4 を法とする根が、各段で 2 のべきを一つ余分にとりながら持ち上がります。' : '奇数の平方はどれも 8 を法として 1 なので、2 を法とする根はあっても根はありません。$p = 2$ では導関数 $2x$ が単数にならず、1 桁では何も決まりません。')],
          ...(a >= -40 ? { set: { p: 0, a } } : {}),
        };
      }
      if (form === 1) {
        const pi = r.int(1, 3), p = HP[pi], { u, x0 } = unitSquare(r, p), x3 = liftSqrt(u, p, 3, x0);
        return {
          q: QD(`Find the solution of $x^2 \\equiv ${u} \\pmod{${p ** 3}}$ with $0 \\le x < ${p ** 3}$ and $x \\equiv ${x0} \\pmod{${p}}$.`, `$x^2 \\equiv ${u} \\pmod{${p ** 3}}$ の解で、$0 \\le x < ${p ** 3}$ かつ $x \\equiv ${x0} \\pmod{${p}}$ となるものを求めてください。`),
          a: { type: 'int', v: x3 },
          hint: QD(`Lift twice: $${x0} \\to x_2 \\pmod{${p * p}} \\to x_3 \\pmod{${p ** 3}}$, one new digit each time.`, `2 回持ち上げます。$${x0} \\to x_2 \\pmod{${p * p}} \\to x_3 \\pmod{${p ** 3}}$ と、毎回 1 桁ずつ増えます。`),
          sol: [QD(`The first lift gives $x_2 = ${liftSqrt(u, p, 2, x0)}$.`, `1 回目の持ち上げで $x_2 = ${liftSqrt(u, p, 2, x0)}$ です。`), QD(`The second gives $x_3 = ${x3}$, and $${x3}^2 - ${u < 0 ? `(${u})` : u} = ${x3 * x3 - u} = ${p ** 3} \\cdot ${(x3 * x3 - u) / p ** 3}$.`, `2 回目で $x_3 = ${x3}$ となり、$${x3}^2 - ${u < 0 ? `(${u})` : u} = ${x3 * x3 - u} = ${p ** 3} \\cdot ${(x3 * x3 - u) / p ** 3}$ です。`), QD(`In base ${p} this is $${dstr(digitsOf(x3, p, 3))}$: the first three digits of $\\sqrt{${u}}$ in $\\mathbb Z_{${p}}$.`, `${p} 進法では $${dstr(digitsOf(x3, p, 3))}$ で、$\\mathbb Z_{${p}}$ での $\\sqrt{${u}}$ の最初の 3 桁です。`)],
          set: { p: pi, a: u, root: 0, n: 3 },
        };
      }
      if (form === 2) {
        const e0 = r.int(2, 5);
        return {
          q: QD(`In $\\mathbb Z_2$, Newton's step for $x^2 = a$ turns a guess with $e$ correct digits into one with $2e - 1$. Starting with $e_0 = ${e0}$, write the number of correct digits after $n$ steps as a function of $n$.`, `$\\mathbb Z_2$ では、$x^2 = a$ に対するニュートン法の一歩は、正しい桁数 $e$ を $2e - 1$ にします。$e_0 = ${e0}$ から始めるとき、$n$ 歩後の正しい桁数を $n$ の式で表してください。`),
          a: { type: 'expr', v: `${e0 - 1}*2^n+1`, vars: ['n'], lhs: QD('$e_n =$', '$e_n =$') },
          hint: QD('Look at $e_n - 1$.', '$e_n - 1$ を見ます。'),
          sol: [QD('From $e_{n+1} = 2e_n - 1$ we get $e_{n+1} - 1 = 2(e_n - 1)$: the excess over 1 doubles.', '$e_{n+1} = 2e_n - 1$ から $e_{n+1} - 1 = 2(e_n - 1)$ で、1 を超える分が 2 倍になります。'), QD(`So $e_n - 1 = ${e0 - 1} \\cdot 2^n$ and $e_n = ${e0 - 1} \\cdot 2^n + 1$; the loss of one digit per step comes from dividing by $2x$, which has $|2x|_2 = \\tfrac12$.`, `したがって $e_n - 1 = ${e0 - 1} \\cdot 2^n$、$e_n = ${e0 - 1} \\cdot 2^n + 1$ です。1 歩ごとに 1 桁失うのは、$|2x|_2 = \\tfrac12$ の $2x$ で割るからです。`)],
          set: { p: 0, a: 17 },
        };
      }
      const pi = r.int(1, 5), p = HP[pi], k = r.int(2, 6), a = r.int(1, p - 1) + p * r.int(0, 2), cnt = sqrtsModP(a, p).length ? 2 : 0;
      return {
        q: QD(`How many solutions $x$ with $0 \\le x < ${p}^{${k}}$ does $x^2 \\equiv ${a} \\pmod{${p}^{${k}}}$ have?`, `$x^2 \\equiv ${a} \\pmod{${p}^{${k}}}$ の解 $x$ で、$0 \\le x < ${p}^{${k}}$ となるものはいくつありますか。`),
        a: { type: 'int', v: cnt },
        hint: QD('Count the solutions mod $p$ first; each simple root lifts in exactly one way.', 'まず $p$ を法とする解を数えます。単根はそれぞれただ一通りに持ち上がります。'),
        sol: [QD(`$${a} \\equiv ${mod(a, p)} \\pmod{${p}}$ is ${cnt ? '' : 'not '}a nonzero square mod ${p}, so there ${cnt ? 'are two roots mod ' + p + ', $\\pm x_0$' : 'is no root mod ' + p}.`, `$${a} \\equiv ${mod(a, p)} \\pmod{${p}}$ は ${p} を法として 0 でない平方${cnt ? 'なので、' + p + ' を法とする根は $\\pm x_0$ の 2 個です' : 'ではないので、' + p + ' を法とする根はありません'}。`), QD(cnt ? `Since $2x_0 \\not\\equiv 0$, each lifts uniquely to every level: exactly 2 solutions mod $${p}^{${k}}$.` : `A solution mod $${p}^{${k}}$ would reduce to one mod ${p}, so there are none.`, cnt ? `$2x_0 \\not\\equiv 0$ なので、それぞれがどの段へもただ一通りに持ち上がり、$${p}^{${k}}$ を法とする解はちょうど 2 個です。` : `$${p}^{${k}}$ を法とする解があれば ${p} を法とする解になるので、解はありません。`)],
        ...(a <= 60 ? { set: { p: pi, a } } : {}),
      };
    },
  ];

  /* ---------------- padic-expansions ---------------- */
  const fitSet = (pi, a, b, extra = {}) => { const [x, y] = red(a, b); return Math.abs(x) <= 50 && y >= 1 && y <= 50 ? { set: { p: pi, num: x, den: y, ...extra } } : {}; };
  Q['padic-expansions'] = [
    (r) => {
      const form = r.int(0, 2), pi = r.int(0, 3), p = PR[pi];
      if (form === 0) return {
        q: QD(`Every ${p}-adic digit of $-1$ is the same. Which digit is it?`, `$-1$ の ${p} 進の桁はすべて同じです。それはどの桁ですか。`),
        a: { type: 'int', v: p - 1 },
        hint: QD(`Add $1$ to $\\dots ddd$ and watch the carries.`, `$\\dots ddd$ に $1$ を足して、繰り上がりを見ます。`),
        sol: [QD(`$1 + \\dots${p - 1}${p - 1}${p - 1}$: the last digit becomes $${p} = 10_{(${p})}$, carry 1, and the carry runs forever, leaving only zeros.`, `$1 + \\dots${p - 1}${p - 1}${p - 1}$ では、末尾が $${p} = 10_{(${p})}$ となって 1 繰り上がり、その繰り上がりが永遠に続いて 0 だけが残ります。`), QD(`So $-1 = \\dots${p - 1}${p - 1}${p - 1}_{(${p})}$, digit $${p - 1}$, the ${p}-adic version of $0.999\\ldots = 1$.`, `したがって $-1 = \\dots${p - 1}${p - 1}${p - 1}_{(${p})}$ で、桁は $${p - 1}$ です。$0.999\\ldots = 1$ の ${p} 進版です。`)],
        set: { p: pi, num: -1, den: 1 },
      };
      if (form === 1) {
        const b = r.pick([2, 3, 4, 6, 7, 8, 9, 11, 12, 13].filter((x) => x % p)), d0 = invp(mod(b, p), p);
        return {
          q: QD(`What is the last ${p}-adic digit $d_0$ of $\\frac{1}{${b}}$?`, `$\\frac{1}{${b}}$ の ${p} 進の末尾の桁 $d_0$ はいくらですか。`),
          a: { type: 'int', v: d0 },
          hint: QD(`$d_0$ is the digit with $${b} d_0 \\equiv 1 \\pmod{${p}}$.`, `$d_0$ は $${b} d_0 \\equiv 1 \\pmod{${p}}$ となる桁です。`),
          sol: [QD(`$\\frac{1}{${b}} \\equiv d_0 \\pmod{${p}}$ means $${b} d_0 \\equiv 1$.`, `$\\frac{1}{${b}} \\equiv d_0 \\pmod{${p}}$ は $${b} d_0 \\equiv 1$ を意味します。`), QD(`$${b} \\cdot ${d0} = ${b * d0} \\equiv 1 \\pmod{${p}}$, so $d_0 = ${d0}$.`, `$${b} \\cdot ${d0} = ${b * d0} \\equiv 1 \\pmod{${p}}$ なので $d_0 = ${d0}$ です。`)],
          set: { p: pi, num: 1, den: b },
        };
      }
      const c = r.pick([1, 2, 3].filter((x) => x < p)), pp = p;
      return {
        q: QD(`What rational number is $\\sum_{n \\ge 0} ${c === 1 ? '' : c}${pp}^n = ${c} + ${c}\\cdot${pp} + ${c}\\cdot${pp}^2 + \\cdots$ in $\\mathbb Q_{${pp}}$?`, `$\\mathbb Q_{${pp}}$ で $\\sum_{n \\ge 0} ${c === 1 ? '' : c}${pp}^n = ${c} + ${c}\\cdot${pp} + ${c}\\cdot${pp}^2 + \\cdots$ はどの有理数ですか。`),
        a: { type: 'num', v: c / (1 - pp), show: fr(-c, pp - 1) },
        hint: QD('Geometric series: $\\sum r^n = \\frac{1}{1 - r}$ whenever $|r| < 1$, in whichever absolute value.', '等比級数 $\\sum r^n = \\frac{1}{1 - r}$ は、どの絶対値でも $|r| < 1$ なら成り立ちます。'),
        sol: [QD(`$|${pp}|_{${pp}} = ${pp}^{-1} < 1$, so the series converges ${pp}-adically, although it diverges in $\\mathbb R$.`, `$|${pp}|_{${pp}} = ${pp}^{-1} < 1$ なので、級数は $\\mathbb R$ では発散しますが ${pp} 進では収束します。`), QD(`Its sum is $\\frac{${c}}{1 - ${pp}} = ${fr(-c, pp - 1)}$: the digits $\\dots${c}${c}${c}_{(${pp})}$.`, `和は $\\frac{${c}}{1 - ${pp}} = ${fr(-c, pp - 1)}$ で、桁は $\\dots${c}${c}${c}_{(${pp})}$ です。`)],
        ...fitSet(pi, -c, pp - 1),
      };
    },
    (r) => {
      const form = r.int(0, 2), pi = r.int(1, 3), p = PR[pi];
      if (form === 0) {
        let b; do b = r.int(2, 12); while (b % p === 0); let a; do a = r.int(-9, 9); while (a === 0 || gcd(a, b) !== 1);
        const E = expand(a, b, p, 3);
        return {
          q: QD(`Find the last two ${p}-adic digits $(d_0, d_1)$ of $${fr(a, b)}$.`, `$${fr(a, b)}$ の ${p} 進の末尾 2 桁 $(d_0, d_1)$ を求めてください。`),
          a: { type: 'tuple', v: [E.d[0], E.d[1]], labels: ['$d_0$', '$d_1$'] },
          hint: QD(`$d_0 \\equiv ${a} \\cdot ${b}^{-1} \\pmod{${p}}$; then replace $r$ by $(r - d_0)/${p}$ and repeat.`, `$d_0 \\equiv ${a} \\cdot ${b}^{-1} \\pmod{${p}}$ です。次に $r$ を $(r - d_0)/${p}$ に置き換えてくり返します。`),
          sol: [QD(`$${b}^{-1} \\equiv ${invp(mod(b, p), p)} \\pmod{${p}}$, so $d_0 \\equiv ${a} \\cdot ${invp(mod(b, p), p)} \\equiv ${E.d[0]}$.`, `$${b}^{-1} \\equiv ${invp(mod(b, p), p)} \\pmod{${p}}$ なので $d_0 \\equiv ${a} \\cdot ${invp(mod(b, p), p)} \\equiv ${E.d[0]}$ です。`), QD(`$\\frac{1}{${p}}\\left(${fr(a, b)} - ${E.d[0]}\\right) = ${fr(a - E.d[0] * b, b * p)}$, whose last digit is $d_1 = ${E.d[1]}$.`, `$\\frac{1}{${p}}\\left(${fr(a, b)} - ${E.d[0]}\\right) = ${fr(a - E.d[0] * b, b * p)}$ で、その末尾の桁が $d_1 = ${E.d[1]}$ です。`)],
          set: { p: pi, num: a, den: b, k: 2 },
        };
      }
      if (form === 1) {
        let b; do b = r.int(2, 9); while (b % p === 0); let a; do a = r.int(-9, 9); while (a === 0 || gcd(a, b) !== 1);
        const k = r.int(2, 6), E = expand(a, b, p, k + 30); let j = k; while (E.d[j] === 0) j++;
        return {
          q: QD(`Let $S_k$ be the sum of the first $k$ terms $d_i ${p}^i$ of the ${p}-adic expansion of $r = ${fr(a, b)}$. Find $|S_{${k}} - r|_{${p}}$.`, `$r = ${fr(a, b)}$ の ${p} 進展開の最初の $k$ 項 $d_i ${p}^i$ の和を $S_k$ とします。$|S_{${k}} - r|_{${p}}$ を求めてください。`),
          a: { type: 'num', v: p ** -j, show: `${p}^{-${j}}` },
          hint: QD('$r - S_k = \\sum_{i \\ge k} d_i p^i$: find the first nonzero digit from position $k$ on.', '$r - S_k = \\sum_{i \\ge k} d_i p^i$ です。位置 $k$ 以降で最初の 0 でない桁を探します。'),
          sol: [QD(`The digits of $${fr(a, b)}$ from position 0 are $${E.d.slice(0, k + 3).join(', ')}, \\dots$.`, `$${fr(a, b)}$ の桁は位置 0 から $${E.d.slice(0, k + 3).join(', ')}, \\dots$ です。`), QD(`The first nonzero digit at or after position ${k} is in position ${j}, so $v_{${p}}(r - S_{${k}}) = ${j}$ and $|S_{${k}} - r|_{${p}} = ${p}^{-${j}}$, while $|S_{${k}} - r|$ itself is about $${n(Math.abs(E.d.slice(0, k).reduce((s, d, i) => s + d * p ** i, 0) - a / b), 4)}$.`, `位置 ${k} 以降で最初の 0 でない桁は位置 ${j} にあるので、$v_{${p}}(r - S_{${k}}) = ${j}$、$|S_{${k}} - r|_{${p}} = ${p}^{-${j}}$ です。一方、実数の $|S_{${k}} - r|$ は約 $${n(Math.abs(E.d.slice(0, k).reduce((s, d, i) => s + d * p ** i, 0) - a / b), 4)}$ です。`)],
          set: { p: pi, num: a, den: b, k },
        };
      }
      const d0 = r.int(0, p - 1); let d1 = r.int(0, p - 1); if (d0 === d1) d1 = (d0 + 1) % p;
      const num = d0 + d1 * p, den = 1 - p * p, [x, y] = red(num, den);
      return {
        q: QD(`Which rational number has the purely periodic ${p}-adic expansion $\\dots${d1}${d0}${d1}${d0}${d1}${d0}_{(${p})}$?`, `純粋に周期的な ${p} 進展開 $\\dots${d1}${d0}${d1}${d0}${d1}${d0}_{(${p})}$ をもつ有理数はどれですか。`),
        a: { type: 'num', v: num / den, show: fr(x, y) },
        hint: QD(`The block $${d1}${d0}_{(${p})} = ${num}$ repeats every two places: a geometric series with ratio $${p}^2$.`, `ブロック $${d1}${d0}_{(${p})} = ${num}$ が 2 桁ごとにくり返すので、公比 $${p}^2$ の等比級数です。`),
        sol: [QD(`The value is $${num}(1 + ${p}^2 + ${p}^4 + \\cdots) = \\frac{${num}}{1 - ${p * p}}$.`, `値は $${num}(1 + ${p}^2 + ${p}^4 + \\cdots) = \\frac{${num}}{1 - ${p * p}}$ です。`), QD(`So it is $${fr(x, y)}$, which lies in $[-1, 0]$ as every purely periodic expansion does.`, `したがって $${fr(x, y)}$ で、純粋に周期的な展開はどれもそうであるように $[-1, 0]$ にあります。`)],
        ...fitSet(pi, x, y),
      };
    },
    (r) => {
      const form = r.int(0, 3), pi = r.int(0, 3), p = PR[pi];
      if (form === 0) {
        let b; do b = r.int(3, 41); while (b % p === 0);
        const o = ord(p, b);
        return {
          q: QD(`How long is the period of the ${p}-adic expansion of $\\frac{1}{${b}}$?`, `$\\frac{1}{${b}}$ の ${p} 進展開の周期の長さはいくつですか。`),
          a: { type: 'int', v: o },
          hint: QD(`The numerators satisfy $A_{k+1} \\equiv ${p}^{-1} A_k \\pmod{${b}}$, so the period is the order of ${p} modulo ${b}.`, `分子は $A_{k+1} \\equiv ${p}^{-1} A_k \\pmod{${b}}$ を満たすので、周期は ${b} を法とする ${p} の位数です。`),
          sol: [QD(`Each digit replaces $\\frac{A}{${b}}$ by $\\frac{A - d \\cdot ${b}}{${p} \\cdot ${b}}$, so $A$ is multiplied by $${p}^{-1}$ modulo ${b}.`, `各桁で $\\frac{A}{${b}}$ は $\\frac{A - d \\cdot ${b}}{${p} \\cdot ${b}}$ になるので、$A$ は ${b} を法として $${p}^{-1}$ 倍されます。`), QD(`The smallest $m$ with $${p}^m \\equiv 1 \\pmod{${b}}$ is $m = ${o}$, so the digits repeat with period ${o}.`, `$${p}^m \\equiv 1 \\pmod{${b}}$ となる最小の $m$ は $m = ${o}$ なので、桁は周期 ${o} でくり返します。`)],
          set: { p: pi, num: 1, den: b },
        };
      }
      if (form === 1) {
        let e = r.int(0, p - 1), d = r.int(1, p - 1); if (d === e) { if (p === 2) e = 0; else d = (d % (p - 1)) + 1; }
        const nu = e * (1 - p) + p * d, de = 1 - p, [x, y] = red(nu, de);
        return {
          q: QD(`Which rational number has the ${p}-adic expansion $\\dots${d}${d}${d}${e}_{(${p})}$ (last digit $${e}$, then $${d}$ forever)?`, `${p} 進展開が $\\dots${d}${d}${d}${e}_{(${p})}$（末尾が $${e}$、その先はずっと $${d}$）である有理数はどれですか。`),
          a: { type: 'num', v: nu / de, show: fr(x, y) },
          hint: QD(`It is $${e} + ${p}\\left(${d} + ${d}\\cdot${p} + \\cdots\\right)$.`, `$${e} + ${p}\\left(${d} + ${d}\\cdot${p} + \\cdots\\right)$ です。`),
          sol: [QD(`$${d} + ${d}\\cdot${p} + ${d}\\cdot${p}^2 + \\cdots = \\frac{${d}}{1 - ${p}} = ${fr(-d, p - 1)}$.`, `$${d} + ${d}\\cdot${p} + ${d}\\cdot${p}^2 + \\cdots = \\frac{${d}}{1 - ${p}} = ${fr(-d, p - 1)}$ です。`), QD(`So the value is $${e} + ${p} \\cdot \\left(${fr(-d, p - 1)}\\right) = ${fr(x, y)}$; the preperiod of one digit appears because the value lies outside $[-1, 0]$.`, `したがって値は $${e} + ${p} \\cdot \\left(${fr(-d, p - 1)}\\right) = ${fr(x, y)}$ です。値が $[-1, 0]$ の外にあるので、1 桁の前周期が現れます。`)],
          ...fitSet(pi, x, y),
        };
      }
      if (form === 2) {
        let b; do b = r.int(2, 15); while (b % p === 0); let a; do a = r.int(-20, 12); while (a === 0 || gcd(a, b) !== 1);
        const pure = a / b >= -1 && a / b <= 0;
        return {
          q: QD(`Is the ${p}-adic expansion of $${fr(a, b)}$ purely periodic, repeating from the very first digit?`, `$${fr(a, b)}$ の ${p} 進展開は純粋に周期的、つまり最初の桁からくり返しますか。`),
          a: { type: 'choice', v: pure ? 0 : 1, opts: [QD('Yes', 'はい'), QD('No', 'いいえ')], fixed: true },
          hint: QD('A purely periodic expansion with block $B$ of length $m$ equals $B/(1 - p^m)$ with $0 \\le B \\le p^m - 1$.', '長さ $m$ のブロック $B$ をもつ純粋周期的な展開は、$0 \\le B \\le p^m - 1$ として $B/(1 - p^m)$ に等しくなります。'),
          sol: [QD('$B/(1 - p^m)$ with $0 \\le B \\le p^m - 1$ always lies in $[-1, 0]$, and conversely every rational in $[-1, 0]$ with denominator prime to $p$ is of this form.', '$0 \\le B \\le p^m - 1$ なら $B/(1 - p^m)$ はいつも $[-1, 0]$ にあり、逆に分母が $p$ と素な $[-1, 0]$ の有理数はどれもこの形です。'), QD(`$${fr(a, b)} \\approx ${n(a / b, 4)}$ is ${pure ? 'in' : 'outside'} $[-1, 0]$, so the answer is ${pure ? 'yes' : 'no'}.`, `$${fr(a, b)} \\approx ${n(a / b, 4)}$ は $[-1, 0]$ の${pure ? '中' : '外'}にあるので、答えは「${pure ? 'はい' : 'いいえ'}」です。`)],
          set: { p: pi, num: a, den: b },
        };
      }
      return {
        q: QD(`For $x \\in \\mathbb Z_{${p}}$ the series $\\sum_{n \\ge 0} (${p}x)^n$ converges in $\\mathbb Q_{${p}}$. Write its sum as a function of $x$.`, `$x \\in \\mathbb Z_{${p}}$ について、級数 $\\sum_{n \\ge 0} (${p}x)^n$ は $\\mathbb Q_{${p}}$ で収束します。その和を $x$ の式で表してください。`),
        a: { type: 'expr', v: `1/(1-${p}*x)`, vars: ['x'], dom: { x: [-2, -0.1] }, lhs: QD('$\\sum =$', '$\\sum =$') },
        hint: QD(`$|${p}x|_{${p}} \\le ${p}^{-1} < 1$ for every $x \\in \\mathbb Z_{${p}}$.`, `どの $x \\in \\mathbb Z_{${p}}$ についても $|${p}x|_{${p}} \\le ${p}^{-1} < 1$ です。`),
        sol: [QD(`The ratio $${p}x$ has $|${p}x|_{${p}} < 1$, so the partial sums $\\frac{1 - (${p}x)^N}{1 - ${p}x}$ converge because $(${p}x)^N \\to 0$.`, `公比 $${p}x$ は $|${p}x|_{${p}} < 1$ を満たすので、$(${p}x)^N \\to 0$ となり、部分和 $\\frac{1 - (${p}x)^N}{1 - ${p}x}$ は収束します。`), QD(`The sum is $\\frac{1}{1 - ${p}x}$, the same formula as over $\\mathbb R$; for $x = 1$ it gives $1 + ${p} + ${p}^2 + \\cdots = ${fr(-1, p - 1)}$.`, `和は $\\frac{1}{1 - ${p}x}$ で、$\\mathbb R$ と同じ式です。$x = 1$ なら $1 + ${p} + ${p}^2 + \\cdots = ${fr(-1, p - 1)}$ となります。`)],
        set: { p: pi, num: -1, den: p - 1 },
      };
    },
  ];
})();
