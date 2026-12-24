'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const PI = Math.PI;
  const SH = [['straight needle', 'まっすぐな針'], ['bent wire', '折れた針金'], ['noodle', '麺'], ['ring', '輪']];

  /* ---------- 1. Buffon ---------- */
  Q['ig-buffon'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const l = r.step(0.4, 3, 0.2), k = r.int(0, 3);
        return {
          q: [`A ${SH[k][0]} of length $${n(l)}$ is thrown on boards of width $1$. How many seams does it cross on average?`, `長さ $${n(l)}$ の${SH[k][1]}を幅 $1$ の床板に投げます。平均で何本の継ぎ目を横切りますか。`],
          a: { type: 'num', v: 2 * l / PI, show: `${n(2 * l)}/\\pi` },
          hint: ['The shape does not matter, only the length: $2\\ell/\\pi d$.', '形は関係なく、長さだけで決まります。$2\\ell/\\pi d$ です。'],
          sol: [[`$\\mathbb E[N] = \\dfrac{2\\ell}{\\pi d} = \\dfrac{2 \\cdot ${n(l)}}{\\pi}$.`, `$\\mathbb E[N] = \\dfrac{2\\ell}{\\pi d} = \\dfrac{2 \\cdot ${n(l)}}{\\pi}$ です。`], [`This is about $${n(2 * l / PI, 3)}$, the height of the dashed line in the figure.`, `およそ $${n(2 * l / PI, 3)}$ で、図の破線の高さです。`]],
          set: { shape: k, len: l },
        };
      }
      if (form === 1) {
        const l = r.step(3, 9, 1), d = r.step(l, 15, 1), p = 2 * l / (PI * d);
        return {
          q: [`Needles $${l}$ cm long are thrown on boards $${d}$ cm wide. What is the probability that a needle crosses a seam?`, `長さ $${l}$ cm の針を幅 $${d}$ cm の床板に投げます。針が継ぎ目を横切る確率はいくつですか。`],
          a: { type: 'num', v: p },
          hint: ['A needle no longer than a board crosses once or not at all, so the average number is the probability.', '板の幅以下の針が横切るのは1回か0回なので、平均の回数がそのまま確率です。'],
          sol: [[`Since $\\ell \\le d$, $P = \\dfrac{2\\ell}{\\pi d} = \\dfrac{2 \\cdot ${l}}{\\pi \\cdot ${d}}$.`, `$\\ell \\le d$ なので $P = \\dfrac{2\\ell}{\\pi d} = \\dfrac{2 \\cdot ${l}}{\\pi \\cdot ${d}}$ です。`], [`$P \\approx ${n(p, 3)}$: only the ratio of the two lengths matters.`, `$P \\approx ${n(p, 3)}$ です。効くのは二つの長さの比だけです。`]],
          set: { shape: 0, len: Math.max(0.2, Math.round(l / d * 50) / 50) },
        };
      }
      const l = r.pick([1, 1.4, 2, 2.6]), a = r.int(0, 3), b = (a + r.int(1, 3)) % 4;
      return {
        q: [`A ${SH[a][0]} and a ${SH[b][0]} both have length $${n(l)}$. Which one crosses more seams on average?`, `${SH[a][1]}と${SH[b][1]}は、どちらも長さ $${n(l)}$ です。平均でより多くの継ぎ目を横切るのはどちらですか。`],
        a: { type: 'choice', opts: [['Neither, the averages are equal', 'どちらでもなく、平均は等しい'], [`The ${SH[a][0]}`, `${SH[a][1]}`], [`The ${SH[b][0]}`, `${SH[b][1]}`]], v: 0 },
        hint: ['Cut both into the same number of tiny straight pieces.', '両方を同じ数の小さなまっすぐな切れ端に分けます。'],
        sol: [['Every short piece of a given length has the same expected count, wherever it sits in the wire.', '同じ長さの短い切れ端は、針金のどこにあっても平均の回数が同じです。'], [`Adding them up gives $2 \\cdot ${n(l)}/\\pi \\approx ${n(2 * l / PI, 3)}$ for both. Only the spread of the counts differs.`, `足し合わせると、どちらも $2 \\cdot ${n(l)}/\\pi \\approx ${n(2 * l / PI, 3)}$ です。違うのは回数のばらつきだけです。`]],
        set: { shape: a, len: l },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const l = r.pick([0.8, 1, 1.5, 2, 2.4]), N = r.pick([200, 400, 500, 1000, 2000]), C = Math.round(2 * l * N / PI * (1 + r.real(-0.04, 0.04, 3)));
        return {
          q: [`A wire of length $${n(l)}$ board widths is thrown $${N}$ times and crosses seams $${C}$ times in all. What value of $\\pi$ does this give?`, `長さが板の幅の $${n(l)}$ 倍の針金を $${N}$ 回投げたところ、継ぎ目を合計 $${C}$ 回横切りました。ここから求められる $\\pi$ の値はいくつですか。`],
          a: { type: 'num', v: 2 * l * N / C, tol: 0.002 },
          hint: ['Set the observed average equal to $2\\ell/\\pi d$ and solve for $\\pi$.', '観測した平均を $2\\ell/\\pi d$ とおいて $\\pi$ について解きます。'],
          sol: [[`The average is $${C}/${N} = ${n(C / N, 4)}$ crossings per throw.`, `平均は1回あたり $${C}/${N} = ${n(C / N, 4)}$ 回です。`], [`$\\pi \\approx \\dfrac{2 \\cdot ${n(l)}}{${n(C / N, 4)}} = ${n(2 * l * N / C, 3)}$.`, `$\\pi \\approx \\dfrac{2 \\cdot ${n(l)}}{${n(C / N, 4)}} = ${n(2 * l * N / C, 3)}$ です。`], [`It is off by $${n(Math.abs(2 * l * N / C - PI), 3)}$, which is ordinary scatter for so few throws.`, `ずれは $${n(Math.abs(2 * l * N / C - PI), 3)}$ で、この程度の回数ならふつうのばらつきです。`]],
          set: { len: l, k: Math.min(100, Math.max(1, Math.round(N / 40))) },
        };
      }
      if (form === 1) {
        const D0 = r.step(0.2, 1, 0.1), l = PI * D0;
        return {
          q: [`A ring of diameter $${n(D0)}$ is thrown on boards of width $1$. How many crossings does it have on average?`, `直径 $${n(D0)}$ の輪を幅 $1$ の床板に投げます。交差は平均で何回ですか。`],
          a: { type: 'num', v: 2 * D0 },
          hint: ['Its length is $\\pi$ times the diameter.', '輪の長さは直径の $\\pi$ 倍です。'],
          sol: [[`$\\ell = \\pi \\cdot ${n(D0)}$, so $\\mathbb E[N] = \\dfrac{2 \\pi \\cdot ${n(D0)}}{\\pi} = ${n(2 * D0)}$.`, `$\\ell = \\pi \\cdot ${n(D0)}$ なので $\\mathbb E[N] = \\dfrac{2 \\pi \\cdot ${n(D0)}}{\\pi} = ${n(2 * D0)}$ です。`], [`Directly: a seam is met with probability $${n(D0)}$, and then it is met twice.`, `直接考えても、継ぎ目に当たる確率が $${n(D0)}$ で、当たれば2回交わります。`]],
          set: { shape: 3, len: Math.round(l * 50) / 50 },
        };
      }
      const E = r.step(0.4, 1.8, 0.2);
      return {
        q: [`A piece of string of unknown length crosses the seams of a floor $${n(E)}$ times on average. The boards are $10$ cm wide. How long is the string, in centimeters?`, `長さのわからないひもを床に投げると、継ぎ目を平均 $${n(E)}$ 回横切りました。板の幅は $10$ cm です。ひもの長さは何 cm ですか。`],
        a: { type: 'num', v: PI * 10 * E / 2, unit: ['cm', 'cm'] },
        hint: ['Solve $\\mathbb E[N] = 2\\ell/\\pi d$ for $\\ell$.', '$\\mathbb E[N] = 2\\ell/\\pi d$ を $\\ell$ について解きます。'],
        sol: [[`$\\ell = \\dfrac{\\pi d}{2}\\,\\mathbb E[N] = \\dfrac{\\pi \\cdot 10}{2} \\cdot ${n(E)} = ${n(5 * PI * E, 2)}$ cm.`, `$\\ell = \\dfrac{\\pi d}{2}\\,\\mathbb E[N] = \\dfrac{\\pi \\cdot 10}{2} \\cdot ${n(E)} = ${n(5 * PI * E, 2)}$ cm です。`], ['The string may lie in any tangle: counting measures its length without straightening it.', 'ひもがどうもつれていてもかまいません。まっすぐに伸ばさなくても、数えるだけで長さが測れます。']],
        set: { shape: 2, len: Math.min(3.2, Math.round(PI * E / 2 * 50) / 50) },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const N0 = r.pick([400, 1000, 2500]), k = r.pick([2, 3, 5, 10]);
        return {
          q: [`After $${N0}$ throws the average is known to within a certain standard error. How many throws in all make that error $${k}$ times smaller?`, `$${N0}$ 回投げたときの平均の標準誤差を $${k}$ 分の1にするには、全部で何回投げればよいですか。`],
          a: { type: 'int', v: N0 * k * k },
          hint: ['The standard error is the spread of one throw divided by $\\sqrt{n}$.', '標準誤差は、1回分のばらつきを $\\sqrt{n}$ で割ったものです。'],
          sol: [[`The error falls like $1/\\sqrt{n}$, so $n$ must grow by $${k}^2 = ${k * k}$.`, `誤差は $1/\\sqrt{n}$ のように減るので、$n$ を $${k}^2 = ${k * k}$ 倍にします。`], [`$${N0} \\cdot ${k * k} = ${N0 * k * k}$ throws. This is why needles are a slow way to compute $\\pi$.`, `$${N0} \\cdot ${k * k} = ${N0 * k * k}$ 回です。針で $\\pi$ を求めるのに時間がかかるのは、このためです。`]],
        };
      }
      if (form === 1) {
        const a = r.pick([[1, 1], [1, 0.5], [0.5, 0.5], [0.8, 0.4], [1, 0.8]]);
        return {
          q: [`A second set of seams runs across the first, so the floor is ruled into rectangles $${n(a[0])}$ by $${n(a[1])}$. A needle of length $${n(0.4)}$ is thrown. How many seams of either kind does it cross on average?`, `最初の継ぎ目と直角に2組目の継ぎ目があり、床が $${n(a[0])} \\times ${n(a[1])}$ の長方形に区切られています。長さ $${n(0.4)}$ の針を投げると、2種類の継ぎ目を合わせて平均で何回横切りますか。`],
          a: { type: 'num', v: 0.8 / PI * (1 / a[0] + 1 / a[1]) },
          hint: ['Averages add: treat the two sets of seams one at a time.', '平均は足し合わせられます。2組の継ぎ目を別々に考えます。'],
          sol: [[`The first set gives $\\dfrac{2 \\cdot 0.4}{\\pi \\cdot ${n(a[0])}}$ and the second $\\dfrac{2 \\cdot 0.4}{\\pi \\cdot ${n(a[1])}}$.`, `1組目から $\\dfrac{2 \\cdot 0.4}{\\pi \\cdot ${n(a[0])}}$、2組目から $\\dfrac{2 \\cdot 0.4}{\\pi \\cdot ${n(a[1])}}$ です。`], [`The sum is $${n(0.8 / PI * (1 / a[0] + 1 / a[1]), 4)}$. The two counts depend on each other, yet their averages still add.`, `和は $${n(0.8 / PI * (1 / a[0] + 1 / a[1]), 4)}$ です。二つの回数には関係がありますが、それでも平均は足し合わせられます。`]],
        };
      }
      return {
        q: ['A short needle of length $x \\le 1$ is dropped on boards of width $1$. Write the variance of the number of crossings as a function of $x$.', '長さ $x \\le 1$ の短い針を幅 $1$ の床板に落とします。交差の回数の分散を $x$ の式で書いてください。'],
        a: { type: 'expr', v: '(2x/pi)*(1-2x/pi)', vars: ['x'], dom: { x: [0.05, 0.98] } },
        hint: ['The count is $0$ or $1$.', '回数は $0$ か $1$ です。'],
        sol: [['The count is $1$ with probability $p = 2x/\\pi$ and $0$ otherwise.', '回数は確率 $p = 2x/\\pi$ で $1$、それ以外は $0$ です。'], ['Such a count has variance $p(1 - p) = \\dfrac{2x}{\\pi}\\left(1 - \\dfrac{2x}{\\pi}\\right)$.', 'このような量の分散は $p(1 - p) = \\dfrac{2x}{\\pi}\\left(1 - \\dfrac{2x}{\\pi}\\right)$ です。'], ['A ring one board wide has variance $0$ instead: the mean depends on length alone, the variance on shape.', '直径が板の幅に等しい輪なら分散は $0$ です。平均は長さだけで決まりますが、分散は形で変わります。']],
        set: { shape: 0, len: 1 },
      };
    },
  ];

  /* ---------- 2. Cauchy ---------- */
  Q['ig-cauchy'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.int(1, 9);
        return {
          q: [`A cube of side $${a}$ tumbles at random. What is the average area of its shadow?`, `一辺 $${a}$ の立方体がでたらめに回ります。影の面積の平均はいくつですか。`],
          a: { type: 'num', v: 1.5 * a * a },
          hint: ["Cauchy: a quarter of the surface area.", 'コーシーの定理より、表面積の4分の1です。'],
          sol: [[`$S = 6 \\cdot ${a}^2 = ${6 * a * a}$.`, `$S = 6 \\cdot ${a}^2 = ${6 * a * a}$ です。`], [`$\\overline A = S/4 = ${n(1.5 * a * a)}$, half as large again as one face.`, `$\\overline A = S/4 = ${n(1.5 * a * a)}$ で、一つの面の1.5倍です。`]],
          set: { solid: 0 },
        };
      }
      if (form === 1) {
        const [a, b, c] = r.sample([1, 2, 3, 4, 5, 6], 3), S = 2 * (a * b + b * c + c * a);
        return {
          q: [`A brick measures $${a} \\times ${b} \\times ${c}$. What is its average shadow over all positions?`, `れんがの寸法は $${a} \\times ${b} \\times ${c}$ です。あらゆる向きについての影の平均はいくつですか。`],
          a: { type: 'num', v: S / 4, tol: 1e-6 },
          hint: ['Add the six faces, then divide by $4$.', '六つの面を足して $4$ で割ります。'],
          sol: [[`$S = 2(${a * b} + ${b * c} + ${c * a}) = ${S}$.`, `$S = 2(${a * b} + ${b * c} + ${c * a}) = ${S}$ です。`], [`$\\overline A = ${S}/4 = ${n(S / 4)}$.`, `$\\overline A = ${S}/4 = ${n(S / 4)}$ です。`]],
          set: { solid: 1 },
        };
      }
      const A = r.int(3, 20);
      return {
        q: [`The shadows of a convex pebble average $${A}$ square centimeters. What is its surface area?`, `凸な小石の影の平均は $${A}$ 平方センチメートルです。表面積はいくつですか。`],
        a: { type: 'num', v: 4 * A, unit: ['cm²', 'cm²'] },
        hint: ['$\\overline A = S/4$.', '$\\overline A = S/4$ です。'],
        sol: [[`$S = 4\\overline A = 4 \\cdot ${A} = ${4 * A}$ square centimeters.`, `$S = 4\\overline A = 4 \\cdot ${A} = ${4 * A}$ 平方センチメートルです。`], ['No formula for the shape of the pebble is needed, only that it is convex.', '小石の形を表す式はいりません。凸であることだけを使います。']],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const R = r.int(1, 5), h = r.int(1, 9);
        return {
          q: [`A cylinder has radius $${R}$ and height $${h}$. Find its average shadow.`, `半径 $${R}$、高さ $${h}$ の円柱の影の平均を求めてください。`],
          a: { type: 'num', v: PI * R * (R + h) / 2, show: `${n(R * (R + h) / 2)}\\pi` },
          hint: ['$S = 2\\pi r(r + h)$, both ends included.', '$S = 2\\pi r(r + h)$ で、両端の円も含みます。'],
          sol: [[`$S = 2\\pi \\cdot ${R}\\,(${R} + ${h}) = ${2 * R * (R + h)}\\pi$.`, `$S = 2\\pi \\cdot ${R}\\,(${R} + ${h}) = ${2 * R * (R + h)}\\pi$ です。`], [`$\\overline A = S/4 = ${n(R * (R + h) / 2)}\\pi \\approx ${n(PI * R * (R + h) / 2, 2)}$. The side contributes in proportion to $h$, the two ends do not.`, `$\\overline A = S/4 = ${n(R * (R + h) / 2)}\\pi \\approx ${n(PI * R * (R + h) / 2, 2)}$ です。側面の寄与は $h$ に比例し、両端の寄与は $h$ によりません。`]],
          set: { solid: 3 },
        };
      }
      if (form === 1) {
        const a = r.int(1, 6), m = r.int(0, 1);
        return {
          q: [`A cube of side $${a}$ is turned until a corner points straight at the lamp. What is the area of its shadow?`, `一辺 $${a}$ の立方体を、頂点が光源の方を向くように回しました。影の面積はいくつですか。`],
          a: { type: 'num', v: Math.sqrt(3) * a * a, show: `${a === 1 ? '' : a * a}\\sqrt{3}` },
          hint: ['Each lit face is tilted by the same angle, with $\\cos\\beta = 1/\\sqrt3$.', '光の当たる三つの面は同じ角だけ傾き、$\\cos\\beta = 1/\\sqrt3$ です。'],
          sol: [[`Three faces are lit, and each casts $${a * a}/\\sqrt3$.`, `光が当たるのは三つの面で、それぞれの影は $${a * a}/\\sqrt3$ です。`], [`The shadow is $3 \\cdot ${a * a}/\\sqrt3 = ${a === 1 ? '' : a * a}\\sqrt3 \\approx ${n(Math.sqrt(3) * a * a, 3)}$, a regular hexagon and the largest shadow of the cube.`, `影は $3 \\cdot ${a * a}/\\sqrt3 = ${a === 1 ? '' : a * a}\\sqrt3 \\approx ${n(Math.sqrt(3) * a * a, 3)}$ です。正六角形で、立方体の影の中で最大です。`]],
          set: { solid: 0 },
        };
      }
      const A = r.int(2, 12), b = r.pick([0, 30, 45, 60, 90]), c = Math.cos(b * PI / 180);
      return {
        q: [`A thin flat plate of area $${A}$ is held so that its normal makes $${b}^\\circ$ with the light. What is the area of its shadow?`, `面積 $${A}$ の薄い平らな板を、法線が光と $${b}^\\circ$ をなすように置きます。影の面積はいくつですか。`],
        a: { type: 'num', v: b === 90 ? 0 : A * c, tol: 0.005 },
        hint: ['The shadow of a flat piece is its area times $|\\cos\\beta|$.', '平らな板の影は、面積に $|\\cos\\beta|$ を掛けたものです。'],
        sol: [[`$${A}\\,|\\cos ${b}^\\circ| = ${n(b === 90 ? 0 : A * c, 3)}$.`, `$${A}\\,|\\cos ${b}^\\circ| = ${n(b === 90 ? 0 : A * c, 3)}$ です。`], [`Averaged over all positions the factor is $1/2$, so this plate has mean shadow $${n(A / 2)}$, a quarter of its two sides together.`, `あらゆる向きで平均すると係数は $1/2$ なので、この板の影の平均は $${n(A / 2)}$ です。表と裏を合わせた面積の4分の1になっています。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(0, 2), [en, ja, S] = [['a ball of radius $x$', '半径 $x$ の球', 'pi*x^2'], ['a cube of side $x$', '一辺 $x$ の立方体', '3*x^2/2'], ['a regular tetrahedron of edge $x$', '一辺 $x$ の正四面体', 'sqrt(3)*x^2/4']][k], St = ['4\\pi x^2', '6x^2', '\\sqrt3\\,x^2'][k];
        return {
          q: [`Write the average shadow of ${en} as a function of $x$.`, `${ja}の影の平均を $x$ の式で書いてください。`],
          a: { type: 'expr', v: S, vars: ['x'] },
          hint: ['Find the surface area first.', 'まず表面積を求めます。'],
          sol: [[`The surface area is $${St}$.`, `表面積は $${St}$ です。`], ['Divide by $4$. Every average shadow grows like the square of the size.', '$4$ で割ります。どの立体でも、影の平均は大きさの2乗に比例します。']],
          set: { solid: [0, 0, 2][k] },
        };
      }
      if (form === 1) {
        const a = r.int(2, 6), b = a + r.int(1, 5);
        return {
          q: [`A cube of side $${a}$ sits inside a cube of side $${b}$. A random line passes through the large cube. What is the probability that it also passes through the small one?`, `一辺 $${a}$ の立方体が、一辺 $${b}$ の立方体の中にあります。大きい立方体を通るでたらめな直線が、小さい立方体も通る確率はいくつですか。`],
          a: { type: 'num', v: a * a / (b * b), show: `${a * a}/${b * b}` },
          hint: ['For each direction, the lines that hit a convex body fill its shadow.', 'それぞれの方向で、凸な立体に当たる直線はその影を埋めます。'],
          sol: [['For a fixed direction, the chance is the ratio of the two shadows. Averaged over directions, each shadow becomes $S/4$.', '方向を決めると、当たる割合は影の比です。方向について平均すると、それぞれの影は $S/4$ になります。'], [`The ratio is $\\dfrac{6 \\cdot ${a * a}}{6 \\cdot ${b * b}} = \\dfrac{${a * a}}{${b * b}} \\approx ${n(a * a / (b * b), 3)}$. Where the small cube sits does not matter.`, `比は $\\dfrac{6 \\cdot ${a * a}}{6 \\cdot ${b * b}} = \\dfrac{${a * a}}{${b * b}} \\approx ${n(a * a / (b * b), 3)}$ です。小さい立方体の位置は関係ありません。`]],
        };
      }
      return {
        q: ['Two solids have the same surface area. One is convex and the other has a deep notch. Which has the larger average shadow?', '表面積の等しい二つの立体があります。一方は凸で、もう一方には深いへこみがあります。影の平均が大きいのはどちらですか。'],
        a: { type: 'choice', opts: [['The convex one', '凸な方'], ['The notched one', 'へこみのある方'], ['They are equal, because only the surface area counts', '表面積だけで決まるので等しい'], ['It depends on the shape of the convex one', '凸な方の形による']], v: 0 },
        hint: ['How many faces does a ray cross when it goes in twice?', '光線が2回中に入るとき、面を何回横切りますか。'],
        sol: [['Half the sum of $|\\cos\\beta|\\,dA$ counts each ray once for every time it enters, and its average is $S/4$ for both solids.', '$|\\cos\\beta|\\,dA$ の和の半分は、光線が入るたびに1回と数えます。その平均はどちらの立体でも $S/4$ です。'], ['Rays that enter the notched solid twice are counted twice but darken one point, so its shadow averages less than $S/4$.', 'へこみのある立体に2回入る光線は2回と数えられますが、暗くする点は一つです。したがって影の平均は $S/4$ より小さくなります。']],
        set: { solid: 4 },
      };
    },
  ];

  /* ---------- 3. Crofton ---------- */
  Q['ig-crofton'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.step(0.8, 4, 0.2), R = r.pick([1, 2, 3, 5]);
        return {
          q: [`Random lines through a disc of radius $${R}$ cross a curve inside it $${n(m)}$ times on average. How long is the curve?`, `半径 $${R}$ の円板を通るでたらめな直線は、中にある曲線と平均 $${n(m)}$ 回交わります。曲線の長さはいくつですか。`],
          a: { type: 'num', v: PI * R * m, show: `${n(R * m)}\\pi` },
          hint: ['$L = \\pi R\\,\\overline n$.', '$L = \\pi R\\,\\overline n$ です。'],
          sol: [[`$L = \\pi \\cdot ${R} \\cdot ${n(m)} = ${n(R * m)}\\pi \\approx ${n(PI * R * m, 2)}$.`, `$L = \\pi \\cdot ${R} \\cdot ${n(m)} = ${n(R * m)}\\pi \\approx ${n(PI * R * m, 2)}$ です。`], ['The shape of the curve was never used.', '曲線の形は一度も使っていません。']],
        };
      }
      if (form === 1) {
        const m = r.step(0.4, 2.4, 0.2), R = r.pick([1, 2, 3]);
        return {
          q: [`Random rods through a ball of radius $${R}$ pierce the surface of a solid inside it $${n(m)}$ times on average. What is the surface area of the solid?`, `半径 $${R}$ の球を貫くでたらめな棒は、中の立体の表面を平均 $${n(m)}$ 回貫きます。立体の表面積はいくつですか。`],
          a: { type: 'num', v: 2 * PI * R * R * m, show: `${n(2 * R * R * m)}\\pi` },
          hint: ['$S = 2\\pi R^2\\,\\overline n$.', '$S = 2\\pi R^2\\,\\overline n$ です。'],
          sol: [[`$S = 2\\pi \\cdot ${R * R} \\cdot ${n(m)} = ${n(2 * R * R * m)}\\pi \\approx ${n(2 * PI * R * R * m, 2)}$.`, `$S = 2\\pi \\cdot ${R * R} \\cdot ${n(m)} = ${n(2 * R * R * m)}\\pi \\approx ${n(2 * PI * R * R * m, 2)}$ です。`], ['Going in and coming out are counted separately, so a rod that meets a convex solid counts $2$.', '入る点と出る点を別々に数えるので、凸な立体に当たる棒は $2$ と数えます。']],
        };
      }
      return {
        q: ['A smooth closed curve is crossed by a random line. How many crossings can there be, leaving aside lines that only touch it?', 'なめらかな閉曲線がでたらめな直線と交わります。接するだけの直線を除くと、交点の数として起こりうるのはどれですか。'],
        a: { type: 'choice', opts: [['Any even number, including zero', '0を含む偶数'], ['Any number', 'どんな数でも'], ['Only zero or two', '0か2だけ'], ['Any odd number', '奇数だけ']], v: 0 },
        hint: ['Follow the curve once round and note the side of the line you are on.', '曲線を一周しながら、直線のどちら側にいるかを見ます。'],
        sol: [['Each crossing takes you to the other side of the line, and after one round you are back on the first side.', '交わるたびに直線の反対側へ移り、一周すると元の側に戻ります。'], ['So the number is even. Only a convex curve is limited to $0$ and $2$.', 'したがって交点の数は偶数です。$0$ と $2$ に限られるのは凸な曲線だけです。']],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.int(1, 4), R = a + r.int(1, 4), v = 2 * a / R;
        return {
          q: [`A circle of radius $${a}$ lies inside a disc of radius $${R}$. How many times does a random line through the disc cross the circle on average?`, `半径 $${R}$ の円板の中に半径 $${a}$ の円があります。円板を通るでたらめな直線は、円と平均何回交わりますか。`],
          a: { type: 'num', v },
          hint: ['Solve $L = \\pi R\\,\\overline n$ for $\\overline n$.', '$L = \\pi R\\,\\overline n$ を $\\overline n$ について解きます。'],
          sol: [[`$\\overline n = \\dfrac{L}{\\pi R} = \\dfrac{2\\pi \\cdot ${a}}{\\pi \\cdot ${R}} = ${n(v, 4)}$.`, `$\\overline n = \\dfrac{L}{\\pi R} = \\dfrac{2\\pi \\cdot ${a}}{\\pi \\cdot ${R}} = ${n(v, 4)}$ です。`], [`So a line hits the circle with probability $${n(v / 2, 4)}$, the ratio of the two radii.`, `したがって直線が円に当たる確率は $${n(v / 2, 4)}$ で、半径の比です。`]],
        };
      }
      if (form === 1) {
        const R = r.int(2, 5), a = r.int(1, R - 1);
        return {
          q: [`A ball of radius $${a}$ lies inside a ball of radius $${R}$. What fraction of random lines through the large ball hit the small one?`, `半径 $${R}$ の球の中に半径 $${a}$ の球があります。大きい球を通るでたらめな直線のうち、小さい球に当たるのはどれだけの割合ですか。`],
          a: { type: 'num', v: a * a / (R * R), show: `${a * a}/${R * R}` },
          hint: ['Both are convex: compare the two surface areas.', 'どちらも凸なので、表面積を比べます。'],
          sol: [[`The mean count is $\\overline n = \\dfrac{4\\pi \\cdot ${a * a}}{2\\pi \\cdot ${R * R}} = ${n(2 * a * a / (R * R), 4)}$, and each hit counts $2$.`, `平均の個数は $\\overline n = \\dfrac{4\\pi \\cdot ${a * a}}{2\\pi \\cdot ${R * R}} = ${n(2 * a * a / (R * R), 4)}$ で、当たるたびに $2$ と数えます。`], [`The fraction is $${a * a}/${R * R} \\approx ${n(a * a / (R * R), 3)}$, the ratio of the surfaces.`, `割合は $${a * a}/${R * R} \\approx ${n(a * a / (R * R), 3)}$ で、表面積の比です。`]],
          set: { body: 0 },
        };
      }
      const a = r.int(1, 8), k = r.int(0, 1), v = k ? 4 * a / 6 : 4 * a / 3;
      return {
        q: [k ? `What is the mean length of a random chord of a cube of side $${a}$?` : `What is the mean length of a random chord of a ball of radius $${a}$?`, k ? `一辺 $${a}$ の立方体の、でたらめな弦の長さの平均はいくつですか。` : `半径 $${a}$ の球の、でたらめな弦の長さの平均はいくつですか。`],
        a: { type: 'num', v, show: k ? `${n(2 * a)}/3` : `${n(4 * a)}/3` },
        hint: ['$\\overline c = 4V/S$.', '$\\overline c = 4V/S$ です。'],
        sol: [k ? [`$V = ${a}^3$ and $S = 6 \\cdot ${a}^2$, so $4V/S = \\tfrac23 \\cdot ${a}$.`, `$V = ${a}^3$、$S = 6 \\cdot ${a}^2$ なので $4V/S = \\tfrac23 \\cdot ${a}$ です。`] : [`$V = \\tfrac43\\pi \\cdot ${a}^3$ and $S = 4\\pi \\cdot ${a}^2$, so $4V/S = \\tfrac43 \\cdot ${a}$.`, `$V = \\tfrac43\\pi \\cdot ${a}^3$、$S = 4\\pi \\cdot ${a}^2$ なので $4V/S = \\tfrac43 \\cdot ${a}$ です。`], [`The mean chord is $${n(v, 3)}$. It is the average distance a sound ray runs between two walls of a room of this shape.`, `弦の平均は $${n(v, 3)}$ です。この形の部屋で、音の線が壁から壁まで進む平均の距離にあたります。`]],
        set: k ? undefined : { body: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const R = r.pick([1, 2, 3]);
        return {
          q: [`A tube of small radius $x$ follows a closed curve of length $${10 * R}$ inside a ball of radius $${R}$. Write the average number of times a random rod through the ball pierces its surface.`, `半径 $${R}$ の球の中で、細い半径 $x$ の管が長さ $${10 * R}$ の閉曲線に沿っています。球を貫くでたらめな棒が管の表面を貫く平均回数を $x$ の式で書いてください。`],
          a: { type: 'expr', v: `${10 / R}*x`, vars: ['x'], dom: { x: [0.05, 0.3] } },
          hint: ['The surface of such a tube is $2\\pi x$ times the length of the curve.', 'このような管の表面積は、曲線の長さの $2\\pi x$ 倍です。'],
          sol: [[`$S = 2\\pi x \\cdot ${10 * R}$, and this holds however the tube is knotted, as long as it does not touch itself.`, `$S = 2\\pi x \\cdot ${10 * R}$ です。管が自分自身に触れない限り、どう結ばれていても成り立ちます。`], [`$\\overline n = \\dfrac{S}{2\\pi R^2} = \\dfrac{${10 * R}\\,x}{${R * R}}$.`, `$\\overline n = \\dfrac{S}{2\\pi R^2} = \\dfrac{${10 * R}\\,x}{${R * R}}$ です。`]],
          set: { body: 2 },
        };
      }
      if (form === 1) {
        const p = r.pick([0.2, 0.25, 0.4, 0.5, 0.6]), R = r.pick([1, 2, 5, 10]);
        return {
          q: [`A closed convex curve lies in a disc of radius $${R}$. A fraction $${n(p)}$ of the random lines through the disc hit it. What is its perimeter?`, `半径 $${R}$ の円板の中に閉じた凸な曲線があります。円板を通るでたらめな直線のうち、割合 $${n(p)}$ が曲線に当たります。周の長さはいくつですか。`],
          a: { type: 'num', v: 2 * PI * R * p, show: `${n(2 * R * p)}\\pi` },
          hint: ['Each line that hits crosses twice.', '当たる直線は2回交わります。'],
          sol: [[`The mean count is $\\overline n = 2 \\cdot ${n(p)} = ${n(2 * p)}$.`, `平均の個数は $\\overline n = 2 \\cdot ${n(p)} = ${n(2 * p)}$ です。`], [`$L = \\pi \\cdot ${R} \\cdot ${n(2 * p)} \\approx ${n(2 * PI * R * p, 3)}$: the same fraction of the disc's own perimeter.`, `$L = \\pi \\cdot ${R} \\cdot ${n(2 * p)} \\approx ${n(2 * PI * R * p, 3)}$ です。円板の周の長さに同じ割合を掛けた値になります。`]],
        };
      }
      const m = r.pick([0.3, 0.4, 0.5, 0.6]), c = r.pick([0.2, 0.25, 0.3, 0.35]), R = 2;
      return {
        q: [`Random rods through a ball of radius $2$ pierce a convex solid $${n(m)}$ times on average, and on average $${n(c)}$ of their length lies inside it (counting the rods that miss as $0$). What is the ratio $V/S$ of the solid?`, `半径 $2$ の球を貫くでたらめな棒は、凸な立体の表面を平均 $${n(m)}$ 回貫き、立体の中にある長さは平均 $${n(c)}$ です（外れた棒は $0$ と数えます）。この立体の $V/S$ はいくつですか。`],
        a: { type: 'num', v: c / (2 * m) },
        hint: ['$V = \\pi R^2\\,\\overline\\ell$ and $S = 2\\pi R^2\\,\\overline n$.', '$V = \\pi R^2\\,\\overline\\ell$、$S = 2\\pi R^2\\,\\overline n$ です。'],
        sol: [[`$V = 4\\pi \\cdot ${n(c)}$ and $S = 8\\pi \\cdot ${n(m)}$.`, `$V = 4\\pi \\cdot ${n(c)}$、$S = 8\\pi \\cdot ${n(m)}$ です。`], [`$\\dfrac VS = \\dfrac{${n(c)}}{2 \\cdot ${n(m)}} = ${n(c / (2 * m), 4)}$. The ball around the solid cancels: the ratio needs no knowledge of $R$.`, `$\\dfrac VS = \\dfrac{${n(c)}}{2 \\cdot ${n(m)}} = ${n(c / (2 * m), 4)}$ です。まわりの球は約分で消え、$R$ を知らなくても比が求められます。`]],
      };
    },
  ];
})();
