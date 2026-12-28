'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const PI = Math.PI, rad = (d) => (d * PI) / 180, deg = (x) => (x * 180) / PI, f3 = (x) => n(x, 3), f4 = (x) => n(x, 4);

  /* ---------------- 1. two rings and straight strings ---------------- */
  Q['rs-hyperboloid'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const d = r.pick([40, 50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150]), v = Math.cos(rad(d / 2));
        return {
          q: [`Two rings of radius $1$ are joined by straight strings and one is turned through $${d}^\\circ$. What is the radius of the waist?`, `半径 $1$ の 2 つの輪をまっすぐなひもでつなぎ、一方を $${d}^\\circ$ 回しました。くびれの半径はいくつですか。`],
          a: { type: 'num', v, show: `\\cos ${d / 2}^\\circ` },
          hint: ['Look from above. The middle of a string is the midpoint of a chord.', '真上から見ます。ひもの中央は弦の中点です。'],
          sol: [[`From above, a string is a chord whose ends are $${d}^\\circ$ apart on the unit circle.`, `真上から見ると、ひもは単位円の上で $${d}^\\circ$ 離れた 2 点を結ぶ弦です。`], [`The midpoint of that chord lies at distance $\\cos ${d / 2}^\\circ = ${f4(v)}$ from the center, and no point of the string comes closer to the axis.`, `その弦の中点は中心から $\\cos ${d / 2}^\\circ = ${f4(v)}$ の距離にあり、ひもの上でこれより軸に近い点はありません。`]],
          set: { tau: d },
        };
      }
      if (form === 1) {
        const [w, d] = r.pick([[['one half', '半分', '\\tfrac12'], 120], [['one quarter', '4 分の 1', '\\tfrac14'], (2 * deg(Math.acos(0.25)))], [['three quarters', '4 分の 3', '\\tfrac34'], 2 * deg(Math.acos(0.75))], [['one third', '3 分の 1', '\\tfrac13'], 2 * deg(Math.acos(1 / 3))], [['one fifth', '5 分の 1', '\\tfrac15'], 2 * deg(Math.acos(0.2))], [['two thirds', '3 分の 2', '\\tfrac23'], 2 * deg(Math.acos(2 / 3))]]);
        return {
          q: [`Through what angle, in degrees, must the upper ring be turned to bring the waist down to ${w[0]} of the radius of the rings?`, `くびれの半径を輪の半径の${w[1]}にするには、上の輪を何度回せばよいですか。`],
          a: { type: 'num', v: d, unit: ['°', '°'], tol: 0.06 },
          hint: ['Solve $\\cos(\\tau/2) = a$ for $\\tau$. Mind the factor of two.', '$\\cos(\\tau/2) = a$ を $\\tau$ について解きます。2 倍を忘れないでください。'],
          sol: [[`The waist is $\\cos(\\tau/2)$, so $\\cos(\\tau/2) = ${w[2]}$.`, `くびれの半径は $\\cos(\\tau/2)$ なので、$\\cos(\\tau/2) = ${w[2]}$ です。`], [`Hence $\\tau/2 = ${n(d / 2, 2)}^\\circ$ and $\\tau = ${n(d, 2)}^\\circ$.`, `したがって $\\tau/2 = ${n(d / 2, 2)}^\\circ$、$\\tau = ${n(d, 2)}^\\circ$ です。`]],
          set: { tau: Math.round(d) },
        };
      }
      const what = r.int(0, 2), H = r.pick(['1', '1.5', '2', '2.5', '3']);
      const stem = [
        [`Two rings a distance $${H}$ apart are joined by strings and twisted by $180^\\circ$. What do the strings form?`, `間隔 $${H}$ の 2 つの輪をひもでつなぎ、$180^\\circ$ ねじりました。ひもはどんな形を作りますか。`],
        [`Two rings a distance $${H}$ apart are joined by upright strings, with no twist. What do the strings form?`, `間隔 $${H}$ の 2 つの輪を、ねじらずに縦のひもでつなぎました。ひもはどんな形を作りますか。`],
        [`Two rings a distance $${H}$ apart are joined by strings and twisted by $90^\\circ$. What do the strings form?`, `間隔 $${H}$ の 2 つの輪をひもでつなぎ、$90^\\circ$ ねじりました。ひもはどんな形を作りますか。`]][what];
      const all = [['A double cone', '2 つの円錐を合わせた形'], ['A cylinder', '円柱'], ['A hyperboloid of one sheet', '一葉双曲面'], ['A sphere with its caps cut off', '上下を切り落とした球面']];
      return {
        q: stem, a: { type: 'choice', opts: [all[what], ...all.filter((_, i) => i !== what)], v: 0 },
        hint: ['Work out the radius of the waist, $\\cos(\\tau/2)$, and compare it with the radius of the rings.', 'くびれの半径 $\\cos(\\tau/2)$ を求め、輪の半径と比べます。'],
        sol: [[`The waist has radius $\\cos ${[90, 0, 45][what]}^\\circ = ${['0', '1', '0.7071'][what]}$.`, `くびれの半径は $\\cos ${[90, 0, 45][what]}^\\circ = ${['0', '1', '0.7071'][what]}$ です。`],
          [['Every string passes through one point of the axis, so the strings form a double cone.', 'すべてのひもが軸の上の 1 点を通るので、2 つの円錐を合わせた形になります。'], ['The strings are parallel to the axis at a constant distance, so they form a cylinder.', 'ひもは軸に平行で距離も一定なので、円柱になります。'], ['The waist is narrower than the rings but not closed, and the profile is a hyperbola: a hyperboloid of one sheet.', 'くびれは輪より細いものの閉じてはおらず、輪郭は双曲線です。つまり一葉双曲面です。']][what]],
        set: { tau: [180, 0, 90][what], H: Number(H) },
      };
    },
    (r) => {
      const form = r.int(0, 2), H = r.pick([1, 1.5, 2, 2.5, 3]), d = r.pick([40, 60, 80, 90, 100, 120, 140]), s = Math.sin(rad(d / 2)), a = Math.cos(rad(d / 2));
      if (form === 0) {
        const v = Math.sqrt(H * H + 4 * s * s);
        return {
          q: [`Rings of radius $1$ are $${H}$ apart and twisted by $${d}^\\circ$. How long is each string?`, `半径 $1$ の輪が間隔 $${H}$ で置かれ、$${d}^\\circ$ ねじられています。ひも 1 本の長さはいくつですか。`],
          a: { type: 'num', v },
          hint: ['The string is the hypotenuse of a right triangle: one side is $H$, the other is the chord seen from above.', 'ひもは直角三角形の斜辺です。1 辺は $H$、もう 1 辺は真上から見た弦です。'],
          sol: [[`Seen from above the string is a chord of length $2\\sin ${d / 2}^\\circ = ${f4(2 * s)}$.`, `真上から見ると、ひもは長さ $2\\sin ${d / 2}^\\circ = ${f4(2 * s)}$ の弦です。`], [`With the height $${H}$ this gives $\\ell = \\sqrt{${n(H * H, 4)} + ${f4(4 * s * s)}} = ${f4(v)}$.`, `高さ $${H}$ と合わせて $\\ell = \\sqrt{${n(H * H, 4)} + ${f4(4 * s * s)}} = ${f4(v)}$ です。`], [`The strings are longer than the gap of $${H}$ between the rings, so strings that cannot stretch would pull the rings together.`, `ひもは輪の間隔 $${H}$ より長いので、伸びないひもなら輪が引き寄せられます。`]],
          set: { tau: d, H },
        };
      }
      if (form === 1) {
        const v = (PI * H * (2 * a * a + 1)) / 3;
        return {
          q: [`What volume lies inside the strings between two rings of radius $1$ that are $${H}$ apart and twisted by $${d}^\\circ$?`, `半径 $1$ の輪が間隔 $${H}$ で置かれ、$${d}^\\circ$ ねじられています。2 つの輪の間で、ひもに囲まれた体積はいくつですか。`],
          a: { type: 'num', v },
          hint: ['The cross-section at height $z$ is a disc of area $\\pi\\bigl(a^2 + (1-a^2)(2z/H)^2\\bigr)$.', '高さ $z$ での断面は面積 $\\pi\\bigl(a^2 + (1-a^2)(2z/H)^2\\bigr)$ の円板です。'],
          sol: [[`The waist squared is $a^2 = \\cos^2 ${d / 2}^\\circ = ${f4(a * a)}$.`, `くびれの半径の 2 乗は $a^2 = \\cos^2 ${d / 2}^\\circ = ${f4(a * a)}$ です。`], [`Integrating the discs from $-H/2$ to $H/2$ gives $V = \\pi H\\bigl(a^2 + \\tfrac13(1-a^2)\\bigr) = \\tfrac{\\pi H}3(2a^2+1)$.`, `円板を $-H/2$ から $H/2$ まで積分すると $V = \\pi H\\bigl(a^2 + \\tfrac13(1-a^2)\\bigr) = \\tfrac{\\pi H}3(2a^2+1)$ です。`], [`So $V = ${f4(v)}$, which is ${n((100 * (2 * a * a + 1)) / 3, 1)}% of the cylinder.`, `したがって $V = ${f4(v)}$ で、円柱の ${n((100 * (2 * a * a + 1)) / 3, 1)}% です。`]],
          set: { tau: d, H },
        };
      }
      const v = Math.sqrt(a * a + (1 - a * a) * 0.25);
      return {
        q: [`Rings of radius $1$ are twisted by $${d}^\\circ$. How wide is the surface halfway between the waist and the upper ring? Give the radius there.`, `半径 $1$ の輪が $${d}^\\circ$ ねじられています。くびれと上の輪のちょうど中間の高さで、曲面の半径はいくつですか。`],
        a: { type: 'num', v },
        hint: ['At a fraction $q$ of the way from the waist to the ring the sideways shift is $q\\sin(\\tau/2)$.', 'くびれから輪まで割合 $q$ だけ上がると、横へのずれは $q\\sin(\\tau/2)$ です。'],
        sol: [[`At the waist the radius is $a = \\cos ${d / 2}^\\circ = ${f4(a)}$, and halfway up the string has moved sideways by $\\tfrac12\\sin ${d / 2}^\\circ = ${f4(s / 2)}$.`, `くびれの半径は $a = \\cos ${d / 2}^\\circ = ${f4(a)}$ で、中間の高さではひもは横に $\\tfrac12\\sin ${d / 2}^\\circ = ${f4(s / 2)}$ 動いています。`], [`The two are at right angles, so $\\rho = \\sqrt{${f4(a * a)} + ${f4((s * s) / 4)}} = ${f4(v)}$.`, `2 つは直角なので $\\rho = \\sqrt{${f4(a * a)} + ${f4((s * s) / 4)}} = ${f4(v)}$ です。`], ['The distance between the rings does not enter: it only stretches the figure upward.', '輪の間隔は関係しません。図形を縦に伸ばすだけだからです。']],
        set: { tau: d },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const d = r.pick([60, 90, 120]), a2 = { 60: '3/4', 90: '1/2', 120: '1/4' }[d], tx = { 60: '\\tfrac34', 90: '\\tfrac12', 120: '\\tfrac14' }[d], b2 = { 60: '1/4', 90: '1/2', 120: '3/4' }[d], tb = { 60: '\\tfrac14', 90: '\\tfrac12', 120: '\\tfrac34' }[d], H = r.pick([1, 2, 4]);
        return {
          q: [`Rings of radius $1$ at $z = \\pm ${H / 2}$ are twisted by $${d}^\\circ$. Write the radius $\\rho$ of the surface at height $z$ as a function of $z$.`, `$z = \\pm ${H / 2}$ にある半径 $1$ の輪が $${d}^\\circ$ ねじられています。高さ $z$ での曲面の半径 $\\rho$ を $z$ の関数として書いてください。`],
          a: { type: 'expr', v: `sqrt(${a2} + ${b2}*(2*z/${H})^2)`, vars: ['z'], dom: { z: [-H / 2, H / 2] }, lhs: ['$\\rho(z) =$', '$\\rho(z) =$'] },
          hint: ['Find $a = \\cos(\\tau/2)$, then add the square of the sideways shift, which is $\\sin(\\tau/2)$ at the rings and grows in proportion to $z$.', '$a = \\cos(\\tau/2)$ を求め、横へのずれの 2 乗を足します。ずれは輪のところで $\\sin(\\tau/2)$ で、$z$ に比例します。'],
          sol: [[`Here $a^2 = \\cos^2 ${d / 2}^\\circ = ${tx}$ and $\\sin^2 ${d / 2}^\\circ = ${tb}$.`, `$a^2 = \\cos^2 ${d / 2}^\\circ = ${tx}$、$\\sin^2 ${d / 2}^\\circ = ${tb}$ です。`], [`The shift at height $z$ is $\\sin ${d / 2}^\\circ\\cdot 2z/${H}$, so $\\rho^2 = ${tx} + ${tb}\\,(2z/${H})^2$.`, `高さ $z$ でのずれは $\\sin ${d / 2}^\\circ\\cdot 2z/${H}$ なので、$\\rho^2 = ${tx} + ${tb}\\,(2z/${H})^2$ です。`], [`At $z = ${H / 2}$ this gives $\\rho = 1$, the ring, as it must.`, `$z = ${H / 2}$ では $\\rho = 1$ となり、たしかに輪に一致します。`]],
          set: H >= 1 && H <= 3 ? { tau: d, H } : { tau: d },
        };
      }
      if (form === 1) {
        const [N, D] = r.pick([[1, 2], [2, 3], [3, 4], [3, 5], [4, 5], [5, 6], [7, 12]]), a = Math.sqrt((3 * (N / D) - 1) / 2), v = 2 * deg(Math.acos(a));
        return {
          q: [`The twist takes the volume inside the strings down to $\\tfrac{${N}}{${D}}$ of the cylinder. Through what angle $\\tau$, in degrees, was the ring turned?`, `ねじったところ、ひもに囲まれた体積が円柱の $\\tfrac{${N}}{${D}}$ になりました。輪は何度回されましたか。$\\tau$ を求めてください。`],
          a: { type: 'num', v, unit: ['°', '°'], tol: 0.06 },
          hint: ['The ratio of the volumes is $(2a^2+1)/3$ with $a = \\cos(\\tau/2)$.', '体積の比は $a = \\cos(\\tau/2)$ として $(2a^2+1)/3$ です。'],
          sol: [[`From $(2a^2+1)/3 = ${N}/${D}$ follows $a^2 = ${f4(a * a)}$.`, `$(2a^2+1)/3 = ${N}/${D}$ から $a^2 = ${f4(a * a)}$ です。`], [`So $\\cos(\\tau/2) = ${f4(a)}$ and $\\tau/2 = ${n(v / 2, 2)}^\\circ$.`, `したがって $\\cos(\\tau/2) = ${f4(a)}$、$\\tau/2 = ${n(v / 2, 2)}^\\circ$ です。`], [`The ring was turned by $\\tau = ${n(v, 2)}^\\circ$. Even at $180^\\circ$ a third of the volume is left, in the two cones.`, `輪は $\\tau = ${n(v, 2)}^\\circ$ 回されました。$180^\\circ$ まで回しても、2 つの円錐の中に体積の 3 分の 1 が残ります。`]],
          set: { tau: Math.round(v) },
        };
      }
      if (form === 2) {
        const L = r.pick([2, 2.2, 2.5, 3, 4]), d = r.pick([60, 90, 100, 120, 140, 160]), H = Math.sqrt(L * L - 4 * Math.sin(rad(d / 2)) ** 2);
        return {
          q: [`Rings of radius $1$ hang on strings of length $${L}$ that cannot stretch. The upper ring is turned by $${d}^\\circ$ with the strings taut. How far apart are the rings now?`, `半径 $1$ の輪が、伸びない長さ $${L}$ のひもでつながれています。ひもを張ったまま上の輪を $${d}^\\circ$ 回すと、輪の間隔はいくつになりますか。`],
          a: { type: 'num', v: H },
          hint: ['The length $\\ell = \\sqrt{H^2 + 4\\sin^2(\\tau/2)}$ stays fixed, so solve for $H$.', '長さ $\\ell = \\sqrt{H^2 + 4\\sin^2(\\tau/2)}$ が一定なので、$H$ について解きます。'],
          sol: [[`The chord seen from above is $2\\sin ${d / 2}^\\circ = ${f4(2 * Math.sin(rad(d / 2)))}$.`, `真上から見た弦の長さは $2\\sin ${d / 2}^\\circ = ${f4(2 * Math.sin(rad(d / 2)))}$ です。`], [`So $H = \\sqrt{${L}^2 - ${f4(4 * Math.sin(rad(d / 2)) ** 2)}} = ${f4(H)}$.`, `したがって $H = \\sqrt{${L}^2 - ${f4(4 * Math.sin(rad(d / 2)) ** 2)}} = ${f4(H)}$ です。`], [`The ring has come down by $${f4(L - H)}$: twisting lifts a load hung from strings.`, `輪は $${f4(L - H)}$ だけ近づきました。ひもで吊った荷物は、ねじると持ち上がるということです。`]],
          set: H >= 0.8 && H <= 3 ? { tau: d, H: Math.round(H * 20) / 20 } : undefined,
        };
      }
      const d = r.pick([60, 90, 100, 120, 140]), H = r.pick([1, 1.5, 2, 2.5, 3]), c = H / (2 * Math.tan(rad(d / 2))), v = -1 / (c * c);
      return {
        q: [`Rings of radius $1$, a distance $${H}$ apart, are twisted by $${d}^\\circ$. What is the Gaussian curvature $K$ of the surface at the waist?`, `間隔 $${H}$ の半径 $1$ の輪を $${d}^\\circ$ ねじりました。くびれでの曲面のガウス曲率 $K$ はいくつですか。`],
        a: { type: 'num', v },
        hint: ['Put $z = 0$ in the formula for $K$. Or multiply the two principal curvatures: $1/a$ round the waist, $-a/c^2$ along the hyperbola.', '$K$ の式で $z = 0$ とします。または 2 つの主曲率、くびれに沿った $1/a$ と双曲線に沿った $-a/c^2$ を掛けます。'],
        sol: [[`The surface has $c = ${H}/(2\\tan ${d / 2}^\\circ) = ${f4(c)}$.`, `この曲面では $c = ${H}/(2\\tan ${d / 2}^\\circ) = ${f4(c)}$ です。`], [`At the waist $K = \\tfrac1a\\cdot\\bigl(-\\tfrac a{c^2}\\bigr) = -1/c^2 = ${f4(v)}$.`, `くびれでは $K = \\tfrac1a\\cdot\\bigl(-\\tfrac a{c^2}\\bigr) = -1/c^2 = ${f4(v)}$ です。`], ['The radius of the waist cancels. $K$ is negative, as on every ruled surface that cannot be flattened.', 'くびれの半径は消えます。平らにできない線織面ではどれもそうであるように、$K$ は負です。']],
        set: { tau: d, H },
      };
    },
  ];

  /* ---------------- 2. paper surfaces ---------------- */
  Q['rs-developable'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const s = r.int(4, 20), R = r.int(1, s - 1), v = (360 * R) / s;
        return {
          q: [`A paper cone has slant length $${s}$ cm and base radius $${R}$ cm. What angle, in degrees, has the sector it is rolled from?`, `紙の円錐の母線の長さは $${s}$ cm、底面の半径は $${R}$ cm です。もとの扇形の中心角は何度ですか。`],
          a: { type: 'num', v, unit: ['°', '°'], tol: 0.06 },
          hint: ['The arc of the sector becomes the circle at the base.', '扇形の弧が底面の円になります。'],
          sol: [[`The base circle is $2\\pi\\cdot ${R}$ long, and a full circle of radius $${s}$ would be $2\\pi\\cdot ${s}$.`, `底面の円周は $2\\pi\\cdot ${R}$ で、半径 $${s}$ の円を一周すると $2\\pi\\cdot ${s}$ です。`], [`So the sector takes the share $${R}/${s}$ of $360^\\circ$, which is $${n(v, 2)}^\\circ$.`, `したがって扇形は $360^\\circ$ の $${R}/${s}$、つまり $${n(v, 2)}^\\circ$ です。`]],
          set: { kind: 1, s: 1 },
        };
      }
      if (form === 1) {
        const w = r.int(2, 12), h = r.int(2, 12), v = Math.hypot(PI * w, h);
        return {
          q: [`An ant walks on a paper cylinder of radius $${w}$ cm from a point on the bottom edge to the point $${h}$ cm up on the opposite side. How long, in cm, is its shortest way?`, `半径 $${w}$ cm の紙の円柱の上を、アリが下の縁の 1 点から、反対側の高さ $${h}$ cm の点まで歩きます。最短の道のりは何 cm ですか。`],
          a: { type: 'num', v, unit: ['cm', 'cm'] },
          hint: ['Unroll the cylinder. The way is then a straight line.', '円柱を広げると、道のりは直線になります。'],
          sol: [[`Unrolled, the opposite side is half the circumference away: $\\pi\\cdot ${w} = ${f3(PI * w)}$ cm.`, `広げると、反対側は円周の半分、つまり $\\pi\\cdot ${w} = ${f3(PI * w)}$ cm だけ離れています。`], [`Lengths do not change, so the shortest way is $\\sqrt{${f3(PI * w)}^2 + ${h}^2} = ${f3(v)}$ cm. On the cylinder it is a piece of a helix.`, `長さは変わらないので、最短の道のりは $\\sqrt{${f3(PI * w)}^2 + ${h}^2} = ${f3(v)}$ cm です。円柱の上ではらせんの一部になります。`]],
          set: { kind: 0 },
        };
      }
      const surf = [['a cone', '円錐', 1], ['a cylinder', '円柱', 1], ['the surface of the tangent lines of a helix', 'らせんの接線が描く曲面', 1], ['a sphere', '球面', 0], ['the saddle $z = xy$', '鞍形の面 $z = xy$', 0], ['a hyperboloid of one sheet', '一葉双曲面', 0], ['a spiral staircase ramp (a helicoid)', 'らせん階段の面（常螺旋面）', 0]];
      const [e, j, ok] = r.pick(surf), size = r.pick([['a small piece', '小さな一部分'], ['a patch the size of a coin', '硬貨ほどの大きさの部分'], ['a narrow strip with some width', '幅のある細い帯']]);
      return {
        q: [`Can ${size[0]} of ${e} be laid flat on a table without stretching or tearing?`, `${j}の${size[1]}を、伸ばしたり裂いたりせずに机の上に平らに広げられますか。`],
        a: { type: 'choice', opts: [['Yes', 'はい'], ['No', 'いいえ']], v: ok ? 0 : 1, fixed: true },
        hint: ['Ask whether the Gaussian curvature is zero everywhere on it.', 'その面のガウス曲率がどこでも $0$ かどうかを考えます。'],
        sol: [ok ? ['Along each straight line of this surface the tangent plane stays the same, so $K = 0$.', 'この曲面では各直線に沿って接平面が変わらないので、$K = 0$ です。'] : ['The Gaussian curvature of this surface is not zero.', 'この曲面のガウス曲率は $0$ ではありません。'], ok ? ['A surface with $K = 0$ has the same lengths as the plane, so it can be laid flat.', '$K = 0$ の曲面の上の長さは平面と同じなので、平らに広げられます。'] : ['Bending without stretching keeps $K$, and a flat sheet has $K = 0$, so it cannot be done, however small the piece.', '伸ばさずに曲げても $K$ は変わらず、平らな紙では $K = 0$ なので、どんなに小さな部分でもできません。']],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.int(1, 9), h = r.int(1, 9), k = a / (a * a + h * h), v = 1 / k;
        return {
          q: [`A helix winds round a cylinder of radius $${a}$ and climbs $${h}$ per radian. Its sheet of tangent lines is unrolled. What is the radius of the arc that the helix becomes?`, `らせんが半径 $${a}$ の円柱に巻きつき、1 ラジアンあたり $${h}$ だけ上ります。接線の描く面を平らに広げると、らせんは円弧になります。その半径はいくつですか。`],
          a: { type: 'num', v },
          hint: ['Unrolling keeps the curvature of the curve. A circle of radius $R$ has curvature $1/R$.', '広げても曲線の曲率は変わりません。半径 $R$ の円の曲率は $1/R$ です。'],
          sol: [[`The curvature of the helix is $\\kappa = ${a}/(${a * a} + ${h * h}) = ${f4(k)}$.`, `らせんの曲率は $\\kappa = ${a}/(${a * a} + ${h * h}) = ${f4(k)}$ です。`], [`The flat arc has the same curvature, so its radius is $1/\\kappa = ${a * a + h * h}/${a} = ${f4(v)}$, larger than the cylinder.`, `平らな円弧の曲率も同じなので、半径は $1/\\kappa = ${a * a + h * h}/${a} = ${f4(v)}$ で、円柱の半径より大きくなります。`]],
          set: { kind: 2, s: 1 },
        };
      }
      if (form === 1) {
        const a = r.int(1, 8), h = r.int(1, 8), v = (360 * a) / Math.hypot(a, h);
        return {
          q: [`One turn of a helix with radius $${a}$ and climb $${h}$ per radian is flattened into an arc of the same length and curvature. Through how many degrees does the arc run?`, `半径 $${a}$、1 ラジアンあたりの上りが $${h}$ のらせんの一巻きを、長さと曲率を保ったまま平らな円弧にします。円弧の中心角は何度ですか。`],
          a: { type: 'num', v, unit: ['°', '°'], tol: 0.06 },
          hint: ['Angle is length times curvature.', '中心角は長さと曲率の積です。'],
          sol: [[`One turn has length $2\\pi\\sqrt{${a * a + h * h}}$ and curvature $${a}/${a * a + h * h}$.`, `一巻きの長さは $2\\pi\\sqrt{${a * a + h * h}}$、曲率は $${a}/${a * a + h * h}$ です。`], [`The product is $2\\pi\\cdot ${a}/\\sqrt{${a * a + h * h}}$ radians, which is $${n(v, 2)}^\\circ$.`, `積は $2\\pi\\cdot ${a}/\\sqrt{${a * a + h * h}}$ ラジアン、つまり $${n(v, 2)}^\\circ$ です。`], ['It is always short of $360^\\circ$, because part of the length went into the climb.', '長さの一部が上りに使われているので、必ず $360^\\circ$ より小さくなります。']],
          set: { kind: 2, s: 1 },
        };
      }
      const s = r.int(4, 15), R = r.int(2, s - 1), v = Math.sqrt(s * s - R * R), phi = (360 * R) / s;
      return {
        q: [`A sector of radius $${s}$ cm and angle $${n(phi, 2)}^\\circ$ is rolled into a cone. How high, in cm, is the cone?`, `半径 $${s}$ cm、中心角 $${n(phi, 2)}^\\circ$ の扇形を丸めて円錐を作ります。円錐の高さは何 cm ですか。`],
        a: { type: 'num', v, unit: ['cm', 'cm'] },
        hint: ['First find the radius of the base from the arc, then use the right triangle with the slant length.', 'まず弧の長さから底面の半径を求め、次に母線を斜辺とする直角三角形を使います。'],
        sol: [[`The base has radius $${s}\\cdot ${n(phi, 2)}/360 = ${n(R, 2)}$ cm.`, `底面の半径は $${s}\\cdot ${n(phi, 2)}/360 = ${n(R, 2)}$ cm です。`], [`The height is $\\sqrt{${s}^2 - ${R}^2} = ${f3(v)}$ cm.`, `高さは $\\sqrt{${s}^2 - ${R}^2} = ${f3(v)}$ cm です。`]],
        set: { kind: 1, s: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const A = r.int(2, 9), g = r.int(0, 1);
        const cs = [
          { q: [`On the tangent surface of a curve with constant curvature $\\kappa = ${A}$, a pen is held at the fixed distance $v$ from the curve along the tangents. By what factor $\\sqrt E$ is the line it draws longer than the curve? Answer as a function of $v$.`, `曲率が一定で $\\kappa = ${A}$ の曲線の接線曲面の上で、接線に沿って曲線から一定の距離 $v$ のところにペンを置きます。ペンの描く線は、曲線の何倍の長さになりますか。$\\sqrt E$ を $v$ の関数で答えてください。`], v: `sqrt(1+${A * A}*v^2)`, vars: ['v'], lhs: ['$\\sqrt E =$', '$\\sqrt E =$'],
            sol: [['With $dv = 0$ the length element is $ds = \\sqrt{1 + \\kappa^2v^2}\\,du$.', '$dv = 0$ なので、線素は $ds = \\sqrt{1 + \\kappa^2v^2}\\,du$ です。'], [`For $\\kappa = ${A}$ the factor is $\\sqrt{1 + ${A * A}v^2}$. Torsion does not appear, so the factor is the same when the sheet lies flat.`, `$\\kappa = ${A}$ なら倍率は $\\sqrt{1 + ${A * A}v^2}$ です。捩率は現れないので、平らに広げても倍率は同じです。`]] },
          { q: [`On the tangent surface of a curve with curvature $\\kappa = ${A}$, find the area element $\\sqrt{EG - F^2}$ at distance $v > 0$ along the tangent.`, `曲率 $\\kappa = ${A}$ の曲線の接線曲面で、接線に沿った距離 $v > 0$ での面積要素 $\\sqrt{EG - F^2}$ を求めてください。`], v: `${A}*v`, vars: ['v'], lhs: ['$\\sqrt{EG-F^2} =$', '$\\sqrt{EG-F^2} =$'],
            sol: [[`Read off $E = 1 + ${A * A}v^2$, $F = 1$, $G = 1$.`, `$E = 1 + ${A * A}v^2$、$F = 1$、$G = 1$ と読み取れます。`], [`So $EG - F^2 = ${A * A}v^2$ and the area element is $${A}v$. It vanishes at $v = 0$, where the surface has its sharp edge.`, `したがって $EG - F^2 = ${A * A}v^2$ で、面積要素は $${A}v$ です。曲面の鋭い縁である $v = 0$ で $0$ になります。`]] }][g];
        return { q: cs.q, a: { type: 'expr', v: cs.v, vars: cs.vars, lhs: cs.lhs }, hint: ['Use $ds^2 = (1+\\kappa^2v^2)\\,du^2 + 2\\,du\\,dv + dv^2$.', '$ds^2 = (1+\\kappa^2v^2)\\,du^2 + 2\\,du\\,dv + dv^2$ を使います。'], sol: cs.sol, set: { kind: 2 } };
      }
      if (form === 1) {
        const s = r.int(4, 12), R = r.int(1, Math.floor((s - 1) / 2)), v = 2 * s * Math.sin((PI * R) / s);
        return {
          q: [`A cone has slant length $${s}$ and base radius $${R}$. A string is looped once round it from a point on the base circle back to the same point and pulled tight, staying on the surface. How long is it?`, `円錐の母線の長さは $${s}$、底面の半径は $${R}$ です。底面の円周上の 1 点から円錐を一周して同じ点へ戻るひもを、面から離さずにぴんと張ります。ひもの長さはいくつですか。`],
          a: { type: 'num', v },
          hint: ['Cut the cone along the line through the point and lay it flat. The two copies of the point are joined by a straight line.', 'その点を通る母線で円錐を切り開いて平らにします。点は 2 か所に現れ、ひもはそれらを結ぶ直線になります。'],
          sol: [[`The flat sector has angle $\\Phi = 360^\\circ\\cdot ${R}/${s} = ${n((360 * R) / s, 2)}^\\circ$, which is less than $180^\\circ$, so the straight line stays inside it.`, `平らな扇形の中心角は $\\Phi = 360^\\circ\\cdot ${R}/${s} = ${n((360 * R) / s, 2)}^\\circ$ です。$180^\\circ$ より小さいので、直線は扇形の中に収まります。`], [`The chord is $2\\cdot ${s}\\sin(\\Phi/2) = ${f4(v)}$, shorter than the base circle, $${f4(2 * PI * R)}$.`, `弦の長さは $2\\cdot ${s}\\sin(\\Phi/2) = ${f4(v)}$ で、底面の円周 $${f4(2 * PI * R)}$ より短くなります。`]],
          set: { kind: 1, s: 1 },
        };
      }
      const cases = [
        [['\\alpha=(\\cos u,\\sin u,0)', '\\delta=(0,0,1)'], 0, ['a cylinder', '円柱']],
        [['\\alpha=(0,0,u)', '\\delta=(\\cos u,\\sin u,0)'], 1, ['a helicoid', '常螺旋面']],
        [['\\alpha=(0,0,0)', '\\delta=(\\cos u,\\sin u,1)'], 0, ['a cone', '円錐']],
        [['\\alpha=(\\cos u,\\sin u,0)', '\\delta=(-\\sin u,\\cos u,1)'], 1, ['a hyperboloid of one sheet', '一葉双曲面']],
        [['\\alpha=(\\cos u,\\sin u,u)', '\\delta=(-\\sin u,\\cos u,1)'], 0, ['the tangent surface of a helix', 'らせんの接線曲面']],
        [['\\alpha=(u,0,0)', '\\delta=(0,1,u)'], 1, ['the saddle $z = xy$', '鞍形の面 $z = xy$']]];
      const [[al, de], det, nm] = r.pick(cases), ask = r.int(0, 1), m = r.pick([1, 2, 3]);
      const de2 = m === 1 ? de : de.replace('=', `=${m}\\,`), v = det * m * m;
      return ask ? {
        q: [`Compute $\\det(\\alpha^\\prime, \\delta, \\delta^\\prime)$ for the ruled surface with $${al}$ and $${de2}$. Give its absolute value.`, `$${al}$、$${de2}$ で与えられる線織面について、$\\det(\\alpha^\\prime, \\delta, \\delta^\\prime)$ の絶対値を求めてください。`],
        a: { type: 'int', v }, hint: ['Differentiate both with respect to $u$ and expand the $3\\times3$ determinant.', '両方を $u$ で微分し、$3\\times3$ の行列式を展開します。'],
        sol: [[`The surface is ${nm[0]}. Differentiating $\\alpha$ and $\\delta$ and expanding gives an absolute value of $${v}$.`, `この曲面は${nm[1]}です。$\\alpha$ と $\\delta$ を微分して展開すると、絶対値は $${v}$ になります。`], v ? ['It is not zero, so the tangent plane turns along each ruling and the surface is not developable.', '$0$ ではないので、接平面は母線に沿って回り、この曲面は可展面ではありません。'] : ['It is zero, so the tangent plane is constant along each ruling and the surface is developable.', '$0$ なので、接平面は母線に沿って一定で、この曲面は可展面です。']],
      } : {
        q: [`Is the ruled surface $X = \\alpha(u) + v\\,\\delta(u)$ with $${al}$ and $${de2}$ developable?`, `$${al}$、$${de2}$ で与えられる線織面 $X = \\alpha(u) + v\\,\\delta(u)$ は可展面ですか。`],
        a: { type: 'choice', opts: [['Yes', 'はい'], ['No', 'いいえ']], v: v ? 1 : 0, fixed: true }, hint: ['Test whether $\\det(\\alpha^\\prime, \\delta, \\delta^\\prime)$ vanishes.', '$\\det(\\alpha^\\prime, \\delta, \\delta^\\prime)$ が $0$ になるかどうかを調べます。'],
        sol: [[`The determinant $\\det(\\alpha^\\prime, \\delta, \\delta^\\prime)$ has absolute value $${v}$.`, `行列式 $\\det(\\alpha^\\prime, \\delta, \\delta^\\prime)$ の絶対値は $${v}$ です。`], [`The surface is ${nm[0]}, and it is ${v ? 'not ' : ''}developable.`, `この曲面は${nm[1]}で、${v ? '可展面ではありません。' : '可展面です。'}`]],
      };
    },
  ];

  /* ---------------- 3. the saddle roof ---------------- */
  const HS = [0.25, 0.4, 0.5, 0.75, 0.8, 1, 1.2];
  Q['rs-saddle'] = [
    (r) => {
      const form = r.int(0, 2), h = r.pick(HS);
      if (form === 0) {
        const x = r.pick([-0.8, -0.6, -0.5, -0.4, 0.2, 0.4, 0.5, 0.6, 0.8]), y = r.pick([-0.9, -0.5, 0.3, 0.5, 0.7, 1]), v = h * x * y;
        return {
          q: [`How high is the roof $z = ${h}\\,xy$ at the point $x = ${x}$, $y = ${y}$?`, `屋根 $z = ${h}\\,xy$ の、点 $x = ${x}$、$y = ${y}$ での高さはいくつですか。`],
          a: { type: 'num', v, tol: 0.0006 }, hint: ['Multiply the three numbers and mind the sign.', '3 つの数を掛けます。符号に注意してください。'],
          sol: [[`$z = ${h}\\cdot(${x})\\cdot(${y}) = ${f4(v)}$.`, `$z = ${h}\\cdot(${x})\\cdot(${y}) = ${f4(v)}$ です。`], [`With $x = ${x}$ fixed the height is $${f4(h * x)}\\,y$, proportional to $y$, so this beam is straight.`, `$x = ${x}$ を固定すると高さは $${f4(h * x)}\\,y$ で、$y$ に比例するので、この梁はまっすぐです。`]],
          set: { h, x0: x, y },
        };
      }
      if (form === 1) {
        const x = r.pick([-1, -0.5, 0, 0.5, 1]), v = 1 / h + h * x * x;
        return {
          q: [`On the roof $z = ${h}\\,xy$, how far from its middle has the tangent plane of the beam $x = ${x}$ turned by $45^\\circ$?`, `屋根 $z = ${h}\\,xy$ の梁 $x = ${x}$ で、接平面が $45^\\circ$ 回るのは梁の中央からどれだけ離れた点ですか。`],
          a: { type: 'num', v }, hint: ['That distance is $p = 1/h + hx_0^2$.', 'その距離は $p = 1/h + hx_0^2$ です。'],
          sol: [['The plane has turned by $45^\\circ$ where $\\tan\\varphi = s/p = 1$, that is, at $s = p$.', '接平面が $45^\\circ$ 回るのは $\\tan\\varphi = s/p = 1$、つまり $s = p$ の点です。'], [`Here $p = 1/${h} + ${h}\\cdot ${n(x * x, 2)} = ${f4(v)}$.`, `ここでは $p = 1/${h} + ${h}\\cdot ${n(x * x, 2)} = ${f4(v)}$ です。`]],
          set: { h, x0: x },
        };
      }
      const cut = r.pick([['x = c', 0], ['y = c', 0], ['z = c', 1], ['x = y', 2], ['x = -y', 2]]), c = r.pick(['0.2', '0.5', '-0.3']);
      const eq = cut[0].replace(' c', ' ' + c), o = [['A straight line', '直線'], ['A hyperbola', '双曲線'], ['A parabola', '放物線'], ['An ellipse', '楕円']];
      return {
        q: [`The roof $z = ${h}\\,xy$ is cut by the plane $${eq}$. What curve appears?`, `屋根 $z = ${h}\\,xy$ を平面 $${eq}$ で切ると、どんな曲線が現れますか。`],
        a: { type: 'choice', opts: [o[cut[1]], ...o.filter((_, i) => i !== cut[1])], v: 0 },
        hint: ['Put the equation of the plane into $z = hxy$.', '平面の式を $z = hxy$ に代入します。'],
        sol: [[[`One variable is constant, so $z$ is proportional to the other: a straight beam.`, `1 つの変数が一定なので、$z$ はもう一方に比例します。つまりまっすぐな梁です。`], [`$xy$ is constant and not zero, which is a hyperbola.`, `$xy$ が $0$ でない定数になるので、双曲線です。`], [`Along this diagonal $xy = \\pm x^2$, so $z$ is quadratic: a parabola.`, `この対角線に沿って $xy = \\pm x^2$ なので、$z$ は 2 次式になり、放物線です。`]][cut[1]], ['Lines, hyperbolas and parabolas all lie on this one surface, which gives it the name hyperbolic paraboloid.', '直線、双曲線、放物線がすべてこの 1 つの曲面の上にあります。双曲放物面という名前もここから来ています。']],
        set: { h },
      };
    },
    (r) => {
      const form = r.int(0, 1), h = r.pick(HS), x = r.pick([-0.9, -0.6, -0.3, 0, 0.3, 0.5, 0.8]), y = r.pick([-0.8, -0.5, 0.25, 0.4, 0.6, 0.9, 1]);
      const p = 1 / h + h * x * x, s = y * Math.hypot(1, h * x);
      if (form === 0) {
        const v = Math.abs(deg(Math.atan(s / p)));
        return {
          q: [`On the roof $z = ${h}\\,xy$, through what angle, in degrees, does the tangent plane turn between the middle of the beam $x = ${x}$ and its point $y = ${y}$?`, `屋根 $z = ${h}\\,xy$ の梁 $x = ${x}$ で、梁の中央から $y = ${y}$ の点までに接平面は何度回りますか。`],
          a: { type: 'num', v, unit: ['°', '°'], tol: 0.06 },
          hint: ['The distance along the beam is $s = y\\sqrt{1 + h^2x_0^2}$, not $y$ itself.', '梁に沿った距離は $y$ そのものではなく $s = y\\sqrt{1 + h^2x_0^2}$ です。'],
          sol: [[`The twist length is $p = 1/${h} + ${h}\\cdot ${n(x * x, 4)} = ${f4(p)}$.`, `ねじれの長さは $p = 1/${h} + ${h}\\cdot ${n(x * x, 4)} = ${f4(p)}$ です。`], [`Along the sloping beam the point is $|s| = ${f4(Math.abs(s))}$ from the middle.`, `傾いた梁に沿って、この点は中央から $|s| = ${f4(Math.abs(s))}$ 離れています。`], [`So the angle is $\\arctan(${f4(Math.abs(s))}/${f4(p)}) = ${n(v, 2)}^\\circ$.`, `したがって角は $\\arctan(${f4(Math.abs(s))}/${f4(p)}) = ${n(v, 2)}^\\circ$ です。`]],
          set: { h, x0: x, y },
        };
      }
      const v = -(h * h) / (1 + h * h * (x * x + y * y)) ** 2;
      return {
        q: [`What is the Gaussian curvature of the roof $z = ${h}\\,xy$ at $(x, y) = (${x}, ${y})$?`, `屋根 $z = ${h}\\,xy$ の $(x, y) = (${x}, ${y})$ でのガウス曲率はいくつですか。`],
        a: { type: 'num', v }, hint: ['Use $K = -h^2/(1 + h^2(x^2+y^2))^2$.', '$K = -h^2/(1 + h^2(x^2+y^2))^2$ を使います。'],
        sol: [[`Here $x^2 + y^2 = ${f4(x * x + y * y)}$ and $1 + h^2(x^2+y^2) = ${f4(1 + h * h * (x * x + y * y))}$.`, `$x^2 + y^2 = ${f4(x * x + y * y)}$、$1 + h^2(x^2+y^2) = ${f4(1 + h * h * (x * x + y * y))}$ です。`], [`So $K = -${f4(h * h)}/${f4((1 + h * h * (x * x + y * y)) ** 2)} = ${f4(v)}$.`, `したがって $K = -${f4(h * h)}/${f4((1 + h * h * (x * x + y * y)) ** 2)} = ${f4(v)}$ です。`], ['It is negative at every point: the roof bends up one way and down the other.', 'どの点でも負です。屋根は一方へは上に、もう一方へは下に曲がっています。']],
        set: { h, x0: x, y },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const p = r.int(2, 9);
        return {
          q: [`A ruling has twist length $p = ${p}$. Write the Gaussian curvature at distance $s$ from its middle as a function of $s$.`, `ある母線のねじれの長さは $p = ${p}$ です。中央から距離 $s$ の点でのガウス曲率を $s$ の関数で書いてください。`],
          a: { type: 'expr', v: `-${p * p}/(${p * p}+s^2)^2`, vars: ['s'], dom: { s: [0, 6] }, lhs: ['$K(s) =$', '$K(s) =$'] },
          hint: ['On a ruling $K = -(d\\varphi/ds)^2$, where $\\varphi$ is the angle of the tangent plane.', '母線の上では、接平面の角を $\\varphi$ として $K = -(d\\varphi/ds)^2$ です。'],
          sol: [[`From $\\tan\\varphi = s/${p}$ follows $\\dfrac{d\\varphi}{ds} = \\dfrac{${p}}{${p * p} + s^2}$.`, `$\\tan\\varphi = s/${p}$ から $\\dfrac{d\\varphi}{ds} = \\dfrac{${p}}{${p * p} + s^2}$ です。`], [`The curvature is minus its square, $K = -\\dfrac{${p * p}}{(${p * p}+s^2)^2}$. The faster the plane turns, the more the surface is curved.`, `曲率はその 2 乗に負の符号をつけた $K = -\\dfrac{${p * p}}{(${p * p}+s^2)^2}$ です。接平面が速く回るほど、曲面は強く曲がっています。`]],
        };
      }
      if (form === 1) {
        const h = r.pick(HS), t = r.pick([10, 15, 20, 25, 30]), y = Math.tan(rad(t)) / h;
        return {
          q: [`Take the beam $x = 0$ on the roof $z = ${h}\\,xy$. At which $y > 0$ has the tangent plane turned by $${t}^\\circ$ from the middle?`, `屋根 $z = ${h}\\,xy$ の梁 $x = 0$ で、接平面が中央から $${t}^\\circ$ 回っているのは、$y > 0$ のどの点ですか。`],
          a: { type: 'num', v: y },
          hint: ['This beam is level, so $s = y$, and $p = 1/h$.', 'この梁は水平なので $s = y$、また $p = 1/h$ です。'],
          sol: [[`For $x_0 = 0$ the twist length is $p = 1/${h} = ${f4(1 / h)}$ and $s = y$.`, `$x_0 = 0$ ではねじれの長さは $p = 1/${h} = ${f4(1 / h)}$、$s = y$ です。`], [`So $y = p\\tan ${t}^\\circ = ${f4(y)}$.${y > 1 ? ' That is beyond the edge of the roof in the figure, on the same line carried further.' : ''}`, `したがって $y = p\\tan ${t}^\\circ = ${f4(y)}$ です。${y > 1 ? '図の屋根の端より先、同じ直線を延ばしたところにあります。' : ''}`]],
          set: y <= 1 ? { h, x0: 0, y: Math.round(y * 20) / 20 } : { h, x0: 0 },
        };
      }
      if (form === 2) {
        const p = r.pick([2, 3, 4, 5]), k = r.pick([2, 3, 4, 9]), s = p * Math.sqrt(Math.sqrt(k) - 1);
        return {
          q: [`Along a ruling with $p = ${p}$, at what distance from its middle has the size of $K$ dropped to $\\tfrac1{${k}}$ of its greatest value?`, `$p = ${p}$ の母線に沿って、$K$ の大きさが最大値の $\\tfrac1{${k}}$ になるのは、中央からどれだけ離れた点ですか。`],
          a: { type: 'num', v: s },
          hint: ['The greatest value is $1/p^2$, at $s = 0$. Set the ratio $(p^2/(p^2+s^2))^2$ equal to the given fraction.', '最大値は $s = 0$ での $1/p^2$ です。比 $(p^2/(p^2+s^2))^2$ を与えられた値と等しいとおきます。'],
          sol: [[`The ratio to the greatest value is $\\bigl(${p * p}/(${p * p}+s^2)\\bigr)^2 = 1/${k}$.`, `最大値に対する比は $\\bigl(${p * p}/(${p * p}+s^2)\\bigr)^2 = 1/${k}$ です。`], [`So $s^2 = ${p * p}(\\sqrt{${k}} - 1) = ${f4(s * s)}$ and $s = ${f4(s)}$.`, `したがって $s^2 = ${p * p}(\\sqrt{${k}} - 1) = ${f4(s * s)}$、$s = ${f4(s)}$ です。`]],
        };
      }
      const p = r.int(2, 8), R = r.int(1, 12), h = 1, v = (2 * Math.atan(R / p) * 180) / PI;
      return {
        q: [`A straight beam $${2 * R}$ m long lies in a ruled roof with its middle at the point where the tangent plane turns fastest, and $p = ${p}$ m. Through how many degrees does the tangent plane turn from one end of the beam to the other?`, `長さ $${2 * R}$ m のまっすぐな梁が線織面の屋根の中にあり、その中央は接平面が最も速く回る点です。$p = ${p}$ m とすると、梁の一方の端からもう一方の端までに接平面は何度回りますか。`],
        a: { type: 'num', v, unit: ['°', '°'], tol: 0.06 },
        hint: ['Each half contributes $\\arctan(s/p)$.', '半分ずつが $\\arctan(s/p)$ だけ回ります。'],
        sol: [[`Each half of the beam, $${R}$ m long, turns the plane by $\\arctan(${R}/${p}) = ${n(v / 2, 2)}^\\circ$.`, `梁の半分、長さ $${R}$ m ごとに、接平面は $\\arctan(${R}/${p}) = ${n(v / 2, 2)}^\\circ$ 回ります。`], [`Together that is $${n(v, 2)}^\\circ$. Boards nailed across the beam have to follow this turn.`, `合わせて $${n(v, 2)}^\\circ$ です。梁に打ちつける板は、この回転に合わせなければなりません。`]],
      };
    },
  ];
})();
