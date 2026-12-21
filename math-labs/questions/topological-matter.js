'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI, DEG = PI / 180, RK = 25812.80745, E_H = 2.417989242e14, HW1 = 1.15767636e-4 / 0.067 * 1000;

  /* ---------------- berry-phase-spin ---------------- */
  Q['berry-phase-spin'] = [
    (r) => {
      const form = r.int(0, 1), th = r.pick([30, 45, 60, 90, 120, 135, 150]), Om = 2 * PI * (1 - Math.cos(th * DEG));
      if (form === 0) return {
        q: [`A field direction goes once round a cone of half-angle $${th}^\\circ$. What solid angle does it sweep out? In steradians, three decimals.`, `磁場の向きが半頂角 $${th}^\\circ$ の円錐を 1 周します。掃く立体角はいくらですか。ステラジアンで、小数第 3 位まで答えてください。`],
        a: { type: 'num', v: Om, tol: 0.0006, unit: ['sr', 'sr'] },
        hint: ['The cap of a unit sphere inside a cone of half-angle $\\theta$ has area $2\\pi(1 - \\cos\\theta)$.', '半頂角 $\\theta$ の円錐の内側にある単位球の帽子の面積は $2\\pi(1 - \\cos\\theta)$ です。'],
        sol: [[`$\\Omega = 2\\pi(1 - \\cos ${th}^\\circ) = 2\\pi \\times ${n(1 - Math.cos(th * DEG), 4)}$.`, `$\\Omega = 2\\pi(1 - \\cos ${th}^\\circ) = 2\\pi \\times ${n(1 - Math.cos(th * DEG), 4)}$ です。`], [`$\\Omega = ${n(Om, 3)}$ sr, ${n(Om / (4 * PI), 3)} of the whole sphere.`, `$\\Omega = ${n(Om, 3)}$ sr で、球全体の ${n(Om / (4 * PI), 3)} です。`]],
        set: { theta: th },
      };
      const k = r.pick([2, 3, 4, 6]), Om2 = (4 * PI) / k, g = -Om2 / 2;
      return {
        q: [`The field direction of a spin one half encloses $1/${k}$ of the whole sphere, $\\Omega = 4\\pi/${k}$. What is the Berry phase of the spin state that follows it? Three decimals.`, `スピン 1/2 の磁場の向きが球全体の $1/${k}$、つまり $\\Omega = 4\\pi/${k}$ を囲みます。それに従うスピン状態のベリー位相はいくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: g, tol: 0.0006, show: `-2\\pi/${k}` },
        hint: ['For spin one half the Berry phase is minus half the solid angle.', 'スピン 1/2 では、ベリー位相は立体角の 2 分の 1 にマイナスをつけたものです。'],
        sol: [[`$\\gamma = -\\Omega/2 = -2\\pi/${k}$.`, `$\\gamma = -\\Omega/2 = -2\\pi/${k}$ です。`], [`$\\gamma = ${n(g, 3)}$, whatever the speed of the turn, provided it is slow.`, `$\\gamma = ${n(g, 3)}$ で、ゆっくり回す限り、回す速さにはよりません。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const th = r.int(10, 170), g = -PI * (1 - Math.cos(th * DEG));
        return {
          q: [`A spin one half follows a field that turns slowly round a cone of half-angle $${th}^\\circ$. What Berry phase does it pick up in one turn? In radians, three decimals (between $-2\\pi$ and 0).`, `スピン 1/2 が、半頂角 $${th}^\\circ$ の円錐に沿ってゆっくり回る磁場に従います。1 周で得るベリー位相はいくらですか。ラジアンで、小数第 3 位まで答えてください（$-2\\pi$ から 0 の間）。`],
          a: { type: 'num', v: g, tol: 0.0006 },
          hint: ['$\\gamma = -\\tfrac12\\Omega$ with $\\Omega = 2\\pi(1 - \\cos\\theta)$.', '$\\Omega = 2\\pi(1 - \\cos\\theta)$ として $\\gamma = -\\tfrac12\\Omega$ です。'],
          sol: [[`$\\Omega = 2\\pi(1 - \\cos ${th}^\\circ) = ${n(2 * PI * (1 - Math.cos(th * DEG)), 4)}$ sr.`, `$\\Omega = 2\\pi(1 - \\cos ${th}^\\circ) = ${n(2 * PI * (1 - Math.cos(th * DEG)), 4)}$ sr です。`], [`$\\gamma = -\\pi(1 - \\cos ${th}^\\circ) = ${n(g, 3)}$ rad.`, `$\\gamma = -\\pi(1 - \\cos ${th}^\\circ) = ${n(g, 3)}$ rad です。`]],
          set: { theta: th },
        };
      }
      if (form === 1) {
        const fr = r.pick([[1, 4], [1, 3], [1, 2], [2, 3], [3, 4]]), g = (-PI * fr[0]) / fr[1], th = Math.acos(1 - fr[0] / fr[1]) / DEG;
        return {
          q: [`What cone half-angle gives a spin one half a Berry phase of $-${fr[0] === 1 ? '' : fr[0]}\\pi/${fr[1]}$? In degrees, one decimal.`, `スピン 1/2 にベリー位相 $-${fr[0] === 1 ? '' : fr[0]}\\pi/${fr[1]}$ を与える円錐の半頂角はいくらですか。度で、小数第 1 位まで答えてください。`],
          a: { type: 'num', v: th, tol: 0.06, unit: ['°', '°'] },
          hint: ['Set $\\pi(1 - \\cos\\theta)$ equal to the size of the phase and solve for $\\cos\\theta$.', '$\\pi(1 - \\cos\\theta)$ を位相の大きさに等しいとおき、$\\cos\\theta$ について解きます。'],
          sol: [[`$\\pi(1 - \\cos\\theta) = ${n(-g, 4)}$, so $\\cos\\theta = 1 - ${fr[0]}/${fr[1]} = ${n(1 - fr[0] / fr[1], 4)}$.`, `$\\pi(1 - \\cos\\theta) = ${n(-g, 4)}$ なので、$\\cos\\theta = 1 - ${fr[0]}/${fr[1]} = ${n(1 - fr[0] / fr[1], 4)}$ です。`], [`$\\theta = ${n(th, 1)}^\\circ$.`, `$\\theta = ${n(th, 1)}^\\circ$ です。`]],
          set: { theta: Math.round(th) },
        };
      }
      const th = r.pick([30, 45, 60, 90, 120]), eps = r.pick([0.05, 0.1, 0.2, 0.3, 0.5]), q = Math.sqrt(1 - 2 * eps * Math.cos(th * DEG) + eps * eps), Pm = (eps * Math.sin(th * DEG)) ** 2 / (q * q);
      return {
        q: [`A field turns round a cone of half-angle $${th}^\\circ$ at $\\varepsilon = ${eps}$ times the Larmor frequency. What is the largest probability of finding the spin reversed, $P_{\\max} = \\varepsilon^2\\sin^2\\theta/(1 - 2\\varepsilon\\cos\\theta + \\varepsilon^2)$? Four decimals.`, `磁場が半頂角 $${th}^\\circ$ の円錐に沿って、ラーモア周波数の $\\varepsilon = ${eps}$ 倍で回ります。スピンが反転して見つかる確率の最大値 $P_{\\max} = \\varepsilon^2\\sin^2\\theta/(1 - 2\\varepsilon\\cos\\theta + \\varepsilon^2)$ はいくらですか。小数第 4 位まで答えてください。`],
        a: { type: 'num', v: Pm, tol: 0.00006 },
        hint: ['Substitute; the denominator is the squared length of the effective field in the turning frame.', '代入します。分母は、回る座標系での実効磁場の長さの 2 乗です。'],
        sol: [[`Numerator $${eps}^2\\sin^2 ${th}^\\circ = ${n((eps * Math.sin(th * DEG)) ** 2, 5)}$; denominator $${n(q * q, 5)}$.`, `分子は $${eps}^2\\sin^2 ${th}^\\circ = ${n((eps * Math.sin(th * DEG)) ** 2, 5)}$、分母は $${n(q * q, 5)}$ です。`], [`$P_{\\max} = ${n(Pm, 4)}$: ${Pm < 0.01 ? 'the spin follows faithfully' : 'the spin no longer follows well'}.`, `$P_{\\max} = ${n(Pm, 4)}$ で、${Pm < 0.01 ? 'スピンは忠実についていきます' : 'スピンはもううまくついていきません'}。`]],
        set: { theta: th, eps },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['Write the Berry phase of a spin one half carried round a cone of half-angle $x$, as a function of $x$.', '半頂角 $x$ の円錐に沿って運ばれるスピン 1/2 のベリー位相を、$x$ の関数として書いてください。'],
        a: { type: 'expr', v: '-pi*(1-cos(x))', vars: ['x'], dom: { x: [0.2, 2.9] }, lhs: ['$\\gamma(x) =$', '$\\gamma(x) =$'] },
        hint: ['Minus half the solid angle of the cap.', '帽子の立体角の 2 分の 1 にマイナスをつけたものです。'],
        sol: [['The cap has $\\Omega = 2\\pi(1 - \\cos x)$.', '帽子は $\\Omega = 2\\pi(1 - \\cos x)$ です。'], ['$\\gamma = -\\Omega/2 = -\\pi(1 - \\cos x)$, which reaches $-\\pi$ on the equator, where the state returns with its sign reversed.', '$\\gamma = -\\Omega/2 = -\\pi(1 - \\cos x)$ で、赤道では $-\\pi$ になり、状態は符号が反転して戻ります。']],
      };
      if (form === 1) {
        const m = r.pick([1, 1.5, 2]), th = r.pick([60, 90, 120]), Om = 2 * PI * (1 - Math.cos(th * DEG)), g = -m * Om;
        return {
          q: [`For a spin in the state $m$ along the field, the Berry phase is $-m\\Omega$. A spin $${n(m, 1)}$ in its highest state follows a field round a cone of half-angle $${th}^\\circ$. What is its Berry phase? Three decimals.`, `磁場に沿って状態 $m$ にあるスピンのベリー位相は $-m\\Omega$ です。最も高い状態にあるスピン $${n(m, 1)}$ が、半頂角 $${th}^\\circ$ の円錐に沿って磁場に従います。ベリー位相はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: g, tol: 0.0006 },
          hint: ['The highest state has $m = s$; multiply the solid angle by it.', '最も高い状態は $m = s$ です。立体角にそれを掛けます。'],
          sol: [[`$\\Omega = 2\\pi(1 - \\cos ${th}^\\circ) = ${n(Om, 4)}$ sr.`, `$\\Omega = 2\\pi(1 - \\cos ${th}^\\circ) = ${n(Om, 4)}$ sr です。`], [`$\\gamma = -${n(m, 1)} \\times ${n(Om, 4)} = ${n(g, 3)}$: the monopole of Berry curvature has strength $m$, so a larger spin collects proportionally more phase.`, `$\\gamma = -${n(m, 1)} \\times ${n(Om, 4)} = ${n(g, 3)}$ です。ベリー曲率の単極子の強さが $m$ なので、大きなスピンほど比例して多くの位相を集めます。`]],
        };
      }
      const p = r.pick([0.001, 0.002, 0.005, 0.01, 0.02]), eps = Math.sqrt(p / (1 - p));
      return {
        q: [`On the equator ($\\theta = 90^\\circ$) the largest flip probability is $\\varepsilon^2/(1 + \\varepsilon^2)$. What is the fastest turning rate, as a fraction $\\varepsilon$ of the Larmor frequency, that keeps it at or below $${p}$? Four decimals.`, `赤道上（$\\theta = 90^\\circ$）では、反転確率の最大値は $\\varepsilon^2/(1 + \\varepsilon^2)$ です。それを $${p}$ 以下に保つ最も速い回転の速さは、ラーモア周波数の何倍 $\\varepsilon$ ですか。小数第 4 位まで答えてください。`],
        a: { type: 'num', v: eps, tol: 0.00006 },
        hint: ['Solve $\\varepsilon^2/(1 + \\varepsilon^2) = p$ for $\\varepsilon$.', '$\\varepsilon^2/(1 + \\varepsilon^2) = p$ を $\\varepsilon$ について解きます。'],
        sol: [[`$\\varepsilon^2 = p/(1 - p) = ${n(p / (1 - p), 6)}$.`, `$\\varepsilon^2 = p/(1 - p) = ${n(p / (1 - p), 6)}$ です。`], [`$\\varepsilon = ${n(eps, 4)}$: the field must turn about ${n(1 / eps, 0)} times slower than the spin precesses.`, `$\\varepsilon = ${n(eps, 4)}$ で、磁場はスピンの歳差運動より約 ${n(1 / eps, 0)} 倍ゆっくり回らなければなりません。`]],
        set: { theta: 90, eps: Math.min(1, Math.max(0.02, Math.round(eps * 100) / 100)) },
      };
    },
  ];

  /* ---------------- quantum-hall-plateaus ---------------- */
  Q['quantum-hall-plateaus'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const i = r.int(1, 8), R = RK / i / 1000;
        return {
          q: [`What is the Hall resistance on the plateau with $i = ${i}$? In k$\\Omega$, three decimals. Use $h/e^2 = 25\\,812.807\\ \\Omega$.`, `$i = ${i}$ のプラトーでのホール抵抗はいくらですか。k$\\Omega$ で、小数第 3 位まで答えてください。$h/e^2 = 25\\,812.807\\ \\Omega$ を使ってください。`],
          a: { type: 'num', v: R, tol: 0.0006, unit: ['kΩ', 'kΩ'] },
          hint: ['$R_{xy} = h/(ie^2)$.', '$R_{xy} = h/(ie^2)$ です。'],
          sol: [[`$R_{xy} = 25\\,812.807/${i}\\ \\Omega$.`, `$R_{xy} = 25\\,812.807/${i}\\ \\Omega$ です。`], [`$R_{xy} = ${n(R, 3)}$ k$\\Omega$, the same in every sample, whatever its impurities or shape.`, `$R_{xy} = ${n(R, 3)}$ k$\\Omega$ で、不純物や形によらず、どの試料でも同じです。`]],
        };
      }
      const dens = r.step(1, 6, 0.5), B = r.step(1, 12, 0.5), nu = (dens * 1e15) / (E_H * B);
      return {
        q: [`An electron sheet of density $${n(dens, 1)} \\times 10^{15}\\ \\mathrm{m^{-2}}$ is in a field of $${n(B, 1)}$ T. What is the filling factor $\\nu = nh/(eB)$? Two decimals; $e/h = 2.418 \\times 10^{14}\\ \\mathrm{T^{-1}\\,m^{-2}}$.`, `密度 $${n(dens, 1)} \\times 10^{15}\\ \\mathrm{m^{-2}}$ の電子シートが $${n(B, 1)}$ T の磁場の中にあります。占有率 $\\nu = nh/(eB)$ はいくらですか。小数第 2 位まで答えてください。$e/h = 2.418 \\times 10^{14}\\ \\mathrm{T^{-1}\\,m^{-2}}$ です。`],
        a: { type: 'num', v: nu, tol: 0.006 },
        hint: ['Each level holds $eB/h$ electrons per unit area for each spin; divide the density by that.', '各準位はスピン 1 つにつき単位面積あたり $eB/h$ 個の電子を収めます。密度をそれで割ります。'],
        sol: [[`$eB/h = 2.418 \\times 10^{14} \\times ${n(B, 1)} = ${sig(E_H * B, 4)}\\ \\mathrm{m^{-2}}$.`, `$eB/h = 2.418 \\times 10^{14} \\times ${n(B, 1)} = ${sig(E_H * B, 4)}\\ \\mathrm{m^{-2}}$ です。`], [`$\\nu = ${n(dens, 1)} \\times 10^{15}/${sig(E_H * B, 4)} = ${n(nu, 2)}$ filled spin levels.`, `$\\nu = ${n(dens, 1)} \\times 10^{15}/${sig(E_H * B, 4)} = ${n(nu, 2)}$ で、それだけのスピン準位が詰まっています。`]],
        set: B <= 14 && B >= 0.5 ? { B, n: dens } : undefined,
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const B = r.step(1, 14, 0.5), hw = HW1 * B;
        return {
          q: [`In GaAs the effective mass is $0.067\\,m_e$. What is the cyclotron energy $\\hbar\\omega_c = \\hbar eB/m^*$ at $${n(B, 1)}$ T? In meV, two decimals ($\\hbar e/m_e = 0.11577$ meV/T).`, `GaAs の有効質量は $0.067\\,m_e$ です。$${n(B, 1)}$ T でのサイクロトロンエネルギー $\\hbar\\omega_c = \\hbar eB/m^*$ はいくらですか。meV で、小数第 2 位まで答えてください（$\\hbar e/m_e = 0.11577$ meV/T）。`],
          a: { type: 'num', v: hw, tol: 0.006, unit: ['meV', 'meV'] },
          hint: ['Divide by the effective-mass ratio and multiply by the field.', '有効質量の比で割り、磁場を掛けます。'],
          sol: [[`$\\hbar e/m^* = 0.11577/0.067 = 1.728$ meV/T.`, `$\\hbar e/m^* = 0.11577/0.067 = 1.728$ meV/T です。`], [`$\\hbar\\omega_c = 1.728 \\times ${n(B, 1)} = ${n(hw, 2)}$ meV, about ${n(hw / 0.0862, 0)} K in temperature units, which is why the plateaus survive at liquid-helium temperatures.`, `$\\hbar\\omega_c = 1.728 \\times ${n(B, 1)} = ${n(hw, 2)}$ meV で、温度に直すと約 ${n(hw / 0.0862, 0)} K です。液体ヘリウムの温度でプラトーが保たれるのはこのためです。`]],
          set: { B },
        };
      }
      if (form === 1) {
        const dens = r.step(1.5, 6, 0.5), i = r.pick([2, 4, 6]), B = (dens * 1e15) / (E_H * i);
        return {
          q: [`At what field is the filling factor of a sheet with $n = ${n(dens, 1)} \\times 10^{15}\\ \\mathrm{m^{-2}}$ exactly $\\nu = ${i}$? In tesla, two decimals.`, `$n = ${n(dens, 1)} \\times 10^{15}\\ \\mathrm{m^{-2}}$ のシートの占有率がちょうど $\\nu = ${i}$ になる磁場はいくらですか。テスラで、小数第 2 位まで答えてください。`],
          a: { type: 'num', v: B, tol: 0.006, unit: ['T', 'T'] },
          hint: ['Solve $\\nu = nh/(eB)$ for $B$.', '$\\nu = nh/(eB)$ を $B$ について解きます。'],
          sol: [[`$B = nh/(e\\nu) = ${n(dens, 1)} \\times 10^{15}/(2.418 \\times 10^{14} \\times ${i})$.`, `$B = nh/(e\\nu) = ${n(dens, 1)} \\times 10^{15}/(2.418 \\times 10^{14} \\times ${i})$ です。`], [`$B = ${n(B, 2)}$ T: the middle of the $i = ${i}$ plateau, where the classical line $B/(ne)$ crosses $h/(${i}e^2)$.`, `$B = ${n(B, 2)}$ T で、$i = ${i}$ のプラトーの中ほどです。そこで古典的な直線 $B/(ne)$ が $h/(${i}e^2)$ と交わります。`]],
          set: B >= 0.5 && B <= 14 ? { B: Math.round(B * 20) / 20, n: dens } : { n: dens },
        };
      }
      const dens = r.step(1, 6, 0.5), B = r.step(0.5, 10, 0.5), R = B / (dens * 1e15 * 1.602176634e-19);
      return {
        q: [`Far from any plateau, the Hall resistance follows the classical $R_{xy} = B/(ne)$. What is it at $${n(B, 1)}$ T for $n = ${n(dens, 1)} \\times 10^{15}\\ \\mathrm{m^{-2}}$? In k$\\Omega$, two decimals.`, `プラトーから離れた所では、ホール抵抗は古典的な $R_{xy} = B/(ne)$ に従います。$n = ${n(dens, 1)} \\times 10^{15}\\ \\mathrm{m^{-2}}$ で $${n(B, 1)}$ T のときはいくらですか。k$\\Omega$ で、小数第 2 位まで答えてください。`],
        a: { type: 'num', v: R / 1000, tol: 0.006, unit: ['kΩ', 'kΩ'] },
        hint: ['$ne = n \\times 1.602 \\times 10^{-19}$ C/m².', '$ne = n \\times 1.602 \\times 10^{-19}$ C/m² です。'],
        sol: [[`$ne = ${n(dens, 1)} \\times 10^{15} \\times 1.602 \\times 10^{-19} = ${sig(dens * 1e15 * 1.602176634e-19, 4)}$ C/m².`, `$ne = ${n(dens, 1)} \\times 10^{15} \\times 1.602 \\times 10^{-19} = ${sig(dens * 1e15 * 1.602176634e-19, 4)}$ C/m² です。`], [`$R_{xy} = ${n(B, 1)}/${sig(dens * 1e15 * 1.602176634e-19, 4)} = ${n(R / 1000, 2)}$ k$\\Omega$; a lower density gives a steeper line.`, `$R_{xy} = ${n(B, 1)}/${sig(dens * 1e15 * 1.602176634e-19, 4)} = ${n(R / 1000, 2)}$ k$\\Omega$ です。密度が低いほど直線は急になります。`]],
        set: { B, n: dens },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const dens = r.step(1.5, 6, 0.5), d = (2 * E_H) / (dens * 1e15);
        return {
          q: [`Successive spin-degenerate plateaus ($\\nu = 2, 4, 6, \\dots$) are equally spaced in $1/B$. For $n = ${n(dens, 1)} \\times 10^{15}\\ \\mathrm{m^{-2}}$, what is the spacing $\\Delta(1/B)$? In $\\mathrm{T^{-1}}$, four decimals.`, `スピン縮退したプラトー（$\\nu = 2, 4, 6, \\dots$）は、$1/B$ について等間隔に並びます。$n = ${n(dens, 1)} \\times 10^{15}\\ \\mathrm{m^{-2}}$ のとき、間隔 $\\Delta(1/B)$ はいくらですか。$\\mathrm{T^{-1}}$ で、小数第 4 位まで答えてください。`],
          a: { type: 'num', v: d, tol: 0.00006, unit: ['1/T', '1/T'] },
          hint: ['$1/B = h\\nu/(ne)$; $\\nu$ steps by 2.', '$1/B = h\\nu/(ne)$ で、$\\nu$ は 2 ずつ変わります。'],
          sol: [[`$1/B = \\nu/(n\\,h^{-1}e) $, so a step of 2 in $\\nu$ is $\\Delta(1/B) = 2e/(nh)$.`, `$1/B = \\nu/(n\\,h^{-1}e)$ なので、$\\nu$ が 2 変わると $\\Delta(1/B) = 2e/(nh)$ です。`], [`$\\Delta(1/B) = 2 \\times 2.418 \\times 10^{14}/(${n(dens, 1)} \\times 10^{15}) = ${n(d, 4)}\\ \\mathrm{T^{-1}}$. Measuring this period is how the density of a sample is found.`, `$\\Delta(1/B) = 2 \\times 2.418 \\times 10^{14}/(${n(dens, 1)} \\times 10^{15}) = ${n(d, 4)}\\ \\mathrm{T^{-1}}$ です。この周期を測ることで、試料の密度がわかります。`]],
          set: { n: dens },
        };
      }
      if (form === 1) {
        const i = r.pick([2, 4, 6]), B = r.step(2, 9, 0.5), dens = (i * E_H * B) / 1e15;
        return {
          q: [`The center of the $i = ${i}$ plateau, where $R_{xy}$ meets the classical line, is at $${n(B, 1)}$ T. What is the electron density? In units of $10^{15}\\ \\mathrm{m^{-2}}$, three decimals.`, `$R_{xy}$ が古典的な直線と交わる $i = ${i}$ のプラトーの中心が $${n(B, 1)}$ T にあります。電子密度はいくらですか。$10^{15}\\ \\mathrm{m^{-2}}$ を単位として、小数第 3 位まで答えてください。`],
          a: { type: 'num', v: dens, tol: 0.0006 },
          hint: ['At the center $\\nu = i$ exactly, so $n = i\\,eB/h$.', '中心ではちょうど $\\nu = i$ なので、$n = i\\,eB/h$ です。'],
          sol: [[`$n = ${i} \\times 2.418 \\times 10^{14} \\times ${n(B, 1)}$.`, `$n = ${i} \\times 2.418 \\times 10^{14} \\times ${n(B, 1)}$ です。`], [`$n = ${n(dens, 3)} \\times 10^{15}\\ \\mathrm{m^{-2}}$: the plateau gives the density without knowing the sample’s size.`, `$n = ${n(dens, 3)} \\times 10^{15}\\ \\mathrm{m^{-2}}$ です。プラトーからは、試料の大きさを知らなくても密度がわかります。`]],
        };
      }
      const k = r.int(0, 2), opts = [
        ['The plateaus keep the same values and become wider in field.', 'プラトーは同じ値のまま、磁場の方向に広くなる。'],
        ['The plateau values shift down in proportion to the impurity density.', 'プラトーの値が不純物の密度に比例して下がる。'],
        ['The plateaus disappear, because scattering always adds resistance.', '散乱は常に抵抗を増やすので、プラトーは消える。'],
        ['The Hall resistance follows the classical line more closely.', 'ホール抵抗が古典的な直線により近く従う。'],
      ];
      return {
        q: [[`A second sample is made with somewhat more impurities, though its levels are still resolved. What happens to the quantum Hall plateaus?`, `少し不純物の多い 2 つ目の試料を作りました。それでも準位は分かれています。量子ホールのプラトーはどうなりますか。`], [`Disorder broadens each Landau level. If it is increased moderately, what happens to the Hall plateaus?`, `乱れは各ランダウ準位を広げます。乱れを適度に増やすと、ホールのプラトーはどうなりますか。`], [`Why is a quantum Hall sample used as a resistance standard even though no two samples have the same impurities? Pick the observation that justifies it.`, `2 つの試料の不純物が同じになることはないのに、量子ホール試料が抵抗の標準に使われるのはなぜですか。それを正当化する観察を選んでください。`]][k],
        a: { type: 'choice', opts, v: 0 },
        hint: ['Which states carry current across the sample, and which only fill up?', '試料を横切る電流を運ぶのはどの状態で、詰まっていくだけなのはどの状態ですか。'],
        sol: [['More disorder localizes more states in the tails of each level, so the Fermi energy spends a wider range of field among localized states.', '乱れが増えると、各準位のすその状態がより多く局在し、フェルミエネルギーが局在した状態の中にとどまる磁場の範囲が広がります。'], ['The value on a plateau counts filled extended states, a Chern number, so it cannot change: $h/(ie^2)$ exactly, only over a wider range.', 'プラトーの値は詰まった広がった状態の数、つまりチャーン数を数えるので変わりません。正確に $h/(ie^2)$ のまま、より広い範囲にわたるだけです。']],
      };
    },
  ];

  /* ---------------- ssh-edge-states ---------------- */
  Q['ssh-edge-states'] = [
    (r) => {
      const form = r.int(0, 1), v = r.pick([0.2, 0.3, 0.5, 0.7, 0.8, 1.2, 1.3, 1.5, 1.8]);
      if (form === 0) return {
        q: [`An SSH chain has $v = ${v}\\,w$. What is the winding number of $\\mathbf d(k)$ around the origin?`, `SSH 鎖で $v = ${v}\\,w$ です。$\\mathbf d(k)$ の原点の周りの巻き数はいくつですか。`],
        a: { type: 'int', v: v < 1 ? 1 : 0 },
        hint: ['The loop is a circle of radius $w$ centered at $v$. Does it enclose the origin?', 'ループは中心 $v$、半径 $w$ の円です。原点を囲んでいますか。'],
        sol: [[`The circle runs from $${n(v - 1, 2)}\\,w$ to $${n(v + 1, 2)}\\,w$ along the axis.`, `円は軸に沿って $${n(v - 1, 2)}\\,w$ から $${n(v + 1, 2)}\\,w$ まで広がります。`], [v < 1 ? 'It encloses the origin once: $W = 1$, and the open chain has end states.' : 'It misses the origin: $W = 0$, and the open chain has no end states.', v < 1 ? '原点を 1 回囲むので $W = 1$ で、開いた鎖には端状態があります。' : '原点を囲まないので $W = 0$ で、開いた鎖には端状態がありません。']],
        set: { v },
      };
      return {
        q: [`What is the bulk energy gap of an SSH chain with $v = ${v}\\,w$? In units of $w$.`, `$v = ${v}\\,w$ の SSH 鎖のバルクのエネルギーギャップはいくらですか。$w$ を単位として答えてください。`],
        a: { type: 'num', v: 2 * Math.abs(1 - v), tol: 0.005 },
        hint: ['The bands are closest at $k = \\pi$, where $|\\mathbf d| = |v - w|$.', 'バンドが最も近づくのは $k = \\pi$ で、そこでは $|\\mathbf d| = |v - w|$ です。'],
        sol: [[`At $k = \\pi$, $E = \\pm|v - w| = \\pm${n(Math.abs(1 - v), 2)}\\,w$.`, `$k = \\pi$ では $E = \\pm|v - w| = \\pm${n(Math.abs(1 - v), 2)}\\,w$ です。`], [`The gap is $2|w - v| = ${n(2 * Math.abs(1 - v), 2)}\\,w$; it would close only at $v = w$.`, `ギャップは $2|w - v| = ${n(2 * Math.abs(1 - v), 2)}\\,w$ で、閉じるのは $v = w$ のときだけです。`]],
        set: { v },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const v = r.pick([0.3, 0.4, 0.5, 0.6, 1.4, 1.6]), kd = r.pick([0, 60, 90, 120, 180]), E = Math.sqrt(v * v + 1 + 2 * v * Math.cos(kd * DEG));
        return {
          q: [`With $v = ${v}\\,w$, what is the upper band energy at $k = ${kd}^\\circ$ (that is, $${n(kd / 180, 3)}\\pi$)? In units of $w$, three decimals.`, `$v = ${v}\\,w$ のとき、$k = ${kd}^\\circ$（つまり $${n(kd / 180, 3)}\\pi$）での上のバンドのエネルギーはいくらですか。$w$ を単位として、小数第 3 位まで答えてください。`],
          a: { type: 'num', v: E, tol: 0.0006 },
          hint: ['$E = \\sqrt{v^2 + w^2 + 2vw\\cos k}$.', '$E = \\sqrt{v^2 + w^2 + 2vw\\cos k}$ です。'],
          sol: [[`$E^2 = ${v}^2 + 1 + 2 \\times ${v} \\times ${n(Math.cos(kd * DEG), 4)} = ${n(E * E, 4)}$.`, `$E^2 = ${v}^2 + 1 + 2 \\times ${v} \\times ${n(Math.cos(kd * DEG), 4)} = ${n(E * E, 4)}$ です。`], [`$E = ${n(E, 3)}\\,w$, the length of $\\mathbf d(k)$ at that momentum.`, `$E = ${n(E, 3)}\\,w$ で、その運動量での $\\mathbf d(k)$ の長さです。`]],
          set: { v },
        };
      }
      if (form === 1) {
        const v = r.pick([0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8]), xi = 1 / Math.log(1 / v);
        return {
          q: [`The end state of an SSH chain falls by a factor $v/w$ per cell. With $v = ${v}\\,w$, what is its decay length $\\xi = 1/\\ln(w/v)$, in cells? Two decimals.`, `SSH 鎖の端状態は、1 セルごとに $v/w$ 倍に減ります。$v = ${v}\\,w$ のとき、減衰長 $\\xi = 1/\\ln(w/v)$ は何セルですか。小数第 2 位まで答えてください。`],
          a: { type: 'num', v: xi, tol: 0.006 },
          hint: ['Write $(v/w)^j = e^{-j/\\xi}$.', '$(v/w)^j = e^{-j/\\xi}$ と書きます。'],
          sol: [[`$\\ln(w/v) = \\ln(1/${v}) = ${n(Math.log(1 / v), 4)}$.`, `$\\ln(w/v) = \\ln(1/${v}) = ${n(Math.log(1 / v), 4)}$ です。`], [`$\\xi = ${n(xi, 2)}$ cells; it diverges as $v \\to w$, where the end states merge into the bulk.`, `$\\xi = ${n(xi, 2)}$ セルです。$v \\to w$ で発散し、そこで端状態はバルクに溶け込みます。`]],
          set: { v },
        };
      }
      const v = r.pick([0.3, 0.4, 0.5, 0.6]), j = r.int(2, 6), ratio = Math.pow(v, 2 * j);
      return {
        q: [`An end state has A-site amplitude proportional to $(-v/w)^j$. With $v = ${v}\\,w$, what is the ratio of its probability on cell $${j}$ to that on cell 0? Give it to three significant figures.`, `端状態の A サイトでの振幅は $(-v/w)^j$ に比例します。$v = ${v}\\,w$ のとき、セル $${j}$ での確率とセル 0 での確率の比はいくらですか。有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: ratio, rel: 0.005 },
        hint: ['Probability is the square of the amplitude.', '確率は振幅の 2 乗です。'],
        sol: [[`$|\\psi_j|^2/|\\psi_0|^2 = (v/w)^{2j} = ${v}^{${2 * j}}$.`, `$|\\psi_j|^2/|\\psi_0|^2 = (v/w)^{2j} = ${v}^{${2 * j}}$ です。`], [`That is $${sig(ratio, 3)}$: the state is pinned to the end.`, `$${sig(ratio, 3)}$ で、状態は端に張りついています。`]],
        set: { v },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const v = r.pick([0.25, 0.5, 0.75, 1.5, 2]);
        return {
          q: [`With $w = 1$ and $v = ${v}$, write the upper band energy $E(k)$ of the SSH chain as a function of $k$.`, `$w = 1$、$v = ${v}$ のとき、SSH 鎖の上のバンドのエネルギー $E(k)$ を $k$ の関数として書いてください。`],
          a: { type: 'expr', v: `sqrt(${v}^2+1+2*${v}*cos(k))`, vars: ['k'], dom: { k: [-3, 3] }, lhs: ['$E(k) =$', '$E(k) =$'] },
          hint: ['$E = |v + we^{ik}|$.', '$E = |v + we^{ik}|$ です。'],
          sol: [['$|v + e^{ik}|^2 = (v + \\cos k)^2 + \\sin^2 k = v^2 + 1 + 2v\\cos k$.', '$|v + e^{ik}|^2 = (v + \\cos k)^2 + \\sin^2 k = v^2 + 1 + 2v\\cos k$ です。'], [`$E(k) = \\sqrt{${n(v * v + 1, 4)} + ${n(2 * v, 2)}\\cos k}$, smallest at $k = \\pi$ where it equals $${n(Math.abs(v - 1), 2)}$.`, `$E(k) = \\sqrt{${n(v * v + 1, 4)} + ${n(2 * v, 2)}\\cos k}$ で、$k = \\pi$ で最小になり、そこでは $${n(Math.abs(v - 1), 2)}$ です。`]],
          set: { v },
        };
      }
      if (form === 1) {
        const v = r.pick([0.3, 0.4, 0.5, 0.6, 0.7]), f = r.pick([1e-3, 1e-4, 1e-6]), j = Math.ceil(Math.log(f) / (2 * Math.log(v)));
        return {
          q: [`With $v = ${v}\\,w$, after how many whole cells has the end state’s probability fallen below $${n(f)}$ of its value at the end?`, `$v = ${v}\\,w$ のとき、端状態の確率が端での値の $${n(f)}$ 倍を下回るのは、何セル目からですか。整数で答えてください。`],
          a: { type: 'int', v: j },
          hint: ['Solve $(v/w)^{2j} < f$ for the smallest whole $j$.', '$(v/w)^{2j} < f$ を満たす最小の整数 $j$ を求めます。'],
          sol: [[`$2j\\ln(v/w) < \\ln f$ gives $j > \\ln f/(2\\ln ${v}) = ${n(Math.log(f) / (2 * Math.log(v)), 3)}$.`, `$2j\\ln(v/w) < \\ln f$ から $j > \\ln f/(2\\ln ${v}) = ${n(Math.log(f) / (2 * Math.log(v)), 3)}$ です。`], [`So $j = ${j}$ cells: a chain much longer than this keeps its two end states independent, and their energies are exponentially close to zero.`, `したがって $j = ${j}$ セルです。これよりずっと長い鎖では 2 つの端状態は互いに独立で、エネルギーは指数関数的にゼロに近くなります。`]],
          set: { v },
        };
      }
      const k = r.int(0, 1), opts = k === 0
        ? [['Making the hoppings slightly random while keeping every $v$ below every $w$', 'すべての $v$ をすべての $w$ より小さく保ったまま、ホッピングを少しでたらめにする'], ['Adding a potential $+m$ on A sites and $-m$ on B sites', 'A サイトに $+m$、B サイトに $-m$ のポテンシャルを加える'], ['Raising $v$ above $w$', '$v$ を $w$ より大きくする'], ['Adding a hopping between second neighbors on the same sublattice', '同じ副格子の第 2 近接の間にホッピングを加える']]
        : [['At $v = w$, where the gap closes', 'ギャップが閉じる $v = w$'], ['At $v = w/2$, where the edge state is most localized', '端状態が最も局在する $v = w/2$'], ['At $v = 0$, where the chain breaks into dimers', '鎖が 2 量体に分かれる $v = 0$'], ['Anywhere, as soon as the chain is cut open', '鎖を切って開けばどこでも']];
      return {
        q: k === 0 ? ['Which of these changes leaves the zero-energy end states of a topological SSH chain exactly at zero energy?', '次の変更のうち、トポロジカルな SSH 鎖のゼロエネルギーの端状態を、ちょうどゼロエネルギーのままにするのはどれですか。'] : ['As $v$ is increased from 0 to $2w$, where can the winding number change?', '$v$ を 0 から $2w$ まで増やすとき、巻き数が変わりうるのはどこですか。'],
        a: { type: 'choice', opts, v: 0 },
        hint: k === 0 ? ['Which change keeps the Hamiltonian purely off-diagonal between the sublattices and the gap open?', '副格子の間でハミルトニアンを純粋に非対角のまま保ち、ギャップを開いたままにするのはどれですか。'] : ['The winding number is an integer that can change only when $\\mathbf d(k)$ passes through the origin.', '巻き数は整数で、$\\mathbf d(k)$ が原点を通るときにしか変われません。'],
        sol: k === 0
          ? [['Random hoppings still connect only A to B, so chiral symmetry holds, and with every $v<w$ the gap stays open: the winding number cannot change.', 'でたらめなホッピングでも A と B を結ぶだけなのでカイラル対称性は保たれ、すべての $v<w$ ならギャップは開いたままで、巻き数は変われません。'], ['A staggered potential or a same-sublattice hopping breaks chiral symmetry and can shift the end states; raising $v$ past $w$ closes the gap and removes them.', '交互のポテンシャルや同じ副格子のホッピングはカイラル対称性を壊し、端状態をずらすことがあります。$v$ を $w$ より大きくするとギャップが閉じて端状態は消えます。']]
          : [['The loop $\\mathbf d(k)$ is a circle of radius $w$ centered at $v$; it touches the origin only when $v = w$.', 'ループ $\\mathbf d(k)$ は中心 $v$、半径 $w$ の円で、原点に触れるのは $v = w$ のときだけです。'], ['There the gap $2|w - v|$ is zero, the one place the integer can jump.', 'そこではギャップ $2|w - v|$ がゼロで、整数が飛びうるのはそこだけです。']],
        set: k === 1 ? { v: 1 } : { v: 0.5 },
      };
    },
  ];
})();
