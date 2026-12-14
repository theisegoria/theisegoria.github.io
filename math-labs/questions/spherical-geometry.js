'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};

  /* ---------- shared mathematics (independent of the topic module) ---------- */
  const PI = Math.PI, DEG = PI / 180, RE = 6371;
  const r2 = (x, d = 2) => Number(x.toFixed(d));
  const f = (x, d = 2) => x.toFixed(d);
  const gcdI = (a, b) => (b ? gcdI(b, a % b) : Math.abs(a));
  // a rational multiple p/q of pi as TeX
  const piFrac = (p, q) => { const g = gcdI(p, q); p /= g; q /= g; const num = p === 1 ? '\\pi' : `${p}\\pi`; return q === 1 ? num : `\\frac{${num}}{${q}}`; };
  const equiAngle = (s) => Math.acos(Math.cos(s) / (1 + Math.cos(s)));
  const haversine = (p1, l1, p2, l2) => 2 * Math.asin(Math.sqrt(Math.sin((p2 - p1) / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin((l2 - l1) / 2) ** 2));
  const merc = (p) => Math.log(Math.tan(PI / 4 + p / 2));
  const wrapPi = (x) => { let y = ((x + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; if (y <= -PI) y += 2 * PI; return y; };
  const course = (p1, l1, p2, l2) => { const dl = l2 - l1; return Math.atan2(Math.sin(dl) * Math.cos(p2), Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl)); };
  const deg360 = (r) => ((r / DEG) % 360 + 360) % 360;
  const sci = (x) => { const [m, e] = x.toExponential(3).split('e'); return `${m}\\times10^{${Number(e)}}`; };
  const comma = (x) => String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g, '{,}');
  const latTeX = (d) => `${Math.abs(d)}^\\circ\\text{${d >= 0 ? 'N' : 'S'}}`;
  const lonTeX = (d) => `${Math.abs(d)}^\\circ\\text{${d >= 0 ? 'E' : 'W'}}`;
  const CITIES = [
    { en: 'Sydney', ja: 'シドニー', lat: -33.8688, lon: 151.2093 }, { en: 'Santiago', ja: 'サンティアゴ', lat: -33.4489, lon: -70.6693 },
    { en: 'Melbourne', ja: 'メルボルン', lat: -37.8136, lon: 144.9631 }, { en: 'Tokyo', ja: '東京', lat: 35.6762, lon: 139.6503 },
    { en: 'London', ja: 'ロンドン', lat: 51.5072, lon: -0.1276 }, { en: 'New York', ja: 'ニューヨーク', lat: 40.7128, lon: -74.006 },
  ];
  const ROUTES = [[0, 1], [2, 3], [4, 3], [4, 5]];
  // the five Platonic solids {p, q}: p-gon faces, q at each vertex
  const PLATO = [
    { p: 3, q: 3, V: 4, E: 6, F: 4, en: 'tetrahedron', ja: '正四面体', k: 0 }, { p: 4, q: 3, V: 8, E: 12, F: 6, en: 'cube', ja: '立方体', k: 1 },
    { p: 3, q: 4, V: 6, E: 12, F: 8, en: 'octahedron', ja: '正八面体', k: 2 }, { p: 5, q: 3, V: 20, E: 30, F: 12, en: 'dodecahedron', ja: '正十二面体', k: 3 },
    { p: 3, q: 5, V: 12, E: 30, F: 20, en: 'icosahedron', ja: '正二十面体', k: 4 },
  ];
  const NGON = { 3: ['triangle', '三角形'], 4: ['square', '正方形'], 5: ['pentagon', '五角形'] };

  /* ---------------- sph-girard ---------------- */
  Q['sph-girard'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const R = r.pick([1, 2, 3, 5, 10]), al = r.int(50, 120), be = r.int(50, 120), ga = r.int(Math.max(20, 185 - al - be), 140), ex = al + be + ga - 180, v = ex * DEG * R * R;
        return {
          q: [`A triangle on a sphere of radius $${R}$ has angles $${al}^\\circ$, $${be}^\\circ$ and $${ga}^\\circ$. What is its area?`, `半径 $${R}$ の球面上の三角形の角が $${al}^\\circ$、$${be}^\\circ$、$${ga}^\\circ$ です。面積はいくらですか。`],
          a: { type: 'num', v },
          hint: ['Girard: the area is the angle excess in radians times $R^2$.', 'ジラールの定理：面積は角の超過（ラジアン）に $R^2$ を掛けたものです。'],
          sol: [[`The angle sum is $${al + be + ga}^\\circ$, so the excess is $E=${ex}^\\circ=${f(ex * DEG, 4)}$ rad.`, `角の和は $${al + be + ga}^\\circ$ なので、超過は $E=${ex}^\\circ=${f(ex * DEG, 4)}$ rad です。`],
            [`The area is $E R^2=${f(ex * DEG, 4)}\\cdot ${R * R}=${f(v, 3)}$: the bigger the angle sum, the bigger the triangle.`, `面積は $E R^2=${f(ex * DEG, 4)}\\cdot ${R * R}=${f(v, 3)}$ です。角の和が大きいほど三角形は大きくなります。`]],
        };
      }
      if (form === 1) {
        const n = r.pick([3, 4, 5, 6, 8, 9, 10, 12]), th = 360 / n, den = 4 * n;
        return {
          q: [`A triangle has its vertices at the North Pole and at two points of the equator whose longitudes differ by $${f(th, th % 1 ? 1 : 0)}^\\circ$. What fraction of the sphere does it cover?`, `北極と、経度の差が $${f(th, th % 1 ? 1 : 0)}^\\circ$ の赤道上の 2 点を頂点とする三角形は、球面のどれだけの割合を覆いますか。`],
          a: { type: 'num', v: 1 / den, show: `\\tfrac{1}{${den}}` },
          hint: ['The two angles on the equator are right angles.', '赤道上の 2 つの角は直角です。'],
          sol: [[`The angles are $90^\\circ$, $90^\\circ$ and $${f(th, th % 1 ? 1 : 0)}^\\circ$ at the pole, so the excess is $E=\\tfrac{2\\pi}{${n}}$.`, `角は $90^\\circ$、$90^\\circ$ と極での $${f(th, th % 1 ? 1 : 0)}^\\circ$ なので、超過は $E=\\tfrac{2\\pi}{${n}}$ です。`],
            [`Divided by the whole sphere $4\\pi$ this is $\\tfrac{1}{${den}}$: indeed ${n} such triangles fill the northern hemisphere.`, `球面全体の $4\\pi$ で割ると $\\tfrac{1}{${den}}$ です。実際、このような三角形 ${n} 個で北半球が埋まります。`]],
          ...(n === 4 ? { set: { s: 90, lune: 0 } } : {}),
        };
      }
      const al = r.pick([15, 20, 30, 36, 40, 45, 60, 72, 90, 120]), dbl = r.chance(0.5), v = dbl ? al / 180 : al / 360;
      return {
        q: [`Two great circles meet at an angle of $${al}^\\circ$. What fraction of the sphere is ${dbl ? 'the double lune (the lune and its opposite lune together)' : 'one of the lunes'} of angle $${al}^\\circ$?`, `2 つの大円が $${al}^\\circ$ の角で交わります。角 $${al}^\\circ$ の${dbl ? '二重月形（月形とその向かいの月形を合わせたもの）' : '月形 1 つ'}は球面のどれだけの割合ですか。`],
        a: { type: 'num', v },
        hint: ['A lune of angle $\\alpha$ is the fraction $\\alpha/2\\pi$ of the sphere, area $2\\alpha$.', '角 $\\alpha$ の月形は球面の $\\alpha/2\\pi$ で、面積は $2\\alpha$ です。'],
        sol: [[`A lune of angle $\\alpha$ has area $2\\alpha R^2$, the fraction $\\tfrac{\\alpha}{2\\pi}=\\tfrac{${al}}{360}$ of $4\\pi R^2$.`, `角 $\\alpha$ の月形の面積は $2\\alpha R^2$ で、$4\\pi R^2$ のうち $\\tfrac{\\alpha}{2\\pi}=\\tfrac{${al}}{360}$ です。`],
          [dbl ? `The double lune is twice that, $\\tfrac{${al}}{180}=${f(v, 4)}$, area $4\\alpha R^2$: the piece the lab colors at each vertex.` : `So one lune is $${f(v, 4)}$ of the sphere.`, dbl ? `二重月形はその 2 倍の $\\tfrac{${al}}{180}=${f(v, 4)}$ で、面積は $4\\alpha R^2$ です。実験で各頂点に色を付けた部分です。` : `したがって月形 1 つは球面の $${f(v, 4)}$ です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form < 2) {
        const s = r.int(15, 115), A = equiAngle(s * DEG), E = 3 * A - PI, cs = Math.cos(s * DEG);
        if (form === 0) return {
          q: [`An equilateral spherical triangle on the unit sphere has sides of $${s}^\\circ$. Find its angle, in degrees to one decimal.`, `単位球面上の正三角形の辺が $${s}^\\circ$ です。その角を度で小数第 1 位まで求めてください。`],
          a: { type: 'num', v: r2(A / DEG, 1), tol: 0.06, unit: ['°', '°'] },
          hint: ['Use the law of cosines with all three sides equal to $s$.', '3 辺すべてが $s$ である余弦定理を使います。'],
          sol: [[`The law of cosines $\\cos s=\\cos^2 s+\\sin^2 s\\cos A$ gives $\\cos A=\\frac{\\cos s-\\cos^2 s}{\\sin^2 s}=\\frac{\\cos s}{1+\\cos s}$.`, `余弦定理 $\\cos s=\\cos^2 s+\\sin^2 s\\cos A$ から $\\cos A=\\frac{\\cos s-\\cos^2 s}{\\sin^2 s}=\\frac{\\cos s}{1+\\cos s}$ です。`],
            [`With $\\cos ${s}^\\circ=${f(cs, 4)}$: $\\cos A=${f(cs / (1 + cs), 4)}$, so $A=${f(A / DEG, 1)}^\\circ$, more than the Euclidean $60^\\circ$.`, `$\\cos ${s}^\\circ=${f(cs, 4)}$ なので $\\cos A=${f(cs / (1 + cs), 4)}$、$A=${f(A / DEG, 1)}^\\circ$ です。ユークリッドの $60^\\circ$ より大きくなります。`]],
          set: { s, lune: 0 },
        };
        return {
          q: [`An equilateral spherical triangle on the unit sphere has sides of $${s}^\\circ$. What is its area?`, `単位球面上の正三角形の辺が $${s}^\\circ$ です。面積はいくらですか。`],
          a: { type: 'num', v: E, tol: 0.002 },
          hint: ['Find the angle from $\\cos A=\\cos s/(1+\\cos s)$, then use Girard.', '$\\cos A=\\cos s/(1+\\cos s)$ から角を求め、ジラールの定理を使います。'],
          sol: [[`$\\cos A=\\frac{\\cos s}{1+\\cos s}=${f(cs / (1 + cs), 4)}$, so $A=${f(A, 4)}$ rad $=${f(A / DEG, 2)}^\\circ$.`, `$\\cos A=\\frac{\\cos s}{1+\\cos s}=${f(cs / (1 + cs), 4)}$ なので $A=${f(A, 4)}$ rad $=${f(A / DEG, 2)}^\\circ$ です。`],
            [`Girard: area $=3A-\\pi=${f(E, 4)}$, which is $${f(100 * E / (4 * PI), 2)}\\%$ of the sphere.`, `ジラールの定理より面積は $3A-\\pi=${f(E, 4)}$ で、球面の $${f(100 * E / (4 * PI), 2)}\\%$ です。`]],
          set: { s, lune: 0 },
        };
      }
      const b = r.int(30, 110), c = r.int(30, 110), al = r.int(30, 150), ca = Math.cos(b * DEG) * Math.cos(c * DEG) + Math.sin(b * DEG) * Math.sin(c * DEG) * Math.cos(al * DEG), a = Math.acos(ca) / DEG;
      return {
        q: [`A spherical triangle has sides $b=${b}^\\circ$ and $c=${c}^\\circ$ with included angle $\\alpha=${al}^\\circ$. Find the third side $a$ in degrees, to one decimal.`, `球面三角形の 2 辺が $b=${b}^\\circ$、$c=${c}^\\circ$ で、その間の角が $\\alpha=${al}^\\circ$ です。3 番目の辺 $a$ を度で小数第 1 位まで求めてください。`],
        a: { type: 'num', v: r2(a, 1), tol: 0.06, unit: ['°', '°'] },
        hint: ['The spherical law of cosines: $\\cos a=\\cos b\\cos c+\\sin b\\sin c\\cos\\alpha$.', '球面の余弦定理 $\\cos a=\\cos b\\cos c+\\sin b\\sin c\\cos\\alpha$ を使います。'],
        sol: [[`$\\cos a=\\cos ${b}^\\circ\\cos ${c}^\\circ+\\sin ${b}^\\circ\\sin ${c}^\\circ\\cos ${al}^\\circ=${f(ca, 4)}$.`, `$\\cos a=\\cos ${b}^\\circ\\cos ${c}^\\circ+\\sin ${b}^\\circ\\sin ${c}^\\circ\\cos ${al}^\\circ=${f(ca, 4)}$ です。`],
          [`So $a=${f(a, 1)}^\\circ$. For small sides the formula becomes the Euclidean $a^2=b^2+c^2-2bc\\cos\\alpha$.`, `したがって $a=${f(a, 1)}^\\circ$ です。辺が小さいときこの式はユークリッドの $a^2=b^2+c^2-2bc\\cos\\alpha$ になります。`]],
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const s = r.int(20, 115), A = equiAngle(s * DEG) / DEG, As = r2(A, 3), cA = Math.cos(As * DEG), sv = Math.acos(cA / (1 - cA)) / DEG;
        return {
          q: [`An equilateral spherical triangle on the unit sphere has all three angles equal to $${f(As, 3)}^\\circ$. How long are its sides, in degrees?`, `単位球面上の正三角形の 3 つの角がすべて $${f(As, 3)}^\\circ$ です。辺の長さは何度ですか。`],
          a: { type: 'num', v: sv, tol: 0.1, unit: ['°', '°'] },
          hint: ['Invert $\\cos A=\\cos s/(1+\\cos s)$ for $\\cos s$.', '$\\cos A=\\cos s/(1+\\cos s)$ を $\\cos s$ について解きます。'],
          sol: [[`From $\\cos A(1+\\cos s)=\\cos s$ we get $\\cos s=\\frac{\\cos A}{1-\\cos A}=\\frac{${f(cA, 5)}}{${f(1 - cA, 5)}}=${f(cA / (1 - cA), 5)}$.`, `$\\cos A(1+\\cos s)=\\cos s$ から $\\cos s=\\frac{\\cos A}{1-\\cos A}=\\frac{${f(cA, 5)}}{${f(1 - cA, 5)}}=${f(cA / (1 - cA), 5)}$ です。`],
            [`So $s=${f(sv, 2)}^\\circ$. The angles determine the triangle: on a sphere there are no similar triangles of different sizes.`, `したがって $s=${f(sv, 2)}^\\circ$ です。球面では角が三角形を決めます。大きさだけ違う相似な三角形はありません。`]],
          set: { s, lune: 0 },
        };
      }
      if (form === 1) {
        const km2 = r.pick([1000, 2500, 5000, 10000, 20000, 50000, 100000]), E = km2 / (RE * RE), sec = E / DEG * 3600;
        return {
          q: [`A surveyor measures a large triangle on the Earth (a sphere of radius $6371$ km) enclosing $${comma(km2)}$ km$^2$. By how many arcseconds does its angle sum exceed $180^\\circ$?`, `測量士が地球（半径 $6371$ km の球）上で面積 $${comma(km2)}$ km$^2$ の大きな三角形を測ります。角の和は $180^\\circ$ を何秒角超えますか。`],
          a: { type: 'num', v: sec, rel: 0.01, unit: ['″', '″'] },
          hint: ['The excess in radians is the area divided by $R^2$.', 'ラジアンでの超過は面積を $R^2$ で割ったものです。'],
          sol: [[`$E=\\frac{\\text{area}}{R^2}=\\frac{${comma(km2)}}{6371^2}=${sci(E)}$ rad.`, `$E=\\frac{\\text{面積}}{R^2}=\\frac{${comma(km2)}}{6371^2}=${sci(E)}$ rad です。`],
            [`One radian is $206265''$, so the excess is $${f(sec, 2)}''$: small, but geodesists of the nineteenth century measured exactly this.`, `1 rad は $206265''$ なので、超過は $${f(sec, 2)}''$ です。小さな値ですが、19 世紀の測地学者はまさにこれを測っていました。`]],
        };
      }
      if (form === 2) {
        const n = r.int(3, 9), th = r.int(Math.ceil(((n - 2) * 180) / n) + 3, 170);
        return {
          q: [`A regular spherical ${n}-gon on the unit sphere has every angle equal to $${th}^\\circ$. What is its area?`, `単位球面上の正 ${n} 角形の角がすべて $${th}^\\circ$ です。面積はいくらですか。`],
          a: { type: 'num', v: n * th * DEG - (n - 2) * PI },
          hint: ['Cut it into $n-2$ triangles from one vertex and add Girard\'s formula over them.', '1 つの頂点から $n-2$ 個の三角形に分け、それぞれのジラールの公式を足します。'],
          sol: [[`The $n-2$ triangles have angles adding up to the polygon's angle sum $${n}\\cdot${th}^\\circ$, and each contributes its own excess.`, `$n-2$ 個の三角形の角を合わせると多角形の角の和 $${n}\\cdot${th}^\\circ$ になり、それぞれが自分の超過を与えます。`],
            [`So the area is $\\sum\\theta-(n-2)\\pi=${f(n * th * DEG, 4)}-${n - 2}\\pi=${f(n * th * DEG - (n - 2) * PI, 4)}$, positive because each angle exceeds the Euclidean $${f(((n - 2) * 180) / n, 1)}^\\circ$.`, `面積は $\\sum\\theta-(n-2)\\pi=${f(n * th * DEG, 4)}-${n - 2}\\pi=${f(n * th * DEG - (n - 2) * PI, 4)}$ です。各角がユークリッドの $${f(((n - 2) * 180) / n, 1)}^\\circ$ より大きいので正になります。`]],
        };
      }
      return {
        q: ['Write the area of an equilateral triangle on the unit sphere as a function of its side $s$ (in radians).', '単位球面上の正三角形の面積を、辺 $s$（ラジアン）の関数として書いてください。'],
        a: { type: 'expr', v: '3*acos(cos(s)/(1+cos(s)))-pi', vars: ['s'], dom: { s: [0.3, 2] }, lhs: ['$E(s)=$', '$E(s)=$'] },
        hint: ['Each angle satisfies $\\cos A=\\cos s/(1+\\cos s)$; then use Girard.', '各角は $\\cos A=\\cos s/(1+\\cos s)$ を満たします。そのあとジラールの定理を使います。'],
        sol: [['The law of cosines with $a=b=c=s$ gives $\\cos A=\\frac{\\cos s}{1+\\cos s}$.', '$a=b=c=s$ の余弦定理から $\\cos A=\\frac{\\cos s}{1+\\cos s}$ です。'],
          ['Girard gives $E(s)=3\\arccos\\frac{\\cos s}{1+\\cos s}-\\pi$, which grows like $\\frac{\\sqrt3}{4}s^2$ for small $s$ (the Euclidean area) and reaches $2\\pi$, a hemisphere, at $s=\\tfrac{2\\pi}{3}$.', 'ジラールの定理より $E(s)=3\\arccos\\frac{\\cos s}{1+\\cos s}-\\pi$ です。小さな $s$ ではユークリッドの面積 $\\frac{\\sqrt3}{4}s^2$ のように増え、$s=\\tfrac{2\\pi}{3}$ で半球 $2\\pi$ に達します。']],
      };
    },
  ];

  /* ---------------- sph-routes ---------------- */
  const pairOf = (r) => { const i = r.int(0, 3), [a, b] = ROUTES[i]; return { i, A: CITIES[a], B: CITIES[b] }; };
  Q['sph-routes'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const l1 = r.int(-170, 60), dl = r.int(10, 110), l2 = l1 + dl, v = RE * dl * DEG;
        return {
          q: [`Two ships lie on the equator at longitudes $${lonTeX(l1)}$ and $${lonTeX(l2 > 180 ? l2 - 360 : l2)}$. How far apart are they along the shortest route, in km? (Earth radius $6371$ km.)`, `2 隻の船が赤道上の経度 $${lonTeX(l1)}$ と $${lonTeX(l2 > 180 ? l2 - 360 : l2)}$ にいます。最短経路での距離は何 km ですか（地球の半径は $6371$ km）。`],
          a: { type: 'num', v, unit: ['km', 'km'] },
          hint: ['The equator is a great circle, so the shortest route runs along it.', '赤道は大円なので、最短経路は赤道に沿います。'],
          sol: [[`The central angle is the difference of longitudes, $${dl}^\\circ=${f(dl * DEG, 4)}$ rad.`, `中心角は経度の差 $${dl}^\\circ=${f(dl * DEG, 4)}$ rad です。`],
            [`The distance is $R\\theta=6371\\cdot${f(dl * DEG, 4)}=${comma(v)}$ km; here the great circle and the rhumb line (due east) coincide.`, `距離は $R\\theta=6371\\cdot${f(dl * DEG, 4)}=${comma(v)}$ km です。ここでは大円と航程線（真東）が一致します。`]],
        };
      }
      if (form === 1) {
        const p1 = r.int(-60, 20), p2 = r.int(p1 + 15, 75), lo = r.int(-170, 170), v = RE * (p2 - p1) * DEG;
        return {
          q: [`How far is it along the meridian $${lonTeX(lo)}$ from latitude $${latTeX(p1)}$ to $${latTeX(p2)}$, in km? (Earth radius $6371$ km.)`, `子午線 $${lonTeX(lo)}$ に沿って、緯度 $${latTeX(p1)}$ から $${latTeX(p2)}$ までの距離は何 km ですか（地球の半径は $6371$ km）。`],
          a: { type: 'num', v, unit: ['km', 'km'] },
          hint: ['Meridians are halves of great circles.', '子午線は大円の半分です。'],
          sol: [[`The central angle is the difference of latitudes, $${p2 - p1}^\\circ=${f((p2 - p1) * DEG, 4)}$ rad.`, `中心角は緯度の差 $${p2 - p1}^\\circ=${f((p2 - p1) * DEG, 4)}$ rad です。`],
            [`So the distance is $${comma(v)}$ km, about $111.2$ km per degree of latitude.`, `したがって距離は $${comma(v)}$ km で、緯度 1 度あたり約 $111.2$ km です。`]],
        };
      }
      const p = r.int(-70, 75), v = merc(p * DEG);
      return {
        q: [`On Mercator's map with $y=\\ln\\tan\\!\\big(\\tfrac\\pi4+\\tfrac\\varphi2\\big)$ (Earth radius 1), at what height $y$ is the parallel of latitude $${latTeX(p)}$? Give three decimals.`, `$y=\\ln\\tan\\!\\big(\\tfrac\\pi4+\\tfrac\\varphi2\\big)$（地球の半径を 1 とする）のメルカトル図で、緯度 $${latTeX(p)}$ の緯線の高さ $y$ はいくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: r2(v, 3), tol: 0.0015 },
        hint: ['Latitudes south of the equator are negative.', '南緯は負の値です。'],
        sol: [[`$\\varphi=${p}^\\circ=${f(p * DEG, 4)}$ rad, so $\\tfrac\\pi4+\\tfrac\\varphi2=${f(PI / 4 + (p * DEG) / 2, 4)}$.`, `$\\varphi=${p}^\\circ=${f(p * DEG, 4)}$ rad なので $\\tfrac\\pi4+\\tfrac\\varphi2=${f(PI / 4 + (p * DEG) / 2, 4)}$ です。`],
          [`$y=\\ln\\tan(${f(PI / 4 + (p * DEG) / 2, 4)})=${f(v, 3)}$. Compare the latitude itself, $${f(p * DEG, 3)}$: the map stretches more and more toward the poles.`, `$y=\\ln\\tan(${f(PI / 4 + (p * DEG) / 2, 4)})=${f(v, 3)}$ です。緯度そのもの $${f(p * DEG, 3)}$ と比べると、地図は極に近づくほど引き伸ばされています。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const { i, A, B } = pairOf(r), th = haversine(A.lat * DEG, A.lon * DEG, B.lat * DEG, B.lon * DEG), v = RE * th;
        return {
          q: [`${A.en} is at $(${latTeX(A.lat)},\\ ${lonTeX(A.lon)})$ and ${B.en} at $(${latTeX(B.lat)},\\ ${lonTeX(B.lon)})$. Find the great-circle distance between them in km, on a sphere of radius $6371$ km.`, `${A.ja}は $(${latTeX(A.lat)},\\ ${lonTeX(A.lon)})$、${B.ja}は $(${latTeX(B.lat)},\\ ${lonTeX(B.lon)})$ にあります。半径 $6371$ km の球として、両者の大円距離を km で求めてください。`],
          a: { type: 'num', v, rel: 0.003, unit: ['km', 'km'] },
          hint: ['Haversine: $\\sin^2\\frac\\theta2=\\sin^2\\frac{\\Delta\\varphi}2+\\cos\\varphi_1\\cos\\varphi_2\\sin^2\\frac{\\Delta\\lambda}2$.', 'ハバーサイン公式 $\\sin^2\\frac\\theta2=\\sin^2\\frac{\\Delta\\varphi}2+\\cos\\varphi_1\\cos\\varphi_2\\sin^2\\frac{\\Delta\\lambda}2$ を使います。'],
          sol: [[`With $\\Delta\\varphi=${f(B.lat - A.lat, 4)}^\\circ$ and $\\Delta\\lambda=${f(wrapPi((B.lon - A.lon) * DEG) / DEG, 4)}^\\circ$ the formula gives $\\theta=${f(th, 4)}$ rad $=${f(th / DEG, 2)}^\\circ$.`, `$\\Delta\\varphi=${f(B.lat - A.lat, 4)}^\\circ$、$\\Delta\\lambda=${f(wrapPi((B.lon - A.lon) * DEG) / DEG, 4)}^\\circ$ を代入すると $\\theta=${f(th, 4)}$ rad $=${f(th / DEG, 2)}^\\circ$ です。`],
            [`The distance is $R\\theta=${comma(v)}$ km, the length of the blue route in the lab.`, `距離は $R\\theta=${comma(v)}$ km で、実験の青い経路の長さです。`]],
          set: { route: i },
        };
      }
      if (form === 1) {
        const p = r.pick([20, 30, 35, 40, 45, 50, 55, 60]), dl = r.pick([40, 60, 80, 90, 100, 120]), along = RE * Math.cos(p * DEG) * dl * DEG, th = 2 * Math.asin(Math.cos(p * DEG) * Math.sin((dl * DEG) / 2)), gc = RE * th;
        return {
          q: [`Two ports lie on the parallel $${p}^\\circ$N, $${dl}^\\circ$ of longitude apart. Sailing due east along the parallel is a rhumb line. How much shorter, in km, is the great circle?`, `2 つの港が北緯 $${p}^\\circ$ の緯線上に、経度で $${dl}^\\circ$ 離れてあります。緯線に沿って真東へ進むのは航程線です。大円はそれより何 km 短いですか。`],
          a: { type: 'num', v: along - gc, rel: 0.005, unit: ['km', 'km'] },
          hint: ['The parallel has radius $R\\cos\\varphi$. For the great circle use the haversine formula with $\\Delta\\varphi=0$.', '緯線の半径は $R\\cos\\varphi$ です。大円にはハバーサイン公式を $\\Delta\\varphi=0$ で使います。'],
          sol: [[`Along the parallel: $R\\cos\\varphi\\,\\Delta\\lambda=6371\\cdot\\cos ${p}^\\circ\\cdot${f(dl * DEG, 4)}=${comma(along)}$ km.`, `緯線に沿うと $R\\cos\\varphi\\,\\Delta\\lambda=6371\\cdot\\cos ${p}^\\circ\\cdot${f(dl * DEG, 4)}=${comma(along)}$ km です。`],
            [`Great circle: $\\sin\\frac\\theta2=\\cos ${p}^\\circ\\sin ${dl / 2}^\\circ$ gives $\\theta=${f(th, 4)}$, so $${comma(gc)}$ km.`, `大円では $\\sin\\frac\\theta2=\\cos ${p}^\\circ\\sin ${dl / 2}^\\circ$ から $\\theta=${f(th, 4)}$、つまり $${comma(gc)}$ km です。`],
            [`The great circle saves $${comma(along - gc)}$ km by bowing toward the pole.`, `大円は極の側へふくらむことで $${comma(along - gc)}$ km 短くなります。`]],
        };
      }
      const { i, A, B } = pairOf(r), c = deg360(course(A.lat * DEG, A.lon * DEG, B.lat * DEG, B.lon * DEG));
      return {
        q: [`An aircraft leaves ${A.en} $(${latTeX(A.lat)},\\ ${lonTeX(A.lon)})$ on the great circle to ${B.en} $(${latTeX(B.lat)},\\ ${lonTeX(B.lon)})$. What is its initial course, in degrees clockwise from north (to one decimal)?`, `航空機が${A.ja} $(${latTeX(A.lat)},\\ ${lonTeX(A.lon)})$ から${B.ja} $(${latTeX(B.lat)},\\ ${lonTeX(B.lon)})$ への大円航路で出発します。出発時の針路を北から時計回りの度で、小数第 1 位まで求めてください。`],
        a: { type: 'num', v: r2(c, 1), tol: 0.1, unit: ['°', '°'] },
        hint: ['$\\tan\\theta_0=\\frac{\\sin\\Delta\\lambda\\cos\\varphi_2}{\\cos\\varphi_1\\sin\\varphi_2-\\sin\\varphi_1\\cos\\varphi_2\\cos\\Delta\\lambda}$, with the quadrant from the signs.', '$\\tan\\theta_0=\\frac{\\sin\\Delta\\lambda\\cos\\varphi_2}{\\cos\\varphi_1\\sin\\varphi_2-\\sin\\varphi_1\\cos\\varphi_2\\cos\\Delta\\lambda}$ を使い、象限は符号から決めます。'],
        sol: [[`This is the angle at the departure point in the spherical triangle with the North Pole, from the law of sines and cosines together (the atan2 form).`, `これは北極を含む球面三角形の出発点での角で、正弦定理と余弦定理を合わせた形（atan2 の形）から求まります。`],
          [`It gives $\\theta_0=${f(c, 1)}^\\circ$. The course then keeps turning, while the rhumb line holds one course all the way.`, `結果は $\\theta_0=${f(c, 1)}^\\circ$ です。その後この針路は回り続けますが、航程線はずっと 1 つの針路を保ちます。`]],
        set: { route: i },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const p0 = r.int(-50, 50), c0 = r.int(20, 160), k = Math.abs(Math.cos(p0 * DEG) * Math.sin(c0 * DEG)), v = Math.acos(k) / DEG;
        return {
          q: [`A great circle passes through latitude $${latTeX(p0)}$ heading on course $${c0}^\\circ$ (clockwise from north). What is the highest latitude, north or south, that the full great circle reaches? Give degrees to one decimal.`, `ある大円が緯度 $${latTeX(p0)}$ を針路 $${c0}^\\circ$（北から時計回り）で通ります。この大円全体が達する最も高い緯度（北または南）を度で小数第 1 位まで求めてください。`],
          a: { type: 'num', v: r2(v, 1), tol: 0.06, unit: ['°', '°'] },
          hint: ['Clairaut: $\\cos\\varphi\\sin\\theta$ is constant along a great circle, and at the highest point the course is due east or west.', 'クレローの関係：大円に沿って $\\cos\\varphi\\sin\\theta$ は一定で、最も高い点では針路が真東か真西です。'],
          sol: [[`$\\cos\\varphi_0\\sin\\theta_0=\\cos ${p0}^\\circ\\sin ${c0}^\\circ=${f(Math.cos(p0 * DEG) * Math.sin(c0 * DEG), 4)}$.`, `$\\cos\\varphi_0\\sin\\theta_0=\\cos ${p0}^\\circ\\sin ${c0}^\\circ=${f(Math.cos(p0 * DEG) * Math.sin(c0 * DEG), 4)}$ です。`],
            [`At the vertex $\\sin\\theta=\\pm1$, so $\\cos\\varphi_{\\max}=${f(k, 4)}$ and $\\varphi_{\\max}=${f(v, 1)}^\\circ$, which is also the tilt of the circle's plane from the equator.`, `頂点では $\\sin\\theta=\\pm1$ なので $\\cos\\varphi_{\\max}=${f(k, 4)}$、$\\varphi_{\\max}=${f(v, 1)}^\\circ$ です。これは大円の面が赤道面となす傾きでもあります。`]],
        };
      }
      if (form === 1) return {
        q: ['On Mercator\'s map $y=\\ln\\tan\\!\\big(\\tfrac\\pi4+\\tfrac x2\\big)$ at latitude $x$. Find $\\dfrac{dy}{dx}$, the map\'s vertical stretch.', 'メルカトル図では緯度 $x$ で $y=\\ln\\tan\\!\\big(\\tfrac\\pi4+\\tfrac x2\\big)$ です。地図の縦方向の伸び $\\dfrac{dy}{dx}$ を求めてください。'],
        a: { type: 'expr', v: '1/cos(x)', vars: ['x'], dom: { x: [-1.2, 1.2] }, lhs: ['$\\dfrac{dy}{dx}=$', '$\\dfrac{dy}{dx}=$'] },
        hint: ['Differentiate, then use $2\\sin u\\cos u=\\sin 2u$ with $u=\\tfrac\\pi4+\\tfrac x2$.', '微分してから、$u=\\tfrac\\pi4+\\tfrac x2$ として $2\\sin u\\cos u=\\sin 2u$ を使います。'],
        sol: [['$\\dfrac{dy}{dx}=\\dfrac{\\sec^2 u}{2\\tan u}=\\dfrac{1}{2\\sin u\\cos u}=\\dfrac{1}{\\sin(\\tfrac\\pi2+x)}=\\dfrac1{\\cos x}$.', '$\\dfrac{dy}{dx}=\\dfrac{\\sec^2 u}{2\\tan u}=\\dfrac{1}{2\\sin u\\cos u}=\\dfrac{1}{\\sin(\\tfrac\\pi2+x)}=\\dfrac1{\\cos x}$ です。'],
          ['A parallel of radius $\\cos x$ is drawn with length $2\\pi$, a horizontal stretch of $\\sec x$; the vertical stretch $\\sec x$ matches it, so small shapes keep their angles and a constant course is a straight line.', '半径 $\\cos x$ の緯線は長さ $2\\pi$ で描かれるので横方向の伸びは $\\sec x$ です。縦方向の伸び $\\sec x$ がこれと一致するので、小さな図形は角度を保ち、針路一定の経路は直線になります。']],
      };
      if (form === 2) {
        const { i, A, B } = pairOf(r), p1 = A.lat * DEG, p2 = B.lat * DEG, dl = wrapPi((B.lon - A.lon) * DEG), ds = merc(p2) - merc(p1), c = deg360(Math.atan2(dl, ds));
        return {
          q: [`A ship sails a rhumb line from ${A.en} $(${latTeX(A.lat)},\\ ${lonTeX(A.lon)})$ to ${B.en} $(${latTeX(B.lat)},\\ ${lonTeX(B.lon)})$, taking the shorter way in longitude. What constant course does it steer, in degrees clockwise from north (to one decimal)?`, `船が${A.ja} $(${latTeX(A.lat)},\\ ${lonTeX(A.lon)})$ から${B.ja} $(${latTeX(B.lat)},\\ ${lonTeX(B.lon)})$ まで、経度の差が小さい向きに航程線で進みます。保つ針路を北から時計回りの度で、小数第 1 位まで求めてください。`],
          a: { type: 'num', v: r2(c, 1), tol: 0.1, unit: ['°', '°'] },
          hint: ['On Mercator\'s map the route is straight: $\\tan\\theta=\\Delta\\lambda/\\Delta y$.', 'メルカトル図上でこの経路は直線なので $\\tan\\theta=\\Delta\\lambda/\\Delta y$ です。'],
          sol: [[`$\\Delta\\lambda=${f(dl, 4)}$ rad and $\\Delta y=\\ln\\tan(\\tfrac\\pi4+\\tfrac{\\varphi_2}2)-\\ln\\tan(\\tfrac\\pi4+\\tfrac{\\varphi_1}2)=${f(ds, 4)}$.`, `$\\Delta\\lambda=${f(dl, 4)}$ rad、$\\Delta y=\\ln\\tan(\\tfrac\\pi4+\\tfrac{\\varphi_2}2)-\\ln\\tan(\\tfrac\\pi4+\\tfrac{\\varphi_1}2)=${f(ds, 4)}$ です。`],
            [`The course is the direction of the straight line, $\\theta=${f(c, 1)}^\\circ$, the orange route's fixed heading in the lab.`, `針路はこの直線の向きで $\\theta=${f(c, 1)}^\\circ$ です。実験のオレンジの経路が保つ針路です。`]],
          set: { route: i },
        };
      }
      const p = r.pick([30, 40, 45, 50, 60]), dl = r.pick([60, 90, 120, 150]), along = Math.cos(p * DEG) * dl * DEG, th = 2 * Math.asin(Math.cos(p * DEG) * Math.sin((dl * DEG) / 2)), v = 100 * (along / th - 1);
      return {
        q: [`Between two points on the parallel $${p}^\\circ$N that are $${dl}^\\circ$ apart in longitude, by what percentage is the rhumb line (along the parallel) longer than the great circle?`, `北緯 $${p}^\\circ$ の緯線上で経度が $${dl}^\\circ$ 離れた 2 点の間では、航程線（緯線に沿う経路）は大円より何パーセント長いですか。`],
        a: { type: 'num', v, tol: 0.15, unit: ['%', '%'] },
        hint: ['The ratio does not depend on the Earth\'s radius.', 'この比は地球の半径によりません。'],
        sol: [[`Parallel: $\\cos ${p}^\\circ\\cdot${f(dl * DEG, 4)}=${f(along, 4)}$ (in units of $R$). Great circle: $2\\arcsin(\\cos ${p}^\\circ\\sin ${dl / 2}^\\circ)=${f(th, 4)}$.`, `緯線は $\\cos ${p}^\\circ\\cdot${f(dl * DEG, 4)}=${f(along, 4)}$（$R$ を単位とします）、大円は $2\\arcsin(\\cos ${p}^\\circ\\sin ${dl / 2}^\\circ)=${f(th, 4)}$ です。`],
          [`The rhumb line is $${f(v, 2)}\\%$ longer; the gap grows with latitude and with the difference in longitude.`, `航程線は $${f(v, 2)}\\%$ 長くなります。差は緯度が高いほど、経度の差が大きいほど広がります。`]],
      };
    },
  ];

  /* ---------------- sph-polyhedra ---------------- */
  // prisms and pyramids over an n-gon, and the Platonic solids
  const family = (r) => {
    const t = r.int(0, 2), n = r.int(5, 12);
    if (t === 0) return { V: 2 * n, E: 3 * n, F: n + 2, en: `a prism over a ${n}-gon`, ja: `${n} 角形を底面とする角柱` };
    if (t === 1) return { V: n + 1, E: 2 * n, F: n + 1, en: `a pyramid over a ${n}-gon`, ja: `${n} 角形を底面とする角錐` };
    const P = r.pick(PLATO); return { V: P.V, E: P.E, F: P.F, en: `a ${P.en}`, ja: P.ja, k: P.k };
  };
  Q['sph-polyhedra'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const S = family(r), ask = r.int(0, 2), names = [['$V$ (vertices)', '$V$（頂点の数）'], ['$E$ (edges)', '$E$（辺の数）'], ['$F$ (faces)', '$F$（面の数）']], vals = [S.V, S.E, S.F];
        const given = [0, 1, 2].filter((j) => j !== ask);
        return {
          q: [`For ${S.en}, ${names[given[0]][0]} $=${vals[given[0]]}$ and ${names[given[1]][0]} $=${vals[given[1]]}$. Find ${names[ask][0]}.`, `${S.ja}では ${names[given[0]][1]} $=${vals[given[0]]}$、${names[given[1]][1]} $=${vals[given[1]]}$ です。${names[ask][1]}を求めてください。`],
          a: { type: 'int', v: vals[ask] },
          hint: ['Euler: $V-E+F=2$ for every convex polyhedron.', 'オイラーの公式：凸多面体では $V-E+F=2$ です。'],
          sol: [[`From $V-E+F=2$: ${['$V=2+E-F$', '$E=V+F-2$', '$F=2-V+E$'][ask]}.`, `$V-E+F=2$ から ${['$V=2+E-F$', '$E=V+F-2$', '$F=2-V+E$'][ask]} です。`],
            [`So the answer is $${vals[ask]}$. Projected onto a sphere, the solid becomes a tiling with the same counts, and Girard's formula proves the relation.`, `答えは $${vals[ask]}$ です。球面へ射影すると同じ個数のタイル張りになり、ジラールの公式がこの関係を証明します。`]],
          ...(S.k !== undefined ? { set: { poly: S.k, t: 1 } } : {}),
        };
      }
      if (form === 1) {
        const P = r.pick(PLATO);
        return {
          q: [`The faces of a ${P.en} are projected radially onto the unit sphere. What is the area of one spherical face?`, `${P.ja}の面を単位球面へ放射状に射影します。球面上の 1 つの面の面積はいくらですか。`],
          a: { type: 'num', v: (4 * PI) / P.F, show: piFrac(4, P.F) },
          hint: ['The faces are congruent and tile the whole sphere.', '面はすべて合同で、球面全体を敷きつめます。'],
          sol: [[`The ${P.F} congruent faces cover the sphere of area $4\\pi$ exactly once.`, `${P.F} 個の合同な面が面積 $4\\pi$ の球面をちょうど 1 回覆います。`],
            [`So each has area $${piFrac(4, P.F)}=${f((4 * PI) / P.F, 4)}$.`, `したがって各面の面積は $${piFrac(4, P.F)}=${f((4 * PI) / P.F, 4)}$ です。`]],
          set: { poly: P.k, t: 1 },
        };
      }
      const P = r.pick(PLATO), ang = (180 * (P.p - 2)) / P.p, d = 360 - P.q * ang;
      return {
        q: [`At each vertex of a ${P.en}, ${P.q} regular ${NGON[P.p][0]}s meet. What is the angle defect at a vertex, in degrees?`, `${P.ja}の各頂点には正${NGON[P.p][1]}が ${P.q} 枚集まります。頂点での角不足は何度ですか。`],
        a: { type: 'num', v: d, tol: 0.01, unit: ['°', '°'] },
        hint: ['The defect is $360^\\circ$ minus the angles that meet there.', '角不足は $360^\\circ$ からそこに集まる角を引いたものです。'],
        sol: [[`Each face angle is $\\frac{(${P.p}-2)\\cdot180^\\circ}{${P.p}}=${ang}^\\circ$, and $${P.q}$ of them meet: $${P.q * ang}^\\circ$.`, `面の角はそれぞれ $\\frac{(${P.p}-2)\\cdot180^\\circ}{${P.p}}=${ang}^\\circ$ で、$${P.q}$ 個集まるので $${P.q * ang}^\\circ$ です。`],
          [`The defect is $${d}^\\circ$, and the ${P.V} vertices together carry $${P.V}\\cdot${d}^\\circ=720^\\circ=4\\pi$, as Descartes' theorem requires.`, `角不足は $${d}^\\circ$ で、${P.V} 個の頂点を合わせると $${P.V}\\cdot${d}^\\circ=720^\\circ=4\\pi$ になり、デカルトの定理の通りです。`]],
        set: { poly: P.k, t: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const n = r.int(4, 18), kind = r.int(0, 1);
        if (kind) {
          const pl = r.chance(0.5), P = r.pick(PLATO), V = pl ? P.V : 2 * n, d = 720 / V, dTeX = String(r2(d, 3));
          return {
            q: [`A convex polyhedron has the same angle defect $${dTeX}^\\circ$ at every vertex. How many vertices does it have?`, `ある凸多面体はすべての頂点で同じ角不足 $${dTeX}^\\circ$ をもちます。頂点はいくつありますか。`],
            a: { type: 'int', v: V },
            hint: ['Descartes: the defects of a convex polyhedron add up to $720^\\circ$.', 'デカルトの定理：凸多面体の角不足の総和は $720^\\circ$ です。'],
            sol: [[`The total defect is $720^\\circ=4\\pi$, whatever the polyhedron.`, `角不足の総和は、どんな凸多面体でも $720^\\circ=4\\pi$ です。`], [`So $V=\\frac{720^\\circ}{${dTeX}^\\circ}=${V}$, ${pl ? `the ${P.en}` : `for example a prism over a ${n}-gon`}.`, `したがって $V=\\frac{720^\\circ}{${dTeX}^\\circ}=${V}$ です。${pl ? P.ja : `たとえば ${n} 角形を底面とする角柱`}がその例です。`]],
            ...(pl ? { set: { poly: P.k, t: 0 } } : {}),
          };
        }
        const d = 360 / n;
        return {
          q: [`A prism over a regular ${n}-gon has two squares and one ${n}-gon at each vertex. Find the angle defect at a vertex in degrees, and check Descartes' theorem.`, `正 ${n} 角形を底面とする角柱では、各頂点に正方形 2 枚と ${n} 角形 1 枚が集まります。頂点での角不足を度で求め、デカルトの定理を確かめてください。`],
          a: { type: 'num', v: d, tol: 0.01, unit: ['°', '°'] },
          hint: ['The angle of a regular $n$-gon is $180^\\circ(n-2)/n$.', '正 $n$ 角形の角は $180^\\circ(n-2)/n$ です。'],
          sol: [[`The angles at a vertex are $90^\\circ+90^\\circ+${f((180 * (n - 2)) / n, 2)}^\\circ$, so the defect is $360^\\circ-180^\\circ-${f((180 * (n - 2)) / n, 2)}^\\circ=\\frac{360^\\circ}{${n}}=${f(d, 2)}^\\circ$.`, `頂点での角は $90^\\circ+90^\\circ+${f((180 * (n - 2)) / n, 2)}^\\circ$ なので、角不足は $360^\\circ-180^\\circ-${f((180 * (n - 2)) / n, 2)}^\\circ=\\frac{360^\\circ}{${n}}=${f(d, 2)}^\\circ$ です。`],
            [`The $${2 * n}$ vertices carry $${2 * n}\\cdot\\frac{360^\\circ}{${n}}=720^\\circ$ in total, as Descartes requires.`, `$${2 * n}$ 個の頂点の合計は $${2 * n}\\cdot\\frac{360^\\circ}{${n}}=720^\\circ$ で、デカルトの定理の通りです。`]],
        };
      }
      if (form === 1) {
        const P = r.pick(PLATO), th = 360 / P.q, sum = P.p * th;
        return {
          q: [`Project a ${P.en} onto its circumscribed sphere. What is the angle sum of one spherical face, in degrees?`, `${P.ja}を外接球面へ射影します。球面上の 1 つの面の角の和は何度ですか。`],
          a: { type: 'num', v: sum, tol: 0.01, unit: ['°', '°'] },
          hint: [`On the sphere the ${P.q} angles around a vertex are equal and add up to $360^\\circ$.`, `球面上では頂点のまわりの ${P.q} 個の角は等しく、和は $360^\\circ$ です。`],
          sol: [[`Each spherical angle is $\\frac{360^\\circ}{${P.q}}=${f(th, 0)}^\\circ$, and a face has ${P.p} of them: $${f(sum, 0)}^\\circ$.`, `球面上の角はそれぞれ $\\frac{360^\\circ}{${P.q}}=${f(th, 0)}^\\circ$ で、1 つの面にはそれが ${P.p} 個あるので $${f(sum, 0)}^\\circ$ です。`],
            [`The excess over the flat $${180 * (P.p - 2)}^\\circ$ is $${f(sum - 180 * (P.p - 2), 0)}^\\circ=${piFrac(4, P.F)}$, exactly the face's share $4\\pi/${P.F}$ of the sphere.`, `平面での $${180 * (P.p - 2)}^\\circ$ を超える分は $${f(sum - 180 * (P.p - 2), 0)}^\\circ=${piFrac(4, P.F)}$ で、ちょうど球面の $4\\pi/${P.F}$ にあたります。`]],
          set: { poly: P.k, t: 1 },
        };
      }
      const S = family(r);
      return {
        q: [`Project ${S.en} ($V=${S.V}$, $E=${S.E}$, $F=${S.F}$) onto a sphere around an interior point. What is the sum of all the angles of all the spherical faces, as a multiple of $\\pi$?`, `${S.ja}（$V=${S.V}$、$E=${S.E}$、$F=${S.F}$）を内部の点を中心とする球面へ射影します。球面上のすべての面のすべての角の和は $\\pi$ の何倍ですか。`],
        a: { type: 'int', v: 2 * S.V },
        hint: ['Group the angles by vertex instead of by face.', '角を面ごとではなく頂点ごとにまとめます。'],
        sol: [[`Around each of the $${S.V}$ vertices the spherical angles fill out a full turn $2\\pi$.`, `$${S.V}$ 個の頂点のまわりで、球面上の角はそれぞれ 1 回転 $2\\pi$ を埋めます。`],
          [`So the total is $2\\pi V=${2 * S.V}\\pi$. Subtracting $\\sum_f(n_f-2)\\pi=2\\pi(E-F)=${2 * (S.E - S.F)}\\pi$ leaves the total area $${2 * S.V - 2 * (S.E - S.F)}\\pi=4\\pi$.`, `したがって総和は $2\\pi V=${2 * S.V}\\pi$ です。$\\sum_f(n_f-2)\\pi=2\\pi(E-F)=${2 * (S.E - S.F)}\\pi$ を引くと、面積の総和 $${2 * S.V - 2 * (S.E - S.F)}\\pi=4\\pi$ が残ります。`]],
        ...(S.k !== undefined ? { set: { poly: S.k, t: 1 } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const h = r.pick([0, 20, 30, 40, 60, 80, 110]), ask = r.int(0, 1), V = 20 + 2 * h, E = 30 + 3 * h;
        return {
          q: [`A convex polyhedron has only pentagonal and hexagonal faces, exactly three faces at each vertex, and $${h}$ hexagons. ${ask ? 'How many vertices does it have?' : 'How many pentagons does it have?'}`, `ある凸多面体は五角形と六角形の面だけをもち、各頂点にちょうど 3 つの面が集まり、六角形は $${h}$ 枚です。${ask ? '頂点はいくつありますか。' : '五角形は何枚ありますか。'}`],
          a: { type: 'int', v: ask ? V : 12 },
          hint: ['Write $V$, $E$, $F$ in terms of the numbers $p$ of pentagons and $h$ of hexagons, then use Euler.', '五角形の数 $p$ と六角形の数 $h$ で $V$、$E$、$F$ を表し、オイラーの公式を使います。'],
          sol: [['Counting corners and sides: $3V=5p+6h$ and $2E=5p+6h$, with $F=p+h$.', '角と辺を数えると $3V=5p+6h$、$2E=5p+6h$、$F=p+h$ です。'],
            ['Then $V-E+F=\\frac{5p+6h}{3}-\\frac{5p+6h}{2}+p+h=\\frac p6=2$, so $p=12$ whatever $h$ is.', 'すると $V-E+F=\\frac{5p+6h}{3}-\\frac{5p+6h}{2}+p+h=\\frac p6=2$ なので、$h$ によらず $p=12$ です。'],
            [ask ? `So $V=\\frac{60+6\\cdot${h}}{3}=${V}$ (and $E=${E}$). With $h=20$ this is the football, $V=60$.` : `Twelve pentagons, as on a football ($h=20$) and on every fullerene molecule.`, ask ? `したがって $V=\\frac{60+6\\cdot${h}}{3}=${V}$（$E=${E}$）です。$h=20$ ならサッカーボールで $V=60$ です。` : `五角形は 12 枚で、サッカーボール（$h=20$）やあらゆるフラーレン分子と同じです。`]],
          ...(h === 20 ? { set: { poly: 5, t: 1 } } : {}),
        };
      }
      if (form === 1) {
        const V = r.int(8, 80), E = 3 * V - 6, F = 2 * V - 4;
        return {
          q: [`A geodesic sphere is tiled by spherical triangles only, with $V=${V}$ vertices. Find the number of edges $E$ and of faces $F$.`, `測地ドームのような球面が球面三角形だけで敷きつめられていて、頂点は $V=${V}$ 個です。辺の数 $E$ と面の数 $F$ を求めてください。`],
          a: { type: 'tuple', v: [E, F], labels: ['$E$', '$F$'], tol: 0.01 },
          hint: ['Each triangle has three edges and each edge borders two triangles: $3F=2E$.', '三角形には辺が 3 本あり、各辺は 2 つの三角形に接するので $3F=2E$ です。'],
          sol: [[`With $3F=2E$, Euler's $V-E+F=2$ becomes $V-\\tfrac E3=2$, so $E=3V-6=${E}$.`, `$3F=2E$ を使うと、オイラーの公式 $V-E+F=2$ は $V-\\tfrac E3=2$ になり、$E=3V-6=${E}$ です。`],
            [`Then $F=\\tfrac23E=2V-4=${F}$, and the average triangle covers $\\tfrac{4\\pi}{${F}}=${f((4 * PI) / F, 4)}$, so its angles exceed $\\pi$ by that much.`, `すると $F=\\tfrac23E=2V-4=${F}$ で、三角形の平均面積は $\\tfrac{4\\pi}{${F}}=${f((4 * PI) / F, 4)}$、つまり角の和はそれだけ $\\pi$ を超えます。`]],
        };
      }
      const P = r.pick(PLATO.filter((x) => x.p > 3 || x.q > 3));
      return {
        q: [`In the spherical ${P.en} tiling every face is a regular spherical ${NGON[P.p][0]} whose angles all equal $x$. Write the area of a face as a function of $x$ (in radians).`, `球面上の${P.ja}のタイル張りでは、どの面も角がすべて $x$ の正球面${NGON[P.p][1]}です。1 つの面の面積を $x$（ラジアン）の関数として書いてください。`],
        a: { type: 'expr', v: `${P.p}*x-${P.p - 2}*pi`, vars: ['x'], dom: { x: [1.2, 2.6] }, lhs: ['$A(x)=$', '$A(x)=$'] },
        hint: ['A spherical $n$-gon has area $\\sum\\theta_i-(n-2)\\pi$.', '球面 $n$ 角形の面積は $\\sum\\theta_i-(n-2)\\pi$ です。'],
        sol: [[`With $${P.p}$ equal angles, $A(x)=${P.p}x-${P.p - 2 === 1 ? '' : P.p - 2}\\pi$.`, `等しい角が $${P.p}$ 個なので $A(x)=${P.p}x-${P.p - 2 === 1 ? '' : P.p - 2}\\pi$ です。`],
          [`In the tiling $${P.q}$ faces meet at each vertex, so $x=\\frac{2\\pi}{${P.q}}$ and $A=${piFrac(4, P.F)}$, the share $4\\pi/${P.F}$ of each of the ${P.F} faces.`, `タイル張りでは各頂点に $${P.q}$ 枚の面が集まるので $x=\\frac{2\\pi}{${P.q}}$、$A=${piFrac(4, P.F)}$ で、${P.F} 枚の面それぞれの取り分 $4\\pi/${P.F}$ です。`]],
        set: { poly: P.k, t: 1 },
      };
    },
  ];
})();
