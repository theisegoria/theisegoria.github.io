'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const SIG = 5.670374e-8, S0 = 1361;
  const inn = (d, a) => ((S0 / (d * d)) * (1 - a)) / 4, bal = (d, a, g) => Math.pow(inn(d, a) / ((1 - g) * SIG), 0.25);

  Q['pc-balance'] = [
    (r) => {
      if (r.int(0, 1) === 0) {
        const a = r.step(0.05, 0.75, 0.05), v = inn(1, a);
        return { q: [`At the Earth’s distance sunlight brings $1361$ W/m$^2$. How much does a planet with albedo $${n(a, 2)}$ absorb, averaged over its whole surface? In W/m$^2$.`, `地球の距離では、日射は $1361$ W/m$^2$ を運びます。アルベド $${n(a, 2)}$ の惑星が吸収する量を、表面全体で平均すると何 W/m$^2$ ですか。`], a: { type: 'num', v, rel: 0.004, unit: ['W/m²', 'W/m²'] }, hint: ['The surface of a sphere is four times its cross-section.', '球の表面積は断面積の 4 倍です。'],
          sol: [[`Averaged over the globe the sunlight is $1361/4 = 340.25$ W/m$^2$.`, `全体で平均した日射は $1361/4 = 340.25$ W/m$^2$ です。`], [`Of this, $${n(1 - a, 2)}$ is absorbed: $${n(v, 0)}$ W/m$^2$.`, `そのうち $${n(1 - a, 2)}$ が吸収され、$${n(v, 0)}$ W/m$^2$ です。`]], set: { d: 1, a } };
      }
      const hot = r.chance(0.5), d = r.step(20, 60, 10);
      return { q: [`A planet in balance is suddenly made $${d}$ K ${hot ? 'hotter' : 'colder'}, with everything else unchanged. What happens next?`, `つり合っている惑星の温度を、ほかは変えずに急に $${d}$ K ${hot ? '上げ' : '下げ'}ます。次に何が起こりますか。`], a: { type: 'choice', fixed: true, opts: [['It loses more than it gains and cools back', '出る熱が多くなり、冷えて戻る'], ['It gains more than it loses and warms back', '入る熱が多くなり、温まって戻る'], ['It stays at the new temperature', '新しい温度のまま変わらない']], v: hot ? 0 : 1 }, hint: ['Infrared grows with temperature; the sunlight absorbed does not change.', '赤外線は温度とともに増えますが、吸収される日射は変わりません。'],
        sol: [[hot ? 'The hotter surface radiates more than the sunlight supplies.' : 'The colder surface radiates less than the sunlight supplies.', hot ? '熱くなった地表は、日射が与えるより多く放射します。' : '冷えた地表は、日射が与えるより少ししか放射しません。'], ['The difference drives the temperature back: the balance is stable.', 'この差が温度を元へ戻します。つり合いは安定です。']] };
    },
    (r) => {
      const f = r.int(0, 2);
      if (f === 0) {
        const d = r.pick([0.4, 0.5, 0.7, 1, 1.5, 2, 3]), a = r.step(0.1, 0.7, 0.1), v = bal(d, a, 0);
        return { q: [`What is the balance temperature of an airless planet at $${n(d, 1)}$ AU with albedo $${n(a, 1)}$? In K, to the nearest kelvin.`, `太陽から $${n(d, 1)}$ 天文単位にある、アルベド $${n(a, 1)}$ の大気のない惑星がつり合う温度は何 K ですか。1 K の位まで答えてください。`], a: { type: 'num', v, tol: 1, unit: ['K', 'K'] }, hint: ['Find the absorbed sunlight, divide by $\\sigma = 5.67\\times10^{-8}$, take the fourth root.', '吸収される日射を求め、$\\sigma = 5.67\\times10^{-8}$ で割り、4 乗根をとります。'],
          sol: [[`Absorbed: $1361/${n(d, 1)}^2 \\times ${n(1 - a, 1)}/4 = ${n(inn(d, a), 1)}$ W/m$^2$.`, `吸収される日射は $1361/${n(d, 1)}^2 \\times ${n(1 - a, 1)}/4 = ${n(inn(d, a), 1)}$ W/m$^2$ です。`], [`$T = (${n(inn(d, a), 1)}/5.67\\times10^{-8})^{1/4} = ${n(v, 0)}$ K.`, `$T = (${n(inn(d, a), 1)}/5.67\\times10^{-8})^{1/4} = ${n(v, 0)}$ K です。`]], set: { d, a, g: 0 } };
      }
      if (f === 1) {
        const T = r.step(250, 340, 10), F = r.step(150, 230, 10), g = 1 - F / (SIG * T ** 4);
        return { q: [`A planet absorbs $${F}$ W/m$^2$ and its surface is at $${T}$ K. What share $g$ of the surface’s infrared does its air keep from space? Two decimals.`, `ある惑星は $${F}$ W/m$^2$ を吸収し、地表は $${T}$ K です。地表の赤外線のうち、大気が宇宙へ出さない割合 $g$ はいくらですか。小数第 2 位まで答えてください。`], a: { type: 'num', v: g, tol: 0.011 }, hint: ['In balance $(1 - g)\\sigma T^4$ equals the sunlight absorbed.', 'つり合いでは $(1 - g)\\sigma T^4$ が吸収される日射に等しくなります。'],
          sol: [[`The surface radiates $\\sigma T^4 = ${n(SIG * T ** 4, 0)}$ W/m$^2$.`, `地表は $\\sigma T^4 = ${n(SIG * T ** 4, 0)}$ W/m$^2$ を放射します。`], [`$g = 1 - ${F}/${n(SIG * T ** 4, 0)} = ${n(g, 2)}$. For the Earth it is $0.39$.`, `$g = 1 - ${F}/${n(SIG * T ** 4, 0)} = ${n(g, 2)}$ です。地球では $0.39$ です。`]] };
      }
      const T = r.step(180, 360, 20), F = SIG * T ** 4;
      return { q: [`How much infrared does a black surface at $${T}$ K send out? In W/m$^2$.`, `$${T}$ K の黒い面は、どれだけの赤外線を出しますか。W/m$^2$ で答えてください。`], a: { type: 'num', v: F, rel: 0.005, unit: ['W/m²', 'W/m²'] }, hint: ['Use $\\sigma T^4$ with $\\sigma = 5.67\\times10^{-8}$.', '$\\sigma = 5.67\\times10^{-8}$ として $\\sigma T^4$ を使います。'],
        sol: [[`$${T}^4 = ${sig(T ** 4, 4)}$.`, `$${T}^4 = ${sig(T ** 4, 4)}$ です。`], [`$5.67\\times10^{-8} \\times ${sig(T ** 4, 4)} = ${n(F, 0)}$ W/m$^2$.`, `$5.67\\times10^{-8} \\times ${sig(T ** 4, 4)} = ${n(F, 0)}$ W/m$^2$ です。`]] };
    },
    (r) => {
      const f = r.int(0, 2);
      if (f === 0) return { q: ['The Earth’s balance temperature is $T_1$ at $1$ AU. Write the ratio $T/T_1$ at distance $d$ (in AU), all else equal.', '1 天文単位でのつり合う温度を $T_1$ とします。ほかは同じとして、距離 $d$（天文単位）での比 $T/T_1$ を書いてください。'], a: { type: 'expr', v: '1/sqrt(d)', vars: ['d'], dom: { d: [0.3, 3] }, lhs: ['$T/T_1 =$', '$T/T_1 =$'] }, hint: ['Sunlight falls as $1/d^2$, and $T$ goes as its fourth root.', '日射は $1/d^2$ で弱まり、$T$ はその 4 乗根です。'],
        sol: [['$T^4 \\propto 1/d^2$.', '$T^4 \\propto 1/d^2$ です。'], ['So $T/T_1 = d^{-1/2}$: four times the distance halves the temperature.', 'よって $T/T_1 = d^{-1/2}$ です。距離が 4 倍になると温度は半分になります。']] };
      if (f === 1) {
        const T = r.pick([273, 280, 288, 300]), a = r.pick([0.1, 0.3, 0.5]), g = r.pick([0, 0.4, 0.6]), d = Math.sqrt((S0 * (1 - a)) / (4 * SIG * (1 - g) * T ** 4));
        return { q: [`At what distance from the Sun is a planet with albedo $${n(a, 1)}$ and greenhouse share $${n(g, 1)}$ at $${T}$ K? In AU, two decimals.`, `アルベド $${n(a, 1)}$、温室効果の割合 $${n(g, 1)}$ の惑星が $${T}$ K になるのは、太陽からどの距離ですか。天文単位で、小数第 2 位まで答えてください。`], a: { type: 'num', v: d, tol: 0.011, unit: ['AU', '天文単位'] }, hint: ['Solve the balance for $d^2$.', '収支の式を $d^2$ について解きます。'],
          sol: [[`$d^2 = \\dfrac{1361 \\times ${n(1 - a, 1)}}{4\\sigma \\times ${n(1 - g, 1)} \\times ${T}^4} = ${n(d * d, 3)}$.`, `$d^2 = \\dfrac{1361 \\times ${n(1 - a, 1)}}{4\\sigma \\times ${n(1 - g, 1)} \\times ${T}^4} = ${n(d * d, 3)}$ です。`], [`$d = ${n(d, 2)}$ AU.`, `$d = ${n(d, 2)}$ 天文単位です。`]], set: { d: Math.min(3, Math.max(0.3, Math.round(d * 100) / 100)), a, g } };
      }
      const F = r.pick([2, 3, 4, 5, 6]), dT = F / ((4 * 238) / 288);
      return { q: [`The Earth ($288$ K, sending $238$ W/m$^2$ to space) suddenly keeps back $${F}$ W/m$^2$. If the outflow grows as $T^4$ and nothing else changes, how much must it warm to restore the balance? In K, two decimals.`, `地球（$288$ K、宇宙へ $238$ W/m$^2$）が、急に $${F}$ W/m$^2$ を引き止めるようになります。出る熱が $T^4$ に比例し、ほかは変わらないとすると、つり合いを取り戻すには何 K 温まる必要がありますか。小数第 2 位まで答えてください。`], a: { type: 'num', v: dT, tol: 0.025, unit: ['K', 'K'] }, hint: ['For a small change, $\\Delta F = 4F\\,\\Delta T/T$.', '小さな変化では $\\Delta F = 4F\\,\\Delta T/T$ です。'],
        sol: [['Each kelvin raises the outflow by $4 \\times 238/288 = 3.31$ W/m$^2$.', '1 K ごとに、出る熱は $4 \\times 238/288 = 3.31$ W/m$^2$ 増えます。'], [`$${F}/3.31 = ${n(dT, 2)}$ K, before any feedback.`, `$${F}/3.31 = ${n(dT, 2)}$ K です。フィードバックは含みません。`]] };
    },
  ];

  Q['pc-emission-height'] = [
    (r) => {
      if (r.int(0, 1) === 0) {
        const z = r.step(1, 10.5, 0.5), T = 288 - 6.5 * z;
        return { q: [`The air cools by $6.5$ K per kilometer from $288$ K at the ground. How cold is it at $${n(z, 1)}$ km? In K.`, `気温は地表の $288$ K から 1 km ごとに $6.5$ K 下がります。高さ $${n(z, 1)}$ km では何 K ですか。`], a: { type: 'num', v: T, tol: 0.3, unit: ['K', 'K'] }, hint: ['Subtract $6.5$ K for each kilometer.', '1 km ごとに $6.5$ K を引きます。'], sol: [[`$288 - 6.5 \\times ${n(z, 1)} = ${n(T, 1)}$ K.`, `$288 - 6.5 \\times ${n(z, 1)} = ${n(T, 1)}$ K です。`], [`A black layer there sends out $${n(SIG * T ** 4, 0)}$ W/m$^2$, against $390$ from the ground.`, `そこの黒い層が出すのは $${n(SIG * T ** 4, 0)}$ W/m$^2$ で、地面の $390$ より少なくなります。`]] };
      }
      const [nu, k] = r.pick([[667, 1], [670, 1], [662, 1], [730, 0], [605, 0], [725, 0], [785, 2], [562, 2]]);
      return { q: [`At $${nu}$ cm$^{-1}$, with $280$ ppm of CO₂, how does doubling the CO₂ change the infrared that leaves?`, `CO₂ が $280$ ppm のとき、波数 $${nu}$ cm$^{-1}$ では、CO₂ を 2 倍にすると出ていく赤外線はどう変わりますか。`], a: { type: 'choice', fixed: true, opts: [['It drops clearly: the escape height rises into colder air', 'はっきり減る：逃げ出す高さがより冷たい空気へ上がる'], ['It hardly changes: the escape height is already in the stratosphere', 'ほとんど変わらない：逃げ出す高さはすでに成層圏にある'], ['It hardly changes: the air is transparent and the ground shines through', 'ほとんど変わらない：空気は透明で、地面の赤外線がそのまま出る']], v: k }, hint: ['How far is this from the center of the band at $667$?', '吸収帯の中心 $667$ からどれだけ離れていますか。'],
        sol: [[`This is $${Math.abs(nu - 667)}$ cm$^{-1}$ from the center.`, `中心から $${Math.abs(nu - 667)}$ cm$^{-1}$ 離れています。`], [k === 1 ? 'Near the center the escape height is far up in the stratosphere, where the temperature does not fall with height.' : k === 0 ? 'On the flank the escape height lies in the troposphere, so lifting it means colder air.' : 'Far out on the wing the air is almost clear for this gas.', k === 1 ? '中心付近では、逃げ出す高さは成層圏のずっと上にあり、そこでは高くなっても気温は下がりません。' : k === 0 ? '両側の部分では、逃げ出す高さは対流圏にあるので、上がるとより冷たい空気になります。' : '吸収帯から遠いところでは、このガスにとって空気はほぼ透明です。']], set: { nu, lc: 1 } };
    },
    (r) => {
      const f = r.int(0, 1);
      if (f === 0) {
        const C = r.pick([140, 350, 420, 560, 700, 840, 1120, 2240]), F = 5.35 * Math.log(C / 280);
        return { q: [`The standard fit is $\\Delta F = 5.35\\ln(C/280)$ W/m$^2$. What is it for $C = ${C}$ ppm? Two decimals.`, `標準的な近似式は $\\Delta F = 5.35\\ln(C/280)$ W/m$^2$ です。$C = ${C}$ ppm ではいくらですか。小数第 2 位まで答えてください。`], a: { type: 'num', v: F, tol: 0.012, unit: ['W/m²', 'W/m²'] }, hint: ['The logarithm is the natural one.', '自然対数を使います。'],
          sol: [[`$\\ln(${C}/280) = ${n(Math.log(C / 280), 4)}$.`, `$\\ln(${C}/280) = ${n(Math.log(C / 280), 4)}$ です。`], [`$\\Delta F = ${n(F, 2)}$ W/m$^2$${C < 280 ? ', negative: less CO₂ lets more heat out' : ''}.`, `$\\Delta F = ${n(F, 2)}$ W/m$^2$ です${C < 280 ? '。負の値は、CO₂ が減ると出ていく熱が増えることを示します' : ''}。`]], set: { lc: Math.round(Math.log2(C / 280) * 10) / 10 } };
      }
      const l = r.pick([8, 9, 10, 11, 12]), k = r.pick([2, 4, 8]), v = l * Math.log(k);
      return { q: [`The absorption falls by a factor $e$ every $${l}$ cm$^{-1}$ away from the center. By how much does the edge of the opaque band move outward, on each side, when the CO₂ is multiplied by $${k}$? In cm$^{-1}$, one decimal.`, `吸収は中心から $${l}$ cm$^{-1}$ 離れるごとに $1/e$ になります。CO₂ が $${k}$ 倍になると、不透明な帯の端は片側でどれだけ外へ動きますか。cm$^{-1}$ で、小数第 1 位まで答えてください。`], a: { type: 'num', v, tol: 0.06, unit: ['cm⁻¹', 'cm⁻¹'] }, hint: ['At the edge the product $C\\,e^{-x/\\ell}$ has a fixed value.', '端では $C\\,e^{-x/\\ell}$ が決まった値になります。'],
        sol: [[`$${k}\\,e^{-\\Delta x/${l}} = 1$.`, `$${k}\\,e^{-\\Delta x/${l}} = 1$ です。`], [`$\\Delta x = ${l}\\ln ${k} = ${n(v, 1)}$ cm$^{-1}$. ${k > 2 ? `That is ${Math.log2(k)} equal steps, one for each doubling.` : 'Every further doubling adds the same again.'}`, `$\\Delta x = ${l}\\ln ${k} = ${n(v, 1)}$ cm$^{-1}$ です。${k > 2 ? `2 倍ごとに同じ幅ずつ、${Math.log2(k)} 段動きます。` : 'さらに 2 倍にすると、また同じだけ動きます。'}`]] };
    },
    (r) => {
      const f = r.int(0, 2);
      if (f === 0) return { q: ['With pressure broadening the optical depth above pressure $p$ is $\\tau = \\tau_s\\,(p/p_s)^2$, where $\\tau_s$ is the depth of the whole atmosphere. Write the escape pressure $p/p_s$, where $\\tau = 1$, in terms of $t = \\tau_s$.', '圧力による線の広がりがあるとき、気圧 $p$ より上の光学的厚さは $\\tau = \\tau_s\\,(p/p_s)^2$ です。$\\tau_s$ は大気全体の光学的厚さです。$\\tau = 1$ となる逃げ出す気圧 $p/p_s$ を $t = \\tau_s$ で書いてください。'], a: { type: 'expr', v: '1/sqrt(t)', vars: ['t'], dom: { t: [1.5, 50] }, lhs: ['$p/p_s =$', '$p/p_s =$'] }, hint: ['Set $\\tau = 1$.', '$\\tau = 1$ とおきます。'],
        sol: [['$1 = t\\,(p/p_s)^2$.', '$1 = t\\,(p/p_s)^2$ です。'], ['$p/p_s = t^{-1/2}$: doubling the gas lowers the escape pressure by a factor $\\sqrt2$, which is about $2$ km of height.', '$p/p_s = t^{-1/2}$ です。ガスを 2 倍にすると、逃げ出す気圧は $1/\\sqrt2$ になり、高さにして約 $2$ km 上がります。']] };
      if (f === 1) {
        const F = r.pick([1, 2, 3, 6, 7.4]), C = 280 * Math.exp(F / 5.35);
        return { q: [`With $\\Delta F = 5.35\\ln(C/280)$, how much CO₂ holds back $${n(F, 1)}$ W/m$^2$? In ppm, to the nearest ppm.`, `$\\Delta F = 5.35\\ln(C/280)$ として、$${n(F, 1)}$ W/m$^2$ を引き止める CO₂ は何 ppm ですか。1 ppm の位まで答えてください。`], a: { type: 'num', v: C, tol: 1.6, unit: ['ppm', 'ppm'] }, hint: ['Solve for $C$ with the exponential function.', '指数関数を使って $C$ について解きます。'],
          sol: [[`$C = 280\\,e^{${n(F, 1)}/5.35} = 280 \\times ${n(Math.exp(F / 5.35), 3)}$.`, `$C = 280\\,e^{${n(F, 1)}/5.35} = 280 \\times ${n(Math.exp(F / 5.35), 3)}$ です。`], [`$C = ${n(C, 0)}$ ppm.`, `$C = ${n(C, 0)}$ ppm です。`]], set: { lc: Math.round(Math.log2(C / 280) * 10) / 10 } };
      }
      const z = r.step(5, 9, 0.5), dz = r.pick([0.5, 1, 1.5, 2]), a = SIG * (288 - 6.5 * z) ** 4, b = SIG * (288 - 6.5 * (z + dz)) ** 4;
      return { q: [`Suppose all infrared left from one height, where the air is black. That height rises from $${n(z, 1)}$ to $${n(z + dz, 1)}$ km, in air that cools by $6.5$ K per km from $288$ K. By how much does the outflow fall? In W/m$^2$, one decimal.`, `赤外線がすべて 1 つの高さの黒い空気から出ていくとします。その高さが $${n(z, 1)}$ km から $${n(z + dz, 1)}$ km へ上がります。気温は $288$ K から 1 km ごとに $6.5$ K 下がります。出ていく熱はどれだけ減りますか。W/m$^2$ で、小数第 1 位まで答えてください。`], a: { type: 'num', v: a - b, tol: 0.25, unit: ['W/m²', 'W/m²'] }, hint: ['Find both temperatures, then $\\sigma T^4$ for each.', '2 つの温度を求め、それぞれの $\\sigma T^4$ を計算します。'],
        sol: [[`The temperatures are $${n(288 - 6.5 * z, 2)}$ and $${n(288 - 6.5 * (z + dz), 2)}$ K.`, `温度は $${n(288 - 6.5 * z, 2)}$ K と $${n(288 - 6.5 * (z + dz), 2)}$ K です。`], [`The outflow falls from $${n(a, 1)}$ to $${n(b, 1)}$, by $${n(a - b, 1)}$ W/m$^2$, and the surface must warm until the old value returns.`, `出ていく熱は $${n(a, 1)}$ から $${n(b, 1)}$ へ、$${n(a - b, 1)}$ W/m$^2$ 減ります。元の値に戻るまで、地表は温まらなければなりません。`]] };
    },
  ];

  const mean = (e, q) => (343 * q * (0.38 + 0.3 * (e - 0.241 * (e ** 3 - e))) - 202) / 1.9;
  Q['pc-ice-albedo'] = [
    (r) => {
      if (r.int(0, 1) === 0) {
        const ice = r.chance(0.5), q = r.pick([0.92, 0.95, 1, 1.05, 1.1]), al = ice ? 0.62 : 0.32, v = (343 * q * (1 - al) - 202) / 1.9;
        return { q: [`In the model $\\bar T = (Q(1 - \\alpha) - 202)/1.9$. What is the mean temperature of a planet ${ice ? 'entirely covered with ice' : 'without any ice'} ($\\alpha = ${al}$) when $Q = ${n(343 * q, 1)}$ W/m$^2$? In °C, one decimal.`, `モデルでは $\\bar T = (Q(1 - \\alpha) - 202)/1.9$ です。$Q = ${n(343 * q, 1)}$ W/m$^2$ のとき、${ice ? '全体が氷に覆われた' : '氷のない'}惑星（$\\alpha = ${al}$）の平均気温は何 °C ですか。小数第 1 位まで答えてください。`], a: { type: 'num', v, tol: 0.11, unit: ['°C', '°C'] }, hint: ['Find the absorbed sunlight first.', 'まず吸収される日射を求めます。'],
          sol: [[`Absorbed: $${n(343 * q, 1)} \\times ${n(1 - al, 2)} = ${n(343 * q * (1 - al), 1)}$ W/m$^2$.`, `吸収される日射は $${n(343 * q, 1)} \\times ${n(1 - al, 2)} = ${n(343 * q * (1 - al), 1)}$ W/m$^2$ です。`], [`$\\bar T = (${n(343 * q * (1 - al), 1)} - 202)/1.9 = ${n(v, 1)}$ °C.`, `$\\bar T = (${n(343 * q * (1 - al), 1)} - 202)/1.9 = ${n(v, 1)}$ °C です。`]], set: { q, lat: ice ? 0 : 90 } };
      }
      const la = r.pick([5, 8, 10, 20, 30, 45, 60]), run = la < 14;
      return { q: [`At today’s sunlight the ice edge is set down at $${la}^\\circ$ and let go. Balance lies at $72^\\circ$ (stable) and $14^\\circ$ (unstable). Where does it end up?`, `現在の日射で、氷の縁を $${la}^\\circ$ に置いて放します。つり合いは $72^\\circ$（安定）と $14^\\circ$（不安定）です。縁はどこに落ち着きますか。`], a: { type: 'choice', fixed: true, opts: [['At the equator: the planet freezes over', '赤道：全球が凍る'], ['At $72^\\circ$', '$72^\\circ$'], ['It stays where it was put', '置いた場所にとどまる']], v: run ? 0 : 1 }, hint: ['An unstable balance repels on both sides.', '不安定なつり合いからは、両側へ離れていきます。'],
        sol: [[`$${la}^\\circ$ is ${run ? 'below' : 'above'} the watershed at $14^\\circ$.`, `$${la}^\\circ$ は分かれ目の $14^\\circ$ より${run ? '低緯度' : '高緯度'}です。`], [run ? 'The edge is colder than $-10$ °C there, so the ice runs on to the equator.' : 'The edge is warmer than $-10$ °C there, so the ice retreats to the stable balance.', run ? 'そこでは縁が $-10$ °C より冷たいので、氷は赤道まで進みます。' : 'そこでは縁が $-10$ °C より暖かいので、氷は安定なつり合いまで後退します。']], set: { q: 1, lat: la } };
    },
    (r) => {
      const f = r.int(0, 1);
      if (f === 0) {
        const la = r.pick([0, 15, 30, 45, 60, 75, 90]), y = Math.sin((la * Math.PI) / 180), v = 1 - 0.241 * (3 * y * y - 1);
        return { q: [`The share of sunlight at latitude $${la}^\\circ$ is $s = 1 - 0.241(3y^2 - 1)$ with $y = \\sin(\\text{latitude})$. What is $s$? Three decimals.`, `緯度 $${la}^\\circ$ が受ける日射の割合は、$y = \\sin(\\text{緯度})$ として $s = 1 - 0.241(3y^2 - 1)$ です。$s$ はいくらですか。小数第 3 位まで答えてください。`], a: { type: 'num', v, tol: 0.0015 }, hint: ['Square the sine first.', 'まず正弦を 2 乗します。'],
          sol: [[`$y^2 = ${n(y * y, 4)}$.`, `$y^2 = ${n(y * y, 4)}$ です。`], [`$s = 1 - 0.241 \\times ${n(3 * y * y - 1, 4)} = ${n(v, 3)}$; the average over the globe is $1$.`, `$s = 1 - 0.241 \\times ${n(3 * y * y - 1, 4)} = ${n(v, 3)}$ です。全球の平均は $1$ です。`]] };
      }
      const la = r.pick([30, 45, 60, 72]), y = Math.sin((la * Math.PI) / 180), v = mean(y, 1);
      return { q: [`With ice poleward of $${la}^\\circ$ the planet absorbs $343\\,[0.38 + 0.30\\,(y - 0.241(y^3 - y))]$ W/m$^2$, $y = \\sin(${la}^\\circ)$. What is the mean temperature $\\bar T = (\\text{absorbed} - 202)/1.9$? In °C, one decimal.`, `$${la}^\\circ$ より極側に氷があると、惑星は $y = \\sin(${la}^\\circ)$ として $343\\,[0.38 + 0.30\\,(y - 0.241(y^3 - y))]$ W/m$^2$ を吸収します。平均気温 $\\bar T = (\\text{吸収} - 202)/1.9$ は何 °C ですか。小数第 1 位まで答えてください。`], a: { type: 'num', v, tol: 0.15, unit: ['°C', '°C'] }, hint: ['The bracket is the absorbed fraction.', '角括弧の中が吸収される割合です。'],
        sol: [[`$y = ${n(y, 4)}$, and the bracket is $${n(0.38 + 0.3 * (y - 0.241 * (y ** 3 - y)), 4)}$.`, `$y = ${n(y, 4)}$ で、角括弧は $${n(0.38 + 0.3 * (y - 0.241 * (y ** 3 - y)), 4)}$ です。`], [`Absorbed: $${n(343 * (0.38 + 0.3 * (y - 0.241 * (y ** 3 - y))), 1)}$ W/m$^2$, so $\\bar T = ${n(v, 1)}$ °C.`, `吸収は $${n(343 * (0.38 + 0.3 * (y - 0.241 * (y ** 3 - y))), 1)}$ W/m$^2$ で、$\\bar T = ${n(v, 1)}$ °C です。`]], set: { lat: la } };
    },
    (r) => {
      const f = r.int(0, 2);
      if (f === 0) return { q: ['For a planet of uniform albedo $\\alpha$ the model gives $Q(1 - \\alpha) = 202 + 1.9\\,\\bar T$. Write $\\bar T$ as a function of $x = \\alpha$ for $Q = 343$.', 'アルベドが一様に $\\alpha$ の惑星では、モデルは $Q(1 - \\alpha) = 202 + 1.9\\,\\bar T$ となります。$Q = 343$ のとき、$\\bar T$ を $x = \\alpha$ の関数で書いてください。'], a: { type: 'expr', v: '(343*(1-x)-202)/1.9', vars: ['x'], dom: { x: [0.1, 0.9] }, lhs: ['$\\bar T =$', '$\\bar T =$'] }, hint: ['Solve for $\\bar T$.', '$\\bar T$ について解きます。'],
        sol: [['$\\bar T = (343(1 - x) - 202)/1.9$.', '$\\bar T = (343(1 - x) - 202)/1.9$ です。'], ['Each hundredth of albedo costs $3.43/1.9 = 1.8$ °C: whiteness is a strong lever.', 'アルベドが 0.01 増えるごとに $3.43/1.9 = 1.8$ °C 下がります。白さは強力なてこです。']] };
      if (f === 1) {
        const s0 = 1.241, k = r.pick([0.6, 0.62, 0.65, 0.7]), Tc = -10, need = ((Tc + 202 / 1.9) * 1) / ((s0 * (1 - (0.32 + k) / 2) + (3.04 * (1 - k)) / 1.9) / 4.94);
        return { q: [`The ice of a snowball starts to give way at the equator when $\\dfrac{Q}{4.94}\\left[1.241\\left(1 - \\dfrac{0.32 + \\alpha}{2}\\right) + 1.6\\,(1 - \\alpha)\\right] = 96.32$. Which $Q$ is needed for ice of albedo $\\alpha = ${n(k, 2)}$? In W/m$^2$, to the nearest unit.`, `全球凍結の氷が赤道で後退し始めるのは $\\dfrac{Q}{4.94}\\left[1.241\\left(1 - \\dfrac{0.32 + \\alpha}{2}\\right) + 1.6\\,(1 - \\alpha)\\right] = 96.32$ のときです。氷のアルベドが $\\alpha = ${n(k, 2)}$ のとき、必要な $Q$ は何 W/m$^2$ ですか。1 の位まで答えてください。`], a: { type: 'num', v: need, tol: 1.2, unit: ['W/m²', 'W/m²'] }, hint: ['Work out the bracket, then solve for $Q$.', '角括弧を計算してから $Q$ について解きます。'],
          sol: [[`The bracket is $${n(s0 * (1 - (0.32 + k) / 2) + 1.6 * (1 - k), 4)}$.`, `角括弧は $${n(s0 * (1 - (0.32 + k) / 2) + 1.6 * (1 - k), 4)}$ です。`], [`$Q = 96.32 \\times 4.94/${n(s0 * (1 - (0.32 + k) / 2) + 1.6 * (1 - k), 4)} = ${n(need, 0)}$ W/m$^2$, that is $${n(need / 343, 2)}$ times today’s. The whiter the ice, the harder the thaw.`, `$Q = 96.32 \\times 4.94/${n(s0 * (1 - (0.32 + k) / 2) + 1.6 * (1 - k), 4)} = ${n(need, 0)}$ W/m$^2$ で、現在の $${n(need / 343, 2)}$ 倍です。氷が白いほど溶けにくくなります。`]] };
      }
      const up = r.chance(0.5), q = r.pick(up ? [1.02, 1.04, 1.06, 1.08] : [0.96, 0.97, 0.98, 0.99]);
      return { q: [`The Sun was first dimmed to $0.94$ of today’s strength, long enough for the planet to settle, and then brightened to $${n(q, 2)}$. The ranges are: open water possible above $0.95$, snowball possible below $1.096$. What is the climate now?`, `太陽をまず現在の $0.94$ 倍まで暗くして惑星が落ち着くのを待ち、次に $${n(q, 2)}$ 倍まで明るくしました。開いた海がありうるのは $0.95$ 倍以上、全球凍結がありうるのは $1.096$ 倍以下です。今の気候はどうなっていますか。`], a: { type: 'choice', fixed: true, opts: [['Snowball', '全球凍結'], ['Ice at the poles, open water between', '極に氷、その間に開いた海'], ['No ice at all', '氷はまったくない']], v: 0 }, hint: ['At $0.94$ only one state exists. What does the planet need to leave it?', '$0.94$ 倍で存在する状態は 1 つだけです。そこから抜け出すには何が必要ですか。'],
        sol: [['Below $0.95$ the only balance is the snowball, so the planet froze over.', '$0.95$ 倍より下でつり合うのは全球凍結だけなので、惑星は凍りつきました。'], [`At $${n(q, 2)}$ other states are possible too, but the snowball is still stable, and nothing pushes the planet out of it.`, `$${n(q, 2)}$ 倍ではほかの状態もありえますが、全球凍結もまだ安定で、惑星をそこから押し出すものはありません。`]], set: { q, lat: 0 } };
    },
  ];
})();
