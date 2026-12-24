'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const PI = Math.PI, rad = (d) => (d * PI) / 180, f3 = (x) => n(x, 3), f4 = (x) => n(x, 4);
  const yes = ['Yes', 'はい'], no = ['No', 'いいえ'];

  /* ---------------- 1. catenoid to helicoid ---------------- */
  Q['ms-associate'] = [
    (r) => {
      const form = r.int(0, 2), th = r.pick([20, 30, 40, 45, 50, 60, 70, 75, 80]);
      if (form === 0) {
        const v = 2 * PI * Math.sin(rad(th));
        return {
          q: [`The catenoid is bent through $\\theta = ${th}^\\circ$. How far does its neck, once a circle of length $2\\pi$, now climb along the axis?`, `カテノイドを $\\theta = ${th}^\\circ$ だけ曲げました。もとは長さ $2\\pi$ の円だった首は、軸に沿ってどれだけ上りますか。`],
          a: { type: 'num', v, show: `2\\pi\\sin ${th}^\\circ` },
          hint: ['Put $v = 0$ in the third coordinate, $v\\cos\\theta + u\\sin\\theta$, and let $u$ run through $2\\pi$.', '第 3 座標 $v\\cos\\theta + u\\sin\\theta$ で $v = 0$ とし、$u$ を $2\\pi$ だけ動かします。'],
          sol: [['On the neck the height is $u\\sin\\theta$, and $u$ runs through $2\\pi$.', '首の上での高さは $u\\sin\\theta$ で、$u$ は $2\\pi$ だけ動きます。'], [`So the climb is $2\\pi\\sin ${th}^\\circ = ${f4(v)}$, the vertical side of the triangle whose hypotenuse is the ribbon of length $2\\pi$.`, `したがって上りは $2\\pi\\sin ${th}^\\circ = ${f4(v)}$ です。長さ $2\\pi$ のリボンを斜辺とする三角形の縦の辺にあたります。`]],
          set: { theta: th },
        };
      }
      if (form === 1) {
        const k = r.pick([2, 3, 4, 5, 8, 10]);
        return {
          q: [`At a point of a minimal surface one principal curvature is $${k}$. What is the Gaussian curvature there?`, `極小曲面のある点で、一方の主曲率が $${k}$ です。そこでのガウス曲率はいくつですか。`],
          a: { type: 'int', v: -k * k },
          hint: ['The mean curvature is zero.', '平均曲率は 0 です。'],
          sol: [[`$H = \\tfrac12(\\kappa_1 + \\kappa_2) = 0$ gives $\\kappa_2 = -${k}$.`, `$H = \\tfrac12(\\kappa_1 + \\kappa_2) = 0$ から $\\kappa_2 = -${k}$ です。`], [`So $K = \\kappa_1\\kappa_2 = -${k * k}$. On a minimal surface $K$ is never positive: every point is a saddle or flat.`, `したがって $K = \\kappa_1\\kappa_2 = -${k * k}$ です。極小曲面では $K$ は正になりません。どの点も鞍か平坦です。`]],
        };
      }
      return {
        q: ['While the catenoid bends into the helicoid, which of these changes at a given point of the surface?', 'カテノイドがヘリコイドへ曲がるあいだ、曲面上の決まった点で変わるのはどれですか。'],
        a: { type: 'choice', opts: [['the principal directions', '主方向'], ['the Gaussian curvature', 'ガウス曲率'], ['the unit normal', '単位法線'], ['the lengths of curves through it', 'そこを通る曲線の長さ']], v: 0 },
        hint: ['The metric and the normal do not contain $\\theta$.', '計量と法線には $\\theta$ が含まれません。'],
        sol: [['The metric $\\cosh^2v\\,(du^2 + dv^2)$ and the normal are free of $\\theta$, so lengths, $K$ and $N$ stay.', '計量 $\\cosh^2v\\,(du^2 + dv^2)$ と法線は $\\theta$ によらないので、長さ、$K$、$N$ は変わりません。'], ['The normal curvature $-\\cos(2\\varphi + \\theta)/\\cosh^2v$ does contain $\\theta$: the principal directions turn by $\\theta/2$.', '法曲率 $-\\cos(2\\varphi + \\theta)/\\cosh^2v$ は $\\theta$ を含みます。主方向は $\\theta/2$ だけ回ります。']],
      };
    },
    (r) => {
      const form = r.int(0, 2), v = r.pick([0.3, 0.4, 0.5, 0.6, 0.8, 1, 1.2]), c = Math.cosh(v);
      if (form === 0) return {
        q: [`Find the Gaussian curvature of the catenoid $(\\cosh v\\cos u, \\cosh v\\sin u, v)$ on the circle $v = ${v}$, to four decimals.`, `カテノイド $(\\cosh v\\cos u, \\cosh v\\sin u, v)$ の円 $v = ${v}$ 上のガウス曲率を小数第 4 位まで求めてください。`],
        a: { type: 'num', v: -1 / c ** 4, tol: 0.00015 },
        hint: ['$K = -1/\\cosh^4 v$.', '$K = -1/\\cosh^4 v$ です。'],
        sol: [[`$\\cosh ${v} = ${f4(c)}$, and the principal curvatures are $\\pm 1/\\cosh^2v = \\pm${f4(1 / c ** 2)}$.`, `$\\cosh ${v} = ${f4(c)}$ で、主曲率は $\\pm 1/\\cosh^2v = \\pm${f4(1 / c ** 2)}$ です。`], [`Their product is $K = ${f4(-1 / c ** 4)}$. The matching point of the helicoid has the same value.`, `その積は $K = ${f4(-1 / c ** 4)}$ です。ヘリコイドの対応する点でも同じ値です。`]],
      };
      const th = r.pick([20, 30, 40, 60, 80, 90]), ph = r.pick([0, 15, 30, 45, 60]), k = -Math.cos(rad(2 * ph + th)) / c ** 2;
      if (form === 1) return {
        q: [`At $\\theta = ${th}^\\circ$ and $v = ${v}$, find the normal curvature in the direction $\\varphi = ${ph}^\\circ$, to three decimals.`, `$\\theta = ${th}^\\circ$、$v = ${v}$ で、方向 $\\varphi = ${ph}^\\circ$ の法曲率を小数第 3 位まで求めてください。`],
        a: { type: 'num', v: k, tol: 0.0015 },
        hint: ['$\\kappa_n(\\varphi) = -\\cos(2\\varphi + \\theta)/\\cosh^2 v$.', '$\\kappa_n(\\varphi) = -\\cos(2\\varphi + \\theta)/\\cosh^2 v$ です。'],
        sol: [[`$2\\varphi + \\theta = ${2 * ph + th}^\\circ$ and $\\cosh^2 ${v} = ${f4(c * c)}$.`, `$2\\varphi + \\theta = ${2 * ph + th}^\\circ$、$\\cosh^2 ${v} = ${f4(c * c)}$ です。`], [`So $\\kappa_n = -\\cos ${2 * ph + th}^\\circ/${f4(c * c)} = ${f4(k)}$. The perpendicular direction has the opposite value, which is what $H = 0$ says.`, `したがって $\\kappa_n = -\\cos ${2 * ph + th}^\\circ/${f4(c * c)} = ${f4(k)}$ です。直交する方向では符号が逆の値になり、これが $H = 0$ の意味です。`]],
        set: { theta: th },
      };
      const a = 2 * PI * c;
      return {
        q: [`After bending through $\\theta = ${th}^\\circ$, how long is the curve that was the circle $v = ${v}$ of the catenoid? Give three decimals.`, `$\\theta = ${th}^\\circ$ だけ曲げた後、カテノイドの円 $v = ${v}$ だった曲線の長さはいくつですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: a, tol: 0.006 },
        hint: ['Does the bending change lengths?', '曲げると長さは変わりますか。'],
        sol: [['The metric is the same for every $\\theta$, so the length is that of the original circle, whose radius is $\\cosh v$.', '計量はどの $\\theta$ でも同じなので、長さはもとの円と同じです。円の半径は $\\cosh v$ です。'], [`$2\\pi\\cosh ${v} = ${f4(a)}$, whatever $\\theta$ is.`, `$2\\pi\\cosh ${v} = ${f4(a)}$ で、$\\theta$ によりません。`]],
        set: { theta: th },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['Give the Gaussian curvature of the helicoid $(\\sinh v\\sin u, -\\sinh v\\cos u, u)$ as a function of $s = \\sinh v$, the signed distance from the axis.', 'ヘリコイド $(\\sinh v\\sin u, -\\sinh v\\cos u, u)$ のガウス曲率を、軸からの符号付き距離 $s = \\sinh v$ の関数として答えてください。'],
        a: { type: 'expr', v: '-1/(1+s^2)^2', vars: ['s'], lhs: ['$K(s) =$', '$K(s) =$'] },
        hint: ['$\\cosh^2v = 1 + \\sinh^2v$.', '$\\cosh^2v = 1 + \\sinh^2v$ です。'],
        sol: [['The bending keeps $K = -1/\\cosh^4v$ from the catenoid.', '曲げてもカテノイドの $K = -1/\\cosh^4v$ がそのまま保たれます。'], ['With $\\cosh^2v = 1 + s^2$ this is $K = -1/(1 + s^2)^2$: strongest on the axis, fading like $1/s^4$ far out.', '$\\cosh^2v = 1 + s^2$ なので $K = -1/(1 + s^2)^2$ です。軸の上で最も強く、遠くでは $1/s^4$ のように弱まります。']],
        set: { theta: 90 },
      };
      if (form === 1) {
        const c = r.pick([0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.75, 0.8]), th = (Math.acos(c) * 180) / PI, up = f3(2 * PI * Math.sqrt(1 - c * c));
        return {
          q: [`At what bending angle $\\theta$ between $0^\\circ$ and $90^\\circ$ has the neck become a helix of radius $${c}$? Answer in degrees, to one decimal.`, `首が半径 $${c}$ のらせんになるのは、$0^\\circ$ から $90^\\circ$ までのどの曲げ角 $\\theta$ のときですか。度で小数第 1 位まで答えてください。`],
          a: { type: 'num', v: th, tol: 0.06 },
          hint: ['The radius of the neck is $\\cos\\theta$.', '首の半径は $\\cos\\theta$ です。'],
          sol: [['At $v = 0$ the point is $(\\cos\\theta\\cos u, \\cos\\theta\\sin u, u\\sin\\theta)$, a helix of radius $\\cos\\theta$.', '$v = 0$ での点は $(\\cos\\theta\\cos u, \\cos\\theta\\sin u, u\\sin\\theta)$ で、半径 $\\cos\\theta$ のらせんです。'], [`$\\theta = \\arccos ${c} = ${n(th, 2)}^\\circ$, where it climbs $2\\pi\\sin\\theta = ${up}$ in one turn.`, `$\\theta = \\arccos ${c} = ${n(th, 2)}^\\circ$ です。このとき 1 回転で $2\\pi\\sin\\theta = ${up}$ だけ上ります。`]],
          set: { theta: Math.round(th) },
        };
      }
      const k = r.int(2, 9);
      return {
        q: [`A minimal surface is enlarged $${k}$ times and stays minimal. By what factor is its Gaussian curvature multiplied?`, `極小曲面を $${k}$ 倍に拡大すると、極小のままです。ガウス曲率は何倍になりますか。`],
        a: { type: 'num', v: 1 / (k * k), show: `1/${k * k}` },
        hint: ['A curvature of a curve is one over a length.', '曲線の曲率は長さの逆数です。'],
        sol: [[`Every principal curvature is divided by $${k}$, so their sum stays $0$.`, `主曲率はどれも $${k}$ で割られるので、和は $0$ のままです。`], [`The product $K$ is divided by $${k}^2 = ${k * k}$. The integral $\\int K\\,dA$ does not change, because areas grow by the same factor.`, `積 $K$ は $${k}^2 = ${k * k}$ で割られます。面積が同じ倍率で増えるので、積分 $\\int K\\,dA$ は変わりません。`]],
      };
    },
  ];

  /* ---------------- 2. Weierstrass representation ---------------- */
  Q['ms-weierstrass'] = [
    (r) => {
      if (r.int(0, 1) === 0) {
        const x = r.pick([0.5, 1, 1.5, 2, 3]), y = r.pick([0, 0.5, 1, 2]), q = x * x + y * y, g = `${x}${y ? ` + ${y === 1 ? '' : y}i` : ''}`;
        return {
          q: [`At a point of a minimal surface $g = ${g}$. Find the third component of the unit normal $N$.`, `極小曲面のある点で $g = ${g}$ です。単位法線 $N$ の第 3 成分を求めてください。`],
          a: { type: 'num', v: (q - 1) / (q + 1), tol: 0.002 },
          hint: ['$N_3 = (|g|^2 - 1)/(|g|^2 + 1)$.', '$N_3 = (|g|^2 - 1)/(|g|^2 + 1)$ です。'],
          sol: [[`$|g|^2 = ${n(q)}$.`, `$|g|^2 = ${n(q)}$ です。`], [`$N_3 = (${n(q)} - 1)/(${n(q)} + 1) = ${f4((q - 1) / (q + 1))}$. It is negative where $|g| < 1$, zero where $|g| = 1$ and positive where $|g| > 1$.`, `$N_3 = (${n(q)} - 1)/(${n(q)} + 1) = ${f4((q - 1) / (q + 1))}$ です。$|g| < 1$ で負、$|g| = 1$ で 0、$|g| > 1$ で正になります。`]],
        };
      }
      const x = r.pick([0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1]), v = 1 + x * x;
      return {
        q: [`For Enneper's surface, $f = 2$ and $g = z$. By what factor are small lengths stretched at $|z| = ${x}$?`, `エネパー曲面では $f = 2$、$g = z$ です。$|z| = ${x}$ で、小さな長さは何倍に伸びますか。`],
        a: { type: 'num', v },
        hint: ['The stretch is $\\tfrac12|f|(1 + |g|^2)$.', '伸びは $\\tfrac12|f|(1 + |g|^2)$ です。'],
        sol: [[`$\\tfrac12\\cdot2\\,(1 + ${x}^2) = ${n(v)}$.`, `$\\tfrac12\\cdot2\\,(1 + ${x}^2) = ${n(v)}$ です。`], ['The factor is the same in every direction, which is why small squares stay square.', '倍率はどの方向でも同じなので、小さな正方形は正方形のままです。']],
        set: { kind: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const x = r.pick([0.3, 0.4, 0.5, 0.6, 0.8, 0.9, 1.2, 1.5, 1.8]), v = (4 * x * x) / (1 + x * x);
        return {
          q: [`The normals of Enneper's surface over $|z| \\le ${x}$ cover an area $A\\pi$ of the unit sphere. Find $A$.`, `エネパー曲面の $|z| \\le ${x}$ の部分の法線は、単位球面の面積 $A\\pi$ を覆います。$A$ を求めてください。`],
          a: { type: 'num', v, tol: 0.003 },
          hint: ['The spherical cap that projects to $|g| \\le r$ has area $4\\pi r^2/(1 + r^2)$.', '$|g| \\le r$ に射影される球帽の面積は $4\\pi r^2/(1 + r^2)$ です。'],
          sol: [[`$A = 4\\cdot${n(x * x)}/${n(1 + x * x)} = ${f4(v)}$.`, `$A = 4\\cdot${n(x * x)}/${n(1 + x * x)} = ${f4(v)}$ です。`], x < 1 ? ['This is below $2$, less than half the sphere, so the soap film is stable.', '$2$ より小さく、半球に満たないので、石けん膜は安定です。'] : ['This is above $2$, more than half the sphere, and the film is unstable.', '$2$ より大きく、半球を越えていて、膜は不安定です。']],
          set: { kind: 0, r: x },
        };
      }
      if (form === 1) {
        const x = r.pick([0.2, 0.4, 0.5, 0.6, 0.8, 1]), v = -4 / (1 + x * x) ** 4, h = f4(2 / (1 + x * x) ** 2);
        return {
          q: [`For Enneper's surface ($f = 2$, $g = z$) find the Gaussian curvature at $|z| = ${x}$.`, `エネパー曲面（$f = 2$、$g = z$）の $|z| = ${x}$ でのガウス曲率を求めてください。`],
          a: { type: 'num', v, tol: 0.004 },
          hint: ["$K = -\\left(4|g'|/(|f|(1 + |g|^2)^2)\\right)^2$.", "$K = -\\left(4|g'|/(|f|(1 + |g|^2)^2)\\right)^2$ です。"],
          sol: [[`$4\\cdot1/(2\\cdot${n(1 + x * x)}^2) = ${h}$.`, `$4\\cdot1/(2\\cdot${n(1 + x * x)}^2) = ${h}$ です。`], [`Squared, with a minus sign: $K = ${f4(v)}$. It is $-4$ at the center and fades quickly outward.`, `2 乗して負号を付けると $K = ${f4(v)}$ です。中心では $-4$ で、外へ向かって急に弱まります。`]],
          set: { kind: 0 },
        };
      }
      const x = r.pick([0.2, 0.3, 0.5, 0.6, 0.8, 0.9]), v = 2 * Math.atan(x);
      return {
        q: [`For Scherk's surface $x_1 = 2\\operatorname{Re}\\arctan z$. Find $x_1$ at the real point $z = ${x}$, to three decimals.`, `シェルク曲面では $x_1 = 2\\operatorname{Re}\\arctan z$ です。実数の点 $z = ${x}$ での $x_1$ を小数第 3 位まで求めてください。`],
        a: { type: 'num', v, tol: 0.0015 },
        hint: ['For real $z$ the arctangent is the ordinary one, in radians.', '$z$ が実数なら普通の逆正接（ラジアン）です。'],
        sol: [[`$2\\arctan ${x} = ${f4(v)}$.`, `$2\\arctan ${x} = ${f4(v)}$ です。`], ['As $z \\to 1$ it tends to $\\pi/2$: the surface stands over the square $|x_1|, |x_2| < \\pi/2$.', '$z \\to 1$ で $\\pi/2$ に近づきます。曲面は正方形 $|x_1|, |x_2| < \\pi/2$ の上に立っています。']],
        set: { kind: 2 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.pick([0.4, 0.5, 0.8, 1, 1.2, 1.6, 2, 2.4, 2.5, 3]), x = Math.sqrt(a / (4 - a));
        return {
          q: [`How large must the disc $|z| \\le r$ be for the normals of Enneper's surface to cover an area $${n(a)}\\pi$ of the sphere? Give $r$ to three decimals.`, `エネパー曲面の法線が球面の面積 $${n(a)}\\pi$ を覆うには、円板 $|z| \\le r$ の半径はいくつ必要ですか。$r$ を小数第 3 位まで答えてください。`],
          a: { type: 'num', v: x, tol: 0.0015 },
          hint: ['Solve $4r^2/(1 + r^2) = A$ for $r^2$.', '$4r^2/(1 + r^2) = A$ を $r^2$ について解きます。'],
          sol: [[`$4r^2 = ${n(a)}(1 + r^2)$ gives $r^2 = ${n(a)}/${n(4 - a)}$.`, `$4r^2 = ${n(a)}(1 + r^2)$ から $r^2 = ${n(a)}/${n(4 - a)}$ です。`], [`$r = ${f4(x)}$. The whole plane would cover $4\\pi$, the sphere without one point.`, `$r = ${f4(x)}$ です。平面全体なら、1 点を除く球面 $4\\pi$ を覆います。`]],
          set: { kind: 0, r: Math.round(x * 100) / 100 },
        };
      }
      if (form === 1) {
        const m = r.int(1, 5);
        return {
          q: [`Take $f = 2$ and $g = z^{${m}}$. Give the third coordinate $x_3$ of the surface at the real point $z = t$, with $x_3 = 0$ at $t = 0$.`, `$f = 2$、$g = z^{${m}}$ とします。実数の点 $z = t$ での第 3 座標 $x_3$ を、$t = 0$ で $x_3 = 0$ として答えてください。`],
          a: { type: 'expr', v: `2*t^${m + 1}/${m + 1}`, vars: ['t'], lhs: ['$x_3(t) =$', '$x_3(t) =$'] },
          hint: ['$x_3 = \\operatorname{Re}\\int fg\\,dz$.', '$x_3 = \\operatorname{Re}\\int fg\\,dz$ です。'],
          sol: [[`$\\int 2z^{${m}}\\,dz = 2z^{${m + 1}}/${m + 1}$.`, `$\\int 2z^{${m}}\\,dz = 2z^{${m + 1}}/${m + 1}$ です。`], [`At $z = t$ this is $2t^{${m + 1}}/${m + 1}$. Going round the center, $\\operatorname{Re}z^{${m + 1}}$ rises and falls $${m + 1}$ times: a saddle with $${m + 1}$ valleys.`, `$z = t$ では $2t^{${m + 1}}/${m + 1}$ です。中心を一周すると $\\operatorname{Re}z^{${m + 1}}$ は $${m + 1}$ 回上下し、谷が $${m + 1}$ つある鞍になります。`]],
          ...(m < 3 ? { set: { kind: m - 1 } } : {}),
        };
      }
      return r.int(0, 1) ? {
        q: ["Enneper's surface over $|z| \\le 1.3$ has $H = 0$ everywhere. Would a soap film stay in that shape?", '$|z| \\le 1.3$ のエネパー曲面はいたるところ $H = 0$ です。石けん膜はその形にとどまりますか。'],
        a: { type: 'choice', opts: [yes, no], v: 1, fixed: true },
        hint: ['$H = 0$ makes the area stationary. Is it a minimum?', '$H = 0$ は面積が停留することを意味します。極小でしょうか。'],
        sol: [['The normals cover $4\\pi\\cdot1.69/2.69 \\approx 2.51\\pi$, more than half the sphere, and past $r = 1$ some small push lowers the area.', '法線は $4\\pi\\cdot1.69/2.69 \\approx 2.51\\pi$ を覆い、半球を越えています。$r = 1$ を過ぎると、面積を減らす小さな押し方が存在します。'], ['So the surface is minimal but unstable, and the film moves to a neighbor of smaller area.', 'したがって極小ですが不安定で、膜は面積のより小さい別の形へ移ります。']],
        set: { kind: 0, r: 1.3 },
      } : {
        q: ['Multiplying $f$ by $e^{i\\theta}$ and leaving $g$ alone changes which of these?', '$g$ はそのままで $f$ に $e^{i\\theta}$ を掛けると、次のどれが変わりますか。'],
        a: { type: 'choice', opts: [['the position in space', '空間内での位置'], ['the metric', '計量'], ['the Gaussian curvature', 'ガウス曲率'], ['the normal at each point', '各点での法線']], v: 0 },
        hint: ['Metric and curvature contain only $|f|$.', '計量と曲率には $|f|$ しか現れません。'],
        sol: [['$|e^{i\\theta}f| = |f|$, so the metric and $K$ stay, and $N$ depends on $g$ alone.', '$|e^{i\\theta}f| = |f|$ なので計量と $K$ は変わらず、$N$ は $g$ だけで決まります。'], ['Only the way the surface sits in space changes: this is the bending of the catenoid into the helicoid.', '変わるのは空間内での姿だけです。カテノイドをヘリコイドへ曲げる変形がこれです。']],
      };
    },
  ];

  /* ---------------- 3. periodic surfaces ---------------- */
  const NM = [['Schwarz P', 'シュワルツ P 曲面', 6, -4, 2.345103], ['Schwarz D', 'シュワルツ D 曲面', 4, -16, 3.837785], ['gyroid', 'ジャイロイド', 3, -8, 3.091444]];
  Q['ms-gyroid'] = [
    (r) => {
      const k = r.int(0, 2), S = NM[k], A = n(S[4], 4);
      if (r.int(0, 2) === 0) return {
        q: [`How many tunnels meet at each junction of one tunnel system of the ${S[0]} surface?`, `${S[1]}の一方のトンネル網では、分岐点ごとに何本のトンネルが集まりますか。`],
        a: { type: 'int', v: S[2] },
        hint: ['Look at the rods in the figure.', '図の棒を見てください。'],
        sol: [[['The rods of P form a cubic lattice.', 'P の棒は立方格子を作ります。'], ['The rods of D follow the bonds of diamond.', 'D の棒はダイヤモンドの結合をたどります。'], ['The rods of the gyroid branch in threes, in one plane at each junction.', 'ジャイロイドの棒は、分岐点ごとに 1 つの平面内で 3 本に分かれます。']][k], [`So $${S[2]}$ tunnels meet at each junction.`, `したがって分岐点ごとに $${S[2]}$ 本が集まります。`]],
        set: { surf: k, show: 2 },
      };
      const m = r.int(2, 5), a = r.int(2, 9), v = S[4] * m ** 3 * a * a;
      return {
        q: [`One cubic cell of the ${S[0]} surface of edge $a$ has area $${A}\\,a^2$. Find the area in a cube of $${m}\\times${m}\\times${m}$ cells with $a = ${a}$ mm, in mm².`, `${S[1]}の一辺 $a$ の立方体セルの面積は $${A}\\,a^2$ です。$a = ${a}$ mm のセルを $${m}\\times${m}\\times${m}$ 個並べた立方体の中の面積を mm² で求めてください。`],
        a: { type: 'num', v },
        hint: ['Count the cells first.', 'まずセルの数を数えます。'],
        sol: [[`There are $${m ** 3}$ cells, each with area $${A}\\cdot${a * a} = ${n(S[4] * a * a, 2)}$ mm².`, `セルは $${m ** 3}$ 個で、1 個の面積は $${A}\\cdot${a * a} = ${n(S[4] * a * a, 2)}$ mm² です。`], [`Together $${n(v, 1)}$ mm². At fixed total size the area grows in proportion to the number of cells per edge.`, `合計で $${n(v, 1)}$ mm² です。全体の大きさを固定すると、面積は一辺あたりのセル数に比例して増えます。`]],
        set: { surf: k },
      };
    },
    (r) => {
      const form = r.int(0, 2), k = r.int(0, 2), S = NM[k], A = n(S[4], 4);
      if (form === 0) return {
        q: [`The ${S[0]} surface has Euler characteristic $\\chi = ${S[3]}$ per cubic cell. Write $\\int K\\,dA$ over one cell as $c\\,\\pi$ and find $c$.`, `${S[1]}のオイラー標数は立方体セルあたり $\\chi = ${S[3]}$ です。1 つのセルでの $\\int K\\,dA$ を $c\\,\\pi$ と書くとき、$c$ を求めてください。`],
        a: { type: 'int', v: 2 * S[3] },
        hint: ['Gluing opposite faces of the cell closes the surface; use Gauss and Bonnet.', 'セルの向かい合う面を貼り合わせると閉曲面になります。ガウス・ボネの定理を使います。'],
        sol: [['For a closed surface $\\int K\\,dA = 2\\pi\\chi$.', '閉曲面では $\\int K\\,dA = 2\\pi\\chi$ です。'], [`So the integral is $2\\pi\\cdot(${S[3]}) = ${2 * S[3]}\\pi$. The tunnels cost negative curvature.`, `したがって積分は $2\\pi\\cdot(${S[3]}) = ${2 * S[3]}\\pi$ です。トンネルは負の曲率を必要とします。`]],
        set: { surf: k },
      };
      if (form === 1) {
        const u = r.pick([[30, 60], [45, 45], [60, 30], [20, 70], [90, 0], [0, 90]]), w = r.pick([0, 30, 45, 60, 90]), s = (d) => Math.sin(rad(d)), c = (d) => Math.cos(rad(d));
        const p = [s(u[0]) * c(u[1]), s(u[1]) * c(w), s(w) * c(u[0])], v = p[0] + p[1] + p[2], pt = `(${u[0]}^\\circ, ${u[1]}^\\circ, ${w}^\\circ)`;
        return {
          q: [`Evaluate $F = \\sin x\\cos y + \\sin y\\cos z + \\sin z\\cos x$ at $(x, y, z) = ${pt}$. Its sign tells which tunnel system the point lies in.`, `$(x, y, z) = ${pt}$ で $F = \\sin x\\cos y + \\sin y\\cos z + \\sin z\\cos x$ の値を求めてください。符号は、点がどちらのトンネル網にあるかを示します。`],
          a: { type: 'num', v, tol: 0.003 },
          hint: ['Compute the three products one at a time.', '3 つの積を 1 つずつ計算します。'],
          sol: [[`The products are $${f4(p[0])}$, $${f4(p[1])}$ and $${f4(p[2])}$.`, `3 つの積は $${f4(p[0])}$、$${f4(p[1])}$、$${f4(p[2])}$ です。`], [`$F = ${f4(v)}$, which is positive. The largest value, $1.5$, is reached at the junction $(45^\\circ, 45^\\circ, 45^\\circ)$.`, `$F = ${f4(v)}$ で、正です。最大値 $1.5$ は分岐点 $(45^\\circ, 45^\\circ, 45^\\circ)$ でとります。`]],
          set: { surf: 2 },
        };
      }
      const a = r.pick([100, 150, 200, 250, 331, 400, 500]), v = (S[4] / (a * 1e-9)) * 1e-6;
      return {
        q: [`A material is divided by a ${S[0]} surface of cubic period $a = ${a}$ nm. How many square meters of surface does $1$ cm³ contain? Use $${A}\\,a^2$ per cell and give two decimals.`, `立方体の周期 $a = ${a}$ nm の${S[1]}で仕切られた材料があります。$1$ cm³ の中に何平方メートルの曲面が入りますか。セルあたり $${A}\\,a^2$ として、小数第 2 位まで答えてください。`],
        a: { type: 'num', v, tol: 0.02 + v * 0.002 },
        hint: ['Area per volume is the area of a cell divided by $a^3$.', '体積あたりの面積は、セルの面積を $a^3$ で割ったものです。'],
        sol: [[`Area per volume is $${A}/a = ${A}/(${a}\\times10^{-9}\\text{ m})$.`, `体積あたりの面積は $${A}/a = ${A}/(${a}\\times10^{-9}\\text{ m})$ です。`], [`Times $10^{-6}$ m³ that is $${n(v, 2)}$ m². Halving the period doubles it.`, `$10^{-6}$ m³ を掛けると $${n(v, 2)}$ m² です。周期を半分にすると 2 倍になります。`]],
        set: { surf: k },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const p = 2.1565156475 / 1.6857503548, k = r.int(0, 2), v = [3 / p, 3 * p, 1.5 * (p + 1 / p)][k], e = ['3/\\rho', '3\\rho', '\\tfrac32\\left(\\rho + 1/\\rho\\right)'][k];
        return {
          q: [`With $K(\\tfrac14) = 1.68575$, $K(\\tfrac34) = 2.15652$ and $\\rho = K(\\tfrac34)/K(\\tfrac14)$, compute the exact area $${e}$ of the ${NM[k][0]} surface per cubic cell of edge $1$, to three decimals.`, `$K(\\tfrac14) = 1.68575$、$K(\\tfrac34) = 2.15652$、$\\rho = K(\\tfrac34)/K(\\tfrac14)$ として、${NM[k][1]}の一辺 $1$ の立方体セルあたりの厳密な面積 $${e}$ を小数第 3 位まで計算してください。`],
          a: { type: 'num', v, tol: 0.0015 },
          hint: ['Form the ratio $\\rho$ first.', 'まず比 $\\rho$ を求めます。'],
          sol: [['$\\rho = 2.15652/1.68575 = 1.27926$ and $1/\\rho = 0.78170$.', '$\\rho = 2.15652/1.68575 = 1.27926$、$1/\\rho = 0.78170$ です。'], [`The area is $${n(v, 4)}$. The gyroid value is the mean of the other two.`, `面積は $${n(v, 4)}$ です。ジャイロイドの値はほかの 2 つの平均になっています。`]],
          set: { surf: k },
        };
      }
      if (form === 1) {
        const g = r.int(3, 9);
        return {
          q: [`Glue the opposite faces of a repeating cell and the periodic minimal surface in it closes up into a surface of genus $${g}$. How often do its normals cover the unit sphere?`, `繰り返しのセルの向かい合う面を貼り合わせると、中の周期極小曲面は種数 $${g}$ の閉曲面になります。その法線は単位球面を何回覆いますか。`],
          a: { type: 'int', v: g - 1 },
          hint: ['On a minimal surface the covered area is $-\\int K\\,dA$, and the sphere has area $4\\pi$.', '極小曲面では覆う面積は $-\\int K\\,dA$ で、球面の面積は $4\\pi$ です。'],
          sol: [[`$\\int K\\,dA = 2\\pi\\chi = 2\\pi(2 - 2\\cdot${g}) = ${4 - 4 * g}\\pi$.`, `$\\int K\\,dA = 2\\pi\\chi = 2\\pi(2 - 2\\cdot${g}) = ${4 - 4 * g}\\pi$ です。`], [`Divided by $4\\pi$ this is $${g - 1}$ coverings. For P, D and G, of genus $3$ in the smallest cell, it is $2$.`, `$4\\pi$ で割ると $${g - 1}$ 回です。最小のセルで種数 $3$ の P、D、G では $2$ 回です。`]],
        };
      }
      return r.int(0, 1) ? {
        q: ['One blue tunnel and one orange tunnel lie side by side in a gyroid. Can a path lead from one to the other without crossing the surface?', 'ジャイロイドの中で、青いトンネルとオレンジのトンネルが隣り合っています。曲面を横切らずに一方から他方へ行く道はありますか。'],
        a: { type: 'choice', opts: [yes, no], v: 1, fixed: true },
        hint: ['Follow the sign of $F$ along the path.', '道に沿った $F$ の符号を考えます。'],
        sol: [['$F$ is continuous, positive in one system and negative in the other.', '$F$ は連続で、一方の網で正、もう一方で負です。'], ['A path between them must pass through $F = 0$, which is the surface.', '両者を結ぶ道は必ず $F = 0$、つまり曲面を通ります。']],
        set: { surf: 2 },
      } : {
        q: ['Which operation carries a patch of the D surface into a patch of the gyroid without stretching it?', 'D 曲面の一部を、伸び縮みなしにジャイロイドの一部へ移す操作はどれですか。'],
        a: { type: 'choice', opts: [['multiplying $f$ by $e^{i\\theta}$', '$f$ に $e^{i\\theta}$ を掛ける'], ['enlarging it by $\\rho$', '$\\rho$ 倍に拡大する'], ['pushing it along its normal', '法線方向に押し出す'], ['turning it by $38^\\circ$ about an axis', '軸のまわりに $38^\\circ$ 回す']], v: 0 },
        hint: ['Think of the catenoid and the helicoid.', 'カテノイドとヘリコイドを思い出してください。'],
        sol: [['P, D and G share $g$ and differ only by a factor $e^{i\\theta}$ in $f$, which leaves the metric alone.', 'P、D、G は $g$ が同じで、$f$ が因子 $e^{i\\theta}$ だけ異なり、これは計量を変えません。'], ['The gyroid sits at $\\theta \\approx 38.01^\\circ$. This is a bending, not a rotation in space.', 'ジャイロイドは $\\theta \\approx 38.01^\\circ$ にあります。これは空間での回転ではなく、曲げる変形です。']],
        set: { surf: 2 },
      };
    },
  ];
})();
