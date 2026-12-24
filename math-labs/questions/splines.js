'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, frac } = P.util;
  const C = (a, b) => { let c = 1; for (let i = 0; i < b; i++) c = c * (a - i) / (i + 1); return c; };
  const B = (m, i, t) => C(m, i) * t ** i * (1 - t) ** (m - i);

  /* ---------- 1. de Casteljau ---------- */
  Q['sp-casteljau'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.int(-4, 4), b = a + r.nz(-8, 8), t = r.pick([0.25, 0.5, 0.75, 0.2, 0.4]);
        return {
          q: [`One control point has height $${a}$ and the next has height $${b}$. What is their average at $t = ${n(t)}$?`, `ある制御点の高さは $${a}$、次の制御点の高さは $${b}$ です。$t = ${n(t)}$ での平均の高さはいくつですか。`],
          a: { type: 'num', v: (1 - t) * a + t * b, tol: 1e-6 },
          hint: ['Go a fraction $t$ of the way from the first to the second.', '1番目から2番目へ、割合 $t$ だけ進みます。'],
          sol: [[`$(1 - ${n(t)}) \\cdot (${a}) + ${n(t)} \\cdot (${b}) = ${n((1 - t) * a + t * b)}$.`, `$(1 - ${n(t)}) \\cdot (${a}) + ${n(t)} \\cdot (${b}) = ${n((1 - t) * a + t * b)}$ です。`], ['This one step, repeated, is the whole construction.', 'この1段階を繰り返すだけで、作図のすべてができます。']],
          set: { view: 0, t },
        };
      }
      if (form === 1) {
        const m = r.int(2, 5), v = m * (m + 1) / 2;
        return {
          q: [`A Bézier curve has degree $${m}$. How many averages of two points does it take to find one point of the curve?`, `次数 $${m}$ のベジエ曲線があります。曲線上の点を一つ求めるには、2点の平均を何回とりますか。`],
          a: { type: 'int', v },
          hint: [`The first round has $${m}$ segments, the next one fewer.`, `1回目の線分は $${m}$ 本で、次は1本少なくなります。`],
          sol: [[`There are $${m + 1}$ control points, so the rounds take $${Array.from({ length: m }, (_, i) => m - i).join(' + ')} = ${v}$ averages.`, `制御点は $${m + 1}$ 個なので、平均の回数は $${Array.from({ length: m }, (_, i) => m - i).join(' + ')} = ${v}$ です。`], ['The work grows like the square of the degree, one reason to keep the degree low.', '手間は次数の2乗のように増えます。次数を低く保つ理由の一つです。']],
          set: { view: 0, n: m },
        };
      }
      return {
        q: ['Which control points does a cubic Bézier curve pass through in general?', '一般に、3次のベジエ曲線が通る制御点はどれですか。'],
        a: { type: 'choice', opts: [['Only the first and the last', '最初と最後だけ'], ['All four', '四つすべて'], ['Only the two in the middle', '途中の二つだけ'], ['None of them', 'どれも通らない']], v: 0 },
        hint: ['Look at the shares at $t = 0$ and $t = 1$.', '$t = 0$ と $t = 1$ での割合を見ます。'],
        sol: [['At $t = 0$ the first control point has share $1$ and the others $0$; at $t = 1$ the last one has share $1$.', '$t = 0$ では最初の制御点の割合が $1$ でほかは $0$、$t = 1$ では最後の制御点の割合が $1$ です。'], ['In between every share is below $1$, so the inner points only pull.', 'その間ではどの割合も $1$ より小さいので、途中の点は引っ張るだけです。']],
        set: { view: 0, t: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const p = Array.from({ length: 4 }, () => r.int(0, 8)), v = (p[0] + 3 * p[1] + 3 * p[2] + p[3]) / 8;
        return {
          q: [`A cubic Bézier curve has control heights $${p.join(',\\ ')}$. What is its height at $t = \\tfrac12$?`, `3次ベジエ曲線の制御点の高さは $${p.join(',\\ ')}$ です。$t = \\tfrac12$ での高さはいくつですか。`],
          a: { type: 'num', v, tol: 1e-6, show: frac(8 * v, 8) },
          hint: ['The shares at $t = \\tfrac12$ are $\\tfrac18, \\tfrac38, \\tfrac38, \\tfrac18$.', '$t = \\tfrac12$ での割合は $\\tfrac18, \\tfrac38, \\tfrac38, \\tfrac18$ です。'],
          sol: [[`First averages: $${[0, 1, 2].map((i) => n((p[i] + p[i + 1]) / 2)).join(',\\ ')}$. Next: $${[0, 1].map((i) => n((p[i] + 2 * p[i + 1] + p[i + 2]) / 4)).join(',\\ ')}$.`, `最初の平均は $${[0, 1, 2].map((i) => n((p[i] + p[i + 1]) / 2)).join(',\\ ')}$、次は $${[0, 1].map((i) => n((p[i] + 2 * p[i + 1] + p[i + 2]) / 4)).join(',\\ ')}$ です。`], [`The last average is $${n(v)}$, the same as $\\tfrac18(${p[0]} + 3 \\cdot ${p[1]} + 3 \\cdot ${p[2]} + ${p[3]})$.`, `最後の平均は $${n(v)}$ で、$\\tfrac18(${p[0]} + 3 \\cdot ${p[1]} + 3 \\cdot ${p[2]} + ${p[3]})$ と一致します。`]],
          set: { view: 0, n: 3, t: 0.5 },
        };
      }
      if (form === 1) {
        const m = r.int(2, 5), i = r.int(0, m), t = r.pick([0.2, 0.25, 0.3, 0.4, 0.5, 0.6]), v = B(m, i, t);
        return {
          q: [`In a Bézier curve of degree $${m}$, what share does control point $P_${i}$ have at $t = ${n(t)}$?`, `次数 $${m}$ のベジエ曲線で、$t = ${n(t)}$ のときの制御点 $P_${i}$ の割合はいくつですか。`],
          a: { type: 'num', v, tol: 0.001 },
          hint: ['$B_i^n(t) = \\binom ni t^i(1 - t)^{n - i}$.', '$B_i^n(t) = \\binom ni t^i(1 - t)^{n - i}$ です。'],
          sol: [[`$\\binom{${m}}{${i}} = ${C(m, i)}$, so the share is $${C(m, i)} \\cdot ${n(t)}^{${i}} \\cdot ${n(1 - t)}^{${m - i}} = ${n(v)}$.`, `$\\binom{${m}}{${i}} = ${C(m, i)}$ なので、割合は $${C(m, i)} \\cdot ${n(t)}^{${i}} \\cdot ${n(1 - t)}^{${m - i}} = ${n(v)}$ です。`], [`Moving $P_${i}$ by $1$ moves this point of the curve by $${n(v)}$ in the same direction.`, `$P_${i}$ を $1$ 動かすと、曲線のこの点は同じ向きに $${n(v)}$ 動きます。`]],
          set: { view: 0, n: m, t },
        };
      }
      const m = r.int(2, 5), d = [r.nz(-3, 3), r.int(-3, 3)], v = d.map((x) => m * x);
      return {
        q: [`A plane Bézier curve of degree $${m}$ has $P_1 - P_0 = (${d.join(', ')})$. What is its velocity at $t = 0$?`, `次数 $${m}$ の平面ベジエ曲線で、$P_1 - P_0 = (${d.join(', ')})$ です。$t = 0$ での速度はいくつですか。`],
        a: { type: 'tuple', v, labels: ["$x'$", "$y'$"], tol: 1e-6 },
        hint: ['The velocity is the degree times the last segment of the construction.', '速度は、作図の最後の線分の次数倍です。'],
        sol: [["At $t = 0$ the last segment runs from $P_0$ to $P_1$.", '$t = 0$ では、最後の線分は $P_0$ から $P_1$ へ向かいます。'], [`$C'(0) = ${m}(P_1 - P_0) = (${v.join(', ')})$: the curve leaves along the first side of its polygon.`, `$C'(0) = ${m}(P_1 - P_0) = (${v.join(', ')})$ です。曲線は多角形の最初の辺に沿って出発します。`]],
        set: { view: 0, n: m, t: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const p = [r.int(0, 3), r.int(1, 6), r.int(0, 5)], c = [p[0] - 2 * p[1] + p[2], 2 * (p[1] - p[0]), p[0]];
        return {
          q: [`A quadratic Bézier curve has control heights $${p.join(',\\ ')}$. Write its height as a polynomial in $t$.`, `2次ベジエ曲線の制御点の高さは $${p.join(',\\ ')}$ です。高さを $t$ の多項式で書いてください。`],
          a: { type: 'expr', v: `(${c[0]})*t^2+(${c[1]})*t+(${c[2]})`, vars: ['t'], dom: { t: [0, 1] } },
          hint: ['Expand $(1 - t)^2a + 2t(1 - t)b + t^2c$.', '$(1 - t)^2a + 2t(1 - t)b + t^2c$ を展開します。'],
          sol: [[`$${p[0]}(1 - t)^2 + 2 \\cdot ${p[1]}\\,t(1 - t) + ${p[2]}\\,t^2$.`, `$${p[0]}(1 - t)^2 + 2 \\cdot ${p[1]}\\,t(1 - t) + ${p[2]}\\,t^2$ です。`], [`Collecting powers gives $t^2$ with coefficient $${c[0]}$, $t$ with $${c[1]}$ and the constant $${c[2]}$.`, `整理すると、$t^2$ の係数は $${c[0]}$、$t$ の係数は $${c[1]}$、定数項は $${c[2]}$ です。`]],
          set: { view: 0, n: 2 },
        };
      }
      if (form === 1) {
        const g = r.pick([0.8, 1.6, 3.2, 6.4]), k = r.int(2, 5), tol = g / 4 ** k;
        return {
          q: [`The control polygons of a curve are $${n(g)}$ mm away from it. Suppose each halving divides the gap by $4$. How many halvings bring it to $${n(tol, 6)}$ mm?`, `曲線と制御多角形のずれは $${n(g)}$ mm です。半分に切るごとにずれが $4$ 分の1になるとすると、$${n(tol, 6)}$ mm にするには何回切りますか。`],
          a: { type: 'int', v: k },
          hint: ['Solve $4^k = $ (old gap)/(new gap).', '$4^k = $（元のずれ）/（目標のずれ）を解きます。'],
          sol: [[`$${n(g)}/${n(tol, 6)} = ${4 ** k} = 4^{${k}}$.`, `$${n(g)}/${n(tol, 6)} = ${4 ** k} = 4^{${k}}$ です。`], [`So $${k}$ halvings, which make $${2 ** k}$ pieces. The number of pieces only doubles while the gap falls fourfold.`, `したがって $${k}$ 回で、切れ端は $${2 ** k}$ 個です。切れ端は2倍ずつしか増えないのに、ずれは4分の1ずつ減ります。`]],
          set: { view: 1, k },
        };
      }
      const a = r.int(1, 5), b = r.int(1, 5) * 2;
      return {
        q: [`A cubic Bézier curve with control heights $0,\\ x,\\ x,\\ 0$ must rise to height $${3 * a}$ at $t = \\tfrac12$. Find $x$.`, `制御点の高さが $0,\\ x,\\ x,\\ 0$ の3次ベジエ曲線が、$t = \\tfrac12$ で高さ $${3 * a}$ になるようにします。$x$ を求めてください。`],
        a: { type: 'num', v: 4 * a, tol: 1e-6 },
        hint: ['The two inner points have share $\\tfrac38$ each.', '途中の2点の割合はそれぞれ $\\tfrac38$ です。'],
        sol: [[`$\\tfrac38x + \\tfrac38x = \\tfrac34x = ${3 * a}$.`, `$\\tfrac38x + \\tfrac38x = \\tfrac34x = ${3 * a}$ です。`], [`$x = ${4 * a}$: the control points must sit higher than the curve they shape.`, `$x = ${4 * a}$ です。制御点は、作りたい曲線よりも高い位置に置く必要があります。`]],
        set: { view: 0, n: 3, t: 0.5 },
      };
    },
  ];

  /* ---------- 2. strips and B-splines ---------- */
  Q['sp-bspline'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const c = [r.int(-3, 6), r.int(-3, 6), r.int(-3, 6)], v = (c[0] + 4 * c[1] + c[2]) / 6;
        return {
          q: [`A cubic B-spline with evenly spaced knots has neighboring control heights $${c.join(',\\ ')}$. What is the height of the curve at the knot above the middle one?`, `節点が等間隔の3次Bスプラインで、並んだ制御点の高さは $${c.join(',\\ ')}$ です。中央の制御点に対応する節点での曲線の高さはいくつですか。`],
          a: { type: 'num', v, tol: 0.005, show: frac(6 * v, 6) },
          hint: ['The weights at a knot are $\\tfrac16, \\tfrac23, \\tfrac16$.', '節点での重みは $\\tfrac16, \\tfrac23, \\tfrac16$ です。'],
          sol: [[`$\\tfrac16(${c[0]}) + \\tfrac23(${c[1]}) + \\tfrac16(${c[2]}) = ${n(v)}$.`, `$\\tfrac16(${c[0]}) + \\tfrac23(${c[1]}) + \\tfrac16(${c[2]}) = ${n(v)}$ です。`], ['Unless the three points are in line, the curve misses the middle one.', '3点が一直線に並んでいない限り、曲線は中央の点を通りません。']],
          set: { mode: 1, sel: 6 },
        };
      }
      if (form === 1) {
        const p = r.int(1, 5);
        return {
          q: [`A B-spline has degree $${p}$ and distinct knots. On how many spans is one basis function different from zero?`, `次数 $${p}$ のBスプラインで、節点はすべて異なります。一つの基底関数が0でない区間はいくつですか。`],
          a: { type: 'int', v: p + 1 },
          hint: ['Degree $0$ gives one span, and each step of the recursion adds one.', '次数 $0$ なら1区間で、漸化式を1回使うごとに一つ増えます。'],
          sol: [[`The function $N_{i,${p}}$ lives between the knots $u_i$ and $u_{i+${p + 1}}$.`, `関数 $N_{i,${p}}$ が0でないのは、節点 $u_i$ と $u_{i+${p + 1}}$ の間です。`], [`That is $${p + 1}$ spans, and a control point changes the curve nowhere else.`, `これは $${p + 1}$ 区間で、制御点がそれ以外の場所の曲線を変えることはありません。`]],
          set: p === 3 ? { mode: 1, sel: 6 } : undefined,
        };
      }
      const s = r.int(0, 1);
      return {
        q: [s ? 'You move one duck on a long strip. Which part of the strip moves?' : 'You move one control point of a long cubic B-spline. Which part of the curve moves?', s ? '長い帯のおもりを一つ動かします。帯のどの部分が動きますか。' : '長い3次Bスプラインの制御点を一つ動かします。曲線のどの部分が動きますか。'],
        a: { type: 'choice', opts: [['All of it, less and less with distance', '全体が動き、離れるほど小さい'], ['Only four spans', '四つの区間だけ'], ['Only the two spans beside it', '隣の二つの区間だけ'], ['All of it, by the same amount', '全体が同じだけ動く']], v: s ? 0 : 1 },
        hint: s ? ['Slope and bending must stay continuous at the next duck, and at the one after.', '隣のおもりでも、その次のおもりでも、傾きと曲がりが連続でなければなりません。'] : ['Look at where its basis function is not zero.', '対応する基底関数が0でない場所を見ます。'],
        sol: [s ? ['The pieces share slope and bending at every duck, so a change in one span forces a change in the next.', 'どのおもりでも両側の傾きと曲がりが等しいので、一つの区間の変化は次の区間へ伝わります。'] : ['The curve changes by the shift times the basis function of that control point.', '曲線の変化は、動かした量とその制御点の基底関数との積です。'], s ? ['It shrinks to about $0.27$ of its size at each duck, but never to zero.', '影響はおもりごとに約 $0.27$ 倍になりますが、0にはなりません。'] : ['A cubic basis function is zero outside four spans.', '3次の基底関数は四つの区間の外では0です。']],
        set: { mode: 1 - s, sel: 5 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.pick([1, 2, 4, 5, 10]), k = r.int(2, 5), q = 2 - Math.sqrt(3), v = a * q ** k;
        return {
          q: [`Moving a duck in the middle of a very long strip changes its slope by $${a}^\\circ$ at the next duck (small slopes). How large is the change $${k}$ ducks further on, ignoring the sign?`, `非常に長い帯の中央のおもりを動かしたところ、隣のおもりでの傾きが $${a}^\\circ$ 変わりました（傾きは小さいとします）。さらに $${k}$ 個先のおもりでの変化の大きさはいくつですか。`],
          a: { type: 'num', v, rel: 0.01, unit: ['degrees', '度'] },
          hint: ['Each duck multiplies the effect by $-(2 - \\sqrt3)$.', 'おもりを一つ越えるごとに、影響は $-(2 - \\sqrt3)$ 倍になります。'],
          sol: [[`$${a} \\cdot (2 - \\sqrt3)^{${k}} = ${a} \\cdot 0.2679^{${k}} \\approx ${n(v, 5)}$ degrees.`, `$${a} \\cdot (2 - \\sqrt3)^{${k}} = ${a} \\cdot 0.2679^{${k}} \\approx ${n(v, 5)}$ 度です。`], ['The factor is the root of $1 + 4r + r^2 = 0$ that lies between $-1$ and $0$.', 'この倍率は、$1 + 4r + r^2 = 0$ の解のうち $-1$ と $0$ の間にあるものです。']],
          set: { mode: 0, sel: 5 },
        };
      }
      if (form === 1) {
        const y = [r.int(-3, 3), r.int(-3, 3), r.int(-3, 3)], v = 1.5 * (y[0] - 2 * y[1] + y[2]);
        return {
          q: [`A strip is held by just three ducks one unit apart, at heights $${y.join(',\\ ')}$, with free ends. What is $s''$ at the middle duck?`, `帯を、間隔1の三つのおもりだけで押さえます。高さは $${y.join(',\\ ')}$ で、両端は自由です。中央のおもりでの $s''$ はいくつですか。`],
          a: { type: 'num', v, tol: 1e-6 },
          hint: ['At the ends $M_0 = M_2 = 0$.', '両端では $M_0 = M_2 = 0$ です。'],
          sol: [[`$0 + 4M_1 + 0 = 6(${y[0]} - 2 \\cdot (${y[1]}) + ${y[2]}) = ${6 * (y[0] - 2 * y[1] + y[2])}$.`, `$0 + 4M_1 + 0 = 6(${y[0]} - 2 \\cdot (${y[1]}) + ${y[2]}) = ${6 * (y[0] - 2 * y[1] + y[2])}$ です。`], [`$M_1 = ${n(v)}$, and the bending falls off in a straight line to zero at each end.`, `$M_1 = ${n(v)}$ で、曲がりは両端に向かって直線的に0まで減ります。`]],
        };
      }
      const k = r.int(5, 20), p = r.int(2, 3);
      return {
        q: [`A B-spline of degree $${p}$ is built from $${k}$ spans with simple knots inside and clamped ends. How many control points does it have?`, `次数 $${p}$ のBスプラインが $${k}$ 個の区間からできています。内側の節点は重ならず、両端は固定されています。制御点は何個ですか。`],
        a: { type: 'int', v: k + p },
        hint: ['One span alone needs $p + 1$ points; each further span adds one.', '1区間だけなら $p + 1$ 個で、区間が増えるごとに一つ増えます。'],
        sol: [[`$${p + 1} + (${k} - 1) = ${k + p}$.`, `$${p + 1} + (${k} - 1) = ${k + p}$ です。`], ['The figure has $8$ spans of degree $3$ and so $11$ control points.', '図では次数 $3$ の区間が $8$ 個あるので、制御点は $11$ 個です。']],
        set: { mode: 1 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['A cubic B-spline bump on the knots $0, 1, 2, 3, 4$ starts from zero at $x = 0$. Write it as a function of $x$ for $0 \\le x \\le 1$.', '節点 $0, 1, 2, 3, 4$ の上の3次Bスプラインの山は、$x = 0$ で0から始まります。$0 \\le x \\le 1$ での式を $x$ で書いてください。'],
        a: { type: 'expr', v: 'x^3/6', vars: ['x'], dom: { x: [0.05, 0.98] } },
        hint: ['Value, slope and second derivative all vanish at $0$, and the value at $1$ is $\\tfrac16$.', '$0$ では値も傾きも2階導関数も0で、$1$ での値は $\\tfrac16$ です。'],
        sol: [['The bump joins the zero function at $x = 0$ with two continuous derivatives, so only the $x^3$ term can be present.', '山は $x = 0$ で0の関数と2階導関数まで連続につながるので、残るのは $x^3$ の項だけです。'], ['The recursion gives $\\tfrac x3 \\cdot \\tfrac x2 \\cdot x = \\tfrac{x^3}{6}$.', '漸化式から $\\tfrac x3 \\cdot \\tfrac x2 \\cdot x = \\tfrac{x^3}{6}$ です。']],
        set: { mode: 1, sel: 6 },
      };
      if (form === 1) {
        const m = r.int(1, 3);
        return {
          q: [`A knot of a cubic B-spline is repeated so that it counts $${m}$ time${m > 1 ? 's' : ''}. How many derivatives of the curve are guaranteed to be continuous there?`, `3次Bスプラインの節点を $${m}$ 重にします。そこで連続であることが保証される導関数は何階までですか。`],
          a: { type: 'int', v: 3 - m },
          hint: ['Each repetition costs one derivative.', '1回重ねるごとに、連続な導関数が一つ減ります。'],
          sol: [[`Continuity is of order $p - m = 3 - ${m} = ${3 - m}$.`, `連続な階数は $p - m = 3 - ${m} = ${3 - m}$ です。`], [m === 3 ? 'Only the value itself is continuous, so the curve can turn a corner.' : m === 2 ? 'The slope is still continuous, but the bending can jump.' : 'Slope and bending are both continuous, as on the draftsman\'s strip.', m === 3 ? '連続なのは値だけなので、曲線に角ができます。' : m === 2 ? '傾きは連続ですが、曲がりはとぶことができます。' : '傾きも曲がりも連続で、製図の帯と同じです。']],
          set: { mode: 1, pinch: m === 3 ? 1 : 0 },
        };
      }
      const h = r.pick([2, 3, 4, 6, 9]);
      return {
        q: [`Evenly spaced control points all have height $0$ except one, at height $x$. The highest point of the cubic B-spline is $${h}$. Find $x$.`, `等間隔に並んだ制御点の高さは、一つだけが $x$ で、残りはすべて $0$ です。3次Bスプラインの最高点の高さは $${h}$ です。$x$ を求めてください。`],
        a: { type: 'num', v: 1.5 * h, tol: 1e-6 },
        hint: ['The bump peaks at its middle knot.', '山は中央の節点で最も高くなります。'],
        sol: [[`The peak of the basis function is $\\tfrac23$, so $\\tfrac23x = ${h}$.`, `基底関数の最大値は $\\tfrac23$ なので、$\\tfrac23x = ${h}$ です。`], [`$x = ${n(1.5 * h)}$. Moving one control point by $1$ never moves the curve by more than $\\tfrac23$ here.`, `$x = ${n(1.5 * h)}$ です。ここでは、制御点を一つ $1$ 動かしても、曲線が $\\tfrac23$ より大きく動くことはありません。`]],
        set: { mode: 1, sel: 6 },
      };
    },
  ];

  /* ---------- 3. subdivision ---------- */
  Q['sp-subdivision'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const f = r.pick([6, 24, 10, 14, 30, 124]), k = r.int(1, 4);
        return {
          q: [`A cage has $${f}$ four-sided faces. How many faces does the mesh have after $${k}$ round${k > 1 ? 's' : ''}?`, `四角形の面が $${f}$ 枚ある骨組みがあります。$${k}$ 回細かくすると、面は何枚になりますか。`],
          a: { type: 'int', v: f * 4 ** k },
          hint: ['Every face is split into four.', 'どの面も四つに分かれます。'],
          sol: [[`$${f} \\cdot 4^{${k}} = ${f * 4 ** k}$.`, `$${f} \\cdot 4^{${k}} = ${f * 4 ** k}$ です。`], ['The count grows so fast that four or five rounds are enough for any picture.', '枚数は急速に増えるので、絵を描くには4、5回で十分です。']],
          set: { cage: f === 6 ? 0 : f === 24 ? 1 : 2, rounds: k },
        };
      }
      if (form === 1) {
        const p = Array.from({ length: 4 }, () => r.int(0, 8)), v = p.reduce((a, b) => a + b) / 4;
        return {
          q: [`The corners of a face have heights $${p.join(',\\ ')}$. What is the height of its new face point?`, `ある面の四隅の高さは $${p.join(',\\ ')}$ です。新しい面の点の高さはいくつですか。`],
          a: { type: 'num', v, tol: 1e-6 },
          hint: ['The plain average of the four corners.', '四隅のふつうの平均です。'],
          sol: [[`$\\tfrac14(${p.join(' + ')}) = ${n(v)}$.`, `$\\tfrac14(${p.join(' + ')}) = ${n(v)}$ です。`], ['The face need not be flat: the average is defined all the same.', '面が平らでなくても平均は決まります。']],
          set: { rounds: 1 },
        };
      }
      const k = r.int(1, 6);
      return {
        q: [`The cube cage has $8$ vertices where three edges meet. After $${k}$ round${k > 1 ? 's' : ''}, how many vertices of the mesh have three edges?`, `立方体の骨組みには、辺が3本集まる頂点が $8$ 個あります。$${k}$ 回細かくした後、辺が3本の頂点は何個ありますか。`],
        a: { type: 'int', v: 8 },
        hint: ['How many edges meet at a new face point? At a new edge point?', '新しい面の点には辺が何本集まりますか。新しい辺の点ではどうですか。'],
        sol: [['Every new point has exactly four edges, and old points keep their number.', '新しい点の辺はどれもちょうど4本で、もとの点の本数は変わりません。'], ['So there are still $8$, while the rest of the mesh becomes an ordinary grid.', 'したがって $8$ 個のままで、ほかの部分は普通の格子になっていきます。']],
        set: { cage: 0, rounds: Math.min(4, k) },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const nn = r.int(3, 6), F = r.int(0, 6), R = r.int(0, 6), V = r.int(0, 8), v = (F + 2 * R + (nn - 3) * V) / nn;
        return {
          q: [`A vertex at height $${V}$ has $${nn}$ edges. The new face points around it average $${F}$ and the midpoints of its edges average $${R}$. To what height does it move?`, `高さ $${V}$ の頂点に辺が $${nn}$ 本集まっています。まわりの新しい面の点の平均は $${F}$、辺の中点の平均は $${R}$ です。頂点はどの高さに移りますか。`],
          a: { type: 'num', v, tol: 0.005 },
          hint: ["$V' = (\\overline F + 2\\overline M + (n - 3)V)/n$.", "$V' = (\\overline F + 2\\overline M + (n - 3)V)/n$ です。"],
          sol: [[`$(${F} + 2 \\cdot ${R} + ${nn - 3} \\cdot ${V})/${nn} = ${n(v)}$.`, `$(${F} + 2 \\cdot ${R} + ${nn - 3} \\cdot ${V})/${nn} = ${n(v)}$ です。`], ['The more edges meet, the more the vertex keeps of its own position.', '集まる辺が多いほど、頂点は自分の位置を強く保ちます。']],
          set: { rounds: 1 },
        };
      }
      if (form === 1) {
        const [V, E, F] = r.pick([[8, 12, 6], [24, 48, 24], [126, 248, 124], [16, 28, 14], [32, 64, 32]]);
        return {
          q: [`A closed cage has $${V}$ vertices, $${E}$ edges and $${F}$ faces, all four-sided. How many vertices are there after one round?`, `閉じた骨組みに頂点が $${V}$、辺が $${E}$、四角形の面が $${F}$ あります。1回細かくした後の頂点は何個ですか。`],
          a: { type: 'int', v: V + E + F },
          hint: ['Old points, edge points and face points.', 'もとの点、辺の点、面の点を数えます。'],
          sol: [[`$${V} + ${E} + ${F} = ${V + E + F}$.`, `$${V} + ${E} + ${F} = ${V + E + F}$ です。`], [`The new mesh has $${4 * F}$ faces and $${8 * F}$ edges, so $V - E + F = ${V - E + F}$ is unchanged.`, `新しい網の面は $${4 * F}$、辺は $${8 * F}$ なので、$V - E + F = ${V - E + F}$ は変わりません。`]],
          set: V === 8 ? { cage: 0, rounds: 1 } : V === 24 ? { cage: 1, rounds: 1 } : V === 126 ? { cage: 2, rounds: 1 } : undefined,
        };
      }
      const a = r.int(1, 12);
      return {
        q: [`A cube cage has corners at distance $${a}$ from its center. How far from the center does a corner end up on the finished surface?`, `立方体の骨組みの角は、中心から距離 $${a}$ のところにあります。完成した曲面の上で、角は中心からどれだけ離れたところに行き着きますか。`],
        a: { type: 'num', v: a / 2, tol: 1e-6 },
        hint: ['The final place of a vertex is $\\dfrac{n^2V + 4\\sum E_i + \\sum F_i}{n(n + 5)}$, with neighbors $E_i$ and far corners $F_i$ of the faces.', '頂点の最終的な位置は $\\dfrac{n^2V + 4\\sum E_i + \\sum F_i}{n(n + 5)}$ です。$E_i$ は隣の頂点、$F_i$ は面の向かいの角です。'],
        sol: [['Put the corner at $(1, 1, 1)$. Its three neighbors add to $(1, 1, 1)$ and the three far corners to $(-1, -1, -1)$.', '角を $(1, 1, 1)$ とします。三つの隣の頂点の和は $(1, 1, 1)$、向かいの三つの角の和は $(-1, -1, -1)$ です。'], [`$(9 + 4 - 1)/24 = \\tfrac12$, so the distance is $${n(a / 2)}$.`, `$(9 + 4 - 1)/24 = \\tfrac12$ なので、距離は $${n(a / 2)}$ です。`]],
        set: { cage: 0, rounds: 4 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const g = r.int(0, 3), five = r.int(0, 6), three = 8 * (1 - g) + five;
        if (three >= 0) return {
          q: [`A closed surface with $${g}$ hole${g === 1 ? '' : 's'} is covered by four-sided faces. Exactly $${five}$ vertices have five edges and the only other irregular ones have three. How many have three?`, `穴が $${g}$ 個の閉じた曲面を四角形の面でおおいます。辺が5本の頂点はちょうど $${five}$ 個で、ほかの不規則な頂点はすべて3本です。3本の頂点は何個ですか。`],
          a: { type: 'int', v: three },
          hint: ['$\\sum(4 - n) = 4\\chi$ and $\\chi = 2 - 2g$ for $g$ holes.', '$\\sum(4 - n) = 4\\chi$ で、穴が $g$ 個なら $\\chi = 2 - 2g$ です。'],
          sol: [[`$\\chi = 2 - 2 \\cdot ${g} = ${2 - 2 * g}$, so the sum is $${8 - 8 * g}$.`, `$\\chi = 2 - 2 \\cdot ${g} = ${2 - 2 * g}$ なので、和は $${8 - 8 * g}$ です。`], [`Each three-edge vertex adds $1$ and each five-edge vertex $-1$: $${three} - ${five} = ${8 - 8 * g}$.`, `3本の頂点は $1$、5本の頂点は $-1$ を加えるので、$${three} - ${five} = ${8 - 8 * g}$ です。`]],
          set: { cage: g === 1 ? 1 : 0 },
        };
        return {
          q: [`A closed surface with $${g}$ holes is covered by four-sided faces. What is the sum of $4 - n$ over all vertices, where $n$ is the number of edges at the vertex?`, `穴が $${g}$ 個の閉じた曲面を四角形の面でおおいます。頂点に集まる辺の数を $n$ とするとき、すべての頂点についての $4 - n$ の和はいくつですか。`],
          a: { type: 'int', v: 8 - 8 * g },
          hint: ['It equals $4\\chi$, with $\\chi = 2 - 2g$.', '$4\\chi$ に等しく、$\\chi = 2 - 2g$ です。'],
          sol: [[`$\\chi = 2 - 2 \\cdot ${g} = ${2 - 2 * g}$.`, `$\\chi = 2 - 2 \\cdot ${g} = ${2 - 2 * g}$ です。`], [`The sum is $4\\chi = ${8 - 8 * g}$: such a surface must have vertices with more than four edges.`, `和は $4\\chi = ${8 - 8 * g}$ です。このような曲面には、辺が4本より多い頂点が必ずあります。`]],
        };
      }
      if (form === 1) return {
        q: ['A vertex has $x$ edges. After one round, what weight does its own old position have in its new position, once the face points are written out? Give it as a function of $x$.', '辺が $x$ 本集まる頂点があります。面の点ももとの点で書き直したとき、1回後の新しい位置の中で、自分のもとの位置の重みはいくつですか。$x$ の式で答えてください。'],
        a: { type: 'expr', v: '1-7/(4*x)', vars: ['x'], dom: { x: [3, 9] } },
        hint: ['The vertex also appears in each face point with weight $\\tfrac14$ and in each midpoint with weight $\\tfrac12$.', '頂点は、どの面の点にも重み $\\tfrac14$ で、どの中点にも重み $\\tfrac12$ で現れます。'],
        sol: [["In $V' = (\\overline F + 2\\overline M + (x - 3)V)/x$ the old position enters with $\\tfrac14 + 2 \\cdot \\tfrac12 + (x - 3)$ over $x$.", "$V' = (\\overline F + 2\\overline M + (x - 3)V)/x$ の中で、もとの位置の重みは $\\tfrac14 + 2 \\cdot \\tfrac12 + (x - 3)$ を $x$ で割ったものです。"], ['That is $1 - \\dfrac{7}{4x}$: for $x = 4$ it is $\\tfrac{9}{16}$, the weight in the splitting of a cubic B-spline surface.', 'つまり $1 - \\dfrac{7}{4x}$ です。$x = 4$ なら $\\tfrac{9}{16}$ で、3次Bスプライン曲面を分割するときの重みと一致します。']],
        set: { rounds: 1 },
      };
      const k = r.int(0, 1);
      return {
        q: [k ? 'Which closed surface can be covered by four-sided faces with exactly four edges at every vertex?' : 'What is special about the finished surface at an irregular vertex?', k ? 'どの頂点にもちょうど4本の辺が集まるように、四角形の面でおおうことができる閉じた曲面はどれですか。' : '完成した曲面は、不規則な頂点のところでどうなっていますか。'],
        a: { type: 'choice', opts: k ? [['A ring', '輪'], ['A sphere', '球面'], ['A ring with two holes', '穴が二つある輪'], ['Any of them', 'どれでもよい']] : [['It has a tangent plane, but its curvature is not continuous', '接平面はあるが、曲率は連続でない'], ['It has a sharp point', 'とがっている'], ['It has a small hole', '小さな穴がある'], ['Nothing, it is like any other point', 'ほかの点と変わらない']], v: 0 },
        hint: k ? ['The sum of $4 - n$ is $4\\chi$.', '$4 - n$ の和は $4\\chi$ です。'] : ['Around it the mesh never becomes a regular grid.', 'そのまわりの網は、いつまでも規則的な格子になりません。'],
        sol: k ? [['With four edges everywhere the sum is $0$, so $\\chi = 0$.', 'どこでも4本なら和は $0$ なので、$\\chi = 0$ です。'], ['Of these only the ring has $\\chi = 0$; the sphere has $2$ and the surface with two holes $-2$.', 'この中で $\\chi = 0$ なのは輪だけです。球面は $2$、穴が二つの曲面は $-2$ です。']] : [['Away from it the surface is a cubic B-spline surface, with continuous curvature.', 'その点から離れたところでは曲面は3次Bスプライン曲面で、曲率も連続です。'], ['At the vertex itself the averages still settle on one tangent plane, but not on one curvature.', '頂点そのものでは、平均は一つの接平面に落ち着きますが、曲率は一つに定まりません。']],
        set: { cage: k ? 1 : 0, rounds: 3 },
      };
    },
  ];
})();
