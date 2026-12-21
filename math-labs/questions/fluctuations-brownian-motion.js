'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { sig } = P.util;
  const PI = Math.PI, KB = 1.380649e-23, H = 6.62607015e-34, RGAS = 8.314462618;
  const eta = (Tk) => 2.414e-5 * Math.pow(10, 247.8 / (Tk - 140));
  const RHO = [[1050, 'polystyrene', 'ポリスチレン', 0], [2000, 'silica', 'シリカ', 1], [19300, 'gold', '金', 2]];

  /* ---------------- fb-langevin-msd ---------------- */
  Q['fb-langevin-msd'] = [
    (r) => {
      const Dv = r.pick([0.2, 0.25, 0.4, 0.5, 0.8, 1.2, 2]), t = r.pick([0.1, 0.5, 1, 2, 4, 5, 10]), dim = r.pick([[1, 2, 'along one axis', '1 つの軸に沿った'], [3, 6, 'in three dimensions', '3 次元での']]);
      const v = Math.sqrt(dim[1] * Dv * t);
      return {
        q: [`A bead has diffusion coefficient $D = ${Dv}\\ \\mu\\mathrm{m}^2/\\mathrm{s}$. What is its root mean square displacement ${dim[2]} after $t = ${t}$ s, in micrometers?`, `拡散係数 $D = ${Dv}\\ \\mu\\mathrm{m}^2/\\mathrm{s}$ のビーズがあります。$t = ${t}$ s 後の${dim[3]}二乗平均平方根の変位は何マイクロメートルですか。`],
        a: { type: 'num', v, rel: 0.005, unit: ['µm', 'µm'] },
        hint: [`In the diffusive regime each axis contributes $2Dt$ to the mean square displacement.`, `拡散の領域では、各軸が平均二乗変位に $2Dt$ ずつ寄与します。`],
        sol: [[`The mean square displacement ${dim[2]} is $${dim[1]}Dt = ${dim[1]} \\times ${Dv} \\times ${t} = ${sig(dim[1] * Dv * t, 4)}\\ \\mu\\mathrm{m}^2$.`, `${dim[3]}平均二乗変位は $${dim[1]}Dt = ${dim[1]} \\times ${Dv} \\times ${t} = ${sig(dim[1] * Dv * t, 4)}\\ \\mu\\mathrm{m}^2$ です。`], [`Its square root is $${sig(v, 3)}\\ \\mu$m. Quadrupling the time only doubles it: diffusion spreads like $\\sqrt t$.`, `その平方根は $${sig(v, 3)}\\ \\mu$m です。時間を 4 倍にしても 2 倍にしかなりません。拡散は $\\sqrt t$ のように広がります。`]],
        set: t <= 10 && t >= 0.1 ? { lg: Math.round(Math.log10(t) * 10) / 10 } : undefined,
      };
    },
    (r) => {
      const form = r.int(0, 1), a = r.pick([0.25, 0.5, 0.75, 1, 1.5, 2]), tc = r.pick([10, 20, 25, 37, 50]), Tk = tc + 273.15, et = Number((eta(Tk) * 1e3).toPrecision(4));
      const g = 6 * PI * et * 1e-3 * a * 1e-6;
      if (form === 0) {
        const Dv = (KB * Tk / g) * 1e12;
        return {
          q: [`A sphere of radius $a = ${a}\\ \\mu$m diffuses in water at $${tc}^\\circ$C, where $\\eta = ${et}$ mPa s. Find its diffusion coefficient in $\\mu\\mathrm{m}^2/\\mathrm{s}$.`, `半径 $a = ${a}\\ \\mu$m の球が $${tc}^\\circ$C の水（$\\eta = ${et}$ mPa s）の中で拡散します。拡散係数は何 $\\mu\\mathrm{m}^2/\\mathrm{s}$ ですか。`],
          a: { type: 'num', v: Dv, rel: 0.006, unit: ['µm²/s', 'µm²/s'] },
          hint: ['Stokes drag $\\gamma = 6\\pi\\eta a$ and the Einstein relation $D = k_BT/\\gamma$.', 'ストークス抵抗 $\\gamma = 6\\pi\\eta a$ とアインシュタインの関係 $D = k_BT/\\gamma$ を使います。'],
          sol: [[`$\\gamma = 6\\pi \\times ${et}\\times10^{-3} \\times ${a}\\times10^{-6} = ${sig(g, 3)}$ N s/m and $k_BT = ${sig(KB * Tk, 4)}$ J.`, `$\\gamma = 6\\pi \\times ${et}\\times10^{-3} \\times ${a}\\times10^{-6} = ${sig(g, 3)}$ N s/m、$k_BT = ${sig(KB * Tk, 4)}$ J です。`], [`$D = k_BT/\\gamma = ${sig(Dv * 1e-12, 3)}\\ \\mathrm{m^2/s} = ${sig(Dv, 3)}\\ \\mu\\mathrm{m}^2/\\mathrm{s}$: the friction alone fixes how fast the bead spreads.`, `$D = k_BT/\\gamma = ${sig(Dv * 1e-12, 3)}\\ \\mathrm{m^2/s} = ${sig(Dv, 3)}\\ \\mu\\mathrm{m}^2/\\mathrm{s}$ です。摩擦だけで、ビーズが広がる速さが決まります。`]],
          set: { a, tc },
        };
      }
      const [rho, en, ja, mi] = r.pick(RHO), m = (4 / 3) * PI * (a * 1e-6) ** 3 * rho, tau = (m / g) * 1e9;
      return {
        q: [`A ${en} bead ($\\rho = ${rho}\\ \\mathrm{kg/m^3}$) of radius $${a}\\ \\mu$m is in water at $${tc}^\\circ$C ($\\eta = ${et}$ mPa s). Find its momentum relaxation time $\\tau_p = m/\\gamma$ in nanoseconds.`, `半径 $${a}\\ \\mu$m の${ja}のビーズ（$\\rho = ${rho}\\ \\mathrm{kg/m^3}$）が $${tc}^\\circ$C の水（$\\eta = ${et}$ mPa s）の中にあります。運動量緩和時間 $\\tau_p = m/\\gamma$ は何ナノ秒ですか。`],
        a: { type: 'num', v: tau, rel: 0.006, unit: ['ns', 'ns'] },
        hint: ['$m = \\tfrac43\\pi a^3\\rho$ and $\\gamma = 6\\pi\\eta a$, so $\\tau_p = 2\\rho a^2/9\\eta$.', '$m = \\tfrac43\\pi a^3\\rho$、$\\gamma = 6\\pi\\eta a$ なので $\\tau_p = 2\\rho a^2/9\\eta$ です。'],
        sol: [[`$\\tau_p = \\dfrac{2\\rho a^2}{9\\eta} = \\dfrac{2 \\times ${rho} \\times (${a}\\times10^{-6})^2}{9 \\times ${et}\\times10^{-3}} = ${sig(tau * 1e-9, 3)}$ s.`, `$\\tau_p = \\dfrac{2\\rho a^2}{9\\eta} = \\dfrac{2 \\times ${rho} \\times (${a}\\times10^{-6})^2}{9 \\times ${et}\\times10^{-3}} = ${sig(tau * 1e-9, 3)}$ s です。`], [`That is $${sig(tau, 3)}$ ns: the velocity is forgotten long before any displacement could be seen, so on the microscope's time scale the motion is purely diffusive.`, `つまり $${sig(tau, 3)}$ ns です。変位が見えるよりずっと前に速度は忘れられるので、顕微鏡の時間スケールでは運動は純粋に拡散的です。`]],
        set: { a, tc, mat: mi },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const a = r.pick([0.2, 0.25, 0.3, 0.35, 0.5]), tc = r.pick([15, 17, 20, 25]), Tk = tc + 273.15, et = Number((eta(Tk) * 1e3).toPrecision(4));
        const Dtrue = KB * Tk / (6 * PI * et * 1e-3 * a * 1e-6), Dm = Number((Dtrue * 1e12 * (1 + r.real(-0.04, 0.04, 3))).toPrecision(3));
        const NA = (RGAS * Tk) / (6 * PI * et * 1e-3 * a * 1e-6 * Dm * 1e-12);
        return {
          q: [`In a Perrin-style experiment, resin beads of radius $${a}\\ \\mu$m in water at $${tc}^\\circ$C ($\\eta = ${et}$ mPa s) give a measured $D = ${Dm}\\ \\mu\\mathrm{m}^2/\\mathrm{s}$. What value of Avogadro's number does this imply? Use $R = 8.314$ J/(mol K).`, `ペランの方法にならい、$${tc}^\\circ$C の水（$\\eta = ${et}$ mPa s）中の半径 $${a}\\ \\mu$m の樹脂ビーズで $D = ${Dm}\\ \\mu\\mathrm{m}^2/\\mathrm{s}$ を測りました。アボガドロ数はいくらになりますか。$R = 8.314$ J/(mol K) とします。`],
          a: { type: 'num', v: NA, rel: 0.006, unit: ['/mol', '/mol'] },
          hint: ['$D = k_BT/6\\pi\\eta a$ with $k_B = R/N_A$; solve for $N_A$.', '$k_B = R/N_A$ として $D = k_BT/6\\pi\\eta a$ を $N_A$ について解きます。'],
          sol: [[`$N_A = \\dfrac{RT}{6\\pi\\eta a D} = \\dfrac{8.314 \\times ${sig(Tk, 5)}}{6\\pi \\times ${et}\\times10^{-3} \\times ${a}\\times10^{-6} \\times ${Dm}\\times10^{-12}}$.`, `$N_A = \\dfrac{RT}{6\\pi\\eta a D} = \\dfrac{8.314 \\times ${sig(Tk, 5)}}{6\\pi \\times ${et}\\times10^{-3} \\times ${a}\\times10^{-6} \\times ${Dm}\\times10^{-12}}$ です。`], [`This gives $N_A = ${sig(NA, 3)}$ per mole, within a few percent of $6.022\\times10^{23}$: the jiggling of a visible bead counts invisible molecules.`, `これは 1 モルあたり $N_A = ${sig(NA, 3)}$ で、$6.022\\times10^{23}$ と数パーセント以内で一致します。見えるビーズの揺れが、見えない分子を数えるのです。`]],
          set: { a, tc },
        };
      }
      const Dv = r.pick([2, 3, 4, 6]), tau = r.pick([2, 3, 5]);
      return {
        q: [`With $D = ${Dv}$ and $\\tau_p = ${tau}$ (arbitrary units), expand $\\langle|\\Delta\\mathbf r|^2\\rangle = 6D\\big[t-\\tau_p(1-e^{-t/\\tau_p})\\big]$ for $t \\ll \\tau_p$ and give the leading term as a function of $t$.`, `$D = ${Dv}$、$\\tau_p = ${tau}$（任意単位）のとき、$\\langle|\\Delta\\mathbf r|^2\\rangle = 6D\\big[t-\\tau_p(1-e^{-t/\\tau_p})\\big]$ を $t \\ll \\tau_p$ で展開し、最初の項を $t$ の関数で答えてください。`],
        a: { type: 'expr', v: `${Number((3 * Dv / tau).toPrecision(8))}*t^2`, vars: ['t'], lhs: ['$\\langle|\\Delta\\mathbf r|^2\\rangle \\approx$', '$\\langle|\\Delta\\mathbf r|^2\\rangle \\approx$'] },
        hint: ['Use $e^{-x} = 1 - x + x^2/2 - \\dots$ with $x = t/\\tau_p$.', '$x = t/\\tau_p$ として $e^{-x} = 1 - x + x^2/2 - \\dots$ を使います。'],
        sol: [[`$1 - e^{-t/\\tau_p} = t/\\tau_p - t^2/2\\tau_p^2 + \\dots$, so the bracket is $t^2/2\\tau_p$.`, `$1 - e^{-t/\\tau_p} = t/\\tau_p - t^2/2\\tau_p^2 + \\dots$ なので、括弧の中は $t^2/2\\tau_p$ です。`], [`Hence $\\langle|\\Delta\\mathbf r|^2\\rangle \\approx 3Dt^2/\\tau_p = ${sig(3 * Dv / tau, 4)}\\,t^2$. Since $D/\\tau_p = k_BT/m$, this is ballistic motion at the thermal speed, $3(k_BT/m)t^2$.`, `したがって $\\langle|\\Delta\\mathbf r|^2\\rangle \\approx 3Dt^2/\\tau_p = ${sig(3 * Dv / tau, 4)}\\,t^2$ です。$D/\\tau_p = k_BT/m$ なので、これは熱的な速さでの弾道的な運動 $3(k_BT/m)t^2$ です。`]],
      };
    },
  ];

  /* ---------------- fb-optical-trap ---------------- */
  const ALPHA = 1e-3;  // pN/nm per mW
  Q['fb-optical-trap'] = [
    (r) => {
      const pw = r.pick([20, 50, 80, 100, 150, 200, 250]), tc = r.pick([15, 20, 25, 37]), Tk = tc + 273.15, k = ALPHA * pw, kT = KB * Tk * 1e21, s = Math.sqrt(kT / k);
      return {
        q: [`A trap has stiffness $\\kappa = ${sig(k, 3)}$ pN/nm at $${tc}^\\circ$C ($k_BT = ${sig(kT, 4)}$ pN nm). What is the standard deviation of the bead's position along one axis, in nanometers?`, `ばね定数 $\\kappa = ${sig(k, 3)}$ pN/nm のトラップが $${tc}^\\circ$C（$k_BT = ${sig(kT, 4)}$ pN nm）にあります。1 つの軸に沿ったビーズの位置の標準偏差は何ナノメートルですか。`],
        a: { type: 'num', v: s, rel: 0.005, unit: ['nm', 'nm'] },
        hint: ['Equipartition: $\\tfrac12\\kappa\\langle x^2\\rangle = \\tfrac12k_BT$.', '等分配則 $\\tfrac12\\kappa\\langle x^2\\rangle = \\tfrac12k_BT$ を使います。'],
        sol: [[`$\\langle x^2\\rangle = k_BT/\\kappa = ${sig(kT, 4)}/${sig(k, 3)} = ${sig(s * s, 4)}\\ \\mathrm{nm}^2$.`, `$\\langle x^2\\rangle = k_BT/\\kappa = ${sig(kT, 4)}/${sig(k, 3)} = ${sig(s * s, 4)}\\ \\mathrm{nm}^2$ です。`], [`The standard deviation is $\\sqrt{${sig(s * s, 4)}} = ${sig(s, 3)}$ nm, a small fraction of the bead's size, set by temperature and stiffness alone.`, `標準偏差は $\\sqrt{${sig(s * s, 4)}} = ${sig(s, 3)}$ nm で、ビーズの大きさよりずっと小さく、温度とばね定数だけで決まります。`]],
        set: { pw, tc },
      };
    },
    (r) => {
      const form = r.int(0, 1), tc = r.pick([20, 25]), Tk = tc + 273.15, kT = KB * Tk * 1e21;
      if (form === 0) {
        const s = r.pick([3.5, 4.2, 5, 6.4, 8, 9.5, 12]), k = kT / (s * s);
        return {
          q: [`A calibration run at $${tc}^\\circ$C ($k_BT = ${sig(kT, 4)}$ pN nm) records positions with variance $\\langle x^2\\rangle = ${sig(s * s, 4)}\\ \\mathrm{nm}^2$. What is the trap stiffness in pN/nm?`, `$${tc}^\\circ$C（$k_BT = ${sig(kT, 4)}$ pN nm）での較正で、位置の分散 $\\langle x^2\\rangle = ${sig(s * s, 4)}\\ \\mathrm{nm}^2$ を得ました。トラップのばね定数は何 pN/nm ですか。`],
          a: { type: 'num', v: k, rel: 0.006, unit: ['pN/nm', 'pN/nm'] },
          hint: ['Invert equipartition: $\\kappa = k_BT/\\langle x^2\\rangle$.', '等分配則を逆に使い、$\\kappa = k_BT/\\langle x^2\\rangle$ とします。'],
          sol: [[`$\\kappa = ${sig(kT, 4)}/${sig(s * s, 4)} = ${sig(k, 3)}$ pN/nm.`, `$\\kappa = ${sig(kT, 4)}/${sig(s * s, 4)} = ${sig(k, 3)}$ pN/nm です。`], [`Nothing about the bead's size or the water entered: the thermal spread alone calibrates the spring.`, `ビーズの大きさも水の性質も使っていません。熱による広がりだけでばねが較正できます。`]],
        };
      }
      const pw = r.pick([50, 100, 150, 200]), a = r.pick([0.5, 1]), k = ALPHA * pw * 1e-3, et = Number((eta(Tk) * 1e3).toPrecision(4)), g = 6 * PI * et * 1e-3 * a * 1e-6, fc = k / (2 * PI * g);
      return {
        q: [`A trap of stiffness $\\kappa = ${sig(ALPHA * pw, 3)}$ pN/nm holds a bead of radius $${a}\\ \\mu$m in water at $${tc}^\\circ$C ($\\eta = ${et}$ mPa s). What is the corner frequency $f_c = \\kappa/2\\pi\\gamma$ of its power spectrum, in hertz?`, `ばね定数 $\\kappa = ${sig(ALPHA * pw, 3)}$ pN/nm のトラップが、$${tc}^\\circ$C の水（$\\eta = ${et}$ mPa s）中で半径 $${a}\\ \\mu$m のビーズを捕まえています。パワースペクトルのコーナー周波数 $f_c = \\kappa/2\\pi\\gamma$ は何ヘルツですか。`],
        a: { type: 'num', v: fc, rel: 0.006, unit: ['Hz', 'Hz'] },
        hint: ['Convert $\\kappa$ to N/m ($1$ pN/nm $= 10^{-3}$ N/m) and use $\\gamma = 6\\pi\\eta a$.', '$\\kappa$ を N/m に直し（$1$ pN/nm $= 10^{-3}$ N/m）、$\\gamma = 6\\pi\\eta a$ を使います。'],
        sol: [[`$\\gamma = 6\\pi\\eta a = ${sig(g, 3)}$ N s/m and $\\kappa = ${sig(k, 3)}$ N/m.`, `$\\gamma = 6\\pi\\eta a = ${sig(g, 3)}$ N s/m、$\\kappa = ${sig(k, 3)}$ N/m です。`], [`$f_c = ${sig(k, 3)}/(2\\pi \\times ${sig(g, 3)}) = ${sig(fc, 3)}$ Hz. Above this frequency the bead no longer feels the trap, only the water.`, `$f_c = ${sig(k, 3)}/(2\\pi \\times ${sig(g, 3)}) = ${sig(fc, 3)}$ Hz です。これより高い周波数では、ビーズはトラップを感じず、水だけを感じます。`]],
        set: a === 0.5 ? { pw, tc } : undefined,
      };
    },
    (r) => {
      const form = r.int(0, 1), tc = 20, Tk = 293.15, kT = KB * Tk * 1e21;
      if (form === 0) {
        const pw = r.pick([25, 40, 60, 75, 120, 160, 225]), s = Number(Math.sqrt(kT / (ALPHA * pw)).toPrecision(3)), need = kT / (s * s) / ALPHA;
        return {
          q: [`In this setup $\\kappa = \\alpha P$ with $\\alpha = 10^{-3}$ pN/nm per mW. At $20^\\circ$C ($k_BT = ${sig(kT, 4)}$ pN nm), what laser power keeps the bead's positional spread down to $\\sigma = ${s}$ nm? In mW.`, `この装置では $\\alpha = 10^{-3}$ pN/nm/mW として $\\kappa = \\alpha P$ です。$20^\\circ$C（$k_BT = ${sig(kT, 4)}$ pN nm）で、ビーズの位置の広がりを $\\sigma = ${s}$ nm に抑えるには、レーザー出力は何 mW 必要ですか。`],
          a: { type: 'num', v: need, rel: 0.01, unit: ['mW', 'mW'] },
          hint: ['Find the stiffness that gives this spread, then divide by $\\alpha$.', 'この広がりになるばね定数を求め、$\\alpha$ で割ります。'],
          sol: [[`$\\kappa = k_BT/\\sigma^2 = ${sig(kT, 4)}/${s}^2 = ${sig(kT / (s * s), 3)}$ pN/nm.`, `$\\kappa = k_BT/\\sigma^2 = ${sig(kT, 4)}/${s}^2 = ${sig(kT / (s * s), 3)}$ pN/nm です。`], [`$P = \\kappa/\\alpha = ${sig(need, 3)}$ mW. Halving $\\sigma$ would need four times the power, because the spread goes as $1/\\sqrt P$.`, `$P = \\kappa/\\alpha = ${sig(need, 3)}$ mW です。$\\sigma$ を半分にするには 4 倍の出力が必要です。広がりは $1/\\sqrt P$ のように変わるからです。`]],
          set: { pw, tc },
        };
      }
      const pw = r.pick([50, 100, 150]), x = r.pick([10, 12, 15, 18, 20]), k = ALPHA * pw, u = (k * x * x) / (2 * kT), ratio = Math.exp(-u);
      return {
        q: [`A trap of stiffness $${sig(k, 3)}$ pN/nm at $20^\\circ$C ($k_BT = ${sig(kT, 4)}$ pN nm). How much less likely is the bead to be found at $x = ${x}$ nm than at the center? Give $p(x)/p(0)$.`, `ばね定数 $${sig(k, 3)}$ pN/nm のトラップが $20^\\circ$C（$k_BT = ${sig(kT, 4)}$ pN nm）にあります。ビーズが $x = ${x}$ nm に見つかる確率密度は中心に比べてどれだけ小さいですか。$p(x)/p(0)$ を答えてください。`],
        a: { type: 'num', v: ratio, rel: 0.01 },
        hint: ['The Boltzmann factor of the spring energy $\\tfrac12\\kappa x^2$.', 'ばねのエネルギー $\\tfrac12\\kappa x^2$ のボルツマン因子です。'],
        sol: [[`$\\tfrac12\\kappa x^2 = \\tfrac12 \\times ${sig(k, 3)} \\times ${x}^2 = ${sig(k * x * x / 2, 4)}$ pN nm $= ${sig(u, 3)}\\,k_BT$.`, `$\\tfrac12\\kappa x^2 = \\tfrac12 \\times ${sig(k, 3)} \\times ${x}^2 = ${sig(k * x * x / 2, 4)}$ pN nm $= ${sig(u, 3)}\\,k_BT$ です。`], [`$p(x)/p(0) = e^{-${sig(u, 3)}} = ${sig(ratio, 3)}$. The force needed to hold it there, $\\kappa x = ${sig(k * x, 3)}$ pN, is what the trap measures as a force sensor.`, `$p(x)/p(0) = e^{-${sig(u, 3)}} = ${sig(ratio, 3)}$ です。そこにとどめるのに必要な力 $\\kappa x = ${sig(k * x, 3)}$ pN を、力センサーとしてのトラップは測ります。`]],
        set: { pw, tc, x0: x },
      };
    },
  ];

  /* ---------------- fb-johnson-noise ---------------- */
  const OHM = (R) => (R >= 1e6 ? `${sig(R / 1e6, 3)}\\ \\mathrm{M\\Omega}` : R >= 1e3 ? `${sig(R / 1e3, 3)}\\ \\mathrm{k\\Omega}` : `${sig(R, 3)}\\ \\Omega`);
  Q['fb-johnson-noise'] = [
    (r) => {
      const lgR = r.pick([2, 3, 4, 5, 6]), R = 10 ** lgR, bw = r.pick([1, 5, 10, 20, 50, 100]), Tk = r.pick([77, 273, 290, 300, 373]), v = Math.sqrt(4 * KB * Tk * R * bw * 1e3) * 1e6;
      return {
        q: [`What is the rms Johnson noise voltage of a $${OHM(R)}$ resistor at $${Tk}$ K, measured in a bandwidth of $${bw}$ kHz? In microvolts.`, `$${Tk}$ K の $${OHM(R)}$ の抵抗のジョンソン雑音を帯域幅 $${bw}$ kHz で測ると、実効電圧は何マイクロボルトですか。`],
        a: { type: 'num', v, rel: 0.005, unit: ['µV', 'µV'] },
        hint: ['Nyquist: $\\langle V^2\\rangle = 4k_BTR\\,\\Delta f$.', 'ナイキストの式 $\\langle V^2\\rangle = 4k_BTR\\,\\Delta f$ を使います。'],
        sol: [[`$\\langle V^2\\rangle = 4 \\times 1.381\\times10^{-23} \\times ${Tk} \\times ${sig(R, 3)} \\times ${bw * 1000} = ${sig((v * 1e-6) ** 2, 3)}\\ \\mathrm{V^2}$.`, `$\\langle V^2\\rangle = 4 \\times 1.381\\times10^{-23} \\times ${Tk} \\times ${sig(R, 3)} \\times ${bw * 1000} = ${sig((v * 1e-6) ** 2, 3)}\\ \\mathrm{V^2}$ です。`], [`$V_{\\rm rms} = ${sig(v, 3)}\\ \\mu$V, the floor below which no signal from this resistor can be read in this band.`, `$V_{\\rm rms} = ${sig(v, 3)}\\ \\mu$V で、この帯域でこの抵抗からの信号が読み取れる下限です。`]],
        set: { lgR, bw, T: Tk },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const R = r.pick([50, 100, 470, 1000, 4700, 10000, 100000]), Tk = r.pick([77, 290, 300]), e = Math.sqrt(4 * KB * Tk * R) * 1e9;
        return {
          q: [`Find the voltage noise density $\\sqrt{4k_BTR}$ of a $${OHM(R)}$ resistor at $${Tk}$ K, in $\\mathrm{nV}/\\sqrt{\\mathrm{Hz}}$.`, `$${Tk}$ K の $${OHM(R)}$ の抵抗の電圧雑音密度 $\\sqrt{4k_BTR}$ は何 $\\mathrm{nV}/\\sqrt{\\mathrm{Hz}}$ ですか。`],
          a: { type: 'num', v: e, rel: 0.005, unit: ['nV/√Hz', 'nV/√Hz'] },
          hint: ['Compute $4k_BTR$ in $\\mathrm{V^2/Hz}$, take the square root, and convert to nV.', '$4k_BTR$ を $\\mathrm{V^2/Hz}$ で計算し、平方根をとって nV に直します。'],
          sol: [[`$4k_BTR = ${sig(4 * KB * Tk * R, 3)}\\ \\mathrm{V^2/Hz}$.`, `$4k_BTR = ${sig(4 * KB * Tk * R, 3)}\\ \\mathrm{V^2/Hz}$ です。`], [`Its square root is $${sig(e, 3)}\\ \\mathrm{nV}/\\sqrt{\\mathrm{Hz}}$; a good audio preamplifier aims for about $1\\ \\mathrm{nV}/\\sqrt{\\mathrm{Hz}}$, so a source resistance of a few hundred ohms already dominates.`, `その平方根は $${sig(e, 3)}\\ \\mathrm{nV}/\\sqrt{\\mathrm{Hz}}$ です。良いオーディオ用プリアンプは約 $1\\ \\mathrm{nV}/\\sqrt{\\mathrm{Hz}}$ を目指すので、数百オームの信号源抵抗だけで雑音の主役になります。`]],
        };
      }
      const R1 = r.pick([1, 2, 3, 4.7, 6.8]) * 1e3, R2 = r.pick([1, 2.2, 3.3, 5.6, 10]) * 1e3, Tk = 300, bw = r.pick([10, 20]), par = r.chance(0.5), Req = par ? (R1 * R2) / (R1 + R2) : R1 + R2, v = Math.sqrt(4 * KB * Tk * Req * bw * 1e3) * 1e9;
      return {
        q: [`Two resistors, $${OHM(R1)}$ and $${OHM(R2)}$, at $300$ K are connected in ${par ? 'parallel' : 'series'}. What is the rms noise voltage across the pair in a $${bw}$ kHz band, in nanovolts?`, `$300$ K の $${OHM(R1)}$ と $${OHM(R2)}$ の 2 つの抵抗を${par ? '並列' : '直列'}につなぎます。帯域 $${bw}$ kHz でのこの組の両端の実効雑音電圧は何ナノボルトですか。`],
        a: { type: 'num', v, rel: 0.006, unit: ['nV', 'nV'] },
        hint: ['In equilibrium the pair is indistinguishable from one resistor of the equivalent resistance.', '平衡では、この組は等価抵抗をもつ 1 つの抵抗と区別できません。'],
        sol: [[`The equivalent resistance is $${sig(Req, 4)}\\ \\Omega$.`, `等価抵抗は $${sig(Req, 4)}\\ \\Omega$ です。`], [`$V_{\\rm rms} = \\sqrt{4k_BT R_{\\rm eq}\\Delta f} = ${sig(v, 3)}$ nV. Working through the two noise sources and the divider gives the same answer, as thermodynamics demands.`, `$V_{\\rm rms} = \\sqrt{4k_BT R_{\\rm eq}\\Delta f} = ${sig(v, 3)}$ nV です。2 つの雑音源と分圧を丁寧に計算しても同じ答えになり、熱力学が要求するとおりです。`]],
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const R = r.pick([1e4, 1e5, 1e6]), bw = r.pick([10, 50, 100]), Tk = r.pick([4.2, 20, 77, 150, 250]), v2 = 4 * KB * Tk * R * bw * 1e3, vr = Number((Math.sqrt(v2) * 1e6).toPrecision(4)), Test = (vr * 1e-6) ** 2 / (4 * KB * R * bw * 1e3);
        return {
          q: [`Noise thermometry: a $${OHM(R)}$ resistor in a cryostat shows $V_{\\rm rms} = ${vr}\\ \\mu$V in a $${bw}$ kHz band. What is its temperature in kelvin?`, `雑音温度計：クライオスタット内の $${OHM(R)}$ の抵抗が、帯域 $${bw}$ kHz で $V_{\\rm rms} = ${vr}\\ \\mu$V を示します。温度は何ケルビンですか。`],
          a: { type: 'num', v: Test, rel: 0.006, unit: ['K', 'K'] },
          hint: ['Solve $V_{\\rm rms}^2 = 4k_BTR\\,\\Delta f$ for $T$.', '$V_{\\rm rms}^2 = 4k_BTR\\,\\Delta f$ を $T$ について解きます。'],
          sol: [[`$T = \\dfrac{V_{\\rm rms}^2}{4k_BR\\,\\Delta f} = \\dfrac{(${vr}\\times10^{-6})^2}{4 \\times 1.381\\times10^{-23} \\times ${sig(R, 3)} \\times ${bw * 1000}}$.`, `$T = \\dfrac{V_{\\rm rms}^2}{4k_BR\\,\\Delta f} = \\dfrac{(${vr}\\times10^{-6})^2}{4 \\times 1.381\\times10^{-23} \\times ${sig(R, 3)} \\times ${bw * 1000}}$ です。`], [`$T = ${sig(Test, 3)}$ K. Because the formula contains only $k_B$, this is a primary thermometer: it needs no calibration against another one.`, `$T = ${sig(Test, 3)}$ K です。式には $k_B$ しか含まれないので、これは一次温度計で、ほかの温度計との較正を必要としません。`]],
          set: Number.isInteger(Tk) ? { lgR: Math.round(Math.log10(R) * 10) / 10, bw, T: Tk } : undefined,
        };
      }
      // half-power point of the quantum spectrum: x/(e^x - 1) = 1/2 at x = 1.2564
      let x = 1.5; for (let i = 0; i < 60; i++) { const f = x / Math.expm1(x) - 0.5, d = (Math.expm1(x) - x * Math.exp(x)) / Math.expm1(x) ** 2; x -= f / d; }
      const Tk = r.pick([0.05, 0.3, 1, 4.2, 20, 77]), f = (x * KB * Tk) / H;
      return {
        q: [`At what frequency does the Johnson noise spectrum $S_V(f) = 4R\\,hf/(e^{hf/k_BT}-1)$ of a resistor at $${Tk}$ K fall to half its low-frequency value $4k_BTR$? In gigahertz.`, `$${Tk}$ K の抵抗のジョンソン雑音スペクトル $S_V(f) = 4R\\,hf/(e^{hf/k_BT}-1)$ が、低周波での値 $4k_BTR$ の半分になるのは何ギガヘルツですか。`],
        a: { type: 'num', v: f / 1e9, rel: 0.006, unit: ['GHz', 'GHz'] },
        hint: ['With $x = hf/k_BT$ the ratio is $x/(e^x-1)$; solve $x/(e^x-1) = 1/2$ numerically.', '$x = hf/k_BT$ とおくと比は $x/(e^x-1)$ です。$x/(e^x-1) = 1/2$ を数値的に解きます。'],
        sol: [[`$x/(e^x-1) = 1/2$ has the root $x = ${sig(x, 5)}$ (Newton's method from $x = 1.5$).`, `$x/(e^x-1) = 1/2$ の根は $x = ${sig(x, 5)}$ です（$x = 1.5$ から始めたニュートン法）。`], [`$f = x\\,k_BT/h = ${sig(x, 5)} \\times ${Tk} \\times 1.381\\times10^{-23}/6.626\\times10^{-34} = ${sig(f / 1e9, 3)}$ GHz. Only at millikelvin temperatures does this reach the microwave band where quantum circuits work.`, `$f = x\\,k_BT/h = ${sig(x, 5)} \\times ${Tk} \\times 1.381\\times10^{-23}/6.626\\times10^{-34} = ${sig(f / 1e9, 3)}$ GHz です。量子回路が働くマイクロ波帯にこれが入ってくるのは、ミリケルビンの温度になってからです。`]],
        set: Number.isInteger(Tk) && Tk >= 4 ? { T: Tk } : undefined,
      };
    },
  ];
})();
