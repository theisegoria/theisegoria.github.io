'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI, DEG = PI / 180, K = 1.267;
  const P2 = (th, dm2, LE) => Math.sin(2 * th) ** 2 * Math.sin(K * dm2 * LE) ** 2;
  const VCC = 7.63e-14;

  /* ---------------- nu-two-flavor ---------------- */
  Q['nu-two-flavor'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const th = r.pick([5, 10, 15, 20, 30, 33.5, 40, 45]), s = Math.sin(2 * th * DEG) ** 2;
        return {
          q: [`What is the largest probability that a $\\nu_e$ turns into $\\nu_\\mu$ if the mixing angle is $\\theta = ${th}^\\circ$? Three decimals.`, `混合角が $\\theta = ${th}^\\circ$ のとき、$\\nu_e$ が $\\nu_\\mu$ に変わる確率の最大値はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: s, tol: 0.0006 },
          hint: ['The oscillating factor $\\sin^2\\Delta$ reaches 1; what remains is the amplitude.', '振動する因子 $\\sin^2\\Delta$ は 1 に達します。残るのは振幅です。'],
          sol: [[`$\\sin^2 2\\theta = \\sin^2 ${n(2 * th, 1)}^\\circ = ${n(s, 3)}$.`, `$\\sin^2 2\\theta = \\sin^2 ${n(2 * th, 1)}^\\circ = ${n(s, 3)}$ です。`], [`On the flavor sphere the circle dips to a height of $\\cos 4\\theta = ${n(1 - 2 * s, 3)}$, never lower.`, `フレーバー球の上で、円は高さ $\\cos 4\\theta = ${n(1 - 2 * s, 3)}$ まで下がり、それより低くはなりません。`]],
          set: { theta: th, LE: 495 },
        };
      }
      const dm = r.pick([0.5, 1, 1.5, 2, 2.5, 3, 4]), fm = PI / (2 * K * dm * 1e-3);
      return {
        q: [`For $\\Delta m^2 = ${n(dm, 1)} \\times 10^{-3}$ eV$^2$, at what $L/E$ is the first oscillation maximum? In km/GeV, to the nearest whole number.`, `$\\Delta m^2 = ${n(dm, 1)} \\times 10^{-3}$ eV$^2$ のとき、最初の振動の極大はどの $L/E$ にありますか。km/GeV で、整数で答えてください。`],
        a: { type: 'num', v: fm, tol: 0.6, unit: ['km/GeV', 'km/GeV'] },
        hint: ['The first maximum has $1.267\\,\\Delta m^2 L/E = \\pi/2$.', '最初の極大では $1.267\\,\\Delta m^2 L/E = \\pi/2$ です。'],
        sol: [[`$L/E = \\pi/(2 \\times 1.267 \\times ${n(dm * 1e-3, 4)})$.`, `$L/E = \\pi/(2 \\times 1.267 \\times ${n(dm * 1e-3, 4)})$ です。`], [`$L/E = ${n(fm, 0)}$ km/GeV: a 1 GeV beam needs about ${n(fm, 0)} km.`, `$L/E = ${n(fm, 0)}$ km/GeV で、1 GeV のビームには約 ${n(fm, 0)} km が必要です。`]],
        set: fm <= 2000 ? { dm2: dm, LE: Math.round(fm / 5) * 5, theta: 45 } : undefined,
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const th = r.pick([20, 30, 35, 40, 45]), dm = r.pick([1, 2, 2.5, 3]), L = r.pick([250, 295, 500, 735, 810, 1300]), E = r.pick([0.6, 1, 1.5, 2, 3]), LE = L / E, D = K * dm * 1e-3 * LE, v = P2(th * DEG, dm * 1e-3, LE);
        return {
          q: [`With $\\theta = ${th}^\\circ$ and $\\Delta m^2 = ${n(dm, 1)} \\times 10^{-3}$ eV$^2$, what is $P(\\nu_e \\to \\nu_\\mu)$ at $L = ${L}$ km and $E = ${n(E, 1)}$ GeV? Three decimals.`, `$\\theta = ${th}^\\circ$、$\\Delta m^2 = ${n(dm, 1)} \\times 10^{-3}$ eV$^2$ のとき、$L = ${L}$ km、$E = ${n(E, 1)}$ GeV での $P(\\nu_e \\to \\nu_\\mu)$ はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.0006 },
          hint: ['Form $\\Delta = 1.267\\,\\Delta m^2 L/E$ in radians, then multiply $\\sin^2\\Delta$ by $\\sin^2 2\\theta$.', 'ラジアンで $\\Delta = 1.267\\,\\Delta m^2 L/E$ を作り、$\\sin^2\\Delta$ に $\\sin^2 2\\theta$ を掛けます。'],
          sol: [[`$L/E = ${n(LE, 1)}$ km/GeV and $\\Delta = 1.267 \\times ${n(dm * 1e-3, 4)} \\times ${n(LE, 1)} = ${n(D, 4)}$.`, `$L/E = ${n(LE, 1)}$ km/GeV で、$\\Delta = 1.267 \\times ${n(dm * 1e-3, 4)} \\times ${n(LE, 1)} = ${n(D, 4)}$ です。`], [`$P = ${n(Math.sin(2 * th * DEG) ** 2, 4)} \\times ${n(Math.sin(D) ** 2, 4)} = ${n(v, 3)}$.`, `$P = ${n(Math.sin(2 * th * DEG) ** 2, 4)} \\times ${n(Math.sin(D) ** 2, 4)} = ${n(v, 3)}$ です。`]],
          set: LE <= 2000 ? { theta: th, dm2: dm, LE: Math.round(LE / 5) * 5 } : undefined,
        };
      }
      const th = r.pick([30, 40, 45]), Pm = r.pick([0.1, 0.2, 0.3, 0.5]), s = Math.sin(2 * th * DEG) ** 2, D = Math.asin(Math.sqrt(Pm / s)), LE = D / (K * 2.5e-3);
      return {
        q: [`With $\\theta = ${th}^\\circ$ and $\\Delta m^2 = 2.5 \\times 10^{-3}$ eV$^2$, at what $L/E$ does $P(\\nu_e \\to \\nu_\\mu)$ first reach ${Pm}? In km/GeV, to the nearest whole number.`, `$\\theta = ${th}^\\circ$、$\\Delta m^2 = 2.5 \\times 10^{-3}$ eV$^2$ のとき、$P(\\nu_e \\to \\nu_\\mu)$ が最初に ${Pm} に達するのはどの $L/E$ ですか。km/GeV で、整数で答えてください。`],
        a: { type: 'num', v: LE, tol: 0.6, unit: ['km/GeV', 'km/GeV'] },
        hint: ['Solve $\\sin^2\\Delta = P/\\sin^2 2\\theta$ for the smallest $\\Delta$.', '$\\sin^2\\Delta = P/\\sin^2 2\\theta$ を最小の $\\Delta$ について解きます。'],
        sol: [[`$\\sin^2\\Delta = ${Pm}/${n(s, 4)} = ${n(Pm / s, 4)}$, so $\\Delta = ${n(D, 4)}$.`, `$\\sin^2\\Delta = ${Pm}/${n(s, 4)} = ${n(Pm / s, 4)}$ なので $\\Delta = ${n(D, 4)}$ です。`], [`$L/E = ${n(D, 4)}/(1.267 \\times 0.0025) = ${n(LE, 0)}$ km/GeV.`, `$L/E = ${n(D, 4)}/(1.267 \\times 0.0025) = ${n(LE, 0)}$ km/GeV です。`]],
        set: { theta: th, dm2: 2.5, LE: Math.round(LE / 5) * 5 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['With $\\theta = 45^\\circ$ and $u = 1.267\\,\\Delta m^2 L/E$, write $P(\\nu_e \\to \\nu_e)$ as a function of $u$.', '$\\theta = 45^\\circ$、$u = 1.267\\,\\Delta m^2 L/E$ として、$P(\\nu_e \\to \\nu_e)$ を $u$ の関数として書いてください。'],
        a: { type: 'expr', v: 'cos(u)^2', vars: ['u'], dom: { u: [0.2, 3] }, lhs: ['$P_{ee}(u) =$', '$P_{ee}(u) =$'] },
        hint: ['Survival is one minus conversion, and $\\sin^2 90^\\circ = 1$.', '生存は 1 から変換を引いたもので、$\\sin^2 90^\\circ = 1$ です。'],
        sol: [['$P_{ee} = 1 - \\sin^2 90^\\circ \\sin^2 u = 1 - \\sin^2 u$.', '$P_{ee} = 1 - \\sin^2 90^\\circ \\sin^2 u = 1 - \\sin^2 u$ です。'], ['$P_{ee} = \\cos^2 u$: with maximal mixing the electron neutrino disappears completely at $u = \\pi/2$ and comes back fully at $u = \\pi$.', '$P_{ee} = \\cos^2 u$ です。最大混合では、電子ニュートリノは $u = \\pi/2$ で完全に消え、$u = \\pi$ で完全に戻ります。']],
        set: { theta: 45 },
      };
      if (form === 1) {
        const th = r.pick([20, 30, 40]), avg = 0.5 * Math.sin(2 * th * DEG) ** 2;
        return {
          q: [`Neutrinos with a broad spread of energies travel so far that $\\Delta \\gg 1$. With $\\theta = ${th}^\\circ$, what is the average $P(\\nu_e \\to \\nu_\\mu)$? Three decimals.`, `エネルギーの広がりが大きいニュートリノが、$\\Delta \\gg 1$ となるほど遠くまで進みます。$\\theta = ${th}^\\circ$ のとき、$P(\\nu_e \\to \\nu_\\mu)$ の平均はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: avg, tol: 0.0006 },
          hint: ['The average of $\\sin^2\\Delta$ over many cycles is $\\tfrac12$.', '多くの周期にわたる $\\sin^2\\Delta$ の平均は $\\tfrac12$ です。'],
          sol: [[`$\\langle P \\rangle = \\tfrac12 \\sin^2 ${2 * th}^\\circ$.`, `$\\langle P \\rangle = \\tfrac12 \\sin^2 ${2 * th}^\\circ$ です。`], [`$\\langle P \\rangle = ${n(avg, 3)}$: far away, the flavor content stops depending on distance and only the mixing angle is left.`, `$\\langle P \\rangle = ${n(avg, 3)}$ です。遠くでは、フレーバーの中身は距離によらなくなり、混合角だけが残ります。`]],
          set: { theta: th },
        };
      }
      const th = r.pick([15, 25, 35]), z = Math.cos(4 * th * DEG);
      return {
        q: [`On the flavor sphere a $\\nu_e$ precesses about the $\\nu_1$ axis, tilted $2\\theta$ from the pole. With $\\theta = ${th}^\\circ$, what is the lowest height $z$ (with $\\nu_e$ at $z = 1$) that the state reaches? Three decimals.`, `フレーバー球の上で、$\\nu_e$ は極から $2\\theta$ 傾いた $\\nu_1$ の軸の周りを歳差運動します。$\\theta = ${th}^\\circ$ のとき、状態が達する最も低い高さ $z$（$\\nu_e$ が $z = 1$）はいくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: z, tol: 0.0006 },
        hint: ['The circle is symmetric about the axis: its far point is at angle $4\\theta$ from the pole.', '円は軸について対称で、最も遠い点は極から角度 $4\\theta$ にあります。'],
        sol: [[`The state swings to polar angle $2 \\times 2\\theta = ${4 * th}^\\circ$, so $z = \\cos ${4 * th}^\\circ = ${n(z, 3)}$.`, `状態は極角 $2 \\times 2\\theta = ${4 * th}^\\circ$ まで振れるので、$z = \\cos ${4 * th}^\\circ = ${n(z, 3)}$ です。`], [`Then $P(\\nu_e \\to \\nu_\\mu) = (1 - z)/2 = ${n((1 - z) / 2, 3)} = \\sin^2 2\\theta$, the amplitude of the oscillation.`, `このとき $P(\\nu_e \\to \\nu_\\mu) = (1 - z)/2 = ${n((1 - z) / 2, 3)} = \\sin^2 2\\theta$ で、振動の振幅です。`]],
        set: { theta: th, dm2: 2.5, LE: 495 },
      };
    },
  ];

  /* ---------------- nu-three-flavor ---------------- */
  Q['nu-three-flavor'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const reactor = r.chance(0.5), L = reactor ? r.pick([0.5, 1, 1.6, 2, 53, 180]) : r.pick([295, 735, 810, 1300]), E = reactor ? r.pick([3, 4, 5, 6]) : r.pick([0.6, 1, 2, 2.5, 3]), LE = reactor ? L / (E / 1000) : L / E;
        return {
          q: [`${reactor ? 'A reactor detector' : 'An accelerator detector'} sits $${n(L, 1)}$ km from the source and sees neutrinos of ${reactor ? `$${E}$ MeV` : `$${n(E, 1)}$ GeV`}. What is $L/E$ in km/GeV? Nearest whole number.`, `${reactor ? '原子炉' : '加速器'}の検出器が源から $${n(L, 1)}$ km の所にあり、${reactor ? `$${E}$ MeV` : `$${n(E, 1)}$ GeV`} のニュートリノを観測します。$L/E$ は km/GeV でいくらですか。整数で答えてください。`],
          a: { type: 'num', v: LE, tol: 0.6, unit: ['km/GeV', 'km/GeV'] },
          hint: [reactor ? 'Convert MeV to GeV first.' : 'Divide the distance by the energy.', reactor ? 'まず MeV を GeV に直します。' : '距離をエネルギーで割ります。'],
          sol: [[`$L/E = ${n(L, 1)}/${reactor ? n(E / 1000, 3) : n(E, 1)} = ${n(LE, 0)}$ km/GeV.`, `$L/E = ${n(L, 1)}/${reactor ? n(E / 1000, 3) : n(E, 1)} = ${n(LE, 0)}$ km/GeV です。`], [`That is $\\log_{10}(L/E) = ${n(Math.log10(LE), 2)}$ on the figure's axis.`, `図の軸では $\\log_{10}(L/E) = ${n(Math.log10(LE), 2)}$ です。`]],
          set: { chan: reactor ? 0 : 1, lx: Math.min(5, Math.max(1, Math.round(Math.log10(LE) * 100) / 100)) },
        };
      }
      const s13 = r.pick([0.020, 0.021, 0.022, 0.023, 0.024]), v = 4 * s13 * (1 - s13);
      return {
        q: [`If $\\sin^2\\theta_{13} = ${s13}$, what is $\\sin^2 2\\theta_{13}$, the depth of the reactor dip? Four decimals.`, `$\\sin^2\\theta_{13} = ${s13}$ のとき、原子炉のくぼみの深さ $\\sin^2 2\\theta_{13}$ はいくらですか。小数第 4 位まで答えてください。`],
        a: { type: 'num', v, tol: 0.00006 },
        hint: ['$\\sin^2 2\\theta = 4\\sin^2\\theta\\cos^2\\theta$.', '$\\sin^2 2\\theta = 4\\sin^2\\theta\\cos^2\\theta$ です。'],
        sol: [[`$4 \\times ${s13} \\times ${n(1 - s13, 3)}$.`, `$4 \\times ${s13} \\times ${n(1 - s13, 3)}$ です。`], [`$\\sin^2 2\\theta_{13} = ${n(v, 4)}$: the electron antineutrino flux dips by about ${n(v * 100, 1)}% at the first maximum.`, `$\\sin^2 2\\theta_{13} = ${n(v, 4)}$ で、最初の極大で電子反ニュートリノの流束は約 ${n(v * 100, 1)}% 下がります。`]],
        set: { chan: 0, lx: 2.61 },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const L = r.pick([1, 1.3, 1.6, 1.8, 2]), E = r.pick([3, 3.5, 4, 5]), LE = L / (E / 1000), D = K * 2.5e-3 * LE, s2 = 0.0861, v = 1 - s2 * Math.sin(D) ** 2;
        return {
          q: [`At short baselines $P(\\bar\\nu_e \\to \\bar\\nu_e) \\approx 1 - \\sin^2 2\\theta_{13}\\sin^2\\Delta_{31}$. With $\\sin^2 2\\theta_{13} = 0.0861$ and $\\Delta m^2_{31} = 2.5 \\times 10^{-3}$ eV$^2$, what is it at $L = ${L}$ km, $E = ${E}$ MeV? Four decimals.`, `短い基線では $P(\\bar\\nu_e \\to \\bar\\nu_e) \\approx 1 - \\sin^2 2\\theta_{13}\\sin^2\\Delta_{31}$ です。$\\sin^2 2\\theta_{13} = 0.0861$、$\\Delta m^2_{31} = 2.5 \\times 10^{-3}$ eV$^2$ のとき、$L = ${L}$ km、$E = ${E}$ MeV での値はいくらですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.0003 },
          hint: ['$\\Delta_{31} = 1.267\\,\\Delta m^2_{31} L/E$ with $E$ in GeV.', '$E$ を GeV として $\\Delta_{31} = 1.267\\,\\Delta m^2_{31} L/E$ です。'],
          sol: [[`$L/E = ${n(LE, 0)}$ km/GeV, $\\Delta_{31} = ${n(D, 4)}$ and $\\sin^2\\Delta_{31} = ${n(Math.sin(D) ** 2, 4)}$.`, `$L/E = ${n(LE, 0)}$ km/GeV、$\\Delta_{31} = ${n(D, 4)}$、$\\sin^2\\Delta_{31} = ${n(Math.sin(D) ** 2, 4)}$ です。`], [`$P = 1 - 0.0861 \\times ${n(Math.sin(D) ** 2, 4)} = ${n(v, 4)}$.`, `$P = 1 - 0.0861 \\times ${n(Math.sin(D) ** 2, 4)} = ${n(v, 4)}$ です。`]],
          set: { chan: 0, lx: Math.round(Math.log10(LE) * 100) / 100 },
        };
      }
      const s23 = r.pick([0.45, 0.5, 0.55, 0.6]), L = r.pick([295, 810]), E = L === 295 ? 0.6 : 2, D = K * 2.5e-3 * L / E, v = s23 * 0.0861 * Math.sin(D) ** 2;
      return {
        q: [`The leading term of $\\nu_\\mu \\to \\nu_e$ appearance is $\\sin^2\\theta_{23}\\sin^2 2\\theta_{13}\\sin^2\\Delta_{31}$. With $\\sin^2\\theta_{23} = ${s23}$, $\\sin^2 2\\theta_{13} = 0.0861$, $\\Delta m^2_{31} = 2.5 \\times 10^{-3}$ eV$^2$, $L = ${L}$ km and $E = ${E}$ GeV, what is it? Four decimals.`, `$\\nu_\\mu \\to \\nu_e$ の出現の主要項は $\\sin^2\\theta_{23}\\sin^2 2\\theta_{13}\\sin^2\\Delta_{31}$ です。$\\sin^2\\theta_{23} = ${s23}$、$\\sin^2 2\\theta_{13} = 0.0861$、$\\Delta m^2_{31} = 2.5 \\times 10^{-3}$ eV$^2$、$L = ${L}$ km、$E = ${E}$ GeV のとき、その値はいくらですか。小数第 4 位まで答えてください。`],
        a: { type: 'num', v, tol: 0.00006 },
        hint: ['Compute $\\Delta_{31}$, then multiply the three factors.', '$\\Delta_{31}$ を計算し、三つの因子を掛けます。'],
        sol: [[`$\\Delta_{31} = 1.267 \\times 0.0025 \\times ${n(L / E, 1)} = ${n(D, 4)}$, $\\sin^2\\Delta_{31} = ${n(Math.sin(D) ** 2, 4)}$.`, `$\\Delta_{31} = 1.267 \\times 0.0025 \\times ${n(L / E, 1)} = ${n(D, 4)}$、$\\sin^2\\Delta_{31} = ${n(Math.sin(D) ** 2, 4)}$ です。`], [`$P \\approx ${s23} \\times 0.0861 \\times ${n(Math.sin(D) ** 2, 4)} = ${n(v, 4)}$; the CP phase shifts this by up to a quarter either way.`, `$P \\approx ${s23} \\times 0.0861 \\times ${n(Math.sin(D) ** 2, 4)} = ${n(v, 4)}$ です。CP 位相はこれを最大で 4 分の 1 ほど上下させます。`]],
        set: { chan: 1, lx: Math.round(Math.log10(L / E) * 100) / 100 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const d = r.pick([45, 90, 135, 200, 230, 270, 300]), s12 = 0.307, s23 = 0.55, s13 = 0.022;
        const J = Math.sqrt(s12 * (1 - s12) * s23 * (1 - s23) * s13) * (1 - s13) * Math.sin(d * DEG);
        return {
          q: [`With $\\sin^2\\theta_{12} = 0.307$, $\\sin^2\\theta_{23} = 0.55$, $\\sin^2\\theta_{13} = 0.022$ and $\\delta_{CP} = ${d}^\\circ$, what is the Jarlskog invariant $J = s_{12}c_{12}s_{23}c_{23}s_{13}c_{13}^2\\sin\\delta_{CP}$? Four decimals.`, `$\\sin^2\\theta_{12} = 0.307$、$\\sin^2\\theta_{23} = 0.55$、$\\sin^2\\theta_{13} = 0.022$、$\\delta_{CP} = ${d}^\\circ$ のとき、ヤルスコグ不変量 $J = s_{12}c_{12}s_{23}c_{23}s_{13}c_{13}^2\\sin\\delta_{CP}$ はいくらですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: J, tol: 0.00006 },
          hint: ['Take square roots for the sines and cosines; $c_{13}^2 = 1 - s_{13}^2$.', 'サインとコサインは平方根で求めます。$c_{13}^2 = 1 - s_{13}^2$ です。'],
          sol: [[`$s_{12}c_{12} = ${n(Math.sqrt(s12 * (1 - s12)), 4)}$, $s_{23}c_{23} = ${n(Math.sqrt(s23 * (1 - s23)), 4)}$, $s_{13}c_{13}^2 = ${n(Math.sqrt(s13) * (1 - s13), 4)}$.`, `$s_{12}c_{12} = ${n(Math.sqrt(s12 * (1 - s12)), 4)}$、$s_{23}c_{23} = ${n(Math.sqrt(s23 * (1 - s23)), 4)}$、$s_{13}c_{13}^2 = ${n(Math.sqrt(s13) * (1 - s13), 4)}$ です。`], [`$J = ${n(J, 4)}$, out of a largest possible $${n(J / Math.sin(d * DEG), 4)}$ for these angles.`, `$J = ${n(J, 4)}$ で、この角度でとりうる最大値は $${n(J / Math.sin(d * DEG), 4)}$ です。`]],
          set: { chan: 1, dcp: d, lx: 2.69 },
        };
      }
      if (form === 1) {
        const d = r.pick([90, 270]);
        return {
          q: [`In the normal ordering, near the first maximum of $\\nu_\\mu \\to \\nu_e$, which is larger when $\\delta_{CP} = ${d}^\\circ$?`, `正常な順序で、$\\nu_\\mu \\to \\nu_e$ の最初の極大の近くでは、$\\delta_{CP} = ${d}^\\circ$ のときどちらが大きいですか。`],
          a: { type: 'choice', opts: [['the neutrino probability', 'ニュートリノの確率'], ['the antineutrino probability', '反ニュートリノの確率'], ['they are equal', '等しい']], v: d === 270 ? 0 : 1, fixed: true },
          hint: ['The CP-odd term is $\\propto -J\\sin\\Delta_{21}\\sin^2\\Delta_{31}$ for neutrinos and changes sign for antineutrinos; $J \\propto \\sin\\delta$.', 'CP が奇の項はニュートリノで $-J\\sin\\Delta_{21}\\sin^2\\Delta_{31}$ に比例し、反ニュートリノでは符号が変わります。$J \\propto \\sin\\delta$ です。'],
          sol: [[`At $\\delta = ${d}^\\circ$, $\\sin\\delta = ${d === 270 ? '-1' : '1'}$, so $J ${d === 270 ? '< 0' : '> 0'}$.`, `$\\delta = ${d}^\\circ$ では $\\sin\\delta = ${d === 270 ? '-1' : '1'}$ なので $J ${d === 270 ? '< 0' : '> 0'}$ です。`], [d === 270 ? 'The CP-odd term then adds for neutrinos and subtracts for antineutrinos: about 0.061 against 0.036 at T2K.' : 'The CP-odd term then subtracts for neutrinos and adds for antineutrinos: about 0.036 against 0.061 at T2K.', d === 270 ? 'このとき CP が奇の項はニュートリノでは加わり、反ニュートリノでは引かれます。T2K では約 0.061 対 0.036 です。' : 'このとき CP が奇の項はニュートリノでは引かれ、反ニュートリノでは加わります。T2K では約 0.036 対 0.061 です。']],
          set: { chan: 1, dcp: d, lx: 2.69, ord: 0 },
        };
      }
      const ch = r.pick([0, 2]);
      return {
        q: [`In vacuum, how do $P(\\nu_${ch ? '\\mu' : 'e'} \\to \\nu_${ch ? '\\mu' : 'e'})$ and $P(\\bar\\nu_${ch ? '\\mu' : 'e'} \\to \\bar\\nu_${ch ? '\\mu' : 'e'})$ compare for any $\\delta_{CP}$?`, `真空中で、任意の $\\delta_{CP}$ について $P(\\nu_${ch ? '\\mu' : 'e'} \\to \\nu_${ch ? '\\mu' : 'e'})$ と $P(\\bar\\nu_${ch ? '\\mu' : 'e'} \\to \\bar\\nu_${ch ? '\\mu' : 'e'})$ はどう比べられますか。`],
        a: { type: 'choice', opts: [['they are always equal', '常に等しい'], ['the neutrino one is larger when $\\sin\\delta_{CP} < 0$', '$\\sin\\delta_{CP} < 0$ のときニュートリノの方が大きい'], ['the antineutrino one is always larger', '反ニュートリノの方が常に大きい']], v: 0, fixed: true },
        hint: ['Look at $X_{ij}$ when $\\alpha = \\beta$.', '$\\alpha = \\beta$ のときの $X_{ij}$ を見ます。'],
        sol: [['For survival $X_{ij} = |U_{\\alpha i}|^2|U_{\\alpha j}|^2$ is real, and complex conjugating $U$ does not change it.', '生存では $X_{ij} = |U_{\\alpha i}|^2|U_{\\alpha j}|^2$ が実数で、$U$ を複素共役にしても変わりません。'], ['So they are always equal: CPT symmetry forbids a difference in disappearance, and CP violation must be sought in appearance.', 'したがって常に等しくなります。CPT 対称性が消失での差を禁じるので、CP の破れは出現で探さなければなりません。']],
        set: { chan: ch },
      };
    },
  ];

  /* ---------------- nu-msw-sun ---------------- */
  const mat = (th, x) => { const c2 = Math.cos(2 * th), s2 = Math.sin(2 * th), R = Math.hypot(c2 - x, s2); return { c2m: (c2 - x) / R, thm: 0.5 * Math.atan2(s2, c2 - x) }; };
  Q['nu-msw-sun'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const E = r.pick([0.3, 0.86, 1.4, 5, 8, 10, 15]), rho = r.pick([50, 80, 100, 120, 150]), x = (2 * E * 1e6 * VCC * rho) / 7.5e-5;
        return {
          q: [`A ${E} MeV electron neutrino is made where $\\rho Y_e = ${rho}$ g/cm$^3$. With $\\Delta m^2 = 7.5 \\times 10^{-5}$ eV$^2$, what is $x = 2E(7.63 \\times 10^{-14}\\ \\mathrm{eV})\\rho Y_e/\\Delta m^2$? Three significant figures.`, `${E} MeV の電子ニュートリノが $\\rho Y_e = ${rho}$ g/cm$^3$ の所で作られます。$\\Delta m^2 = 7.5 \\times 10^{-5}$ eV$^2$ のとき、$x = 2E(7.63 \\times 10^{-14}\\ \\mathrm{eV})\\rho Y_e/\\Delta m^2$ はいくらですか。有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: x, rel: 0.004 },
          hint: ['Put $E$ in eV: $1$ MeV $= 10^6$ eV.', '$E$ を eV にします。$1$ MeV $= 10^6$ eV です。'],
          sol: [[`$2E \\cdot 7.63 \\times 10^{-14} \\cdot ${rho} = ${sig(2 * E * 1e6 * VCC * rho, 3)}$ eV$^2$.`, `$2E \\cdot 7.63 \\times 10^{-14} \\cdot ${rho} = ${sig(2 * E * 1e6 * VCC * rho, 3)}$ eV$^2$ です。`], [`$x = ${sig(x, 3)}$: ${x > 0.386 ? 'above' : 'below'} the resonance value $\\cos 2\\theta_{12} = 0.386$.`, `$x = ${sig(x, 3)}$ で、共鳴の値 $\\cos 2\\theta_{12} = 0.386$ より${x > 0.386 ? '上' : '下'}です。`]],
          set: { lE: Math.round(Math.log10(E) * 100) / 100, rho, dm: 7.5, s12: 0.307 },
        };
      }
      const s = r.pick([0.27, 0.29, 0.307, 0.32, 0.34]), v = 1 - 2 * s * (1 - s);
      return {
        q: [`With $\\sin^2\\theta_{12} = ${s}$, what survival probability do low-energy solar neutrinos have, $1 - \\tfrac12\\sin^2 2\\theta_{12}$? Three decimals.`, `$\\sin^2\\theta_{12} = ${s}$ のとき、低エネルギーの太陽ニュートリノの生存確率 $1 - \\tfrac12\\sin^2 2\\theta_{12}$ はいくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v, tol: 0.0006 },
        hint: ['$\\sin^2 2\\theta = 4\\sin^2\\theta\\cos^2\\theta$.', '$\\sin^2 2\\theta = 4\\sin^2\\theta\\cos^2\\theta$ です。'],
        sol: [[`$\\tfrac12\\sin^2 2\\theta = 2 \\times ${s} \\times ${n(1 - s, 3)} = ${n(2 * s * (1 - s), 4)}$.`, `$\\tfrac12\\sin^2 2\\theta = 2 \\times ${s} \\times ${n(1 - s, 3)} = ${n(2 * s * (1 - s), 4)}$ です。`], [`$P_{ee} = ${n(v, 3)}$, the value the pp neutrinos show.`, `$P_{ee} = ${n(v, 3)}$ で、pp ニュートリノが示す値です。`]],
        set: { s12: s, lE: -0.7 },
      };
    },
    (r) => {
      const form = r.int(0, 1), x = r.pick([0.1, 0.2, 0.386, 0.6, 1, 2, 3]), th = Math.asin(Math.sqrt(0.307)), m = mat(th, x);
      if (form === 0) return {
        q: [`With $\\sin^2\\theta_{12} = 0.307$ (so $\\cos 2\\theta = 0.386$, $\\sin 2\\theta = 0.923$) and $x = ${x}$, what is the mixing angle in matter $\\theta_m$? Degrees, one decimal.`, `$\\sin^2\\theta_{12} = 0.307$（$\\cos 2\\theta = 0.386$、$\\sin 2\\theta = 0.923$）、$x = ${x}$ のとき、物質中の混合角 $\\theta_m$ はいくらですか。度で、小数第 1 位まで答えてください。`],
        a: { type: 'num', v: m.thm / DEG, tol: 0.06, unit: ['°', '°'] },
        hint: ['$\\tan 2\\theta_m = \\sin 2\\theta/(\\cos 2\\theta - x)$; if the denominator is negative, $2\\theta_m$ is past $90^\\circ$.', '$\\tan 2\\theta_m = \\sin 2\\theta/(\\cos 2\\theta - x)$ です。分母が負なら $2\\theta_m$ は $90^\\circ$ を超えます。'],
        sol: [[`$\\cos 2\\theta - x = ${n(0.386 - x, 3)}$, so $2\\theta_m = ${n(2 * m.thm / DEG, 2)}^\\circ$.`, `$\\cos 2\\theta - x = ${n(0.386 - x, 3)}$ なので、$2\\theta_m = ${n(2 * m.thm / DEG, 2)}^\\circ$ です。`], [`$\\theta_m = ${n(m.thm / DEG, 1)}^\\circ$, compared with $33.6^\\circ$ in vacuum${Math.abs(x - 0.386) < 0.01 ? ': exactly maximal mixing at the resonance' : ''}.`, `$\\theta_m = ${n(m.thm / DEG, 1)}^\\circ$ で、真空での $33.6^\\circ$ と比べられます${Math.abs(x - 0.386) < 0.01 ? '。共鳴ではちょうど最大混合です' : ''}。`]],
      };
      const v = 0.5 * (1 + 0.386 * m.c2m);
      return {
        q: [`An electron neutrino made at $x = ${x}$ leaves the Sun adiabatically. With $\\cos 2\\theta = 0.386$, $\\sin 2\\theta = 0.923$, what is $P_{ee} = \\tfrac12(1 + \\cos 2\\theta\\cos 2\\theta_m)$? Three decimals.`, `$x = ${x}$ で作られた電子ニュートリノが断熱的に太陽を出ます。$\\cos 2\\theta = 0.386$、$\\sin 2\\theta = 0.923$ のとき、$P_{ee} = \\tfrac12(1 + \\cos 2\\theta\\cos 2\\theta_m)$ はいくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v, tol: 0.0012 },
        hint: ['$\\cos 2\\theta_m = (\\cos 2\\theta - x)/\\sqrt{(\\cos 2\\theta - x)^2 + \\sin^2 2\\theta}$.', '$\\cos 2\\theta_m = (\\cos 2\\theta - x)/\\sqrt{(\\cos 2\\theta - x)^2 + \\sin^2 2\\theta}$ です。'],
        sol: [[`$\\cos 2\\theta_m = ${n(0.386 - x, 3)}/${n(Math.hypot(0.386 - x, 0.923), 4)} = ${n(m.c2m, 4)}$.`, `$\\cos 2\\theta_m = ${n(0.386 - x, 3)}/${n(Math.hypot(0.386 - x, 0.923), 4)} = ${n(m.c2m, 4)}$ です。`], [`$P_{ee} = \\tfrac12(1 + 0.386 \\times ${n(m.c2m, 4)}) = ${n(v, 3)}$.`, `$P_{ee} = \\tfrac12(1 + 0.386 \\times ${n(m.c2m, 4)}) = ${n(v, 3)}$ です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const rho = r.pick([20, 40, 60, 100, 150]), dm = r.pick([5, 7.5, 10]), Eres = ((dm * 1e-5 * 0.386) / (2 * VCC * rho)) / 1e6;
        return {
          q: [`With $\\Delta m^2 = ${dm} \\times 10^{-5}$ eV$^2$ and $\\cos 2\\theta = 0.386$, above what energy is a neutrino made at $\\rho Y_e = ${rho}$ g/cm$^3$ produced above the resonance? MeV, two decimals.`, `$\\Delta m^2 = ${dm} \\times 10^{-5}$ eV$^2$、$\\cos 2\\theta = 0.386$ のとき、$\\rho Y_e = ${rho}$ g/cm$^3$ で作られたニュートリノが共鳴より上で作られるのは、どのエネルギーより上ですか。MeV で、小数第 2 位まで答えてください。`],
          a: { type: 'num', v: Eres, tol: 0.006, unit: ['MeV', 'MeV'] },
          hint: ['Set $x = \\cos 2\\theta$ and solve for $E$.', '$x = \\cos 2\\theta$ とおいて $E$ について解きます。'],
          sol: [[`$E = \\Delta m^2\\cos 2\\theta/(2 \\times 7.63 \\times 10^{-14}\\ \\mathrm{eV} \\times ${rho})$.`, `$E = \\Delta m^2\\cos 2\\theta/(2 \\times 7.63 \\times 10^{-14}\\ \\mathrm{eV} \\times ${rho})$ です。`], [`$E = ${n(Eres, 2)}$ MeV: boron-8 neutrinos lie above it and are converted, while pp neutrinos lie far below.`, `$E = ${n(Eres, 2)}$ MeV です。ボロン 8 ニュートリノはそれより上にあって変換され、pp ニュートリノははるか下にあります。`]],
          set: { rho, dm, s12: 0.307, lE: Math.min(1.3, Math.max(-1, Math.round(Math.log10(Eres) * 100) / 100)) },
        };
      }
      if (form === 1) return {
        q: ['For $\\theta = 30^\\circ$ (so $\\cos 2\\theta = \\tfrac12$, $\\sin^2 2\\theta = \\tfrac34$), write $\\cos 2\\theta_m$ as a function of the matter parameter $x$.', '$\\theta = 30^\\circ$（$\\cos 2\\theta = \\tfrac12$、$\\sin^2 2\\theta = \\tfrac34$）のとき、$\\cos 2\\theta_m$ を物質のパラメータ $x$ の関数として書いてください。'],
        a: { type: 'expr', v: '(0.5-x)/sqrt((0.5-x)^2+0.75)', vars: ['x'], dom: { x: [0.05, 3] }, lhs: ['$\\cos 2\\theta_m =$', '$\\cos 2\\theta_m =$'] },
        hint: ['Substitute into $(\\cos 2\\theta - x)/\\sqrt{(\\cos 2\\theta - x)^2 + \\sin^2 2\\theta}$.', '$(\\cos 2\\theta - x)/\\sqrt{(\\cos 2\\theta - x)^2 + \\sin^2 2\\theta}$ に代入します。'],
        sol: [['$\\cos 2\\theta_m = (\\tfrac12 - x)/\\sqrt{(\\tfrac12 - x)^2 + \\tfrac34}$.', '$\\cos 2\\theta_m = (\\tfrac12 - x)/\\sqrt{(\\tfrac12 - x)^2 + \\tfrac34}$ です。'], ['It is $\\tfrac12$ in vacuum, 0 at the resonance $x = \\tfrac12$, and tends to $-1$ in dense matter, where $\\nu_e$ is the heavy state.', '真空では $\\tfrac12$、共鳴 $x = \\tfrac12$ では 0 で、密な物質では $-1$ に近づきます。そこでは $\\nu_e$ は重い状態です。']],
      };
      const target = r.pick([0.35, 0.4, 0.45, 0.5]), th = Math.asin(Math.sqrt(0.307)), c2m = (2 * target - 1) / 0.386;
      // invert cos 2theta_m = (c - x)/sqrt((c - x)^2 + s^2) for x
      const c = 0.386, s2 = Math.sin(2 * th), y = c2m * s2 / Math.sqrt(1 - c2m * c2m), x = c - y, rho = (x * 7.5e-5) / (2 * 10e6 * VCC);
      return {
        q: [`What production density $\\rho Y_e$ makes a 10 MeV neutrino arrive with $P_{ee} = ${target}$? Use $\\cos 2\\theta = 0.386$, $\\sin 2\\theta = ${n(s2, 3)}$ and $\\Delta m^2 = 7.5 \\times 10^{-5}$ eV$^2$. g/cm$^3$, one decimal.`, `10 MeV のニュートリノが $P_{ee} = ${target}$ で届くような生成場所の密度 $\\rho Y_e$ はいくらですか。$\\cos 2\\theta = 0.386$、$\\sin 2\\theta = ${n(s2, 3)}$、$\\Delta m^2 = 7.5 \\times 10^{-5}$ eV$^2$ を使ってください。g/cm$^3$ で、小数第 1 位まで答えてください。`],
        a: { type: 'num', v: rho, tol: 0.12, unit: ['g/cm³', 'g/cm³'] },
        hint: ['Find $\\cos 2\\theta_m$ from $P_{ee}$, invert for $x$, then convert $x$ to density.', '$P_{ee}$ から $\\cos 2\\theta_m$ を求め、$x$ について逆に解き、$x$ を密度に直します。'],
        sol: [[`$\\cos 2\\theta_m = (2 \\times ${target} - 1)/0.386 = ${n(c2m, 4)}$, so $\\cos 2\\theta - x = \\sin 2\\theta\\cot 2\\theta_m = ${n(y, 4)}$ and $x = ${n(x, 4)}$.`, `$\\cos 2\\theta_m = (2 \\times ${target} - 1)/0.386 = ${n(c2m, 4)}$ なので、$\\cos 2\\theta - x = \\sin 2\\theta\\cot 2\\theta_m = ${n(y, 4)}$、$x = ${n(x, 4)}$ です。`], [`$\\rho Y_e = x\\Delta m^2/(2E \\times 7.63 \\times 10^{-14}) = ${n(rho, 1)}$ g/cm$^3$.`, `$\\rho Y_e = x\\Delta m^2/(2E \\times 7.63 \\times 10^{-14}) = ${n(rho, 1)}$ g/cm$^3$ です。`]],
        set: rho >= 1 && rho <= 150 ? { rho: Math.round(rho), lE: 1, dm: 7.5, s12: 0.307 } : undefined,
      };
    },
  ];
})();
