'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const DEG = Math.PI / 180, RHO = 1.025, G = 9.81, TAU = 2 * Math.PI;

  /* ---------------- ship-heel ---------------- */
  Q['ship-heel'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const V = r.step(800, 30000, 50), D = RHO * V;
        return {
          q: [`A hull displaces $${V}$ m³ of sea water (density $1.025$ t/m³). What is the ship's mass, its displacement, in tonnes?`, `ある船体が $${V}$ m³ の海水（密度 $1.025$ t/m³）を押しのけています。船の質量、すなわち排水量は何トンですか。`],
          a: { type: 'num', v: D, rel: 0.002, unit: ['t', 't'] },
          hint: ['A floating body weighs exactly the water it displaces.', '浮かんでいる物体の重さは、押しのけた水の重さにちょうど等しくなります。'],
          sol: [[`$\\Delta = \\rho\\nabla = 1.025 \\times ${V}$.`, `$\\Delta = \\rho\\nabla = 1.025 \\times ${V}$ です。`], [`$\\Delta = ${n(D, 1)}$ t: Archimedes' principle, with the slightly denser sea water carrying 2.5% more than fresh water would.`, `$\\Delta = ${n(D, 1)}$ t です。アルキメデスの原理で、少し密度の大きい海水は、真水より 2.5% 多く支えます。`]],
        };
      }
      if (form === 1) {
        const KM = r.step(4.5, 9, 0.05), KG = KM - r.step(0.2, 1.8, 0.05), GM = KM - KG;
        return {
          q: [`A ship has $KM = ${n(KM, 2)}$ m and $KG = ${n(KG, 2)}$ m. What is its metacentric height $GM$?`, `ある船の $KM = ${n(KM, 2)}$ m、$KG = ${n(KG, 2)}$ m です。メタセンター高さ $GM$ はいくらですか。`],
          a: { type: 'num', v: GM, tol: 0.006, unit: ['m', 'm'] },
          hint: ['Both heights are measured from the keel K.', 'どちらの高さもキール K から測っています。'],
          sol: [[`$GM = KM - KG = ${n(KM, 2)} - ${n(KG, 2)}$.`, `$GM = KM - KG = ${n(KM, 2)} - ${n(KG, 2)}$ です。`], [`$GM = ${n(GM, 2)}$ m, positive, so the upright ship is stable.`, `$GM = ${n(GM, 2)}$ m で正なので、直立した船は安定です。`]],
        };
      }
      const Dl = r.step(2000, 9000, 100), KG = r.step(4, 6, 0.1), w = r.step(20, 200, 10), z = r.step(8, 14, 0.5), KG2 = (Dl * KG + w * z) / (Dl + w);
      return {
        q: [`A ship of $${Dl}$ t with $KG = ${n(KG, 1)}$ m loads $${w}$ t whose centre of gravity is $${n(z, 1)}$ m above the keel. What is the new $KG$, in metres to three decimals?`, `$KG = ${n(KG, 1)}$ m、$${Dl}$ t の船が、重心がキールから $${n(z, 1)}$ m の高さにある $${w}$ t の荷を積みます。新しい $KG$ は何メートルですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: KG2, tol: 0.0006, unit: ['m', 'm'] },
        hint: ['Take moments about the keel.', 'キールのまわりのモーメントをとります。'],
        sol: [[`$KG' = \\dfrac{${Dl}\\times${n(KG, 1)} + ${w}\\times${n(z, 1)}}{${Dl} + ${w}} = \\dfrac{${n(Dl * KG + w * z, 1)}}{${Dl + w}}$.`, `$KG' = \\dfrac{${Dl}\\times${n(KG, 1)} + ${w}\\times${n(z, 1)}}{${Dl} + ${w}} = \\dfrac{${n(Dl * KG + w * z, 1)}}{${Dl + w}}$ です。`], [`$KG' = ${n(KG2, 3)}$ m: a rise of ${n((KG2 - KG) * 100, 1)} cm, taken straight off GM.`, `$KG' = ${n(KG2, 3)}$ m で、${n((KG2 - KG) * 100, 1)} cm 上がり、その分だけ GM が減ります。`]],
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const Dl = r.step(2000, 9000, 100), GM = r.step(0.4, 1.6, 0.05), w = r.step(10, 80, 5), y = r.step(1, 6, 0.5), ph = Math.atan((w * y) / ((Dl + w) * GM)) / DEG;
        return {
          q: [`A ship of $${Dl}$ t loads $${w}$ t on deck at $${n(y, 1)}$ m from the centreline. Its $GM$ after loading is $${n(GM, 2)}$ m. Estimate the heel in degrees from $\\tan\\varphi = w\\,y/(\\Delta\\,GM)$, one decimal.`, `$${Dl}$ t の船が、中心線から $${n(y, 1)}$ m の甲板上に $${w}$ t を積みます。積んだ後の $GM$ は $${n(GM, 2)}$ m です。$\\tan\\varphi = w\\,y/(\\Delta\\,GM)$ から傾斜を度で見積もってください。小数第 1 位まで答えてください。`],
          a: { type: 'num', v: ph, tol: 0.06, unit: ['°', '°'] },
          hint: ['Use the displacement after loading.', '積んだ後の排水量を使います。'],
          sol: [[`$\\Delta = ${Dl} + ${w} = ${Dl + w}$ t, so $\\tan\\varphi = ${n(w * y, 1)}/(${Dl + w}\\times${n(GM, 2)}) = ${n((w * y) / ((Dl + w) * GM), 4)}$.`, `$\\Delta = ${Dl} + ${w} = ${Dl + w}$ t なので、$\\tan\\varphi = ${n(w * y, 1)}/(${Dl + w}\\times${n(GM, 2)}) = ${n((w * y) / ((Dl + w) * GM), 4)}$ です。`], [`$\\varphi = ${n(ph, 1)}^\\circ$, where B has moved across until it is under the shifted G.`, `$\\varphi = ${n(ph, 1)}^\\circ$ で、ここで B は、移動した G の真下まで横に動いています。`]],
        };
      }
      const l = r.step(6, 20, 1), b = r.step(4, 16, 1), V = r.step(2000, 9000, 100), rl = r.pick([1.0, 1.025, 0.85]), loss = (rl * l * b ** 3) / 12 / (RHO * V);
      const liq = { 1: ['fresh water', '真水'], 1.025: ['sea water', '海水'], 0.85: ['fuel oil (0.85 t/m³)', '燃料油（0.85 t/m³）'] }[rl];
      return {
        q: [`A slack tank $${l}$ m long and $${b}$ m wide holds ${liq[0]}. The ship displaces $${V}$ m³ of sea water. By how much does the free surface reduce $GM$? In metres, three decimals.`, `長さ $${l}$ m、幅 $${b}$ m の液面が自由なタンクに${liq[1]}が入っています。船は $${V}$ m³ の海水を押しのけています。自由表面によって $GM$ はどれだけ減りますか。メートルで、小数第 3 位まで答えてください。`],
        a: { type: 'num', v: loss, tol: 0.0006, unit: ['m', 'm'] },
        hint: ['$GG\' = \\rho_l\\, i/(\\rho\\nabla)$ with $i = l\\,b^3/12$.', '$GG\' = \\rho_l\\, i/(\\rho\\nabla)$、$i = l\\,b^3/12$ です。'],
        sol: [[`$i = ${l}\\times${b}^3/12 = ${n((l * b ** 3) / 12, 1)}$ m⁴.`, `$i = ${l}\\times${b}^3/12 = ${n((l * b ** 3) / 12, 1)}$ m⁴ です。`], [`$GG' = ${rl}\\times${n((l * b ** 3) / 12, 1)}/(1.025\\times${V}) = ${n(loss, 3)}$ m. The depth of liquid does not enter, only the breadth of its surface, and that cubed.`, `$GG' = ${rl}\\times${n((l * b ** 3) / 12, 1)}/(1.025\\times${V}) = ${n(loss, 3)}$ m です。液体の深さは効かず、効くのは表面の幅だけで、それも 3 乗で効きます。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const Dl = r.step(3000, 9000, 100), GM = r.step(0.5, 1.5, 0.05), w = r.step(20, 100, 10), pm = r.pick([2, 3, 4, 5]), y = ((Dl + w) * GM * Math.tan(pm * DEG)) / w;
        return {
          q: [`A ship that will displace $${Dl + w}$ t with $GM = ${n(GM, 2)}$ m must not heel more than $${pm}^\\circ$. How far from the centreline can a $${w}$ t load be placed? In metres, two decimals.`, `排水量が $${Dl + w}$ t、$GM = ${n(GM, 2)}$ m になる船は、$${pm}^\\circ$ を超えて傾いてはなりません。$${w}$ t の荷は中心線からどこまで離して置けますか。メートルで、小数第 2 位まで答えてください。`],
          a: { type: 'num', v: y, tol: 0.006, unit: ['m', 'm'] },
          hint: ['Invert $\\tan\\varphi = w\\,y/(\\Delta\\,GM)$.', '$\\tan\\varphi = w\\,y/(\\Delta\\,GM)$ を逆に解きます。'],
          sol: [[`$y = \\Delta\\,GM\\tan\\varphi/w = ${Dl + w}\\times${n(GM, 2)}\\times\\tan${pm}^\\circ/${w}$.`, `$y = \\Delta\\,GM\\tan\\varphi/w = ${Dl + w}\\times${n(GM, 2)}\\times\\tan${pm}^\\circ/${w}$ です。`], [`$y = ${n(y, 2)}$ m${y > 7 ? ', more than half a typical beam: the limit would not bind' : ''}.`, `$y = ${n(y, 2)}$ m です${y > 7 ? '。一般的な船幅の半分を超えるので、この制限は実際には効きません' : ''}。`]],
        };
      }
      if (form === 1) {
        const l = r.step(8, 20, 1), V = r.step(3000, 9000, 100);
        return {
          q: [`A tank $${l}$ m long, full of sea water to a free surface, is in a ship displacing $${V}$ m³. Write the loss of $GM$ as a function of the tank breadth $b$ (m).`, `長さ $${l}$ m で、自由表面をもつ海水の入ったタンクが、$${V}$ m³ を押しのける船にあります。$GM$ の減少を、タンクの幅 $b$（m）の関数として書いてください。`],
          a: { type: 'expr', v: `${l}*b^3/(12*${V})`, vars: ['b'], dom: { b: [2, 16] }, lhs: ['$GG\' =$', '$GG\' =$'] },
          hint: ['The liquid and the sea have the same density, so they cancel.', '液体と海の密度は同じなので打ち消し合います。'],
          sol: [[`$GG' = \\rho\\, i/(\\rho\\nabla) = i/\\nabla$ with $i = ${l}\\,b^3/12$.`, `$GG' = \\rho\\, i/(\\rho\\nabla) = i/\\nabla$、$i = ${l}\\,b^3/12$ です。`], [`$GG' = ${l}\\,b^3/(12\\times${V})$. Halving the breadth with a centreline bulkhead gives two tanks each worth one eighth, a quarter of the loss in all.`, `$GG' = ${l}\\,b^3/(12\\times${V})$ です。中心線の隔壁で幅を半分にすると、各タンクは 8 分の 1 になり、合わせて損失は 4 分の 1 になります。`]],
        };
      }
      const k = r.pick([2, 3, 4]);
      return {
        q: [`A wide slack tank is divided by ${k - 1} longitudinal bulkhead${k > 2 ? 's' : ''} into ${k} equal tanks side by side. By what factor does the free-surface loss of GM fall?`, `幅の広い液面が自由なタンクを、${k - 1} 枚の縦通隔壁で、横に並ぶ ${k} つの等しいタンクに分けます。自由表面による GM の損失は何分の 1 になりますか。`],
        a: { type: 'num', v: 1 / (k * k), rel: 0.002 },
        hint: ['Each tank has breadth $b/k$, and $i$ goes as the cube of the breadth.', '各タンクの幅は $b/k$ で、$i$ は幅の 3 乗に比例します。'],
        sol: [[`One tank: $l\\,b^3/12$. Each of the ${k}: $l\\,(b/${k})^3/12$, so together $${k}\\times(1/${k})^3 = 1/${k * k}$ of the original.`, `1 つのタンクでは $l\\,b^3/12$ です。${k} つのそれぞれは $l\\,(b/${k})^3/12$ なので、合わせて元の $${k}\\times(1/${k})^3 = 1/${k * k}$ です。`], [`The loss falls to $1/${k * k}$, which is why tankers and bulk carriers are built with longitudinal bulkheads.`, `損失は $1/${k * k}$ になります。タンカーやばら積み船に縦通隔壁が設けられるのはそのためです。`]],
        set: { tank: 1 },
      };
    },
  ];

  /* ---------------- ship-gz-curve ---------------- */
  Q['ship-gz-curve'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const ph = r.pick([10, 15, 20, 25, 30, 40, 50]), KG = r.step(3.8, 6, 0.05), KN = KG * Math.sin(ph * DEG) + r.step(0.05, 0.7, 0.01), GZ = KN - KG * Math.sin(ph * DEG);
        return {
          q: [`At $${ph}^\\circ$ of heel the cross curve gives $KN = ${n(KN, 3)}$ m. With $KG = ${n(KG, 2)}$ m, what is the righting arm $GZ$? Three decimals.`, `横傾斜 $${ph}^\\circ$ で、復原力交差曲線は $KN = ${n(KN, 3)}$ m を与えます。$KG = ${n(KG, 2)}$ m のとき、復原てこ $GZ$ はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: GZ, tol: 0.0006, unit: ['m', 'm'] },
          hint: ['$GZ = KN - KG\\sin\\varphi$.', '$GZ = KN - KG\\sin\\varphi$ です。'],
          sol: [[`$KG\\sin${ph}^\\circ = ${n(KG, 2)}\\times${n(Math.sin(ph * DEG), 4)} = ${n(KG * Math.sin(ph * DEG), 3)}$ m.`, `$KG\\sin${ph}^\\circ = ${n(KG, 2)}\\times${n(Math.sin(ph * DEG), 4)} = ${n(KG * Math.sin(ph * DEG), 3)}$ m です。`], [`$GZ = ${n(KN, 3)} - ${n(KG * Math.sin(ph * DEG), 3)} = ${n(GZ, 3)}$ m. The hull gives $KN$; the loading only subtracts $KG\\sin\\varphi$.`, `$GZ = ${n(KN, 3)} - ${n(KG * Math.sin(ph * DEG), 3)} = ${n(GZ, 3)}$ m です。$KN$ は船体が与え、積み方は $KG\\sin\\varphi$ を引くだけです。`]],
        };
      }
      const Dd = r.step(5, 12, 0.1), Tt = r.step(2, Dd - 1, 0.1), B = r.step(8, 32, 0.2), a = Math.atan((Dd - Tt) / (B / 2)) / DEG;
      return {
        q: [`A wall-sided ship of beam $${n(B, 1)}$ m and depth $${n(Dd, 1)}$ m floats at draft $${n(Tt, 1)}$ m. At what heel does the deck edge reach the water? Degrees, one decimal.`, `幅 $${n(B, 1)}$ m、深さ $${n(Dd, 1)}$ m の舷側が垂直な船が、喫水 $${n(Tt, 1)}$ m で浮かんでいます。甲板の縁が水面に達するのは何度の傾斜のときですか。度で、小数第 1 位まで答えてください。`],
        a: { type: 'num', v: a, tol: 0.06, unit: ['°', '°'] },
        hint: ['The waterline pivots about the centreline: the freeboard must equal $\\tfrac{B}{2}\\tan\\varphi$.', '水線は中心線のまわりに回ります。乾舷が $\\tfrac{B}{2}\\tan\\varphi$ に等しくなるときです。'],
        sol: [[`Freeboard $${n(Dd, 1)} - ${n(Tt, 1)} = ${n(Dd - Tt, 1)}$ m, half-beam $${n(B / 2, 2)}$ m.`, `乾舷は $${n(Dd, 1)} - ${n(Tt, 1)} = ${n(Dd - Tt, 1)}$ m、半幅は $${n(B / 2, 2)}$ m です。`], [`$\\varphi = \\arctan(${n(Dd - Tt, 1)}/${n(B / 2, 2)}) = ${n(a, 1)}^\\circ$; beyond it the waterplane narrows and $GZ$ soon peaks.`, `$\\varphi = \\arctan(${n(Dd - Tt, 1)}/${n(B / 2, 2)}) = ${n(a, 1)}^\\circ$ です。これを超えると水線面が狭くなり、$GZ$ はまもなく最大になります。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const GM = r.step(0.3, 1.5, 0.05), BM = r.step(1.5, 6, 0.1), ph = r.pick([5, 8, 10, 12, 15]), gz = Math.sin(ph * DEG) * (GM + 0.5 * BM * Math.tan(ph * DEG) ** 2);
        return {
          q: [`A wall-sided ship has $GM = ${n(GM, 2)}$ m and $BM = ${n(BM, 1)}$ m. What is $GZ$ at $${ph}^\\circ$, before the deck edge immerses? Three decimals.`, `舷側が垂直な船の $GM = ${n(GM, 2)}$ m、$BM = ${n(BM, 1)}$ m です。甲板の縁が水に入る前の $${ph}^\\circ$ での $GZ$ はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: gz, tol: 0.0006, unit: ['m', 'm'] },
          hint: ['$GZ = \\sin\\varphi\\,(GM + \\tfrac12BM\\tan^2\\varphi)$.', '$GZ = \\sin\\varphi\\,(GM + \\tfrac12BM\\tan^2\\varphi)$ です。'],
          sol: [[`$\\tfrac12BM\\tan^2${ph}^\\circ = ${n(0.5 * BM * Math.tan(ph * DEG) ** 2, 4)}$ m.`, `$\\tfrac12BM\\tan^2${ph}^\\circ = ${n(0.5 * BM * Math.tan(ph * DEG) ** 2, 4)}$ m です。`], [`$GZ = ${n(Math.sin(ph * DEG), 4)}\\times${n(GM + 0.5 * BM * Math.tan(ph * DEG) ** 2, 4)} = ${n(gz, 3)}$ m, ${n((100 * (gz - GM * Math.sin(ph * DEG))) / (GM * Math.sin(ph * DEG)), 1)}% more than $GM\\sin\\varphi$.`, `$GZ = ${n(Math.sin(ph * DEG), 4)}\\times${n(GM + 0.5 * BM * Math.tan(ph * DEG) ** 2, 4)} = ${n(gz, 3)}$ m で、$GM\\sin\\varphi$ より ${n((100 * (gz - GM * Math.sin(ph * DEG))) / (GM * Math.sin(ph * DEG)), 1)}% 大きくなります。`]],
        };
      }
      if (form === 1) {
        const B = r.step(8, 24, 0.5), Tt = r.step(2, 8, 0.5), KG = r.step(2, 6, 0.1), KB = Tt / 2, BM = (B * B) / (12 * Tt), GM = KB + BM - KG;
        return {
          q: [`A rectangular barge of beam $${n(B, 1)}$ m floats at draft $${n(Tt, 1)}$ m with $KG = ${n(KG, 1)}$ m. Find $GM$ from $KB = T/2$ and $BM = B^2/12T$. Three decimals (negative if unstable).`, `幅 $${n(B, 1)}$ m の箱形のはしけが喫水 $${n(Tt, 1)}$ m、$KG = ${n(KG, 1)}$ m で浮かんでいます。$KB = T/2$、$BM = B^2/12T$ から $GM$ を求めてください。小数第 3 位まで（不安定なら負で）答えてください。`],
          a: { type: 'num', v: GM, tol: 0.0006, unit: ['m', 'm'] },
          hint: ['$GM = KB + BM - KG$.', '$GM = KB + BM - KG$ です。'],
          sol: [[`$KB = ${n(KB, 2)}$ m and $BM = ${n(B * B, 2)}/(12\\times${n(Tt, 1)}) = ${n(BM, 3)}$ m.`, `$KB = ${n(KB, 2)}$ m、$BM = ${n(B * B, 2)}/(12\\times${n(Tt, 1)}) = ${n(BM, 3)}$ m です。`], [`$GM = ${n(KB, 2)} + ${n(BM, 3)} - ${n(KG, 1)} = ${n(GM, 3)}$ m. Beam enters squared, so a wider barge is far stiffer.`, `$GM = ${n(KB, 2)} + ${n(BM, 3)} - ${n(KG, 1)} = ${n(GM, 3)}$ m です。幅は 2 乗で効くので、幅の広いはしけほどずっと硬くなります。`]],
        };
      }
      const dk = r.step(0.1, 1, 0.05), ph = r.pick([20, 30, 40, 50, 60]), d = dk * Math.sin(ph * DEG);
      return {
        q: [`Cargo is restowed so that G rises by $${n(dk, 2)}$ m. By how much does $GZ$ fall at $${ph}^\\circ$? Three decimals.`, `貨物を積み替えて、G が $${n(dk, 2)}$ m 上がりました。$${ph}^\\circ$ での $GZ$ はどれだけ減りますか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: d, tol: 0.0006, unit: ['m', 'm'] },
        hint: ['$KN$ does not change; only the $KG\\sin\\varphi$ term does.', '$KN$ は変わらず、変わるのは $KG\\sin\\varphi$ の項だけです。'],
        sol: [[`$\\Delta GZ = -\\Delta KG\\sin\\varphi = -${n(dk, 2)}\\times${n(Math.sin(ph * DEG), 4)}$.`, `$\\Delta GZ = -\\Delta KG\\sin\\varphi = -${n(dk, 2)}\\times${n(Math.sin(ph * DEG), 4)}$ です。`], [`$GZ$ falls by $${n(d, 3)}$ m, more at large angles, where the curve was already coming down.`, `$GZ$ は $${n(d, 3)}$ m 減ります。曲線がすでに下がりつつある大きな角度ほど、減り方は大きくなります。`]],
        set: { T: 5, KG: Math.min(7, Math.round((4.6 + dk) * 20) / 20), phi: ph },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const GM = r.step(0.3, 1.5, 0.05), ph = r.pick([10, 15, 20]), A = (GM * (ph * DEG) ** 2) / 2;
        return {
          q: [`For small angles $GZ \\approx GM\\,\\varphi$. With $GM = ${n(GM, 2)}$ m, estimate the area under the curve up to $${ph}^\\circ$, in metre radians, four decimals.`, `小さな角度では $GZ \\approx GM\\,\\varphi$ です。$GM = ${n(GM, 2)}$ m のとき、$${ph}^\\circ$ までの曲線の下の面積をメートル・ラジアンで見積もってください。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: A, tol: 0.00006, unit: ['m rad', 'm rad'] },
          hint: ['The area of the triangle under a straight line: $\\tfrac12GM\\,\\varphi^2$ with $\\varphi$ in radians.', '直線の下の三角形の面積で、$\\varphi$ をラジアンにして $\\tfrac12GM\\,\\varphi^2$ です。'],
          sol: [[`$\\varphi = ${ph}^\\circ = ${n(ph * DEG, 4)}$ rad.`, `$\\varphi = ${ph}^\\circ = ${n(ph * DEG, 4)}$ rad です。`], [`Area $= \\tfrac12\\times${n(GM, 2)}\\times${n(ph * DEG, 4)}^2 = ${n(A, 4)}$ m rad; multiplied by the displacement in newtons it is the work needed to heel the ship that far.`, `面積は $\\tfrac12\\times${n(GM, 2)}\\times${n(ph * DEG, 4)}^2 = ${n(A, 4)}$ m rad です。ニュートンで表した排水量を掛けると、船をそこまで傾けるのに必要な仕事になります。`]],
        };
      }
      if (form === 1) {
        const GM = r.step(0.3, 1.2, 0.05), BM = r.step(2, 5, 0.1);
        return {
          q: [`A wall-sided ship has $GM = ${n(GM, 2)}$ m and $BM = ${n(BM, 1)}$ m. Write its righting arm as a function of the heel $x$ in radians, valid until the deck edge immerses.`, `舷側が垂直な船の $GM = ${n(GM, 2)}$ m、$BM = ${n(BM, 1)}$ m です。甲板の縁が水に入るまで成り立つ復原てこを、ラジアンで表した傾斜 $x$ の関数として書いてください。`],
          a: { type: 'expr', v: `sin(x)*(${GM}+0.5*${BM}*tan(x)^2)`, vars: ['x'], dom: { x: [0.02, 0.35] }, lhs: ['$GZ =$', '$GZ =$'] },
          hint: ['Start from the wall-sided formula and substitute the numbers.', '舷側が垂直な場合の公式から始め、数値を代入します。'],
          sol: [['The immersed and emerged wedges are triangles, which gives $GZ = \\sin x\\,(GM + \\tfrac12BM\\tan^2x)$.', '水に入るくさびと出るくさびは三角形なので、$GZ = \\sin x\\,(GM + \\tfrac12BM\\tan^2x)$ となります。'], [`$GZ = \\sin x\\,(${n(GM, 2)} + ${n(BM / 2, 2)}\\tan^2x)$: the second term makes the curve bend upward, so the ship stiffens as it heels until the deck edge goes under.`, `$GZ = \\sin x\\,(${n(GM, 2)} + ${n(BM / 2, 2)}\\tan^2x)$ です。第 2 項が曲線を上へ反らせるので、船は甲板の縁が水に入るまで、傾くほど硬くなります。`]],
        };
      }
      const KM = r.step(4.8, 8, 0.05), KG = KM - 0.15;
      return {
        q: [`A ship has $KM = ${n(KM, 2)}$ m. What is the highest $KG$ that still satisfies the IMO minimum initial $GM$ of $0.15$ m?`, `ある船の $KM = ${n(KM, 2)}$ m です。IMO の初期 $GM$ の最小値 $0.15$ m を満たす最も高い $KG$ はいくらですか。`],
        a: { type: 'num', v: KG, tol: 0.006, unit: ['m', 'm'] },
        hint: ['$GM = KM - KG \\ge 0.15$.', '$GM = KM - KG \\ge 0.15$ です。'],
        sol: [[`$KG \\le KM - 0.15 = ${n(KM, 2)} - 0.15$.`, `$KG \\le KM - 0.15 = ${n(KM, 2)} - 0.15$ です。`], [`$KG_{\\max} = ${n(KG, 2)}$ m. Meeting this one criterion is not enough: the areas under the $GZ$ curve usually bind first.`, `$KG_{\\max} = ${n(KG, 2)}$ m です。この基準一つを満たすだけでは不十分で、たいていは $GZ$ 曲線の下の面積の基準が先に効きます。`]],
      };
    },
  ];

  /* ---------------- ship-roll ---------------- */
  Q['ship-roll'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const B = r.step(10, 40, 0.5), k = 0.38 * B, GM = r.step(0.3, 3, 0.05), Tn = (TAU * k) / Math.sqrt(G * GM);
        return {
          q: [`A ship of beam $${n(B, 1)}$ m has $GM = ${n(GM, 2)}$ m and roll gyradius $k = 0.38B$. What is its natural roll period? Seconds, one decimal.`, `幅 $${n(B, 1)}$ m の船の $GM = ${n(GM, 2)}$ m、横揺れの回転半径は $k = 0.38B$ です。固有の横揺れ周期は何秒ですか。小数第 1 位まで答えてください。`],
          a: { type: 'num', v: Tn, tol: 0.06, unit: ['s', 's'] },
          hint: ['$T_n = 2\\pi k/\\sqrt{g\\,GM}$.', '$T_n = 2\\pi k/\\sqrt{g\\,GM}$ です。'],
          sol: [[`$k = 0.38\\times${n(B, 1)} = ${n(k, 2)}$ m.`, `$k = 0.38\\times${n(B, 1)} = ${n(k, 2)}$ m です。`], [`$T_n = 2\\pi\\times${n(k, 2)}/\\sqrt{9.81\\times${n(GM, 2)}} = ${n(Tn, 1)}$ s.`, `$T_n = 2\\pi\\times${n(k, 2)}/\\sqrt{9.81\\times${n(GM, 2)}} = ${n(Tn, 1)}$ s です。`]],
        };
      }
      const Tw = r.step(4, 20, 0.5), lam = (G * Tw * Tw) / TAU;
      return {
        q: [`How long are deep-water waves of period $${n(Tw, 1)}$ s? Metres, to the nearest metre.`, `周期 $${n(Tw, 1)}$ s の深水波の波長は何メートルですか。1 m の位まで答えてください。`],
        a: { type: 'num', v: lam, tol: 0.6, unit: ['m', 'm'] },
        hint: ['$\\lambda = gT^2/2\\pi$ for deep water.', '深水波では $\\lambda = gT^2/2\\pi$ です。'],
        sol: [[`$\\lambda = 9.81\\times${n(Tw, 1)}^2/2\\pi$.`, `$\\lambda = 9.81\\times${n(Tw, 1)}^2/2\\pi$ です。`], [`$\\lambda = ${n(lam, 0)}$ m${lam > 100 ? ', long compared with an 80 m ship\'s beam, so the ship feels mainly the tilt of the surface' : ''}.`, `$\\lambda = ${n(lam, 0)}$ m です${lam > 100 ? '。船の幅に比べて長いので、船が感じるのは主に水面の傾きです' : ''}。`]],
        ...(Tw >= 4 ? { set: { Tw } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const B = r.step(10, 32, 0.5), k = 0.38 * B, Tn = r.step(6, 20, 0.5), GM = (TAU * k / Tn) ** 2 / G;
        return {
          q: [`In harbour a ship of beam $${n(B, 1)}$ m is timed rolling with period $${n(Tn, 1)}$ s. Taking $k = 0.38B$, what is its $GM$? Metres, three decimals.`, `港で、幅 $${n(B, 1)}$ m の船の横揺れ周期を測ると $${n(Tn, 1)}$ s でした。$k = 0.38B$ とすると、$GM$ はいくらですか。メートルで、小数第 3 位まで答えてください。`],
          a: { type: 'num', v: GM, tol: 0.0006, unit: ['m', 'm'] },
          hint: ['Square $T_n = 2\\pi k/\\sqrt{g\\,GM}$ and solve for $GM$.', '$T_n = 2\\pi k/\\sqrt{g\\,GM}$ を 2 乗して $GM$ について解きます。'],
          sol: [[`$GM = (2\\pi k/T_n)^2/g$ with $k = ${n(k, 2)}$ m: $2\\pi k/T_n = ${n((TAU * k) / Tn, 4)}$ m/s.`, `$GM = (2\\pi k/T_n)^2/g$ で、$k = ${n(k, 2)}$ m から $2\\pi k/T_n = ${n((TAU * k) / Tn, 4)}$ m/s です。`], [`$GM = ${n(((TAU * k) / Tn) ** 2, 4)}/9.81 = ${n(GM, 3)}$ m${GM < 0.15 ? ': below the 0.15 m minimum, a warning sign' : ''}.`, `$GM = ${n(((TAU * k) / Tn) ** 2, 4)}/9.81 = ${n(GM, 3)}$ m です${GM < 0.15 ? '。最小値 0.15 m を下回り、危険な兆候です' : ''}。`]],
        };
      }
      if (form === 1) {
        const z = r.pick([0.03, 0.035, 0.05, 0.08, 0.09, 0.12]), a0 = r.pick([1, 1.5, 2, 3]), amp = a0 / (2 * z);
        return {
          q: [`At resonance a linear roll model gives amplitude $\\alpha_0/2\\zeta$. With wave slope $\\alpha_0 = ${a0}^\\circ$ and damping ratio $\\zeta = ${z}$, what roll amplitude is predicted? Degrees, one decimal.`, `共振では、線形の横揺れモデルは振幅 $\\alpha_0/2\\zeta$ を与えます。波の傾斜 $\\alpha_0 = ${a0}^\\circ$、減衰比 $\\zeta = ${z}$ のとき、予測される横揺れの振幅は何度ですか。小数第 1 位まで答えてください。`],
          a: { type: 'num', v: amp, tol: 0.06, unit: ['°', '°'] },
          hint: ['At $r = 1$ the response factor is $1/(2\\zeta)$.', '$r = 1$ での応答の倍率は $1/(2\\zeta)$ です。'],
          sol: [[`$1/(2\\times${z}) = ${n(1 / (2 * z), 2)}$.`, `$1/(2\\times${z}) = ${n(1 / (2 * z), 2)}$ です。`], [`$\\varphi_a = ${n(1 / (2 * z), 2)}\\times${a0}^\\circ = ${n(amp, 1)}^\\circ$${amp > 25 ? ', so large that the linear model no longer holds and the GZ curve takes over' : ''}.`, `$\\varphi_a = ${n(1 / (2 * z), 2)}\\times${a0}^\\circ = ${n(amp, 1)}^\\circ$ です${amp > 25 ? '。大きすぎて線形モデルはもう成り立たず、GZ 曲線が支配します' : ''}。`]],
          set: { keels: z >= 0.08 ? 1 : 0, a0: Math.min(6, a0), Tw: 11.5 },
        };
      }
      const z = r.pick([0.035, 0.09]), Tn = r.step(8, 16, 0.5), Tw = r.pick([5, 6, 7, 8, 20, 22, 24]), rr = Tn / Tw, R = 1 / Math.sqrt((1 - rr * rr) ** 2 + (2 * z * rr) ** 2);
      return {
        q: [`A ship with natural period $${n(Tn, 1)}$ s and $\\zeta = ${z}$ meets waves of period $${Tw}$ s. What is the response factor $\\varphi_a/\\alpha_0$? Three decimals.`, `固有周期 $${n(Tn, 1)}$ s、$\\zeta = ${z}$ の船が、周期 $${Tw}$ s の波に出会います。応答の倍率 $\\varphi_a/\\alpha_0$ はいくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: R, tol: 0.0006 },
        hint: ['$r = T_n/T_w$ and $1/\\sqrt{(1-r^2)^2 + (2\\zeta r)^2}$.', '$r = T_n/T_w$ として $1/\\sqrt{(1-r^2)^2 + (2\\zeta r)^2}$ です。'],
        sol: [[`$r = ${n(Tn, 1)}/${Tw} = ${n(rr, 4)}$.`, `$r = ${n(Tn, 1)}/${Tw} = ${n(rr, 4)}$ です。`], [`Factor $= ${n(R, 3)}$: ${rr > 1 ? 'short waves rock the ship less than their own slope, as the hull is too slow to follow' : 'long waves carry the ship along with the surface, rolling about as much as the slope itself'}.`, `倍率は $${n(R, 3)}$ です。${rr > 1 ? '短い波では、船体が遅すぎて追従できないので、船は波の傾斜より小さく揺れます' : '長い波では、船は水面とともに運ばれ、傾斜とほぼ同じだけ揺れます'}。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const B = r.step(10, 30, 1), k = 0.38 * B;
        return {
          q: [`For a ship of beam $${B}$ m with $k = 0.38B$, write the natural roll period in seconds as a function of $x = GM$ in metres ($g = 9.81$).`, `幅 $${B}$ m、$k = 0.38B$ の船について、固有の横揺れ周期（秒）を $x = GM$（メートル）の関数として書いてください（$g = 9.81$）。`],
          a: { type: 'expr', v: `${(TAU * k).toFixed(6)}/sqrt(9.81*x)`, vars: ['x'], dom: { x: [0.1, 3] }, lhs: ['$T_n =$', '$T_n =$'] },
          hint: ['$T_n = 2\\pi k/\\sqrt{g\\,GM}$ with $k = 0.38B$.', '$k = 0.38B$ として $T_n = 2\\pi k/\\sqrt{g\\,GM}$ です。'],
          sol: [[`$k = 0.38\\times${B} = ${n(k, 2)}$ m.`, `$k = 0.38\\times${B} = ${n(k, 2)}$ m です。`], [`$T_n = 2\\pi\\times${n(k, 2)}/\\sqrt{9.81x}$: quadrupling GM halves the period.`, `$T_n = 2\\pi\\times${n(k, 2)}/\\sqrt{9.81x}$ です。GM を 4 倍にすると周期は半分になります。`]],
        };
      }
      if (form === 1) {
        const a0 = r.pick([1, 1.5, 2, 2.5, 3]), X = r.pick([10, 12, 15, 20]), z = a0 / (2 * X);
        return {
          q: [`Resonant roll in waves of slope $${a0}^\\circ$ must stay below $${X}^\\circ$. What damping ratio $\\zeta$ is needed, by the linear model? Three decimals.`, `傾斜 $${a0}^\\circ$ の波の中で、共振時の横揺れを $${X}^\\circ$ 未満に抑えなければなりません。線形モデルでは、どれだけの減衰比 $\\zeta$ が必要ですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: z, tol: 0.0006 },
          hint: ['Set $\\alpha_0/2\\zeta$ equal to the limit.', '$\\alpha_0/2\\zeta$ を上限に等しいとおきます。'],
          sol: [[`$\\zeta = \\alpha_0/(2\\varphi_{\\max}) = ${a0}/(2\\times${X})$.`, `$\\zeta = \\alpha_0/(2\\varphi_{\\max}) = ${a0}/(2\\times${X})$ です。`], [`$\\zeta = ${n(z, 3)}$${z > 0.05 ? ', more than a bare hull gives: bilge keels or anti-roll tanks are needed' : ', within reach of a bare hull'}.`, `$\\zeta = ${n(z, 3)}$ です${z > 0.05 ? '。裸殻で得られる値より大きく、ビルジキールか減揺タンクが必要です' : '。裸殻でも届く範囲です'}。`]],
        };
      }
      const T1 = r.step(8, 14, 0.5), T2 = T1 + r.step(1, 5, 0.5), GM1 = r.step(0.4, 2, 0.05), GM2 = GM1 * (T1 / T2) ** 2;
      return {
        q: [`A ship with $GM = ${n(GM1, 2)}$ m rolls with period $${n(T1, 1)}$ s. To move its period to $${n(T2, 1)}$ s, away from the dominant waves, what must $GM$ become? Three decimals.`, `$GM = ${n(GM1, 2)}$ m の船の横揺れ周期は $${n(T1, 1)}$ s です。周期を、卓越する波から離れた $${n(T2, 1)}$ s にするには、$GM$ をいくらにすればよいですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: GM2, tol: 0.0006, unit: ['m', 'm'] },
        hint: ['$T_n \\propto 1/\\sqrt{GM}$ when $k$ is unchanged.', '$k$ が変わらなければ $T_n \\propto 1/\\sqrt{GM}$ です。'],
        sol: [[`$GM_2 = GM_1(T_1/T_2)^2 = ${n(GM1, 2)}\\times(${n(T1, 1)}/${n(T2, 1)})^2$.`, `$GM_2 = GM_1(T_1/T_2)^2 = ${n(GM1, 2)}\\times(${n(T1, 1)}/${n(T2, 1)})^2$ です。`], [`$GM_2 = ${n(GM2, 3)}$ m: a longer, gentler roll is bought with stability, so the new $GM$ must still pass the criteria.`, `$GM_2 = ${n(GM2, 3)}$ m です。より長くゆるやかな横揺れは復原性と引き換えに得られるので、新しい $GM$ も基準を満たす必要があります。`]],
      };
    },
  ];
})();
