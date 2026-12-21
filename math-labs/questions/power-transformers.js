'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI, DEG = PI / 180, S3 = Math.sqrt(3), KV = [11, 33, 66, 132, 220, 330, 500], PF = 0.95, RKM = 0.035;
  const PH = ['A', 'B', 'C'];

  /* ---------------- pt-three-limb ---------------- */
  Q['pt-three-limb'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.int(-60, 60), b = r.int(-60, 60), c = -(a + b);
        return {
          q: [`At one instant the A and B limbs of a three-limb core carry $${a}$ mWb and $${b}$ mWb (upwards positive). What does the C limb carry? In mWb.`, `ある瞬間に、3 脚鉄心の A と B の脚の磁束が $${a}$ mWb と $${b}$ mWb です（上向きを正とします）。C の脚の磁束はいくらですか。mWb で答えてください。`],
          a: { type: 'num', v: c, tol: 0.01, unit: ['mWb', 'mWb'] },
          hint: ['The three limb fluxes add to zero.', '3 本の脚の磁束の和は 0 です。'],
          sol: [['$\\Phi_A + \\Phi_B + \\Phi_C = 0$ for a balanced three-phase supply.', '平衡した三相電源では $\\Phi_A + \\Phi_B + \\Phi_C = 0$ です。'], [`$\\Phi_C = -(${a} + ${b}) = ${c}$ mWb${c < 0 ? ': it flows down, returning the flux of the other two.' : '.'}`, `$\\Phi_C = -(${a} + ${b}) = ${c}$ mWb です。${c < 0 ? '下向きに流れ、ほかの 2 本の磁束を戻します。' : ''}`]],
        };
      }
      if (form === 1) {
        const V1 = r.pick([6600, 11000, 22000, 33000]), N1 = r.step(300, 2400, 10), N2 = r.int(8, 40), V2 = (V1 * N2) / N1;
        return {
          q: [`A winding of $${N1}$ turns has $${V1}$ V across it; the winding on the same limb has $${N2}$ turns. What voltage appears across it? In V, one decimal.`, `$${N1}$ 回の巻線に $${V1}$ V がかかっています。同じ脚の巻線は $${N2}$ 回です。その巻線に現れる電圧はいくらですか。V で、小数第 1 位まで答えてください。`],
          a: { type: 'num', v: V2, tol: 0.06, unit: ['V', 'V'] },
          hint: ['Both windings see the same flux, so the same volts per turn.', '両方の巻線は同じ磁束を受けるので、1 回あたりの電圧は同じです。'],
          sol: [[`Volts per turn: $${V1}/${N1} = ${n(V1 / N1, 4)}$ V.`, `1 回あたりの電圧は $${V1}/${N1} = ${n(V1 / N1, 4)}$ V です。`], [`$V_2 = ${N2} \\times ${n(V1 / N1, 4)} = ${n(V2, 1)}$ V.`, `$V_2 = ${N2} \\times ${n(V1 / N1, 4)} = ${n(V2, 1)}$ V です。`]],
        };
      }
      const th = r.step(0, 355, 5), k = r.int(0, 2), Pm = r.step(40, 90, 1), v = Pm * Math.cos((th - 120 * k) * DEG);
      return {
        q: [`The limb fluxes are $\\Phi_m\\cos(\\omega t - 120^\\circ k)$ with $\\Phi_m = ${Pm}$ mWb and $k = 0, 1, 2$ for A, B, C. What is $\\Phi_${PH[k]}$ at $\\omega t = ${th}^\\circ$? In mWb, one decimal.`, `脚の磁束は $\\Phi_m\\cos(\\omega t - 120^\\circ k)$ で、$\\Phi_m = ${Pm}$ mWb、A、B、C に対して $k = 0, 1, 2$ です。$\\omega t = ${th}^\\circ$ での $\\Phi_${PH[k]}$ はいくらですか。mWb で、小数第 1 位まで答えてください。`],
        a: { type: 'num', v, tol: 0.06, unit: ['mWb', 'mWb'] },
        hint: [`Phase ${PH[k]} lags A by $${120 * k}^\\circ$.`, `${PH[k]} 相は A 相より $${120 * k}^\\circ$ 遅れます。`],
        sol: [[`$\\Phi_${PH[k]} = ${Pm}\\cos(${th}^\\circ - ${120 * k}^\\circ) = ${Pm}\\cos(${th - 120 * k}^\\circ)$.`, `$\\Phi_${PH[k]} = ${Pm}\\cos(${th}^\\circ - ${120 * k}^\\circ) = ${Pm}\\cos(${th - 120 * k}^\\circ)$ です。`], [`$= ${n(v, 1)}$ mWb.`, `$= ${n(v, 1)}$ mWb です。`]],
        set: { theta: th },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const V = r.pick([400, 6600, 11000, 22000, 33000]), f = r.pick([50, 60]), N = r.step(V < 1000 ? 20 : 300, V < 1000 ? 60 : 2400, V < 1000 ? 1 : 10), Pm = V / (4.44 * f * N);
        return {
          q: [`A ${f} Hz winding of $${N}$ turns has $${V}$ V rms across it. What is the peak flux in its limb? In mWb, three significant figures.`, `${f} Hz で $${N}$ 回の巻線に実効値 $${V}$ V がかかっています。その脚の最大磁束はいくらですか。mWb で、有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: 1000 * Pm, rel: 0.006, unit: ['mWb', 'mWb'] },
          hint: ['$V_{\\rm rms} = 4.44 f N \\Phi_m$, where $4.44 = 2\\pi/\\sqrt2$.', '$V_{\\rm rms} = 4.44 f N \\Phi_m$ で、$4.44 = 2\\pi/\\sqrt2$ です。'],
          sol: [[`$\\Phi_m = ${V}/(4.44 \\times ${f} \\times ${N})$.`, `$\\Phi_m = ${V}/(4.44 \\times ${f} \\times ${N})$ です。`], [`$\\Phi_m = ${sig(1000 * Pm, 3)}$ mWb.`, `$\\Phi_m = ${sig(1000 * Pm, 3)}$ mWb です。`]],
        };
      }
      if (form === 1) {
        const S = r.pick([0.25, 0.5, 1, 1.6, 2.5]) * 1e6, load = r.step(0.25, 1.25, 0.05), I1w = (load * S) / (3 * 11000), I2 = (I1w * 780) / 17;
        return {
          q: [`A ${n(S / 1e6, 2)} MVA transformer has a delta-connected 11 kV winding of 780 turns per phase and a star-connected winding of 17 turns per phase. At ${n(100 * load, 0)} percent load, what current flows in each low-voltage winding? In A, three significant figures.`, `${n(S / 1e6, 2)} MVA の変圧器に、1 相 780 回のデルタ結線 11 kV 巻線と、1 相 17 回のスター結線の巻線があります。負荷が ${n(100 * load, 0)} パーセントのとき、低圧の各巻線に流れる電流はいくらですか。A で、有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: I2, rel: 0.006, unit: ['A', 'A'] },
          hint: ['Find the current in one delta winding, then balance the ampere-turns.', 'デルタの巻線 1 つの電流を求め、アンペア回数をつり合わせます。'],
          sol: [[`Each delta winding takes a third of the power at 11 kV: $I_1 = ${n(load * S, 0)}/(3 \\times 11000) = ${n(I1w, 2)}$ A.`, `デルタの各巻線は 11 kV で電力の 3 分の 1 を受け持つので、$I_1 = ${n(load * S, 0)}/(3 \\times 11000) = ${n(I1w, 2)}$ A です。`], [`$N_1 I_1 = N_2 I_2$ gives $I_2 = ${n(I1w, 2)} \\times 780/17 = ${sig(I2, 3)}$ A.`, `$N_1 I_1 = N_2 I_2$ より $I_2 = ${n(I1w, 2)} \\times 780/17 = ${sig(I2, 3)}$ A です。`]],
          set: S === 1e6 ? { load, tap: 0 } : undefined,
        };
      }
      const tap = r.pick([-2, -1, 1, 2]), V1 = r.pick([10450, 10800, 11000, 11300, 11550]), N1 = 780 * (1 + 0.025 * tap), V2 = (S3 * V1 * 17) / N1;
      return {
        q: [`The 11 kV / 415 V transformer has 780 high-voltage turns at the center tap and 17 low-voltage turns (delta-star). On tap ${tap > 0 ? '+' : ''}${tap}, each step changing the high-voltage turns by 2.5 percent, the supply is $${V1}$ V. What is the low-voltage line voltage? In V, one decimal.`, `11 kV / 415 V の変圧器は、中央タップで高圧 780 回、低圧 17 回です（デルタ・スター）。タップ ${tap > 0 ? '+' : ''}${tap}（1 段で高圧巻線の巻数が 2.5 パーセント変わります）で、電源が $${V1}$ V です。低圧の線間電圧はいくらですか。V で、小数第 1 位まで答えてください。`],
        a: { type: 'num', v: V2, tol: 0.06, unit: ['V', 'V'] },
        hint: ['Find the high-voltage turns on this tap, then the volts per turn.', 'このタップでの高圧巻線の巻数を求め、次に 1 回あたりの電圧を求めます。'],
        sol: [[`$N_1 = 780 \\times ${n(1 + 0.025 * tap, 3)} = ${n(N1, 1)}$ turns, so $${V1}/${n(N1, 1)} = ${n(V1 / N1, 4)}$ V per turn.`, `$N_1 = 780 \\times ${n(1 + 0.025 * tap, 3)} = ${n(N1, 1)}$ 回なので、1 回あたり $${V1}/${n(N1, 1)} = ${n(V1 / N1, 4)}$ V です。`], [`Phase voltage $17 \\times ${n(V1 / N1, 4)} = ${n(V2 / S3, 2)}$ V; line voltage $\\sqrt3$ times that, $${n(V2, 1)}$ V.`, `相電圧は $17 \\times ${n(V1 / N1, 4)} = ${n(V2 / S3, 2)}$ V、線間電圧はその $\\sqrt3$ 倍で $${n(V2, 1)}$ V です。`]],
        set: V1 === 11000 ? { tap } : undefined,
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const pair = r.int(0, 2), [i, j] = [[0, 1], [1, 2], [0, 2]][pair], shift = { 0: 'pi/3', 1: 'pi', 2: '-pi/3' }[pair];
        const v = pair === 0 ? 'cos(x - pi/3)' : pair === 1 ? '-cos(x)' : 'cos(x + pi/3)';
        return {
          q: [`With $\\Phi_m = 1$ and $\\Phi_k = \\cos(x - 2\\pi k/3)$, write $\\Phi_${PH[i]} + \\Phi_${PH[j]}$ as a function of $x = \\omega t$.`, `$\\Phi_m = 1$、$\\Phi_k = \\cos(x - 2\\pi k/3)$ として、$\\Phi_${PH[i]} + \\Phi_${PH[j]}$ を $x = \\omega t$ の関数として書いてください。`],
          a: { type: 'expr', v, vars: ['x'], dom: { x: [0, 6] }, lhs: [`$\\Phi_${PH[i]} + \\Phi_${PH[j]} =$`, `$\\Phi_${PH[i]} + \\Phi_${PH[j]} =$`] },
          hint: ['The three add to zero, so two of them are minus the third.', '3 つの和は 0 なので、2 つの和は残りの 1 つの符号を変えたものです。'],
          sol: [[`$\\Phi_${PH[i]} + \\Phi_${PH[j]} = -\\Phi_${PH[3 - i - j]}$.`, `$\\Phi_${PH[i]} + \\Phi_${PH[j]} = -\\Phi_${PH[3 - i - j]}$ です。`], [`That is $${v.replace(/pi/g, '\\pi').replace(/cos/g, '\\cos')}$: this is the flux the yoke carries between those two limbs and the third.`, `つまり $${v.replace(/pi/g, '\\pi').replace(/cos/g, '\\cos')}$ です。これが、その 2 本の脚と 3 本目の間で継鉄が運ぶ磁束です。`]],
        };
      }
      if (form === 1) {
        const V = r.pick([6600, 11000, 22000, 33000]), f = r.pick([50, 60]), B = r.step(1.5, 1.7, 0.05), A = r.step(0.02, 0.08, 0.005), N = V / (4.44 * f * B * A);
        return {
          q: [`A ${f} Hz winding must take $${V}$ V rms on a limb of $${n(A, 3)}$ m$^2$ without the peak flux density exceeding $${n(B, 2)}$ T. What is the fewest turns it can have? Give the exact value, to one decimal.`, `${f} Hz の巻線が、断面積 $${n(A, 3)}$ m$^2$ の脚の上で、最大磁束密度 $${n(B, 2)}$ T を超えずに実効値 $${V}$ V を受けなければなりません。巻数は最少でいくらですか。正確な値を小数第 1 位まで答えてください。`],
          a: { type: 'num', v: N, tol: 0.06 },
          hint: ['Use $V = 4.44 f N B_p A$ and solve for $N$.', '$V = 4.44 f N B_p A$ を使い、$N$ について解きます。'],
          sol: [[`$N = ${V}/(4.44 \\times ${f} \\times ${n(B, 2)} \\times ${n(A, 3)})$.`, `$N = ${V}/(4.44 \\times ${f} \\times ${n(B, 2)} \\times ${n(A, 3)})$ です。`], [`$N = ${n(N, 1)}$, so the designer would round up to $${Math.ceil(N)}$ turns: fewer turns would push the core into saturation.`, `$N = ${n(N, 1)}$ なので、設計者は $${Math.ceil(N)}$ 回に切り上げます。巻数が少ないと鉄心は飽和してしまいます。`]],
        };
      }
      const z = r.int(0, 2), others = [0, 1, 2].filter((k) => k !== z), pos = r.pick(others);
      let ans = 0; for (let t = 0; t < 360; t++) if (Math.abs(Math.cos((t - 120 * z) * DEG)) < 1e-9 && Math.cos((t - 120 * pos) * DEG) > 0) ans = t;
      return {
        q: [`At what angle $\\omega t$ between $0^\\circ$ and $360^\\circ$ is the flux in limb ${PH[z]} zero while limb ${PH[pos]} carries positive flux? In degrees.`, `$0^\\circ$ から $360^\\circ$ の間で、${PH[z]} の脚の磁束が 0 で、${PH[pos]} の脚の磁束が正になる角度 $\\omega t$ はいくらですか。度で答えてください。`],
        a: { type: 'num', v: ans, tol: 0.5, unit: ['°', '°'] },
        hint: [`$\\Phi_${PH[z]} = 0$ at two angles $180^\\circ$ apart; check the sign of $\\Phi_${PH[pos]}$ at each.`, `$\\Phi_${PH[z]} = 0$ となる角度は $180^\\circ$ 離れて 2 つあります。それぞれで $\\Phi_${PH[pos]}$ の符号を調べます。`],
        sol: [[`$\\cos(\\omega t - ${120 * z}^\\circ) = 0$ at $\\omega t = ${(90 + 120 * z) % 360}^\\circ$ and $${(270 + 120 * z) % 360}^\\circ$.`, `$\\cos(\\omega t - ${120 * z}^\\circ) = 0$ となるのは $\\omega t = ${(90 + 120 * z) % 360}^\\circ$ と $${(270 + 120 * z) % 360}^\\circ$ です。`], [`$\\Phi_${PH[pos]} > 0$ only at $${ans}^\\circ$, where the third limb carries the equal and opposite flux.`, `$\\Phi_${PH[pos]} > 0$ となるのは $${ans}^\\circ$ だけで、そこでは 3 本目の脚が大きさが等しく逆向きの磁束を通します。`]],
        set: { theta: ans },
      };
    },
  ];

  /* ---------------- pt-transmission ---------------- */
  const cur = (PMW, kv) => (PMW * 1e6) / (S3 * kv * 1e3 * PF);
  const lossOf = (PMW, kv, km) => 3 * cur(PMW, kv) ** 2 * RKM * km;
  Q['pt-transmission'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const Pm = r.step(100, 2000, 50), ki = r.int(3, 6), kv = KV[ki], I = cur(Pm, kv);
        return {
          q: [`A three-phase line at $${kv}$ kV carries $${Pm}$ MW at power factor 0.95. What is the current in each conductor? In A, to the nearest ampere.`, `$${kv}$ kV の三相送電線が、力率 0.95 で $${Pm}$ MW を送ります。各導体の電流はいくらですか。A で、1 A の位まで答えてください。`],
          a: { type: 'num', v: I, tol: 0.6, unit: ['A', 'A'] },
          hint: ['$I = P/(\\sqrt3\\,V_L\\cos\\varphi)$.', '$I = P/(\\sqrt3\\,V_L\\cos\\varphi)$ です。'],
          sol: [[`$I = ${Pm}\\times10^6/(\\sqrt3 \\times ${kv}\\times10^3 \\times 0.95)$.`, `$I = ${Pm}\\times10^6/(\\sqrt3 \\times ${kv}\\times10^3 \\times 0.95)$ です。`], [`$I = ${n(I, 0)}$ A.`, `$I = ${n(I, 0)}$ A です。`]],
          set: { P: Pm, kv: ki },
        };
      }
      const k = r.pick([2, 3, 4, 5, 10]), up = r.chance(0.5), fct = up ? 1 / (k * k) : k * k;
      return {
        q: [`For the same power and the same line, the transmission voltage is ${up ? 'multiplied' : 'divided'} by $${k}$. By what factor does the resistive loss change?`, `同じ電力、同じ送電線で、送電電圧を $${k}$ ${up ? '倍にし' : 'で割り'}ます。抵抗による損失は何倍になりますか。`],
        a: { type: 'num', v: fct, rel: 0.002, show: up ? `1/${k * k}` : String(k * k) },
        hint: ['Current goes as $1/V$, loss as current squared.', '電流は $1/V$ に、損失は電流の 2 乗に比例します。'],
        sol: [[`The current changes by $${up ? `1/${k}` : k}$.`, `電流は $${up ? `1/${k}` : k}$ 倍になります。`], [`The loss changes by its square, $${up ? `1/${k * k}` : k * k}$.`, `損失はその 2 乗の $${up ? `1/${k * k}` : k * k}$ 倍になります。`]],
      };
    },
    (r) => {
      const form = r.int(0, 1), Pm = r.step(100, 1500, 50), ki = r.int(3, 6), kv = KV[ki], d = r.step(50, 500, 10), I = cur(Pm, kv), R = RKM * d, Lo = lossOf(Pm, kv, d);
      if (form === 0) return {
        q: [`$${Pm}$ MW is sent $${d}$ km at $${kv}$ kV, power factor 0.95, on conductors of $0.035\\ \\Omega$/km per phase. What power is lost as heat? In MW, two decimals.`, `$${Pm}$ MW を $${kv}$ kV、力率 0.95 で $${d}$ km 送ります。導体は 1 相あたり $0.035\\ \\Omega$/km です。熱として失われる電力はいくらですか。MW で、小数第 2 位まで答えてください。`],
        a: { type: 'num', v: Lo / 1e6, tol: 0.006, unit: ['MW', 'MW'] },
        hint: ['Find the current, then $3I^2R$ with $R = 0.035\\,d$.', '電流を求め、$R = 0.035\\,d$ として $3I^2R$ を計算します。'],
        sol: [[`$I = ${n(I, 1)}$ A and $R = 0.035 \\times ${d} = ${n(R, 2)}\\ \\Omega$.`, `$I = ${n(I, 1)}$ A、$R = 0.035 \\times ${d} = ${n(R, 2)}\\ \\Omega$ です。`], [`$3I^2R = 3 \\times ${n(I, 1)}^2 \\times ${n(R, 2)} = ${n(Lo / 1e6, 2)}$ MW.`, `$3I^2R = 3 \\times ${n(I, 1)}^2 \\times ${n(R, 2)} = ${n(Lo / 1e6, 2)}$ MW です。`]],
        set: { P: Pm, kv: ki, d },
      };
      const pct = (100 * Lo) / (Pm * 1e6);
      return {
        q: [`What percentage of the power is lost when $${Pm}$ MW is sent $${d}$ km at $${kv}$ kV (power factor 0.95, $0.035\\ \\Omega$/km per phase)? Two decimals.`, `$${Pm}$ MW を $${kv}$ kV で $${d}$ km 送るとき（力率 0.95、1 相あたり $0.035\\ \\Omega$/km）、電力の何パーセントが失われますか。小数第 2 位まで答えてください。`],
        a: { type: 'num', v: pct, tol: 0.006, unit: ['%', '%'] },
        hint: ['The fraction is $P r d/(V_L^2\\cos^2\\varphi)$.', '割合は $P r d/(V_L^2\\cos^2\\varphi)$ です。'],
        sol: [[`$${Pm}\\times10^6 \\times ${n(R, 2)}/((${kv}\\times10^3)^2 \\times 0.9025) = ${n(pct / 100, 5)}$.`, `$${Pm}\\times10^6 \\times ${n(R, 2)}/((${kv}\\times10^3)^2 \\times 0.9025) = ${n(pct / 100, 5)}$ です。`], [`That is $${n(pct, 2)}$ percent of the power sent.`, `送る電力の $${n(pct, 2)}$ パーセントです。`]],
        set: { P: Pm, kv: ki, d },
      };
    },
    (r) => {
      const form = r.int(0, 2), Pm = r.step(200, 1500, 50), d = r.step(100, 500, 10);
      if (form === 0) {
        const fr = r.pick([1, 2, 3, 5]) / 100, V = Math.sqrt((Pm * 1e6 * RKM * d) / (fr * PF * PF)) / 1000;
        return {
          q: [`What is the lowest line voltage that keeps the loss to $${n(100 * fr, 0)}$ percent when $${Pm}$ MW is sent $${d}$ km (power factor 0.95, $0.035\\ \\Omega$/km per phase)? In kV, one decimal.`, `$${Pm}$ MW を $${d}$ km 送るとき（力率 0.95、1 相あたり $0.035\\ \\Omega$/km）、損失を $${n(100 * fr, 0)}$ パーセントに抑える最低の線間電圧はいくらですか。kV で、小数第 1 位まで答えてください。`],
          a: { type: 'num', v: V, tol: 0.06, unit: ['kV', 'kV'] },
          hint: ['Solve $P r d/(V^2\\cos^2\\varphi) = $ the allowed fraction for $V$.', '$P r d/(V^2\\cos^2\\varphi) = $ 許される割合を $V$ について解きます。'],
          sol: [[`$V^2 = P r d/(\\text{fraction}\\times\\cos^2\\varphi) = ${sig((Pm * 1e6 * RKM * d) / (fr * PF * PF), 4)}$ V$^2$.`, `$V^2 = P r d/(\\text{割合}\\times\\cos^2\\varphi) = ${sig((Pm * 1e6 * RKM * d) / (fr * PF * PF), 4)}$ V$^2$ です。`], [`$V = ${n(V, 1)}$ kV; in practice the next standard voltage above it would be chosen.`, `$V = ${n(V, 1)}$ kV です。実際には、それより上の次の標準電圧が選ばれます。`]],
        };
      }
      if (form === 1) {
        const ki = r.int(3, 6), kv = KV[ki], f0 = lossOf(Pm, kv, d) / (Pm * 1e6), c = f0 * kv * kv;
        return {
          q: [`At $${kv}$ kV a line loses a fraction $${n(f0, 5)}$ of the power. Keeping the power and the line, write the fraction lost as a function of the voltage $V$ in kV.`, `$${kv}$ kV で、ある送電線は電力の $${n(f0, 5)}$ の割合を失います。電力と送電線を変えずに、失われる割合を電圧 $V$（kV）の関数として書いてください。`],
          a: { type: 'expr', v: `${c}/V^2`, vars: ['V'], dom: { V: [50, 600] }, lhs: ['loss fraction $=$', '損失の割合 $=$'] },
          hint: ['The fraction goes as $1/V^2$.', '割合は $1/V^2$ に比例します。'],
          sol: [[`Fraction $= f_0 (V_0/V)^2$ with $f_0 = ${n(f0, 5)}$, $V_0 = ${kv}$.`, `割合 $= f_0 (V_0/V)^2$ で、$f_0 = ${n(f0, 5)}$、$V_0 = ${kv}$ です。`], [`So the fraction is $${n(c, 2)}/V^2$.`, `したがって割合は $${n(c, 2)}/V^2$ です。`]],
          set: { P: Pm, kv: ki, d },
        };
      }
      return {
        q: ['Which change halves the resistive loss of a line carrying a fixed power?', '一定の電力を送る送電線の抵抗による損失を半分にする変更はどれですか。'],
        a: { type: 'choice', opts: [['Raising the voltage by a factor $\\sqrt2$', '電圧を $\\sqrt2$ 倍にする'], ['Doubling the voltage', '電圧を 2 倍にする'], ['Halving the conductor cross-section', '導体の断面積を半分にする'], ['Doubling the line length', '送電線の長さを 2 倍にする']], v: 0 },
        hint: ['Loss goes as $R/V^2$, and $R$ goes as length over cross-section.', '損失は $R/V^2$ に比例し、$R$ は長さを断面積で割ったものに比例します。'],
        sol: [['Doubling the voltage quarters the loss; halving the cross-section or doubling the length doubles it.', '電圧を 2 倍にすると損失は 4 分の 1 になり、断面積を半分にしたり長さを 2 倍にしたりすると損失は 2 倍になります。'], ['Halving needs $V^2$ to double, so $V$ rises by $\\sqrt2$.', '半分にするには $V^2$ を 2 倍にする必要があるので、$V$ を $\\sqrt2$ 倍にします。']],
      };
    },
  ];

  /* ---------------- pt-magnetizing ---------------- */
  const SIG = 1 / 0.48e-6, RHO = 7650;
  const eddy = (B, f, tmm) => (PI * PI * SIG * (tmm * 1e-3) ** 2 * f * f * B * B) / (6 * RHO);
  Q['pt-magnetizing'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const ph = r.step(0.3, 0.7, 0.01), f2 = r.pick([25, 60, 100, 150, 200, 400]), v = (ph * f2) / 50;
        return {
          q: [`A core steel loses $${n(ph, 2)}$ W/kg to hysteresis at 50 Hz. At the same flux density, what is the hysteresis loss at $${f2}$ Hz? In W/kg, three decimals.`, `ある鉄心の鋼は、50 Hz でヒステリシスにより $${n(ph, 2)}$ W/kg を失います。同じ磁束密度で、$${f2}$ Hz でのヒステリシス損はいくらですか。W/kg で、小数第 3 位まで答えてください。`],
          a: { type: 'num', v, tol: 6e-4, unit: ['W/kg', 'W/kg'] },
          hint: ['The loop, and so the energy per cycle, is the same; only the number of cycles per second changes.', 'ループ、したがって 1 周期あたりのエネルギーは同じで、変わるのは 1 秒あたりの周期の数だけです。'],
          sol: [[`Hysteresis loss is proportional to $f$: factor $${f2}/50 = ${n(f2 / 50, 3)}$.`, `ヒステリシス損は $f$ に比例するので、倍率は $${f2}/50 = ${n(f2 / 50, 3)}$ です。`], [`$${n(ph, 2)} \\times ${n(f2 / 50, 3)} = ${n(v, 3)}$ W/kg.`, `$${n(ph, 2)} \\times ${n(f2 / 50, 3)} = ${n(v, 3)}$ W/kg です。`]],
          set: { f: f2 },
        };
      }
      const t1 = r.pick([0.18, 0.23, 0.27, 0.3]), t2 = r.pick([0.35, 0.4, 0.5]), k = (t2 / t1) ** 2;
      return {
        q: [`Laminations are changed from $${t1}$ mm to $${t2}$ mm thick, at the same flux density and frequency. By what factor does the classical eddy-current loss change? Three significant figures.`, `積層板を厚さ $${t1}$ mm から $${t2}$ mm に変えます。磁束密度と周波数は同じです。古典的な渦電流損は何倍になりますか。有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: k, rel: 0.005 },
        hint: ['Eddy loss goes as the square of the thickness.', '渦電流損は厚さの 2 乗に比例します。'],
        sol: [[`Factor $= (${t2}/${t1})^2$.`, `倍率は $(${t2}/${t1})^2$ です。`], [`$= ${sig(k, 3)}$: thick sheets let the induced currents circulate round a larger loop with more voltage driving them.`, `$= ${sig(k, 3)}$ です。厚い板では、誘導された電流がより大きな輪を、より大きな電圧に押されて回ります。`]],
        set: { t: t2 },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const B = r.step(1.0, 1.9, 0.05), f = r.pick([50, 60, 100, 200, 400]), t = r.pick([0.18, 0.23, 0.27, 0.3, 0.35, 0.5]), pe = eddy(B, f, t);
        return {
          q: [`Find the classical eddy-current loss $\\pi^2\\sigma d^2 f^2 B_p^2/6\\rho_m$ for $${t}$ mm laminations at $${f}$ Hz and $${n(B, 2)}$ T, with $\\sigma = 2.08\\times10^6$ S/m and $\\rho_m = 7650$ kg/m$^3$. In W/kg, three significant figures.`, `厚さ $${t}$ mm の積層板、$${f}$ Hz、$${n(B, 2)}$ T での古典的な渦電流損 $\\pi^2\\sigma d^2 f^2 B_p^2/6\\rho_m$ を求めてください。$\\sigma = 2.08\\times10^6$ S/m、$\\rho_m = 7650$ kg/m$^3$ です。W/kg で、有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: pe, rel: 0.006, unit: ['W/kg', 'W/kg'] },
          hint: ['Convert $d$ to meters first.', 'まず $d$ をメートルに直します。'],
          sol: [[`Per cubic meter: $\\pi^2 \\times 2.08\\times10^6 \\times (${t}\\times10^{-3})^2 \\times ${f}^2 \\times ${n(B, 2)}^2/6 = ${sig(pe * RHO, 4)}$ W/m$^3$.`, `1 立方メートルあたり $\\pi^2 \\times 2.08\\times10^6 \\times (${t}\\times10^{-3})^2 \\times ${f}^2 \\times ${n(B, 2)}^2/6 = ${sig(pe * RHO, 4)}$ W/m$^3$ です。`], [`Divide by 7650 kg/m$^3$: $${sig(pe, 3)}$ W/kg.`, `7650 kg/m$^3$ で割ると $${sig(pe, 3)}$ W/kg です。`]],
          set: f <= 400 ? { Bp: B, f, t } : undefined,
        };
      }
      const H = r.step(15, 400, 5), l = r.step(1.5, 3.5, 0.1), N = r.step(200, 1200, 10), i = (H * l) / N;
      return {
        q: [`At the peak of the cycle the core needs $H = ${H}$ A/m round a flux path of $${n(l, 1)}$ m. What current must the $${N}$-turn winding carry then? In A, three significant figures.`, `周期の頂点で、鉄心は $${n(l, 1)}$ m の磁路にわたって $H = ${H}$ A/m を必要とします。そのとき $${N}$ 回の巻線に流れるべき電流はいくらですか。A で、有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: i, rel: 0.006, unit: ['A', 'A'] },
        hint: ['Ampère’s law: $Ni = Hl$.', 'アンペールの法則：$Ni = Hl$ です。'],
        sol: [[`$i = Hl/N = ${H} \\times ${n(l, 1)}/${N}$.`, `$i = Hl/N = ${H} \\times ${n(l, 1)}/${N}$ です。`], [`$i = ${sig(i, 3)}$ A.`, `$i = ${sig(i, 3)}$ A です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2), ph = r.step(0.3, 0.7, 0.01), pe = r.step(0.1, 0.4, 0.01);
      if (form === 0) {
        const f2 = r.pick([60, 100, 150, 200, 400]), v = ph * (f2 / 50) + pe * (f2 / 50) ** 2;
        return {
          q: [`At 50 Hz a steel loses $${n(ph, 2)}$ W/kg to hysteresis and $${n(pe, 2)}$ W/kg to eddy currents. What is the total at $${f2}$ Hz, same flux density? In W/kg, three significant figures.`, `50 Hz で、ある鋼はヒステリシスで $${n(ph, 2)}$ W/kg、渦電流で $${n(pe, 2)}$ W/kg を失います。同じ磁束密度で $${f2}$ Hz のとき、合計はいくらですか。W/kg で、有効数字 3 桁で答えてください。`],
          a: { type: 'num', v, rel: 0.006, unit: ['W/kg', 'W/kg'] },
          hint: ['Scale each part by its own power of the frequency.', 'それぞれの部分を、周波数の対応するべきで拡大します。'],
          sol: [[`Hysteresis $${n(ph, 2)} \\times ${n(f2 / 50, 2)} = ${n(ph * (f2 / 50), 3)}$; eddy $${n(pe, 2)} \\times ${n(f2 / 50, 2)}^2 = ${n(pe * (f2 / 50) ** 2, 3)}$.`, `ヒステリシス損は $${n(ph, 2)} \\times ${n(f2 / 50, 2)} = ${n(ph * (f2 / 50), 3)}$、渦電流損は $${n(pe, 2)} \\times ${n(f2 / 50, 2)}^2 = ${n(pe * (f2 / 50) ** 2, 3)}$ です。`], [`Total $${sig(v, 3)}$ W/kg: at high frequency the eddy currents dominate.`, `合計は $${sig(v, 3)}$ W/kg です。高い周波数では渦電流が支配的になります。`]],
          set: { f: f2 },
        };
      }
      if (form === 1) {
        const fs = (50 * ph) / pe;
        return {
          q: [`At 50 Hz the hysteresis loss is $${n(ph, 2)}$ W/kg and the eddy loss $${n(pe, 2)}$ W/kg. At what frequency, same flux density, would the two be equal? In Hz, one decimal.`, `50 Hz でヒステリシス損は $${n(ph, 2)}$ W/kg、渦電流損は $${n(pe, 2)}$ W/kg です。同じ磁束密度で、両者が等しくなるのは何 Hz ですか。小数第 1 位まで答えてください。`],
          a: { type: 'num', v: fs, tol: 0.06, unit: ['Hz', 'Hz'] },
          hint: ['Set $p_h f/50 = p_e (f/50)^2$.', '$p_h f/50 = p_e (f/50)^2$ とおきます。'],
          sol: [[`$f/50 = p_h/p_e = ${n(ph / pe, 4)}$.`, `$f/50 = p_h/p_e = ${n(ph / pe, 4)}$ です。`], [`$f = ${n(fs, 1)}$ Hz; above this the eddy currents cost more than the hysteresis.`, `$f = ${n(fs, 1)}$ Hz です。これより上では渦電流損がヒステリシス損を上回ります。`]],
          set: fs >= 10 && fs <= 400 ? { f: Math.round(fs / 5) * 5 } : undefined,
        };
      }
      const a = ph / 50, b = pe / 2500;
      return {
        q: [`At 50 Hz a steel loses $${n(ph, 2)}$ W/kg to hysteresis and $${n(pe, 2)}$ W/kg to eddy currents. Write the total loss per kilogram as a function of the frequency $f$ in Hz, at the same flux density.`, `50 Hz で、ある鋼はヒステリシスで $${n(ph, 2)}$ W/kg、渦電流で $${n(pe, 2)}$ W/kg を失います。同じ磁束密度で、1 kg あたりの損失の合計を周波数 $f$（Hz）の関数として書いてください。`],
        a: { type: 'expr', v: `${ph}*f/50 + ${pe}*(f/50)^2`, vars: ['f'], dom: { f: [10, 400] }, lhs: ['$p(f) =$', '$p(f) =$'] },
        hint: ['Hysteresis is linear in $f$, eddy loss quadratic.', 'ヒステリシス損は $f$ の 1 次、渦電流損は 2 次です。'],
        sol: [[`$p_h = ${n(ph, 2)}\\,(f/50)$ and $p_e = ${n(pe, 2)}\\,(f/50)^2$.`, `$p_h = ${n(ph, 2)}\\,(f/50)$、$p_e = ${n(pe, 2)}\\,(f/50)^2$ です。`], [`$p(f) = ${sig(a, 4)}\\,f + ${sig(b, 4)}\\,f^2$ W/kg.`, `$p(f) = ${sig(a, 4)}\\,f + ${sig(b, 4)}\\,f^2$ W/kg です。`]],
      };
    },
  ];
})();
