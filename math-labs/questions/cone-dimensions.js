'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, frac } = P.util;
  const PI = Math.PI, rad = (d) => d * PI / 180, deg = (x) => x * 180 / PI;
  // a multiple of pi written exactly, c a number with at most two decimals
  const pim = (c) => { const k = Number(c.toFixed(4)); return k === 1 ? '\\pi' : `${n(k)}\\pi`; };
  // right triangles (r, h, l) that the first experiment's sliders can show
  const TRI = [[3, 4, 5], [4, 3, 5], [1.5, 2, 2.5], [2, 1.5, 2.5], [2.5, 6, 6.5], [1.75, 6, 6.25], [4, 7.5, 8.5], [1.5, 3.6, 3.9], [2, 4.8, 5.2], [3, 7.2, 7.8], [2.4, 3.2, 4], [1.2, 1.6, 2], [2.8, 4.5, 5.3], [3.6, 7.7, 8.5], [2, 2.1, 2.9]];
  const INT = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25], [12, 5, 13], [8, 6, 10], [15, 8, 17], [20, 21, 29]];

  /* ---------------- 1. the cone and its net ---------------- */
  Q['cone-net'] = [
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const [a, b, c] = r.pick(TRI);
        return {
          q: [`A cone has base radius $r = ${a}$ and perpendicular height $h = ${b}$. What is its slant height $l$?`, `底面の半径が $r = ${a}$、垂直な高さが $h = ${b}$ の円錐があります。母線の長さ $l$ はいくつですか。`],
          a: { type: 'num', v: Math.hypot(a, b), tol: 0.005 },
          hint: ['The radius, the height and the slant height are the sides of a right triangle inside the cone.', '半径、高さ、母線は、円錐の中の直角三角形の三辺です。'],
          sol: [[`The slant height is the hypotenuse: $l = \\sqrt{r^2 + h^2} = \\sqrt{${n(a * a)} + ${n(b * b)}} = \\sqrt{${n(a * a + b * b)}}$.`, `母線は斜辺なので、$l = \\sqrt{r^2 + h^2} = \\sqrt{${n(a * a)} + ${n(b * b)}} = \\sqrt{${n(a * a + b * b)}}$ です。`], [`So $l = ${n(c)}$, longer than the height $${b}$, as a hypotenuse must be.`, `したがって $l = ${n(c)}$ です。斜辺なので、高さ $${b}$ より長くなります。`]],
          set: { r: a, h: b, u: 0 },
        };
      }
      if (form === 1) {
        const a = r.int(2, 9), l = a + r.int(1, 8);
        return {
          q: [`A cone has base radius $${a}$ and slant height $${l}$. What is the area of its curved surface? (You may type a multiple of pi, such as 12pi.)`, `底面の半径が $${a}$、母線の長さが $${l}$ の円錐の側面積はいくつですか。（12pi のように $\\pi$ の倍数で入力できます。）`],
          a: { type: 'num', v: PI * a * l, show: pim(a * l) },
          hint: ['The curved surface unrolls into a sector whose area is $\\pi r l$.', '側面を開くと扇形になり、その面積は $\\pi r l$ です。'],
          sol: [[`$A = \\pi r l = \\pi \\cdot ${a} \\cdot ${l} = ${pim(a * l)} \\approx ${n(PI * a * l, 2)}$.`, `$A = \\pi r l = \\pi \\cdot ${a} \\cdot ${l} = ${pim(a * l)} \\approx ${n(PI * a * l, 2)}$ です。`], ['This is the curved surface only. The base would add $\\pi r^2$.', 'これは側面だけの面積です。底面を含めるなら $\\pi r^2$ を加えます。']],
        };
      }
      if (form === 2) {
        const a = r.int(2, 6), b = 3 * r.int(1, 5);
        return {
          q: [`A cone has base radius $${a}$ and perpendicular height $${b}$. What is its volume? (A multiple of pi is fine.)`, `底面の半径が $${a}$、垂直な高さが $${b}$ の円錐の体積はいくつですか。（$\\pi$ の倍数で答えて構いません。）`],
          a: { type: 'num', v: PI * a * a * b / 3, show: pim(a * a * b / 3) },
          hint: ['One third of the cylinder with the same base and height.', '底面と高さが同じ円柱の三分の一です。'],
          sol: [[`$V = \\tfrac13 \\pi r^2 h = \\tfrac13 \\pi \\cdot ${a * a} \\cdot ${b} = ${pim(a * a * b / 3)} \\approx ${n(PI * a * a * b / 3, 2)}$.`, `$V = \\tfrac13 \\pi r^2 h = \\tfrac13 \\pi \\cdot ${a * a} \\cdot ${b} = ${pim(a * a * b / 3)} \\approx ${n(PI * a * a * b / 3, 2)}$ です。`], [`The enclosing cylinder holds $${pim(a * a * b)}$, exactly three times as much.`, `この円錐を包む円柱の体積は $${pim(a * a * b)}$ で、ちょうど三倍です。`]],
        };
      }
      const k = r.int(0, 2);
      const what = [['the volume', '体積'], ['the area of the curved surface', '側面積'], ['the radius of the sector that the curved surface unrolls into', '側面を開いた扇形の半径']][k];
      return {
        q: [`Which length of a cone, besides its base radius, do you need in order to find ${what[0]}?`, `円錐の${what[1]}を求めるには、底面の半径のほかにどの長さが必要ですか。`],
        a: { type: 'choice', v: k === 0 ? 0 : 1, fixed: true, opts: [['The perpendicular height $h$', '垂直な高さ $h$'], ['The slant height $l$', '母線の長さ $l$'], ['The circumference of the base', '底面の円周'], ['Either height: they are equal', 'どちらの高さでもよい（等しいから）']] },
        hint: ['The slant height is measured along the surface. The perpendicular height is measured along the axis.', '母線の長さは面に沿って測ります。垂直な高さは軸に沿って測ります。'],
        sol: [k === 0 ? ['The volume is $\\tfrac13 \\pi r^2 h$: it is built from slices stacked along the axis, so it uses the perpendicular height.', '体積は $\\tfrac13 \\pi r^2 h$ です。軸に沿って重ねた切り口からできているので、垂直な高さを使います。'] : k === 1 ? ['The curved area is $\\pi r l$: it is measured on the surface, so it uses the slant height.', '側面積は $\\pi r l$ です。面の上で測る量なので、母線の長さを使います。'] : ['Every point of the rim is at distance $l$ from the apex along the surface, so the sector has radius $l$.', '縁のどの点も、面に沿って頂点から距離 $l$ にあるので、扇形の半径は $l$ です。'], ['The two are never equal: $l = \\sqrt{r^2 + h^2} > h$.', '二つが等しくなることはありません。$l = \\sqrt{r^2 + h^2} > h$ です。']],
      };
    },
    (r) => {
      const form = r.int(0, 5);
      if (form === 5) {
        const [a, b] = r.pick(TRI), ang = deg(Math.atan2(a, b)), base = r.chance(0.5);
        return {
          q: base ? [`A cone has base radius $${a}$ and height $${b}$. What angle does its slant side make with the base, in degrees?`, `底面の半径が $${a}$、高さが $${b}$ の円錐があります。母線が底面となす角は何度ですか。`] : [`A cone has base radius $${a}$ and height $${b}$. What is the half-angle at its apex (between the axis and the slant side), in degrees?`, `底面の半径が $${a}$、高さが $${b}$ の円錐があります。頂点の半頂角（軸と母線のなす角）は何度ですか。`],
          a: { type: 'num', v: base ? 90 - ang : ang, tol: 0.1, unit: ['°', '°'] },
          hint: ['Use the right triangle with legs $r$ and $h$: the tangent of the half-angle is $r/h$.', '二辺が $r$、$h$ の直角三角形を使います。半頂角の正接は $r/h$ です。'],
          sol: [[`In the right triangle inside the cone, the angle at the apex has $\\tan = r/h = ${n(a)}/${n(b)} = ${n(a / b, 4)}$, so it is $${n(ang, 2)}^\\circ$.`, `円錐の中の直角三角形で、頂点の角は $\\tan = r/h = ${n(a)}/${n(b)} = ${n(a / b, 4)}$ なので、$${n(ang, 2)}^\\circ$ です。`], base ? [`The angle at the rim is the other acute angle: $90^\\circ - ${n(ang, 2)}^\\circ = ${n(90 - ang, 2)}^\\circ$.`, `底面の縁での角はもう一方の鋭角で、$90^\\circ - ${n(ang, 2)}^\\circ = ${n(90 - ang, 2)}^\\circ$ です。`] : [`The slant side makes $${n(90 - ang, 2)}^\\circ$ with the base, the other acute angle of the triangle.`, `母線が底面となす角は、三角形のもう一方の鋭角 $${n(90 - ang, 2)}^\\circ$ です。`], ['Raising the apex with the base fixed makes the cone sharper: the half-angle falls and the base angle rises.', '底面を変えずに頂点を上げると円錐は鋭くなります。半頂角は小さく、底面との角は大きくなります。']],
          set: { r: a, h: b, u: 0 },
        };
      }
      if (form === 0) {
        const [a, b, c] = r.pick(TRI);
        return {
          q: [`The curved surface of a cone with radius $${a}$ and height $${b}$ is cut along a slant line and laid flat. What is the angle of the sector, in degrees?`, `半径 $${a}$、高さ $${b}$ の円錐の側面を母線に沿って切り、平らに広げます。扇形の中心角は何度ですか。`],
          a: { type: 'num', v: 360 * a / c, tol: 0.05, unit: ['°', '°'] },
          hint: ['The arc of the sector is the circumference of the base, and its radius is the slant height.', '扇形の弧は底面の円周で、半径は母線の長さです。'],
          sol: [[`Slant height: $l = \\sqrt{${n(a * a)} + ${n(b * b)}} = ${n(c)}$.`, `母線の長さは $l = \\sqrt{${n(a * a)} + ${n(b * b)}} = ${n(c)}$ です。`], [`The arc $2\\pi r$ is the fraction $r/l$ of the full circle $2\\pi l$, so $\\theta = 360^\\circ \\cdot ${n(a)}/${n(c)} = ${n(360 * a / c, 2)}^\\circ$.`, `弧 $2\\pi r$ は円周全体 $2\\pi l$ の $r/l$ にあたるので、$\\theta = 360^\\circ \\cdot ${n(a)}/${n(c)} = ${n(360 * a / c, 2)}^\\circ$ です。`], ['A taller cone with the same base has a longer slant height and a narrower sector.', '底面が同じなら、背の高い円錐ほど母線が長く、扇形は細くなります。']],
          set: { r: a, h: b, u: 1 },
        };
      }
      if (form === 1) {
        const l = r.pick([4, 5, 6, 8, 10, 12]), th = r.pick([90, 120, 180, 216, 240, 270, 288]);
        return {
          q: [`A sector of radius $${l}$ and angle $${th}^\\circ$ is rolled up, its two straight edges joined, to make a cone. What is the base radius of the cone?`, `半径 $${l}$、中心角 $${th}^\\circ$ の扇形を丸め、二本のまっすぐな辺をつないで円錐を作ります。底面の半径はいくつですか。`],
          a: { type: 'num', v: l * th / 360, tol: 0.005 },
          hint: ['The arc of the sector becomes the circumference of the base.', '扇形の弧が底面の円周になります。'],
          sol: [[`Arc length: $\\tfrac{${th}}{360} \\cdot 2\\pi \\cdot ${l} = ${pim(2 * l * th / 360)}$.`, `弧の長さは $\\tfrac{${th}}{360} \\cdot 2\\pi \\cdot ${l} = ${pim(2 * l * th / 360)}$ です。`], [`Set this equal to $2\\pi r$: $r = ${l} \\cdot \\tfrac{${th}}{360} = ${n(l * th / 360)}$.`, `これが $2\\pi r$ に等しいので、$r = ${l} \\cdot \\tfrac{${th}}{360} = ${n(l * th / 360)}$ です。`], [`The sector's radius $${l}$ becomes the slant height, not the height.`, `扇形の半径 $${l}$ は、高さではなく母線の長さになります。`]],
        };
      }
      if (form === 2) {
        const [a, b, c] = r.pick(INT.filter((t) => t[0] <= 12));
        const A = PI * a * (a + c);
        return {
          q: [`A solid cone has base radius $${a}$ and perpendicular height $${b}$. What is its total surface area, base included? (A multiple of pi is fine.)`, `底面の半径が $${a}$、垂直な高さが $${b}$ の中身の詰まった円錐があります。底面を含めた表面積はいくつですか。（$\\pi$ の倍数で答えて構いません。）`],
          a: { type: 'num', v: A, show: pim(a * (a + c)) },
          hint: ['Find the slant height first: the curved area needs it.', 'まず母線の長さを求めます。側面積に必要です。'],
          sol: [[`$l = \\sqrt{${a * a} + ${b * b}} = ${c}$.`, `$l = \\sqrt{${a * a} + ${b * b}} = ${c}$ です。`], [`Curved surface: $\\pi r l = ${pim(a * c)}$. Base: $\\pi r^2 = ${pim(a * a)}$.`, `側面積は $\\pi r l = ${pim(a * c)}$、底面積は $\\pi r^2 = ${pim(a * a)}$ です。`], [`Total: $${pim(a * (a + c))} \\approx ${n(A, 2)}$. In the net this is the sector plus the circle that touches its arc.`, `合計は $${pim(a * (a + c))} \\approx ${n(A, 2)}$ です。展開図では、扇形と、その弧に接する円を合わせた面積です。`]],
        };
      }
      if (form === 3) {
        const [a, b, c] = r.pick(TRI), byVol = r.chance(0.5);
        const given = byVol ? PI * a * a * b / 3 : PI * a * c;
        return {
          q: byVol ? [`A cone of base radius $${a}$ has volume $${n(given, 2)}$. What is its perpendicular height?`, `底面の半径が $${a}$ の円錐の体積が $${n(given, 2)}$ です。垂直な高さはいくつですか。`] : [`A cone of base radius $${a}$ has a curved surface of area $${n(given, 2)}$. What is its perpendicular height?`, `底面の半径が $${a}$ の円錐の側面積が $${n(given, 2)}$ です。垂直な高さはいくつですか。`],
          a: { type: 'num', v: b, tol: 0.02 },
          hint: byVol ? ['Solve $V = \\tfrac13 \\pi r^2 h$ for $h$.', '$V = \\tfrac13 \\pi r^2 h$ を $h$ について解きます。'] : ['The area gives the slant height. Then use Pythagoras to get the height.', '面積から母線の長さがわかります。次に三平方の定理で高さを求めます。'],
          sol: byVol ? [[`$h = \\dfrac{3V}{\\pi r^2} = \\dfrac{3 \\cdot ${n(given, 2)}}{\\pi \\cdot ${n(a * a)}} = ${n(b, 2)}$.`, `$h = \\dfrac{3V}{\\pi r^2} = \\dfrac{3 \\cdot ${n(given, 2)}}{\\pi \\cdot ${n(a * a)}} = ${n(b, 2)}$ です。`], ['The volume is proportional to the height, so this inverse problem is a single division.', '体積は高さに比例するので、この逆問題は割り算一つで済みます。']]
            : [[`$l = \\dfrac{A}{\\pi r} = \\dfrac{${n(given, 2)}}{\\pi \\cdot ${a}} = ${n(c, 2)}$.`, `$l = \\dfrac{A}{\\pi r} = \\dfrac{${n(given, 2)}}{\\pi \\cdot ${a}} = ${n(c, 2)}$ です。`], [`$h = \\sqrt{l^2 - r^2} = \\sqrt{${n(c * c)} - ${n(a * a)}} = ${n(b, 2)}$.`, `$h = \\sqrt{l^2 - r^2} = \\sqrt{${n(c * c)} - ${n(a * a)}} = ${n(b, 2)}$ です。`], ['The curved area knows only the slant height; the height comes out of the right triangle.', '側面積が直接教えてくれるのは母線の長さだけです。高さは直角三角形から求めます。']],
          set: { r: a, h: b, u: 0 },
        };
      }
      const [a, b, c] = r.pick(INT.filter((t) => t[2] <= 17)), th = 360 * a / c;
      return {
        q: [`A sector of radius $${c}$ and angle $${n(th, 2)}^\\circ$ is rolled into a cone. How tall is the cone (perpendicular height)?`, `半径 $${c}$、中心角 $${n(th, 2)}^\\circ$ の扇形を丸めて円錐を作ります。円錐の垂直な高さはいくつですか。`],
        a: { type: 'num', v: b, tol: 0.03 },
        hint: ['First the base radius from the arc, then the height from the right triangle with hypotenuse the sector radius.', 'まず弧から底面の半径を求め、次に扇形の半径を斜辺とする直角三角形から高さを求めます。'],
        sol: [[`Base radius: $r = ${c} \\cdot \\tfrac{${n(th, 2)}}{360} = ${a}$.`, `底面の半径は $r = ${c} \\cdot \\tfrac{${n(th, 2)}}{360} = ${a}$ です。`], [`The slant height is the sector radius $${c}$, so $h = \\sqrt{${c * c} - ${a * a}} = ${b}$.`, `母線の長さは扇形の半径 $${c}$ なので、$h = \\sqrt{${c * c} - ${a * a}} = ${b}$ です。`], ['A wider sector makes a broader, shorter cone from the same slant height.', '同じ母線なら、扇形が広いほど、円錐は広く低くなります。']],
      };
    },
    (r) => {
      const form = r.int(0, 7);
      if (form === 6) {
        const [a, b, c] = r.pick(INT);
        return {
          q: [`For a certain cone the slant height and the height satisfy $l + h = ${c + b}$ and $l - h = ${c - b}$. What is its base radius?`, `ある円錐で、母線の長さと高さが $l + h = ${c + b}$、$l - h = ${c - b}$ を満たします。底面の半径はいくつですか。`],
          a: { type: 'num', v: a, tol: 0.005 },
          hint: ['$r^2 = l^2 - h^2$ is a difference of two squares.', '$r^2 = l^2 - h^2$ は二乗の差です。'],
          sol: [['$r^2 = l^2 - h^2 = (l + h)(l - h)$.', '$r^2 = l^2 - h^2 = (l + h)(l - h)$ です。'], [`So $r^2 = ${c + b} \\cdot ${c - b} = ${a * a}$ and $r = ${a}$.`, `したがって $r^2 = ${c + b} \\cdot ${c - b} = ${a * a}$、$r = ${a}$ です。`], [`There was no need to find them separately, though $l = ${c}$ and $h = ${b}$ follow at once.`, `$l$ と $h$ を別々に求める必要はありませんでしたが、$l = ${c}$、$h = ${b}$ もすぐにわかります。`]],
        };
      }
      if (form === 7) {
        const a = r.int(2, 9);
        return {
          q: [`For a very tall cone of base radius $${a}$, the slant height is only a little more than the height: $l - h \\approx \\dfrac{c}{h}$ for large $h$. Find the constant $c$.`, `底面の半径が $${a}$ のとても背の高い円錐では、母線は高さよりわずかに長いだけで、$h$ が大きいとき $l - h \\approx \\dfrac{c}{h}$ となります。定数 $c$ を求めてください。`],
          a: { type: 'num', v: a * a / 2, tol: 0.005 },
          hint: ['Multiply $l - h$ by $\\dfrac{l + h}{l + h}$.', '$l - h$ に $\\dfrac{l + h}{l + h}$ を掛けます。'],
          sol: [[`$l - h = \\dfrac{l^2 - h^2}{l + h} = \\dfrac{${a * a}}{l + h}$.`, `$l - h = \\dfrac{l^2 - h^2}{l + h} = \\dfrac{${a * a}}{l + h}$ です。`], [`For large $h$, $l \\approx h$, so $l + h \\approx 2h$ and $l - h \\approx \\dfrac{${a * a}}{2h}$: $c = ${n(a * a / 2)}$.`, `$h$ が大きいと $l \\approx h$ なので $l + h \\approx 2h$、したがって $l - h \\approx \\dfrac{${a * a}}{2h}$ で、$c = ${n(a * a / 2)}$ です。`], [`At $h = ${10 * a}$ the true difference is $${n(Math.hypot(a, 10 * a) - 10 * a, 4)}$ and the estimate is $${n(a / 20, 4)}$.`, `$h = ${10 * a}$ では、実際の差は $${n(Math.hypot(a, 10 * a) - 10 * a, 4)}$、近似値は $${n(a / 20, 4)}$ です。`]],
        };
      }
      if (form === 0) {
        const a = r.int(2, 6);
        return {
          q: [`Keep the base radius at $${a}$ and let the height $h$ vary. Write the angle $\\theta$ of the unrolled sector, in degrees, as a function of $h$.`, `底面の半径を $${a}$ に保ち、高さ $h$ を変えます。側面を開いた扇形の中心角 $\\theta$（度）を $h$ の式で表してください。`],
          a: { type: 'expr', v: `${360 * a}/sqrt(${a * a}+h^2)`, vars: ['h'], dom: { h: [0.5, 8] }, lhs: ['$\\theta =$', '$\\theta =$'] },
          hint: ['$\\theta = 360 \\cdot r / l$ with $l = \\sqrt{r^2 + h^2}$.', '$\\theta = 360 \\cdot r / l$、$l = \\sqrt{r^2 + h^2}$ です。'],
          sol: [[`$l = \\sqrt{${a * a} + h^2}$, so $\\theta = 360 \\cdot \\dfrac{${a}}{\\sqrt{${a * a} + h^2}}$ degrees.`, `$l = \\sqrt{${a * a} + h^2}$ なので、$\\theta = 360 \\cdot \\dfrac{${a}}{\\sqrt{${a * a} + h^2}}$ 度です。`], ['As $h \\to 0$ the angle tends to $360^\\circ$: a flat cone is the whole disc. As $h \\to \\infty$ it tends to $0$.', '$h \\to 0$ で角は $360^\\circ$ に近づきます。平たい円錐は円板そのものです。$h \\to \\infty$ では $0$ に近づきます。']],
        };
      }
      if (form === 1) {
        const a = r.int(2, 6), which = r.int(0, 1);
        return {
          q: which ? [`With the base radius fixed at $${a}$, the curved area is $A(h) = \\pi \\cdot ${a} \\cdot \\sqrt{${a * a} + h^2}$. Find $\\dfrac{dA}{dh}$.`, `底面の半径を $${a}$ に固定すると、側面積は $A(h) = \\pi \\cdot ${a} \\cdot \\sqrt{${a * a} + h^2}$ です。$\\dfrac{dA}{dh}$ を求めてください。`] : [`With the base radius fixed at $${a}$, the slant height is $l(h) = \\sqrt{${a * a} + h^2}$. Find $\\dfrac{dl}{dh}$.`, `底面の半径を $${a}$ に固定すると、母線の長さは $l(h) = \\sqrt{${a * a} + h^2}$ です。$\\dfrac{dl}{dh}$ を求めてください。`],
          a: { type: 'expr', v: which ? `${a}*pi*h/sqrt(${a * a}+h^2)` : `h/sqrt(${a * a}+h^2)`, vars: ['h'], dom: { h: [0.5, 8] }, lhs: which ? ['$dA/dh =$', '$dA/dh =$'] : ['$dl/dh =$', '$dl/dh =$'] },
          hint: ['Chain rule on the square root.', '平方根に合成関数の微分を使います。'],
          sol: [[`$\\dfrac{d}{dh}\\sqrt{${a * a} + h^2} = \\dfrac{2h}{2\\sqrt{${a * a} + h^2}} = \\dfrac{h}{\\sqrt{${a * a} + h^2}} = \\dfrac hl$.`, `$\\dfrac{d}{dh}\\sqrt{${a * a} + h^2} = \\dfrac{2h}{2\\sqrt{${a * a} + h^2}} = \\dfrac{h}{\\sqrt{${a * a} + h^2}} = \\dfrac hl$ です。`], which ? [`Multiply by $\\pi \\cdot ${a}$: $\\dfrac{dA}{dh} = \\dfrac{${a}\\pi h}{\\sqrt{${a * a} + h^2}}$.`, `$\\pi \\cdot ${a}$ を掛けて、$\\dfrac{dA}{dh} = \\dfrac{${a}\\pi h}{\\sqrt{${a * a} + h^2}}$ です。`] : ['This is $h/l = \\cos$ of the half-angle at the apex: always less than $1$, so the slant height grows more slowly than the height.', 'これは $h/l$、つまり半頂角の余弦です。いつも $1$ より小さいので、母線は高さよりゆっくり伸びます。'], ['For a tall cone the ratio $h/l$ is close to $1$: raising the apex then lengthens the side almost as much.', '背の高い円錐では $h/l$ は $1$ に近く、頂点を上げると母線もほぼ同じだけ伸びます。']],
        };
      }
      if (form === 2) {
        const R = r.int(2, 12), k = r.int(0, 2);
        const v = [2 * PI * R ** 3 / (9 * Math.sqrt(3)), R / Math.sqrt(3), R * Math.sqrt(2 / 3)][k];
        const ask = [['the largest volume such a cone can have', 'この円錐の体積の最大値'], ['the height of the cone of largest volume', '体積が最大の円錐の高さ'], ['the base radius of the cone of largest volume', '体積が最大の円錐の底面の半径']][k];
        return {
          q: [`A sector is cut from a paper disc of radius $${R}$ and rolled into a cone, so the slant height is $${R}$. Find ${ask[0]}.`, `半径 $${R}$ の紙の円板から扇形を切り取り、丸めて円錐を作ります。母線の長さは $${R}$ です。${ask[1]}を求めてください。`],
          a: { type: 'num', v, show: [`\\dfrac{2\\pi \\cdot ${R}^3}{9\\sqrt3}`, `\\dfrac{${R}}{\\sqrt3}`, `${R}\\sqrt{\\tfrac23}`][k] },
          hint: ['Write $V = \\tfrac13 \\pi (l^2 - h^2) h$ with $l$ fixed and maximise over $h$.', '$l$ を固定して $V = \\tfrac13 \\pi (l^2 - h^2) h$ と書き、$h$ について最大化します。'],
          sol: [[`With $l = ${R}$: $V(h) = \\tfrac13 \\pi (${R * R} - h^2) h$, and $V'(h) = \\tfrac13 \\pi (${R * R} - 3h^2) = 0$ at $h = ${R}/\\sqrt3 \\approx ${n(R / Math.sqrt(3), 3)}$.`, `$l = ${R}$ として $V(h) = \\tfrac13 \\pi (${R * R} - h^2) h$、$V'(h) = \\tfrac13 \\pi (${R * R} - 3h^2) = 0$ より $h = ${R}/\\sqrt3 \\approx ${n(R / Math.sqrt(3), 3)}$ です。`], [`Then $r^2 = ${R * R} - h^2 = \\tfrac23 \\cdot ${R * R}$, so $r \\approx ${n(R * Math.sqrt(2 / 3), 3)}$ and $V = \\dfrac{2\\pi \\cdot ${R}^3}{9\\sqrt3} \\approx ${n(2 * PI * R ** 3 / (9 * Math.sqrt(3)), 2)}$.`, `このとき $r^2 = ${R * R} - h^2 = \\tfrac23 \\cdot ${R * R}$ なので $r \\approx ${n(R * Math.sqrt(2 / 3), 3)}$、$V = \\dfrac{2\\pi \\cdot ${R}^3}{9\\sqrt3} \\approx ${n(2 * PI * R ** 3 / (9 * Math.sqrt(3)), 2)}$ です。`], ['The sector to cut has angle $360^\\circ \\sqrt{2/3} \\approx 293.9^\\circ$, whatever the size of the disc.', '切り取る扇形の中心角は、円板の大きさによらず $360^\\circ \\sqrt{2/3} \\approx 293.9^\\circ$ です。']],
        };
      }
      if (form === 3) {
        const a = r.int(2, 9), k = r.pick([2, 3, 4]);
        const name = { 2: ['a semicircle', '半円'], 3: ['a third of a disc ($120^\\circ$)', '円の三分の一（$120^\\circ$）'], 4: ['a quarter of a disc ($90^\\circ$)', '円の四分の一（$90^\\circ$）'] }[k];
        return {
          q: [`The curved surface of a cone with base radius $${a}$ unrolls into exactly ${name[0]}. How tall is the cone?`, `底面の半径が $${a}$ の円錐の側面を開くと、ちょうど${name[1]}になります。この円錐の高さはいくつですか。`],
          a: { type: 'num', v: a * Math.sqrt(k * k - 1), show: `${a}\\sqrt{${k * k - 1}}` },
          hint: ['The fraction of the disc is $r/l$.', '円に対する割合は $r/l$ です。'],
          sol: [[`The sector is $1/${k}$ of the disc, so $r/l = 1/${k}$ and $l = ${k * a}$.`, `扇形は円の $1/${k}$ なので $r/l = 1/${k}$、したがって $l = ${k * a}$ です。`], [`$h = \\sqrt{l^2 - r^2} = \\sqrt{${k * k * a * a} - ${a * a}} = ${a}\\sqrt{${k * k - 1}} \\approx ${n(a * Math.sqrt(k * k - 1), 3)}$.`, `$h = \\sqrt{l^2 - r^2} = \\sqrt{${k * k * a * a} - ${a * a}} = ${a}\\sqrt{${k * k - 1}} \\approx ${n(a * Math.sqrt(k * k - 1), 3)}$ です。`], [`The half-angle at the apex has sine $1/${k}$: ${k === 2 ? 'exactly $30^\\circ$' : `about $${n(deg(Math.asin(1 / k)), 1)}^\\circ$`}.`, `頂点の半頂角の正弦は $1/${k}$ で、${k === 2 ? 'ちょうど $30^\\circ$' : `およそ $${n(deg(Math.asin(1 / k)), 1)}^\\circ$`} です。`]],
        };
      }
      if (form === 4) {
        return {
          q: ['A cone has slant height $l$ and perpendicular height $h$. Write its volume in terms of $l$ and $h$ only.', '円錐の母線の長さを $l$、垂直な高さを $h$ とします。体積を $l$ と $h$ だけで表してください。'],
          a: { type: 'expr', v: 'pi*(l^2-h^2)*h/3', vars: ['l', 'h'], dom: { l: [2.2, 3.5], h: [0.4, 2] }, lhs: ['$V =$', '$V =$'] },
          hint: ['Eliminate $r$ with $r^2 = l^2 - h^2$.', '$r^2 = l^2 - h^2$ を使って $r$ を消去します。'],
          sol: [['From the right triangle, $r^2 = l^2 - h^2$.', '直角三角形から $r^2 = l^2 - h^2$ です。'], ['So $V = \\tfrac13 \\pi r^2 h = \\tfrac13 \\pi (l^2 - h^2) h$.', 'したがって $V = \\tfrac13 \\pi r^2 h = \\tfrac13 \\pi (l^2 - h^2) h$ です。'], ['This is the form to differentiate when the slant height is fixed, as for a cone rolled from a sector of a given disc.', '決まった円板の扇形から丸めた円錐のように、母線の長さが一定のときに微分するのはこの形です。']],
        };
      }
      const R = r.int(2, 9), k = r.int(0, 1);
      return {
        q: k ? [`A cone is inscribed in a sphere of radius $${R}$ (apex and base circle on the sphere). What is the largest volume it can have?`, `半径 $${R}$ の球に円錐が内接しています（頂点と底面の円周が球面上にあります）。体積の最大値はいくつですか。`] : [`A cone is inscribed in a sphere of radius $${R}$ (apex and base circle on the sphere). What height gives it the largest volume?`, `半径 $${R}$ の球に円錐が内接しています（頂点と底面の円周が球面上にあります）。体積が最大になる高さはいくつですか。`],
        a: { type: 'num', v: k ? 32 * PI * R ** 3 / 81 : 4 * R / 3, show: k ? `\\dfrac{32\\pi \\cdot ${R}^3}{81}` : frac(4 * R, 3, true) },
        hint: ['A cone of height $h$ in a sphere of radius $R$ has $r^2 = h(2R - h)$.', '半径 $R$ の球に内接する高さ $h$ の円錐では $r^2 = h(2R - h)$ です。'],
        sol: [[`The base is at distance $h - ${R}$ from the centre, so $r^2 = ${R * R} - (h - ${R})^2 = h(${2 * R} - h)$.`, `底面は中心から $h - ${R}$ の距離にあるので、$r^2 = ${R * R} - (h - ${R})^2 = h(${2 * R} - h)$ です。`], [`$V = \\tfrac13 \\pi h^2 (${2 * R} - h)$, and $V' = \\tfrac13 \\pi h (${4 * R} - 3h) = 0$ at $h = ${frac(4 * R, 3)} \\approx ${n(4 * R / 3, 3)}$.`, `$V = \\tfrac13 \\pi h^2 (${2 * R} - h)$ で、$V' = \\tfrac13 \\pi h (${4 * R} - 3h) = 0$ より $h = ${frac(4 * R, 3)} \\approx ${n(4 * R / 3, 3)}$ です。`], [`The volume there is $\\dfrac{32\\pi \\cdot ${R}^3}{81} \\approx ${n(32 * PI * R ** 3 / 81, 2)}$, which is $\\tfrac{8}{27}$ of the sphere.`, `そのときの体積は $\\dfrac{32\\pi \\cdot ${R}^3}{81} \\approx ${n(32 * PI * R ** 3 / 81, 2)}$ で、球の $\\tfrac{8}{27}$ です。`]],
      };
    },
  ];

  /* ---------------- 2. why one third ---------------- */
  const R2 = 3, H2 = 6;
  Q['cone-third'] = [
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const c = 3 * r.int(4, 40), unit = r.pick([['millilitres', 'ミリリットル'], ['litres', 'リットル'], ['cubic centimetres', '立方センチメートル']]);
        return {
          q: [`A cylinder holds $${c}$ ${unit[0]}. How much does a cone with the same base and the same height hold?`, `ある円柱の容量は $${c}$ ${unit[1]}です。底面と高さが同じ円錐の容量はいくつですか。`],
          a: { type: 'num', v: c / 3, tol: 0.01 },
          hint: ['Three cones fill the cylinder.', '円錐三杯で円柱がいっぱいになります。'],
          sol: [[`The cone holds one third: $${c}/3 = ${c / 3}$ ${unit[0]}.`, `円錐は三分の一なので、$${c}/3 = ${c / 3}$ ${unit[1]}です。`], ['In the experiment, each funnel-full raises the level by one third of the height.', '実験では、漏斗一杯ごとに水位が高さの三分の一ずつ上がります。']],
          set: { mode: 0, pour: 1 },
        };
      }
      if (form === 1) {
        const z = r.pick([1.2, 1.5, 2, 2.4, 3, 3.6, 4, 4.5, 4.8]);
        return {
          q: [`The cone of the experiment has base radius $3$ and height $6$. What is the radius of its horizontal slice at height $z = ${z}$ above the base?`, `実験の円錐は底面の半径が $3$、高さが $6$ です。底面から高さ $z = ${z}$ の水平な切り口の半径はいくつですか。`],
          a: { type: 'num', v: R2 * (1 - z / H2), tol: 0.005 },
          hint: ['Similar triangles: the radius shrinks in proportion to the distance from the apex.', '相似な三角形です。半径は頂点からの距離に比例して小さくなります。'],
          sol: [[`The slice is $6 - ${z} = ${n(6 - z)}$ below the apex, which is $${n((6 - z) / 6, 3)}$ of the full height.`, `切り口は頂点から $6 - ${z} = ${n(6 - z)}$ 下にあり、これは全体の高さの $${n((6 - z) / 6, 3)}$ 倍です。`], [`So its radius is $3 \\cdot ${n((6 - z) / 6, 3)} = ${n(R2 * (1 - z / H2), 3)}$.`, `したがって半径は $3 \\cdot ${n((6 - z) / 6, 3)} = ${n(R2 * (1 - z / H2), 3)}$ です。`], ['Its area is the square of that factor times the base area, which is where the $\\tfrac13$ will come from.', '面積は、その倍率の二乗に底面積を掛けたものです。ここから $\\tfrac13$ が出てきます。']],
          set: { mode: 1, z },
        };
      }
      if (form === 2) {
        const k = r.pick([2, 3, 4, 5, 10]), what = r.int(0, 1), up = r.chance(0.5);
        const f = what ? k ** 3 : k ** 2;
        return {
          q: [`A cone is ${up ? 'enlarged' : 'shrunk'} so that every length becomes ${up ? `$${k}$ times` : `$\\tfrac{1}{${k}}$ of`} what it was. By what factor is its ${what ? 'volume' : 'surface area'} ${up ? 'multiplied' : 'divided'}?`, `円錐を、すべての長さが${up ? `$${k}$ 倍` : `$\\tfrac{1}{${k}}$ 倍`}になるように${up ? '拡大' : '縮小'}します。${what ? '体積' : '表面積'}は何${up ? '倍になりますか' : '分の一になりますか（分母を答えてください）'}。`],
          a: { type: 'int', v: f },
          hint: ['Lengths scale by $k$, areas by $k^2$, volumes by $k^3$.', '長さは $k$ 倍、面積は $k^2$ 倍、体積は $k^3$ 倍になります。'],
          sol: [[what ? `Volume is a product of three lengths, so the factor is $${k}^3 = ${f}$.` : `Area is a product of two lengths, so the factor is $${k}^2 = ${f}$.`, what ? `体積は三つの長さの積なので、倍率は $${k}^3 = ${f}$ です。` : `面積は二つの長さの積なので、倍率は $${k}^2 = ${f}$ です。`], ['This holds for any shape, not only cones: it is what similarity means.', 'これは円錐に限らず、どんな形でも成り立ちます。相似とはこういうことです。']],
        };
      }
      const p = r.pick([1, 2]), H = r.pick([6, 9, 12, 15, 18, 24, 30]);
      return {
        q: [`A cylinder of height $${H}$ cm is filled from a cone with the same base and height. After ${p === 1 ? 'one cone' : 'two cones'} of water, how deep is the water in the cylinder, in cm?`, `高さ $${H}$ cm の円柱に、底面と高さが同じ円錐で水を注ぎます。円錐 ${p} 杯分を注いだとき、円柱の水深は何 cm ですか。`],
        a: { type: 'num', v: H * p / 3, tol: 0.01, unit: ['cm', 'cm'] },
        hint: ['Each cone is one third of the cylinder, and the cylinder has the same cross-section at every height.', '円錐一杯は円柱の三分の一で、円柱の断面はどの高さでも同じです。'],
        sol: [[`${p} cone${p > 1 ? 's' : ''} fill${p > 1 ? '' : 's'} $\\tfrac{${p}}{3}$ of the cylinder, so the depth is $\\tfrac{${p}}{3} \\cdot ${H} = ${H * p / 3}$ cm.`, `円錐 ${p} 杯で円柱の $\\tfrac{${p}}{3}$ が満たされるので、水深は $\\tfrac{${p}}{3} \\cdot ${H} = ${H * p / 3}$ cm です。`], ['In a cylinder, equal volumes always raise the level equally. In the cone they do not.', '円柱では、同じ体積ならいつも同じだけ水位が上がります。円錐ではそうなりません。']],
        set: { mode: 0, pour: p },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const fig = r.chance(0.5);
        if (fig) {
          const z = r.pick([1.2, 2, 2.4, 3, 3.6, 4, 4.8]), rt = R2 * (1 - z / H2), V = PI * z * (9 + 3 * rt + rt * rt) / 3;
          return {
            q: [`The cone of the experiment (radius $3$, height $6$) is cut parallel to its base at height $${z}$. What is the volume of the frustum below the cut? Give two decimals.`, `実験の円錐（半径 $3$、高さ $6$）を、高さ $${z}$ で底面に平行に切ります。切り口より下の円錐台の体積はいくつですか。小数第二位まで答えてください。`],
            a: { type: 'num', v: V, tol: 0.02 },
            hint: ['Find the top radius by similar triangles, then use $\\tfrac13 \\pi z (R^2 + Rr + r^2)$.', '相似な三角形から上面の半径を求め、$\\tfrac13 \\pi z (R^2 + Rr + r^2)$ を使います。'],
            sol: [[`Top radius: $r = 3(1 - ${z}/6) = ${n(rt, 3)}$.`, `上面の半径は $r = 3(1 - ${z}/6) = ${n(rt, 3)}$ です。`], [`$V = \\tfrac13 \\pi \\cdot ${z} \\cdot (9 + ${n(3 * rt, 3)} + ${n(rt * rt, 3)}) = ${n(V, 2)}$.`, `$V = \\tfrac13 \\pi \\cdot ${z} \\cdot (9 + ${n(3 * rt, 3)} + ${n(rt * rt, 3)}) = ${n(V, 2)}$ です。`], [`Check: the whole cone is $18\\pi = ${n(18 * PI, 2)}$ and the piece cut off is $(${n(1 - z / 6, 3)})^3$ of it, $${n(18 * PI * (1 - z / 6) ** 3, 2)}$. The two add up.`, `確かめ：円錐全体は $18\\pi = ${n(18 * PI, 2)}$ で、切り取った部分はその $(${n(1 - z / 6, 3)})^3$ 倍の $${n(18 * PI * (1 - z / 6) ** 3, 2)}$ です。二つを足すと全体になります。`]],
            set: { mode: 2, z },
          };
        }
        const b = r.int(1, 5), a = b + r.int(1, 5), hh = 3 * r.int(1, 4), c = hh * (a * a + a * b + b * b) / 3;
        return {
          q: [`A bucket is a frustum with radii $${a}$ at the top and $${b}$ at the bottom, and depth $${hh}$. What is its volume? (A multiple of pi is fine.)`, `バケツは円錐台の形で、上の半径が $${a}$、底の半径が $${b}$、深さが $${hh}$ です。体積はいくつですか。（$\\pi$ の倍数で答えて構いません。）`],
          a: { type: 'num', v: PI * c, show: pim(c) },
          hint: ['$V = \\tfrac13 \\pi h (R^2 + Rr + r^2)$.', '$V = \\tfrac13 \\pi h (R^2 + Rr + r^2)$ です。'],
          sol: [[`$R^2 + Rr + r^2 = ${a * a} + ${a * b} + ${b * b} = ${a * a + a * b + b * b}$.`, `$R^2 + Rr + r^2 = ${a * a} + ${a * b} + ${b * b} = ${a * a + a * b + b * b}$ です。`], [`$V = \\tfrac13 \\pi \\cdot ${hh} \\cdot ${a * a + a * b + b * b} = ${pim(c)} \\approx ${n(PI * c, 2)}$.`, `$V = \\tfrac13 \\pi \\cdot ${hh} \\cdot ${a * a + a * b + b * b} = ${pim(c)} \\approx ${n(PI * c, 2)}$ です。`], [`Averaging the two end areas would give $${pim(hh * (a * a + b * b) / 2)}$, which is too much.`, `上下の面積を平均して高さを掛けると $${pim(hh * (a * a + b * b) / 2)}$ になり、大きすぎます。`]],
        };
      }
      if (form === 1) {
        const nn = r.int(2, 6), out = r.chance(0.6), num = out ? (nn + 1) * (2 * nn + 1) : (nn - 1) * (2 * nn - 1), V = 54 * PI * num / (6 * nn * nn);
        return {
          q: [`The cone of radius $3$ and height $6$ is replaced by $${nn}$ discs of equal thickness, each ${out ? 'as wide as the cone is at the bottom of its slab (so the stack sticks out)' : 'as wide as the cone is at the top of its slab (so the stack fits inside)'}. What is the total volume of the discs? Give two decimals.`, `半径 $3$、高さ $6$ の円錐を、同じ厚さの円板 $${nn}$ 枚で置き換えます。各円板の半径は、${out ? 'その板の下端での円錐の半径（積み重ねは外にはみ出します）' : 'その板の上端での円錐の半径（積み重ねは内側に収まります）'}とします。円板の体積の合計はいくつですか。小数第二位まで答えてください。`],
          a: { type: 'num', v: V, tol: 0.02 },
          hint: [`The radii are $3 \\cdot \\tfrac{j}{${nn}}$ for $j = ${out ? 1 : 0}, \\dots, ${out ? nn : nn - 1}$, and $1^2 + \\dots + m^2 = \\tfrac{m(m+1)(2m+1)}{6}$.`, `半径は $3 \\cdot \\tfrac{j}{${nn}}$（$j = ${out ? 1 : 0}, \\dots, ${out ? nn : nn - 1}$）で、$1^2 + \\dots + m^2 = \\tfrac{m(m+1)(2m+1)}{6}$ です。`],
          sol: [[`Each disc has thickness $6/${nn}$ and radius $3j/${nn}$, so volume $\\pi \\cdot \\tfrac{9 j^2}{${nn * nn}} \\cdot \\tfrac{6}{${nn}}$.`, `各円板は厚さ $6/${nn}$、半径 $3j/${nn}$ なので、体積は $\\pi \\cdot \\tfrac{9 j^2}{${nn * nn}} \\cdot \\tfrac{6}{${nn}}$ です。`], [`The sum of $j^2$ is $${out ? nn * (nn + 1) * (2 * nn + 1) / 6 : (nn - 1) * nn * (2 * nn - 1) / 6}$, so the total is $\\tfrac{54\\pi}{${nn ** 3}} \\cdot ${out ? nn * (nn + 1) * (2 * nn + 1) / 6 : (nn - 1) * nn * (2 * nn - 1) / 6} = ${n(V, 2)}$.`, `$j^2$ の和は $${out ? nn * (nn + 1) * (2 * nn + 1) / 6 : (nn - 1) * nn * (2 * nn - 1) / 6}$ なので、合計は $\\tfrac{54\\pi}{${nn ** 3}} \\cdot ${out ? nn * (nn + 1) * (2 * nn + 1) / 6 : (nn - 1) * nn * (2 * nn - 1) / 6} = ${n(V, 2)}$ です。`], [`The true volume is $18\\pi = ${n(18 * PI, 2)}$: this stack is ${out ? 'too big' : 'too small'} by $${n(Math.abs(V - 18 * PI), 2)}$.`, `正しい体積は $18\\pi = ${n(18 * PI, 2)}$ で、この積み重ねは $${n(Math.abs(V - 18 * PI), 2)}$ だけ${out ? '大きすぎます' : '小さすぎます'}。`]],
          set: { mode: 1, n: nn },
        };
      }
      if (form === 2) {
        const [p, q] = r.pick([[1, 8], [1, 27], [8, 27], [1, 64], [27, 64], [1, 2], [1, 4]]), d = H2 * Math.cbrt(p / q);
        return {
          q: [`The funnel of the experiment is a cone of depth $6$, apex down. How deep is the water in it when $\\tfrac{${p}}{${q}}$ of a full funnel is left? Give two decimals.`, `実験の漏斗は深さ $6$ の円錐で、頂点が下です。満杯の $\\tfrac{${p}}{${q}}$ の水が残っているとき、水深はいくつですか。小数第二位まで答えてください。`],
          a: { type: 'num', v: d, tol: 0.01 },
          hint: ['The water is a cone similar to the funnel, so its volume goes as the cube of its depth.', '水は漏斗と相似な円錐なので、体積は深さの三乗に比例します。'],
          sol: [[`If the depth is $d$, the water is the funnel scaled by $d/6$, with volume $(d/6)^3$ of the whole.`, `水深を $d$ とすると、水は漏斗を $d/6$ 倍にした形で、体積は全体の $(d/6)^3$ 倍です。`], [`$(d/6)^3 = \\tfrac{${p}}{${q}}$ gives $d = 6 \\sqrt[3]{${p}/${q}} = ${n(d, 3)}$.`, `$(d/6)^3 = \\tfrac{${p}}{${q}}$ より $d = 6 \\sqrt[3]{${p}/${q}} = ${n(d, 3)}$ です。`], ['The depth falls slowly while the wide top empties and quickly at the end.', '広い上の部分が減っている間は水深がゆっくり下がり、終わり近くで急に下がります。']],
          set: { mode: 0, pour: Math.round((1 - p / q) * 100) / 100 },
        };
      }
      const z = r.pick([1.5, 2, 3, 4, 4.5]), k = 1 - z / H2, what = r.int(0, 1);
      return {
        q: what ? [`The cone of radius $3$ and height $6$ is cut parallel to the base at height $${z}$. What fraction of its curved surface area lies on the piece cut off (the small cone)?`, `半径 $3$、高さ $6$ の円錐を、高さ $${z}$ で底面に平行に切ります。側面積のうち、切り取った小さい円錐にあるのは全体のどれだけですか。`] : [`The cone of radius $3$ and height $6$ is cut parallel to the base at height $${z}$. What is the volume of the piece cut off (the small cone)? Give two decimals.`, `半径 $3$、高さ $6$ の円錐を、高さ $${z}$ で底面に平行に切ります。切り取った小さい円錐の体積はいくつですか。小数第二位まで答えてください。`],
        a: what ? { type: 'num', v: k * k, tol: 0.003 } : { type: 'num', v: 18 * PI * k ** 3, tol: 0.02 },
        hint: ['The small cone is the whole cone scaled by $k = 1 - z/h$.', '小さい円錐は、全体を $k = 1 - z/h$ 倍にしたものです。'],
        sol: [[`$k = 1 - ${z}/6 = ${n(k, 3)}$.`, `$k = 1 - ${z}/6 = ${n(k, 3)}$ です。`], what ? [`Areas scale by $k^2 = ${n(k * k, 4)}$, so that fraction of the curved surface is on the small cone.`, `面積は $k^2 = ${n(k * k, 4)}$ 倍になるので、側面積のうちその割合が小さい円錐にあります。`] : [`Volumes scale by $k^3 = ${n(k ** 3, 4)}$, so the small cone holds $18\\pi \\cdot ${n(k ** 3, 4)} = ${n(18 * PI * k ** 3, 2)}$.`, `体積は $k^3 = ${n(k ** 3, 4)}$ 倍になるので、小さい円錐の体積は $18\\pi \\cdot ${n(k ** 3, 4)} = ${n(18 * PI * k ** 3, 2)}$ です。`], [`The frustum keeps the rest: $${n(1 - (what ? k * k : k ** 3), 4)}$ of the ${what ? 'curved area' : 'volume'}.`, `残りは円錐台にあります。${what ? '側面積' : '体積'}の $${n(1 - (what ? k * k : k ** 3), 4)}$ です。`]],
        set: { mode: 2, z },
      };
    },
    (r) => {
      const form = r.int(0, 5);
      if (form === 0) {
        const a = r.int(2, 6), b = r.int(3, 9);
        return {
          q: [`A cone has base radius $${a}$ and height $${b}$. Write the area $A(z)$ of its horizontal slice at height $z$ above the base.`, `底面の半径が $${a}$、高さが $${b}$ の円錐があります。底面から高さ $z$ の水平な切り口の面積 $A(z)$ を式で表してください。`],
          a: { type: 'expr', v: `pi*${a * a}*(1-z/${b})^2`, vars: ['z'], dom: { z: [0.2, b - 0.4] }, lhs: ['$A(z) =$', '$A(z) =$'] },
          hint: ['The radius at height $z$ is $r(1 - z/h)$.', '高さ $z$ での半径は $r(1 - z/h)$ です。'],
          sol: [[`By similar triangles the radius is $${a}(1 - z/${b})$.`, `相似な三角形から、半径は $${a}(1 - z/${b})$ です。`], [`So $A(z) = \\pi \\cdot ${a * a} \\cdot (1 - z/${b})^2$.`, `したがって $A(z) = \\pi \\cdot ${a * a} \\cdot (1 - z/${b})^2$ です。`], [`Integrating from $0$ to $${b}$ gives $\\tfrac13 \\pi \\cdot ${a * a} \\cdot ${b} = ${pim(a * a * b / 3)}$, the volume.`, `$0$ から $${b}$ まで積分すると $\\tfrac13 \\pi \\cdot ${a * a} \\cdot ${b} = ${pim(a * a * b / 3)}$ で、これが体積です。`]],
        };
      }
      if (form === 1) {
        const out = r.chance(0.5);
        return {
          q: out ? ['A cone is replaced by $n$ discs of equal thickness, each as wide as the cone at the bottom of its slab. Write the total volume of the discs as a multiple of $\\pi r^2 h$: give the factor as a formula in $n$.', '円錐を同じ厚さの円板 $n$ 枚で置き換え、各円板の半径を板の下端での円錐の半径とします。円板の体積の合計は $\\pi r^2 h$ の何倍ですか。$n$ の式で答えてください。'] : ['A cone is replaced by $n$ discs of equal thickness, each as wide as the cone at the top of its slab. Write the total volume of the discs as a multiple of $\\pi r^2 h$: give the factor as a formula in $n$.', '円錐を同じ厚さの円板 $n$ 枚で置き換え、各円板の半径を板の上端での円錐の半径とします。円板の体積の合計は $\\pi r^2 h$ の何倍ですか。$n$ の式で答えてください。'],
          a: { type: 'expr', v: out ? '(n+1)*(2*n+1)/(6*n^2)' : '(n-1)*(2*n-1)/(6*n^2)', vars: ['n'], dom: { n: [1.5, 12] }, lhs: ['$\\dfrac{\\text{sum}}{\\pi r^2 h} =$', '$\\dfrac{\\text{和}}{\\pi r^2 h} =$'] },
          hint: ['Use $1^2 + 2^2 + \\dots + m^2 = \\tfrac{m(m+1)(2m+1)}{6}$.', '$1^2 + 2^2 + \\dots + m^2 = \\tfrac{m(m+1)(2m+1)}{6}$ を使います。'],
          sol: [[`The discs have radii $r j/n$ for $j = ${out ? '1, \\dots, n' : '0, \\dots, n-1'}$ and thickness $h/n$, so the sum is $\\dfrac{\\pi r^2 h}{n^3} \\sum j^2$.`, `円板の半径は $r j/n$（$j = ${out ? '1, \\dots, n' : '0, \\dots, n-1'}$）、厚さは $h/n$ なので、和は $\\dfrac{\\pi r^2 h}{n^3} \\sum j^2$ です。`], out ? ['$\\sum_{j=1}^{n} j^2 = \\tfrac{n(n+1)(2n+1)}{6}$, so the factor is $\\dfrac{(n+1)(2n+1)}{6n^2}$.', '$\\sum_{j=1}^{n} j^2 = \\tfrac{n(n+1)(2n+1)}{6}$ なので、倍率は $\\dfrac{(n+1)(2n+1)}{6n^2}$ です。'] : ['$\\sum_{j=0}^{n-1} j^2 = \\tfrac{(n-1)n(2n-1)}{6}$, so the factor is $\\dfrac{(n-1)(2n-1)}{6n^2}$.', '$\\sum_{j=0}^{n-1} j^2 = \\tfrac{(n-1)n(2n-1)}{6}$ なので、倍率は $\\dfrac{(n-1)(2n-1)}{6n^2}$ です。'], [`Expanding, the factor is $\\tfrac13 ${out ? '+' : '-'} \\tfrac{1}{2n} + \\tfrac{1}{6n^2}$, which tends to $\\tfrac13$: the limit is the cone's volume, and no calculus was needed.`, `展開すると倍率は $\\tfrac13 ${out ? '+' : '-'} \\tfrac{1}{2n} + \\tfrac{1}{6n^2}$ で、$\\tfrac13$ に近づきます。極限が円錐の体積で、積分は使っていません。`]],
        };
      }
      if (form === 2) {
        const H = r.int(4, 20), m = r.pick([2, 3, 4, 5, 8]);
        const z = H * (1 - Math.cbrt(1 / m));
        return {
          q: m === 2 ? [`A cone of height $${H}$ is to be cut parallel to its base into two pieces of equal volume. At what height above the base must the cut be? Give two decimals.`, `高さ $${H}$ の円錐を、底面に平行な平面で、体積の等しい二つに切り分けます。底面からどの高さで切ればよいですか。小数第二位まで答えてください。`] : [`A cone of height $${H}$ is cut parallel to its base so that the top piece has $\\tfrac{1}{${m}}$ of the volume. At what height above the base is the cut? Give two decimals.`, `高さ $${H}$ の円錐を底面に平行に切り、上の部分の体積が全体の $\\tfrac{1}{${m}}$ になるようにします。底面からどの高さで切りますか。小数第二位まで答えてください。`],
          a: { type: 'num', v: z, tol: 0.01 },
          hint: ['The top piece is the cone scaled by $k$, with volume $k^3$ of the whole. Solve for $k$ first.', '上の部分は全体を $k$ 倍にした円錐で、体積は全体の $k^3$ 倍です。まず $k$ を求めます。'],
          sol: [[`$k^3 = \\tfrac{1}{${m}}$, so $k = ${m}^{-1/3} = ${n(Math.cbrt(1 / m), 4)}$.`, `$k^3 = \\tfrac{1}{${m}}$ なので、$k = ${m}^{-1/3} = ${n(Math.cbrt(1 / m), 4)}$ です。`], [`The top piece has height $k \\cdot ${H} = ${n(H * Math.cbrt(1 / m), 3)}$, so the cut is at $z = ${H} - ${n(H * Math.cbrt(1 / m), 3)} = ${n(z, 3)}$.`, `上の部分の高さは $k \\cdot ${H} = ${n(H * Math.cbrt(1 / m), 3)}$ なので、切る高さは $z = ${H} - ${n(H * Math.cbrt(1 / m), 3)} = ${n(z, 3)}$ です。`], [`That is only $${n(100 * z / H, 1)}\\%$ of the way up: most of the volume of a cone is near its base.`, `これは高さの $${n(100 * z / H, 1)}\\%$ の位置にすぎません。円錐の体積の大部分は底面の近くにあります。`]],
        };
      }
      if (form === 3) {
        const [d, hh, s] = r.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [4, 3, 5], [12, 5, 13]]), b = r.int(1, 6), a = b + d, c = hh * (a * a + a * b + b * b) / 3;
        return {
          q: [`A lampshade is a frustum with radii $${a}$ and $${b}$, and its slanted side measures $${s}$. What volume does it enclose? (A multiple of pi is fine.)`, `ランプのかさは円錐台の形で、半径は $${a}$ と $${b}$、斜めの辺の長さは $${s}$ です。囲まれる体積はいくつですか。（$\\pi$ の倍数で答えて構いません。）`],
          a: { type: 'num', v: PI * c, show: pim(c) },
          hint: ['The slanted side, the height and the difference of the radii form a right triangle.', '斜めの辺、高さ、半径の差が直角三角形を作ります。'],
          sol: [[`Height: $h = \\sqrt{${s}^2 - (${a} - ${b})^2} = \\sqrt{${s * s} - ${d * d}} = ${hh}$.`, `高さは $h = \\sqrt{${s}^2 - (${a} - ${b})^2} = \\sqrt{${s * s} - ${d * d}} = ${hh}$ です。`], [`$V = \\tfrac13 \\pi \\cdot ${hh} \\cdot (${a * a} + ${a * b} + ${b * b}) = ${pim(c)} \\approx ${n(PI * c, 2)}$.`, `$V = \\tfrac13 \\pi \\cdot ${hh} \\cdot (${a * a} + ${a * b} + ${b * b}) = ${pim(c)} \\approx ${n(PI * c, 2)}$ です。`], [`Its curved area would be $\\pi (R + r) s = ${pim((a + b) * s)}$: the slanted side is for areas, the height for volumes.`, `側面積なら $\\pi (R + r) s = ${pim((a + b) * s)}$ です。斜めの辺は面積に、高さは体積に使います。`]],
        };
      }
      if (form === 4) {
        const pct = r.pick([20, 10, 5, 2, 1, 0.5]), eps = pct / 100;
        let nn = 1; while (3 / (2 * nn) + 1 / (2 * nn * nn) >= eps) nn++;
        return {
          q: [`A stack of $n$ discs that sticks out of a cone has volume $\\pi r^2 h \\, \\dfrac{(n+1)(2n+1)}{6n^2}$. What is the smallest $n$ for which it exceeds the true volume by less than $${pct}\\%$ of the true volume?`, `円錐の外にはみ出す $n$ 枚の円板の積み重ねの体積は $\\pi r^2 h \\, \\dfrac{(n+1)(2n+1)}{6n^2}$ です。正しい体積との差が、正しい体積の $${pct}\\%$ より小さくなる最小の $n$ はいくつですか。`],
          a: { type: 'int', v: nn },
          hint: ['Divide by $\\tfrac13 \\pi r^2 h$: the relative excess is $\\tfrac{3}{2n} + \\tfrac{1}{2n^2}$.', '$\\tfrac13 \\pi r^2 h$ で割ると、相対的な過剰は $\\tfrac{3}{2n} + \\tfrac{1}{2n^2}$ です。'],
          sol: [['The ratio to the true volume is $\\dfrac{(n+1)(2n+1)}{2n^2} = 1 + \\dfrac{3}{2n} + \\dfrac{1}{2n^2}$.', '正しい体積との比は $\\dfrac{(n+1)(2n+1)}{2n^2} = 1 + \\dfrac{3}{2n} + \\dfrac{1}{2n^2}$ です。'], [`The leading term $\\tfrac{3}{2n} < ${n(eps, 4)}$ needs $n > ${n(1.5 / eps, 1)}$; with the small second term, $n = ${nn - 1}$ gives $${n(100 * (3 / (2 * (nn - 1 || 1)) + 1 / (2 * (nn - 1 || 1) ** 2)), 3)}\\%$ and $n = ${nn}$ gives $${n(100 * (3 / (2 * nn) + 1 / (2 * nn * nn)), 3)}\\%$.`, `主な項について $\\tfrac{3}{2n} < ${n(eps, 4)}$ とすると $n > ${n(1.5 / eps, 1)}$ です。小さい第二項も入れると、$n = ${nn - 1}$ では $${n(100 * (3 / (2 * (nn - 1 || 1)) + 1 / (2 * (nn - 1 || 1) ** 2)), 3)}\\%$、$n = ${nn}$ では $${n(100 * (3 / (2 * nn) + 1 / (2 * nn * nn)), 3)}\\%$ です。`], [`So $n = ${nn}$. Halving the tolerance doubles the number of discs: the error is of order $1/n$.`, `したがって $n = ${nn}$ です。許す誤差を半分にすると、必要な枚数は二倍になります。誤差は $1/n$ の大きさだからです。`]],
          ...(nn <= 60 ? { set: { mode: 1, n: nn } } : {}),
        };
      }
      const a = r.int(2, 6), b = r.int(3, 9);
      return {
        q: [`A conical funnel, apex down, has rim radius $${a}$ and depth $${b}$. Write the volume of water in it as a function of the water's depth $d$.`, `頂点を下にした円錐形の漏斗があり、縁の半径は $${a}$、深さは $${b}$ です。中の水の体積を、水深 $d$ の式で表してください。`],
        a: { type: 'expr', v: `pi*${a * a}*d^3/(3*${b * b})`, vars: ['d'], dom: { d: [0.3, b] }, lhs: ['$V(d) =$', '$V(d) =$'] },
        hint: ['The water surface has radius $r d / h$ by similar triangles.', '相似な三角形から、水面の半径は $r d / h$ です。'],
        sol: [[`The water is a cone of height $d$ and radius $${a} d / ${b}$.`, `水は高さ $d$、半径 $${a} d / ${b}$ の円錐です。`], [`$V(d) = \\tfrac13 \\pi \\left(\\tfrac{${a} d}{${b}}\\right)^2 d = \\dfrac{${a * a} \\pi d^3}{${3 * b * b}}$.`, `$V(d) = \\tfrac13 \\pi \\left(\\tfrac{${a} d}{${b}}\\right)^2 d = \\dfrac{${a * a} \\pi d^3}{${3 * b * b}}$ です。`], [`At $d = ${b}$ this is the full $${pim(a * a * b / 3)}$, and at half depth it is one eighth of that.`, `$d = ${b}$ では満杯の $${pim(a * a * b / 3)}$ になり、深さが半分ならその八分の一です。`]],
      };
    },
  ];

  /* ---------------- 3. shortest paths ---------------- */
  Q['cone-geodesic'] = [
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const al = r.pick([10, 15, 20, 25, 30, 35, 40, 45, 50, 60]);
        return {
          q: [`A cone has half-angle $\\alpha = ${al}^\\circ$ at its apex. What is the angle of its net (the unrolled curved surface), in degrees?`, `頂点の半頂角が $\\alpha = ${al}^\\circ$ の円錐があります。展開図（側面を開いた扇形）の中心角は何度ですか。`],
          a: { type: 'num', v: 360 * Math.sin(rad(al)), tol: 0.1, unit: ['°', '°'] },
          hint: ['The base radius is $l \\sin\\alpha$, and the net has angle $360^\\circ \\cdot r/l$.', '底面の半径は $l \\sin\\alpha$ で、展開図の中心角は $360^\\circ \\cdot r/l$ です。'],
          sol: [[`$r/l = \\sin ${al}^\\circ = ${n(Math.sin(rad(al)), 4)}$.`, `$r/l = \\sin ${al}^\\circ = ${n(Math.sin(rad(al)), 4)}$ です。`], [`$\\theta = 360^\\circ \\cdot ${n(Math.sin(rad(al)), 4)} = ${n(360 * Math.sin(rad(al)), 1)}^\\circ$.`, `$\\theta = 360^\\circ \\cdot ${n(Math.sin(rad(al)), 4)} = ${n(360 * Math.sin(rad(al)), 1)}^\\circ$ です。`], ['A sharper cone has a narrower net.', '鋭い円錐ほど、展開図は狭くなります。']],
          set: { alpha: al, mode: 0 },
        };
      }
      if (form === 1) {
        const al = r.pick([12, 18, 22, 25, 28, 29, 31, 33, 36, 42, 50]), holds = al < 30;
        return {
          q: [`A frictionless lasso is thrown over a cone whose half-angle at the apex is $${al}^\\circ$ and pulled tight. Does it hold?`, `頂点の半頂角が $${al}^\\circ$ の円錐に、摩擦のない投げ縄をかけて引き締めます。縄はかかったままですか。`],
          a: { type: 'choice', v: holds ? 0 : 1, fixed: true, opts: [['Yes, it settles into a loop', 'はい、輪になって落ち着く'], ['No, it slides off over the apex', 'いいえ、頂点を越えて抜ける']] },
          hint: ['The loop is a straight chord on the net. It fits only if the net is narrower than $180^\\circ$.', '輪は展開図の上のまっすぐな弦です。展開図が $180^\\circ$ より狭いときだけ収まります。'],
          sol: [[`The net has angle $360^\\circ \\sin ${al}^\\circ = ${n(360 * Math.sin(rad(al)), 1)}^\\circ$.`, `展開図の中心角は $360^\\circ \\sin ${al}^\\circ = ${n(360 * Math.sin(rad(al)), 1)}^\\circ$ です。`], holds ? ['That is less than $180^\\circ$, so the chord between the two copies of the knot lies on the paper and the lasso holds.', 'これは $180^\\circ$ より小さいので、二つの結び目を結ぶ弦は紙の上にあり、縄はかかります。'] : ['That is more than $180^\\circ$, so the chord passes outside the paper: no loop exists, and the lasso slides off.', 'これは $180^\\circ$ より大きいので、弦は紙の外を通ります。輪は存在せず、縄は抜けます。'], ['The borderline is $\\sin\\alpha = \\tfrac12$, a half-angle of exactly $30^\\circ$.', '境目は $\\sin\\alpha = \\tfrac12$、つまり半頂角がちょうど $30^\\circ$ のときです。']],
          set: { alpha: al, mode: 1 },
        };
      }
      if (form === 2) {
        const [a, l] = r.pick([[1, 4], [1, 3], [2, 5], [1, 6], [3, 8], [2, 3], [3, 4], [1, 2], [5, 12], [3, 10]]), d = r.pick([60, 90, 120, 180]);
        return {
          q: [`On a cone with base radius $${a}$ and slant height $${l}$, two points are $${d}^\\circ$ apart as seen from the axis. By what angle are they apart on the net, in degrees?`, `底面の半径が $${a}$、母線の長さが $${l}$ の円錐の上に二点があり、軸から見て $${d}^\\circ$ 離れています。展開図の上では何度離れていますか。`],
          a: { type: 'num', v: d * a / l, tol: 0.05, unit: ['°', '°'] },
          hint: ['Unrolling shrinks every angle about the axis by the factor $r/l = \\sin\\alpha$.', '開くと、軸まわりの角はどれも $r/l = \\sin\\alpha$ 倍に縮みます。'],
          sol: [[`The full turn of $360^\\circ$ becomes the net angle $360^\\circ \\cdot ${a}/${l}$, so every angle is multiplied by $${frac(a, l)}$.`, `一周 $360^\\circ$ が展開図の中心角 $360^\\circ \\cdot ${a}/${l}$ になるので、どの角も $${frac(a, l)}$ 倍になります。`], [`$${d}^\\circ \\cdot ${frac(a, l)} = ${n(d * a / l, 2)}^\\circ$.`, `$${d}^\\circ \\cdot ${frac(a, l)} = ${n(d * a / l, 2)}^\\circ$ です。`], ['This is the angle to put into the law of cosines for the length of the tight cord.', '張ったひもの長さを余弦定理で求めるときに使うのは、この角です。']],
        };
      }
      const l = r.int(2, 12);
      return {
        q: [`A cone with slant height $${l}$ is cut along one slant line and laid flat. On the flat sheet, what is the shortest path between two points of the cone?`, `母線の長さが $${l}$ の円錐を一本の母線で切って平らに広げます。平らなシートの上で、円錐の二点を結ぶ最短の道はどうなりますか。`],
        a: { type: 'choice', v: 0, opts: [['A straight segment', '線分'], ['An arc of a circle about the apex', '頂点を中心とする円弧'], ['A spiral', 'らせん'], ['A path along two slant lines through the apex', '頂点を通る二本の母線に沿う道']] },
        hint: ['Unrolling changes no length on the surface.', '開いても、面の上の長さは変わりません。'],
        sol: [['Unrolling is an isometry: every path keeps its length. So the shortest path on the cone unrolls to the shortest path on the sheet.', '開くことは等長写像で、どの道も長さが変わりません。したがって円錐の上の最短の道は、シートの上の最短の道になります。'], ['On a flat sheet the shortest path is a straight segment (provided the segment stays on the sheet).', '平らなシートの上で最短の道は線分です（線分がシートからはみ出さない場合）。'], ['Rolled back up, that segment bulges towards the apex.', '丸め直すと、その線分は頂点の側へふくらんだ曲線になります。']],
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const [a, l] = r.pick([[1, 6], [1, 4], [1, 3], [2, 12], [2, 8], [2, 6], [3, 12], [3, 9], [1.5, 6], [2.5, 10]]), th = 360 * a / l, d = 2 * l * Math.sin(rad(th / 2));
        return {
          q: [`An ant on the rim of a cone with base radius $${a}$ and slant height $${l}$ walks once round the cone and back to its starting point by the shortest route on the surface. How long is the walk? Give two decimals.`, `底面の半径が $${a}$、母線の長さが $${l}$ の円錐の縁にアリがいます。面の上の最短の道で円錐を一周し、もとの点に戻ります。道のりはいくつですか。小数第二位まで答えてください。`],
          a: { type: 'num', v: d, tol: 0.01 },
          hint: ['Cut the cone through the ant. On the net the ant is at both ends of the arc; join them by a chord.', 'アリを通る母線で円錐を切ります。展開図ではアリは弧の両端にいます。その二点を弦で結びます。'],
          sol: [[`The net is a sector of radius $${l}$ and angle $360^\\circ \\cdot ${a}/${l} = ${n(th, 1)}^\\circ$.`, `展開図は半径 $${l}$、中心角 $360^\\circ \\cdot ${a}/${l} = ${n(th, 1)}^\\circ$ の扇形です。`], [`The chord is $2 \\cdot ${l} \\cdot \\sin ${n(th / 2, 1)}^\\circ = ${n(d, 3)}$.`, `弦の長さは $2 \\cdot ${l} \\cdot \\sin ${n(th / 2, 1)}^\\circ = ${n(d, 3)}$ です。`], [`Walking along the rim would cost $2\\pi \\cdot ${a} = ${n(2 * PI * a, 3)}$. The chord is shorter because it climbs to where the cone is narrower.`, `縁に沿って歩くと $2\\pi \\cdot ${a} = ${n(2 * PI * a, 3)}$ です。弦のほうが短いのは、円錐の細いところまで登るからです。`]],
        };
      }
      if (form === 1) {
        const al = r.pick([15, 20, 25, 30, 35, 40, 45]), s = r.int(2, 4), d = r.pick([60, 90, 120, 150, 180]), an = Math.sin(rad(al)) * d, len = 2 * s * Math.sin(rad(an / 2));
        return {
          q: [`On a cone of half-angle $${al}^\\circ$, two pins are both at distance $${s}$ from the apex and $${d}^\\circ$ apart round the axis. How long is the tight cord between them? Give two decimals.`, `半頂角 $${al}^\\circ$ の円錐の上で、二本のピンがどちらも頂点から距離 $${s}$ にあり、軸のまわりに $${d}^\\circ$ 離れています。その間に張ったひもの長さはいくつですか。小数第二位まで答えてください。`],
          a: { type: 'num', v: len, tol: 0.01 },
          hint: ['On the net the two pins and the apex make an isosceles triangle with apex angle $\\sin\\alpha \\cdot \\Delta\\varphi$.', '展開図では、二本のピンと頂点が、頂角 $\\sin\\alpha \\cdot \\Delta\\varphi$ の二等辺三角形を作ります。'],
          sol: [[`Angle on the net: $${d}^\\circ \\cdot \\sin ${al}^\\circ = ${n(an, 2)}^\\circ$.`, `展開図での角は $${d}^\\circ \\cdot \\sin ${al}^\\circ = ${n(an, 2)}^\\circ$ です。`], [`The base of the isosceles triangle is $2 \\cdot ${s} \\cdot \\sin ${n(an / 2, 2)}^\\circ = ${n(len, 3)}$.`, `二等辺三角形の底辺は $2 \\cdot ${s} \\cdot \\sin ${n(an / 2, 2)}^\\circ = ${n(len, 3)}$ です。`], [`The arc of the horizontal circle between the pins is $${n(s * rad(an), 3)}$, longer, as it must be.`, `ピンの間の水平な円弧の長さは $${n(s * rad(an), 3)}$ で、当然こちらのほうが長くなります。`]],
          set: { alpha: al, mode: 0 },
        };
      }
      if (form === 2) {
        const al = r.pick([15, 20, 25, 30, 35, 40]), sA = r.int(2, 4), sB = r.pick([1, 1.5, 2, 2.5, 3, 3.5].filter((x) => x !== sA)), d = r.pick([60, 90, 120, 150]), an = Math.sin(rad(al)) * d;
        const len = Math.sqrt(sA * sA + sB * sB - 2 * sA * sB * Math.cos(rad(an)));
        return {
          q: [`On a cone of half-angle $${al}^\\circ$, pin $A$ is at distance $${sA}$ from the apex and pin $B$ at distance $${sB}$, with $${d}^\\circ$ between them round the axis. Find the length of the tight cord from $A$ to $B$, to two decimals.`, `半頂角 $${al}^\\circ$ の円錐の上で、ピン $A$ は頂点から距離 $${sA}$、ピン $B$ は距離 $${sB}$ にあり、軸のまわりに $${d}^\\circ$ 離れています。$A$ から $B$ に張ったひもの長さを小数第二位まで求めてください。`],
          a: { type: 'num', v: len, tol: 0.01 },
          hint: ['Law of cosines on the net, with the angle $\\sin\\alpha \\cdot \\Delta\\varphi$ at the apex.', '展開図で余弦定理を使います。頂点での角は $\\sin\\alpha \\cdot \\Delta\\varphi$ です。'],
          sol: [[`Angle on the net: $${d}^\\circ \\cdot \\sin ${al}^\\circ = ${n(an, 2)}^\\circ$.`, `展開図での角は $${d}^\\circ \\cdot \\sin ${al}^\\circ = ${n(an, 2)}^\\circ$ です。`], [`$d^2 = ${sA}^2 + ${sB}^2 - 2 \\cdot ${sA} \\cdot ${sB} \\cos ${n(an, 2)}^\\circ = ${n(len * len, 4)}$.`, `$d^2 = ${sA}^2 + ${sB}^2 - 2 \\cdot ${sA} \\cdot ${sB} \\cos ${n(an, 2)}^\\circ = ${n(len * len, 4)}$ です。`], [`So $d = ${n(len, 3)}$: a straight line on the net, a curve leaning towards the apex on the cone.`, `したがって $d = ${n(len, 3)}$ です。展開図では直線、円錐の上では頂点の側へ寄った曲線です。`]],
          set: { alpha: al, mode: 0 },
        };
      }
      const al = r.pick([10, 12, 15, 18, 20, 24, 25]), s = r.int(2, 9), th = 360 * Math.sin(rad(al));
      return {
        q: [`A lasso lies on a cone of half-angle $${al}^\\circ$ with its knot at distance $${s}$ from the apex. How close to the apex does the loop come? Give two decimals.`, `半頂角 $${al}^\\circ$ の円錐に投げ縄がかかっていて、結び目は頂点から距離 $${s}$ にあります。輪は頂点にどこまで近づきますか。小数第二位まで答えてください。`],
        a: { type: 'num', v: s * Math.cos(rad(th / 2)), tol: 0.01 },
        hint: ['On the net the loop is the chord between the two copies of the knot. Its midpoint is the point nearest the apex.', '展開図では、輪は二つの結び目を結ぶ弦です。その中点が頂点にいちばん近い点です。'],
        sol: [[`Net angle: $\\theta = 360^\\circ \\sin ${al}^\\circ = ${n(th, 2)}^\\circ$.`, `展開図の中心角は $\\theta = 360^\\circ \\sin ${al}^\\circ = ${n(th, 2)}^\\circ$ です。`], [`The chord's midpoint is at distance $${s} \\cos(\\theta/2) = ${s} \\cos ${n(th / 2, 2)}^\\circ = ${n(s * Math.cos(rad(th / 2)), 3)}$ from the apex.`, `弦の中点は、頂点から $${s} \\cos(\\theta/2) = ${s} \\cos ${n(th / 2, 2)}^\\circ = ${n(s * Math.cos(rad(th / 2)), 3)}$ の距離にあります。`], ['As the half-angle approaches $30^\\circ$ this distance goes to zero: the loop reaches the apex and comes off.', '半頂角が $30^\\circ$ に近づくと、この距離は $0$ に近づきます。輪が頂点に届いて抜けるのです。']],
        set: { alpha: al, mode: 1 },
      };
    },
    (r) => {
      const form = r.int(0, 4);
      if (form === 0) {
        const k = r.int(0, 1), x = r.int(2, 12);
        return {
          q: k ? [`A cone has height $${x}$. What is the largest base radius for which a frictionless lasso still holds on it (the borderline value)?`, `高さ $${x}$ の円錐があります。摩擦のない投げ縄がかかる限界となる底面の半径はいくつですか。`] : [`A cone has base radius $${x}$. What is the smallest height for which a frictionless lasso holds on it (the borderline value)?`, `底面の半径が $${x}$ の円錐があります。摩擦のない投げ縄がかかる限界となる高さはいくつですか。`],
          a: { type: 'num', v: k ? x / Math.sqrt(3) : x * Math.sqrt(3), show: k ? `\\dfrac{${x}}{\\sqrt3}` : `${x}\\sqrt3` },
          hint: ['The borderline is a net of exactly $180^\\circ$, that is $r/l = \\tfrac12$.', '境目は展開図がちょうど $180^\\circ$、つまり $r/l = \\tfrac12$ のときです。'],
          sol: [['The loop exists while the net angle $360^\\circ \\cdot r/l$ is below $180^\\circ$, so the borderline is $l = 2r$.', '輪が存在するのは、展開図の中心角 $360^\\circ \\cdot r/l$ が $180^\\circ$ より小さい間なので、境目は $l = 2r$ です。'], ['Then $h = \\sqrt{l^2 - r^2} = r\\sqrt3$: the half-angle is $30^\\circ$.', 'このとき $h = \\sqrt{l^2 - r^2} = r\\sqrt3$ で、半頂角は $30^\\circ$ です。'], k ? [`With $h = ${x}$: $r = ${x}/\\sqrt3 \\approx ${n(x / Math.sqrt(3), 3)}$. Any wider and the lasso slips.`, `$h = ${x}$ なら $r = ${x}/\\sqrt3 \\approx ${n(x / Math.sqrt(3), 3)}$ です。これより広いと縄は抜けます。`] : [`With $r = ${x}$: $h = ${x}\\sqrt3 \\approx ${n(x * Math.sqrt(3), 3)}$. Any shorter and the lasso slips.`, `$r = ${x}$ なら $h = ${x}\\sqrt3 \\approx ${n(x * Math.sqrt(3), 3)}$ です。これより低いと縄は抜けます。`]],
        };
      }
      if (form === 1) {
        const [a, l, c, show] = r.pick([[1, 6, '1', '1'], [1, 4, 'sqrt(2)', '\\sqrt2'], [1, 3, 'sqrt(3)', '\\sqrt3'], [2, 12, '1', '1'], [3, 12, 'sqrt(2)', '\\sqrt2'], [2, 6, 'sqrt(3)', '\\sqrt3']]);
        return {
          q: [`A lasso lies on a cone with base radius $${a}$ and slant height $${l}$. Write the length of its loop as a function of the distance $s$ of the knot from the apex.`, `底面の半径が $${a}$、母線の長さが $${l}$ の円錐に投げ縄がかかっています。輪の長さを、頂点から結び目までの距離 $s$ の式で表してください。`],
          a: { type: 'expr', v: c === '1' ? 's' : `${c}*s`, vars: ['s'], dom: { s: [0.5, 5] }, lhs: ['$\\text{loop} =$', '$\\text{輪の長さ} =$'] },
          hint: ['The loop is the chord $2 s \\sin(\\theta/2)$ of the net.', '輪は展開図の弦 $2 s \\sin(\\theta/2)$ です。'],
          sol: [[`The net angle is $360^\\circ \\cdot ${a}/${l} = ${n(360 * a / l)}^\\circ$.`, `展開図の中心角は $360^\\circ \\cdot ${a}/${l} = ${n(360 * a / l)}^\\circ$ です。`], [`The loop is $2 s \\sin ${n(180 * a / l)}^\\circ = ${show === '1' ? '' : show}\\,s$.`, `輪の長さは $2 s \\sin ${n(180 * a / l)}^\\circ = ${show === '1' ? '' : show}\\,s$ です。`], ['It is proportional to $s$ because a cone looks the same at every scale about its apex.', '$s$ に比例するのは、円錐が頂点を中心にどの縮尺でも同じ形だからです。']],
        };
      }
      if (form === 2) {
        const k = r.pick([2, 3, 4]);
        return {
          q: [`On a cone with $\\sin\\alpha = \\tfrac{1}{${k}}$, two points lie at distance $1$ from the apex, an angle $t$ (radians, $0 < t \\le \\pi$) apart round the axis. Write the length of the shortest path between them as a function of $t$.`, `$\\sin\\alpha = \\tfrac{1}{${k}}$ の円錐の上で、二点がどちらも頂点から距離 $1$ にあり、軸のまわりに角 $t$（ラジアン、$0 < t \\le \\pi$）だけ離れています。二点を結ぶ最短の道の長さを $t$ の式で表してください。`],
          a: { type: 'expr', v: `2*sin(t/${2 * k})`, vars: ['t'], dom: { t: [0.3, 3.1] }, lhs: ['$d(t) =$', '$d(t) =$'] },
          hint: ['The angle on the net is $t \\sin\\alpha$; then the chord of a unit circle.', '展開図での角は $t \\sin\\alpha$ です。あとは単位円の弦の長さです。'],
          sol: [[`On the net the two points are at angle $t/${k}$ on the unit circle about the apex.`, `展開図では、二点は頂点を中心とする単位円の上で、角 $t/${k}$ だけ離れています。`], [`The chord of angle $\\psi$ in a unit circle is $2 \\sin(\\psi/2)$, so $d(t) = 2 \\sin\\dfrac{t}{${2 * k}}$.`, `単位円で角 $\\psi$ の弦は $2 \\sin(\\psi/2)$ なので、$d(t) = 2 \\sin\\dfrac{t}{${2 * k}}$ です。`], [`For small $t$ this is about $t/${k}$, the arc of the horizontal circle of radius $\\tfrac{1}{${k}}$: nearby points gain nothing by climbing.`, `$t$ が小さいと、これはおよそ $t/${k}$ で、半径 $\\tfrac{1}{${k}}$ の水平な円の弧の長さです。近い二点では、登っても得をしません。`]],
        };
      }
      if (form === 3) {
        const [a, l, show] = r.pick([[1, 2, '\\sqrt2'], [1, 3, ''], [2, 3, '\\sqrt3'], [2, 4, '\\sqrt2'], [2, 6, ''], [4, 6, '\\sqrt3'], [3, 6, '\\sqrt2'], [3, 9, '']]), d = 2 * l * Math.sin(PI * a / (2 * l));
        return {
          q: [`Two points sit at opposite ends of a diameter of the base of a cone with base radius $${a}$ and slant height $${l}$. How long is the shortest path between them over the curved surface?`, `底面の半径が $${a}$、母線の長さが $${l}$ の円錐で、底面の直径の両端に二点があります。側面を通る最短の道の長さはいくつですか。`],
          a: { type: 'num', v: d, show: `${show ? l + show : l}` },
          hint: ['Half a turn round the axis becomes half the net angle. Then a chord of the circle of radius $l$.', '軸のまわりの半周は、展開図の中心角の半分になります。あとは半径 $l$ の円の弦です。'],
          sol: [[`The net angle is $360^\\circ \\cdot ${a}/${l} = ${n(360 * a / l)}^\\circ$, so the two points are $${n(180 * a / l)}^\\circ$ apart on the net, both at distance $${l}$ from the apex.`, `展開図の中心角は $360^\\circ \\cdot ${a}/${l} = ${n(360 * a / l)}^\\circ$ なので、二点は展開図の上で $${n(180 * a / l)}^\\circ$ 離れ、どちらも頂点から距離 $${l}$ にあります。`], [`Chord: $2 \\cdot ${l} \\cdot \\sin ${n(90 * a / l)}^\\circ = ${show ? l + show : l} \\approx ${n(d, 3)}$.`, `弦の長さは $2 \\cdot ${l} \\cdot \\sin ${n(90 * a / l)}^\\circ = ${show ? l + show : l} \\approx ${n(d, 3)}$ です。`], [`Compare: half the rim is $${n(PI * a, 3)}$ and going over the apex is $${2 * l}$. The straight line on the net beats both.`, `比べてみると、縁を半周すると $${n(PI * a, 3)}$、頂点を越えると $${2 * l}$ です。展開図の直線はどちらよりも短くなります。`]],
        };
      }
      const [a, l] = r.pick([[1, 4], [2, 8], [1, 3], [2, 6], [3, 9], [1, 6]]), th = 360 * a / l, s = r.int(1, l - 1), d = Math.sqrt(l * l + s * s - 2 * l * s * Math.cos(rad(th)));
      return {
        q: [`A ribbon starts at a point on the rim of a cone with base radius $${a}$ and slant height $${l}$, winds exactly once round the cone, and ends on the same slant line at distance $${s}$ from the apex. What is the shortest possible length of the ribbon? Give two decimals.`, `底面の半径が $${a}$、母線の長さが $${l}$ の円錐の縁の一点からリボンを巻き始め、円錐をちょうど一周して、同じ母線の上、頂点から距離 $${s}$ の点で終わります。リボンの最短の長さはいくつですか。小数第二位まで答えてください。`],
        a: { type: 'num', v: d, tol: 0.01 },
        hint: ['Cut along that slant line. The start is on one edge of the net at distance $l$, the end on the other edge at distance $s$.', 'その母線で切ります。始点は展開図の一方の縁の距離 $l$ の点、終点はもう一方の縁の距離 $s$ の点です。'],
        sol: [[`The net is a sector of angle $360^\\circ \\cdot ${a}/${l} = ${n(th)}^\\circ$, and the two ends are on its two straight edges.`, `展開図は中心角 $360^\\circ \\cdot ${a}/${l} = ${n(th)}^\\circ$ の扇形で、両端は二本のまっすぐな辺の上にあります。`], [`Law of cosines: $d^2 = ${l}^2 + ${s}^2 - 2 \\cdot ${l} \\cdot ${s} \\cos ${n(th)}^\\circ = ${n(d * d, 3)}$.`, `余弦定理より $d^2 = ${l}^2 + ${s}^2 - 2 \\cdot ${l} \\cdot ${s} \\cos ${n(th)}^\\circ = ${n(d * d, 3)}$ です。`], [`So $d = ${n(d, 3)}$. The net is narrower than $180^\\circ$, so the straight segment stays on the paper and really is a path on the cone.`, `したがって $d = ${n(d, 3)}$ です。展開図は $180^\\circ$ より狭いので、線分は紙の上に収まり、確かに円錐の上の道になっています。`]],
      };
    },
  ];
})();
