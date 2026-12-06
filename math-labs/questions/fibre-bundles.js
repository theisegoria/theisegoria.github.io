'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, frac } = P.util;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const wrap180 = (d) => { const b = ((((d + 180) % 360) + 360) % 360) - 180; return b <= -180 + 1e-9 ? 180 : b; };
  const YES = ['Yes', 'はい'], NO = ['No', 'いいえ'];
  const twistJa = (k) => (k === 0 ? 'ねじれなし' : `半ひねり ${k} 回`);
  const twistEn = (k) => (k === 0 ? 'no twist' : k === 1 ? 'one half twist' : `${k} half twists`);

  /* ---------------- bundle-mobius ---------------- */
  // sign changes along s0, s1, s2, s3, eps s0: the least number of zeros forced by the four values
  const forced = (vals, eps) => { const s = [...vals, eps * vals[0]]; let c = 0; for (let i = 0; i < 4; i++) if (s[i] * s[i + 1] < 0) c++; return c; };
  const pickVal = (r) => r.pick([-0.9, -0.7, -0.5, -0.35, -0.2, 0.2, 0.35, 0.5, 0.7, 0.9]);
  Q['bundle-mobius'] = [
    (r) => {
      const form = r.int(0, 2), k = r.int(0, 7), eps = k % 2 ? -1 : 1, set = k <= 3 ? { k } : undefined;
      if (form === 0) return {
        q: [`${k === 0 ? 'A paper strip is left untwisted' : `A paper strip is given ${twistEn(k)}`} and its ends are glued. Is the resulting line bundle over the circle trivial, that is, isomorphic to the cylinder $S^1\\times\\mathbb R$?`, `${k === 0 ? '紙の帯をねじらずに' : `紙の帯に${twistJa(k)}を加えて`}両端を貼り合わせます。できる円周上の直線束は自明、つまり円柱 $S^1\\times\\mathbb R$ と同型ですか。`],
        a: { type: 'choice', opts: [YES, NO], v: eps > 0 ? 0 : 1, fixed: true },
        hint: ['Only the parity of the number of half twists matters: what does the gluing do to the fibre?', '半ひねりの回数の偶奇だけが問題です。貼り合わせはファイバーに何をしますか。'],
        sol: [[`Each half twist reverses the fibre, so the ends are glued by $g=(-1)^{${k}}=${eps > 0 ? '+1' : '-1'}$.`, `半ひねり 1 回ごとにファイバーが反転するので、両端は $g=(-1)^{${k}}=${eps > 0 ? '+1' : '-1'}$ で貼り合わされます。`], [eps > 0 ? 'Straight gluing gives the cylinder: the band may be twisted in space, but as a bundle it is trivial.' : 'Reversed gluing gives the Möbius bundle, which has no nowhere-zero section and so is not trivial.', eps > 0 ? 'まっすぐな貼り合わせからは円柱が得られます。空間ではねじれていても、束としては自明です。' : '反転した貼り合わせからはメビウス束が得られます。どこでも 0 でない切断をもたないので、自明ではありません。']],
        set,
      };
      if (form === 1) return {
        q: [`A band has ${twistEn(k)}. What is the transition function $g$ by which the fibre at $\\varphi=2\\pi$ is glued to the fibre at $\\varphi=0$, $(2\\pi,t)\\sim(0,gt)$?`, `${twistJa(k)}の帯があります。$\\varphi=2\\pi$ のファイバーを $\\varphi=0$ のファイバーに $(2\\pi,t)\\sim(0,gt)$ と貼り合わせる変換関数 $g$ はいくらですか。`],
        a: { type: 'int', v: eps },
        hint: ['A half twist turns the fibre through $180^\\circ$.', '半ひねりはファイバーを $180^\\circ$ 回します。'],
        sol: [[`${k} half twists turn the fibre through $${k}\\times180^\\circ$, so $g=(-1)^{${k}}$.`, `半ひねり ${k} 回でファイバーは $${k}\\times180^\\circ$ 回るので、$g=(-1)^{${k}}$ です。`], [`$g=${eps}$: ${eps > 0 ? 'the fibre comes back the right way up' : 'the fibre comes back upside down'}.`, `$g=${eps}$ です。${eps > 0 ? 'ファイバーは上下そのままで戻ります' : 'ファイバーは上下逆さまで戻ります'}。`]],
        set,
      };
      return {
        q: [`On a band with ${twistEn(k)}, what is the least number of zeros a continuous section can have?`, `${twistJa(k)}の帯で、連続な切断がもつ零点の個数の最小値はいくつですか。`],
        a: { type: 'int', v: eps > 0 ? 0 : 1 },
        hint: ['Compare $s(0)$ with $s(2\\pi)=g\\,s(0)$.', '$s(0)$ と $s(2\\pi)=g\\,s(0)$ を比べます。'],
        sol: [[`Here $g=${eps}$, so $s(2\\pi)=${eps > 0 ? 's(0)' : '-s(0)'}$.`, `ここでは $g=${eps}$ なので $s(2\\pi)=${eps > 0 ? 's(0)' : '-s(0)'}$ です。`], [eps > 0 ? 'A constant section $s=1$ is allowed and never vanishes, so the least number is 0.' : 'A section that starts positive must end negative, so it crosses zero at least once, and $s(\\varphi)=\\cos(\\varphi/2)$ crosses exactly once.', eps > 0 ? '定数の切断 $s=1$ が許され、決して 0 にならないので、最小値は 0 です。' : '正から出発した切断は負で終わるので少なくとも 1 回 0 を横切り、$s(\\varphi)=\\cos(\\varphi/2)$ はちょうど 1 回横切ります。']],
        set,
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(0, 3), eps = k % 2 ? -1 : 1, vals = [pickVal(r), pickVal(r), pickVal(r), pickVal(r)], m = forced(vals, eps);
        return {
          q: [`On a band with ${twistEn(k)}, a section takes the values $s(0)=${n(vals[0])}$, $s(\\pi/2)=${n(vals[1])}$, $s(\\pi)=${n(vals[2])}$, $s(3\\pi/2)=${n(vals[3])}$. At least how many zeros must it have in $[0,2\\pi)$?`, `${twistJa(k)}の帯の切断が $s(0)=${n(vals[0])}$、$s(\\pi/2)=${n(vals[1])}$、$s(\\pi)=${n(vals[2])}$、$s(3\\pi/2)=${n(vals[3])}$ をとります。$[0,2\\pi)$ に少なくともいくつの零点がありますか。`],
          a: { type: 'int', v: m },
          hint: ['Append $s(2\\pi)=g\\,s(0)$ and count the sign changes between neighbours.', '$s(2\\pi)=g\\,s(0)$ を付け加え、隣どうしの符号の変化を数えます。'],
          sol: [[`The gluing gives $s(2\\pi)=${eps}\\times${n(vals[0])}=${n(eps * vals[0])}$.`, `貼り合わせから $s(2\\pi)=${eps}\\times${n(vals[0])}=${n(eps * vals[0])}$ です。`], [`Along $${[...vals, eps * vals[0]].map((x) => n(x)).join(',\\ ')}$ the sign changes ${m} time${m === 1 ? '' : 's'}, and each change forces a zero in that quarter by the intermediate value theorem.`, `$${[...vals, eps * vals[0]].map((x) => n(x)).join(',\\ ')}$ の並びで符号は ${m} 回変わり、中間値の定理により、変わるごとにその区間に零点が一つあります。`], [`So at least ${m}${eps < 0 ? ', an odd number, as every section of the Möbius bundle must have' : ''}.`, `したがって少なくとも ${m} 個です${eps < 0 ? '。メビウス束のどの切断でもそうであるように奇数です' : ''}。`]],
          set: { k, y0: vals[0], y1: vals[1], y2: vals[2], y3: vals[3] },
        };
      }
      if (form === 1) {
        const a = r.pick([0.4, 0.5, 0.6, 0.8, -0.5, -0.7]), b = r.pick([0.3, 0.5, 0.7, 0.9, -0.4, -0.6]);
        let x = Math.atan(-a / b); if (x < 0) x += PI; const z = 2 * x;
        return {
          q: [`On the Möbius bundle the section $s(\\varphi)=${n(a)}\\cos\\tfrac\\varphi2${b < 0 ? '-' : '+'}${n(Math.abs(b))}\\sin\\tfrac\\varphi2$ satisfies $s(2\\pi)=-s(0)$. Find its zero in $[0,2\\pi)$, in radians to three decimals.`, `メビウス束の切断 $s(\\varphi)=${n(a)}\\cos\\tfrac\\varphi2${b < 0 ? '-' : '+'}${n(Math.abs(b))}\\sin\\tfrac\\varphi2$ は $s(2\\pi)=-s(0)$ を満たします。$[0,2\\pi)$ にある零点を、ラジアンで小数第 3 位まで求めてください。`],
          a: { type: 'num', v: z, tol: 0.0015 },
          hint: ['Set $x=\\varphi/2\\in[0,\\pi)$ and solve $\\tan x=-a/b$.', '$x=\\varphi/2\\in[0,\\pi)$ とおき、$\\tan x=-a/b$ を解きます。'],
          sol: [[`$s=0$ means $\\tan(\\varphi/2)=${n(-a / b, 4)}$, and in $[0,\\pi)$ this gives $\\varphi/2=${n(x, 4)}$.`, `$s=0$ は $\\tan(\\varphi/2)=${n(-a / b, 4)}$ を意味し、$[0,\\pi)$ では $\\varphi/2=${n(x, 4)}$ です。`], [`So $\\varphi=${n(z, 4)}$, the single crossing the twisted gluing forces.`, `したがって $\\varphi=${n(z, 4)}$ で、ねじれた貼り合わせが強いるただ一つの交差です。`]],
          set: { k: 1 },
        };
      }
      const c = r.pick([0.1, 0.2, 0.3, 0.4, 0.5, -0.2, -0.3]), a = r.pick([0.15, 0.25, 0.35, 0.45]), zeros = Math.abs(c) < a ? 2 : 0;
      return {
        q: [`On the cylinder (no twist) the section $s(\\varphi)=${n(c)}+${n(a)}\\cos\\varphi$ is drawn. How many zeros does it have in $[0,2\\pi)$?`, `円柱（ねじれなし）の上に切断 $s(\\varphi)=${n(c)}+${n(a)}\\cos\\varphi$ を描きます。$[0,2\\pi)$ にいくつの零点がありますか。`],
        a: { type: 'int', v: zeros },
        hint: ['$s$ ranges between $c-a$ and $c+a$.', '$s$ は $c-a$ と $c+a$ のあいだを動きます。'],
        sol: [[`$s$ takes every value from $${n(c - a)}$ to $${n(c + a)}$.`, `$s$ は $${n(c - a)}$ から $${n(c + a)}$ までのすべての値をとります。`], [zeros ? `This range contains 0, and $\\cos\\varphi=${n(-c / a, 4)}$ has two solutions in a period: two zeros, an even number as on any trivial bundle.` : 'The range does not contain 0, so the section never vanishes: the cylinder allows a section with no zeros.', zeros ? `この範囲は 0 を含み、$\\cos\\varphi=${n(-c / a, 4)}$ は 1 周期に解を二つもつので、零点は 2 個です。自明な束ではいつもそうであるように偶数です。` : 'この範囲は 0 を含まないので、切断は決して 0 になりません。円柱には零点のない切断があります。']],
        set: { k: 0, y0: Math.round((c + a) * 20) / 20, y1: c, y2: Math.round((c - a) * 20) / 20, y3: c },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(0, 7);
        return {
          q: [`A paper band with ${twistEn(k)} is drawn on in pencil along one edge, without lifting the pencil. How many separate boundary circles does the band have?`, `${twistJa(k)}の紙の帯の縁を、鉛筆を離さずになぞります。帯の境界はいくつの円に分かれていますか。`],
          a: { type: 'int', v: k % 2 ? 1 : 2 },
          hint: ['Follow the edge at $t=+1$ once round the base: where does it come back?', '$t=+1$ の縁を底空間に沿って 1 周たどると、どこに戻りますか。'],
          sol: [[`After one circuit the edge $t=1$ returns at $t=(-1)^{${k}}=${k % 2 ? -1 : 1}$.`, `1 周すると縁 $t=1$ は $t=(-1)^{${k}}=${k % 2 ? -1 : 1}$ に戻ります。`], [k % 2 ? 'It arrives on the other edge, so the two edges are one circle, traced in two circuits.' : 'It closes up on itself, so the two edges are two separate circles.', k % 2 ? 'もう一方の縁に着くので、二つの縁は 2 周でたどられる一つの円です。' : '自分自身に戻って閉じるので、二つの縁は別々の二つの円です。']],
          set: k <= 3 ? { k } : undefined,
        };
      }
      if (form === 1) {
        const k = 2 * r.int(1, 4);
        return {
          q: [`A band with ${k} half twists has two boundary circles. What is their linking number (up to sign)?`, `半ひねり ${k} 回の帯には境界の円が二つあります。その絡み数（符号を除く）はいくつですか。`],
          a: { type: 'int', v: k / 2 },
          hint: ['Two half twists make one full twist of one edge round the other.', '半ひねり 2 回で、一方の縁がもう一方のまわりを 1 回巻きます。'],
          sol: [[`${k} half twists are $${k / 2}$ full turns of the strip about its core.`, `半ひねり ${k} 回は、帯が芯のまわりを $${k / 2}$ 回まわることです。`], [`Each full turn winds one edge once round the other, so the linking number is $${k / 2}$, although as a bundle the band is still the cylinder.`, `1 回まわるごとに一方の縁がもう一方を 1 回巻くので、絡み数は $${k / 2}$ です。それでも束としては円柱のままです。`]],
          set: k === 2 ? { k: 2 } : undefined,
        };
      }
      const k = r.int(0, 3), d = r.int(2, 6), eps = k % 2 ? -1 : 1, g = eps ** d;
      return {
        q: [`The band with ${twistEn(k)} is pulled back along the map $z\\mapsto z^{${d}}$ of the circle to itself, which wraps the circle ${d} times round. Is the pulled-back bundle trivial?`, `${twistJa(k)}の帯を、円周を ${d} 回巻きつける写像 $z\\mapsto z^{${d}}$ で引き戻します。引き戻した束は自明ですか。`],
        a: { type: 'choice', opts: [YES, NO], v: g > 0 ? 0 : 1, fixed: true },
        hint: ['Going once round the new circle goes $d$ times round the old one; multiply the gluings.', '新しい円を 1 周すると古い円を $d$ 周します。貼り合わせを掛け合わせます。'],
        sol: [[`One circuit upstairs crosses the seam ${d} times, so the new transition function is $g^{${d}}=(${eps})^{${d}}=${g}$.`, `上の円を 1 周すると継ぎ目を ${d} 回通るので、新しい変換関数は $g^{${d}}=(${eps})^{${d}}=${g}$ です。`], [g > 0 ? 'Straight gluing: the pullback is the cylinder.' : 'Reversed gluing: the pullback is again the Möbius bundle.', g > 0 ? 'まっすぐな貼り合わせなので、引き戻しは円柱です。' : '反転した貼り合わせなので、引き戻しはまたメビウス束です。']],
        set: { k },
      };
    },
  ];

  /* ---------------- bundle-hopf ---------------- */
  // unit vectors in R^4 with small integer coordinates over a common denominator
  const QUADS = [[[1, 2, 2, 4], 5], [[2, 4, 5, 6], 9], [[1, 1, 1, 1], 2], [[1, 2, 2, 0], 3], [[2, 2, 1, 4], 5], [[2, 3, 6, 0], 7], [[1, 4, 8, 0], 9]];
  const unitQuad = (r) => { const [c, d] = r.pick(QUADS), p = r.shuffle(c.slice()).map((x) => x * r.sign()); return { num: p, den: d }; };
  const cpx = (re, im, den) => { const a = frac(re, den), b = frac(Math.abs(im), den); return im === 0 ? a : re === 0 ? `${im < 0 ? '-' : ''}${b}i` : `${a}${im < 0 ? '-' : '+'}${b}i`; };
  Q['bundle-hopf'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form <= 1) {
        const { num: p, den } = unitQuad(r), which = form === 0 ? 2 : r.int(0, 1), d2 = den * den;
        const vals = [2 * (p[0] * p[2] + p[1] * p[3]), 2 * (p[1] * p[2] - p[0] * p[3]), p[0] ** 2 + p[1] ** 2 - p[2] ** 2 - p[3] ** 2];
        const lab = ['x', 'y', 'z'][which], fml = ['2\\,\\mathrm{Re}(z_1\\bar z_2)', '2\\,\\mathrm{Im}(z_1\\bar z_2)', '|z_1|^2-|z_2|^2'][which];
        return {
          q: [`The point $(z_1,z_2)=\\bigl(${cpx(p[0], p[1], den)},\\ ${cpx(p[2], p[3], den)}\\bigr)$ lies on $S^3$. The Hopf map sends it to $\\bigl(2z_1\\bar z_2,\\ |z_1|^2-|z_2|^2\\bigr)\\in S^2$. What is the $${lab}$ coordinate of its image?`, `点 $(z_1,z_2)=\\bigl(${cpx(p[0], p[1], den)},\\ ${cpx(p[2], p[3], den)}\\bigr)$ は $S^3$ 上にあります。ホップ写像はこれを $\\bigl(2z_1\\bar z_2,\\ |z_1|^2-|z_2|^2\\bigr)\\in S^2$ に移します。像の $${lab}$ 座標はいくらですか。`],
          a: { type: 'num', v: vals[which] / d2, show: frac(vals[which], d2) },
          hint: [`The $${lab}$ coordinate is $${fml}$.`, `$${lab}$ 座標は $${fml}$ です。`],
          sol: [[which === 2 ? `$|z_1|^2=${frac(p[0] ** 2 + p[1] ** 2, d2)}$ and $|z_2|^2=${frac(p[2] ** 2 + p[3] ** 2, d2)}$.` : `$z_1\\bar z_2=\\frac{(${p[0]}${p[1] < 0 ? '' : '+'}${p[1]}i)(${p[2]}${-p[3] < 0 ? '' : '+'}${-p[3]}i)}{${d2}}=\\frac{${p[0] * p[2] + p[1] * p[3]}${p[1] * p[2] - p[0] * p[3] < 0 ? '' : '+'}${p[1] * p[2] - p[0] * p[3]}i}{${d2}}$.`, which === 2 ? `$|z_1|^2=${frac(p[0] ** 2 + p[1] ** 2, d2)}$、$|z_2|^2=${frac(p[2] ** 2 + p[3] ** 2, d2)}$ です。` : `$z_1\\bar z_2=\\frac{(${p[0]}${p[1] < 0 ? '' : '+'}${p[1]}i)(${p[2]}${-p[3] < 0 ? '' : '+'}${-p[3]}i)}{${d2}}=\\frac{${p[0] * p[2] + p[1] * p[3]}${p[1] * p[2] - p[0] * p[3] < 0 ? '' : '+'}${p[1] * p[2] - p[0] * p[3]}i}{${d2}}$ です。`], [`So $${lab}=${frac(vals[which], d2)}$; every point $(e^{it}z_1,e^{it}z_2)$ of the same fibre has the same image.`, `したがって $${lab}=${frac(vals[which], d2)}$ です。同じファイバーの点 $(e^{it}z_1,e^{it}z_2)$ はどれも同じ像をもちます。`]],
        };
      }
      const south = r.chance(0.5);
      return {
        q: [south ? 'After stereographic projection from $(0,0,0,1)$, what does the Hopf fibre over the south pole $(0,0,-1)$ become?' : 'After stereographic projection from $(0,0,0,1)$, what does the Hopf fibre over the north pole $(0,0,1)$ become?', south ? '$(0,0,0,1)$ からの立体射影で、南極 $(0,0,-1)$ の上のホップ・ファイバーは何になりますか。' : '$(0,0,0,1)$ からの立体射影で、北極 $(0,0,1)$ の上のホップ・ファイバーは何になりますか。'],
        a: { type: 'choice', opts: south ? [['The vertical axis, a line through infinity', '縦の軸（無限遠点を通る直線）'], ['The unit circle in the horizontal plane', '水平面の単位円'], ['A single point', '1 点']] : [['The unit circle in the horizontal plane', '水平面の単位円'], ['The vertical axis, a line through infinity', '縦の軸（無限遠点を通る直線）'], ['A single point', '1 点']], v: 0 },
        hint: [south ? 'Over the south pole $z_1=0$, so the fibre is $(0,e^{it})$.' : 'Over the north pole $z_2=0$, so the fibre is $(e^{it},0)$.', south ? '南極の上では $z_1=0$ なので、ファイバーは $(0,e^{it})$ です。' : '北極の上では $z_2=0$ なので、ファイバーは $(e^{it},0)$ です。'],
        sol: [[south ? 'The fibre $(0,0,\\cos t,\\sin t)$ passes through the projection point $(0,0,0,1)$ at $t=\\pi/2$.' : 'The fibre $(\\cos t,\\sin t,0,0)$ has $x_4=0$, so projection leaves it unchanged.', south ? 'ファイバー $(0,0,\\cos t,\\sin t)$ は $t=\\pi/2$ で射影の中心 $(0,0,0,1)$ を通ります。' : 'ファイバー $(\\cos t,\\sin t,0,0)$ は $x_4=0$ なので、射影しても変わりません。'], [south ? 'Its image $(0,0,\\cos t/(1-\\sin t))$ runs along the whole vertical axis: a circle through infinity.' : 'It is the unit circle in the plane $x_3=0$, the core of every torus in the picture.', south ? '像 $(0,0,\\cos t/(1-\\sin t))$ は縦の軸全体を走ります。無限遠点を通る円です。' : 'これは平面 $x_3=0$ の単位円で、図のどのトーラスの芯にもなっています。']],
        set: south ? undefined : { th: 0, mode: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2), d = r.pick([30, 40, 50, 60, 70, 80, 90, 100, 110, 120]), th = d * DEG, R = 1 / Math.cos(th / 2), rr = Math.tan(th / 2);
      if (form === 0) {
        const which = r.int(0, 1);
        return {
          q: [`The fibres over the circle of colatitude $\\theta=${d}^\\circ$ fill a torus of revolution after stereographic projection. What is its ${which ? 'tube radius $r$' : 'centre radius $R$'}? Three decimals.`, `余緯度 $\\theta=${d}^\\circ$ の円の上のファイバーは、立体射影するとトーラスを埋めます。その${which ? '管の半径 $r$' : '中心円の半径 $R$'}はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: which ? rr : R, tol: 0.0015 },
          hint: ['On that torus $|z_1|=\\cos\\tfrac\\theta2$ and $|z_2|=\\sin\\tfrac\\theta2$; the image has $R=1/|z_1|$ and $r=|z_2|/|z_1|$.', 'そのトーラスでは $|z_1|=\\cos\\tfrac\\theta2$、$|z_2|=\\sin\\tfrac\\theta2$ で、像は $R=1/|z_1|$、$r=|z_2|/|z_1|$ です。'],
          sol: [[`$\\cos\\tfrac\\theta2=\\cos${d / 2}^\\circ=${n(Math.cos(th / 2), 4)}$.`, `$\\cos\\tfrac\\theta2=\\cos${d / 2}^\\circ=${n(Math.cos(th / 2), 4)}$ です。`], [which ? `$r=\\tan${d / 2}^\\circ=${n(rr, 4)}$.` : `$R=1/\\cos${d / 2}^\\circ=${n(R, 4)}$.`, which ? `$r=\\tan${d / 2}^\\circ=${n(rr, 4)}$ です。` : `$R=1/\\cos${d / 2}^\\circ=${n(R, 4)}$ です。`], [`${d < 90 ? 'North of the equator the torus is thinner than the Clifford torus' : d > 90 ? 'South of the equator the torus is fatter than the Clifford torus' : 'This is the Clifford torus'}, with $R=\\sqrt2$, $r=1$ at the equator.`, `${d < 90 ? '赤道より北では、トーラスはクリフォード・トーラスより細くなります' : d > 90 ? '赤道より南では、トーラスはクリフォード・トーラスより太くなります' : 'これはクリフォード・トーラスです'}。赤道では $R=\\sqrt2$、$r=1$ です。`]],
          set: { th: d, mode: 1 },
        };
      }
      if (form === 1) {
        const { num: p, den } = unitQuad(r);
        if (p[3] === den) p.reverse();
        const i = r.int(0, 2), val = p[i] / (den - p[3]);
        return {
          q: [`Project the point $x=\\tfrac1{${den}}(${p.join(',\\ ')})$ of $S^3$ stereographically from $(0,0,0,1)$ to $\\mathbb R^3$. What is the ${['first', 'second', 'third'][i]} coordinate of the image?`, `$S^3$ の点 $x=\\tfrac1{${den}}(${p.join(',\\ ')})$ を $(0,0,0,1)$ から $\\mathbb R^3$ へ立体射影します。像の第 ${i + 1} 座標はいくらですか。`],
          a: { type: 'num', v: val, show: frac(p[i], den - p[3]) },
          hint: ['Stereographic projection is $(x_1,x_2,x_3,x_4)\\mapsto(x_1,x_2,x_3)/(1-x_4)$.', '立体射影は $(x_1,x_2,x_3,x_4)\\mapsto(x_1,x_2,x_3)/(1-x_4)$ です。'],
          sol: [[`$1-x_4=1-${frac(p[3], den)}=${frac(den - p[3], den)}$.`, `$1-x_4=1-${frac(p[3], den)}=${frac(den - p[3], den)}$ です。`], [`The coordinate is $${frac(p[i], den)}\\big/${frac(den - p[3], den)}=${frac(p[i], den - p[3])}$; points near $(0,0,0,1)$ are sent far away.`, `座標は $${frac(p[i], den)}\\big/${frac(den - p[3], den)}=${frac(p[i], den - p[3])}$ です。$(0,0,0,1)$ に近い点ほど遠くへ送られます。`]],
        };
      }
      return {
        q: [`A Hopf torus has centre radius $R=${n(R, 3)}$. Which colatitude $\\theta$ (in degrees) does it lie over?`, `ホップ・トーラスの中心円の半径が $R=${n(R, 3)}$ です。どの余緯度 $\\theta$（度）の上にありますか。`],
        a: { type: 'num', v: d, tol: 0.15, unit: ['°', '°'] },
        hint: ['Invert $R=1/\\cos\\tfrac\\theta2$.', '$R=1/\\cos\\tfrac\\theta2$ を逆に解きます。'],
        sol: [[`$\\cos\\tfrac\\theta2=1/${n(R, 3)}=${n(1 / R, 4)}$.`, `$\\cos\\tfrac\\theta2=1/${n(R, 3)}=${n(1 / R, 4)}$ です。`], [`$\\tfrac\\theta2=${n(d / 2, 2)}^\\circ$, so $\\theta=${d}^\\circ$, and its tube radius is $\\tan\\tfrac\\theta2=${n(rr, 3)}$.`, `$\\tfrac\\theta2=${n(d / 2, 2)}^\\circ$ なので $\\theta=${d}^\\circ$ で、管の半径は $\\tan\\tfrac\\theta2=${n(rr, 3)}$ です。`]],
        set: { th: d, mode: 1 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const which = r.int(0, 2), ex = ['tan(x/2)', '1/cos(x/2)', '(1+sin(x/2))/cos(x/2)'][which];
        const nameEn = ['the tube radius $r$', 'the centre radius $R$', 'the outer radius $R+r$'][which], nameJa = ['管の半径 $r$', '中心円の半径 $R$', '外側の半径 $R+r$'][which];
        return {
          q: [`Write ${nameEn} of the Hopf torus over the circle of colatitude $x$ (radians) as a function of $x$.`, `余緯度 $x$（ラジアン）の円の上のホップ・トーラスについて、${nameJa}を $x$ の関数として書いてください。`],
          a: { type: 'expr', v: ex, vars: ['x'], dom: { x: [0.2, 2.6] }, lhs: [which === 0 ? '$r(x)=$' : which === 1 ? '$R(x)=$' : '$R+r=$', which === 0 ? '$r(x)=$' : which === 1 ? '$R(x)=$' : '$R+r=$'] },
          hint: ['Take the circle of the torus in the plane $x_2=0$: its points are $(\\cos\\tfrac x2,0,\\sin\\tfrac x2\\cos s,\\sin\\tfrac x2\\sin s)$.', '平面 $x_2=0$ にあるトーラスの断面の円を考えます。その点は $(\\cos\\tfrac x2,0,\\sin\\tfrac x2\\cos s,\\sin\\tfrac x2\\sin s)$ です。'],
          sol: [['The projected section runs from distance $\\cos\\tfrac x2/(1+\\sin\\tfrac x2)$ to $\\cos\\tfrac x2/(1-\\sin\\tfrac x2)$ from the axis.', '射影した断面は、軸からの距離 $\\cos\\tfrac x2/(1+\\sin\\tfrac x2)$ から $\\cos\\tfrac x2/(1-\\sin\\tfrac x2)$ までを占めます。'], ['Half the sum is $R=1/\\cos\\tfrac x2$ and half the difference is $r=\\tan\\tfrac x2$.', '和の半分が $R=1/\\cos\\tfrac x2$、差の半分が $r=\\tan\\tfrac x2$ です。'], [which === 2 ? 'So $R+r=(1+\\sin\\tfrac x2)/\\cos\\tfrac x2$, which grows without bound as $x\\to\\pi$.' : which === 0 ? 'So $r=\\tan\\tfrac x2$, from 0 at the north pole to infinity at the south pole.' : 'So $R=1/\\cos\\tfrac x2$, from 1 at the north pole to infinity at the south pole.', which === 2 ? 'したがって $R+r=(1+\\sin\\tfrac x2)/\\cos\\tfrac x2$ で、$x\\to\\pi$ で限りなく大きくなります。' : which === 0 ? 'したがって $r=\\tan\\tfrac x2$ で、北極の 0 から南極の無限大まで変わります。' : 'したがって $R=1/\\cos\\tfrac x2$ で、北極の 1 から南極の無限大まで変わります。']],
        };
      }
      if (form === 1) {
        const k = r.int(3, 9);
        return {
          q: [`Take the Hopf fibres over ${k} distinct points of $S^2$. Adding up the linking numbers of all pairs (each pair once, all linking $+1$), what total do you get?`, `$S^2$ の相異なる ${k} 点の上のホップ・ファイバーをとります。すべての組の絡み数（各組 1 回ずつ、どれも $+1$）を足し合わせると、合計はいくつですか。`],
          a: { type: 'int', v: (k * (k - 1)) / 2 },
          hint: ['Any two Hopf fibres link exactly once; count the pairs.', 'どの 2 本のホップ・ファイバーもちょうど 1 回絡みます。組の数を数えます。'],
          sol: [[`There are $\\tfrac{${k}\\cdot${k - 1}}{2}=${(k * (k - 1)) / 2}$ pairs.`, `組は $\\tfrac{${k}\\cdot${k - 1}}{2}=${(k * (k - 1)) / 2}$ 個あります。`], [`Each contributes $1$, so the total is $${(k * (k - 1)) / 2}$: the fibres form a link in which every component is tangled with every other.`, `どれも $1$ ずつ寄与するので合計は $${(k * (k - 1)) / 2}$ です。ファイバーは、どの成分もほかのすべての成分と絡み合った絡み目をなします。`]],
          set: { mode: 0 },
        };
      }
      const rv = r.pick([0.25, 0.5, 0.75, 1, 1.25, 1.5]), thd = (2 * Math.atan(rv)) / DEG;
      return {
        q: [`At which colatitude $\\theta$ (degrees) is the tube radius of the Hopf torus equal to $r=${n(rv)}$? One decimal.`, `ホップ・トーラスの管の半径が $r=${n(rv)}$ になるのは、余緯度 $\\theta$（度）がいくらのときですか。小数第 1 位まで答えてください。`],
        a: { type: 'num', v: thd, tol: 0.06, unit: ['°', '°'] },
        hint: ['Invert $r=\\tan\\tfrac\\theta2$.', '$r=\\tan\\tfrac\\theta2$ を逆に解きます。'],
        sol: [[`$\\tfrac\\theta2=\\arctan${n(rv)}=${n(thd / 2, 3)}^\\circ$.`, `$\\tfrac\\theta2=\\arctan${n(rv)}=${n(thd / 2, 3)}^\\circ$ です。`], [`$\\theta=${n(thd, 2)}^\\circ$${rv === 1 ? ', the equator: the Clifford torus' : rv < 1 ? ', north of the equator' : ', south of the equator'}, where the centre radius is $R=${n(Math.sqrt(1 + rv * rv), 3)}$, since $R^2=1+r^2$.`, `$\\theta=${n(thd, 2)}^\\circ$ で${rv === 1 ? '、赤道、つまりクリフォード・トーラスです' : rv < 1 ? '、赤道より北です' : '、赤道より南です'}。$R^2=1+r^2$ なので中心円の半径は $R=${n(Math.sqrt(1 + rv * rv), 3)}$ です。`]],
        set: thd <= 125 ? { th: Math.round(thd), mode: 1 } : undefined,
      };
    },
  ];

  /* ---------------- bundle-holonomy ---------------- */
  const RHOS = [20, 30, 40, 45, 50, 60, 70, 80, 90, 100, 110, 120, 135, 150];
  const omega = (rd) => TAU * (1 - Math.cos(rd * DEG));
  const NAMES = [['the trivial bundle', '自明束'], ['the Hopf bundle', 'ホップ束'], ['the unit tangent bundle of the sphere', '球面の単位接束'], ['the degree-3 circle bundle', '次数 3 の円周束']];
  Q['bundle-holonomy'] = [
    (r) => {
      const form = r.int(0, 2), rd = r.pick(RHOS);
      if (form === 0) return {
        q: [`What solid angle $\\Omega$ does a spherical cap of angular radius $\\rho=${rd}^\\circ$ enclose? Three decimals.`, `角半径 $\\rho=${rd}^\\circ$ の球冠が囲む立体角 $\\Omega$ はいくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: omega(rd), tol: 0.0015, unit: ['sr', 'sr'] },
        hint: ['$\\Omega=2\\pi(1-\\cos\\rho)$, the area of the cap on the unit sphere.', '$\\Omega=2\\pi(1-\\cos\\rho)$ で、単位球面上の球冠の面積です。'],
        sol: [[`$\\cos${rd}^\\circ=${n(Math.cos(rd * DEG), 4)}$.`, `$\\cos${rd}^\\circ=${n(Math.cos(rd * DEG), 4)}$ です。`], [`$\\Omega=2\\pi(1-${n(Math.cos(rd * DEG), 4)})=${n(omega(rd), 4)}$, which is ${n(omega(rd) / (4 * PI) * 100, 3)}% of the whole sphere's $4\\pi$.`, `$\\Omega=2\\pi(1-${n(Math.cos(rd * DEG), 4)})=${n(omega(rd), 4)}$ で、球面全体の $4\\pi$ の ${n(omega(rd) / (4 * PI) * 100, 3)}% です。`]],
        set: { rho: rd },
      };
      if (form === 1) {
        const h = 180 * (1 - Math.cos(rd * DEG));
        return {
          q: [`In the Hopf bundle, a loop runs once anticlockwise round the edge of a cap of angular radius $\\rho=${rd}^\\circ$. By how many degrees is the horizontal lift turned when it returns? Two decimals.`, `ホップ束で、角半径 $\\rho=${rd}^\\circ$ の球冠の縁を反時計回りに 1 周するループがあります。水平な持ち上げは戻ったとき何度回っていますか。小数第 2 位まで答えてください。`],
          a: { type: 'num', v: h, tol: 0.006, unit: ['°', '°'] },
          hint: ['The holonomy of the Hopf connection is half the enclosed solid angle.', 'ホップ接続のホロノミーは、囲まれた立体角の半分です。'],
          sol: [[`$\\Omega=2\\pi(1-\\cos${rd}^\\circ)=${n(omega(rd), 4)}$, so $\\alpha=\\Omega/2=${n(omega(rd) / 2, 4)}$ rad.`, `$\\Omega=2\\pi(1-\\cos${rd}^\\circ)=${n(omega(rd), 4)}$ なので $\\alpha=\\Omega/2=${n(omega(rd) / 2, 4)}$ rad です。`], [`In degrees $\\alpha=180^\\circ(1-\\cos\\rho)=${n(h, 3)}^\\circ$.`, `度に直すと $\\alpha=180^\\circ(1-\\cos\\rho)=${n(h, 3)}^\\circ$ です。`]],
          set: { rho: rd, n: 1 },
        };
      }
      const nn = r.int(0, 3), h = wrap180(180 * nn);
      return {
        q: [`In ${NAMES[nn][0]} (Chern number $${nn}$), what is the holonomy of the equator, in degrees in $(-180^\\circ,180^\\circ]$?`, `${NAMES[nn][1]}（チャーン数 $${nn}$）で、赤道のホロノミーは何度ですか。$(-180^\\circ,180^\\circ]$ の値で答えてください。`],
        a: { type: 'num', v: h, tol: 0.01, unit: ['°', '°'] },
        hint: ['The equator encloses a hemisphere, $\\Omega=2\\pi$; the holonomy is $n\\Omega/2$.', '赤道は半球を囲み、$\\Omega=2\\pi$ です。ホロノミーは $n\\Omega/2$ です。'],
        sol: [[`$n\\Omega/2=${nn}\\times\\pi=${nn}\\times180^\\circ$.`, `$n\\Omega/2=${nn}\\times\\pi=${nn}\\times180^\\circ$ です。`], [`Reduced, this is $${h}^\\circ$: ${nn % 2 ? 'an odd degree turns the fibre half way round' : 'an even degree brings the lift back exactly where it started'}.`, `直すと $${h}^\\circ$ です。${nn % 2 ? '次数が奇数だとファイバーを半周回します' : '次数が偶数だと持ち上げはちょうど出発点に戻ります'}。`]],
        set: { cth: 0, rho: 90, n: nn },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const rd = r.pick(RHOS), nn = r.int(1, 3), raw = 90 * nn * (1 - Math.cos(rd * DEG)) * 2, h = wrap180(raw);
        return {
          q: [`In ${NAMES[nn][0]} (Chern number $${nn}$), find the holonomy of the boundary of a cap of angular radius $${rd}^\\circ$, run anticlockwise, in degrees in $(-180^\\circ,180^\\circ]$. Two decimals.`, `${NAMES[nn][1]}（チャーン数 $${nn}$）で、角半径 $${rd}^\\circ$ の球冠の縁を反時計回りにたどるときのホロノミーを、$(-180^\\circ,180^\\circ]$ の度で求めてください。小数第 2 位まで答えてください。`],
          a: { type: 'num', v: h, tol: 0.006, unit: ['°', '°'] },
          hint: ['Holonomy $=n\\Omega/2$ with $\\Omega=2\\pi(1-\\cos\\rho)$, then subtract whole turns.', 'ホロノミーは $n\\Omega/2$、$\\Omega=2\\pi(1-\\cos\\rho)$ で、そこから一回転を引きます。'],
          sol: [[`$n\\Omega/2=${nn}\\times180^\\circ(1-\\cos${rd}^\\circ)=${n(raw, 3)}^\\circ$.`, `$n\\Omega/2=${nn}\\times180^\\circ(1-\\cos${rd}^\\circ)=${n(raw, 3)}^\\circ$ です。`], [`Removing whole turns of $360^\\circ$ leaves $${n(h, 3)}^\\circ$, the angle between where the lift starts and where it returns on the fibre.`, `$360^\\circ$ の一回転を除くと $${n(h, 3)}^\\circ$ で、ファイバー上で持ち上げが出発した点と戻った点のなす角です。`]],
          set: { rho: rd, n: nn },
        };
      }
      if (form === 1) {
        const lat = r.pick([10, 20, 30, 40, 45, 50, 60, 70, 75]), rd = 90 - lat, h = 180 * (1 - Math.cos(rd * DEG));
        return {
          q: [`In the Hopf bundle, the circle of latitude $${lat}^\\circ$ N is run eastward (anticlockwise seen from above the north pole). What is its holonomy in degrees? Two decimals.`, `ホップ束で、北緯 $${lat}^\\circ$ の緯線を東向き（北極の上から見て反時計回り）にたどります。ホロノミーは何度ですか。小数第 2 位まで答えてください。`],
          a: { type: 'num', v: h, tol: 0.006, unit: ['°', '°'] },
          hint: ['The latitude circle bounds a polar cap of angular radius $90^\\circ$ minus the latitude.', '緯線は、角半径が $90^\\circ$ から緯度を引いた値の極の球冠を囲みます。'],
          sol: [[`The cap round the north pole has $\\rho=${rd}^\\circ$ and $\\Omega=2\\pi(1-\\sin${lat}^\\circ)=${n(omega(rd), 4)}$.`, `北極のまわりの球冠は $\\rho=${rd}^\\circ$ で、$\\Omega=2\\pi(1-\\sin${lat}^\\circ)=${n(omega(rd), 4)}$ です。`], [`The holonomy is $\\Omega/2=180^\\circ(1-\\sin${lat}^\\circ)=${n(h, 3)}^\\circ$, half what a tangent vector carried round the same circle turns by.`, `ホロノミーは $\\Omega/2=180^\\circ(1-\\sin${lat}^\\circ)=${n(h, 3)}^\\circ$ で、同じ円に沿って接ベクトルを運んだときの回転の半分です。`]],
          set: { cth: 0, rho: rd, n: 1 },
        };
      }
      const A = r.int(70, 120), B = r.int(60, 110), C = r.int(50, 100), E = A + B + C - 180, h = E / 2;
      return {
        q: [`A geodesic triangle on the unit sphere has angles $${A}^\\circ$, $${B}^\\circ$ and $${C}^\\circ$. What is the holonomy of the Hopf connection round it, in degrees?`, `単位球面上の測地三角形の角が $${A}^\\circ$、$${B}^\\circ$、$${C}^\\circ$ です。そのまわりのホップ接続のホロノミーは何度ですか。`],
        a: { type: 'num', v: h, tol: 0.01, unit: ['°', '°'] },
        hint: ['Girard: the area of a geodesic triangle is its angle sum minus $\\pi$.', 'ジラールの定理：測地三角形の面積は内角の和から $\\pi$ を引いたものです。'],
        sol: [[`The area is the excess $${A}^\\circ+${B}^\\circ+${C}^\\circ-180^\\circ=${E}^\\circ$, that is $${n(E * DEG, 4)}$ sr.`, `面積は球面過剰 $${A}^\\circ+${B}^\\circ+${C}^\\circ-180^\\circ=${E}^\\circ$、つまり $${n(E * DEG, 4)}$ sr です。`], [`The holonomy is half of it, $${n(h, 2)}^\\circ$: it depends only on the enclosed area, not on the shape of the loop.`, `ホロノミーはその半分の $${n(h, 2)}^\\circ$ です。囲む面積だけで決まり、ループの形にはよりません。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const beta = r.pick([15, 30, 45, 60, 75, 90, 120, 150]), rho = Math.acos(1 - beta / 180) / DEG;
        return {
          q: [`In the Hopf bundle, what angular radius $\\rho$ (degrees) must a cap have so that its boundary has holonomy $${beta}^\\circ$? One decimal.`, `ホップ束で、縁のホロノミーが $${beta}^\\circ$ になるには、球冠の角半径 $\\rho$（度）をいくらにすればよいですか。小数第 1 位まで答えてください。`],
          a: { type: 'num', v: rho, tol: 0.06, unit: ['°', '°'] },
          hint: ['Solve $180^\\circ(1-\\cos\\rho)=\\beta$.', '$180^\\circ(1-\\cos\\rho)=\\beta$ を解きます。'],
          sol: [[`$1-\\cos\\rho=${beta}/180$, so $\\cos\\rho=${n(1 - beta / 180, 4)}$.`, `$1-\\cos\\rho=${beta}/180$ なので $\\cos\\rho=${n(1 - beta / 180, 4)}$ です。`], [`$\\rho=${n(rho, 3)}^\\circ$; the cap then encloses $\\Omega=${n((2 * beta * DEG), 4)}$ sr, twice the holonomy.`, `$\\rho=${n(rho, 3)}^\\circ$ です。このとき球冠の立体角は $\\Omega=${n((2 * beta * DEG), 4)}$ sr で、ホロノミーの 2 倍です。`]],
          set: { rho: Math.round(rho), n: 1 },
        };
      }
      if (form === 1) {
        const nn = r.int(1, 3);
        return {
          q: [`In ${NAMES[nn][0]} (Chern number $${nn}$), write the holonomy in radians, before reducing modulo $2\\pi$, of the anticlockwise boundary of a cap of angular radius $x$, as a function of $x$.`, `${NAMES[nn][1]}（チャーン数 $${nn}$）で、角半径 $x$ の球冠の縁を反時計回りにたどるときのホロノミー（$2\\pi$ を法として直す前、ラジアン）を $x$ の関数として書いてください。`],
          a: { type: 'expr', v: `${nn}*pi*(1-cos(x))`, vars: ['x'], dom: { x: [0.2, 3] }, lhs: ['$\\alpha(x)=$', '$\\alpha(x)=$'] },
          hint: ['Holonomy $=n\\Omega/2$, and the cap has $\\Omega=2\\pi(1-\\cos x)$.', 'ホロノミーは $n\\Omega/2$ で、球冠の立体角は $\\Omega=2\\pi(1-\\cos x)$ です。'],
          sol: [[`$\\alpha=\\tfrac{${nn}}{2}\\cdot2\\pi(1-\\cos x)=${nn === 1 ? '' : nn}\\pi(1-\\cos x)$.`, `$\\alpha=\\tfrac{${nn}}{2}\\cdot2\\pi(1-\\cos x)=${nn === 1 ? '' : nn}\\pi(1-\\cos x)$ です。`], [`At $x=\\pi$ the cap is the whole sphere and $\\alpha=${2 * nn}\\pi$, a whole number of turns: that is why the Chern number must be an integer.`, `$x=\\pi$ では球冠は球面全体で $\\alpha=${2 * nn}\\pi$、一回転の整数倍です。チャーン数が整数でなければならないのはこのためです。`]],
          set: { n: nn },
        };
      }
      const rd = r.pick([15, 20, 25, 30, 35, 40, 45]), nn = r.int(1, 3), h = 180 * nn * (1 - Math.cos(rd * DEG));
      return {
        q: [`A circle bundle over $S^2$ with a connection of constant curvature gives holonomy $${n(h, 3)}^\\circ$ round the boundary of a cap of angular radius $${rd}^\\circ$. What is its Chern number? (It is between 1 and 3.)`, `一定の曲率の接続をもつ $S^2$ 上の円周束で、角半径 $${rd}^\\circ$ の球冠の縁のホロノミーが $${n(h, 3)}^\\circ$ です。チャーン数はいくつですか（1 から 3 のどれかです）。`],
        a: { type: 'int', v: nn },
        hint: ['Compare the holonomy with half the solid angle of the cap.', 'ホロノミーを球冠の立体角の半分と比べます。'],
        sol: [[`$\\Omega/2=180^\\circ(1-\\cos${rd}^\\circ)=${n(h / nn, 3)}^\\circ$.`, `$\\Omega/2=180^\\circ(1-\\cos${rd}^\\circ)=${n(h / nn, 3)}^\\circ$ です。`], [`$${n(h, 3)}/${n(h / nn, 3)}=${nn}$, and since $n\\Omega/2<180^\\circ$ here no whole turn hides in the reading: the Chern number is $${nn}$.`, `$${n(h, 3)}/${n(h / nn, 3)}=${nn}$ で、ここでは $n\\Omega/2<180^\\circ$ なので一回転が隠れていることもありません。チャーン数は $${nn}$ です。`]],
        set: { rho: rd, n: nn },
      };
    },
  ];
})();
