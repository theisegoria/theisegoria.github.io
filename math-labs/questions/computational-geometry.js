'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const orient = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const pt = (p) => `(${p[0]},${p[1]})`;
  const list = (A) => A.map(pt).join(',\\ ');
  function hull(S) {   // monotone chain, counterclockwise, collinear points dropped
    const A = S.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), lo = [], up = [];
    for (const p of A) { while (lo.length >= 2 && orient(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (const p of A.slice().reverse()) { while (up.length >= 2 && orient(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    return lo.slice(0, -1).concat(up.slice(0, -1));
  }
  const area = (H) => H.reduce((s, p, i) => { const q = H[(i + 1) % H.length]; return s + p[0] * q[1] - p[1] * q[0]; }, 0) / 2;
  function distinctPts(r, k, lo, hi) { const S = [], seen = new Set(); while (S.length < k) { const p = [r.int(lo, hi), r.int(lo, hi)], key = p.join(','); if (!seen.has(key)) { seen.add(key); S.push(p); } } return S; }
  function circ(a, b, c) {
    const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1])), A = a[0] ** 2 + a[1] ** 2, B = b[0] ** 2 + b[1] ** 2, C = c[0] ** 2 + c[1] ** 2;
    const x = (A * (b[1] - c[1]) + B * (c[1] - a[1]) + C * (a[1] - b[1])) / d, y = (A * (c[0] - b[0]) + B * (a[0] - c[0]) + C * (b[0] - a[0])) / d;
    return { c: [x, y], r: Math.hypot(a[0] - x, a[1] - y) };
  }
  function niceTriangle(r) {   // integer vertices with an integer or half-integer circumcenter, not collinear
    for (;;) { const a = [r.int(-4, 4), r.int(-4, 4)], b = [r.int(-4, 4), r.int(-4, 4)], c = [r.int(-4, 4), r.int(-4, 4)]; if (Math.abs(orient(a, b, c)) < 2) continue; const C = circ(a, b, c); if (Number.isInteger(2 * C.c[0]) && Number.isInteger(2 * C.c[1])) return [a, b, c, C]; }
  }

  /* ---------------- 1. convex hulls ---------------- */
  Q['cg-hull'] = [
    (r) => {
      if (r.int(0, 1) === 0) {
        let a, b, c; do { a = [r.int(-5, 5), r.int(-5, 5)]; b = [r.int(-5, 5), r.int(-5, 5)]; c = [r.int(-5, 5), r.int(-5, 5)]; } while (orient(a, b, c) === 0 && r.chance(0.8));
        const o = orient(a, b, c), v = o > 0 ? 0 : o < 0 ? 1 : 2;
        return {
          q: [`Going $a = ${pt(a)} \\to b = ${pt(b)} \\to c = ${pt(c)}$, is the turn at $b$ to the left, to the right, or straight?`, `$a = ${pt(a)} \\to b = ${pt(b)} \\to c = ${pt(c)}$ と進むとき、$b$ での曲がり方は左、右、まっすぐのどれですか。`],
          a: { type: 'choice', opts: [['left turn', '左に曲がる'], ['right turn', '右に曲がる'], ['straight (collinear)', 'まっすぐ（一直線上）']], v, fixed: true },
          hint: ['Compute $(b_x - a_x)(c_y - a_y)$ minus $(b_y - a_y)(c_x - a_x)$; positive means left.', '$(b_x - a_x)(c_y - a_y)$ から $(b_y - a_y)(c_x - a_x)$ を引きます。正なら左です。'],
          sol: [[`$(${b[0] - a[0]})(${c[1] - a[1]}) - (${b[1] - a[1]})(${c[0] - a[0]}) = ${o}$.`, `$(${b[0] - a[0]})(${c[1] - a[1]}) - (${b[1] - a[1]})(${c[0] - a[0]}) = ${o}$ です。`], [o > 0 ? 'Positive: a left turn, as on a counterclockwise hull.' : o < 0 ? 'Negative: a right turn, so a Graham scan would pop $b$.' : 'Zero: the three points are collinear.', o > 0 ? '正なので左に曲がり、反時計回りの凸包と同じです。' : o < 0 ? '負なので右に曲がり、グラハムの走査なら $b$ を取り除きます。' : '0 なので三点は一直線上にあります。']],
        };
      }
      const nn = r.int(8, 40), h = r.int(3, nn);
      return {
        q: [`Gift wrapping on $n = ${nn}$ points finds $h = ${h}$ hull vertices, testing $n - 2$ points for each. How many orientation tests does it make?`, `$n = ${nn}$ 個の点にギフト包装法を使うと凸包の頂点が $h = ${h}$ 個見つかり、それぞれで $n - 2$ 個の点を判定します。向きの判定は全部で何回ですか。`],
        a: { type: 'int', v: h * (nn - 2) },
        hint: ['One full scan per hull vertex.', '凸包の頂点一つにつき一回、全体を走査します。'],
        sol: [[`$h(n-2) = ${h} \\times ${nn - 2}$.`, `$h(n-2) = ${h} \\times ${nn - 2}$ です。`], [`$= ${h * (nn - 2)}$ tests: ${h === nn ? 'every point is on the hull, the quadratic worst case' : 'the cost depends on the output size $h$'}.`, `$= ${h * (nn - 2)}$ 回です。${h === nn ? 'すべての点が凸包上にある、2 乗の最悪の場合です' : '費用は出力の大きさ $h$ によります'}。`]],
        set: { alg: 0, n: nn },
      };
    },
    (r) => {
      const S = distinctPts(r, r.int(6, 8), 0, 6), H = hull(S), form = r.int(0, 1);
      if (form === 0) return {
        q: [`How many of the points $${list(S)}$ are vertices of their convex hull?`, `点 $${list(S)}$ のうち、凸包の頂点はいくつですか。`],
        a: { type: 'int', v: H.length },
        hint: ['Plot them; a point is a vertex if some line through it has all others on one side. Points in the middle of a hull edge do not count.', '点を描いてみます。ある直線を通してほかの点がすべて片側にくるなら、その点は頂点です。凸包の辺の途中にある点は数えません。'],
        sol: [[`The hull, counterclockwise from the lowest-left point: $${list(H)}$.`, `最も左下の点から反時計回りに凸包をたどると $${list(H)}$ です。`], [`So $h = ${H.length}$ of the $${S.length}$ points are corners; the others are inside or on an edge.`, `よって $${S.length}$ 個のうち $h = ${H.length}$ 個が角で、ほかは内部か辺の上にあります。`]],
      };
      const A = area(H);
      return {
        q: [`What is the area of the convex hull of $${list(S)}$?`, `$${list(S)}$ の凸包の面積はいくらですか。`],
        a: { type: 'num', v: A, tol: 1e-6 },
        hint: ['Find the hull vertices in order, then use the shoelace formula $\\tfrac12\\sum (x_iy_{i+1} - x_{i+1}y_i)$.', '凸包の頂点を順に求め、靴ひも公式 $\\tfrac12\\sum (x_iy_{i+1} - x_{i+1}y_i)$ を使います。'],
        sol: [[`Hull in counterclockwise order: $${list(H)}$.`, `反時計回りの凸包は $${list(H)}$ です。`], [`The shoelace sum is $${n(2 * A)}$, so the area is $${n(A)}$.`, `靴ひも公式の和は $${n(2 * A)}$ なので、面積は $${n(A)}$ です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.int(5, 14); let lg = 0; for (let k = 2; k <= m; k++) lg += Math.log2(k); const v = Math.ceil(lg - 1e-9);
        return {
          q: [`Any convex hull algorithm can sort $${m}$ numbers by placing them on a parabola. At least how many comparisons must a comparison sort of $${m}$ numbers make in the worst case?`, `どの凸包のアルゴリズムも、数を放物線上に置くことで $${m}$ 個の数を整列できます。$${m}$ 個の数の比較ソートは、最悪の場合少なくとも何回比較しなければなりませんか。`],
          a: { type: 'int', v },
          hint: ['There are $n!$ orders to tell apart and each comparison has two outcomes.', '区別すべき順序は $n!$ 通りで、各比較の結果は二通りです。'],
          sol: [[`$\\log_2 ${m}! = ${n(lg, 4)}$.`, `$\\log_2 ${m}! = ${n(lg, 4)}$ です。`], [`A decision tree of depth $d$ has at most $2^d$ leaves, so $d \\ge \\lceil ${n(lg, 4)} \\rceil = ${v}$; the same bound then holds for convex hulls, up to the linear cost of the reduction.`, `深さ $d$ の決定木の葉は高々 $2^d$ 個なので $d \\ge \\lceil ${n(lg, 4)} \\rceil = ${v}$ です。帰着の線形の手間を除いて、同じ下界が凸包にも成り立ちます。`]],
          set: { set: 2, n: Math.max(5, m) },
        };
      }
      if (form === 1) {
        const xs = r.sample([-7, -5, -4, -3, -2, -1, 1, 2, 3, 4, 6, 8], r.int(5, 7)), k = r.int(2, xs.length - 1), sorted = xs.slice().sort((a, b) => a - b);
        return {
          q: [`The numbers $${xs.join(', ')}$ are placed on the parabola as $(x, x^2)$. Walking counterclockwise round the convex hull from the leftmost point, which $x$ is the ${k}${k === 2 ? 'nd' : k === 3 ? 'rd' : 'th'} vertex visited?`, `数 $${xs.join(', ')}$ を放物線上の点 $(x, x^2)$ として置きます。最も左の点から凸包を反時計回りにたどるとき、${k} 番目に訪れる頂点の $x$ はいくつですか。`],
          a: { type: 'int', v: sorted[k - 1] },
          hint: ['Every point of the parabola is a hull vertex, and the lower chain runs left to right.', '放物線上のどの点も凸包の頂点で、下側の鎖は左から右へ進みます。'],
          sol: [[`Counterclockwise from the leftmost point the hull follows the parabola: $${sorted.join(' \\to ')}$.`, `最も左の点から反時計回りにたどると、凸包は放物線に沿って $${sorted.join(' \\to ')}$ と進みます。`], [`The ${k}${k === 2 ? 'nd' : k === 3 ? 'rd' : 'th'} vertex is $${sorted[k - 1]}$, the ${k}${k === 2 ? 'nd' : k === 3 ? 'rd' : 'th'} smallest number: the hull has sorted the input.`, `${k} 番目の頂点は $${sorted[k - 1]}$ で、${k} 番目に小さい数です。凸包が入力を整列したことになります。`]],
        };
      }
      const nn = r.pick([16, 32, 64, 128, 256, 1024]), lg = Math.log2(nn), v = Math.floor((nn * lg) / (nn - 2)) + 1;
      return {
        q: [`For $n = ${nn}$ points, gift wrapping costs $h(n-2)$ tests and the Graham scan about $n\\log_2 n$. What is the smallest number of hull vertices $h$ for which gift wrapping does more work?`, `$n = ${nn}$ 個の点で、ギフト包装法の費用は $h(n-2)$ 回、グラハムの走査はおよそ $n\\log_2 n$ 回です。ギフト包装法のほうが手間のかかる最小の凸包の頂点数 $h$ はいくつですか。`],
        a: { type: 'int', v },
        hint: ['Solve $h(n-2) > n\\log_2 n$ for the smallest integer $h$.', '$h(n-2) > n\\log_2 n$ を満たす最小の整数 $h$ を求めます。'],
        sol: [[`$n\\log_2 n = ${nn} \\times ${n(lg)} = ${n(nn * lg)}$, and $n - 2 = ${nn - 2}$.`, `$n\\log_2 n = ${nn} \\times ${n(lg)} = ${n(nn * lg)}$、$n - 2 = ${nn - 2}$ です。`], [`$h > ${n(nn * lg)}/${nn - 2} = ${n((nn * lg) / (nn - 2), 4)}$, so $h = ${v}$: gift wrapping wins only while the hull has fewer than about $\\log_2 n$ vertices.`, `$h > ${n(nn * lg)}/${nn - 2} = ${n((nn * lg) / (nn - 2), 4)}$ なので $h = ${v}$ です。ギフト包装法が勝つのは凸包の頂点がおよそ $\\log_2 n$ 個より少ないときだけです。`]],
      };
    },
  ];

  /* ---------------- 2. Voronoi, Delaunay and the lift ---------------- */
  Q['cg-delaunay'] = [
    (r) => {
      const nn = r.int(4, 24), h = r.int(3, Math.min(nn, 12)), tri = r.int(0, 1) === 0;
      return {
        q: [tri ? `A Delaunay triangulation of $n = ${nn}$ sites in general position has $h = ${h}$ sites on the convex hull. How many triangles does it have?` : `A Delaunay triangulation of $n = ${nn}$ sites in general position has $h = ${h}$ sites on the convex hull. How many edges does it have?`, tri ? `一般の位置にある $n = ${nn}$ 個の点のドロネー三角形分割で、凸包上の点は $h = ${h}$ 個です。三角形はいくつありますか。` : `一般の位置にある $n = ${nn}$ 個の点のドロネー三角形分割で、凸包上の点は $h = ${h}$ 個です。辺は何本ありますか。`],
        a: { type: 'int', v: tri ? 2 * nn - 2 - h : 3 * nn - 3 - h },
        hint: ['Count angles: the triangles share $2\\pi$ at each interior site and the hull polygon\'s interior angles at the hull sites.', '角を数えます。内部の点では三角形が $2\\pi$ を分け合い、凸包上の点では凸包の多角形の内角を分け合います。'],
        sol: [[`Angle sum: $\\pi F = 2\\pi(n - h) + (h - 2)\\pi$, so $F = 2n - 2 - h = ${2 * nn - 2 - h}$.`, `角の和から $\\pi F = 2\\pi(n - h) + (h - 2)\\pi$ なので $F = 2n - 2 - h = ${2 * nn - 2 - h}$ です。`], [`Each triangle has 3 edges, interior edges are shared and the $h$ hull edges are not: $E = (3F + h)/2 = 3n - 3 - h = ${3 * nn - 3 - h}$. ${tri ? '' : 'Euler checks it: $V - E + (F + 1) = 2$.'}`, `各三角形には辺が 3 本あり、内部の辺は共有され、凸包の $h$ 本の辺は共有されないので $E = (3F + h)/2 = 3n - 3 - h = ${3 * nn - 3 - h}$ です。${tri ? '' : 'オイラーの公式 $V - E + (F + 1) = 2$ でも確かめられます。'}`]],
        set: { n: nn },
      };
    },
    (r) => {
      if (r.int(0, 1) === 0) {
        const [a, b, c, C] = niceTriangle(r);
        return {
          q: [`Find the circumcenter of the triangle $${list([a, b, c])}$, the Voronoi vertex where the cells of these three sites meet.`, `三角形 $${list([a, b, c])}$ の外心、つまりこの三点の領域が出会うボロノイ図の頂点を求めてください。`],
          a: { type: 'tuple', v: C.c, labels: ['$x$', '$y$'], tol: 1e-6 },
          hint: ['Intersect two perpendicular bisectors: points equidistant from $a$ and $b$, and from $a$ and $c$.', '二本の垂直二等分線、つまり $a$ と $b$ から等距離の点と、$a$ と $c$ から等距離の点の交点を求めます。'],
          sol: [[`$|x - a|^2 = |x - b|^2$ gives $2(b - a)\\cdot x = |b|^2 - |a|^2$, a line; likewise for $a$ and $c$.`, `$|x - a|^2 = |x - b|^2$ から直線 $2(b - a)\\cdot x = |b|^2 - |a|^2$ が得られ、$a$ と $c$ についても同様です。`], [`Solving the two linear equations gives $(${n(C.c[0])},\\ ${n(C.c[1])})$, at distance $${n(C.r, 4)}$ from all three sites.`, `二つの一次方程式を解くと $(${n(C.c[0])},\\ ${n(C.c[1])})$ で、三点すべてから距離 $${n(C.r, 4)}$ にあります。`]],
        };
      }
      const [a, b, c, C] = niceTriangle(r); let d;
      do { d = [r.int(-5, 5), r.int(-5, 5)]; } while ([a, b, c].some((p) => p[0] === d[0] && p[1] === d[1]) || Math.abs(Math.hypot(d[0] - C.c[0], d[1] - C.c[1]) - C.r) < 0.05);
      const dist = Math.hypot(d[0] - C.c[0], d[1] - C.c[1]), inside = dist < C.r;
      return {
        q: [`Is the site $d = ${pt(d)}$ inside the circumcircle of $${list([a, b, c])}$, so that this triangle cannot be Delaunay once $d$ is added?`, `点 $d = ${pt(d)}$ は $${list([a, b, c])}$ の外接円の内部にあり、$d$ を加えるとこの三角形はドロネー三角形でなくなりますか。`],
        a: { type: 'choice', opts: [['yes, inside', 'はい、内部にある'], ['no, outside', 'いいえ、外部にある']], v: inside ? 0 : 1, fixed: true },
        hint: ['Find the circumcenter and radius, then compare the distance from $d$.', '外心と半径を求め、$d$ からの距離と比べます。'],
        sol: [[`The circumcircle has center $(${n(C.c[0])},\\ ${n(C.c[1])})$ and radius $${n(C.r, 4)}$.`, `外接円の中心は $(${n(C.c[0])},\\ ${n(C.c[1])})$、半径は $${n(C.r, 4)}$ です。`], [`$d$ is at distance $${n(dist, 4)}$, ${inside ? 'less' : 'more'} than the radius, so it is ${inside ? 'inside: the lifted $d$ lies below the plane of the lifted triangle' : 'outside: the lifted $d$ lies above that plane'}.`, `$d$ までの距離は $${n(dist, 4)}$ で半径より${inside ? '小さいので内部にあり、持ち上げた $d$ は持ち上げた三角形の平面より下にあります' : '大きいので外部にあり、持ち上げた $d$ はその平面より上にあります'}。`]],
      };
    },
    (r) => {
      if (r.int(0, 1) === 0) {
        const al = r.int(-4, 4), be = r.int(-4, 4), ga = r.int(1, 9), v = Math.sqrt(ga + (al * al + be * be) / 4);
        return {
          q: [`A plane $z = ${al}x ${be < 0 ? '-' : '+'} ${Math.abs(be)}y + ${ga}$ cuts the paraboloid $z = x^2 + y^2$. What is the radius of the circle it projects to in the plane?`, `平面 $z = ${al}x ${be < 0 ? '-' : '+'} ${Math.abs(be)}y + ${ga}$ が放物面 $z = x^2 + y^2$ を切ります。平面に投影した円の半径はいくらですか。`],
          a: { type: 'num', v, show: `\\sqrt{${ga * 4 + al * al + be * be}}/2` },
          hint: ['Set $x^2 + y^2 = \\alpha x + \\beta y + \\gamma$ and complete the squares.', '$x^2 + y^2 = \\alpha x + \\beta y + \\gamma$ とおいて平方完成します。'],
          sol: [[`$(x - ${al}/2)^2 + (y - ${be}/2)^2 = ${ga} + (${al}^2 + ${be}^2)/4 = ${n(ga + (al * al + be * be) / 4)}$.`, `$(x - ${al}/2)^2 + (y - ${be}/2)^2 = ${ga} + (${al}^2 + ${be}^2)/4 = ${n(ga + (al * al + be * be) / 4)}$ です。`], [`So the circle has center $(${n(al / 2)},\\ ${n(be / 2)})$ and radius $${n(v, 4)}$: every plane through three lifted sites hides a circle through the sites themselves.`, `よって円の中心は $(${n(al / 2)},\\ ${n(be / 2)})$、半径は $${n(v, 4)}$ です。持ち上げた三点を通る平面にはいつも、もとの三点を通る円が隠れています。`]],
        };
      }
      const [a, b, c, C] = niceTriangle(r), ga = C.r * C.r - C.c[0] ** 2 - C.c[1] ** 2;
      return {
        q: [`Lift the sites $${list([a, b, c])}$ to $(x, y, x^2 + y^2)$. The plane through the three lifted points is $z = \\alpha x + \\beta y + \\gamma$. Find $\\gamma$.`, `点 $${list([a, b, c])}$ を $(x, y, x^2 + y^2)$ に持ち上げます。持ち上げた三点を通る平面を $z = \\alpha x + \\beta y + \\gamma$ とするとき、$\\gamma$ を求めてください。`],
        a: { type: 'num', v: ga, tol: 1e-6 },
        hint: ['The plane meets the paraboloid in the lift of the circumcircle, so $\\alpha$ and $\\beta$ are twice the center and $\\gamma = r^2 - |c|^2$.', '平面は外接円を持ち上げた曲線で放物面と交わるので、$\\alpha$ と $\\beta$ は中心の 2 倍で、$\\gamma = r^2 - |c|^2$ です。'],
        sol: [[`The circumcenter is $c = (${n(C.c[0])},\\ ${n(C.c[1])})$ with $r^2 = ${n(C.r * C.r)}$, so $\\alpha = ${n(2 * C.c[0])}$ and $\\beta = ${n(2 * C.c[1])}$.`, `外心は $c = (${n(C.c[0])},\\ ${n(C.c[1])})$、$r^2 = ${n(C.r * C.r)}$ なので $\\alpha = ${n(2 * C.c[0])}$、$\\beta = ${n(2 * C.c[1])}$ です。`], [`$\\gamma = r^2 - |c|^2 = ${n(C.r * C.r)} - ${n(C.c[0] ** 2 + C.c[1] ** 2)} = ${n(ga)}$; check with $${pt(a)}$: $${n(a[0] ** 2 + a[1] ** 2)} = ${n(2 * C.c[0])}\\cdot${a[0]} + ${n(2 * C.c[1])}\\cdot${a[1]} + ${n(ga)}$.`, `$\\gamma = r^2 - |c|^2 = ${n(C.r * C.r)} - ${n(C.c[0] ** 2 + C.c[1] ** 2)} = ${n(ga)}$ です。$${pt(a)}$ で確かめると $${n(a[0] ** 2 + a[1] ** 2)} = ${n(2 * C.c[0])}\\cdot${a[0]} + ${n(2 * C.c[1])}\\cdot${a[1]} + ${n(ga)}$ です。`]],
      };
    },
  ];

  /* ---------------- 3. nearest neighbors ---------------- */
  Q['cg-nearest'] = [
    (r) => {
      const S = distinctPts(r, 4, -5, 5); let q, ds;
      for (;;) { q = [r.int(-5, 5), r.int(-5, 5)]; ds = S.map((p) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2); const m = Math.min(...ds); if (ds.filter((x) => x === m).length === 1 && m > 0) break; }
      const v = ds.indexOf(Math.min(...ds)) + 1;
      return {
        q: [`Sites $p_1, \\dots, p_4 = ${list(S)}$. In whose Voronoi cell does $q = ${pt(q)}$ lie? Give the index.`, `点 $p_1, \\dots, p_4 = ${list(S)}$ があります。$q = ${pt(q)}$ はどの点のボロノイ領域にありますか。番号で答えてください。`],
        a: { type: 'int', v },
        hint: ['The cell of the nearest site; compare squared distances.', '最も近い点の領域です。距離の 2 乗を比べます。'],
        sol: [[`Squared distances: ${ds.map((x, i) => `$|q - p_${i + 1}|^2 = ${x}$`).join(', ')}.`, `距離の 2 乗：${ds.map((x, i) => `$|q - p_${i + 1}|^2 = ${x}$`).join('、')}。`], [`The smallest is $p_${v}$, so $q$ lies in its cell.`, `最小は $p_${v}$ なので、$q$ はその領域にあります。`]],
      };
    },
    (r) => {
      if (r.int(0, 1) === 0) {
        let a, b; do { [a, b] = distinctPts(r, 2, -5, 5); } while (a[0] === b[0] || a[1] === b[1]);
        const u = b[0] - a[0], w = b[1] - a[1], c = (b[0] ** 2 + b[1] ** 2 - a[0] ** 2 - a[1] ** 2) / 2;
        return {
          q: [`The Voronoi cells of $p = ${pt(a)}$ and $p' = ${pt(b)}$ are separated by the line ${u}x ${w < 0 ? '-' : '+'} ${Math.abs(w)}y = c$. Find $c$.`.replace('line ', 'line $'), `$p = ${pt(a)}$ と $p' = ${pt(b)}$ のボロノイ領域は直線 $${u}x ${w < 0 ? '-' : '+'} ${Math.abs(w)}y = c$ で分けられます。$c$ を求めてください。`],
          a: { type: 'num', v: c, tol: 1e-6 },
          hint: ['Expand $|x - p|^2 = |x - p\'|^2$.', '$|x - p|^2 = |x - p\'|^2$ を展開します。'],
          sol: [[`$|x - p|^2 = |x - p'|^2$ gives $2(p' - p)\\cdot x = |p'|^2 - |p|^2$, that is $(p' - p)\\cdot x = (|p'|^2 - |p|^2)/2$.`, `$|x - p|^2 = |x - p'|^2$ から $2(p' - p)\\cdot x = |p'|^2 - |p|^2$、つまり $(p' - p)\\cdot x = (|p'|^2 - |p|^2)/2$ です。`], [`$c = (${b[0] ** 2 + b[1] ** 2} - ${a[0] ** 2 + a[1] ** 2})/2 = ${n(c)}$: the perpendicular bisector, through the midpoint $(${n((a[0] + b[0]) / 2)},\\ ${n((a[1] + b[1]) / 2)})$.`, `$c = (${b[0] ** 2 + b[1] ** 2} - ${a[0] ** 2 + a[1] ** 2})/2 = ${n(c)}$ です。中点 $(${n((a[0] + b[0]) / 2)},\\ ${n((a[1] + b[1]) / 2)})$ を通る垂直二等分線です。`]],
        };
      }
      const nn = r.int(10, 200), h = r.int(3, Math.min(30, nn)), v = (2 * (3 * nn - 3 - h)) / nn;
      return {
        q: [`$n = ${nn}$ sites in general position have $h = ${h}$ on the convex hull. What is the average number of Voronoi neighbors of a site?`, `一般の位置にある $n = ${nn}$ 個の点のうち $h = ${h}$ 個が凸包上にあります。点のボロノイ領域の隣の数の平均はいくつですか。`],
        a: { type: 'num', v, tol: 0.006 },
        hint: ['Neighbors are Delaunay edges; each edge counts for both its ends.', '隣はドロネーの辺に対応し、各辺は両端で数えられます。'],
        sol: [[`The Delaunay graph has $3n - 3 - h = ${3 * nn - 3 - h}$ edges.`, `ドロネーのグラフの辺は $3n - 3 - h = ${3 * nn - 3 - h}$ 本です。`], [`Average degree $2 \\times ${3 * nn - 3 - h}/${nn} = ${n(v, 4)}$, always below $6$: a typical Voronoi cell is a hexagon or smaller.`, `平均の次数は $2 \\times ${3 * nn - 3 - h}/${nn} = ${n(v, 4)}$ で、いつも $6$ より小さく、典型的なボロノイ領域は六角形以下です。`]],
        set: { n: Math.min(50, Math.max(5, nn)) },
      };
    },
    (r) => {
      if (r.int(0, 1) === 0) {
        const a = r.int(2, 9), b = r.int(2, 9), v = Math.hypot(a, b) / 2;
        return {
          q: [`Four shops stand at the corners of an $${a} \\times ${b}$ rectangle. What is the radius of the largest empty circle centered inside the rectangle, the farthest one can get from every shop?`, `四つの店が $${a} \\times ${b}$ の長方形の角にあります。長方形の内部に中心をもつ最大の空の円、つまりどの店からも最も遠くにいられる場所の円の半径はいくらですか。`],
          a: { type: 'num', v, show: `\\sqrt{${a * a + b * b}}/2` },
          hint: ['The center is a Voronoi vertex; for a rectangle the four cells meet at its center.', '中心はボロノイ図の頂点で、長方形では四つの領域が中心で出会います。'],
          sol: [[`The Voronoi diagram of the corners is the two midlines, meeting at the center of the rectangle.`, `角のボロノイ図は二本の中線で、長方形の中心で交わります。`], [`The center is at distance $\\sqrt{${a}^2 + ${b}^2}/2 = ${n(v, 4)}$ from every corner, and every other point inside is closer to some corner.`, `中心はどの角からも距離 $\\sqrt{${a}^2 + ${b}^2}/2 = ${n(v, 4)}$ にあり、内部のほかの点はどれかの角により近くなります。`]],
          set: { mode: 1 },
        };
      }
      const nn = r.pick([100, 400, 1000, 2500, 10000]), k = r.pick([4, 9, 16, 25, 100]), v = Math.sqrt(k);
      return {
        q: [`A greedy walk on the Delaunay graph of $n = ${nn}$ random sites takes about $\\sqrt n$ steps. By what factor does the expected number of steps grow if the number of sites is multiplied by $${k}$?`, `$n = ${nn}$ 個の無作為な点のドロネーのグラフ上の貪欲な歩みはおよそ $\\sqrt n$ 歩かかります。点の数を $${k}$ 倍にすると、歩数の期待値は何倍になりますか。`],
        a: { type: 'num', v, tol: 1e-6 },
        hint: ['The walk crosses the cloud along a straight-ish line; count cells along a line.', '歩みは点の集まりをほぼまっすぐに横切ります。直線に沿って並ぶ領域の数を数えます。'],
        sol: [[`Cells have diameter about $1/\\sqrt n$ in a unit square, so a walk of fixed length crosses about $\\sqrt n$ of them.`, `単位正方形の中で領域の直径はおよそ $1/\\sqrt n$ なので、決まった長さの歩みはおよそ $\\sqrt n$ 個の領域を横切ります。`], [`Multiplying $n$ by $${k}$ multiplies the steps by $\\sqrt{${k}} = ${n(v)}$, while a brute-force search grows by $${k}$; a point-location structure grows only by $\\log$.`, `$n$ を $${k}$ 倍すると歩数は $\\sqrt{${k}} = ${n(v)}$ 倍になり、総当たりの探索は $${k}$ 倍になります。点位置決定の構造なら増加は対数的です。`]],
        set: { mode: 0 },
      };
    },
  ];
})();
