'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const QNP = 1.293, T0 = 2.7255, KB = 8.617333e-5, SIGT = 6.6524587e-25, MPC = 3.0857e24, OMG = 2.473e-5;

  /* ---------------- eu-bbn ---------------- */
  Q['eu-bbn'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const T = r.pick([0.5, 0.7, 1, 1.5, 2, 3]), np = Math.exp(-QNP / T), X = np / (1 + np);
        return {
          q: [`In equilibrium, what is the neutron fraction $X_n = n/(n+p)$ at $T = ${n(T)}$ MeV? ($Q = 1.293$ MeV, 3 decimals)`, `平衡のとき、$T = ${n(T)}$ MeV での中性子の割合 $X_n = n/(n+p)$ はいくらですか。（$Q = 1.293$ MeV、小数第 3 位まで）`],
          a: { type: 'num', v: X, tol: 0.0015 },
          hint: ['$n/p = e^{-Q/T}$, then $X_n = (n/p)/(1 + n/p)$.', '$n/p = e^{-Q/T}$ で、$X_n = (n/p)/(1 + n/p)$ です。'],
          sol: [[`$n/p = e^{-1.293/${n(T)}} = ${n(np, 4)}$.`, `$n/p = e^{-1.293/${n(T)}} = ${n(np, 4)}$ です。`], [`$X_n = ${n(np, 4)}/${n(1 + np, 4)} = ${n(X, 3)}$: neutrons are rarer because they are heavier.`, `$X_n = ${n(np, 4)}/${n(1 + np, 4)} = ${n(X, 3)}$ です。中性子のほうが重いので少なくなります。`]],
          set: { lt: Math.round(Math.log10(T) * 100) / 100 },
        };
      }
      const N = r.int(1, 6), g = 5.5 + 1.75 * N;
      return {
        q: [`What is $g_*$ at weak freeze-out (photons, electrons, positrons and $N_\\nu = ${N}$ neutrino species)?`, `弱い相互作用の凍結のころ（光子、電子、陽電子、$N_\\nu = ${N}$ 種類のニュートリノ）の $g_*$ はいくらですか。`],
        a: { type: 'num', v: g, tol: 0.001 },
        hint: ['Bosons count 1 per state and fermions $7/8$: photons 2, $e^\\pm$ 4, each neutrino species 2.', 'ボソンは状態 1 つにつき 1、フェルミオンは $7/8$ と数えます。光子 2、$e^\\pm$ 4、ニュートリノは 1 種類につき 2 です。'],
        sol: [[`$g_* = 2 + \\tfrac78(4 + 2\\times${N}) = ${n(g)}$.`, `$g_* = 2 + \\tfrac78(4 + 2\\times${N}) = ${n(g)}$ です。`], ['Each extra species speeds up the expansion through $H \\propto \\sqrt{g_*}\\,T^2$.', '種類が増えるごとに $H \\propto \\sqrt{g_*}\\,T^2$ を通じて膨張が速くなります。']],
        set: { nu: N },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const Xf = r.step(0.14, 0.17, 0.005), t = r.int(150, 300), tau = 879.4, X = Xf * Math.exp(-t / tau), Y = 2 * X;
        return {
          q: [`The neutron fraction freezes at $${n(Xf)}$ and the deuterium bottleneck opens at $t = ${t}$ s. With $\\tau_n = 879.4$ s, what is $Y_p$? (3 decimals)`, `中性子の割合が $${n(Xf)}$ で凍結し、重水素のボトルネックが $t = ${t}$ s に開きます。$\\tau_n = 879.4$ s のとき $Y_p$ はいくらですか。（小数第 3 位まで）`],
          a: { type: 'num', v: Y, tol: 0.0015 },
          hint: ['Let the neutrons decay, then double.', '中性子を崩壊させてから 2 倍します。'],
          sol: [[`$X_n = ${n(Xf)}\\,e^{-${t}/879.4} = ${n(X, 4)}$.`, `$X_n = ${n(Xf)}\\,e^{-${t}/879.4} = ${n(X, 4)}$ です。`], [`$Y_p = 2X_n = ${n(Y, 3)}$, since every helium-4 nucleus holds two neutrons.`, `ヘリウム 4 の原子核には中性子が 2 個入るので $Y_p = 2X_n = ${n(Y, 3)}$ です。`]],
        };
      }
      if (form === 1) {
        const T = r.pick([0.05, 0.06, 0.07, 0.08, 0.1, 0.2]), t = 1.32 / (T * T);
        return {
          q: [`After electron-positron annihilation $t \\approx 1.32\\ \\mathrm{s}\\,(\\mathrm{MeV}/T)^2$. How old is the universe at $T = ${n(T)}$ MeV, in seconds?`, `電子と陽電子の対消滅の後では $t \\approx 1.32\\ \\mathrm{s}\\,(\\mathrm{MeV}/T)^2$ です。$T = ${n(T)}$ MeV のとき宇宙の年齢は何秒ですか。`],
          a: { type: 'num', v: t, rel: 0.005, unit: ['s', 's'] },
          hint: ['In a radiation era $t = 1/2H$ and $H \\propto T^2$.', '放射優勢期では $t = 1/2H$、$H \\propto T^2$ です。'],
          sol: [[`$t = 1.32/${n(T)}^2 = ${sig(t)}$ s.`, `$t = 1.32/${n(T)}^2 = ${sig(t)}$ s です。`], [`That is ${n(t / 60, 3)} minutes: the nuclear era is measured in minutes.`, `これは ${n(t / 60, 3)} 分で、原子核の時代は分単位で測られます。`]],
          set: { lt: Math.round(Math.log10(T) * 100) / 100 },
        };
      }
      const np = r.pick([1 / 5, 1 / 6, 1 / 7, 1 / 8]), Y = (2 * np) / (1 + np), den = Math.round(1 / np);
      return {
        q: [`If $n/p = 1/${den}$ when helium forms, what is the helium mass fraction $Y_p$? (3 decimals)`, `ヘリウムができるときに $n/p = 1/${den}$ なら、ヘリウムの質量比 $Y_p$ はいくらですか。（小数第 3 位まで）`],
        a: { type: 'num', v: Y, tol: 0.0015 },
        hint: ['$Y_p = 2X_n$ with $X_n = (n/p)/(1 + n/p)$.', '$X_n = (n/p)/(1 + n/p)$ として $Y_p = 2X_n$ です。'],
        sol: [[`$X_n = 1/${den + 1}$.`, `$X_n = 1/${den + 1}$ です。`], [`$Y_p = 2/${den + 1} = ${n(Y, 3)}$.`, `$Y_p = 2/${den + 1} = ${n(Y, 3)}$ です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['Write the helium mass fraction $Y_p$ as a function of the neutron-to-proton ratio $r = n/p$ at the moment helium forms.', 'ヘリウムができる瞬間の中性子と陽子の比 $r = n/p$ の関数として、ヘリウムの質量比 $Y_p$ を書いてください。'],
        a: { type: 'expr', v: '2*r/(1+r)', vars: ['r'], dom: { r: [0.05, 0.5] }, lhs: ['$Y_p =$', '$Y_p =$'] },
        hint: ['All neutrons end up in helium, paired with an equal number of protons.', 'すべての中性子が、同じ数の陽子と組んでヘリウムに入ります。'],
        sol: [['The mass in helium is twice the mass in neutrons, $2n$, out of a total $n + p$.', 'ヘリウムに入る質量は中性子の質量の 2 倍の $2n$ で、全体は $n + p$ です。'], ['Dividing through by $p$: $Y_p = 2r/(1 + r)$; for $r = 1/7$ this is $0.25$.', '$p$ で割ると $Y_p = 2r/(1 + r)$ で、$r = 1/7$ なら $0.25$ です。']],
      };
      if (form === 1) {
        const Y = r.step(0.22, 0.26, 0.005), rr = Y / (2 - Y);
        return {
          q: [`The observed helium fraction is $Y_p = ${n(Y)}$. What neutron-to-proton ratio did the universe have when helium formed? (3 decimals)`, `観測されたヘリウムの割合が $Y_p = ${n(Y)}$ です。ヘリウムができたとき、中性子と陽子の比はいくらでしたか。（小数第 3 位まで）`],
          a: { type: 'num', v: rr, tol: 0.0015 },
          hint: ['Invert $Y_p = 2r/(1 + r)$.', '$Y_p = 2r/(1 + r)$ を逆に解きます。'],
          sol: [['$Y_p(1 + r) = 2r$ gives $r = Y_p/(2 - Y_p)$.', '$Y_p(1 + r) = 2r$ から $r = Y_p/(2 - Y_p)$ です。'], [`$r = ${n(Y)}/${n(2 - Y)} = ${n(rr, 3)}$, about one neutron for ${n(1 / rr, 2)} protons.`, `$r = ${n(Y)}/${n(2 - Y)} = ${n(rr, 3)}$ で、陽子 ${n(1 / rr, 2)} 個に中性子 1 個ほどです。`]],
        };
      }
      const N = r.pick([2, 4, 5]), ratio = Math.pow((5.5 + 1.75 * N) / 10.75, 1 / 6);
      return {
        q: [`Freeze-out happens where $\\Gamma \\propto T^5$ equals $H \\propto \\sqrt{g_*}\\,T^2$. By what factor does $T_f$ change if $N_\\nu = ${N}$ instead of 3? (4 decimals)`, `凍結は $\\Gamma \\propto T^5$ が $H \\propto \\sqrt{g_*}\\,T^2$ と等しくなるところで起こります。$N_\\nu$ が 3 ではなく ${N} のとき、$T_f$ は何倍になりますか。（小数第 4 位まで）`],
        a: { type: 'num', v: ratio, tol: 0.00015 },
        hint: ['$T_f^3 \\propto \\sqrt{g_*}$, so $T_f \\propto g_*^{1/6}$.', '$T_f^3 \\propto \\sqrt{g_*}$ なので $T_f \\propto g_*^{1/6}$ です。'],
        sol: [[`$g_*$ goes from 10.75 to $${n(5.5 + 1.75 * N)}$.`, `$g_*$ は 10.75 から $${n(5.5 + 1.75 * N)}$ になります。`], [`$T_f$ changes by $(${n(5.5 + 1.75 * N)}/10.75)^{1/6} = ${n(ratio, 4)}$; since $n/p = e^{-Q/T_f}$, ${N > 3 ? 'a hotter freeze-out leaves more neutrons and more helium' : 'a cooler freeze-out leaves fewer neutrons and less helium'}.`, `$T_f$ は $(${n(5.5 + 1.75 * N)}/10.75)^{1/6} = ${n(ratio, 4)}$ 倍になります。$n/p = e^{-Q/T_f}$ なので、${N > 3 ? '凍結が高温になると中性子が多く残り、ヘリウムも増えます' : '凍結が低温になると中性子が減り、ヘリウムも減ります'}。`]],
        set: { nu: N },
      };
    },
  ];

  /* ---------------- eu-saha ---------------- */
  Q['eu-saha'] = [
    (r) => {
      const form = r.int(0, 1), z = r.step(400, 1800, 50), TK = T0 * (1 + z);
      if (form === 0) return {
        q: [`What was the temperature of the radiation at redshift $z = ${z}$, in kelvin? ($T_0 = 2.7255$ K)`, `赤方偏移 $z = ${z}$ での放射の温度は何ケルビンでしたか。（$T_0 = 2.7255$ K）`],
        a: { type: 'num', v: TK, rel: 0.002, unit: ['K', 'K'] },
        hint: ['Wavelengths stretch by $1 + z$, so $T = T_0(1 + z)$.', '波長は $1 + z$ 倍に伸びるので $T = T_0(1 + z)$ です。'],
        sol: [[`$T = 2.7255\\times${z + 1} = ${sig(TK, 4)}$ K.`, `$T = 2.7255\\times${z + 1} = ${sig(TK, 4)}$ K です。`], ['A blackbody stays a blackbody as it redshifts, only cooler.', '黒体は赤方偏移しても黒体のままで、温度が下がるだけです。']],
        set: { z },
      };
      const kT = KB * TK;
      return {
        q: [`What is $kT$ in electronvolts at $z = ${z}$? ($T_0 = 2.7255$ K, $k = 8.617\\times10^{-5}$ eV/K, 4 decimals)`, `$z = ${z}$ での $kT$ は何電子ボルトですか。（$T_0 = 2.7255$ K、$k = 8.617\\times10^{-5}$ eV/K、小数第 4 位まで）`],
        a: { type: 'num', v: kT, tol: 0.00015, unit: ['eV', 'eV'] },
        hint: ['First find $T = T_0(1 + z)$.', 'まず $T = T_0(1 + z)$ を求めます。'],
        sol: [[`$T = ${sig(TK, 4)}$ K.`, `$T = ${sig(TK, 4)}$ K です。`], [`$kT = 8.617\\times10^{-5}\\times${sig(TK, 4)} = ${n(kT, 4)}$ eV, ${kT < 0.4 ? 'far below' : 'below'} hydrogen's 13.6 eV.`, `$kT = 8.617\\times10^{-5}\\times${sig(TK, 4)} = ${n(kT, 4)}$ eV で、水素の 13.6 eV より${kT < 0.4 ? 'ずっと' : ''}小さい値です。`]],
        set: { z },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const S = r.pick([1e-4, 1e-3, 1e-2, 0.1, 1, 10]) * r.pick([1, 2, 5]), x = (-S + Math.sqrt(S * S + 4 * S)) / 2;
        return {
          q: [`The Saha equation gives $x_e^2/(1 - x_e) = ${sig(S)}$. What is the ionized fraction $x_e$? (3 significant figures)`, `サハの式から $x_e^2/(1 - x_e) = ${sig(S)}$ となりました。電離した割合 $x_e$ はいくらですか。（有効数字 3 桁）`],
          a: { type: 'num', v: x, rel: 0.003 },
          hint: ['Solve the quadratic $x^2 + Sx - S = 0$ for the positive root.', '2 次方程式 $x^2 + Sx - S = 0$ の正の根を求めます。'],
          sol: [[`$x_e = \\tfrac12\\bigl(-S + \\sqrt{S^2 + 4S}\\bigr)$ with $S = ${sig(S)}$.`, `$S = ${sig(S)}$ として $x_e = \\tfrac12\\bigl(-S + \\sqrt{S^2 + 4S}\\bigr)$ です。`], [`$x_e = ${sig(x)}$${S < 0.01 ? ', close to $\\sqrt S$ when $S$ is small' : ''}.`, `$x_e = ${sig(x)}$ です${S < 0.01 ? '。$S$ が小さいときは $\\sqrt S$ に近くなります' : ''}。`]],
        };
      }
      const x = r.pick([1, 0.5, 0.1, 0.01, 1e-3]), z = r.step(800, 1500, 100), nH = 1.9e-7 * (1 + z) ** 3, mfp = 1 / (x * nH * SIGT) / MPC, cm = mfp * (1 + z);
      return {
        q: [`At $z = ${z}$, $n_H = 1.9\\times10^{-7}(1 + z)^3\\ \\mathrm{cm^{-3}}$ and $x_e = ${sig(x)}$. What is the photon mean free path $1/(x_en_H\\sigma_T)$ in megaparsecs (proper)? ($\\sigma_T = 6.65\\times10^{-25}\\ \\mathrm{cm^2}$, 1 Mpc $= 3.086\\times10^{24}$ cm)`, `$z = ${z}$ で $n_H = 1.9\\times10^{-7}(1 + z)^3\\ \\mathrm{cm^{-3}}$、$x_e = ${sig(x)}$ です。光子の平均自由行程 $1/(x_en_H\\sigma_T)$ は固有距離で何メガパーセクですか。（$\\sigma_T = 6.65\\times10^{-25}\\ \\mathrm{cm^2}$、1 Mpc $= 3.086\\times10^{24}$ cm）`],
        a: { type: 'num', v: mfp, rel: 0.01, unit: ['Mpc', 'Mpc'] },
        hint: ['Only free electrons scatter photons efficiently.', '光子を効率よく散乱するのは自由電子だけです。'],
        sol: [[`$n_e = ${sig(x)}\\times${sig(nH)} = ${sig(x * nH)}\\ \\mathrm{cm^{-3}}$.`, `$n_e = ${sig(x)}\\times${sig(nH)} = ${sig(x * nH)}\\ \\mathrm{cm^{-3}}$ です。`], [`$\\lambda = 1/(n_e\\sigma_T) = ${sig(mfp)}$ Mpc, or ${sig(cm)} Mpc comoving.`, `$\\lambda = 1/(n_e\\sigma_T) = ${sig(mfp)}$ Mpc、共動距離では ${sig(cm)} Mpc です。`]],
        set: { z },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) return {
        q: ['Write the ionized fraction $x_e$ from the Saha equation $x_e^2/(1 - x_e) = S$ as a function of $S$.', 'サハの式 $x_e^2/(1 - x_e) = S$ から、電離した割合 $x_e$ を $S$ の関数として書いてください。'],
        a: { type: 'expr', v: '(-S+sqrt(S^2+4*S))/2', vars: ['S'], dom: { S: [0.01, 5] }, lhs: ['$x_e =$', '$x_e =$'] },
        hint: ['Rearrange to $x^2 + Sx - S = 0$; only the positive root is physical.', '$x^2 + Sx - S = 0$ に直します。物理的なのは正の根だけです。'],
        sol: [['$x_e = \\tfrac12\\bigl(-S + \\sqrt{S^2 + 4S}\\bigr)$.', '$x_e = \\tfrac12\\bigl(-S + \\sqrt{S^2 + 4S}\\bigr)$ です。'], ['As $S \\to \\infty$ this tends to 1 (fully ionized), and for small $S$ to $\\sqrt S$.', '$S \\to \\infty$ で 1（完全電離）に、$S$ が小さいときは $\\sqrt S$ に近づきます。']],
      };
      return {
        q: ['In Peebles’ three-level atom, what mainly sets the pace of hydrogen recombination?', 'ピーブルスの 3 準位原子で、水素の再結合の速さを主に決めているのは何ですか。'],
        a: { type: 'choice', opts: [['Escape from $n = 2$ to the ground state: the slow two-photon decay and the redshifting of Lyman-alpha photons', '$n = 2$ から基底状態への脱出：遅い 2 光子崩壊とライマンα光子の赤方偏移'], ['Direct capture of electrons into the ground state', '電子の基底状態への直接捕獲'], ['The rate at which the temperature falls below 13.6 eV', '温度が 13.6 eV を下回る速さ'], ['Thomson scattering of photons off free electrons', '自由電子による光子のトムソン散乱']], v: 0 },
        hint: ['A photon emitted on the way to the ground state can ionize another atom.', '基底状態に向かう途中で放たれた光子は、別の原子を電離できます。'],
        sol: [['Direct captures to $n = 1$ emit photons above 13.6 eV that are at once reabsorbed, and Lyman-alpha photons from $n = 2 \\to 1$ are trapped by resonant scattering.', '$n = 1$ への直接捕獲は 13.6 eV を超える光子を放ち、それはすぐに再吸収されます。$n = 2 \\to 1$ のライマンα光子も共鳴散乱で閉じ込められます。'], ['So atoms reach the ground state only through the $2s \\to 1s$ two-photon decay (8.2 per second) or when Lyman-alpha photons redshift out of the line, which delays recombination from $z \\approx 1370$ to $z \\approx 1270$.', 'そのため原子が基底状態に落ち着けるのは、$2s \\to 1s$ の 2 光子崩壊（毎秒 8.2 回）か、ライマンα光子が赤方偏移で線から外れるときだけで、再結合は $z \\approx 1370$ から $z \\approx 1270$ に遅れます。']],
      };
    },
  ];

  /* ---------------- eu-cmb ---------------- */
  Q['eu-cmb'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const T = r.pick([2.7255, 3, 5, 10, 30, 300, 3000]), nu = 58.789 * T;
        return {
          q: [`At what frequency, in GHz, does a blackbody at $T = ${n(T)}$ K emit most strongly per unit frequency? (peak at $h\\nu = 2.821\\,kT$)`, `温度 $T = ${n(T)}$ K の黒体が、周波数あたりで最も強く放射する周波数は何 GHz ですか。（山は $h\\nu = 2.821\\,kT$）`],
          a: { type: 'num', v: nu, rel: 0.005, unit: ['GHz', 'GHz'] },
          hint: ['$2.821\\,k/h = 58.79$ GHz per kelvin.', '$2.821\\,k/h$ は 1 K あたり 58.79 GHz です。'],
          sol: [[`$\\nu_{\\rm peak} = 58.79\\times${n(T)} = ${sig(nu)}$ GHz.`, `$\\nu_{\\rm peak} = 58.79\\times${n(T)} = ${sig(nu)}$ GHz です。`], ['The peak frequency scales with temperature, so the redshift of a blackbody is the same as a cooling of it.', '山の周波数は温度に比例するので、黒体の赤方偏移はそれが冷えることと同じです。']],
        };
      }
      const z = r.step(800, 1400, 10), T = T0 * (1 + z);
      return {
        q: [`The CMB we see left the last-scattering surface at $z = ${z}$. What was its temperature then, in kelvin?`, `私たちが見る CMB は $z = ${z}$ で最終散乱面を出ました。そのときの温度は何ケルビンでしたか。`],
        a: { type: 'num', v: T, rel: 0.002, unit: ['K', 'K'] },
        hint: ['$T = T_0(1 + z)$ with $T_0 = 2.7255$ K.', '$T_0 = 2.7255$ K として $T = T_0(1 + z)$ です。'],
        sol: [[`$T = 2.7255\\times${z + 1} = ${sig(T, 4)}$ K.`, `$T = 2.7255\\times${z + 1} = ${sig(T, 4)}$ K です。`], ['About as hot as the surface of a red dwarf star, and just cool enough for hydrogen to hold its electrons.', '赤色矮星の表面ほどの温度で、水素が電子を保てるくらいにちょうど冷えています。']],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const rs = r.step(140, 150, 0.5), DM = r.step(12.5, 15, 0.1), th = rs / (DM * 1000), deg = (th * 180) / Math.PI;
        return {
          q: [`A sound horizon of $r_s = ${n(rs)}$ Mpc lies at comoving distance $D_M = ${n(DM)}$ Gpc. What angle does it subtend, in degrees? (4 decimals)`, `音響地平線 $r_s = ${n(rs)}$ Mpc が共動距離 $D_M = ${n(DM)}$ Gpc にあります。それが張る角度は何度ですか。（小数第 4 位まで）`],
          a: { type: 'num', v: deg, tol: 0.00015, unit: ['°', '°'] },
          hint: ['$\\theta_* = r_s/D_M$ in radians.', 'ラジアンで $\\theta_* = r_s/D_M$ です。'],
          sol: [[`$\\theta_* = ${n(rs)}/${n(DM * 1000)} = ${n(th, 6)}$ rad.`, `$\\theta_* = ${n(rs)}/${n(DM * 1000)} = ${n(th, 6)}$ rad です。`], [`$\\theta_* = ${n(deg, 4)}^\\circ$, about the size of the full Moon.`, `$\\theta_* = ${n(deg, 4)}^\\circ$ で、満月くらいの大きさです。`]],
        };
      }
      if (form === 1) {
        const rs = r.step(140, 150, 0.5), DM = r.step(12.5, 15, 0.1), lA = (Math.PI * DM * 1000) / rs;
        return {
          q: [`With $r_s = ${n(rs)}$ Mpc and $D_M = ${n(DM)}$ Gpc, what is the acoustic multipole $\\ell_A = \\pi D_M/r_s$?`, `$r_s = ${n(rs)}$ Mpc、$D_M = ${n(DM)}$ Gpc のとき、音響多重極 $\\ell_A = \\pi D_M/r_s$ はいくらですか。`],
          a: { type: 'num', v: lA, rel: 0.003 },
          hint: ['Put both lengths in Mpc.', '両方の長さを Mpc にそろえます。'],
          sol: [[`$\\ell_A = \\pi\\times${n(DM * 1000)}/${n(rs)} = ${sig(lA)}$.`, `$\\ell_A = \\pi\\times${n(DM * 1000)}/${n(rs)} = ${sig(lA)}$ です。`], [`The first peak sits near $0.73\\,\\ell_A = ${sig(0.733 * lA)}$; the others are spaced by about $\\ell_A$.`, `第 1 ピークは $0.73\\,\\ell_A = ${sig(0.733 * lA)}$ 付近にあり、他のピークはおよそ $\\ell_A$ の間隔で並びます。`]],
        };
      }
      const wb = r.step(0.015, 0.035, 0.001), z = 1090, R = (3 * wb) / (4 * OMG * (1 + z)), cs = 1 / Math.sqrt(3 * (1 + R));
      return {
        q: [`With $\\Omega_bh^2 = ${n(wb)}$, the baryon loading at $z = 1090$ is $R = 3\\Omega_bh^2/(4\\Omega_\\gamma h^2(1 + z))$ with $\\Omega_\\gamma h^2 = 2.473\\times10^{-5}$. What is the sound speed $c_s/c$? (4 decimals)`, `$\\Omega_bh^2 = ${n(wb)}$ のとき、$z = 1090$ でのバリオンの負荷は $R = 3\\Omega_bh^2/(4\\Omega_\\gamma h^2(1 + z))$（$\\Omega_\\gamma h^2 = 2.473\\times10^{-5}$）です。音速 $c_s/c$ はいくらですか。（小数第 4 位まで）`],
        a: { type: 'num', v: cs, tol: 0.00015 },
        hint: ['$c_s = c/\\sqrt{3(1 + R)}$.', '$c_s = c/\\sqrt{3(1 + R)}$ です。'],
        sol: [[`$R = 3\\times${n(wb)}/(4\\times2.473\\times10^{-5}\\times1091) = ${n(R, 4)}$.`, `$R = 3\\times${n(wb)}/(4\\times2.473\\times10^{-5}\\times1091) = ${n(R, 4)}$ です。`], [`$c_s/c = 1/\\sqrt{3\\times${n(1 + R, 4)}} = ${n(cs, 4)}$, below the $1/\\sqrt3 = 0.5774$ of pure radiation.`, `$c_s/c = 1/\\sqrt{3\\times${n(1 + R, 4)}} = ${n(cs, 4)}$ で、放射だけの場合の $1/\\sqrt3 = 0.5774$ より遅くなります。`]],
        set: { ombh2: wb },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) return {
        q: ['Write the sound speed $c_s/c$ of the photon-baryon fluid as a function of the baryon loading $R$.', '光子とバリオンの流体の音速 $c_s/c$ を、バリオンの負荷 $R$ の関数として書いてください。'],
        a: { type: 'expr', v: '1/sqrt(3*(1+R))', vars: ['R'], dom: { R: [0.05, 2] }, lhs: ['$c_s/c =$', '$c_s/c =$'] },
        hint: ['$c_s^2 = \\delta P/\\delta\\rho$: the photons supply the pressure $\\rho_\\gamma c^2/3$, both components the inertia.', '$c_s^2 = \\delta P/\\delta\\rho$ です。光子が圧力 $\\rho_\\gamma c^2/3$ を与え、両方の成分が慣性を担います。'],
        sol: [['Adiabatic perturbations give $\\delta\\rho_b/\\rho_b = \\tfrac34\\delta\\rho_\\gamma/\\rho_\\gamma$, so $c_s^2 = \\tfrac13\\delta\\rho_\\gamma c^2/(\\delta\\rho_\\gamma + \\delta\\rho_b) = c^2/3(1 + R)$.', '断熱的な揺らぎでは $\\delta\\rho_b/\\rho_b = \\tfrac34\\delta\\rho_\\gamma/\\rho_\\gamma$ なので、$c_s^2 = \\tfrac13\\delta\\rho_\\gamma c^2/(\\delta\\rho_\\gamma + \\delta\\rho_b) = c^2/3(1 + R)$ です。'], ['$c_s/c = 1/\\sqrt{3(1 + R)}$: more baryons, slower sound, a smaller sound horizon.', '$c_s/c = 1/\\sqrt{3(1 + R)}$ で、バリオンが多いほど音は遅く、音響地平線は小さくなります。']],
      };
      const l1 = r.step(200, 240, 1), rs = 144.4, DM = (l1 * rs) / (Math.PI * (1 - 0.267));
      return {
        q: [`If the first acoustic peak were measured at $\\ell_1 = ${l1}$, with $r_s = 144.4$ Mpc and $\\phi_1 = 0.267$, what comoving distance $D_M$ to last scattering would that imply, in Gpc? (3 decimals)`, `第 1 音響ピークが $\\ell_1 = ${l1}$ に測定されたとすると、$r_s = 144.4$ Mpc、$\\phi_1 = 0.267$ のとき、最終散乱までの共動距離 $D_M$ は何 Gpc になりますか。（小数第 3 位まで）`],
        a: { type: 'num', v: DM / 1000, tol: 0.0015, unit: ['Gpc', 'Gpc'] },
        hint: ['Invert $\\ell_1 = (1 - \\phi_1)\\,\\pi D_M/r_s$.', '$\\ell_1 = (1 - \\phi_1)\\,\\pi D_M/r_s$ を逆に解きます。'],
        sol: [[`$D_M = \\ell_1 r_s/(\\pi(1 - \\phi_1)) = ${l1}\\times144.4/(\\pi\\times0.733)$.`, `$D_M = \\ell_1 r_s/(\\pi(1 - \\phi_1)) = ${l1}\\times144.4/(\\pi\\times0.733)$ です。`], [`$D_M = ${n(DM / 1000, 3)}$ Gpc; ${l1 < 219 ? 'a nearer surface than flat space allows, pointing to a closed universe' : l1 > 223 ? 'a farther surface than flat space gives, pointing to an open universe' : 'just what a flat universe predicts'}.`, `$D_M = ${n(DM / 1000, 3)}$ Gpc です。${l1 < 219 ? '平坦な空間より近い面で、閉じた宇宙を示します' : l1 > 223 ? '平坦な空間より遠い面で、開いた宇宙を示します' : 'ちょうど平坦な宇宙の予言どおりです'}。`]],
      };
    },
  ];
})();
