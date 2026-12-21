'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI, BETA = 0.0065, LAM1 = 0.0767;

  /* ---------------- pwr-core ---------------- */
  Q['pwr-core'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.pick([0.98, 0.99, 0.995, 0.998, 1.002, 1.005, 1.01, 1.02, 1.03]), rho = (1 - 1 / k) * 1e5;
        return {
          q: [`A core has $k_{\\rm eff} = ${k}$. What is its reactivity $\\rho = 1 - 1/k$, in pcm ($1$ pcm $= 10^{-5}$)?`, `ある炉心の $k_{\\rm eff} = ${k}$ です。反応度 $\\rho = 1 - 1/k$ は何 pcm ですか（$1$ pcm $= 10^{-5}$）。`],
          a: { type: 'num', v: rho, tol: 1, unit: ['pcm', 'pcm'] },
          hint: ['Compute $1/k$ first.', 'まず $1/k$ を計算します。'],
          sol: [[`$1/k = ${n(1 / k, 6)}$.`, `$1/k = ${n(1 / k, 6)}$ です。`], [`$\\rho = ${n(1 - 1 / k, 6)} = ${n(rho, 0)}$ pcm: ${rho > 0 ? 'supercritical' : 'subcritical'}.`, `$\\rho = ${n(1 - 1 / k, 6)} = ${n(rho, 0)}$ pcm で、${rho > 0 ? '超臨界' : '未臨界'}です。`]],
        };
      }
      if (form === 1) {
        const w = r.step(100, 900, 20), b = r.pick([-8, -9, -10, -11, -12]), d = w / -b;
        return {
          q: [`Withdrawing the rods adds $${w}$ pcm. Boron is worth $${b}$ pcm/ppm. How much boron must be added to stay critical? In ppm.`, `制御棒を引き抜くと $${w}$ pcm が加わります。ホウ素の価値は $${b}$ pcm/ppm です。臨界を保つには、ホウ素を何 ppm 加える必要がありますか。`],
          a: { type: 'num', v: d, rel: 0.005, unit: ['ppm', 'ppm'] },
          hint: ['The boron must take away exactly what the rods gave.', 'ホウ素は、制御棒が加えた分をちょうど取り除く必要があります。'],
          sol: [[`$\\Delta c = ${w}/${-b}$.`, `$\\Delta c = ${w}/${-b}$ です。`], [`$\\Delta c = ${n(d, 1)}$ ppm.`, `$\\Delta c = ${n(d, 1)}$ ppm です。`]],
          set: { ins: 0 },
        };
      }
      const st = r.int(0, 2);
      return {
        q: [[`A reactor is running with $k_{\\rm eff} = 1$ exactly. What does its power do?`, `$k_{\\rm eff} = 1$ ちょうどで運転している原子炉の出力はどうなりますか。`], [`A reactor has $k_{\\rm eff} = 1.001$. What does its power do?`, `$k_{\\rm eff} = 1.001$ の原子炉の出力はどうなりますか。`], [`A reactor has $k_{\\rm eff} = 0.99$. What does its power do?`, `$k_{\\rm eff} = 0.99$ の原子炉の出力はどうなりますか。`]][st],
        a: { type: 'choice', opts: [['stays constant at whatever level it has', 'そのときの値のまま一定に保たれる'], ['grows steadily', '着実に増える'], ['dies away', '減衰していく'], ['oscillates', '振動する']], v: st, fixed: true },
        hint: ['$k$ is the ratio of one generation to the one before.', '$k$ は、ある世代と前の世代の比です。'],
        sol: [['Each generation is $k$ times the previous one, and a generation takes a fraction of a second.', '各世代は前の世代の $k$ 倍で、1 世代は 1 秒に満たない時間です。'], [st === 0 ? 'At $k = 1$ every generation replaces itself: power is steady, at any level, which is why criticality says nothing about how much power a reactor makes.' : st === 1 ? 'Above 1 the population grows geometrically: the power rises.' : 'Below 1 each generation is smaller: the chain reaction dies away.', st === 0 ? '$k = 1$ では各世代がちょうど自分を置き換えるので、出力はどの値でも一定です。臨界であることは、原子炉がどれだけの出力を出すかについて何も言いません。' : st === 1 ? '1 を超えると数は幾何級数的に増え、出力は上がります。' : '1 より小さいと各世代が小さくなり、連鎖反応は消えていきます。']],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const kinf = r.step(1.03, 1.2, 0.01), M2 = r.step(40, 70, 2), R = r.step(120, 200, 10), H = r.step(250, 420, 10), B2 = (2.405 / R) ** 2 + (PI / H) ** 2, k = kinf / (1 + M2 * B2);
        return {
          q: [`A bare cylindrical core has radius $${R}$ cm, height $${H}$ cm, $k_\\infty = ${n(kinf, 2)}$ and migration area $M^2 = ${M2}$ cm². What is $k_{\\rm eff} = k_\\infty/(1 + M^2B^2)$? Four decimals.`, `裸の円柱炉心が、半径 $${R}$ cm、高さ $${H}$ cm、$k_\\infty = ${n(kinf, 2)}$、移動面積 $M^2 = ${M2}$ cm² をもちます。$k_{\\rm eff} = k_\\infty/(1 + M^2B^2)$ はいくらですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: k, tol: 0.00006 },
          hint: ['$B^2 = (2.405/R)^2 + (\\pi/H)^2$.', '$B^2 = (2.405/R)^2 + (\\pi/H)^2$ です。'],
          sol: [[`$B^2 = ${sig((2.405 / R) ** 2, 4)} + ${sig((PI / H) ** 2, 4)}$ $= ${sig(B2, 4)}$ cm$^{-2}$.`, `$B^2 = ${sig((2.405 / R) ** 2, 4)} + ${sig((PI / H) ** 2, 4)}$ $= ${sig(B2, 4)}$ cm$^{-2}$ です。`], [`$M^2B^2 = ${n(M2 * B2, 5)}$, so $k_{\\rm eff} = ${n(kinf, 2)}/${n(1 + M2 * B2, 5)} = ${n(k, 4)}$.`, `$M^2B^2 = ${n(M2 * B2, 5)}$ なので $k_{\\rm eff} = ${n(kinf, 2)}/${n(1 + M2 * B2, 5)} = ${n(k, 4)}$ です。`], ['Leakage costs a large core little, which is one reason power reactors are big.', '大きな炉心では漏れによる損失が小さく、これが発電炉が大きい理由の一つです。']],
        };
      }
      if (form === 1) {
        const k = r.pick([1.0005, 1.001, 1.002, 0.999, 0.998]), g = r.pick([500, 1000, 2000, 3000]), f = k ** g;
        return {
          q: [`With $k = ${k}$, by what factor does the neutron population change in $${g}$ generations?`, `$k = ${k}$ のとき、中性子の数は $${g}$ 世代で何倍になりますか。`],
          a: { type: 'num', v: f, rel: 0.005 },
          hint: ['$N_g = N_0k^g$.', '$N_g = N_0k^g$ です。'],
          sol: [[`$k^g = ${k}^{${g}} = e^{${g}\\ln ${k}}$.`, `$k^g = ${k}^{${g}} = e^{${g}\\ln ${k}}$ です。`], [`$= e^{${n(g * Math.log(k), 4)}} = ${n(f, 4)}$. With prompt neutrons alone, ${g} generations would take only ${n(g * 2e-5 * 1000, 0)} ms.`, `$= e^{${n(g * Math.log(k), 4)}} = ${n(f, 4)}$ です。即発中性子だけなら、${g} 世代はわずか ${n(g * 2e-5 * 1000, 0)} ms です。`]],
        };
      }
      const which = r.int(0, 1), J1 = 0.519147, rad = 2.405 / (2 * J1), ax = PI / 2;
      return {
        q: [which ? 'In a bare cylinder the flux is $J_0(2.405r/R)\\cos(\\pi z/H)$. What is the ratio of the peak power density to the average over the whole core? ($J_1(2.405) = 0.5191$)' : 'In a bare cylinder the radial flux is $J_0(2.405r/R)$. What is the ratio of its center value to its average over the cross-section? ($J_1(2.405) = 0.5191$)', which ? '裸の円柱では中性子束は $J_0(2.405r/R)\\cos(\\pi z/H)$ です。炉心全体の平均に対する出力密度の最大値の比はいくらですか（$J_1(2.405) = 0.5191$）。' : '裸の円柱では半径方向の中性子束は $J_0(2.405r/R)$ です。断面での平均に対する中心の値の比はいくらですか（$J_1(2.405) = 0.5191$）。'],
        a: { type: 'num', v: which ? rad * ax : rad, rel: 0.003 },
        hint: ['$\\int_0^R J_0(ar)\\,2\\pi r\\,dr = 2\\pi R J_1(aR)/a$.', '$\\int_0^R J_0(ar)\\,2\\pi r\\,dr = 2\\pi R J_1(aR)/a$ です。'],
        sol: [[`Radial average $= 2J_1(2.405)/2.405 = ${n(1 / rad, 4)}$, so the radial peaking is $${n(rad, 3)}$.`, `半径方向の平均は $2J_1(2.405)/2.405 = ${n(1 / rad, 4)}$ なので、半径方向のピーキングは $${n(rad, 3)}$ です。`], [which ? `The cosine averages $2/\\pi$, an axial peaking of $\\pi/2 = 1.571$; together $${n(rad * ax, 3)}$. Real cores flatten this with fuel of several enrichments.` : 'The fuel at the center works 2.3 times harder than average, so real cores load fresher fuel further out to flatten it.', which ? `余弦の平均は $2/\\pi$ で、軸方向のピーキングは $\\pi/2 = 1.571$ です。合わせて $${n(rad * ax, 3)}$ です。実際の炉心は、濃縮度の異なる燃料でこれを平坦にします。` : '中心の燃料は平均の 2.3 倍働くので、実際の炉心は新しい燃料を外側に置いて平坦にします。']],
        set: { ins: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const kinf = r.step(1.04, 1.15, 0.01), M2 = r.step(40, 70, 2), H = r.step(300, 420, 10), B2 = (kinf - 1) / M2, Br2 = B2 - (PI / H) ** 2, R = 2.405 / Math.sqrt(Br2);
        return {
          q: [`A cylindrical core $${H}$ cm tall has $k_\\infty = ${n(kinf, 2)}$ and $M^2 = ${M2}$ cm². What radius makes it exactly critical? In cm.`, `高さ $${H}$ cm の円柱炉心が $k_\\infty = ${n(kinf, 2)}$、$M^2 = ${M2}$ cm² をもちます。ちょうど臨界になる半径はいくらですか。cm で答えてください。`],
          a: { type: 'num', v: R, rel: 0.005, unit: ['cm', 'cm'] },
          hint: ['Critical means $B^2 = (k_\\infty - 1)/M^2$; subtract the axial part.', '臨界は $B^2 = (k_\\infty - 1)/M^2$ を意味します。軸方向の分を引きます。'],
          sol: [[`$B^2 = ${n(kinf - 1, 2)}/${M2} = ${sig(B2, 4)}$ cm$^{-2}$.`, `$B^2 = ${n(kinf - 1, 2)}/${M2} = ${sig(B2, 4)}$ cm$^{-2}$ です。`], [`$B_r^2 = B^2 - (\\pi/${H})^2 = ${sig(Br2, 4)}$ cm$^{-2}$.`, `$B_r^2 = B^2 - (\\pi/${H})^2 = ${sig(Br2, 4)}$ cm$^{-2}$ です。`], [`$R = 2.405/B_r = ${n(R, 1)}$ cm.`, `$R = 2.405/B_r = ${n(R, 1)}$ cm です。`]],
        };
      }
      if (form === 1) {
        const ki = r.pick([1.05, 1.08, 1.1, 1.12, 1.15]), M2 = r.pick([40, 50, 60, 70]);
        return {
          q: [`A bare slab of thickness $x$ cm has $k_\\infty = ${ki}$ and $M^2 = ${M2}$ cm², with the flux $\\cos(\\pi z/x)$. Write $k_{\\rm eff}$ as a function of $x$.`, `厚さ $x$ cm の裸の平板が $k_\\infty = ${ki}$、$M^2 = ${M2}$ cm² をもち、中性子束は $\\cos(\\pi z/x)$ です。$k_{\\rm eff}$ を $x$ の関数として書いてください。`],
          a: { type: 'expr', v: `${ki}/(1+${M2}*9.8696044/x^2)`, vars: ['x'], dom: { x: [20, 200] }, lhs: ['$k_{\\rm eff} =$', '$k_{\\rm eff} =$'] },
          hint: ['The buckling of a slab is $(\\pi/x)^2$.', '平板のバックリングは $(\\pi/x)^2$ です。'],
          sol: [['$B^2 = \\pi^2/x^2$.', '$B^2 = \\pi^2/x^2$ です。'], [`$k_{\\rm eff} = ${ki}/(1 + ${M2}\\pi^2/x^2)$, which rises toward $${ki}$ as the slab grows and is critical at $x = \\pi\\sqrt{${M2}/${n(ki - 1, 2)}} = ${n(PI * Math.sqrt(M2 / (ki - 1)), 1)}$ cm.`, `$k_{\\rm eff} = ${ki}/(1 + ${M2}\\pi^2/x^2)$ で、平板が大きくなると $${ki}$ に近づき、$x = \\pi\\sqrt{${M2}/${n(ki - 1, 2)}} = ${n(PI * Math.sqrt(M2 / (ki - 1)), 1)}$ cm で臨界になります。`]],
        };
      }
      const k0 = r.step(1.004, 1.012, 0.001), b = r.pick([-8, -9, -10, -11]), rho = (1 - 1 / k0) * 1e5, d = rho / -b;
      return {
        q: [`With the rods withdrawn a core has $k_{\\rm eff} = ${n(k0, 3)}$. Boron is worth $${b}$ pcm/ppm. How much boron must be added to make it critical with the rods out? In ppm.`, `制御棒を引き抜いた炉心の $k_{\\rm eff} = ${n(k0, 3)}$ です。ホウ素の価値は $${b}$ pcm/ppm です。制御棒を引き抜いたまま臨界にするには、ホウ素を何 ppm 加えればよいですか。`],
        a: { type: 'num', v: d, rel: 0.01, unit: ['ppm', 'ppm'] },
        hint: ['Convert $k$ to reactivity first.', 'まず $k$ を反応度に直します。'],
        sol: [[`$\\rho = 1 - 1/${n(k0, 3)} = ${n(rho, 1)}$ pcm.`, `$\\rho = 1 - 1/${n(k0, 3)} = ${n(rho, 1)}$ pcm です。`], [`$\\Delta c = ${n(rho, 1)}/${-b} = ${n(d, 1)}$ ppm.`, `$\\Delta c = ${n(rho, 1)}/${-b} = ${n(d, 1)}$ ppm です。`]],
        set: { ins: 0 },
      };
    },
  ];

  /* ---------------- point-kinetics ---------------- */
  Q['point-kinetics'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const rho = r.step(-900, 600, 10) || 50;
        return {
          q: [`With $\\beta = 650$ pcm, what is a reactivity of $${rho}$ pcm in dollars?`, `$\\beta = 650$ pcm のとき、$${rho}$ pcm の反応度は何ドルですか。`],
          a: { type: 'num', v: rho / 650, tol: 0.002, unit: ['dollars', 'ドル'] },
          hint: ['One dollar is $\\beta$.', '1 ドルは $\\beta$ です。'],
          sol: [[`$${rho}/650 = ${n(rho / 650, 3)}$ dollars.`, `$${rho}/650 = ${n(rho / 650, 3)}$ ドルです。`], ['At one dollar the reactor would be critical on prompt neutrons alone.', '1 ドルで、原子炉は即発中性子だけで臨界になります。']],
          set: { rho: Math.max(-1000, Math.min(800, rho)) },
        };
      }
      if (form === 1) {
        const rho = r.step(-600, 500, 50) || 100, j = BETA / (BETA - rho * 1e-5);
        return {
          q: [`A reactivity step of $${rho}$ pcm is made with $\\beta = 650$ pcm. What is the prompt jump $P_+/P_0 = \\beta/(\\beta - \\rho)$? Three decimals.`, `$\\beta = 650$ pcm の原子炉に $${rho}$ pcm の反応度の階段を加えます。即発跳躍 $P_+/P_0 = \\beta/(\\beta - \\rho)$ はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: j, tol: 0.0006 },
          hint: ['Substitute directly, in pcm.', 'pcm のまま代入します。'],
          sol: [[`$650/(650 ${rho < 0 ? '+' : '-'} ${Math.abs(rho)}) = 650/${650 - rho}$.`, `$650/(650 ${rho < 0 ? '+' : '-'} ${Math.abs(rho)}) = 650/${650 - rho}$ です。`], [`$= ${n(j, 3)}$: the prompt neutrons adjust in milliseconds, then the delayed ones set the pace.`, `$= ${n(j, 3)}$ です。即発中性子はミリ秒で追従し、そのあとは遅発中性子が歩調を決めます。`]],
          set: { rho },
        };
      }
      return {
        q: ['What makes a thermal reactor controllable by mechanical rods?', '熱中性子炉を機械的な制御棒で制御できるのはなぜですか。'],
        a: { type: 'choice', opts: [['about 0.65% of the neutrons are emitted seconds after fission', '中性子の約 0.65% が核分裂の数秒後に放出されること'], ['neutrons travel slowly in water', '中性子が水中をゆっくり進むこと'], ['fission releases its energy slowly', '核分裂がエネルギーをゆっくり放出すること'], ['control rods absorb every neutron', '制御棒がすべての中性子を吸収すること']], v: 0 },
        hint: ['Compare a prompt neutron’s lifetime with the half-lives of the precursors.', '即発中性子の寿命と先行核の半減期を比べてください。'],
        sol: [['A prompt generation lasts about 20 μs, far too short for any mechanism.', '即発中性子の 1 世代は約 20 μs で、どんな機構にも短すぎます。'], ['Below one dollar the chain reaction must wait for delayed neutrons from precursors with half-lives up to 55 s, which stretches the response to seconds and minutes.', '1 ドル未満では、連鎖反応は半減期が最大 55 s の先行核からの遅発中性子を待たなければならず、応答が秒から分の単位に引き延ばされます。']],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const rho = r.step(20, 200, 10), Tp = (BETA - rho * 1e-5) / (LAM1 * rho * 1e-5);
        return {
          q: [`Using the one-group estimate $T \\approx (\\beta - \\rho)/(\\lambda\\rho)$ with $\\beta = 650$ pcm and $\\lambda = 0.0767$ s$^{-1}$, what is the period after a step of $${rho}$ pcm? In seconds.`, `1 群の見積もり $T \\approx (\\beta - \\rho)/(\\lambda\\rho)$ を、$\\beta = 650$ pcm、$\\lambda = 0.0767$ s$^{-1}$ で使うと、$${rho}$ pcm の階段のあとのペリオドはいくらですか。秒で答えてください。`],
          a: { type: 'num', v: Tp, rel: 0.005, unit: ['s', 's'] },
          hint: ['Work in pcm; the units cancel.', 'pcm のまま計算すれば単位は消えます。'],
          sol: [[`$T \\approx ${650 - rho}/(0.0767 \\times ${rho})$.`, `$T \\approx ${650 - rho}/(0.0767 \\times ${rho})$ です。`], [`$= ${n(Tp, 1)}$ s; the six-group inhour equation gives a similar value.`, `$= ${n(Tp, 1)}$ s です。6 群のインアワー方程式でも近い値になります。`]],
          set: { rho },
        };
      }
      if (form === 1) {
        const rho = r.step(10, 200, 10), Lam = r.step(10, 60, 5), td = (Lam * 1e-6 * Math.LN2) / (rho * 1e-5);
        return {
          q: [`If every neutron were prompt, with $\\Lambda = ${Lam}$ μs, how long would the power take to double after a step of $${rho}$ pcm? In milliseconds.`, `すべての中性子が即発で $\\Lambda = ${Lam}$ μs だとすると、$${rho}$ pcm の階段のあと、出力が 2 倍になるのにどれだけかかりますか。ミリ秒で答えてください。`],
          a: { type: 'num', v: td * 1000, rel: 0.005, unit: ['ms', 'ms'] },
          hint: ['$P = P_0e^{\\rho t/\\Lambda}$.', '$P = P_0e^{\\rho t/\\Lambda}$ です。'],
          sol: [[`$t_2 = \\Lambda\\ln 2/\\rho = ${Lam} \\times 10^{-6} \\times 0.6931/${sig(rho * 1e-5, 3)}$.`, `$t_2 = \\Lambda\\ln 2/\\rho = ${Lam} \\times 10^{-6} \\times 0.6931/${sig(rho * 1e-5, 3)}$ です。`], [`$t_2 = ${n(td * 1000, 2)}$ ms: far faster than any rod can move.`, `$t_2 = ${n(td * 1000, 2)}$ ms で、どんな制御棒の動きよりはるかに速いです。`]],
          set: { rho, Lam },
        };
      }
      const rho = r.step(30, 300, 10), Tp = r.step(15, 200, 5), t = r.pick([10, 20, 30, 60]), j = BETA / (BETA - rho * 1e-5), Pw = j * Math.exp(t / Tp);
      return {
        q: [`After a step of $${rho}$ pcm the power jumps by $\\beta/(\\beta - \\rho)$ and then grows with a stable period of $${Tp}$ s. Roughly what multiple of the starting power is reached after $${t}$ s?`, `$${rho}$ pcm の階段のあと、出力は $\\beta/(\\beta - \\rho)$ 倍に跳び、そのあと $${Tp}$ s の安定ペリオドで増えます。$${t}$ s 後には、およそ最初の出力の何倍になりますか。`],
        a: { type: 'num', v: Pw, rel: 0.01 },
        hint: ['Multiply the jump by $e^{t/T}$.', '跳躍の倍率に $e^{t/T}$ を掛けます。'],
        sol: [[`Jump: $650/${650 - rho} = ${n(j, 4)}$.`, `跳躍は $650/${650 - rho} = ${n(j, 4)}$ です。`], [`$P/P_0 \\approx ${n(j, 4)}\\,e^{${t}/${Tp}} = ${n(Pw, 3)}$.`, `$P/P_0 \\approx ${n(j, 4)}\\,e^{${t}/${Tp}} = ${n(Pw, 3)}$ です。`]],
        set: { rho },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const Tp = r.step(20, 300, 10), rho = BETA / (1 + LAM1 * Tp);
        return {
          q: [`In the one-group model, what reactivity gives a stable period of $${Tp}$ s? Use $\\rho = \\beta/(1 + \\lambda T)$ with $\\beta = 650$ pcm, $\\lambda = 0.0767$ s$^{-1}$. In pcm.`, `1 群モデルで、安定ペリオド $${Tp}$ s を与える反応度はいくらですか。$\\beta = 650$ pcm、$\\lambda = 0.0767$ s$^{-1}$ として $\\rho = \\beta/(1 + \\lambda T)$ を使い、pcm で答えてください。`],
          a: { type: 'num', v: rho * 1e5, rel: 0.005, unit: ['pcm', 'pcm'] },
          hint: ['Invert $T = (\\beta - \\rho)/(\\lambda\\rho)$.', '$T = (\\beta - \\rho)/(\\lambda\\rho)$ を逆に解きます。'],
          sol: [[`$\\lambda T = ${n(LAM1 * Tp, 4)}$.`, `$\\lambda T = ${n(LAM1 * Tp, 4)}$ です。`], [`$\\rho = 650/${n(1 + LAM1 * Tp, 4)} = ${n(rho * 1e5, 1)}$ pcm. Operators keep periods longer than about 30 s when raising power.`, `$\\rho = 650/${n(1 + LAM1 * Tp, 4)} = ${n(rho * 1e5, 1)}$ pcm です。運転員は、出力を上げるときペリオドを約 30 s より長く保ちます。`]],
          set: { rho: Math.round(rho * 1e5 / 10) * 10 },
        };
      }
      if (form === 1) return {
        q: ['Write the prompt jump $P_+/P_0$ as a function of the reactivity in dollars, $x = \\rho/\\beta$.', '即発跳躍 $P_+/P_0$ を、ドル単位の反応度 $x = \\rho/\\beta$ の関数として書いてください。'],
        a: { type: 'expr', v: '1/(1-x)', vars: ['x'], dom: { x: [-2, 0.9] }, lhs: ['$P_+/P_0 =$', '$P_+/P_0 =$'] },
        hint: ['Divide top and bottom of $\\beta/(\\beta - \\rho)$ by $\\beta$.', '$\\beta/(\\beta - \\rho)$ の分子と分母を $\\beta$ で割ります。'],
        sol: [['$\\beta/(\\beta - \\rho) = 1/(1 - \\rho/\\beta) = 1/(1 - x)$.', '$\\beta/(\\beta - \\rho) = 1/(1 - \\rho/\\beta) = 1/(1 - x)$ です。'], ['It diverges at $x = 1$, prompt criticality, where the delayed neutrons stop mattering.', '$x = 1$（即発臨界）で発散し、そこでは遅発中性子が効かなくなります。']],
      };
      const Lam = r.step(10, 60, 5), Tp = r.pick([0.01, 0.02, 0.05, 0.1]), rho = BETA + (Lam * 1e-6) / Tp;
      return {
        q: [`Above prompt critical the period is roughly $\\Lambda/(\\rho - \\beta)$. With $\\Lambda = ${Lam}$ μs and $\\beta = 650$ pcm, what reactivity gives a period of $${Tp}$ s? In pcm.`, `即発臨界より上では、ペリオドはおよそ $\\Lambda/(\\rho - \\beta)$ です。$\\Lambda = ${Lam}$ μs、$\\beta = 650$ pcm のとき、ペリオド $${Tp}$ s を与える反応度は何 pcm ですか。`],
        a: { type: 'num', v: rho * 1e5, rel: 0.005, unit: ['pcm', 'pcm'] },
        hint: ['$\\rho = \\beta + \\Lambda/T$.', '$\\rho = \\beta + \\Lambda/T$ です。'],
        sol: [[`$\\Lambda/T = ${Lam} \\times 10^{-6}/${Tp} = ${n((Lam * 1e-6) / Tp * 1e5, 1)}$ pcm.`, `$\\Lambda/T = ${Lam} \\times 10^{-6}/${Tp} = ${n((Lam * 1e-6) / Tp * 1e5, 1)}$ pcm です。`], [`$\\rho = 650 + ${n((Lam * 1e-6) / Tp * 1e5, 1)} = ${n(rho * 1e5, 1)}$ pcm: only a little above one dollar, and already too fast for any control.`, `$\\rho = 650 + ${n((Lam * 1e-6) / Tp * 1e5, 1)} = ${n(rho * 1e5, 1)}$ pcm です。1 ドルをわずかに超えただけで、すでにどんな制御にも速すぎます。`]],
        set: { Lam },
      };
    },
  ];

  /* ---------------- moderation-feedback ---------------- */
  const alpha = (A) => ((A - 1) / (A + 1)) ** 2, xi = (A) => (A === 1 ? 1 : 1 + (alpha(A) * Math.log(alpha(A))) / (1 - alpha(A)));
  const NUC = [['hydrogen', '水素', 1], ['deuterium', '重水素', 2], ['beryllium', 'ベリリウム', 9], ['carbon', '炭素', 12], ['oxygen', '酸素', 16]];
  Q['moderation-feedback'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const eta = r.step(1.6, 2.05, 0.01), eps = r.step(1.02, 1.06, 0.01), p = r.step(0.7, 0.9, 0.01), f = r.step(0.8, 0.97, 0.01), k = eta * eps * p * f;
        return {
          q: [`A lattice has $\\eta = ${n(eta, 2)}$, $\\varepsilon = ${n(eps, 2)}$, $p = ${n(p, 2)}$ and $f = ${n(f, 2)}$. What is $k_\\infty$? Three decimals.`, `ある格子の $\\eta = ${n(eta, 2)}$、$\\varepsilon = ${n(eps, 2)}$、$p = ${n(p, 2)}$、$f = ${n(f, 2)}$ です。$k_\\infty$ はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: k, tol: 0.0006 },
          hint: ['The four factors multiply.', '4 つの因子を掛け合わせます。'],
          sol: [[`$k_\\infty = ${n(eta, 2)} \\times ${n(eps, 2)} \\times ${n(p, 2)} \\times ${n(f, 2)}$.`, `$k_\\infty = ${n(eta, 2)} \\times ${n(eps, 2)} \\times ${n(p, 2)} \\times ${n(f, 2)}$ です。`], [`$= ${n(k, 3)}$.`, `$= ${n(k, 3)}$ です。`]],
        };
      }
      if (form === 1) {
        const nu = r.pick(NUC.slice(0, 4)), E0 = r.pick([1, 2, 5]) * 1e6, Et = r.pick([0.025, 1, 10]), c = Math.log(E0 / Et) / xi(nu[2]);
        return {
          q: [`On average, how many collisions with ${nu[0]} ($\\xi = ${n(xi(nu[2]), 4)}$) slow a neutron from $${sig(E0, 2)}$ eV to $${Et}$ eV?`, `${nu[1]}（$\\xi = ${n(xi(nu[2]), 4)}$）との衝突で、中性子を $${sig(E0, 2)}$ eV から $${Et}$ eV まで減速させるには、平均で何回の衝突が必要ですか。`],
          a: { type: 'num', v: c, rel: 0.01 },
          hint: ['Each collision lowers $\\ln E$ by $\\xi$ on average.', '各衝突で $\\ln E$ は平均 $\\xi$ だけ下がります。'],
          sol: [[`$\\ln(E_0/E) = ${n(Math.log(E0 / Et), 3)}$.`, `$\\ln(E_0/E) = ${n(Math.log(E0 / Et), 3)}$ です。`], [`$\\bar n = ${n(Math.log(E0 / Et), 3)}/${n(xi(nu[2]), 4)} = ${n(c, 1)}$.`, `$\\bar n = ${n(Math.log(E0 / Et), 3)}/${n(xi(nu[2]), 4)} = ${n(c, 1)}$ です。`]],
        };
      }
      return {
        q: ['In an undermoderated PWR, the water temperature rises. What happens to $k$?', '減速不足の PWR で、水温が上がります。$k$ はどうなりますか。'],
        a: { type: 'choice', opts: [['it falls, because there is less water per uranium atom', 'ウラン原子あたりの水が減るので、下がる'], ['it rises, because hot water moderates better', '熱い水はよく減速するので、上がる'], ['it does not change', '変わらない'], ['it rises, because the fuel expands', '燃料が膨張するので、上がる']], v: 0 },
        hint: ['Water expands as it heats.', '水は熱くなると膨張します。'],
        sol: [['Hotter water is less dense, so fewer hydrogen atoms sit next to each uranium atom.', '熱い水は密度が低いので、ウラン原子 1 個のそばにある水素原子が減ります。'], ['On the undermoderated side $k_\\infty$ rises with the water fraction, so it falls: a negative moderator coefficient.', '減速不足の側では $k_\\infty$ は水の割合とともに増えるので、ここでは下がります。負の減速材温度係数です。']],
        set: { Tm: 320 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const nu = r.pick(NUC.slice(1)), E = r.pick([1, 2, 10, 100, 1000]), Em = alpha(nu[2]) * E;
        return {
          q: [`A neutron of $${E}$ eV scatters elastically off ${nu[0]} ($A = ${nu[2]}$). What is the lowest energy it can have afterwards? In eV.`, `$${E}$ eV の中性子が${nu[1]}（$A = ${nu[2]}$）で弾性散乱します。散乱後にとりうる最も低いエネルギーは何 eV ですか。`],
          a: { type: 'num', v: Em, rel: 0.005, unit: ['eV', 'eV'] },
          hint: ['A head-on collision leaves $\\alpha E$ with $\\alpha = ((A - 1)/(A + 1))^2$.', '正面衝突では $\\alpha = ((A - 1)/(A + 1))^2$ として $\\alpha E$ が残ります。'],
          sol: [[`$\\alpha = (${nu[2] - 1}/${nu[2] + 1})^2 = ${n(alpha(nu[2]), 4)}$.`, `$\\alpha = (${nu[2] - 1}/${nu[2] + 1})^2 = ${n(alpha(nu[2]), 4)}$ です。`], [`$E_{\\min} = ${n(Em, 4)}$ eV. For hydrogen $\\alpha = 0$: one collision can stop the neutron.`, `$E_{\\min} = ${n(Em, 4)}$ eV です。水素では $\\alpha = 0$ で、1 回の衝突で中性子を止められます。`]],
        };
      }
      if (form === 1) {
        const a = r.step(-60, -10, 1), dT = r.step(2, 15, 1), d = a * dT;
        return {
          q: [`The moderator temperature coefficient is $${a}$ pcm/K. The coolant warms by $${dT}$ K. What reactivity does this add? In pcm.`, `減速材温度係数は $${a}$ pcm/K です。冷却材が $${dT}$ K 温まります。加わる反応度は何 pcm ですか。`],
          a: { type: 'num', v: d, tol: 0.5, unit: ['pcm', 'pcm'] },
          hint: ['Multiply the coefficient by the temperature change.', '係数に温度変化を掛けます。'],
          sol: [[`$\\Delta\\rho = ${a} \\times ${dT}$.`, `$\\Delta\\rho = ${a} \\times ${dT}$ です。`], [`$= ${d}$ pcm: the core pulls its own reactivity down as it heats.`, `$= ${d}$ pcm です。炉心は熱くなると、自分の反応度を引き下げます。`]],
        };
      }
      const sU = r.step(25, 35, 0.5), x = r.step(3, 6, 0.1), ppm = r.step(0, 1500, 100), sB = 0.5 * ppm * 1e-6 * (18.015 / 10.81) * 767, f = sU / (sU + x * (0.332 + sB));
      return {
        q: [`Per uranium atom the fuel absorbs $${n(sU, 1)}$ b. There are $${n(x, 1)}$ hydrogen atoms per uranium atom, each absorbing $0.332$ b, plus boron worth $${n(sB, 4)}$ b per hydrogen atom. What is the thermal utilization $f$? Three decimals.`, `ウラン原子 1 個あたり、燃料は $${n(sU, 1)}$ b を吸収します。ウラン原子 1 個あたり水素原子が $${n(x, 1)}$ 個あり、それぞれ $0.332$ b を吸収し、さらに水素原子 1 個あたり $${n(sB, 4)}$ b のホウ素があります。熱中性子利用率 $f$ はいくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: f, tol: 0.0006 },
        hint: ['$f$ is the fuel’s share of all thermal absorption.', '$f$ は、熱中性子吸収全体のうち燃料が占める割合です。'],
        sol: [[`Moderator absorption per U: $${n(x, 1)} \\times ${n(0.332 + sB, 4)} = ${n(x * (0.332 + sB), 3)}$ b.`, `U あたりの減速材の吸収は $${n(x, 1)} \\times ${n(0.332 + sB, 4)} = ${n(x * (0.332 + sB), 3)}$ b です。`], [`$f = ${n(sU, 1)}/${n(sU + x * (0.332 + sB), 3)} = ${n(f, 3)}$.`, `$f = ${n(sU, 1)}/${n(sU + x * (0.332 + sB), 3)} = ${n(f, 3)}$ です。`]],
        set: { ppm },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const nu = r.pick(NUC.slice(1)), A = nu[2], al = alpha(A), x = xi(A);
        return {
          q: [`What is the mean logarithmic energy loss per collision, $\\xi = 1 + \\alpha\\ln\\alpha/(1 - \\alpha)$, for ${nu[0]} ($A = ${A}$)? Four decimals.`, `${nu[1]}（$A = ${A}$）について、衝突 1 回あたりの平均対数エネルギー損失 $\\xi = 1 + \\alpha\\ln\\alpha/(1 - \\alpha)$ はいくらですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: x, tol: 0.00006 },
          hint: ['Find $\\alpha = ((A - 1)/(A + 1))^2$ first.', 'まず $\\alpha = ((A - 1)/(A + 1))^2$ を求めます。'],
          sol: [[`$\\alpha = ${n(al, 5)}$, $\\ln\\alpha = ${n(Math.log(al), 5)}$.`, `$\\alpha = ${n(al, 5)}$、$\\ln\\alpha = ${n(Math.log(al), 5)}$ です。`], [`$\\xi = 1 + ${n(al, 5)} \\times (${n(Math.log(al), 5)})/${n(1 - al, 5)} = ${n(x, 4)}$, so about $${n(Math.log(2e6 / 0.025) / x, 0)}$ collisions thermalize a fission neutron.`, `$\\xi = 1 + ${n(al, 5)} \\times (${n(Math.log(al), 5)})/${n(1 - al, 5)} = ${n(x, 4)}$ なので、核分裂中性子の熱化には約 $${n(Math.log(2e6 / 0.025) / x, 0)}$ 回の衝突が必要です。`]],
        };
      }
      if (form === 1) {
        const sU = r.pick([28, 29.8, 31, 33]), sH = r.pick([0.332, 0.4, 0.5, 0.6]);
        return {
          q: [`Per uranium atom the fuel absorbs $${sU}$ b, and each hydrogen atom absorbs $${sH}$ b. Write the thermal utilization $f$ as a function of $x = N_H/N_U$.`, `ウラン原子 1 個あたり燃料は $${sU}$ b を吸収し、水素原子 1 個は $${sH}$ b を吸収します。熱中性子利用率 $f$ を $x = N_H/N_U$ の関数として書いてください。`],
          a: { type: 'expr', v: `${sU}/(${sU}+${sH}*x)`, vars: ['x'], dom: { x: [0.5, 15] }, lhs: ['$f =$', '$f =$'] },
          hint: ['Absorption in each material is its number of atoms times its cross section.', '各物質の吸収は、原子の数に断面積を掛けたものです。'],
          sol: [[`Per uranium atom: fuel $${sU}$ b, water $${sH}x$ b.`, `ウラン原子 1 個あたり、燃料は $${sU}$ b、水は $${sH}x$ b です。`], [`$f = ${sU}/(${sU} + ${sH}x)$, falling as water is added, while $p$ rises: their product has a maximum.`, `$f = ${sU}/(${sU} + ${sH}x)$ で、水を加えると下がり、一方で $p$ は上がるので、その積には最大があります。`]],
        };
      }
      const rho = r.step(50, 400, 10), a = r.step(-60, -15, 1), dop = r.step(-4, -1.5, 0.1), Tm = rho / -a;
      return {
        q: [`A reactivity of $${rho}$ pcm is inserted. If only the moderator heats, with a coefficient of $${a}$ pcm/K, by how much must its temperature rise to cancel it? In K.`, `$${rho}$ pcm の反応度が加わります。係数 $${a}$ pcm/K で減速材だけが温まるとすると、それを打ち消すには温度が何 K 上がる必要がありますか。`],
        a: { type: 'num', v: Tm, rel: 0.005, unit: ['K', 'K'] },
        hint: ['Solve $\\alpha\\,\\Delta T = -\\rho$.', '$\\alpha\\,\\Delta T = -\\rho$ を解きます。'],
        sol: [[`$\\Delta T = ${rho}/${-a} = ${n(Tm, 2)}$ K.`, `$\\Delta T = ${rho}/${-a} = ${n(Tm, 2)}$ K です。`], [`The fuel, with its Doppler coefficient near $${n(dop, 1)}$ pcm/K, heats faster and acts first, within a fraction of a second.`, `ドップラー係数が $${n(dop, 1)}$ pcm/K 程度の燃料はより速く温まり、1 秒に満たないうちに先にはたらきます。`]],
      };
    },
  ];
})();
