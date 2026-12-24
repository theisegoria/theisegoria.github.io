'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const f3 = (x) => n(x, 3), f4 = (x) => n(x, 4), yes = ['Yes', 'はい'], no = ['No', 'いいえ'], big = (x) => String(Math.round(x)).replace(/\B(?=(\d{3})+$)/g, '{,}');
  const r2 = (x, s) => Math.round(x / s) * s;

  Q['tb-potential'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const U = r.pick([-2.4, -2.2, -2, -1.9, -1.8]), C = r.pick([3, 3.1, 3.2, 3.3, 3.4]), v2 = -2 * U - C;
        if (v2 > 0.02) return {
          q: [`A craft with Jacobi constant $C = ${n(C)}$ is at a place where $U = ${n(U)}$. How fast does it move in the turning frame?`, `ヤコビ定数 $C = ${n(C)}$ の機体が、$U = ${n(U)}$ の場所にいます。回る座標系での速さはいくつですか。`],
          a: { type: 'num', v: Math.sqrt(v2), tol: 0.006 }, hint: ['$C = -2U - v^2$.', '$C = -2U - v^2$ です。'],
          sol: [[`$v^2 = -2U - C = ${f3(-2 * U)} - ${n(C)} = ${f3(v2)}$.`, `$v^2 = -2U - C = ${f3(-2 * U)} - ${n(C)} = ${f3(v2)}$ です。`], [`So $v = ${f4(Math.sqrt(v2))}$. The direction is not fixed by $C$.`, `よって $v = ${f4(Math.sqrt(v2))}$ です。向きは $C$ だけでは決まりません。`]],
        };
      }
      if (form <= 1) {
        const U = r.pick([-1.5, -1.55, -1.6, -1.65, -1.7, -1.75]), C = r.pick([3.02, 3.14, 3.24, 3.36, 3.46]), can = -2 * U > C;
        return {
          q: [`Can a craft with $C = ${n(C)}$ ever be at a place where $U = ${n(U)}$?`, `$C = ${n(C)}$ の機体は、$U = ${n(U)}$ の場所にいることができますか。`],
          a: { type: 'choice', opts: [yes, no], v: can ? 0 : 1, fixed: true }, hint: ['The water level is $E = -C/2$.', '水位は $E = -C/2$ です。'],
          sol: [[`The water level is $E = -C/2 = ${f3(-C / 2)}$, and the ground is at $${n(U)}$.`, `水位は $E = -C/2 = ${f3(-C / 2)}$、地面の高さは $${n(U)}$ です。`], [can ? 'The ground lies below the water, so $v^2 > 0$ and the place is allowed.' : 'The ground is above the water, $v^2$ would be negative, and the place is forbidden.', can ? '地面は水面より下なので $v^2 > 0$ となり、いることができます。' : '地面は水面より上です。$v^2$ が負になってしまうので、いることはできません。']], set: { C },
        };
      }
      const m = r.pick([0.02, 0.05, 0.1, 0.2, 0.3, 0.4, 0.5]);
      return {
        q: [`For mass ratio $m = ${n(m)}$, what is the $x$ coordinate of $L_4$, measured from the center of mass?`, `質量比 $m = ${n(m)}$ のとき、重心から測った $L_4$ の $x$ 座標はいくつですか。`],
        a: { type: 'num', v: 0.5 - m, tol: 0.006 }, hint: ['$L_4$ is the tip of an equilateral triangle on the segment from $-m$ to $1 - m$.', '$L_4$ は、$-m$ から $1 - m$ までの線分を底辺とする正三角形の頂点です。'],
        sol: [[`The bodies are at $x = -${n(m)}$ and $x = ${n(1 - m)}$, and $L_4$ is above the middle.`, `2 つの天体は $x = -${n(m)}$ と $x = ${n(1 - m)}$ にあり、$L_4$ はその中点の真上にあります。`], [`$x = \\tfrac12 - m = ${n(0.5 - m)}$.`, `$x = \\tfrac12 - m = ${n(0.5 - m)}$ です。`]], set: { mu: m },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.pick([0.05, 0.1, 0.2, 0.3, 0.4, 0.5]), v = 3 - m * (1 - m);
        return {
          q: [`At $m = ${n(m)}$, below which value of $C$ is no place forbidden any more?`, `$m = ${n(m)}$ のとき、$C$ がいくつより小さくなると、行けない場所がなくなりますか。`],
          a: { type: 'num', v, tol: 0.003 }, hint: ['The last dry land is at the hilltops $L_4$ and $L_5$.', '最後まで乾いているのは、山頂の $L_4$ と $L_5$ です。'],
          sol: [[`At $L_4$ both distances are $1$ and $x^2 + y^2 = (\\tfrac12 - m)^2 + \\tfrac34 = 1 - m(1-m)$.`, `$L_4$ では 2 つの距離がどちらも $1$ で、$x^2 + y^2 = (\\tfrac12 - m)^2 + \\tfrac34 = 1 - m(1-m)$ です。`], [`So $C = -2U = 1 - m(1-m) + 2 = 3 - ${n(m * (1 - m))} = ${n(v)}$.`, `したがって $C = -2U = 1 - m(1-m) + 2 = 3 - ${n(m * (1 - m))} = ${n(v)}$ です。`]], set: { mu: m, C: Math.max(2.8, r2(v, 0.01)) },
        };
      }
      if (form === 1) {
        const x = r.pick([0.3, 0.4, 0.5, 0.6]), y = r.pick([0.2, 0.3, 0.4]), m = 0.1, a = Math.hypot(x + m, y), b = Math.hypot(x - 1 + m, y), v = -(x * x + y * y) / 2 - (1 - m) / a - m / b;
        return {
          q: [`Compute the effective potential $U$ at $(x, y) = (${n(x)}, ${n(y)})$ for $m = 0.1$.`, `$m = 0.1$ のとき、$(x, y) = (${n(x)}, ${n(y)})$ での有効ポテンシャル $U$ を求めてください。`],
          a: { type: 'num', v, tol: 0.01 }, hint: ['The bodies are at $(-0.1, 0)$ and $(0.9, 0)$.', '2 つの天体は $(-0.1, 0)$ と $(0.9, 0)$ にあります。'],
          sol: [[`The distances are $r_1 = ${f4(a)}$ and $r_2 = ${f4(b)}$.`, `距離は $r_1 = ${f4(a)}$、$r_2 = ${f4(b)}$ です。`], [`$U = -${f4((x * x + y * y) / 2)} - \\frac{0.9}{${f4(a)}} - \\frac{0.1}{${f4(b)}} = ${f4(v)}$.`, `$U = -${f4((x * x + y * y) / 2)} - \\frac{0.9}{${f4(a)}} - \\frac{0.1}{${f4(b)}} = ${f4(v)}$ です。`]], set: { mu: 0.1, px: x, py: y },
        };
      }
      const C = r.pick([3.65, 3.55, 3.5, 3.4, 3.2, 3.05]), k = [3.597, 3.4667, 3.0996].filter((c) => C < c).length;
      return {
        q: [`At $m = 0.1$ the Jacobi constants of $L_1, L_2, L_3$ are $3.597$, $3.467$ and $3.100$. How many passes are open to a craft with $C = ${n(C)}$?`, `$m = 0.1$ では、$L_1, L_2, L_3$ でのヤコビ定数は $3.597$、$3.467$、$3.100$ です。$C = ${n(C)}$ の機体に開いている峠はいくつですか。`],
        a: { type: 'int', v: k }, hint: ['A pass is open when $C$ is smaller than its value there.', '$C$ がその峠での値より小さいとき、峠は開いています。'],
        sol: [['A small $C$ means a high water level, and a pass is flooded when $C$ is below its own value.', '$C$ が小さいほど水位は高く、$C$ が峠での値を下回ると、その峠は水に沈みます。'], [`$C = ${n(C)}$ is below ${k} of the three values, so ${k} ${k === 1 ? 'pass is' : 'passes are'} open.`, `$C = ${n(C)}$ は 3 つの値のうち ${k} 個を下回るので、開いている峠は ${k} つです。`]], set: { mu: 0.1, C },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) return {
        q: [r.chance(0.5) ? 'Express the Jacobi constant at $L_4$ as a function of the mass ratio $m$.' : 'A craft at rest at $L_5$ has which Jacobi constant? Give it as a function of $m$.', '$L_4$ および $L_5$ でのヤコビ定数を、質量比 $m$ の関数として表してください。'],
        a: { type: 'expr', v: '3-m*(1-m)', vars: ['m'], dom: { m: [0.02, 0.5] }, lhs: ['$C =$', '$C =$'] }, hint: ['Both bodies are at distance $1$.', '2 つの天体までの距離はどちらも $1$ です。'],
        sol: [['With $r_1 = r_2 = 1$ the attraction gives $2(1-m) + 2m = 2$.', '$r_1 = r_2 = 1$ なので、引力の項は $2(1-m) + 2m = 2$ です。'], ['The centrifugal part is $x^2 + y^2 = (\\tfrac12 - m)^2 + \\tfrac34 = 1 - m + m^2$, so $C = 3 - m + m^2$.', '遠心力の項は $x^2 + y^2 = (\\tfrac12 - m)^2 + \\tfrac34 = 1 - m + m^2$ なので、$C = 3 - m + m^2$ です。']],
      };
      const C = r.pick([3.1, 3.2, 3.3, 3.4]), dv = r.pick([0.1, 0.2, 0.3]), v = r.pick([0.5, 0.6, 0.8, 1]), C2 = C - ((v + dv) ** 2 - v * v);
      return {
        q: [`A craft with $C = ${n(C)}$ moves at speed $${n(v)}$. A short burn along its motion adds $${n(dv)}$ to the speed. What is $C$ afterward?`, `$C = ${n(C)}$ の機体が速さ $${n(v)}$ で動いています。進行方向への短い噴射で、速さが $${n(dv)}$ 増えました。その後の $C$ はいくつですか。`],
        a: { type: 'num', v: C2, tol: 0.006 }, hint: ['The place, and so $U$, does not change during a short burn.', '短い噴射の間、位置は変わらないので $U$ も変わりません。'],
        sol: [[`$C$ drops by the increase of $v^2$: $${n(v + dv)}^2 - ${n(v)}^2 = ${f4((v + dv) ** 2 - v * v)}$.`, `$C$ は $v^2$ の増加分だけ減ります。$${n(v + dv)}^2 - ${n(v)}^2 = ${f4((v + dv) ** 2 - v * v)}$ です。`], [`$C = ${f4(C2)}$. The same burn changes $C$ more when the craft is already fast, so it pays to burn deep in a well.`, `$C = ${f4(C2)}$ です。同じ噴射でも、速く動いているときほど $C$ は大きく変わるので、井戸の深いところで噴射するのが得です。`]],
      };
    },
  ];

  const JUP = 9.54e-4;
  Q['tb-trojans'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) { const m = r.pick([0.005, 0.01, 0.02, 0.03, 0.035, 0.05, 0.1, 0.2, 0.3]), q = 27 * m * (1 - m); return {
        q: [`Is $L_4$ stable when the mass ratio is $m = ${n(m)}$?`, `質量比が $m = ${n(m)}$ のとき、$L_4$ は安定ですか。`],
        a: { type: 'choice', opts: [yes, no], v: q < 1 ? 0 : 1, fixed: true }, hint: ['Compare $27m(1-m)$ with $1$.', '$27m(1-m)$ と $1$ を比べます。'],
        sol: [[`$27m(1-m) = 27\\cdot${n(m)}\\cdot${n(1 - m)} = ${f3(q)}$.`, `$27m(1-m) = 27\\cdot${n(m)}\\cdot${n(1 - m)} = ${f3(q)}$ です。`], [q < 1 ? 'It is below $1$, so the Coriolis force holds small disturbances and $L_4$ is stable.' : 'It is above $1$, so small disturbances grow in a spiral and $L_4$ is unstable.', q < 1 ? '$1$ より小さいので、コリオリの力が小さな乱れを抑え、$L_4$ は安定です。' : '$1$ より大きいので、小さな乱れがらせん状に大きくなり、$L_4$ は不安定です。']],
      }; }
      const a = r.pick([3, 4, 5.2, 9.6, 19.2, 30]);
      return {
        q: [`A planet orbits its star at $${n(a)}$ astronomical units. How far, in astronomical units, is its $L_4$ point from the planet?`, `ある惑星が、恒星から $${n(a)}$ 天文単位のところを回っています。$L_4$ は惑星から何天文単位のところにありますか。`],
        a: { type: 'num', v: a }, hint: ['Star, planet and $L_4$ form an equilateral triangle.', '恒星と惑星と $L_4$ は正三角形を作ります。'],
        sol: [['All three sides of the triangle are equal to the distance from the star to the planet.', '三角形の 3 辺はすべて、恒星と惑星の距離に等しくなります。'], [`So the distance is $${n(a)}$ astronomical units: the Trojans are nowhere near their planet.`, `したがって距離は $${n(a)}$ 天文単位です。トロヤ群は惑星のすぐ近くにいるわけではありません。`]],
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) { const [nm, nj, m, T] = r.pick([['Jupiter', '木星', JUP, 11.86], ['Saturn', '土星', 2.857e-4, 29.46], ['Neptune', '海王星', 5.15e-5, 164.8], ['the Earth', '地球', 3.0e-6, 1]]), k = Math.sqrt(4 / (27 * m)), v = k * T, e = Math.floor(Math.log10(m)), mt = `${n(m / 10 ** e, 3)}\\times10^{${e}}`; return {
        q: [`For the Sun and ${nm}, $m = ${mt}$ and the period is $${n(T)}$ years. Estimate the period of the slow swing around $L_4$, in years.`, `太陽と${nj}では $m = ${mt}$、公転周期は $${n(T)}$ 年です。$L_4$ のまわりのゆっくりした振動の周期は、およそ何年ですか。`],
        a: { type: 'num', v, rel: 0.02, unit: ['years', '年'] }, hint: ['Use $T/T_{\\rm orbit} \\approx \\sqrt{4/(27m)}$.', '$T/T_{\\rm orbit} \\approx \\sqrt{4/(27m)}$ を使います。'],
        sol: [[`$\\sqrt{4/(27m)} = ${f3(k)}$ orbits.`, `$\\sqrt{4/(27m)} = ${f3(k)}$ 公転です。`], [`$${f3(k)}\\cdot${n(T)} = ${sig(v, 3)}$ years. A lighter planet makes a gentler hill and a slower swing.`, `$${f3(k)}\\cdot${n(T)} = ${sig(v, 3)}$ 年です。惑星が軽いほど山はなだらかで、振動はゆっくりになります。`]],
      }; }
      const f = r.pick([15, 20, 30, 40, 50]), H = (a) => 1 / (2 * Math.sin((a * Math.PI) / 360)) - Math.cos((a * Math.PI) / 180), h = H(f), hs = h > 1.5;
      return {
        q: [`The depth below the hilltop along the orbit is $m\\,(H - \\tfrac12)$ with $H = \\frac{1}{2\\sin(\\varphi/2)} - \\cos\\varphi$, and $H = 1.5$ at $L_3$. An asteroid is released at rest at $\\varphi = ${f}^\\circ$. Does its path pass $L_3$?`, `公転軌道に沿った山頂からの深さは $m\\,(H - \\tfrac12)$、ただし $H = \\frac{1}{2\\sin(\\varphi/2)} - \\cos\\varphi$ で、$L_3$ では $H = 1.5$ です。小惑星を $\\varphi = ${f}^\\circ$ で静かに放します。軌道は $L_3$ を通り過ぎますか。`],
        a: { type: 'choice', opts: [yes, no], v: hs ? 0 : 1, fixed: true }, hint: ['A slow asteroid nearly follows the level line through its release point. That line passes outside $L_3$ only when the release point is lower than $L_3$.', 'ゆっくり動く小惑星は、放した点を通る等高線にほぼ沿って動きます。その線が $L_3$ の外側を通るのは、放した点が $L_3$ より低いときだけです。'],
        sol: [[`$H(${f}^\\circ) = ${f3(h)}$.`, `$H(${f}^\\circ) = ${f3(h)}$ です。`], [hs ? 'This is more than $1.5$: the release point is lower than the pass at $L_3$, so the path runs around both hills, a horseshoe.' : 'This is less than $1.5$: the level line through the release point closes around one hill, so the path is a tadpole.', hs ? '$1.5$ より大きいので、放した点は $L_3$ の峠より低く、軌道は両方の山を回る馬蹄形になります。' : '$1.5$ より小さいので、放した点を通る等高線は 1 つの山のまわりで閉じ、軌道はおたまじゃくし形になります。']], set: { phi: f, cor: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) { const k = r.pick([0.2, 0.4, 0.5, 0.6, 0.8]), m = (1 - Math.sqrt(1 - (4 * k) / 27)) / 2; return {
        q: [`For which mass ratio $m < \\tfrac12$ is $27m(1-m) = ${n(k)}$?`, `$27m(1-m) = ${n(k)}$ となる質量比 $m < \\tfrac12$ を求めてください。`],
        a: { type: 'num', v: m, rel: 0.01 }, hint: ['Solve $m^2 - m + \\frac{k}{27} = 0$ and take the smaller root.', '$m^2 - m + \\frac{k}{27} = 0$ を解き、小さい方の根をとります。'],
        sol: [[`$m = \\tfrac12\\left(1 - \\sqrt{1 - \\tfrac{4\\cdot${n(k)}}{27}}\\right) = ${sig(m, 4)}$.`, `$m = \\tfrac12\\left(1 - \\sqrt{1 - \\tfrac{4\\cdot${n(k)}}{27}}\\right) = ${sig(m, 4)}$ です。`], ['It lies below the critical $0.0385$, so $L_4$ is stable there.', '臨界値の $0.0385$ より小さいので、$L_4$ は安定です。']], set: { cor: 0, lm: r2(Math.log10(m), 0.02) },
      }; }
      return {
        q: [r.chance(0.5) ? 'Near $L_4$ the motion is $e^{st}$ with $s^4 + s^2 + \\tfrac{27}4m(1-m) = 0$. Put $s = i\\omega$ and find the smaller $\\omega^2$ as a function of $q = \\tfrac{27}4m(1-m)$.' : 'With $q = \\tfrac{27}4m(1-m)$, find the square of the lower frequency of small motions near $L_4$ from $s^4 + s^2 + q = 0$, $s = i\\omega$.', '$L_4$ の近くの運動 $e^{st}$ は $s^4 + s^2 + q = 0$、$q = \\tfrac{27}4m(1-m)$ を満たします。$s = i\\omega$ とおいて、小さい方の $\\omega^2$ を $q$ の関数として求めてください。'],
        a: { type: 'expr', v: '(1-sqrt(1-4*q))/2', vars: ['q'], dom: { q: [0.01, 0.24] }, lhs: ['$\\omega^2 =$', '$\\omega^2 =$'] }, hint: ['The equation is quadratic in $\\omega^2$.', '$\\omega^2$ についての 2 次方程式になります。'],
        sol: [['$s^2 = -\\omega^2$ gives $\\omega^4 - \\omega^2 + q = 0$.', '$s^2 = -\\omega^2$ より $\\omega^4 - \\omega^2 + q = 0$ です。'], ['The smaller root is $\\omega^2 = \\tfrac12(1 - \\sqrt{1 - 4q})$, the slow swing. It is real only for $q < \\tfrac14$, which is $27m(1-m) < 1$.', '小さい方の根は $\\omega^2 = \\tfrac12(1 - \\sqrt{1 - 4q})$ で、ゆっくりした振動です。実数になるのは $q < \\tfrac14$、つまり $27m(1-m) < 1$ のときだけです。']],
      };
    },
  ];

  const C1 = 3.18834, U0 = 1.0245, LD = 384400;   // speed unit in km/s: 2 pi 384400 km / 27.3217 d
  Q['tb-gateways'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) { const C = r.pick([3.15, 3.17, 3.18, 3.185, 3.19, 3.2, 3.22]); return {
        q: [`For the Earth and the Moon the door at $L_1$ shuts at $C = 3.1883$. Can a craft with $C = ${n(C, 3)}$ pass through it without thrust?`, `地球と月では、$L_1$ の門は $C = 3.1883$ で閉じます。$C = ${n(C, 3)}$ の探査機は、推力なしでそこを通り抜けられますか。`],
        a: { type: 'choice', opts: [['Yes, on some paths', '軌道によっては通れる'], ['No, on no path', 'どの軌道でも通れない']], v: C < C1 ? 0 : 1, fixed: true }, hint: ['A smaller $C$ means more energy.', '$C$ が小さいほど、エネルギーは大きくなります。'],
        sol: [[C < C1 ? `$${n(C, 3)} < 3.1883$, so the saddle at $L_1$ is under water and the door is open.` : `$${n(C, 3)} > 3.1883$, so the saddle at $L_1$ is dry.`, C < C1 ? `$${n(C, 3)} < 3.1883$ なので、$L_1$ の鞍部は水面より下にあり、門は開いています。` : `$${n(C, 3)} > 3.1883$ なので、$L_1$ の鞍部は乾いています。`], [C < C1 ? 'An open door is still no promise: only paths inside the tube go through.' : 'The craft can never leave the side it is on unless its engine lowers $C$.', C < C1 ? 'ただし、門が開いていても通れるとは限りません。通り抜けるのは、管の内側の軌道だけです。' : 'エンジンで $C$ を下げない限り、いまいる側から出られません。']], set: { view: 0 },
      }; }
      const d = r.pick([6.3, 6.5, 6.58, 8.3, 10.9, 14.4]), v = 27.32 / d;
      return {
        q: [`A halo orbit has a period of $${n(d)}$ days. How many times does the craft go around it in one orbital period of the Moon, $27.32$ days?`, `あるハロー軌道の周期は $${n(d)}$ 日です。月の公転周期 $27.32$ 日の間に、探査機は何周しますか。`],
        a: { type: 'num', v, tol: 0.02 }, hint: ['Divide the two periods.', '2 つの周期を割り算します。'],
        sol: [[`$27.32 / ${n(d)} = ${f3(v)}$ times.`, `$27.32 / ${n(d)} = ${f3(v)}$ 周です。`], ['The orbit closes in the turning frame. Seen from fixed space, the Moon carries it along.', '軌道が閉じるのは、回る座標系の中でのことです。静止した空間から見ると、軌道は月と一緒に運ばれていきます。']], set: { view: 1 },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) { const d = r.pick([0.005, 0.01, 0.015, 0.02, 0.025]), v = Math.sqrt(d) * U0 * 1000; return {
        q: [`A craft has $C = C(L_1) - ${n(d, 3)}$. How fast is it when it passes exactly through $L_1$, in meters per second? One unit of speed is $1.0245$ km/s.`, `$C = C(L_1) - ${n(d, 3)}$ の探査機が、ちょうど $L_1$ を通ります。そのときの速さは毎秒何メートルですか。速さの単位は $1.0245$ km/s です。`],
        a: { type: 'num', v, rel: 0.01, unit: ['m/s', 'm/s'] }, hint: ['At $L_1$, $v^2 = C(L_1) - C$.', '$L_1$ では $v^2 = C(L_1) - C$ です。'],
        sol: [[`$v = \\sqrt{${n(d, 3)}} = ${f4(Math.sqrt(d))}$ units.`, `$v = \\sqrt{${n(d, 3)}} = ${f4(Math.sqrt(d))}$ です。`], [`That is $${f4(Math.sqrt(d))}\\cdot1024.5 = ${sig(v, 3)}$ m/s, a stroll compared with the kilometer per second at which the Moon itself moves.`, `$${f4(Math.sqrt(d))}\\cdot1024.5 = ${sig(v, 3)}$ m/s です。月自身が毎秒約 1 キロで動いていることを思えば、のんびりした速さです。`]], set: { view: 0, dC: d, u: 0 },
      }; }
      const t = r.pick([1, 2, 3, 5, 10, 12]), v = (t * 27.3217) / (2 * Math.PI);
      return {
        q: [`Time in the model is measured so that the Moon takes $2\\pi$ units for one orbit of $27.32$ days. How many days are $${t}$ units?`, `このモデルでは、月の 1 公転 $27.32$ 日が $2\\pi$ 単位になるように時間を測ります。$${t}$ 単位は何日ですか。`],
        a: { type: 'num', v, rel: 0.01, unit: ['days', '日'] }, hint: ['One unit is $27.32/2\\pi$ days.', '1 単位は $27.32/2\\pi$ 日です。'],
        sol: [['One unit is $27.32/(2\\pi) = 4.348$ days.', '1 単位は $27.32/(2\\pi) = 4.348$ 日です。'], [`$${t}\\cdot4.348 = ${sig(v, 3)}$ days.`, `$${t}\\cdot4.348 = ${sig(v, 3)}$ 日です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) { const k = r.pick([2, 3, 4, 9]); return {
        q: [`Close to $L_1$ the ground across the doorway rises like $\\tfrac12\\kappa y^2$. By what factor does the door widen when the opening $C(L_1) - C$ grows ${k} times?`, `$L_1$ のすぐ近くでは、戸口を横切る方向の地面は $\\tfrac12\\kappa y^2$ のように高くなります。開き $C(L_1) - C$ が ${k} 倍になると、門の幅は何倍になりますか。`],
        a: { type: 'num', v: Math.sqrt(k), tol: 0.006 }, hint: ['The edge is where $\\kappa y^2 = C(L_1) - C$.', '門の縁は $\\kappa y^2 = C(L_1) - C$ となるところです。'],
        sol: [['At the edge $\\kappa y^2 = C(L_1) - C$, so the width goes as the square root of the opening.', '縁では $\\kappa y^2 = C(L_1) - C$ なので、幅は開きの平方根に比例します。'], [`The factor is $\\sqrt{${k}} = ${f3(Math.sqrt(k))}$. A little energy already opens the door quite wide.`, `答えは $\\sqrt{${k}} = ${f3(Math.sqrt(k))}$ 倍です。わずかなエネルギーで、門はかなり広く開きます。`]], set: { view: 0 },
      }; }
      if (form === 1) { const v0 = r.pick([0.1, 0.12, 0.15, 0.2]), d = r.pick([0.004, 0.006, 0.008]), v = v0 - Math.sqrt(v0 * v0 - d); return {
        q: [`A craft has just entered the Moon’s side with $C = C(L_1) - ${n(d, 3)}$ and moves at speed $${n(v0)}$. By how much must it brake there to shut the door behind it?`, `$C = C(L_1) - ${n(d, 3)}$ の探査機が月の側に入ったばかりで、速さは $${n(v0)}$ です。背後の門を閉じるには、そこで速さをどれだけ落とせばよいですか。`],
        a: { type: 'num', v, rel: 0.02 }, hint: ['$C$ must rise by the opening, so $v^2$ must fall by as much.', '$C$ を開きの分だけ増やす必要があるので、$v^2$ を同じだけ減らします。'],
        sol: [[`The new speed satisfies $w^2 = ${n(v0)}^2 - ${n(d, 3)} = ${f4(v0 * v0 - d)}$, so $w = ${f4(Math.sqrt(v0 * v0 - d))}$.`, `新しい速さは $w^2 = ${n(v0)}^2 - ${n(d, 3)} = ${f4(v0 * v0 - d)}$ を満たすので、$w = ${f4(Math.sqrt(v0 * v0 - d))}$ です。`], [`The brake is $${f4(v)}$ units, about $${sig(v * U0 * 1000, 2)}$ m/s. Braking where the craft is faster would cost even less.`, `減速は $${f4(v)}$ 単位、約 $${sig(v * U0 * 1000, 2)}$ m/s です。もっと速く動いているところで減速すれば、さらに少なくてすみます。`]], set: { view: 0, dC: d },
      }; }
      const y = r.pick([20000, 25000, 30000, 35000]), D = 449000, v = (Math.atan(y / D) * 180) / Math.PI;
      return {
        q: [`A craft on a halo orbit near $L_2$ is $449{,}000$ km from the Earth and $${big(y)}$ km to the side of the line through the Moon. How far from the center of the Moon does it appear in the sky, in degrees?`, `$L_2$ の近くのハロー軌道にいる探査機が、地球から $449{,}000$ km、月を通る直線から横に $${big(y)}$ km のところにいます。地球から見て、月の中心から何度離れて見えますか。`],
        a: { type: 'num', v, rel: 0.01, unit: ['°', '°'] }, hint: ['The tangent of the angle is the sideways distance over the distance along the line.', '角度の正接は、横の距離を直線に沿った距離で割ったものです。'],
        sol: [[`$\\tan\\alpha = ${big(y)}/449{,}000 = ${f4(y / D)}$, so $\\alpha = ${f3(v)}^\\circ$.`, `$\\tan\\alpha = ${big(y)}/449{,}000 = ${f4(y / D)}$ なので $\\alpha = ${f3(v)}^\\circ$ です。`], ['The Moon’s disc has a radius of only about $0.26^\\circ$, so the craft is far from being hidden.', '月の円盤の半径は約 $0.26^\\circ$ しかないので、探査機が隠れる心配はありません。']], set: { view: 1 },
      };
    },
  ];
})();
