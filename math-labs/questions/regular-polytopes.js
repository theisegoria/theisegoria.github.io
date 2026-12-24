'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, frac } = P.util;
  const PI = Math.PI, DEG = PI / 180;
  const GON = { 3: ['regular triangles', '正三角形'], 4: ['squares', '正方形'], 5: ['regular pentagons', '正五角形'], 6: ['regular hexagons', '正六角形'] };
  const SOLID = [[3, 3, 'tetrahedron', '正四面体'], [4, 3, 'cube', '立方体'], [3, 4, 'octahedron', '正八面体'], [5, 3, 'dodecahedron', '正十二面体'], [3, 5, 'icosahedron', '正二十面体']];
  const ang = (p) => 180 * (p - 2) / p, dih = (p, q) => 2 * Math.asin(Math.cos(PI / q) / Math.sin(PI / p)) / DEG;
  // counts, Schläfli symbol and distance of a cell from the center when the circumradius is 1
  const POLY = [['5-cell', '正五胞体', [5, 10, 10, 5], 1 / 4, '\\tfrac14'], ['tesseract', '正八胞体', [16, 32, 24, 8], 1 / 2, '\\tfrac12'], ['16-cell', '正十六胞体', [8, 24, 32, 16], 1 / 2, '\\tfrac12'], ['24-cell', '正二十四胞体', [24, 96, 96, 24], Math.SQRT1_2, '\\tfrac{1}{\\sqrt2}'], ['120-cell', '正百二十胞体', [600, 1200, 720, 120], 0], ['600-cell', '正六百胞体', [120, 720, 1200, 600], 0]];

  Q['rp-schlafli'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [p, q] = r.pick([[3, 3], [3, 4], [3, 5], [4, 3], [5, 3]]), d = 360 - q * ang(p);
        return {
          q: [`Lay $${q}$ ${GON[p][0]} round a point on a table. How many degrees are left over?`, `机の上の 1 点のまわりに${GON[p][1]}を $${q}$ 枚並べます。何度余りますか？`],
          a: { type: 'num', v: d, tol: 0.01, unit: ['°', '°'] },
          hint: ['The angle of a regular $p$-gon is $(p-2)\\,180^\\circ/p$.', '正 $p$ 角形の 1 つの角は $(p-2)\\,180^\\circ/p$ です。'],
          sol: [[`Each angle is $(${p}-2)\\cdot180^\\circ/${p} = ${n(ang(p))}^\\circ$.`, `1 つの角は $(${p}-2)\\cdot180^\\circ/${p} = ${n(ang(p))}^\\circ$ です。`], [`The defect is $360^\\circ - ${q}\\cdot${n(ang(p))}^\\circ = ${n(d)}^\\circ$. It is positive, so the corner can close by rising off the table.`, `不足角は $360^\\circ - ${q}\\cdot${n(ang(p))}^\\circ = ${n(d)}^\\circ$ です。正なので、頂点は机から持ち上がって閉じることができます。`]],
          set: { p, q, fold: 0, show: 0 },
        };
      }
      if (form === 1) {
        const p = r.int(3, 6), q = r.int(3, 6), k = (p - 2) * (q - 2), v = k < 4 ? 0 : k === 4 ? 1 : 2;
        return {
          q: [`$${q}$ ${GON[p][0]} are hinged round one corner. What happens?`, `${GON[p][1]} $${q}$ 枚を 1 つの頂点のまわりにちょうつがいでつなぎます。どうなりますか？`],
          a: { type: 'choice', fixed: true, opts: [['They leave a wedge and fold up into a corner of a solid', 'くさびが残り、立体の頂点へ折り上がる'], ['They fill the plane exactly and stay flat', '平面をちょうど埋め、平らなままになる'], ['They have too much angle and can only ruffle', '角が余り、波打つしかない']], v },
          hint: ['Compare $(p-2)(q-2)$ with $4$.', '$(p-2)(q-2)$ を $4$ と比べます。'],
          sol: [[`$(p-2)(q-2) = ${p - 2}\\cdot${q - 2} = ${k}$, and the angles add up to $${n(q * ang(p))}^\\circ$.`, `$(p-2)(q-2) = ${p - 2}\\cdot${q - 2} = ${k}$ で、角の和は $${n(q * ang(p))}^\\circ$ です。`], [v === 0 ? 'That is less than $360^\\circ$, so a wedge is left and the corner folds up.' : v === 1 ? 'That is exactly $360^\\circ$: no wedge, a tiling.' : 'That is more than $360^\\circ$, so the faces cannot lie flat or form a cone.', v === 0 ? '$360^\\circ$ より小さいので、くさびが残り、頂点は折り上がります。' : v === 1 ? 'ちょうど $360^\\circ$ なので、くさびはなく、タイル張りになります。' : '$360^\\circ$ より大きいので、平らにも錐の形にもなりません。']],
          set: { p, q },
        };
      }
      const p = r.int(5, 12), v = ang(p);
      return {
        q: [`What is the angle at each corner of a regular $${p}$-gon, in degrees? Give one decimal.`, `正 $${p}$ 角形の 1 つの角は何度ですか（小数第1位まで）。`],
        a: { type: 'num', v, tol: 0.06, unit: ['°', '°'] },
        sol: [[`Cut the polygon into $${p - 2}$ triangles: the angles add up to $${p - 2}\\cdot180^\\circ = ${180 * (p - 2)}^\\circ$.`, `多角形を $${p - 2}$ 個の三角形に分けると、角の和は $${p - 2}\\cdot180^\\circ = ${180 * (p - 2)}^\\circ$ です。`], [`Shared among $${p}$ equal corners that is $${n(v, 2)}^\\circ$. ${p > 5 ? 'Three such angles already reach $360^\\circ$ or more, so no solid can be built from them.' : 'Three of them stay under $360^\\circ$, which is why the dodecahedron exists.'}`, `$${p}$ 個の等しい角で分けると $${n(v, 2)}^\\circ$ です。${p > 5 ? '3 つ集めるだけで $360^\\circ$ 以上になるので、この面だけの正多面体は作れません。' : '3 つ集めても $360^\\circ$ に届かないので、正十二面体が存在します。'}`]],
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const [p, q, en, ja] = r.pick(SOLID), k = 4 - (p - 2) * (q - 2), V = 4 * p / k, E = 2 * p * q / k, F = 4 * q / k, w = r.int(0, 2), d = 360 - q * ang(p);
        return {
          q: [`A solid has $${q}$ ${GON[p][0]} round every corner. How many ${['corners', 'edges', 'faces'][w]} does it have?`, `どの頂点にも${GON[p][1]}が $${q}$ 枚ずつ集まる立体があります。${['頂点', '辺', '面'][w]}はいくつですか？`],
          a: { type: 'int', v: [V, E, F][w] },
          hint: ['The defects at all the corners add up to $720^\\circ$.', 'すべての頂点の不足角の和は $720^\\circ$ です。'],
          sol: [[`The defect at each corner is $360^\\circ - ${q}\\cdot${n(ang(p))}^\\circ = ${n(d)}^\\circ$, so $V = 720/${n(d)} = ${V}$.`, `各頂点の不足角は $360^\\circ - ${q}\\cdot${n(ang(p))}^\\circ = ${n(d)}^\\circ$ なので、$V = 720/${n(d)} = ${V}$ です。`], [`Each corner has $${q}$ edges and each edge two corners: $E = ${q}\\cdot${V}/2 = ${E}$. Each face has $${p}$ edges and each edge two faces: $F = 2\\cdot${E}/${p} = ${F}$.`, `各頂点から $${q}$ 本の辺が出て、辺は 2 つの頂点を結ぶので $E = ${q}\\cdot${V}/2 = ${E}$。各面に $${p}$ 本の辺があり、辺は 2 つの面に属するので $F = 2\\cdot${E}/${p} = ${F}$ です。`], [`Check: $${V} - ${E} + ${F} = 2$. This is the ${en}.`, `確認：$${V} - ${E} + ${F} = 2$。これは${ja}です。`]],
          set: { p, q, fold: 100, show: 1 },
        };
      }
      const [mix, V, en, ja] = r.pick([[[3, 6, 6], 12, 'truncated tetrahedron', '切頂四面体'], [[3, 8, 8], 24, 'truncated cube', '切頂立方体'], [[4, 6, 6], 24, 'truncated octahedron', '切頂八面体'], [[5, 6, 6], 60, 'truncated icosahedron, the pattern of a football', '切頂二十面体（サッカーボールの模様）'], [[3, 4, 3, 4], 12, 'cuboctahedron', '立方八面体'], [[3, 4, 4, 4], 24, 'small rhombicuboctahedron', '斜方立方八面体'], [[3, 5, 3, 5], 30, 'icosidodecahedron', '二十・十二面体'], [[4, 4, 5], 10, 'pentagonal prism', '五角柱']]);
      const s = mix.reduce((a, p) => a + ang(p), 0), d = 360 - s;
      return {
        q: [`Every corner of a convex solid is surrounded by regular polygons with $${mix.join(',\\ ')}$ sides. How many corners does the solid have?`, `ある凸な立体では、どの頂点のまわりにも辺の数が $${mix.join(',\\ ')}$ の正多角形が集まっています。頂点はいくつですか？`],
        a: { type: 'int', v: V },
        hint: ['Descartes: the angle defects of a convex solid add up to $720^\\circ$, whatever its faces are.', 'デカルトの定理：凸な立体の不足角の和は、面の形によらず $720^\\circ$ です。'],
        sol: [[`The angles are $${mix.map((p) => n(ang(p)) + '^\\circ').join(',\\ ')}$, which add up to $${n(s)}^\\circ$.`, `角は $${mix.map((p) => n(ang(p)) + '^\\circ').join(',\\ ')}$ で、和は $${n(s)}^\\circ$ です。`], [`The defect is $${n(d)}^\\circ$, so there are $720/${n(d)} = ${V}$ corners. This is the ${en}.`, `不足角は $${n(d)}^\\circ$ なので、頂点は $720/${n(d)} = ${V}$ 個です。これは${ja}です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [p, q, en, ja] = r.pick(SOLID), t = dih(p, q), fold = r.chance(0.5);
        return {
          q: [fold ? `By how many degrees must every hinge of a flat net turn to close the ${en} $\\{${p},${q}\\}$? Give one decimal.` : `At what angle, inside the solid, do two neighboring faces of the ${en} $\\{${p},${q}\\}$ meet? Give one decimal, in degrees.`, fold ? `${ja} $\\{${p},${q}\\}$ の平らな展開図を閉じるには、どのちょうつがいも何度回せばよいですか（小数第1位まで）。` : `${ja} $\\{${p},${q}\\}$ の隣り合う 2 つの面が内側でなす角は何度ですか（小数第1位まで）。`],
          a: { type: 'num', v: fold ? 180 - t : t, tol: 0.06, unit: ['°', '°'] },
          hint: ['$\\sin(\\theta/2) = \\cos(\\pi/q)/\\sin(\\pi/p)$.', '$\\sin(\\theta/2) = \\cos(\\pi/q)/\\sin(\\pi/p)$ を使います。'],
          sol: [[`$\\sin\\frac{\\theta}{2} = \\dfrac{\\cos(180^\\circ/${q})}{\\sin(180^\\circ/${p})} = ${n(Math.sin(t * DEG / 2), 4)}$, so $\\theta = ${n(t, 2)}^\\circ$.`, `$\\sin\\frac{\\theta}{2} = \\dfrac{\\cos(180^\\circ/${q})}{\\sin(180^\\circ/${p})} = ${n(Math.sin(t * DEG / 2), 4)}$ なので、$\\theta = ${n(t, 2)}^\\circ$ です。`], [`A flat hinge is at $180^\\circ$, so each one turns by $180^\\circ - ${n(t, 2)}^\\circ = ${n(180 - t, 2)}^\\circ$ on the way.`, `平らなちょうつがいは $180^\\circ$ なので、それぞれ $180^\\circ - ${n(t, 2)}^\\circ = ${n(180 - t, 2)}^\\circ$ 回ります。`]],
          set: { p, q, fold: 100, show: 1 },
        };
      }
      if (form === 1) {
        const [p, q, en, ja] = r.pick(SOLID), t = dih(p, q), m = Math.ceil(360 / t - 1e-9) - 1;
        return {
          q: [`Solid cells in the shape of a regular ${en} meet round an edge in four dimensions. Its faces meet at $${n(t, 1)}^\\circ$. What is the largest number of cells that still leaves a gap round the edge?`, `4 次元で、${ja}の形の胞が 1 本の辺のまわりに集まります。${ja}の二面角は $${n(t, 1)}^\\circ$ です。辺のまわりにすき間を残せる胞の数は最大でいくつですか？`],
          a: { type: 'int', v: m },
          hint: ['The dihedral angles round the edge must add up to less than $360^\\circ$, strictly.', '辺のまわりの二面角の和は $360^\\circ$ より真に小さくなければなりません。'],
          sol: [[`$360/${n(t, 1)} = ${n(360 / t, 3)}$, and the sum must stay strictly below $360^\\circ$, so at most $${m}$ cells fit.`, `$360/${n(t, 1)} = ${n(360 / t, 3)}$ で、和は $360^\\circ$ より真に小さくなければならないので、最大 $${m}$ 個です。`], [m >= 3 ? `At least three are needed to close a corner, so $r = 3${m > 3 ? ',\\dots,' + m : ''}$: that gives $${m - 2}$ regular polytope${m > 3 ? 's' : ''} with this cell.` : 'At least three are needed to close a corner, so no regular 4-polytope has this cell.', m >= 3 ? `閉じるには 3 個以上必要なので $r = 3${m > 3 ? ',\\dots,' + m : ''}$、この胞をもつ正多胞体は $${m - 2}$ 個です。` : '閉じるには 3 個以上必要なので、この胞をもつ 4 次元の正多胞体はありません。']],
        };
      }
      const tri = r.chance(0.5), w = r.int(0, 2), names = [['corners', '頂点'], ['edges', '辺'], ['faces', '面']][w];
      const v = tri ? ['12/(6-q)', '6q/(6-q)', '4q/(6-q)'][w] : ['4p/(6-p)', '6p/(6-p)', '12/(6-p)'][w], x = tri ? 'q' : 'p';
      return {
        q: [tri ? `A solid has $q$ regular triangles round every corner. Write its number of ${names[0]} as a function of $q$.` : `A solid has three regular $p$-gons round every corner. Write its number of ${names[0]} as a function of $p$.`, tri ? `どの頂点にも正三角形が $q$ 枚集まる立体があります。${names[1]}の数を $q$ の式で表してください。` : `どの頂点にも正 $p$ 角形が 3 枚集まる立体があります。${names[1]}の数を $p$ の式で表してください。`],
        a: { type: 'expr', v, vars: [x], dom: { [x]: [3, 5.4] } },
        hint: ['Start from $V = 720^\\circ/\\delta$, then count edges and faces from the corners.', '$V = 720^\\circ/\\delta$ から始め、頂点から辺と面を数えます。'],
        sol: [[tri ? '$\\delta = 360^\\circ - 60^\\circ q = 60^\\circ(6-q)$, so $V = 12/(6-q)$.' : '$\\delta = 360^\\circ - 3\\cdot180^\\circ(p-2)/p = 180^\\circ(6-p)/p$, so $V = 4p/(6-p)$.', tri ? '$\\delta = 360^\\circ - 60^\\circ q = 60^\\circ(6-q)$ なので $V = 12/(6-q)$ です。' : '$\\delta = 360^\\circ - 3\\cdot180^\\circ(p-2)/p = 180^\\circ(6-p)/p$ なので $V = 4p/(6-p)$ です。'], [tri ? '$E = qV/2 = 6q/(6-q)$ and $F = 2E/3 = 4q/(6-q)$.' : '$E = 3V/2 = 6p/(6-p)$ and $F = 2E/p = 12/(6-p)$.', tri ? '$E = qV/2 = 6q/(6-q)$、$F = 2E/3 = 4q/(6-q)$ です。' : '$E = 3V/2 = 6p/(6-p)$、$F = 2E/p = 12/(6-p)$ です。'], [`Every count blows up as $${x} \\to 6$: the solid grows without limit and becomes a tiling of the plane.`, `$${x} \\to 6$ でどの数も限りなく大きくなります。立体は際限なく大きくなり、平面のタイル張りになります。`]],
      };
    },
  ];

  Q['rp-rotate4d'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(0, 5), [en, ja, c] = POLY[k], w = r.int(0, 3), nm = [['vertices', '頂点'], ['edges', '辺'], ['faces', '面'], ['cells', '胞']], L = ['V', 'E', 'F', 'C'];
        const known = L.map((s, i) => (i === w ? null : `${s} = ${c[i]}`)).filter(Boolean).join(',\\ ');
        return {
          q: [`The ${en} has $${known}$. How many ${nm[w][0]} does it have?`, `${ja}では $${known}$ です。${nm[w][1]}はいくつですか？`],
          a: { type: 'int', v: c[w] },
          hint: ['In four dimensions $V - E + F - C = 0$.', '4 次元では $V - E + F - C = 0$ が成り立ちます。'],
          sol: [[`From $V - E + F - C = 0$, the missing count is $${L[w]} = ${['E - F + C', 'V + F - C', 'E + C - V', 'V - E + F'][w]}$.`, `$V - E + F - C = 0$ より $${L[w]} = ${['E - F + C', 'V + F - C', 'E + C - V', 'V - E + F'][w]}$ です。`], [`That gives $${c[w]}$. The alternating sum is $0$ here and $2$ for ordinary solids.`, `よって $${c[w]}$ です。交代和はここでは $0$、ふつうの立体では $2$ になります。`]],
          set: { poly: k },
        };
      }
      if (form === 1) {
        const d = r.pick([1.5, 2, 2.5, 3, 4]), w = r.pick([-0.5, 0.5, 0.25, -0.25, 1, -1, 0]), v = d / (d - w);
        return {
          q: [`The lamp is at distance $d = ${d}$ on the $w$ axis. By what factor does the shadow enlarge a piece of the solid at height $w = ${w}$? Give three decimals.`, `ランプは $w$ 軸上の距離 $d = ${d}$ にあります。高さ $w = ${w}$ にある部分は、影で何倍に拡大されますか（小数第3位まで）。`],
          a: { type: 'num', v, tol: 0.002 },
          hint: ['Similar triangles: the lamp is $d - w$ from the piece and $d$ from our space.', '相似な三角形を使います。ランプから部分までは $d - w$、私たちの空間までは $d$ です。'],
          sol: [[`The factor is $\\dfrac{d}{d-w} = \\dfrac{${d}}{${n(d - w)}} = ${n(v)}$.`, `倍率は $\\dfrac{d}{d-w} = \\dfrac{${d}}{${n(d - w)}} = ${n(v)}$ です。`], [w > 0 ? 'Pieces nearer the lamp look larger.' : w < 0 ? 'Pieces farther from the lamp look smaller, although nothing in the solid differs in size.' : 'A piece that lies in our space casts a shadow of its own size.', w > 0 ? 'ランプに近い部分ほど大きく見えます。' : w < 0 ? 'ランプから遠い部分ほど小さく見えますが、立体の中で大きさが違うわけではありません。' : '私たちの空間の中にある部分の影は、もとと同じ大きさです。']],
        };
      }
      const v = [r.int(-3, 3), r.nz(-3, 3), r.nz(-3, 3), r.int(-3, 3)], pl = r.chance(0.5), a = r.pick([90, 180, 270]), c = Math.round(Math.cos(a * DEG)), s = Math.round(Math.sin(a * DEG));
      const u = pl ? [v[0], v[1], v[2] * c - v[3] * s, v[2] * s + v[3] * c] : [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2], v[3]];
      return {
        q: [`Turn the point $(x,y,z,w) = (${v.join(',\\ ')})$ by $${a}^\\circ$ in the $${pl ? 'zw' : 'xy'}$ plane, from $${pl ? 'z' : 'x'}$ toward $${pl ? 'w' : 'y'}$. Where does it go?`, `点 $(x,y,z,w) = (${v.join(',\\ ')})$ を $${pl ? 'zw' : 'xy'}$ 平面で、$${pl ? 'z' : 'x'}$ から $${pl ? 'w' : 'y'}$ の向きに $${a}^\\circ$ 回します。どこへ移りますか？`],
        a: { type: 'tuple', v: u.map((x) => x + 0), labels: ['$x$', '$y$', '$z$', '$w$'], tol: 1e-6 },
        sol: [[`Only $${pl ? 'z' : 'x'}$ and $${pl ? 'w' : 'y'}$ change: $${pl ? "z' = z\\cos\\alpha - w\\sin\\alpha" : "x' = x\\cos\\beta - y\\sin\\beta"}$ and $${pl ? "w' = z\\sin\\alpha + w\\cos\\alpha" : "y' = x\\sin\\beta + y\\cos\\beta"}$.`, `変わるのは $${pl ? 'z' : 'x'}$ と $${pl ? 'w' : 'y'}$ だけで、$${pl ? "z' = z\\cos\\alpha - w\\sin\\alpha" : "x' = x\\cos\\beta - y\\sin\\beta"}$、$${pl ? "w' = z\\sin\\alpha + w\\cos\\alpha" : "y' = x\\sin\\beta + y\\cos\\beta"}$ です。`], [`The point goes to $(${u.map((x) => x + 0).join(',\\ ')})$. The other two coordinates are untouched, which is why a second turn can go on there at the same time.`, `点は $(${u.map((x) => x + 0).join(',\\ ')})$ へ移ります。残りの 2 つの座標は変わらないので、そちらで別の回転を同時に行えます。`]],
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const k = r.int(0, 3), [en, ja, , h, ht] = POLY[k], d = r.pick([1.5, 2, 2.5, 3, 4, 5]), a = Math.acos(h / d) / DEG;
        return {
          q: [`Scaled so that its corners are at distance $1$ from the center, the ${en} has its cells at distance $h = ${ht}$. The lamp is at $d = ${d}$. At what angle $\\alpha$ between $0^\\circ$ and $180^\\circ$ does the shadow of the painted cell go flat? Give one decimal.`, `頂点が中心から距離 $1$ になる大きさの${ja}では、胞は中心から $h = ${ht}$ の距離にあります。ランプは $d = ${d}$ にあります。$0^\\circ$ から $180^\\circ$ の間で、塗った胞の影が平らになる角 $\\alpha$ は何度ですか（小数第1位まで）。`],
          a: { type: 'num', v: a, tol: 0.06, unit: ['°', '°'] },
          hint: ['The cell goes flat when the lamp lies in the 3-space of the cell.', 'ランプが胞の属する 3 次元空間に入ったとき、影は平らになります。'],
          sol: [[`The 3-space of the cell is $\\mathbf n\\cdot\\mathbf x = h$, and after the turn $\\mathbf n$ makes the angle $\\alpha$ with the $w$ axis.`, `胞の属する空間は $\\mathbf n\\cdot\\mathbf x = h$ で、回転後の $\\mathbf n$ は $w$ 軸と角 $\\alpha$ をなします。`], [`The lamp lies in it when $d\\cos\\alpha = h$: $\\cos\\alpha = ${n(h / d)}$, $\\alpha = ${n(a, 2)}^\\circ$. Beyond this angle the shadow is a mirror image.`, `ランプがその中に入るのは $d\\cos\\alpha = h$ のときで、$\\cos\\alpha = ${n(h / d)}$、$\\alpha = ${n(a, 2)}^\\circ$ です。これを超えると影は鏡像になります。`]],
          set: { poly: k, d, a: Math.round(a) },
        };
      }
      const a = r.pick([30, 45, 60, 90, 120]), d = r.pick([2, 3, 4]), v = [0.5, 0.5, 0.5 * r.sign(), 0.5 * r.sign()], z = v[2] * Math.cos(a * DEG) - v[3] * Math.sin(a * DEG), w = v[2] * Math.sin(a * DEG) + v[3] * Math.cos(a * DEG), s = d / (d - w), u = [0.5 * s, 0.5 * s, z * s];
      return {
        q: [`A corner of the tesseract is at $(x,y,z,w) = (${v.join(',\\ ')})$. It turns by $\\alpha = ${a}^\\circ$ in the $zw$ plane, and the lamp is at $d = ${d}$. Where is its shadow? Give three decimals.`, `正八胞体の頂点 $(x,y,z,w) = (${v.join(',\\ ')})$ を $zw$ 平面で $\\alpha = ${a}^\\circ$ 回します。ランプは $d = ${d}$ にあります。影の位置を小数第3位まで求めてください。`],
        a: { type: 'tuple', v: u, labels: ['$X$', '$Y$', '$Z$'], tol: 0.002 },
        hint: ['Turn first, then multiply by $d/(d-w\')$.', '先に回転し、それから $d/(d-w\')$ を掛けます。'],
        sol: [[`$z' = ${n(z)}$ and $w' = ${n(w)}$; $x$ and $y$ stay at $0.5$.`, `$z' = ${n(z)}$、$w' = ${n(w)}$ で、$x$ と $y$ は $0.5$ のままです。`], [`The enlargement is $${d}/(${d} - ${w < 0 ? '(' + n(w) + ')' : n(w)}) = ${n(s)}$, so the shadow is at $(${u.map((x) => n(x)).join(',\\ ')})$.`, `倍率は $${d}/(${d} - ${w < 0 ? '(' + n(w) + ')' : n(w)}) = ${n(s)}$ なので、影は $(${u.map((x) => n(x)).join(',\\ ')})$ にあります。`]],
        set: { poly: 1, a, b: 0, d },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const far = r.chance(0.5);
        return {
          q: [`The tesseract with corners at distance $1$ has its cells at $h = \\tfrac12$. Write the enlargement in volume of the cell ${far ? 'farthest from' : 'nearest to'} the lamp as a function of the lamp distance $d$ (as a positive number).`, `頂点までの距離が $1$ の正八胞体では $h = \\tfrac12$ です。ランプ${far ? 'から最も遠い' : 'に最も近い'}胞の影の体積が本当の体積の何倍か、ランプの距離 $d$ の式で表してください（正の数で）。`],
          a: { type: 'expr', v: far ? '(d/(d+1/2))^3' : '(d/(d-1/2))^3', vars: ['d'], dom: { d: [1.2, 5] } },
          hint: ['Every length in that cell is multiplied by the same factor.', 'その胞の中のどの長さも同じ倍率で拡大されます。'],
          sol: [[`The whole cell lies at $w = ${far ? '-' : ''}\\tfrac12$, so every length is multiplied by $d/(d${far ? '+' : '-'}\\tfrac12)$.`, `胞全体が $w = ${far ? '-' : ''}\\tfrac12$ にあるので、どの長さも $d/(d${far ? '+' : '-'}\\tfrac12)$ 倍になります。`], [`Volume scales with the cube: $\\left(\\dfrac{d}{d${far ? '+' : '-'}1/2}\\right)^3$. It tends to $1$ as the lamp moves away, when the two cubes of the picture become equal.`, `体積はその 3 乗、$\\left(\\dfrac{d}{d${far ? '+' : '-'}1/2}\\right)^3$ 倍です。ランプが遠ざかると $1$ に近づき、図の 2 つの立方体は同じ大きさになります。`]],
          set: { poly: 1, a: far ? 180 : 0 },
        };
      }
      if (form === 1) {
        const k = r.pick([0, 1, 2, 3]), [en, ja, , h, ht] = POLY[k], a = r.pick([65, 70, 75, 80, 85]), d = h / Math.cos(a * DEG);
        if (d > 1.4 && d < 9) return {
          q: [`For the ${en}, with $h = ${ht}$, the painted cell is to go flat at $\\alpha = ${a}^\\circ$. How far away must the lamp be? Give two decimals.`, `$h = ${ht}$ の${ja}で、塗った胞の影が $\\alpha = ${a}^\\circ$ で平らになるようにします。ランプまでの距離はいくらですか（小数第2位まで）。`],
          a: { type: 'num', v: d, tol: 0.006 },
          sol: [[`The condition is $\\cos\\alpha = h/d$, so $d = h/\\cos${a}^\\circ = ${n(h)}/${n(Math.cos(a * DEG))} = ${n(d, 3)}$.`, `条件は $\\cos\\alpha = h/d$ なので、$d = h/\\cos${a}^\\circ = ${n(h)}/${n(Math.cos(a * DEG))} = ${n(d, 3)}$ です。`], ['As the lamp recedes, the angle tends to $90^\\circ$: from very far away a cell looks flat exactly when it is turned edge-on.', 'ランプが遠ざかると角は $90^\\circ$ に近づきます。はるか遠くから見れば、胞がちょうど真横を向いたときに平らに見えます。']],
          ...(d <= 5 ? { set: { poly: k, a } } : {}),
        };
      }
      const m = r.int(1, 5), q0 = r.pick([[1, 2], [2, 3], [3, 4], [3, 5], [1, 4], [2, 5]]), [A, B] = q0, ta = 360 / (A * 10), tb = 360 / (B * 10), lcm = 36;
      return {
        q: [`A 4-dimensional solid turns at $${A * 10 * m}^\\circ$ per second in the $zw$ plane and at $${B * 10 * m}^\\circ$ per second in the $xy$ plane. After how many seconds does every point of space first return to its start? Give two decimals.`, `4 次元の立体が $zw$ 平面で毎秒 $${A * 10 * m}^\\circ$、$xy$ 平面で毎秒 $${B * 10 * m}^\\circ$ 回ります。空間のすべての点が初めて元の位置に戻るのは何秒後ですか（小数第2位まで）。`],
        a: { type: 'num', v: lcm / m, tol: 0.006, unit: ['s', '秒'] },
        hint: ['Both angles must be whole turns at the same moment.', '2 つの角が同時に $360^\\circ$ の整数倍にならなければなりません。'],
        sol: [[`One turn takes $${n(ta / m, 3)}$ s in $zw$ and $${n(tb / m, 3)}$ s in $xy$. The speeds are in the ratio $${A}:${B}$ in lowest terms.`, `1 周にかかる時間は $zw$ で $${n(ta / m, 3)}$ 秒、$xy$ で $${n(tb / m, 3)}$ 秒です。速さの比は既約で $${A}:${B}$ です。`], [`So the first common return is after $${A}$ turns in $zw$ and $${B}$ in $xy$: $${A}\\cdot${n(ta / m, 3)} = ${n(lcm / m, 3)}$ s. With an irrational ratio it would never return exactly.`, `よって最初に同時に戻るのは、$zw$ で $${A}$ 周、$xy$ で $${B}$ 周したときで、$${A}\\cdot${n(ta / m, 3)} = ${n(lcm / m, 3)}$ 秒です。比が無理数なら、ちょうど元に戻ることはありません。`]],
      };
    },
  ];

  const S2 = Math.SQRT2;
  Q['rp-slices'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const list = [[0, 4, 'tetrahedron', '正四面体', '5-cell', '正五胞体'], [1, 4, 'tetrahedron', '正四面体', 'tesseract', '正八胞体'], [2, 6, 'octahedron', '正八面体', '16-cell', '正十六胞体'], [3, 8, 'cube', '立方体', '24-cell', '正二十四胞体'], [4, 4, 'tetrahedron', '正四面体', '120-cell', '正百二十胞体'], [5, 12, 'icosahedron', '正二十面体', '600-cell', '正六百胞体']], [k, deg, en, ja, pe, pj] = r.pick(list), wrong = [['tetrahedron', '正四面体'], ['octahedron', '正八面体'], ['cube', '立方体'], ['icosahedron', '正二十面体']];
        return {
          q: [`In the ${pe}, $${deg}$ edges leave each corner. It touches our space corner first. What does its section look like just after contact?`, `${pj}では、各頂点から $${deg}$ 本の辺が出ています。頂点から私たちの空間に触れます。触れた直後の断面はどんな形ですか？`],
          a: { type: 'choice', opts: wrong.map(([a, b]) => ['A small regular ' + a, '小さな' + b]), v: wrong.findIndex((x) => x[0] === en) },
          hint: ['Each edge that the cut crosses gives one corner of the section.', '切り口が横切る辺ごとに、断面の頂点が 1 つできます。'],
          sol: [[`Just below the corner the cut crosses exactly the $${deg}$ edges that leave it, so the section has $${deg}$ corners.`, `頂点のすぐ下で切り口が横切るのは、そこから出る $${deg}$ 本の辺だけなので、断面の頂点は $${deg}$ 個です。`], [`By symmetry they are the corners of a regular solid with $${deg}$ corners: the ${en}.`, `対称性から、それらは頂点が $${deg}$ 個の正多面体、つまり${ja}の頂点になります。`]],
          set: { poly: k, dir: 0, s: 10 },
        };
      }
      if (form === 1) {
        const c = r.int(5, 14), e = r.int(6, 30);
        return {
          q: [`A cut $w = h$ crosses $${c}$ cells and $${e}$ edges of a 4-polytope and passes through none of its corners. How many edges does the section have?`, `切り口 $w = h$ が、4 次元の多胞体の胞 $${c}$ 個と辺 $${e}$ 本を横切り、頂点は 1 つも通りません。断面の辺は何本ですか？`],
          a: { type: 'int', v: c + e - 2 },
          hint: ['The section is an ordinary convex polyhedron, so Euler\'s formula applies.', '断面はふつうの凸多面体なので、オイラーの公式が使えます。'],
          sol: [[`The section has $${c}$ faces, one per cell, and $${e}$ corners, one per edge.`, `断面の面は胞ごとに 1 つで $${c}$ 個、頂点は辺ごとに 1 つで $${e}$ 個です。`], [`From $V - E + F = 2$, $E = ${e} + ${c} - 2 = ${c + e - 2}$. Each of them is a cut through one 2-dimensional face of the polytope.`, `$V - E + F = 2$ より $E = ${e} + ${c} - 2 = ${c + e - 2}$ です。それぞれが、多胞体の 2 次元の面 1 枚を切った跡です。`]],
        };
      }
      const a = r.pick([1, 2, 3, 0.5]), v = a ** 3;
      return {
        q: [`A tesseract with edge $${a}$ sinks through our space cell first. What is the volume of its section half way down?`, `辺の長さ $${a}$ の正八胞体が、胞を先にして私たちの空間を沈んでいきます。真ん中での断面の体積はいくらですか？`],
        a: { type: 'num', v, tol: 0.001 },
        sol: [['The cut is parallel to the cube that enters first, and the tesseract is that cube carried straight along $w$.', '切り口は先頭の立方体と平行で、正八胞体はその立方体を $w$ 方向にまっすぐ運んだものです。'], [`So the section is the same cube all the way: $${a}^3 = ${n(v)}$.`, `よって断面はずっと同じ立方体で、$${a}^3 = ${n(v)}$ です。`]],
        set: { poly: 1, dir: 1, s: 50 },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const t = r.pick([0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5]), v = 8 * t ** 3 / 3;
        return {
          q: [`A tesseract with edge $1$ has sunk corner first to the depth $t = ${t}$. Its section is a regular tetrahedron cut off by the four edges at that corner. What is its volume? Give four decimals.`, `辺の長さ $1$ の正八胞体が、頂点から深さ $t = ${t}$ まで沈みました。断面は、その頂点から出る 4 本の辺で切り取られる正四面体です。体積はいくらですか（小数第4位まで）。`],
          a: { type: 'num', v, tol: 0.0002 },
          hint: ['The direction of sinking is $(1,1,1,1)/2$, so each edge drops by half its length.', '沈む方向は $(1,1,1,1)/2$ なので、どの辺も長さの半分だけ下がります。'],
          sol: [[`A point at distance $\\ell$ along an edge has depth $\\ell/2$, so the cut meets the edges at $\\ell = 2t = ${n(2 * t)}$.`, `辺に沿って距離 $\\ell$ の点の深さは $\\ell/2$ なので、切り口は $\\ell = 2t = ${n(2 * t)}$ で辺と交わります。`], [`Those four points are $\\ell\\sqrt2 = ${n(2 * t * S2)}$ apart, and a regular tetrahedron of edge $a$ has volume $a^3/(6\\sqrt2)$, which gives $\\tfrac83t^3 = ${n(v, 5)}$.`, `4 点は互いに $\\ell\\sqrt2 = ${n(2 * t * S2)}$ 離れています。1 辺 $a$ の正四面体の体積は $a^3/(6\\sqrt2)$ なので、$\\tfrac83t^3 = ${n(v, 5)}$ です。`], ['At $t = \\tfrac12$ the cut reaches the next four corners, and from there on the tips of the tetrahedron are cut off.', '$t = \\tfrac12$ で切り口は次の 4 つの頂点に届き、そこから先は四面体の角が切り落とされていきます。']],
          set: { poly: 1, dir: 0, s: 50 * t },
        };
      }
      const f = r.pick([0.2, 0.25, 0.4, 0.5, 0.6, 0.75, 0.8]), v = S2 / 3 * f ** 3;
      return {
        q: [`A 16-cell with edge $1$ sinks corner first. Its middle section is a regular octahedron with edge $1$ and volume $\\sqrt2/3$. What is the section volume at $${n(100 * f)}\\%$ of the way from the corner to the middle? Give four decimals.`, `辺の長さ $1$ の正十六胞体が頂点から沈みます。中央の断面は 1 辺 $1$、体積 $\\sqrt2/3$ の正八面体です。頂点から中央までの $${n(100 * f)}\\%$ の深さでの断面の体積はいくらですか（小数第4位まで）。`],
        a: { type: 'num', v, tol: 0.0002 },
        hint: ['The upper half is a cone over that octahedron.', '上半分は、その正八面体を底とする錐です。'],
        sol: [[`In a cone the section is similar to the base, with lengths scaled by $${f}$.`, `錐の断面は底と相似で、長さは $${f}$ 倍です。`], [`Volumes scale with the cube: $\\tfrac{\\sqrt2}{3}\\cdot${f}^3 = ${n(v, 5)}$.`, `体積は 3 乗の比になるので、$\\tfrac{\\sqrt2}{3}\\cdot${f}^3 = ${n(v, 5)}$ です。`]],
        set: { poly: 2, dir: 0, s: 50 * f },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const which = r.int(0, 1);
        return {
          q: which ? ['A 16-cell with edge $1$ sinks corner first. Write the volume of its section as a function of the depth $t$, for $0 \\le t \\le 1/\\sqrt2$.', '辺の長さ $1$ の正十六胞体が頂点から沈みます。$0 \\le t \\le 1/\\sqrt2$ での断面の体積を深さ $t$ の式で表してください。'] : ['A tesseract with edge $1$ sinks corner first. Write the volume of its section as a function of the depth $t$, for $0 \\le t \\le \\tfrac12$.', '辺の長さ $1$ の正八胞体が頂点から沈みます。$0 \\le t \\le \\tfrac12$ での断面の体積を深さ $t$ の式で表してください。'],
          a: { type: 'expr', v: which ? '4t^3/3' : '8t^3/3', vars: ['t'], dom: { t: [0.05, 0.5] } },
          hint: which ? ['The middle section, at $t = 1/\\sqrt2$, is an octahedron of volume $\\sqrt2/3$.', '$t = 1/\\sqrt2$ の中央の断面は体積 $\\sqrt2/3$ の正八面体です。'] : ['The cut meets the four edges at distance $2t$ from the corner.', '切り口は 4 本の辺と、頂点から距離 $2t$ のところで交わります。'],
          sol: which ? [['The section is an octahedron whose edge grows in proportion to $t$ and equals $1$ at $t = 1/\\sqrt2$, so its edge is $\\sqrt2\\,t$.', '断面は辺が $t$ に比例して伸びる正八面体で、$t = 1/\\sqrt2$ で $1$ になるので、辺の長さは $\\sqrt2\\,t$ です。'], ['$\\tfrac{\\sqrt2}{3}(\\sqrt2\\,t)^3 = \\tfrac43t^3$. Integrating to $1/\\sqrt2$ and doubling gives the 4-volume $\\tfrac16$.', '$\\tfrac{\\sqrt2}{3}(\\sqrt2\\,t)^3 = \\tfrac43t^3$ です。$1/\\sqrt2$ まで積分して 2 倍すると、4 次元体積 $\\tfrac16$ になります。']] : [['The section is a regular tetrahedron with edge $2\\sqrt2\\,t$.', '断面は辺の長さ $2\\sqrt2\\,t$ の正四面体です。'], ['$(2\\sqrt2\\,t)^3/(6\\sqrt2) = \\tfrac83t^3$. The same number is the corner simplex $x_1+x_2+x_3+x_4 = 2t$ of the 4-cube.', '$(2\\sqrt2\\,t)^3/(6\\sqrt2) = \\tfrac83t^3$ です。これは 4 次元立方体の角の単体 $x_1+x_2+x_3+x_4 = 2t$ の体積でもあります。']],
          set: which ? { poly: 2, dir: 0, s: 30 } : { poly: 1, dir: 0, s: 18 },
        };
      }
      if (form === 1) {
        const t = r.pick([0.2, 0.25, 0.3, 0.4, 0.5]), v = 2 * t ** 4 / 3;
        return {
          q: [`How much of the 4-volume of a unit tesseract has passed through our space when it has sunk corner first to depth $t = ${t}$? Give five decimals.`, `単位正八胞体が頂点から深さ $t = ${t}$ まで沈んだとき、4 次元体積のうちどれだけが私たちの空間を通り過ぎましたか（小数第5位まで）。`],
          a: { type: 'num', v, tol: 0.00002 },
          hint: ['Integrate the section volume $\\tfrac83h^3$ from $0$ to $t$.', '断面の体積 $\\tfrac83h^3$ を $0$ から $t$ まで積分します。'],
          sol: [[`$\\int_0^{${t}}\\tfrac83h^3\\,dh = \\tfrac23\\cdot${t}^4 = ${n(v, 6)}$.`, `$\\int_0^{${t}}\\tfrac83h^3\\,dh = \\tfrac23\\cdot${t}^4 = ${n(v, 6)}$ です。`], [`Check: the piece is a corner simplex with four perpendicular edges of length $2t$, of 4-volume $(2t)^4/4! = \\tfrac23t^4$. The tesseract has $16$ such corners, and at $t = \\tfrac12$ each one is $\\tfrac{1}{24}$ of the whole.`, `確認：この部分は、互いに垂直な長さ $2t$ の辺を 4 本もつ単体で、4 次元体積は $(2t)^4/4! = \\tfrac23t^4$ です。正八胞体にはこのような角が $16$ 個あり、$t = \\tfrac12$ ではそれぞれが全体の $\\tfrac{1}{24}$ です。`]],
          set: { poly: 1, dir: 0, s: 50 * t },
        };
      }
      const b = r.pick([[1, 'octahedron', '正八面体', S2 / 3, '\\sqrt2/3', 'cone', 1 / S2], [2, 'octahedron', '正八面体', 8 * S2 / 3, '8\\sqrt2/3', 'cone', 2 / S2], [3, 'octahedron', '正八面体', 9 * S2, '9\\sqrt2', 'cone', 3 / S2]]), v = 2 * b[3] * b[6] / 4;
      return {
        q: [`A 16-cell with edge $${b[0]}$ is two cones glued along a regular octahedron of volume $${b[4]}$. Each cone has height $${b[0]}/\\sqrt2$. What is the 4-volume of the 16-cell? Give three decimals.`, `辺の長さ $${b[0]}$ の正十六胞体は、体積 $${b[4]}$ の正八面体に沿って 2 つの錐を貼り合わせたものです。それぞれの錐の高さは $${b[0]}/\\sqrt2$ です。4 次元体積はいくらですか（小数第3位まで）。`],
        a: { type: 'num', v, tol: 0.002, show: frac(b[0] ** 4, 6) },
        hint: ['In four dimensions a cone has a quarter of base times height, not a third.', '4 次元の錐の体積は、底×高さの 3 分の 1 ではなく 4 分の 1 です。'],
        sol: [['The section at a fraction $u$ of the height has $u^3$ times the base volume, and $\\int_0^1u^3\\,du = \\tfrac14$.', '高さの割合 $u$ での断面は底の体積の $u^3$ 倍で、$\\int_0^1u^3\\,du = \\tfrac14$ です。'], [`So the 4-volume is $2\\cdot\\tfrac14\\cdot${b[4]}\\cdot${b[0]}/\\sqrt2 = ${n(v)}$, in agreement with $a^4/6$ for edge $a$.`, `よって 4 次元体積は $2\\cdot\\tfrac14\\cdot${b[4]}\\cdot${b[0]}/\\sqrt2 = ${n(v)}$ で、辺の長さ $a$ のときの $a^4/6$ と一致します。`]],
        set: { poly: 2, dir: 0, s: 50 },
      };
    },
  ];
})();
