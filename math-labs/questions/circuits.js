'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const PI = Math.PI, TAU = 2 * PI;
  const RV = [10, 22, 33, 47, 68, 100, 150, 220, 330, 470, 680, 1000];
  // the bridge by Cramer's rule on the two node equations
  function bridge(V, R1, R2, R3, R4, R5) {
    const a = 1 / R1 + 1 / R3 + 1 / R5, b = -1 / R5, d = 1 / R2 + 1 / R4 + 1 / R5, e = V / R1, f = V / R2, det = a * d - b * b;
    const vB = (e * d - b * f) / det, vC = (a * f - b * e) / det;
    return { vB, vC, I5: (vB - vC) / R5, a, b, d, e, f };
  }

  /* ---------------- ckt-kirchhoff ---------------- */
  Q['ckt-kirchhoff'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [R1, R2] = r.sample(RV, 2), Rp = (R1 * R2) / (R1 + R2);
        return {
          q: [`What is the resistance of $${R1}\\,\\Omega$ and $${R2}\\,\\Omega$ in parallel? In $\\Omega$, one decimal.`, `$${R1}\\,\\Omega$ と $${R2}\\,\\Omega$ を並列にした抵抗はいくらですか。$\\Omega$ で小数第 1 位まで答えてください。`],
          a: { type: 'num', v: Rp, tol: 0.06, unit: ['Ω', 'Ω'] },
          hint: ['Conductances add in parallel: $1/R = 1/R_1 + 1/R_2$.', '並列ではコンダクタンスが足し合わされます。$1/R = 1/R_1 + 1/R_2$ です。'],
          sol: [[`$R = R_1R_2/(R_1+R_2) = ${R1 * R2}/${R1 + R2}$.`, `$R = R_1R_2/(R_1+R_2) = ${R1 * R2}/${R1 + R2}$ です。`], [`$R = ${n(Rp, 2)}\\,\\Omega$, smaller than either alone.`, `$R = ${n(Rp, 2)}\\,\\Omega$ で、どちらか一方より小さくなります。`]],
        };
      }
      if (form === 1) {
        const I1 = r.int(5, 40), I2 = r.int(2, 30), I3 = r.int(1, Math.max(1, I1 + I2 - 1));
        return {
          q: [`Currents of $${I1}$ mA and $${I2}$ mA flow into a node, and $${I3}$ mA flows out along a third wire. What current flows out along the fourth and last wire? In mA.`, `ある節点に $${I1}$ mA と $${I2}$ mA が流れ込み、3 本目の導線から $${I3}$ mA が流れ出ています。最後の 4 本目の導線から流れ出る電流はいくらですか。mA で答えてください。`],
          a: { type: 'num', v: I1 + I2 - I3, tol: 0.001, unit: ['mA', 'mA'] },
          hint: ["Kirchhoff's current law: what flows in flows out.", 'キルヒホッフの電流則です。流れ込んだ分だけ流れ出ます。'],
          sol: [[`$${I1} + ${I2} = ${I3} + I_4$.`, `$${I1} + ${I2} = ${I3} + I_4$ です。`], [`$I_4 = ${I1 + I2 - I3}$ mA: charge cannot accumulate at a junction.`, `$I_4 = ${I1 + I2 - I3}$ mA です。接続点に電荷はたまりません。`]],
        };
      }
      const R = r.pick(RV), Vd = r.step(0.5, 9, 0.5), I = (Vd / R) * 1000;
      return {
        q: [`The voltage across a $${R}\\,\\Omega$ resistor is $${n(Vd, 1)}$ V. What current flows through it? In mA, two decimals.`, `$${R}\\,\\Omega$ の抵抗の両端の電圧が $${n(Vd, 1)}$ V です。流れる電流はいくらですか。mA で小数第 2 位まで答えてください。`],
        a: { type: 'num', v: I, tol: 0.006, unit: ['mA', 'mA'] },
        hint: ["Ohm's law, $I = V/R$.", 'オームの法則 $I = V/R$ です。'],
        sol: [[`$I = ${n(Vd, 1)}/${R}$ A.`, `$I = ${n(Vd, 1)}/${R}$ A です。`], [`$I = ${n(I, 3)}$ mA.`, `$I = ${n(I, 3)}$ mA です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 1), R1 = r.pick([100, 150, 220, 330]), R2 = r.pick([100, 220, 330, 470]), R3 = r.pick([220, 330, 470, 680]), V = r.step(3, 12, 0.5);
      if (form === 0) {
        const R4 = (R2 * R3) / R1;
        return {
          q: [`A Wheatstone bridge has $R_1 = ${R1}$, $R_2 = ${R2}$ and $R_3 = ${R3}\\,\\Omega$. What value of $R_4$ balances it, so that no current crosses the bridge? In $\\Omega$.`, `ホイートストンブリッジで $R_1 = ${R1}$、$R_2 = ${R2}$、$R_3 = ${R3}\\,\\Omega$ です。橋を電流が流れないように平衡させる $R_4$ はいくらですか。$\\Omega$ で答えてください。`],
          a: { type: 'num', v: R4, rel: 0.002, unit: ['Ω', 'Ω'] },
          hint: ['Balance means $V_B = V_C$, i.e. $R_1/R_3 = R_2/R_4$.', '平衡とは $V_B = V_C$ のこと、つまり $R_1/R_3 = R_2/R_4$ です。'],
          sol: [[`$R_4 = R_2R_3/R_1 = ${R2} \\times ${R3}/${R1}$.`, `$R_4 = R_2R_3/R_1 = ${R2} \\times ${R3}/${R1}$ です。`], [`$R_4 = ${n(R4, 2)}\\,\\Omega$, whatever the battery voltage and the bridge resistor.`, `$R_4 = ${n(R4, 2)}\\,\\Omega$ で、電池の電圧にも橋の抵抗にもよりません。`]],
          set: R4 >= 10 && R4 <= 1000 ? { R1, R2, R3, R4: Math.round(R4), V } : { R1, R2, R3, V },
        };
      }
      const vB = (V * R3) / (R1 + R3);
      return {
        q: [`With the bridge resistor removed, $R_1 = ${R1}\\,\\Omega$ and $R_3 = ${R3}\\,\\Omega$ form a divider across a $${n(V, 1)}$ V battery. What is $V_B$? In V, three decimals.`, `橋の抵抗を取り除くと、$R_1 = ${R1}\\,\\Omega$ と $R_3 = ${R3}\\,\\Omega$ は $${n(V, 1)}$ V の電池にかかる分圧器になります。$V_B$ はいくらですか。V で小数第 3 位まで答えてください。`],
        a: { type: 'num', v: vB, tol: 0.0006, unit: ['V', 'V'] },
        hint: ['The same current flows through both; the voltage divides in proportion to resistance.', '両方に同じ電流が流れ、電圧は抵抗に比例して分かれます。'],
        sol: [[`$I = ${n(V, 1)}/(${R1} + ${R3}) = ${n((V / (R1 + R3)) * 1000, 4)}$ mA.`, `$I = ${n(V, 1)}/(${R1} + ${R3}) = ${n((V / (R1 + R3)) * 1000, 4)}$ mA です。`], [`$V_B = I R_3 = ${n(V, 1)} \\times ${R3}/${R1 + R3} = ${n(vB, 4)}$ V.`, `$V_B = I R_3 = ${n(V, 1)} \\times ${R3}/${R1 + R3} = ${n(vB, 4)}$ V です。`]],
        set: { R1, R3, V },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const R1 = r.pick([100, 150, 220]), R2 = r.pick([220, 330]), R3 = r.pick([330, 470]), R4 = r.pick([100, 220, 680, 820, 1000]), R5 = r.pick([100, 150, 220]), V = r.step(5, 12, 1), B = bridge(V, R1, R2, R3, R4, R5);
        return {
          q: [`Solve the bridge with $V_A = ${V}$ V, $R_1 = ${R1}$, $R_2 = ${R2}$, $R_3 = ${R3}$, $R_4 = ${R4}$ and $R_5 = ${R5}\\,\\Omega$: what is the current $I_5$ from $B$ to $C$? In mA, three decimals (negative if it flows from $C$ to $B$).`, `$V_A = ${V}$ V、$R_1 = ${R1}$、$R_2 = ${R2}$、$R_3 = ${R3}$、$R_4 = ${R4}$、$R_5 = ${R5}\\,\\Omega$ のブリッジを解いてください。$B$ から $C$ への電流 $I_5$ はいくらですか。mA で小数第 3 位まで答えてください（$C$ から $B$ に流れるなら負）。`],
          a: { type: 'num', v: B.I5 * 1000, tol: 0.0012, unit: ['mA', 'mA'] },
          hint: ['Write the current law at $B$ and at $C$: two linear equations in $V_B$, $V_C$.', '$B$ と $C$ で電流則を書きます。$V_B$、$V_C$ についての 2 本の一次方程式です。'],
          sol: [[`In mS: $${n(1000 * B.a, 4)}V_B ${n(1000 * B.b, 4)}V_C = ${n(1000 * B.e, 4)}$ and $${n(1000 * B.b, 4)}V_B + ${n(1000 * B.d, 4)}V_C = ${n(1000 * B.f, 4)}$.`, `mS 単位で $${n(1000 * B.a, 4)}V_B ${n(1000 * B.b, 4)}V_C = ${n(1000 * B.e, 4)}$、$${n(1000 * B.b, 4)}V_B + ${n(1000 * B.d, 4)}V_C = ${n(1000 * B.f, 4)}$ です。`], [`So $V_B = ${n(B.vB, 4)}$ V and $V_C = ${n(B.vC, 4)}$ V.`, `したがって $V_B = ${n(B.vB, 4)}$ V、$V_C = ${n(B.vC, 4)}$ V です。`], [`$I_5 = (V_B - V_C)/R_5 = ${n(B.I5 * 1000, 4)}$ mA.`, `$I_5 = (V_B - V_C)/R_5 = ${n(B.I5 * 1000, 4)}$ mA です。`]],
          set: { V, R1, R2, R3, R4, R5 },
        };
      }
      return {
        q: ['A balanced bridge has its battery voltage doubled. What happens?', '平衡したブリッジの電池の電圧を 2 倍にします。どうなりますか。'],
        a: { type: 'choice', v: 0, opts: [['It stays balanced: every node voltage doubles, so $V_B = V_C$ still', '平衡したままです。どの節点電圧も 2 倍になるので、$V_B = V_C$ のままです'], ['It becomes unbalanced in proportion to the voltage', '電圧に比例して平衡がくずれます'], ['The bridge current doubles from zero to a finite value', '橋の電流が 0 から有限の値へ 2 倍になります']] },
        hint: ['The equations are linear in the source.', '方程式は電源について線形です。'],
        sol: [['Scaling $V_A$ scales the right-hand side and hence every solution.', '$V_A$ を何倍かすると右辺が同じ倍率になり、したがってすべての解も同じ倍率になります。'], ['Equal voltages stay equal, so the balance $R_1/R_3 = R_2/R_4$ involves resistances only.', '等しい電圧は等しいままなので、平衡条件 $R_1/R_3 = R_2/R_4$ には抵抗しか現れません。']],
        set: { R1: 100, R2: 220, R3: 330, R4: 726, V: 12 },
      };
    },
  ];

  /* ---------------- ckt-transients ---------------- */
  Q['ckt-transients'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const R = r.step(100, 10000, 100), C = r.int(1, 1000), tau = R * C * 1e-3;
        return {
          q: [`What is the time constant of $R = ${R}\\,\\Omega$ with $C = ${C}\\,\\mu\\mathrm F$? In ms.`, `$R = ${R}\\,\\Omega$ と $C = ${C}\\,\\mu\\mathrm F$ の時定数はいくらですか。ms で答えてください。`],
          a: { type: 'num', v: tau, rel: 0.002, unit: ['ms', 'ms'] },
          hint: ['$\\tau = RC$; ohms times farads is seconds.', '$\\tau = RC$ です。オーム掛けるファラドは秒です。'],
          sol: [[`$\\tau = ${R} \\times ${C}\\times10^{-6}$ s.`, `$\\tau = ${R} \\times ${C}\\times10^{-6}$ s です。`], [`$\\tau = ${n(tau, 3)}$ ms.`, `$\\tau = ${n(tau, 3)}$ ms です。`]],
          set: { mode: 0, R, C },
        };
      }
      const R = r.step(100, 10000, 100), Lh = r.step(10, 1000, 10), tau = (Lh / R) * 1000;
      return {
        q: [`What is the time constant of a $${Lh}$ mH coil in series with $${R}\\,\\Omega$? In µs.`, `$${Lh}$ mH のコイルと $${R}\\,\\Omega$ を直列にしたときの時定数はいくらですか。µs で答えてください。`],
        a: { type: 'num', v: tau, rel: 0.002, unit: ['µs', 'µs'] },
        hint: ['$\\tau = L/R$.', '$\\tau = L/R$ です。'],
        sol: [[`$\\tau = ${Lh}\\times10^{-3}/${R}$ s.`, `$\\tau = ${Lh}\\times10^{-3}/${R}$ s です。`], [`$\\tau = ${n(tau, 3)}\\,\\mu\\mathrm s$.`, `$\\tau = ${n(tau, 3)}\\,\\mu\\mathrm s$ です。`]],
        set: { mode: 2, R, Lh },
      };
    },
    (r) => {
      const form = r.int(0, 1), V = r.step(2, 12, 0.5);
      if (form === 0) {
        const s = r.step(0.2, 4, 0.1), v = V * (1 - Math.exp(-s));
        return {
          q: [`A capacitor charges from a $${n(V, 1)}$ V battery through a resistor. What is its voltage at $t = ${n(s, 1)}\\,\\tau$? In V, three decimals.`, `コンデンサーが抵抗を通して $${n(V, 1)}$ V の電池から充電されます。$t = ${n(s, 1)}\\,\\tau$ での電圧はいくらですか。V で小数第 3 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.0006, unit: ['V', 'V'] },
          hint: ['$v_C = V(1 - e^{-t/\\tau})$.', '$v_C = V(1 - e^{-t/\\tau})$ です。'],
          sol: [[`$e^{-${n(s, 1)}} = ${n(Math.exp(-s), 5)}$.`, `$e^{-${n(s, 1)}} = ${n(Math.exp(-s), 5)}$ です。`], [`$v_C = ${n(V, 1)} \\times ${n(1 - Math.exp(-s), 5)} = ${n(v, 4)}$ V.`, `$v_C = ${n(V, 1)} \\times ${n(1 - Math.exp(-s), 5)} = ${n(v, 4)}$ V です。`]],
          set: { mode: 0, V, t: s },
        };
      }
      const f = r.pick([0.5, 0.75, 0.9, 0.95, 0.99]), s = -Math.log(1 - f);
      return {
        q: [`How many time constants does a charging capacitor take to reach $${Math.round(f * 100)}\\%$ of its final voltage? Three decimals.`, `充電中のコンデンサーが最終電圧の $${Math.round(f * 100)}\\%$ に達するのに、時定数の何倍かかりますか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: s, tol: 0.0006 },
        hint: ['Solve $1 - e^{-t/\\tau} = f$.', '$1 - e^{-t/\\tau} = f$ を解きます。'],
        sol: [[`$e^{-t/\\tau} = ${n(1 - f, 2)}$, so $t/\\tau = -\\ln ${n(1 - f, 2)}$.`, `$e^{-t/\\tau} = ${n(1 - f, 2)}$ なので $t/\\tau = -\\ln ${n(1 - f, 2)}$ です。`], [`$t = ${n(s, 4)}\\,\\tau$.`, `$t = ${n(s, 4)}\\,\\tau$ です。`]],
        set: { mode: 0, t: Math.round(s * 100) / 100 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const V = r.step(2, 12, 1), tau = r.pick([0.5, 1, 2, 3, 4]);
        return {
          q: [`A capacitor starts uncharged and is charged from a $${V}$ V battery through a resistor, with $\\tau = ${n(tau, 1)}$ s. Write $v_C(t)$, with $t$ in seconds.`, `充電されていないコンデンサーを、$\\tau = ${n(tau, 1)}$ s で抵抗を通して $${V}$ V の電池から充電します。$t$ を秒として $v_C(t)$ を書いてください。`],
          a: { type: 'expr', v: `${V}*(1-exp(-t/${tau}))`, vars: ['t'], dom: { t: [0.1, 6] }, lhs: ['$v_C(t) =$', '$v_C(t) =$'] },
          hint: ['Solve $\\tau\\,dv/dt + v = V$ with $v(0) = 0$.', '$v(0) = 0$ のもとで $\\tau\\,dv/dt + v = V$ を解きます。'],
          sol: [['The general solution is $V + Ae^{-t/\\tau}$, and $v(0) = 0$ gives $A = -V$.', '一般解は $V + Ae^{-t/\\tau}$ で、$v(0) = 0$ から $A = -V$ です。'], [`$v_C(t) = ${V}(1 - e^{-t/${n(tau, 1)}})$ V.`, `$v_C(t) = ${V}(1 - e^{-t/${n(tau, 1)}})$ V です。`]],
          set: { mode: 0, V },
        };
      }
      if (form === 1) {
        const C = r.int(10, 1000), V = r.step(2, 12, 0.5), E = 0.5 * C * 1e-6 * V * V * 1000;
        return {
          q: [`A $${C}\\,\\mu\\mathrm F$ capacitor is charged fully from a $${n(V, 1)}$ V battery through a resistor. How much energy is turned into heat in the resistor? In mJ, three significant figures.`, `$${C}\\,\\mu\\mathrm F$ のコンデンサーを、抵抗を通して $${n(V, 1)}$ V の電池から完全に充電します。抵抗で熱になるエネルギーはいくらですか。mJ で有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: E, rel: 0.004, unit: ['mJ', 'mJ'] },
          hint: ['The battery delivers $CV^2$; the capacitor keeps $\\tfrac12CV^2$.', '電池は $CV^2$ を供給し、コンデンサーは $\\tfrac12CV^2$ を保持します。'],
          sol: [[`Heat $= CV^2 - \\tfrac12CV^2 = \\tfrac12CV^2$, whatever $R$ is.`, `熱 $= CV^2 - \\tfrac12CV^2 = \\tfrac12CV^2$ で、$R$ によりません。`], [`$\\tfrac12 \\times ${C}\\times10^{-6} \\times ${n(V, 1)}^2 = ${n(E, 4)}$ mJ.`, `$\\tfrac12 \\times ${C}\\times10^{-6} \\times ${n(V, 1)}^2 = ${n(E, 4)}$ mJ です。`]],
          set: { mode: 0, C, V },
        };
      }
      const R = r.step(500, 5000, 100), C = r.int(10, 500), th = R * C * 1e-6 * Math.LN2 * 1000;
      return {
        q: [`A $${C}\\,\\mu\\mathrm F$ capacitor discharges through $${R}\\,\\Omega$. How long does its voltage take to halve? In ms, two decimals.`, `$${C}\\,\\mu\\mathrm F$ のコンデンサーが $${R}\\,\\Omega$ を通して放電します。電圧が半分になるのにどれだけかかりますか。ms で小数第 2 位まで答えてください。`],
        a: { type: 'num', v: th, tol: 0.006, unit: ['ms', 'ms'] },
        hint: ['$e^{-t/\\tau} = \\tfrac12$.', '$e^{-t/\\tau} = \\tfrac12$ です。'],
        sol: [[`$\\tau = RC = ${n(R * C * 1e-3, 3)}$ ms.`, `$\\tau = RC = ${n(R * C * 1e-3, 3)}$ ms です。`], [`$t_{1/2} = \\tau\\ln2 = ${n(th, 3)}$ ms, the same from any starting voltage.`, `$t_{1/2} = \\tau\\ln2 = ${n(th, 3)}$ ms で、始めの電圧によらず同じです。`]],
        set: { mode: 1, R, C, t: 0.69 },
      };
    },
  ];

  /* ---------------- ckt-rlc-resonance ---------------- */
  Q['ckt-rlc-resonance'] = [
    (r) => {
      const form = r.int(0, 1), Lm = r.int(1, 100), C = r.step(0.1, 10, 0.1);
      if (form === 0) {
        const f0 = 1 / (TAU * Math.sqrt(Lm * 1e-3 * C * 1e-6));
        return {
          q: [`What is the resonant frequency of $L = ${Lm}$ mH with $C = ${n(C, 1)}\\,\\mu\\mathrm F$? In Hz.`, `$L = ${Lm}$ mH と $C = ${n(C, 1)}\\,\\mu\\mathrm F$ の共振周波数はいくらですか。Hz で答えてください。`],
          a: { type: 'num', v: f0, rel: 0.003, unit: ['Hz', 'Hz'] },
          hint: ['$f_0 = 1/(2\\pi\\sqrt{LC})$.', '$f_0 = 1/(2\\pi\\sqrt{LC})$ です。'],
          sol: [[`$LC = ${n(Lm * C * 1e-9, 4)}\\ \\mathrm{s^2}$.`, `$LC = ${n(Lm * C * 1e-9, 4)}\\ \\mathrm{s^2}$ です。`], [`$f_0 = ${n(f0, 4)}$ Hz.`, `$f_0 = ${n(f0, 4)}$ Hz です。`]],
          set: { Lh: Lm, C, u: 1 },
        };
      }
      const f = r.step(50, 2000, 50), XL = TAU * f * Lm * 1e-3;
      return {
        q: [`What is the reactance of a $${Lm}$ mH inductor at $${f}$ Hz? In $\\Omega$, two decimals.`, `$${Lm}$ mH のインダクターの $${f}$ Hz でのリアクタンスはいくらですか。$\\Omega$ で小数第 2 位まで答えてください。`],
        a: { type: 'num', v: XL, tol: 0.006, unit: ['Ω', 'Ω'] },
        hint: ['$X_L = \\omega L = 2\\pi fL$.', '$X_L = \\omega L = 2\\pi fL$ です。'],
        sol: [[`$X_L = 2\\pi \\times ${f} \\times ${Lm}\\times10^{-3}$.`, `$X_L = 2\\pi \\times ${f} \\times ${Lm}\\times10^{-3}$ です。`], [`$X_L = ${n(XL, 3)}\\,\\Omega$; it grows with frequency, while a capacitor's reactance falls.`, `$X_L = ${n(XL, 3)}\\,\\Omega$ です。周波数とともに大きくなり、コンデンサーのリアクタンスは小さくなります。`]],
      };
    },
    (r) => {
      const form = r.int(0, 1), R = r.int(5, 100), Lm = r.int(5, 100), C = r.step(0.5, 10, 0.5), Qf = Math.sqrt((Lm * 1e-3) / (C * 1e-6)) / R, f0 = 1 / (TAU * Math.sqrt(Lm * 1e-3 * C * 1e-6));
      if (form === 0) return {
        q: [`A series circuit has $R = ${R}\\,\\Omega$, $L = ${Lm}$ mH and $C = ${n(C, 1)}\\,\\mu\\mathrm F$. What is its quality factor $Q$? Two decimals.`, `直列回路が $R = ${R}\\,\\Omega$、$L = ${Lm}$ mH、$C = ${n(C, 1)}\\,\\mu\\mathrm F$ からなります。Q 値 $Q$ はいくらですか。小数第 2 位まで答えてください。`],
        a: { type: 'num', v: Qf, tol: 0.006 },
        hint: ['$Q = \\tfrac1R\\sqrt{L/C}$.', '$Q = \\tfrac1R\\sqrt{L/C}$ です。'],
        sol: [[`$\\sqrt{L/C} = ${n(Math.sqrt((Lm * 1e-3) / (C * 1e-6)), 4)}\\,\\Omega$, the characteristic impedance.`, `$\\sqrt{L/C} = ${n(Math.sqrt((Lm * 1e-3) / (C * 1e-6)), 4)}\\,\\Omega$ で、これは特性インピーダンスです。`], [`$Q = ${n(Qf, 4)}$; the half-power bandwidth is $f_0/Q = ${n(f0 / Qf, 2)}$ Hz.`, `$Q = ${n(Qf, 4)}$ で、半値幅は $f_0/Q = ${n(f0 / Qf, 2)}$ Hz です。`]],
        set: { R, Lh: Lm, C, u: 1 },
      };
      const u = r.pick([0.5, 0.8, 0.9, 1.1, 1.25, 2]), I0 = 10 / R, I = 10 / Math.sqrt(R * R + (R * Qf * (u - 1 / u)) ** 2);
      return {
        q: [`A $10$ V source drives $R = ${R}\\,\\Omega$, $L = ${Lm}$ mH, $C = ${n(C, 1)}\\,\\mu\\mathrm F$ in series at $f = ${n(u, 2)}\\,f_0$. What is the current amplitude? In mA, three significant figures.`, `$10$ V の電源が、直列の $R = ${R}\\,\\Omega$、$L = ${Lm}$ mH、$C = ${n(C, 1)}\\,\\mu\\mathrm F$ を $f = ${n(u, 2)}\\,f_0$ で駆動します。電流の振幅はいくらですか。mA で有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: I * 1000, rel: 0.004, unit: ['mA', 'mA'] },
        hint: ['At $f = uf_0$ the net reactance is $X = R\\,Q\\,(u - 1/u)$.', '$f = uf_0$ では正味のリアクタンスは $X = R\\,Q\\,(u - 1/u)$ です。'],
        sol: [[`$Q = ${n(Qf, 4)}$, so $X = ${n(R * Qf * (u - 1 / u), 3)}\\,\\Omega$ and $|Z| = \\sqrt{R^2 + X^2} = ${n(10 / I, 3)}\\,\\Omega$.`, `$Q = ${n(Qf, 4)}$ なので $X = ${n(R * Qf * (u - 1 / u), 3)}\\,\\Omega$、$|Z| = \\sqrt{R^2 + X^2} = ${n(10 / I, 3)}\\,\\Omega$ です。`], [`$I = 10/|Z| = ${n(I * 1000, 4)}$ mA, against $${n(I0 * 1000, 4)}$ mA at resonance.`, `$I = 10/|Z| = ${n(I * 1000, 4)}$ mA で、共振では $${n(I0 * 1000, 4)}$ mA です。`]],
        set: { R, Lh: Lm, C, u },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const Lm = r.int(5, 100), f0 = r.step(200, 2000, 50), C = 1 / ((TAU * f0) ** 2 * Lm * 1e-3) * 1e6;
        return {
          q: [`What capacitance tunes a $${Lm}$ mH coil to resonate at $${f0}$ Hz? In µF, three significant figures.`, `$${Lm}$ mH のコイルを $${f0}$ Hz で共振させる静電容量はいくらですか。µF で有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: C, rel: 0.004, unit: ['µF', 'µF'] },
          hint: ['Invert $\\omega_0^2 = 1/LC$.', '$\\omega_0^2 = 1/LC$ を逆に解きます。'],
          sol: [[`$\\omega_0 = 2\\pi \\times ${f0} = ${n(TAU * f0, 2)}$ rad/s.`, `$\\omega_0 = 2\\pi \\times ${f0} = ${n(TAU * f0, 2)}$ rad/s です。`], [`$C = 1/(\\omega_0^2L) = ${n(C, 4)}\\,\\mu\\mathrm F$: tuning a radio turns a variable capacitor.`, `$C = 1/(\\omega_0^2L) = ${n(C, 4)}\\,\\mu\\mathrm F$ です。ラジオの同調では可変コンデンサーを回します。`]],
          set: C >= 0.1 && C <= 10 ? { Lh: Lm, C: Math.round(C * 10) / 10, u: 1 } : { Lh: Lm, u: 1 },
        };
      }
      if (form === 1) {
        const Qf = r.step(2, 20, 0.5), u = r.pick([0.8, 0.9, 0.95, 1.05, 1.1, 1.25]), ph = (Math.atan(Qf * (u - 1 / u)) * 180) / PI;
        return {
          q: [`A series RLC circuit with $Q = ${n(Qf, 1)}$ is driven at $f = ${n(u, 2)}\\,f_0$. By what angle does the voltage lead the current? In degrees, one decimal (negative if it lags).`, `$Q = ${n(Qf, 1)}$ の直列 RLC 回路を $f = ${n(u, 2)}\\,f_0$ で駆動します。電圧は電流より何度進んでいますか。度で小数第 1 位まで答えてください（遅れるなら負）。`],
          a: { type: 'num', v: ph, tol: 0.06, unit: ['°', '°'] },
          hint: ['$\\tan\\varphi = X/R = Q(u - 1/u)$ with $u = f/f_0$.', '$u = f/f_0$ として $\\tan\\varphi = X/R = Q(u - 1/u)$ です。'],
          sol: [[`$u - 1/u = ${n(u - 1 / u, 5)}$, so $\\tan\\varphi = ${n(Qf * (u - 1 / u), 4)}$.`, `$u - 1/u = ${n(u - 1 / u, 5)}$ なので $\\tan\\varphi = ${n(Qf * (u - 1 / u), 4)}$ です。`], [`$\\varphi = ${n(ph, 2)}^\\circ$: ${u > 1 ? 'above resonance the coil dominates and the circuit is inductive' : 'below resonance the capacitor dominates and the circuit is capacitive'}.`, `$\\varphi = ${n(ph, 2)}^\\circ$ です。${u > 1 ? '共振より上ではコイルが勝ち、回路は誘導性です' : '共振より下ではコンデンサーが勝ち、回路は容量性です'}。`]],
          set: { u },
        };
      }
      const R = r.int(5, 50), Lm = r.int(10, 100), C = r.step(0.5, 5, 0.5), Qf = Math.sqrt((Lm * 1e-3) / (C * 1e-6)) / R, VL = 10 * Qf;
      return {
        q: [`At resonance, what voltage amplitude appears across the inductor when a $10$ V source drives $R = ${R}\\,\\Omega$, $L = ${Lm}$ mH and $C = ${n(C, 1)}\\,\\mu\\mathrm F$ in series? In V, one decimal.`, `共振で、$10$ V の電源が直列の $R = ${R}\\,\\Omega$、$L = ${Lm}$ mH、$C = ${n(C, 1)}\\,\\mu\\mathrm F$ を駆動するとき、インダクターにかかる電圧の振幅はいくらですか。V で小数第 1 位まで答えてください。`],
        a: { type: 'num', v: VL, tol: 0.06, unit: ['V', 'V'] },
        hint: ['At resonance $I = V/R$ and $V_L = I\\omega_0L$.', '共振では $I = V/R$、$V_L = I\\omega_0L$ です。'],
        sol: [[`$V_L = \\tfrac VR\\,\\omega_0L = V\\,Q$ with $Q = ${n(Qf, 4)}$.`, `$Q = ${n(Qf, 4)}$ として $V_L = \\tfrac VR\\,\\omega_0L = V\\,Q$ です。`], [`$V_L = ${n(VL, 2)}$ V, equal and opposite to $V_C$: the reactive voltages cancel in the loop.`, `$V_L = ${n(VL, 2)}$ V で、$V_C$ と大きさ等しく逆向きです。リアクタンスの電圧はループの中で打ち消し合います。`]],
        set: { R, Lh: Lm, C, u: 1 },
      };
    },
  ];
})();
