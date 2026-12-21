'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const G0 = 9.80665, GA = 1.2, PI = Math.PI;
  const AR = (M) => (1 / M) * Math.pow((2 / (GA + 1)) * (1 + ((GA - 1) / 2) * M * M), (GA + 1) / (2 * (GA - 1)));
  const PR = (M) => Math.pow(1 + 0.1 * M * M, -6);

  /* ---------------- rocket-nozzle ---------------- */
  Q['rocket-nozzle'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const pc = r.step(5, 25, 0.5), d = r.step(0.1, 0.4, 0.01), cs = r.step(1500, 2400, 10), At = (PI * d * d) / 4, m = (pc * 1e6 * At) / cs;
        return {
          q: [`A chamber at $${n(pc, 1)}$ MPa feeds a throat $${n(d, 2)}$ m across, and the propellant has $c^* = ${cs}$ m/s. What mass flow does the choked throat pass? In kg/s.`, `$${n(pc, 1)}$ MPa の燃焼室が直径 $${n(d, 2)}$ m のスロートにガスを送り、推進剤の $c^*$ は $${cs}$ m/s です。チョークしたスロートを通る質量流量はいくらですか。kg/s で答えてください。`],
          a: { type: 'num', v: m, rel: 0.005, unit: ['kg/s', 'kg/s'] },
          hint: ['$\\dot m = p_cA_t/c^*$, with $A_t = \\pi d^2/4$.', '$\\dot m = p_cA_t/c^*$ で、$A_t = \\pi d^2/4$ です。'],
          sol: [[`$A_t = \\pi \\times ${n(d, 2)}^2/4 = ${sig(At, 4)}$ m².`, `$A_t = \\pi \\times ${n(d, 2)}^2/4 = ${sig(At, 4)}$ m² です。`], [`$\\dot m = ${n(pc, 1)} \\times 10^6 \\times ${sig(At, 4)}/${cs} = ${n(m, 1)}$ kg/s. Once the throat is sonic, nothing downstream can change this.`, `$\\dot m = ${n(pc, 1)} \\times 10^6 \\times ${sig(At, 4)}/${cs} = ${n(m, 1)}$ kg/s です。スロートが音速になれば、下流の何もこの値を変えられません。`]],
          ...(pc <= 25 && pc >= 3 ? { set: { pc } } : {}),
        };
      }
      if (form === 1) {
        const cf = r.step(1.4, 1.95, 0.01), pc = r.step(5, 25, 0.5), d = r.step(0.1, 0.4, 0.01), At = (PI * d * d) / 4, F = cf * pc * 1e6 * At;
        return {
          q: [`An engine has thrust coefficient $C_F = ${n(cf, 2)}$, chamber pressure $${n(pc, 1)}$ MPa and a throat $${n(d, 2)}$ m across. What is its thrust? In kN.`, `推力係数 $C_F = ${n(cf, 2)}$、燃焼室圧力 $${n(pc, 1)}$ MPa、スロートの直径 $${n(d, 2)}$ m のエンジンの推力はいくらですか。kN で答えてください。`],
          a: { type: 'num', v: F / 1000, rel: 0.005, unit: ['kN', 'kN'] },
          hint: ['$F = C_Fp_cA_t$.', '$F = C_Fp_cA_t$ です。'],
          sol: [[`$p_cA_t = ${n(pc, 1)} \\times 10^6 \\times ${sig(At, 4)} = ${n((pc * 1e6 * At) / 1000, 0)}$ kN.`, `$p_cA_t = ${n(pc, 1)} \\times 10^6 \\times ${sig(At, 4)} = ${n((pc * 1e6 * At) / 1000, 0)}$ kN です。`], [`$F = ${n(cf, 2)} \\times ${n((pc * 1e6 * At) / 1000, 0)} = ${n(F / 1000, 0)}$ kN: the nozzle multiplies the chamber's push on the throat by $C_F$.`, `$F = ${n(cf, 2)} \\times ${n((pc * 1e6 * At) / 1000, 0)} = ${n(F / 1000, 0)}$ kN です。ノズルは、スロートを押す燃焼室の力を $C_F$ 倍にします。`]],
          set: { pc },
        };
      }
      const cs = r.step(1500, 2400, 10), cf = r.step(1.4, 1.95, 0.01), isp = (cs * cf) / G0;
      return {
        q: [`What is the specific impulse of an engine with $c^* = ${cs}$ m/s and $C_F = ${n(cf, 2)}$? In seconds.`, `$c^* = ${cs}$ m/s、$C_F = ${n(cf, 2)}$ のエンジンの比推力はいくらですか。秒で答えてください。`],
        a: { type: 'num', v: isp, rel: 0.003, unit: ['s', 's'] },
        hint: ['$I_{sp} = c^*C_F/g_0$.', '$I_{sp} = c^*C_F/g_0$ です。'],
        sol: [[`The effective exhaust speed is $c^*C_F = ${cs} \\times ${n(cf, 2)} = ${n(cs * cf, 0)}$ m/s.`, `有効排気速度は $c^*C_F = ${cs} \\times ${n(cf, 2)} = ${n(cs * cf, 0)}$ m/s です。`], [`$I_{sp} = ${n(cs * cf, 0)}/9.80665 = ${n(isp, 1)}$ s. $c^*$ rates the propellant and the chamber, $C_F$ the nozzle.`, `$I_{sp} = ${n(cs * cf, 0)}/9.80665 = ${n(isp, 1)}$ s です。$c^*$ は推進剤と燃焼室を、$C_F$ はノズルを評価します。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const M = r.step(2.5, 4.8, 0.1), pc = r.step(5, 25, 1), pe = pc * 1000 * PR(M);
        return {
          q: [`Gas with $\\gamma = 1.2$ leaves a nozzle at Mach $${n(M, 1)}$ from a chamber at $${pc}$ MPa. What is the exit pressure? In kPa.`, `$\\gamma = 1.2$ のガスが、$${pc}$ MPa の燃焼室からマッハ $${n(M, 1)}$ でノズルを出ます。出口圧力はいくらですか。kPa で答えてください。`],
          a: { type: 'num', v: pe, rel: 0.005, unit: ['kPa', 'kPa'] },
          hint: ['$p/p_c = (1 + 0.1M^2)^{-6}$ for $\\gamma = 1.2$.', '$\\gamma = 1.2$ では $p/p_c = (1 + 0.1M^2)^{-6}$ です。'],
          sol: [[`$1 + 0.1 \\times ${n(M, 1)}^2 = ${n(1 + 0.1 * M * M, 3)}$, and its $-6$th power is $${sig(PR(M), 4)}$.`, `$1 + 0.1 \\times ${n(M, 1)}^2 = ${n(1 + 0.1 * M * M, 3)}$ で、その $-6$ 乗は $${sig(PR(M), 4)}$ です。`], [`$p_e = ${pc} \\times 10^3 \\times ${sig(PR(M), 4)} = ${n(pe, 1)}$ kPa, ${pe < 101.3 ? 'below' : 'above'} sea-level pressure.`, `$p_e = ${pc} \\times 10^3 \\times ${sig(PR(M), 4)} = ${n(pe, 1)}$ kPa で、海面の気圧より${pe < 101.3 ? '低い' : '高い'}値です。`]],
          set: { pc, alt: 0 },
        };
      }
      if (form === 1) {
        const M = r.step(2.4, 4.6, 0.1), e = AR(M);
        return {
          q: [`What expansion ratio $\\varepsilon = A_e/A_t$ does a nozzle need to reach Mach $${n(M, 1)}$ with $\\gamma = 1.2$? One decimal.`, `$\\gamma = 1.2$ のガスをマッハ $${n(M, 1)}$ まで加速するには、ノズルの膨張比 $\\varepsilon = A_e/A_t$ はいくら必要ですか。小数第 1 位まで答えてください。`],
          a: { type: 'num', v: e, rel: 0.004 },
          hint: ['Use $A/A_t = \\frac1M\\bigl[\\frac{2}{2.2}(1 + 0.1M^2)\\bigr]^{5.5}$.', '$A/A_t = \\frac1M\\bigl[\\frac{2}{2.2}(1 + 0.1M^2)\\bigr]^{5.5}$ を使います。'],
          sol: [[`$\\frac{2}{2.2}(1 + 0.1 \\times ${n(M, 1)}^2) = ${n((2 / 2.2) * (1 + 0.1 * M * M), 4)}$, raised to $5.5$: $${n(Math.pow((2 / 2.2) * (1 + 0.1 * M * M), 5.5), 2)}$.`, `$\\frac{2}{2.2}(1 + 0.1 \\times ${n(M, 1)}^2) = ${n((2 / 2.2) * (1 + 0.1 * M * M), 4)}$ を $5.5$ 乗して $${n(Math.pow((2 / 2.2) * (1 + 0.1 * M * M), 5.5), 2)}$ です。`], [`Divide by $${n(M, 1)}$: $\\varepsilon = ${n(e, 1)}$. Each extra step in Mach number costs a rapidly growing area.`, `$${n(M, 1)}$ で割って $\\varepsilon = ${n(e, 1)}$ です。マッハ数を一段上げるごとに、必要な面積は急速に増えます。`]],
          ...(e >= 4 && e <= 80 ? { set: { eps: Math.round(e) } } : {}),
        };
      }
      const mdot = r.step(100, 500, 10), Ve = r.step(3500, 4400, 10), Ae = r.step(1, 5, 0.1), pe = r.step(20, 200, 5), pa = r.pick([101.3, 101.3, 0, 26.5, 5.5]), F = mdot * Ve + (pe - pa) * 1000 * Ae;
      return {
        q: [`An engine sends $${mdot}$ kg/s out at $${Ve}$ m/s through an exit of $${n(Ae, 1)}$ m² at $${pe}$ kPa, into air at $${n(pa, 1)}$ kPa. What is its thrust? In kN.`, `あるエンジンは、出口面積 $${n(Ae, 1)}$ m²、出口圧力 $${pe}$ kPa で、毎秒 $${mdot}$ kg を $${Ve}$ m/s で $${n(pa, 1)}$ kPa の空気中へ噴き出します。推力はいくらですか。kN で答えてください。`],
        a: { type: 'num', v: F / 1000, rel: 0.004, unit: ['kN', 'kN'] },
        hint: ['Momentum thrust plus $(p_e - p_a)A_e$; the pressure term can be negative.', '運動量による推力に $(p_e - p_a)A_e$ を足します。圧力の項は負にもなります。'],
        sol: [[`Momentum: $${mdot} \\times ${Ve} = ${n((mdot * Ve) / 1000, 0)}$ kN.`, `運動量の項：$${mdot} \\times ${Ve} = ${n((mdot * Ve) / 1000, 0)}$ kN です。`], [`Pressure: $(${pe} - ${n(pa, 1)}) \\times ${n(Ae, 1)} = ${n(((pe - pa) * Ae), 1)}$ kN.`, `圧力の項：$(${pe} - ${n(pa, 1)}) \\times ${n(Ae, 1)} = ${n(((pe - pa) * Ae), 1)}$ kN です。`], [`$F = ${n(F / 1000, 0)}$ kN; the nozzle is ${pe < pa ? 'overexpanded, and the outside air pushes back on the exit' : pe > pa ? 'underexpanded, and the leftover pressure still pushes' : 'ideally expanded'}.`, `$F = ${n(F / 1000, 0)}$ kN です。ノズルは${pe < pa ? '過膨張で、外の空気が出口を押し返しています' : pe > pa ? '不足膨張で、残った圧力がまだ押しています' : '適正膨張です'}。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['For $\\gamma = 1.2$, write the isentropic pressure ratio $p/p_c$ as a function of the Mach number $M$.', '$\\gamma = 1.2$ について、等エントロピー流れの圧力比 $p/p_c$ をマッハ数 $M$ の関数として書いてください。'],
        a: { type: 'expr', v: '(1+0.1*M^2)^(-6)', vars: ['M'], dom: { M: [0.2, 5] }, lhs: ['$p/p_c =$', '$p/p_c =$'] },
        hint: ['$p/p_c = (1 + \\frac{\\gamma - 1}{2}M^2)^{-\\gamma/(\\gamma - 1)}$.', '$p/p_c = (1 + \\frac{\\gamma - 1}{2}M^2)^{-\\gamma/(\\gamma - 1)}$ です。'],
        sol: [['$(\\gamma - 1)/2 = 0.1$ and $\\gamma/(\\gamma - 1) = 6$.', '$(\\gamma - 1)/2 = 0.1$、$\\gamma/(\\gamma - 1) = 6$ です。'], ['So $p/p_c = (1 + 0.1M^2)^{-6}$; at the throat, $M = 1$, it is $0.564$.', 'したがって $p/p_c = (1 + 0.1M^2)^{-6}$ で、スロート（$M = 1$）では $0.564$ です。']],
      };
      if (form === 1) {
        const pc = r.step(4, 25, 1), alt = r.pick([0, 0, 5, 10, 15]), pa = [101.325, 54.05, 26.5, 12.11][[0, 5, 10, 15].indexOf(alt)], Mj = Math.sqrt(10 * (Math.pow((pc * 1000) / pa, 1 / 6) - 1)), e = AR(Mj);
        return {
          q: [`A nozzle should expand gas ($\\gamma = 1.2$) from $${pc}$ MPa exactly to the $${n(pa, 1)}$ kPa outside. What exit Mach number does that need? Two decimals.`, `ノズルで、ガス（$\\gamma = 1.2$）を $${pc}$ MPa からちょうど外気の $${n(pa, 1)}$ kPa まで膨張させたいとします。必要な出口マッハ数はいくらですか。小数第 2 位まで答えてください。`],
          a: { type: 'num', v: Mj, tol: 0.006 },
          hint: ['Invert $p/p_c = (1 + 0.1M^2)^{-6}$.', '$p/p_c = (1 + 0.1M^2)^{-6}$ を逆に解きます。'],
          sol: [[`$(p_c/p_a)^{1/6} = (${n(pc * 1000 / pa, 1)})^{1/6} = ${n(Math.pow((pc * 1000) / pa, 1 / 6), 4)}$.`, `$(p_c/p_a)^{1/6} = (${n(pc * 1000 / pa, 1)})^{1/6} = ${n(Math.pow((pc * 1000) / pa, 1 / 6), 4)}$ です。`], [`$M_e = \\sqrt{10 \\times (${n(Math.pow((pc * 1000) / pa, 1 / 6), 4)} - 1)} = ${n(Mj, 2)}$.`, `$M_e = \\sqrt{10 \\times (${n(Math.pow((pc * 1000) / pa, 1 / 6), 4)} - 1)} = ${n(Mj, 2)}$ です。`], [`That needs $\\varepsilon = ${n(e, 1)}$; at that ratio the engine gives the most thrust at this altitude.`, `そのためには $\\varepsilon = ${n(e, 1)}$ が必要で、この膨張比のとき、この高度で推力が最大になります。`]],
          ...(e >= 4 && e <= 80 && pc >= 3 ? { set: { pc, alt, eps: Math.round(e) } } : {}),
        };
      }
      const isl = r.step(280, 400, 1), e = r.step(10, 80, 1), pc = r.step(5, 25, 0.5), cs = r.step(1600, 2350, 10), ivac = isl + (101325 * e * cs) / (pc * 1e6 * G0);
      return {
        q: [`An engine with $\\varepsilon = ${e}$, $p_c = ${n(pc, 1)}$ MPa and $c^* = ${cs}$ m/s has a sea-level specific impulse of $${isl}$ s. What is its vacuum specific impulse? In seconds, one decimal.`, `$\\varepsilon = ${e}$、$p_c = ${n(pc, 1)}$ MPa、$c^* = ${cs}$ m/s のエンジンの海面での比推力は $${isl}$ s です。真空での比推力はいくらですか。秒で、小数第 1 位まで答えてください。`],
        a: { type: 'num', v: ivac, tol: 0.06, unit: ['s', 's'] },
        hint: ['Only the $-p_aA_e$ term changes: $\\Delta C_F = p_a\\varepsilon/p_c$.', '変わるのは $-p_aA_e$ の項だけで、$\\Delta C_F = p_a\\varepsilon/p_c$ です。'],
        sol: [[`$\\Delta C_F = 101325 \\times ${e}/(${n(pc, 1)} \\times 10^6) = ${n((101325 * e) / (pc * 1e6), 4)}$.`, `$\\Delta C_F = 101325 \\times ${e}/(${n(pc, 1)} \\times 10^6) = ${n((101325 * e) / (pc * 1e6), 4)}$ です。`], [`$\\Delta I_{sp} = c^*\\Delta C_F/g_0 = ${cs} \\times ${n((101325 * e) / (pc * 1e6), 4)}/9.80665 = ${n(ivac - isl, 1)}$ s.`, `$\\Delta I_{sp} = c^*\\Delta C_F/g_0 = ${cs} \\times ${n((101325 * e) / (pc * 1e6), 4)}/9.80665 = ${n(ivac - isl, 1)}$ s です。`], [`$I_{sp,\\rm vac} = ${n(ivac, 1)}$ s: the big nozzles that pay off in vacuum are the ones that suffer most at sea level.`, `$I_{sp,\\rm vac} = ${n(ivac, 1)}$ s です。真空で得をする大きなノズルほど、海面では大きく損をします。`]],
        ...(e >= 4 && pc >= 3 ? { set: { eps: e, pc, alt: 80 } } : {}),
      };
    },
  ];

  /* ---------------- rocket-staging ---------------- */
  Q['rocket-staging'] = [
    (r) => {
      const form = r.int(0, 1), isp = r.step(250, 460, 5), c = isp * G0;
      if (form === 0) {
        const R = r.step(2, 12, 0.5), dv = c * Math.log(R);
        return {
          q: [`A stage with $I_{sp} = ${isp}$ s burns until its mass has fallen by a factor of $${n(R, 1)}$. What velocity change does it give, ignoring gravity and drag? In km/s.`, `$I_{sp} = ${isp}$ s の段が、質量が $${n(R, 1)}$ 分の 1 になるまで燃焼します。重力と抗力を無視すると、速度変化はいくらですか。km/s で答えてください。`],
          a: { type: 'num', v: dv / 1000, rel: 0.004, unit: ['km/s', 'km/s'] },
          hint: ['$\\Delta v = I_{sp}g_0\\ln(m_0/m_f)$.', '$\\Delta v = I_{sp}g_0\\ln(m_0/m_f)$ です。'],
          sol: [[`$c = ${isp} \\times 9.80665 = ${n(c, 0)}$ m/s and $\\ln ${n(R, 1)} = ${n(Math.log(R), 4)}$.`, `$c = ${isp} \\times 9.80665 = ${n(c, 0)}$ m/s、$\\ln ${n(R, 1)} = ${n(Math.log(R), 4)}$ です。`], [`$\\Delta v = ${n(dv / 1000, 3)}$ km/s.`, `$\\Delta v = ${n(dv / 1000, 3)}$ km/s です。`]],
          set: { isp },
        };
      }
      const dv = r.step(2, 9.5, 0.5), R = Math.exp((dv * 1000) / c);
      return {
        q: [`What mass ratio $m_0/m_f$ gives $${n(dv, 1)}$ km/s with $I_{sp} = ${isp}$ s? Two decimals.`, `$I_{sp} = ${isp}$ s で $${n(dv, 1)}$ km/s を得るには、質量比 $m_0/m_f$ はいくら必要ですか。小数第 2 位まで答えてください。`],
        a: { type: 'num', v: R, rel: 0.003 },
        hint: ['Invert the rocket equation: $m_0/m_f = e^{\\Delta v/c}$.', 'ロケット方程式を逆に解き、$m_0/m_f = e^{\\Delta v/c}$ とします。'],
        sol: [[`$\\Delta v/c = ${n(dv * 1000, 0)}/${n(c, 0)} = ${n((dv * 1000) / c, 4)}$.`, `$\\Delta v/c = ${n(dv * 1000, 0)}/${n(c, 0)} = ${n((dv * 1000) / c, 4)}$ です。`], [`$m_0/m_f = e^{${n((dv * 1000) / c, 4)}} = ${n(R, 2)}$: ${n(100 * (1 - 1 / R), 1)}% of the lift-off mass must be propellant.`, `$m_0/m_f = e^{${n((dv * 1000) / c, 4)}} = ${n(R, 2)}$ で、打ち上げ質量の ${n(100 * (1 - 1 / R), 1)}% が推進剤でなければなりません。`]],
        set: { isp },
      };
    },
    (r) => {
      const form = r.int(0, 1), isp = r.step(280, 450, 5), c = isp * G0, s = r.step(0.05, 0.15, 0.01), pay = r.step(1, 6, 0.5), pi = pay / 100;
      if (form === 0) {
        const d = c * Math.log(1 / (s + (1 - s) * pi));
        return {
          q: [`A single stage with $I_{sp} = ${isp}$ s keeps $${n(s * 100, 0)}$% of its own mass as structure and carries a payload of $${n(pay, 1)}$% of the lift-off mass. What $\\Delta v$ does it reach? In km/s.`, `$I_{sp} = ${isp}$ s の 1 段式ロケットは、自分の質量の $${n(s * 100, 0)}$% を構造としてもち、打ち上げ質量の $${n(pay, 1)}$% のペイロードを運びます。到達できる $\\Delta v$ はいくらですか。km/s で答えてください。`],
          a: { type: 'num', v: d / 1000, rel: 0.004, unit: ['km/s', 'km/s'] },
          hint: ['At burnout the mass left is structure plus payload: $m_f/m_0 = s + (1 - s)\\pi$.', '燃え尽きたときに残るのは構造とペイロードで、$m_f/m_0 = s + (1 - s)\\pi$ です。'],
          sol: [[`$m_f/m_0 = ${n(s, 2)} + ${n(1 - s, 2)} \\times ${n(pi, 3)} = ${n(s + (1 - s) * pi, 4)}$.`, `$m_f/m_0 = ${n(s, 2)} + ${n(1 - s, 2)} \\times ${n(pi, 3)} = ${n(s + (1 - s) * pi, 4)}$ です。`], [`$\\Delta v = ${n(c, 0)} \\times \\ln(1/${n(s + (1 - s) * pi, 4)}) = ${n(d / 1000, 2)}$ km/s, ${d < 9400 ? 'short of' : 'enough for'} the 9.4 km/s an orbit needs.`, `$\\Delta v = ${n(c, 0)} \\times \\ln(1/${n(s + (1 - s) * pi, 4)}) = ${n(d / 1000, 2)}$ km/s で、軌道に必要な 9.4 km/s に${d < 9400 ? '足りません' : '届きます'}。`]],
          set: { isp, s, pay },
        };
      }
      const lam = Math.sqrt(pi), d = 2 * c * Math.log(1 / (s + (1 - s) * lam));
      return {
        q: [`The same vehicle ($I_{sp} = ${isp}$ s, structure $${n(s * 100, 0)}$% of each stage, payload $${n(pay, 1)}$% of lift-off mass) is split into two identical stages. What total $\\Delta v$ does it reach? In km/s.`, `同じ機体（$I_{sp} = ${isp}$ s、各段の構造が $${n(s * 100, 0)}$%、ペイロードが打ち上げ質量の $${n(pay, 1)}$%）を、同じ 2 つの段に分けます。合計の $\\Delta v$ はいくらですか。km/s で答えてください。`],
        a: { type: 'num', v: d / 1000, rel: 0.004, unit: ['km/s', 'km/s'] },
        hint: ['Each stage carries the same payload ratio $\\lambda = \\sqrt{\\pi}$ and has $m_f/m_0 = s + (1 - s)\\lambda$.', '各段のペイロード比は等しく $\\lambda = \\sqrt{\\pi}$ で、各段の $m_f/m_0 = s + (1 - s)\\lambda$ です。'],
        sol: [[`$\\lambda = \\sqrt{${n(pi, 3)}} = ${n(lam, 4)}$, so each stage ends at $${n(s + (1 - s) * lam, 4)}$ of its starting mass.`, `$\\lambda = \\sqrt{${n(pi, 3)}} = ${n(lam, 4)}$ なので、各段は初めの質量の $${n(s + (1 - s) * lam, 4)}$ で燃え尽きます。`], [`Each stage gives $${n(c, 0)} \\times \\ln(1/${n(s + (1 - s) * lam, 4)}) = ${n(d / 2000, 3)}$ km/s.`, `各段は $${n(c, 0)} \\times \\ln(1/${n(s + (1 - s) * lam, 4)}) = ${n(d / 2000, 3)}$ km/s を与えます。`], [`Total $${n(d / 1000, 2)}$ km/s: dropping the empty first stage is worth ${n((d - c * Math.log(1 / (s + (1 - s) * pi))) / 1000, 2)} km/s here.`, `合計は $${n(d / 1000, 2)}$ km/s で、空の 1 段目を捨てることの価値は、ここでは ${n((d - c * Math.log(1 / (s + (1 - s) * pi))) / 1000, 2)} km/s です。`]],
        set: { isp, s, pay },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const isp = r.step(300, 450, 10), c = isp * G0, s = r.step(0.05, 0.12, 0.01), pay = r.step(1, 5, 1), pi = pay / 100;
        return {
          q: [`For $N$ identical stages with $c = ${n(c / 1000, 3)}$ km/s, structural fraction $${n(s, 2)}$ and payload fraction $${n(pi, 2)}$, write the total $\\Delta v$ in km/s as a function of $N$.`, `$c = ${n(c / 1000, 3)}$ km/s、構造比 $${n(s, 2)}$、ペイロード比 $${n(pi, 2)}$ の同じ段を $N$ 段重ねたときの合計 $\\Delta v$ を、km/s で、$N$ の関数として書いてください。`],
          a: { type: 'expr', v: `N*${n(c / 1000, 3)}*ln(1/(${n(s, 2)}+${n(1 - s, 2)}*${n(pi, 2)}^(1/N)))`, vars: ['N'], dom: { N: [1, 6] }, lhs: ['$\\Delta v_N =$', '$\\Delta v_N =$'] },
          hint: ['Each stage carries payload ratio $\\pi^{1/N}$.', '各段のペイロード比は $\\pi^{1/N}$ です。'],
          sol: [[`Each stage ends at $${n(s, 2)} + ${n(1 - s, 2)}\\,${n(pi, 2)}^{1/N}$ of its starting mass.`, `各段は初めの質量の $${n(s, 2)} + ${n(1 - s, 2)}\\,${n(pi, 2)}^{1/N}$ で燃え尽きます。`], [`$\\Delta v_N = ${n(c / 1000, 3)}\\,N\\ln\\bigl(1/(${n(s, 2)} + ${n(1 - s, 2)}\\,${n(pi, 2)}^{1/N})\\bigr)$, which rises towards $${n((c * (1 - s) * Math.log(1 / pi)) / 1000, 2)}$ km/s as $N$ grows.`, `$\\Delta v_N = ${n(c / 1000, 3)}\\,N\\ln\\bigl(1/(${n(s, 2)} + ${n(1 - s, 2)}\\,${n(pi, 2)}^{1/N})\\bigr)$ で、$N$ が大きくなると $${n((c * (1 - s) * Math.log(1 / pi)) / 1000, 2)}$ km/s に近づきます。`]],
          set: { isp, s, pay },
        };
      }
      if (form === 1) {
        const isp = r.step(300, 460, 5), c = isp * G0, dv = r.pick([7.5, 8, 8.5, 9, 9.4, 10]), s = Math.exp((-dv * 1000) / c);
        return {
          q: [`With $I_{sp} = ${isp}$ s, what is the largest structural fraction $s$ that would still let a single stage reach $${n(dv, 1)}$ km/s even with no payload? Three decimals.`, `$I_{sp} = ${isp}$ s のとき、ペイロードがなくても 1 段式で $${n(dv, 1)}$ km/s に届くための、構造比 $s$ の最大値はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: s, tol: 0.0006 },
          hint: ['The single-stage ceiling is $c\\ln(1/s)$.', '1 段式の上限は $c\\ln(1/s)$ です。'],
          sol: [[`Set $c\\ln(1/s) = \\Delta v$: $s = e^{-\\Delta v/c} = e^{-${n((dv * 1000) / c, 4)}}$.`, `$c\\ln(1/s) = \\Delta v$ と置くと、$s = e^{-\\Delta v/c} = e^{-${n((dv * 1000) / c, 4)}}$ です。`], [`$s = ${n(s, 3)}$: tanks and engines would have to be under ${n(100 * s, 1)}% of the loaded stage, and then the payload is still zero. That is why nobody flies a single stage to orbit.`, `$s = ${n(s, 3)}$ で、タンクとエンジンを満載の段の ${n(100 * s, 1)}% 未満にしなければならず、それでもペイロードは 0 です。1 段で軌道に行くロケットがない理由はここにあります。`]],
          set: { isp },
        };
      }
      const isp = r.step(280, 450, 5), c = isp * G0, s = r.step(0.05, 0.15, 0.01), pay = r.step(1, 6, 0.5), pi = pay / 100, d2 = 2 * c * Math.log(1 / (s + (1 - s) * Math.sqrt(pi))), d3 = 3 * c * Math.log(1 / (s + (1 - s) * Math.cbrt(pi)));
      return {
        q: [`With $I_{sp} = ${isp}$ s, structure $${n(s * 100, 0)}$% of each stage and payload $${n(pay, 1)}$% of lift-off mass, how much more $\\Delta v$ do three identical stages give than two? In km/s.`, `$I_{sp} = ${isp}$ s、各段の構造が $${n(s * 100, 0)}$%、ペイロードが打ち上げ質量の $${n(pay, 1)}$% のとき、同じ段 3 段は 2 段より $\\Delta v$ がいくら大きいですか。km/s で答えてください。`],
        a: { type: 'num', v: (d3 - d2) / 1000, tol: 0.006, unit: ['km/s', 'km/s'] },
        hint: ['Compute $N c\\ln\\bigl(1/(s + (1 - s)\\pi^{1/N})\\bigr)$ for $N = 2$ and $N = 3$.', '$N = 2$ と $N = 3$ について $N c\\ln\\bigl(1/(s + (1 - s)\\pi^{1/N})\\bigr)$ を計算します。'],
        sol: [[`Two stages: $\\pi^{1/2} = ${n(Math.sqrt(pi), 4)}$, $\\Delta v_2 = ${n(d2 / 1000, 3)}$ km/s.`, `2 段：$\\pi^{1/2} = ${n(Math.sqrt(pi), 4)}$、$\\Delta v_2 = ${n(d2 / 1000, 3)}$ km/s です。`], [`Three stages: $\\pi^{1/3} = ${n(Math.cbrt(pi), 4)}$, $\\Delta v_3 = ${n(d3 / 1000, 3)}$ km/s.`, `3 段：$\\pi^{1/3} = ${n(Math.cbrt(pi), 4)}$、$\\Delta v_3 = ${n(d3 / 1000, 3)}$ km/s です。`], [`The third stage adds only $${n((d3 - d2) / 1000, 2)}$ km/s, much less than the second did; its extra engines and separation systems often are not worth it.`, `3 段目が加えるのは $${n((d3 - d2) / 1000, 2)}$ km/s だけで、2 段目の利得よりずっと小さく、追加のエンジンや分離機構に見合わないことがよくあります。`]],
        set: { isp, s, pay },
      };
    },
  ];

  /* ---------------- turbopump-cycles ---------------- */
  const VS = (6 / 7) / 1141 + (1 / 7) / 70.8;
  Q['turbopump-cycles'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const m = r.step(10, 80, 1), dp = r.step(10, 45, 1), eta = r.step(0.6, 0.8, 0.05), P = (m / 70.8) * dp * 1e6 / eta;
        return {
          q: [`A pump lifts $${m}$ kg/s of liquid hydrogen ($70.8$ kg/m³) by $${dp}$ MPa at efficiency $${n(eta, 2)}$. What shaft power does it need? In MW.`, `ポンプが、毎秒 $${m}$ kg の液体水素（$70.8$ kg/m³）の圧力を、効率 $${n(eta, 2)}$ で $${dp}$ MPa 上げます。必要な軸動力はいくらですか。MW で答えてください。`],
          a: { type: 'num', v: P / 1e6, rel: 0.005, unit: ['MW', 'MW'] },
          hint: ['Power is pressure rise times volume flow, divided by efficiency.', '動力は、圧力上昇に体積流量を掛け、効率で割ったものです。'],
          sol: [[`Volume flow $${m}/70.8 = ${n(m / 70.8, 4)}$ m³/s.`, `体積流量は $${m}/70.8 = ${n(m / 70.8, 4)}$ m³/s です。`], [`$P = ${dp} \\times 10^6 \\times ${n(m / 70.8, 4)}/${n(eta, 2)} = ${n(P / 1e6, 2)}$ MW. Hydrogen is so light that its pump needs far more power than the oxygen pump.`, `$P = ${dp} \\times 10^6 \\times ${n(m / 70.8, 4)}/${n(eta, 2)} = ${n(P / 1e6, 2)}$ MW です。水素は非常に軽いので、そのポンプは酸素のポンプよりはるかに大きな動力を必要とします。`]],
        };
      }
      const dp = r.step(5, 45, 1), w = (dp * 1e6 * VS) / 0.7;
      return {
        q: [`Hydrogen and oxygen at mixture ratio 6 have a specific volume of $0.002769$ m³/kg. What pump work per kilogram does a $${dp}$ MPa rise take at 70% efficiency? In kJ/kg.`, `混合比 6 の水素と酸素の比体積は $0.002769$ m³/kg です。効率 70% で $${dp}$ MPa 上げるのに必要な 1 kg あたりのポンプ仕事はいくらですか。kJ/kg で答えてください。`],
        a: { type: 'num', v: w / 1000, rel: 0.005, unit: ['kJ/kg', 'kJ/kg'] },
        hint: ['$w_p = \\Delta p\\,v/\\eta_p$.', '$w_p = \\Delta p\\,v/\\eta_p$ です。'],
        sol: [[`$${dp} \\times 10^6 \\times 0.002769 = ${n(dp * 2769 / 1000, 2)}$ kJ/kg ideally.`, `理想的には $${dp} \\times 10^6 \\times 0.002769 = ${n(dp * 2769 / 1000, 2)}$ kJ/kg です。`], [`Divide by 0.7: $${n(w / 1000, 1)}$ kJ/kg, proportional to the pressure delivered.`, `0.7 で割って $${n(w / 1000, 1)}$ kJ/kg で、送り出す圧力に比例します。`]],
        ...(dp / 1.7 >= 2 && dp / 1.7 <= 30 ? { set: { cyc: 0, pc: Math.round((dp / 1.7) * 2) / 2 } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const pc = r.step(4, 25, 0.5), Tt = r.step(800, 1200, 10), wp = (1.7 * pc * 1e6 * VS) / 0.7, wt = 8050 * Tt * 0.6 * (1 - Math.pow(20, -0.27)), f = wp / wt;
        return {
          q: [`A gas-generator engine at $${n(pc, 1)}$ MPa needs $${n(wp / 1000, 1)}$ kJ of pump work per kilogram of propellant. Its turbine gas ($c_p = 8050$ J/kg K, $T_t = ${Tt}$ K, efficiency 0.6, pressure ratio 20, exponent 0.27) is then dumped. What share of the propellant goes through the turbine? In percent, two decimals.`, `$${n(pc, 1)}$ MPa のガス発生器エンジンは、推進剤 1 kg あたり $${n(wp / 1000, 1)}$ kJ のポンプ仕事を必要とします。そのタービンガス（$c_p = 8050$ J/kg K、$T_t = ${Tt}$ K、効率 0.6、圧力比 20、指数 0.27）はそのあと捨てられます。タービンを通る推進剤の割合はいくらですか。% で、小数第 2 位まで答えてください。`],
          a: { type: 'num', v: 100 * f, tol: 0.006, unit: ['%', '%'] },
          hint: ['Each kilogram of turbine gas gives $c_pT_t\\eta_t(1 - 20^{-0.27})$.', 'タービンガス 1 kg は $c_pT_t\\eta_t(1 - 20^{-0.27})$ を出します。'],
          sol: [[`$w_t = 8050 \\times ${Tt} \\times 0.6 \\times (1 - 20^{-0.27}) = ${n(wt / 1e6, 3)}$ MJ/kg.`, `$w_t = 8050 \\times ${Tt} \\times 0.6 \\times (1 - 20^{-0.27}) = ${n(wt / 1e6, 3)}$ MJ/kg です。`], [`$f = w_p/w_t = ${n(wp / 1000, 1)}/${n(wt / 1000, 0)} = ${n(100 * f, 2)}$%. That propellant leaves without passing through the main nozzle.`, `$f = w_p/w_t = ${n(wp / 1000, 1)}/${n(wt / 1000, 0)} = ${n(100 * f, 2)}$% です。この推進剤は主ノズルを通らずに出ていきます。`]],
          set: { cyc: 0, pc, Tt },
        };
      }
      const f = r.step(1, 8, 0.5) / 100, Ic = r.step(400, 440, 1), Id = r.step(200, 300, 5), I = (1 - f) * Ic + f * Id;
      return {
        q: [`A gas-generator engine dumps $${n(100 * f, 1)}$% of its propellant at $${Id}$ s while the main chamber delivers $${Ic}$ s. What is the engine's overall specific impulse? One decimal.`, `ガス発生器エンジンが推進剤の $${n(100 * f, 1)}$% を $${Id}$ s で捨て、主燃焼室は $${Ic}$ s を出します。エンジン全体の比推力はいくらですか。小数第 1 位まで答えてください。`],
        a: { type: 'num', v: I, tol: 0.06, unit: ['s', 's'] },
        hint: ['Average the two exhaust speeds by mass flow.', '二つの排気速度を、質量流量で重みづけして平均します。'],
        sol: [[`$I_{sp} = (1 - f)I_{sp,c} + fI_{sp,d} = ${n(1 - f, 3)} \\times ${Ic} + ${n(f, 3)} \\times ${Id}$.`, `$I_{sp} = (1 - f)I_{sp,c} + fI_{sp,d} = ${n(1 - f, 3)} \\times ${Ic} + ${n(f, 3)} \\times ${Id}$ です。`], [`$= ${n(I, 1)}$ s, a loss of ${n(Ic - I, 1)} s against a closed cycle at the same chamber pressure.`, `$= ${n(I, 1)}$ s で、同じ燃焼室圧力の閉じたサイクルより ${n(Ic - I, 1)} s 小さくなります。`]],
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const pc = r.step(10, 30, 1), PRt = r.step(1.2, 2.2, 0.1), Tt = r.step(800, 1200, 50);
        const wt = 0.214 * 8050 * Tt * 0.8 * (1 - Math.pow(PRt, -0.27)), wp = (1.19 * pc * 1e6 * PRt * VS) / 0.7, yes = wt >= wp;
        return {
          q: [`A staged-combustion engine at $${pc}$ MPa sends 21.4% of its flow through a turbine at $${Tt}$ K ($c_p = 8050$ J/kg K, efficiency 0.8, exponent 0.27) with pressure ratio $${n(PRt, 1)}$. The pumps must deliver $1.19\\,p_c$ times that ratio, at 0.002769 m³/kg and 70% efficiency. Does the turbine supply enough power?`, `$${pc}$ MPa の二段燃焼エンジンが、流量の 21.4% を $${Tt}$ K のタービン（$c_p = 8050$ J/kg K、効率 0.8、指数 0.27）に圧力比 $${n(PRt, 1)}$ で通します。ポンプはその比の $1.19\\,p_c$ 倍の圧力を、0.002769 m³/kg、効率 70% で送り出さなければなりません。タービンの動力は足りますか。`],
          a: { type: 'choice', fixed: true, opts: [['Yes, the turbine covers the pumps', 'はい、タービンがポンプをまかなえます'], ['No, the pumps need more than the turbine gives', 'いいえ、ポンプはタービンが出すより多くを必要とします']], v: yes ? 0 : 1 },
          hint: ['Compare $0.214\\,c_pT_t\\eta_t(1 - \\Pi^{-0.27})$ with $1.19\\,p_c\\Pi v/\\eta_p$, both per kilogram of propellant.', '推進剤 1 kg あたりで、$0.214\\,c_pT_t\\eta_t(1 - \\Pi^{-0.27})$ と $1.19\\,p_c\\Pi v/\\eta_p$ を比べます。'],
          sol: [[`Turbine: $0.214 \\times 8050 \\times ${Tt} \\times 0.8 \\times (1 - ${n(PRt, 1)}^{-0.27}) = ${n(wt / 1000, 1)}$ kJ/kg.`, `タービン：$0.214 \\times 8050 \\times ${Tt} \\times 0.8 \\times (1 - ${n(PRt, 1)}^{-0.27}) = ${n(wt / 1000, 1)}$ kJ/kg です。`], [`Pumps: $1.19 \\times ${pc} \\times 10^6 \\times ${n(PRt, 1)} \\times 0.002769/0.7 = ${n(wp / 1000, 1)}$ kJ/kg.`, `ポンプ：$1.19 \\times ${pc} \\times 10^6 \\times ${n(PRt, 1)} \\times 0.002769/0.7 = ${n(wp / 1000, 1)}$ kJ/kg です。`], (yes ? ['The turbine gives more than the pumps need, so this pressure ratio is enough; a slightly lower one would balance exactly.', 'タービンの出力がポンプの必要量を上回るので、この圧力比で足ります。少し低い圧力比でちょうどつり合います。'] : ['The pumps need more than the turbine gives. Raising the ratio raises the pump work too, which is how a closed cycle runs out of pressure.', 'ポンプの必要量がタービンの出力を上回ります。圧力比を上げるとポンプの仕事も増えるので、閉じたサイクルはこうして圧力の上限に達します。'])],
          set: { cyc: 1, pc, Tt },
        };
      }
      const Ic = r.step(410, 435, 1), Id = r.step(220, 280, 5), alpha = r.step(0.2, 0.35, 0.01) / 100, loss = r.step(3, 10, 1), pc = loss / (alpha * (Ic - Id));
      return {
        q: [`In a gas-generator engine the dumped share is $f = ${n(alpha * 100, 2)}\\%$ per MPa of chamber pressure. The chamber gives $${Ic}$ s and the dump $${Id}$ s. At what chamber pressure does the dump cost $${loss}$ s? In MPa, one decimal.`, `あるガス発生器エンジンでは、捨てる割合が燃焼室圧力 1 MPa あたり $f = ${n(alpha * 100, 2)}\\%$ です。燃焼室は $${Ic}$ s、捨てる流れは $${Id}$ s を出します。捨てることによる損失が $${loss}$ s になる燃焼室圧力はいくらですか。MPa で、小数第 1 位まで答えてください。`],
        a: { type: 'num', v: pc, tol: 0.06, unit: ['MPa', 'MPa'] },
        hint: ['The loss is $f(I_{sp,c} - I_{sp,d})$ with $f$ proportional to $p_c$.', '損失は $f(I_{sp,c} - I_{sp,d})$ で、$f$ は $p_c$ に比例します。'],
        sol: [[`Loss $= \\alpha p_c(I_{sp,c} - I_{sp,d}) = ${n(alpha, 4)} \\times ${Ic - Id}\\,p_c = ${n(alpha * (Ic - Id), 4)}\\,p_c$ s.`, `損失 $= \\alpha p_c(I_{sp,c} - I_{sp,d}) = ${n(alpha, 4)} \\times ${Ic - Id}\\,p_c = ${n(alpha * (Ic - Id), 4)}\\,p_c$ s です。`], [`Setting it equal to $${loss}$ gives $p_c = ${n(pc, 1)}$ MPa. The penalty grows in step with the pressure, which keeps gas-generator engines at moderate pressures.`, `これを $${loss}$ と置くと $p_c = ${n(pc, 1)}$ MPa です。損失は圧力に比例して増えるので、ガス発生器エンジンはほどほどの圧力にとどまります。`]],
        ...(pc >= 2 && pc <= 30 ? { set: { cyc: 0, pc: Math.round(pc * 2) / 2 } } : {}),
      };
    },
  ];
})();
