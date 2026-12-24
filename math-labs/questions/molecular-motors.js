'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const FAR = 96.485, QE = 0.1602177, RT = 8.314463e-3 * 310.15, SIZES = [8, 10, 14, 15];
  const NAMES = [['cattle', 'ウシ'], ['yeast', '酵母'], ['spinach chloroplasts', 'ホウレンソウの葉緑体'], ['a cyanobacterium', 'シアノバクテリア']];

  /* ---------------- ATP synthase ---------------- */
  Q['mm-atp-synthase'] = [
    (r) => {
      const i = r.int(0, 3), c = SIZES[i];
      if (r.int(0, 1) === 0) {
        const N = r.step(30, 900, 30), H = (N * c) / 3;
        return { q: [`The ATP synthase of ${NAMES[i][0]} has a ring of $${c}$ subunits. How many protons cross the membrane while it makes $${N}$ ATP?`, `${NAMES[i][1]}の ATP 合成酵素の環には $${c}$ 個のサブユニットがあります。ATP を $${N}$ 個作る間に、何個のプロトンが膜を渡りますか。`],
          a: { type: 'num', v: H, tol: 0.5 }, hint: ['Three ATP a turn, one proton for each subunit a turn.', '1 回転で ATP は 3 個、プロトンはサブユニット 1 個につき 1 個です。'],
          sol: [[`$${N}$ ATP take $${N}/3 = ${N / 3}$ turns.`, `ATP $${N}$ 個には $${N}/3 = ${N / 3}$ 回転が必要です。`], [`Each turn carries $${c}$ protons, so $${N / 3} \\times ${c} = ${n(H, 0)}$ protons cross.`, `1 回転で $${c}$ 個のプロトンが運ばれるので、$${N / 3} \\times ${c} = ${n(H, 0)}$ 個です。`]], set: { c: i } };
      }
      const f = r.pick([60, 80, 100, 120, 130, 150]);
      return { q: [`A synthase with a ring of $${c}$ subunits turns $${f}$ times a second. How many ATP does it make in one second?`, `環のサブユニットが $${c}$ 個の合成酵素が、1 秒に $${f}$ 回転します。1 秒に ATP を何個作りますか。`],
        a: { type: 'int', v: 3 * f }, hint: ['The number of ATP in a turn does not depend on the ring.', '1 回転で作られる ATP の数は、環の大きさによりません。'],
        sol: [['There are three catalytic subunits, and each makes one ATP a turn.', '触媒サブユニットは 3 つで、それぞれ 1 回転に ATP を 1 個作ります。'], [`$3 \\times ${f} = ${3 * f}$ ATP a second. The ring size decides only how many protons that costs: here $${c * f}$.`, `1 秒に $3 \\times ${f} = ${3 * f}$ 個です。環の大きさが決めるのは必要なプロトンの数だけで、ここでは $${c * f}$ 個です。`]], set: { c: i } };
    },
    (r) => {
      const i = r.int(0, 3), c = SIZES[i], form = r.int(0, 2), dp = r.step(100, 220, 5);
      if (form === 0) {
        const W = (c * FAR * dp) / 1000;
        return { q: [`How much free energy do the protons bring in one turn of a ring with $${c}$ subunits at $\\Delta p = ${dp}$ mV? In kJ/mol, one decimal.`, `サブユニット $${c}$ 個の環が $\\Delta p = ${dp}$ mV で 1 回転するとき、プロトンが渡す自由エネルギーはいくらですか。kJ/mol で、小数第 1 位まで答えてください。`],
          a: { type: 'num', v: W, tol: 0.15, unit: ['kJ/mol', 'kJ/mol'] }, hint: ['One mole of protons falling through 1 volt gives 96.485 kJ.', '1 mol のプロトンが 1 V を下ると 96.485 kJ です。'],
          sol: [[`$c\\,F\\,\\Delta p = ${c} \\times 96.485 \\times ${n(dp / 1000, 3)}$.`, `$c\\,F\\,\\Delta p = ${c} \\times 96.485 \\times ${n(dp / 1000, 3)}$ です。`], [`$= ${n(W, 1)}$ kJ/mol, to be compared with the cost of three ATP.`, `$= ${n(W, 1)}$ kJ/mol です。これを ATP 3 個のコストと比べます。`]], set: { c: i, dp } };
      }
      if (form === 1) {
        const tq = (c * QE * dp) / (2 * Math.PI);
        return { q: [`What torque can the protons produce on a ring with $${c}$ subunits at $\\Delta p = ${dp}$ mV? In pN nm, one decimal. ($e = 0.1602$ pN nm per mV.)`, `$\\Delta p = ${dp}$ mV のとき、サブユニット $${c}$ 個の環にプロトンが与えられるトルクはいくらですか。pN nm で、小数第 1 位まで答えてください（$e = 0.1602$ pN nm/mV）。`],
          a: { type: 'num', v: tq, tol: 0.15, unit: ['pN nm', 'pN nm'] }, hint: ['Work in a full turn is torque times $2\\pi$.', '1 回転の仕事は、トルクに $2\\pi$ を掛けたものです。'],
          sol: [[`The energy of one turn is $${c} \\times 0.1602 \\times ${dp} = ${n(c * QE * dp, 1)}$ pN nm.`, `1 回転のエネルギーは $${c} \\times 0.1602 \\times ${dp} = ${n(c * QE * dp, 1)}$ pN nm です。`], [`Dividing by $2\\pi$ gives $\\tau = ${n(tq, 1)}$ pN nm. Single-molecule experiments find about $40$.`, `$2\\pi$ で割ると $\\tau = ${n(tq, 1)}$ pN nm です。1 分子の実験では約 $40$ です。`]], set: { c: i, dp } };
      }
      const lr = r.step(-1, 2.5, 0.5), rat = Math.pow(10, lr), g = 30.5 + RT * Math.log(rat / 0.005);
      return { q: [`At 37 °C, $[\\mathrm{ATP}]/[\\mathrm{ADP}] = ${sig(rat, 3)}$ and $[\\mathrm{P_i}] = 5$ mM. Taking $\\Delta G^{\\circ\\prime} = 30.5$ kJ/mol and $RT = 2.579$ kJ/mol, what does one ATP cost? In kJ/mol, one decimal.`, `37 °C で $[\\mathrm{ATP}]/[\\mathrm{ADP}] = ${sig(rat, 3)}$、$[\\mathrm{P_i}] = 5$ mM です。$\\Delta G^{\\circ\\prime} = 30.5$ kJ/mol、$RT = 2.579$ kJ/mol とすると、ATP 1 個のコストはいくらですか。kJ/mol で、小数第 1 位まで答えてください。`],
        a: { type: 'num', v: g, tol: 0.15, unit: ['kJ/mol', 'kJ/mol'] }, hint: ['Put concentrations in mol/L: 5 mM is 0.005.', '濃度は mol/L で入れます。5 mM は 0.005 です。'],
        sol: [[`The logarithm is $\\ln(${sig(rat, 3)}/0.005) = ${n(Math.log(rat / 0.005), 2)}$.`, `対数は $\\ln(${sig(rat, 3)}/0.005) = ${n(Math.log(rat / 0.005), 2)}$ です。`], [`$\\Delta G_p = 30.5 + 2.579 \\times ${n(Math.log(rat / 0.005), 2)} = ${n(g, 1)}$ kJ/mol. The fuller the cell is of ATP, the dearer the next one.`, `$\\Delta G_p = 30.5 + 2.579 \\times ${n(Math.log(rat / 0.005), 2)} = ${n(g, 1)}$ kJ/mol です。細胞に ATP が多いほど、次の 1 個は高くつきます。`]], set: { lr } };
    },
    (r) => {
      const form = r.int(0, 2), i = r.int(0, 3), c = SIZES[i];
      if (form === 0) {
        const g = r.step(42, 58, 1), v = (3 * g * 1000) / (c * FAR);
        return { q: [`One ATP costs $${g}$ kJ/mol. What is the smallest proton-motive force at which a ring of $${c}$ subunits can make it? In mV, to the nearest millivolt.`, `ATP 1 個のコストが $${g}$ kJ/mol です。サブユニット $${c}$ 個の環が ATP を作れる最小のプロトン駆動力はいくらですか。mV で、1 mV の位まで答えてください。`],
          a: { type: 'num', v, tol: 0.8, unit: ['mV', 'mV'] }, hint: ['At the balance point $c\\,F\\,\\Delta p = 3\\,\\Delta G_p$.', 'つり合いでは $c\\,F\\,\\Delta p = 3\\,\\Delta G_p$ です。'],
          sol: [[`$\\Delta p = 3 \\times ${g}/(${c} \\times 96.485)$ volts.`, `$\\Delta p = 3 \\times ${g}/(${c} \\times 96.485)$ V です。`], [`$= ${n(v, 0)}$ mV. Below it the same enzyme splits ATP and pumps protons instead.`, `$= ${n(v, 0)}$ mV です。これより低いと、同じ酵素が ATP を分解してプロトンをくみ出します。`]], set: { c: i, dp: Math.min(250, Math.max(0, Math.round(v / 5) * 5)) } };
      }
      if (form === 1) return { q: ['Two rings have $a$ and $b$ subunits and work against the same ATP cost. Write the ratio of their balance voltages, $\\Delta p_a/\\Delta p_b$.', 'サブユニットが $a$ 個の環と $b$ 個の環が、同じ ATP のコストに逆らって働きます。つり合う電圧の比 $\\Delta p_a/\\Delta p_b$ を書いてください。'],
        a: { type: 'expr', v: 'b/a', vars: ['a', 'b'], dom: { a: [8, 15], b: [8, 15] }, lhs: ['$\\Delta p_a/\\Delta p_b =$', '$\\Delta p_a/\\Delta p_b =$'] }, hint: ['Both satisfy $c\\,F\\,\\Delta p = 3\\,\\Delta G_p$ with the same right side.', 'どちらも $c\\,F\\,\\Delta p = 3\\,\\Delta G_p$ を、同じ右辺で満たします。'],
        sol: [['$a\\,\\Delta p_a = b\\,\\Delta p_b$, since both equal $3\\,\\Delta G_p/F$.', 'どちらも $3\\,\\Delta G_p/F$ に等しいので、$a\\,\\Delta p_a = b\\,\\Delta p_b$ です。'], ['So $\\Delta p_a/\\Delta p_b = b/a$. A large ring is a low gear: more protons, less voltage.', 'したがって $\\Delta p_a/\\Delta p_b = b/a$ です。大きな環は低いギアで、プロトンは多く、電圧は低くてすみます。']] };
      const dp = r.pick([150, 170, 190, 210]), lr = r.pick([0, 1, 2]), g = 30.5 + RT * Math.log(Math.pow(10, lr) / 0.005), net = (c * FAR * dp) / 1000 - 3 * g;
      return { q: [`A ring of $${c}$ subunits sees $\\Delta p = ${dp}$ mV, and one ATP costs $${n(g, 1)}$ kJ/mol. What does the enzyme do?`, `サブユニット $${c}$ 個の環に $\\Delta p = ${dp}$ mV がかかり、ATP 1 個のコストは $${n(g, 1)}$ kJ/mol です。酵素は何をしますか。`],
        a: { type: 'choice', fixed: true, opts: [['It turns forward and makes ATP', '前へ回って ATP を作る'], ['It turns backward, splitting ATP and pumping protons', '逆に回り、ATP を分解してプロトンをくみ出す'], ['It stands still, because the numbers do not match', '数が合わないので止まっている']], v: net > 0 ? 0 : 1 }, hint: ['Compare one turn of protons with three ATP.', 'プロトン 1 回転分と ATP 3 個を比べます。'],
        sol: [[`One turn of protons brings $${c} \\times 96.485 \\times ${dp / 1000} = ${n((c * FAR * dp) / 1000, 1)}$ kJ/mol; three ATP cost $${n(3 * g, 1)}$.`, `プロトン 1 回転分は $${c} \\times 96.485 \\times ${dp / 1000} = ${n((c * FAR * dp) / 1000, 1)}$ kJ/mol、ATP 3 個は $${n(3 * g, 1)}$ kJ/mol です。`], [net > 0 ? `The protons bring $${n(net, 1)}$ kJ/mol more, so the rotor runs forward.` : `The ATP is worth $${n(-net, 1)}$ kJ/mol more, so the rotor runs backward.`, net > 0 ? `プロトンの方が $${n(net, 1)}$ kJ/mol 多いので、回転子は前へ回ります。` : `ATP の方が $${n(-net, 1)}$ kJ/mol 多いので、回転子は逆に回ります。`]], set: { c: i, dp, lr } };
    },
  ];

  /* ---------------- ratchet ---------------- */
  const pr = (x, T1) => Math.exp((-900 * (1 + x)) / T1);
  Q['mm-ratchet'] = [
    (r) => {
      if (r.int(0, 1) === 0) {
        const T = r.step(200, 600, 50), v = Math.exp(-900 / T);
        return { q: [`Lifting the pawl takes $\\varepsilon = 3k_B \\times 300$ K. What is the chance $e^{-\\varepsilon/k_BT}$ that a try succeeds at $T = ${T}$ K? Three decimals.`, `爪を持ち上げるには $\\varepsilon = 3k_B \\times 300$ K が必要です。$T = ${T}$ K で 1 回の試行が成功する確率 $e^{-\\varepsilon/k_BT}$ はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.0011 }, hint: ['The exponent is $-900/T$.', '指数は $-900/T$ です。'], sol: [[`$\\varepsilon/k_BT = 900/${T} = ${n(900 / T, 3)}$.`, `$\\varepsilon/k_BT = 900/${T} = ${n(900 / T, 3)}$ です。`], [`$e^{-${n(900 / T, 3)}} = ${n(v, 3)}$. Large kicks are rare, and rarer when it is cold.`, `$e^{-${n(900 / T, 3)}} = ${n(v, 3)}$ です。大きな衝突はまれで、冷たいほどさらにまれです。`]], set: { T2: T } };
      }
      const k = r.int(0, 2), T1 = r.step(250, 450, 50), T2 = k === 0 ? T1 : k === 1 ? T1 + 100 : T1 - 100;
      return { q: [`The vanes are at $${T1}$ K and the pawl at $${T2}$ K, with no load. Which way does the wheel drift on average?`, `羽根は $${T1}$ K、爪は $${T2}$ K で、荷重はありません。歯車は平均としてどちらへ進みますか。`],
        a: { type: 'choice', fixed: true, opts: [['Forward', '前へ'], ['Backward', '後ろへ'], ['Neither way', 'どちらへも進まない']], v: k === 0 ? 2 : k === 1 ? 1 : 0 }, hint: ['Compare the temperature that drives clicks with the one that drives slips.', '前進を起こす温度と、後退を起こす温度を比べます。'],
        sol: [['Clicks forward come at a rate set by the vanes, slips back at a rate set by the pawl.', '前進の頻度は羽根の温度で、後退の頻度は爪の温度で決まります。'], [k === 0 ? 'The temperatures are equal, so the two rates are equal and there is no drift.' : k === 1 ? 'The pawl is hotter, so slips win and the wheel runs backward, against its teeth.' : 'The vanes are hotter, so clicks win and the wheel runs forward.', k === 0 ? '温度が等しいので 2 つの頻度も等しく、平均の動きはありません。' : k === 1 ? '爪の方が熱いので後退が勝ち、歯車は歯の形に逆らって後ろへ回ります。' : '羽根の方が熱いので前進が勝ち、歯車は前へ回ります。']], set: { T1, T2, load: 0 } };
    },
    (r) => {
      const form = r.int(0, 2), T2 = r.pick([200, 250, 300]), T1 = T2 + r.pick([100, 150, 200]);
      if (form === 0) {
        const x = r.pick([0, 0.1, 0.2, 0.3]), a = pr(x, T1), b = pr(0, T2), v = 100 * (a - b);
        return { q: [`With $\\varepsilon = 3k_B \\times 300$ K, $T_1 = ${T1}$ K, $T_2 = ${T2}$ K and $L\\theta = ${n(x, 1)}\\,\\varepsilon$, how many teeth does the wheel gain on average in $100\\,\\tau$? Two decimals.`, `$\\varepsilon = 3k_B \\times 300$ K、$T_1 = ${T1}$ K、$T_2 = ${T2}$ K、$L\\theta = ${n(x, 1)}\\,\\varepsilon$ のとき、歯車は $100\\,\\tau$ の間に平均で何歯進みますか。小数第 2 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.03 }, hint: ['Forward rate minus backward rate, times 100.', '前進の頻度から後退の頻度を引き、100 倍します。'],
          sol: [[`Forward: $e^{-900 \\times ${n(1 + x, 1)}/${T1}} = ${n(a, 4)}$. Back: $e^{-900/${T2}} = ${n(b, 4)}$.`, `前進：$e^{-900 \\times ${n(1 + x, 1)}/${T1}} = ${n(a, 4)}$、後退：$e^{-900/${T2}} = ${n(b, 4)}$ です。`], [`$100 \\times (${n(a, 4)} - ${n(b, 4)}) = ${n(v, 2)}$ teeth.`, `$100 \\times (${n(a, 4)} - ${n(b, 4)}) = ${n(v, 2)}$ 歯です。`]], set: { T1, T2, load: x } };
      }
      const xs = T1 / T2 - 1;
      if (form === 1) return { q: [`At $T_1 = ${T1}$ K and $T_2 = ${T2}$ K, what load $L\\theta/\\varepsilon$ stalls the wheel? Three decimals.`, `$T_1 = ${T1}$ K、$T_2 = ${T2}$ K のとき、歯車を止める荷重 $L\\theta/\\varepsilon$ はいくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: xs, tol: 0.0015 }, hint: ['At stall $(\\varepsilon + L\\theta)/T_1 = \\varepsilon/T_2$.', '停止では $(\\varepsilon + L\\theta)/T_1 = \\varepsilon/T_2$ です。'],
        sol: [['Set the two exponents equal: $1 + L\\theta/\\varepsilon = T_1/T_2$.', '2 つの指数を等しいとおくと $1 + L\\theta/\\varepsilon = T_1/T_2$ です。'], [`$L\\theta/\\varepsilon = ${T1}/${T2} - 1 = ${n(xs, 3)}$. The attempt time $\\tau$ has dropped out.`, `$L\\theta/\\varepsilon = ${T1}/${T2} - 1 = ${n(xs, 3)}$ です。試行時間 $\\tau$ は消えています。`]], set: { T1, T2, load: Math.min(1.5, Math.round(xs * 20) / 20) } };
      const x = r.pick([0.1, 0.2, 0.25, 0.3]), e = x / (1 + x);
      return { q: [`The wheel lifts a load $L\\theta = ${n(x, 2)}\\,\\varepsilon$. What fraction of the heat taken from the hot box does each click turn into work? Three decimals.`, `歯車が荷重 $L\\theta = ${n(x, 2)}\\,\\varepsilon$ を持ち上げます。1 回の前進は、熱い箱から取った熱のどれだけの割合を仕事に変えますか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: e, tol: 0.0015 }, hint: ['A click takes $\\varepsilon + L\\theta$ and keeps $L\\theta$.', '1 回の前進は $\\varepsilon + L\\theta$ を取り、$L\\theta$ を残します。'],
        sol: [[`Heat in: $${n(1 + x, 2)}\\,\\varepsilon$. Work out: $${n(x, 2)}\\,\\varepsilon$.`, `入る熱は $${n(1 + x, 2)}\\,\\varepsilon$、出る仕事は $${n(x, 2)}\\,\\varepsilon$ です。`], [`The fraction is $${n(x, 2)}/${n(1 + x, 2)} = ${n(e, 3)}$; the rest, $\\varepsilon$, goes to the pawl’s box as heat.`, `割合は $${n(x, 2)}/${n(1 + x, 2)} = ${n(e, 3)}$ で、残りの $\\varepsilon$ は熱として爪の箱へ行きます。`]], set: { load: Math.round(x * 20) / 20 } };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return { q: ['Write the stall load $L\\theta$ in units of $\\varepsilon$ as a function of $x = T_1/T_2$.', '停止する荷重 $L\\theta$ を、$\\varepsilon$ を単位として $x = T_1/T_2$ の関数で書いてください。'],
        a: { type: 'expr', v: 'x-1', vars: ['x'], dom: { x: [1.1, 3] }, lhs: ['$L\\theta/\\varepsilon =$', '$L\\theta/\\varepsilon =$'] }, hint: ['The exponents of the two rates are equal.', '2 つの頻度の指数が等しくなります。'],
        sol: [['$(\\varepsilon + L\\theta)/T_1 = \\varepsilon/T_2$ gives $1 + L\\theta/\\varepsilon = T_1/T_2$.', '$(\\varepsilon + L\\theta)/T_1 = \\varepsilon/T_2$ から $1 + L\\theta/\\varepsilon = T_1/T_2$ です。'], ['So $L\\theta/\\varepsilon = x - 1$: no lifting at all unless the vanes are hotter.', 'よって $L\\theta/\\varepsilon = x - 1$ で、羽根の方が熱くなければ何も持ち上がりません。']] };
      if (form === 1) return { q: ['At the stall load, write the efficiency $L\\theta/(\\varepsilon + L\\theta)$ as a function of $x = T_1/T_2$.', '停止する荷重のとき、効率 $L\\theta/(\\varepsilon + L\\theta)$ を $x = T_1/T_2$ の関数で書いてください。'],
        a: { type: 'expr', v: '1-1/x', vars: ['x'], dom: { x: [1.1, 3] }, lhs: ['$\\eta =$', '$\\eta =$'] }, hint: ['Use $L\\theta/\\varepsilon = x - 1$.', '$L\\theta/\\varepsilon = x - 1$ を使います。'],
        sol: [['$L\\theta/(\\varepsilon + L\\theta) = (x - 1)/x$.', '$L\\theta/(\\varepsilon + L\\theta) = (x - 1)/x$ です。'], ['That is $1 - T_2/T_1$, Carnot’s limit, reached in this idealized account only when the wheel no longer moves.', 'これは $1 - T_2/T_1$、つまりカルノーの上限で、この理想化した扱いでは、歯車が動かなくなったときにだけ達します。']] };
      const T2 = r.pick([200, 250, 300]), x = r.pick([0.2, 0.3, 0.4, 0.5]), T1 = T2 * (1 + x);
      return { q: [`The pawl is at $${T2}$ K. How hot must the vanes be just to hold a load $L\\theta = ${n(x, 1)}\\,\\varepsilon$? In K.`, `爪は $${T2}$ K です。荷重 $L\\theta = ${n(x, 1)}\\,\\varepsilon$ をちょうど支えるには、羽根は何 K でなければなりませんか。`],
        a: { type: 'num', v: T1, tol: 0.6, unit: ['K', 'K'] }, hint: ['Holding means no average motion: stall.', '支えるとは、平均の動きがないこと、つまり停止です。'],
        sol: [['At stall $T_1 = T_2\\,(1 + L\\theta/\\varepsilon)$.', '停止では $T_1 = T_2\\,(1 + L\\theta/\\varepsilon)$ です。'], [`$T_1 = ${T2} \\times ${n(1 + x, 1)} = ${n(T1, 0)}$ K. Any hotter, and the weight rises.`, `$T_1 = ${T2} \\times ${n(1 + x, 1)} = ${n(T1, 0)}$ K です。これより熱ければ、おもりは上がります。`]], set: { T1: Math.round(T1 / 10) * 10, T2, load: x } };
    },
  ];

  /* ---------------- kinesin ---------------- */
  const kin = (F, A) => { const e = Math.exp((F * 3.7) / (0.01380649 * 298)), kc = 103 / (0.9938 + 0.0062 * e), kb = 1.3 / (0.96 + 0.04 * e), Km = kc / kb; return { kc, Km, k: (kc * A) / (A + Km) }; };
  Q['mm-kinesin'] = [
    (r) => {
      if (r.int(0, 1) === 0) {
        const N = r.step(20, 900, 20), d = N * 8.2;
        return { q: [`A kinesin takes $${N}$ forward steps of $8.2$ nm. How far does it carry its cargo? In nm.`, `キネシンが $8.2$ nm の歩を前へ $${N}$ 歩進みます。荷物はどれだけ運ばれますか。nm で答えてください。`],
          a: { type: 'num', v: d, rel: 0.003, unit: ['nm', 'nm'] }, hint: ['The cargo moves on by one tubulin dimer a step.', '荷物は 1 歩ごとに、チューブリン二量体 1 個分進みます。'],
          sol: [[`$${N} \\times 8.2 = ${n(d, 0)}$ nm, or $${n(d / 1000, 2)}$ µm.`, `$${N} \\times 8.2 = ${n(d, 0)}$ nm、つまり $${n(d / 1000, 2)}$ µm です。`], [`Each head moves $16.4$ nm at a time, but only on every other step.`, `頭部はそれぞれ一度に $16.4$ nm 動きますが、1 歩おきにしか動きません。`]] };
      }
      const F = r.step(1, 6, 0.5), W = F * 8.2;
      return { q: [`How much work does one forward step of $8.2$ nm do against a pull of $${n(F, 1)}$ pN? In pN nm.`, `$${n(F, 1)}$ pN の力に逆らって $8.2$ nm 進む 1 歩は、どれだけの仕事をしますか。pN nm で答えてください。`],
        a: { type: 'num', v: W, rel: 0.004, unit: ['pN nm', 'pN nm'] }, hint: ['Work is force times distance.', '仕事は力と距離の積です。'],
        sol: [[`$${n(F, 1)} \\times 8.2 = ${n(W, 1)}$ pN nm.`, `$${n(F, 1)} \\times 8.2 = ${n(W, 1)}$ pN nm です。`], [`One ATP is worth about $89$ pN nm, so this is $${n((100 * W) / 88.87, 0)}$% of it.`, `ATP 1 個の価値は約 $89$ pN nm なので、その $${n((100 * W) / 88.87, 0)}$% です。`]], set: { F } };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const Km = r.step(60, 240, 10), kc = r.step(50, 105, 5), A = r.pick([10, 25, 50, 100, 200, 500, 1000]), k = (kc * A) / (A + Km);
        return { q: [`With $k_{\\text{cat}} = ${kc}$ per second and $K_M = ${Km}$ µM, how many steps a second does the motor take at $[\\mathrm{ATP}] = ${A}$ µM? One decimal.`, `$k_{\\text{cat}} = ${kc}$ 毎秒、$K_M = ${Km}$ µM のとき、$[\\mathrm{ATP}] = ${A}$ µM でモーターは 1 秒に何歩進みますか。小数第 1 位まで答えてください。`],
          a: { type: 'num', v: k, tol: 0.11 }, hint: ['$k = k_{\\text{cat}}[\\mathrm{ATP}]/([\\mathrm{ATP}] + K_M)$.', '$k = k_{\\text{cat}}[\\mathrm{ATP}]/([\\mathrm{ATP}] + K_M)$ です。'],
          sol: [[`$k = ${kc} \\times ${A}/(${A} + ${Km})$.`, `$k = ${kc} \\times ${A}/(${A} + ${Km})$ です。`], [`$k = ${n(k, 1)}$ steps a second. ${A < Km ? 'ATP is scarce here, so waiting for it takes most of the time.' : 'ATP is plentiful here, so the chemistry in the head sets the pace.'}`, `$k = ${n(k, 1)}$ 歩毎秒です。${A < Km ? 'ATP が少ないので、時間のほとんどは ATP を待つことに使われます。' : 'ATP が十分あるので、頭部の中の化学反応が速さを決めます。'}`]] };
      }
      if (form === 1) {
        const F = r.step(1, 7, 0.5), R = 802 * Math.exp(-0.95 * F);
        return { q: [`The ratio of forward to backward steps is $802\\,e^{-0.95F}$ with $F$ in pN. How many forward steps are there for each backward one at $${n(F, 1)}$ pN?`, `前進と後退の歩数の比は、$F$ を pN で表すと $802\\,e^{-0.95F}$ です。$${n(F, 1)}$ pN のとき、後退 1 歩あたり前進は何歩ですか。`],
          a: { type: 'num', v: R, rel: 0.01 }, hint: ['Work out the exponent first.', 'まず指数を計算します。'], sol: [[`$0.95 \\times ${n(F, 1)} = ${n(0.95 * F, 3)}$ and $e^{-${n(0.95 * F, 3)}} = ${sig(Math.exp(-0.95 * F), 4)}$.`, `$0.95 \\times ${n(F, 1)} = ${n(0.95 * F, 3)}$、$e^{-${n(0.95 * F, 3)}} = ${sig(Math.exp(-0.95 * F), 4)}$ です。`], [`$R = 802 \\times ${sig(Math.exp(-0.95 * F), 4)} = ${sig(R, 3)}$.`, `$R = 802 \\times ${sig(Math.exp(-0.95 * F), 4)} = ${sig(R, 3)}$ です。`]], set: { F } };
      }
      const F = r.pick([1, 2, 3, 4, 5]), A = r.pick([100, 1000]), K = kin(F, A), R = 802 * Math.exp(-0.95 * F), v = (8.2 * K.k * (R - 1)) / (R + 1);
      return { q: [`At $${F}$ pN a motor takes $${n(K.k, 1)}$ steps a second, $${n(R, 1)}$ forward for each one back. What is its average speed? In nm/s.`, `$${F}$ pN でモーターは 1 秒に $${n(K.k, 1)}$ 歩進み、後退 1 歩あたり前進は $${n(R, 1)}$ 歩です。平均の速さはいくらですか。nm/s で答えてください。`],
        a: { type: 'num', v, rel: 0.01, unit: ['nm/s', 'nm/s'] }, hint: ['The net progress per step is $8.2 \\times (R - 1)/(R + 1)$ nm.', '1 歩あたりの正味の前進は $8.2 \\times (R - 1)/(R + 1)$ nm です。'],
        sol: [[`$(R - 1)/(R + 1) = ${n((R - 1) / (R + 1), 4)}$.`, `$(R - 1)/(R + 1) = ${n((R - 1) / (R + 1), 4)}$ です。`], [`$v = 8.2 \\times ${n(K.k, 1)} \\times ${n((R - 1) / (R + 1), 4)} = ${n(v, 0)}$ nm/s.`, `$v = 8.2 \\times ${n(K.k, 1)} \\times ${n((R - 1) / (R + 1), 4)} = ${n(v, 0)}$ nm/s です。`]], set: { F, lA: Math.log10(A) } };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const R = r.pick([1, 2, 5, 10, 20, 50]), F = Math.log(802 / R) / 0.95;
        return { q: [`At what backward pull are there $${R}$ forward ${R === 1 ? 'step' : 'steps'} for each backward one, if the ratio is $802\\,e^{-0.95F}$? In pN, two decimals.`, `比が $802\\,e^{-0.95F}$ のとき、後退 1 歩あたり前進が $${R}$ 歩になる後ろ向きの力はいくらですか。pN で、小数第 2 位まで答えてください。`],
          a: { type: 'num', v: F, tol: 0.012, unit: ['pN', 'pN'] }, hint: ['Take the logarithm of both sides.', '両辺の対数をとります。'], sol: [[`$0.95F = \\ln(802/${R}) = ${n(Math.log(802 / R), 3)}$.`, `$0.95F = \\ln(802/${R}) = ${n(Math.log(802 / R), 3)}$ です。`], [`$F = ${n(F, 2)}$ pN.${R === 1 ? ' This is the stall force.' : ''}`, `$F = ${n(F, 2)}$ pN です。${R === 1 ? 'これが停止する力です。' : ''}`]], set: { F: Math.round(F * 10) / 10 } };
      }
      if (form === 1) return { q: ['A fraction $p$ of the steps, each $8.2$ nm long, go forward and the rest go back. Write the average progress per step in nm.', '長さ $8.2$ nm の歩のうち割合 $p$ が前進で、残りが後退です。1 歩あたりの平均の前進距離を nm で書いてください。'],
        a: { type: 'expr', v: '8.2*(2p-1)', vars: ['p'], dom: { p: [0.05, 0.95] }, lhs: ['$\\langle\\Delta x\\rangle =$', '$\\langle\\Delta x\\rangle =$'] }, hint: ['Average $+8.2$ and $-8.2$ with weights $p$ and $1 - p$.', '$+8.2$ と $-8.2$ を、重み $p$ と $1 - p$ で平均します。'],
        sol: [['$8.2\\,p - 8.2\\,(1 - p)$.', '$8.2\\,p - 8.2\\,(1 - p)$ です。'], ['$= 8.2\\,(2p - 1)$, which vanishes at $p = 1/2$: stall is not a halt but an even contest.', '$= 8.2\\,(2p - 1)$ で、$p = 1/2$ で 0 になります。停止とは動かないことではなく、前後が互角になることです。']] };
      const k = r.pick([0.05, 0.1, 0.2, 0.35, 0.5, 1]), s = Math.sqrt(4.11 / k);
      return { q: [`A bead is held by springs of total stiffness $${n(k, 2)}$ pN/nm at $k_BT = 4.11$ pN nm. What is the spread $\\sqrt{\\langle\\delta x^2\\rangle}$ of its jitter? In nm, one decimal.`, `ビーズが、合わせた剛性 $${n(k, 2)}$ pN/nm のばねで支えられ、$k_BT = 4.11$ pN nm です。ゆらぎの幅 $\\sqrt{\\langle\\delta x^2\\rangle}$ はいくらですか。nm で、小数第 1 位まで答えてください。`],
        a: { type: 'num', v: s, tol: 0.06, unit: ['nm', 'nm'] }, hint: ['Equipartition: $\\tfrac12\\kappa\\langle\\delta x^2\\rangle = \\tfrac12k_BT$.', 'エネルギー等分配：$\\tfrac12\\kappa\\langle\\delta x^2\\rangle = \\tfrac12k_BT$ です。'],
        sol: [[`$\\langle\\delta x^2\\rangle = 4.11/${n(k, 2)} = ${n(4.11 / k, 1)}$ nm$^2$.`, `$\\langle\\delta x^2\\rangle = 4.11/${n(k, 2)} = ${n(4.11 / k, 1)}$ nm$^2$ です。`], [`The spread is $${n(s, 1)}$ nm, ${s > 8.2 ? 'more than one step, so single steps are lost in the noise until they are averaged' : 'less than one step, so single steps stand out'}.`, `幅は $${n(s, 1)}$ nm で、${s > 8.2 ? '1 歩より大きいので、平均しないと 1 歩ずつは見分けられません' : '1 歩より小さいので、1 歩ずつを見分けられます'}。`]] };
    },
  ];
})();
