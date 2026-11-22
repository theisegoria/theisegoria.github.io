'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI, DEG = PI / 180, CP = 1004.5, K = 0.4 / 1.4, T1 = 288.15, HPR = 42.8e6;

  /* ---------------- turbofan-cutaway ---------------- */
  Q['turbofan-cutaway'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const m = r.step(50, 400, 10), V0 = r.pick([0, 0, 80, 150, 230, 250]), Vj = V0 + r.step(60, 400, 10), F = m * (Vj - V0);
        return {
          q: [`An engine passes $${m}$ kg/s of air, taking it in at $${V0}$ m/s and sending it out at $${Vj}$ m/s. What thrust does that give, ignoring the fuel’s mass? In kN.`, `エンジンが毎秒 $${m}$ kg の空気を流し、$${V0}$ m/s で取り入れて $${Vj}$ m/s で送り出します。燃料の質量を無視すると、推力はいくらですか。kN で答えてください。`],
          a: { type: 'num', v: F / 1000, rel: 0.005, unit: ['kN', 'kN'] },
          hint: ['Thrust is mass flow times the change in speed.', '推力は、質量流量に速さの変化を掛けたものです。'],
          sol: [[`$F = \\dot m (V_{\\rm jet} - V_0) = ${m} \\times (${Vj} - ${V0})$.`, `$F = \\dot m (V_{\\rm jet} - V_0) = ${m} \\times (${Vj} - ${V0})$ です。`], [`$F = ${n(F, 0)}$ N $= ${n(F / 1000, 1)}$ kN.`, `$F = ${n(F, 0)}$ N $= ${n(F / 1000, 1)}$ kN です。`]],
          set: { flight: V0 > 200 ? 1 : 0 },
        };
      }
      const al = r.pick([4, 5, 5.5, 6, 8, 9, 10, 11, 12]), m = r.step(200, 1300, 10), core = m / (1 + al);
      return {
        q: [`A turbofan with bypass ratio $${n(al, 1)}$ takes in $${m}$ kg/s of air. How much of it goes through the core? In kg/s, one decimal.`, `バイパス比 $${n(al, 1)}$ のターボファンが毎秒 $${m}$ kg の空気を取り入れます。そのうちコアを通るのはどれだけですか。kg/s で、小数第 1 位まで答えてください。`],
        a: { type: 'num', v: core, tol: 0.06, unit: ['kg/s', 'kg/s'] },
        hint: ['The bypass ratio is bypass flow over core flow, so the total is $(1 + \\alpha)$ core flows.', 'バイパス比はバイパス流量をコア流量で割ったものなので、全体はコア流量の $(1 + \\alpha)$ 倍です。'],
        sol: [[`$\\dot m_{\\rm core} = \\dot m/(1 + \\alpha) = ${m}/${n(1 + al, 1)}$.`, `$\\dot m_{\\rm core} = \\dot m/(1 + \\alpha) = ${m}/${n(1 + al, 1)}$ です。`], [`$\\dot m_{\\rm core} = ${n(core, 1)}$ kg/s, and the other $${n(m - core, 1)}$ kg/s goes round it.`, `$\\dot m_{\\rm core} = ${n(core, 1)}$ kg/s で、残りの $${n(m - core, 1)}$ kg/s はその外側を回ります。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const mc = r.step(30, 80, 5), al = r.pick([4, 5, 6, 8, 10]), mb = mc * al, V0 = r.pick([0, 230, 240, 250]), V9 = V0 + r.step(200, 420, 10), V19 = V0 + r.step(60, 150, 5), F = mc * (V9 - V0) + mb * (V19 - V0);
        return {
          q: [`Core flow $${mc}$ kg/s leaves at $${V9}$ m/s; bypass flow $${mb}$ kg/s leaves at $${V19}$ m/s; flight speed $${V0}$ m/s. Ignoring the fuel’s mass, what is the thrust? In kN.`, `コアの流れ $${mc}$ kg/s が $${V9}$ m/s で、バイパスの流れ $${mb}$ kg/s が $${V19}$ m/s で出ていきます。飛行速度は $${V0}$ m/s です。燃料の質量を無視すると、推力はいくらですか。kN で答えてください。`],
          a: { type: 'num', v: F / 1000, rel: 0.005, unit: ['kN', 'kN'] },
          hint: ['Add the two streams, each $\\dot m (V_{\\rm jet} - V_0)$.', '2 つの流れをそれぞれ $\\dot m (V_{\\rm jet} - V_0)$ として足します。'],
          sol: [[`Core: $${mc} \\times ${V9 - V0} = ${n((mc * (V9 - V0)) / 1000, 1)}$ kN.`, `コア：$${mc} \\times ${V9 - V0} = ${n((mc * (V9 - V0)) / 1000, 1)}$ kN です。`], [`Bypass: $${mb} \\times ${V19 - V0} = ${n((mb * (V19 - V0)) / 1000, 1)}$ kN.`, `バイパス：$${mb} \\times ${V19 - V0} = ${n((mb * (V19 - V0)) / 1000, 1)}$ kN です。`], [`Total $${n(F / 1000, 1)}$ kN, of which the bypass stream supplies ${n((100 * mb * (V19 - V0)) / F, 0)}%.`, `合計は $${n(F / 1000, 1)}$ kN で、そのうちバイパス流が ${n((100 * mb * (V19 - V0)) / F, 0)}% を担います。`]],
          set: { flight: V0 > 0 ? 1 : 0 },
        };
      }
      if (form === 1) {
        const pc = r.step(15, 45, 1), Tt2 = r.pick([288.15, 246.8]), Tt3 = Tt2 * Math.pow(pc, K / 0.9);
        return {
          q: [`Air enters a compressor at $${n(Tt2, 1)}$ K and is compressed $${pc}$ times with polytropic efficiency 0.90. Using $T_{t3}/T_{t2} = \\pi_c^{0.2857/0.9}$, what is the delivery temperature? In kelvin, to the nearest kelvin.`, `空気が $${n(Tt2, 1)}$ K で圧縮機に入り、ポリトロープ効率 0.90 で $${pc}$ 倍に圧縮されます。$T_{t3}/T_{t2} = \\pi_c^{0.2857/0.9}$ を使うと、出口の温度はいくらですか。K で、1 K の位まで答えてください。`],
          a: { type: 'num', v: Tt3, tol: 0.6, unit: ['K', 'K'] },
          hint: ['The exponent is $0.2857/0.9 = 0.3175$.', '指数は $0.2857/0.9 = 0.3175$ です。'],
          sol: [[`$${pc}^{0.3175} = ${n(Math.pow(pc, K / 0.9), 4)}$.`, `$${pc}^{0.3175} = ${n(Math.pow(pc, K / 0.9), 4)}$ です。`], [`$T_{t3} = ${n(Tt2, 1)} \\times ${n(Math.pow(pc, K / 0.9), 4)} = ${n(Tt3, 0)}$ K. The air is hot enough to glow dull red before any fuel is added.`, `$T_{t3} = ${n(Tt2, 1)} \\times ${n(Math.pow(pc, K / 0.9), 4)} = ${n(Tt3, 0)}$ K です。燃料を加える前から、空気は鈍く赤く光るほど熱くなっています。`]],
          set: { flight: Tt2 < 280 ? 1 : 0 },
        };
      }
      const F = r.step(20, 130, 5), mf = (F * 1000 * r.step(9, 19, 0.5)) / 1e6, ts = (mf / (F * 1000)) * 1e6;
      return {
        q: [`An engine burns $${n(mf, 3)}$ kg/s of fuel for $${F}$ kN of thrust. What is its thrust-specific fuel consumption? In mg per newton second, one decimal.`, `あるエンジンが、$${F}$ kN の推力のために毎秒 $${n(mf, 3)}$ kg の燃料を燃やします。推力あたりの燃料消費率はいくらですか。mg/(N s) で、小数第 1 位まで答えてください。`],
        a: { type: 'num', v: ts, tol: 0.06, unit: ['mg/(N s)', 'mg/(N s)'] },
        hint: ['Divide fuel flow by thrust, then convert kg to mg.', '燃料流量を推力で割り、kg を mg に直します。'],
        sol: [[`$${n(mf, 3)}/${F * 1000} = ${sig(mf / (F * 1000), 4)}$ kg/(N s).`, `$${n(mf, 3)}/${F * 1000} = ${sig(mf / (F * 1000), 4)}$ kg/(N s) です。`], [`That is $${n(ts, 1)}$ mg/(N s); a figure near 10 is typical on the ground and 15 to 18 at cruise, where each newton is worth more.`, `$${n(ts, 1)}$ mg/(N s) です。地上では 10 前後、巡航では 15 から 18 が典型的で、巡航では 1 ニュートンの価値がより大きくなります。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['A single jet leaves at speed $V_j$ from an engine flying at $V_0$. Write the propulsive efficiency in terms of $x = V_j/V_0$.', '速さ $V_0$ で飛ぶエンジンから、1 本のジェットが速さ $V_j$ で出ます。推進効率を $x = V_j/V_0$ で書いてください。'],
        a: { type: 'expr', v: '2/(1+x)', vars: ['x'], dom: { x: [1.05, 4] }, lhs: ['$\\eta_p =$', '$\\eta_p =$'] },
        hint: ['Useful power is $FV_0$; the engine supplies the gain in the air’s kinetic energy.', '有効な仕事率は $FV_0$ で、エンジンが供給するのは空気の運動エネルギーの増加です。'],
        sol: [['$FV_0 = \\dot m (V_j - V_0)V_0$ and the kinetic energy added per second is $\\tfrac12\\dot m (V_j^2 - V_0^2)$.', '$FV_0 = \\dot m (V_j - V_0)V_0$ で、毎秒加える運動エネルギーは $\\tfrac12\\dot m (V_j^2 - V_0^2)$ です。'], ['Their ratio is $2V_0/(V_j + V_0) = 2/(1 + x)$.', 'その比は $2V_0/(V_j + V_0) = 2/(1 + x)$ です。'], ['It approaches 1 only as the jet barely outruns the aircraft, which needs a very large mass flow: the reason for big fans.', 'これが 1 に近づくのは、ジェットが機体よりわずかに速いだけのときで、そのためには非常に大きな質量流量が必要です。大きなファンを使う理由です。']],
      };
      if (form === 1) {
        const V0 = r.pick([220, 230, 240, 250, 260]), eta = r.step(0.55, 0.9, 0.05), Vj = V0 * (2 / eta - 1);
        return {
          q: [`At $${V0}$ m/s, what jet speed gives a propulsive efficiency of $${n(eta, 2)}$? In m/s, to the nearest metre per second.`, `$${V0}$ m/s で飛ぶとき、推進効率が $${n(eta, 2)}$ になるジェットの速さはいくらですか。m/s で、1 m/s の位まで答えてください。`],
          a: { type: 'num', v: Vj, tol: 0.6, unit: ['m/s', 'm/s'] },
          hint: ['Invert $\\eta_p = 2/(1 + V_j/V_0)$.', '$\\eta_p = 2/(1 + V_j/V_0)$ を逆に解きます。'],
          sol: [[`$V_j/V_0 = 2/\\eta_p - 1 = ${n(2 / eta - 1, 4)}$.`, `$V_j/V_0 = 2/\\eta_p - 1 = ${n(2 / eta - 1, 4)}$ です。`], [`$V_j = ${n(Vj, 0)}$ m/s: only ${n(Vj - V0, 0)} m/s faster than the aircraft, so each kilogram of air gives little thrust and a great deal of air is needed.`, `$V_j = ${n(Vj, 0)}$ m/s です。機体より ${n(Vj - V0, 0)} m/s 速いだけなので、空気 1 kg あたりの推力は小さく、大量の空気が必要になります。`]],
          set: { flight: 1 },
        };
      }
      const ts = r.step(14, 22, 0.5), V0 = r.pick([230, 237, 245, 250]), eo = V0 / (ts * 1e-6 * HPR);
      return {
        q: [`At $${V0}$ m/s an engine uses $${n(ts, 1)}$ mg of fuel per newton second. With a heating value of 42.8 MJ/kg, what is its overall efficiency $FV_0/(\\dot m_f h)$? Three decimals.`, `$${V0}$ m/s で飛ぶエンジンが、1 ニュートン秒あたり $${n(ts, 1)}$ mg の燃料を使います。発熱量を 42.8 MJ/kg とすると、全体効率 $FV_0/(\\dot m_f h)$ はいくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: eo, tol: 0.0006 },
        hint: ['Per newton of thrust: power out is $V_0$ watts, fuel power is TSFC times the heating value.', '推力 1 ニュートンあたりで考えます。出力は $V_0$ ワット、燃料の仕事率は TSFC に発熱量を掛けたものです。'],
        sol: [[`Fuel power per newton: $${n(ts, 1)} \\times 10^{-6} \\times 42.8 \\times 10^{6} = ${n(ts * 42.8, 1)}$ W.`, `1 ニュートンあたりの燃料の仕事率は $${n(ts, 1)} \\times 10^{-6} \\times 42.8 \\times 10^{6} = ${n(ts * 42.8, 1)}$ W です。`], [`$\\eta_o = ${V0}/${n(ts * 42.8, 1)} = ${n(eo, 3)}$: about ${n(100 * eo, 0)}% of the fuel’s energy ends up pushing the aircraft.`, `$\\eta_o = ${V0}/${n(ts * 42.8, 1)} = ${n(eo, 3)}$ で、燃料のエネルギーの約 ${n(100 * eo, 0)}% が機体を押すのに使われます。`]],
        set: { flight: 1 },
      };
    },
  ];

  /* ---------------- brayton-cycle ---------------- */
  Q['brayton-cycle'] = [
    (r) => {
      const form = r.int(0, 1), pr = r.step(4, 50, 1);
      if (form === 0) {
        const eta = 1 - Math.pow(pr, -K);
        return {
          q: [`What is the efficiency of the ideal Brayton cycle at pressure ratio $${pr}$ ($\\gamma = 1.4$)? Three decimals.`, `圧力比 $${pr}$ の理想ブレイトンサイクルの効率はいくらですか（$\\gamma = 1.4$）。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: eta, tol: 0.0006 },
          hint: ['$\\eta = 1 - r^{-(\\gamma - 1)/\\gamma}$ with exponent $0.2857$.', '$\\eta = 1 - r^{-(\\gamma - 1)/\\gamma}$ で、指数は $0.2857$ です。'],
          sol: [[`$${pr}^{-0.2857} = ${n(Math.pow(pr, -K), 4)}$.`, `$${pr}^{-0.2857} = ${n(Math.pow(pr, -K), 4)}$ です。`], [`$\\eta = ${n(eta, 3)}$, whatever the turbine inlet temperature.`, `$\\eta = ${n(eta, 3)}$ で、タービン入口温度にはよりません。`]],
          set: { r: pr, eta: 1 },
        };
      }
      const T2 = T1 * Math.pow(pr, K);
      return {
        q: [`Air at 288.15 K is compressed ideally through a pressure ratio of $${pr}$. What is its temperature afterwards? In kelvin, to the nearest kelvin.`, `288.15 K の空気を、圧力比 $${pr}$ まで理想的に圧縮します。圧縮後の温度はいくらですか。K で、1 K の位まで答えてください。`],
        a: { type: 'num', v: T2, tol: 0.6, unit: ['K', 'K'] },
        hint: ['$T_2 = T_1 r^{0.2857}$.', '$T_2 = T_1 r^{0.2857}$ です。'],
        sol: [[`$${pr}^{0.2857} = ${n(Math.pow(pr, K), 4)}$.`, `$${pr}^{0.2857} = ${n(Math.pow(pr, K), 4)}$ です。`], [`$T_2 = 288.15 \\times ${n(Math.pow(pr, K), 4)} = ${n(T2, 0)}$ K.`, `$T_2 = 288.15 \\times ${n(Math.pow(pr, K), 4)} = ${n(T2, 0)}$ K です。`]],
        set: { r: pr, eta: 1 },
      };
    },
    (r) => {
      const form = r.int(0, 2), pr = r.step(8, 45, 1), eta = r.step(0.8, 0.95, 0.01), T3 = r.step(1300, 1800, 50);
      const T2 = T1 + (T1 * (Math.pow(pr, K) - 1)) / eta, T4 = T3 - eta * T3 * (1 - Math.pow(pr, -K)), wc = CP * (T2 - T1), wt = CP * (T3 - T4);
      if (form === 0) return {
        q: [`A compressor of isentropic efficiency $${n(eta, 2)}$ takes air from 288.15 K through pressure ratio $${pr}$. What is the actual delivery temperature? In kelvin, to the nearest kelvin.`, `断熱効率 $${n(eta, 2)}$ の圧縮機が、288.15 K の空気を圧力比 $${pr}$ まで圧縮します。実際の出口温度はいくらですか。K で、1 K の位まで答えてください。`],
        a: { type: 'num', v: T2, tol: 0.6, unit: ['K', 'K'] },
        hint: ['Find the ideal rise, then divide it by the efficiency.', '理想の温度上昇を求め、それを効率で割ります。'],
        sol: [[`Ideal: $288.15 \\times (${pr}^{0.2857} - 1) = ${n(T1 * (Math.pow(pr, K) - 1), 1)}$ K.`, `理想では $288.15 \\times (${pr}^{0.2857} - 1) = ${n(T1 * (Math.pow(pr, K) - 1), 1)}$ K です。`], [`Actual rise $= ${n(T1 * (Math.pow(pr, K) - 1), 1)}/${n(eta, 2)} = ${n(T2 - T1, 1)}$ K, so $T_2 = ${n(T2, 0)}$ K.`, `実際の上昇は $${n(T1 * (Math.pow(pr, K) - 1), 1)}/${n(eta, 2)} = ${n(T2 - T1, 1)}$ K で、$T_2 = ${n(T2, 0)}$ K です。`]],
        set: { r: pr, eta, T3 },
      };
      if (form === 1) return {
        q: [`In a cycle $T_1 = 288$ K, $T_2 = ${n(T2, 0)}$ K, $T_3 = ${T3}$ K, $T_4 = ${n(T4, 0)}$ K. With $c_p = 1.0045$ kJ/kg K, what is the net work? In kJ/kg, to the nearest kJ/kg.`, `あるサイクルで $T_1 = 288$ K、$T_2 = ${n(T2, 0)}$ K、$T_3 = ${T3}$ K、$T_4 = ${n(T4, 0)}$ K です。$c_p = 1.0045$ kJ/kg K とすると、正味の仕事はいくらですか。kJ/kg で、1 kJ/kg の位まで答えてください。`],
        a: { type: 'num', v: (CP * ((T3 - Math.round(T4)) - (Math.round(T2) - 288))) / 1000, tol: 0.6, unit: ['kJ/kg', 'kJ/kg'] },
        hint: ['Turbine work minus compressor work.', 'タービンの仕事から圧縮機の仕事を引きます。'],
        sol: [[`Turbine: $1.0045 \\times (${T3} - ${n(T4, 0)}) = ${n((CP * (T3 - Math.round(T4))) / 1000, 1)}$ kJ/kg.`, `タービン：$1.0045 \\times (${T3} - ${n(T4, 0)}) = ${n((CP * (T3 - Math.round(T4))) / 1000, 1)}$ kJ/kg です。`], [`Compressor: $1.0045 \\times (${n(T2, 0)} - 288) = ${n((CP * (Math.round(T2) - 288)) / 1000, 1)}$ kJ/kg.`, `圧縮機：$1.0045 \\times (${n(T2, 0)} - 288) = ${n((CP * (Math.round(T2) - 288)) / 1000, 1)}$ kJ/kg です。`], [`Net: $${n((CP * ((T3 - Math.round(T4)) - (Math.round(T2) - 288))) / 1000, 0)}$ kJ/kg, the difference of two much larger numbers.`, `正味は $${n((CP * ((T3 - Math.round(T4)) - (Math.round(T2) - 288))) / 1000, 0)}$ kJ/kg で、ずっと大きな 2 つの数の差です。`]],
        set: { r: pr, eta, T3 },
      };
      return {
        q: [`A turbine produces $${n(wt / 1000, 0)}$ kJ/kg and the compressor on its shaft absorbs $${n(wc / 1000, 0)}$ kJ/kg. What is the back-work ratio? Three decimals.`, `タービンが $${n(wt / 1000, 0)}$ kJ/kg を生み、同じ軸の圧縮機が $${n(wc / 1000, 0)}$ kJ/kg を使います。逆仕事比はいくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: Math.round(wc / 1000) / Math.round(wt / 1000), tol: 0.0006 },
        hint: ['Compressor work divided by turbine work.', '圧縮機の仕事をタービンの仕事で割ります。'],
        sol: [[`$${n(wc / 1000, 0)}/${n(wt / 1000, 0)} = ${n(Math.round(wc / 1000) / Math.round(wt / 1000), 3)}$.`, `$${n(wc / 1000, 0)}/${n(wt / 1000, 0)} = ${n(Math.round(wc / 1000) / Math.round(wt / 1000), 3)}$ です。`], ['A steam plant’s pump takes about one percent of its turbine’s output; a gas turbine’s compressor takes half or more, because compressing a gas is far more work than pumping a liquid.', '蒸気プラントのポンプはタービン出力の約 1% しか使いませんが、ガスタービンの圧縮機は半分以上を使います。気体の圧縮は、液体の加圧よりはるかに大きな仕事を要するからです。']],
        set: { r: pr, eta, T3 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['Write the efficiency of the ideal Brayton cycle as a function of the pressure ratio $r$ for $\\gamma = 1.4$.', '$\\gamma = 1.4$ の理想ブレイトンサイクルの効率を、圧力比 $r$ の関数として書いてください。'],
        a: { type: 'expr', v: '1-r^(-2/7)', vars: ['r'], dom: { r: [2, 50] }, lhs: ['$\\eta(r) =$', '$\\eta(r) =$'] },
        hint: ['$(\\gamma - 1)/\\gamma = 0.4/1.4 = 2/7$.', '$(\\gamma - 1)/\\gamma = 0.4/1.4 = 2/7$ です。'],
        sol: [['Heat in is $c_p(T_3 - T_2)$ and heat out is $c_p(T_4 - T_1)$, with $T_2/T_1 = T_3/T_4 = r^{2/7}$.', '加える熱は $c_p(T_3 - T_2)$、捨てる熱は $c_p(T_4 - T_1)$ で、$T_2/T_1 = T_3/T_4 = r^{2/7}$ です。'], ['So $\\eta = 1 - (T_4 - T_1)/(T_3 - T_2) = 1 - T_1/T_2 = 1 - r^{-2/7}$.', 'したがって $\\eta = 1 - (T_4 - T_1)/(T_3 - T_2) = 1 - T_1/T_2 = 1 - r^{-2/7}$ です。']],
      };
      if (form === 1) {
        const eta = r.step(0.35, 0.68, 0.01), pr = Math.pow(1 - eta, -3.5);
        return {
          q: [`What pressure ratio does an ideal Brayton cycle ($\\gamma = 1.4$) need for an efficiency of $${n(eta, 2)}$? One decimal.`, `理想ブレイトンサイクル（$\\gamma = 1.4$）で効率 $${n(eta, 2)}$ を得るには、圧力比はいくら必要ですか。小数第 1 位まで答えてください。`],
          a: { type: 'num', v: pr, rel: 0.004 },
          hint: ['Solve $1 - r^{-2/7} = \\eta$.', '$1 - r^{-2/7} = \\eta$ を解きます。'],
          sol: [[`$r^{-2/7} = ${n(1 - eta, 2)}$, so $r = ${n(1 - eta, 2)}^{-3.5}$.`, `$r^{-2/7} = ${n(1 - eta, 2)}$ なので、$r = ${n(1 - eta, 2)}^{-3.5}$ です。`], [`$r = ${n(pr, 1)}$. Each further point of efficiency costs a larger step in pressure ratio than the last.`, `$r = ${n(pr, 1)}$ です。効率を 1 ポイント上げるごとに、必要な圧力比の増分は大きくなっていきます。`]],
          ...(pr <= 60 ? { set: { r: Math.round(pr * 2) / 2, eta: 1 } } : {}),
        };
      }
      const T3 = r.step(1100, 1900, 50), ro = Math.pow(T3 / T1, 1.75);
      return {
        q: [`For an ideal cycle between 288.15 K and $${T3}$ K, the net work is greatest when $T_2 = T_4$. What pressure ratio is that? One decimal.`, `288.15 K と $${T3}$ K の間で動く理想サイクルでは、$T_2 = T_4$ のとき正味の仕事が最大になります。そのときの圧力比はいくらですか。小数第 1 位まで答えてください。`],
        a: { type: 'num', v: ro, rel: 0.004 },
        hint: ['$T_2 = T_1 r^{2/7}$ and $T_4 = T_3 r^{-2/7}$; set them equal.', '$T_2 = T_1 r^{2/7}$、$T_4 = T_3 r^{-2/7}$ として、等しいと置きます。'],
        sol: [[`$r^{4/7} = T_3/T_1 = ${n(T3 / T1, 4)}$.`, `$r^{4/7} = T_3/T_1 = ${n(T3 / T1, 4)}$ です。`], [`$r = ${n(T3 / T1, 4)}^{7/4} = ${n(ro, 1)}$, with $T_2 = T_4 = \\sqrt{T_1T_3} = ${n(Math.sqrt(T1 * T3), 0)}$ K.`, `$r = ${n(T3 / T1, 4)}^{7/4} = ${n(ro, 1)}$ で、$T_2 = T_4 = \\sqrt{T_1T_3} = ${n(Math.sqrt(T1 * T3), 0)}$ K です。`], ['Engines run above this ratio because fuel burn, not size, is what they are designed for.', 'エンジンはこれより高い圧力比で動きます。設計で重視するのは大きさではなく燃料消費だからです。']],
        ...(ro <= 60 ? { set: { r: Math.round(ro * 2) / 2, T3, eta: 1 } } : {}),
      };
    },
  ];

  /* ---------------- velocity-triangles ---------------- */
  Q['velocity-triangles'] = [
    (r) => {
      const form = r.int(0, 1), U = r.step(200, 450, 10);
      if (form === 0) {
        const d = r.step(40, 160, 5), w = (U * d) / 1000;
        return {
          q: [`A rotor moving at $${U}$ m/s increases the air’s swirl velocity by $${d}$ m/s. How much work does it do on each kilogram? In kJ/kg, one decimal.`, `$${U}$ m/s で動く動翼が、空気の旋回速度を $${d}$ m/s 増やします。空気 1 kg あたりにする仕事はいくらですか。kJ/kg で、小数第 1 位まで答えてください。`],
          a: { type: 'num', v: w, tol: 0.06, unit: ['kJ/kg', 'kJ/kg'] },
          hint: ['Euler: $\\Delta h_0 = U\\,\\Delta c_\\theta$.', 'オイラーの式 $\\Delta h_0 = U\\,\\Delta c_\\theta$ を使います。'],
          sol: [[`$${U} \\times ${d} = ${U * d}$ J/kg.`, `$${U} \\times ${d} = ${U * d}$ J/kg です。`], [`$\\Delta h_0 = ${n(w, 1)}$ kJ/kg, a temperature rise of ${n((U * d) / CP, 1)} K.`, `$\\Delta h_0 = ${n(w, 1)}$ kJ/kg で、温度上昇は ${n((U * d) / CP, 1)} K です。`]],
        };
      }
      const cx = r.step(100, 250, 10);
      return {
        q: [`What is the flow coefficient of a stage with axial velocity $${cx}$ m/s and blade speed $${U}$ m/s? Three decimals.`, `軸方向の速さ $${cx}$ m/s、翼の速さ $${U}$ m/s の段の流量係数はいくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: cx / U, tol: 0.0006 },
        hint: ['$\\phi = c_x/U$.', '$\\phi = c_x/U$ です。'],
        sol: [[`$\\phi = ${cx}/${U} = ${n(cx / U, 3)}$.`, `$\\phi = ${cx}/${U} = ${n(cx / U, 3)}$ です。`], ['It sets the shape of the triangles: a low value means flat triangles and blades set nearly across the flow.', 'これが三角形の形を決めます。値が小さいと三角形は平たくなり、翼は流れをほぼ横切る向きになります。']],
        set: { U: Math.round(U / 5) * 5, cx: Math.round(cx / 5) * 5 },
      };
    },
    (r) => {
      const form = r.int(0, 2), U = r.step(220, 420, 10), cx = r.step(120, 220, 10), a1 = r.int(0, 30), ct1 = cx * Math.tan(a1 * DEG), b1 = Math.atan2(U - ct1, cx) / DEG;
      if (form === 0) return {
        q: [`Blade speed $${U}$ m/s, axial velocity $${cx}$ m/s, inlet swirl $\\alpha_1 = ${a1}^\\circ$. At what angle $\\beta_1$ from the axis does the rotor see the air arrive? In degrees, one decimal.`, `翼の速さ $${U}$ m/s、軸方向の速さ $${cx}$ m/s、入口の旋回 $\\alpha_1 = ${a1}^\\circ$ です。動翼から見ると、空気は軸から何度の角 $\\beta_1$ で入ってきますか。度で、小数第 1 位まで答えてください。`],
        a: { type: 'num', v: b1, tol: 0.06, unit: ['°', '°'] },
        hint: ['$\\tan\\beta_1 = (U - c_x\\tan\\alpha_1)/c_x$.', '$\\tan\\beta_1 = (U - c_x\\tan\\alpha_1)/c_x$ です。'],
        sol: [[`$c_{\\theta1} = ${cx}\\tan${a1}^\\circ = ${n(ct1, 1)}$ m/s, so the relative swirl is $${U} - ${n(ct1, 1)} = ${n(U - ct1, 1)}$ m/s.`, `$c_{\\theta1} = ${cx}\\tan${a1}^\\circ = ${n(ct1, 1)}$ m/s なので、相対的な旋回は $${U} - ${n(ct1, 1)} = ${n(U - ct1, 1)}$ m/s です。`], [`$\\beta_1 = \\arctan(${n(U - ct1, 1)}/${cx}) = ${n(b1, 1)}^\\circ$: the blade’s leading edge must point that way.`, `$\\beta_1 = \\arctan(${n(U - ct1, 1)}/${cx}) = ${n(b1, 1)}^\\circ$ で、翼の前縁はその向きを向いていなければなりません。`]],
        set: { U: Math.round(U / 5) * 5, cx: Math.round(cx / 5) * 5, a1 },
      };
      if (form === 1) {
        const dT = r.step(15, 45, 1), T01 = r.pick([288, 350, 450, 600]), pr = Math.pow(1 + (0.9 * dT) / T01, 3.5);
        return {
          q: [`A stage raises the total temperature by $${dT}$ K from $${T01}$ K with efficiency 0.90. What is its pressure ratio $(1 + 0.9\\,\\Delta T_0/T_{01})^{3.5}$? Three decimals.`, `ある段が、効率 0.90 で全温を $${T01}$ K から $${dT}$ K 上げます。圧力比 $(1 + 0.9\\,\\Delta T_0/T_{01})^{3.5}$ はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: pr, tol: 0.0006 },
          hint: ['Work out the bracket first.', 'まず括弧の中を計算します。'],
          sol: [[`$1 + 0.9 \\times ${dT}/${T01} = ${n(1 + (0.9 * dT) / T01, 4)}$.`, `$1 + 0.9 \\times ${dT}/${T01} = ${n(1 + (0.9 * dT) / T01, 4)}$ です。`], [`Raised to 3.5: $${n(pr, 3)}$. The same temperature rise buys less pressure ratio in the hot rear stages than in the cool front ones.`, `3.5 乗して $${n(pr, 3)}$ です。同じ温度上昇でも、熱い後段では冷たい前段より圧力比が小さくなります。`]],
        };
      }
      const be1 = r.int(45, 65), be2 = be1 - r.int(8, 30), dh = Math.cos(be1 * DEG) / Math.cos(be2 * DEG);
      return {
        q: [`A rotor turns the relative flow from $\\beta_1 = ${be1}^\\circ$ to $\\beta_2 = ${be2}^\\circ$ at constant axial velocity. What is the de Haller number $w_2/w_1$? Three decimals.`, `動翼が、軸方向の速さを変えずに、相対流を $\\beta_1 = ${be1}^\\circ$ から $\\beta_2 = ${be2}^\\circ$ へ曲げます。デ・ハラー数 $w_2/w_1$ はいくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: dh, tol: 0.0006 },
        hint: ['$w = c_x/\\cos\\beta$ at each station.', '各位置で $w = c_x/\\cos\\beta$ です。'],
        sol: [[`$w_2/w_1 = \\cos\\beta_1/\\cos\\beta_2 = ${n(Math.cos(be1 * DEG), 4)}/${n(Math.cos(be2 * DEG), 4)}$.`, `$w_2/w_1 = \\cos\\beta_1/\\cos\\beta_2 = ${n(Math.cos(be1 * DEG), 4)}/${n(Math.cos(be2 * DEG), 4)}$ です。`], [`$= ${n(dh, 3)}$, ${dh < 0.72 ? 'below 0.72: too much diffusion, and the flow is likely to separate' : 'above 0.72: an acceptable amount of diffusion'}.`, `$= ${n(dh, 3)}$ で、${dh < 0.72 ? '0.72 を下回ります。減速が大きすぎ、流れがはがれるおそれがあります' : '0.72 を上回ります。許容できる減速です'}。`]],
        set: { b2: be2 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['Write the work per kilogram done by a rotor with blade speed $U$ and axial velocity $c$, when $p = \\tan\\beta_1$ and $q = \\tan\\beta_2$.', '翼の速さ $U$、軸方向の速さ $c$ の動翼が 1 kg あたりにする仕事を、$p = \\tan\\beta_1$、$q = \\tan\\beta_2$ として書いてください。'],
        a: { type: 'expr', v: 'U*c*(p-q)', vars: ['U', 'c', 'p', 'q'], dom: { U: [1, 3], c: [0.5, 2], p: [1, 2], q: [0.2, 0.9] }, lhs: ['$\\Delta h_0 =$', '$\\Delta h_0 =$'] },
        hint: ['$c_\\theta = U - c\\tan\\beta$ at each station; subtract.', '各位置で $c_\\theta = U - c\\tan\\beta$ です。差をとります。'],
        sol: [['$c_{\\theta1} = U - cp$ and $c_{\\theta2} = U - cq$.', '$c_{\\theta1} = U - cp$、$c_{\\theta2} = U - cq$ です。'], ['$\\Delta h_0 = U(c_{\\theta2} - c_{\\theta1}) = Uc(p - q)$.', '$\\Delta h_0 = U(c_{\\theta2} - c_{\\theta1}) = Uc(p - q)$ です。'], ['The work depends on how far the rotor turns the relative flow, and that turning is what the de Haller limit restricts.', '仕事は動翼が相対流をどれだけ曲げるかで決まり、その曲げを制限するのがデ・ハラーの限界です。']],
      };
      if (form === 1) {
        const be1 = r.int(46, 68), b2 = Math.acos(Math.cos(be1 * DEG) / 0.72) / DEG;
        return {
          q: [`The relative flow enters a rotor at $\\beta_1 = ${be1}^\\circ$. What is the smallest outlet angle $\\beta_2$ that keeps the de Haller number at 0.72 or above? In degrees, one decimal.`, `相対流が $\\beta_1 = ${be1}^\\circ$ で動翼に入ります。デ・ハラー数を 0.72 以上に保てる最小の出口角 $\\beta_2$ はいくらですか。度で、小数第 1 位まで答えてください。`],
          a: { type: 'num', v: b2, tol: 0.06, unit: ['°', '°'] },
          hint: ['Solve $\\cos\\beta_1/\\cos\\beta_2 = 0.72$.', '$\\cos\\beta_1/\\cos\\beta_2 = 0.72$ を解きます。'],
          sol: [[`$\\cos\\beta_2 = \\cos${be1}^\\circ/0.72 = ${n(Math.cos(be1 * DEG) / 0.72, 4)}$.`, `$\\cos\\beta_2 = \\cos${be1}^\\circ/0.72 = ${n(Math.cos(be1 * DEG) / 0.72, 4)}$ です。`], [`$\\beta_2 = ${n(b2, 1)}^\\circ$, a turning of only ${n(be1 - b2, 1)}°.`, `$\\beta_2 = ${n(b2, 1)}^\\circ$ で、曲げられるのは ${n(be1 - b2, 1)}° だけです。`]],
          set: { b2: Math.round(b2) },
        };
      }
      const opr = r.pick([10, 15, 20, 25, 30, 35, 40, 45, 50]), ps = r.step(1.2, 1.4, 0.02), N = Math.ceil(Math.log(opr) / Math.log(ps) - 1e-9);
      return {
        q: [`If every stage gave a pressure ratio of $${n(ps, 2)}$, how many stages would an overall pressure ratio of $${opr}$ need?`, `すべての段の圧力比が $${n(ps, 2)}$ だとすると、全体の圧力比 $${opr}$ には何段必要ですか。`],
        a: { type: 'int', v: N },
        hint: ['Pressure ratios multiply, so take logarithms and round up.', '圧力比は掛け算になるので、対数をとって切り上げます。'],
        sol: [[`$\\ln ${opr}/\\ln ${n(ps, 2)} = ${n(Math.log(opr) / Math.log(ps), 2)}$.`, `$\\ln ${opr}/\\ln ${n(ps, 2)} = ${n(Math.log(opr) / Math.log(ps), 2)}$ です。`], [`$${N}$ stages. Real engines split them between two or three spools so that each can turn at its own best speed.`, `$${N}$ 段です。実際のエンジンは、それぞれが最適な速さで回れるように、段を 2 本か 3 本の軸に分けています。`]],
      };
    },
  ];
})();
