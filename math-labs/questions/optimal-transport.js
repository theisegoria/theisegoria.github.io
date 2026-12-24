'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, mat } = P.util;
  const uniq = (r, k, a, b) => { const s = new Set(); while (s.size < k) s.add(r.int(a, b)); return [...s].sort((x, y) => x - y); };

  /* ---------- 1. sand on a line ---------- */
  Q['ot-monge'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const s = r.step(0.5, 6, 0.5), p = r.int(1, 3);
        return {
          q: [`A heap of total mass $1$ is shifted by $${n(s)}$ without changing its shape. Carrying a unit of mass a distance $r$ costs $r^{${p}}$. What is the least total cost?`, `質量 $1$ の山を、形を変えずに $${n(s)}$ だけずらします。単位質量を距離 $r$ だけ運ぶ費用は $r^{${p}}$ です。費用の最小値はいくつですか。`],
          a: { type: 'num', v: s ** p, tol: 1e-6 },
          hint: ['Keeping the order moves every grain by the same amount.', '順序を保てば、どの粒も同じだけ動きます。'],
          sol: [[`Every grain moves $${n(s)}$, so the cost is $${n(s)}^{${p}} \\cdot 1 = ${n(s ** p)}$.`, `どの粒も $${n(s)}$ だけ動くので、費用は $${n(s)}^{${p}} \\cdot 1 = ${n(s ** p)}$ です。`], ['For $p \\ge 1$ no plan does better on a line.', '$p \\ge 1$ なら、直線の上でこれより安い計画はありません。']],
          set: { plan: 0, pow: p === 1 ? 1 : 2 },
        };
      }
      if (form === 1) {
        const a = uniq(r, 3, 0, 6), b = uniq(r, 3, 7, 14);
        return {
          q: [`Grains at $${a.join(',\\ ')}$ go to places $${b.join(',\\ ')}$, and the cost is squared distance. In the best plan, where does the grain at $${a[1]}$ go?`, `$${a.join(',\\ ')}$ にある粒を $${b.join(',\\ ')}$ の場所へ運びます。費用は距離の2乗です。最良の計画で、$${a[1]}$ の粒はどこへ行きますか。`],
          a: { type: 'int', v: b[1] },
          hint: ['Loads should not cross.', '荷は追い越し合わない方が得です。'],
          sol: [[`The best plan keeps the order: $${a.map((x, i) => `${x} \\to ${b[i]}`).join(',\\ ')}$.`, `最良の計画は順序を保ちます。$${a.map((x, i) => `${x} \\to ${b[i]}`).join(',\\ ')}$ です。`], [`The middle grain goes to the middle place, $${b[1]}$.`, `真ん中の粒は真ん中の場所 $${b[1]}$ へ行きます。`]],
          set: { plan: 0, pow: 2 },
        };
      }
      const k = r.int(0, 1);
      return {
        q: [k ? 'Carrying costs $\\sqrt r$ for a distance $r$. Some sand is already where sand is wanted. What does the cheapest plan do with it?' : 'Carrying costs $r^2$ for a distance $r$. What does the cheapest plan on a line do?', k ? '距離 $r$ だけ運ぶ費用は $\\sqrt r$ です。砂の一部は、すでに砂が必要な場所にあります。最も安い計画では、その砂をどうしますか。' : '距離 $r$ だけ運ぶ費用は $r^2$ です。直線の上で最も安い計画はどのようなものですか。'],
        a: { type: 'choice', opts: [['It leaves it where it is', 'そのまま動かさない'], ['It keeps the order of all the sand', 'すべての砂の順序を保つ'], ['It reverses the order of all the sand', 'すべての砂の順序を逆にする'], ['It moves every grain the same distance', 'どの粒も同じ距離だけ動かす']], v: k ? 0 : 1, fixed: true },
        hint: [k ? 'One trip of $2$ costs $1.41$, two trips of $1$ cost $2$.' : 'Compare hauls of $1$ and $3$ with two hauls of $2$.', k ? '距離2の運搬1回は $1.41$、距離1の運搬2回は $2$ です。' : '距離1と3の運搬と、距離2の運搬2回を比べます。'],
        sol: [k ? ['With a concave cost one long haul is cheaper than two short ones.', '費用が凹関数なら、長い運搬1回の方が短い運搬2回より安くなります。'] : ['With a convex cost, two crossing loads gain by swapping destinations.', '費用が凸関数なら、追い越し合う二つの荷は行き先を入れ替えると得をします。'], k ? ['So shared sand stays, and the surplus jumps over it.', 'したがって共通の砂は残し、余った砂がそれを飛び越えます。'] : ['So nothing crosses: the order is kept. The grains move equal distances only if the two shapes agree.', 'したがって追い越しはなく、順序が保たれます。どの粒も同じ距離を動くのは、二つの形が同じときだけです。']],
        set: k ? { plan: 2, pow: 0, c: 4.6 } : { plan: 0, pow: 2 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = uniq(r, 3, 0, 5), b = uniq(r, 3, 3, 11), v = a.reduce((s, x, i) => s + (x - b[i]) ** 2, 0);
        return {
          q: [`Three equal grains at $${a.join(',\\ ')}$ must go to $${b.join(',\\ ')}$. The cost of each trip is its squared length. What is the least total cost?`, `$${a.join(',\\ ')}$ にある三つの等しい粒を $${b.join(',\\ ')}$ へ運びます。1回の費用は距離の2乗です。合計の最小値はいくつですか。`],
          a: { type: 'int', v },
          hint: ['Match them in order.', '順序どおりに対応させます。'],
          sol: [[`The trips have lengths $${a.map((x, i) => Math.abs(x - b[i])).join(',\\ ')}$.`, `距離は $${a.map((x, i) => Math.abs(x - b[i])).join(',\\ ')}$ です。`], [`$${a.map((x, i) => `${Math.abs(x - b[i])}^2`).join(' + ')} = ${v}$. Any other matching has a crossing and costs more.`, `$${a.map((x, i) => `${Math.abs(x - b[i])}^2`).join(' + ')} = ${v}$ です。ほかの対応には追い越しがあり、費用が増えます。`]],
          set: { plan: 0, pow: 2 },
        };
      }
      if (form === 1) {
        const a = r.int(0, 3), l = r.int(1, 4), b = r.int(5, 9), m = r.int(1, 6), u = r.pick([0.25, 0.5, 0.75]), v = b + u * m;
        return {
          q: [`Sand spread evenly on $[${a}, ${a + l}]$ is moved to spread evenly on $[${b}, ${b + m}]$, keeping the order. Where does the grain at $${n(a + u * l)}$ go?`, `$[${a}, ${a + l}]$ に一様に広がった砂を、順序を保って $[${b}, ${b + m}]$ に一様に広げます。$${n(a + u * l)}$ の粒はどこへ行きますか。`],
          a: { type: 'num', v, tol: 1e-4 },
          hint: ['Find the fraction of the sand to its left.', 'その粒の左にある砂の割合を求めます。'],
          sol: [[`The fraction to its left is $(${n(a + u * l)} - ${a})/${l} = ${n(u)}$.`, `左にある割合は $(${n(a + u * l)} - ${a})/${l} = ${n(u)}$ です。`], [`The place with the same fraction to its left is $${b} + ${n(u)} \\cdot ${m} = ${n(v)}$.`, `左の割合が同じ場所は $${b} + ${n(u)} \\cdot ${m} = ${n(v)}$ です。`]],
          set: { plan: 0 },
        };
      }
      const d = r.int(1, 9), t = r.pick([0.25, 0.5, 0.75, 0.2, 0.4]);
      return {
        q: [`Two heaps are at distance $W_2 = ${d}$. At time $t = ${n(t)}$ along the shortest path between them, how far in $W_2$ is the moving heap from the first one?`, `二つの山の距離は $W_2 = ${d}$ です。その間の最短の道で時刻 $t = ${n(t)}$ のとき、動いている山は最初の山から $W_2$ でどれだけ離れていますか。`],
        a: { type: 'num', v: t * d, tol: 1e-6 },
        hint: ['Every grain has covered the fraction $t$ of its way.', 'どの粒も、道のりの割合 $t$ だけ進んでいます。'],
        sol: [[`Each displacement is multiplied by $${n(t)}$, and so is the root of the mean square.`, `どの移動も $${n(t)}$ 倍なので、2乗平均の平方根も $${n(t)}$ 倍です。`], [`$${n(t)} \\cdot ${d} = ${n(t * d)}$: the heap travels at constant speed.`, `$${n(t)} \\cdot ${d} = ${n(t * d)}$ です。山は一定の速さで進みます。`]],
        set: { plan: 0, t },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.int(1, 4), b = r.int(1, 6);
        return {
          q: [`Sand has density $2x$ on $[0, 1]$ and is moved, keeping the order, to spread evenly on $[${b}, ${b + a}]$. Write the map $T(x)$.`, `密度が $[0, 1]$ の上で $2x$ の砂を、順序を保って $[${b}, ${b + a}]$ に一様に広げます。写像 $T(x)$ を書いてください。`],
          a: { type: 'expr', v: `${b}+${a}*x^2`, vars: ['x'], dom: { x: [0.05, 0.98] }, lhs: ['$T(x) =$', '$T(x) =$'] },
          hint: ['Solve $G(T(x)) = F(x)$.', '$G(T(x)) = F(x)$ を解きます。'],
          sol: [[`$F(x) = \\int_0^x 2s\\,ds = x^2$ and $G(y) = (y - ${b})/${a}$.`, `$F(x) = \\int_0^x 2s\\,ds = x^2$、$G(y) = (y - ${b})/${a}$ です。`], [`$T(x) = ${b} + ${a === 1 ? '' : a}x^2$. Where the sand is dense the map stretches it more.`, `$T(x) = ${b} + ${a === 1 ? '' : a}x^2$ です。砂が密なところほど大きく引き伸ばされます。`]],
          set: { plan: 0 },
        };
      }
      if (form === 1) {
        const m = r.int(1, 6), s = r.pick([[1, 2], [1, 3], [2, 5], [3, 1], [2, 1], [1, 4]]), v = Math.hypot(m, s[1] - s[0]);
        return {
          q: [`Two normal distributions have means $0$ and $${m}$ and standard deviations $${s[0]}$ and $${s[1]}$. What is $W_2$ between them?`, `二つの正規分布の平均は $0$ と $${m}$、標準偏差は $${s[0]}$ と $${s[1]}$ です。その間の $W_2$ はいくつですか。`],
          a: { type: 'num', v },
          hint: [`The order-keeping map is $T(x) = ${m} + \\tfrac{${s[1]}}{${s[0]}}x$.`, `順序を保つ写像は $T(x) = ${m} + \\tfrac{${s[1]}}{${s[0]}}x$ です。`],
          sol: [[`Write $x = ${s[0]}z$ with $z$ standard. The displacement is $${m} + (${s[1]} - ${s[0]})z$.`, `$z$ を標準正規分布に従う量として $x = ${s[0]}z$ とおくと、移動は $${m} + (${s[1]} - ${s[0]})z$ です。`], [`Its mean square is $${m}^2 + ${s[1] - s[0]}^2 = ${m * m + (s[1] - s[0]) ** 2}$, so $W_2 = ${n(v)}$. Means and widths combine like the sides of a right triangle.`.replace('+ -', '+ (-').replace(/\(-(\d)\^2/, '(-$1)^2'), `その2乗の平均は $${m}^2 + ${s[1] - s[0]}^2 = ${m * m + (s[1] - s[0]) ** 2}$ なので $W_2 = ${n(v)}$ です。平均の差と幅の差が、直角三角形の2辺のように合わさります。`.replace('+ -', '+ (-').replace(/\(-(\d)\^2/, '(-$1)^2')]],
          set: { plan: 0, pow: 2 },
        };
      }
      const g = r.int(1, 5);
      return {
        q: [`Grains at $0$ and $1$ must fill places $1$ and $${g + 1}$. The cost of a trip of length $r$ is $r^p$. For which $p$ do the two possible plans cost the same?`, `$0$ と $1$ にある粒を、$1$ と $${g + 1}$ の場所へ運びます。距離 $r$ の費用は $r^p$ です。二つの計画の費用が等しくなる $p$ はいくつですか。`],
        a: { type: 'num', v: 1, tol: 1e-6 },
        hint: [`Compare $1 + ${g}^p$ with $${g + 1}^p$.`, `$1 + ${g}^p$ と $${g + 1}^p$ を比べます。`],
        sol: [[`Keeping the order costs $1^p + ${g}^p$; leaving the grain at $1$ in place costs $${g + 1}^p$.`, `順序を保つ費用は $1^p + ${g}^p$、$1$ の粒を動かさない費用は $${g + 1}^p$ です。`], ['They agree at $p = 1$. Above it the order-keeping plan is cheaper, below it the other.', '$p = 1$ で等しくなります。それより大きいと順序を保つ計画が、小さいともう一方が安くなります。']],
        set: { plan: 2, pow: 1, c: 4.6 },
      };
    },
  ];

  /* ---------- 2. shipping plans ---------- */
  const two = (r) => { const a1 = r.int(2, 8), a2 = r.int(2, 8), b1 = r.int(1, a1 + a2 - 1), b2 = a1 + a2 - b1, c = [[r.int(1, 9), r.int(1, 9)], [r.int(1, 9), r.int(1, 9)]], lo = Math.max(0, b1 - a2), hi = Math.min(a1, b1), k = (x) => x * c[0][0] + (a1 - x) * c[0][1] + (b1 - x) * c[1][0] + (a2 - b1 + x) * c[1][1]; return { a1, a2, b1, b2, c, lo, hi, k, sl: c[0][0] - c[0][1] - c[1][0] + c[1][1] }; };
  Q['ot-plan'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const t = two(r), x = r.int(t.lo, t.hi), M = [[x, t.a1 - x], [t.b1 - x, t.a2 - t.b1 + x]];
        return {
          q: [`What does the plan $${mat(M)}$ cost when the cost per crate is $${mat(t.c)}$?`, `1箱あたりの費用が $${mat(t.c)}$ のとき、計画 $${mat(M)}$ の費用はいくつですか。`],
          a: { type: 'int', v: t.k(x) },
          hint: ['Multiply entry by entry and add.', '同じ位置どうしを掛けて足します。'],
          sol: [[`$${M.flat().map((z, i) => `${z} \\cdot ${t.c.flat()[i]}`).join(' + ')} = ${t.k(x)}$.`, `$${M.flat().map((z, i) => `${z} \\cdot ${t.c.flat()[i]}`).join(' + ')} = ${t.k(x)}$ です。`], [`The rows add to $${t.a1}$ and $${t.a2}$, what the factories make.`, `行の和は $${t.a1}$ と $${t.a2}$ で、工場の生産量です。`]],
        };
      }
      if (form === 1) {
        const m = r.int(2, 9), k = r.int(2, 9);
        return {
          q: [`$${m}$ factories ship to $${k}$ shops, and total supply equals total demand. At most how many routes does a corner of the set of plans use?`, `$${m}$ 個の工場が $${k}$ 個の店へ送り、供給と需要の合計は等しいとします。計画全体の頂点で使われる道は、多くても何本ですか。`],
          a: { type: 'int', v: m + k - 1 },
          hint: ['Count the independent conditions: one of them follows from the rest.', '独立な条件の数を数えます。条件の一つはほかから従います。'],
          sol: [[`There are $${m} + ${k}$ equations, but the rows and the columns have the same total, so one is redundant.`, `式は $${m} + ${k}$ 本ですが、行の合計と列の合計が等しいので、1本は余分です。`], [`At a corner at most $${m + k - 1}$ entries of the $${m * k}$ are different from zero.`, `頂点では、$${m * k}$ 個の成分のうち0でないものは多くても $${m + k - 1}$ 個です。`]],
          set: { eps: 0 },
        };
      }
      const a = r.int(2, 9), b = r.int(2, 9), N = r.pick([10, 20, 30]);
      return {
        q: [`A factory makes $${a}$ of the $${N}$ crates, and a shop wants $${b}$ of them. If every factory serves the shops in the same proportions, how many crates go from this factory to this shop?`, `ある工場は全 $${N}$ 箱のうち $${a}$ 箱を作り、ある店はそのうち $${b}$ 箱を求めています。どの工場も同じ割合で各店に送るなら、この工場からこの店へは何箱送りますか。`],
        a: { type: 'num', v: a * b / N, tol: 0.005 },
        hint: ['The shop receives the fraction $b/N$ of every factory\'s output.', '店は、どの工場からも生産量の $b/N$ を受け取ります。'],
        sol: [[`$${a} \\cdot ${b}/${N} = ${n(a * b / N)}$.`, `$${a} \\cdot ${b}/${N} = ${n(a * b / N)}$ です。`], ['This independent plan is what the best plan tends to when the reward for randomness is very large.', 'これは独立な計画で、でたらめさへの報酬をとても大きくしたときに近づく計画です。']],
        set: { eps: 5 },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        let t = two(r); while (t.sl === 0 || t.lo === t.hi) t = two(r); const x = t.sl < 0 ? t.hi : t.lo;
        return {
          q: [`Factories make $${t.a1}$ and $${t.a2}$ crates; shops want $${t.b1}$ and $${t.b2}$. The cost per crate is $${mat(t.c)}$. What is the least total cost?`, `工場は $${t.a1}$ 箱と $${t.a2}$ 箱を作り、店は $${t.b1}$ 箱と $${t.b2}$ 箱を求めています。1箱あたりの費用は $${mat(t.c)}$ です。総費用の最小値はいくつですか。`],
          a: { type: 'int', v: t.k(x) },
          hint: ['Call the first entry $x$. The other three follow, and the cost is linear in $x$.', '最初の成分を $x$ とすると残りの三つが決まり、費用は $x$ の1次式になります。'],
          sol: [[`Raising $x$ by $1$ changes the cost by $${t.c[0][0]} - ${t.c[0][1]} - ${t.c[1][0]} + ${t.c[1][1]} = ${t.sl}$, and $${t.lo} \\le x \\le ${t.hi}$.`, `$x$ を $1$ 増やすと費用は $${t.c[0][0]} - ${t.c[0][1]} - ${t.c[1][0]} + ${t.c[1][1]} = ${t.sl}$ だけ変わり、範囲は $${t.lo} \\le x \\le ${t.hi}$ です。`], [`So take $x = ${x}$, an end of the range, which costs $${t.k(x)}$.`, `したがって端の $x = ${x}$ をとり、費用は $${t.k(x)}$ です。`]],
          set: { eps: 0 },
        };
      }
      const u = r.int(-2, 3), v = r.int(1, 6), c = u + v + r.pick([0, 0, 1, 2, 3]);
      return {
        q: [`In a best plan the prices are $u_i = ${u}$ and $v_j = ${v}$, and the road from $i$ to $j$ costs $${c}$ per crate. What can you say about that road?`, `最良の計画での価格は $u_i = ${u}$、$v_j = ${v}$ で、$i$ から $j$ への道の費用は1箱 $${c}$ です。この道について何が言えますか。`],
        a: { type: 'choice', opts: [['Crates may travel on it', '箱が通ってもよい'], ['No crate travels on it', '箱は通らない'], ['The prices are not allowed', '価格が条件を満たしていない']], v: c === u + v ? 0 : 1, fixed: true },
        hint: ['Compare $u_i + v_j$ with $c_{ij}$.', '$u_i + v_j$ と $c_{ij}$ を比べます。'],
        sol: [[`$u_i + v_j = ${u + v}$ and $c_{ij} = ${c}$.`, `$u_i + v_j = ${u + v}$、$c_{ij} = ${c}$ です。`], [c === u + v ? 'They are equal, so shipping here is consistent with a best plan.' : `The road costs $${c - u - v}$ more than the prices, and any crate on it would make the plan cost more than the prices prove possible.`, c === u + v ? '等しいので、最良の計画でこの道を使っても矛盾しません。' : `道の費用は価格の和より $${c - u - v}$ 高いので、ここを通る箱があると、計画の費用は価格が示す最小値を超えてしまいます。`]],
        set: { eps: 0, tiles: 1 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const d = r.int(1, 5), e = r.pick([0.5, 1, 2, 4]), v = 1 / (1 + Math.exp(-d / e));
        return {
          q: [`Two factories and two shops, all of size $1$. Staying on your own side costs $0$ and crossing costs $${d}$ per crate. With randomness $\\varepsilon = ${n(e)}$, how much does each factory send to its own shop?`, `大きさがどれも $1$ の二つの工場と二つの店があります。自分の側へ送る費用は $0$、反対側へは1箱 $${d}$ です。でたらめさが $\\varepsilon = ${n(e)}$ のとき、各工場は自分の側の店へどれだけ送りますか。`],
          a: { type: 'num', v, tol: 0.002 },
          hint: ['By symmetry the plan is proportional to $1$ and $e^{-c/\\varepsilon}$ in each row.', '対称なので、どの行も $1$ と $e^{-c/\\varepsilon}$ に比例します。'],
          sol: [[`The row is $(1,\\ e^{-${d}/${n(e)}})$ up to a factor, with $e^{-${n(d / e)}} = ${n(Math.exp(-d / e))}$.`, `行は $(1,\\ e^{-${d}/${n(e)}})$ の定数倍で、$e^{-${n(d / e)}} = ${n(Math.exp(-d / e))}$ です。`], [`Dividing by the row sum gives $${n(v)}$. As $\\varepsilon \\to 0$ this tends to $1$, the best plan.`, `行の和で割ると $${n(v)}$ です。$\\varepsilon \\to 0$ では $1$ に近づき、最良の計画になります。`]],
          set: { eps: Math.min(5, e) },
        };
      }
      if (form === 1) return {
        q: ['Two factories and two shops, all of size $1$. Staying on your own side costs $0$, crossing costs $1$. Write the amount that crosses from each factory as a function of the randomness $x = \\varepsilon$.', '大きさがどれも $1$ の二つの工場と二つの店があります。自分の側へ送る費用は $0$、反対側へは $1$ です。各工場から反対側へ送る量を、でたらめさ $x = \\varepsilon$ の式で書いてください。'],
        a: { type: 'expr', v: '1/(1+exp(1/x))', vars: ['x'], dom: { x: [0.3, 4] } },
        hint: ['Each row is proportional to $1$ and $e^{-1/x}$ and adds to $1$.', 'どの行も $1$ と $e^{-1/x}$ に比例し、和は $1$ です。'],
        sol: [['The crossing share is $\\dfrac{e^{-1/x}}{1 + e^{-1/x}} = \\dfrac{1}{1 + e^{1/x}}$.', '反対側への割合は $\\dfrac{e^{-1/x}}{1 + e^{-1/x}} = \\dfrac{1}{1 + e^{1/x}}$ です。'], ['It tends to $0$ as $x \\to 0$ and to $\\tfrac12$, the independent plan, as $x \\to \\infty$.', '$x \\to 0$ で $0$ に、$x \\to \\infty$ で独立な計画の $\\tfrac12$ に近づきます。']],
        set: { eps: 1 },
      };
      const u = [r.int(0, 4), r.int(0, 4)], v = [r.int(1, 6), r.int(1, 6)], a = [r.int(1, 6), r.int(1, 6)], b1 = r.int(1, a[0] + a[1] - 1), b = [b1, a[0] + a[1] - b1], z = u[0] * a[0] + u[1] * a[1] + v[0] * b[0] + v[1] * b[1];
      return {
        q: [`Supplies are $${a.join(', ')}$, demands $${b.join(', ')}$. Somebody finds prices $u = (${u.join(', ')})$, $v = (${v.join(', ')})$ with $u_i + v_j \\le c_{ij}$ for every road. What is the best lower bound this gives for the cost of any plan?`, `供給は $${a.join(', ')}$、需要は $${b.join(', ')}$ です。すべての道で $u_i + v_j \\le c_{ij}$ を満たす価格 $u = (${u.join(', ')})$、$v = (${v.join(', ')})$ が見つかりました。ここから、どの計画の費用についても言える下限はいくつですか。`],
        a: { type: 'int', v: z },
        hint: ['Add $u_i + v_j$ over all the crates of a plan.', '計画のすべての箱について $u_i + v_j$ を足します。'],
        sol: [['Each crate from $i$ to $j$ costs at least $u_i + v_j$. Summing uses only the row and column totals.', '$i$ から $j$ への1箱の費用は $u_i + v_j$ 以上です。足し合わせると、行と列の和だけが残ります。'], [`$${a[0]} \\cdot ${u[0]} + ${a[1]} \\cdot ${u[1]} + ${b[0]} \\cdot ${v[0]} + ${b[1]} \\cdot ${v[1]} = ${z}$.`, `$${a[0]} \\cdot ${u[0]} + ${a[1]} \\cdot ${u[1]} + ${b[0]} \\cdot ${v[0]} + ${b[1]} \\cdot ${v[1]} = ${z}$ です。`]],
        set: { eps: 0, tiles: 1 },
      };
    },
  ];

  /* ---------- 3. bakeries ---------- */
  Q['ot-semidiscrete'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const d = uniq(r, 3, 1, 9), p = [r.int(0, 9), r.int(0, 9), r.int(0, 9)], s = d.map((x, i) => x + p[i]), m = Math.min(...s);
        if (s.filter((x) => x === m).length > 1) p[s.indexOf(m)] = 0;
        const t = d.map((x, i) => x + p[i]), best = Math.min(...t), v = t.indexOf(best), ok = t.filter((x) => x === best).length === 1;
        const q = ok ? p : [0, 0, 0], w = ok ? t : d.slice(), k = ok ? v : 0;
        return {
          q: [`Walking to bakeries 1, 2 and 3 costs a customer $${d.join(',\\ ')}$, and their prices are $${q.join(',\\ ')}$. Which bakery does the customer choose?`, `ある客が店1、2、3まで歩く費用は $${d.join(',\\ ')}$、値段は $${q.join(',\\ ')}$ です。客はどの店を選びますか。`],
          a: { type: 'choice', opts: [['Bakery 1', '店1'], ['Bakery 2', '店2'], ['Bakery 3', '店3']], v: k, fixed: true },
          hint: ['Add walking cost and price.', '歩く費用と値段を足します。'],
          sol: [[`The sums are $${w.join(',\\ ')}$.`, `和は $${w.join(',\\ ')}$ です。`], [`The smallest is $${w[k]}$, at bakery ${k + 1}${k === 0 ? ', which is also the nearest' : ', although bakery 1 is nearer'}.`, `最も小さいのは店${k + 1}の $${w[k]}$ です。${k === 0 ? 'この店は最も近い店でもあります。' : '店1の方が近いのに、こちらを選びます。'}`]],
          set: { rounds: 6 },
        };
      }
      if (form === 1) {
        const c = r.pick([10, 15, 20, 25, 40]), l = c + r.nz(-8, 12), up = l > c;
        return {
          q: [`A bakery can serve $${c}\\%$ of the town, and at present $${l}\\%$ comes to it. What should it do with its price?`, `ある店は町の $${c}\\%$ を受け持てますが、いまは $${l}\\%$ が来ています。値段をどうすればよいですか。`],
          a: { type: 'choice', opts: [['Raise it', '上げる'], ['Lower it', '下げる'], ['Leave it', 'そのままにする']], v: up ? 0 : 1, fixed: true },
          hint: ['A higher price sends customers near the border elsewhere.', '値段を上げると、境界の近くの客がほかの店へ移ります。'],
          sol: [[up ? `It has $${l - c}\\%$ too many customers.` : `It could take $${c - l}\\%$ more.`, up ? `客が $${l - c}\\%$ 多すぎます。` : `あと $${c - l}\\%$ 受け入れられます。`], [up ? 'Raising the price shrinks its cell until the oven is exactly full.' : 'Lowering the price widens its cell until the oven is exactly full.', up ? '値段を上げると受け持つ範囲が縮み、ちょうど定員になります。' : '値段を下げると受け持つ範囲が広がり、ちょうど定員になります。']],
          set: { rounds: 0 },
        };
      }
      const a = r.int(0, 4), b = a + 2 * r.int(1, 5);
      return {
        q: [`Bakeries stand at $${a}$ and $${b}$ on a street and charge the same price. Where is the border between their customers?`, `通りの $${a}$ と $${b}$ の位置に、値段の同じ二つの店があります。客の境界はどこですか。`],
        a: { type: 'num', v: (a + b) / 2, tol: 1e-6 },
        hint: ['Everybody goes to the nearer one.', '誰もが近い方へ行きます。'],
        sol: [[`The midpoint is $(${a} + ${b})/2 = ${(a + b) / 2}$.`, `中点は $(${a} + ${b})/2 = ${(a + b) / 2}$ です。`], ['With equal prices the cells are those of the nearest bakery, a Voronoi diagram.', '値段が等しければ、最も近い店で分けた図、つまりボロノイ図になります。']],
        set: { rounds: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const d = r.int(1, 8), q = r.pick([-6, -4, -2, 2, 4, 6].filter((x) => Math.abs(x) < d * d)) ?? 0, v = (d * d + q) / (2 * d);
        return {
          q: [`Bakeries stand at $0$ and $${d}$ on a street, and walking costs squared distance. The first charges $0$ and the second $${q}$. Where is the border?`, `通りの $0$ と $${d}$ の位置に店があり、歩く費用は距離の2乗です。値段は1番目が $0$、2番目が $${q}$ です。境界はどこですか。`],
          a: { type: 'num', v, tol: 0.001 },
          hint: [`Solve $x^2 = (x - ${d})^2 + (${q})$.`, `$x^2 = (x - ${d})^2 + (${q})$ を解きます。`],
          sol: [[`The $x^2$ terms cancel: $0 = -${2 * d}x + ${d * d} + (${q})$.`, `$x^2$ の項が消えて $0 = -${2 * d}x + ${d * d} + (${q})$ です。`], [`$x = ${n(v)}$. The border moves by $${n(Math.abs(q) / (2 * d))}$ from the midpoint, toward the dearer bakery.`, `$x = ${n(v)}$ です。境界は中点から $${n(Math.abs(q) / (2 * d))}$ だけ、値段の高い店の方へ動きます。`]],
          set: { dist: 0 },
        };
      }
      const m = r.pick([0.1, 0.2, 0.25, 0.3, 0.4, 0.6, 0.7]), v = 1 - 2 * m;
      return {
        q: [`People are spread evenly on a street from $0$ to $1$, with a bakery at each end. Walking costs squared distance. The bakery at $0$ may serve only the fraction $${n(m)}$. By how much must its price exceed the other's?`, `$0$ から $1$ までの通りに人が一様に住み、両端に店があります。歩く費用は距離の2乗です。$0$ の店が受け持てるのは割合 $${n(m)}$ だけです。その値段は、もう一方よりどれだけ高くなければなりませんか。`],
        a: { type: 'num', v, tol: 1e-4 },
        hint: [`At the border $x = ${n(m)}$ both sums are equal.`, `境界 $x = ${n(m)}$ では二つの和が等しくなります。`],
        sol: [[`$${n(m)}^2 + p_1 = ${n(1 - m)}^2 + p_2$.`, `$${n(m)}^2 + p_1 = ${n(1 - m)}^2 + p_2$ です。`], [`$p_1 - p_2 = ${n((1 - m) ** 2)} - ${n(m * m)} = ${n(v)}$${v < 0 ? ', so it must in fact be cheaper' : ''}.`, `$p_1 - p_2 = ${n((1 - m) ** 2)} - ${n(m * m)} = ${n(v)}$ です。${v < 0 ? '負なので、実際には安くする必要があります。' : ''}`]],
        set: { dist: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['People are spread evenly on a street from $0$ to $1$, with a bakery at each end, and walking costs squared distance. The bakery at $0$ serves the fraction $x$. Write the total walking cost as a function of $x$.', '$0$ から $1$ までの通りに人が一様に住み、両端に店があります。歩く費用は距離の2乗です。$0$ の店が割合 $x$ を受け持つとき、歩く費用の合計を $x$ の式で書いてください。'],
        a: { type: 'expr', v: '(x^3+(1-x)^3)/3', vars: ['x'], dom: { x: [0.02, 0.98] } },
        hint: ['The best division is a single border at $x$.', '最良の分け方では、境界は $x$ の一か所だけです。'],
        sol: [['$\\int_0^x s^2\\,ds + \\int_x^1(1 - s)^2\\,ds$.', '$\\int_0^x s^2\\,ds + \\int_x^1(1 - s)^2\\,ds$ です。'], ['This is $\\tfrac13\\bigl(x^3 + (1 - x)^3\\bigr)$, smallest at $x = \\tfrac12$ where both prices agree.', 'これは $\\tfrac13\\bigl(x^3 + (1 - x)^3\\bigr)$ で、値段が等しくなる $x = \\tfrac12$ で最小です。']],
        set: { dist: 0 },
      };
      if (form === 1) {
        const p = r.int(1, 20), k = r.int(3, 6);
        return {
          q: [`In a town with $${k}$ bakeries the oven shares are all filled exactly. Now every bakery raises its price by $${p}$. How many customers change bakery?`, `$${k}$ 個の店がある町で、どの店もちょうど定員になっています。すべての店が値段を $${p}$ ずつ上げました。店を変える客は何人いますか。`],
          a: { type: 'int', v: 0 },
          hint: ['Each customer compares sums.', '客は和を比べて店を選びます。'],
          sol: [[`Every sum of walking cost and price goes up by the same $${p}$.`, `歩く費用と値段の和は、どの店でも同じ $${p}$ だけ増えます。`], ['The smallest stays the smallest, so nobody moves. Only differences of prices matter.', '最も小さい店は変わらないので、誰も動きません。意味があるのは値段の差だけです。']],
          set: { rounds: 6 },
        };
      }
      const k = r.int(0, 1);
      return {
        q: [k ? 'Walking costs plain distance, and two bakeries charge different prices. What shape is the border between their cells?' : 'Walking costs squared distance, and two bakeries charge different prices. What shape is the border between their cells?', k ? '歩く費用が距離そのもので、二つの店の値段が違います。受け持つ範囲の境界はどんな形ですか。' : '歩く費用が距離の2乗で、二つの店の値段が違います。受け持つ範囲の境界はどんな形ですか。'],
        a: { type: 'choice', opts: [['A straight line at right angles to the line joining them', '二つの店を結ぶ線に垂直な直線'], ['One branch of a hyperbola', '双曲線の一方の枝'], ['A circle around the dearer one', '高い方の店を囲む円'], ['An ellipse', '楕円']], v: k },
        hint: k ? ['The difference of the two distances is constant.', '二つの距離の差が一定です。'] : ['Expand both squares.', '二つの2乗を展開します。'],
        sol: k ? [['On the border $|x - y_1| - |x - y_2| = p_2 - p_1$.', '境界では $|x - y_1| - |x - y_2| = p_2 - p_1$ です。'], ['Points whose distances to two fixed points differ by a constant form a branch of a hyperbola.', '2定点からの距離の差が一定の点は、双曲線の一方の枝をなします。']] : [['On the border $|x - y_1|^2 + p_1 = |x - y_2|^2 + p_2$, and $|x|^2$ cancels.', '境界では $|x - y_1|^2 + p_1 = |x - y_2|^2 + p_2$ で、$|x|^2$ が消えます。'], ['What is left is linear in $x$ with normal direction $y_2 - y_1$.', '残るのは $x$ の1次式で、法線の向きは $y_2 - y_1$ です。']],
        set: { dist: k, rounds: 6 },
      };
    },
  ];
})();
