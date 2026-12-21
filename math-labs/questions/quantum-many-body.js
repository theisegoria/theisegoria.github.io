'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI, Z32 = 2.612375348685488, Z3 = 1.2020569031595942;
  const TC = Math.pow(4 / (3 * Math.sqrt(PI) * Z32), 2 / 3);                 // k_B T_c / e_F for the uniform gas
  const HK = (6.62607015e-34 / 1.380649e-23) * 1e9;                          // h / k_B in nK per Hz
  const HBAR = 1.054571817e-34, MRB = 86.909180527 * 1.6605390666e-27;
  const KIND = [['Fermi–Dirac', 'フェルミ・ディラック', '+1'], ['Bose–Einstein', 'ボース・アインシュタイン', '-1'], ['Boltzmann', 'ボルツマン', '']];

  /* ---------------- qmb-occupation ---------------- */
  Q['qmb-occupation'] = [
    (r) => {
      const k = r.int(0, 2), x = r.step(0.2, 3, 0.1), v = k === 0 ? 1 / (Math.exp(x) + 1) : k === 1 ? 1 / Math.expm1(x) : Math.exp(-x);
      const f = k === 2 ? `e^{-${n(x, 1)}}` : `1/(e^{${n(x, 1)}}${KIND[k][2]})`;
      return {
        q: [`A state lies $${n(x, 1)}\\,k_BT$ above the chemical potential. What is its mean occupation $\\bar n$ in the ${KIND[k][0]} distribution? Three decimals.`, `ある状態が化学ポテンシャルより $${n(x, 1)}\\,k_BT$ 上にあります。${KIND[k][1]}分布での平均占有数 $\\bar n$ はいくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v, tol: 0.0006 },
        hint: ['$\\bar n = 1/(e^{x}+1)$ for fermions, $1/(e^{x}-1)$ for bosons, $e^{-x}$ classically, with $x = (\\varepsilon-\\mu)/k_BT$.', 'フェルミ粒子では $\\bar n = 1/(e^{x}+1)$、ボース粒子では $1/(e^{x}-1)$、古典的には $e^{-x}$ です。$x = (\\varepsilon-\\mu)/k_BT$ です。'],
        sol: [[`Here $x = ${n(x, 1)}$, so $\\bar n = ${f}$.`, `ここでは $x = ${n(x, 1)}$ なので $\\bar n = ${f}$ です。`], [`$\\bar n = ${n(v, 4)}$. ${k === 1 ? 'The boson occupation is the largest of the three: the minus sign rewards crowding.' : k === 0 ? 'A fermion state can never hold more than one particle.' : 'The classical value lies between the two quantum ones.'}`, `$\\bar n = ${n(v, 4)}$ です。${k === 1 ? 'ボース粒子の占有数は 3 つの中で最大です。マイナス符号が密集を後押しします。' : k === 0 ? 'フェルミ粒子の状態には 1 個を超える粒子は入れません。' : '古典的な値は 2 つの量子的な値の間にあります。'}`]],
      };
    },
    (r) => {
      const form = r.int(0, 1), t = form === 0 ? r.step(0.05, 0.42, 0.01) : r.step(0.02, 0.15, 0.01);
      if (form === 0) {
        const f = 1 - Math.pow(t / TC, 1.5);
        return {
          q: [`An ideal Bose gas condenses at $k_BT_c = 0.436\\,\\varepsilon_F$. What fraction $N_0/N$ of its particles is in the ground state at $k_BT = ${n(t, 2)}\\,\\varepsilon_F$? Three decimals.`, `理想ボース気体は $k_BT_c = 0.436\\,\\varepsilon_F$ で凝縮します。$k_BT = ${n(t, 2)}\\,\\varepsilon_F$ では、粒子の何割 $N_0/N$ が基底状態にありますか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: f, tol: 0.002 },
          hint: ['The excited states hold $N(T/T_c)^{3/2}$ particles in a box.', '箱の中では、励起状態に入るのは $N(T/T_c)^{3/2}$ 個です。'],
          sol: [[`$T/T_c = ${n(t, 2)}/0.436 = ${n(t / TC, 4)}$.`, `$T/T_c = ${n(t, 2)}/0.436 = ${n(t / TC, 4)}$ です。`], [`$N_0/N = 1 - ${n(t / TC, 4)}^{3/2} = ${n(f, 4)}$: that many particles share one quantum state.`, `$N_0/N = 1 - ${n(t / TC, 4)}^{3/2} = ${n(f, 4)}$ です。これだけの粒子が 1 つの量子状態を共有しています。`]],
          set: { t },
        };
      }
      const mu = 1 - (PI * PI * t * t) / 12;
      return {
        q: [`Use Sommerfeld's expansion $\\mu \\approx \\varepsilon_F\\,(1 - \\pi^2 t^2/12)$ to find the chemical potential of a Fermi gas at $t = k_BT/\\varepsilon_F = ${n(t, 2)}$, in units of $\\varepsilon_F$. Four decimals.`, `ゾンマーフェルト展開 $\\mu \\approx \\varepsilon_F\\,(1 - \\pi^2 t^2/12)$ を使って、$t = k_BT/\\varepsilon_F = ${n(t, 2)}$ のフェルミ気体の化学ポテンシャルを $\\varepsilon_F$ を単位として求めてください。小数第 4 位まで答えてください。`],
        a: { type: 'num', v: mu, tol: 0.00006 },
        hint: ['Only the thin shell within a few $k_BT$ of $\\varepsilon_F$ feels the temperature.', '温度を感じるのは、$\\varepsilon_F$ から $k_BT$ の数倍以内の薄い殻だけです。'],
        sol: [[`$\\pi^2 t^2/12 = ${n((PI * PI * t * t) / 12, 5)}$.`, `$\\pi^2 t^2/12 = ${n((PI * PI * t * t) / 12, 5)}$ です。`], [`$\\mu = ${n(mu, 5)}\\,\\varepsilon_F$: a metal at room temperature has $t \\approx 0.005$, so its $\\mu$ is $\\varepsilon_F$ to a few parts in a million.`, `$\\mu = ${n(mu, 5)}\\,\\varepsilon_F$ です。室温の金属は $t \\approx 0.005$ なので、$\\mu$ は 100 万分の数の精度で $\\varepsilon_F$ に等しくなります。`]],
        set: { t },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const f = r.pick([0.1, 0.25, 0.5, 0.75, 0.9]), t = TC * Math.pow(1 - f, 2 / 3);
        return {
          q: [`At what temperature $k_BT/\\varepsilon_F$ does an ideal Bose gas in a box have $${Math.round(f * 100)}\\%$ of its particles in the condensate? ($k_BT_c = 0.436\\,\\varepsilon_F$.) Three decimals.`, `箱の中の理想ボース気体で、粒子の $${Math.round(f * 100)}\\%$ が凝縮体に入るのは、温度 $k_BT/\\varepsilon_F$ がいくらのときですか。（$k_BT_c = 0.436\\,\\varepsilon_F$ とします。）小数第 3 位まで答えてください。`],
          a: { type: 'num', v: t, tol: 0.0015 },
          hint: ['Invert $N_0/N = 1-(T/T_c)^{3/2}$.', '$N_0/N = 1-(T/T_c)^{3/2}$ を逆に解きます。'],
          sol: [[`$(T/T_c)^{3/2} = 1 - ${n(f, 2)} = ${n(1 - f, 2)}$, so $T/T_c = ${n(1 - f, 2)}^{2/3} = ${n(Math.pow(1 - f, 2 / 3), 4)}$.`, `$(T/T_c)^{3/2} = 1 - ${n(f, 2)} = ${n(1 - f, 2)}$ なので $T/T_c = ${n(1 - f, 2)}^{2/3} = ${n(Math.pow(1 - f, 2 / 3), 4)}$ です。`], [`$k_BT = ${n(Math.pow(1 - f, 2 / 3), 4)} \\times 0.436\\,\\varepsilon_F = ${n(t, 4)}\\,\\varepsilon_F$.`, `$k_BT = ${n(Math.pow(1 - f, 2 / 3), 4)} \\times 0.436\\,\\varepsilon_F = ${n(t, 4)}\\,\\varepsilon_F$ です。`]],
          set: { t: Math.round(t * 100) / 100 },
        };
      }
      const which = r.int(0, 1);
      return {
        q: [which ? 'Three ideal gases (fermions, bosons, classical particles) have the same density and temperature, well below $T_c$. Which has the highest energy per particle, and why?' : 'An ideal Bose gas is cooled below $T_c$. Why does its chemical potential stop at $\\mu = 0$ instead of rising further?', which ? '3 つの理想気体（フェルミ粒子、ボース粒子、古典粒子）が、同じ密度と $T_c$ よりずっと低い同じ温度にあります。粒子あたりのエネルギーが最も高いのはどれで、それはなぜですか。' : '理想ボース気体を $T_c$ より下まで冷やします。化学ポテンシャルがそれ以上上がらず $\\mu = 0$ で止まるのはなぜですか。'],
        a: { type: 'choice', v: 0, opts: which ? [['The fermions: each state holds at most one, so they must fill states up to $\\varepsilon_F$ even at $T = 0$', 'フェルミ粒子です。各状態に 1 個までしか入れないので、$T = 0$ でも $\\varepsilon_F$ まで状態を埋めなければなりません'], ['The bosons: their occupations are the largest', 'ボース粒子です。占有数が最も大きいからです'], ['All the same: energy depends only on temperature', 'すべて同じです。エネルギーは温度だけで決まります']] : [['A positive $\\mu$ would make the occupation of the ground state negative; the extra particles go into the ground state instead', '$\\mu$ が正になると基底状態の占有数が負になってしまうので、余った粒子は代わりに基底状態に入ります'], ['Because the gas becomes a liquid', '気体が液体になるからです'], ['Because $\\mu$ always equals $k_BT$', '$\\mu$ は常に $k_BT$ に等しいからです']] },
        hint: [which ? 'Think about $T = 0$.' : 'Look at $1/(e^{(\\varepsilon_0-\\mu)/k_BT}-1)$ for the lowest level.', which ? '$T = 0$ のときを考えます。' : '最低準位の $1/(e^{(\\varepsilon_0-\\mu)/k_BT}-1)$ を見ます。'],
        sol: [[which ? 'At $T = 0$ the Fermi gas has $\\tfrac35\\varepsilon_F$ per particle, the Bose gas none, and the classical gas $\\tfrac32k_BT$.' : 'The ground-state occupation is positive only for $\\mu < \\varepsilon_0 = 0$ and diverges as $\\mu \\to 0$.', which ? '$T = 0$ でフェルミ気体は粒子あたり $\\tfrac35\\varepsilon_F$ をもち、ボース気体は 0、古典気体は $\\tfrac32k_BT$ です。' : '基底状態の占有数は $\\mu < \\varepsilon_0 = 0$ のときだけ正で、$\\mu \\to 0$ で発散します。'], [which ? 'The exclusion principle, not heat, gives the Fermi gas its energy and pressure.' : 'So $\\mu$ sticks just below zero and the ground state absorbs a macroscopic number of particles: the condensate.', which ? 'フェルミ気体のエネルギーと圧力を生むのは熱ではなく排他原理です。' : 'そのため $\\mu$ は 0 のすぐ下にとどまり、基底状態が巨視的な数の粒子を吸い込みます。これが凝縮体です。']],
        set: { t: 0.2 },
      };
    },
  ];

  /* ---------------- qmb-bec-trap ---------------- */
  const tcOf = (N, f) => HK * f * Math.cbrt(N / Z3);
  Q['qmb-bec-trap'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const tau = r.step(0.2, 0.95, 0.05), fr = 1 - tau ** 3;
        return {
          q: [`A cloud in a harmonic trap is at $T = ${n(tau, 2)}\\,T_c$. What fraction of the atoms is in the condensate? Three decimals.`, `調和型トラップの雲が $T = ${n(tau, 2)}\\,T_c$ にあります。原子の何割が凝縮体に入っていますか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: fr, tol: 0.0006 },
          hint: ['In a harmonic trap $N_0/N = 1 - (T/T_c)^3$.', '調和型トラップでは $N_0/N = 1 - (T/T_c)^3$ です。'],
          sol: [[`$(T/T_c)^3 = ${n(tau, 2)}^3 = ${n(tau ** 3, 4)}$.`, `$(T/T_c)^3 = ${n(tau, 2)}^3 = ${n(tau ** 3, 4)}$ です。`], [`$N_0/N = ${n(fr, 4)}$: the cube, not the $3/2$ power of a box, because the trap's density of states grows as $\\varepsilon^2$.`, `$N_0/N = ${n(fr, 4)}$ です。箱の $3/2$ 乗ではなく 3 乗になるのは、トラップの状態密度が $\\varepsilon^2$ のように増えるからです。`]],
          set: { lgN: 5, f: 100, T: Math.round((tau * tcOf(1e5, 100)) / 5) * 5 },
        };
      }
      const f = r.step(20, 400, 5), q = HK * f;
      return {
        q: [`What is $\\hbar\\omega/k_B$, in nK, for a trap of frequency $${f}$ Hz? Two decimals.`, `周波数 $${f}$ Hz のトラップの $\\hbar\\omega/k_B$ は何 nK ですか。小数第 2 位まで答えてください。`],
        a: { type: 'num', v: q, tol: 0.006, unit: ['nK', 'nK'] },
        hint: ['$\\hbar\\omega = hf$, and $h/k_B = 4.799\\times10^{-11}$ K s.', '$\\hbar\\omega = hf$、$h/k_B = 4.799\\times10^{-11}$ K s です。'],
        sol: [[`$hf/k_B = 4.799\\times10^{-11} \\times ${f}$ K.`, `$hf/k_B = 4.799\\times10^{-11} \\times ${f}$ K です。`], [`$= ${n(q, 3)}$ nK: the spacing of the trap's levels, far below the temperature of any thermal cloud.`, `$= ${n(q, 3)}$ nK です。これはトラップの準位の間隔で、熱的な雲の温度よりずっと低い値です。`]],
        set: { f },
      };
    },
    (r) => {
      const form = r.int(0, 1), lg = r.step(4, 6.5, 0.5), N = Math.pow(10, lg), f = r.step(50, 300, 10), Tc = tcOf(N, f);
      if (form === 0) return {
        q: [`$N = ${sig(N, 3)}$ rubidium atoms are held in a trap of mean frequency $${f}$ Hz. What is the condensation temperature $T_c = (\\hbar\\omega/k_B)(N/\\zeta(3))^{1/3}$, with $\\zeta(3) = 1.202$? In nK.`, `$N = ${sig(N, 3)}$ 個のルビジウム原子が、平均周波数 $${f}$ Hz のトラップに捕らえられています。凝縮温度 $T_c = (\\hbar\\omega/k_B)(N/\\zeta(3))^{1/3}$ はいくらですか。$\\zeta(3) = 1.202$ とします。nK で答えてください。`],
        a: { type: 'num', v: Tc, rel: 0.004, unit: ['nK', 'nK'] },
        hint: ['$\\hbar\\omega/k_B = 0.04799\\,\\mathrm{nK} \\times f/\\mathrm{Hz}$.', '$\\hbar\\omega/k_B = 0.04799\\,\\mathrm{nK} \\times f/\\mathrm{Hz}$ です。'],
        sol: [[`$\\hbar\\omega/k_B = ${n(HK * f, 4)}$ nK and $(N/\\zeta(3))^{1/3} = ${n(Math.cbrt(N / Z3), 4)}$.`, `$\\hbar\\omega/k_B = ${n(HK * f, 4)}$ nK、$(N/\\zeta(3))^{1/3} = ${n(Math.cbrt(N / Z3), 4)}$ です。`], [`$T_c = ${n(Tc, 4)}$ nK.`, `$T_c = ${n(Tc, 4)}$ nK です。`]],
        set: { lgN: lg, f, T: Math.min(600, Math.max(5, Math.round(Tc / 5) * 5)) },
      };
      const T = Math.round((Tc * r.step(0.3, 0.9, 0.1)) / 5) * 5, N0 = N * (1 - (T / Tc) ** 3);
      return {
        q: [`A cloud of $N = ${sig(N, 3)}$ atoms in a $${f}$ Hz trap has $T_c = ${n(Tc, 1)}$ nK. How many atoms are in the condensate at $T = ${T}$ nK? Three significant figures.`, `$${f}$ Hz のトラップにある $N = ${sig(N, 3)}$ 個の原子の雲は $T_c = ${n(Tc, 1)}$ nK です。$T = ${T}$ nK では、凝縮体に何個の原子がありますか。有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: N0, rel: 0.006 },
        hint: ['$N_0 = N\\,(1 - (T/T_c)^3)$.', '$N_0 = N\\,(1 - (T/T_c)^3)$ です。'],
        sol: [[`$T/T_c = ${n(T / Tc, 4)}$, cubed $${n((T / Tc) ** 3, 4)}$.`, `$T/T_c = ${n(T / Tc, 4)}$ で、その 3 乗は $${n((T / Tc) ** 3, 4)}$ です。`], [`$N_0 = ${sig(N, 3)} \\times ${n(1 - (T / Tc) ** 3, 4)} = ${sig(N0, 3)}$.`, `$N_0 = ${sig(N, 3)} \\times ${n(1 - (T / Tc) ** 3, 4)} = ${sig(N0, 3)}$ です。`]],
        set: { lgN: lg, f, T: Math.min(600, Math.max(5, T)) },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const fc = r.pick([0.2, 0.5, 0.8, 0.9]), tau = Math.cbrt(1 - fc);
        return {
          q: [`At what $T/T_c$ does a trapped ideal Bose gas hold $${Math.round(fc * 100)}\\%$ of its atoms in the condensate? Three decimals.`, `トラップの理想ボース気体で、原子の $${Math.round(fc * 100)}\\%$ が凝縮体に入るのは $T/T_c$ がいくらのときですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: tau, tol: 0.0006 },
          hint: ['Invert $N_0/N = 1-(T/T_c)^3$.', '$N_0/N = 1-(T/T_c)^3$ を逆に解きます。'],
          sol: [[`$(T/T_c)^3 = ${n(1 - fc, 2)}$.`, `$(T/T_c)^3 = ${n(1 - fc, 2)}$ です。`], [`$T/T_c = ${n(1 - fc, 2)}^{1/3} = ${n(tau, 4)}$: even a large condensate needs only a modest cooling below $T_c$.`, `$T/T_c = ${n(1 - fc, 2)}^{1/3} = ${n(tau, 4)}$ です。大きな凝縮体でも、$T_c$ より少し冷やすだけで得られます。`]],
          set: { lgN: 5, f: 100, T: Math.round((tau * tcOf(1e5, 100)) / 5) * 5 },
        };
      }
      if (form === 1) {
        const k = r.pick([2, 3, 4]), fac = k ** 3;
        return {
          q: [`By what factor must the number of atoms grow to raise $T_c$ by a factor of $${k}$ at the same trap frequency?`, `同じトラップ周波数で $T_c$ を $${k}$ 倍にするには、原子の数を何倍にしなければなりませんか。`],
          a: { type: 'int', v: fac },
          hint: ['$T_c \\propto N^{1/3}$.', '$T_c \\propto N^{1/3}$ です。'],
          sol: [[`$T_c \\propto N^{1/3}$, so $N \\propto T_c^3$.`, `$T_c \\propto N^{1/3}$ なので $N \\propto T_c^3$ です。`], [`$${k}^3 = ${fac}$. Stiffening the trap is cheaper: $T_c \\propto \\omega$.`, `$${k}^3 = ${fac}$ です。トラップを硬くする方が楽で、$T_c \\propto \\omega$ です。`]],
          set: { lgN: 5, f: 100 },
        };
      }
      const f = r.step(20, 400, 10), a = Math.sqrt(HBAR / (MRB * 2 * PI * f)) * 1e6;
      return {
        q: [`What is the ground-state size $a_{\\rm ho} = \\sqrt{\\hbar/m\\omega}$ of a rubidium-87 condensate ($m = 1.443\\times10^{-25}$ kg) in a $${f}$ Hz trap? In µm, three significant figures.`, `$${f}$ Hz のトラップにあるルビジウム 87 の凝縮体（$m = 1.443\\times10^{-25}$ kg）の基底状態の大きさ $a_{\\rm ho} = \\sqrt{\\hbar/m\\omega}$ はいくらですか。µm で有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: a, rel: 0.006, unit: ['µm', 'µm'] },
        hint: ['$\\omega = 2\\pi f$; the answer is independent of temperature and atom number.', '$\\omega = 2\\pi f$ です。答えは温度にも原子数にもよりません。'],
        sol: [[`$m\\omega = 1.443\\times10^{-25} \\times 2\\pi \\times ${f} = ${sig(MRB * 2 * PI * f, 4)}$ kg/s.`, `$m\\omega = 1.443\\times10^{-25} \\times 2\\pi \\times ${f} = ${sig(MRB * 2 * PI * f, 4)}$ kg/s です。`], [`$a_{\\rm ho} = \\sqrt{1.0546\\times10^{-34}/${sig(MRB * 2 * PI * f, 4)}} = ${sig(a, 3)}$ µm, a few times narrower than the thermal cloud at $T_c$.`, `$a_{\\rm ho} = \\sqrt{1.0546\\times10^{-34}/${sig(MRB * 2 * PI * f, 4)}} = ${sig(a, 3)}$ µm で、$T_c$ での熱的な雲より何倍も細くなります。`]],
        set: { f },
      };
    },
  ];

  /* ---------------- qmb-exchange ---------------- */
  Q['qmb-exchange'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const x0 = r.step(0.3, 2, 0.05), o = Math.exp(-2 * x0 * x0);
        return {
          q: [`Two coherent-state packets released from $\\pm x_0$ with $x_0 = ${n(x0, 2)}$ (trap units) have overlap $|\\langle\\psi_a|\\psi_b\\rangle|^2 = e^{-2x_0^2}$. What is it? Four decimals.`, `$x_0 = ${n(x0, 2)}$（トラップの単位）で $\\pm x_0$ から放した 2 つのコヒーレント状態の波束の重なりは $|\\langle\\psi_a|\\psi_b\\rangle|^2 = e^{-2x_0^2}$ です。いくらですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: o, tol: 0.00006 },
          hint: ['Substitute; it does not change as the packets swing.', '代入します。波束が往復しても変わりません。'],
          sol: [[`$2x_0^2 = ${n(2 * x0 * x0, 4)}$.`, `$2x_0^2 = ${n(2 * x0 * x0, 4)}$ です。`], [`$e^{-${n(2 * x0 * x0, 4)}} = ${n(o, 5)}$: the smaller it is, the less the exchange term matters on average.`, `$e^{-${n(2 * x0 * x0, 4)}} = ${n(o, 5)}$ です。小さいほど、交換項の平均的な効果は小さくなります。`]],
          set: { x0, stat: 1 },
        };
      }
      const s = r.int(1, 2);
      return {
        q: [`Two identical ${s === 2 ? 'fermions' : 'bosons'} (same spin state) are in different single-particle states. Compared with distinguishable particles in the same states, what is the probability density of finding both at the same point?`, `同じスピン状態にある 2 つの同種の${s === 2 ? 'フェルミ粒子' : 'ボース粒子'}が、異なる 1 粒子状態にあります。同じ状態にある区別できる粒子と比べて、2 つを同じ点に見つける確率密度はどうなりますか。`],
        a: { type: 'choice', v: 0, fixed: true, opts: s === 2 ? [['Exactly zero, everywhere on the diagonal', '対角線上のどこでもちょうど 0'], ['The same', '同じ'], ['Twice as large (divided by the normalization)', '2 倍（規格化で割ったもの）']] : [['Twice as large, divided by the normalization $1 + |\\langle\\psi_a|\\psi_b\\rangle|^2$', '2 倍を規格化の $1 + |\\langle\\psi_a|\\psi_b\\rangle|^2$ で割ったもの'], ['Exactly zero', 'ちょうど 0'], ['The same', '同じ']] },
        hint: ['Set $x_1 = x_2$ in $\\psi_a(x_1)\\psi_b(x_2) \\pm \\psi_b(x_1)\\psi_a(x_2)$.', '$\\psi_a(x_1)\\psi_b(x_2) \\pm \\psi_b(x_1)\\psi_a(x_2)$ で $x_1 = x_2$ とおきます。'],
        sol: [[`At $x_1 = x_2 = x$ both terms equal $\\psi_a(x)\\psi_b(x)$.`, `$x_1 = x_2 = x$ では、2 つの項はどちらも $\\psi_a(x)\\psi_b(x)$ です。`], [s === 2 ? 'Their difference is zero: the Pauli hole, with no force involved.' : 'Their sum doubles the amplitude, so $|\\Psi|^2 = 4|\\psi_a\\psi_b|^2/(2(1+|\\langle\\psi_a|\\psi_b\\rangle|^2))$: bunching.', s === 2 ? '差は 0 です。これがパウリの穴で、力は関わっていません。' : '和は振幅を 2 倍にするので $|\\Psi|^2 = 4|\\psi_a\\psi_b|^2/(2(1+|\\langle\\psi_a|\\psi_b\\rangle|^2))$ です。これが集群です。']],
        set: { stat: s, ph: 90 },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const x0 = r.step(0.5, 2.5, 0.1), ph = r.pick([0, 30, 45, 60, 90, 120, 180]), c = Math.round(Math.cos((ph * PI) / 180) * 1e12) / 1e12, d = 1 + 4 * x0 * x0 * c * c;
        return {
          q: [`Two distinguishable particles are released from $\\pm x_0$, $x_0 = ${n(x0, 1)}$, in the same trap (units $\\hbar = m = \\omega = 1$, packet variance $\\tfrac12$). What is $\\langle(x_1-x_2)^2\\rangle$ at phase $\\omega t = ${ph}^\\circ$? Three decimals.`, `区別できる 2 つの粒子を、同じトラップ（単位 $\\hbar = m = \\omega = 1$、波束の分散 $\\tfrac12$）の $\\pm x_0$、$x_0 = ${n(x0, 1)}$ から放します。位相 $\\omega t = ${ph}^\\circ$ での $\\langle(x_1-x_2)^2\\rangle$ はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: d, tol: 0.0006 },
          hint: ['The centers are at $\\pm x_0\\cos\\omega t$; add the two variances.', '中心は $\\pm x_0\\cos\\omega t$ にあります。2 つの分散を足します。'],
          sol: [[`The mean separation is $2x_0\\cos\\omega t = ${n(2 * x0 * c, 4)}$.`, `平均の間隔は $2x_0\\cos\\omega t = ${n(2 * x0 * c, 4)}$ です。`], [`$\\langle(x_1-x_2)^2\\rangle = (${n(2 * x0 * c, 4)})^2 + \\tfrac12 + \\tfrac12 = ${n(d, 4)}$.`, `$\\langle(x_1-x_2)^2\\rangle = (${n(2 * x0 * c, 4)})^2 + \\tfrac12 + \\tfrac12 = ${n(d, 4)}$ です。`]],
          set: { stat: 0, x0, ph },
        };
      }
      const k = r.int(0, 4), s = r.int(0, 2), dist = 2 * k + 2, d = s === 0 ? dist : s === 1 ? k + 1 : 3 * k + 3, nm = ['distinguishable particles', 'bosons', 'fermions'][s], nj = ['区別できる粒子', 'ボース粒子', 'フェルミ粒子'][s];
      return {
        q: [`Two ${nm} occupy the oscillator levels $n = ${k}$ and $n = ${k + 1}$ ($\\hbar = m = \\omega = 1$). Using $\\langle x^2\\rangle_n = n + \\tfrac12$ and $|\\langle n|x|n+1\\rangle|^2 = (n+1)/2$, find $\\langle(x_1-x_2)^2\\rangle$.`, `2 つの${nj}が振動子の準位 $n = ${k}$ と $n = ${k + 1}$ を占めています（$\\hbar = m = \\omega = 1$）。$\\langle x^2\\rangle_n = n + \\tfrac12$ と $|\\langle n|x|n+1\\rangle|^2 = (n+1)/2$ を使って $\\langle(x_1-x_2)^2\\rangle$ を求めてください。`],
        a: { type: 'num', v: d, tol: 0.001 },
        hint: ['For identical particles $\\langle(x_1-x_2)^2\\rangle = \\langle x^2\\rangle_a + \\langle x^2\\rangle_b - 2\\langle x\\rangle_a\\langle x\\rangle_b \\mp 2|\\langle a|x|b\\rangle|^2$.', '同種粒子では $\\langle(x_1-x_2)^2\\rangle = \\langle x^2\\rangle_a + \\langle x^2\\rangle_b - 2\\langle x\\rangle_a\\langle x\\rangle_b \\mp 2|\\langle a|x|b\\rangle|^2$ です。'],
        sol: [[`The direct part is $(${k} + \\tfrac12) + (${k + 1} + \\tfrac12) = ${dist}$; $\\langle x\\rangle = 0$ in both levels.`, `直接の部分は $(${k} + \\tfrac12) + (${k + 1} + \\tfrac12) = ${dist}$ で、どちらの準位でも $\\langle x\\rangle = 0$ です。`], [s === 0 ? `Distinguishable particles have no exchange term: $${dist}$.` : `The exchange term is $2 \\times ${n((k + 1) / 2, 1)} = ${k + 1}$, ${s === 1 ? 'subtracted for bosons' : 'added for fermions'}: $${d}$.`, s === 0 ? `区別できる粒子には交換項がないので $${dist}$ です。` : `交換項は $2 \\times ${n((k + 1) / 2, 1)} = ${k + 1}$ で、${s === 1 ? 'ボース粒子では引き' : 'フェルミ粒子では足し'}ます。答えは $${d}$ です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const s = r.int(1, 2), x0 = r.step(0.3, 1.5, 0.1), o = Math.exp(-2 * x0 * x0), fac = 2 / (1 + (s === 1 ? 1 : -1) * o);
        if (s === 2) return {
          q: [`For two fermions released from $\\pm x_0$ ($x_0 = ${n(x0, 1)}$), by what factor does normalization raise the antisymmetrized density away from the diagonal, i.e. what is $1/(1 - |\\langle\\psi_a|\\psi_b\\rangle|^2)$? Four decimals.`, `$\\pm x_0$（$x_0 = ${n(x0, 1)}$）から放した 2 つのフェルミ粒子について、規格化によって反対称化した密度が対角線から離れたところで何倍になるか、つまり $1/(1 - |\\langle\\psi_a|\\psi_b\\rangle|^2)$ を求めてください。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: 1 / (1 - o), tol: 0.00006 },
          hint: ['$|\\langle\\psi_a|\\psi_b\\rangle|^2 = e^{-2x_0^2}$.', '$|\\langle\\psi_a|\\psi_b\\rangle|^2 = e^{-2x_0^2}$ です。'],
          sol: [[`$e^{-2x_0^2} = ${n(o, 5)}$.`, `$e^{-2x_0^2} = ${n(o, 5)}$ です。`], [`$1/(1 - ${n(o, 5)}) = ${n(1 / (1 - o), 5)}$: the probability removed from the diagonal reappears elsewhere.`, `$1/(1 - ${n(o, 5)}) = ${n(1 / (1 - o), 5)}$ です。対角線から取り除かれた確率は、ほかの場所に現れます。`]],
          set: { stat: 2, x0 },
        };
        return {
          q: [`Two bosons are released from $\\pm x_0$ ($x_0 = ${n(x0, 1)}$). At a point on the diagonal, how many times the distinguishable-particle density $|\\psi_a(x)\\psi_b(x)|^2$ is the boson density $2|\\psi_a\\psi_b|^2/(1 + |\\langle\\psi_a|\\psi_b\\rangle|^2)$? Four decimals.`, `2 つのボース粒子を $\\pm x_0$（$x_0 = ${n(x0, 1)}$）から放します。対角線上の点で、ボース粒子の密度 $2|\\psi_a\\psi_b|^2/(1 + |\\langle\\psi_a|\\psi_b\\rangle|^2)$ は区別できる粒子の密度 $|\\psi_a(x)\\psi_b(x)|^2$ の何倍ですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: fac, tol: 0.00006 },
          hint: ['On the diagonal the two terms add.', '対角線上では 2 つの項が足し合わされます。'],
          sol: [[`$|\\langle\\psi_a|\\psi_b\\rangle|^2 = e^{-2x_0^2} = ${n(o, 5)}$.`, `$|\\langle\\psi_a|\\psi_b\\rangle|^2 = e^{-2x_0^2} = ${n(o, 5)}$ です。`], [`$2/(1 + ${n(o, 5)}) = ${n(fac, 5)}$: close to the full factor 2 of bunching unless the packets coincide.`, `$2/(1 + ${n(o, 5)}) = ${n(fac, 5)}$ です。波束が完全に重ならない限り、集群の因子 2 に近くなります。`]],
          set: { stat: 1, x0 },
        };
      }
      return {
        q: ['Two electrons in a spin singlet (spins antiparallel) share a trap. How do they behave in space?', 'スピン一重項（スピンが反平行）にある 2 つの電子が同じトラップにいます。空間的にはどうふるまいますか。'],
        a: { type: 'choice', v: 0, opts: [['They bunch like bosons: the singlet spin state is antisymmetric, so the spatial part must be symmetric', 'ボース粒子のように集群します。一重項のスピン状態は反対称なので、空間部分は対称でなければなりません'], ['They show a Pauli hole, like all fermions', 'すべてのフェルミ粒子と同じく、パウリの穴が現れます'], ['They behave as distinguishable particles because their spins differ', 'スピンが異なるので、区別できる粒子としてふるまいます']] },
        hint: ['Only the total state, space times spin, must be antisymmetric.', '反対称でなければならないのは、空間とスピンを合わせた全体の状態だけです。'],
        sol: [['The singlet $(\\uparrow\\downarrow - \\downarrow\\uparrow)/\\sqrt2$ is odd under exchange.', '一重項 $(\\uparrow\\downarrow - \\downarrow\\uparrow)/\\sqrt2$ は交換で符号を変えます。'], ['So the spatial wavefunction is even and the pair bunches; this is why a covalent bond holds two electrons of opposite spin between the nuclei.', 'したがって空間の波動関数は偶で、対は集群します。共有結合が反対向きのスピンをもつ 2 つの電子を原子核の間に保つのはこのためです。']],
        set: { stat: 1 },
      };
    },
  ];
})();
