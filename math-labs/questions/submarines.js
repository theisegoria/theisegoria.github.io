'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const G = 9.81, RHO = 1025, HA = 101325 / (RHO * G), PI = Math.PI;

  /* ---------------- sub-ballast ---------------- */
  Q['sub-ballast'] = [
    (r) => {
      if (r.int(0, 1) === 0) {
        const z = r.step(10, 300, 5), v = (101325 + RHO * G * z) / 1000;
        return {
          q: [`What is the absolute pressure at a depth of $${z}$ m in sea water ($1025\\ \\mathrm{kg/m^3}$, $g = 9.81$, $p_0 = 101.3$ kPa)? In kPa, nearest whole number.`, `海水（$1025\\ \\mathrm{kg/m^3}$、$g = 9.81$、$p_0 = 101.3$ kPa）の深さ $${z}$ m での絶対圧はいくらですか。kPa で、整数で答えてください。`],
          a: { type: 'num', v, rel: 0.002, unit: ['kPa', 'kPa'] }, hint: ['$p = p_0 + \\rho gz$.', '$p = p_0 + \\rho gz$ です。'],
          sol: [[`$\\rho gz = 1025 \\times 9.81 \\times ${z} = ${n((RHO * G * z) / 1000, 0)}$ kPa.`, `$\\rho gz = 1025 \\times 9.81 \\times ${z} = ${n((RHO * G * z) / 1000, 0)}$ kPa です。`], [`$p = ${n(v, 0)}$ kPa, about $${n(v / 101.325, 1)}$ atmospheres.`, `$p = ${n(v, 0)}$ kPa で、約 $${n(v / 101.325, 1)}$ 気圧です。`]], set: { z },
        };
      }
      const V = r.step(20, 300, 10), v = 1.025 * V;
      return {
        q: [`Air pushes $${V}\\ \\mathrm{m^3}$ of sea water out of the ballast tanks. How much lift does that give? In tonnes, one decimal.`, `空気がバラストタンクから $${V}\\ \\mathrm{m^3}$ の海水を押し出しました。浮力はどれだけ増えますか。トンで、小数第 1 位まで答えてください。`],
        a: { type: 'num', v, tol: 0.06, unit: ['t', 't'] }, hint: ['A cubic meter of sea water has a mass of 1.025 t.', '海水 1 立方メートルの質量は 1.025 t です。'],
        sol: [[`$1.025 \\times ${V} = ${n(v, 1)}$ t.`, `$1.025 \\times ${V} = ${n(v, 1)}$ t です。`], ['It makes no difference whether you say that the boat got lighter or that it displaces more.', '艦が軽くなったと言っても、押しのける水が増えたと言っても、同じことです。']],
      };
    },
    (r) => {
      if (r.int(0, 1) === 0) {
        const A = r.step(500, 3000, 100), z = r.step(100, 300, 10), v = A / (1 + z / HA);
        return {
          q: [`$${A}\\ \\mathrm{m^3}$ of air, measured at the surface, is let into the tanks at $${z}$ m. What volume does it fill there ($h_a = 10.08$ m)? In m³, one decimal.`, `水面で測って $${A}\\ \\mathrm{m^3}$ の空気を、深さ $${z}$ m でタンクに入れます。そこでの体積はいくらですか（$h_a = 10.08$ m）。m³ で、小数第 1 位まで答えてください。`],
          a: { type: 'num', v, rel: 0.006, unit: ['m³', 'm³'] }, hint: ['$V = A/(1 + z/h_a)$.', '$V = A/(1 + z/h_a)$ です。'],
          sol: [[`The pressure is $1 + ${z}/10.08 = ${n(1 + z / HA, 2)}$ times that of the atmosphere.`, `圧力は大気圧の $1 + ${z}/10.08 = ${n(1 + z / HA, 2)}$ 倍です。`], [`$V = ${A}/${n(1 + z / HA, 2)} = ${n(v, 1)}\\ \\mathrm{m^3}$, a lift of $${n(1.025 * v, 0)}$ t.`, `$V = ${A}/${n(1 + z / HA, 2)} = ${n(v, 1)}\\ \\mathrm{m^3}$ で、浮力は $${n(1.025 * v, 0)}$ t です。`]], set: { z, A },
        };
      }
      const z = r.step(20, 300, 10), v = 300 * (1 + z / HA);
      return {
        q: [`How much air, measured at the surface, does it take to empty $300\\ \\mathrm{m^3}$ of tanks at $${z}$ m ($h_a = 10.08$ m)? In m³, nearest whole number.`, `深さ $${z}$ m で $300\\ \\mathrm{m^3}$ のタンクを空にするには、水面で測ってどれだけの空気が必要ですか（$h_a = 10.08$ m）。m³ で、整数で答えてください。`],
        a: { type: 'num', v, rel: 0.004, unit: ['m³', 'm³'] }, hint: ['Turn Boyle’s law around.', 'ボイルの法則を逆に使います。'],
        sol: [[`$A = 300 \\times (1 + ${z}/10.08)$.`, `$A = 300 \\times (1 + ${z}/10.08)$ です。`], [`$A = ${n(v, 0)}\\ \\mathrm{m^3}$, out of the $6000$ that the boat of the figure carries.`, `$A = ${n(v, 0)}\\ \\mathrm{m^3}$ です。図の艦が蓄えている空気は $6000\\ \\mathrm{m^3}$ です。`]], set: { z },
      };
    },
    (r) => {
      const f = r.int(0, 2);
      if (f === 0) {
        const w = r.step(60, 200, 10), A = r.step(1000, 4000, 100), v = HA * ((RHO * A) / (1000 * w) - 1);
        return {
          q: [`A boat is $${w}$ t too heavy and has $${A}\\ \\mathrm{m^3}$ of air (at the surface) in its open tanks. At what depth is it in unstable balance ($h_a = 10.08$ m)? In m, one decimal.`, `艦は $${w}$ t 重すぎて、底の開いたタンクに（水面で測って）$${A}\\ \\mathrm{m^3}$ の空気があります。不安定につり合う深さはいくらですか（$h_a = 10.08$ m）。m で、小数第 1 位まで答えてください。`],
          a: { type: 'num', v, rel: 0.006, unit: ['m', 'm'] }, hint: ['Find the volume whose lift is $w$, then the depth at which the air has that volume.', '浮力が $w$ になる体積を求め、空気がその体積になる深さを求めます。'],
          sol: [[`Needed volume: $${w}/1.025 = ${n(w / 1.025, 1)}\\ \\mathrm{m^3}$.`, `必要な体積は $${w}/1.025 = ${n(w / 1.025, 1)}\\ \\mathrm{m^3}$ です。`], [`$z_c = 10.08 \\times (${A}/${n(w / 1.025, 1)} - 1) = ${n(v, 1)}$ m. Above it the boat rises, below it the boat sinks.`, `$z_c = 10.08 \\times (${A}/${n(w / 1.025, 1)} - 1) = ${n(v, 1)}$ m です。それより上なら艦は浮き、下なら沈みます。`]], ...(v <= 300 ? { set: { w, A, z: Math.round(v) } } : { set: { w, A } }),
        };
      }
      if (f === 1) return {
        q: ['A volume $A$ of air, measured at the surface, sits in an open tank at depth $z$. With $h$ the depth of water that weighs one atmosphere, write the volume it fills.', '水面で測って体積 $A$ の空気が、深さ $z$ の、底の開いたタンクにあります。1 気圧分の水の深さを $h$ として、その体積を書いてください。'],
        a: { type: 'expr', v: 'A*h/(h+z)', vars: ['A', 'h', 'z'], dom: { A: [1, 3], h: [0.5, 2], z: [0.2, 3] }, lhs: ['$V =$', '$V =$'] }, hint: ['Pressure times volume stays the same.', '圧力と体積の積は一定です。'],
        sol: [['The pressure has grown by the factor $(h + z)/h$.', '圧力は $(h + z)/h$ 倍になっています。'], ['$V = Ah/(h + z)$. Its slope with depth is negative, which is the whole trouble with half-empty tanks.', '$V = Ah/(h + z)$ です。深さとともに減ることが、半分空いたタンクの問題のすべてです。']],
      };
      const c = r.pick([0, 1, 2]);
      return {
        q: [['Deep under water, a boat with some air in its open tanks is in perfect balance and is nudged down. What happens?', 'The boat rises with its tanks already empty and open at the bottom. What happens to the air?', 'Why are the main ballast tanks kept completely full when submerged?'][c], ['深い所で、底の開いたタンクに空気が少しある艦が完全につり合っています。これを少し押し下げるとどうなりますか？', 'タンクが空で底の開いた艦が浮き上がっていきます。空気はどうなりますか？', '潜航中、メインバラストタンクを完全に満水にしておくのはなぜですか？'][c]],
        a: { type: 'choice', opts: [['It keeps sinking, faster and faster', '沈み続け、しだいに速くなる'], ['It expands and spills out below', '膨らんで底からあふれ出る'], ['So that no trapped air can change its volume with depth', '閉じ込めた空気の体積が深さで変わらないようにするため'], ['It returns to its depth', '元の深さに戻る']], v: c }, hint: ['Follow the volume of the air.', '空気の体積を追ってください。'],
        sol: [[['Deeper, the air is squeezed and lift is lost.', 'The pressure falls on the way up, so the air needs more room than the tank has.', 'Air in an open tank makes a negative spring.'][c], ['深くなると空気が縮み、浮力が減ります。', '上がるにつれて圧力が下がり、空気はタンクに入りきらなくなります。', '底の開いたタンクの空気は、負のばねになります。'][c]], [['The boat is now too heavy, and each meter makes it heavier.', 'It bubbles out, and the lift stays at its maximum.', 'With no air there is nothing to squeeze but the hull itself.'][c], ['艦は重すぎるようになり、1 m ごとにさらに重くなります。', '泡になって出ていき、浮力は最大のままです。', '空気がなければ、縮むものは艦体だけです。'][c]]],
      };
    },
  ];

  /* ---------------- sub-depth ---------------- */
  const KPM = 6.9;
  Q['sub-depth'] = [
    (r) => {
      if (r.int(0, 1) === 0) {
        const d = r.step(5, 100, 5), v = KPM * d;
        return {
          q: [`The boat of the figure becomes $6.9$ kg heavier than its displacement for every meter it sinks. How large is the excess after sinking $${d}$ m? In kg.`, `図の艦は、1 m 沈むごとに、押しのける水より $6.9$ kg ずつ重くなります。$${d}$ m 沈むと、差は何 kg になりますか。`],
          a: { type: 'num', v, rel: 0.006, unit: ['kg', 'kg'] }, hint: ['It is a spring, with the wrong sign.', '符号が逆のばねです。'],
          sol: [[`$6.9 \\times ${d} = ${n(v, 1)}$ kg.`, `$6.9 \\times ${d} = ${n(v, 1)}$ kg です。`], [`That is only $${sig((v / 2.46e6) * 1e6, 2)}$ millionths of the boat's 2460 tonnes, yet nothing opposes it.`, `2460 トンの艦の 100 万分の $${sig((v / 2.46e6) * 1e6, 2)}$ にすぎませんが、逆らうものがありません。`]],
        };
      }
      const k = r.pick([0, 1, 2]);
      return {
        q: [['A thin-walled hull shrinks more than the water it displaces. Is its balance at a given depth stable?', 'A solid lump of metal and foam shrinks less than water. Is its balance at a given depth stable?', 'The density of the water rises quickly with depth. What does this do to the balance of a submarine?'][k], ['薄い殻の艦体は、押しのける水より大きく縮みます。ある深さでのつり合いは安定ですか？', '金属と発泡材の中身の詰まった塊は、水より縮みません。ある深さでのつり合いは安定ですか？', '水の密度が深さとともに急に大きくなっています。潜水艦のつり合いにはどう働きますか？'][k]],
        a: { type: 'choice', opts: [['Unstable: it runs away', '不安定で、離れていく'], ['Stable: it comes back', '安定で、戻ってくる'], ['It can make it stable', '安定にすることがある'], ['It has no effect', '影響しない']], v: k }, hint: ['Nudge it down and compare its weight with the water it now displaces.', '少し押し下げて、重さと、そこで押しのける水の重さを比べます。'],
        sol: [[['Lower down it displaces less weight of water than it weighs.', 'Lower down the water is denser but the body has kept its volume.', 'Lower down the hull displaces denser water.'][k], ['下では、押しのける水の重さが自分の重さより小さくなります。', '下では水の密度が大きく、物体の体積はほぼそのままです。', '下では、艦体は密度の大きい水を押しのけます。'][k]], [['So it is pushed farther down.', 'So it is pushed back up. Deep-sea floats are built this way.', 'If the gradient beats the shrinking of the hull, the boat is pushed back and can rest on the layer.'][k], ['そのため、さらに下へ押されます。', 'そのため押し戻されます。深海用のフロートはこの考え方で作られています。', '勾配が艦体の縮みを上回れば、艦は押し戻され、その層にとどまれます。'][k]]],
      };
    },
    (r) => {
      if (r.int(0, 1) === 0) {
        const x0 = r.pick([0.5, 1, 1.5, 2, 3]), m = r.pick([5, 10, 15]), tau = 270, v = x0 * Math.cosh((m * 60) / tau);
        return {
          q: [`A boat is nudged by $${n(x0, 1)}$ m and left alone; its drift follows $x_0\\cosh(t/\\tau)$ with $\\tau = 270$ s. How far off is it after $${m}$ minutes? In m, two decimals.`, `艦を $${n(x0, 1)}$ m ずらして放っておくと、ずれは $\\tau = 270$ s として $x_0\\cosh(t/\\tau)$ に従います。$${m}$ 分後のずれはいくらですか。m で、小数第 2 位まで答えてください。`],
          a: { type: 'num', v, rel: 0.006, unit: ['m', 'm'] }, hint: ['Convert the minutes to seconds. $\\cosh u = (e^u + e^{-u})/2$.', '分を秒に直します。$\\cosh u = (e^u + e^{-u})/2$ です。'],
          sol: [[`$t/\\tau = ${m * 60}/270 = ${n((m * 60) / tau, 3)}$.`, `$t/\\tau = ${m * 60}/270 = ${n((m * 60) / tau, 3)}$ です。`], [`$x = ${n(x0, 1)} \\times ${n(Math.cosh((m * 60) / tau), 3)} = ${n(v, 2)}$ m. Another five minutes would triple it.`, `$x = ${n(x0, 1)} \\times ${n(Math.cosh((m * 60) / tau), 3)} = ${n(v, 2)}$ m です。さらに 5 分たつと約 3 倍になります。`]], ...(x0 <= 5 ? { set: { x0, layer: 0, mode: 0 } } : {}),
        };
      }
      const U = r.step(1, 10, 0.5), S = r.pick([10, 12, 14, 16, 20]), CL = r.pick([0.2, 0.3, 0.4, 0.5]), Vv = U * 0.5144, v = (0.5 * RHO * Vv * Vv * S * CL) / G;
      return {
        q: [`Planes of $${S}\\ \\mathrm{m^2}$ work at $C_L = ${n(CL, 1)}$ while the boat makes $${n(U, 1)}$ knots (1 knot $= 0.5144$ m/s). What weight could they carry ($\\rho = 1025$)? In kg, three significant figures.`, `面積 $${S}\\ \\mathrm{m^2}$ の潜舵が、速さ $${n(U, 1)}$ ノット（1 ノット $= 0.5144$ m/s）で $C_L = ${n(CL, 1)}$ の揚力を出しています。何 kg の重さを支えられますか（$\\rho = 1025$）。有効数字 3 桁で答えてください。`],
        a: { type: 'num', v, rel: 0.012, unit: ['kg', 'kg'] }, hint: ['$F = \\tfrac12\\rho U^2SC_L$, then divide by $g$.', '$F = \\tfrac12\\rho U^2SC_L$ を求め、$g$ で割ります。'],
        sol: [[`$U = ${n(Vv, 3)}$ m/s, so $F = \\tfrac12 \\times 1025 \\times ${n(Vv * Vv, 3)} \\times ${S} \\times ${n(CL, 1)} = ${n(v * G, 0)}$ N.`, `$U = ${n(Vv, 3)}$ m/s なので、$F = \\tfrac12 \\times 1025 \\times ${n(Vv * Vv, 3)} \\times ${S} \\times ${n(CL, 1)} = ${n(v * G, 0)}$ N です。`], [`Divided by $9.81$ this is $${sig(v, 3)}$ kg, enough for a drift of $${n(v / KPM, 0)}$ m at $6.9$ kg per meter.`, `$9.81$ で割ると $${sig(v, 3)}$ kg で、1 m あたり $6.9$ kg なら $${n(v / KPM, 0)}$ m のずれに見合います。`]], set: { U, mode: 1 },
      };
    },
    (r) => {
      const f = r.int(0, 2);
      if (f === 0) {
        const R = r.step(3, 6, 0.5), t = r.pick([25, 30, 35, 40, 50, 60]), v = ((R / (207 * t * 1e-3)) * 1.9 * 100);
        return {
          q: [`A closed thin steel tube is squeezed by $\\kappa_h = \\frac{R}{Et}(\\tfrac52 - 2\\nu)$ per unit of pressure. Find it for $R = ${n(R, 1)}$ m, $t = ${t}$ mm, $E = 207$ GPa, $\\nu = 0.3$. In units of $10^{-11}$ per pascal, one decimal.`, `閉じた薄い鋼の筒は、圧力 1 あたり $\\kappa_h = \\frac{R}{Et}(\\tfrac52 - 2\\nu)$ の割合で縮みます。$R = ${n(R, 1)}$ m、$t = ${t}$ mm、$E = 207$ GPa、$\\nu = 0.3$ のときの値を、$10^{-11}$（1 Pa あたり）を単位として小数第 1 位まで答えてください。`],
          a: { type: 'num', v, rel: 0.006 }, hint: ['$\\tfrac52 - 0.6 = 1.9$. Compare with water, $42.7$ in the same units.', '$\\tfrac52 - 0.6 = 1.9$ です。同じ単位で水は $42.7$ です。'],
          sol: [[`$R/t = ${n((R * 1000) / t, 1)}$, so $\\kappa_h = ${n((R * 1000) / t, 1)} \\times 1.9/(207 \\times 10^9)$.`, `$R/t = ${n((R * 1000) / t, 1)}$ なので、$\\kappa_h = ${n((R * 1000) / t, 1)} \\times 1.9/(207 \\times 10^9)$ です。`], [`That is $${n(v, 1)} \\times 10^{-11}$ per pascal, ${v > 42.7 ? 'more than water: the boat is unstable in depth' : 'less than water: this hull would hover by itself'}.`, `1 Pa あたり $${n(v, 1)} \\times 10^{-11}$ で、${v > 42.7 ? '水より大きく、深さに対して不安定です' : '水より小さく、この艦体はひとりでに深さを保てます'}。`]],
        };
      }
      if (f === 1) {
        const k = r.pick([2, 3, 4, 5, 10]), v = 270 * Math.acosh(k) / 60;
        return {
          q: [`A nudged boat drifts as $x_0\\cosh(t/\\tau)$ with $\\tau = 270$ s. After how many minutes has the drift grown $${k}$ times? One decimal.`, `ずらした艦の漂いは $\\tau = 270$ s として $x_0\\cosh(t/\\tau)$ に従います。ずれが $${k}$ 倍になるのは何分後ですか。小数第 1 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.06, unit: ['min', '分'] }, hint: ['$\\cosh u = k$ gives $u = \\ln(k + \\sqrt{k^2 - 1})$.', '$\\cosh u = k$ から $u = \\ln(k + \\sqrt{k^2 - 1})$ です。'],
          sol: [[`$u = \\ln(${k} + \\sqrt{${k * k - 1}}) = ${n(Math.acosh(k), 3)}$.`, `$u = \\ln(${k} + \\sqrt{${k * k - 1}}) = ${n(Math.acosh(k), 3)}$ です。`], [`$t = 270 \\times ${n(Math.acosh(k), 3)} = ${n(v * 60, 0)}$ s, or $${n(v, 1)}$ minutes. The crew has time, but not much.`, `$t = 270 \\times ${n(Math.acosh(k), 3)} = ${n(v * 60, 0)}$ s、つまり $${n(v, 1)}$ 分です。時間はありますが、多くはありません。`]], set: { x0: 1, layer: 0, mode: 0 },
        };
      }
      return {
        q: ['A boat of moving mass $m$ sits on a density layer that pushes back with a spring of strength $k > 0$. Write the period of its slow bobbing.', '動く質量 $m$ の艦が、強さ $k > 0$ のばねのように押し戻す密度の層に乗っています。ゆっくりした上下の揺れの周期を書いてください。'],
        a: { type: 'expr', v: '2*pi*sqrt(m/k)', vars: ['m', 'k'], dom: { m: [0.5, 3], k: [0.5, 3] }, lhs: ['$P =$', '$P =$'] }, hint: ['It is a mass on a spring.', 'ばねにつながれた質量と同じです。'],
        sol: [['$m\\ddot x = -kx$ has solutions of angular frequency $\\sqrt{k/m}$.', '$m\\ddot x = -kx$ の解の角振動数は $\\sqrt{k/m}$ です。'], ['$P = 2\\pi\\sqrt{m/k}$. With $m = 4.9 \\times 10^6$ kg and $k = 400$ N/m this is about 12 minutes.', '$P = 2\\pi\\sqrt{m/k}$ です。$m = 4.9 \\times 10^6$ kg、$k = 400$ N/m なら約 12 分です。']], set: { layer: 20, mode: 0 },
      };
    },
  ];

  /* ---------------- sub-hull ---------------- */
  const W = 2460, sigma = (z, R, t) => (RHO * G * z * R) / t / 1e6;
  Q['sub-hull'] = [
    (r) => {
      if (r.int(0, 1) === 0) {
        const z = r.step(50, 600, 10), v = sigma(z, 4, 0.04);
        return {
          q: [`A hull of radius $4$ m and thickness $40$ mm is at $${z}$ m ($\\rho = 1025$, $g = 9.81$). What is its hoop stress $pR/t$? In MPa, nearest whole number.`, `半径 $4$ m、厚さ $40$ mm の艦体が深さ $${z}$ m にあります（$\\rho = 1025$、$g = 9.81$）。円周応力 $pR/t$ はいくらですか。MPa で、整数で答えてください。`],
          a: { type: 'num', v, tol: 1.1, unit: ['MPa', 'MPa'] }, hint: ['$R/t = 100$.', '$R/t = 100$ です。'],
          sol: [[`$p = 1025 \\times 9.81 \\times ${z} = ${n(v / 100, 3)}$ MPa.`, `$p = 1025 \\times 9.81 \\times ${z} = ${n(v / 100, 3)}$ MPa です。`], [`$\\sigma = 100p = ${n(v, 0)}$ MPa, ${v > 550 ? 'beyond' : 'below'} the $550$ MPa that the steel can take.`, `$\\sigma = 100p = ${n(v, 0)}$ MPa で、鋼が耐えられる $550$ MPa ${v > 550 ? 'を超えています' : 'より小さい値です'}。`]], set: { view: 1, z },
        };
      }
      const w = r.step(1, 8, 0.2), l = r.pick([30, 36, 40, 44, 50]);
      return {
        q: [`$${n(w, 1)}$ t of water is pumped $${l}$ m forward. What trimming moment does this give? In t m, one decimal.`, `$${n(w, 1)}$ t の水を $${l}$ m 前へポンプで移します。トリムのモーメントはいくらですか。t m で、小数第 1 位まで答えてください。`],
        a: { type: 'num', v: w * l, tol: 0.06, unit: ['t m', 't m'] }, hint: ['Weight times distance moved.', '重さと移した距離の積です。'],
        sol: [[`$${n(w, 1)} \\times ${l} = ${n(w * l, 1)}$ t m.`, `$${n(w, 1)} \\times ${l} = ${n(w * l, 1)}$ t m です。`], ['Only the distance moved counts, not where along the boat it starts.', '効くのは移した距離だけで、どこから移したかは関係ありません。']],
      };
    },
    (r) => {
      if (r.int(0, 1) === 0) {
        const w = r.step(0.4, 6, 0.2), BG = r.pick([0.15, 0.2, 0.25, 0.3, 0.4, 0.5]), x = (w * 44) / (W * BG), v = (Math.atan(x) * 180) / PI;
        return {
          q: [`A boat of $2460$ t has $BG = ${n(BG, 2)}$ m. $${n(w, 1)}$ t of water is moved $44$ m forward. By how many degrees does the bow go down? One decimal.`, `$2460$ t の艦の $BG$ は $${n(BG, 2)}$ m です。$${n(w, 1)}$ t の水を $44$ m 前へ移すと、艦首は何度下がりますか。小数第 1 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.12, unit: ['°', '°'] }, hint: ['$\\tan\\theta = w\\ell/(W \\cdot BG)$.', '$\\tan\\theta = w\\ell/(W \\cdot BG)$ です。'],
          sol: [[`$\\tan\\theta = ${n(w * 44, 1)}/(2460 \\times ${n(BG, 2)}) = ${n(x, 4)}$.`, `$\\tan\\theta = ${n(w * 44, 1)}/(2460 \\times ${n(BG, 2)}) = ${n(x, 4)}$ です。`], [`$\\theta = ${n(v, 1)}^\\circ$, so on a boat 70 m long the bow lies $${n(70 * Math.sin((v * PI) / 180), 1)}$ m deeper than the stern.`, `$\\theta = ${n(v, 1)}^\\circ$ なので、全長 70 m の艦では艦首が艦尾より $${n(70 * Math.sin((v * PI) / 180), 1)}$ m 深くなります。`]], set: { view: 0, w, BG },
        };
      }
      const sy = r.pick([350, 450, 550, 690, 800]), Rt = r.pick([80, 90, 100, 110, 120, 140]), v = (sy * 1e6) / (Rt * RHO * G);
      return {
        q: [`Steel of strength $${sy}$ MPa, closely framed, with $R/t = ${Rt}$. At what depth does $pR/t$ reach the strength ($\\rho = 1025$, $g = 9.81$)? In m, nearest whole number.`, `強さ $${sy}$ MPa の鋼で、フレームは十分に狭く、$R/t = ${Rt}$ です。$pR/t$ が強さに達する深さはいくらですか（$\\rho = 1025$、$g = 9.81$）。m で、整数で答えてください。`],
        a: { type: 'num', v, rel: 0.004, unit: ['m', 'm'] }, hint: ['First the pressure: strength divided by $R/t$.', 'まず圧力です。強さを $R/t$ で割ります。'],
        sol: [[`$p = ${sy}/${Rt} = ${n(sy / Rt, 3)}$ MPa.`, `$p = ${sy}/${Rt} = ${n(sy / Rt, 3)}$ MPa です。`], [`$z = p/\\rho g = ${n(v, 0)}$ m. Real boats keep well above it.`, `$z = p/\\rho g = ${n(v, 0)}$ m です。実際の艦は、これよりずっと浅い所にとどめます。`]],
      };
    },
    (r) => {
      const f = r.int(0, 2);
      if (f === 0) {
        const L = r.pick([2, 2.5, 3, 4, 5, 6, 8, 10]), pc = (2.42 * 207e9 * 0.005 ** 2.5) / (0.91 ** 0.75 * (L / 8 - 0.45 * Math.sqrt(0.005))), v = pc / (RHO * G);
        return {
          q: [`Use $p_c = \\frac{2.42E}{(1-\\nu^2)^{3/4}}\\,\\frac{(t/D)^{5/2}}{L/D - 0.45\\sqrt{t/D}}$ with $E = 207$ GPa, $\\nu = 0.3$, $D = 8$ m, $t = 40$ mm. At what depth does the plating buckle when the frames are $${n(L, 1)}$ m apart? In m, nearest whole number ($\\rho = 1025$, $g = 9.81$).`, `$p_c = \\frac{2.42E}{(1-\\nu^2)^{3/4}}\\,\\frac{(t/D)^{5/2}}{L/D - 0.45\\sqrt{t/D}}$ を、$E = 207$ GPa、$\\nu = 0.3$、$D = 8$ m、$t = 40$ mm で使います。フレームの間隔が $${n(L, 1)}$ m のとき、板は深さ何 m で座屈しますか。整数で答えてください（$\\rho = 1025$、$g = 9.81$）。`],
          a: { type: 'num', v, rel: 0.012, unit: ['m', 'm'] }, hint: ['$t/D = 0.005$ and $0.45\\sqrt{0.005} = 0.0318$.', '$t/D = 0.005$、$0.45\\sqrt{0.005} = 0.0318$ です。'],
          sol: [[`$L/D - 0.0318 = ${n(L / 8 - 0.45 * Math.sqrt(0.005), 4)}$, so $p_c = ${n(pc / 1e6, 3)}$ MPa.`, `$L/D - 0.0318 = ${n(L / 8 - 0.45 * Math.sqrt(0.005), 4)}$ なので、$p_c = ${n(pc / 1e6, 3)}$ MPa です。`], [`Depth: $${n(v, 0)}$ m, against $547$ m for the steel to yield. ${v < 547 ? 'Buckling comes first.' : 'Yield comes first.'}`, `深さは $${n(v, 0)}$ m で、鋼が降伏するのは $547$ m です。先に起こるのは${v < 547 ? '座屈' : '降伏'}です。`]], set: { view: 1, Lf: L, z: Math.min(900, Math.round(v / 5) * 5) },
        };
      }
      if (f === 1) return {
        q: ['A long tube with no frames collapses at $p_c = \\frac{E}{4(1-\\nu^2)}(t/R)^3$. By what factor does $p_c$ change when the thickness is multiplied by $x$ and the radius by $y$?', 'フレームのない長い筒は $p_c = \\frac{E}{4(1-\\nu^2)}(t/R)^3$ でつぶれます。厚さを $x$ 倍、半径を $y$ 倍にすると、$p_c$ は何倍になりますか？'],
        a: { type: 'expr', v: 'x^3/y^3', vars: ['x', 'y'], dom: { x: [0.5, 2.5], y: [0.5, 2.5] } }, hint: ['Only the ratio $t/R$ matters.', '効くのは比 $t/R$ だけです。'],
        sol: [['$t/R$ becomes $x/y$ times as large.', '$t/R$ は $x/y$ 倍になります。'], ['$p_c$ changes by $(x/y)^3$: twice the thickness gives eight times the pressure, while the yield pressure only doubles.', '$p_c$ は $(x/y)^3$ 倍になります。厚さを 2 倍にすると 8 倍の圧力に耐えますが、降伏する圧力は 2 倍にしかなりません。']],
      };
      const L = r.pick([0.6, 0.8, 1, 1.2, 3, 4, 6, 10]), y = L < 1.6 ? 0 : 1;
      return {
        q: [`The hull of the figure ($R = 4$ m, $t = 40$ mm, $550$ MPa steel) has frames $${n(L, 1)}$ m apart. The designer may either double the strength of the steel or halve the frame spacing. Which lets it go deeper?`, `図の艦体（$R = 4$ m、$t = 40$ mm、強さ $550$ MPa の鋼）のフレームの間隔は $${n(L, 1)}$ m です。設計者は、鋼の強さを 2 倍にするか、フレームの間隔を半分にするか、どちらかを選べます。より深く潜れるのはどちらですか？`],
        a: { type: 'choice', fixed: true, opts: [['Stronger steel', '強い鋼'], ['Closer frames', '狭いフレーム']], v: y }, hint: ['Which failure comes first here? The two cross near a spacing of 1.6 m.', 'ここで先に起こるのはどちらの壊れ方ですか？ 2 つは間隔 1.6 m 付近で入れ替わります。'],
        sol: [[y ? `At $${n(L, 1)}$ m the plating buckles long before the steel yields.` : `At $${n(L, 1)}$ m the plating would buckle only far below the depth at which the steel yields.`, y ? `間隔 $${n(L, 1)}$ m では、鋼が降伏するずっと前に板が座屈します。` : `間隔 $${n(L, 1)}$ m では、板が座屈するのは、鋼が降伏する深さよりずっと深い所です。`], [y ? 'Buckling does not know the strength of the steel, only its stiffness, so the frames must come closer.' : 'So the strength of the metal is the weak point, and closer frames add nothing.', y ? '座屈を決めるのは鋼の強さではなく剛性なので、フレームを狭くしなければなりません。' : 'したがって金属の強さが弱点であり、フレームを狭くしても何も変わりません。']], set: { view: 1, Lf: L },
      };
    },
  ];
})();
