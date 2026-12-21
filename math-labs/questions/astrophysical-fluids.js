'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI, G = 6.674e-11, KB = 1.380649e-23, MH = 1.6735e-27, MSUN = 1.989e30, PC = 3.0857e16, YR = 3.156e7, MU = 2.33;
  const jeans = (ncc, T) => { const rho = ncc * 1e6 * MU * MH, cs = Math.sqrt((KB * T) / (MU * MH)), lam = cs * Math.sqrt(PI / (G * rho)); return { rho, cs, lam, MJ: ((4 * PI) / 3) * rho * Math.pow(lam / 2, 3) }; };

  /* ---------------- af-jeans ---------------- */
  Q['af-jeans'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const a = r.pick([2, 3, 4, 9]), b = r.pick([4, 9, 16, 25, 100]), f = Math.pow(a, 1.5) / Math.sqrt(b);
        return {
          q: [`A cloud's temperature is multiplied by $${a}$ and its density by $${b}$. By what factor does its Jeans mass change, using $M_J \\propto T^{3/2}\\rho^{-1/2}$?`, `雲の温度が $${a}$ 倍、密度が $${b}$ 倍になります。$M_J \\propto T^{3/2}\\rho^{-1/2}$ を使うと、ジーンズ質量は何倍になりますか。`],
          a: { type: 'num', v: f, rel: 0.005 },
          hint: ['Apply each power separately and multiply.', 'それぞれのべきを別々に当てはめて掛け合わせます。'],
          sol: [[`Temperature: $${a}^{3/2} = ${n(Math.pow(a, 1.5), 3)}$. Density: $${b}^{-1/2} = ${n(1 / Math.sqrt(b), 4)}$.`, `温度：$${a}^{3/2} = ${n(Math.pow(a, 1.5), 3)}$。密度：$${b}^{-1/2} = ${n(1 / Math.sqrt(b), 4)}$ です。`], [`The Jeans mass changes by $${n(f, 3)}$: ${f < 1 ? 'smaller pieces can now collapse' : 'only larger masses can now collapse'}.`, `ジーンズ質量は $${n(f, 3)}$ 倍になります。${f < 1 ? 'より小さな塊が収縮できるようになります' : 'より大きな質量しか収縮できなくなります'}。`]],
        };
      }
      const T = r.step(8, 60, 1), cs = Math.sqrt((KB * T) / (MU * MH));
      return {
        q: [`What is the isothermal sound speed $c_s = \\sqrt{kT/\\mu m_{\\rm H}}$ in molecular gas at $${T}$ K with $\\mu = 2.33$? ($k = 1.381\\times10^{-23}$ J/K, $m_{\\rm H} = 1.674\\times10^{-27}$ kg.) In m/s.`, `$\\mu = 2.33$、$${T}$ K の分子ガスの等温音速 $c_s = \\sqrt{kT/\\mu m_{\\rm H}}$ はいくらですか。（$k = 1.381\\times10^{-23}$ J/K、$m_{\\rm H} = 1.674\\times10^{-27}$ kg。）m/s で答えてください。`],
        a: { type: 'num', v: cs, rel: 0.006, unit: ['m/s', 'm/s'] },
        hint: ['Divide $kT$ by the mean particle mass, then take the square root.', '$kT$ を平均の粒子質量で割り、平方根をとります。'],
        sol: [[`$\\mu m_{\\rm H} = ${sig(MU * MH, 4)}$ kg and $kT = ${sig(KB * T, 4)}$ J.`, `$\\mu m_{\\rm H} = ${sig(MU * MH, 4)}$ kg、$kT = ${sig(KB * T, 4)}$ J です。`], [`$c_s = ${n(cs, 0)}$ m/s, about ${n(343 / cs, 1)} times slower than sound in room air.`, `$c_s = ${n(cs, 0)}$ m/s で、室温の空気中の音速の約 ${n(343 / cs, 1)} 分の 1 です。`]],
        set: { T },
      };
    },
    (r) => {
      const ln = r.step(2, 5, 0.5), nc = Math.pow(10, ln), T = r.step(8, 40, 1), J = jeans(nc, T), form = r.int(0, 1);
      if (form === 0) return {
        q: [`Molecular gas ($\\mu = 2.33$) has $n = ${n(nc, 0)}$ cm$^{-3}$ and $T = ${T}$ K. What is its Jeans length $\\lambda_J = c_s\\sqrt{\\pi/G\\rho_0}$? In parsecs ($1$ pc $= 3.086\\times10^{16}$ m).`, `分子ガス（$\\mu = 2.33$）が $n = ${n(nc, 0)}$ cm$^{-3}$、$T = ${T}$ K です。ジーンズ長 $\\lambda_J = c_s\\sqrt{\\pi/G\\rho_0}$ はいくらですか。パーセク（$1$ pc $= 3.086\\times10^{16}$ m）で答えてください。`],
        a: { type: 'num', v: J.lam / PC, rel: 0.01, unit: ['pc', 'pc'] },
        hint: ['Convert $n$ to particles per cubic meter, multiply by $\\mu m_{\\rm H}$ for $\\rho_0$, and find $c_s$ first.', '$n$ を 1 立方メートルあたりに直し、$\\mu m_{\\rm H}$ を掛けて $\\rho_0$ を求め、先に $c_s$ を求めます。'],
        sol: [[`$\\rho_0 = ${sig(J.rho, 3)}$ kg/m$^3$ and $c_s = ${n(J.cs, 0)}$ m/s.`, `$\\rho_0 = ${sig(J.rho, 3)}$ kg/m$^3$、$c_s = ${n(J.cs, 0)}$ m/s です。`], [`$\\sqrt{\\pi/G\\rho_0} = ${sig(Math.sqrt(PI / (G * J.rho)), 3)}$ s, so $\\lambda_J = ${sig(J.lam, 3)}$ m.`, `$\\sqrt{\\pi/G\\rho_0} = ${sig(Math.sqrt(PI / (G * J.rho)), 3)}$ s なので、$\\lambda_J = ${sig(J.lam, 3)}$ m です。`], [`That is $${n(J.lam / PC, 3)}$ pc: disturbances larger than this are pulled in by gravity.`, `これは $${n(J.lam / PC, 3)}$ pc で、これより大きな乱れは重力に引き込まれます。`]],
        set: { logn: ln, T },
      };
      return {
        q: [`What is the Jeans mass $M_J = \\tfrac{4\\pi}{3}\\rho_0(\\lambda_J/2)^3$ of molecular gas ($\\mu = 2.33$) at $n = ${n(nc, 0)}$ cm$^{-3}$ and $T = ${T}$ K? In solar masses ($1.989\\times10^{30}$ kg).`, `$n = ${n(nc, 0)}$ cm$^{-3}$、$T = ${T}$ K の分子ガス（$\\mu = 2.33$）のジーンズ質量 $M_J = \\tfrac{4\\pi}{3}\\rho_0(\\lambda_J/2)^3$ はいくらですか。太陽質量（$1.989\\times10^{30}$ kg）で答えてください。`],
        a: { type: 'num', v: J.MJ / MSUN, rel: 0.01, unit: ['solar masses', '太陽質量'] },
        hint: ['Find $\\rho_0$, $c_s$ and $\\lambda_J$ first.', '先に $\\rho_0$、$c_s$、$\\lambda_J$ を求めます。'],
        sol: [[`$\\rho_0 = ${sig(J.rho, 3)}$ kg/m$^3$, $c_s = ${n(J.cs, 0)}$ m/s, $\\lambda_J = ${sig(J.lam, 3)}$ m.`, `$\\rho_0 = ${sig(J.rho, 3)}$ kg/m$^3$、$c_s = ${n(J.cs, 0)}$ m/s、$\\lambda_J = ${sig(J.lam, 3)}$ m です。`], [`$M_J = ${sig(J.MJ, 3)}$ kg $= ${n(J.MJ / MSUN, 2)}\\,M_\\odot$: any heavier clump at these conditions collapses.`, `$M_J = ${sig(J.MJ, 3)}$ kg $= ${n(J.MJ / MSUN, 2)}\\,M_\\odot$ で、この条件でこれより重い塊は収縮します。`]],
        set: { logn: ln, T },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) return {
        q: ['For $k < k_J$ the Jeans mode grows as $e^{\\Gamma t}$. Write $\\Gamma/\\sqrt{4\\pi G\\rho_0}$ in terms of $x = k/k_J$.', '$k < k_J$ では、ジーンズのモードは $e^{\\Gamma t}$ で成長します。$\\Gamma/\\sqrt{4\\pi G\\rho_0}$ を $x = k/k_J$ で書いてください。'],
        a: { type: 'expr', v: 'sqrt(1-x^2)', vars: ['x'], dom: { x: [0.05, 0.95] }, lhs: ['$\\Gamma/\\sqrt{4\\pi G\\rho_0} =$', '$\\Gamma/\\sqrt{4\\pi G\\rho_0} =$'] },
        hint: ['Write $c_s^2k^2$ as $4\\pi G\\rho_0\\,x^2$, since $k_J^2 = 4\\pi G\\rho_0/c_s^2$.', '$k_J^2 = 4\\pi G\\rho_0/c_s^2$ なので、$c_s^2k^2$ を $4\\pi G\\rho_0\\,x^2$ と書きます。'],
        sol: [['$\\omega^2 = c_s^2k^2 - 4\\pi G\\rho_0 = 4\\pi G\\rho_0(x^2 - 1)$.', '$\\omega^2 = c_s^2k^2 - 4\\pi G\\rho_0 = 4\\pi G\\rho_0(x^2 - 1)$ です。'], ['With $\\omega = i\\Gamma$, $\\Gamma^2 = 4\\pi G\\rho_0(1 - x^2)$.', '$\\omega = i\\Gamma$ とおくと、$\\Gamma^2 = 4\\pi G\\rho_0(1 - x^2)$ です。'], ['The longest waves grow fastest, at the free-fall rate $\\sqrt{4\\pi G\\rho_0}$, and growth stops at $x = 1$.', '最も長い波が自由落下の割合 $\\sqrt{4\\pi G\\rho_0}$ で最も速く成長し、$x = 1$ で成長は止まります。']],
      };
      const ln = r.step(2, 5, 0.5), nc = Math.pow(10, ln), T0 = 10, lM = r.step(0.5, 3, 0.5), Mc = Math.pow(10, lM) * MSUN, J0 = jeans(nc, T0), Tc = T0 * Math.pow(Mc / J0.MJ, 2 / 3);
      return {
        q: [`A cloud of $${n(Math.pow(10, lM), 1)}\\,M_\\odot$ of molecular gas ($\\mu = 2.33$) has density $n = ${n(nc, 0)}$ cm$^{-3}$. At 10 K its Jeans mass would be $${n(J0.MJ / MSUN, 3)}\\,M_\\odot$. Above what temperature is the cloud held up by its pressure? In kelvin.`, `$${n(Math.pow(10, lM), 1)}\\,M_\\odot$ の分子ガス（$\\mu = 2.33$）の雲が密度 $n = ${n(nc, 0)}$ cm$^{-3}$ をもちます。10 K ならジーンズ質量は $${n(J0.MJ / MSUN, 3)}\\,M_\\odot$ です。何 K より高温なら、雲は圧力で支えられますか。K で答えてください。`],
        a: { type: 'num', v: Tc, rel: 0.01, unit: ['K', 'K'] },
        hint: ['At fixed density $M_J \\propto T^{3/2}$; find the temperature at which $M_J$ equals the cloud mass.', '密度が一定なら $M_J \\propto T^{3/2}$ です。$M_J$ が雲の質量に等しくなる温度を求めます。'],
        sol: [[`$M_J(T) = ${n(J0.MJ / MSUN, 3)}\\,(T/10\\,{\\rm K})^{3/2}\\,M_\\odot$.`, `$M_J(T) = ${n(J0.MJ / MSUN, 3)}\\,(T/10\\,{\\rm K})^{3/2}\\,M_\\odot$ です。`], [`Setting it equal to $${n(Math.pow(10, lM), 1)}$: $T = 10\\times(${n(Mc / J0.MJ, 4)})^{2/3} = ${n(Tc, 1)}$ K.`, `これを $${n(Math.pow(10, lM), 1)}$ に等しくおくと、$T = 10\\times(${n(Mc / J0.MJ, 4)})^{2/3} = ${n(Tc, 1)}$ K です。`], [`${Tc > 100 ? 'Molecular clouds are rarely that warm, so this cloud collapses in practice.' : Tc < 10 ? 'Molecular clouds are rarely colder than 10 K, so this cloud is in practice supported.' : 'Below this temperature it collapses; cooling by molecular lines is what tips clouds over.'}`, `${Tc > 100 ? '分子雲がこれほど暖かいことはまれなので、実際にはこの雲は収縮します。' : Tc < 10 ? '分子雲が 10 K より冷たいことはまれなので、実際にはこの雲は支えられます。' : 'これより低温なら収縮します。分子の輝線による冷却が、雲を収縮に傾けます。'}`]],
        set: { logn: ln, logM: lM, T: Math.min(100, Math.max(5, Math.round(Tc))) },
      };
    },
  ];

  /* ---------------- af-accretion-disk ---------------- */
  const MBH = [['white dwarf', '白色矮星', 0.8], ['stellar black hole', '恒星質量ブラックホール', 10]];
  Q['af-accretion-disk'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const m = r.pick([5, 8, 10, 15, 20]), k = r.pick([3, 5, 10, 20]), rin = (6 * G * m * MSUN) / (2.998e8 ** 2), rr = k * rin, Pms = 2 * PI * Math.sqrt((rr ** 3) / (G * m * MSUN)) * 1000;
        return {
          q: [`Gas orbits a $${m}\\,M_\\odot$ black hole at $r = ${n(rr / 1000, 1)}$ km. What is its Keplerian orbital period $2\\pi\\sqrt{r^3/GM}$? In milliseconds.`, `$${m}\\,M_\\odot$ のブラックホールの周りを、ガスが $r = ${n(rr / 1000, 1)}$ km で公転しています。ケプラー回転の周期 $2\\pi\\sqrt{r^3/GM}$ はいくらですか。ミリ秒で答えてください。`],
          a: { type: 'num', v: Pms, rel: 0.006, unit: ['ms', 'ms'] },
          hint: ['Use SI units throughout: $r$ in meters and $M$ in kilograms.', 'すべて SI 単位で計算します。$r$ はメートル、$M$ はキログラムです。'],
          sol: [[`$GM = ${sig(G * m * MSUN, 4)}$ m$^3$/s$^2$ and $r^3 = ${sig(rr ** 3, 4)}$ m$^3$.`, `$GM = ${sig(G * m * MSUN, 4)}$ m$^3$/s$^2$、$r^3 = ${sig(rr ** 3, 4)}$ m$^3$ です。`], [`$P = 2\\pi\\sqrt{r^3/GM} = ${n(Pms, 2)}$ ms: this radius is $${k}\\,r_{\\rm in}$, and quasi-periodic X-ray flickering on such timescales comes from gas this close in.`, `$P = 2\\pi\\sqrt{r^3/GM} = ${n(Pms, 2)}$ ms です。この半径は $${k}\\,r_{\\rm in}$ で、このくらいの時間尺度の準周期的な X 線のちらつきは、これほど内側のガスから生まれます。`]],
          set: { obj: 1, rp: k },
        };
      }
      const k = r.pick([2, 4, 8, 10, 16]), f = Math.pow(k, -0.75);
      return {
        q: [`Far from the inner edge a thin disk has $T \\propto r^{-3/4}$. If you move out by a factor of $${k}$ in radius, by what factor does the temperature change?`, `内縁から遠いところでは、薄い円盤は $T \\propto r^{-3/4}$ です。半径を $${k}$ 倍にすると、温度は何倍になりますか。`],
        a: { type: 'num', v: f, rel: 0.005 },
        hint: ['Raise the radius factor to the power $-3/4$.', '半径の倍率を $-3/4$ 乗します。'],
        sol: [[`$${k}^{-3/4} = ${n(f, 4)}$.`, `$${k}^{-3/4} = ${n(f, 4)}$ です。`], [`The flux $\\sigma T^4$ falls as $r^{-3}$, so the temperature falls only as its fourth root: $${n(f, 3)}$ of the inner value.`, `流束 $\\sigma T^4$ は $r^{-3}$ で下がるので、温度はその 4 乗根でしか下がらず、内側の値の $${n(f, 3)}$ 倍です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 1), o = r.int(0, 1), m = MBH[o][2], rin = o === 0 ? 7.0e6 : (6 * G * m * MSUN) / (2.998e8 ** 2), M = m * MSUN;
      if (form === 0) {
        const md = r.pick([1, 2, 5]) * Math.pow(10, o === 0 ? r.int(13, 14) : r.int(14, 15)), L = (G * M * md) / (2 * rin);
        return {
          q: [`A ${MBH[o][0]} of $${m}\\,M_\\odot$ accretes $${sig(md, 2)}$ kg/s through a disk whose inner edge is at $${n(rin / 1000, 1)}$ km. What is the disk luminosity $L = GM\\dot M/2r_{\\rm in}$? In watts.`, `$${m}\\,M_\\odot$ の${MBH[o][1]}が、内縁 $${n(rin / 1000, 1)}$ km の円盤を通して毎秒 $${sig(md, 2)}$ kg を降着しています。円盤の光度 $L = GM\\dot M/2r_{\\rm in}$ はいくらですか。W で答えてください。`],
          a: { type: 'num', v: L, rel: 0.006, unit: ['W', 'W'] },
          hint: ['Half of the potential energy lost down to $r_{\\rm in}$ is radiated; the other half stays as orbital kinetic energy.', '$r_{\\rm in}$ まで落ちる間に失うポテンシャルエネルギーの半分が放射され、残りの半分は公転の運動エネルギーとして残ります。'],
          sol: [[`$GM = ${sig(G * M, 4)}$ m$^3$/s$^2$, so $GM\\dot M = ${sig(G * M * md, 4)}$ W m.`, `$GM = ${sig(G * M, 4)}$ m$^3$/s$^2$ なので、$GM\\dot M = ${sig(G * M * md, 4)}$ W m です。`], [`$L = ${sig(G * M * md, 4)}/(2\\times${sig(rin, 4)}) = ${sig(L, 3)}$ W, or $${n(L / (1.2572e31 * m), 4)}$ of the Eddington luminosity.`, `$L = ${sig(G * M * md, 4)}/(2\\times${sig(rin, 4)}) = ${sig(L, 3)}$ W で、エディントン光度の $${n(L / (1.2572e31 * m), 4)}$ 倍です。`]],
          set: { obj: o },
        };
      }
      const lf = r.pick([-3, -2, -1, 0]), L = Math.pow(10, lf) * 1.2572e31 * m, Ts = Math.pow((3 * L) / (4 * PI * 5.670374e-8 * rin * rin), 0.25), Tm = 0.48791 * Ts;
      return {
        q: [`A disk around a ${MBH[o][0]} ($${m}\\,M_\\odot$, $r_{\\rm in} = ${n(rin / 1000, 1)}$ km) shines at $L = ${sig(L, 3)}$ W. With $\\sigma T_*^4 = 3L/4\\pi r_{\\rm in}^2$ and $T_{\\max} = 0.488\\,T_*$, what is the temperature of its hottest ring? In kelvin.`, `${MBH[o][1]}（$${m}\\,M_\\odot$、$r_{\\rm in} = ${n(rin / 1000, 1)}$ km）の周りの円盤が $L = ${sig(L, 3)}$ W で輝いています。$\\sigma T_*^4 = 3L/4\\pi r_{\\rm in}^2$、$T_{\\max} = 0.488\\,T_*$ とすると、最も熱い輪の温度はいくらですか。K で答えてください。`],
        a: { type: 'num', v: Tm, rel: 0.01, unit: ['K', 'K'] },
        hint: ['$\\sigma = 5.670\\times10^{-8}$ W m$^{-2}$ K$^{-4}$.', '$\\sigma = 5.670\\times10^{-8}$ W m$^{-2}$ K$^{-4}$ です。'],
        sol: [[`$T_*^4 = 3L/(4\\pi\\sigma r_{\\rm in}^2) = ${sig(Ts ** 4, 4)}$ K$^4$, so $T_* = ${sig(Ts, 4)}$ K.`, `$T_*^4 = 3L/(4\\pi\\sigma r_{\\rm in}^2) = ${sig(Ts ** 4, 4)}$ K$^4$ なので、$T_* = ${sig(Ts, 4)}$ K です。`], [`$T_{\\max} = 0.488\\,T_* = ${sig(Tm, 3)}$ K, reached at $r = \\tfrac{49}{36}r_{\\rm in}$; ${Tm > 1e6 ? 'this disk shines in X-rays' : 'this disk shines mainly in the ultraviolet'}.`, `$T_{\\max} = 0.488\\,T_* = ${sig(Tm, 3)}$ K で、$r = \\tfrac{49}{36}r_{\\rm in}$ で達します。${Tm > 1e6 ? 'この円盤は X 線で輝きます' : 'この円盤は主に紫外線で輝きます'}。`]],
        set: { obj: o, logl: lf },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['For a thin disk with zero torque at $r_{\\rm in}$, write $T/T_*$ as a function of $x = r/r_{\\rm in}$, where $\\sigma T_*^4 = 3GM\\dot M/8\\pi r_{\\rm in}^3$.', '内縁 $r_{\\rm in}$ でトルクがゼロの薄い円盤について、$\\sigma T_*^4 = 3GM\\dot M/8\\pi r_{\\rm in}^3$ として、$T/T_*$ を $x = r/r_{\\rm in}$ の関数で書いてください。'],
        a: { type: 'expr', v: '(x^(-3)*(1-x^(-1/2)))^(1/4)', vars: ['x'], dom: { x: [1.2, 9] }, lhs: ['$T/T_* =$', '$T/T_* =$'] },
        hint: ['Divide $\\sigma T^4 = \\tfrac{3GM\\dot M}{8\\pi r^3}(1 - \\sqrt{r_{\\rm in}/r})$ by $\\sigma T_*^4$.', '$\\sigma T^4 = \\tfrac{3GM\\dot M}{8\\pi r^3}(1 - \\sqrt{r_{\\rm in}/r})$ を $\\sigma T_*^4$ で割ります。'],
        sol: [['$(T/T_*)^4 = (r_{\\rm in}/r)^3(1 - \\sqrt{r_{\\rm in}/r}) = x^{-3}(1 - x^{-1/2})$.', '$(T/T_*)^4 = (r_{\\rm in}/r)^3(1 - \\sqrt{r_{\\rm in}/r}) = x^{-3}(1 - x^{-1/2})$ です。'], ['Taking the fourth root gives the profile; it vanishes at the inner edge, peaks at $x = 49/36$ and falls as $x^{-3/4}$ far out.', '4 乗根をとると分布が得られます。内縁でゼロになり、$x = 49/36$ で最大となり、遠方では $x^{-3/4}$ で下がります。']],
      };
      if (form === 1) {
        const k = r.pick([100, 1e4, 1e6, 1e7, 1e8]), f = Math.pow(k, -0.25);
        return {
          q: [`Two black holes accrete at the same fraction of their Eddington luminosity, and both have $r_{\\rm in} = 6GM/c^2$. One is $${sig(k, 1)}$ times heavier. What is the ratio of its hottest disk temperature to the lighter one's?`, `2 つのブラックホールが、それぞれのエディントン光度の同じ割合で降着していて、どちらも $r_{\\rm in} = 6GM/c^2$ です。一方は $${sig(k, 1)}$ 倍重いとします。重い方の円盤の最高温度は、軽い方の何倍ですか。`],
          a: { type: 'num', v: f, rel: 0.005 },
          hint: ['$L \\propto M$ and $r_{\\rm in} \\propto M$; use $\\sigma T^4 \\propto L/r_{\\rm in}^2$.', '$L \\propto M$、$r_{\\rm in} \\propto M$ です。$\\sigma T^4 \\propto L/r_{\\rm in}^2$ を使います。'],
          sol: [['$T^4 \\propto L/r_{\\rm in}^2 \\propto M/M^2 = M^{-1}$, so $T \\propto M^{-1/4}$.', '$T^4 \\propto L/r_{\\rm in}^2 \\propto M/M^2 = M^{-1}$ なので、$T \\propto M^{-1/4}$ です。'], [`The ratio is $(${sig(k, 1)})^{-1/4} = ${n(f, 4)}$: heavier holes have cooler disks.`, `比は $(${sig(k, 1)})^{-1/4} = ${n(f, 4)}$ で、重いブラックホールほど円盤は冷たくなります。`]],
        };
      }
      const m = r.pick([3, 5, 8, 10, 20]), rin = (6 * G * m * MSUN) / (2.998e8 ** 2), rp = (49 / 36) * rin;
      return {
        q: [`For a $${m}\\,M_\\odot$ black hole with $r_{\\rm in} = 6GM/c^2$, at what radius is the disk hottest? Use $T^4 \\propto r^{-3}(1 - \\sqrt{r_{\\rm in}/r})$. In km.`, `$r_{\\rm in} = 6GM/c^2$ の $${m}\\,M_\\odot$ のブラックホールで、円盤が最も熱くなる半径はどこですか。$T^4 \\propto r^{-3}(1 - \\sqrt{r_{\\rm in}/r})$ を使い、km で答えてください。`],
        a: { type: 'num', v: rp / 1000, rel: 0.006, unit: ['km', 'km'] },
        hint: ['Maximize $u^3(1 - \\sqrt u)$ with $u = r_{\\rm in}/r$.', '$u = r_{\\rm in}/r$ として $u^3(1 - \\sqrt u)$ を最大にします。'],
        sol: [[`$\\tfrac{d}{du}\\bigl(u^3 - u^{7/2}\\bigr) = 3u^2 - \\tfrac72u^{5/2} = 0$ gives $\\sqrt u = 6/7$, so $r = \\tfrac{49}{36}r_{\\rm in}$.`, `$\\tfrac{d}{du}\\bigl(u^3 - u^{7/2}\\bigr) = 3u^2 - \\tfrac72u^{5/2} = 0$ から $\\sqrt u = 6/7$ なので、$r = \\tfrac{49}{36}r_{\\rm in}$ です。`], [`$r_{\\rm in} = ${n(rin / 1000, 2)}$ km, so the hottest ring is at $${n(rp / 1000, 2)}$ km, just outside the inner edge.`, `$r_{\\rm in} = ${n(rin / 1000, 2)}$ km なので、最も熱い輪は $${n(rp / 1000, 2)}$ km、内縁のすぐ外側にあります。`]],
        set: { obj: 1, rp: 1.4 },
      };
    },
  ];

  /* ---------------- af-sedov-blast ---------------- */
  const XI = 1.1517;
  Q['af-sedov-blast'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const k = r.pick([2, 10, 32, 100, 243]), f = Math.pow(k, 0.4);
        return {
          q: [`A supernova remnant in its Sedov–Taylor phase gets $${k}$ times older. By what factor does its radius grow?`, `セドフ・テイラー段階にある超新星残骸の年齢が $${k}$ 倍になります。半径は何倍になりますか。`],
          a: { type: 'num', v: f, rel: 0.005 },
          hint: ['$R \\propto t^{2/5}$.', '$R \\propto t^{2/5}$ です。'],
          sol: [[`$R \\propto t^{2/5}$, so the factor is $${k}^{2/5}$.`, `$R \\propto t^{2/5}$ なので、倍率は $${k}^{2/5}$ です。`], [`$${k}^{0.4} = ${n(f, 3)}$: the blast slows as it sweeps up more gas.`, `$${k}^{0.4} = ${n(f, 3)}$ です。爆風は、より多くのガスを掃き集めるにつれて遅くなります。`]],
        };
      }
      const k = r.pick([2, 32, 1024]), q = r.pick([0, 1]), f = Math.pow(k, q === 0 ? 0.2 : -0.2);
      return {
        q: [q === 0 ? `At the same age, one explosion has $${k}$ times the energy of another in the same gas. What is the ratio of their radii?` : `At the same age and energy, one remnant expands into gas $${k}$ times denser. What is the ratio of its radius to the other's?`, q === 0 ? `同じ年齢で、一方の爆発のエネルギーが同じガス中のもう一方の $${k}$ 倍です。半径の比はいくらですか。` : `同じ年齢とエネルギーで、一方の残骸が $${k}$ 倍密なガスの中へ膨張します。その半径は、もう一方の何倍ですか。`],
        a: { type: 'num', v: f, rel: 0.005 },
        hint: ['$R = \\xi_0(Et^2/\\rho_0)^{1/5}$.', '$R = \\xi_0(Et^2/\\rho_0)^{1/5}$ です。'],
        sol: [[q === 0 ? `$R \\propto E^{1/5}$, so the ratio is $${k}^{1/5}$.` : `$R \\propto \\rho_0^{-1/5}$, so the ratio is $${k}^{-1/5}$.`, q === 0 ? `$R \\propto E^{1/5}$ なので、比は $${k}^{1/5}$ です。` : `$R \\propto \\rho_0^{-1/5}$ なので、比は $${k}^{-1/5}$ です。`], [`$${n(f, 4)}$: the fifth root makes the size very insensitive to both, which is why remnants of very different explosions look alike.`, `$${n(f, 4)}$ です。5 乗根のため、大きさはどちらにもほとんど左右されません。まったく異なる爆発の残骸が似て見えるのはこのためです。`]],
      };
    },
    (r) => {
      const form = r.int(0, 1), lE = r.step(43.5, 44.5, 0.5), E = Math.pow(10, lE), ln = r.pick([-1, 0, 0, 1]), nc = Math.pow(10, ln), tyr = r.pick([1000, 2000, 5000, 10000, 20000]), t = tyr * YR;
      const rho = 1.4 * MH * nc * 1e6, R = XI * Math.pow((E * t * t) / rho, 0.2), v = (0.4 * R) / t;
      if (form === 0) return {
        q: [`A supernova releases $E = ${sig(E, 2)}$ J into gas with $\\rho_0 = ${sig(rho, 3)}$ kg/m$^3$. Using $R = 1.152\\,(Et^2/\\rho_0)^{1/5}$, what is the shock radius after $${tyr}$ years? In parsecs ($1$ yr $= 3.156\\times10^7$ s, $1$ pc $= 3.086\\times10^{16}$ m).`, `超新星が $\\rho_0 = ${sig(rho, 3)}$ kg/m$^3$ のガス中に $E = ${sig(E, 2)}$ J を放出します。$R = 1.152\\,(Et^2/\\rho_0)^{1/5}$ を使うと、$${tyr}$ 年後の衝撃波の半径はいくらですか。パーセク（$1$ 年 $= 3.156\\times10^7$ s、$1$ pc $= 3.086\\times10^{16}$ m）で答えてください。`],
        a: { type: 'num', v: R / PC, rel: 0.01, unit: ['pc', 'pc'] },
        hint: ['Work in SI, take the fifth root, then convert meters to parsecs.', 'SI 単位で計算して 5 乗根をとり、メートルをパーセクに直します。'],
        sol: [[`$t = ${sig(t, 4)}$ s and $Et^2/\\rho_0 = ${sig((E * t * t) / rho, 4)}$ m$^5$.`, `$t = ${sig(t, 4)}$ s、$Et^2/\\rho_0 = ${sig((E * t * t) / rho, 4)}$ m$^5$ です。`], [`The fifth root is $${sig(Math.pow((E * t * t) / rho, 0.2), 4)}$ m, so $R = ${sig(R, 4)}$ m $= ${n(R / PC, 2)}$ pc.`, `5 乗根は $${sig(Math.pow((E * t * t) / rho, 0.2), 4)}$ m なので、$R = ${sig(R, 4)}$ m $= ${n(R / PC, 2)}$ pc です。`]],
        set: { logE: lE, logn: ln, age: Math.round(Math.log10(tyr) * 20) / 20, gam: 0 },
      };
      return {
        q: [`A remnant has radius $${n(R / PC, 2)}$ pc at an age of $${tyr}$ years. If it is in the Sedov–Taylor phase, how fast is its shock moving? In km/s.`, `ある残骸の半径は、年齢 $${tyr}$ 年で $${n(R / PC, 2)}$ pc です。セドフ・テイラー段階にあるとすると、衝撃波の速さはいくらですか。km/s で答えてください。`],
        a: { type: 'num', v: v / 1000, rel: 0.01, unit: ['km/s', 'km/s'] },
        hint: ['Differentiate $R \\propto t^{2/5}$.', '$R \\propto t^{2/5}$ を微分します。'],
        sol: [['$\\dot R = \\tfrac25 R/t$.', '$\\dot R = \\tfrac25 R/t$ です。'], [`$\\dot R = 0.4\\times${sig(R, 4)}/${sig(t, 4)} = ${n(v / 1000, 0)}$ km/s, only two fifths of the mean speed $R/t$, because the shock was faster when young.`, `$\\dot R = 0.4\\times${sig(R, 4)}/${sig(t, 4)} = ${n(v / 1000, 0)}$ km/s です。若いときの衝撃波はもっと速かったので、平均の速さ $R/t$ の 5 分の 2 にすぎません。`]],
        set: { logE: lE, logn: ln, age: Math.round(Math.log10(tyr) * 20) / 20, gam: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['For a strong shock in a gas with adiabatic index $g$, write the density compression $\\rho_s/\\rho_0$ as a function of $g$.', '断熱指数 $g$ の気体中の強い衝撃波について、密度の圧縮比 $\\rho_s/\\rho_0$ を $g$ の関数で書いてください。'],
        a: { type: 'expr', v: '(g+1)/(g-1)', vars: ['g'], dom: { g: [1.1, 2] }, lhs: ['$\\rho_s/\\rho_0 =$', '$\\rho_s/\\rho_0 =$'] },
        hint: ['Take the Rankine–Hugoniot density ratio in the limit of infinite Mach number.', 'ランキン・ユゴニオの密度比で、マッハ数を無限大にした極限をとります。'],
        sol: [['The jump condition gives $\\rho_s/\\rho_0 = (g+1)M^2/((g-1)M^2 + 2)$ for Mach number $M$.', '跳びの条件から、マッハ数 $M$ について $\\rho_s/\\rho_0 = (g+1)M^2/((g-1)M^2 + 2)$ です。'], ['As $M \\to \\infty$ this tends to $(g+1)/(g-1)$: 4 for a monatomic gas, 6 for a diatomic one, however strong the shock.', '$M \\to \\infty$ でこれは $(g+1)/(g-1)$ に近づきます。単原子気体では 4、2 原子気体では 6 で、衝撃波がどれほど強くてもこれ以上にはなりません。']],
        set: { gam: 0 },
      };
      if (form === 1) {
        const v = r.step(300, 3000, 100), Tk = ((3 / 16) * 0.6 * MH * (v * 1000) ** 2) / KB;
        return {
          q: [`A shock with $\\gamma = 5/3$ moves at $${v}$ km/s into cold gas. Using $kT_s = \\tfrac{3}{16}\\mu m_{\\rm H}\\dot R^2$ with $\\mu = 0.6$, what is the temperature behind it? In millions of kelvin.`, `$\\gamma = 5/3$ の衝撃波が、冷たいガスの中を $${v}$ km/s で進みます。$\\mu = 0.6$ として $kT_s = \\tfrac{3}{16}\\mu m_{\\rm H}\\dot R^2$ を使うと、その後ろの温度はいくらですか。100 万 K 単位で答えてください。`],
          a: { type: 'num', v: Tk / 1e6, rel: 0.01, unit: ['million K', '百万 K'] },
          hint: ['$\\tfrac{2(\\gamma - 1)}{(\\gamma + 1)^2} = \\tfrac{3}{16}$ for $\\gamma = 5/3$.', '$\\gamma = 5/3$ では $\\tfrac{2(\\gamma - 1)}{(\\gamma + 1)^2} = \\tfrac{3}{16}$ です。'],
          sol: [[`$\\mu m_{\\rm H}\\dot R^2 = ${sig(0.6 * MH * (v * 1000) ** 2, 4)}$ J.`, `$\\mu m_{\\rm H}\\dot R^2 = ${sig(0.6 * MH * (v * 1000) ** 2, 4)}$ J です。`], [`$T_s = \\tfrac{3}{16}\\times${sig(0.6 * MH * (v * 1000) ** 2, 4)}/k = ${sig(Tk, 3)}$ K, about $${n(Tk / 1e6, 2)}$ million kelvin: ${Tk > 1e6 ? 'hot enough to emit X-rays' : 'cool enough to radiate quickly, ending the Sedov phase'}.`, `$T_s = \\tfrac{3}{16}\\times${sig(0.6 * MH * (v * 1000) ** 2, 4)}/k = ${sig(Tk, 3)}$ K で、約 $${n(Tk / 1e6, 2)}$ 百万 K です。${Tk > 1e6 ? 'X 線を出すほど高温です' : '速やかに放射で冷えるほど低温で、セドフ段階は終わります'}。`]],
        };
      }
      const E = 1e44, rho = 1.4 * MH * 1e6, Rpc = r.pick([5, 8, 10, 15, 20]), R = Rpc * PC, t = Math.pow(R / XI, 2.5) * Math.sqrt(rho / E), tyr = t / YR;
      return {
        q: [`A remnant of a $10^{44}$ J explosion in gas with $\\rho_0 = 2.34\\times10^{-21}$ kg/m$^3$ is $${Rpc}$ pc in radius. If it is in the Sedov–Taylor phase ($\\xi_0 = 1.152$), how old is it? In years.`, `$\\rho_0 = 2.34\\times10^{-21}$ kg/m$^3$ のガス中の、$10^{44}$ J の爆発の残骸の半径が $${Rpc}$ pc です。セドフ・テイラー段階（$\\xi_0 = 1.152$）にあるとすると、年齢はいくらですか。年で答えてください。`],
        a: { type: 'num', v: tyr, rel: 0.012, unit: ['yr', '年'] },
        hint: ['Solve $R = \\xi_0(Et^2/\\rho_0)^{1/5}$ for $t$: $t = (R/\\xi_0)^{5/2}(\\rho_0/E)^{1/2}$.', '$R = \\xi_0(Et^2/\\rho_0)^{1/5}$ を $t$ について解くと $t = (R/\\xi_0)^{5/2}(\\rho_0/E)^{1/2}$ です。'],
        sol: [[`$R/\\xi_0 = ${sig(R / XI, 4)}$ m, and its $5/2$ power is $${sig(Math.pow(R / XI, 2.5), 4)}$.`, `$R/\\xi_0 = ${sig(R / XI, 4)}$ m で、その $5/2$ 乗は $${sig(Math.pow(R / XI, 2.5), 4)}$ です。`], [`$(\\rho_0/E)^{1/2} = ${sig(Math.sqrt(rho / E), 4)}$, so $t = ${sig(t, 3)}$ s $= ${n(tyr, 0)}$ yr. Because $t \\propto R^{5/2}$, a remnant twice as large is $5.7$ times older.`, `$(\\rho_0/E)^{1/2} = ${sig(Math.sqrt(rho / E), 4)}$ なので、$t = ${sig(t, 3)}$ s $= ${n(tyr, 0)}$ 年です。$t \\propto R^{5/2}$ なので、2 倍の大きさの残骸は 5.7 倍古いことになります。`]],
        set: { logE: 44, logn: 0, age: Math.min(4.5, Math.max(2, Math.round(Math.log10(tyr) * 20) / 20)), gam: 0 },
      };
    },
  ];
})();
