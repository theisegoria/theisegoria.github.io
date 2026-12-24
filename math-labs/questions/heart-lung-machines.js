'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const PI = Math.PI, RG = (1055 * 9.80665) / 100 / 133.322;               // mmHg per centimeter of blood
  const LM = ['L/min', 'L/min'], MM = ['mmHg', 'mm Hg'];

  /* ---------------- hl-circuit ---------------- */
  Q['hl-circuit'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const rpm = r.step(60, 140, 5), V = r.pick([27, 45, 46]), F = (V * rpm) / 1000;
        return {
          q: [`A roller pump moves $${V}$ mL of blood on every turn. What flow does it give at $${rpm}$ turns per minute? In L/min, two decimals.`, `ローラーポンプが 1 回転ごとに $${V}$ mL の血液を送ります。毎分 $${rpm}$ 回転での流量はいくらですか。L/min で、小数第 2 位まで答えてください。`],
          a: { type: 'num', v: F, tol: 0.006, unit: LM },
          hint: ['Flow is volume per turn times turns per minute.', '流量は、1 回転あたりの体積に毎分の回転数を掛けたものです。'],
          sol: [[`$${V} \\times ${rpm} = ${n(V * rpm, 0)}$ mL/min.`, `$${V} \\times ${rpm} = ${n(V * rpm, 0)}$ mL/min です。`], [`That is $${n(F, 2)}$ L/min, whatever the pressure the pump has to work against.`, `$${n(F, 2)}$ L/min で、ポンプが押す相手の圧力にはよりません。`]],
          ...(V > 40 ? { set: { rpm } } : {}),
        };
      }
      if (form === 1) {
        const bsa = r.step(1.5, 2.3, 0.1), ci = r.pick([2.2, 2.3, 2.4]), F = bsa * ci;
        return {
          q: [`A patient has $${n(bsa, 1)}$ m² of body surface. What pump flow gives $${n(ci, 1)}$ L/min for each square meter? In L/min, two decimals.`, `体表面積が $${n(bsa, 1)}$ m² の患者がいます。1 平方メートルあたり $${n(ci, 1)}$ L/min にするポンプ流量はいくらですか。L/min で、小数第 2 位まで答えてください。`],
          a: { type: 'num', v: F, tol: 0.006, unit: LM },
          hint: ['Multiply the index by the area.', '1 m² あたりの流量に面積を掛けます。'],
          sol: [[`$${n(ci, 1)} \\times ${n(bsa, 1)} = ${n(F, 2)}$ L/min.`, `$${n(ci, 1)} \\times ${n(bsa, 1)} = ${n(F, 2)}$ L/min です。`], ['Flows are scaled to body surface because oxygen use at rest follows it more closely than it follows weight.', '安静時の酸素消費は、体重より体表面積によく比例するので、流量も体表面積で決めます。']],
        };
      }
      const h = r.step(10, 40, 1), p = h * RG;
      return {
        q: [`The heart lies $${h}$ cm above the blood level in the reservoir. What siphon pressure does that height give? Take blood as 1055 kg/m³. In mmHg, one decimal.`, `心臓が、貯血槽の血液面より $${h}$ cm 高いところにあります。この高さが与える落差の圧はいくらですか。血液の密度は 1055 kg/m³ とします。mmHg で、小数第 1 位まで答えてください。`],
        a: { type: 'num', v: p, tol: 0.06, unit: MM },
        hint: ['Use $\\rho g h$, and 1 mmHg is 133.3 Pa.', '$\\rho g h$ を使います。1 mmHg は 133.3 Pa です。'],
        sol: [[`$\\rho g h = 1055 \\times 9.81 \\times ${n(h / 100, 2)} = ${n(p * 133.322, 0)}$ Pa.`, `$\\rho g h = 1055 \\times 9.81 \\times ${n(h / 100, 2)} = ${n(p * 133.322, 0)}$ Pa です。`], [`Divided by 133.3 that is $${n(p, 1)}$ mmHg: all there is to draw the blood out of the patient.`, `133.3 で割ると $${n(p, 1)}$ mmHg です。患者から血液を引き出す力は、これがすべてです。`]],
        set: { h },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const fr = r.pick([18, 20, 22, 24]), F = r.step(3, 5.5, 0.5), d = fr / 3 - 1.1, v = (F * 1e-3) / 60 / ((PI * d * d * 1e-6) / 4);
        return {
          q: [`Blood flows at $${n(F, 1)}$ L/min through an aortic cannula of $${n(d, 2)}$ mm bore. How fast does it leave the tip? In m/s, two decimals.`, `血液が $${n(F, 1)}$ L/min で、内径 $${n(d, 2)}$ mm の送血カニューレを流れます。先端から出る速さはいくらですか。m/s で、小数第 2 位まで答えてください。`],
          a: { type: 'num', v, rel: 0.006, unit: ['m/s', 'm/s'] },
          hint: ['Divide the flow in m³/s by the area of the bore.', '流量を m³/s に直し、内腔の断面積で割ります。'],
          sol: [[`$${n(F, 1)}$ L/min is $${n((F * 1000) / 60, 1)}$ mL/s, and the area is $\\pi d^2/4 = ${n((PI * d * d) / 4, 1)}$ mm².`, `$${n(F, 1)}$ L/min は $${n((F * 1000) / 60, 1)}$ mL/s、断面積は $\\pi d^2/4 = ${n((PI * d * d) / 4, 1)}$ mm² です。`], [`$v = ${n(v, 2)}$ m/s. Blood leaving a healthy heart reaches about 1 m/s, so this is a jet, and the tip must not point at the wall of the vessel.`, `$v = ${n(v, 2)}$ m/s です。健康な心臓を出る血液は約 1 m/s なので、これは噴流です。先端を血管の壁に向けてはいけません。`]],
          set: { can: (fr - 18) / 2 },
        };
      }
      if (form === 1) {
        const v = r.step(1.5, 4, 0.1), dp = (1.9 * 0.5 * 1055 * v * v) / 133.322;
        return {
          q: [`Blood leaves a cannula at $${n(v, 1)}$ m/s. With $\\Delta P = K\\,\\tfrac12\\rho v^2$, $K = 1.9$ and $\\rho = 1055$ kg/m³, what pressure is lost? In mmHg, to the nearest mmHg.`, `血液がカニューレから $${n(v, 1)}$ m/s で出ます。$\\Delta P = K\\,\\tfrac12\\rho v^2$、$K = 1.9$、$\\rho = 1055$ kg/m³ とすると、失われる圧力はいくらですか。mmHg で、1 mmHg の位まで答えてください。`],
          a: { type: 'num', v: dp, tol: 0.7, unit: MM },
          hint: ['Work in pascals and divide by 133.3.', 'Pa で計算し、133.3 で割ります。'],
          sol: [[`$1.9 \\times 0.5 \\times 1055 \\times ${n(v, 1)}^2 = ${n(dp * 133.322, 0)}$ Pa.`, `$1.9 \\times 0.5 \\times 1055 \\times ${n(v, 1)}^2 = ${n(dp * 133.322, 0)}$ Pa です。`], [dp > 100 ? `That is $${n(dp, 0)}$ mmHg, over the usual limit of 100 mmHg: a larger cannula is needed.` : `That is $${n(dp, 0)}$ mmHg, within the usual limit of 100 mmHg.`, dp > 100 ? `$${n(dp, 0)}$ mmHg で、通常の上限 100 mmHg を超えています。もっと太いカニューレが必要です。` : `$${n(dp, 0)}$ mmHg で、通常の上限 100 mmHg に収まっています。`]],
        };
      }
      const V = r.step(1.0, 2.0, 0.1), out = r.step(4.2, 5.6, 0.1), inn = Math.round((out - r.step(0.5, 1.5, 0.1)) * 10) / 10, t = (V * 60) / (out - inn);
      return {
        q: [`A reservoir holds $${n(V, 1)}$ L. The pump takes $${n(out, 1)}$ L/min and the venous line brings only $${n(inn, 1)}$ L/min. If nothing changes, how long until it is empty? In seconds, to the nearest second.`, `貯血槽に $${n(V, 1)}$ L 入っています。ポンプは $${n(out, 1)}$ L/min を送り、脱血回路は $${n(inn, 1)}$ L/min しか運びません。このままなら、何秒で空になりますか。1 秒の位まで答えてください。`],
        a: { type: 'num', v: t, tol: 0.8, unit: ['s', '秒'] },
        hint: ['Only the difference between the two flows empties the reservoir.', '貯血槽を減らすのは、2 つの流量の差だけです。'],
        sol: [[`The level falls by $${n(out - inn, 1)}$ L/min.`, `液面は $${n(out - inn, 1)}$ L/min の割合で減ります。`], [`$t = ${n(V, 1)}/${n(out - inn, 1)}$ min $= ${n(t, 0)}$ s. That is all the time there is to notice, which is why the level carries an alarm.`, `$t = ${n(V, 1)}/${n(out - inn, 1)}$ 分 $= ${n(t, 0)}$ 秒です。気づくための時間はこれだけなので、液面には警報がついています。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['At a fixed flow, the kinetic loss in a cannula goes as $v^2$. By what factor does it change if the bore is multiplied by $x$?', '流量が一定のとき、カニューレでの運動による損失は $v^2$ に比例します。内径を $x$ 倍にすると、損失は何倍になりますか。'],
        a: { type: 'expr', v: 'x^(-4)', vars: ['x'], dom: { x: [0.7, 1.8] } },
        hint: ['The speed is the flow divided by the area, and the area goes as $x^2$.', '速さは流量を断面積で割ったもので、断面積は $x^2$ に比例します。'],
        sol: [['The area grows by $x^2$, so the speed falls to $x^{-2}$ of its value.', '断面積は $x^2$ 倍になるので、速さは $x^{-2}$ 倍になります。'], ['Squaring the speed gives $x^{-4}$. A bore 20% wider costs less than half the pressure.', '速さを 2 乗すると $x^{-4}$ です。内径を 20% 広げると、圧力の損失は半分以下になります。']],
      };
      if (form === 1) {
        const dh = r.pick([5, 6, 8, 10, 12]), Cv = r.pick([80, 100, 120]), dV = dh * RG * Cv;
        return {
          q: [`The table is lowered by $${dh}$ cm and the pump keeps its flow. The veins take up $${Cv}$ mL for each mmHg. By how much does the blood in the reservoir fall once things settle? In mL, to the nearest 5 mL.`, `手術台を $${dh}$ cm 下げ、ポンプの流量は変えません。静脈は 1 mmHg あたり $${Cv}$ mL をため込みます。落ち着いたとき、貯血槽の血液はどれだけ減りますか。mL で、5 mL の位まで答えてください。`],
          a: { type: 'num', v: dV, tol: 6, unit: ['mL', 'mL'] },
          hint: ['The same flow needs the same total pressure, so atrial pressure must rise by what the siphon lost.', '同じ流量には同じ合計の圧力が必要なので、落差で失った分だけ右心房の圧力が上がります。'],
          sol: [[`The siphon loses $\\rho g\\,\\Delta h = ${n(dh * RG, 2)}$ mmHg, and the right atrium has to make it up.`, `落差は $\\rho g\\,\\Delta h = ${n(dh * RG, 2)}$ mmHg だけ小さくなり、右心房がそれを補わなければなりません。`], [`The veins fill by $${n(dh * RG, 2)} \\times ${Cv} = ${n(dV, 0)}$ mL, and the reservoir loses the same.`, `静脈は $${n(dh * RG, 2)} \\times ${Cv} = ${n(dV, 0)}$ mL だけ満たされ、貯血槽は同じ量を失います。`]],
          ...(Cv === 100 ? { set: { h: 25 - dh, rpm: 100 } } : {}),
        };
      }
      return {
        q: ['The arterial line kinks while a roller pump keeps turning. What happens?', 'ローラーポンプが回り続けているときに、送血回路が折れ曲がりました。何が起こりますか。'],
        a: { type: 'choice', opts: [['The pressure behind the kink climbs steeply while the pump keeps trying to push the same volume', '折れた所の手前の圧力が急に上がり、ポンプは同じ体積を押し続けようとします'], ['The flow falls gently and the pressure stays the same', '流量は穏やかに下がり、圧力は変わりません'], ['The pump slows down until the two balance', 'ポンプがつり合うまで遅くなります'], ['Blood is drawn back into the reservoir through the pump', '血液がポンプを通って貯血槽へ引き戻されます']], v: 0 },
        hint: ['Which quantity does a roller pump fix: the flow or the pressure?', 'ローラーポンプが決めるのは、流量と圧力のどちらですか。'],
        sol: [['Each turn traps a fixed volume between the rollers and moves it on, so the pump sets the flow, not the pressure.', '1 回転ごとに、ローラーの間に閉じ込めた決まった体積を送るので、ポンプが決めるのは圧力ではなく流量です。'], ['With nowhere to go the volume is forced into a line that hardly stretches, and the pressure rises until something bursts or the pump is stopped. A pressure alarm that stops the pump is there for this. A centrifugal pump would let the flow fall instead.', '行き場のない血液が、ほとんど伸びない管に押し込まれるので、何かが破れるかポンプが止まるまで圧力が上がります。ポンプを止める圧力警報はこのためにあります。遠心ポンプなら、代わりに流量が下がります。']],
      };
    },
  ];

  /* ---------------- hl-oxygenator ---------------- */
  const sat = (p) => 1 / (1 + 23400 / (p ** 3 + 150 * p));
  Q['hl-oxygenator'] = [
    (r) => {
      const form = r.int(0, 2), hb = r.step(7, 14, 0.5);
      if (form === 0) {
        const s = r.pick([60, 65, 70, 75, 98, 99]), c = (1.34 * hb * s) / 100;
        return {
          q: [`Blood has $${n(hb, 1)}$ g/dL of hemoglobin, $${s}\\%$ saturated. Each gram binds 1.34 mL of oxygen when full. How much oxygen is bound in 100 mL of blood? In mL, one decimal.`, `ヘモグロビンが $${n(hb, 1)}$ g/dL、飽和度 $${s}\\%$ の血液があります。1 g は満たされると 1.34 mL の酸素と結合します。血液 100 mL には、どれだけの酸素が結合していますか。mL で、小数第 1 位まで答えてください。`],
          a: { type: 'num', v: c, tol: 0.06, unit: ['mL', 'mL'] },
          hint: ['Hemoglobin times 1.34 times the saturation.', 'ヘモグロビン量に 1.34 と飽和度を掛けます。'],
          sol: [[`$1.34 \\times ${n(hb, 1)} \\times ${n(s / 100, 2)} = ${n(c, 1)}$ mL.`, `$1.34 \\times ${n(hb, 1)} \\times ${n(s / 100, 2)} = ${n(c, 1)}$ mL です。`], ['Dissolved oxygen adds only 0.003 mL for each mmHg, so hemoglobin does nearly all the carrying.', '溶けている酸素は 1 mmHg あたり 0.003 mL しか加わらないので、運んでいるのはほとんどヘモグロビンです。']],
          set: { hb },
        };
      }
      if (form === 1) {
        const p = r.step(100, 500, 20), d = 0.003 * p;
        return {
          q: [`How much oxygen is dissolved, not bound, in 100 mL of blood at an oxygen pressure of $${p}$ mmHg? In mL, two decimals.`, `酸素分圧が $${p}$ mmHg の血液 100 mL に、結合せずに溶けている酸素はどれだけですか。mL で、小数第 2 位まで答えてください。`],
          a: { type: 'num', v: d, tol: 0.006, unit: ['mL', 'mL'] },
          hint: ['The solubility is 0.003 mL per 100 mL for each mmHg.', '溶解度は、100 mL、1 mmHg あたり 0.003 mL です。'],
          sol: [[`$0.003 \\times ${p} = ${n(d, 2)}$ mL.`, `$0.003 \\times ${p} = ${n(d, 2)}$ mL です。`], [`Full hemoglobin at 12 g/dL carries 16 mL, so this is ${n((100 * d) / (d + 16.08), 0)}% of the total.`, `12 g/dL のヘモグロビンは満たされると 16 mL を運ぶので、これは全体の ${n((100 * d) / (d + 16.08), 0)}% です。`]],
        };
      }
      const f = r.step(0.3, 1, 0.05), p = f * 713;
      return {
        q: [`The gas blender gives a mixture with an oxygen fraction of $${n(f, 2)}$. With 47 mmHg of water vapor at 760 mmHg, what is the oxygen pressure inside the fibers? In mmHg, to the nearest mmHg.`, `ガスの混合器が、酸素の割合 $${n(f, 2)}$ の気体を送ります。760 mmHg のうち水蒸気が 47 mmHg のとき、繊維の中の酸素分圧はいくらですか。mmHg で、1 mmHg の位まで答えてください。`],
        a: { type: 'num', v: p, tol: 0.7, unit: MM },
        hint: ['The oxygen shares what is left after water vapor.', '酸素の割合は、水蒸気を除いた残りに掛かります。'],
        sol: [[`$${n(f, 2)} \\times (760 - 47) = ${n(p, 0)}$ mmHg.`, `$${n(f, 2)} \\times (760 - 47) = ${n(p, 0)}$ mmHg です。`], ['This pressure drives the front outward; raise it and the front moves faster in proportion to its excess over 100 mmHg.', 'この圧力が前線を外へ進めます。上げると、100 mmHg を超える分に比例して、前線は速くなります。']],
        set: { f },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const F = r.step(3, 6.5, 0.1), t = 1.8 * 0.45 * 300e-6 / (4 * 0.55) / ((F * 1e-3) / 60);
        return {
          q: [`The fibers of an oxygenator hold 110 mL of blood between them. How long does blood spend inside at $${n(F, 1)}$ L/min? In seconds, two decimals.`, `人工肺の繊維の間には 110 mL の血液が入ります。$${n(F, 1)}$ L/min のとき、血液が中にいる時間はいくらですか。秒で、小数第 2 位まで答えてください。`],
          a: { type: 'num', v: 6.6 / F, tol: 0.012, unit: ['s', '秒'] },
          hint: ['Volume divided by flow.', '体積を流量で割ります。'],
          sol: [[`$${n(F, 1)}$ L/min $= ${n((F * 1000) / 60, 1)}$ mL/s.`, `$${n(F, 1)}$ L/min $= ${n((F * 1000) / 60, 1)}$ mL/s です。`], [`$110/${n((F * 1000) / 60, 1)} = ${n(6.6 / F, 2)}$ s. A red cell crosses a lung capillary in about three quarters of a second.`, `$110/${n((F * 1000) / 60, 1)} = ${n(6.6 / F, 2)}$ 秒です。赤血球が肺の毛細血管を通る時間は、約 0.75 秒です。`]],
          set: { Q: Math.round(F * 10) / 10 }, ...(t > 0 ? {} : {}),
        };
      }
      if (form === 1) {
        const F = r.step(3.5, 5.5, 0.5), hb = r.step(8, 13, 1), sv = r.pick([60, 65, 70, 75]), up = F * 10 * 1.34 * hb * (0.99 - sv / 100);
        return {
          q: [`Blood with $${hb}$ g/dL of hemoglobin enters at $${sv}\\%$ saturation and leaves at $99\\%$, flowing at $${n(F, 1)}$ L/min. How much oxygen does the hemoglobin pick up each minute? In mL/min, to the nearest mL/min.`, `ヘモグロビン $${hb}$ g/dL の血液が、飽和度 $${sv}\\%$ で入り $99\\%$ で出て、$${n(F, 1)}$ L/min で流れます。ヘモグロビンは毎分どれだけの酸素を受け取りますか。mL/min で、1 の位まで答えてください。`],
          a: { type: 'num', v: up, rel: 0.006, unit: ['mL/min', 'mL/min'] },
          hint: ['Find the gain in 100 mL, then count the hundreds of milliliters per minute.', '100 mL あたりの増加を求め、毎分流れる 100 mL の数を掛けます。'],
          sol: [[`Gain in 100 mL: $1.34 \\times ${hb} \\times ${n(0.99 - sv / 100, 2)} = ${n(1.34 * hb * (0.99 - sv / 100), 2)}$ mL.`, `100 mL あたりの増加は $1.34 \\times ${hb} \\times ${n(0.99 - sv / 100, 2)} = ${n(1.34 * hb * (0.99 - sv / 100), 2)}$ mL です。`], [`$${n(F * 10, 0)}$ such portions pass each minute: $${n(up, 0)}$ mL/min. A resting adult uses about 250.`, `毎分 $${n(F * 10, 0)}$ 個分が通るので、$${n(up, 0)}$ mL/min です。安静時の成人は約 250 を使います。`]],
          set: { Q: F, hb },
        };
      }
      const A = r.pick([1.4, 1.5, 1.8, 2.0, 2.5]), d = r.pick([200, 250, 300, 380]), len = A / (PI * d * 1e-6) / 1000;
      return {
        q: [`An oxygenator has $${n(A, 1)}$ m² of fiber wall, and each fiber is $${d}$ micrometers thick. How long would the fibers be, laid end to end? In km, two decimals.`, `人工肺の繊維の壁の面積は $${n(A, 1)}$ m² で、繊維の太さは $${d}$ マイクロメートルです。繊維をすべてつなぐと、長さはいくらですか。km で、小数第 2 位まで答えてください。`],
        a: { type: 'num', v: len, rel: 0.006, unit: ['km', 'km'] },
        hint: ['The wall of a cylinder has area $\\pi d L$.', '円柱の側面積は $\\pi d L$ です。'],
        sol: [[`$L = A/(\\pi d) = ${n(A, 1)}/(\\pi \\times ${d} \\times 10^{-6}) = ${n(len * 1000, 0)}$ m.`, `$L = A/(\\pi d) = ${n(A, 1)}/(\\pi \\times ${d} \\times 10^{-6}) = ${n(len * 1000, 0)}$ m です。`], [`$${n(len, 2)}$ km of fiber, in a bundle you could hold in one hand.`, `$${n(len, 2)}$ km の繊維が、片手で持てる束に収まっています。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const g1 = 713, f = r.pick([0.4, 0.5, 0.6, 0.7, 0.8]), k = (g1 - 100) / (f * g1 - 100);
        return {
          q: [`The time for a front to cross a given gap goes as $1/(P_{\\rm gas} - 100)$, in mmHg. Pure oxygen gives $P_{\\rm gas} = 713$ mmHg. By what factor does the time grow when the oxygen fraction is cut to $${n(f, 1)}$? Two decimals.`, `前線があるすき間を渡る時間は、mmHg で $1/(P_{\\rm gas} - 100)$ に比例します。純酸素では $P_{\\rm gas} = 713$ mmHg です。酸素の割合を $${n(f, 1)}$ に下げると、時間は何倍になりますか。小数第 2 位まで答えてください。`],
          a: { type: 'num', v: k, tol: 0.012 },
          hint: ['First find the new oxygen pressure of the gas.', 'まず、新しい酸素分圧を求めます。'],
          sol: [[`New gas pressure: $${n(f, 1)} \\times 713 = ${n(f * 713, 1)}$ mmHg, an excess of $${n(f * 713 - 100, 1)}$ over the front’s 100.`, `新しい酸素分圧は $${n(f, 1)} \\times 713 = ${n(f * 713, 1)}$ mmHg で、前線の 100 mmHg を $${n(f * 713 - 100, 1)}$ 上回ります。`], [`The factor is $613/${n(f * 713 - 100, 1)} = ${n(k, 2)}$: more than in proportion to the gas, because the first 100 mmHg do no work.`, `倍率は $613/${n(f * 713 - 100, 1)} = ${n(k, 2)}$ です。最初の 100 mmHg は仕事をしないので、ガスの割合に比例する以上に長くなります。`]],
          set: { f, view: 1 },
        };
      }
      if (form === 1) return {
        q: ['Around a fiber of radius $a$, oxygen has filled the blood out to radius $R$. Write the fraction of a sleeve of outer radius $b$ that is filled, as a function of $R$, with $a = 1$ and $b = 1.5$.', '半径 $a$ の繊維の周りで、酸素が半径 $R$ まで血液を満たしました。外半径 $b$ のさやのうち満たされた割合を、$a = 1$、$b = 1.5$ として $R$ の関数で書いてください。'],
        a: { type: 'expr', v: '(x^2-1)/1.25', vars: ['x'], dom: { x: [1.02, 1.5] }, lhs: ['with $x = R$:', '$x = R$ として：'] },
        hint: ['Compare the areas of two rings.', '2 つの輪の面積を比べます。'],
        sol: [['The filled ring has area $\\pi(R^2 - a^2)$ and the whole sleeve $\\pi(b^2 - a^2)$.', '満たされた輪の面積は $\\pi(R^2 - a^2)$、さや全体は $\\pi(b^2 - a^2)$ です。'], ['With $a = 1$ and $b = 1.5$ the ratio is $(R^2 - 1)/1.25$. The outer half of the gap holds more than half of the blood, which is one reason the last part takes longest.', '$a = 1$、$b = 1.5$ では比は $(R^2 - 1)/1.25$ です。すき間の外側半分には血液の半分以上があり、最後の部分に最も時間がかかる理由の一つです。']],
      };
      const p1 = r.pick([100, 110, 120]), p2 = r.pick([300, 350, 400, 450]), hb = r.step(8, 14, 1), c = (p) => 1.34 * hb * sat(p) + 0.003 * p, gain = c(p2) - c(p1);
      return {
        q: [`Blood with $${hb}$ g/dL of hemoglobin leaves the oxygenator at $${p1}$ mmHg, where it is $${n(100 * sat(p1), 1)}\\%$ saturated. Raising the gas takes it to $${p2}$ mmHg and $${n(100 * sat(p2), 1)}\\%$. By what percentage does its oxygen content grow? One decimal.`, `ヘモグロビン $${hb}$ g/dL の血液が、$${p1}$ mmHg、飽和度 $${n(100 * sat(p1), 1)}\\%$ で人工肺を出ます。ガスを濃くすると $${p2}$ mmHg、$${n(100 * sat(p2), 1)}\\%$ になります。酸素含量は何パーセント増えますか。小数第 1 位まで答えてください。`],
        a: { type: 'num', v: (100 * gain) / c(p1), tol: 0.16, unit: ['%', '%'] },
        hint: ['Content is $1.34\\,\\mathrm{Hb}\\,S + 0.003\\,P$ for 100 mL.', '100 mL あたりの含量は $1.34\\,\\mathrm{Hb}\\,S + 0.003\\,P$ です。'],
        sol: [[`At $${p1}$ mmHg: $${n(c(p1), 2)}$ mL. At $${p2}$ mmHg: $${n(c(p2), 2)}$ mL.`, `$${p1}$ mmHg では $${n(c(p1), 2)}$ mL、$${p2}$ mmHg では $${n(c(p2), 2)}$ mL です。`], [`The gain is $${n((100 * gain) / c(p1), 1)}\\%$, although the pressure has grown ${n(p2 / p1, 1)} times.`, `増加は $${n((100 * gain) / c(p1), 1)}\\%$ です。圧力は ${n(p2 / p1, 1)} 倍になっているのに、わずかしか増えません。`]],
        set: { hb },
      };
    },
  ];

  /* ---------------- hl-heat-exchanger ---------------- */
  const cb = 4, half = (T) => Math.round(T * 2) / 2, DC = ['°C', '°C'];
  Q['hl-heat-exchanger'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const e = r.step(0.4, 0.7, 0.05), Tb = r.pick([30, 32, 34, 36, 37]), Tw = r.pick([15, 18, 20, 22, 24]), Ta = Tb + e * (Tw - Tb);
        return {
          q: [`Blood enters a heat exchanger of effectiveness $${n(e, 2)}$ at $${Tb}$ °C, and water enters at $${Tw}$ °C. At what temperature does the blood leave? In °C, one decimal.`, `有効度 $${n(e, 2)}$ の熱交換器に、血液が $${Tb}$ °C で、水が $${Tw}$ °C で入ります。血液は何度で出ますか。°C で、小数第 1 位まで答えてください。`],
          a: { type: 'num', v: Ta, tol: 0.06, unit: DC },
          hint: ['The blood covers a fraction $\\varepsilon$ of the way to the water’s temperature.', '血液は、水の温度までの隔たりのうち $\\varepsilon$ の割合だけ近づきます。'],
          sol: [[`The greatest possible change is $${Tw} - ${Tb} = ${Tw - Tb}$ degrees.`, `可能な最大の変化は $${Tw} - ${Tb} = ${Tw - Tb}$ 度です。`], [`$T_{\\rm out} = ${Tb} + ${n(e, 2)} \\times (${Tw - Tb}) = ${n(Ta, 1)}$ °C.`, `$T_{\\rm out} = ${Tb} + ${n(e, 2)} \\times (${Tw - Tb}) = ${n(Ta, 1)}$ °C です。`]],
          set: { Tw, start: 0 },
        };
      }
      if (form === 1) {
        const F = r.step(3, 5.5, 0.5), dT = r.step(3, 10, 1), q = ((F * cb) / 60) * dT;
        return {
          q: [`Blood at $${n(F, 1)}$ L/min is cooled by $${dT}$ °C on its way through the machine. Each liter takes 4.0 kJ per degree. How much heat is removed? In kW, two decimals.`, `$${n(F, 1)}$ L/min の血液が、装置を通る間に $${dT}$ °C 冷やされます。1 リットルを 1 度変えるには 4.0 kJ が必要です。取り除かれる熱はいくらですか。kW で、小数第 2 位まで答えてください。`],
          a: { type: 'num', v: q, tol: 0.006, unit: ['kW', 'kW'] },
          hint: ['Liters per second, times 4.0 kJ, times the change.', '毎秒のリットル数に、4.0 kJ と温度変化を掛けます。'],
          sol: [[`$${n(F, 1)}/60 \\times 4.0 = ${n((F * cb) / 60, 3)}$ kW for each degree.`, `$${n(F, 1)}/60 \\times 4.0 = ${n((F * cb) / 60, 3)}$ kW が 1 度あたりの値です。`], [`$${n((F * cb) / 60, 3)} \\times ${dT} = ${n(q, 2)}$ kW. A resting body makes about 0.1 kW, so the machine wins easily.`, `$${n((F * cb) / 60, 3)} \\times ${dT} = ${n(q, 2)}$ kW です。安静時の体が作る熱は約 0.1 kW なので、装置が大きく上回ります。`]],
          set: { Q: F },
        };
      }
      const d = r.int(3, 14), k = Math.pow(0.93, d);
      return {
        q: [`The body’s need for oxygen falls by about 7% for each degree of cooling. What percentage of the normal need is left at $${37 - d}$ °C? To the nearest percent.`, `体が必要とする酸素は、1 度冷えるごとに約 7% 減ります。$${37 - d}$ °C では、正常の何パーセントが残りますか。1% の位まで答えてください。`],
        a: { type: 'num', v: 100 * k, tol: 0.7, unit: ['%', '%'] },
        hint: ['Multiply by 0.93 once for each degree.', '1 度ごとに 0.93 を 1 回掛けます。'],
        sol: [[`$0.93^{${d}} = ${n(k, 3)}$.`, `$0.93^{${d}} = ${n(k, 3)}$ です。`], [`About ${n(100 * k, 0)}% is left, so the pump flow can be turned down in the same proportion.`, `約 ${n(100 * k, 0)}% が残ります。ポンプの流量も同じ割合で下げられます。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const N = r.step(0.6, 2.4, 0.1), rr = r.step(0.2, 0.8, 0.1), x = Math.exp(-N * (1 - rr)), e = (1 - x) / (1 - rr * x);
        return {
          q: [`A counterflow heat exchanger has $N = ${n(N, 1)}$ transfer units and a capacity ratio $r = ${n(rr, 1)}$. What is its effectiveness? Three decimals.`, `向流の熱交換器の伝熱単位数が $N = ${n(N, 1)}$、熱容量流量の比が $r = ${n(rr, 1)}$ です。有効度はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: e, tol: 0.0012 },
          hint: ['Compute $x = e^{-N(1-r)}$ first, then $(1 - x)/(1 - rx)$.', 'まず $x = e^{-N(1-r)}$ を計算し、次に $(1 - x)/(1 - rx)$ を求めます。'],
          sol: [[`$x = e^{-${n(N * (1 - rr), 2)}} = ${n(x, 4)}$.`, `$x = e^{-${n(N * (1 - rr), 2)}} = ${n(x, 4)}$ です。`], [`$\\varepsilon = (1 - ${n(x, 4)})/(1 - ${n(rr, 1)} \\times ${n(x, 4)}) = ${n(e, 3)}$.`, `$\\varepsilon = (1 - ${n(x, 4)})/(1 - ${n(rr, 1)} \\times ${n(x, 4)}) = ${n(e, 3)}$ です。`]],
        };
      }
      if (form === 1) {
        const m = r.step(55, 95, 5), d = r.pick([5, 6, 7, 8, 9]), kW = r.pick([1.5, 2, 2.5, 3]), t = (m * 3.47 * d) / kW / 60;
        return {
          q: [`Taking the whole body as one lump of $3.47$ kJ/kg K, how long does it take to cool a $${m}$ kg patient by $${d}$ °C when $${n(kW, 1)}$ kW is removed? In minutes, one decimal.`, `体全体を比熱 $3.47$ kJ/kg K の一つの塊とみなします。$${n(kW, 1)}$ kW の熱を取り除くとき、$${m}$ kg の患者を $${d}$ °C 冷やすのに何分かかりますか。小数第 1 位まで答えてください。`],
          a: { type: 'num', v: t, tol: 0.08, unit: ['min', '分'] },
          hint: ['Heat is mass times specific heat times the change.', '熱は、質量に比熱と温度変化を掛けたものです。'],
          sol: [[`Heat to remove: $${m} \\times 3.47 \\times ${d} = ${n(m * 3.47 * d, 0)}$ kJ.`, `取り除く熱は $${m} \\times 3.47 \\times ${d} = ${n(m * 3.47 * d, 0)}$ kJ です。`], [`$${n(m * 3.47 * d, 0)}/${n(kW, 1)} = ${n(t * 60, 0)}$ s $= ${n(t, 1)}$ min. The core alone cools faster than this, because the limbs lag.`, `$${n(m * 3.47 * d, 0)}/${n(kW, 1)} = ${n(t * 60, 0)}$ 秒 $= ${n(t, 1)}$ 分です。手足が遅れるので、深部だけならこれより速く冷えます。`]],
        };
      }
      const e = r.step(0.45, 0.65, 0.05), Tb = r.pick([30, 32, 34, 36, 37]), Tw = Tb - 10 / e;
      return {
        q: [`Venous blood returns at $${Tb}$ °C to an exchanger of effectiveness $${n(e, 2)}$. What is the coldest water that keeps the blood’s change within 10 °C? In °C, one decimal.`, `静脈血が $${Tb}$ °C で、有効度 $${n(e, 2)}$ の熱交換器に戻ります。血液の変化を 10 °C 以内に保つ、最も冷たい水は何度ですか。°C で、小数第 1 位まで答えてください。`],
        a: { type: 'num', v: Tw, tol: 0.06, unit: DC },
        hint: ['The change is $\\varepsilon$ times the difference at the inlets.', '変化は、入口での差に $\\varepsilon$ を掛けたものです。'],
        sol: [[`$${n(e, 2)} \\times (${Tb} - T_w) = 10$, so $${Tb} - T_w = ${n(10 / e, 1)}$.`, `$${n(e, 2)} \\times (${Tb} - T_w) = 10$ なので、$${Tb} - T_w = ${n(10 / e, 1)}$ です。`], [`$T_w = ${n(Tw, 1)}$ °C. As the patient cools the water has to follow, or the exchange dies away.`, `$T_w = ${n(Tw, 1)}$ °C です。患者が冷えるにつれて水も冷やさないと、熱のやり取りは小さくなっていきます。`]],
        ...(half(Tw) >= 15 && Tb === 37 ? { set: { Tw: half(Tw), t: 0, start: 0 } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['When the two streams carry equal heat capacity, $r \\to 1$. Write the effectiveness of a counterflow exchanger as a function of $N$ in that limit.', '2 つの流れの熱容量が等しいとき、$r \\to 1$ です。この極限での向流熱交換器の有効度を、$N$ の関数として書いてください。'],
        a: { type: 'expr', v: 'x/(1+x)', vars: ['x'], dom: { x: [0.2, 6] }, lhs: ['with $x = N$: $\\varepsilon =$', '$x = N$ として $\\varepsilon =$'] },
        hint: ['Put $\\delta = 1 - r$ and expand $e^{-N\\delta}$ to first order.', '$\\delta = 1 - r$ とおき、$e^{-N\\delta}$ を 1 次まで展開します。'],
        sol: [['$1 - e^{-N\\delta} \\approx N\\delta$, and $1 - re^{-N\\delta} \\approx 1 - (1 - \\delta)(1 - N\\delta) \\approx (1 + N)\\delta$.', '$1 - e^{-N\\delta} \\approx N\\delta$、$1 - re^{-N\\delta} \\approx 1 - (1 - \\delta)(1 - N\\delta) \\approx (1 + N)\\delta$ です。'], ['The ratio is $N/(1 + N)$. It passes one half at $N = 1$ and keeps climbing toward 1; side by side in the same direction the streams could never pass one half.', '比は $N/(1 + N)$ です。$N = 1$ で 2 分の 1 を超え、1 へ近づき続けます。同じ向きに流した場合は、2 分の 1 を超えることができません。']],
      };
      if (form === 1) {
        const fc = r.pick([0.55, 0.6, 0.65]), Tc = r.pick([36, 36.5, 37]), Tp = r.pick([31, 32, 33, 34]), T = fc * Tc + (1 - fc) * Tp;
        return {
          q: [`Rewarming stops with the core at $${n(Tc, 1)}$ °C and the muscles and limbs at $${Tp}$ °C. The core is $${n(100 * fc, 0)}\\%$ of the mass. If no heat is gained or lost, at what temperature do they meet? In °C, one decimal.`, `深部が $${n(Tc, 1)}$ °C、筋肉と手足が $${Tp}$ °C のところで復温を止めました。深部は質量の $${n(100 * fc, 0)}\\%$ です。熱の出入りがなければ、両者は何度で落ち着きますか。°C で、小数第 1 位まで答えてください。`],
          a: { type: 'num', v: T, tol: 0.06, unit: DC },
          hint: ['Weight each temperature by its share of the mass.', 'それぞれの温度を、質量の割合で重みづけします。'],
          sol: [[`$${n(fc, 2)} \\times ${n(Tc, 1)} + ${n(1 - fc, 2)} \\times ${Tp} = ${n(T, 1)}$ °C.`, `$${n(fc, 2)} \\times ${n(Tc, 1)} + ${n(1 - fc, 2)} \\times ${Tp} = ${n(T, 1)}$ °C です。`], [`The core slips back by $${n(Tc - T, 1)}$ °C after the machine is off: this is afterdrop, and slower rewarming shrinks it.`, `装置を止めた後、深部は $${n(Tc - T, 1)}$ °C 戻ります。これがアフタードロップで、ゆっくり復温すると小さくなります。`]],
          set: { start: 1, Tw: 39 },
        };
      }
      return {
        q: ['Why do guidelines limit the step between venous and arterial blood temperature during rewarming?', '復温のとき、静脈血と動脈血の温度差を指針で制限しているのはなぜですか。'],
        a: { type: 'choice', opts: [['Gas is less soluble in warmer blood, so gas dissolved in cold blood can come out as bubbles when it is warmed quickly', '温かい血液には気体が溶けにくいので、冷たい血液に溶けていた気体が、急に温めると気泡になって出てくるため'], ['A larger step would stop the water pump', '差が大きいと水のポンプが止まるため'], ['Warm blood carries no oxygen', '温かい血液は酸素を運べないため'], ['Hemoglobin is destroyed above 30 °C', 'ヘモグロビンは 30 °C を超えると壊れるため']], v: 0 },
        hint: ['Think of a glass of cold water left in a warm room.', '暖かい部屋に置いた冷たい水のコップを思い浮かべてください。'],
        sol: [['The solubility of gases in blood falls as it warms, so fully loaded cold blood holds more than it can keep.', '血液への気体の溶けやすさは温まると下がるので、冷たいときに十分に溶けた気体は、温まると溶けきれなくなります。'], ['Warmed gently, the excess stays dissolved or is taken up; warmed abruptly, it leaves as bubbles that can lodge in small vessels of the brain. The guideline limit is 10 °C.', 'ゆっくり温めれば余分な気体は溶けたままか吸収されますが、急に温めると気泡となって出て、脳の細い血管に詰まるおそれがあります。指針の上限は 10 °C です。']],
      };
    },
  ];
})();
